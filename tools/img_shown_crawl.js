// Largest size each site photo is shown at (Site Build, Dec 7 2026). Feeds tools/img_resize.py (smaller copies of oversized photos).
//   python3 -m http.server 8765 &   then   node tools/img_shown_crawl.js [port] [--quick]
// Opens the main pages, every year, every neighborhood, one artist page per year, at phone (390x844 @3x), tablet (820x1180 @2x) and
// desktop (1440x900 @2x). Scrolls each page and every sideways row so lazy photos lay out, then records, for every <img> and every
// CSS background photo from the site, its box on screen and how it is fitted (cover / contain / fill).
// Writes tests/out/img_shown.json: { "i/x.jpg": [{route, vp, dpr, w, h, fit}, ...] }. Pixels needed = box x dpr, adjusted for cover.
const { chromium } = require(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.dirname(__dirname), port = process.argv[2] && /^\d+$/.test(process.argv[2]) ? process.argv[2] : '8765', quick = process.argv.includes('--quick');
const data = Object.assign(JSON.parse(fs.readFileSync(path.join(ROOT, 'data.rt.json'), 'utf8')), fs.existsSync(path.join(ROOT, 'data.rt2.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data.rt2.json'), 'utf8')) : {});
const slug = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’‘`".]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const years = []; for (let y = 1999; y <= 2026; y++) if (y !== 2020) years.push(String(y));
let routes = ['#/', '#/lineup', '#/archive', '#/watch', '#/hoods', '#/neighborhoods', '#/stories', '#/tickets', '#/plan', '#/about', '#/getinv', '#/build', '#/partners', '#/presents', '#/built/']
  .concat((quick ? ['2006', '2019', '2024'] : years).map(y => '#/' + y))
  .concat(Object.keys(data.hoods || {}).slice(0, quick ? 3 : 99).map(h => '#/hood/' + h));
const byYear = {}; (data.videos || []).forEach(v => { if (v.a && v.y && !byYear[v.y] && !/pickathon/i.test(v.a)) byYear[v.y] = v.a; });
Object.keys(byYear).sort().filter((y, i) => !quick || i % 8 === 0).forEach(y => routes.push('#/' + y + '/artist/' + slug(byYear[y])));
Object.keys((data.pages || {})).slice(0, quick ? 2 : 40).forEach(p => routes.push('#/page/' + p));
const VPS = [{ name: 'phone', width: 390, height: 844, dpr: 3, touch: true }, { name: 'tablet', width: 820, height: 1180, dpr: 2, touch: true }, { name: 'desktop', width: 1440, height: 900, dpr: 2, touch: false }];
(async () => {
  const b = await chromium.launch(); const shown = {}; let n = 0;
  for (const vp of VPS) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, hasTouch: vp.touch, isMobile: vp.touch, serviceWorkers: 'block' });
    const p = await ctx.newPage();
    await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith('http://127.0.0.1')) return r.continue(); return r.abort(); });
    for (const route of routes) {
      try {
        await p.goto(`http://127.0.0.1:${port}/` + route, { waitUntil: 'load', timeout: 30000 }); await p.waitForTimeout(1200);
        const grab = async () => p.evaluate(() => {
          const out = [], local = u => { try { const x = new URL(u, location.href); return x.origin === location.origin ? decodeURIComponent(x.pathname.slice(1)) : ''; } catch (e) { return ''; } };
          document.querySelectorAll('img').forEach(im => {
            const r = im.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return;
            const cs = getComputedStyle(im); if (cs.visibility === 'hidden' || cs.display === 'none') return;
            const u = local(im.currentSrc || im.getAttribute('src') || im.getAttribute('data-src') || ''); if (!u) return;
            out.push([u, Math.round(r.width), Math.round(r.height), cs.objectFit || 'fill']);
          });
          for (const el of document.querySelectorAll('body *')) {
            const bg = getComputedStyle(el).backgroundImage; if (!bg || bg === 'none' || bg.indexOf('url(') < 0) continue;
            const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
            const sz = getComputedStyle(el).backgroundSize; const fit = /contain/.test(sz) ? 'contain' : /cover/.test(sz) ? 'cover' : /^auto/.test(sz) ? 'auto' : 'cover';
            const re = /url\(["']?([^"')]+)["']?\)/g; let m; while ((m = re.exec(bg))) { const u = local(m[1]); if (u) out.push([u, Math.round(r.width), Math.round(r.height), fit]); }
          }
          return out;
        });
        const seen = {}; const add = list => list.forEach(([u, w, h, fit]) => { const k = u + w + 'x' + h; if (seen[k]) return; seen[k] = 1; (shown[u] = shown[u] || []).push({ route, vp: vp.name, dpr: vp.dpr, w, h, fit }); });
        add(await grab());
        // scroll down the page, and sideways rows, so every row lays out
        for (let i = 0; i < 16; i++) {
          const more = await p.evaluate(() => { const s = document.getElementById('pk-scroll-phone') || document.scrollingElement; const y0 = s.scrollTop; s.scrollTop += innerHeight * 0.9; window.scrollBy(0, innerHeight * 0.9);
            document.querySelectorAll('*').forEach(e => { if (e.scrollWidth > e.clientWidth + 40 && /auto|scroll/.test(getComputedStyle(e).overflowX)) e.scrollLeft = e.scrollWidth; });
            return s.scrollTop !== y0; });
          await p.waitForTimeout(300); add(await grab()); if (!more && i > 1) break;
        }
        n++;
      } catch (e) { console.error('skip', vp.name, route, String(e).slice(0, 80)); }
    }
    await ctx.close(); console.error(vp.name, 'done', routes.length, 'routes');
  }
  await b.close();
  fs.mkdirSync(path.join(ROOT, 'tests/out'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'tests/out/img_shown.json'), JSON.stringify(shown));
  console.log('views', n, 'files seen', Object.keys(shown).length);
})();
