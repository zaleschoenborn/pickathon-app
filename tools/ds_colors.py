#!/usr/bin/env python3
"""Points hand-typed colors at the design tokens (Site Build, Dec 25 2026; Zale: components, one system, ready for a rebrand).

Only colors that are EXACTLY a token's value are changed, so nothing looks different: #F2CF62 becomes var(--ds-gold). After it, changing the
token changes the site. Safe to run again after every merge; Site Build runs it before a release, so page owners need not.

  python3 tools/ds_colors.py          change the files, prove the result, print the score
  python3 tools/ds_colors.py --score  only count

Proof: every var() it wrote is turned back into its value and the text must equal the original, letter case of the color aside."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOK = os.path.join(ROOT, 'src/blocks/styles/0005-ds-tokens.css')
SKIP = re.compile(r'/\*.*?\*/|url\((?:"[^"]*"|\'[^\']*\'|[^)]*)\)|"[^"]*"|\'[^\']*\'', re.S)   # comments, pictures drawn in the css, quoted text
HEX = re.compile(r'#[0-9a-fA-F]{6}(?![0-9a-zA-Z_-])')


def tokens():
    s = re.sub(r'/\*.*?\*/', '', open(TOK, encoding='utf-8').read(), flags=re.S); s = s[s.index(':root'):]; out = {}
    for n, v in re.findall(r'(--ds-[\w-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;', s[:s.index('}')]): out.setdefault(v.lower(), []).append(n)
    return out


def files():
    out = [os.path.join(ROOT, 'lx/lx.css'), os.path.join(ROOT, 'tools/places_r1/places.css')]
    for d, _, fs in os.walk(os.path.join(ROOT, 'src/blocks')): out += [os.path.join(d, f) for f in fs if f.endswith('.css') and 'ds-tokens' not in f]
    return sorted(out)


def convert(css, tok):
    n = left = depth = 0; out = []; i = 0; decl = ''      # decl: the text since the last { } or ; (tells a value from a selector)
    while i < len(css):
        m = SKIP.match(css, i)
        if m: out.append(m.group(0)); i = m.end(); continue
        ch = css[i]
        if ch in '{};': decl = ''; out.append(ch); i += 1; continue
        m = HEX.match(css, i) if ch == '#' else None
        if m and ':' in decl and re.match(r'\s*-{0,2}[\w-]+\s*:', decl):
            names = tok.get(m.group(0).lower())
            if names:
                prop = decl.split(':', 1)[0].strip()
                name = names[0] if len(names) == 1 or prop not in ('color', 'fill', 'stroke', '-webkit-text-fill-color') else names[-1]
                out.append('var(%s)' % name); n += 1
            else: out.append(m.group(0)); left += 1
            i = m.end(); continue
        decl += ch; out.append(ch); i += 1
    return ''.join(out), n, left


def main():
    tok = tokens(); val = {n: h for h, ns in tok.items() for n in ns}; N = L = V = 0
    for f in files():
        s = open(f, encoding='utf-8').read(); t, n, left = convert(s, tok); N += n; L += left; V += len(re.findall(r'var\(--ds-', t))
        back = lambda x: re.sub(r'var\((--ds-[\w-]+)\)', lambda m: val.get(m.group(1), m.group(0)), x).lower()
        if back(s) != back(t): sys.exit('proof failed, nothing written: ' + f)
        if n and '--score' not in sys.argv: open(f, 'w', encoding='utf-8').write(t)
    print('%s %d colors now shared; %d still typed by hand; %d uses of the shared system in styles' % ('would make' if '--score' in sys.argv else 'done:', N, L, V))


if __name__ == '__main__': main()
