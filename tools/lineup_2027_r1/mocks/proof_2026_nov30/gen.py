# planning_hub-127 sketch: the 2026 guide in four phases, built only from
# Lineup's subjects_2026_draft9.csv and Festival History's AMN_farm_map_2026_draft1.csv (both in CURRENT.md).
# Place outlines come from the live Farm map (farmmap/index.html), since the AMN file carries no positions yet.
import csv, json, re, collections, html, base64
E = html.escape
R = [r for r in csv.DictReader(open('subjects_2026_draft9.csv')) if r['row_status'] != 'cancelled']

# PLY -> place key, neighborhood key (from AMN_farm_map_2026_draft1.csv rows)
PLY = {'PLY-00253': ('cedarwood', 'coyote'), 'PLY-00254': ('cherry-hill', 'cherry-hill'), 'PLY-00255': ('coyote-crafts', 'coyote'),
       'PLY-00256': ('coyote-stage', 'coyote'), 'PLY-00257': ('coyote-workshop', 'coyote'), 'PLY-00258': ('curation', 'curation'),
       'PLY-00259': ('edge', 'pumphouse'), 'PLY-00260': ('farmhouse', 'farmhouse'), 'PLY-00261': ('feeding-nest', 'coyote'),
       'PLY-00262': ('galaxy-barn', 'galaxy-barn'), 'PLY-00263': ('grove', 'grove'), 'PLY-00264': ('lucky-barn', 'lucky-barn'),
       'PLY-00265': ('paddock', 'paddock'), 'PLY-00266': ('pumphouse', 'pumphouse'), 'PLY-00267': ('refuge', 'refuge'),
       'PLY-00268': ('slab', 'slab'), 'PLY-00269': ('trackers', 'coyote'), 'PLY-00270': ('windmill', 'windmill'),
       'PLY-00271': ('woods', 'woods'), 'PLY-00272': ('galaxy-courtyard', 'galaxy-courtyard'), 'PLY-00273': ('market', 'market')}
NAME = {'cherry-hill': 'Cherry Hill', 'curation': 'Curation', 'farmhouse': 'Farmhouse', 'galaxy-barn': 'Galaxy Barn', 'grove': 'Grove',
        'lucky-barn': 'Lucky Barn', 'paddock': 'Paddock', 'refuge': 'The Refuge', 'windmill': 'Windmill', 'woods': 'Woods',
        'galaxy-courtyard': 'Courtyard', 'market': 'Market', 'coyote': 'Coyote', 'pumphouse': 'Pumphouse', 'slab': 'Slab'}
STAGE = {'coyote-stage': 'Coyote Stage', 'coyote-crafts': 'Coyote Crafts', 'coyote-workshop': 'Coyote Workshop', 'cedarwood': 'Cedarwood',
         'feeding-nest': 'Feeding Nest', 'trackers': 'Trackers', 'edge': 'Edge'}
# host amenity kinds per neighborhood (AMN is_host = yes, public)
HOSTS = {'market': ['Bars', 'Coffee', 'Food', 'Craft and makers', 'DJ booths'], 'windmill': ['Bars', 'Coffee', 'Food', 'DJ booths'],
         'woods': ['Bars', 'Coffee', 'Food', 'DJ booths'], 'curation': ['Bars', 'Coffee', 'Farm-to-table', 'DJ booths'],
         'galaxy-courtyard': ['Bars', 'DJ booths'], 'grove': ['Bars'], 'lucky-barn': ['Food'], 'paddock': ['Food', 'Craft and makers'],
         'refuge': ['Food', 'Massage', 'Showers']}
POLY = {'cherry-hill': 'cherryhill', 'galaxy-barn': 'galaxy', 'lucky-barn': 'lucky', 'galaxy-courtyard': 'courtyard'}
polys = json.load(open('polys.json'))

DAYS = ['Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon']
def tfmt(t):
    h, m = map(int, t.split(':')); ap = 'am' if h < 12 else 'pm'; h12 = h % 12 or 12
    return ('%d%s' % (h12, ap)) if m == 0 else ('%d:%02d%s' % (h12, m, ap))
def times(r):
    out = []
    for part in r['when'].split(';'):
        m = re.match(r'\s*(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d\d:\d\d)\s+(.+)', part)
        if m: out.append((m.group(1), m.group(2), m.group(3).strip()))
    return out
def grouped(ts):
    """each time is its own listing; repeats of one time at one place show once: 'Fri-Sun at 8am'"""
    g = collections.OrderedDict()
    for d, t, p in ts: g.setdefault((t, p), []).append(d)
    out = []
    for (t, p), ds in g.items():
        ds = sorted(set(ds), key=DAYS.index)
        idx = [DAYS.index(x) for x in ds]
        if len(ds) >= 3 and idx == list(range(idx[0], idx[0] + len(ds))): dl = '%s–%s' % (ds[0], ds[-1])
        else: dl = ', '.join(ds)
        out.append((dl, tfmt(t), p, len(ds)))
    return out
def hoods(r):
    return [PLY[p][1] for p in re.split(r'[ ;]+', r['ply_ids'].strip()) if p in PLY]

LABEL = {'Music': 'Music', 'DJs': 'DJs', 'Wellness': 'Wellness', 'Family': 'Family', 'Literary': 'Literary', 'Comedy': 'Comedy',
         'Food': 'Food', 'Beverages': 'Beverages', 'Craft': 'Craft', 'Art': 'Art'}
by_lineup = collections.defaultdict(list)
for r in R: by_lineup[r['lineup']].append(r)

# ---------- shared pieces ----------
fnt = base64.b64encode(open('/home/claude/pickathon-app/tools/lineup_2027_r1/build/fonts/bricolage-grotesque-latin-wght-normal.woff2', 'rb').read()).decode()
CSS = open('mock.css').read().replace('@BRIC', fnt)
def phone(title, sub, body, tag):
    return ('<div class="ph"><div class="tag">%s</div><div class="scr"><header><b>PICKATHON</b><span>%s</span></header>'
            '<div class="ttl"><p class="kick">%s</p></div>%s</div></div>') % (E(tag), E(sub), E(title), body)
def mapsvg(lit, labels=True, focus=None):
    # crop of the live Farm map's place outlines (map space 2041 x 3810), festival core only
    x0, y0, w, h = 400, 1180, 1560, 2600
    paths = []
    for k, d in polys.items():
        key = {v: kk for kk, v in POLY.items()}.get(k, k)
        if key not in NAME: continue
        on = key in lit; fx = (key == focus)
        paths.append('<path d="%s" class="%s"/>' % (d, 'f' if fx else ('on' if on else 'off')))
    lab = []
    if labels:
        for k, d in polys.items():
            key = {v: kk for kk, v in POLY.items()}.get(k, k)
            if key not in NAME or key not in lit: continue
            nums = list(map(float, re.findall(r'-?\d+\.?\d*', d))); xs, ys = nums[0::2], nums[1::2]
            cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
            lab.append('<text x="%d" y="%d">%s</text>' % (cx, cy, E(NAME[key].upper())))
    return '<svg class="map" viewBox="%d %d %d %d">%s%s</svg>' % (x0, y0, w, h, ''.join(paths), ''.join(lab))
def kinds_line(rs):
    c = collections.Counter(r['kind'] for r in rs)
    return ' · '.join('%s' % k for k, n in c.most_common())
def styles_of(rs, n=4):
    c = collections.Counter(s for r in rs for s in r['styles'].split('|') if s)
    return ', '.join(s for s, _ in c.most_common(n))

hood_rows = collections.defaultdict(list)
for r in R:
    for h in set(hoods(r)): hood_rows[h].append(r)
lit = [h for h in hood_rows if h in NAME]

# ---------- phase 0: before the lineup (2027 guide from 2026 kinds and styles; no names) ----------
def guide0(h):
    rs = hood_rows[h]; by = collections.defaultdict(list)
    for r in rs: by[r['lineup']].append(r)
    rows = ''
    for lu, L in sorted(by.items(), key=lambda kv: -len(kv[1])):
        rows += '<div class="krow"><b>%s</b><span>%s</span><i>%s</i></div>' % (E(LABEL[lu]), E(kinds_line(L)), E(styles_of(L)))
    hosts = ' · '.join(HOSTS.get(h, []))
    return ('<div class="card"><p class="cap">Last summer at</p><h2>%s</h2>%s%s<p class="note">What happens here, from 2026. Names arrive with the 2027 lineup.</p></div>'
            % (E(NAME[h]), rows, ('<div class="krow"><b>On the ground</b><span>%s</span></div>' % E(hosts)) if hosts else ''))
P0a = phone('The Farm', 'Aug 5–8, 2027', mapsvg(lit) + '<div class="chips"><span>Stages</span><span>Bars</span><span>Food</span><span>Water</span><span>Camping</span></div>'
            + '<p class="note pad">Every neighborhood you can explore now. What happens in each, from last summer.</p>', '0  BEFORE THE LINEUP')
P0b = phone('The Refuge', 'Aug 5–8, 2027', guide0('refuge') + guide0('woods'), '0  BEFORE THE LINEUP · guide')

# ---------- phase 1: lineup debuts, no places: guides by lineup and kind ----------
def lineup_guide(lu, maxk=6, maxn=6):
    L = by_lineup[lu]; byk = collections.defaultdict(list)
    for r in L: byk[r['kind']].append(r)
    out = '<div class="card"><p class="cap">2026 lineup</p><h2>%s <small>· %d</small></h2>' % (E(LABEL[lu]), len(L))
    for k, ks in sorted(byk.items(), key=lambda kv: -len(kv[1]))[:maxk]:
        nm = ', '.join(r['listing'] for r in ks[:maxn]) + (' and %d more' % (len(ks) - maxn) if len(ks) > maxn else '')
        out += '<div class="krow"><b>%s <em>%d</em></b><span>%s</span><i>%s</i></div>' % (E(k), len(ks), E(nm), E(styles_of(ks, 3)))
    return out + '</div>'
gl = '<div class="glist">' + ''.join('<div class="g"><b>%s</b><span>%d</span><i>%s</i></div>' % (E(LABEL[lu]), len(by_lineup[lu]), E(' · '.join(k for k, _ in collections.Counter(r['kind'] for r in by_lineup[lu]).most_common(3))))
                                      for lu in sorted(by_lineup, key=lambda x: -len(by_lineup[x]))) + '</div>'
P1a = phone('2026 lineup', 'Jul 30–Aug 2, 2026', gl + '<p class="note pad">Places come later. The neighborhoods below still show last summer\'s kinds.</p>' + mapsvg(lit, labels=False), '1  LINEUP OUT, NO PLACES')
P1b = phone('Wellness', 'Jul 30–Aug 2, 2026', lineup_guide('Wellness'), '1  LINEUP OUT · guide by lineup and kind')

# ---------- phase 2: placed: neighborhood guides with names, no times ----------
def guide2(h):
    rs = hood_rows[h]; byk = collections.defaultdict(list)
    for r in rs: byk[(r['lineup'], r['kind'])].append(r)
    out = '<div class="card"><p class="cap">This summer at</p><h2>%s</h2>' % E(NAME[h])
    for (lu, k), ks in sorted(byk.items(), key=lambda kv: (-len(kv[1]))):
        nm = ', '.join(r['listing'] for r in ks[:5]) + (' and %d more' % (len(ks) - 5) if len(ks) > 5 else '')
        out += '<div class="krow"><b>%s <em>%d</em></b><span>%s</span></div>' % (E(k), len(ks), E(nm))
    return out + '<p class="note">Times come with the schedule.</p></div>'
def actcard(name, phase):
    r = next(x for x in R if x['listing'] == name)
    ts = times(r); hs = []
    for h in hoods(r):
        if h not in hs: hs.append(h)
    sets = [s for s in r['set_ids'].split(';') if s]
    out = '<div class="card act"><p class="cap">%s · %s</p><h2>%s</h2><p class="sty">%s</p>' % (E(r['lineup']), E(r['kind']), E(name), E(r['styles'].replace('|', ' · ')))
    if phase == 2:
        out += '<p class="where">Plays %s</p>' % E(', '.join(NAME.get(h, h) for h in hs))
    else:
        for dl, t, stg, subj, sids, x0 in sgroup(SBY.get(r['art_id'], [])):
            out += '<div class="slot"><span><b>%s %s</b> %s <i>%s</i></span><button class="star" title="star keyed on %s">☆</button></div>' % (E(dl), E(t), E(stg), E(', '.join(sids)), E(', '.join(sids)))
    return out + '<p class="note">One story for %s 2026, however many places it plays.</p></div>' % E(name)
P2a = phone('The Refuge', 'Jul 30–Aug 2, 2026', mapsvg(lit, focus='refuge') + guide2('refuge'), '2  PLACED · neighborhood guide')
P2b = phone('Shakey Graves', 'Jul 30–Aug 2, 2026', actcard('Shakey Graves', 2) + actcard('Mindful Recovery Support Group', 2), '2  PLACED · act-year card')


# ---------- Dec 1: one row per SET (Lineup's sets_2026_draft1.csv, lineup-120): real SET ids, festival day, start AND end ----------
SETS = [x for x in csv.DictReader(open('sets_2026_draft1.csv')) if x['timed'] == 'yes' and x['status'] != 'cancelled']
SBY = collections.defaultdict(list)
for x in SETS: SBY[x['art_id']].append(x)
def tr(a, b):
    fa, fb = tfmt(a), tfmt(b)
    if fa[-2:] == fb[-2:]: fa = fa[:-2]
    return '%s–%s' % (fa, fb)
def sgroup(xs):
    """each SET is its own time; the same time at the same place on several days shows once"""
    g = collections.OrderedDict()
    for x in sorted(xs, key=lambda x: (x['festival_date'], x['start'])):
        g.setdefault((x['start'], x['end'], x['stage'], x['subject']), []).append(x)
    out = []
    for (st, en, stg, subj), L in g.items():
        ds = [x['festival_day'] for x in L]; idx = [DAYS.index(d) for d in ds]
        dl = ('%s–%s' % (ds[0], ds[-1])) if len(ds) >= 3 and idx == list(range(idx[0], idx[0] + len(ds))) else ', '.join(ds)
        out.append((dl, tr(st, en), stg, subj, [x['set_id'] or 'SET requested' for x in L], L[0]))
    return out

# ---------- phase 3: schedule out: times, planning, stars on the SET ----------
def guide3(h, maxn=9):
    xs = [x for x in SETS if x['ply_id'] in PLY and PLY[x['ply_id']][1] == h]
    ent = sgroup(xs)
    ent.sort(key=lambda e: (DAYS.index(e[0].split('–')[0].split(',')[0]), e[5]['start']))
    out = '<div class="card"><p class="cap">Schedule at</p><h2>%s</h2>' % E(NAME[h])
    for dl, t, stg, subj, sids, x0 in ent[:maxn]:
        out += '<div class="slot"><span><b>%s %s</b> %s <i>%s</i></span><button class="star">☆</button></div>' % (E(dl), E(t), E(subj), E(x0['kind']))
    return out + '<p class="note">%d times here (%d listings at a time). A time repeated on several days shows once.</p></div>' % (len(ent), len(xs))
def mrow(name):
    r = next(x for x in R if x['listing'] == name); L = sgroup(SBY.get(r['art_id'], []))
    dl, t, stg, subj, sids, x0 = L[-1]
    return '<div class="slot"><span><b>%s %s</b> %s <i>%s · %s</i></span><button class="star on">★</button></div>' % (E(dl), E(t), E(name), E(stg), E(sids[0]))
mine = ('<div class="card"><p class="cap">My Pickathon</p><h2>Starred <small>· 3</small></h2>' + mrow('Shakey Graves') + mrow('Rise & Shine Vinyasa Flow Yoga with Pamela Sery') + mrow('13th Moon Soundbath Collective')
        + '<p class="note">A star is that one time (its SET): a band with four sets can be starred four ways. A repeated class starred once covers every day it repeats.</p></div>')
P3a = phone('The Refuge', 'Jul 30–Aug 2, 2026', guide3('refuge'), '3  SCHEDULE OUT · neighborhood guide')
P3b = phone('Shakey Graves', 'Jul 30–Aug 2, 2026', actcard('Shakey Graves', 3) + mine, '3  SCHEDULE OUT · stars and My Pickathon')

page = '<!doctype html><html><head><meta charset="utf-8"><style>%s</style></head><body><h1>2026 proof: the guide in four phases <small>planning_hub-127 · sketch from Lineup subjects_2026_draft9 and Festival History AMN_farm_map_2026_draft1 only · not live</small></h1><div class="row">%s</div><div class="row">%s</div></body></html>' % (
    CSS, P0a + P1a + P2a + P3a, P0b + P1b + P2b + P3b)
open('mock/phases.html', 'w').write(page)
# numbers for the reply
print('listings', len(R), 'timed', sum(1 for r in R if times(r)), 'untimed', sum(1 for r in R if not times(r)))
print('Shakey', times(next(x for x in R if x['listing'] == 'Shakey Graves')), next(x for x in R if x['listing'] == 'Shakey Graves')['set_ids'])
