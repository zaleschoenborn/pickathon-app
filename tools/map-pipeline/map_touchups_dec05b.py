"""Design panel round 2 touch-ups (Dec 5 2026): clear the grey triangle by the Paddock-edge building (tile 2_6)
and redraw the Courtyard's left dash where the new line meets the old one (tile 2_7). Run once from the repo root."""
import os
import numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
F = 4898 / 2041
BLACK = np.array([15, 23, 18]); GREY = np.array([47, 55, 50]); CREAM = np.array([246, 238, 232])
p6 = os.path.join(ROOT, 'farmmap', 't5', '2_6.webp'); A = np.array(Image.open(p6).convert('RGB')).astype(float)
Z = A[795:819, 615:638]; v = GREY - BLACK; t = np.clip(((Z - BLACK) @ v) / (v @ v), 0, 1.2)
Z[(np.abs(Z - (BLACK + np.clip(t, 0, 1)[..., None] * v)).sum(2) < 40)] = BLACK; A[795:819, 615:638] = Z
Image.fromarray(A.astype('uint8')).save(p6, 'WEBP', quality=90)
p7 = os.path.join(ROOT, 'farmmap', 't5', '2_7.webp'); B = np.array(Image.open(p7).convert('RGB')).astype(float)
def cx(y):                                    # dash centre per row, from the cream pixels above and below the join
    return None
rows = {}
for y in list(range(440, 488)) + list(range(535, 600)):
    xs = np.nonzero(B[y, 200:270].min(1) > 205)[0]
    if len(xs): rows[y] = 200 + xs.mean()
ya = np.array(sorted(rows)); xa = np.array([rows[y] for y in ya]); k = np.polyfit(ya, xa, 1)
YEL = np.median(B[495:532, 200:215].reshape(-1, 3), 0); PINK = np.median(B[495:532, 250:262].reshape(-1, 3), 0)
for y in range(492, 534):
    c = k[0] * y + k[1]
    for x in range(int(c) - 12, int(c) + 13):
        B[y, x] = YEL if x < c else PINK
S = 4; m = Image.new('L', (90 * S, 60 * S), 0); dr = ImageDraw.Draw(m)
y0, y1 = 496, 528                             # one dash across the join, on the fitted line
dr.line([((k[0] * y0 + k[1] - 195) * S, (y0 - 485) * S), ((k[0] * y1 + k[1] - 195) * S, (y1 - 485) * S)], fill=255, width=7 * S)
a = np.array(m.resize((90, 60), Image.LANCZOS)).astype(float)[..., None] / 255
B[485:545, 195:285] = B[485:545, 195:285] * (1 - a) + CREAM * a
Image.fromarray(np.clip(B, 0, 255).astype('uint8')).save(p7, 'WEBP', quality=90)
m5p = os.path.join(ROOT, 'farmmap', 'map5.webp'); M5 = Image.open(m5p).convert('RGB')
for (tile, c, r, box) in ((p6, 2, 6, (1095, 2865, 1135, 2905)), (p7, 2, 7, (920, 3045, 1135, 3205))):
    T = Image.open(tile).convert('RGB'); sx0, sy0, sx1, sy1 = box
    M5.paste(T.crop((round(sx0 * F) - c * 1024, round(sy0 * F) - r * 1024, round(sx1 * F) - c * 1024, round(sy1 * F) - r * 1024)).resize((sx1 - sx0, sy1 - sy0), Image.LANCZOS), (sx0, sy0))
M5.save(m5p, 'WEBP', quality=90); print('done, line fit', k)
# Second pass at the join (run after the block above): repaint rows 458-550 either side of the fitted line and
# draw two dashes at rows 470-500 and 512-541, so the rhythm runs evenly from the new line into the old dashes.
