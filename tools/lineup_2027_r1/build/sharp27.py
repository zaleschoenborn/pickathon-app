#!/usr/bin/env python3
"""Sharp photos on the 2027 Lineup and on every past summer's cover, from the full-size originals. Runs on the finished lx/s27.html and lx/y*.html,
after port.py.

The pages were drawn from copies 1024 or 1100 px wide: a phone's cover stretched them 2 to 3.5 times and a wide photo's tile was 240 px high.
  covers  a wide file for a computer (src) and a tall one for a phone (data-p, lx_runtime.js puts it in place before the page is drawn)
  tiles   one file cut to the tile's shape, and the whole photo for the player's window (data-b, asked for only when the act is opened)
Nothing is framed anew: a file is cut around the part the page already shows (the face point for covers, 50% 35% for tiles), so the same picture shows.
A photo is never enlarged. Originals: PK_LEAD27 = Dropbox work/lineup/subject_media/lead27 (one per ART, lineup-460); PK_COVERS = Dropbox
work/design_lineup_watch/covers_dec26/big (one per picture file; found by covers_match_v1.py, listed with their pho_id in stream/covers_originals.csv).
Without them the pages keep what was made last: the picks are remembered in stream/sharp27.json, so a rebuild elsewhere puts the same files back.
Run from the repository root."""
import csv, hashlib, html, json, os, re
B = 'tools/lineup_2027_r1/build/stream/'; IMG = 'tools/lineup_2027_r1/img/'
LEAD = os.environ.get('PK_LEAD27', ''); COV = os.environ.get('PK_COVERS', ''); MEMO = B + 'sharp27.json'
canon = lambda s: re.sub(r'[^a-z0-9]', '', html.unescape(s).lower())
ART = {}
for f in sorted(f for f in os.listdir(B) if re.fullmatch(r'promo27_media_dec\d\d\.csv', f)):
    for r in csv.DictReader(open(B + f, encoding='utf-8-sig')): ART[canon(r['subject'])] = r['art_id']
SWAP = {(r['year'], canon(r['act'])): r for r in csv.DictReader(open(B + 'cover_swaps.csv', encoding='utf-8'))}   # covers that showed another year
SWAP.update({(r['year'], canon(r['act'])): r for r in csv.DictReader(open(B + 'early_photos_dec26.csv', encoding='utf-8')) if r['cover'] == '1'})   # 2007 and 2008
memo = json.load(open(MEMO)) if os.path.exists(MEMO) else {}


def save(im, q, most=0):
    """one webp named after its own pixels; most = KB it may weigh (a leafy photo steps its quality down, never below 50)"""
    n = hashlib.md5(im.tobytes()).hexdigest()[:12] + '.webp'
    while not os.path.exists(IMG + n) or (most and os.path.getsize(IMG + n) > most << 10 and q >= 50):
        im.save(IMG + n, 'WEBP', quality=q, method=6); q -= 6
    return IMG + n


def cut(im, box, h):
    im = im.crop(tuple(round(v) for v in box))
    if im.height > h:
        from PIL import Image
        im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    return im


def make(p, old, fc, pos=50, other=False):
    """p the original, old the picture on the page, fc the face point (None = a tile, [] = a cover without one), pos the page's own position across"""
    from PIL import Image
    if not os.path.exists(p): return None
    im = Image.open(p).convert('RGB'); W, H = im.size
    was = Image.open(old).size
    if not other and abs(W / H - was[0] / was[1]) > .02 * W / H: print('  other shape, left alone:', p[-24:], was, (W, H)); return None
    if fc is None:                                   # a tile: 3:4 with a little to spare, at the page's 50% 35%
        w, h = min(W, H * .8), min(H, W / .7)
        if W * H <= was[0] * was[1] * 1.2: return None
        x, y = (W - w) * .5, (H - h) * .35
        big = im.copy(); big.thumbnail((1280, 1280), Image.LANCZOS)
        return {'src': save(cut(im, (x, y, x + w, y + h), 660), 74), 'big': save(big, 68)}
    out = {}
    wide = im.copy(); wide.thumbnail((1920, 2400), Image.LANCZOS)
    if other or wide.width > was[0]: out['src'] = save(wide, 72, 260)
    see = H * .543                                   # what a phone shows of the full height; the face sits at 30% of it, as in lx_runtime.js heroFace()
    if see < W:
        f = fc[0] if fc else None
        x0 = max(0, min(W - see, f * W - see * .3)) if f is not None else (W - see) * pos / 100
        a, b = max(0, x0 - see * .2), min(W, x0 + see * 1.2)
        if f is None: w = min(W, see * 1.4); a = (W - w) * pos / 100; b = a + w   # the same percentage in the cut file shows the same part
        out['p'] = save(cut(im, (a, 0, b, H), 1560), 70, 180)
        if f is not None: out['pf'] = '%.3f,%.3f' % ((f * W - a) / (b - a), fc[1])
    else: out['p'] = save(cut(im, (0, 0, W, H), 1700), 70, 180)
    return out


def swapped_tiles(s, year):
    """the same act's tile lower on that summer's page takes the same right-year photo"""
    from PIL import Image
    for (y, k), w in SWAP.items():
        if y != year or w.get('picture'): continue       # 2007 and 2008 tiles are drawn by season_page.py
        key, p = 'tile:%s:%s' % (y, w['pho_id']), '%s/%s.webp' % (COV, w['pho_id'])
        if os.path.exists(p):
            im = Image.open(p).convert('RGB'); im.thumbnail((990, 660), Image.LANCZOS); memo[key] = {'src': save(im, 74)}
        if key not in memo: continue
        fx, fy = [float(v) for v in w['face'].split(',')]
        s = re.sub(r'(data-an="%s"[^>]*>\s*<img[^>]*?src=")[^"]+("[^>]*object-position:)[^"]+' % re.escape(html.escape(w['act'])), lambda m: m.group(1) + memo[key]['src'] + m.group(2) + '%d%% %d%%' % (max(0, min(100, round((fx * 1.5 - .4) / .7 * 100))), 50), s)
    return s


n = {'cover': 0, 'tile': 0}


def cover(y):
    """the photos of one page's cover; y = 's27' or a summer"""
    def one(m):
        t = m.group(0)
        if ' data-p="' in t: return t                     # done on an earlier run
        k = canon(re.search(r'data-n="([^"]+)"', t).group(1)); old = re.search(r'src="([^"]+)"', t).group(1); fc = re.search(r' data-fc="([^"]+)"', t)
        p = '%s/%s.webp' % ((LEAD, ART.get(k)) if y == 's27' else (COV, os.path.basename(old)[:-4])); key = ('cover:' + k) if y == 's27' else 'cover:%s:%s' % (y, os.path.basename(old))
        w = SWAP.get((y[1:], k)); face = w['face'] if w else fc.group(1) if fc else ''
        if w: p = w.get('picture') or '%s/%s.webp' % (COV, w['pho_id']); key += ':' + w['pho_id']
        r = make(p, old, [float(v) for v in face.split(',')] if face else [], float((re.search(r'object-position:([\d.]+)%', t) or [0, 50])[1]), bool(w)) or memo.get(key)
        if not r: return t
        memo[key] = r; n['cover'] += 1
        if r.get('src'): t = t.replace(old, r['src'])
        if w: t = re.sub(r' data-fc="[^"]*"', '', t)[:-1] + ' data-fc="%s">' % face
        return t[:-1] + (' data-p="%s"' % r['p'] if r.get('p') else '') + (' data-pf="%s"' % r['pf'] if r.get('pf') else '') + '>'
    return one


def tile(m):
    k = canon(re.search(r'data-an="([^"]+)"', m.group(1)).group(1))
    r = make('%s/%s.webp' % (LEAD, ART.get(k)), m.group(2), None) or memo.get('tile:' + k)
    if not r: return m.group(0)
    memo['tile:' + k] = r; n['tile'] += 1
    return m.group(0).replace('src="%s"' % m.group(2), 'src="%s"%s' % (r['src'], ' data-b="%s"' % r['big'] if r.get('big') else ''))


for f in ['s27'] + sorted(f[:-5] for f in os.listdir('lx') if re.fullmatch(r'y\d{4}\.html', f)):
    s = open('lx/%s.html' % f, encoding='utf-8').read()
    done = ' data-p="' in s
    s = re.sub(r'<img class="ss-ph[^>]*>', cover(f), s)
    if f == 's27' and not done: s = re.sub(r'(<a class="ss-c" href="#" data-lu="music"[^>]*>)<img loading="lazy" src="([^"]+)"', tile, s)
    s = swapped_tiles(s, f[1:])
    open('lx/%s.html' % f, 'w', encoding='utf-8').write(s)
json.dump(memo, open(MEMO, 'w'), indent=0, sort_keys=True)
print('sharp27: %(cover)d covers, %(tile)d tiles' % n)
