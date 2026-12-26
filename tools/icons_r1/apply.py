#!/usr/bin/env python3
"""The one icon set (Zale approved all 64, Dec 26 2026). icons.json holds the drawings, one per name.
   Every icon on the site sits in <g data-pki="name" ...>. To restyle an icon: change icons.json, run this, rebuild. It rewrites what is inside every tagged <g>.
   python3 tools/icons_r1/apply.py          refresh every tagged icon from icons.json
   python3 tools/icons_r1/apply.py --check  exit 1 when a tagged icon differs from icons.json"""
import re, glob, json, sys, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); I = json.load(open(os.path.join(R, 'tools/icons_r1/icons.json')))
FILES = ['src/shell.html'] + glob.glob('src/blocks/**/*.js', root_dir=R, recursive=True) + ['tools/places_r1/places.js'] + glob.glob('tools/lineup_2027_r1/build/*.js', root_dir=R) + ['lx/lx.js'] + glob.glob('lx/*.html', root_dir=R)
TAG = re.compile(r'(<g data-pki=(\\?")([\w-]+)\\?"[^>]*?(?: data-c=\\?"([^"\\]+)\\?")?>)(.*?)(</g>)', re.S)
def draw(name, q, color): s = I[name]; s = s.replace('currentColor', color) if color else s; return s.replace('"', q) if q != '"' else s
if __name__ == '__main__':
    n = bad = 0
    for f in FILES:
        p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
        def one(m):
            global n, bad
            n += 1; new = m[1] + draw(m[3], m[2], m[4]) + m[6]; bad += new != m[0]; return new
        t = TAG.sub(one, s)
        if t != s and '--check' not in sys.argv: open(p, 'w', encoding='utf-8').write(t)
    print(n, 'icons,', bad, 'differ' if '--check' in sys.argv else 'changed'); sys.exit(1 if bad and '--check' in sys.argv else 0)
