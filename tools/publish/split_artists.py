#!/usr/bin/env python3
"""Cuts the artist letter files into one small file per artist (Site Build, Dec 25 2026: one tap is about 5 KB, not a whole letter).

In:  lx/artists/<letter>.json (slug -> page html) and lx/timelines/<letter>.json (slug -> timeline). A short value is another slug.
Out: lx/artist/<slug>.json = {"p": page, "t": timeline}, only the parts that exist.
Used by tools/publish/release.py; nothing it makes is committed to main. The reader is src/blocks/lineup/0728-artist-bundles.js,
which looks names up in lower case, so keys with capitals (ART-000123) can never be asked for and are left out."""
import json, re


def split(read, paths):
    """read(path) -> text of a published file; paths: every published path. Returns {new path: text}."""
    out = {}
    for d, k in (('lx/artists/', 'p'), ('lx/timelines/', 't')):
        for p in paths:
            if p.startswith(d) and p.endswith('.json'):
                for slug, v in json.loads(read(p)).items():
                    if re.fullmatch(r'[a-z0-9_-]+', slug) and v: out.setdefault(slug, {})[k] = v
    return {'lx/artist/%s.json' % s: json.dumps(v, ensure_ascii=False, separators=(',', ':')) for s, v in out.items()}
