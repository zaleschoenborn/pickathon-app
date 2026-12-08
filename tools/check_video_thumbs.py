#!/usr/bin/env python3
"""Blank-image check, part 3: every video's thumbnail is really there (Site Build, Dec 6 2026).
   python3 tools/check_video_thumbs.py  -> tests/out/video_thumbs.csv; exit 1 on any problem.
For each YouTube clip in data.rt.json: is the video still public (oEmbed), and does the thumbnail size the site asks for exist
(hq720 unless the clip is on the pkNo720 list in src/, else hqdefault; plus mqdefault used on small cards)? For Vimeo: does th load?
A missing size is the blank-thumbnail bug: YouTube answers 404 and the card shows nothing. Owner of fixes: Video Catalog (clip and poster
choice); Site Build adds a clip to pkNo720 when only the 720 size is missing."""
import csv, json, os, re, sys, urllib.request, concurrent.futures as cf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def code(u, method='HEAD'):
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, method=method, headers={'User-Agent': 'Mozilla/5.0'}), timeout=15); return r.status
    except urllib.error.HTTPError as e: return e.code
    except Exception: return 0
blk = ''.join(open(os.path.join(ROOT, 'src/blocks', f), encoding='utf-8').read() for f in os.listdir(os.path.join(ROOT, 'src/blocks')) if 'pkNo720' in open(os.path.join(ROOT, 'src/blocks', f), encoding='utf-8').read())
m = re.search(r'window\.pkNo720\s*=\s*(\{[^}]*\})', blk); NO720 = set(json.loads(m.group(1))) if m else set()
sys.path.insert(0, os.path.join(ROOT, 'tools')); from data_runtime import load_all; V = load_all(ROOT).get('videos', [])
def one(v):
    r = {'id': v.get('id'), 'act': v.get('a'), 'year': v.get('y'), 'kind': 'vimeo' if v.get('vm') else 'youtube', 'problem': ''}
    if v.get('vm'):
        th = v.get('th') or ''
        r['problem'] = 'no thumbnail' if not th else ('' if code(th, 'GET') == 200 else 'thumbnail %s' % code(th, 'GET'))
        return r
    i = v.get('id'); o = code('https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=' + i, 'GET')
    if o != 200: r['problem'] = 'video not public (oEmbed %s)' % o; return r
    big = 'hqdefault' if i in NO720 else 'hq720'; p = []
    if code('https://i.ytimg.com/vi/%s/%s.jpg' % (i, big)) != 200: p.append('%s missing%s' % (big, ' (add to pkNo720)' if big == 'hq720' else ''))
    if code('https://i.ytimg.com/vi/%s/mqdefault.jpg' % i) != 200: p.append('mqdefault missing')
    r['problem'] = '; '.join(p); return r
with cf.ThreadPoolExecutor(24) as ex: rows = list(ex.map(one, V))
bad = [r for r in rows if r['problem']]
os.makedirs(os.path.join(ROOT, 'tests/out'), exist_ok=True)
with open(os.path.join(ROOT, 'tests/out/video_thumbs.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(bad)
import collections; print('videos checked %d; problems %d' % (len(rows), len(bad)), collections.Counter(re.sub(r'\(.*?\)', '', b['problem']).strip() for b in bad))
for b in bad[:15]: print('  ', b)
sys.exit(1 if bad else 0)
