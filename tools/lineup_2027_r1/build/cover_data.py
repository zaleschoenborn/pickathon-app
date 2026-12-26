"""Then, now and class for every act-year on a past-summer cover, read from Artist Classification's master at build time.

Zale, Dec 23 13:41: nothing here is typed or copied forward. The numbers come from the live class path, found through
its pointer file, and are joined on art_id + year. A name is only ever used to find the act's art_id for that year.

Reads (copies in build/masters/, refreshed from Dropbox _catalogs/master/ before a build; see README.md):
  masters/CLASS_PATH_CURRENT.txt    names the live class path file
  masters/CLASS_TABLE_CURRENT.txt   names the live class table (the act names of each year and their art_id)
  masters/ART_NAME_LOOKUP_v1.csv    Lineup's name-to-ART lookup, for a billing the class table spells another way
  stream/then_now_all_years_v*.csv  Artist Classification's own fallback ladder, used only where the class path is blank

Per act-year:
  then      size when we booked them: the class path's booking row, window_dec
  now       peak size: magnitude_dec (never the newest window)
  cls       the label for the cover: one word: "Discovery", "Legend", "Deep cut", or "" for Neither
  floor     True when 'then' is only a placing guess (no sized room held); a floor never earns the gold up mark
  basis     where each number came from

The build stops if a check fails (check() below).
"""
import csv, glob, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
MASTERS = os.path.join(HERE, 'masters')
FLOOR = 1.0   # Zale, Dec 23 01:20: an act with no room number sits at the bottom of the room ladder

# Zale's check acts (design_studio-1150): (year, art_id): (then, now, class word that must be in the label)
CHECK_ACTS = {
    ('2019', 'ART-001290'): (4.5, 10.0, 'Discovery'),   # Tyler Childers
    ('2019', 'ART-000878'): (5.7, 8.6, 'Legend'),           # Nathaniel Rateliff & The Night Sweats
}


def squeeze(name):
    """A name as a join key for finding its art_id: letters and digits only, lower case, no leading 'the'."""
    k = re.sub(r'[^a-z0-9]', '', (name or '').lower().replace('&', 'and'))
    return k[3:] if k.startswith('the') and len(k) > 5 else k


def pointer(name):
    """The live file a pointer names, as a path in masters/."""
    f = os.path.join(MASTERS, open(os.path.join(MASTERS, name), encoding='utf-8-sig').read().strip())
    if not os.path.exists(f): raise SystemExit('cover_data: %s names %s, which is not in build/masters/. Refresh the masters.' % (name, os.path.basename(f)))
    return f


def num(v):
    return float(v) if v not in ('', None) else None


def label(row):
    """One word per act-year, read from Artist Classification's own column cover_label in the class path (v13 on, Zale approved
    Dec 24 03:20; hand rulings such as X 2014, Nickel Creek 2014 and Nathaniel Rateliff 2019 = Legend are theirs, never typed here)."""
    if 'cover_label' not in row: raise SystemExit('cover_data: the class path has no cover_label column (needs v13 or later)')
    return (row.get('cover_label') or '').strip()


def load():
    """Returns (rows, art_of, source). rows is keyed (year, art_id); art_of is keyed (year, squeezed name)."""
    path_file, table_file = pointer('CLASS_PATH_CURRENT.txt'), pointer('CLASS_TABLE_CURRENT.txt')
    # name -> art_id for each lineup year, from the class table (merged-away rows skipped)
    art_of = {}
    for r in csv.DictReader(open(table_file, encoding='utf-8-sig')):
        art = (r.get('art_id') or '').split(';')[0].strip()
        if not art or 'merged into' in (r.get('status') or ''): continue
        art_of.setdefault((r['year'], squeeze(r['act'])), art)
    # Lineup's name lookup fills names the class table spells another way (exact, non-ambiguous names only);
    # these sit under year '' so a year's own spelling always wins.
    lookup = os.path.join(MASTERS, 'ART_NAME_LOOKUP_v1.csv')
    if os.path.exists(lookup):
        for r in csv.DictReader(open(lookup, encoding='utf-8-sig')):
            if not r.get('art_id') or (r.get('ambiguous') or '').strip(): continue
            art_of.setdefault(('', squeeze(r['name_as_written'])), r['art_id'].strip())
    rows = {}
    for r in csv.DictReader(open(path_file, encoding='utf-8-sig')):
        art = (r.get('art_id') or '').strip()
        if not art: continue
        d = rows.setdefault((r['year'], art), {'art_id': art, 'year': r['year'], 'act': r['act'], 'then': None, 'now': None, 'cls': '',
                                               'floor': False, 'then_basis': '', 'now_basis': ''})
        d['cls'] = label(r)
        if num(r.get('magnitude_dec')) is not None: d['now'], d['now_basis'] = num(r['magnitude_dec']), 'class path magnitude_dec'
        if r.get('point_kind') == 'booking' and num(r.get('window_dec')) is not None:
            d['then'], d['then_basis'] = num(r['window_dec']), 'class path booking window_dec'
    # where the class path is blank, Artist Classification's then-and-now extract fills in (newest version in stream/)
    extracts = sorted(glob.glob(os.path.join(HERE, 'stream', 'then_now_all_years_v*.csv')), key=lambda f: int(re.search(r'_v(\d+)\.csv$', f).group(1)))
    if extracts:
        for r in csv.DictReader(open(extracts[-1], encoding='utf-8-sig')):
            d = rows.get((r['year'], r['art_id'])) or rows.get((r['year'], MOVED.get((r['year'], r['art_id']))))
            if not d: continue
            if d['then'] is None and num(r['then_dec']) is not None:
                d['then'], d['then_basis'] = num(r['then_dec']), 'then-and-now extract: ' + r['then_basis']
                d['floor'] = 'floor' in r['then_basis']
            if d['now'] is None and num(r['now_dec']) is not None and 'floor' not in r['now_basis']:
                d['now'], d['now_basis'] = num(r['now_dec']), 'then-and-now extract: ' + r['now_basis']
    for d in rows.values():
        if d['then'] is None: d['then'], d['then_basis'], d['floor'] = FLOOR, 'floor (no sized room held)', True
    source = 'class path %s, class table %s%s' % (os.path.basename(path_file), os.path.basename(table_file),
                                                  (', fallback ' + os.path.basename(extracts[-1])) if extracts else '')
    check(rows)
    return rows, art_of, source


# act-years Lineup moved to an ART of their own (lineup-397): the value lives on under the new id
MOVED = {('2014', 'ART-000156'): 'ART-002055', ('2018', 'ART-000257'): 'ART-002054'}


def check(rows):
    """Stops the build on a wrong check act or a value that went blank since the last build."""
    for key, (then, now, word) in CHECK_ACTS.items():
        d = rows.get(key)
        if not d or d['then'] != then or d['now'] != now or (word and word != d['cls']):
            raise SystemExit('cover_data CHECK FAILED for %s %s: expected then %s, now %s, %s; read %s' % (key[0], key[1], then, now, word, d))
    last = os.path.join(HERE, 'ledger', 'cover_data_last.csv')
    if os.path.exists(last):
        for r in csv.DictReader(open(last, encoding='utf-8')):
            d = rows.get((r['year'], MOVED.get((r['year'], r['art_id']), r['art_id'])))
            if r['now'] and (not d or d['now'] is None):
                raise SystemExit('cover_data CHECK FAILED: %s %s (%s) had now %s last build and is blank now' % (r['year'], r['art_id'], r['act'], r['now']))
            if r['then'] and r['floor'] != 'yes' and (not d or d['floor']):
                raise SystemExit('cover_data CHECK FAILED: %s %s (%s) had then %s last build and has no value now' % (r['year'], r['art_id'], r['act'], r['then']))
    with open(last, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['year', 'art_id', 'act', 'then', 'now', 'cls', 'floor', 'then_basis', 'now_basis'])
        for (y, a), d in sorted(rows.items()):
            w.writerow([y, a, d['act'], d['then'], '' if d['now'] is None else d['now'], d['cls'], 'yes' if d['floor'] else '', d['then_basis'], d['now_basis']])


if __name__ == '__main__':
    rows, art_of, source = load()
    print('cover_data: %d act-years from %s; checks passed' % (len(rows), source))
    print('  then from the class path: %d, from the extract: %d, floor: %d; now blank: %d' % (
        sum(1 for d in rows.values() if d['then_basis'].startswith('class path')), sum(1 for d in rows.values() if d['then_basis'].startswith('then-and')),
        sum(1 for d in rows.values() if d['floor']), sum(1 for d in rows.values() if d['now'] is None)))
