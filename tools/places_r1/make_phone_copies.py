#!/usr/bin/env python3
"""Phone-sized copies of the Farm's photos (design_neighborhoods, Dec 6 2026; Zale picked "Photos first").

The Farm's place and guide photos are 1,400 to 1,800 px JPGs (200 to 660 KB). On a phone they show at most
about 430 CSS px wide, so a 960 px WebP looks the same and weighs a quarter as much.

What it does: for every JPG under i/ that the Farm uses (scanned from the built pages/places.js, plus
phone_extra.json, which lists the data-driven ones a full crawl of every guide and place loaded), writes
pf/<same path>.webp at most 960 px wide, quality 74. A copy is kept only when it saves 25% or more.
It writes phone_copies.json (the list the build injects). Originals and the catalog are never touched.
Safe to run again: an existing copy newer than its source is skipped.

Run (after build.py, then build.py again so the list is injected):
  python3 tools/places_r1/build.py && python3 tools/places_r1/make_phone_copies.py && python3 tools/places_r1/build.py"""
import os, re, json
from PIL import Image, ImageOps
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
os.chdir(ROOT)
W, Q, KEEP = 960, 74, 0.75
js = open('pages/places.js', encoding='utf-8').read()
src = set(re.findall(r'(?<![\w/])(i/[\w\-./]+?\.jpe?g)', js))
src |= set(json.load(open(os.path.join(D, 'phone_extra.json'))))
src = sorted(x for x in src if os.path.exists(x) and re.search(r'\.jpe?g$', x))
done, before, after = [], 0, 0
for f in src:
    out = 'pf/' + re.sub(r'\.jpe?g$', '.webp', f[2:])
    if not (os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(f)):
        im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
        if im.width > W: im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        im.save(out, 'WEBP', quality=Q, method=6)
    a, b = os.path.getsize(f), os.path.getsize(out)
    if b <= a * KEEP:
        done.append(f[2:]); before += a; after += b
    else:
        os.remove(out)
import glob
for w in glob.glob('pf/farm27/*.webp'):   # hand-made phone copies of the Farm's own webp picks (guide_picks.py), kept as they are
    rel = w[3:]
    if os.path.exists('i/' + rel) and rel not in done: done.append(rel)
json.dump(sorted(done), open(os.path.join(D, 'phone_copies.json'), 'w'), separators=(',', ':'))
print('%d of %d photos get a phone copy: %.1f MB -> %.1f MB' % (len(done), len(src), before / 1e6, after / 1e6))
