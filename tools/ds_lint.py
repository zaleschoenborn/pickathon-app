#!/usr/bin/env python3
"""Design-system guard (Design: Sitewide Rules, Dec 11 2026).
Counts, per CSS file in src/blocks, lx/lx.css (Lineup, Watch, artists) and tools/places_r1/places.css (the Farm): hard-coded hex colors, font sizes under 14px, !important, #root#root stacking and [style*=] inline-style hacks.
Fails if any file goes UP versus tools/ds_baseline.json; tools/publish/release.py runs it, so a release stops (Dec 25). Lowering is always fine.
  python3 tools/ds_lint.py          check
  python3 tools/ds_lint.py --update rewrite the baseline (only after a deliberate cleanup)
Rule: new CSS uses var(--ds-...) colors, text 14px or more, no !important, no #root stacking, no [style*=] selectors; give the element a ds- class instead."""
import glob, json, re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'tools', 'ds_baseline.json')
def counts():
    out = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'src/blocks/**/*.css'), recursive=True)) + [os.path.join(ROOT, 'lx/lx.css'), os.path.join(ROOT, 'tools/places_r1/places.css')]:
        t = re.sub(r'/\*.*?\*/', '', open(f).read(), flags=re.S)
        t = re.sub(r'--[\w-]+\s*:[^;}]*[;}]', '', t)  # token definitions may hold hex
        out[os.path.relpath(f, ROOT)] = {
            'hex': len(re.findall(r'#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b', t)),
            'small': len(re.findall(r'font(?:-size)?:\s*(?:[0-9]+\s+)?(?:[0-9]|1[0-3])(?:\.\d+)?px', t)),
            'important': t.count('!important'),
            'rootstack': len(re.findall(r'#root#root', t)),
            'inlinehack': len(re.findall(r'\[style\*=', t))}
    return out
cur = counts()
if '--update' in sys.argv:
    json.dump(cur, open(BASE, 'w'), indent=0, sort_keys=True); print('baseline written'); sys.exit(0)
base = json.load(open(BASE)); bad = []
for f, c in cur.items():
    b = base.get(f, {'hex': 0, 'small': 0, 'important': 0, 'rootstack': 0, 'inlinehack': 0})
    for k in c:
        if c[k] > b.get(k,0): bad.append(f'{f}: {k} {b.get(k,0)} -> {c[k]}')
if bad:
    print('ds_lint FAILED (new hard-coded color, small text or !important):'); print('\n'.join(bad)); sys.exit(1)
# every shared icon must match the one approved list (tools/icons_r1/icons.json)
import subprocess
r = subprocess.run([sys.executable, 'tools/icons_r1/apply.py', '--check'], capture_output=True, text=True)
if r.returncode: print('ds_lint FAILED (an icon differs from the approved set):'); print((r.stdout + r.stderr).strip()[-800:]); sys.exit(1)
print('ds_lint ok:', sum(c['hex'] for c in cur.values()), 'hex,', sum(c['small'] for c in cur.values()), 'small,', sum(c['important'] for c in cur.values()), '!important (baseline or lower)')
