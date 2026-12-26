"""Sharp page copies of the Watch tile pictures: same photo, whole frame, same file name, 1080 px wide (never enlarged). From the web copy or the original."""
import csv,json,os,time
from PIL import Image,ImageOps
from concurrent.futures import ThreadPoolExecutor
O='work/design_lineup_watch/'; D=O+'tiles_hq/'; os.makedirs(D,exist_ok=True); t0=time.time(); J=[]
for r in csv.DictReader(open(O+'tile_to_pho_dec25.csv',encoding='utf-8-sig')):
    if float(r['score'])>=.97: J.append((r['tile_file'],'work/photo_catalog/web_copies/img/'+r['web_copy'],int(r['tile_w']),int(r['tile_h'])))
S={r['tile_file']:r for r in csv.DictReader(open(O+'tile_to_pho_dec25.csv',encoding='utf-8-sig'))}
for f,q in json.load(open(O+'tile_to_original_dec25.json')).items():
    if q['score']>=.98: J.append((f,'..'+q['path'].split('/All Pickathon Photos',1)[-1],int(S[f]['tile_w']),int(S[f]['tile_h'])))
def go(j):
    f,p,w,h=j
    if h>w or os.path.exists(D+f) or time.time()-t0>150: return 0
    im=Image.open(p); im.draft('RGB',(1080,1080)); pr=im.info.get('icc_profile'); im=ImageOps.exif_transpose(im).convert('RGB')
    if abs(im.width/im.height-w/h)>.03: return f
    im.thumbnail((1080,1080),Image.LANCZOS)
    if im.width<=w: return 0
    im.save(D+f,quality=78,optimize=True,progressive=True,icc_profile=pr); return 1
with ThreadPoolExecutor(6) as ex: R=list(ex.map(go,J))
z=[os.path.getsize(D+f) for f in os.listdir(D)]; print(len(J),'wanted, made',len(z),'%.0f MB, mean %d KB'%(sum(z)/1e6,sum(z)/len(z)/1e3),'shape differs',[r for r in R if isinstance(r,str)][:9])
