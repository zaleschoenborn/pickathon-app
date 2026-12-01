import csv,json,collections,html
C=collections.Counter
L=list(csv.DictReader(open('listings_2026.csv'))); T=json.load(open('times.json'))
A=list(csv.DictReader(open('amn.csv')))
E=html.escape
def t12(t):
    h,m=map(int,t.split(':')); s='am' if h<12 else 'pm'; h=h%12 or 12
    return f'{h}{":%02d"%m if m else ""}{s}'
DAYS=['Thu','Fri','Sat','Sun']
HOOD='Woods'
hl=[x for x in L if HOOD in x['neighborhood'].split(' | ')]
def styles(rows,n=3):
    c=C()
    for x in rows:
        for s in x['styles'].split('|'):
            if s: c[s]+=1
    return [s for s,_ in c.most_common(n)]
groups=collections.OrderedDict()
for x in sorted(hl,key=lambda x:['Music','DJs','Literary'].index(x['lineup']) if x['lineup'] in ['Music','DJs','Literary'] else 9): groups.setdefault((x['lineup'],x['kind']),[]).append(x)
amn=[a for a in A if a['place_key']==HOOD.lower() and a['audience']=='public']
hosts=[a for a in amn if a['is_host']=='yes']; plain=[a for a in amn if a['is_host']!='yes']
KW={('Music','Band'):'Bands',('DJs','DJ'):'DJs',('Literary','Author readings'):'Author readings',('Literary','Storytelling'):'Storytelling'}
HOST={('Music','Band'):'Woods Stage',('DJs','DJ'):'Woods DJ booth'}
chips=lambda xs:''.join(f'<span class="chip">{E(s)}</span>' for s in xs)
# phase 0
p0=''.join(f'<div class="blk"><div class="bh">{KW.get(k,k[1])}{(" · "+HOST[k]) if k in HOST else ""}</div><div>{chips(styles(v))}</div></div>' for k,v in groups.items())
p0+=f'<div class="blk"><div class="bh">On the map</div><div>{chips(sorted(set(a["kind"] for a in amn)))}</div></div>'
# phase 1: by lineup and kind, whole festival
byk=collections.OrderedDict()
for x in L:
    if x['row_status']=='cancelled': continue
    byk.setdefault(x['lineup'],C())[x['kind']]+=1
order=['Music','DJs','Wellness','Food','Beverages','Family','Literary','Comedy','Craft','Art']
def names(lineup,kind,n=6):
    return [x['listing'] for x in L if x['lineup']==lineup and x['kind']==kind and x['row_status']!='cancelled'][:n]
p1=''
for lu in ['Music','DJs','Wellness','Food']:
    ks=byk[lu].most_common(4)
    p1+=f'<div class="blk"><div class="bh">{E(lu)}</div>'
    for k,n in ks[:2 if lu!='Wellness' else 3]:
        nm=names(lu,k,5)
        p1+=f'<div class="row"><b>{E(k)}</b> <span class="n">{n}</span><div class="sub">{E(" · ".join(nm))}{" …" if n>5 else ""}</div></div>'
    p1+='</div>'
p1+='<div class="blk"><div class="bh">Also</div><div>'+chips([f'{lu} {sum(byk[lu].values())}' for lu in order[4:]])+'</div></div>'
# phase 2: placed, no times
p2=''
for k,v in groups.items():
    nm=[x['listing'] for x in v if 'Host' not in x['listing'] and not x['listing'].startswith('LIT ')]
    p2+=f'<div class="blk"><div class="bh">{KW.get(k,k[1])}{(" · "+HOST[k]) if k in HOST else ""} <span class="n">{len(nm)}</span></div><div class="sub">{E(" · ".join(nm[:9]))}{" …" if len(nm)>9 else ""}</div><div>{chips(styles(v,2))}</div></div>'
# phase 3: Sat at the Woods, grouped by SET
day='Sat'
wt=[t for t in T if t['place']==HOOD and t['day']==day]
bys=collections.OrderedDict()
for t in sorted(wt,key=lambda t:(t['time']<'06:00',t['time'])):
    key=t['set'] or (t['time']+t['listing'])
    bys.setdefault(key,[]).append(t)
p3='<div class="tabs">'+''.join(f'<span class="{"on" if d==day else ""}">{d}</span>' for d in DAYS)+'</div>'
for k,ts in list(bys.items())[:6]:
    t=ts[0]; star='★' if t['listing'] in ('Shakey Graves','Widowspeak') else '☆'
    p3+=f'<div class="slot"><span class="tm">{t12(t["time"])}</span><span class="nm">{E(t["listing"])}<span class="sub">{E(t["kind"])} · {"Woods Stage" if t["lineup"]=="Music" else "Woods DJ booth"}</span></span><span class="st {"on" if star=="★" else ""}">{star}</span></div>'
p3+=f'<div class="note">+ {len(bys)-6} more on Saturday</div>'
# repeat grouping examples (computed)
def repeat(listing):
    ts=[t for t in T if t['listing']==listing]
    bytime=collections.defaultdict(list)
    for t in ts: bytime[(t['place'],t['time'])].append(t['day'])
    out=[]
    for (pl,tm),ds in sorted(bytime.items(),key=lambda kv:kv[0][1]):
        ds=sorted(set(ds),key=DAYS.index)
        dd='daily' if ds==DAYS else (f'{ds[0]}–{ds[-1]}' if len(ds)>2 and DAYS.index(ds[-1])-DAYS.index(ds[0])==len(ds)-1 else ' & '.join(ds))
        out.append((pl,dd,t12(tm)))
    pls=sorted(set(o[0] for o in out))
    if len(pls)==1:
        # merge same-day pattern
        from itertools import groupby
        segs=collections.OrderedDict()
        for pl,dd,tm in out: segs.setdefault(dd,[]).append(tm)
        return pls[0], '; '.join(f'{dd} at {" and ".join(tms)}' for dd,tms in segs.items()), len(ts)
    return ', '.join(pls), '; '.join(f'{dd} {tm} {pl}' for pl,dd,tm in out), len(ts)
rep=''.join(f'<div class="row"><b>{E(n)}</b><div class="sub">{E(repeat(n)[0])} · {E(repeat(n)[1])} <span class="n">{repeat(n)[2]} times</span></div></div>' for n in ['Mindful Recovery Support Group','Hike Scouters Mountain Nature Park with Brett Sherman','Vinyasa with Danny Meza','Tom Humphrey'])
lit=[t for t in T if t['set']=='SET-003727']
litrow=f'<div class="slot"><span class="tm">Sun 10am</span><span class="nm">{E([t["listing"] for t in lit if t["listing"].startswith("LIT")][0])}<span class="sub">{E(" · ".join(t["listing"] for t in lit if not t["listing"].startswith("LIT"))[:120])}</span></span><span class="st">☆</span></div>'
frame=lambda tag,title,cap,body,home,eb='STAGE NEIGHBORHOOD',img='../../farmmap/h/woods1.webp':f'''<section><div class="lab"><b>{tag}</b>{cap}</div><div class="ph"><div class="hero" style="background-image:url({img})"><div class="eb">{eb}</div><h2>{title}</h2></div><div class="sh">{body}</div></div><div class="home"><b>Home in this phase:</b> {home}</div></section>'''
F=[frame('0 · Before the lineup','The Woods',' Last year\'s kinds and styles here. No names.','<div class="kick">What happens here</div>'+p0,'step 2 cards say what each place is for (Bands in the Woods, DJs at the Market) from last year\'s kinds; no act names; tickets lead.'),
   frame('1 · Lineup debuts','Guides',' Real names, no places yet. By lineup, then kind.','<div class="kick">Who\'s coming</div>'+p1+'<div class="note">Places follow when the farm is placed.</div>','the lineup announcement leads step 1; names link to their act-year card; step 2 stays place-led.',eb='THE FARM · 2026 LINEUP',img='../../farmmap/home-map.webp'),
   frame('2 · Placed','The Woods',' Listings land in their neighborhood, with or without times.','<div class="kick">At the Woods in 2026</div>'+p2,'step 2 cards gain "who\'s there" (a few names per place) and open the neighborhood guide.'),
   frame('3 · Schedule out','The Woods',' Each time is its own row; the star saves that time (its SET).','<div class="kick">Plan your day</div>'+p3+'<div class="kick" style="margin-top:14px">Sunday, one time, seven names</div>'+litrow+'<div class="kick" style="margin-top:14px">Repeats read as one line</div>'+rep,'step 3 adds "Plan your days" beside tickets; a saved star shows on My Pickathon by its time.')]
CSS='''@font-face{font-family:"Pickathon 2014";src:url(../../fonts/pickathon-2014.ttf)}@font-face{font-family:Bric;src:url(../../fonts/bricolage-grotesque-latin-wght-normal.woff2)}
body{margin:0;background:#EDEAE3;font-family:Bric,system-ui;color:#2B2628;padding:24px}h1{font:400 34px "Pickathon 2014";margin:0 0 4px}p.i{margin:0 0 18px;font-size:15px;max-width:1500px}
.w{display:flex;gap:22px;align-items:flex-start}section{width:390px;flex:none}.lab{font-size:14px;margin:0 0 8px;min-height:38px}.lab b{display:block;font-size:16px}
.ph{width:390px;height:844px;overflow:hidden;border-radius:28px;background:#1C1714;color:#F5EFE2;box-shadow:0 8px 30px rgba(0,0,0,.25)}
.hero{height:180px;background-size:cover;background-position:center;position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding:16px 18px;box-sizing:border-box}.hero:before{content:"";position:absolute;inset:0;background:linear-gradient(transparent 30%,rgba(0,0,0,.75))}
.hero *{position:relative}.eb{font-size:13px;font-weight:700;letter-spacing:.08em;color:#F2CF62}h2{font:400 36px/1 "Pickathon 2014";margin:4px 0 0}
.sh{padding:14px 18px;height:640px;overflow:hidden}.kick{font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#D6B54A;margin-bottom:8px}
.blk{padding:10px 0;border-top:1px solid rgba(245,239,226,.14)}.bh{font-weight:800;font-size:17px;margin-bottom:6px}.chip{display:inline-block;font-size:14px;padding:5px 10px;margin:0 6px 6px 0;border:1.5px solid rgba(245,239,226,.35);border-radius:4px}
.row{margin:4px 0 8px}.sub{display:block;font-size:14px;color:rgba(245,239,226,.8);margin-top:2px;line-height:1.35}.n{font-size:13px;color:#D6B54A;font-weight:700}.note{font-size:14px;color:rgba(245,239,226,.7);margin-top:8px}
.tabs{display:flex;gap:8px;margin-bottom:8px}.tabs span{flex:1;text-align:center;padding:9px 0;border:1.5px solid rgba(245,239,226,.3);border-radius:4px;font-weight:700;font-size:15px}.tabs .on{background:#D6B54A;color:#2B2628;border-color:#D6B54A}
.slot{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid rgba(245,239,226,.12)}.tm{width:62px;flex:none;font-weight:800;font-size:15px}.nm{flex:1;font-weight:700;font-size:16px;line-height:1.2}.st{width:36px;height:36px;flex:none;display:flex;align-items:center;justify-content:center;font-size:22px;color:rgba(245,239,226,.6)}.st.on{color:#F2CF62}
.home{font-size:14px;margin-top:10px;line-height:1.4}'''
open('proof_2026.html','w').write(f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><h1>The 2026 proof: the Woods guide in four phases</h1><p class="i">Sketch only, nothing live. Every name, kind, style and time comes from Lineup\'s 2026 listings (subjects_2026_draft9) and Festival History\'s 2026 farm map (AMN_farm_map_2026_draft1), both named in CURRENT.md. Words are placeholders for Copy Review.</p><div class="w">{"".join(F)}</div>')
print('ok', len(bys), 'sat slots')
