#!/usr/bin/env python3
"""Sets the start time Video Catalog approved on every record of a film in data.json (Site Build, Dec 26 2026).

  python3 tools/set_film_starts.py start_times_by_id.csv        columns used: youtube_id, vimeo_id, start_seconds

A film sits in data.json two ways: as a record with an "id" (the start is its "t"), and as a plain link (the start is on the link,
&t=45s for YouTube, #t=45s for Vimeo). Changes only the text it must, so the file's layout stays. A start already there is replaced.
Safe to run again. Then run tools/data_runtime.py."""
import csv, json, re, sys

text = before = open('data.json', encoding='utf-8').read()
links = records = 0
for r in csv.DictReader(open(sys.argv[1], encoding='utf-8-sig')):
    sec, yt, vm = r['start_seconds'].strip(), r['youtube_id'].strip(), r['vimeo_id'].strip()
    if yt:
        text, n = re.subn(r'(youtube\.com/watch\?v=%s)(?:&t=\d+s?)?(?=")' % re.escape(yt), r'\g<1>&t=%ss' % sec, text)
        links += n
        rec = re.compile(r'\{"id":\s?"%s"[^{}]*\}' % re.escape(yt))
    else:
        text, n = re.subn(r'(vimeo\.com/%s(?:/\w+)?)(?:#t=\d+s?)?(?=")' % vm, r'\g<1>#t=%ss' % sec, text)
        links += n
        rec = re.compile(r'\{"id":\s?"vm%s"[^{}]*\}' % vm)

    def one(m):
        o = m.group(0)
        if re.search(r'"t":\s?\d+', o):
            return re.sub(r'"t":\s?\d+', '"t":' + sec, o)
        return o[:-1] + ',"t":' + sec + '}'

    text, n = rec.subn(one, text)
    records += n
json.loads(text)
if text != before:
    open('data.json', 'w', encoding='utf-8').write(text)
print('%d links and %d records hold their start; file %s' % (links, records, 'changed' if text != before else 'already right'))
