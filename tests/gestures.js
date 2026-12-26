#!/usr/bin/env node
// Touch check: pulls, swipes, cancels, turns and skips on the phone player, then a random walk.
//   node tests/gestures.js [--out=dir] [--modes=tab,app] [--steps=110] [--seeds=7,21] [--quick]
// Built from Design: Sitewide Rules' scripts p1, s1, r1, n1, h5 and walk (Dec 24), with pass/fail rules added.
// Fails when: the player stops part way, does not answer, moves sideways on a pull, jerks back and forth while
// settling, a small or cancelled touch changes the film, a swipe or Next does not move one episode, a film stalls,
// or turning the phone loses the film. Needs player.vimeo.com; if films cannot load, film checks say "not checked".
// Real touch events only exist in Chrome's engine, so this is not proof of how an iPhone behaves.
const path = require('path'), fs = require('fs');
let pw; for (const p of ['playwright', '/opt/npm-tools/node_modules/playwright']) { try { pw = require(p); break; } catch (e) {} }
const IP = require('./lib/inpage'), FONTS = require('./lib/fonts'), serve = require('./lib/serve');
const arg = (k, d) => { const a = process.argv.find((x) => x === '--' + k || x.startsWith('--' + k + '=')); return a ? (a.includes('=') ? a.split('=').slice(1).join('=') : true) : d; };
const QUICK = !!arg('quick'), OUT = path.resolve(arg('out', path.join(__dirname, 'out', 'gestures'))); fs.mkdirSync(path.join(OUT, 'shots', 'fail', 'gestures'), { recursive: true });
const log = (s) => { const l = new Date().toTimeString().slice(0, 8) + ' gestures ' + s; console.log(l); fs.appendFileSync(path.join(OUT, 'log.txt'), l + '\n'); };

// in-page helpers
const HOST = () => { const h = [...document.querySelectorAll('.lx-host')].find((x) => x.getClientRects().length); return h && h.shadowRoot; };
const ST = () => {
  const o = document.querySelector('.pk-vo'); if (!o) return { gone: true };
  const vis = (e) => !!e && e.checkVisibility(); const g = [...o.querySelectorAll('h2.ds-gt')].find(vis) || o.querySelector('h2.ds-gt'); const fr = o.querySelector('.pk-vo-fr'); const r = fr && fr.getBoundingClientRect(); const v = o.querySelector('video.pk-vo-nv');
  const kk = [...o.querySelectorAll('button.kk')].filter(vis).map((e) => (e.getAttribute('aria-label') || e.textContent).trim())[0] || '';
  return { sy: Math.round(parseFloat(o.style.getPropertyValue('--sy')) || 0), H: o.clientHeight, dock: o.classList.contains('pk-vo-dock'), land: o.classList.contains('pk-vo-land'), name: g ? g.textContent.trim() : '', kk, ep: +((kk.match(/^(\d+) of/) || kk.match(/Episode (\d+)/) || [])[1] || 0),
    top: r ? Math.round(r.top) : null, left: r ? Math.round(r.left) : null, w: r ? Math.round(r.width) : null, peek: o.querySelectorAll('.pk-gb-peek').length,
    yt: [...o.querySelectorAll('iframe')].filter((f) => f.getBoundingClientRect().width > 50 && !f.classList.contains('pk-vo-park')).map((f) => (f.src.match(/embed\/([\w-]+)|video\/(\d+)/) || []).slice(1).filter(Boolean)[0])[0] || null, // YouTube films: which one, not whether it is moving
    film: v && !v.classList.contains('pk-vo-park') ? (v.currentSrc.match(/\/(\d{6,})/) || [])[1] || v.currentSrc.slice(0, 40) : null, t: v ? +v.currentTime.toFixed(2) : null, dur: v ? v.duration || 0 : 0, paused: v ? v.paused : null };
};
// record the player's position every frame for ms
const TRACE = (ms) => new Promise((res) => { const o = document.querySelector('.pk-vo'), fr = o && o.querySelector('.pk-vo-fr'), out = [], t0 = performance.now(); const f = () => { const r = fr && fr.getBoundingClientRect(); if (r) out.push([Math.round(performance.now() - t0), Math.round(r.left * 2) / 2, Math.round(r.top * 2) / 2]); performance.now() - t0 < ms ? requestAnimationFrame(f) : res(out); }; f(); });
function jerk(tr) { // changes of direction of more than 6 px, per axis, and when it came to rest
  const turns = (i) => { let n = 0, dir = 0, ref = tr.length ? tr[0][i] : 0; for (const p of tr) { const d = p[i] - ref; if (Math.abs(d) > 6) { const s = Math.sign(d); if (dir && s !== dir) n++; dir = s; ref = p[i]; } else if (dir && Math.sign(d) === dir) ref = p[i]; } return n; };
  const end = tr[tr.length - 1] || [0, 0, 0]; let rest = 0; for (const p of tr) if (Math.abs(p[1] - end[1]) > 1 || Math.abs(p[2] - end[2]) > 1) rest = p[0]; return { x: turns(1), y: turns(2), rest };
}

async function session(browser, base, mode, sink) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript({ content: '(' + IP.initScript + ')("' + mode + '")' }); await FONTS.route(ctx);
  let p, cdp, errs; const wait = (ms) => p.waitForTimeout(ms); const st = () => p.evaluate(ST);
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const fresh = async () => { if (p) await p.close().catch(() => {}); p = await ctx.newPage(); cdp = await ctx.newCDPSession(p); errs = []; p.on('pageerror', (e) => errs.push(String(e.message).split('\n')[0].slice(0, 100) + ' @ ' + ((String(e.stack).match(/https?:\/\/[^\s)]+/) || [''])[0]).replace(/^https?:\/\/[^/]+\//, '')));
    await p.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 }); await wait(2500); await p.evaluate(IP.hook); await p.evaluate(() => { const b = [...document.querySelectorAll('[aria-label="Cookie choices"] button')].find((x) => /decline/i.test(x.textContent)); if (b) b.click(); }); await wait(800); };
  const open = async () => { // Watch -> Woods Stage -> its third episode (a middle one, so both swipes have somewhere to go)
    await p.evaluate(() => { window.__app.reset('home'); window.__app.go('watch'); }); await wait(3500);
    await p.evaluate('(' + (() => { const r = window.__qH(); const t = [...r.querySelectorAll('.sx-stg')].find((e) => /Woods/.test(e.textContent)); (t.querySelector('.sx-tb') || t).click(); }) + ')()');
    await wait(2500); { const s = await st(); if (s.gone || s.dock) await p.evaluate(() => { const r = window.__qH(); const b = [...r.querySelectorAll('.sx-er')].filter((e) => e.checkVisibility()); (b.find((e) => /Sharon Van Etten/.test(e.getAttribute('aria-label') || '')) || b[2] || b[0]).click(); }); /* one named Vimeo film: the row order changes per visit */ }
    await wait(6000); };
  const start = async () => { await fresh(); await p.evaluate('window.__qH = ' + HOST); await open(); };
  const drag = async (x0, y0, x1, y1, o = {}) => { const n = o.n || 10; await T('touchStart', [{ x: x0, y: y0 }]); for (let k = 1; k <= n; k++) { await T('touchMove', [{ x: x0 + (x1 - x0) * k / n, y: y0 + (y1 - y0) * k / n }]); if (o.ms !== 0) await wait(o.ms || 18); } if (o.hold) return; await T(o.end || 'touchEnd', []); };
  const tap = async (x, y) => { await T('touchStart', [{ x, y }]); await T('touchEnd', []); };
  const fail = async (step, m, s) => { const f = 'fail/gestures/' + mode + '-' + step.replace(/[^a-z0-9]+/gi, '-').slice(0, 50) + '.jpg'; await p.screenshot({ type: 'jpeg', quality: 60, path: path.join(OUT, 'shots', f) }).catch(() => {}); sink.issues.push({ id: 'touch: ' + step, kind: 'gesture', size: '390x844', mode, c: 'touch', m, s: s ? JSON.stringify(s) : '', shot: f }); log(mode + ' FAIL ' + step + ': ' + m + (s ? ' ' + JSON.stringify(s) : '')); };
  const ok = (step, x) => log(mode + ' ok   ' + step + (x ? '  ' + x : ''));
  // after any gesture: at rest, fully up or fully in the bar, nothing left over, no back-and-forth
  const settle = async (step, want, tr) => { const s = await st(), why = [];
    if (s.gone) why.push('the player disappeared'); else { if (!s.dock && s.sy !== 0) why.push('stopped part way (' + s.sy + 'px)'); if (!s.dock && !s.land && (s.top !== 0 || s.left !== 0 || s.w !== 390)) why.push('video sits at ' + s.left + ',' + s.top + ' and is ' + s.w + 'px wide'); if (s.peek) why.push('the next card was left on screen'); if (want === 'up' && s.dock) why.push('went to the bar; it should have come back up'); if (want === 'bar' && !s.dock) why.push('did not go down to the bar'); }
    if (tr && tr.length) { const j = jerk(tr); if (j.x > 1 || j.y > 1) why.push('jerked back and forth while settling (' + j.x + ' sideways, ' + j.y + ' up and down)'); if (j.rest > 1000) why.push('took ' + (j.rest / 1000).toFixed(1) + ' s to come to rest'); }
    sink.checked++; if (why.length) await fail(step, why.join('; '), s); else ok(step, (s.kk || '').slice(0, 40)); return s; };
  const after = async (ms) => { const tr = await p.evaluate(TRACE, 1500); if (ms > 1500) await wait(ms - 1500); return tr; };
  const back = async () => { const s = await st(); if (s.gone) return open(); if (s.dock) { await tap(140, 735); await wait(1500); if ((await st()).dock) await open(); } };

  await start(); const s0 = await st();
  if (s0.gone) { await fail('open the player', 'tapping an episode on the Woods Stage page did not open the player'); await ctx.close(); return; }
  sink.checked++; const live = !!s0.film && s0.t > 0; ok('open the player', JSON.stringify(s0)); if (!live) log(mode + ' note: film not playing at the start (film checks: not checked)');
  // pulls
  await drag(200, 110, 200, 290, { hold: 1 }); await wait(200); const held = await st(); sink.checked++;
  if (held.top < 90) await fail('pull down, held', 'the player did not follow the finger: pulled 180px, moved ' + held.top + 'px', held); else ok('pull down, held', 'moved ' + held.top);
  await T('touchMove', [{ x: 330, y: 300 }]); await wait(200); const sideways = await st(); sink.checked++; if (Math.abs(sideways.left) > 4) await fail('pull down then sideways, held', 'the player slid sideways ' + sideways.left + 'px during a downward pull', sideways); else ok('pull down then sideways, held');
  await T('touchEnd', []); let tr = await after(1500); await settle('short pull let go', 'up', tr); await back();
  await drag(200, 110, 290, 300); tr = await after(1500); await settle('diagonal pull', null, tr); await back();
  await drag(200, 110, 200, 420, { end: 'touchCancel' }); tr = await after(1500); await settle('pull cancelled by the phone', null, tr); await back();
  await drag(200, 110, 200, 440); tr = await after(1800); await settle('long pull', 'bar', tr);
  await tap(140, 735); tr = await after(1800); await settle('tap the bar', 'up', tr);
  await drag(200, 110, 200, 440); await wait(1600); await drag(195, 735, 195, 300); tr = await after(1800); await settle('pull the bar up', 'up', tr); await back();
  await drag(200, 420, 200, 640); tr = await after(1500); await settle('pull on the text', null, tr); await back();
  // swipes
  const step = async (name, mv, want) => { const a = await st(); await mv(); tr = await after(3500); const b = await settle(name, 'up', tr); if (b.gone) return back(); sink.checked++; const same = a.kk === b.kk && a.name === b.name; if (want === 0 ? !same : same) await fail(name + ' (episode)', want === 0 ? 'changed the episode; it should have stayed' : 'did not change the episode', { from: a.kk || a.name, to: b.kk || b.name }); else if (want && a.ep && b.ep && b.ep - a.ep !== want) await fail(name + ' (episode)', 'moved ' + (b.ep - a.ep) + ' episodes instead of ' + want, { from: a.kk, to: b.kk }); if (want && live) { sink.checked++; await wait(2500); const c = await st(); if (c.yt ? false : !c.film || c.paused || !(c.t > 0)) await fail(name + ' (film)', 'the new film is not playing 6 s later', c); } };
  await step('swipe left', () => drag(320, 420, 80, 420), 1); await step('swipe right', () => drag(80, 420, 320, 420), -1);
  await step('small swipe', () => drag(200, 420, 235, 420), 0); await step('swipe cancelled by the phone', () => drag(300, 420, 150, 420, { end: 'touchCancel' }), 0);
  if (!QUICK) { await step('two quick swipes left', async () => { await drag(320, 420, 80, 420, { n: 4, ms: 8 }); await wait(500); await drag(320, 420, 80, 420, { n: 4, ms: 8 }); }, null); }
  // end of a film, and Next
  if (live) { for (const how of ['film ends', 'Next button']) { const a = await st(); await p.evaluate((h) => { if (h === 'film ends') { const v = document.querySelector('video.pk-vo-nv'); if (v && v.duration) v.currentTime = v.duration - 2; } else { const b = [...document.querySelectorAll('.pk-vo button.nx')].find((e) => e.checkVisibility()); if (b) b.click(); } }, how); await wait(how === 'film ends' ? 9000 : 6000); const b = await st(); await wait(1500); const c = await st(); sink.checked++; if (b.gone) { await fail(how, 'the player disappeared'); await back(); } else if ((b.film || b.yt) === (a.film || a.yt)) await fail(how, 'did not move on to another film', { from: a.kk, to: b.kk }); else if (!c.yt && !(c.t > b.t)) await fail(how, 'the next film is stalled (' + c.t + ' s, ' + (c.paused ? 'paused' : 'not paused') + ')', c); else ok(how, a.kk + ' -> ' + b.kk); } }
  // pause must not freeze the player
  if (live && !(await st()).yt) { const pp = () => p.evaluate(() => { const v = document.querySelector('video.pk-vo-nv'); const b = [...document.querySelectorAll('.pk-vo button.pp, .pk-vo button.gplay')].find((e) => e.checkVisibility()); if (b) b.click(); else if (v) v.paused ? v.play() : v.pause(); return !!b; }); const had = await pp(); await wait(1200); const a = await st(); sink.checked++; if (!a.paused) await fail('pause', had ? 'the pause button did not pause the film' : 'no pause button is visible', a); await drag(200, 110, 200, 440); await wait(1600); await settle('pull down while paused', 'bar'); await tap(140, 735); await wait(1600); await settle('bring back while paused', 'up'); await back(); const z = await st(); if (z.paused) await pp(); await wait(2500); const c = await st(); sink.checked++; if (c.paused) await fail('play after pause', 'the film did not start again', c); else ok('pause and play'); }
  // Dec 24, build 5836: pause with the notes scrolled, pull down, tap back up, and every later pull was dead
  if (live && !(await st()).yt) { await start(); await drag(200, 640, 200, 300); await wait(1500);
    const set = (want) => p.evaluate((w) => { const v = document.querySelector('video.pk-vo-nv'); if (!v || v.paused === w) return; const b = [...document.querySelectorAll('.pk-vo button.pp')].find((e) => e.checkVisibility()); if (b) b.click(); else w ? v.pause() : v.play(); }, want);
    await set(true); await wait(900); if (!(await st()).paused) { log(mode + ' note: could not pause, paused-pull check not run'); } else { let dead = 0, tries = 0; for (const x of [200, 200, 50, 200]) { tries++; await drag(x, 100, x, 500, { n: 6 }); await wait(1800); if ((await st()).dock) { await tap(140, 735); await wait(1700); } else dead++; }
    sink.checked++; if (dead) await fail('pull down while paused with the notes scrolled', dead + ' of ' + tries + ' pulls did nothing', await st()); else ok('pull down while paused with the notes scrolled', tries + ' of ' + tries); }
    await start(); }
  // turn the phone
  const turn = async (w, h, land) => { await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true, screenOrientation: land ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 } }); await p.setViewportSize({ width: w, height: h }); };
  { const a = await st(); await turn(844, 390, true); await wait(2500); const b = await st(); await turn(390, 844, false); tr = await after(2500); const c = await settle('turn sideways and back', 'up', tr); sink.checked++; if (b.gone || c.gone) await fail('turn the phone', 'the player disappeared'); else { if (a.film && !a.yt && (b.film !== a.film || c.film !== a.film)) await fail('turn the phone', 'the film changed', { a: a.film, b: b.film, c: c.film }); else if (live && !a.yt && !(c.t > a.t)) await fail('turn the phone', 'the film did not keep running', { before: a.t, sideways: b.t, after: c.t }); if (b.w && b.w < 600 && !b.dock) await fail('turn the phone', 'sideways, the film is only ' + b.w + 'px wide on an 844px screen', b); } }
  errs.forEach((m) => sink.issues.push({ id: 'touch: script', kind: 'gesture', size: '390x844', mode, c: 'script', m: 'script error: ' + m, s: '', shot: '' })); if (errs.length) log(mode + ' script errors: ' + JSON.stringify([...new Set(errs)]));

  // random walk: after every move the player must be at rest and still answer
  const STEPS = +arg('steps', QUICK ? 40 : 110);
  for (const seed0 of String(arg('seeds', QUICK ? '7' : '7,21')).split(',')) {
    await start(); let seed = +seed0, bad = 0; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296, ri = (a, b) => Math.floor(a + rnd() * (b - a + 1));
    const acts = { 'pull': () => drag(ri(60, 330), ri(60, 180), ri(60, 330), ri(200, 700), { n: ri(3, 12), ms: 0 }), 'pull on text': () => drag(ri(40, 350), ri(300, 520), ri(40, 350), ri(540, 800), { n: ri(3, 12), ms: 0 }), 'short pull': () => drag(200, ri(60, 400), 200 + ri(-30, 30), ri(75, 490), { n: ri(2, 6), ms: 0 }), 'swipe left': () => drag(ri(250, 370), ri(80, 600), ri(20, 120), ri(80, 600), { n: ri(3, 10), ms: 0 }), 'swipe right': () => drag(ri(20, 120), ri(80, 600), ri(250, 370), ri(80, 600), { n: ri(3, 10), ms: 0 }), 'cancelled pull': () => drag(200, ri(60, 400), 200, ri(420, 700), { n: ri(3, 8), ms: 0, end: 'touchCancel' }), 'cancelled swipe': () => drag(300, ri(80, 500), 80, ri(80, 500), { n: ri(3, 8), ms: 0, end: 'touchCancel' }), 'tap the bar': () => tap(ri(90, 220), 735), 'pull the bar up': () => drag(195, 735, 195 + ri(-40, 40), ri(150, 600), { n: ri(3, 10), ms: 0 }), 'tap the video': () => tap(ri(60, 330), ri(70, 190)), 'play or pause': () => tap(303, 738), 'scroll up': () => drag(200, 600, 200, ri(200, 450), { n: ri(3, 8), ms: 0 }), 'down then up fast': async () => { await drag(200, 100, 200, 420, { n: 3, ms: 0 }); await drag(200, 735, 200, 300, { n: 3, ms: 0 }); }, 'down then swipe fast': async () => { await drag(200, 100, 200, 300, { n: 3, ms: 0 }); await drag(300, 300, 60, 300, { n: 3, ms: 0 }); }, 'turn and back': async () => { await turn(844, 390, true); await wait(1500); await turn(390, 844, false); } };
    const names = Object.keys(acts);
    for (let k = 0; k < STEPS; k++) { const a = names[ri(0, names.length - 1)]; const pre = await st(); try { await acts[a](); } catch (e) {} await wait(1700); let s = await st(); const why = []; sink.checked++;
      if (s.gone) why.push('the player disappeared'); else { if (!s.dock && s.sy !== 0) { await wait(900); s = await st(); if (!s.dock && s.sy !== 0) why.push('stopped part way (' + s.sy + 'px)'); } if (s.peek) why.push('the next card was left on screen'); if (s.land) why.push('stuck in the sideways layout'); if (!s.dock && (s.top !== 0 || s.left !== 0 || s.w !== 390)) why.push('video sits at ' + s.left + ',' + s.top + ', ' + s.w + 'px wide'); if (!s.name) why.push('no name shown'); }
      if (why.length) { bad++; if (bad <= 6) await fail('walk ' + seed0 + ' step ' + k + ' after ' + a, why.join('; '), { was: pre.dock ? 'bar' : 'up', now: s }); await start(); }
      else if (k % 15 === 14) { if (!s.dock) { await drag(200, 100, 200, 500, { n: 6 }); await wait(1600); if (!(await st()).dock) { bad++; await fail('walk ' + seed0 + ' step ' + k + ' still answers', 'a 400px pull did not put it in the bar', await st()); await start(); continue; } } await tap(150, 735); await wait(1600); const z = await st(); if (z.dock || z.gone) { bad++; await fail('walk ' + seed0 + ' step ' + k + ' still answers', 'a tap on the bar did not bring it up', z); await start(); } } }
    log(mode + ' walk seed ' + seed0 + ': ' + STEPS + ' moves, ' + bad + ' problems');
  }
  await ctx.close();
}

(async () => {
  let server, base = arg('base'); if (!base) [server, base] = await serve(path.resolve(__dirname, '..')); if (!base.endsWith('/')) base += '/';
  const t0 = Date.now(); const chrome = '/usr/bin/google-chrome'; // plays the films' video format; the bundled Chromium may not
  const browser = await pw.chromium.launch({ executablePath: fs.existsSync(chrome) ? chrome : undefined, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const sink = { issues: [], checked: 0 }, modes = String(arg('modes', QUICK ? 'app' : 'tab,app')).split(',');
  for (const m of modes) await session(browser, base, m, sink).catch((e) => { log(m + ' test crashed: ' + String(e.stack || e).slice(0, 300)); sink.issues.push({ id: 'touch: crash', kind: 'gesture', size: '390x844', mode: m, c: 'touch', m: 'touch test crashed: ' + String(e.message).split('\n')[0].slice(0, 120), s: '', shot: '' }); });
  await browser.close(); if (server) server.close(); const mins = Math.round((Date.now() - t0) / 60000);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ run: 'gestures', base, quick: QUICK, sizes: [], modes, targets: [], zoom: {}, skips: [], checked: sink.checked, mins, issues: sink.issues }));
  log('done in ' + mins + ' min: ' + sink.checked + ' checks, ' + sink.issues.length + ' problems'); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
