#!/usr/bin/env python3
"""Blank-image check, part 4: no photo set repeats the same moment (Site Build, Dec 6 2026).
Zale (Dec 6 18:36, Courtyard DJs card on the Farm): "two duplicate photos ... the exact same DJ. You need to be a little more selective."
   python3 tools/check_dup_photos.py [--min 0.45]   -> tests/out/dup_photos.csv + tests/out/dup_photos.jpg (contact sheet); exit 1 on any pair
Looks inside every photo set the site shows together: each Farm guide card (lead photo + its extra photos, tools/places_r1/cards.json),
every card in the same guide against each other, and every list of 2+ photos in data.rt.json (neighborhood sets, reels, year photos...).
Two photos are flagged when BOTH their structure (center square, 48 px gray, normalized correlation) is --min (0.5) or more AND their
colors (hue/sat/value histogram overlap) are 0.6 or more, or they are the same file. Tuned Dec 6 on the Farm cards: repeats score
1.0/0.95+, burst frames and same-scene shots 0.5-0.74 / 0.6-0.74; dark or high-contrast photos that only share structure fail on color. A flag is for a person to look at, not an automatic swap:
which photo stays is the page's design chat's call, with Photo Catalog (the photo's owner). Site Build never swaps photos."""
import csv, json, os, re, sys, itertools
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIN = float(sys.argv[sys.argv.index('--min') + 1]) if '--min' in sys.argv else 0.5
CMIN = 0.6
IMG = re.compile(r'\.(jpe?g|png|webp)(\?.*)?$', re.I)
_h = {}
def col(f):
    if f in _h: return _h[f]
    try:
        im = Image.open(os.path.join(ROOT, f.split('?')[0])).convert('RGB'); w, h = im.size; s = min(w, h)
        hsv = np.asarray(im.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2)).resize((64, 64)).convert('HSV'))
        H = np.histogramdd(hsv.reshape(-1, 3), bins=(12, 4, 4), range=((0, 256),) * 3)[0].ravel(); _h[f] = H / H.sum()
    except Exception: _h[f] = None
    return _h[f]
_v = {}
def vec(f):
    if f in _v: return _v[f]
    p = os.path.join(ROOT, f.split('?')[0])
    if not os.path.exists(p): _v[f] = None; return None
    try:
        im = Image.open(p).convert('L'); w, h = im.size; s = min(w, h)
        a = np.asarray(im.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2)).resize((48, 48)), dtype=float)
        _v[f] = (a - a.mean()) / (a.std() + 1e-6)
    except Exception: _v[f] = None
    return _v[f]

sets = []   # (where, owner, [files])
C = json.load(open(os.path.join(ROOT, 'tools/places_r1/cards.json'), encoding='utf-8'))
for g, places in C.items():
    if not isinstance(places, dict): continue
    guide = []
    for pl, cards in places.items():
        if not isinstance(cards, list): continue
        for c in cards:
            if not isinstance(c, dict): continue
            fs = ([c['i']] if c.get('i') else []) + [x[0] if isinstance(x, list) else x for x in (c.get('x') or [])]
            sets.append(('Farm guide %s, %s card' % (g, pl), 'design_neighborhoods + photo_catalog', fs)); guide += [(pl, f) for f in fs]
    sets.append(('Farm guide %s (across places)' % g, 'design_neighborhoods + photo_catalog', guide))
sys.path.insert(0, os.path.join(ROOT, 'tools')); from data_runtime import load_all; D = load_all(ROOT)
def walk(o, trail):
    if isinstance(o, dict):
        for k, v in o.items(): walk(v, trail + [str(k)])
    elif isinstance(o, list):
        fs = []
        for x in o:
            if isinstance(x, str) and IMG.search(x): fs.append(x)
            elif isinstance(x, dict):
                f = x.get('i') or x.get('img') or x.get('src')
                if isinstance(f, str) and IMG.search(f): fs.append(f)
        if len(fs) >= 2: sets.append(('data ' + '.'.join(trail[:5]), 'photo_catalog + the page chat', fs))
        for i, x in enumerate(o): walk(x, trail + [str(i)])
walk(D, [])

rows, seen = [], set()
for where, owner, fs in sets:
    across = isinstance(fs[0], tuple) if fs else False
    for a, b in itertools.combinations(fs, 2):
        if across and a[0] == b[0]: continue             # same place: covered by that card's own set
        fa, fb = (a[1], b[1]) if across else (a, b)
        key = tuple(sorted((fa, fb)))
        if key in seen: continue
        if fa == fb: sc = 1.0
        else:
            va, vb = vec(fa), vec(fb)
            if va is None or vb is None: continue
            sc = float((va * vb).mean())
            if sc < MIN: continue
            ca, cb = col(fa), col(fb)
            if ca is None or cb is None or float(np.minimum(ca, cb).sum()) < CMIN: continue
        if sc >= MIN:
            seen.add(key); rows.append({'where': where, 'photo_a': fa, 'photo_b': fb, 'similarity': round(sc, 2), 'owner': owner,
                                        'note': 'same file' if fa == fb else ('same photo' if sc >= 0.9 else ('same moment (burst)' if sc >= 0.6 else 'same scene or setup'))})
rows.sort(key=lambda r: -r['similarity'])
os.makedirs(os.path.join(ROOT, 'tests/out'), exist_ok=True)
with open(os.path.join(ROOT, 'tests/out/dup_photos.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=['where', 'photo_a', 'photo_b', 'similarity', 'note', 'owner']); w.writeheader(); w.writerows(rows)
if rows:   # contact sheet: each flagged pair side by side
    from PIL import ImageDraw, ImageFont
    try: ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
    except Exception: ft = None
    R = rows[:60]; W, H = 260, 175; sh = Image.new('RGB', (2 * W + 10, len(R) * (H + 22)), (20, 20, 20)); d = ImageDraw.Draw(sh)
    for k, r in enumerate(R):
        y = k * (H + 22); d.text((4, y + 3), '%s  %.2f  %s' % (r['where'][:52], r['similarity'], r['note']), fill=(242, 207, 98), font=ft)
        for j, fn in enumerate((r['photo_a'], r['photo_b'])):
            try: im = Image.open(os.path.join(ROOT, fn.split('?')[0])).convert('RGB'); im.thumbnail((W, H)); sh.paste(im, (j * (W + 10), y + 22))
            except Exception: pass
    sh.save(os.path.join(ROOT, 'tests/out/dup_photos.jpg'), quality=80)
print('photo sets checked %d; pairs flagged %d (similarity >= %.2f) -> tests/out/dup_photos.csv, dup_photos.jpg' % (len(sets), len(rows), MIN))
for r in rows[:30]: print('  %.2f  %-46s %s | %s' % (r['similarity'], r['where'][:46], r['photo_a'], r['photo_b']))
sys.exit(1 if rows else 0)
