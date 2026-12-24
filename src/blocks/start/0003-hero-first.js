/* Home's hero photos, chosen in the page head (Site Build, Dec 9: speed). The shuffle used to happen inside Home's code, so the first
   photo could only start downloading once all the site's code had arrived and run (about 2.7 s on a slow phone). Choosing it here
   lets the browser fetch it right away. Home (1140-pk-home2.js) reads window.__pkHero instead of shuffling again.
   The list is Zale's Dec 23 reel (29 photos). Upright phones get the copy cut to the part a phone shows (pf/hero/). */
(function () {
  /* Dec 23 (Zale's 29 picks, photo_catalog-496, home_hero_reel_dec23_draft1.csv). Zale 17:52 and 17:53: the opener is scenic, not rowdy,
     and each visit shows a mixed eight (rules below). p is the photo's focus point. ph: 0 = too dark under the phone headline, so upright phones skip it
     (the Nov 22 panel rule). Copies made by work/design_home/hero_reel_site/make_hero_reel_v1.py. */
  var A = [
    { i: 'i/hr06-woods-feufollet-2022.jpg', p: '50% 69%' },
    { i: 'i/hr01-galaxy-barn-gel-2023.jpg', p: '34% 65%' },
    { i: 'i/hr02-grove-friendship-2026.jpg', p: '88% 81%' },
    { i: 'i/hr03-cherry-hill-farm-2023.jpg', p: '53% 49%' },
    { i: 'i/hr04-galaxy-barn-piss-2026.jpg', p: '42% 35%' },
    { i: 'i/hr05-courtyard-farm-2024.jpg', p: '49% 55%' },
    { i: 'i/hr07-courtyard-farm-2026.jpg', p: '49% 53%' },
    { i: 'i/hr08-cherry-hill-pahua-2024.jpg', p: '38% 62%' },
    { i: 'i/hr09-market-farm-2022.jpg', p: '21% 45%' },
    { i: 'i/hr10-woods-they-hate-change-2023.jpg', p: '51% 54%' },
    { i: 'i/hr11-windmill-wayward-girls-soul-club-2026.jpg', p: '39% 26%' },
    { i: 'i/hr12-paddock-derya-y-ld-r-m-2025.jpg', p: '53% 59%' },
    { i: 'i/hr13-market-djs-2026.jpg', p: '31% 28%' },
    { i: 'i/hr14-paddock-being-dead-2025.jpg', p: '47% 57%' },
    { i: 'i/hr15-courtyard-djs-2025.jpg', p: '39% 61%' },
    { i: 'i/hr16-grove-taylor-kingman-and-the-electric-sk.jpg', p: '57% 33%' },
    { i: 'i/hr17-courtyard-flow-yoga-with-danny-meza-2024.jpg', p: '58% 46%' },
    { i: 'i/hr18-grove-mikaela-davis-2023.jpg', p: '50% 37%' },
    { i: 'i/hr19-market-food-2024.jpg', p: '48% 73%' },
    { i: 'i/hr20-paddock-shakey-graves-2026.jpg', p: '31% 44%', ph: 0 },
    { i: 'i/hr21-market-food-2025.jpg', p: '45% 42%' },
    { i: 'i/hr22-paddock-automatic-2026.jpg', p: '49% 58%' },
    { i: 'i/hr23-market-food-2024.jpg', p: '34% 49%' },
    { i: 'i/hr24-galaxy-barn-frente-cumbiero-2025.jpg', p: '36% 51%' },
    { i: 'i/hr25-curation-food-2025.jpg', p: '68% 87%' },
    { i: 'i/hr26-galaxy-barn-ty-segall-2015.jpg', p: '46% 39%' },
    { i: 'i/hr27-curation-madison-mcferrin-2023.jpg', p: '65% 56%' },
    { i: 'i/hr28-galaxy-barn-richard-swift-hex-band-2019.jpg', p: '32% 50%' },
    { i: 'i/hr29-windmill-sprig-of-that-2023.jpg', p: '34% 56%' },
  ];
  var up = false;
  try {
    up = Math.min(screen.width, screen.height) < 600 && window.innerHeight > window.innerWidth;
  } catch (e) {}
  if (up)
    A = A.filter(function (x) {
      return x.ph !== 0;
    });
  /* Each visit shows eight of the 29, mixed (Zale 17:53: nobody sees more than about eight; the rest are a pool for other pages).
     Shuffle all, then build the eight: open on one of the scenic three (the Woods at night, or the Paddock twice); PISS is the Galaxy
     Barn photo, in the second to fourth spot; every one of the eight is a different place (Zale 17:55: mix it up across the eight),
     so Gel and the other Galaxy Barn photos sit out for now and stay in the pool. */
  for (var k = A.length - 1; k > 0; k--) {
    var j = Math.floor(Math.random() * (k + 1)),
      x = A[k];
    A[k] = A[j];
    A[j] = x;
  }
  var SHOW = 8,
    place = function (x) {
      return x.i.replace(/^i\/hr\d+-/, '').split('-')[0];
    },
    take = function (re) {
      for (var n = 0; n < A.length; n++) if (re.test(A[n].i)) return A.splice(n, 1)[0];
      return null;
    },
    count = function (L, pl) {
      var c = 0;
      for (var n = 0; n < L.length; n++) if (place(L[n]) === pl) c++;
      return c;
    },
    B = [take(/hr(06|12|22)-/) || A.shift()],
    piss = take(/hr04-/),
    at = 1 + Math.floor(Math.random() * 3),
    n,
    q;
  while (B.length < SHOW && A.length) {
    if (piss && B.length === at) {
      B.push(piss);
      piss = null;
      continue;
    }
    q = -1;
    for (n = 0; n < A.length; n++) {
      var pl = place(A[n]);
      if (pl === 'galaxy') continue;
      if (count(B, pl) >= 1) continue;
      q = n;
      break;
    }
    if (q < 0) break;
    B.push(A.splice(q, 1)[0]);
  }
  A = B;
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
