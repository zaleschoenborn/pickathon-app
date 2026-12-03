"""The growth line on the Archive timeline (Zale, Dec 2 19:12): color = where the act stands, width = how big they are, every six months.

Reads Artist Classification's live class path (master/Class_path_by_window_nov29_v4.csv, CURRENT.md "Path rebuilt" line; one row per
act-year per six-month window) and writes ledger/act_lines.json: per act (keyed by art_id, with its billed names) a list of
[date YYYY-MM, size 0-100, state] where state is
  n = no signal yet, d = the Deep cut signal is reached, s = Discovery (only in a window AFTER a Pickathon visit, where the discovery
  test passes), l = the Legend signal fires (or the act was booked as a Legend).
A state never steps back once reached (the line tells a career, it doesn't flicker), and the strongest wins: l > s > d > n.
Several act-years of one act are merged by date: the largest size and the strongest state. A missing size carries the last one.
No number is ever printed: size only sets the line's width.
Usage: python3 -I line_path.py <Class_path_by_window_*.csv>
"""
import csv, json, os, sys, hashlib
from collections import defaultdict

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ledger', 'act_lines.json')
RANK = {'n': 0, 'd': 1, 's': 2, 'l': 3}

def main():
    raw = open(SRC, 'rb').read()
    rows = list(csv.DictReader(open(SRC, encoding='utf-8')))
    # Zale Dec 2 19:14: one timeline, one score from the FIRST visit. Before it the line is neutral; at it the line takes that booking's
    # class; it turns Discovery once the first visit's discovery test passes (after the festival) and stays Discovery until the Legend
    # signal fires. Later bookings never change the line.
    first = {}
    for r in rows:
        a = (r.get('art_id') or '').strip(); y = (r.get('year') or '')[:4]
        if a and y.isdigit(): first[a] = min(first.get(a, y), y)
    by = defaultdict(lambda: defaultdict(lambda: [None, 'n', None]))
    names = defaultdict(set)
    for r in rows:
        a = (r.get('art_id') or '').strip()
        if not a or not r.get('point'): continue
        names[a].add(r['act'].strip())
        d = r['point'][:7]
        f0 = first[a] + '-08'
        own = (r.get('year') or '')[:4] == first[a]   # a row of the first visit's act-year
        st = 'n'
        if d >= f0:
            if own and r.get('point_kind') == 'booking' and r.get('class_booking') == 'Deep cut': st = 'd'
            if r.get('dc_deep_cut_signal_reached') == 'True': st = 'd'
            if own and r.get('discovery_pass') == 'True' and d > f0: st = 's'
            if r.get('lg_legend_signal') == 'True' or (own and r.get('class_booking') == 'Legend'): st = 'l'
        cell = by[a][d]
        try:
            v = round(float(r['window_dec']) * 10)
            cell[0] = v if cell[0] is None else max(cell[0], v)
        except (TypeError, ValueError):
            pass
        if RANK[st] > RANK[cell[1]]: cell[1] = st
        try:
            mr = float(r['median_room'])
            if mr > 0: cell[2] = mr if cell[2] is None else max(cell[2], mr)
        except (TypeError, ValueError):
            pass
    out = {}
    for a, cells in by.items():
        pts, last, best = [], None, 'n'
        for d in sorted(cells):
            v, st, mr = cells[d]
            if v is None: v = last
            if v is None: continue
            last = v
            if RANK[st] > RANK[best]: best = st
            pts.append([d, v, best, mr])
        # a single window far off its neighbors (Avett Brothers 2012: 100 between 61 and 68) is smoothed to the middle of the three
        sm = [p[1] if i in (0, len(pts) - 1) else sorted([pts[i - 1][1], p[1], pts[i + 1][1]])[1] for i, p in enumerate(pts)]
        for p, v in zip(pts, sm): p[1] = v
        # Zale Dec 2 19:27: width is the career high so far (peak magnitude), so a quiet touring year never reads as fading
        hi = 0
        for p in pts: hi = max(hi, p[1]); p[1] = hi
        # Zale Dec 2 19:45: how much bigger, in words. The typical room each window (median, so one festival slot can't make a club act
        # look like an arena act), smoothed against its neighbors, sorted into tiers; the tier only steps up. 0 clubs (under 500),
        # 1 halls (500+), 2 theaters (1,500+), 3 amphitheaters (3,500+), 4 arenas (10,000+). Only the tier leaves this file, never a size.
        rm = [p[3] for p in pts]
        sm2 = []
        for i, x in enumerate(rm):
            near = [y for y in rm[max(0, i - 1):i + 2] if y]
            sm2.append(sorted(near)[len(near) // 2] if len(near) >= 2 else (x if x else None))
        top = -1
        for p, x in zip(pts, sm2):
            t = -1 if not x else (4 if x >= 10000 else 3 if x >= 3500 else 2 if x >= 1500 else 1 if x >= 500 else 0)
            top = max(top, t); p[3] = top
        if pts: out[a] = {'names': sorted(names[a]), 'pts': pts}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('act lines: %d acts, from %s sha %s' % (len(out), os.path.basename(SRC), hashlib.sha256(raw).hexdigest()[:12]))

main()
