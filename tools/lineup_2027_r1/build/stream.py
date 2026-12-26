"""Streaming home data (design/streaming-home-dec7, Zale approved the mockups Dec 7 2026).

A series is a SHOW, a festival year is a SEASON, a song is an EPISODE, the artists are the cast.
build(ARC, ...) reads the live Video Ledger index (stream/video_find_index.csv, Dec 7, with episode_no), the poster crops,
the preview heroes, season lines and season stories, and the Archive's own data (ARC: rows, names, visits, groups)
and returns a small dict (short keys) that stream.js draws. Nothing here types class data: class words come from ARC visits.

Episode array e = [u, a, s, y, k, im, po, sh, sl]
  u video url, a primary line (band / bit / person), s secondary (song / 'with X' / piece), y year,
  k class code ('' | 'D' Discovery | 'L' Legend | 'C' Deep cut), im picture ('' designed tile; 'x.jpg' = tools/lineup_2027_r1/img/x.jpg;
  'y:ID' = YouTube still; anything else a path or url), po object-position ('' = 50% 50%), sh show index, sl artist slug.
"""
import html
import csv, json, os, re, random, unicodedata
from collections import defaultdict, Counter, OrderedDict

HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
IN = HERE + 'stream/'

SESS = ['Slab Sessions', 'Bunny Glade', 'Pumphouse Sessions', 'On The Farm Sessions', 'Edge Sessions',
        'Old Growth Sessions', 'Luna Sessions']   # Dec 17 (Zale, design_studio-460): KEXP's Bunny Glade years are 'Bunny Glade'; Logging Road is folded into Old Growth
ORIG = [('Seriously?', 'Bands doing deadpan comedy bits.'), ('My Pickathon', 'Portraits of the people who make the weekend.'),
        ('Curation Series', 'Chef-led meals on the farm.')]
STAGES = ['Galaxy Barn', 'Woods Stage', 'Lucky Barn', 'Paddock', 'Cherry Hill', 'Grove', 'Treeline Stage', 'Starlight Stage', 'Mt Hood Stage', 'Windmill']
MORE = [('Laugh', 'Stand-up'), ('Spoken', 'Readings and stories from Pickathon’s literary program.'), ('Imagine', 'Storytelling')]
NONMUSIC = {'Seriously?', 'My Pickathon', 'Curation Series', 'Laugh', 'Spoken', 'Imagine'}
OWN = NONMUSIC | {s for s in SESS if s != 'Bunny Glade'}   # kicker reads PICKATHON ORIGINAL
PLACE = {'Woods': 'Woods Stage', 'Lucky': 'Lucky Barn', 'Treeline Stage & Lounge': 'Treeline Stage', 'Tree Line Stage': 'Treeline Stage'}
# no placeholder lines (Zale Dec 7 round 11): a show or season with no Copy Review line shows no line
# tile photos the approved mockup used (site images that are already served), by show
TILE_SITE = {'Galaxy Barn': ('i/pk-galaxy-01.jpg', '40% 50%'), 'Woods Stage': ('i/xp-music-woods-2.jpg', '50% 40%'), 'Lucky Barn': ('i/xp-music-lucky-1.jpg', '60% 50%'),
             'Paddock': ('i/pk-paddock-01.jpg', '50% 50%'), 'Cherry Hill': ('i/xp-music-cherryhill-1.jpg', '50% 50%'), 'Grove': ('i/xp-music-grove-1.jpg', '40% 50%'),
             'My Pickathon': ('i/hb-orchard-1.jpg', '50% 50%'), 'Curation Series': ('i/xp2-food-curation-1.jpg', '50% 50%'), 'Imagine': ('i/xp2-literary-woods-1.jpg', '50% 40%')}
# act-year whose local photo leads a show tile (the mockup's picks)
TILE_ACT = {'Slab Sessions': ('lucius', '2019'), 'Bunny Glade': ('sharonvanetten', '2013'),
            'Pumphouse Sessions': ('billystrings', '2017'), 'On The Farm Sessions': ('tylerchilders', '2019'), 'Edge Sessions': ('coryhenry', '2016'),
            'Old Growth Sessions': ('danielnorgren', '2016'), 'Luna Sessions': ('mandolinorange', '2017'), 'Seriously?': ('macdemarco', '2016')}
TILE_FILE = {'Laugh': ('fd89a85f1f3f.jpg', '50% 35%'), 'Spoken': ('f1deb349cac8.jpg', '50% 35%')}
HERO_CLIP_OK = {'VID-001833', 'VID-002596', 'VID-001103', 'VID-002592'}
HERO_CLIP_DESKTOP_ONLY = {'VID-001833'}
# Dec 12 (Zale 10:52): full sets are quarantined until each is cleared. Playable now: A Concert A Day only. The Flickathon cuts are next in line
# ('A Concert A Day (Flickathon cut)'); every other full set is held. Held full sets may still lend their FRAME as a picture, never play.
FULLSET_PLAY_OK = {'A Concert A Day'}
# Dec 23 (Zale 16:16, 16:47): A Concert A Day plays from Vimeo. Where the Video Ledger marks a Flickathon cut as the same film
# (same_as_vid), the Vimeo cut plays in place of the YouTube upload. Flickathon cuts with no released twin stay held.
ACAD_TWIN_OK = FULLSET_PLAY_OK | {'A Concert A Day (Flickathon cut)'}
PREVIEW_HELD = {'VID-004331', 'VID-001571', 'VID-001574'}  # Zale Dec 7 round 10: soft or tight re-cuts; files kept, tiles keep their picture and don't preview  # Zale Dec 7 round 10: on phones (tall hero) Geese shows its wider still, no clip  # Zale eye-checked Dec 7 (round 9); Viagra Boys VID-002307 held (2.6 s with cuts)
SHOW_CLIP_OK = set()  # show clips approved to play on a show page's hero (tiles preview on hover regardless)
PILLAR = {'VID-001833'}  # hero videos shot 4:3: the 1280 still has side bars, so the hero uses the 640x480 still (no zoom, Zale Dec 7 12:08)  # hero preview clips that passed the eye check (see the hero wiring below)
# Hero card lines that replace the Archive line (Zale Dec 7 01:07, interim until Copy Review row -154). One place, easy to swap.
HERO_LINES = {'geese|2024': 'Two records in when they played Pickathon in 2024. Then a Brit Award and four Grammy nominations, Best New Artist among them.'}
# ^ Copy Review's corrected line (Dec 7) says "played the Woods"; our Geese hero is the Slab 2024 session, so it reads "played Pickathon" (noted for Copy Review)
CHANNELS = [('disc', 'Discoveries', 'They played here early. Look where they went.', ('khruangbin', '2019')),
            ('leg', 'Legends', 'Artists who shaped the music, up close at the farm.', ('tinariwen', '2015')),
            ('deep', 'Deep cuts', 'Musicians’ musicians, worth the search.', ('sudanarchives', '2019'))]
GRAMMY_UNCHECKED = ['Abigail Washburn', 'Anaïs Mitchell', 'Billy Strings', 'Cedric Burnside', 'Cory Henry', 'Leon Bridges', 'Lost Bayou Ramblers', 'Lucy Dacus',
          'Punch Brothers', 'Sturgill Simpson', 'The War on Drugs', 'Thundercat', 'Tyler Childers']
WAIT_NAMES = ['Billy Strings', 'Leon Bridges', 'Big Thief', 'Khruangbin', 'Tyler Childers', 'Black Pumas']
KC = {'Discovery': 'D', 'Legend': 'L', 'Deep cut': 'C'}
# ---- playable embeds (round 11, item D). Vimeo answers 403 to its oEmbed from the site's origin when a video's privacy keeps it off
# other sites; the player then shows "Sorry, because of its privacy settings, this video cannot be played here" (Julia Jacklin, Leadlight).
# stream/vimeo_embed_check_dec7.csv: every Vimeo id Watch used, checked Dec 7 from zaleschoenborn.github.io (200 plays, 403 blocked, 404 gone).
def _vst():
    f = IN + 'vimeo_embed_check_dec22.csv' if os.path.exists(IN + 'vimeo_embed_check_dec22.csv') else IN + 'vimeo_embed_check_dec7.csv'   # Dec 22: re-read from Vimeo's own privacy settings; the Dec 7 oEmbed check had gone stale (1,200 false 403s)
    return {r['vimeo_id']: r['oembed_status'] for r in csv.DictReader(open(f, encoding='utf-8-sig'))} if os.path.exists(f) else {}
VST = _vst()
# Dec 22 (Zale 22:14 "Unlisted"): the 288 usable videos that were public on Vimeo were set to unlisted; their hashes live here
# (read back from the Vimeo API) and are laid over the ledger index rows until Video Catalog carries them itself.
def _vhash():
    f = IN + 'vimeo_unlisted_hashes_dec22.csv'
    return {r['vimeo_id']: r['hash'] for r in csv.DictReader(open(f, encoding='utf-8-sig'))} if os.path.exists(f) else {}
VHASH = _vhash()
def vfix(r):
    u = (r.get('video_url') or '').strip()
    m = re.match(r'https?://(?:www\.)?vimeo\.com/(\d+)/?$', u)
    if m and m.group(1) in VHASH:
        r['video_url'] = 'https://vimeo.com/%s/%s' % (m.group(1), VHASH[m.group(1)]); r['platform_privacy'] = 'unlisted'
    return r
_Y2V = {q['yt_vid']: q for q in csv.DictReader(open(IN + 'yt_to_vimeo_dec23.csv', encoding='utf-8-sig'))} if os.path.exists(IN + 'yt_to_vimeo_dec23.csv') else {}
def y2v(r):
    q = _Y2V.get(r.get('vid'))
    if q and r.get('platform') == 'YouTube':
        r['video_url'] = q['vimeo_url']; r['platform'] = 'Vimeo'; r['platform_privacy'] = q['vimeo_privacy']; r['vimeo_id'] = q['vimeo_id']; r['youtube_id'] = ''
    return r
def rows_idx():
    # Dec 23 (design_studio-1106): videos that weren't filmed at Pickathon never ride a series, shelf or playlist
    _np = {q['vid'] for q in csv.DictReader(open(IN + 'not_pickathon_videos_dec23.csv', encoding='utf-8-sig'))} if os.path.exists(IN + 'not_pickathon_videos_dec23.csv') else set()
    rows = [vfix(r) for r in csv.DictReader(open(IN + 'video_find_index.csv', encoding='utf-8-sig')) if r['vid'] not in _np]
    # Dec 23 (video_catalog-211): the ledger now holds each migrated Vimeo copy as its own row, with the YouTube row pointing at it
    # (same_as_vid). The episode keeps the YouTube row's id, so every picture, crop and order picked for it still applies, and plays
    # the Vimeo copy; the Vimeo row itself is folded in here and not listed twice.
    byvid = {r['vid']: r for r in rows}; folded = set(); confirmed = set()
    for r in rows:
        q = _Y2V.get(r['vid'])
        if not q: continue
        t = byvid.get(r.get('same_as_vid') or '')
        if t and t.get('vimeo_id') == q['vimeo_id'] and t['status'] in ('good', 'primary'):
            r['same_as_vid'] = ''; folded.add(t['vid']); confirmed.add(r['vid'])
            if r['status'] == 'good' and t['status'] == 'primary': r['status'] = 'primary'
        elif (byvid.get(q.get('vimeo_vid') or '') or {}).get('same_as_vid') == r['vid']:
            confirmed.add(r['vid'])
    # Dec 23 18:18 (video_catalog-215): a YouTube play switches to Vimeo only when the Video Ledger says the two are the same film
    # (same_as_vid). My older "same act, year and song" matches paired session songs with stage songs; they no longer switch.
    print('YouTube to Vimeo switches: %d confirmed by the ledger, %d not confirmed and left on YouTube' % (len(confirmed), sum(1 for v in _Y2V if v in byvid and v not in confirmed)))
    return [(y2v(r) if r['vid'] in confirmed else r) for r in rows if r['vid'] not in folded]


def embed_ok(r):
    """(ok, why) for an index row: a YouTube id, or a Vimeo id checked playable here (with its hash when unlisted)"""
    u = (r.get('video_url') or '').strip()
    if r.get('platform') == 'YouTube':
        return bool(re.search(r'(?:[?&]v=|youtu\.be/)[\w-]{11}', u)), 'youtube'
    if r.get('platform') == 'Vimeo':
        m = re.match(r'https?://(?:www\.)?vimeo\.com/(\d+)(?:/(\w+))?', u)
        if not m: return False, 'vimeo url without an id'
        if r.get('platform_privacy') == 'unlisted' and not m.group(2): return False, 'unlisted vimeo without its hash'
        s = VST.get(m.group(1))
        if s is None: return (r.get('status') == 'primary'), 'vimeo not in the Dec 7 check; ledger primary'   # Dec 22 (Zale 15:23, design_studio-1084): Video Catalog's Vimeo-first switch
        return s == '200', 'vimeo ' + s
    return False, 'not youtube or vimeo'


def fold(s):
    s = unicodedata.normalize('NFKD', str(s or '').replace('ı', 'i')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]', '', s.replace('&', 'and'))


def _junk_song(s, names):
    if not s: return True
    l = s.lower().strip()
    if l.startswith('n/a') or l in ('unknown', 'full set', 'seriously?', 'seriously', 'laugh', 'spoken', 'imagine', 'imagine storytelling', 'song', 'live'): return True
    if re.search(r'\bsessions?\b|\bstage\b|\bchannel\b', l): return True
    if re.match(r'(episode|ep\.?)\s*\d', l) or re.search(r's\d\de\d', l) or 'pickathon' in l or 'curation' in l: return True
    if fold(s) in names or any(n and fold(s).startswith(n) for n in names): return True
    return False


def _cut(s):
    s = re.split(r'\s+@|\s+\(live|\s+-\s+live\b|\s+\|\s+', s, flags=re.I)[0]
    return s.strip().strip('-– ').strip()


def music_song(r, canon):
    names = {fold(r['subject_name']), fold(canon)}
    s = _cut((r['song'] or '').strip())
    if not _junk_song(s, names): return s
    t = r['video_title'] or ''
    parts = [p.strip() for p in re.split(r'\s+-\s+', t)]
    for j, p in enumerate(parts[:-1]):
        if any(n and fold(p).startswith(n) for n in names):
            rest = _cut(parts[j + 1])
            if not _junk_song(rest, names) and not re.search(r'(stage|barn|session|woods|grove|channel|series)\b', rest, re.I) and len(rest) < 70:
                return rest
            break
    return ''


BITS = re.compile(r'rapper|not metal|tea ?time|easy, use|flip ?cup|portaparty|cool kicks|rock talk|sun tats|two georges|king of the hill|breaking point|sound ?guy|serious guide|pickathon go|nap monitor|backstage barry|karaoke|juggalos|heart of the heartless|tentsite|sunscreen|porta potty', re.I)
RAW = re.compile(r'broadcast|example|recut|re-cut|sizzle|trailer|teaser|\braw\b|final[ _]cut|sample|_', re.I)


def _strip_series(t, sn):
    t = re.sub(r'^\s*(Seriously\??|My Pickathon|Spoken( Series)?|Imagine|Laugh)\s*(\(S\d+E\d+\)|[*#]?\s*\d+\b)?\s*[-:]?\s*', '', t, flags=re.I)
    t = re.sub(r'\s*(@|\bat\b)\s*pickathon.*$', '', t, flags=re.I)
    t = re.sub(r'\s*-?\s*\b(Seriously\??|My Pickathon|Laugh|Spoken|Imagine)( Storytelling| Series)*\s*$', '', t, flags=re.I)
    return t.strip().strip('-').strip()


def nonmusic_lines(r, sn, known):
    """(primary, secondary) for a non-music episode, or None to leave it out (raw camera files, trailers, duplicates)."""
    t = (r['video_title'] or '').strip()
    if sn == 'Curation Series':
        m = re.search(r'S0(\d)E0(\d)\s*(?:feat\.\s*)?[-\s]+(.*)$', t)
        if not m or re.search(r'trailer|teaser|sizzle|sample', t, re.I): return None
        x = re.sub(r'\s*@\s*pickathon.*$', '', m.group(3), flags=re.I)
        x = re.sub(r'(\s+v\d+|-RS-Cut.*|_FINAL.*|-?Edit.*|-SAMPLE.*)$', '', x, flags=re.I).replace('_', ' ')
        x = re.sub(r'\s+', ' ', x.replace(' - ', ', ')).strip(' -')
        x = re.sub(r'^Ed Sablan-', 'Ed Sablan, ', x).replace('Han Ly Wang Revel', 'Han Ly Wang, Revel')
        if not x or len(x) < 4 or re.fullmatch(r'[\w ]{0,12}', x) and ' ' not in x: return None
        x = x.replace('Chef John Gorham with Jalen N\'Gonda', 'Chef John Gorham with Jalen Ngonda')
        if ' with ' in x:
            a, b = x.split(' with ', 1); return a, 'with ' + b
        return x, ''
    if 'pickathon' not in t.lower() or RAW.search(t): return None
    body = _strip_series(t, sn)
    if not body: return None
    if sn == 'Seriously?':
        if re.match(r'in the crowd at pickathon', t, re.I): body = t.split(' - ', 1)[1].title() if ' - ' in t else ''
        if not body: return None
        band = ''
        m = re.search(r'\s+(?:w/|w-|with|feat\.)\s*(.+)$', body)
        if m: band, body = m.group(1).strip(), body[:m.start()].strip()
        parts = [p.strip() for p in body.split(' - ') if p.strip()]
        if r['art_id'] and not _junk_song(r['song'], {fold(r['subject_name'])}) and fold(r['subject_name']) != 'seriously':
            parts, band = [r['song']], band or r['subject_name']
        if len(parts) >= 2:
            if re.match(r'episode', parts[1], re.I): parts = [parts[0] + ' ' + re.sub(r'(?i)episode\s*0?', '', parts[1])]
            elif parts[0].lower().startswith('serious guide'): parts = [parts[1]]
            elif BITS.search(parts[0]) and not BITS.search(parts[1]): band, parts = band or parts[1], [parts[0]]
            elif BITS.search(parts[1]): band, parts = band or parts[0], [parts[1]]
            elif fold(parts[0]) in known and fold(parts[1]) not in known: band, parts = band or parts[0], parts[1:]
            elif fold(parts[1]) in known: band, parts = band or parts[1], [parts[0]] + parts[2:]
        prim = parts[0] if parts else body
        prim = re.sub(r'Rapper[-./ ]+Not Rapper', 'Rapper Not Rapper', prim, flags=re.I)
        if band and fold(band) in ('aaronross', 'aaronrossandjordanpaladino'): band = ''   # the host, not a band
        return prim, ('with ' + band) if band else ''
    if sn == 'My Pickathon':
        body = body.strip(' -')
        m = re.match(r'^(.*?)\s*\((.*)\)\s*$', body)
        if m: return m.group(1).strip(), m.group(2).replace(' - ', ', ').strip()
        parts = [p.strip() for p in body.split(' - ') if p.strip()]
        body = parts[0] if parts else body
        if ', ' in body: a, b = body.split(', ', 1); return a.strip(), b.strip()
        return body, ''
    # Laugh, Spoken, Imagine: the person first, the piece second
    if re.search(r'spoken word', t, re.I): return None
    parts = [p.strip() for p in body.split(' - ') if p.strip()]
    who = r['subject_name'] if r['art_id'] and fold(r['subject_name']) not in ('spoken', 'laugh', 'imagine') else (parts[0] if parts else '')
    piece = ''
    rest = [p for p in parts if fold(p) != fold(who)]
    if rest and not re.search(r'spoken word|^part \d|^\d+$', rest[0], re.I): piece = rest[0]
    if not who or not who[0].isupper(): return None
    return who, piece


RENAMED_LINES = {'Bunny Glade': "Three summers of KEXP recording sets in the Bunny Glade, 2012 to 2014: Lake Street Dive, Ty Segall, Mac DeMarco and Shakey Graves.",
                 'Old Growth Sessions': "The old logging road, where KEXP recorded in 2015 and Pickathon filmed it as Old Growth from 2016: Charley Crockett, Colter Wall and The Marías."}


def ren_show(sh, y=''):
    """Dec 17 rename: early KEXP (Bunny Glade 2012-14) -> 'Bunny Glade'; KEXP 2015 and Logging Road -> 'Old Growth Sessions'."""
    if sh == 'KEXP at Pickathon': return 'Old Growth Sessions' if str(y)[:4] == '2015' else 'Bunny Glade'
    if sh in ('Logging Road Sessions', 'Logging Road'): return 'Old Growth Sessions'
    return sh


# Copy's series lines (copy_review-360, work/copy_review/watch/watch_series_lines_dec21_draft1.csv, copied into stream/ at build)
SERLINES = {}
try:
    import csv as _csv
    for _r in _csv.DictReader(open(os.path.join(HERE, 'stream', 'watch_series_lines_live.csv'), encoding='utf-8-sig')):
        if (_r.get('show') or '').strip() and (_r.get('series_line') or '').strip(): SERLINES[_r['show'].strip()] = _r['series_line'].strip()
except Exception as _e: print('series lines', _e)

def build(ARC, class_table=None, big=None, has_page=None, seed=None, imgfn=None):
    """ARC: the Archive data dict. big(slug, year) -> a large local picture path for a hero, or None.
    has_page: set of artist slugs with a page under lx/a/. Returns (data, stats)."""
    big = big or (lambda s, y: None)
    has_page = has_page or set()
    names = {fold(n): (n, s) for n, s, ys in ARC['names']}
    slug_name = {s: n for n, s, ys in ARC['names']}
    art2slug = {}
    if class_table and os.path.exists(class_table):
        for r in csv.DictReader(open(class_table, encoding='utf-8')):
            if r.get('art_id') and fold(r['act']) in names: art2slug.setdefault(r['art_id'], names[fold(r['act'])][1])
    # Dec 24: the class table spells some acts another way than the site's artist list (Giant Sand / Giant³ Sand, The Cactus Blossoms),
    # which left their episodes with no artist link. Lineup's name-to-ART lookup (every spelling and alias of an act, one art_id)
    # ties the site's own spelling to the id, so the join is by id, never by a second guess at the name. Ambiguous names are skipped.
    _lk = HERE + 'stream/ART_NAME_LOOKUP_v1.csv'
    if os.path.exists(_lk):
        for r in csv.DictReader(open(_lk, encoding='utf-8-sig')):
            if r.get('art_id') and not (r.get('ambiguous') or '').strip() and fold(r['name_as_written']) in names:
                art2slug.setdefault(r['art_id'].strip(), names[fold(r['name_as_written'])][1])
    visit = {}
    for s, L in ARC['visits'].items():
        for v in L: visit[(s, v[0])] = v
    # Dec 8: lx/classes.json {act|year: class} so the shared player can show class above the band on any page that does not pass one (rebuilt from the visits every build, never edited by hand)
    _cj = {}
    for (s_, y_), v_ in visit.items():
        if v_ and v_[3] in KC and slug_name.get(s_):
            _cj[re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', slug_name[s_]).encode('ascii', 'ignore').decode().lower()) + '|' + str(y_)] = v_[3]
    json.dump(_cj, open(HERE + '../../../lx/classes.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    # rows: card line, styles, first class year, per act
    rowd = {}
    for k, L in ARC['rows'].items():
        for c in L:
            o = rowd.setdefault((names.get(fold(c['n'])) or (None, c['a']))[1], {'l': '', 'g': set(), 'y': '9999', 'k': ''})
            o['g'] |= {g for g in c.get('g') or [] if g}
            if c['y'] < o['y']: o['y'], o['k'], o['l'] = c['y'], c['k'], c.get('l') or ''
    _pst = list(csv.DictReader(open(IN + 'video_posters_v1.csv', encoding='utf-8-sig')))
    tall = {r['vid']: r['video_still_crop_tall'] for r in _pst if r['video_still_crop_tall']}
    still = {r['vid']: r['video_still'] for r in _pst if r['video_still'].startswith('http')}
    vthumb = json.load(open(HERE + 'series_vimeo_thumbs.json')) if os.path.exists(HERE + 'series_vimeo_thumbs.json') else {}
    # ---- the poster rule (skill pickathon-video-posters; Zale Dec 7 07:02): per vid, 1 set_photo > 2 act_year_photo > 3 video_still > 4 designed
    PREPO = HERE + '../../../'
    PDIR = 'tools/lineup_2027_r1/posters/'
    # web copies of Dropbox poster photos: the manifests map dropbox_path -> wp_<md5>.jpg. Only the files Watch uses are copied into
    # the repo (tools/lineup_2027_r1/posters/), from the staging folder (PK_POSTERS_IN) when the repo does not have them yet.
    MAN = {}
    PIN = os.environ.get('PK_POSTERS_IN', '/home/claude/stream_inputs/posters/')
    for mf in (IN + 'posters_manifest.csv', IN + 'posters_manifest_setphotos.csv'):
        if os.path.exists(mf):
            for r in csv.DictReader(open(mf, encoding='utf-8-sig')):
                if r.get('status', 'ok') == 'ok': MAN[r['dropbox_path']] = r['file']
    USED = set()
    def mfile(dp):
        f = MAN.get(dp)
        if not f: return ''
        if not os.path.exists(PREPO + PDIR + f):
            if not os.path.exists(PIN + f) or os.path.getsize(PIN + f) == 0: return ''   # an empty export (one, Dec 7) is skipped
            import shutil; os.makedirs(PREPO + PDIR, exist_ok=True); shutil.copy(PIN + f, PREPO + PDIR + f)
        USED.add(f); return PDIR + f
    POST = {r['vid']: r for r in _pst}
    def crop(c, d='50% 50%'):
        c = (c or '').strip()
        if re.fullmatch(r'\d+(\.\d+)?,\d+(\.\d+)?', c): x, y = c.split(','); return '%s%% %s%%' % (x, y)
        if re.fullmatch(r'\d+%\s+\d+%', c): return c
        return d
    def local(path, w=640):
        if not path: return ''
        if path.startswith('/'): path = mfile(path)
        if not path: return ''
        if imgfn:
            try: return imgfn(path, w) or ''
            except Exception: return ''
        return path if os.path.exists(PREPO + path) or path.startswith(('i/', 'ext/')) else ''
    # Watch picture picks (Zale by eye, round 9; stream/watch_picture_overrides.csv, also in Dropbox for Video Catalog to merge into the Ledger)
    # Dec 9: set photos Photo Catalog's eye pass rejected (photo_catalog-92); these tiles use the clip's own still
    # Dec 9 (Zale): where no catalog photo of the session listing exists, the tile uses the best frame of the video, picked by eye (never a logo or title card); the picks also go to Video Catalog for the Ledger
    FPICK = {r['vid']: r for r in csv.DictReader(open(IN + 'watch_frame_picks_dec9.csv', encoding='utf-8-sig'))} if os.path.exists(IN + 'watch_frame_picks_dec9.csv') else {}
    CROPKEEP = {r['picfile'] for r in csv.DictReader(open(IN + 'watch_crop_keep_dec9.csv', encoding='utf-8-sig'))} if os.path.exists(IN + 'watch_crop_keep_dec9.csv') else set()   # Dec 9 eye check: the face finder picked the wrong person
    FSTILL = {r['vid'] for r in csv.DictReader(open(IN + 'watch_force_still_dec9.csv', encoding='utf-8-sig'))} if os.path.exists(IN + 'watch_force_still_dec9.csv') else set()
    WRONGP = {r['vid'] for r in csv.DictReader(open(IN + 'watch_wrong_place_dec8.csv', encoding='utf-8-sig'))} if os.path.exists(IN + 'watch_wrong_place_dec8.csv') else set()
    WOVR = {r['vid']: r for r in csv.DictReader(open(IN + 'watch_picture_overrides.csv', encoding='utf-8-sig'))} if os.path.exists(IN + 'watch_picture_overrides.csv') else {}
    # Video Catalog's stored Vimeo stills (video_still_file, 1280x720): web copies in tools/lineup_2027_r1/stills/, only the ones Watch uses,
    # from the staged pack (PK_STILLS_IN) when the repo does not have them yet; used instead of i.vimeocdn.com
    SDIR = 'tools/lineup_2027_r1/stills/'
    SIN = os.environ.get('PK_STILLS_IN', '/tmp/sbw/stills/stills/')
    def stillfile(r):
        f = (r.get('video_still_file') or '').split('/')[-1]
        if not f: return ''
        if not os.path.exists(PREPO + SDIR + f):
            if not os.path.exists(SIN + f) or not os.path.getsize(SIN + f): return ''
            from PIL import Image as _I
            os.makedirs(PREPO + SDIR, exist_ok=True); _im = _I.open(SIN + f).convert('RGB')
            if _im.width > 960: _im = _im.resize((960, round(_im.height * 960 / _im.width)), _I.LANCZOS)
            _im.save(PREPO + SDIR + f, quality=80, optimize=True, progressive=True)
        USED_ST.add(f); return SDIR + f
    USED_ST = set()
    def poster(vid, session, w=1080):
        """(im, wide crop, tall crop, level) from the poster file for this vid or its same_as twins; level 0 = no row"""
        if vid in WOVR:
            o_ = WOVR[vid]; f_ = local(o_['file'], w)
            if f_: return f_, o_['pos_wide'] or '50% 50%', o_['pos_tall'] or o_['pos_wide'] or '50% 50%', 1
        rows_ = [POST[v] for v in [vid] + TWINS.get(vid, []) if v in POST]
        if not rows_: return '', '', '', 0
        # video_catalog-69/-72 (Dec 7): poster_pick = set_photo | video_still | none yet. A set photo only where it was checked to be
        # from that listing; act_year_photo is no longer a poster pick. Older files without the column: set photos marked picked.
        for r in ([] if vid in FSTILL else rows_):
            pp = r.get('poster_pick')
            if r['set_photo'] and (pp == 'set_photo' if pp is not None else r['set_photo_status'] == 'picked'):
                f = local(r['set_photo'], w)
                if f: return f, crop(r['set_photo_crop']), crop(r['set_photo_crop_tall'], crop(r['set_photo_crop'])), 1
                st['set photo without a web copy yet (placeholder: next level)'] += 1
        for r in rows_:
            vs = r['video_still'] or ''
            m = re.search(r'i\.ytimg\.com/vi/([\w-]{11})/', vs)
            if m:
                fp = FPICK.get(vid)
                if fp and fp['youtube_id'] == m.group(1): return 'y:' + m.group(1) + '/' + fp['frame'], fp['crop_wide'], fp['crop_tall'], 3
                return 'y:' + m.group(1), '50% 50%', crop(r['video_still_crop_tall']), 3
            if vs.startswith('http'):
                sf = stillfile(r)
                if sf: return local(sf, w) or vs, '50% 50%', crop(r['video_still_crop_tall']), 3
                return vs, '50% 50%', crop(r['video_still_crop_tall']), 3
        return '', '', '', 4
    # Dec 9: face-based tall crop for photos with no crop of their own (cached; cv2 Haar faces; x% from the faces' center, y% a little above)
    _FCP = IN + 'facecrop_cache.json'
    _FC = json.load(open(_FCP)) if os.path.exists(_FCP) else {}
    def facecrop(fn):
        if fn in _FC: return _FC[fn]
        pth = PREPO + 'tools/lineup_2027_r1/img/' + fn; v = ''
        try:
            import cv2
            im_ = cv2.imread(pth)
            if im_ is not None:
                g = cv2.cvtColor(im_, cv2.COLOR_BGR2GRAY); h_, w_ = g.shape
                cc = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
                fs = cc.detectMultiScale(g, 1.12, 5, minSize=(max(16, w_ // 30),) * 2)
                if len(fs):
                    fs = sorted(fs, key=lambda f: -f[2] * f[3])[:3]
                    cx = sum(x + fw / 2 for x, y, fw, fh in fs) / len(fs) / w_; cy = sum(y + fh / 2 for x, y, fw, fh in fs) / len(fs) / h_
                    v = '%d%% %d%%' % (round(cx * 100), max(0, min(100, round(cy * 100 - 5))))
        except Exception: v = ''
        _FC[fn] = v; return v
    TWINS = defaultdict(list)
    for r in rows_idx():
        if r['same_as_vid']: TWINS[r['vid']].append(r['same_as_vid']); TWINS[r['same_as_vid']].append(r['vid'])
    plev = Counter()
    PROV = []
    CROPFIX = []
    # ---- Home's "Before they were big" sets (Zale Dec 7 07:28): Watch's featured slots never use them. A Home set = act + year + set
    # (set_id, or art+year+ply), every copy: same_as twins and the unlinked copies listed in stream/home_sets.csv
    IDX = {r['vid']: r for r in rows_idx()}
    HOME_V = set(); HOME_K = set(); HOME_ACTS = set()
    hf = IN + 'home_sets.csv'
    if os.path.exists(hf):
        for r in csv.DictReader(open(hf, encoding='utf-8-sig')):
            v = r['vid']; HOME_V.add(v); HOME_V.update(TWINS.get(v, [])); HOME_ACTS.add(fold(r['act']))
            x = IDX.get(v)
            if x:
                if x['set_id']: HOME_K.add(('set', x['set_id']))
                if x['ply_id']: HOME_K.add(('ply', x['art_id'].split(';')[0].strip(), x['year'], x['ply_id']))
    def is_home(vid):
        if vid in HOME_V or any(t in HOME_V for t in TWINS.get(vid, [])): return True
        x = IDX.get(vid)
        if not x: return False
        return ('set', x['set_id']) in HOME_K or ('ply', x['art_id'].split(';')[0].strip(), x['year'], x['ply_id']) in HOME_K
    HOME_ARTS = {IDX[v]['art_id'].split(';')[0].strip() for v in HOME_V if v in IDX}
    def home_artist(vid):   # Zale Dec 7 07:38: no artist from Home's cards on a featured slot, unless the video is a session
        x = IDX.get(vid)
        return bool(x) and x['art_id'].split(';')[0].strip() in HOME_ARTS and ren_show(x['series_name'], x['year']) not in SESS
    def avoid(vid): return is_home(vid) or home_artist(vid)
    SWAPS = []
    spk = {}
    spf = HERE + 'series_stage_picks.csv'
    if os.path.exists(spf):
        for r in csv.DictReader(open(spf, encoding='utf-8')): spk[(r['art_id'], r['year'], r['ply_id'])] = (r['file'], r['stage'])
    known = set(names)

    rows = rows_idx()
    st = Counter()
    shows = OrderedDict()
    for sn in SESS: shows[sn] = 'ses'
    for sn, _ in ORIG: shows[sn] = 'orig'
    for sn in STAGES: shows[sn] = 'stage'
    for sn, _ in MORE: shows[sn] = 'more'
    shows['_'] = 'none'   # songs with no listed series or stage: artist view and channels only
    SHI = {sn: i for i, sn in enumerate(shows)}
    raw = defaultdict(list)
    # place-years (ids_draft/PLY_draft_v4_ids.csv, copied into stream/): ply_id -> place (plc_id) and that year's name
    PLYT = {}
    for pf in sorted(f for f in os.listdir(IN) if re.fullmatch(r'PLY_draft_v\d+_ids\.csv', f))[-1:]:
        for r in csv.DictReader(open(IN + pf, encoding='utf-8-sig')): PLYT[r['ply_id']] = r
    def stage_alias(nm_):
        n_ = (nm_ or '').strip()
        if not n_: return ''
        if re.search(r'cabaret', n_, re.I): return 'Starlight Stage'
        if re.search(r'mountain ?view|fir meadows?|mountain stage|mt\.? ?hood|mount hood', n_, re.I): return 'Mt Hood Stage'
        p_ = PLACE.get(n_, n_)
        return p_ if p_ in STAGES else ''
    # a place belongs to the stage show its most recent stage name maps to; Fir Meadows (PLC-0013) shares the Mt Hood show with
    # Mountain View (Zale 15:52: "we had two main stages ... keep it simple, all under Mt Hood")
    PLC2SHOW = {}
    for plc in {r['plc_id'] for r in PLYT.values() if r['plc_id']}:
        rs = sorted((r for r in PLYT.values() if r['plc_id'] == plc), key=lambda r: r['year'], reverse=True)
        for r in rs:
            a_ = stage_alias(r['name_that_year'])
            if a_: PLC2SHOW[plc] = a_; break
    def plylabel(py):
        n_ = re.sub(r'\s*\(.*\)$', '', py['name_that_year']).strip()
        if '&' in n_ and py.get('plc_key'): return py['plc_key'].replace('-', ' ').title()   # a shared map label: the place's own name
        return n_
    NAMEALIAS = []
    EMB = []
    BYSONG = defaultdict(list)
    for x in rows:
        if x['status'] in ('primary', 'good') and x['form'] == 'song' and x['art_id'] and fold(x['song']):
            BYSONG[(x['art_id'].split(';')[0].strip(), x['year'], fold(x['song']))].append(x)
    def alt_for(r):
        # a playable copy of the same film: its same_as twins first, then another upload of the same act, year and song; YouTube first
        c = [IDX[v] for v in TWINS.get(r['vid'], []) if v in IDX]
        if r['art_id'] and fold(r['song']): c += BYSONG.get((r['art_id'].split(';')[0].strip(), r['year'], fold(r['song'])), [])
        c = [x for x in c if x['vid'] != r['vid'] and x['status'] in ('primary', 'good') and embed_ok(x)[0]]
        c.sort(key=lambda x: (x['platform'] != 'Vimeo', x['vid']))   # Dec 22: our Vimeo copy first (Zale 15:23)
        return c[0] if c else None
    for r in rows:
        if r['status'] not in ('primary', 'good'): continue
        if r['same_as_vid']: st['skip copy (same_as_vid)'] += 1; continue
        if r['platform_privacy'] not in ('public', 'unlisted') or r['platform'] not in ('YouTube', 'Vimeo') or not r['video_url']: st['skip not a video'] += 1; continue
        sn = r['series_name']; form = r['form']
        sn = ren_show(sn, r['year'])   # Dec 17 (Zale, design_studio-460)
        if sn == 'Natural Beardy Sessions': sn = 'On The Farm Sessions'   # Zale Dec 9: Natural Beardy's 2011-2013 clips are seasons of On The Farm Sessions
        _edge = 'Edge' in (r['place_that_year'], r.get('place_as_named'))   # Zale Dec 23 15:43: outside session clips are the Edge, even the earliest
        if sn == 'Pumphouse Sessions' and _edge: sn = 'Edge Sessions'
        if sn == 'Live and Breathing': sn = 'Edge Sessions' if _edge else 'Pumphouse Sessions'   # Zale Dec 8: Live and Breathing is not a show; its clips are seasons of Pumphouse (2010-2015) and Edge (2015)
        ok, why = embed_ok(r)
        if not (r['year'].isdigit() and (form in ('song', 'film') if sn in NONMUSIC else form == 'song') and (sn in NONMUSIC or sn in SESS or not sn)): ok = True   # left out below anyway
        if not ok:
            alt = alt_for(r)
            if alt:
                EMB.append((r['vid'], r['subject_name'], r['year'], sn or r['place_that_year'], r['video_url'], why, 'plays ' + alt['vid'] + ' ' + alt['video_url']))
                r = dict(r, video_url=alt['video_url'], platform=alt['platform'], platform_privacy=alt['platform_privacy'])
                if not r['series_name'] and not alt['series_name'] and (alt['ply_id'] or alt['place_that_year']):   # the copy that plays says where it was filmed (round 14)
                    r.update(ply_id=alt['ply_id'], place_that_year=alt['place_that_year'], place_as_named=alt['place_as_named'])
                st['embed blocked: plays a playable copy'] += 1
            else:
                EMB.append((r['vid'], r['subject_name'], r['year'], sn or r['place_that_year'], r['video_url'], why, 'dropped: no playable copy'))
                st['embed blocked: dropped (no playable copy)'] += 1; continue
        place = PLACE.get(r['place_that_year'], r['place_that_year'])
        # round 14 (Zale Dec 7 15:52): a stage show groups by place-year (ply_id -> place), not by the name string; a row with no
        # ply_id falls back to its place name through the aliases (Mountain View, Fir Meadows, Mountain Stage, Mt Hood -> Mt Hood Stage;
        # anything named Cabaret -> Starlight Stage), listed in stats 'stage by name alias'
        pl_lab = ''
        py = PLYT.get(r['ply_id'].strip()) if r['ply_id'] else None
        if py and PLC2SHOW.get(py['plc_id']):
            place = PLC2SHOW[py['plc_id']]; pl_lab = plylabel(py)
        else:
            nm_ = r['place_that_year'] or r['place_as_named']
            al = stage_alias(nm_)
            if al and not r['place_that_year'] and al not in ('Mt Hood Stage', 'Starlight Stage'): al = ''   # a bare place_as_named only for the Mt Hood names and Cabaret (Zale 15:52)
            if al and (al != place):
                place = al
                if not sn and form == 'song': NAMEALIAS.append((r['vid'], r['year'], r['subject_name'], r['place_that_year'], r['place_as_named'], al))
            if al: pl_lab = '' if fold(nm_) == fold(al) else re.sub(r'\s*\(.*\)$', '', nm_).strip()
        if pl_lab and fold(pl_lab) == fold(place): pl_lab = ''
        if sn in NONMUSIC:
            if form not in ('song', 'film'): st['skip form %s on %s' % (form, sn)] += 1; continue
            if not r['year'].isdigit(): st['skip no year (%s)' % sn] += 1; continue
            show = sn
        else:
            if form != 'song': continue
            if not r['year'].isdigit(): st['skip music no year'] += 1; continue
            if sn in SESS: show = sn
            elif not sn and place in STAGES: show = place
            elif not sn: show = '_'
            else: continue
        if pl_lab and show in STAGES: r = dict(r, _pl=pl_lab)
        raw[show].append(r)
    TITLE = {}
    eps = []
    tiles = Counter()
    PICB = {}   # picture bucket per vid: 'b' a photo (by eye, hand-picked, set photo), 'c' a video still, 'd' designed
    for show, L in raw.items():
        nm = show in NONMUSIC
        L.sort(key=lambda r: (r['year'], int(r['episode_no']) if r['episode_no'].isdigit() else 999, r['vid']))
        seen = set()
        for r in L:
            u = r['video_url'].strip()
            slug = art2slug.get(r['art_id'].split(';')[0].strip()) or (names.get(fold(r['subject_name'])) or (None, None))[1] or ''
            canon = slug_name.get(slug) or r['subject_name']
            if nm:
                pr = nonmusic_lines(r, show, known)
                # Dec 23 (Zale: Curation is thin): a finished film whose Vimeo file name does not read ("Curation - FINAL CUT",
                # "Curation S02E03 ... v05") takes its title and subject from the published YouTube copy the ledger ties to it
                for t_ in TWINS.get(r['vid'], []):
                    x_ = IDX.get(t_)
                    if not (x_ and x_.get('video_title') and x_.get('platform') == 'YouTube'): continue
                    p2 = nonmusic_lines(dict(r, video_title=x_['video_title'], subject_name=x_['subject_name'] or r['subject_name'], song=x_.get('song') or r.get('song', '')), show, known)
                    if p2 and (not pr or len(''.join(p2)) > len(''.join(pr))):
                        pr = p2; st['title read from the YouTube twin (%s)' % show] += 1
                    break
                if not pr or re.fullmatch(r'\*?\d+[a-z]?', pr[0].strip()): st['skip raw or trailer (%s)' % show] += 1; continue
                a, s = pr; k = ''
                key = (r['year'], fold(a), fold(re.sub(r'^with (the )?', '', s, flags=re.I))[:8])
                # an act named in a Seriously? bit keeps its slug for search
                if show == 'Seriously?' and s.startswith('with '):
                    slug = (names.get(fold(s[5:])) or (None, ''))[1] or slug
            else:
                a, s = canon, music_song(r, canon)
                key = (r['year'], slug or fold(canon), fold(s)) if s else (r['year'], u)   # a song filmed twice (two uploads) shows once
                v = visit.get((slug, r['year']))
                k = KC.get(v[3], '') if v else ''
            if key in seen or (r['year'], u) in seen: st['skip duplicate (%s)' % ('non-music' if nm else 'music')] += 1; continue
            seen.add(key); seen.add((r['year'], u))
            # picture (Dec 7 round 5): music outside sessions: (1) the old Archive's hand-picked photo of that act-year (year reels, tours,
            # artist reels, Archive picks), (2) poster_pick, (3) designed tile. Sessions: poster_pick only, else designed.
            im, po, b = '', '', 'd'
            sess = show in SESS
            v0 = visit.get((slug, r['year'])) if slug and not sess and show not in NONMUSIC else None
            pim, pw, ptl, lev = poster(r['vid'], sess)
            tu = r['thumb_url'] or vthumb.get(u, '')
            if r['vid'] in WOVR and lev == 1:
                im, po, b, lev = pim, ptl or pw, 'b', 'picked by eye'   # Dec 9: episode tiles are 4:5, so the tall crop
            elif lev == 1:   # Dec 12 (Zale 11:11): a photo from that listing, a session included, is the picture every time
                im, po, b, lev = pim, ptl or pw, 'b', 'set_photo'
            elif v0 and v0[1] and r['vid'] not in WRONGP:   # Dec 8 audit: the act-year photo is from a different place than this clip
                im, po, b, lev = v0[1].split('/')[-1], v0[2], 'b', 'hand-picked'
            elif lev in (1, 3):
                im, po, b = pim, ptl or pw, ('b' if lev == 1 else 'c'); lev = {1: 'set_photo', 3: 'video_still'}[lev]
            elif lev == 0 and tu:   # no poster row at all: the index's own video thumbnail
                m = re.search(r'i\.ytimg\.com/vi/([\w-]{11})/', tu)
                fp = FPICK.get(r['vid']) if m else None
                if fp and fp['youtube_id'] == m.group(1): im, po, b, lev = 'y:' + m.group(1) + '/' + fp['frame'], fp['crop_tall'], 'c', 'video_still (index)'
                else: im, b, lev = (('y:' + m.group(1)) if m else tu), 'c', 'video_still (index)'
            else: lev = 'designed'
            if lev in ('set_photo', 'picked by eye', 'hand-picked') and im and '/' not in im:
                _fc = '' if (im in CROPKEEP and po and po != '50% 50%') else facecrop(im)
                if _fc:
                    _px = re.match(r'\s*(\d+)%', po or '')
                    if not po or po == '50% 50%' or not _px or abs(int(_px.group(1)) - int(_fc.split('%')[0])) > 15:
                        CROPFIX.append([r['vid'], show, r['year'], a, s, (POST.get(r['vid'], {}) or {}).get('set_photo_pho_id', ''), im, po or '', _fc]); po = _fc   # Dec 9 (Zale: 'I don't see the performer'): photos without a tall crop are framed on the faces found
            plev[('session' if sess else 'other', lev)] += 1
            try:   # audit trail (Dec 8): which picture each tile uses and where it came from
                _pr = POST.get(r['vid'], {})
                _src = (v0[1] if (v0 and v0[1] and lev == 'hand-picked') else (_pr.get('set_photo') if lev == 'set_photo' else (_pr.get('video_still') or tu)))
                PROV.append([r['vid'], show, r['year'], a, s, (_pr.get('place_that_year') or r.get('place_that_year') or ''), lev, _src, _pr.get('set_photo_pho_id', ''), pim and pim[:60]])
            except Exception: pass
            tiles[b] += 1; PICB[r['vid']] = b; TITLE[r['vid']] = r.get('video_title') or ''
            eps.append([u, a, s, r['year'], k, im, '' if po in ('50% 50%',) else po, SHI[show], slug, show, int(r['episode_no']) if r['episode_no'].isdigit() else 999, r['vid'], r.get('_pl', '')])
    # Seriously?: a bare bit is a copy when the same season has it with its band
    DUPS = ('Seriously?', 'Spoken', 'Imagine')   # and a bare reading is a copy when the same person has it with its title
    withb = {(e[9], e[3], fold(e[1])) for e in eps if e[9] in DUPS and e[2]}
    n0 = len(eps); eps = [e for e in eps if not (e[9] in DUPS and not e[2] and (e[9], e[3], fold(e[1])) in withb)]
    st['skip duplicate (non-music)'] += n0 - len(eps)
    # Dec 23 (Zale 01:12 + 01:20 "Every"): every session series features ONE song per artist per season, our own Vimeo copy first
    # (then a song with a set photo, then the ledger's episode order). The other songs keep their session name (e[9]) and stay in the
    # artist's archive, but move to the '_' show so no series season lists them.
    # Dec 23 (Zale 15:04, 16:27; video_catalog-210, -211): a series and the epic playlists feature OUR video; a partner's video
    # (KEXP, Live and Breathing, Natural Beardy) is featured only when it is the act's only one there. Maker is read from the ledger.
    def _partner(i):
        return 0 if ((IDX.get(eps[i][11]) or {}).get('maker') or 'Pickathon') == 'Pickathon' else 1
    _feat = {}; ARCH = {}
    for i, e in enumerate(eps):
        # Dec 23 17:45 (Zale: 'one subject per series per season'): the rule now covers every series, stages and non-music too
        if e[9] != '_' and (e[8] or e[1]): _feat.setdefault((e[9], e[3], e[8] or fold(e[1])), []).append(i)
    _alt = []
    for k_, L_ in _feat.items():
        if len(L_) < 2: continue
        L_.sort(key=lambda i: (_partner(i), 0 if 'vimeo.com' in eps[i][0] else 1, 0 if PICB.get(eps[i][11]) == 'b' else 1, eps[i][10], i))
        for i in L_[1:]:
            _alt.append([eps[i][11], k_[0], k_[1], eps[i][1], eps[i][2], eps[i][0], eps[L_[0]][11], eps[L_[0]][2], eps[L_[0]][0]])
            ARCH[eps[i][11]] = eps[i][9]; eps[i][7] = SHI['_']; eps[i][9] = '_'
    try:
        with open(IN + 'session_one_per_artist_dec23.csv', 'w', newline='', encoding='utf-8') as _fo:
            _w = csv.writer(_fo); _w.writerow(['vid_moved_to_archive', 'series', 'year', 'act', 'song', 'url', 'featured_vid', 'featured_song', 'featured_url']); _w.writerows(_alt)
    except Exception: pass
    st['session songs moved to the artist archive (one per artist per season)'] += len(_alt)
    # order: show, season, episode_no
    eps.sort(key=lambda e: (e[7], e[3], e[10]))
    vid_ix = {e[11]: i for i, e in enumerate(eps)}

    # ---------- Dec 12 (Zale 10:52): no clapboard, logo, title-card, blurred or empty frame stands for a song. The frames eye-checked bad
    # (stream/bad_stills_dec12.csv) give way, in his order: (1) a photo of the act that summer, (2) a good frame of another of their videos
    # that summer, a held full set's frame included (only its picture is used), (3) their portrait from that summer, (4) the designed tile.
    BADST = {}
    if os.path.exists(IN + 'bad_stills_dec12.csv'):
        BADST = {r['image']: r['reason'] for r in csv.DictReader(open(IN + 'bad_stills_dec12.csv', encoding='utf-8-sig'))}
    PCAY = {}
    _stp = HERE + 'ext/settiles/set_tile_photos_dec11.csv'
    if os.path.exists(_stp):
        for r_ in csv.DictReader(open(_stp, encoding='utf-8')):
            if r_['kind'] != 'set' and os.path.exists(HERE + 'ext/settiles/%s.jpg' % r_['pho_id']):
                PCAY.setdefault((fold(r_['act']), r_['year']), (('ext/settiles/%s.jpg' % r_['pho_id']), r_['kind']))
    FSTH = {}   # frames of every full set (held ones too), by act and year, only as pictures
    for r_ in IDX.values():
        if (r_.get('form') or '') == 'full set' and r_['status'] in ('good', 'primary') and r_['year'].isdigit():
            pim_, pw_, ptl_, lev_ = poster(r_['vid'], False)
            if pim_ and lev_ in (1, 3) and pim_ not in BADST: FSTH.setdefault((r_['art_id'] or fold(r_['subject_name']), r_['year']), []).append((pim_, ptl_ or pw_, lev_))
    BADFIX = []
    for e in eps:
        if not e[5] or e[5] not in BADST or e[9] in NONMUSIC: continue
        old = e[5]; nim = npo = None; how = 'designed tile'
        ses_ = e[9] in SESS   # Dec 12 (Zale 22:47): a session tile is a photo from that session or a frame of a session video, never a stage photo
        v0 = visit.get((e[8], e[3])) if e[8] and not ses_ else None
        if v0 and v0[1] and e[11] not in WRONGP: nim, npo, how = v0[1].split('/')[-1], v0[2], 'photo of them that summer'
        if not nim:
            for e2 in eps:
                if e2 is not e and e2[8] and e2[8] == e[8] and e2[3] == e[3] and e2[5] and e2[5] not in BADST and e2[9] not in NONMUSIC and (not ses_ or e2[9] == e[9]):
                    nim, npo, how = e2[5], e2[6], 'frame of another of their videos that summer' + (' (same session)' if ses_ else ''); break
        if not nim and not ses_:
            r0 = IDX.get(e[11]) or {}
            for fim, fpo, flev in FSTH.get((r0.get('art_id') or fold(e[1]), e[3]), []):
                nim, npo, how = fim, fpo, 'frame of their full set that summer (picture only)'; break
        if not nim and not ses_:
            pc_ = PCAY.get((fold(e[1]), e[3]))
            if pc_ and imgfn:
                try: nim, npo, how = imgfn(pc_[0], 640), '50% 30%', 'their portrait that summer'
                except Exception: nim = None
        e[5], e[6] = (nim or ''), (npo or '')
        PICB[e[11]] = 'b' if how.startswith(('photo', 'their portrait')) else ('c' if nim else 'd')
        BADFIX.append([e[11], e[9], e[3], e[1], e[2], old, BADST[old], how, nim or ''])
    # Dec 12 (Zale 22:47): session episodes whose picture was a bad still or a photo from another place take a frame of the session video,
    # picked by eye (stream/watch_session_frames_dec12.csv: vid, image, crop_tall, why); 'designed' leaves the designed tile until Video Catalog
    # supplies a good frame. These win over set photos too (Edge 2022: the set photos were Pumphouse portraits, catalog PLY-00276).
    SFR = {r['vid']: r for r in csv.DictReader(open(IN + 'watch_session_frames_dec12.csv', encoding='utf-8-sig'))} if os.path.exists(IN + 'watch_session_frames_dec12.csv') else {}
    for e in eps:
        fr_ = SFR.get(e[11])
        if not fr_ or e[9] not in SESS: continue
        old = e[5]; e[5], e[6] = ('' if fr_['image'] == 'designed' else fr_['image']), ('' if fr_['image'] == 'designed' else fr_['crop_tall'])
        PICB[e[11]] = 'c' if e[5] else 'd'
        BADFIX.append([e[11], e[9], e[3], e[1], e[2], old, fr_['why'], 'session frame by eye' if e[5] else 'designed tile (frame asked of Video Catalog)', e[5]])
    st['bad frames replaced'] = len(BADFIX)
    try:
        os.makedirs('/tmp/sbw', exist_ok=True)
        with open('/tmp/sbw/watch_bad_frames_fixed_dec12.csv', 'w', newline='', encoding='utf-8') as f_:
            w_ = csv.writer(f_); w_.writerow(['vid', 'show', 'year', 'act', 'song', 'old_picture', 'why', 'now', 'new_picture']); w_.writerows(BADFIX)
    except Exception: pass

    # ---------- season lines and stories ----------
    lines = {}
    for r in csv.DictReader(open(IN + 'season_lines_dec06_draft1.csv', encoding='utf-8-sig')):
        _sn = ren_show(r['series'], r['year'])
        if (_sn, r['year']) in lines and r['series'] != 'KEXP at Pickathon': continue   # KEXP's own 2015 line wins over the old Logging Road line
        lines[(_sn, r['year'])] = r['line']
    stories = {}
    # Copy Review's season stories, newest draft (Zale Dec 6 23:24: the first sentence is the hook, 120 characters or fewer; Read more opens the rest)
    sfs = sorted(f for f in os.listdir(IN) if re.fullmatch(r'season_stories_dec06_draft\d+\.md', f))
    txt = open(IN + sfs[-1], encoding='utf-8').read() if sfs else ''
    for m in re.finditer(r'^## (.+?), (\d{4})\n(.*?)(?=^## |\Z)', txt, re.S | re.M):
        h = re.search(r'HOOK:\s*(.+)', m.group(3)); rs = re.search(r'REST:\s*(.+)', m.group(3))
        if not h: continue
        hk = h.group(1).strip()
        sp = re.search(r'(?<!\b(?:Jr|Dr|Mt|St|No|Mr|Ms))(?<!\b[A-Z])[.!?](?=\s+[A-Z])', hk)
        first, more = (hk[:sp.end()], hk[sp.end():].strip()) if sp else (hk, '')
        rest = ' '.join(x for x in (more, rs.group(1).strip() if rs else '') if x)
        if len(first) > 120: st['season hook over 120 characters (line used): %s %s' % (m.group(1), m.group(2))] += 1; continue
        stories[(ren_show(m.group(1).strip(), m.group(2)), m.group(2))] = (first, rest)
    COPYGAP = []
    # Copy Review's Watch copy, batch 1 (Dec 7): series lines and per-season hooks + Read more for the channels and the stage shows.
    # It wins over the older season lines and stories; those stay the fallback for shows batch 1 does not cover (sessions: batch 2).
    # A row whose basis says HOLD, or whose lint is not clean, shows no hook (listed in stats 'copy held').
    WC = {}; WSL = {}; HELD = []; WCHK = []
    bfs = sorted(f for f in os.listdir(IN) if re.fullmatch(r'watch_copy_batch1_dec\d\d_draft\d+\.csv', f))
    b2s = sorted(f for f in os.listdir(IN) if re.fullmatch(r'watch_copy_batch2_dec\d\d_draft\d+\.csv', f))   # batch 2 (Dec 8): sessions, KEXP, Live and Breathing seasons; wins over batch 1 for the rows it has
    if bfs:
        for r in [r_ for f_ in (bfs[-1],) + tuple(b2s[-1:]) for r_ in csv.DictReader(open(IN + f_, encoding='utf-8-sig'))]:
            sh_, y_ = ren_show(r['show'].strip(), r['season'].strip()), r['season'].strip()
            if not y_:
                if r['series_line'].strip(): WSL[sh_] = r['series_line'].strip()
                elif r['hook'].strip() and sh_ + ' Sessions' in SESS: WSL[sh_ + ' Sessions'] = r['hook'].strip()   # batch 2: the show row carries its text in hook (short names: Slab, Pumphouse, ...)
                elif r['hook'].strip() and sh_ in SESS: WSL[sh_] = r['hook'].strip()
                continue
            WC.setdefault(sh_, {})
            if re.search(r'\bhold\b', r['basis'], re.I) or r['lint'].strip():
                HELD.append((sh_, y_, r['basis'], r['lint'])); WC[sh_][y_] = None; continue
            if re.search(r'\bcheck\b', r['basis'], re.I) and not re.search(r'\bchecked\b', r['basis'], re.I): WCHK.append((sh_, y_, r['basis']))
            if r['hook'].strip(): WC[sh_][y_] = {'h': r['hook'].strip(), 'r': r['read_more'].strip()} if r['read_more'].strip() else {'h': r['hook'].strip()}

    # Dec 11-12 (Copy Review, copy_review-39 to -45): every season's text in one file, watch_season_text_all_decDD_draftN.csv (newest wins).
    # It wins over the batch files for the rows it has. A blank season is the show's series line. lint 'ok' is clean; any other lint, or 'hold' in basis, holds the row.
    STA = sorted((f for f in os.listdir(IN) if re.fullmatch(r'watch_season_text_all_dec\d\d_draft\d+\.csv', f)), key=lambda f: [int(x) for x in re.findall(r'\d+', f)])
    SHOWNAME = {'Curation': 'Curation Series'}
    if STA:
        for r in csv.DictReader(open(IN + STA[-1], encoding='utf-8-sig')):
            y_ = (re.match(r'\d{4}', r['season'].strip()) or [''])[0]; sh_ = ren_show(SHOWNAME.get(r['show'].strip(), r['show'].strip()), y_)
            if not y_:
                if r['hook'].strip(): WSL[sh_] = r['hook'].strip()
                continue
            WC.setdefault(sh_, {})
            if re.search(r'\bhold\b', r['basis'], re.I) or r['lint'].strip() not in ('', 'ok'):
                HELD.append((sh_, y_, r['basis'], r['lint'])); WC[sh_][y_] = None; continue
            if r['hook'].strip(): WC[sh_][y_] = {'h': r['hook'].strip(), 'r': r['read_more'].strip()} if r['read_more'].strip() else {'h': r['hook'].strip()}
        st['season text file'] = STA[-1]
    # Dec 24 (copy_review-613): seasons written after the all-seasons file come in batch files (watch_season_text_batch4 on, newest draft
    # of each batch); a row there replaces the same season's row above (Edge Sessions 2012, 2014, and 2015 rewritten).
    _late = {}
    for f in os.listdir(IN):
        m_ = re.fullmatch(r'watch_season_text_batch(\d+)_dec\d\d_draft(\d+)\.csv', f)
        if m_ and int(m_.group(1)) >= 4 and int(m_.group(2)) >= _late.get(m_.group(1), (0, ''))[0]: _late[m_.group(1)] = (int(m_.group(2)), f)
    for _b in sorted(_late, key=int):
        for r in csv.DictReader(open(IN + _late[_b][1], encoding='utf-8-sig')):
            y_ = (re.match(r'\d{4}', r['season'].strip()) or [''])[0]; sh_ = ren_show(SHOWNAME.get(r['show'].strip(), r['show'].strip()), y_)
            if not y_ or not r['hook'].strip() or re.search(r'\bhold\b', r['basis'], re.I) or r['lint'].strip() not in ('', 'ok'): continue
            WC.setdefault(sh_, {})[y_] = {'h': r['hook'].strip(), 'r': r['read_more'].strip()} if r['read_more'].strip() else {'h': r['hook'].strip()}

    # ---------- shows ----------
    def pic_of(slug, y, hi=False):
        bg = big(slug, y) if hi else None
        if bg: return bg
        v = visit.get((slug, y))
        return v[1].split('/')[-1] if v and v[1] else ''

    def pos_of(slug, y):
        v = visit.get((slug, y)); return v[2] if v else '50% 40%'
    _pvshow = {}
    if os.path.exists(IN + 'previews_list_dec7.csv'):
        for r in csv.DictReader(open(IN + 'previews_list_dec7.csv', encoding='utf-8-sig')):
            if r['slot'].startswith('show'): _pvshow[(r['show'] or r['slot'].split(':', 1)[-1]).strip()] = r['vid']
    SH = []
    tlev = Counter()
    COVERS = {r['show']: r for r in csv.DictReader(open(IN + 'show_covers.csv', encoding='utf-8-sig'))} if os.path.exists(IN + 'show_covers.csv') else {}
    for sn, kind in shows.items():
        E = [e for e in eps if e[9] == sn]
        yrs = sorted({e[3] for e in E}, reverse=True)
        o = {'t': sn, 'k': kind, 'n': len(yrs)}
        if kind == 'none': SH.append(o); continue
        # tile picture
        im = po = ''
        cv = COVERS.get(sn)
        if cv and cv['vid'] in WOVR:   # a cover whose video has a by-eye pick uses it
            cv = dict(cv); o_ = WOVR[cv['vid']]; cv.update({'img': o_['file'], 'crop_tall': o_['pos_tall'], 'crop_wide': o_['pos_wide'], 'source': 'picked by eye'})
        if cv:   # stream/show_covers.csv (Zale Dec 7 round 7): highest-magnitude act with a strong picture, unique on the Watch home; stages: a photo taken at that stage
            pth = cv['img']
            if pth.startswith(('y:', 'http')): im = o['hi'] = pth
            else: im, o['hi'] = local(pth, 640), local(pth, 1200)
            po, o['ph'], o['pe'] = crop(cv['crop_tall'], '50% 40%'), crop(cv['crop_wide'], '50% 40%'), cv['vid']
            tlev[(kind + ' tile', 'cover file: ' + cv['source'])] += 1
        if cv and im: pass
        elif sn in SESS:   # the best poster of the newest season: first episode with a set photo, else first with a video still (Zale Dec 7 07:02)
            for want in (1, 3):
                for e in sorted([e for e in E if e[3] == yrs[0]], key=lambda e: e[10]) + sorted([e for e in E if e[3] != yrs[0]], key=lambda e: (-int(e[3]), e[10])):
                    if avoid(e[11]): continue
                    pim, pw, ptl, lev = poster(e[11], True, 1200)
                    if lev == want: o['hi'], o['ph'] = pim, pw; im, _w, po, _l = poster(e[11], True, 1080); o['pe'] = e[11]; break
                if im: break
            tlev[('session tile', {1: 'set_photo', 3: 'video_still'}.get(want if im else 0, 'designed'))] += 1
        elif sn in TILE_SITE: im, po = TILE_SITE[sn]
        elif sn in TILE_FILE: im, po = TILE_FILE[sn]
        elif sn in TILE_ACT and pic_of(*TILE_ACT[sn]): im, po = pic_of(*TILE_ACT[sn]), pos_of(*TILE_ACT[sn]); o['hi'] = pic_of(TILE_ACT[sn][0], TILE_ACT[sn][1], True)
        else:
            st_pk = [f for (a_, y_, p_), (f, stg) in spk.items() if PLACE.get(stg, stg) == sn and ('ply', a_, y_, p_) not in HOME_K and a_ not in HOME_ARTS]
            if st_pk: im, po = sorted(st_pk)[-1], '50% 40%'
            else:
                cand = [e for e in E if e[5] and not e[5].startswith(('y:', 'http'))]
                if cand: c = cand[0]; im, po = c[5], c[6] or '50% 40%'
        o['im'] = im; o['po'] = po or '50% 40%'
        o['ln'] = WSL.get(sn) or lines.get((sn, 'all')) or ''
        if sn in RENAMED_LINES: o['ln'] = RENAMED_LINES[sn]   # Dec 17: stopgap until Copy rewrites (credits KEXP)
        _sl = SERLINES.get(sn) or SERLINES.get(re.sub(r' Sessions?$', '', sn)) or SERLINES.get(re.sub(r' Stage$', '', sn))
        if _sl: o['ln'] = _sl   # Dec 21 (ds-956, Copy -360): Copy's series lines; a series line names no acts
        if not o['ln'] and E: COPYGAP.append((sn, 'show line'))
        o['own'] = 1 if sn in OWN else 0
        o['sub'] = dict(ORIG).get(sn) or dict(MORE).get(sn) or ''
        sea = {}
        for y in yrs:
            hk = stories.get((sn, y)); s0 = {}
            if sn in WC:   # batch 1 covers this show: its rows win; a held or missing row shows nothing
                if WC[sn].get(y): sea[y] = WC[sn][y]
                elif y not in WC[sn] and E: COPYGAP.append((sn, y))
                continue
            if hk: s0 = {'h': hk[0], 'r': hk[1]}
            elif lines.get((sn, y)): s0 = {'h': lines[(sn, y)]}
            if s0: sea[y] = s0
            elif E: COPYGAP.append((sn, y))
        # Dec 12 (Zale): a season's picture on the phone season tiles: a photo from its own episodes first, then a good frame, never a bad one
        for y in yrs:
            Ey = [e for e in E if e[3] == y and e[5] and e[5] not in BADST]
            pk_ = [e for e in Ey if PICB.get(e[11]) == 'b'] or Ey
            if pk_: sea.setdefault(y, {})['p'] = [pk_[0][5], pk_[0][6] or '50% 40%']
        if sea: o['sea'] = sea
        if not E: st['show with no episodes: ' + sn] += 1; continue
        if not im: st['show tile with no photo: ' + sn] += 1
        SH.append(o)
    keep = {o['t'] for o in SH}
    eps = [e for e in eps if e[9] in keep]
    shi = {o['t']: i for i, o in enumerate(SH)}
    for e in eps: e[7] = shi[e[9]]
    # Dec 21 (design_studio-975): an episode with no picture of its own borrows its season's own photo (sh.sea[y].p), never the empty tile
    NOPIC = []
    for e in eps:
        if not e[5]:
            _sp = ((SH[e[7]].get('sea') or {}).get(e[3]) or {}).get('p')
            if not _sp and SH[e[7]].get('im'): _sp = [SH[e[7]]['im'], SH[e[7]].get('po') or '50% 40%']   # no season photo: the series' own tile photo
            NOPIC.append([e[11], e[9], e[3], e[1] or slug_name.get(e[8], ''), e[2], 'season or series photo' if _sp else 'none'])
            if _sp: e[5], e[6] = _sp[0], _sp[1]
    try:
        with open(HERE + 'stream/episodes_no_picture.csv', 'w', newline='', encoding='utf-8') as _f:
            _w = csv.writer(_f); _w.writerow(['vid', 'series', 'year', 'act', 'song', 'now_uses']); _w.writerows(NOPIC)
    except Exception: pass
    st['episodes with no picture (season photo used)'] = sum(1 for r in NOPIC if r[5] == 'season or series photo')
    st['episodes with no picture at all'] = sum(1 for r in NOPIC if r[5] == 'none')
    vid_ix = {e[11]: i for i, e in enumerate(eps)}
    url_ix = {}
    for i, e in enumerate(eps): url_ix.setdefault(e[0], i)
    def ep_of(vid):
        # the episode that plays this vid: itself, a same_as twin, or the episode playing the same url
        if vid in vid_ix: return vid_ix[vid]
        for t in TWINS.get(vid, []):
            if t in vid_ix: return vid_ix[t]
        x = IDX.get(vid)
        return url_ix.get(x['video_url'].strip()) if x else None
    # ---------- show-page hero (round 11, A): the act on the show's front-page cover; its PLAY plays that episode, then the rest of its season
    HEROGAP = []
    for o in SH:
        if o['k'] == 'none': continue
        i = ep_of(o['pe']) if o.get('pe') else None
        if i is not None and eps[i][9] == o['t']: o['he'] = i
        else: HEROGAP.append((o['t'], o.get('pe', ''), 'cover video is not an episode of this show' if o.get('pe') else 'no cover video'))

    # ---------- hero ----------
    heroes = []
    for r in csv.DictReader(open(IN + 'preview_heroes_dec7_draft2.csv', encoding='utf-8-sig')):
        if r['slot'] != 'hero': continue
        src = next((x for x in rows if x['vid'] == r['vid']), None)
        if not src: st['hero vid missing ' + r['vid']] += 1; continue
        n, slug = names.get(fold(r['act'])) or (r['act'], '')
        y = r['year']; v = visit.get((slug, y))
        place = PLACE.get(src['place_that_year'], src['place_that_year']) or r['place']
        if src['series_name'] and src['series_name'] not in ('',): place = ren_show(src['series_name'], src['year'])
        place = {'Woods': 'Woods Stage', 'Treeline': 'Treeline Stage', 'On The Farm': 'On The Farm Sessions', 'Lucky Barn': 'Lucky Barn'}.get(place, place)
        song = music_song(src, n)
        if r['form'] == 'full set' or src['form'] == 'full set': song = song or 'Full set'
        heroes.append({'vid': r['vid'], 'u': src['video_url'], 'n': n, 's': song, 'y': y, 'p': place, 'k': (v[3] if v and v[3] in KC else ''),
                       'l': (rowd.get(slug) or {}).get('l', ''),   # Copy Review's card line for the act's first class year
                       'im': pic_of(slug, y, True), 'po': pos_of(slug, y), 'sl': slug})
        # hero picture: the poster rule with its crops (sessions skip the act-year photo); falls back to the Archive photo
        pim, pw, ptl, lev = poster(r['vid'], (ren_show(src['series_name'], src['year']) in SESS), 1600)
        if lev in (1, 2, 3): heroes[-1].update({'im': pim, 'po': pw, 'pt': ptl, 'src': {1: 'set photo', 2: 'act-year photo', 3: 'video still'}[lev]})
        else: heroes[-1]['src'] = 'Archive photo'
        if r['vid'] in PILLAR: heroes[-1]['pb'] = 1

    for h in heroes:
        i = ep_of(h['vid'])
        if i is not None: h['ei'] = i; h['u'] = eps[i][0]   # the hero plays what its episode plays (a playable copy when the original is blocked)
        else: st['hero with no episode (tap plays the video alone) ' + h['vid']] += 1
        if HERO_LINES.get('%s|%s' % (fold(h['n']), h['y'])): h['l'] = HERO_LINES['%s|%s' % (fold(h['n']), h['y'])]
    # Photo Catalog's eye-checked hero stills (Dec 7): wide for tablet and desktop, tall (native portrait) for phones only
    STILLS = {}   # Photo Catalog's Geese stills are Woods 2024, not the Slab session hero (Zale Dec 7 07:45): not used
    for h in heroes:
        sx = STILLS.get('%s|%s' % (fold(h['n']), h['y']))
        if sx and all(os.path.exists(HERE + '../img/' + sx[k]) for k in ('w', 't')): h['st'] = sx
    # Zale Dec 7 00:31: the rotation starts with the newer heroes so the home doesn't read old
    st_hero = [(h['n'], h['y'], h['p'], h.get('src')) for h in heroes]   # the file's order is the rotation order

    # ---------- channels ----------
    def ch_pic(sy):
        return pic_of(*sy), pos_of(*sy)
    CH = []
    FIRSTY = {}   # Dec 22: each act's first Pickathon year (any class), for the Discoveries first-year rule
    for (s_, y_) in visit:
        if s_ not in FIRSTY or str(y_) < FIRSTY[s_]: FIRSTY[s_] = str(y_)
    EPOUT = []
    CHHERO = []
    CHCOUNT = OrderedDict()
    MAG = {}   # today's magnitude per act-year, read from the live class table at build time (orders a channel season; not stored)
    if class_table and os.path.exists(class_table):
        for r in csv.DictReader(open(class_table, encoding='utf-8')):
            sl = art2slug.get(r.get('art_id', '')) or (names.get(fold(r['act'])) or (None, ''))[1]
            try: MAG[(sl, r['year'])] = float(r.get('magnitude_dec') or r.get('magnitude') or 0)
            except ValueError: pass
    KCODE = {'disc': 'D', 'leg': 'L', 'deep': 'C'}
    def best_of(cands):
        best = None
        for e in cands:
            pim, pw, ptl, lev = poster(e[11], e[9] in SESS)
            if lev in (1, 2, 3) and (best is None or lev < best[3]): best = (pim, pw, ptl, lev, e)
        return best
    for cid, t, sub, sy in CHANNELS:
        im, po = ch_pic(sy)
        own = [e for e in eps if e[8] == sy[0] and e[3] == sy[1]]
        best = best_of([e for e in own if not avoid(e[11])])   # the poster rule: the best poster among that act-year's episodes, Home sets left out
        if (not best or best[3] == 3) and any(avoid(e[11]) for e in own):   # Home holds this act-year's set: look further, a photo first
            # (a) another set of the same act, any year; (b) a different act of the same class that is not on Home, set photos first
            b0 = best
            best = best_of([e for e in eps if e[8] == sy[0] and e[9] not in NONMUSIC and not avoid(e[11])])
            why = 'another set of the same act'
            if not best or best[3] == 3:
                cl = [e for e in eps if e[4] == KCODE[cid] and e[9] not in NONMUSIC and not avoid(e[11]) and fold(slug_name.get(e[8], '')) not in HOME_ACTS]
                best = best_of([e for e in cl if poster(e[11], e[9] in SESS)[3] == 1]) or best_of(cl) or b0; why = 'a %s act not on Home, with a set photo' % {'disc': 'Discovery', 'leg': 'Legend', 'deep': 'Deep cut'}[cid]
            old = next((e[11] for e in own if avoid(e[11])), '')
            if best: SWAPS.append(('channel tile ' + t, old, best[4][11], why + ': %s %s' % (slug_name.get(best[4][8], ''), best[4][3])))
        if best: im, po = best[0], best[1]
        elif any(avoid(e[11]) for e in own): im, po = '', ''
        tlev[('channel tile', {1: 'set_photo', 2: 'act_year', 3: 'video_still'}.get(best[3] if best else 0, 'Archive photo (no poster)'))] += 1
        # round 11 (C): a channel is a show; seasons = festival years, newest first; one song per act per season (its best-pictured
        # song, from a show before an unlisted place); acts in order of today's magnitude from the live class table
        sea = defaultdict(dict)
        for i, e in enumerate(eps):
            if e[4] != KCODE[cid] or e[9] in NONMUSIC: continue
            k = e[8] or fold(e[1])
            rk = (e[9] == '_', not e[5], 0 if e[9] in SESS else 1, e[10], i)
            if k not in sea[e[3]] or rk < sea[e[3]][k][0]: sea[e[3]][k] = (rk, i)
        cs = {}
        for y in sorted(sea, reverse=True):
            L = sorted(sea[y].items(), key=lambda kv: (-MAG.get((kv[0], y), 0), slug_name.get(kv[0], kv[0]).lower()))
            cs[y] = [v[1] for _, v in L]
        CHCOUNT[t] = [(y, len(v)) for y, v in cs.items()]
        # Dec 13 23:14 (Zale): the front-page row feathers the biggest acts of every season to the front: one entry per act (its
        # highest-magnitude year), biggest first; the page then mixes series and styles in that order (chanPick)
        tb = {}
        for y in sea:
            for k, v in sea[y].items():
                m = MAG.get((k, y), 0)
                if k not in tb or m > tb[k][0]: tb[k] = (m, v[1])
        top = [v[1] for _, v in sorted(tb.items(), key=lambda kv: (-kv[1][0], slug_name.get(kv[0], kv[0]).lower()))]
        # Dec 22 (Zale 00:10-00:23): Discoveries, Legends and Deep cuts are epic playlists: one episode per act, biggest today first.
        # Which video: a stage set over a session where both exist (Home's Dec 7 rule), then one with a set photo. Discoveries take the act's
        # FIRST Pickathon year; with no song from that year, the next year it played while still a Discovery, at most two years on
        # ("never years later": Alela Diane 2018 is out). Legends and Deep cuts keep each act's biggest year in that class.
        def _pick(cands):
            return min(cands, key=lambda i: (_partner(i), eps[i][9] == '_', 0 if eps[i][9] not in SESS else 1, not eps[i][5], eps[i][10], i)) if cands else None
        byky = defaultdict(list)
        for i, e in enumerate(eps):
            if e[4] == KCODE[cid] and e[9] not in NONMUSIC: byky[(e[8] or fold(e[1]), e[3])].append(i)
        EP = {}
        for k in {kk for kk, _ in byky}:
            ys = sorted(y for kk, y in byky if kk == k)
            if cid == 'disc':
                f0 = FIRSTY.get(k, ys[0])
                ok = [y for y in ys if int(f0) <= int(y) <= int(f0) + 2]
                if not ok: EPOUT.append([t, slug_name.get(k, k), f0, ';'.join(ys), 'no Discovery song within two years of the first visit']); continue
                y = ok[0]
            else:
                y = max(ys, key=lambda yy: MAG.get((k, yy), 0))
            EP[k] = (MAG.get((k, y), 0), _pick(byky[(k, y)]))
        top = [v[1] for _, v in sorted(EP.items(), key=lambda kv: (-kv[1][0], slug_name.get(kv[0], kv[0]).lower()))]
        CH.append({'id': cid, 't': t, 'sub': SERLINES.get(t) or WSL.get(t) or sub, 'im': im, 'po': po, 'sea': cs, 'top': top, 'hk': {y: v for y, v in (WC.get(t) or {}).items() if v and y in cs}})
        try:
            with open(HERE + 'stream/epic_playlists_picks.csv', 'w', newline='', encoding='utf-8') as _f:
                _w = csv.writer(_f); _w.writerow(['series', 'act', 'year', 'place', 'song', 'url', 'note'])
                for c_ in CH:
                    for i_ in c_['top']:
                        e_ = eps[i_]; _w.writerow([c_['t'], e_[1] or slug_name.get(e_[8], ''), e_[3], e_[9], e_[2], e_[0], ''])
                for r_ in EPOUT: _w.writerow([r_[0], r_[1], r_[2], '', '', '', r_[4] + ' (years with songs: ' + r_[3] + ')'])
        except Exception as _x: print('epic picks csv', _x)
        for y in cs:
            if not (WC.get(t) or {}).get(y): COPYGAP.append((t, y))

    # ---------- before the Grammy ----------
    GR = []
    sess_rank = {sn: i for i, sn in enumerate(SESS + STAGES)}
    # the acts come from stream/grammy_after.csv (checked = yes only); add a row there to add an act, no code change
    gfile = IN + 'grammy_after.csv'
    gyear = {fold(r['act']): r['grammy_year'] for r in csv.DictReader(open(gfile, encoding='utf-8-sig'))} if os.path.exists(gfile) else {}
    SH_NAME = lambda e: e[9] if e[9] != '_' else 'no listed place'
    glist = [(r['act'], r['pickathon_year']) for r in csv.DictReader(open(gfile, encoding='utf-8-sig')) if r.get('checked', '').strip().lower() == 'yes' and not r.get('held', '').strip().lower().startswith('yes')] if os.path.exists(gfile) else []
    for nm, fy in glist:
        n, slug = names.get(fold(nm)) or (nm, '')
        if not slug: st['grammy: no artist ' + nm] += 1; continue
        cand = [i for i, e in enumerate(eps) if e[8] == slug and e[3] == fy and e[2] and e[9] not in NONMUSIC]
        if not cand: st['grammy: no usable song ' + nm + ' ' + fy] += 1; continue
        cand.sort(key=lambda i: (0 if eps[i][5] and not eps[i][5].startswith(('y:', 'http')) else 1, 0 if eps[i][9] != '_' else 1, sess_rank.get(eps[i][9], 99)))
        free = [i for i in cand if not avoid(eps[i][11])]
        if not free:   # (a) another set of the same act before the win year: for an artist on Home, a session song only
            gy = gyear.get(fold(nm), '9999')
            free = [i for i, e in enumerate(eps) if e[8] == slug and e[3] < gy and e[2] and e[9] not in NONMUSIC and not avoid(e[11])]
            free.sort(key=lambda i: (eps[i][3], 0 if eps[i][5] and not eps[i][5].startswith(('y:', 'http')) else 1))
        if not free:   # no session song before the win: the card stays as it was, reported (Zale decides)
            free = [i for i in cand if not is_home(eps[i][11])] or cand
            SWAPS.append(('Before the Grammy ' + nm, eps[free[0]][11], '', 'a Home artist with no session song before the win: card left as is, needs Zale'))
        elif avoid(eps[cand[0]][11]): SWAPS.append(('Before the Grammy ' + nm, eps[cand[0]][11], eps[free[0]][11], 'another set of the same act: %s %s %s' % (SH_NAME(eps[free[0]]), eps[free[0]][3], eps[free[0]][2])))
        GR.append(free[0])

    # ---------- artists (search and every-episode view) ----------
    AR = {}
    for i, e in enumerate(eps):
        if e[8] and e[9] not in NONMUSIC: AR.setdefault(e[8], []).append(i)
    ART = []
    for slug, ix in sorted(AR.items(), key=lambda kv: slug_name.get(kv[0], kv[0]).lower()):
        rd = rowd.get(slug) or {}
        fy = rd.get('y') if rd.get('y', '9999') != '9999' else ''
        hy = fy if fy and pic_of(slug, fy) else next((v[0] for v in reversed(ARC['visits'].get(slug, [])) if v[1]), '')
        ART.append([slug_name.get(slug, slug), slug, rd.get('l', ''), pic_of(slug, hy) if hy else '', pos_of(slug, hy) if hy else '',
                    rd.get('k', ''), fy, 1 if slug in has_page else 0, sorted(rd.get('g') or [])])
    # ---------- A Concert A Day (Zale Dec 9): the full sets get their own front-page row on Watch. One per act and year; a Vimeo
    # (Flickathon) twin plays first (Dec 6 rule); its picture is that set's poster, else the act's photo from that year
    ACAD = []
    try:
        _art = {fold(a_[0]): a_ for a_ in ART}; _seen = set()
        for r in sorted(IDX.values(), key=lambda r: (r['year'], r['subject_name'])):
            if r['series_name'] != 'A Concert A Day' or r['status'] not in ('good', 'primary'): continue
            k_ = (r['art_id'] or fold(r['subject_name']), r['year'])
            if k_ in _seen: continue
            url, ss = r['video_url'], r['start_seconds']
            for t_ in TWINS.get(r['vid'], []):
                x_ = IDX.get(t_)
                if x_ and 'vimeo.com' in (x_['video_url'] or '') and x_['status'] in ('good', 'primary') and x_['series_name'] in ACAD_TWIN_OK: url, ss = x_['video_url'], x_['start_seconds'] or ss; break
            if ss and ss.isdigit() and int(ss) > 0: url += ('#t=%ss' % ss) if 'vimeo.com' in url else ('&t=%ss' % ss)
            im_, pw_, pt_, lev_ = poster(r['vid'], False)
            if not im_ or lev_ != 1:
                a_ = _art.get(fold(r['subject_name']))
                if a_ and a_[3]: im_, pw_ = a_[3], a_[4] or '50% 40%'
            if not im_: continue
            _seen.add(k_); ACAD.append([url, r['subject_name'], r['year'], im_, pw_ or '50% 40%'])
    except Exception as _e: print('acad', _e)
    # Dec 11 (Zale: "he definitely has a video from the Starlight, I just approved it"): artist pages play every usable full set of the act,
    # not only A Concert A Day: each full set the Video Ledger marks good or primary (copies that point at a primary twin are skipped),
    # with its place, so it can ride inside the tile of the set it was filmed at
    FULLS = []
    try:
        _art2 = {fold(a_[0]): a_ for a_ in ART}; _seen2 = set()
        _kp = set()
        for r in sorted(IDX.values(), key=lambda r: (r['year'], r['subject_name'], 0 if r['status'] == 'primary' else 1, 0 if 'vimeo.com' in (r['video_url'] or '') else 1, r['vid'])):
            if (r.get('form') or '') != 'full set' or r['status'] not in ('good', 'primary'): continue
            if r['series_name'] not in FULLSET_PLAY_OK: st['full set held (quarantine): ' + (r['series_name'] or 'no series')] += 1; continue
            if not r['year'].isdigit() or not r['video_url']: continue
            sa_ = IDX.get(r.get('same_as_vid') or '')
            if sa_ and sa_['status'] in ('good', 'primary') and sa_['series_name'] in FULLSET_PLAY_OK: continue   # a copy of a playable twin; a held twin doesn't hide it
            if r['video_url'] in _seen2: continue
            _k2 = (r['art_id'] or fold(r['subject_name']), r['year'], fold(r.get('place_that_year') or r.get('place_as_named') or ''))
            if _k2 in _kp: continue   # one full set per act, summer and place: primary first, then the Vimeo cut
            _kp.add(_k2)
            url, ss = r['video_url'], r['start_seconds']
            for t_ in TWINS.get(r['vid'], []):   # Dec 23: the Vimeo cut the ledger marks as the same film plays in place of YouTube
                x_ = IDX.get(t_)
                if x_ and 'vimeo.com' in (x_['video_url'] or '') and x_['status'] in ('good', 'primary') and x_['series_name'] in ACAD_TWIN_OK: url, ss = x_['video_url'], x_['start_seconds'] or ss; break
            if ss and ss.isdigit() and int(ss) > 0: url += ('#t=%ss' % ss) if 'vimeo.com' in url else ('&t=%ss' % ss)
            im_, pw_, pt_, lev_ = poster(r['vid'], False)
            if not im_:
                a_ = _art2.get(fold(r['subject_name']))
                if a_ and a_[3]: im_, pw_ = a_[3], a_[4] or '50% 40%'
            _seen2.add(r['video_url'])
            FULLS.append([url, r['subject_name'], r['year'], im_ or '', pw_ or '50% 40%', r.get('place_that_year') or r.get('place_as_named') or ''])
    except Exception as _e: print('fulls', _e)
    # Dec 21 (design_studio-982, Zale 10:50): a full set shows a set photo of its own: never a photo one of that act's episodes already
    # shows, never another full set's, and never a YouTube still (the ACAD thumbnail) when a set photo exists. Candidates: set photos
    # (poster level 1) of any of that act's videos from the same summer, then the act-year photo.
    try:
        _used = defaultdict(set)
        for e in eps:
            if e[5]: _used[e[8] or fold(e[1])].add(e[5])
        _taken = set(); FSWAP = []
        _byay = defaultdict(list)
        for r in IDX.values():
            if r['status'] in ('good', 'primary') and r['year'].isdigit():
                _byay[(fold(r['subject_name']), r['year'])].append(r['vid'])
        for f_ in FULLS:
            sl_ = (names.get(fold(f_[1])) or (None, ''))[1] or fold(f_[1])
            bad = lambda im: (not im) or im[:2] == 'y:' or im in _used[sl_] or im in _taken
            if bad(f_[3]):
                cands = []
                for v_ in sorted(_byay.get((fold(f_[1]), f_[2]), [])):
                    pim, pw, ptl, lev = poster(v_, False)
                    if lev == 1 and pim: cands.append((pim, ptl or pw or '50% 40%'))
                v0 = visit.get((sl_, f_[2]))
                if v0 and v0[1]: cands.append((v0[1].split('/')[-1], v0[2] or '50% 40%'))
                pick = next((c for c in cands if not bad(c[0])), None)
                if pick: FSWAP.append([f_[1], f_[2], f_[5], f_[3], pick[0]]); f_[3], f_[4] = pick
                else: FSWAP.append([f_[1], f_[2], f_[5], f_[3], 'NO OTHER SET PHOTO'])
            if f_[3]: _taken.add(f_[3])
        with open(HERE + 'stream/fullset_photo_swaps.csv', 'w', newline='', encoding='utf-8') as _f:
            _w = csv.writer(_f); _w.writerow(['act', 'year', 'place', 'old_photo', 'new_photo']); _w.writerows(FSWAP)
        st['full set photos swapped'] = sum(1 for r in FSWAP if r[4] != 'NO OTHER SET PHOTO')
        st['full set photos with no other set photo'] = sum(1 for r in FSWAP if r[4] == 'NO OTHER SET PHOTO')
    except Exception as _e: print('full set photo swap', _e)
    # ---------- Summers row (Zale Dec 9): Artwork's "Summer of" covers, newest first, each opening its year page; the line under a cover
    # is the year page's lead act until Copy Review writes year hooks
    YRS = []
    # Dec 12 (Zale picked "Copy Review's words"): Summers hooks, newest watch_year_hooks_decDD_draftN.csv wins; only rows with show Summers
    YHK = {}
    try:
        _yh = sorted((f for f in os.listdir(IN) if re.fullmatch(r'watch_year_hooks_dec\d\d_draft\d+\.csv', f)), key=lambda f: [int(x) for x in re.findall(r'\d+', f)])
        if _yh:
            for r in csv.DictReader(open(IN + _yh[-1], encoding='utf-8-sig')):
                if r['show'].strip() == 'Summers' and r['season'].strip() and r['hook'].strip() and r.get('lint', 'ok').strip() in ('', 'ok'): YHK[r['season'].strip()] = r['hook'].strip()
    except Exception as _e: print('year hooks', _e)
    # Dec 13 (Zale): 2027 leads the row as just another Summer poster; it opens the Lineup page (whose back returns here). Shown once Artwork's y27 cover exists.
    _f27 = 'tools/lineup_2027_r1/img/summers/y27-summer-cover-600.webp'
    if os.path.exists(PREPO + _f27): YRS.append(['2027', _f27, YHK.get('2027') or 'Next summer', '#/lineup'])
    for y_ in range(2026, 1998, -1):
        f_ = 'tools/lineup_2027_r1/img/summers/y%02d-summer-cover-600.webp' % (y_ % 100)
        if not os.path.exists(PREPO + f_): continue
        lead = ''
        try:
            m_ = re.search(r'<h1[^>]*>(.*?)</h1>', open(PREPO + 'lx/y%d.html' % y_, encoding='utf-8').read(), re.S)
            if m_: lead = html.unescape(re.sub(r'<[^>]+>', '', m_.group(1))).strip()
        except Exception: pass
        if YHK.get(str(y_)): lead = YHK[str(y_)]   # Copy Review's Summers hook wins over the year page's lead act (copy_review-21)
        YRS.append([str(y_), f_, lead])
    styles = [t for t in (ARC['groups'][0]['tags'] if ARC.get('groups') else []) if any(t in a[8] for a in ART)]

    gr_names = [slug_name.get(eps[i][8], eps[i][1]) for i in GR]
    # ---------- stage covers with no show_covers.csv row (round 14: Mountain View & Fir Meadows) ----------
    # The show_covers rule: the highest-magnitude act whose episode has a set photo from that listing (shot at that stage), not an act
    # already on the front page (heroes, other covers, Before the Grammy, Home sets). Its episode is the show page's hero.
    STAGECOVER = []
    MVSEA = {}
    front0 = {fold(h['n']) for h in heroes} | {fold(slug_name.get(eps[i][8], eps[i][1])) for i in GR}
    for o in SH:
        if o.get('he') is not None: front0.add(fold(slug_name.get(eps[o['he']][8], eps[o['he']][1])))
    for o in SH:
        if o['k'] != 'stage' or o['t'] in COVERS: continue
        cands = []
        for i, e in enumerate(eps):
            if e[9] != o['t'] or avoid(e[11]) or fold(slug_name.get(e[8], e[1])) in front0: continue
            pim, pw, ptl, lev = poster(e[11], False, 1200)
            if lev == 1: cands.append((-MAG.get((e[8], e[3]), 0), -int(e[3]), e[10], i))
        if not cands: STAGECOVER.append((o['t'], 'no set photo shot at this stage')); continue
        cands.sort(); i = cands[0][3]; e = eps[i]
        hi, pw, ptl, lev = poster(e[11], False, 1200); im, _w, pt2, _l = poster(e[11], False, 640)
        o.update({'im': im, 'po': ptl or '50% 40%', 'hi': hi, 'ph': pw or '50% 40%', 'pe': e[11], 'he': i})
        front0.add(fold(slug_name.get(e[8], e[1])))
        STAGECOVER.append((o['t'], slug_name.get(e[8], e[1]), e[3], e[2], e[11], MAG.get((e[8], e[3]), 0)))
    # ---------- channel heroes (round 12, Zale Dec 7 15:05) ----------
    # Like a show hero: the channel's highest-magnitude act (today's magnitude, live class table) whose episode has a strong wide
    # picture (a photo, not a video still), and no act already on the front page (heroes, show covers, Before the Grammy, Home sets).
    front = {fold(h['n']) for h in heroes} | {fold(slug_name.get(eps[i][8], eps[i][1])) for i in GR}
    for o in SH:
        if o.get('he') is not None: front.add(fold(slug_name.get(eps[o['he']][8], eps[o['he']][1])))
    for c in CH:
        best_ = None
        for y, L in c['sea'].items():
            for i in L:
                e = eps[i]; nm = slug_name.get(e[8], e[1])
                if fold(nm) in front or avoid(e[11]) or PICB.get(e[11]) != 'b' or not e[5] or e[5].startswith(('y:', 'http')) or e[9] == '_': continue
                k = (-MAG.get((e[8], y), 0), -int(y), i)
                if best_ is None or k < best_[0]: best_ = (k, i)
        if best_:
            i = best_[1]; e = eps[i]; c['he'] = i; front.add(fold(slug_name.get(e[8], e[1])))
            c['him'] = e[5]; c['hpo'] = e[6] or '50% 40%'
            CHHERO.append((c['t'], slug_name.get(e[8], e[1]), e[3], e[2], e[11], MAG.get((e[8], e[3]), 0)))
        else: CHHERO.append((c['t'], '', '', '', '', 0))
    # ---------- silent previews (Video Catalog cut them Dec 7; files in tools/lineup_2027_r1/previews/) ----------
    PVD = HERE + '../previews/'
    pvl = list(csv.DictReader(open(IN + 'previews_list_dec7.csv', encoding='utf-8-sig'))) if os.path.exists(IN + 'previews_list_dec7.csv') else []
    rowby = {r['vid']: r for r in rows}
    def has_clip(v): return os.path.exists(PVD + 'preview_%s.mp4' % v) and os.path.exists(PVD + 'preview_%s.jpg' % v)
    npv = 0
    PE = {}   # episode index -> preview vid (row tiles on show pages)
    vid_now = {e[11]: i for i, e in enumerate(eps)}
    urlix = {}
    for i, e in enumerate(eps): urlix.setdefault(e[0], i)
    for r in pvl:
        v = r['vid']; slot = r['slot'].strip()
        if v in PREVIEW_HELD: st['preview held ' + v] += 1; continue
        if not has_clip(v): st['preview missing on disk ' + v + ' ' + r['subject']] += 1; continue
        if slot.startswith('hero'):
            # Zale Dec 7 06:45: a hero clip may cover the catalog photo ONLY if it looks at least as good (eye-checked by
            # design_lineup_artist; Dec 7: Big Thief 2017 passes; Geese, Leon Bridges, Billy Strings and Tyler Childers clips
            # fail: haze, or the artist out of frame). Failing heroes keep the photo; the clip still plays on tap.
            if v not in HERO_CLIP_OK: st['hero clip held (photo stays) ' + r['subject']] += 1; continue
            for h in heroes:
                if fold(h['n']) == fold(r['subject']) and h['y'] == r['year']: h['pv'] = v; npv += 1
        elif slot.startswith('show') and avoid(v):
            SWAPS.append(('show tile preview ' + (r['show'] or ''), v, '', 'a Home set: clip not used, the tile stays a photo')); continue
        elif slot.startswith('show'):
            sn = (r['show'] or slot.split(':', 1)[-1]).strip(); src = rowby.get(v)
            for o in SH:
                if o['t'] == sn and src:
                    n0 = (names.get(fold(src['subject_name'])) or (src['subject_name'], ''))[0]
                    nm0 = sn in NONMUSIC
                    a0 = (nonmusic_lines(src, sn, known) or (n0, ''))[0] if nm0 else n0
                    sg = '' if nm0 else music_song(src, n0)
                    if v in SHOW_CLIP_OK: o['hpv'] = 1
                    j_ = ep_of(v)
                    if j_ is None and not embed_ok(src)[0]: st['show tile clip whose video cannot play here (sound button off) ' + v] += 1
                    o['pv'] = {'v': v, 'u': eps[j_][0] if j_ is not None else src['video_url'], 'c': ' \u00b7 '.join(x for x in (a0 if a0 not in (sn,) else '', sg, 'Pickathon ' + src['year'], sn if nm0 else '') if x)}
                    npv += 1
        elif slot.startswith('row'):
            i = vid_now.get(v)
            if i is None and rowby.get(v): i = urlix.get(rowby[v]['video_url'].strip())
            if i is None and rowby.get(v) and r['show'] in NONMUSIC:   # its copy was dropped as a duplicate: hang the clip on the copy we kept
                pr = nonmusic_lines(rowby[v], r['show'], known)
                if pr:
                    for j, e in enumerate(eps):
                        if e[9] == r['show'] and e[3] == r['year'] and fold(e[1]) == fold(pr[0]) and (not pr[1] or fold(e[2])[:8] == fold(pr[1])[:8]) and j not in PE: i = j; break
            if i is None: st['row preview with no episode shown: %s %s %s' % (v, r['subject'], r['show'])] += 1; continue
            PE[i] = v; npv += 1
    # round 15 (Zale Dec 7 17:30): a show page opens on the song its tile previews, and that clip plays at once (the tile already
    # shows it on Watch, so it counts as passed). The hero picture is the clip's own first frame, so nothing jumps when it starts.
    TILEHERO = []
    for o in SH:
        tp = o.get('pv')
        if not tp: continue
        j_ = ep_of(tp['v'])
        if j_ is None or eps[j_][9] != o['t'] or not has_clip(tp['v']):   # e.g. Lake Street Dive 2013 (Vimeo blocks it): the tile keeps its picture, no clip
            TILEHERO.append((o['t'], tp['v'], 'tile clip dropped: not a playable episode of this show')); o.pop('pv', None); o.pop('hpv', None); continue
        o.update({'he': j_, 'pe': tp['v'], 'hi': 'tools/lineup_2027_r1/previews/preview_%s.jpg' % tp['v'], 'ph': '50% 50%', 'tilehero': 1})
        TILEHERO.append((o['t'], tp['v'], eps[j_][3], eps[j_][2]))
    # the graded hero clips (Video Catalog, round 9): hero_<VID>.mp4; a hero plays one only when Zale has passed it (HERO_CLIP_OK)
    for h in heroes:
        hv = h.get('vid', '')
        if hv in HERO_CLIP_OK and os.path.exists(PVD + 'hero_%s.mp4' % hv):
            h['pv'] = 'hero_' + hv; npv += 1
            if hv in HERO_CLIP_DESKTOP_ONLY: h['pvd'] = 1
        elif hv in HERO_CLIP_OK: st['approved hero clip missing on disk ' + hv] += 1
        elif h.get('pv', '').startswith('VID') and hv not in HERO_CLIP_OK: h.pop('pv', None)
    # round 11 add-on: a show page's hero (its cover episode) plays its own preview clip on phones too, only when Zale passes it (SHOW_CLIP_OK)
    CLIPGAP = []
    for o in SH:
        v = o.get('pe')
        if 'he' not in o or not v: continue
        if os.path.exists(PVD + 'hero_%s.mp4' % v): o['hv'] = 'hero_' + v
        elif has_clip(v) and v not in PREVIEW_HELD: o['hv'] = v
        else: CLIPGAP.append((o['t'], v, 'held (PREVIEW_HELD)' if v in PREVIEW_HELD and has_clip(v) else 'no clip'))
        if o.get('hv') and (v in SHOW_CLIP_OK or o.pop('tilehero', 0)): o['hok'] = 1
        o.pop('hpv', None)
    st['previews wired'] = npv
    for h in heroes:
        hv = h.get('vid', '')
        if hv and avoid(hv): SWAPS.append(('hero ' + h['n'] + ' ' + h['y'], hv, '', 'a Home set: Zale picks the replacement from hero_candidates.jpg (kept until then)'))
    RAW_EPS = [list(e) for e in eps] if os.environ.get('PK_STREAM_DEBUG') else []   # dev sheets (cover candidates) read the unpacked episodes
    # pack: short urls, artist index instead of slug, no repeated band name
    aix = {a[1]: i for i, a in enumerate(ART)}
    def short(u):
        m = re.match(r'https?://(?:www\.)?youtube\.com/watch\?v=([\w-]{11})(.*)$', u) or re.match(r'https?://youtu\.be/([\w-]{11})(.*)$', u)
        if m: return 'Y' + m.group(1) + m.group(2)
        m = re.match(r'https?://vimeo\.com/(.*)$', u)
        return ('V' + m.group(1)) if m else u
    ARCHU = {}
    for e in eps:
        ai = aix.get(e[8], -1)
        if ai >= 0 and e[1] == ART[ai][0]: e[1] = ''
        if len(e) > 11 and e[11] in ARCH: ARCHU[short(e[0])] = ARCH[e[11]]   # Dec 23: archive-only session songs keep their session's name
        e[:] = [short(e[0]), e[1], e[2], e[3], e[4], e[5], e[6], e[7], ai] + ([e[12]] if len(e) > 12 and e[12] else [])
    # Dec 23 (design_studio-1090: "Slab Sessions 2025 shows one photo on three tiles"): an episode never borrows another band's
    # picture inside one season. When two acts in a show-season share a picture, each takes its own video still: Vimeo's
    # thumbnail (stream/vimeo_thumbs_dec23.csv, read from the Vimeo API) or the YouTube still of its own id.
    _VT = {r['vimeo_id']: r['thumb'] for r in csv.DictReader(open(IN + 'vimeo_thumbs_dec23.csv', encoding='utf-8-sig')) if r.get('thumb')} if os.path.exists(IN + 'vimeo_thumbs_dec23.csv') else {}
    _pg = {}
    for e in eps:
        if e[5]: _pg.setdefault((e[7], e[3], e[5]), set()).add(e[8])
    _own = 0
    for e in eps:
        if e[5] and len(_pg[(e[7], e[3], e[5])]) > 1:
            u = str(e[0])
            t = _VT.get(u[1:].split('/')[0]) if u.startswith('V') else ('y:' + u[1:12] if u.startswith('Y') else '')
            if t: e[5] = t; e[6] = '50% 40%'; _own += 1
    print('episodes given their own still (were sharing another band\'s picture in a season):', _own)
    for h in heroes: h['ai'] = aix.get(h.pop('sl'), -1); h.pop('vid', None)
    for o in SH:
        if 'pv' in o: o['pv']['u'] = short(o['pv']['u'])
    # the act timeline on the artist screen (round 11): the Archive's names, visits and year badges for the artists Watch has, a visit's
    # clip replaced by a flag (1 = Watch has a song of that act-year)
    has_y = {(ART[e[8]][1], e[3]) for e in eps if e[8] >= 0}
    TVN = [list(n) for n in ARC['names'] if n[1] in aix]
    TVV = {}
    for sl in aix:
        V = ARC['visits'].get(sl)
        if V: TVV[sl] = [list(v[:5]) + (['1'] if (sl, v[0]) in has_y else ['']) for v in V]
    TVY = [{'y': y['y'], 'img': re.sub(r'^img/', 'tools/lineup_2027_r1/img/', y.get('img', '')), 'off': y.get('off', 0)} for y in ARC.get('years', [])]
    # Dec 13 23:14 (Zale): every series season feathers its biggest acts to the front too: one play order of all episodes by today's
    # magnitude (an order built from the live class table at build time, not a stored value); the page mixes styles inside it
    def _sl(e): return ART[e[8]][1] if isinstance(e[8], int) and 0 <= e[8] < len(ART) else e[8]   # the act index turns back into its slug
    EO = sorted(range(len(eps)), key=lambda i: (-MAG.get((_sl(eps[i]), eps[i][3]), 0), i))
    # Dec 18 (design_studio-540): one season order for every path = Zale's Dec 13 rule (biggest acts first, then a light style mix:
    # take the first of the next 3 whose main style differs from the last). EN[i] = the episode number (1-based) of episode i in its
    # show-season; watch_eps rows are written in this order and carry it, so a Watch tile, a shared link and the Farm path agree.
    def _sty(i):
        a = eps[i][8]
        return (ART[a][8][0] or '') if isinstance(a, int) and 0 <= a < len(ART) and len(ART[a]) > 8 and ART[a][8] else ''
    _R = {i: r for r, i in enumerate(EO)}; EN = [0] * len(eps); _grp = {}
    for i, e in enumerate(eps): _grp.setdefault((e[7], e[3]), []).append(i)
    for _g in _grp.values():
        pool = sorted(_g, key=lambda i: _R[i]) if len(_g) > 2 else list(_g); o = []
        while pool:
            p = o[-1] if o else None; pick = 0
            for j in range(min(len(pool), 3)):
                if p is None or _sty(pool[j]) != _sty(p): pick = j; break
            o.append(pool.pop(pick))
        for n, i in enumerate(o): EN[i] = n + 1
    print('play order by magnitude, first:', [(_sl(eps[i]), eps[i][3]) for i in EO[:5]], 'with magnitude:', sum(1 for i in EO if MAG.get((_sl(eps[i]), eps[i][3]))), 'of', len(EO))
    # ---------- Eight per series (Zale Dec 23 13:31 and 17:33; design_studio-1147 item 4, checklist C3): the eight episodes a series
    # cover cycles through, for every series that is not a lineup (Watch shows, Discoveries, Legends, Deep cuts). Sudoku rules:
    # one episode per act in a series; an act shown by an earlier series is not shown again; at most two from one season; styles and
    # classes mixed; the order alternates class and the look of the picture. Biggest acts first inside those limits. A thin series
    # gives as many as it has. Written to lx/series_eight.json; rebuilt every build, never typed.
    try:
        _KN = {'D': 'Discovery', 'L': 'Legend', 'C': 'Deep cut'}
        _ser8 = lambda i: SH[eps[i][7]]['t'] if isinstance(eps[i][7], int) and eps[i][7] < len(SH) else ''   # rows are in their short form by now
        _cand8 = {c_['t']: list(c_['top']) for c_ in CH}
        for i, e in enumerate(eps):
            if _ser8(i) and _ser8(i) != '_': _cand8.setdefault(_ser8(i), []).append(i)
        _order8 = [o_['t'] for o_ in SH if o_['t'] != '_'] + [c_['t'] for c_ in CH]
        _act8 = lambda i: _sl(eps[i]) if isinstance(_sl(eps[i]), str) and _sl(eps[i]) else fold(eps[i][1] or eps[i][2] or str(i))
        _look8 = lambda i: 'video still' if str(eps[i][5]).startswith(('y:', 'http')) else 'photo'
        _mag8 = lambda i: MAG.get((_sl(eps[i]), eps[i][3]), 0)
        _used8 = set(); EIGHT = {}; _st8 = {}
        for t_ in _order8:
            pool = sorted(set(_cand8.get(t_, [])), key=lambda i: (-_mag8(i), eps[i][3], i)); pick = []
            for strict in (3, 2, 1, 0):   # loosen one limit at a time until eight are found
                for i in pool:
                    if len(pick) >= 8: break
                    a_ = _act8(i)
                    if i in pick or any(_act8(j) == a_ for j in pick) or not eps[i][5]: continue
                    if strict >= 1 and a_ in _used8: continue
                    if strict >= 2 and sum(1 for j in pick if eps[j][3] == eps[i][3]) >= 2: continue
                    if strict >= 3 and (sum(1 for j in pick if _sty(j) == _sty(i)) >= 3 or sum(1 for j in pick if eps[j][4] == eps[i][4]) >= 4): continue
                    pick.append(i)
            o8 = []; rest = list(pick)
            while rest:   # neighbours differ in class, then in the look of the picture
                p_ = o8[-1] if o8 else None
                rest.sort(key=lambda i: (0 if p_ is None or eps[i][4] != eps[p_][4] else 1, 0 if p_ is None or _look8(i) != _look8(p_) else 1, pick.index(i)))
                o8.append(rest.pop(0))
            _used8 |= {_act8(i) for i in o8}
            EIGHT[t_] = [{'u': eps[i][0], 'slug': _act8(i) if isinstance(_sl(eps[i]), str) else '', 'act': eps[i][1] or (ART[eps[i][8]][0] if isinstance(eps[i][8], int) and 0 <= eps[i][8] < len(ART) else ''), 'song': eps[i][2], 'year': eps[i][3], 'series': _ser8(i) if _ser8(i) != '_' else '',
                          'episode': EN[i] if not isinstance(EN, dict) and i < len(EN) else (EN.get(i) if isinstance(EN, dict) else None), 'cls': _KN.get(eps[i][4], ''), 'style': _sty(i),
                          'place': eps[i][9] if len(eps[i]) > 9 else '', 'img': eps[i][5], 'pos': eps[i][6], 'look': _look8(i)} for i in o8]
            _st8[t_] = len(o8)
        json.dump({'rule': 'eight per series, sudoku rules (stream.py); rebuilt every build', 'series': EIGHT}, open(HERE + '../../../lx/series_eight.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print('eight per series:', _st8)
    except Exception as _e: print('eight per series FAILED', repr(_e))
    data = {'pe': {str(i): v for i, v in sorted(PE.items())}, 'tv': {'names': TVN, 'visits': TVV, 'years': TVY}, 'sh': SH, 'e': eps, 'h': heroes, 'ch': CH, 'eo': EO, 'en': EN, 'arch': ARCHU, 'gr': GR, 'ar': ART, 'sty': styles,
            'w': [n for n in WAIT_NAMES if fold(n) in names], 'acad': ACAD, 'fulls': FULLS, 'yrs': YRS}
    stats = {'stills used': sorted(USED_ST), 'raw eps': RAW_EPS, 'raw shows': [o['t'] for o in SH], 'posters used': sorted(USED), 'heroes': st_hero, 'swaps': SWAPS, 'episodes': len(eps), 'poster levels (episodes)': {'%s %s' % k: v for k, v in sorted(plev.items(), key=str)}, 'poster levels (tiles)': {'%s %s' % k: v for k, v in sorted(tlev.items())}, 'photo buckets': dict(tiles), 'skips': dict(st), 'shows': [(o['t'], o['n']) for o in SH],
             'grammy cards': gr_names, 'artists': len(ART), 'embed': EMB, 'copy gaps': COPYGAP, 'show hero gaps': HEROGAP, 'show clip gaps': CLIPGAP,
             'channel seasons': dict(CHCOUNT), 'copy held': HELD, 'copy check before print': WCHK, 'copy batch1': (bfs[-1] if bfs else '', sum(1 for v in WSL.values()), sum(1 for d in WC.values() for v in d.values() if v)), 'channel heroes': CHHERO, 'stage covers': STAGECOVER, 'show seasons': MVSEA, 'stage by name alias': NAMEALIAS, 'stage seasons': {sn: dict(sorted(Counter(e[3] for e in eps if SH[e[7]]['t'] == sn).items(), reverse=True)) for sn in STAGES}, 'place labels': Counter((SH[e[7]]['t'], e[9]) for e in eps if len(e) > 9), 'tile heroes': TILEHERO, 'show heroes': [(o['t'], o.get('pe', ''), o.get('hv', '')) for o in SH if 'he' in o]}
    try: json.dump(_FC, open(_FCP, 'w'), indent=0)
    except Exception: pass
    try:
        import csv as _c; _w = _c.writer((os.makedirs('/tmp/sbw', exist_ok=True) or open('/tmp/sbw/prov.csv', 'w', newline='', encoding='utf-8'))); _w.writerow(['vid','show','year','act','song','clip_place','level','source','pho_id','picfile']); _w.writerows(PROV)
        try:
            import os as _o; _o.makedirs('/tmp/sbw', exist_ok=True); _w = csv.writer(open('/tmp/sbw/crop_fixes.csv', 'w', newline='', encoding='utf-8')); _w.writerow(['vid','show','year','act','song','pho_id','picfile','stored_crop','face_crop']); _w.writerows(CROPFIX)
        except Exception as _e: print('cropfix dump', _e)
    except Exception: pass
    return data, stats


if __name__ == '__main__':
    import sys
    t = open(sys.argv[1] if len(sys.argv) > 1 else HERE + '../../../lx/arc.html', encoding='utf-8').read()
    A, _ = json.JSONDecoder().raw_decode(t[t.index('var A = ') + 8:])
    d, s = build(A, HERE + 'class_table_dec09_v198.csv')
    print(json.dumps(s, indent=1, ensure_ascii=False))
    j = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    print('KB', len(j.encode()) // 1024)
    json.dump(d, open('/tmp/sbw/stream_data.json', 'w'), ensure_ascii=False, indent=0)
