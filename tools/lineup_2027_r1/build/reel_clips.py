"""Writes the RC line in stream.js: which films have a page clip (Dec 25 2026, Zale 15:17). A film counts only when both files are in previews/:
reel_<VID>.mp4 (wide) and reel_<VID>-tall.mp4 (upright). The still is the catalog photo; a .webp first frame is kept only for a series with no photo. The video id comes from Video Catalog's index, stream/video_find_index.csv.
The clips are cut from Video Catalog's masters by build/reel_web.py. Run after adding clips, then rebuild (or patch the pages)."""
import os,re,csv,json
B=os.path.dirname(os.path.abspath(__file__)); P=os.path.join(B,'..','previews'); F=set(os.listdir(P))
V=sorted({m[1] for f in F for m in [re.match(r'reel_(VID-\d+)\.mp4$',f)] if m}); ok=[v for v in V if all('reel_'+v+x in F for x in('-tall.mp4',))]
rc={}
for r in csv.DictReader(open(os.path.join(B,'stream','video_find_index.csv'),encoding='utf-8-sig')):
    if r['vid'] in ok:
        for k in(r['vimeo_id'],r['youtube_id']):
            if k: rc[k]=r['vid']
p=os.path.join(B,'stream.js'); s=open(p,encoding='utf-8').read(); s,n=re.subn(r'^var RC = \{.*\};$',lambda m:'var RC = '+json.dumps(rc,separators=(',',':'),sort_keys=True)+';',s,flags=re.M); assert n==1
open(p,'w',encoding='utf-8').write(s); print(len(ok),'films;',len(V)-len(ok),'incomplete;',len(rc),'ids; no id:',[v for v in ok if v not in rc.values()])
