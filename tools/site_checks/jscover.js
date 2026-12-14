// How much of each always-loaded script a first Home visit runs (Site Build, Dec 9 2026): lists the blocks by size of code that never ran.
// Usage: node jscover.js <dir>      Code that never runs on Home is a candidate for a lazy page group (src/pages.json).
const serve = require('/home/claude/pickathon-app/tests/lib/serve.js');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = path.resolve(process.argv[2] || '.'), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const names = [...fs.readFileSync(path.join(dir, 'src/shell.html'), 'utf8').matchAll(/<script[^>]*>\/\*@src blocks\/([^*]+?)\*\/<\/script>/g)].map(m => m[1]);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }); const [s, base] = await serve(dir);
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { try { localStorage.setItem('pk-ck', 'no'); } catch (e) {} });
  const p = await ctx.newPage(); await p.route('**/*', r => /127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort());
  await p.coverage.startJSCoverage({ resetOnNavigation: false });
  await p.goto(base, { waitUntil: 'load' }); await p.waitForTimeout(6000);
  for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, 700); await p.waitForTimeout(400); } await p.waitForTimeout(1500);
  const cov = await p.coverage.stopJSCoverage(); await b.close(); s.close && s.close();
  const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const rows = [];
  for (const e of cov) {
    if (!e.source || e.url.indexOf('127.0.0.1') < 0) continue;
    let used = 0; for (const f of e.functions) for (const r of f.ranges) if (r.count > 0 && f.isBlockCoverage === false) used += 0;
    const ranges = []; for (const f of e.functions) for (const r of f.ranges) ranges.push(r);
    const mark = new Uint8Array(e.source.length); ranges.sort((a, c) => (a.endOffset - a.startOffset) - (c.endOffset - c.startOffset) * -1);
    for (const r of ranges) mark.fill(r.count > 0 ? 1 : 0, r.startOffset, r.endOffset);
    let u = 0; for (let i = 0; i < mark.length; i++) u += mark[i];
    rows.push({ size: e.source.length, never: e.source.length - u, head: e.source.slice(0, 60).replace(/\s+/g, ' ') });
  }
  // inline blocks come one entry per <script> in order; the HTML entry itself is the first row
  const inline = rows.filter(r => r.size < 600000);
  let tot = 0, nev = 0; for (const r of inline) { tot += r.size; nev += r.never; }
  console.log('scripts', inline.length, 'bytes', tot, 'never ran', nev, Math.round(100 * nev / tot) + '%');
  inline.sort((a, c) => c.never - a.never).slice(0, 25).forEach(r => console.log(String(r.never).padStart(7), 'of', String(r.size).padStart(7), r.head));
})();
