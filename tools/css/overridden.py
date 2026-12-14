"""Finds declarations that a later rule with the same selector (same media context) always overrides.
Only the always-loaded stylesheets, in the order shell.html loads them. Prints a size estimate; --apply is not here:
the rewrite lives in tools/css/rewrite.py so the check is separate from the change."""
import re, os, sys, json, glob
import tinycss2
sys.path.insert(0, os.path.dirname(__file__))
from audit import ROOT
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import blocks as BLOCKS
def base_css_order():
    shell = open(os.path.join(ROOT, 'src/shell.html'), encoding='utf-8').read()
    names = re.findall(r'/\*@src blocks/([^*]+?\.css)\*/', shell)
    return names
def rules_of(css):
    return tinycss2.parse_stylesheet(css, skip_whitespace=True, skip_comments=True)
def decls(r):
    out = []
    for d in tinycss2.parse_declaration_list(r.content, skip_whitespace=True, skip_comments=True):
        if d.type == 'declaration': out.append((d.lower_name, tinycss2.serialize(d.value).strip(), d.important, d))
    return out
def collect(names):
    seq = []   # (file, ctx, selector, [decl])
    for n in names:
        p = BLOCKS.path(n)
        for r in rules_of(open(p, encoding='utf-8').read()):
            if r.type == 'qualified-rule':
                seq.append((n, '', ' '.join(tinycss2.serialize(r.prelude).split()), decls(r), r))
            elif r.type == 'at-rule' and r.lower_at_keyword in ('media', 'supports') and r.content is not None:
                ctx = '@' + r.lower_at_keyword + ' ' + ' '.join(tinycss2.serialize(r.prelude).split())
                for q in tinycss2.parse_rule_list(r.content, skip_whitespace=True, skip_comments=True):
                    if q.type == 'qualified-rule': seq.append((n, ctx, ' '.join(tinycss2.serialize(q.prelude).split()), decls(q), q))
    return seq
if __name__ == '__main__':
    names = base_css_order(); seq = collect(names)
    last = {}   # (ctx, sel, prop) -> (index, important)
    for i, (n, ctx, sel, ds, r) in enumerate(seq):
        for (p, v, imp, d) in ds:
            k = (ctx, sel, p)
            if k not in last or (imp or not last[k][1]): last[k] = (i, imp)
    dead = 0; perfile = {}
    for i, (n, ctx, sel, ds, r) in enumerate(seq):
        for (p, v, imp, d) in ds:
            k = (ctx, sel, p); j, jimp = last[k]
            if j > i and (jimp or not imp):
                sz = len(tinycss2.serialize([d])) + 1; dead += sz; perfile[n] = perfile.get(n, 0) + sz
    total = sum(os.path.getsize(BLOCKS.path(n)) for n in names)
    print('base css files', len(names), 'bytes', total, 'overridden declaration bytes', dead)
    for n, s in sorted(perfile.items(), key=lambda kv: -kv[1])[:12]: print(s, n)
