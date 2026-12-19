"""Dec 17 (design_studio-465/-470): per-season build data for place series -> lx/watch_eps.json
sh[].sea[y] gets concept_name, photo ([file, pos], web copy in img/), photo_pho_id, makers, caption; sh[].beats[] gets milestones.
Inputs (stream/series_build/, newest draft wins, from Pickathon History): series_seasons_*, series_beats_*, series_seasons_others_*.
A DRAFT name (Zale has not picked) carries options and no concept_name. Caption waits on Copy (blank). Run after build.py, before port.py.
Usage: python3 series_build_data.py"""
import csv, glob, hashlib, json, os, re
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SB = os.path.join(HERE, 'stream', 'series_build')
SHOW = {'Woods': 'Woods Stage', 'Treeline': 'Treeline Stage', 'Galaxy Courtyard': 'Galaxy Courtyard', 'Mt Hood': 'Mt Hood Stage'}   # series name in the CSV -> show title in watch_eps
MAN = {}
for r in csv.DictReader(open(os.path.join(HERE, 'stream', 'posters_manifest_setphotos.csv'), encoding='utf-8-sig')):
    if r['status'] == 'ok': MAN[os.path.basename(r['dropbox_path'])] = r['file']
PHO = {}
pc = os.path.join(HERE, 'stream', 'series_build', 'pho_files.csv')   # pho_id -> basename of the catalog file (written by hand-off from the catalog by the run that staged these rows)
if os.path.exists(pc):
    for r in csv.DictReader(open(pc, encoding='utf-8')): PHO[r['pho_id']] = r['file']

def newest(p):
    fs = sorted(glob.glob(os.path.join(SB, p))); return fs[-1] if fs else None

def web(pho):
    base = PHO.get(pho); f = MAN.get(base) if base else None
    src = os.path.join(REPO, 'tools', 'lineup_2027_r1', 'posters', f) if f else None
    if not src or not os.path.exists(src): return None
    name = hashlib.md5(('sb|' + f).encode()).hexdigest()[:12] + '.jpg'
    out = os.path.join(REPO, 'tools', 'lineup_2027_r1', 'img', name)
    if not os.path.exists(out):
        im = Image.open(src).convert('RGB'); im.thumbnail((780, 780 * 3)); im.save(out, 'JPEG', quality=74, optimize=True, progressive=True)
    return [name, '50% 40%']

W = os.path.join(REPO, 'lx', 'watch_eps.json'); d = json.load(open(W, encoding='utf-8'))
IDX = {s['t']: s for s in d['sh']}
stats = {'seasons': 0, 'named': 0, 'photo': 0, 'drafts': 0, 'beats': 0, 'no_show': set()}
for f in [x for x in (newest('series_seasons_dec17_draft*.csv'), newest('series_seasons_others_dec17_draft*.csv')) if x]:
    for r in csv.DictReader(open(f, encoding='utf-8-sig')):
        sh = IDX.get(SHOW.get(r['series'], r['series'])) or IDX.get(r['series'])
        if not sh: stats['no_show'].add(r['series']); continue
        sea = sh['sea'].setdefault(r['year'], {}); stats['seasons'] += 1
        draft = (r.get('name_status') or '').startswith('DRAFT')
        nm = (r.get('concept_name') or r.get('season_name') or '').strip()
        b = {'ply_id': r['ply_id'], 'makers': (r.get('makers_line') or '').strip(), 'caption': ''}
        if nm and not draft: b['concept_name'] = nm; stats['named'] += 1
        if draft: b['name_options'] = [r[k] for k in ('option_1', 'option_2', 'option_3') if r.get(k)]; stats['drafts'] += 1
        if r.get('photo_pho_id'):
            b['photo_pho_id'] = r['photo_pho_id']; ph = web(r['photo_pho_id'])
            if ph: b['photo'] = ph; stats['photo'] += 1
        sea['build'] = b
# Dec 18 (design_studio-479, pickathon_history-204): Zale's settled season names, by PLY id, win over any earlier or DRAFT name.
# A season with no row here and no build keeps "Season YEAR" alone (Galaxy Barn 2006-19, Lucky Barn before 2024).
cn = newest('concept_names_dec15*.csv'); applied = 0; cn_miss = []
if cn:
    PLYB = {b['ply_id']: (sh, y, b) for sh in d['sh'] for y, sea in sh['sea'].items() for b in [sea.get('build')] if b and b.get('ply_id')}
    for r in csv.DictReader(open(cn, encoding='utf-8-sig')):
        nm = r['concept_name'].strip()
        if not nm: continue
        hit = PLYB.get(r['ply_id'])
        if hit:
            hit[2]['concept_name'] = nm; hit[2].pop('name_options', None); applied += 1; continue
        sh = IDX.get(SHOW.get(r['place'], r['place'])) or IDX.get(r['place'])
        if not sh or r['year'] not in sh['sea']: cn_miss.append((r['place'], r['year'])); continue
        b = sh['sea'][r['year']].setdefault('build', {'ply_id': r['ply_id'], 'makers': '', 'caption': ''}); b['concept_name'] = nm; b.pop('name_options', None); applied += 1
stats['names_applied'] = applied; stats['names_no_season'] = sorted(set(cn_miss))
bf = newest('series_beats_dec17_draft*.csv')
if bf:
    for sh in d['sh']: sh.pop('beats', None)
    for r in csv.DictReader(open(bf, encoding='utf-8-sig')):
        sh = IDX.get(SHOW.get(r['series'], r['series']))
        if not sh: stats['no_show'].add(r['series']); continue
        sh.setdefault('beats', []).append({'y': r['year'], 'text': r['beat'], 'kind': r['beat_kind'], 'ply_id': r['ply_id'], 'source': r['source']}); stats['beats'] += 1
rf = newest('series_readme_facts_dec17_draft*.csv')
if rf:
    for r in csv.DictReader(open(rf, encoding='utf-8-sig')):
        sh = IDX.get(SHOW.get(r['series'], r['series']))
        if sh: sh.setdefault('facts', []).append({'kind': r['kind'], 'name': r['name'], 'fact': r['fact'], 'years': r['years'], 'source': r['source']})
json.dump(d, open(W, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({k: (sorted(v) if isinstance(v, set) else v) for k, v in stats.items()})
