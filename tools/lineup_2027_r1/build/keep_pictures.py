#!/usr/bin/env python3
"""Notes-only rebuilds change the words on the artist pages, not their pictures or films (used by build_all.sh with PK_NOTES_ONLY=1).

A machine without every photo folder picks other pictures than the last full build did. This compares each rebuilt page with the committed one, section
by section. A section with the same films in the same order takes the new words and keeps the committed picture tags, one for one. A section whose films or
picture spots changed stays as committed, and so does "If you like" (its words are about other acts). Pages Lineup took out (OUT) stay out.
Run from the repository root after pack_artists.py."""
import collections, glob, json, re, subprocess
import os
BASE = os.environ.get('PK_KEEP_FROM', 'HEAD')   # the commit whose pictures and films stay
git = lambda *a: subprocess.run(['git', *a], capture_output=True, text=True).stdout
TAG = re.compile(r'<img\b[^>]*>|url\([^)]+\)|data-(?:im|img|ph|photo|poster)="[^"]*"')
FILM = re.compile(r'data-(?:u|clip)="([^"]*)"')
OUT = {'aabondy'}   # lineup-449: 2012 was not played
split = lambda h: re.split(r'(?=<section)', h)
count, held = collections.Counter(), []


def name(sec):
    m = re.match(r'<section[^>]*class="([^"]*)"', sec)
    return m.group(1) if m else 'head'


def words(old, new, slug):
    A, B = split(old), split(new)
    if [name(x) for x in A] != [name(x) for x in B]: held.append(slug); return old
    out = []
    for a, b in zip(A, B):
        ta, tb = TAG.findall(a), TAG.findall(b)
        if a == b or name(a) == 'shelf yl': out.append(a); continue
        if FILM.findall(a) != FILM.findall(b) or len(ta) != len(tb): count['section kept as it was'] += 1; held.append(slug); out.append(a); continue
        it = iter(ta); out.append(TAG.sub(lambda m: next(it), b)); count['section with new words'] += 1
    return ''.join(out)


for p in sorted(glob.glob('lx/artists/*.json')):
    o, n = json.loads(git('show', BASE + ':' + p) or '{}'), json.load(open(p, encoding='utf-8'))
    n = {k: words(o[k], h, k) if k in o and o[k] != h else h for k, h in n.items() if k not in OUT}
    json.dump(n, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# the timelines carry each visit's picture, film and sets from the page: the committed ones stay with them
back = 0
for p in sorted(glob.glob('lx/timelines/*.json')):
    o, n = json.loads(git('show', BASE + ':' + p) or '{}'), json.load(open(p, encoding='utf-8'))
    for k, t in n.items():
        if not isinstance(t, dict) or not isinstance(o.get(k), dict): continue
        was = {b['date']: b for b in o[k]['beats'] if b['kind'] == 'pickathon'}
        for b in t['beats']:
            w = was.get(b['date']) if b['kind'] == 'pickathon' else None
            if w and any(b.get(f) != w.get(f) for f in ('photo', 'play', 'sets')): b.update({f: w.get(f) for f in ('photo', 'play', 'sets')}); back += 1
    json.dump(n, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
count['visits put back'] = back
print('keep_pictures:', dict(count), 'pages with a section kept:', len(set(held)), sorted(set(held)))
