/* Home's hero photos, chosen in the page head (Site Build, Dec 9: speed). The shuffle used to happen inside Home's code, so the first
   photo could only start downloading once all the site's code had arrived and run (about 2.7 s on a slow phone). Choosing it here
   lets the browser fetch it right away. Home (1140-pk-home2.js) reads window.__pkHero instead of shuffling again.
   The list is Zale's Dec 23 reel (29 photos). Upright phones get the copy cut to the part a phone shows (pf/hero/). */
(function () {
  /* Dec 23 (Zale's 29 picks, photo_catalog-496, home_hero_reel_dec23_draft1.csv). Each visit shows a set walk of eight
     (rules below). p is the laptop position. Dec 25 (Zale 08:24: zoom out, subject above the words): an upright phone shows the photo
     only between the logo and the headline, so it sees about two thirds of its width, not one third; h is its position there, set by eye. Copies made by work/design_home/hero_reel_site/make_hero_reel_v1.py. */
  var A = [
    { i: 'i/hr06-woods-feufollet-2022.jpg', p: '50% 100%', h: '50% 50%' },
    { i: 'i/hr01-galaxy-barn-gel-2023.jpg', p: '34% 100%', h: '50% 50%' },
    { i: 'i/hr02-grove-friendship-2026.jpg', p: '88% 100%', h: '50% 50%' },
    { i: 'i/hr03-cherry-hill-farm-2023.jpg', p: '46% 100%', h: '26% 50%' },
    { i: 'i/hr04-galaxy-barn-piss-2026.jpg', p: '37% 17%', h: '50% 50%' },
    { i: 'i/hr05-courtyard-farm-2024.jpg', p: '49% 100%', h: '50% 50%' },
    { i: 'i/hr07-courtyard-farm-2026.jpg', p: '56% 100%', h: '50% 50%' },
    { i: 'i/hr08-cherry-hill-pahua-2024.jpg', p: '34% 100%', h: '10% 50%' },
    { i: 'i/hr09-market-farm-2022.jpg', p: '40% 94%', h: '45% 50%' },
    { i: 'i/hr10-woods-they-hate-change-2023.jpg', p: '47% 83%', h: '50% 50%' },
    { i: 'i/hr11-windmill-wayward-girls-soul-club-2026.jpg', p: '66% 62%', h: '76% 50%' },
    { i: 'i/hr12-paddock-derya-y-ld-r-m-2025.jpg', p: '48% 100%', h: '50% 50%' },
    { i: 'i/hr13-market-djs-2026.jpg', p: '31% 0%', h: '50% 50%' },
    { i: 'i/hr14-paddock-being-dead-2025.jpg', p: '47% 100%', h: '50% 50%' },
    { i: 'i/hr15-courtyard-djs-2025.jpg', p: '58% 100%', h: '55% 50%' },
    { i: 'i/hr16-grove-taylor-kingman-and-the-electric-sk.jpg', p: '50% 94%', h: '50% 50%' },
    { i: 'i/hr17-courtyard-flow-yoga-with-danny-meza-2024.jpg', p: '58% 100%', h: '50% 50%' },
    { i: 'i/hr18-grove-mikaela-davis-2023.jpg', p: '54% 94%', h: '50% 50%' },
    { i: 'i/hr19-market-food-2024.jpg', p: '30% 100%', h: '100% 50%' },
    { i: 'i/hr20-paddock-shakey-graves-2026.jpg', p: '47% 88%', h: '50% 50%' },
    { i: 'i/hr21-market-food-2025.jpg', p: '42% 49%', h: '38% 50%' },
    { i: 'i/hr22-paddock-automatic-2026.jpg', p: '34% 100%', h: '24% 50%' },
    { i: 'i/hr23-market-food-2024.jpg', p: '34% 100%', h: '50% 50%' },
    { i: 'i/hr24-galaxy-barn-frente-cumbiero-2025.jpg', p: '42% 100%', h: '50% 50%' },
    { i: 'i/hr25-curation-food-2025.jpg', p: '56% 94%', h: '50% 50%' },
    { i: 'i/hr26-galaxy-barn-ty-segall-2015.jpg', p: '46% 55%', h: '50% 50%' },
    { i: 'i/hr27-curation-madison-mcferrin-2023.jpg', p: '24% 100%', h: '7% 50%' },
    { i: 'i/hr28-galaxy-barn-richard-swift-hex-band-2019.jpg', p: '35% 94%', h: '17% 50%' },
    { i: 'i/hr29-windmill-sprig-of-that-2023.jpg', p: '46% 100%', h: '50% 50%' },
  ];
  var up = false;
  try {
    up = Math.min(screen.width, screen.height) < 600 && window.innerHeight > window.innerWidth;
  } catch (e) {}
  if (up)
    A.forEach(function (x) {
      x.f = x.p; /* the laptop position, for the phone turned sideways */
      x.p = x.h;
    });
  /* Each visit shows eight of the 29 (Zale 17:53: nobody sees more than about eight; the rest are a pool for other pages), every one a
     different place. Zale 18:16, the walk: start in the Woods at night (Feufollet), then the Paddock, then the Grove hammocks, then
     the Market, then keep going: PISS in the Galaxy Barn, then three more places. Which Paddock, Market and later photos show
     changes from visit to visit. Gel and the other Galaxy Barn photos stay in the pool. */
  for (var k = A.length - 1; k > 0; k--) {
    var j = Math.floor(Math.random() * (k + 1)),
      x = A[k];
    A[k] = A[j];
    A[j] = x;
  }
  var place = function (x) {
      return x.i.replace(/^i\/hr\d+-/, '').split('-')[0];
    },
    take = function (re) {
      for (var n = 0; n < A.length; n++) if (re.test(A[n].i)) return A.splice(n, 1)[0];
      return null;
    },
    B = [take(/hr06-/), take(/hr(12|22)-/), take(/hr02-/), take(/hr\d+-market-/), take(/hr04-/)],
    used = { woods: 1, paddock: 1, grove: 1, market: 1, galaxy: 1 },
    n;
  for (n = 0; n < A.length && B.length < 8; n++)
    if (!used[place(A[n])]) {
      used[place(A[n])] = 1;
      B.push(A[n]);
    }
  A = B.filter(function (x) {
    return x;
  });
  window.__pkHero = A;
  window.__pkHeroCrop = function () {
    try {
      return Math.min(screen.width, screen.height) < 600 && window.innerHeight > window.innerWidth;
    } catch (e) {
      return false;
    }
  };
  window.__pkHeroSrc = function (x) {
    return window.__pkHeroCrop() ? 'pf/hero/' + x.i.split('/').pop().replace(/^hr/, 'hz').replace(/\.jpe?g$/i, '.webp') : x.i;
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
