"""Paddock edge slivers, second pass (Zale, Dec 5 2026; design panel round 1).

Light strips along the Paddock's lower edge, and one by the Windmill/Grove junction, had dark grey outer
halves that read as slivers outside the neighborhood. This turns the grey halves into the map's black ground
(keeping the light inner halves and their antialiasing), so the Paddock edge stays the original straight line,
then runs the map's navy dashed border along that new stretch of edge, like every other outer edge.
Run once from the repo root on the original tile: python3 tools/map-pipeline/paddock_strips_dec05.py [--preview]
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
import cv2

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T5 = os.path.join(ROOT, 'farmmap', 't5')
F = 4898 / 2041
TILE = (2, 6)
GREY = np.array([48, 55, 49]); BLACK = np.array([15, 23, 18]); LIGHT = np.array([218, 178, 144])
NAVY = np.array([52, 66, 90])
ZONES = [(560, 400, 900, 800), (190, 760, 620, 1024), (630, 60, 780, 220)]   # tile px: lower strips, junction sliver

def main():
    p = os.path.join(T5, '%d_%d.webp' % TILE)
    T0 = Image.open(p).convert('RGB'); A = np.array(T0).astype(float); edge = np.zeros(A.shape[:2], bool)
    keep = np.zeros(A.shape[:2], 'uint8')                 # the dark building by the strips stays as drawn
    cv2.fillPoly(keep, [np.array([(590, 632), (672, 735), (556, 866), (462, 765)], np.int32)], 1)
    keep = keep.astype(bool)
    for (x0, y0, x1, y1) in ZONES:
        Z = A[y0:y1, x0:x1]; K = keep[y0:y1, x0:x1]
        v = GREY - BLACK; t = np.clip(((Z - BLACK) @ v) / (v @ v), 0, 1)
        on_gb = (np.abs(Z - (BLACK + t[..., None] * v)).sum(2) < 22) & (t > 0.12)
        w = LIGHT - GREY; s = np.clip(((Z - GREY) @ w) / (w @ w), 0, 1)
        on_lg = (np.abs(Z - (GREY + s[..., None] * w)).sum(2) < 26) & (s > 0.04) & (s < 0.9)
        on_gb &= ~K; on_lg &= ~K
        Z[on_gb] = BLACK
        Z[on_lg] = BLACK + s[on_lg][:, None] * (LIGHT - BLACK)
        A[y0:y1, x0:x1] = Z
        lt = Z.sum(2) > 330; bk = np.abs(Z - BLACK).sum(2) < 24
        e = lt & (np.roll(bk, 2, 0) | np.roll(bk, -2, 0) | np.roll(bk, 2, 1) | np.roll(bk, -2, 1))
        e[:3, :] = e[-3:, :] = False; e &= ~K; e[:, :3] = e[:, -3:] = False
        edge[y0:y1, x0:x1] |= e
    inner = cv2.dilate((np.abs(A - np.array([31, 30, 32])).sum(2) < 8).astype('uint8'), np.ones((19, 19), 'uint8')).astype(bool)
    stray = keep & ~inner & (np.abs(A - GREY).sum(2) < 30)                       # grey bits of the strips inside the guard
    A[stray] = BLACK
    if '--edges' in sys.argv: Image.fromarray((edge * 255).astype('uint8')).save('/tmp/edge.png')
    S = 4; H, Wd = edge.shape; m = Image.new('L', (Wd * S, H * S), 0); dr = ImageDraw.Draw(m)
    cs, _ = cv2.findContours(cv2.dilate(edge.astype('uint8'), np.ones((3, 3), 'uint8')), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    for c in cs:
        if len(c) < 60: continue
        pts = c[:, 0, :].astype(float); pts = pts[: len(pts) // 2]
        k = 9; sm = np.array([pts[max(0, i - k):i + k + 1].mean(0) for i in range(len(pts))])
        run, pos = [], 0.0
        def flush():
            if len(run) > 1: dr.line([(u * S, v * S) for u, v in run], fill=255, width=7 * S, joint='curve')
        for i in range(len(sm)):
            if i: pos += float(np.hypot(*(sm[i] - sm[i - 1])))
            if (pos % 48) < 34: run.append(tuple(sm[i]))
            else: flush(); run = []
        flush()
    a = np.array(m.resize((Wd, H), Image.LANCZOS)).astype(float)[..., None] / 255
    A = A * (1 - a) + NAVY * a
    T = Image.fromarray(np.clip(A, 0, 255).astype('uint8'))
    if '--preview' in sys.argv:
        out = Image.new('RGB', (2 * 1024 + 20, 1024), 'white'); out.paste(T0, (0, 0)); out.paste(T, (1044, 0)); out.save('/tmp/sliv_prev.png'); return
    T.save(p, 'WEBP', quality=90); print('tile', p)
    m5p = os.path.join(ROOT, 'farmmap', 'map5.webp'); M5 = Image.open(m5p).convert('RGB')
    bx0, by0 = TILE[0] * 1024, TILE[1] * 1024
    sx0, sy0, sx1, sy1 = 860, 2565, 1275, 2985
    reg = T.crop((round(sx0 * F) - bx0, round(sy0 * F) - by0, round(sx1 * F) - bx0, round(sy1 * F) - by0)).resize((sx1 - sx0, sy1 - sy0), Image.LANCZOS)
    M5.paste(reg, (sx0, sy0)); M5.save(m5p, 'WEBP', quality=90); print('map5 region', (sx0, sy0, sx1, sy1))

if __name__ == '__main__':
    main()
