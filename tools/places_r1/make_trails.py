"""Dec 7 (Zale 00:21): trails sit on top of every boundary and lit neighborhood. Pull the thick light trail
dashes out of the full-size map tiles (farmmap/t5) and write each dash as a short round-capped line in map5
units (tools/places_r1/trails.json), drawn as a vector layer above the lit outline."""
import numpy as np, cv2, json, os, glob
from PIL import Image
S = 4898 / 2041.0
out = []
for f in sorted(glob.glob('farmmap/t5/*.webp')):
    c, r = map(int, os.path.basename(f)[:-5].split('_'))
    a = np.asarray(Image.open(f).convert('RGB')).astype(int)
    mn, mx = a.min(2), a.max(2)
    m = ((mn > 190) & (mx - mn < 45)).astype(np.uint8)
    dens = cv2.boxFilter(m.astype(float), -1, (75, 75))
    n, lab, st, cen = cv2.connectedComponentsWithStats(m, 8)
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if not (60 <= ar <= 1500): continue
        if x <= 0 or y <= 0 or x + w >= a.shape[1] or y + h >= a.shape[0]: pass
        ys, xs = np.nonzero(lab[y:y + h, x:x + w] == i)
        cx, cy = xs.mean(), ys.mean()
        if dens[int(cy) + y, int(cx) + x] > 0.30: continue
        C = np.cov(np.vstack([xs, ys])); ev, V = np.linalg.eigh(C)
        if ev[0] <= 0 or ev[1] / ev[0] < 4: continue
        wid = 4 * np.sqrt(ev[0])
        if wid / S < 6: continue          # thin camp and lane boundaries stay in the art; only the thick trail dashes lift
        L = 2 * np.sqrt(3 * ev[1])
        d = V[:, 1] * max(L, 1) / 2
        p0 = ((cx - d[0] + x + c * 1024) / S, (cy - d[1] + y + r * 1024) / S)
        p1 = ((cx + d[0] + x + c * 1024) / S, (cy + d[1] + y + r * 1024) / S)
        out.append([round(p0[0], 1), round(p0[1], 1), round(p1[0], 1), round(p1[1], 1), round(wid / S, 2)])
ws = sorted(o[4] for o in out)
print(len(out), 'dashes; width median', ws[len(ws) // 2])
json.dump({'w': 3.6, 'd': 'M' + 'M'.join('%s,%sL%s,%s' % tuple(o[:4]) for o in out)}, open('tools/places_r1/trails.json', 'w'))
