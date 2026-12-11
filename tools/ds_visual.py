#!/usr/bin/env python3
"""Visual regression for style cleanups (Design: Sitewide Rules, Dec 11 2026).
  python3 tools/ds_visual.py base    serve src build on :8791, shoot every route at phone+desktop into /tmp/ds_vis/base
  python3 tools/ds_visual.py check   shoot into /tmp/ds_vis/new and list routes that differ from base (pixel % changed)
Animations and carets are frozen; images are hidden. Known noisy (shuffled content): archive and 2019 desktop show 6-20% on an unchanged build. A route is flagged when more than 0.15% of pixels changed; diff images go to /tmp/ds_vis/diff."""
import sys, os, subprocess, time, signal
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUTES=['','lineup','tickets','2019','2012','plan','archive','watch','about','farm','schedule','get-involved','build','more']
SIZES={'p390':(390,844,True),'d1440':(1440,900,False)}
mode=sys.argv[1] if len(sys.argv)>1 else 'check'
out='/tmp/ds_vis/'+('base' if mode=='base' else 'new'); os.makedirs(out,exist_ok=True); os.makedirs('/tmp/ds_vis/diff',exist_ok=True)
srv=subprocess.Popen([sys.executable,'-m','http.server','8791'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    for sn,(w,h,touch) in SIZES.items():
      c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch)
      c.add_init_script("try{localStorage.setItem('pk_cookie','no')}catch(e){}")
      for r in ROUTES:
        pg=c.new_page(); pg.goto(f'http://localhost:8791/index.html#/{r}',wait_until='load'); pg.wait_for_timeout(4500)
        pg.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}video,img,canvas,svg image{visibility:hidden!important}*{background-image:none!important}')
        pg.wait_for_timeout(300); pg.screenshot(path=f'{out}/{sn}_{r or "home"}.png'); pg.close()
      c.close()
    b.close()
finally: srv.send_signal(signal.SIGTERM)
if mode!='base':
  bad=0
  for f in sorted(os.listdir(out)):
    bp='/tmp/ds_vis/base/'+f
    if not os.path.exists(bp): print('no baseline',f); continue
    a=Image.open(bp).convert('RGB'); n=Image.open(out+'/'+f).convert('RGB')
    if a.size!=n.size: print('SIZE CHANGED',f,a.size,n.size); bad+=1; continue
    d=ImageChops.difference(a,n).convert('L').point(lambda v:255 if v>24 else 0)
    pct=100*sum(1 for v in d.getdata() if v)/(a.size[0]*a.size[1])
    if pct>0.15: print(f'{f}: {pct:.2f}% changed'); d.save('/tmp/ds_vis/diff/'+f); bad+=1
  print('visual check:', 'clean' if not bad else f'{bad} route(s) differ')
