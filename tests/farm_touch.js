// Farm touch check (written by Design: Sitewide Rules for Site QA, Dec 25; Zale 11:11 and 12:07: "adding the holes").
//   node tests/farm_touch.js [--root=dir]           exit code 1 when a rule fails
// Rules: 1. a card that shows a handle answers a pull, up and back down. 2. it comes to rest after a small, cancelled or lost touch. 3. a guide still opens after each
// of those. 4. a cover's words never show, vanish and come back. Chrome's touch events only: not proof of how an iPhone behaves.
const path = require('path'), fs = require('fs'), IP = require('./lib/inpage'), FONTS = require('./lib/fonts'), serve = require('./lib/serve');
let pw; for (const q of ['playwright', '/opt/npm-tools/node_modules/playwright']) { try { pw = require(q); break; } catch (e) {} }
(async () => {
  const root = (process.argv.find(a => a.startsWith('--root=')) || '').slice(7) || path.join(__dirname, '..'), [srv, base] = await serve(root), chrome = '/usr/bin/google-chrome';
  const br = await pw.chromium.launch({ executablePath: fs.existsSync(chrome) ? chrome : undefined, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }); const bad = []; let n = 0;
  const ok = (c, m) => { n++; if (!c) bad.push(m); console.log((c ? 'ok    ' : 'FAIL  ') + m); };
  for (const [W, H] of [[390, 844], [360, 740]]) {
    const ctx = await br.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block' }); await ctx.addInitScript({ content: '(' + IP.initScript + ')("app")' }); await FONTS.route(ctx); const p = await ctx.newPage(), w = t => p.waitForTimeout(t);
    await p.goto(base, { waitUntil: 'domcontentloaded' }); await w(3500); await p.evaluate(IP.hook); await w(1500); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Decline'); if (b) b.click(); });
    const c = await ctx.newCDPSession(p), tp = (t, x, y) => c.send('Input.dispatchTouchEvent', { type: t, touchPoints: /End|Cancel/.test(t) ? [] : [{ x, y }] });
    const pull = async (x, y, dy, end) => { await tp('touchStart', x, y); for (let k = 1; k <= 10; k++) { await tp('touchMove', x, y + dy * k / 10); await w(20); } if (end) await tp(end); await w(end ? 1000 : 3000); };
    const go = async h => { await p.evaluate(() => { location.hash = '#/'; }); await w(900); await p.evaluate(h => { location.hash = h; }, h); await w(4500); };
    const card = () => p.evaluate(() => { const e = [...document.querySelectorAll('#pkgl .pkgl-card')].find(v => v.checkVisibility()); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), h: Math.round(b.height), x: b.left + b.width / 2, title: ((e.querySelector('.ds-gt') || {}).textContent || '').trim() }; });
    for (const h of ['woods', 'paddock', 'galaxy-barn', 'market']) { await go('#/hood/' + h); const a = await card(); if (!a) { ok(false, `${W} ${h}: no card`); continue; } await pull(a.x, a.top + 28, -240, 'touchEnd'); const b = await card(); ok(b && Math.abs(b.top - a.top) > 30, `${W} ${h}: its card answers a pull up (${a.top} to ${b && b.top})`); if (b) { await pull(b.x, b.top + 28, 200, 'touchEnd'); const d = await card(); ok(d && Math.abs(d.top - b.top) > 30, `${W} ${h}: the opened card answers a pull down (${b.top} to ${d && d.top})`); } }
    for (const end of ['touchEnd', 'touchCancel', null]) {
      await go('#/neighborhoods'); const a = await card(); await pull(a.x, a.top + 20, -110, end); const m = await card(); await w(400); const m2 = await card(); ok(m && m2 && m.top === m2.top, `${W} Farm front: at rest after a pull ending in ${end || 'nothing'}`);
      const q = await p.evaluate(() => { const e = [...document.querySelectorAll('#pkgl button')].find(x => x.textContent.trim() === 'Music' && x.checkVisibility()); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      if (!q) { ok(false, `${W} Farm front: no Music button`); continue; } if (!end) await tp('touchCancel'); await p.touchscreen.tap(q[0], q[1]); await w(1800); const t = await card(); ok(t && /music/i.test(t.title), `${W} Farm front: Music opens after that (${t && t.title})`);
    }
    /* Zale Dec 25 12:09: pulled up to the photo, a further swipe up opens the place with its schedule */
    await go('#/neighborhoods'); { let a = await card(); await pull(a.x, a.top + 20, -160, 'touchEnd'); const f = await p.evaluate(() => document.documentElement.classList.contains('pkgl-full')); await pull(W / 2, H * .45, -260, 'touchEnd'); await w(1200); const n = await p.evaluate(() => { const l = [...document.querySelectorAll('#pkgl .pkgl-list')].find(e => e.checkVisibility()); return { h: location.hash, top: l ? Math.round(l.getBoundingClientRect().top) : null }; }); ok(f && n.top != null && n.top < H * .6, `${W} Farm front: pulled up, a further swipe up opens the schedule (${JSON.stringify(n)})`); }
    await p.evaluate(() => { location.hash = '#/lineup'; }); await w(4000);
    for (const y of ['2024', '2019']) { await p.evaluate(() => { location.hash = '#/'; }); await w(1200); const s = await p.evaluate(y => new Promise(res => { const o = [], t0 = performance.now(), f = () => { const h = [...document.querySelectorAll('.lx-host')].find(x => x.getClientRects().length), op = h && h.shadowRoot && [...h.shadowRoot.querySelectorAll('.ss-op')].find(x => x.getClientRects().length); if (op) { const v = [...op.querySelectorAll('.ss-r .ssn')].some(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible' && getComputedStyle(op).visibility === 'visible'); if (!o.length || o[o.length - 1] !== v) o.push(v); } if (performance.now() - t0 < 1600) requestAnimationFrame(f); else res(o); }; window.__app.go('past', { y }); f(); }), y); ok(s.filter((v, i) => v && (!i || !s[i - 1])).length === 1, `${W} Pickathon ${y}: its names come in once (${s.join(' ')})`); }
    await ctx.close();
  }
  await br.close(); try { srv.close(); } catch (e) {} console.log(`${n - bad.length} of ${n} passed`); process.exit(bad.length ? 1 : 0);
})();
