#!/usr/bin/env node
/* Instant first screen (Site Build, Dec 9 2026; Zale picked it for speed).
   Renders Home on an upright phone from the built site, copies what the first screen shows (top bar, ticket strip, hero) and writes it
   into src/shell.html inside <div id="root">, between the FIRST-SCREEN markers. A first visit on a phone then paints that copy as soon
   as the top of the page file arrives, instead of waiting for the whole 1 MB file and the app code. When the app draws, the renderer
   morphs the copy into the live page (same markup, same styles) and Home rebuilds its own part in place.
   The ticket strip keeps the sale round and price of the moment it was captured; the live page replaces it within seconds, and
   rerunning this tool with each build keeps it current. What is left out of the copy: everything below the hero, the hero's other frames (src/blocks/start/0003-hero-first.js sets the one
   photo), scripts, videos and iframes.
   Run after any change to Home's first screen:  node tools/first_screen.js && python3 tools/site_src.py build
   (needs Playwright; the result is committed, so the publish step does not run this). */
const path = require('path'),
  fs = require('fs');
let pw;
for (const p of ['playwright', '/opt/npm-tools/node_modules/playwright']) {
  try {
    pw = require(p);
    break;
  } catch (e) {}
}
const ROOT = path.resolve(__dirname, '..');
const serve = require(path.join(ROOT, 'tests/lib/serve'));
const SHELL = path.join(ROOT, 'src/shell.html');
const A = '<!--FIRST-SCREEN-->',
  B = '<!--/FIRST-SCREEN-->';

(async () => {
  const [srv, base] = await serve(ROOT);
  const browser = await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome' }).catch(() => pw.chromium.launch());
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(base + '#/', { waitUntil: 'load' });
  await page.waitForSelector('#pkh2 section.h2-s0 .h2-oh-in', { timeout: 30000 });
  await page.waitForTimeout(1500);
  const html = await page.evaluate(() => {
    const r = document.getElementById('root').cloneNode(true);
    const kill = (sel) => r.querySelectorAll(sel).forEach((e) => e.remove());
    const main = r.querySelector('main');
    if (main) [...main.children].forEach((c) => c.id !== 'pkh2' && c.remove());
    const h = r.querySelector('#pkh2');
    if (h) [...h.children].forEach((c) => !c.classList.contains('h2-s0') && c.remove());
    kill('script,video,iframe,.h2-hf');
    const ph = r.querySelector('.h2-oh-ph');
    if (ph) ph.insertAdjacentHTML('afterbegin', '<img class="h2-hf is-on" id="pk-h0" alt="" fetchpriority="high" decoding="async">');
    r.querySelectorAll('[aria-live]').forEach((e) => (e.textContent = ''));
    /* the browser fetches every <img src> it reads, even in a copy that is thrown away on other pages; the gate (shell.html) turns
       data-fs back into src only when the visit starts on Home */
    r.querySelectorAll('img[src]').forEach((e) => {
      e.setAttribute('data-fs', e.getAttribute('src'));
      e.removeAttribute('src');
    });
    return r.innerHTML;
  });
  /* the styles those elements use: every rule (inside @media/@supports too) whose selector matches one of them, plus fonts and
     the html/body classes the app sets, so the copy looks exactly like the live screen before the rest of the styles have arrived */
  const crit = await page.evaluate(() => {
    const keep = new Set([document.documentElement, document.body, document.getElementById('root')]);
    const add = (e) => {
      for (let x = e; x && x !== document.body; x = x.parentElement) keep.add(x);
      e.querySelectorAll('*').forEach((c) => keep.add(c));
    };
    /* the top bar and the app frame's other fixed parts (the phone tab bar, whose styles hide it in a browser tab) */
    document.querySelectorAll('#root .pkp > :not(main)').forEach(add);
    const s0 = document.querySelector('#pkh2 section.h2-s0');
    if (s0) add(s0);
    const els = [...keep];
    const clean = (sel) => sel.replace(/::?(before|after|placeholder|marker|selection|-webkit-[\w-]+|backdrop)\b/g, '').replace(/:(hover|focus|focus-visible|focus-within|active|visited)\b/g, '');
    const hit = (sel) => {
      return sel.split(',').some((one) => {
        const c = clean(one).trim() || '*';
        try {
          return els.some((e) => e.matches(c));
        } catch (x) {
          return false;
        }
      });
    };
    const walk = (rules) => {
      let out = '';
      for (const r of rules) {
        if (r instanceof CSSStyleRule) {
          if (hit(r.selectorText)) out += r.cssText;
        } else if (r instanceof CSSMediaRule || (window.CSSSupportsRule && r instanceof CSSSupportsRule)) {
          const inner = walk(r.cssRules);
          if (inner) out += '@' + (r instanceof CSSMediaRule ? 'media ' + r.conditionText : 'supports ' + r.conditionText) + '{' + inner + '}';
        } else if (r instanceof CSSFontFaceRule || r instanceof CSSKeyframesRule) out += r.cssText;
      }
      return out;
    };
    let css = '';
    for (const sh of document.styleSheets) {
      if (sh.href && !sh.href.startsWith(location.origin)) continue;
      if (sh.ownerNode && sh.ownerNode.id === 'pk-first-css') continue; /* its own last copy */
      try {
        css += walk(sh.cssRules);
      } catch (x) {}
    }
    return { css, html: document.documentElement.className, body: document.body.className };
  });
  await browser.close();
  srv.close();
  let s = fs.readFileSync(SHELL, 'utf8');
  const C1 = '<!--FIRST-CSS-->',
    C2 = '<!--/FIRST-CSS-->';
  const ci = s.indexOf(C1),
    cj = s.indexOf(C2);
  if (ci < 0 || cj < ci) throw new Error('FIRST-CSS markers not found in src/shell.html');
  /* pk-brw is the phone-BROWSER mode: the headless capture is a browser, but the installed app must not get it baked in (start/0010 adds it for real browsers) */
  const cls = JSON.stringify({ h: crit.html.replace(/\s*\bpk-brw\b/g, '').trim(), b: crit.body });
  s =
    s.slice(0, ci + C1.length) +
    '<style id="pk-first-css">' + crit.css.replace(/<\/style/gi, '') + '</style>' +
    '<script>window.__pkFirstCls=' + cls + ';</script>' +
    s.slice(cj);
  console.log('first-screen styles:', Math.round(crit.css.length / 1024), 'KB');
  const i = s.indexOf(A),
    j = s.indexOf(B);
  if (i < 0 || j < i) throw new Error('FIRST-SCREEN markers not found in src/shell.html');
  s = s.slice(0, i + A.length) + html + s.slice(j);
  fs.writeFileSync(SHELL, s);
  console.log('first screen written:', Math.round(html.length / 1024), 'KB');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
