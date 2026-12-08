"""Dec 7 (Zale 13:02-14:47): the Mission and Sustainability guides, prototype data.
Inputs (copies in tools/places_r1/copy_in/, from Dropbox _catalogs/work/...):
  festival_history/listings_for_lineup_dec7/mission_guide_2026_draft1.csv   (Lineup's 23 Mission listings, 2026)
  design_neighborhoods/mission_causes_dec07_draft1.csv                      (cause tag per partner, checked at the source)
  festival_history/listings_for_lineup_dec7/sustainability_listing_requests_draft1.csv (practices by year)
  festival_history/listings_for_lineup_dec7/sustainability_partner_attachments_draft1.csv
Out: tools/places_r1/ms_guides.json. Lines marked src 'stand-in' wait for Copy Review (design_neighborhoods-197/-198)."""
import csv, json, os, collections
D = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(D, 'copy_in')
rd = lambda f: list(csv.DictReader(open(os.path.join(C, f), encoding='utf-8-sig')))

cause = {r['partner_as_found']: r for r in rd('mission_causes_dec07_draft1.csv')}
rows = []
for r in rd('mission_guide_2026_draft1.csv'):
    if not r['app_id'] or not r['partner']: continue
    c = cause.get(r['partner'])
    if not c: raise SystemExit('no cause for ' + r['partner'])
    how = 'Workforce training' if c['how_it_helped_2026'].startswith('Workforce') else 'Second life'
    st = {'Delivered': 'Done', 'In progress': 'In progress', 'Planned': 'Planned'}.get(r['guide_status'], r['guide_status'])
    place = r['neighborhood'].replace('The Refuge', 'Refuge')
    nm = c['partner_correct_name'].split(' (')[0]
    rows.append({'l': 'Mission', 'n': nm, 'k': c['cause_tag'], 'app': r['app_id'], 'art': r['art_id'], 'h': place,
                 'tg': how, 'stt': st, 'm': c['mission_plain'], 'd': r['guide_line'], 'src': c['source_url']})

R = rd('sustainability_listing_requests_draft1.csv')
first = collections.defaultdict(lambda: 9999)
for r in R: first[r['subject_as_found']] = min(first[r['subject_as_found']], int(r['year']))
P = collections.defaultdict(list)
for p in rd('sustainability_partner_attachments_draft1.csv'):
    if p['year'] >= '2023' and p['partner_as_found'] not in P[p['practice']]: P[p['practice']].append(p['partner_as_found'])
# the six tags (Zale Dec 7 13:20-13:25); lines are stand-ins for Copy Review, proofs wait on Festival History (-198)
S = [  # tag, name as found, visitor name, where, stand-in line, proof
    ('Shade & sun', 'Nature-first design', 'Shade by day, open sky by night', 'Woods|Grove|Cherry Hill|Paddock',
     'The bigger stages wait for the shade: Cherry Hill opens at 5 PM, once it is shaded, and the Paddock starts at 6 PM and goes late.', ''),
    ('Cups & dishes', 'Reusable cups', 'Steel cups at every bar', '@Drinks',
     'Buy a steel cup once and use it all weekend, then take it home.', 'Billboard 2014'),
    ('Cups & dishes', 'Reusable dishes and utensils', 'Real plates and forks', '@Food',
     'Every food vendor serves on washable plates with metal forks; volunteers wash them on site.', ''),
    ('Water', 'Free water, no plastic bottles', 'Free water, no bottles', '',
     'Refill stations across the farm. Bring a bottle or buy one here.', ''),
    ('Waste', 'Plastic-free festival', 'Single-use plastic, gone', '',
     'The goal every year since 2010: no throwaway plastic on the farm.', 'Outside, 2024: #3 Best Climate Forward Festivals'),
    ('Waste', 'Composting and recycling', 'Compost and recycling', '',
     'Food scraps go to compost; cans and bottles are sorted and redeemed.', 'Recycler of the Year, 2013'),
    ('Waste', 'Zero-waste builds', 'Builds that live on', '',
     'The neighborhoods are built from reclaimed wood and go on to new homes after the festival.', ''),
    ('Power', 'Solar power', 'Solar on the Galaxy Barn', 'Galaxy Barn',
     'A solar array on the Galaxy Barn roof.', ''),
    ('Power', 'Clean fuel and power', 'Cleaner power', '',
     'Cleaner fuel for the stages, including a hydrogen fuel cell trial.', ''),
    ('Getting there', 'Shuttle instead of cars', 'Shuttle from the city', '',
     'Leave the car: the shuttle runs from Portland all weekend.', ''),
    ('Getting there', 'Bikes', 'Bike to the farm', '',
     'Ride out with the group bike ride and park your bike on site.', ''),
]
for i, (tg, found, nm, h, d, proof) in enumerate(S):
    yr = first.get(found, 9999)
    rows.append({'l': 'Sustainability', 'n': nm, 'k': tg, 'app': 'MOCK-SUS-%02d' % (i + 1), 'h': h,
                 'since': yr if yr < 9999 else '', 'proof': proof, 'pt': P.get(found, []), 'd': d, 'src': 'stand-in'})

out = {
    'lines': {  # stand-ins for Copy Review (-197, -198)
        'Mission': {'d': 'Every build goes somewhere next.', 'hook': 'After the festival, the neighborhoods come apart and go to work: skateparks, classrooms, greenhouses and gardens across Portland.'},
        'Sustainability': {'d': 'How a farm full of people stays light on the land.', 'hook': 'Shade by day, steel cups at every bar, free water, no throwaway plastic. Some of it since 2006.'},
    },
    'order': {'Mission': ['Youth', 'Housing', 'Trades', 'Land & water', 'Public art'],
              'Sustainability': ['Shade & sun', 'Cups & dishes', 'Water', 'Waste', 'Power', 'Getting there']},
    'rows': rows,
}
json.dump(out, open(os.path.join(D, 'ms_guides.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(rows), 'rows;', collections.Counter((r['l'], r['k']) for r in rows))
