"""Dec 7 22:41 (Zale: at all times the trails should be on top, some are not): every thick trail dash, in all four
colors (cream, orange, blue, dark grey), lifted from the full-size map tiles (farmmap/t5) into a vector layer above the
lit outline. Writes tools/places_r1/trails.json as {w, g:[[hex, d], ...]} (map5 units). Run from the repo root."""
import numpy as np, cv2, json, os, glob
from PIL import Image
S = 4898 / 2041.0
CLS = ['cream', 'orange', 'blue', 'grey']
def masks(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mn, mx = a.min(2), a.max(2)
    lum = a.mean(2)
    return {
        'cream': (mn > 190) & (mx - mn < 45),
        'orange': (r > 200) & (g > 90) & (g < 175) & (b < 110) & (r - b > 110),
        'blue': (b > 185) & (g > 175) & (r < 170) & (b - r > 45),
        'grey': (lum > 52) & (lum < 100) & (mx - mn < 34),
    }
out = {c: [] for c in CLS}
for f in sorted(glob.glob('farmmap/t5/*.webp')):
    c, r = map(int, os.path.basename(f)[:-5].split('_'))
    a = np.asarray(Image.open(f).convert('RGB')).astype(int)
    M = masks(a)
    for cls in CLS:
        m = M[cls].astype(np.uint8)
        if cls == 'grey': m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        dens = cv2.boxFilter(m.astype(float), -1, (75, 75))
        n, lab, st, cen = cv2.connectedComponentsWithStats(m, 8)
        for i in range(1, n):
            x, y, w, h, ar = st[i]
            if not (60 <= ar <= 1800): continue
            ys, xs = np.nonzero(lab[y:y + h, x:x + w] == i)
            cx, cy = xs.mean(), ys.mean()
            if cls == 'cream' and dens[int(cy) + y, int(cx) + x] > 0.30: continue
            C = np.cov(np.vstack([xs, ys])); ev, V = np.linalg.eigh(C)
            if ev[0] <= 0 or ev[1] / ev[0] < 4: continue
            wid = 4 * np.sqrt(ev[0])
            if wid / S < (6 if cls != 'grey' else 5.2): continue
            L = 2 * np.sqrt(3 * ev[1])
            if cls == 'grey' and not (34 <= L <= 220): continue
            d = V[:, 1] * max(L - wid * 0.9, 2) / 2   # round caps add half the width at each end
            p0 = ((cx - d[0] + x + c * 1024) / S, (cy - d[1] + y + r * 1024) / S)
            p1 = ((cx + d[0] + x + c * 1024) / S, (cy + d[1] + y + r * 1024) / S)
            col = np.median(a[y:y + h, x:x + w][lab[y:y + h, x:x + w] == i], axis=0)
            out[cls].append([round(p0[0], 1), round(p0[1], 1), round(p1[0], 1), round(p1[1], 1), round(wid / S, 2)] + [int(v) for v in col])
for cls in CLS:
    o = out[cls]
    if o: print(cls, len(o), 'dashes; width median', sorted(z[4] for z in o)[len(o) // 2], 'median color', np.median(np.array([z[5:8] for z in o]), axis=0))
COL = {'cream': '#F2EDE3', 'orange': '#E78C41', 'blue': '#7CD2DD', 'grey': '#4B4E3C'}
g = []
for c in CLS:
    o = out[c]
    if not o: continue
    wm = sorted(z[4] for z in o)[len(o) // 2]
    g.append([COL[c], round(wm * 0.96, 2), 'M' + 'M'.join('%s,%sL%s,%s' % tuple(z[:4]) for z in o)])
json.dump({'g': g}, open('tools/places_r1/trails.json', 'w'))
print('wrote trails.json', sum(len(x[2]) for x in g), 'chars')
