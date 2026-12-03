#!/usr/bin/env python3
"""
Black Pro-Mist look: highlights bloom softly into the dark (two blur radii, screen-blended),
blacks stay deep. Applied in place to the rendered card PNG(s).
usage: python3 tools/mist.py card.png [more.png ...] [--strength 0.42]
"""
import sys

import cv2
import numpy as np


def mist(path, k=0.42):
    img = cv2.imread(path).astype(np.float32) / 255
    H, W = img.shape[:2]
    lum = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    hi = np.clip((lum - 0.55) / 0.45, 0, 1) ** 1.5
    src = img * hi[..., None]
    glow = 0.55 * cv2.GaussianBlur(src, (0, 0), W * 0.005) + 0.45 * cv2.GaussianBlur(src, (0, 0), W * 0.018)
    out = 1 - (1 - img) * (1 - k * glow)
    cv2.imwrite(path, np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8))


if __name__ == '__main__':
    args = sys.argv[1:]
    k = 0.42
    if '--strength' in args:
        i = args.index('--strength'); k = float(args[i + 1]); del args[i:i + 2]
    for p in args:
        mist(p, k)
        print('mist', p)
