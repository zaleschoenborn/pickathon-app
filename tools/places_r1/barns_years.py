"""Dec 25 (Zale Dec 24 23:22, photo_catalog-539/-549): the Galaxy Barn and Lucky Barn (Workshop Barn in the early years) galleries go back to the start,
like the Woods, and early Courtyard photos count. Seven photos at most (Zale Dec 24 17:35): each keeps its lead, then one frame per summer, newest first.
Only frames Zale has rated 4 or 5, from barn_year_picks_dec25_draft1.csv, plus frames the site already showed. Lucky Barn starts in 2010: its 2009 frame is unrated.
Run with the web-copy folder to write i/fs27/<pho>.webp; run alone to patch place_gal17.json (safe twice). make_fs27.py calls apply()."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(H))
SETS = {  # place: guide: [pho, year, who, credit, focus]
    'galaxy': ('music', [('PHO-0043928', '2026', 'PISS', 'Jaime Delacruz', '55% 46%'), ('PHO-0021427', '2023', 'They Hate Change', 'Nehemiah Sliwoski', '20% 75%'),
        ('PHO-0012613', '2019', 'Richard Swift Hex Band', 'Todd Cooper', '40% 50%'), ('PHO-0005681', '2018', 'Low Cut Connie', 'Brud Giles', '45% 53%'),
        ('PHO-0002165', '2015', 'Kamasi Washington', 'Todd Cooper', '17% 28%'), ('PHO-0000119', '2009', '', 'Tim LaBarge', '51% 48%')]),   # 2009: act name waits on Photo Catalog
    'lucky': ('music', [('PHO-0049181', '2026', 'Hogslop String Band', 'Jen Van Jaarsveld', '45% 24%'), ('PHO-0017881', '2023', 'Nick Shoulders', 'Brooke Hoyer', '45% 24%'),
        ('PHO-0007519', '2018', 'John Craigie', 'Little Green Eyes', '30% 60%'), ('PHO-0001870', '2015', 'Joan Shelley', 'Dylan VanWeelden', '48% 47%'),
        ('PHO-0000480', '2014', 'Della Mae', 'Bill Purcell', '35% 25%'), ('PHO-0000218', '2010', 'Fruit Bats', 'Tim LaBarge', '30% 81%')])}
EDJ = {'i': 'i/fs27/pho-0000720.webp', 'y': '2014', 'p': '70% 25%', 'who': 'EDJ', 'by': 'Matt Burlin'}   # Courtyard DJs: takes the place of K Marie's second frame
def f(p): return 'i/fs27/' + p.lower() + '.webp'
def apply(G):
    for k, (g, L) in SETS.items():
        mu = (G.get(k) or {}).get(g) or []
        if not mu: continue
        lead = [z for z in mu if z.get('lead')] or mu[:1]
        G[k][g] = [lead[0]] + [{'i': f(p), 'y': y, 'p': fo, 'who': who, 'by': by} for p, y, who, by, fo in L if os.path.exists(os.path.join(ROOT, f(p)))]
    dj = (G.get('courtyard') or {}).get('djs') or []
    if dj and os.path.exists(os.path.join(ROOT, EDJ['i'])): G['courtyard']['djs'] = [z for z in dj if z['i'] not in ('i/fs27/pho-0044545.webp', EDJ['i'])][:6] + [EDJ]
    return G
if __name__ == '__main__':
    if len(sys.argv) > 1:
        from PIL import Image
        for p in [r[0] for _, L in SETS.values() for r in L] + ['PHO-0000720']:
            s = os.path.join(sys.argv[1], p + '.jpg')
            if os.path.exists(s) and not os.path.exists(os.path.join(ROOT, f(p))): Image.open(s).convert('RGB').save(os.path.join(ROOT, f(p)), quality=82, method=4)
    J = os.path.join(H, 'place_gal17.json'); G = apply(json.load(open(J))); json.dump(G, open(J, 'w'), separators=(',', ':'))
    for k in SETS: print(k, [(z['y'], z.get('who')) for z in G[k]['music']])
