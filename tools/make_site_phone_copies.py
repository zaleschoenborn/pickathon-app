#!/usr/bin/env python3
"""Phone copies of the site's photos, outside the Farm (Site Build, Dec 7 2026; Zale picked "Farm's setting").
Same photos, no swaps, no crops: a WebP copy that only phones load. Tablets and desktops keep the originals.

Same rule as the Farm (tools/places_r1/make_phone_copies.py, design_neighborhoods): pf/<path under i/>.webp, quality 74, at most
960 px wide, kept only when it saves 25% or more. One difference: a photo shown in a box bigger than about 384 CSS px on a phone
(tall cover boxes, wide heroes) gets a copy 2.5x that box instead, so no phone slot gets softer. A copy that would not be smaller
than 75% of the original's bytes is not made (a photo that already fits the phone still gets a WebP copy when that alone saves 25%).

Input: tests/out/img_shown.json from `node tools/img_shown_crawl.js 8765` (largest box per photo, phone at 390x844).
Only JPGs under i/ that data.rt.json names are copied: the shared data loader swaps them on phones (block 0705-pk-phone-photos.js).
Photos the Farm already copies (tools/places_r1/phone_copies.json) are skipped.
Writes pf/*.webp and src/blocks/0705-pk-phone-photos.js (the list). Then: python3 tools/site_src.py build.
Safe to run again: an existing copy newer than its source is kept."""
import io, json, math, os, re
from PIL import Image, ImageOps
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
W, Q, KEEP = 960, 74, 0.75
shown = json.load(open('tests/out/img_shown.json'))
farm = set(json.load(open('tools/places_r1/phone_copies.json')))
data = open('data.rt.json', encoding='utf-8').read() + (open('data.rt2.json', encoding='utf-8').read() if os.path.exists('data.rt2.json') else '')
out, before, after = {}, 0, 0
for rel, views in sorted(shown.items()):
    pv = [v for v in views if v['vp'] == 'phone']
    if not pv or not re.match(r'i/[\w\-./]+\.jpe?g$', rel) or rel[2:] in farm or ('"' + rel + '"') not in data or not os.path.isfile(rel): continue
    im = ImageOps.exif_transpose(Image.open(rel)).convert('RGB'); w0, h0 = im.size; ar = w0 / h0
    need = max((max(v['w'], v['h'] * ar) if v['fit'] == 'cover' else v['w']) for v in pv)
    w = min(w0, max(W, int(math.ceil(need * 2.5 / 100.0)) * 100))
    dst = 'pf/' + re.sub(r'\.jpe?g$', '.webp', rel[2:])
    sz = os.path.getsize(rel)
    if not (os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(rel)):
        x = im if w >= w0 else im.resize((w, round(h0 * w / w0)), Image.LANCZOS)
        b = io.BytesIO(); x.save(b, 'WEBP', quality=Q, method=6)
        if len(b.getvalue()) > KEEP * sz: continue
        os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'wb').write(b.getvalue())
    s2 = os.path.getsize(dst)
    if s2 > KEEP * sz: continue
    out[rel] = dst; before += sz; after += s2
js = ("/* Phone copies of the site's photos (Site Build; made by tools/make_site_phone_copies.py, do not edit by hand).\n"
      "   On a phone (shorter screen side under 600 px, the Farm's test) the data loader in 0710 swaps each listed photo for its\n"
      "   WebP copy before the data is read. Tablets and desktops keep the originals. */\n"
      "window.__pkPF = (function (m) { try { if (!(Math.min(screen.width, screen.height) < 600)) return null; } catch (e) { return null; } return m; })("
      + json.dumps(out, separators=(',', ':')) + ");\n")
open('src/blocks/0705-pk-phone-photos.js', 'w', encoding='utf-8').write(js)
# crops: About, Build and Plan look up a photo's crop by its path; give each copy the same entry as its original (added keys only)
for fj in ('focus.json', 'focus-tall.json', 'focus-hero.json'):
    if not os.path.exists(fj): continue
    raw = open(fj, encoding='utf-8').read(); d = json.loads(raw); add = 0
    for o, c in out.items():
        if o in d and d.get(c) != d[o]: d[c] = d[o]; add += 1
    if add: open(fj, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')) if '\n' not in raw.strip() else json.dumps(d, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else '')); print(fj, '+', add, 'copy keys')
print(f"{len(out)} phone copies listed; {before/1e6:.1f} MB -> {after/1e6:.1f} MB on phones (saves {(before-after)/1e6:.1f} MB)")
