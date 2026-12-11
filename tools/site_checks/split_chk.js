const serve = require('/home/claude/zaleschoenborn/pickathon-app/tests/lib/serve.js');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const [srv, base] = await serve(process.argv[2]); const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const out = [];
  async function run(w, h, start, then) { const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000, serviceWorkers: 'block' }); await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 100))); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push('c:' + m.text().slice(0, 100)); });
    await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
    await p.goto(base + start, { waitUntil: 'load' }); await p.waitForTimeout(4000);
    const info = await p.evaluate(() => { const D = (window.__pkApp || window.comp).state.data; return { stories: (D.stories || []).length, videos: (D.videos || []).length, archCT: (D.archCT || []).length, more: !!(window.__pkApp || window.comp).state.dataMore }; });
    for (const hs of then) { await p.evaluate(x => { location.hash = x; }, hs); await p.waitForTimeout(1500); }
    out.push([w + ' ' + start + ' -> ' + then.join(','), JSON.stringify(info), 'errors ' + errs.length, errs.slice(0, 2).join(' | ')]); await ctx.close(); }
  const R = ['#/stories', '#/archive', '#/lineup', '#/2019', '#/hoods', '#/hood/galaxy', '#/tickets', '#/info', '#/watch', '#/'];
  await run(390, 844, '#/', R); await run(1440, 900, '#/', R); await run(390, 844, '#/stories', ['#/']); await run(1440, 900, '#/archive', ['#/stories']);
  out.forEach(r => console.log(r.join(' | '))); await b.close(); srv.close(); })();
