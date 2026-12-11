const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  for (const [w, h, m] of [[390, 844, 1], [1440, 900, 0]]) { const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: !!m, hasTouch: !!m, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const bad = []; p.on('response', r => { if (r.status() >= 400 && /127\.0\.0\.1/.test(r.url())) bad.push(r.status() + ' ' + r.url().split('/').pop()); });
    await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
    for (const hs of ['#/archive', '#/', '#/lineup', '#/hoods']) { await p.goto('http://127.0.0.1:8765/' + hs, { waitUntil: 'load' }); await p.waitForTimeout(3500); for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(300); } }
    await p.goto('http://127.0.0.1:8765/#/archive', { waitUntil: 'load' }); await p.waitForTimeout(3500); await p.screenshot({ path: '/tmp/watch_' + w + '.png' });
    console.log(w, 'script errors', errs.length, errs.slice(0, 2).join(' | '), '| failed files', bad.length, bad.slice(0, 4).join(', ')); await ctx.close(); }
  await b.close(); })();
