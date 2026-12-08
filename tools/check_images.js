// Blank-image check, part 2: open the pages in a browser and look at what a visitor sees (Site Build, Dec 6 2026).
//   node tools/check_images.js [port] [--quick]      (serve the repo first: python3 -m http.server 8765)
// Pages: Lineup, Archive, Watch, every year 1999-2026, every neighborhood, and the first act of every year's artist pages (phone size;
// --quick = fewer). Each page is scrolled to the bottom so lazy photos load. Flags:
//   broken   an <img> that finished loading with no picture (404, bad file)
//   empty    an <img> on screen with no src at all
//   blank    a loaded picture that is one flat color (YouTube's gray "no thumbnail", an empty export)
//   no-thumb a video card (play button) with no picture behind it
// Writes tests/out/images_pages.csv. Remote hosts this workspace cannot reach (Vimeo's image server) are listed as "not checked".
const { chromium } = require(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.dirname(__dirname), port = process.argv[2] && /^\d+$/.test(process.argv[2]) ? process.argv[2] : '8765', quick = process.argv.includes('--quick');
const data = Object.assign(JSON.parse(fs.readFileSync(path.join(ROOT, 'data.rt.json'), 'utf8')), fs.existsSync(path.join(ROOT, 'data.rt2.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'data.rt2.json'), 'utf8')) : {});
const slug = s => String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’‘`".]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const years = []; for (let y = 1999; y <= 2026; y++) if (y !== 2020) years.push(String(y));
const routes = ['#/', '#/lineup', '#/archive', '#/watch', '#/neighborhoods', '#/stories']
  .concat((quick ? ['2006', '2014', '2019', '2024'] : years).map(y => '#/' + y))
  .concat(Object.keys(data.hoods || {}).slice(0, quick ? 4 : 99).map(h => '#/hood/' + slug((data.hoods[h] || {}).n || h)));
// one artist page per year: the first act on that year's bill that has a video
const byYear = {}; (data.videos || []).forEach(v => { if (v.a && v.y && !byYear[v.y] && !/pickathon/i.test(v.a)) byYear[v.y] = v.a; });
Object.keys(byYear).sort().filter((y, i) => !quick || i % 6 === 0).forEach(y => routes.push('#/' + y + '/artist/' + slug(byYear[y])));
(async () => {
  const b = await chromium.launch(); const rows = []; let pages = 0;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
  const p = await ctx.newPage(); const blocked = new Set();
  await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith('http://127.0.0.1') || /i\.ytimg\.com/.test(u)) return r.continue(); if (/vimeocdn|vimeo\.com/.test(u)) blocked.add(u); return r.abort(); });
  for (const route of routes) {
    try {
      await p.goto(`http://127.0.0.1:${port}/` + route, { waitUntil: 'load', timeout: 30000 }); await p.waitForTimeout(1500);
      // scroll the page (and the phone scroller) to the bottom in steps so lazy pictures load
      for (let i = 0; i < 14; i++) { const more = await p.evaluate(() => { const s = document.getElementById('pk-scroll-phone') || document.scrollingElement; const y0 = s.scrollTop; s.scrollTop += innerHeight * 0.9; window.scrollBy(0, innerHeight * 0.9); return s.scrollTop !== y0; }); await p.waitForTimeout(350); if (!more && i > 2) break; }
      await p.waitForTimeout(1500);
      const found = await p.evaluate(() => {
        const out = [], seen = new Set();
        const flat = im => { try { const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 12, 12); const d = g.getImageData(0, 0, 12, 12).data; let mn = [255, 255, 255, 255], mx = [0, 0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 4; k++) { mn[k] = Math.min(mn[k], d[i + k]); mx[k] = Math.max(mx[k], d[i + k]); } return Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2], mx[3] - mn[3]) < 6; } catch (e) { return false; } };
        document.querySelectorAll('img').forEach(im => {
          const r = im.getBoundingClientRect(), shown = r.width > 20 && r.height > 20 && getComputedStyle(im).visibility !== 'hidden' && im.offsetParent !== null;
          if (!shown) return; const src = im.currentSrc || im.getAttribute('src') || '';
          if (/vimeocdn/.test(src)) return;                      // not reachable from this workspace
          let kind = '';
          if (!src && !im.getAttribute('data-src')) kind = 'empty';
          else if (src && im.complete && im.naturalWidth === 0 && im.loading !== 'lazy') kind = 'broken';
          else if (src && im.complete && im.naturalWidth === 0) kind = 'broken';
          else if (src && im.complete && im.naturalWidth > 0 && /^https?:\/\/(127\.0\.0\.1|i\.ytimg)/.test(src) && !/ytimg/.test(src) && flat(im)) kind = 'blank';
          else if (/ytimg/.test(src) && im.complete && im.naturalWidth === 120 && im.naturalHeight === 90) kind = 'blank';   // YouTube's gray placeholder
          if (kind && !seen.has(kind + src)) { seen.add(kind + src); out.push({ kind, src: src.replace(location.origin + '/', ''), where: (im.closest('[aria-label],section,article,button') || {}).getAttribute ? (im.closest('[aria-label],section,article,button').getAttribute('aria-label') || im.closest('[aria-label],section,article,button').className || '').toString().slice(0, 60) : '' }); }
        });
        // video cards: a play button whose card shows no picture
        document.querySelectorAll('[aria-label^="Play"],[aria-label^="Watch"],.pk-play,[class*="play"]').forEach(btn => {
          // the card is the nearest ancestor that holds a picture (a play ring often sits beside the photo, not around it), at most 4 levels up
          let card = btn.parentElement, up = 0; while (card && up < 4 && !card.querySelector('img') && !/url\(/.test(getComputedStyle(card).backgroundImage)) { card = card.parentElement; up++; } if (!card) return; const r = card.getBoundingClientRect(); if (r.width < 60 || r.height < 40 || card.offsetParent === null) return;
          const img = card.querySelector('img'); const bg = [card, ...card.querySelectorAll('*')].slice(0, 12).some(e => /url\(/.test(getComputedStyle(e).backgroundImage));
          if (img && img.naturalWidth > 0) return; if (bg) return; if (img && /vimeocdn/.test(img.currentSrc || img.src)) return;
          const key = 'no-thumb' + (card.getAttribute('aria-label') || btn.getAttribute('aria-label') || card.className);
          if (!seen.has(key)) { seen.add(key); out.push({ kind: 'no-thumb', src: img ? (img.currentSrc || img.src || '(no src)').replace(location.origin + '/', '') : '(no picture)', where: (btn.getAttribute('aria-label') || card.getAttribute('aria-label') || String(card.className)).slice(0, 60) }); }
        });
        return out;
      });
      // second look: bring every flagged picture into view (sideways carousels load their photos only when scrolled to), wait, look again
      let real = found;
      if (found.length) {
        real = [];
        for (const f of found) {
          const ok = await p.evaluate(async (f) => {
            const im = [...document.querySelectorAll('img')].find(i => (i.currentSrc || i.getAttribute('src') || '').replace(location.origin + '/', '') === f.src);
            const el = im || [...document.querySelectorAll('[aria-label]')].find(e => e.getAttribute('aria-label') === f.where);
            if (!el) return false;
            el.scrollIntoView({ block: 'center', inline: 'center' });
            if (im) { im.loading = 'eager'; await new Promise(r => { if (im.complete && im.naturalWidth) return r(); const t = setTimeout(r, 6000); im.addEventListener('load', () => { clearTimeout(t); r(); }, { once: true }); im.addEventListener('error', () => { clearTimeout(t); r(); }, { once: true }); }); return im.naturalWidth > 0; }
            await new Promise(r => setTimeout(r, 1500));
            const card = el.closest('button,a,article,li,figure,div'); const i2 = card && card.querySelector('img');
            return !!(i2 && i2.naturalWidth > 0) || [card, ...(card ? card.querySelectorAll('*') : [])].slice(0, 12).some(e => e && /url\(/.test(getComputedStyle(e).backgroundImage));
          }, f).catch(() => false);
          if (!ok) real.push(f);
        }
      }
      pages++; real.forEach(f => rows.push(Object.assign({ page: route }, f))); found.length = 0; real.forEach(x => found.push(x));
      process.stdout.write((found.length ? 'X' : '.'));
    } catch (e) { rows.push({ page: route, kind: 'page-error', src: '', where: String(e.message).slice(0, 80) }); process.stdout.write('E'); }
  }
  await b.close();
  const out = path.join(ROOT, 'tests', 'out', 'images_pages.csv'); fs.mkdirSync(path.dirname(out), { recursive: true });
  const esc = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  fs.writeFileSync(out, 'page,kind,src,where\n' + rows.map(r => [r.page, r.kind, r.src, r.where].map(esc).join(',')).join('\n') + '\n');
  const by = {}; rows.forEach(r => by[r.kind] = (by[r.kind] || 0) + 1);
  console.log('\npages checked %d; problems %d %s; Vimeo pictures not checked here: %d -> %s', pages, rows.length, JSON.stringify(by), blocked.size, path.relative(ROOT, out));
  rows.slice(0, 30).forEach(r => console.log('  %s  %s  %s  %s', r.kind.padEnd(9), r.page.padEnd(30), String(r.src).slice(0, 60), r.where));
  process.exit(rows.length ? 1 : 0);
})();
