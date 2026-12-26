#!/usr/bin/env python3
"""Sharp photos on the 2027 Lineup page, from Lineup's full-size originals (lineup-460). Runs on the finished lx/s27.html, after port.py.

The page was drawn from WordPress's 1024 px copies: a phone's cover stretched them 2 to 3.5 times and a wide photo's tile was 240 px high.
  covers  a wide file for a computer (src) and a tall one for a phone (data-p, lx_runtime.js puts it in place before the page is drawn)
  tiles   one file cut to the tile's shape, and the whole photo for the player's window (data-b, asked for only when the act is opened)
Nothing is framed anew: a file is cut around the part the page already shows (the face point for covers, 50% 35% for tiles), so the same picture shows.
A photo is never enlarged. Needs the lead27 folder (Dropbox work/lineup/subject_media/lead27) in PK_LEAD27; without it the page keeps what it has:
the picks are remembered in stream/sharp27.json, so a rebuild on another machine puts the same files back.
Run from the repository root."""
import csv, hashlib, html, json, os, re, sys
B = 'tools/lineup_2027_r1/build/stream/'; IMG = 'tools/lineup_2027_r1/img/'
LEAD = os.environ.get('PK_LEAD27', ''); MEMO = B + 'sharp27.json'
canon = lambda s: re.sub(r'[^a-z0-9]', '', html.unescape(s).lower())
ART = {}
for f in sorted(f for f in os.listdir(B) if re.fullmatch(r'promo27_media_dec\d\d\.csv', f)):
    for r in csv.DictReader(open(B + f, encoding='utf-8-sig')): ART[canon(r['subject'])] = r['art_id']
memo = json.load(open(MEMO)) if os.path.exists(MEMO) else {}


def save(im, q):
    """one webp named after its own pixels"""
    n = hashlib.md5(im.tobytes()).hexdigest()[:12] + '.webp'
    if not os.path.exists(IMG + n): im.save(IMG + n, 'WEBP', quality=q, method=6)
    return IMG + n


def cut(im, box, h):
    im = im.crop(tuple(round(v) for v in box))
    if im.height > h:
        from PIL import Image
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    return im


def make(art, old, fc):
    from PIL import Image
    p = '%s/%s.webp' % (LEAD, art)
    if not LEAD or not os.path.exists(p): return None
    im = Image.open(p).convert('RGB'); W, H = im.size
    was = Image.open(old).size
    if abs(W / H - was[0] / was[1]) > .02 * W / H: print('  other shape, left alone:', art, was, (W, H)); return None
    if fc is None:                                   # a tile: 3:4 with a little to spare, at the page's 50% 35%
        w, h = min(W, H * .8), min(H, W / .7)
        if W * H <= was[0] * was[1] * 1.2: return None
        x, y = (W - w) * .5, (H - h) * .35
        big = im.copy(); big.thumbnail((1280, 1280), Image.LANCZOS)
        return {'src': save(cut(im, (x, y, x + w, y + h), 660), 74), 'big': save(big, 68)}
    out = {}
    wide = im.copy(); wide.thumbnail((1920, 2400), Image.LANCZOS)
    if wide.width > was[0]: out['src'] = save(wide, 72)
    see = H * .543                                   # what a phone shows of the full height; the face sits at 30% of it, as in lx_runtime.js heroFace()
    if see < W:
        f = fc[0] if fc else None
        x0 = max(0, min(W - see, f * W - see * .3)) if f is not None else (W - see) * .5
        m = see * .2; a, b = max(0, x0 - m), min(W, x0 + see + m)
        if f is None: m = min(m, x0); a, b = x0 - m, x0 + see + m
        out['p'] = save(cut(im, (a, 0, b, H), 1560), 70)
        if f is not None: out['pf'] = '%.3f,%.3f' % ((f * W - a) / (b - a), fc[1])
    else: out['p'] = save(cut(im, (0, 0, W, H), 1700), 70)
    return out


n = {'cover': 0, 'tile': 0}


def cover(m):
    t = m.group(0); k = canon(re.search(r'data-n="([^"]+)"', t).group(1)); old = re.search(r'src="([^"]+)"', t).group(1); fc = re.search(r' data-fc="([^"]+)"', t)
    r = make(ART.get(k), old, [float(v) for v in fc.group(1).split(',')] if fc else []) or memo.get('cover:' + k)
    if not r: return t
    memo['cover:' + k] = r; n['cover'] += 1
    t = re.sub(r' data-pf?="[^"]*"', '', t)
    if r.get('src'): t = t.replace(old, r['src'])
    return t[:-1] + (' data-p="%s"' % r['p'] if r.get('p') else '') + (' data-pf="%s"' % r['pf'] if r.get('pf') else '') + '>'


def tile(m):
    k = canon(re.search(r'data-an="([^"]+)"', m.group(1)).group(1))
    r = make(ART.get(k), m.group(2), None) or memo.get('tile:' + k)
    if not r: return m.group(0)
    memo['tile:' + k] = r; n['tile'] += 1
    return m.group(0).replace('src="%s"' % m.group(2), 'src="%s"%s' % (r['src'], ' data-b="%s"' % r['big'] if r.get('big') else ''))


s = open('lx/s27.html', encoding='utf-8').read()
if '.webp" alt="" style="object-position:50% 35%"' in s and LEAD: sys.exit('sharp27: run on a freshly built page')
s = re.sub(r'<img class="ss-ph[^>]*>', cover, s)
s = re.sub(r'(<a class="ss-c" href="#" data-lu="music"[^>]*>)<img loading="lazy" src="([^"]+)"', tile, s)
open('lx/s27.html', 'w', encoding='utf-8').write(s)
json.dump(memo, open(MEMO, 'w'), indent=0, sort_keys=True)
print('sharp27: %(cover)d covers, %(tile)d tiles' % n)
