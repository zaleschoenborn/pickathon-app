"""Dec 18 02:32 (Zale: "use the latest photos sent to you"). Photo Catalog's Zale-rated Farm sets
(farm_photo_pointer_dec18.csv = work/photo_catalog/farm_sets_dec17/farm_guide_photo_pointer_dec18_draft3.csv,
built from the *_final_dec17/18.csv place sets) drive:
  - each guide's front-page photo (view=guide, rank 1) and second-lap photo (rank 2)   -> guide_photos_dec15.json hero
  - each guide's slide at a place (view=place_guide, rank 1)                            -> guide_rot15.json slides
  - each place card gallery per lineup, up to 5 laps (view=place_guide, ranks)         -> place_gal17.json
Images: i/fs27/pho-*.webp (1400 px, from the originals). Run after make_guide_rot15.py, before build.py."""
import csv, json, os
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(H))
R = list(csv.DictReader(open(os.path.join(H, 'farm_photo_pointer_current.csv'), encoding='utf-8-sig')))   # Dec 20 21:21: copy of the file Photo Catalog's POINTER_CURRENT.txt names (draft8, -468)
FOC = {r['pho_id']: r['focus_x_pct'] + '% ' + r['focus_y_pct'] + '%' for r in csv.DictReader(open(os.path.join(H, 'farm_photo_focus.csv'), encoding='utf-8-sig'))}   # Photo Catalog's real crops (manifest focus columns, -468)
GN = {'Art': 'Architecture'}
# Dec 19 00:33 (Zale, Woods Art: "not the best photos", a wedding, a bridge): design_farm's eye pass of the Woods place and
# architecture frames in the catalog, one build or installation shot per summer, newest first. Sent to Photo Catalog to adopt.
ART_EYE = {}   # Dec 19: Photo Catalog's Art by place and year (eye picks, the build or installation itself, -419), newest first
for r9 in R:   # Dec 20: Art by place and year now lives in the pointer (view art_year, Zale's 5s of the built stages, -461)
    if r9['view'] == 'art_year' and r9['pho_id']: ART_EYE.setdefault(r9['place'], []).append((r9['pho_id'], r9['year']))
for L9 in ART_EYE.values(): L9.sort(key=lambda t: -int(t[1])); del L9[7:]
for pl, L in ART_EYE.items():
    R = [r for r in R if not (r['view'] == 'place_guide' and r['place'] == pl and r['lineup'] == 'Art')]
    R += [{'view': 'place_guide', 'key': pl + ' | Art', 'rank': str(i + 1), 'place': pl, 'lineup': 'Art', 'pho_id': x, 'year': y, 'subject': '', 'listing': '', 'credit': '', 'zale': ''} for i, (x, y) in enumerate(L)]
PK = {'Cherry Hill': 'cherryhill', 'Courtyard': 'courtyard', 'Coyote': 'coyote', 'Galaxy Barn': 'galaxy', 'Grove': 'grove', 'Lucky Barn': 'lucky', 'Market': 'market', 'Paddock': 'paddock', 'The Refuge': 'refuge', 'Windmill': 'windmill', 'Woods': 'woods', 'Lush Camp': 'lushcamp', 'Wild Camp': 'wildcamp', 'Welcome Lot': 'welcomelot', 'Quail Trail': 'quailtrail', 'Orchard': 'orchard'}   # Dec 19: camps and small places from pointer draft 5 (-421); The Bluff has no map place yet
def img(p):
    f = 'i/fs27/' + p.lower() + '.webp'
    return f if os.path.exists(os.path.join(ROOT, f)) else None
P = '50% 42%'
CROP = {'PHO-0021520': '66% 55%'}   # Paddock 2023 sculpture sits right of the tree
def cp(pid): return CROP.get(pid) or FOC.get(pid) or P
# guide heroes
gp = json.load(open(os.path.join(H, 'guide_photos_dec15.json')))
gv = {}
for r in R:
    if r['view'] == 'guide' and img(r['pho_id']): gv.setdefault(GN.get(r['key'], r['key']), []).append(r)
BIG = ['Paddock', 'Woods', 'Galaxy Barn', 'Cherry Hill', 'Grove', 'Market', 'Lucky Barn', 'Windmill', 'Courtyard']
for g, rows in gv.items():
    rows.sort(key=lambda r: int(r['rank']))
    if g == 'Architecture':   # Zale 02:52: Art leads at the performance spaces, the big stuff with pizzazz (Dec 17 08:59: starts at the Paddock); camps and lots come later
        rows.sort(key=lambda r: (0 if r['place'] == 'Paddock' else 1 if r['place'] in BIG else 2, int(r['rank'])))
    r = rows[0]
    if g == 'Architecture':   # Zale Dec 17 08:59 pick, kept: Timbre Grove 2025 at night, so the words under it (Timbre Grove) stay true
        gp['hero'][g] = {'i': 'i/gr27/pho-0039349.webp', 'p': '34% 50%', 'pt': '34% 50%', 'y': '2025', 'at': 'Paddock', 'weak': 0, 'pho': 'PHO-0039349', 'second': [img(x['pho_id']) for x in rows if x['place'] in BIG and x['place'] != 'Paddock'][:2]}
        continue
    gp['hero'][g] = {'i': img(r['pho_id']), 'p': cp(r['pho_id']), 'pt': cp(r['pho_id']), 'y': r['year'], 'at': r['place'], 'weak': 0, 'pho': r['pho_id'], 'second': [img(x['pho_id']) for x in rows[1:3]]}
json.dump(gp, open(os.path.join(H, 'guide_photos_dec15.json'), 'w'), separators=(',', ':'))
# place x guide
pg = {}
for r in R:
    if r['view'] != 'place_guide' or not img(r['pho_id']): continue
    pl, lu = [x.strip() for x in r['key'].split('|')]
    if lu == 'Other' or pl not in PK: continue
    pg.setdefault((pl, lu), []).append(r)
G17 = {}; n = 0
PV = {}   # Dec 20 (-468): the place card's own picks (view=place) lead that lineup's gallery, then the place_guide rows
for r in R:
    if r['view'] == 'place' and img(r['pho_id']) and r['place'] in PK and r['lineup'] not in ('Other', ''): PV.setdefault((r['place'], r['lineup']), []).append(r)
for k in PV:
    if k not in pg: pg[k] = []
for (pl, lu), rows in pg.items():
    rows.sort(key=lambda r: int(r['rank']))
    lead = sorted(PV.get((pl, lu), []), key=lambda r: int(r['rank'])); ids = {r['pho_id'] for r in lead}
    rows = lead + [r for r in rows if r['pho_id'] not in ids]
    seen9 = set(); rows = [r for r in rows if not (r['subject'] and lu == 'Music' and (r['subject'] in seen9 or seen9.add(r['subject'])))]   # Zale Dec 18 23:58: one photo per act in a place's music gallery
    G17.setdefault(PK[pl], {})[lu.lower()] = [dict({'i': img(r['pho_id']), 'y': r['year'], 'p': cp(r['pho_id']), 'who': r['subject'], 'by': r['credit']}, **({'lead': 1} if k == 0 else {})) for k, r in enumerate(rows[:7])]   # Zale 23:58: 5 to 7 photos where the pointer has them
json.dump(G17, open(os.path.join(H, 'place_gal17.json'), 'w'), separators=(',', ':'))
gr = json.load(open(os.path.join(H, 'guide_rot15.json')))
PLN = {'Galaxy Barn': 'Galaxy Barn', 'The Refuge': 'Refuge'}
for g, v in gr.items():
    lu = {'Architecture': 'Art'}.get(g, g); used = set()
    for s in v.get('slides', []):   # the hero first, then each place; never the same photo twice in one guide
        if s.get('slot') == 'hero' and g == 'Architecture': used.add(s.get('pho')); continue   # the Paddock 2025 hero stays (see above)
        if s.get('slot') == 'hero' and g in gv: c = gv[g]
        else: c = pg.get((s.get('pl'), lu)) or pg.get(({'Refuge': 'The Refuge'}.get(s.get('pl'), s.get('pl')), lu)) or []
        if g == 'Architecture': c = [x for x in c if x['year'] == str(s.get('y'))]   # the Art line names that year's build, so the photo must be the same summer
        r = next((x for x in c if x['pho_id'] not in used), None)
        if not r:
            if s.get('pho') in used: s['_dup'] = 1
            used.add(s.get('pho')); continue
        used.add(r['pho_id']); s.update({'pho': r['pho_id'], 'i': img(r['pho_id']), 'p': cp(r['pho_id']), 'pt': cp(r['pho_id']), 'y': r['year'], 'who': r['subject']}); n += 1
        if s.get('slot') == 'hero': s['pl'] = PLN.get(r['place'], r['place']).split(' (')[0]   # the caption names where the hero photo was taken
    v['slides'] = [z for z in v['slides'] if not z.pop('_dup', 0)]
    if g == 'Architecture':   # big stages first; anything else (a camp, the Welcome Lot) only at the end of the lap
        v['slides'].sort(key=lambda z: (0 if z.get('slot') == 'hero' else 1 if z.get('pl') in BIG else 2))
DROP = {'PHO-0032781', 'PHO-0041404'}   # Zale 21:17: not Trackers 2025 for Family; not the Windmill DJ daytime shot
for g, v in gr.items(): v['slides'] = [z for z in v.get('slides', []) if z.get('pho') not in DROP]
json.dump(gr, open(os.path.join(H, 'guide_rot15.json'), 'w'), separators=(',', ':'))
print('guides', len(gv), 'place sets', len(pg), 'guide slides swapped', n)
