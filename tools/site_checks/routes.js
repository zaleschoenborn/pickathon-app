// Every page, live vs new (Site Build, Dec 8 2026). Opens each address at phone and desktop width in both copies of the site and compares
// the page's text and its script errors. Usage: node routes.js <liveDir> <newDir> [address ...]   (default: the list below)
// Exit 1 when any page differs. Math.random is seeded the same in both copies, so shuffled cards come out in the same order.
const serve = require('/home/claude/pickathon-app/tests/lib/serve.js');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ROUTES = ['/#/', '/#/tickets', '/#/lineup', '/#/2019', '/#/2018/artist/black-pumas', '/#/watch', '/#/neighborhoods', '/#/hood/paddock',
  '/#/plan', '/#/mine', '/#/schedule', '/#/search', '/#/stories', '/#/press', '/#/presents', '/#/partners', '/#/build', '/#/built/',
  '/#/about', '/#/account', '/#/page/traveling-to-pickathon', '/dist/sched/#/', '/dist/sched/#/schedule', '/dist/sched/#/mine', '/dist/sched/#/lineup'];
// Parts that are shuffled on every visit, so live and new can never match: left out of the comparison.
// Home's "Before they were big" cards; the neighborhood map and the Farm's "nearby" list (drawn as the map settles, so a name may be missing either side).
const SHUFFLED = '[data-h2="cards"], .pk-hm-m, .pkpl-near';
(async () => {
  const [live, neu] = process.argv.slice(2, 4).map(d => require('path').resolve(d)), list = process.argv.length > 4 ? process.argv.slice(4) : ROUTES;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const sites = [await serve(live), await serve(neu)]; let bad = 0;
  for (const u of list) for (const w of [390, 1440]) {
    const out = [];
    for (const [, base] of sites) {
      const ctx = await b.newContext({ viewport: { width: w, height: w < 1000 ? 844 : 900 }, isMobile: w < 1000, hasTouch: w < 1000, serviceWorkers: 'block' });
      await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} let x = 123456789; Math.random = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648); });
      const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 90)));
      await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
      await p.goto(base + u.replace(/^\//, ''), { waitUntil: 'load' }); await p.waitForTimeout(7000);
      let t = await p.evaluate(sel => { document.querySelectorAll(sel).forEach(e => e.remove()); return (document.getElementById('root') || document.body).innerText.replace(/\s+/g, ' '); }, SHUFFLED);
      out.push({ t, errs }); await ctx.close();
    }
    const same = out[0].t === out[1].t && out[0].errs.length === out[1].errs.length; if (!same) bad++;
    console.log((same ? 'same ' : 'DIFF ') + u + ' @' + w + (out[1].errs[0] ? '  error: ' + out[1].errs[0] : ''));
    if (!same) { let i = 0; while (i < out[0].t.length && out[0].t[i] === out[1].t[i]) i++; console.log('   live: ' + out[0].t.slice(Math.max(0, i - 40), i + 80)); console.log('   new:  ' + out[1].t.slice(Math.max(0, i - 40), i + 80)); }
  }
  console.log(bad ? bad + ' page(s) differ' : 'every page matches'); await b.close(); sites.forEach(([s]) => s.close && s.close()); process.exit(bad ? 1 : 0);
})();
