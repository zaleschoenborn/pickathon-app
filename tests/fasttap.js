/* Switching pages fast (Zale, Dec 25: "we could switch buttons pretty fast ... things can freeze up").
   Real taps on the bottom bar, first at a normal pace (every pair of tabs, both ways), then as fast as a thumb goes (180 ms apart).
   Fails: the page that ends up showing isn't the last tab tapped, a tap has no effect within 3 s, one freeze over 1 s, a script error, or a tab that stays dead afterwards.
   node tests/fasttap.js [--base=url] [--out=dir] [--cpu=4] [--bursts=6] [--modes=app,tab] */
const fs = require('fs'), path = require('path');
const pw = (() => { try { return require('playwright'); } catch (e) { return require('/opt/npm-tools/node_modules/playwright'); } })();
const IP = require('./lib/inpage'), F = require('./lib/fonts');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const OUT = arg('out', path.join(__dirname, 'out', 'fasttap')), CPU = +arg('cpu', 4);
let seed = 5; const rnd = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
const tabs = p => p.evaluate(() => { const n = [...document.querySelectorAll('nav')].filter(x => x.checkVisibility() && x.getBoundingClientRect().top > innerHeight * .7 && x.getBoundingClientRect().top < innerHeight)[0]; if (!n) return []; return [...n.querySelectorAll('button,a')].filter(b => b.checkVisibility()).map(b => { const r = b.getBoundingClientRect(); return { t: (b.innerText || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' '), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }).filter(b => b.t); });
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const B = arg('base', '') || (await require('./lib/serve')(path.join(__dirname, '..')))[1];
  const b = await pw.chromium.launch().catch(() => pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })); const bad = []; let n = 0;
  for (const mode of arg('modes', 'app').split(',')) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await c.addInitScript({ content: '(' + IP.initScript + ')("' + mode + '")' }); await c.addInitScript(() => { window.__LT = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__LT.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); });
    await F.route(c); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
    await p.goto(B); await p.waitForTimeout(5000); const T = (await tabs(p)).filter(t => !/^(tickets|more)$/i.test(t.t)); /* Tickets hides the bar, More opens a sheet: neither is a page to switch between */ console.log(mode, 'tabs:', T.map(x => x.t).join(' | ')); const home = {};
    const now = () => p.evaluate(() => performance.now()); const hash = () => p.evaluate(() => location.hash || '#/');
    const fail = async (what, d) => { bad.push({ mode, what, d }); console.log('FAIL', mode, what, d); await p.screenshot({ path: path.join(OUT, 'f' + bad.length + '.jpg'), type: 'jpeg', quality: 60 }).catch(() => {}); };
    for (const t of T) { await p.touchscreen.tap(t.x, t.y); await p.waitForTimeout(3500); home[t.t] = await hash(); } console.log('  addresses', JSON.stringify(home));
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    const names = T.filter(t => home[t.t] && T.filter(o => home[o.t] === home[t.t]).length === 1);
    const settle = async (want, label, t0) => { n++; let ok = false; for (let i = 0; i < 30 && !ok; i++) { ok = (await hash()) === want; if (!ok) await p.waitForTimeout(100); } if (!ok) return fail(label, 'shows ' + (await hash()) + ', expected ' + want); const lt = (await p.evaluate(t => window.__LT.filter(x => x[0] >= t), t0)).map(x => x[1]); const m = Math.max(0, ...lt); if (m > 1000) await fail(label, 'one freeze of ' + m + ' ms (processor ' + CPU + 'x slower)'); return m; };
    for (const a of names) for (const z of names) { if (a === z) continue; await p.touchscreen.tap(a.x, a.y); await p.waitForTimeout(1500); const t0 = await now(); await p.touchscreen.tap(z.x, z.y); await p.waitForTimeout(1500); await settle(home[z.t], a.t + ' > ' + z.t, t0); }
    for (let k = 0; k < +arg('bursts', 6); k++) { const t0 = await now(), seq = []; for (let i = 0; i < 10; i++) { let t; do t = names[rnd(names.length)]; while (seq.length && t.t === seq[seq.length - 1].t); seq.push(t); p.touchscreen.tap(t.x, t.y).catch(() => {}); await new Promise(r => setTimeout(r, 180)); } await p.waitForTimeout(3000); const m = await settle(home[seq[9].t], 'fast: ' + seq.map(x => x.t).join(' > '), t0); console.log('  burst', k, 'longest freeze', m); }
    for (const t of names) { const t0 = await now(); await p.touchscreen.tap(t.x, t.y); await p.waitForTimeout(1500); await settle(home[t.t], 'after the bursts, ' + t.t, t0); }
    if (errs.length) await fail('script errors', [...new Set(errs)].join(' ; ')); await c.close(); }
  fs.writeFileSync(path.join(OUT, 'fasttap.json'), JSON.stringify(bad, null, 1)); console.log('fasttap: ' + n + ' checks, ' + bad.length + ' problems'); process.exit(bad.length ? 3 : 0);
})();
