#!/usr/bin/env python3
"""
星空影子 / star-shadow
Give a line-art character on a white background a "shadow" that is a piece of night sky:
the character's own silhouette, offset up-left, filled with a navy→cyan gradient, a faint
milky way and a few crisp stars, plus a trail of stardust drifting down like hourglass sand.

usage: python3 tools/starshadow.py in.png out.png [--dx -46] [--dy -30] [--seed 7]
needs: pillow, numpy, scipy
"""
import argparse
import math
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

INK = (0x1E, 0x2A, 0x35)


def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def silhouette(a):
    """character mask = everything not connected to the white border background"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    sat = a.max(-1) - a.min(-1)
    light = (lum > 225) & (sat < 14)
    rad = max(2, round(a.shape[1] * 0.004))
    wall = ndi.binary_dilation(lum < 200, iterations=rad)
    lab, _ = ndi.label(light & ~wall)
    # seed from top / left / right only: the bust is cropped by the bottom edge, so white areas
    # inside the clothes touch the bottom border and must not count as background
    edge = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    bg = bg | (ndi.binary_dilation(bg, iterations=rad) & light)   # grow back to the line
    sil = ndi.binary_fill_holes(~bg)
    m = Image.fromarray((sil * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
    return m


def gradient(h, w, stops):
    ys = np.linspace(0, 1, h)
    cols = np.zeros((h, 3))
    for k in range(3):
        cols[:, k] = np.interp(ys, [s for s, _ in stops], [c[k] for _, c in stops])
    return np.repeat(cols[:, None, :], w, axis=1)


def sparkle(draw, x, y, r, fill):
    k = r * 0.16
    pts = [(x, y - r), (x + k, y - k), (x + r, y), (x + k, y + k), (x, y + r), (x - k, y + k), (x - r, y), (x - k, y - k)]
    draw.polygon(pts, fill=fill)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('inp')
    ap.add_argument('out')
    ap.add_argument('--dx', type=int, default=None)
    ap.add_argument('--dy', type=int, default=None)
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--trail', choices=['sand', 'dots', 'none'], default=None,
                    help='raster grains along the back of the shadow (light style default: sand)')
    ap.add_argument('--style', choices=['light', 'dark'], default='light',
                    help='dark = for a night-sky card: the shadow becomes a faint lighter-navy echo, '
                         'stars and sand are left to the card (vector, hand-drawn)')
    ap.add_argument('--stars', type=int, default=None)
    o = ap.parse_args()
    if o.trail is None:
        o.trail = 'none' if o.style == 'dark' else 'sand'
    if o.stars is None:
        o.stars = 0 if o.style == 'dark' else 16
    rnd = random.Random(o.seed)

    src = Image.open(o.inp).convert('RGB')
    W, H = src.size
    a = np.asarray(src).astype(float)
    dx = o.dx if o.dx is not None else -round(W * 0.037)
    dy = o.dy if o.dy is not None else -round(H * 0.024)

    sil = silhouette(a)
    # shadow = silhouette shifted up-left; extend the bottom rows so the shoulders reach the edge
    sh = Image.new('L', (W, H), 0)
    sh.paste(sil, (dx, dy))
    shn = np.asarray(sh).copy()
    if dy < 0:
        shn[H + dy:] = shn[H + dy - 1]
    sh = Image.fromarray(shn)

    # night-sky fill
    if o.style == 'dark':
        sky = gradient(H, W, [(0.0, hexrgb('#2B3F58')), (0.45, hexrgb('#30496A')),
                              (0.8, hexrgb('#3A5F80')), (1.0, hexrgb('#4F7E9E'))])
    else:
        sky = gradient(H, W, [(0.0, hexrgb('#1E2A35')), (0.35, hexrgb('#1E2A35')),
                              (0.62, hexrgb('#2B4563')), (0.85, hexrgb('#5E9DBB')), (1.0, hexrgb('#9FD6E3'))])
    # faint milky way: a soft diagonal band
    yy, xx = np.mgrid[0:H, 0:W]
    x0, y0, ang = W * 0.30, H * 0.30, math.radians(-28)
    d = (-(xx - x0) * math.sin(ang) + (yy - y0) * math.cos(ang))
    band = np.exp(-(d / (H * 0.045)) ** 2) * (0.10 if o.style == 'dark' else 0.22)
    sky = sky * (1 - band[..., None]) + np.array(hexrgb('#9FD6E3')) * band[..., None]
    sky_img = Image.fromarray(sky.clip(0, 255).astype(np.uint8))

    out = Image.new('RGB', (W, H), (255, 255, 255))
    out.paste(sky_img, (0, 0), sh)

    # stars only where the shadow is visible (not under the character), away from edges
    vis = (np.asarray(sh) > 128) & (np.asarray(sil) < 128)
    safe = ndi.binary_erosion(vis, iterations=round(W * 0.012))
    ys, xs = np.nonzero(safe)
    dr = ImageDraw.Draw(out)
    placed = []
    if len(xs):
        tries = 0
        while len(placed) < max(o.stars, 30) and tries < 6000:
            tries += 1
            i = rnd.randrange(len(xs))
            x, y = int(xs[i]), int(ys[i])
            if any((x - px) ** 2 + (y - py) ** 2 < (W * 0.05) ** 2 for px, py in placed):
                continue
            placed.append((x, y))
        for n, (x, y) in enumerate(placed[:o.stars]):
            if n % 3 == 0:
                sparkle(dr, x, y, rnd.uniform(W * 0.008, W * 0.014), (255, 255, 255))
            else:
                rr = rnd.uniform(W * 0.0015, W * 0.003)
                dr.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(234, 253, 255))

    shm = np.asarray(sh) > 128
    silm = np.asarray(sil) > 128
    rows = np.nonzero(shm.any(1))[0]
    top = int(rows.min())

    def left_at(frac):
        y = min(H - 1, int(top + frac * H))
        c = np.nonzero(shm[y])[0]
        return (float(c.min()) if len(c) else W * 0.1), float(y)

    anchor = left_at(0.10)
    b1 = left_at(0.30); b2 = left_at(0.55)
    sand_path = (anchor, (b1[0] - W * 0.015, b1[1]), (b2[0] - W * 0.07, b2[1]), (-W * 0.04, H * 1.02))
    meta = {'size': [W, H], 'anchor': [anchor[0] / W, anchor[1] / H], 'shadow_top': top / H,
            'sand_path': [[px / W, py / H] for px, py in sand_path],
            'star_spots': [[px / W, py / H] for px, py in placed]}

    def bez(p, t):
        (a, b, c, d) = p
        u = 1 - t
        return (u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0],
                u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1])

    def tangent(p, t, e=1e-3):
        x1, y1 = bez(p, max(0, t - e)); x2, y2 = bez(p, min(1, t + e))
        l = math.hypot(x2 - x1, y2 - y1) or 1
        return (x2 - x1) / l, (y2 - y1) / l

    dark = [hexrgb('#1E2A35'), hexrgb('#1E2A35'), hexrgb('#2B4563'), hexrgb('#5E9DBB')]
    light = [(255, 255, 255), hexrgb('#EAFDFF'), hexrgb('#EAFDFF'), hexrgb('#9FD6E3')]

    if o.trail == 'sand':
        # "flowing sand": grains stream down along the back edge of the starry shadow,
        # tight at the top, fanning out as they fall off the bottom-left corner.
        path = sand_path
        n = 170
        for k in range(n):
            t = rnd.random() ** 0.85
            x, y = bez(path, t)
            tx, ty = tangent(path, t)
            core = k % 3 == 0                      # a denser core keeps it reading as one stream
            sig = W * (0.003 + (0.012 if core else 0.034) * t)
            off = rnd.gauss(0, sig)
            x += -ty * off + tx * rnd.gauss(0, W * 0.006)
            y += tx * off + ty * rnd.gauss(0, W * 0.006)
            xi, yi = int(x), int(y)
            if not (0 <= xi < W and 0 <= yi < H) or silm[yi, xi]:
                continue
            over_sky = shm[yi, xi]
            rr = max(W * 0.0016, W * (0.0034 - 0.0012 * t) * rnd.uniform(0.55, 1.3))
            c = rnd.choice(light if over_sky else dark)
            if rnd.random() < 0.035 and t > 0.15:
                sparkle(dr, x, y, rr * 3.2, c)
            else:
                dr.ellipse([x - rr, y - rr, x + rr, y + rr], fill=c)
    elif o.trail == 'dots':
        sx, sy = left_at(0.30)
        p = ((sx - W * 0.012, sy), (sx - W * 0.10, sy + H * 0.04), (sx + W * 0.01, sy + H * 0.12), (sx - W * 0.10, sy + H * 0.19))
        for k in range(13):
            t = k / 12
            x, y = bez(p, t)
            rr = W * (0.0042 - 0.0026 * t) * rnd.uniform(0.75, 1.25)
            dr.ellipse([x - rr, y - rr, x + rr, y + rr], fill=dark[min(3, int(t * 3.2) + (k % 2))])

    # character on top
    out.paste(src, (0, 0), sil)
    if o.style == 'dark':
        # transparent outside the character + shadow, so the card's night sky shows through cleanly
        alpha = np.maximum(np.asarray(sil), np.asarray(sh))
        out = out.convert('RGBA')
        out.putalpha(Image.fromarray(alpha.astype(np.uint8)))
    out.save(o.out)
    import json, os
    with open(os.path.splitext(o.out)[0] + '.json', 'w') as f:
        json.dump(meta, f)
    print('saved', o.out, out.size, 'offset', dx, dy, 'stars', len(placed), 'anchor', meta['anchor'])


if __name__ == '__main__':
    main()
