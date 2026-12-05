"""Paddock edge slivers (Zale, Dec 5 2026).

Two long light strips along the Paddock's lower edge were cut by the Paddock line: half light tan inside,
half dark grey outside. This paints the grey halves the strip's own light color, so each strip reads as
one piece, and prints the strip outlines (site px) so the Paddock outline can take them in.
Run from the repo root: python3 tools/map-pipeline/paddock_strips_dec05.py [--preview]
"""
import os, sys, json
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T5 = os.path.join(ROOT, 'farmmap', 't5')
F = 4898 / 2041
O = (round(960 * F), round(2780 * F))               # t5 px of site (960, 2780)
ZONES = [(370, 0, 520, 170), (0, 262, 242, 488)]    # upper and lower strip, t5 px relative to O (the dark building is outside both)
GREY = np.array([48, 55, 49]); BLACK = np.array([15, 23, 18]); LIGHT = np.array([218, 178, 144])

def stitch():
    W = Image.new('RGB', (5 * 1024, 9 * 1024))
    for c in range(5):
        for r in range(9):
            p = os.path.join(T5, '%d_%d.webp' % (c, r))
            if os.path.exists(p): W.paste(Image.open(p).convert('RGB'), (c * 1024, r * 1024))
    return W

def main():
    W = stitch(); W0 = W.copy()
    A = np.array(W).astype(float)
    masks = []
    for (x0, y0, x1, y1) in ZONES:
        Z = A[O[1] + y0:O[1] + y1, O[0] + x0:O[0] + x1]
        v = GREY - BLACK; t = np.clip(((Z - BLACK) @ v) / (v @ v), 0, 1.0)
        resid = np.abs(Z - (BLACK + t[..., None] * v)).sum(2)
        g = (resid < 22) & (t > 0.15)                       # grey, or grey blended into black
        full = g & (t > 0.85)
        Z[g] = (BLACK + t[g][:, None] * (LIGHT - BLACK))     # keep the antialiased edge, now light
        for _ in range(2):                                   # close the seam left on the old edge
            L = Z[..., 0] > 175; Zc = Z.copy()
            for dy, dx in ((0, 3), (3, 0), (3, 3), (3, -3), (0, 2), (2, 0), (2, 2), (2, -2)):
                a = np.roll(L, (dy, dx), (0, 1)); b = np.roll(L, (-dy, -dx), (0, 1))
                hit = a & b & ~L
                Zc[hit] = (np.roll(Z, (dy, dx), (0, 1))[hit] + np.roll(Z, (-dy, -dx), (0, 1))[hit]) / 2
            Z = Zc
        Z0 = np.array(W0).astype(float)[O[1] + y0:O[1] + y1, O[0] + x0:O[0] + x1]
        seam = (Z0.sum(2) < 465) & (Z[..., 0] > 120) & (np.abs(Z - LIGHT).sum(2) < 90)
        Z[seam] = LIGHT
        A[O[1] + y0:O[1] + y1, O[0] + x0:O[0] + x1] = Z
        lt = np.abs(Z - LIGHT).sum(2) < 30
        masks.append(((x0, y0), full | lt))
    W = Image.fromarray(np.clip(A, 0, 255).astype('uint8'))
    if '--preview' in sys.argv:
        b = (O[0], O[1], O[0] + 720, O[1] + 700); a1, a2 = W0.crop(b), W.crop(b)
        out = Image.new('RGB', (1460, 700), 'white'); out.paste(a1, (0, 0)); out.paste(a2, (740, 0)); out.save('/tmp/sliv_prev.png')
    else:
        for c in range(5):
            for r in range(9):
                p = os.path.join(T5, '%d_%d.webp' % (c, r))
                if not os.path.exists(p): continue
                bb = (c * 1024, r * 1024, c * 1024 + 1024, r * 1024 + 1024)
                n, o = W.crop(bb), W0.crop(bb)
                if np.array(n).tobytes() != np.array(o).tobytes():
                    n.crop((0, 0) + Image.open(p).size).save(p, 'WEBP', quality=90); print('tile', p)
        m5p = os.path.join(ROOT, 'farmmap', 'map5.webp'); M5 = Image.open(m5p).convert('RGB')
        sx0, sy0, sx1, sy1 = 960, 2780, 1180, 2995
        M5.paste(W.crop((round(sx0 * F), round(sy0 * F), round(sx1 * F), round(sy1 * F))).resize((sx1 - sx0, sy1 - sy0), Image.LANCZOS), (sx0, sy0))
        M5.save(m5p, 'WEBP', quality=90); print('map5 region', (sx0, sy0, sx1, sy1))
    # strip outlines in site px, for the Paddock outline
    from shapely.geometry import MultiPolygon, Polygon
    from shapely.ops import unary_union
    import cv2
    polys = []
    for (x0, y0), m in masks:
        cs, _ = cv2.findContours(m.astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        for c in cs:
            if cv2.contourArea(c) < 400: continue
            pts = [((O[0] + x0 + p[0][0]) / F, (O[1] + y0 + p[0][1]) / F) for p in c]
            g = Polygon(pts).buffer(0); polys += list(g.geoms) if g.geom_type == "MultiPolygon" else [g]
    json.dump([list(g.exterior.coords) for g in polys], open('/tmp/paddock_strips.json', 'w'))
    print('strips', [round(g.area) for g in polys])

if __name__ == '__main__':
    main()
