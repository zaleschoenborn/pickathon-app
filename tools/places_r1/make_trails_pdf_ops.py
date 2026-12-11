"""Dec 10 2026 (Zale: use the vector files from the original map). Step 1 of 2: read the 2026 layered map PDF
(Dropbox _catalogs/artwork/map/Pickathon_2026_AudienceMap_36x48_Labels_and_Icons_Off.pdf) and write every top-level paint op
as map-unit polygons to ops.json. Usage: python3 make_trails_pdf_ops.py <pdf> <ops.json>. Step 2: make_trails_pdf.py."""
import re,collections,json,sys,numpy as np
import pikepdf
pdf=pikepdf.open(sys.argv[1]); pg=pdf.pages[0]
cs=b''.join(c.read_bytes() for c in (pg.Contents if isinstance(pg.Contents,pikepdf.Array) else [pg.Contents]))
T=re.findall(rb'\[[^\]]*\]|\([^)]*\)|/[^\s/\[\]()<>]+|[^\s\[\]()/<>]+',cs)
def mul(a,b): return [a[0]*b[0]+a[1]*b[2], a[0]*b[1]+a[1]*b[3], a[2]*b[0]+a[3]*b[2], a[2]*b[1]+a[3]*b[3], a[4]*b[0]+a[5]*b[2]+b[4], a[4]*b[1]+a[5]*b[3]+b[5]]
S=200/72;W=2041/4898
def site(x,y,c):
    X=c[0]*x+c[2]*y+c[4];Y=c[1]*x+c[3]*y+c[5]; return ((X*S-254)*W,((3456-Y)*S-281)*W)
def bez(p0,p1,p2,p3,n=8):
    p0,p1,p2,p3=map(np.array,(p0,p1,p2,p3))
    return [tuple((1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3) for t in np.linspace(0,1,n)[1:]]
st=[];g={'ctm':[1,0,0,1,0,0],'fc':None,'sc':None,'w':1,'d':None,'gs':None};num=[];last=None
subs=[];cur=[];pt=(0,0);out=[]
for t in T:
    try: num.append(float(t));continue
    except: pass
    s=t.decode('latin1')
    if s=='q': st.append({**g,'ctm':g['ctm'][:]})
    elif s=='Q': g=st.pop() if st else g
    elif s=='cm': g['ctm']=mul(num[-6:],g['ctm'])
    elif s=='k': g['fc']=tuple(round(x,2) for x in num[-4:])
    elif s=='K': g['sc']=tuple(round(x,2) for x in num[-4:])
    elif s=='w' and num: g['w']=num[-1]
    elif s.startswith('['): last=s
    elif s=='d': g['d']=last
    elif s.startswith('/') and False: pass
    elif s=='gs': g['gs']=prev
    elif s=='m':
        if len(cur)>1: subs.append(cur)
        pt=(num[-2],num[-1]);cur=[pt]
    elif s=='l': pt=(num[-2],num[-1]);cur.append(pt)
    elif s=='c': a=num[-6:];cur+=bez(pt,(a[0],a[1]),(a[2],a[3]),(a[4],a[5]));pt=(a[4],a[5])
    elif s=='v': a=num[-4:];cur+=bez(pt,pt,(a[0],a[1]),(a[2],a[3]));pt=(a[2],a[3])
    elif s=='y': a=num[-4:];cur+=bez(pt,(a[0],a[1]),(a[2],a[3]),(a[2],a[3]));pt=(a[2],a[3])
    elif s=='re': x,y,w,h=num[-4:];subs.append([(x,y),(x+w,y),(x+w,y+h),(x,y+h)]);cur=[]
    elif s in('f','f*','S','s','B','B*','b','n','W'):
        if s=='W': num=[];continue
        if len(cur)>1: subs.append(cur)
        cur=[]
        if s!='n':
            kind='fill' if s.startswith('f') else 'stroke'
            col=g['fc'] if kind=='fill' else g['sc']
            out.append({'k':kind,'col':col,'w':g['w'],'d':g['d'],'gs':g['gs'],'subs':[[site(x,y,g['ctm']) for x,y in sp] for sp in subs]})
        subs=[]
    if s.startswith('/'): prev=s
    if not s.startswith('['): num=[]
json.dump(out,open(sys.argv[2],'w'))
print(len(out))
