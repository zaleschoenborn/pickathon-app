"""Dec 7 23:0x (Zale: camp loop numbers become memorable icons): repaint the ground under the 29 painted numbered discs
(cream, dark ring, dark numeral) in the 2027 map art, so the site can draw its own icon badges there. The ground is the
map's dot screen (lattice (20,20),(20,-20) px at full detail): each disc is covered with a clean patch copied by a lattice
vector. Writes discs.json (map5 units, digit) and the repainted farmmap/t5 tiles and farmmap/map5.webp.
Run from the repo root on tiles that still hold the discs."""
import numpy as np, cv2, glob, os, json, sys
from PIL import Image
sys.path.insert(0, 'tools/places_r1')
import tint_camp_numbers as T
S = 4898 / 2041.0
files = sorted(glob.glob('farmmap/t5/*.webp'))
A = {f: np.asarray(Image.open(f).convert('RGB')).astype(np.uint8).copy() for f in files}
O = {f: A[f].copy() for f in files}
discs = []
for f in files:
    c, r = map(int, os.path.basename(f)[:-5].split('_'))
    _, fnd = T.tint(f, 900, 5200, 40, 90)
    for (cx, cy, rad) in fnd: discs.append((f, c, r, cx, cy, rad))
print('discs', len(discs))
cand = [(0, -80), (0, 80), (80, 0), (-80, 0), (60, 60), (-60, 60), (60, -60), (-60, -60), (40, 120), (-40, 120), (40, -120), (-40, -120), (120, 40), (-120, 40), (120, -40), (-120, -40), (0, -160), (0, 160), (160, 0), (-160, 0)]
done = []
for (f, c, r, cx, cy, rad) in discs:
    a = A[f]; H, W = a.shape[:2]
    R = int(rad + 9); R0 = R; R = min(R, int(cx), int(cy), W - 1 - int(cx), H - 1 - int(cy))
    if R < R0: print('EDGE disc', os.path.basename(f), round(cx), round(cy), R0, R)
    yy, xx = np.mgrid[0:H, 0:W]
    m = ((xx - cx) ** 2 + (yy - cy) ** 2) <= R * R
    ring = (((xx - cx) ** 2 + (yy - cy) ** 2) <= (R + 28) ** 2) & ~(((xx - cx) ** 2 + (yy - cy) ** 2) <= (R + 8) ** 2)
    fill = np.median(a[ring].astype(int), axis=0)
    best = None
    for dx, dy in cand:
        sx0, sy0 = int(cx + dx) - R, int(cy + dy) - R
        if sx0 < 0 or sy0 < 0 or sx0 + 2 * R + 1 > W or sy0 + 2 * R + 1 > H: continue
        patch = a[sy0:sy0 + 2 * R + 1, sx0:sx0 + 2 * R + 1].astype(int)
        # clean ground: every pixel near the ground fill or the lighter dot color
        d1 = np.abs(patch - fill).max(2); d2 = np.abs(patch - (fill + np.array([16, 16, 16]))).max(2)
        bad = ((d1 > 22) & (d2 > 22)).mean()
        if best is None or bad < best[0]: best = (bad, dx, dy)
        if bad < 0.004: break
    bad, dx, dy = best
    y0, x0 = int(cy) - R, int(cx) - R
    sub = (slice(y0, y0 + 2 * R + 1), slice(x0, x0 + 2 * R + 1))
    srcp = a[int(cy + dy) - R:int(cy + dy) + R + 1, int(cx + dx) - R:int(cx + dx) + R + 1]
    mm = m[sub]
    O[f][sub][mm] = srcp[mm]
    done.append((os.path.basename(f), round(cx), round(cy), (dx, dy), round(bad, 4)))
for d in done: print(d)
for f in files:
    if not np.array_equal(O[f], A[f]): Image.fromarray(O[f]).save(f, quality=89, method=6)
# digits (from the contact-sheet order) and map units
DIG = [1,2,3,4,5,6,7,3,2,5,6,2,1,3,4,5,1,6,7,2,1,3,1,3,4,6,1,3,5]
out = []
for k, (f, c, r, cx, cy, rad) in enumerate(discs):
    out.append([round((cx + c * 1024) / S, 1), round((cy + r * 1024) / S, 1), DIG[k] if k < len(DIG) else 0, round(rad / S, 1)])
json.dump(out, open('tools/places_r1/camp_discs.json', 'w'))
# map5: re-sample every disc area from the repainted full-res tiles
def full(x0, y0, x1, y1):
    reg = np.zeros((y1 - y0, x1 - x0, 3), np.uint8)
    for f in files:
        c, r = map(int, os.path.basename(f)[:-5].split('_'))
        ax0, ay0 = c * 1024, r * 1024
        ix0, iy0, ix1, iy1 = max(x0, ax0), max(y0, ay0), min(x1, ax0 + 1024), min(y1, ay0 + 1024)
        if ix0 < ix1 and iy0 < iy1: reg[iy0 - y0:iy1 - y0, ix0 - x0:ix1 - x0] = O[f][iy0 - ay0:iy1 - ay0, ix0 - ax0:ix1 - ax0]
    return Image.fromarray(reg)
m5 = Image.open('farmmap/map5.webp').convert('RGB')
for (f, c, r, cx, cy, rad) in discs:
    gx, gy = cx + c * 1024, cy + r * 1024
    mx0, my0, mx1, my1 = int((gx - 60) / S) + 1, int((gy - 60) / S) + 1, int((gx + 60) / S), int((gy + 60) / S)
    fx0, fy0, fx1, fy1 = int(mx0 * S) - 4, int(my0 * S) - 4, int(mx1 * S) + 6, int(my1 * S) + 6
    reg = full(fx0, fy0, fx1, fy1)
    patch = reg.resize((mx1 - mx0, my1 - my0), Image.LANCZOS, box=(mx0 * S - fx0, my0 * S - fy0, mx1 * S - fx0, my1 * S - fy0))
    w, h = patch.size; mk = np.ones((h, w)); fe = 6
    for i in range(fe):
        al = (i + 1) / (fe + 1)
        mk[i, :] = np.minimum(mk[i, :], al); mk[h - 1 - i, :] = np.minimum(mk[h - 1 - i, :], al); mk[:, i] = np.minimum(mk[:, i], al); mk[:, w - 1 - i] = np.minimum(mk[:, w - 1 - i], al)
    old = np.asarray(m5.crop((mx0, my0, mx1, my1))).astype(float)
    m5.paste(Image.fromarray((old * (1 - mk[..., None]) + np.asarray(patch).astype(float) * mk[..., None]).round().astype(np.uint8)), (mx0, my0))
m5.save('farmmap/map5.webp', quality=89, method=6)
print('map5 done')
