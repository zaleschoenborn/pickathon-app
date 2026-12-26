#!/usr/bin/env python3
"""i/ymark/m/yNN.webp: Artwork's year marks (i/ymark, 640 px, about 60 KB each) at the size the covers draw them.
The cover template (src/blocks/start/0018) sizes a mark by area: 150 px square on a computer, 76 on a phone. 330 px by area keeps
2x computers and 3x phones sharp. Artwork's originals are not touched; run again when Artwork changes one. Site QA -22, Dec 24 2026."""
import glob, math, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../i/ymark/'); os.makedirs(R + 'm', exist_ok=True); a = b = 0
for f in sorted(glob.glob(R + 'y*.webp')):
    im = Image.open(f).convert('RGBA'); k = min(1, 330 / math.sqrt(im.width * im.height)); o = R + 'm/' + os.path.basename(f)
    im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(o, 'WEBP', quality=90, alpha_quality=95, method=6); a += os.path.getsize(f); b += os.path.getsize(o)
print('ymark_m: %d marks, %d KB -> %d KB' % (len(glob.glob(R + 'm/*.webp')), a >> 10, b >> 10))
