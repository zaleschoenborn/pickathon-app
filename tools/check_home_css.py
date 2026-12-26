#!/usr/bin/env python3
"""Home's small Tickets and Plan style files must hold what Home needs. Fails when the ticket section's rules are missing (a flaky crawl
dropped them, Dec 11) or when a rule in those styles has never been checked against Home (Dec 25: 5 rules were dropped with only a warning)."""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import site_src as S
need = ['t8-hero', 't8-day', 't8-go', 't8-bar', 't8-strip']  # Dec 20: Home's Come this August is the t8 Days step itself
t = open('pages/tickets-home.css').read(); bad = ['missing from Home: ' + n for n in need if n not in t]
pages = json.loads(S.rd(S.PAGES_JSON)); K = json.loads(S.rd(os.path.join(S.SRC, 'home_css_keep.json'))); BI = S.BLOCKS.index()
for g, v in K.items():
    n = 0; seen = set(v['seen'])
    for name in pages[g]['blocks']:
        if name.endswith('.css'): n += sum(1 for i, _ in S.rule_leaves(S.split_css(S.rd(BI[name]), set(pages[g]['scope']))[1]) if i not in seen)
    if n: bad.append('%d %s rule(s) never checked against Home: run python3 tools/home_css_subset.py (local server up), then build' % (n, g))
print('check_home_css:', 'ok' if not bad else '; '.join(bad)); sys.exit(1 if bad else 0)
