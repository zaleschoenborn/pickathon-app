"""Build kinds_2026.json for the Farm guides from Lineup's live 2026 files.
v3 (Dec 3, design_neighborhoods): Family and Wellness rebuilt from the live files too (lineup-138 Courtyard move), nothing kept from older outputs.
v2 (Dec 2, design_neighborhoods): adds Music, DJs, Food, Beverages (shown as Drinks), Craft, Literary, Comedy, and Architecture with Art (one Farm guide) to the
Family and Wellness rows kept from v1. Raw names and Lineup's kind and style words are copied as
found; the site slug (a) is matched by exact name inside the same site lineup, never fuzzy.
Usage: python3 build_kinds_2026_v2.py SUBJECTS_CSV SETS_CSV DATA_JSON OUT_JSON
"""
import re
import csv, json, sys, collections

subj, sets, dataj, out = sys.argv[1:5]
NEW = {'Family': 'Family', 'Wellness': 'Wellness', 'Music': 'Music', 'DJs': 'DJs', 'Food': 'Food', 'Beverages': 'Drinks', 'Craft': 'Craft', 'Literary': 'Literary', 'Comedy': 'Comedy', 'Architecture': 'Architecture', 'Art': 'Architecture'}
SITE = {'Family': 'family', 'Wellness': 'wellness', 'Music': 'music', 'DJs': 'djs', 'Food': 'food', 'Drinks': 'beverages', 'Craft': 'craft', 'Literary': 'literary', 'Comedy': 'comedy', 'Architecture': ''}
D = json.load(open(dataj))
old = []
PREV = {(r['l'], r.get('app')): r.get('a', '') for r in json.load(open(out))}   # a rebuild never blanks a site slug: keep the earlier match (v1 matched some by WordPress id)
S = collections.defaultdict(list)
for z in csv.DictReader(open(sets, encoding='utf-8-sig')):
    if z['art_id']:
        S[(z['art_id'], z['lineup'])].append(z)
lu = {x['id']: x for x in D.get('lineups', [])}
rows, miss = [], collections.Counter()
for r in csv.DictReader(open(subj, encoding='utf-8-sig')):
    if r['lineup'] not in NEW:
        continue
    g = NEW[r['lineup']]
    L = lu.get(SITE[g], {})
    by = {}
    for a in L.get('m', []):
        n = (D['artists'].get(a) or {}).get('n')
        if n:
            by.setdefault(n.strip().casefold(), a)
    a = by.get(r['listing'].strip().casefold(), '')
    if not a and SITE[g]:
        miss[g] += 1
    sl = []
    for z in sorted(S.get((r['art_id'], r['lineup']), []), key=lambda z: (z['festival_date'], z['start'])):
        if z['timed'] in ('yes', 'True', 'true', '1') or z['start']:
            sl.append({'id': z['set_id'], 'd': (z['festival_day'] or '')[:3], 's': z['start'], 'e': z['end'], 'w': z['stage'], 't': z['slot_title'] or r['listing'], 'wp': z['wp_id']})
    rows.append({'l': g, 'n': r['listing'], 'art': r['art_id'], 'app': r['app_id'], 'k': r['kind'],
                 'st': [s.strip() for s in re.split(r'[|;]', r['styles']) if s.strip()], 'h': r['neighborhood'], 'spot': r['spot'],
                 'when': r['when'], 'wp': r['wp_post'], 'sl': [x for x in sl if x['s']], 'status': r['status'], 'a': a})
for x in rows:
    if not x['a'] and PREV.get((x['l'], x['app'])):
        x['a'] = PREV[(x['l'], x['app'])]
json.dump(old + rows, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
print('kept', len(old), 'added', collections.Counter(r['l'] for r in rows), 'no site slug', dict(miss))
