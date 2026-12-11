// Which sheets does the cookie banner cover? (Site Build, Dec 7 2026; design_studio-136, design_lineup_artist-146)
//   python3 -m http.server 8765 &   then   node tools/sheet_banner_check.js [port]
// First visit at 390x844 (phone, touch): the cookie banner is showing. On each page, taps every control that opens something
// (aria-haspopup, aria-expanded, menus, filters, year pickers, share, star, play), then asks the browser which element is on top
// at points across the banner's area. A sheet or popup that overlaps the banner must win there (design_studio-136: sheets above
// the banner). Prints one line per opened layer: WIN (sheet on top), COVERED (banner on top of the sheet), or no overlap.
const { chromium } = require(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const port = process.argv[2] || '8765', BASE = `http://127.0.0.1:${port}/`;
const routes = ['#/', '#/lineup', '#/tickets', '#/hoods', '#/2019', '#/archive', '#/watch', '#/plan', '#/2019/artist/big-thief', '#/hood/paddock', '#/getinv'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const p = await ctx.newPage(); await p.route('**/*', r => r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort());
  const out = [];
  for (const route of routes) {
    await p.goto(BASE + route, { waitUntil: 'load' }); await p.waitForTimeout(2200);
    const n = await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
      const c = [...document.querySelectorAll('button,[role=button],a[aria-haspopup],select')].filter(e => vis(e) && !e.closest('[aria-label="Cookie choices"]') && (e.hasAttribute('aria-haspopup') || e.hasAttribute('aria-expanded') || /menu|more|filter|sort|year|share|star|play|watch|listen|all|tickets|pick|kind|day|guide|info|tour/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.textContent || '').slice(0, 40))));
      c.forEach((e, i) => e.setAttribute('data-sbk', i)); return c.length; });
    for (let i = 0; i < Math.min(n, 14); i++) {
      try {
        const label = await p.evaluate(i => { const e = document.querySelector(`[data-sbk="${i}"]`); return e ? ((e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34)) : null; }, i);
        if (!label) continue;
        const before = await p.evaluate(() => document.querySelectorAll('*').length);
        await p.locator(`[data-sbk="${i}"]`).first().click({ timeout: 2500 }); await p.waitForTimeout(900);
        const res = await p.evaluate(() => {
          const bn = document.querySelector('[aria-label="Cookie choices"]'); if (!bn) return 'no banner';
          const br = bn.getBoundingClientRect(); if (br.height < 5) return 'banner hidden';
          // layers that look like an opened sheet or popup: fixed or absolute, large, and not the banner or the page shell
          const lay = [...document.querySelectorAll('[role=dialog],[aria-modal=true],[class*=sheet],[class*=scrim],[class*=pop],[class*=modal],#pk-vo,[class*=drawer],[class*=panel]')]
            .filter(e => e !== bn && !bn.contains(e) && !e.contains(bn) && (() => { const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return (cs.position === 'fixed' || cs.position === 'absolute') && r.width > 200 && r.height > 120 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && r.bottom > br.top && r.top < br.bottom; })());
          if (!lay.length) return 'no overlap';
          let win = 0, lose = 0;
          for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const fy of [0.3, 0.7]) { const t = document.elementFromPoint(br.left + br.width * fx, br.top + br.height * fy); if (!t) continue; if (bn.contains(t)) lose++; else if (lay.some(l => l.contains(t) || l === t)) win++; }
          const nm = lay.map(l => (l.getAttribute('aria-label') || String(l.className || l.id)).slice(0, 28)).join(' + ');
          return (lose && !win ? 'COVERED' : lose ? 'PARTLY COVERED' : 'WIN') + '  ' + nm;
        });
        if (res !== 'no overlap') out.push(route.padEnd(24) + ' "' + label + '" -> ' + res);
        await p.keyboard.press('Escape'); await p.waitForTimeout(300);
        if ((await p.evaluate(() => location.hash)) !== route.replace(/^#/, '#')) { await p.goto(BASE + route, { waitUntil: 'load' }); await p.waitForTimeout(1500); await p.evaluate(() => 0); }
        // re-mark controls after any reload
        await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
          const c = [...document.querySelectorAll('button,[role=button],a[aria-haspopup],select')].filter(e => vis(e) && !e.closest('[aria-label="Cookie choices"]') && (e.hasAttribute('aria-haspopup') || e.hasAttribute('aria-expanded') || /menu|more|filter|sort|year|share|star|play|watch|listen|all|tickets|pick|kind|day|guide|info|tour/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.textContent || '').slice(0, 40))));
          document.querySelectorAll('[data-sbk]').forEach(e => e.removeAttribute('data-sbk')); c.forEach((e, i) => e.setAttribute('data-sbk', i)); });
      } catch (e) { /* control not clickable: skip */ }
    }
  }
  console.log(out.join('\n') || 'no layer overlaps the banner');
  await b.close();
})();
