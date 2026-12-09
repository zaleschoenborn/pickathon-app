// Every page, live vs new, by look (Site Build, Dec 9 2026). routes.js compares text and errors; this one compares how every element is drawn:
// its computed layout, color, type and paint settings (and the ::before / ::after boxes), at phone and desktop width, after the page settles.
// Usage: node styles.js <liveDir> <newDir> [address ...]    Exit 1 when any page differs.
const serve = require('/home/claude/pickathon-app/tests/lib/serve.js');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const ROUTES = ['/#/', '/#/tickets', '/#/lineup', '/#/2019', '/#/2018/artist/black-pumas', '/#/watch', '/#/neighborhoods', '/#/hood/paddock',
  '/#/plan', '/#/mine', '/#/schedule', '/#/search', '/#/stories', '/#/press', '/#/presents', '/#/partners', '/#/build', '/#/built/',
  '/#/about', '/#/account', '/#/page/traveling-to-pickathon'];
const SHUFFLED = '[data-h2="cards"], .pk-hm-m, .pkpl-near';
const PROPS = ['display', 'position', 'top', 'left', 'right', 'bottom', 'width', 'height', 'min-width', 'max-width', 'min-height', 'max-height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'color', 'background-color', 'background-image', 'background-size', 'background-position', 'border-top-width', 'border-top-style', 'border-top-color',
  'border-right-width', 'border-bottom-width', 'border-left-width', 'border-left-color', 'border-bottom-color', 'border-top-left-radius', 'border-bottom-right-radius', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height',
  'letter-spacing', 'text-align', 'text-transform', 'text-decoration-line', 'white-space', 'overflow-x', 'overflow-y', 'opacity', 'visibility', 'z-index', 'transform', 'box-shadow', 'flex-direction', 'flex-wrap',
  'flex-grow', 'flex-shrink', 'flex-basis', 'justify-content', 'align-items', 'align-self', 'gap', 'grid-template-columns', 'object-fit', 'object-position', 'aspect-ratio', 'cursor', 'filter', 'pointer-events', 'content'];
(async () => {
  const [live, neu] = process.argv.slice(2, 4).map(d => require('path').resolve(d)), list = process.argv.length > 4 ? process.argv.slice(4) : ROUTES;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const sites = [await serve(live), await serve(neu)]; let bad = 0;
  for (const u of list) for (const w of [390, 1440]) {
    const out = [];
    for (const [, base] of sites) {
      const ctx = await b.newContext({ viewport: { width: w, height: w < 1000 ? 844 : 900 }, isMobile: w < 1000, hasTouch: w < 1000, serviceWorkers: 'block' });
      await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} let x = 123456789; Math.random = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648); });
      const p = await ctx.newPage();
      await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
      await p.goto(base + u.replace(/^\//, ''), { waitUntil: 'load' }); await p.waitForTimeout(7000);
      const rows = await p.evaluate(([sel, props]) => {
        document.querySelectorAll(sel).forEach(e => e.remove());
        const st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'; document.head.appendChild(st);
        const root = document.getElementById('root') || document.body, res = [];
        const dump = (e, k, pseudo) => { const c = getComputedStyle(e, pseudo || null), P = q => c.getPropertyValue(q).replace(/127\.0\.0\.1:\d+/g, 'H'); if (pseudo && (c.content === 'none' || c.content === 'normal')) return; res.push(k + (pseudo || '') + '|' + props.map(P).join('|')); };
        const walk = (e, path) => { if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(e.tagName)) return; const k = path + '/' + e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
          dump(e, k); dump(e, k, '::before'); dump(e, k, '::after'); let i = 0; for (const c of e.children) walk(c, k + '[' + (i++) + ']'); };
        walk(root, ''); return res;
      }, [SHUFFLED, PROPS]);
      out.push(rows); await ctx.close();
    }
    const a = new Map(out[0].map(r => [r.split('|')[0], r])), c = new Map(out[1].map(r => [r.split('|')[0], r]));
    let diff = 0, shown = 0;
    for (const [k, r] of a) { const q = c.get(k); if (q !== r) { diff++; if (shown++ < 4) { const x = r.split('|').slice(1), y = (q || '').split('|').slice(1); const d = PROPS.filter((_, i) => x[i] !== y[i]).map(p => p + ' ' + x[PROPS.indexOf(p)] + ' -> ' + y[PROPS.indexOf(p)]); console.log('   ' + k.slice(-90) + ': ' + (q ? d.slice(0, 3).join('; ') : 'gone')); } } }
    for (const k of c.keys()) if (!a.has(k)) diff++;
    if (diff) bad++;
    console.log((diff ? 'DIFF ' : 'same ') + u + ' @' + w + ' (' + a.size + ' boxes' + (diff ? ', ' + diff + ' differ' : '') + ')');
  }
  console.log(bad ? bad + ' page(s) differ' : 'every page looks the same'); await b.close(); sites.forEach(([s]) => s.close && s.close()); process.exit(bad ? 1 : 0);
})();
