"""Zale Dec 25 2026 20:00: thumbnails are catalog photos, not video frames. Reads Photo Catalog's ranked picks (stream/watch_photo_picks_dec25.csv, made by
work/design_lineup_watch/tile_photo_picks_v1.py), writes them into watch_picture_overrides.csv so every full build keeps them, and into the built pages now
(lx/arc.html, lx/watch_eps.json). A pick is used only when it replaces a video frame, scores 45 or more, and was taken at the place the tile names."""
import csv,json,os,re
B=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(B,'../../..'); S=B+'/stream/'
PLACE={'Slab Sessions':'slab','Pumphouse Sessions':'pump','On The Farm Sessions':'on the farm|natural|logging','Old Growth Sessions':'old growth','Bunny Glade':'bunny','Edge Sessions':'edge','Luna Sessions':'luna','Lucky Barn':'lucky|workshop','Woods Stage':'woods','Galaxy Barn':'galaxy','Mt Hood Stage':'hood|mountain view|fir','Treeline Stage':'tree ?line|cafe','Starlight Stage':'starlight|cabaret','Paddock':'paddock','Grove':'grove','Windmill':'windmill','Cherry Hill':'cherry','_':'.'}
NO=set((open(S+'watch_photo_picks_not.txt').read().split()) if os.path.exists(S+'watch_photo_picks_not.txt') else [])
def pos(r):
    if r['shape']!='wide' or not r['face_x_pct']: return '50% 30%' if r['shape']!='wide' else '50% 40%'
    k=.8/(float(r['w'])/float(r['h'])); x=(float(r['face_x_pct'])/100-k/2)/(1-k); return '%d%% 40%%'%round(100*min(1,max(0,x)))
P={}
for r in csv.DictReader(open(S+'watch_photo_picks_dec25.csv',encoding='utf-8-sig')):
    if r['video']!='1' or not r['pho_id'] or float(r['score'] or 0)<45 or r['pho_id'] in NO or r['vid'] in('VID-001833','VID-004373'): continue
    k=PLACE.get(r['series']); f='tools/lineup_2027_r1/img/pho/%s.jpg'%r['pho_id']
    if k and re.search(k,(r['place'] or 'zz').lower()) and os.path.exists(R+'/'+f): P[r['u']]=(r,f,pos(r))
# Zale Dec 25 21:08: a video frame at the biggest size there is. YouTube holds these at 1280 (or 640 where 480 was shown)
YB={'h4dwrl9pClo/hqdefault':'maxresdefault','JNcnnT0zbqo/hqdefault':'maxresdefault','gb2w9QpgXaI/hqdefault':'maxresdefault','in9NyNEXc7Q/hqdefault':'maxresdefault','RZUL8u8aeD0/hqdefault':'maxresdefault','VA-wtP743F4/hqdefault':'maxresdefault',
    'ySZzX3sQviM/hqdefault':'sddefault','oIqoOK7jWDI/hqdefault':'sddefault','pIGSXo7ZtRg/hq2':'maxresdefault','k3H6LRSFbbE/hq1':'sd1','q0lA5KXnBxw/hq1':'sd1'}
# ... and Vimeo's own still comes at 1920x1080 when asked for
def big(p):
    if 'vimeocdn' in p: return p.replace('d_1280x720','d_1920x1080')
    k=p[2:]; return p[:2]+k.split('/')[0]+'/'+YB[k] if p[:2]=='y:' and k in YB else p
if __name__=='__main__':
    O=S+'watch_picture_overrides.csv'; W=list(csv.DictReader(open(O,encoding='utf-8-sig'))); F=list(W[0]); have={w['vid'] for w in W if w['picked_by']!='photo_picks.py'}; W=[w for w in W if w['picked_by']!='photo_picks.py']
    for r,f,q in P.values():
        if r['vid'] and r['vid'] not in have: W.append(dict(vid=r['vid'],act=r['act'],source='Photo Catalog rank',file=f,pho_id=r['pho_id'],pos_wide=q,pos_tall=q,native_size=r['w']+'x'+r['h'],picked_by='photo_picks.py',date='2026-12-25',note=r['level']))
    w=csv.DictWriter(open(O,'w',newline='',encoding='utf-8'),F); w.writeheader(); w.writerows(W)
    a=R+'/lx/arc.html'; t=open(a,encoding='utf-8').read(); i=t.index('var D = ')+8; D,e=json.JSONDecoder().raw_decode(t[i:]); n=0
    for x in D['e']:
        if x[0] in P: x[5],x[6]=P[x[0]][1],P[x[0]][2]; n+=1
        x[5]=big(x[5] or '')
    open(a,'w',encoding='utf-8').write(t[:i]+json.dumps(D,ensure_ascii=False,separators=(',',':'))+t[i+e:])
    # the places outside the episode list, and Mavis Staples 2011 (was a 180x240 cut-out; now her whole 1280 frame, so its own position)
    for a in('/lx/arc.html','/lx/watch_eps.json'):
        t=open(R+a,encoding='utf-8').read(); t=t.replace('-d_1280x720','-d_1920x1080').replace('"212df3c15bb4.jpg","34% 65%"','"212df3c15bb4.jpg","52% 50%"').replace('"a660245493b1.jpg",""','"a660245493b1.jpg","18% 50%"').replace('"a660245493b1.jpg","50% 50%"','"a660245493b1.jpg","18% 50%"'); open(R+a,'w',encoding='utf-8').write(t)
    a=R+'/lx/watch_eps.json'; J=json.load(open(a,encoding='utf-8')); m=0
    for x in J['e']:
        if x[0] in P: x[5],x[6]=P[x[0]][1],P[x[0]][2]; m+=1
        x[5]=big(x[5] or '')
    json.dump(J,open(a,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':')); print('photos over video frames: %d on Watch, %d in the player'%(n,m))
