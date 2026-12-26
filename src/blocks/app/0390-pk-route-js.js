/* pk-route: every page has its own web address (Round 3 C1, Nov 12 2026). Source: tools/round3_c/route.js, spliced by tools/round3_c/splice.py.
   The app keeps its own page stack; this file turns a stack entry into a hash route and back, so a link or a reload lands on that page,
   and the browser's Back and Forward walk the same pages the app's own Back does.
     #/                          Home
     #/2017                      the 2017 year page (any year 1999-2026; #/2027 and #/lineup are the 2027 Lineup)
     #/2017/artist/big-thief     an artist's page inside that year (past acts)
     #/artist/<id>               a 2027 artist
     #/hood/cherry-hill          a neighborhood today;  #/2024/hood/cherry-hill  the same place in 2024 (the Time Machine follows)
     #/archive/discoveries | legends | deep-cuts      the "Wait, they played here?" archive
     #/tickets  #/plan  #/neighborhoods  #/schedule  #/mine  #/2017/mine  #/stories  #/story/<id>  #/page/<slug>  and the other app pages by name
   The old share links (?y=2017, #top3=, #picks=, #at=, #tickets) still work: only hashes that start with "#/" are routes.
   The app calls pkRoute from go(), back(), reset(), the popstate listener and once per render (sync), and nowhere else. */
(function () {
  'use strict';
  var ARCH = { disc: 'discoveries', leg: 'legends', deep: 'deep-cuts' },
    ARCH2 = { discoveries: 'disc', legends: 'leg', 'deep-cuts': 'deep' };
  var NAMED = { info: 'plan', hoods: 'neighborhoods', aboutus: 'about-us', getinv: 'get-involved' },
    NAMED2 = {
      'get-involved': 'getinv',
      'about-us': 'aboutus',
      plan: 'info',
      neighborhoods: 'hoods',
      map: 'hoods',
      places: 'hoods',
      why: 'home',
      home: 'home',
    };
  var PLAIN = [
    'tickets',
    'schedule',
    'mine',
    'stories',
    'search',
    'watch',
    'partners',
    'account',
    'build',
    'press',
    'about',
    'presents',
    'lineup',
  ];
  function slug(s) {
    return String(s == null ? '' : s)
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/['’‘`".]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  function yr(v) {
    return String(v == null ? '' : v).replace(/[–—]/g, '-');
  }
  function yrIn(v) {
    return String(v || '').replace(/-/g, '–');
  }
  function isY(v) {
    return /^(19|20)\d\d(-(19|20)\d\d)?$/.test(String(v || ''));
  }
  function data() {
    var A = window.comp || window.__pkApp;
    return (A && A.state && A.state.data) || null;
  }

  /* one stack entry -> its hash. Entries carry what they need (go() stamps y on year pages, arch on the archive, _tm on artist and place pages). */
  function hashOf(e) {
    if (!e || !e.r) return '#/';
    var r = e.r,
      d = data();
    if (r === 'home' || r === 'why' || r === 'map') return '#/';
    if (r === 'past') return isY(yr(e.y)) ? '#/' + yr(e.y) : '#/lineup';
    if (r === 'lineup')
      return e.arch
        ? '#/archive' + (ARCH[e.arch] ? '/' + ARCH[e.arch] : '')
        : '#/lineup'; /* Archive (Zale Nov 29-30): #/archive is its own screen; a group opens that row */
    if (r === 'act') {
      var y = yr(e.y || e._tm || '');
      return (isY(y) ? '#/' + y : '#') + '/artist/' + slug(e.n);
    }
    if (r === 'artist') return '#/artist/' + encodeURIComponent(e.a || '');
    if (r === 'hood') {
      var H = d && d.hoods && d.hoods[e.h];
      return '#/hood/' + (H ? slug(H.n) : slug(e.h));
    } /* no year on neighborhoods (Zale Nov 23; design_neighborhoods-40) */
    if (r === 'mine') return (/^\d{4}$/.test(String(e.y || '')) ? '#/' + e.y : '#') + '/mine';
    if (r === 'buildstory') return '#/built/' + encodeURIComponent(e.b || '');
    if (r === 'story') return '#/story/' + encodeURIComponent(e.s == null ? '' : e.s);
    if (r === 'info' && e.step)
      return '#/plan/' + encodeURIComponent(e.step) + (e.c ? '/' + encodeURIComponent(e.c) : '');
    if (r === 'page') return '#/page/' + encodeURIComponent(e.p || '');
    if (r === 'tickets' && e.step)
      return (
        '#/tickets/' + encodeURIComponent(e.step) + (e.trip ? '?trip=1' : '')
      ); /* each ticket step is its own address (Dec 5) */
    if (r === 'build' && e.door) return '#/build?door=need' + (e.pick ? '&pick=' + encodeURIComponent(e.pick) : '');
    if (r === 'getinv' && e.want) return '#/get-involved?want=' + encodeURIComponent(e.want);
    if (r === 'partners' && e.fit)
      return '#/partners?for=' + encodeURIComponent(e.fit) + (e.love ? '&love=' + e.love : ''); /* the page built from a brand's picks (Dec 25), a link that can be sent */
    return '#/' + (NAMED[r] || r);
  }

  /* Build stories (Zale signed off Nov 13): one record per build, from data.json only. 2025 and 2026 neighborhood builds, then private builds. */
  window.pkBuildStories = function (d) {
    var H = d.hoods || {},
      out = [],
      seen = {};
    var sent = function (t, n) {
      var a = String(t || '')
        .split(/(?<=[.!?])\s+/)
        .slice(0, n)
        .join(' ');
      return /[.!?]$/.test(a) ? a : a + '.';
    };
    var none = function (t) {
      return !t || /no physical build|stays on the farm|no downstream/i.test(t);
    };
    Object.keys(H).forEach(function (k) {
      var h = H[k];
      (h.pb || [])
        .filter(function (p) {
          return p.y === '2025' && p.b;
        })
        .forEach(function (p, j) {
          out.push({
            id: k + '-2025' + (j ? '-' + j : ''),
            y: '2025',
            hood: h.n,
            kind: h.k,
            name: p.b,
            de: p.de || '',
            bu: p.bu || '',
            next: p.pt || '',
            d: p.d || '',
            img: h.i,
          });
        });
    });
    (d.privateBuilds || [])
      .filter(function (p) {
        return p.i;
      })
      .forEach(function (p, j) {
        var st =
            p.story &&
            (d.stories || []).filter(function (x) {
              return x.id === p.story;
            })[0],
          ps = [],
          pr = [];
        if (st) {
          ps = (st.f || [])
            .filter(function (x) {
              return x[0] === 'p';
            })
            .map(function (x) {
              return x[1];
            });
          pr = ((st.f || []).filter(function (x) {
            return x[0] === 'l';
          })[0] || [0, []])[1];
        }
        var sb = !!(st && ps.length > 3);
        out.push({
          id: 'pb-' + j,
          y: p.y,
          hood: sb ? 'The Bluff' : 'Backstage',
          kind: 'gathering',
          name: p.n.replace(/ \(on The Bluff\)/, ''),
          de: sb ? 'FFA Architecture and Interiors' : '',
          w: sb ? pr.slice(1).join(' and ') : '',
          bu: '',
          next: p.nx || '',
          d: p.d || '',
          /* Zale, Dec 2: nothing went to the Showdown; the materials are upcycled in the community (never the news post's Showdown paragraph) */
          parts: sb
            ? [
                ['The build', sent(ps[0], 2) + ' ' + sent(ps[2], 2)],
                ['At Pickathon', sent(ps[1].replace(/^For those who haven’t explored it before: /, ''), 3)],
                ['Where it went', sent(p.nx || '', 1)],
              ]
            : null,
          img: p.i,
          title: sb ? 'A backstage pavilion on the bluff, its materials upcycled in the community' : '',
        });
      });
    Object.keys(H).forEach(function (k) {
      var h = H[k];
      if ((h.de || h.bu) && h.i)
        out.push({
          id: k + '-2026',
          y: '2026',
          hood: h.n,
          kind: h.k,
          name: h.n,
          de: h.de || '',
          bu: h.bu || '',
          next: none(h.nx) ? '' : h.nx,
          d: '',
          img: h.i,
        });
    });
    return out.filter(function (b) {
      var key = b.y + '|' + b.name;
      if (seen[key]) return false;
      seen[key] = 1;
      return true;
    });
  };
  /* a hash -> { r, x } for go(r, x), or null when it is not a route */
  function fromHash(h, d) {
    h = String(h || '');
    if (h.indexOf('#/') !== 0) return null;
    var P = h
      .slice(2)
      .split('?')[0]
      .split('/')
      .filter(Boolean)
      .map(function (p) {
        try {
          return decodeURIComponent(p);
        } catch (e) {
          return p;
        }
      });
    d = d || data() || {};
    if (!P.length) return { r: 'home', x: {} };
    var y = '';
    if (isY(P[0])) {
      y = yrIn(P.shift());
      if (!P.length) return y === '2027' ? { r: 'lineup', x: {} } : { r: 'past', x: { y: y } };
    }
    var k = P[0],
      v = P.slice(1).join('/');
    if (k === 'artist' && v) {
      if (!y && d.artists && d.artists[v]) return { r: 'artist', x: { a: v } };
      return { r: 'act', x: y ? { n: actName(d, y, v), y: y } : { n: actName(d, '', v), noTm: true } };
    }
    if ((k === 'hood' || k === 'neighborhood') && v) {
      var id = hoodId(d, v);
      if (!id) return { r: 'hoods', x: {} };
      return { r: 'hood', x: { h: id } };
    } /* an old #/2025/hood/x link opens #/hood/x (design_neighborhoods-40) */
    if (k === 'archive') {
      var a = ARCH2[v] || 'all';
      return { r: 'lineup', x: { keepArch: true, arch: a } };
    }
    if (k === 'mine') return { r: 'mine', x: y && /^\d{4}$/.test(y) ? { y: y } : {} };
    if (k === 'built') return { r: 'buildstory', x: { b: v || '' } };
    if (k === 'story' && v) return { r: 'story', x: { s: /^\d+$/.test(v) ? +v : v } };
    if (k === 'plan' && v) {
      var pv = v.split('/');
      return { r: 'info', x: pv[1] ? { step: pv[0], c: pv[1] } : { step: pv[0] } };
    }
    if (k === 'page' && v && window.pkTripRedirect && v in window.pkTripRedirect) {
      var rd = window.pkTripRedirect[v].split(':');
      return rd[0] === 'tickets'
        ? { r: 'tickets', x: {} }
        : { r: 'info', x: rd[0] ? (rd[1] ? { step: rd[0], c: rd[1] } : { step: rd[0] }) : {} };
    }
    if (k === 'page' && v) return { r: 'page', x: { p: v } };
    if (k === 'tickets' && v)
      return {
        r: 'tickets',
        x: /[?&]trip=1/.test(h) ? { step: v, trip: 1 } : { step: v },
      }; /* Dec 5 (Zale): each ticket step is a real page, #/tickets/days|who|travel|extras|plan (and the older #/tickets/camping deep links) */
    if (k === 'get-involved') {
      var gw = /[?&]want=([a-z]+)/.exec(h);
      return { r: 'getinv', x: gw ? { want: gw[1] } : {} };
    }
    if (k === 'build') {
      /* Build with us (Dec 25): older links keep working. need = the form, ready to fill; the ways to help open Get involved; a sponsor goes to the brand page. */
      var bd = (/[?&]door=([a-z]+)/.exec(h) || [])[1] || '',
        bh = (/[?&]how=([a-z,]+)/.exec(h) || [])[1] || '',
        bp = (/[?&]pick=([a-z]+)/.exec(h) || [])[1] || '';
      if (bd === 'need') return { r: 'build', x: { door: 'need', pick: bp } };
      if (bd === 'sponsor' || bh === 'sponsor') return { r: 'partners', x: {} };
      if (bd === 'give' || bd === 'back' || bh === 'donate') return { r: 'getinv', x: { want: 'give' } };
      if (bd || bh) return { r: 'getinv', x: { want: 'help' } };
      return { r: 'build', x: {} };
    }
    if (k === 'partners') {
      var pf = /[?&]for=([a-z]+)/.exec(h),
        pl = /[?&]love=([a-z,]+)/.exec(h);
      return { r: 'partners', x: pf ? { fit: pf[1], love: pl ? pl[1] : '' } : {} };
    }
    if (NAMED2[k]) return { r: NAMED2[k], x: {} };
    if (PLAIN.indexOf(k) >= 0) return { r: k, x: {} };
    return { r: 'home', x: {} };
  }
  function actName(d, y, s) {
    var hit = '';
    var look = function (n) {
      if (!hit && n && slug(n) === s) hit = n;
    };
    if (y)
      ((d.yearBill || {})[y] || []).forEach(function (a) {
        look(a.n);
      });
    (d.archCT || []).forEach(function (a) {
      if (!y || (a.ys || []).map(String).indexOf(String(y)) >= 0) look(a.n);
    });
    if (!hit)
      ((d.past && d.past.deep) || []).forEach(function (a) {
        look(a.n);
      });
    if (!hit && y)
      Object.keys(d.yearBill || {}).forEach(function (k) {
        (d.yearBill[k] || []).forEach(function (a) {
          look(a.n);
        });
      });
    return (
      hit ||
      s
        .split('-')
        .map(function (w) {
          return w.charAt(0).toUpperCase() + w.slice(1);
        })
        .join(' ')
    );
  }
  function hoodId(d, s) {
    var H = d.hoods || {};
    if (H[s]) return s;
    var id = '';
    Object.keys(H).forEach(function (k) {
      if (!id && (slug(H[k].n) === s || slug(k) === s)) id = k;
    });
    return id;
  }
  function clean(e) {
    var o = {};
    Object.keys(e || {}).forEach(function (k) {
      var v = e[k];
      if (k === 'sy' || k === 'tm' || typeof v === 'function' || (v && typeof v === 'object')) return;
      o[k] = v;
    });
    return o;
  }
  function base() {
    try {
      return window.location.pathname + window.location.search;
    } catch (e) {
      return '';
    }
  }
  function hstate(n, e) {
    return { pk: n, e: clean(e), h: hashOf(e) };
  }

  /* the app's hooks */
  function push(A, stack, replace) {
    // called by go() BEFORE the render, so the render's sync() sees the new address
    try {
      var e = stack[stack.length - 1],
        st = hstate(stack.length, e);
      if (replace) history.replaceState(st, '', base() + st.h);
      else history.pushState(st, '', base() + st.h);
    } catch (x) {}
  }
  /* once per render, a tick later (a setState followed by go() must finish first): the top entry keeps what the page now shows
     (a year page's year, the archive's group) and the address follows */
  var syncT = 0;
  function sync(A) {
    if (syncT) return;
    syncT = setTimeout(function () {
      syncT = 0;
      sync0(A);
    }, 0);
  }
  function sync0(A) {
    try {
      if (!A || !A._pkBooted || A._skipPop || A._routing) return;
      var S = A.state,
        s = S && S.stack,
        e = s && s[s.length - 1];
      if (!e || !S.data) return;
      if (e.r === 'past' && S.pastY) e.y = String(S.pastY);
      if (e.r === 'lineup') {
        if (S.luArch) e.arch = ARCH[S.luYear] ? S.luYear : 'all';
        else delete e.arch;
      }
      var hs = history.state || {};
      if (hs.co) return; // Checkout's own history entry
      var h = hashOf(e),
        cur = window.location.hash || '';
      /* the first Home keeps a clean address; an old share link (#top3=, #picks=, #at=, #tickets) stays put until the visitor moves on */
      var keepUrl = cur === h || (cur === '' && h === '#/') || (!!cur && cur.indexOf('#/') !== 0);
      if (keepUrl && hs.e && hs.h === h) return;
      history.replaceState(hstate(hs.pk || s.length, e), '', keepUrl ? window.location.href : base() + h);
    } catch (x) {}
  }
  function same(a, b) {
    return hashOf(a) === hashOf(b);
  }
  /* the browser's Back or Forward, or a typed address */
  function onPop(A, ev) {
    var S = ev.state || {};
    if (S.co) return;
    var st = A.state.stack,
      top = st[st.length - 1];
    /* Dec 6 (Zale: as fast as possible): moving between ticket steps only redraws the ticket steps; the whole-site render it used to trigger cost ~0.8 s per step on a mid-range phone */
    try {
      var RT = fromHash(window.location.hash, A.state.data);
      if (
        top &&
        top.r === 'tickets' &&
        RT &&
        RT.r === 'tickets' &&
        RT.x &&
        RT.x.step &&
        window.__pkTk7 &&
        window.__pkTk7.on() &&
        document.getElementById('tk7')
      ) {
        var NT = Object.assign({ r: 'tickets' }, RT.x);
        st[st.length - 1] = NT;
        try {
          history.replaceState(hstate(st.length, NT), '', base() + window.location.hash);
        } catch (x0) {}
        window.__pkTk7.mount();
        return;
      }
    } catch (xT) {}
    if (!S.e) {
      // an address typed by hand (or an entry from before this build): go there as a new page
      var R = fromHash(window.location.hash, A.state.data);
      if (!R) return;
      A._routing = 1;
      try {
        A.go(R.r, R.x, false, true);
      } finally {
        A._routing = 0;
      }
      try {
        history.replaceState(
          hstate(A.state.stack.length, A.state.stack[A.state.stack.length - 1]),
          '',
          base() + window.location.hash
        );
      } catch (x) {}
      return;
    }
    if (S.h === hashOf(top)) return;
    if (st.length > 1 && S.h === hashOf(st[st.length - 2])) {
      A.back(true);
      return;
    }
    var keep = Math.max(1, Math.min(st.length, S.pk || 1)),
      e = S.e,
      x = {};
    Object.keys(e).forEach(function (k) {
      if (k !== 'r') x[k] = e[k];
    });
    A.state.stack = st.slice(0, keep);
    A._routing = 1;
    try {
      A.go(e.r, x, true, true);
    } finally {
      A._routing = 0;
    }
  }
  /* first load: a route in the address wins over the default Home */
  function boot(A, d) {
    A._pkBooted = 1;
    var R = fromHash(window.location.hash, d);
    if (!R) return false;
    A._routing = 1;
    try {
      A.go(R.r, R.x, true, true);
    } finally {
      A._routing = 0;
    }
    try {
      history.replaceState(
        hstate(A.state.stack.length, A.state.stack[A.state.stack.length - 1]),
        '',
        base() + hashOf(A.state.stack[A.state.stack.length - 1])
      );
    } catch (x) {}
    return true;
  }
  /* the page's own link, for Share: never a video, only the address of the page */
  function link() {
    try {
      var A = window.comp || window.__pkApp,
        s = A.state.stack,
        h = hashOf(s[s.length - 1]);
      return window.location.origin + window.location.pathname + h;
    } catch (e) {
      return window.location.href.split('#')[0];
    }
  }
  window.pkRoute = {
    slug: slug,
    hashOf: hashOf,
    fromHash: fromHash,
    push: push,
    sync: sync,
    same: same,
    onPop: onPop,
    boot: boot,
    link: link,
    hoodId: hoodId,
  };
})();
/* pkRank (Round 3 D2, BRIEF Nov 11 18:14): the one ranking rule, used by the archive, Home's "Before they were big" and the year page's
   top names (the poster's TODAY order in pk-climb.js follows the same rule from climbSrc r[6]).
   magnitude_dec (archCT m, yearBill m), minus 1 for a Deep cut; a Discovery goes ahead of a Legend only on an exact tie; then confidence; then name.
   Acts with no number go below the measured ones. Item fields: m, k ('disc' | 'leg' | 'deep' or the class names), c (confidence), n. */
(function () {
  var TIE = { disc: 0, Discovery: 0, leg: 1, Legend: 1, deep: 2, 'Deep cut': 2 },
    CF = { high: 5, 'medium-high': 4, medium: 3, 'low-medium': 2, low: 1 };
  function val(a) {
    var m = a && a.m;
    if (m === null || m === undefined || m === '' || isNaN(+m)) return null;
    return +m - 0;
  }
  window.pkRankCmp = function (a, b) {
    var va = val(a),
      vb = val(b);
    if ((va === null) !== (vb === null)) return va === null ? 1 : -1;
    if (va !== vb) return (vb || 0) - (va || 0);
    var ta = TIE[a.k],
      tb = TIE[b.k];
    ta = ta === undefined ? 3 : ta;
    tb = tb === undefined ? 3 : tb;
    if (ta !== tb) return ta - tb;
    var ca = CF[String(a.c || '').toLowerCase()] || 0,
      cb = CF[String(b.c || '').toLowerCase()] || 0;
    if (ca !== cb) return cb - ca;
    return String(a.n || '').localeCompare(String(b.n || ''));
  };
})();

/* Zale Dec 7 22:30: opening or restarting the app always starts at the top of the page (the top of the funnel), never where the browser remembers you were scrolled */
(function () {
  try {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  } catch (e) {}
  var t0 = Date.now(),
    moved = false;
  function top() {
    if (moved || Date.now() - t0 > 2500) return;
    try {
      window.scrollTo(0, 0);
    } catch (e) {}
    setTimeout(top, 150);
  }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (n) {
    window.addEventListener(
      n,
      function () {
        moved = true;
      },
      { passive: true, once: true }
    );
  });
  top();
})();
