#!/usr/bin/env python3
"""Speed step 3 (Nov 22-23 2026): write data.rt.json, the copy of data.json the page actually downloads.
   data.json stays whole and stays the file every chat writes. This script only DROPS the keys below, which the live page no longer reads
   (they fed the old Lineup, year and artist pages, removed in builds 5389-5392) or which other builds read from data.json at build time
   (actYearLines: tools/lineup_2027_r1/build; storyFacts: tools/story_import). Nothing is renamed or changed, so a key that is not listed ships as is.
   Run by tools/stamp_build.py on every deploy. To bring a key back, remove it from DROP and stamp again.
   Checked Nov 23: dropping these 22 keys changes no screenshot and no click-through flow (390 and 1440 wide, 20 pages); `past`, `archCT` and `sets` are read by
   live pages (artist cards, Watch order, boot) and stay."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DROP = ['actPages', 'yearRatings', 'climbSrc', 'billTN', 'lnt', 'yln', 'storyFacts', 'actYearLines', 'archLx', 'playlistStart', 'arcSpine',
        'pastSched', 'yearBill', 'yearStory', 'deepcuts', 'arc', 'actSets', 'yearPhotos', 'press', 'climb', 'yearReel']   # hoodProg kept: Places Find and the Info 'now at' card read it (design_neighborhoods-45)
LATER = ['stories', 'videos', 'archCT', 'pages', 'hoodProg', 'hoodsched', 'showdown', 'buildPage', 'aboutStory', 'faq']   # Dec 8 (Site Build, build 5656): the last seven are read by no part of Home (measured, phone and desktop); about 49 KB gz off the first download. Pages that start elsewhere get both files before drawing.
#   # Home's first screen draws none of these. Home's "Before they were big" cards (below the first screen) are built from videos and archCT; they draw when data.rt2.json arrives, because the app then swaps in a new data object (0710) and every data-keyed cache rebuilds (Zale Dec 7: 'do it for them')
def strip_src(o):
    # Zale ruling Nov 17 (Data Model -19): research source links never ship. Removes every 'src' key from the public copy only.
    # data.json keeps them, so the research trail stays in the master.
    if isinstance(o, dict): return {k: strip_src(v) for k, v in o.items() if k != 'src'}
    if isinstance(o, list): return [strip_src(v) for v in o]
    return o
def main():
    d = json.load(open(os.path.join(ROOT, 'data.json'), encoding='utf-8'))
    gone = [k for k in DROP if k in d]
    for k in gone: del d[k]
    d = strip_src(d)
    # Speed, stage one of the refactor (Site Build, Dec 7): keys Home never draws ship in a second file, data.rt2.json, which the page
    # fetches right after the first page has drawn (block 0710). Visitors who open another page first get both before the first draw.
    later = {k: d.pop(k) for k in LATER if k in d}
    # Home starts drawing before data.rt2.json arrives: tell the page each late key's empty shape, so readers see [] or {} until it lands (block 0710)
    d['_later'] = {k: ('a' if isinstance(v, list) else 'o') for k, v in later.items()}
    # Long artist bios (bf, about a third of the first file) wait too: Home draws none of them. Readers fall back to the short
    # bio (b) until they arrive; 0710's pkMore folds them back into the artists. load_all() below does the same for the tools.
    later['artistBios'] = {k: a.pop('bf') for k, a in d.get('artists', {}).items() if 'bf' in a}
    # Dec 8 (build 5669): past.years (the per-year history, about 16 KB compressed) is read by no part of Home either. It waits in data.rt2.json as
    # pastYears; until it arrives past.years is [] (every reader already treats a missing list as empty). 0710's pkMore puts it back.
    if isinstance(d.get('past'), dict) and 'years' in d['past']:
        later['pastYears'] = d['past']['years']; d['past'] = dict(d['past'], years=[])
    out = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(ROOT, 'data.rt.json'), 'w', encoding='utf-8').write(out)
    out2 = json.dumps(later, ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(ROOT, 'data.rt2.json'), 'w', encoding='utf-8').write(out2)
    # Dec 26: a visit that starts on Shows needs only the Showdown listings, so they also ship alone (18 KB, not 1 MB). Same rows as in data.rt2.json.
    open(os.path.join(ROOT, 'data.shows.json'), 'w', encoding='utf-8').write(json.dumps({'showdown': later.get('showdown') or {}}, ensure_ascii=False, separators=(',', ':')))
    print('data.rt.json', len(out), 'bytes; data.rt2.json', len(out2), 'bytes', sorted(later), '; dropped', len(gone), 'of', len(DROP), 'listed keys', [k for k in DROP if k not in gone] or '')
def load_all(root=ROOT):
    """What visitors end up with: data.rt.json plus data.rt2.json. Build checks read through this."""
    d = json.load(open(os.path.join(root, 'data.rt.json'), encoding='utf-8'))
    p2 = os.path.join(root, 'data.rt2.json')
    if os.path.exists(p2): d.update(json.load(open(p2, encoding='utf-8')))
    if 'pastYears' in d: d['past'] = dict(d.get('past') or {}, years=d.pop('pastYears'))
    for k, bf in (d.pop('artistBios', None) or {}).items():
        if k in d.get('artists', {}): d['artists'][k]['bf'] = bf
    return d
if __name__ == '__main__': main()
