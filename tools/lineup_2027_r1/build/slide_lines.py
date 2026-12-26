"""Copy Review's line for each series slide (copy_review-709, tone picked by Zale Dec 25 14:31), written into lx/series_reels.json as the slide's own "hook",
which the cover (0018) shows before the act's general hook. Matched by video, never by act. Run after series_reels.py. A blank line stays off."""
import csv,json,os,re
B=os.path.dirname(os.path.abspath(__file__)); F=os.path.join(B,'../../../lx/series_reels.json'); J=json.load(open(F,encoding='utf-8'))
key=lambda u:u.split('/')[0]; L={}
for r in csv.DictReader(open(B+'/stream/series_slide_lines_dec25_draft2.csv',encoding='utf-8-sig')):
    if r['line'].strip(): L[(r['series'],key(r['video']))]=r
n=set()
for s,v in J['series'].items():
    for x in v['slides']:
        r=L.get((s,key(x['u'])))
        if r: x['hook']=r['line'].strip(); n.add((s,key(x['u'])))
json.dump(J,open(F,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':')); print(len(n),'of',len(L),'lines on slides; no slide for:',[(r['series'],r['act']) for k,r in L.items() if k not in n])
