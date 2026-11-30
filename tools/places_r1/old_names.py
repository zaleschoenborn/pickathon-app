"""Builds the Farm's old-name list (OLDN in places.js) from tools/year_pages/src/stage_aliases.csv, so search finds past stage names. Rerun after the alias table changes."""
import csv, json, re
HOODS = json.load(open('../../data.json'))['hoods']
MAP = {'cherry-hill': 'cherryhill', 'galaxy-barn': 'galaxy', 'lucky-barn': 'lucky', 'welcome-lot': 'welcomelot', 'galaxy-courtyard': 'courtyard', 'coyote-cove': 'coyote', 'coyote-stage': 'coyote'}
def hood(pid): h = MAP.get(pid, pid.replace('-', '')); return h if h in HOODS else ''
out = {}
for r in csv.DictReader(open('../year_pages/src/stage_aliases.csv', encoding='utf-8')):
    if r['kind'] in ('file spelling',): continue
    same = hood(r['place_id']); to = same or hood(r['feeds_neighborhood'] or '')
    if not to: continue
    nm = r['name_as_used'].strip()
    if HOODS[to]['n'].lower() == nm.lower(): continue
    k = nm.lower()
    if k not in out: out[k] = {'n': nm, 'h': to, 'same': bool(same), 'y': r['years_used'].strip()}
vals = list(out.values())
vals = [o for o in vals if not any(p is not o and p['h'] == o['h'] and o['n'].lower() in p['n'].lower() and len(p['n']) > len(o['n']) for p in vals)]   # 'Treeline' folds into 'Treeline Stage'
out = {o['n'].lower(): o for o in vals}
js = open('places.js', encoding='utf-8').read()
line = '  var OLDN = ' + json.dumps(list(out.values()), ensure_ascii=False) + ';   /* built by old_names.py from stage_aliases.csv: past names that point to a place on today\'s farm */'
js = re.sub(r'  var OLDN = .*\n', lambda m: line + '\n', js) if 'var OLDN = ' in js else js.replace('  function findDraw(q) {', line + '\n  function findDraw(q) {', 1)
open('places.js', 'w', encoding='utf-8').write(js)
print(len(out), 'old names')
