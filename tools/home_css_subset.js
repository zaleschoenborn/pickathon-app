// Part of tools/home_css_subset.py: asks the real Home which style rules it uses. node home_css_subset.js in.json out.json <repo>
const fs = require('fs'), path = require('path');
const [, , FIN, FOUT, ROOT] = process.argv;
const { chromium } = require(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const FONTS = require(path.join(ROOT, 'tests/lib/fonts.js')), IP = require(path.join(ROOT, 'tests/lib/inpage.js'));
const groups = JSON.parse(fs.readFileSync(FIN, 'utf8'));
const URL = 'http://127.0.0.1:8765/';
const html0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const CODES = ['4D','3D','PATRON','T4D','C4D','WED','2D','THU','FRI','SAT','SUN','THUP','FRIP','SATP','SUNP','WP','WPO','WS','WB','CCO','CC','RVO','RVOP','CVO','CVOP','CV','RV','FRID','SATB','SATH','SATD','SUNB','NP1','NP2','PLATE','CUP','COOZIE'];
const feed = (kind) => JSON.stringify({ event: { name: 'Pickathon 2027', code: 'PK27' }, ticketTypes: CODES.map((c, i) => ({ code: c, name: c, category: 'x', price: { amount: 12000 + i * 500, currency: 'USD' }, soldOut: kind === 'soldout' || (kind === 'some' && i % 3 === 0), remaining: kind === 'some' && i % 3 === 1 ? 4 : null })) });
const SEASONS = [null, { season: 'fest', today: '2027-08-06', standin: '2026' }, { season: 'lineup', today: '2027-01-13', standin: '' }, { season: 'off', today: '', standin: '' }, { season: 'sched', today: '2027-01-13', standin: '2026' }];
const FEEDS = ['normal', 'soldout', 'some', 'down'];
const SIZES = [[360, 800], [390, 844], [412, 823], [820, 1180], [1024, 768], [1440, 900], [800, 360]];
// every state is a (size, mode, season, feed)
const STATES = [];
SEASONS.forEach((s, si) => FEEDS.forEach((f) => STATES.push({ size: [390, 844], mode: 'tab', season: s, feed: f })));
SIZES.forEach((z) => ['tab', 'app'].forEach((m) => STATES.push({ size: z, mode: m, season: null, feed: 'normal' })));
const matched = {}; Object.keys(groups).forEach((g) => (matched[g] = new Set()));
const cand = []; Object.entries(groups).forEach(([g, ids]) => Object.entries(ids).forEach(([id, sel]) => cand.push([g, id, sel])));
// in the page: which candidate selectors match something now (dynamic pseudo-classes are ignored, so tap-only rules count)
const SNAP = (list) => {
  const dyn = /:{1,2}(hover|focus|focus-visible|focus-within|active|visited|link|any-link|target|checked|disabled|enabled|selection|placeholder-shown|placeholder|before|after|first-line|first-letter|backdrop|fullscreen|autofill|-webkit-[\w-]+|-moz-[\w-]+|-ms-[\w-]+)(\([^)]*\))?/g;
  const top = (t) => { const o = []; let d = 0, c = ''; for (const ch of t) { if (ch === '(' || ch === '[') d++; else if (ch === ')' || ch === ']') d--; if (ch === ',' && !d) { o.push(c); c = ''; } else c += ch; } o.push(c); return o.map((x) => x.trim()).filter(Boolean); };
  const hit = [];
  for (const [g, id, sel] of list) {
    let ok = false;
    for (const one of top(sel)) { let q = one.replace(dyn, ''); if (!q.trim() || /[>+~(]\s*$/.test(q) || /^\s*[>+~]/.test(q)) q = q.trim() || '*'; try { if (document.querySelector(q)) { ok = true; break; } } catch (e) { ok = true; break; } }
    if (ok) hit.push(id + '|' + g);
  }
  return hit;
};
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  let n = 0;
  for (const st of STATES) {
    n++;
    const ctx = await b.newContext({ viewport: { width: st.size[0], height: st.size[1] }, serviceWorkers: 'block', isMobile: st.size[0] < 700, hasTouch: st.size[0] < 1000 });
    await ctx.addInitScript({ content: '(' + IP.initScript + ')(' + JSON.stringify(st.mode) + ')' });
    await FONTS.route(ctx, () => {});
    await ctx.route(/fms\.pickathon\.com\/api\/public\/on-sale/, (r) => st.feed === 'down' ? r.fulfill({ status: 500, body: 'down' }) : r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: feed(st.feed) }));
    if (st.season) await ctx.route(URL, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: html0.replace(/window\.__pkMode=\{[^}]*\}/, 'window.__pkMode=' + JSON.stringify(st.season)) }));
    const pg = await ctx.newPage();
    const left = () => cand.filter(([g, id]) => !matched[g].has(id));
    const snap = async () => { const hits = await pg.evaluate(SNAP, left()).catch(() => []); hits.forEach((h) => { const [id, g] = h.split('|'); matched[g].add(id); }); };
    try {
      await pg.goto(URL, { waitUntil: 'load' }); await pg.waitForTimeout(3500);
      const sc = () => pg.evaluate(() => document.getElementById('pk-scroll-phone') || document.getElementById('pk-scroll-desk') || document.scrollingElement);
      for (let y = 0; y < 16000; y += 450) { await pg.evaluate((y) => { const m = document.getElementById('pk-scroll-phone') || document.getElementById('pk-scroll-desk'); if (m) m.scrollTop = y; window.scrollTo(0, y); }, y); await pg.waitForTimeout(160); if (y % 1350 === 0) await snap(); }
      await pg.waitForTimeout(1500); await snap();
      // use the day picker: tap day tiles one after another (selected, unavailable, summary and warning states appear)
      const tiles = await pg.$$('#tk7 .t8-day, #tk7 .t7-tile, #tk7 [class*="t7-"] button, #tk7 [class*="t8-"] button'); /* Dec 18: Home's ticket section is step one (t8 tiles), design_home */
      for (let i = 0; i < Math.min(tiles.length, 9); i++) { try { await tiles[i].scrollIntoViewIfNeeded({ timeout: 1500 }); await tiles[i].click({ timeout: 1500, force: true }); await pg.waitForTimeout(250); await snap(); } catch (e) {} }
      // open the Menu sheet (phone browser) so its styles, which live in the Plan group, count as used
      try { const mn = pg.locator("button[aria-label='Menu']:visible").first(); if (await mn.count()) { await mn.click({ timeout: 1500, force: true }); await pg.waitForTimeout(900); await snap(); } } catch (e) {}
    } catch (e) { console.log('state failed', JSON.stringify(st), String(e.message).split('\n')[0]); }
    await snap().catch(() => {});
    await ctx.close();
    console.log('state ' + n + '/' + STATES.length, JSON.stringify({ s: st.size.join('x'), m: st.mode, season: st.season && st.season.season, feed: st.feed }), Object.entries(matched).map(([g, s]) => g + ':' + s.size).join(' '));
  }
  await b.close();
  const out = {}; Object.keys(matched).forEach((g) => (out[g] = [...matched[g]]));
  fs.writeFileSync(FOUT, JSON.stringify(out));
})();
