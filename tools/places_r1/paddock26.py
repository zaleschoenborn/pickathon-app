"""Dec 24 (Zale's nine USE picks for the Paddock 2026 build, photo_catalog work/photo_catalog/farm_sets_dec17/paddock2026_build_picks_dec24_draft1.csv,
asked in design_farm-445). Writes i/fs27/<pho>.webp from Photo Catalog's web copies when given their folder, and puts the picks into the Paddock's
place gallery: Art 2026 leads with the build itself, Music carries four of the 2026 sets among the earlier summers (no two frames of one set).
Run alone to patch place_gal17.json in place (safe to run twice); make_fs27.py calls apply() before it writes the file."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(H))
PICKS = {  # pho: (who, credit, focus)
    'PHO-0042638': ('', 'Charles Gullung', '54% 48%'), 'PHO-0047378': ('Marcos Valle', 'Rob Kerr', '62% 45%'), 'PHO-0046582': ('Thee Sinseers', 'Miri Stebivka', '51% 55%'),
    'PHO-0044383': ('Built to Spill', 'Jason Redmond', '55% 60%'), 'PHO-0045681': ('Mexican Institute of Sound', 'Liz Devine', '84% 45%')}
# Zale, Dec 25 08:30: Marcos Valle 2026 leads Paddock Music (the place page and the Paddock's turn in the Music guide). The red-lit Thee Sacred Souls 2022 frame led before; it is last now.
MUSIC = ['PHO-0047378', 'pho-0033871', 'PHO-0046582', 'pho-0024449', 'PHO-0044383', 'PHO-0045681', 'pho-0016549']
def f(p): return 'i/fs27/' + p.lower() + '.webp'
def row(p): w, by, fo = PICKS[p]; return {'i': f(p), 'y': '2026', 'p': fo, 'who': w, 'by': by}
def apply(G):
    pd = G.get('paddock') or {}; mu = pd.get('music') or []; art = pd.get('art') or []
    if mu:
        old = {os.path.basename(z['i']).replace('.webp', ''): z for z in mu}; out = []
        for p in MUSIC:
            z = row(p) if p in PICKS else old.get(p)
            if z: z = dict(z); z.pop('lead', None); out.append(z)
        out[0]['lead'] = 1; pd['music'] = out
    if art:
        rest = [z for z in art if z.get('y') != '2026' and z['i'] != f('PHO-0042638')]
        for z in rest: z.pop('lead', None)
        pd['art'] = [dict(row('PHO-0042638'), lead=1)] + rest
    return G
if __name__ == '__main__':
    if len(sys.argv) > 1:
        from PIL import Image
        for p in PICKS: Image.open(os.path.join(sys.argv[1], p + '.jpg')).convert('RGB').save(os.path.join(ROOT, f(p)), quality=82, method=4)
    J = os.path.join(H, 'place_gal17.json'); G = apply(json.load(open(J))); json.dump(G, open(J, 'w'), separators=(',', ':'))
    print('paddock music', [(os.path.basename(z['i']), z['y']) for z in G['paddock']['music']], 'art', [(os.path.basename(z['i']), z['y']) for z in G['paddock']['art']])
