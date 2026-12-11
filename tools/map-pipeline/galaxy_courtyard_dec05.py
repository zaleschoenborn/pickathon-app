"""Galaxy Barn = the barn only; the brown strip below it joins the Courtyard (Zale, Dec 5 2026).

Edits the 2027 map art in place (farmmap/t5 full-detail tiles and farmmap/map5.webp):
  1. the barn is redrawn where its painted stamp was (the vector stamp moves up into the barn);
  2. the brown dotted strip and the dashed line under it turn Courtyard pink;
  3. the Courtyard's left edge runs as one smooth dashed line from the barn down
     (the small yellow wedge between the strip's rounded corner and the Courtyard joins it).
Run once from the repo root: python3 tools/map-pipeline/galaxy_courtyard_dec05.py [--preview]
Coordinates below are in t5 pixels relative to O (site px = t5 px / 2.4).
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T5 = os.path.join(ROOT, 'farmmap', 't5')
F = 4898 / 2041
O = (2160, 7272)                      # site (900, 3030)
BOX = (60, 60, 600, 460)              # working box, t5 px relative to O

BLACK = np.array([15, 23, 18]); PINK = np.array([208, 156, 181]); YEL = np.array([196, 175, 107])
BARN = np.array([30, 30, 31]); GREY = np.array([47, 55, 50]); CREAM = np.array([246, 238, 232])
BROWN = np.array([151, 110, 71])

def stitch():
    W = Image.new('RGB', (5 * 1024, 9 * 1024))
    for c in range(5):
        for r in range(9):
            p = os.path.join(T5, '%d_%d.webp' % (c, r))
            if os.path.exists(p): W.paste(Image.open(p).convert('RGB'), (c * 1024, r * 1024))
    return W

def Lx(y):                            # the new Courtyard left edge (dashed line centre), t5 px
    if y <= 234: return 106.0
    if y >= 365: return 121.5
    t = (y - 234) / (365 - 234); return 106.0 + (121.5 - 106.0) * (t * t * (3 - 2 * t))

def edit(W):
    x0, y0 = O[0] + BOX[0], O[1] + BOX[1]
    A = np.array(W.crop((x0, y0, O[0] + BOX[2], O[1] + BOX[3]))).astype(float)
    def at(x, y): return A[y - BOX[1], x - BOX[0]]
    def put(x, y, c): A[y - BOX[1], x - BOX[0]] = c
    oc, orr = (392, 172), 101                 # old painted Galaxy stamp
    cc, cr = (334, 439), 86                  # Courtyard stamp face: never touched
    for y in range(BOX[1], BOX[3]):
        for x in range(BOX[0], BOX[2]):
            p = at(x, y); d_old = (x - oc[0]) ** 2 + (y - oc[1]) ** 2 <= orr ** 2
            d_cy = (x - cc[0]) ** 2 + (y - cc[1]) ** 2 <= cr ** 2
            if d_old and y < 234:            # barn under the old stamp
                if y < 95: c = BLACK
                elif y <= 100: c = GREY if x < 453 else CREAM
                elif y >= 230: c = GREY if x < 502 else (CREAM if x <= 508 else BLACK)
                elif 502 <= x <= 508: c = CREAM
                elif x > 508: c = BLACK
                else: c = BARN
                put(x, y, c); continue
            if y < 234 or y > 410 or d_cy: continue
            lx = Lx(y)
            if x > 548 or x < 92: continue
            br = p.sum() / 3
            if d_old and x < 541 and y >= 234: put(x, y, PINK); continue
            if x <= lx - 3.5:                # Lucky side of the new edge
                if abs(x - 106) <= 5 or abs(x - Lx(y)) <= 8 or np.abs(p - BROWN).sum() < 90 or (p.min() > 215):
                    put(x, y, YEL)
                continue
            if x < lx + 3.5: continue        # the dash band, drawn below
            # Courtyard side: brown, dots, old dashes and the yellow wedge go pink;
            # the dark outer edge keeps its antialiasing, re-mixed with pink.
            near_brown = np.abs(p - BROWN).sum() < 120 or (p[0] > 140 and p[0] - p[2] > 40)
            if br >= 105 and x < 538:
                put(x, y, PINK); continue
            if p.min() > 215 or near_brown or np.abs(p - YEL).sum() < 60 or np.abs(p - np.array([203, 186, 123])).sum() < 50:
                put(x, y, PINK); continue
            if br < 120 and x > 520:         # blend at the black edge
                v = BROWN - BLACK; a = float(np.clip(np.dot(p - BLACK, v) / np.dot(v, v), 0, 1))
                put(x, y, BLACK * (1 - a) + PINK * a)
    # the new dashed edge (supersampled), from the barn corner to the existing dashes at y~365
    S = 4; Hh, Ww = A.shape[:2]
    m = Image.new('L', (Ww * S, Hh * S), 0); dr = ImageDraw.Draw(m)
    ys = np.arange(236, 366, 0.5); pts = [(Lx(y), y) for y in ys]
    run, pos = [], 0.0
    def flush():
        if len(run) > 1: dr.line([((u - BOX[0]) * S, (v - BOX[1]) * S) for u, v in run], fill=255, width=7 * S, joint='curve')
    for i in range(len(pts)):
        if i: pos += ((pts[i][0] - pts[i - 1][0]) ** 2 + (pts[i][1] - pts[i - 1][1]) ** 2) ** .5
        if (pos % 44) < 30: run.append(pts[i])
        else: flush(); run = []
    flush()
    a = np.array(m.resize((Ww, Hh), Image.LANCZOS)).astype(float)[..., None] / 255
    # the band itself: Lucky yellow left of the centre line, pink right, then the dashes over it
    for y in range(236, 366):
        lx = Lx(y)
        for x in range(int(lx - 4), int(lx + 5)):
            put(x, y, YEL if x < lx else PINK)
    A = A * (1 - a) + CREAM * a
    W.paste(Image.fromarray(np.clip(A, 0, 255).astype('uint8')), (x0, y0))
    return W

def main():
    W = stitch(); W0 = W.copy(); W = edit(W)
    if '--preview' in sys.argv:
        b = (O[0] + 0, O[1] + 0, O[0] + 768, O[1] + 720)
        a1 = W0.crop(b); a2 = W.crop(b); out = Image.new('RGB', (a1.width * 2 + 20, a1.height), 'white')
        out.paste(a1, (0, 0)); out.paste(a2, (a1.width + 20, 0)); out.save('/tmp/gx_prev.png'); return
    for c in range(5):                        # write back only the tiles that changed
        for r in range(9):
            p = os.path.join(T5, '%d_%d.webp' % (c, r))
            if not os.path.exists(p): continue
            bb = (c * 1024, r * 1024, c * 1024 + 1024, r * 1024 + 1024)
            n, o = W.crop(bb), W0.crop(bb)
            if np.array(n).tobytes() != np.array(o).tobytes():
                sz = Image.open(p).size; n.crop((0, 0) + sz).save(p, 'WEBP', quality=90); print('tile', p)
    m5p = os.path.join(ROOT, 'farmmap', 'map5.webp'); M5 = Image.open(m5p).convert('RGB')
    sx0, sy0, sx1, sy1 = 920, 3045, 1135, 3205        # site box to refresh in the small base
    reg = W.crop((round(sx0 * F), round(sy0 * F), round(sx1 * F), round(sy1 * F))).resize((sx1 - sx0, sy1 - sy0), Image.LANCZOS)
    M5.paste(reg, (sx0, sy0)); M5.save(m5p, 'WEBP', quality=90); print('map5 region', (sx0, sy0, sx1, sy1))

if __name__ == '__main__':
    main()
