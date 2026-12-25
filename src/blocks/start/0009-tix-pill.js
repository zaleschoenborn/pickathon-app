/* Dec 18 (Site Build; Zale 16:43-17:05, design_studio-580/-584): ONE ticket control in the header.
   window.__pkTix() is the one reader of the visitor's ticket state, for every page that draws a ticket control:
     buy  - no tickets yet          -> "Tickets"        (gold)         -> #/tickets/days
     cart - an order started here   -> "Finish tickets" (gold)         -> back to the step they left
     mine - has passes on this device-> "My Pickathon"  (quiet glass)  -> #/mine
   Signals, all kept by Tickets today: pkMyPasses()/pkLastOrder() (passes), window.__pkTkSt (the live order, when Tickets is loaded),
   else localStorage pk27order with a pass picked. This file draws the gold word pill into the phone header spot (#pk-tixp, an island
   the renderer leaves alone). The full-screen pages (Lineup, Watch, the Farm) draw their own 42px round icon from __pkTix(). */
(function () {
  var MAP = { days: 'days', who: 'who', stay: 'sleep', sleep: 'sleep', go: 'travel', travel: 'travel', extras: 'extras', plan: 'plan' };
  function js(k, ss) { try { return JSON.parse((ss ? sessionStorage : localStorage).getItem(k) || 'null'); } catch (e) { return null; } }
  window.__pkTix = function () {
    var mine = null;
    try { mine = (window.pkMyPasses && window.pkMyPasses()) || (window.pkLastOrder && window.pkLastOrder()); } catch (e) {}
    if (mine && (mine.length === undefined || mine.length)) return { state: 'mine', label: 'My Pickathon', href: '#/mine' };
    var st = window.__pkTkSt, o = js('pk27order');
    if (st || (o && o.pass)) {
      var step = (st && st.step) || ((js('pk27tk7s', 1) || {}).step) || 'days';
      return { state: 'cart', label: 'Finish tickets', href: (st && st.href) || '#/tickets/' + (MAP[step] || 'days') };
    }
    return { state: 'buy', label: 'Tickets', href: '#/tickets/days' };
  };
  /* Dec 25 (Zale, get_involved-63): an order that got past the days opens the step it was left on, from every way in. Pages ask here
     whether there is one; the Tickets code (1080) does the opening when #/tickets/days is reached from outside (__pkTkIn). */
  window.__pkTkHalf = function () {
    var o = js('pk27order'), s = '';
    try { s = localStorage.getItem('pk27left') || localStorage.getItem('pk27step') || ''; } catch (e) {}
    return o && o.pass && o.at && s !== 'days' && MAP[s] ? s : '';
  };
  /* popstate comes before hashchange and the router acts on it, so watch the address itself, in every way it can change */
  var lastH = location.hash || '';
  if (/^#\/?tickets/.test(lastH)) window.__pkTkIn = 1; /* the site opened straight on Tickets */
  function noteIn() {
    var n = location.hash || '';
    if (n === lastH) return;
    if (!/^#\/?tickets/.test(n)) {
      window.__pkTkIn = 0;
      /* Dec 25: Back from Days to Home moves with pushState, which fires no hashchange, so the ticket step's full-screen look stayed on
         and Home had no tab bar. 1080 listens for this and puts the page back. */
      if (/^#\/?tickets/.test(lastH)) window.dispatchEvent(new Event('pk-tkleave'));
    } else if (!/^#\/?tickets/.test(lastH)) window.__pkTkIn = window.__pkTkIn || 1;
    lastH = n;
  }
  ['popstate', 'hashchange'].forEach(function (k) {
    window.addEventListener(k, noteIn, true);
  });
  ['pushState', 'replaceState'].forEach(function (k) {
    try {
      var f0 = history[k];
      history[k] = function (st, t, u) {
        /* the router rewrites its own state on every draw; the mark that says "the entry below is the step before" stays on */
        var hs = history.state;
        if (k === 'replaceState' && hs && hs.tkb && st && !st.tkb && /#\/tickets\//.test(String(u || location.hash))) st = Object.assign({}, st, { tkb: 1 });
        var r = f0.call(this, st, t, u);
        noteIn();
        return r;
      };
    } catch (e) {}
  });
  var GLYPH = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="transform:rotate(-18deg)">'
    + '<path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.4a2.6 2.6 0 0 0 0 5.2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.4a2.6 2.6 0 0 0 0-5.2z"/>'
    + '<path d="M15 6.5v1.6M15 11.2v1.6M15 15.9v1.6" stroke-linecap="round"/></svg>';
  try {
    var css = document.createElement('style');
    css.id = 'pk-tixp-css';
    css.textContent =
      '.pk-tixp-w{display:inline-flex;align-items:center;flex:none;margin:0 4px 0 6px}'
      + '.pk-tixp{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;border:0;cursor:pointer;'
      + 'font:650 .9375rem/1 \"Bricolage Grotesque\",system-ui,sans-serif;letter-spacing:0;white-space:nowrap;background:#F2CF62;color:#1A1612;box-shadow:0 2px 10px rgba(0,0,0,.18)}'
      + '.pk-tixp svg{width:18px;height:18px;flex:none}'
      /* Dec 19 (planning_hub-388, user_testing-33, design_home-245): on phones and tablets the cookie bar never sits over Home's ticket bar
         or its day choices; it waits until the ticket bar is gone (no consent means no analytics, so nothing is lost) */
      + '@media (max-width:1023px){html.tk7-hbar-on .pk-ckbar{visibility:hidden}}'
      + '.pk-tixp.is-mine{background:rgba(20,17,18,.38);color:#F2EDE3;border:1.5px solid rgba(242,237,227,.6);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:none}'
      + '.pk-tixp:focus-visible{outline:2px solid #F2CF62;outline-offset:3px}';
    (document.head || document.documentElement).appendChild(css);
  } catch (e) {}
  var last = '';
  function draw(force) {
    var T = window.__pkTix(), key = T.state + '|' + T.href, spots = document.querySelectorAll('.pk-tixp-w');
    if (!spots.length) return;
    for (var i = 0; i < spots.length; i++) {
      var w = spots[i], b = w.querySelector('.pk-tixp');
      if (b && !force && b.getAttribute('data-k') === key) continue;
      w.innerHTML = '<button type="button" class="pk-tixp' + (T.state === 'mine' ? ' is-mine' : '') + '" data-k="' + key + '" data-href="' + T.href + '">' + GLYPH + '<span>' + T.label + '</span></button>';
    }
    last = key;
  }
  /* the header catches taps before its buttons see them (as with the desktop back disc), so the tap is taken at the window first */
  var downOn = false, upAt = 0;
  function onPill(e) { return e.target && e.target.closest ? e.target.closest('.pk-tixp') : null; }
  function go(b) {
    var h = (b && b.getAttribute('data-href')) || window.__pkTix().href;
    if (/^#\/tickets/.test(h)) { try { window.__pkTixKeep = 1; } catch (e) {} }
    if (location.hash !== h) location.hash = h;
  }
  addEventListener('pointerdown', function (e) { downOn = !!onPill(e); }, true);
  addEventListener('pointerup', function (e) {
    var b = onPill(e);
    if (!downOn || !b) { downOn = false; return; }
    downOn = false; upAt = Date.now(); e.preventDefault(); e.stopPropagation(); go(b);
  }, true);
  addEventListener('click', function (e) {
    var b = onPill(e); if (!b) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (Date.now() - upAt > 600) go(b);
  }, true);
  function soon() { requestAnimationFrame(function () { draw(); }); }
  ['hashchange', 'popstate', 'load', 'pk-tkst', 'storage', 'pageshow'].forEach(function (k) { addEventListener(k, soon); });
  document.addEventListener('DOMContentLoaded', soon);
  ['pushState', 'replaceState'].forEach(function (k) {
    try { var f = history[k]; history[k] = function () { var r = f.apply(this, arguments); try { soon(); } catch (e) {} return r; }; } catch (e) {}
  });
  /* the renderer redraws the header on route changes; fill any new empty spot */
  try {
    var mo = new MutationObserver(function () {
      var sp = document.querySelectorAll('.pk-tixp-w');
      for (var i = 0; i < sp.length; i++) if (!sp[i].querySelector('.pk-tixp')) { soon(); return; }
    });
    var start = function () { var r = document.getElementById('root') || document.body; if (r) mo.observe(r, { childList: true, subtree: true }); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  } catch (e) {}
  soon();
})();
