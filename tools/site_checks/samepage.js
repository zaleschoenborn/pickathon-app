// Same page in two builds: renders each route (deep link, and the tap from Home) in the live checkout and the new one, and compares
// the visible text of the page, element counts and script errors. Usage: node samepage.js <liveDir> <newDir> [390|1440]
const serve = require('/home/claude/pickathon-app/tests/lib/serve.js');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const R = process.env.R ? process.env.R.split(',') : ['#/', '#/lineup', '#/2019', '#/2009', '#/2019/artist/big-thief', '#/archive', '#/watch', '#/stories', '#/tickets', '#/plan', '#/plan/arrive', '#/mine', '#/schedule', '#/build', '#/about-us', '#/get-involved', '#/neighborhoods', '#/hood/galaxy', '#/presents', '#/search'];
(async () => { const W = +(process.argv[4] || 390), H = W < 1000 ? 844 : 900; const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  async function grab(dir) { const [srv, base] = await serve(dir); const res = {};
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 1000, hasTouch: W < 1000, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); });
    for (const mode of ['deep', 'tap']) {
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 120)));
      await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
      if (mode === 'tap') { await p.goto(base + '#/', { waitUntil: 'load' }); await p.waitForTimeout(6000); }
      for (const r of R) {
        if (mode === 'deep') { await p.goto(base + '?x=' + Math.random() + r, { waitUntil: 'load' }); await p.waitForTimeout(4500); }
        else { await p.evaluate(x => { location.hash = x; }, r); await p.waitForTimeout(2200); }
        const s = await p.evaluate(() => { const m = document.querySelector('#root main') || document.getElementById('root'); let sh = ''; document.querySelectorAll('*').forEach(el => { if (el.shadowRoot) sh += ' ' + [...el.shadowRoot.children].map(c => c.innerText || '').join(' '); }); const t = ((m ? m.innerText : '') + ' ' + sh).replace(/\d+ (days?|hours?|minutes?) to go/g, '').replace(/\s+/g, ' ').trim(); return { len: t.length, t: t.slice(0, 160), full: t, els: document.getElementsByTagName('*').length }; }).catch(e => ({ len: -1, t: String(e).slice(0, 80) }));
        res[mode + ' ' + r] = Object.assign(s, { errs: errs.splice(0) });
      }
      await p.close();
    }
    await ctx.close(); srv.close(); return res; }
  const A = await grab(process.argv[2]), B = await grab(process.argv[3]); require('fs').writeFileSync('/tmp/samepage.json', JSON.stringify({ A, B }));
  let bad = 0; for (const k of Object.keys(A)) { const a = A[k], c = B[k]; const same = a.full === c.full;
    if (!same || c.errs.length > a.errs.length) bad++;
    console.log((same ? 'same ' : 'DIFF ') + k.padEnd(22) + ' len ' + a.len + ' -> ' + c.len + ' els ' + a.els + ' -> ' + c.els + ' errs ' + a.errs.length + ' -> ' + c.errs.length + (c.errs.length ? ' ' + c.errs.join(' | ') : '') + (same ? '' : '\n      live: ' + a.t + '\n      new:  ' + c.t)); }
  console.log(bad ? bad + ' differ' : 'ALL SAME'); await b.close(); })();
