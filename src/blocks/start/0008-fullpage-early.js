/* Zale Dec 14 (jerky pages): year, artist, Lineup and Watch pages are full screen below 900px (no site header).
   The full-page code (0420) loads with those pages, so on a first visit the header drew and then left: a 79px jump.
   This decides it from the address before the first paint and on every address change, and carries the one CSS rule
   that hides the header. 0420 keeps doing the rest (back arrow, video-open check, the page's own styles). */
(function () {
  var H = document.documentElement;
  function isApp() {
    try {
      return navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    } catch (e) {
      return false;
    }
  }
  function routeOf(h) {
    h = String(h || '').replace(/^#\/?/, '');
    if (/^\d{4}\/artist\//.test(h)) return 'act';
    if (/^\d{4}(\/|$|\?)/.test(h)) return 'past';
    return h.split(/[\/?]/)[0] || 'home';
  }
  function decide() {
    var r = routeOf(location.hash),
      tab = ['lineup', 'archive', 'watch'].indexOf(r) >= 0,
      on = window.innerWidth < 900 && (tab || r === 'past' || r === 'act');
    H.classList.toggle('pk-fullpg', on);
    H.classList.toggle('pk-fullpg-noar', on && tab && !isApp());
  }
  try {
    var st = document.createElement('style');
    st.id = 'pk-fullpg-early';
    st.textContent =
      'html.pk-fullpg body #root .pkp>header,html.pk-fullpg body footer,html.pk-fullpg body .pl-foot,html.pk-fullpg body #pk-appban,html.pk-fullpg body nav[aria-label="App"]{display:none!important}' +
      'html.tk7-step-tuck #root header{margin-top:calc(-1*var(--pk-hdrh,79px))}';
    (document.head || H).appendChild(st);
  } catch (e) {}
  /* Dec 15 (design_home-164): a cold load straight onto a ticket step on a phone starts with the header already tucked,
     so it doesn't draw and then leave (~0.22 shift). Only on load: 1080's stepTuck owns the class after that. */
  try {
    if (window.innerWidth < 768 && /^#\/tickets\/./.test(location.hash)) H.classList.add('tk7-step-tuck');
  } catch (e) {}
  decide();
  /* Dec 15 (design_home-166 #5): remember the page you came from, so a page that scrolls itself on arrival (Home's Tickets
     section) can land at once instead of sliding down from the top */
  window.__pkPrevHash = '';
  addEventListener(
    'hashchange',
    function (e) {
      try {
        window.__pkPrevHash = String(e.oldURL || '').split('#')[1] || '/';
        window.__pkPrevAt = Date.now();
      } catch (x) {}
    },
    true
  );
  addEventListener('hashchange', decide, true);
  addEventListener('popstate', decide, true);
  /* the app moves between pages with history.pushState / replaceState, which fire no event: check right after each */
  ['pushState', 'replaceState'].forEach(function (k) {
    try {
      var f = history[k];
      history[k] = function () {
        var oh = location.hash,
          r = f.apply(this, arguments);
        try {
          if (location.hash !== oh) {
            window.__pkPrevHash = oh.replace(/^#/, '') || '/';
            window.__pkPrevAt = Date.now();
          }
        } catch (e) {}
        try {
          decide();
        } catch (e) {}
        return r;
      };
    } catch (e) {}
  });
})();

/* Dec 15 (Zale's Dec 14 ruling, design_home-175): the ticket steps get the sitewide round back arrow at top left on phones,
   where the header tucks away. It returns to the page you entered tickets from; your picks stay saved. No X, no logo bar;
   the step's own Back button stays as it is. */
(function () {
  var TK = /^#\/tickets\/./,
    entry = '',
    btn = null;
  function isTk(h) {
    return TK.test(h || '');
  }
  var depth = 0;
  function note(oldH, newH) {
    if (isTk(newH) && !isTk(oldH)) {
      if (!/^#\/tickets\/?$/.test(oldH || '')) entry = (oldH || '#/').replace(/^#?/, '#') || '#/';
      depth = 0;
    } else if (isTk(newH) && isTk(oldH)) depth = Math.max(0, depth + (stepIx(newH) > stepIx(oldH) ? 1 : -1));
  }
  function stepIx(h) {
    var s = (String(h || '').match(/^#\/tickets\/([a-z]+)/) || [])[1] || '';
    return ['days', 'who', 'sleep', 'stay', 'travel', 'go', 'extras', 'plan'].indexOf(s);
  }
  function show() {
    try {
      var on = isTk(location.hash) && window.innerWidth < 768;
      if (on && !btn) {
        if (!document.getElementById('pk-tkbk-css')) {
          var st = document.createElement('style');
          st.id = 'pk-tkbk-css';
          st.textContent =
            '.pk-tkbk{position:fixed;z-index:60;top:calc(12px + env(safe-area-inset-top,0px));left:calc(12px + env(safe-area-inset-left,0px));width:44px;height:44px;border-radius:50%;border:0;padding:0;display:grid;place-items:center;background:rgba(8,10,7,.62);color:#F2EDE3;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer}' +
            '.pk-tkbk svg{width:22px;height:22px}.pk-tkbk:focus-visible{outline:2px solid #F2CF62;outline-offset:2px}' +
            'html:not(.tk7-step-tuck) .pk-tkbk{display:none}';
          /* the step names make room for it in 1067 (Design Studio) */
          (document.head || document.documentElement).appendChild(st);
        }
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pk-tkbk';
        btn.setAttribute('aria-label', 'Back');
        btn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
        btn.addEventListener('click', function () {
          /* Dec 15 (Zale 17:48, design_studio-300): one step back, like browser back. From Days, the first step, it leaves
             tickets to the page you came from (Home on a cold load), picks kept. */
          if (!/^#\/tickets\/days/.test(location.hash) && depth > 0) {
            history.back();
            return;
          }
          var to = entry || '#/';
          entry = '';
          depth = 0;
          try {
            if (window.__pkGo && /^#\/?$/.test(to)) window.__pkGo('home', {});
            else location.hash = to;
          } catch (x) {
            location.hash = to;
          }
        });
        (document.body || document.documentElement).appendChild(btn);
      }
      if (btn) btn.hidden = !on;
    } catch (e) {}
  }
  var last = location.hash;
  function check() {
    var h = location.hash;
    if (h !== last) {
      note(last, h);
      last = h;
    }
    show();
  }
  addEventListener('hashchange', check);
  addEventListener('popstate', check);
  addEventListener('resize', show);
  ['pushState', 'replaceState'].forEach(function (k) {
    try {
      var f = history[k];
      history[k] = function () {
        var r = f.apply(this, arguments);
        try {
          check();
        } catch (e) {}
        return r;
      };
    } catch (e) {}
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
