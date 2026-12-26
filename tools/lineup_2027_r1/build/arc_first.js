#!/usr/bin/env node
/* Watch's first screen as its own small file (Site QA -22, Dec 24 2026).
   lx/arc.html is the whole of Watch: its code and every episode, about 230 KB on the wire, and nothing could draw until all of it had
   arrived. This writes lx/arc_first.json: the styles, the search bar, and for each opening act the hero and the Discoveries row under it,
   drawn by stream.js's own hHero() and chanRow(), so the two can never differ. lx_runtime.js shows it at once, brings arc.html in behind
   it, and stream.js keeps the pictures already on screen. Run after vhash_fix.py (build_all.sh step 7b). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.resolve(__dirname, '../../..'), html = fs.readFileSync(path.join(REPO, 'lx/arc.html'), 'utf8');
const css = /<style>([\s\S]*?)<\/style>/.exec(html)[1], js = /<script type="text\/plain" data-lxrun>([\s\S]*?)<\/script>/.exec(html)[1];
const MARK = '/* ---------------- frame, views, taps ---------------- */', cut = js.indexOf(MARK);
if (cut < 0) throw new Error('arc_first: the "frame, views, taps" line is gone from stream.js');
const top = /'(<div class="sx"><div class="sx-top"[^\n]*)'\n/.exec(js); if (!top) throw new Error('arc_first: the search bar line changed in stream.js');
const node = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : node, apply: () => node, set: () => true });
function draw(i, hover) {
  const w = { __sxHero: i, addEventListener: () => {} }, box = { window: w, document: node, navigator: {}, localStorage: node, matchMedia: (q) => ({ matches: /hover/.test(q) ? hover : false }), root: node, docOn: () => {}, go: () => {}, location: { hash: '' }, setTimeout: () => 0, clearTimeout: () => {}, console };
  vm.createContext(box);
  return vm.runInContext('(function () {' + js.slice(0, cut) + '\nreturn { n: D.h.length, t: ' + "'" + top[1] + "'" + ", hero: hHero(), row: chanRow('disc') }; })()", box);
}
const fn = (n) => { const m = new RegExp('^function ' + n + '\\(\\)[\\s\\S]*?\\}(?=\\n(?:function|bleed\\(\\)))', 'm').exec(js); if (!m) throw new Error('arc_first: ' + n + '() moved in stream.js'); return m[0]; };
const n = draw(0, false).n, out = { css, fit: fn('fullW') + '\n' + fn('bleed') + '\nbleed();', top: draw(0, false).t, h: [] };
for (let i = 0; i < n; i++) { const a = draw(i, false), b = draw(i, true); if (a.row !== b.row || a.row !== draw(i, false).row) throw new Error('arc_first: the first row is not the same twice'); out.h.push([a.hero, a.row, b.hero === a.hero ? 0 : b.hero]); }
/* the one photo each page's first screen waits for, [phone, wider], in lx/index.json: lx_runtime.js asks for it the moment the page is
   tapped, next to the page's own file instead of after it */
const first = {}, src = (h) => { const w = /<img[^>]*fetchpriority="high"[^>]*? src="([^"]+)"/.exec(h), t = /<source media="\(max-width: 699px\)" srcset="([^"]+)"/.exec(h) || /<img[^>]*fetchpriority="high"[^>]* data-p="([^"]+)"/.exec(h); return w ? (t ? [t[1], w[1]] : [w[1]]) : 0; };
for (const f of fs.readdirSync(path.join(REPO, 'lx'))) if (/^(s27|y\d{4})\.html$/.test(f)) { const m = src(fs.readFileSync(path.join(REPO, 'lx', f), 'utf8')); if (m) first[f.slice(0, -5)] = m; }
first.arc = out.h.map((h) => src(h[0]));
const IX = path.join(REPO, 'lx/index.json'), ix = JSON.parse(fs.readFileSync(IX, 'utf8')); ix.first = first; fs.writeFileSync(IX, JSON.stringify(ix));
fs.writeFileSync(path.join(REPO, 'lx/arc_first.json'), JSON.stringify(out));
console.log('arc_first: %d openings, %d KB (%d KB on the wire)', n, JSON.stringify(out).length >> 10, require('zlib').gzipSync(JSON.stringify(out)).length >> 10);
