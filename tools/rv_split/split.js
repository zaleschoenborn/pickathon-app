/* One-time move (Site Build, Dec 8 2026, code split step 2): page sections of renderVals() in src/blocks/0710-years-package.js move into
   their own blocks (src/blocks/19NN-rv-<page>.js), which load with their page group (src/pages.json). The core keeps the guard and calls
     RVX('<page>', { the core's locals the section reads })
   only when that page is open. The section's text moves unchanged; this script works out which locals it needs from the parse,
   and refuses to move a section that returns from renderVals, uses `this` or `arguments`, or writes a core local.
   Run: node tools/rv_split/split.js [--dry]   (needs eslint-scope and espree; see node_modules link) */
const fs = require('fs'), path = require('path'), espree = require('espree'), es = require('eslint-scope');
const ROOT = path.resolve(__dirname, '../..'), F = path.join(ROOT, 'src/blocks/0710-years-package.js');
const DRY = process.argv.includes('--dry');
let src = fs.readFileSync(F, 'utf8');
const MODS = [
  // Dec 8, step 4 (build 5658). Each entry moves one or more renderVals statements into a block. `pick` = statements chosen by their first words
  // (moved together, called where the last one stood); otherwise `test` picks `if` guards. `guard` is the condition the core checks before calling.
  { k: 'home', file: '0708-rv-home.js', page: 'Home and Hoods', test: /^R === 'home' \|\| R === 'hoods'$/, allowLate: ['TIX'] /* TIX is only reassigned inside `if (R === 'account')`, a different render */ },
  { k: 'homeYear', file: '0709-rv-home-year.js', page: 'Home year strip', test: /^out\.home && R === 'home'$/ },
  { k: 'lineupArch', file: '1981-rv-lineup-arch.js', page: 'Lineup archive cards', pick: ['out.luTease = (function', 'out.arch = (function', 'out.ly = (function'], guard: "R === 'lineup'" },
  { k: 'listen', file: '0707-rv-listen.js', page: 'Listen bar and year tally', pick: ['out.tally = (function', 'out.lb = (function'], guard: 'true' },
  { k: 'act', file: '1982-rv-act.js', page: 'Past artist (act)', pick: ['out.act = (function', '(function () { var A = out.act;'], guard: "R === 'act'" },
  // Dec 8, step 5 (build 5673): every remaining section guarded by its own route
  { k: 'search', file: '1991-rv-search.js', page: 'Search', test: /^R === 'search'$/ },
  { k: 'hoods', file: '1992-rv-hoods.js', page: 'The Farm (hoods)', test: /^R === 'hoods'$/ },
  { k: 'presents', file: '1993-rv-presents.js', page: 'Pickathon Presents', test: /^R === 'presents'$/ },
  { k: 'press', file: '1994-rv-press.js', page: 'Press', test: /^R === 'press'$/ },
  { k: 'stories', file: '1995-rv-stories.js', page: 'Stories list', test: /^R === 'stories'$/ },
  { k: 'story', file: '1995-rv-story.js', page: 'One story', test: /^R === 'story'$/ },
  { k: 'page', file: '1996-rv-page.js', page: 'Info page (page)', test: /^R === 'page'$/ },
  { k: 'account', file: '1986-rv-account.js', page: 'Account', test: /^R === 'account'$/ },
  { k: 'buildstory', file: '1989-rv-buildstory.js', page: 'Build stories', test: /^R === 'buildstory' \|\| R === 'build'$/ },
  { k: 'about', file: '1997-rv-about.js', page: 'About (old)', test: /^R === 'about'$/ },
  { k: 'partners', file: '1997-rv-partners.js', page: 'Partners', test: /^R === 'partners'$/ },
  { k: 'mineSched', file: '1986-rv-mine-sched.js', page: 'My Pickathon in schedule season', test: /^R === 'mine' && \(SEA === 'sched' \|\| SEA === 'fest'\) && stars$/ },
  { k: 'mineRelive', file: '1986-rv-mine-relive.js', page: 'My Pickathon relive', test: /^d && R === 'mine' && out\.mine$/ },
];
const ast = espree.parse(src, { ecmaVersion: 2022, range: true, loc: true });
const sm = es.analyze(ast, { ecmaVersion: 2022 });
let rv; (function w(n) { if (!n || typeof n !== 'object' || rv) return; if (n.type === 'MethodDefinition' && n.key.name === 'renderVals') { rv = n.value; return; } for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(w); else if (v && v.type) w(v); } })(ast);
const fsc0 = sm.acquire(rv), body = rv.body.body;
// renderVals' own variables, plus let/const declared in its nested blocks (not in nested functions)
const fsc = { variables: fsc0.variables.slice() };
(function blk(sc) { sc.childScopes.forEach(c => { if (c.type !== 'function' && c.type !== 'class') { fsc.variables.push(...c.variables); blk(c); } }); })(fsc0);
const T = n => src.slice(n.range[0], n.range[1]);
// find statements anywhere in renderVals' own block structure (not inside nested functions) whose text matches a pre pattern
function findPre(re) { const hits = []; (function w(n, inFn) { if (!n || typeof n !== 'object') return; if (/Function/.test(n.type) && n !== rv) return; if (n.type === 'VariableDeclaration' && re.test(T(n))) hits.push(n); for (const k in n) { const v = n[k]; if (k === 'parent') continue; if (Array.isArray(v)) v.forEach(x => w(x)); else if (v && v.type) w(v); } })(rv.body); return hits; }
const inside = (r, n) => r[0] >= n.range[0] && r[1] <= n.range[1];
function bad(n) { const out = []; (function w(x, fnDepth, arrow) { if (!x || typeof x !== 'object') return;
  if (x.type === 'FunctionExpression' || x.type === 'FunctionDeclaration') return;   // own this/arguments/return
  if (x.type === 'ReturnStatement' && !arrow) out.push('return at L' + x.loc.start.line);
  if (x.type === 'ThisExpression') out.push('this at L' + x.loc.start.line);
  if (x.type === 'Identifier' && x.name === 'arguments') out.push('arguments at L' + x.loc.start.line);
  if (x.type === 'ArrowFunctionExpression') { w(x.body, 0, true); return; }
  for (const k in x) { const v = x[k]; if (Array.isArray(v)) v.forEach(y => w(y, 0, arrow)); else if (v && v.type) w(v, 0, arrow); } })(n, 0, false); return out; }
const edits = [], report = [];
for (const M of MODS) {
  const sts = []; if (M.pick) { M.merge = true; (function w(n) { if (!n || typeof n !== 'object') return; if (/Function/.test(n.type) && n !== rv) return;
    if (/Statement$/.test(n.type) && n.type !== 'BlockStatement' && M.pick.some(pf => T(n).startsWith(pf))) { sts.push(n); return; }
    for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(w); else if (v && v.type) w(v); } })(rv.body); if (sts.length !== M.pick.length) { report.push(M.k + ': expected ' + M.pick.length + ' statements, found ' + sts.length); continue; } }
  else (function w(n) { if (!n || typeof n !== 'object') return; if (/Function/.test(n.type) && n !== rv) return;
    if (n.type === 'IfStatement' && !n.alternate && n.consequent.type === 'BlockStatement' && M.test.test(T(n.test))) { sts.push(n); }
    for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(w); else if (v && v.type) w(v); } })(rv.body);
  if (!sts.length) { report.push(M.k + ': guard not found, skipped'); continue; }
  if (M.merge && sts.length >= 1) { const last = sts[sts.length - 1], K = M.k, parts = sts.slice(); const probs = parts.flatMap(bad); if (probs.length) { report.push(K + ': NOT MOVED: ' + probs.join(', ')); continue; }
    const need = new Set(), wrote = new Set(); fsc.variables.forEach(v => { const declIn = v.defs.some(d => parts.some(p => inside(d.name.range, p)));
      v.references.forEach(r => { if (!parts.some(p => inside(r.identifier.range, p))) return; if (declIn) return; need.add(v.name); if (r.isWrite()) wrote.add(v.name); }); });
    const leak = []; fsc.variables.forEach(v => { const declIn = v.defs.some(d => parts.some(p => inside(d.name.range, p))); if (!declIn) return; const declOut = v.defs.some(d => !parts.some(p => inside(d.name.range, p)));
      const readOut = v.references.some(r => !parts.some(p => inside(r.identifier.range, p))); if (readOut && !declOut) leak.push(v.name); });
    const late = []; fsc.variables.forEach(v => { if (!need.has(v.name)) return; if (v.references.some(r => r.isWrite() && r.identifier.range[0] > last.range[1])) late.push(v.name); });
    if (wrote.size || leak.length || late.length) { report.push(K + ': NOT MOVED: writes ' + [...wrote] + ' / read outside ' + leak + ' / reassigned later ' + late); continue; }
    const names = [...need].sort(); const inner = parts.map(T).join('\n    ');
    M.code = `/* rv-${M.k}: the values the ${M.page} template reads, computed only while that page is open (Site Build, Dec 8 2026, code split step 3).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('${K}', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['${K}'] = function (C) {
    'use strict';
    var ${names.map(n => n + ' = C.' + n).join(', ')};
    ${inner}
};
`;
    parts.forEach(p => edits.push({ r: p.range, t: p === last ? `if (${M.guard}) RVX('${K}', { ${names.map(n => n + ': ' + n).join(', ')} });` : '/* ' + K + ': moved to 19NN-rv-' + K + '.js, runs at the last guard */' }));
    report.push(`${K}: ${parts.reduce((a, p) => a + p.range[1] - p.range[0], 0)} bytes in ${parts.length} guards, ${names.length} locals -> ${M.file}`);
    if (!DRY && M.code) fs.writeFileSync(path.join(ROOT, 'src/blocks', M.file), M.code); continue; }
  sts.forEach((st, si) => { const K = si ? M.k + (si + 1) : M.k; const pre = si ? [] : (M.pre || []).flatMap(re => findPre(re));
  const parts = pre.concat(st.consequent.body.length ? [st.consequent] : []);
  const probs = parts.flatMap(bad); if (probs.length) { report.push(K + ': NOT MOVED: ' + probs.join(', ')); return; }
  // locals of renderVals read or written inside the moved parts, declared outside them
  const need = new Set(), wrote = new Set();
  fsc.variables.forEach(v => { const declIn = v.defs.some(d => parts.some(p => inside(d.name.range, p)));
    v.references.forEach(r => { if (!parts.some(p => inside(r.identifier.range, p))) return; if (declIn) return; need.add(v.name); if (r.isWrite()) wrote.add(v.name); });
    // closures created inside renderVals but outside the parts can also see these (fine); a var declared inside and read outside is checked below
  });
  const leak = []; fsc.variables.forEach(v => { const declIn = v.defs.some(d => parts.some(p => inside(d.name.range, p))); if (!declIn) return; const declOut = v.defs.some(d => !parts.some(p => inside(d.name.range, p)));
    const readOut = v.references.some(r => !parts.some(p => inside(r.identifier.range, p))); if (readOut && !declOut) leak.push(v.name); });
  // a local the section reads that the core assigns again later would be seen stale by the section's closures: refuse
  const late = []; fsc.variables.forEach(v => { if (!need.has(v.name) || (M.allowLate || []).includes(v.name)) return; if (v.references.some(r => r.isWrite() && r.identifier.range[0] > st.range[1])) late.push(v.name); });
  if (wrote.size || leak.length || late.length) { report.push(K + ': NOT MOVED: writes ' + [...wrote] + ' / read outside ' + leak + ' / reassigned later ' + late); return; }
  const names = [...need].sort();
  const inner = st.consequent.body.map(T).join('\n    ');
  const preTxt = pre.map(T).join('\n    ');
  const code = `/* rv-${M.k}: the values the ${M.page} template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('${K}', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['${K}'] = function (C) {
    'use strict';
    var ${names.map(n => n + ' = C.' + n).join(', ')};
    ${preTxt ? preTxt + '\n    ' : ''}${inner}
};
`;
  const call = `if (${T(st.test)}) RVX('${K}', { ${names.map(n => n + ': ' + n).join(', ')} });`;
  edits.push({ r: st.range, t: call }); pre.forEach(p => edits.push({ r: p.range, t: '/* ' + T(p).slice(0, 14).replace(/\*\//g, '') + '... moved to 19NN-rv-' + M.k + '.js */' }));
  M.code = (M.code || '') + code;
  report.push(`${K}: ${parts.reduce((a, p) => a + p.range[1] - p.range[0], 0)} bytes, ${names.length} locals -> ${M.file}`); });
  if (!DRY && M.code) fs.writeFileSync(path.join(ROOT, 'src/blocks', M.file), M.code);
}
// helper in the core, placed right after `var out = {...};`
const outDecl = body.find(s => s.type === 'VariableDeclaration' && s.declarations[0].id.name === 'out');
if (!/var RVX = function/.test(src)) edits.push({ r: [outDecl.range[1], outDecl.range[1]], t: "\n    var RVX = function (k, C) { var f = window.__pkRV && window.__pkRV[k]; if (!f) { out.rvWait = k; return; } C.out = out; f(C); };   /* page sections live in 19NN-rv-<page>.js and load with their page (code split, Dec 8) */" });
edits.sort((a, b) => b.r[0] - a.r[0]); for (const e of edits) src = src.slice(0, e.r[0]) + e.t + src.slice(e.r[1]);
console.log(report.join('\n'));
if (!DRY) fs.writeFileSync(F, src);
