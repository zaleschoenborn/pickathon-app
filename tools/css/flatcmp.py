"""Compares the CSS of two built index.html files rule by rule (selector, media, property, value), ignoring order and layout.
   python3 tools/css/flatcmp.py before.html after.html"""
import re, sys, collections, tinycss2
def flat(path):
    h = open(path, encoding='utf-8').read(); css = ''.join(re.findall(r'<style[^>]*>(.*?)</style>', h, re.S)) if path.endswith('.html') else h; out = []
    def rules(rs, ctx):
        for r in rs:
            if r.type == 'qualified-rule':
                for s in [x.strip() for x in ' '.join(tinycss2.serialize(r.prelude).split()).split(',')]:
                    for d in tinycss2.parse_declaration_list(r.content, skip_whitespace=True, skip_comments=True):
                        if d.type == 'declaration': out.append((ctx, s, d.lower_name, ' '.join(tinycss2.serialize(d.value).split()), d.important))
            elif r.type == 'at-rule' and r.content is not None and r.lower_at_keyword in ('media', 'supports'):
                rules(tinycss2.parse_rule_list(r.content, skip_whitespace=True, skip_comments=True), ctx + '@' + ' '.join(tinycss2.serialize(r.prelude).split()))
            elif r.type == 'at-rule' and r.content is not None:
                out.append(('@' + r.lower_at_keyword + ' ' + ' '.join(tinycss2.serialize(r.prelude).split()), '', '', ' '.join(tinycss2.serialize(r.content).split()), False))
    rules(tinycss2.parse_stylesheet(css, skip_whitespace=True, skip_comments=True), ''); return out
a, b = flat(sys.argv[1]), flat(sys.argv[2]); ca, cb = collections.Counter(a), collections.Counter(b)
print('declarations before', len(a), 'after', len(b), '| only before', sum((ca - cb).values()), '| only after', sum((cb - ca).values()))
for k in list(ca - cb)[:8]: print('  -', k[:4])
for k in list(cb - ca)[:8]: print('  +', k[:4])
