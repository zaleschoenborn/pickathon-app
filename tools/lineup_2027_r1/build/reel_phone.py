"""4:5 phone cut from the WIDE master: full height, never tighter, centred where Video Catalog's tall cut sat (median over the clip)."""
import cv2,sys,os,subprocess as S,numpy as np
D,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True)
for v in sys.argv[3:]:
    w,t=f'{D}/reel_{v}.mp4',f'{D}/reel_{v}-tall.mp4'; a,b=cv2.VideoCapture(w),cv2.VideoCapture(t); n=int(a.get(7)); X=[]
    for k in range(7):
        for c in(a,b): c.set(1,int(n*(k+.3)/7.5))
        ok,f=a.read(); ok2,g=b.read()
        if not(ok and ok2): continue
        h=270; F=cv2.cvtColor(cv2.resize(f,(round(f.shape[1]*h/f.shape[0]),h)),6); G=cv2.cvtColor(cv2.resize(g,(round(g.shape[1]*h/g.shape[0]),h)),6); m=cv2.minMaxLoc(cv2.matchTemplate(F,G,5)); X.append((m[3][0]+G.shape[1]/2)/F.shape[1])
    H,W=int(a.get(4)),int(a.get(3)); cw=round(H*.8/2)*2; x=int(min(max(np.median(X)*W-cw/2,0),W-cw))//2*2; o=f'{OUT}/reel_{v}-tall'
    for crf in range(23,37,2):
        S.check_call(['ffmpeg','-v','error','-y','-i',w,'-t','6','-an','-vf',f"crop={cw}:{H}:{x}:0,scale='min(864,iw)':-2:flags=lanczos,fps=30",'-c:v','libx264','-crf',str(crf),'-pix_fmt','yuv420p','-movflags','+faststart',o+'.mp4'])
        z=os.path.getsize(o+'.mp4')
        if z<1.25e6: break
    S.check_call(['ffmpeg','-v','error','-y','-i',o+'.mp4','-frames:v','1','-c:v','libwebp','-quality','80',o+'.webp']); print(v,cw,H,'x',x,'spread %.2f'%(max(X)-min(X)),'%.2fMB'%(z/1e6),flush=True)
