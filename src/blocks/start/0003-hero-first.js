/* Home's hero photos, chosen in the page head (Site Build, Dec 9: speed), so the browser fetches the first one right away. Home
   (1140-pk-home2.js) reads window.__pkHero, and asks window.__pkHeroDraw() for a new eight each time the visitor comes back to Home. */
(function () {
  /* The fresh eight (Zale Dec 24 21:57 and 22:00; Dec 25: it is the hero at the top). Every time Home opens it draws eight from this pool:
     three performance photos from three different neighborhoods, plus one each of Camping, Wellness, Food, Family and DJs.
     Pool: Photo Catalog's mix8_pool_draft4.csv (133 of Zale's 4s and 5s, 2022 on). Copies and list: Dropbox work/design_home/hero_mix8_site/.
     One entry is: photo number, focus x and y on the full photo, focus x on the phone cut, photographer number, w (wide) or t (tall).
     Tall photos show only on upright phones: they cannot fill a wide hero. */
  var P = {
    'Woods':
      '0037581 50 40 50 30 w,0021927 50 45 50 8 t,0018170 65 35 50 14 w,0030597 42 35 50 8 t,0029123 40 35 50 30 w,' +
      '0031206 52 40 50 8 w,0017814 50 45 50 1 t',
    'Paddock':
      '0033984 50 40 50 1 w,0033360 55 45 50 1 w,0036329 50 45 50 17 w,0033871 45 50 50 1 w,0040496 45 30 50 24 w,' +
      '0046236 45 40 50 8 w,0027884 65 45 50 16 w,0036031 50 40 50 17 w',
    'Grove':
      '0041276 50 45 50 11 w,0044060 50 45 50 13 t,0021904 60 30 50 8 w,0048524 28 40 50 19 w,0017847 55 30 50 1 w,' +
      '0042900 35 40 50 14 w,0035658 50 40 50 13 w,0019450 65 45 50 25 w',
    'Cherry Hill':
      '0025619 35 45 50 0 w,0050760 50 50 50 8 w,0014753 58 45 50 7 w,0019126 50 45 50 22 t,0025618 35 45 50 0 w,' +
      '0018131 68 45 50 14 w,0019124 50 45 50 22 t,0019002 50 35 50 13 w',
    'Galaxy Barn':
      '0018065 30 40 50 14 w,0032218 55 35 50 9 w,0042692 50 35 50 23 w,0024122 62 25 50 1 w,0016460 58 45 50 14 w,' +
      '0033167 55 40 50 3 w,0033044 60 40 50 3 w,0040378 60 30 50 24 w',
    'Windmill':
      '0033395 55 35 50 1 w,0027941 40 40 50 16 w,0047518 55 30 50 29 w,0034865 40 30 50 0 w,0016792 55 30 50 27 w,' +
      '0049421 50 30 50 8 w,0022055 40 30 50 8 w',
    'Lucky Barn':
      '0017881 50 40 50 1 w,0049181 45 30 50 26 w,0036432 65 30 50 26 w,0049315 55 45 50 8 w,0021384 60 45 50 27 w,' +
      '0037786 50 35 50 28 w,0049318 50 50 50 8 w,0020444 58 35 50 28 w',
    'Camping':
      '0034639 50 45 50 0 t,0042051 45 40 50 1 w,0046636 50 45 50 2 t,0042062 50 45 50 1 w,0013531 60 50 50 3 w,' +
      '0014135 50 45 50 4 t,0050877 55 45 50 5 w,0018270 55 45 50 0 w,0018278 65 50 50 0 w,0042462 40 45 40 1 t,' +
      '0040562 50 45 50 6 t,0035582 50 45 50 4 t,0020580 35 45 50 7 w,0030301 50 45 50 8 w,0032280 50 45 50 9 t',
    'Wellness':
      '0027633 50 50 50 16 w,0033579 50 45 50 1 t,0033574 50 45 50 1 t,0030214 50 45 50 15 t,0029607 50 45 50 21 t,' +
      '0027634 45 45 50 16 w,0014879 70 40 50 31 w,0027683 50 45 50 16 t,0036496 60 40 50 26 w,0034638 50 45 50 0 t,' +
      '0055367 50 45 50 32 w,0055226 55 40 50 2 w,0027684 40 45 50 16 w,0018585 45 40 50 0 w,0018454 50 50 50 0 w,' +
      '0048846 70 40 50 18 w',
    'Food':
      '0043733 45 40 50 4 w,0025545 50 45 50 0 t,0023520 42 35 50 9 w,0041331 30 45 50 11 w,0025554 45 45 50 0 w,' +
      '0042614 50 25 50 20 w,0015809 45 50 50 9 w,0039569 40 45 50 2 w,0034811 30 40 50 0 w,0023519 22 35 50 9 w,' +
      '0029588 50 45 50 21 w,0014175 45 45 50 4 w,0031520 45 45 50 2 w,0041384 50 45 50 11 w,0025476 68 45 50 0 w,' +
      '0032864 50 45 50 11 w',
    'Family':
      '0048680 50 40 50 18 w,0034661 45 35 50 0 w,0044022 30 50 50 13 w,0024755 58 40 50 14 w,0025418 50 45 50 0 t,' +
      '0021552 50 45 50 15 t,0033505 45 40 50 1 w,0025763 50 45 50 0 w,0034730 40 50 50 0 w,0012902 45 30 50 8 w,' +
      '0034045 45 45 50 14 w,0012920 50 45 50 8 t,0048570 45 45 50 19 w,0016388 35 30 50 18 w,0048849 25 25 50 18 w,' +
      '0031434 50 25 50 8 w',
    'DJs':
      '0049514 40 45 50 10 w,0041293 50 45 50 11 w,0033542 40 45 50 1 w,0044546 70 35 50 12 w,0044078 50 40 50 13 w,' +
      '0047156 62 30 50 2 w,0044071 58 30 50 13 w,0018355 50 45 50 0 t,0042796 55 30 50 14 w,0030151 50 45 50 15 w,' +
      '0048085 50 45 50 6 w,0027591 50 45 50 16 t,0026146 60 50 50 10 w,0020566 50 45 50 7 w,0026329 58 35 50 17 w,' +
      '0044547 68 40 50 12 w',
  };
  var STAGE = ['Woods', 'Paddock', 'Grove', 'Cherry Hill', 'Galaxy Barn', 'Windmill', 'Lucky Barn'],
    LINEUP = ['Camping', 'Wellness', 'Food', 'Family', 'DJs'],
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
  /* one photo of a kind: not shown yet on this visit and a new photographer if there is one, then either, then any */
  function pick(kind, up, by) {
    var all = mix(P[kind].split(',')).map(function (t) {
        return t.split(' ');
      }).filter(function (t) {
        return up || t[5] === 'w';
      }),
      best = null,
      top = -1;
    all.forEach(function (t) {
      var v = (seen[t[0]] ? 0 : 2) + (by[t[4]] ? 0 : 1);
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
    by[best[4]] = 1;
    var full = best[1] + '% ' + best[2] + '%';
    return {
      i: best[5] === 'w' ? 'i/hm/hm-' + best[0] + '.jpg' : 'pf/hero/hm-' + best[0] + '.webp',
      p: up ? best[3] + '% ' + best[2] + '%' : full,
      f: full /* the focus to use if an upright phone is turned sideways and gets the full photo */,
    };
  }
  window.__pkHeroDraw = function () {
    var up = window.__pkHeroCrop(),
      by = {},
      first = Math.random() < 0.5 ? 'Woods' : 'Paddock' /* Zale Dec 23: open on something scenic, the Woods or the Paddock */,
      rest = mix(
        STAGE.filter(function (k) {
          return k !== first;
        })
      ),
      l = mix(LINEUP);
    return [first, l[0], l[1], rest[0], l[2], l[3], rest[1], l[4]].map(function (k) {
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
