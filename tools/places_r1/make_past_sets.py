#!/usr/bin/env python3
"""Farm place card "Past sets" picks (Zale, Dec 15 08:23-08:49): up to 8 single songs per stage place, taken only from that
place's own Watch stage show (lx/watch_eps.json, owned by design_lineup_watch) so every tap lands in the show at that year and
song (__pkWatchShowPlay). Best first by the act's magnitude (read from farm_videos.json, built from the live class table), one
song per act, then sudoku order: no two neighbors within 3 years or of the same style. Thumbnails are the show's own.
Writes past_sets.json {place_key: [{u, a, s, y, th, po, show}]}. Run: python3 tools/places_r1/make_past_sets.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
W = json.load(open(os.path.join(ROOT, 'lx/watch_eps.json'), encoding='utf-8'))
FV = json.load(open(os.path.join(D, 'farm_videos.json'), encoding='utf-8'))
SHOW = {'woods': 'Woods Stage', 'galaxy': 'Galaxy Barn', 'lucky': 'Lucky Barn', 'paddock': 'Paddock', 'cherryhill': 'Cherry Hill', 'grove': 'Grove', 'windmill': 'Windmill'}
SKIP = {('woods', 'sharon van etten')}   # Dec 15: the show's thumbnail is a mic stand and the tent, no set photo exists (Photos -365)
mag, sty = {}, {}
for r in FV:
    k = r[1].strip().lower(); mag[k] = max(mag.get(k, 0), r[7] or 0); sty.setdefault(k, r[8] or '')
def vurl(u): return 'https://www.youtube.com/watch?v=' + u[1:] if u[0] == 'Y' else 'https://vimeo.com/' + u[1:] if u[0] == 'V' else u
def iurl(im):
    if not im: return ''
    if im[:2] == 'y:': return 'https://i.ytimg.com/vi/' + im[2:] + ('.jpg' if '/' in im else '/maxres2.jpg')
    return im if '/' in im else 'tools/lineup_2027_r1/img/' + im
out = {}
for key, title in SHOW.items():
    si = [i for i, s in enumerate(W['sh']) if s['t'] == title]
    if not si: continue
    best = {}
    for e in W['e']:
        if e[3] != si[0] or e[4] is None or e[4] < 0: continue
        a = W['ar'][e[4]][0]; k = a.lower()
        if (key, k) in SKIP: continue
        m = mag.get(k, 0) + (0.3 if e[1] else 0)
        if k not in best or m > best[k][0]: best[k] = (m, e, a)
    top = sorted(best.values(), key=lambda x: (-x[0], -int(x[1][2])))[:8]
    left, seq = top[:], []
    while left:
        last = seq[-1] if seq else None
        pick = next((t for t in left if not last or (abs(int(t[1][2]) - int(last[1][2])) >= 3 and sty.get(t[2].lower()) != sty.get(last[2].lower()))), None) \
            or next((t for t in left if not last or abs(int(t[1][2]) - int(last[1][2])) >= 3), left[0])
        seq.append(pick); left.remove(pick)
    out[key] = [{'u': vurl(e[0]), 'a': a, 's': e[1] or '', 'y': str(e[2]), 'th': iurl(e[5]), 'po': e[6] or '50% 40%', 'show': title} for m, e, a in seq]
json.dump(out, open(os.path.join(D, 'past_sets.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for k, v in out.items(): print(k, len(v), ' | '.join(x['y'] + ' ' + x['a'] for x in v))
