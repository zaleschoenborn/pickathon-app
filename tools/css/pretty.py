"""Readable CSS sources (Site Build, Dec 9 2026). Rewrites src/blocks/**/*.css so every selector and declaration has its own line.
The build minifies again, so the live file does not change: run `python3 tools/site_src.py check` and compare dist size.
   python3 tools/css/pretty.py [--drop-dead] [file.css ...]
--drop-dead also removes rules no script, markup or data can reach (tools/css/audit.py) and declarations a later rule with the
same selector always overrides (tools/css/overridden.py). Everything removed is listed in docs/css-removed.md."""
import os, sys, glob, re, json
import tinycss2
sys.path.insert(0, os.path.dirname(__file__))
import audit
from audit import ROOT
IND = '  '
def split_commas(prelude):
    parts, cur = [], []
    for t in prelude:
        if t.type == 'literal' and t.value == ',': parts.append(cur); cur = []
        else: cur.append(t)
    parts.append(cur)
    return [' '.join(tinycss2.serialize(p).split()) for p in parts]
def decl_lines(content, ind, skip=None):
    out = []
    for d in tinycss2.parse_declaration_list(content, skip_whitespace=True, skip_comments=False):
        if d.type == 'comment': out.append(f'{ind}/* {d.value.strip()} */'); continue
        if d.type != 'declaration': continue
        if skip and (d.lower_name, d.important) in skip: continue
        v = ' '.join(tinycss2.serialize(d.value).split()) if d.lower_name not in ('src', 'grid-template-areas') else tinycss2.serialize(d.value).strip()
        out.append(f"{ind}{d.name}: {v}{' !important' if d.important else ''};")
    return out
def rule_lines(r, ind, dead_sel, skip_for):
    pre = split_commas(r.prelude)
    keep = [s for s in pre if s not in dead_sel]
    if not keep: return None
    body = decl_lines(r.content, ind + IND, skip_for(pre) if skip_for else None)
    if not body: return None
    return [ind + ',\n'.join([keep[0]] + [ind + s for s in keep[1:]]) + ' {'] + body + [ind + '}']
NORM = lambda x: re.sub(r'\s+', ' ', re.sub(r'/\*.*?\*/', '', x, flags=re.S)).strip()
NORM = lambda x: re.sub(r'\s+', ' ', re.sub(r'/\*.*?\*/', '', x, flags=re.S)).strip()
def pretty(css, dead=None, skip_for=None, drops=()):
    text = dead[0] if dead else None
    removed = []; drops = set(drops)
    def dead_sels(r):
        if not dead: return set()
        return set(s for s in split_commas(r.prelude) if any(not audit.referenced(t, text) for t in audit.sel_tokens(s)))
    def emit(rs, ind, ctx, droppable):
        out = []
        for r in rs:
            if r.type == 'comment': out.append(ind + '/* ' + r.value.strip() + ' */'); continue
            if r.type == 'qualified-rule':
                key = NORM(tinycss2.serialize(r.prelude))
                if droppable and key in drops: removed.append((ctx, {key})); continue
                ds = dead_sels(r) if droppable else set()
                if ds: removed.append((ctx, ds))
                L = rule_lines(r, ind, ds, skip_for)
                if L: out.append('\n'.join(L))
            elif r.type == 'at-rule':
                name = r.lower_at_keyword; pre = ' '.join(tinycss2.serialize(r.prelude).split())
                if r.content is None: out.append(f'{ind}@{r.at_keyword} {pre};'); continue
                if name in ('media', 'supports', 'layer', 'container'):
                    inner = emit(tinycss2.parse_rule_list(r.content, skip_whitespace=True, skip_comments=False), ind + IND, ctx + ' @' + name + ' ' + pre, droppable and name in ('media', 'supports'))
                    if inner: out.append(f'{ind}@{r.at_keyword} {pre} {{\n' + '\n'.join(inner) + f'\n{ind}}}')
                elif name == 'keyframes' or name.endswith('-keyframes'):
                    inner = []
                    for q in tinycss2.parse_rule_list(r.content, skip_whitespace=True, skip_comments=True):
                        if q.type == 'qualified-rule':
                            inner.append(ind + IND + ' '.join(tinycss2.serialize(q.prelude).split()) + ' { ' + ' '.join(x.strip() for x in decl_lines(q.content, '')) + ' }')
                    out.append(f'{ind}@{r.at_keyword} {pre} {{\n' + '\n'.join(inner) + f'\n{ind}}}')
                else:   # @font-face, @property, @page ...
                    out.append(f'{ind}@{r.at_keyword}' + (' ' + pre if pre else '') + ' {\n' + '\n'.join(decl_lines(r.content, ind + IND)) + f'\n{ind}}}')
        return out
    out = emit(tinycss2.parse_stylesheet(css, skip_whitespace=True, skip_comments=False), '', '', True)
    return '\n\n'.join(out) + '\n', removed
if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; drop = '--drop-dead' in sys.argv
    files = args or sorted(glob.glob(os.path.join(ROOT, 'src/blocks/**/*.css'), recursive=True))
    dead = (audit.corpus(),) if drop else None
    DROPS = json.load(open(os.path.join(ROOT, 'src/css_drop.json')))
    log = []
    for f in files:
        css = open(f, encoding='utf-8').read()
        new, removed = pretty(css, dead, None, DROPS.get(os.path.basename(f), []))
        open(f, 'w', encoding='utf-8').write(new)
        for ctx, sels in removed: log.append((os.path.relpath(f, ROOT), ctx, sorted(sels)))
    if drop:
        with open(os.path.join(ROOT, 'docs/css-removed.md'), 'w') as o:
            o.write('# CSS removed because nothing can reach it\n\nGenerated by `tools/css/pretty.py --drop-dead`. Each selector below names a class or id that no script, markup or data file writes anywhere, so no element can carry it.\n\n')
            for fn, ctx, sels in log: o.write(f"- `{fn}`{' ' + ctx if ctx else ''}: " + '; '.join('`' + s + '`' for s in sels) + '\n')
    print('rewrote', len(files), 'files; removed selectors:', sum(len(s) for _, _, s in log))
