#!/usr/bin/env python3
"""Makes the built site from main and puts it on the gh-pages branch (Site Build, Dec 25 2026).

main holds what people write: page code (src/), pictures, data and tools.
gh-pages holds only what visitors load. This script is the only thing that writes to it.

  python3 tools/publish/release.py                  build, then make a local commit for gh-pages and say what would change on the live site
  python3 tools/publish/release.py --compare REF    also prove the result against the files that REF (an older, unsplit commit) published
  git push origin gh-pages-next:gh-pages            Site Build only, after Zale's yes in the Site Build chat

How it works: build index.html and pages/ from src/, choose the published files with tools/publish/build_site.py and
site_manifest.json, then write those files as one commit. Pictures are never downloaded or copied, so it runs in a light clone.
Stops when the working folder has changes that are not committed.
"""
import argparse, json, os, shutil, subprocess, sys, tempfile
from split_artists import split

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TEXT = ('.html', '.htm', '.js', '.mjs', '.json', '.css', '.svg', '.webmanifest', '.txt', '.xml')
SITE_FILES = '''#!/usr/bin/env bash
# This branch is the built site; nobody edits it by hand. Source: the main branch. Made by tools/publish/release.py there.
# Cloudflare and GitHub run this file: it puts every site file in _site/ and leaves this folder and .github out.
set -euo pipefail
cd "$(dirname "$0")/../.."
rm -rf _site; mkdir _site
find . -mindepth 1 -maxdepth 1 ! -name .git ! -name .github ! -name _site ! -name BUILT_FROM.txt -exec cp -al {} _site/ \\;
rm -rf _site/tools/publish; touch _site/.nojekyll
n=$(find _site -type f | wc -l); echo "site files: $n"
[ "$n" -gt 10000 ] || { echo "too few files, stopping"; exit 1; }
'''


# How long browsers may keep a file without asking again. Code is always asked for with its build number (?v=5842), so it may stay.
# Pictures can be replaced under the same name, so they are used at once and rechecked quietly after a day. Everything else (the page,
# data, lx/) is checked every time, as before.
HEADERS = ''.join('%s\n  Cache-Control: %s\n' % (p, c) for paths, c in (
    (('/pages/*', '/lx/lx.js', '/focus.js', '/fonts/*'), 'public, max-age=2592000, immutable'),
    (('/i/*', '/m/*', '/pf/*', '/pp/*', '/ss/*', '/reel/*', '/alum/*', '/amen/*', '/ic/*', '/ic2/*', '/ic3/*', '/nb-logos/*',
      '/tools/lineup_2027_r1/img/*', '/tools/lineup_2027_r1/previews/*'), 'public, max-age=86400, stale-while-revalidate=2592000'),
) for p in paths)


def git(*a, inp=None, env=None):
    r = subprocess.run(['git', *a], cwd=ROOT, input=inp, capture_output=True, env={**os.environ, **(env or {})})
    if r.returncode: sys.exit('git ' + ' '.join(a[:3]) + ': ' + r.stderr.decode()[:600])
    return r.stdout


def tree(ref):
    """path -> (mode, blob id) for every file of a commit"""
    out = {}
    for l in git('ls-tree', '-r', '-z', ref).decode().split('\0'):
        if l:
            meta, p = l.split('\t', 1); mode, _, sha = meta.split(); out[p] = (mode, sha)
    return out


def published(files):
    """The files visitors load, chosen by build_site.py on a stand-in copy: real text files, empty pictures."""
    tmp = tempfile.mkdtemp(prefix='pk_release_')
    try:
        text = [(s, p) for p, (_, s) in files.items() if p.endswith(TEXT) or p.startswith('tools/publish/')]
        for p in files:
            os.makedirs(os.path.dirname(os.path.join(tmp, p)), exist_ok=True); open(os.path.join(tmp, p), 'w').close()
        blob = git('cat-file', '--batch', inp=''.join(s + '\n' for s, _ in text).encode()); i = 0
        for s, p in text:
            j = blob.index(b'\n', i); n = int(blob[i:j].split()[2])
            open(os.path.join(tmp, p), 'wb').write(blob[j + 1:j + 1 + n]); i = j + 2 + n
        rep = os.path.join(tmp, '_report.json')
        # always this script's own rules, so an older commit is judged the same way
        for f in ('site_manifest.json',):
            dst = os.path.join(tmp, 'tools/publish', f); os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy(os.path.join(ROOT, 'tools/publish', f), dst)
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools/publish/build_site.py'), '--root', tmp, '--dry', '--report', rep])
        if r.returncode: sys.exit('build_site.py found a problem (above)')
        return [p for p in open(rep.replace('.json', '_published.txt')).read().split('\n') if p]
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--compare', default=''); ap.add_argument('--live', default='origin/gh-pages'); a = ap.parse_args()
    if git('status', '--porcelain', '--untracked-files=no').strip(): sys.exit('commit your changes first: only committed work is released')
    # the Farm map has its own build; it writes pages/places.* first, then site_src.py makes the rest
    subprocess.check_call([sys.executable, 'tools/places_r1/build.py'], cwd=ROOT, stdout=subprocess.DEVNULL)
    subprocess.check_call([sys.executable, 'tools/site_src.py', 'build'], cwd=ROOT, stdout=subprocess.DEVNULL)
    if git('status', '--porcelain', '--untracked-files=no').strip(): sys.exit('the build changed source files (git status shows them): commit those, then release again')
    subprocess.check_call([sys.executable, 'tools/site_src.py', 'check'], cwd=ROOT)
    for t in ('check_home_css.py', 'check_css_balance.py', 'ds_lint.py'):   # any of these failing stops the release
        if subprocess.call([sys.executable, 'tools/' + t], cwd=ROOT): sys.exit('stopped by tools/' + t)
    files = tree('HEAD')
    made = ['index.html'] + ['pages/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'pages'))) if f.endswith(('.js', '.css'))]
    for p in made: files[p] = ('100644', git('hash-object', '-w', '--', p).decode().strip())
    pub = published(files); site = {p: files[p] for p in pub}
    ver = json.loads(git('cat-file', 'blob', site['version.json'][1]))
    src = git('rev-parse', 'HEAD').decode().strip()
    if a.compare:
        old = tree(a.compare); was = {p: old[p] for p in published(old)}
        gone = sorted(set(was) - set(site)); new = sorted(set(site) - set(was)); diff = sorted(p for p in site if p in was and site[p][1] != was[p][1])
        print('compare with what %s published: %d files then, %d now; missing %d, added %d, different %d' % (a.compare, len(was), len(site), len(gone), len(new), len(diff)))
        for t, l in (('missing', gone), ('added', new), ('different', diff)):
            for p in l[:15]: print('  ', t, p)
    # one small file per artist, made here only (the letter files stay for phones still running an older build)
    small = split(lambda p: git('cat-file', 'blob', site[p][1]).decode(), pub)
    tmp = tempfile.mkdtemp(); names = sorted(small)
    for n, p in enumerate(names): open(os.path.join(tmp, str(n)), 'w', encoding='utf-8').write(small[p])
    ids = git('hash-object', '-w', '--no-filters', '--stdin-paths', inp='\n'.join(os.path.join(tmp, str(n)) for n in range(len(names))).encode()).decode().split()
    shutil.rmtree(tmp); site.update({p: ('100644', i) for p, i in zip(names, ids)})
    print('artist files:', len(names))
    extra = {'tools/publish/site_files.sh': SITE_FILES, '_headers': HEADERS, 'BUILT_FROM.txt': 'Built site, build %s. Do not edit here: the source is main, commit %s.\n' % (ver.get('build'), src),
             '.github/workflows/publish.yml': git('show', 'HEAD:.github/workflows/publish.yml').decode()}
    out = dict(site)
    for p, t in extra.items(): out[p] = ('100755' if p.endswith('.sh') else '100644', git('hash-object', '-w', '--stdin', inp=t.encode()).decode().strip())
    idx = os.path.join(tempfile.mkdtemp(), 'index'); env = {'GIT_INDEX_FILE': idx}
    git('update-index', '--add', '--index-info', inp=''.join('%s %s\t%s\n' % (m, s, p) for p, (m, s) in out.items()).encode(), env=env)
    t = git('write-tree', '--missing-ok', env=env).decode().strip()
    live = git('rev-parse', a.live).decode().strip()
    c = git('commit-tree', t, '-p', live, '-m', 'Build %s, made from main %s' % (ver.get('build'), src[:8])).decode().strip()
    # films that must never be published: ids in withheld.txt, and any film titled "do not release" (Zale, Dec 26: the Rosali 2025 rough cut)
    look = lambda *q: subprocess.run(['git', 'grep', '-l', '-i', '-F', *q], cwd=ROOT, capture_output=True, text=True).stdout.split()
    bad = look('-f', 'tools/publish/withheld.txt', c, '--', '*.json', '*.js', '*.html') + look('-e', 'do not release', c, '--', '*.json')
    if bad: sys.exit('NOT RELEASED: withheld films (tools/publish/withheld.txt, or titled do not release) are in ' + ', '.join(b.split(':', 1)[1] for b in bad[:8]))
    git('branch', '-f', 'gh-pages-next', c)
    print('gh-pages-next = %s: build %s from main %s, %d site files. Not pushed.' % (c[:8], ver.get('build'), src[:8], len(site)))


if __name__ == '__main__': main()
