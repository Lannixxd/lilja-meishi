#!/usr/bin/env python3
"""
Detail fixes on the two-tone render (after tools/cape_galaxy.py), from the user's three circles:
  1. hair bow: the blue bow went navy and broke into fragments -> one clean navy bow (outline added in SVG)
  2. hands / tie / badge: jagged tie edges smoothed; the noisy school badge becomes a plain navy patch
     (a hand-drawn star goes in it later — 初星 = "first star")
  3. cape tip: the white "spoon" of rim light is removed; the tip dissolves into stardust instead
Writes art/lilja_nai_m1_galaxy_mono_fixed.png and adds bow / badge / tip info to art/lilja_nai_m1_galaxy.json
"""
import json

import cv2
import numpy as np

NIGHT = np.array([0x30, 0x25, 0x1B], np.float32)  # BGR #1b2530
PAPER = np.array([0xFD, 0xFB, 0xF6], np.float32)


def patch_ear(a, H, W, src='art/lilja_ear_fix_src.png'):
    """Ear from a 1:1 re-render (correct position): align it, convert to two-tone, swap in the ear area only.
    The solid dark inner hair behind the ear stays from the original."""
    new = cv2.imread(src, cv2.IMREAD_GRAYSCALE)
    newU = cv2.resize(new, (W, H), interpolation=cv2.INTER_CUBIC)
    old8 = np.clip(a * 255, 0, 255).astype(np.uint8)
    f = 4
    o4 = cv2.resize(old8, (W // f, H // f)).astype(np.float32) / 255
    n4 = cv2.resize(newU, (W // f, H // f)).astype(np.float32) / 255
    m4 = np.zeros_like(o4, np.uint8); m4[20:300, 40:300] = 1; m4[140:200, 190:250] = 0
    warp = np.eye(2, 3, dtype=np.float32)
    _, warp = cv2.findTransformECC(o4, n4, warp, cv2.MOTION_AFFINE,
                                   (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), m4, 5)
    warp[:, 2] *= f
    al = cv2.warpAffine(newU, warp, (W, H), flags=cv2.INTER_CUBIC + cv2.WARP_INVERSE_MAP, borderValue=255)
    # its texture noise: median, then the same kind of two-tone cut with a soft edge
    al = cv2.medianBlur(al, 5).astype(np.float32)
    an = np.clip((al - 120) / 50, 0, 1)
    # where to swap: the new ear + the old ear spot, bounded through plain hair
    # the whole stretch from the ear back to the hair tips: once the ear moves forward, the old dark
    # inner-hair patch would float in the middle of the hair, so this area comes from the re-render too
    poly = np.array([(752, 600), (905, 584), (1010, 596), (1130, 636), (1190, 700), (1180, 800), (1130, 905),
                     (1010, 945), (905, 905), (822, 832), (796, 792), (750, 748), (742, 668)], np.int32)
    pm = np.zeros((H, W), np.uint8); cv2.fillPoly(pm, [poly], 1)
    solid = np.zeros((H, W), np.uint8)
    # wide cross-fade so slightly offset hair lines merge, then snap back to two tones
    pmf = cv2.GaussianBlur(pm.astype(np.float32), (0, 0), 4.0) * (1 - solid)
    out = a * (1 - pmf) + an * pmf
    near = cv2.dilate(pm, np.ones((21, 21), np.uint8)) > 0
    out[near] = np.clip((out[near] - 0.5) * 3.5 + 0.5, 0, 1)
    return out


def move_ear(a, meta, H, W):
    # polygon of the ear (art px @2x), stopping at the band of side hair that crosses in front of its lower part
    ear = np.array([(860, 614), (885, 608), (912, 615), (931, 633), (941, 665), (940, 700), (926, 726), (911, 741),
                    (902, 744), (886, 727), (861, 700), (843, 674), (839, 660), (843, 638)], np.int32)
    EAR_DX, EAR_DY = -105, 28
    em = np.zeros((H, W), np.uint8); cv2.fillPoly(em, [ear], 1)
    em = cv2.dilate(em, np.ones((5, 5), np.uint8)).astype(np.float32)
    patch = a.copy()
    # old spot becomes plain hair: clear the ear's thin lines (and stubs around it) to white,
    # but keep the solid dark inner-hair area behind it exactly as it was
    dark = (patch < 0.5).astype(np.uint8)
    solid = cv2.morphologyEx(dark, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    hole = cv2.dilate(em.astype(np.uint8), np.ones((9, 9), np.uint8)) & (1 - solid)
    hole = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 0.8)
    a = np.maximum(a, hole)
    M = np.float32([[1, 0, EAR_DX], [0, 1, EAR_DY]])
    em2 = cv2.warpAffine(em, M, (W, H))
    patch2 = cv2.warpAffine(patch, M, (W, H), borderValue=1)
    em2 = cv2.GaussianBlur(em2, (0, 0), 1.0)
    a = a * (1 - em2) + patch2 * em2
    # close the ear lobe below the moved patch with one light pen line
    lobe = np.array([(797, 762), (795, 775), (787, 784), (775, 788), (762, 785), (752, 776), (747, 765)], np.int32)
    ln = np.zeros((H, W), np.uint8)
    cv2.polylines(ln, [lobe], False, 255, 3, cv2.LINE_AA)
    a = np.minimum(a, 1 - ln.astype(np.float32) / 255)
    meta['ear'] = {'old': ear.tolist(), 'shift': [EAR_DX, EAR_DY]}
    return a


def main():
    mono = cv2.imread('art/lilja_nai_m1_galaxy_mono_base.png').astype(np.float32)
    H, W = mono.shape[:2]
    orig = cv2.resize(cv2.imread('art/lilja_nai_m1_cut.png'), (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.int32)
    ob, og, orr = orig[..., 0], orig[..., 1], orig[..., 2]
    # whiteness of the mono render (0 = night, 1 = paper)
    a = np.clip((mono[..., 1] - NIGHT[1]) / (PAPER[1] - NIGHT[1]), 0, 1)
    meta = json.load(open('art/lilja_nai_m1_galaxy.json'))

    # ---- 1. bow at the end of the braid: one solid navy shape (outline drawn later in SVG) ----
    x0, y0, x1, y1 = 1236, 176, 1490, 405
    sub = ((ob - orr) > 50) & (ob > 120) & (og < 225)
    rib = np.zeros((H, W), np.uint8)
    rib[y0:y1, x0:x1] = sub[y0:y1, x0:x1]
    rib = cv2.morphologyEx(rib, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    n, cc, st, _ = cv2.connectedComponentsWithStats(rib, 8)
    keep = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 300]
    rib = np.isin(cc, keep).astype(np.uint8)
    cnts, _ = cv2.findContours(rib, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    bow = np.zeros_like(rib)
    cv2.drawContours(bow, cnts, -1, 1, -1)
    bow = (cv2.GaussianBlur(bow.astype(np.float32), (0, 0), 2.0) > 0.5).astype(np.float32)
    # render it like her hair and hands: white ribbon, dark line art taken from the source
    lum0 = cv2.cvtColor(orig.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    D = cv2.morphologyEx(lum0, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) - lum0
    L = np.clip((D - 10) / 22, 0, 1)
    edge = cv2.morphologyEx(bow.astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)).astype(np.float32)
    # the mask is cut where it leaves the box: that cut is not an outline, don't draw it
    cut = np.zeros((H, W), bool); cut[y0:y1, x0:x1] = True
    cut[y0 + 4:y1 - 4, x0 + 4:x1 - 4] = False
    edge[cut] = 0
    # only confident source lines; faint shading lines turned into grey ghosts
    Ls = np.where(L > 0.6, L, 0)
    a = np.where(bow > 0, 1 - np.maximum(Ls, edge), a)
    meta['bow'] = []

    # ---- 1b. collar bow + its tails: white ribbon with dark outline (it had vanished into the dark cape),
    #          and the shaded shirt collar back to white (the blue-ribbon rule had caught it)
    lumO = cv2.cvtColor(orig.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    DO = cv2.morphologyEx(lumO, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) - lumO
    LO = np.clip((DO - 10) / 22, 0, 1)
    qx0, qy0, qx1, qy1 = 520, 940, 1200, 1600
    box = np.zeros((H, W), bool); box[qy0:qy1, qx0:qx1] = True
    cape = cv2.resize(cv2.imread('art/lilja_nai_m1_cape_mask.png', cv2.IMREAD_GRAYSCALE), (W, H)) > 127
    rib2 = (orr < 95) & (ob > 120) & ((ob - orr) > 70) & box
    rib2 = cv2.morphologyEx(rib2.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, cc, st, _ = cv2.connectedComponentsWithStats(rib2, 8)
    rib2 = np.isin(cc, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 120])
    collar = box & ~cape & (lumO > 98)
    # only continuous lines survive here; broken shading fragments on the placket are dropped
    lines = (LO > 0.45).astype(np.uint8) & box.astype(np.uint8)
    n, cc, st, _ = cv2.connectedComponentsWithStats(lines, 8)
    longl = np.isin(cc, [i for i in range(1, n) if max(st[i, cv2.CC_STAT_WIDTH], st[i, cv2.CC_STAT_HEIGHT]) > 45])
    LOc = np.where(longl, LO, 0)
    a[collar] = np.maximum(a[collar], 1 - LOc[collar])
    rib2 = cv2.morphologyEx(rib2.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    rib2 = (cv2.GaussianBlur(rib2.astype(np.float32), (0, 0), 1.6) > 0.5).astype(np.uint8)
    cnts2, _ = cv2.findContours(rib2, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    rib2 = np.zeros_like(rib2); cv2.drawContours(rib2, cnts2, -1, 1, -1)     # fill holes in the knot
    rib2 = rib2 > 0
    edge2 = cv2.morphologyEx(rib2.astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0
    a[rib2] = 1
    a[edge2] = 0

    # ---- 1c. where the two collar-ribbon tails cross the shirt placket: light → white, long lines only ----
    tails = np.array([(600, 1150), (770, 1112), (830, 1175), (655, 1440), (592, 1440), (588, 1330)], np.int32)
    tz = np.zeros((H, W), np.uint8); cv2.fillPoly(tz, [tails], 1)
    tz = tz.astype(bool) & ~cape
    light2 = tz & (lumO > 70)
    a[light2] = 1 - LOc[light2]

    # ---- 2. badge + tie ----
    bx0, by0, bx1, by1 = 500, 1420, 700, 1640
    red = np.zeros((H, W), bool)
    red[by0:by1, bx0:bx1] = ((orr - ob) > 25)[by0:by1, bx0:bx1]
    ys, xs = np.nonzero(red)
    if len(xs):
        rx0, rx1, ry0, ry1 = xs.min() - 6, xs.max() + 6, ys.min() - 6, ys.max() + 6
        patch = np.zeros((H, W), np.uint8)
        r = 8
        cv2.rectangle(patch, (int(rx0) + r, int(ry0)), (int(rx1) - r, int(ry1)), 1, -1)
        cv2.rectangle(patch, (int(rx0), int(ry0) + r), (int(rx1), int(ry1) - r), 1, -1)
        for cx_, cy_ in [(rx0 + r, ry0 + r), (rx1 - r, ry0 + r), (rx0 + r, ry1 - r), (rx1 - r, ry1 - r)]:
            cv2.circle(patch, (int(cx_), int(cy_)), r, 1, -1)
        a[patch > 0] = 0
        meta['badge'] = [float((rx0 + rx1) / 2 / W), float((ry0 + ry1) / 2 / H), float((rx1 - rx0) / W), float((ry1 - ry0) / H)]
    tx0, ty0, tx1, ty1 = 420, 1130, 920, H
    region = a[ty0:ty1, tx0:tx1].copy()
    dark = (region < 0.5).astype(np.uint8)
    n, cc, st, _ = cv2.connectedComponentsWithStats(dark, 8)
    big = np.isin(cc, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 1500]).astype(np.float32)
    # smooth only the big shapes (tie, collar flap); thin finger lines stay untouched
    sm = cv2.GaussianBlur(big, (0, 0), 2.2)
    big_s = np.clip((sm - 0.5) * 6 + 0.5, 0, 1)
    region = np.where(big > 0, 1 - big_s, region)
    region = np.minimum(region, 1 - big_s)
    a[ty0:ty1, tx0:tx1] = region

    # ---- 3. cape tip: remove the detached white "spoon" ----
    cx0, cy0, cx1, cy1 = 1392, 1388, 1700, 1500
    a[cy0:cy1, cx0:cx1] = 0
    meta['tip'] = [1392 / W, 1392 / H]          # stardust now starts where the rim line stops

    # ---- 5. ear (experimental, off): the render placed it too far back (compared with the official character art, not included in this repository).
    # Moving it in two-tone leaves seams in the surrounding hair lines; fix it in the source with an inpaint instead.
    MOVE_EAR = False
    if MOVE_EAR:
        a = move_ear(a, meta, H, W)
    # instead: take the ear from a 1:1 re-render that has it in the right place
    # patch_ear() is off: the ear is moved in the original render instead (tools/liquify_ear.py)
    meta.pop('ear_patch', None)

    # ---- 4. stray fragments on the figure: tiny white islands in the dark, tiny dark specks in the white ----
    fig = np.zeros((H, W), bool); fig[:, :1560] = True          # floating particles further right stay
    wht = (a > 0.5).astype(np.uint8)
    n, cc, st, _ = cv2.connectedComponentsWithStats(wht, 8)
    small = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] < 90]
    a[np.isin(cc, small) & fig] = 0
    drk = (a < 0.5).astype(np.uint8)
    n, cc, st, _ = cv2.connectedComponentsWithStats(drk, 8)
    specks = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] < 14]
    a[np.isin(cc, specks) & fig] = 1

    # ---- 6. smooth jagged contours: tiny blur, then back to two tones with a soft anti-aliased edge ----
    sm = cv2.GaussianBlur(a, (0, 0), 1.1)
    sm = np.clip((sm - 0.5) * 2.6 + 0.5, 0, 1)
    a = np.where(fig, sm, a)
    # once more after smoothing: pinholes inside lines and stray dots at broken line ends
    for val, lim in ((1, 40), (0, 25)):
        b = ((a > 0.5) if val else (a < 0.5)).astype(np.uint8)
        n, cc, st, _ = cv2.connectedComponentsWithStats(b, 8)
        tiny = np.isin(cc, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] < lim]) & fig
        grow = cv2.dilate(tiny.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)   # incl. its soft edge
        a[grow] = 0.0 if val else 1.0

    # ---- 6b. braid + bow: faint grey ghost lines (not attached to any real line) back to white ----
    gx0, gy0, gx1, gy1 = 1000, 160, 1480, 420
    r = a[gy0:gy1, gx0:gx1]
    faint = (r > 0.2) & (r < 0.92)
    near_line = cv2.dilate((r <= 0.2).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    ghost = faint & ~near_line
    ghost = cv2.dilate(ghost.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (r > 0.2) & ~near_line
    r[ghost] = 1.0

    # ---- 7. two tiny spot fixes (user's circles): nothing else is touched ----
    # faint grey ring inside the braid bow's white ribbon → white
    r = a[286:301, 1328:1362]
    r[r > 0.35] = 1.0
    # thin white highlight line crossing a strand behind the ear (made a little cross) → removed;
    # an opening only erases white features thinner than ~5 px inside this small box
    x0, y0, x1, y1 = 1015, 785, 1084, 862
    wt = (a[y0:y1, x0:x1] > 0.5).astype(np.uint8)
    keep = cv2.morphologyEx(wt, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (6, 6)))
    thin = (wt > 0) & (keep == 0)
    thin = cv2.dilate(thin.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    a[y0:y1, x0:x1][thin & (keep == 0)] = 0.0
    wt = (a[y0:y1, x0:x1] > 0.5).astype(np.uint8)
    n, cc, st, _ = cv2.connectedComponentsWithStats(wt, 8)
    dots = cv2.dilate(np.isin(cc, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] < 30]).astype(np.uint8), np.ones((3, 3), np.uint8))
    a[y0:y1, x0:x1][dots > 0] = 0.0

    out = NIGHT * (1 - a[..., None]) + PAPER * a[..., None]
    cv2.imwrite('art/lilja_nai_m1_galaxy_mono_fixed.png', np.clip(out, 0, 255).astype(np.uint8))
    json.dump(meta, open('art/lilja_nai_m1_galaxy.json', 'w'))
    print('fixed; bow contours', len(meta['bow']), 'badge', meta.get('badge'))


if __name__ == '__main__':
    main()
