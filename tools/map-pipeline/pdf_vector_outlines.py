# Dec 5 2026: neighborhood outlines straight from the 2026 layered PDF vector fills (Dropbox _catalogs/artwork/map/). Writes /tmp/vp/shapes_pdf.json -> tools/places_r1/shapes_fix_dec04.json
import pikepdf,re,json,numpy as np
pdf=pikepdf.open('/mnt/user-data/uploads/Pickathon_2026_AudienceMap_36x48_Labels_and_Icons_Off_1.pdf')
pg=pdf.pages[0];xo=pg.Resources.XObject
cs=open('/tmp/vp/cs.txt','rb').read() if False else b''.join(c.read_bytes() for c in (pg.Contents if isinstance(pg.Contents,pikepdf.Array) else [pg.Contents]))
def mul(a,b): # a then b, matrices [a b c d e f]
  return [a[0]*b[0]+a[1]*b[2], a[0]*b[1]+a[1]*b[3], a[2]*b[0]+a[3]*b[2], a[2]*b[1]+a[3]*b[3], a[4]*b[0]+a[5]*b[2]+b[4], a[4]*b[1]+a[5]*b[3]+b[5]]
# CTM at each Fm Do in page stream
tok=re.compile(rb'(-?[\d.]+(?:\s+-?[\d.]+){5})\s+cm|(?<![A-Za-z])q(?![A-Za-z])|(?<![A-Za-z])Q(?![A-Za-z])|/(Fm\d+)\s+Do|BT.*?ET',re.S)
st=[];ctm=[1,0,0,1,0,0];at={}
for m in tok.finditer(cs):
  g=m.group(0)
  if m.group(1): ctm=mul([float(x) for x in m.group(1).split()],ctm)
  elif g==b'q': st.append(ctm[:])
  elif g==b'Q': ctm=st.pop() if st else ctm
  elif m.group(2): at[m.group(2).decode()]=ctm[:]
def bez(p0,p1,p2,p3,n=12):
  return [tuple((1-t)**3*np.array(p0)+3*(1-t)**2*t*np.array(p1)+3*(1-t)*t*t*np.array(p2)+t**3*np.array(p3)) for t in np.linspace(0,1,n)[1:]]
def paths(name):
  d=xo['/'+name].read_bytes().decode('latin1');T=d.split()
  st=[];ctm=[1,0,0,1,0,0];out=[];cur=[];num=[];pt=(0,0);start=(0,0)
  def tr(p): x,y=p;return (ctm[0]*x+ctm[2]*y+ctm[4], ctm[1]*x+ctm[3]*y+ctm[5])
  for t in T:
    try: num.append(float(t));continue
    except: pass
    if t=='q': st.append(ctm[:])
    elif t=='Q': ctm=st.pop()
    elif t=='cm': ctm=mul(num[-6:],ctm)
    elif t=='m':
      if len(cur)>2: out.append(cur)
      pt=(num[-2],num[-1]);start=pt;cur=[tr(pt)]
    elif t=='l': pt=(num[-2],num[-1]);cur.append(tr(pt))
    elif t=='c':
      a=num[-6:];cur+= [tr(q) for q in bez(pt,(a[0],a[1]),(a[2],a[3]),(a[4],a[5]))];pt=(a[4],a[5])
    elif t=='v':
      a=num[-4:];cur+= [tr(q) for q in bez(pt,pt,(a[0],a[1]),(a[2],a[3]))];pt=(a[2],a[3])
    elif t=='y':
      a=num[-4:];cur+= [tr(q) for q in bez(pt,(a[0],a[1]),(a[2],a[3]),(a[2],a[3]))];pt=(a[2],a[3])
    elif t=='re':
      x,y,w,h=num[-4:];out.append([tr(p) for p in [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]]);cur=[]
    elif t=='h': pass
    elif t in ('f','f*','B','B*','b','b*'):
      if len(cur)>2: out.append(cur)
      cur=[]
    num=[]
  return out
S=200/72;W=2041/4898
def site(p,c):
  x,y=p;X=c[0]*x+c[2]*y+c[4];Y=c[1]*x+c[3]*y+c[5]
  return ((X*S-254)*W,((3456-Y)*S-281)*W)
res={}
for n in at:
  k=int(n[2:])
  P=paths(n)
  if not P: continue
  res[n]=[[site(p,at[n]) for p in sp] for sp in P]
json.dump(res,open('/tmp/vp/forms.json','w'))
print({n:(len(v),sum(len(s) for s in v)) for n,v in res.items() if int(n[2:])<50 or int(n[2:])>89})
import json
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
F=json.load(open('/tmp/vp/forms.json'))
order=[('Fm6','paddock'),('Fm7','windmill'),('Fm8','grove'),('Fm9','refuge'),('Fm10','market'),('Fm11','cherryhill'),('Fm12','coyote'),('Fm13','lucky'),('Fm14','courtyard'),('Fm15','orchard'),('Fm16','southcamp'),('Fm17','quailtrail'),('Fm18','wildcamp'),('Fm19','woods'),('Fm20','galaxy'),('Fm21','farmhouse'),('Fm22','lushcamp'),('Fm91','willowcamp'),('Fm92','curation'),('Fm93','welcomelot')]
def poly(P):
  ps=[Polygon(p).buffer(0) for p in P if len(p)>2]
  # even-odd: xor subpaths
  g=ps[0]
  for q in ps[1:]: g=g.symmetric_difference(q)
  return g
G=[(h,poly(F[f])) for f,h in order]
out={}
for i,(h,g) in enumerate(G):
  later=unary_union([q for _,q in G[i+1:]]) if i+1<len(G) else None
  v=g.difference(later) if later is not None and not later.is_empty else g
  v=v.buffer(0)
  parts=[v] if v.geom_type=='Polygon' else list(v.geoms)
  parts=[p for p in parts if p.area>40]
  d=''
  for p in parts:
    p=p.simplify(0.4)
    for ring in [p.exterior]+list(p.interiors):
      if ring is not p.exterior and Polygon(ring).area<200: continue
      d+='M'+' '.join('%.1f,%.1f'%c for c in list(ring.coords)[:-1])+'Z'
  out[h]=d
  print(h,round(g.area),'->',round(v.area),len(parts),'parts')
out['_note']="Dec 5 2026: neighborhood outlines read straight from the vector fill forms of Pickathon_2026_AudienceMap_36x48_Labels_and_Icons_Off.pdf (Dropbox _catalogs/artwork/map/), in site pixels (200 dpi, crop 254,281, scaled to 2041x3810); each fill minus the fills painted after it. Builder: /tmp/vp scripts copied to tools/map-pipeline/pdf_vector_outlines.py."
json.dump(out,open('/tmp/vp/shapes_pdf.json','w'))
# Galaxy: the PDF fill is the courtyard strip only; the barn itself (dark building) belongs to Galaxy, as before
import re
old=json.load(open('/home/claude/pickathon-app/tools/home_r2/hoods_home.json'))['shapes']['galaxy']
og=unary_union([Polygon([tuple(map(float,q.split(','))) for q in re.findall(r'-?[\d.]+,-?[\d.]+',sp)]).buffer(0) for sp in re.findall(r'M[^MZ]*',old)])
gal=dict(G)['galaxy']
others=unary_union([g for h,g in G if h!='galaxy'])
ng=gal.union(og).difference(others).buffer(0)
ng=max([ng] if ng.geom_type=='Polygon' else list(ng.geoms),key=lambda p:p.area).simplify(0.4)
out['galaxy']='M'+' '.join('%.1f,%.1f'%c for c in list(ng.exterior.coords)[:-1])+'Z'
print('galaxy with barn',round(ng.area))
json.dump(out,open('/tmp/vp/shapes_pdf.json','w'))
