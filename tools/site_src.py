#!/usr/bin/env python3
"""Pickathon site source and build (Site Build, Dec 6 2026; Zale: "full split").

The site you edit lives in src/. index.html is MADE by this script and is what visitors download. Never edit index.html by hand:
the next build overwrites it, and `check` refuses to stamp a build when index.html no longer matches src/.

  src/shell.html          the page: markup, templates and one tag per code or style block, in load order.
                          A block's tag keeps its attributes; its body is a marker:  <style id="pk-tk2-css">/*@src blocks/0412-pk-tk2-css.css*/</style>
  src/blocks/<folder>/NNNN-<name>.js|.css|.json   one file per block, in folders by job (start, app, home, farm, touchups, styles,
                          pages/<group>; see src/blocks/INDEX.md). Everything names a block by file name only; tools/blocks.py finds it.
                          NNNN was the load order when the files were first split; the shell decides the real order.
  src/pages.json          which blocks load only when their page opens (see "Pages" below)

Commands (run from the repo root):
  python3 tools/site_src.py extract [--from FILE]   split FILE (default index.html) into src/. Use it once, or to bring a branch that still edits
                                                    index.html onto the new layout: extract its index.html, then `git diff src/` shows the change
                                                    in the right block file.
  python3 tools/site_src.py build [--no-min]        make index.html (+ pages/<group>.js|.css) from src/. Minified unless --no-min.
  python3 tools/site_src.py check                   exit 1 if index.html is not what src/ builds (someone edited index.html by hand).
  python3 tools/site_src.py roundtrip               extract + build --no-min + byte compare (proves nothing is lost).
  python3 tools/site_src.py test                    before a push: check, then every flow and every page against the live site, then the
                                                    first-visit speed on a slow phone. Prints TEST PASSED or FAILED.
  python3 tools/site_src.py docs                    rewrite src/blocks/INDEX.md (build does this too).
  python3 tools/site_src.py absorb                  after an older tool (tools/*/build.py, splice.py) wrote a block into index.html:
                                                    copy each changed block back into src/blocks, then build.
stamp_build.py runs `build` first, so the normal deploy step is unchanged:  python3 tools/stamp_build.py NNNN

Pages: src/pages.json maps a group name to {"routes": [...route names...], "blocks": [...block file names...]}. Those blocks leave index.html
and are written to pages/<group>.js and pages/<group>.css; the core loader (src/blocks/*-pk-pages-loader.js) fetches them the first time one of
the routes opens and re-renders. Add a block to a group only after checking nothing outside the group calls it (see tools/site_src_deps.py).
"""
import hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src'); BLK = os.path.join(SRC, 'blocks'); SHELL = os.path.join(SRC, 'shell.html')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import blocks as BLOCKS   # src/blocks is in folders: BLOCKS.path(name)
PAGES_JSON = os.path.join(SRC, 'pages.json'); IDX = os.path.join(ROOT, 'index.html'); STAMP = os.path.join(SRC, '.built')
BLOCK_RE = re.compile(r'<(script|style)(\s[^>]*)?>(.*?)</\1>', re.S | re.I)
MARK_RE = re.compile(r'/\*@src (blocks/[^*]+?)\*/')
ESBUILD = os.environ.get('PK_ESBUILD', '/tmp/node_modules/esbuild')
ESBUILD_VERSION = '0.25.12'   # pinned: other versions minify differently (e.g. '@media (' vs '@media('), so every page would look changed


def _esbuild_ok():
    try: v = json.load(open(os.path.join(ESBUILD, 'package.json')))['version']
    except Exception: v = None
    if v != ESBUILD_VERSION:
        sys.exit('esbuild %s needed at %s (found %s). Install: npm install esbuild@%s --prefix %s'
                 % (ESBUILD_VERSION, ESBUILD, v or 'none', ESBUILD_VERSION, os.path.dirname(os.path.dirname(ESBUILD))))


def rd(p): return open(p, encoding='utf-8', newline='').read()
def wr(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8', newline='') as f: f.write(s)


def slug(attrs, body, n):
    m = re.search(r'\bid="([^"]+)"', attrs or '')
    if m: name = m.group(1)
    else:
        name = ''
        c = re.match(r'\s*/\*+\s*(pk-[\w-]{2,30}|[a-z]{2,4}-[\w-]{2,24})\b', body)      # "/*pk-acct: ..." -> pk-acct
        if c: name = c.group(1)
        else:
            c = re.match(r'\s*/\*+\s*(.{3,160}?)(\*/|[.:(]|$)', body, re.S)            # "/* Map warm-up (Nov 15, speed)..." -> map-warm-up
            if c:
                w = re.findall(r'[A-Za-z][A-Za-z0-9]+', c.group(1))
                w = [x for x in w if not re.match(r'^(Nov|Dec|Oct|Zale|the|a|an|and|of|on|for|to|in|is|it)$', x)][:4]
                name = '-'.join(w).lower()
        if not name:
            g = re.search(r'window\.(\w{3,30})\s*=(?!=)', body) or re.search(r'\bid=\\?["\']([\w-]{3,30})', body) or re.search(r'(#[\w-]{3,24}|\.[a-z][\w-]{2,24})\s*[{,]', body)
            name = (('w-' if g and g.re.pattern.startswith('window') else '') + g.group(1).lstrip('#.')) if g else 'block'
    return '%04d-%s' % (n, re.sub(r'[^A-Za-z0-9_-]+', '-', name).strip('-')[:40] or 'block')


def ext(tag, attrs):
    if tag.lower() == 'style': return '.css'
    t = re.search(r'\btype="([^"]+)"', attrs or '')
    if t and 'json' in t.group(1): return '.json'
    if t and t.group(1) not in ('text/javascript', 'module'): return '.txt'
    return '.js'


def extract(src_file=IDX):
    s = rd(src_file)
    if os.path.isdir(BLK):
        for f in BLOCKS.index().values(): os.remove(f)
    out, pos, n = [], 0, 0
    for m in BLOCK_RE.finditer(s):
        tag, attrs, body = m.group(1), m.group(2) or '', m.group(3)
        if tag.lower() == 'script' and re.search(r'\bsrc=', attrs): continue
        if not body.strip(): continue
        n += 1
        name = slug(attrs, body, n * 10) + ext(tag, attrs)
        wr(os.path.join(BLK, name), body)
        out.append(s[pos:m.start(3)]); out.append('/*@src blocks/%s*/' % name); pos = m.end(3)
    out.append(s[pos:])
    wr(SHELL, ''.join(out))
    if not os.path.exists(PAGES_JSON): wr(PAGES_JSON, '{}\n')
    print('extracted %d blocks from %s into src/' % (n, os.path.relpath(src_file, ROOT)))


def _top_split(t, sep=','):
    out, depth, cur = [], 0, ''
    for ch in t:
        if ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        if ch == sep and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur); return [x.strip() for x in out if x.strip()]


def _scoped(selector_list, scope):
    """True only when EVERY selector in the list can match nothing unless a scope element exists: a scope token (.tk2, #tk7, or a prefix
    ending in '-' such as .t7-) must appear outside :not()/:is()/:where() parentheses. Anything unsure stays in index.html."""
    for sel in _top_split(selector_list):
        bare = sel
        for _ in range(6): bare = re.sub(r'\([^()]*\)', '', bare)
        toks = re.findall(r'[#.][A-Za-z_][\w-]*', bare)
        if not any(t in scope or any(p.endswith('-') and t.startswith(p) for p in scope) for t in toks): return False
    return True


def split_css(code, scope):
    """-> (css that stays in index.html, css that moves to the page file). Rule by rule; @media/@supports are split inside;
    @keyframes, @font-face and anything unusual stay in index.html."""
    import tinycss2
    keep, move = [], []
    rules = tinycss2.parse_stylesheet(code, skip_whitespace=False, skip_comments=True)
    if any(r.type == 'error' for r in rules): return code, ''         # can't read it fully: everything stays in index.html
    for r in rules:
        if r.type == 'qualified-rule':
            (move if _scoped(tinycss2.serialize(r.prelude), scope) else keep).append(r.serialize())
        elif r.type == 'at-rule' and r.lower_at_keyword in ('media', 'supports') and r.content is not None:
            k, m = split_css(tinycss2.serialize(r.content), scope)
            head = '@' + r.at_keyword + tinycss2.serialize(r.prelude)
            if k.strip(): keep.append(head + '{' + k + '}')
            if m.strip(): move.append(head + '{' + m + '}')
        elif r.type in ('whitespace', 'comment'): continue
        else: keep.append(r.serialize())
    return '\n'.join(keep), '\n'.join(move)


_COLORS = {}


def rule_id(head, ser):
    """Short stable name of one style rule (its @media head plus its text): Home's keep list (src/home_css_keep.json) is made of these.
    var(--ds-gold) and #F2CF62 give the same name, so tools/ds_colors.py can share a color without Home losing the rule (Dec 25: it did)."""
    if not _COLORS:
        t = re.sub(r'/\*.*?\*/', '', rd(BLOCKS.index()['0005-ds-tokens.css']), flags=re.S); t = t[t.index(':root'):]
        _COLORS.update(re.findall(r'(--ds-[\w-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;', t[:t.index('}')])); _COLORS[''] = ''
    ser = re.sub(r'var\((--ds-[\w-]+)\)', lambda m: _COLORS.get(m.group(1), m.group(0)), ser)
    ser = re.sub(r'#[0-9a-fA-F]{6}\b', lambda m: m.group(0).lower(), ser)
    return hashlib.sha1((head + '|' + ser).encode()).hexdigest()[:10]


def rule_leaves(code, head=''):
    """[(rule id, selector text)] for every style rule in code, @media/@supports included."""
    import tinycss2
    out = []
    for r in tinycss2.parse_stylesheet(code, skip_whitespace=True, skip_comments=True):
        if r.type == 'qualified-rule': out.append((rule_id(head, r.serialize()), tinycss2.serialize(r.prelude).strip()))
        elif r.type == 'at-rule' and r.lower_at_keyword in ('media', 'supports') and r.content is not None:
            out += rule_leaves(tinycss2.serialize(r.content), head + '@' + r.at_keyword + tinycss2.serialize(r.prelude))
    return out


def lite_css(code, keep, head=''):
    """The rules of code whose id is in keep, in the same order, with their @media wrappers. Used for the small "Home only" style files."""
    import tinycss2
    out = []
    for r in tinycss2.parse_stylesheet(code, skip_whitespace=True, skip_comments=True):
        if r.type == 'qualified-rule':
            if rule_id(head, r.serialize()) in keep: out.append(r.serialize())
        elif r.type == 'at-rule' and r.lower_at_keyword in ('media', 'supports') and r.content is not None:
            h = '@' + r.at_keyword + tinycss2.serialize(r.prelude)
            inner = lite_css(tinycss2.serialize(r.content), keep, head + h)
            if inner.strip(): out.append(h + '{' + inner + '}')
    return '\n'.join(out)


def _spec(simple):
    """(ids, classes, types) of a selector without combinators; :not()/:is() count their most specific argument."""
    t = simple; ids = cls = typ = 0
    for m in re.finditer(r':(not|is|matches|where|has)\(((?:[^()]|\([^()]*\))*)\)', t):
        if m.group(1) != 'where':
            best = max((_spec_full(x) for x in _top_split(m.group(2))), default=(0, 0, 0))
            ids += best[0]; cls += best[1]; typ += best[2]
    t = re.sub(r':(not|is|matches|where|has)\(((?:[^()]|\([^()]*\))*)\)', '', t)
    ids += len(re.findall(r'#[\w-]+', t)); cls += len(re.findall(r'\.[\w-]+|\[[^\]]*\]', t))
    t2 = re.sub(r'\[[^\]]*\]', '', t)
    cls += len(re.findall(r'(?<!:):(?!:)[\w-]+', t2)); typ += len(re.findall(r'::[\w-]+', t2))
    typ += 1 if re.match(r'^[a-zA-Z][\w-]*', t2) else 0
    return (ids, cls, typ)


def _spec_full(sel):
    tot = [0, 0, 0]
    sel = re.sub(r'\[[^\]]*\]', '[a]', sel)          # attribute values may hold spaces; each [..] counts as one class-level part
    for part in re.split(r'\s*[>+~]\s*|\s+(?![^()]*\))', sel.strip()):
        if part:
            x = _spec(part); tot = [tot[0] + x[0], tot[1] + x[1], tot[2] + x[2]]
    return tuple(tot)


def _split_is(sel):
    """Speed rewrite (Dec 6): one ':is(a, b, c)' inside a selector becomes three selectors, each with one argument in its place.
    It matches the same elements and keeps the same priority (each copy is padded with :not(.pkz-n)/:not(pkz) up to the :is's own
    specificity, the most specific argument). Why: with the list in one :is, Chrome can't use its ancestor filter, so a rule like
    '#root :is(.pk-cta, ...) *' walks up from every element on the page; split, it rejects elements outside those buttons at once.
    Only when the :is sits in a compound (no combinator right before a nested one), its arguments have no combinators, and there is just one :is."""
    if len(re.findall(r':(?:is|matches)\(', sel)) != 1 or ':where(' in sel: return None
    m = re.search(r':(?:is|matches)\(([^()]*)\)', sel)
    if not m: return None
    args = [x.strip() for x in m.group(1).split(',')]
    if len(args) < 2 or any(not x for x in args): return None
    cx = [x for x in args if re.search(r'[\s>+~]', re.sub(r'\[[^\]]*\]', '[a]', x))]; args = [x for x in args if x not in cx]   # complex arguments stay together in one :is()
    if not args: return None
    before = sel[:m.start()]
    if before and not re.search(r'(^|[\s>+~(])$|[\w\])-]$', before): return None
    specs = [_spec(x) for x in args]; cxs = [_spec_full(x) for x in cx]; top = max(specs + cxs)
    # every copy must reach exactly the :is's specificity by padding: possible only when no part of it is above the top
    if any(sp[0] > top[0] or sp[1] > top[1] or sp[2] > top[2] for sp in specs + cxs): return None
    out = []
    if cx:
        sp = max(cxs); pad = ':not(#pkz-n)' * (top[0] - sp[0]) + ':not(.pkz-n)' * (top[1] - sp[1]) + ':not(pkz)' * (top[2] - sp[2])
        out.append(before + ':is(' + ', '.join(cx) + ')' + pad + sel[m.end():])
    for x, sp in zip(args, specs):
        pad = ':not(#pkz-n)' * (top[0] - sp[0]) + ':not(.pkz-n)' * (top[1] - sp[1]) + ':not(pkz)' * (top[2] - sp[2])
        # a type selector must come first in a compound: put it at the front when the :is starts a compound, else keep it wrapped
        if re.match(r'^[a-zA-Z]', x) and before and not re.search(r'(^|[\s>+~])$', before): x = ':is(' + x + ')'
        out.append(before + x + pad + sel[m.end():])
    return out


def speed_css(code):
    """NOT USED (Dec 6: measured only ~3% faster style matching, not worth the extra build step). Kept for reference.
    Build-time selector rewrites that never change what matches or which rule wins (see _split_is)."""
    import tinycss2
    out, n = [], 0
    rules = tinycss2.parse_stylesheet(code, skip_whitespace=False, skip_comments=True)
    if any(r.type == 'error' for r in rules): return code, 0          # a block the parser can't fully read is left exactly as written
    for r in rules:
        if r.type == 'qualified-rule':
            sels = _top_split(tinycss2.serialize(r.prelude)); new = []
            for x in sels:
                sp = _split_is(x)
                if sp: new += sp; n += 1
                else: new.append(x)
            out.append(','.join(new) + '{' + tinycss2.serialize(r.content) + '}' if new != sels else r.serialize())
        elif r.type == 'at-rule' and r.lower_at_keyword in ('media', 'supports') and r.content is not None:
            inner, k = speed_css(tinycss2.serialize(r.content)); n += k
            out.append('@' + r.at_keyword + tinycss2.serialize(r.prelude) + '{' + inner + '}')
        elif r.type in ('whitespace', 'comment'): continue
        else: out.append(r.serialize())
    return '\n'.join(out), n


# ---- The fence (Dec 6, design_studio-133): old style rules never reach a page that has moved onto the design-system layer ----
# A moved page's content sits inside an element with class "ds-page". Every rule in every OLD style block gets ':where(:not(.ds-page *))'
# on its subject, so it stops at that border. :where() adds no specificity, so which old rule wins over which is unchanged, and pages not yet
# moved (and the header and footer, which sit outside .ds-page) look exactly as before. New blocks are not fenced: file names with -ds- or -pg-
# (the layer, and a moved page's own block). Rules whose subject is html, :root or body are left alone (they can't be inside a page).
FENCE = ':where(:not(.ds-page *))'
# OFF until the first page moves (measured Dec 6: fencing all 6,000 old rules made style matching 24% slower). When a page moves, set
# "_fence": {"rules": "src/fence_rules.txt"} in src/pages.json: only the old rules listed there (found by running the moved page and
# recording which old rules match inside .ds-page) get the fence.
def _fence_on():
    try: return bool(json.loads(rd(PAGES_JSON)).get('_fence', {}).get('all'))
    except Exception: return False
def fenced_block(name): return _fence_on() and name.endswith('.css') and not re.search(r'-(ds|pg)-', name)

def _subject_insert_at(sel):
    """index in sel where the fence goes: the end of the last compound, before any pseudo-element. None for html/:root/body subjects."""
    depth = 0; q = None; start = 0
    for i, ch in enumerate(sel):
        if q:
            if ch == q: q = None
            continue
        if ch in '"\'': q = ch
        elif ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        elif depth == 0 and (ch in ' >+~'): start = i + 1
    comp = sel[start:]
    if not comp or re.fullmatch(r'(html|body|:root)([:.#\[][^\s]*)?', comp) and not re.search(r'::|:(before|after)\b', comp):
        return None
    depth = 0; q = None
    for j in range(len(comp)):
        ch = comp[j]
        if q:
            if ch == q: q = None
            continue
        if ch in '"\'': q = ch
        elif ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        elif depth == 0 and ch == ':' and (comp[j:j + 2] == '::' or re.match(r':(before|after|first-line|first-letter)\b', comp[j:])):
            return start + j
    return len(sel)

def fence_css(code):
    """-> (fenced css, rules fenced). A block the parser can't fully read comes back unchanged with count -1."""
    import tinycss2
    rules = tinycss2.parse_stylesheet(code, skip_whitespace=False, skip_comments=True)
    if any(r.type == 'error' for r in rules): return code, -1
    out, n = [], 0
    for r in rules:
        if r.type == 'qualified-rule':
            sels = []
            for x in _top_split(tinycss2.serialize(r.prelude)):
                at = _subject_insert_at(x)
                sels.append(x if at is None else x[:at] + FENCE + x[at:])
            n += 1; out.append(','.join(sels) + '{' + tinycss2.serialize(r.content) + '}')
        elif r.type == 'at-rule' and r.lower_at_keyword in ('media', 'supports', 'layer', 'container') and r.content is not None:
            inner, k = fence_css(tinycss2.serialize(r.content)); n += max(k, 0)
            out.append('@' + r.at_keyword + tinycss2.serialize(r.prelude) + '{' + inner + '}')
        elif r.type in ('whitespace', 'comment'): continue
        else: out.append(r.serialize())
    return ''.join(out), n


def minify(code, kind):
    """esbuild, one block at a time (each block stays its own <script>, so one block's error never stops the next)."""
    js = r"""const e=require(%s);let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{const r=e.transformSync(s,%s);process.stdout.write(r.code)}catch(x){process.stderr.write(String(x.message||x));process.exit(3)}})"""
    opts = {'css': "{loader:'css',minify:true}", 'js': "{minify:true,target:'es2018',charset:'utf8',legalComments:'none'}"}[kind]
    p = subprocess.run(['node', '-e', js % (json.dumps(ESBUILD), opts)], input=code.encode(), capture_output=True)
    if p.returncode: raise RuntimeError(p.stderr.decode()[:400])
    return p.stdout.decode()


def build(minified=True):
    if minified: _esbuild_ok()
    BLOCKS.heal(); BI = BLOCKS.index()
    shell = rd(SHELL); pages = json.loads(rd(PAGES_JSON) or '{}') if os.path.exists(PAGES_JSON) else {}
    # refuse half-finished merges: a conflict marker in any source file would ship as page text
    for f in [SHELL] + [BI[n] for n in sorted(BI)]:
        if re.search(r'^(<<<<<<< |=======$|>>>>>>> )', rd(f), re.M): sys.exit('merge conflict marker in ' + os.path.relpath(f, ROOT) + ': finish the merge first')
    lazy = {}                                            # block file -> group
    for g, v in pages.items():
        if g.startswith('_'): continue
        for b in v.get('blocks', []): lazy[b] = g
    bundles = {g: {'js': [], 'css': [], 'moves': []} for g in pages if not g.startswith('_')}
    cache = {}
    if minified:
        try: cache = json.loads(rd(os.path.join(SRC, '.mincache.json')))
        except Exception: cache = {}
    def body(name):
        code = rd(BI[name]); kind = 'css' if name.endswith('.css') else ('js' if name.endswith('.js') else None)
        if not minified or not kind: return code
        h = hashlib.sha1(('v3' + code).encode()).hexdigest()
        if h not in cache:
            try:
                cache[h] = minify(code, kind)
            except RuntimeError as e:
                print('  minify skipped for %s: %s' % (name, e)); cache[h] = code
        out = cache[h]
        if kind == 'css' and fenced_block(name): out = fenced(out, name)
        if kind == 'js': out = re.sub(r'</(script)', r'<\\/\1', out, flags=re.I)
        return out
    unfenced = []
    def fenced(css, name):
        if not css.strip(): return css
        h = hashlib.sha1(('fence1' + css).encode()).hexdigest()
        if h not in cache:
            out, n = fence_css(css); cache[h] = out
            if n < 0: cache[h + ':err'] = 1
        if (h + ':err') in cache and name not in unfenced: unfenced.append(name)
        return cache[h]
    def mini(code, kind):
        if not minified or not code.strip(): return code
        h = hashlib.sha1(('v3' + kind + code).encode()).hexdigest()
        if h not in cache:
            try:
                cache[h] = minify(code, kind)
            except RuntimeError as e: print('  minify skipped: %s' % e); cache[h] = code
        return cache[h]
    def blockrepl(m):
        tag_open, name, tag_close = m.group(1), m.group(2), m.group(3)
        if name in lazy:
            g = lazy[name]; scope = pages[g].get('scope')
            if name.endswith('.css') and scope:          # styles move rule by rule: only rules that need this page's own elements
                keep, move = split_css(rd(BI[name]), set(scope)); bundles[g]['moves'].append((name, move))
                bundles[g]['css'].append((name, fenced(mini(move, 'css'), name) if fenced_block(name) else mini(move, 'css')))
                if not keep.strip(): return ''
                written[name] = fenced(mini(keep, 'css'), name) if fenced_block(name) else mini(keep, 'css'); written['__split__' + name] = 1
                return tag_open + written[name] + tag_close
            k = 'css' if name.endswith('.css') else 'js'
            bundles[g][k].append((name, body(name)))
            return ''                                    # the whole tag leaves index.html
        out = body(name); written[name] = out
        return tag_open + out + tag_close
    written = {}
    seen = set(re.findall(r'/\*@src blocks/([^*]+?)\*/', shell))
    missing = [b for b in lazy if b not in seen]
    if missing: sys.exit('pages.json names blocks that are not in src/shell.html: ' + ', '.join(missing))
    html = re.sub(r'(<(?:script|style)(?:\s[^>]*)?>)/\*@src blocks/([^*]+?)\*/(</(?:script|style)>)', blockrepl, shell)
    if '/*@src ' in html: sys.exit('a /*@src*/ marker is outside a <script> or <style> tag in src/shell.html')
    # per-page bundles: the loader runs each block as its own classic <script> (script.text = code), so it behaves exactly like the
    # inline tag it came from: same global scope, same order, and one block's error never stops the next.
    for g, b in bundles.items():
        js = 'window.__pkPageRun(%s,[%s]);' % (json.dumps(g), ',\n'.join('[%s,%s]' % (json.dumps(n), json.dumps(c, ensure_ascii=False)) for n, c in b['js']))
        wr(os.path.join(ROOT, 'pages', g + '.js'), js)
        wr(os.path.join(ROOT, 'pages', g + '.css'), '\n'.join(c for n, c in b['css']))
    # "Home only" style files (pages.json "lite"): Home shows a few of a big group's rules (the ticket day picker, the footer), so it loads a small file
    # with just those rules and keeps the full file for the page itself. Which rules is decided by tools/home_css_subset.py -> src/home_css_keep.json.
    keepf = os.path.join(SRC, 'home_css_keep.json'); KEEP = json.loads(rd(keepf)) if os.path.exists(keepf) else {}
    for g, b in bundles.items():
        lt = pages[g].get('lite'); lf = os.path.join(ROOT, 'pages', g + '-home.css')
        if not lt or g not in KEEP:
            if os.path.exists(lf): os.remove(lf)
            continue
        keepset = set(KEEP[g]['keep']); seenset = set(KEEP[g]['seen']); new = 0; parts = []
        for name, move in b['moves']:
            new += sum(1 for i, _ in rule_leaves(move) if i not in seenset)
            c = lite_css(move, keepset)
            parts.append(fenced(mini(c, 'css'), name) if fenced_block(name) else mini(c, 'css'))
        wr(lf, '\n'.join(x for x in parts if x.strip())); b['lite'] = True
        if new: print('  WARNING: %d rule(s) in the %s styles are new since Home was last checked; run python3 tools/home_css_subset.py so Home gets them' % (new, g))
    meta = {g: {k: v for k, v in pages[g].items() if k in ('routes', 'when', 'hide', 'idle', 'param')} for g in bundles}
    for g, b in bundles.items():
        if b.get('lite'): meta[g]['lite'] = {'css': 'pages/%s-home.css' % g, 'full_when': pages[g]['lite'].get('full_when', ''), 'full_hide': pages[g]['lite'].get('full_hide', '')}
    for g, b in bundles.items():
        meta[g]['css'] = 'pages/%s.css' % g if b['css'] else None
        meta[g]['js'] = 'pages/%s.js' % g if b['js'] else None
        if not b['css']: os.path.exists(os.path.join(ROOT, 'pages', g + '.css')) and os.remove(os.path.join(ROOT, 'pages', g + '.css'))
        if not b['js']: os.path.exists(os.path.join(ROOT, 'pages', g + '.js')) and os.remove(os.path.join(ROOT, 'pages', g + '.js'))
    if bundles:
        tag = '<script id="pk-pages-loader">'
        if html.count(tag) != 1: sys.exit('pages.json has groups but the loader tag <script id="pk-pages-loader"> is missing from src/shell.html')
        nxt = {r: [g for g in L if g in bundles or g == 'places'] for r, L in (pages.get('_next') or {}).items() if not r.startswith('_')}   # route -> groups to warm first (pages.json _next)
        html = html.replace(tag, '<script>window.__pkPagesG=%s;window.__pkPagesNext=%s</script>' % (json.dumps(meta, separators=(',', ':')), json.dumps(nxt, separators=(',', ':'))) + tag)
    # a page group that was retired leaves its last built files behind, and the release would publish them (Dec 26: the old Build page's code was
    # still public a day after it went). Anything in pages/ that no group and no other build makes is removed; it is all generated.
    for f in sorted(os.listdir(os.path.join(ROOT, 'pages'))) if bundles else []:
        g, ext = os.path.splitext(f)
        if ext in ('.js', '.css') and g != 'places' and (g[:-5] if g.endswith('-home') else g) not in bundles:
            os.remove(os.path.join(ROOT, 'pages', f)); print('  removed pages/%s: its group is gone from pages.json' % f)
    # pages made by other builds (tools/places_r1/build.py writes pages/places.*): minify them in place, once (marked /*pk-min*/)
    if minified:
        for f in ('places.js', 'places.css'):
            fp = os.path.join(ROOT, 'pages', f)
            if os.path.exists(fp):
                code = rd(fp)
                if not code.startswith('/*pk-min*/'):
                    try: wr(fp, '/*pk-min*/' + minify(code, 'css' if f.endswith('.css') else 'js'))
                    except RuntimeError as e: print('  minify skipped for pages/%s: %s' % (f, e))
    wr(IDX, html)
    if minified: wr(os.path.join(SRC, '.mincache.json'), json.dumps(cache))
    wr(STAMP, hashlib.sha1(html.encode()).hexdigest() + '\n')
    wr(os.path.join(SRC, '.lastbuild.json'), json.dumps(written))
    docs(pages)
    if unfenced: print('  NOT FENCED (the style parser cannot read them fully; old rules there still reach moved pages): ' + ', '.join(unfenced))
    print('built index.html (%d KB%s)%s' % (len(html.encode()) // 1024, ', minified' if minified else '',
          ''.join(' + pages/%s (%d KB js, %d KB css)' % (g, sum(len(c) for _, c in b['js']) // 1024, sum(len(c) for _, c in b['css']) // 1024) for g, b in bundles.items())))


def states():
    """Write each static mode (src/modes/<mode>.json) to dist/<mode>/index.html from the built index.html.
    A mode differs from the live file only in the window.__pkMode values (block 0002) and a <base> so every shared file (images, pages/, lx/) loads from the site root."""
    if not os.path.exists(STAMP): sys.exit('build first: python3 tools/site_src.py build')
    html = rd(IDX); mdir = os.path.join(SRC, 'modes')
    pat = re.compile(r'window\.__pkMode=\{[^}]*\}')
    if len(pat.findall(html)) != 1: sys.exit('window.__pkMode literal not found exactly once in index.html (block 0002)')
    for f in sorted(os.listdir(mdir)):
        if not f.endswith('.json'): continue
        name = f[:-5]; vals = json.dumps(json.loads(rd(os.path.join(mdir, f))), separators=(',', ':'))
        out = pat.sub(lambda m: 'window.__pkMode=' + vals, html, count=1)
        out = out.replace('<meta charset="utf-8">', '<meta charset="utf-8"><base href="../../">', 1)
        wr(os.path.join(ROOT, 'dist', name, 'index.html'), out)
        print('dist/%s/index.html  %s' % (name, vals))


def check():
    if not os.path.exists(STAMP): sys.exit('no build record: run python3 tools/site_src.py build')
    h = hashlib.sha1(rd(IDX).encode()).hexdigest()
    if h != rd(STAMP).strip():
        sys.exit('index.html was edited by hand (it no longer matches the last build from src/). Move the change into src/ '
                 '(python3 tools/site_src.py extract --from index.html shows it as a diff in src/), then build.')
    print('index.html matches src/')


def absorb():
    """An older tool (tools/*/build.py, splice.py) wrote a block straight into index.html: copy each changed block back into its src/ file."""
    try: last = json.loads(rd(os.path.join(SRC, '.lastbuild.json')))
    except Exception: sys.exit('no record of the last build: run build first')
    shell = rd(SHELL); names = [n for n in re.findall(r'/\*@src blocks/([^*]+?)\*/', shell) if n in last]
    html = rd(IDX); found = []
    for m in BLOCK_RE.finditer(html):
        tag, attrs, body = m.group(1), m.group(2) or '', m.group(3)
        if tag.lower() == 'script' and re.search(r'\bsrc=', attrs): continue
        if body.startswith('window.__pkPagesG='): continue
        found.append(body)
    # match every block the last build wrote to its place in index.html; a block whose text changed sits alone between two matched neighbours
    pos, at = 0, {}
    for name in names:
        for j in range(pos, len(found)):
            if found[j] == last[name] and last[name]: at[name] = j; pos = j + 1; break
    n = 0; prev = -1; i = 0
    while i < len(names):
        if names[i] in at: prev = at[names[i]]; i += 1; continue
        run = []
        while i < len(names) and names[i] not in at: run.append(names[i]); i += 1      # changed blocks next to each other
        nxt = at[names[i]] if i < len(names) else len(found)
        cand = [j for j in range(prev + 1, nxt) if found[j].strip()]
        want = [x for x in run if last[x] or cand]
        if len(cand) != len([x for x in run if last[x]]) and len(cand) != len(run):
            sys.exit('cannot line up %s with index.html (%d blocks there): a tool added or removed a whole block; edit src/ by hand' % (', '.join(run), len(cand)))
        for x, j in zip([x for x in run if last[x]] if len(cand) != len(run) else run, cand):
            if ('__split__' + x) in last: sys.exit('%s is split between index.html and a page file; edit src/blocks/%s instead' % (x, x))
            new = found[j]
            if new.count('\n') < 3 and len(new) > 2000 and rd(BLOCKS.path(x)).count('\n') > 10:
                sys.exit('%s was changed inside the minified index.html; make the same change in src/blocks/%s (readable), then build' % (x, x))
            wr(BLOCKS.path(x), new); n += 1; print('  absorbed', x)
        prev = nxt
    print('absorbed %d changed block(s) into src/blocks; now run: python3 tools/site_src.py build' % n)


FOLDERS = [   # src/blocks/<folder>: what lives there (src/blocks/INDEX.md is written from this and the files' first comments)
    ('start', 'Runs before the first screen draws: build mode, loading screen, browser-or-app choice, ticket feed, small lookup lists.'),
    ('app', 'The app itself: state and rendering (0710), routes and web addresses (0390), shared helpers, the page loader (1990), video player, stars.'),
    ('home', 'Home: its code, styles and phone photo list. Home is the only page whose code is all in the first download.'),
    ('farm', 'The small loader for the Farm map; the map itself is pages/places.* (tools/places_r1).'),
    ('touchups', 'Small features that adjust the page after each render (fit text, crossfades, banners, archive card labels).'),
    ('styles', 'Sitewide styles in load order: design tokens first, then the base look, then dated fixes. Later files win.'),
    ('pages', 'One folder per page group in src/pages.json: code and styles that load only when their page opens, or quietly once Home is idle.'),
]


def docs(pages=None):
    """Write src/blocks/INDEX.md: every block, its folder, when it loads and its first comment. Run by build."""
    pages = pages if pages is not None else json.loads(rd(PAGES_JSON))
    lazy = {}
    for g, v in pages.items():
        if not g.startswith('_'):
            for b in v.get('blocks', []): lazy[b] = g
    order = re.findall(r'/\*@src blocks/([^*]+?)\*/', rd(SHELL)); BI = BLOCKS.index()
    def what(name):
        t = rd(BI[name]).lstrip()
        m = re.match(r'/\*+\s*(.*?)\*/', t, re.S) or re.match(r'//\s*(.*)', t)
        if not m:
            m = re.search(r'/\*+\s*([^*][^*]{20,}?)\*/', t[:600], re.S)
        if not m: return ''
        w = re.sub(r'\s+', ' ', m.group(1)).strip()
        w = re.sub(r'^(pk-[\w-]+|[\w-]+\.(js|css))\s*[:-]\s*', '', w)
        cut = re.search(r'(?<=[.!?])\s', w[:200]); w = w[:cut.start()] if cut else w[:200]
        return w.replace('|', '/')
    out = ['# Blocks: what each file is', '',
           'Written by `python3 tools/site_src.py build` (do not edit by hand). The order in `src/shell.html` is the load order; this list follows it.',
           '"First screen" blocks are in `index.html`; the rest load with their page group (`src/pages.json`). Each line is the file\'s own first comment.', '']
    for f, about in FOLDERS:
        names = [n for n in order if n in BI and os.path.relpath(BI[n], BLK).split(os.sep)[0] == f]
        if not names: continue
        out += ['## ' + f + '/', '', about, '', '| File | Loads | What it is |', '|---|---|---|']
        for n in names:
            rel = os.path.relpath(BI[n], BLK).replace(os.sep, '/')
            out.append('| `%s` | %s | %s |' % (rel, ('with ' + lazy[n]) if n in lazy else 'first screen', what(n)))
        out.append('')
    loose = [n for n in BI if os.path.dirname(BI[n]) == BLK]
    if loose: out += ['## Not in a folder yet', ''] + ['- `%s`' % n for n in loose] + ['']
    txt = '\n'.join(out)
    pth = os.path.join(BLK, 'INDEX.md')
    if not os.path.exists(pth) or rd(pth) != txt: wr(pth, txt)


def test():
    """One command before a push: index.html matches src/, then every flow and every page against the live site (origin/gh-pages)."""
    check()
    live = '/tmp/pk-live'
    subprocess.call(['git', 'fetch', '-q', 'origin', 'gh-pages', '--depth', '3'], cwd=ROOT)
    if os.path.isdir(live): subprocess.call(['git', 'worktree', 'remove', '--force', live], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.check_call(['git', 'worktree', 'add', '-f', '--detach', live, 'FETCH_HEAD'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chk = os.path.join(ROOT, 'tools', 'site_checks'); ok = True
    for script in ('flows.js', 'routes.js'):
        print('==', script, 'live vs this checkout'); ok = subprocess.call(['node', os.path.join(chk, script), live, ROOT]) == 0 and ok
    print('== first visit on a slow phone (KB downloaded, ms until Home shows)')
    subprocess.call(['node', os.path.join(chk, 'coldload.js'), ROOT, '1'])
    subprocess.call(['git', 'worktree', 'remove', '--force', live], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print('TEST', 'PASSED' if ok else 'FAILED'); sys.exit(0 if ok else 1)


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    if a[0] == 'extract': extract(os.path.abspath(a[a.index('--from') + 1]) if '--from' in a else IDX)
    elif a[0] == 'build': build('--no-min' not in a)
    elif a[0] == 'check': check()
    elif a[0] == 'states': states()
    elif a[0] == 'absorb': absorb()
    elif a[0] == 'docs': docs()
    elif a[0] == 'test': test()
    elif a[0] == 'roundtrip':
        orig = rd(IDX); extract(); build(False)
        same = rd(IDX) == orig
        if not same: wr(IDX, orig)
        print('ROUNDTRIP', 'IDENTICAL' if same else 'DIFFERENT (index.html restored)'); sys.exit(0 if same else 1)
    else: sys.exit(__doc__)
