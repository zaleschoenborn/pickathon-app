// Which style rules are ever used? (Site Build, Dec 6 2026; Zale approved deleting old rules that never match.)
//   node tools/css_usage_crawl.js <port> <plan> <out.json>
// Serve an UNMINIFIED build on <port> (python3 tools/site_src.py build --no-min, served from a copy), so every inline <style> is exactly
// its src/blocks file and every used rule maps back to its source. Plans: "full" (every route at phone and desktop, season off),
// "seasons" (core routes in all four site states, phone and desktop), "sizes" (core routes at the other eight sizes), "app" (installed-app
// mode, phone and tablet). Each page is scrolled to the bottom and its common panels opened (More, Listen, search, a video, a sheet).
// Output: { "<block or page file>": ["rule selector text", ...] } of rules that matched at least once. Merge runs with tools/css_unused.py.
const { chromium } = require(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.dirname(__dirname), [port, plan, outFile] = process.argv.slice(2);
const data = Object.assign(JSON.parse(fs.readFileSync(path.join(ROOT, 'data.rt.json'), 'utf8')), fs.existsSync(path.join(ROOT, 'data.rt2.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data.rt2.json'), 'utf8')) : {});
const slug = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’‘`".]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const years = []; for (let y = 1999; y <= 2026; y++) if (y !== 2020) years.push(String(y));
const hoods = Object.keys(data.hoods || {}).map(h => '#/hood/' + slug((data.hoods[h] || {}).n || h));
const byYear = {}; (data.videos || []).forEach(v => { if (v.a && v.y && !/pickathon/i.test(v.a)) (byYear[v.y] = byYear[v.y] || []).push(v.a); });
const artists = Object.keys(byYear).sort().map(y => '#/' + y + '/artist/' + slug(byYear[y][0]));
const a27 = Object.keys(data.artists || {}).slice(0, 3).map(a => '#/artist/' + a);
const core = ['#/', '#/lineup', '#/archive', '#/archive/discoveries', '#/archive/legends', '#/archive/deep-cuts', '#/watch', '#/neighborhoods', '#/hood/woods',
  '#/tickets', '#/tickets/days', '#/tickets/who', '#/tickets/travel', '#/tickets/extras', '#/tickets/plan', '#/plan', '#/schedule', '#/mine', '#/2019/mine',
  '#/stories', '#/story/0', '#/build', '#/about-us', '#/get-involved', '#/search', '#/partners', '#/press', '#/presents', '#/account', '#/2019', '#/2006', '#/2019/artist/' + slug((byYear[2019] || [''])[0])];
const pages = Object.keys(data.pages || {}).slice(0, 14).map(k => '#/page/' + k);
const full = [...new Set(core.concat(years.map(y => '#/' + y), hoods, artists, a27, pages, ['#/story/1', '#/story/2', '#/built/']))];
const SIZES = { phone: [390, 844], desk: [1440, 900] };
const runs = {
  full: [['phone', 'off', 'tab', full], ['desk', 'off', 'tab', full]],
  seasons: ['lineup', 'sched', 'fest'].flatMap(s => [['phone', s, 'tab', core], ['desk', s, 'tab', core]]),
  sizes: [[360, 740], [430, 932], [844, 390], [820, 1180], [1180, 820], [1024, 768], [1280, 800], [1920, 1080]].map(z => [z, 'off', 'tab', core]),
  app: [['phone', 'off', 'app', core], [[820, 1180], 'off', 'app', core], ['phone', 'fest', 'app', core]],
}[plan];
(async () => {
  const b = await chromium.launch(); const used = {}; let n = 0;
  for (const [size, season, mode, routes] of runs) {
    const [w, h] = Array.isArray(size) ? size : SIZES[size];
    const ctx = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: w < 1100, isMobile: w < 1100 && w < h });
    const p = await ctx.newPage();
    await p.route('**/*', r => r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort());
    const c = await ctx.newCDPSession(p); await c.send('DOM.enable'); await c.send('CSS.enable');
    if (mode === 'app') await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'display-mode', value: 'standalone' }] });
    const sheets = {}; c.on('CSS.styleSheetAdded', e => { sheets[e.header.styleSheetId] = e.header; });
    await c.send('CSS.startRuleUsageTracking');
    const texts = {};
    async function harvest() {
      const d = await c.send('CSS.takeCoverageDelta');
      for (const u of d.coverage) {
        if (!u.used) continue;
        const hd = sheets[u.styleSheetId]; if (!hd) continue;
        if (!texts[u.styleSheetId]) { try { texts[u.styleSheetId] = (await c.send('CSS.getStyleSheetText', { styleSheetId: u.styleSheetId })).text; } catch (e) { texts[u.styleSheetId] = ''; } }
        const t = texts[u.styleSheetId]; const rule = t.slice(u.startOffset, u.endOffset); const sel = rule.slice(0, rule.indexOf('{')).trim();
        const key = hd.sourceURL && !hd.isInline ? hd.sourceURL.replace(/^.*?\/(pages\/[^?]+).*$/, '$1') : 'inline:' + t.length + ':' + t.slice(0, 80);
        (used[key] = used[key] || new Set()).add(sel);
      }
    }
    for (const r of routes) {
      try {
        await p.goto(`http://127.0.0.1:${port}/` + r, { waitUntil: 'load', timeout: 30000 });
        if (season !== 'off') await p.evaluate(s => { try { window.__pkApp && window.__pkApp.setState({ season: s }); } catch (e) {} }, season);
        await p.waitForTimeout(1500);
        for (let i = 0; i < 10; i++) { const more = await p.evaluate(() => { const s = document.getElementById('pk-scroll-phone') || document.scrollingElement; const y = s.scrollTop; s.scrollTop += innerHeight; window.scrollBy(0, innerHeight); return s.scrollTop !== y; }); await p.waitForTimeout(200); if (!more && i > 1) break; }
        // open the common panels: More menu, Listen, search, a video, a star, then close
        for (const sel of ['button[aria-label="More"]', 'button[aria-label^="Menu"]', 'button[aria-label^="Listen"]', 'button[aria-label^="Search"]', '[aria-label^="Play"]', '[aria-label^="Star"]', 'details > summary']) {
          try { const el = await p.$(sel); if (el && await el.isVisible()) { await el.click({ timeout: 1500 }); await p.waitForTimeout(500); await harvest(); await p.keyboard.press('Escape'); await p.waitForTimeout(200); } } catch (e) {}
        }
        await harvest(); n++; process.stdout.write('.');
      } catch (e) { process.stdout.write('E'); }
    }
    await ctx.close();
  }
  await b.close();
  const out = {}; Object.keys(used).forEach(k => out[k] = [...used[k]]);
  fs.writeFileSync(outFile, JSON.stringify(out));
  console.log('\n' + plan + ': pages ' + n + ', sheets ' + Object.keys(out).length + ', used rules ' + Object.values(out).reduce((a, v) => a + v.length, 0));
})();
