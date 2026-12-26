#!/usr/bin/env python3
"""Writes lx/pv_clips.json: video key (Y<youtube id> or V<vimeo id>/<hash>, as in lx/watch_eps.json) -> preview clip file stem
in tools/lineup_2027_r1/previews/ (Video Catalog's graded silent clips). The player loops one on a cued series opening
(Zale Dec 17 14:01: a series opens on a silent loop, nothing plays with sound until you tap).
Inputs: tools/lineup_2027_r1/previews/*.mp4, build/ledger_clips.json and build/ledger/video_find_index.csv (vid -> url,
same_as_vid). Only keys that are episodes in lx/watch_eps.json are written. Rerun after new clips land."""
import csv, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(R, 'tools/lineup_2027_r1/previews')
B = os.path.join(R, 'tools/lineup_2027_r1/build')
def key(u):
    m = re.search(r'(?:youtu\.be/|v=)([\w-]{11})', u or '')
    if m: return 'Y' + m.group(1)
    m = re.search(r'vimeo\.com/(?:video/)?(\d+)(?:/(\w+))?', u or '')
    if m: return 'V' + m.group(1) + ('/' + m.group(2) if m.group(2) else '')
    return None
clips = {}
for f in sorted(os.listdir(P)):
    if f.endswith('.mp4'):
        v = f[:-4].split('_', 1)[1]
        if v not in clips or f.startswith('preview_'): clips[v] = f[:-4]   # the episode clip wins over a hero cut of the same video
v2k, same = {}, {}
for r in json.load(open(os.path.join(B, 'ledger_clips.json'), encoding='utf-8')):
    k = key(r.get('url')); 
    if k: v2k.setdefault(r['vid'], set()).add(k)
with open(os.path.join(B, 'ledger/video_find_index.csv'), encoding='utf-8') as fh:
    for r in csv.DictReader(fh):
        k = key(r.get('video_url'))
        if k: v2k.setdefault(r['vid'], set()).add(k)
        if r.get('same_as_vid'): same[r['vid']] = r['same_as_vid']
out = {}
for v, c in clips.items():
    for k in v2k.get(v, ()): out[k] = c
for v, s in same.items():   # a copy of a clipped video shares its clip
    for a, b in ((v, s), (s, v)):
        if b in clips:
            for k in v2k.get(a, ()): out.setdefault(k, clips[b])
W = json.load(open(os.path.join(R, 'lx/watch_eps.json'), encoding='utf-8'))
ek = set(e[0] for e in W['e'])
out = {k: v for k, v in sorted(out.items()) if k in ek}
json.dump(out, open(os.path.join(R, 'lx/pv_clips.json'), 'w'), separators=(',', ':'))
print('clips', len(clips), 'episodes with a clip', len(out))
