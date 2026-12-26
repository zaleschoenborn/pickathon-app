/* Leaving and coming back (Zale, Dec 25: "should come back wherever you are like a normal app").
   For each page: open it, scroll, then
     short   hide for 5 s and return (nothing may change)
     update  hide for 70 s and return while a newer build is on the server (the page reloads itself)
     killed  the phone closed the app; it opens again from the Home Screen icon (start_url)
   and check that the same page, the same open place and roughly the same scroll position are there.
   node tests/resume.js [--base=url] [--only=re] [--out=dir] [--modes=app,tab] */
const fs = require('fs'), path = require('path');
const pw = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const IP = require('./lib/inpage'), F = require('./lib/fonts');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const OUT = arg('out', path.join(__dirname, 'out', 'resume')), ONLY = arg('only', '');
const PAGES = [['home', {}, 0], ['lineup', {}, 1], ['past', { y: '2019' }, 1], ['act', { n: 'Geese', y: '2024' }, 1], ['watch', {}, 1], ['hoods', {}, 0],
  ['hood', { h: 'woods' }, 1], ['schedule', {}, 1], ['tickets', {}, 2], ['info', {}, 1], ['mine', {}, 1], ['why', {}, 1]];
const S = () => { /* everything that scrolls, biggest first, shadow roots included */
  const out = []; const walk = (r, p) => { for (const e of r.querySelectorAll('*')) { if (e.shadowRoot) walk(e.shadowRoot, p + '#');
    if (e.scrollHeight > e.clientHeight + 60 && e.clientHeight > innerHeight * .45 && /auto|scroll/.test(getComputedStyle(e).overflowY)) { const b = e.getBoundingClientRect(); if (b.width > innerWidth * .4 && b.top < innerHeight && b.bottom > 0) out.push(e); } } };
  walk(document, ''); const d = document.scrollingElement; if (d.scrollHeight > innerHeight + 60 && getComputedStyle(d).overflowY !== 'hidden' && getComputedStyle(document.body).overflowY !== 'hidden') out.push(d);
  return out.sort((a, b) => (b.scrollHeight - b.clientHeight) - (a.scrollHeight - a.clientHeight)); };
const state = p => p.evaluate(`(()=>{const S=${S};const s=S()[0];const e=(window.__app&&window.__app.state&&window.__app.state.stack||[]).slice(-1)[0]||{};return{hash:location.hash,y:s?Math.round(s.scrollTop):0,max:s?s.scrollHeight-s.clientHeight:0}})()`);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = arg('base', '') ? [null, arg('base')] : await require('./lib/serve')(path.join(__dirname, '..'));
  const B = srv[1]; const b = await pw.chromium.launch().catch(() => pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })); const rows = [];
  for (const mode of arg('modes', 'app').split(',')) for (const [r, q, scr] of PAGES) { if (ONLY && !new RegExp(ONLY).test(r)) continue;
    for (const kind of ['short', 'update', 'killed']) {
      const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
      await c.addInitScript({ content: '(' + IP.initScript + ')("' + mode + '")' }); await F.route(c);
      let newer = false; await c.route(/version\.json/, x => newer ? x.fulfill({ json: { build: 9999, stamp: '20991231-9999', v: 'pk-20991231-9999' } }) : x.continue());
      let p = await c.newPage(); const boot = async () => { await p.waitForTimeout(3500); await p.evaluate(IP.hook); await p.waitForTimeout(500); }; /* hook() sends the app Home, so it runs only before the page is opened, never after a return */
      const row = { mode, page: r + (q.y ? ' ' + q.y : '') + (q.h ? ' ' + q.h : ''), kind };
      try {
        await p.goto(B); await boot(); if (r !== 'home') await p.evaluate(a => window.__app.go(a[0], a[1]), [r, q]); await p.waitForTimeout(3000);
        if (scr === 1) { await p.evaluate(`(()=>{const S=${S};const s=S()[0];if(s)s.scrollTop=Math.min(900,(s.scrollHeight-s.clientHeight)*.6)})()`); await p.waitForTimeout(1500); }
        const a = row.before = await state(p); let nav = 0; p.on('framenavigated', f => { if (f === p.mainFrame()) nav++; }); let loads = 0; p.on('load', () => loads++);
        const hide = h => p.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => h ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); if (h) dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); }, h);
        await hide(true);
        if (kind === 'killed') { await p.waitForTimeout(500); await p.close(); p = await c.newPage(); await p.goto(B); await p.waitForTimeout(6500); }
        else { await p.waitForTimeout(kind === 'short' ? 5000 : 300); if (kind === 'update') { newer = true; await p.evaluate(() => { const n = Date.now; Date.now = () => n() + 70000; }); } await hide(false); await p.waitForTimeout(kind === 'short' ? 1500 : 6500); row.reloaded = loads > 0; }
        const z = row.after = await state(p); row.samePage = (z.hash || '#/') === (a.hash || '#/'); row.sameScroll = !scr || a.y < 60 || Math.abs(z.y - a.y) < 120; 
        row.ok = row.samePage && row.sameScroll; if (!row.ok) await p.screenshot({ path: path.join(OUT, mode + '_' + r + '_' + kind + '.jpg'), type: 'jpeg', quality: 60 });
      } catch (e) { row.ok = false; row.error = String(e).slice(0, 160); }
      rows.push(row); console.log(row.ok ? 'ok  ' : 'FAIL', row.mode, row.page, row.kind, row.reloaded ? '(reloaded)' : '', row.error || JSON.stringify(row.before) + ' -> ' + JSON.stringify(row.after)); await c.close(); } }
  fs.writeFileSync(path.join(OUT, 'resume.json'), JSON.stringify(rows, null, 1)); console.log(rows.filter(x => !x.ok).length + ' of ' + rows.length + ' failed'); process.exit(rows.some(x => !x.ok) ? 3 : 0);
})();
