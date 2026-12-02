# Dec 2 (Zale): the Video Ledger decides what is usable (do_not_use, approved); the build reads its find index and never second-guesses length.
# Input: ledger/video_find_index.csv (copy of _catalogs/work/video_catalog/video_find_index.csv, export of the Video Ledger).
import csv, json, re, unicodedata, sys, os
H = os.path.dirname(os.path.abspath(__file__))
R = list(csv.DictReader(open(H + '/video_find_index.csv', encoding='utf-8-sig')))
KEEP = {'song', 'content', 'spoken', 'narrative', 'song (no song name)', 'song (clip, no song name)', 'clip (no song name)'}
out = []
for r in R:
    if r['do_not_use'] == 'Yes' or r['approved'] == 'no': continue
    if r['video_kind'] not in KEEP or r['platform_privacy'] not in ('public', 'unlisted'): continue
    if not r['year'].isdigit() or not r['subject_name'] or not r['video_url']: continue
    nm = r['subject_name']
    slug = re.sub('-+', '-', re.sub('[^a-z0-9]+', '-', unicodedata.normalize('NFD', nm.lower()).encode('ascii', 'ignore').decode())).strip('-')
    kind = 'song' if r['video_kind'].startswith('song') else r['video_kind']
    title = r['song'] or r['video_title']
    tail = ' | '.join(x for x in [r['platform_privacy'], r['series_name'] or r['place_as_named'], r['series_name'] and 'Series', title] if x)
    out.append({'y': int(r['year']), 'artist': nm, 'kind': kind, 'title': title, 'url': r['video_url'], 'vis': r['platform_privacy'], 'tail': tail,
                'act_id': slug, 'act': nm, 'art_id': r['art_id'], 'vid': r['vid'], 'series': r['series_name']})
json.dump(out, open(H + '/../ledger_clips.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out), 'usable clips;', sum(1 for o in out if o['series'] in ('Spoken', 'Laugh', 'Imagine')), 'Spoken/Laugh/Imagine')
