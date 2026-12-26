"""Career points for the Archive timeline (Zale, Dec 2 18:18: "pull off what you want" from Artist Classification's timeline).

Reads Artist Classification's checked export (work/copy_review/ask_ac/returns/Returns_export_from_store.csv, the one file Copy reads;
CURRENT.md line for the research store) and writes ledger/career_points.csv: one row per distinct checked fact per act (art_id),
with a year, an optional month, a kind and a short line. Nothing here is a second copy of the source: it is a derived pick,
rebuilt from the export every time.

Rules:
- printable == yes only (checked=yes, no name collisions; the export already routes the rest out).
- kinds kept: after, before, record, award, stakes, press, festival_year, origin (dated only), award rows, year-end summaries.
  Left out: pickathon_bio (our own bios), sound, verdict, own_words, credit (not events on a date).
- the same fact repeats once per festival year in the export: kept once per act (by text).
- award rows: "Won <category>, <org>" / "Nominated for <category>, <org>"; dropped when a written return already tells it.
- year-end rows: "<Record> made year-end lists at A, B and C" (publications named, never counted: no counts on the site).
Dec 2 18:21 (Zale: records, year-end lists, awards, charts, pop culture; "use them unchecked"; 18:24 "redo them all"): the full research
store (Research_search_draft_nov23_v4.sqlite) adds, for every act: studio albums with release dates (alb), TV and session spots and the
big festivals (evidence: TV / session / festival), and the chart, certification and headline pieces of the research notes (peak moment,
latest positive fact). Those carry checked=no in the output so a checked line can replace them later. Rows flagged suspect or denied
as a wrong-act match are left out.
Usage: python3 -I career_points.py <Returns_export_from_store.csv> <Research_search_draft_nov23_v4.sqlite>
"""
import csv, hashlib, re, sys, os, sqlite3
from collections import defaultdict

SRC = sys.argv[1]
DB = sys.argv[2] if len(sys.argv) > 2 else ''
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ledger', 'career_points.csv')
KEEP = {'return: after': 'after', 'return: before': 'before', 'return: record': 'record', 'return: award': 'award',
        'return: stakes': 'turn', 'return: press': 'press', 'return: festival_year': 'festival', 'return: origin': 'origin',
        'award': 'award_row', 'yearend: summary': 'list'}
RANK = {'chart': 1, 'tv': 2, 'album': 2, 'moment': 3, 'fest': 6, 'award': 1, 'award_row': 2, 'after': 3, 'before': 3, 'record': 4, 'turn': 4, 'press': 5, 'festival': 5, 'list': 6, 'origin': 7}
MON = {m: i + 1 for i, m in enumerate('jan feb mar apr may jun jul aug sep oct nov dec'.split())}

def yr_mon(r):
    """Year from item_year; month only when date_precision itself starts with that year and a month."""
    y = (r.get('item_year') or '').split('.')[0]
    if not re.fullmatch(r'(19|20)\d\d', y): return None, None
    p = (r.get('date_precision') or '').strip()
    m = re.match(r'^(\d{4})-(0[1-9]|1[0-2])(?!\d)', p)
    if m and m.group(1) == y: return y, int(m.group(2))
    m = re.match(r'^([A-Za-z]{3})[a-z]*\.? (?:\d{1,2}, )?(\d{4})', p)
    if m and m.group(2) == y and m.group(1).lower() in MON: return y, MON[m.group(1).lower()]
    return y, None

def tcase(s):
    s = s.strip().strip('"“”')
    if s.isupper(): s = ' '.join(w.capitalize() for w in s.lower().split())
    s = re.sub(r'(?<=\s)(Of|The|And|For|In|A|An|On|By)(?=\s)', lambda m: m.group(1).lower(), s)
    return re.sub(r'^(\w)', lambda m: m.group(1).upper(), s)

def award_line(t):
    f = [x.strip() for x in t.split('|')]
    if len(f) < 4: return None, None
    org, cat, res = f[0], tcase(f[1]), f[3].lower()
    # a 'category' that is really the ceremony or the record itself says nothing: left out
    if re.search(r'(awards|honors)$', cat, re.I) or not re.search(r'\b(year|best|award|prize|song|album|artist|act|performance|vocalist|instrumental|group|duo|entertainer|recording|trailblazer|band|newcomer|breakthrough|hall of fame)\b', cat, re.I): return None, None
    won = res.startswith('won')
    if not (won or res.startswith('nominat')): return None, None
    return ('Won ' if won else 'Nominated for ') + cat + ', ' + org, won

def pub(name):
    n = name.strip()
    m = re.search(r"(?:[\u2019']s|s[\u2019']) ", n)
    n = n[:m.start() + (1 if n[m.start()] == 's' else 0)] if m else re.sub(r'\s*\b(19|20)\d\d\b.*$', '', n)
    n = n.split(':')[0].strip(' ,;')
    if not n or re.match(r'^(the\s+)?(best|top|\d)', n, re.I): return ''
    return n

def list_line(t):
    """Dec 22 (artist_classification-436): no title, no line."""
    m = re.match(r'^(.*?): on \d+ year-end lists? (?:for (\d{4})|\(all-time or undated lists\)): (.*)$', t.strip())
    if not m: return None
    rec = m.group(1).strip()
    raw = [x for x in m.group(3).split(';') if x.strip()]
    # Dec 22 (artist_classification-436): an all-time, genre or "last N years" list carries no year of its own; it never dates a beat.
    # A year-end beat names only lists whose own title holds that year ("Best Albums of 2012", "Pazz & Jop 2012").
    if m.group(2): raw = [x for x in raw if m.group(2) in x and not re.search(r'\b(last|past)\s+\d+\s+years|all[- ]time|greatest|decade|by user score', x, re.I)]
    if not rec or rec.lower() in ('untitled', 'unknown', 'album', 'record'): return None
    lists = [pub(x) for x in raw]
    seen = []
    for p_ in lists:
        if p_ and p_ not in seen: seen.append(p_)
    if not seen: return None
    names = seen[:3]
    who = names[0] if len(names) == 1 else ', '.join(names[:-1]) + ' and ' + names[-1]
    return rec + ' made year-end lists at ' + who if m.group(2) else rec + ' made all-time lists at ' + who

def tok(t):
    return {w for w in re.findall(r'[a-z0-9]+', t.lower()) if len(w) > 3}


MONTHS = 'january february march april may june july august september october november december'.split()
TV = [('NPR Tiny Desk', 'Played an NPR Tiny Desk concert'), ('Later... with Jools Holland', 'On Later... with Jools Holland'),
      ('Late Show with Stephen Colbert', 'On The Late Show with Stephen Colbert'), ('Conan (TBS)', 'On Conan'),
      ('Tonight Show Starring Jimmy Fallon', 'On The Tonight Show Starring Jimmy Fallon'), ("Late Night with Conan O'Brien", "On Late Night with Conan O'Brien"),
      ('Late Night with Seth Meyers', 'On Late Night with Seth Meyers'), ('Late Night with Jimmy Fallon', 'On Late Night with Jimmy Fallon'),
      ('Late Late Show with Craig Ferguson', 'On The Late Late Show with Craig Ferguson'), ('Late Late Show with James Corden', 'On The Late Late Show with James Corden'),
      ('Austin City Limits (TV)', 'Taped Austin City Limits for PBS'), ('Saturday Night Live', 'On Saturday Night Live')]
FEST = [('Newport Folk Festival', 'Played Newport Folk Festival'), ('Austin City Limits Festival', 'Played Austin City Limits Festival')]
KEYS = re.compile(r'billboard|\bno\. ?\d|#\d|\btop \d|chart|riaa|gold|platinum|certified|headlin|sold out|sold-out|tiny desk|tonight show|colbert|fallon|kimmel|letterman|conan|saturday night live|\bsnl\b|jools|austin city limits|red rocks|hollywood bowl|madison square|ryman|glastonbury|coachella|grammy', re.I)
BAD = re.compile(r'\b(verified absence|class path|no events|page has|not stated|unclear|need|todo|tbd|claimed only)\b', re.I)

def clean_seg(t):
    t = re.sub(r'\[[^\]]*\]', '', t)
    t = re.sub(r'\s*[\[(][^\])]*$', '', t)          # a bracket the note cut off
    t = re.sub(r'^\s*(19|20)\d\d\s+(?=[A-Z])', '', t)
    t = re.sub(r'\*+|^[\u2026.\s]+|^(newest|peak|latest)\s*:\s*', '', t.strip(), flags=re.I)
    t = re.sub(r'\bHOLD-\d{4}\s*[\u2014-]\s*', '', t)
    t = re.sub(r'^(within|by|in|since)\s+\d{4}\s*:\s*', '', t, flags=re.I)
    t = re.sub(r'\s*\((?=[^)]*\b(including|incl|claimed|verified|source|per)\b)[^)]*\)', '', t, flags=re.I)
    t = re.sub(r'\s+', ' ', t).strip(' ;,.-\u2014')
    return t[:1].upper() + t[1:] if t else t

def add_store(by, names):
    c = sqlite3.connect(DB)
    nm = defaultdict(set)
    for a, n in c.execute('select art_id, act_on_bill from bill'):
        if a: nm[a].add(n.strip())
    have = lambda a, y: [p for p in by[a].values() if p['year'] == y]
    def put(a, y, mo, kind, text, fid):
        if not a or a not in nm or not text: return
        y = str(y)
        if not re.fullmatch(r'(19|20)\d\d', y): return
        tt = tok(text)
        for p in have(a, y):   # the same news already told that year (checked lines came first and win)
            pt = tok(p['text'])
            if tt and len(tt & pt) / len(tt) >= 0.5: return
        if text in by[a]: return
        names[a] |= nm[a]
        by[a][text] = {'art_id': a, 'year': y, 'month': mo or '', 'kind': kind, 'rank': RANK[kind], 'text': text, 'fact_id': fid, 'checked': 'no'}
    # records: studio albums with a release year; wrong-act matches (suspect, denied) left out
    # confirmed matches only, except an act's earliest record (early self-released debuts are often listed only on the artist page);
    # a guest spot can still read as 'confirmed' (Margo Price's Hard Headed Woman names Tyler Childers): known ones are skipped by id
    NOT_THEIRS = {'ALB-006177'}
    rows_ = list(c.execute("select art_id, album, release_date, release_year, label, alb_id, act_match from alb where counts_as_album='yes' and act_match in ('confirmed','unverified') and release_year is not null"))
    first_c = {}
    for a, alb, rd, ry, label, fid, am in rows_:
        if am == 'confirmed' and fid not in NOT_THEIRS: first_c[a] = min(first_c.get(a, 9999), int(ry))
    first_u = {}
    for a, alb, rd, ry, label, fid, am in rows_:
        if am == 'unverified' and int(ry) < first_c.get(a, 9999) and (a not in first_u or int(ry) < first_u[a][0]): first_u[a] = (int(ry), fid)
    for a, alb, rd, ry, label, fid, am in rows_:
        if fid in NOT_THEIRS or (am == 'unverified' and first_u.get(a, (0, ''))[1] != fid): continue
        y = str(int(ry)); mo = None
        m = re.match(r'([A-Za-z]+) \d{1,2}, (\d{4})', rd or '')
        if m and m.group(2) == y and m.group(1).lower() in MONTHS: mo = MONTHS.index(m.group(1).lower()) + 1
        if any(alb.lower() in p['text'].lower() for p in have(a, y)): continue   # a written line already tells this record
        lab = (label or '').strip()
        put(a, y, mo, 'album', 'Released ' + alb.strip() + (' on ' + lab if lab and lab.lower() not in ('no label', 'none', '-', 'self-released') else ''), fid)
    # TV, sessions, the big festivals
    for a, ctx, iy, wac, fid in c.execute("select art_id, context, item_year, wrong_act_check, fact_id from facts where kind='evidence: TV / session / festival' and coalesce(alb_id,'') not in (select alb_id from alb where act_match in ('denied','suspect'))"):
        if not iy or 'deny' in (wac or '') or 'suspect' in (wac or ''): continue
        head = (ctx or '').split(' - ')[0].strip()
        mo = None
        m = re.search(r' - (' + '|'.join(MONTHS) + r') - ', (ctx or '').lower())
        if m: mo = MONTHS.index(m.group(1)) + 1
        for key, line in TV:
            if head == key: put(a, int(iy), mo, 'tv', line, fid)
        for key, line in FEST:
            if head == key: put(a, int(iy), mo, 'fest', line, fid)
    # charts, certifications, headline shows and TV from the research notes (unchecked; Zale Dec 2 18:21)
    for a, iy, txt, wac, fid in c.execute("select art_id, item_year, coalesce(nullif(print_text,''), text, ''), wrong_act_check, fact_id from facts where kind in ('evidence: research: peak moment','evidence: research: latest positive fact','evidence: story pack: since') and coalesce(alb_id,'') not in (select alb_id from alb where act_match in ('denied','suspect'))"):
        if 'deny' in (wac or '') or 'suspect' in (wac or ''): continue
        for seg in re.split(r';\s+|\s+\|\s+|(?<=[a-z0-9)])\.\s+(?=[A-Z*])', txt or ''):
            t = clean_seg(seg)
            if not (18 <= len(t) <= 180) or not KEYS.search(t) or BAD.search(t) or re.search(r'(No\.|incl\.|with|and|at|the)$', t): continue
            if re.search(r'metacritic|pitchfork|allmusic|\d(\.\d)?/(5|10)\b|\breviews\)|score', t, re.I): continue   # scores never print
            if re.search(r'\b(own shows|forty|thirty|twenty|dozens|\d+ shows)\b', t, re.I): continue   # counts never print
            ys = re.findall(r'\b(19[6-9]\d|20[0-2]\d)\b', t)
            y = ys[0] if ys else (str(int(iy)) if iy else '')
            mo = None
            m = re.search(r'\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (?:\d{1,2},? )?' + y, t)
            if m: mo = MON[m.group(1).lower()]
            kind = 'chart' if re.search(r'billboard|\bno\. ?\d|#\d|chart|riaa|gold|platinum|certified', t, re.I) else ('tv' if re.search(r'tiny desk|tonight show|colbert|fallon|kimmel|letterman|conan|saturday night live|jools|austin city limits', t, re.I) else 'moment')
            put(a, y, mo, kind, t, fid)

YE_TITLE = {}
def load_titles():
    """(art_id, list title) -> record title, from year_end_placement facts in the store whose alb_id is blank"""
    if not DB: return
    c = sqlite3.connect(DB)
    for a, ctx, txt in c.execute("select art_id, context, text from facts where kind='year_end_placement' and (alb_id is null or alb_id='') and context is not null and context<>''"):
        lt = (txt or '').split(' | ')[0].strip().lower()
        if lt: YE_TITLE[(a, lt)] = ctx.strip().replace('\u2019', "'")

# Dec 26 (artist_classification-596, -599): two batches of radio and year-end chart rows wait for a grouped layout; one line per chart row
# buried an act's own story, and pushed its own album lines out ("already told that year").
HOLD = ('RET:D24G', 'RET:D24H')
CHART = re.compile(r'year-end Top 100|radio airplay|World Music Charts Europe|Roots Music Report|Living Blues (?:radio|airplay|monthly)', re.I)   # the same kind of row, wherever it sits
# scores never print (site rule): a row that is about a critic or user score is left out whole
SCORE = re.compile(r'\bcritics?.{0,12} score|\buser score|\bscor(?:e|ed|es|ing) (?:of )?\d|\bholds an? .{0,30}score|\baggregate score|\bmetascore|\b(?:scored|gave|rated) it (?:an? )?\d', re.I)
BAD_ALB = set()   # Dec 23 (artist_classification-452): albums the store marks as another act's (denied, suspect); nothing tied to them prints

def main():
    if DB:
        c = sqlite3.connect(DB)
        BAD_ALB.update(r[0] for r in c.execute("select alb_id from alb where act_match in ('denied','suspect') and alb_id is not null and alb_id<>''"))
    load_titles()
    raw = open(SRC, 'rb').read()
    sha = hashlib.sha256(raw).hexdigest()[:12]
    rows = list(csv.DictReader(open(SRC, encoding='utf-8')))
    by = defaultdict(dict)          # art_id -> text -> row
    names = defaultdict(set)
    for r in rows:
        if r.get('printable') != 'yes' or not r.get('art_id'): continue
        if (r.get('alb_id') or '') in BAD_ALB: continue
        if (r.get('fact_id') or '').startswith(HOLD): continue
        if CHART.search((r.get('print_text') or '') + ' ' + (r.get('text') or '')): continue
        if SCORE.search((r.get('print_text') or '') + ' ' + (r.get('text') or '')): continue
        k = KEEP.get(r.get('kind', ''))
        if not k: continue
        y, mo = yr_mon(r)
        if not y: continue
        t = (r.get('print_text') or '').strip() or ((r.get('text') or '').strip() if k not in ('award_row', 'list') else '')
        won = None
        if k == 'award_row': t, won = award_line(t)
        elif k == 'list':
            if t.lower().startswith('a record:'):   # Dec 22 (artist_classification-436): no alb_id: the record's title comes from the store row's context; none, no line
                ttl = ''
                for ln in re.split(r';\s*', t.split(': ', 2)[-1] if t.count(': ') >= 2 else ''):
                    ttl = YE_TITLE.get((r['art_id'], ln.strip().lower()), '')
                    if ttl: break
                t = (ttl + t[len('a record'):]) if ttl else ''
            t = list_line(t) if t else None
        if t:   # scores never print (site rule): drop a score clause, keep the sentence
            t = re.sub(r'[;,]?\s*(?:a\s+)?(?:Metacritic|Pitchfork|AllMusic)(?: score(?: of)?)?\s+\d+(?:\.\d)?(?:/\d+)?(?:\s*\(\d+ reviews\))?', '', t)
            t = re.sub(r'\s+([.;,])', r'\1', t).strip()
        if t and len(t) > 240:   # a long return keeps its first sentence when that sentence stands alone
            first = re.split(r'(?<=[.!?])\s+(?=[A-Z])', t)[0]
            t = first if len(first) <= 240 else None
        if not t or '\n' in t: continue
        a = r['art_id']; names[a].add(r['act_on_bill'].strip())
        if t not in by[a]:
            by[a][t] = {'art_id': a, 'year': y, 'month': mo or '', 'kind': k if k != 'award_row' else ('award_won' if won else 'award_nom'),
                        'rank': RANK[k] + (0 if won is not False else 3), 'text': t, 'fact_id': r.get('fact_id', ''), 'checked': 'yes'}

    if DB:
        add_store(by, names)
    # Dec 26: Billboard rows come one per chart per record ("peaked at No. 154 on the Billboard 200 chart (1 week on the chart)"). One line a record,
    # and only when the place is news: the Billboard 200 down to 100, else a top ten on one of its other charts. Ranked under the year-end lists
    # unless it topped a chart or made the Billboard 200's top ten, so it no longer hides the lists or the album itself.
    BB = re.compile(r'^(.+?) peaked at No\. (\d+) on the Billboard (.+?) chart(?: \(.*\))?\.?$')
    for a, d in by.items():
        g = defaultdict(list)
        for t in list(d):
            m = BB.match(t.replace('Billboard Billboard', 'Billboard'))
            if m: g[m.group(1).lower()].append((int(m.group(2)), m.group(3), m.group(1), d.pop(t)))
        for rec, L in g.items():
            top = [x for x in L if x[1] == '200' and x[0] <= 100] or sorted((x for x in L if x[1] != '200' and x[0] <= 10), key=lambda x: x[0])
            if not top: continue
            n, ch, ttl, p = top[0]
            t = '%s reached No. %d on the Billboard %s' % (ttl, n, ch if ch == '200' else ch + ' chart')
            d[t] = dict(p, text=t, kind='chart', rank=2 if n == 1 or (ch == '200' and n <= 10) else 7)
    out = []
    for a, d in by.items():   # won and nominated for the same category in the same year: keep the win
        wins = {(p['year'], p['text'][4:]) for p in d.values() if p['kind'] == 'award_won'}
        wt = [(p['year'], tok(p['text'][4:].split(',')[0])) for p in d.values() if p['kind'] == 'award_won']
        for t in [t for t, p in d.items() if p['kind'] == 'award_nom' and any(y == p['year'] and tok(t[len('Nominated for '):].split(',')[0]) <= w for y, w in wt)]: del d[t]
        # several nominations from one body in one year read as one line: "Nominated for A and B, Grammy"
        grp = defaultdict(list)
        for t, p in d.items():
            if p['kind'] == 'award_nom': grp[(p['year'], t.rsplit(', ', 1)[-1])].append(t)
        for (y, org), ts in grp.items():
            if len(ts) < 2: continue
            cats = [t[len('Nominated for '):].rsplit(', ', 1)[0] for t in ts]
            line = 'Nominated for ' + (cats[0] + ' and ' + cats[1] if len(cats) == 2 else ', '.join(cats[:2]) + ' and more') + ', ' + org
            keep = dict(d[ts[0]]); keep['text'] = line
            for t in ts: del d[t]
            d[line] = keep
    for a, d in by.items():
        pts = list(d.values())
        written = [p for p in pts if not p['kind'].startswith('award_')]
        for p in pts:   # an award row that a written line of the same year already tells is dropped
            if p['kind'].startswith('award_'):
                ct = tok(p['text'].split(',')[0].replace('Won ', '').replace('Nominated for ', ''))
                if any(w['year'] == p['year'] and len(ct & tok(w['text'])) >= max(1, len(ct) - 1) for w in written): continue
            p['names'] = ';'.join(sorted(names[a])); out.append(p)
    for p in out:   # a written line about a win ranks with the awards; a year in brackets that repeats the date goes
        if p['rank'] > 1 and re.match(r'^(won|wins)\b|.* won (the )?(best|album of the year|song of the year|artist of the year|emerging|a grammy)', p['text'], re.I): p['rank'] = 1
        p['text'] = re.sub(r'\s*\(' + p['year'] + r'\)', '', p['text'])
    for p in out:   # a paper's mark out of ten goes, the sentence stays; Billboard is named once
        p['text'] = re.sub(r"\s*\((?:[A-Z][\w&'. ]{2,30} )\d(?:\.\d)?/10\)", '', p['text'])
        p['text'] = re.sub(r"[;,] (?:[A-Z][\w&'. ]{2,30} )(?:gave (?:it )?)?\d(?:\.\d)?/10(?=[.;,]|$)", '', p['text']).replace('Billboard Billboard', 'Billboard')
    for p in out:   # a clause about Pickathon goes (the visit card already says it); a line that is only about Pickathon goes too
        p['text'] = re.sub(r',?\s*[^,.;]*\bPickathon\b[^,.;]*(?=[.;]|$)', '', p['text']).strip(' ,;')
        if p['text'] and not p['text'].endswith(('.', '!', '?')) and p['kind'] in ('after', 'before', 'record', 'turn', 'origin', 'award', 'press'): p['text'] += '.'
    out = [p for p in out if p['text'].count('(') == p['text'].count(')') and not re.search(r'[_=]|\b(TODO|tbd|n/a)\b', p['text']) and (len(p['text']) >= 18 or p['kind'] == 'tv') and 'pickathon' not in p['text'].lower()]
    out.sort(key=lambda p: (p['art_id'], p['year'], p['month'] or 6, p['rank']))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=['art_id', 'names', 'year', 'month', 'kind', 'rank', 'text', 'fact_id', 'checked'])
        w.writeheader(); w.writerows(out)
    print('career points: %d rows, %d acts, from %s sha %s' % (len(out), len(by), os.path.basename(SRC), sha))

main()
