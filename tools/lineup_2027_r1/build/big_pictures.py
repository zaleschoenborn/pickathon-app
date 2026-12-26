"""Pictures remade from the full-size original or film (Zale Dec 25 21:08, 21:26). Same file names; where the new picture is a different moment
its own position goes in everywhere the file is named. List: stream/big_pictures_dec25.csv. Run after photo_picks.py."""
import csv,glob,os,re
B=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(B,'../../..'); P={r['picture_file']:r['pos'] for r in csv.DictReader(open(B+'/stream/big_pictures_dec25.csv',encoding='utf-8')) if r['pos']}
K='('+'|'.join(map(re.escape,P))+')'; n=0
RX=[re.compile('('+K+r'",\s*")[\d. %]*(?="[,\]])'),                                     # data: "file.jpg","50% 40%"
    re.compile('('+K+r'\\?"(?: (?!src|style)[\w-]+=\\?"[^"\\]*\\?")* style=\\?"object-position:)[\d. %]+')]   # pages: <img src style>
for f in glob.glob(R+'/lx/**/*.json',recursive=True)+[R+'/lx/arc.html',R+'/tools/lineup_2027_r1/index.html']:
    t=open(f,encoding='utf-8').read(); u,k=RX[0].subn(lambda m:m[1]+P[m[2]],t); u,j=RX[1].subn(lambda m:m[1]+P[m[2]],u); k+=j
    if u!=t: open(f,'w',encoding='utf-8').write(u); n+=k
print('positions set:',n)
