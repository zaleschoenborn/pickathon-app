#!/usr/bin/env node
// Lists every picture on the Watch front page with the largest tile it fills (site_build-564). See tile_small.py.
const path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '..', '..', '..'), serve = require(path.join(ROOT, 'tests/lib/serve'));
let pw; for (const q of ['playwright', '/tmp/node_modules/playwright', '/opt/npm-tools/node_modules/playwright']) { try { pw = require(q); break; } catch (e) {} }
(async () => {
  const [srv, base] = await serve(ROOT), b = await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), all = {};
  for (const [W, H, m, d] of [[430, 932, true, 3], [820, 1180, true, 2], [1440, 900, false, 2], [1920, 1080, false, 1.5]]) {
    const c = await b.newContext({ viewport: { width: W, height: H }, isMobile: m, hasTouch: m, serviceWorkers: 'block' }), p = await c.newPage();
    await p.goto(base + '#/watch'); await p.waitForTimeout(6000);
    const L = await p.evaluate(() => { const o = []; const f = r => r.querySelectorAll('*').forEach(e => { if (e.shadowRoot) f(e.shadowRoot); if (e.tagName === 'IMG' && !e.closest('.sx-hero')) o.push([e.getAttribute('src') || '', e.offsetWidth, e.offsetHeight]); }); f(document); return o; });
    for (const [s, w, h] of L) { const k = s.replace(/^.*tools\/lineup_2027_r1\//, ''); if (/^img\/.*\.jpg$/.test(k) && w > 60) (all[k] = all[k] || []).push([w, h, d]); }
    await c.close();
  }
  fs.writeFileSync(path.join(__dirname, 'stream', 'watch_home_tiles.json'), JSON.stringify(all, null, 0).replace(/\]\],/g, ']],\n')); console.log(Object.keys(all).length, 'pictures'); await b.close(); srv.close(); process.exit(0);
})();
