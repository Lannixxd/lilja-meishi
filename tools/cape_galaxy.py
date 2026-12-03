#!/usr/bin/env python3
"""
Turn Lilja's sailor-collar cape into a piece of the night sky (art/lilja_nai_m1.png).

Writes:
  art/lilja_nai_m1_galaxy_color_base.png   colour render, cape filled with a smooth painted nebula
  art/lilja_nai_m1_galaxy_mono_base.png    two-tone (night navy + white) version of the same picture
  art/lilja_nai_m1_galaxy.json             star spots inside the cape + where its edge dissolves,
                                           for the hand-drawn stars / stardust added by tools/cape_stars.cjs
Everything is smooth gradients and soft shapes (no pixel noise); the stars are drawn later as pen strokes.
"""
import json

import cv2
import numpy as np

SRC = 'art/lilja_nai_m1_cut.png'   # ear-fixed render, hand cut out in PS (tools/use_cutout.py)
MASK = 'art/lilja_nai_m1_cape_mask.png'
SCALE = 2


def hexbgr(h):
    h = h.lstrip('#')
    return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)


def main():
    img = cv2.imread(SRC).astype(np.float32)
    img = cv2.resize(img, None, fx=SCALE, fy=SCALE, interpolation=cv2.INTER_LANCZOS4)
    m = cv2.imread(MASK, cv2.IMREAD_GRAYSCALE)
    m = cv2.resize(m, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255
    m = cv2.GaussianBlur(m, (0, 0), 1.2)
    H, W = m.shape

    # cape axis: from the collar to the tip of the cape
    c0 = np.array([440, 520]) * SCALE
    c1 = np.array([815, 715]) * SCALE
    axis = (c1 - c0) / np.linalg.norm(c1 - c0)
    nrm = np.array([-axis[1], axis[0]])
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    rel = np.dstack([xx - c0[0], yy - c0[1]])
    u = np.clip((rel @ axis) / np.linalg.norm(c1 - c0), 0, 1)       # 0 at collar → 1 at tip
    v = rel @ nrm                                                      # across the cape

    # base: deep navy at the collar → royal blue → misty cyan toward the back edge
    stops = [(0.0, '#10163a'), (0.35, '#1a2766'), (0.7, '#27428a'), (1.0, '#4a7fb6')]
    base = np.zeros((H, W, 3), np.float32)
    for k in range(3):
        base[..., k] = np.interp(u, [s for s, _ in stops], [hexbgr(c)[k] for _, c in stops])

    # milky way: a soft band running along the cape, slightly curved, with a dark dust lane
    centre = 10 * SCALE + 18 * SCALE * np.sin(u * np.pi)
    band = np.exp(-((v - centre) / (34 * SCALE)) ** 2) * (0.25 + 0.55 * u)
    core = np.exp(-((v - centre) / (12 * SCALE)) ** 2) * (0.15 + 0.35 * u)
    lane = np.exp(-((v - centre - 9 * SCALE) / (5 * SCALE)) ** 2) * 0.35 * u
    glow = hexbgr('#9fd6e3'); white = hexbgr('#eafdff')
    neb = base * (1 - band[..., None]) + glow * band[..., None]
    neb = neb * (1 - core[..., None]) + white * core[..., None]
    neb = neb * (1 - lane[..., None] * 0.6)
    # a couple of large, very soft nebula clouds (low frequency only)
    for (cx, cy, r, a, col) in [(700, 650, 70, 0.22, '#6fb2d6'), (560, 575, 55, 0.14, '#7a8fd0')]:
        g = np.exp(-(((xx - cx * SCALE) ** 2 + (yy - cy * SCALE) ** 2) / (2 * (r * SCALE) ** 2)))[..., None] * a
        neb = neb * (1 - g) + hexbgr(col) * g
    # inner shadow where the cape meets her jacket / collar, so it still reads as cloth
    dist = cv2.distanceTransform((m > 0.5).astype(np.uint8), cv2.DIST_L2, 5)
    shade = np.clip(1 - dist / (10 * SCALE), 0, 1) * 0.35
    neb = neb * (1 - shade[..., None])

    color = img * (1 - m[..., None]) + neb * m[..., None]

    # the back edge dissolves: a faint nebula haze just outside the cape, toward the night
    outside = cv2.GaussianBlur(m, (0, 0), 16 * SCALE) - m
    outside = np.clip(outside, 0, 1) * (u > 0.25) * 0.55
    haze = hexbgr('#2c4a86')
    color = color * (1 - outside[..., None]) + haze * outside[..., None]
    cv2.imwrite('art/lilja_nai_m1_galaxy_color_base.png', np.clip(color, 0, 255).astype(np.uint8))

    # ---------- two-tone (monochrome) ----------
    lum = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    lum = cv2.bilateralFilter(lum, 9, 30, 5)
    t, w = 98, 6
    a = np.clip((lum - (t - w)) / (2 * w), 0, 1)
    a = a * (1 - m)                       # the cape becomes night
    # saturated blue ribbons sit right on the threshold and turn grey; make them a clean navy accent
    b_, g_, r_ = img[..., 0], img[..., 1], img[..., 2]
    ribbon = ((b_ - r_) > 100) & (lum > 60) & (lum < 190)
    ribbon = cv2.GaussianBlur(ribbon.astype(np.float32), (0, 0), 0.8)
    a = a * (1 - ribbon)
    # keep line art whatever its colour: anything clearly darker than its immediate surroundings is a line
    # (skin lines are light brown in the source, so a plain threshold turned the fingers into a white blob)
    lum0 = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    ell = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    D = cv2.morphologyEx(lum0, cv2.MORPH_CLOSE, ell) - lum0
    seed = (D > 16).astype(np.uint8)
    n, cc, st, _ = cv2.connectedComponentsWithStats(seed, 8)
    seed = np.isin(cc, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 30])
    L = np.clip((D - 10) / 22, 0, 1) * cv2.dilate(seed.astype(np.uint8), np.ones((3, 3), np.uint8))
    a = a * (1 - L)
    NIGHT = hexbgr('#1b2530'); PAPER = hexbgr('#f6fbfd')
    mono = NIGHT * (1 - a[..., None]) + PAPER * a[..., None]
    cv2.imwrite('art/lilja_nai_m1_galaxy_mono_base.png', np.clip(mono, 0, 255).astype(np.uint8))

    # ---------- star spots inside the cape (denser along the milky way) ----------
    rng = np.random.default_rng(11)
    inner = (cv2.erode((m > 0.5).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)
    ys, xs = np.nonzero(inner)
    wgt = (band[ys, xs] + 0.08) * (0.3 + u[ys, xs])
    wgt = wgt / wgt.sum()
    pick = rng.choice(len(xs), size=min(60, len(xs)), replace=False, p=wgt)
    spots = []
    for i in pick:
        x, y = xs[i], ys[i]
        if all((x - a_) ** 2 + (y - b_) ** 2 > (9 * SCALE) ** 2 for a_, b_, _ in spots):
            spots.append((int(x), int(y), float(band[y, x])))
    meta = {'size': [W, H], 'scale': SCALE,
            'spots': [[x / W, y / H, b] for x, y, b in spots[:34]],
            'tip': [c1[0] / W, c1[1] / H], 'collar': [c0[0] / W, c0[1] / H],
            'band': [[float((c0 + uu * (c1 - c0) + nrm * (10 * SCALE + 18 * SCALE * np.sin(uu * np.pi)))[0] / W),
                      float((c0 + uu * (c1 - c0) + nrm * (10 * SCALE + 18 * SCALE * np.sin(uu * np.pi)))[1] / H)]
                     for uu in np.linspace(0.08, 0.97, 12)]}
    json.dump(meta, open('art/lilja_nai_m1_galaxy.json', 'w'))
    print('done', W, H, 'spots', len(meta['spots']))


if __name__ == '__main__':
    main()
