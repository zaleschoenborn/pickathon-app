#!/usr/bin/env python3
"""Which style rules does Home really use? (Site Build, Dec 10 2026)

Home's ticket day picker and footer borrow styles from two big groups (Tickets 210 KB, Plan 83 KB). Home only needs a small part of each, so
src/pages.json marks those groups "lite": Home loads pages/<group>-home.css (just the rules listed in src/home_css_keep.json) and the full file
loads when the page itself opens. This script makes that list.

  python3 tools/home_css_subset.py          (needs the site served at http://127.0.0.1:8765, e.g. python3 -m http.server 8765, and Playwright)

For every rule in a lite group it asks the real Home, in many states, whether the rule's selector matches any element (hover, focus and other
"not yet" states are ignored on purpose, so a rule that only applies on tap is kept). States: phone, tablet and desktop sizes, tab and installed
app, the four site seasons (src/modes), the price feed normal / sold out / nearly gone / down, scrolled through every section.
A rule that matches nothing is left out; a selector the browser cannot test is kept. "seen" is every rule it looked at: build warns when a
rule appears that is not in "seen" (someone added Tickets or Plan styles after the last run), so Home can never silently miss one.
Run it again after you change the Tickets or Plan styles, then rebuild.
"""
import json, os, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import site_src as S

def main():
    pages = json.loads(S.rd(S.PAGES_JSON)); BI = S.BLOCKS.index(); cand = {}; groups = {}
    for g, v in pages.items():
        if g.startswith('_') or not v.get('lite'): continue
        ids = {}
        for name in v.get('blocks', []):
            if not name.endswith('.css'): continue
            keep, move = S.split_css(S.rd(BI[name]), set(v['scope']))
            for i, sel in S.rule_leaves(move): ids[i] = sel
        groups[g] = ids
    work = tempfile.mkdtemp(prefix='homecss-'); fin = os.path.join(work, 'in.json'); fout = os.path.join(work, 'out.json')
    json.dump(groups, open(fin, 'w'))
    node = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'home_css_subset.js')
    if subprocess.call(['node', node, fin, fout, S.ROOT]) != 0: sys.exit('the Home check failed; nothing written')
    res = json.load(open(fout)); keep = {}
    for g, ids in groups.items():
        k = sorted(i for i in ids if i in set(res[g]))
        keep[g] = {'keep': k, 'seen': sorted(ids)}
        print('%s: Home uses %d of %d rules' % (g, len(k), len(ids)))
    S.wr(os.path.join(S.SRC, 'home_css_keep.json'), json.dumps(keep, indent=0))
    print('wrote src/home_css_keep.json; now: python3 tools/site_src.py build')

if __name__ == '__main__': main()
