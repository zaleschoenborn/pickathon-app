const serve=require('/home/claude/zaleschoenborn/pickathon-app/tests/lib/serve.js');const{chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const[srv,base]=await serve(process.argv[2]);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const NEEDLE=process.argv[3];
for(const [w,start] of [[390,'#/artist/channing-wilson'],[1440,'#/artist/channing-wilson'],[390,'#/'],[1440,'#/']]){const c=await b.newContext({viewport:{width:w,height:900},isMobile:w<1000,hasTouch:w<1000,serviceWorkers:'block'});await c.addInitScript(()=>{try{localStorage.setItem('pk-ck','no')}catch(e){}});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(base+'/'+start);await p.waitForTimeout(6000);
if(start==='#/'){await p.evaluate(()=>location.hash='#/artist/channing-wilson');await p.waitForTimeout(3000);}
const r=await p.evaluate(n=>({bf:(((window.comp||window.__pkApp||{}).state||{}).data||{}).artists?((window.comp||window.__pkApp).state.data.artists['channing-wilson'].bf||[]).length:-1,route:location.hash,full:document.body.textContent.includes(n),len:document.body.innerText.length,txt:(document.querySelector('main')||document.body).innerText.replace(/\s+/g,' ').length,name:/Channing Wilson/i.test(document.body.innerText)}),NEEDLE);
console.log(w,start,JSON.stringify(r),'errors',errs.length,errs.slice(0,2).join(' | '));await c.close()}
await b.close();srv.close()})();
