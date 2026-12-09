// Style cost report (Site Build, Dec 6 2026; Zale: "make it a responsive app").
//   node tools/style_cost.js [port]        (serve the repo first: python3 -m http.server 8765)
// Taps between the main pages at phone size and records Chrome's per-selector timing (SelectorStats). Each selector is traced back to the
// src/blocks file that holds it, so every owner sees which of their rules make page switches slow. Writes tests/out/style_cost.md.
// Cheap rules end in a class (.tk7-card). Costly ones end in a tag, *, an attribute or a :not()/:is() chain: the browser tests them on every element.
const { chromium } = require(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.dirname(__dirname), port = process.argv[2] || '8765';
const norm = s => String(s).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '').replace(/"/g, "'").toLowerCase();
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);   // src/blocks is in folders
const blocks = walk(path.join(ROOT, 'src/blocks')).filter(f => f.endsWith('.css')).map(p => ({ f: path.basename(p), t: norm(fs.readFileSync(p, 'utf8')) }));
const pages = fs.existsSync(path.join(ROOT, 'pages')) ? fs.readdirSync(path.join(ROOT, 'pages')).filter(f => f.endsWith('.css')).map(f => ({ f: 'pages/' + f, t: norm(fs.readFileSync(path.join(ROOT, 'pages', f), 'utf8')) })) : [];
const where = sel => { const k = norm(sel); const b = blocks.find(x => x.t.includes(k)) || pages.find(x => x.t.includes(k)); return b ? b.f : '(inline style or built by code)'; };
const steps = [['home'], ['tickets'], ['home'], ['lineup'], ['past', { y: '2019' }], ['hoods'], ['mine'], ['home']];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await ctx.newPage();
  await p.route('**/*', r => r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort());
  await p.goto(`http://127.0.0.1:${port}/#/`, { waitUntil: 'load' }); await p.waitForTimeout(6000);
  const tf = '/tmp/style_cost_trace.json'; const agg = {}; const perStep = [];
  for (const [r, x] of steps) {
    await b.startTracing(p, { path: tf, categories: ['disabled-by-default-blink.debug'] });
    await p.evaluate(async ([r, x]) => { window.__pkApp.go(r, x || undefined); await new Promise(z => requestAnimationFrame(() => requestAnimationFrame(z))); }, [r, x]);
    await p.waitForTimeout(400); await b.stopTracing();
    const t = JSON.parse(fs.readFileSync(tf, 'utf8')); let us = 0;
    (t.traceEvents || t).filter(e => e.name === 'SelectorStats').forEach(e => ((e.args && e.args.selector_stats && e.args.selector_stats.selector_timings) || []).forEach(s => {
      const k = s.selector; agg[k] = agg[k] || { us: 0, hits: 0 }; agg[k].us += s['elapsed (us)']; agg[k].hits += s.match_count; us += s['elapsed (us)']; }));
    perStep.push([r + (x && x.y ? ' ' + x.y : ''), Math.round(us / 1000)]); await p.waitForTimeout(800);
  }
  await b.close();
  const rows = Object.entries(agg).sort((a, c) => c[1].us - a[1].us); const total = rows.reduce((a, r) => a + r[1].us, 0);
  const byBlock = {}; rows.forEach(([sel, v]) => { const f = where(sel); byBlock[f] = byBlock[f] || { us: 0, n: 0, dead: 0, top: [] }; byBlock[f].us += v.us; byBlock[f].n++; if (!v.hits) byBlock[f].dead += v.us; if (byBlock[f].top.length < 5) byBlock[f].top.push([sel, v.us, v.hits]); });
  const L = ['# Style cost report', '', `Generated ${new Date().toISOString()} by tools/style_cost.js (phone 390x844, no CPU slowdown; a mid-range phone is about 4x these numbers).`, '',
    'Selector matching time per page switch (ms): ' + perStep.map(s => s[0] + ' ' + s[1]).join(', ') + `. Total ${Math.round(total / 1000)} ms over ${rows.length} selectors.`, '',
    '"Matched nothing" = time spent on rules that matched no element in these switches (candidates to delete or scope to their page).', '',
    '| file | ms | share | selectors | of it matched nothing (ms) |', '|---|---|---|---|---|'];
  Object.entries(byBlock).sort((a, c) => c[1].us - a[1].us).slice(0, 30).forEach(([f, v]) => L.push(`| ${f} | ${(v.us / 1000).toFixed(1)} | ${Math.round(100 * v.us / total)}% | ${v.n} | ${(v.dead / 1000).toFixed(1)} |`));
  L.push('', '## Costliest rules per file (top 5 each)', '');
  Object.entries(byBlock).sort((a, c) => c[1].us - a[1].us).slice(0, 15).forEach(([f, v]) => { L.push('### ' + f); v.top.forEach(([s, us, h]) => L.push(`- ${(us / 1000).toFixed(1)} ms, ${h ? h + ' matches' : 'matched nothing'}: \`${s.replace(/`/g, "'").slice(0, 220)}\``)); L.push(''); });
  const out = path.join(ROOT, 'tests/out/style_cost.md'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, L.join('\n') + '\n');
  console.log(L.slice(0, 40).join('\n'));
})();
