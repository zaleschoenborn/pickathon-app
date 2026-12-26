#!/usr/bin/env python3
"""Build the Places round 1 sources.
   Speed step 2 (Nov 22 2026): Places no longer sits inside index.html. places.css and places.js are written to pages/places.css and
   pages/places.js and load on demand (the first neighborhood or Places page; a prefetch starts a few seconds after the first screen).
   index.html keeps only a small stub, <script id="pk-places-stub"> plus <style id="pk-places-ld">, right after the Home round 2 script.
   (map data: tools/home_r2/hoods_home.json, the same shapes and photo picks as Home)
   Safe to run again.
   Run: python3 tools/places_r1/build.py"""
import os, re, sys, json
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D)); IDX = os.path.join(ROOT, 'index.html')
rd = lambda p: open(os.path.join(D, p), encoding='utf-8').read()
def put(s, tag, id_, body, after):
    if ('</' + tag) in body.lower(): sys.exit('source must not contain a closing %s tag' % tag)
    new = '<%s id="%s">\n%s\n</%s>' % (tag, id_, body.strip('\n'), tag)
    pat = re.compile(r'<%s id="%s">.*?</%s>' % (tag, id_, tag), re.S)
    if pat.search(s): return pat.sub(lambda m: new, s, count=1)
    m = re.search(after, s, re.S)
    if not m: sys.exit('no place for ' + id_)
    return s[:m.end()] + '\n' + new + s[m.end():]
_hh = json.load(open(os.path.join(ROOT, 'tools/home_r2/hoods_home.json'), encoding='utf-8'))
_hh['shapes'].update(json.load(open(os.path.join(D, 'shape_fixes.json'), encoding='utf-8')))   # Farm-only outline fixes (Zale Dec 2: Wild Camp's outline follows the Back 40 Loop trail all the way around the NW corner); Home's own file is untouched
HH = json.dumps(_hh, ensure_ascii=False, separators=(',', ':'))
# Dec 4 (Zale: scrub the map edges): outlines retraced against the base map (shapes_fix_dec04.json); Home keeps its own file (design_neighborhoods-159)
_hh=json.loads(HH); _fx=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shapes_fix_dec04.json')))
for _k,_v in (_fx.get('_pts') or {}).items():
    if _k in _hh['pts']: _hh['pts'][_k]=_v
for _k,_v in _fx.items():
    if not _k.startswith('_') and _k in _hh.get('shapes',{}): _hh['shapes'][_k]=_v
HH=json.dumps(_hh)
J = lambda f: json.dumps(json.load(open(os.path.join(D, f), encoding='utf-8')), ensure_ascii=False, separators=(',', ':'))

# Dec 2 (Zale): the Music guide reads the Lineup page's bill (data.json yearBill, which the runtime copy drops): name and poster tier only, in the bill's own order, re-read on every build
try:
    _D = json.load(open(os.path.join(os.path.dirname(__file__), '..', '..', 'data.json'), encoding='utf-8'))
    _Y = str(_D.get('year') or '2026'); _B = (_D.get('yearBill') or {}).get(_Y) or []
    BILL = json.dumps({'y': _Y, 'b': [[r.get('n', ''), r.get('t') or 4] for r in _B]}, ensure_ascii=False)
except Exception as _e:
    BILL = 'null'
# Dec 6 (Zale 09:52: "This is not a photo from Paddock, make sure issues like this don't exist"): a band photo (i/yNNb-*) on a
# place card stays only when the site's photo records say it was taken AT that place (their "s" stage, which comes from the
# photo catalog, never the schedule). Unknown stage = dropped. Paddock photos only from 2022 on (its older stages were other places).
import re as _re
def _stages():
    st = {}
    def w(o):
        if isinstance(o, dict):
            i, s = o.get('i'), o.get('s')
            if isinstance(i, str) and isinstance(s, str) and i.startswith(('i/', 'm/')): st.setdefault('i/' + i[2:], set()).add(s)
            for v in o.values(): w(v)
        elif isinstance(o, list):
            for v in o: w(v)
    for f in ['data.json', 'photo_picks_2022_2024.json']:
        try: w(json.load(open(os.path.join(ROOT, f), encoding='utf-8')))
        except Exception: pass
    return st
_ST = _stages()
_PL = {'woods': ['Woods'], 'paddock': ['Paddock'], 'cherryhill': ['Cherry Hill'], 'galaxy': ['Galaxy Barn', 'Galaxy'], 'lucky': ['Lucky Barn'], 'grove': ['Grove'], 'windmill': ['Windmill'], 'coyote': ['Coyote', 'Coyote Stage'], 'farmhouse': ['Farmhouse']}
_C = json.load(open(os.path.join(D, 'cards.json'), encoding='utf-8')); _drop = []; _unk = []
for _e, _by in _C.items():
    if not isinstance(_by, dict): continue
    for _k, _L in list(_by.items()):
        if not isinstance(_L, list): continue
        def _ok(c):
            if not isinstance(c, dict): return True
            i = c.get('i') or ''
            if _e != 'Music' and not _re.match(r'^i/(y\d\d[a-z]?-|r3-yr)', i): return True   # every Music act card, and any band photo elsewhere
            s = _ST.get(i) or ({c['ps']} if c.get('ps') else None)   # Dec 10: a card may carry its photo's place from the Photo Catalog (ps), checked same set
            if not s: _unk.append('%s/%s %s' % (_e, _k, i)); return True   # Dec 10 (Zale: don't secretly hide anything): a photo with no place on record stays, and is listed below
            if not (s & set(_PL.get(_k, []))): return False
            if _k == 'paddock' and int(c.get('y') or 0) < 2022: return False
            return True
        _keep = [c for c in _L if _ok(c)]
        _drop += ['%s/%s %s (%s)' % (_e, _k, c.get('i'), '/'.join(sorted(_ST.get(c.get('i'), ['no stage'])))) for c in _L if isinstance(c, dict) and c not in _keep]
        _by[_k] = _keep
CARDS = json.dumps(_C, ensure_ascii=False, separators=(',', ':'))
if _drop: print('PLACE CARDS DROPPED (photo record says another place):', len(_drop)); [print('  ' + x) for x in _drop]
if _unk: print('PLACE CARDS KEPT WITH NO PHOTO PLACE ON RECORD (ask Photo Catalog):', len(_unk)); [print('  ' + x) for x in _unk]
# Dec 6 11:23 (Zale): a guide card with no real photo of that guide at that place shows the bio photo of what's scheduled there (2026 sets in data.json, first one with a photo)
_BW = {'Food': ('food', ['lucky']), 'Wellness': ('wellness', ['windmill', 'coyote'])}
_ST = {'lucky': ['lucky-barn', 'lucky'], 'windmill': ['windmill'], 'coyote': ['coyote', 'coyote-stage', 'coyote-cove']}
_D2 = json.load(open(os.path.join(ROOT, 'data.json'), encoding='utf-8')); _BP = {}
for _g, (_l, _ks) in _BW.items():
    for _k in _ks:
        for _s in sorted(_D2.get('sets', []), key=lambda x: x.get('s', '')):
            _a = _D2['artists'].get(_s.get('a'), {})
            if _s.get('l') == _l and _s.get('st') in _ST[_k] and _a.get('i'): _BP.setdefault(_g, {})[_k] = _a['i']; break
BIOPIC = json.dumps(_BP); print('bio photo cards:', _BP)
js = rd('places.js').replace('/*@HOODS_HOME*/null', HH).replace('/*@XP_HOME*/null', J('xp_home.json')).replace('/*@XP_MINE*/null', J('xp_manifest.json')).replace('/*@XP_WORDS*/null', J('xp_words.json')).replace('/*@FRONTLINES*/null', J('front_lines.json')).replace('/*@BY_WORDS*/null', J('by_words.json')).replace('/*@NOWEBP*/null', J('no_webp_ids.json')).replace('/*@PHONE*/null', J('phone_copies.json')).replace('/*@FARMVID*/null', J('farm_videos.json')).replace('/*@BIOPIC*/null', BIOPIC).replace('/*@STGO*/null', J('stage_outlines.json')).replace('/*@TRL*/null', J('trails.json')).replace('/*@BIOX*/null', J('bio_extra_2026.json')).replace('/*@LPG*/null', J('listing_pages.json')).replace('/*@GAL9*/null', J('place_gallery.json')).replace('/*@PASTSETS*/null', J('past_sets.json')).replace('/*@PWIN*/null', J('place_window.json')).replace('/*@GP15*/null', J('guide_photos_dec15.json')).replace('/*@GMS15*/null', J('guide_ms15.json')).replace('/*@GHW15*/null', J('guide_hero_words.json')).replace('/*@GR15*/null', J('guide_rot15.json')).replace('/*@PGAL17*/null', J('place_gal17.json')).replace('/*@PARTNERS15*/null', J('partners15.json')).replace('/*@CAMPDISCS*/null', J('camp_discs.json')).replace('/*@MSG*/null', J('ms_guides.json')).replace('/*@DUPES*/null', J('dupes.json')).replace('/*@MAP_ICONS*/null', J('map_icons.json')).replace('/*@NAME_BOXES*/null', J('name_boxes.json')).replace('/*@NAME_PATHS*/null', J('name_paths.json')).replace('/*@AMEN_ICONS*/null', J('amen_icons.json')).replace('/*@CARDS*/null', CARDS).replace('/*@BUILD_CARDS*/null', J('build_cards.json')).replace('/*@KINDS26*/null', J('kinds_2026.json')).replace('/*@GPH*/null', J('guide_photos.json')).replace('/*@DRBIO*/null', J('drink_bios_dec03.json')).replace('/*@DRLOGO*/null', J('drink_logos_dec03.json')).replace('/*@DRLINE*/null', J('drink_lines_dec04.json')).replace('/*@GUIDE_ED_Z*/null', J('guide_ed_zale_dec04.json')).replace('/*@PKJS*/', open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../lineup_2027_r1/build/pick.js')).read()).replace('/*@PKCSS*/null', json.dumps((lambda s: s[s.find('.pk-b{'):s.find('}', s.find('.pk-only{'))+1])(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../lx/lx.css')).read()))).replace('/*@BILL*/null', BILL)
os.makedirs(os.path.join(ROOT, 'pages'), exist_ok=True)
open(os.path.join(ROOT, 'pages', 'places.js'), 'w', encoding='utf-8').write(js)
open(os.path.join(ROOT, 'pages', 'places.css'), 'w', encoding='utf-8').write(rd('places.css'))
# The two small stubs that stay on the main page live in src/ (Site Build's source split, Dec 6): this tool writes them there and
# never touches index.html. Next step is always `python3 tools/site_src.py build` (it inlines the stubs and minifies pages/places.*).
for name, body in (('1150-pk-places-ld.css', rd('stub.css')), ('1160-pk-places-stub.js', rd('stub.js'))):
    open(os.path.join(ROOT, 'src', 'blocks', 'farm', name), 'w', encoding='utf-8').write(body.strip('\n') + '\n')
print('pages/places.js', len(js), '+ stubs in src/blocks; now run: python3 tools/site_src.py build')
