"""Dec 22 (Zale 22:14 'Unlisted'): last step of the Lineup & Watch build chain.
288 usable Vimeo videos were public and are now unlisted; an unlisted video plays only with its hash.
Some builders read video urls from sources that still hold the bare id, so this lays the hash onto
every bare Vimeo id in our own built files (never lx/a/farm-*, which are design_farm's)."""
import csv, glob, os, re
B = os.path.dirname(os.path.abspath(__file__)) + '/'
R = os.path.abspath(B + '../../..') + '/'
H = {r['vimeo_id']: r['hash'] for r in csv.DictReader(open(B + 'stream/vimeo_unlisted_hashes_dec22.csv', encoding='utf-8-sig'))}
pat = re.compile(r'((?<![\w/])V|vimeo\.com/|vimeo\.com\\/)(\d{6,10})(?![\d/\\])')
files = [f for f in glob.glob(R + 'lx/*.json') + glob.glob(R + 'lx/*.html') + glob.glob(R + 'lx/a/*.html') + glob.glob(R + 'lx/tl/*.json') + [R + 'tools/lineup_2027_r1/index.html']
         if '/lx/a/farm-' not in f and not f.endswith('arc_tl.json')]
tot = nf = 0
for f in files:
    s = open(f, encoding='utf-8').read()
    def sub(m):
        if m.group(2) not in H: return m.group(0)
        sep = '\\/' if m.group(1).endswith('\\/') else '/'
        return m.group(1) + m.group(2) + sep + H[m.group(2)]
    t, n = pat.subn(sub, s)
    if t != s:
        open(f, 'w', encoding='utf-8').write(t); nf += 1
print('vhash_fix: files changed', nf)
