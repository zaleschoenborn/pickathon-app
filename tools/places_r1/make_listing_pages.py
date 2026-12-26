#!/usr/bin/env python3
"""Page files (lx/a/farm-*.html) for Farm listings and builds that have no act page from Lineup & Watch,
so the shared player shows their words. Source: data.json bios, drink_bios_dec03, kinds_2026 slots, build_cards wall labels and credits.
Writes only its own farm-* files and tools/places_r1/listing_pages.json (name -> slug). Run before build.py. Dec 22 2026, Design: The Farm."""
import json, re, html, glob, os, unicodedata
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); T = R + '/tools/places_r1/'
J = lambda p: json.load(open(p, encoding='utf-8'))
D = J(R + '/data.json'); A = D['artists']; K = J(T + 'kinds_2026.json'); BC = J(T + 'build_cards.json'); DB = J(T + 'drink_bios_dec03.json'); LB = J(T + 'listing_bios_dec23.json')   # Lineup -406, by ART
sl = lambda s: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode())
e = lambda s: html.escape(str(s or ''), quote=True)
for f in glob.glob(R + '/lx/a/farm-*.html'): os.remove(f)
have = set(J(R + '/lx/index.json')['names'])   # every artist page Lineup & Watch makes; the pages themselves are bundled in lx/artists
HN = {k: v.get('n', k) for k, v in D['hoods'].items()} if isinstance(D['hoods'], dict) else {h['id']: h['n'] for h in D['hoods']}
PT = {'cherryhill': 'cherry_hill', 'lushcamp': 'lush_camp', 'wildcamp': 'wild_camp', 'southcamp': 'south_camp', 'quailtrail': 'quail_trail', 'welcomelot': 'welcome_lot', 'willowcamp': 'willow_camp'}
CSS = '<style>.pv-ol{margin:14px 0 0;font:700 14px/1.35 var(--sans,inherit);letter-spacing:.06em;text-transform:uppercase;color:#F2CF62}.pv-bio{margin:10px 0 0;font:500 16px/1.5 var(--sans,inherit);color:#E8E2D5}</style>'
WEB = '<a class="ap2-sc" href="%s" target="_blank" rel="noopener" title="Website" aria-label="%s on Website"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg><span>Website</span></a>'
def page(slug, name, kick, ol, paras, when=(), web=''):
    pr = ''.join('<a class="ap2-pr" href="#"><span class="ap2-pt">%s</span>%s<span class="ap2-pw"><b>%s</b></span></a>' % (e(t), '<img class="ap2-pe" src="%s" alt="">' % ic if ic else '', e(p)) for t, p, ic in when)
    top = (WEB % (e(web), e(name)) if web else '')
    h = '<main id="a-%s" class="screen" style="--paper:#FFFEF2;--ink:#253143;--ink2:#B25E0A;--acc:#BACD32;--mat:#CD6C0C"><section class="ap2"><div class="ap2-top"><div class="ap2-soc">%s</div>%s</div><p class="ap2-kick">%s</p>%s%s</section></main>%s' % (
        slug, top, '<div class="ap2-pls"><h3 class="ap2-plk">When and where &middot; Pickathon 2026</h3>%s</div>' % pr if pr else '', e(kick), '<p class="pv-ol">%s</p>' % e(ol) if ol else '', ''.join('<p class="pv-bio">%s</p>' % e(p) for p in paras if p), CSS)
    open(R + '/lx/a/' + slug + '.html', 'w', encoding='utf-8').write(h)
def icon(h):
    p = 'nb-logos/pt-icon-%s.png' % PT.get(h, h); return p if os.path.exists(R + '/' + p) else ''
H = {v.lower(): k for k, v in HN.items()}
def hood(w): return H.get(w.strip().lower().replace('the refuge', 'refuge'), H.get(w.strip().lower(), ''))
def t12(t): q, m = int(t[:2]), t[3:5]; return '%d%s %s' % (q % 12 or 12, ':' + m if m != '00' else '', 'am' if q < 12 else 'pm')
M = {}; thin = []
for r in K:
    if r['l'] not in ('Food', 'Craft', 'Drinks') or sl(r['n']) in have or r['n'] in M: continue
    a = A.get(r.get('a') or '') or {}; b = DB.get(r['n']) or {}; s = 'farm-' + sl(r['n'])
    paras = a.get('bf') or ([a['b']] if a.get('b') else [b['b']] if b.get('b') else LB.get(r.get('art')) or [])
    rows = [x for x in K if x['n'] == r['n'] and x['l'] == r['l']]; when = []
    for x in rows:
        for z in x.get('sl') or []:
            when.append((z['d'] + ' ' + t12(z['s']), z['w'], icon(hood(z['w']))))
            if z.get('t') and not paras: paras = [z['t'] + '.']
        if not x.get('sl'):
            for w in x['h'].split('|'):
                if hood(w): when.append(('All weekend', HN[hood(w)], icon(hood(w))))
    if not a.get('bf') and not a.get('b') and not b.get('b') and r.get('art') not in LB: thin.append(r['n'])
    web = (a.get('x') or [''])[0] or b.get('w') or ''
    page(s, r['n'], r['l'], a.get('ol') or ', '.join((r.get('st') or [])[:2]) or r.get('k'), paras, list(dict.fromkeys(when)), web if web.startswith('http') else '')
    M[r['n']] = s
for r in J(T + 'ms_guides.json')['rows']:
    s = 'farm-ms-' + sl(r['app'] + r['n']); M[r['app']] = s; dot = lambda t: t + ('' if t[-1:] in '.!?' else '.') if t else ''
    page(s, r['n'], r['l'], r.get('k'), [' '.join(x for x in (dot(r.get('d') or ''), dot(r.get('m') or '')) if x)], (), r.get('src') if r['l'] == 'Sustainability' and str(r.get('src')).startswith('http') else '')
B = {}
for k, v in BC.items():
    if not isinstance(v, dict) or not isinstance(v.get('years'), list): continue
    for y in v['years']:
        wl = (v.get('wl') or {}).get(y[0]) or []; cs = ((v.get('csl') or {}).get(y[0]) or [[]])[0]; cr = (v.get('ycr') or {}).get(y[0]) or ''
        s = 'farm-build-%s-%s' % (k, y[0]); desc = (wl[1] if len(wl) > 1 else '') or (cs[1] if len(cs) > 1 else '')
        if not desc and not cr: thin.append('build %s %s' % (k, y[0])); continue
        page(s, (wl[0] if wl else y[1]) or HN.get(k, k), 'Art', '%s · %s' % (HN.get(k, k), y[0]), [' '.join(x for x in (desc, cr + ('.' if cr and cr[-1] != '.' else '')) if x)]); B[k + '-' + y[0]] = s
json.dump({'n': M, 'b': B}, open(T + 'listing_pages.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(M), 'listings,', len(B), 'builds; no story held:', thin)
