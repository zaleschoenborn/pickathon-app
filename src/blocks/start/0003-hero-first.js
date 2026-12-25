/* Home's hero photos, chosen in the page head (Site Build, Dec 9: speed), so the browser fetches the first one right away. Home
   (1140-pk-home2.js) reads window.__pkHero, and asks window.__pkHeroDraw() for a new eight each time the visitor comes back to Home. */
(function () {
  /* The fresh eight (Zale Dec 24 21:57; Dec 25 00:27: five performance photos and three others). Every time Home opens it draws eight
     from this pool: five performance photos from five different neighborhoods, and three from Camping, Wellness, Food, Family and DJs.
     Pool: Zale's 5s, 2022 on, live from tools/photo_query.py, each cut by eye behind the hero's own words so the subject sits between
     the dates and the headline. Copies, cuts and list: Dropbox work/design_home/hero_pool_dec25/ (hero_pool_v1.csv).
     One entry is: photo number, phone position x, photographer number, performer number (0 = none), w (wide) or t (tall).
     Tall photos show only on upright phones: they cannot fill a wide hero. */
  var P = {
    'Woods':
      '0050750 50 0 0 w,0018170 50 1 1 w,0029123 50 2 2 w,0031212 50 0 2 w,0013609 50 3 3 w,' +
      '0030993 50 0 4 w,0050789 50 4 0 t,0021927 50 0 5 t,0030597 50 0 6 t,0029198 50 2 7 w',
    'Paddock':
      '0046236 50 0 8 w,0046276 50 0 9 w,0019003 50 5 10 w,0047382 50 6 11 w,0046293 50 0 9 w,' +
      '0046195 50 0 12 w,0032997 50 3 13 w,0019071 50 5 14 t,0045222 50 2 8 t,0045182 50 2 15 w,' +
      '0013723 50 7 16 w',
    'Grove':
      '0017492 50 3 30 w,0048524 50 9 31 w,0017844 50 4 17 w,0044060 82 5 32 t,0030941 50 0 33 w',
    'Cherry Hill':
      '0018131 50 1 17 w,0021242 50 8 18 w,0016518 50 1 19 w,0019002 50 5 20 w,0024138 50 4 21 t,' +
      '0025619 50 7 22 w,0013104 48 9 23 w',
    'Galaxy Barn':
      '0024122 50 4 21 w,0021427 50 10 24 w,0024564 50 4 22 w,0035480 50 11 25 t,0033604 50 4 26 w,' +
      '0041971 50 4 0 t,0032218 50 6 27 w',
    'Windmill':
      '0033397 50 4 28 w,0020126 50 12 29 w',
    'Lucky Barn':
      '0049181 50 13 34 w,0036432 50 13 25 w,0016446 50 1 35 w,0017881 50 4 36 w,0040483 50 14 37 w',
    'Camping':
      '0042051 50 4 0 w,0042062 50 4 0 w',
    'Wellness':
      '0027683 50 15 38 t,0027634 50 15 39 w,0018585 50 7 0 w',
    'Food':
      '0039569 50 16 0 w,0034811 50 7 0 w,0025545 50 7 0 t,0025553 50 7 0 w,0025554 50 7 0 w,' +
      '0043159 50 17 9 t',
    'Family':
      '0016388 50 18 0 w,0034661 50 7 0 w,0012920 50 0 40 t,0048570 50 9 0 w,0033505 50 4 0 w',
    'DJs':
      '0026329 50 19 41 w,0047156 50 16 42 w,0048085 50 20 43 w,0033542 50 4 0 w,0044546 50 21 44 w,' +
      '0019174 50 19 45 w,0018360 50 7 46 w',
  };
  var STAGE = ['Woods', 'Paddock', 'Grove', 'Cherry Hill', 'Galaxy Barn', 'Windmill', 'Lucky Barn'],
    LINEUP = ['Camping', 'Wellness', 'Food', 'Family', 'DJs'],
    FULL = '50% 35%',
    seen = {};
  window.__pkHeroCrop = function () {
    try {
      return Math.min(screen.width, screen.height) < 600 && window.innerHeight > window.innerWidth;
    } catch (e) {
      return false;
    }
  };
  function mix(a) {
    a = a.slice();
    for (var k = a.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1)),
        x = a[k];
      a[k] = a[j];
      a[j] = x;
    }
    return a;
  }
  /* one photo of a kind: not shown yet on this visit first, then a new photographer; never the same performer twice in one eight */
  function pick(kind, up, by) {
    var all = mix(P[kind].split(',')).map(function (t) {
        return t.split(' ');
      }).filter(function (t) {
        return (up || t[4] === 'w') && !by['a' + t[3]];
      }),
      best = null,
      top = -1;
    all.forEach(function (t) {
      var v = (seen[t[0]] ? 0 : 2) + (by['c' + t[2]] ? 0 : 1);
      if (v > top) {
        top = v;
        best = t;
      }
    });
    /* the whole kind has been shown: start it over */
    if (top < 2)
      all.forEach(function (t) {
        delete seen[t[0]];
      });
    seen[best[0]] = 1;
    by['c' + best[2]] = 1;
    if (best[3] !== '0') by['a' + best[3]] = 1;
    return {
      i: best[4] === 'w' ? 'i/hp/hp-' + best[0] + '.jpg' : 'pf/hero/hp-' + best[0] + '.webp',
      p: up ? best[1] + '% 50%' : FULL,
      f: FULL /* the position to use if an upright phone is turned sideways and gets the full photo */,
    };
  }
  window.__pkHeroDraw = function () {
    var up = window.__pkHeroCrop(),
      by = {},
      first = Math.random() < 0.5 ? 'Woods' : 'Paddock' /* Zale Dec 23: open on something scenic, the Woods or the Paddock */,
      s = mix(
        STAGE.filter(function (k) {
          return k !== first;
        })
      ),
      l = mix(LINEUP);
    return [first, l[0], s[0], s[1], l[1], s[2], l[2], s[3]].map(function (k) {
      return pick(k, up, by);
    });
  };
  window.__pkHeroSrc = function (x) {
    return window.__pkHeroCrop() ? 'pf/hero/' + x.i.split('/').pop().replace(/\.jpe?g$/i, '.webp') : x.i;
  };
  var A = (window.__pkHero = window.__pkHeroDraw());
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
