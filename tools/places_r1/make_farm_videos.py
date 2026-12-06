#!/usr/bin/env python3
"""Farm "Then and now" video rows, read from the live Video Ledger export (design_neighborhoods, Dec 6 2026; Zale 10:41:
"you are not really taking into consideration the video ledger updates. I still see fragments").

Input (copied in from Dropbox _catalogs, never edited here):
  video_find_index.csv  = work/video_catalog/video_find_index.csv (Video Catalog's export of the Video Ledger)
  mag_read.csv          = year, act, class, magnitude_dec, today_magnitude, genre_primary from the class table named in
                          master/CLASS_TABLE_CURRENT.txt (read only; magnitude and genre are never stored as fixed values elsewhere;
                          this file is a build input refreshed every build)
Keeps: form == song, status good or primary, a Farm stage as named that year (place_as_named), a video URL and a song name; YouTube, or Vimeo already on the
site with a thumbnail. Drops: same_as_vid copies, fragments, films, interviews, full sets, "not usable".
Writes farm_videos.json: [id, artist, song, year, place, vimeo_thumb, vimeo_hash, magnitude, genre].
Run: python3 tools/places_r1/make_farm_videos.py <video_find_index.csv> <mag_read.csv>"""
import csv, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
idx, magf = sys.argv[1], sys.argv[2]
M = {}
for r in csv.DictReader(open(magf, encoding='utf-8')):
    try: m = float(r['magnitude_dec'] or r['today_magnitude'] or 0)
    except ValueError: m = 0
    M[(r['year'], r['act'].strip().lower())] = (m, r['genre_primary'])
site = {v['id']: v for v in json.load(open(os.path.join(ROOT, 'data.json'), encoding='utf-8')).get('videos', [])}
out, seen, why = [], set(), {}
NAMED = {'woods': 'Woods', 'woods stage': 'Woods', 'galaxy barn': 'Galaxy Barn', 'lucky barn': 'Lucky Barn', 'paddock': 'Paddock', 'cherry hill': 'Cherry Hill', 'treeline': 'Treeline', 'treeline stage': 'Treeline', 'treeline (now cherry hill)': 'Treeline', 'grove': 'Grove', 'windmill': 'Windmill', 'curation': 'Curation', 'farmhouse': 'Farmhouse'}
def drop(k): why[k] = why.get(k, 0) + 1
for r in csv.DictReader(open(idx, encoding='utf-8')):
    if r['form'] != 'song': drop('form ' + (r['form'] or 'blank')); continue
    if r['status'] not in ('good', 'primary'): drop('status ' + r['status']); continue
    if r['same_as_vid']: drop('copy of another video'); continue
    pn = NAMED.get(r['place_as_named'].strip().lower())   # the stage as it was named that year, never today's place (Zale: old stages were other places)
    if not (pn and r['video_url'] and r['song']): drop('no Farm stage named, url or song'); continue
    u = r['video_url']; yt = re.search(r'(?:v=|youtu\.be/|shorts/)([\w-]{11})', u); vm = re.search(r'vimeo\.com/(?:video/)?(\d+)', u)
    if yt: vid, th, vh = yt.group(1), '', ''
    elif vm and ('vm' + vm.group(1)) in site and site['vm' + vm.group(1)].get('th'):
        s = site['vm' + vm.group(1)]; vid, th, vh = 'vm' + vm.group(1), s['th'], s.get('vh', '')
    else: drop('vimeo with no thumbnail'); continue
    if re.fullmatch(r'\s*(unknown|full set)\s*', r['song'], re.I): drop('song unknown or full set'); continue
    sk = (r['subject_name'].strip().lower(), re.sub(r'\W+', '', r['song'].lower()))
    if vid in seen or sk in seen: drop('same video or song twice'); continue
    seen.add(sk)
    seen.add(vid)
    m, g = M.get((r['year'], r['subject_name'].strip().lower()), (0, ''))
    out.append([vid, r['subject_name'], r['song'], int(r['year'] or 0), pn, th, vh, round(m, 2), g])
json.dump(out, open(os.path.join(D, 'farm_videos.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'songs kept;', 'dropped:', dict(sorted(why.items(), key=lambda x: -x[1])))
