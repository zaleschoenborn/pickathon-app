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
      'html.pk-fullpg body #root .pkp>header,html.pk-fullpg body footer,html.pk-fullpg body .pl-foot,html.pk-fullpg body #pk-appban,html.pk-fullpg body nav[aria-label="App"]{display:none!important}';
    (document.head || H).appendChild(st);
  } catch (e) {}
  decide();
  addEventListener('hashchange', decide, true);
  addEventListener('popstate', decide, true);
  /* the app moves between pages with history.pushState / replaceState, which fire no event: check right after each */
  ['pushState', 'replaceState'].forEach(function (k) {
    try {
      var f = history[k];
      history[k] = function () {
        var r = f.apply(this, arguments);
        try {
          decide();
        } catch (e) {}
        return r;
      };
    } catch (e) {}
  });
})();
