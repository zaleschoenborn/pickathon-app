#!/usr/bin/env python3
"""Farm place window gallery (Zale, Dec 15 10:00-10:39; Design Studio -275): 8-12 best set photos per stage place across the
years, music only, picked by eye by Photos (photo_catalog -367/-368, df219_dec15 CSVs). Writes i/pw27/<pho>.webp (1200 px long
side) and place_window.json {place_key: [{pho, i, p, pt, a, art, y, set}]} in Photos' rank order.
Run: python3 tools/places_r1/make_place_window.py <csv> [<csv> ...] <img_dir>"""
import csv, json, os, sys
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
KEY = {'Woods': 'woods', 'Grove': 'grove', 'Galaxy Barn': 'galaxy', 'Lucky': 'lucky', 'Paddock': 'paddock', 'Cherry Hill': 'cherryhill', 'Windmill': 'windmill'}
*csvs, img = sys.argv[1:]
out = {}
for f in csvs:
    for r in csv.DictReader(open(f, encoding='utf-8-sig')):
        k = KEY[r['place']]; src = os.path.join(img, r['pho_id'] + '.jpg'); dst = 'i/pw27/' + r['pho_id'].lower() + '.webp'
        if not os.path.exists(os.path.join(ROOT, dst)):
            im = Image.open(src).convert('RGB'); im.thumbnail((1200, 1200)); im.save(os.path.join(ROOT, dst), 'WEBP', quality=78)
        pc = lambda x, y: '%d%% %d%%' % (round(float(x or .5) * 100), round(float(y or .4) * 100))
        out.setdefault(k, []).append({'pho': r['pho_id'], 'i': dst, 'p': pc(r['focus_wide_x'], r['focus_wide_y']), 'pt': pc(r['focus_tall_x'], r['focus_tall_y']), 'a': r['performer'], 'art': r['art_id'], 'y': r['year'], 'set': r['set_id'], 'rank': int(r['rank'] or 99)})
for k in out: out[k].sort(key=lambda z: z['rank'])
json.dump(out, open(os.path.join(D, 'place_window.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for k, v in out.items(): print(k, len(v))
