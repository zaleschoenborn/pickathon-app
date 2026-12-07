// Before/after check for phone photo copies (Site Build, Dec 7 2026). Serve the repo first: python3 -m http.server 8765
//   node tools/phone_photo_check.js [port] [before|after] [phone|tablet|desktop]   (each run adds to tests/out/ppc/results.json; no mode = summary only)
// "before" = the committed build (index.html and focus files from git HEAD), "after" = the working tree.
// For 19 routes at phone, tablet and desktop: script errors, failed pictures, photo bytes downloaded, pf/ copies loaded,
// and phone screenshots at three scroll points (tests/out/ppc/<before|after>/...png) for the picture compare.
const { chromium } = require(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.dirname(__dirname), port = process.argv[2] || '8765', OUT = path.join(ROOT, 'tests/out/ppc'), ONLY_MODE = process.argv[3], ONLY_VP = process.argv[4];
const RF = path.join(OUT, 'results.json');
const HEAD = {}; for (const f of ['index.html', 'focus.json', 'focus-tall.json', 'focus-hero.json']) HEAD[f] = execSync('git show HEAD:' + f, { cwd: ROOT, maxBuffer: 1 << 28 });
const routes = ['#/', '#/lineup', '#/archive', '#/watch', '#/hoods', '#/stories', '#/tickets', '#/plan', '#/about', '#/getinv', '#/build', '#/presents', '#/built/', '#/2019', '#/2024', '#/hood/paddock', '#/page/bike-to-pickathon', '#/page/ada-info', '#/2019/artist/big-thief'];
const VPS = [{ n: 'phone', width: 390, height: 844, m: true }, { n: 'tablet', width: 820, height: 1180, m: true }, { n: 'desktop', width: 1440, height: 900, m: false }];
(async () => {
  let res = []; try { res = JSON.parse(fs.readFileSync(RF, 'utf8')); } catch (e) {}
  const b = await chromium.launch();
  for (const mode of ['before', 'after']) for (const vp of VPS) {
    if (!ONLY_MODE || mode !== ONLY_MODE || (ONLY_VP && vp.n !== ONLY_VP)) continue;
    res = res.filter(r => !(r.mode === mode && r.vp === vp.n));
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 2, isMobile: vp.m, hasTouch: vp.m, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} Math.random = (function () { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); });
    const p = await ctx.newPage();
    await p.route('**/*', r => { const u = new URL(r.request().url()); if (u.hostname !== '127.0.0.1') return r.abort();
      const f = decodeURIComponent(u.pathname.slice(1)) || 'index.html';
      if (mode === 'before' && HEAD[f]) return r.fulfill({ status: 200, body: HEAD[f], contentType: f.endsWith('.html') ? 'text/html' : 'application/json' });
      return r.continue(); });
    for (const route of routes) {
      const errs = [], bad = [], img = { bytes: 0, n: 0, pf: 0 };
      p.removeAllListeners('pageerror'); p.removeAllListeners('response'); p.removeAllListeners('requestfailed');
      p.on('pageerror', e => errs.push(String(e).slice(0, 140)));
      p.on('response', async r => { const u = r.url(); if (!/\.(jpe?g|webp|png)(\?|$)/i.test(u)) return; if (r.status() >= 400) bad.push(u); try { const h = await r.headerValue('content-length'); img.bytes += +h || (await r.body()).length; } catch (e) {} img.n++; if (/\/pf\//.test(u)) img.pf++; });
      p.on('requestfailed', r => { if (/\.(jpe?g|webp|png)/i.test(r.url())) bad.push(r.url()); });
      try {
        await p.goto(`http://127.0.0.1:${port}/` + route, { waitUntil: 'load', timeout: 30000 }); await p.waitForTimeout(1500);
        const shots = vp.n === 'phone' ? [0, 1.2, 2.4] : [];
        for (let i = 0; i < 10; i++) { await p.evaluate(() => { const s = document.getElementById('pk-scroll-phone') || document.scrollingElement; s.scrollTop += innerHeight * 0.9; window.scrollBy(0, innerHeight * 0.9); }); await p.waitForTimeout(250); }
        await p.evaluate(() => { const s = document.getElementById('pk-scroll-phone') || document.scrollingElement; s.scrollTop = 0; window.scrollTo(0, 0); }); await p.waitForTimeout(900);
        for (const k of shots) {
          await p.evaluate(k => { const s = document.getElementById('pk-scroll-phone') || document.scrollingElement; s.scrollTop = innerHeight * k; window.scrollTo(0, innerHeight * k); }, k); await p.waitForTimeout(900);
          const d = path.join(OUT, mode); fs.mkdirSync(d, { recursive: true });
          await p.screenshot({ path: path.join(d, route.replace(/[^a-z0-9]+/gi, '_') + '_' + k + '.png'), animations: 'disabled' });
        }
      } catch (e) { errs.push('load: ' + String(e).slice(0, 100)); }
      res.push({ mode, vp: vp.n, route, errs, bad: bad.length, kb: Math.round(img.bytes / 1024), pics: img.n, pf: img.pf });
    }
    await ctx.close();
  }
  await b.close(); fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(RF, JSON.stringify(res, null, 1));
  for (const vp of ['phone', 'tablet', 'desktop']) {
    const A = res.filter(r => r.mode === 'before' && r.vp === vp), B = res.filter(r => r.mode === 'after' && r.vp === vp);
    console.log(`${vp}: errors before ${A.reduce((s, r) => s + r.errs.length, 0)} after ${B.reduce((s, r) => s + r.errs.length, 0)}; failed pictures after ${B.reduce((s, r) => s + r.bad, 0)}; photo KB ${A.reduce((s, r) => s + r.kb, 0)} -> ${B.reduce((s, r) => s + r.kb, 0)}; pf copies loaded ${B.reduce((s, r) => s + r.pf, 0)}`);
  }
})();
