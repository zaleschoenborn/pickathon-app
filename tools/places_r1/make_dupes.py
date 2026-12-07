#!/usr/bin/env python3
"""Near-duplicate photos (Zale, Dec 6 18:37: "two duplicate photos ... the exact same DJ; be more selective").
For every photo the Farm can show (scanned from the built pages/places.js; logos and drink cans left out), a 16x16
gray thumbnail and a 512-bin color histogram. Two photos are the same moment when the thumbnails correlate at 0.60+
AND the color histograms overlap 0.70+ (calibrated on the Courtyard DJ pairs Zale flagged; different scenes at
the same place score under 0.45 / 0.45). Writes dupes.json {photo: [its near-duplicates]}; a reel never shows two of a pair."""
import os, re, json
import numpy as np
from PIL import Image, ImageOps
D = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.dirname(os.path.dirname(D)))
js = open('pages/places.js', encoding='utf-8').read()
L = sorted(set(u for u in re.findall(r'(?<![\w/])(i/[\w\-./]+?\.(?:jpe?g|webp))', js) if os.path.exists(u) and not u.startswith(('i/dr/', 'i/lg', 'i/y27sv'))))
G, Hh, K = [], [], []
for u in L:
    try:
        im = Image.open(u); im.draft('RGB', (128, 128)); im = im.convert('RGB')
        g = np.asarray(ImageOps.fit(im.convert('L'), (16, 16)), float).ravel(); g = (g - g.mean()) / (g.std() + 1e-6)
        a = np.asarray(im.resize((64, 64))) // 32; h = np.bincount((a[..., 0] * 64 + a[..., 1] * 8 + a[..., 2]).ravel(), minlength=512).astype(float)
        G.append(g / 16); Hh.append(h / h.sum()); K.append(u)
    except Exception: pass
G, Hh = np.array(G), np.array(Hh); C = G @ G.T
out = {}
for i in range(len(K)):
    for j in np.where(C[i, i + 1:] >= 0.60)[0] + i + 1:
        if np.minimum(Hh[i], Hh[j]).sum() >= 0.70: out.setdefault(K[i], []).append(K[j]); out.setdefault(K[j], []).append(K[i])
json.dump(out, open(os.path.join(D, 'dupes.json'), 'w'), separators=(',', ':'))
print(len(K), 'photos,', sum(len(v) for v in out.values()) // 2, 'near-duplicate pairs')
