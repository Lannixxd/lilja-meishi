#!/usr/bin/env python3
"""
Move the ear forward in the ORIGINAL render (art/lilja_nai_m1.png) with a smooth liquify warp.
The ear and the dark inner hair right behind it travel together, so their relationship stays exactly as drawn;
the effect fades out long before the face, the braid bow, the hands and the cape.

usage: python3 tools/liquify_ear.py [--dx -40] [--dy 10]      (pixels at the source's 1216×832 scale)
writes art/lilja_nai_m1_liq.png, which the rest of the pipeline uses as its source
"""
import argparse

import cv2
import numpy as np

SRC, OUT = 'art/lilja_nai_m1.png', 'art/lilja_nai_m1_liq.png'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dx', type=float, default=-40)
    ap.add_argument('--dy', type=float, default=10)
    ap.add_argument('--cx', type=float, default=448)   # ear centre in the source
    ap.add_argument('--cy', type=float, default=345)
    ap.add_argument('--sx', type=float, default=78)    # reach of the warp
    ap.add_argument('--sy', type=float, default=70)
    o = ap.parse_args()

    img = cv2.imread(SRC)
    H, W = img.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    w = np.exp(-(((xx - o.cx) / o.sx) ** 2 + ((yy - o.cy) / o.sy) ** 2))
    # inverse map, solved by fixed-point iteration so the moved ear keeps its exact shape
    mx, my = xx.copy(), yy.copy()
    for _ in range(6):
        ww = np.exp(-(((mx - o.cx) / o.sx) ** 2 + ((my - o.cy) / o.sy) ** 2))
        mx = xx - o.dx * ww
        my = yy - o.dy * ww
    out = cv2.remap(img, mx, my, interpolation=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    cv2.imwrite(OUT, out)
    print('saved', OUT, 'max shift', round(float(np.hypot(o.dx, o.dy) * w.max()), 1), 'px')


if __name__ == '__main__':
    main()
