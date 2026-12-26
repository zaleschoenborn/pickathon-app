/* Farm -405 (Zale's redraw hunt): a class on the page is written only when it changes, so timer passes at rest write nothing */
window.__dsT = function (e, c, o) { o = !!o; if (e && e.classList.contains(c) !== o) e.classList.toggle(c, o); };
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
    __dsT(H, 'pk-fullpg', on);
    __dsT(H, 'pk-fullpg-noar', on && tab && !isApp());
    /* the pages on the shared Cover Page wear the phone's round buttons from the first paint. 0012 put the class on half a second later and the page jumped 79px (site_build-578) */
    if (window.innerWidth < 900 && ['plan', 'about-us', 'get-involved', 'partners', 'build'].indexOf(r) >= 0) __dsT(H, 'pk-apptop', true);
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
  /* Dec 25 (Zale 23:36: "Back should return it from wherever you came"): the addresses walked in this visit, the page before Tickets
     first. As long as there is one below, the round Back is the phone's own Back, so the two never disagree. */
  var trail = [];
  function note(oldH, newH) {
    if (!isTk(newH)) {
      trail = [];
      return;
    }
    if (!isTk(oldH)) {
      if (!/^#\/tickets\/?$/.test(oldH || '')) entry = (oldH || '#/').replace(/^#?/, '#') || '#/';
      trail = [oldH || '#/', newH];
    } else {
      if (!trail.length) trail = [oldH];
      if (window.__pkTkRep === newH) trail[trail.length - 1] = newH; /* the ticket steps swapped this address in place: nothing new is behind it */
      else if (trail.length > 1 && trail[trail.length - 2] === newH) trail.pop();
      else trail.push(newH);
    }
  }
  function stepIx(h) {
    var s = (String(h || '').match(/^#\/tickets\/([a-z]+)/) || [])[1] || '';
    return ['days', 'who', 'sleep', 'stay', 'travel', 'go', 'extras', 'plan'].indexOf(s);
  }
  function show() {
    try {
      /* Dec 25 (design_home-391): a phone turned sideways is wider than 768 but still needs Back. Home's sideways strip (1068) leaves
         56px for it on every step but Days, which has its own X. */
      var side = window.innerWidth >= 768 && window.innerWidth < 1024 && window.innerHeight <= 500 && window.innerWidth > window.innerHeight;
      var on = isTk(location.hash) && (window.innerWidth < 768 || (side && stepIx(location.hash) > 0));
      if (on && !btn) {
        if (!document.getElementById('pk-tkbk-css')) {
          var st = document.createElement('style');
          st.id = 'pk-tkbk-css';
          st.textContent =
            '.pk-tkbk{position:fixed;z-index:60;top:calc(12px + env(safe-area-inset-top,0px));left:calc(12px + env(safe-area-inset-left,0px));width:44px;height:44px;border-radius:50%;border:0;padding:0;display:grid;place-items:center;background:rgba(8,10,7,.62);color:#F2EDE3;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer}' +
            '.pk-tkbk svg{width:22px;height:22px}.pk-tkbk:focus-visible{outline:2px solid #F2CF62;outline-offset:2px}' +
            'html:not(.tk7-step-tuck) .pk-tkbk{display:none}' +
            '@media (orientation:landscape) and (max-height:500px) and (min-width:768px) and (max-width:1023px){html:not(.tk7-step-tuck) .pk-tkbk:not([hidden]){display:grid;left:calc(max(0px,(100vw - 720px) / 2) + 12px)}}' +
            '.pk-tkbk[hidden]{display:none}';
          /* the step names make room for it in 1067 (Design Studio) */
          (document.head || document.documentElement).appendChild(st);
        }
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pk-tkbk';
        btn.setAttribute('aria-label', 'Back');
        btn.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>';
        btn.addEventListener('click', function () {
          /* Dec 25 (Zale 23:36): Back goes where you came from: the page before Tickets, or the step you were just on. It replaces
             "always the step before" (Dec 24 02:50); the step list on the step's name is the way to an earlier step.
             Opened straight on a later step (a link, a reload, the app reopened), nothing is behind it: then it is the step before. */
          if (trail.length > 1) {
            history.back();
            return;
          }
          if (!/^#\/tickets\/days/.test(location.hash)) {
            try {
              if (window.__pkTkPrev && window.__pkTkPrev()) return;
            } catch (x) {}
          }
          var to = entry || '#/';
          entry = '';
          trail = [];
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
      window.__pkTkRep = '';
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
  window.addEventListener('resize', show); /* turning the phone */
})();

/* Dec 18 (Site Build, design_studio-497/-498, Zale Dec 17 18:17 and 20:26): desktop header back arrow. On desktop (1024+) every
   page but Home gets a 40px back disc left of the logo, inside the header so it rides with it when the header hides on scroll.
   One step back (Home when the visitor arrived here directly). Look matches the phone back disc; hover turns the ring gold. */
(function () {
  try {
    var mq = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : null;
    var st = document.createElement('style');
    st.textContent = '.pk-dbk{flex:0 0 auto;width:40px;height:40px;margin:0 14px 0 0;padding:0;border-radius:50%;border:1.5px solid rgba(242,237,227,.6);'
      + 'background:rgba(21,17,15,.8);box-shadow:0 2px 12px rgba(0,0,0,.35);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;'
      + 'align-self:center;transition:border-color .15s}.pk-dbk:hover{border-color:#D4A945}.pk-dbk:focus-visible{outline:2px solid #D4A945;outline-offset:3px}'
      + '.pk-dbk svg{width:20px;height:20px;display:block}'
      /* Dec 19 (design_farm-370, Zale Dec 18 23:58 "I want to know kind of where it's going"): where the disc goes, shown on hover/focus */
      + '.pk-dbk-l{position:absolute;left:0;top:calc(100% + 7px);white-space:nowrap;pointer-events:none;'
      + 'font:700 .875rem/1 \"Bricolage Grotesque\",system-ui,sans-serif;color:#F2EDE3;text-shadow:0 1px 8px rgba(0,0,0,.85),0 0 2px rgba(0,0,0,.9);'
      + 'opacity:0;transition:opacity .15s}.pk-dbk:hover .pk-dbk-l,.pk-dbk:focus-visible .pk-dbk-l{opacity:1}';
    (document.head || document.documentElement).appendChild(st);
    function isHome() { var h = location.hash || ''; return !h || h === '#' || h === '#/' || /^#\/(home)?(\?|$)/.test(h); }
    function hdr() {
      var im = document.querySelectorAll('header img[src*="logo27-bat-h"]');
      for (var i = 0; i < im.length; i++) { var h = im[i].closest('header'); if (h && h.offsetParent !== null) return { h: h, logo: im[i].closest('button') || im[i] }; }
      return null;
    }
    var btn = null, obs = null;
    function make() {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pk-dbk'; b.setAttribute('aria-label', 'Back');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#F2EDE3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg><span class="pk-dbk-l" aria-hidden="true"></span>';
      return b;
    }
    /* the screen one step back: the entry under the top of the app's stack (Home when there is none), in the menu's words */
    function dest() {
      var e = null;
      try { var A = window.__pkApp, s = (A && A.state && A.state.stack) || []; if (s.length > 1) e = s[s.length - 2]; } catch (x) {}
      if (!e) return 'Home';
      var r = e.r || '';
      if (r === 'home' || r === 'why' || r === 'map') return 'Home';
      if (r === 'lineup') return e.arch ? 'Archive' : 'Lineup';
      if (r === 'hoods' || r === 'hood' || r === 'places') return 'The Farm';
      if (r === 'act' && e.n) return String(e.n);
      if (r === 'past' && e.y) return 'Pickathon ' + e.y;
      var M = { watch: 'Watch', build: 'Join us', getinv: 'Join us', partners: 'Join us', tickets: 'Tickets', mine: 'My Pickathon',
        schedule: 'Schedule', info: 'Plan your trip', plan: 'Plan your trip', stories: 'Stories', search: 'Search', press: 'Press', about: 'About', aboutus: 'About' };
      return M[r] || 'previous page';
    }
    function label(b) {
      var n = dest(), l = b.querySelector('.pk-dbk-l');
      try { var lx = lxStep(), m = lx && /^Back to (.+)$/.exec(lx.getAttribute('aria-label') || ''); if (m) n = m[1]; } catch (x) {}
      if (l && l.textContent !== 'Back to ' + n) l.textContent = 'Back to ' + n;
      if (b.getAttribute('aria-label') !== 'Back to ' + n) b.setAttribute('aria-label', 'Back to ' + n);
    }
    /* Dec 24 (Zale 02:36: Back from a series page returns to Watch): a Watch or Lineup view that has its own Back (a series page's hidden
       .sx-glx, a channel's .sx-back) is one step; the disc takes that step first, as the phone disc does (0012), and names it */
    function lxStep() {
      var hs = document.querySelectorAll('.lx-host');
      for (var k = 0; k < hs.length; k++) {
        var r = hs[k].shadowRoot, a = r && r.querySelector('#arc[data-view] .sx-back,#arc[data-view] .sx-glx');
        if (a && hs[k].getClientRects().length) return a;
      }
      return null;
    }
    function goBack() {
        var lx = null; try { lx = lxStep(); } catch (x) {}
        if (lx) { lx.click(); return; }
        /* same as the phone back disc (0420): one step down the app's stack, else Home */
        try { var A = window.__pkApp, s = (A && A.state && A.state.stack) || []; if (s.length > 1) { history.back(); return; } } catch (x) {}
        if (window.__pkGo) { try { window.__pkGo('home', {}); return; } catch (x) {} }
        location.hash = '#/';
    }
    /* the page swaps the mousedown target, so a mouse never produces a click here: act on a press and release on the disc
       (taken at the window first); click stays for the keyboard (Enter/Space give detail 0) */
    function onDbk(e) { return e.target && e.target.closest ? e.target.closest('.pk-dbk') : null; }
    var downOn = false, upAt = 0;
    addEventListener('pointerdown', function (e) { downOn = !!onDbk(e); }, true);
    addEventListener('pointerup', function (e) {
      if (!downOn || !onDbk(e)) { downOn = false; return; }
      downOn = false; upAt = Date.now(); e.preventDefault(); e.stopPropagation(); goBack();
    }, true);
    addEventListener('click', function (e) {
      if (!onDbk(e)) return;
      e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (Date.now() - upAt > 600) goBack();
    }, true);
    function style(b) {
      /* inline with priority: the site's global button rules otherwise force 52px and no fill */
      var P = { width: '40px', height: '40px', 'min-width': '40px', 'min-height': '40px', padding: '0', margin: '0 14px 0 0', 'border-radius': '50%',
        border: '1.5px solid rgba(242,237,227,.6)', background: 'rgba(21,17,15,.8)', 'box-shadow': '0 2px 12px rgba(0,0,0,.35)', position: 'relative', overflow: 'visible' };
      for (var k in P) b.style.setProperty(k, P[k], 'important');
      b.addEventListener('mouseenter', function () { try { label(b); } catch (x) {} b.style.setProperty('border-color', '#D4A945', 'important'); });
      b.addEventListener('focus', function () { try { label(b); } catch (x) {} });
      b.addEventListener('mouseleave', function () { b.style.setProperty('border-color', 'rgba(242,237,227,.6)', 'important'); });
    }
    function sync() {
      var on = mq && mq.matches && !isHome(), x = hdr();
      if (x && !(x.logo.getBoundingClientRect().width > 0)) x = null;   /* tablet header: the desktop logo is hidden */
      if (!on || !x) { if (btn && btn.parentNode) btn.parentNode.removeChild(btn); return; }
      if (!btn) { btn = make(); style(btn); }
      label(btn);
      if (btn.parentNode !== x.logo.parentNode || btn.nextSibling !== x.logo) x.logo.parentNode.insertBefore(btn, x.logo);
      if (!obs && window.MutationObserver) { obs = new MutationObserver(function () { if (!btn.isConnected) sync(); }); }
      if (obs) { obs.disconnect(); obs.observe(x.h, { childList: true, subtree: true }); }
    }
    function soon() { requestAnimationFrame(function () { requestAnimationFrame(sync); }); setTimeout(sync, 600); }
    addEventListener('hashchange', soon); addEventListener('popstate', soon); addEventListener('load', soon);
    /* the app moves with pushState / replaceState, which fire no event */
    ['pushState', 'replaceState'].forEach(function (k) {
      try { var f = history[k]; history[k] = function () { var r = f.apply(this, arguments); try { soon(); } catch (e) {} return r; }; } catch (e) {}
    });
    if (mq && mq.addEventListener) mq.addEventListener('change', soon);
    document.addEventListener('DOMContentLoaded', soon); soon();
  } catch (e) {}
})();
