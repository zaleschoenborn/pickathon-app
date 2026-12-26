"""Dec 15 (Copy Review partners draft 1, Zale 'build it now' 17:50): partner shelves and build one-liners for the place card.
Reads Copy's partner_shelf and build_year_lines CSVs (staged from work/copy_review/partners/); writes tools/places_r1/partners15.json."""
import csv, json, os
UP = '/mnt/user-data/uploads/_catalogs/work/copy_review/partners/'
HERE = os.path.dirname(os.path.abspath(__file__))
P = {}
for r in csv.DictReader(open(UP + 'partner_shelf_dec15_draft1.csv')):
    def js(s, d):
        try: return json.loads(s) if s else d
        except Exception: return d
    P[r['art_id'] or r['act']] = {'n': r['act'], 'tier': r['tier'], 'years': r['years'].split(), 'hs': r['hero_short'], 'hl': r['hero_long'],
        'bd': r['before_date'], 'b': r['before'], 'ad': r['after_date'], 'a': r['after'], 'story': r['story'], 'beats': js(r['beats'], []), 'visit': js(r['visit_lines'], {})}
L = [{'ply': r['ply_id'], 'y': r['year'], 'pl': r['place'], 'build': r['build'], 'art': r['partner_art'], 'line': r['line']} for r in csv.DictReader(open(UP + 'build_year_lines_dec15_draft1.csv'))]
json.dump({'p': P, 'lines': L}, open(os.path.join(HERE, 'partners15.json'), 'w'), separators=(',', ':'))
print(len(P), 'partners', len(L), 'build lines')
