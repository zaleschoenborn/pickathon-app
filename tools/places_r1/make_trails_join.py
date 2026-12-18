"""Dec 18 (Zale 15:28: the orange trail stops short of Gnome Camp Trail / Main Street above the Windmill): close trail ends
that stop short of the trail they meet. Run after make_trails_pdf.py; patches trails.json in place and is safe to rerun.
JOINS: (color, end point, target point) in map units; dashes keep the trail's own dash length and period."""
import json, re, math, sys
P = sys.argv[1] if len(sys.argv) > 1 else 'tools/places_r1/trails.json'
JOINS = [('#E78C41', (1119.4, 2492.7), (1155.8, 2524.3))]
d = json.load(open(P))
for c, e, t in JOINS:
    row = [r for r in d['g'] if r[0] == c][0]
    if '/*j*/' in row[2] or 'M%.1f,%.1f' % e in row[2] and row[2].count('M%.1f,%.1f' % e) > 1: continue
    dx, dy = t[0] - e[0], t[1] - e[1]; D = math.hypot(dx, dy); ux, uy = dx / D, dy / D
    dash, per, stop = 11.4, 23.4, D - 3
    add = ''; s = per - dash
    while s < stop:
        a = s; b = min(s + dash, stop)
        add += 'M%.1f,%.1fL%.1f,%.1f' % (e[0] + ux * a, e[1] + uy * a, e[0] + ux * b, e[1] + uy * b)
        s += per
    key = 'M%.1f,%.1fL%.1f,%.1f' % (e[0] + ux * (per - dash), e[1] + uy * (per - dash), 0, 0)
    if add.split('L')[0] in row[2]: continue
    row[2] += add; print(c, 'joined', e, '->', t, add)
json.dump(d, open(P, 'w'))
