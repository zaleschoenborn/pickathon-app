"""Dec 24 (Zale 13:37, photo_catalog-518/-519): "The Woods is special. You can go back to the dawn of that stage." The Woods place gallery
carries one Zale-rated frame for every summer we hold, newest first after its lead. Picks are rank 1 of each Woods place-year build list in
Photo Catalog's listing_photo_rank_draft1.csv (Dec 24 22:32). Names only where the catalog's own file name gives the act; the rest show place and year.
No 2008 Woods photo exists (photo_catalog-524).
Run with the web-copy folder to write i/fs27/<pho>.webp; run alone to patch place_gal17.json (safe twice). make_fs27.py calls apply()."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(H))
YEARS = [  # pho, year, who, credit, focus. Dec 24 17:35 (Zale): 7 photos at most in every place gallery, so the Woods shows its lead and six frames
    # spread from 2026 back to 2007. Names from Photo Catalog's set links (photo_catalog-524); 2007 has no act named, so it shows place and year.
    ('PHO-0044799', '2026', 'The Womack Sisters', 'Justin Kent', '45% 60%'), ('PHO-0028204', '2024', 'Durand Jones', '', '50% 60%'),
    ('PHO-0014734', '2022', 'Feufollet', 'Mark Stein', '50% 45%'), ('PHO-0005211', '2017', 'Charles Bradley', 'Bruce Ely', '53% 39%'),
    ('PHO-0056197', '2013', 'Shabazz Palaces', 'Tim LaBarge', '25% 51%'), ('PHO-0000013', '2007', '', '', '62% 55%')]
MAX = 7
def f(p): return 'i/fs27/' + p.lower() + '.webp'
def apply(G):
    w = G.get('woods') or {}; mu = w.get('music') or []
    if mu:
        mine = {f(y[0]) for y in YEARS}; lead = [z for z in mu if z['i'] not in mine][0]
        w['music'] = [lead] + [{'i': f(p), 'y': y, 'p': fo, 'who': who, 'by': by} for p, y, who, by, fo in YEARS if os.path.exists(os.path.join(ROOT, f(p)))]
    for k, v in G.items():   # the one number, everywhere
        for g in list(v): v[g] = v[g][:MAX]
    return G
if __name__ == '__main__':
    if len(sys.argv) > 1:
        from PIL import Image
        for y in YEARS: Image.open(os.path.join(sys.argv[1], y[0] + '.jpg')).convert('RGB').save(os.path.join(ROOT, f(y[0])), quality=82, method=4)
    J = os.path.join(H, 'place_gal17.json'); G = apply(json.load(open(J))); json.dump(G, open(J, 'w'), separators=(',', ':'))
    print('woods music', [(z['y'], z.get('who')) for z in G['woods']['music']])
