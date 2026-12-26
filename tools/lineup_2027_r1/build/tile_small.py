#!/usr/bin/env python3
"""Lighter copies of the pictures on the Watch front page (site_build-564, Dec 26 2026).

The front page always draws the same rows. Every photo there over 45 KB gets a WebP copy in img/w/ at the size its largest tile needs
(phones at 3x, computers at 2x), never enlarged, never cut: the whole frame, only fewer bytes. Series openings and players keep the full file.
stream.js lists the names in WBS (written here); pic() uses the copy when a name is on the list.

  node tools/lineup_2027_r1/build/tile_small.js      writes stream/watch_home_tiles.json (each picture and its largest tile)
  python3 tools/lineup_2027_r1/build/tile_small.py   makes the copies and the list
Run both after anything that changes the front page's pictures. A copy older than its source is remade."""
import json, os, re, sys
from PIL import Image, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__)); T = os.path.dirname(HERE); OUT = os.path.join(T, 'img', 'w')
os.makedirs(OUT, exist_ok=True)
rows = json.load(open(os.path.join(HERE, 'stream', 'watch_home_tiles.json'))); names, before, after = [], 0, 0
for src, need in sorted(rows.items()):
    p = os.path.join(T, src)
    if not os.path.exists(p) or not p.endswith('.jpg') or os.path.getsize(p) < 45000: continue
    base = os.path.basename(p)[:-4]; dst = os.path.join(OUT, base + '.webp')
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(p):
        im = Image.open(p); icc = im.info.get('icc_profile'); im = ImageOps.exif_transpose(im).convert('RGB'); w, h = im.size
        s = min(1, max(720 / min(w, h), max(max(bw * d / w, bh * d / h) for bw, bh, d in need)))   # never under 720 on the short side: season pages show the same tiles larger
        if s < .97: im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=80, method=6, **({'icc_profile': icc} if icc else {}))
    if os.path.getsize(dst) > .85 * os.path.getsize(p): os.remove(dst); continue
    names.append(base); before += os.path.getsize(p); after += os.path.getsize(dst)
line = "var WBS = '" + ' '.join(names) + "';"
for f in ('build/stream.js', 'index.html'):
    q = os.path.join(T, f); s = open(q, encoding='utf-8').read(); n = re.sub(r"var WBS = '[^']*';", lambda m: line, s, count=1)
    if n != s: open(q, 'w', encoding='utf-8').write(n)
q = os.path.join(T, '..', '..', 'lx', 'arc.html'); s = open(q, encoding='utf-8').read(); open(q, 'w', encoding='utf-8').write(re.sub(r"var WBS = '[^']*';", lambda m: line, s, count=1))
print('copies', len(names), 'MB', round(before / 1e6, 1), 'to', round(after / 1e6, 1))
