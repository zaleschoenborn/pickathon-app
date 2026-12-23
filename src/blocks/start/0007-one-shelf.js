/* ONE SHELF (Zale Dec 22 12:58 to 14:08; standard: photo-catalog/design_specs/shelf_standard_dec22_draft1.md).
   On for everyone since Dec 22 14:25 (Zale: "I wanna put this on the full live site"). ?shelf=0 turns it off for this browser, ?shelf=1 back on.
   This block runs first: it sets the switch, brings the bottom tabs to every phone page (installed app and phone browsers alike) and
   keeps --s1tab, the tabs' real height on this screen, so the player bar always rests right on top of them. */
(function () {
  var H = document.documentElement, on = true;
  try {
    var q = (location.search + location.hash).match(/[?&]shelf=([01])/);
    if (q) localStorage.setItem('pk-shelf', q[1]);
    on = localStorage.getItem('pk-shelf') !== '0';
    if (q) on = q[1] === '1';
  } catch (e) { on = !/[?&]shelf=0/.test(location.href); }
  window.__S1 = on;
  if (!on) return;
  H.classList.add('s1');
  var N = 'html.s1 body #root#root#root nav[aria-label="App"]:not(#pkz#pkz#pkz)';
  var st = document.createElement('style');
  st.id = 's1-css';
  st.textContent =
    '@media (max-width:899px) and (orientation:portrait){' +
      /* the tabs, on every page; the ticket path hides them (R011) */
      'html.s1.pk-fullpg:not(.pk-tkframe) body #root#root#root nav[aria-label="App"]:not(#pkz#pkz#pkz),html.s1.pkgl-on:not(.pk-tkframe) body #root#root#root nav[aria-label="App"]:not(#pkz#pkz#pkz){display:grid!important}' +
      N + '{position:relative;z-index:70;padding-bottom:max(6px,env(safe-area-inset-bottom,0px))!important}' +
      /* first visit: the cookie strip sits above the player bar, never under it */
      'html.s1 .pk-ckbar:not(#pkz#pkz#pkz){margin-bottom:var(--s1bar,0px)!important}' +
      /* the Farm is its own full screen: it ends where the tabs begin */
      'html.s1.pkgl-on body #pkgl:not(#pkz#pkz#pkz){bottom:var(--s1tab,0px)!important;height:auto!important}' +
    '}';
  document.head.appendChild(st);
  /* the tabs' height as this browser really draws them (home bar, no home bar, toolbar up or down) */
  var last = '';
  function measure() {
    var h = 0;
    try {
      if (window.innerWidth < 900 && !H.classList.contains('pk-tkframe')) {
        var n = document.querySelector('#root nav[aria-label="App"]');
        if (n) { var r = n.getBoundingClientRect(); if (r.height > 20 && r.height < 160 && getComputedStyle(n).visibility !== 'hidden') h = Math.round(r.height); }
      }
    } catch (e) {}
    if (H.classList.contains('pk-tkframe') || H.classList.contains('pk-tkback')) return;   /* sunk: the bar sinks with them and keeps its place */
    if (last !== h + 'px') { last = h + 'px'; H.style.setProperty('--s1tab', last); }
  }
  /* --s1bar: the room the player bar takes while it is up. The opening cards (Lineup, past summers, series) end above it, never under it */
  var lb = '0px';
  function bar() {
    if (H.classList.contains('pk-tkframe') || H.classList.contains('pk-tkback')) return;
    var v = '0px';
    /* Zale Dec 22 17:12: the page behind never shifts while the artist page moves over it. Its room for the bar changes only when the
       artist page covers it completely, or is down */
    var up = document.querySelector('.pk-vo.pk-gb:not(.pk-vo-dock):not(.pk-vo-idle)');
    if (up && window.innerWidth < 900) {
      if (up.classList.contains('s1-go') || (parseFloat(up.style.getPropertyValue('--sy')) || 0) > 0 || !up.querySelector('.pk-gbc.has-played,.pk-gbc.is-play')) return;
      var g2 = up.querySelector('.gdk'), h2 = g2 ? g2.getBoundingClientRect().height : 0; if (!(h2 > 30 && h2 < 160)) return;
      v = Math.round(h2 + 10) + 'px';
    } else
    try { if (window.innerWidth < 900) { var g = document.querySelector('.pk-vo.pk-vo-dock:not(.pk-vo-idle) .gdk'); if (g) { var h = g.getBoundingClientRect().height; if (h > 30 && h < 160) v = Math.round(h + 10) + 'px'; } } } catch (e) {}
    if (v === lb) return;
    lb = v; H.style.setProperty('--s1bar', v); H.style.setProperty('--s1bn', v === '0px' ? '0' : '1');
    requestAnimationFrame(function () { try { dispatchEvent(new Event('resize')); } catch (e) {} });   /* the folds measure themselves again */
  }
  window.__s1Bar = bar;
  setInterval(function () { if (!document.hidden) bar(); }, 700);
  window.__s1Tab = measure;
  addEventListener('resize', measure);
  addEventListener('orientationchange', function () { setTimeout(measure, 300); });
  if (window.visualViewport) visualViewport.addEventListener('resize', measure);
  addEventListener('hashchange', function () { requestAnimationFrame(measure); setTimeout(measure, 400); });
  document.addEventListener('DOMContentLoaded', measure);
  setInterval(function () { if (!document.hidden) measure(); }, 700);
  /* next visit: the last thing played is waiting in the bar, paused (Zale 13:25). The player's code loads once the page is at rest. */
  addEventListener('load', function () {
    setTimeout(function () {
      var P = null;
      try { P = JSON.parse(localStorage.getItem('pk-last') || 'null'); } catch (e) {}
      if (!P || !P.Q || !P.Q.length || window.innerWidth > 899) return;
      var go = function (k) { if (window.__s1Restore) return window.__s1Restore(P); if (k < 40) setTimeout(function () { go(k + 1); }, 250); };
      try { if (window.__pkPagesLoad) window.__pkPagesLoad('player'); } catch (e) {}
      go(0);
    }, 2500);
  });
})();
