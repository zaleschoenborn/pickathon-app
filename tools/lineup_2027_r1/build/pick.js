/* pick.js (Dec 2, Zale: shape A, then tabs): ONE picker for Lineup, Archive and every year page.
   A box says what you're looking at. Tapping it opens a sheet between the header and the bottom bar:
   tabs across the top (Music, Comedy, Stories and words, Life at Pickathon; one tab at a time), the kinds of the lit tab
   below (pick as many as you like), and a pinned "Show N acts" that closes it. Reopening lands on your tab with your kinds lit;
   "Clear" goes back to everything. A page with one lineup (Lineup) has no tabs.
   Markup comes from build.py pick_html(); each page passes count(lu, picks) and apply(lu, picks). */
function pkPick(box, opt) {
  var G = JSON.parse(box.getAttribute('data-groups') || '[]');
  var one = G.length === 1;
  var lu = one ? G[0].id : '', picks = [], tlu = lu, tpicks = [];
  var btn = box.querySelector('.pk-b'), word = box.querySelector('.pk-a b');
  var sh = box.querySelector('.pk-sh'), pin = box.querySelector('.pk-in'), body = box.querySelector('.pk-body'), go = box.querySelector('.pk-go');
  function e(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function grp(id) { for (var i = 0; i < G.length; i++) if (G[i].id === id) return G[i]; return null; }
  function label(l, p) {
    if (!l) return box.getAttribute('data-all') || 'Everything';
    var g = grp(l) || {}, nm = g.label || l;
    if (!p.length) return one ? (g.all || 'Every kind') : nm;
    var k = p.length < 3 ? p.join(' + ') : p[0] + ' + ' + (p.length - 1) + ' more';
    return one ? k : nm + ' · ' + k;
  }
  function draw() {
    var g = grp(tlu) || G[0], h = '', tp = '';
    if (opt.flat) {   // Dec 4 (Zale: the series sheet was empty): one list of plain choices, one at a time, and the count says what it counts
      var top0 = box.querySelector('.pk-top'); if (top0) top0.innerHTML = '';
      h += '<p class="pk-h">' + e(opt.q || 'What kind?') + '</p><div class="pk-g">';
      h += '<button type="button" class="pk-t pk-w' + (!tlu ? ' on' : '') + '" data-fl="" aria-pressed="' + !tlu + '">' + e(box.getAttribute('data-all') || 'Everything') + '</button>';
      G.forEach(function (x) { h += '<button type="button" class="pk-t' + (x.id === tlu ? ' on' : '') + '" data-fl="' + e(x.id) + '" aria-pressed="' + (x.id === tlu) + '">' + e(x.label) + '</button>'; });
      h += '</div>'; body.innerHTML = h;
      var nf = opt.count(tlu, []); go.textContent = 'Show ' + nf + (nf === 1 ? ' ' + (opt.one || 'item') : ' ' + (opt.many || 'items')); go.disabled = !nf;
      var cf = box.querySelector('.pk-clear'); if (cf) cf.hidden = true; return;
    }
    /* Dec 6 (Zale: "I should be able to make my choices, it should tell me how many, and I click once"; "I can click multiple styles,
       I'd like to see them all"): two steps in one sheet. 1. what to see, as wrapping tiles (no sideways tabs); 2. the styles of that
       choice, every one visible three across, tap as many as you like; the count below names what it counts. */
    var top_ = box.querySelector('.pk-top'); if (top_) top_.innerHTML = '';
    if (!one) {
      h += '<p class="pk-h">' + e(opt.q1 || '1. What do you want to see?') + '</p><div class="pk-g pk-g3 pk-lus" role="radiogroup">';
      G.forEach(function (x) { h += '<button type="button" role="radio" class="pk-t pk-tab' + (x.id === tlu ? ' on' : '') + '" aria-checked="' + (x.id === tlu) + '" data-pl="' + e(x.id) + '">' + e(x.label) + '</button>'; });
      h += '</div>';
    }
    if (g.kinds && g.kinds.length) {
      h += '<p class="pk-h' + (one ? '' : ' pk-h2') + '">' + e(one ? (g.q || 'What kind of music do you love?') : (g.q2 || '2. Which styles?')) + '</p><p class="pk-s">Tap as many as you like. Nothing lit means every one.</p><div class="pk-g pk-g3">';
      g.kinds.forEach(function (k) { h += '<button type="button" class="pk-t' + (tpicks.indexOf(k) > -1 ? ' on' : '') + '" data-pk="' + e(k) + '" aria-pressed="' + (tpicks.indexOf(k) > -1) + '">' + e(k) + '</button>'; });
      h += '</div>';
    } else if (g.sub) {
      h += '<p class="pk-s pk-only">' + e(g.sub) + '</p>';
    }
    body.innerHTML = h;
    var n = opt.count(tlu, tpicks);
    go.textContent = 'Show ' + n.toLocaleString() + ' ' + (n === 1 ? (g.one || 'act') : (g.many || 'acts'));
    go.disabled = !n;
    var cl = box.querySelector('.pk-clear'); if (cl) cl.hidden = !tpicks.length && !(lu && !one && tlu !== (G[0] && G[0].id));
  }
  // the sheet sits between the app's own header and bottom bar (they are fixed outside this page), so nothing hides under them
  function edge(y) {
    // Dec 3 (Zale: the picker sat under the header and the bottom bar): the app's own bars are often plain flex rows inside one fixed
    // app box, not fixed themselves, so a bar is any HEADER / NAV / FOOTER, a fixed or sticky strip, or a short direct child of a full-screen fixed box.
    var el = document.elementFromPoint(innerWidth / 2, y);
    while (el && el !== document.body && el !== document.documentElement) {
      if (box.contains(el) || (el.classList && el.classList.contains('lx-host'))) return null;
      var cs = getComputedStyle(el), r = el.getBoundingClientRect(), par = el.parentElement, pcs = par ? getComputedStyle(par) : null;
      if (r.height > 0 && r.height < innerHeight * 0.4 && (cs.position === 'fixed' || cs.position === 'sticky' || /^(HEADER|NAV|FOOTER)$/.test(el.tagName) ||
          (pcs && pcs.position === 'fixed' && par.getBoundingClientRect().height >= innerHeight * 0.9 && el.tagName !== 'MAIN'))) return r;
      el = el.parentElement;
    }
    return null;
  }
  function place() {
    sh.style.transform = ''; sh.style.width = ''; sh.style.height = '';
    var r = sh.getBoundingClientRect();
    if (Math.abs(r.top) > 1 || Math.abs(r.height - innerHeight) > 1) { sh.style.transform = 'translate(' + (-r.left) + 'px,' + (-r.top) + 'px)'; sh.style.width = innerWidth + 'px'; sh.style.height = innerHeight + 'px'; }
  }
  /* Stacking (design_studio-136, Site Build Dec 7): a sheet can never rise above the container that holds it, and the picker
     sits in sticky bars (z 20), so the cookie banner (z 60) covered the sheet's last rows. While the sheet is open, every
     ancestor that makes its own layer is lifted to the sheet layer (the section around the Lineup screens is kept out of
     content-visibility for the same reason: block 0180, class lx-sec); closing puts each back exactly as it was. */
  var lifted = [];
  function lift() {
    for (var x = sh.parentElement || (sh.getRootNode() || {}).host; x && x !== document.body; x = x.parentElement || ((x.getRootNode && x.getRootNode()) || {}).host) {
      var cs = getComputedStyle(x);
      if (cs.position !== 'static' && cs.zIndex !== 'auto') { lifted.push([x, 'zIndex', x.style.zIndex]); x.style.zIndex = 'var(--ds-z-sheet, 500)'; }
    }
  }
  function drop() { lifted.forEach(function (a) { a[0].style[a[1]] = a[2]; }); lifted = []; }
  function open() {
    var hd = edge(6), bb = edge(innerHeight - 6);
    var top = hd && hd.top <= 2 ? hd.bottom : 0, bot = bb && bb.bottom >= innerHeight - 2 ? innerHeight - bb.top : 0;
    tlu = lu || (opt.flat ? '' : (G[0] && G[0].id) || ''); tpicks = picks.slice();
    sh.hidden = false; btn.setAttribute('aria-expanded', 'true'); drop(); lift(); place();
    pin.style.bottom = bot + 'px'; pin.style.maxHeight = (innerHeight - top - bot - 8) + 'px';
    draw(); pin.setAttribute('aria-modal', 'true'); try { var f = body.querySelector('.pk-t.on') || body.querySelector('button') || pin.querySelector('.pk-x'); if (f) f.focus({ preventScroll: true }); } catch (e) {}
  }
  function shut() { sh.hidden = true; drop(); btn.setAttribute('aria-expanded', 'false'); try { btn.focus({ preventScroll: true }); } catch (e) {} }
  function commit(l, p) {
    lu = l; picks = p.slice(); word.textContent = label(lu, picks);
    box.classList.toggle('set', !!(lu && !one) || picks.length > 0); opt.apply(lu, picks); shut();
  }
  btn.addEventListener('click', open);
  sh.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t.classList.contains('pk-dim') || t.closest('.pk-x')) { shut(); return; }
    if (t.closest('.pk-go')) { commit(tlu, tpicks); return; }
    if (t.closest('.pk-clear')) { tpicks = []; commit(one ? G[0].id : '', []); return; }
    if (opt.flat) { var fb = t.closest('[data-fl]'); if (fb) { tlu = fb.getAttribute('data-fl'); draw(); } return; }
    var tb = t.closest('.pk-tab'); if (tb) { tlu = tb.getAttribute('data-pl'); tpicks = []; var _s0 = body.scrollTop; draw(); body.scrollTop = _s0; return; }
    var b = t.closest('.pk-t'); if (!b) return;
    var k = b.getAttribute('data-pk'), i = tpicks.indexOf(k);
    if (!k) tpicks = []; else if (i > -1) tpicks.splice(i, 1); else tpicks.push(k);
    var _st = body.scrollTop; draw(); body.scrollTop = _st;
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !sh.hidden) shut(); });
  word.textContent = label(lu, picks);
  return { set: function (l, p) { lu = l; picks = p || []; word.textContent = label(lu, picks); box.classList.toggle('set', !!(lu && !one) || picks.length > 0); opt.apply(lu, picks); } };
}
