#!/usr/bin/env python3
"""Phone-sized copies of every oversized site photo (Site Build, Dec 9 2026; Zale picked "right-size all photos").

The earlier tools cover two cases: tools/make_site_phone_copies.py (JPGs under i/ that data.rt.json names -> pf/, swapped by the
data loader) and the m/ list in src/blocks/start/0060-phone-photo-swap.js (i/ JPGs -> m/). Everything else a phone shows (ss/, root
photos, card photos named in page code, PNG art, WebP) was sent at full size. This tool fills that gap:

  1. reads tests/out/img_shown.json from `node tools/img_shown_crawl.js` (the largest box each photo is shown in on a phone, 390 px
     wide at 3x, and how it is fitted),
  2. for every photo a phone downloads that is at least 1.6x wider than the phone ever needs (box x 3, cover-adjusted) and not already
     covered by the two lists above, writes a WebP copy at the needed width to pp/<same path>.webp (quality 76; PNGs with see-through
     parts keep them),
  3. keeps a copy only when it saves at least 25% of the bytes,
  4. writes src/blocks/start/0062-phone-copies.js: the list, and a small swapper that points <img> elements and inline
     background-image styles at the copy on phones (shorter screen side under 600 px). A copy that fails to load falls back to the
     original. Tablets and desktops keep the originals.

Run:  python3 -m http.server 8765 &  node tools/img_shown_crawl.js 8765  then  python3 tools/phone_copies_all.py  and rebuild.
Safe to rerun: an existing copy newer than its source is kept. Originals are never changed.

A few new photos, without the crawl (Dec 26):  python3 tools/phone_copies_all.py --add i/ppl/one.jpg i/ppl/two.jpg
  for photos a phone shows no wider than the screen. Each gets a copy 1,100 px wide (430 px, the widest iPhone, x 2.5) and one line
  in the list; every other line stays as it is."""
import io, json, math, os, re, sys
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
DPR, NEED_X, KEEP, Q = 2.5, 1.3, 0.75, 76
LIST = 'src/blocks/start/0062-phone-copies.js'
ADD = sys.argv[2:] if sys.argv[1:2] == ['--add'] else []
if ADD:
    shown = {f: [{'vp': 'phone', 'w': 430, 'h': 0, 'fit': 'width'}] for f in ADD}
else:
    shown = json.load(open('tests/out/img_shown.json'))
block0060 = open('src/blocks/start/0060-phone-photo-swap.js', encoding='utf-8').read()
m_list = set(re.findall(r"'([^']+\.jpg)'", block0060))  # i/<name> already swapped to m/<name>
pf_list = set(re.findall(r"'(i/[^']+)':", open('src/blocks/home/0705-pk-phone-photos.js', encoding='utf-8').read()))
SKIP = re.compile(r'^(pp/|pf/|m/|tools/|tests/|farmmap/|icon|apple-touch|logo27|i/launch/)')

out, before, after, rows = {}, 0, 0, []
for rel, views in sorted(shown.items()):
    rel = rel.split('?')[0]
    if SKIP.match(rel) or not re.search(r'\.(jpe?g|png|webp)$', rel, re.I) or not os.path.isfile(rel):
        continue
    if rel in pf_list or (rel.startswith('i/') and rel[2:] in m_list):
        continue
    pv = [v for v in views if v.get('vp') == 'phone']
    if not pv:
        continue
    try:
        im = ImageOps.exif_transpose(Image.open(rel))
    except Exception:
        continue
    w0, h0 = im.size
    ar = w0 / h0
    need = max((max(v['w'], v['h'] * ar) if v.get('fit') == 'cover' else v['w']) for v in pv) * DPR
    need = int(math.ceil(need / 50.0)) * 50
    if need <= 0 or w0 < need * (1 if ADD else NEED_X):
        continue
    dst = 'pp/' + re.sub(r'\.(jpe?g|png|webp)$', '.webp', rel, flags=re.I)
    sz = os.path.getsize(rel)
    if not (os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(rel)):
        alpha = im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info)
        x = im.convert('RGBA' if alpha else 'RGB').resize((need, max(1, round(h0 * need / w0))), Image.LANCZOS)
        b = io.BytesIO()
        x.save(b, 'WEBP', quality=Q, method=6)
        if len(b.getvalue()) > KEEP * sz:
            continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        open(dst, 'wb').write(b.getvalue())
    s2 = os.path.getsize(dst)
    if s2 > KEEP * sz:
        continue
    out[rel] = dst
    before += sz
    after += s2
    rows.append((sz - s2, rel, w0, need, sz, s2))

# The swapper is ordinary code in LIST; only its list of photos is written here.
src = open(LIST, encoding='utf-8').read()
head, rest = src.split('})({\n', 1)
old, tail = rest.split('});', 1)
lines = {re.match(r"\s*'([^']+)'", l).group(1): l for l in old.splitlines() if l.strip()} if ADD else {}
lines.update({k: "  '%s': '%s'," % (k, v) for k, v in out.items()})
open(LIST, 'w', encoding='utf-8').write(head + '})({\n' + '\n'.join(lines[k] for k in sorted(lines)) + '\n});' + tail)
rows.sort(reverse=True)
print('phone copies: %d photos made or kept, %.1f MB -> %.1f MB; the list has %d' % (len(out), before / 1e6, after / 1e6, len(lines)))
for saved, rel, w0, need, sz, s2 in rows[:25]:
    print('  %5d KB saved  %-60s %5d px -> %4d px  %4d KB -> %3d KB' % (saved // 1024, rel, w0, need, sz // 1024, s2 // 1024))
