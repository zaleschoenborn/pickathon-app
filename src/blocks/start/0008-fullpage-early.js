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
