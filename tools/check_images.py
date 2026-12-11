#!/usr/bin/env python3
"""Blank-image check, part 1: every picture the site points at exists and is a real image (Site Build, Dec 6 2026; Zale asked for a
quality check after blank thumbnails on neighborhoods and past lineups).
   python3 tools/check_images.py            -> tests/out/images_static.csv + a summary; exit 1 when anything is missing or broken
Reads data.rt.json (what visitors get), src/ (page code) and pages/*.js. A path counts when it looks like a site file (i/, m/, ss/, alum/,
farmmap/, tools/.../img/, a bare *.jpg/webp/png). Remote pictures (YouTube/Vimeo thumbnails) are checked in part 2 (tools/check_images.js),
which opens the pages in a browser. Who fixes what: photos -> Photo Catalog, video posters and thumbnails -> Video Catalog, code -> Site Build."""
import csv, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = r'(?:jpe?g|png|webp|gif|avif|svg)'
PAT = re.compile(r'''(?<![\w/:.-])((?:\./)?(?:[\w-]+/)*[\w.%-]+\.''' + EXT + r''')(?:\?[\w=.&-]*)?(?![\w])''', re.I)

def where(path_in_data):
    return path_in_data

def walk(o, trail, out):
    if isinstance(o, dict):
        for k, v in o.items(): walk(v, trail + [str(k)], out)
    elif isinstance(o, list):
        for i, v in enumerate(o): walk(v, trail + [str(i)], out)
    elif isinstance(o, str):
        for m in PAT.finditer(o):
            out.append((m.group(1), '.'.join(trail[:6])))

def owner(trail, path):
    t = (trail + ' ' + path).lower()
    if re.search(r'video|vid\b|poster|clip|watch|reel|\.vi\b|yt', t): return 'video_catalog'
    if re.search(r'farmmap|icon|logo|badge|art(work)?/|kit', t): return 'site_build'
    return 'photo_catalog'

KNOWN = {'my-pickathon.png': 'name of the share card file the app makes, not a file on disk',
         'stories-hero.jpg': 'old CSS selector img[src=...] in pk-yhero; no page uses that photo (dead rule)'}

def main():
    refs = []
    sys.path.insert(0, os.path.join(ROOT, 'tools')); from data_runtime import load_all; d = load_all(ROOT); walk(d, ['data'], refs)
    import blocks as BLOCKS   # src/blocks is in folders (tools/blocks.py)
    files = [(os.path.relpath(p, ROOT), p) for f, p in sorted(BLOCKS.index().items())]
    pg = os.path.join(ROOT, 'pages'); files += [('pages/' + f, os.path.join(pg, f)) for f in sorted(os.listdir(pg))] if os.path.isdir(pg) else []
    for rel, p in files:
        f = os.path.basename(p)
        if f.endswith(('.js', '.css', '.html')) and not f.startswith('places'):
            for m in PAT.finditer(open(p, encoding='utf-8').read()): refs.append((m.group(1), rel))
    sh = os.path.join(ROOT, 'src/shell.html')
    if os.path.exists(sh):
        for m in PAT.finditer(open(sh, encoding='utf-8').read()): refs.append((m.group(1), 'src/shell.html'))
    seen, rows = {}, []
    for path, trail in refs:
        if path in KNOWN: continue
        if '{' in path or path.startswith(('http', '//')) or '%s' in path: continue
        base = path.rsplit('/', 1)[-1]
        if base.startswith(('-', '.')) or re.match(r'^\d+\.\w+$', base) or 'NN' in path: continue   # a piece the code assembles at run time ('y' + yy + '-icon.webp')
        p = path[2:] if path.startswith('./') else path
        if p not in seen: seen[p] = trail
    bad = 0
    for p, trail in sorted(seen.items()):
        f = os.path.join(ROOT, p.split('?')[0])
        if not os.path.exists(f):
            # the map page's own relative paths, and bare file names that code joins onto i/ or m/
            if any(os.path.exists(os.path.join(ROOT, d, p)) for d in ('farmmap', 'i', 'm')): continue
            st = 'missing'
        else:
            sz = os.path.getsize(f)
            if sz < 200: st = 'empty (%d bytes)' % sz
            else:
                st = 'ok'
                try:
                    from PIL import Image
                    if not f.endswith('.svg'):
                        with Image.open(f) as im:
                            im.verify()
                        with Image.open(f) as im:
                            rgba = im.convert('RGBA').resize((24, 24))
                            def var(ch):
                                px = list(rgba.getchannel(ch).getdata()); mu = sum(px) / len(px); return sum((x - mu) ** 2 for x in px) / len(px)
                            # a logo on a clear background varies in its alpha channel; only an image flat in color AND alpha is blank
                            if max(var('R'), var('G'), var('B'), var('A')) < 4: st = 'blank (one flat color)'
                except Exception as e:
                    st = 'unreadable (%s)' % str(e)[:40]
        if st != 'ok':
            bad += 1; rows.append({'path': p, 'status': st, 'first_used_in': trail, 'owner': owner(trail, p)})
    os.makedirs(os.path.join(ROOT, 'tests', 'out'), exist_ok=True)
    out = os.path.join(ROOT, 'tests', 'out', 'images_static.csv')
    with open(out, 'w', newline='', encoding='utf-8') as fh:
        w = csv.DictWriter(fh, fieldnames=['path', 'status', 'first_used_in', 'owner']); w.writeheader(); w.writerows(rows)
    by = {}
    for r in rows: by.setdefault(r['owner'], 0); by[r['owner']] += 1
    print('images referenced: %d; problems: %d %s -> %s' % (len(seen), bad, by, os.path.relpath(out, ROOT)))
    for r in rows[:25]: print('  %-48s %-24s %s' % (r['path'][:48], r['status'], r['first_used_in'][:60]))
    sys.exit(1 if bad else 0)

if __name__ == '__main__': main()
