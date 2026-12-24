"""Dec 15 (Design Studio -280/-284, Copy -175, Photos df224): Mission and Sustainability guide data for the Farm template.
Reads the staged Copy and Photos CSVs, writes i/gms27/<pho>.webp and tools/places_r1/guide_ms15.json.
Mission rows: Copy's six 2026 Mission listings (only builds with a second life or training).
Sustainability rows: the six practices in Copy's practice card file, photos from Photos df224 (practice kind)."""
import csv, json, os, re
from PIL import Image

UP = '/mnt/user-data/uploads/_catalogs/work/'
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'i', 'gms27')
os.makedirs(OUT, exist_ok=True)

HOOD = {'Windmill': 'windmill', 'Paddock': 'paddock', 'Grove': 'grove', 'Lucky Barn': 'lucky', 'Market': 'market', 'Cherry Hill': 'cherryhill'}


def pct(s, d):
    m = re.findall(r'[\d.]+', s or '')
    return '%d%% %d%%' % (round(float(m[0]) * 100), round(float(m[1]) * 100)) if len(m) >= 2 else d


def web(pho):
    src = UP + 'photo_catalog/df224_dec15/img/' + pho + '.jpg'
    if not os.path.exists(src):
        return None
    dst = os.path.join(OUT, pho.lower() + '.webp')
    if not os.path.exists(dst):
        im = Image.open(src).convert('RGB'); im.thumbnail((1200, 1200)); im.save(dst, 'WEBP', quality=78)
    return 'i/gms27/' + pho.lower() + '.webp'


words = {r['pho_id']: r for r in csv.DictReader(open(UP + 'copy_review/farm/guide_photo_words_dec15_draft1.csv'))}
pics = list(csv.DictReader(open(UP + 'photo_catalog/df224_dec15/df224_photos_per_listing_draft1.csv')))
KORD = {'destination': 0, 'training': 1, 'build': 2, 'festival': 3, 'practice': 0}


def slides(place, fb_label, fb_big, fb_short, n=6, year=None):
    # Dec 17 (Zale 13:28): Mission rows are build-years (any year); a row's build and festival photos come from its own year,
    # its destination and training photos from any year (a second life is shot after the festival)
    rows = [r for r in pics if r['place'] == place and r['pho_id'] and (not year or r['kind'] in ('destination', 'training') or not r.get('year') or r['year'] == year)]
    rows.sort(key=lambda r: (KORD.get(r['kind'], 9), int(r['order'] or 9)))
    out, seen = [], set()
    for r in rows:
        if r['pho_id'] in seen:
            continue
        i = web(r['pho_id'])
        if not i:
            continue
        seen.add(r['pho_id'])
        w = words.get(r['pho_id'], {})
        out.append({'pho': r['pho_id'], 'i': i, 'p': pct(r['focus_wide'], '50% 40%'), 'pt': pct(r['focus_tall'], '50% 50%'), 'kind': r['kind'], 'y': r['year'],
                    'k': w.get('label') or fb_label, 'a': w.get('big_line') or fb_big, 'w': w.get('short_line') or fb_short})
        if len(out) >= n:
            break
    return out


mission = []
for r in csv.DictReader(open(UP + 'copy_review/farm/mission_words_dec15_draft1.csv')):
    lives = []
    for part in (r['second_lives'] or '').split(';'):
        bits = [b.strip() for b in part.split('|')]
        if len(bits) >= 3 and bits[0]:
            lives.append({'who': bits[0], 'what': bits[1], 'st': bits[2]})
    S = slides(r['place'], r['place'] + ' · Mission', r['headline'], r['training_line'] or (r['story'].split('. ')[0] + '.'), year=r['year'] or None)
    mission.append({'h': HOOD.get(r['place']), 'ply': r['ply_id'], 'n': r['place'], 'y': r['year'], 'tag': r['cause_tag'], 'head': r['headline'],
                    'train': r['training_line'], 'story': r['story'], 'lives': lives, 'build': r['build_line'], 'slides': S})

# Dec 17 (Zale 13:28; Pickathon History -202 mission_heroes_dec17_draft1.csv): the Mission guide tells hero stories across every year,
# downstream first, then students and workforce. Hero picks lead, then other DELIVERED / IN PROGRESS rows; PLANNED rows stay out
# until delivered. A row shows only with a photo of the build itself (BUILDPIC); 2026 rows keep Photos df224 build/destination slides
# and Copy's words until Copy's hero draft lands.
HER = UP + 'pickathon_history/mission/mission_heroes_dec17_draft1.csv'
if os.path.exists(HER):
    HOOD2 = dict(HOOD, **{'Galaxy Courtyard': 'courtyard', 'Farmhouse': 'farmhouse', 'Refuge': 'refuge'})
    BUILDPIC = {('Grove', '2025'): ('PHO-0032868', '50% 55%'), ('Windmill', '2025'): ('PHO-0032951', '50% 45%'),
                ('Galaxy Courtyard', '2024'): ('PHO-0031230', '60% 45%'), ('Cherry Hill', '2024'): ('PHO-0025621', '55% 50%')}
    old = {(m['n'], m['y']): m for m in mission}
    hero_rows = [r for r in csv.DictReader(open(HER, encoding='utf-8-sig')) if r['downstream_status'] in ('DELIVERED', 'IN PROGRESS')]
    HORDER = [('Treeline', '2017'), ('Grove', '2025'), ('Paddock', '2026'), ('Grove', '2026'), ('Windmill', '2026'), ('Cherry Hill', '2026'), ('Treeline', '2019')]   # Pickathon History -205 (Zale Go 14:55)
    hero_rows.sort(key=lambda r: (HORDER.index((r['place'], r['year'])) if (r['place'], r['year']) in HORDER else 99, -int(r['year'] or 0)))
    out = []
    for r in hero_rows:
        pl, y = r['place'], r['year']
        first = (r['became_and_serves'] or '').split(';')[0].strip().rstrip('.') + '.'
        if (pl, y) in old:
            m = dict(old[(pl, y)]); m['hero'] = r['hero_pick']; m['status'] = r['downstream_status']; m['head'] = first
            m['slides'] = [dict(z, w=first, a=r['build_name'] or z.get('a')) if z.get('kind') != 'destination' or (z.get('w') or '').startswith('As much') else z for z in m['slides']]   # outcome first, not the partner (Zale 13:28)
            out.append(m); continue
        if (pl, y) == ('Treeline', '2017'):   # Zale 18:41: the pods themselves (Treeline pod const, Oct-Nov 2017) and the July 29 build (Festival Setup)
            S = [dict(i='i/gms27/' + f + '.webp', p=fo, pt=fo, kind=kd, y=yy, k='Treeline \u00b7 2017', a=r['build_name'] or 'A Roof for Later', w=ww) for f, fo, kd, yy, ww in [
                ('tl17-pods', '50% 60%', 'destination', '2017', 'The trusses came back as sleeping pods for houseless veterans in Clackamas County.'),
                ('tl17-podbuild', '50% 50%', 'destination', '2017', 'Volunteers raised the pod frames from the stage trusses that fall.'),
                ('tl17-students', '50% 40%', 'training', '2017', r['training'] or 'PSU architecture students designed and built it.'),
                ('tl17-rise', '50% 55%', 'build', '2017', 'Nearly 700 trusses rising in the meadow, July 2017.'),
                ('tl17-tunnel', '50% 50%', 'build', '2017', 'Designed from the start to become the pods.'),
                ('tl17-podframe', '50% 55%', 'destination', '2017', 'One truss, one pod frame.')]]
            out.append({'h': None, 'ply': r['ply_id'], 'n': 'Treeline', 'y': y, 'tag': r['story_type'], 'head': first, 'train': r['training'],
                        'story': (r['became_and_serves'] + ' ' + (r['where_now'] or '')).strip(), 'lives': [], 'build': r['build_name'], 'slides': S,
                        'hero': r['hero_pick'], 'status': r['downstream_status']})
            continue
        if (pl, y) not in BUILDPIC:
            continue
        pho, foc = BUILDPIC[(pl, y)]
        # Dec 23 (photo_catalog-490, place_year_build_cover_dec23_draft1.csv): Photo Catalog's ranked build photos for the place-year, kept to the
        # Mission look by eye (the structure itself, daylight where there is one, never red-lit). (photo, focus, 'lead' puts it ahead of the first pick)
        MORE = {('Grove', '2025'): [('PHO-0050568', '50% 50%', ''), ('PHO-0032819', '50% 45%', '')], ('Cherry Hill', '2024'): [('PHO-0025487', '50% 45%', 'lead')]}
        S = [{'pho': pho, 'i': 'i/gms27/' + pho.lower() + '.webp', 'p': foc, 'pt': foc, 'kind': 'build', 'y': y,
              'k': pl.replace('Galaxy ', '') + ' \u00b7 ' + y, 'a': r['build_name'] or pl, 'w': first}]
        for xp, xf, xl in MORE.get((pl, y), []):
            z = dict(S[0], pho=xp, i='i/gms27/' + xp.lower() + '.webp', p=xf, pt=xf)
            S = [z] + S if xl else S + [z]
        out.append({'h': HOOD2.get(pl), 'ply': r['ply_id'], 'n': pl.replace('Galaxy ', ''), 'y': y, 'tag': r['story_type'], 'head': first,
                    'train': r['training'], 'story': (r['became_and_serves'] + ' ' + (r['where_now'] or '')).strip(), 'lives': [],
                    'build': r['build_name'], 'slides': S, 'hero': r['hero_pick'], 'status': r['downstream_status']})
    for m in mission:
        if (m['n'], m['y']) not in {(o['n'], o['y']) for o in out}: out.append(m)
    mission = out
    # Copy Review -236: the hero words (label, big line = outcome for people, short line = the partner and detail); honest tense kept as written
    MW = UP + 'copy_review/shelf/mission_words_dec17_draft2.csv'
    if os.path.exists(MW):
        W = {r['ply_id']: r for r in csv.DictReader(open(MW, encoding='utf-8-sig'))}
        for m in mission:
            w = W.get(m.get('ply') or '')
            if not w: continue
            m['head'] = w['big_line']; m['short'] = w['short_line']; m['tag'] = w['label'] or m.get('tag')
            m['slides'] = [dict(z, w=w['big_line']) for z in m['slides']]

# Copy Review, sustainability_practice_cards_dec15_draft1.md (lines carried as written; Copy owns them)
PR = [
    ('single', 'Nothing single-use', 'Nothing single-use', 2010, "We don't hand out anything made to be thrown away. Bring nothing you'd need to.", []),
    ('water', 'Free water', 'Free water everywhere', 2009, 'Water is free, all weekend. Fill the steel cup at any station.', []),
    ('shade', 'Shade & sun', 'Shade & sun', 2022, 'Hot and sunny? Shade all day in the Woods, the Grove and the Windmill; Cherry Hill at 5, the Paddock at 6.', ['woods', 'grove', 'windmill', 'lucky', 'galaxy', 'cherryhill', 'paddock']),
    ('ride', 'Getting here', 'Getting here', 2006, 'Leave the car. Ride the shuttle or bike in.', []),
    ('power', 'Clean power', 'Clean power', 2006, 'Solar on the farm, cleaner fuel in the generators.', []),
    ('second', 'Second-life builds', 'Second-life builds', 2025, 'As much of what we build as possible goes on to a partner or a mission.', []),
]
practices = []
for pid, src, name, since, line, hoods in PR:
    S = slides(src, 'Sustainability · Since %d' % since, name, line, n=2)
    practices.append({'id': pid, 'n': name, 'tn': src, 'since': since, 'line': line, 'hoods': hoods, 'slides': S})

G = {'Mission': {'band': 'Mission', 'line': 'Every stage gets a second life.', 'rows': mission},
     'Sustainability': {'band': 'Sustainability', 'line': "Less trash, free water, shade and a ride in. What we've learned to do since 2006.", 'rows': practices}}
json.dump(G, open(os.path.join(HERE, 'guide_ms15.json'), 'w'), separators=(',', ':'))
print('mission', [(m['n'], len(m['slides'])) for m in mission])
print('practices', [(p['n'], len(p['slides'])) for p in practices])
