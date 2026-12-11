"""Wire Copy Review's neighborhood_guide_words_dec03_draft1.csv into xp_words.json (map.guideEd, map.kindDesc, map.placeLine, map.hoodWords).
Skips: HELD text; rows whose note asks to CONFIRM, says NOT PROVEN or FACT NEEDED (for that line); lines that put Lucky's comedy under the outside shade build (Zale Dec 3 15:08: the barn inside is the place).
Usage: python3 wire_copy_dec03.py copy_in/neighborhood_guide_words_dec03_draft1.csv"""
import csv, json, sys, re
src = sys.argv[1]
W = json.load(open('xp_words.json')); M = W.setdefault('map', {})
H = {}
for line in open('../../data.json', encoding='utf-8').read().split('\n')[:0]: pass
D = json.load(open('../../data.json'))
names = {v.get('n', '').lower(): k for k, v in D.get('hoods', {}).items()}
names.update({'luckybarn': 'lucky', 'lucky barn': 'lucky', 'the refuge': 'refuge', 'refuge': 'refuge', 'galaxy barn': 'galaxy'})
SKIP_KEYS = {'guideEd.Comedy', 'hood.Lucky.lead', 'hood.Paddock.day', 'hood.Market.day', 'hood.Farmhouse.day', 'placeLine.DJs.Market', 'tile.Drinks.Wine', 'placeLine.Family.Cedarwood'}
used, skipped = [], []
for r in csv.DictReader(open(src, encoding='utf-8-sig')):
    k, t = r['key'], r['text'].strip()
    if not t or 'HELD' in t or 'FACT NEEDED' in t or k in SKIP_KEYS:
        skipped.append(k); continue
    p = k.split('.')
    if p[0] == 'guideEd':
        g = 'Architecture' if p[1] == 'Art' else p[1]; M.setdefault('guideEd', {})[g] = t
    elif p[0] == 'tile':
        g = 'Architecture' if p[1] == 'Art' else p[1]; M.setdefault('kindDesc', {}).setdefault(g, {})[p[2]] = t
    elif p[0] == 'placeLine':
        g = 'Architecture' if p[1] == 'Art' else p[1]; s = names.get(p[2].lower())
        if not s: skipped.append(k + ' (no place)'); continue
        M.setdefault('placeLine', {}).setdefault(g, {})[s] = t
    elif p[0] == 'hood':
        s = names.get(p[1].lower())
        if not s: skipped.append(k + ' (no place)'); continue
        M.setdefault('hoodWords', {}).setdefault(s, {})[p[2]] = t
    used.append(k)
json.dump(W, open('xp_words.json', 'w'), ensure_ascii=False, indent=1)
print('wired', len(used), 'skipped', len(skipped)); print('SKIPPED:', '; '.join(skipped))
