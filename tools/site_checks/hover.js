const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  // desktop: no loop until hover
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} });
  let p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
  await p.goto('http://127.0.0.1:8765/#/', { waitUntil: 'load' }); await p.waitForTimeout(4000);
  await p.evaluate(() => document.querySelector('[data-h2="cards"]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(2000);
  console.log('mouse media', await p.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches));
  const before = await p.evaluate(() => [...document.querySelectorAll('video.h2-cc-pv')].filter(v => !v.paused).length);
  const box = await p.evaluate(() => { const r = document.querySelector('[data-h2="cards"]'); const kids = [...r.children]; const vis = kids.find(k => { const b = k.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }) || kids[0]; const c = vis.getBoundingClientRect(); return [c.x + c.width / 2, c.y + c.height / 2, kids.length, Math.round(c.x), Math.round(c.y)]; }); console.log('hover target', JSON.stringify(box), 'element at point', await p.evaluate(([x,y]) => { const e = document.elementFromPoint(x,y); return e ? e.tagName + '.' + e.className : 'none'; }, box));
  await p.mouse.move(box[0]-30, box[1]-30); await p.mouse.move(box[0], box[1], { steps: 8 }); await p.waitForTimeout(2500);
  const during = await p.evaluate(() => [...document.querySelectorAll('video.h2-cc-pv')].map(v => v.currentSrc.split('/').pop() + (v.paused ? ':paused' : ':playing')));
  await p.mouse.move(5, 5); await p.waitForTimeout(1200);
  const after = await p.evaluate(() => [...document.querySelectorAll('video.h2-cc-pv')].filter(v => !v.paused).length);
  console.log('desktop: playing before hover', before, '| on hover', JSON.stringify(during), '| after leaving', after, '| errors', errs.length); await ctx.close();
  await b.close(); })();
