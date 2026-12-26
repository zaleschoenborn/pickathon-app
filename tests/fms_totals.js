#!/usr/bin/env node
// Every mix of days, priced on the page with the test ticket system's feed (?fms=test), against that feed's own prices plus 5% (platform-41, Dec 26: whole dollars; Thu + Fri = 400.05).
//   node tests/fms_totals.js --feed=/tmp/onsale.json [--base=url]     exit 1 on a mismatch. Reads prices only: no order, hold or payment call ever leaves this test.
// The feed file is a saved GET of .../api/public/on-sale from the TEST system. Expected = the cheapest way to cover the days (single days, 2-Day, 3-Day or 4-Day pass) x 1.05.
const path = require('path'), fs = require('fs'), IP = require('./lib/inpage'), FONTS = require('./lib/fonts'), serve = require('./lib/serve');
let pw; for (const q of ['playwright', '/opt/npm-tools/node_modules/playwright']) { try { pw = require(q); break; } catch (e) {} }
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
(async () => {
  const feed = fs.readFileSync(arg('feed'), 'utf8'), P = Object.fromEntries(JSON.parse(feed).ticketTypes.map(t => [t.code, t.price.amount]));
  const [srv, base] = arg('base') ? [null, arg('base')] : await serve(path.join(__dirname, '..')), b = await pw.chromium.launch({ args: ['--no-sandbox'] }); let bad = 0, n = 0, calls = 0;
  const D = ['thu', 'fri', 'sat', 'sun'];
  for (let m = 1; m < 16; m++) {
    const days = D.filter((_, i) => m >> i & 1), c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await c.addInitScript({ content: '(' + IP.initScript + ')("tab")' }); await FONTS.route(c);
    await c.route(/pickathon\.com|railway\.app|stripe|paypal|squareup/, r => { if (/railway\.app.*on-sale/.test(r.request().url()) && r.request().method() === 'GET') { calls++; return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: feed }); } return r.abort(); });
    const p = await c.newPage(); await p.goto(base + '?fms=test#/tickets/days', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(4000);
    for (const d of days) { await p.evaluate(d => { const e = [...document.querySelectorAll('[data-a=day][data-id=d' + d + ']')].filter(x => x.checkVisibility()).pop(); if (e) e.click(); }, d); await p.waitForTimeout(600); }
    const got = await p.evaluate(() => { const e = [...document.querySelectorAll('[class*=bar],[class*=total],[data-a=cart]')].filter(x => x.checkVisibility()).map(x => (x.textContent.match(/\$[\d,]+(\.\d\d)?/) || [])[0]).filter(Boolean); return e.pop() || ''; });
    const PASS = [[['sat', 'sun'], P['2D']], [['fri', 'sat', 'sun'], P['3D']], [D, P['4D']], ...D.map(d => [[d], P[d.toUpperCase()]])]; // the passes cover fixed days: 2-Day is Sat + Sun, 3-Day Fri to Sun
    let min = Infinity; for (let k = 1; k < 1 << PASS.length; k++) { const u = PASS.filter((_, i) => k >> i & 1); if (days.every(d => u.some(x => x[0].includes(d)))) min = Math.min(min, u.reduce((s, x) => s + x[1], 0)); }
    const want = Math.round(min * 1.05) / 100, v = Math.abs(parseFloat(got.replace(/[$,]/g, '')) - want) < 0.006; n++; if (!v) bad++;
    console.log(`${v ? 'ok  ' : 'FAIL'} ${days.join('+')}: page ${got || 'no price'}, cheapest from the ticket system ${want.toFixed(2)}`); await c.close();
  }
  await b.close(); if (srv) srv.close(); console.log(`fms_totals: ${n - bad} of ${n} match; feed read ${calls} times`); process.exit(bad ? 1 : 0);
})();
