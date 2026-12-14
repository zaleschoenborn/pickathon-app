"""Static dead-rule finder for src/blocks/**/*.css (Site Build, Dec 9 2026).
A rule is dead when one of its selectors can never match because a class or id it needs is written nowhere in the site's
scripts, markup or data. Dynamic names ('pk-'+x) are caught by also keeping any class that appears as a quoted fragment.
   python3 tools/css/audit.py [file.css ...]     prints per-file totals and writes /tmp/css_dead.json"""
import re, sys, os, json, glob
import tinycss2
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def corpus():
    parts = []
    for pat in ('src/blocks/**/*.js', 'src/blocks/**/*.html', 'src/shell.html', 'src/**/*.json', '*.json', 'lx/**/*.json', 'lx/**/*.html', 'lx/*.js', 'tv/*.html', 'stories/*.csv', 'lab/*.html', 'farmmap/*.html', 'farmmap/*.js', 'sw.js'):
        for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
            if '/dist/' in f or f.endswith('.css') or '/tests/' in f or f.endswith('/index.html') and f.count('/') < 5 and f.endswith(ROOT + '/index.html'): continue
            try: parts.append(open(f, encoding='utf-8', errors='ignore').read())
            except Exception: pass
    return '\n'.join(parts)
_DYN = {}
def referenced(t, text):
    """True when a script, markup or data file writes the class/id name, whole or as the start of a name it builds ('pk-y'+n)."""
    if t in text: return True
    if t in _DYN: return _DYN[t]
    r = False
    for m in re.finditer(r'[-_]', t):
        pre = t[:m.start() + 1]
        if re.search(re.escape(pre) + r'''['"`]\s*\+|''' + re.escape(pre) + r'\$\{', text): r = True; break
    _DYN[t] = r; return r
TOK = re.compile(r'(?<![\w-])([.#])(-?[_a-zA-Z][\w-]*)')
def sel_tokens(sel):
    sel = re.sub(r'\[[^\]]*\]', '', sel)          # attribute selectors out
    sel = re.sub(r':(?:not|is|where|has)\([^)]*\)', '', sel)   # only positive requirements count
    return [m.group(2) for m in TOK.finditer(sel)]
def walk(rules, text, out, path):
    for r in rules:
        if r.type == 'qualified-rule':
            sels = [s.strip() for s in tinycss2.serialize(r.prelude).split(',')]
            dead = [s for s in sels if any(not referenced(t, text) for t in sel_tokens(s))]
            out.append((len(tinycss2.serialize([r])), len(dead) == len(sels), sels, dead, path))
        elif r.type == 'at-rule' and r.content is not None and r.lower_at_keyword in ('media', 'supports', 'layer'):
            walk(tinycss2.parse_rule_list(r.content, skip_whitespace=True, skip_comments=True), text, out, path + ' @' + r.lower_at_keyword)
if __name__ == '__main__':
    text = corpus(); files = sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT, 'src/blocks/**/*.css'), recursive=True))
    res = {}; tot = dead_b = 0
    for f in files:
        css = open(f, encoding='utf-8').read(); out = []
        walk(tinycss2.parse_stylesheet(css, skip_whitespace=True, skip_comments=True), text, out, '')
        b = sum(o[0] for o in out); d = sum(o[0] for o in out if o[1])
        res[os.path.relpath(f, ROOT)] = {'bytes': len(css), 'rules': len(out), 'dead_rules': sum(1 for o in out if o[1]), 'dead_bytes': d}
        tot += len(css); dead_b += d
    for k, v in sorted(res.items(), key=lambda kv: -kv[1]['dead_bytes'])[:25]: print(f"{v['dead_bytes']:>8} of {v['bytes']:>8}  {v['dead_rules']:>4}/{v['rules']:<4} {k}")
    print('TOTAL dead', dead_b, 'of', tot); json.dump(res, open('/tmp/css_dead.json', 'w'))
