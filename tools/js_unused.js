// Remove code that nothing can reach, inside each script block (Site Build, Dec 9 2026).
// Usage: node tools/js_unused.js [--write] <file.js> ...     (needs @babel/parser and @babel/traverse on NODE_PATH)
// It removes only what is provably dead inside its own file:
//   - a local function that is never called or referenced (top-level functions are globals, so they are left alone);
//   - a local variable that is never read or reassigned, when its starting value has no side effects;
//   - an object key written twice in the same literal (the later one wins, so the earlier one never mattered);
//   - statements after a return, throw, break or continue in the same block.
// It repeats until nothing more is removed, because removing one thing can leave another unused.
// It never touches window.* names, top-level names, function arguments or anything reached by text (eval is not used on the site).
// Run Prettier on the files afterwards (it leaves blank lines where code was).
const fs = require('fs');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;

function pass(src) {
  const ast = parser.parse(src, { sourceType: 'script', errorRecovery: false, attachComment: true });
  const cut = []; // [start, end, what]
  const keepComment = (n) => (n.leadingComments || []).filter((c) => src.slice(c.end, n.start).split('\n').length <= 2);
  const withComments = (n) => {
    const lc = keepComment(n);
    return lc.length ? lc[0].start : n.start;
  };
  traverse(ast, {
    Scope(path) {
      if (path.isProgram()) return;
      for (const [name, b] of Object.entries(path.scope.bindings)) {
        if (b.referenced || b.constantViolations.length) continue;
        const p = b.path;
        if (b.kind === 'hoisted' && p.isFunctionDeclaration()) {
          cut.push([withComments(p.node), p.node.end, 'function ' + name]);
        } else if ((b.kind === 'var' || b.kind === 'let' || b.kind === 'const') && p.isVariableDeclarator() && p.node.id.type === 'Identifier') {
          const init = p.node.init;
          if (init && !p.scope.isPure(init, true)) continue;
          const decl = p.parentPath.node;
          if (decl.declarations.length === 1) {
            if (p.parentPath.parentPath.isForStatement() || p.parentPath.parentPath.isForXStatement()) continue;
            cut.push([withComments(decl), decl.end, 'var ' + name]);
          } else {
            const i = decl.declarations.indexOf(p.node);
            const next = decl.declarations[i + 1], prev = decl.declarations[i - 1];
            if (next) cut.push([p.node.start, next.start, 'var ' + name]);
            else cut.push([prev.end, p.node.end, 'var ' + name]);
          }
        }
      }
    },
    ObjectExpression(path) {
      const seen = new Map();
      const props = path.node.properties;
      props.forEach((pr, i) => {
        if (pr.type !== 'ObjectProperty' || pr.computed) return;
        const k = pr.key.type === 'Identifier' ? pr.key.name : pr.key.type === 'StringLiteral' ? pr.key.value : pr.key.type === 'NumericLiteral' ? String(pr.key.value) : null;
        if (k == null) return;
        if (seen.has(k)) {
          const j = seen.get(k), old = props[j];
          if (path.scope.isPure(old.value, true)) cut.push([withComments(old), props[j + 1].start, 'dup key ' + k]);
        }
        seen.set(k, i);
      });
    },
    'ReturnStatement|ThrowStatement|BreakStatement|ContinueStatement'(path) {
      const body = path.parentPath.isBlockStatement() || path.parentPath.isProgram() ? path.parentPath.node.body : null;
      if (!body) return;
      const i = body.indexOf(path.node);
      const rest = body.slice(i + 1).filter((s) => s.type !== 'FunctionDeclaration');
      if (!rest.length) return;
      // keep var declarations hoisted names alive only if referenced elsewhere: simplest is to skip blocks that declare vars after the jump
      if (rest.some((s) => s.type === 'VariableDeclaration')) return;
      rest.forEach((s) => cut.push([withComments(s), s.end, 'after ' + path.node.type]));
    },
  });
  // drop overlaps (keep outermost)
  cut.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const keep = [];
  let end = -1;
  for (const c of cut) if (c[0] >= end) (keep.push(c), (end = c[1]));
  let out = src;
  for (const c of keep.slice().reverse()) out = out.slice(0, c[0]) + out.slice(c[1]);
  return [out, keep];
}

const write = process.argv.includes('--write');
let total = 0;
for (const f of process.argv.slice(2).filter((a) => !a.startsWith('--'))) {
  let s = fs.readFileSync(f, 'utf8'), all = [], bytes = s.length;
  for (let k = 0; k < 10; k++) {
    const [o, cuts] = pass(s);
    if (!cuts.length) break;
    all = all.concat(cuts.map((c) => c[2]));
    s = o;
  }
  if (!all.length) continue;
  total += bytes - s.length;
  console.log(f.replace(/^.*src\/blocks\//, ''), '-' + (bytes - s.length) + ' bytes:', all.join(', '));
  if (write) fs.writeFileSync(f, s);
}
console.log('total', total, 'bytes', write ? 'removed' : '(dry run)');
