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
s = open(IDX, encoding='utf-8').read()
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
# Dec 4 (Zale: 'this is a wart'): Home's Lush Camp shape starts with a stray square off the farm's west edge; drop it for the Farm (row to design_home)
_hh=json.loads(HH); _ls=_hh.get('shapes',{}).get('lushcamp','')
if _ls.startswith('M603,2247'): _hh['shapes']['lushcamp']=_ls[_ls.index('Z')+1:]
_gv=_hh['shapes'].get('grove','')
_gold='M1305,2358 1295,2362 1292,2380 1282,2394 1221,2425 1190,2427 1188,2439 1175,2448 1175,2469 1171,2473 1158,2473 1154,2469 1154,2461 1148,2462 '
if _gv.startswith(_gold): _hh['shapes']['grove']='M1305,2358 1292,2380 1280,2394 1240,2414 1204,2432 1176,2446 1152,2460 1148,2462 '+_gv[len(_gold):]   # Dec 4 (Zale: the edge doesn't match the line): Grove's north edge follows the map's dashed boundary
HH=json.dumps(_hh)
J = lambda f: json.dumps(json.load(open(os.path.join(D, f), encoding='utf-8')), ensure_ascii=False, separators=(',', ':'))

# Dec 2 (Zale): the Music guide reads the Lineup page's bill (data.json yearBill, which the runtime copy drops): name and poster tier only, in the bill's own order, re-read on every build
try:
    _D = json.load(open(os.path.join(os.path.dirname(__file__), '..', '..', 'data.json'), encoding='utf-8'))
    _Y = str(_D.get('year') or '2026'); _B = (_D.get('yearBill') or {}).get(_Y) or []
    BILL = json.dumps({'y': _Y, 'b': [[r.get('n', ''), r.get('t') or 4] for r in _B]}, ensure_ascii=False)
except Exception as _e:
    BILL = 'null'
js = rd('places.js').replace('/*@HOODS_HOME*/null', HH).replace('/*@XP_HOME*/null', J('xp_home.json')).replace('/*@XP_MINE*/null', J('xp_manifest.json')).replace('/*@XP_WORDS*/null', J('xp_words.json')).replace('/*@BY_WORDS*/null', J('by_words.json')).replace('/*@MAP_ICONS*/null', J('map_icons.json')).replace('/*@NAME_BOXES*/null', J('name_boxes.json')).replace('/*@NAME_PATHS*/null', J('name_paths.json')).replace('/*@AMEN_ICONS*/null', J('amen_icons.json')).replace('/*@CARDS*/null', J('cards.json')).replace('/*@BUILD_CARDS*/null', J('build_cards.json')).replace('/*@KINDS26*/null', J('kinds_2026.json')).replace('/*@DRBIO*/null', J('drink_bios_dec03.json')).replace('/*@DRLOGO*/null', J('drink_logos_dec03.json')).replace('/*@DRLINE*/null', J('drink_lines_dec04.json')).replace('/*@GUIDE_ED_Z*/null', J('guide_ed_zale_dec04.json')).replace('/*@PKJS*/', open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../lineup_2027_r1/build/pick.js')).read()).replace('/*@PKCSS*/null', json.dumps((lambda s: s[s.find('.pk-b{'):s.find('}', s.find('.pk-only{'))+1])(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../lx/lx.css')).read()))).replace('/*@BILL*/null', BILL)
os.makedirs(os.path.join(ROOT, 'pages'), exist_ok=True)
open(os.path.join(ROOT, 'pages', 'places.js'), 'w', encoding='utf-8').write(js)
open(os.path.join(ROOT, 'pages', 'places.css'), 'w', encoding='utf-8').write(rd('places.css'))
# drop the old inline blocks, then put the stub in their place
for tag, id_ in (('style', 'pk-places-css'), ('script', 'pk-places')):
    s = re.sub(r'<%s id="%s">.*?</%s>\n?' % (tag, id_, tag), '', s, count=1, flags=re.S)
s = put(s, 'style', 'pk-places-ld', rd('stub.css'), r'<script id="pk-home2">.*?</script>')
s = put(s, 'script', 'pk-places-stub', rd('stub.js'), r'<style id="pk-places-ld">.*?</style>')
open(IDX, 'w', encoding='utf-8').write(s)
print('index.html', len(s), 'pages/places.js', len(js))
