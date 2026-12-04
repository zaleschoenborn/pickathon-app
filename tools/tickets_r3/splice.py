"""Splice tools/tickets_r3/tk7.css and tk7.js into index.html (after pk-tk2's style and script). Re-run after every edit; it replaces its own blocks."""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
idx = (R / 'index.html').read_text(encoding='utf-8')
css = (R / 'tools/tickets_r3/tk7.css').read_text(encoding='utf-8'); js = (R / 'tools/tickets_r3/tk7.js').read_text(encoding='utf-8')
for tag, ident, body, after in (('style', 'pk-tk7-css', css, 'pk-tk2-css'), ('script', 'pk-tk7', js, 'pk-tk2')):
    block = f'<{tag} id="{ident}">\n{body}\n</{tag}>'
    pat = re.compile(rf'<{tag} id="{ident}">.*?</{tag}>', re.S)
    if pat.search(idx): idx = pat.sub(lambda m: block, idx, count=1)
    else:
        i = idx.index(f'<{tag} id="{after}">'); j = idx.index(f'</{tag}>', i) + len(f'</{tag}>')
        idx = idx[:j] + '\n' + block + idx[j:]
(R / 'index.html').write_text(idx, encoding='utf-8'); print('spliced', len(css), len(js))
