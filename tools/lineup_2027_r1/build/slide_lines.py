"""Copy Review's line for each series slide (copy_review-709, tone picked by Zale Dec 25 14:31), written into lx/series_reels.json as the slide's own "hook",
which the cover (0018) shows before the act's general hook. Matched by video, never by act. Run after series_reels.py. A blank line stays off."""
import csv,json,os,re
B=os.path.dirname(os.path.abspath(__file__)); F=os.path.join(B,'../../../lx/series_reels.json'); J=json.load(open(F,encoding='utf-8'))
key=lambda u:u.split('/')[0]; L={}
for r in csv.DictReader(open(B+'/stream/series_slide_lines_dec25_draft3.csv',encoding='utf-8-sig')):
    if r['line'].strip(): L[(r['series'],key(r['video']))]=r
# Zale Dec 25 21:08: a video frame is taken at the biggest size there is. These slides use a full-size frame (Vimeo's still, or Video Catalog's 1920 clip master)
BIG={(r['series'],key(r['video'])):r for r in csv.DictReader(open(B+'/stream/slide_frames_big_dec25.csv',encoding='utf-8'))}
for s,v in J['series'].items():
    for x in v['slides']:
        b=BIG.get((s,key(x['u'])))
        if b and x['img']==b['img']: x['img']=b['file']; x['pos']=b['pos'] or x['pos']
n=set(); OPEN={('Curation Series','V1257615031'):'Chef John Gorham',('My Pickathon','V338758388'):'Megan Tiller'}   # the act a series opens on is not one of the reel's slides: it gets a row with no picture, which the page skips and the cover reads
for s,v in J['series'].items():
    for x in v['slides']:
        r=L.get((s,key(x['u'])))
        if r: x['hook']=r['line'].strip(); n.add((s,key(x['u'])))
for (s,k),nm in OPEN.items():
    S=J['series'][s]['slides']; S[:]=[x for x in S if not x.get('open')]; r=L.get((s,k))
    if r: S.append(dict(u=r['video'],act=nm,slug='',song='',year=r['year'],episode='',how='opening act, words only',img='',pos='',hook=r['line'].strip(),open=1)); n.add((s,k))
json.dump(J,open(F,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':')); print(len(n),'of',len(L),'lines on slides; no slide for:',[(r['series'],r['act']) for k,r in L.items() if k not in n])
