#!/usr/bin/env python3
"""Stamp one build number into the files a returning visitor's phone compares (Round 3.5 QC cache fix, Nov 11 2026).
   python3 tools/stamp_build.py 5191            (today's date, Pacific)
   python3 tools/stamp_build.py 5191 20261112   (a given date)
   python3 tools/stamp_build.py 5191 --root DIR (stamp a copy of the site in DIR instead of this checkout)
   Writes:
     index.html   window.__pkBuild='YYYYMMDD-NNNN'  and  focus.js?v=NNNN
     sw.js        line 1 "// Pickathon service worker. Build YYYYMMDD-NNNN", const V='pk-YYYYMMDD-NNNN', SHELL focus.js?v=NNNN
     version.json {"build":NNNN,"stamp":"YYYYMMDD-NNNN","v":"pk-YYYYMMDD-NNNN"}   (the page fetches it with cache:'no-store'; the service worker never caches it)
   Run it as the last step before every deploy. Safe to run again."""
import datetime, json, os, re, sys

args = [a for a in sys.argv[1:]]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if '--root' in args:
    i = args.index('--root'); root = os.path.abspath(args[i + 1]); del args[i:i + 2]
if not args or not re.fullmatch(r'\d{3,6}', args[0]): sys.exit(__doc__)
n = int(args[0])
if len(args) > 1:
    day = args[1]
    if not re.fullmatch(r'20\d{6}', day): sys.exit('date must be YYYYMMDD')
else:
    day = (datetime.datetime.utcnow() - datetime.timedelta(hours=8)).strftime('%Y%m%d')
stamp = '%s-%04d' % (day, n); V = 'pk-' + stamp

def sub1(s, pat, rep, what):
    s2, k = re.subn(pat, rep, s, count=1)
    if k != 1: sys.exit('stamp_build: could not find ' + what)
    return s2

# Dec 6 (Site Build, source split): index.html is made from src/ by tools/site_src.py. The stamp goes into the source files, then the build runs.
if os.path.exists(os.path.join(root, 'src', 'shell.html')):
    import subprocess
    SS = [sys.executable, os.path.join(root, 'tools', 'site_src.py')]
    # someone edited index.html directly (an older tool, or by hand): bring each changed block into src/ first, so the build can't drop it
    if subprocess.call(SS + ['check'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) != 0:
        print('stamp_build: index.html was edited outside src/; absorbing the change')
        if subprocess.call(SS + ['absorb']) != 0: sys.exit('stamp_build: stopped. Move the index.html change into src/ by hand (see src/README.md), then stamp again.')
    blk = os.path.join(root, 'src', 'blocks')
    sys.path.insert(0, os.path.join(root, 'tools')); import blocks as BLOCKS; BI = BLOCKS.index()
    BP = r"""window\.__pkBuild\s*=\s*['"][^'"]*['"]"""   # source is Prettier-formatted, so quotes and spacing vary
    bf = [f for f in sorted(BI) if re.search(BP, open(BI[f], encoding='utf-8').read())]
    if len(bf) != 1: sys.exit('stamp_build: expected exactly one block in src/blocks setting window.__pkBuild, found %d' % len(bf))
    p = BI[bf[0]]; s = open(p, encoding='utf-8').read()
    s = sub1(s, BP, "window.__pkBuild = '%s'" % stamp, '__pkBuild in ' + bf[0]); open(p, 'w', encoding='utf-8').write(s)
    p = os.path.join(root, 'src', 'shell.html'); s = open(p, encoding='utf-8').read()
    s = sub1(s, r'src="focus\.js(\?v=[^"]*)?"', 'src="focus.js?v=%d"' % n, 'focus.js script tag in src/shell.html')
    s = sub1(s, r'src="lx/lx\.js(\?v=[^"]*)?"', 'src="lx/lx.js?v=%d"' % n, 'lx.js script tag in src/shell.html')
    open(p, 'w', encoding='utf-8').write(s)
    subprocess.check_call(SS + ['build'])
else:
    p = os.path.join(root, 'index.html'); s = open(p, encoding='utf-8').read()
    s = sub1(s, r"window\.__pkBuild='[^']*'", "window.__pkBuild='%s'" % stamp, '__pkBuild in index.html')
    s = sub1(s, r'src="focus\.js(\?v=[^"]*)?"', 'src="focus.js?v=%d"' % n, 'focus.js script tag in index.html')
    s = sub1(s, r'src="lx/lx\.js(\?v=[^"]*)?"', 'src="lx/lx.js?v=%d"' % n, 'lx.js script tag in index.html')   # Dec 2 (Zale didn't see the new Archive): the page code's cache key follows the build
    open(p, 'w', encoding='utf-8').write(s)

p = os.path.join(root, 'sw.js'); s = open(p, encoding='utf-8').read()
s = sub1(s, r'^// Pickathon service worker\. Build [0-9-]+', '// Pickathon service worker. Build ' + stamp, 'line-1 build comment in sw.js')
s = sub1(s, r"const V='[^']*'", "const V='%s'" % V, "const V in sw.js")
s = sub1(s, r"'focus\.js(\?v=[^']*)?'", "'focus.js?v=%d'" % n, 'focus.js in the sw.js SHELL list')
s = sub1(s, r"'lx/lx\.js(\?v=[^']*)?'", "'lx/lx.js?v=%d'" % n, 'lx.js in the sw.js SHELL list')
open(p, 'w', encoding='utf-8').write(s)

import subprocess; subprocess.check_call([sys.executable, os.path.join(root, 'tools', 'data_runtime.py')])   # data.rt.json: the copy of data.json the page downloads (speed step 3)
open(os.path.join(root, 'version.json'), 'w', encoding='utf-8').write(json.dumps({'build': n, 'stamp': stamp, 'v': V}, separators=(',', ':')) + '\n')
print('stamped', stamp, 'in', root)
