// Flows that depend on page code loading late (Dec 8 code split), live vs new. Usage: node flows.js <liveDir> <newDir>
const serve = require('/home/claude/pickathon-app/tests/lib/serve.js');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const pack = o => Buffer.from(unescape(encodeURIComponent(JSON.stringify(o))), 'binary').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const GIFT = pack({ f: 'Fern', to: 'Jules', em: 'jules@example.com', p: '3-Day Pass', note: 'Happy birthday' });
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  async function run(dir) { const [srv, base] = await serve(dir); const out = {};
    async function page(w, start, fn) { const ctx = await b.newContext({ viewport: { width: w, height: w < 1000 ? 844 : 900 }, isMobile: w < 1000, hasTouch: w < 1000, serviceWorkers: 'block' });
      await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} });
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 100)));
      await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
      await p.goto(base + start, { waitUntil: 'load' }); let r; try { r = await fn(p); } catch (e) { r = 'FAIL ' + String(e).slice(0, 80); } await ctx.close(); return { r, errs: errs.length }; }
    const vis = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return 'none'; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return (r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none') ? 'shown' : 'hidden'; }, sel);
    out.moreEarlyPhone = await page(390, '#/', async p => { await p.waitForTimeout(2500); const btn = p.locator('#root nav[aria-label="App"] button', { hasText: 'More' }).first(); await btn.dispatchEvent('click'); await p.waitForTimeout(2500); return await vis(p, '.pl-scrim'); });
    out.moreDesk = await page(1440, '#/', async p => { await p.waitForTimeout(3000); const btn = p.locator('#root [data-more-wrap] > button').first(); await btn.click(); await p.waitForTimeout(2500); return await vis(p, '.pl-scrim'); });
    out.homeTickets = await page(390, '#/', async p => { await p.waitForTimeout(3000); await p.evaluate(() => { const m = document.querySelector('#pkh2 [data-tk2-lazy]') || document.getElementById('tk2'); if (m) m.scrollIntoView(); }); await p.waitForTimeout(4000); return await p.evaluate(() => { const t = document.getElementById('tk2'); return t ? 'tk2 children ' + t.children.length + ' text ' + (t.innerText || '').length : 'no tk2'; }); });
    out.ticketsPage = await page(390, '#/tickets', async p => { await p.waitForTimeout(5000); return await p.evaluate(() => { const t = document.getElementById('tk2'); return (t ? 'tk2 text ' + (t.innerText || '').length : 'no tk2') + ' tk7 ' + !!document.getElementById('tk7'); }); });
    out.gift = await page(390, '#/mine?gift=' + GIFT, async p => { await p.waitForTimeout(5000); return await p.evaluate(() => { const s = document.getElementById('pk-sheet'); return s ? 'sheet: ' + (s.innerText || '').replace(/\s+/g, ' ').slice(0, 70) : 'no sheet'; }); });
    out.planSignIn = await page(390, '#/plan', async p => { await p.waitForTimeout(5000); await p.evaluate(() => window.__pkAcct && window.__pkAcct.signIn()); await p.waitForTimeout(800); return await vis(p, '#pk-sheet'); });
    out.footerFill = await page(390, '#/stories', async p => { await p.waitForTimeout(5000); return await p.evaluate(() => { const f = document.getElementById('pl2-foot'), o = f && f.nextElementSibling; return 'short ' + (f ? f.children.length : -1) + ' old ' + (o && o.tagName === 'FOOTER' ? getComputedStyle(o).display : 'n/a'); }); });
    out.starTodo = await page(390, '#/', async p => { await p.waitForTimeout(2500); return await p.evaluate(() => { const r = { k: 'test|x', t: 'Test' }; const was = window.__pkXS && window.__pkXS.has('test|x'); window.__pkXS && window.__pkXS.toggle(r); const now = window.__pkXS && window.__pkXS.has('test|x'); return 'xs ' + !!window.__pkXS + ' ' + was + '->' + now; }); });
    out.yearChips = await page(390, '#/2019', async p => { await p.waitForTimeout(5000); return await p.evaluate(() => { const v = window.__pkApp.renderVals(); return 'past ' + !!v.past + ' yp ' + !!(v.yp) + ' chips ' + ((v.past && v.past.chips) || []).length; }); });
    out.oldRedirect = await page(390, '#/page/camping', async p => { await p.waitForTimeout(4000); return await p.evaluate(() => location.hash); });
    srv.close(); return out; }
  const A = await run(process.argv[2]), B = await run(process.argv[3]);
  for (const k of Object.keys(A)) console.log((JSON.stringify(A[k]) === JSON.stringify(B[k]) ? 'same ' : 'DIFF ') + k.padEnd(16) + ' live ' + JSON.stringify(A[k]) + '  new ' + JSON.stringify(B[k]));
  const diff = Object.keys(A).filter(k => JSON.stringify(A[k]) !== JSON.stringify(B[k])).length; console.log(diff ? diff + ' flow(s) differ' : 'every flow matches');
  await b.close(); process.exit(diff ? 1 : 0); })();
