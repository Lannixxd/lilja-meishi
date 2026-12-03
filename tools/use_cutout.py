#!/usr/bin/env python3
"""
Use the hand cut-out from Photoshop (art/lilja_ps_cutout.png, 2432×1664 RGBA, made from art/lilja_color_for_ps.png)
as the source of the pipeline:
  - soft alpha is kept only in a thin band around the figure; faint leftovers further out (haze, blotches) go
  - the cape counts as solid (the cut-out had made it see-through; it is replaced by the galaxy anyway)
  - composited onto the flat night of the original and written at source scale → art/lilja_nai_m1_cut.png
"""
import cv2
import numpy as np

CUT, CAPE, OUT = 'art/lilja_ps_cutout.png', 'art/lilja_nai_m1_cape_mask.png', 'art/lilja_nai_m1_cut.png'
BG = np.array([56, 28, 22], np.float32)          # BGR of the original's flat night


def main():
    im = cv2.imread(CUT, cv2.IMREAD_UNCHANGED).astype(np.float32)
    H, W = im.shape[:2]
    rgb, al = im[..., :3], im[..., 3] / 255
    solid = (al > 0.9).astype(np.uint8)
    n, cc, st, _ = cv2.connectedComponentsWithStats(solid, 8)
    body = np.isin(cc, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 400]).astype(np.uint8)
    band = cv2.dilate(body, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))) > 0
    al = np.where(band, al, 0)
    cape = cv2.resize(cv2.imread(CAPE, cv2.IMREAD_GRAYSCALE), (W, H)) > 127
    cape = cv2.dilate(cape.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    al = np.where(cape, 1.0, al)
    out = rgb * al[..., None] + BG * (1 - al[..., None])
    out = cv2.resize(out, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(OUT, np.clip(out, 0, 255).astype(np.uint8))
    print('saved', OUT, out.shape[:2], 'figure px', int(body.sum()))


if __name__ == '__main__':
    main()
