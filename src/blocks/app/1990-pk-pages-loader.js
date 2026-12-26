/* pk-pages: per-page code and styles load when their page opens (Site Build, Dec 6 2026; Zale: "full split").
   Which blocks live outside index.html is set in src/pages.json; tools/site_src.py build writes pages/<group>.js|.css and the group list (window.__pkPagesG, a small tag just before this one).
   A group loads the first time (1) its route opens, or (2) its "when" selector appears on the page (a sheet or panel another page opens),
   or (2b) the address carries its "param" (?gift=... opens the gift a friend sent),
   or (3) is fetched quietly into the cache once the first screen has finished downloading (not applied), so a later tap finds it ready.
   While a group is loading, its "hide" selector is kept invisible, so nothing ever shows half-styled.
   Group code runs exactly like the inline <script> it came from: one classic script per block, same global scope, same order. */
(function () {
  'use strict';
  var G = window.__pkPagesG;
  if (!G) return;
  /* the build number comes from the same tag 0006-early-files.js reads, so both ask for the very same address (window.__pkBuild is not set
     in a browser without service workers, and each file then came down twice) */
  var B = document.querySelector('meta[name="pk-build"]'),
    V = B ? '?v=' + B.content : '',
    st = {},
    lit = {} /* groups loaded as their small "Home only" style file (pages.json "lite"), Dec 10 */,
    upg = {} /* ...and the full style file arriving after it: 1 loading, 2 here */,
    warmed = {};
  var hide = document.createElement('style');
  hide.id = 'pk-pages-hide';
  document.head.appendChild(hide);
  /* No jumping while a page's code loads (Zale, Dec 10: "the shifting needs to stop"). Until every group the open page needs has
     arrived, the page area keeps a full screen of height and its contents stay invisible, so the footer and the sale strip never
     ride up into view and then jump away when the page fills in. Appearing is not a shift; moving is. */
  hide.textContent = '';
  var WAIT = 'html.pk-pg-wait #root main>*{visibility:hidden!important}html.pk-pg-wait #root main{min-height:100vh}';
  function paintHide() {
    var s = [],
      r = route(),
      wait = false;
    Object.keys(G).forEach(function (k) {
      if (st[k] !== 1 && upg[k] !== 1) return;
      var h = upg[k] === 1 && st[k] === 2 ? G[k].lite && G[k].lite.full_hide : G[k].hide; /* a Home-only group upgrading to the full styles hides only what the full styles add */
      if (h) s.push(h);
      if ((G[k].routes || []).indexOf(r) >= 0) wait = true;
    });
    hide.textContent = (s.length ? s.join(',') + '{visibility:hidden!important}' : '') + (wait ? WAIT : '');
    document.documentElement.classList.toggle('pk-pg-wait', wait);
  }
  window.__pkPageRun = function (g, list) {
    (list || []).forEach(function (x) {
      var s = document.createElement('script');
      s.text = x[1] + '\n//# sourceURL=pages/' + g + '/' + x[0];
      document.head.appendChild(s);
    });
  };
  function link(rel, href, as) {
    var l = document.createElement('link');
    l.rel = rel;
    l.href = href;
    if (as) l.as = as;
    document.head.appendChild(l);
    return l;
  }
  var cbs =
    {}; /* callbacks waiting for a group (window.__pkPagesLoad(k, cb), Dec 8: the More tab waits for Plan's code) */
  function load(k, cb) {
    if (typeof cb === 'function') {
      if (st[k] === 2) {
        try {
          cb();
        } catch (e) {}
      } else (cbs[k] = cbs[k] || []).push(cb);
    }
    if (st[k] || !G[k]) return;
    st[k] = 1;
    paintHide();
    var g = G[k],
      small = !!g.lite && route() === 'home' && !needFull(k); /* Home only shows a few of this group's rules: load just those (Dec 10) */
    if (small) lit[k] = 1;
    function fail() {
      st[k] = 0;
      paintHide();
    }
    function js() {
      if (!g.js) return done();
      runJs(k).then(done, fail);
    }
    function done() {
      st[k] = 2;
      paintHide();
      if (g.js) {
        try {
          if (typeof window.__render === 'function') window.__render();
        } catch (e) {
          if (window.console) console.error('pk-pages ' + k, e);
        }
      }
      (cbs[k] || []).splice(0).forEach(function (f) {
        try {
          f();
        } catch (e) {}
      });
    }
    if (g.css) {
      var l = link('stylesheet', (small ? g.lite.css : g.css) + V);
      l.onload = js;
      l.onerror = fail;
    } else js();
  }
  /* a group's code runs once: when its page opens, or earlier in idle time (Zale, Dec 7: "load in the background so the next page doesn't
     glitch"). Code only: styles wait until the page opens, because a style group switched on is matched against every element. */
  var ran = {};
  function runJs(k) {
    if (ran[k]) return ran[k];
    var g = G[k];
    return (ran[k] = new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = g.js + V;
      s.onload = ok;
      s.onerror = function () {
        ran[k] = null;
        no();
      };
      document.head.appendChild(s);
    }));
  }
  window.__pkPagesLoad = load;
  /* a group that loaded as its Home-only styles needs the full styles once the page itself, or a panel only the full styles draw, opens */
  function needFull(k) {
    var g = G[k],
      r = route();
    if ((g.routes || []).indexOf(r) >= 0) return true;
    try {
      if (g.lite && g.lite.full_when && document.querySelector(g.lite.full_when)) return true;
      if (r !== 'home' && g.when && document.querySelector(g.when)) return true;
    } catch (e) {}
    return false;
  }
  function upgrade(k) {
    if (upg[k] || !lit[k]) return;
    upg[k] = 1;
    paintHide();
    var l = link('stylesheet', G[k].css + V);
    l.onload = function () {
      upg[k] = 2;
      lit[k] = 0;
      paintHide();
    };
    l.onerror = function () {
      upg[k] = 0;
      paintHide();
    };
  }
  function route() {
    try {
      var A = window.comp || window.__pkApp,
        s = A && A.state,
        t = s && s.stack && s.stack[s.stack.length - 1];
      return (t && t.r) || 'home';
    } catch (e) {
      return '';
    }
  }
  /* speed (Dec 9): a group whose elements sit on the current page (Home's ticket tiles use the Tickets group) loads when one of them is
     about to scroll into view, not the moment it exists. On a slow phone, loading Tickets and Plan code while Home was still settling
     kept the phone busy for seconds after Home appeared. Elements already on screen, or a browser without IntersectionObserver, load at once. */
  var watching = {};
  function near(k, hits) {
    var w = watching[k];
    if (w) {
      if (
        w.els.every(function (e) {
          return e.isConnected;
        })
      )
        return;
      w.io.disconnect(); /* the page redrew those elements: watch the new ones */
      watching[k] = null;
    }
    var H = window.innerHeight || 800;
    for (var i = 0; i < hits.length; i++) {
      var r = hits[i].getBoundingClientRect();
      if (r.width && r.height && r.top < H * 1.5 && r.bottom > -H * 0.5) return load(k);
    }
    if (!('IntersectionObserver' in window)) return load(k);
    var io = new IntersectionObserver(
      function (es) {
        for (var j = 0; j < es.length; j++)
          if (es[j].isIntersecting) {
            io.disconnect();
            watching[k] = null;
            return load(k);
          }
      },
      { rootMargin: '0px 0px 150% 0px' }
    );
    watching[k] = { io: io, els: [].slice.call(hits) };
    for (var n = 0; n < hits.length; n++) io.observe(hits[n]);
  }
  function check() {
    var r = route();
    Object.keys(G).forEach(function (k) {
      if (st[k]) {
        if (lit[k] && !upg[k] && needFull(k)) upgrade(k);
        return;
      }
      var g = G[k];
      if ((g.routes || []).indexOf(r) >= 0) return load(k);
      if (g.when) {
        try {
          var hits = document.querySelectorAll(g.when);
          if (hits.length) near(k, hits);
        } catch (e) {}
      }
      if (g.param && new RegExp('[?&]' + g.param + '=').test(location.search))
        load(k); /* a link that carries the group's parameter (?gift=...) */
    });
  }
  /* after every app render (this hook is the outermost one, so it runs once every page script has drawn) */
  var r0 = window.__render;
  if (typeof r0 === 'function')
    window.__render = function () {
      var o = r0.apply(this, arguments);
      try {
        check();
      } catch (e) {}
      return o;
    };
  /* some page states are set outside a render (a timer or a tap can mark <html>): watch only the <html> and <body> class names */
  try {
    var mo = new MutationObserver(check);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (document.body) mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  } catch (e) {}
  window.addEventListener('hashchange', function () {
    setTimeout(check, 0);
  });
  check();
  /* warm-up: once the first screen has stopped downloading (no new file for 3 s, at most 25 s), warm the groups people most often open next
     from this page (window.__pkPagesNext, from src/pages.json "_next"), then every other group. Each later page change warms its own
     "next" list first. Warming = on computers, code of idle groups runs (one per idle moment, so the first tap has nothing left to set up);
     on touch devices and for every other group it is only fetched into the cache. Styles are never switched on early: a style group is matched against every element on every
     change, so it applies when its page opens. Skipped in data-saver mode. */
  /* Touch devices (phones and tablets) only fetch other pages' code into the cache; it runs when its page opens.
     Running it early held taps up for 6-7 s on a slow phone (speed test, Dec 9). Mouse-and-keyboard computers still run it early. */
  var touch = false;
  try {
    touch = matchMedia('(pointer: coarse)').matches;
  } catch (e) {}
  var NEXT = window.__pkPagesNext || {},
    calm = false,
    queue = [],
    busy = false,
    rest = false;
  function warm(k) {
    if (k === 'places') {
      if (!warmed[k] && window.__pkPlacesWarm) {
        warmed[k] = 1;
        window.__pkPlacesWarm();
      }
      return;
    } /* the Farm map has its own loader (1160-pk-places-stub.js) */
    var g = G[k];
    if (!g || warmed[k] || st[k]) return;
    warmed[k] = 1;
    if (g.css) link('prefetch', g.css + V, 'style');
    if (g.js && g.idle && !touch) queue.push(k);
    else if (g.js) link('prefetch', g.js + V, 'script');
  }
  function drain() {
    if (busy) return;
    var k = queue.shift();
    if (!k && rest) {
      rest = false;
      Object.keys(G).concat('places').forEach(warm);
      k = queue.shift();
    } /* the likely next pages are ready: now everything else */
    if (!k) return;
    busy = true;
    var idle =
      window.requestIdleCallback ||
      function (f) {
        setTimeout(f, 50);
      };
    idle(
      function () {
        var go = function () {
          busy = false;
          drain();
        };
        if (st[k]) go();
        else runJs(k).then(go, go);
      },
      { timeout: 4000 }
    );
  }
  function warmFrom(r, all) {
    (NEXT[r] || []).forEach(warm);
    if (all) rest = true;
    drain();
  }
  window.addEventListener('hashchange', function () {
    if (calm)
      setTimeout(function () {
        warmFrom(route(), false);
      }, 0);
  });
  function quiet() {
    var q = navigator.connection;
    if (q && q.saveData) return;
    var n = -1,
      still = 0,
      t0 = Date.now(),
      tk = setInterval(function () {
        var c = performance.getEntriesByType('resource').length;
        still = c === n ? still + 1 : 0;
        n = c;
        if (still < 3 && Date.now() - t0 < 25000) return;
        clearInterval(tk);
        calm = true;
        (
          window.requestIdleCallback ||
          function (f) {
            setTimeout(f, 1);
          }
        )(function () {
          warmFrom(route(), true);
        });
      }, 1000);
  }
  if (document.readyState === 'complete') quiet();
  else window.addEventListener('load', quiet);
})();
