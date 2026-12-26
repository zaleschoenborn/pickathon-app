#!/usr/bin/env python3
"""Route Pickathon History's journey files to today's places (Design: Lineup and Watch, Dec 15 2026).

Pickathon History writes one file per place as it was named (work/pickathon_history/journey/place_year_stories_<place>_decNN_draftN.csv,
Woods shape). The place view reads one file per TODAY's neighborhood (place27.py: stream/place_year_stories_<hood>_decNN_draftN.csv).
This sends every row to today's place through Festival History's place table, never by name:
  row ply_id -> PLY plc_id (the place that year) and today_plc_id -> PLC place_key -> the site's hood key.
Each row keeps the place's name that year (place_that_year) and a lane: blank when the place that year IS today's place, else the old
place's key (Treeline, Mt Hood, Starlight under today's Cherry Hill and Paddock), so two stages in one year stay two cards.
Rows whose place that year is a session spot (Edge, Pumphouse, Slab, Luna, On the Farm, Logging Road) go to session files for Watch's
Sessions journeys, not into a neighborhood's Art tab. Rows on internal (backstage) places or with no today place are held and listed.

Run:  python3 tools/lineup_2027_r1/build/journey_route.py <dir with History's CSVs + PLY_draft_v4_ids.csv + PLC_draft_v4_ids.csv> <tag, e.g. dec15>
"""
import csv, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
OUT = os.path.join(ROOT, 'tools/lineup_2027_r1/build/stream/')
IN, TAG = sys.argv[1], sys.argv[2]
newest = lambda pat: sorted(f for f in os.listdir(IN) if re.fullmatch(pat, f))[-1]
PLY = {r['ply_id']: r for r in csv.DictReader(open(os.path.join(IN, newest(r'PLY_draft_v\d+_ids\.csv')), encoding='utf-8-sig'))}
PLC = {r['plc_id']: r for r in csv.DictReader(open(os.path.join(IN, newest(r'PLC_draft_v\d+_ids\.csv')), encoding='utf-8-sig'))}
HOODS = json.load(open(os.path.join(ROOT, 'data.json'), encoding='utf-8'))['hoods']
# the site's hood keys are Festival History's place keys without dashes, three shortened
HK = {'galaxy-barn': 'galaxy', 'lucky-barn': 'lucky', 'galaxy-courtyard': 'courtyard'}
hood_of = lambda pk: HK.get(pk, pk.replace('-', ''))
# video stage names (data.json videos[].vn) per place that year, so an old stage's card plays that stage's own videos
VN = {'woods': ['Woods', 'Woods Stage'], 'galaxy-barn': ['Galaxy Barn'], 'lucky-barn': ['Lucky Barn', 'Workshop Barn'], 'paddock': ['Paddock', 'Paddock Stage'],
      'grove': ['Grove'], 'cherry-hill': ['Cherry Hill'], 'windmill': ['Windmill'], 'treeline': ['Treeline'], 'starlight': ['Starlight', 'Starlight Stage'],
      'mountain-view': ['Mountain View', 'Mt. Hood', 'Mt. Hood Stage', 'Fir Meadows', 'Mountain']}
# Names Pickathon History said are descriptions or internal labels, not titles (the card then reads "<place> <year>"). Kept in the
# 'described' column. Until History's files carry that flag themselves (asked in design_lineup_watch mail, Dec 15):
#   pickathon_history-109 Galaxy Barn 2018-2024 internal labels; -112 Lucky 2024 described; -113 Treeline 2014-2019 described;
#   -140 Curation 2023 reads as a description (asked).
NOT_TITLE = {('galaxy_barn', y) for y in ('2018', '2019', '2022', '2023', '2024')} | {('lucky_barn', '2024')} | \
            {('treeline', str(y)) for y in range(2014, 2020)} | {('backstage_curation', '2023')}
COLS = ['ply_id', 'year', 'build_name', 'designers', 'builders', 'build_story', 'sources', 'score', 'place_that_year', 'lane', 'vn', 'described', 'src']
files = {}
for f in sorted(os.listdir(IN)):
    m = re.fullmatch(r'place_year_stories_(.+)_dec\d\d_draft\d+\.csv', f)
    if m: files.setdefault(m.group(1), []).append(f)
out, held = {}, []
for src, fl in sorted(files.items()):
    for q in csv.DictReader(open(os.path.join(IN, sorted(fl)[-1]), encoding='utf-8-sig')):
        p = PLY.get(q['ply_id'].strip())
        if not p:
            held.append((src, q['year'], q['ply_id'], 'ply_id not in the PLY table')); continue
        here, today = PLC.get(p['plc_id'], {}), PLC.get(p['today_plc_id'], {})
        if here.get('kind') == 'session':
            key = hood_of(here['place_key'])
        elif not today:
            held.append((src, q['year'], q['ply_id'], 'no today place (%s)' % p['name_that_year'])); continue
        elif today.get('audience') != 'public' or hood_of(today['place_key']) not in HOODS:
            held.append((src, q['year'], q['ply_id'], 'not a public neighborhood today (%s)' % today.get('name_today'))); continue
        else:
            key = hood_of(today['place_key'])
        r = {c: (q.get(c) or '').strip() for c in COLS}
        r['place_that_year'] = re.sub(r'\s*\([^)]*\)', '', p['name_that_year']).strip()
        r['lane'] = '' if p['plc_id'] == p['today_plc_id'] or here.get('kind') == 'session' else here['place_key']
        r['vn'] = '|'.join(VN.get(here.get('place_key', ''), []))
        r['src'] = sorted(fl)[-1]
        if (src, r['year']) in NOT_TITLE and r['build_name']: r['described'], r['build_name'] = r['build_name'], ''
        out.setdefault(key, []).append(r)
for key, rows in sorted(out.items()):
    fn = OUT + 'place_year_stories_%s_%s_draft1.csv' % (key, TAG)
    with open(fn, 'w', encoding='utf-8', newline='') as fh:
        w = csv.DictWriter(fh, COLS); w.writeheader()
        for r in sorted(rows, key=lambda r: (r['year'], r['lane'])): w.writerow(r)
    print('%-12s %3d rows  lanes: %s' % (key, len(rows), sorted(set(r['lane'] or '(own)' for r in rows))))
print('held %d:' % len(held))
for h in held: print('  ', *h)
