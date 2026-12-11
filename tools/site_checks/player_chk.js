const serve=require('/home/claude/zaleschoenborn/pickathon-app/tests/lib/serve.js');const{chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const[srv,base]=await serve(process.argv[2]);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [w,h,m] of [[390,844,true],[1440,900,false]]){
const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,serviceWorkers:'block'});await c.addInitScript(()=>{try{localStorage.setItem('pk-ck','no')}catch(e){}});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
await p.goto(base+'/#/watch');await p.waitForTimeout(7000);
const r=await p.evaluate(()=>{const o={};const d=window.__pkData||null;return o});
// open a playlist through the player API if exposed, else click first video-ish card
const clicked=await p.evaluate(()=>{const L=[{u:'https://www.youtube.com/watch?v=dQw4w9WgXcQ',n:'A',t:'Song A'},{u:'https://vimeo.com/76979871',n:'B',t:'Song B'},{u:'https://www.youtube.com/watch?v=9bZkp7q19f0',n:'C',t:'Song C'}];return typeof window.__pkRadio==='function'?(window.__pkRadio(L,'Before they were big','Test',2019,null),'radio'):'none'});
await p.waitForTimeout(3500);
const st=await p.evaluate(()=>{const o=document.querySelector('.pk-vo');const f=o&&o.querySelector('iframe');return{open:!!o,iframe:f?f.src.slice(0,60):null,ctx:!!(o&&o.querySelector('.pk-vo-ctx')),btns:o?o.querySelectorAll('button').length:0}});
await p.evaluate(()=>{const n=document.querySelector('.pk-vo [aria-label*=ext],.pk-vo .pk-vo-nx');n&&n.click()});await p.waitForTimeout(2500);const f2=await p.evaluate(()=>{const f=document.querySelectorAll('.pk-vo iframe');return Array.from(f).map(x=>x.src.slice(0,40))});console.log('after next',JSON.stringify(f2));
console.log(w,'clicked',clicked,JSON.stringify(st),'errors',errs.length,errs.join('|'));
await c.close()}
await b.close();srv.close&&srv.close()})();
