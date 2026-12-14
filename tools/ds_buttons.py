#!/usr/bin/env python3
"""Button style snapshot (Design: Sitewide Rules, Dec 11 2026). Records the computed look of every button/link-button on each route and diffs against a saved snapshot.
  python3 tools/ds_buttons.py base | check"""
import sys, os, json, subprocess, time, signal
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUTES=['','lineup','tickets','2019','plan','archive','watch','about','farm','schedule','get-involved','build','more']
SIZES={'p390':(390,844,True),'d1440':(1440,900,False)}
P=['height','width','backgroundColor','color','borderRadius','borderTopWidth','borderTopColor','fontSize','fontWeight','letterSpacing','textTransform','paddingLeft','boxShadow','opacity']
JS="""(P)=>{const o={};let i=0;document.querySelectorAll('button,a.pk-cta,[role=button],a[class*=btn]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return;const s=getComputedStyle(e);if(s.visibility=='hidden'||s.display=='none')return;const k=(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,24)+'|'+(e.className&&e.className.toString()||'').slice(0,30)+'#'+(i++);const v={};P.forEach(p=>v[p]=s[p]);v.height=Math.round(r.height);v.width=Math.round(r.width);o[k]=v});return o}"""
mode=sys.argv[1]; f='/tmp/ds_btn_base.json'
srv=subprocess.Popen([sys.executable,'-m','http.server','8792'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1.5)
res={}
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    for sn,(w,h,t) in SIZES.items():
      c=b.new_context(viewport={'width':w,'height':h},has_touch=t,is_mobile=t)
      for r in ROUTES:
        pg=c.new_page(); pg.goto(f'http://localhost:8792/index.html#/{r}',wait_until='load'); pg.wait_for_timeout(4000)
        pg.add_style_tag(content='*{animation:none!important;transition:none!important}')
        res[sn+'/'+r]=pg.evaluate(JS,P); pg.close()
      c.close()
    b.close()
finally: srv.send_signal(signal.SIGTERM)
if mode=='base': json.dump(res,open(f,'w')); print('saved',sum(len(v) for v in res.values()),'buttons')
else:
  base=json.load(open(f)); n=0
  for rt,bs in res.items():
    ob=base.get(rt,{})
    # match by label+class (drop #index) so carousel reshuffles don't count
    def key(d):
      m={}
      for k,v in d.items(): m.setdefault(k.rsplit('#',1)[0],[]).append(v)
      return m
    a,c=key(ob),key(bs)
    for k in a:
      if k not in c: continue
      if a[k][0]!=c[k][0]:
        n+=1
        if n<=25: print(rt,k,{p:(a[k][0][p],c[k][0][p]) for p in a[k][0] if a[k][0][p]!=c[k][0][p]})
  print('button check:', 'clean' if not n else f'{n} buttons differ')
