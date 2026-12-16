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

VN = {'woods': ['Woods', 'Woods Stage'], 'galaxy': ['Galaxy Barn'], 'lucky': ['Lucky Barn', 'Workshop Barn'], 'paddock': ['Paddock', 'Paddock Stage'], 'grove': ['Grove'],
      'cherryhill': ['Cherry Hill'], 'windmill': ['Windmill']}
pb_files = sorted(f for f in os.listdir(os.path.join(ROOT, 'i')) if f.startswith('pk-pb-'))
hoods = {}
def owns(B, b, n):
    """Dec 15: may this photo (place name that year n, '' if unknown) sit on build card b? Only one card that year: yes. Several (an
    earlier stage beside today's place, or two old stages): the photo's name that year must be the card's, and an unnamed photo goes
    to today's own card only."""
    same = [x for x in B if x['y'] == b['y']]
    if len(same) < 2: return True
    if not n: return not b.get('ln')
    return canon(n) == canon(b.get('pn') or '') or (not b.get('ln') and not b.get('pn'))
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
    # Dec 14 (pickathon_history-101): Pickathon History's build record per place-year wins over the older site fields: name (blank =
    # no title, the card reads "<Place> <year>"), designers, builders, the story (facts only; score 0 = no story on record)
    hf = sorted(f for f in os.listdir(B + 'stream/') if re.fullmatch(r'place_year_stories_%s_dec\d\d_draft\d+\.csv' % hid, f))
    if hf:
        # Dec 15 (journey_route.py): rows arrive routed to today's place. lane blank = this place in its own years (merges into that
        # year's card); lane set = an earlier stage that stood here (Treeline under Cherry Hill, Mt Hood and Starlight under the Paddock):
        # its own card, its name that year, its own stage's videos. pn = the place's name that year when it differs from today's.
        for q in csv.DictReader(open(B + 'stream/' + hf[-1], encoding='utf-8-sig')):
            y, ln = str(q['year']).strip(), (q.get('lane') or '').strip()
            k = y if not ln else y + '|' + ln
            r = years.setdefault(k, {'y': y, 'n': '', 'de': '', 'bu': '', 'sp': '', 'd': '', 'pt': ''})
            r['n'] = q['build_name'].strip()
            r['de'] = q['designers'].strip().replace('; ', ', ')
            r['bu'] = q['builders'].strip()
            r['d'] = q['build_story'].strip() if (q.get('score') or '0').strip() not in ('', '0') else ''
            r['ply'] = q['ply_id']
            pn = (q.get('place_that_year') or '').strip()
            if pn and canon(pn) != canon(h.get('n') or hid): r['pn'] = pn
            if ln: r['ln'] = ln
            if (q.get('vn') or '').strip(): r['vn'] = q['vn'].strip().split('|')
    # a today-place card with no History row in a year an earlier stage held (Paddock 2018 = Mt Hood and Starlight) was never a place
    for k in [k for k, r in years.items() if '|' not in k and not r.get('ply') and any(x.get('ln') and x['y'] == r['y'] for x in years.values())]:
        del years[k]
    for y, r in years.items():
        y = r['y']
        r['ph'] = []
        if not owns(years.values(), r, ''):   # two stages that year (Mt Hood and Starlight): unnamed place photos go to neither
            pass
        else:
            r['ph'] = ['i/' + f for f in pb_files if f.startswith('pk-pb-%s-%s-' % (hid, y))]
            if (h.get('hy') or {}).get(y): r['ph'].insert(0, h['hy'][y])
            r['ph'] += [p['i'] for p in ph if p['y'] == y and p['i'] not in r['ph']]
        vids = [v for v in d.get('videos') or [] if v.get('vn') in (r.get('vn') or VN.get(hid, [])) and str(v.get('y')) == y]
        r['mu'] = [{'u': ('https://www.youtube.com/watch?v=' + v['id']) if not v.get('vm') else 'https://vimeo.com/' + v['vm'] + ('/' + v['vh'] if v.get('vh') else ''),
                    'a': v.get('a') or '', 's': v.get('s') or '', 'y': y, 'th': v.get('th') or ''} for v in vids if v.get('f') != 1][:40]
    hoods[hid] = {'n': h.get('n') or hid, 't': h.get('t') or '', 'hook': h.get('hook') or '', 'ic': h.get('icw') or '', 'ph': ph[:12],
                  'builds': sorted(years.values(), key=lambda r: (r['y'], not r.get('ln'), r.get('ln') or ''), reverse=True)}

# ---- Dec 14 13:20 (Zale, corrections A and B): the window is a gallery of the place over the years, per lineup; tiles are experiences
# with a photo of that experience here. STAND-IN picks from Photo Catalog's tags and scores (work/design_lineup_watch/place_gallery_dec14/
# pick_place_gallery_v2.py, best photo per place, kind and year), until Design: Farm sends its own picks (design_lineup_watch-191).
GB = {'Art': 'art', 'Music': 'music', 'DJs': 'djs', 'Literary': 'literary', 'Family': 'family', 'Wellness': 'wellness', 'Comedy': 'comedy',
      'Food': 'food', 'Curation': 'curation'}
EYE_DROP = {'PHO-0012560',   # Woods Music 2019: an indoor portrait, not the Woods (told Photo Catalog)
            'PHO-0013148',   # Windmill Music 2022: a posed band portrait
            'PHO-0002270',   # Woods Art 2015: a performance, not the place
            'PHO-0022149'}   # Galaxy Music 2023: really Cherry Hill (photo_catalog-330, Dec 15)
gp = sorted(f for f in os.listdir(B + 'stream/') if re.fullmatch(r'place_gallery_picks_dec\d\d\.csv', f))
n_gal = 0
if gp:
    for r in csv.DictReader(open(B + 'stream/' + gp[-1], encoding='utf-8-sig')):
        h = hoods.get(r['place'])
        if not h or r['status'] != 'ok' or r['pho_id'] in EYE_DROP or not os.path.exists(os.path.join(ROOT, r['file'])): continue
        po = ''
        try:
            if r['crop_x'] and r['crop_y']: po = '%d%% %d%%' % (round(float(r['crop_x']) * (100 if float(r['crop_x']) <= 1 else 1)), round(float(r['crop_y']) * (100 if float(r['crop_y']) <= 1 else 1)))
        except ValueError: po = ''
        h.setdefault('gal', {}).setdefault(GB[r['bucket']], []).append({'i': r['file'], 'y': r['year'], 'n': r['place_name_that_year'], 'po': po})
        n_gal += 1
    for h in hoods.values():
        for L in (h.get('gal') or {}).values(): L.sort(key=lambda x: x['y'], reverse=True)
# Dec 14 (photo_catalog-306, -308): Photo Catalog's eye-picked photos per place and kind (best first) replace the stand-in picks for that
# place and kind; 'build' picks lead each build year's photos and become its cover
pp = sorted(f for f in os.listdir(B + 'stream/') if re.fullmatch(r'place_photo_picks_dec\d\d\.csv', f))
n_pp = 0
if pp:
    PK = {}
    for r in csv.DictReader(open(B + 'stream/' + pp[-1], encoding='utf-8-sig')):
        if r['status'] != 'ok' or r['pho_id'] in EYE_DROP or not os.path.exists(os.path.join(ROOT, r['file'])) or r['place'] not in hoods: continue
        PK.setdefault((r['place'], r['bucket']), []).append(r)
    for (hid, bk), L in PK.items():
        L.sort(key=lambda r: int(r['rank'] or 99))
        h = hoods[hid]
        po = lambda r: ('%d%% %d%%' % (round(float(r['crop_x']) * 100), round(float(r['crop_y']) * 100))) if r['crop_x'] and r['crop_y'] and float(r['crop_x']) <= 1 else ''
        if bk == 'build':
            byy = {}
            for r in L: byy.setdefault(r['year'], []).append(r['file'])
            nm = {r['file']: r.get('place_name_that_year') or '' for r in L}
            for b in h['builds']:
                mine = [f for f in byy.get(b['y'], []) if owns(h['builds'], b, nm.get(f, ''))]
                if mine:
                    b['ph'] = mine + [x for x in b['ph'] if x not in mine]
                    b['cover'] = mine[0]
            # Dec 15: the picks replace the Art gallery only for the years they cover (Lucky's picks stop at 2023; its 2024-26 builds stay)
            old = [x for x in (h.get('gal') or {}).get('art', []) if x['y'] not in byy]
            h.setdefault('gal', {})['art'] = sorted([{'i': L2[0], 'y': y, 'n': '', 'po': ''} for y, L2 in byy.items()] + old, key=lambda x: x['y'], reverse=True)
        else:
            h.setdefault('gal', {})[bk] = [{'i': r['file'], 'y': r['year'], 'n': r['place_name_that_year'], 'po': po(r)} for r in L]
        n_pp += len(L)
print('Photo Catalog picks: %d photos' % n_pp)
if True:
    for h in hoods.values():   # a build year with no build photo of its own shows the place's Art photo of that year
        for b in h['builds']:
            for x in (h.get('gal') or {}).get('art', []):
                if x['y'] == b['y'] and x['i'] not in b['ph'] and owns(h['builds'], b, x.get('n') or ''): b['ph'].append(x['i'])

# ---- Dec 14 13:20 (Zale, correction C): every subject with a set on a stage gets the same liner notes as the Lineup page. Acts whose notes
# the lineup build does not write (DJs, wellness, curation meals, readings, some family programs) get a page here, in the same markup.
def slug(s): return re.sub(r'[^a-z0-9]', '', str(s or '').lower())
import html as _h, unicodedata
def fold(x): return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', str(x)).encode('ascii', 'ignore').decode().lower())
IX = json.load(open(os.path.join(ROOT, 'lx/index.json'), encoding='utf-8'))
MINE = set(IX.get('pv') or [])   # pages this script wrote on an earlier run (port.py rewrites the index each full build)
def has(n):
    s = slug(n)
    if s in MINE: return False
    if s in IX['names']: return True
    f = fold(n)
    if f in IX['fold']: return True
    f = f[3:] if f.startswith('the') else f
    return f in IX['names'] or f in IX['fold']
ST = {s['id']: s for s in d['stages']}
DY = {x['id']: x for x in d['days']}
def t12(t):
    h, m = int(t[:2]), t[3:5]
    return '%d%s %s' % (h % 12 or 12, (':' + m) if m != '00' else '', 'am' if h < 12 else 'pm')
def fday(s):
    dt = s['s'][:10]
    if int(s['s'][11:13]) < 6:
        ids = [x['id'] for x in d['days']]
        if dt in ids and ids.index(dt) > 0: dt = ids[ids.index(dt) - 1]
    return dt
LUW = {'music': 'Music', 'djs': 'DJs', 'literary': 'Literary', 'wellness': 'Wellness', 'family': 'Family', 'comedy': 'Comedy', 'curation': 'Curation', 'craft': 'Craft', 'food': 'Food'}
E_ = _h.escape
SH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>'
_SV = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>'
SVG = {'Spotify': _SV % '<circle cx="12" cy="12" r="9"/><path d="M7.5 9.5c3-1 6.5-.7 9 .8M8 12.6c2.5-.7 5.3-.4 7.4.8M8.6 15.5c2-.5 4-.3 5.7.6"/>',
       'Website': _SV % '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
       'Instagram': _SV % '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
       'Bandcamp': _SV % '<path d="M3 17L8.5 7H21l-5.5 10z"/>',
       'Facebook': _SV % '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a0 0 0 0 1 0 0z"/>',
       'SoundCloud': _SV % '<path d="M3 15v2M6 12v5M9 10v7M12 8v9h7a3 3 0 0 0 0-6 5 5 0 0 0-7-3"/>'}
PVCSS = ('<style>.pv-ol{margin:14px 0 0;font:700 14px/1.35 var(--sans,inherit);letter-spacing:.06em;text-transform:uppercase;color:#F2CF62}'
         '.pv-bio{margin:10px 0 0;font:500 16px/1.5 var(--sans,inherit);color:#E8E2D5}</style>')
# Dec 15 22:14 (Zale): every subject gets the same frame as a music act (name · lineup, its one line, the year badge, When and where with a
# place's repeated sets on one row, links, story); the year badge is the one the lineup build already uses for that year
BADGE = {}
for _f in sorted(os.listdir(os.path.join(ROOT, 'lx/a')))[:400]:
    try: _t = open(os.path.join(ROOT, 'lx/a', _f), encoding='utf-8').read()
    except Exception: continue
    for _m in re.finditer(r'<span class="ap2f-b[^"]*"><img src="([^"]+)" alt=""><small>(\d{4})</small>', _t): BADGE.setdefault(_m.group(2), _m.group(1))
    if str(d.get('year')) in BADGE: break
DORD = {'Wed': 0, 'Thu': 1, 'Fri': 2, 'Sat': 3, 'Sun': 4}
def ww_rows(SS):
    """one row per place; a place's same times on several days read 'Every day · 8 am & 8 pm' or 'Thu–Sat · 9 am'"""
    by = {}
    for s in sorted(SS, key=lambda x: x['s']):
        st = ST.get(s['st']) or {}
        dy = DY.get(fday(s)) or {}
        by.setdefault(s['st'], []).append((dy.get('n', '')[:3], dy, s, st))
    out = []
    for sid, rs in by.items():
        days = []
        for d3, dy, s, st in rs:
            if not days or days[-1][0] != d3: days.append([d3, dy, s, []])
            t = t12(s['s'][11:16])
            if t not in days[-1][3]: days[-1][3].append(t)
        groups = []
        for dd in days:
            if groups and groups[-1][1] == dd[3]: groups[-1][0].append(dd)
            else: groups.append([[dd], dd[3]])
        if len(groups) > 1 and all(g[1] == groups[0][1] for g in groups): groups = [[[dd for g in groups for dd in g[0]], groups[0][1]]]
        for ds, tms in groups:
            d3s = [dd[0] for dd in ds]; idx = [DORD.get(x, 9) for x in d3s]
            dl = 'Every day' if d3s == ['Thu', 'Fri', 'Sat', 'Sun'] else ('%s&ndash;%s' % (d3s[0], d3s[-1]) if len(d3s) >= 3 and idx == list(range(idx[0], idx[0] + len(idx))) else ', '.join(d3s))
            tl = ' &amp; '.join(tms) if len(tms) <= 3 else '%d times a day' % len(tms)
            d0, dy0, s0, st0 = ds[0][0], ds[0][1], ds[0][2], rs[0][3]
            hh = d['hoods'].get(st0.get('h') or '') or {}
            grp = len(d3s) > 1 or len(tms) > 1
            lab = ('<b>%s</b><span>%s</span>' % (dl, tl)) if grp else '%s %s' % (E_(dy0.get('n', '')), tms[0])
            out.append((DORD.get(d0, 9), s0['s'], ('<a class="ap2-pr%s" href="#" data-sday="%s" data-sstart="%s" data-sstage="%s"><span class="ap2-pt">%s</span>%s'
                '<span class="ap2-pw"><b>%s</b><small>See the %s schedule</small></span></a>') % (' grp' if grp else '', E_(dy0.get('n', '')), s0['s'][11:16], E_(st0.get('n', '')), lab,
                ('<img class="ap2-pe" src="%s" alt="">' % E_(hh['icw'])) if hh.get('icw') else '', E_(hh.get('n') or st0.get('n', '')), E_((dy0.get('f') or '').split(',')[0]))))
    out.sort()
    return ''.join(x[2] for x in out)
by_act = {}
for s in d['sets']:
    by_act.setdefault(s['a'], []).append(s)
n_ln = 0
os.makedirs(os.path.join(ROOT, 'lx/a'), exist_ok=True)
for ak, SS in by_act.items():
    a = d['artists'].get(ak) or {}
    n = a.get('n') or ''
    if not n or has(n): continue
    sl = slug(n)
    if not sl: continue
    yr = str(d.get('year'))
    rows = ww_rows(SS)
    bf = a.get('bf') or ([a['b']] if a.get('b') else [])
    bio = ''.join('<p class="pv-bio">%s</p>' % E_(t) for t in bf[:3] if t and not re.match(r'^\S+\.(com|info|org)|Instagram|Facebook', t))
    ol = ('<p class="pv-ol">%s</p>' % E_(a['ol'])) if a.get('ol') else ''
    lk = ''
    for u in (a.get('x') or [])[:4]:
        w = 'Instagram' if 'instagram' in u else 'Facebook' if 'facebook' in u else 'Bandcamp' if 'bandcamp' in u else 'Spotify' if 'spotify' in u else 'SoundCloud' if 'soundcloud' in u else 'Website'
        lk += '<a class="ap2-sc" href="%s" target="_blank" rel="noopener" title="%s" aria-label="%s on %s">%s<span>%s</span></a>' % (E_(u), w, E_(n), w, SVG.get(w, SVG['Website']), w)
    lu = LUW.get(SS[0]['l'], '')
    hook = (a.get('ol') or '').strip()
    soc = ''.join(re.sub(r'<span>.*?</span>', '', x) for x in re.findall(r'<a class="ap2-sc".*?</a>', lk))
    bimg = BADGE.get(yr)
    badge = '<span class="ap2f-b one">%s<small>%s</small></span>' % (('<img src="%s" alt="">' % bimg) if bimg else '<i></i>', yr)
    page = ('<main id="a-%s" class="screen" style="--paper:#FFFEF2;--ink:#253143;--ink2:#B25E0A;--acc:#BACD32;--mat:#CD6C0C">'
            '<section class="ap2 ap2f"><div class="ap2-top">'
            '<p class="ap2f-k">%s%s</p>%s'
            '<div class="ap2f-one"><span class="ap2f-bb"></span>%s<span class="ap2f-ba"></span></div>'
            '<div class="ap2-pls"><h3 class="ap2-plk">When and where &middot; Pickathon %s</h3>%s</div>'
            '%s%s</div></section></main>') % (
        sl, E_(n), (' &middot; ' + E_(lu)) if lu else '',
        ('<h2 class="ap2f-hook%s">%s</h2>' % (' long' if len(hook.split()) > 6 else '', E_(hook))) if hook else '',
        badge, yr, rows,
        ('<div class="ap2f-act"><span class="ap2f-soc">%s</span></div>' % soc) if soc else '',
        ('<div class="ap2f-story">%s</div>' % bio.replace('<p class="pv-bio">', '<p>')) if bio else '')
    open(os.path.join(ROOT, 'lx/a/' + sl + '.html'), 'w', encoding='utf-8').write(page)
    IX['names'][sl] = n
    IX['fold'].setdefault(fold(n), sl)
    MINE.add(sl)
    n_ln += 1
IX['pv'] = sorted(MINE)
json.dump(IX, open(os.path.join(ROOT, 'lx/index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('liner notes written for %d subjects the lineup build has no page for; %d gallery photos' % (n_ln, n_gal))

out = {'promo': promo, 'hoods': hoods}
json.dump(out, open(os.path.join(ROOT, 'lx/place27.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('place27.json: %d promos, %d places, Woods builds %s' % (len(promo), len(hoods), [b['y'] for b in hoods.get('woods', {}).get('builds', [])]))
