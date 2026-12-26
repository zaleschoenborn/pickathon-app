"""Uncut timeline feed per subject (design_studio-462/-464, Zale Dec 17 2026): "keep the chain, stop the trimming; the card cuts".

Writes lx/tl/<ART>.json: every beat we hold for the subject, in date order, with nothing capped and nothing picked, plus every
room-size step and every Pickathon visit. The phone shelf (lx/a/*.html) does not read this file and is not changed by it.

Inputs (all read-only, each one live copy per CURRENT.md):
  ledger/career_points.csv        derived from Artist Classification's checked export + research store (career_points.py)
  stream/room_steps_*.csv         Artist Classification room steps (Zale's cut-offs: Clubs <600, Halls 600-1,499, Theaters 1,500+,
                                  Amphitheaters 4,000+, Arenas 8,000+); first_reach rows are the line's steps up
  stream/shelf_copy_*.csv         Copy Review's wording: beats, before/after ledger, a bold caption per visit
  lx/a/<slug>.html                the built shelf page: each visit's photo and play ids, so the card reads one list

Usage (from tools/lineup_2027_r1/build):  python3 -I tl_feed.py shakeygraves fruitbats      (slugs)
                                          python3 -I tl_feed.py --all
Rules kept: raw rows are never renamed; join on ART id; class words and room numbers are not written (rooms carry tier and
venue only); a repeat is marked dup_of, never dropped; a future item is future=true only when dated and sourced.
"""
import csv, re, glob, hashlib, json, os, re, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import withdrawn as _wd; _wd.install()   # Copy's withdrawn subjects show no Copy or research text (copy_review-657)
import atexit as _ax_wd; _ax_wd.register(_wd.report)

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUTDIR = os.path.join(REPO, 'lx', 'tl')
TODAY = os.environ.get('TL_TODAY') or datetime.date.today().isoformat()
TIERS = ['Clubs', 'Halls', 'Theaters', 'Amphitheaters', 'Arenas']
MON = {m: i + 1 for i, m in enumerate('jan feb mar apr may jun jul aug sep oct nov dec'.split())}
SMALL = {'of', 'the', 'a', 'an', 'and', 'to', 'in', 'on', 'for', 'my', 'i', 'or', 'at', 'his', 'her', 'with', 'was', 'is', 'as', 'by', 'from'}


# Dec 21 (Zale 14:27, after design_studio-983): a year-end list from a record shop prints only when the shop's list is a major one
# (Rough Trade). Shop names drop out of "made year-end lists at A, B and C"; a line left with no list hides.
ANDNAMES = ('Loud and Quiet', 'Rhythm and Booze', 'Mojo and Uncut', 'Rock and Folk', 'Under the Radar and', 'Pitchfork and')[:4]
SHOPS = ('Norman Records', 'Piccadilly Records', 'Piccadilly', 'Bleep', 'Juno', 'Banquet Records', 'Resident Music', 'Amoeba')
def no_shops(line):
    import re as _r
    m = _r.match(r'^(.*? made year-end lists at )(.+?)(\.?)$', line)
    if not m:
        return '' if any(line.rstrip('.').endswith(' at ' + x) for x in SHOPS) else line
    body0 = m.group(2)
    for k_, nm_ in enumerate(ANDNAMES): body0 = body0.replace(nm_, '\x00%d\x00' % k_)   # names with 'and' in them stay whole
    parts = [_r.sub(r'\x00(\d+)\x00', lambda q: ANDNAMES[int(q.group(1))], x).strip() for x in _r.split(r',\s*|\s+and\s+', body0) if x.strip()]
    keep = [x for x in parts if x not in SHOPS]
    if not keep: return ''
    if len(keep) == len(parts): return line
    body = keep[0] if len(keep) == 1 else ', '.join(keep[:-1]) + ' and ' + keep[-1]
    return m.group(1).replace('lists', 'lists' if len(keep) > 1 else 'lists') + body + m.group(3)

def nk(s): return re.sub(r'[^a-z0-9]', '', (s or '').lower())


# Dec 23 (design_studio-1106, Zale 01:08 "the timelines lost the past Pickathons"): every lineup year is a visit, even when the
# shelf page has no visit row (John Doe, Destroyer). Years come from the live class table (one row per act-year on a lineup).
LYEARS = {}
ANAME = {}   # art_id -> the act's name in the class table (its newest lineup year)
_BLANK_ART = {'caleb & reeb': 'ART-000161', 'caleb klauder & reeb willms': 'ART-000161'}   # artist_classification-484: lineup alias of ART-000161; the class table row is stamped next version
try:
    _ctf = os.environ.get('PK_CLASS_TABLE') or max(__import__('glob').glob(os.path.join(HERE, 'class_table_*_v*.csv')), key=lambda f: int(re.search(r'_v(\d+)\.csv$', f).group(1)))
    for _r in csv.DictReader(open(_ctf, encoding='utf-8-sig')):
        if 'merged into' in (_r.get('status') or '') or not (_r.get('year') or '').isdigit(): continue
        if not (_r.get('art_id') or '').strip() and (_r.get('act') or '').strip().lower() in _BLANK_ART: _r['art_id'] = _BLANK_ART[_r['act'].strip().lower()]
        for _a in (_r.get('art_id') or '').split(';'):
            if _a.strip(): LYEARS.setdefault(_a.strip(), set()).add(_r['year']); ANAME[_a.strip()] = _r['act']
except Exception as _x: print('class table not read for visit years:', _x)


def page_slug(n):
    """Dec 23 (design_studio-1106): the shelf page's slug for an act name. Pages drop a leading 'The' and fold accents
    (The Avett Brothers -> avettbrothers, Altın Gün -> altingun); the old nk(name) missed 85 acts, so their visits never joined."""
    import unicodedata
    f = unicodedata.normalize('NFKD', (n or '').replace('ı', 'i').replace('&', 'and')).encode('ascii', 'ignore').decode()
    raw = (n or '')
    cands = []
    for x in (f, raw, (n or '').replace('&', '')):
        k = nk(x)
        cands += [k, k[3:] if k.startswith('the') and len(k) > 5 else '', k[4:] if k.startswith('thee') else '']
    for k in cands:
        if k and os.path.exists(os.path.join(REPO, 'lx', 'a', k + '.html')): return k
    return ''


def toks(s): return {w for w in re.findall(r"[a-z0-9']+", (s or '').lower()) if w not in SMALL and len(w) > 1}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()[:8]


def newest(pattern):
    fs = sorted(glob.glob(os.path.join(HERE, pattern)))
    if not fs: sys.exit('missing input: ' + pattern)
    return fs[-1]


CP = os.path.join(HERE, 'ledger', 'career_points.csv')
RS = newest('stream/room_steps_all_*.csv')
# single steps held until Artist Classification confirms the act headlined there (mailed Dec 26); empty the file to release them
_RH = os.path.join(HERE, 'stream', 'room_steps_hold.csv')
ROOM_HOLD = {(r['art_id'], r['date'], r['tier']) for r in csv.DictReader(open(_RH, encoding='utf-8'))} if os.path.exists(_RH) else set()
SC = newest('stream/shelf_copy_*.csv')
# facts about someone else with the same name, until Artist Classification's export drops them (art_id, fact_id, why)
_NT = os.path.join(HERE, 'stream', 'not_this_act_facts.csv')
NOT_THEM = {(r['art_id'], r['fact_id']) for r in csv.DictReader(open(_NT, encoding='utf-8'))} if os.path.exists(_NT) else set()


def _rows(pat):
    out = []
    for f in sorted(glob.glob(os.path.join(HERE, pat))):
        out += [(f, r) for r in csv.DictReader(open(f, encoding='utf-8-sig'))]
    return out


# Copy's new fields (Dec 18, copy_review-235): story_closed / story_p2 / story_p3 per ART, one new file per chunk; the newest chunk row for an ART wins
STORY = {}
# Dec 19 (copy_review): the one live story file (stream/shelf_story_live.csv, staged from Copy's file through CURRENT.md) when present; chunks otherwise
for _f, _r in (_rows('stream/shelf_story_live.csv') if os.path.exists(os.path.join(HERE, 'stream/shelf_story_live.csv')) else _rows('stream/shelf_story_*chunk*.csv')):
    if _r.get('art_id'): STORY[_r['art_id']] = {'closed': _r['story_closed'], 'p2': _r['story_p2'], 'p3': _r['story_p3'], 'caption_2026': _r.get('caption_2026', ''), 'subject': _r.get('subject', ''),
                                                  'title': _r.get('title', ''), 'file': os.path.basename(_f)}
# a one-line caption Copy sets on a visit year (Fruit Bats 2015: filmed on the farm, off the lineup)
VCAP = {(_r['art_id'], str(_r['year'])): _r['caption'] for _f, _r in _rows('stream/*visit_caption*.csv') if _r.get('caption', '').strip()}


def date_of(y, m):
    return '%s-%02d' % (y, int(m)) if y and m else (y or '')


def copy_date(s):
    """'Oct 2014' -> (2014, 10); '2015' -> (2015, None)"""
    s = (s or '').strip()
    m = re.match(r'^([A-Za-z]{3})[a-z]*\.?\s+(\d{4})$', s)
    if m and m.group(1).lower() in MON: return int(m.group(2)), MON[m.group(1).lower()]
    m = re.match(r'^(\d{4})(?:-(\d{2}))?', s)
    return (int(m.group(1)), int(m.group(2)) if m.group(2) else None) if m else (None, None)


def lead(t):
    """the repeated-news test the shelf build uses: two lines in one year opening on the same title tell one thing"""
    t = re.sub(r'^(Released|Debut)\s+', '', (t or '').strip())
    w = []
    for x in t.split():
        c = re.sub(r"[^\w&']", '', x)
        if not c: break
        if c[0].isupper() or (w and c.lower() in SMALL): w.append(c.lower())
        else: break
        if re.search(r'[?!:(,.]$', x): break
    while w and w[-1] in SMALL: w.pop()
    if len(w) < 2 or w[0] in ('he', 'she', 'they', 'his', 'her', 'their', 'the', 'won', 'nominated', 'on', 'played', 'taped', 'headlined', 'in', 'after', 'by'): return ''
    return ' '.join(w)


def load():
    pts, rooms, copy = {}, {}, {}
    for r in csv.DictReader(open(CP, encoding='utf-8')):
        if (r['art_id'], r['fact_id']) in NOT_THEM: continue
        pts.setdefault(r['art_id'], []).append(r)
    for r in csv.DictReader(open(RS, encoding='utf-8')):
        rooms.setdefault(r['art_id'], []).append(r)
    for r in csv.DictReader(open(SC, encoding='utf-8')):
        for a in (r.get('art_id') or '').split(';'):
            if a.strip(): copy[a.strip()] = r
    return pts, rooms, copy


# act-years Lineup marks as not played (lineup-449): no visit on the timeline. The lineup lists follow when Lineup regenerates data.json
NOT_PLAYED = {('ART-000008', '2012'), ('ART-000447', '2013')}


def visits_from_page(slug):
    """each Pickathon visit from the built shelf page: Copy's caption, and the photo and play ids the shelf already shows"""
    p = os.path.join(REPO, 'lx', 'a', slug + '.html')
    if not os.path.exists(p): return {}
    h = open(p, encoding='utf-8').read()
    out = {}
    for chunk in h.split('<li class="ap2-s"')[1:]:
        ym = re.match(r'\s*data-sy="(\d{4})"', chunk)
        if not ym: continue
        y = ym.group(1)
        vl = re.search(r'<b class="ap2-vl">(.*?)</b>', chunk, re.S)
        sets = []
        for t in re.finditer(r'<(button|div) class="ap2-t(?:\s[^"]*)?"([^>]*)>(.*?)</\1>', chunk, re.S):
            attrs, body = t.group(2), t.group(3)
            sn = re.search(r'<b>(.*?)</b>', body, re.S); em = re.search(r'<em>(.*?)(?:<span|</em>)', body, re.S)
            im = re.search(r'<span class="ap2-th"><img[^>]*src="([^"]+)"', body)
            u = re.search(r'data-u="([^"]+)"', attrs)
            sets.append({'stage': re.sub('<[^>]+>', '', sn.group(1)).strip() if sn else '',
                         'when': re.sub('<[^>]+>', '', em.group(1)).strip() if em else '',
                         'photo': im.group(1) if im else '', 'play': u.group(1) if u else ''})
        out[y] = {'caption': re.sub('<[^>]+>', '', vl.group(1)).strip() if vl else '', 'sets': sets,
                  'photo': next((s['photo'] for s in sets if s['photo']), ''), 'play': next((s['play'] for s in sets if s['play']), '')}
    return out


GLY = {'origin': 'record', 'record': 'record', 'album': 'record', 'chart': 'chart', 'list': 'chart', 'tv': 'tv', 'radio': 'radio',
       'award': 'award', 'award_nom': 'award', 'award_won': 'award', 'after': 'flag', 'before': 'flag', 'turn': 'flag', 'moment': 'flag',
       'fest': 'flag', 'pickathon': 'pickathon'}
def glyph_of(b):
    t = (b.get('copy_text') or b.get('text') or '')
    if re.search(r'\b(Billboard|No\. ?\d|#\d|RIAA|Gold|Platinum|chart)', t): return 'chart'
    if re.search(r'\b(Tiny Desk|Conan|Fallon|Colbert|Seth Meyers|Kimmel|Letterman|Austin City Limits(?! Festival| Music Festival)|SNL|Saturday Night Live|Tonight Show)\b', t): return 'tv'
    if re.search(r'\b(KEXP|KUTX|NPR|World Cafe|BBC Radio|radio)\b', t): return 'radio'
    if re.search(r'\b(Grammy|Americana Music|Award|award|Nominated|nominated)\b', t): return 'award'
    if re.search(r'\b(released?|album|EP|LP|debut|record)\b', t, re.I) and b['kind'] not in ('tv',): return 'record'
    return GLY.get(b['kind'], 'flag')
def bold_of(b):
    t = (b.get('copy_text') or b.get('text') or ''); out = []
    m = re.match(r"^([A-Z][^,]{1,60}?)(?:,| debuts| reached| reaches| is out| out on| released| RIAA| goes| went| certified)", t)
    if m and b['kind'] in ('origin', 'record', 'album', 'chart') and len(m.group(1).split()) <= 8: out.append(m.group(1).strip())
    for q in re.findall(r"[\u201c\"]([^\u201d\"]{2,60})[\u201d\"]", t): out.append(q)
    for c in re.findall(r"(?:debuts|debuted|reached|reaches|peaked) at (No\. ?\d+)|\b(No\. ?\d+)\b", t):
        c = c[0] or c[1]
        if c and c not in out: out.append(c)
    return out[:3]

def line_of(b):
    """the printable line: Copy's short wording, else the raw fact if it reads as one beat (14 words or fewer)"""
    t = (b.get('copy_text') or '').strip()
    if t: return t
    t = (b.get('text') or '').strip()
    return t if len(t.split()) <= 14 else ''
def ital_of(b):
    """record titles print in italics (the master: And the War Came, Movie of the Week); Copy wraps none, so the leading title of a record beat"""
    t = b.get('copy_text') or b.get('text') or ''
    # Dec 26 (design_studio-1299): a title is a title in any case: "viagr aboys made year-end lists", "Released decoder on Jealous Butcher"
    m = re.match(r'^(.{2,80}?) made year-end lists\b', t) if b['kind'] == 'list' else re.match(r'^Released (.{2,80}?)(?: on [A-Z].*)?$', t) if b['kind'] == 'album' else None
    if m: return [m.group(1).strip()]
    if glyph_of(b) not in ('record', 'chart'): return []
    m = re.match(r"^([A-Z][^,]{1,60}?)(?:,| debuts| reached| reaches| is out| out on| on [A-Z]| released| RIAA| goes| went| certified)", b.get('copy_text') or b.get('text') or '')
    return [m.group(1).strip()] if m and len(m.group(1).split()) <= 8 else []

def build(art, name, slug, pts, rooms, copy):
    beats = []
    for r in pts.get(art, []):
        y, m = r['year'], r['month']
        beats.append({'date': date_of(y, m), 'y': int(y), 'm': int(m) if m else None, 'kind': r['kind'], 'rank': int(r['rank']),
                      'checked': r['checked'], 'text': r['text'], 'copy_text': '', 'source': r['fact_id'], 'from': 'career_points', 'dup_of': ''})
    UP = os.path.join(HERE, 'ledger', 'upcoming.csv')
    if os.path.exists(UP):                    # unconfirmed future dates: in the feed, never printable until a second source confirms
        for r in csv.DictReader(open(UP, encoding='utf-8')):
            if r['art_id'] != art: continue
            y, m = int(r['date'][:4]), (int(r['date'][5:7]) if len(r['date']) >= 7 else None)
            beats.append({'date': r['date'], 'y': y, 'm': m, 'kind': 'after', 'rank': 3, 'checked': 'no', 'printable': False, 'text': r['text'],
                          'copy_text': '', 'source': r['fact_id'], 'from': 'upcoming', 'dup_of': '', 'url': r['url']})
    C = copy.get(art)
    cs = []                                  # Copy's own lines for this subject: beats, then the dated before/after ledger
    if C:
        try:
            for d, t in json.loads(C.get('beats') or '[]'): cs.append((d, t, 'copy_beats'))
        except Exception: pass
        for k in ('before', 'after'):
            if (C.get(k) or '').strip() and (C.get(k + '_date') or '').strip(): cs.append((C[k + '_date'], C[k], 'copy_' + k))
    for d, t, frm in cs:
        y, m = copy_date(d)
        if not y: continue
        ct = toks(t)
        best, bs = None, 0
        for b in beats:
            if b['from'] != 'career_points' or b['y'] != y or b['copy_text']: continue
            if m and b['m'] and b['m'] != m: continue
            bt = toks(b['text']); s = len(ct & bt) / max(1, min(len(ct), len(bt)))
            if s > bs: best, bs = b, s
        if best and bs >= 0.4:
            best['copy_text'] = t; best['copy_date'] = d      # Copy's wording rides on the same fact; Copy's date stays as Copy wrote it
        else:
            beats.append({'date': date_of(y, m), 'y': y, 'm': m, 'kind': frm, 'rank': 3, 'checked': 'copy', 'text': t, 'copy_text': t,
                          'copy_date': d, 'source': 'shelf_copy:' + os.path.basename(SC), 'from': frm, 'dup_of': ''})
    # a repeat is marked, never dropped: same text, or same year opening on the same title (the stronger line stays as the original)
    order = sorted(range(len(beats)), key=lambda i: (beats[i]['rank'], -len(beats[i]['text'])))
    seen, seen_lead = {}, {}
    for i in order:
        b = beats[i]
        if b['text'] in seen: b['dup_of'] = seen[b['text']]; continue
        L = lead(b['text'])
        if L and (b['y'], L) in seen_lead: b['dup_of'] = seen_lead[(b['y'], L)]; continue
        seen[b['text']] = b['source']
        if L: seen_lead[(b['y'], L)] = b['source']
    visits = visits_from_page(slug) if slug else {}
    visits = {y: v for y, v in visits.items() if (art, y) not in NOT_PLAYED}
    for _y in sorted(LYEARS.get(art, ())):   # a lineup year the page has no row for still counts as a visit
        if _y not in visits and (art, str(_y)) not in NOT_PLAYED: visits[_y] = {'caption': '', 'sets': [], 'photo': '', 'play': ''}
    for y, v in sorted(visits.items()):
        beats.append({'date': y, 'y': int(y), 'm': None, 'kind': 'pickathon', 'rank': 0, 'checked': 'yes', 'text': v['caption'],
                      'copy_text': v['caption'], 'source': 'lineup:%s:%s' % (slug, y), 'from': 'shelf', 'dup_of': '',
                      'photo': v['photo'], 'play': v['play'], 'sets': v['sets']})
    for b in beats:
        if b['kind'] == 'pickathon' and (art, str(b['y'])) in VCAP and not b['copy_text']:
            b['text'] = b['copy_text'] = VCAP[(art, str(b['y']))]; b['copy_from'] = 'visit_caption'
    for b in beats:
        b['date'] = str(b['date'])
        b['when'] = 'pickathon' if b['kind'] == 'pickathon' else ('future' if b['kind'] not in ('award_nom','award_won','award') and b['date'] > TODAY[:len(b['date'])] and b['date'] > TODAY[:4] else 'past')
        b['future'] = b['when'] == 'future'
    beats.sort(key=lambda b: (b['date'], b['kind'] != 'pickathon', b['rank']))
    # v2 (Dec 20 22:30, Zale via ds-889, master shelf_master_shakey_dec16): a room step is one dot on the line with one label
    # ("Now playing theaters") at the first time the act reaches that tier. Repeat rows and the venue are not display fields; the venue
    # stays in the record as evidence_venue so nothing is lost.
    first_rec = min((str(b['y']) for b in beats if b['kind'] in ('album', 'record', 'origin') and re.search(r'\b(released?|debut|album|EP|record|single|came out|out on)\b', b['text'], re.I)), default='')
    rm = []
    for r in sorted(rooms.get(art, []), key=lambda r: (r['date'], TIERS.index(r['tier']) if r['tier'] in TIERS else 9)):
        if r['tier'] not in TIERS or r['kind'] != 'first_reach': continue
        if (art, r['date'], r['tier']) in ROOM_HOLD: continue
        if first_rec and r['date'][:4] < first_rec: continue   # Dec 26 (design_studio-1299): no room step before the act's first record
        # Dec 22 (artist_classification-436, Sharon Van Etten): a first reach counts as a step only when the act's typical top room
        # (year_tier) reaches that tier in that year or later. A one-off peak, often a support slot or a shared bill, is not a step.
        # Dec 26: from room steps v7 on, Artist Classification has already taken out every theater or bigger step the act did not headline
        # (artist_classification-609), so those stand as they come (Viagra Boys at the Avicii Arena, Nov 2025); clubs and halls keep the test.
        # An amphitheater or arena also needs the act's typical room to have been a theater at some point: a small act in an arena was a guest there.
        if TIERS.index(r['tier']) > TIERS.index('Theaters') and not any(q['kind'] == 'year_tier' and q['tier'] in TIERS and TIERS.index(q['tier']) >= TIERS.index('Theaters') for q in rooms.get(art, [])): continue
        if TIERS.index(r['tier']) < TIERS.index('Theaters') and not any(q['kind'] == 'year_tier' and q['tier'] in TIERS and TIERS.index(q['tier']) >= TIERS.index(r['tier']) and q['date'][:4] >= r['date'][:4]
                   for q in rooms.get(art, [])): continue
        rm.append({'date': r['date'], 'tier': TIERS.index(r['tier']), 'word': r['tier'], 'label': 'Now playing ' + r['tier'].lower(),
                   'evidence_venue': r['venue'], 'first': True, 'kind': 'room_step', 'art_id': art})
    # v2: each beat says which glyph the master draws in its ring, and which words print bold (titles, chart places)
    for b in beats:
        b['glyph'] = glyph_of(b); b['bold'] = bold_of(b)
        b['line'] = line_of(b); b['ital'] = ital_of(b)
        if b['kind'] == 'list' and b['line'] and not b.get('copy_text'): b['line'] = no_shops(b['line'])   # Dec 21 (Zale 14:27): no local record-store lists unless it's a major one
        # show: what the painter prints. The master prints Copy's short lines; a raw fact prints only when it is checked, dated,
        # not a repeat and short enough to read as one beat. Future beats print only when a second source confirmed them.
        b['show'] = (b['kind'] == 'pickathon' and not b['dup_of']) or bool(b['line']) and not b['dup_of'] and b.get('printable', True) is not False and (b['kind'] == 'pickathon' or bool(b['copy_text']) or b['checked'] == 'yes')
    # Dec 23 (design_studio-533: Viagra Boys' Street Worms debut twice): one record, one beat a year. When two shown record beats of a
    # year name the same title, the one with the month (then the longer line) stays; the other is marked a repeat.
    _rec = [b for b in beats if b.get('show') and glyph_of(b) == 'record' and b['kind'] not in ('pickathon', 'list')]
    for a_ in _rec:
        t_ = (a_.get('ital') or [''])[0].strip()
        if len(t_) < 4 or a_.get('dup_of'): continue
        for b_ in _rec:
            if b_ is a_ or b_.get('dup_of') or b_['y'] != a_['y'] or t_.lower() not in (b_.get('line') or '').lower(): continue
            lose = a_ if (len(a_['date']), len(a_.get('line') or '')) < (len(b_['date']), len(b_.get('line') or '')) else b_
            keep = b_ if lose is a_ else a_
            lose['dup_of'] = keep.get('source') or keep['date']; lose['show'] = False
    # the first room tier is where the line starts: no step is drawn for it (the master opens on the first color, then "Now playing theaters")
    if rm: rm[0]['baseline'] = True
    return {'art_id': art, 'name': name, 'slug': slug or '', 'built': TODAY, 'rules': 'tl_feed v3.5 (one beat per record a year; visits join by page slug: The/accents folded; every visit shows; sustained room steps only; room steps first reach only, baseline flagged; glyph, line, bold, ital, show per beat; record-shop lists dropped)', 'pickathon': sorted(int(y) for y in visits),
            'sources': {'career_points': 'sha ' + sha(CP), 'room_steps': os.path.basename(RS) + ' sha ' + sha(RS),
                        'shelf_copy': os.path.basename(SC) + ' sha ' + sha(SC), 'shelf_page': 'lx/a/%s.html' % slug if slug else ''},
            'counts': {'beats': len(beats), 'repeats': sum(1 for b in beats if b['dup_of']), 'rooms': len(rm), 'first_reach': sum(1 for r in rm if r['first']),
                       'with_copy_text': sum(1 for b in beats if b['copy_text'])},
            'story': STORY.get(art), 'beats': beats, 'rooms': rm}


def main():
    args = sys.argv[1:]
    if not args: sys.exit(__doc__)
    pts, rooms, copy = load()
    byslug = {}
    for a, r in copy.items(): byslug[nk(r['act'])] = (a, r['act'])
    targets = []
    if args == ['--all']:
        for s, (a, n) in byslug.items(): targets.append((a, n, page_slug(n)))
        # Dec 19: every ART in Copy's live story file gets a record too, even without a Dec 15 shelf_copy row (Bill Callahan, Califone...)
        have = {x[0] for x in targets}
        for a, st in STORY.items():
            if a in have: continue
            n = (st.get('subject') or '').strip()
            if not n: continue
            targets.append((a, n, page_slug(n)))
        # Dec 23 (project rule 11: every subject on a lineup has one timeline): an act with career points or an artist page
        # gets its timeline even before Copy has written its row (Yo La Tengo, Neko Case, Future Islands had none).
        have = {x[0] for x in targets}
        for a in sorted(set(pts) | set(LYEARS)):
            if a in have or a not in ANAME: continue
            sl = page_slug(ANAME[a])
            if a in pts or sl: targets.append((a, ANAME[a], sl))
    else:
        for s in args:
            if s not in byslug: sys.exit('no Copy row for slug ' + s)
            targets.append((byslug[s][0], byslug[s][1], s))
    os.makedirs(OUTDIR, exist_ok=True)
    for a, n, s in targets:
        doc = build(a, n, s, pts, rooms, copy)
        json.dump(doc, open(os.path.join(OUTDIR, a + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(a, n, doc['counts'])


if __name__ == '__main__':
    main()
