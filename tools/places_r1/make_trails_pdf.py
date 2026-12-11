"""Dec 10 (Zale: use the vector files from the original): trail dashes read straight from the 2026 layered map PDF
(Pickathon_2026_AudienceMap_36x48_Labels_and_Icons_Off.pdf, top-level fill ops 156-187 = the trail layer: one filled
capsule per dash in four colors). Each capsule becomes a round-capped segment along its long axis, in map units (2041 wide).
Writes trails.json {g:[[hex, width, d]]}, the same shape the Farm map already draws."""
import json,sys,numpy as np
O=json.load(open(sys.argv[1]))
COL={'[0.0, 0.0, 0.0, 0.0]':'#F2EDE3','[0.03, 0.49, 0.77, 0.0]':'#E78C41','[0.53, 0.0, 0.09, 0.0]':'#7CD2DD','[0.62, 0.11, 1.0, 0.38]':'#4B4E3C'}
out={c:[] for c in COL.values()};W={c:[] for c in COL.values()}
for i in range(156,188):
    o=O[i]; c=COL[str(o['col'])]
    for sp in o['subs']:
        a=np.array(sp,float)
        if len(a)<3: continue
        m=a.mean(0); C=np.cov((a-m).T); ev,V=np.linalg.eigh(C); ax=V[:,1]; nx=V[:,0]
        t=(a-m)@ax; u=(a-m)@nx
        L=t.max()-t.min(); wd=u.max()-u.min()
        if L<1 or wd<1: continue
        half=max((L-wd)/2,0.3)
        mid=m+ax*(t.max()+t.min())/2
        p0=mid-ax*half; p1=mid+ax*half
        out[c].append((p0,p1)); W[c].append(wd)
g=[]
for c,segs in out.items():
    w=float(np.median(W[c]))
    g.append([c,round(w,2),'M'+'M'.join('%.1f,%.1fL%.1f,%.1f'%(p0[0],p0[1],p1[0],p1[1]) for p0,p1 in segs)])
    print(c,len(segs),'dashes, width',round(w,2))
json.dump({'g':g},open(sys.argv[2],'w'))
