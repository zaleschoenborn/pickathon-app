"""Dec 24 (Zale 13:37, photo_catalog-518/-519): "The Woods is special. You can go back to the dawn of that stage." The Woods place gallery
carries one Zale-rated frame for every summer we hold, newest first after its lead. Picks are rank 1 of each Woods place-year build list in
Photo Catalog's listing_photo_rank_draft1.csv (Dec 24 22:32). Names only where the catalog's own file name gives the act; the rest show place and year.
Waiting on Photo Catalog for web copies: 2026 PHO-0044799, 2010 PHO-0000200, 2009 PHO-0000080, and the 2007 and 2008 rows.
Run with the web-copy folder to write i/fs27/<pho>.webp; run alone to patch place_gal17.json (safe twice). make_fs27.py calls apply()."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(H))
YEARS = [  # pho, year, who, credit, focus
    ('PHO-0014734', '2022', 'Feufollet', 'Mark Stein', '50% 45%'), ('PHO-0008241', '2018', 'The War and Treaty', 'Jan Sonnenmair', '84% 40%'),
    ('PHO-0005211', '2017', 'Charles Bradley', 'Bruce Ely', '53% 39%'), ('PHO-0003284', '2016', 'Thee Oh Sees', 'Bill Purcell', '58% 30%'),
    ('PHO-0001953', '2015', 'Ty Segall', 'Drew Bandy', '51% 35%'), ('PHO-0049944', '2014', '', 'Alicia J Rose', '50% 55%'),
    ('PHO-0056197', '2013', '', 'Tim LaBarge', '25% 51%'), ('PHO-0055885', '2012', '', 'Miri Stebivka', '50% 50%'), ('PHO-0055790', '2011', '', 'Tim LaBarge', '45% 55%')]
def f(p): return 'i/fs27/' + p.lower() + '.webp'
def apply(G):
    w = G.get('woods') or {}; mu = w.get('music') or []
    if not mu: return G
    mine = {f(y[0]) for y in YEARS}; keep = [z for z in mu if z['i'] not in mine]
    lead = keep[0]; rest = sorted(keep[1:], key=lambda z: -int(z.get('y') or 0)); seen = {z.get('y') for z in rest} | {lead.get('y')}
    old = [{'i': f(p), 'y': y, 'p': fo, 'who': who, 'by': by} for p, y, who, by, fo in YEARS if os.path.exists(os.path.join(ROOT, f(p)))]
    w['music'] = [lead] + rest + old
    return G
if __name__ == '__main__':
    if len(sys.argv) > 1:
        from PIL import Image
        for y in YEARS: Image.open(os.path.join(sys.argv[1], y[0] + '.jpg')).convert('RGB').save(os.path.join(ROOT, f(y[0])), quality=82, method=4)
    J = os.path.join(H, 'place_gal17.json'); G = apply(json.load(open(J))); json.dump(G, open(J, 'w'), separators=(',', ':'))
    print('woods music', [(z['y'], z.get('who')) for z in G['woods']['music']])
