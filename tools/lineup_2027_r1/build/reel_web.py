"""Page copies of the preview clips: silent, 6 s at most, tall 720x1080 and wide 1280x720, never enlarged, under ~1 MB; plus the first frame as webp.
usage: reel_web.py <masters dir> <out dir> [VID ...]"""
import subprocess as S,sys,os
from concurrent.futures import ThreadPoolExecutor
SRC,OUT=sys.argv[1:3]; IN={'VID-007893':.75}   # start later: Goth Babe's head is out of frame before this
def one(a):
    v,k=a; s=f'{SRC}/reel_{v}{k}.mp4'; o=f'{OUT}/reel_{v}{k}'; w=720 if k else 1280
    for crf in range(25,37,2):
        S.check_call(['ffmpeg','-v','error','-y','-ss',str(IN.get(v,0)),'-i',s,'-t','6','-an','-vf',f"scale='min({w},iw)':-2:flags=lanczos,fps=30",'-c:v','libx264','-preset','slow','-crf',str(crf),'-pix_fmt','yuv420p','-movflags','+faststart',o+'.mp4'])
        z=os.path.getsize(o+'.mp4')
        if z<=1.05e6: break
    S.check_call(['ffmpeg','-v','error','-y','-i',o+'.mp4','-frames:v','1','-c:v','libwebp','-quality','74',o+'.webp'])
    return f'{v}{k} crf{crf} {z/1e6:.2f}MB still {os.path.getsize(o+".webp")//1024}KB'
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); V=sys.argv[3:]
    for r in ThreadPoolExecutor(2).map(one,[(v,k) for v in V for k in('','-tall')]): print(r,flush=True)
