"""Build place_gallery.json from Photo Catalog's place x lineup gallery.

Usage: python3 tools/places_r1/make_place_gallery.py <place_lineup_gallery_draft1.csv> <web_dec10 folder>
Input: Dropbox _catalogs/work/photo_catalog/set_tiles/place_lineup_gallery_draft1.csv (Photo Catalog owns it).
Writes i/farm27/<pho>.webp (1200 px wide, q78) for new photos, and tools/places_r1/place_gallery.json
{place_key: {experience: [{i, p, y}]}} in Photo Catalog's rank order. Rows for places without a place page are listed, not dropped silently.
"""
import csv, json, os, sys
from PIL import Image

HK = {'Woods': 'woods', 'Windmill': 'windmill', 'Galaxy Barn': 'galaxy', 'Lucky Barn': 'lucky', 'Cherry Hill': 'cherryhill',
      'Grove': 'grove', 'Paddock': 'paddock', 'Market': 'market', 'Courtyard': 'courtyard', 'Curation': 'curation',
      'The Refuge': 'refuge', 'Coyote': 'coyote', 'Farmhouse': 'farmhouse', 'Orchard': 'orchard'}
LX = {'Beverages': 'Drinks', 'Art': 'Architecture'}

csv_path, src = sys.argv[1], sys.argv[2]
rows = list(csv.DictReader(open(csv_path, encoding='utf-8-sig')))
G, skipped, made = {}, {}, 0
for x in sorted(rows, key=lambda x: (x['neighborhood'], x['lineup'], int(x['rank'] or 9))):
    k = HK.get(x['neighborhood'])
    if not k:
        skipped[x['neighborhood']] = skipped.get(x['neighborhood'], 0) + 1
        continue
    e = LX.get(x['lineup'], x['lineup'])
    out = 'i/farm27/%s.webp' % x['pho_id'].lower()
    if not os.path.exists(out):
        im = Image.open(os.path.join(src, x['pho_id'] + '.jpg')).convert('RGB')
        if im.size[0] > 1200:
            im = im.resize((1200, round(im.size[1] * 1200 / im.size[0])), Image.LANCZOS)
        im.save(out, quality=78)
        made += 1
    p = '%s%% %s%%' % (x['crop_x'] or 50, x['crop_y'] or 45)
    G.setdefault(k, {}).setdefault(e, []).append({'i': out, 'p': p, 'y': x['year']})
json.dump(G, open('tools/places_r1/place_gallery.json', 'w'), ensure_ascii=False)
print('rows', len(rows), 'new webp', made, 'photos placed', sum(len(v) for d in G.values() for v in d.values()))
print('ROWS FOR PLACES WITH NO PLACE PAGE (kept in the CSV, not shown):', skipped)
