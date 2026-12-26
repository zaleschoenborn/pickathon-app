"""Writes src/blocks/pages/my-pickathon/0961-act-photos.js: which photo each past band has, by year, so My Pickathon never asks for a file that isn't there.
Run from the project folder after photos or past lineups change: python3 tools/my_pickathon/act_photos.py"""
import json, os, re

slug = lambda n: re.sub('[^a-z0-9]', '', n.lower())
data = json.load(open('data.json'))
have = os.listdir('i')
focus = {**json.load(open('focus-tall.json')), **json.load(open('focus.json'))}  # where the singer stands, left to right, 0 to 100
names = {}
for y in data['past']['years']:
    for n in y.get('all') or y.get('names') or []:
        names.setdefault(slug(n), n)
# best first: the photo picked for that band and year, then the year page's own
KINDS = [('p', re.compile(r'^pv-([a-z0-9]+)-(\d{4})\.jpg$')), ('b', re.compile(r'^y(\d\d)b-([a-z0-9]+)\.jpg$')),
         ('n', re.compile(r'^y(\d\d)n-([a-z0-9]+)\.jpg$')), ('', re.compile(r'^y(\d\d)-([a-z0-9]+)\.jpg$')),
         ('r', re.compile(r'^r3-yr(\d\d)-([a-z0-9]+)\.jpg$'))]
found = {}
for f in have:
    for rank, (k, rx) in enumerate(KINDS):
        m = rx.match(f)
        if not m:
            continue
        s, yy = (m[1], m[2][2:]) if k == 'p' else (m[2], m[1])
        if s in names or k != '':  # a plain y17-name.jpg can also be a place or a poster, so it needs a known band
            cur = found.setdefault(s, {}).get(yy)
            if cur is None or rank < cur[0]:
                found[s][yy] = (rank, k)
full = lambda yy: ('19' if yy == '99' else '20') + yy
FILE = {'p': 'pv-%s-%s.jpg', 'b': 'y%sb-%s.jpg', 'n': 'y%sn-%s.jpg', '': 'y%s-%s.jpg', 'r': 'r3-yr%s-%s.jpg'}
def spot(s, yy, k):
    f = FILE[k] % ((s, full(yy)) if k == 'p' else (yy, s))
    v = focus.get(f) or focus.get('i/' + f)
    return str(round(v[0])) if v else ''
rows = []
for s in sorted(found):
    ys = sorted(found[s], key=full, reverse=True)
    rows.append(s + ':' + ','.join(yy + (found[s][yy][1] or 'y') + spot(s, yy, found[s][yy][1]) for yy in ys))
out = ("/* act-photos: made by tools/my_pickathon/act_photos.py, do not edit. Each past band, then the years it has a photo from, newest first; the letter says which file, the number where the singer stands (0 left, 100 right). */\n"
       "window.__pkActPhotos = '" + '|'.join(rows) + "';\n")
open('src/blocks/pages/my-pickathon/0961-act-photos.js', 'w').write(out)
print(len(names), 'bands,', len(found), 'with a photo,', len(out), 'bytes')
