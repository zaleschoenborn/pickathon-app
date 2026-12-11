"""Galaxy Barn border (design panel round 1, Dec 5 2026): the cream line left on the barn's top-right corner
and right side becomes the same grey border as the rest of the barn. Run once from the repo root."""
import os
import numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
F = 4898 / 2041
p = os.path.join(ROOT, 'farmmap', 't5', '2_7.webp')
T = np.array(Image.open(p).convert('RGB')).astype(float)
ox, oy = 2160 - 2048, 7272 - 7168                        # galaxy_courtyard_dec05.py origin, in tile px
GREY = np.array([47, 55, 50]); BLACK = np.array([15, 23, 18])
def box(x0, x1, y0, y1, c): T[oy + y0:oy + y1 + 1, ox + x0:ox + x1 + 1] = c
box(440, 513, 90, 94, BLACK)        # above the top border
box(440, 508, 95, 100, GREY)        # top border, right part
box(509, 514, 95, 236, BLACK)       # outside the right border
box(502, 508, 95, 233, GREY)        # right border
Image.fromarray(T.astype('uint8')).save(p, 'WEBP', quality=90)
m5p = os.path.join(ROOT, 'farmmap', 'map5.webp'); M5 = Image.open(m5p).convert('RGB')
sx0, sy0, sx1, sy1 = 920, 3045, 1135, 3205
full = Image.fromarray(T.astype('uint8'))
reg = full.crop((round(sx0 * F) - 2048, round(sy0 * F) - 7168, round(sx1 * F) - 2048, round(sy1 * F) - 7168)).resize((sx1 - sx0, sy1 - sy0), Image.LANCZOS)
M5.paste(reg, (sx0, sy0)); M5.save(m5p, 'WEBP', quality=90); print('done')
