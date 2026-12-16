"""Liner notes for subjects that aren't bands (Wellness, Family, Comedy, Literary, DJs, programs): one frame, shared by build.py and
place27.py. design_studio-319 (Zale's phone shot, Dec 15 22:15):
  1. "NAME · LINEUP" and a hook (Copy's hero_short; else the kind and place in plain words; never blank)
  2. When and where, grouped (one row per place-and-time pattern, at most three, then "See all times")
  3. About: three lines, then More
  4. Years: a strip with two or more visits; one visit is a single line ("First year at Pickathon: 2026")
  5. Timeline only with two or more dated beats; never an empty one
Copy Review's rows (stream/nonmusic_shelf_*.csv) join on the ART through the shared name lookup; the name is only the fallback.
"""
import csv, glob, html, os, re

HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
E = lambda s: html.escape(str(s or ''), quote=True)
def nk(s): return re.sub(r'[^a-z0-9]', '', str(s or '').lower())

_NM, _NMN, _LK = {}, {}, {}
def _load():
    if _NM or _NMN: return
    for f in sorted(glob.glob(HERE + 'stream/nonmusic_shelf_*.csv')):
        for r in csv.DictReader(open(f, encoding='utf-8-sig')):
            if not (r.get('hero_short') or r.get('about')): continue
            a = (r.get('art_id') or '').strip()
            if a: _NM[a] = r
            if r.get('subject'): _NMN[nk(r['subject'])] = r
    lk = HERE + 'stream/ART_NAME_LOOKUP_v1.csv'
    if os.path.exists(lk):
        for r in csv.DictReader(open(lk, encoding='utf-8-sig')):
            if (r.get('ambiguous') or '').strip() or not r.get('art_id'): continue
            for k in {nk(r.get('name_as_written')), nk(r.get('key'))}:
                if k: _LK.setdefault(k, r['art_id'].strip())

def copy_row(name, slug=''):
    _load()
    for k in (nk(name), nk(slug), nk(re.sub('^the', '', nk(slug)))):
        a = _LK.get(k)
        if a and a in _NM: return _NM[a]
    return _NMN.get(nk(name))

DORD = {'Wed': 0, 'Thu': 1, 'Fri': 2, 'Sat': 3, 'Sun': 4}
FEST = ['Thu', 'Fri', 'Sat', 'Sun']

def group_rows(sets):
    """sets: dicts {d3, day, start, t, stage, place, icon_html, sec, dayfull}. One row per place-and-time pattern:
    the same times on consecutive days merge ('Every day, Thu-Sun' / 'Thu-Sat'), a one-off slot stays one row."""
    by = {}
    for s in sorted(sets, key=lambda x: (DORD.get(x['d3'], 9), x['start'])):
        by.setdefault(s['stage'], []).append(s)
    out = []
    for stg, rs in by.items():
        days = []
        for s in rs:
            if not days or days[-1][0] != s['d3']: days.append([s['d3'], s, []])
            if s['t'] and s['t'] not in days[-1][2]: days[-1][2].append(s['t'])
        groups = []
        for dd in days:   # runs of consecutive days with the same times
            if groups and groups[-1][1] == dd[2] and DORD.get(dd[0], 9) == DORD.get(groups[-1][0][-1][0], 9) + 1: groups[-1][0].append(dd)
            else: groups.append([[dd], dd[2]])
        for ds, tms in groups:
            d3s = [dd[0] for dd in ds]
            s0 = ds[0][1]
            if d3s == FEST: dl = 'Every day, Thu&ndash;Sun'
            elif len(d3s) >= 2: dl = '%s&ndash;%s' % (d3s[0], d3s[-1])
            else: dl = E(s0['day'])
            tl = ' and '.join(E(t) for t in tms) if len(tms) <= 3 else '%d times a day' % len(tms)
            out.append((DORD.get(s0['d3'], 9), s0['start'], len(d3s) > 1 or len(tms) > 1,
                        ('<a class="ap2-pr ap2n-pr%s" href="#" data-sday="%s" data-sstart="%s" data-sstage="%s">'
                         '<span class="ap2-pt"><b>%s</b><span>%s</span></span>%s<span class="ap2-pw"><b>%s</b><small>See the %s schedule</small></span></a>') % (
                            ' sec' if s0.get('sec') else '', E(s0['day']), E(s0['start']), E(stg), dl, tl, s0.get('icon_html') or '',
                            E(s0['place']), E(s0.get('dayfull') or s0['day']))))
    out.sort(key=lambda x: (x[0], x[1]))
    return [x[3] for x in out]

def when_where(rows, year, label=None):
    if not rows: return ''
    head = label or 'When and where &middot; Pickathon %s' % E(year)
    if len(rows) <= 3: body = ''.join(rows)
    else: body = ''.join(rows[:3]) + '<div class="ap2n-rest" hidden>%s</div><button class="ap2n-more" type="button" data-more="times">See all times</button>' % ''.join(rows[3:])
    return '<div class="ap2-pls ap2n-pls"><h3 class="ap2-plk">%s</h3>%s</div>' % (head, body)

def years_html(yrs, badge):
    """two or more visits: the badge strip; one visit: one plain line"""
    if len(yrs) >= 2:
        return '<div class="ap2f-strip" style="--n:%d">%s</div>' % (len(yrs), ''.join(badge(y) for y in yrs))
    if yrs: return '<p class="ap2n-yr">First year at Pickathon: <b>%s</b></p>' % E(yrs[0]) if yrs[0] >= '2026' else '<p class="ap2n-yr">At Pickathon: <b>%s</b></p>' % E(yrs[0])
    return ''

def beats_html(beats):
    bt = []
    for b in re.split(r'\s*;\s*', beats or ''):
        if '|' in b:
            d, t = b.split('|', 1)
            if d.strip() and t.strip(): bt.append((d.strip(), t.strip()))
    if len(bt) < 2: return ''
    return '<p class="ap2-kick">Along the way</p><ol class="ap2n-tl">%s</ol>' % ''.join('<li><span>%s</span><p>%s</p></li>' % (E(d), E(t)) for d, t in bt)

def about_html(text):
    text = (text or '').strip()
    if not text: return ''
    ps = [p for p in re.split(r'\n+', text) if p.strip()]
    return ('<div class="ap2n-ab"><div class="ap2n-abt">%s</div><button class="ap2n-more" type="button" data-more="about">More</button></div>'
            % ''.join('<p>%s</p>' % E(p) for p in ps))

def hook_fallback(lu, places):
    w = {'Wellness': 'Wellness', 'Family': 'Family program', 'Comedy': 'Stand-up comedy', 'Literary': 'Readings and talks', 'DJs': 'DJ sets',
         'Craft': 'Hands-on craft', 'Food': 'Food and drink', 'Curation': 'A chef and artist dinner'}.get(lu, lu or 'At Pickathon')
    pl = [p for p in places if p]
    return ('%s at %s' % (w, pl[0])) if pl else w

def top(name, lu, hook, about, yrs, rows, year, soc, beats, badge, places=()):
    t = '<p class="ap2f-k">%s%s</p>' % (E(name), (' &middot; ' + E(lu)) if lu else '')
    h = (hook or '').strip() or hook_fallback(lu, list(places))
    t += '<h2 class="ap2f-hook%s">%s</h2>' % (' long' if len(h.split()) > 6 else '', E(h))
    t += when_where(rows, year)
    t += about_html(about)
    t += years_html(yrs, badge)
    if soc: t += '<div class="ap2f-act"><span class="ap2f-soc">%s</span></div>' % soc
    return t, beats_html(beats)

CSS = ('.ap2n-pr .ap2-pt{display:flex;flex-direction:column;gap:2px;flex-basis:132px}.ap2n-pr .ap2-pt b{font:inherit;color:#F2EDE3}'
       '.ap2n-pr .ap2-pt span{font:600 12.5px/1.25 var(--sans,system-ui);color:#B9B3A6}'
       '.ap2n-rest[hidden]{display:none}.ap2n-pls.open .ap2n-rest{display:block}.ap2n-pls.open>.ap2n-more{display:none}'
       '.ap2n-more{margin:8px 0 0;padding:6px 0;border:0;background:none;color:#F2CF62;font:700 14px/1.2 var(--sans,system-ui);cursor:pointer}'
       '.ap2n-ab{margin:18px 0 0}.ap2n-abt{font:500 16px/1.5 var(--sans,system-ui);color:#E8E2D5;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}'
       '.ap2n-abt p{margin:0 0 10px}.ap2n-ab.open .ap2n-abt{display:block;-webkit-line-clamp:unset}.ap2n-ab.open .ap2n-more{display:none}'
       '.ap2n-ab.short .ap2n-more{display:none}'
       '.ap2n-yr{margin:16px 0 0;font:600 14px/1.3 var(--sans,system-ui);color:#C9C2B5}.ap2n-yr b{color:#F2EDE3}'
       '.ap2n-tl{list-style:none;margin:8px 0 0;padding:0 0 0 18px;border-left:2px solid #4f8a4a}'
       '.ap2n-tl li{margin:0 0 14px}.ap2n-tl span{display:block;font:800 12px/1.2 var(--sans,system-ui);letter-spacing:.08em;text-transform:uppercase;color:#F2CF62}'
       '.ap2n-tl p{margin:3px 0 0;font:500 15px/1.4 var(--sans,system-ui);color:#E8E2D5}')
