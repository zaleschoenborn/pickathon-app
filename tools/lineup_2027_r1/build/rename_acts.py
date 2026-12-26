#!/usr/bin/env python3
"""An act that goes by a new name shows it everywhere: title, link, picture description, star, share, videos, lists (copy_review-847, lineup-475).

List: stream/renamed_acts.csv (art_id, was, now), from Lineup only. Runs last in build_all.sh on what the site loads (lx/), so no source table or raw
file is changed. The page moves to the new name's address; the old address keeps working and never prints the old name.
  python3 rename_acts.py          lx/ and the Watch and Archive files
  python3 rename_acts.py --site   data.json and data.rt2.json too (Site Build's files: Site Build runs this)
Picture file names stay as they are. Run from the repository root; running it twice changes nothing."""
import csv, glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
key = lambda n: re.sub(r'[^a-z0-9]', '', n.lower())
dash = lambda n: re.sub(r'[^a-z0-9]+', '-', n.lower()).strip('-')
bundle = lambda k: (k[0] if k[0].isalpha() else '0') + '.json'
R = [(r['was'], r['now']) for r in csv.DictReader(open(HERE + '/stream/renamed_acts.csv', encoding='utf-8'))]


def words(t):
    for was, now in R:
        for q in ("'", '&#x27;', '&#39;', '\u2019'):                 # a name with an apostrophe is written several ways in the pages
            t = t.replace(was.replace("'", q), now.replace("'", q)).replace(was.upper().replace("'", q), now.upper().replace("'", q))
        t = re.sub(r'(?<![\w/-])%s(?=-y\d{4}\b|(?![\w-]|\.(?:jpg|webp|png)))' % key(was), key(now), t)      # keys, not picture files (i/y18b-name.jpg)
        t = re.sub(r'(?<![\w-])%s(?![\w-]|\.(?:jpg|webp|png))' % dash(was), dash(now), t)
    return t


n = 0
files = [f for f in glob.glob('lx/**/*', recursive=True) if f.endswith(('.json', '.html'))] + ['tools/lineup_2027_r1/index.html']
if '--site' in sys.argv: files += ['data.json', 'data.rt2.json']
for f in files:
    t = open(f, encoding='utf-8').read(); u = words(t)
    if u == t: continue
    if f.startswith(('lx/artists/', 'lx/timelines/')):     # keep the page when an old pointer lands on the same key
        def one(pairs):
            D = {}
            for k, v in pairs:
                if not (k in D and v == k): D[k] = v
            return D
        u = json.dumps(json.loads(u, object_pairs_hook=one), ensure_ascii=False, separators=(',', ':'))
    open(f, 'w', encoding='utf-8').write(u); n += 1
# the page and the timeline sit in the new name's letter file; the old name is a pointer to it
for folder in ('lx/artists', 'lx/timelines'):
    for was, now in R:
        o, w = key(was), key(now); a, b = folder + '/' + bundle(o), folder + '/' + bundle(w)
        A = json.load(open(a, encoding='utf-8')); B = A if a == b else json.load(open(b, encoding='utf-8'))
        for k in [k for k in A if k == w or k.startswith(w + '-y')]:
            if A[k] == k: del A[k]; continue               # an old name's pointer from an earlier run, renamed onto itself
            if A is not B: B[k] = A.pop(k)
        for k in [k for k in B if k == w or k.startswith(w + '-y')]: A[o + k[len(w):]] = k
        for f, D in ((a, A), (b, B)): json.dump(D, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
D = json.load(open('lx/index.json', encoding='utf-8'))      # an address or a list that still says the old name finds the page
for was, now in R: D['fold'][key(was)] = key(now)
json.dump(D, open('lx/index.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('rename_acts: %d files' % n)
