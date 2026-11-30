# Remove the printed place names from the 2027 farm map by repainting the ground under them:
# flat fill + the map's dot screen (lattice (20,20),(20,-20) px at full detail), phase and colors measured per place.
import json,numpy as np
from PIL import Image
from scipy import ndimage
Image.MAX_IMAGE_PIXELS=None
F=np.asarray(Image.open('/tmp/full4.png').convert('RGB')).astype(np.float32); O=F.copy()
NB=json.load(open('/home/claude/pickathon-app/tools/places_r1/name_boxes.json'));TF=4898/2041
NB['welcomelot']=[1853,3634,1941,3668]   # two lines; the stored box covers only WELCOME
CREAM=np.array([237,231,210],np.float32)
allm=np.zeros(F.shape[:2],bool)
for k,b in NB.items():
    x0,y0,x1,y1=[int(round(v*TF)) for v in b]; x0-=6;y0-=6;x1+=6;y1+=6
    d=np.sqrt(((F[y0:y1,x0:x1]-CREAM)**2).sum(2))
    allm[y0:y1,x0:x1]|=ndimage.binary_dilation(d<60,iterations=7)
for k,b in NB.items():
    x0,y0,x1,y1=[int(round(v*TF)) for v in b]; P=60
    X0,Y0,X1,Y1=x0-P,y0-P,x1+P,y1+P
    dm=allm[Y0:Y1,X0:X1]; D=F[Y0:Y1,X0:X1]
    ring=ndimage.binary_dilation(dm,iterations=40)&~dm
    lum=D.mean(2); rl=lum[ring]
    fill=np.median(D[ring],axis=0); fl=fill.mean()
    near=ring&(np.abs(D-fill).max(2)<45)
    light=near&(lum>fl+8)
    dots=light.sum()/max(1,near.sum())
    yy,xx=np.mgrid[Y0:Y1,X0:X1].astype(np.float32)
    if dots>0.08 and fl>60:
        base=np.median(D[near&~light],axis=0); dotc=np.median(D[light&(lum>np.percentile(lum[light],50))],axis=0)
        lab,n=ndimage.label(light); sz=ndimage.sum(light,lab,range(1,n+1)); cs=np.array(ndimage.center_of_mass(light,lab,range(1,n+1)))
        okc=(sz>50)&(sz<500); cs=cs[okc]+[Y0,X0]; sz=sz[okc]
        v=[]
        for c in cs:
            d=cs-c; r=np.hypot(d[:,0],d[:,1]); r[r<1]=1e9; v.append(np.abs(d[np.argmin(r)]))
        v=np.round(np.array(v)); u,cn=np.unique(v,axis=0,return_counts=True); sy0,sx0=u[np.argmax(cn)]
        best=None
        for sy in np.arange(sy0-1.5,sy0+1.6,0.25):
            for sx in np.arange(sx0-1.5,sx0+1.6,0.25):
                for py in np.arange(0,2*sy,0.5):
                    ay=(cs[:,0]-py)/sy; iy=np.round(ay)
                    for px in np.arange(0,sx,0.5):
                        ax=(cs[:,1]-px)/sx; ix=np.round(ax)
                        e=np.where((iy+ix)%2==0,np.hypot((ay-iy)*sy,(ax-ix)*sx),sx).mean()
                        if best is None or e<best[0]: best=(e,sy,sx,py,px)
        e,sy,sx,py,px=best
        r=np.sqrt(np.median(sz)/np.pi)
        H_,W_=dm.shape
        pts=[(py+sy*i-Y0,px+sx*j-X0) for i in range(int((Y0-py)//sy)-2,int((Y1-py)//sy)+3) for j in range(int((X0-px)//sx)-2,int((X1-px)//sx)+3) if (i+j)%2==0]
        gy,gx=np.mgrid[0:H_,0:W_]
        ground=(np.abs(D-base).max(2)<45)|(np.abs(D-dotc).max(2)<45)|dm
        lab2,n2=ndimage.label(light)
        for it in range(3):
            # every lattice dot touching the area is repainted whole, with a margin; native dots touching that go too
            for cy,cx in pts:
                a0,a1,b0,b1=max(0,int(cy-r-3)),min(H_,int(cy+r+4)),max(0,int(cx-r-3)),min(W_,int(cx+r+4))
                if a0>=a1 or b0>=b1: continue
                disc=np.hypot(gy[a0:a1,b0:b1]-cy,gx[a0:a1,b0:b1]-cx)<r+3
                if (dm[a0:a1,b0:b1]&disc).any(): dm[a0:a1,b0:b1]|=disc&ground[a0:a1,b0:b1]
            hit=np.unique(lab2[dm&(lab2>0)]); dm=dm|np.isin(lab2,hit[hit>0])
        dm=ndimage.binary_dilation(dm,iterations=1)
        t=np.zeros(yy.shape,np.float32)
        for cy,cx in pts:
            a0,a1,b0,b1=max(0,int(cy-r-2)),min(H_,int(cy+r+3)),max(0,int(cx-r-2)),min(W_,int(cx+r+3))
            dsc=np.hypot(gy[a0:a1,b0:b1]-cy,gx[a0:a1,b0:b1]-cx)<r+1
            if a0>=a1 or b0>=b1 or not dm[a0:a1,b0:b1][dsc].all(): continue
            t[a0:a1,b0:b1]=np.maximum(t[a0:a1,b0:b1],np.clip(r+0.5-np.hypot(gy[a0:a1,b0:b1]-cy,gx[a0:a1,b0:b1]-cx),0,1))
        t=t[...,None]
        R=base*(1-t)+dotc*t
        info=('dots',round(float(e),2),sy,sx,py,px,round(float(r),1))
    else:
        R=np.broadcast_to(fill,D.shape); info=('flat',)
    w=ndimage.gaussian_filter(dm.astype(np.float32),1.2)[...,None]
    w=np.maximum(w,dm[...,None])
    O[Y0:Y1,X0:X1]=D*(1-w)+R*w
    print(k,info,flush=True)
Image.fromarray(O.clip(0,255).astype(np.uint8)).save('/tmp/full5.png')
