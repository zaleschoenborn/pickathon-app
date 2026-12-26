"""Dec 13 (Zale): the desktop liner card carries each act's own links (Spotify, Instagram, Facebook, website ...).
Source: Artist Classification's Social_links_master_draft_v1.csv (one row per art_id + platform + url; 'as published by Pickathon;
unchecked') and the ART name lookup (every spelling of an act), copied into stream/. Writes lx/social.json: {folded name: [[platform, url], ...]}.
Folded name = lower case letters and digits only, accents dropped (the same fold lx/index.json uses). Rerun when either source changes."""
import csv, json, os, re, unicodedata
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
def fold(x):
    x = x.replace('ı', 'i').replace('ø', 'o').replace('Ø', 'O').replace('ł', 'l')
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', x).encode('ascii', 'ignore').decode().lower())
ORDER = ['spotify', 'instagram', 'website', 'bandcamp', 'youtube_channel', 'facebook', 'tiktok', 'soundcloud', 'mixcloud', 'x_twitter']
links = defaultdict(dict)
# Sites taken over by gambling, dating or download spam (Artist Classification -576, Dec 25 2026; list: work/artist_classification/dec25_day/hijacked_sites.csv).
# Any row on one of these addresses, or marked HIJACKED in the master, never reaches the site.
HIJACKED = ('fromfieldtofeast.com', 'guildercafe.com', 'starvationalley.com', 'stumptownimprov.com', 'nicosicecream.com', 'picconescorner.com', 'dehlialow.com', 'jessicaleamayfield.com', 'zephaniahohora.com')
def bad(r): return (r.get('status') or '').strip().upper().startswith('HIJACKED') or any('//' + h in (r['url'] or '').lower().replace('//www.', '//') for h in HIJACKED)
for r in csv.DictReader(open(HERE + 'stream/social_links_master_draft_v1.csv', encoding='utf-8-sig')):
    if bad(r): links[r['art_id']][r['platform']] = ''; continue   # nothing takes its place: the next address in a chef's bio is someone else's
    p, u = r['platform'], r['url'].strip()
    if p in ORDER and u.startswith('http') and p not in links[r['art_id']]: links[r['art_id']][p] = u
names = defaultdict(set)
for r in csv.DictReader(open(HERE + 'stream/ART_NAME_LOOKUP_v1.csv', encoding='utf-8-sig')):
    a = r.get('art_id') or ''
    if (r.get('ambiguous') or '').strip(): continue   # a spelling shared by two acts never carries links
    for k in ('name_as_written', 'key'):
        if r.get(k): names[a].add(fold(r[k]))
for r in csv.DictReader(open(HERE + 'stream/social_links_master_draft_v1.csv', encoding='utf-8-sig')): names[r['art_id']].add(fold(r['raw_name']))
out = {}
for a, d in links.items():
    v = [[p, d[p]] for p in ORDER if d.get(p)][:5]
    for n in names[a]:
        if n: out[n] = v
json.dump(out, open(HERE + '../../../lx/social.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('social.json:', len(links), 'acts,', len(out), 'name keys')
