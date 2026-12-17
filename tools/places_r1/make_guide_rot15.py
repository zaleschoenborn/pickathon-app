"""Dec 15 (Design Studio -289 draft 3, Zale Go 15:02): guide rotations for the Farm template.
Photos df232 (hero, one per place, fills), focus from df222 / Photos -381, performer from the photo catalog,
Copy's guide x place lines (-184), band lines (-182 short lines; Mission -181).
Writes i/gr27/<pho>.webp and tools/places_r1/guide_rot15.json."""
import csv, json, os, re
from PIL import Image

UP = '/mnt/user-data/uploads/_catalogs/work/'
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'i', 'gr27'); os.makedirs(OUT, exist_ok=True)
GID = {'Art': 'Architecture'}            # Photos' "Art" rows (Bramble hero + builds) are our Architecture guide
SKIP = {'Architecture'}                  # the older Architecture block is superseded by the Art rows


def pct(s, d):
    m = re.findall(r'[\d.]+', s or '')
    return '%d%% %d%%' % (round(float(m[0]) * 100), round(float(m[1]) * 100)) if len(m) >= 2 else d


foc = {}
for r in csv.DictReader(open(UP + 'photo_catalog/df222_dec15/df222_farm_photos_draft1.csv')):
    if r['pho_id']: foc[r['pho_id']] = (pct(r['focus_wide'], '50% 40%'), pct(r['focus_tall'], '50% 40%'))
    if r['alt_pho_id']: foc.setdefault(r['alt_pho_id'], (pct(r['alt_focus_wide'], '50% 40%'), pct(r['alt_focus_tall'], '50% 40%')))
foc['PHO-0037881'] = ('50% 45%', '45% 40%')     # Photos -381, Bramble
foc['PHO-0032827'] = ('50% 40%', '55% 40%')
perf = json.load(open(UP + 'design_farm/rot_performers_dec15.json'))
lines = {}
for r in csv.DictReader(open(UP + 'copy_review/farm/guide_place_lines_dec15_draft1.csv')):
    lines.setdefault(GID.get(r['guide'], r['guide']), {})[r['place']] = r['line']
band = {}
for r in csv.DictReader(open(UP + 'copy_review/farm/guide_hero_words_dec15_draft1.csv')):
    band[GID.get(r['guide'], r['guide'])] = r['short_line']
band['Mission'] = 'Most builds here go on to a second life: classrooms, shelters, a flower market.'   # Copy -181


def web(p):
    for d in ('photo_catalog/df222_dec15/img/', 'photo_catalog/df224_dec15/img/'):
        src = UP + d + p + '.jpg'
        if os.path.exists(src):
            dst = os.path.join(OUT, p.lower() + '.webp')
            if not os.path.exists(dst):
                im = Image.open(src).convert('RGB'); im.thumbnail((1400, 1400)); im.save(dst, 'WEBP', quality=80)
            return 'i/gr27/' + p.lower() + '.webp'
    return None


G = {}
for r in csv.DictReader(open(UP + 'photo_catalog/df222_dec15/df232_guide_rotations_draft1.csv')):
    if r['guide'] in SKIP or r['guide'] in ('Mission', 'Sustainability'):
        continue
    g = GID.get(r['guide'], r['guide']); i = web(r['pho_id'])
    if not i:
        continue
    f = foc.get(r['pho_id'], ('50% 40%', '50% 40%'))
    G.setdefault(g, {'band': band.get(g, ''), 'lines': lines.get(g, {}), 'slides': []})['slides'].append(
        {'pho': r['pho_id'], 'i': i, 'p': f[0], 'pt': f[1], 'y': r['year'], 'pl': r['place'], 'slot': r['slot'], 'who': (perf.get(r['pho_id']) or {}).get('perf', '')})
for g in ('Mission', 'Sustainability'):
    G[g] = {'band': band.get(g, ''), 'lines': {}, 'slides': []}
# Dec 17 03:42 (Zale): Woods Art is a night shot of the woven build (the build's own 2026 cover), not people at a counter
for _s in G.get('Architecture', {}).get('slides', []):
    if _s.get('pl') == 'Woods': _s.update({'pho': 'PHO-0044799', 'i': 'i/gr27/pho-0044799.webp', 'y': '2026', 'p': '50% 50%', 'pt': '50% 50%', 'who': 'The Womack Sisters'})   # Zale 03:52: Art at a stage = scenic money shot (stage lit, huge crowd, the forest) at a high-magnitude set, not a repeat
# Dec 17 04:16 (Zale): Art stays in the majors; Kaleidoscope (Lucky 2026) belongs to Mission, not Art; Grove 2026 frog at night
_keep = {'Lucky Barn', 'Grove', 'Market', 'Paddock', 'Woods', 'Cherry Hill', 'Courtyard'}
if 'Architecture' in G:
    G['Architecture']['slides'] = [z for z in G['Architecture']['slides'] if z.get('slot') == 'hero' or (z.get('pl') in _keep and z.get('pl') != 'Lucky Barn')]
    for _s in G['Architecture']['slides']:
        if _s.get('pl') == 'Grove' and _s.get('slot') != 'hero': _s.update({'pho': 'PHO-0042206', 'i': 'i/gr27/pho-0042206.webp', 'y': '2026', 'p': '50% 45%', 'pt': '50% 45%'})
json.dump(G, open(os.path.join(HERE, 'guide_rot15.json'), 'w'), separators=(',', ':'))
print({g: len(v['slides']) for g, v in G.items()})
