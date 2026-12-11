"""Dec 8 (Zale: the Lyft and Uber words are painted in the base map; use one rideshare icon). Repaint the Lyft mark, the
pale square and the UBER lettering out of tile t5/2_8 and map5 with the map's own dot screen (period 40 px both ways at full
detail), then redraw the pickup bay's inner line straight through. Run from the repo root on tiles that still hold the words."""
import numpy as np, cv2
from PIL import Image
S = 4898 / 2041.0
f = 'farmmap/t5/2_8.webp'
a = np.asarray(Image.open(f).convert('RGB')).astype(np.uint8).copy()
x0, x1, y0, y1 = 393, 592, 236, 319
# the ground is a dot screen whose dots sit on a 40 px lattice but vary in size, so fill from real ground: rows above the
# bay's top line, shifted by multiples of 40 (80 up for the first 62 rows, 120 up for the rest); the pale leftover square
# at (477..490, 162..172) is skipped by borrowing from 40 px to its left
src = a.copy()
for (ya, yb, sh) in ((236, 298, 80), (298, 319, 120)):
    a[ya:yb, x0:x1] = src[ya - sh:yb - sh, x0:x1]
for yy0 in (160, 240):
    a[yy0:yy0 + 16, 473:495] = a[yy0:yy0 + 16, 433:455]
# inner line: sample on both sides
def line_at(x):
    col = a[270:300, x].astype(int); dark = np.where(col.sum(1) < 260)[0]
    return (270 + dark.mean(), len(dark), np.median(a[270 + dark, x], axis=0)) if len(dark) else None
L = line_at(375); R = line_at(612); print('line', L, R)
col = (L[2] + R[2]) / 2; th = 2
img = np.ascontiguousarray(a)
cv2.line(img, (385, int(round(L[0]))), (614, int(round(R[0]))), tuple(int(c) for c in col), th, cv2.LINE_AA)
Image.fromarray(img).save(f, quality=89, method=6)
# map5
m5 = Image.open('farmmap/map5.webp').convert('RGB')
gx0, gy0 = 2 * 1024 + 375, 8 * 1024 + 225; gx1, gy1 = 2 * 1024 + 600, 8 * 1024 + 328
mx0, my0, mx1, my1 = int(gx0 / S) + 1, int(gy0 / S) + 1, int(gx1 / S), int(gy1 / S)
fx0, fy0, fx1, fy1 = int(mx0 * S), int(my0 * S), int(mx1 * S) + 2, int(my1 * S) + 2
reg = Image.fromarray(img[fy0 - 8 * 1024:fy1 - 8 * 1024, fx0 - 2 * 1024:fx1 - 2 * 1024])
patch = reg.resize((mx1 - mx0, my1 - my0), Image.LANCZOS, box=(mx0 * S - fx0, my0 * S - fy0, mx1 * S - fx0, my1 * S - fy0))
m5.paste(patch, (mx0, my0)); m5.save('farmmap/map5.webp', quality=89, method=6)
print('done', (mx0, my0, mx1, my1))
