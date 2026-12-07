import csv, json, os, re, sys, io, hashlib, urllib.request
os.environ['PK_STREAM_DEBUG']='1'
B='/home/claude/pickathon-app/tools/lineup_2027_r1/build/'; REPO='/home/claude/pickathon-app/'
sys.path.insert(0,B); import stream as S
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
old=open('/tmp/sbw/arc_old.html').read(); A,_=json.JSONDecoder().raw_decode(old[old.index('var A = ')+8:])
D,ST=S.build(A, B+'class_table_nov30_v196.csv', has_page=set())
E=ST['raw eps']
IDX={r['vid']:r for r in csv.DictReader(open(B+'stream/video_find_index.csv',encoding='utf-8-sig'))}
P={r['vid']:r for r in csv.DictReader(open(B+'stream/video_posters_v1.csv',encoding='utf-8-sig'))}
# magnitude per art-year (live class table, any earned class)
MAG={}
for r in csv.DictReader(open(B+'class_table_nov30_v196.csv',encoding='utf-8')):
    if r['class'] in ('Discovery','Legend','Deep cut'):
        try: m=float(r.get('magnitude_dec') or r.get('magnitude') or 0)
        except: m=0
        k=(r['art_id'],r['year']); MAG[k]=max(MAG.get(k,0),m)
# Home rule
twins={}
for r in IDX.values():
    if r['same_as_vid']: twins.setdefault(r['vid'],[]).append(r['same_as_vid']); twins.setdefault(r['same_as_vid'],[]).append(r['vid'])
HV=set(); HK=set(); HART=set()
for r in csv.DictReader(open(B+'stream/home_sets.csv',encoding='utf-8-sig')):
    v=r['vid']; HV.add(v); HV.update(twins.get(v,[])); x=IDX[v]; HART.add(x['art_id'].split(';')[0])
    if x['set_id']: HK.add(x['set_id'])
def home_set(v):
    x=IDX.get(v,{}); return v in HV or any(t in HV for t in twins.get(v,[])) or (x.get('set_id') and x['set_id'] in HK)
def home_art(v):
    x=IDX.get(v,{}); return x.get('art_id','').split(';')[0] in HART and x.get('series_name') not in S.SESS
# front page artists already used (heroes, channels, Before the Grammy)
heroes=[h['n'] for h in D['h']]
channels=['Lomelda','Tinariwen','Sudan Archives']
grammy=ST['grammy cards']
USED={S.fold(n) for n in heroes+channels+grammy}
# pictures
cache='/tmp/sbw/fr/'
def fetch(u):
    f=cache+hashlib.md5(u.encode()).hexdigest()+'.img'
    if not os.path.exists(f):
        try: open(f,'wb').write(urllib.request.urlopen(u,timeout=20).read())
        except Exception: return None
    try: return Image.open(f).convert('RGB')
    except Exception: return None
def picture(e):
    im=e[5]; vid=e[11]; pr=P.get(vid,{})
    if not im: return None,'designed tile',''
    if im.startswith('y:'):
        i=fetch('https://i.ytimg.com/vi/%s/maxresdefault.jpg'%im[2:]); src='1280 still (YouTube)'
        if i is None or i.size[0]<200:
            i=fetch('https://i.ytimg.com/vi/%s/hqdefault.jpg'%im[2:]); src='480 still (YouTube)'
            if i: i=i.crop((0,45,480,315))
        return i,src,pr.get('video_still_crop_tall','')
    if im.startswith('http'):
        return fetch(im),'1280 still (Vimeo)',pr.get('video_still_crop_tall','')
    path=REPO+im if im.startswith('tools/') else REPO+'tools/lineup_2027_r1/img/'+im
    if 'stills/' in im:
        i=Image.open(path).convert('RGB') if os.path.exists(path) else None
        return i,'1280 still (Vimeo, stored)',pr.get('video_still_crop_tall','')
    i=Image.open(path).convert('RGB') if os.path.exists(path) else None
    src='hand-picked photo'
    if 'posters/' in im: return i,'set photo',pr.get('set_photo_crop_tall') or pr.get('set_photo_crop','')
    return i,src,(e[6].replace('%','').replace(' ',',') if e[6] else '')
CAS=[cv2.CascadeClassifier('/tmp/cas/haarcascade_frontalface_default.xml'),cv2.CascadeClassifier('/tmp/cas/haarcascade_profileface.xml')]
def face_x(i):
    # the biggest face's center as a 4:5 object-position x% (Video Catalog's tall crops for stills were sometimes off, e.g. Pumphouse)
    g=cv2.equalizeHist(cv2.cvtColor(np.array(i.resize((min(900,i.width),int(i.height*min(900,i.width)/i.width)))),cv2.COLOR_RGB2GRAY)); gw=g.shape[1]; best=None
    for ci,c in enumerate(CAS):
        for gg,fl in ((g,False),(cv2.flip(g,1),True)) if ci else ((g,False),):
            for (x,y,w,h) in c.detectMultiScale(gg,1.1,6,minSize=(int(gw*.04),int(gw*.04))):
                cx=(gw-(x+w/2)) if fl else (x+w/2)
                if best is None or w>best[1]: best=(cx/gw,w)
        if best: break
    if not best: return None
    W=i.width/i.height; slack=W-0.8
    return max(0,min(100,round((best[0]*W-0.4)/slack*100)))
def tall(i,crop,W=200,H=250):
    m=re.findall(r'[\d.]+',crop or ''); fx,fy=(float(m[0])/100,float(m[1])/100) if len(m)>=2 else (.5,.4)
    s=max(W/i.width,H/i.height); i=i.resize((int(i.width*s)+1,int(i.height*s)+1))
    l=int((i.width-W)*fx); t=int((i.height-H)*fy); return i.crop((l,t,l+W,t+H))
def quality(t):
    g=cv2.cvtColor(np.array(t),cv2.COLOR_RGB2GRAY); mean=g.mean(); lap=cv2.Laplacian(g,cv2.CV_64F).var()
    flags=[]
    if mean<55: flags.append('dark')
    if lap<45: flags.append('soft')
    return flags
SPK={}
for r in csv.DictReader(open(B+'series_stage_picks.csv',encoding='utf-8')): SPK[(r['art_id'],r['year'],r['ply_id'])]=(r['file'],r['stage'])
MANF={}
for mf in ('posters_manifest.csv','posters_manifest_setphotos.csv'):
    for r in csv.DictReader(open(B+'stream/'+mf,encoding='utf-8-sig')): MANF[r['dropbox_path']]=r['file']
PIN='/home/claude/stream_inputs/posters/'
def stage_pic(e,sn):
    # a photo taken AT this stage: a checked set photo whose listing is at this stage, or Photo Catalog's stage-checked pick
    v=e[11]; x=IDX.get(v,{}); pr=P.get(v,{})
    if pr.get('poster_pick')=='set_photo' and S.PLACE.get(x.get('place_that_year'),x.get('place_that_year'))==sn and pr.get('set_photo') in MANF:
        f=MANF[pr['set_photo']]; p=REPO+'tools/lineup_2027_r1/posters/'+f
        if not os.path.exists(p) and os.path.exists(PIN+f): p=PIN+f
        if os.path.exists(p) and os.path.getsize(p): return Image.open(p).convert('RGB'),'set photo (this stage)',pr.get('set_photo_crop_tall') or pr.get('set_photo_crop',''),'tools/lineup_2027_r1/posters/'+f
    k=(x.get('art_id','').split(';')[0],x.get('year'),x.get('ply_id'))
    if k in SPK and S.PLACE.get(SPK[k][1],SPK[k][1])==sn:
        p=REPO+'tools/lineup_2027_r1/img/'+SPK[k][0]
        if os.path.exists(p): return Image.open(p).convert('RGB'),'stage-checked pick','50,40','tools/lineup_2027_r1/img/'+SPK[k][0]
    return None,'','',''
RANK={'1280 still (Vimeo, stored)':2,'set photo (this stage)':0,'stage-checked pick':0,'set photo':0,'hand-picked photo':1,'1280 still (YouTube)':2,'1280 still (Vimeo)':2,'480 still (YouTube)':3}
shows=[s for s in ST['raw shows'] if s!='_']
OVR={'Spoken':'VID-003058','My Pickathon':None,'KEXP at Pickathon':'VID-000743','Old Growth Sessions':'VID-003883','Imagine':'VID-004954'}   # round 9 by-eye picks too   # Zale Dec 7 round 7: Gendron the reader; My Pickathon keeps its orchard photo
SNAMES={s['t']:s['k'] for s in D['sh']}
rows=[]
for sn in shows:
    eps=[e for e in E if e[9]==sn]
    per={}
    for e in eps:
        v=e[11]; x=IDX.get(v,{})
        if home_set(v) or home_art(v): continue
        art=x.get('art_id','').split(';')[0]; who=S.fold(e[1] if sn in S.NONMUSIC else (x.get('subject_name') or e[1]))
        name=e[1] if sn in S.NONMUSIC else next((n for n,sl,_ in A['names'] if sl==e[8]), x.get('subject_name',''))
        if sn not in S.NONMUSIC and not e[8]: continue
        mag=MAG.get((art,e[3]),0)
        if SNAMES.get(sn)=='stage':
            i,src,crop,path=stage_pic(e,sn)
        else:
            i,src,crop=picture(e); path=e[5]

            if path and not path.startswith(('y:','http','tools/')): path='tools/lineup_2027_r1/img/'+path
        if i is None: continue
        t=tall(i,crop); fl=quality(t)
        key=S.fold(name)
        cand=(mag,-RANK.get(src,9)-(5 if fl else 0),name,e[3],src,fl,t,v,key,path,crop,e[6])
        if key not in per or cand[:2]>per[key][:2]: per[key]=cand
    C=sorted(per.values(),key=lambda c:(-c[0],-c[1]))
    pick=next((c for c in C if not c[5] and c[8] not in USED and RANK.get(c[4],9)<=2),None) or next((c for c in C if c[8] not in USED and not c[5]),None)
    if sn in OVR:
        if OVR[sn] is None: pick=None
        else: pick=next((c for c in C if c[7]==OVR[sn]),pick)
    if pick: USED.add(pick[8])
    top=C[:4]
    if pick and pick not in top: top=top[:3]+[pick]
    rows.append((sn,SNAMES.get(sn,''),top,pick))
font=ImageFont.truetype('DejaVuSans.ttf',13); fontb=ImageFont.truetype('DejaVuSans-Bold.ttf',20); fonts=ImageFont.truetype('DejaVuSans.ttf',15)
TW,TH=200,250; L=210; rh=TH+80
W=L+4*(TW+14)+10; H=70+len(rows)*rh
sh=Image.new('RGB',(W,H),(27,23,24)); d=ImageDraw.Draw(sh)
d.text((16,16),'Watch show covers: top 4 by magnitude per show (tall 4:5 crop as on the tile). Gold frame = auto-pick. Already on the front page: '+', '.join(heroes+channels+grammy),fill=(214,181,74),font=font)
y=60; report=[]
kindw={'ses':'Session','orig':'Original','stage':'Stage','more':'More from the farm'}
for sn,k,top,pick in rows:
    d.text((16,y+8),sn,fill=(243,238,227),font=fontb); d.text((16,y+36),kindw.get(k,k),fill=(185,179,166),font=fonts)
    for j,c in enumerate(top):
        x=L+j*(TW+14); sh.paste(c[6],(x,y))
        if c is pick: d.rectangle((x-4,y-4,x+TW+3,y+TH+3),outline=(214,181,74),width=4)
        d.text((x,y+TH+6),('%s · %s'%(c[2],c[3]))[:30],fill=(243,238,227),font=font)
        d.text((x,y+TH+24),('mag %s · %s'%(('%.1f'%c[0]).rstrip('0').rstrip('.') if c[0] else '–',c[4]))[:34],fill=(185,179,166),font=font)
        d.text((x,y+TH+42),(c[7]+('  · '+'/'.join(c[5]) if c[5] else '')+('  · on front page' if c is not pick and c[8] in USED else '')),fill=(214,120,100) if c[5] else (150,145,135),font=font)
    if not top: d.text((L,y+20),'no candidate with a picture (all designed tiles or Home sets)',fill=(214,120,100),font=fonts)
    report.append('%s: %s'%(sn,('%s %s (mag %s, %s, %s)'%(pick[2],pick[3],pick[0],pick[4],pick[7])) if pick else 'keeps current cover'))
    y+=rh
sh.save('/tmp/stream_build/round7/cover_candidates_final.jpg',quality=84)
CROP_FIX={'Starlight Stage':'28,55','Pumphouse Sessions':'46,50'}   # set by eye; Pumphouse: the poster's 100,50 put the singer out of frame
CSRC=[]   # eye-checked: the poster's tall crop (100,50) missed the band
with open(B+'stream/show_covers.csv','w',newline='',encoding='utf-8') as f:
    w=csv.writer(f); w.writerow(['show','vid','act','year','magnitude','source','img','crop_tall','crop_wide','note'])
    for sn,k,top,pick in rows:
        if not pick: continue
        csrc='set by eye' if sn in CROP_FIX else ('Video Catalog tall crop (poster file)' if 'still' in pick[4] and pick[10] else 'centered (no crop given)' if 'still' in pick[4] else 'Photo Catalog crop (poster file)' if 'set photo' in pick[4] else 'old Archive crop (act-year photo)')
        CSRC.append((sn,pick[2],csrc,CROP_FIX.get(sn,pick[10]) or '50,50'))
        if pick: w.writerow([sn,pick[7],pick[2],pick[3],pick[0],pick[4],pick[9],CROP_FIX.get(sn,pick[10]),pick[11],'auto-pick by magnitude, unique on the Watch home (Zale Dec 7 round 7)' + (' (override)' if sn in OVR else '')])
print(sh.size); print('\n'.join(report))

print('CROPS'); [print(' | '.join(x)) for x in CSRC]
