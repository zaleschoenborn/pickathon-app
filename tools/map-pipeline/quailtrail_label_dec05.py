"""Quail Trail (founder review, Dec 5 2026): the printed QUAIL TRAIL lettering under its stamp is painted out
to the black ground, so Quail Trail gets the same name tag as every other place. Run once from the repo root."""
import os
import numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
F = 4898 / 2041
BLACK = np.array([15, 23, 18])
x0, y0, x1, y1 = 1826, 1822, 1890, 1868                     # site px around the printed label
for c in range(5):
    for r in range(9):
        p = os.path.join(ROOT, 'farmmap', 't5', '%d_%d.webp' % (c, r))
        if not os.path.exists(p): continue
        bx, by = c * 1024, r * 1024
        X0, Y0, X1, Y1 = round(x0 * F) - bx, round(y0 * F) - by, round(x1 * F) - bx, round(y1 * F) - by
        im = Image.open(p).convert('RGB'); W, H = im.size
        a, b, c2, d = max(0, X0), max(0, Y0), min(W, X1), min(H, Y1)
        if a >= c2 or b >= d: continue
        A = np.array(im).astype(float); A[b:d, a:c2] = BLACK; Image.fromarray(A.astype('uint8')).save(p, 'WEBP', quality=90); print('tile', p)
m5 = os.path.join(ROOT, 'farmmap', 'map5.webp'); M = np.array(Image.open(m5).convert('RGB')).astype(float)
M[y0:y1, x0:x1] = BLACK; Image.fromarray(M.astype('uint8')).save(m5, 'WEBP', quality=90); print('map5 done')
