const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [w, h, m] of [[390, 844, 1], [1440, 900, 0]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: !!m, hasTouch: !!m, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
    await p.goto('http://127.0.0.1:8765/#/', { waitUntil: 'load' }); await p.waitForTimeout(2500);
    await p.evaluate(() => document.querySelector('[data-h2="cards"]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(800);
    const out = [];
    for (let k = 0; k < 6; k++) {
      await p.evaluate(() => { const r = document.querySelector('[data-h2="cards"]'); r.scrollBy({ left: r.children[0].getBoundingClientRect().width + 12 }); }); await p.waitForTimeout(2600);
      out.push(await p.evaluate(() => { const v = document.querySelector('video.h2-cc-pv'); const c = v && v.closest('.h2-cc'); return v ? (v.currentSrc.split('/').pop() + (v.paused ? ':paused' : ':playing') + (c && c.classList.contains('h2-cc-live') ? '+shown' : '')) : 'none'; }));
      if (k === 2) await p.screenshot({ path: '/tmp/loop_' + w + '.png' });
    }
    console.log(w, out.join(' | '), '| errors', errs.length); await ctx.close(); }
  await b.close(); })();
