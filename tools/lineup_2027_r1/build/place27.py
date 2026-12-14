#!/usr/bin/env python3
"""Place view data (Design: Lineup and Watch, Dec 14 2026; Zale's journey spec, photo-catalog/design_specs/journey_view_dec14_draft1.md).

Writes lx/place27.json, read at runtime by src/blocks/pages/player/0731-place-view.js. The schedule itself (sets, artists, stages, days)
comes live from the site data; this file only adds what the site data does not carry in one place:
  promo   canon act name -> YouTube URL of its 2027 promo video (Lineup's promo27_media file, newest), so a place's schedule knows what plays
  hoods   per place: the photos for the window, and one record per build year for the Art tab (data.json hoods.<id>.pb / by / hy,
          plus the build photos i/pk-pb-<place>-<year>-N.jpg), and that year's Pickathon videos at the place (videos.vn)
Run from the repo root:  python3 tools/lineup_2027_r1/build/place27.py   (part of the build chain, before site_src build)
"""
import csv, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
B = os.path.join(ROOT, 'tools/lineup_2027_r1/build/')
canon = lambda s: re.sub(r'[^a-z0-9]', '', str(s or '').lower().replace('’', "'"))
d = json.load(open(os.path.join(ROOT, 'data.json'), encoding='utf-8'))

promo = {}
pf = sorted(f for f in os.listdir(B + 'stream/') if re.fullmatch(r'promo27_media_dec\d\d\.csv', f))
if pf:
    for r in csv.DictReader(open(B + 'stream/' + pf[-1], encoding='utf-8-sig')):
        if r['youtube_id'].strip():
            promo[canon(r['subject'])] = 'https://www.youtube.com/watch?v=' + r['youtube_id'].strip()
for k, a in d['artists'].items():   # the site's own promo videos fill the rest
    v = a.get('v') or []
    if v and canon(a['n']) not in promo:
        promo[canon(a['n'])] = 'https://www.youtube.com/watch?v=' + v[0]

VN = {'woods': ['Woods', 'Woods Stage'], 'galaxy': ['Galaxy Barn'], 'lucky': ['Lucky Barn'], 'paddock': ['Paddock'], 'grove': ['Grove'],
      'cherryhill': ['Cherry Hill'], 'windmill': ['Windmill']}
pb_files = sorted(f for f in os.listdir(os.path.join(ROOT, 'i')) if f.startswith('pk-pb-'))
hoods = {}
for hid, h in d['hoods'].items():
    ph = []
    for x in (h.get('hr') or []) + (h.get('g') or []):
        if x.get('i') and x['i'] not in [p['i'] for p in ph]:
            ph.append({'i': x['i'], 'y': str(x.get('y') or '')})
    years = {}
    for p in h.get('pb') or []:
        years[str(p['y'])] = {'y': str(p['y']), 'n': p.get('b') or '', 'de': p.get('de') or '', 'bu': p.get('bu') or '', 'sp': p.get('sp') or '',
                              'd': p.get('d') or '', 'pt': p.get('pt') or ''}
    for y, b in (h.get('by') or {}).items():
        r = years.setdefault(str(y), {'y': str(y), 'n': '', 'de': '', 'bu': '', 'sp': '', 'd': '', 'pt': ''})
        if b.get('t') and not r['n']: r['n'] = b['t']
        if b.get('d') and not r['d']: r['d'] = ' '.join(b['d'])
        if str(y) == str(d.get('year')) and not (r['de'] or r['bu']) and (h.get('de') or h.get('bu')):
            r['de'], r['bu'] = h.get('de') or '', h.get('bu') or ''
        if not r['pt'] and h.get('nx'): r['pt'] = h['nx']
    hp = (d.get('hoodProg') or {}).get(hid) or {}
    for k, acts in hp.get('kinds') or []:   # a year the place ran with no build record still gets its card (no credits line)
        for n, ys, _ in acts:
            for y in ys:
                years.setdefault(str(y), {'y': str(y), 'n': '', 'de': '', 'bu': '', 'sp': '', 'd': '', 'pt': ''})
    for y, r in years.items():
        r['ph'] = ['i/' + f for f in pb_files if f.startswith('pk-pb-%s-%s-' % (hid, y))]
        if (h.get('hy') or {}).get(y): r['ph'].insert(0, h['hy'][y])
        r['ph'] += [p['i'] for p in ph if p['y'] == y and p['i'] not in r['ph']]
        vids = [v for v in d.get('videos') or [] if v.get('vn') in VN.get(hid, []) and str(v.get('y')) == y]
        r['mu'] = [{'u': ('https://www.youtube.com/watch?v=' + v['id']) if not v.get('vm') else 'https://vimeo.com/' + v['vm'] + ('/' + v['vh'] if v.get('vh') else ''),
                    'a': v.get('a') or '', 's': v.get('s') or '', 'y': y, 'th': v.get('th') or ''} for v in vids if v.get('f') != 1][:40]
    hoods[hid] = {'n': h.get('n') or hid, 't': h.get('t') or '', 'hook': h.get('hook') or '', 'ic': h.get('icw') or '', 'ph': ph[:12],
                  'builds': sorted(years.values(), key=lambda r: r['y'], reverse=True)}
out = {'promo': promo, 'hoods': hoods}
json.dump(out, open(os.path.join(ROOT, 'lx/place27.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('place27.json: %d promos, %d places, Woods builds %s' % (len(promo), len(hoods), [b['y'] for b in hoods.get('woods', {}).get('builds', [])]))
