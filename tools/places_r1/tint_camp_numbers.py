"""Dec 7 22:41 (Zale: the tent camp numbers need some color): the painted cream discs with a dark numeral (camp loop
numbers) are tinted, so they stop reading like the dark gear-drop discs. The ring and the numeral stay dark.
Run from the repo root on the pristine tiles; writes farmmap/t5/*.webp and farmmap/map5.webp in place (quality 89)."""
import numpy as np, cv2, glob, os, sys
from PIL import Image
CREAM = np.array([237, 231, 210], float); DARK = np.array([40, 36, 18], float)
TINT = np.array([int(sys.argv[1][i:i + 2], 16) for i in (1, 3, 5)], float) if len(sys.argv) > 1 else np.array([0xE3, 0xC5, 0x66], float)
def tint(path, amin, amax, dmin, dmax, dry=False):
    a = np.asarray(Image.open(path).convert('RGB')).astype(float)
    d = np.sqrt(((a - CREAM) ** 2).sum(2))
    m = (d < 38).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(m, 8)
    out = a.copy(); found = []
    v = DARK; u = CREAM - DARK; uu = (u * u).sum()
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if not (amin <= ar <= amax) or not (dmin <= w <= dmax) or not (dmin <= h <= dmax) or abs(w - h) > 0.12 * max(w, h): continue
        if x <= 1 or y <= 1 or x + w >= a.shape[1] - 1 or y + h >= a.shape[0] - 1: continue
        cx, cy, r = x + w / 2.0, y + h / 2.0, max(w, h) / 2.0 + 0.5
        lm = lab[y:y + h, x:x + w] == i
        mc = np.median(a[y:y + h, x:x + w][lm], axis=0)
        if mc[0] - mc[2] < 18: continue                      # the pale-green Habitat Zone discs are not camp numbers
        yy0, xx0 = np.mgrid[0:a.shape[0], 0:a.shape[1]] if False else (None, None)
        ang = np.linspace(0, 2 * np.pi, 72, endpoint=False)
        rx = np.clip((cx + (r + 3) * np.cos(ang)).astype(int), 0, a.shape[1] - 1); ry = np.clip((cy + (r + 3) * np.sin(ang)).astype(int), 0, a.shape[0] - 1)
        if (a[ry, rx].mean(1) < 95).mean() < 0.7: continue    # a camp number has a dark ring
        ins = a[y:y + h, x:x + w].mean(2) < 90
        if ins.sum() < 250: continue                           # and a dark numeral
        yy, xx = np.mgrid[y - 2:y + h + 2, x - 2:x + w + 2]
        inside = ((xx - cx) ** 2 + (yy - cy) ** 2) <= r * r
        sub = a[y - 2:y + h + 2, x - 2:x + w + 2]
        alpha = np.clip(((sub - v) * u).sum(2) / uu, 0, 1)
        new = v + alpha[..., None] * (TINT - v)
        o = out[y - 2:y + h + 2, x - 2:x + w + 2]; o[inside] = new[inside]
        found.append((cx, cy, r))
    return out, found
if __name__ == '__main__':
    tot = 0
    for f in sorted(glob.glob('farmmap/t5/*.webp')):
        out, fnd = tint(f, 900, 5200, 40, 90)
        if fnd: Image.fromarray(out.round().astype(np.uint8)).save(f, quality=89, method=6)
        tot += len(fnd)
    print('tiles: discs tinted', tot)
    S = 4898 / 2041.0
    out, fnd = tint('farmmap/map5.webp', 900 / S / S, 5200 / S / S, 40 / S, 90 / S)
    if fnd: Image.fromarray(out.round().astype(np.uint8)).save('farmmap/map5.webp', quality=89, method=6)
    print('map5: discs tinted', len(fnd))
