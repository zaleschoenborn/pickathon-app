const serve=require('/home/claude/zaleschoenborn/pickathon-app/tests/lib/serve.js');const{chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{const[srv,base]=await serve(process.argv[2]);const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'block'});await c.addInitScript(()=>{try{localStorage.setItem('pk-ck','no')}catch(e){}});
const p=await c.newPage();await p.goto(base+'/#/');await p.waitForTimeout(9000);await p.screenshot({path:'/tmp/s648_home.png'});
const y=await p.evaluate(()=>{const h=document.querySelector("[data-h2=cards]");if(!h)return -1;h.scrollIntoView({block:"center"});return h.children.length});
await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/s648_cards.png'});console.log('scrolled',y);await b.close();srv.close()})();
