#!/usr/bin/env python3
"""The one line under each hero on the Farm's opening page (Zale, Dec 24 02:46).

Source: Copy Review's work/copy_review/farm/opening_slide_lines_dec24_draft1.csv (copy_review-614), kept here as
opening_slide_lines.csv. Replace that file when Copy sends a new draft, then run this and build.py.
Output: front_lines.json, {"<place id>|<guide>": "<line>"}; places.js reads it as FRL.
"""
import csv, json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
hoods = json.load(open(os.path.join(ROOT, 'data.json'), encoding='utf-8'))['hoods']
norm = lambda t: re.sub(r'[^a-z0-9]', '', re.sub(r'^the\s+', '', t.strip().lower()))
by = {norm(v['n']): k for k, v in hoods.items()}
by.update({'luckybarn': 'lucky'})   # Copy writes the full name; the map calls it Lucky
out, miss = {}, []
for r in csv.DictReader(open(os.path.join(HERE, 'opening_slide_lines.csv'), encoding='utf-8-sig')):
    k = by.get(norm(r['place']))
    if not k:
        miss.append(r['place']); continue
    out[k + '|' + r['guide'].strip()] = r['line'].strip()
json.dump(out, open(os.path.join(HERE, 'front_lines.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
print(len(out), 'lines;', 'no place for:', miss or 'none')
