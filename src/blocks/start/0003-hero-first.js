/* Home's hero photos, chosen in the page head (Site Build, Dec 9: speed). The shuffle used to happen inside Home's code, so the first
   photo could only start downloading once all the site's code had arrived and run (about 2.7 s on a slow phone). Choosing it here
   lets the browser fetch it right away. Home (1140-pk-home2.js) reads window.__pkHero instead of shuffling again.
   The list is Zale's Nov 15 reel minus the three frames the Nov 22 panel dropped (ss172, p563, p775). Upright phones get the copy
   cut to the part a phone shows (pf/hero/). */
(function () {
  var A = [
    { i: 'i/r3-hood-windmill.jpg', p: '60% 50%' },
    { i: 'i/r3-home-hero.jpg', p: '78% 50%' },
    { i: 'i/hh-grove-hammock-2026.jpg', p: '45% 50%' },
    { i: 'i/hh-cherry-arches-2023.jpg', p: '50% 50%' },
    { i: 'i/hh-galaxy-piss-2026.jpg', p: '38% 50%' },
    { i: 'i/p746.jpg', p: '50% 50%' },
    { i: 'i/318.jpg', p: '50% 50%' },
    { i: 'court-fish-night-2025-a.jpg', p: '60% 50%' },
    { i: 'i/hh-lucky-onlies-2026.jpg', p: '45% 50%' },
  ];
  for (var k = A.length - 1; k > 0; k--) {
    var j = Math.floor(Math.random() * (k + 1)),
      x = A[k];
    A[k] = A[j];
    A[j] = x;
  }
  window.__pkHero = A;
  window.__pkHeroCrop = function () {
    try {
      return Math.min(screen.width, screen.height) < 600 && window.innerHeight > window.innerWidth;
    } catch (e) {
      return false;
    }
  };
  window.__pkHeroSrc = function (x) {
    return window.__pkHeroCrop() ? 'pf/hero/' + x.i.split('/').pop().replace(/\.jpe?g$/i, '.webp') : x.i;
  };
  /* only when the visit starts on Home */
  if (/^#?\/?$/.test(location.hash || '')) {
    /* an upright phone starting on Home gets the instant first screen (tools/first_screen.js) instead of the loading splash */
    window.__pkFirst = window.__pkHeroCrop();
    var l = document.createElement('link');
    l.rel = 'preload';
    l.as = 'image';
    l.href = window.__pkHeroSrc(A[0]);
    l.setAttribute('fetchpriority', 'high');
    document.head.appendChild(l);
  }
})();
