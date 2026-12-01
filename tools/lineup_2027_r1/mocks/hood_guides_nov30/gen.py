import csv,collections,re,unicodedata,html,json,base64
P='/home/claude/p127/'; A='/home/claude/pickathon-app/'
def fx(s):
    if 'â€' in s or 'Ã' in s:
        try: return s.encode('cp1252').decode('utf-8')
        except Exception: return s
    return s
S=[{k:fx(v) for k,v in r.items()} for r in csv.DictReader(open(P+'sets_2026_draft1.csv',encoding='utf-8-sig'))]
U=list(csv.DictReader(open(P+'subjects_2026_draft9.csv',encoding='utf-8-sig')))
def fold(s):
    s=html.unescape(s); s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    s=s.replace('&',' and ').replace('+',' and '); s=re.sub(r'\bthe\b',' ',s); return re.sub(r'[^a-z0-9]','',s)
CT={fold(r['act']):r for r in csv.DictReader(open(A+'tools/lineup_2027_r1/build/class_table_nov24_v188.csv',encoding='utf-8-sig')) if r['year']=='2026'}
STY={u['art_id']:u['styles'] for u in U if u['art_id']}
DAYS=['Wed','Thu','Fri','Sat','Sun']
def mins(t):
    h,m=map(int,t.split(':')); return (h+24 if h<5 else h)*60+m
def hm(t):
    h,m=map(int,t.split(':')); ap='am' if h<12 else 'pm'; h=h%12 or 12
    return f"{h}{':%02d'%m if m else ''}{ap}"
def rng(a,b):
    x,y=hm(a),hm(b)
    if mins(a)//720==mins(b)//720 and mins(b)>mins(a): x=x[:-2]
    return f"{x}–{y}"
def dayspan(ds):
    ds=[d for d in DAYS if d in ds]
    if len(ds)>=3 and DAYS.index(ds[-1])-DAYS.index(ds[0])==len(ds)-1: return f"{ds[0]}–{ds[-1]}"
    return ' & '.join(ds) if len(ds)<=2 else ', '.join(ds)
def b64(p): return base64.b64encode(open(p,'rb').read()).decode()
HOODS=[
 dict(ply='PLY-00262',name='Galaxy Barn',kind='Stage neighborhood',img='i/pk-galaxy-01.jpg',day='Sat',star='SET-003693',
  line="Yoga in the morning, then a band every two hours until 2am, four nights running."),
 dict(ply='PLY-00271',name='Woods',kind='Stage neighborhood',img='i/hb-woods-1.jpg',day='Sun',star='SET-003789',
  line="A band and a DJ trade the stage every hour from noon to midnight. Sunday morning belongs to readings and stories."),
 dict(ply='PLY-00267',name='The Refuge',kind='Gathering neighborhood',img='i/hb-refuge-1.jpg',day='Sat',star='SET-003708',
  line="Quiet on purpose: massage all weekend, sound baths at dawn and after midnight, tarot in the afternoon."),
]
STAR='<svg viewBox="0 0 24 24" class="st{c}"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>'
def label(r):
    n=r['subject']
    for sep in (' - ',' – ',' with '):
        if sep in n and r['lineup']!='Music': return n.split(sep)[0].strip(), n.split(sep,1)[1].strip()
    return n,''
def hood(h):
    rows=[r for r in S if r['ply_id']==h['ply']]
    timed=[r for r in rows if r['start']]
    untimed=[r for r in rows if not r['start']]
    # repeats: same subject+start on 3+ days
    rep=collections.defaultdict(list)
    for r in timed:
        if not r['slot_group'] or r['slot_group']==r['set_id']: rep[(r['subject'],r['start'],r['end'])].append(r)
    daily={k:v for k,v in rep.items() if len({x['festival_day'] for x in v})>=3}
    dset={id(x) for v in daily.values() for x in v}
    # fact strip by lineup
    facts=[]
    for lu,c in collections.Counter(r['lineup'] for r in timed).most_common():
        rr=[r for r in timed if r['lineup']==lu]
        a=min(rr,key=lambda r:mins(r['start'])); b=max(rr,key=lambda r:mins(r['end'] or r['start']))
        facts.append((lu, dayspan({r['festival_day'] for r in rr}), rng(a['start'],b['end'] or b['start']), len({r['set_id'] for r in rr if r['set_id']})))
    # styles
    sty=collections.Counter()
    for r in rows:
        for s in (STY.get(r['art_id']) or '').split('|'):
            if s: sty[s]+=1
    stand=sorted([(float(CT[fold(r['subject'])]['magnitude_dec'] or 0),r['subject']) for r in rows if r['lineup']=='Music' and fold(r['subject']) in CT and CT[fold(r['subject'])]['magnitude_dec']],reverse=True)
    seen=[];[seen.append(n) for _,n in stand if n not in seen]
    slug=fold(h['name'].replace('The ',''))
    amen_all=sorted({a for r in rows for a in (r['host_amenity'] or '').split(';') if a})
    amen=[a for a in amen_all if slug in fold(a)]; pack_extra=len(amen_all)-len(amen)
    pack=dict(facts=facts,styles=sty.most_common(6),stand=seen[:5],amen=amen,n=len(rows),nl=dict(collections.Counter(r['lineup'] for r in rows)),
              kinds=collections.Counter(r['kind'] for r in rows if r['kind']).most_common(6),extra=pack_extra)
    # build day list
    def rowhtml(r,members=None):
        a,b=label(r); late=mins(r['start'])>=24*60
        sub=(STY.get(r['art_id']) or '').split('|')[0] if r['lineup'] in('Music','DJs') else (r['kind'] if not b else b)
        if r['lineup'] in ('Music','DJs') and r['lineup']=='DJs': sub=('DJ · '+sub) if sub else 'DJ'
        if members: sub=', '.join(members)
        st=STAR.format(c=' on' if r['set_id']==h['star'] else '')
        return f'<li class="{"lt" if late else ""}"><span class="tm">{hm(r["start"])}</span><span class="nm"><b>{html.escape(a)}</b><i>{html.escape(sub)}</i></span>{st}</li>'
    days={}
    for d in DAYS:
        dr=[r for r in timed if r['festival_day']==d and id(r) not in dset]
        out=[];groups=collections.defaultdict(list)
        for r in dr:
            if r['slot_group']: groups[r['slot_group']].append(r)
        done=set()
        for r in sorted(dr,key=lambda r:mins(r['start'])):
            g=r['slot_group']
            if g:
                if g in done: continue
                done.add(g); mem=groups[g]; head=[x for x in mem if x['set_id']==g] or mem
                hd=head[0]
                if r['lineup']=='Literary':
                    out.append(rowhtml(hd,[label(x)[0] for x in mem if x is not hd and 'Host' not in x['subject']]))
                else:
                    hh=dict(hd); hh['subject']=hd['kind']+(' · drop in' if True else '')
                    out.append(rowhtml(hh,[label(x)[0] for x in mem]))
                continue
            if r['subject']=='TBA': continue
            out.append(rowhtml(r))
        if out: days[d]=out
    bys=collections.defaultdict(list)
    for k,v in daily.items(): bys[k[0]].append((k,v))
    def dlab(items):
        ds=set().union(*[{x["festival_day"] for x in v} for k,v in items])
        d="Daily" if len(ds)>=4 else dayspan(ds)
        return d+"<br>"+" &amp; ".join(hm(k[1]) for k,v in sorted(items,key=lambda i:mins(i[0][1])))
    dl=''.join(f'<li><span class="tm">{dlab(items)}</span><span class="nm"><b>{html.escape(label(items[0][1][0])[0])}</b><i>{html.escape(label(items[0][1][0])[1] or items[0][1][0]["kind"])}</i></span>{STAR.format(c="")}</li>' for n,items in bys.items())
    dl_old=''.join(f'<li><span class="tm">{"Daily" if len({x["festival_day"] for x in v})>=4 else dayspan({x["festival_day"] for x in v})}<br>{rng(k[1],k[2])}</span><span class="nm"><b>{html.escape(label(v[0])[0])}</b><i>{html.escape(label(v[0])[1] or v[0]["kind"])}</i></span>{STAR.format(c="")}</li>' for k,v in daily.items())
    # group all-weekend by kind
    aw=collections.defaultdict(list)
    for r in untimed: aw[r['kind']].append(r)
    awl=''
    for k,v in aw.items():
        if len(v)>3: awl+=f'<li><span class="tm">All<br>weekend</span><span class="nm"><b>{html.escape(k)}</b><i>{len(v)} therapists · book at the Refuge</i></span></li>'
        else:
            for r in v: awl+=f'<li><span class="tm">All<br>weekend</span><span class="nm"><b>{html.escape(label(r)[0])}</b><i>{html.escape(r["kind"])}</i></span></li>'
    return pack,days,dl,awl
CSS=open('style.css').read()
def page(h,desk=False):
    pack,days,dl,awl=hood(h)
    chips=''.join(f'<span class="ch{" on" if d==h["day"] else ""}">{d}</span>' for d in days)
    fst=''.join(f'<div class="f"><b>{lu if lu!="DJs" else "DJs"}</b><span>{ds} · {tr}</span></div>' for lu,ds,tr,n in pack['facts'][:3])
    sched=(f'<h3>Every day</h3><ul>{dl}</ul>' if dl else '')+(f'<h3>All weekend</h3><ul>{awl}</ul>' if awl else '')+f'<div class="chips">{chips}</div><ul>{"".join(days[h["day"]])}</ul>'
    hero=f'<div class="hero" style="background-image:url(data:image/jpeg;base64,{b64(A+h["img"])})"><div class="ov"><p class="k">{h["kind"]} · 2026</p><h1>{h["name"]}</h1></div></div>'
    intro=f'<div class="ln"><p>{h["line"]}</p><em>Stand-in line. Copy Review writes this from the fact pack.</em></div><div class="fs">{fst}</div>'
    if desk: return f'<div class="desk"><div class="dl">{hero}{intro}</div><div class="dr">{sched}</div></div>'
    return f'<div class="phone">{hero}{intro}<div class="sc">{sched}</div></div>'
def packhtml(h):
    pack,*_=hood(h)
    li=lambda xs:''.join(f'<li>{x}</li>' for x in xs)
    return f'''<div class="pk"><p class="pt">Fact pack · {h["ply"]} (internal, not on the page)</p>
<p><b>Listings</b> {pack["n"]}: {", ".join(f"{k} {v}" for k,v in sorted(pack["nl"].items(),key=lambda x:-x[1]))}</p>
<p><b>Kinds</b> {", ".join(f"{k} {v}" for k,v in pack["kinds"])}</p>
<p><b>Styles</b> {", ".join(f"{k} {v}" for k,v in pack["styles"]) or "none tagged"}</p>
<p><b>When</b></p><ul>{li(f"{lu}: {ds}, {tr} ({n} times)" for lu,ds,tr,n in pack["facts"])}</ul>
<p><b>Strongest acts</b> {", ".join(pack["stand"]) or "n/a"} <span class="w">(ranked from class table v188, stale copy; live is v196)</span></p>
<p><b>Spots</b> {", ".join(a.replace("AMN-D-","").replace("-2026","").lower() for a in pack["amen"]) or "none"}{f' <span class="w">(+{pack["extra"]} spots at other places carried on these rows: data catch for Lineup)</span>' if pack["extra"] else ""}</p>
<p><b>Festival History facts</b> <span class="w">none yet (who built it, what it is made of)</span></p></div>'''
bric=b64(A+'fonts/bricolage-grotesque-latin-wght-normal.woff2'); pk=b64(A+'fonts/pickathon-2014.ttf')
head=f'<!doctype html><meta charset=utf-8><style>@font-face{{font-family:Bric;src:url(data:font/woff2;base64,{bric});font-weight:200 800}}@font-face{{font-family:P14;src:url(data:font/ttf;base64,{pk})}}{CSS}</style>'
cols=''.join(f'<div class="col">{page(h)}{packhtml(h)}</div>' for h in HOODS)
open('phones.html','w').write(head+f'<body class="board"><h2>Neighborhood guides, 2026, schedule out · prototype, nothing live</h2><div class="cols">{cols}</div></body>')
open('desk.html','w').write(head+f'<body class="board db">{page(HOODS[1],True)}</body>')
