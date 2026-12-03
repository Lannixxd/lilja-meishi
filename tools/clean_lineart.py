#!/usr/bin/env python3
"""
Clean the "diffusion noise" out of AI line art.

What reads as noise in AI anime line art is mostly *structure*, not pixel grain:
lots of short broken hatching strokes, thin white specular streaks, and mottled fills.
This keeps the long, confident lines and flattens the rest.

  1. upscale 2x (smoother curves to work with)
  2. estimate the flat fill under the lines (morphological close + open)
  3. in light areas (hair / face / hands): keep a dark stroke only if it belongs to a long,
     confident line (hysteresis on stroke strength + minimum size); drop short hatching
     and white streaks; replace the fill with a smoothed version
  4. dark areas (night sky, uniform with white outlines) are left as they are, lightly denoised

usage: python3 tools/clean_lineart.py in.png out.png [--min-area 220] [--strong 70] [--weak 28] [--mirror]
       [--key '#18242F']   also turn the flat background colour into transparency (colour-to-alpha)
needs: opencv-python-headless, numpy, pillow
"""
import argparse

import cv2
import numpy as np
from PIL import Image


def hexbgr(h):
    h = h.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return np.array([b, g, r], np.float32)


def strip_stars(out, light, o):
    import json
    H, W = out.shape[:2]
    lum = cv2.cvtColor(out.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    sky = np.median(out[:16].reshape(-1, 3), 0)
    sky_l = float(cv2.cvtColor(sky.reshape(1, 1, 3).astype(np.uint8), cv2.COLOR_BGR2GRAY)[0, 0])
    bright = (lum > sky_l + 28).astype(np.uint8)
    # anything touching the figure (light areas) is part of her, not a floating star
    nl, ccl, stl, _ = cv2.connectedComponentsWithStats(light.astype(np.uint8), connectivity=8)
    big = np.nonzero(stl[:, cv2.CC_STAT_AREA] > 0.004 * H * W)[0]
    big = big[big != 0]
    figure = cv2.dilate(np.isin(ccl, big).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    n, cc, stats, cent = cv2.connectedComponentsWithStats(bright, connectivity=8)
    touch = np.bincount(cc[figure > 0], minlength=n) > 0
    bw, bh = stats[:, cv2.CC_STAT_WIDTH], stats[:, cv2.CC_STAT_HEIGHT]
    lim = 0.28 * max(H, W)                     # the big ring is larger than this and stays
    rm = [i for i in range(1, n) if not touch[i] and max(bw[i], bh[i]) < lim]
    mask = np.isin(cc, rm)
    # star cores: erase thin lines (constellation strokes) and keep the chunky centres
    core = cv2.morphologyEx(mask.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    m2, cc2, st2, ce2 = cv2.connectedComponentsWithStats(core, connectivity=8)
    stars = []
    for j in range(1, m2):
        x0, y0, w, h, area = st2[j]
        # size: extent of the original bright blob around this core
        ys, xs = np.nonzero(mask[max(0, y0 - 40):y0 + h + 40, max(0, x0 - 40):x0 + w + 40])
        r = max(w, h) / 2
        if len(xs):
            cx, cy = ce2[j][0] - max(0, x0 - 40), ce2[j][1] - max(0, y0 - 40)
            dd = np.hypot(xs - cx, ys - cy)
            near = dd[dd < 40]
            if len(near):
                r = max(r, float(np.percentile(near, 97)))
        stars.append({'x': float(ce2[j][0] / W), 'y': float(ce2[j][1] / H), 'r': float(r / W), 'core': int(area)})
    # paint the sky back over them
    grow = cv2.dilate(mask.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    out = out.copy()
    out[grow] = sky
    json.dump({'stars': stars, 'sky_bgr': sky.tolist()}, open(o.strip_stars, 'w'))
    print('stripped', len(rm), 'sky marks;', len(stars), 'star cores ->', o.strip_stars)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('inp')
    ap.add_argument('out')
    ap.add_argument('--scale', type=float, default=2.0)
    ap.add_argument('--min-area', type=int, default=220, help='smallest line piece kept (px at 2x)')
    ap.add_argument('--strong', type=float, default=70, help='stroke strength that counts as a confident line')
    ap.add_argument('--weak', type=float, default=28, help='faintest stroke kept when attached to a confident line')
    ap.add_argument('--light', type=float, default=150, help='fill luminance above which an area counts as light')
    ap.add_argument('--mirror', action='store_true')
    ap.add_argument('--key', default=None, help='background colour to make transparent, e.g. auto or #18242F')
    ap.add_argument('--strip-stars', default=None, metavar='JSON',
                    help='remove the AI-drawn stars / constellation lines floating in the dark sky and write '
                         'their centres + sizes to JSON, so they can be redrawn by hand on the card')
    o = ap.parse_args()

    img = cv2.imread(o.inp, cv2.IMREAD_COLOR)
    if o.mirror:
        img = cv2.flip(img, 1)
    img = cv2.resize(img, None, fx=o.scale, fy=o.scale, interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    lum = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)

    k = int(round(4.5 * o.scale)) | 1
    ell = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    # fill under the lines: close removes thin dark strokes, open removes thin bright streaks
    fill = cv2.morphologyEx(cv2.morphologyEx(img, cv2.MORPH_CLOSE, ell), cv2.MORPH_OPEN, ell)
    fill_l = cv2.morphologyEx(cv2.morphologyEx(lum, cv2.MORPH_CLOSE, ell), cv2.MORPH_OPEN, ell)
    light = fill_l > o.light
    light = cv2.morphologyEx(light.astype(np.uint8), cv2.MORPH_ERODE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))).astype(bool)

    # dark-stroke strength in light areas
    D = np.clip(fill_l - lum, 0, 255)
    D[~light] = 0
    weak = (D > o.weak).astype(np.uint8)
    strong = D > o.strong
    n, cc, stats, _ = cv2.connectedComponentsWithStats(weak, connectivity=8)
    strong_count = np.bincount(cc[strong], minlength=n)
    keep_ids = np.nonzero((stats[:, cv2.CC_STAT_AREA] >= o.min_area) & (strong_count >= o.min_area * 0.25))[0]
    keep_ids = keep_ids[keep_ids != 0]
    keep = np.isin(cc, keep_ids)
    # soft mask so kept lines keep their own anti-aliasing
    m = cv2.GaussianBlur(cv2.dilate(keep.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 0.8)
    m = np.clip(m, 0, 1)[..., None]

    smooth_fill = cv2.bilateralFilter(fill, 9, 18, 7)
    smooth_fill = cv2.GaussianBlur(smooth_fill, (0, 0), 1.2)
    lightf = cv2.GaussianBlur(light.astype(np.float32), (0, 0), 1.5)[..., None]
    cleaned_light = img * m + smooth_fill * (1 - m)
    dark_part = cv2.bilateralFilter(img, 7, 12, 5)
    out = cleaned_light * lightf + dark_part * (1 - lightf)
    out = np.clip(out, 0, 255)

    if o.strip_stars:
        out = strip_stars(out, light, o)

    res = Image.fromarray(cv2.cvtColor(out.astype(np.uint8), cv2.COLOR_BGR2RGB))
    if o.key:
        bg = np.median(np.concatenate([out[:8].reshape(-1, 3), out[:, :8].reshape(-1, 3), out[:, -8:].reshape(-1, 3)]), 0) \
            if o.key == 'auto' else hexbgr(o.key)
        # colour-to-alpha against the background colour (like GIMP): keeps anti-aliasing, works for lines
        # both lighter and darker than the background
        diff = out - bg
        lim = np.where(diff >= 0, 255 - bg, bg)
        a = np.clip(np.max(np.abs(diff) / np.maximum(lim, 1), axis=-1), 0, 1)
        a = np.where(a < 0.035, 0, a)
        col = bg + diff / np.maximum(a[..., None], 1e-3)
        rgba = np.dstack([cv2.cvtColor(np.clip(col, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB), (a * 255).astype(np.uint8)])
        res = Image.fromarray(rgba, 'RGBA')
        print('keyed background', bg[::-1].round(1))
    res.save(o.out)
    print('saved', o.out, res.size, 'kept line pieces', len(keep_ids), 'of', n - 1)


if __name__ == '__main__':
    main()
