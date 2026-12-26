"""Dated future rows that are not yet confirmed (printable=no / checked=no), from the AC returns export -> ledger/upcoming.csv.
They ride in the shelf feed as printable=false so the card knows them but never prints them until a second source confirms.
Usage: python3 upcoming.py <Returns_export_from_store.csv>"""
import csv, os, re, sys, datetime
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ledger', 'upcoming.csv')
today = datetime.date.today().isoformat(); seen = {}
for r in csv.DictReader(open(SRC, encoding='utf-8')):
    d = (r.get('item_date') or '').strip()
    if not r.get('art_id') or not re.match(r'^\d{4}-\d{2}-\d{2}$', d) or d <= today or r.get('printable') == 'yes': continue
    if r.get('kind') != 'return: after' or r.get('layer') != 'returns': continue
    seen.setdefault((r['art_id'], r['fact_id']), {'art_id': r['art_id'], 'date': d, 'text': (r.get('print_text') or r.get('text') or '').strip(),
        'fact_id': r['fact_id'], 'url': r.get('url', ''), 'checked': 'no', 'printable': 'no'})
rows = sorted(seen.values(), key=lambda x: (x['art_id'], x['date']))
with open(OUT, 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, list(rows[0].keys())); w.writeheader(); w.writerows(rows)
print('upcoming unconfirmed:', len(rows), 'rows,', len({r['art_id'] for r in rows}), 'acts')
