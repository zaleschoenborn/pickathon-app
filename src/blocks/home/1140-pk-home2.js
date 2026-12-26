/* QA M1 (Nov 11): Home's poster opens on 2019 (founder spec, home_flow.md screen 2) and "Another year" walks the years by discovery strength, not at random:
   a Discovery climber before any other, then the climber's magnitude in that year's class table (yearBill m; the year's top Discovery if the climber has no row), then the size of the climb, then the newer year.
   pk-climb.js reads window.pkClimbOrder in rand(); the order cycles. */
window.pkClimbRank = function (C, dd) {
  var nk = function (x) {
    return String(x || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/^the\s+/, '')
      .replace(/[^a-z0-9]/g, '');
  };
  var YB = (dd && dd.yearBill) || {},
    R = [];
  Object.keys(C || {}).forEach(function (y) {
    var D = C[y];
    if (!D || !D.clim || !D.feat || !D.labels || D.labels.length < 2) return;
    var bill = YB[y] || [],
      hit = bill.filter(function (b) {
        return nk(b.n) === nk(D.clim);
      })[0],
      top = 0;
    bill.forEach(function (b) {
      if (b.k === 'disc' && (b.m || 0) > top) top = b.m || 0;
    });
    R.push({
      y: +y,
      d: hit ? (hit.k === 'disc' ? 1 : 0) : top > 0 ? 1 : 0,
      m: hit && hit.m != null ? +hit.m : top,
      c: (+D.climFrom || 0) - (+D.climTo || 0),
    });
  });
  R.sort(function (a, b) {
    return b.d - a.d || b.m - a.m || b.c - a.c || b.y - a.y;
  });
  var order = R.map(function (r) {
      return r.y;
    }),
    y0 = window.__pkY0 && order.indexOf(window.__pkY0) >= 0 ? window.__pkY0 : 0;
  if (!y0) {
    var pool = order.filter(function (y) {
      return y >= 2010 && y <= 2025;
    });
    if (!pool.length) pool = order.slice();
    var last = 0;
    try {
      last = +localStorage.getItem('pk-y0') || 0;
    } catch (e) {}
    var cand = pool.filter(function (y) {
      return y !== last;
    });
    if (!cand.length) cand = pool;
    y0 = cand[Math.floor(Math.random() * cand.length)] || order[0] || 2019;
    window.__pkY0 = y0;
    try {
      localStorage.setItem('pk-y0', y0);
    } catch (e) {}
  } /* Zale Nov 15: the poster opens on a different year each visit (never the same twice in a row) */
  order = [y0].concat(
    order.filter(function (y) {
      return y !== y0;
    })
  );
  return { order: order, y0: y0 };
};
/* pk-home2: Home round 2 and the Tickets button (Nov 11 2026). Source: tools/home_r2/home2.js, spliced into index.html by tools/home_r2/build.py.
   Drawn into three islands the app's renderer leaves alone (data-pk-own):
     #pkh2    the Home page (template: r.home2). The old Home stays at ?old=home, the one before it at ?old=home0.
     #pk-tl2  the ticket line under the phone and tablet header (every page but Tickets and Checkout; on Home hidden while screen 1 is in view)
     #pk-tb2  the outline pill at the right of the desktop header (same rules)
   Every date, round name and price comes from window.pkTix() (the pk-ticket-settings block) and the live price feed, by the same rule the Tickets page uses.
   The Home poster is pk-climb (tools/climb_ladder): it mounts itself into .pk-cl-mount, plays once, Replay and Another year. This file only places it. */
(function () {
  'use strict';
  var YEAR = 2027,
    DATES =
      'Aug 5–8, 2027'; /* Zale's rule (lead, Nov 11 night): Aug 5–8 with gates open Wed, Aug 4; Round 3's 'Aug 4–8' was wrong */
  var LSR = 'pk27remind';
  var KIND = { stage: 'Stage neighborhood', around: 'Hangout neighborhood', camp: 'Camping neighborhood' }; /* HERO is only the fallback: the hero cycles data.homeHero (Round 3.5, Zale Nov 11 23:30) */
  var HERO_MS = 5000; /* each hero photo holds 5 s (the 5174 pace), with a slow settle from 104% (home2.css). No motion with reduced motion: the first frame stays. */
  /* Zale Nov 15: the simpler Home (the neighborhood section is one photo and one button). The fuller version with the map and the emblem row (?fullhome=1) was archived Dec 10: tools/archive/home_full_dec10/ */
  var WALL = /[?&]wall=1\b/.test(location.search); /* Zale, Nov 15: the current, stronger press line closes Home */

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) {
    return (
      '$' +
      (Math.round(n * 100) / 100)
        .toFixed(2)
        .replace(/\.00$/, '')
        .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    );
  }
  function $(s, r) {
    return (r || document).querySelector(s);
  }
  function $$(s, r) {
    return [].slice.call((r || document).querySelectorAll(s));
  }
  function app() {
    return window.comp || window.__pkApp || null;
  }
  function site() {
    var a = app();
    return (a && a.state) || window.__pkSt || {};
  }
  /* Zale, Nov 13: no 2027 bat/logo anywhere until the scheduled drop (design_specs/home_logo_drop.md: before Jan 13 the header shows the gold wordmark and no bat); same test as the header's logoSrc */
  function preDrop() {
    var s = site();
    return (s.season || 'off') === 'off' && String(s.today || '') < '2027-01-12';
  }
  function route() {
    var s = site().stack || [];
    return (s[s.length - 1] || {}).r || '';
  }
  function go(r, x) {
    var a = app();
    if (a && a.go) a.go(r, x || {});
  }
  function ls(k, v) {
    try {
      if (v === undefined) return window.localStorage.getItem(k);
      window.localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  }
  var CHEV =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 4 L16.6 12 L8 20 L6 18 L12 12 L6 6 Z"/></svg>';

  /* the site styles every p and li inside main; class names containing "pk-kr" are its own opt-out (same guard as Tickets) */
  function guard(r) {
    if (r)
      $$('p,li,label', r).forEach(function (e) {
        e.classList.add('pk-krtk');
      });
  }

  /* ---------- the sale: one reading of pkTix, the same price rule as Tickets ---------- */
  var T = null;
  function readTix() {
    var s = site(),
      k = s.today + '|' + (s.season || 'off'),
      t = Date.now();
    if (T && readTix.k === k && readTix.src === window.PK_TICKETS && t - readTix.t < 30000) return T;
    T = window.pkTix(s.today, s.season || 'off');
    readTix.k = k;
    readTix.src = window.PK_TICKETS;
    readTix.t = t;
    return T;
  } /* Dec 6 (speed): the feed was re-read with slow date formatting several times per tap; reuse it for 30 s or until the feed object changes */
  function P(id) {
    var f = window.pkFeedItem && window.pkFeedItem(id);
    if (f && f.price && typeof f.price.amount === 'number') return f.price.amount / 100;
    var r = T.prices[id];
    return r ? Math.ceil(r[T.col]) : 0;
  } // live feed if it answered, else the settings block, whole dollars (tk2.js P)
  function ordinal(k) {
    var v = k % 100;
    return k + (v > 10 && v < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[k % 10] || 'th');
  }
  function pacific(t) {
    return String(t || '').replace(/\s*PT$/, ' Pacific');
  }
  function passes() {
    try {
      var p = window.pkMyPasses && window.pkMyPasses();
      return p && p.length ? p : null;
    } catch (e) {
      return null;
    }
  }
  function textsOn() {
    return !!(window.PK_SIGNUP || {}).layloEndpoint;
  }
  function reminded() {
    return !!ls(LSR) || !!site().nlDone;
  }
  /* the state of the Tickets button and of Home's two money buttons: pre (before the round opens), sale, has (passes bought), or null (nothing to sell) */
  function tix() {
    readTix();
    var s = site(),
      from = money(window.pkWithFee ? window.pkWithFee(P('p3')) : P('p3')); // A12: fee-in
    var mp = passes();
    if (mp) {
      var q = mp[0],
        nm = String(q.name || 'Pass').replace(/ Pass$/, ''),
        qty = q.qty ? q.qty + ' × ' : '';
      return {
        w: 'has',
        line: '<b>Your passes</b> <span class="pk-tl2-d">· ' + esc(qty + nm) + '</span>',
        verb: 'Add extras',
        btn: 'Your passes',
        go: 'mine',
        cta: 'Your passes',
        side: [qty + (q.name || 'Pass'), 'Add parking, camping or a friend'],
        from: from,
      };
    }
    if ((s.season || 'off') !== 'off' || T.open) {
      /* Zale, Nov 11 23:30: no end date and no price-rise claim on Home or the ticket line; plain urgency only (the Tickets page is the ticket team's) */
      var r = T.cur || T.show;
      return {
        w: 'sale',
        line: '<b>' + esc(r.name) + '</b> <span class="pk-tl2-d">· from ' + from + '</span>',
        verb: 'Get tickets',
        btn: 'Get tickets',
        go: 'tickets',
        /* Dec 25 (Zale 23:38): the button says what the tap does; an order in progress is finished, not started */
        cta: window.__pkTix && window.__pkTix().state === 'cart' ? 'Finish tickets' : 'Get tickets',
        side: [r.name + ' prices', 'Tickets are running out'],
        from: from,
      };
    }
    if (T.next) {
      var n = T.next,
        day = n.isToday ? 'today' : n.dayS,
        dayL = n.isToday ? 'today' : String(n.dayL || '').replace(/^(\w{3})\w*/, '$1');
      return {
        w: 'pre',
        line:
          '<b>Tickets ' +
          esc(day) +
          '</b>' +
          (n.time ? '<span class="pk-tl2-x">, ' + esc(pacific(n.time)) + '</span>' : '') +
          ' <span class="pk-tl2-d">· from ' +
          from +
          '</span>',
        verb: 'Remind me',
        btn: 'Tickets ' + day,
        act: 'remind',
        cta: 'Remind me',
        side: ['Tickets open ' + dayL, pacific(n.time)],
        from: from,
      };
    }
    return null;
  }
  function doTix(t) {
    if (!t) return;
    if (t.act === 'remind') remindSheet();
    /* Dec 13 (Zale, phone browser): Get tickets opens the locked ticket steps, not Home's ticket section: the step they reached,
       or Days for a new order */
    else if (document.documentElement.classList.contains('pk-brw') && window.innerWidth < 768)
      location.hash = (window.__pkTkSt && window.__pkTkSt.href) || '#/tickets/days';
    else if (!toStep3()) go(t.go);
  }
  /* Zale Nov 28: Home and Tickets are one page; every Get tickets lands on step 3 (the day picker). */
  function mountTk() {
    var m = document.querySelector('#pkh2 [data-tk2-lazy]');
    if (!m) return;
    m.removeAttribute('data-tk2-lazy');
    m.id = 'tk2';
    /* Dec 9: Home's step 3 is the Days step from the ticket flow (tk7); it mounts once the Tickets group has loaded (code split, Dec 8) */
    var mountDays = function () {
      try {
        if (window.__pkTk7 && window.__pkTk2) window.__pkTk7.mount();
      } catch (x) {}
    };
    try {
      if (window.__pkPagesLoad) window.__pkPagesLoad('tickets', mountDays);
    } catch (x) {}
    /* the account code (saved orders) is a second, separate piece of work: it waits for the next quiet moment (Dec 25) */
    whenStill(function () {
      try {
        if (window.__pkPagesLoad) window.__pkPagesLoad('acct');
      } catch (x) {}
    });
    try {
      if (window.__pkTk2) window.__pkTk2.refresh();
    } catch (x) {}
    setTimeout(function () {
      try {
        window.sessionStorage.removeItem('pk27where');
      } catch (x) {}
    }, 0);
    mountDays();
  }
  /* Dec 25 (site_qa-79, Home scrolled choppy on slow phones): runs f once the page has been still for half a second: no scroll, no finger down.
     The ticket section used to be built on the first scroll event, under the visitor's finger. */
  var stillAt = 0,
    fingers = 0;
  ['scroll', 'touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (t) {
    document.addEventListener(
      t,
      function (e) {
        stillAt = Date.now();
        if (e.touches) fingers = e.touches.length;
      },
      { capture: true, passive: true }
    );
  });
  function whenStill(f) {
    var left = 500 - (Date.now() - stillAt);
    if (fingers || left > 0) return void setTimeout(whenStill, Math.max(left, 200), f);
    if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 1500 });
    else setTimeout(f, 50);
  }
  function lazyTk(el) {
    var m = el.querySelector('[data-tk2-lazy]');
    if (!m) return;
    var started = false;
    /* Dec 11 (Zale): with an order the app opens at the top of Home and doesn't move (it used to scroll to step 3 half a second
       after launch, then re-aim twice). Step 3 mounts as you come near, like any visitor; the Tickets tab takes you there. */
    if (!('IntersectionObserver' in window)) {
      mountTk();
      return;
    }
    var go = function () {
      if (started) return;
      started = true;
      io.disconnect();
      document.removeEventListener('scroll', near, true);
      mountTk();
    };
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) go();
        });
      },
      { rootMargin: '1500px 0px' }
    );
    io.observe(m);
    /* a jump past the slot (a link, a restored scroll position) leaves it above the screen, where the observer reports nothing: this catches it */
    var near = function () {
      if (!m.isConnected) return;
      var t = m.getBoundingClientRect().top;
      /* one screen ahead at the latest, even mid-scroll; earlier than that it waits for a still moment (below) */
      if (t < window.innerHeight * 2) go();
    };
    document.addEventListener('scroll', near, true);
    /* Dec 19 (design_studio-756): the press band sits right above Tickets now, so the ticket panel showed empty for a moment while
       its code arrived. Fetch the Tickets code as soon as the visitor starts down the page (or once Home is idle), so the panel can
       draw the moment it comes near; mounting still waits for the observer above. */
    var warm = function () {
      document.removeEventListener('scroll', warm, true);
      /* once the code is here, build the section in the first still moment, before the visitor gets near it */
      try {
        if (window.__pkPagesLoad)
          window.__pkPagesLoad('tickets', function () {
            /* never while the first screen is still loading */
            afterLoad(function () {
              setTimeout(whenStill, 2500, function () {
                if (m.isConnected) go();
              });
            });
          });
      } catch (x) {}
    };
    document.addEventListener('scroll', warm, true);
    setTimeout(warm, 2500);
  }
  window.__pkToStep3 = function () {
    toStep3();
  };
  function inScroller(el) {
    var p = el.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      var oy = getComputedStyle(p).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight + 1) break;
      p = p.parentElement;
    }
    var se = document.scrollingElement || document.documentElement;
    return !p || p === document.body || p === document.documentElement ? se : p;
  }
  /* Dec 11 (Zale): the Tickets tab lands in ONE move, on the day tiles with Next right above the checkout bar (phone), or on the
     section under the header (wider screens). It scrolls only the page's own scroller, never the app frame (iPhone slid the
     header off and the tabs under the bar). One quiet correction if the page was still drawing; never once they touch it. */
  if (window.__pkLandHash == null) window.__pkLandHash = location.hash || '';
  /* Dec 23 (Zale Dec 21 17:15 pick): Back from a Summer camp guide returns to Home where you were, on the same slide. The spot is kept
     when the slide is tapped and put back once, when Back lands on Home again. */
  function homeKeepSpot(btn) {
    try {
      var sc = document.querySelector('#pk-scroll-phone') || document.scrollingElement,
        row = btn.closest('[data-h2="xcards"]');
      var spot = { y: sc.scrollTop, i: btn.getAttribute('data-i') };
      var back = function () {
        window.removeEventListener('popstate', back);
        if (!/^#?\/?$/.test(location.hash || '')) return;
        var tries = 0;
        (function put() {
          var s2 = document.querySelector('#pk-scroll-phone') || document.scrollingElement,
            r2 = document.querySelector('.h2-s3 [data-h2="xcards"]');
          if (r2 && s2 && s2.scrollHeight > spot.y + s2.clientHeight - 2) {
            s2.scrollTop = spot.y;
            var b2 = [].slice.call(r2.querySelectorAll('button[data-h2="xcard"][data-i="' + spot.i + '"]')).filter(function (e) {
                return !e.closest('.h2-cc-cl');
              })[0],
              c2 = b2 && (b2.closest('article') || b2);
            if (c2) {
              var rr = r2.getBoundingClientRect(),
                cr = c2.getBoundingClientRect();
              r2.scrollLeft = Math.max(0, Math.round(r2.scrollLeft + cr.left - rr.left - (rr.width - cr.width) / 2)); /* the same slide, centered as the row rests */
            }
            if (++tries < 6) setTimeout(put, 120); /* hold it through Home's redraws */
          } else if (++tries < 40) setTimeout(put, 100);
        })();
      };
      window.addEventListener('popstate', back);
    } catch (e) {}
  }
  /* Dec 23 (Zale 13:18): the locked ticket panel stays put when it redraws. Picking a day redraws the whole page; the sections above the
     panel come back a different height, so the panel slid down and Continue left the screen (phone browser). While the ticket frame is
     locked (html.pk-tkframe), every redraw re-pins the panel's top to the header's bottom edge for about a second, unless the visitor
     is scrolling. Called by the ticket code (1080) after each draw. */
  (function () {
    var until = 0,
      raf = 0,
      off = false,
      H = document.documentElement;
    function scroller(el) {
      for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        var oy = getComputedStyle(p).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight + 1) return p;
      }
      return document.scrollingElement || H;
    }
    function pinNow() {
      var tk = document.querySelector('#tk7.t7-hm');
      if (!tk || !tk.offsetHeight) return;
      var p = scroller(tk),
        se = document.scrollingElement || H,
        hd = document.querySelector('#root header'),
        hb = hd && getComputedStyle(hd).visibility !== 'hidden' ? Math.max(0, hd.getBoundingClientRect().bottom) : 0, /* Home's top row hides the site header on phones */
        top = Math.max(p === se ? 0 : p.getBoundingClientRect().top, hb),
        y = Math.max(0, Math.round(p.scrollTop + tk.getBoundingClientRect().top - top));
      if (Math.abs(p.scrollTop - y) > 1) p.scrollTop = y;
    }
    function tick() {
      raf = 0;
      if (off || Date.now() > until || !H.classList.contains('pk-tkframe')) return;
      pinNow();
      raf = requestAnimationFrame(tick);
    }
    window.__pkTkPin = function () {
      if (!H.classList.contains('pk-tkframe')) return;
      off = false;
      until = Date.now() + 1200;
      pinNow();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    ['touchmove', 'wheel'].forEach(function (ev) {
      window.addEventListener(
        ev,
        function () {
          off = true;
        },
        { passive: true, capture: true }
      );
    });
  })();
  function toStep3() {
    /* Dec 25 (Zale, get_involved-63, supersedes Dec 20 and 24): an unfinished order opens the step it was left on */
    if (window.__pkTkHalf && window.__pkTkHalf()) {
      window.__pkTkIn = 1;
      if (/^#\/tickets\/?$/.test(location.hash || '')) location.replace('#/tickets/days');
      else location.hash = '#/tickets/days';
      return true;
    }
    /* Dec 11 (Zale): past the days already? The Tickets tab drops you back into the step you left (People, Sleep, Travel, Extras, Checkout). */
    try {
      var o1 = JSON.parse(window.localStorage.getItem('pk27order') || 'null'),
        far = window.localStorage.getItem('pk27step') || '',
        S2U = { who: 'who', stay: 'sleep', go: 'travel', extras: 'extras', plan: 'plan' };
      /* Dec 20 (Zale, supersedes Dec 11): Tickets never drops you mid-order. You land on Come this August with your order showing
         and a Finish your order bar back to the step you left (1080 draws it when __pkTkEntry is set) */
      if (o1 && o1.at && o1.pass && o1.pass !== 'none' && S2U[far]) window.__pkTkEntry = 1;
    } catch (x) {}
    mountTk();
    var e = document.getElementById('h2-h4');
    if (!e || !document.getElementById('pkh2')) return false;
    var moved = false,
      stop = function () {
        moved = true;
        window.__pkTkReaim = null;
      };
    ['touchstart', 'wheel', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, stop, { once: true, passive: true });
    });
    var aim = function () {
      var t = document.getElementById('h2-h4'),
        sec = t && (t.closest('.h2-bt') || t),
        /* Dec 19 (design_studio-653): tablets stack like the phone (768-1199), so they aim at the photo too */
        ph = window.innerWidth < 1200 && document.querySelector('#tk7.t7-hm .t7h-ph');
      if (!sec) return null;
      var p = inScroller(sec),
        se = document.scrollingElement || document.documentElement,
        pt = p === se ? 0 : p.getBoundingClientRect().top,
        y;
      if (ph && ph.offsetHeight) { /* Dec 21: phones too (design_studio-1026): an unreachable aim clamped at the page end and moved with every redraw */
        /* Dec 19 (design_studio-653): on tablets the ticket panel is the end of the page and shorter than the screen, so the page
           couldn't scroll its photo up to the header; let the panel reach one screen tall (inline, the old height rules carry !important) */
        var s6 = ph.closest('.h2-s6'),
          hd1 = document.querySelector('#root header'),
          hh1 = hd1 ? Math.max(0, hd1.getBoundingClientRect().bottom) : 0;
        if (s6) s6.style.setProperty('min-height', Math.round(window.innerHeight - hh1) + 'px', 'important');
      }
      /* Dec 24 (found on live 5834 while fixing Zale's 02:50 report): on phones a tap on Get tickets landed 200px short, on the press
         band, with Continue off the bottom of the screen. The old phone aim looked for a photo element step one no longer has and
         fell through to the band above the panel. On phones the aim is the ticket panel itself, filling the screen. */
      var tkp = window.innerWidth < 768 && (document.querySelector('#tk7.t7-hm') || document.querySelector('#pkh2 .h2-s6-t8'));
      if (tkp && !tkp.offsetHeight) tkp = document.querySelector('#pkh2 .h2-s6-t8'); /* the panel's own section, before the steps have drawn */
      if (tkp && tkp.offsetHeight) {
        var hdp = document.querySelector('#root header'),
          hbp = hdp && getComputedStyle(hdp).visibility !== 'hidden' ? Math.max(0, hdp.getBoundingClientRect().bottom) : 0;
        return { p: p, y: Math.max(0, Math.round(p.scrollTop + tkp.getBoundingClientRect().top - Math.max(pt, hbp))) };
      }
      if (ph && ph.offsetHeight) {
        /* phone: the photo (with the section's words on it) starts just under the header; it is sized so the days and the bar fit below */
        /* Dec 15 (Design Studio -246, fix 6): the header no longer tucks on Home (Dec 14), so the photo lands just under the header */
        var hd0 = document.querySelector('#root header'),
          hb0 = hd0 ? Math.max(0, hd0.getBoundingClientRect().bottom) : 0;
        y = p.scrollTop + ph.getBoundingClientRect().top - Math.max(pt, hb0) - 8;
      } else {
        /* Dec 14: the section title sat under the header on desktop; clear the header's real height */
        var hd = document.querySelector('#root header'),
          hb = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
        /* Dec 14 (Zale): Get tickets locks into buying: the header slides away and the section fills the screen */
        /* Dec 14 11:25 (Zale): Get tickets lands on the same lock point as scrolling (tablet and desktop: framed under the header) */
        if (window.innerWidth >= 768) window.__pkTkAuto = Date.now() + 1600;
        y =
          p === se && window.__pkTkLockOff
            ? p.scrollTop + window.__pkTkLockOff()
            : /* Dec 20 (design_studio-862 #6): the two-pane step one sits flush under the header, no strip above the photo */
              (function () {
                var t2p = document.querySelector('#tk7.t7-hm .t8-2p'),
                  s2p = t2p && t2p.closest('section');
                return s2p
                  ? p.scrollTop + s2p.getBoundingClientRect().top - Math.max(pt, hb) /* the page's own scroll box can already start under the header (an iPad in the app): never count it twice (design_studio-1342) */
                  : p.scrollTop + sec.getBoundingClientRect().top - Math.max(pt, hb > 0 ? hb + 16 : 0);
              })();
      }
      return { p: p, y: Math.max(0, Math.round(y)) };
    };
    var go = function (sm) {
      var a = aim();
      if (!a) return;
      if (!sm && Math.abs(a.p.scrollTop - a.y) < 24) return;
      try {
        a.p.scrollTo({ top: a.y, behavior: sm ? 'smooth' : 'auto' });
      } catch (x) {
        a.p.scrollTop = a.y;
      }
    };
    /* Dec 15 (design_home-166 #5): arriving from another page (a ticket step, Lineup...), land at once: no hero flash and no
       800ms slide (layout shift 0.34 in the app). The smooth slide stays for a tap on Home itself. */
    var fromOther = Date.now() - (window.__pkPrevAt || 0) < 1500 && /^\/?[a-z0-9]/i.test(String(window.__pkPrevHash || ''));
    window.__pkPrevHash = '';
    if (fromOther) {
      go(false);
      requestAnimationFrame(function () {
        if (!moved) go(false);
      });
    } else
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          go(true);
          arrive();
        });
      });
    /* Dec 25: as a visitor's first tap, Get tickets never got there. The tap builds the ticket section, and that redraw cancels the slide.
       So watch the slide: stopped short, it starts again, until the panel is in place or the visitor touches the page. */
    function arrive() {
      var end = Date.now() + 7000,
        last = -1,
        there = 0;
      (function look() {
        if (moved || Date.now() > end || !/^(#\/?(tickets\/?)?)?$/.test(location.hash || '')) return;
        var a = aim();
        if (a) {
          var now = Math.round(a.p.scrollTop),
            most = a.p.scrollHeight - a.p.clientHeight,
            left = Math.min(a.y, most) - now;
          there = Math.abs(left) < 8 ? there + 1 : 0;
          if (there > 5) return; /* in place, and it stayed there through any late redraw */
          if (!there && Math.abs(now - last) < 2) go(Math.abs(left) > 200);
          last = now;
        }
        setTimeout(look, 150);
      })();
    }
    /* Dec 19 (user_testing-27): a shared #/tickets link landed short, on the hero (desktop) or 190px into panel 2 (phone), because the
       photos and reels above load after the first aim and push the panel down. Keep re-aiming while the page settles, until the
       visitor scrolls, taps or types. */
    [1100, 2000, 3200, 5000].forEach(function (ms) {
      setTimeout(function () {
        if (!moved && window.innerWidth >= 768) go(false);
      }, ms);
    });
    /* Dec 21 (design_studio-1026): a redraw while the page settles re-aims in the same frame (called by 1080 after each render) */
    /* Dec 21 (Zale 15:15, design_studio-1026): on the phone the page kept jumping while it settled: each late redraw restored an old
       scroll number, the aim then clamped at the page end, and two aims (60 vs 79) disagreed. While the visitor hasn't touched the
       page, pin one point every frame: the ticket panel's top on the header's bottom edge. */
    var pinEnd = Date.now() + 7000,
      pin = function () {
        if (window.innerWidth >= 768) return false;
        var tk = document.querySelector('#tk7.t7-hm'),
          p = tk && inScroller(tk);
        if (!tk || !p || !tk.offsetHeight) return false;
        var se = document.scrollingElement || document.documentElement,
          hd = document.querySelector('#root header'),
          top = Math.max(p === se ? 0 : p.getBoundingClientRect().top, hd && getComputedStyle(hd).visibility !== 'hidden' ? Math.max(0, hd.getBoundingClientRect().bottom) : 0),
          y = Math.max(0, Math.round(p.scrollTop + tk.getBoundingClientRect().top - top));
        if (Math.abs(p.scrollTop - y) > 1) p.scrollTop = y;
        return true;
      },
      loop = function () {
        if (moved || Date.now() > pinEnd || !/^#\/(tickets)?$|^#\/tickets/.test(location.hash || '#/')) return;
        pin();
        requestAnimationFrame(loop);
      };
    /* only for a landing (a #/tickets link, or arriving from another page); a tap on Home keeps its smooth slide */
    var landed = fromOther || (!window.__pkTk3Once && /^#\/tickets/.test(window.__pkLandHash || ''));
    window.__pkTk3Once = 1;
    if (landed) requestAnimationFrame(loop);
    else pinEnd = 0;
    window.__pkTkReaim = function () {
      if (moved || Date.now() > pinEnd) {
        window.__pkTkReaim = null;
        return;
      }
      if (!pin()) go(false);
    };
    return true;
  }

  /* ---------- Remind me: one field, in place, on every page (sheet from the Tickets kit) ---------- */
  function remind(v) {
    // one sign-up path for the whole site: the app's own handler (email to the Mailchimp list), same as Tickets
    var a = app();
    if (!a) return 'Enter an email address.';
    try {
      a.setState({ nlEmail: v, nlErr: '', nlDone: false });
      a.renderVals().nl.submit();
    } catch (e) {
      return 'Enter an email address.';
    }
    if (a.state.nlDone) {
      ls(LSR, '1');
      return '';
    }
    return a.state.nlErr || 'Enter an email address.';
  }
  function remindSheet() {
    var K = window.__pkTk2;
    if (!K || !K.sheet) {
      go('tickets');
      return;
    }
    readTix();
    var n = T.next || T.show,
      when = (n.isToday ? 'today' : n.dayL || n.dayS) + (n.time ? ' at ' + pacific(n.time) : '');
    var fn = textsOn() ? 'Email or mobile number' : 'Email address',
      one = textsOn() ? 'One message' : 'One email';
    var ok = function (to) {
      return (
        '<p class="tk-pre-ok" role="status">' +
        K.ic('check') +
        '<span><b>You’re on the list.</b><br>' +
        one +
        (to ? ' to ' + esc(to) : '') +
        ' ' +
        (n.isToday ? '' : 'on ') +
        esc(when) +
        '.</span></p>' +
        '<div class="pkh2-rmn"><p>Want a head start? Build your order now and pay in one tap ' +
        (n.isToday ? 'when it opens' : 'on the ' + ordinal(parseInt(String(n.day).slice(8), 10))) +
        '.</p><button type="button" class="tk-pill tk-pill-sm" data-h2rm="save">Save my order</button></div>'
      );
    };
    var body = reminded()
      ? ok('')
      : '<div id="h2rm-ask"><p>Tickets open <b>' +
        esc(when) +
        '</b>. ' +
        one +
        ' when they do.</p><form class="tk-pre-f" id="h2rm-f" novalidate style="margin-top:14px"><label class="tk-vh" for="h2rm-i">' +
        fn +
        '</label>' +
        '<input class="tk-field" id="h2rm-i" type="text" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="' +
        fn +
        '" aria-describedby="h2rm-e" data-focus><button class="tk-pill tk-pill-gold" type="submit">Remind me</button></form>' +
        '<p class="tk-msg-err" id="h2rm-e" hidden role="alert">' +
        K.ic('info', 'tk-ic-sm') +
        '<span></span></p></div>';
    var sh = K.sheet(K.sheetTop('Remind me') + '<div class="pkh2-rm">' + body + '</div>', 'Remind me');
    sh.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-h2rm="save"]');
      if (b) {
        K.closeSheet(true);
        go('tickets');
      }
    });
    var f = $('#h2rm-f', sh);
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var i = $('#h2rm-i', sh),
        er = $('#h2rm-e', sh),
        v = i.value.trim(),
        msg = v ? remind(v) : textsOn() ? 'Enter an email or a mobile number.' : 'Enter an email address.';
      if (msg) {
        i.setAttribute('aria-invalid', 'true');
        $('span', er).textContent = msg;
        er.hidden = false;
        i.focus();
        return;
      }
      $('.pkh2-rm', sh).innerHTML = ok(v);
      K.guard(sh);
      var p = $('.tk-pre-ok', sh);
      if (p) {
        p.setAttribute('tabindex', '-1');
        p.focus();
      }
      syncAll();
    });
  }

  /* ---------- the Tickets button: phone/tablet line and desktop pill ---------- */
  var tucked = false;
  /* not on Tickets or Checkout; not in festival season (the app swaps its chrome then); the phone line also stays off the Places map, which hides the header to give the map the whole screen */
  function tixHidden(line) {
    var r = route();
    return (
      r === 'tickets' ||
      !!document.getElementById('pk-co') ||
      (site().season || 'off') === 'fest' ||
      (line && r === 'hoods')
    );
  }
  window.addEventListener('pk-tkst', function () {
    try {
      drawButtons();
      drawCTA();
    } catch (x) {}
  });
  /* Dec 18 (Zale 17:05; design_studio-587/-597, site_build-221): the desktop pill reads window.__pkTix() (0009):
     "Tickets" / "Finish tickets" in gold, "My Pickathon" in quiet glass, with the tilted ticket glyph; it is never missing or tucked */
  window.addEventListener('storage', function () {
    try {
      drawButtons();
    } catch (x) {}
  });
  var TIXG =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="transform:rotate(-18deg)"><g data-pki="tickets" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 8.5 5.5 6h13L21 8.5v1.7a2 2 0 0 0 0 3.6v1.7L18.5 18h-13L3 15.5v-1.7a2 2 0 0 0 0-3.6z"/><path d="M14.5 9.4v.8M14.5 13.8v.8"/></g></svg>';
  function drawButtons() {
    var t = null;
    try {
      t = tix();
    } catch (e) {}
    var home = !!document.getElementById('pkh2'),
      off = !t || tixHidden(),
      offL =
        !t ||
        tixHidden(true) ||
        !home; /* Zale Nov 12 07:39: no sticky ticket line on Home (5174 had none), before the sale or on it */
    /* Announcement banner (spec 14, Zale Nov 24 15:55): Home only, the first block of Home's own page at the top of the hero.
       It scrolls away with the hero and never follows the visitor; it is not part of the header or the app frame. Every size. */
    var onHome = home && /^#?\/?(home)?$/.test(location.hash || ''),
      tl =
        document.querySelector(
          '#pkh2 [data-h2="ann"]'
        ); /* route name matched here, in one place: never any other route */
    if (tl) {
      var hl =
        true /* Dec 14 Home rethink (mock): one Get tickets in the hero; the header button and the hero button carry it */ || offL || !onHome
          ? ''
          : '<button type="button" class="pk-tl2' +
            (t.w === 'sale' ? ' is-sale' : '') +
            '" data-h2tix="1"><span class="pk-tl2-t">' +
            t.line +
            '</span><span class="pk-tl2-go">' +
            esc(t.verb) +
            CHEV +
            '</span></button>';
      if (tl._h !== hl) {
        tl.innerHTML = hl;
        tl._h = hl;
      }
      tl.hidden = !hl;
    }
    var tb = document.getElementById('pk-tb2'),
      TX = null;
    try {
      TX = window.__pkTix ? window.__pkTix() : null;
    } catch (e) {}
    if (tb && TX) {
      var r2 = route(),
        hide = r2 === 'tickets' || !!document.getElementById('pk-co');
      tb.classList.add('pk-tb2w');
      tb.classList.remove('is-tucked');
      if (hide) tb.setAttribute('data-off', '');
      else tb.removeAttribute('data-off');
      var hx = hide
        ? ''
        : '<button type="button" class="pk-tb2 pk-tb2x is-' +
          TX.state +
          '" data-h2tix="1">' +
          TIXG +
          '<span>' +
          esc(TX.label) +
          '</span></button>';
      if (tb._h !== hx) {
        tb.innerHTML = hx;
        tb._h = hx;
      }
    } else if (tb) {
      tb.classList.add('pk-tb2w');
      if (off) tb.setAttribute('data-off', '');
      else tb.removeAttribute('data-off');
      tb.classList.toggle('is-tucked', home && tucked);
      var hb = off
        ? ''
        : '<button type="button" class="pk-tb2' +
          (t.w === 'sale' ? ' is-sale' : '') +
          '" data-h2tix="1"' +
          (home && tucked ? ' tabindex="-1"' : '') +
          '>' +
          esc(window.__pkTkSt ? window.__pkTkSt.long : t.btn) +
          '</button>';
      if (tb._h !== hb) {
        tb.innerHTML = hb;
        tb._h = hb;
      }
    }
  }

  /* ---------- Home ---------- */
  var KEEP = null,
    root = null,
    built = '',
    io = null,
    D = null,
    cardsBox = null,
    cardsRz = 0;
  function data() {
    return site().data || null;
  }
  function hoodIds(d) {
    return Object.keys(d.hoods || {}).filter(function (k) {
      return !d.hoods[k].vip && KIND[d.hoods[k].k];
    });
  }
  function hoodImg(d, k) {
    var L = (window.pkNBHM || {})[k] || [];
    return L[0] || d.hoods[k].i || '';
  } /* the curated Home photo for that neighborhood (NBHM in the app), else its lead photo */
  function ctaHTML(t, big) {
    if (!t) return '';
    var cls =
      'h2-pill h2-gold' +
      (big ? ' h2-big' : '') +
      (t.w === 'sale'
        ? ' h2-sale'
        : ''); /* Gate 1 (panel P1): on sale the buy button is the strong gold primary, as at Checkout; Remind me stays quiet */
    return '<button type="button" class="' + cls + '" data-h2tix="1">' + esc(t.cta) + '</button>';
  }
  function skeleton(d) {
    var t = null;
    try {
      t = tix();
    } catch (e) {}
    var ids = hoodIds(d);
    var h = '';
    /* 1 PROMISE (Zale, Nov 12 07:39): back to the build 5174 hero. The 25-photo shuffled gallery full-bleed, the headline over the photo, one line,
       the sale line, one button, Photo tour top right. No credit on the photo (credits stay in the data). Nothing else on this screen. */
    var HL = heroes(d);
    /* speed (Dec 9): phones held upright load a copy of each hero photo cut to the part a phone shows (pf/hero/, about 70% lighter);
       turning the phone sideways swaps back to the full photo (heroFull below) */
    var heroSrc = function (x) {
      if (window.__pkHeroSrc) return window.__pkHeroSrc(x);
      return heroCrop()
        ? 'pf/hero/' +
            x.i
              .split('/')
              .pop()
              .replace(/\.jpe?g$/i, '.webp')
        : x.i;
    };
    h +=
      '<section class="h2-s h2-s0" aria-labelledby="h2-h1"><div class="h2-ann" data-h2="ann" hidden></div><div class="h2-oh-ph" data-slot="home.hero" aria-hidden="true">' +
      HL.map(function (x, k) {
        return (
          '<img class="h2-hf' +
          (k ? '' : ' is-on') +
          '" ' +
          (k ? 'data-src' : 'src') +
          '="' +
          esc(heroSrc(x)) +
          '" data-full="' +
          esc(x.i) +
          '" onerror="this.onerror=null;this.src=this.dataset.full" alt=""' +
          (x.p ? ' style="object-position:' + x.p + '"' : '') +
          (x.f ? ' data-fp="' + x.f + '"' : '') +
          (k ? ' loading="lazy"' : ' fetchpriority="high" loading="eager"') +
          ' decoding="async">'
        );
      }).join('') +
      '</div><div class="h2-oh-g" aria-hidden="true"></div>' +
      '<img class="h2-oh-bat" src="logo27-bat-only.png" alt="" width="214" height="212" loading="lazy" decoding="async" aria-hidden="true">' +
      /* Zale, Nov 15: one button on the hero; Photo tour removed from Home */
      /* Dec 23 (Zale 16:07 and 16:20, design_studio-1166): Home's top row on phones: the logo, then the dates and the place on one line.
         It rides on the hero and scrolls away with it. Styles are in home-top-row (1146). The dates open Tickets; the place opens Plan
         your trip. */
      '<div class="pg-home-toprow" data-h2="toprow"><img class="pg-home-toprow-logo" src="logo27-bat-h.webp" alt="Pickathon 2027" width="504" height="187" decoding="async">' + /* the header's own logo file (504 wide, 3x here), so one download serves both; the bat above is hidden on phones and lazy, so phones never fetch it */
      '<p class="pg-home-toprow-ww"><button type="button" class="pg-home-toprow-when pkp-head" data-h2tix="1">Aug 5\u20138, 2027</button>' +
      '<button type="button" class="pg-home-toprow-where pkp-head" data-h2="toplan">Happy Valley, Oregon</button></p>' +
      '</div>' +
      '<div class="h2-oh-in"><h1 class="h2-d h2-oh-h1 pkp-head" id="h2-h1"><span class="h2-oh-s">Your new favorite band is playing.</span> <span class="h2-oh-s">You just haven’t met them yet.</span></h1>' +
      '<p class="h2-oh-what">A four-day music festival on a forest farm<span class="pg-home-what-dot">.</span><span class="pg-home-what-more"> in Happy Valley, Oregon<span> · </span><b>' +
      DATES +
      '</b></span></p>' +
      '<div class="h2-oh-cta" data-h2="cta1"></div></div></section>';
    /* Zale Nov 19 00:17: the press line left the hero; it is now its own rotating section after Summer camp (hPress) */ /* Nov 15 review: the press line sits right under the hero, where a first-time visitor sees it; it no longer closes Home */
    var hP = h;
    h = '';
    /* 4 PROOF: the poster climb (pk-climb draws into .pk-cl-mount, plays once, Replay, Another year). Zale 23:38: it stays on Home; make the before
       and after obvious. Home adds the two labeled states above it (drawBA): "As printed, YYYY" and "Re-ordered by today", lit as the names move.
       The "Everyone who broke out here" wall (Round 3.5 first take) is kept behind ?wall=1 for review; it is not on Home. */
    try {
      if (window.pkClimbRank && window.pkClimb) {
        var RK = window.pkClimbRank(window.pkClimb, d);
        window.pkClimbOrder = RK.order;
        if (!window.pkClimbY0 || window.pkClimbY0 !== RK.y0) window.pkClimbY0 = RK.y0;
      }
    } catch (e) {}
    if (WALL) {
      h +=
        '<section class="h2-s h2-s6" aria-labelledby="h2-h6"><div class="h2-s6head"><h2 class="h2-d h2-sec pkp-head" id="h2-h6">Everyone who broke out here</h2>' +
        '<p class="h2-sub h2-s6sub" data-h2="wsub"></p><button type="button" class="h2-s6lnk" data-h2="climb">See a past poster re-ordered by today<span aria-hidden="true"> →</span></button></div>' +
        '<div class="h2-faces" data-h2="faces"></div><div class="h2-wall" data-h2="wall" aria-hidden="true"></div>' +
        '<div class="h2-row h2-s6row"><button type="button" class="h2-pill" data-h2="alldisc" data-h2n="wall">See them all</button><span class="h2-s6cta" data-h2="cta6"></span></div></section>';
    } else {
      h +=
        '<section class="h2-s h2-s2" aria-labelledby="pk-cl-h"><div class="h2-s2in"><div class="h2-ba" data-h2="ba" aria-hidden="true"><span class="h2-ba-a" data-h2="baa"></span><span class="h2-ba-t"><i data-h2="baf"></i></span><span class="h2-ba-b">Re-ordered by today</span></div><div class="pk-cl-mount"></div></div></section>';
    }
    h =
      ''; /* Zale Nov 15: the poster now lives on the 2027 Lineup page; Home is hero, discoveries, neighborhoods, tickets */
    /* 3 PLACE (Round 3.5 hybrid, neighborhood panel Nov 11): the emblems are the picker; the photo says what the place is (kind, name, its title in gold)
       and cycles its preview set; a still farm map shows where it is (tints by kind, the picked outline in gold with its emblem). Photo or map opens Places. */
    /* Zale Nov 15: neighborhoods browse like Who's up next: one big card with the neighbors peeking, arrows on desktop, swipe on phone; the card opens its page; Explore all opens the map */
    ROT = ids.filter(function (i) {
      return d.hoods[i].k !== 'camp';
    });
    ROT0 = ROT.slice();
    ALLH = ids.slice();

    ALLH = ids.slice();
    ROT0 = xpAll(ids).filter(function (k) {
      return d.hoods[k].k !== 'camp';
    });
    ROT = ROT0.slice();
    XPF = 'Architecture';
    h +=
      '<div class="h2-bt h2-bt-s3"><p class="h2-btn" aria-hidden="true">2</p><h2 class="h2-bth" id="h2-h3">Summer camp for your soul</h2></div><section class="h2-s h2-s3 h2-xcs" aria-labelledby="h2-h3">' +
      '<div class="h2-s5head h2-s5head-x"><div><p class="h2-btl"><span class="h2-lp">' +
      esc(XINTRO[0]) +
      '</span><span class="h2-ld">' +
      esc(XINTRO_D) +
      '</span></p><p class="h2-xfacts" data-h2="xfx"></p></div>' + /* Dec 14 (Zale): the second line (XINTRO[1]) left Home: the Art, Food and Music cards say it, and the photos get the room */
      '<div class="h2-cc-nav"><button type="button" class="h2-pill h2-s5top h2-anb" data-h2="allhoods">Explore the Farm</button></div></div>' +
      '<div class="h2-xchips" data-h2="xrow" role="group" aria-label="Experiences">' +
      XPO.map(function (t) {
        return (
          '<button type="button" class="h2-xb" data-h2="xpsel" data-xp="' +
          t +
          '" aria-pressed="false">' +
          xpIc(t) +
          '<span>' +
          esc(XPLAB(t)) +
          '</span></button>'
        );
      }).join('') +
      '</div>' +
      '<p class="h2-xcl" data-h2="xcl"></p>' +
      '<div class="h2-xcw"><div class="h2-xcr" data-h2="xcards" role="list" aria-label="Experiences at Pickathon"></div>' +
      '<button type="button" class="h2-arw h2-xca2 h2-xcpv" data-h2="xcprev" aria-label="Previous">' +
      CHEV +
      '</button><button type="button" class="h2-arw h2-xca2 h2-xcnx" data-h2="xcnext" aria-label="Next">' +
      CHEV +
      '</button></div>' +
      '<div class="h2-xcd2" data-h2="xcdots" aria-hidden="true"></div>' +
      /* Dec 14 Home rethink: one way on, into the Farm (Build with us lives in the menu and footer) */
      '<div class="pk-cl-btns h2-two h2-xcm1"><button type="button" class="pk-bkb pri" data-h2="allhoods">Explore the Farm</button></div></section>';
    var hPlace = h;
    h = '';
    /* 4 PRESS (Zale Nov 19 00:17): one big quote at a time, slowly rotating, after Summer camp */
    var PQ = ((d.about && d.about.press) || []).filter(function (q) {
      return q && q.q && q.q.length <= 82;
    });
    PQ = PQ.slice(
      0,
      6
    ); /* copy_review-32: no longer leads with QUOTE (the Times picked nine festivals, and those weren't its exact words) */
    /* Copy Review owns the rotation (Zale Nov 21 23:25; copy_review-36): data.json homePress, shown in its cycle order (top six twice per cycle); falls back to the list above until that data ships */
    var HP = d.homePress;
    if (HP && HP.quotes && HP.quotes.length) {
      var HC =
        HP.cycle && HP.cycle.length
          ? HP.cycle
          : HP.quotes.map(function (q, i) {
              return i;
            });
      PQ = HC.map(function (k) {
        var q = HP.quotes[k];
        return q ? { q: q.q, o: q.o, y: q.y || '' } : null;
      }).filter(Boolean);
    }
    /* Dec 14 (Zale): the press quote moves onto the ticket photo in panel 3 (1080 homeTitle) until a day is picked, so Home is three clean
       panels. Short quotes only (12 words or fewer), one per visit, no rotating. The old band below stays in the code, switched off. */
    var PQS = PQ.filter(function (q) {
      return q.q.split(/\s+/).length <= 12;
    });
    /* Dec 19 (Zale 21:30): the press band comes back between Summer camp and Tickets, carrying several recent quotes from outlets that
       read as credibility, Paste first; not the "greenest festival" line. Copy Review can set the exact list as homePress.band (indexes);
       until then: Paste 2023, Feist (Austin Chronicle), Uproxx, Andrew Savage of Parquet Courts (Zale 22:01: national media or known musicians). With the band back, the ticket photo carries no
       quote (one restrained idea, not two quote spots in a row). */
    /* Dec 19 22:01 (Zale): national media and known musicians only, in this order */
    var BQO = [/^paste$/i, /^feist\b/i, /^uproxx$/i, /^andrew savage\b/i],
      BQ = [];
    if (HP && HP.quotes) {
      if (HP.band && HP.band.length)
        BQ = HP.band
          .map(function (k) {
            return HP.quotes[k];
          })
          .filter(Boolean);
      else
        BQ = HP.quotes
          .filter(function (q) {
            return q && q.q && BQO.some(function (re) {
              return re.test(q.o || '');
            });
          })
          .sort(function (a, b) {
            var ia = BQO.findIndex(function (re) {
                return re.test(a.o || '');
              }),
              ib = BQO.findIndex(function (re) {
                return re.test(b.o || '');
              });
            return ia - ib;
          });
      BQ = BQ.map(function (q) {
        return { q: q.q, o: q.o, y: q.y || '' };
      });
      /* Dec 25 (Zale): The New York Times joins the band, second after Paste. The words are checked against the article (Press QTE-000024,
         "Fill Your Summer Calendar With These 9 Music Festivals", May 24 2026). Goes away by itself once homePress carries a Times quote. */
      if (
        BQ.length &&
        !BQ.some(function (q) {
          return /new york times/i.test(q.o || '');
        })
      )
        BQ.splice(1, 0, { q: 'Concert stages that are woven into the surrounding landscape.', o: 'The New York Times', y: '2026' });
    }
    if (BQ.length) PQ = BQ;
    else if (!window.__pkHomeQuote && PQS.length) window.__pkHomeQuote = PQS[Math.floor(Math.random() * PQS.length)];
    var hPress = BQ.length
      ? '<section class="h2-s h2-s7" aria-labelledby="h2-h7"><h2 class="h2-vh" id="h2-h7">What the press says</h2><div class="h2-pq" data-h2="pq">' +
        PQ.map(function (q, i) {
          return (
            '<figure class="h2-pqi' +
            (i ? '' : ' is-on') +
            '"' +
            (i ? ' aria-hidden="true"' : '') +
            '><blockquote>“' +
            esc(q.q) +
            '”</blockquote><figcaption>' +
            esc(q.o) +
            (q.y ? ', ' + esc(q.y) : '') +
            '</figcaption></figure>'
          );
        }).join('') +
        '</div><div class="h2-pqd" role="group" aria-label="Press quotes">' +
        PQ.map(function (q, i) {
          return (
            '<button type="button" class="h2-pqb' +
            (i ? '' : ' on') +
            '" data-h2="pqgo" data-i="' +
            i +
            '" aria-label="Quote ' +
            (i + 1) +
            ': ' +
            esc(q.o) +
            '"><i></i></button>'
          );
        }).join('') +
        '</div></section>'
      : '';
    /* 5 COME (Zale Nov 19 00:17): one full photo section, everything on the photo, phone too. What people want now: the 2027 lineup and tickets.
       The price card left Home (it lives on Tickets and the 2027 page); Plan your trip and the photo tour stay as two quiet links. */
    /* 3 COME (Zale Nov 28, Home + Tickets merge): the closing photo block is gone. Step 3 is Tickets' first step (the day picker), drawn by pk-tk2 into #tk2
       (a Home-hosted mount; CSS shows only #tk-entry). Every Get tickets on Home scrolls here; Next hands off to the Tickets page with the days filled in. */
    h +=
      '<div class="h2-bt h2-bt-s3 h2-bt-s6"><p class="h2-btn" aria-hidden="true">3</p><h2 class="h2-bth" id="h2-h4">Come this August</h2></div>' +
      '<section class="h2-s h2-s6" aria-labelledby="h2-h4"><p class="h2-btl h2-s6l">' +
      DATES.replace(/, \d{4}$/, '') +
      ' \u00b7 Happy Valley, Oregon</p>' +
      '<div class="tk2 tk2-home" data-pk-own="1" data-tk2-lazy="1"></div>' /* becomes #tk2 when step 3 comes near (mountTk), so the ticket code only runs for visitors who get there */ +
      '</section>'; /* Dec 14 Home rethink: the page ends on tickets; the lineup, Plan your trip and Build with us links live in the menu */
    /* 2 CONCEPT (Round 3 E1/E2, Zale approved the blend Nov 11): one Discovery at a time, the fact first. The photo and the gold pill play
       the video; the words open the archive at that artist; Another discovery walks the ranking; See all opens the archive. */
    /* 2 CONCEPT (Zale Nov 12 ~08:20): a carousel again, as build 5174, in today's ranking (magnitude_dec). Card: the photo full-bleed with the
       transparent play ring centered when there is a clip (no gold pill); kind left and first year right; name; the fact; the clip and
       "Pickathon YYYY" in the caption. Photo plays, words open the archive at that artist. See all Discoveries under it. Filled by drawBand(). */
    var hBand =
      '<div class="h2-bt h2-bt-s5"><p class="h2-btk">Why Pickathon?</p><p class="h2-btn" aria-hidden="true">1</p><h2 class="h2-bth" id="h2-h5">See bands before they\u2019re big</h2></div><section class="h2-s h2-s5" aria-labelledby="h2-h5">' +
      '<div class="h2-s5head"><div><p class="h2-btl">Few people knew these bands before Pickathon.</p></div>' +
      '<div class="h2-cc-nav"><button type="button" class="h2-pill h2-s5top h2-anb" data-h2="alldisc">The 2027 lineup</button><button type="button" class="h2-pill h2-s5top h2-anb" data-h2="watchdisc">Watch discoveries</button><button type="button" class="h2-ib" data-h2="cprev" aria-label="Previous discoveries">' +
      CHEV +
      '</button><button type="button" class="h2-ib" data-h2="cnext" aria-label="More discoveries">' +
      CHEV +
      '</button></div></div>' +
      '<div class="h2-ccw"><div class="h2-cc-r" data-h2="cards" role="list" aria-label="Discoveries, ranked by how big they are today"></div>' +
      '<button type="button" class="h2-arw h2-arl" data-h2="cprev" aria-label="Previous discovery">' +
      CHEV +
      '</button><button type="button" class="h2-arw h2-arr" data-h2="cnext" aria-label="Next discovery">' +
      CHEV +
      '</button></div>' +
      /* Dec 14 (Zale): two ways on under the row, who's next and who we caught early; the cards already play in Watch's Discoveries,
         so the small "Every past lineup" link is gone (Watch and the Lineup year picker cover the past) */
      '<div class="pk-cl-btns h2-two"><button type="button" class="pk-bkb pri pk-cl-ex" data-h2="alldisc">2027 lineup</button>' +
      '<button type="button" class="pk-bkb sec" data-h2="watchdisc">Watch discoveries</button></div></section>';
    return (
      hP + hBand + hPlace + hPress + h
    ); /* Zale, Nov 12 night: the poster is the proof and follows the stories; neighborhoods lead into the ticket line. Current architecture, not a hard rule (see home_poster_frame_nov12.md) */
  }
  /* the hero's sale line and its one button (5174 wording). Before the round: "Holiday Sale opens Nov 19, 10 am PT" + Alert me when it opens (the
     remind sheet; quiet gold primary). On sale: "Tickets are running out" + Get tickets (solid strong gold). Passes bought: Your passes. */
  function heroCTA(t) {
    if (!t) return '';
    var line = '',
      btn = t.cta,
      sale = t.w === 'sale';
    if (t.w === 'pre') {
      var n = (T && T.next) || {};
      line =
        n.name +
        ' opens ' +
        (n.isToday ? 'today' + (n.time ? ', ' + n.time : '') : window.innerWidth >= 1200 ? n.whenL : n.whenC);
      btn = 'Remind me';
    } else if (sale) {
      /* Dec 20 (Zale): no standing "Tickets are running out" on the hero; the hero's message is written per static build */
      /* Dec 23 (Zale 14:26): this build's message is one outside voice, so a first-time visitor sees it before scrolling. Paste's own
         headline, Aug 2023 (press-18, opened and checked); the buy-now line lives on Tickets step one */
      line = '\u201cThe Best Indie Festival in the Country\u201d \u00b7 Paste';
    } else line = t.side[0] || '';
    return (
      (line ? '<p class="h2-oh-sea pk-krtk' + (sale ? ' h2-oh-pq' : '') + '">' + esc(line) + '</p>' : '') +
      '<button type="button" class="h2-oh-btn' +
      (sale ? ' is-sale' : '') +
      '" data-h2tix="1">' +
      esc(btn) +
      '</button>'
    );
  }
  /* speed (Dec 9): a media query answers "desktop?" without forcing the browser to lay out the page; reading innerWidth here, right
     after the renderer changed the page, cost a full layout (~0.25 s on a slow phone) on every render */
  var DESKQ = null;
  try {
    DESKQ = window.matchMedia('(min-width: 1200px)');
  } catch (e) {}
  function ctaKey(t) {
    return t
      ? [t.w, t.cta, t.from, t.side.join('|'), DESKQ ? DESKQ.matches : window.innerWidth >= 1200].join('#')
      : '-';
  }
  function drawCTA() {
    if (!root) return;
    var t = null;
    try {
      t = tix();
    } catch (e) {}
    var k = ctaKey(t);
    if (root._cta === k) return;
    root._cta = k;
    var c1 = $('[data-h2="cta1"]', root),
      c4 = $('[data-h2="cta4"]', root),
      c6 = $('[data-h2="cta6"]', root);
    if (c1) c1.innerHTML = heroCTA(t);
    if (c4) c4.innerHTML = ctaHTML(t, true);
    var tl = $('[data-h2="tixln"]', root);
    if (tl)
      tl.textContent = !t
        ? 'On sale soon.'
        : t.w === 'has'
          ? 'You have your passes. Add parking, camping or a friend.'
          : t.w === 'sale'
            ? String(t.side[0] || '').replace(/ prices$/, '') + ' is on.'
            : (t.side[0] || 'Tickets open soon') +
              (t.side[1] ? ', ' + t.side[1] : '') +
              '.';
    if (c6) c6.innerHTML = ctaHTML(t, false);
    $$('[data-h2="from"]', root).forEach(function (e) {
      e.textContent = t ? t.from : '';
    });
  }
  /* the neighborhood photo sets: the photo director's preview set for each place (lead first) */
  var HH = {
    prev: {
      cherryhill: [
        { i: 'i/p615.jpg', p: '45% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/r35-cherryhill-2.jpg', p: '50% 50%', by: 'Brooke Hoyer', y: '2025' },
        { i: 'i/r35-cherryhill-1.jpg', p: '55% 50%', by: 'Mark Stein', y: '2023' },
        { i: 'i/pk-cherryhill-s5.jpg', p: '91% 50%', by: '', y: '' },
        { i: 'i/pk-cherryhill-n5.jpg', p: '4% 50%', by: 'Norman Eder', y: '' },
      ],
      courtyard: [
        { i: 'i/r35-courtyard-2.jpg', p: '60% 50%', by: 'Brooke Hoyer', y: '2026' },
        { i: 'i/r35-courtyard-1.jpg', p: '50% 50%', by: 'Mark Stein', y: '2025' },
        { i: 'i/pk-courtyard-20.jpg', p: '91% 50%', by: 'Graeme Harrison', y: '2025' },
        { i: 'i/p558.jpg', p: '49% 50%', by: 'Dylan VanWeelden', y: '2026' },
        { i: 'i/p540.jpg', p: '53% 50%', by: 'Andy Meeks', y: '2026' },
      ],
      coyote: [
        { i: 'i/pk-coyote-04.jpg', p: '60% 50%', by: '', y: '' },
        { i: 'i/r35-coyote-2.jpg', p: '30% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/r35-coyote-4.jpg', p: '85% 50%', by: 'Andy Meeks', y: '2025' },
        { i: 'i/p442.jpg', p: '33% 50%', by: 'Todd Stern', y: '2026' },
        { i: 'i/r35-coyote-1.jpg', p: '60% 50%', by: 'Andy Meeks', y: '2026' },
      ],
      curation: [
        { i: 'i/p757.jpg', p: '12% 50%', by: '', y: '' },
        { i: 'i/r35-curation-1.jpg', p: '33% 50%', by: 'Tim LaBarge', y: '2017' },
        { i: 'i/p583.jpg', p: '28% 50%', by: '', y: '2022' },
        { i: 'i/r3b-hood-curation-1.jpg', p: '20% 50%', by: 'Rob Kerr', y: '' },
        { i: 'i/p487.jpg', p: '19% 50%', by: 'Heather Binns', y: '2026' },
      ],
      farmhouse: [
        { i: 'i/pk-farmhouse-20.jpg', p: '43% 50%', by: 'Norm Eder', y: '2026' },
        { i: 'i/pk-farmhouse-24.jpg', p: '60% 50%', by: 'Andy Meeks', y: '' },
        { i: 'i/pk-farmhouse-22.jpg', p: '10% 50%', by: 'Norm Eder', y: '2026' },
        { i: 'i/pk-farmhouse-07.jpg', p: '50% 50%', by: 'Rob Kerr', y: '' },
        { i: 'i/pk-farmhouse-25.jpg', p: '33% 50%', by: 'Norm Eder', y: '' },
      ],
      galaxy: [
        { i: 'i/pk-gx-94.jpg', p: '50% 50%', by: '', y: '2026' },
        { i: 'i/pk-galaxy-09.jpg', p: '72% 50%', by: 'Norm Eder', y: '' },
        { i: 'i/pk-galaxy-gel1.jpg', p: '11% 50%', by: 'Dylan VanWeelden', y: '2023' },
        { i: 'i/pk-go-53.jpg', p: '34% 50%', by: 'Dylan VanWeelden', y: '' },
        { i: 'i/pk-galaxy-m2.jpg', p: '0% 50%', by: 'Melissa Dismuke', y: '2022' },
      ],
      grove: [
        { i: 'i/r35-grove-1.jpg', p: '30% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/p715.jpg', p: '55% 50%', by: 'Graeme Harrison', y: '2026' },
        { i: 'i/r35-grove-2.jpg', p: '50% 50%', by: 'Andy Meeks', y: '2025' },
        { i: 'i/r3-home-grove.jpg', p: '51% 50%', by: '', y: '' },
        { i: 'i/p9007.jpg', p: '50% 50%', by: '', y: '' },
      ],
      lucky: [
        { i: 'i/pk-lucky-08.jpg', p: '34% 50%', by: 'Jaime Delacruz', y: '' },
        { i: 'i/pk-pb-lucky-2025-1.jpg', p: '50% 50%', by: 'Andy Meeks', y: '2025' },
        { i: 'i/r3-home-lucky.jpg', p: '87% 50%', by: '', y: '' },
        { i: 'i/p9644.jpg', p: '45% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/pk-lucky-04.jpg', p: '85% 50%', by: 'Todd Stern', y: '' },
      ],
      lushcamp: [
        { i: 'i/pk-lushcamp-r4.jpg', p: '62% 50%', by: 'Bill Purcell', y: '2022' } /* PHO-0013531, Zale 4 (photo_catalog-239) */,
        { i: 'i/r3-home-lushcamp.jpg', p: '64% 50%', by: '', y: '' },
        { i: 'i/r3b-hood-lushcamp-1.jpg', p: '43% 50%', by: 'Norm Eder', y: '' },
        { i: 'i/pk-lushcamp-04.jpg', p: '50% 50%', by: 'Mark Stein', y: '' },
        { i: 'i/r3b-hood-lushcamp-2.jpg', p: '32% 50%', by: 'Brooke Hoyer', y: '' },
        { i: 'i/pk-lushcamp-01.jpg', p: '50% 50%', by: 'Norm Eder', y: '' },
      ],
      market: [
        { i: 'i/p656.jpg', p: '50% 50%', by: '', y: '' },
        { i: 'i/r35-market-1.jpg', p: '82% 50%', by: 'Erin Riddle', y: '2024' },
        { i: 'i/pk-market-01.jpg', p: '50% 50%', by: 'Andy Meeks', y: '' },
        { i: 'i/pk-market-09.jpg', p: '44% 50%', by: '', y: '' },
        { i: 'i/p584.jpg', p: '20% 50%', by: 'Andy Meeks', y: '2026' },
      ],
      orchard: [
        { i: 'i/p523.jpg', p: '35% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/r3b-hood-orchard-1.jpg', p: '50% 50%', by: 'Mark Stein', y: '' },
        { i: 'i/r3b-hood-orchard-2.jpg', p: '80% 50%', by: 'Erin Riddle', y: '' },
        { i: 'i/p781.jpg', p: '62% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/pk-orchard-21.jpg', p: '2% 50%', by: 'Todd Stern', y: '2022' },
      ],
      paddock: [
        { i: 'i/pk-paddock-01.jpg', p: '85% 50%', by: 'Justin Kent', y: '' },
        { i: 'i/pk-pb-paddock-2025-1.jpg', p: '51% 50%', by: 'Dylan VanWeelden', y: '2025' },
        { i: 'i/pk-paddock-c11.jpg', p: '58% 50%', by: 'Ken Pappanduros', y: '2026' },
        { i: 'i/r3-home-paddock.jpg', p: '55% 50%', by: '', y: '' },
        { i: 'i/r35-paddock-1.jpg', p: '26% 50%', by: 'Andy Meeks', y: '2026' },
      ],
      quailtrail: [
        { i: 'i/pk-quailtrail-01.jpg', p: '50% 50%', by: 'Brud Giles', y: '' },
        { i: 'i/pk-quailtrail-02.jpg', p: '50% 50%', by: '', y: '' },
        { i: 'i/p694.jpg', p: '50% 50%', by: 'Mark Stein', y: '2023' },
        { i: 'i/pk-quailtrail-03.jpg', p: '50% 50%', by: 'Joe Duquette', y: '' },
        { i: 'i/pk-quailtrail-06.jpg', p: '50% 50%', by: 'Mark Stein', y: '' },
      ],
      refuge: [
        { i: 'i/r35-refuge-1.jpg', p: '50% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/p665.jpg', p: '12% 50%', by: 'Jaime Delacruz', y: '2026' },
        { i: 'i/r35-refuge-2.jpg', p: '50% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/pk-refuge-15.jpg', p: '97% 50%', by: 'Brooke Hoyer', y: '' },
        { i: 'i/r35-refuge-3.jpg', p: '44% 50%', by: 'Andy Meeks', y: '2026' },
      ],
      southcamp: [
        { i: 'i/pk-southcamp-r4.jpg', p: '45% 50%', by: 'Mark Stein', y: '2023' } /* PHO-0020680, Zale 4 (photo_catalog-249) */,
        { i: 'i/r3b-hood-southcamp-2.jpg', p: '56% 50%', by: 'Rob Kerr', y: '' },
        { i: 'i/r3b-hood-southcamp-1.jpg', p: '66% 50%', by: 'Brooke Hoyer', y: '' },
      ],
      welcomelot: [
        { i: 'i/p708.jpg', p: '12% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/r3-hood-welcomelot.jpg', p: '82% 50%', by: '', y: '' },
        { i: 'i/p494.jpg', p: '60% 50%', by: 'Rob Kerr', y: '2024' },
        { i: 'i/pk-welcomelot-05.jpg', p: '40% 50%', by: 'Rob Kerr', y: '' },
      ],
      wildcamp: [
        { i: 'i/pk-wildcamp-r4.jpg', p: '62% 50%', by: 'Mark Stein', y: '2023' } /* PHO-0020580, Zale 4 (photo_catalog-239) */,
        { i: 'i/pk-wildcamp-09.jpg', p: '64% 50%', by: 'Norm Eder', y: '' },
        { i: 'i/r3-hood-wildcamp.jpg', p: '50% 50%', by: '', y: '' },
        { i: 'i/p446.jpg', p: '65% 50%', by: '', y: '2025' },
        { i: 'i/r3b-hood-wildcamp-1.jpg', p: '9% 50%', by: 'Miri Stebivka', y: '' },
        { i: 'i/pk-wildcamp-08.jpg', p: '50% 50%', by: 'Mark Stein', y: '' },
      ],
      willowcamp: [
        { i: 'i/r3b-hood-willowcamp-1.jpg', p: '73% 50%', by: 'Liz Devine', y: '' },
        { i: 'i/68.jpg', p: '64% 50%', by: 'Bill Purcell', y: '' },
      ],
      windmill: [
        { i: 'i/pk-windmill-h1.jpg', p: '40% 50%', by: '', y: '' },
        { i: 'i/r35-windmill-1.jpg', p: '50% 50%', by: 'Mark Stein', y: '2023' },
        { i: 'i/r35-windmill-2.jpg', p: '47% 50%', by: 'Andy Meeks', y: '2026' },
        { i: 'i/pk-windmill-n5.jpg', p: '66% 50%', by: 'Norm Eder', y: '2023' },
        { i: 'i/r35-windmill-3.jpg', p: '53% 50%', by: 'Andy Meeks', y: '2026' },
      ],
      woods: [
        { i: 'i/r3-home-woods.jpg', p: '38% 50%', by: '', y: '' },
        { i: 'i/p467.jpg', p: '72% 50%', by: '', y: '' },
        { i: 'i/r35-woods-1.jpg', p: '50% 50%', by: 'Andy Meeks', y: '2025' },
        { i: 'i/pk-pb-woods-2024-3.jpg', p: '38% 50%', by: 'Norm Eder', y: '2024' },
        { i: 'i/p500.jpg', p: '45% 50%', by: 'Rob Kerr', y: '2026' },
      ],
    },
  };
  /* which neighborhood is under a tap on the Home map: an icon first, then the area (its outline), then the nearest icon within reach */
  /* the photo: the photo director's preview set for the place (lead first), cycling every 4 s while the section is on screen; still with reduced motion */
  function hoodSet(k) {
    var L = (HH && HH.prev && HH.prev[k]) || [];
    if (!L.length) {
      var im = hoodImg(D, k),
        o = D.hoods[k] || {};
      if (im) L = [{ i: im, p: im === o.i && o.p ? o.p[0] + '% ' + o.p[1] + '%' : '' }];
    }
    return L;
  }
  var ROT = [],
    ROT0 = [],
    ALLH = [];
  /* the neighborhood cards (simpler Home): same card anatomy as Who's up next, same centered loop (two clones at each end) */
  function drawHoods() {
    try {
      xcDraw();
    } catch (e) {
      if (window.console) console.error(e);
    }
    xpWordsIn();
    var box = root && $('[data-h2="hcards"]', root),
      PH = !!(window.matchMedia && matchMedia('(max-width:999px)').matches);
    if (!box || !ROT.length || box._k === XPF + ROT.join() + PH) return;
    box._k = XPF + ROT.join() + PH;
    box._ph = PH;
    var A = ROT.filter(function (k) {
        return k === 'trails' ? XPF === 'Wellness' : hoodSet(k).length;
      }),
      K = A.length < (PH ? 2 : 3) ? 0 : Math.min(2, A.length),
      seq = [],
      q; /* Zale Nov 22 15:48: tablets loop both ways like desktop (two clones at each end); phones keep the plain swipe row */
    if (XPF === 'Music') {
      var CSo = clipSets();
      A = A.filter(function (k) {
        return CSo[k];
      }).concat(
        A.filter(function (k) {
          return !CSo[k];
        })
      );
    } /* Zale Nov 23: places with no clip of their own go last */
    for (q = A.length - K; q < A.length; q++) seq.push([q, 1]);
    A.forEach(function (x, j) {
      seq.push([j, 0]);
    });
    for (q = 0; q < K; q++) seq.push([q, 1]);
    box.innerHTML = seq
      .map(function (e) {
        var k = A[e[0]],
          H = D.hoods[k],
          L = xpSet(k),
          x = L[0],
          cl = e[1],
          ti = cl ? ' tabindex="-1"' : '';
        if (!x) x = { i: '', p: '' };
        var kick =
          KIND[H.k] ||
          (XPF
            ? XPLAB(XPF)
            : ''); /* Zale Nov 23 16:40: the eyebrow says only the kind of place; the panel and the lit button already name the experience */ /* Zale Nov 23 13:50: the card says the word neighborhood: 'MUSIC · STAGE NEIGHBORHOOD', same words as Places */ /* copy_review-43: the eyebrow no longer repeats the place name that the title already shows */
        return (
          '<article class="h2-cc h2-hc' +
          (cl ? ' h2-cc-cl' : '') +
          '" data-h="' +
          k +
          '"' +
          (cl ? ' aria-hidden="true"' : ' role="listitem"') +
          '><button type="button"' +
          ti +
          ' class="h2-cc-ph" data-h2="hcard" data-h="' +
          k +
          '" aria-label="' +
          esc(H.n + ', ' + KIND[H.k] + (H.t ? ', ' + H.t : '') + '. Open its page') +
          '">' +
          '<img class="h2-hci is-on" src="' +
          esc(x.i) +
          '" alt=""' +
          (x.c ? ' data-cx="' + x.c + '"' : '') +
          ' style="object-position:' +
          esc(x.p || '50% 50%') +
          '" loading="' +
          (e[0] < 3 ? 'eager' : 'lazy') +
          '" decoding="async"><img class="h2-hci" alt="" decoding="async">' +
          '<span class="h2-cc-t h2-hct"><span class="h2-cc-k"><span>' +
          esc(kick) +
          '</span></span><span class="h2-hct-nm"><img class="h2-hct-em" src="' +
          esc(H.icw || 'ic2/' + k + '.png') +
          '" alt="" width="52" height="52" decoding="async"><span class="h2-d h2-cc-n pkp-head">' +
          esc(H.n) +
          '</span><span class="h2-hct-nx" aria-hidden="true">Explore ' +
          CHEV +
          '</span></span>' +
          (XPB[XPF] && XPB[XPF][k]
            ? '<span class="h2-hct-g h2-hct-b">' + esc(XPB[XPF][k]) + '</span>'
            : H.t
              ? '<span class="h2-hct-g">' + esc(H.t) + '</span>'
              : '') +
          (XPB[XPF] && XPB[XPF][k]
            ? ''
            : (function () {
                var pg = '';
                try {
                  pg = window.__pkNbpg ? window.__pkNbpg(k) : '';
                } catch (e) {}
                return pg ? '<span class="h2-hct-pr">' + esc(pg) + '</span>' : '';
              })()) +
          '</span>' +
          '<span class="h2-hct-go" aria-hidden="true"><span class="h2-hct-gl">Explore </span><span class="h2-hct-gn">' +
          esc((/^the /i.test(H.n) ? H.n : 'the ' + H.n) + ' neighborhood') +
          ' </span><span class="h2-hct-gs">' +
          esc(H.n) +
          ' </span>' +
          CHEV +
          '</span></button>' +
          clipHtml(XPF === 'Music' && clipSets()[k] ? x : null, k) +
          (PH
            ? '<button type="button" class="h2-hall" data-h2="allhoods">' +
              esc(
                /^\d+ neighborhoods$/.test(xpCount(A))
                  ? 'See all ' + xpCount(A).replace(' neighborhoods', '') + ' ' + XPLAB(XPF) + ' neighborhoods'
                  : 'Find ' + XPLAB(XPF) + ' in ' + xpCount(A)
              ) +
              ' ' +
              CHEV +
              '</button>'
            : '') +
          '</article>'
        );
      })
      .join('');
    guard(box);
    $$('.h2-hci.is-on[data-cx]', box).forEach(function (im) {
      if (im.complete) clipFit(im);
      else
        im.addEventListener('load', function () {
          clipFit(im);
        });
    });
    box._K = K;
    box._N = A.length + (PH && !K ? 1 : 0);
    box.classList.toggle('h2-one', A.length < 2);
    box._A = A;
    xpPanel(A, PH);
    xpStrip(box);
    xpRowOn();
    xovWire();
    xfxInit();
    arInit();
    dragInit();
    var last = '',
      back = false;
    try {
      last = localStorage.getItem('pk-h0') || '';
      var rt = sessionStorage.getItem('pk-hcret');
      if (rt) {
        sessionStorage.removeItem('pk-hcret');
        last = rt;
        back = true;
      }
    } catch (e) {}
    var i0 = A.indexOf(last);
    if (!back || i0 < 0) i0 = (i0 + 1) % A.length;
    if (XPS) {
      i0 = 0;
      XPS = 0;
    }
    if (back || window.__pkXovOff) {
      var ov0 = root && $('[data-h2="xov"]', root);
      if (ov0) {
        ov0.hidden = true;
        ov0.classList.add('gone');
        if (ov0.parentNode) ov0.parentNode.classList.add('xin');
      }
    }
    if (!PH)
      try {
        localStorage.setItem('pk-h0', A[i0]);
      } catch (e) {} /* a new neighborhood each visit; Back returns to the one they left */
    var go = function () {
      if (!box.clientWidth) return;
      try {
        xovFit();
      } catch (e) {}
      jumpTo(box, PH && !K ? (back && i0 >= 0 ? i0 + 1 : 0) : K + (back && i0 >= 0 ? i0 : 0));
      hcLabel();
    };
    if (window.requestAnimationFrame)
      requestAnimationFrame(function () {
        requestAnimationFrame(go);
      });
    else setTimeout(go, 30);
    if (!box._lp) {
      box._lp = 1;
      var tmo = 0;
      box.addEventListener(
        'scroll',
        function () {
          clearTimeout(tmo);
          tmo = setTimeout(function () {
            loopFix(box);
            hcLabel();
            var m = ccMid(box),
              c = box.children[m.i];
            if (c && !/^__/.test(c.getAttribute('data-h'))) {
              try {
                localStorage.setItem('pk-h0', c.getAttribute('data-h'));
              } catch (e) {}
            }
          }, 140);
        },
        { passive: true }
      );
    }
  }

  /* press quotes: one at a time, a slow crossfade every 7 s while on screen; a dot jumps to a quote and pauses the turn for one cycle */
  function pqShow(i, user) {
    var w = root && $('[data-h2="pq"]', root);
    if (!w) return;
    var F = w.children,
      n = F.length;
    if (!n) return;
    i = ((i % n) + n) % n;
    for (var k = 0; k < n; k++) {
      F[k].classList.toggle('is-on', k === i);
      if (k === i) F[k].removeAttribute('aria-hidden');
      else F[k].setAttribute('aria-hidden', 'true');
    }
    $$('.h2-pqb', root).forEach(function (b, k) {
      b.classList.toggle('on', k === i);
    });
    w._i = i;
    if (user) w._hold = Date.now();
  }
  /* Zale Nov 28: every quote stays up long enough to read (length-based), then a slow overlapping crossfade; one steady timer chain, never restarted by scrolling */
  function pqDelay(w) {
    var f = w && w.children[w._i || 0],
      t = f ? f.textContent || '' : '';
    return Math.min(13000, Math.max(6500, 3500 + t.length * 65));
  }
  function pqTick() {
    var w = root && $('[data-h2="pq"]', root);
    if (!w) return;
    var wait = 0;
    if (document.hidden) wait = 1000;
    else if (w._hold && Date.now() - w._hold < 12000) wait = 1000;
    else {
      var r = w.getBoundingClientRect(),
        vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) wait = 1000;
    }
    if (!wait) pqShow((w._i || 0) + 1);
    clearTimeout(root._pqT);
    root._pqT = setTimeout(pqTick, wait || pqDelay(w));
  }
  function hcTick() {
    var box = root && $('[data-h2="hcards"]', root);
    if (!box || reduced() || document.hidden) return;
    var mc0 = box.querySelector('.is-mid');
    if (mc0 && mc0.matches(':hover')) return;
    var r = box.getBoundingClientRect(),
      vh = window.innerHeight;
    if (r.bottom < vh * 0.3 || r.top > vh * 0.7) return;
    /* Zale Nov 22: desktop shows one place at a time, so the photo steps to the next place (soft fade, every 8 s) */
    var mk0 = box.children[ccMid(box).i],
      mkk = mk0 && mk0.getAttribute('data-h');
    if (window.matchMedia && matchMedia('(min-width:1000px)').matches && !(XPF === 'Music' && mkk && clipSets()[mkk])) {
      /* Zale Nov 23 15:21: on desktop a Music place with clips stays put and swaps the artist in place; the arrows move between places */ box._t =
        (box._t || 0) + 1;
      if (box._t % 2) return;
      var n = box.children.length;
      if (n < 2) return;
      var i0 = ccMid(box).i;
      if (i0 + 1 < n) {
        slideTo(box, i0 + 1);
        return;
      }
      box.classList.add('h2-xfo');
      setTimeout(function () {
        jumpTo(box, 0);
        box.classList.remove('h2-xfo');
      }, 380);
      return;
    }
    var c = box.children[ccMid(box).i];
    if (!c) return;
    var k = c.getAttribute('data-h');
    if (k === '__intro') return;
    var L = k === '__hero' ? XCOV : xpSet(k);
    if (L.length < 2) return;
    var I = c.querySelectorAll('.h2-hci'),
      on = I[0].classList.contains('is-on') ? 0 : 1,
      nx = I[1 - on];
    c._n = ((c._n || 0) + 1) % L.length;
    var x = L[c._n];
    nx.onload = function () {
      nx.onload = null;
      nx.style.objectPosition = x.p || '50% 50%';
      if (x.c) {
        nx.setAttribute('data-cx', x.c);
        clipFit(nx);
      } else nx.removeAttribute('data-cx');
      I[on].classList.remove('is-on');
      nx.classList.add('is-on');
      clipSync(c, x);
    };
    nx.src = x.i;
  }
  function hcLabel() {
    var box = root && $('[data-h2="hcards"]', root),
      b = root && $('.h2-two [data-h2="hgo2"]', root);
    if (!box || !b || !box.children.length) return;
    var c = box.children[ccMid(box).i],
      k = c && c.getAttribute('data-h'),
      H = k && D.hoods[k];
    if (H) {
      b.textContent = 'Explore ' + H.n;
      b.setAttribute('data-h', k);
    }
  }
  function hcStep(dir) {
    var r = root && $('[data-h2="hcards"]', root),
      c = r && $('.h2-cc', r);
    if (!r || !c) return;
    var step = c.offsetWidth + (parseFloat(getComputedStyle(r).columnGap) || 16);
    try {
      r.scrollBy({ left: dir * step, behavior: reduced() ? 'auto' : 'smooth' });
    } catch (e) {
      r.scrollLeft += dir * step;
    }
  }
  function homeSc(from) {
    var e = from || root || document.getElementById('pkh2');
    while (e && e !== document.body) {
      try {
        if (e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e;
      } catch (x) {}
      e = e.parentElement;
    }
    return document.scrollingElement || document.documentElement;
  } /* whatever element scrolls Home on this form factor */
  try {
    window.addEventListener('popstate', function () {
      window.__pkBackAt = Date.now();
    });
  } catch (e) {}
  /* the simpler Home: Another neighborhood steps through the stage and gathering neighborhoods; the name and the Explore button change with the photo, never ahead of it */
  /* keep the picked emblem in view in the swipe row (no page scroll, only the row) */
  /* ---------- 2. Before they were big: Discoveries only (archCT k = disc, one card per artist at that first year), ranked by pkRankCmp
     (magnitude_dec first). Cards need a photo and a fact line. The acts on the poster's opening year step aside, so the two band sections never show the same act. ---------- */
  var BL = null,
    BLd = null;
  function bandList() {
    if (BL && BLd === D && (BL._ep || !discW().length)) return BL;
    var pool = [];
    try {
      pool = window.__pkArchPool ? window.__pkArchPool() : [];
    } catch (e) {
      pool = [];
    }
    var PV = (D && D.preview) || {};
    /* Zale Nov 22: Home picks its own clips for this row so an Archive rebuild cannot change it (Video Catalog, Nov 21 ledger). Lake Street Dive: Zale Dec 7 07:00 then 07:05 chose the 2013 Woods song "What About Me" (VID-003374) so the video matches the card's Woods 2013 photo; no 2012 stage song exists; the card keeps first year 2012 and the caption says 2013. Courtney Barnett is a Discovery at her first year, 2014 (class table v165; the Archive files her as a Legend 2024 because of legend_flag), with her 2014 Galaxy Barn clip. */
    pool = pool.map(function (a) {
      return a && a.n === 'Lake Street Dive'
        ? Object.assign({}, a, {
            vu: 'https://www.youtube.com/watch?v=wJ84ISrZ8GM',
            vt: 'Watch from Pickathon 2013',
            yr: 2012,
          })
        : a;
    });
    if (
      !pool.some(function (a) {
        return a && a.n === 'Courtney Barnett' && a.ctk === 'disc';
      })
    ) {
      pool = pool.filter(function (a) {
        return !(a && a.n === 'Courtney Barnett');
      });
      pool.push({
        n: 'Courtney Barnett',
        cat: 'music',
        ctk: 'disc',
        dc: false,
        leg: false,
        kind: 'Discovery \u00b7 Indie',
        yr: 2014,
        m: 5.7,
        cf: 'high',
        ctl: '',
        line: 'Clubs in 2014. Then four ARIA Awards, a Grammy nomination and amphitheaters.',
        vu: 'https://www.youtube.com/watch?v=Dq7nrBvuuf8',
        vt: 'Watch from Pickathon 2014',
        img: 'i/up-courtneybarnett.jpg',
      });
    }
    /* Zale Nov 22: Shakey Graves is a Discovery at his first year, 2013 (class table v165, magnitude 5.4) but has no Discovery row in the live Archive yet. Pickathon's own 2013 Woods clip; photo is the 2018 stage photo (a same-year photo is not required on this row). Dr. Dog (2009, 5.0) waits for a real photo from Photo Catalog: the only frames on hand are video stills. */
    if (
      !pool.some(function (a) {
        return a && a.n === 'Shakey Graves' && a.ctk === 'disc';
      })
    ) {
      pool = pool.filter(function (a) {
        return !(a && a.n === 'Shakey Graves');
      });
      pool.push({
        n: 'Shakey Graves',
        cat: 'music',
        ctk: 'disc',
        dc: false,
        leg: false,
        kind: 'Discovery \u00b7 Folk',
        yr: 2013,
        m: 5.4,
        cf: 'high',
        ctl: '',
        line: 'Austin clubs in 2013, kicking a suitcase drum. Then the Hollywood Bowl.',
        vu: 'https://www.youtube.com/watch?v=5BOaL2Qns5M',
        vt: 'Watch from Pickathon 2013',
        img: 'i/pv-shakeygraves.jpg',
      });
    }
    /* Zale Nov 22 13:00: Dr. Dog (Discovery 2009, class table v165, magnitude 5.0) has no catalog photo at all (no 2009 catalog; none in 2010 or 2012), so the card uses a crop of Pickathon's own 2009 video (Zale OK: "a screenshot from the video"). Swap for a real photo when one exists. */
    if (
      !pool.some(function (a) {
        return a && a.n === 'Dr. Dog' && a.ctk === 'disc';
      })
    ) {
      pool = pool.filter(function (a) {
        return !(a && a.n === 'Dr. Dog');
      });
      pool.push({
        n: 'Dr. Dog',
        cat: 'music',
        ctk: 'disc',
        dc: false,
        leg: false,
        kind: 'Discovery \u00b7 Indie',
        yr: 2009,
        m: 5.0,
        cf: 'high',
        ctl: '',
        line: 'Clubs like Brooklyn Bowl in 2009. Then Red Rocks and Forest Hills Stadium.',
        vu: 'https://www.youtube.com/watch?v=0tWQtu3i_44',
        vt: 'Watch from Pickathon 2009',
        img: 'i/up-drdog.jpg',
      });
    }
    BL = pool
      .filter(function (a) {
        return a.cat === 'music' && a.ctk === 'disc' && !a.dc && !a.leg && a.line && a.vu;
      })
      .map(function (a) {
        var pv = PV[a.n],
          img = (pv && String(pv.y) === String(a.yr) && pv.i) || a.img || (pv && pv.i) || '';
        var v = vidOf(a.vu),
          r = vidRec(v),
          full = !!(r && r.f),
          watch = !!a.vu && !full && /^(Watch|Listen)/.test(a.vt || '');
        var up = UPT[a.n];
        return {
          n: a.n,
          cl: a.ctl || '',
          kind: a.kind || 'Discovery',
          y: String(a.yr || ''),
          line: shortLine(a.line),
          img: up ? 'i/' + up + '.jpg' : img,
          ss: up ? 'i/hl/' + up + '-720.webp 720w, i/hl/' + up + '-1080.webp 1080w' : '', /* Dec 25 (site_build-546): webp, about half the weight; the jpg stays as src */
          vu: watch ? a.vu : '',
          vt: watch ? a.vt : '',
          m: a.m,
          k: 'disc',
          c: a.cf,
        };
      })
      .filter(function (a) {
        return a.img;
      });
    BL.sort(
      window.pkRankCmp ||
        function () {
          return 0;
        }
    );
    var gz = BL.filter(function (a) {
      return a.n === 'Geese';
    })[0];
    /* Zale Dec 7 07:30: Thee Sacred Souls leave Home (Archive keeps their Edge session); Goth Babe 2022 comes in with "Encinitas" from the Woods stage (VID-001604). */ /* Zale Dec 7 01:19-01:25 (video_catalog-68): no full sets on Home, so The War on Drugs and Sturgill Simpson leave this row; Black Pumas 2018 and Mac DeMarco 2014 come in with Pickathon's own song videos (the same songs as their silent loops) */
    var OUTH = { 'The War on Drugs': 1, 'Sturgill Simpson': 1, 'Thee Sacred Souls': 1 },
      INH = {
        'Black Pumas': 'https://www.youtube.com/watch?v=1vmKQnhNkKo',
        'Mac DeMarco': 'https://www.youtube.com/watch?v=gDZMmExtbyA',
        'Goth Babe': 'https://www.youtube.com/watch?v=5TuoDz3fLPo',
      },
      inl = [];
    BL = BL.filter(function (a) {
      if (OUTH[a.n]) return false;
      if (INH[a.n]) {
        a.vu = INH[a.n];
        a.vt = 'Watch from Pickathon ' + (a.n === 'Mac DeMarco' ? 2016 : a.y);
        if (a.n === 'Mac DeMarco') a.vy = '2016';
        inl.push(a);
        return false;
      }
      return true;
    });
    BL = BL.slice(0, 15 - inl.length).concat(inl);
    /* Zale Dec 7 06:49: stage video over sessions on Home (Video Ledger): Tyler Childers "House Fire" Woods, The Marías "Superclean" Starlight, Big Thief "Real Love" Treeline, Mac DeMarco "Freaking Out the Neighborhood" Woods. No stage song exists for Thee Sacred Souls 2022, or Geese 2024 (only sessions or full sets), so those keep their session song. */
    var STG = {
      'Tyler Childers': 'https://www.youtube.com/watch?v=n0ZVgj7xXs0',
      'The Marías': 'https://www.youtube.com/watch?v=mNn-2v_QwqA',
      'Big Thief': 'https://www.youtube.com/watch?v=jTjc9Z0SzDU',
      'Kamasi Washington': 'https://www.youtube.com/watch?v=z4fsm1Q8ZzU',
    }; /* Zale Dec 7 07:10: song follows the card photo's set; Kamasi's photo is the 2015 Mountain View stage, so "Final Thought" (VID-002602) there, not the Galaxy Barn song. Thee Sacred Souls and Geese stay mismatched for now (their photo stages exist only as full sets). */
    BL.forEach(function (a) {
      if (STG[a.n]) {
        a.vu = STG[a.n];
        a.vt = 'Watch from Pickathon ' + a.y;
      }
    });
    BL.sort(
      window.pkRankCmp ||
        function () {
          return 0;
        }
    );
    if (gz && BL.indexOf(gz) < 0) BL.push(gz);
    if (gz) {
      gz.vu = 'https://www.youtube.com/watch?v=od1xwGypfYY&t=20s'; /* Dec 13: starts as Geese start playing, past the title card (video_catalog-120) */
      gz.vt = 'Watch from Pickathon 2024';
    }
    /* Dec 22 (Zale 00:08-00:14, site_build-382, design_studio-1054): each card plays the act's own Discoveries episode, the same video
       Watch's Discoveries series holds (Lineup & Watch's lx/discoveries_list.json: the act's first Pickathon year, or the nearest later
       year while still a Discovery). No Home-only picks: this replaces the stage swaps, the INH/STG lists and the Geese and Lake Street
       Dive overrides above whenever the act has an episode. The card's year is the episode's year. */
    var EP = {};
    discW().forEach(function (e) {
      if (!e.a) return;
      var o = EP[e.a];
      if (!o || +e.y < +o.y) EP[e.a] = e;
    });
    BL.forEach(function (a) {
      var e = EP[a.n];
      if (!e) return;
      a.vu = e.u;
      a.y = String(e.y);
      a.vy = '';
      a.vt = 'Watch from Pickathon ' + e.y;
      a.ep = e;
    });
    BL._ep = Object.keys(EP).length;
    BLd = D;
    return BL; /* Zale Dec 7 07:20: Home hits hardest and differs from the Archive: Geese play their full 2024 Woods set (VID-002033; 07:25 Zale picked it over the rougher Galaxy Barn film), which matches the card's Woods photo; Watch and the Archive pick something else for Geese. */ /* Zale Dec 2 20:09: Geese always in this row (rank stays the class table's; Home-only include, like Ty Segall and Dr. Dog) */ /* Zale Nov 23 14:37: 15 cards is plenty to scroll, then they go on to the 2027 lineup or the Archive; the rest are kept for the Music neighborhood cards (Home never repeats them there) */
  }
  /* Who's up next, Nov 13: tall card photos re-exported from the Dropbox originals (2:3, subject-cropped, 1080 and 720 wide; source list in
     Dropbox _claude_work/upnext_nov13/map.json). Acts not listed keep their old photo until a better frame is picked. */
  /* Dec 20 (Zale 20:59, design_studio-877): Before they were big photos redone from Photo Catalog draft6 (Zale-rated 4-5, 1400px web copies,
     2:3 crops at Photo Catalog's focus points): Gregory PHO-0000427, Mac PHO-0050149, Khruangbin PHO-0010703, Black Pumas PHO-0006952,
     Leon Bridges PHO-0001659 (Galaxy Barn close-up), Billy Strings PHO-0001686, Tyler Childers PHO-0010778, Kamasi PHO-0001610,
     The Marías PHO-0051013. Lake Street Dive keeps its photo (the draft6 pick shows the drums, not the band); Geese held for a stage shot.
     Dec 24 (Zale 18:53 and 19:20): a wide photo cut to this tall card is too zoomed in, so a tall card gets a tall photo. Khruangbin
     PHO-0012139 (Woods, the set its film is from) is the tall shot among his draft7 picks. The Marías keeps PHO-0051013: its other pick is
     the Mt Hood Stage and the card's film is "Superclean" at the Starlight (Zale 21:37: the photo has to match the set). The other acts
     wait for tall picks from Photo Catalog. */
  var UPT = {
    'Dr. Dog': 'up-drdog',
    'Ty Segall': 'up-tysegall',
    'Courtney Barnett': 'up-courtneybarnett',
    'Future Islands': 'up-futureislands',
    'Tyler Childers': 'up-tylerchilders',
    'Billy Strings': 'up-billystrings',
    Caamp: 'up-caamp',
    'Leon Bridges': 'up-leonbridges',
    'Gregory Alan Isakov': 'up-gregoryalanisakov',
    'Thee Sacred Souls': 'up-theesacredsouls',
    Khruangbin: 'up-khruangbin',
    'Big Thief': 'up-bigthief',
    'Black Pumas': 'up-blackpumas',
    Thundercat: 'up-thundercat',
    'Colter Wall': 'up-colterwall',
    'Charley Crockett': 'up-charleycrockett',
    'Patrick Watson': 'up-patrickwatson',
    'Faye Webster': 'up-fayewebster',
    Geese: 'up-geese',
    'Jalen Ngonda': 'up-jalenngonda',
    'Lucy Dacus': 'up-lucydacus',
    'Viagra Boys': 'up-viagraboys',
    'Goth Babe': 'up-gothbabe',
    'Sturgill Simpson': 'up-sturgillsimpson',
    'The Marías': 'up-themarias',
    Alvvays: 'up-alvvays',
    'Unknown Mortal Orchestra': 'up-unknownmortalorchestra',
    Typhoon: 'up-typhoon',
    'Kamasi Washington': 'up-kamasiwashington',
    'Lake Street Dive': 'up-lakestreetdive',
    'Mac DeMarco': 'up-macdemarco',
    'The War on Drugs': 'up-thewarondrugs',
  };
  /* Zale Nov 16: Home blurbs draw the line from Pickathon to today in few words, no song or album titles. Home only; the archive keeps its own text until Artist Classification edits it. Every fact is from the act's existing blurb. */
  var HB = {
    'Tyler Childers': 'Small rooms in 2019. Now multi-night runs at Bridgestone Arena.',
    Khruangbin: 'Two albums and a word-of-mouth following. Now two nights at Red Rocks.',
    'Sturgill Simpson': 'Small clubs on his own label. Then a 2017 Grammy for Best Country Album.',
    'Ty Segall': 'By 2019, a New York run that took in Brooklyn Steel.',
    'The War on Drugs': 'Small clubs, then a Grammy, Red Rocks and Madison Square Garden.',
    'Billy Strings': 'Half a duo with no label. Ten years later, three nights in an arena.',
    Caamp: 'An Ohio trio still playing clubs. Now sold-out Red Rocks and a hometown arena.',
    'Leon Bridges': 'Two years later he headlined the Greek Theatre and Red Rocks, then won a Grammy.',
    'The Marías': 'Since then, a Greek Theatre headline, Coachella and arena-size shows.',
    'Gregory Alan Isakov': 'Still on his own small label. Now he headlines Red Rocks and the Hollywood Bowl.',
    'Kamasi Washington': 'Within three years, main stages at Coachella and Glastonbury.',
    'Thee Sacred Souls': 'Small clubs, weeks before their first album. Now headlining the Greek Theatre in Berkeley.',
    'Big Thief': 'Headlining Brooklyn Steel by 2019, then Kings Theatre and the Greek.',
    'Courtney Barnett': 'Clubs in 2014. Then four ARIA Awards, a Grammy nomination and amphitheaters.',
    'Black Pumas': 'By 2021 they headlined ACL Live and Red Rocks.',
    'Colter Wall': 'Then a sold-out Ryman and a Red Rocks headline by 2022.',
    'Lake Street Dive': 'A viral street-corner video, then a Red Rocks headline by 2019.',
    Thundercat: 'Small clubs as a bassist, then a Grammy and a Brooklyn Steel headline.',
    'Charley Crockett': 'Within a few years, the Ryman and multiple nights at Red Rocks.',
    'Patrick Watson': "A Polaris Prize winner who had played three nights at Montreal's Metropolis.",
    Alvvays: 'Their next album won the Juno for Alternative Album.',
    Geese: 'That spring they opened arenas for Greta Van Fleet. By fall, Red Rocks and the Gorge.',
    'Jalen Ngonda': 'Self-released singles, no label and small UK rooms.',
    'Faye Webster': 'Already a rising indie name. Since then, amphitheaters, Coachella and Red Rocks.',
    'Lucy Dacus': 'With boygenius, three Grammys in 2024, then Madison Square Garden and the Hollywood Bowl.',
    'Viagra Boys': "One album and small clubs. By 2025, Stockholm's Avicii Arena.",
    'Mac DeMarco': 'His album was four months old. The Hollywood Bowl followed.',
    'Future Islands': 'A 2014 Letterman set led to big halls and festival main stages.',
    'Goth Babe': 'Then a debut album, amphitheater headlines and the Hollywood Bowl in 2025.',
    'Unknown Mortal Orchestra': 'Small clubs, then Coachella, FYF and two nights at Webster Hall.',
  };
  var NCARD = 31; /* the top 31 by today's rank (30 plus Dr. Dog, Zale Nov 22); See all opens the whole archive */
  var RING =
    '<span class="h2-ring" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg></span>';
  /* a song name from a raw video title: drop the act's name, "Pickathon YYYY", @pickathon tags and series names; nothing left = no song */
  function cleanSong(t, n) {
    var x = String(t || ''),
      q = String(n || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    x = x
      .replace(/\s*[@(\[]?\s*pickathon\b[^)\]]*[)\]]?/gi, ' ')
      .replace(/\b(On The Farm Sessions?|Live at|Full set|Live)\b/gi, ' ');
    if (q) x = x.replace(new RegExp(q, 'ig'), ' ');
    x = x
      .replace(/\s*[-–—|:,]\s*$/g, '')
      .replace(/^\s*[-–—|:,]\s*/g, '')
      .replace(/\s*[-–—|]\s*[-–—|]\s*/g, ' – ')
      .replace(/\s{2,}/g, ' ')
      .trim();
    x = x.replace(/^[-–—|:,\s"“”']+|[-–—|:,\s"“”']+$/g, '');
    x = x
      .replace(/[\u200b-\u200f\u2060\ufeff]/g, '')
      .replace(/^[^-–]*\(S\d+E\d+\)\s*[-–]\s*/i, '')
      .replace(/\s*[-–]\s*[^-–]*\b(Stage|Sessions?|Barn)\s*$/i, '')
      .replace(/\s*\([^)]*$/, '');
    x = x.replace(/^[-–—|:,\s"“”']+|[-–—|:,\s"“”']+$/g, '');
    return x.length >= 2 && !/^\d{4}$/.test(x) ? x : '';
  }
  function clipCap(a) {
    if (!a.vu) return '';
    var r = vidRec(vidOf(a.vu));
    var t = r && r.s ? cleanSong(r.s, a.n) : '';
    /* Zale, Nov 13: the song name only (the kicker already carries the year); "Listen" for audio; nothing otherwise */
    if (t) return '“' + t + '”';
    return /^Listen/.test(a.vt || '') ? 'Listen' : '';
  }
  var P8 = null;
  function pick8(L) {
    if (L.length <= 8) return L;
    var names = L.map(function (x) {
      return x.n;
    });
    if (!P8 || P8.some(function (n) {
      return names.indexOf(n) < 0;
    })) {
      var OPN = ['Black Pumas', 'Tyler Childers', 'Khruangbin', 'Billy Strings', 'Kamasi Washington', 'Leon Bridges', 'Mac DeMarco', 'Big Thief'],
        rest = names.slice(),
        take = function (n) {
          var j = rest.indexOf(n);
          if (j >= 0) {
            rest.splice(j, 1);
            P8.push(n);
          }
        },
        op = OPN.filter(function (n) {
          return names.indexOf(n) >= 0;
        });
      P8 = [];
      take('Geese');
      if (op.length) take(op[Math.floor(Math.random() * op.length)]);
      while (P8.length < 8 && rest.length) take(rest[Math.floor(Math.random() * rest.length)]);
    }
    return L.filter(function (x) {
      return P8.indexOf(x.n) >= 0;
    });
  }
  /* Dec 18 (design_studio-549): a tap plays the real Watch Discoveries channel, Lineup & Watch's list (lx/discoveries_list.json, also
     window.__pkDiscList where their page runs), fetched once the row draws so the tap is instant. */
  /* Dec 19 (design_studio-316, copy_review-207): Home's card lines are Copy Review's 60-character set (copy/disc_lines_60.json, from
     work/copy_review/gen/lines_disc_60_dec15_draft1.json), so they fit three lines on every card with no "…". Fetched at start; if the
     row is already drawn when they land, the lines are swapped in place. Acts not in the set keep their card line. */
  var S60 = {};
  try {
    fetch('copy/disc_lines_60.json')
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (j) {
        if (!j) return;
        S60 = j;
        var bx = root && $('.h2-s5', root);
        if (bx)
          $$('.h2-cc-bl[data-n]', bx).forEach(function (el) {
            var t = S60[el.getAttribute('data-n')];
            if (t && el.textContent !== t) el.textContent = t;
          });
      })
      .catch(function () {});
  } catch (e) {}
  var DLJ = null,
    DLP = null;
  function discW() {
    var W = window.__pkDiscList;
    try {
      if (typeof W === 'function') W = W();
    } catch (e) {
      W = null;
    }
    if (!W || !W.length) W = DLJ;
    return (W || []).filter(function (v) {
      return v && v.u;
    });
  }
  function discLoad() {
    if (!DLP)
      DLP = fetch('lx/discoveries_list.json')
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (j) {
          if (j && j.length) DLJ = j;
          if (BL && !BL._ep && DLJ) {
            BL = null; /* the row drew before the episode list: redraw it with the episodes' videos */
            var bx = root && $('.h2-s5 [data-h2="cards"]', root);
            if (bx) bx._k = null;
            try {
              drawBand();
            } catch (e) {}
          }
        })
        .catch(function () {});
    return DLP;
  }
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  /* Dec 25 (site_build-546): a picture far below or beside the screen loads when it is within about 600px of view. The browser's own
     "lazy" starts up to 2,500px away on a slow phone, so every experience card came down with the first screen. */
  var NEARO = null;
  function nearLoad(box) {
    var L = box.querySelectorAll('img[data-near]'),
      go = function (im) {
        var ss = im.getAttribute('data-near');
        if (!ss) return;
        im.removeAttribute('data-near');
        im.setAttribute('srcset', ss);
        im.setAttribute('src', im.getAttribute('data-near-src'));
      };
    if (!window.IntersectionObserver) return [].forEach.call(L, go);
    if (!NEARO)
      NEARO = new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            if (!e.isIntersecting) return;
            NEARO.unobserve(e.target);
            go(e.target);
          });
        },
        { rootMargin: '600px 600px 600px 600px' }
      );
    [].forEach.call(L, function (im) {
      NEARO.observe(im);
    });
  }
  function drawBand() {
    discLoad(); /* Dec 22: the episode list decides each card's video, so it loads with the page */
    if (!root) return;
    var L = bandList(),
      s = $('.h2-s5', root);
    if (!s) return;
    try {
      var nD = (window.__pkArchPool ? window.__pkArchPool() : []).filter(function (a) {
        return a.cat === 'music' && a.vu && a.ctk === 'disc' && !a.dc && !a.leg;
      }).length;
      window.__pkNDisc = nD;
    } catch (e) {} /* Zale Nov 15: the count, the same number the archive's Discoveries button shows */
    if (!L.length) {
      s.hidden = true;
      return;
    }
    s.hidden = false;
    var box = $('[data-h2="cards"]', s),
      key = L.length + '|' + (L[0] || {}).n,
      /* Dec 25 (site_build-546): until the artist data lands (about 0.3 s) the row holds three stand-ins it throws away. They keep
         their place but no longer load their photos (455 KB nobody saw). If the data never comes, their photos load after 8 s. */
      early = L.length < 8 && !box._late;
    if (box._k === key) return;
    box._k = key;
    if (early && !box._lt)
      box._lt = setTimeout(function () {
        box._late = 1;
        if (box._k !== key) return;
        box._k = null;
        drawBand();
      }, 8000);
    /* Zale, Nov 13: on Home, Future Islands takes Typhoon's spot (Home only; the archive keeps the ranking) */
    /* Zale, Nov 13: Avett Brothers and Trampled by Turtles (Spotify-only, dark old photos) leave Home; Ty Segall (Woods) and Courtney Barnett (Galaxy Barn) take their slots. The archive keeps the full ranking. */
    L = L.slice();
    (function () {
      var out = { 'The Avett Brothers': 1, 'Trampled by Turtles': 1 },
        inn = ['Ty Segall', 'Dr. Dog'],
        at = [];
      L.forEach(function (x, k) {
        if (out[x.n]) at.push(k);
      });
      var add = [];
      inn.forEach(function (nm) {
        var j = -1;
        L.forEach(function (x, k) {
          if (x.n === nm) j = k;
        });
        if (j >= 0) add.push(L[j]);
      });
      add.forEach(function (x) {
        var j = L.indexOf(x);
        if (j >= 0) L.splice(j, 1);
      });
      L = L.filter(function (x) {
        return !out[x.n];
      });
      add.forEach(function (x, n) {
        L.splice(Math.min((at[n] != null ? at[n] : 1) - n, L.length), 0, x);
      });
    })();
    (function () {
      var t = -1,
        f = -1;
      L.forEach(function (x, k) {
        if (x.n === 'Typhoon') t = k;
        if (x.n === 'Future Islands') f = k;
      });
      if (t >= 0 && f >= 0) {
        var F = L.splice(f, 1)[0];
        if (f < t) t--;
        L.splice(t, 1, F);
      }
    })();
    /* Zale, Nov 13: the card sits centered with the neighbors peeking on both sides and the row loops (card 30 peeks left of card 1).
       Two clones at each end; when a swipe settles on a clone, the row jumps silently to the real card. */
    /* Dec 18 (Zale 12:16-12:22, design_studio-549): Home carries a fresh 8 each visit, picked at random from the full row: Geese stay (Zale Dec 2),
       one of the opening names is always in, the other six are drawn; the 8 keep the row's ranked order. Picked once per visit. */
    L = pick8(L);
    var A = sudoku(L.slice(0, NCARD)),
      K = Math.min(4, A.length),
      seq = [];
    /* Zale, Nov 15: the row opens on names a stranger already knows (Home only; the archive keeps the ranking) */
    /* Zale Nov 22: the row opens on a random one of seven curated acts (Khruangbin always in the draw); the rest keep their ranked order */
    (function () {
      var OPEN7 = (window.__pkBtbOpen = [
          'Black Pumas',
          'Tyler Childers',
          'Khruangbin',
          'Billy Strings',
          'Kamasi Washington',
          'Leon Bridges',
          'Mac DeMarco',
          'Geese',
          'Big Thief',
        ]),
        at = [];
      A.forEach(function (x, k) {
        if (OPEN7.indexOf(x.n) >= 0) at.push(k);
      });
      if (!at.length) return;
      var j = at[Math.floor(Math.random() * at.length)];
      if (j > 0) A.unshift(A.splice(j, 1)[0]);
    })();
    L = A; /* data-i indexes this order */
    for (var q = A.length - K; q < A.length; q++) seq.push([q, 1]);
    A.forEach(function (x, q) {
      seq.push([q, 0]);
    });
    for (q = 0; q < K; q++) seq.push([q, 1]);
    box.innerHTML = seq
      .map(function (e) {
        var i = e[0],
          a = A[i],
          cl = e[1],
          ti = cl ? ' tabindex="-1"' : '';
        var cap = ''; /* Zale Nov 16: no song title on Home cards */
        return (
          '<article class="h2-cc' +
          (cl ? ' h2-cc-cl' : '') +
          '"' +
          (cl ? ' aria-hidden="true"' : ' role="listitem"') +
          '><button type="button"' +
          ti +
          ' class="h2-cc-w" data-h2="bph" data-i="' +
          i +
          '" aria-label="' +
          esc(
            a.vu
              ? (/^Listen/.test(a.vt || '') ? 'Listen to ' : 'Watch ') + a.n + ', Pickathon ' + a.y
              : a.n + ': see the archive'
          ) +
          '">' +
          '</button><div class="h2-cc-ph" aria-hidden="true">' +
          '<img src="' +
          (early ? BLANK : esc(a.img)) +
          '"' +
          (a.ss && !early
            ? ' srcset="' +
              esc(a.ss) +
              '" sizes="(min-width:1200px) 380px, (min-width:600px) 80vw, 84vw" class="h2-cc-up"'
            : '') +
          ' alt="" loading="' +
          (i < 3 ? 'eager' : 'lazy') +
          '" decoding="async">' +
          (a.vu ? RING : '') +
          '</div>' +
          '<button type="button"' +
          ti +
          /* the whole card plays, words and ring too (Zale Dec 25 20:41); only a card with nothing to play opens the archive */
          ' class="h2-cc-t" data-h2="' +
          (a.vu ? 'bph' : 'barch') +
          '" data-i="' +
          i +
          '" aria-label="' +
          esc(
            a.n + ', ' + a.kind + ', Pickathon ' + a.y + '. ' +
              (a.vu ? (/^Listen/.test(a.vt || '') ? 'Listen' : 'Watch') : 'See ' + a.n + ' in the archive')
          ) +
          '">' +
          '<span class="h2-cc-k">' +
          (function (k) {
            /* Dec 15 (Design Studio -246, fix 2; card line rulings Dec 14): one label line, class and bare year ("Discovery · 2014"); the genre and the corner year leave the card */
            var pr = String(k).split(/\s*·\s*/);
            return '<span class="h2-cc-cls ds-card-label">' + esc(pr[0]) + ' · ' + esc(a.y) + '</span>';
          })(a.kind) +
          '<span class="h2-cc-y">' +
          esc(a.y) +
          '</span></span><span class="h2-d h2-cc-n pkp-head">' +
          esc(a.n) +
          '</span>' +
          (S60[a.n] || a.cl || HB[a.n] || a.line
            ? '<span class="h2-cc-bl" data-n="' + esc(a.n) + '">' + esc(S60[a.n] || a.cl || HB[a.n] || a.line) + '</span>'
            : '') +
          (cap ? '<span class="h2-cc-c">' + esc(cap) + '</span>' : '') +
          '</button>' +
          '<span class="h2-cc-yt" aria-hidden="true">' +
          esc(a.y) +
          '</span>' +
          '</article>'
        ); /* Zale Nov 21: the hidden Explore all Discoveries link on each card is gone; the card's photo plays (Dec 25: and so do its words) */ /* Zale Nov 15: the way to all of them sits on the card, lower right, like Explore <neighborhood> */
      })
      .join('');
    L.forEach(function (z) {
      var o = z && VU2[z.n + '|' + z.y];
      if (o) z.vu = o;
    });
    guard(box);
    requestAnimationFrame(ccFitAll);
    try {
      /* the words wrap again when a card changes width */
      if (window.ResizeObserver) { var cro = new ResizeObserver(function (E) { ccFitSome(E.filter(function (x) { var w = Math.round(x.contentRect.width); if (!w || x.target._cw === w) return false; x.target._cw = w; return true; }).map(function (x) { return x.target; })); }); $$('.h2-cc', box).forEach(function (c) { cro.observe(c); }); if (box._cro) box._cro.disconnect(); box._cro = cro; }
    } catch (x) {}
    try {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(ccFitAll);
    } catch (x) {}
    if (!window.__pkCcFit) {
      window.__pkCcFit = 1;
      var cft = 0;
      window.addEventListener('resize', function () {
        clearTimeout(cft);
        cft = setTimeout(ccFitAll, 150);
      });
    }
    s._L = L;
    box._K = K;
    box._N =
      A.length; /* Zale Dec 7 18:37: four copies each side (was two) so a wide desktop never shows an empty end before the loop wraps */
    /* Zale Nov 21: reason 1's button points forward, to who's next: the 2027 lineup (Remind me first, past summers below it) */
    $$('.h2-two [data-h2="alldisc"], .h2-cc-nav [data-h2="alldisc"]', root).forEach(function (b) {
      b.textContent = preDrop() ? 'Hear the ' + YEAR + ' lineup first' : 'The ' + YEAR + ' lineup'; /* Dec 14: short, so the two buttons sit on one line on a phone */
    });
    loopHome(box);
    if (!box._lp) {
      box._lp = 1;
      var tmo = 0;
      box.addEventListener(
        'scroll',
        function () {
          clearTimeout(tmo);
          tmo = setTimeout(function () {
            loopFix(box);
          }, 140);
        },
        { passive: true }
      );
      cardsBox = box;
      if (!cardsRz) {
        cardsRz = 1;
        window.addEventListener('resize', function () {
          if (cardsBox && cardsBox.isConnected) loopHome(cardsBox, true);
        });
      }
    } /* Nov 14 leak fix: one resize listener for the current card row; a new one per Home draw kept every old Home alive (about 1,100 page elements per visit, the iPhone blank and reload) */
  }
  /* Zale, Nov 13 "sudoku": no location twice within any three cards in a row (the card in front and both peeks are three different places),
     the loop's wrap included. Greedy in rank order: each slot takes the best-ranked card whose place differs from the two before it. */
  function ccLoc(a) {
    if (/open\.spotify\.com/.test(a.vu || '')) return 'cd';
    var r = vidRec(vidOf(a.vu));
    var v = String((r && r.vn) || a.n)
      .toLowerCase()
      .replace(/\b(stage|sessions?)\b/g, '')
      .replace(/[^a-z]/g, '');
    return v || a.n;
  }
  function sudoku(A) {
    var left = A.slice(),
      out = [];
    while (left.length) {
      var k = 0,
        n = out.length,
        nf = 0;
      for (var j = 0; j < left.length; j++) {
        var l = ccLoc(left[j]),
          bad = (n > 0 && ccLoc(out[n - 1]) === l) || (n > 1 && ccLoc(out[n - 2]) === l);
        if (left.length <= 2 && !bad) {
          bad = ccLoc(out[0]) === l || (left.length === 1 && out[1] && ccLoc(out[1]) === l);
        }
        if (!bad) {
          k = j;
          nf = 1;
          break;
        }
      }
      out.push(left.splice(nf ? k : 0, 1)[0]);
    }
    return out;
  }
  /* the card nearest the row's center, its index among the rendered cards, and the width of one card step */
  function ccMid(r) {
    var C = r.children,
      c = r.getBoundingClientRect(),
      mid = c.left + c.width / 2,
      bi = 0,
      bd = 1e9;
    for (var k = 0; k < C.length; k++) {
      var q = C[k].getBoundingClientRect(),
        d = Math.abs(q.left + q.width / 2 - mid);
      if (d < bd) {
        bd = d;
        bi = k;
      }
    }
    var st = C.length > 1 ? C[1].offsetLeft - C[0].offsetLeft : 0;
    return { i: bi, step: st };
  }
  function ccCenter(r, k) {
    var C = r.children[k];
    if (!C) return;
    r.scrollLeft = C.offsetLeft - (r.clientWidth - C.offsetWidth) / 2;
  }

  /* Zale Nov 18 (22:45): "Summer camp for the soul". The experiences lead: pick one and the carousel holds only the places that offer it, each shown
     by a hero shot OF THAT EXPERIENCE there (Literary at Woods = a storyteller and a crowd under the branches), with a short description of the
     experience and the emblems of where it happens. Architecture (the default) = every stage and gathering neighborhood in its hero shot.
     Places come from the latest-lineup programming (NBPG) plus amenities (bar = Drinks, food = Food, yoga/massage = Wellness, kids = Family,
     craft = Craft, art = Art; camp kind = Camping). Experience photos: XPH (picked from the photo catalog Nov 18, record in
     _catalogs/work/design_home/web/xp_photos.json); a place without one shows its usual photo until one is tagged. Words: draft from our
     blog's own lines, Copy Review owns them (design_home-9). */
  var XPLAB = function (t) {
    return t === 'Architecture' ? 'Wonders' : t;
  }; /* Zale Nov 23 16:00: the chip says Wonders (short and visceral); the page and data keep Architecture */
  var XPO = [
      'Music',
      'Architecture',
      'Family',
      'Wellness',
      'Food',
      'Drinks',
      'Camping',
      'DJs',
      'Art',
      'Comedy',
      'Literary',
      'Craft',
    ],
    XPF = 'Music',
    XPS = 0;
  var XPD = {
    Music: "Over 60 bands in nine neighborhoods, kept small so you're up close.",
    Architecture: 'Wander stages, bars and hideouts built by hand, and find your own favorite corner.',
    Family: 'Bring the kids. They get a camp of their own in the woods, and 12 and under get in free.',
    Wellness: 'Start your day with yoga or a forest hike, then find a quiet place to rest.',
    Food: 'Eat your way through local kitchens, or sit down at a long table by the creek.',
    Drinks: 'Grab a local beer, a cocktail or a coffee, never far from the next set.',
    Camping: 'Sleep under giant firs, or in your own rig, and walk to the music.',
    DJs: 'Dance under the trees until the stars come out, and long after.',
    Art: 'Stumble on art that glows after dark, and watch murals take shape.',
    Comedy: 'Laugh with touring comics in a room small enough to heckle back.',
    Literary: 'Slow down and hear stories and poems read aloud under the trees.',
    Craft: "Browse the makers' booths and take home something made by hand.",
  };
  /* Zale Nov 18 (22:43): one-color line icons for the experiences (the map's mixed amenity icons were not good enough); drawn for Home, proposed to the map and sitewide owners */
  var XPI = {
    Architecture: '<path d="M4 20 12 4l8 16"/><path d="M7.5 13h9M6 17h12M3 20h18"/>',
    Music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    DJs: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 12h.01"/>',
    Family: '<path d="M12 3l6 7-6 8-6-8z"/><path d="M6 10h12M12 3v15"/><path d="M12 18c0 1.5 1.5 1.5 1.5 3"/>',
    Comedy: '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>',
    Literary: '<path d="M3 5.5c3-1.2 6-1 9 1v13c-3-2-6-2.2-9-1zM21 5.5c-3-1.2-6-1-9 1v13c3-2 6-2.2 9-1z"/>',
    Wellness: '<path d="M12 21v-8"/><path d="M12 13c0-4.5 3-7 8-7 0 5-3 7-8 7zM12 15.5c0-3-2-5-6-5 0 3.8 2 5 6 5z"/>',
    Food: '<path d="M6 3v6a2 2 0 0 0 4 0V3M8 11v10"/><path d="M17 3c-2.5 2.5-2.5 6.5 0 8v10"/>',
    Craft: '<circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M8 16 18 4M16 16 6 4"/>',
    Drinks: '<path d="M7.5 3h9l-1 7a3.5 3.5 0 0 1-7 0z"/><path d="M12 13.5V21M8.5 21h7"/>',
    Art: '<path d="M10.5 13.5 19 5l1 1-8.5 8.5"/><path d="M4 20c.4-3 2-4.5 4-4.5a2.5 2.5 0 0 1 0 5c-1.5 0-3-.2-4-.5z"/>',
    Camping: '<path d="M3 20 12 4l9 16zM9 20l3-6 3 6"/>',
  };
  function xpIc(t) {
    return XPI[t]
      ? '<svg class="h2-xp-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
          XPI[t] +
          '</svg>'
      : '';
  }
  var XPB = {
    Architecture: {
      woods:
        'Woven from the forest itself and rebuilt every year with the trees: fir branches, maple posts, vine-maple curves.',
      paddock: 'The grand arena, redesigned every year to fit the slope and the light of the meadow.',
      cherryhill:
        'Student-built by Portland State architecture, from borrowed pallets and cable reels, then returned to use.',
      grove: 'Wrapped in Douglas firs, designed by WORKS Architecture around objects someone found in the woods.',
      windmill: 'A hillside lounge under towering firs, around the farm’s own windmill and a big A-frame bar.',
      galaxy: 'A century-old barn, with a new stage backdrop designed every year.',
      lucky:
        'Kaleidoscope City: shade modules by Holst Architecture that move to a children’s nonprofit after the festival.',
      farmhouse:
        'The front door to the farm: a stage, and the timber shelter where shuttles, bikes and rideshares arrive.',
      curation: 'No lumber to pass on. The room itself is designed and built fresh every year.',
      refuge:
        'Hand-built cedar showers and a sanctuary in the trees; the reclaimed lumber goes to a school’s wood shop.',
      coyote: 'A bog that comes to life, a play world built for kids above Cherry Hill.',
      courtyard: 'Giant water lilies built petal by petal from layered lumber, then reborn as public art.',
      market: 'A town square around a communal seating shed, with art that comes alive at night.',
      orchard: 'A natural hallway of old apple trees that slows you down on the way in.',
      quailtrail: 'Art lines a wooded path between the Woods and the main grounds.',
    },
    Music: {
      woods: 'Twelve straight hours of music in a big-leaf maple cathedral the forest grew around.',
      paddock: 'The biggest open-air moments of the weekend, in a meadow bowl as the sun goes down.',
      cherryhill: 'The Woods’ dark, mysterious sister: student-built stages that come alive late at night.',
      grove: 'Sets in the shade of a Douglas fir grove, on a stage that is part sculpture.',
      windmill: 'Up on the hillside under towering firs and the farm’s old windmill, with Mount Hood in view.',
      galaxy: 'Cool daytime sets and late-night ragers in one of the few air-conditioned rooms on the farm.',
      lucky: 'The most intimate room on the farm, with shaded seats outside while you wait.',
      farmhouse: 'A busking stage at the front door of the farm, where the weekend begins.',
      curation: 'One chef, one band and a hundred seats: a set played between courses at a long table by the creek.',
    },
    DJs: {
      woods: 'The forest floor turns into a dance floor',
      cherryhill: 'Dance beneath the student-built towers as the night gets deep.',
      windmill: 'Afternoon sets on the hillside, under the firs.',
      galaxy: 'Late-night ragers inside the barn.',
      courtyard: 'The open-air dance floor outside the barn, around two giant wooden water lilies.',
      market: 'Records spinning at the crossroads of the festival, where friends find each other.',
    },
    Family: { coyote: 'Captain Coyote’s world in the woods above Cherry Hill: music, art and nature all day.' },
    Comedy: { lucky: 'Laughs in the Lucky Barn: touring comics, two nights, ninety packed minutes.' },
    Literary: {
      woods: 'Sunday morning storytelling and spoken word on the Woods Stage.',
      windmill: 'Authors read from their work on the hillside, Sunday morning.',
    },
    Wellness: {
      lucky: 'Slow movement in the barn before the music starts.',
      courtyard: 'Rise-and-shine yoga on the open-air plaza.',
      refuge:
        'Our wellness home in the forest: massage under the trees, plant meditation and a sober-friendly place to rest.',
      coyote: 'Movement and play for the whole family in the woods above Cherry Hill.',
      windmill: 'Morning runs and forest hikes start at the Windmill Stage.',
      trails: 'Almost four miles of forest trails to wander, from the creek up toward Scouters Mountain.',
    },
    Food: {
      curation: 'A hundred seats at a hidden table by the creek, the meal made by a chef and an artist together.',
      market: 'Northwest kitchens, food trucks and a farmers market of fresh fruit.',
      windmill: 'Food vendors under the firs on the hillside.',
      lucky: 'A bite between shows on the main path through the farm.',
    },
    Craft: {
      market: 'Craft Row and the Craft Tent: makers, artists and handmade goods.',
      paddock: 'Secondhand treasures and repurposed finds at the Merry Pop In Shop.',
    },
    Drinks: {
      woods: 'The bar glowing in the trees after dark.',
      windmill: 'The Windmill Bar under the firs, and coffee from the Brew Crew to start the day.',
      curation: "Curated pours for every Curation meal: wine, cider and cocktails picked to go with the chef's menu.",
      grove: 'A cold drink in the shade of the firs.',
      courtyard: 'The Galaxy Bar, steps from the dance floor.',
      market: 'The Market Bar at the heart of the festival.',
    },
    Art: {
      windmill: 'Watch murals painted live, then pick up a brush in the workshop.',
      quailtrail: 'The Grotto Gallery, just up the trail from the Market.',
    },
    Camping: {
      wildcamp: 'Big trees and a hillside of tents: camp deep in the forest, a short walk from the stages.',
      lushcamp: 'Giant ferns and leafy shade: wake up under a green canopy.',
      willowcamp: 'Car, van and RV camping: sleep in your rig and walk in to the music.',
      southcamp: 'Car, van and RV camping by the Farmhouse entrance, with the shuttle and ticketing close by.',
    },
  };
  var XPH = {
    Music: {
      curation: [
        { i: 'i/xph-music-curation-1.jpg', p: '50% 50%' },
        { i: 'i/xph-music-curation-2.jpg', p: '50% 50%' },
        { i: 'i/xph-music-curation-3.jpg', p: '50% 40%' },
        { i: 'i/xph-music-curation-4.jpg', p: '55% 40%' },
      ],
      woods: [
        { i: 'i/xp3-drinks-woods-1.jpg', p: '50% 50%' } /* PHO-0006249 Tim LaBarge 2018, Zale 5 */,
        { i: 'i/xp3-drinks-woods-2.jpg', p: '50% 50%' } /* PHO-0003914 David Herbertson 2017, Zale 4 */,
        { i: 'i/xp3-literary-woods-1.jpg', p: '62% 45%' } /* PHO-0024604 Brooke Hoyer 2024, Zale 5 (photo_catalog-249) */,
        { i: 'i/xp-music-woods-6.jpg', p: '48% 50%' },
        { i: 'i/xp-music-woods-2.jpg', p: '48% 50%' },
        { i: 'i/xp-music-woods-3.jpg', p: '50% 50%' },
        { i: 'i/xp-music-woods-4.jpg', p: '50% 82%' },
        { i: 'i/xp-music-woods-1.jpg', p: '42% 50%' },
        { i: 'i/xp-music-woods-5.jpg', p: '75% 50%' },
      ],
      paddock: [
        { i: 'i/xp-music-paddock-2.jpg', p: '50% 50%' },
        { i: 'i/xp-music-paddock-1.jpg', p: '50% 50%' },
        { i: 'i/xp-music-paddock-3.jpg', p: '62% 50%' },
        { i: 'i/xp-music-paddock-4.jpg', p: '50% 50%' },
        { i: 'i/xp-music-paddock-5.jpg', p: '50% 50%' },
      ],
      cherryhill: [
        { i: 'i/xp-music-cherryhill-1.jpg', p: '45% 50%' },
        { i: 'i/xp-music-cherryhill-2.jpg', p: '50% 50%' },
        { i: 'i/xp-music-cherryhill-3.jpg', p: '45% 50%' },
        { i: 'i/xp-music-cherryhill-4.jpg', p: '58% 50%' },
        { i: 'i/xp-music-cherryhill-5.jpg', p: '50% 50%' },
      ],
      grove: [
        { i: 'i/xp-music-grove-1.jpg', p: '35% 50%' },
        { i: 'i/xp-music-grove-2.jpg', p: '50% 50%' },
        { i: 'i/xp-music-grove-3.jpg', p: '55% 50%' },
        { i: 'i/xp-music-grove-4.jpg', p: '50% 50%' },
        { i: 'i/xp-music-grove-5.jpg', p: '40% 50%' },
      ],
      galaxy: [
        { i: 'i/xp-music-galaxy-1.jpg', p: '55% 50%' },
        { i: 'i/xp-music-galaxy-2.jpg', p: '38% 50%' },
        { i: 'i/xp-music-galaxy-3.jpg', p: '55% 50%' },
        { i: 'i/xp-music-galaxy-4.jpg', p: '50% 50%' },
        { i: 'i/xp-music-galaxy-5.jpg', p: '25% 50%' },
      ],
      lucky: [
        { i: 'i/xp-music-lucky-1.jpg', p: '65% 50%' },
        { i: 'i/xp-music-lucky-2.jpg', p: '50% 50%' },
        { i: 'i/xp-music-lucky-3.jpg', p: '45% 50%' },
        { i: 'i/xp-music-lucky-4.jpg', p: '62% 50%' },
        { i: 'i/xp-music-lucky-5.jpg', p: '72% 50%' },
      ],
      windmill: [
        { i: 'i/xp-music-windmill-1.jpg', p: '45% 50%' },
        { i: 'i/xp-music-windmill-2.jpg', p: '50% 50%' },
        { i: 'i/xp-music-windmill-3.jpg', p: '60% 50%' },
        { i: 'i/xp-music-windmill-4.jpg', p: '40% 50%' },
        { i: 'i/xp-music-windmill-5.jpg', p: '52% 50%' },
      ],
    },
    Literary: {
      windmill: [
        { i: 'i/xp2-lit-windmill-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-lit-windmill-2.jpg', p: '40% 50%' },
        { i: 'i/xp2-lit-windmill-3.jpg', p: '45% 50%' },
        { i: 'i/xp2-lit-windmill-4.jpg', p: '50% 50%' },
        { i: 'i/xp2-lit-windmill-5.jpg', p: '50% 50%' },
      ],
      woods: [
        { i: 'i/xp-lit-woods.jpg', p: '50% 50%' },
        { i: 'i/xp2-lit-woods-1.jpg', p: '60% 50%' },
        { i: 'i/xp2-lit-woods-2.jpg', p: '45% 50%' },
        { i: 'i/xp2-lit-woods-3.jpg', p: '55% 50%' },
        { i: 'i/xp2-lit-woods-4.jpg', p: '45% 50%' },
      ],
    },
    Food: {
      curation: [
        { i: 'i/xp-food-curation.jpg', p: '50% 50%' },
        { i: 'i/xp2-food-curation-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-food-curation-2.jpg', p: '55% 50%' },
        { i: 'i/xp2-food-curation-3.jpg', p: '45% 50%' },
        { i: 'i/xp2-food-curation-4.jpg', p: '50% 50%' },
      ],
      market: [
        { i: 'i/xp-food-market.jpg', p: '50% 50%' },
        { i: 'i/xp2-food-market-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-food-market-2.jpg', p: '40% 50%' },
        { i: 'i/xp2-food-market-3.jpg', p: '50% 50%' },
        { i: 'i/xp2-food-market-4.jpg', p: '50% 50%' },
      ],
    },
    Drinks: {
      grove: [
        { i: 'i/xph-drinks-grove-1.jpg', p: '50% 50%' },
        { i: 'i/xph-drinks-grove-2.jpg', p: '50% 50%' },
      ],
      windmill: [
        { i: 'i/xph-drinks-windmill-1.jpg', p: '50% 50%' },
        { i: 'i/xph-drinks-windmill-2.jpg', p: '50% 50%' },
        { i: 'i/xph-drinks-windmill-3.jpg', p: '50% 50%' },
        { i: 'i/xph-drinks-windmill-4.jpg', p: '50% 50%' },
        { i: 'i/xph-drinks-windmill-5.jpg', p: '50% 50%' },
      ],
      market: [
        { i: 'i/xph-drinks-market-1.jpg', p: '50% 50%' },
        { i: 'i/xph-drinks-market-2.jpg', p: '50% 50%' },
        { i: 'i/xph-drinks-market-3.jpg', p: '50% 50%' },
        { i: 'i/xp2-drinks-market-3.jpg', p: '50% 50%' },
        { i: 'i/xp2-drinks-market-4.jpg', p: '50% 50%' },
      ],
      courtyard: [
        { i: 'i/xph-drinks-courtyard-1.jpg', p: '52% 45%' },
        { i: 'i/xph-drinks-courtyard-2.jpg', p: '40% 60%' },
        { i: 'i/xph-drinks-courtyard-3.jpg', p: '45% 60%' },
      ],
      curation: [
        { i: 'i/xp2-drinks-curation-1.jpg', p: '50% 50%' },
        { i: 'i/xph-drinks-curation-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-drinks-curation-2.jpg', p: '50% 50%' },
      ],
      woods: [
        { i: 'i/xp2-drinks-woods-1.jpg', p: '50% 50%' },
        { i: 'i/xph-drinks-woods-1.jpg', p: '50% 50%' },
      ],
    },
    Wellness: {
      refuge: [
        { i: 'i/xp-well-refuge.jpg', p: '50% 50%' },
        { i: 'i/xp2-well-refuge-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-well-refuge-2.jpg', p: '50% 50%' },
        { i: 'i/xp2-well-refuge-3.jpg', p: '45% 50%' },
        { i: 'i/xp2-well-refuge-4.jpg', p: '40% 50%' },
      ],
      lucky: [
        { i: 'i/xp-well-lucky.jpg', p: '50% 50%' },
        { i: 'i/xp2-well-lucky-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-well-lucky-2.jpg', p: '55% 50%' },
      ],
      courtyard: [
        { i: 'i/xp-well-courtyard.jpg', p: '50% 50%' },
        { i: 'i/xp2-well-courtyard-1.jpg', p: '40% 50%' },
        { i: 'i/xp2-well-courtyard-2.jpg', p: '50% 50%' },
        { i: 'i/xp2-well-courtyard-3.jpg', p: '40% 50%' },
      ],
      coyote: 'i/xp-well-coyote.jpg',
    },
    Family: {
      coyote: [
        { i: 'i/xp3-family-coyote-1.jpg', p: '50% 50%' } /* PHO-0021552 Nikki Neumann 2023, Zale 5 */,
        { i: 'i/xp3-family-coyote-2.jpg', p: '68% 50%' } /* PHO-0025022 Dylan VanWeelden 2024, Zale 5 */,
        { i: 'i/xp3-family-coyote-3.jpg', p: '40% 50%' } /* PHO-0045447 Liz Devine 2026, Zale 4 */,
        { i: 'i/xp-family-coyote.jpg', p: '50% 50%' },
        { i: 'i/xp2-family-coyote-1.jpg', p: '30% 50%' },
        { i: 'i/xp2-family-coyote-2.jpg', p: '45% 50%' },
        { i: 'i/xp2-family-coyote-3.jpg', p: '55% 50%' },
        { i: 'i/xp2-family-coyote-4.jpg', p: '55% 50%' },
      ],
    },
    DJs: {
      market: [
        { i: 'i/xph-dj-market-6.jpg', p: '50% 55%' },
        { i: 'i/xph-dj-market-1.jpg', p: '50% 50%' },
        { i: 'i/xph-dj-market-7.jpg', p: '50% 55%' },
        { i: 'i/xph-dj-market-4.jpg', p: '50% 50%' },
        { i: 'i/xph-dj-market-8.jpg', p: '50% 55%' },
        { i: 'i/xph-dj-market-2.jpg', p: '50% 50%' },
      ],
      windmill: [
        { i: 'i/xp-dj-windmill.jpg', p: '50% 50%' },
        { i: 'i/xp2-dj-windmill-1.jpg', p: '35% 50%' },
        { i: 'i/xp2-dj-windmill-2.jpg', p: '62% 50%' },
        { i: 'i/xp2-dj-windmill-3.jpg', p: '35% 50%' },
        { i: 'i/xp2-dj-windmill-4.jpg', p: '30% 50%' },
      ],
      woods: [
        { i: 'i/xp-dj-woods.jpg', p: '50% 50%' },
        { i: 'i/xp2-dj-woods-1.jpg', p: '40% 50%' },
        { i: 'i/xp2-dj-woods-2.jpg', p: '50% 50%' },
        { i: 'i/xp2-dj-woods-3.jpg', p: '50% 50%' },
        { i: 'i/xp2-dj-woods-4.jpg', p: '45% 50%' },
      ],
      courtyard: [
        { i: 'i/xp2-dj-galaxy-3.jpg', p: '50% 50%' },
        { i: 'i/xp2-dj-courtyard-1.jpg', p: '45% 50%' },
        { i: 'i/xp2-dj-galaxy-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-dj-courtyard-2.jpg', p: '45% 50%' },
        { i: 'i/xp2-dj-galaxy-4.jpg', p: '45% 50%' },
      ],
    },
    Art: {
      windmill: 'i/xp-art-windmill.jpg',
      quailtrail: [
        { i: 'i/xp2-art-quailtrail-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-art-quailtrail-2.jpg', p: '50% 50%' },
        { i: 'i/xp2-art-quailtrail-3.jpg', p: '50% 50%' },
        { i: 'i/xp2-art-quailtrail-4.jpg', p: '50% 50%' },
        { i: 'i/xp2-art-quailtrail-5.jpg', p: '50% 50%' },
      ],
    },
    Craft: {
      market: [
        { i: 'i/xp2-craft-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-craft-2.jpg', p: '50% 50%' },
        { i: 'i/xp2-craft-3.jpg', p: '50% 50%' },
        { i: 'i/xp2-craft-5.jpg', p: '50% 50%' },
        { i: 'i/xp2-craft-6.jpg', p: '50% 50%' },
      ],
      paddock: [{ i: 'i/xp2-craft-4.jpg', p: '50% 50%' }],
    },
    Comedy: {
      lucky: [
        { i: 'i/xp-comedy-lucky.jpg', p: '50% 50%' },
        { i: 'i/xp2-comedy-lucky-1.jpg', p: '45% 50%' },
        { i: 'i/xp2-comedy-lucky-2.jpg', p: '55% 50%' },
        { i: 'i/xp2-comedy-lucky-3.jpg', p: '50% 50%' },
        { i: 'i/xp2-comedy-lucky-4.jpg', p: '35% 50%' },
      ],
    },
    Camping: {
      lushcamp: 'i/xp-camp-lush.jpg',
      wildcamp: 'i/xp-camp-wild.jpg',
      willowcamp: 'i/xp-camp-willow.jpg',
      southcamp: 'i/xp-camp-south.jpg',
    },
  };
  /* Zale Nov 19 10:56: phone and tablet open each experience on an intro card (what it is at Pickathon, where to find it, tap a place to jump there), then the places; dots show where you are */
  /* the whole farm, in order: stage neighborhoods, then gathering places, with the camps sprinkled into the second half */
  function xpAll(ids) {
    var O = [
      'woods',
      'paddock',
      'cherryhill',
      'grove',
      'windmill',
      'galaxy',
      'lucky',
      'courtyard',
      'refuge',
      'market',
      'wildcamp',
      'coyote',
      'curation',
      'lushcamp',
      'quailtrail',
      'farmhouse',
      'willowcamp',
      'orchard',
      'southcamp',
      'welcomelot',
    ];
    var L = O.filter(function (k) {
      return ids.indexOf(k) >= 0;
    });
    ids.forEach(function (k) {
      if (L.indexOf(k) < 0) L.push(k);
    });
    return L;
  }
  function xpArch() {
    return xpAll(ALLH).filter(function (k) {
      return D && D.hoods[k] && D.hoods[k].k !== 'camp';
    });
  }
  /* Zale Nov 19 12:46: each experience's words live on its own cover card (the first card), not on a line above the stage, so the photos get the room.
     Architecture's cover is the Summer camp hero itself. */
  var XCOV = [];

  /* Zale Nov 19 15:33: desktop, the experience's cover is a left panel like the Places map page: name, what it is, its neighborhoods; the lit one tracks the photo */
  /* Zale Nov 21 23:28: the map fills the space under the icons (never behind them), cropped to the wide part of the farm */

  function xpWordsIn() {
    if (xpWordsIn.ok || !D || !D.xpWords) return;
    var W = D.xpWords;
    xpWordsIn.ok = 1; /* copy_review-35: one shared set of experience and place words (Home and the Places map) */
    if (W.XPD)
      Object.keys(W.XPD).forEach(function (k) {
        if (W.XPD[k]) XPD[k] = W.XPD[k];
      });
    if (W.XPB)
      Object.keys(W.XPB).forEach(function (x) {
        XPB[x] = XPB[x] || {};
        Object.keys(W.XPB[x] || {}).forEach(function (h) {
          if (W.XPB[x][h]) XPB[x][h] = W.XPB[x][h];
        });
      });
    if (W.hook) {
      XPB.Architecture = XPB.Architecture || {};
      Object.keys(W.hook).forEach(function (h) {
        if (W.hook[h] && !(W.XPB && W.XPB.Architecture && W.XPB.Architecture[h])) XPB.Architecture[h] = W.hook[h];
      });
    } /* Architecture cards use Copy Review's place hook */
  }
  function xpPanel(A, PH) {
    var lk = root && $('.h2-xpw3', root);
    if (lk) lk.innerHTML = 'Find ' + esc(XPLAB(XPF)) + ' in ' + xpCount(A) + ' <span aria-hidden="true">→</span>';
    if (lk && lk.offsetWidth && lk.scrollWidth > lk.clientWidth + 1)
      lk.innerHTML =
        'Find ' +
        esc(XPLAB(XPF)) +
        ' in ' +
        String(xpCount(A)).replace(/ \+ the trails$/, '') +
        ' <span aria-hidden="true">→</span>'; /* too long for a phone button: the trails still show as their own card in the swipe */ /* Zale Nov 22 00:40: name the experience */
    var xf = root && $('[data-h2="xfx"]', root);
    if (xf) {
      xf.innerHTML = '<b>Choose your own adventure<i> \u00b7 ' + esc(XPLAB(XPF)) + '</i></b>';
      try {
        xfxFit();
      } catch (e) {}
    } /* Zale Nov 22 15:53: phone and tablet say what the buttons are and what the pick means, under the subline (desktop has the left panel) */
    var el = root && $('[data-h2="xpan"]', root);
    if (!el) return;
    if (PH) {
      el.innerHTML = '';
      return;
    }
    /* Zale Nov 22 00:04: desktop left column like the Places map: a label, the twelve experiences, the experience's line, then the map for the "where"; no place icons (the photo steps through the places) */
    el.innerHTML =
      '<div class="h2-xpin"><p class="h2-d pkp-head h2-xpk">Choose your<br>own adventure</p>' +
      '<button type="button" class="h2-xcd" data-h2="allhoods" aria-label="' +
      esc('Find ' + XPLAB(XPF) + ' in ' + xpCount(A)) +
      '"><span class="h2-xch"><span class="h2-xci">' +
      xpIc(XPF) +
      '</span><b>' +
      esc(XPLAB(XPF)) +
      '</b><i>Found in ' +
      xpCount(A) +
      '<span class="h2-xca" aria-hidden="true">' +
      CHEV +
      '</span></i></span>' +
      '<span class="h2-xpd">' +
      esc(XPD[XPF] || '') +
      '</span></button>' +
      (XPF === 'Architecture'
        ? '<div class="h2-xcb"><button type="button" class="h2-xpbb" data-h2="xpbuild">Build with us <span aria-hidden="true">→</span></button></div>'
        : '') /* Zale Nov 23 14:02: the whole card is the link (to that experience on Places), with an arrow */ +
      '<div class="h2-xpx" role="group" aria-label="Experiences">' +
      XPO.map(function (t) {
        var on = t === XPF;
        return (
          '<button type="button" class="h2-xb' +
          (on ? ' on' : '') +
          '" data-h2="xpsel" data-xp="' +
          t +
          '" aria-pressed="' +
          on +
          '">' +
          xpIc(t) +
          '<span>' +
          esc(XPLAB(t)) +
          '</span></button>'
        );
      }).join('') +
      '</div></div>';
  }

  /* Zale Nov 19 11:52: pick an experience (from the hero or the row), the row shows it filled and centered, the line says what it is, the strip lists its places */
  function xpEnter(t) {
    window.__pkXovOff = 1;
    var ov = root && $('[data-h2="xov"]', root);
    if (ov && !ov.classList.contains('gone')) {
      ov.classList.add('gone');
      if (ov.parentNode) ov.parentNode.classList.add('xin');
      setTimeout(function () {
        ov.hidden = true;
      }, 600);
    }
    if (t !== XPF) xpPick(t);
    else {
      var bx = $('[data-h2="hcards"]', root);
      if (bx) jumpTo(bx, 0);
      xpRowOn(true);
    }
  }
  function xovFit() {
    var ov = root && $('[data-h2="xov"]', root),
      sec = ov && ov.parentNode,
      hd = sec && $('.h2-s5head', sec);
    if (!ov || !hd) return;
    hd.style.alignSelf = 'stretch';
    hd.style.setProperty('margin-left', '0px', 'important');
    hd.style.setProperty('margin-right', '0px', 'important');
    var o = ov.getBoundingClientRect(),
      r = hd.getBoundingClientRect(); /* title row lines up with the photo's edges */
    if (o.width && innerWidth >= 1200) {
      hd.style.setProperty('margin-left', o.left - r.left + 'px', 'important');
      hd.style.setProperty('margin-right', r.right - o.right + 'px', 'important');
    }
    var cw = $('.h2-ccw', sec);
    if (cw) {
      cw.style.setProperty('margin-left', '0px', 'important');
      cw.style.setProperty('margin-right', '0px', 'important');
      if (o.width && innerWidth >= 1200) {
        var q = cw.getBoundingClientRect();
        cw.style.setProperty('margin-left', o.left - q.left + 'px', 'important');
        cw.style.setProperty('margin-right', q.right - o.right + 'px', 'important');
      }
    }
    sec.style.setProperty('--xovt', hd.offsetTop + hd.offsetHeight + 12 + 'px');
    try {
      xfxFit();
    } catch (e) {}
  }
  /* Zale Nov 22 14:53: the photos never shrink to make room for words. The camping line under the subline takes its own height from the section, not from the photo (the section is one screen tall, the photo is what is left). */
  function xfxFit() {
    var sec = root && $('.h2-s3c', root),
      xf = sec && $('.h2-xfacts', sec),
      hd = sec && $('.h2-s5head', sec),
      bt = hd && $('.h2-btl', hd);
    if (!sec || !xf || !hd || !bt) return;
    var t0 = bt.innerHTML;
    xf.style.display = 'none';
    bt.textContent = 'x';
    var h0 = hd.offsetHeight;
    bt.innerHTML = t0;
    xf.style.display = '';
    var h1 = hd.offsetHeight;
    sec.style.setProperty('--xfx', Math.max(0, h1 - h0) + 'px');
  } /* the section grows by every extra line in the heading block (a longer subline, the pick line), so the photo keeps its height */
  function arFit() {
    var w = root && $('.h2-s3c .h2-ccw', root),
      b = w && $('[data-h2="hcards"]', w);
    if (!w || !b) return;
    var wr = w.getBoundingClientRect(),
      br = b.getBoundingClientRect();
    w.style.setProperty('--hcl', Math.round(br.left - wr.left) + 'px');
    w.style.setProperty('--hcw', Math.round(br.width) + 'px');
  } /* desktop arrows sit inside the faded margins of the photo row */
  function arInit() {
    if (window.__arI) {
      try {
        arFit();
      } catch (e) {}
      return;
    }
    window.__arI = 1;
    window.addEventListener('resize', function () {
      clearTimeout(window.__arT);
      window.__arT = setTimeout(function () {
        try {
          arFit();
        } catch (e) {}
      }, 120);
    });
    [60, 400, 1500, 3500].forEach(function (t) {
      setTimeout(function () {
        try {
          arFit();
        } catch (e) {}
      }, t);
    });
    try {
      arFit();
    } catch (e) {}
  }
  /* Zale Nov 22 16:35: desktop Summer camp carousel moves by arrows, by two-finger trackpad swipe and by dragging with the mouse; it still rotates by itself until touched */
  function dragInit() {
    if (window.__dgI) return;
    window.__dgI = 1;
    var d = null,
      noClick = 0;
    document.addEventListener('dragstart', function (e) {
      if (e.target && e.target.closest && e.target.closest('section.h2-s3c [data-h2="hcards"]')) e.preventDefault();
    });
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || window.innerWidth < 1000) return;
      var b = e.target.closest && e.target.closest('section.h2-s3c [data-h2="hcards"]');
      if (!b || b.classList.contains('h2-one')) return;
      d = { b: b, x: e.clientX, sl: b.scrollLeft, i: ccMid(b).i, on: false };
    });
    document.addEventListener('pointermove', function (e) {
      if (!d) return;
      var dx = e.clientX - d.x;
      if (!d.on && Math.abs(dx) > 6) {
        d.on = true;
        d.ss = d.b.style.scrollSnapType;
        d.b.style.scrollSnapType = 'none';
        d.b.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
      }
      if (d.on) d.b.scrollLeft = d.sl - dx;
    });
    function end(e) {
      if (!d) return;
      var q = d;
      d = null;
      if (!q.on) return;
      document.body.style.userSelect = '';
      q.b.style.cursor = '';
      noClick = Date.now();
      var dx = e.clientX - q.x,
        n = q.b.children.length,
        t = q.i + (dx < -40 ? 1 : dx > 40 ? -1 : 0);
      t = Math.max(0, Math.min(n - 1, t));
      q.b.style.scrollSnapType = q.ss || '';
      slideTo(q.b, t);
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener(
      'click',
      function (e) {
        if (Date.now() - noClick < 350) {
          e.stopPropagation();
          e.preventDefault();
        }
      },
      true
    );
  }
  function xfxInit() {
    if (window.__xfxI) {
      try {
        xfxFit();
      } catch (e) {}
      return;
    }
    window.__xfxI = 1;
    window.addEventListener('resize', function () {
      clearTimeout(window.__xfxT);
      window.__xfxT = setTimeout(function () {
        try {
          xfxFit();
        } catch (e) {}
      }, 120);
    });
    [60, 400, 1500, 3500].forEach(function (t) {
      setTimeout(function () {
        try {
          xfxFit();
        } catch (e) {}
      }, t);
    });
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(function () {
        try {
          xfxFit();
        } catch (e) {}
      });
  }
  function xovBack() {
    window.__pkXovOff = 0;
    window.__pkXpf = '';
    var ov = root && $('[data-h2="xov"]', root);
    if (!ov) return;
    ov.hidden = false;
    ov.parentNode.classList.remove('xin');
    requestAnimationFrame(function () {
      ov.classList.remove('gone');
    });
  }
  function xovWire() {
    var ov = root && $('[data-h2="xov"]', root);
    if (!ov || ov._w) return;
    ov._w = 1;
    var t3 = $('#h2-h3', root);
    if (t3) {
      t3.classList.add('h2-xovt');
      t3.setAttribute('role', 'button');
      t3.setAttribute('tabindex', '0');
      t3.setAttribute('title', 'Back to the start');
      t3.addEventListener('click', xovBack);
      t3.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          xovBack();
        }
      });
    }
    xovFit();
    window.addEventListener('resize', xovFit);
    setTimeout(xovFit, 400);
    var x0 = null,
      y0 = 0;
    ov.addEventListener(
      'pointerdown',
      function (e) {
        x0 = e.clientX;
        y0 = e.clientY;
      },
      { passive: true }
    );
    ov.addEventListener(
      'pointerup',
      function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0,
          dy = e.clientY - y0;
        x0 = null;
        if (dx < -50 && Math.abs(dx) > Math.abs(dy) * 1.4) xpEnter('Architecture');
      },
      { passive: true }
    );
    ov.addEventListener(
      'touchstart',
      function (e) {
        var t = e.touches[0];
        x0 = t.clientX;
        y0 = t.clientY;
      },
      { passive: true }
    );
    ov.addEventListener(
      'touchend',
      function (e) {
        var t = e.changedTouches[0];
        if (x0 === null) return;
        var dx = t.clientX - x0,
          dy = t.clientY - y0;
        x0 = null;
        if (dx < -50 && Math.abs(dx) > Math.abs(dy) * 1.4) xpEnter('Architecture');
      },
      { passive: true }
    );
    ov.addEventListener(
      'wheel',
      function (e) {
        if (e.deltaX > 30 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) xpEnter('Architecture');
      },
      { passive: true }
    );
    var I = $$('.h2-xovi', ov),
      n = 0;
    if (I.length > 1 && !reduced())
      setInterval(function () {
        if (ov.hidden || document.hidden) return;
        I[n].classList.remove('on');
        n = (n + 1) % I.length;
        I[n].classList.add('on');
      }, 6000);
  }
  function xpPick(t) {
    if (!t) return;
    var bx = root && $('[data-h2="hcards"]', root);
    if (t === XPF) {
      if (bx && bx.children.length) jumpTo(bx, 0);
      return;
    }
    XPF = t;
    window.__pkXPF = t;
    if (D && D.hoods) {
      ROT = XPF === 'Architecture' || XPF === '__mix' ? xpArch() : xpList(XPF);
      XPS = 1;
      drawHoods();
    }
    xpRowOn(true);
  }
  function xpRowOn(smooth) {
    var bx0 = root && $('[data-h2="hcards"]', root),
      mc = bx0 && bx0.children.length ? bx0.children[ccMid(bx0).i] : null,
      lit = XPF;
    if (root && root._lit === lit + '|' + XPF && !smooth) return;
    if (root) root._lit = lit + '|' + XPF;
    var row = root && $('[data-h2="xrow"]', root);
    if (row) {
      $$('.h2-xb', row).forEach(function (b) {
        var on = b.getAttribute('data-xp') === lit;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var b = $('.h2-xb.on', row) || $('.h2-xb', row);
      if (b && row.scrollWidth > row.clientWidth + 2) {
        var x = b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
        try {
          row.scrollTo({ left: x, behavior: smooth ? 'smooth' : 'auto' });
        } catch (e) {
          row.scrollLeft = x;
        }
      }
    }
    var ln = root && $('[data-h2="xline"]', root);
    if (ln)
      ln.innerHTML = lit
        ? '<b>' +
          esc(lit) +
          '.</b> ' +
          esc(XPD[lit] || '') +
          (lit === 'Architecture'
            ? ' <button type="button" class="h2-xlb" data-h2="xpbuild">Build with us<span aria-hidden="true"> →</span></button>'
            : '')
        : 'A city of neighborhoods, built new every year. Pick an experience to see where it happens.';
  }
  function xpStrip(box) {
    var el = root && $('[data-h2="xstrip"]', root);
    if (!el) return;
    var A = box._A || [];
    var sl = root && $('[data-h2="xsl"]', root);
    if (sl) sl.textContent = XPF === 'Architecture' ? 'All ' + xpCount(A) : 'Find it in ' + xpCount(A);
    el.innerHTML = A.map(function (hk) {
      var H = D.hoods[hk] || {};
      return (
        '<button type="button" class="h2-xs" data-h2="xpto" data-xh="' +
        hk +
        '"><img class="h2-xso" src="' +
        esc('ic3/' + hk + '.png') +
        '" onerror="this.onerror=null;this.src=\'' +
        esc(XIC[hk] ? 'ic/' + hk + '.svg' : H.icw || '') +
        '\'" alt="" width="36" height="36"><img class="h2-xsf" src="' +
        esc(H.icw || 'ic2/' + hk + '.png') +
        '" alt="" width="36" height="36"><span>' +
        esc(H.n || hk) +
        '</span></button>'
      );
    }).join('');
    xpStripOn(box);
  }
  /* Zale Nov 20: the emblem row and the carousel move as one. Each frame of a swipe the row is set (not eased) to the same fraction between two emblems as the carousel is between two cards, so both land on the same neighborhood together. */
  function xpLock(r) {
    var el = root && $('[data-h2="xstrip"]', root),
      C = r && r.children;
    if (!el || !C || C.length < 2 || el.scrollWidth <= el.clientWidth + 2) return;
    var A = r._A || [],
      E = [],
      n = C.length,
      j,
      b,
      k,
      last = null;
    for (j = 0; j < n; j++) {
      k = C[j].getAttribute('data-h');
      if (k === '__hero') k = A[0];
      b = k && el.querySelector('[data-xh="' + k + '"]');
      E.push(b ? b.offsetLeft + b.offsetWidth / 2 : null);
    }
    for (j = 0; j < n; j++)
      if (E[j] != null) {
        last = E[j];
        break;
      }
    if (last == null) return;
    for (j = 0; j < n; j++) {
      if (E[j] == null) E[j] = last;
      else last = E[j];
    }
    var cx = r.scrollLeft + r.clientWidth / 2,
      i = 0,
      ci,
      cn,
      t,
      x;
    for (j = 0; j < n - 1; j++) {
      if (C[j + 1].offsetLeft + C[j + 1].offsetWidth / 2 <= cx) i = j + 1;
      else break;
    }
    ci = C[i].offsetLeft + C[i].offsetWidth / 2;
    cn = i < n - 1 ? C[i + 1].offsetLeft + C[i + 1].offsetWidth / 2 : ci;
    t = cn > ci ? Math.min(1, Math.max(0, (cx - ci) / (cn - ci))) : 0;
    if (i === n - 1) t = 0;
    x = E[i] + (E[Math.min(n - 1, i + 1)] - E[i]) * t - el.clientWidth / 2;
    x = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, x));
    if (Math.abs(el.scrollLeft - x) > 0.5) el.scrollLeft = x;
  }
  function xpStripOn(box) {
    var el = root && $('[data-h2="xstrip"]', root);
    if (!el || !box.children.length) return;
    var c = box.children[ccMid(box).i],
      k = c && c.getAttribute('data-h'),
      hit = null;
    if (k === '__hero') k = (box._A || [])[0];
    var pn = root && $('[data-h2="xpan"]', root);
    if (pn)
      $$('.h2-xpe', pn).forEach(function (b) {
        var on = b.getAttribute('data-xh') === k;
        b.classList.toggle('on', on);
        if (on) {
          var L = b.parentNode,
            t = b.offsetTop - L.offsetTop;
          if (t < L.scrollTop || t + b.offsetHeight > L.scrollTop + L.clientHeight) {
            try {
              L.scrollTo({ top: Math.max(0, t - 8), behavior: 'smooth' });
            } catch (e) {
              L.scrollTop = t;
            }
          }
        }
      });
    $$('.h2-xs', el).forEach(function (b) {
      var on = b.getAttribute('data-xh') === k;
      b.classList.toggle('on', on);
      if (on) {
        b.setAttribute('aria-current', 'true');
        hit = b;
      } else b.removeAttribute('aria-current');
    });
    if (hit) xpLock(box);
  }

  try {
    if (window.matchMedia)
      matchMedia('(max-width:999px)').addEventListener('change', function () {
        var b = root && $('[data-h2="hcards"]', root);
        if (b) {
          b._k = '';
          drawHoods();
        }
      });
  } catch (e) {}
  function xpOf(k) {
    var H = D && D.hoods[k],
      am = (H && H.amk) || [],
      pg = '';
    try {
      pg = window.__pkNbpg ? window.__pkNbpg(k) : '';
    } catch (e) {}
    var S = {};
    (pg ? pg.split(' · ') : []).forEach(function (t) {
      S[t] = 1;
    });
    if (am.indexOf('bar') >= 0) S.Drinks = 1;
    if (am.indexOf('food') >= 0) S.Food = 1;
    if (am.indexOf('yoga') >= 0 || am.indexOf('massage') >= 0) S.Wellness = 1;
    if (am.indexOf('kids') >= 0) S.Family = 1;
    if (am.indexOf('craft') >= 0) S.Craft = 1;
    if (am.indexOf('art') >= 0) S.Art = 1;
    if (H && H.k === 'camp') S.Camping = 1;
    else if (k !== 'trails') S.Architecture = 1;
    return S;
  }
  /* Literary = LIT Sunday at the Woods (storytelling) and the Windmill (author readings, poetry) per the schedule, 2022-26; DJs moved Grove (2022-24) -> Market (2025-26), the 2025-26 frames tagged Cherry Hill are the Market's lattice booth, so Cherry Hill is off the DJ list. Same lists as the Places map (design_neighborhoods); drop these once the shared place-per-experience field is in the data */
  var XPL = window.pkXc.XPL;
  /* Zale Nov 19: every card steps through 3-5 hero shots: the curated experience shots first (Music has five per stage, all years), then the place's own hero shots */
  /* Zale Nov 23 14:26-14:40: the Music neighborhood cards play real clips filmed in THAT neighborhood. Per place: 3 acts (5 where there are plenty), best magnitude first, genres mixed (sudoku), single songs only, nobody who is in Home's Before they were big row. A place with no clip keeps its photos and goes last. */
  /* Zale Nov 23 15:06: each still is centered on its performer by eye (x y of the object position; the card shows about the middle 40% of a wide still). 0 = the still has black bars or no performer in frame: skip it until Video Catalog or Photo Catalog supplies a better frame. */
  var CLIPPH = {
    'Black Pumas|2018': ['i/clip/clip-black-pumas-2018.webp', 45],
    'Thundercat|2015': ['i/clip/clip-thundercat-2015.webp', 34],
    'Charley Crockett|2018': ['i/clip/clip-charley-crockett-2018.webp', 52],
    'Goth Babe|2022': ['i/clip/clip-goth-babe-2022.webp', 62],
    'Faye Webster|2022': ['i/clip/clip-faye-webster-2022.webp', 33],
    'Alvvays|2016': ['i/clip/clip-alvvays-2016.webp', 45],
    'Wolf Parade|2016': ['i/clip/clip-wolf-parade-2016.webp', 45],
    'Lucius|2019': ['i/clip/clip-lucius-2019.webp', 50],
    'Viagra Boys|2019': ['i/clip/clip-viagra-boys-2019.webp', 36],
    'Courtney Barnett|2014': ['i/clip/clip-courtney-barnett-2014.webp', 78],
    'Alex Cameron|2017': ['i/clip/clip-alex-cameron-2017.webp', 43],
    'Margo Price|2016': ['i/clip/clip-margo-price-2016.webp', 42],
    'The Sadies|2011': ['i/clip/clip-the-sadies-2011.webp', 50],
    'Paul Cauthen|2018': ['i/clip/clip-paul-cauthen-2018.webp', 45],
    'Sweet Spirit|2017': ['i/clip/clip-sweet-spirit-2017.webp', 22],
    'Foxygen|2014': ['i/clip/clip-foxygen-2014.webp', 30],
    'Thee Oh Sees|2016': ['i/clip/clip-thee-oh-sees-2016.webp', 55],
    'Wolf People|2015': ['i/clip/clip-wolf-people-2015.webp', 44],
    'Sierra Hull|2018': ['i/clip/clip-sierra-hull-2018.webp', 45],
    'Lido Pimienta|2019': ['i/clip/clip-lido-pimienta-2019.webp', 30],
    'Andy Shauf|2017': ['i/clip/clip-andy-shauf-2017.webp', 45],
    'Julia Holter|2016': ['i/clip/clip-julia-holter-2016.webp', 57],
    'Overcoats|2018': ['i/clip/clip-overcoats-2018.webp', 42],
    'Dan Deacon|2016': ['i/clip/clip-dan-deacon-2016.webp', 72],
    'Haley Heynderickx|2018': ['i/clip/clip-haley-heynderickx-2018.webp', 45],
    'The Brothers Comatose|2015': ['i/clip/clip-the-brothers-comatose-2015.webp', 47],
    'Hiss Golden Messenger|2014': ['i/clip/clip-hiss-golden-messenger-2014.webp', 55],
    'Martha Scanlan|2019': ['i/clip/clip-martha-scanlan-2019.webp', 47],
    'Sons of Kemet|2022': ['i/clip/clip-sons-of-kemet-2022.webp', 58],
    'S.G. Goodman|2022': ['i/clip/clip-s-g-goodman-2022.webp', 52],
    'TV Priest|2022': ['i/clip/clip-tv-priest-2022.webp', 42],
    'Sampa The Great|2022': ['i/clip/clip-sampa-the-great-2022.webp', 36],
    'Fruit Bats|2025': ['i/clip/clip-fruit-bats-2025.webp', 40],
    'Valerie June|2022': ['i/clip/clip-valerie-june-2022.webp', 32],
    'Revival Season|2025': ['i/clip/clip-revival-season-2025.webp', 55],
    'Being Dead|2025': ['i/clip/clip-being-dead-2025.webp', 50],
    '79rs Gang|2022': ['i/clip/clip-79rs-gang-2022.webp', 40],
    'Kassi Valazza|2022': ['i/clip/clip-kassi-valazza-2022.webp', 40],
    'Jake Xerxes Fussell|2022': ['i/clip/clip-jake-xerxes-fussell-2022.webp', 36],
    'Deeper|2022': ['i/clip/clip-deeper-2022.webp', 33],
    'Michael Rault|2022': ['i/clip/clip-michael-rault-2022.webp', 42],
    'The Onlies|2022': ['i/clip/clip-the-onlies-2022.webp', 46],
    'FEELS|2022': ['i/clip/clip-feels-2022.webp', 50],
    'Nathaniel Rateliff & The Night Sweats|2019': ['i/clip/clip-nathaniel-rateliff-the-night-sweats-2019.webp', 68],
  }; /* Zale Nov 23 15:21: each card shows a catalog performance photo (same year, same stage) with the performer centered: [file, performer center in percent of the photo's width] */
  var CLIPD = null,
    CLIPS = {},
    CLV = {
      woods: ['Woods', 'Woods Stage'],
      paddock: ['Paddock'],
      cherryhill: ['Cherry Hill'],
      grove: ['Grove'],
      windmill: ['Windmill'],
      galaxy: ['Galaxy Barn'],
      lucky: ['Lucky Barn'],
    };
  function clipSets() {
    if (CLIPD === D) return CLIPS;
    CLIPD = D;
    CLIPS = {};
    var pool = [];
    try {
      pool = window.__pkArchPool ? window.__pkArchPool() : [];
    } catch (e) {
      pool = [];
    }
    var M = {};
    pool.forEach(function (a) {
      if (a && a.cat === 'music' && !M[a.n]) M[a.n] = a;
    });
    var skip = {};
    try {
      bandList().forEach(function (b) {
        skip[b.n] = 1;
      });
    } catch (e) {}
    var V = (D && D.videos) || [];
    var USED = {}; /* an act plays on one place's card only; the big rooms choose first */
    ['woods', 'galaxy', 'lucky', 'cherryhill', 'paddock', 'grove', 'windmill'].forEach(function (k) {
      var by = {};
      V.forEach(function (x) {
        if (CLV[k].indexOf(x.vn) < 0 || x.s === 'Full set' || x.cad || x.f || x.nonact || !M[x.a] || skip[x.a])
          return; /* Zale Nov 23 15:06: never a full set or an A Concert A Day clip */
        var fk = x.a + '|' + x.y,
          ph = CLIPPH[fk];
        if (!ph) return;
        var u = x.vm
          ? 'https://vimeo.com/' + x.vm + (x.vh ? '/' + x.vh : '')
          : /^[\w-]{11}$/.test(x.id || '')
            ? 'https://www.youtube.com/watch?v=' + x.id
            : '';
        if (!u) return;
        var o = by[x.a];
        if (!o || x.y > o.y)
          by[x.a] = {
            u: !!USED[x.a],
            a: x.a,
            y: x.y,
            vu: u,
            i: ph[0],
            p: '50% 25%',
            g: M[x.a].g || '',
            m: M[x.a].m || 0,
          };
      });
      var L = Object.keys(by)
        .map(function (n) {
          return by[n];
        })
        .sort(function (a, b) {
          return b.m - a.m;
        });
      var N = L.length >= 8 ? 5 : L.length >= 3 ? 3 : 0,
        out = [],
        gc = {};
      L.forEach(function (c) {
        if (out.length < N && !c.u && (!out.length || out[out.length - 1].g !== c.g) && (gc[c.g] || 0) < 2) {
          out.push(c);
          gc[c.g] = (gc[c.g] || 0) + 1;
        }
      });
      L.forEach(function (c) {
        if (out.length < N && out.indexOf(c) < 0 && (!out.length || out[out.length - 1].g !== c.g)) out.push(c);
      });
      if (out.length >= 3) {
        CLIPS[k] = out;
        out.forEach(function (c) {
          USED[c.a] = 1;
        });
      }
    });
    return CLIPS;
  }
  window.__pkClipSets = function () {
    return clipSets();
  }; /* for Site QA: the clips each Music place plays */

  /* Zale Nov 24 00:16: Summer camp is a card row in the Tickets pattern. One experience at a time; the row turns by itself inside that experience only.
     Card = place icon and name (and the year, only when real) in the corner, a title for what is in the photo, one short line; the play ring only where there is a video. */
  var XCT =
    window.pkXc
      .XCT; /* Copy Review summer_camp_cards_nov24_draft2 (Dropbox 22:42 UTC) + summer_camp_cards_changes_nov24_draft1 + changes2_nov24_draft1 */
  var XWN = [
    [
      'grove',
      2025,
      'The Fractal Forest',
      'Interlocking frames climb above the stage with tendrils, like ferns, branches and snowflakes growing toward the treetops.',
    ],
    [
      'grove',
      2026,
      'Unknown Relics',
      'Strange, weathered monuments wait in the woods, a Gate and an Altar, ready to be explored and investigated.',
    ],
    [
      'cherryhill',
      2025,
      'The Water Serpent',
      'A serpentine fir stage circles the audience, hung with burlap strips that glow like trout gills at night.',
    ],
    [
      'cherryhill',
      2026,
      'Net-Woven Ocean',
      'Old fishing nets hang in cylinders from tall towers, catching the light behind every performer.',
    ],
    [
      'windmill',
      2025,
      'Afrofuturist Portal',
      'Kente-cloth patterns mark the entrance portals, and Afrofuturist motifs carry through the bar, booths, stage and DJ area.',
    ],
    [
      'woods',
      2026,
      'The Woven Forest Cathedral',
      'Built fresh from branches and sticks gathered in the forest, and rewoven into a new shape every year.',
    ],
    [
      'paddock',
      2026,
      'Synthesis',
      'A stage drawn from skatepark movement, built as a kit of parts meant for a Portland skatepark.',
    ],
    [
      'windmill',
      2026,
      'One Neighborhood, Many Hands',
      'Picnic tables, planters and painted furniture modules become the booths, bar, seating and stage.',
    ],
    [
      'galaxy',
      2026,
      'The Historic Heart',
      "The barn joined as a stage in Pickathon's first year at the farm: cool by day, loud after dark.",
    ],
    [
      'lucky',
      2026,
      'Kaleidoscope City',
      'Modular structures link, split and multiply like living cells, giving shade and comfort.',
    ],
    [
      'courtyard',
      2026,
      'The Social Center',
      'Two giant water lilies of layered lumber, with a DJ playing from inside one.',
    ],
    [
      'refuge',
      2026,
      'Coming Home',
      'Walk a farmstead, a Mt. Hood forest and the high desert to reach a coast shower village.',
    ],
    [
      'market',
      2026,
      'Mountains of Sound',
      'A tall round pavilion of 120 timber frames, inspired by Wizard Island at Crater Lake.',
    ],
    [
      'coyote',
      2026,
      "Captain Coyote's Frog Bog",
      'A bog of frogs, cattails, lily pads and nurse logs, built for kids and the frog mascot.',
    ],
    [
      'curation',
      2026,
      'Come to the Table',
      'Find the hidden table beside the creek: five gatherings where a chef cooks and Pickathon artists join you.',
    ],
    [
      'farmhouse',
      2026,
      'Rooted in Place',
      'Skatepark parts become entry archways, story poles and a busking stage, a love letter to Portland.',
    ],
    [
      'orchard',
      2026,
      'Rooted in Place',
      'Outdoor rooms strung with lights, built from the same skatepark parts as the Farmhouse.',
    ],
    [
      'farmhouse',
      2025,
      'UPSTREAM | DOWNSTREAM',
      'A sinuous spine of timber and fabric, twin paths of lift and descent, mirroring the flow of salmon.',
    ],
    [
      'courtyard',
      2025,
      'Gravity Pool',
      'A massive arching structure that looks like a celestial creature swimming through space.',
    ],
    [
      'market',
      2025,
      'Mountains of Sound',
      'Walk through sculpted Mt. Hood, Mt. St. Helens and Mt. Adams, with the tallest peak a DJ stage.',
    ],
    [
      'coyote',
      2025,
      'Coyote Cove',
      'An Oregon Coast estuary where the youngest coyote pups guide the salmon back upstream.',
    ],
    [
      'lucky',
      2025,
      'Bramble',
      'An installation beside the Lucky Barn, its materials planned for shelter bike corrals and housing.',
    ],
    [
      'paddock',
      2025,
      'Timbre Grove',
      "A pulsating forest of light and sound, designed by the architects of Portland's airport.",
    ],
  ]; /* Copy Review wonders_cards_2025_2026 + 2026_rest + 2025_rest + changes3 (Nov 24). EVERY place keeps its Wonders card, Galaxy Barn, Curation, Woods and Orchard included (Zale Nov 24 14:00, design_neighborhoods-49, and Nov 24 16:22) */
  var XCS = {
    Music: 'Most festivals book the names you already know. We book the ones you’re about to.',
    Architecture:
      'Step into an architectural wonderland, built by hand into the forest. When it’s over, it all finds a new home.',
    Family: 'This isn’t a festival your kids put up with. They get a camp of their own in the woods.',
    Wellness: 'Four days of music, and you’ll go home rested. Morning yoga under the firs, trails and quiet corners.',
    Food: 'Skip the food-truck line. Sit down at a long table with a chef and a band.',
    Drinks: 'Local beer, a cocktail, a good coffee, and you never have to leave the music to get one.',
    Camping: 'No parking-lot campground. Your tent goes under giant firs, a short walk from the music.',
    DJs: 'The headliner ends. The woods don’t. Dance under the trees long after.',
    Art: 'After dark, the forest lights up with art you stumble onto around every bend.',
    Comedy: 'Touring comics in a barn small enough to heckle back.',
    Literary: 'Stories and poems read aloud under the trees. Bring nothing but time.',
    Craft: 'Take home something made by hand, by the person who made it.',
  };

  var XCP = window.pkXc.XCP; /* Nov 24: activity photos from the catalog (Coyote, Refuge), by card title */
  function xcWonder(k) {
    var h = D.hoods[k] || {},
      pb = (h.pb || []).slice().sort(function (a, b) {
        return +b.y - +a.y;
      })[0],
      by = h.by || {},
      yk = Object.keys(by).sort().pop();
    var cut = function (x) {
      x = String(x || '')
        .replace(/\s+/g, ' ')
        .trim();
      if (x.length <= 150) return x;
      var m = x.slice(0, 150).match(/^(.*[.!?])\s/);
      return m ? m[1] : x.slice(0, 147).replace(/\s\S*$/, '') + '…';
    };
    if (yk && (!pb || +yk >= +pb.y) && by[yk].t) return { t: by[yk].t, y: yk, d: cut((by[yk].d || [])[0]) };
    if (pb && pb.b) return { t: pb.b, y: String(pb.y), d: cut(pb.d) };
    return null;
  }
  var XML = {
    'Nathaniel Rateliff & The Night Sweats':
      'A Denver folk songwriter whose Night Sweats debut on Stax went gold in 2017.',
    'Black Pumas': 'Within three years, the Austin duo was up for Best New Artist, then Album and Record of the Year.',
    Thundercat:
      'A six-string bass virtuoso with cosmic humor; his 2026 album Distracted brought a North American tour.',
    'Charley Crockett':
      'A former street busker turned country-blues bandleader; Clovis was nominated for a 2027 Grammy.',
    'Mac DeMarco': 'Jangly slacker pop that traveled; a Juno nomination for Breakthrough Artist came the next year.',
    'Viagra Boys':
      'A Stockholm band fronted by an American, now releasing albums on its own Shrimptech Enterprises label.',
    'Courtney Barnett': 'She wrote Creature of Habit after moving to Los Angeles, and it drew a 2026 ARIA nomination.',
    'Margo Price': 'Hard Headed Woman, in 2025, earned two Grammy nominations and sent her touring theaters into 2026.',
    'Sweet Spirit':
      "Austin's Sabrina Ellis fronts Sweet Spirit and A Giant Dog; Trinidad, their Merge album, came in 2020.",
    Foxygen:
      'Two Westlake Village friends; Fuse TV called them a must-see SXSW act after their 2013 Swift-produced album.',
    'Sierra Hull': "Twice the IBMA's top mandolinist, and a 2026 Best Bluegrass Album nominee for A Tip Toe High Wire.",
    'Lido Pimienta': 'Her Anti- album Miss Colombia was nominated for both a Grammy and a Latin Grammy.',
    'Andy Shauf':
      'Juno-nominated for Breakthrough Artist in 2017; The Party returned in 2026 as a double-vinyl anniversary edition.',
    'Dan Deacon': 'He now scores film and television; Mystic Familiar came in 2020, Gliss Riffer on Domino in 2015.',
    'Haley Heynderickx': 'A Forest Grove singer who learned in church; What of Our Nature came on Fat Possum in 2025.',
    'Sons of Kemet':
      'A London quartet led by Shabaka Hutchings, with tuba and two drummers, that ended its run in 2022.',
    'S.G. Goodman':
      'From Hickman, Kentucky, she wrote Teeth Marks for Verve Forecast, then Planting by the Signs in 2025.',
    'TV Priest': 'A London post-punk quartet that signed to Sub Pop after one gig, played in an industrial freezer.',
    'Sampa The Great':
      'Born in Zambia and raised in Botswana, she toured North America that spring; Nu Zamrock followed in 2026.',
    'Fruit Bats': "Eric D. Johnson's band since 1997, and he has Grammy nominations with Bonny Light Horseman.",
    'Valerie June':
      "The Moon and Stars made twelve year-end lists and was nominated for Americana's Album of the Year.",
    '79rs Gang': 'Mardi Gras Indian funk of drums and chants; Expect the Unexpected came out in 2020.',
    'Kassi Valazza': 'Dear Dead Days was written in Portland in 2019; From Newman Street came on Loose in 2025.',
    'Jake Xerxes Fussell':
      'A North Carolina folklorist-guitarist who finds old songs and plays them his own hushed way.',
    'Michael Rault':
      'A Canadian songwriter of warm, retro pop; Exclaim called his 2018 album a paean to nocturnal renewal.',
    'The Onlies':
      'Four old-time friends from Seattle and Lexington, Virginia; You Climb the Mountain came out in 2025.',
    FEELS: 'The Los Angeles band cut its self-titled debut with Ty Segall in one day-long session.',
  }; /* Copy Review music_row_lines_nov24_draft1.csv: one line per Music act, none repeating Before they were big */
  var XWP = {
    'cherryhill|2025': ['i/xw/cherryhill-2025.webp', '50% 50%'],
    'cherryhill|2026': ['i/xw/cherryhill-2026.webp', '55% 40%'],
    'courtyard|2025': ['i/xw/courtyard-2025.webp', '50% 50%'],
    'courtyard|2026': ['i/xw/courtyard-2026.webp', '55% 50%'],
    'coyote|2025': ['i/xw/coyote-2025.webp', '45% 50%'],
    'coyote|2026': ['i/xw/coyote-2026.webp', '50% 50%'],
    'farmhouse|2025': ['i/xw/farmhouse-2025.webp', '50% 40%'],
    'grove|2026': ['i/xw/grove-2026.webp', '45% 50%'],
    'woods|2026': ['i/xw/woods-2026.webp', '50% 50%'],
    'galaxy|2026': ['i/xw/galaxy-2026.webp', '50% 50%'],
    'curation|2026': ['i/xw/curation-2026.webp', '38% 50%'],
    'farmhouse|2026': ['i/xw/farmhouse-2026.webp', '50% 45%'],
    'orchard|2026': ['i/xw/orchard-2026.webp', '55% 40%'],
    'lucky|2025': ['i/xw/lucky-2025.webp', '50% 50%'],
    'lucky|2026': ['i/xw/lucky-2026.webp', '50% 50%'],
    'market|2026': ['i/xw/market-2026.webp', '55% 40%'],
    'paddock|2025': ['i/xw/paddock-2025.webp', '50% 50%'],
    'paddock|2026': ['i/xw/paddock-2026.webp', '55% 40%'],
    'refuge|2026': ['i/xw/refuge-2026.webp', '50% 50%'],
    'windmill|2025': ['i/xw/windmill-2025.webp', '50% 40%'],
    'windmill|2026': ['i/xw/windmill-2026.webp', '50% 50%'],
  }; /* Wonders build photos picked from the photo catalog (shot_type architecture, neighborhood, year; night first), Nov 24 15:40; picks in Dropbox _catalogs/Claude outputs/xw/picks.json */
  var XHOLD =
    window.pkXc
      .XHOLD; /* Nov 24 15:20: archery and massage wait for photos; the rest are not confirmed by Festival History (Brew Crew no source, no Windmill wellness, typewriter and storytime not found); words stay in XCT */ /* Copy Review, Nov 24 01:20: hold until a photo (archery) and Festival History's confirmation plus a photo (massage) exist */
  /* Zale Nov 28 (mockup): step 2 as ONE mixed row, one card per experience, no tabs, no Music (step 1 has the bands). Order set for impact: night and day, big and small, alternate. Ends with The Farm. */
  /* Zale Nov 28 (mockup): step 2 as ONE mixed row, one card per experience, no tabs. Each card: the label says the experience and how many places have it,
     the photo and title are one visceral moment, the line is a guide-style sweep of everything in that experience (draft words; Copy Review to finish).
     "Architecture" is the label here (Zale Nov 28, replacing "Wonders" in this row). Music is in the row but not first. Ends with The Farm. */
  /* Zale Nov 28 15:43: the EXPERIENCE is the card's title; the line says, viscerally, what it is and how many places have it; photo is the hero moment. Draft words, Copy Review to finish. */
  var XMIX = [
    /* lines: Copy Review, home_step2_cards_dec01_draft2.csv (design_home-88): most unusual first (Zale Dec 2 19:48); the intro lines carry the day; Architecture and Art are one visitor card, Art (design_neighborhoods-77) */
    [
      'Architecture',
      '@i/xp6-art.jpg|34% 44%' /* Dec 20 (Zale 20:59, design_studio-877): PHO-0041304 Andy Meeks, Market 2026, Zale 5 */,
      'Art',
      'Every neighborhood built by hand, from branches to old nets.',
    ],
    [
      'Food',
      '@i/xp4-food-curation.jpg|50% 45%' /* PHO-0039569, Zale 5; he liked it over the seated Curation shot (Dec 10 17:12) */,
      'Food',
      'Northwest kitchens and chef-and-artist dinners by the creek.',
    ],
    [
      'Music',
      '@i/xp6-music.jpg|45% 40%' /* PHO-0014792 Mark Stein, Sampa The Great at the Woods 2022, Zale 5 */,
      'Music',
      'Stages in the forest, old barns, a meadow facing Mt. Hood.',
    ],
    [
      'Family',
      '@i/xp6-family.jpg|27% 26%' /* PHO-0016388 Todd Stern, Coyote 2022, Zale 5 */,
      'Family',
      'Kids get their own festival: a stage, forts, puppet parade.',
    ],
    [
      'Wellness',
      '@i/xp8-wellness.jpg|54% 38%' /* Dec 24 (Zale 19:20: tall frames get tall photos): PHO-0033574 Brooke Hoyer, The Refuge 2025, a tall shot from his draft7 picks */,
      'Wellness',
      'Barn yoga, a sound bath, a cedar shower before the music.',
    ],
    [
      'DJs',
      '@i/xp6-djs.jpg|73% 68%' /* PHO-0044071 Jaime Delacruz, Windmill 2026, Zale 5 */,
      'DJs',
      'Dancing between the bands, and long after the last one.',
    ],
    [
      'Camping',
      '@i/xp8-camping.jpg|57% 48%' /* Dec 24: PHO-0046636 Risa Scott, Lush Camp 2026, a tall shot from his draft7 picks */,
      'Camping',
      'Tents under giant ferns or up the hill, near the music.',
    ],
  ];
  /* Dec 15: card lines from Copy Review (copy_review-159, 60 characters or fewer so they fit three lines on every phone; Zale's pick); lead from copy_review-137 */
  var XINTRO_D = 'Not a field with rented stages. A forest town, built by hand.';
  var XINTRO = [
    'Not a field with rented stages. A place built by hand in a forest, yours all weekend.',
    'Yoga in a barn in the morning, a new band by noon, dinner by the creek, dancing under lights at night.',
  ];
  function xcN(e) {
    var A = e === 'Architecture' ? xpArch() : xpList(e);
    return A.filter(function (k) {
      return k !== 'trails' && D.hoods[k];
    });
  }
  function xcMix() {
    var out = [],
      sv = XPF,
      arch;
    XPF = 'Architecture';
    try {
      arch = xcCards();
    } finally {
      XPF = sv;
    }
    XMIX.forEach(function (m) {
      var e = m[0],
        c = null,
        N = xcN(e);
      if (m[1].charAt(0) === '@') {
        var ip = m[1].slice(1).split('|');
        c = { k: N[0] || 'woods', t: m[2], y: '', b: '', img: ip[0], pos: ip[1] || '50% 40%' };
      } else if (e === 'Architecture') {
        var a = arch.filter(function (r) {
          return r.k === m[1];
        })[0];
        if (a) {
          c = {};
          for (var q in a) c[q] = a[q];
          c.y = '';
        }
      } else {
        var T = XCT[e] || {};
        Object.keys(T).forEach(function (k) {
          (T[k] || []).forEach(function (r) {
            if (!c && r[0] === m[1] && !XHOLD[r[0]] && D.hoods[k]) {
              var P = XCP[r[0]],
                z = xpSet(k)[0] || { i: '', p: '' };
              c = { k: k, t: r[0], y: '', b: r[1], img: P ? P[0] : z.i, pos: P ? P[1] : z.p || '50% 40%' };
            }
          });
        });
      }
      if (c && c.img) {
        c.xe = e;
        if (m[2]) c.t = m[2];
        if (m[3]) c.b = m[3];
        c.xn = N.length > 1 ? N.length + ' neighborhoods' : (D.hoods[c.k] || {}).n || '';
        out.push(c);
      }
    });
    out.push({
      k: '__farm',
      lab: 'The Farm',
      t: 'See It All',
      y: '',
      b: 'Every neighborhood and everything to do, on one map.', /* copy_review-183 */
      img: 'farmmap/home-map-trails.webp',
      pos: '50% 30%',
    });
    return out;
  }
  function xcCards() {
    var out = [],
      x = XPF;
    if (x === '__mix') return xcMix();
    if (x === 'Music') {
      var CS = clipSets(),
        ks = Object.keys(CS),
        i,
        j;
      for (j = 0; j < 6; j++)
        for (i = 0; i < ks.length; i++) {
          var c = CS[ks[i]][j];
          if (c && out.length < 12) {
            var pl = (window.__pkArchPool ? window.__pkArchPool() : []).filter(function (q) {
              return q && q.n === c.a;
            })[0];
            out.push({
              k: ks[i],
              t: c.a,
              y: String(c.y),
              b: XML[c.a] || (pl && pl.line) || '',
              img: c.i,
              pos: '50% 30%',
              vu: c.vu,
              tall: 1,
            });
          }
        }
      return out;
    }
    if (x === 'Architecture') {
      var WL = [];
      ROT.forEach(function (k) {
        var w = xcWonder(k),
          cr = XWN.filter(function (r) {
            return r[0] === k;
          }).sort(function (a, b) {
            return b[1] - a[1];
          }); /* the newest build first: the live data may be newer than Copy Review's file */
      });
      XWN.forEach(function (r) {
        WL.push({ k: r[0], y: r[1], t: r[2], b: r[3] });
      });
      WL.sort(function (a, b) {
        return b.y - a.y || ROT.indexOf(a.k) - ROT.indexOf(b.k);
      });
      WL.forEach(function (c) {
        var H = D.hoods[c.k];
        if (!H || out.length >= 24) return;
        var wp = XWP[c.k + '|' + c.y],
          im = wp
            ? wp[0]
            : (H.hy || {})[c.y] ||
              (
                (H.hr || []).filter(function (r) {
                  return +r.y === c.y;
                })[0] || {}
              ).i,
          z = xpSet(c.k)[0] || { i: '', p: '' };
        out.push({
          k: c.k,
          t: c.t,
          y: im ? String(c.y) : '',
          b: c.b,
          img: im || z.i,
          pos: wp ? wp[1] : im ? '50% 45%' : z.p || '50% 40%',
        });
      });
      out.push({
        k: '__build',
        lab: 'Build with Pickathon',
        t: 'Build the Next One',
        y: '',
        b: 'Leading architects design it. Thousands see it at Pickathon. Then it goes to work at your place, for years.',
        img: 'i/xc/build.webp',
        pos: '45% 45%',
      }); /* always-open call for builders (Zale, Nov 24 15:00); words from the Build page hero */
      return out;
    }
    var A = ROT.filter(function (k) {
      return k === 'trails'
        ? x === 'Wellness'
        : D.hoods[k] &&
            (hoodSet(k).length ||
              ((XCT[x] || {})[k] || []).some(function (c) {
                return XCP[c[0]] && !XHOLD[c[0]];
              }));
    });
    A.forEach(function (k) {
      var H = D.hoods[k],
        z = xpSet(k)[0] || { i: '', p: '' },
        t = '',
        y = '',
        b = (XPB[x] || {})[k] || '',
        q = ((XCT[x] || {})[k] || []).filter(function (c) {
          return !XHOLD[c[0]];
        }),
        held = ((XCT[x] || {})[k] || []).length && !q.length;
      if (x === 'Architecture') return;
      if (q && q.length) {
        t = q[0][0];
        b = q[0][1];
      }
      var ZS = xpSet(k),
        ac = q.length && (q.length > 1 || XCP[q[0][0]]) ? q : null;
      if (ac) {
        ac.filter(function (c) {
          return !XHOLD[c[0]];
        }).forEach(function (c, j) {
          var zz = ZS[j % Math.max(1, ZS.length)] || z,
            P = XCP[c[0]];
          out.push({ k: k, t: c[0], y: '', b: c[1], img: P ? P[0] : zz.i, pos: P ? P[1] : zz.p || '50% 40%' });
        });
        return;
      }
      if (held || (!b && !t)) return;
      out.push({ k: k, t: t, y: y, b: b, img: z.i, pos: z.p || '50% 40%' });
    });
    return out;
  }
  function xcDraw() {
    var box = root && $('[data-h2="xcards"]', root);
    if (!box || !D || !D.hoods || !ROT.length) return;
    xpWordsIn();
    var key = XPF + '|' + ROT.join();
    if (box._k === key) return;
    box._k = key;
    var L = xcCards(),
      ln = $('[data-h2="xcl"]', root);
    if (ln) ln.textContent = XCS[XPF] || '';
    box.innerHTML = L.map(function (c, i) {
      var H = D.hoods[c.k] || { n: c.lab || '' },
        ic = c.lab ? '' : H.icw || 'ic2/' + c.k + '.png';
      return (
        '<article class="h2-xcc" role="listitem"><button type="button" class="h2-xcb2" data-h2="xcard" data-i="' +
        i +
        '" data-h="' +
        c.k +
        '" aria-label="' +
        esc(
          c.vu
            ? 'Watch ' + c.t + ' at ' + (H.n || '') + ', Pickathon ' + c.y
            : (c.t ? c.t + ', ' : '') + (H.n || '') + '. Open its page'
        ) +
        '">' +
        '<img class="h2-xci2" ' +
        (/^i\/xp[468]-/.test(c.img)
          ? 'src="' +
            BLANK +
            '" data-near-src="' +
            esc(c.img) +
            '" data-near="' +
            esc(c.img.replace(/^i\/(.*)\.jpg$/, 'i/hl/$1-720.webp 720w, i/hl/$1-1080.webp 1080w')) +
            '" sizes="(min-width:1200px) 380px, (min-width:600px) 80vw, 84vw"'
          : 'src="' + esc(c.img) + '" loading="lazy"') +
        ' alt="" decoding="async" style="object-position:' +
        esc(c.pos) +
        '"><span class="h2-xsh"></span>' +
        (c.xe
          ? ''
          : '<span class="h2-xwh">' +
            (ic ? '<img src="' + esc(ic) + '" alt="" width="26" height="26">' : '') +
            esc(H.n || '') +
            '' +
            '</span>') +
        (c.vu ? '<span class="h2-xrg" aria-hidden="true"></span>' : '') +
        '<span class="h2-xlo">' +
        (c.t
          ? '<span class="h2-d h2-xt' +
            (c.t.length > 21 ? ' h2-xtl' : '') +
            (c.xe ? ' h2-xtm' + (c.t.length > 9 ? ' h2-xtw' : '') : '') +
            '">' +
            (c.xe ? xpIc(c.t === 'Art' ? 'Art' : c.xe) : '') +
            '<span>' +
            esc(c.t) +
            '</span>' +
            (c.y ? '<b class="h2-xy">' + esc(c.y) + '</b>' : '') +
            '</span>'
          : '') +
        (c.b ? '<span class="h2-xb2">' + esc(c.b) + '</span>' : '') +
        /* Dec 21 (Zale 18:02, design_studio-1040): each slide says where the tap goes */
        (c.xe || c.k === '__farm'
          ? '<span class="h2-xgo">' + (c.k === '__farm' ? 'Open the Farm map' : 'See it on the Farm') + ' ' + CHEV + '</span>'
          : '') +
        '</span></button></article>'
      );
    }).join('');
    box._L = L;
    nearLoad(box);
    box.scrollLeft = 0;
    var dt = $('[data-h2="xcdots"]', root);
    if (dt)
      dt.innerHTML = L.map(function (c, i) {
        return '<i' + (i ? '' : ' class="on"') + '></i>';
      }).join('');
    xcInit(box);
    xcMatch();
    setTimeout(xcMatch, 700);
    setTimeout(xcMatch, 2000);
  }
  /* Zale Nov 28: experience cards take the same size as the Before they were big cards, so both steps swipe the same */
  function xcMatch() {
    var bx = root && $('[data-h2="xcards"]', root),
      bf = root && $('.h2-s5 .h2-cc', root);
    if (!bx || !bf) return;
    var r = bf.getBoundingClientRect();
    if (!r.width) return;
    bx.style.setProperty('--mw', Math.round(r.width) + 'px');
    bx.style.setProperty('--mh', Math.round(r.height) + 'px');
    bx.classList.add('m-on');
  }
  window.addEventListener('resize', function () {
    setTimeout(xcMatch, 120);
  });
  function xcStep(box, d) {
    var C = box.children,
      i = 0,
      j;
    if (!C.length) return;
    for (j = 0; j < C.length; j++) if (C[j].offsetLeft - box.offsetLeft <= box.scrollLeft + 8) i = j;
    i += d;
    var end = box.scrollLeft + box.clientWidth >= box.scrollWidth - 4;
    if (i >= C.length || (d > 0 && end)) i = 0;
    if (i < 0) i = C.length - 1;
    try {
      box.scrollTo({ left: C[i].offsetLeft - box.offsetLeft, behavior: reduced() ? 'auto' : 'smooth' });
    } catch (e) {
      box.scrollLeft = C[i].offsetLeft - box.offsetLeft;
    }
  }
  function xcInit(box) {
    if (box._i) return;
    box._i = 1;
    var hold = 0,
      vis = true;
    ['pointerdown', 'touchstart', 'wheel', 'focusin', 'mouseenter'].forEach(function (ev) {
      box.parentNode.addEventListener(
        ev,
        function () {
          hold = Date.now() + (ev === 'mouseenter' ? 4000 : 12000);
        },
        { passive: true }
      );
    });
    box.parentNode.addEventListener('mouseleave', function () {
      hold = Date.now() + 3000;
    });
    try {
      new IntersectionObserver(
        function (e) {
          vis = e[0].isIntersecting;
        },
        { threshold: 0.4 }
      ).observe(box);
    } catch (e) {}
    box.addEventListener(
      'scroll',
      function () {
        var C = box.children,
          i = 0,
          j;
        for (j = 0; j < C.length; j++) if (C[j].offsetLeft - box.offsetLeft <= box.scrollLeft + 8) i = j;
        if (box.scrollLeft + box.clientWidth >= box.scrollWidth - 4) i = C.length - 1;
        $$('.h2-xcd2 i', root).forEach(function (d, k) {
          d.classList.toggle('on', k === i);
        });
      },
      { passive: true }
    );
    setInterval(function () {
      if (document.hidden || !vis || reduced() || Date.now() < hold || !box.isConnected) return;
      xcStep(box, 1);
    }, 5500);
  }
  function clipTag(x) {
    return x && x.vu
      ? '<b' + (x.a.length > 22 ? ' class="lg"' : '') + '>' + esc(x.a) + '</b> <i>' + esc(x.y) + '</i>'
      : '';
  } /* Zale Nov 23 15:21: the artist and year take the top line (where 'Music · Stage neighborhood' was); the neighborhood name stays below */
  function clipHtml(x, k) {
    var on = !!(x && x.vu);
    return (
      '<span class="h2-hcs"' +
      (on ? '' : ' hidden') +
      '></span><span class="h2-hcl"' +
      (on ? '' : ' hidden') +
      '>' +
      clipTag(x) +
      '</span><button type="button" class="h2-hpl" data-h2="hplay" data-h="' +
      k +
      '" aria-label="' +
      (on ? esc('Play ' + x.a + ', Pickathon ' + x.y) : 'Play') +
      '"' +
      (on ? '' : ' hidden') +
      '></button>'
    );
  }
  function clipSync(c, x) {
    var l = c.querySelector('.h2-hcl'),
      sc = c.querySelector('.h2-hcs'),
      b = c.querySelector('.h2-hpl');
    if (!l || !b) return;
    var on = !!(x && x.vu);
    l.hidden = !on;
    b.hidden = !on;
    if (sc) sc.hidden = !on;
    if (on) {
      l.innerHTML = clipTag(x);
      b.setAttribute('aria-label', 'Play ' + x.a + ', Pickathon ' + x.y);
    }
  }
  /* centers the performer in the tall card: object-position from the performer's center and the photo's real size in the card */
  function clipFit(im) {
    var c = parseFloat(im.getAttribute('data-cx')),
      p = im.parentNode;
    if (!c || !p || !im.naturalWidth || !p.clientWidth || !p.clientHeight) return;
    var s = Math.max(p.clientWidth / im.naturalWidth, p.clientHeight / im.naturalHeight),
      W = im.naturalWidth * s,
      cw = p.clientWidth;
    im.style.objectPosition =
      (W > cw + 1 ? Math.max(0, Math.min(100, (((c / 100) * W - cw / 2) / (W - cw)) * 100)) : 50) + '% 40%';
  }
  function clipFitAll() {
    $$('.h2-hci[data-cx]', root).forEach(clipFit);
  }
  try {
    window.addEventListener('resize', function () {
      clearTimeout(clipFitAll._t);
      clipFitAll._t = setTimeout(function () {
        try {
          clipFitAll();
        } catch (e) {}
      }, 200);
    });
  } catch (e) {}
  function xpSet(k) {
    if (k === 'trails')
      return [
        { i: 'farmmap/home-map-trails.webp', p: '50% 22%' },
        { i: 'i/xp2-trails-1.jpg', p: '50% 50%' },
        { i: 'i/xp2-trails-2.jpg', p: '50% 50%' },
        { i: 'i/xp2-trails-3.jpg', p: '50% 50%' },
      ];
    if (XPF === 'Music') {
      var CS = clipSets();
      if (CS[k]) return CS[k];
    }
    var h = XPH[XPF] && XPH[XPF][k],
      A = [];
    if (h)
      (Array.isArray(h) ? h : [h]).forEach(function (z) {
        A.push(typeof z === 'string' ? { i: z, p: '50% 50%' } : z);
      });
    if (A.length >= 3) return A.slice(0, 5);
    return A.concat(hoodSet(k)).slice(0, 5);
  }
  function xpTrails() {
    if (D && D.hoods && !D.hoods.trails)
      D.hoods.trails = {
        n: 'The Trails',
        k: 'around',
        t: 'Almost four miles of forest trails',
        ic: 'i/xp-map.svg',
        icw: 'i/xp-map-w.svg',
        amk: [],
      };
  }
  function xpList(t) {
    if (t === 'Wellness') xpTrails();
    if (XPL[t])
      return XPL[t].filter(function (k) {
        return D.hoods[k] && (k === 'trails' || hoodSet(k).length);
      });
    var src = t === 'Architecture' ? ROT0 : ALLH;
    return src
      .filter(function (k) {
        return D.hoods[k] && hoodSet(k).length && xpOf(k)[t];
      })
      .sort(function (a, b) {
        var x = XPH[t] || {};
        return (x[b] ? 1 : 0) - (x[a] ? 1 : 0);
      });
  }

  /* Zale Nov 18 23:16: one-color place icons; the place on the center card glows; tap another to swing the carousel there, tap the glowing one to open it */
  var XIC = {
    cherryhill: 1,
    courtyard: 1,
    coyote: 1,
    curation: 1,
    farmhouse: 1,
    galaxy: 1,
    grove: 1,
    lucky: 1,
    lushcamp: 1,
    market: 1,
    orchard: 1,
    paddock: 1,
    quailtrail: 1,
    refuge: 1,
    southcamp: 1,
    welcomelot: 1,
    wildcamp: 1,
    willowcamp: 1,
    windmill: 1,
    woods: 1,
  };

  function xpGo(r, k) {
    var m = ccMid(r).i,
      best = -1,
      bd = 1e9;
    for (var n = 0; n < r.children.length; n++) {
      if (r.children[n].getAttribute('data-h') === k && Math.abs(n - m) < bd) {
        bd = Math.abs(n - m);
        best = n;
      }
    }
    if (best < 0) return;
    var C = r.children[best];
    r.scrollTo({ left: C.offsetLeft - (r.clientWidth - C.offsetWidth) / 2, behavior: 'smooth' });
  }

  /* Silent preview on the centered "before they're big" card (Zale, Dec 7 00:40, design_lineup_artist-155): only the centered card moves,
     muted, behind its then-and-now line; side cards stay photos; tap plays the song with sound as before. Reduced motion or data saver: photo.
     Clips: Video Catalog's previews (same song the card plays), served from v/pv/. Only the centered clip loads. */
  /* Video Catalog's Home loops (video_catalog-67/-68, Dec 7): 3 s, 4:5, cut from the same video the card plays (Leon and Tyler from 40% so they differ from Watch) */
  /* Zale Dec 7 06:45: a card moves only if its loop is as tight and sharp as its photo. Passed: these six. Waiting on recuts (video_catalog, design_home-128): Black Pumas, Khruangbin, Big Thief, Billy Strings, Leon Bridges, Kamasi Washington, Thee Sacred Souls, Gregory Alan Isakov. */
  /* Loops only where cut from the card's own (stage) video and as good as the photo: re-cut list in design_home-130 */
  var PV = {
    'Billy Strings|2015': 'VID-000965',
    'Tyler Childers|2019': 'VID-003295',
    'Caamp|2019': 'VID-001448',
    'Leon Bridges|2015': 'VID-001015',
    'Goth Babe|2022': 'VID-001604',
    'Gregory Alan Isakov|2014': 'VID-002524',
    'Kamasi Washington|2015': 'VID-001010',
    'The Marías|2019': 'VID-001522',
    'Khruangbin|2019': 'VID-001477',
    'Big Thief|2017': 'VID-002441',
    'Black Pumas|2018': 'VID-004434',
    'Mac DeMarco|2014': 'VID-002527',
    'Geese|2024': 'VID-001833',
  }; /* Video Catalog -75 (Dec 7 09:45): 14 loops cut from each card's own song, framed to the card photo */
  /* Zale Dec 7 01:19 (video_catalog-68): these two cards play Pickathon's own full sets, opened at the loop's moment, so loop and song match */
  /* Dec 22 (Zale 00:12): a card's loop plays only if it was cut from the same video the card plays (its Discoveries episode); the others
     show their photo until Video Catalog cuts a loop from the episode (asked in design_home-347). Source videos per Video Ledger. */
  var PVSRC = {
    'Billy Strings': '0w5Y-ivIp8c',
    'Tyler Childers': 'n0ZVgj7xXs0',
    Caamp: 'DPgdRL3BrUc',
    'Leon Bridges': 'FtybLbS8Qho',
    'Goth Babe': '5TuoDz3fLPo',
    'Gregory Alan Isakov': 'ZQuwcLswIGs',
    'Kamasi Washington': 'CQXIBgn-0lM',
    'The Marías': 'mNn-2v_QwqA',
    Khruangbin: 'LfQp8XIpL84',
    'Big Thief': 'jTjc9Z0SzDU',
    'Black Pumas': '304960454',
    'Mac DeMarco': 'a6hq2Lmye6Y',
    Geese: '8cIGCzXH3xQ',
  };
  /* Dec 23: Lineup & Watch now point most episodes at the Vimeo copy of the same stage song, so a loop also counts as the episode's
     when it was cut from that same performance (act, year and song, per the Video Ledger). */
  var PVSONG = {
    'Billy Strings': '2015|meet me at the creek|billy strings & don julin',
    'Tyler Childers': '2019|house fire',
    'Leon Bridges': '2015|flowers',
    'Goth Babe': '2022|encinitas',
    'Gregory Alan Isakov': '2014|saint valentine',
    'The Marías': '2019|superclean',
    Khruangbin: '2019|people everywhere (still alive)',
    'Big Thief': '2017|real love',
    'Black Pumas': '2018|black moon rising',
    'Mac DeMarco': '2014|freaking out the neighborhood',
    'Kamasi Washington': '2015|the magnificent 7',
    Geese: "2024|tomorrow's crusade",
    Caamp: '2019|mockingbird song' /* Dec 25: plays the Peach Fuzz loop (same summer) until Video Catalog cuts Mockingbird Song (design_home-408) */,
  };
  function pvSame(n, u, ep) {
    var v = vidOf(u || ''),
      id = v && (v.yt || v.vm);
    if (id && PVSRC[n] === id) return true;
    var k = PVSONG[n];
    if (!k || !ep || !ep.s) return false;
    var parts = k.split('|');
    return String(ep.y) === parts[0] && parts.slice(1).indexOf(String(ep.s).toLowerCase().replace(/[\u2018\u2019]/g, "'").trim()) >= 0;
  }
  var VU2 = {};
  var PVT = 0,
    PVIO = null,
    PVON = true;
  function pvOK() {
    try {
      if (reduced()) return false;
      var cn = navigator.connection;
      if (cn && (cn.saveData || /(^|-)2g$/.test(cn.effectiveType || ''))) return false;
    } catch (e) {}
    return true;
  }
  function pvDrop(v) {
    var c = v.closest('.h2-cc');
    if (c) c.classList.remove('h2-cc-live');
    try {
      v.pause();
      v.removeAttribute('src');
      v.load();
    } catch (e) {}
    v.remove();
  }
  function pvPlay(v) {
    try {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  function pvOff(r) {
    r._pvM = -1;
    r.querySelectorAll('video.h2-cc-pv').forEach(pvDrop);
  }
  /* the sound button sits on the label line ("Discovery · 2017"), right edge, so it never covers the name or the then-and-now line */
  /* Dec 20 (design_studio-821, audit HIT): no control sits over another. The Watch button covers only the photo above the words;
     the label line (Discovery · year) rides just above the words' button instead of inside its box, and the sound button sits on
     that line, between the two. Same look; measured per card because the words wrap differently. */
  function ccFit(c) {
    ccFitSome([c]);
  }
  /* Dec 26 (speed): every card is measured together. Measuring and moving one card at a time made the phone lay the page out again for each
     card, about 0.7 s of a slow phone's first visit. The steps below take turns: change all, then measure all. */
  function ccFitSome(cards) {
    var L = [];
    cards.forEach(function (c) {
      var t = c.querySelector('.h2-cc-t'),
        k = c.querySelector('.h2-cc-k'),
        rg = c.querySelector('.h2-ring'); /* R035: ring level with the name block, right side (inline, to beat the older top rules) */
      if (!t || !k) return;
      t.style.paddingTop = '';
      k.style.cssText = '';
      if (rg && !t._pr) {
        t._pr = 1; /* the words keep clear of the ring (inline: the older padding rules win otherwise) */
        t.style.setProperty('padding-right', '78px', 'important');
      }
      L.push({ c: c, t: t, k: k, rg: rg });
    });
    L.forEach(function (x) {
      x.cb = x.c.getBoundingClientRect();
      if (!x.cb.height) return;
      x.tb = x.t.getBoundingClientRect();
      x.kb = x.k.getBoundingClientRect();
      x.gap = parseFloat(getComputedStyle(x.t).rowGap) || 4;
    });
    L = L.filter(function (x) {
      return x.cb.height;
    });
    L.forEach(function (x) {
      x.t.style.paddingTop = '0px';
      x.k.style.cssText =
        'position:absolute;left:' + Math.round(x.kb.left - x.tb.left) + 'px;right:' + Math.round(x.tb.right - x.kb.right) + 'px;bottom:calc(100% + ' + x.gap + 'px)';
    });
    L.forEach(function (x) {
      var nb = (x.c.querySelector('.h2-cc-n') || x.t).getBoundingClientRect();
      x.st = Math.round(x.t.getBoundingClientRect().top - x.cb.top - 42);
      x.up = Math.round(x.cb.bottom - (nb.top + nb.bottom) / 2);
    });
    L.forEach(function (x) {
      /* Dec 25 (Zale 20:44, "the play button is in the wrong spot"): these were pixels from the card's TOP, measured once while the card was still short;
         when the card grew they stayed, and the ring drifted up onto the band. All three now hang from the card's BOTTOM, where the words are,
         and the ring is level with the name itself. */
      x.c.style.setProperty('--h2-wh', 'calc(100% - ' + Math.round(x.cb.height - Math.max(0, x.st - 2)) + 'px)');
      if (x.rg) { x.rg.style.setProperty('top', 'auto', 'important'); x.rg.style.setProperty('bottom', x.up - 26 + 'px', 'important'); }
      var m = x.c.querySelector('.h2-cc-snd');
      if (m) { m.style.top = 'auto'; m.style.bottom = x.up - 20 + 'px'; }
    });
  }
  function sndPlace(c) {
    ccFit(c);
  }
  function ccFitAll() {
    ccFitSome($$('.h2-s5 .h2-cc', root));
  }
  function hasSound(v) {
    try {
      if (v.audioTracks && v.audioTracks.length) return true;
      if (v.mozHasAudio) return true;
      if (v.webkitAudioDecodedByteCount > 0) return true;
    } catch (e) {}
    return false;
  }
  /* runs f once the page has finished loading (at once if it already has) */
  function afterLoad(f) {
    if (document.readyState === 'complete') f();
    else window.addEventListener('load', f, { once: true });
  }
  /* Dec 25 (Zale 01:16): the clip moves the moment a card reaches the middle, and it never stops looping. The cards on either side load
     their clip ahead of time; so does the middle card's copy at the far end of the row, so the silent jump there doesn't flash the photo. */
  function pvSrc(r, i) {
    /* Dec 25 (Zale 22:52, "Photos is what I want"; 23:24, video on desktop): phones and tablets show the photo; a computer still plays the clip */
    if (window.innerWidth < 1200 || !(window.matchMedia && matchMedia('(hover: hover)').matches)) return '';
    var L = (r.closest('.h2-s5') || {})._L || [],
      c = r.children[i],
      wi = c && c.querySelector('[data-i]') /* the card's index lives on its Watch button (Dec 21) */,
      a = wi && L[+wi.getAttribute('data-i')],
      k = a && a.n + '|' + a.y;
    return k && PV[k] && pvSame(a.n, a.vu, a.ep) ? 'v/pv/' + PV[k] + '.mp4' : '';
  }
  /* each clip is fetched whole and played from memory: the live host ignores requests for part of a file, and Safari makes one at every
     loop, so there a clip played once and vanished (site_qa-33). Kept for the visit: 8 clips, about 0.7 MB each. */
  var PVBLOB = {};
  function pvBlob(src) {
    if (!PVBLOB[src])
      PVBLOB[src] = fetch(src)
        .then(function (x) {
          if (!x.ok) throw 0;
          return x.blob();
        })
        .then(function (b) {
          return URL.createObjectURL(b.type.indexOf('video/') === 0 ? b : new Blob([b], { type: 'video/mp4' }));
        })
        .catch(function () {
          delete PVBLOB[src]; /* the card keeps its photo; the next visit to it tries again */
          return '';
        });
    return PVBLOB[src];
  }
  function pvGet(r, i) {
    var c = r.children[i],
      ph = c && c.querySelector('.h2-cc-ph'),
      v = c && c.querySelector('video.h2-cc-pv'),
      src = v || !ph ? '' : pvSrc(r, i);
    if (v || !src) return v || null;
    var im = ph.querySelector('img');
    v = document.createElement('video');
    v.className = 'h2-cc-pv';
    v.muted = v.defaultMuted = v.loop = v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('muted', '');
    v.setAttribute('aria-hidden', 'true');
    v.preload = 'auto';
    if (im) v.poster = im.currentSrc || im.src; /* the card's own photo stays the picture until the clip is really playing (Zale Dec 7) */
    v.addEventListener('playing', function () {
      c.classList.add('h2-cc-live');
    });
    v.addEventListener('error', function () {
      if (v.isConnected) pvDrop(v);
    });
    ph.insertBefore(v, im ? im.nextSibling : ph.firstChild);
    pvBlob(src).then(function (u) {
      if (!v.isConnected) return;
      if (!u) return pvDrop(v);
      v.src = u;
      pvRun(r);
    });
    return v;
  }
  /* the middle card's copy: the same card at the other end of the looping row */
  function pvTwin(r, i) {
    var N = r._N || 0,
      K = r._K || 0;
    if (!N) return -1;
    var t = i < K ? i + N : i >= K + N ? i - N : -1;
    return r.children[t] ? t : -1;
  }
  /* pk-ovl also stays on while a song sits in the small player bar, so look whether something really covers the card */
  function pvHold(r) {
    if (!PVON || document.hidden) return true;
    var c = document.documentElement.classList;
    if (!c.contains('pk-ovl') && !c.contains('pk-dcblur')) return false;
    var b = r.getBoundingClientRect(),
      y = (Math.max(b.top, 0) + Math.min(b.bottom, window.innerHeight)) / 2,
      e = document.elementFromPoint(window.innerWidth / 2, y);
    return !(e && r.contains(e));
  }
  function pvRun(r) {
    var m = r._pvM,
      t = pvTwin(r, m),
      off = pvHold(r);
    r.querySelectorAll('video.h2-cc-pv').forEach(function (v) {
      var k = Array.prototype.indexOf.call(r.children, v.closest('.h2-cc'));
      if (!off && (k === m || (k === t && !HOV))) {
        if (v.paused && v.src) pvPlay(v);
      } else if (!v.paused) v.pause();
    });
  }
  function pvOn(r, i) {
    r._pvI = i;
    if (!pvOK()) return;
    /* speed (Dec 9): nothing downloads until the page has loaded and the row is about to come on screen */
    if (document.readyState !== 'complete') {
      if (!r._pvLd) {
        r._pvLd = 1;
        afterLoad(function () {
          pvOn(r, r._pvI);
        });
      }
      return;
    }
    if (window.IntersectionObserver && !r._pvIO) {
      PVON = false;
      r._pvNear = false;
      r._pvIO = new IntersectionObserver(
        function (es) {
          if (!es[es.length - 1].isIntersecting || r._pvNear) return;
          r._pvNear = true;
          pvOn(r, r._pvI);
        },
        { rootMargin: '60% 0px' }
      );
      r._pvIO.observe(r);
      PVIO = new IntersectionObserver(
        function (es) {
          PVON = es[es.length - 1].isIntersecting;
          pvRun(r);
        },
        { threshold: 0.35 }
      );
      PVIO.observe(r);
      setInterval(function () {
        if (PVON && r.isConnected && !document.hidden) pvRun(r); /* picks the clip up again after a player or panel closes, or the phone stopped it */
      }, 500);
      document.addEventListener('visibilitychange', function () {
        pvRun(r); /* a phone pauses clips when the browser goes to the background: start again on return */
      });
    }
    if (r._pvNear === false) return;
    if (r._pvM === i && r.children[i].querySelector('video.h2-cc-pv')) return;
    r._pvM = i;
    var v = pvGet(r, i),
      t = pvTwin(r, i),
      keep = [i, i + 1, i - 1, t];
    pvRun(r);
    r.querySelectorAll('video.h2-cc-pv').forEach(function (x) {
      if (keep.indexOf(Array.prototype.indexOf.call(r.children, x.closest('.h2-cc'))) < 0) pvDrop(x);
    });
    /* the neighbors load once this one is moving, so they never slow it down */
    var next = function () {
      if (r._pvM !== i) return;
      pvGet(r, i + 1);
      pvGet(r, i - 1);
      var tv = !HOV && t >= 0 && pvGet(r, t);
      try {
        if (tv && v) tv.currentTime = v.currentTime;
      } catch (e) {}
      pvRun(r);
    };
    if (v && v.readyState < 3) v.addEventListener('canplay', next, { once: true });
    else next();
  }
  /* Zale Dec 7 17:38: on desktop (mouse) the loop follows the pointer, like Watch: hover a card and its loop plays; move off the row and it goes back to the photo. Phones keep the centered card. */
  var HOV = false;
  try {
    HOV = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  } catch (e) {}
  if (HOV && !window.__pkHomeHov) {
    window.__pkHomeHov = 1;
    document.addEventListener('mouseover', function (e) {
      var c = e.target && e.target.closest && e.target.closest('[data-h2="cards"] > *');
      if (!c) return;
      var r = c.parentNode,
        i = Array.prototype.indexOf.call(r.children, c);
      if (r._pvM === i) return;
      clearTimeout(PVT);
      PVT = setTimeout(function () {
        r.querySelectorAll('.h2-cc-live').forEach(function (x) {
          if (x !== c) x.classList.remove('h2-cc-live');
        });
        pvOn(r, i);
      }, 80);
    });
    document.addEventListener('mouseout', function (e) {
      var r = e.target && e.target.closest && e.target.closest('[data-h2="cards"]');
      if (!r) return;
      var to = e.relatedTarget;
      if (to && r.contains(to)) return;
      clearTimeout(PVT);
      pvOff(r);
    });
  }
  function markMid(r) {
    if (!r || !r.children.length) return;
    var m = ccMid(r);
    if (r.getAttribute('data-h2') === 'cards') {
      if (!HOV) pvOn(r, m.i);
    }
    if (r.getAttribute('data-h2') === 'hcards') {
      xpStripOn(r);
      xpRowOn();
    }
    for (var k = 0; k < r.children.length; k++) {
      var c = r.children[k];
      c.classList.toggle('is-mid', k === m.i);
      c.classList.toggle('is-prev', k < m.i);
      c.classList.toggle('is-next', k > m.i);
    }
  }
  function midWatch(r) {
    if (r._mw) return;
    r._mw = 1;
    var raf = 0;
    r.addEventListener(
      'scroll',
      function () {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          if (r.getClientRects().length && (r.scrollLeft > 0 || r._pkSl == null)) r._pkSl = r.scrollLeft;
          if (r.getAttribute('data-h2') === 'hcards') xpLock(r);
          markMid(r);
        });
      },
      { passive: true }
    );
  }

  /* Zale Nov 22 15:24: desktop steps by sliding, so it shows that the row can be swiped */
  function slideTo(r, k) {
    var C = r.children[k];
    if (!C) return;
    var ss = r.style.scrollSnapType;
    r.style.scrollSnapType = 'none';
    r.scrollTo({ left: C.offsetLeft - (r.clientWidth - C.offsetWidth) / 2, behavior: 'smooth' });
    setTimeout(function () {
      r.style.scrollSnapType = ss;
      midWatch(r);
      markMid(r);
    }, 900);
  }
  function jumpTo(r, k) {
    var sb = r.style.scrollBehavior,
      ss = r.style.scrollSnapType;
    r.style.scrollBehavior = 'auto';
    r.style.scrollSnapType = 'none';
    ccCenter(r, k);
    void r.offsetWidth;
    r.style.scrollSnapType = ss;
    r.style.scrollBehavior = sb;
    midWatch(r);
    markMid(r);
  }
  /* open on the real first card (rank 1), centered */
  /* Zale, Nov 13: each visit opens on a random one of the top 10 Discoveries (by rank), so Home stays fresh. Nov 15: random among the best-known names first. */
  function loopHome(r, keep) {
    var go = function () {
      if (!r.clientWidth) return;
      var k = r._K || 0;
      if (r._start == null) {
        var L = ($('.h2-s5', root) || {})._L || [],
          OP = window.__pkBtbOpen || [],
          top = L.filter(function (x) {
            return OP.indexOf(x.n) > -1;
          }),
          last = '';
        if (!top.length) top = L.slice(0, 8);
        /* Zale Dec 2 20:09: open on any of the top names, Geese included, at random, and never the same opener twice in a row (sudoku). Replaces the Nov 15 pin to three familiar names. */
        try {
          last = localStorage.getItem('pkBtbOpen') || '';
        } catch (e) {}
        var pool8 = top.filter(function (x) {
          return x.n !== last;
        });
        if (!pool8.length) pool8 = top;
        var pick = pool8[Math.floor(Math.random() * pool8.length)];
        try {
          if (pick) localStorage.setItem('pkBtbOpen', pick.n);
        } catch (e) {}
        r._start = Math.max(0, L.indexOf(pick));
      }
      k += r._start;
      if (r._edgeEnd) r._edgeEnd(1);
      var st0 = r.getAttribute('data-h2') === 'cards' && !r._moved && window.innerWidth >= 1200;
      if (st0 && !keep) k += 1; /* desktop opens with the opener as the first card on the left (design_studio-631) */
      if (keep) {
        var m = ccMid(r);
        k = m.i;
      }
      jumpTo(r, k);
      if (st0) startEdge(r, k - 1);
    };
    if (window.requestAnimationFrame)
      requestAnimationFrame(function () {
        requestAnimationFrame(go);
      });
    else setTimeout(go, 30);
  }
  /* Dec 19 (design_studio-631): on desktop the reel loads with its first card fully in at the left edge, no left fade and no ‹ arrow;
     the fade and the arrow come back the first time the reel moves (arrow, wheel, drag or swipe). The stylesheet's edge rules carry
     !important, so the start state is set inline and removed on the first move. */
  function startEdge(r, k0) {
    var c0 = r.children[k0],
      w = r.closest('.h2-ccw'),
      al = w && w.querySelector('.h2-arl');
    if (!c0) return;
    r.style.setProperty('-webkit-mask-image', 'linear-gradient(90deg,#000 0,#000 calc(100% - 72px),transparent 100%)', 'important');
    r.style.setProperty('mask-image', 'linear-gradient(90deg,#000 0,#000 calc(100% - 72px),transparent 100%)', 'important');
    var dx = Math.round(r.getBoundingClientRect().left - c0.getBoundingClientRect().left);
    if (dx > 0 && dx < 120) {
      r.style.setProperty('scroll-snap-type', 'none', 'important');
      r.style.setProperty('scroll-behavior', 'auto', 'important');
      r.scrollLeft -= dx;
      r.style.removeProperty('scroll-behavior');
    }
    if (al) al.style.setProperty('visibility', 'hidden', 'important');
    var done = false,
      end = function (silent) {
        if (done) return;
        done = true;
        if (silent !== 1) r._moved = 1;
        r._edgeEnd = null;
        r.style.removeProperty('-webkit-mask-image');
        r.style.removeProperty('mask-image');
        r.style.removeProperty('scroll-snap-type');
        if (al) al.style.removeProperty('visibility');
        ['pointerdown', 'touchstart', 'keydown'].forEach(function (t) {
          r.removeEventListener(t, end);
        });
        r.removeEventListener('wheel', onWh);
        if (w) w.removeEventListener('click', onArw, true);
      },
      onWh = function (e) {
        if (Math.abs(e.deltaX || 0) > Math.abs(e.deltaY || 0)) end(); /* a sideways wheel moves the reel; page scrolling doesn't */
      },
      onArw = function (e) {
        if (e.target.closest && e.target.closest('.h2-arl,.h2-arr')) end();
      };
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (t) {
      r.addEventListener(t, end, { passive: true });
    });
    r.addEventListener('wheel', onWh, { passive: true });
    if (w) w.addEventListener('click', onArw, true);
    r._edgeEnd = end;
  }
  function loopFix(r) {
    var K = r._K || 0,
      N = r._N || 0;
    if (!K || !N) return;
    var m = ccMid(r),
      tc = r.children[pvTwin(r, m.i)],
      tv = tc && tc.querySelector('video.h2-cc-pv');
    if (tv && !tc.classList.contains('h2-cc-live') && !pvHold(r) && (r._pvW = (r._pvW || 0) + 1) < 10) {
      setTimeout(function () {
        loopFix(r);
      }, 60); /* the copy's clip is still starting: jump when it is moving, so the photo never flashes (0.6 s at most) */
      return;
    }
    r._pvW = 0;
    if (m.i < K) jumpTo(r, m.i + N);
    else if (m.i >= K + N) jumpTo(r, m.i - N);
  }
  function cardStep(dir) {
    var r = root && $('[data-h2="cards"]', root),
      c = r && $('.h2-cc', r);
    if (!r || !c) return;
    var step =
      c.offsetWidth +
      (parseFloat(getComputedStyle(r).columnGap) || 16); /* one card per tap, so the loop stays centered */
    try {
      r.scrollBy({ left: dir * step, behavior: reduced() ? 'auto' : 'smooth' });
    } catch (e) {
      r.scrollLeft += dir * step;
    }
  }
  /* the card's fact, about 100 characters (funnel panel, Nov 11: the section must fit 360x740). The long story stays in the archive.
     Mechanical until the story file brings a short hook per act: the whole line if it is short; else the sentence with the strongest
     proof a stranger knows (Grammy, Red Rocks, arenas...), short enough; else the first sentence that fits. Never cut mid-sentence. */
  var PROOF =
    /Grammy|Red Rocks|arena|Ryman|Madison Square|Hollywood Bowl|Greek|Coachella|Glastonbury|Bowl|headlin|sold[- ]out|Brooklyn Steel|Letterman|Polaris|Juno|Bridgestone|Gorge/i;
  function shortLine(s) {
    s = String(s || '').trim();
    if (s.length <= 118) return s;
    var S = s.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [s],
      best = null,
      bs = -1;
    S.forEach(function (x, k) {
      x = x.trim();
      if (x.length > 125 || x.length < 30) return;
      var sc = (PROOF.test(x) ? 10 : 0) - k - (/^(Then|They|He|She|His|Her|It|By|Within|After)\b/.test(x) ? 3 : 0);
      PROOF.lastIndex = 0;
      if (sc > bs) {
        bs = sc;
        best = x;
      }
    });
    if (best) return best;
    for (var i = 0; i < S.length; i++) {
      var x = S[i].trim();
      if (x.length <= 125) return x;
    }
    return S[0].trim();
  }
  function toArchive(n) {
    var A = app();
    if (!A) return;
    A.setState({
      archLead: n || null,
      luYear: 'disc',
      luArch: true,
      lineup: 'music',
      archT: null,
      archC: null,
      archY: '',
    });
    A.go('lineup', { keepArch: true });
  }

  /* ---------- 4. Everyone who broke out here: the same Discoveries as the archive (one per artist, first Discovery year, pkRankCmp).
     Six photos lead (local photos only; the act opening Before they were big steps aside so the two screens never show the same picture),
     then every other name, sized by how big they got, with the first Pickathon year in that year's color. The wall is cut by its box with a fade:
     it always fits one screen, and See them all opens the archive. ---------- */
  var WL = null,
    WLd = null;
  function wallList() {
    if (WL && WLd === D) return WL;
    var pool = [];
    try {
      pool = window.__pkArchPool ? window.__pkArchPool() : [];
    } catch (e) {
      pool = [];
    }
    WL = pool
      .filter(function (a) {
        return a.cat === 'music' && a.ctk === 'disc' && !a.dc && !a.leg;
      })
      .map(function (a) {
        return { n: a.n, y: String(a.yr || ''), m: a.m, c: a.cf, k: 'disc', img: a.img || '' };
      });
    WL.sort(
      window.pkRankCmp ||
        function () {
          return 0;
        }
    );
    WLd = D;
    return WL;
  }
  function lum(h) {
    var m = /^#?([0-9a-f]{6})$/i.exec(h || '');
    if (!m) return 0;
    var v = parseInt(m[1], 16),
      f = function (c) {
        c /= 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
    return 0.2126 * f(v >> 16) + 0.7152 * f((v >> 8) & 255) + 0.0722 * f(v & 255);
  }
  /* the year's own color that reads on the dark ground (contrast 4.5 or better against #2B2628), avoiding plain white; else cream-dim */
  var YCOL = {};
  function yearCol(y) {
    if (YCOL[y]) return YCOL[y];
    var B = ((D && D.yearBrand) || {})[y] || {},
      g = lum('#2B2628'),
      out = '#CFC9BC';
    [B.light, B.warm, B.ink2, (B.stripe || [])[1], (B.stripe || [])[0]].some(function (c) {
      if (!c || /^#(F{6}|FFFEF2|FFFFFA|F0EEEA|EEEDDD|F4F3EB|EAE4DF)$/i.test(c)) return false;
      var r = (lum(c) + 0.05) / (g + 0.05);
      if (r >= 4.5) {
        out = c;
        return true;
      }
      return false;
    });
    return (YCOL[y] = out);
  }
  function drawWall() {
    if (!root) return;
    var s = $('.h2-s6', root);
    if (!s) return;
    var L = wallList();
    if (!L.length) {
      s.hidden = true;
      return;
    }
    s.hidden = false;
    var lead = (bandList()[0] || {}).n,
      y0 = L.reduce(function (a, b) {
        return Math.min(a, +b.y || 9999);
      }, 9999);
    var nF = window.innerWidth < 380 || (window.innerWidth < 600 && window.innerHeight < 760) ? 3 : 6,
      F = []; /* short or narrow phones: one row of photos, so the wall still shows */
    L.forEach(function (a) {
      if (F.length < nF && a.n !== lead && /^(i|alum)\//.test(a.img)) F.push(a);
    });
    var inF = {};
    F.forEach(function (a) {
      inF[a.n] = 1;
    });
    var key = nF + '|' + L.length + '|' + lead;
    if (s._k === key) return;
    s._k = key;
    $('[data-h2="wsub"]', s).textContent =
      'Since ' + y0 + ', ' + L.length + ' bands played Pickathon before the world caught on.';
    $('[data-h2="faces"]', s).innerHTML = F.map(function (a) {
      return (
        '<button type="button" class="h2-face" data-h2="face" data-n="' +
        esc(a.n) +
        '" aria-label="' +
        esc(a.n + ', first played Pickathon ' + a.y + '. See them in the archive') +
        '"><img src="' +
        esc(a.img) +
        '" alt="" loading="lazy" decoding="async">' +
        '<span class="h2-face-t"><span class="h2-d h2-face-n">' +
        esc(a.n) +
        '</span><span class="h2-face-y" style="color:' +
        yearCol(a.y) +
        '">Pickathon ' +
        esc(a.y) +
        '</span></span></button>'
      );
    }).join('');
    $('[data-h2="wall"]', s).innerHTML = L.filter(function (a) {
      return !inF[a.n];
    })
      .map(function (a) {
        var m = +a.m || 0,
          t = m >= 5.5 ? 'w1' : m >= 3.5 ? 'w2' : 'w3';
        return (
          '<span class="h2-wn ' +
          t +
          '">' +
          esc(a.n) +
          '<i style="color:' +
          yearCol(a.y) +
          '">' +
          esc(a.y) +
          '</i></span>'
        );
      })
      .join(' ');
    var b = $('[data-h2="alldisc"]', s);
    if (b) b.textContent = 'See all ' + L.length + ' Discoveries';
  }
  /* ---------- 1. the hero: a slow crossfade through data.homeHero (architecture, crowd, performance; best first) ---------- */
  /* the build 5174 gallery (982fdcb, home reel), shuffled once per visit; data.homeHero is no longer used on Home */
  /* Dec 15 (Zale OK 13:20, photo_catalog-379): Lucky Barn packed replaces the second hammock ; Cherry Hill at night 2023 (PHO-0050760, band under the lit arches) replaces the Clinton Fearon close-up (Zale's pick, 15:2x); sharper 2026 copies of the Grove hammock and Galaxy Barn shots */
  /* Zale, Nov 15: the best 11 hero shots (crowd, performers, place), each with its own phone crop focus */
  /* Dec 23: Zale's 29 picks (photo_catalog-496). The live list is chosen in the page head (0003-hero-first.js); this copy is only the fallback */
  var REEL = [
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
  var HSH = null;
  function heroes() {
    if (!HSH && window.__pkHero)
      HSH = window.__pkHero; /* chosen in the page head (0003-hero-first.js) so the first photo downloads early */
    if (!HSH) {
      var A = REEL.slice();
      /* panel round 3 (Zale Nov 22): four of eight reviewers found three frames dark or empty under the phone headline (bubbles and speaker tower, red structure with no people, purple tunnel); all sizes skip them (Zale Nov 22: weak desktop frames too) */ A =
        A.filter(function (r) {
          return ['ss/ss172-dc5d584e.jpg', 'i/p563.jpg', 'i/p775.jpg'].indexOf(r.i) < 0;
        });
      for (var i = A.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)),
          x = A[i];
        A[i] = A[j];
        A[j] = x;
      }
      HSH = A;
    }
    return HSH;
  }
  function heroCrop() {
    if (window.__pkHeroCrop) return window.__pkHeroCrop();
    try {
      return Math.min(screen.width, screen.height) < 600 && window.innerHeight > window.innerWidth;
    } catch (e) {
      return false;
    }
  }
  /* the phone turned sideways: the cut copies would be too narrow, so every hero frame goes back to its full photo */
  window.addEventListener('resize', function heroFull() {
    if (heroCrop() || !root) return;
    $$('.h2-hf', root).forEach(function (I) {
      var f = I.getAttribute('data-full');
      if (!f) return;
      if (I.getAttribute('data-src')) I.setAttribute('data-src', f);
      else if (I.getAttribute('src') !== f) I.src = f;
      if (I.getAttribute('data-fp')) I.style.objectPosition = I.getAttribute('data-fp');
    });
    window.removeEventListener('resize', heroFull);
  });
  var hi = 0,
    hPaused = false,
    hTimer = null;
  function reduced() {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }
  function heroLoad(k) {
    var I = $$('.h2-hf', root)[k];
    if (I && I.getAttribute('data-src')) {
      I.src = I.getAttribute('data-src');
      I.removeAttribute('data-src');
      I.loading = 'eager';
    }
    return I;
  }
  function heroStep() {
    if (!root || hPaused || reduced() || document.hidden || !tucked) return; /* tucked = the hero is in view */
    var I = $$('.h2-hf', root);
    if (I.length < 2) return;
    var nx = (hi + 1) % I.length,
      N = heroLoad(nx);
    if (!N || !N.complete || !N.naturalWidth) return; /* not loaded yet: try again next tick */
    I[hi].classList.remove('is-on');
    I[hi].setAttribute('aria-hidden', 'true');
    N.classList.add('is-on');
    N.removeAttribute('aria-hidden');
    hi = nx;
    heroLoad((hi + 1) % I.length); /* the next one loads during this one's 7 s */
  }
  function heroStart() {
    if (hTimer) clearInterval(hTimer);
    hi = 0;
    hTimer = setInterval(heroStep, HERO_MS);
    /* speed (Dec 9): the second photo waits until the page has finished loading, so it never competes with the first one on a slow phone */
    afterLoad(function () {
      setTimeout(function () {
        if (root) heroLoad(1);
      }, 2500);
    });
  }
  function heroPause(b) {
    hPaused = !hPaused;
    b.setAttribute('aria-pressed', hPaused ? 'true' : 'false');
    b.setAttribute('aria-label', hPaused ? 'Play the photos' : 'Pause the photos');
  }
  function vidOf(u) {
    var m = /[?&]v=([\w-]+)/.exec(u) || /youtu\.be\/([\w-]+)/.exec(u),
      v = null;
    if (m) {
      v = { yt: m[1] };
    } else if ((m = /vimeo\.com\/(\d+)/.exec(u))) v = { vm: m[1] };
    return v;
  }
  function vidRec(v) {
    if (!v) return null;
    var L = (D && D.videos) || [];
    if (!vidRec._m || vidRec._d !== L) {
      var M = {};
      L.forEach(function (x) {
        if (x.vm) M['vm' + x.vm] = x;
        else if (x.id) M['yt' + x.id] = x;
      });
      vidRec._m = M;
      vidRec._d = L;
    }
    return vidRec._m[v.yt ? 'yt' + v.yt : 'vm' + v.vm] || null;
  }

  /* Dec 14 (Zale, "panels + gentle settle"): Home is three one-screen panels (before they were big, summer camp, tickets). When the
     visitor stops scrolling near a panel's top, the page eases it into frame under the header. A flick moves freely (we only act
     once scrolling has stopped), we never pull against the visitor's own direction, and a panel taller than the screen (Summer camp
     on short phones keeps its photo floor) only settles at its top, never mid-read. On phones the ticket panel's own settle (with
     the header tuck) lives in the tickets script; here it is skipped. */
  var pnDir = 0, pnT = 0, pnAuto = 0, pnY0 = null;
  function pnScroller() {
    var mn = document.getElementById('pk-scroll-phone');
    return mn && mn.scrollHeight > mn.clientHeight + 2 && window.innerWidth < 1200 ? mn : null;
  }
  function pnSettle() {
    if (!root || !root.isConnected || Date.now() < pnAuto || !pnDir) return;
    var sc = pnScroller(),
      hd = $('#root header'),
      anchor = sc ? sc.getBoundingClientRect().top : hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0,
      vh = (sc ? sc.clientHeight : window.innerHeight - anchor),
      best = null;
    ['5', '3', '6'].forEach(function (k) {
      if (sc && k === '6') return;
      var bt = root.querySelector('.h2-bt-s' + k + (k === '3' ? ':not(.h2-bt-s6)' : ''));
      if (k === '6' && !(bt && bt.offsetHeight > 4)) bt = root.querySelector('.h2-s6');
      if (!bt || !bt.getClientRects().length) return;
      var off = bt.getBoundingClientRect().top - anchor;
      /* coming down: a panel whose top is within 45% of a screen either way (the nearest wins); going up: a panel whose top is
         just above (under a third) */
      var ok = pnDir > 0 ? off < vh * 0.45 && off > -vh * 0.45 : off < 0 && off > -vh * 0.3;
      if (ok && Math.abs(off) > 6 && (!best || Math.abs(off) < Math.abs(best))) best = off;
    });
    if (best == null) return;
    pnAuto = Date.now() + 800;
    try {
      (sc || window).scrollBy({ top: best, behavior: 'smooth' });
    } catch (x) {}
  }
  function pnScroll() {
    clearTimeout(pnT);
    return; /* Dec 18 03:23 (Zale): Home scrolls freely on every size; no settle or lock on laptops either (was: wheel and keys at 1200+) */
    if (Date.now() < pnAuto) return;
    pnT = setTimeout(pnSettle, 220);
  }
  if (!window.__pkPanels) {
    window.__pkPanels = 1;
    window.addEventListener('wheel', function (e) { if (e.deltaY) pnDir = e.deltaY > 0 ? 1 : -1; }, { passive: true, capture: true });
    window.addEventListener('keydown', function (e) { if (/^(ArrowDown|PageDown| |End)$/.test(e.key)) pnDir = 1; else if (/^(ArrowUp|PageUp|Home)$/.test(e.key)) pnDir = -1; }, true);
    window.addEventListener('touchstart', function (e) { pnY0 = e.touches && e.touches[0] ? e.touches[0].clientY : null; }, { passive: true, capture: true });
    window.addEventListener('touchmove', function (e) { if (pnY0 != null && e.touches && e.touches[0]) { var d = pnY0 - e.touches[0].clientY; if (Math.abs(d) > 6) pnDir = d > 0 ? 1 : -1; } }, { passive: true, capture: true });
    document.addEventListener('scroll', function () { if (/^#?\/?$/.test(location.hash.replace(/^#\/?/, '')) || location.hash === '#/' || !location.hash) pnScroll(); }, { passive: true, capture: true });
  }

  /* one screen per section: the visible screen under the header (and the ticket line) and above the tabs. On load and resize only. */
  /* Dec 14 (Zale, "photos over text"): in panels 1 and 2 the photo cards take whatever the screen leaves after the heading, the lead line,
     the buttons and the paddings, so each panel is one screen and the photos are as big as they can be. Measured, not guessed: the parts
     above and below the cards do not depend on the card height. Floors: 380px for Before they were big, 495px for the Summer camp photo on
     phones (Nov 22) and 360px on desktop; those panels simply scroll on short screens. Cap 640px so a tall screen does not make poles. */
  function pnFit(scr) {
    /* Dec 24: while the ticket frame holds the screen the tab bar is away, so the scroller is taller. Refitting the two photo
       panels to that taller room pushed the ticket panel 120px down the moment it locked (seen on live 5834: Get tickets landed
       with the press band on top and Continue off the screen). The panels keep the size they had; nobody is looking at them. */
    if (document.documentElement.classList.contains('pk-tkframe')) {
      /* turned or resized while the ticket panel holds the screen: fit once it lets go (1080 calls __pkHomeRefit) */
      if (sizes.at && sizes.at !== screenSize()) pnOwed = true;
      return;
    }
    pnOwed = false;
    var desk = window.innerWidth >= 1200;
    [
      /* Dec 23 (Zale 15:49, laptops): on a short laptop window the cards stop at 460 tall, so the words sit under the faces, not across
         them; the panel then runs a little past one screen, which Home allows (free scroll on every size, Dec 18) */
      ['5', '.h2-s5', '.h2-cc', 460, 260 /* phones 260: Zale Dec 14 18:06, shrink as needed so each panel fits */],
      ['3', '.h2-s3', '.h2-xcb2', desk ? 460 : 280, 280 /* Zale Dec 14 18:06: the panel fits the phone; replaces the Nov 22 495px photo floor */],
    ].forEach(function (q) {
      var sec = root.querySelector(q[1]),
        box = sec && sec.querySelector(q[2]);
      if (!sec || !box || !box.getClientRects().length) return;
      var bt = parseFloat(root.style.getPropertyValue('--bth' + q[0])) || 0,
        sr = sec.getBoundingClientRect(),
        br = box.getBoundingClientRect(),
        cs = getComputedStyle(sec),
        low = br.bottom;
      [].forEach.call(sec.children, function (c) {
        if (c.getClientRects().length) low = Math.max(low, c.getBoundingClientRect().bottom);
      });
      var above = br.top - sr.top,
        below = low - br.bottom + (parseFloat(cs.paddingBottom) || 0),
        h = Math.round(scr - bt - above - below);
      h = Math.max(desk ? q[3] : q[4], Math.min(640, h));
      if (Math.abs((parseFloat(root.style.getPropertyValue('--cc' + q[0] + 'h')) || 0) - h) > 1) root.style.setProperty('--cc' + q[0] + 'h', h + 'px');
    });
  }
  /* Dec 25: the floating Search and Tickets buttons covered the line under each section heading on phones. They fade while a heading, its
     line or the press quote passes under them, and come back over the photos (html.pg-home-words, styled in 1146). Removed or hidden
     blocks report "not there", so the class clears itself when Home goes. */
  var wordsIO, wordsTop, wordsUnder;
  function keepOffWords() {
    var box = document.getElementById('pk-scroll-phone');
    if (!box || !window.IntersectionObserver) return;
    var strip = 64, /* the buttons end 52px down */
      h = box.clientHeight;
    if (h <= strip) return;
    if (!wordsIO || wordsTop !== h) {
      if (wordsIO) wordsIO.disconnect();
      wordsTop = h;
      wordsUnder = new Set();
      wordsIO = new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            wordsUnder[e.isIntersecting ? 'add' : 'delete'](e.target);
          });
          document.documentElement.classList.toggle('pg-home-words', wordsUnder.size > 0);
        },
        { root: box, rootMargin: '0px 0px -' + (h - strip) + 'px 0px' }
      );
    }
    /* observing a block twice does nothing, so new blocks after a redraw are simply added */
    root.querySelectorAll('.h2-bt, .h2-s5head, .h2-pq, .h2-s6l').forEach(function (e) {
      wordsIO.observe(e);
    });
  }
  /* the sizes vars() works out, kept from last time. A redraw wipes them off #pkh2; putting them all back in one go, before anything is
     measured, leaves nothing to change below, so the page is laid out once instead of once per size (Dec 25, site_qa-79) */
  var SIZES = ['--bth5', '--bth3', '--bth6', '--cc5h', '--cc3h', '--scr', '--tl', '--ckh'],
    sizes = {},
    pnOwed = false;
  function screenSize() {
    return window.innerWidth + 'x' + window.innerHeight;
  }
  window.__pkHomeRefit = function () {
    if (pnOwed && root && root.isConnected) vars();
  };
  function setSize(k, v) {
    if (root.style.getPropertyValue(k) !== v) root.style.setProperty(k, v);
  }
  function putBack() {
    if (sizes.at !== screenSize()) return;
    SIZES.forEach(function (k) {
      if (sizes[k] && !root.style.getPropertyValue(k)) root.style.setProperty(k, sizes[k]);
    });
    if (sizes.ck) root.classList.add('h2-ck');
    if (!root.classList.contains('h2-simple')) root.classList.add('h2-simple');
  }
  function keepSizes() {
    if (pnOwed) return; /* the card heights are still the old screen's */
    sizes = { at: screenSize(), ck: root.classList.contains('h2-ck') };
    SIZES.forEach(function (k) {
      sizes[k] = root.style.getPropertyValue(k);
    });
  }
  function vars() {
    if (!root) return;
    putBack();
    /* Home's top row (1146): while it is on screen the app's floating Search and Tickets buttons stay away; scrolled off, they return */
    var tr = root.querySelector('.pg-home-toprow');
    if (tr && !tr._io && window.IntersectionObserver) {
      document.documentElement.classList.add('pg-home-toprow-on');
      tr._io = new IntersectionObserver(function (es) {
        document.documentElement.classList.toggle('pg-home-toprow-on', es[es.length - 1].isIntersecting);
      });
      tr._io.observe(tr);
    }
    keepOffWords();
    var desk = window.innerWidth >= 1200,
      scr,
      tl = 0;
    if (desk) {
      var hd = $('#root header'),
        hb = hd ? hd.getBoundingClientRect().bottom : 0;
      scr = window.innerHeight - Math.max(0, Math.min(hb, 200));
    } else {
      var mn = document.getElementById('pk-scroll-phone');
      scr = mn ? mn.clientHeight : window.innerHeight - 125;
      var t = document.getElementById('pk-tl2');
      tl = t && !t.hasAttribute('data-off') ? 44 : 0;
    }
    var ck = !desk && document.querySelector('[role=dialog][aria-label="Cookie choices"]'),
      ckh = 0;
    if (ck && mn) {
      var cr = ck.getBoundingClientRect(),
        mr = mn.getBoundingClientRect();
      if (cr.height > 0 && cr.height < 200) ckh = Math.max(0, Math.ceil(mr.bottom - cr.top));
    }
    if (ckh) scr -= ckh;
    root.classList.toggle('h2-ck', !!ckh);
    root.classList.add('h2-simple'); /* the cookie strip (first visit): each screen ends above it */
    var v = Math.round(scr) + 'px|' + tl + 'px|' + ckh;
    /* Dec 14 (Zale): Home is panels: each heading plus its section is one screen. The headings' heights go to CSS (--bth5 .. --bth6)
       so each section takes the screen minus its own heading (1130). */
    ['5', '3', '6'].forEach(function (k) {
      var bh = root.querySelector('.h2-bt-s' + k + (k === '3' ? ':not(.h2-bt-s6)' : ''));
      var hh = bh && bh.getClientRects().length && bh.offsetHeight > 4 ? bh.offsetHeight : 0;
      v += '|' + hh;
      setSize('--bth' + k, hh + 'px');
    });
    pnFit(scr);
    if (root._v !== v || !root.style.getPropertyValue('--scr')) {
      /* the renderer resets the island's own attributes on every render */ root._v = v;
      root.style.setProperty('--scr', Math.round(scr) + 'px');
      root.style.setProperty('--tl', tl + 'px');
      root.style.setProperty('--ckh', ckh + 'px');
    }
    keepSizes();
    var wideTab =
      !desk &&
      window.innerWidth >= 1000 &&
      window.innerWidth > window.innerHeight; /* Round 3 (A11): sideways tablet uses the desktop poster columns */
    if (desk) {
      root.style.removeProperty('--h2-hp');
      poster(scr);
    } else {
      fitPh(scr);
      if (wideTab) poster(scr);
    }
    if (WALL)
      try {
        drawWall();
      } catch (e) {} /* three photos or six follows the width */
  }
  /* phone and tablet (QA M2, Nov 11): screens 2 and 3 must fit one screen under the ticket line. Clear the fit, measure the natural height,
     then shrink only the card photo and the neighborhood photo by what spills over. Load, resize and redraw only; one layout pass.
     Screen 4 (the wall) needs no fit: its wall of names takes whatever height is left. */
  function fitPh(scr) {
    var r = root.style;
    ['--h2-ps', '--h2-pmb', '--h2-pml', '--h2-hp'].forEach(function (k) {
      r.removeProperty(k);
    });
    root._ps = '';
    var s2 = $('.h2-s2', root),
      pw = s2 && $('.pk-cl-pw', s2);
    if (pw) {
      var PH = pw.offsetHeight,
        o = s2.scrollHeight - scr;
      if (PH && o > 0) {
        var k = Math.max(window.innerWidth >= 700 ? 0.5 : window.innerHeight < 700 ? 0.42 : 0.52, (PH - o - 2) / PH);
        /* short phones (Safari bars showing) let the poster go smaller so the screen still fits */ r.setProperty(
          '--h2-ps',
          k.toFixed(4)
        );
        r.setProperty('--h2-pmb', (-(PH * (1 - k))).toFixed(1) + 'px');
      }
    }
    var s5 = $('.h2-s5', root),
      bp = null;
    if (bp) {
      r.removeProperty('--h2-bp');
      var BH = bp.offsetHeight,
        o5 = s5.scrollHeight - scr;
      if (BH && o5 > 0) r.setProperty('--h2-bp', Math.max(96, BH - o5 - 2) + 'px');
    }
    var s3 = $('.h2-s3', root),
      ph = s3 && $('.h2-hmv', s3);
    if (ph) {
      var H = ph.offsetHeight,
        o3 = s3.scrollHeight - scr;
      if (H && o3 > 0) r.setProperty('--h2-hp', Math.max(72, H - o3 - 2) + 'px');
    }
  }
  /* desktop and the sideways tablet: scale pk-climb's poster to the right-hand column and the screen (on draw and resize only) */
  function poster(scr) {
    var s2 = $('.h2-s2', root),
      m = s2 && $('.pk-cl-mount', s2),
      pw = m && $('.pk-cl-pw', m);
    if (!pw) return;
    var PW = parseFloat(pw.style.width) || 0,
      PH = parseFloat(pw.style.height) || 0;
    if (!PW || !PH) return;
    var gapC = parseFloat(getComputedStyle(m).columnGap) || 48,
      colW = ((m.clientWidth - gapC) * 6) / 10,
      cs = getComputedStyle(s2),
      ba = $('.h2-ba', s2),
      availH =
        scr -
        parseFloat(cs.paddingTop) -
        parseFloat(cs.paddingBottom) -
        (ba && ba.offsetHeight ? ba.offsetHeight + 14 : 0);
    var k = Math.min(1, colW / PW, availH / PH),
      mb = -(PH * (1 - k)),
      ml = Math.max(0, colW - PW * k);
    var key = k.toFixed(4) + '|' + Math.round(ml);
    if (root._ps === key && root.style.getPropertyValue('--h2-ps')) return;
    root._ps = key;
    root.style.setProperty('--h2-ps', k.toFixed(4));
    root.style.setProperty('--h2-pmb', mb.toFixed(1) + 'px');
    root.style.setProperty('--h2-pml', ml.toFixed(1) + 'px');
  }

  function drawBA() {
    if (!root) return;
    var s2 = $('.h2-s2', root),
      ba = s2 && $('.h2-ba', s2),
      m = s2 && $('.pk-cl-mount', s2);
    if (!ba || !m) return;
    var y = m.getAttribute('data-y') || window.pkClimbY0 || '',
      C = (window.pkClimb || {})[y] || {},
      P = C.paper || '#F0EEEA',
      I = (C.inks || [])[0] || '#2B2628';
    var tf = $('.pk-cl-tf', m),
      f = tf ? (parseFloat(tf.style.width) || 0) / 100 : 1,
      tl = $('.pk-cl-tl', m),
      txt = tl ? tl.textContent : '';
    if (/as printed|as booked/i.test(txt)) f = 0;
    else if (/today/i.test(txt) && !tf) f = 1;
    var key = y + '|' + f.toFixed(2);
    if (ba._k === key) return;
    ba._k = key;
    ba.style.setProperty('--ba-p', P);
    ba.style.setProperty('--ba-i', I);
    $('[data-h2="baa"]', ba).textContent = (C.src === 'real billing' ? 'As printed, ' : 'As booked, ') + y;
    $('[data-h2="baf"]', ba).style.width = (f * 100).toFixed(1) + '%';
    ba.classList.toggle('is-a', f < 0.02);
    ba.classList.toggle('is-b', f > 0.98);
  }
  function watchS1() {
    if (io) {
      io.disconnect();
      io = null;
    }
    var s1 = root && $('.h2-s0', root);
    if (!s1 || !('IntersectionObserver' in window)) {
      tucked = false;
      return;
    }
    io = new IntersectionObserver(
      function (en) {
        var t = en[0].intersectionRatio > 0.35;
        if (t !== tucked) {
          tucked = t;
          drawButtons();
        }
      },
      { threshold: [0, 0.35, 0.6, 1] }
    );
    io.observe(s1);
  }
  function drawHome() {
    var el = document.getElementById('pkh2');
    if (!el) {
      if (root) {
        if (root.firstChild) KEEP = { node: root, built: built };
        root = null;
        if (io) {
          io.disconnect();
          io = null;
        }
        tucked = false;
      }
      return;
    } /* speed (Dec 6): keep the built Home when you leave it */
    /* speed (Dec 25): a visit that starts on another page passes through Home for one draw, before the address is read; drawing it there
       downloaded 500 to 700 KB of Home's photos nobody saw. Wait until the app has opened the page in the address (_pkBooted). */
    var ap = app();
    if (ap && !ap._pkBooted && /^#\/?[^\/?#]/.test(location.hash || '')) return;
    D = data();
    if (!D) return;
    /* Zale Dec 7 22:55: the late data (videos, archive table) arrives as a new data object after Home's first draw; the band row rebuilds from it (it stayed at 3 cards on the live site). drawBand skips when the row's list did not change. */
    if (root && root.firstChild && root._bd && root._bd !== D) {
      root._bd = D;
      try {
        drawBand();
      } catch (e) {
        if (window.console) console.error('pk-home2 band', e);
      }
    }
    /* speed (Dec 9): the count leaves out The Trails, which Home adds to the data itself (xpTrails); counting it made the late data
       (a new object that still carries it) look like a different site and rebuilt all of Home, ~0.4 s on a slow phone */
    var key0 =
      D.year +
      '|' +
      hoodIds(D).filter(function (k) {
        return k !== 'trails';
      }).length;
    if (root && el !== root && !root.isConnected && root.firstChild) {
      KEEP = { node: root, built: built };
      root = null;
      if (io) {
        io.disconnect();
        io = null;
      }
    } /* the renderer swapped in a new island (Home to Tickets): keep the old one's insides */
    if (el !== root && !el.firstChild && KEEP && KEEP.built === key0 && KEEP.node !== el && KEEP.node.firstChild) {
      /* Speed (Zale, Dec 6: "the real improvements"): coming back to Home moves the Home you left back in, instead of building it again
         (skeleton, photos, Summer camp, band and wall cost ~200 ms of style and layout per visit on a mid-range phone). Clicks are delegated
         to document and the timers check root, so moved nodes keep working. */
      var kn = KEEP.node;
      KEEP = null;
      while (kn.firstChild) el.appendChild(kn.firstChild);
      ['_hcT', '_pqT', '_lit', '_ps', '_fade', '_rotBusy', '_pickAt', '_cta', '_v'].forEach(function (k) {
        if (kn[k] !== undefined) el[k] = kn[k];
      });
      el.classList.add('pkh2');
      el.classList.add('h2-simple');
      if (kn.classList.contains('h2-ck')) el.classList.add('h2-ck');
      for (var si = 0; si < kn.style.length; si++) {
        var sp = kn.style[si];
        if (sp.indexOf('--') === 0) el.style.setProperty(sp, kn.style.getPropertyValue(sp));
      }
      root = el;
      built = key0;
      tucked = true;
      watchS1();
      vars._just = 1;
      requestAnimationFrame(function () {
        if (root === el) vars();
      });
      heroStart(); /* sizes came back with the nodes; re-check them in the next frame */
    }
    if (el !== root || !el.firstChild || built !== key0) {
      KEEP = null;
      root = el;
      built = key0;
      el.classList.add('pkh2');
      el.classList.add('h2-simple');
      el.innerHTML = skeleton(D);
      /* the live Home is drawn: a tap held on the instant first screen (0004-first-taps.js) goes through now */
      if (window.__pkFirstLive)
        setTimeout(function () {
          window.__pkFirstLive();
        }, 60);
      try {
        var HY = window.__pkHomeY;
        window.__pkHomeY = null;
        if (HY && window.__pkBackAt && Date.now() - window.__pkBackAt < 2500) {
          var putY = function () {
            var m3 = homeSc(el);
            if (m3) m3.scrollTop = HY.y;
          };
          putY();
          setTimeout(putY, 80);
          setTimeout(putY, 350);
        }
      } catch (x) {}
      guard(el);
      el._cta = '';
      lazyTk(el); /* step 3 hosts the Tickets day picker (#tk2), mounted when it comes near */
      var xp0 = '__mix';
      XPF = '';
      xpPick(xp0);
      if (!root._hcT) root._hcT = setInterval(hcTick, 4000);
      if (!root._pqT) root._pqT = setTimeout(pqTick, 7000);
      BL = null;
      WL = null;
      root._bd = D;
      drawBand();
      if (WALL) drawWall();
      tucked = true;
      watchS1();
      vars();
      vars._just = 1;
      heroStart();
    }
    drawCTA();
    if (el.querySelector('.tk2-home'))
      setTimeout(function () {
        try {
          window.sessionStorage.removeItem('pk27where');
        } catch (x) {}
      }, 0); /* the ticket steps run over Home: a reload stays on Home */
    if (window.__pkWantStep3 && Date.now() - window.__pkWantStep3 < 4000) {
      window.__pkWantStep3 = 0;
      setTimeout(toStep3, 250);
    } /* toStep3 re-aims itself and stops when the visitor scrolls (testing review r3) */
  }
  /* Zale Nov 20: a tap on a Summer camp card or icon opens that neighborhood's page; closing it returns to Summer camp */
  function xpCount(A) {
    var n = A.filter(function (k) {
        return k !== 'trails';
      }).length,
      t = A.indexOf('trails') >= 0;
    return n + (n === 1 ? ' neighborhood' : ' neighborhoods') + (t ? ' + the trails' : '');
  }
  function homeOpenHood(k) {
    if (!k || k === '__hero' || k === '__intro') return;
    if (k === 'trails') {
      if (window.__pkGoFarm) window.__pkGoFarm();
      else go('hoods');
      return;
    }
    try {
      localStorage.setItem('pk-h0', k);
      sessionStorage.setItem('pk-hcret', k);
      var mnO = homeSc();
      window.__pkHomeY = { y: mnO ? mnO.scrollTop : 0, t: Date.now() };
    } catch (x) {}
    window.__pkMapXP =
      XPF || ''; /* the place opens inside the chosen experience (Back to Music at Pickathon), design_home-34 */
    go('hood', { h: k });
  }
  function onClick(e) {
    var b = e.target.closest ? e.target.closest('button,[data-h2]') : null;
    /* the whole band card plays: the ring, and any bare strip between the photo's button and the words, belong to no button of their own, and
       closest() above finds the row behind the card instead (Zale Dec 25 20:13: every play symbol starts on the first tap; site_qa-83) */
    var card = e.target.closest && e.target.closest('.h2-s5 .h2-cc');
    if (card && (!b || !card.contains(b))) b = card.querySelector('.h2-cc-w') || b;
    if (!b) return;
    if (b.hasAttribute('data-h2tix')) {
      e.preventDefault();
      if (window.__pkTix && b.classList.contains('pk-tb2x')) {
        location.hash = window.__pkTix().href;
        return;
      }
      if (window.__pkTkSt && b.classList.contains('pk-tb2')) {
        location.hash = window.__pkTkSt.href;
        return;
      }
      doTix(tix());
      return;
    }
    /* step 3 hand-off (Zale Nov 28): Next on Home's day picker saves the days (pk-tk2 does that on this same click) and opens the Tickets page at "who's coming" */
    /* Next on step 3 opens the Tickets steps (Who, Travel, Order) as a sheet over Home; pk-tk2 handles that on this same click (Zale Nov 28: Home owns the whole ticket flow) */
    if (!root || !root.contains(b)) return;
    var cov = e.target.closest ? e.target.closest('article[data-h="__hero"]') : null;
    if (cov && root.contains(cov)) {
      var onIc = root.querySelector('[data-h2="xpto"].on');
      if (onIc) {
        homeOpenHood(onIc.getAttribute('data-xh'));
        return;
      }
    }
    var a = b.getAttribute('data-h2');
    if (a === 'cnext') {
      cardStep(1);
      return;
    }
    if (a === 'cprev') {
      cardStep(-1);
      return;
    }
    if (a === 'alldisc') {
      go('lineup');
      return;
    }
    if (a === 'cardarch') {
      toArchive(null);
      return;
    }
    if (a === 'psnd') {
      var sc = b.closest('.h2-cc'),
        sv = sc && sc.querySelector('video.h2-cc-pv');
      if (sv && hasSound(sv)) {
        sv.muted = !sv.muted;
        b.classList.toggle('is-on', !sv.muted);
        b.setAttribute('aria-label', (sv.muted ? 'Sound on' : 'Sound off') + b.getAttribute('aria-label').replace(/^Sound o(n|ff)/, ''));
        if (sv.paused) {
          try {
            sv.play();
          } catch (x) {}
        }
        return;
      }
      var sp = sc && sc.querySelector('.h2-cc-w');
      if (sp) sp.click();
      return;
    }
    if (a === 'barch' || a === 'bph') {
      var sl = $('.h2-s5', root),
        ba = sl && sl._L && sl._L[+b.getAttribute('data-i')];
      if (!ba) return;
      if (a === 'barch' || !ba.vu) {
        toArchive(ba.n);
        return;
      }
      try {
        if (/open\.spotify\.com/.test(ba.vu) && window.__pkOpenMusic) {
          window.__pkOpenMusic(ba.vu);
          return;
        } /* Zale, Dec 7: playing a card plays this row's own mix, starting at that card, not other clips from the same year */
        /* Dec 14 (Zale): Home drops you into Watch's Discoveries playlist, starting on the act you tapped. The list is Watch's own
           (window.__pkDiscList, published by Lineup and Watch); no song names, since not every episode has one. Until Watch publishes
           it, Home's own cards stand in, in Home order. */
        var bi = +b.getAttribute('data-i'),
          KC = { disc: 'Discovery', leg: 'Legend', dc: 'Deep cut' },
          W = discW(),
          BL = [],
          i0 = -1;
        if (W.length) {
          BL = W.map(function (v) {
            return Object.assign({}, v, { s: '', c: v.a || '' });
          });
          BL.forEach(function (v, k) {
            if (i0 < 0 && v.a === ba.n) i0 = k;
          });
          /* the tapped episode plays the card's own song, so the preview and the sound match (Zale Dec 7); the rest is Watch's list as is */
          if (i0 >= 0 && ba.vu && !/open\.spotify\.com/.test(ba.vu) && BL[i0].u !== ba.vu) BL[i0] = Object.assign({}, BL[i0], { u: ba.vu, y: ba.vy || ba.y, vn: '', si: '' });
          if (i0 < 0) {
            /* an act Watch doesn't carry: its Home set plays first, then Watch's list */
            BL.unshift({ u: ba.vu, a: ba.n, y: ba.vy || ba.y, s: '', c: ba.n, k: KC[ba.ctk] || '', th: ba.img || '', po: ba.p || '50% 40%' });
            i0 = 0;
          }
        } else {
          var seen = {};
          sl._L.forEach(function (z, k) {
            if (!z || !z.vu || /open\.spotify\.com/.test(z.vu) || seen[z.vu]) return;
            seen[z.vu] = 1;
            if (k === bi) i0 = BL.length;
            BL.push({ u: z.vu, a: z.n, y: z.vy || z.y, s: '', c: z.n, k: KC[z.ctk] || '', th: z.img || '', po: z.p || '50% 40%', vn: z.vn || '' });
          });
        }
        if (window.__pkRadio && BL.length) {
          window.__pkRadio(BL, 'Discoveries', true, null, { show: 'Discoveries', y: '', seasons: 1, chan: true }, Math.max(0, i0));
        } else if (window.__pkPlayVid) {
          var cc = clipCap(ba);
          window.__pkPlayVid(ba.vu, ba.n + (cc && cc !== 'Listen' ? ' · ' + cc : '') + ' · Pickathon ' + ba.y);
        }
      } catch (x) {}
      return;
    }
    if (a === 'hplay') {
      var pc = b.closest('article'),
        pk = b.getAttribute('data-h'),
        PL = xpSet(pk),
        px = PL[(pc && pc._n) || 0];
      if (px && px.vu && window.__pkPlayVid) {
        try {
          window.__pkPlayVid(px.vu, px.a + ' \u00b7 Pickathon ' + px.y);
        } catch (x) {}
      }
      return;
    }
    if (a === 'hcard') {
      var hk2 = b.getAttribute('data-h');
      if (hk2 === 'trails') {
        if (window.__pkGoFarm) window.__pkGoFarm();
        else go('hoods');
        return;
      }
      if (hk2) {
        try {
          localStorage.setItem('pk-h0', hk2);
          sessionStorage.setItem('pk-hcret', hk2);
          var mnH2 = homeSc();
          window.__pkHomeY = { y: mnH2 ? mnH2.scrollTop : 0, t: Date.now() };
        } catch (x) {}
        go('hood', { h: hk2 });
      }
      return;
    }
    if (a === 'hnxt') {
      hcStep(1);
      return;
    }
    if (a === 'hprev') {
      hcStep(-1);
      setTimeout(hcLabel, 450);
      return;
    }
    if (a === 'hgo2') {
      hcLabel();
      var hk3 = b.getAttribute('data-h');
      if (hk3) {
        try {
          localStorage.setItem('pk-h0', hk3);
          sessionStorage.setItem('pk-hcret', hk3);
          var mn3 = homeSc();
          window.__pkHomeY = { y: mn3 ? mn3.scrollTop : 0, t: Date.now() };
        } catch (x) {}
        go('hood', { h: hk3 });
      }
      return;
    } /* Zale Nov 12: the photo opens that neighborhood's own page (#/hood/<key>) */
    if (a === 'toplan') {
      go('info'); /* the top row's place line: Getting here lives in Plan your trip for now (design_studio-1149) */
      return;
    }
    if (a === 'allhoods') {
      /* Zale Nov 22 00:38: from Summer camp, the map opens on the chosen experience (Design Neighborhoods reads window.__pkMapXP, design_home-34) */ window.__pkMapXP =
        b.closest && b.closest('.h2-s3c') && XPF ? XPF : '';
      if (window.__pkGoFarm) window.__pkGoFarm();
      else go('hoods');
      return;
    }
    if (a === 'plan') {
      go('info');
      return;
    }
    if (a === 'lu27') {
      go('lineup');
      return;
    }
    if (a === 'xpgo') {
      xpEnter(b.getAttribute('data-xp'));
      return;
    }
    if (a === 'watchdisc') {
      /* Watch's Discoveries playlist from its first episode; until Watch publishes the list, the Watch page itself */
      var WD = discW();
      if (window.__pkRadio && WD.length)
        window.__pkRadio(
          WD.map(function (v) {
            return Object.assign({}, v, { s: '', c: v.a || '' });
          }),
          'Discoveries',
          true,
          null,
          { show: 'Discoveries', y: '', seasons: 1, chan: true },
          0
        );
      else toArchive(null);
      return;
    }
    if (a === 'pastlu') {
      go('lineup');
      setTimeout(function () {
        try {
          if (window.pkYearWall && !window.pkYearWall.isOpen()) window.pkYearWall.open(b);
        } catch (x) {}
      }, 500);
      return;
    }
    if (a === 'xcprev' || a === 'xcnext') {
      var xb = root && $('[data-h2="xcards"]', root);
      if (xb) xcStep(xb, a === 'xcnext' ? 1 : -1);
      return;
    }
    if (a === 'xcard') {
      var xl = ((root && $('[data-h2="xcards"]', root)) || {})._L || [],
        xc = xl[+b.getAttribute('data-i')];
      if (!xc) return;
      if (xc.vu && window.__pkPlayVid) {
        try {
          window.__pkPlayVid(xc.vu, xc.t + ' \u00b7 Pickathon ' + xc.y);
        } catch (x) {}
        return;
      }
      if (xc.k === '__build') {
        go('build');
        return;
      }
      if (xc.k === '__farm') {
        if (window.__pkGoFarm) window.__pkGoFarm();
        else go('hoods');
        return;
      }
      if (xc.xe) {
        /* R022 (Zale Dec 20 18:12, design_studio-866; Zale Dec 20 22:43 "none of these guides go to the right spot on the farm"):
           a Summer camp card opens its own Farm guide (window.__pkGlass.xp with the card's experience key, exactly as written) */
        var xe = xc.xe;
        homeKeepSpot(b);
        /* Dec 24 (design_farm-437): the Farm's own hook opens the guide; the tile hunt below is only the fallback (Camping, or an older Farm) */
        var xk = xe === 'Architecture' ? 'art' : String(xe).toLowerCase(),
          xh = false;
        try {
          xh = !!(window.__pkFarmGuide && window.__pkFarmGuide(xk));
        } catch (x) {}
        if (window.__pkGoFarm) window.__pkGoFarm();
        else go('hoods');
        if (xh) return;
        (function w(n) {
          /* the Farm's own guide picker button for this experience (data-xp), so it opens exactly as a tap there does */
          /* Dec 23 (Zale 13:18): the Farm's guide tiles are the glass card's now (button.pkgl-xp, data-glx); the older data-xp
             buttons still exist but no longer open a guide, so every slide landed on the Farm with nothing picked */
          var pb = [].slice.call(document.querySelectorAll('button.pkgl-xp[data-glx]')).filter(function (e) {
            return e.getAttribute('data-glx') === xe && e.offsetParent;
          })[0];
          if (!pb && n >= 12 && document.querySelector('button.pkgl-xp[data-glx]') && window.__pkGlass && window.__pkGlass.xp) {
            /* the Farm is up but has no tile for this experience (Camping): ask the glass card for it directly */
            try {
              window.__pkGlass.xp(xe);
            } catch (x) {}
            return;
          }
          if (pb) {
            try {
              pb.click();
            } catch (x) {}
          } else if (n < 50) setTimeout(function () {
            w(n + 1);
          }, 120);
          else if (window.__pkGlass && window.__pkGlass.xp)
            try {
              window.__pkGlass.xp(xe);
            } catch (x) {}
        })(0);
        return;
      }
      homeOpenHood(xc.k);
      return;
    }
    if (a === 'xpsel') {
      xpPick(b.getAttribute('data-xp'));
      return;
    }
    if (a === 'xpto') {
      var xk = b.getAttribute('data-xh'),
        bxt = $('[data-h2="hcards"]', root);
      if (bxt && window.matchMedia && matchMedia('(min-width:1000px)').matches && !b.classList.contains('on')) {
        xpGo(bxt, xk);
        return;
      }
      homeOpenHood(xk);
      return;
    } /* desktop: first click shows the place's photo, a click on the lit place (or the photo) opens it; phone: one tap opens */
    if (a === 'xpbuild') {
      go('build');
      return;
    }
    if (a === 'pqgo') {
      pqShow(+b.getAttribute('data-i') || 0, true);
      return;
    }
    if (a === 'face') {
      toArchive(b.getAttribute('data-n'));
      return;
    }
    if (a === 'climb') {
      try {
        if (window.pkOpenYear) {
          window.pkOpenYear(2019);
          return;
        }
      } catch (x) {}
      return;
    } /* Zale 23:34: the second beat, the 2019 poster climb on its year page */
    if (a === 'hpause') {
      heroPause(b);
      return;
    }
    if (a === 'tour') {
      var A = app();
      try {
        if (A && A.ssOpen) {
          A.ssOpen();
          return;
        }
      } catch (x) {}
      return;
    } /* the full-screen photo tour (the screensaver), as the old Home's "Photo tour" */
  }

  /* ---------- keeping in step with the app ---------- */
  /* Listen (Round 3.5, Zale: "I had no idea that little button was for listening"): the labeled button sits in the phone and tablet header row.
     It is a fixed float, so it follows the header's top (the test bar pushes the header down until the launch switch). Style: home2.css. */
  function hdTop() {
    var h = document.querySelector('#root header'),
      t = h ? Math.max(0, Math.round(h.getBoundingClientRect().top)) : 0;
    if (t !== hdTop._t) {
      hdTop._t = t;
      document.documentElement.style.setProperty('--pk-hd-top', t + 'px');
    }
  }
  function syncAll() {
    vars._just = 0;
    if (!hdTop._q)
      hdTop._q = requestAnimationFrame(function () {
        hdTop._q = 0;
        try {
          hdTop();
        } catch (e) {}
      });
    /* speed (Dec 6): the header offset is read in the next frame, not mid-render (the last value stays set meanwhile) */ try {
      drawHome();
    } catch (e) {
      if (window.console) console.error('pk-home2', e);
    }
    try {
      drawButtons();
    } catch (e) {
      if (window.console) console.error('pk-home2 tix', e);
    }
    try {
      if (!vars._just) vars();
      watchMain();
    } catch (e) {}
  } /* speed (Dec 6): Home's first draw already measured; a second pass forced another full style recalculation */
  var render0 = window.__render;
  if (typeof render0 === 'function')
    window.__render = function () {
      var r = render0.apply(this, arguments);
      syncAll();
      return r;
    };
  /* the instant first screen waits for this (0710-years-package.js, Dec 10): draw now if the data came first */
  window.__pkHomeReady = true;
  if (window.__pkFirstNode)
    try {
      window.__render();
    } catch (e) {}
  document.addEventListener('click', onClick);
  window.addEventListener('resize', function () {
    try {
      hdTop();
      vars();
    } catch (e) {}
  });
  var ro = null,
    roOn = null; /* the phone scroller changes height without a resize event (a bar above it opening or closing) */
  function watchMain() {
    var m = document.getElementById('pk-scroll-phone');
    if (m === roOn || !('ResizeObserver' in window)) return;
    if (ro) ro.disconnect();
    roOn = m;
    if (!m) return;
    ro = new ResizeObserver(function () {
      try {
        vars();
      } catch (e) {}
    });
    ro.observe(m);
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) syncAll();
  });
  try {
    new MutationObserver(function () {
      if (root && $('.h2-s2', root)) {
        root._ps = '';
        vars();
        drawBA();
      }
    }).observe(document.body, { attributes: true, attributeFilter: ['data-y'], subtree: true });
  } catch (e) {}
  setInterval(function () {
    if (!root || document.hidden) return;
    var s2 = $('.h2-s2', root);
    if (!s2) return;
    var r = s2.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) drawBA();
  }, 120); /* only while the poster is on screen */
  /* Nov 15 (speed): leaving Home pauses its photos that are still downloading, so the page you opened (the map, Tickets) is not queued
     behind them. Each paused photo keeps its address on itself and gets it back the moment you return to Home. */
  /* Dec 15 (Zale's smoothness test): Home is hidden while you visit another page, and the browser then resets each card row's
     sideways scroll to 0, so coming back showed a dimmed edge card (phone) or an empty gap (desktop). Save each row's position on
     the way out and put it back the moment Home shows again, before you can see it. */
  function rowsKeep(save) {
    if (!root) return;
    [].forEach.call(root.querySelectorAll('[data-h2="cards"],[data-h2="hcards"]'), function (r) {
      if (save) {
        if (r.getClientRects().length) r._pkSl = r.scrollLeft;
        return;
      }
      if (r._pkSl == null) return;
      var x = r._pkSl;
      var put = function () {
        if (!r.getClientRects().length || Math.abs(r.scrollLeft - x) < 2) return;
        var sb = r.style.scrollBehavior;
        r.style.scrollBehavior = 'auto';
        r.scrollLeft = x;
        r.style.scrollBehavior = sb;
        try { markMid(r); } catch (e) {}
      };
      put();
      requestAnimationFrame(put);
      setTimeout(put, 80);
      setTimeout(put, 300);
    });
  }
  window.addEventListener('pk-route-out', function () { rowsKeep(1); });
  function holdPics() {
    try {
      var home = !location.hash.replace(/^#\/?/, '');
      if (home) {
        rowsKeep(0);
        [].forEach.call(document.querySelectorAll('img[data-pkh-src]'), function (im) {
          var ss = im.getAttribute('data-pkh-ss'),
            s = im.getAttribute('data-pkh-src');
          im.removeAttribute('data-pkh-ss');
          im.removeAttribute('data-pkh-src');
          if (ss) im.setAttribute('srcset', ss);
          if (s) im.setAttribute('src', s);
        });
        return;
      }
      if (!root) return;
      rowsKeep(1);
      [].forEach.call(root.querySelectorAll('img[src]'), function (im) {
        if (im.complete || im.hasAttribute('data-pkh-src')) return;
        im.setAttribute('data-pkh-src', im.getAttribute('src') || '');
        if (im.hasAttribute('srcset')) {
          im.setAttribute('data-pkh-ss', im.getAttribute('srcset'));
          im.removeAttribute('srcset');
        }
        im.removeAttribute('src');
      });
    } catch (e) {}
  }
  window.addEventListener('hashchange', holdPics);
  window.__pkHome2 = {
    refresh: function () {
      built = '';
      if (root) root._cta = '';
      syncAll();
    },
    tix: function () {
      return tix();
    },
    remind: remindSheet,
  };
  syncAll();
  /* Dec 21 (Zale 01:32): when a player or full-screen panel opens over Home (html.pk-ovl, or the player's pk-dcblur), Home's preview
     clips pause, so nothing (Geese's loop) keeps moving behind what he is watching; they pick up again when it closes */
  (function () {
    var held = [];
    function sync() {
      var de = document.documentElement,
        on = de.classList.contains('pk-ovl') || de.classList.contains('pk-dcblur');
      if (!document.getElementById('pkh2')) return;
      if (cardsBox && cardsBox.isConnected && cardsBox._pvIO) pvRun(cardsBox); /* Before they were big: pauses under a panel, plays again after */
      function inPanel(v) {
        /* the clip the visitor opened lives inside the full-screen panel itself: leave that one playing */
        for (var e = v.parentElement; e && e !== document.body; e = e.parentElement) {
          var c = getComputedStyle(e);
          if (c.position === 'fixed' && parseInt(c.zIndex, 10) >= 100) return true;
        }
        return false;
      }
      if (on) {
        document.querySelectorAll('video').forEach(function (v) {
          if (!v.paused && !v.classList.contains('h2-cc-pv') && !inPanel(v)) {
            try {
              v.pause();
              held.push(v);
            } catch (x) {}
          }
        });
      } else if (held.length) {
        held.forEach(function (v) {
          try {
            if (v.isConnected) {
              var pr = v.play();
              if (pr && pr.catch) pr.catch(function () {});
            }
          } catch (x) {}
        });
        held = [];
      }
    }
    try {
      new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    } catch (x) {}
  })();
})();
