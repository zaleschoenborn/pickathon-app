#!/usr/bin/env python3
"""Pickathon static site build (Site Build, Dec 20 2026).

Publishes only what visitors load. Starts from the entry files, follows every file name that a
published page, script or data file mentions, and keeps declared folders whose file names are built
in code. Nothing is deleted from the repo; the report lists what was left out.

  python3 tools/publish/build_site.py [--root .] [--out _site] [--manifest tools/publish/site_manifest.json] [--report report.json]

Fails (exit 1) when: published files exceed the manifest limit, any symlink or node_modules is in the
set, or a published file names a file that is missing from the repo (listed, then exit 2 if --strict-missing).
"""
import argparse, collections, fnmatch, json, os, re, shutil, sys

TEXT = ('.html', '.htm', '.js', '.mjs', '.json', '.css', '.svg', '.webmanifest', '.txt', '.xml')
EXT = r'(?:jpe?g|webp|png|svg|gif|mp4|webm|html?|json|js|mjs|css|woff2?|ttf|webmanifest|txt|xml|ico|avif|mp3|vtt)'
TOKEN = re.compile(r'[A-Za-z0-9_@%+~./\-]+\.' + EXT, re.I)
LITERAL = re.compile(r'''["'`]([A-Za-z0-9_@%+~./\-]{2,120})["'`]''')


def walk(root, never_dirs):
    files = []
    for d, dirs, fs in os.walk(root):
        rel = os.path.relpath(d, root).replace(os.sep, '/')
        rel = '' if rel == '.' else rel
        dirs[:] = [x for x in dirs if (rel + '/' + x).lstrip('/') not in never_dirs and x != '.git']
        for f in fs:
            files.append((rel + '/' + f).lstrip('/'))
    return files


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default='.')
    ap.add_argument('--out', default='_site')
    ap.add_argument('--manifest', default='tools/publish/site_manifest.json')
    ap.add_argument('--report', default='')
    ap.add_argument('--dry', action='store_true', help='no copy, report only')
    ap.add_argument('--strict-missing', action='store_true')
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    m = json.load(open(os.path.join(root, a.manifest)))
    never_dirs = set(m['never_dirs']) | {a.out.strip('./')}
    never_glob = m['never_globs']
    allf = [p for p in walk(root, never_dirs) if not any(fnmatch.fnmatch(p, g) or fnmatch.fnmatch(p.rsplit('/', 1)[-1], g) for g in never_glob)]
    fileset = set(allf)
    by_base = collections.defaultdict(list)
    IMG = re.compile(r'\.(?:jpe?g|webp|png|avif|gif)$', re.I)
    for p in allf:
        b = p.rsplit('/', 1)[-1]
        by_base[b].append(p)
        if IMG.search(b):  # code often swaps .jpg for .webp (pages/places.js pf/ map): a picture name names its stem in any image format
            by_base['@img:' + IMG.sub('', b)].append(p)

    def under(p, d):
        return p == d or p.startswith(d + '/')

    # folders published whole (names built in code, owner declared)
    whole = [d for d in m['whole_dirs']]
    # folders kept by stem: a file stays when its stem or its number appears in a published text file
    stem_dirs = m.get('stem_dirs', {})
    # folders where only hash-named pictures that are named stay (the 2027 Lineup rule)
    hash_dirs = m.get('hash_dirs', [])

    keep = set(r for r in m['roots'] if r in fileset)
    keep |= {p for p in allf if any(under(p, d) for d in whole)}
    q = [p for p in keep if p.endswith(TEXT)]
    text_seen = set(q)
    words = set()

    def scan(p):
        s = open(os.path.join(root, p), encoding='utf-8', errors='ignore').read()
        bases = {x.rsplit('/', 1)[-1] for x in TOKEN.findall(s)}
        bases |= {'@img:' + IMG.sub('', b) for b in list(bases) if IMG.search(b)}
        if p.endswith(('.html', '.js', '.mjs', '.json')):
            words.update(re.findall(r'[A-Za-z0-9_\-]{4,60}', s))
        return bases

    named = set()
    while q:
        p = q.pop()
        for b in scan(p):
            for c in by_base.get(b, ()):
                if c in keep:
                    continue
                if c.startswith('tools/') and not any(under(c, d) for d in m['tools_allowed']):
                    continue
                named.add(c)
                keep.add(c)
                if c.endswith(TEXT) and c not in text_seen:
                    text_seen.add(c); q.append(c)
    # stem rule
    for d, mode in stem_dirs.items():
        for p in allf:
            if under(p, d) and p not in keep:
                stem = re.sub(r'\.[^.]+$', '', p.rsplit('/', 1)[-1])
                num = re.sub(r'^\D+', '', stem)
                if stem in words or (num and len(num) >= 5 and num in words):
                    keep.add(p)
    # whole_dirs text files may name more; one more pass over newly kept text
    q = [p for p in keep if p.endswith(TEXT) and p not in text_seen]
    while q:
        p = q.pop(); text_seen.add(p)
        for b in scan(p):
            for c in by_base.get(b, ()):
                if c not in keep and not (c.startswith('tools/') and not any(under(c, d) for d in m['tools_allowed'])):
                    keep.add(c)
                    if c.endswith(TEXT) and c not in text_seen:
                        q.append(c)
    # hash rule: 12-hex pictures in hash_dirs stay only when some published text names them
    hexre = re.compile(r'[0-9a-f]{12}\.(?:jpe?g|webp|png)')
    hexnames = set()
    for p in text_seen:
        if not any(under(p, d) for d in hash_dirs):
            hexnames.update(hexre.findall(open(os.path.join(root, p), encoding='utf-8', errors='ignore').read()))
    for d in hash_dirs:
        for p in allf:
            if under(p, d):
                f = p.rsplit('/', 1)[-1]
                if hexre.fullmatch(f):
                    if f in hexnames:
                        keep.add(p)
                else:
                    keep.add(p)

    # size variants: srcset builds name-s.ext from name.ext in code (index.html, Home "up-" cards; year posters).
    # A kept picture keeps its variants (manifest variant_suffixes).
    suf = m.get('variant_suffixes', [])
    if suf:
        vre = re.compile(r'^(.*?)(' + '|'.join(re.escape(x) for x in suf) + r')\.(jpe?g|webp|png|avif)$', re.I)
        stems = {IMG.sub('', p) for p in keep if IMG.search(p)}
        for p in allf:
            mm = vre.match(p)
            if mm and p not in keep and mm.group(1) in stems:
                keep.add(p)

    # twin rule: code swaps one folder for another at run time (index.html: i/ -> m/ on phones; tickets.js: i/xc -> m/xc)
    for twin, src in m.get('twin_dirs', {}).items():
        for p in allf:
            if under(p, twin) and p not in keep and (src + p[len(twin):]) in keep:
                keep.add(p)

    # checks
    problems = []
    syml = [p for p in keep if os.path.islink(os.path.join(root, p))]
    nm = [p for p in keep if 'node_modules' in p.split('/')]
    if syml: problems.append(('symlink in published set', syml[:10]))
    if nm: problems.append(('node_modules in published set', nm[:10]))
    if len(keep) > m['limit']: problems.append(('over file limit', [f'{len(keep)} > {m["limit"]}']))
    missing = collections.defaultdict(set)
    for p in text_seen:
        if p in keep and p.endswith(('.html', '.js', '.json')):
            for x in TOKEN.findall(open(os.path.join(root, p), encoding='utf-8', errors='ignore').read()):
                b = x.rsplit('/', 1)[-1]
                if b not in by_base and not x.startswith(('http', '//')) and '/' not in x[:2]:
                    missing[b].add(p)
    left = sorted(set(allf) - keep)
    byf = collections.Counter(); lf = collections.Counter()
    def fold(p):
        q_ = p.split('/')
        return '/'.join(q_[:2]) if len(q_) > 2 else (q_[0] if len(q_) > 1 else '(root)')
    for p in keep: byf[fold(p)] += 1
    for p in left: lf[fold(p)] += 1
    rep = {'published': len(keep), 'left_out': len(left), 'limit': m['limit'], 'problems': problems,
           'missing_names': {k: sorted(v)[:3] for k, v in list(missing.items())[:200]},
           'published_by_folder': byf.most_common(), 'left_out_by_folder': lf.most_common()}
    if a.report:
        json.dump(rep, open(a.report, 'w'), indent=1)
        open(a.report.replace('.json', '_left_out.txt'), 'w').write('\n'.join(left) + '\n')
        open(a.report.replace('.json', '_published.txt'), 'w').write('\n'.join(sorted(keep)) + '\n')
    print(f'published {len(keep)}, left out {len(left)}, limit {m["limit"]}')
    for t, v in problems: print('PROBLEM:', t, v)
    if not a.dry:
        out = os.path.join(root, a.out)
        shutil.rmtree(out, ignore_errors=True)
        for p in sorted(keep):
            dst = os.path.join(out, p); os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(os.path.join(root, p), dst)
        open(os.path.join(out, '.nojekyll'), 'w').close()
    if problems: sys.exit(1)
    if a.strict_missing and missing: sys.exit(2)


if __name__ == '__main__':
    main()
