"""Series photo reels: the picture for each of the eight acts a series page rotates through (Zale, Dec 24).

The eight are the series' own rotating eight (lx/series_eight.json, written by stream.py). Pictures are made by their owners in one
standard, never picked or cropped here (Zale 10:52):
  - Photo Catalog: one 1600x900 photo per act, cut around the face (work/photo_catalog/series_reels: the newest series_reels_*.csv
    and reel_1600x900/<PHO>.jpg). Folder given in PK_REEL_PHOTOS.
  - Video Catalog: a clean frame from the film where the tile picture was bad (work/video_catalog/reel_frames_dec24: the csv keyed by
    vid and <VID>.jpg). Folder given in PK_REEL_FRAMES.
A session or non-music slide with neither keeps the episode's own picture. A STAGE slide with no Photo Catalog photo is left out, and
an act Photo Catalog cut for that series outside the eight fills the gap (the swap list is ledger/series_reels_swaps.csv).

Writes  lx/series_reels.json, web copies in tools/lineup_2027_r1/img/reels/, ledger/series_reels_swaps.csv
Without the two folders the published reels are left as they are.
"""
import csv, glob, json, os, sys
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); LX = os.path.join(HERE, '..', '..', '..', 'lx')
PHOTOS = os.environ.get('PK_REEL_PHOTOS', ''); FRAMES = os.environ.get('PK_REEL_FRAMES', ''); RANK = os.environ.get('PK_PHOTO_RANK', '')
WEB = os.path.join(HERE, '..', 'img', 'reels'); WEBURL = 'tools/lineup_2027_r1/img/reels/'
STAGES = {'Galaxy Barn': ['Galaxy Barn', 'The Galaxy Barn'], 'Woods Stage': ['Woods', 'Woods Stage'], 'Lucky Barn': ['Lucky Barn', 'Lucky'],
          'Paddock': ['Paddock'], 'Cherry Hill': ['Cherry Hill'], 'Grove': ['Grove'], 'Windmill': ['Windmill'],
          'Treeline Stage': ['Treeline Stage', 'Treeline Stage & Lounge', 'Tree Line Stage'], 'Starlight Stage': ['Starlight Stage'],
          'Mt Hood Stage': ['Mt Hood Stage', 'Mountain View', 'Mountain Stage']}


def web_copy(src, name):
    """one published size: 1600 wide at most, progressive JPEG; made once per source file"""
    from PIL import Image
    os.makedirs(WEB, exist_ok=True); dst = os.path.join(WEB, name + '.jpg')
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        im = Image.open(src).convert('RGB'); im.thumbnail((1600, 1600), Image.LANCZOS); im.save(dst, quality=66, progressive=True)
    from PIL import Image as I
    return WEBURL + name + '.jpg', I.open(dst).size


# where the year's line is about another set of the same act, Copy's words for this series (copy_review-666)
# the film's own frame beats the held photo here (a posed portrait, not the session): looked at side by side, Dec 25
# crop points corrected by eye on a phone (the singer was cut out); Photo Catalog told
POS_HERE = {'PHO-0022149': '51% 15%'}
KEEP_FRAME = {('On The Farm Sessions', 'Hurray For The Riff Raff', '2022')}
HOOK_HERE = {('Slab Sessions', 'ART-001307', '2019'): 'Six years before an arena in Stockholm.'}


def main():
    if not (os.path.isdir(PHOTOS) and os.path.isdir(FRAMES)):
        print('series_reels: PK_REEL_PHOTOS / PK_REEL_FRAMES not set here; lx/series_reels.json left as it is'); return
    eight = json.load(open(os.path.join(LX, 'series_eight.json'), encoding='utf-8'))['series']
    w = json.load(open(os.path.join(LX, 'watch_eps.json'), encoding='utf-8')); shows = [s['t'] for s in w['sh']]
    idx = {}
    for r in csv.DictReader(open(os.path.join(HERE, 'stream', 'video_find_index.csv'), encoding='utf-8')):
        for k in ('V' + r['vimeo_id'], 'Y' + r['youtube_id']):
            if len(k) > 1: idx.setdefault(k, r)
    pc = defaultdict(list)   # series -> Photo Catalog rows with a picture
    for r in csv.DictReader(open(sorted(glob.glob(os.path.join(PHOTOS, 'series_reels_*draft*.csv')))[-1], encoding='utf-8-sig')):
        if r['file'] and os.path.exists(os.path.join(PHOTOS, 'reel_1600x900', r['pho_id'] + '.jpg')): pc[r['series']].append(r)
    fr = {r['vid']: r for r in csv.DictReader(open(glob.glob(os.path.join(FRAMES, '*.csv'))[0], encoding='utf-8-sig'))
          if r['result'] == 'frame delivered' and os.path.exists(os.path.join(FRAMES, r['vid'] + '.jpg'))}
    # the act's hook for that year, as the covers show it (Copy's cover hooks, art_id + year); Zale Dec 24 14:34: a tagline under the
    # series page's episode, "let's just use the tagline we have". No hook: the field is left out and the page keeps the space.
    hooks = {}
    for f in sorted(glob.glob(os.path.join(HERE, 'masters', 'cover_hooks_*.csv')))[-1:]:
        for r in csv.DictReader(open(f, encoding='utf-8-sig')):
            if (r.get('text') or '').strip(): hooks[(r['art_id'].strip(), str(r['year']).strip())] = r['text'].strip()
    out = {}; swaps = []; keep = set()
    for s, rows in eight.items():
        if s in ('Discoveries', 'Legends', 'Deep cuts'): continue
        slides = []; have = {(r['act'], r['year']): r for r in pc[s]}; used = set()
        def photo(d, r):
            url, sz = web_copy(os.path.join(PHOTOS, 'reel_1600x900', r['pho_id'] + '.jpg'), r['pho_id']); keep.add(r['pho_id'] + '.jpg')
            d.update(how='Photo Catalog', pho=r['pho_id'], img=url, pos='%s%% %s%%' % (r['focus_x_pct'] or 50, r['focus_y_pct'] or 40), credit=r['credit'], zale=r['zale'], w=sz[0], h=sz[1])
        for x in rows:
            v = idx.get(x['u'].split('/')[0]) or {}
            d = {'u': x['u'], 'act': x['act'], 'slug': x['slug'], 'song': x['song'], 'year': x['year'], 'episode': x['episode']}
            if hooks.get((v.get('art_id'), str(x['year']))): d['hook'] = hooks[(v.get('art_id'), str(x['year']))]
            if HOOK_HERE.get((s, v.get('art_id'), str(x['year']))): d['hook'] = HOOK_HERE[(s, v.get('art_id'), str(x['year']))]
            r = None if (s, x['act'], x['year']) in KEEP_FRAME else have.get((x['act'], x['year']))
            if r: photo(d, r); used.add((x['act'], x['year']))
            elif v.get('vid') in fr:
                url, sz = web_copy(os.path.join(FRAMES, v['vid'] + '.jpg'), v['vid']); keep.add(v['vid'] + '.jpg')
                d.update(how='Video Catalog frame', vid=v['vid'], img=url, pos='50% 40%', w=sz[0], h=sz[1])
            elif s in STAGES: swaps.append([s, x['act'], x['year'], 'left out: no wide photo of this set on this stage', '']); continue
            else: d.update(how='episode picture', img=x['img'], pos=x['pos'])
            slides.append(d)
        # an act Photo Catalog cut for this series outside the eight fills a gap (its episode is found by act and year)
        for (a, y), r in have.items():
            if len(slides) >= 8 or (a, y) in used: continue
            si = shows.index(s); ep = [e for e in w['e'] if e[3] == si and e[4] >= 0 and w['ar'][e[4]][0] == a and str(e[2]) == y]
            if not ep: continue
            e = ep[0]; d = {'u': e[0], 'act': a, 'slug': w['ar'][e[4]][1], 'song': e[1], 'year': y, 'episode': e[8]}; photo(d, r); slides.append(d)
        for x in slides:
            if x.get('img', '').split('/')[-1][:-4] in POS_HERE: x['pos'] = POS_HERE[x['img'].split('/')[-1][:-4]]
        out[s] = {'slides': slides}
    # replacements to ask Photo Catalog for: the next acts of the series (episode order) with a wide ranked photo on that stage
    if os.path.exists(RANK):
        L = defaultdict(list)
        for r in csv.DictReader(open(RANK, encoding='utf-8-sig')):
            if r['target_kind'] == 'listing': L[r['target_id']].append(r)
        for s in STAGES:
            short = 8 - len(out.get(s, {}).get('slides', [])); si = shows.index(s) if s in shows else -1
            if short <= 0 or si < 0: continue
            inn = {x['act'] for x in out[s]['slides']} | {r[1] for r in swaps if r[0] == s}; c = []
            for e in sorted([e for e in w['e'] if e[3] == si and e[4] >= 0], key=lambda e: (e[8] or 99, -int(e[2]))):
                a = w['ar'][e[4]][0]; v = idx.get(e[0].split('/')[0]) or {}
                ph = [r for r in L.get(v.get('set_id') or '-', []) if r['place'] in STAGES[s] and (r['shape'] == 'wide' or (r['w'] and r['h'] and int(r['w']) > int(r['h'])))]
                if a in inn or not ph: continue
                inn.add(a); c.append([s, a, str(e[2]), 'swap in: wide photo held', ph[0]['pho_id']])
                if len(c) >= short + 1: break
            swaps += c
    json.dump({'rule': 'series photo reels: the rotating eight; pictures by Photo Catalog (1600x900) and Video Catalog (frames); rebuilt every build', 'series': out},
              open(os.path.join(LX, 'series_reels.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for f in os.listdir(WEB):   # only pictures in use stay published
        if f not in keep: os.remove(os.path.join(WEB, f))
    os.makedirs(os.path.join(HERE, 'ledger'), exist_ok=True)
    wr = csv.writer(open(os.path.join(HERE, 'ledger', 'series_reels_swaps.csv'), 'w', newline='', encoding='utf-8'))
    wr.writerow(['series', 'act', 'year', 'what', 'ranked_pho_seen']); wr.writerows(swaps)
    for s, v in out.items():
        c = defaultdict(int)
        for x in v['slides']: c[x['how']] += 1
        print('%-22s %d slides' % (s, len(v['slides'])), dict(c))
    print('web copies', len(keep), 'MB %.1f' % (sum(os.path.getsize(os.path.join(WEB, f)) for f in os.listdir(WEB)) / 1e6), '| left out', sum(1 for r in swaps if r[3].startswith('left')), '| swap candidates', sum(1 for r in swaps if r[3].startswith('swap')))


if __name__ == '__main__': main()
