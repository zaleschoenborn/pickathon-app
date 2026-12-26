"""Copy's withdrawn lines (Zale's rulings): a subject whose Copy and research text must not be shown.

masters/copy_withdrawn_lines.csv is a copy of work/copy_review/withdrawn_lines_*.csv (art_id, subject). Example, Dec 24: ART-001051,
the local Seamus Eagan of 1999 and 2000, whose rows had been filled with the Solas founder Seamus Egan's facts.
install() makes every csv.DictReader in the build skip a row about a withdrawn subject (by art_id, or by the act's name when the
row has no art_id) in any text source. Files that say who played, what was filmed or photographed are never filtered, so the act
stays on its lineups with no words. The raw files are not changed."""
import csv, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
KEEP = re.compile(r'class_table|Class_path|ART_NAME|lineup|roster|video|vimeo|yt_|photo|tile|picks|status|poster|style_picker|place|hash|withdrawn', re.I)
_norm = lambda s: re.sub(r'[^a-z0-9]', '', str(s or '').lower())
ARTS, NAMES = set(), set()
_f = os.path.join(HERE, 'masters', 'copy_withdrawn_lines.csv')
if os.path.exists(_f):
    for r in csv.DictReader(open(_f, encoding='utf-8-sig')):
        if r.get('art_id'): ARTS.add(r['art_id'].strip())
        if r.get('subject'): NAMES.add(_norm(r['subject']))
if 'ART-001051' in ARTS: NAMES.add('seamusegan')   # the spelling the wrong facts were filed under
_DR = csv.DictReader; SKIPPED = {}
def _reader(f, *a, **k):
    name = os.path.basename(getattr(f, 'name', '') or '')
    if KEEP.search(name) or not (ARTS or NAMES):
        for r in _DR(f, *a, **k): yield r
        return
    for r in _DR(f, *a, **k):
        if (r.get('art_id') or '').strip() in ARTS or any(_norm(r.get(c)) in NAMES for c in ('act', 'name', 'subject', 'artist', 'subject_name', 'band') if r.get(c)):
            SKIPPED[name] = SKIPPED.get(name, 0) + 1; continue
        yield r
def install():
    csv.DictReader = _reader
def report():
    if SKIPPED: print('withdrawn subjects: rows skipped', dict(sorted(SKIPPED.items())))
