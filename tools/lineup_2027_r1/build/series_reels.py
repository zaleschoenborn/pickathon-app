"""Series photo reels: the picture for each of the eight acts a series page rotates through.

The eight are the series' own rotating eight (lx/series_eight.json, written by stream.py). Each gets its picture in this order:
1. Photo Catalog's ranked photo for that act's LISTING at that stage (the episode's set_id in the Video Ledger index), rank 1 first.
2. A photo of the act that year taken AT the series' own place (session places have no listing): for a session only one Zale
   rated 4 or 5, so a backstage portrait never replaces the session itself.
3. The episode's own picture (the session frame the tile already uses).
Wide frames before tall ones; no photo twice. The rank list is read at build time (PK_PHOTO_RANK), never copied by hand.

Writes  lx/series_reels.json  and  ledger/series_reels_photos.csv (photos that need a 1600 px web copy, with their Dropbox paths)
"""
import csv, glob, json, os, re, sys
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); LX = os.path.join(HERE, '..', '..', '..', 'lx')
RANK = os.environ.get('PK_PHOTO_RANK') or os.path.join(HERE, 'masters', 'listing_photo_rank_reel_extract.csv')
WEB = os.path.join(HERE, '..', 'img', 'reels')   # web copies, 1600 px on the long side (stand-ins until Photo Catalog's standard reel pictures arrive)

# which photo places belong to which series (place names as Photo Catalog writes them)
PLACES = {
    'Slab Sessions': ['Slab'], 'Pumphouse Sessions': ['Pumphouse'], 'Edge Sessions': ['Edge'], 'Luna Sessions': ['Luna'],
    'Old Growth Sessions': ['Old Growth', 'Logging Road'], 'On The Farm Sessions': ['On The Farm'], 'Bunny Glade': ['Bunny Glade'],
    'Galaxy Barn': ['Galaxy Barn', 'The Galaxy Barn'], 'Woods Stage': ['Woods', 'Woods Stage'], 'Lucky Barn': ['Lucky Barn', 'Lucky'],
    'Paddock': ['Paddock'], 'Cherry Hill': ['Cherry Hill'], 'Grove': ['Grove'], 'Windmill': ['Windmill'],
    'Treeline Stage': ['Treeline Stage', 'Treeline Stage & Lounge', 'Tree Line Stage'], 'Starlight Stage': ['Starlight Stage'],
    'Mt Hood Stage': ['Mt Hood Stage'],
}


def main():
    if not os.path.exists(RANK):   # the ranked list lives in Dropbox (Photo Catalog); without it the published reels stay as they are
        print('series_reels: no rank list here (set PK_PHOTO_RANK); lx/series_reels.json left as it is'); return
    eight = json.load(open(os.path.join(LX, 'series_eight.json'), encoding='utf-8'))['series']
    L = defaultdict(list); A = defaultdict(list)
    for r in csv.DictReader(open(RANK, encoding='utf-8-sig')):
        (L if r['target_kind'] == 'listing' else A)[r['target_id']].append(r)
    idx = {}
    for r in csv.DictReader(open(os.path.join(HERE, 'stream', 'video_find_index.csv'), encoding='utf-8')):
        for k in ('V' + r['vimeo_id'], 'Y' + r['youtube_id']):
            if len(k) > 1: idx.setdefault(k, r)
    wide = lambda r: (0 if r['shape'] != 'tall' and not (r['w'] and r['h'] and int(r['h']) > int(r['w'])) else 1, int(r['rank']))
    # originals not found on Zale's computer when the web copies were made: skipped, the next ranked photo is taken
    _nf = os.path.join(HERE, 'masters', 'reel_originals_not_found.txt')
    used = {l.strip() for l in open(_nf)} if os.path.exists(_nf) else set()
    used = {p for p in used if not os.path.exists(os.path.join(WEB, p + '.jpg'))}; out = {}; need = []
    for s, rows in eight.items():
        if s in ('Discoveries', 'Legends', 'Deep cuts'): continue
        stage = s in PLACES and 'Sessions' not in s and s != 'Bunny Glade'
        slides = []
        for x in rows:
            v = idx.get(x['u'].split('/')[0]) or {}
            ph = None; how = 'episode picture'
            c = sorted([r for r in L.get(v.get('set_id') or '-', []) if r['pho_id'] not in used], key=wide)
            if c and stage: ph, how = c[0], 'listing photo'
            if not ph and s in PLACES:
                c = [r for r in A.get('%s|%s' % (v.get('art_id'), x['year']), []) if r['place'] in PLACES[s] and r['pho_id'] not in used
                     and (stage or (r['zale_rating'] or '0') >= '4')]
                c.sort(key=wide)
                if c and wide(c[0])[0] == 0: ph, how = c[0], 'photo at the place'
            d = {'u': x['u'], 'act': x['act'], 'slug': x['slug'], 'song': x['song'], 'year': x['year'], 'episode': x['episode'], 'how': how}
            if ph:
                used.add(ph['pho_id']); have = os.path.exists(os.path.join(WEB, ph['pho_id'] + '.jpg'))
                d.update(pho=ph['pho_id'], img=('tools/lineup_2027_r1/img/reels/%s.jpg' % ph['pho_id']) if have else x['img'], pos=('%s%% %s%%' % (ph['face_x_pct'], ph['face_y_pct'])) if ph['face_x_pct'] and have else x['pos'],
                         credit=ph['credit'], zale=ph['zale_rating'], web_copy=have)
                need.append([s, x['act'], x['year'], ph['pho_id'], 'yes' if have else 'no', ph['zale_rating'], ph['shape'], ph['dropbox_path']])
            else: d.update(img=x['img'], pos=x['pos'])
            slides.append(d)
        out[s] = {'slides': slides}
    json.dump({'rule': 'series photo reels: the rotating eight, each with its listing photo, a photo at the place, or the episode picture', 'series': out},
              open(os.path.join(LX, 'series_reels.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    os.makedirs(os.path.join(HERE, 'ledger'), exist_ok=True)
    wr = csv.writer(open(os.path.join(HERE, 'ledger', 'series_reels_photos.csv'), 'w', newline='', encoding='utf-8'))
    wr.writerow(['series', 'act', 'year', 'pho_id', 'web_copy_held', 'zale_rating', 'shape', 'dropbox_path']); wr.writerows(need)
    for s, v in out.items():
        c = defaultdict(int)
        for x in v['slides']: c[x['how']] += 1
        print('%-22s %d slides' % (s, len(v['slides'])), dict(c), 'web copies missing', sum(1 for x in v['slides'] if x.get('pho') and not x['web_copy']))


if __name__ == '__main__': main()
