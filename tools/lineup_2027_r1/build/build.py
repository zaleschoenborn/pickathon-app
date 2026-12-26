import shutil
import json, base64, io, os, html, re, csv
import sys as _sys_wd; _sys_wd.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import withdrawn as _wd; _wd.install()   # Copy's withdrawn subjects show no Copy or research text (copy_review-657)
import atexit as _ax_wd; _ax_wd.register(_wd.report)
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__)) + '/'
REPO = os.path.abspath(ROOT + '../../../') + '/'
APP = os.environ.get('PK_APP', REPO)
if not APP.endswith('/'): APP += '/'
LOGOS = os.path.abspath(ROOT + '../art/logos_nov20') + '/'   # Artwork's final year logos (site_ready_nov20), used until Site Build puts them in i/
# an act's current name (stream/renamed_acts.csv) is put on by rename_acts.py as the last step. Lineup's roster, the class table and the stories
# still join on the earlier one, so the site data is read with it here.
_rawd = open(APP + 'data.json', encoding='utf-8').read()
for _r0 in __import__('csv').DictReader(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stream/renamed_acts.csv'), encoding='utf-8')): _rawd = _rawd.replace(_r0['now'], _r0['was'])
d = json.loads(_rawd)
# Dec 6 (video_catalog-57): drop site clips the live Video Ledger marks not usable (fragments, raw cuts), unless the same video id has a usable row
def _vidkey(u):
    u = str(u or ''); m = re.search(r'(?:v=|youtu\.be/)([A-Za-z0-9_-]{11})', u) or re.search(r'vimeo\.com/(\d+)', u)
    return m.group(1) if m else ''
_NOTUSE = set()
if os.path.exists(ROOT + 'ledger/video_status_live.csv'):
    _ok, _bad = set(), set()
    for _q in csv.DictReader(open(ROOT + 'ledger/video_status_live.csv', encoding='utf-8-sig')):
        _k = _vidkey(_q.get('video_url'))
        if _k: (_bad if _q.get('status') == 'not usable' else _ok).add(_k)
    _NOTUSE = _bad - _ok
    if os.path.exists(ROOT + 'stream/not_pickathon_videos_dec23.csv'):   # Dec 23 (ds-1106): not filmed at Pickathon, never on the site
        _NOTUSE |= {_q['youtube_id'] for _q in csv.DictReader(open(ROOT + 'stream/not_pickathon_videos_dec23.csv', encoding='utf-8-sig')) if _q.get('youtube_id')}
    _n0 = len(d['videos'])
    d['videos'] = [v for v in d['videos'] if str(v.get('vm') or v.get('id') or '') not in _NOTUSE]
    print('ledger: dropped %d site clips the Video Ledger marks not usable' % (_n0 - len(d['videos'])))
d['yearLogo']['2024'] = 'i/y24-logo.webp'  # Artwork site_ready_nov20
# 2026 reel override (Nov 20): planned order, hashes from Video Catalog (Projects: requests_from_video_catalog.md)
_bill26 = {x['n']: x for x in d['yearBill']['2026']}
_old26 = {x['n']: x for x in d['yearReel']['2026']}
def _r(n, v, sg, img=None, k=None, l=None):
    o = _old26.get(n, {}); b = _bill26.get(n, {})
    return {'i': o.get('i') or img, 'n': n, 'k': o.get('k') or k or '', 'l': o.get('l', '') if l is None else l, 'v': v, 'sg': sg, 's': ''}
d['yearReel']['2026'] = [
    _r('Shakey Graves', 'https://vimeo.com/1245618981/afde1d24f0#t=66s', 'Slab Sessions'),
    _r('Clinton Fearon', 'https://vimeo.com/1245301525/4ec4515abc#t=13s', 'Vision · Edge'),
    _r('Mercury', 'https://vimeo.com/1245564929/7f8804efef', 'Pumphouse', 'i/y26b-mercury.jpg', '', ''),
    _r('The Brothers Comatose', 'https://vimeo.com/1245294472/c9d8505b93#t=27s', 'Blue Mountain · Edge'),
    _r('Acid King', 'https://vimeo.com/1245599737/13ac40e56a#t=14s', 'Slab Sessions'),
    _r('D.K. Harrell', 'https://vimeo.com/1245303026/05fd8141e3', 'Edge', 'i/y26b-dkharrell.jpg', '', ''),
    _r('Terror/Cactus', 'https://vimeo.com/1245571982/62d4730022', 'Pumphouse', 'i/y26b-terrorcactus.jpg', '', ''),
    _r('El Khat', 'https://vimeo.com/1245308321/c6c011b8dc#t=44s', 'DjAdja · Edge'),
    _r('Ben Chapman', 'https://vimeo.com/1245552924/0368ffcfba#t=23s', 'Pumphouse'),
    _r('Hudson Freeman', 'https://vimeo.com/1245605099/1bf662799d', 'Slab Sessions', 'i/y26b-hudsonfreeman.jpg', '', ''),
]
_cache = {}

# ---------- live class table (v159) + extra photos from the photo catalog ----------
import csv, re as _re
def _n(x):
    x = x.lower().replace('&', 'and').strip()
    if x.startswith('the '): x = x[4:]
    return _re.sub(r'[^a-z0-9]', '', x)
_CAP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cap_colors.json')))  # caption color per year, sampled for 4.5:1 on that year's panel
_CT = os.environ.get('PK_CLASS_TABLE') or max(__import__('glob').glob(ROOT + 'class_table_*_v*.csv'), key=lambda f: int(re.search(r'_v(\d+)\.csv$', f).group(1)))   # Dec 23: the newest copied class table (copy of the one master/CLASS_TABLE_CURRENT.txt names; v207 now)   # Dec 21: v206, named by master/CLASS_TABLE_CURRENT.txt  # Dec 15 (design_lineup_watch audit): copy of the live table named by _catalogs/master/CLASS_TABLE_CURRENT.txt (v198)  # r96: copy of the live table named by _catalogs/master/CLASS_TABLE_CURRENT.txt (v196, Dropbox server_modified 2026-12-01 04:43Z); refresh from the pointer every build
_IDX = {(_n(r['act']), r['year']): r for r in csv.DictReader(open(_CT, encoding='utf-8-sig'))}
_M = {'Discovery': 'disc', 'Legend': 'leg', 'Deep cut': 'deep'}
_ALIAS = {'shainbrendan': 'shainbrenden',   # one act, ART-001062; Lineup (re #90, Dec 1): Shain Brenden prints, Brendan is a WordPress typo
          '2mangentlemanband': 'twomangentlemenband', '79ersgang': '79rsgang', 'billystringsdonjulin': 'billystrings',
          'bonnieprincebillythecairogang': 'bonnieprincebilly', 'brownoutbrownsabbath': 'brownoutpresentsbrownsabbath',
          'brucemolskyband': 'brucemolsky', 'deryayildirim': 'deryayldrm', 'destroyersolo': 'destroyer',
          'hungermtboys': 'hungermountainboys', 'johndoethesadies': 'sadies', 'kurtviletheviolators': 'kurtvile',
          'laurielewistomrozumandtomsauber': 'laurielewis', 'leefieldstheexpressions': 'leefields',
          'thequebesistersband': 'quebesisters', 'tysegallthemuggers': 'tysegall', 'whiteymorgan': 'whiteymorganthe78s',
          'darolangerscottnygaard': 'darolanger',
          # Lineup's act join (Nov 20 13:19 note): same act, page already in the build
          'michaelnau': 'cottonjones', 'sethandmay': 'daisymaysethbernard', 'kevinburke': 'kevinburkecaseyneill',
          'caseyneill': 'kevinburkecaseyneill', 'cahalenmorrisoncountryhammer': 'cahalenmorrisoneliwest',
          # r21: name variants of the pages above (Lineup's Nov 20 join)
          'altingn': 'altngn', 'calebklauderband': 'calebklauder', 'calebklaudercountryband': 'calebklauder', 'calebreeb': 'calebklauderreebwillms',
          'lostbayouramblersftgordongano': 'lostbayouramblers'}

# ---------- every year matches Lineup By Year (Zale, Nov 21): the live lineup decides who is on each year ----------
# Copy of the live file: build/lineup_115b.json (draft 115b, CURRENT.md CONFIRMED by Lineup Nov 20). Re-copy when Lineup posts a new draft.
import unicodedata as _ud
def _fold(x):
    x = _ud.normalize('NFKD', x).encode('ascii', 'ignore').decode().lower().replace('&', 'and').strip()
    if x.startswith('the '): x = x[4:]
    return _re.sub(r'[^a-z0-9]', '', x)
def _ak(x):
    k = _re.sub('[^a-z0-9]', '', x.lower()); k = _ALIAS.get(k, k)
    return k[3:] if k.startswith('the') and len(k) > 5 else k
_LUB = json.load(open(ROOT + 'lineup_115b.json', encoding='utf-8'))['rows']
_CATC = {'DJs': 'DJ'}
# held until Lineup rules (design_lineup_artist-24): each looks like the same act as another row that year, so adding it would print the act twice
_HOLD = {('2006', 'C.J. Chenier'), ('2006', 'juanita family'), ('2008', 'Darol Anger and Scott Law'), ('2009', 'John Doe'),
         ('2014', 'Cahalen Morrison'), ('2014', 'Leroy Thomas'), ('2016', 'Myke Bogan and Blossom')}
ROSTER_LOG = {'added': [], 'dropped': [], 'renamed': [], 'held': []}
RENAMED = []
_CTG = {(_n(r['act']), r['year']): (r.get('genre_primary') or '').strip().lower() for r in csv.DictReader(open(_CT, encoding='utf-8-sig'))}
for _y in sorted(d['yearBill']):
    _L = [r for r in _LUB if r['year'] == _y and r['kind'] == 'act']
    if not _L: continue
    _bill = d['yearBill'][_y]; _used = set(); _keep = {}; _add = []
    for _r in _L:
        _m = next((_i for _i, _b in enumerate(_bill) if _i not in _used and _fold(_b['n']) == _fold(_r['act'])), None)  # exact spelling first
        if _m is None:
            _m = next((_i for _i, _b in enumerate(_bill) if _i not in _used and _ak(_b['n']) == _ak(_r['act'])), None)  # then billing aliases
        if _m is not None:
            _used.add(_m); _b = _bill[_m]
            if _b['n'] != _r['act']:
                # spelling differs from Lineup (accents, 'and' vs '&', billing name): logged, not renamed here,
                # because page ids, photos and clips are keyed on the site's spelling. Fix at the source (Lineup / data.json).
                ROSTER_LOG['renamed'].append((_y, _b['n'], _r['act']))
            _keep[_m] = _b
        elif (_y, _r['act']) in _HOLD or any(_fold(_x['n']) == _fold(_r['act']) for _x in _add):
            ROSTER_LOG['held'].append((_y, _r['act']))
        else:
            _e = {'n': _r['act'], 'k': 'none', 'g': '', 'm': 0.0, 't': 4}
            if _r['lineup'] != 'Music':
                _e.update(c=_CATC.get(_r['lineup'], _r['lineup']), lu=_r['lineup'], f=1)
            else:
                _e['g'] = _CTG.get((_n(_r['act']), _y), '')
            _add.append(_e); ROSTER_LOG['added'].append((_y, _r['lineup'], _r['act']))
    ROSTER_LOG['dropped'] += [(_y, _b['n']) for _i, _b in enumerate(_bill) if _i not in _used]
    # keep the printed order of everything that stays; lineup acts the site lacked go after it
    d['yearBill'][_y] = [_keep[_i] for _i in sorted(_keep)] + _add
CLASS_CHANGED = []
for _y, _bill in d['yearBill'].items():
    for _a in _bill:
        _r = _IDX.get((_n(_a['n']), _y))
        if not _r or _a.get('c'): continue
        _music = _r.get('lineup', '').strip() == 'Music'  # Artist Classification (Nov 20): classes and magnitudes only for lineup = Music
        # TODAY model: class (= class_today) + legend_flag_today + magnitude_dec. Never class_booking.
        _k = 'leg' if (_r.get('legend_flag_today', '').strip().lower() == 'yes' and _r['class'].strip() != 'Discovery') else _M.get(_r['class'].strip(), 'none')   # Dec 21 (Zale 09:25, and Nov 23 earned first): both flags keeps Discovery
        # BOOKING model: class_booking + legend_flag_booking + at_festival_magnitude_dec. Never class.
        _kb = 'leg' if _r.get('legend_flag_booking', '').strip().lower() == 'yes' else _M.get(_r['class_booking'].strip(), 'none')
        if not _music: _k = _kb = 'none'
        if _k != _a['k']: CLASS_CHANGED.append((_y, _a['n'], _a['k'], _k))
        _a['k'] = _k; _a['kb'] = _kb
        try: _a['m'] = float(_r['magnitude_dec'] or 0)
        except ValueError: pass
        try: _a['mb'] = float(_r['at_festival_magnitude_dec']) if _music and _r['at_festival_magnitude_dec'].strip() else None
        except ValueError: _a['mb'] = None
# 2026 poster order = printed poster (poster_order_by_year_1999_2026.md): ten top-tier names in that order, then everyone else in data order.
# The combined row 'Meridian Brothers, Mexican Institute of Sound' is the same two acts already listed separately: drop it so no act prints twice.
_P26 = ['Steve Earle', 'Thee Sinseers', 'Built to Spill', 'The Womack Sisters', 'Mexican Institute of Sound', 'Marcos Valle', 'The Brothers Comatose', 'Meridian Brothers', 'The Altons', 'Shakey Graves']
_b26 = [a for a in d['yearBill']['2026'] if a['n'] != 'Meridian Brothers, Mexican Institute of Sound']
_top = [next(a for a in _b26 if _n(a['n']) == _n(p)) for p in _P26 if any(_n(a['n']) == _n(p) for a in _b26)]
d['yearBill']['2026'] = _top + [a for a in _b26 if a not in _top]
# reel class labels follow the same live table (v159); Neither prints no class
_LAB = {'Discovery': 'Discovery', 'Legend': 'Legend', 'Deep cut': 'Deep cut'}
for _r26 in d['yearReel'].get('2026', []):
    _row = _IDX.get((_n(_r26['n']), '2026'))
    _lab = ('Legend' if (_row.get('legend_flag_today','').strip().lower()=='yes' and _row['class'].strip() != 'Discovery') else _LAB.get(_row['class'].strip(), '')) if _row else ''   # Dec 21: both flags keeps Discovery
    _g = (_r26.get('k') or '').split(' · ')
    _genre = _g[1] if len(_g) > 1 else ''
    _r26['k'] = (_lab + (' · ' + _genre if _genre and _lab else '')) if _lab else ''
EXTF = {}
for _y, _acts in json.load(open(ROOT + 'ext_photos.json')).items():
    for _n2, _v in _acts.items():
        d['yearPhotos'].setdefault(_y, {})[_n2] = {'i': _v['i'], **({'s': _v['s']} if _v.get('s') else {})}
        EXTF[_v['i']] = _v['f']

import hashlib
OUT = os.environ.get('PK_OUT', os.path.abspath(ROOT + '..') + '/')
if not OUT.endswith('/'): OUT += '/'
os.makedirs(OUT + 'img', exist_ok=True)
def _src(path):
    if path.startswith('ext/'): return ROOT + path
    if path.startswith('i/') and os.path.exists(LOGOS + path[2:]): return LOGOS + path[2:]
    return APP + path
def img(path, w=780, q=74, fmt='JPEG'):
    key = (path, w, fmt)
    if key in _cache:
        return _cache[key]
    ext = {'PNG': 'png', 'WEBP': 'webp'}.get(fmt, 'jpg')
    # Dec 25 (site_qa-29): the year posters and logos have a see-through background; saved as JPEG it came out as black and white blocks.
    # They are laid on the year's own paper color first (a new name, so no visitor keeps the old copy).
    _yart = _re.match(r'i/y(\d\d)-(?:poster|logo|circle)\.webp$', str(path)) if fmt == 'JPEG' else None
    _salt = ('|%d' % os.path.getsize(_src(path))) if str(path).startswith('ext/') else ''  # r33: a replaced ext/ file gets a fresh copy
    if _yart: _salt += '|paper'
    name = 'img/%s.%s' % (hashlib.md5(('%s|%s|%s' % key + _salt).encode()).hexdigest()[:12], ext)
    if not os.path.exists(OUT + name):
        im = Image.open(_src(path))
        if fmt == 'PNG':
            im = im.convert('RGBA'); im.thumbnail((w, w * 3)); im.save(OUT + name, 'PNG', optimize=True)
        elif fmt == 'WEBP':
            im = im.convert('RGBA'); im.thumbnail((w, w * 3)); im.save(OUT + name, 'WEBP', quality=90, alpha_quality=95, method=6)
        else:
            if _yart:
                _yb = d['yearBrand'].get(('19' if _yart.group(1) == '99' else '20') + _yart.group(1)) or {}
                im = im.convert('RGBA'); _pc = _yb.get('band') if _yart.group(1) == '12' else _yb.get('paper')   # 2012's art is pale: it sits on that year's brown, as on its badge
                _bg = Image.new('RGBA', im.size, _pc or '#F2EDE3'); _bg.alpha_composite(im); im = _bg
            im = im.convert('RGB'); im.thumbnail((w, w * 3)); im.save(OUT + name, 'JPEG', quality=q, optimize=True, progressive=True)
    _cache[key] = name
    return name

def b64(path, mime):
    return 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())

E = html.escape
def _aslug(x):
    return _re.sub('[^a-z0-9]', '', x.lower()) if False else __import__('re').sub('[^a-z0-9]', '', x.lower())  # artist page id key (Nov 20: names open their page)
GEN = {g['id']: g['n'] for g in d['genres']}
GSHORT = {'indie': 'Indie rock', 'folk': 'Folk', 'soul': 'Soul', 'global': 'Global', 'country': 'Country',
          'bluegrass': 'Bluegrass', 'jazz': 'Jazz', 'psych': 'Psych', 'punk': 'Punk', 'hiphop': 'Hip-hop', 'experimental': 'Experimental'}
KLAB = {'disc': 'Discovery', 'leg': 'Legend', 'deep': 'Deep cut', 'none': ''}

# r42 (Zale, Nov 22): the 15-tag Music list from Artist Classification (class table genre_tags / genre_primary; first tag = primary, "|" splits,
# never split on commas). Each act has 1 to 3 tags; a picker matches ANY tag. Acts with no tag keep the old one-word genre.
# r121 (Dec 2): Artist Classification renamed the 15 Music tags (v194+: 'Alt-country & Americana', 'Singer-songwriter', 'Soul, R&B & hip-hop' ...);
# the fixed list here was stale, so acts with new tags lost their genre, their chips and "If you like" (258 of 1,110 pages). The list is now
# READ from the class table: Music tags carried by 20+ rows, most first. Rows still on a retired tag map to its successor (listed for AC).
_TOLD = {'Folk & songwriters': 'Singer-songwriter', 'Country & Americana': 'Alt-country & Americana', 'Bluegrass & string band': 'Bluegrass & old-time',
         'Soul, funk & R&B': 'Soul, R&B & hip-hop', 'Hip-hop': 'Soul, R&B & hip-hop', 'Experimental & jams': 'Psychedelic & jams',
         'Cajun & zydeco': 'Cajun, zydeco & brass', 'Brass & Mardi Gras': 'Cajun, zydeco & brass', 'Indie rock & pop': 'Indie rock',
         'Electronic & dance': 'Electronic & experimental', 'African & global': 'Latin & global', 'Latin': 'Latin & global'}
# Zale, Dec 2: the picker keeps the familiar words and order. The class table's current tags fold onto them (Hip-hop and African & global are no
# longer separate tags in the table, so they sit under Soul, funk & R&B and Latin & global).
_PF = {'Singer-songwriter': 'Folk & songwriters', 'Indie folk': 'Folk & songwriters', 'Folk & songwriters': 'Folk & songwriters',
       'Alt-country & Americana': 'Country & Americana', 'Country & honky-tonk': 'Country & Americana', 'Country & Americana': 'Country & Americana',
       'Indie rock': 'Indie rock', 'Indie rock & pop': 'Indie rock', 'Indie pop': 'Indie pop',
       'Bluegrass & old-time': 'Bluegrass & string band', 'Bluegrass & string band': 'Bluegrass & string band',
       'Soul, R&B & hip-hop': 'Soul, funk & R&B', 'Soul, funk & R&B': 'Soul, funk & R&B', 'Hip-hop': 'Soul, funk & R&B',
       'Psychedelic & jams': 'Psychedelic & jams', 'Experimental & jams': 'Psychedelic & jams',
       'Electronic & experimental': 'Electronic & experimental', 'Electronic & dance': 'Electronic & experimental',
       'Punk & heavy': 'Punk & heavy', 'Blues': 'Blues', 'Jazz': 'Jazz',
       'Latin & global': 'Latin & global', 'Latin': 'Latin & global', 'African & global': 'Latin & global',
       'Cajun, zydeco & brass': 'Cajun, zydeco & brass', 'Cajun & zydeco': 'Cajun, zydeco & brass', 'Brass & Mardi Gras': 'Cajun, zydeco & brass'}
TAGS15 = ['Folk & songwriters', 'Country & Americana', 'Indie rock', 'Indie pop', 'Bluegrass & string band', 'Soul, funk & R&B', 'Psychedelic & jams',
          'Electronic & experimental', 'Punk & heavy', 'Blues', 'Jazz', 'Latin & global', 'Cajun, zydeco & brass']
_TG = {}
for _r in csv.DictReader(open(_CT, encoding='utf-8-sig')):
    _t = list(dict.fromkeys(_PF.get(t.strip(), '') for t in (_r.get('genre_tags') or '').split('|')))
    _t = [t for t in _t if t in TAGS15]
    if not _t: continue
    for _nm in (_r.get('act'), _r.get('lineup_act')):
        if _nm:   # Dec 11 (Zale: why no "If you like"?): "The Black Lillies" and "Black Lillies" are one act, so file the tags under both
            _TG.setdefault(_aslug(_nm), _t); _TG.setdefault(_re.sub('^the', '', _aslug(_nm)), _t); _TG.setdefault('the' + _re.sub('^the', '', _aslug(_nm)), _t)
def tags_of(n):
    return _TG.get(_aslug(n), [])
def gp_n(n, fb=''):  # primary tag for a name, else the old one-word genre
    t = tags_of(n); return t[0] if t else fb
def gall_n(n, fb=''):  # every tag, "|"-joined, for data-g
    t = tags_of(n); return '|'.join(t) if t else fb
def gp_a(a): return gp_n(a['n'], GSHORT.get(a.get('g'), ''))
def gall_a(a): return gall_n(a['n'], GSHORT.get(a.get('g'), ''))
def gopts(acts):  # the tags in view, most acts first, then A to Z
    c = {}
    for a in acts:
        for t in (tags_of(a['n']) or [GSHORT.get(a.get('g'), '')]):
            if t: c[t] = c.get(t, 0) + 1
    return [t for t, _ in sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))]

# ---------- data ----------
bill24 = [x for x in d['yearBill']['2024'] if x.get('g')]
yp24 = d['yearPhotos']['2024']
KORD = {'disc': 0, 'leg': 1, 'deep': 2, 'none': 3}
today24 = sorted(bill24, key=lambda x: (-(x.get('m') or 0), KORD[x['k']], x['n']))
top10 = today24[:10]
rest = today24[10:]
cnt = {k: sum(1 for x in bill24 if x['k'] == k) for k in ['disc', 'leg', 'deep', 'none']}
HASVID = {'Geese', 'Bonnie "Prince" Billy', 'Durand Jones', 'Elephant Revival', 'Adi Oasis'}
POS = {'Geese': '78% 40%', 'Courtney Barnett': '55% 30%', 'Elephant Revival': '60% 40%', 'Bonnie "Prince" Billy': '50% 45%',
       'New Constellations': '70% 40%', 'Durand Jones': '50% 30%', 'Searows': '60% 40%', 'LA LOM': '70% 45%',
       'Adi Oasis': '62% 40%', 'Jess Williamson': '45% 35%'}
TOPIMG = {'Geese': 'i/y24p-geese.jpg', 'Bonnie "Prince" Billy': 'i/y24h-bonnie.jpg'}

bill19 = [x for x in d['yearBill']['2019'] if x.get('g')]
today19 = sorted([x for x in bill19 if x['k'] != 'none'], key=lambda x: (-(x.get('m') or 0), KORD[x['k']], x['n']))

def poster_lines(acts, mode):
    """acts in display order -> list of (cls, [names]) lines in poster rhythm"""
    names = [a['n'].upper().replace('"', '”').replace(' ”', ' “', 1) if '"' in a['n'] else a['n'].upper() for a in acts]
    names = [n.replace('BONNIE ”PRINCE” BILLY', 'BONNIE “PRINCE” BILLY') for n in names]
    out = []
    out.append(('l1', names[0:1])); out.append(('l1', names[1:2]))
    out.append(('l2', names[2:3])); out.append(('l2', names[3:4]))
    i = 4
    for size, per, rows in (('l3', 2, 3), ('l4', 3, 4)):
        for _ in range(rows):
            if i >= len(names): break
            row = []; chars = 0
            lim = 30 if size == 'l3' else 44
            while i < len(names) and len(row) < per and chars + len(names[i]) <= lim:
                row.append(names[i]); chars += len(names[i]) + 3; i += 1
            if not row:
                row = [names[i]]; i += 1
            out.append((size, row))
    return out, len(names) - i

_ORIG = {}
def ctag(k):
    return KLAB.get(k, '')  # kept as a hidden data-c attribute for check_classes.py; the poster prints NO class words (Zale, Nov 20 12:25)
def poster_html(lines, tags=None):
    tags = tags or {}
    h = ''
    for cls, row in lines:
        h += '<div class="pl %s" style="--n:%d">%s</div>' % (cls, sum(len(n) for n in row) + 3 * (len(row) - 1), '<span class="dot">•</span>'.join('<span data-c="%s" data-art="%s" data-an="%s">%s</span>' % (tags.get(n, ''), _aslug(n), E(_ORIG.get(n, n)), E(n)) for n in row))
    return h


import html as _h
def vimeo_parts(u):
    m = _re.search(r'vimeo\.com/(?:video/)?(\d+)(?:/([0-9a-f]+))?', u or '')
    if not m: return '', ''
    t = _re.search(r'#t=(\d+)s', u or '')
    return m.group(1), (m.group(2) or '') + ('|' + t.group(1) if t else '')
def clip_ring(url, sz=''):
    """Transparent play ring (Zale, Nov 17). Carries the clip; the page's own overlay plays it embedded."""
    if not url: return ''
    return ('<span class="ring %s" data-clip="%s" role="button" tabindex="0" aria-label="Play clip">'
            '<svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg></span>') % (sz, _h.escape(url, quote=True))
_YR20 = json.load(open(ROOT + 'ext/year_reel_nov20.json', encoding='utf-8'))   # Dec 2: the hand-picked year reels as of Nov 20
def reel_slides(y):
    out = []
    for r in d['yearReel'].get(y, []):
        if not r.get('i') or not loc(r['i']) or 'poster' in r['i']: continue
        g = (r.get('k') or '').split(' · ')
        out.append({'i': img(r['i'], 1100, 80), 'raw': r['i'], 'n': r['n'], 'k': g[0] if g else '', 'g': g[1] if len(g) > 1 else '',
                    'l': r.get('l', ''), 'clip': r.get('v', ''), 'sg': r.get('sg', '')})
    return out

def play(sz=''):
    return '<span class="ring %s" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg></span>' % sz

# r31 (Nov 21): a play ring on a card plays a song. Best single song per act (never a full set or A Concert A Day), by views.
def _vstart(v):  # r102: a full set opens at its start time, as the site's own player expects (YouTube &t=Ns, Vimeo #t=Ns)
    u = _vurl(v)
    if not u or not v.get('t'): return u
    return u + ('#t=%ds' % v['t'] if 'vimeo' in u else '&t=%ds' % v['t'])
def _vurl(v):
    if v.get('vm'): return 'https://vimeo.com/%s%s' % (v['vm'], ('/' + v['vh']) if v.get('vh') else '')
    return 'https://www.youtube.com/watch?v=%s' % v['id'] if _re.match(r'^[A-Za-z0-9_-]{11}$', str(v.get('id', ''))) else ''
CLIPY, CLIPA = {}, {}
for _v in sorted(d['videos'], key=lambda v: -(v.get('v') or 0)):
    if _v.get('f') or _v.get('cad') or 'full set' in str(_v.get('s', '')).lower() or not _v.get('a') or not _v.get('y'): continue
    _u = _vurl(_v)
    if not _u: continue
    _kslug = ''.join(ch for ch in _ud.normalize('NFD', _v['a'].lower()) if ch.isalnum())
    CLIPY.setdefault((_kslug, str(_v['y'])), _u); CLIPA.setdefault(_kslug, _u)
# r33 (Nov 21): the Video Ledger (Video Catalog, 2,835 rows, synced to Lineup act_id) is the main source: its single songs and
# sessions (Pickathon YouTube, Vimeo with hash, KEXP, Live and Breathing) come first; full sets, podcasts, interviews, outside clips,
# password clips and flagged clips are left out when build/ledger_clips.json is written. data.json clips fill in behind it.
_LC = json.load(open(ROOT + 'ledger_clips.json', encoding='utf-8'))
_LC = [_o for _o in _LC if _vidkey(_o.get('url')) not in _NOTUSE]   # Dec 6 (video_catalog-57)
def _partner(o):  # r36 (Zale, Nov 22): our own clips first, then partners (KEXP, Live & Breathing, Slab, Edge ...)
    t = (o.get('tail') or '') + ' ' + (o.get('title') or '')
    return 1 if ('KEXP' in t or 'Live & Breathing' in t or 'Live and Breathing' in t) else 0
# Dec 2: nm_series_clips.json retired; Spoken, Laugh and Imagine now come straight from the Video Ledger's find index (ledger/make_ledger_clips_v2.py)
_LC.sort(key=lambda o: (_partner(o), 0 if o['kind'] == 'song' else 1, 0 if 'youtu' in o['url'] else 1))
_LY, _LA = {}, {}
for _o in _LC:
    _u = _o['url'].split('&')[0]
    for _nm in {_o['act'], _o['artist'], _o['act_id'].replace('-', ' ')}:
        _ks = ''.join(ch for ch in _ud.normalize('NFD', _nm.lower()) if ch.isalnum())
        _LY.setdefault((_ks, str(_o['y'])), _u); _LA.setdefault(_ks, _u)
CLIPY = {**CLIPY, **_LY}; CLIPA = {**CLIPA, **_LA}
# r73 (Zale, Nov 22 21:53): an artist page's big play button plays every song that act has from that year, as one playlist
CLIPYL = {}
for _o in _LC:
    _u = _o['url'].split('&')[0]; _sg = (_o.get('tail') or '').split(' | ')[-1].strip() if _o.get('tail') else ''
    for _nm in {_o['act'], _o['artist'], _o['act_id'].replace('-', ' ')}:
        _ks = ''.join(ch for ch in _ud.normalize('NFD', _nm.lower()) if ch.isalnum())
        _l = CLIPYL.setdefault((_ks, str(_o['y'])), [])
        if _u not in [x[0] for x in _l]: _l.append((_u, _sg if 0 < len(_sg) < 60 else (_o.get('title') or '')))  # r101: no short song field, keep the ledger title so it can be parsed
# Dec 2 (Zale): one copy of each song per act-year (the ledger holds the same song on YouTube and Vimeo); 'unknown' titles go
def _songkey(name, t):
    nm = ''.join(ch for ch in _ud.normalize('NFD', name.lower()) if ch.isalnum())
    for seg in _re.split(r'\s+[-\u2013\u00b7|]\s+|\s*[|\u00b7]\s*|_-_|-(?=[A-Z])', (t or '').replace('_', ' ')):
        k = ''.join(ch for ch in _ud.normalize('NFD', seg.lower()) if ch.isalpha())
        if not k or k == nm or k.startswith('pickathon') or k in ('live', 'fullset', 'official', 'video') or nm.startswith(k) or k.startswith(nm): continue
        return k[:20]
    return ''
for _key, _l in list(CLIPYL.items()):
    _nm = _key[0]; _seen_s = set(); _out = []
    for _u, _t in _l:
        if (_t or '').strip().lower() in ('unknown', 'untitled'): continue
        _sk = _songkey(_nm, _t) or _u
        if _sk in _seen_s: continue
        _seen_s.add(_sk); _out.append((_u, _t))
    CLIPYL[_key] = _out or _l[:1]
# r57 (Zale, Nov 22 19:57): a year reel plays only that year's recordings; an act not recorded that year gets no reel frame
YURLS = {}
for _v in d['videos']:
    if _v.get('y'):
        _u = _vurl(_v)
        if _u: YURLS.setdefault(str(_v['y']), set()).add(_u.split('&')[0])
for _o in _LC: YURLS.setdefault(str(_o['y']), set()).add(_o['url'].split('&')[0])
_CLIPALIAS = {'Kurt Vile & The Violators': 'Kurt Vile', 'Destroyer (solo)': 'Destroyer', 'Corrinne West & Kelly Joe Phelps': 'Corinne West & Kelly Joe Phelps',
              'Caleb Klauder Band': 'Caleb Klauder'}  # r36: the card's printed name vs the ledger's name for the same act
def clip_for(n, y=None):
    n = _CLIPALIAS.get(n, n)
    k = ''.join(ch for ch in _ud.normalize('NFD', n.lower()) if ch.isalnum())
    return CLIPY.get((k, str(y)), '') if y else CLIPA.get(k, '')

# r41 (Zale, Nov 22): an Archive card plays the act's video from the card's own year (the first year in that class); if that year has none,
# the nearest LATER year; only then an earlier year. Never the act's most-viewed clip from some other year.
def archive_clip(n, y):
    n2 = _CLIPALIAS.get(n, n)
    k = ''.join(ch for ch in _ud.normalize('NFD', n2.lower()) if ch.isalnum())
    yrs = sorted(int(yy) for (kk, yy) in CLIPY if kk == k)
    y = int(y)
    for yy in [y] + [a for a in yrs if a > y] + [a for a in reversed(yrs) if a < y]:
        u = CLIPY.get((k, str(yy)))
        if u: return u
    return ''

def _bold_beat(t, kd=''):
    """Dec 20 (ds-889, master shelf_master_shakey_dec16): key words print bold: a record's title, quoted song titles, chart places."""
    import re as _r2, html as _h2
    out = _h2.escape(t or '', quote=False); keys = []
    m = _r2.match(r"^([A-Z][^,]{1,60}?)(?:,| debuts| reached| reaches| is out| out on| released| RIAA| goes| went| certified)", t or '')
    if m and len(m.group(1).split()) <= 8 and kd in ('rec', 'rank', 'record', 'album', 'origin', 'chart'): keys.append(m.group(1).strip())
    keys += _r2.findall(r"[\u201c\"]([^\u201d\"]{2,60})[\u201d\"]", t or '')
    keys += [x for x in _r2.findall(r"\bNo\. ?\d+\b", t or '')]
    for k in sorted(set(keys), key=len, reverse=True):
        ek = _h2.escape(k, quote=False)
        if ek and ek in out and '<b>' + ek not in out: out = out.replace(ek, '<b>' + ek + '</b>', 1)
    return out

def year_clip(n, y):
    """r57: that year's song for the act, or nothing (never another year's recording)."""
    n2 = _CLIPALIAS.get(n, n); k = ''.join(ch for ch in _ud.normalize('NFD', n2.lower()) if ch.isalnum())
    return CLIPY.get((k, str(y)), '')

def act_queue(n, y):
    """r51 (Zale, Nov 22): the sitewide player takes a list. An Archive card queues the act's own songs across the years:
    its own year first, then later years, then earlier ones. Format: url|caption;;url|caption"""
    n2 = _CLIPALIAS.get(n, n); k = ''.join(ch for ch in _ud.normalize('NFD', n2.lower()) if ch.isalnum())
    yrs = sorted(int(yy) for (kk, yy) in CLIPY if kk == k); y = int(y)
    seen, out = set(), []
    for yy in [y] + [a for a in yrs if a > y] + [a for a in reversed(yrs) if a < y]:
        _L0 = (CLIPYL.get((k, str(yy))) or ([(CLIPY.get((k, str(yy))), '')] if CLIPY.get((k, str(yy))) else []))
        _pf = ('youtu' in out[0].split('|')[0]) if out else (sum(1 for t in _L0 if t[0] and 'youtu' in t[0]) * 2 >= len(_L0))
        _L0 = sorted(_L0, key=lambda t: 0 if (bool(t[0]) and ('youtu' in t[0]) == _pf) else 1)   # Dec 2: one service where it can, so the next song keeps its sound
        for u, sg in _L0:   # Dec 2 (Zale): a card plays all of the act's songs
            if u and u not in seen: seen.add(u); out.append('%s|%s%s · Pickathon %s' % (u, n, (' · ' + sg) if sg and len(sg) < 60 else '', yy))
    return ';;'.join(out)
def photo_play(url, n, q=''):
    """r36 (Zale, Nov 22): on a card with a song, the whole photo plays it; the ring is centered and only marks it.
    The name and 'Their story' open the artist page."""
    return ('<span class="pz" data-clip="%s"%s role="button" tabindex="0" aria-label="Play a song by %s">'
            '<span class="ring sm"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg></span></span>') % (_h.escape(url, quote=True), (' data-q="%s" data-qt="%s"' % (_h.escape(q, quote=True), E(n + ' at Pickathon'))) if q else '', E(n))

_STAR_SV = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2.6l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17.4l-6.1 3.4 1.5-6.7-5.1-4.6 6.8-.7z" stroke-width="1.8"/></svg>'
def star(n, yr):
    """r108 (header spec, Zale Nov 24): the one star hook (window.__pkStar, kind 'past', id = act name, x.y = year); upper right of the photo; the runtime paints and handles it."""
    yr = yr or '@Y@'   # year-page cards carry no year label; the page's own year is filled in where the page is assembled
    return ('<button type="button" class="pk-star1 cstar" data-pkstar="past" data-id="%s" data-x="%s" aria-pressed="false" aria-label="Star %s, Pickathon %s">%s</button>'
            % (_h.escape(n, quote=True), _h.escape('{"y":"%s"}' % yr, quote=True), _h.escape(n, quote=True), yr, _STAR_SV))
def card(n, yr, k, g, src, pos='50% 40%', vid=True, cls='', noplay=False):
    if vid is True: vid = (clip_for(n, yr) if yr else '') or clip_for(n)  # r31: no ring without a song to play
    g_all, g = gall_n(n, g), gp_n(n, g)  # r42: filter on every tag, print the primary
    return ('<a class="card %s" data-g="%s" data-art="%s" data-an="%s" data-ay="' + str(yr) + '" href="#"><img src="%s" alt="" style="object-position:%s">%s<span class="cyr">%s</span>%s'
            '<span class="cbody"><span class="krow"><span class="k k-%s">%s</span><span class="g">%s</span></span>'
            '<span class="cname">%s</span>%s</span></a>') % (cls, E(g_all), _aslug(n), E(n), src, pos, '', yr, star(n, yr), k, KLAB[k], E(g), E(n),
            '')   # Dec 2 (Zale): no 'Their story' line under the photo; the whole card opens the artist page. r111 (Zale Nov 25): a year-page photo opens the artist page; clips play only in the reel

# ---------- shared chrome ----------
ICON = {
 'back': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
 'note': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
 'search': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
 'home': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',
 'pin': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
 'tix': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 8h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4z"/><path d="M14 8v10" stroke-dasharray="2 2"/></svg>',
 'star': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z"/></svg>',
 'more': '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
 'share': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M8 7.5L12 3.5l4 4M5 12v7h14v-7"/></svg>',
 'caret': '<svg viewBox="0 0 12 12" width="12" height="12"><path d="M2 4l4 5 4-5z" fill="currentColor"/></svg>',
 'arrow': '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 'loop': '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 11-2.6-5.9M20 4v5h-5"/></svg>',
}
LOGO = img('logo27-gold.png', 300, fmt='PNG')

_YW = None
def year_wall(cur):
    """r59: every year's own logo in a grid, newest first; 2020-21 shown as a quiet note (no festival)."""
    global _YW
    if _YW is None:
        tiles = ['<button type="button" class="yw-i" data-go="s1" data-y="2027"><span class="yw-l"><img loading="lazy" src="%s" alt=""></span><b>2027</b></button>' % LOGO]
        for yy in sorted(d['yearBill'].keys(), reverse=True):
            if yy == '2019': tiles.append('<span class="yw-i yw-off"><span class="yw-l"><i>No festival</i></span><b>2020–21</b></span>')
            lg = d['yearLogo'].get(yy)
            # r82 (Artwork artwork-51, Zale approved Nov 23 21:06-23:05): small year marks use the hand-cut year icons (two-ring edge, same square every year)
            _ic = 'ext/icons/y%s-icon.png' % yy[2:]
            if os.path.exists(ROOT + _ic): lg = _ic
            pic = ('<img loading="lazy" src="%s" alt="">' % img(lg, 160 if 'icons/' in lg else 220, fmt='PNG')) if lg and not lg.startswith('http') and os.path.exists(_src(lg)) else '<i>%s</i>' % yy
            tiles.append('<button type="button" class="yw-i" data-go="y%s" data-y="%s"><span class="yw-l">%s</span><b>%s</b></button>' % (yy, yy, pic, yy))
        _YW = ''.join(tiles)
    w = _YW.replace('data-y="%s"' % cur, 'data-y="%s" aria-current="true"' % cur, 1)
    return ('<div class="ywall" hidden role="dialog" aria-label="Choose a Pickathon year"><div class="yw-h"><p>Pick a year</p>'
            '<button type="button" class="yw-x" aria-label="Close">×</button></div><div class="yw-g">%s</div></div>') % w

def header(title, sub, back=True, chip=None, wall=True):
    t = '<span class="hd-t"><b>%s</b>%s</span>' % (E(title), ('<i>%s</i>' % E(sub)) if sub else '')
    # r52 (Zale, Nov 22 18:35): the live app strips this page's header, so the year switch lives in its own bar under the sale strip
    if chip:
        # r45 (Zale, Nov 22): the year switch must be obvious on every Lineup page, 2027 included: 'Lineup 2027 >' opens every year
        # r59 (Zale, Nov 22 20:20): the gold button opens a wall of year logos; tap a logo to go to that year (one chooser everywhere)
        bar = ('<div class="yrbar"><button type="button" class="yrchip ywopen" aria-expanded="false" aria-label="Lineup %s. Choose another year">'
               '<span class="yc-k">Lineup</span><b class="yc-y">%s</b><span class="yc-a" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M4 1.5l5 4.5-5 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>'
               '</div>%s') % (chip, chip, year_wall(chip))
        if not wall: bar = ''  # r75: artist pages share one wall for the whole site (.ywall-g)
        bar = ''  # r107 (Zale, Nov 24 15:49): the picker is the live header's "Lineup 2018 ˅" on every Lineup page, 2027 included; no gold button anywhere
        if False and chip != '2027': bar = ''  # r106 (Zale, Nov 24 15:32): inside a past year the live shell's year strip/header is the one picker; the gold button stays on the 2027 page only, where the shell has none
        # r68 (Zale, Nov 22 21:22): the header title IS the year chooser; tap "Lineup 2013" to open the wall of year logos
        # r69 (Zale, Nov 22 21:26): the year's own logo leads the chooser in the header (it replaces the 2027 wordmark on year pages)
        # r70 (Zale, Nov 22 21:40): the 2027 logo and back stay on the left as home; the chooser is a centered, words-only button (no small year logo: it blurs at header size)
        t = ('<span class="hd-sp hd-sp1"></span><button type="button" class="hd-t hd-yr ywopen" data-y="%s" aria-expanded="false" aria-label="Lineup %s. Choose another year"><b>Lineup</b><i>%s</i>'
             '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5l3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>') % (chip, chip, chip)
        if not wall:  # r89c (Zale, Nov 24 09:10): on an artist page the button follows that page's year and goes to the top of that year's lineup
            t = ('<span class="hd-sp hd-sp1"></span><a href="#" class="hd-t hd-yr" data-go="y%s" aria-label="Go to the Pickathon %s lineup"><b>Lineup</b><i>%s</i>'
                 '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5l3.5 3.5-3.5 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>') % (chip, chip, chip)
    else:
        bar = ''
    _plh = d.get('playlistMain', {}).get(str(chip)) if chip else None  # r91: the note follows the page's year
    _la = (' data-sp="https://open.spotify.com/playlist/%s" aria-label="Listen to the Pickathon %s lineup"' % (_plh, chip)) if _plh else ' aria-label="Listen"'
    return ('<header class="hd">%s<img class="hd-logo" src="%s" alt="Pickathon 2027"><span class="hd-rule"></span>%s'
            '<span class="hd-sp"></span><button class="hd-listen"' + _la + '>%s</button><button class="hd-ic" aria-label="Search">%s</button></header>'
            '<div class="sale"><span><b>Holiday Sale</b> · from $483</span><a href="#" class="sale-b">Get tickets <svg viewBox="0 0 12 12" width="11" height="11"><path d="M4 1.5l5 4.5-5 4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>' + bar
            ) % (('<button class="hd-ic" aria-label="Back">%s</button>' % ICON['back']) if back else '', LOGO, t, ICON['note'], ICON['search'])

TABBAR = ('<nav class="tabs">' + ''.join('<a href="#">%s<span>%s</span></a>' % (ICON[i], l) for i, l in
          [('home', 'Home'), ('pin', 'Places'), ('tix', 'Tickets'), ('star', 'My Pickathon'), ('more', 'More')]) + '</nav>')

def shelf(kicker, title, sub, n, cards):
    return ('<section class="shelf"><div class="sh-h"><div><p class="kick">%s</p><h2>%s</h2></div></div><p class="sub">%s</p>'
            '<div class="swipe">%s<a class="card seeall" href="#"><span class="sa-n">%s</span><span class="sa-t">See all %s %s</span></a></div></section>') % (
            kicker, title, sub, ''.join(cards), n, title.title() if title != 'BEFORE THEY WERE BIG' else 'Discoveries', ICON['arrow'])

# ---------- SCREEN 1: 2027 before the lineup ----------
P19 = d['yearBrand']['2019']
l19a, more19a = poster_lines(bill19, 'then')
l19b, more19b = poster_lines(today19, 'now')
disc = [('Sturgill Simpson', 2013, 'Country', 'i/p10043.jpg', '45% 35%'), ('The Avett Brothers', 2006, 'Folk', 'i/p9980.jpg', '18% 30%'),
        ('Tyler Childers', 2019, 'Country', 'i/p9637.jpg', '43% 50%'), ('The War on Drugs', 2012, 'Indie', 'i/p9633.jpg', '13% 50%'),
        ('Billy Strings', 2015, 'Bluegrass', 'i/r3b-billystrings-15.jpg', '50% 50%'), ('Caamp', 2019, 'Folk', 'i/p9606.jpg', '26% 50%')]
leg = [('Nathaniel Rateliff & The Night Sweats', 2019, 'Soul', 'i/pv-nathanielrateliffthenightsweats-2019.jpg', '4% 50%'),
       ('Turnpike Troubadours', 2015, 'Country', 'i/p10037.jpg', '21% 50%'), ('Feist', 2013, 'Indie', 'i/p9914.jpg', '13% 50%'),
       ('Sharon Van Etten', 2013, 'Indie', 'i/p9628.jpg', '76% 50%'), ('Beach House', 2016, 'Indie', 'i/p9901.jpg', '68% 19%')]
deep = [('Grupo Fantasma', 2011, 'Global', 'i/p9926.jpg', '53% 55%'), ('Tune-Yards', 2015, 'Indie', 'i/p9938.jpg', '85% 50%'),
        ('Black Belt Eagle Scout', 2019, 'Indie', 'i/p9703.jpg', '26% 50%'), ('Durand Jones', 2024, 'Soul', 'i/pv-durandjones-2024.jpg', '38% 50%'),
        ('Lee Fields & The Expressions', 2011, 'Soul', 'i/p9676.jpg', '40% 50%')]

def nm(a):
    n = a['n'].upper()
    return n.replace(' "', ' “').replace('"', '”')

def ten_lines(acts):
    n = [nm(a) for a in acts[:10]]
    out = [('l1', n[0:1]), ('l1', n[1:2]), ('l2', n[2:3]), ('l2', n[3:4])]
    for i in (4, 6, 8):
        pair = n[i:i + 2]
        if not pair: break
        if sum(len(x) for x in pair) > 26:
            out += [('l3', [x]) for x in pair]
        else:
            out.append(('l3', pair))
    return [o for o in out if o[1]]

def rest_lines(acts):
    n = [nm(a) for a in acts[10:]]; out = []; i = 0
    while i < len(n):
        row = []; chars = 0
        while i < len(n) and len(row) < 3 and chars + len(n[i]) <= 40:
            row.append(n[i]); chars += len(n[i]) + 3; i += 1
        if not row:
            row = [n[i]]; i += 1
        out.append(('l4', row))
    return out

def now_html(acts, rest=False, then=False, pos=False, rise=()):
    # r116 (Zale, Dec 1): sizes are measured against the top act (m / top), not stretched between biggest and smallest, so near-equals
    # look near-equal and one big act does not shrink the rest; an act with no number sits small. pos=True (the printed bill: every
    # booked view before 2009, and the still posters before 2006) steps down gently by printed position instead of numbers we do not have.
    mk = (lambda a: a.get('mb') or 0) if then else (lambda a: a.get('m') or 0)
    ms = [mk(a) for a in acts] or [1]; mx = max(ms); out = ''
    for i, a in enumerate(acts):
        if pos: v = 0.45 if rest else max(0.3, 1 - 0.09 * i)
        else: v = (mk(a) / mx) ** 2 if mx > 0 and mk(a) > 0 else 0.0   # squared: keeps a clear top without stretching the gaps
        out += '<span class="pn%s" style="--s:%.3f;--n:%d" data-c="%s" data-art="%s" data-an="%s">%s</span>' % (' rise' if nm(a) in rise else '', v, len(nm(a)), ctag(a.get('kb', 'none') if then else a['k']), _aslug(nm(a)), E(a['n']), E(nm(a)))
    return '<div class="pcloud%s">%s</div>' % (' rest' if rest else '', out)

# r119 (Zale, Dec 1 15:47-16:55; panel rounds 4-9): HIGHLIGHTED acts on the year poster. Not a Legend when booked, and either
# (a) Artist Classification now classes it Discovery (it was not when booked) and it is in that year's top N today (N = 6 for years
# five or more summers back, 10 for the last four), or (b) it grew 2.0+ points (magnitude_dec - at_festival_magnitude_dec). No cap.
# The proof line names a highlighted act with a checked fact (stand-ins until Artist Classification and Copy Review answer row -97).
PROOF = {('BILLY STRINGS', '2017'): 'Now he plays two nights at Nashville\u2019s Bridgestone Arena.',
         ('GEESE', '2024'): 'This fall they headlined Forest Hills Stadium.',
         ('TYLER CHILDERS', '2019'): 'In July 2026 he headlined Wrigley Field.',
         ('THE WOMACK SISTERS', '2026'): 'This August they played the Hollywood Bowl with Al Green.'}
def poster_risers(yr, now):
    N = 10 if int(yr) >= 2023 else 6
    topN = {nm(a) for a in now[:N]}
    hi = []
    for a in now:
        if a.get('kb') == 'leg' or ',' in a['n']: continue
        m, mb = a.get('m') or 0, a.get('mb')
        if (mb is not None and m - mb >= 2) or (a.get('kb') != 'disc' and a.get('k') == 'disc' and nm(a) in topN): hi.append(nm(a))
    top = next((h for h in hi if (h, str(yr)) in PROOF), hi[0] if hi else '')
    return hi, top, PROOF.get((top, str(yr)), '')

def poster_block(P, badge, yr, then, now, total, joined=True, ranked=True):
    _pos = int(yr) < 2009  # the booked view before 2009 is the printed bill
    for _a in then + now: _ORIG.setdefault(nm(_a), _a['n'])
    TG = {nm(a): ctag(a.get('kb', 'none')) for a in then}  # booking model tags (class_booking), printed order
    _hi, _top, _fact = poster_risers(yr, now) if ranked else ([], '', '')
    # Dec 2 (Zale): the booked poster is one ink; acts that climbed two or more places by today turn white
    _tix = {nm(a): i for i, a in enumerate(then)}
    _rise = {nm(a) for i, a in enumerate(now[:10]) if _tix.get(nm(a), 999) >= i + 2} if ranked else set()
    _yy = str(yr)[2:]
    _pdata = '' if True else (' data-hi="%s" data-top="%s" data-fact="%s" data-early="%d" data-r119="1"' % (   # Dec 2 (Zale): r119 'only up' retired: today's view reorders, the top act leads
        E(json.dumps(_hi, ensure_ascii=False)), E(_top), E(_fact), 1 if int(yr) >= 2025 else 0,
)) if ranked else ''
    _lg = img('i/y%s-logo.webp' % _yy, 520, fmt='PNG') if ranked and os.path.exists(_src('i/y%s-logo.webp' % _yy)) else ''
    _cv = img('ext/covers/y%s-cover.webp' % _yy, 240, fmt='PNG') if ranked and os.path.exists(ROOT + 'ext/covers/y%s-cover.webp' % _yy) else ''
    _pimg = (('<img class="r119-logo" hidden alt="Pickathon %s" src="%s">' % (yr, _lg)) if _lg else '') + (('<img class="r119-cover" hidden alt="" src="%s">' % _cv) if _cv else '')
    s = P['stripe']
    stripe = '<div class="stripe">%s</div>' % ''.join('<i style="background:%s"></i>' % c for c in s[:3])
    cc = P['light'] if P['light'].upper() != P['paper'].upper() else P['warm']
    def _lum(h):
        h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
        c = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]; return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
    def _ctr(a, b): la, lb = sorted([_lum(a), _lum(b)], reverse=True); return (la + .05) / (lb + .05)
    def _dist(a, b): a, b = a.lstrip('#'), b.lstrip('#'); return sum(abs(int(a[i:i + 2], 16) - int(b[i:i + 2], 16)) for i in (0, 2, 4))
    # Dec 3 (Zale: "the movers aren't a different color"): risers take the year ink that reads on the paper and differs most from the names (2024's caption color was the names' cream)
    _rc = [c for c in list(s_ for s_ in P['stripe'][:3]) + [P.get('band', ''), P.get('ink2', ''), P.get('warm', ''), '#F2CF62'] if c and c.startswith('#') and len(c) == 7 and _ctr(c, P['paper']) >= 3]
    _cap0 = _CAP.get(str(yr), '#F2CF62')
    rise_c = _cap0 if min(_dist(_cap0, P['ink']), _dist(_cap0, P['ink2'])) > 120 else (max(_rc, key=lambda c: min(_dist(c, P['ink']), _dist(c, P['ink2']))) if _rc else '#F2CF62')
    cloud = seam(yr, P) if joined else stripe
    dates = ('<p class="po-dates" style="color:%s">%s</p>' % (P.get('bandText', P['paper']), E(P['dates'].upper()))) if P.get('dates') else ''
    html_ = ('<section class="poster JOIN" style="--paper:%s;--ink:%s;--ink2:%s;--band:%s;--cap:%s;--rise:%s" data-rc="%s" data-yr="%s"%s>%s<div class="po-in">'
            '<div class="po-art"><img class="po-badge" src="%s" alt="Pickathon %s poster art">%s</div>%s'
            '<h2 class="po-cap" data-then="As we booked it, %s" data-now="If we booked it today%.0s">As we booked it, %s</h2>'
            '<div class="po-ctl"><button class="po-b on" data-m="then">%s</button><span class="po-track"><i class="po-knob" role="slider" tabindex="0" aria-label="Slide from %s to today" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0"><b class="po-yr" data-y0="%s">%s</b></i></span><button class="po-b" data-m="now">Today</button></div>'
            '<div class="po-names then">%s<div class="po-rest" hidden>%s</div></div><div class="po-names now" hidden>%s<div class="po-rest" hidden>%s</div></div>'
            '<button class="po-all" data-open="Show the top ten" data-shut="All %d bands">All %d bands</button>'
            '<p class="po-tap">Tap any name</p></div>%s</section>') % (
            P['paper'], P['ink'], P['ink2'], P['band'], _CAP.get(str(yr), '#F2CF62'), _CAP.get(str(yr), '#F2CF62'), E(json.dumps([c for c in P['stripe'][:3] + [P.get('band', ''), P.get('warm', ''), P.get('light', ''), '#F2CF62', '#FFFFFF'] if c])), yr, _pdata, cloud, badge, yr, dates, _pimg, yr, yr, yr, yr, yr, yr, yr,
            now_html(then[:10], then=True, pos=_pos), now_html(then[10:], True, then=True, pos=_pos), now_html(now[:10], rise=_rise), now_html(now[10:], True, rise=_rise), total, total, stripe)
    html_ = html_.replace('poster JOIN', 'poster joined' if joined else 'poster solo')
    if not ranked:
        a = html_.index('<div class="po-ctl">'); b = html_.index('<div class="po-names then">')
        html_ = html_[:a] + html_[b:]
    # r91 (Zale, Nov 24 09:55, picked note + one quiet line): the year's lineup playlist, opened in the visitor's service (Spotify for now)
    _pl = d.get('playlistMain', {}).get(str(yr))
    if _pl:
        _u = 'https://open.spotify.com/playlist/' + _pl
        html_ = html_.replace('</button></div><div class="po-names then">', '</button><a class="po-lsn" href="%s" data-sp="%s" aria-label="Hear the %s lineup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.6" fill="currentColor"/><circle cx="16.5" cy="16" r="2.6" fill="currentColor"/></svg></a></div><div class="po-names then">' % (_u, _u, yr), 1)   # Dec 2 (Zale): listen as a small button by the slider
    if total <= 10:
        a = html_.index('<button class="po-all"'); b = html_.index('<p class="po-tap">')
        html_ = html_[:a] + html_[b:]
    return html_

# ---------- per-year seam: the year's own brand motif where the hero meets the poster (Nov 20) ----------
GROUND = ('<svg class="sm-g" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true">'
          '<path fill="%s" d="M0 60c60-7 130-10 195-10s135 3 195 10v10H0z"/></svg>')
def _spark(x, y, r, c):
    return ('<path fill="%s" d="M%s %sc%s %s %s %s %s %s c-%s %s -%s %s -%s %s c-%s -%s -%s -%s -%s -%s c%s -%s %s -%s %s -%sz"/>' %
            (c, x, y - r, r*.12, r*.7, r*.3, r*.88, r, r, r*.7, r*.12, r*.88, r*.3, r, r, r*.12, r*.7, r*.3, r*.88, r, r, r*.7, r*.12, r*.88, r*.3, r, r))
def seam(yr, P):
    """Full-width horizon built from the year's own brand art; the badge sits in front of it like 2024's hills."""
    paper = P['paper']; g = GROUND % paper
    import random as _rnd
    R = _rnd.Random(int(yr))
    def row(src, w, n, hmin, hmax, alt=None, every=0, skip=()):
        out = ''; xs = [i * 100.0 / (n - 1) for i in range(n)]
        for i, x in enumerate(xs):
            if any(lo <= x <= hi for lo, hi in skip): continue
            h = R.uniform(hmin, hmax); x += R.uniform(-2.2, 2.2)
            pic = alt if (alt and every and i % every == every - 1) else src
            out += '<img class="sm-i" src="%s" alt="" style="left:%.1f%%;--h:%.0f;z-index:%d">' % (pic, x, h, int(200 - h))
        return out
    if yr == '2022':
        t = img('ext/seam/y22-trees.png', 300, fmt='PNG')
        hills = ('<svg class="sm-hill" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true">'
                 '<path fill="#79B2A7" d="M0 40c30-10 58-24 96-24 40 0 56 20 92 22 40 2 64-26 108-26 40 0 66 16 94 26V70H0z"/>'
                 '<path fill="#6B3030" d="M0 52c44-8 90-14 138-8 46 6 80 10 130 2 44-7 86-6 122 4V70H0z"/></svg>')
        pos = [(6, 74), (10.5, 52), (22, 96), (27, 66), (45, 58), (49.5, 84), (70.5, 112), (75.5, 78), (80, 56), (93, 90), (97.5, 62)]
        art = ('<img class="sm-sun" src="%s" alt="">' % img('ext/seam/y22-sun.png', 360, fmt='PNG') + hills + ''.join(
            '<img class="sm-i sm-on-hill" src="%s" alt="" style="left:%.1f%%;--h:%d;z-index:%d">' % (t, x, h, 200 - h) for x, h in pos))
    elif yr == '2023':
        f = img('ext/seam/y23-fir.png', 420, fmt='PNG'); fo = img('ext/seam/y23-fir-orange.png', 420, fmt='PNG')
        art = row(f, 0, 26, 46, 104, alt=fo, every=5)
    elif yr == '2003':  # r56: a line of Artwork's redrawn horseshoes (artwork-45), like 2023's firs
        f = img('ext/art/y03-horseshoe-redraw.png', 160, fmt='PNG')
        art = row(f, 0, 9, 36, 44)
    elif yr == '2004':  # r56: a line of tonic bottles (artwork-45)
        f = img('ext/art/y04-tonic-redraw-bottle.png', 200, fmt='PNG')
        art = row(f, 0, 9, 54, 72)
    elif yr in ('2001', '2002'):  # r56: the year's redrawn wordmark standing on the ground, over the kit's hills
        wm = img('ext/art/y01-wordmark-redraw-cutout.png' if yr == '2001' else 'ext/art/y02-tiles-wordmark-redraw-cutout.png', 700, fmt='PNG')
        c1 = P['light'] if P['light'].upper() != paper.upper() else P['warm']
        art = (('<svg class="sm-hill" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true">'
                '<path fill="%s" d="M0 40c40-12 90-16 140-8 40 7 70 9 110 0 50-11 96-10 140 4V70H0z"/></svg>') % c1 +
               '<img class="sm-wm sm-wm%s" src="%s" alt="">' % (yr[2:], wm))
    elif yr == '2025':
        STAR = '<svg viewBox="-10 -10 20 20"><path fill="%s" d="M0-10Q1.8-1.8 10 0Q1.8 1.8 0 10Q-1.8 1.8-10 0Q-1.8-1.8 0-10z"/></svg>'
        # confetti spilling off the stripe, graded big to small (the 2025 sheet's sparkles around the trout)
        pts = [(66, 92, 22, '#FF3087'), (60, 64, 12, '#FFF01C'), (71.5, 70, 9, '#0FF2FF'), (56, 98, 8, '#FF3087'),
               (52, 72, 6, '#0FF2FF'), (63, 118, 7, '#FFF01C'), (47, 88, 5, '#FFF01C'), (96, 126, 14, '#FF3087'), (90, 104, 8, '#FFF01C')]
        stars = ''.join('<i class="sm-st" style="left:%.1f%%;bottom:calc(%dpx*var(--sc));--s:%d">%s</i>' % (x, y, r, STAR % c) for x, y, r, c in pts)
        dots = ''.join('<i class="sm-dot" style="left:%.1f%%;bottom:calc(%dpx*var(--sc));background:%s"></i>' % (x, y, c) for x, y, c in
                       [(58, 82, '#0FF2FF'), (69, 108, '#FFF01C'), (50, 104, '#FF3087'), (75, 54, '#FF3087'), (44, 66, '#0FF2FF')])
        art = ('<svg class="sm-hill" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true">'
               '<path fill="#0FF2FF" d="M200 40c30-24 62-30 92-22 30 8 60 8 98-6V70H200z"/>'
               '<path fill="#FFF01C" d="M0 34c40-14 92-16 140-6 40 8 70 10 110 0 50-13 96-12 140 4V70H0z"/></svg>' + stars + dots)
    elif yr == '2026':
        art = ('<svg class="sm-hill" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true">'
               '<path fill="#71AD43" d="M0 30c28-12 60-12 86-2 30 12 58 12 92-4 34-15 70-13 100 2 30 14 70 14 112-4V70H0z"/>'
               '<path fill="#BACD32" d="M0 44c40-10 84-8 120 2 40 11 86 10 132-2 48-12 96-10 138 4V70H0z"/></svg>')
    else:
        if yr == '2024':
            cc = P['light']
            return CLOUD.replace('#C5AC38', cc).replace('#FFFEF2', paper)
        return generic_seam(yr, P)
    return '<div class="seam s%s" aria-hidden="true">%s%s</div>' % (yr, art, g)


# ---------- generic per-year horizon for years without hand-cut art (1999-2021, 2027): kit colors, rotating motifs ----------
import urllib.parse as _up
_STYLE = {'1999': 'pines', '2000': 'hills', '2001': 'scallop', '2002': 'hills', '2003': 'pines', '2004': 'scallop', '2005': 'sun',
          '2006': 'hills', '2007': 'pines', '2008': 'scallop', '2009': 'sun', '2010': 'hills', '2011': 'scallop', '2012': 'pines',
          '2013': 'sun', '2014': 'scallop', '2015': 'hills', '2016': 'pines', '2017': 'hills', '2018': 'scallop', '2019': 'pines', '2027': 'sun'}
def _tile(svg):
    return "url('data:image/svg+xml,%s')" % _up.quote(svg)
def generic_seam(yr, P):
    paper = P['paper']; ink = P['ink']
    c1 = P['light'] if P['light'].upper() != paper.upper() else P['warm']
    c2 = P['warm'] if c1.upper() != P['warm'].upper() else P['stripe'][2]
    if c2.upper() == c1.upper(): c2 = ink
    st = _STYLE.get(yr, 'hills'); g = GROUND % paper
    if st == 'hills':
        art = ('<svg class="sm-hill" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true">'
               '<path fill="%s" d="M0 34c36-14 80-20 128-10 40 8 62 14 104 2 48-14 100-12 158 8V70H0z"/>'
               '<path fill="%s" d="M0 48c48-10 92-10 140-2 44 8 84 8 128-2 44-8 92-6 122 4V70H0z"/></svg>') % (c1, c2)
    elif st == 'sun':
        r = int(yr) % 3
        art = ('<svg class="sm-hill" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true">'
               '<path fill="%s" d="M0 40c44-12 94-14 146-4 52 10 96 8 138-4 40-10 80-6 106 6V70H0z"/></svg>'
               '<i class="sm-disc" style="left:%d%%;background:%s"></i>') % (c1, (28, 70, 52)[r], c2)
    elif st == 'pines':
        t = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 46"><path fill="%s" d="M9 46 18 16 27 46z"/><path fill="%s" d="M24 46 36 4 48 46z"/>'
             '<path fill="%s" d="M44 46 52 22 60 46z"/><path fill="%s" d="M0 46h64v-6H0z"/></svg>') % (c2, c1, c2, c1)
        art = '<div class="sm-tile" style="background-image:%s"></div>' % _tile(t)
    else:  # scallop
        t = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 30"><path fill="%s" d="M0 30V22a12 12 0 0 1 24 0 12 12 0 0 1 24 0v8z"/>'
             '<path fill="%s" d="M12 30V26a6 6 0 0 1 12 0v4z"/><path fill="%s" d="M-12 30V26a6 6 0 0 1 12 0v4zM36 30V26a6 6 0 0 1 12 0v4z"/></svg>') % (c1, c2, c2)
        art = '<div class="sm-tile sm-sc" style="background-image:%s"></div>' % _tile(t)
    return '<div class="seam s%s" aria-hidden="true">%s%s</div>' % (yr, art, g)

_PLAYER = ("<script>(function(){function pkPlay(u){var p=(u||'').split('|'),m=(p[0]||'').match(/vimeo\\.com\\/(?:video\\/)?(\\d+)/),yt=(p[0]||'').match(/(?:v=|youtu\\.be\\/)([\\w-]{11})/);if(!m&&!yt)return;"
 "var h=(u.match(/vimeo\\.com\\/\\d+\\/([0-9a-f]+)/)||[])[1]||'',t=(u.match(/#t=(\\d+)s/)||[])[1]||'';var s='https://player.vimeo.com/video/'+(m?m[1]:'')+'?autoplay=1&title=0&byline=0&portrait=0&dnt=1&texttrack=false&vimeo_logo=0'+(h?'&h='+h:'')+(t?'#t='+t+'s':'');if(!m)s='https://www.youtube-nocookie.com/embed/'+yt[1]+'?autoplay=1&rel=0&cc_load_policy=0';"
 "var o=document.createElement('div');o.className='pkvid';o.innerHTML='<button class=\"pkvid-x\" aria-label=\"Close video\">&times;</button><div class=\"pkvid-f\"><iframe src=\"'+s+'\" allow=\"autoplay; fullscreen; picture-in-picture\" allowfullscreen title=\"Pickathon clip\"></iframe></div>';"
 "document.body.appendChild(o);function close(){o.remove();document.removeEventListener('keydown',k)}function k(e){if(e.key==='Escape')close()}document.addEventListener('keydown',k);o.addEventListener('click',function(e){if(e.target===o||e.target.classList.contains('pkvid-x'))close()});}"
 "document.addEventListener('click',function(e){var c=e.target.closest('[data-clip]');if(c){e.preventDefault();pkPlay(c.dataset.clip);return}"
 "var sl=e.target.closest('[data-slide]');if(sl){var hero=sl.closest('.hero'),S=JSON.parse(hero.dataset.slides),f=S[+sl.dataset.slide];if(!f)return;"
 "hero.querySelector(':scope>img').src=f.i;hero.querySelectorAll('[data-slide]').forEach(function(x){x.classList.toggle('on',x===sl)});"
 "var k=hero.querySelector('.krow .k'),g=hero.querySelector('.krow .g'),h1=hero.querySelector('h1'),sub=hero.querySelector('.hero-sub'),ring=hero.querySelector('.ring');"
 "if(k){k.textContent=f.k;k.className='k k-'+({Discovery:'disc',Legend:'leg','Deep cut':'deep'}[f.k]||'none')}if(g)g.textContent=f.g;if(h1){h1.textContent=f.n;h1.classList.toggle('sm',f.n.length>12)}"
 "if(sub){sub.textContent=f.l;sub.hidden=!f.l}if(ring){if(f.clip){ring.dataset.clip=f.clip;ring.hidden=false}else{ring.hidden=true}}}});"
 "document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-clip]')){pkPlay(e.target.dataset.clip)}});})();</script>"
 "<style>.pkvid{position:fixed;inset:0;z-index:9999;background:rgba(10,8,9,.94);display:flex;align-items:center;justify-content:center;padding:56px 12px}"
 ".pkvid-f{width:100%;max-width:1100px;aspect-ratio:16/9}.pkvid-f iframe{width:100%;height:100%;border:0}"
 ".pkvid-x{position:absolute;top:10px;right:14px;width:44px;height:44px;border:0;background:transparent;color:#fff;font-size:34px;cursor:pointer}</style>")

CLOUD = ('<svg class="cloud" viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true">'
         '<path fill="#C5AC38" d="M0 40c8-2 14 0 18 3 4-16 22-24 40-20 14 3 22 12 24 22 10-2 22 0 30 6h166c8-6 20-8 30-6 2-10 10-19 24-22 18-4 36 4 40 20 4-3 10-5 18-3v30H0z"/>'
         '<path fill="#FFFEF2" d="M0 60c60-7 130-10 195-10s135 3 195 10v10H0z"/></svg>')
GLIST = ['Everything'] + TAGS15
LLIST = ['Music', 'DJs', 'Family', 'Comedy', 'Literary', 'Wellness', 'Food', 'Curation', 'Craft']
def gpick(target, q='What kind of music do you love?', opts=GLIST):
    return ('<div class="gp" data-target="%s" data-all="%s"><button class="gp-b" aria-expanded="false"><span class="gp-q">%s</span>'
            '<span class="gp-a"><b>%s</b>%s</span></button><div class="gp-list" hidden>%s<button class="gp-done">Show</button></div><p class="gp-none" hidden>Nothing under this one here.</p></div>') % (
            target, opts[0], q, opts[0], ICON['caret'], ''.join('<button class="gp-o%s" data-g="%s" aria-pressed="%s">%s</button>' % (' all on' if g == opts[0] else ' mx', g, 'true' if g == opts[0] else 'false', g) for g in opts))

_NMF = None
def _nmframes():  # Dec 2: reel frames for the year page's comedy, stories and family cards (read before the artist pages load them)
    global _NMF
    if _NMF is None:
        import glob as _g2, re as _r2
        _NMF = {}
        _fs = sorted(_g2.glob(ROOT + 'ext/reel/artist_reel_frames_draft*.csv'), key=lambda f: int(_r2.search(r'draft(\d+)', f).group(1)))
        if _fs:
            for _r in csv.DictReader(open(_fs[-1], encoding='utf-8-sig')):
                if os.path.exists(ROOT + _r['file']): _NMF.setdefault((_r2.sub('[^a-z0-9]', '', _r['act'].lower()), str(_r['year'])), []).append((_r['file'], _r['pos'] or '50% 45%'))
    return _NMF
_NMP = None
def _nmpromo():  # Dec 3: WordPress promo photos for comedy, stories and family acts the photo catalog cannot place
    global _NMP
    if _NMP is None:
        import re as _r3
        _NMP = {}
        _pm = ROOT + 'ext/nm/promo_map.csv'
        if os.path.exists(_pm):
            for _r in csv.DictReader(open(_pm, encoding='utf-8')): _NMP[(_r3.sub('[^a-z0-9]', '', _r['act'].lower()), _r['year'])] = 'ext/nm/' + _r['file'].split('/')[-1]
    return _NMP
_NMG = [('dj', 'DJs', 'DJ'), ('comedy', 'Comedy', 'Comedy'), ('literary', 'Stories and words', 'Literary'), ('podcasts', 'Podcasts', None), ('family', 'Family', 'Family'),
        ('wellness', 'Wellness', None), ('craft', 'Craft', None), ('art', 'Art', None), ('food', 'Food', None), ('curation', 'Curation', None), ('drinks', 'Drinks', None)]
# Dec 4 (Zale): every lineup a year had gets its own section, listings and bios read from WordPress (ext/nm/wp_listings.csv, a read-only pull)
_WPL = None
def _wpl():
    global _WPL
    if _WPL is None:
        _WPL = {}
        _f = ROOT + 'ext/nm/wp_listings.csv'
        if os.path.exists(_f):
            for _r in csv.DictReader(open(_f, encoding='utf-8')):
                _st = _r['status'].lower()
                if 'trash' in _st or 'pending' in _st: continue
                if 'draft' in _st and _r['year'] not in ('2018', '2019', '2022'): continue   # Draft = archived (played) only in 2018, 2019, 2022
                _WPL.setdefault((_r['year'], _r['lu']), []).append(_r)
        # Dec 4 (Zale): 2026 drinks, wellness, craft, food and art come from Lineup's live 2026 table (52 drink makers, not WordPress's 5); logos from pickathon.com/partners
        _f2 = ROOT + 'ext/nm/lineup_2026.csv'
        if os.path.exists(_f2):
            _l26 = {}
            for _r in csv.DictReader(open(_f2, encoding='utf-8')):
                _l26.setdefault(_r['lu'], []).append({'year': '2026', 'lu': _r['lu'], 'name': _r['name'], 'status': '', 'file': _r['photo'] or _r['logo'], 'logo': '' if _r['photo'] else _r['logo'],
                    'bio': _r['bio'] or ' \u00b7 '.join(x.strip() for x in (_r['kind'], _r['neighborhood']) if x and x.strip())})
            for _lu, _rs in _l26.items(): _WPL[('2026', _lu)] = _rs
        # Dec 4 (Zale): 2026 drinks follow Design: Neighborhoods' drinks file (61 drinks, bars, pictures in i/dr/, lines); duplicate names fold into one card with both sets of bars
        _f3 = ROOT + 'ext/nm/drinks_2026_nb.csv'
        if os.path.exists(_f3):
            _bios = {}
            try: _bios = json.load(open(ROOT + 'ext/nm/drink_bios_nb.json'))
            except Exception: pass
            _old = {_re.sub('[^a-z0-9]', '', _r['name'].lower()): _r for _r in _WPL.get(('2026', 'drinks'), [])}
            _rows = list(csv.DictReader(open(_f3, encoding='utf-8'))); _by = {_r['name']: _r for _r in _rows}
            for _r in _rows:
                if _r['merge_into'] and _r['merge_into'] in _by:
                    _t = _by[_r['merge_into']]; _t['bars'] = '; '.join(dict.fromkeys([b.strip() for b in (_t['bars'] + ';' + _r['bars']).split(';') if b.strip()]))
            _dr = []
            for _r in _rows:
                if _r['merge_into']: continue
                _b = (_bios.get(_r['name']) or {}).get('b', '') or _old.get(_re.sub('[^a-z0-9]', '', _r['name'].lower()), {}).get('bio', '')
                _pic = _r['picture_file']
                _islogo = _r['picture_type'] == 'logo'
                if _pic and not _islogo and os.path.exists(APP + _pic):   # a "photo" that is a logo on a plain white page reads as a logo (Athletic, Brew Dr, Biotic)
                    try:
                        from PIL import Image as _Im
                        _im = _Im.open(APP + _pic).convert('RGB'); _im.thumbnail((100, 100)); _w, _h = _im.size
                        _bp = [_im.getpixel((x, y)) for x in range(_w) for y in (0, 1, _h - 2, _h - 1)] + [_im.getpixel((x, y)) for y in range(_h) for x in (0, 1, _w - 2, _w - 1)]
                        _islogo = min(sum(q) / 3 for q in _bp) > 238 and max(max(q) - min(q) for q in _bp) < 12
                    except Exception: pass
                _dr.append({'year': '2026', 'lu': 'drinks', 'name': _r['name'], 'status': _r['status'], 'file': _pic if _pic and os.path.exists(APP + _pic) else '',
                            'logo': _pic if _islogo else '', 'line': _r['line'], 'bio': _b, 'kind': ' \u00b7 '.join(x for x in (_r['kind'], _r['styles'].replace(';', ',')) if x),
                            'places': _r['bars'].replace(';', ' \u00b7'), 'web': _r['website']})
            _WPL[('2026', 'drinks')] = _dr
    return _WPL
def _wpfull(name, y):   # the whole WordPress bio, for the listing's page
    for (_y, _lu), _rs in _wpl().items():
        if _y != y: continue
        for _r in _rs:
            if _re.sub('[^a-z0-9]', '', _r['name'].lower()) == _re.sub('[^a-z0-9]', '', name.lower()) and _r.get('bio'): return _r['bio'].strip()
    return ''
def _wpbio(name, y):   # the listing's own WordPress bio, first sentence, as the card line
    for (_y, _lu), _rs in _wpl().items():
        if _y != y: continue
        for _r in _rs:
            if _re.sub('[^a-z0-9]', '', _r['name'].lower()) == _re.sub('[^a-z0-9]', '', name.lower()) and _r['bio']:
                _b = _r['bio'].strip(); _m = _re.match(r'(.{25,170}?[.!?])(\s|$)', _b)
                return (_m.group(1) if _m else (_b if len(_b) <= 150 else _b[:150].rsplit(' ', 1)[0] + '\u2026')) if _b else ''
    return ''
def pick_html(groups):
    # Dec 2 (Zale, shape A): one picker box for Lineup, Archive and the year pages (pick.js / pick.css)
    q = 'What kind of music do you love?' if len(groups) == 1 else 'What do you love?'
    return ('<div class="pk" data-groups="%s"><button type="button" class="pk-b" aria-expanded="false" aria-haspopup="dialog"><span class="pk-in2"><span class="pk-q">%s</span>'
            '<span class="pk-a"><b>Everything</b></span></span><span class="pk-c" aria-hidden="true"></span></button><div class="pk-sh" hidden><div class="pk-dim"></div>'
            '<div class="pk-in" role="dialog" aria-label="%s"><div class="pk-grab"></div><button type="button" class="pk-x" aria-label="Close">\u00d7</button><div class="pk-top"></div><div class="pk-body"></div>'
            '<div class="pk-foot"><button type="button" class="pk-clear" hidden>Clear</button><button type="button" class="pk-go">Show</button></div></div></div></div>') % (E(json.dumps(groups, ensure_ascii=False)), q, q)

_ALINES = json.load(open(ROOT + 'arch_lines.json'))  # r44: Copy Review's one line per card (archCT l, copy_review-39), 93 characters or fewer
def vcard(n, y, k, g, p, pos):
    h = _vcard(n, y, k, g, p, pos)
    ln = _ALINES.get('%s|%s|%s' % (k, ''.join(c for c in _ud.normalize('NFD', n.lower()) if c.isalnum() and ord(c) < 128), y), '')
    # r55 (Zale, Nov 22 19:32): desktop shows 3 bigger cards across WITH the three-line blurb; phone (two-up) hides it in CSS
    h = h.replace('</span><span class="cstory">', '</span><span class="cline">%s</span><span class="cstory">' % E(ln), 1) if ln and '<span class="cstory">' in h else h
    q = act_queue(n, y)  # r51: the player queues this act's songs across the years, starting with this card's
    return h.replace('<span class="pz" data-clip=', '<span class="pz" data-q="%s" data-clip=' % _h.escape(q, quote=True), 1) if q.count(';;') else h
def _vcard(n, y, k, g, p, pos):
    if not p:  # no photo for that year: a plain site-color card, same anatomy; r36: it still plays the act's best song when the ledger has one
        _cv = archive_clip(n, y)
        g_all, g = gall_n(n, g), gp_n(n, g)
        return ('<a class="card tt arch nop%s" data-g="%s" data-art="%s" data-an="%s" data-ay="' + str(y) + '" href="#"><span class="cyr">%s</span>%s%s'
                '<span class="cbody"><span class="krow"><span class="k k-%s">%s</span></span><span class="cname">%s</span>%s</span></a>') % (
                ' pc' if _cv else '', E(g_all), _aslug(n), E(n), y, star(n, y), photo_play(_cv, n) if _cv else '', k, KLAB[k], E(n), '<span class="cstory">Their story \u2192</span>' if _cv else '')
    return card(n, y, k, g, img(p, 520), pos, archive_clip(n, y), 'tt arch').replace('<img src=', '<img loading="lazy" src=', 1)
leg.append(("I’m With Her", 2018, 'Bluegrass', 'i/p9615.jpg', '22% 50%'))
deep.append(('Black Mountain', 2011, 'Psych', 'i/p9704.jpg', '100% 50%'))

# fill the archive out from live data so the sticky bar has a long scroll to work against
def _canon(n):
    k = _aslug(n); return _ALIAS.get(k, k)
_FT = json.load(open(APP + 'focus-tall.json'))
# r32 (Zale, Nov 21): an archive card with no same-year catalog photo takes a same-year frame: first the year reel's own frame
# (already on the site), then a YouTube frame of that year's Pickathon video, picked by eye (build/arch_frames.json).
# Archive cards only: these frames never enter yearPhotos, so year pages and artist galleries keep real photos.
ARCHF = {}
for _yy, _fr in d['yearReel'].items():
    for _f in _fr:
        _i = _f.get('i') or ''
        if _i and not _i.startswith('http') and 'poster' not in _i and not os.path.basename(_i).startswith(('tf', 'tfw')) and os.path.exists(APP + _i):
            ARCHF.setdefault((_canon(_f['n']), _yy), _i)
for _yy, _acts in json.load(open(ROOT + 'arch_frames.json')).items():
    for _n2, _v in _acts.items():
        ARCHF.setdefault((_canon(_n2), _yy), _v['i']); EXTF[_v['i']] = _v['f']
def _fill(lst, kind, want):
    # r30: the hand-picked openers stay only while the class table still gives the act that class in some year
    _ever = {_canon(a['n']) for yy in d['yearBill'] for a in d['yearBill'][yy] if not a.get('c') and a['k'] == kind}
    _out = [x[0] for x in lst if _canon(x[0]) not in _ever]
    if _out: print('archive: hand-picked %s no longer in that class, left out: %s' % (kind, _out))
    lst[:] = [x for x in lst if _canon(x[0]) in _ever]
    have = {_canon(x[0]) for x in lst}
    first = {}
    for yy in sorted(d['yearBill']):
        for a in d['yearBill'][yy]:
            if a.get('c') or a['k'] != kind: continue
            key = _canon(a['n'])
            if key in first or key in have: continue
            p = (d['yearPhotos'].get(yy, {}).get(a['n']) or {}).get('i')
            if not p or p.startswith('http') or not (os.path.exists(APP + p) or os.path.exists(ROOT + p)): p = ''
            if not p: p = ARCHF.get((_canon(a['n']), yy), '')  # r32: same-year reel frame or video frame (archive only)
            v = (_FT.get(p) or EXTF.get(p)) if p else None
            first[key] = (a['n'], int(yy), GSHORT.get(a.get('g'), ''), p, ('%s%% %s%%' % (v[0], v[1])) if v else '50% 35%', a.get('m') or 0)
    # r30 (Nov 21): every act that held the class in any year (Zale, Nov 13), at its first year in that class; photos first, then by size.
    # No cap: the count on the button is the number of cards drawn, never a typed number.
    extra = sorted(first.values(), key=lambda t: (not t[3], -t[5]))
    lst.extend(t[:5] for t in extra)
_fill(disc, 'disc', 0); _fill(leg, 'leg', 0); _fill(deep, 'deep', 0)
# Dec 2 (Zale): Deep cuts holds every other act that played (Neither too), so no act with video is missing from the Archive
_have = {_canon(x[0]) for L_ in (disc, leg, deep) for x in L_}
_NONEADD = set()
for _yy in sorted(d['yearBill']):
    for _a in d['yearBill'][_yy]:
        if _a.get('c') or _a['k'] != 'none' or _canon(_a['n']) in _have: continue
        _p = (d['yearPhotos'].get(_yy, {}).get(_a['n']) or {}).get('i')
        if not _p or _p.startswith('http') or not (os.path.exists(APP + _p) or os.path.exists(ROOT + _p)): _p = ARCHF.get((_canon(_a['n']), _yy), '')
        _v = (_FT.get(_p) or EXTF.get(_p)) if _p else None
        _have.add(_canon(_a['n'])); _NONEADD.add(_canon(_a['n'])); deep.append((_a['n'], int(_yy), GSHORT.get(_a.get('g'), ''), _p, ('%s%% %s%%' % (_v[0], _v[1])) if _v else '50% 35%'))
# r40 (Zale, Nov 22: video only, hide the rest): the Archive draws only acts that have a song to play; counts follow the cards drawn
for _lst in (disc, leg, deep):
    _keep = [x for x in _lst if archive_clip(x[0], x[1])]
    print('archive: %d cards with no song left out' % (len(_lst) - len(_keep)))
    _st = [0, 0, 0]
    for _x in _keep:
        _u = archive_clip(_x[0], _x[1]); _kk = ''.join(ch for ch in _ud.normalize('NFD', _CLIPALIAS.get(_x[0], _x[0]).lower()) if ch.isalnum())
        _yy = [int(a) for (b, a), u2 in CLIPY.items() if b == _kk and u2 == _u]
        _st[0 if int(_x[1]) in _yy else (1 if _yy and min(_yy) > int(_x[1]) else 2)] += 1
    print('archive clips: same year %d, later year %d, earlier year %d' % tuple(_st))
    _lst[:] = _keep
# r42 (Zale, Nov 22): top-ranked Discoveries in one batch for Home (design_home-40): same cards, same clips, same tags as the Archive
_mag = {}
for _r in csv.DictReader(open(_CT, encoding='utf-8-sig')):
    if _r.get('site_row') == 'yes' and _r.get('class') == 'Discovery':
        try: _mag[(_aslug(_r.get('lineup_act') or _r['act']), _r['year'])] = float(_r.get('magnitude_dec') or 0)
        except ValueError: pass
_rows = []
for x in disc:
    _y = str(x[1]); _rows.append((_mag.get((_aslug(x[0]), _y), 0), x[0], _y, archive_clip(x[0], x[1]), '|'.join(tags_of(x[0]))))
_rows.sort(key=lambda r: (-r[0], r[1]))
with open(ROOT + 'home_top_discoveries.csv', 'w', newline='', encoding='utf-8') as _f:
    _w = csv.writer(_f); _w.writerow(['rank', 'act', 'first_year', 'magnitude_dec', 'clip_url', 'tags'])
    for _i, r in enumerate(_rows, 1): _w.writerow([_i, r[1], r[2], r[0], r[3], r[4]])

# r47 (Zale, Nov 22: "one mixed feed"): the Archive opens on All, every class mixed, biggest today first (class table magnitude_dec);
# an act held in two classes shows once under All (its bigger card); Discoveries / Legends / Deep cuts stay as filters, each by magnitude too
_magall = {}
for _r in csv.DictReader(open(_CT, encoding='utf-8-sig')):
    if _r.get('site_row') != 'yes': continue
    try: _mv = float(_r.get('magnitude_dec') or 0)
    except ValueError: continue
    for _nm in {_r.get('lineup_act') or '', _r['act']}:
        if _nm: _magall[(_canon(_nm), _r['year'])] = max(_mv, _magall.get((_canon(_nm), _r['year']), 0))
def _mg(x): return _magall.get((_canon(x[0]), str(x[1])), 0)
for _lst in (disc, leg, deep): _lst.sort(key=lambda x: (-_mg(x), x[0]))
ARCH_ALL, _seen = [], set()
for k, x in sorted([('disc', x) for x in disc] + [('leg', x) for x in leg] + [('deep', x) for x in deep], key=lambda t: (-_mg(t[1]), {'disc': 0, 'leg': 1, 'deep': 2}[t[0]], t[1][0])):
    if _canon(x[0]) in _seen: continue
    _seen.add(_canon(x[0])); ARCH_ALL.append((k,) + tuple(x))
print('archive All: %d cards (%d acts in two classes shown once)' % (len(ARCH_ALL), len(disc) + len(leg) + len(deep) - len(ARCH_ALL)))
bars = [(1, [58, 34]), (1, [70]), (2, [40, 44]), (2, [30, 26, 30]), (3, [22, 28, 20, 18]), (3, [18, 24, 16, 26]), (4, [14, 18, 12, 16, 14]), (4, [12, 16, 18, 12, 10])]
barh = ''.join('<div class="br b%d">%s</div>' % (lv, ''.join('<i style="width:%d%%"></i>' % w for w in ws)) for lv, ws in bars)
s1 = header('Lineup', 'Aug 5–8, 2027', back=False, chip='2027')
# r60 (Zale, Nov 22 20:18): 2027 gets the same paper frame on desktop, with no logo yet: plum frame, the year's horizon on top, a gold printed border on the poster card
P27 = {'paper': '#F2EDE3', 'ink': '#3B2935', 'light': '#E3B5CF', 'warm': '#F2CF62', 'stripe': ['#F2CF62', '#86526B', '#E3B5CF'], 'band': '#86526B'}
year_wall('')  # fills _YW
# Dec 13 (Zale): the old 2027 preview page (s1_2027.html/.css/.js) is archived (_catalogs/archive/design_lineup_watch/old_lineup_s1_dec13/); the Lineup route shows s27 (season_page.py).

P24 = d['yearBrand']['2024']
# ---------- SCREEN 3: Geese ----------
ap = d['actPages']['geese']
sug = [('Alvvays', 2016, 'i/p9601.jpg', '50% 40%'), ('Faye Webster', 2022, 'i/p9611.jpg', '30% 40%'), ('Lucy Dacus', 2017, 'i/p9621.jpg', '60% 40%'),
       ('Mac DeMarco', 2014, 'i/p9622.jpg', '70% 40%'), ('Wet Leg', 2022, 'i/p9642.jpg', '60% 40%')]
s3 = header('Geese', 'Pickathon 2024')
s3 += ('<section class="hero hact"><img src="%s" alt="" style="object-position:38%% 40%%"><div class="hero-sc"></div>'
       '<button class="starb" aria-label="Add to my top five">%s</button>%s'
       '<div class="hero-tx"><p class="krow"><span class="k k-disc">Discovery</span><span class="g">Indie rock &amp; pop</span></p><h1 class="act">Geese</h1>'
       '<p class="hero-meta">Pickathon 2024 · Galaxy Barn</p><div class="dots"><i class="on"></i><i></i><i></i><i></i></div></div></section>') % (
       img('i/y24-geese.jpg', 1100, 80), ICON['star'], play('lg'))
s3 += ('<a class="yrblock" href="#" style="--paper:%s;--ink:%s;--ink2:%s"><div class="stripe">%s</div><div class="yb-in"><img src="%s" alt="">'
       '<div><b>Pickathon 2024</b><span>August 1–4, 2024 · Pendarvis Farm</span><em>See the whole 2024 lineup %s</em></div></div></a>') % (
       P24['paper'], P24['ink'], P24['ink2'], ''.join('<i style="background:%s"></i>' % c for c in P24['stripe'][:3]),
       img('i/y24-badge-keyline.png', 240, fmt='PNG'), ICON['arrow'])
s3 += ('<section class="acts"><a class="btn gold" href="#"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg> Watch Geese</a>'
       '<div class="row2"><a class="btn line" href="#">%s Listen to Geese</a><button class="btn line sq" aria-label="Share">%s</button></div></section>') % (ICON['note'], ICON['share'])
story = list(ap['story']) + [{'t': ''}] * 4   # r105: live data.json may carry fewer than four parts (Copy Review's three-part pages)
s3 += '<section class="liner"><p class="kick">Liner notes</p><p class="lead">%s</p>' % E(story[0]['t'])
s3 += '<h3>Before they played</h3><p class="body">%s</p>' % E(story[1]['t'])
s3 += ('<h3>At Pickathon</h3><ul class="sets"><li><span>Saturday · 6 p.m.</span><b>Slab</b></li><li><span>Saturday · 1 a.m.</span><a href="#">Galaxy Barn</a></li>'
       '<li><span>Sunday · 9 p.m.</span><a href="#">Woods</a></li></ul><p class="body">%s</p>') % E(story[2]['t'])
s3 += '<h3>Since <small>as of November 2026</small></h3><p class="body">%s</p></section>' % E(story[3]['t'])
s3 += ('<section class="shelf vids"><div class="sh-h"><div><p class="kick">Filmed on the farm</p><h2>Videos · Pickathon 2024</h2></div></div><div class="swipe">'
       '<a class="vid" href="#"><span class="vth"><img src="%s" alt="" style="object-position:50%% 35%%">%s</span><b>Tomorrow’s Crusade</b><span>Slab Sessions · Pickathon 2024</span></a>'
       '<a class="vid" href="#"><span class="vth"><img src="%s" alt="" style="object-position:50%% 40%%">%s</span><b>Geese, full set</b><span>Woods · Pickathon 2024</span></a>'
       '</div></section>') % (img('i/y24g2-geese.jpg', 600), play('sm'), img('i/y24g1-geese.jpg', 600), play('sm'))
s3 += '<section class="theirs"><p class="kick">Their Pickathons</p><div class="filt"><a class="chip on" href="#">Pickathon 2024</a></div></section>'
s3 += shelf('Same sound, other summers', 'IF YOU LIKE GEESE', 'Indie rock bands who stand about where Geese stand today.', '',
            [card(n, y, 'disc', 'Indie rock', img(p, 520), pos) for n, y, p, pos in sug]).replace(
            '<a class="card seeall" href="#"><span class="sa-n"></span><span class="sa-t">See all If You Like Geese', '<a class="card seeall" href="#"><span class="sa-n"></span><span class="sa-t">More indie rock')

# ---------- every year, one template ----------
NUM = {1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten'}
FOC = json.load(open(APP + 'focus-tall.json')); FOCH = json.load(open(APP + 'focus-hero.json'))
def fpos(p, tab=FOC):
    v = tab.get(p) or EXTF.get(p)
    return '%s%% %s%%' % (v[0], v[1]) if v else '50% 35%'
def loc(p):
    return bool(p) and not p.startswith('http') and (os.path.exists(APP + p) or os.path.exists(ROOT + p))
def norm(n):
    return n.replace('“', '"').replace('”', '"').replace('’', "'").lower().strip()
VID = set()
for v in d['videos']:
    if v.get('a') and not v.get('f'):
        VID.add((norm(v['a']), str(v.get('y'))))
CD = {(norm(k), str(v['y'])): v['t'] for k, v in d['cdmap'].items()}
YEARS = sorted(d['yearBill'].keys(), reverse=True)

def name_lines(n):
    words = n.upper().replace('"', '').split(); lines = []; cur = ''
    for w in words:
        if cur and len(cur) + 1 + len(w) <= 9: cur += ' ' + w
        else:
            if cur: lines.append(cur)
            cur = w
    lines.append(cur)
    return lines

def _bio(n, y, k):
    """Dec 2: one line under a name on the year page: Copy Review's year_line, else the first line of the card line."""
    v = _YRL.get((_k0(n), str(y))) or _rline(n, y, k) or ''
    return v.split('\n')[0].strip()

def tile(a, y, P, photo):
    n = a['n']; k = a['k']; cd = CD.get((norm(n), y)); vid = (norm(n), y) in VID
    if photo:
        # Dec 2 23:40 (Zale, Farm Music Guide reference): Begin here is a shelf of big photo cards; the class word, the name in the display face
        # and Copy Review's one-line year line sit on the photo. No genre (it was unreadable). The whole card opens the artist page.
        bio = _bio(n, y, k)
        return ('<a class="card tt bh" data-g="%s" data-art="%s" data-an="%s" data-ay="%s" href="#"><img src="%s" alt="" style="object-position:%s">'
                '<span class="bh-tx"><span class="k k-%s">%s</span><span class="bh-n">%s</span>%s%s</span></a>') % (
                E(gall_n(n, '')), _aslug(n), E(n), y, img(photo, 760), fpos(photo), k, KLAB[k], E(n),
                ('<span class="bh-l">%s</span>' % E(bio)) if bio else '', ('<span class="ctrk">%s · CD</span>' % E(cd)) if cd else '')
    if P.get('_bt'):   # Dec 3 (Zale picked the poster-type card): no photo -> the name set big in the year's poster inks on its paper, same 4:5 as the photo cards
        lines = name_lines(n); L = max(len(x) for x in lines)
        fs = max(24, min(74, 250 / (0.68 * L), 220 / (len(lines) * 0.95)))
        _stp = (list(P.get('stripe', [])) + [P['ink2'], P['band'], P['ink']])[:3]
        _ic = 'ext/icons/y%s-icon.png' % y[2:]
        bio = _bio(n, y, k)
        return ('<a class="card tt bh bt" data-g="%s" data-art="%s" data-an="%s" data-ay="%s" href="#" style="--paper:%s;--ink:%s;--ink2:%s;--t1:%s;--t2:%s;--t3:%s">%s'
                '<span class="bt-tx"><span class="bt-k">%s</span><span class="bt-n" style="font-size:%.0fpx">%s</span>%s%s</span></a>') % (
                E(gall_n(n, '')), _aslug(n), E(n), y, P['paper'], P['ink'], P['ink2'], _stp[0], _stp[1], _stp[2],
                ('<img class="bt-bdg" alt="" src="%s">' % img(_ic, 240, fmt='PNG')) if os.path.exists(ROOT + _ic) else '', KLAB[k], fs, '<br>'.join(E(x) for x in lines),
                ('<span class="bt-l">%s</span>' % E(bio)) if bio else '', ('<span class="bt-l bt-cd">%s · %s CD</span>' % (E(cd), y)) if cd else '')
    lines = name_lines(n); L = max(len(x) for x in lines)
    fs = max(13.5, min(40, 150 / (0.76 * L)))
    if len(lines) > 3: fs = min(fs, 21)
    if len(n) > 30: fs = min(fs, 14.5)
    elif len(n) > 20: fs = min(fs, 17)
    foot = ('<span class="yt-y">%s · %s CD</span>' % (E(cd), y)) if cd else '<span class="yt-y">Pickathon %s</span>' % y
    return ('<a class="card tt ytile" data-art="%s" data-an="%s" href="#" style="--paper:%s;--ink:%s;--ink2:%s;--band:%s"><span class="yt-k">%s</span>'
            '<span class="yt-n" style="font-size:max(var(--lab),%.1fpx)">%s</span>%s</a>') % (_aslug(n), E(n), P['paper'], P['ink'], P['ink2'], P['band'], KLAB[k], fs, '<br>'.join(E(x) for x in lines), foot)

YREEL = {}
# Dec 21 (design_studio-988): past-summer hero photos swapped because no crop keeps the lead clear of the names. Each is another
# same-year performance photo of that act from Photo Catalog's web copies (find_media_v1), checked by eye.
_HSWAP = {(_canon('Wolf Parade'), '2016'): 'ext/hero_swaps/PHO-0003062.jpg'}
_RF = json.load(open(ROOT + 'reel_focus.json'))
# r66 (Copy Review copy_review-50, Nov 22): a three-line then -> now line for every Music act-year (473 that had none), from branch copy-review-nov22b data.json actYearLines
_AYL = {}
for _o in json.load(open(ROOT + 'act_year_lines.json', encoding='utf-8')):
    _AYL[(''.join(c for c in _ud.normalize('NFD', _o['n'].lower()) if c.isalnum() and ord(c) < 128), str(_o['y']))] = _o['l']
# r78 (Nov 22 23:05): Copy Review's newest lines ride in their stories_<year> CSVs (copy_review-55); those win over older lines
import glob as _gl0
_SLN = {}
for _f in sorted(_gl0.glob(ROOT + 'stories/stories_*.csv')):
    for _r in csv.DictReader(open(_f, encoding='utf-8-sig')):
        if _r.get('line'): _SLN[(''.join(c for c in _ud.normalize('NFD', _r['act'].lower()) if c.isalnum() and ord(c) < 128), str(_r['year']))] = _r['line']
# r87 (Zale, Nov 24 07:22, copy_review-59): three reels, three lines. The year reel uses Copy Review's year-reel line (what that summer
# meant, ~120 characters), the artist page photo uses the artist-reel line (what came after that visit); the card line stays the fallback.
_YRL, _ARL = {}, {}
def _k0(n): return ''.join(c for c in _ud.normalize('NFD', n.lower()) if c.isalnum() and ord(c) < 128)
for _f in sorted(_gl0.glob(ROOT + 'reels/reel_archive_set_*.csv')):
    for _r in csv.DictReader(open(_f, encoding='utf-8-sig')):
        if (_r.get('year_reel_new') or '').strip(): _YRL[(_k0(_r['act']), str(_r['year']))] = _r['year_reel_new'].strip()
        if (_r.get('artist_reel') or '').strip(): _ARL.setdefault((_k0(_r['act']), str(_r['year'])), _r['artist_reel'].strip())
for _f in sorted(_gl0.glob(ROOT + 'stories/stories_changes_returns_*.csv')):
    for _r in csv.DictReader(open(_f, encoding='utf-8-sig')):
        if (_r.get('artist_reel_line') or '').strip(): _ARL[(_k0(_r['act']), str(_r['year']))] = _r['artist_reel_line'].strip()
# r105: Copy Review's then-and-now artist reel lines for all 26 years (copy_review-114/-115) load last, so they beat the older returns lines
for _f in sorted(_gl0.glob(ROOT + 'reels/artist_reel_*.csv')):
    for _r in csv.DictReader(open(_f, encoding='utf-8-sig')):
        if (_r.get('artist_reel_line') or '').strip(): _ARL[(_k0(_r['act']), str(_r['year']))] = _r['artist_reel_line'].strip()
# r121 (Zale Dec 2: "check you have the latest copy"): Copy Review's card lines (card_lines_<year>_*_draftN.csv: archive_line, year_line,
# artist_line), highest draft per year, are newer than artist_reel_*; their artist_line wins on the artist photo.
_CLF = {}
for _f in _gl0.glob(ROOT + 'stories/card_lines_*.csv'):
    _m = __import__('re').search(r'card_lines_(\d{4})_.*draft(\d+)', os.path.basename(_f))
    if _m and int(_m.group(2)) >= _CLF.get(_m.group(1), (0, ''))[0]: _CLF[_m.group(1)] = (int(_m.group(2)), _f)
_NCL = 0
for _y, (_dn, _f) in sorted(_CLF.items()):
    for _r in csv.DictReader(open(_f, encoding='utf-8-sig')):
        if (_r.get('artist_line') or '').strip(): _ARL[(_k0(_r['act']), str(_r['year']))] = _r['artist_line'].strip(); _NCL += 1
        # Dec 2 22:27 (Zale: the reels use the latest text we developed with Copy): the card lines' year_line is newer than the
        # Nov 24 reel-archive year lines, so it carries the year reel's frame
        if (_r.get('year_line') or '').strip(): _YRL[(_k0(_r['act']), str(_r['year']))] = _r['year_line'].strip()
print('card lines: %d artist lines from %d year files' % (_NCL, len(_CLF)))
print('reel lines: %d year-reel, %d artist-reel' % (len(_YRL), len(_ARL)))
def _rline(n, y, k):  # r50: the reel frame carries Copy Review's three-line card line (then -> now) when one exists
    sl_ = ''.join(c for c in _ud.normalize('NFD', n.lower()) if c.isalnum() and ord(c) < 128)
    if (sl_, str(y)) in _SLN: return _SLN[(sl_, str(y))]
    for kk in (k, 'disc', 'leg', 'deep'):
        v = _ALINES.get('%s|%s|%s' % (kk, sl_, y))
        if v: return v
    return _AYL.get((sl_, str(y)), '')
def _postimg(y):
    """r61 (Zale, Nov 22 20:23): the frame shows a close-up of that year's own poster art, washed in the frame color."""
    for p_ in ('i/y%s-poster.webp' % y[2:], 'i/y%s-centre.webp' % y[2:]):
        if os.path.exists(_src(p_)): return img(p_, 1400, 70)
    return 'data:,'
def _lum(c):
    r, g, b = (int(c[i:i+2], 16) / 255 for i in (1, 3, 5)); return .2126 * r + .7152 * g + .0722 * b
def _grl(c):
    v = [int(c[i:i+2], 16) / 255 for i in (1, 3, 5)]; v = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in v]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
def _gcr(a, b): la, lb = sorted([_grl(a), _grl(b)]); return (lb + .05) / (la + .05)
def _acc(P, bg='#2A2527'):
    """r71 (Zale, Nov 22 21:45, picked Light): the artist page's labels take the year's own boldest color that still reads 4.5:1 on the dark page."""
    import colorsys
    cs = [c for c in [P.get('warm'), P.get('light'), P.get('band'), P.get('ink2'), P['paper']] + list(P.get('stripe', [])) if c and len(c) == 7 and _gcr(c, bg) >= 4.5]
    def sc(c):
        r, g, b = (int(c[i:i+2], 16) / 255 for i in (1, 3, 5)); return max(r, g, b) - min(r, g, b)  # chroma: near-whites don't count as a color
    best = max(cs, key=sc) if cs else None
    return best if best and sc(best) >= .28 else '#D6B54A'  # no real color that reads: keep the site gold
def _mat(P):
    """r56c (Zale, Nov 22): the frame takes the year's boldest color; the poster and photo stay on paper below it."""
    import colorsys
    pa = P['paper'].upper()
    cs = [c for c in [P.get('band'), P.get('warm'), P.get('light')] + list(P.get('stripe', [])) if c and c.upper() != pa and len(c) == 7]
    def sc(c):
        r, g, b = (int(c[i:i+2], 16) / 255 for i in (1, 3, 5)); h_, l_, s_ = colorsys.rgb_to_hls(r, g, b)
        return s_ * (1 - abs(l_ - .45) * 1.4)
    return max(cs, key=sc) if cs else P['band']
EARLY_ART = {y_: 'ext/art/y%s-art-centre.png' % y_[2:] for y_ in ['2000','2001','2002','2003','2004','2005','2006'] if os.path.exists(ROOT + 'ext/art/y%s-art-centre.png' % y_[2:])}
def _hzn(y, where):
    """r93 MOCK (Zale, Nov 24 10:09; artwork-52 PREVIEW, not final): Artwork's top-edge horizon, art only, on the dark bar, its flat bottom on
    the line where the bar meets the page; the same strip on the year page and that year's artist pages. Decision due before the push."""
    f = 'ext/horizons/y%s-horizon.png' % str(y)[2:]
    if not os.path.exists(ROOT + f): return ''
    return '<div class="hzn hzn-%s" aria-hidden="true"><img src="%s" alt=""></div>' % (where, img(f, 2400, fmt='PNG'))
def year_page(y):
    P = d['yearBrand'][y]; st = d['yearStory'].get(y, {}); yp = d['yearPhotos'].get(y, {})
    allb = d['yearBill'][y]
    music = [x for x in allb if not x.get('c')]
    other = sorted(set(x['c'].split(' · ')[0].replace('DJ', 'DJs') for x in allb if x.get('c')))
    ranked = any((x.get('m') or 0) > 0 for x in music)
    classed = [x for x in music if x['k'] != 'none']
    today = sorted(classed, key=lambda x: (-(x.get('m') or 0), KORD[x['k']])) if ranked else classed
    today_all = today + [x for x in music if x['k'] == 'none']
    ten = today[:10]; others = [x for x in today_all if x not in ten]
    ph = lambda a: (yp.get(a['n'], {}).get('i') if loc(yp.get(a['n'], {}).get('i')) else None)
    h = header('', '', chip=y)
    h += _hzn(y, 'yr')
    reel = _YR20.get(y) or d['yearReel'].get(y, []); r0 = reel[0] if reel else None
    hero = None
    if r0 and loc(r0.get('i')) and 'poster' not in r0['i']:
        kk = (r0.get('k') or '').split(' · ')
        _hv = r0.get('v', '') if (r0.get('v') or '').split('&')[0] in YURLS.get(y, ()) else ''  # r57: same-year song or none
        hero = (r0['i'], r0['n'], kk[0] if kk else '', kk[1] if len(kk) > 1 else '', r0.get('l', ''), bool(_hv), _hv)
    elif ten and ph(ten[0]):
        a0 = ten[0]; hero = (ph(a0), a0['n'], KLAB[a0['k']], gp_a(a0), '', False, '')
    # r45 (Zale, Nov 22): every year opens on a ten-band reel built from TODAY's magnitude (class table magnitude_dec), top act first.
    # Photo: that year's catalog photo, else a same-year reel or video frame. Song: that year's clip, else the nearest later year, then earlier.
    # Plays on its own, 4 seconds a frame, hard cut (no crossfade); tap a segment to jump; tap the photo to play the song.
    _ov = {r['n']: r for r in reel}
    sl = []
    _ovc = {_canon(r['n']): r for r in reel}
    # Dec 2 (Zale): bring back the hand-picked Nov 20 reel photos and songs (ext/year_reel_nov20.json); they win over catalog picks,
    # the order stays today's magnitude (Nov 22 rule), and Nov 20 frames for acts outside the top fill any gap.
    _n20 = {_canon(r['n']): r for r in _YR20.get(y, []) if r.get('i') and loc(r['i']) and 'poster' not in r['i']}
    _seen = set()
    for a in today + [x for x in today_all if _canon(x['n']) in _n20 and x not in today]:
        o = _n20.get(_canon(a['n'])) or _ov.get(a['n']) or _ovc.get(_canon(a['n'])) or {}
        rp = o.get('i') if (o.get('i') and loc(o['i']) and 'poster' not in o['i']) else ''
        p = rp or ph(a) or ARCHF.get((_canon(a['n']), y), '')
        if (_canon(a['n']), str(y)) in _HSWAP: p = _HSWAP[(_canon(a['n']), str(y))]   # Dec 21 (design_studio-988): a hero photo that can't be cropped, swapped for another same-year set photo
        _ov20 = (o.get('v') or '') if (o.get('v') or '').split('&')[0] in YURLS.get(y, ()) or _canon(a['n']) in _n20 else ''
        clip = _ov20 or year_clip(a['n'], y)
        if _canon(a['n']) in _seen: continue
        _seen.add(_canon(a['n']))
        if not p or 'poster' in p or not clip or p in _RF['drop']: continue  # every frame plays a song (Zale: 'we go to different videos if we can't find them')
        _fx = _RF['focus'].get(p)
        sl.append({'i': img(p, 1100, 80), 'raw': p, 'pos': ('%s%% %s%%' % tuple(_fx)) if _fx else fpos(p, FOC), 'n': a['n'], 'k': KLAB[a['k']], 'g': gp_a(a), 'l': _YRL.get((_k0(a['n']), str(y))) or _rline(a['n'], y, a['k']) or o.get('l', ''), 'clip': clip, 'sg': (o.get('sg', '') if _canon(a['n']) in _n20 and clip == _ov20 else '')})
        if len(sl) == 10: break
    if not sl and hero:
        sl = [{'i': img(hero[0], 1100, 80), 'raw': hero[0], 'n': hero[1], 'k': hero[2], 'g': hero[3], 'l': hero[4], 'clip': hero[6], 'sg': ''}]
    YREEL[y] = sl
    _top = len(h)  # r49: hero + poster share one band (side by side on desktop)
    if sl: hero = hero or (sl[0]['raw'],)
    if hero:
        if sl:
            kc = {'Discovery': 'disc', 'Legend': 'leg', 'Deep cut': 'deep'}.get(sl[0]['k'], 'none')
            segs = ''.join('<i data-slide="%d"%s><b></b></i>' % (k, ' class="on"' if k == 0 else '') for k in range(len(sl)))
            sattr = ' data-slides="%s"' % html.escape(json.dumps(sl), quote=True)
            h += ('<section class="hero hyr reel"%s><img src="%s" alt="" style="object-position:%s" data-clip="%s"><div class="hero-sc"></div><div class="segs">%s</div><span class="hyr-y">%s</span>%s'
                  '<div class="hero-tx"><p class="krow"><span class="k k-%s">%s</span><span class="g">%s</span></p><h1 class="act%s">%s</h1>%s</div></section>') % (
                  sattr, sl[0]['i'], sl[0].get('pos') or fpos(sl[0]['raw'], FOC), E(sl[0]['clip']), segs, y, clip_ring(sl[0]['clip'], 'lg'),
                  kc, E(sl[0]['k']), E(sl[0]['g']), ' sm' if len(sl[0]['n']) > 12 else '', E(sl[0]['n']), ('<p class="hero-sub">%s</p>' % E(sl[0]['l'])) if sl[0]['l'] else '')
        else:
            h += ('<section class="hero hyr"><img src="%s" alt="" style="object-position:%s"><div class="hero-sc"></div><div class="segs">%s</div><span class="hyr-y">%s</span>%s'
                  '<div class="hero-tx"><p class="krow"><span class="k k-%s">%s</span><span class="g">%s</span></p><h1 class="act%s">%s</h1>%s</div></section>') % (
                  img(hero[0], 1100, 80), fpos(hero[0], FOCH), '<i class="on"></i>' + '<i></i>' * (max(1, min(10, len(reel))) - 1), y, clip_ring(hero[6], 'lg'),
                  kc, E(hero[2]), E(hero[3]), ' sm' if len(hero[1]) > 12 else '', E(hero[1]), ('<p class="hero-sub">%s</p>' % E(hero[4])) if hero[4] else '')
    if y == '2024':
        badge = img('i/y24-badge-keyline.png', 460, fmt='PNG')
    elif y in EARLY_ART:
        badge = img(EARLY_ART[y], 460, fmt='PNG')  # r56: Artwork's approved 2000-2006 piece (artwork-46)
    else:
        badge = img(d['yearLogo'][y], 460, fmt='PNG')
    # r117 (Zale, Dec 1): where Artwork's top strip carries the year's art, the poster's mark is the year's circle icon (Artwork's cover set),
    # one consistent seal at the head of the bill; the faint art behind the names is gone
    if os.path.exists(ROOT + 'ext/horizons/y%s-horizon.png' % y[2:]) and os.path.exists(ROOT + 'ext/covers/y%s-cover.webp' % y[2:]):
        badge = img('ext/covers/y%s-cover.webp' % y[2:], 240, fmt='PNG')
    # r45 (Zale, Nov 22): the booking view is ordered and sized by AT-FESTIVAL magnitude (class table at_festival_magnitude_dec) from 2009 on; earlier years keep the printed poster order
    # r96 (Zale, Nov 24 10:55, the booking-number rule): rank by at_festival_magnitude_dec, high to low; Discovery ahead of Legend only on an
    # exact tie; blanks ("not measured") below the ranked acts in printed order; before 2009 the printed order stands
    _ko = {'disc': 0, 'leg': 1}
    then_list = ([x for x in sorted([x for x in music if x.get('mb') is not None], key=lambda x: (-x['mb'], _ko.get(x.get('kb', ''), 2)))] +
                 [x for x in music if x.get('mb') is None]) if (ranked and int(y) >= 2009) else music
    # r116 (Zale, Dec 1 11:38): the poster moves from 2006, the year Pickathon came to Pendarvis Farm; 1999-2005 are one still poster (printed bill)
    h += poster_block(P, badge, y, then_list, today_all, len(music), joined=bool(hero), ranked=ranked and int(y) >= 2006)
    # r56 (Zale, Nov 22): paper frame. The year's own art runs along the top (desktop), and the poster paper wraps photo and poster like a printed poster with a photo window
    _crown = ''  # r116 (Dec 1): Artwork's strip or nothing; no generated stand-in band (2006 has no strip yet)
    _st = (list(P.get('stripe', [])) + [P['ink']] * 3)[:3]
    _pale = _lum(P['paper']) > .82
    _tint = _mat(P)
    def _mix(a, b, t): return '#%02X%02X%02X' % tuple(round(int(a[i:i+2], 16) * (1 - t) + int(b[i:i+2], 16) * t) for i in (1, 3, 5))
    def _rl(c):
        v = [int(c[i:i+2], 16) / 255 for i in (1, 3, 5)]; v = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in v]
        return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
    def _dist(a, b): return sum((int(a[i:i+2], 16) - int(b[i:i+2], 16)) ** 2 for i in (1, 3, 5)) ** .5
    def _cr(a, b): la, lb = sorted([_rl(a), _rl(b)]); return (lb + .05) / (la + .05)
    _txt = [c for c in (P['ink'], P.get('ink2'), P.get('band')) if c and len(c) == 7 and _cr(c, P['paper']) >= 4.5]
    _pnl = P['paper']
    # r61 (Zale, Nov 22 20:23: "too much white still"): the panel takes one of the poster's own colors when every text color still reads 4.5:1 on it
    _bold = [c for c in [P.get('light'), P.get('warm')] + list(P.get('stripe', [])) if c and len(c) == 7 and _lum(c) < .9 and _dist(c, P['paper']) > 40 and all(_cr(x, c) >= 4.5 for x in _txt)]
    if _bold:
        import colorsys as _cs
        _pnl = max(_bold, key=lambda c: _cs.rgb_to_hls(*[int(c[i:i+2], 16) / 255 for i in (1, 3, 5)])[2])
    # r62 (Zale, Nov 22 20:29: "less white, more frequently"): no readable poster color for the panel -> a dark panel in the year's band color with light names
    _dark = None
    if not _bold and _cr(P['paper'], P['band']) >= 4.5:
        _lt = [c for c in [P.get('light'), P.get('warm')] + list(P.get('stripe', [])) if c and len(c) == 7 and _cr(c, P['band']) >= 4.5 and _dist(c, P['paper']) > 40]
        _dark = (P['band'], P['paper'], _lt[0] if _lt else P['paper'])
        _pnl = P['band']
    # r64 (Zale, Nov 22 20:54): two years set by eye: 2013 deep poster brown (the grey was weak), 2022 poster yellow (the badger lost its fill on maroon)
    _OVR = {'2013': ('#3E2A12', '#97D6C9', '#EC8015', 'dark'), '2022': ('#E2BD23', '#6B3030', '#3E1C1C', 'lit')}
    if y in _OVR:
        _o = _OVR[y]; _dark = _o[:3]; _pnl = _o[0]; _litp = _o[3] == 'lit'
    else:
        _litp = False
    if _dark: pass
    elif _bold: pass
    elif _lum(P['paper']) > .82:  # r57: pale paper takes a wash of the year color, eased back until every text color keeps 4.5:1
        for _t in (.14, .10, .07, .04):
            _c = _mix(P['paper'], _tint, _t)
            if all(_cr(x, _c) >= 4.5 for x in _txt): _pnl = _c; break
    _cand = [c for c in list(P.get('stripe', [])) + [P.get('light'), P.get('warm'), P['ink']] if c and len(c) == 7 and _dist(c, P['paper']) > 60]
    _band = max(_cand, key=lambda c: _dist(c, _tint)) if _cand else P['ink']  # r57: border band contrasts with the frame color
    # r116 (Dec 1): the one-card frame needs a colour that stands off both the poster panel and the dark page (2024's band blue vanished)
    _pan = _dark[0] if _dark else _pnl
    _frm = next((c for c in [_band] + list(P.get('stripe', [])) + [P.get('warm'), P.get('light'), P['paper']] if c and len(c) == 7 and _dist(c, _pan) > 70 and _dist(c, '#2B2628') > 70), _band)
    _hz = os.path.exists(ROOT + 'ext/horizons/y%s-horizon.png' % y[2:])
    h = h[:_top] + '<div class="yrtop framed%s%s" style="--paper:%s;--ink:%s;--mat:%s;--s1:%s;--s2:%s;--s3:%s;--tint:%s;--pnl:%s;--frm:%s;--post:url(%s)%s">%s' % ((' pale' if _pale else '') + (' dark' if _dark else '') + (' litp' if _litp else ''), ' has-hzn' if _hz else '', P['paper'], P['ink'], _mat(P), _band, _st[1], _st[2], _tint, _pnl, _frm, _postimg(y), (';--dkp:%s;--dki:%s;--dki2:%s' % _dark) if _dark else '', _crown) + h[_top:] + '</div>'
    # r93c (Zale, Nov 24 10:22, picked same join): the year's world ends on a thin accent line with the year icon on it, like the artist page
    _yic = 'ext/icons/y%s-icon.png' % y[2:]
    if os.path.exists(ROOT + _yic):
        h += '<div class="yjoin" aria-hidden="true"><img src="%s" alt=""></div>' % img(_yic, 240, fmt='PNG')
    if False and st.get('headline'):  # r103: year stories hidden for now (Zale Nov 24 13:31, copy_review-112); the words stay in Copy Review's file
        h += ('<section class="story short"><p class="kick">The %s story</p><p class="lead">%s.</p>%s</section>') % (y, E(st['headline'].rstrip('.')), ('<p class="body" hidden>%s</p><button class="chip stog" aria-expanded="false" data-open="Read the %s story" data-shut="Show less"><span>Read the %s story</span> %s</button>' % (E(st['story']), y, y, ICON['caret'])) if st.get('story') else '')
    lp = ''  # Nov 21 r27 (Zale): the lineup picker is off until the other lineups (Family, DJs, Comedy...) are drawn; it listed them with nothing behind them
    # r49 (Zale, Nov 22): the music question comes first, before "Begin here", and filters both Begin here and everyone below
    _gall = gopts([x for x in music if x.get('g')])
    # Dec 2 (Zale): the year page asks what you love first (music, comedy, stories, family), then the kind of music
    _nm = {}
    for _x in allb:
        _c = (_x.get('c') or '').split(' \u00b7 ')[0]
        for _id, _lab, _cat in _NMG:
            if _c == _cat and _x['n'] not in [z['n'] for z in _nm.get(_id, [])]: _nm.setdefault(_id, []).append(_x)
    for _id, _lab, _cat in _NMG:
        if _cat is None:
            for _r in _wpl().get((y, _id), []):
                if _r['name'] not in [z['n'] for z in _nm.get(_id, [])]: _nm.setdefault(_id, []).append({'n': _r['name'], 'wp': _r})
    _groups = [{'id': 'music', 'label': 'Music', 'kinds': _gall, 'all': 'Every kind'}] + [{'id': _id, 'label': _lab, 'sub': '%d in %s' % (len(_nm[_id]), y)} for _id, _lab, _cat in _NMG if _nm.get(_id)]
    _ypk = ''
    if int(y) >= 2007 and (len(_gall) >= 3 or len(_groups) > 1):   # Dec 3 (Zale): no explore panel or picker before 2007 (music only, 12-21 bands)
        # Dec 3 (Zale picked B): the title is a panel in the year's poster paper, its color stripe on top, the year badge off the right edge, a count of each lineup
        _W = {'music': ('band', 'bands'), 'dj': ('DJ', 'DJs'), 'comedy': ('comedian', 'comedians'), 'literary': ('storyteller', 'storytellers'), 'family': ('family act', 'family acts'), 'podcasts': ('podcast', 'podcasts'), 'wellness': ('wellness guide', 'wellness guides'), 'craft': ('craft maker', 'craft makers'), 'art': ('artist', 'artists'), 'food': ('food vendor', 'food vendors'), 'curation': ('Curation chef', 'Curation chefs'), 'drinks': ('drink maker', 'drink makers')}
        _cn = [(len(music), 'music')] + [(len(_nm[_id]), _id) for _id, _lab, _cat in _NMG if _nm.get(_id)]
        _cn = [c for c in _cn if c[0]]; _top3 = [_cn[0]] + sorted(_cn[1:], key=lambda c: -c[0])[:2]   # Dec 4: bands, then the two biggest other lineups, then 'and N more'
        _cl = ' \u00b7 '.join('%d %s' % (k, _W[i][0 if k == 1 else 1]) for k, i in _top3) + ((' and %d more lineup%s' % (len(_cn) - 3, '' if len(_cn) - 3 == 1 else 's')) if len(_cn) > 3 else '')
        _bdg = ('<img class="yp-bdg" alt="" src="%s">' % img(_yic, 360, fmt='PNG')) if os.path.exists(ROOT + _yic) else ''
        h += ('<section class="ypick yp-pan" style="--yp-p:%s;--yp-i:%s;--yp-s1:%s;--yp-s2:%s;--yp-s3:%s">%s<div class="yp-tx"><p class="yp-k">Pickathon %s</p>'
              '<h2 class="yp-h" data-y="%s">Explore the lineup</h2><p class="yp-c">%s</p></div>%s</section>') % (
              P['paper'], P['ink'], _band, _st[1], _st[2], _bdg, y, y, E(_cl), '' if ten else '<div class="yp-pick">%s</div>' % pick_html(_groups))
        _ypk = pick_html(_groups) if ten else ''   # Dec 3 (Zale): the picker sits on the Begin here line, right above the cards
    if ten:
        h += ('<section class="topten">%s<div class="tt-row"><div class="tt-hd"><h2 class="h-big">Begin here</h2><p class="sub k2">%s ways into Pickathon %s.</p></div>%s</div><div class="%s">%s</div></section>') % (
              lp, NUM.get(len(ten), str(len(ten))), y, ('<div class="yp-pick">%s</div>' % _ypk) if _ypk else '', 'bshelf', ''.join(tile(a, y, dict(P, _bt=1), ph(a)) for a in ten))
    gs = gopts([x for x in music if x.get('g')])
    withph = [a for a in others if ph(a)]
    if len(withph) >= 6:
        show = others; body = ''
        gs = gopts([x for x in others if x.get('g')])
        for _i, a in enumerate(show):
            g = gp_a(a); gA = gall_a(a); _b0 = len(body)
            if ph(a):
                _bl = _bio(a['n'], y, a.get('k'))   # Dec 2 23:40 (Zale): Keep wandering looks like Begin here: 4:5 photo, name and one line on it, no genre
                body += '<a class="mini mv" data-g="%s" data-art="%s" data-an="%s" data-ay="%s" href="#"><img loading="lazy" src="%s" alt="" style="object-position:%s"><span class="mv-tx"><b>%s</b>%s</span></a>' % (E(gA), _aslug(a['n']), E(a['n']), y, img(ph(a), 480, 72), fpos(ph(a), FOC), E(a['n']), ('<span>%s</span>' % E(_bl)) if _bl else '')
            else:
                body += '<a class="mini mv mvn" data-g="%s" data-art="%s" data-an="%s" href="#"><span class="mini-n" style="background:%s;color:%s">%s</span><span class="mv-tx"><span>%s</span></span></a>' % (E(gA), _aslug(a['n']), E(a['n']), P['paper'], P['ink'], E(a['n'].upper()), E(_bio(a['n'], y, a.get('k'))))
            if _i >= 8: body = body[:_b0] + body[_b0:].replace('<a class="mini ', '<a class="mini xtra ', 1)
        sel = '#y%s .mini' % y
        body = '<div class="grid2 minis">%s</div>' % body + ('<button class="btn line wide evy">See everyone · %d more</button>' % (len(others) - 8) if len(others) > 8 else '')
    else:
        sel = '#y%s .row' % y
        gs = gopts([x for x in others if x.get('g')])
        body = '<div class="rows">%s</div>' % ''.join('<a class="row" data-g="%s" data-art="%s" data-an="%s" href="#"><b>%s</b><span>%s</span></a>' % (E(gall_a(x)), _aslug(x['n']), E(x['n']), E(x['n']), E(' · '.join(t for t in (KLAB.get(x.get('k'), ''), gp_a(x)) if t))) for x in others)
    if others:
        h += '<section class="rest"><h2 class="h-big">Keep wandering</h2>%s</section>' % body
    if _nm:  # Dec 3 (Zale): each non-music lineup is its own section, same 4:5 card as music, the whole lineup shown
        for _id, _lab, _cat in _NMG:
            _nb = ''
            for _x in _nm.get(_id, []):
                _fr = _nmframes().get((_re.sub('[^a-z0-9]', '', _x['n'].lower()), y)) or []
                if not _fr:
                    _pf = _nmpromo().get((_re.sub('[^a-z0-9]', '', _x['n'].lower()), y))
                    if _pf: _fr = [(_pf, '50% 28%')]
                if not _fr and _x.get('wp', {}).get('file') and (os.path.exists(ROOT + _x['wp']['file']) or os.path.exists(APP + _x['wp']['file'])): _fr = [(_x['wp']['file'], '50% 30%')]
                _lg = bool(_x.get('wp', {}).get('logo')) and _fr and _fr[0][0] == _x['wp']['logo']
                _wr = _x.get('wp', {})
                _bl = _wr.get('line') or _wpbio(_x['n'], y)   # Dec 4 (Zale): the listing's existing bio is the card line (drinks: Neighborhoods' short line)
                _fb = _wr.get('bio', '') or _wpfull(_x['n'], y)
                _pg = ' data-nmb="%s" data-nmk="%s" data-nmp="%s" data-nmw="%s" data-nml="%s"' % (E(_fb), E(_wr.get('kind') or _lab), E(_wr.get('places', '')), E(_wr.get('web', '')), _lab)
                if _fr:
                    _nb += '<a class="mini mv nm%s" data-lu="%s" data-g="" data-art="%s" data-an="%s" data-ay="%s"%s href="#"><img loading="lazy" src="%s" alt="" style="object-position:%s"><span class="mv-tx"><b>%s</b>%s</span></a>' % (' lg' if _lg else '', _id, _aslug(_x['n']), E(_x['n']), y, _pg, img(_fr[0][0], 480, fmt='PNG') if _lg else img(_fr[0][0], 480, 72), _fr[0][1], E(_x['n']), ('<span>%s</span>' % E(_bl)) if _bl else '')
                else:
                    _nb += '<a class="mini mv mvn nm" data-lu="%s" data-g="" data-art="%s" data-an="%s" data-ay="%s"%s href="#"><span class="mini-n" style="background:%s;color:%s">%s</span></a>' % (_id, _aslug(_x['n']), E(_x['n']), y, _pg, P['paper'], P['ink'], E(_x['n'].upper()))
            if _nb:
                h += '<section class="rest nmrest"><h2 class="h-big">%s</h2><div class="grid2 minis open">%s</div></section>' % (E(_lab), _nb)
    def _yi(x):   # Dec 3 (Zale): same round year icons as the Archive picker
        _f = 'ext/covers/_j/y%s-cover.jpg' % x[2:]
        if not os.path.exists(ROOT + _f): return '<a class="yr%s" data-go="y%s" href="#">%s</a>' % (' on' if x == y else '', x, x)
        return '<a class="yi%s" data-go="y%s" href="#" aria-label="Pickathon %s"><img loading="lazy" alt="" src="%s"><b>%s</b></a>' % (' on' if x == y else '', x, x, img(_f, 160), x)
    h += ('<section class="years"><p class="kick">See other years</p><div class="swipe yrs"><a class="yi" data-go="s1" href="#"><span class="yi-n">Now</span><b>2027</b></a>%s</div></section>') % ''.join(_yi(x) for x in YEARS if x != '2019' or True)
    return h

YP = {y: year_page(y) for y in YEARS}
# Dec 11 (Zale 16:18): past summers become seasons (season_page.py); 1999-2005 keep the old page for now
exec(open(ROOT + 'season_page.py', encoding='utf-8').read())
for _y in YEARS:
    if int(_y) >= 2006: YP[_y] = season_page(_y)
YP['2010'] = _re.sub(r'>T M(odel Ford|ODEL FORD)<', r'>T-M\1<', YP['2010'])   # the hyphen is part of his name (copy_review-666); shown words only, ids and links keep the lineup's spelling
S27 = lineup27_page('2026')   # Dec 11 19:17: the 2027 Lineup prototype on the stand-in year

# ---------- early-year artist: Greg Brown 2006 ----------
P06 = d['yearBrand']['2006']
gb = {x['n']: x for x in d['past']['deep']}['Greg Brown']
SPOT = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 9.6c3.4-1 7-.7 10 1M7.6 12.6c2.8-.8 5.6-.5 8 .9M8.2 15.4c2.1-.6 4.2-.4 6 .7" fill="none" stroke="#F2CF62" stroke-width="1.6" stroke-linecap="round"/></svg>'
sug2 = [('The Barr Brothers', 2012, 'disc', 'i/p9942.jpg'), ('Frazey Ford', 2010, 'disc', 'i/p9920.jpg'), ('Madison Cunningham', 2023, 'disc', 'i/y23p-madisoncunningham.jpg'),
        ('Hurray For The Riff Raff', 2016, 'disc', 'i/p9727.jpg'), ('Laura Veirs', 2011, 'deep', 'i/p10104.jpg')]
s6 = header('Greg Brown', 'Pickathon 2006')
s6 += ('<section class="ahero" style="--paper:%s;--ink:%s;--ink2:%s"><div class="stripe">%s</div><div class="ah-in">'
       '<button class="starb dark" aria-label="Add to my top five">%s</button>'
       '<div class="ah-art"><img src="%s" alt="Pickathon 2006 poster art">%s</div>'
       '<p class="krow"><span class="k">Legend</span><span class="g">Folk</span></p><h1>Greg Brown</h1>'
       '<p class="ah-meta">Pickathon 2006</p><a class="ah-link" href="#">See the whole 2006 lineup %s</a></div></section>') % (
       P06['paper'], P06['ink'], P06['ink2'], ''.join('<i style="background:%s"></i>' % c for c in P06['stripe'][:3]),
       ICON['star'], img(d['yearLogo']['2006'], 520, fmt='PNG'), play('lg'), ICON['arrow'])
s6 += ('<section class="acts"><div class="trk"><span class="trk-n" aria-hidden="true">%s</span><div><b>Kokomo</b><span>From the Pickathon 2006 CD</span></div></div>'
       '<a class="btn gold" href="#">%s Play on Spotify</a>'
       '<div class="row2"><a class="btn line" href="#">%s Listen to Greg Brown</a><button class="btn line sq" aria-label="Share">%s</button></div></section>') % (
       ICON['note'], SPOT, ICON['note'], ICON['share'])
s6 += '<section class="liner"><p class="kick">Liner notes</p><p class="lead">%s</p></section>' % E(gb['l'])
s6 += '<section class="theirs"><p class="kick">Their Pickathons</p><div class="filt"><a class="chip on" href="#">Pickathon 2006</a></div></section>'
s6 += shelf('Same sound, other summers', 'IF YOU LIKE GREG BROWN', 'Folk and songwriter acts who stand about where he stands today.', '',
            [card(n, y, k, 'Folk', img(p, 520), '50% 35%') for n, y, k, p in sug2]).replace(
            '<span class="sa-n"></span><span class="sa-t">See all If You Like Greg Brown', '<span class="sa-n"></span><span class="sa-t">More folk')

CSS = open(ROOT + 'style.css').read() + open(ROOT + 'pick.css').read()
FONTS = ("@font-face{font-family:'Pickathon 2014';src:url(%s) format('truetype');font-display:block}"
         "@font-face{font-family:'Bricolage Grotesque';src:url(%s) format('woff2');font-weight:200 800;font-display:block}") % (
         b64(APP + 'fonts/pickathon-2014.ttf', 'font/ttf'),
         b64(ROOT + 'fonts/bricolage-grotesque-latin-wght-normal.woff2', 'font/woff2'))
JS = open(ROOT + 'pick.js').read() + open(ROOT + 'app.js').read()

page = ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>Pickathon phone mockups: Lineup, year and artist pages (draft 1)</title><style>%s%s</style></head><body>'
        '<div class="mockbar" aria-label="Mockup screens"><span>Mockup</span>'
        '<button class="on" data-s="s1">2027</button><label class="mb-sel">Year <select id="ysel"><option value="">Pick a year</option>%s</select></label>'
        '<button data-s="s3">Artist: Geese</button><button data-s="s6">Artist: Greg Brown</button></div>'
        '<div class="phone"><main id="s1" class="screen">%s</main>%s<main id="s3" class="screen" hidden>%s</main><main id="s6" class="screen" hidden>%s</main>%s</div>'
        '<script>%s</script></body></html>') % (FONTS, CSS, ''.join('<option value="y%s">%s</option>' % (y, y) for y in YEARS), s1,
        ''.join('<main id="y%s" class="screen" hidden>%s</main>' % (y, YP[y].replace('@Y@', y)) for y in YEARS) + '<main id="s27" class="screen" hidden>%s</main>' % S27, s3, s6, TABBAR, JS)

# ---------- every artist page, one template (Nov 20 2026) ----------
import re as _re
def _slug(s): return _re.sub('[^a-z0-9]', '', s.lower())
_NAMES = {}
for _y, _lst in d['yearBill'].items():
    for _x in _lst: _NAMES.setdefault(_slug(_x['n']), _x['n'])
for _x in d['past']['deep']: _NAMES.setdefault(_slug(_x['n']), _x['n'])
for _k, _v in list(_NAMES.items()):
    if _k.startswith('the') and len(_k) > 5: _NAMES.setdefault(_k[3:], _v)  # actPages drops a leading 'The'
_KIN = {}
for _y, _lst in d['yearBill'].items():
    for _x in _lst: _KIN.setdefault(_x['n'], []).append((int(_y), _x))
def _cls(name, yr):
    for y, x in _KIN.get(name, []):
        if str(y) == str(yr): return x
    return None
_STORIES = {}
import glob as _gl
for _f in sorted(_gl.glob(ROOT + 'stories/stories_[0-9]*_draft*.csv')):
    for _r in csv.DictReader(open(_f, encoding='utf-8-sig')):
        if _r.get('story'): _STORIES[(_slug(_r['act']), str(_r['year']))] = _r
# r86 (copy_review-97, Nov 24): Copy Review's changed rows from Artist Classification's returns overlay the year files, oldest batch
# first (returns, then b16_21, b22_25, b26_30); they carry intro and story only, so sets and line stay from the year file.
def _rorder(f):  # r103: oldest batch first so a newer file always wins; single-act and voice-pass files come last
    b = os.path.basename(f)
    _m = _re.match(r'stories_changes_journey(\d*)_', b)  # r112: journey files (copy_review-129/-130/-132) sit last, journey < journey2 < journey3 < journey4, so the newest wins
    if _m:
        _d = _re.search(r'_draft(\d+)', b)  # r120: draft10 after draft2
        return (50, int(_m.group(1) or 1), int(_d.group(1)) if _d else 0, b)
    for i, t in enumerate(('_gapfile', '_b16_21', '_b22_25', '_b26_30', '_b31_35_', '_b31_35a', 'late_gapfiles', 'otis_taylor', 'shakey_graves', 'heft_returns', 'voice_pass')):
        if t in b: return (i + 1, 0, 0, b)
    return (0, 0, 0, b)
_NCHG = 0
_JKEYS = set()  # r121: act-years with a journey story; the old Nov 24 mock no longer overrides them
for _f in sorted([x for x in _gl.glob(ROOT + 'stories/stories_changes_*.csv') if '_v3_' not in x], key=_rorder):
    for _r in csv.DictReader(open(_f, encoding='utf-8-sig')):
        if not _r.get('story'): continue
        _k = (_slug(_r['act']), str(_r['year']))
        _base = dict(_STORIES.get(_k) or {'year': _r['year'], 'act': _r['act'], 'sets': '', 'line': ''})
        _base.update(intro=_r.get('intro') or _base.get('intro', ''), story=_r['story']); _STORIES[_k] = _base; _NCHG += 1
        if 'journey' in os.path.basename(_f): _JKEYS.add(_k)
# r104 (Zale Nov 24 13:47, copy_review-106): the artist photo carries Copy Review's longer hero line (115 to 140 characters); files hero_line_<year>_*.csv
# (year, act, hero_line), newest draft of a year wins; a year with no file, or a blank row, falls back to the intro / card line below
_HERO = {}
_HERO_YEARS = set()
for _f in sorted(_gl.glob(ROOT + 'stories/hero_line_[0-9]*.csv')):
    for _r in csv.DictReader(open(_f, encoding='utf-8-sig')):
        if (_r.get('hero_line') or '').strip(): _HERO[(_slug(_r['act']), str(_r['year']))] = _r['hero_line'].strip(); _HERO_YEARS.add(str(_r['year']))
for _k, _r in _STORIES.items():
    if (_r.get('hero_line') or '').strip() and _k not in _HERO: _HERO[_k] = _r['hero_line'].strip(); _HERO_YEARS.add(str(_k[1]))
# stories_changes_v3_* is Copy Review's change log for 2023-2026; those edits are already in the year files (checked Nov 24), so it is not read.
print('story changes applied:', _NCHG)
# MOCK ONLY (r89, Zale Nov 24): Copy Review's Nov 23 draft (one arc told from each visit) is not merged into the year files yet;
# shown here so Zale can judge the page with the better copy. Remove once copy_review merges it into stories_<year>.
for _mf in _gl.glob(ROOT + 'mock_copy/*_versions_draft*.md'):
    _mt_ = open(_mf, encoding='utf-8').read()
    _ma = _re.match(r'#\s*(.+?):', _mt_).group(1).strip()
    for _blk in _re.split(r'\n## ', _mt_)[1:]:
        _yy = _blk.split('\n', 1)[0].strip()
        if not _yy.isdigit(): continue
        _mi = _re.search(r'Intro:\s*(.+)', _blk); _ms = _re.search(r'Story:\s*(.+)', _blk, _re.S)
        if not (_mi and _ms): continue
        _k = (_slug(_ma), _yy)
        if _k in _JKEYS: continue
        _base = dict(_STORIES.get(_k) or {'year': _yy, 'act': _ma, 'sets': '', 'line': ''})
        _base.update(intro=_mi.group(1).strip(), story=_ms.group(1).strip()); _STORIES[_k] = _base
def _salt(s):  # r84: loose key so 'The Black Lillies' / 'Black Lillies', '&' / 'and', 'ft.' billings meet
    s = s[3:] if s.startswith('the') else s
    return s.replace('and', '').replace('the', '')
_STORIES_ALT = {}
for (_k, _y), _r in _STORIES.items(): _STORIES_ALT.setdefault((_salt(_k), _y), (_k, _r))
_STORY_USED = set()
_ART_BY_NAME = {}
for _ak, _av in d['artists'].items():
    if _av.get('l') == 'music': _ART_BY_NAME.setdefault(_slug(_av.get('n') or ''), _av)
_SOC = [('shakeygraves.com', 'Website'), ('instagram.com', 'Instagram'), ('bandcamp.com', 'Bandcamp'), ('youtube.com', 'YouTube'), ('facebook.com', 'Facebook'), ('tiktok.com', 'TikTok')]
def _soc_label(u):
    for dom, lab in (('instagram.com', 'Instagram'), ('bandcamp.com', 'Bandcamp'), ('youtube.com', 'YouTube'), ('facebook.com', 'Facebook'),
                     ('tiktok.com', 'TikTok'), ('twitter.com', 'X'), ('x.com', 'X'), ('soundcloud.com', 'SoundCloud'), ('spotify.com', 'Spotify')):
        if dom in u: return lab
    return 'Website'
_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>'
_SOC_ICON = {
 'Website': _SVG % '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
 'Instagram': _SVG % '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
 'Spotify': _SVG % '<circle cx="12" cy="12" r="9"/><path d="M7.5 9.5c3-1 6.5-.7 9 .8M8 12.6c2.5-.7 5.3-.4 7.4.8M8.6 15.5c2-.5 4-.3 5.7.6"/>',
 'Bandcamp': _SVG % '<path d="M3 17L8.5 7H21l-5.5 10z"/>',
 'YouTube': _SVG % '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/>',
 'Facebook': _SVG % '<path d="M14.5 21v-7.5h2.6l.4-3H14.5V8.7c0-.9.3-1.5 1.6-1.5h1.5V4.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.2H9v3h2.6V21"/>',
 'TikTok': _SVG % '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.4 4.3 5 4.5"/>',
 'SoundCloud': _SVG % '<path d="M3 16v-3M6 16v-5M9 16V9M12 16V7.5c3.5-1 6.5 1.2 6.5 4.5h1a2 2 0 0 1 0 4z"/>',
 'X': _SVG % '<path d="M4 4l16 16M20 4L4 20"/>',
}
try: _SOCJ = json.load(open(os.path.abspath(ROOT + '../../../lx/social.json'), encoding='utf-8'))
except Exception: _SOCJ = {}
def _soc_sp(name):
    """the act's Spotify artist url from the social links master, when the WordPress record has none"""
    for _pl, _u in _SOCJ.get(_slug(name), []):
        if _pl == 'spotify' and 'open.spotify.com/artist/' in _u: return _u.split('?')[0]
    return ''
def _follow(name, yr, slug=''):
    """r88 (Zale, Nov 24 07:46): Follow and listen: the act's own links (WordPress artist record for now; Artist Classification to fill the
    rest) and a few facts. Shows only what exists."""
    a = _ART_BY_NAME.get(_slug(name)) or {}
    links = []
    if a.get('sp'): links.append(('https://open.spotify.com/artist/' + a['sp'], 'Spotify'))
    # Dec 21 (design_studio-1039, Zale: one pattern, no exceptions): links the WordPress record lacks come from the social links master
    # (lx/social.json), so every entry to an act's notes gets the same Listen and Follow
    for _pl, _u in _SOCJ.get(_slug(name), []):
        _lb = 'Spotify' if _pl == 'spotify' else _soc_label(_u)
        if _u.startswith('http') and _lb not in [l for _, l in links] and _u not in (a.get('x') or []): links.append((_u, _lb))
    order = ['Website', 'Instagram', 'Bandcamp', 'YouTube', 'TikTok', 'SoundCloud', 'X', 'Facebook']
    xs = sorted(((u, _soc_label(u)) for u in (a.get('x') or []) if u.startswith('http')), key=lambda t: order.index(t[1]) if t[1] in order else 99)
    seenl = set(l for _, l in links)
    for u, l in xs:
        if l not in seenl: links.append((u, l)); seenl.add(l)
    yrs = sorted({str(y_) for y_, _ in _KIN.get(name, [])})
    facts = []
    if a.get('ol'): facts.append(('From', a['ol'].split(' · ')[0]))
    if yrs: facts.append(('Pickathon', ', '.join(yrs)))
    # r89 (Zale, Nov 24 08:40): the panel shows on every artist page; until Artist Classification sends an act's links, grey placeholders hold the spots
    h = '<aside class="fol"><p class="kick">Follow and listen</p>'
    # r113 (Zale, Nov 29 20:56): only the links we have, as icon buttons (buttons.md kind 4); no placeholders when there are none
    if links:
        h += '<div class="fol-l">%s</div>' % ''.join('<a href="%s" target="_blank" rel="noopener" aria-label="%s" title="%s">%s</a>' % (_h.escape(u, quote=True), E(l), E(l), _SOC_ICON.get(l, _SOC_ICON['Website'])) for u, l in links[:6])
    facts = [f_ for f_ in facts if f_[0] != 'Pickathon']
    if facts:
        h += '<dl class="fol-f">%s</dl>' % ''.join('<dt>%s</dt><dd>%s</dd>' % (E(k_), E(v_)) for k_, v_ in facts)
    if len(yrs) > 1:  # each year opens that year's page for this act; the year you are on is lit
        h += '<p class="fol-yk">Their Pickathons</p><div class="fol-y">%s</div>' % ''.join(
            ('<span class="on" aria-current="page">%s</span>' % y_) if y_ == str(yr) else
            ('<a href="#" data-art="%s" data-an="%s" data-ay="%s">%s</a>' % (slug, E(name), y_, y_)) for y_ in yrs)
    elif yrs:
        h += '<dl class="fol-f"><dt>Pickathon</dt><dd>%s</dd></dl>' % yrs[0]
    return h + '</aside>'
def _poss(name):
    return name + ("'" if name.endswith('s') else "'s")
def year_queue(name, yr):
    """Dec 2 22:17 (Zale: "listen to Shakey in the 2014 playlist"): that year's songs from our own clips, this act's first, then one song
    from each other act on the bill (bill order), up to 40. Format: url|caption;;url|caption"""
    def kk(n):
        n2 = _CLIPALIAS.get(n, n); return ''.join(ch for ch in _ud.normalize('NFD', n2.lower()) if ch.isalnum())
    out, seen = [], set()
    for u, sg in (CLIPYL.get((kk(name), str(yr))) or []):
        if u and u not in seen: seen.add(u); out.append('%s|%s%s \u00b7 Pickathon %s' % (u, name, (' \u00b7 ' + sg) if sg and len(sg) < 60 else '', yr))
    if not out: return ''
    for x in d['yearBill'].get(str(yr), []):
        n = x.get('n') or ''
        if not n or kk(n) == kk(name): continue
        L = CLIPYL.get((kk(n), str(yr))) or []
        _pf = 'y' if 'youtu' in out[-1].split('|')[0] else 'v'
        L = sorted(L, key=lambda t: 0 if (('youtu' in t[0]) == (_pf == 'y')) else 1)   # same service as the song before: no forced mute between songs
        if L and L[0][0] not in seen:
            u, sg = L[0]; seen.add(u); out.append('%s|%s%s \u00b7 Pickathon %s' % (u, n, (' \u00b7 ' + sg) if sg and len(sg) < 60 else '', yr))
        if len(out) >= 40: break
    return ';;'.join(out) if len(out) > 1 else ''
def _visits(name, yr, slug=''):
    """Dec 2 20:37 / 22:17 (Zale): one panel for the act's Pickathons, beside the story on desktop and under it on a phone: the round
    year badges the Archive and the timeline use; this page's year is the call to action to explore that Pickathon; the others open
    the act's other years; then 'Listen to <act> in the <year> playlist' from our own clips."""
    yrs = sorted({str(y_) for y_, _ in _KIN.get(name, [])} | {str(yr)})
    yok = bool(yr and str(yr) in YEARS)
    def bd(y_):
        f = 'ext/covers/_j/y%s-cover.jpg' % y_[2:]
        im = ('<img src="%s" alt="">' % img(f, 160)) if os.path.exists(ROOT + f) else '<span class="vb-n">%s</span>' % y_[2:]
        if y_ == str(yr):
            if yok: return '<a class="vb on" href="#" data-go="y%s" aria-label="Explore Pickathon %s">%s<b>%s</b><small>Explore %s &rarr;</small></a>' % (y_, y_, im, y_, y_)
            return '<span class="vb on" aria-current="page">%s<b>%s</b></span>' % (im, y_)
        return '<a class="vb" href="#" data-art="%s" data-an="%s" data-ay="%s" aria-label="%s at Pickathon %s">%s<b>%s</b></a>' % (slug, E(name), y_, E(name), y_, im, y_)
    one = len(yrs) == 1
    h = '<aside class="fol vside%s"><p class="kick">%s</p><div class="vbs">%s</div>' % (' one' if one else '', E(_poss(name)) + (' Pickathon' if one else ' Pickathons'), ''.join(bd(y_) for y_ in yrs))
    if one and yok:
        h += '<a class="vb-x" data-go="y%s" href="#">Explore Pickathon %s <span aria-hidden="true">&rarr;</span></a>' % (yr, yr)
    q = year_queue(name, yr)
    if q:
        first = q.split(';;')[0].split('|')[0]
        h += ('<button type="button" class="vlisten" data-qt="Pickathon %s playlist \u00b7 starting with %s" data-clip="%s" data-q="%s"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/>'
              '<path d="M10 8v8l6-4z" fill="currentColor"/></svg><span>Listen to %s in the Pickathon %s playlist</span></button>') % (yr, E(name), _h.escape(first, quote=True), _h.escape(q, quote=True), E(name), yr)
    return h + '</aside>'
def _hsoc(name):
    """the act's own links as a slim icon row on the photo; nothing when there are none"""
    a = _ART_BY_NAME.get(_slug(name)) or {}
    links = []
    if a.get('sp'): links.append(('https://open.spotify.com/artist/' + a['sp'], 'Spotify'))
    order = ['Website', 'Instagram', 'Bandcamp', 'YouTube', 'TikTok', 'SoundCloud', 'X', 'Facebook']
    seen = set(l for _, l in links)
    for u, l in sorted(((u, _soc_label(u)) for u in (a.get('x') or []) if u.startswith('http')), key=lambda t: order.index(t[1]) if t[1] in order else 99):
        if l not in seen: links.append((u, l)); seen.add(l)
    if not links: return ''
    return '<div class="hsoc">%s</div>' % ''.join('<a href="%s" target="_blank" rel="noopener" aria-label="%s" title="%s">%s</a>' % (_h.escape(u, quote=True), E(l), E(l), _SOC_ICON.get(l, _SOC_ICON['Website'])) for u, l in links[:6])
def _from(name):
    a = _ART_BY_NAME.get(_slug(name)) or {}
    return a['ol'].split(' \u00b7 ')[0] if a.get('ol') else ''
_RFRAMES = {}
_rfs = sorted(_gl.glob(ROOT + 'ext/reel/artist_reel_frames_draft*.csv'), key=lambda f: int(_re.search(r'draft(\d+)', f).group(1)))
if _rfs:
    for _r in csv.DictReader(open(_rfs[-1], encoding='utf-8-sig')):
        if os.path.exists(ROOT + _r['file']) and '/v2/' not in _r['file']: _RFRAMES.setdefault((_slug(_r['act']), str(_r['year'])), []).append((_r['file'], _r['pos'] or '50% 45%', _r['place'], (_r.get('clip') or '').strip()))
def _sents(t):
    return [s for s in _re.split(r'(?<=[.!?])\s+(?=[A-Z0-9"\u201c])', t.strip()) if s]
# r120 (Zale, Dec 1 17:25; panel: dates on the story's rail, not a box): Copy Review's liner timeline (copy_review-168/-171), highest
# liner_timeline_draft<N>.csv in build/. Up to three points before the visit card and three after the story; the rest behind
# "Whole career". Checked points only. Year-only points in a visit year: records and turns sit before it, awards and lists after.
_LINER = {}
_lfs = sorted(_gl.glob(ROOT + 'liner_timeline_draft*.csv'), key=lambda f: int(_re.search(r'draft(\d+)', f).group(1)))
if _lfs:
    for _r in csv.DictReader(open(_lfs[-1], encoding='utf-8-sig')):
        if (_r.get('proof') or '').strip() == 'probable': continue
        _LINER.setdefault(_slug(_r['act']), []).append(_r)
_LMON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
def _lkey(r):
    d = r['date_point'].strip()
    if _re.match(r'^\d{4}$', d): return d + {'pickathon': '-08', 'list': '-12', 'award': '-10'}.get(r['kind'], '-06')
    return d
def _lfmt(r):
    m = _re.match(r'^(\d{4})(?:-(\d{2}))?', r['date_point'].strip())
    return ((_LMON[int(m.group(2)) - 1] + ' ') if m and m.group(2) else '') + (m.group(1) if m else r['date_point'])
def _lli(r, hide):
    pk = r['kind'] == 'pickathon'
    lab = ('Pickathon ' + r['date_point'][:4]) if (pk and r['label'].strip() == 'Pickathon') else (('Pickathon: ' if pk else '') + r['label'].strip())
    return '<li%s%s><b>%s</b>%s</li>' % (' class="pk"' if pk else '', ' hidden' if hide else '', E(_lfmt(r)), E(lab))
# r121 (Zale, Dec 2; panel split 2-2: notes that repeat the paragraph read as a resume, notes with new facts are wanted): a point whose
# label the story already says waits behind "Whole career"; only points that add something show on the rail.
_LSTOP = set('with from their that this into after first last best year years album albums record song songs plays wins nomination for the and its his her they them'.split())
def _ltok(t):
    t = _re.sub(r"[\u2019']s\b", '', t.lower())
    return {(w[:-1] if len(w) > 4 and w.endswith('s') and not w.endswith('ss') else w) for w in _re.findall(r"[a-z0-9]+", t) if (len(w) >= 4 or w.isdigit()) and w not in _LSTOP}
def _lrepeat(r, stok):
    if r['kind'] == 'pickathon': return False
    lt = _ltok(r['label'])
    if not lt: return False
    return len(lt & stok) / len(lt) >= 0.5
# Dec 2 18:18-18:24 (Zale: pull it from Artist Classification's timeline; records, year-end lists, awards, charts, TV; unchecked notes
# allowed; redo every act): career_points.py picks the points from the research store and its checked export into
# ledger/career_points.csv. Copy Review's liner points join them; one that says the same thing in the same year is dropped.
# Each point carries a rank so the page keeps the best few in each stretch between visits.
def _nk(s): return _re.sub(r'[^a-z0-9]', '', (s or '').lower())
# Dec 15 (Zale approved the final shelf 10:45, design_studio-272/-277): Copy Review writes every word of an act's notes in one table
# (hook, before/after ledger, story, a bold line per visit, timeline beats). Where an act has a row, the notes are built from it alone.
_SHC = {}
_SHLU = None
import glob as _glob
_SHA = {}
for _shf in sorted(_glob.glob(ROOT + 'stream/shelf_copy_*.csv'))[-1:]:   # Dec 25: only Copy's newest file, so a row Copy takes out is gone
    for _r in csv.DictReader(open(_shf, encoding='utf-8-sig')):
        if not _r.get('hero_short') or _r.get('tier') == 'after': continue   # tier "after" = timeline lines only (copy_review-671); no page layout from it
        if _r.get('act'): _SHC[_nk(_r['act'])] = _r
        for _a in (_r.get('art_id') or '').split(';'):
            if _a.strip(): _SHA[_a.strip()] = _r
# Dec 15 (copy_review-190, Project rule 8): join Copy's rows on the ART, through the shared name lookup; the name is only the fallback
_LKA = {}
for _r in csv.DictReader(open(ROOT + 'stream/ART_NAME_LOOKUP_v1.csv', encoding='utf-8-sig')):
    if (_r.get('ambiguous') or '').strip() or not _r.get('art_id'): continue
    for _k in {_nk(_r.get('name_as_written')), _nk(_r.get('key'))}:
        if _k: _LKA.setdefault(_k, _r['art_id'].strip())
# Dec 18 (copy_review-235): Copy's new story fields (story_closed / p2 / p3) ride in stream/shelf_story_*chunk*.csv, one file per chunk, keyed by ART; the newest chunk wins.
# They replace the older story in the shelf (closed paragraph first, then Read more); the same words ride in lx/tl/<ART>.json as `story`.
_CHST = {}
# Dec 19 (copy_review): Copy keeps ONE live story file (work/copy_review/shelf/shelf_story_live_dec19_draft1.csv, via CURRENT.md), staged here as
# stream/shelf_story_live.csv on every build. When it is present it is the only story source; the old chunk files are a fallback only.
_STF = [ROOT + 'stream/shelf_story_live.csv'] if os.path.exists(ROOT + 'stream/shelf_story_live.csv') else sorted(_glob.glob(ROOT + 'stream/shelf_story_*chunk*.csv'))
for _shf in _STF:
    for _r in csv.DictReader(open(_shf, encoding='utf-8-sig')):
        _t = '\n'.join(x_.strip() for x_ in (_r.get('story_closed'), _r.get('story_p2'), _r.get('story_p3')) if (x_ or '').strip())
        if _r.get('art_id') and _t: _CHST[_r['art_id'].strip()] = _t
def _shc(name, slug=''):
    for k_ in (_nk(name), _nk(slug), _nk(_re.sub('^the', '', _nk(slug)))):
        a_ = _LKA.get(k_)
        if a_ and a_ in _SHA:
            r_ = _SHA[a_]
            return dict(r_, story=_CHST[a_]) if a_ in _CHST else r_
    return _SHC.get(_nk(name))
_ATL = {}
_CPF = ROOT + 'ledger/career_points.csv'
_CPOFF = {'award_won': '-10', 'award_nom': '-10', 'list': '-12', 'after': '-10', 'award': '-10', 'chart': '-12'}
if os.path.exists(_CPF):
    for _r in csv.DictReader(open(_CPF, encoding='utf-8')):
        if not _r['month']:   # a year-only fact that names its month in the text ("Dec 27-31 2019") takes that month
            _mm = _re.search(r'\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(?:\d{1,2}(?:\s*[\u2013-]\s*\d{1,2})?,?\s+)?' + _r['year'] + r'\b', _r['text'])
            if _mm: _r['month'] = str(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].index(_mm.group(1)) + 1)
        _d = _r['year'] + ('-%02d' % int(_r['month']) if _r['month'] else '')
        _sk = _d if _r['month'] else _r['year'] + _CPOFF.get(_r['kind'], '-06')
        _p = [_d, _sk, _r['text'], int(_r['rank']), _r['kind']]
        for _nm_ in set(_r['names'].split(';')):
            if _nk(_nm_): _ATL.setdefault(_nk(_nm_), []).append(_p)
for _k, _rows in _LINER.items():
    for _r in _rows:
        _r['label'] = _re.sub(r'\s*<.*$', '', _r['label']).strip(' ,;')   # web markup left in a liner label (Polaris rows) is cut
        if _r['kind'] == 'pickathon' or not _r['label'].strip() or 'pickathon' in _r['label'].lower() or _re.search(r'[_=]', _r['label']): continue
        _have = _ATL.setdefault(_nk(_r['act']), [])
        _lt = _ltok(_r['label'])
        if any(_h[0][:4] == _r['date_point'][:4] and _lt and len(_lt & _ltok(_h[2])) / len(_lt) >= 0.5 for _h in _have): continue
        _have.append([_r['date_point'].strip(), _lkey(_r), _r['label'].strip(), 3, 'liner'])
# Dec 2 19:06 (Zale: "do not have duplicate comments"): two lines in one year that open on the same title tell the same news; the
# stronger one stays (charts and wins over records over notes; a tie keeps the fuller line). Zale: the timeline starts when the career
# does, so points before the first record (or the origin line) are dropped.
_SMALL = {'of', 'the', 'a', 'an', 'and', 'to', 'in', 'on', 'for', 'my', 'i', 'or'}
def _lead(t):
    t = _re.sub(r'^(Released|Debut)\s+', '', t.strip())
    w = []
    for x in t.split():
        c = _re.sub(r'[^\w&\']', '', x)
        if not c: break
        if c[0].isupper() or (w and c.lower() in _SMALL): w.append(c.lower())
        else: break
        if _re.search(r'[?!:(,.]$', x): break
    while w and w[-1] in _SMALL: w.pop()
    if len(w) < 2 or w[0] in ('he', 'she', 'they', 'his', 'her', 'their', 'the', 'won', 'nominated', 'on', 'played', 'taped', 'headlined', 'in', 'after', 'by'): return ''
    return ' '.join(w)
for _k in list(_ATL):
    _cy = min((p[0][:4] for p in _ATL[_k] if p[4] in ('album', 'origin', 'record')), default='')   # career start, before any folding
    _seen, _out = set(), []
    for _p in sorted(_ATL[_k], key=lambda p: (p[1], p[3])):
        if _p[2] in _seen: continue
        _seen.add(_p[2]); _out.append(_p)
    _keep = []
    for _p in sorted(_out, key=lambda p: (p[3], -len(p[2]))):
        _l = _lead(_p[2])
        if _l and any(_q[0][:4] == _p[0][:4] and _lead(_q[2]) == _l for _q in _keep): continue
        _keep.append(_p)
    # one-word titles (Fondness, Purgatory): same year, same distinctive opening word -> keep the fuller line
    def _w1(t):
        m = _re.match(r"^(?:Released\s+)?([A-Z][\w']{4,})", t.strip())
        return m.group(1).lower() if m and m.group(1).lower() not in ('played', 'austin', 'nominated', 'headlined', 'released', 'their', 'after', 'taped') else ''
    _k2 = []
    for _p in sorted(_keep, key=lambda p: -len(p[2])):
        _w = _w1(_p[2])
        if _w and any(_q[0][:4] == _p[0][:4] and _w1(_q[2]) == _w for _q in _k2): continue
        _k2.append(_p)
    _keep = _k2
    _keep.sort(key=lambda p: (p[1], p[3]))
    _ATL[_k] = [p for p in _keep if not _cy or p[0][:4] >= _cy]
print('archive timeline: %d name keys with career points' % len(_ATL))
# Dec 2 19:12 (Zale): the growth line: line_path.py writes ledger/act_lines.json from Artist Classification's six-month class path.
_ALN = {}
if os.path.exists(ROOT + 'ledger/act_lines.json'):
    for _a, _v in json.load(open(ROOT + 'ledger/act_lines.json', encoding='utf-8')).items():
        for _nm_ in _v['names']:
            if _nk(_nm_): _ALN[_nk(_nm_)] = _v['pts']
print('archive timeline: %d acts with a growth line' % len(_ALN))
# Dec 2 20:23 (Zale: start the artist page): the story's rail carries the same career data, colors and icons as the Archive timeline.
# The story tells the career; the rail shows it: the growth line beside the paragraphs (grey before the visit, the class color after,
# wider as the rooms grow) and up to three dated points on each side of the visit that the story doesn't already say, with the class
# and room-size markers among them. No "Whole career" and no extra link: "Their Pickathons" already moves between visits.
_TLC = {'n': '#6E6668', 'd': '#7FD3EA', 's': '#A9D38C', 'l': '#F2CF62'}
_TIW = [2.5, 4.5, 7, 10, 14]
_TIER = ['clubs', 'halls', 'theaters', 'amphitheaters', 'arenas']
_TLW = {'d': 'Deep cut', 's': 'Discovery', 'l': 'Legend'}
_ICO = {
    'rec': '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="10" cy="10" r="2.1" fill="currentColor"/></svg>',
    'win': '<svg viewBox="0 0 20 20"><circle cx="10" cy="8" r="4.8" fill="currentColor"/><path d="M7.2 11.6 5.6 18l4.4-2.2 4.4 2.2-1.6-6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    'nom': '<svg viewBox="0 0 20 20"><circle cx="10" cy="8" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.2 11.6 5.6 18l4.4-2.2 4.4 2.2-1.6-6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    'rank': '<svg viewBox="0 0 20 20"><path d="M4 16V12M10 16V8M16 16V4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
    'tv': '<svg viewBox="0 0 20 20"><rect x="2.8" y="4" width="14.4" height="9.6" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M7 17h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'}
def _tl_km(d):
    m = _re.match(r'^(\d{4})(?:-(\d{2}))?', d or '')
    return (int(m.group(1)) * 12 + (int(m.group(2)) - 1 if m.group(2) else 6)) if m else 0
def _tl_at(L, t):
    s = None
    for w in L:
        if _tl_km(w[0]) <= t: s = w
        else: break
    return s
def _tl_rs(L, t):
    s = _tl_at(L, t)
    if not s: return ' style="--rc:#5A5254;--rw:2px"'
    w = _TIW[s[3]] if s[3] is not None and s[3] >= 0 else 2
    return ' style="--rc:%s;--rw:%.1fpx"' % (_TLC.get(s[2], '#6E6668'), w * 0.8)
def _tl_kind(p):
    k, t = (p[4] if len(p) > 4 else ''), p[2]
    if k == 'album' or t.startswith('Released '): return 'rec'
    if k in ('fest', 'festival'): return ''
    if k == 'award_won' or _re.search(r'^Won\b|\bwon (the )?(best|album of the year|song of the year|artist of the year|emerging|a grammy)', t, _re.I): return 'win'
    if k == 'award_nom' or _re.search(r'^Nominated\b|\bnominat', t, _re.I): return 'nom'
    if k in ('chart', 'list') or _re.search(r'billboard|\bno\. ?\d|#\d|riaa|gold|platinum|year-end|best albums', t, _re.I): return 'rank'
    if k == 'tv' or _re.search(r'tiny desk|tonight show|late night|late show|colbert|fallon|conan|kimmel|saturday night live|jools|austin city limits', t, _re.I): return 'tv'
    if k in ('record', 'origin'): return 'rec'
    return ''
def _tl_dfmt(d):
    m = _re.match(r'^(\d{4})(?:-(\d{2}))?', d or '')
    return ((_LMON[int(m.group(2)) - 1] + ' ') if m and m.group(2) else '') + (m.group(1) if m else d)
def _tl_pli(p, L):
    k = _tl_kind(p)
    m = _re.match(r'^Released (.+?)(?: on (.+))?$', p[2])
    t = ('<em>%s</em>%s' % (E(m.group(1)), ('<small> · %s</small>' % E(m.group(2))) if m.group(2) else '')) if m else E(p[2])
    ic = ('<span class="rl-ic rl-%s" aria-hidden="true">%s</span>' % (k, _ICO[k])) if k else ''
    return '<li class="%s"%s>%s<b>%s</b>%s</li>' % ('ic' + (' rec' if m else '') if k else '', _tl_rs(L, _tl_km(p[1])), ic, E(_tl_dfmt(p[0])), t)
def _tl_marks(L, lo, hi, first_tier):
    """class changes and room-size steps between two dates (months), as dated list items"""
    out, prev, pt = [], 'n', -1
    for w in L:
        t = _tl_km(w[0]); tier = w[3] if w[3] is not None else -1
        if w[2] != prev and w[2] != 'n' and lo < t <= hi: out.append((t, '<li class="mk"%s><b>%s</b><span style="color:%s">%s</span></li>' % (_tl_rs(L, t), E(_tl_dfmt(w[0])), _TLC[w[2]], _TLW[w[2]])))
        if tier > pt and tier >= 0 and lo < t <= hi and (pt >= 0 or first_tier): out.append((t + 0.1, '<li class="mk mk-r"%s><b>%s</b><span>%s %s</span></li>' % (_tl_rs(L, t), E(_tl_dfmt(w[0])), 'Playing' if pt < 0 else 'Now playing', _TIER[tier])))
        prev = w[2]; pt = max(pt, tier)
    return out
def _liner_lists(name, yr, story=''):
    k = _nk(name); P = _ATL.get(k) or []; L = _ALN.get(k) or []
    fv = _tl_km('%s-08' % yr); stok = _ltok(story)
    new = [p for p in P if not _lrepeat({'kind': 'x', 'label': p[2]}, stok)]
    bf = sorted(sorted([p for p in new if _tl_km(p[1]) < fv], key=lambda p: (p[3], -_tl_km(p[1])))[:3], key=lambda p: _tl_km(p[1]))
    af = sorted(sorted([p for p in new if _tl_km(p[1]) > fv], key=lambda p: (p[3], _tl_km(p[1])))[:3], key=lambda p: _tl_km(p[1]))
    bi = [(_tl_km(p[1]), _tl_pli(p, L)) for p in bf] + _tl_marks(L, 0, fv - 1, True)
    ai = [(_tl_km(p[1]), _tl_pli(p, L)) for p in af] + _tl_marks(L, fv - 1, 10 ** 6, False)
    b = ''.join(h for t, h in sorted(bi, key=lambda x: x[0]))
    a = ''.join(h for t, h in sorted(ai, key=lambda x: x[0]))
    return (('<ol class="rl">%s</ol>' % b) if b else ''), (('<ol class="rl">%s</ol>' % a) if a else '')
def _timeline(story, yr, sets, name=''):
    """r88 (Zale, Nov 24 07:46): the story runs down a thin line; where it reaches Pickathon a gold marker holds that year's sets as
    one-line chips, so before comes before and after comes after."""
    paras = [p.strip() for p in story.split('\n\n') if p.strip()]
    chips = []
    for s in [x.strip() for x in sets.split('\u00b7') if x.strip()]:
        m = _re.match(r'^(\w{3})\w*\s+\w{3}\s+\d+,\s*(.+?),\s*(.+)$', s)
        if m:
            tm = _re.sub(r'late night \((.+)\)', r'\1, late', m.group(2))
            chips.append('<li><b>%s %s</b>%s</li>' % (E(m.group(1)), E(tm), E(_re.sub(r'\s+Stage$', '', m.group(3).strip()))))
        else:
            chips.append('<li>%s</li>' % E(s))
    # r89 (Zale, Nov 24 08:40): the sets moved to the That weekend shelf; the marker only says where Pickathon falls in the story
    # r89b (Zale, Nov 24 09:05, picked A + times): one quiet where-and-when line in the tick; pictures and clips wait in That weekend below
    # r101 (Zale, Nov 24 12:53): each set on its own line, a bold day and time, the place after it
    node = '<div class="tl-pk"><span class="tl-dot" aria-hidden="true"></span><p class="tl-y">Pickathon %s</p>%s</div>' % (
        yr, ('<ul class="tl-s">%s</ul>' % ''.join(chips)) if chips else '')
    _lb, _la = _liner_lists(name, yr, story) if name else ('', '')
    _L = _ALN.get(_nk(name)) or [] if name else []
    _fv = _tl_km('%s-08' % yr)
    _sb, _sv, _sa = _tl_rs(_L, _fv - 1), _tl_rs(_L, _fv), _tl_rs(_L, _fv + 1)
    node = node.replace('<div class="tl-pk">', '<div class="tl-pk"%s>' % _sv, 1)
    out, placed = [], False
    for p in paras:
        ss = _sents(p)
        if not placed:
            for i, s in enumerate(ss):
                if 'Pickathon' in s:
                    # Dec 2 20:37 (Zale: fix the order editorially): the earlier dated points come before the sentence that brings
                    # them to Pickathon, then the visit, then that sentence and the rest
                    before, after = ' '.join(ss[:i]), ' '.join(ss[i:])
                    if before: out.append('<p class="body"%s>%s</p>' % (_sb, E(before)))
                    out.append(_lb); out.append(node)
                    if after: out.append('<p class="body"%s>%s</p>' % (_sa, E(after)))
                    placed = True; break
            if placed: continue
        out.append('<p class="body"%s>%s</p>' % (_sa if placed else _sb, E(p)))
    if not placed:
        out.insert(1 if out else 0, node); out.insert(1 if len(out) > 1 else 0, _lb)
    out.append(_la)
    return '<div class="tl-rail">%s</div>' % ''.join(out)
_CURART = ''
def _rawparts(sg):
    """r101: Vimeo uploads are named Artist-Song-Venue-Year-RAW with underscores ("Shakey_Graves-Excuses-Pumphouse_Sessions-2018-RAW")."""
    if sg and ' ' not in sg.strip() and '-' in sg and '_' in sg:
        p = [x.replace('_', ' ').strip() for x in sg.split('-')]
        if len(p) >= 3: return p
    return None
def _songt(sg):
    """r88: a clean song title from a raw video title ("Built to Roam - @Pickathon 2013 - Wood Barn Stage" -> "Built to Roam")."""
    _rp = _rawparts(sg)
    if _rp: return '' if _re.search(r'(sessions?|stage|barn|woods|grove)$', _rp[1].lower()) else _rp[1]
    _pp = [x.strip() for x in _re.split(r'\s+[-\u2013|]\s+|@', sg or '') if x.strip()]
    if len(_pp) >= 2 and _CURART and (_CURART in _slug(_pp[0]) or _slug(_pp[0]) in _CURART): _pp = _pp[1:]  # "Artist - Song - Place @Pickathon"
    t = (_pp[0] if _pp else '').strip(' "\u201c\u201d')
    return '' if (not t or 'pickathon' in t.lower()) else t
def _songs2(sg):
    _rp = _rawparts(sg)
    if _rp: return _rp[1] if _re.search(r'(sessions?|stage|barn|woods|grove)$', _rp[1].lower()) else _rp[2]
    m = _re.search(r'([A-Z][\w\' ]+?(?:Stage|Barn|Woods|Grove|Session|Sessions))', sg or '')
    return m.group(1).strip() if m else ''
_DAYN = {'Thu': 'Thursday', 'Fri': 'Friday', 'Sat': 'Saturday', 'Sun': 'Sunday', 'Wed': 'Wednesday'}
def _setgfx(yr, sets):
    """r87 (Zale, Nov 24 07:22, copy_review-60): sets as a small where-and-when graphic, one stub per set: day, date, time large, place."""
    out = []
    for s in [x.strip() for x in sets.split('·') if x.strip()]:
        m = _re.match(r'^(\w{3})\w*\s+(\w{3}\s+\d+),\s*(.+?),\s*(.+)$', s)
        if not m:
            out.append('<li class="st"><span class="st-p">%s</span></li>' % E(s)); continue
        d, dt, tm, pl = m.groups()
        late = ''
        lm = _re.match(r'late night \((.+)\)', tm)
        if lm: tm, late = lm.group(1), 'Late night'
        tm = tm.replace(' am', '<small>am</small>').replace(' pm', '<small>pm</small>')
        pl = _re.sub(r'\s+Stage$', '', pl.strip())
        out.append('<li class="st"><span class="st-d">%s<i>%s</i></span><span class="st-t">%s</span>%s<span class="st-p">%s</span></li>' % (
            E(d), E(dt), tm, ('<span class="st-l">%s</span>' % late) if late else '', E(pl)))
    if not out: return ''
    return '<aside class="setg"><p class="kick">At Pickathon %s</p><ul>%s</ul></aside>' % (yr, ''.join(out))
# r90c (Zale, Nov 24 09:28): the Live at Pickathon CDs (2000-2008) from the content workbook (Pickathon Content by Year by Artist.xlsx,
# audio track rows; Spotify album links, track ids not in the workbook yet); played in the visitor's chosen service, Spotify by default
_CDT = {}
for _o in json.load(open(ROOT + 'cd_tracks.json', encoding='utf-8')) if os.path.exists(ROOT + 'cd_tracks.json') else []:
    for _kk in {_slug(_o['a']), _slug(_o['id'].replace('-', ' '))}:
        _CDT.setdefault(_kk, []).append(_o)
_SETGAPS = []
# Dec 10 (Zale: the Womack Sisters' Curation set was missing): set tiles read the live master schedule (Lineup's schedule_all_years, the
# CURRENT.md copy, ext/schedule/), so every set they played shows, a Curation happy hour included; Copy Review's sets line is only the fallback
# Dec 11 (Photo Catalog -183/-186/-190): one picked photo per set tile, 4:5 crops, keyed act|year|stage; kind=set is from that set,
# kind=other is the act's best photo from the same summer when no frame of the set exists
_PCSET = {}
_PCAY = {}   # Dec 11: Photo Catalog's act-year portraits (not from a stage set), Zale's portraits-only fallback
def _pcn(x): return _re.sub(r'\b(the|stage)\b', '', (x or '').lower()).replace(' ', '').strip()
if os.path.exists(ROOT + 'ext/settiles/set_tile_photos_dec11.csv'):
    for _r in csv.DictReader(open(ROOT + 'ext/settiles/set_tile_photos_dec11.csv', encoding='utf-8')):
        if os.path.exists(ROOT + 'ext/settiles/%s.jpg' % _r['pho_id']):
            if _r['kind'].startswith('actyear_'): _PCAY.setdefault((_pcn(_r['act']), _r['year']), 'ext/settiles/%s.jpg' % _r['pho_id']); continue
            _PCSET[(_pcn(_r['act']), _r['year'], _pcn(_r['stage']))] = ('ext/settiles/%s.jpg' % _r['pho_id'], _r['kind'])
# Dec 19 (ds-567/571, photo_catalog-413/415): tiles and hero from Photo Catalog's artist_photos (slot=set rank 1 = the tile pick, slot=portrait rank 1 = the hero), web copies named by PHO id
_AP = {}; _APP = {}; _CROP = {}
# Dec 25: the web copies in ext/tilepho are not kept with the code. A photo already published keeps its picture through tilepho_names.json
# (PHO id -> the file in img/, by width), so a build on a computer without the folder picks the same photos instead of older ones.
_TPN = json.load(open(ROOT + 'tilepho_names.json')) if os.path.exists(ROOT + 'tilepho_names.json') else {}
def _tph(pho, w):
    f_ = _TPN.get(pho, {}).get(str(w))
    if f_ and os.path.exists(OUT + 'img/' + f_): return 'img/' + f_
    return img('ext/tilepho/%s.jpg' % pho, w) if os.path.exists(ROOT + 'ext/tilepho/%s.jpg' % pho) else ''
_apf = ROOT + '../../../work_ap/artist_photos_ALL.csv'
_apf = os.environ.get('PK_ARTIST_PHOTOS', '/mnt/user-data/uploads/All Pickathon Photos--_catalogs/work/photo_catalog/artist_photos/artist_photos_ALL.csv')
_crf = os.environ.get('PK_PHOTO_CROP', '/mnt/user-data/uploads/All Pickathon Photos--_catalogs/work/photo_catalog/site_scores_dec06/photo_crop_v1_draft1.csv')
if os.path.exists(_apf):
    for _r in csv.DictReader(open(_apf, encoding='utf-8-sig')):
        if not _tph(_r['pho_id'], 520 if _r['slot'] == 'set' else 1000): continue
        if _r['slot'] == 'set': _AP.setdefault((_r['art_id'], _r['year']), []).append((int(_r['rank'] or 9), _r['pho_id'], _r['place']))
        elif _r['slot'] == 'portrait': _APP.setdefault(_r['art_id'], []).append((int(_r['rank'] or 9), _r['pho_id']))
if os.path.exists(_crf):
    for _r in csv.DictReader(open(_crf, encoding='utf-8-sig')):
        _CROP.setdefault(_r['pho_id'], {})[_r.get('shape') or ''] = '%s%% %s%%' % (_r.get('focus_x') or '50', _r.get('focus_y') or '35')
def _crop(pho, want):
    c_ = _CROP.get(pho) or {}
    for k_ in ((want, 'tall', 'card') if want == 'tall' else (want, 'wide', 'card')):
        if k_ in c_: return c_[k_]
    return '50% 35%'
_PHO_OF = {}
_SCHED = {}
_scf = sorted(_gl.glob(ROOT + 'ext/schedule/schedule_all_years_draft*.csv'), key=lambda f: int(_re.search(r'draft(\d+)', f).group(1)))
if _scf:
    for _r in csv.DictReader(open(_scf[-1], encoding='utf-8-sig')):
        if (_r.get('status') or '').strip().lower() in ('cancelled', 'canceled', 'duplicate') or (_r.get('duplicate_of') or '').strip(): continue
        _SCHED.setdefault(str(_r['Year']), []).append(_r)
_SETPH = json.load(open(ROOT + 'set_photos.json', encoding='utf-8')) if os.path.exists(ROOT + 'set_photos.json') else {}
def art_page(slug, ap, pid=None):
    global _CURART
    name = _NAMES[slug]; _CURART = _slug(name); yr = str(ap.get('yr') or max([y for y, _ in _KIN.get(name, [])] or [2024]))
    if not str(ap.get('hero','')).startswith(('i/', 'ext/')) or not os.path.exists(_src(ap['hero'])):
        ap = dict(ap, hero=d['yearLogo'][yr] if yr in d['yearLogo'] else 'logo27-gold.png')
    ap = dict(ap, gal=[p for p in (ap.get('gal') or []) if str(p.get('i','')).startswith(('i/', 'ext/')) and os.path.exists(_src(p['i']))])
    x = _cls(name, yr) or {}
    k = x.get('k', 'none'); g = x.get('g', '')
    P = d['yearBrand'].get(yr, P24)
    h = header(name, 'Pickathon ' + yr, chip=yr, wall=False)  # r75 (Zale, Nov 22 22:41): the year chooser sits in the artist header too
    # r71 (Zale, Nov 22 21:45, picked Light): the year's thin border strip sits above the hero, the same strip as the top of the year page
    _P2 = P if yr in d['yearBrand'] else P27
    _hz = _hzn(yr, 'art')
    h += _hz or '<div class="acrown" aria-hidden="true">%s</div>' % (seam(yr, _P2) if yr != '2027' else generic_seam('2027', P27))
    # r73 (Zale, Nov 22 21:53, picked "card line"): the hero is a reel of that year's photos (3-5, best first, different stages), 4 s a photo, hard cut;
    # the name, class and the act-year card line stay put; one big play button plays every song from that year as a playlist
    _fr, _seen, _sts = [], set(), set()
    _cand = [(ap['hero'], ap.get('hpos', '50% 40%'), ap.get('heroSt', ''))] + [(g_['i'], g_.get('pos', '50% 50%'), g_.get('st', '')) for g_ in (ap.get('gal') or [])]
    _cand = [c_ for c_ in _cand if ('/y%s' % yr[2:]) in c_[0] or c_[0] == ap['hero']]
    # r121 (Zale Dec 2, panel 4/4 keep the reel): a curated frame list per act-year (ext/reel/artist_reel_frames_draft<N>.csv, picked from the
    # photo catalog, same year) goes first, up to seven frames; a frame may carry its own clip (a session), which the ring then plays
    _man = _RFRAMES.get((_slug(name), yr)) or _RFRAMES.get(('the' + _slug(name), yr)) or _RFRAMES.get((_re.sub('^the', '', _slug(name)), yr)) or []
    if len(_man) >= 2 or (len(_man) == 1 and _man[0][0].startswith("ext/reel/nm_")): _cand = [(m_[0], m_[1], m_[2]) for m_ in _man]
    _FCLIP = {m_[0]: m_[3] for m_ in _man if m_[3]}
    for _pass in (0, 1):  # first one photo per stage, then fill
        for c_ in _cand:
            if c_[0] in _seen or len(_fr) >= (7 if len(_man) >= 1 else 5): continue
            if _pass == 0 and c_[2] and c_[2] in _sts and len(_fr) > 0: continue
            _seen.add(c_[0]); _sts.add(c_[2]); _fr.append(c_)
    _ksy = ''.join(ch for ch in _ud.normalize('NFD', _CLIPALIAS.get(name, name).lower()) if ch.isalnum())
    _ysongs = list(CLIPYL.get((_ksy, yr), []))
    _c1 = CLIPY.get((_ksy, yr))
    if _c1 and _c1.split('&')[0] not in [u_ for u_, _ in _ysongs]: _ysongs.append((_c1, ''))
    _q = ';;'.join('%s|%s%s · Pickathon %s' % (u_, name, (' · ' + sg_) if sg_ else '', yr) for u_, sg_ in _ysongs)
    _ring = ''
    if _ysongs:
        _ring = clip_ring(_ysongs[0][0], 'lg')
        if len(_ysongs) > 1: _ring = _ring.replace('<span class="ring lg" data-clip=', '<span class="ring lg" data-q="%s" data-clip=' % _h.escape(_q, quote=True), 1)
    _st = _STORIES.get((_slug(name), yr))
    if _st: _STORY_USED.add((_slug(name), yr))
    elif (_salt(_slug(name)), yr) in _STORIES_ALT:
        _kk, _st = _STORIES_ALT[(_salt(_slug(name)), yr)]; _STORY_USED.add((_kk, yr))
    # r88 (Zale, Nov 24 07:46): the photo carries who they were THAT year: the story's opening line, else the card line
    # r110 (Zale Nov 24 22:44; copy_review-119): the photo line is Copy Review's hero line, else its card line, else nothing; never the intro or a piece of the story
    # r112 (Zale Nov 28 15:17; copy_review-135): the photo carries the ARTIST LINE only (artist_reel_<year>_*.csv, loaded into _ARL); hero line and card line are retired. INTERIM copy: reloads from the files on every build.
    _line = _ARL.get((_k0(name), yr)) or _ARL.get((_k0(_salt(_slug(name))), yr)) or ''
    _gt = gp_n(name, GSHORT.get(g, g)) if (gp_n(name) or g) else ''
    _sl = [{'i': img(f_[0], 780), 'pos': f_[1], 'n': name, 'k': KLAB.get(k, ''), 'g': _gt, 'l': _line, 'clip': _FCLIP.get(f_[0]) or (_ysongs[0][0] if _ysongs else '')} for f_ in _fr]
    _segs = ''.join('<i data-slide="%d"%s><b></b></i>' % (n_, ' class="on"' if n_ == 0 else '') for n_ in range(len(_sl))) if len(_sl) > 1 else ''
    h += ('<section class="hero hact%s"%s><img src="%s" alt="" style="object-position:%s"><div class="hero-sc"></div>%s%s'
          '<span class="hyr-y">%s</span>%s<div class="hero-tx"><p class="krow"><span class="k k-%s">%s</span>%s</p><h1>%s</h1>%s</div></section>') % (
          ' areel' if _segs else '', (' data-slides="%s"' % html.escape(json.dumps(_sl), quote=True)) if _segs else '',
          img(_fr[0][0], 780) if _fr else img(ap['hero'], 780), _fr[0][1] if _fr else ap.get('hpos', '50% 40%'),
          ('<div class="segs">%s</div>' % _segs) if _segs else '', _ring, yr, star(name, yr),
          k, KLAB.get(k, ''), (('<span class="g">%s</span>' % E(gp_n(name, GSHORT.get(g, g)))) if (gp_n(name) or g) else '') + (('<span class="g hfrom">%s</span>' % E(_from(name))) if _from(name) else ''), E(name),
          (('<p class="hero-sub">%s</p>' % E(_line)) if _line else '') + _hsoc(name))
    # r73 (Zale, Nov 22 21:56): the same year strip turned upside down closes the bottom of the photo
    h += '<div class="hzn-foot" aria-hidden="true"></div>' if _hz else '<div class="acrown afoot" aria-hidden="true">%s</div>' % (seam(yr, _P2) if yr != '2027' else generic_seam('2027', P27))
    # r74 (Zale, Nov 22 22:03; picked "go to that year's page"): a small year block under the reel ties the act to its Pickathon:
    # the year logo, "Pickathon 2013" and the stage, then every year the act played; each year opens that year's lineup page
    _lgy = d['yearLogo'].get(yr)
    _lgi = ('<img src="%s" alt="">' % img(_lgy, 220, fmt='PNG')) if (_lgy and not _lgy.startswith('http') and os.path.exists(_src(_lgy))) else ('<img src="%s" alt="">' % LOGO)
    _stg = (_fr[0][2] if _fr else '') or ap.get('heroSt', '')
    # r76 (Zale, Nov 22 22:45, picked A): the year seal sits across the join of photo and page, like a stamp; year and stage under it
    # r77 (Zale, Nov 22 22:52): the year shows once, in the photo's top-right corner like the year pages; the seal names only the stage
    _yic = 'ext/icons/y%s-icon.png' % yr[2:]  # r90 (Zale, Nov 24 09:26): the seal is Artwork's year icon, not a poster scrap
    if os.path.exists(ROOT + _yic): _lgi = '<img class="as-ic" src="%s" alt="Pickathon %s">' % (img(_yic, 240, fmt='PNG'), yr)
    h += ('<div class="aseal%s" style="--yp:%s;--yi:%s"><span class="as-l">%s</span>%s</div>') % (' ic' if os.path.exists(ROOT + _yic) else '',
          _P2['paper'], _P2['ink'], _lgi, '')  # r77b (Zale 22:52): no caption under the seal; it looked thin. The year is in the photo's corner
    # Dec 4 (Zale, picked B): on a phone the seal leaves the photo's edge; a quiet block under the photo carries the year logo, 'Pickathon <year>' and the stage, and opens that year's page
    if yr and yr in YEARS and yr != '2027':
        h += ('<a class="ayl" href="#" data-go="y%s" style="--yp:%s;--yi:%s" aria-label="Open the Pickathon %s lineup"><span class="ayl-l">%s</span>'
              '<span class="ayl-t"><b>Pickathon %s</b>%s</span><span class="ayl-x" aria-hidden="true">&rsaquo;</span></a>') % (
              yr, _P2['paper'], _P2['ink'], yr, _lgi, yr, ('<span>%s</span>' % E(_stg)) if _stg else '')
    # r66 (Zale picked one continuous story, copy_review-54): intro, one story in a few paragraphs, then a small sets block; read from Copy Review's stories_<year> CSVs
    story = [] if _st else [s for s in (ap.get('story') or []) if s.get('t')]
    if _st:
        h += '<section class="liner one tl"><div class="tl-main"><p class="kick">Liner notes</p>%s</div>%s</section>' % (
            _timeline(_st['story'], yr, _st.get('sets') or '', name), _visits(name, yr, slug))
    if story:
        h += '<section class="liner"><p class="kick">Liner notes</p><p class="lead">%s</p>' % E(story[0]['t'])
        for s in story[1:]:
            if s.get('h'): h += '<h3>%s</h3>' % E(s['h'])
            h += '<p class="body">%s</p>' % E(s['t'])
        h += '</section>'
    if yr and not _st:   # Dec 2 20:37 (Zale): the band of their Pickathons (inside the story column when there is a story)
        h += _visits(name, yr, slug)
    gal = ap.get('gal') or []
    if gal:
        h += '<section class="shelf photos"><div class="sh-h"><div><p class="kick">Photos</p><h2>Pickathon %s</h2></div></div><div class="swipe">' % yr
        for p in gal[:8]:
            h += '<figure class="ph"><img src="%s" alt="" style="object-position:%s"><figcaption>%s%s</figcaption></figure>' % (
                img(p['i'], 600), p.get('pos', '50% 50%'), E(p.get('st', '')), '')
        h += '</div></section>'
    # r58 (Zale, Nov 22 20:06): an artist page carries every song the act has from every Pickathon year (newest first), then its full sets
    _ks = ''.join(ch for ch in _ud.normalize('NFD', _CLIPALIAS.get(name, name).lower()) if ch.isalnum())
    _yp = lambda yy: (d['yearPhotos'].get(str(yy), {}).get(name, {}) or {}).get('i')
    def _thumb(u, yy):
        p_ = _yp(yy)
        if p_ and loc(p_): return img(p_, 520)
        m_ = _re.search(r'v=([A-Za-z0-9_-]{11})', u)
        return ('https://i.ytimg.com/vi/%s/hqdefault.jpg' % m_.group(1)) if m_ else img(ap['hero'], 520)
    # r89 (Zale, Nov 24 08:40): THAT WEEKEND: one card per set in time order (day and time, the stage under it, that set's video or
    # photo, else the year icon), then that year's sessions and songs, then a full set; the year's schedule and content as one shelf
    def _yt(u):
        m_ = _re.search(r'(?:v=|youtu\.be/)([A-Za-z0-9_-]{11})', u)
        return ('https://i.ytimg.com/vi/%s/hqdefault.jpg' % m_.group(1)) if m_ else ''
    _GEN = {'stage', 'barn', 'the', 'session', 'sessions', 'pickathon'}
    def _stw(s): return {w for w in _re.findall(r'[a-z]+', (s or '').lower()) if w not in _GEN}
    _ic = 'ext/icons/y%s-icon.png' % yr[2:]
    _icn = ('<img class="wk-ic" src="%s" alt="">' % img(_ic, 160, fmt='PNG')) if os.path.exists(ROOT + _ic) else ''
    _vy = []  # this year's clips: (url, song, stage)
    _seenv = set()
    for u_, sg_ in _ysongs + [(v['u'], v.get('sg', '')) for v in (ap.get('vids') or []) if v.get('u') and str(v.get('y') or ap.get('yr') or yr) == str(yr)]:
        if u_.split('&')[0] in _seenv: continue
        _kd = (_re.sub(r'[^a-z0-9]', '', _songt(sg_).lower()), _re.sub(r'[^a-z0-9]', '', (_songs2(sg_) or '').lower().replace('sessions', 'session')))
        _rpx = _rawparts(sg_); _kd = (_kd[0], _kd[1] + ('-'.join(_rpx[3:]) if _rpx and not _kd[0] else ''))
        if (_kd[0] or _kd[1]) and _kd in _seenv: continue  # r101: the same song and place posted twice (YouTube and Vimeo, or a RAW copy) shows once
        _seenv.add(_kd); _seenv.add(u_.split('&')[0]); _vy.append((u_, sg_, _songs2(sg_)))
    # r102 (Zale, Nov 24 13:23): a full set shows when it is approved (A Concert A Day, or a band-approved mix) or has a start time
    fulls_all = [v for v in d['videos'] if _slug(v.get('a') or '') in (_slug(name), _ks) and (v.get('f') or v.get('cad') or 'full set' in str(v.get('s', '')).lower()) and _vurl(v) and (v.get('cad') or 'approved' in str(v.get('sp', '')).lower())]   # Dec 12 (Zale): a start time no longer clears a full set; A Concert A Day or a band-approved mix only
    _used_ph, _cards = set(), []
    def _card(th, clip, top, sub, cls=''):
        thh = ('<img loading="lazy" src="%s" alt="">' % th) if th else '<span class="wk-n">%s</span>' % _icn
        if clip:
            return ('<div class="wk vid%s" role="button" tabindex="0" data-clip="%s"><span class="vth">%s%s</span><b>%s</b><span>%s</span></div>' % (
                cls, _h.escape(clip, quote=True), thh, play('sm'), top, E(sub)))
        return '<div class="wk%s"><span class="vth">%s</span><b>%s</b><span>%s</span></div>' % (cls, thh, top, E(sub))
    for s in [x.strip() for x in ((_st or {}).get('sets') or '').split('\u00b7') if x.strip()]:
        m = _re.match(r'^(\w{3})\w*\s+\w{3}\s+\d+,\s*([^,]+?)(?:,\s*(.+))?$', s)
        if not m: continue
        dd, tm, pl = m.groups(); pl = pl or ''
        late = bool(_re.match(r'late night', tm)); tm = _re.sub(r'late night \((.+)\)', r'\1', tm)
        pl = _re.sub(r'\s+Stage$', '', pl.strip())
        vv = next((x for x in _vy if x[2] and _stw(x[2]) & _stw(pl)), None)
        # r102 (Zale, Nov 24 13:23): the shelf shows only what the Video Ledger backs, so a scheduled set with no recording gets no card (the set still reads in the story)
        if not vv: continue
        _vy.remove(vv)
        # photo first (catalog frame, build/set_photos.json, key slug|year|stage), else a frame of its own video
        _sp = _SETPH.get('%s|%s|%s' % (_slug(name), yr, pl.lower()))
        th = img(_sp, 520) if _sp and os.path.exists(ROOT + _sp) else _yt(vv[0])
        if not th:
            ph = next((c_[0] for c_ in _cand if c_[2] and (_stw(c_[2]) & _stw(pl)) and c_[0] not in _used_ph), None)
            # r90b: else another photo of theirs from that year (not the hero's first frame), so a set card is never blank when we have pictures
            if not ph: ph = next((f_[0] for f_ in _fr[1:] if f_[0] not in _used_ph), None)
            if ph: _used_ph.add(ph); th = img(ph, 520)
        if not th: _SETGAPS.append((yr, name, '%s %s' % (dd, tm), pl))
        _cards.append(_card(th, vv[0] if vv else '', '%s %s%s' % (E(dd), E(tm), ' <i>late</i>' if late else ''), (pl or 'Pickathon %s' % yr) + ((' · ' + _songt(vv[1])) if vv and _songt(vv[1]) else '')))
    for u_, sg_, st_ in _vy:
        th = _yt(u_)
        if not th:
            ph = next((c_[0] for c_ in _cand if c_[0] not in _used_ph), None)
            if ph: _used_ph.add(ph); th = img(ph, 520)
        _cards.append(_card(th, u_, E(_songt(sg_) or 'Session'), st_ or 'Pickathon %s' % yr))
    _cdk = _CDT.get(_slug(name)) or _CDT.get(_ks) or []
    def _cdcard(o):
        # r92 (Zale, Nov 24 10:09): Video Catalog's draft 20 gives each CD song its own link per player and the CD cover;
        # the card opens the song in the visitor's player (data-svc), Spotify, then Bandcamp, when that player has none
        _ic2 = 'ext/icons/y%s-icon.png' % str(o['y'])[2:]
        ich = ('<img class="cd-ic" src="%s" alt="">' % img(_ic2, 200, fmt='PNG')) if os.path.exists(ROOT + _ic2) else ''
        svc = {k_: o.get(k_) for k_ in ('sp', 'am', 'yt', 'az', 'td', 'bc') if o.get(k_)}
        u0 = o.get('sp') or o.get('bc') or o.get('album') or ''
        cov = ('<img class="cd-cov" loading="lazy" src="%s" alt="" onerror="this.remove()">' % _h.escape(o['cover'], quote=True)) if o.get('cover') else ''
        return ('<div class="wk cd" role="button" tabindex="0" data-sp="%s" data-svc="%s" aria-label="Play %s from the Live at Pickathon %s CD">'
                '<span class="vth cd-c">%s%s<span class="cd-l">Live at Pickathon<br>%s</span>%s</span><b>%s</b><span>Live at Pickathon %s CD</span></div>') % (
            _h.escape(u0, quote=True), _h.escape(json.dumps(svc), quote=True), E(o['song']), o['y'], ich, cov, o['y'], play('sm'), E(o['song']), o['y'])
    for o in [o for o in _cdk if str(o['y']) == str(yr)]:
        _cards.append(_cdcard(o))
    for v in [v for v in fulls_all if str(v.get('y')) == str(yr)][:4]:  # r101: every public full set of the year, not two
        u = _vstart(v)
        _cards.append(_card(_yt(_vurl(v)) or (img(_fr[0][0], 520) if _fr else ''), u, 'Full set', 'Pickathon %s' % yr))
    # r90 (Zale, Nov 24 09:35, picked one shelf): this visit first under a gold label, then each other year newest first, then records
    # r89 (Zale, Nov 24 08:40): ALL <ACT>: everything we have from their other Pickathons, newest year first, full sets allowed
    _ac = []
    for y_ in sorted({str(y2) for y2, _ in _KIN.get(name, [])} - {str(yr)}, reverse=True):
        _sy = set()
        for u_, sg_ in CLIPYL.get((_ksy, y_), []):
            if u_ in _sy: continue
            _tt = _songt(sg_); _pv = _songs2(sg_)
            if _re.search(r'(sessions?|stage|barn|woods|grove)$', _tt.lower()) or _slug(_tt) == _CURART or _tt.isdigit(): _tt = ''
            _kd2 = (_slug(_tt), _slug(_pv).replace('sessions', 'session'))
            if _tt and _kd2 in _sy: continue  # same song and place posted twice shows once
            _sy.add(u_); _sy.add(_kd2); _ac.append((u_, y_, _tt or _pv or name, _pv if _tt else ''))
        for v in [v for v in fulls_all if str(v.get('y')) == y_][:1]:
            _ac.append((_vstart(v), y_, 'Full set', ''))
        for o in [o for o in _cdk if str(o['y']) == y_]:
            _ac.append(('CD', y_, o, ''))
    _gl = lambda t, on=False: '<p class="gl%s">%s</p>' % (' on' if on else '', t)
    _all = [c_.replace('<span class="vth', _gl('') + '<span class="vth', 1) if i_ == 0 else c_.replace('<span class="vth', _gl('') + '<span class="vth', 1) for i_, c_ in enumerate(_cards)]
    # r101 (Zale, Nov 24 12:53): a year marker (its icon and numeral on a gold rule) opens each year's run of cards, so a shelf with several years reads as chapters
    def _ym(y_, on=False):
        _i2 = 'ext/icons/y%s-icon.png' % str(y_)[2:]
        _ih = ('<img src="%s" alt="">' % img(_i2, 120, fmt='PNG')) if os.path.exists(ROOT + _i2) else ''
        return '<div class="ym%s" role="separator" aria-label="Pickathon %s">%s<b>%s</b>%s</div>' % (' on' if on else '', y_, _ih, y_, '<span>this visit</span>' if on else '')
    if _all: _all.insert(0, _ym(yr, True))
    _prev = None
    for u_, y_, t_, s2_ in _ac[:16]:
        if y_ != _prev: _all.append(_ym(y_))
        if u_ == 'CD':
            _all.append(_cdcard(t_).replace('<span class="vth', _gl('') + '<span class="vth', 1)); _prev = y_; continue
        th = _yt(u_) or (img(_yp(y_), 520) if _yp(y_) and loc(_yp(y_)) else '')
        _all.append(('<div class="wk vid" role="button" tabindex="0" data-clip="%s">%s<span class="vth">%s%s</span><b>%s</b><span>%s</span></div>') % (
            _h.escape(u_, quote=True), _gl(''), ('<img loading="lazy" src="%s" alt="">' % th) if th else '', play('sm'), E(t_), E(s2_ or 'Pickathon ' + y_)))
        _prev = y_
    # Records (Spotify tracks with album covers) join here once Artist Classification sends them (design_lineup_artist-61)
    if _all:
        h += '<section class="shelf vids weekend onesh"><div class="sh-h"><div><p class="kick">Filmed on the farm</p><h2>%s at Pickathon</h2></div></div><div class="swipe">%s</div></section>' % (E(name), ''.join(_all))
    else:
        # r121 (Zale Dec 2: a page with no festival video feels thin; panel wants something to hear): one Listen link, routed through the
        # visitor's Listen choice by data-sp (Site Build, row -63); Spotify when nothing else. Shown only when the act has a Spotify artist id.
        _spa = (_ART_BY_NAME.get(_slug(name)) or {}).get('sp')
        if _spa:
            _spu = 'https://open.spotify.com/artist/' + _spa
            h += ('<section class="shelf hear"><div class="sh-h"><div><p class="kick">Hear them</p><h2>%s on record</h2></div></div>'
                  '<a class="hear-b" href="%s" data-sp="%s" target="_blank" rel="noopener">Listen to %s</a></section>') % (E(name), _spu, _spu, E(name))
    # r85 (Zale, Nov 23 23:55): "If you like" is a fan's recommendation, not a size match. Same sound first (shared music tags,
    # primary tag weighted), other summers only, one or two names a fan likely knows, the rest Deep cuts and Discoveries they may not;
    # no two picks from the same year; a fixed per-act shuffle so neighboring pages differ.
    _mt = list(tags_of(name)) or [t for t in [gp_n(name, GSHORT.get(g, g))] if t]
    _mts = set(_mt)
    def _fit(c):
        ct = list(tags_of(c[1])) or [c[3]]
        sh = _mts & set(ct)
        if not sh: return 0
        return len(sh) / len(_mts | set(ct)) + (0.5 if ct and _mt and ct[0] == _mt[0] else 0)
    import random as _rnd
    _rng = _rnd.Random(_slug(name))
    _cand = [(c, _fit(c), _rng.random()) for c in ARCH_ALL if _canon(c[1]) != _canon(name) and c[4] and str(c[2]) != str(yr)]
    _cand = [t for t in _cand if t[1] > 0]
    _cand.sort(key=lambda t: (-round(t[1], 1), t[2]))
    _big = [t for t in _cand if _mg((t[0][1], t[0][2])) >= 5]
    _less = [t for t in _cand if _mg((t[0][1], t[0][2])) < 5 and t[0][0] in ('deep', 'disc')]
    same, _yrs = [], set()
    def _take(pool, n):
        got = 0
        for t in pool:
            if got >= n: break
            c = t[0]
            if c in same or str(c[2]) in _yrs: continue
            same.append(c); _yrs.add(str(c[2])); got += 1
    _take(_big, 2); _take(_less, 6 - len(same))
    if len(same) < 6: _take(_cand, 6)
    same = same[:6]
    if same:
        h += shelf('Same sound, other summers', 'IF YOU LIKE %s' % name.upper(), 'A few you may know, more you may not.', '',
                   [vcard(n_, y_, k_, g_, p_, pos_) for k_, n_, y_, g_, p_, pos_ in same])
        h = h[:h.rfind('<section class="shelf">')] + h[h.rfind('<section class="shelf">'):].replace('<section class="shelf">', '<section class="shelf yl">', 1)
    if pid: slug = pid
    return ('<main id="a-%s" class="screen" hidden style=""--paper:%s;--ink:%s;--ink2:%s;--acc:%s;--mat:%s">%s</main>') % (slug, P['paper'], P['ink'], P['ink2'], _acc(P), _mat(P), h)
ARTISTS = {}
for _s, _ap in d['actPages'].items():
    if _s in _NAMES:
        try:
            ARTISTS[_s] = art_page(_s, _ap)
        except Exception as _e:
            print('skip', _s, _e)
# pages for the acts the lineup has but no artist page yet (Nov 20, Lineup's join): lineup facts only, no story or photos yet
_OWN = {'altngn': 'altngn', 'anasmitchell': 'anasmitchell', 'billywoods': 'billywoods', 'elucid': 'elucid', 'laiththetexasbirds': 'laiththetexasbirds',
        'scottlaw': 'scottlaw', 'sundayvalley': 'sundayvalley', 'theearnestlovers': 'theearnestlovers', 'themidnightshivers': 'themidnightshivers',
        'calebklauder': 'calebklauder', 'calebklauderreebwillms': 'calebklauderreebwillms'}
# Nov 21 (Zale): every Music act on a year's lineup gets a page; acts with no story yet get the lineup-facts page
for _yy, _lst in d['yearBill'].items():
    for _x in _lst:
        if _x.get('c') and _x['c'].split(' \u00b7 ')[0] not in ('Comedy', 'Literary', 'Family'): continue   # Dec 2 (Zale): Comedy, Literary and Family acts get pages too
        _sx = _slug(_x['n']); _tx = _ALIAS.get(_sx, _sx)
        if _tx in d['actPages'] or (_tx.startswith('the') and _tx[3:] in d['actPages']) or _tx in _OWN: continue
        if _tx == _sx: _OWN[_tx] = _tx
print('roster: added %d lineup acts (%d Music), %d site rows not in Lineup By Year, %d spelling differences, %d held for Lineup' % (
    len(ROSTER_LOG['added']), sum(1 for a in ROSTER_LOG['added'] if a[1] == 'Music'), len(ROSTER_LOG['dropped']), len(ROSTER_LOG['renamed']), len(ROSTER_LOG['held'])))
json.dump(ROSTER_LOG, open(ROOT + 'roster_log.json', 'w'), ensure_ascii=False, indent=1)
_GROUP = {}
for _k, _v in list(_ALIAS.items()) + [(o, o) for o in _OWN]:
    _GROUP.setdefault(_v, set()).update({_k, _v})
for _o in _OWN:
    if _o not in ARTISTS and _o in _NAMES and _NAMES[_o] in _KIN:
        _g = _GROUP.get(_o, {_o})
        _ph = []
        for _yy, _m in d['yearPhotos'].items():
            for _nn, _p in _m.items():
                if _slug(_nn) in _g and _p.get('i'):
                    _ph.append({'i': _p['i'], 'st': '%s%s' % (_yy, (' · ' + _p['s']) if _p.get('s') else ''), 'pos': fpos(_p['i'])})
        _vi = []
        for _v in sorted(d['videos'], key=lambda v: v.get('y') or 0):
            if _slug(_v.get('a') or '') in _g and _v.get('vm') and _v.get('vh') and _v.get('y'):
                _vi.append({'u': 'https://vimeo.com/%s/%s' % (_v['vm'], _v['vh']), 'i': '', 'sg': '%s · %s' % (_v['y'], _v.get('s') or _v.get('vn') or '')})
        _thumb = next((p['i'] for p in _ph if os.path.exists(_src(p['i']))), None)  # a video card needs a still; no photo, no card
        for _x in _vi: _x['i'] = _thumb or ''
        _vi = [x for x in _vi if x['i']]
        _hp = next((p for p in _ph if os.path.exists(_src(p['i']))), None)
        _apo = {'yr': str(min(int(y) for y, _ in _KIN[_NAMES[_o]])), 'gal': [p for p in _ph if p is not _hp][:8], 'vids': _vi}
        if _hp: _apo.update(hero=_hp['i'], hpos=_hp['pos'])
        ARTISTS[_o] = art_page(_o, _apo)
# r79 (Zale, Nov 22 23:08): "there's always a separate artist page for every year they play Pickathon". The page each act already had
# keeps its id (a-<slug>, its own year); every other year gets a-<slug>-y<year> with that year's photo, songs, line and story
_NEXTRA = 0
for _s in list(ARTISTS):
    _nm = _NAMES.get(_s)
    _ap0 = d['actPages'].get(_s)
    _m0 = _re.search(r'class="hyr-y">(\d{4})<', ARTISTS[_s]); _y0 = _m0.group(1) if _m0 else ''
    # r84b: a year Copy Review wrote a story for gets its own page even when the class table spells the act differently that year
    for _y in sorted({str(y_) for y_, _ in _KIN.get(_nm, [])} | {y_ for (k_, y_) in _STORIES if _salt(k_) == _salt(_s)}):
        if _y == _y0: continue
        _yp = (d['yearPhotos'].get(_y, {}).get(_nm) or {})
        _api = {'yr': _y, 'gal': [], 'vids': [], 'story': []}
        if _yp.get('i') and os.path.exists(_src(_yp['i'])):
            _api.update(hero=_yp['i'], hpos=fpos(_yp['i']), heroSt=_yp.get('s', ''))
        if _ap0 and str(_ap0.get('yr')) == _y: _api = _ap0
        try:
            ARTISTS[_s + 'y' + _y] = art_page(_s, _api, pid='%s-y%s' % (_s, _y)); _NEXTRA += 1
        except Exception as _e:
            print('skip year page', _s, _y, _e)
print(len(ARTISTS), 'artist pages generated (%d extra act-year pages)' % _NEXTRA)
_ASEL = '<label class="mb-sel">Artist <select id="asel"><option value="">Pick an artist</option>%s</select></label>' % ''.join(
    '<option value="%s">%s</option>' % (s, E(_NAMES[s])) for s in sorted([k_ for k_ in ARTISTS if k_ in _NAMES], key=lambda s: _NAMES[s].lower()))
_ASCRIPT = ('<script>document.getElementById("asel").addEventListener("change",function(e){var v=e.target.value;if(!v)return;'
            'document.querySelectorAll(".screen").forEach(function(m){m.hidden=true;});var m=document.getElementById("a-"+v);'
            'if(m){m.hidden=false;window.scrollTo(0,0);}});</script>')


# ---------- ARCHIVE (design_lineup_artist, Zale Nov 29-30; card draft 2, "Review and v3") ----------
# One entry page: title, search (bands and years), lineup chips (site_label groups over the WordPress lineups; a chip shows only
# when it has something to play), then rows that swipe sideways: Before they were big (Play all), Every summer (Artwork's covers,
# 2020 marked cancelled), Legends, Deep cuts, and a row per other lineup. Class words only in Music, read from the live class table.
# Recordings by series waits on Video Catalog series ids (row -51): no stand-in row is drawn.
def _arc_item(k, x):
    n, y, g, p, pos = x[:5]
    _ga = [t for t in (gall_n(n, g) or '').split('|') if t]; _gp = gp_n(n, g)
    if _gp in _ga: _ga.remove(_gp); _ga.insert(0, _gp)
    _q = act_queue(n, y)
    _nc = _canon(n) in _NONEADD   # no class word on acts that never held one (class words come only from the class table)
    return {'n': n, 'a': _aslug(n), 'y': str(y), 'img': img(p, 520) if p else '', 'pos': pos or '50% 40%', 'k': '' if _nc else KLAB[k], 'kc': 'k-none' if _nc else 'k-' + k, 'g': _ga or [''],
            'c': archive_clip(n, y) or '', 'q': _q if _q.count(';;') else '',
            'l': _ALINES.get('%s|%s|%s' % (k, ''.join(c for c in _ud.normalize('NFD', n.lower()) if c.isalnum() and ord(c) < 128), y), '')}
_ARC = {'rows': {k: [_arc_item(k, x) for x in L] for k, L in (('disc', disc), ('leg', leg), ('deep', deep))},
        'titles': {'disc': 'Before they were big', 'leg': 'Legends', 'deep': 'Deep cuts', 'years': 'Every summer'}}   # interim names until Copy Review answers row -83
_ARC_GROUPS = [('comedy', 'Comedy', ('Comedy',)), ('words', 'Stories and words', ('Literary', 'Podcasts')), ('food', 'Food and drink', ('Curation', 'Food', 'Beverages')),
               ('life', 'Life at Pickathon', ('Family', 'Wellness', 'Craft', 'Art', 'Neighborhoods'))]
_CLASSW = {'Deep cut', 'Legend', 'Discovery'}
_ARC['other'] = []
for _gid, _glab, _cats in _ARC_GROUPS:
    _items, _seen = [], set()
    for _yy in sorted(d['yearBill'], reverse=True):
        for _x in d['yearBill'][_yy]:
            _c = _x.get('c') or ''; _top = _c.split(' · ')[0]
            if _top not in _cats: continue
            _cv = archive_clip(_x['n'], _yy)
            if not _cv or _canon(_x['n']) in _seen: continue   # one card per act, at its latest year
            _ph = (d['yearPhotos'].get(_yy, {}).get(_x['n']) or {}).get('i') or ''
            if _ph and (_ph.startswith('http') or not os.path.exists(_src(_ph))): _ph = ''
            if not _ph: continue   # a row card needs a same-year photo; acts without one wait for Photo Catalog
            _seen.add(_canon(_x['n']))
            _tag = _c.split(' · ', 1)[1] if ' · ' in _c else ''
            _s0 = _slug(_x['n'])
            _nm0 = _x['n']
            if _canon(_nm0) != _slug(_nm0):   # an alias spelling: print the canonical name when a bill row carries it (Lineup re #90)
                _nm0 = next((x2['n'] for yy2 in d['yearBill'] for x2 in d['yearBill'][yy2] if _slug(x2['n']) == _canon(_x['n'])), _nm0)
            _items.append({'n': _nm0, 'a': _s0 if (_s0 in ARTISTS or _ALIAS.get(_s0) in ARTISTS) else '', 'y': _yy, 'img': img(_ph, 520) if _ph else '', 'pos': fpos(_ph) if _ph else '50% 40%',
                           'k': _top, 'kc': 'k-lu', 'g': [_tag] if _tag and _tag not in _CLASSW else [''], 'c': _cv, 'q': '',
                           'l': _ALINES.get('%s|%s|%s' % (_top, ''.join(c for c in _ud.normalize('NFD', _x['n'].lower()) if c.isalnum() and ord(c) < 128), _yy), '')})   # Copy Review archive lines (re #92)
    if _items:
        _tags = sorted({t for it in _items for t in it['g'] if t})
        _ARC['other'].append({'id': _gid, 'label': _glab, 'items': _items, 'tags': _tags})
    print('archive %s: %d acts with a song and a photo' % (_glab, len(_items)))
_mtags = [t for t in TAGS15 if any(t in it['g'] for L in _ARC['rows'].values() for it in L)]
_ARC['groups'] = [{'id': 'music', 'label': 'Music', 'tags': _mtags}] + [{'id': g['id'], 'label': g['label'], 'tags': g['tags']} for g in _ARC['other']]
_ARC['years'] = []
for _yy in sorted(list(d['yearBill'].keys()) + ['2020'], reverse=True):
    _cvf = 'ext/covers/y%s-cover.webp' % _yy[2:]
    if not os.path.exists(ROOT + _cvf): print('archive: no cover for', _yy); continue
    # covers are circles on a clear square: set them on the page ground so no box shows; 2020 (cancelled) is dimmed in the art itself
    _cj = 'ext/covers/_j/y%s-cover.jpg' % _yy[2:]
    if not os.path.exists(ROOT + _cj) or os.path.getmtime(ROOT + _cj) < os.path.getmtime(ROOT + _cvf):
        os.makedirs(ROOT + 'ext/covers/_j', exist_ok=True)
        _im = Image.open(ROOT + _cvf).convert('RGBA')
        if _yy == '2020':
            _g = _im.convert('LA').convert('RGBA'); _g = Image.blend(_im, _g, .85); _px = Image.new('RGBA', _im.size, (0, 0, 0, 255)); _g = Image.blend(_g, _px, .3); _g.putalpha(_im.getchannel('A')); _im = _g
        _bg = Image.new('RGB', _im.size, (0x2B, 0x26, 0x28)); _bg.paste(_im, mask=_im.getchannel('A')); _bg.save(ROOT + _cj, 'JPEG', quality=90)
    _ARC['years'].append({'y': _yy, 'img': img(_cj, 400), 'off': _yy == '2020', 'sub': ''})
_ARC['names'] = []
for _s in sorted(k for k in ARTISTS if k in _NAMES):
    _nm = _NAMES[_s]; _m = _re.search(r'class="hyr-y">(\d{4})<', ARTISTS[_s])
    _ys = sorted({y for y, _ in _KIN.get(_nm, [])} | ({int(_m.group(1))} if _m else set()) | {int(k[len(_s) + 1:]) for k in ARTISTS if k.startswith(_s + 'y') and k[len(_s) + 1:].isdigit()})   # every year that has a page for this act
    _ARC['names'].append([_nm, _s, [str(y) for y in _ys]])   # the real years (panel: '2013–26' read as every year)
# Dec 2 (Zale): every card knows all the years its act played (the year row filters on them); a searched act shows one card per visit
_NY = {x[1]: x[2] for x in _ARC['names']}
for _L in list(_ARC['rows'].values()) + [g['items'] for g in _ARC['other']]:
    for _c in _L: _c['ys'] = _NY.get(_c['a']) or _NY.get(_ALIAS.get(_c['a'], '')) or [_c['y']]
# Dec 2 (Zale): a searched act opens as a timeline: its Pickathon visits as big cards on the rail, the career points from Copy Review's
# liner timeline between them. Loaded only when someone picks an act (lx/arc_tl.json), so the Archive itself stays light.
json.dump({'p': _ATL, 'l': _ALN}, open(REPO + 'lx/arc_tl.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
_VSRC = {}
_ARC['visits'] = {}
_BYN = {}
for _yy, _L in d['yearBill'].items():
    for _a in _L: _BYN.setdefault(_canon(_a['n']), {})[_yy] = _a
for _nm, _s, _ys in _ARC['names']:
    _vs = []
    for _yy in _ys:
        _a = _BYN.get(_canon(_nm), {}).get(_yy) or {}
        _p = (d['yearPhotos'].get(_yy, {}).get(_a.get('n', _nm)) or {}).get('i') or ''
        if not _p or _p.startswith('http') or not (os.path.exists(APP + _p) or os.path.exists(ROOT + _p)): _p = ARCHF.get((_canon(_nm), _yy), '')
        if _p: _VSRC[(_s, _yy)] = _p   # Dec 7: the streaming home makes a large copy for its heroes
        _kk = ''.join(ch for ch in _ud.normalize('NFD', _CLIPALIAS.get(_nm, _nm).lower()) if ch.isalnum())
        _q = ';;'.join('%s|%s%s · Pickathon %s' % (u_, _nm, (' · ' + sg_) if sg_ and len(sg_) < 60 else '', _yy) for u_, sg_ in (CLIPYL.get((_kk, _yy)) or []))
        _cat = (_a.get('c') or '').split(' \u00b7 ')[0]
        _vs.append([_yy, img(_p, 520) if _p else '', (fpos(_p, FOC) if _p else '50% 40%'), _cat or KLAB.get(_a.get('k', 'none'), ''), 'k-lu' if _cat else 'k-' + _a.get('k', 'none'), _q])
    _ARC['visits'][_s] = _vs
# Series: shows from the Video Ledger (series_name), most watched first; old place names wait for Festival History's roll-up
_SER_LU = {'Spoken': 'words', 'Imagine': 'words', 'Laugh': 'comedy', 'Seriously?': 'comedy'}   # Dec 5: Family program held (its videos are mislabeled bands; Video Catalog row)
_SER_MUSIC = ['A Concert A Day', 'Live and Breathing', 'Bunny Glade', 'Slab Sessions', 'Pumphouse Sessions', 'Edge Sessions', 'On The Farm Sessions',
              'Luna Sessions', 'Old Growth Sessions', 'Natural Beardy Sessions', 'Curation Series']
_VTH = {}; _VW = {}
for _v in d['videos']:
    _u = _vurl(_v).split('&')[0] if _vurl(_v) else ''
    if _u: _VTH[_u] = _v.get('th') or ''; _VW[_u] = _v.get('v') or 0
_ser = {}
_VST = {_q['vid']: _q['status'] for _q in csv.DictReader(open(ROOT + 'ledger/video_status_live.csv', encoding='utf-8-sig'))} if os.path.exists(ROOT + 'ledger/video_status_live.csv') else {}   # Dec 5 (Zale: be discerning): the live Video Ledger status (primary / good / unchecked / not usable)
_VL = {_q['vid']: _q for _q in csv.DictReader(open(ROOT + 'ledger/video_status_live.csv', encoding='utf-8-sig'))} if os.path.exists(ROOT + 'ledger/video_status_live.csv') else {}
_VSW = {_k: _VL[_q['same_as_vid']]['video_url'] for _k, _q in _VL.items() if _q['status'] == 'good' and _q.get('same_as_vid') in _VL and _VL[_q['same_as_vid']]['status'] == 'primary' and _VL[_q['same_as_vid']]['video_url'] and _VL[_q['same_as_vid']]['video_url'] != _q['video_url']}
_VHF = ROOT + 'stream/vimeo_unlisted_hashes_dec22.csv'   # Dec 22 (Zale 22:14): 288 public Vimeo videos set unlisted; hashes laid over the index
_VHASH = {_q['vimeo_id']: _q['hash'] for _q in csv.DictReader(open(_VHF, encoding='utf-8-sig'))} if os.path.exists(_VHF) else {}
def _vfx(u):
    _m = _re.match(r'https?://(?:www\.)?vimeo\.com/(\d+)/?$', (u or '').strip())
    return 'https://vimeo.com/%s/%s' % (_m.group(1), _VHASH[_m.group(1)]) if _m and _m.group(1) in _VHASH else u
for _k in _VSW: _VSW[_k] = _vfx(_VSW[_k])
_Y2F = ROOT + 'stream/yt_to_vimeo_dec23.csv'
_Y2V = {_q['yt_vid']: _q for _q in csv.DictReader(open(_Y2F, encoding='utf-8-sig'))} if os.path.exists(_Y2F) else {}
_NPF = ROOT + 'stream/not_pickathon_videos_dec23.csv'
_NOTPK = {_q['vid'] for _q in csv.DictReader(open(_NPF, encoding='utf-8-sig'))} if os.path.exists(_NPF) else set()   # Dec 23 (ds-1106): not filmed at Pickathon
_NRF = ROOT + 'stream/not_ready_videos.csv'
if os.path.exists(_NRF): _NOTPK |= {_q['vid'] for _q in csv.DictReader(open(_NRF, encoding='utf-8-sig'))}   # Dec 26 (video_catalog-244): takes nobody has approved, and partial sets
for _r in csv.DictReader(open(ROOT + 'ledger/video_find_index.csv', encoding='utf-8-sig')):
    if _r['vid'] in _NOTPK: continue
    if _r.get('video_url') and _vfx(_r['video_url']) != _r['video_url']: _r['video_url'] = _vfx(_r['video_url']); _r['platform_privacy'] = 'unlisted'
    _q = _Y2V.get(_r['vid'])
    if _q and _r.get('platform') == 'YouTube': _r['video_url'] = _q['vimeo_url']; _r['platform'] = 'Vimeo'; _r['platform_privacy'] = _q['vimeo_privacy']   # Dec 23 (Zale 00:30): same video on Vimeo plays from Vimeo
    if _VST.get(_r['vid']) == 'not usable': continue
    _sw = _VSW.get(_r['vid'])   # Dec 6 (video_catalog-49/-50): a YouTube copy whose same-as twin is the primary (Vimeo) copy plays the twin
    if _sw: _r = dict(_r); _r['_thu'] = _r['video_url']; _r['video_url'] = _sw
    if _r.get('do_not_use') == 'Yes' or _r.get('approved') == 'no' or _r.get('status') == 'not usable' or _r['platform_privacy'] not in ('public', 'unlisted') or not _r['year'].isdigit(): continue
    _sn = _r['series_name']
    if _sn not in _SER_MUSIC and _sn not in _SER_LU: continue
    if _sn == 'A Concert A Day' and (_r.get('video_kind') or _r.get('form') or '') != 'full set': continue
    if _sn != 'A Concert A Day' and (_r.get('video_kind') or _r.get('form') or '') in ('full set', 'interview', 'podcast', 'audio track', ''): continue
    _u = _r['video_url'].split('&')[0]
    _yt = (_re.search(r'[?&]v=([\w-]{11})', _r.get('_thu') or _u) or [None, None])[1]
    _th = ('https://i.ytimg.com/vi/%s/mqdefault.jpg' % _yt) if _yt else _VTH.get(_u, '')
    _sg = _r['song'] if _r['song'] and _r['song'].lower() not in ('unknown',) else ''
    _pl = _r['place_as_named'].strip()
    _pl = {'Live & Breathing (Pumphouse)': 'Pumphouse', 'Woods': 'Woods Stage', 'Treeline': 'Treeline Stage', 'Starlight': 'Starlight Stage', 'Mt. Hood': 'Mt. Hood Stage', 'Mt Hood': 'Mt. Hood Stage', 'Mountain View': 'Mountain View Stage'}.get(_pl, _pl)
    for _sx in (' Sessions', ' Series'): _pl = _pl[:-len(_sx)] if _pl.endswith(_sx) else _pl
    _ser.setdefault(_sn, {}).setdefault(_u, {'pl': _pl, 'ak': (_r['art_id'].split(';')[0].strip(), _r['year'], _r['ply_id']), 'u': _r['video_url'], 'n': _r['subject_name'], 'a': _aslug(_r['subject_name']), 'y': _r['year'], 's': _sg, 't': _th, 'w': _VW.get(_u, 0)})
# Dec 4 (Zale): series cards lead with the act's same-year catalog photo (not a zoomed video frame) and sort biggest act first within a year
_SM = {}; _SP = {}
for _yy, _bill in d['yearBill'].items():
    for _a in _bill: _SM[(_n(_a['n']), _yy)] = _a.get('m') or 0
for _yy, _m in d['yearPhotos'].items():
    for _nn, _v in _m.items():
        if _v.get('i'): _SP[(_n(_nn), _yy)] = _v['i']
for _sn, _uu in _ser.items():
    for _o in _uu.values():
        _k = (_n(_o['n']), _o['y']); _o['m'] = round(_SM.get(_k, 0), 2)
        if _k in _SP:
            try: _o['p'] = 'tools/lineup_2027_r1/' + img(_SP[_k], 480); _o['po'] = fpos(_SP[_k])
            except Exception: pass
# Dec 4 (Zale): where a card names a place, its photo must be from that act, year and place: stage-checked catalog frame, else the video's own still
_SPK = {(_r['art_id'], _r['year'], _r['ply_id']): _r['file'] for _r in csv.DictReader(open(ROOT + 'series_stage_picks.csv', encoding='utf-8'))} if os.path.exists(ROOT + 'series_stage_picks.csv') else {}
for _sn, _uu in _ser.items():
    for _o in _uu.values():
        if _o['ak'] in _SPK: _o['p'] = 'tools/lineup_2027_r1/img/' + _SPK[_o['ak']]; _o['po'] = '50% 40%'
        elif _o.get('t') and _sn not in ('A Concert A Day', 'Most watched'): _o.pop('p', None); _o.pop('po', None)   # Dec 4 (Zale: not the right photos, some low quality): a session series shows its own video's frame, never a festival still of the act
        _o.pop('ak', None)
# Dec 4: catalog picks for series videos whose act-year had no site photo (series_photo_picks.csv: name, year, file, focal, PHO id)
_PK = {(_n(_r['name']), _r['year']): _r for _r in csv.DictReader(open(ROOT + 'series_photo_picks.csv', encoding='utf-8'))} if os.path.exists(ROOT + 'series_photo_picks.csv') else {}
for _sn, _uu in _ser.items():
    for _o in _uu.values():
        _k = (_n(_o['n']), _o['y'])
        if not _o.get('p') and _k in _PK: _o['p'] = _PK[_k]['file']; _o['po'] = _PK[_k]['po']
_VT = json.load(open(ROOT + 'series_vimeo_thumbs.json')) if os.path.exists(ROOT + 'series_vimeo_thumbs.json') else {}   # Vimeo thumbnails pulled in Zale's browser (oEmbed), keyed by clip url
for _sn, _uu in _ser.items():
    for _o in _uu.values():
        if not _o.get('p') and not _o.get('t') and _o['u'] in _VT: _o['t'] = _VT[_o['u']]
_ARC['series'] = []
for _sn in _SER_MUSIC + sorted(_SER_LU):
    _it = [o for o in (_ser.get(_sn) or {}).values() if o.get('n') and o['n'] != 'Unknown' and not _re.fullmatch(r'(?=.*[0-9])[0-9A-Za-z]{12,}', o['n'])]   # Dec 5 panel: hide raw-title and Unknown cards until Video Catalog fixes them
    if not _it: continue
    _it.sort(key=lambda o: (-int(o['y']), -o.get('m', 0), o['n']))
    _ARC['series'].append({'id': 's-' + _re.sub('[^a-z0-9]+', '-', _sn.lower()).strip('-'), 'title': _sn, 'lu': _SER_LU.get(_sn, 'music'), 'items': _it})
_mw = sorted([o for s_ in _ARC['series'] if s_['lu'] == 'music' and s_['title'] != 'A Concert A Day' for o in s_['items'] if o['w']], key=lambda o: -o['w'])[:30]
if _mw: _ARC['series'].insert(0, {'id': 's-most-watched', 'title': 'Most watched', 'lu': 'music', 'items': _mw})
print('archive series:', [(s_['title'], len(s_['items'])) for s_ in _ARC['series']])
json.dump(_ARC.pop('series'), open(REPO + 'lx/arc_series.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# Dec 8 (Zale): the shared player shows the act-year archive blurb (Copy Review's one line per card) under each song; lx/blurbs.json is {act|year: line}, fetched when the player opens
_bl = {}
for _k, _v in _ALINES.items():
    _p = _k.split('|')
    if len(_p) == 3 and _v:
        _bl.setdefault(_p[1] + '|' + _p[2], _v)
json.dump(_bl, open(REPO + 'lx/blurbs.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('player blurbs:', len(_bl))   # Dec 2: loaded only when the Series tab opens
_arc_html = ('<main id="arc" class="screen" hidden><div class="ar-top"><p class="ar-kick">Archive</p><h1 class="ar-h1">Wait, they played here?</h1><p class="ar-lede">Every band that has played Pickathon since 1999, and the sets and sessions we filmed along the way. Look at the bands one at a time, or follow a series back through the years. Pick a summer, a sound or a series, and you’ll find names you know and a few you’ll wish you had caught sooner.</p></div>'
             '<div class="ar-sch" role="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>'
             '<input type="search" placeholder="Search a band" aria-label="Search the Archive for a band" autocomplete="off" aria-controls="ar-res" aria-expanded="false"><div class="ar-res" id="ar-res" hidden></div><p class="ar-sr" role="status" aria-live="polite"></p></div>'
             '<p class="ar-yl">Tap a year to see its whole lineup.</p><div class="ar-yrs" role="group" aria-label="Every Pickathon lineup by year"></div><p class="ar-show" hidden></p>' + '<div class="ar-ctl"><div class="ar-pickrow"><div class="ar-pick">' + pick_html([dict({'id': g['id'], 'label': g['label'], 'kinds': (g.get('tags') or []) if g['id'] == 'music' else [], 'all': 'Every kind'}, **({'one': 'band', 'many': 'bands', 'q2': '2. Which styles of music?'} if g['id'] == 'music' else {})) for g in _ARC['groups']] + [{'id': 'series', 'label': 'Series we filmed', 'kinds': ['Music', 'Comedy', 'Words'], 'all': 'Every series', 'one': 'series', 'many': 'series', 'q2': '2. Which kinds of series?'}]) + '</div></div>' + '<p class="ar-intro">Every band that has played Pickathon, back to 1999. Pick a summer or a sound, then tap a card to hear them.</p></div><div class="ar-home"></div><div class="ar-one"></div>'
             '<style>%s</style><script type="text/plain" data-lxrun>%s</script></main>') % (open(ROOT + 'arc.css').read() + open(ROOT + 'pick.css').read(),
             (open(ROOT + 'pick.js').read() + open(ROOT + 'arc.js').read()).replace('__ARC__', json.dumps(_ARC, ensure_ascii=False).replace('</', '<\\/')))
print('archive: %d Discoveries, %d Legends, %d Deep cuts, %d years, %d searchable names, %d KB' % (len(_ARC['rows']['disc']), len(_ARC['rows']['leg']), len(_ARC['rows']['deep']), len(_ARC['years']), len(_ARC['names']), len(_arc_html) // 1024))
# ---------- STREAMING HOME (design/streaming-home-dec7; Zale approved the mockups Dec 7) ----------
# The #arc screen draws the streaming home (shows, seasons, episodes) instead of the old Archive markup. The old Archive above is still
# built; set STREAM_HOME = False to put it back (one line, nothing else changes).
STREAM_HOME = True
if STREAM_HOME:
    import importlib.util as _ilu
    _sm = _ilu.spec_from_file_location('stream', ROOT + 'stream.py'); _stream = _ilu.module_from_spec(_sm); _sm.loader.exec_module(_stream)
    def _sbig(_s, _yy):
        _p = _VSRC.get((_s, _yy))
        try: return img(_p, 1600, 80).split('/')[-1] if _p else None
        except Exception: return None
    def _simg(_p, _w):   # poster files (site i/, build ext/, posters/ copies of Dropbox photos) as web-size copies in img/
        return img(_p, _w, 78).split('/')[-1]
    # round 11 (Zale 14:16): Watch's artist screen is the Archive's act timeline. The code and its CSS are arc.js / arc.css's own,
    # copied in here (one source): the timeline functions run in a closure over the Watch data's visits (D.tv) and the act picked.
    def _stream_tl_js():
        _a = open(ROOT + 'arc.js').read()
        _c = _a[_a.index('var TL = null, TLL = {}, TLW = false;'):_a.index('var TLR = 0;')]
        assert 'function actView()' in _c and 'function tlDraw()' in _c
        return ('var TLV = (function (A) {\n  if (!A) return null;\n  var ACT = \'\', RING = \'<span class="ring"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg></span>\';\n'
                '  function home() { if (window.__sxTlRedraw) window.__sxTlRedraw(); }\n' + _c +
                '  return { view: function (s) { ACT = s; return actView(); }, draw: function () { if (ACT) tlDraw(); } };\n})(D.tv);\n'
                'window.addEventListener(\'resize\', function () { clearTimeout(window.__sxTlR); window.__sxTlR = setTimeout(function () { if (VIEW === \'artist\' && TLV) TLV.draw(); }, 120); });\n')
    def _stream_tl_css():
        _L = open(ROOT + 'arc.css').read().split('\n')
        _keep = _L[46:67] + _L[177:183] + _L[198:264] + _L[267:276]   # the 4:5 card (.ov), the open act, the timeline, the Dec 4 card tune
        return '\n/* the act timeline, from arc.css (round 11) */\n' + '\n'.join(x.replace('#arc ', '#arc .sx-tlv ') for x in _keep if '.ar-yrs' not in x and '.ar-grid' not in x) + '\n'
    _SD, _SS = _stream.build(_ARC, _CT, big=_sbig, has_page=set(ARTISTS), imgfn=_simg)
    # Dec 21 (Zale 09:15, video_catalog-195): Home's Watch Discoveries list was a frozen 40-row file. It is now written each build
    # from the Discoveries channel itself: one episode per act, biggest today first (the channel's own 'top' order), every act.
    try:
        def _du(u): return 'https://www.youtube.com/watch?v=' + u[1:] if u[:1] == 'Y' else ('https://vimeo.com/' + u[1:] if u[:1] == 'V' else u)
        def _di(im):
            if not im: return ''
            if im[:2] == 'y:': return 'https://i.ytimg.com/vi/' + im[2:] + ('.jpg' if '/' in im else '/maxres2.jpg')
            return im if '/' in im else 'tools/lineup_2027_r1/img/' + im
        _dc = next(c for c in _SD['ch'] if c['id'] == 'disc'); _DL = []
        for _i in _dc['top']:
            _e = _SD['e'][_i]; _a = _e[1] or (_SD['ar'][_e[8]][0] if _e[8] is not None and _e[8] >= 0 else '')
            _vn = _SD['sh'][_e[7]]['t'] if _e[7] is not None and _e[7] < len(_SD['sh']) else ''
            _DL.append({'u': _du(_e[0]), 'c': ' · '.join(x for x in (_a, _e[2], 'Pickathon ' + str(_e[3])) if x), 'k': None, 'a': _a, 's': _e[2] or '',
                        'y': _e[3], 'th': _di(_e[5]), 'po': _e[6] or '', 'ep': 0, 'vn': '' if _vn == '_' else _vn, 'si': '', 'vid': ''})
        json.dump(_DL, open(os.path.abspath(ROOT + '../../../lx/discoveries_list.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print('discoveries_list.json: %d acts' % len(_DL))
        # Dec 21 (Zale 17:14): Home's band IS the Discoveries series, so a Home tap opens there, not in the song's own series
        json.dump({'t': _dc['t'], 'sub': _dc.get('sub', ''), 'im': _di(_dc.get('im', '')), 'po': _dc.get('po', ''), 'n': len(_DL)},
                  open(os.path.abspath(ROOT + '../../../lx/discoveries_series.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    except Exception as _x: print('discoveries_list.json not written:', _x)
    _sj = json.dumps(_SD, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    # Dec 10 (Zale): the artist player and the "More from <series>" swap read one compact file: every Watch episode with its show and artist,
    # the shows' lines and season texts, the A Concert A Day full sets, and each act-year's story opening (the year text on the season card).
    _SERM = {'Slab Sessions': 'slab', 'Edge Sessions': 'edge', 'Pumphouse Sessions': 'pumphouse', 'On The Farm Sessions': 'on_the_farm', 'Seriously?': 'seriously', 'Spoken': 'spoken',
             'Old Growth Sessions': 'logging_road', 'My Pickathon': 'my_pickathon', 'Woods Stage': 'woods_stage', 'Mt Hood Stage': 'mountain_stage', 'Lucky Barn': 'lucky_barn',
             'Galaxy Barn': 'galaxy_barn', 'Treeline Stage': 'treeline_stage', 'Starlight Stage': 'starlight_stage',
             'Bunny Glade': 'bunny_glade', 'Luna Sessions': 'luna', 'Curation Series': 'curation', 'Laugh': 'laugh', 'Imagine': 'imagine', 'Paddock': 'paddock', 'Cherry Hill': 'cherry_hill', 'Grove': 'grove', 'Windmill': 'windmill'}   # Dec 19 (ds-590): vector marks
    def _serico(k_):   # gold vector mark (no black box) when Artwork has one, else the old PNG
        g_ = 'tools/lineup_2027_r1/img/series_svg/gold/%s.svg' % k_
        return g_ if os.path.exists(REPO + g_) else 'tools/lineup_2027_r1/img/series/%s-icon.png' % k_
    _war, _wmap = [], {}
    def _wa(i):
        if i is None or i < 0 or i >= len(_SD['ar']): return -1
        if i not in _wmap: _wmap[i] = len(_war); _war.append([_SD['ar'][i][0], _SD['ar'][i][1]])
        return _wmap[i]
    _EN = _SD.get('en') or []
    _we = [[e_[0], e_[2], e_[3], e_[7], _wa(e_[8]) if isinstance(e_[8], int) else -1, e_[5], e_[6], (e_[9] if len(e_) > 9 and e_[9] != '_' else (_SD.get('arch') or {}).get(e_[0], ''))] for e_ in _SD['e']]
    for _k_, _r_ in enumerate(_we): _r_.append(_EN[_k_] if _k_ < len(_EN) else 0)   # Dec 18: episode number (ds-540)
    _drop = set(k_ for k_, r_ in enumerate(_we) if r_[4] >= 0 and _war[r_[4]][0] == 'Robbie Parker' and _SD['sh'][r_[3]]['t'] == 'Woods Stage')   # Dec 19 audit: Robbie Parker is a literary reading (LCT-D008), not a Woods Stage music episode
    for k_, r_ in enumerate(_we):
        if r_[1] in ('Fest',): r_[1] = ''   # Dec 19 audit: 'Fest' is a title fragment of 'Fest - On The Farm', not a song
    _we = [r_ for k_, r_ in enumerate(_we) if k_ not in _drop]
    print('watch audit: dropped %d non-music episodes' % len(_drop))
    _we.sort(key=lambda r_: (r_[3], r_[2], r_[-1] or 9999))   # one season order (stable: show, year, n)
    _wf = []
    _anm = {}
    for i_, a_ in enumerate(_SD['ar']): _anm.setdefault(a_[0], i_)
    for f_ in (_SD.get('fulls') or _SD.get('acad') or []):   # Dec 11: every usable full set (fulls), A Concert A Day as before when absent
        if f_[1] in _anm: _wf.append([f_[0], _wa(_anm[f_[1]]), f_[2], f_[3], f_[4]] + ([f_[5]] if len(f_) > 5 else []))
    _wsh = [{'t': s_['t'], 'si': _serico(_SERM[s_['t']]) if s_['t'] in _SERM else '', 'ln': s_.get('ln', ''), 'sea': s_.get('sea') or {}} for s_ in _SD['sh']]
    # Dec 22 (design_studio-1048): Copy's approved series stories (series_story_dec21_draft1.csv, copied to stream/series_story_live.csv)
    # ride on each show as st; the player shows them under Read more. Matched on the series name, then minus " Sessions" / " Stage".
    try:
        _SST = {}
        for r_ in csv.DictReader(open(ROOT + 'stream/series_story_live.csv', encoding='utf-8-sig')):
            if r_.get('series_story') and not r_.get('season'): _SST[r_['series_key'].strip().lower()] = r_['series_story'].strip()
        def _sst(t):
            k = t.lower()
            return _SST.get(k) or _SST.get(k.replace(' sessions', '')) or _SST.get(k.replace(' stage', '')) or _SST.get(k + ' sessions') or _SST.get(k + ' stage') or ''
        _nst = 0
        for s_ in _wsh:
            st_ = _sst(s_['t'])
            if st_: s_['st'] = st_; _nst += 1
        print('series stories joined: %d of %d (%s)' % (_nst, len(_SST), ', '.join(sorted(k for k in _SST if not any(_sst(x['t']) == _SST[k] for x in _wsh)))))
    except Exception as _x: print('series stories not joined:', _x)
    _wyt = {}
    for (_ks_, _y_), _r_ in _STORIES.items():
        _t_ = (_r_.get('story') or '').strip()
        if _t_: _wyt['%s|%s' % (_ks_, _y_)] = _re.split(r'(?<=[.!?])\s', _t_, 1)[0][:260]
    _wcov = {r_[0]: r_[1] for r_ in _SD.get('yrs', [])}
    json.dump({'sh': _wsh, 'ar': _war, 'e': _we, 'f': _wf, 'yt': _wyt, 'cov': _wcov, 'line': {a_[1]: a_[2] for a_ in _SD['ar'] if a_[2]}},
              open(REPO + 'lx/watch_eps.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('watch_eps.json: %d episodes, %d artists, %d full sets' % (len(_we), len(_war), len(_wf)))

    # Dec 10 (Zale, picked "new one-page-per-artist"): each act with Watch video gets ONE page: the photo up top (the existing hero), the liner-notes
    # line with a card per Pickathon summer, one tile per set or session (the full set inside its year), follow, "If you like", and the 2027 closing line.
    def wiurl_py(im):
        if not im: return ''
        if im[:2] == 'y:': return 'https://i.ytimg.com/vi/' + im[2:] + ('.jpg' if '/' in im[2:] else '/maxres2.jpg')
        return im if '/' in im else 'tools/lineup_2027_r1/img/' + im
    _MON_ = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    _TIER_ = ['Clubs', 'Halls', 'Theaters', 'Amphitheaters', 'Arenas']
    _TIW_ = [2.5, 4.5, 7, 10, 14]
    def _km_(k):
        m_ = _re.match(r'^(\d{4})(?:-(\d{2}))?', k or '')
        return (int(m_.group(1)) * 12 + (int(m_.group(2)) - 1 if m_.group(2) else 6)) if m_ else 0
    def _dfmt_(dt):
        m_ = _re.match(r'^(\d{4})(?:-(\d{2}))?', dt or '')
        return ((_MON_[int(m_.group(2)) - 1] + ' ') if m_ and m_.group(2) else '') + (m_.group(1) if m_ else '')
    _AWARD_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 2.8l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.2 6.6 19.3l1.2-6L3.3 9.1l6.1-.7z" fill="currentColor"/></svg>'

    _AP2_STORY, _AP2_ORD, _AP2_FSV, _AP2_AUDIT = {}, {}, {}, []
    _GEN2 = {'stage', 'barn', 'the', 'session', 'sessions', 'pickathon', 'at', 'on', 'of'}
    def _w2(s): return {w for w in _re.findall(r'[a-z]+', (s or '').lower()) if w not in _GEN2}
    _SESS = _re.compile(r'Session|KEXP|Series|Live and Breathing|Curation|Seriously|My Pickathon|Imagine', _re.I)
    def _ap2_story(old):
        """the artist's story as Copy Review wrote it, split where it reaches Pickathon (the old one-year page's rail): paragraphs before and after"""
        i_ = old.find('<div class="tl-rail">')
        if i_ < 0: return None
        j_ = old.find('<aside', i_); j_ = j_ if j_ > 0 else old.find('</section>', i_)
        seg = old[i_:j_]; k_ = seg.find('<div class="tl-pk"')
        my = _re.search(r'<p class="tl-y">Pickathon (\d{4})</p>', seg)
        bp = lambda t_: [p_ for p_ in _re.findall(r'<p class="body"[^>]*>(.*?)</p>', t_, _re.S) if p_.strip()]
        return {'y': my.group(1) if my else '', 'pre': bp(seg[:k_]) if k_ >= 0 else [], 'post': bp(seg[k_:]) if k_ >= 0 else bp(seg)}
    _PAL = {'mountain view': 'Mt Hood Stage', 'fir meadows': 'Mt Hood Stage', 'mountain stage': 'Mt Hood Stage', 'mt. view': 'Mt Hood Stage', 'mt view': 'Mt Hood Stage', 'mt hood stage': 'Mountain View Fir Meadows',
            'cabaret': 'Starlight Stage', 'workshop barn': 'Lucky Barn', 'lucky barn': 'Workshop Barn', 'treeline': 'Treeline Stage'}
    def _place_icon(place):
        _pl = place.lower().strip(); _pl2 = _re.sub(r'\s+stage$', '', _pl)
        place = place + ' ' + (_PAL.get(_pl) or _PAL.get(_pl2) or next((v_ for k_, v_ in _PAL.items() if k_ in _pl), ''))
        w = _w2(place)
        if not w: return ''
        for s_ in _wsh:
            if s_['si'] and not _SESS.search(s_['t']) and (_w2(s_['t']) & w): return s_['si']
        for s_ in _wsh:   # a place that is also a session's home (the Edge, the Pumphouse) wears that session's icon
            if s_['si'] and (_w2(s_['t']) & w): return s_['si']
        return ''
    def _place_name(place):
        w = _w2(place)
        for s_ in _wsh:
            if not _SESS.search(s_['t']) and w and _w2(s_['t']) == w: return s_['t']
        return place
    _SS_CACHE = {}
    def _same_shot(p1, p2):
        """Dec 18: True when two local images show the same shot (ORB feature match), however each is cropped."""
        k_ = (p1, p2) if p1 < p2 else (p2, p1)
        if k_ in _SS_CACHE: return _SS_CACHE[k_]
        r_ = False
        try:
            import cv2
            fs_ = []
            for p_ in (p1, p2):
                if p_ not in _SS_CACHE:
                    im_ = cv2.imread((REPO + 'tools/lineup_2027_r1/' + p_) if p_.startswith('img/') else (REPO + p_), 0)
                    if im_ is None: raise ValueError(p_)
                    sc_ = 480.0 / max(im_.shape)
                    if sc_ < 1: im_ = cv2.resize(im_, None, fx=sc_, fy=sc_)
                    _SS_CACHE[p_] = cv2.ORB_create(500).detectAndCompute(im_, None)[1]
                fs_.append(_SS_CACHE[p_])
            if fs_[0] is not None and fs_[1] is not None:
                r_ = sum(1 for m_ in cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(fs_[0], fs_[1]) if m_.distance < 40) >= 45
        except Exception as e_: print("same_shot err", p1, p2, e_); r_ = False
        _SS_CACHE[k_] = r_
        return r_
    def _ap2_sets(name, slug, y_, yev, yfs, hero_pic):
        """Dec 10 (Zale): one tile per set or session, never per video. The tile is where and when they played: the stage icon right above the
        stage name and the day and time. A set with video plays from its first song; its songs play first and a full set rides inside the tile
        of the set it was (last real stage set of that year), played at the back of that year's queue."""
        st = _STORIES.get((_slug(name), y_))
        if not st and (_salt(_slug(name)), y_) in _STORIES_ALT: st = _STORIES_ALT[(_salt(_slug(name)), y_)][1]
        sets = []
        def _hm(t):
            m_ = _re.match(r'^(\d{1,2}):(\d{2})', t or '')
            if not m_: return ''
            h_, mi = int(m_.group(1)), m_.group(2)
            if h_ == 0 and mi == '00': return 'midnight'
            if h_ == 12 and mi == '00': return 'noon'
            return '%d%s %s%s' % (h_ % 12 or 12, '' if mi == '00' else ':' + mi, 'am' if h_ < 12 else 'pm', ', late' if h_ < 6 else '')   # after midnight belongs to the night before
        _nmk = _re.sub(r'^the ', '', name.lower()).strip()
        _rows = [r_ for r_ in _SCHED.get(y_, []) if r_.get('Act / event') and (
            r_['Act / event'].strip().lower() in (name.lower(), _nmk) or _re.search(r'(?<![a-z])' + _re.escape(_nmk) + r'(?![a-z])', r_['Act / event'].lower()))]
        for r_ in sorted(_rows, key=lambda r_: ((r_.get('Date') or ''), (r_.get('Start') or '').zfill(5))):
            pl = (r_.get('Stage') or '').strip(); tm = _hm(r_.get('Start'))
            sets.append({'n': _place_name(pl), 'p': pl, 'when': ('%s %s' % (r_.get('Festival day') or '', tm)).strip(), 'ic': _place_icon(pl), 'v': [], 'fs': []})
        for s0 in ([] if sets else [x.strip() for x in ((st or {}).get('sets') or '').split('·') if x.strip()]):
            m = _re.match(r'^(\w{3})\w*\s+\w{3}\s+\d+,\s*([^,]+?)(?:,\s*(.+))?$', s0)
            if not m: continue
            dd, tm, pl = m.groups(); pl = (pl or '').strip()
            late = bool(_re.match(r'late night', tm)); tm = _re.sub(r'late night \((.+)\)', r'\1', tm).strip()
            sets.append({'n': _place_name(pl), 'p': pl, 'when': '%s %s%s' % (dd, tm, ', late' if late else ''), 'ic': _place_icon(pl), 'v': [], 'fs': []})
        extra = []
        for e_ in yev:
            sh = _wsh[e_[3]]['t'] if 0 <= e_[3] < len(_wsh) else ''
            sh = (e_[7] or '') if sh == '_' else sh   # Dec 23: a session song kept for the archive only still rides as its session
            if sh and _SESS.search(sh):
                # a session filmed at a place they also had a scheduled set (the Slab, the Edge) rides on that set's tile
                hs = next((x for x in sets if x['p'] and (_w2(x['p']) & _w2(sh))), None)
                if hs:
                    hs['v'].append(e_)
                    if not hs['ic']: hs['ic'] = _wsh[e_[3]]['si']
                    continue
                g = next((x for x in extra if x['n'] == sh), None)
                if not g: g = {'n': sh, 'p': sh, 'when': '', 'ic': _wsh[e_[3]]['si'], 'v': [], 'fs': [], 'sess': True}; extra.append(g)
                g['v'].append(e_); continue
            w = _w2(sh) | _w2(e_[7]) | _w2(_PAL.get((sh or '').lower(), ''))   # the show's name and that year's own name for the place (Workshop Barn = Lucky Barn 2013)
            g = next((x for x in sets if w and ((_w2(x['p']) | _w2(_PAL.get(x['p'].lower(), ''))) & w)), None)
            if g and not g['ic'] and sh: g['ic'] = _wsh[e_[3]]['si']
            if not g:
                nm_ = sh or e_[7] or ('Pickathon %s' % y_)
                g = next((x for x in extra if x['n'] == nm_), None)
                if not g: g = {'n': nm_, 'p': nm_, 'when': '', 'ic': _wsh[e_[3]]['si'] if sh else _place_icon(nm_), 'v': [], 'fs': []}; extra.append(g)
            g['v'].append(e_)
        # a scheduled set with no stage in the schedule takes the stage of the videos that match no set (Tyler 2019 Fri: Mt Hood per Creeker)
        for x in [x for x in sets if not x['p']]:
            g = next((g for g in extra if not g.get('sess')), None)
            if g: x.update({'n': g['n'], 'p': g['p'], 'ic': g['ic']}); x['v'] += g['v']; extra.remove(g)
        for x in sets:
            if not x['p']: x['n'] = 'Pickathon %s' % y_
        allg = sets + [x for x in extra if not x.get('sess')] + [x for x in extra if x.get('sess')]
        for f_ in yfs:
            # Dec 11 (Zale): a full set filmed at a known place rides inside that set's tile (Shakey Graves 2013 Starlight); else the last set
            pw_ = _w2(f_[5]) | _w2(_PAL.get(f_[5].lower(), '')) if len(f_) > 5 and f_[5] else set()
            host = next((x for x in sets if pw_ and x['p'] and ((_w2(x['p']) | _w2(_PAL.get(x['p'].lower(), ''))) & pw_)), None)
            if host is None:
                real = [x for x in sets if x['p']] or [x for x in allg if not x.get('sess')]
                host = real[-1] if real else (allg[-1] if allg else None)
            if host is None:
                host = {'n': 'Pickathon %s' % y_, 'p': '', 'when': 'Full set', 'ic': '', 'v': [], 'fs': []}; allg.append(host)
            host['fs'].append(f_)
            _AP2_FSV[f_[0]] = [host['n'], host['ic']]
        # the year's play order: sets in order, sessions after, full sets last
        _AP2_ORD['%s|%s' % (slug, y_)] = [e_[0] for g in allg for e_ in g['v']] + [f_[0] for g in allg for f_ in g['fs']]
        # photos: that set's own photo, a frame of its own video, another photo of them that summer, another summer, their portrait, else a type tile
        used = set()
        _vf_ = {wiurl_py(e_[5]) for g_ in allg for e_ in g_['v'] if e_[5]} | {wiurl_py(f_[3]) for g_ in allg for f_ in g_['fs'] if f_[3]}
        _vk_ = {_re.sub(r'\.[a-z0-9]+$', '', _re.sub(r'^.*/', '', u_)).replace('_520', '') for u_ in _vf_ if u_}
        # every photo of them already in our archives: the hand-picked reel frames, each year's lineup photo (yearPhotos, with its stage)
        # and the artist page gallery; same summer first, other summers after
        pool = {}
        for (k_, yy), v_ in _RFRAMES.items():
            if k_ == _slug(name): pool.setdefault(yy, []).extend(v_)
        for yy, m_ in d['yearPhotos'].items():
            p_ = m_.get(name) or m_.get(_NAMES.get(slug, ''))
            if p_ and p_.get('i'): pool.setdefault(yy, []).append((p_['i'], fpos(p_['i']), p_.get('s', ''), ''))
        _apx = d['actPages'].get(slug) or {}
        for g_ in (_apx.get('gal') or []):
            mm = _re.match(r'^(\d{4})(?: \u00b7 (.+))?$', g_.get('st') or '') or _re.search(r'/y(\d{2})', g_.get('i') or '')
            if not mm: continue
            yy = mm.group(1) if len(mm.group(1)) == 4 else '20' + mm.group(1)
            pool.setdefault(yy, []).append((g_['i'], g_.get('pos', '50% 40%'), (mm.group(2) if mm.re.pattern.startswith('^') else '') or '', ''))
        fr_y = [f_ for f_ in pool.get(y_, []) if os.path.exists(_src(f_[0]))]
        fr_any = [f_ for yy in sorted(pool, key=lambda yy: abs(int(yy) - int(y_))) if yy != y_ for f_ in pool[yy] if os.path.exists(_src(f_[0]))]
        def pic(g):
            c_ = []
            _art = _LKA.get(_nk(name))
            for _rk, _ph, _pl in sorted(_AP.get((_art, y_), [])):
                if _rk == 1 and (not g['p'] or not _pl or (_w2(_pl) & _w2(g['p']))) :
                    _pu = _tph(_ph, 520); c_.append((_pu, _crop(_ph, 'tall'), 'catalog pick')); _PHO_OF[id(g)] = (_ph, _pu)
                    break
            sp = _SETPH.get('%s|%s|%s' % (_slug(name), y_, g['p'].lower())) if g['p'] else None
            if sp and os.path.exists(ROOT + sp): c_.append((img(sp, 520), '50% 35%', 'set photo'))
            pc = _PCSET.get((_pcn(name), y_, _pcn(g['n']))) or _PCSET.get((_pcn(name), y_, _pcn(g['p'])))
            if pc and pc[1] == 'set': c_.append((img(pc[0], 520), '50% 35%', 'set photo'))
            c_ += [(wiurl_py(e_[5]), e_[6] or '50% 40%', 'frame of its video') for e_ in g['v'] if e_[5]]
            c_ += [(wiurl_py(f_[3]), f_[4] or '50% 40%', 'frame of its full set') for f_ in g['fs'] if f_[3]]   # Zale Dec 10: a frame from the set's video, full sets included, beats any photo
            c_ += [(img(f_[0], 520), f_[1], 'same summer, same stage') for f_ in fr_y if f_[2] and g['p'] and (_w2(f_[2]) & _w2(g['p'])) and os.path.exists(_src(f_[0]))]
            # Dec 10 (Zale: the Edge tile showed a Woods photo): a photo tagged to another stage never stands in for this one; only untagged ones may
            c_ += [(img(f_[0], 520), f_[1], 'same summer, untagged') for f_ in fr_y if not f_[2] and os.path.exists(_src(f_[0]))]
            # Zale Dec 10: never a photo from another summer; a non-set photo of them from that same summer (a portrait) is fine
            # Zale Dec 10 (late): backup from the Video Ledger: a spare frame of another song, session or full set from the same summer (unused by its own tile)
            # Dec 11 08:37 (Zale: portraits only): no frame from another set's video; a tile with no picture of its own set shows a portrait or non-set photo of them from that summer, else a type tile
            # Zale Dec 10 (late): other-set stage photos are not used; those tiles stay type tiles
            # Dec 11 17:04 (photo_catalog-204): kind=other now means a NON-stage photo of the act that summer (portrait, backstage, the farm), so it is used
            if pc and pc[1] != 'set': c_.append((img(pc[0], 520), '50% 30%', 'same summer, portrait or non-stage photo'))
            _pay = _PCAY.get((_pcn(name), y_))
            if _pay: c_.append((img(_pay, 520), '50% 30%', 'same summer, act-year portrait'))
            # never blank (Zale Dec 10): their portrait from Lineup, then the page's own photo, then any photo of them
            for k_ in ((slug, 'the' + slug, _re.sub('^the', '', slug), _slug(name)) if y_ == '2026' else ()):   # the Lineup portraits are 2026 promo photos
                pt = 'ext/portraits/%s.jpg' % k_
                if os.path.exists(ROOT + pt): c_.append((img(pt, 520), '50% 30%', 'Lineup portrait')); break
            # Dec 10 strategy (Zale): never a same-summer photo from another stage, never the same photo twice on a card; when nothing is left the
            # tile is the designed type tile in the year's colors (stage icon, name, time), as for the Avett Brothers' 2006 sets
            for u_, po, sr in c_:
                # Dec 10 review (tester): a photo that is also a video frame on this card never stands in as a second picture
                k_ = _re.sub(r'\.[a-z0-9]+$', '', _re.sub(r'^.*/', '', u_ or '')).replace('_520', '')
                if u_ and k_ not in used and not (k_ in _vk_ and not sr.startswith(('frame', 'spare'))): used.add(k_); return u_, po, sr
            return None, None, 'type tile'
        out = ''
        pics = {}
        _shots = []
        for g in sorted(allg, key=lambda g: 0 if (g['v'] or any(f_[2] and g['p'] and (_w2(f_[2]) & _w2(g['p'])) for f_ in fr_y)) else 1):
            pics[id(g)] = pic(g)   # tiles with their own photo or video pick first, so a borrowed photo never takes another set's own
            # Dec 18 (Zale 12:16, Billy Strings 2015): a video frame and a photo of the same moment are different files, so the file-name check
            # let both through. Compare the pictures themselves (feature match); the later tile falls to the type tile.
            _u0 = pics[id(g)][0]
            if _u0 and not _u0.startswith('http'):
                if any(_same_shot(_u0, q_) for q_ in _shots): pics[id(g)] = (None, None, 'type tile')
                else: _shots.append(_u0)
        for g in allg:
            nv = len(g['v']) + len(g['fs'])
            first = (g['v'][0][0] if g['v'] else (g['fs'][0][0] if g['fs'] else ''))
            u_, po, sr = pics[id(g)]
            _oth = ''
            if sr == 'type tile':   # Dec 11 (Zale asked how many holes other-stage photos would fill): count, never shown
                _pc2 = _PCSET.get((_pcn(name), y_, _pcn(g['n']))) or (_PCSET.get((_pcn(name), y_, _pcn(g['p']))) if g['p'] else None)
                _oth = 'catalog pick' if _pc2 else ('page photo' if any(f_[2] for f_ in fr_y) else '')
            _AP2_AUDIT.append([name, slug, y_, g['n'], g['when'], 'yes' if g in sets else 'no', len(g['v']), len(g['fs']), sr, _oth])
            ic = ('<i class="ap2-ser" style="--m:url(%s)"></i>' % g['ic']) if g['ic'] else '<i class="ap2-ser none"></i>'
            sub = g['when'] or (E(g['v'][0][1]) if g.get('sess') and g['v'] and g['v'][0][1] else '')
            em = '<em>%s%s</em>' % (sub, ('<span class="ap2-vc">%s%d video%s</span>' % (' &middot; ' if sub else '', nv, '' if nv == 1 else 's')) if nv else '')
            tx = '<span class="ap2-tx">%s<b>%s</b>%s</span>' % (ic, E('Set' if _re.match(r'^Pickathon \d{4}$', g['n']) else g['n']), em)
            th = ('<span class="ap2-th"><img loading="lazy" src="%s" alt="" style="object-position:%s" onerror="this.onerror=null;this.src=this.src.replace(\'maxres2\',\'hqdefault\')"></span>' % (u_, po)) if u_ else ''
            cls = 'ap2-t' + (' hv' if nv else '') + ('' if u_ else ' ty')
            if not u_: th = ('<span class="ap2-tya" style="--m:url(%s)" aria-hidden="true"></span>' % g['ic']) if g['ic'] else '<span class="ap2-tya yic" aria-hidden="true"></span>'   # Dec 11 review: a type tile wears its stage mark large (else the year's icon), so it never reads as an empty slot
            # Dec 19 (ds-590): the tile's own data, so the player reads fields, not page text
            _song = (g['v'][0][1] if g['v'] and len(g['v'][0]) > 1 and g['v'][0][1] else '')
            _df = ' data-yr="%s" data-ser="%s" data-ser-name="%s" data-song="%s" data-vid="%s"' % (y_, E(_slug(g['n'])), E(g['n']), E(_song), E(first))
            if _PHO_OF.get(id(g)) and _PHO_OF[id(g)][1] == u_: _df += ' data-pho="%s"' % _PHO_OF[id(g)][0]   # Dec 19 (ds-567): the PHO id of the tile photo
            if nv:
                out += '<button class="%s" type="button" data-aplay="%s" data-ay="%s" data-u="%s" data-sn="%s"%s aria-label="Play %s, %s">%s<i class="ap2-p" aria-hidden="true"></i>%s</button>' % (
                    cls, slug, y_, E(first), E(g['n']), _df, E(g['n']), E(g['when'] or 'Pickathon %s' % y_), th, tx)
            else:
                out += '<div class="%s"%s>%s%s</div>' % (cls, _df, th, tx)
        return out
    # Dec 13: the marks and dates of the liner line (the Dec 3 icon set, cream; gold only for a win)
    _MK_SVG = {
      'rec': '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="10" cy="10" r="2.1" fill="currentColor"/></svg>',
      'win': '<svg viewBox="0 0 20 20"><circle cx="10" cy="8" r="4.8" fill="currentColor"/><path d="M7.2 11.6 5.6 18l4.4-2.2 4.4 2.2-1.6-6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
      'nom': '<svg viewBox="0 0 20 20"><circle cx="10" cy="8" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.2 11.6 5.6 18l4.4-2.2 4.4 2.2-1.6-6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
      'rank': '<svg viewBox="0 0 20 20"><path d="M4 16V12M10 16V8M16 16V4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
      'tv': '<svg viewBox="0 0 20 20"><rect x="2.8" y="4" width="14.4" height="9.6" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M7 17h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
      'pin': '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="3" fill="currentColor"/></svg>'}
    def _mk_kind(p_):
        k_, t_ = (p_[4] if len(p_) > 4 else '') or '', p_[2] or ''
        if k_ == 'award_won' or _re.search(r'^Won\b|\bwon (the )?(best|album|song|artist|emerging|a grammy)', t_, _re.I): return 'win'
        if k_ == 'award_nom' or _re.search(r'^Nominated\b|\bnominat|was up for', t_, _re.I): return 'nom'
        if k_ in ('chart', 'list') or _re.search(r'billboard|\bno\. ?\d|#\d|riaa|\bgold\b|platinum|year-end|best albums|top \d+ albums', t_, _re.I): return 'rank'
        if k_ == 'tv' or _re.search(r'tiny desk|tonight show|late night|late show|colbert|fallon|conan|kimmel|saturday night live|jools', t_, _re.I): return 'tv'
        if k_ in ('album', 'record', 'origin') or _re.search(r'^Released |self-released|\balbum\b', t_, _re.I): return 'rec'
        return 'pin'
    def _dfmt_md(d_):
        m_ = _re.match(r'^(\d{4})(?:-(\d{2}))?', d_ or '')
        if not m_: return E(d_ or '')
        mo_ = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][int(m_.group(2)) - 1] if m_.group(2) else ''
        return ('<small>%s</small>' % mo_ if mo_ else '') + '<b>%s</b>' % m_.group(1)
    def _ap2_tl(name, slug, yrs, ycards):
        """Dec 10 (Zale: liner notes on one line): gray before the first Pickathon, green after; thicker at each room step (diamonds at clubs, halls, theaters,
        amphitheaters, arenas); each summer a card on the line; one award mark; every other moment a plain dated line. No class words."""
        key = _nk(name); P = list(_ATL.get(key) or _ATL.get(slug) or []); L = _ALN.get(key) or _ALN.get(slug) or []
        C = _shc(name, slug)
        if C:   # Copy's beats are the whole timeline: no room steps, no trimming, the story lives above
            try: _bt = json.loads(C.get('beats') or '[]')
            except Exception: _bt = []
            _MO = {m: '%02d' % (i + 1) for i, m in enumerate(['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'])}
            def _bk(d0):
                m0 = _re.match(r'(?:([A-Za-z]{3})[a-z]*\.? )?(\d{4})', d0 or '')
                if not m0: return '0000-00'
                return m0.group(2) + '-' + (_MO.get((m0.group(1) or '').lower()[:3], '06') if m0.group(1) else '06')
            P = [(b[0], _bk(b[0]), b[1], 1, '') for b in _bt if len(b) >= 2 and b[1]]
            # Dec 16 (Zale, spine-led shelf): the timeline is the page, so Copy's Before and After are beats on the line too, and the
            # room steps (Artist Classification's words, never numbers) come back
            for _d, _t in ((C.get('before_date'), C.get('before')), (C.get('after_date'), C.get('after'))):
                _d, _t = (_d or '').strip(), (_t or '').strip()
                # Dec 20 (ds-806): the same fact twice (Hudson Freeman: 'Mom + Pop Music signed him in March 2026' as a beat and as the After)
                # is one beat: same month and two shared proper words means it is already on the line
                _cw = lambda x_: set(w_ for w_ in _re.findall(r"[A-Z][\w'&]+", x_ or '')[1:] if len(w_) > 1) | set(w_ for w_ in _re.findall(r"[A-Z][\w'&]+", (x_ or '').split(' ', 1)[0]) if len(w_) > 1)
                if _t and any(q_[1] == _bk(_d) and len(_cw(_t) & _cw(q_[2])) >= 2 for q_ in P): continue
                if _t and 'HOLD' not in _t.upper() and not any(_t == q_[2] for q_ in P): P.append((_d, _bk(_d), _t, 1, ''))
        vk = [y_ + '-08' for y_ in yrs]; first = _km_(vk[0])
        seg = {}
        for p_ in P:
            i_ = 0
            while i_ < len(vk) and p_[1] >= vk[i_]: i_ += 1
            seg.setdefault(i_, []).append(p_)
        keep = []
        for i_, ps_ in seg.items():
            cap = 3 if (i_ == 0 or i_ == len(vk)) else 2
            if C: cap = 99
            ps2 = sorted(enumerate(ps_), key=lambda t_: ((t_[1][3] or 3), t_[0]))[:cap]
            keep += [t_[1] for t_ in ps2]
        won = [p_ for p_ in P if p_[4] == 'award_won']
        aw = min(won, key=lambda p_: (p_[3] or 3, p_[1])) if won else None
        if aw is not None and aw not in keep: keep.append(aw)
        ev = [(_km_(y_ + '-08'), 0, ('v', y_)) for y_ in yrs]
        ev += [(_km_(p_[1]), 3, ('m', p_)) for p_ in keep]
        pt = -1
        for w_ in L:
            t_ = -1 if w_[3] is None else w_[3]
            if t_ > pt and t_ >= 0 and any((w2_[3] if w2_[3] is not None else -1) >= t_ for w2_ in L[L.index(w_) + 1:]): ev.append((_km_(w_[0]), 2, ('d', t_)))   # Dec 22 (AC-436): a step only when a later window holds that room again
            if t_ > pt: pt = t_
        ev.sort(key=lambda e_: (e_[0], e_[1]))
        def tier_at(t):
            s_ = None
            for w_ in L:
                if _km_(w_[0]) <= t: s_ = w_
                else: break
            return _TIW_[s_[3]] if s_ and s_[3] is not None and s_[3] >= 0 else 2
        S = {} if C else (_AP2_STORY.get(slug) or {})
        my = S.get('y') if S.get('y') in yrs else yrs[0]
        bodyli = lambda p_, k_: '<li class="ap2-b" style="--w:%s;--lc:%s"><p>%s</p></li>' % (tier_at(k_), '#6b655e' if k_ < first else '#4f8a4a', p_)
        out = ''.join(bodyli(p_, first - 1) for p_ in (S.get('pre') or []))
        for k_, _o, (kd, v_) in ev:
            lc = '#6b655e' if k_ < first else '#4f8a4a'
            st = '--w:%s;--lc:%s' % (tier_at(k_), lc)
            if kd == 'v' and v_ == my:
                out += ycards[v_].replace('<li class="ap2-s" style="', '<li class="ap2-s" data-sy="%s" style="%s;' % (v_, st), 1)
                out += ''.join(bodyli(p_, k_ + 1) for p_ in (S.get('post') or []))
                continue
            if kd == 'v': out += ycards[v_].replace('<li class="ap2-s" ', '<li class="ap2-s" data-sy="%s" style="%s;' % (v_, st), 1).replace(';--yp', ';--yp', 1) if False else ycards[v_].replace('<li class="ap2-s" style="', '<li class="ap2-s" data-sy="%s" style="%s;' % (v_, st), 1)
            elif kd == 'd': out += '<li class="ap2-d rs" style="%s"><i class="ap2-dm" aria-hidden="true"></i><span>%s</span></li>' % (st, _TIER_[v_])   # Dec 20 (ds-806, shelf spec): a 12px dot on the line and a label, no icon pill
            else:
                # Dec 13 (Zale, Dec 3 rules): every moment has its mark on the line; awards, lists, charts, national TV and records read large, the rest quiet
                kd2 = _mk_kind(v_)
                big = kd2 in ('win', 'nom', 'rank', 'tv', 'rec')
                if C:
                    _m0 = _re.match(r'(?:([A-Za-z]{3})[a-z]*\.? )?(\d{4})', v_[0] or '')
                    _dd = (('<small>%s</small>' % E(_m0.group(1).title()) if _m0.group(1) else '') + '<b>%s</b>' % _m0.group(2)) if _m0 else E(v_[0])
                    out += '<li class="ap2-m%s" style="%s"><i class="ap2-mk mk-%s" aria-hidden="true">%s</i><span class="ap2-md">%s</span><p>%s</p></li>' % (' big' if big else ' q', st, kd2, _MK_SVG.get(kd2, ''), _dd, _bold_beat(v_[2], kd2))
                    continue
                out += '<li class="ap2-m%s" style="%s"><i class="ap2-mk mk-%s" aria-hidden="true">%s</i><span class="ap2-md">%s</span><p>%s</p></li>' % (' big' if big else ' q', st, kd2, _MK_SVG.get(kd2, ''), _dfmt_md(v_[0]), _bold_beat(v_[2], kd2))
        return out
    def _ap2_hero(old, slug, name, yrs, n_vid):
        mo = _re.match(r'<main[^>]*>', old).group(0)
        pic = _re.search(r'<section class="hero hact[^"]*"[^>]*><img src="([^"]+)" alt="" style="([^"]*)">', old)
        star = _re.search(r'<button type="button" class="pk-star1 cstar".*?</button>', old, _re.S)
        sub = _re.search(r'<p class="hero-sub">(.*?)</p>', old, _re.S)
        h = mo + '<section class="ap2-hero">'
        _hart = _LKA.get(_nk(name)); _hp = sorted(_APP.get(_hart, []))
        _pb27 = ''
        if 'P27BIO' in globals() and _canon(name) in P27BIO:   # a 2027 act: Lineup's bio photo (ext/bio26/<ART>.jpg), else the artist record's bio photo
            _pb27 = ('ext/bio26/%s.jpg' % _hart) if _hart and os.path.exists(ROOT + 'ext/bio26/%s.jpg' % _hart) else P27BIO[_canon(name)]
        if _pb27:   # Dec 19 (Zale 15:54, ds-701): a 2027 act opens on its promo/bio photo (Lineup's), not a festival shot
            h += '<img class="ap2-hp" src="%s" alt="" data-bio="1" style="object-position:%s">' % (img(_pb27, 1000), fpos(_pb27, FOC))
        elif _hp:   # Dec 19 (ds-571): the best portrait (rank 1 first) with its wide crop; never a tile pick
            _tp = {v_[0] for v_ in _PHO_OF.values()}
            _hp = [x_ for x_ in _hp if x_[1] not in _tp] or _hp
            h += '<img class="ap2-hp" src="%s" alt="" data-pho="%s" style="object-position:%s">' % (_tph(_hp[0][1], 1000), _hp[0][1], _crop(_hp[0][1], 'wide'))
        elif pic: h += '<img class="ap2-hp" src="%s" alt="" style="%s">' % (pic.group(1), pic.group(2))
        h += '<div class="ap2-hfade"></div>' + (star.group(0) if star else '')
        h += '<div class="ap2-htx"><h1>%s</h1><p class="ap2-meta">%d Pickathon%s &middot; %s%s%s</p>' % (
            E(name), len(yrs), '' if len(yrs) == 1 else 's', yrs[0], ('&ndash;' + yrs[-1]) if len(yrs) > 1 else '', (' &middot; %d video%s' % (n_vid, '' if n_vid == 1 else 's')) if n_vid else '')
        if sub: h += '<p class="ap2-sub">%s</p>' % sub.group(1)
        h += '<div class="ap2-acts">'
        if n_vid:
            h += ('<button class="ap2-play" type="button" data-aplay="%s" aria-label="Play all %d videos"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'
                  '<span>Play all %d</span></button>') % (slug, n_vid, n_vid)
        else:
            _sp = _re.search(r'<a class="hear-b" href="([^"]+)" data-sp="([^"]+)"', old)
            if _sp: h += '<a class="ap2-play" href="%s" data-sp="%s" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span>Listen</span></a>' % (_sp.group(1), _sp.group(2))
        h += '<button class="ap2-share" type="button" data-ashare="%s" aria-label="Share %s"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 12v7.5h14V12"/></svg></button>' % (E(name), E(name))
        h += '<span class="ap2-yis">'
        for y_ in yrs:
            ic = 'ext/icons/y%s-icon.png' % y_[2:]
            if os.path.exists(ROOT + ic): h += '<button type="button" class="ap2-yj" data-ayj="%s" aria-label="Pickathon %s"><img src="%s" alt=""></button>' % (y_, y_, img(ic, 120, fmt='PNG'))
        h += '</span></div></div></section>'
        return h
    def _shelf_top(C, name, slug, yrs, n_vid, old, pills, shr):
        """Dec 16 (Zale, spine-led shelf; master mock work/design_studio/shelf_mocks_dec16/shelf_master_shakey_dec16_draft1.png):
        style words, the story closed to its first paragraph with Read more, Watch all + Listen. The hook heads the timeline below."""
        global _SHLU, _SHSTY
        if '_SHLU' not in globals() or _SHLU is None:
            _SHLU = {}
            for r_ in csv.DictReader(open(_CT, encoding='utf-8-sig')):
                for n_ in (r_.get('act') or '', r_.get('lineup_act') or ''):
                    if n_ and r_.get('lineup'): _SHLU.setdefault(_nk(n_), r_['lineup'])
        if '_SHSTY' not in globals() or _SHSTY is None:
            _SHSTY = {}
            try:
                for r_ in csv.DictReader(open(ROOT + 'stream/style_picker_by_act_year_v1.csv', encoding='utf-8-sig')):
                    k_ = _nk(r_.get('act') or '')
                    if k_ and r_.get('styles') and r_.get('year', '') >= _SHSTY.get(k_, ('', ''))[0]: _SHSTY[k_] = (r_.get('year', ''), r_['styles'])
            except Exception: pass
        lu = _SHLU.get(_nk(name)) or 'Music'
        sty = (_SHSTY.get(_nk(name)) or ('', ''))[1]
        sty = ' &middot; '.join(E(x_.strip()) for x_ in _re.split(r'\s*[;|/]\s*', sty) if x_.strip()) if (sty and lu == 'Music') else E(lu)
        star = _re.search(r'<button type="button" class="pk-star1 cstar".*?</button>', old, _re.S)
        t = '<p class="ap2f-k">%s</p>%s' % (sty, star.group(0) if star else '')
        st = [p_.strip() for p_ in (C.get('story') or '').split('\n') if p_.strip()]
        if st:
            t += '<div class="ap2f-story"><p>%s</p>' % E(st[0])
            if len(st) > 1: t += '<details class="ap2f-more"><summary><span class="o">Read more</span><span class="c">Show less</span></summary>%s</details>' % ''.join('<p>%s</p>' % E(p_) for p_ in st[1:])
            t += '</div>'
        t += '<!--sets-->'
        _spa = (_ART_BY_NAME.get(_slug(name)) or {}).get('sp')
        sp = _re.search(r'<a class="hear-b" href="([^"]+)" data-sp="([^"]+)"', old) or (_re.match(r'(.*)$', 'https://open.spotify.com/artist/' + _spa) if _spa else None) or (_re.match(r'(.*)$', _soc_sp(name)) if _soc_sp(name) else None)   # Dec 21 (ds-1039): social links master too
        act = ''
        if sp and lu == 'Music': act += ('<a class="ap2f-ls" href="%s" data-sp="%s" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor" stroke="none"/></svg><span>Listen</span></a>') % (sp.group(1), sp.group(len(sp.groups())))
        if act: t += '<div class="ap2f-act">%s</div>' % act
        # Dec 20 (ds-806, Zale Dec 16): Follow is icons AFTER the timeline; If you like comes last (moved out of the header)
        return t
    def _shelf_follow(pills):
        ic = ''.join(_re.sub(r'<span>.*?</span>', '', p_) for p_ in pills)
        return ('<section class="ap2f-fol"><p class="ap2-kick">Follow</p><div class="ap2f-soc">%s</div></section>' % ic) if ic.strip() else ''
    def _watch_pill(slug, n_vid):
        """Dec 18 (Zale 12:16): the pill says what it is and sits on the act's own strip, at the start of the timeline."""
        if not n_vid: return ''
        return ('<button class="ap2f-all" type="button" data-aplay="%s"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span>Watch all %d video%s</span></button>') % (slug, n_vid, '' if n_vid == 1 else 's')
    def _fold_tl(tl):
        """Dec 18 (Zale 12:16): the timeline ran so long that If you like was buried. Show the first Pickathon card and a beat after it
        (at least four rows), then 'Read the whole story' (closed) holds the rest."""
        parts = _re.split(r'(?=<li class="ap2-)', tl)
        parts = [p_ for p_ in parts if p_]
        fi = next((i_ for i_, p_ in enumerate(parts) if p_.startswith('<li class="ap2-s"')), 0)
        cut = max(4, fi + 2)
        if len(parts) <= cut + 1: return '<ol class="ap2-line-l">' + tl + '</ol>'
        return ('<ol class="ap2-line-l">' + ''.join(parts[:cut]) + '</ol><details class="ap2f-rest"><summary><span class="o">Read the whole story</span><span class="c">Show less</span></summary>'
                '<ol class="ap2-line-l ap2-line-2">' + ''.join(parts[cut:]) + '</ol></details>')
    def _ap2_body(slug, old):
        ev = [e_ for e_ in _we if e_[4] >= 0 and _war[e_[4]][1] == slug]
        fs = [f_ for f_ in _wf if f_[1] >= 0 and _war[f_[1]][1] == slug]
        name = _NAMES.get(slug) or (_war[ev[0][4] if ev else fs[0][1]][0] if (ev or fs) else '')
        if not name or not (ev or fs or _KIN.get(name)): return None
        yrs = sorted({str(e_[2]) for e_ in ev} | {str(f_[2]) for f_ in fs} | {str(y_) for y_, _ in _KIN.get(name, [])})
        yrs = [y_ for y_ in yrs if y_.isdigit()]
        n_vid = len(ev) + len(fs)
        h2 = _ap2_hero(old, slug, name, yrs, n_vid)
        _hp = _re.search(r'<section class="hero hact[^"]*"[^>]*><img src="([^"]+)" alt="" style="([^"]*)">', old)
        hero_pic = (_hp.group(1), _hp.group(2)) if _hp else None
        _AP2_STORY[slug] = _ap2_story(old)
        ycards = {}
        for y_ in yrs:
            Pb = d['yearBrand'].get(y_, P24)
            ic = 'ext/icons/y%s-icon.png' % y_[2:]
            icn = ('<img class="ap2-ic" src="%s" alt="">' % img(ic, 120, fmt='PNG')) if os.path.exists(ROOT + ic) else ''
            _hf = 'ext/horizons/y%s-horizon.png' % y_[2:]
            cvh = '<span class="ap2-cv"></span>' if os.path.exists(ROOT + _hf) else ''
            _hzu = ("url(%s)" % img(_hf, 1600, fmt='PNG')) if cvh else 'none'
            _dist = lambda a, b: sum((int(a[i:i+2], 16) - int(b[i:i+2], 16)) ** 2 for i in (1, 3, 5)) ** .5
            # Dec 10 mockup card: the year's dark ink as the card, paper as the words, the strip is that year's horizon art on an accent line
            _cn = [c_ for c_ in list(Pb.get('stripe', [])) + [Pb.get('warm'), Pb.get('light')] if c_ and len(c_) == 7 and _dist(c_, Pb['ink']) > 70]
            _wm = max(_cn, key=lambda c_: _dist(c_, Pb['ink'])) if _cn else Pb['paper']
            go = ('<a class="ap2-yt" href="#" data-go="y%s">Pickathon %s <i aria-hidden="true">&rsaquo;</i></a>' % (y_, y_)) if y_ in YEARS and y_ != '2027' else '<span class="ap2-yt">Pickathon %s</span>' % y_
            def _lum(h_):
                h_ = h_.lstrip('#'); h_ = ''.join(c * 2 for c in h_) if len(h_) == 3 else h_
                v_ = [int(h_[i:i + 2], 16) / 255 for i in (0, 2, 4)]
                v_ = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in v_]
                return .2126 * v_[0] + .7152 * v_[1] + .0722 * v_[2]
            def _cr(a_, b_):
                la, lb = _lum(a_), _lum(b_)
                return (max(la, lb) + .05) / (min(la, lb) + .05)
            _txc = Pb['paper'] if _cr(Pb['paper'], Pb['ink']) >= 4.5 else ('#F4EFE6' if _lum(Pb['ink']) < .3 else '#14110F')   # Dec 10 review: AA floor for the year title on the card color
            _yic = ('url(%s)' % img(ic, 240, fmt='PNG')) if os.path.exists(ROOT + ic) else 'none'
            # Dec 13 (Zale, year-card template): the year's dark color at one fixed darkness for every year, so contrast never changes
            import colorsys as _cs
            _rgb = [int(Pb['ink'].lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)]
            _hh, _ll, _ss = _cs.rgb_to_hls(*_rgb)
            _hx = lambda l_: '#%02x%02x%02x' % tuple(int(round(v * 255)) for v in _cs.hls_to_rgb(_hh, l_, min(_ss, .38)))
            yev = [e_ for e_ in ev if str(e_[2]) == y_]
            yfs = [f_ for f_ in fs if str(f_[2]) == y_]
            tl = _ap2_sets(name, slug, y_, yev, yfs, hero_pic)
            _nt = len(_re.findall(r'class="ap2-t(?: [^"]*)?"', tl or '')); _nv = sum(int(x_) for x_ in _re.findall(r'(\d+) videos?<', tl or ''))
            _meta = ('<span class="ap2-meta2">%d set%s%s</span>' % (_nt, '' if _nt == 1 else 's', (' &middot; %d video%s' % (_nv, '' if _nv == 1 else 's')) if _nv else '')) if _nt else ''
            _C = _shc(name, slug)
            if _C:
                try: _vl = json.loads(_C.get('visit_lines') or '{}').get(y_, '')
                except Exception: _vl = ''
                if _vl:
                    go = '<b class="ap2-vl">%s</b>' % E(_vl)
                    _meta = '<span class="ap2-meta2">%s</span>' % (('%d video%s' % (_nv, '' if _nv == 1 else 's')) if _nv else ('%d set%s' % (_nt, '' if _nt == 1 else 's') if _nt else ''))
            c_ = '<li class="ap2-s" style="--yp:%s;--yi:%s;--bd:%s;--bdN:%s;--bdL:%s;--tx:%s;--wm:%s;--hz:%s;--yic:%s">%s<div class="ap2-c">%s<div class="ap2-h">%s%s</div>' % (Pb['paper'], Pb['ink'], Pb['ink'], _hx(.19), _hx(.26), _txc, _wm, _hzu, _yic, icn, cvh, go, _meta)
            if tl: c_ += '<div class="ap2-ts">%s</div>' % tl
            ycards[y_] = c_ + '</div></li>'
        # Dec 13 (Zale, lineup player): people meet these acts for the first time, so the top of the notes carries their links with readable
        # handles and where they play (each set a chip that opens the schedule on that day); the bottom Follow block goes
        _top = ''
        _fl = _re.search(r'<div class="fol-l">(.*?)</div>', _follow(name, yrs[-1], slug), _re.S)
        _pills = []
        if _fl:
            for _m in _re.finditer(r'<a href="([^"]+)"[^>]*aria-label="([^"]*)"[^>]*>(.*?)</a>', _fl.group(1), _re.S):
                _u, _lb, _sv = _m.group(1), _m.group(2), _m.group(3)
                _h = _re.search(r'(?:instagram\.com|tiktok\.com/@|(?:twitter|x)\.com)/@?([A-Za-z0-9_.]+)', _u)
                _pills.append('<a class="ap2-sc" href="%s" target="_blank" rel="noopener" title="%s" aria-label="%s on %s">%s<span>%s</span></a>' % (_u, E(_lb), E(name), E(_lb), _sv, E('@' + _h.group(1)) if _h else E(_lb)))
        if True:
            _shr = '<button class="ap2-sc ap2-shr" type="button" data-ashare="%s" data-an="%s" title="Share" aria-label="Share %s"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg><span>Share</span></button>' % (slug, E(name), E(name))   # Dec 13 (Zale): a share button with the links
            _top += '<div class="ap2-soc">%s%s</div>' % (''.join(_pills[:6]), _shr)
        # Dec 13 (Zale): "When and where" as on the Farm: day and time, the place's emblem, its name, "See the Friday schedule". Hidden stages
        # (data.json secretStages: the Edge, the Slab, the Pumphouse) are marked so the 2027 lineup can hold them back; past years show every set.
        _C = _shc(name, slug)
        _ly = yrs[-1]; _sets = []
        _SH = {_slug(x_['n']): x_['h'] for x_ in d.get('stages', [])}
        _SEC = {_slug(x_['n'].replace('The ', '')) for x_ in d.get('secretStages', [])} | {_slug(x_['id']) for x_ in d.get('secretStages', [])}
        _DN = {'Wed': 'Wednesday', 'Thu': 'Thursday', 'Fri': 'Friday', 'Sat': 'Saturday', 'Sun': 'Sunday'}
        for _r in _SCHED.get(_ly, []):
            if _r.get('Act / event') == name or (slug and _slug(_r.get('Act / event') or '') == slug):
                _st = (_r.get('Start') or '').strip(); _dy = (_r.get('Festival day') or '').strip(); _sg = (_r.get('Stage') or '').strip()
                try:
                    _hh2, _mm2 = [int(x_) for x_ in _st.split(':')]; _t = '%d%s %s' % ((_hh2 - 1) % 12 + 1, (':%02d' % _mm2) if _mm2 else '', 'am' if _hh2 < 12 else 'pm')
                except Exception: _t = ''
                _hk = _SH.get(_slug(_sg), ''); _hd = (d.get('hoods') or {}).get(_hk) or {}
                _em = _hd.get('icw') or ('ic2/%s.png' % _hk if _hk else '')
                _sec = _slug(_sg) in _SEC
                # Dec 14 (Zale: the logos were missing on Caamp 2019): series icons are named with underscores (starlight_stage); try that too
                _ser = 'tools/lineup_2027_r1/img/series/%s-icon.png' % _slug(_sg).replace('woods', 'woods_stage')
                if not os.path.exists(REPO + _ser):
                    _s2 = re.sub(r'[^a-z0-9]+', '_', _sg.lower()).strip('_')
                    _s2 = {'woods': 'woods_stage', 'the_slab': 'slab', 'slab_stage': 'slab', 'the_edge': 'edge', 'the_pumphouse': 'pumphouse', 'mt_hood_stage': 'mountain_stage', 'mt_hood': 'mountain_stage'}.get(_s2, _s2)
                    _ser = 'tools/lineup_2027_r1/img/series/%s-icon.png' % _s2
                _sv = _ser.replace('/series/', '/series_svg/').replace('-icon.png', '.svg')
                if os.path.exists(REPO + _sv): _ser = _sv   # Dec 19: vector mark (currentColor mask)
                _ic = ('<img class="ap2-pe" src="%s" alt="">' % _em) if _em else ('<i class="ap2-pe ser" style="--m:url(%s)"></i>' % _ser if os.path.exists(REPO + _ser) else '<i class="ap2-pe none"></i>')
                _row = '<a class="ap2-pr%s" href="#" data-sday="%s" data-sstart="%s" data-sstage="%s"><span class="ap2-pt">%s</span>%s<span class="ap2-pw"><b>%s</b><small>See the %s schedule</small></span></a>' % (
                    ' sec' if _sec else '', E(_dy), E(_st), E(_sg), E((_dy + ' ' + _t).strip()), _ic, E(_hd.get('n') or _sg), E(_DN.get(_dy[:3], _dy)))
                _sets.append((_dy, _st, _row))
        _dord = {'Wed': 0, 'Thu': 1, 'Fri': 2, 'Sat': 3, 'Sun': 4}
        _sets = sorted({x_[2]: x_ for x_ in _sets}.values(), key=lambda x_: (_dord.get(x_[0][:3], 9), x_[1]))
        if _C:
            # Dec 15 (Zale approved the final shelf 10:45; design_studio-272): hook, journey strip or one-visit row, Before/After ledger,
            # Listen (the one gold action) with small social icons, Play all, Copy's story, then the journey. Past artists: no schedule.
            _top = _shelf_top(_C, name, slug, yrs, n_vid, old, _pills, _shr)
            if '2027' in yrs and _sets: _top = _top.replace('<!--sets-->', '<div class="ap2-pls"><h3 class="ap2-plk">At Pickathon 2027</h3>%s</div>' % ''.join(x_[2] for x_ in _sets))
            _hk = (_C.get('hero_short') or '').strip()
            h2 += '<section class="ap2 ap2f">' + '<div class="ap2-top">%s</div>' % _top + '<p class="ap2-kick ap2f-tk">Timeline</p>' + ('<h2 class="ap2f-hook">%s</h2>' % E(_hk) if _hk else '') + _watch_pill(slug, n_vid) + _fold_tl(_ap2_tl(name, slug, yrs, ycards)) + _shelf_follow(_pills) + '</section>'
        else:
            if _sets: _top += '<div class="ap2-pls"><h3 class="ap2-plk">When and where &middot; Pickathon %s</h3>%s</div>' % (_ly, ''.join(x_[2] for x_ in _sets))
            h2 += '<section class="ap2">' + ('<div class="ap2-top">%s</div>' % _top if _top else '') + '<p class="ap2-kick">Liner notes</p><ol class="ap2-line-l">' + _ap2_tl(name, slug, yrs, ycards) + '</ol></section>'
        yl = _re.search(r'<section class="shelf yl">.*?</section>', old, _re.S)
        if yl:
            def _yl_card(m):
                inner = _re.sub(r'<span class="cyr">\d{4}</span>', '', m.group(3))
                inner = _re.sub(r'<span class="krow">.*?</span></span>', '<span class="cwhen">Pickathon %s</span>' % m.group(2), inner, count=1, flags=_re.S)
                # Dec 21 (ds-959, one tile per card): the episode tile. Photo 4:5 (cover) with the words on a gradient inside it, star top right,
                # no play ring and nothing under the photo
                _im = _re.search(r'<img[^>]*>', inner); _st = _re.search(r'<button[^>]*cstar.*?</button>', inner, _re.S)
                _nm = _re.search(r'data-an="([^"]*)"', m.group(1))
                if _im and _nm:
                    return (m.group(1).replace('class="card ', 'class="card ggr ', 1) + '<span class="ph">' + _im.group(0) +
                            '<span class="ggt"><span class="cwhen">Pickathon %s</span><span class="cname">%s</span></span></span>' % (m.group(2), _nm.group(1)) +
                            (_st.group(0) if _st else '') + m.group(4))
                return m.group(1) + inner + m.group(4)
            h2 += _re.sub(r'(<a class="card[^>]*data-ay="(\d{4})"[^>]*>)(.*?)(</a>)', _yl_card, yl.group(0), flags=_re.S)
        h2 += '<a class="ap2-next" href="#" data-go="y2027"><span>Pickathon 2027 &middot; Aug 5&ndash;8, 2027</span><b>See who&rsquo;s coming <i aria-hidden="true">&rsaquo;</i></b></a>'
        return h2
    _n2 = 0
    for _k2 in [k_ for k_ in list(ARTISTS) if k_ in _NAMES]:
        _old = ARTISTS[_k2]
        _cut = max(_old.rfind('class="hzn-foot"'), _old.rfind('acrown afoot'))
        _cut = _old.find('</div>', _cut) + 6 if _cut >= 0 else -1
        _end = _old.rfind('</main>')
        _b2 = _ap2_body(_k2, _old) if _cut > 0 and _end > _cut else None
        if not _b2: continue
        ARTISTS[_k2] = _b2 + _old[_end:]; _n2 += 1
    print('one-page-per-artist: %d pages rebuilt' % _n2)
    # Dec 11 (Zale: videos on the artist's per-year pages must play in the artist's series player, not a single clip): old -yYYYY pages hand their clips to the artist player
    _wa = {x_[1] for x_ in json.load(open(REPO + 'lx/watch_eps.json', encoding='utf-8'))['ar']}
    _n3 = 0
    for _k3 in list(ARTISTS):
        _m3 = _re.match(r'^(.+)y(\d{4})$', _k3)
        if not _m3 or _m3.group(1) not in _wa or _k3 in _NAMES: continue
        _new = _re.sub(r'data-clip="([^"]+)"', lambda m_: 'data-clip="%s" data-aplay="%s" data-ay="%s" data-u="%s"' % (m_.group(1), _m3.group(1), _m3.group(2), m_.group(1)), ARTISTS[_k3])
        if _new != ARTISTS[_k3]: ARTISTS[_k3] = _new; _n3 += 1
    print('per-year artist pages sent to the artist player: %d' % _n3)
    # Dec 11 (Zale: 275 pages had no "If you like"): Family, Comedy and Literary acts carry their own lineup's tags, not the Music genres, so their
    # shelf comes from their own lineup: other acts of that lineup sharing a tag (else any act of it), each with its page photo, other summers first
    _dd = __import__("collections").defaultdict; _LUP = _dd(set); _LTG = _dd(set); _LYR = _dd(set)
    for _r in csv.DictReader(open(_CT, encoding='utf-8-sig')):
        for _nm in {_r.get('act') or '', _r.get('lineup_act') or ''}:
            if not _nm: continue
            for _k in {_aslug(_nm), _re.sub('^the', '', _aslug(_nm))}:
                if _r.get('lineup'): _LUP[_k].add(_r['lineup'])
                _LTG[_k] |= {t.strip() for t in (_r.get('genre_tags') or '').split('|') if t.strip()}
                _LYR[_k].add(_r.get('year') or '')
    def _lk(sl): return sl if sl in _LUP else _re.sub('^the', '', sl)
    _HP = {}
    for _k4, _h4 in ARTISTS.items():
        if _k4 not in _NAMES: continue
        _m4 = _re.search(r'<img class="ap2-hp" src="([^"]+)"[^>]*style="object-position:([^"]+)"', _h4)
        if _m4: _HP[_k4] = (_m4.group(1), _m4.group(2))
    _n4 = 0
    for _k4 in [k_ for k_ in list(ARTISTS) if k_ in _NAMES]:
        _h4 = ARTISTS[_k4]
        if 'class="shelf yl"' in _h4 or '<a class="ap2-next"' not in _h4: continue
        _lu = sorted(_LUP.get(_lk(_k4), set()) - {'Music'}) or sorted(_LUP.get(_lk(_k4), set()))
        if not _lu: continue
        _lu = _lu[0]; _tg = _LTG.get(_lk(_k4), set()); _ys = _LYR.get(_lk(_k4), set())
        _rng4 = __import__('random').Random(_k4)
        _pool = [k_ for k_ in _HP if k_ != _k4 and _lu in _LUP.get(_lk(k_), set()) and _NAMES.get(k_)]
        _pool.sort(key=lambda k_: (0 if (_tg & _LTG.get(_lk(k_), set())) else 1, 0 if (_LYR.get(_lk(k_), set()) - _ys) else 1, _rng4.random()))
        _pick = _pool[:6]
        if len(_pick) < 3: continue
        _cards = ''
        for k_ in _pick:
            _y4 = max(y_ for y_ in _LYR.get(_lk(k_), {''}) if y_) if any(_LYR.get(_lk(k_), {''})) else ''
            # Dec 21 (ds-959, one tile per card): the If you like tile is the episode tile: 4:5 photo (cover), words on a gradient inside
            # the photo (gold top line, name in display type), star top right, no play ring, nothing under the photo
            _cards += ('<a class="card tt arch ggr" data-art="%s" data-an="%s" data-ay="%s" href="#"><span class="ph"><img loading="lazy" src="%s" alt="" style="object-position:%s">'
                       '<span class="ggt"><span class="cwhen">Pickathon %s</span><span class="cname">%s</span></span></span></a>') % (k_, E(_NAMES[k_]), _y4, _HP[k_][0], _HP[k_][1], _y4, E(_NAMES[k_]))
        _sh = ('<section class="shelf yl"><div class="sh-h"><div><p class="kick">More from the %s lineup</p><h2>IF YOU LIKE %s</h2></div></div><div class="swipe">%s</div></section>'
               % (E(_lu), E(_NAMES[_k4]).upper(), _cards))
        ARTISTS[_k4] = _h4.replace('<a class="ap2-next"', _sh + '<a class="ap2-next"', 1); _n4 += 1
    print('If you like from their own lineup: %d pages' % _n4)
    _wj = json.load(open(REPO + 'lx/watch_eps.json', encoding='utf-8')); _wj['ord'] = _AP2_ORD; _wj['fsv'] = _AP2_FSV; _wj['ef'] = ['data-vid', 'data-song', 'data-yr', 'data-ser', 'data-art', 'data-img', '', '', 'n']   # Dec 19 (ds-590): field names for each episode row; data-ser is the index into sh (its t is data-ser-name)
    json.dump(_wj, open(REPO + 'lx/watch_eps.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('artist play order: %d act-years, %d full sets placed on a set' % (len(_AP2_ORD), len(_AP2_FSV)))
    with open('/tmp/sbw/artist_set_tiles_audit.csv', 'w', newline='', encoding='utf-8') as _fa:
        _w = csv.writer(_fa); _w.writerow(['act', 'slug', 'year', 'tile', 'when', 'in_schedule', 'videos', 'full_sets', 'photo_source', 'other_stage_photo_available']); _w.writerows(_AP2_AUDIT)
    print('set tiles audit: %d tiles' % len(_AP2_AUDIT))
    os.makedirs('/tmp/sbw', exist_ok=True); open('/tmp/sbw/stream_data.json', 'w').write(_sj)   # scratch copy for checks
    _arc_html = ('<main id="arc" class="screen" hidden><style>%s</style><script type="text/plain" data-lxrun>%s</script></main>'
                 % (open(ROOT + 'stream.css').read() + _stream_tl_css(), open(ROOT + 'stream.js').read().replace('__STREAM__', _sj).replace('/*__ARCTL__*/', _stream_tl_js())))
    print('streaming home: %d episodes, photo buckets %s, %d shows, data %d KB, screen %d KB' % (_SS['episodes'], _SS['photo buckets'], len(_SS['shows']) - 1, len(_sj.encode()) // 1024, len(_arc_html.encode()) // 1024))
    print('streaming home skips:', _SS['skips'])
    print('streaming home Before the Grammy:', _SS['grammy cards'])
    print('streaming home poster levels (episodes):', _SS['poster levels (episodes)'])
    print('streaming home poster levels (tiles):', _SS['poster levels (tiles)'])
    print('streaming home heroes:', _SS['heroes'])
    print('streaming home poster web copies used: %d' % len(_SS['posters used']))
    open(ROOT + 'stream/posters_used.txt', 'w').write('\n'.join(_SS['posters used']) + '\n')
    open('/tmp/sbw/stills_used.txt', 'w').write('\n'.join(_SS['stills used']) + '\n')
    for _sw in _SS['swaps']: print('streaming home swap:', ' | '.join(_sw))
    # round 11: blocked embeds (and what plays instead), copy gaps, show heroes and clips, channel seasons
    with open(ROOT + 'stream/watch_embed_fallbacks.csv', 'w', newline='', encoding='utf-8') as _ef:
        _ew = csv.writer(_ef); _ew.writerow(['vid', 'subject', 'year', 'show', 'video_url', 'embed_check', 'result'])
        for _x in _SS['embed']: _ew.writerow(_x)
    for _k in ('copy gaps', 'show hero gaps', 'show clip gaps', 'channel seasons', 'show heroes', 'channel heroes', 'copy held', 'copy check before print', 'copy batch1', 'stage covers', 'stage by name alias', 'stage seasons', 'place labels'): print('streaming home %s:' % _k, _SS[_k])
page = page.replace('<nav class="tabs">', _arc_html + '<nav class="tabs">', 1)
page = page.replace('<button data-s="s3">', _ASEL + '<button data-s="s3">', 1).replace('<nav class="tabs">', ''.join(ARTISTS.values()) + year_wall('').replace('class="ywall"', 'class="ywall ywall-g"', 1) + '<nav class="tabs">', 1).replace('</body>', _ASCRIPT + _PLAYER + '</body>')
# name variants and collab billings that point at a page we have (Zale, Nov 20: "those names obviously map to an artist")
_PIDS0 = set(_re.findall(r'id="a-([a-z0-9]+)"', page))  # base ids; act-year pages are a-<slug>-y<year>
page = _re.sub(r' data-art="([a-z0-9]*)"', lambda m: (' data-art="%s"' % _ALIAS[m.group(1)]) if (m.group(1) in _ALIAS and _ALIAS[m.group(1)] in _PIDS0) else m.group(0), page)
# names with no artist page keep no link (a tap must never go nowhere); the gaps are listed in the build log
_PIDS = set(_re.findall(r'id="a-([a-z0-9]+)"', page))
_DROP = sorted({m.group(1) for m in _re.finditer(r' data-art="([a-z0-9]*)"', page) if m.group(1) not in _PIDS and _re.sub(r'^the', '', m.group(1)) not in _PIDS})
page = _re.sub(r' data-art="([a-z0-9]*)"', lambda m: m.group(0) if (m.group(1) in _PIDS or _re.sub(r'^the', '', m.group(1)) in _PIDS) else '', page)
print('names without an artist page (no link):', len(_DROP), _DROP)
open(OUT + 'index.html', 'w').write(page)
print(len(page) // 1024, 'KB html', len(os.listdir(OUT + 'img')), 'images', sum(os.path.getsize(OUT + 'img/' + f) for f in os.listdir(OUT + 'img')) // 1024, 'KB')
_miss = sorted(set(_STORIES) - _STORY_USED)
print('stories: %d in Copy Review files, %d on artist pages, %d not placed' % (len(_STORIES), len(_STORY_USED), len(_miss)))
json.dump([list(m) for m in _miss], open(ROOT + 'stories_not_placed.json', 'w'), indent=0)

# r101: set cards that still have no photo, for Photo Catalog (design_lineup_artist-66)
with open(ROOT + 'set_card_gaps.csv', 'w', encoding='utf-8', newline='') as _f:
    _w = csv.writer(_f); _w.writerow(['year', 'act', 'day_time', 'stage'])
    for _r in sorted(set(_SETGAPS)): _w.writerow(_r)
