# Dec 11 (Zale, 14:56-16:18 "Let's build it for both"): a past summer is a season you can play.
# Spec: photo-catalog/design_specs/year_season_format_dec11_draft1.md. exec'd by build.py after year_page() (shares its globals).
_SVN = {}
for _v in d.get('videos', []):
    _vid = _v.get('vm') or (_v.get('id') or '')
    if _vid: _SVN[str(_vid)] = (_v.get('vn') or '').strip()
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
_SS_RING = '<svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg>'
def season_page(y):
    P = d['yearBrand'][y]; yp = d['yearPhotos'].get(y, {})
    allb = d['yearBill'][y]; music = [x for x in allb if not x.get('c')]
    ranked = any((x.get('m') or 0) > 0 for x in music)
    ph = lambda a: (yp.get(a['n'], {}).get('i') if loc(yp.get(a['n'], {}).get('i')) else None)
    # cards: every music act of the summer with a photo of that summer
    acts = []
    for a in music:
        p = ph(a) or ARCHF.get((_canon(a['n']), y), '')
        if not p or 'poster' in p: continue
        u = year_clip(a['n'], y)
        acts.append({'a': a, 'n': a['n'], 'm': a.get('m') or 0, 'g': gp_a(a), 'ga': gall_a(a), 'p': p, 'u': u, 's': _series(u),
                     'l': _YRL.get((_k0(a['n']), str(y))) or _rline(a['n'], y, a['k']) or _bio(a['n'], y, a.get('k')) or ''})
    order = _sudoku(acts)
    playable = [x for x in order if x['u']]
    q = ';;'.join('%s|%s · Pickathon %s' % (x['u'], x['n'], y) for x in playable)
    # the reel: the summer's top six by today's magnitude (the year reel's photos)
    sl = [s for s in YREEL.get(y, []) if s.get('i')][:6]
    if not sl:
        sl = [{'i': img(x['p'], 1100, 80), 'raw': x['p'], 'n': x['n'], 'clip': x['u']} for x in sorted(acts, key=lambda x: -x['m'])[:6]]
    # badge (as the old poster used)
    if y == '2024': badge = img('i/y24-badge-keyline.png', 460, fmt='PNG')
    elif y in EARLY_ART: badge = img(EARLY_ART[y], 460, fmt='PNG')
    else: badge = img(d['yearLogo'][y], 460, fmt='PNG')
    if os.path.exists(ROOT + 'ext/horizons/y%s-horizon.png' % y[2:]) and os.path.exists(ROOT + 'ext/covers/y%s-cover.webp' % y[2:]):
        badge = img('ext/covers/y%s-cover.webp' % y[2:], 240, fmt='PNG')
    st = (list(P.get('stripe', [])) + [P.get('ink', '#C5AC38')] * 3)[:3]
    # then and now (Zale 16:15-16:18): the bill as billed that summer, then today; climbers gold with an up mark
    measured = ranked and int(y) >= 2009 and any(x.get('mb') is not None for x in music)
    thenL = [x['n'] for x in sorted([x for x in music if x.get('mb') is not None], key=lambda x: -x['mb'])] if measured else [x['n'] for x in music]
    nowL = [x['n'] for x in sorted(music, key=lambda x: -(x.get('m') or 0))] if ranked else [x['n'] for x in music]
    names = []
    for n in (thenL[:6] + (nowL[:6] if measured else thenL[6:8])):
        if n not in names: names.append(n)
    tr = {n: (thenL.index(n) if n in thenL else 99) for n in names}; nr = {n: (nowL.index(n) if n in nowL else 99) for n in names}
    def zt(r): return [36, 31, 28, 26, 23, 21, 19, 18][r] if r < 8 else 16
    sp = ''
    for n in names:
        up = measured and tr[n] - nr[n] >= 3 and nr[n] < 6
        sp += '<a class="ssn%s" href="#" data-art="%s" data-an="%s" data-ay="%s" style="--ot:%d;--on:%d;--zt:%d;--zn:%d">%s%s</a>' % (
            ' up' if up else '', _aslug(n), E(n), y, tr[n], nr[n] if measured else tr[n], zt(tr[n]), zt(nr[n]) if measured else zt(tr[n]), E(_ORIG.get(n, n).upper()), '<i>&#9650;</i>' if up else '')
    more = len(music) - len(names)
    tvn = ('<div class="sstv"><small>THE %s BILL, THEN AND NOW</small><p><span class="c0">As we billed them in %s.</span><span class="c1">Where they stand today. <b>Gold</b> rose most.</span></p>'
           '<div class="ssl"><b class="t0" data-s="0">%s</b><span class="trk" role="slider" tabindex="0" aria-label="Slide from %s to today" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0"><i class="fl"></i><i class="kn"></i></span><b class="t1" data-s="1">TODAY</b></div></div>') % (y, y, y, y) if measured else (
           '<div class="sstv"><small>THE %s BILL</small><p>As the poster printed it.</p></div>' % y)
    dates = (P.get('dates') or '').upper().replace(', %s' % y, '').replace(' %s' % y, '')
    h = header('', '', chip=y)
    h += ('<section class="ss-op%s" data-y="%s" style="--s1:%s;--s2:%s;--s3:%s">%s<div class="ss-fd"></div>'
          '<span class="ring xl ss-ring" data-clip="%s" data-q="%s" data-qt="%s" role="button" tabindex="0" aria-label="Play the summer of %s">%s</span>'
          '<div class="ss-l"><img class="ss-bdg" src="%s" alt="Pickathon %s"><b>THE SUMMER OF %s</b>%s<em>PLAY THE SUMMER &middot; %d ARTISTS</em></div>'
          '<div class="ss-r">%s<div class="ssns">%s</div><span class="ssmore">AND %d MORE</span></div><i class="ss-st"></i></section>') % (
          ' ss-m' if measured else '', y, st[0], st[1], st[2],
          ''.join('<img class="ss-ph%s" src="%s" alt="" style="object-position:%s" data-n="%s">' % (' on' if i == 0 else '', s['i'], s.get('pos') or fpos(s.get('raw', ''), FOC), E(s['n'])) for i, s in enumerate(sl)),
          E(playable[0]['u'] if playable else ''), E(q), E('The summer of %s' % y), y, _SS_RING,
          badge, y, y, ('<span>%s</span>' % E(dates)) if dates else '', len(acts), tvn, sp, max(0, more))
    gs = []
    for x in order:
        if x['g'] and x['g'] not in gs: gs.append(x['g'])
    h += ('<section class="ss-lu" data-y="%s"><h2 class="h-big">THE %s LINEUP</h2><div class="ss-bar"><label class="ss-dd"><small>What kind of music do you love?</small>'
          '<select class="ss-sel"><option value="">Every style</option>%s</select></label><p class="ss-note">Playing all %d artists, one song each, filmed on the farm. Tap a name for their story.</p>'
          '<div class="ss-pg"><span><b>1</b> of <i>%d</i></span><span class="ss-tr"><i></i></span></div></div><div class="ss-q">%s</div></section>') % (
          y, y, ''.join('<option>%s</option>' % E(g) for g in gs), len(acts), len(acts),
          ''.join('<a class="ss-c" href="#" data-g="%s" data-art="%s" data-an="%s" data-ay="%s"%s><img loading="lazy" src="%s" alt="" style="object-position:%s"><span class="ss-cx"><b>%s</b><span>%s</span></span></a>' % (
              E(x['ga']), _aslug(x['n']), E(x['n']), y, (' data-u="%s"' % E(x['u'])) if x['u'] else '', img(x['p'], 480, 72), fpos(x['p'], FOC), E(x['n']), E(x['l'])) for x in order))
    return h
