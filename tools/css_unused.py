#!/usr/bin/env python3
"""Old style rules that never match anything (Site Build, Dec 6 2026; Zale said yes to deleting them).
   python3 tools/css_unused.py merge OUT.json IN1.json IN2.json ...   merge crawl results (tools/css_usage_crawl.js) into one used-rule list
   python3 tools/css_unused.py list USED.json BLOCK.css [...]          -> src/css_drop.json: for each block, the rules to drop at build time
The build (tools/site_src.py) leaves out every rule listed in src/css_drop.json; the source files keep them, so a rule is restored by taking
it off the list. Never dropped, even when unused in the crawl: rules with an interactive state (:hover, :focus..., :checked, :target...),
rules inside print / reduced-motion / other media the crawl doesn't emulate, @font-face, @keyframes and anything the parser can't read."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); BLK = os.path.join(ROOT, 'src', 'blocks')
KEEP_SEL = re.compile(r':(hover|focus|focus-visible|focus-within|active|checked|target|disabled|enabled|visited|placeholder-shown|invalid|valid|indeterminate|autofill|-webkit-autofill|fullscreen|modal|popover-open|open)\b|::backdrop|::placeholder|::selection|::-webkit-(?!scrollbar)', re.I)
KEEP_MEDIA = re.compile(r'print|prefers-|forced-colors|inverted|scripting|update|any-hover|any-pointer', re.I)
norm = lambda s: re.sub(r'\s+', ' ', re.sub(r'/\*.*?\*/', '', s, flags=re.S)).strip()

def merge(out, ins):
    used = {}
    for f in ins:
        for k, v in json.load(open(f)).items(): used.setdefault(k, set()).update(norm(x) for x in v)
    json.dump({k: sorted(v) for k, v in used.items()}, open(out, 'w')); print('merged', len(used), 'sheets,', sum(len(v) for v in used.values()), 'used rules')

def rules_of(css, media=''):
    import tinycss2
    out = []
    for r in tinycss2.parse_stylesheet(css, skip_whitespace=True, skip_comments=True):
        if r.type == 'error': raise ValueError('unreadable')
        if r.type == 'qualified-rule': out.append((media, norm(tinycss2.serialize(r.prelude))))
        elif r.type == 'at-rule' and r.lower_at_keyword in ('media', 'supports') and r.content is not None:
            out += rules_of(tinycss2.serialize(r.content), (media + ' @' + r.lower_at_keyword + norm(tinycss2.serialize(r.prelude))).strip())
    return out

def listing(usedf, blocks):
    used = json.load(open(usedf))
    # an inline sheet's key is 'inline:<length>:<first 80 chars>' of the served (unminified) text = the block file's text
    drop = {}; report = []
    for name in blocks:
        txt = open(os.path.join(BLK, name), encoding='utf-8').read()
        key = 'inline:%d:%s' % (len(txt), txt[:80])
        u = set(used.get(key, []))
        if not u:
            cand = [k for k in used if k.startswith('inline:%d:' % len(txt))]
            u = set(used[cand[0]]) if cand else set()
        try: rules = rules_of(txt)
        except ValueError: report.append((name, 'unreadable, left whole', 0, 0)); continue
        d = [sel for media, sel in rules if sel not in u and not KEEP_SEL.search(sel) and not KEEP_MEDIA.search(media)]
        drop[name] = sorted(set(d)); report.append((name, 'ok' if u else 'NO USAGE FOUND (left whole)', len(rules), len(d)))
        if not u: drop[name] = []
    json.dump(drop, open(os.path.join(ROOT, 'src', 'css_drop.json'), 'w'), indent=0)
    for r in report: print('%-28s %-28s rules %5d  drop %5d' % r)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['merge']: merge(a[1], a[2:])
    elif a[:1] == ['list']: listing(a[1], a[2:])
    else: sys.exit(__doc__)
