import csv, json, os, re, sys, urllib.request, io, hashlib
from PIL import Image, ImageDraw, ImageFont
B='/home/claude/pickathon-app/tools/lineup_2027_r1/build/'
sys.path.insert(0,B); import stream as S
R=list(csv.DictReader(open(B+'stream/video_find_index.csv',encoding='utf-8-sig')))
IDX={r['vid']:r for r in R}
P={r['vid']:r for r in csv.DictReader(open(B+'stream/video_posters_v1.csv',encoding='utf-8-sig'))}
MAN={r['dropbox_path']:r['file'] for r in csv.DictReader(open(B+'stream/posters_manifest.csv',encoding='utf-8-sig'))}
home=[r['vid'] for r in csv.DictReader(open(B+'stream/home_sets.csv',encoding='utf-8-sig'))]
twins={}
for r in R:
    if r['same_as_vid']: twins.setdefault(r['vid'],[]).append(r['same_as_vid']); twins.setdefault(r['same_as_vid'],[]).append(r['vid'])
HK=set(); HV=set(home)
for v in home:
    HV.update(twins.get(v,[])); x=IDX[v]; HK.add(x['set_id'] or v)
def ishome(r): return r['vid'] in HV or any(t in HV for t in twins.get(r['vid'],[])) or (r['set_id'] and r['set_id'] in HK)
def usable(r): return r['status'] in ('primary','good') and r['platform'] in ('YouTube','Vimeo') and r['video_url'] and r['form'] in ('song','full set') and r['year'].isdigit()
def sets_of(art):
    g={}
    for r in R:
        if art in r['art_id'].split(';')[0] and usable(r) and not ishome(r):
            k=r['set_id'] or ('ply'+r['year']+r['ply_id']) if (r['set_id'] or r['ply_id']) else r['vid']
            g.setdefault(k,[]).append(r)
    out=[]
    for k,L in g.items():
        L.sort(key=lambda r:(0 if r['platform']=='YouTube' else 1, 0 if r['status']=='primary' else 1, 0 if r['form']=='full set' else 1))
        out.append(L)
    out.sort(key=lambda L:(L[0]['year'],L[0]['place_that_year']))
    return out
cache='/tmp/sbw/fr/'
def get(url):
    f=cache+hashlib.md5(url.encode()).hexdigest()+'.jpg'
    if not os.path.exists(f):
        try:
            d=urllib.request.urlopen(url,timeout=20).read(); open(f,'wb').write(d)
        except Exception as e: return None
    try: return Image.open(f).convert('RGB')
    except Exception: return None
def frames(L):
    for r in L:
        m=re.search(r'(?:v=|youtu\.be/)([\w-]{11})', r['video_url'])
        if m:
            ims=[get('https://i.ytimg.com/vi/%s/hq%d.jpg'%(m.group(1),k)) for k in (1,2,3)]
            ims=[i.crop((0,45,480,315)) if i and i.size==(480,360) else i for i in ims]
            if all(ims): return ims,'YouTube frames', r
    for r in L:   # Vimeo: its poster
        p=P.get(r['vid']) or {}
        for k in ('set_photo','act_year_photo'):
            v=p.get(k,'')
            f=MAN.get(v) if v.startswith('/') else (v if v else '')
            path='/home/claude/pickathon-app/tools/lineup_2027_r1/posters/'+f if v.startswith('/') and f else ('/home/claude/pickathon-app/'+v if v.startswith('i/') else (B+v if v.startswith('ext/') else ''))
            if path and os.path.exists(path): return [Image.open(path).convert('RGB')],'poster: '+k, r
        if r['thumb_url']:
            i=get(r['thumb_url'])
            if i: return [i],'video thumbnail', r
    return [],'no picture', L[0]
font=ImageFont.truetype('/home/claude/pickathon-app/tools/lineup_2027_r1/build/fonts/bricolage-grotesque-latin-wght-normal.woff2',18) if False else None
try: font=ImageFont.truetype('DejaVuSans.ttf',17); fontb=ImageFont.truetype('DejaVuSans-Bold.ttf',24)
except Exception: font=fontb=ImageFont.load_default()
FW,FH=300,169
blocks=[]   # (title, [(caption, ims)])
HERO=[('Geese','ART-000471'),('Big Thief','ART-000088'),('Leon Bridges','ART-000720'),('Billy Strings','ART-000092')]
for n,a in HERO:
    rows=[]
    for L in sets_of(a):
        ims,src,r=frames(L)
        cap='%s %s · %s · %s · %s (%d videos) · %s'%(n,r['year'],r['place_that_year'] or r['series_name'] or 'place not listed',r['form'],r['vid'],len(L),src)
        rows.append((cap,ims,r['song']))
    blocks.append(('HERO: %s (Home has its %s set)'%(n,{'Geese':'2024 Woods','Big Thief':'2017 Treeline','Leon Bridges':'2015 Galaxy Barn','Billy Strings':'2015 Lucky Barn'}[n]),rows))
# 6 Discovery acts not on Home with strong first-year sets: Archive Discoveries in magnitude order
t=open('/home/claude/pickathon-app/lx/arc.html').read()
cls=json.load(open('/tmp/sbw/stream_data.json')) if False else None
old=open('/tmp/sbw/arc_old.html').read(); A,_=json.JSONDecoder().raw_decode(old[old.index('var A = ')+8:])
homeacts={S.fold(r['act']) for r in csv.DictReader(open(B+'stream/home_sets.csv',encoding='utf-8-sig'))}|{S.fold(n) for n,_ in HERO}|{'tylerchilders'}
CT={}
for r in csv.DictReader(open(B+'class_table_nov30_v196.csv',encoding='utf-8')): CT.setdefault(S.fold(r['act']),r['art_id'])
picked=[]
for c in A['rows']['disc']:
    if S.fold(c['n']) in homeacts: continue
    a=CT.get(S.fold(c['n']))
    if not a: continue
    L=[L for L in sets_of(a) if L[0]['year']==c['y']]
    good=[(frames(x),x) for x in L]
    good=[g for g in good if len(g[0][0])==3]
    if not good: continue
    (ims,src,r),x=good[0]
    picked.append(('%s %s · %s · %s · %s · %s · %s'%(c['n'],r['year'],r['place_that_year'] or r['series_name'] or 'place not listed',r['form'],r['vid'],r['song'][:28],src),ims,''))
    if len(picked)==6: break
blocks.append(('OTHER DISCOVERIES NOT ON HOME (first year, Archive order)',picked))
# draw
W=40+3*(FW+10)+20; rowh=FH+44
H=20+sum(50+len(rows)*rowh for _,rows in blocks)
sheet=Image.new('RGB',(W,H),(27,23,24)); d=ImageDraw.Draw(sheet); y=20
for title,rows in blocks:
    d.text((20,y),title,fill=(214,181,74),font=fontb); y+=50
    for cap,ims,song in rows:
        d.text((20,y),cap+((' · '+song[:30]) if song else ''),fill=(243,238,227),font=font)
        for k,im in enumerate(ims[:3]):
            im=im.copy(); r=max(FW/im.width,FH/im.height); im=im.resize((int(im.width*r)+1,int(im.height*r)+1)); l=(im.width-FW)//2; tp=(im.height-FH)//2
            sheet.paste(im.crop((l,tp,l+FW,tp+FH)),(20+k*(FW+10),y+26))
        y+=rowh
sheet=sheet.crop((0,0,W,y+10)); sheet.save('/tmp/stream_build/round4/hero_candidates.jpg',quality=85)
print(sheet.size, [(t,len(r)) for t,r in blocks])
