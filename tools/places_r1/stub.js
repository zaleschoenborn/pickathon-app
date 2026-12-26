/* pk-places-stub: Places loads on demand (speed step 2, Nov 22 2026). Source: tools/places_r1/stub.js.
   The map and neighborhood pages (about 110 KB compressed of code and styles) now live in pages/places.js and pages/places.css.
   They load the first time a page that draws the map renders (the page shows nothing for that moment, never half-styled), or as a quiet
   prefetch a few seconds after the first screen, or at once when the address is already a Places or neighborhood page. */
(function () {
  'use strict';
  /* the build number comes from the page's own tag: window.__pkBuild is not set yet when this runs, so until Dec 26 the Farm's files were asked for without it */
  var B = document.querySelector('meta[name="pk-build"]'), V = B ? '?v=' + B.content : '', J = 'pages/places.js' + V, C = 'pages/places.css' + V, st = 0, warm = 0;
  /* the page never pinch-zooms (Zale, Nov 20); this stays on from the first screen, as before */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) { document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
  function hint(rel, href, as, hi) { var l = document.createElement('link'); l.rel = rel; l.href = href; if (as) l.as = as; if (hi) l.setAttribute('fetchpriority', 'high'); document.head.appendChild(l); }
  /* the farm map is the first thing the page shows: it starts with the code, not after it (Dec 25). The name must match mapSrc() in places.js */
  var MAP = 'farmmap/' + ((window.innerWidth || 999) < 600 ? 'map6.webp?v=10' : 'map5.webp?v=10');
  var mapOn = 0; function map() { if (mapOn) return; mapOn = 1; hint('preload', MAP, 'image', 1); }
  /* The Farm's front page on a phone or an upright tablet: the map picture shows as soon as it is in, about half a second before the code can draw it (site_build-593).
     It sits exactly where startView() in places.js puts the map (see stub.css), and goes once the real map has painted over the same spot. */
  function early() {
    var w = window.innerWidth || 0, guide = ''; try { guide = sessionStorage.getItem('pkfarm.guide') || ''; } catch (e) { }
    if (guide || w >= 900 || (window.innerHeight || 0) < w || !/^#\/neighborhoods\/?$/.test(location.hash) || document.getElementById('pkpl-early')) return;
    var d = document.createElement('div'); d.id = 'pkpl-early'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<img src="' + MAP + '" alt="" decoding="async">'; document.body.appendChild(d);
    var t0 = Date.now(), off = function () { if (d.parentNode) d.parentNode.removeChild(d); };
    (function look() {
      var im = document.querySelector('.pkpl-base'), box = im && im.parentNode;
      if (!/^#\/neighborhoods/.test(location.hash) || Date.now() - t0 > 20000) return off();
      if (st === 2 && im && im.complete && box.style.transform) return requestAnimationFrame(function () { requestAnimationFrame(function () { d.className = 'go'; setTimeout(off, 260); }); });   /* it fades, because the real map lays its shading over the same picture */
      requestAnimationFrame(look);
    })();
  }
  function prefetch(kind) { if (kind === 'preload') map(); if (warm) return; warm = 1; hint(kind, C, 'style'); hint(kind, J, 'script'); }
  function end() { st = 2; document.body.classList.remove('pkpl-ld'); }
  function load() {
    if (st) return; st = 1;
    document.body.classList.add('pkpl-ld'); early();
    prefetch('preload');
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = C;
    l.onload = function () { var s = document.createElement('script'); s.src = J; s.onload = function () { end(); if (!window.__pkPlaces) st = 0; }; s.onerror = function () { end(); st = 0; }; document.head.appendChild(s); };
    l.onerror = function () { end(); st = 0; };
    document.head.appendChild(l);
  }
  var render0 = window.__render;
  if (typeof render0 === 'function') window.__render = function () { var r = render0.apply(this, arguments); if (!window.__pkPlaces && document.getElementById('pkpl')) load(); return r; };
  /* Dec 8 (build 5672): the page loader (1990-pk-pages-loader.js) warms Places in its turn, from the likely-next-page table in src/pages.json
     ("places" in _next). This stub's own quiet prefetch below only runs on a build without that table. */
  window.__pkPlacesWarm = function () { prefetch('prefetch'); };
  if (/^#\/(\d{4}\/)?(hood\/|neighborhoods)/.test(location.hash)) prefetch('preload');
  else window.addEventListener('load', function () {
    if (window.__pkPagesNext) return;
    /* wait until the first screen has stopped downloading (no new file for 3 seconds, at most 25), then fetch quietly */
    var q = navigator.connection, n = -1, still = 0, t0 = Date.now();
    if (q && q.saveData) return;
    var tick = setInterval(function () {
      var c = performance.getEntriesByType('resource').length; still = c === n ? still + 1 : 0; n = c;
      if (still >= 3 || Date.now() - t0 > 25000) { clearInterval(tick); (window.requestIdleCallback || function (f) { setTimeout(f, 1); })(function () { prefetch('prefetch'); }); }
    }, 1000);
  });
  window.__pkPlacesLoad = load;
  /* Dec 23 (design_home-299): open the Farm on a named guide. Keys: music, djs, art, family, food, craft, wellness, mission, sustainability.
     Call it, then go to the Farm the way you already do; an unknown key opens the Farm's own front card. Already on the Farm: it switches at once. */
  window.__pkFarmGuide = function (key) {
    var k = String(key || '').toLowerCase(), L = { music: 'Music', djs: 'DJs', art: 'Architecture', family: 'Family', food: 'Food', craft: 'Craft', wellness: 'Wellness', mission: 'Mission', sustainability: 'Sustainability' }[k];
    if (!L) return false;
    if (window.__pkGlass && window.__pkGlass.xp && document.documentElement.classList.contains('pkgl-on')) { window.__pkGlass.xp(L); return true; }
    try { sessionStorage.setItem('pkfarm.guide', k); } catch (e) { return false; }
    return true;
  };
  /* Dec 23 (design_home-289): the farm map as a layer over the page that is showing, the named places lit; X or Escape closes, no address change.
     names = place names as the copy says them (["Lush Camp", "Wild Camp"]). The map code loads on first use. */
  window.__pkMapLayer = function (names) {
    var run = function () { return !!(window.__pkPlaces && window.__pkPlaces.layer && window.__pkPlaces.layer(names)); };
    if (window.__pkPlaces) return run();
    var n = 0, t = setInterval(function () { if (window.__pkPlaces || ++n > 80) { clearInterval(t); run(); } }, 100);
    load(); return true;
  };
})();
