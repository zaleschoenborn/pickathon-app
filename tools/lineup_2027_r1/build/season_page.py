POSTER_ORDER_YEARS = set()   # summers whose real printed poster order we hold (none yet)
# Dec 11 (Zale, 14:56-16:18 "Let's build it for both"): a past summer is a season you can play.
# Spec: photo-catalog/design_specs/year_season_format_dec11_draft1.md. exec'd by build.py after year_page() (shares its globals).
_SVN = {}
for _v in d.get('videos', []):
    _vid = _v.get('vm') or (_v.get('id') or '')
    if _vid: _SVN[str(_vid)] = (_v.get('vn') or '').strip()
# Dec 21 (design_studio-988, Zale 11:11): the lead's face on every hero photo, placed by eye by Design Studio
# (work/design_studio/night_dec21/hero_faces_dec21.json, copied here as hero_faces_live.json). The page reads data-fc and slides the
# photo so the face sits left of the names (app.js heroFace); this replaces Design Studio's override in 0014.
import json as _json_f, os as _os_f, re as _re_f

# Cover hooks: one line per featured act-year, keyed art_id + year. The words are Copy's (copy_review-603): a verbatim
# copy of their live file sits in masters/ (newest cover_hooks_*.csv). Rows without one get no data-hook.
import csv as _csv_h, glob as _glob_h
_HOOK = {}
for _f in sorted(_glob_h.glob(_os_f.path.join(_os_f.path.dirname(_os_f.path.abspath(__file__)), 'masters', 'cover_hooks_*.csv')))[-1:]:
    for _r in _csv_h.DictReader(open(_f, encoding='utf-8-sig')):
        if (_r.get('text') or '').strip(): _HOOK[(_r['art_id'], _r['year'])] = _r['text'].strip()
try: _FACE = _json_f.load(open(_os_f.path.join(_os_f.path.dirname(_os_f.path.abspath(__file__)), 'hero_faces_live.json'), encoding='utf-8'))
except Exception: _FACE = {}
try: _FACE.update(_json_f.load(open(_os_f.path.join(_os_f.path.dirname(_os_f.path.abspath(__file__)), 'hero_faces_extra.json'), encoding='utf-8')))   # my own points for swapped photos
except Exception: pass
def _face_attr(src):
    m = _re_f.search(r'([0-9a-f]{12})\.jpg', src or '')
    fp = _FACE.get(m.group(1)) if m else None
    return ' data-fc="%s,%s"' % (fp[0], fp[1]) if fp else ''

def _series(u):
    m = _re.search(r'(?:v=|youtu\.be/|embed/)([A-Za-z0-9_-]{11})', u or '') or _re.search(r'vimeo\.com/(?:video/)?(\d+)', u or '')
    return _SVN.get(m.group(1), '') if m else ''
def _sudoku(items):
    """Zale Dec 11 15:02: strong start, big/middle/small woven through; never the same genre or series twice in a row (look back two)."""
    items = sorted(items, key=lambda x: -(x['m'] or 0)); n = len(items)
    if n < 4: return items
    T = {'A': items[:max(1, n // 4)], 'B': items[n // 4:n * 5 // 8], 'C': items[n * 5 // 8:]}
    pat = ['A', 'A', 'B', 'A'] + ['C', 'B', 'A', 'C', 'B'] * (n // 5 + 2)
    out = []
    def ok(x, look): return all(x['g'] != y['g'] and (not x['s'] or x['s'] != y['s']) for y in out[-look:])
    for t in pat:
        if not any(T.values()): break
        pool = T[t] or next(v for v in T.values() if v)
        pick = next((x for x in pool if ok(x, 2)), None) or next((x for x in pool if ok(x, 1)), None) or pool[0]
        pool.remove(pick); out.append(pick)
    return out
# Dec 12 (Zale picked "top of the year page"): Copy Review's year read more (copy_review-34), newest year_read_mores_decDD_draftN.csv.
# The card one-liner leads, the read more follows, between the opening and the lineup. Years without a row show nothing.
_YRM = {}
try:
    _sd = ROOT + 'stream/'
    _fs = sorted((f for f in os.listdir(_sd) if _re.fullmatch(r'year_read_mores_dec\d\d_draft\d+\.csv', f)), key=lambda f: [int(x) for x in _re.findall(r'\d+', f)])
    if _fs:
        for _r in csv.DictReader(open(_sd + _fs[-1], encoding='utf-8-sig')):
            if (_r.get('read_more') or '').strip(): _YRM[_r['year'].strip()] = ((_r.get('one_liner') or '').strip(), _r['read_more'].strip())
except Exception as _e: print('year read mores', _e)
_YHK = {}
try:
    _fs = sorted((f for f in os.listdir(ROOT + 'stream/') if _re.fullmatch(r'watch_year_hooks_dec\d\d_draft\d+\.csv', f)), key=lambda f: [int(x) for x in _re.findall(r'\d+', f)])
    if _fs:
        for _r in csv.DictReader(open(ROOT + 'stream/' + _fs[-1], encoding='utf-8-sig')):
            if _r['show'].strip() == 'Summers' and (_r.get('hook') or '').strip(): _YHK[_r['season'].strip()] = _r['hook'].strip()
except Exception as _e: print('year hooks', _e)
_SS_NOW = '<div class="ss-now" aria-live="polite"><small></small><strong></strong><p></p></div>'
_SS_RING = '<svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg>'
# Dec 15 (Zale, Dec 14: Lineup's seven music styles, every year): the style words come only from Lineup's file
# (stream/style_picker_by_act_year_v<N>.csv, newest), matched by year and the act's exact name; never folded from genre tags here.
STY7 = ['Country & Americana', 'Rock, punk & psych', 'Pop & electronic', 'Folk & songwriters', 'Jazz & global', 'Soul, blues & hip-hop', 'Bluegrass & string band']
_STY = {}
try:
    import csv as _csv, glob as _glob, re as _re2
    _sf = sorted(_glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stream', 'style_picker_by_act_year_v*.csv')), key=lambda f: int(_re2.search(r'_v(\d+)\.csv$', f).group(1)))
    if _sf:
        for _r in _csv.DictReader(open(_sf[-1], encoding='utf-8-sig')):
            _v = [x for x in _r['styles'].split('|') if x]; _yy = str(_r['year']).strip()
            _STY[(_canon(_r['act']), _yy)] = _v
            if _r.get('art_id'): _STY[(_r['art_id'].strip(), _yy)] = _v
    # site name -> ART through the shared lookup (ids_draft/ART_NAME_LOOKUP_v1.csv, Project rule 8); ambiguous keys never attach
    import unicodedata as _ud2, html as _h2
    def _akey(x):
        x = _ud2.normalize('NFKD', _h2.unescape(str(x))).encode('ascii', 'ignore').decode().lower()
        return _re2.sub(r'[^a-z0-9]', '', _re2.sub(r'\bthe\b', '', x.replace('&', 'and')))
    _N2A = {}
    _lf = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stream', 'ART_NAME_LOOKUP_v1.csv')
    if os.path.exists(_lf):
        for _r in _csv.DictReader(open(_lf, encoding='utf-8-sig')):
            if _r.get('ambiguous') == 'yes': continue
            _N2A.setdefault(_r['key'], set()).add(_r['art_id'])
except Exception as _e: print('style picker', _e)
_STY_MISS = set()
def sty(n, y):
    v = _STY.get((_canon(n), str(y)))
    if v is None:
        _a = _N2A.get(_akey(n), set())
        if len(_a) == 1: v = _STY.get((next(iter(_a)), str(y)))
    if v is None: _STY_MISS.add((n, str(y))); return []
    return list(v)   # Dec 19 (ds-696): Lineup's own order, so the first style is the act's main one (Hudson Freeman: Folk first, not Rock)
# Dec 26 (user_testing-99): 2007 and 2008 had no photo on the cover and three to seven tiles under a bill of 35. Photo Catalog holds pictures of those
# summers (stream/early_photos_dec26.csv: act, pho_id, face, picture). On every summer an act with no picture gets a tile in type, in the summer's own
# colors, so the wall and its count are the whole bill (design_studio-1352: '3 acts' under a list of 38).
_noThe = lambda n: re.sub(r'^the', '', _canon(n))
_EARLY = {(r['year'], _noThe(r['act'])): r for r in csv.DictReader(open(os.path.join(ROOT, 'stream/early_photos_dec26.csv'), encoding='utf-8'))}
_EARLY_Y = {k[0] for k in _EARLY}
def _type_ink(P):
    """the summer's color that reads on its band: light, then warm, then paper (4.5 to 1 or better)"""
    return next((P[k] for k in ('light', 'warm', 'paper') if P.get(k) and _gcr(P[k], P['band']) >= 4.5), '#F2EDE3')
def season_page(y):
    P = d['yearBrand'][y]; yp = d['yearPhotos'].get(y, {})
    allb = d['yearBill'][y]; music = [x for x in allb if not x.get('c')]
    ranked = any((x.get('m') or 0) > 0 for x in music)
    ph = lambda a: (yp.get(a['n'], {}).get('i') if loc(yp.get(a['n'], {}).get('i')) else None)
    # cards: every music act of the summer with a photo of that summer
    acts = []
    for a in music:
        e = _EARLY.get((y, _noThe(a['n'])))
        p = e['picture'] if e else ph(a) or ARCHF.get((_canon(a['n']), y), '')
        if not p or 'poster' in p:
            if any(_canon(b['n']) == _canon(a['n']) for b in acts): continue   # billed twice in the list
            p = ''
        u = year_clip(a['n'], y)
        _s7 = sty(a['n'], y)
        acts.append({'a': a, 'n': a['n'], 'm': a.get('m') or 0, 'g': (_s7[0] if _s7 else ''), 'ga': '|'.join(_s7), 'p': p, 'u': u, 's': _series(u), 'tp': e and e['tile_pos'],
                     'l': _YRL.get((_k0(a['n']), str(y))) or _rline(a['n'], y, a['k']) or _bio(a['n'], y, a.get('k')) or ''})
    order = _sudoku([x for x in acts if x['p']]) + [x for x in acts if not x['p']]   # the names in type follow the pictures, in bill order
    playable = [x for x in order if x['u']]
    q = ';;'.join('%s|%s · Pickathon %s' % (x['u'], x['n'], y) for x in playable)
    # the reel: the summer's top six by today's magnitude (the year reel's photos)
    sl = [s for s in YREEL.get(y, []) if s.get('i')][:6]
    if y in _EARLY_Y:
        _by = {_noThe(x['n']): x for x in acts}
        sl = [{'i': r['picture'], 'raw': r['picture'], 'n': _by[k]['n'], 'clip': _by[k]['u']} for (yy, k), r in _EARLY.items() if yy == y and r['cover'] == '1' and k in _by]
    if not sl:
        sl = [{'i': img(x['p'], 1100, 80), 'raw': x['p'], 'n': x['n'], 'clip': x['u']} for x in sorted(acts, key=lambda x: -x['m'])[:6]]
    # Dec 11 17:10 (Zale): the year's normal brand art, not the circle icon
    # Dec 11 18:31 (Zale picked A): one lockup on the page: the year's circle icon beside PICKATHON over a big year
    _ic = 'i/y%s-circle.webp' % y[2:]
    badge = img(_ic, 320, fmt='WEBP') if loc(_ic) else img(d['yearLogo'][y], 520, fmt='WEBP')   # Dec 25 (site_qa-22): 103 KB as PNG
    st = (list(P.get('stripe', [])) + [P.get('ink', '#C5AC38')] * 3)[:3]
    # then and now (Zale 16:15-16:18): the bill as billed that summer, then today; climbers gold with an up mark
    # Dec 16 (Zale 17:30-18:11; spec year_page_fixes_dec16_draft1.md "Then and now data"): as billed = the act's booking row room_dec,
    # today = its newest point magnitude_dec, both from the live Class path by window file (CURRENT.md), extracted to
    # stream/tn_booking_vs_now_all_v1.json. No booking row counts as 1. Gold + up mark when today - billed >= 1.0 (no today value, no gold).
    # One shared size scale for both views (2.0 to the year's biggest value), names 20px to 50px on desktop; never a smaller name above a bigger one.
    # Dec 23 (Zale 13:41, design_studio-1150): then, now and the class label come from cover_data.py, which reads Artist
    # Classification's live class path through its pointer and joins on art_id + year. A name only finds the act's art_id.
    # A floor value (no sized room held) only places an act; it never earns the gold up mark. Artist Classification's
    # caution rows (a soft "now" resting on one or two shows) stay out of the now order.
    global _CD, _CD_ART, _CD_SRC, _TNC, _CD_MISS
    if '_CD' not in globals():
        import glob as _g, csv as _c, cover_data as _cdm
        _CD, _CD_ART, _CD_SRC = _cdm.load()
        _TNC, _CD_MISS = set(), []
        _cfs = sorted(_g.glob(ROOT + 'stream/then_now_cautions_v*.csv'), key=lambda f: int(re.search(r'_v(\d+)\.csv$', f).group(1)))
        if _cfs:
            _TNC = {(_r['year'], _r['art_id']) for _r in _c.DictReader(open(_cfs[-1], encoding='utf-8-sig')) if 'soft' in _r.get('caution', '').lower() or 'hold' in _r.get('caution', '').lower()}
    import cover_data as _cdm
    def _art(n):
        a = (_CD_ART.get((str(y), _cdm.squeeze(n))) or _CD_ART.get((str(y), _cdm.squeeze(_ORIG.get(n, n))))
             or _CD_ART.get(('', _cdm.squeeze(n))) or _CD_ART.get(('', _cdm.squeeze(_ORIG.get(n, n)))))   # the year's class table first, then Lineup's lookup
        if not a and (str(y), n) not in _CD_MISS:
            _CD_MISS.append((str(y), n)); print('cover_data: no art_id for %s %r (name not in the class table for that year)' % (y, n))
        return a
    def _cd(n):
        return _CD.get((str(y), _art(n) or '')) or {}
    def _tv(n):
        v = _cd(n)
        if not v: return (None, None)
        return (v['then'], None if (str(y), v['art_id']) in _TNC else v['now'])
    def _tfloor(n):
        return bool(_cd(n).get('floor'))
    measured = ranked and int(y) >= 2009 and any(_tv(x['n']) != (None, None) for x in music)
    TB = {x['n']: (_tv(x['n'])[0] or 1.0) for x in music}
    TNw = {x['n']: _tv(x['n'])[1] for x in music}
    _po = {x['n']: i_ for i_, x in enumerate(music)}
    _tier = {x['n']: x.get('t') or 4 for x in music}
    # Dec 21 (Zale 00:03-00:09 via ds-917): '%s bill' is the year's printed poster order: data.json yearBill (Lineup's poster order,
    # which already uses the at-festival ranking for alphabetical posters). 'Today' stays the newest magnitude from the class path file.
    thenL = [x['n'] for x in music]
    # Dec 23 (Zale 13:19, 13:26): as billed = the printed poster where we hold the real printed order; otherwise each act's size
    # when we booked them (then_dec from Artist Classification's then-and-now extract; ties keep the bill order).
    # data.json yearBill is NOT the printed order (2019 starts Tyler Childers; the poster starts Nathaniel Rateliff, Phil Lesh),
    # and 2015's poster is A to Z, so no year is in POSTER_ORDER_YEARS yet: add a year when Lineup supplies its printed order.
    if measured and str(y) not in POSTER_ORDER_YEARS:
        thenL = [x['n'] for x in sorted(music, key=lambda x: (-(TB[x['n']] or 0), _po[x['n']]))]
    nowL = [x['n'] for x in sorted(music, key=lambda x: (-(TNw[x['n']] or 0), _po[x['n']]))] if measured else [x['n'] for x in music]
    _feat = set(nowL[:8]) if measured else set()   # the featured eight: top eight by peak (design_studio-1147)
    names = []
    for n in (thenL[:24] + (nowL[:9] if measured else [])):   # Dec 24 (ds-1216, Zale 14:21 and 14:34): the bill runs to 24 names in booking order, the cover cuts to fit; today's top names stay in the list, after them.   # Dec 20 (ds-801 #4): the phone shows nine each way, as the mock  # phone shows the top four (clear of the ring)
        if n not in names: names.append(n)
    tr = {n: (thenL.index(n) if n in thenL else 99) for n in names}; nr = {n: (nowL.index(n) if n in nowL else 99) for n in names}
    _vt = max([TB[n] for n in names] + [TNw[n] or 0 for n in names] + [2.5])
    def _px(v): return int(round(max(20.0, min(50.0, 20 + (max(v or 2.0, 2.0) - 2.0) * 30.0 / (_vt - 2.0)))))
    if measured:
        zT = {n: _px(TB[n]) for n in names}; zN = {n: _px(TNw[n]) for n in names}
    else:
        zT = {n: [30, 26, 23, 21, 20, 20, 20, 20][tr[n]] if tr[n] < 8 else 20 for n in names}; zN = dict(zT)
    LH = 1.18
    def tops(rank, z, scale, vis):
        out, yy = {}, 0.0
        for n in sorted(names, key=lambda k: rank[k]):
            out[n] = yy
            if vis(n): yy += (z[n] if scale == 1 else 16 + (z[n] - 20) * .45) * LH
        return out, yy
    nrk = nr if measured else tr
    dT, dHt = tops(tr, zT, 1, lambda n: True); dN, dHn = tops(nrk, zN, 1, lambda n: True)
    pT, pHt = tops(tr, zT, .6, lambda n: tr[n] < 9); pN, pHn = tops(nrk, zN, .6, lambda n: nrk[n] < 9)
    sp = ''
    for n in names:
        up = measured and TNw[n] is not None and TNw[n] - TB[n] >= 1.0 and not _tfloor(n)
        pmax = 16 + (max(zT[n], zN[n]) - 20) * .45
        _c = _cd(n)   # data-cls, data-then, data-now, data-feat and data-id are the cover's data, straight from cover_data (never typed)
        sp += ('<a class="ssn%s%s%s" href="#" data-t="' + str(_tier.get(n, 4)) + '" data-art="%s" data-an="%s" data-ay="%s" '
               + 'data-id="%s" data-cls="%s" data-then="%s" data-now="%s"%s%s ' % (_c.get('art_id', ''), E(_c.get('cls', '')), _c.get('then', ''), '' if _c.get('now') is None else _c.get('now', ''), ' data-feat="1"' if n in _feat else '',
                 (' data-hook="%s"' % E(_HOOK[(_c.get('art_id'), str(y))])) if (_c.get("art_id"), str(y)) in _HOOK else '')
               + 'style="--kd:%.2f;--k:%.2f;--zt:%d;--zn:%d;--yt:%.1fpx;--yn:%.1fpx;--pt:%.1fpx;--pn:%.1fpx">%s%s</a>') % (
            ' up' if up else '', ' xt' if tr[n] >= 9 else '', ' xn' if nrk[n] >= 9 else '', _aslug(n), E(n), y,
            min(1.0, 380.0 / (len(_ORIG.get(n, n)) * 0.68 * max(zT[n], zN[n]) + 1)), min(1.0, 250.0 / (len(_ORIG.get(n, n)) * 0.8 * pmax + 1)), zT[n], zN[n], dT[n], dN[n], pT[n], pN[n], E(_ORIG.get(n, n).upper()), '<i>&#9650;</i>' if up else '')
    nsh = 'style="--dh:%.0fpx;--ph:%.0fpx"' % (max(dHt, dHn), max(pHt, pHn))
    more = len(music) - len(names)
    tvn = ('<div class="sstv"><small>THEN AND NOW</small>'
           '<div class="ssl"><b class="t0" data-s="0">%s BILL</b><span class="trk" role="slider" tabindex="0" aria-label="Slide from %s to today" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0"><i class="fl"></i><i class="kn"></i></span><b class="t1" data-s="1">TODAY</b></div></div>') % (y, y) if measured else (
           '<div class="sstv"><small>THE %s BILL</small><p>As the poster printed it.</p></div>' % y)
    dates = (P.get('dates') or '').upper().replace(', %s' % y, '').replace(' %s' % y, '')
    h = header('', '', chip=y)
    # Dec 12 18:30 (Zale: the card broke the opening's flow; picked "inside the opening"): the year's hook sits under the date line in the
    # opening's own type, "Read the summer" is a second gold action beside "Play all"; the story opens in a panel. Nothing between the black and the lineup.
    # Dec 12 19:03 (Zale): no year text on the page. The story is the act cards (before and after) and the right people in the top photos.
    _hk = _rm = ''
    h += ('<section class="ss-op%s" data-y="%s" data-src="' + E('then and now: %s; season_page.py; built %s; checks passed' % (_CD_SRC, __import__('datetime').date.today().isoformat())) + '" style="--s1:%s;--s2:%s;--s3:%s">%s<div class="ss-fd"></div>'
          '<span class="ring xl ss-ring" data-clip="%s" data-q="%s" data-qt="%s" role="button" tabindex="0" aria-label="Play the summer of %s">%s</span>'
          '<div class="ss-l"><div class="ss-lk"><img class="ss-bdg" loading="lazy" src="%s" alt=""><div class="ss-tx"><i class="ss-w">PICKATHON</i><b aria-label="Pickathon %s">%s</b></div></div>%s</div>'
          '<div class="ss-r">%s<div class="ssns" %s>%s</div></div><i class="ss-st"></i></section>') % (
          ' ss-m' if measured else '', y, st[0], st[1], st[2],
          ''.join('<img class="ss-ph%s" %s="%s" alt="" style="object-position:%s" data-n="%s"%s>' % (' on' if i == 0 else '', 'fetchpriority="high" src' if i == 0 else 'data-src', s['i'], s.get('pos') or fpos(s.get('raw', ''), FOC), E(s['n']), _face_attr(s['i'])) for i, s in enumerate(sl)),
          E(playable[0]['u'] if playable else ''), E(q), E('The summer of %s' % y), y, _SS_RING,
          badge, y, y, _SS_NOW, tvn, nsh, sp)
    if _rm:
        h += ('<dialog class="ss-dlg" aria-label="The summer of %s" style="--s1:%s;--s2:%s;--s3:%s"><i class="ss-dst"></i><button type="button" class="ss-x" aria-label="Close">&times;</button>'
              '<small>THE SUMMER OF %s</small><h3>%s</h3><p>%s</p></dialog>') % (y, st[0], st[1], st[2], y, E(_hk), E(_rm))
    _have = set(t for x in order for t in (x['ga'] or '').split('|') if t)
    gs = [t for t in STY7 if t in _have]
    h += ('<section class="ss-lu" data-y="%s"><h2 class="h-big">THE %s LINEUP</h2><div class="ss-bar"><label class="ss-dd"><small>Music in</small>'
          '<select class="ss-sel"><option value="">All styles</option>%s</select></label><p class="ss-note">Playing all %d artists, one song each, filmed on the farm. Tap a name for their story.</p>'
          '<div class="ss-pg"><span><b>1</b> of <i>%d</i></span><span class="ss-tr"><i></i></span></div></div><div class="ss-q">%s</div></section>') % (
          y, y, ''.join('<option>%s</option>' % E(g) for g in gs), len(acts), len(acts),   # Dec 21 (Zale via ds-917): every act on the year's lineup counts, video or not
          ''.join('<a class="ss-c" href="#" data-g="%s" data-art="%s" data-an="%s" data-ay="%s"%s>%s<span class="ss-cx"><b>%s</b><span>%s</span></span></a>' % (
              E(x['ga']), _aslug(x['n']), E(x['n']), y, ((' data-u="%s"' % E(x['u'])) if x['u'] else '') + ('' if x['p'] else ' data-p="tools/lineup_2027_r1/%s"' % img('i/y%s-poster.webp' % y[2:], 1000, 78)),   # no picture: the player's window shows that summer's poster
              ('<img loading="lazy" src="%s" alt="" style="object-position:%s">' % (img(x['p'], 700 if x['tp'] else 480, 72), x['tp'] or fpos(x['p'], FOC))) if x['p'] else '<span class="ss-ty" style="background:%s;color:%s">%s</span>' % (P['band'], _type_ink(P), E(x['n'])), E(x['n']), E(x['l'])) for x in order))
    h += _ser_json('lu%s' % y, y, len(acts)) + _bill_json(music)
    return h

# Dec 11 19:17 (Zale: "push what we have now including a 2027 lineup prototype"). The 2027 Lineup page in the season format,
# on the stand-in year's data (2026) until the 2027 names arrive. Spec: design_specs/lineup_2027_after_reveal_dec11_draft1.md.
# Opening B: the gold wordmark with the bat on the N, the centered ring, the reel, the top names (billing order) on the right.
# Below: lineup chips (one at a time, Music first), the style picker (Music only), pinned with progress; the cards are the queue.
_LU27 = [('music', 'Music'), ('DJ', 'DJs'), ('Comedy', 'Comedy'), ('Literary', 'Literary'), ('Family', 'Family'), ('wellness', 'Wellness'), ('curation', 'Curation')]   # Zale Dec 11 11:04: lineup order
_LU27S = {'music': 'music', 'DJ': 'djs', 'Comedy': 'comedy', 'Literary': 'literary', 'Family': 'family', 'wellness': 'wellness', 'curation': 'curation'}   # chip -> the sets file's lineup
# Dec 12: Schedule view = the Farm's music grid (design_farm -96, work/design_farm/music_grid_schedule_dec11), across lineups.
# Each set's picture: the Farm's own bio photo map (places.js BIO, the same pictures the Farm grid shows), else the subject photo.
def _sch_photos():
    try:
        m = _re.search(r'var BIO = (\{.*?\});', open(APP + 'tools/places_r1/places.js', encoding='utf-8').read())
        B = json.loads(m.group(1)) if m else {}
    except Exception:
        B = {}
    A, out = d.get('artists', {}), {}
    for z in d.get('sets', []):
        k = z.get('a')
        if not k or k in out: continue
        p = B.get(k) if loc(B.get(k)) else ((A.get(k) or {}).get('i') if loc((A.get(k) or {}).get('i')) else '')
        if p and not p.endswith('/0.jpg'): out[k] = img(p, 300, 70)
    return out
# Dec 12 19:10 (Zale): the 2027 page plays each artist's PROMO video in the shared player and shows their BIO photo, as for artists who have
# not yet played; 2026 is the stand-in. Source: Lineup's published subject content (promo27_media_decDD.csv: art_id, subject, photo, YouTube id),
# photos copied to ext/bio26/<ART>.jpg. No promo video = photo only (Lineup is checking WordPress for the missing ones, lineup -122).
_PROMO = {}
try:
    _pf = sorted(f for f in os.listdir(ROOT + 'stream/') if _re.fullmatch(r'promo27_media_dec\d\d\.csv', f))
    if _pf:
        for _r in csv.DictReader(open(ROOT + 'stream/' + _pf[-1], encoding='utf-8-sig')):
            _ph = 'ext/bio26/%s.jpg' % _r['art_id'] if os.path.exists(ROOT + 'ext/bio26/%s.jpg' % _r['art_id']) else ''
            _PROMO[_canon(_r['subject'])] = (_ph, ('https://www.youtube.com/watch?v=' + _r['youtube_id']) if _r['youtube_id'].strip() else '')
except Exception as _e: print('promo27', _e)
_PROMO2 = {}
try:
    _rk = {}
    for _r in csv.DictReader(open(ROOT + 'stream/promo_song_titles_live.csv', encoding='utf-8-sig')):
        _k = _canon(_r['subject_name']); _t = _r.get('video_title') or ''
        _sc = (0 if _re.search(r'official', _t, _re.I) else 1, 0 if _r.get('confidence') == 'quoted' else 1)
        if _k not in _rk or _sc < _rk[_k]: _rk[_k] = _sc; _PROMO2[_k] = _r['youtube_id']
except Exception as _e: print('promo2', _e)
# Dec 13 (Zale 16:55): the opening says something compelling about whoever is on the photo: Copy Review's catchline (copy_review-57),
# newest catchlines_<year>_decDD_draftN.csv in stream/, exact name match only; lint must be ok.
_CATCH = {}
try:
    _cf = sorted((f for f in os.listdir(ROOT + 'stream/') if _re.fullmatch(r'catchlines_\d{4}_dec\d\d_draft\d+\.csv', f)), key=lambda f: [int(x) for x in _re.findall(r'\d+', f)])
    if _cf:
        for _r in csv.DictReader(open(ROOT + 'stream/' + _cf[-1], encoding='utf-8-sig')):
            # Dec 13 17:12 (Zale): the photo carries the HOOK, like the archive blurb (Copy Review's lead_line); the catchline stays the liner notes title
            if (_r.get('lint') or 'ok').strip() in ('', 'ok') and (_r.get('lead_line') or '').strip(): _CATCH[_canon(_r['act'])] = _r['lead_line'].strip()
except Exception as _e: print('catchlines', _e)

# Dec 19 (ds-723, glass_pattern_dec19): the series liner notes for the bottom bar, read by window.__pkSeriesData(key) in lx.js.
# 2027: the story of Pickathon by era (d['eras']); a past summer: its era, then that summer (d['yearStory']). Words are held copy only.
def _bill_json(rows):
    """Dec 21 (ds-915/917): the whole music bill in billing order with tiers 1-4, for Studio's hero layout (as many names as fit)"""
    import html as _hh
    j = json.dumps([{'n': r['n'], 't': r.get('t') or 4, 'art': _aslug(r['n'])} for r in rows], ensure_ascii=False, separators=(',', ':'))
    return '<script type="application/json" class="lxbill">' + j.replace('</', '<\\/') + '</script>'

def _ser_json(key, y, n_acts):
    import json as _j
    eras = d.get('eras') or []
    def era_of(yy):
        for e in eras:
            if int(e.get('a') or 0) <= int(yy) <= int(e.get('b') or 9999): return e
        return eras[-1] if eras else None
    # Dec 20 (ds-806): a timeline beat is short: its title and one line. The long era essays carry founder history that Copy flagged
    # for Zale's confirmation (copy_review-334), so only the first sentence prints until a confirmed draft replaces them.
    import re as _r
    def one(t, cap=150):
        t = ' '.join((t or '').split()); m = _r.match(r'(.+?[.!?])(\s|$)', t); t = m.group(1) if m else t
        return t if len(t) <= cap else t[:cap].rsplit(' ', 1)[0] + '\u2026'
    if key == 'lu27':
        beats = [{'y': e.get('lab', ''), 't': e.get('h', ''), 'd': one(e.get('t', '')), 'now': i == len(eras) - 1} for i, e in enumerate(eras)]
        D = {'title': 'The 2027 Lineup', 'kicker': 'Music \u00b7 %d acts' % n_acts, 'beats': beats}
    else:
        ys = (d.get('yearStory') or {}).get(str(y)) or {}
        e = era_of(y)
        # the summer's own beat comes first, then the era it belongs to; its title is not the hook said again (Pickathon 2024)
        _sents = _r.findall(r'[^.!?]+[.!?]', ' '.join((ys.get('story') or '').split()))
        _yt = (_sents[0].strip() if _sents else '') if ys.get('headline') else ''
        _yd = one(_sents[1].strip()) if len(_sents) > 1 else ''
        beats = ([{'y': str(y), 't': one(_yt, 100) or ys.get('headline', ''), 'd': _yd, 'now': True}] if ys.get('headline') else []) + \
                ([{'y': e.get('lab', ''), 't': e.get('h', ''), 'd': one(e.get('t', '')), 'now': False}] if e else [])
        D = {'title': 'Pickathon %s' % y, 'kicker': 'Music \u00b7 %d acts' % n_acts, 'hook': ys.get('headline', ''), 'beats': beats}
    return '<script type="application/json" class="lxser" data-k="%s">%s</script>' % (key, _j.dumps(D, ensure_ascii=False).replace('</', '<\\/'))

P27BIO = {}
# Dec 20 (Zale 00:10 via ds-801 #3): every 2027 tile carries the star (top right) and its style under the name, as the sets do.
# The same star hook as the artist page (kind 'past', id = act name), so starring a tile and the act's page is one star.
def _st27(n, y):
    import html as _hh
    return ('<button type="button" class="pk-star1 cstar ss-cst" data-pkstar="past" data-id="%s" data-x="%s" aria-pressed="false" aria-label="Star %s">'
            '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2.6l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17.4l-6.1 3.4 1.5-6.7-5.1-4.6 6.8-.7z" stroke-width="1.8"/></svg></button>'
            % (_hh.escape(n, quote=True), _hh.escape('{"y":"%s"}' % y, quote=True), _hh.escape(n, quote=True)))
def lineup27_page(y):
    yp = d['yearPhotos'].get(y, {}); allb = d['yearBill'][y]
    ph = lambda a: (yp.get(a['n'], {}).get('i') if loc(yp.get(a['n'], {}).get('i')) else None)
    def lu_of(a):
        c = (a.get('c') or '').split(' · ')[0]
        return c if c in ('DJ', 'Family', 'Comedy', 'Literary') else ('music' if not c else 'other')
    acts = []
    for a in allb:
        lu = lu_of(a)
        if lu == 'other': continue
        p = ph(a) or ARCHF.get((_canon(a['n']), y), '') or ''
        if 'poster' in p: p = ''
        if not p:
            ak = next((k for k, v in d['artists'].items() if v.get('n') == a['n']), None)
            p = (d['artists'][ak].get('i') or '') if ak else ''
            if p and not loc(p): p = ''
        # Dec 19 (Zale 15:54, ds-701): a 2027 act's shelf opens on its promo/bio photo, never a festival shot. Keep the bio photo by act for the shelf hero.
        # (the year's photo table is festival shots, so it is never used here; the artist record's photo is the WordPress bio photo)
        _ak = next((k for k, v in d['artists'].items() if v.get('n') == a['n']), None)
        _pb = (d['artists'][_ak].get('i') or '') if _ak else ''
        P27BIO[_canon(a['n'])] = _pb if (_pb and 'poster' not in _pb and loc(_pb)) else ''
        u = year_clip(a['n'], y) if lu == 'music' else ''
        if lu == 'music' and _PROMO:
            _pp = _PROMO.get(_canon(a['n']), ('', ''))
            p = _pp[0] or p; u = _pp[1]   # promo video only (an archive song would not exist for an act that has not played yet)
            # Dec 21 09:00 (Zale: "we just want to use the promotional video... the bio related video"): the 2027 Lineup plays promos only.
            # When the Dec 12 promo sheet has no video, use Video Catalog's promo index (promo_song_titles, one row per promo YouTube id),
            # an "Official" video first. Never a past Pickathon film here.
            if not u:
                _pr = _PROMO2.get(_canon(a['n']))
                if _pr: u = 'https://www.youtube.com/watch?v=' + _pr
        _s7 = sty(a['n'], y) if lu == 'music' else []
        acts.append({'a': a, 'n': a['n'], 'lu': lu, 'm': a.get('m') or 0, 'g': (_s7[0] if _s7 else ''), 'ga': '|'.join(_s7), 'p': p, 'u': u, 's': _series(u),
                     'l': (_YRL.get((_k0(a['n']), str(y))) or _bio(a['n'], y, a.get('k')) or '') if lu == 'music' else (a.get('c') or '').replace('Deep cut', '').strip(' ·')})
    music = [x for x in acts if x['lu'] == 'music']
    # Dec 15 (design_studio-248 #2, Zale OK 03:26): the grid reads as the poster, in billing order (tier, then printed order), not a mix;
    # the top of the poster gets the big tile (ss-c1, first row full width), then two across
    _bill0 = sorted([a for a in allb if lu_of(a) == 'music'], key=lambda a: (a.get('t') or 9, allb.index(a)))
    _bi = {a['n']: k for k, a in enumerate(_bill0)}
    order = sorted(music, key=lambda x: (_bi.get(x['n'], 99999), x['n'])) + [x for x in acts if x['lu'] != 'music']
    playable = [x for x in order if x['u']]
    q = ';;'.join('%s|%s · Promo' % (x['u'], x['n']) for x in playable)
    sl = [s for s in YREEL.get(y, []) if s.get('i')][:6]
    bill = [a for a in allb if lu_of(a) == 'music']
    bill = sorted(bill, key=lambda a: (a.get('t') or 9, allb.index(a)))
    top = [a['n'] for a in bill[:24]]   # Dec 24 (ds-1216): the cover cuts to fit
    _t27 = {a['n']: a.get('t') or 4 for a in bill}
    def zt(r): return [30, 26, 23, 21, 19, 18, 17, 16][r] if r < 8 else 15
    sp, yy, yp_ = '', 0.0, 0.0
    for i, n in enumerate(top):
        k = min(1.0, 330.0 / (len(_ORIG.get(n, n)) * 0.68 * .72 * zt(i) + 1))
        sp += ('<a class="ssn%s" href="#" data-t="' + str(_t27.get(n, 4)) + '" data-art="%s" data-an="%s" data-ay="%s" style="--k:%.2f;--zt:%d;--zn:%d;--yt:%.1fpx;--yn:%.1fpx;--pt:%.1fpx;--pn:%.1fpx">%s</a>') % (
            ' xt xn' if i >= 6 else '', _aslug(n), E(n), y, k, zt(i), zt(i), yy, yy, yp_, yp_, E(_ORIG.get(n, n).upper()))
        yy += zt(i) * 1.18
        if i < 6: yp_ += zt(i) * .72 * 1.18
    nsh = 'style="--dh:%.0fpx;--ph:%.0fpx"' % (yy, yp_)
    nm = len(music)
    h = header('', '', chip='2027')
    # Dec 13 (Zale, draft 4 mock, lineup_player_dec13): the opening is the lineup's own promo photos, rotating every 4 s, each with that act's
    # style and name; Play on the photo starts the lineup at that act. Phone: the headliner stack, wordmark and caption sit on the photo.
    # Desktop: photo card on the left above the sentence bar and grid; a sticky right column holds the 2027 wordmark, dates, the headliner
    # stack and Play the lineup. No other hero text.
    # Dec 13 17:31 (Zale): the rotating photos are the top of the poster: the highest-billed acts (bill order) that have a promo video and
    # photo, so the opening shows the promos people are coming for
    _byn = {x['n']: x for x in order if x['lu'] == 'music'}
    rot = [_byn[a['n']] for a in bill if a['n'] in _byn and _byn[a['n']]['p'] and _byn[a['n']]['u']][:6]
    def _hli(i, n, z): return '<li style="--zt:%d"><button type="button" data-clip="1" data-start="%s">%s</button></li>' % (z, E(n), E(_ORIG.get(n, n).upper()))
    hl = ''.join(_hli(i, n, zt(i)) for i, n in enumerate(top))
    # desktop column: the names run all the way down (Zale 16:55), sizes stepping down; every name opens the player at that act
    top2 = [a['n'] for a in bill[:26]]
    hl2 = ''.join(_hli(i, n, [30, 26, 23, 21, 19, 18, 17, 16][i] if i < 8 else (15 if i < 16 else 14)) for i, n in enumerate(top2))
    more2 = max(0, nm - len(top2))
    more = max(0, nm - len(top))
    lk = img('logo27-bat.png', 700, fmt='PNG')   # Dec 13 16:55 (Zale): the bat comes back: the site's 2027 bat lockup
    wm = lk   # Dec 13: Travis's year wordmark (2027 over ON), gold; the bat stays in the header lockup
    # Dec 16 18:55 (Zale): the 2027 Lineup opens exactly like a past summer: the same rotating photos (the top of the poster's promo
    # photos), nothing starts by itself, the ring plays the lineup, the lockup lower left and the lineup on the right; no then and now,
    # the names are static in billing order (sizes step down, 20px floor). Phone shows the top four, clear of the ring.
    _zs = [44, 38, 34, 30, 27, 25, 23, 22, 21, 20]
    _ph = lambda z: 16 + (z - 20) * .45
    sp, yy, yp_ = '', 0.0, 0.0
    # the line under the band on the cover: the headline of Copy's live shelf story, written into the row so it changes in the same frame as the name
    _nk = lambda s: ''.join(ch for ch in (s or '').lower() if ch.isalnum())
    _STT = {_nk(r['subject']): r['title'].strip() for r in csv.DictReader(open(ROOT + 'stream/shelf_story_live.csv', encoding='utf-8-sig')) if (r.get('title') or '').strip()}
    for i_, n in enumerate(top):
        z = _zs[i_] if i_ < len(_zs) else 20
        sp += ('<a class="ssn%s" href="#" data-art="%s" data-an="%s" data-ay="%s"%s style="--kd:%.2f;--k:%.2f;--zt:%d;--zn:%d;--yt:%.1fpx;--yn:%.1fpx;--pt:%.1fpx;--pn:%.1fpx">%s</a>') % (
            ' xt xn' if i_ >= 6 else '', _aslug(n), E(n), y, (' data-hook="%s"' % E(_STT[_nk(n)])) if _STT.get(_nk(n)) else '', min(1.0, 380.0 / (len(_ORIG.get(n, n)) * 0.68 * z + 1)), min(1.0, 250.0 / (len(_ORIG.get(n, n)) * 0.68 * _ph(z) + 1)), z, z, yy, yy, yp_, yp_, E(_ORIG.get(n, n).upper()))
        yy += z * 1.18
        if i_ < 6: yp_ += _ph(z) * 1.18
    nsh = 'style="--dh:%.0fpx;--ph:%.0fpx"' % (yy, yp_)
    _bd27 = img('i/y27-circle.webp', 320, fmt='WEBP') if loc('i/y27-circle.webp') else img('logo27-bat-only.png', 320, fmt='WEBP')
    st27 = ['#D6B54A', '#C49BEA', '#86BDF0']
    h += ('<section class="ss-op ss-27" data-y="%s" style="--s1:%s;--s2:%s;--s3:%s">%s<div class="ss-fd"></div>'
          '<span class="ring xl ss-ring" data-clip="%s" data-q="%s" data-qt="Pickathon 2027" data-start="%s" role="button" tabindex="0" aria-label="Play the 2027 lineup">%s</span>'
          '<div class="ss-l"><div class="ss-lk"><img class="ss-bdg" loading="lazy" src="%s" alt=""><div class="ss-tx"><i class="ss-w">PICKATHON</i><b aria-label="Pickathon 2027">2027</b></div></div>'
          '%s</div>'
          '<div class="ss-r"><div class="sstv"><small>THE 2027 LINEUP</small></div><div class="ssns" %s>%s</div></div><i class="ss-st"></i></section>') % (
          y, st27[0], st27[1], st27[2],
          ''.join('<img class="ss-ph%s" %s="%s" alt="" style="object-position:%s" data-n="%s"%s>' % (' on' if i_ == 0 else '', 'fetchpriority="high" src' if i_ == 0 else 'data-src', img(x['p'], 1200, 78), fpos(x['p'], FOC), E(x['n']), _face_attr(img(x['p'], 1200, 78))) for i_, x in enumerate(rot)),
          E(rot[0]['u'] if rot else ''), E(q), E(rot[0]['n'] if rot else ''), _SS_RING, _bd27, _SS_NOW, nsh, sp)
    RCOL = ''
    _have = set(t for x in order for t in (x['ga'] or '').split('|') if t)
    gs = [t for t in STY7 if t in _have]
    cnt = {k: sum(1 for x in acts if x['lu'] == k) for k, _ in _LU27}
    sl_on = set(z.get('l') for z in d.get('sets', []))
    chips = ''.join('<button type="button" class="lu27%s%s" data-lu="%s" data-sl="%s"%s>%s <i>%d</i></button>' % (
        ' on' if k == 'music' else '', '' if cnt[k] else ' sx', k, _LU27S[k], '' if cnt[k] else ' hidden', t, cnt[k]) for k, t in _LU27 if cnt[k] or _LU27S[k] in sl_on)
    _h0 = rot[0]['n'] if rot else ''   # Dec 19 (ds-654/657): the hero opens on this act, so the list does not show it a second time
    _c1 = next((x['n'] for x in order if x['lu'] == 'music' and x['n'] != _h0), '')
    def card(x):
        im = ('<img loading="lazy" src="%s" alt="" style="object-position:%s">' % (img(x['p'], 480, 72), fpos(x['p'], FOC))) if x['p'] else '<span class="ss-ty">%s</span>' % E(x['n'].upper())
        return ('<a class="ss-c%s" href="#" data-lu="%s" data-g="%s" data-art="%s" data-an="%s" data-ay="%s"%s%s>%s<span class="ss-cx"><b>%s</b><span>%s</span></span></a>' % (
            (' ss-c1' if x['n'] == _c1 else '') + '', x['lu'], E(x['ga']), _aslug(x['n']), E(x['n']), y, (' data-u="%s"' % E(x['u'])) if x['u'] else '', ' hidden' if x['lu'] != 'music' else '', im + _st27(x['n'], y), E(x['n']) + ('</b><small class="ss-cg">%s</small><b hidden>' % E(x['g']) if x.get('g') else ''), E(x['l'])))
    h += ('<section class="ss-lu ss-lu27" data-y="%s"><div class="lu27hd"><h2 class="h-big">THE 2027 LINEUP</h2>'
          '<div class="lu27v" role="tablist" aria-label="View"><button type="button" role="tab" class="on" data-v="lu" aria-selected="true">Lineup</button><button type="button" role="tab" data-v="sch" aria-selected="false">Schedule</button></div></div><div class="ss-bar">'
          '<div class="lu27s" role="group" aria-label="Lineups">%s</div>'
          '<label class="ss-dd"><small>Music in</small><select class="ss-sel"><option value="">All styles</option>%s</select></label>'
          '<div class="ss-pg"><span><b>1</b> of <i>%d</i></span><span class="ss-tr"><i></i></span></div><div class="sgb" hidden></div></div><div class="ss-q">%s</div>'
          # Dec 15 (design_studio-248 #1): a quiet close at the end of the grid: the dates and one Get tickets (gold stays the one action)
          '<div class="lu27tk"><p>August 5&ndash;8, 2027 &middot; Pendarvis Farm</p><a class="lu27tkb" href="#/tickets">Get tickets</a></div>'
          '<div class="lu27sch" hidden></div><script type="application/json" class="lu27ph">%s</script>'
          '<p class="lu27n">Prototype on the 2026 lineup and schedule until the 2027 names and times arrive.</p></section>') % (
          y, chips, ''.join('<option>%s</option>' % E(g) for g in gs), nm, ''.join(card(x) for x in order),
          json.dumps(_sch_photos(), separators=(',', ':')).replace('</', '<\\/'))
    h += RCOL
    h += _ser_json('lu27', y, len(music)) + _bill_json([dict(n=a['n'], t=a.get('t')) for a in bill])
    return h
