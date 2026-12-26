"""Last step of the build: a video file's name tail never reaches a visitor ("Stop The Water_001.mp4" reads "Stop The Water"; Dec 25).
Only the words are cleaned, after every choice between copies is made, so which upload plays never changes. Addresses (anything with a slash) are left alone."""
import re, glob, os
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
P = re.compile(r'([^"/<>\u201c]*[^"/<>\u201c_])_0\d\d\.(?:mp4|mov)(?=["\u201d<&]| \u00b7|\\)')
n = 0
for f in glob.glob(R + '/lx/**/*.json', recursive=True) + glob.glob(R + '/lx/*.html') + [R + '/tools/lineup_2027_r1/index.html']:
    s = open(f, encoding='utf-8').read()
    if '.mp4' not in s and '.mov' not in s: continue
    t, k = P.subn(r'\1', s)
    if k: open(f, 'w', encoding='utf-8').write(t); n += k
print('clean_titles:', n, 'file-name tails taken off')
