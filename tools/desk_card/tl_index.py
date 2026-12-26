"""Desktop player card (design_studio, Dec 17): lx/tl/_index.json maps each shelf key (lx/a/<key>.html) to its ART,
from the names inside lx/tl/<ART>.json (written by design_lineup_watch's tl_feed.py). Rebuild after tl_feed runs."""
import json, glob, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
nk = lambda s: re.sub(r'[^a-z0-9]', '', (s or '').lower())
out = {}
for f in sorted(glob.glob(os.path.join(R, 'lx/tl/ART-*.json'))):
    d = json.load(open(f, encoding='utf-8'))
    k = nk(d.get('name'))
    if k and os.path.exists(os.path.join(R, 'lx/a/%s.html' % k)): out[k] = d['art_id']
    elif k and k.startswith('the') and os.path.exists(os.path.join(R, 'lx/a/%s.html' % k[3:])): out[k[3:]] = d['art_id']
json.dump(out, open(os.path.join(R, 'lx/tl/_index.json'), 'w'), separators=(',', ':'), sort_keys=True)
print('tl index:', len(out), 'of', len(glob.glob(os.path.join(R, 'lx/tl/ART-*.json'))))
