"""Pack the artist pages and timelines into letter bundles (the last step of build_all.sh).

Why: the site may publish at most 19,800 files. One file per artist page (lx/a/<slug>.html, about 1,600) and one per
timeline (lx/tl/<ART>.json, about 690) used a tenth of that. Now they ship as one file per first letter.

Reads (written earlier in the same build):
  lx/a/<slug>.html      one artist page, or artist-year page (<slug>-y2007), from port.py and place27.py
  lx/tl/<ART>.json      one timeline per subject, from tl_feed.py

Writes (what the site loads, through src/blocks/lineup/0728-artist-bundles.js):
  lx/artists/<letter>.json     {slug: page html}; another spelling of the act ('thewarondrugs') holds the real slug as a string
  lx/timelines/<letter>.json   {slug: timeline}, joined to the page by art_id; other spellings point at it the same way
  lx/artist_hooks.json         {slug: the one-line hook under the artist's name}

Then the packed files move from lx/a and lx/tl to build/_work/ (kept for checks, never published or committed).
Pages named farm-* belong to the Farm chat; they and any other chat's file are left where they are.

Usage:  python3 pack_artists.py            pack, check, move the working files
        python3 pack_artists.py --check    only compare the bundles with the working files
"""
import glob, html, json, os, re, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
LX = os.path.join(REPO, 'lx')
WORK = os.path.join(HERE, '_work')
HOOK = re.compile(r'ap2f-hook">([^<]*)<')


def letter(key):
    """The bundle a key lives in: its first letter, or 0 for a digit. The loader uses the same rule."""
    c = key[:1].lower()
    return c if 'a' <= c <= 'z' else '0'


def nk(s):
    return re.sub(r'[^a-z0-9]', '', (s or '').lower())


def read_pages(folder):
    return {os.path.basename(f)[:-5]: open(f, encoding='utf-8').read()
            for f in sorted(glob.glob(os.path.join(folder, '*.html'))) if not os.path.basename(f).startswith('farm-')}


def page_names():
    """slug -> the act's name as the page shows it (lx/index.json, written by port.py)."""
    return json.load(open(os.path.join(LX, 'index.json'), encoding='utf-8'))['names']


def other_keys(name):
    """Every other way a screen may ask for this act: the raw squeezed name the bill rows carry (data-art), with and without The."""
    raw = re.sub(r'[^a-z0-9]', '', (name or '').lower())
    return {raw, raw[3:] if raw.startswith('the') else 'the' + raw} - {''}


def read_timelines(folder, pages):
    """slug -> timeline, joined to the act's page by art_id (a name is only used to find the art_id, as in cover_data.py).
    A timeline whose act has no page keeps its ART id as the key."""
    import cover_data
    _, art_of, _ = cover_data.load()
    names = page_names()
    slugs_of = {}   # art_id -> the page slugs of that act
    for slug, name in names.items():
        if re.search(r'-y\d{4}$', slug): continue
        k = cover_data.squeeze(name)
        art = art_of.get(('', k)) or next((a for (y, kk), a in art_of.items() if kk == k), None)
        if art: slugs_of.setdefault(art, []).append(slug)
    out = {}
    for f in sorted(glob.glob(os.path.join(folder, 'ART-*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        mine = ([d['slug']] if d.get('slug') in pages else []) + [x for x in slugs_of.get(d['art_id'], []) if x != d.get('slug')]
        key = mine[0] if mine else d['art_id']
        out[key] = d
        for other in mine[1:]:
            if other not in out: out[other] = key   # a second page of the same act points at the first
    return out


def add_aliases(items, names):
    """A bill row asks by its own squeezed name ('thewarondrugs', 'themaras'); point each such spelling at the real key."""
    for slug, name in names.items():
        if slug not in items: continue
        real = items[slug] if isinstance(items[slug], str) and not items[slug].startswith('<') else slug   # never point at a pointer
        for k in other_keys(name):
            if k not in items: items[k] = real
    return items


def write_bundles(folder, items):
    if os.path.isdir(folder): shutil.rmtree(folder)
    os.makedirs(folder)
    by = {}
    for key, val in items.items(): by.setdefault(letter(key), {})[key] = val
    for L, part in sorted(by.items()):
        json.dump(part, open(os.path.join(folder, L + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    return len(by)


def read_bundles(folder):
    out = {}
    for f in glob.glob(os.path.join(folder, '*.json')):
        part = json.load(open(f, encoding='utf-8'))
        for key in part:
            if letter(key) + '.json' != os.path.basename(f): sys.exit('%s is in the wrong bundle (%s)' % (key, f))
        out.update(part)
    return out


def check(pages, timelines):
    """Every working page and timeline must come back out of the bundles unchanged."""
    pointer = lambda v: isinstance(v, str) and not v.startswith('<')   # a short string names another key; a page starts with a tag
    whole = lambda b: {k: v for k, v in b.items() if not pointer(v)}
    if whole(read_bundles(os.path.join(LX, 'artists'))) != pages: sys.exit('artist bundles do not match the pages')
    if whole(read_bundles(os.path.join(LX, 'timelines'))) != whole(timelines): sys.exit('timeline bundles do not match the timelines')
    for name in ('artists', 'timelines'):
        b = read_bundles(os.path.join(LX, name))
        lost = [k for k, v in b.items() if pointer(v) and (v not in b or pointer(b[v]))]
        if lost: sys.exit('%s: a pointer points at another pointer or nothing: %s' % (name, lost[:5]))
    print('check passed: %d pages and %d timelines read back unchanged' % (len(pages), len(timelines)))


def main():
    only_check = '--check' in sys.argv
    src_a, src_tl = os.path.join(LX, 'a'), os.path.join(LX, 'tl')
    if only_check or not os.path.isdir(src_a): src_a, src_tl = os.path.join(WORK, 'a'), os.path.join(WORK, 'tl')
    pages = read_pages(src_a)
    timelines = read_timelines(src_tl, pages)
    if not pages or not timelines: sys.exit('no pages or timelines to pack in ' + src_a)
    if only_check: return check(pages, timelines)

    names = page_names()
    n_a = write_bundles(os.path.join(LX, 'artists'), add_aliases(dict(pages), names))
    n_t = write_bundles(os.path.join(LX, 'timelines'), add_aliases(dict(timelines), names))
    hooks = {}
    for slug, page in pages.items():
        m = HOOK.search(page)
        if m and m.group(1).strip(): hooks[slug] = html.unescape(m.group(1)).strip()
    json.dump(hooks, open(os.path.join(LX, 'artist_hooks.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    check(pages, timelines)

    # the packed working files leave the published folder; anything else there (the Farm's farm-* pages, another chat's files) stays
    for name, src, mine in (('a', src_a, lambda f: f.endswith('.html') and not f.startswith('farm-')), ('tl', src_tl, lambda f: f.startswith('ART-'))):
        if src.startswith(WORK): continue
        dst = os.path.join(WORK, name)
        if os.path.isdir(dst): shutil.rmtree(dst)
        os.makedirs(dst)
        for f in os.listdir(src):
            if mine(f): shutil.move(os.path.join(src, f), os.path.join(dst, f))
        if not os.listdir(src): os.rmdir(src)
    print('packed %d pages into %d files, %d timelines into %d files, %d hooks' % (len(pages), n_a, len(timelines), n_t, len(hooks)))


if __name__ == '__main__':
    main()
