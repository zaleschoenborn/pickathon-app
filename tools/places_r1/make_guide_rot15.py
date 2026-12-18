import os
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
# Dec 17 (Copy Review -228/-229): levels 4 lines approved (draft2); Zale 12:31 removed Literary at Coyote Stage and Camping at the Grove
L2 = UP + 'copy_review/farm_place_lines_dec17_draft2.csv'
REMOVE = {('Literary', 'Coyote Stage'), ('Camping', 'Grove')}
if os.path.exists(L2):
    for r in csv.DictReader(open(L2, encoding='utf-8-sig')):
        if r['line'].strip(): lines.setdefault(GID.get(r['guide'], r['guide']), {})[r['place']] = r['line'].strip()
for g, p9 in REMOVE: lines.get(GID.get(g, g), {}).pop(p9, None)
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
    if _s.get('pl') == 'Woods': _s.update({'pho': 'PHO-0044799', 'i': 'i/gr27/pho-0044799.webp', 'y': '2026', 'p': '50% 72%', 'pt': '50% 72%', 'who': 'The Womack Sisters'})   # Zale 03:52: Art at a stage = scenic money shot (stage lit, huge crowd, the forest) at a high-magnitude set, not a repeat
# Dec 17 04:16 (Zale): Art stays in the majors; Kaleidoscope (Lucky 2026) belongs to Mission, not Art; Grove 2026 frog at night
_keep = {'Lucky Barn', 'Grove', 'Market', 'Paddock', 'Woods', 'Cherry Hill', 'Courtyard'}
if 'Architecture' in G:
    G['Architecture']['slides'] = [z for z in G['Architecture']['slides'] if z.get('slot') == 'hero' or (z.get('pl') in _keep and z.get('pl') != 'Lucky Barn')]
    for _s in G['Architecture']['slides']:
        if _s.get('pl') == 'Grove' and _s.get('slot') != 'hero': _s.update({'pho': 'PHO-0042202', 'i': 'i/gr27/pho-0042202.webp', 'y': '2026', 'p': '55% 55%', 'pt': '55% 55%'})   # Zale 09:03: the lattice from the side; the frog is the Grove's art installation, not its Art lead
# Dec 17 08:59 (Zale): Art starts at the Paddock (2025 night, lit forms over the crowd, cropped to the forms); the Bramble is one slide, not the lead
if 'Architecture' in G:
    _S = G['Architecture']['slides']; _h = [z for z in _S if z.get('slot') == 'hero']
    _l = dict(_h[0]) if _h else None
    if _l: _l.update({'slot': 'place', 'p': '62% 45%', 'pt': '62% 45%'})
    _r = {z['pl']: z for z in _S if z.get('slot') != 'hero'}
    G['Architecture']['slides'] = [{'pho': 'PHO-0039349', 'i': 'i/gr27/pho-0039349.webp', 'p': '34% 50%', 'pt': '34% 50%', 'y': '2025', 'pl': 'Paddock', 'slot': 'hero', 'who': ''}] + [_r[k] for k in ('Grove', 'Market', 'Woods', 'Cherry Hill', 'Courtyard') if k in _r] + ([_l] if _l else [])
if 'Architecture' in G:
    for _s in G['Architecture']['slides']:
        if _s.get('pl') == 'Market': _s.update({'pho': 'PHO-0041303', 'i': 'i/gr27/pho-0041303.webp', 'y': '2026', 'p': '50% 55%', 'pt': '50% 55%', 'who': ''})   # Zale 09:16: see the whole structure, outside at night, not red; Zale 09:11: needs people and energy, not the DJs guide shot, not Home's outside view: crowd and DJ inside the lit ring
for _s in G.get('Music', {}).get('slides', []):   # Photo Catalog -398: Zale's final Galaxy Barn set; cover Gel 2023, the mic out over a crowd-surfer
    if _s.get('pl') == 'Galaxy Barn': _s.update({'pho': 'PHO-0018126', 'i': 'i/gr27/pho-0018126.webp', 'p': '38% 45%', 'pt': '38% 50%', 'y': '2023', 'who': 'Gel'})
for g, p9 in REMOVE:
    if GID.get(g, g) in G: G[GID.get(g, g)]['slides'] = [z for z in G[GID.get(g, g)]['slides'] if z.get('pl') != p9]
json.dump(G, open(os.path.join(HERE, 'guide_rot15.json'), 'w'), separators=(',', ':'))
print({g: len(v['slides']) for g, v in G.items()})
