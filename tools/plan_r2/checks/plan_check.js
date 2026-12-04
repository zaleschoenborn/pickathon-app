// Plan your trip checks (Design: Plan Your Trip and About, Nov 17 2026).
// node tools/plan_r2/checks/plan_check.js [width=390] [outdir=/tmp/plan_shots]
// Serves this checkout with the Site QA kit's server and fonts, then walks each visitor state:
//   looking   : no picks, no order                -> three doors only (Dec 2): Getting here and home, Where you'll sleep, Life on the farm; doors chain arrive > sleep > farm > passes
//   picked    : passes picked on Tickets, not paid -> still the three doors; the plan card stays hidden until passes are in hand
//   bought    : passes in hand (pkMyPasses true)   -> plan card on top, then the three doors
//   shared    : opened from a friend's plan link   -> plan card on top with the link's three picks, then the doors
//   addon     : an add-on or patron order          -> no blank "How long", no "undefined"
// Exit code 1 if any expectation fails. Screenshots: <outdir>/<state>-<width>.png (full page) for Zale's review.
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const serve = require(ROOT + '/tests/lib/serve.js'), fonts = require(ROOT + '/tests/lib/fonts.js');
const W = +(process.argv[2] || 390), OUT = process.argv[3] || '/tmp/plan_shots';
fs.mkdirSync(OUT, { recursive: true });
const ORDER = (pass) => JSON.stringify({ pass, day: null, adult: 2, teen: 0, kid: 0, wed: false, sleep: 'tent', go: 'drive', car: 1, patron: false });
const LOOK = ['Sleep', 'Arrive', 'At the farm', 'Before you buy', 'Get ready', 'Going home'];
const PLAN = ['1 Before you buy', '2 Get ready', '3 Arrive', '4 Sleep', '5 At the farm', '6 Going home'];
let fails = 0; const bad = (m) => { fails++; console.log('  FAIL ' + m); };
(async () => {
  const [srv, base] = await serve(ROOT); const br = await chromium.launch();
  async function state(name, { order, has = false, hash = '#/plan', tap } = {}) {
    const ctx = await br.newContext({ viewport: { width: W, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block', hasTouch: W < 1100, isMobile: W < 700 });
    await fonts.route(ctx); const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', (e) => errs.push(String(e.message).slice(0, 120)));
    await ctx.addInitScript(([o, h]) => { try { if (o) localStorage.setItem('pk27order', o); window.pkMyPasses = () => h; } catch (x) {} }, [order || null, has]);
    await page.goto(base, { waitUntil: 'load' }); await page.waitForTimeout(1000);
    for (const b of await page.$$('button')) { if (/^decline$/i.test((await b.innerText().catch(() => '')).trim())) { await b.click().catch(() => {}); break; } }
    await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(2200);
    if (tap) { await page.click(tap); await page.waitForTimeout(800); }
    const r = await page.evaluate(() => { const inn = document.querySelector('.pl2 .pl-in'); const g = (q) => { const e = document.querySelector(q); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; };
      return { lead: inn && inn.getAttribute('data-lead'), cards: [...document.querySelectorAll('.pl2 .pl-sc')].map((c) => ((c.querySelector('.pl-sc-n') || {}).textContent ? c.querySelector('.pl-sc-n').textContent + ' ' : '') + c.querySelector('.pl-sc-k').textContent),
        len: (document.querySelector('#pl-len') || {}).value, doors: [...document.querySelectorAll('.pl2 .pl-door3-h')].filter((e) => e.offsetParent).map((e) => e.textContent), askShown: !!(document.querySelector('#pl-ask') && document.querySelector('#pl-ask').offsetParent), planShown: !!(document.querySelector('#pl-plan') && document.querySelector('#pl-plan').offsetParent), next: g('#pl-nt'), undef: /undefined/.test(document.body.innerText), side: document.documentElement.scrollWidth > innerWidth }; });
    console.log(name, JSON.stringify(r), errs.length ? 'ERR ' + errs.join(';') : '');
    if (errs.length) bad(name + ': script error');
    if (r.undef) bad(name + ': "undefined" on the page'); if (r.side) bad(name + ': sideways scroll');
    const full = await page.evaluate(() => { let m = 0; for (const e of document.querySelectorAll('*')) { const s = getComputedStyle(e).overflowY; if (/auto|scroll/.test(s) && e.scrollHeight > e.clientHeight + 20 && e.clientHeight > 300) m = Math.max(m, e.scrollHeight); } return m || document.documentElement.scrollHeight; });
    await page.setViewportSize({ width: W, height: Math.min(full + 60, 9000) }); await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, name + '-' + W + '.png') }); await page.setViewportSize({ width: W, height: 844 });
    return [ctx, page, r];
  }
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // Dec 3 21:49 (Zale): the hub is a question flow (who, days, stay, get here, then Your plan). A real order or a friend's link opens on Your plan.
  const fl = (pg) => pg.evaluate(() => { const f = document.querySelector('.pl2 #pl-flow'); const q = document.querySelector('.pl2 #pl-fl-q'); return { q: q ? q.textContent : '', cost: (document.querySelector('.pl2 .pl-cost-n') || {}).textContent || '', know: document.querySelectorAll('.pl2 .pl-know button').length, undef: /undefined|NaN/.test(f ? f.innerText : '') }; });
  let [c, p, r] = await state('looking'); let f = await fl(p); console.log('  flow', JSON.stringify(f));
  if (!/coming/i.test(f.q) || f.know !== 4) bad('looking: the flow opens on Who is coming, with four Know the drill links');
  await p.click('.pl2 [data-fl="who"]'); await p.waitForTimeout(300); for (const d of ['dfri', 'dsat', 'dsun']) { await p.click('.pl2 [data-fl="dd:' + d + '"]'); await p.waitForTimeout(150); }
  const that = await p.evaluate(() => (document.querySelector('.pl2 .pl-that-n') || {}).textContent || ''); console.log('  Fri to Sun is', that); if (!/3-Day/.test(that)) bad('day picker: Fri, Sat, Sun should name the 3-Day Pass');
  await p.click('.pl2 [data-fl="days"]'); await p.waitForTimeout(300);
  await p.click('.pl2 [data-fl="sleep:tent"]'); await p.waitForTimeout(300); if (!(await p.$('.pl2 .pl-how'))) bad('stay: a tap should show how it works before Next'); await p.click('.pl2 [data-fl="next2"]'); await p.waitForTimeout(300);
  await p.click('.pl2 [data-fl="go:bike"]'); await p.waitForTimeout(300); const pr = await p.evaluate(() => [...document.querySelectorAll('.pl2 .pl-ask-p')].map((e) => e.textContent)); console.log('  get-here prices', JSON.stringify(pr)); if (pr.length !== 4) bad('get here: every choice shows its price');
  await p.click('.pl2 [data-fl="go:drive"]'); await p.waitForTimeout(300); await p.click('.pl2 [data-fl="go:bike"]'); await p.waitForTimeout(300); await p.click('.pl2 [data-fl="next3"]'); await p.waitForTimeout(400);
  f = await fl(p); console.log('  plan', JSON.stringify(f)); if (!/your plan/i.test(f.q) || f.undef) bad('looking: four answers end on Your plan, nothing undefined');
  await p.click('.pl2 [data-fl="to:1"]'); await p.waitForTimeout(300); await p.click('.pl2 [data-fl="dd:dfri"]'); await p.waitForTimeout(150); await p.click('.pl2 [data-fl="dd:dsun"]'); await p.waitForTimeout(150); await p.click('.pl2 [data-fl="days"]'); await p.waitForTimeout(300);
  f = await fl(p); if (!/get here/i.test(f.q)) bad('one day: no camping, so the flow skips to How will you get here'); await p.click('.pl2 [data-fl="go:drive"]'); await p.waitForTimeout(300); await p.click('.pl2 [data-fl="next3"]'); await p.waitForTimeout(300); f = await fl(p); if (f.undef) bad('one day plan shows undefined');
  // the door pages still chain, and now skip the question the flow answered
  const mark = () => p.evaluate(() => { const m = document.querySelector('.pl2 .pl-h1'), n = document.querySelector('.pl2 .pl-nx'); return (m ? m.textContent : '-') + ' -> ' + (n ? n.textContent.trim() : '-'); });
  await p.click('.pl2 .pl-know [data-go="step:arrive"]'); await p.waitForTimeout(1000);
  const ans = await p.evaluate(() => (document.querySelector('.pl2 #pl-pickd') || {}).textContent || ''); console.log('  arrive opens on', ans); if (!/park/i.test(ans)) bad('arrive: should open on the answer from the flow (Drive and park)');
  const chain = [await mark()];
  for (let i = 0; i < 2; i++) { const q = await p.$('.pl2 .pl-ask-c:not([disabled])'); if (q) { await q.click(); await p.waitForTimeout(500); } await p.click('.pl2 .pl-nx'); await p.waitForTimeout(1000); chain.push(await mark()); }
  const q2 = await p.$('.pl2 .pl-ask-c:not([disabled])'); if (q2) { await q2.click(); await p.waitForTimeout(500); } chain[2] = await mark();
  console.log('  chain', chain.join(' | ')); if (!/passes and prices|your plan/i.test(chain[2])) bad('door chain should end at passes and prices');
  await c.close();
  [c, p, r] = await state('picked', { order: ORDER('p3') }); f = await fl(p); if (!/your plan/i.test(f.q) || !f.cost) bad('picked: a ticket order opens on Your plan with its cost'); await c.close();
  [c, p, r] = await state('bought', { order: ORDER('p4'), has: true }); f = await fl(p); if (!/your plan/i.test(f.q)) bad('bought: Your plan from the tickets'); await c.close();
  [c, p, r] = await state('shared', { hash: '#/plan?len=p4&sleep=tent&go=shuttle' }); f = await fl(p); if (!/your plan/i.test(f.q)) bad('shared: a friend\'s link opens on Your plan'); await c.close();
  [c, p, r] = await state('addon', { order: ORDER('none') }); f = await fl(p); if (f.undef) bad('addon: undefined on the page'); await c.close();
  await br.close(); srv.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
