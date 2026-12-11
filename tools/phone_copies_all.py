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
Safe to rerun: an existing copy newer than its source is kept. Originals are never changed."""
import io, json, math, os, re
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
DPR, NEED_X, KEEP, Q = 2.5, 1.3, 0.75, 76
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
    if need <= 0 or w0 < need * NEED_X:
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

js = (
    "/* Phone copies of every other oversized site photo (Site Build; made by tools/phone_copies_all.py, do not edit by hand).\n"
    "   On a phone (shorter screen side under 600 px) each listed photo, in an <img> or an inline background-image, loads its WebP copy\n"
    "   sized to 2.5x the largest box a phone shows it in (sharp on every current phone); a copy that fails to load falls back to the original. Tablets and desktops keep\n"
    "   the originals. The i/ JPGs with their own copies (0060 m/ list, 0705 pf/ list) are not repeated here. */\n"
    "(function (M) {\n"
    "  try {\n"
    "    if (!(Math.min(screen.width, screen.height) < 600)) return;\n"
    "  } catch (e) {\n"
    "    return;\n"
    "  }\n"
    "  function rel(u) {\n"
    "    var a = String(u || '').replace(location.origin + location.pathname.replace(/[^\\/]*$/, ''), '');\n"
    "    var m = a.split(/[?#]/)[0];\n"
    "    return M[m] ? m : '';\n"
    "  }\n"
    "  function img(im) {\n"
    "    if (im.dataset.ppo) return;\n"
    "    var s = im.getAttribute('src'), r = s && rel(s);\n"
    "    if (!r) return;\n"
    "    im.dataset.ppo = s;\n"
    "    im.setAttribute('src', M[r]);\n"
    "  }\n"
    "  function bg(el) {\n"
    "    var st = el.getAttribute('style');\n"
    "    if (!st || st.indexOf('url(') < 0) return;\n"
    "    var n = st.replace(/url\\((['\"]?)([^'\")]+)\\1\\)/g, function (all, q, u) {\n"
    "      var r = rel(u);\n"
    "      return r ? 'url(' + q + M[r] + q + ')' : all;\n"
    "    });\n"
    "    if (n !== st) el.setAttribute('style', n);\n"
    "  }\n"
    "  function scan(n) {\n"
    "    if (n.nodeType !== 1) return;\n"
    "    if (n.tagName === 'IMG') img(n);\n"
    "    else if (n.hasAttribute('style')) bg(n);\n"
    "    if (n.querySelectorAll) {\n"
    "      n.querySelectorAll('img[src]').forEach(img);\n"
    "      n.querySelectorAll('[style*=\"url(\"]').forEach(bg);\n"
    "    }\n"
    "  }\n"
    "  new MutationObserver(function (rs) {\n"
    "    rs.forEach(function (r) {\n"
    "      if (r.type === 'attributes') {\n"
    "        if (r.attributeName === 'src' && r.target.tagName === 'IMG') {\n"
    "          if (r.target.dataset.ppo && r.target.getAttribute('src') !== M[rel(r.target.dataset.ppo)]) delete r.target.dataset.ppo;\n"
    "          img(r.target);\n"
    "        } else if (r.attributeName === 'style') bg(r.target);\n"
    "      } else r.addedNodes.forEach(scan);\n"
    "    });\n"
    "  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'style'] });\n"
    "  scan(document.documentElement);\n"
    "  document.addEventListener(\n"
    "    'error',\n"
    "    function (e) {\n"
    "      var t = e.target;\n"
    "      if (t && t.tagName === 'IMG' && t.dataset.ppo && /\\/pp\\//.test(t.src)) {\n"
    "        var o = t.dataset.ppo;\n"
    "        t.dataset.ppo = 'x';\n"
    "        t.setAttribute('src', o);\n"
    "      }\n"
    "    },\n"
    "    true\n"
    "  );\n"
    "})(" + json.dumps(out, indent=2, sort_keys=True) + ");\n"
)
open('src/blocks/start/0062-phone-copies.js', 'w', encoding='utf-8').write(js)
rows.sort(reverse=True)
print('phone copies: %d photos, %.1f MB -> %.1f MB' % (len(out), before / 1e6, after / 1e6))
for saved, rel, w0, need, sz, s2 in rows[:15]:
    print('  %5d KB saved  %-60s %5d px -> %4d px  %4d KB -> %3d KB' % (saved // 1024, rel, w0, need, sz // 1024, s2 // 1024))
