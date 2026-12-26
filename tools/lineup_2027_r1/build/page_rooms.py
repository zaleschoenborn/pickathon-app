#!/usr/bin/env python3
"""Room steps on the artist pages come from the artist's timeline, so the page and the player's notes say the same thing (last step of build_all.sh).

build.py drew them from the class path's size windows, with no date: Viagra Boys' page ended on "Now playing halls" while the timeline has theaters in
2021 and an arena in 2025. This takes those marks out and puts in the timeline's own steps (tl_feed.py: first reach, headlined, after the first record),
each at its place on the line, its year in data-y (design_studio-1299: style.css
prints it in the date column; the player reads the word alone, so the year stays out of the text). The first step is where the line starts and is not drawn.
Also here: a header photo whose crop missed the band (stream/artist_hero_fix.csv), and no lone share mark over an empty line on a page that has no
story, links or styles yet (design_studio-1347; the header keeps its own share button).
Reads and writes lx/artists/*.json; reads lx/timelines/*.json. Run from the repository root; running it twice changes nothing."""
import csv, glob, json, os, re
MON = {m: i + 1 for i, m in enumerate('jan feb mar apr may jun jul aug sep oct nov dec'.split())}
STEP = re.compile(r'<li class="ap2-d rs"[^>]*>.*?</li>', re.S)
ITEM = re.compile(r'<li class="ap2-(?:s|m|b)\b')
TL = {}
for p in glob.glob('lx/timelines/*.json'): TL.update(json.load(open(p, encoding='utf-8')))

HERO = {r['page']: r for r in csv.DictReader(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stream/artist_hero_fix.csv'), encoding='utf-8'))}
LONE = re.compile(r'<div class="ap2-top"><div class="ap2-soc"><button class="ap2-sc ap2-shr"[^>]*>(?:(?!</button>).)*</button></div></div>', re.S)


def tidy(k, h):
    if k in HERO:
        h = re.sub(r'(<img class="ap2-hp" src=")[^"]+("[^>]*object-position:)[^"]+', lambda m: m.group(1) + HERO[k]['picture'] + m.group(2) + HERO[k]['position'], h, count=1)
    for a, b in (('Play all 1 videos', 'Play the video'), ('<span>Play all 1</span>', '<span>Play</span>'), ('Watch all 1 video</', 'Watch the video</')): h = h.replace(a, b)   # one film (user_testing-104)
    return LONE.sub('', h)


def when(h):
    """The month an item on the line stands for: a visit is August; a dated line without a month is mid-year; story text has none."""
    m = re.match(r'<li class="ap2-s"[^>]*data-sy="(\d{4})"', h)
    if m: return int(m.group(1)) * 12 + 8
    m = re.search(r'<span class="ap2-md">(?:<small>([A-Za-z]{3})[a-z]*</small>)?\s*<b>(\d{4})</b>', h)
    return int(m.group(2)) * 12 + (MON.get((m.group(1) or '').lower(), 6)) if m else None


def page(h, rooms):
    h = STEP.sub('', h)
    at = [m.start() for m in ITEM.finditer(h)]
    if not at: return h
    dated = [(i, when(h[i:i + 700])) for i in at]
    first = next((d for _, d in dated if d), None)
    add = []
    for r in rooms:
        if r.get('baseline'): continue
        k = int(r['date'][:4]) * 12 + (int(r['date'][5:7]) if len(r['date']) >= 7 else 6)
        color = '#6b655e' if any('ap2-s' in h[i:i + 20] and d and d > k for i, d in dated) and not any('ap2-s' in h[i:i + 20] and d and d <= k for i, d in dated) else '#4f8a4a'
        li = '<li class="ap2-d rs" data-y="%s" style="--w:%s;--lc:%s"><i class="ap2-dm" aria-hidden="true"></i><span>%s</span></li>' % (r['date'][:4], [2.5, 4.5, 7, 10, 14][r['tier']], color, r['word'])
        later = [i for i, d in dated if d and d > k]
        if later: pos = later[0]
        else:   # after everything dated: at the end of the last list that holds an item
            pos = h.find('</ol>', at[-1])
            if pos < 0: continue
        add.append((pos, len(add), li))
    for pos, _, li in sorted(add, reverse=True): h = h[:pos] + li + h[pos:]
    return h


n = steps = 0
for p in sorted(glob.glob('lx/artists/*.json')):
    d = json.load(open(p, encoding='utf-8'))
    for k, h in d.items():
        g = tidy(k, h)
        if g != h: d[k] = h = g; n += 1
        if 'ap2-line-l' not in h: continue
        t = TL.get(re.sub(r'-y\d{4}$', '', k)); t = TL.get(t) if isinstance(t, str) else t
        g = page(h, (t or {}).get('rooms') or [])
        if g != h: d[k] = g; n += 1
        steps += len(STEP.findall(g))
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('page_rooms: %d pages changed, %d steps on the pages' % (n, steps))
