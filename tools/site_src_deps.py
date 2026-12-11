#!/usr/bin/env python3
"""Who calls whom, between the blocks in src/blocks (Site Build, Dec 6 2026).
   python3 tools/site_src_deps.py <block-file-or-substring> [...]   lists what each block defines (window.X, top-level names, ids and classes it
   creates) and which OTHER blocks mention those names. Use it before moving a block into a page group in src/pages.json: a block may move
   only when every outside mention is guarded (window.X && ..., typeof X) or itself lives in the same group."""
import os, re, sys
B = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'blocks')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import blocks as BLOCKS
BI = BLOCKS.index(); files = sorted(BI); text = {f: open(BI[f], encoding='utf-8').read() for f in files}
shell = open(os.path.join(os.path.dirname(B), 'shell.html'), encoding='utf-8').read()

def defs(code, f):
    d = set(re.findall(r'window\.([A-Za-z_$][\w$]{2,})\s*=(?!=)', code))
    if f.endswith('.js'):
        # top-level declarations only matter in blocks that are not wrapped in an IIFE
        if not re.match(r'\s*(/\*.*?\*/\s*)*(\(function|\(\(\)|!function|;\(function)', code, re.S):
            d |= set(re.findall(r'^(?:function|var|let|const|class)\s+([A-Za-z_$][\w$]{2,})', code, re.M))
    return d

def report(f, group=()):
    d = defs(text[f], f); out = {}
    for name in sorted(d):
        pat = re.compile(r'(?<![\w$.])' + re.escape(name) + r'(?![\w$])|window\.' + re.escape(name) + r'(?![\w$])')
        for g, t in text.items():
            if g == f or g in group: continue
            hits = [m.start() for m in pat.finditer(t)]
            if not hits: continue
            ctx = [t[max(0, h - 40):h + len(name) + 25].replace('\n', ' ') for h in hits[:2]]
            out.setdefault(name, []).append((g, len(hits), ctx))
        if pat.search(shell): out.setdefault(name, []).append(('src/shell.html (templates)', len(pat.findall(shell)), []))
    return d, out

if __name__ == '__main__':
    pick = [f for f in files if any(a in f for a in sys.argv[1:])]
    for f in pick:
        d, out = report(f, set(pick))
        print('== %s  (%d KB) defines %d names; used outside this set: %d' % (f, len(text[f]) // 1024, len(d), len(out)))
        for n, refs in out.items():
            print('   %-22s ' % n + '; '.join('%s x%d %s' % (g, c, ('| ' + ctx[0][:90]) if ctx else '') for g, c, ctx in refs[:4]))
