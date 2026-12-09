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
    DATES = 'Aug 5–8, 2027',
    DAYSW = 'Gates open Wed, Aug 4',
    DAYSS =
      'Gates open Wed, Aug 4'; /* Zale's rule (lead, Nov 11 night): Aug 5–8 with gates open Wed, Aug 4; Round 3's 'Aug 4–8' was wrong */
  var LSR = 'pk27remind';
  /* "Another neighborhood" leads with the strong ones (design: home.html), then the rest in data order */
  var LEAD = [
    'cherryhill',
    'woods',
    'galaxy',
    'windmill',
    'market',
    'coyote',
    'paddock',
    'lushcamp',
    'grove',
    'curation',
  ];
  var KIND = { stage: 'Stage neighborhood', around: 'Hangout neighborhood', camp: 'Camping neighborhood' },
    GROUPS = [
      ['stage', 'Stage'],
      ['around', 'Hangout'],
      ['camp', 'Camping'],
    ]; /* Zale Nov 23 13:50: Gathering is now Hangout */
  var HERO = 'i/r3-home-hero.jpg',
    ACT =
      'i/pk-paddock-c11.jpg'; /* HERO is only the fallback: the hero cycles data.homeHero (Round 3.5, Zale Nov 11 23:30) */
  var HERO_MS = 5000; /* each hero photo holds 5 s (the 5174 pace), with a slow settle from 104% (home2.css). No motion with reduced motion: the first frame stays. */
  var SIMPLE = !/[?&]fullhome=1\b/.test(
    location.search
  ); /* Zale Nov 15: the simpler Home (the neighborhood section is one photo and one button; the poster stays). The fuller version with the map and the emblem row stays at ?fullhome=1 */
  var WALL = /[?&]wall=1\b/.test(location.search); /* the name wall, for review only */
  var QUOTE = [
    'One of eight festivals to see this summer.',
    'The New York Times, 2026',
  ]; /* Zale, Nov 15: the current, stronger press line closes Home */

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
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4 L20 12 L7 20 Z"/></svg>';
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
        cta: 'Get tickets',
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
      if (window.__pkPagesLoad) {
        window.__pkPagesLoad('tickets', mountDays);
        window.__pkPagesLoad('acct');
      }
    } catch (x) {}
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
  function lazyTk(el) {
    var m = el.querySelector('[data-tk2-lazy]');
    if (!m) return;
    var started = false;
    try {
      var o = 0;
      try {
        o = JSON.parse(window.localStorage.getItem('pk27order') || 'null');
      } catch (x) {}
      if (o && o.at) {
        mountTk();
        if (!window.__pkWbScrolled) {
          window.__pkWbScrolled = 1;
          setTimeout(function () {
            var rd = false;
            try {
              rd = !!(window.__pkTk2 && window.__pkTk2.order && window.__pkTk2.order().ready);
            } catch (x) {}
            if (rd) toStep3();
          }, 500);
        }
        return;
      }
    } catch (x) {} /* only a ready order (the one Welcome back shows) opens at step 3 (testing review r2) */ /* a started order: Welcome back is ready at once */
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
      if (t < window.innerHeight + 1500) go();
    };
    document.addEventListener('scroll', near, true);
  }
  window.__pkToStep3 = function () {
    toStep3();
  };
  function toStep3() {
    mountTk();
    var e = document.getElementById('h2-h4');
    if (!e || !document.getElementById('pkh2')) return false;
    var go3 = function (sm) {
      var t = document.getElementById('h2-h4');
      if (!t) return;
      try {
        t.closest('.h2-bt').scrollIntoView({ behavior: sm ? 'smooth' : 'auto', block: 'start' });
      } catch (x) {
        t.scrollIntoView();
      }
    };
    var moved = false,
      stop = function () {
        moved = true;
      };
    ['touchstart', 'wheel', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, stop, { once: true, passive: true });
    });
    go3(true);
    setTimeout(function () {
      if (!moved) go3(false);
    }, 700);
    setTimeout(function () {
      if (!moved) go3(false);
    }, 1500);
    /* never yank a visitor who has started scrolling */ /* re-aim after images and the picker settle (testing review) */ return true;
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
    } catch (x) {}
  });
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
        offL || !onHome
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
    var tb = document.getElementById('pk-tb2');
    if (tb) {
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
    cur = null,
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
    var ids = hoodIds(d),
      cnt = function (g) {
        return ids.filter(function (i) {
          return d.hoods[i].k === g;
        }).length;
      };
    var h = '';
    /* 1 PROMISE (Zale, Nov 12 07:39): back to the build 5174 hero. The 25-photo shuffled gallery full-bleed, the headline over the photo, one line,
       the sale line, one button, Photo tour top right. No credit on the photo (credits stay in the data). Nothing else on this screen. */
    var HL = heroes(d);
    h +=
      '<section class="h2-s h2-s0" aria-labelledby="h2-h1"><div class="h2-ann" data-h2="ann" hidden></div><div class="h2-oh-ph" data-slot="home.hero" aria-hidden="true">' +
      HL.map(function (x, k) {
        return (
          '<img class="h2-hf' +
          (k ? '' : ' is-on') +
          '" ' +
          (k ? 'data-src' : 'src') +
          '="' +
          esc(x.i) +
          '" alt=""' +
          (x.p ? ' style="object-position:' + x.p + '"' : '') +
          (k ? ' loading="lazy"' : ' fetchpriority="high" loading="eager"') +
          ' decoding="async">'
        );
      }).join('') +
      '</div><div class="h2-oh-g" aria-hidden="true"></div>' +
      '<img class="h2-oh-bat" src="logo27-bat-only.png" alt="" width="214" height="212" decoding="async" aria-hidden="true">' +
      /* Zale, Nov 15: one button on the hero; Photo tour removed from Home */
      '<div class="h2-oh-in"><h1 class="h2-d h2-oh-h1 pkp-head" id="h2-h1">Your new favorite band is playing. You just haven’t met them yet.</h1>' +
      '<p class="h2-oh-what">A four-day music festival on a forest farm in Happy Valley, Oregon<span> · </span><b>' +
      DATES +
      '</b></p>' +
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
    var hPoster = SIMPLE ? '' : h;
    h =
      ''; /* Zale Nov 15: the poster now lives on the 2027 Lineup page; Home is hero, discoveries, neighborhoods, tickets */
    /* 3 PLACE (Round 3.5 hybrid, neighborhood panel Nov 11): the emblems are the picker; the photo says what the place is (kind, name, its title in gold)
       and cycles its preview set; a still farm map shows where it is (tints by kind, the picked outline in gold with its emblem). Photo or map opens Places. */
    if (SIMPLE) {
      /* Zale Nov 15: neighborhoods browse like Who's up next: one big card with the neighbors peeking, arrows on desktop, swipe on phone; the card opens its page; Explore all opens the map */
      ROT = ids.filter(function (i) {
        return d.hoods[i].k !== 'camp';
      });
      ROT0 = ROT.slice();
      ALLH = ids.slice();
      /* Zale Nov 19 12:03: Summer camp is ONE fixed stage. Top: title + the experience buttons (always there). Middle: the photo stage, which opens
         on a hero card and then walks every neighborhood (stages first, gathering places, camps later). Bottom: the neighborhood strip. A pick swaps the
         cards and the strip in place; nothing moves. Tap the lit button again to go back to the whole farm. */
      var XOVI = [
        { i: 'i/r3-hood-paddock.jpg', p: '50% 35%' },
        { i: 'i/r35-grove-1.jpg', p: '50% 40%' },
        { i: 'i/p656.jpg', p: '50% 55%' },
        { i: 'i/pk-paddock-01.jpg', p: '50% 45%' },
      ];
      ALLH = ids.slice();
      ROT0 = xpAll(ids).filter(function (k) {
        return d.hoods[k].k !== 'camp';
      });
      ROT = ROT0.slice();
      XPF = 'Architecture';
      h +=
        '<div class="h2-bt h2-bt-s3"><p class="h2-btn" aria-hidden="true">2</p><h2 class="h2-bth" id="h2-h3">Summer camp for your soul</h2></div><section class="h2-s h2-s3 h2-xcs" aria-labelledby="h2-h3">' +
        '<div class="h2-s5head h2-s5head-x"><div><p class="h2-btl">' +
        esc(XINTRO[0]) +
        '</p><p class="h2-xday">' +
        esc(XINTRO[1]) +
        '</p><p class="h2-xfacts" data-h2="xfx"></p></div>' +
        '<div class="h2-cc-nav"><button type="button" class="h2-pill h2-s5top h2-anb" data-h2="allhoods">Explore the map</button></div></div>' +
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
        '<p class="h2-xcm"><button type="button" class="h2-xcmb" data-h2="allhoods">Find it on the map <span aria-hidden="true">\u2192</span></button><button type="button" class="h2-xcmb" data-h2="xpbuild">Build with us <span aria-hidden="true">\u2192</span></button></p></section>';
    } else {
      h +=
        '<section class="h2-s h2-s3" aria-labelledby="h2-h3"><div class="h2-s3head"><h2 class="h2-d h2-sec pkp-head" id="h2-h3">Summer camp for your soul</h2><p class="h2-sub h2-s3sub">' +
        'Forest stages, a barn, an orchard. Every turn leads somewhere new.' +
        (SIMPLE ? '' : ' Pick one and step inside.') +
        '</p></div>' +
        '<div class="h2-hmv"><button type="button" class="h2-hood" data-h2="hood"><img class="h2-hp is-on" alt="" decoding="async"><img class="h2-hp" alt="" decoding="async" aria-hidden="true">' +
        '<span class="h2-hood-o"><span class="h2-hood-k" data-h2="hk"></span><span class="h2-d h2-hood-n pkp-head" data-h2="hn"></span><span class="h2-hood-tag" data-h2="htag"></span></span>' +
        '<span class="h2-hood-go" aria-hidden="true"><span>Explore</span>' +
        CHEV +
        '</span></button>' +
        (SIMPLE ? '' : '<button type="button" class="h2-hmap" data-h2="hmap">' + mapSVG(d) + '</button>') +
        '</div>' +
        /* Zale Nov 12 07:39: the twenty emblems as ONE swipe row, grouped Stage, Gathering, Camping, a small kind label where each group starts */
        (SIMPLE
          ? ''
          : '<div class="h2-strip" role="group" aria-label="Pick a neighborhood">' +
            GROUPS.map(function (g) {
              var L = ids.filter(function (i) {
                return d.hoods[i].k === g[0];
              });
              return (
                '<div class="h2-sg" data-g="' +
                g[0] +
                '"><p class="h2-sg-k" aria-hidden="true"><i class="h2-dot"></i>' +
                g[1] +
                '</p><div class="h2-sg-r">' +
                L.map(function (i) {
                  var H = d.hoods[i];
                  return (
                    '<button type="button" class="h2-em" data-h="' +
                    i +
                    '" aria-pressed="false" aria-label="' +
                    esc(H.n) +
                    ', ' +
                    KIND[H.k] +
                    '" title="' +
                    esc(H.n) +
                    '"><img src="farmmap/ic/c_' +
                    i +
                    '.webp?v=1" alt="" width="48" height="48" loading="lazy" onerror="this.onerror=null;this.src=\'' +
                    esc(H.icw || 'ic2/' + i + '.png') +
                    '\'"></button>'
                  );
                }).join('') +
                '</div></div>'
              );
            }).join('') +
            '</div>') +
        (SIMPLE
          ? '<div class="pk-cl-btns h2-nbt"><button type="button" class="pk-bkb pri pk-cl-ex" data-h2="hgo"></button><button type="button" class="pk-cl-an pk-cl-anb" data-h2="hnext">↻ Another neighborhood</button></div></section>' /* Zale Nov 15: the poster's two-button pattern: Explore <this place> opens its page, Another neighborhood swaps the photo; the big map lives on the Places tab */
          : '<div class="h2-row h2-s3row"><button type="button" class="h2-pill" data-h2="allhoods">Explore all neighborhoods</button></div></section>');
    }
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
    var hPress = PQ.length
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
      '<p class="h2-s4q h2-s6q"><button type="button" data-h2="lu27">The ' +
      YEAR +
      ' lineup<span aria-hidden="true"> \u2192</span></button><button type="button" data-h2="plan">Plan your trip<span aria-hidden="true"> \u2192</span></button><button type="button" data-h2="xpbuild">Build with us<span aria-hidden="true"> \u2192</span></button></p></section>';
    /* 2 CONCEPT (Round 3 E1/E2, Zale approved the blend Nov 11): one Discovery at a time, the fact first. The photo and the gold pill play
       the video; the words open the archive at that artist; Another discovery walks the ranking; See all opens the archive. */
    /* 2 CONCEPT (Zale Nov 12 ~08:20): a carousel again, as build 5174, in today's ranking (magnitude_dec). Card: the photo full-bleed with the
       transparent play ring centered when there is a clip (no gold pill); kind left and first year right; name; the fact; the clip and
       "Pickathon YYYY" in the caption. Photo plays, words open the archive at that artist. See all Discoveries under it. Filled by drawBand(). */
    var hBand =
      '<div class="h2-bt h2-bt-s5"><p class="h2-btk">Why Pickathon?</p><p class="h2-btn" aria-hidden="true">1</p><h2 class="h2-bth" id="h2-h5">See bands before they\u2019re big</h2></div><section class="h2-s h2-s5" aria-labelledby="h2-h5">' +
      '<div class="h2-s5head"><div><p class="h2-btl">Few people knew these bands before Pickathon.</p></div>' +
      '<div class="h2-cc-nav"><button type="button" class="h2-pill h2-s5top h2-anb" data-h2="alldisc">The 2027 lineup</button><button type="button" class="h2-ib" data-h2="cprev" aria-label="Previous discoveries">' +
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
      '<div class="pk-cl-btns h2-two"><button type="button" class="pk-bkb pri pk-cl-ex" data-h2="alldisc">The 2027 lineup</button></div>' +
      '<p class="h2-pastw"><button type="button" class="h2-pastl" data-h2="pastlu">Every past lineup, then and now \u2192</button></p></section>'; /* Zale, Nov 24 15:15: one link for fans who came before (user_testing-5); opens the Lineup page with its year picker */
    return (
      hP + hBand + hPoster + hPlace + hPress + h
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
      line = 'Tickets are running out';
      btn = 'Get tickets';
    } else line = t.side[0] || '';
    return (
      (line ? '<p class="h2-oh-sea pk-krtk">' + esc(line) + '</p>' : '') +
      '<button type="button" class="h2-oh-btn' +
      (sale ? ' is-sale' : '') +
      '" data-h2tix="1">' +
      esc(btn) +
      '</button>'
    );
  }
  function ctaKey(t) {
    return t ? [t.w, t.cta, t.from, t.side.join('|'), window.innerWidth >= 1200].join('#') : '-';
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
            : /* copy_review-32: the hero already says "Tickets are running out" */ (t.side[0] || 'Tickets open soon') +
              (t.side[1] ? ', ' + t.side[1] : '') +
              '.';
    if (c6) c6.innerHTML = ctaHTML(t, false);
    $$('[data-h2="from"]', root).forEach(function (e) {
      e.textContent = t ? t.from : '';
    });
  }
  /* the still farm map: farmmap/home-map.webp under the outlines from farmmap/index.html (make_hoods.py). One SVG; the picked outline and pin move. */
  var HH = {
    size: [2041, 3810],
    shapes: {
      woods:
        'M1730,1220 1726,1224 1725,1236 1721,1240 1702,1245 1687,1244 1679,1250 1664,1254 1652,1263 1636,1295 1633,1324 1636,1336 1636,1350 1644,1358 1647,1367 1665,1386 1666,1396 1670,1399 1682,1401 1707,1422 1707,1434 1709,1436 1743,1434 1749,1436 1757,1446 1778,1446 1790,1449 1845,1412 1861,1383 1883,1324 1868,1312 1861,1303 1850,1298 1829,1281 1825,1268 1824,1241 1817,1229 1813,1229 1813,1242 1808,1249 1778,1250 1768,1240 1749,1236 1745,1232 1745,1227 1741,1221Z',
      paddock:
        'M1284,2639 1280,2639 1275,2650 1274,2673 1270,2677 1264,2677 1223,2643 1189,2635 1180,2636 1176,2632 1174,2619 1166,2616 1158,2606 1145,2605 1113,2572 1027,2634 1002,2682 990,2697 989,2710 929,2743 893,2779 879,2816 860,2879 856,2909 842,2917 846,2989 849,2991 916,2993 954,2990 976,2983 982,2984 1001,2966 1015,2964 1018,2960 1018,2949 1034,2933 1054,2932 1060,2927 1060,2905 1064,2901 1070,2901 1088,2917 1096,2917 1125,2884 1124,2870 1121,2867 1125,2852 1136,2846 1153,2847 1158,2841 1158,2807 1173,2796 1173,2771 1182,2755 1188,2755 1192,2759 1189,2771 1213,2772 1215,2771 1213,2762 1220,2757 1236,2763 1262,2766 1278,2763 1296,2752 1305,2723 1295,2704 1295,2696 1292,2691 1294,2681 1290,2673 1291,2664 1288,2658 1289,2651Z',
      cherryhill:
        'M1358,2184 1344,2192 1294,2239 1314,2264 1321,2317 1321,2329 1308,2352 1308,2360 1312,2365 1312,2410 1318,2421 1331,2430 1414,2433 1436,2429 1450,2415 1446,2400 1445,2382 1450,2360 1458,2342 1458,2318 1463,2312 1472,2309 1480,2285 1494,2272 1497,2266 1496,2245 1485,2233 1486,2204 1471,2202 1467,2198 1467,2190 1464,2188 1391,2182Z',
      grove:
        'M1305,2358 1295,2362 1292,2380 1282,2394 1221,2425 1190,2427 1188,2439 1175,2448 1175,2469 1171,2473 1158,2473 1154,2469 1154,2461 1148,2462 1115,2547 1112,2569 1139,2596 1154,2584 1163,2582 1169,2583 1173,2587 1173,2595 1176,2598 1189,2598 1199,2591 1206,2595 1237,2595 1241,2592 1241,2583 1245,2579 1251,2579 1269,2589 1350,2666 1355,2668 1368,2649 1389,2629 1395,2629 1400,2633 1408,2632 1430,2609 1430,2602 1441,2596 1445,2583 1444,2571 1452,2564 1459,2472 1456,2436 1452,2421 1449,2419 1438,2429 1414,2434 1336,2432 1329,2430 1317,2421 1311,2410 1311,2365Z',
      windmill:
        'M909,2446 900,2446 887,2454 838,2465 804,2487 763,2471 734,2465 729,2466 723,2473 723,2478 743,2508 769,2617 770,2630 760,2657 792,2728 771,2806 822,2856 843,2915 851,2913 855,2909 861,2872 883,2801 893,2777 929,2742 975,2715 987,2712 989,2697 1001,2682 1022,2639 1031,2630 1111,2572 1114,2547 1030,2514 1026,2510 1026,2501 1020,2494 1010,2495 1007,2500 1007,2508 1002,2513 985,2519 957,2507 953,2503 953,2493 948,2488 939,2488 934,2492 928,2492 914,2468 914,2452Z',
      galaxy:
        'M957,3071 957,3123 953,3127 944,3129 944,3159 971,3161 976,3168 976,3188 986,3191 1005,3192 1023,3177 1051,3176 1074,3193 1095,3193 1126,3189 1125,3128 1115,3126 1111,3122 1110,3070 1050,3067 1046,3069 960,3069Z',
      lucky:
        'M907,2994 847,2993 847,3091 840,3096 829,3096 824,3101 824,3125 820,3129 816,3255 812,3259 796,3262 717,3263 717,3360 943,3362 948,3315 940,3304 940,3284 952,3270 954,3247 952,3208 956,3204 968,3203 974,3199 975,3168 968,3161 950,3161 943,3156 943,3129 938,3127 894,3127 887,3122 887,3033 907,2999Z',
      farmhouse:
        'M1375,3294 1357,3281 1334,3281 1324,3286 1311,3302 1310,3315 1306,3319 1298,3320 1290,3328 1283,3323 1282,3275 1273,3272 1263,3273 1256,3268 1256,3225 1141,3225 1141,3235 1202,3237 1206,3241 1205,3266 1198,3271 1163,3271 1162,3274 1169,3286 1169,3293 1130,3331 1130,3339 1137,3358 1146,3366 1142,3381 1135,3390 1135,3409 1128,3414 917,3413 918,3549 924,3551 1192,3554 1194,3398 1201,3393 1282,3393 1289,3383 1311,3382 1320,3376 1399,3376 1399,3361 1370,3361 1363,3356 1363,3352 1373,3343 1382,3329 1382,3309Z',
      curation:
        'M440,3545 430,3560 427,3574 426,3691 429,3706 443,3727 463,3739 499,3742 539,3742 543,3740 623,3741 644,3732 651,3733 651,3727 662,3713 668,3695 668,3576 662,3557 650,3543 641,3536 623,3529 473,3528 454,3534Z',
      refuge:
        'M1913,1946 1858,1926 1820,1919 1775,1918 1739,1924 1739,1934 1735,1938 1727,1940 1723,1958 1722,2008 1727,2034 1728,2083 1716,2155 1732,2186 1791,2187 1789,2148 1794,2143 1912,2112 1916,2109 1921,2012 1917,1994 1918,1984Z',
      coyote:
        'M1166,2062 1174,2099 1238,2178 1292,2238 1296,2237 1344,2191 1359,2183 1391,2181 1457,2186 1468,2192 1469,2201 1487,2201 1487,2192 1494,2176 1494,2155 1505,2148 1529,2088 1533,2084 1542,2083 1545,2080 1545,2055 1540,2049 1531,2049 1523,2054 1492,2052 1451,2027 1395,2021 1389,2016 1388,2010 1384,2007 1375,2007 1364,2017 1255,2006 1201,2018 1179,2038 1178,2046Z',
      market:
        'M1678,2051 1546,2056 1546,2079 1542,2083 1531,2085 1507,2145 1495,2155 1495,2176 1488,2192 1486,2233 1497,2245 1498,2266 1495,2272 1482,2283 1474,2307 1470,2311 1462,2313 1459,2318 1459,2342 1447,2373 1447,2400 1457,2436 1460,2472 1453,2562 1445,2571 1445,2585 1442,2591 1442,2617 1445,2620 1468,2620 1519,2663 1520,2667 1536,2676 1550,2676 1572,2668 1642,2668 1634,2287 1643,2254 1647,2250 1659,2247 1662,2242 1662,2214 1656,2205 1665,2167 1669,2163 1681,2162 1685,2158 1685,2123 1675,2115 1682,2055Z',
      orchard:
        'M949,3319 944,3362 971,3365 983,3383 1129,3386 1135,3388 1139,3385 1146,3369 1136,3358 1130,3345 1129,3331 1148,3312 1083,3304 1071,3290 1054,3279 1026,3280 1019,3284 1004,3302 990,3304 988,3309 976,3319Z',
      welcomelot:
        'M1789,3524 1783,3532 1776,3550 1775,3655 1778,3683 1786,3698 1796,3708 1809,3716 1826,3720 1967,3720 1992,3712 2008,3697 2018,3672 2018,3555 2009,3531 1994,3516 1972,3507 1824,3506 1805,3512Z',
      quailtrail:
        'M1822,1429 1790,1450 1778,1447 1759,1447 1752,1442 1752,1439 1748,1439 1765,1511 1765,1529 1761,1537 1761,1563 1764,1566 1776,1567 1780,1571 1790,1622 1790,1668 1782,1730 1774,1764 1754,1801 1723,1832 1706,1830 1700,1837 1700,1854 1678,1883 1668,1904 1660,1931 1657,1953 1658,1997 1670,2049 1678,2051 1682,2055 1676,2117 1686,2123 1686,2144 1712,2152 1716,2148 1727,2083 1726,2034 1721,2008 1722,1958 1725,1944 1738,1935 1737,1917 1748,1899 1806,1846 1829,1815 1835,1815 1848,1823 1873,1823 1882,1818 1895,1802 1895,1773 1890,1763 1871,1749 1858,1749 1851,1744 1859,1712 1857,1645 1841,1568 1824,1430Z',
      southcamp:
        'M1439,3448 1431,3442 1429,3433 1425,3431 1395,3431 1391,3434 1390,3441 1383,3446 1330,3446 1323,3441 1323,3429 1317,3423 1287,3423 1279,3428 1271,3423 1239,3423 1235,3427 1235,3438 1231,3442 1195,3444 1193,3551 1186,3556 1057,3554 1050,3549 1054,3538 1054,3529 1049,3522 1023,3523 1020,3527 1020,3540 1023,3548 1016,3553 924,3552 917,3547 916,3443 900,3441 874,3442 868,3440 750,3440 739,3438 737,3439 732,3721 740,3724 860,3724 864,3726 884,3724 892,3726 922,3725 926,3727 943,3725 947,3727 982,3726 993,3728 1010,3726 1014,3728 1044,3727 1057,3729 1071,3727 1076,3729 1105,3728 1113,3730 1131,3728 1137,3730 1197,3729 1201,3731 1317,3731 1321,3733 1347,3731 1351,3733 1380,3732 1396,3734 1408,3732 1412,3734 1434,3733 1435,3717 1433,3700 1436,3657 1437,3489 1439,3486 1437,3457Z',
      willowcamp:
        'M1531,3524 1521,3540 1517,3558 1517,3667 1523,3690 1538,3708 1551,3716 1568,3720 1706,3720 1719,3718 1734,3712 1750,3697 1760,3671 1760,3555 1751,3531 1736,3516 1714,3507 1566,3506 1547,3512Z',
      courtyard:
        'M952,3206 955,3240 953,3270 941,3284 941,3304 944,3310 954,3318 973,3319 980,3316 992,3303 1005,3301 1020,3282 1029,3278 1056,3279 1070,3288 1081,3303 1140,3310 1151,3309 1169,3292 1159,3268 1146,3252 1135,3232 1134,3209 1128,3202 1127,3193 1075,3194 1051,3177 1025,3177 1016,3182 1007,3192 983,3192 978,3190 976,3191 976,3200 972,3204Z',
      wildcamp:
        'M1622,54 1612,55 1603,64 1574,36 1553,32 1532,37 1501,49 1440,81 1420,84 1399,77 1368,78 1351,83 1323,98 1288,92 1271,92 1246,97 1225,105 1213,103 1193,75 1189,65 1178,52 1170,48 1134,47 1089,31 1055,26 1017,32 997,40 974,43 944,39 935,35 925,41 910,39 906,42 930,32 905,27 874,29 846,39 801,79 738,164 667,242 654,262 645,281 637,289 627,291 593,285 566,291 520,291 491,297 465,307 428,335 393,355 373,373 369,381 367,403 370,430 368,447 380,438 378,446 368,453 366,482 373,500 388,514 400,520 406,527 406,532 396,552 396,581 401,596 414,619 432,639 459,658 479,667 527,675 550,687 554,691 554,697 542,707 526,708 522,716 521,728 469,780 443,819 423,867 416,874 397,885 368,911 364,912 348,907 334,909 314,929 314,963 328,996 345,1017 389,1044 410,1060 434,1085 455,1102 455,1108 447,1117 438,1118 411,1103 392,1085 368,1067 346,1061 330,1061 305,1070 289,1093 283,1111 284,1134 302,1175 302,1182 307,1194 310,1223 301,1317 302,1363 307,1406 319,1461 339,1518 344,1526 348,1547 390,1561 395,1566 399,1594 456,1659 502,1695 529,1727 554,1767 577,1810 587,1844 638,1918 640,1929 638,1966 632,1972 621,1973 602,1989 592,1988 585,1981 574,1977 555,1978 546,1982 535,1995 535,2004 538,2010 543,2012 554,2025 561,2028 569,2038 578,2043 597,2061 597,2068 602,2079 606,2080 612,2088 622,2127 632,2184 633,2198 629,2203 631,2216 635,2221 638,2240 653,2250 658,2245 671,2211 750,2116 787,2042 806,1979 809,1947 808,1850 803,1813 788,1743 783,1695 781,1545 769,1500 771,1424 778,1373 784,1351 796,1326 835,1288 880,1253 928,1205 975,1133 997,1091 1001,1034 1020,968 1095,852 1130,815 1168,791 1278,730 1317,701 1425,665 1462,643 1482,619 1527,541 1579,472 1586,459 1586,447 1597,437 1619,385 1638,348 1669,297 1664,272 1656,259 1661,235 1665,229 1664,153 1659,96 1650,86 1631,79 1626,74 1627,60Z',
      lushcamp:
        'M603,2247 603,2285 633,2285 636,2279 636,2252 634,2247 627,2245 607,2245ZM1668,302 1659,313 1620,385 1599,435 1587,447 1586,461 1580,472 1528,541 1483,619 1462,644 1425,666 1317,702 1278,731 1168,792 1133,814 1096,852 1024,962 1019,973 1002,1034 998,1091 976,1133 929,1205 880,1254 835,1289 797,1326 785,1351 779,1373 772,1424 770,1500 782,1545 784,1695 789,1743 804,1813 809,1850 810,1947 807,1979 788,2042 751,2116 672,2211 650,2270 654,2330 688,2416 721,2472 734,2464 763,2470 801,2485 806,2485 836,2465 891,2452 899,2446 907,2445 915,2452 915,2468 927,2492 931,2495 938,2488 949,2488 954,2493 955,2505 985,2518 1006,2510 1007,2498 1011,2494 1018,2493 1026,2499 1028,2512 1114,2545 1142,2474 1149,2469 1157,2473 1173,2472 1174,2449 1187,2440 1187,2430 1191,2426 1219,2425 1284,2392 1291,2380 1292,2366 1303,2359 1321,2327 1312,2262 1237,2178 1173,2099 1165,2062 1177,2046 1178,2038 1187,2032 1198,2018 1254,2005 1367,2017 1374,2007 1382,2006 1389,2011 1392,2020 1451,2026 1491,2051 1525,2053 1530,2049 1538,2048 1547,2054 1623,2053 1669,2048 1656,1989 1656,1953 1662,1917 1677,1883 1699,1854 1700,1835 1708,1829 1720,1833 1753,1801 1773,1764 1781,1730 1788,1679 1789,1622 1778,1568 1767,1567 1760,1562 1762,1549 1760,1537 1764,1529 1764,1511 1746,1437 1724,1435 1718,1438 1710,1437 1706,1433 1706,1421 1682,1402 1669,1399 1665,1395 1664,1386 1646,1367 1642,1356 1635,1350 1635,1336 1632,1329 1635,1295 1650,1265 1657,1258 1668,1251 1680,1249 1689,1243 1702,1244 1725,1238 1724,1227 1729,1220 1740,1220 1746,1227 1746,1234 1767,1239 1776,1249 1801,1249 1810,1245 1811,1216 1804,1182 1803,1157 1773,1101 1774,1093 1780,1085 1793,1055 1800,1025 1801,971 1793,932 1782,904 1746,852 1711,824 1694,816 1684,806 1685,793 1706,776 1720,751 1722,720 1717,705 1710,695 1710,679 1701,671 1686,669 1649,643 1643,635 1644,623 1640,616 1631,615 1623,624 1616,624 1585,607 1560,589 1558,554 1578,535 1612,515 1656,495 1688,460 1691,438 1696,429 1703,394 1696,383 1689,361 1678,341 1671,304Z',
    },
    pts: {
      woods: [82.999, 33.675],
      paddock: [50.661, 74.619],
      cherryhill: [65.36, 62.021],
      grove: [69.77, 68.32],
      windmill: [41.842, 68.32],
      galaxy: [53.601, 80.919],
      lucky: [41.842, 86.168],
      farmhouse: [56.541, 87.218],
      curation: [24.204, 96.667],
      refuge: [87.408, 51.522],
      coyote: [60.951, 54.672],
      courtyard: [59.481, 81.969],
      market: [75.649, 66.22],
      orchard: [38.902, 83.018],
      welcomelot: [88.878, 96.667],
      lushcamp: [54.483, 37.454],
      quailtrail: [75.649, 38.924],
      southcamp: [47.722, 93.517],
      wildcamp: [35.963, 13.202],
      willowcamp: [75.649, 96.667],
    },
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
  var HB = {
    woods: [1756.3, 1318.0],
    paddock: [1005.6, 2803.4],
    cherryhill: [1386.3, 2284.8],
    grove: [1331.9, 2508.8],
    windmill: [875.9, 2575.4],
    galaxy: [1063.2, 3102.6],
    lucky: [813.4, 3296.2],
    farmhouse: [1345.9, 3316.8],
    curation: [547.7, 3623.1],
    refuge: [1784.7, 1985.1],
    coyote: [1323.3, 2080.3],
    courtyard: [1039.0, 3212.9],
    market: [1532.7, 2418.1],
    orchard: [1041.9, 3314.9],
    welcomelot: [1897.3, 3589.7],
    lushcamp: [1111.4, 1468.9],
    quailtrail: [1857.4, 1784.5],
    southcamp: [861.5, 3564.3],
    wildcamp: [736.5, 520.6],
    willowcamp: [1639.5, 3590.1],
  }; /* Zale Nov 14: each neighborhood's printed badge center on the 2026 map (artwork/map/badges_2026.csv) */
  function mapSVG(d) {
    if (!HH) return '';
    var W = HH.size[0],
      H = HH.size[1];
    return (
      '<svg class="h2-msvg" viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><image href="farmmap/home-map.webp?v=3" x="0" y="0" width="' +
      W +
      '" height="' +
      H +
      '"/>' +
      '<g class="h2-mt">' +
      Object.keys(HH.shapes)
        .map(function (k) {
          var o = d.hoods[k];
          return o ? '<path class="k-' + esc(o.k) + '" data-h="' + k + '" d="' + HH.shapes[k] + '"/>' : '';
        })
        .join('') +
      '</g>' +
      '<path class="h2-mhalo" d=""/><path class="h2-msel" d=""/>' +
      '<g class="h2-mics">' +
      Object.keys(HB)
        .map(function (k) {
          var p = HB[k];
          return d.hoods[k]
            ? '<image class="h2-mic" data-h="' +
                k +
                '" href="farmmap/ic/c_' +
                k +
                '.webp?v=1" x="' +
                (p[0] - 50) +
                '" y="' +
                (p[1] - 50) +
                '" width="100" height="100"/>'
            : '';
        })
        .join('') +
      '</g></svg>'
    );
  }
  /* Zale Nov 14: a pick glides the map in on that neighborhood (about 2x), lights its outline and enlarges its icon; one smooth move, no pinch or pan on Home */
  var mvT = 0;
  function mapPick(k) {
    var sv = root && $('.h2-msvg', root);
    if (!sv || !HH) return;
    var W = HH.size[0],
      H = HH.size[1],
      c = HB[k] || [((HH.pts[k] || [50, 50])[0] / 100) * W, ((HH.pts[k] || [50, 50])[1] / 100) * H];
    var bw = sv.clientWidth || 1,
      bh = sv.clientHeight || 1,
      Z = 2.4;
    sv.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    var vw = W,
      vh = H;
    if (bw / bh < W / H) vw = (H * bw) / bh;
    else vh = (W * bh) / bw;
    vw /= Z;
    vh /= Z;
    var x0 = Math.max(0, Math.min(W - vw, c[0] - vw / 2)),
      y0 = Math.max(0, Math.min(H - vh, c[1] - vh / 2)),
      to = [x0, y0, vw, vh];
    var from = (sv.getAttribute('viewBox') || '0 0 ' + W + ' ' + H).split(/\s+/).map(Number),
      t0 = 0,
      id = ++mvT;
    var put = function (v) {
      sv.setAttribute(
        'viewBox',
        v
          .map(function (n) {
            return n.toFixed(1);
          })
          .join(' ')
      );
    };
    var sc = bw / vw,
      sel = $('.h2-msel', sv),
      hal = $('.h2-mhalo', sv);
    sel.setAttribute('d', HH.shapes[k] || '');
    sel.style.strokeWidth = (2.5 / sc).toFixed(1);
    hal.setAttribute('d', HH.shapes[k] || '');
    hal.style.strokeWidth = (10 / sc).toFixed(1);
    $$('.h2-mic', sv).forEach(function (im) {
      var on = im.getAttribute('data-h') === k,
        p = HB[im.getAttribute('data-h')],
        s = on ? 150 : 100;
      im.classList.toggle('on', on);
      im.setAttribute('x', p[0] - s / 2);
      im.setAttribute('y', p[1] - s / 2);
      im.setAttribute('width', s);
      im.setAttribute('height', s);
    });
    if (reduced() || !from[2] || from.length !== 4) {
      put(to);
      return;
    }
    var step = function (ts) {
      if (id !== mvT) return;
      if (!t0) t0 = ts;
      var u = Math.min(1, (ts - t0) / 450),
        e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      put(
        from.map(function (f, i) {
          return f + (to[i] - f) * e;
        })
      );
      if (u < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  /* which neighborhood is under a tap on the Home map: an icon first, then the area (its outline), then the nearest icon within reach */
  function mapHit(e) {
    var sv = root && $('.h2-msvg', root);
    if (!sv || !HH || !sv.getScreenCTM) return null;
    var pt = sv.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    var q = pt.matrixTransform(sv.getScreenCTM().inverse()),
      best = null,
      bd = 1e9;
    Object.keys(HB).forEach(function (k) {
      if (!D.hoods[k]) return;
      var dx = HB[k][0] - q.x,
        dy = HB[k][1] - q.y,
        dd = Math.sqrt(dx * dx + dy * dy);
      if (dd < bd) {
        bd = dd;
        best = k;
      }
    });
    if (bd <= 55) return best;
    var ps = $$('.h2-mt path', sv),
      i;
    for (i = 0; i < ps.length; i++) {
      try {
        if (ps[i].isPointInFill(q)) return ps[i].getAttribute('data-h');
      } catch (x) {}
    }
    return bd <= 160 ? best : null;
  }
  /* the photo: the photo director's preview set for the place (lead first), cycling every 4 s while the section is on screen; still with reduced motion */
  var hpI = 0,
    hpT = null;
  function hoodSet(k) {
    var L = (HH && HH.prev && HH.prev[k]) || [];
    if (!L.length) {
      var im = hoodImg(D, k),
        o = D.hoods[k] || {};
      if (im) L = [{ i: im, p: im === o.i && o.p ? o.p[0] + '% ' + o.p[1] + '%' : '' }];
    }
    return L;
  }
  function hoodShow(k, n, fade) {
    var L = hoodSet(k);
    if (!L.length || !root) return;
    var x = L[n % L.length],
      I = $$('.h2-hp', root);
    if (I.length < 2) return;
    var on = I[0].classList.contains('is-on') ? 0 : 1,
      nx = fade ? 1 - on : on,
      el = I[nx],
      phone = window.innerWidth < 600;
    var go = function () {
      el.style.objectPosition = (phone || window.innerWidth < 1200) && x.p ? x.p : '';
      if (fade) {
        I[on].classList.remove('is-on');
        el.classList.add('is-on');
      }
    };
    el.alt = (D.hoods[k] || {}).n ? D.hoods[k].n + ' at Pickathon' : '';
    if (el.getAttribute('src') === x.i) go();
    else {
      el.onload = function () {
        el.onload = null;
        if (cur === k) go();
      };
      el.src = x.i;
    }
    var nxt = L[(n + 1) % L.length];
    if (nxt && L.length > 1) {
      var pre = new Image();
      pre.src = nxt.i;
    }
  }
  function hoodTick() {
    if (!root || !cur || reduced() || document.hidden) return;
    var s3 = $('.h2-s3', root);
    if (!s3) return;
    var r = s3.getBoundingClientRect(),
      vh = window.innerHeight;
    if (r.bottom < vh * 0.4 || r.top > vh * 0.6) return; /* only while the section is the one on screen */
    if (hoodSet(cur).length < 2) return;
    hpI++;
    hoodShow(cur, hpI, true);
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
    var cs0 = XPF === 'Music' ? clipSets() : null;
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
    var introAt = PH && !back;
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
  /* the card in front walks its own photo set every 4 s while the section is on screen (a short crossfade) */
  var hcI = 0;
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
  function hoodNext() {
    if (!root || ROT.length < 2 || root._rotBusy) return;
    var k = ROT[(ROT.indexOf(cur) + 1) % ROT.length],
      H = D.hoods[k],
      L0 = hoodSet(k);
    if (!H || !L0.length) return;
    root._rotBusy = 1;
    var was = cur,
      im0 = new Image(),
      done = 0,
      swap = function () {
        if (done) return;
        done = 1;
        root._rotBusy = 0;
        if (!root || cur !== was) return;
        root._fade = 1;
        hood(k);
        root._fade = 0;
        try {
          localStorage.setItem('pk-h0', k);
        } catch (e) {}
      };
    im0.onload = swap;
    im0.onerror = swap;
    im0.src = L0[0].i;
    setTimeout(swap, 1500);
  }
  /* keep the picked emblem in view in the swipe row (no page scroll, only the row) */
  function stripTo(k) {
    var r = root && $('.h2-strip', root),
      b = r && $('.h2-em[data-h="' + k + '"]', r);
    if (!r || !b || r.scrollWidth <= r.clientWidth + 1) return;
    var bl = b.offsetLeft - r.offsetLeft,
      pad = 56;
    if (bl < r.scrollLeft + pad || bl + b.offsetWidth > r.scrollLeft + r.clientWidth - pad) {
      try {
        r.scrollTo({
          left: Math.max(0, bl - r.clientWidth / 2 + b.offsetWidth / 2),
          behavior: reduced() ? 'auto' : 'smooth',
        });
      } catch (e) {
        r.scrollLeft = bl - r.clientWidth / 2;
      }
    }
  }
  function hood(k) {
    var d = D,
      H = d && d.hoods[k];
    if (!H) return;
    cur = k;
    hpI = 0;
    hoodShow(k, 0, !!(root && root._fade));
    $('[data-h2="hood"]', root).setAttribute('data-slot', 'home.place.' + k);
    $('[data-h2="hn"]', root).textContent = H.n;
    $('[data-h2="hk"]', root).textContent = KIND[H.k];
    $('[data-h2="htag"]', root).textContent = H.t || '';
    $('[data-h2="hood"]', root).setAttribute(
      'aria-label',
      H.n + ', ' + KIND[H.k] + (H.t ? ', ' + H.t : '') + '. Open its page'
    );
    var mb = $('[data-h2="hmap"]', root);
    if (mb) mb.setAttribute('aria-label', 'Where ' + H.n + ' is on the farm. Open the map');
    var gb = $('[data-h2="hgo"]', root);
    if (gb) gb.textContent = 'Explore ' + H.n;
    $$('.h2-em', root).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-h') === k ? 'true' : 'false');
    });
    $$('.h2-sg', root).forEach(function (p) {
      p.classList.toggle('is-on', p.getAttribute('data-g') === H.k);
    });
    stripTo(k);
    mapPick(k);
    if (!hpT) hpT = setInterval(hoodTick, 4000);
  }
  /* ---------- 2. Before they were big: Discoveries only (archCT k = disc, one card per artist at that first year), ranked by pkRankCmp
     (magnitude_dec first). Cards need a photo and a fact line. The acts on the poster's opening year step aside, so the two band sections never show the same act. ---------- */
  var BL = null,
    BLd = null,
    bi = 0;
  function bandList() {
    if (BL && BLd === D) return BL;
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
          ss: up ? 'i/' + up + '-s.jpg 720w, i/' + up + '.jpg 1080w' : '',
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
        'Mac DeMarco': 'https://www.youtube.com/watch?v=a6hq2Lmye6Y',
        'Goth Babe': 'https://www.youtube.com/watch?v=5TuoDz3fLPo',
      },
      inl = [];
    BL = BL.filter(function (a) {
      if (OUTH[a.n]) return false;
      if (INH[a.n]) {
        a.vu = INH[a.n];
        a.vt = 'Watch from Pickathon ' + a.y;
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
      gz.vu = 'https://www.youtube.com/watch?v=od1xwGypfYY';
      gz.vt = 'Watch from Pickathon 2024';
    }
    BLd = D;
    return BL; /* Zale Dec 7 07:20: Home hits hardest and differs from the Archive: Geese play their full 2024 Woods set (VID-002033; 07:25 Zale picked it over the rougher Galaxy Barn film), which matches the card's Woods photo; Watch and the Archive pick something else for Geese. */ /* Zale Dec 2 20:09: Geese always in this row (rank stays the class table's; Home-only include, like Ty Segall and Dr. Dog) */ /* Zale Nov 23 14:37: 15 cards is plenty to scroll, then they go on to the 2027 lineup or the Archive; the rest are kept for the Music neighborhood cards (Home never repeats them there) */
  }
  /* Who's up next, Nov 13: tall card photos re-exported from the Dropbox originals (2:3, subject-cropped, 1080 and 720 wide; source list in
     Dropbox _claude_work/upnext_nov13/map.json). Acts not listed keep their old photo until a better frame is picked. */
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
    '<span class="h2-ring" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M8.5 5.5 L19 12 L8.5 18.5 Z"/></svg></span>';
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
  function drawBand() {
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
      key = L.length + '|' + (L[0] || {}).n;
    if (box._k === key) return;
    box._k = key;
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
          ' class="h2-cc-ph" data-h2="bph" data-i="' +
          i +
          '" aria-label="' +
          esc(
            a.vu
              ? (/^Listen/.test(a.vt || '') ? 'Listen to ' : 'Watch ') + a.n + ', Pickathon ' + a.y
              : a.n + ': see the archive'
          ) +
          '">' +
          '<img src="' +
          esc(a.img) +
          '"' +
          (a.ss
            ? ' srcset="' +
              esc(a.ss) +
              '" sizes="(min-width:1200px) 380px, (min-width:600px) 46vw, 84vw" class="h2-cc-up"'
            : '') +
          ' alt="" loading="' +
          (i < 3 ? 'eager' : 'lazy') +
          '" decoding="async">' +
          (a.vu ? RING : '') +
          '</button>' +
          '<button type="button"' +
          ti +
          ' class="h2-cc-t" data-h2="barch" data-i="' +
          i +
          '" aria-label="' +
          esc(a.n + ', ' + a.kind + ', Pickathon ' + a.y + '. See ' + a.n + ' in the archive') +
          '">' +
          '<span class="h2-cc-k">' +
          (function (k) {
            var pr = String(k).split(/\s*·\s*/);
            return (
              '<span class="h2-cc-cls">' +
              esc(pr[0]) +
              '</span>' +
              (pr[1] ? '<span class="h2-cc-gen">' + esc(pr.slice(1).join(' · ')) + '</span>' : '')
            );
          })(a.kind) +
          '<span class="h2-cc-y">' +
          esc(a.y) +
          '</span></span><span class="h2-d h2-cc-n pkp-head">' +
          esc(a.n) +
          '</span>' +
          (a.cl || HB[a.n] || a.line ? '<span class="h2-cc-bl">' + esc(a.cl || HB[a.n] || a.line) + '</span>' : '') +
          (cap ? '<span class="h2-cc-c">' + esc(cap) + '</span>' : '') +
          '</button>' +
          '<span class="h2-cc-yt" aria-hidden="true">' +
          esc(a.y) +
          '</span>' +
          '</article>'
        ); /* Zale Nov 21: the hidden Explore all Discoveries link on each card is gone; the card's photo plays and its words open the artist */ /* Zale Nov 15: the way to all of them sits on the card, lower right, like Explore <neighborhood> */
      })
      .join('');
    L.forEach(function (z) {
      var o = z && VU2[z.n + '|' + z.y];
      if (o) z.vu = o;
    });
    guard(box);
    s._L = L;
    box._K = K;
    box._N =
      A.length; /* Zale Dec 7 18:37: four copies each side (was two) so a wide desktop never shows an empty end before the loop wraps */
    /* Zale Nov 21: reason 1's button points forward, to who's next: the 2027 lineup (Remind me first, past summers below it) */
    $$('.h2-two [data-h2="alldisc"], .h2-cc-nav [data-h2="alldisc"]', root).forEach(function (b) {
      b.textContent = preDrop() ? 'Hear the ' + YEAR + ' lineup first' : 'See the ' + YEAR + ' lineup';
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
      southcamp: 'Car, van and RV camping in the South Lot, with the shuttle and ticketing close by.',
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
  function xpCover(A) {
    XCOV = [];
    A.slice(0, 4).forEach(function (k) {
      var x = xpSet(k)[0];
      if (x && x.i) XCOV.push(x);
    });
    var x = XCOV[0] || { i: '', p: '' };
    return (
      '<article class="h2-cc h2-hc h2-xh" data-h="__hero" role="listitem"><img class="h2-hci h2-xhbg is-on" src="' +
      esc(x.i) +
      '" alt="" style="object-position:' +
      esc(x.p || '50% 50%') +
      '" decoding="async"><img class="h2-hci h2-xhbg" alt="" decoding="async"><div class="h2-xho">' +
      '<p class="h2-xhk">' +
      xpIc(XPF) +
      '<span class="h2-d pkp-head' +
      (XPLAB(XPF).length > 8 ? ' lg' : '') +
      '">' +
      esc(XPLAB(XPF)) +
      '</span></p><p class="h2-xhd">' +
      esc(XPD[XPF] || '') +
      (XPF === 'Architecture'
        ? ' <button type="button" class="h2-xlb" data-h2="xpbuild">Build with us<span aria-hidden="true"> →</span></button>'
        : '') +
      '</p>' +
      '<p class="h2-xhs">' +
      (A.length > 1
        ? 'Swipe through ' + A.length + ' neighborhoods'
        : 'Swipe to ' + esc((D.hoods[A[0]] || {}).n || 'see where')) +
      ' <b aria-hidden="true">→</b></p></div></article>'
    );
  }
  /* Zale Nov 19 15:33: desktop, the experience's cover is a left panel like the Places map page: name, what it is, its neighborhoods; the lit one tracks the photo */
  /* Zale Nov 21 23:28: the map fills the space under the icons (never behind them), cropped to the wide part of the farm */
  function xpFitMap(el) {
    var im = el && el.querySelector('.h2-xpbg');
    if (!im) return;
    var f = function () {
      var P = el.getBoundingClientRect();
      if (!P.height) return;
      var ics = el.querySelectorAll('[data-h2="xpto"]'),
        b = 0;
      for (var k = 0; k < ics.length; k++) b = Math.max(b, ics[k].getBoundingClientRect().bottom);
      var t = Math.round(b - P.top + 24),
        hh = Math.round(P.height - t);
      im.style.setProperty('top', t + 'px', 'important');
      im.style.setProperty('height', Math.max(0, hh) + 'px', 'important');
      im.style.visibility = hh < 90 ? 'hidden' : '';
    };
    requestAnimationFrame(f);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(f);
    if (!window.__pkXPR) {
      window.__pkXPR = 1;
      addEventListener('resize', function () {
        var e = root && $('[data-h2="xpan"]', root);
        if (e) xpFitMap(e);
      });
    }
  }
  /* copy_review-43 (Nov 22 14:05): xpWords.home = family, camping, lineupSoon; the fallbacks are the same words so the page reads right before the data ships */
  function homeW(k) {
    var F = {
      family: 'Kids get their own festival in the woods, all weekend.',
      camping: 'Camping is included with 3- and 4-day tickets.',
      lineupSoon: 'Announced in January.',
      campIntro: 'Wander a city in the forest that only exists for one weekend.',
    };
    var W = null;
    try {
      W = D && D.xpWords && D.xpWords.home;
    } catch (e) {}
    return (W && W[k]) || F[k];
  }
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
  /* Zale Nov 19 14:32: the cover shows where to find it: every place as an equal icon tile; a tap jumps to that place's card */
  function xpCoverW(A) {
    if (A.length < 2) return '';
    var n = A.length,
      c = n <= 4 ? n : n <= 6 ? 3 : n <= 8 ? 4 : 5;
    return (
      '<div class="h2-xhw" style="--c:' +
      c +
      '" role="group" aria-label="Where to find it">' +
      A.map(function (hk) {
        var H = D.hoods[hk] || {};
        return (
          '<button type="button" class="h2-xhe" data-h2="xpto" data-xh="' +
          hk +
          '"><img src="' +
          esc(XIC[hk] ? 'ic/' + hk + '.svg' : H.icw || H.ic || '') +
          '" alt="" width="36" height="36"><span>' +
          esc(H.n || hk) +
          '</span></button>'
        );
      }).join('') +
      '</div>'
    );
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
  var XPC = {};
  function xpIntro(A) {
    var ph = A.length ? xpSet(A[0])[0] : null,
      src = (XPC[XPF] && XPC[XPF].i) || (ph ? ph.i : ''),
      pos = (XPC[XPF] && XPC[XPF].p) || (ph && ph.p) || '50% 50%',
      n = A.length,
      W,
      c;
    {
      c = XPF === 'Architecture' ? 5 : n <= 4 ? n : n <= 6 ? 3 : 4;
      W = A.map(function (hk) {
        var H = D.hoods[hk];
        return (
          '<button type="button" class="h2-xi-e" data-xi="' +
          hk +
          '"><img src="' +
          esc(XIC[hk] ? 'ic/' + hk + '.svg' : H.icw || H.ic || '') +
          '" alt="" width="40" height="40"><span>' +
          esc(H.n) +
          '</span></button>'
        );
      }).join('');
    }
    return (
      '<article class="h2-cc h2-hc h2-xi' +
      (XPF === 'Architecture' ? ' arch' : '') +
      '" data-h="__intro" role="listitem"><img class="h2-xi-bg" src="' +
      esc(src) +
      '" alt="" style="object-position:' +
      esc(pos) +
      '" decoding="async"><div class="h2-xi-p">' +
      '<p class="h2-xi-k">' +
      xpIc(XPF) +
      '<span class="h2-d h2-xi-n pkp-head' +
      (XPLAB(XPF).length > 9 ? ' lg' : '') +
      '">' +
      esc(XPLAB(XPF)) +
      '</span></p><p class="h2-xi-d">' +
      esc(XPD[XPF] || '') +
      '</p>' +
      '<p class="h2-xi-wl"><span>Where to find it</span>' +
      (n > 1 ? '<span class="h2-xi-sw" aria-hidden="true">Swipe <b>→</b></span>' : '') +
      '</p><div class="h2-xi-w' +
      (c === 4 ? ' c4' : '') +
      (c === 5 ? ' c5' : '') +
      '" style="--c:' +
      c +
      '">' +
      W +
      '</div>' +
      (XPF === 'Architecture'
        ? '<button type="button" class="h2-xi-b" data-h2="xpbuild">Build with us<span aria-hidden="true"> →</span></button>'
        : '') +
      '</div></article>'
    );
  }
  function xpDots(box) {
    var sec = box.closest ? box.closest('.h2-s3c') : null,
      el = sec && sec.querySelector('[data-h2="xdots"]');
    if (!el) return;
    var n = box.children.length;
    if (!box._ph || n < 2) {
      el.innerHTML = '';
      return;
    }
    var h = '';
    for (var q = 0; q < n; q++) h += '<i></i>';
    el.innerHTML = h;
    el.classList.toggle('many', n > 9);
    xpDotsOn(box);
    if (!box._xc) {
      box._xc = 1;
      box.addEventListener('click', function (ev) {
        var e = ev.target.closest && ev.target.closest('.h2-xi-e');
        if (e) xpGo(box, e.getAttribute('data-xi'));
      });
    }
  }
  function xpDotsOn(box) {
    var sec = box.closest ? box.closest('.h2-s3c') : null,
      el = sec && sec.querySelector('[data-h2="xdots"]');
    if (!el || !box._ph) return;
    var m = ccMid(box).i,
      n = box.children.length,
      b = el.querySelector('.h2-xdn');
    if (b) {
      b.textContent = m + 1 + ' / ' + n;
      return;
    }
    $$('i', el).forEach(function (d, i) {
      d.classList.toggle('on', i === m);
    });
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
    'Mac DeMarco|2014': ['i/clip/clip-mac-demarco-2014.webp', 60],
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
  /* Nov 24 00:22 (Zale): a place with a lot going on gets several cards, one per kind of activity. First drafts from the programming (D.hoodsched) for Copy Review to rewrite; photos by activity requested from Photo Catalog (until then each card walks the place's own set). */
  var XCA = {};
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
      '@i/farm27/pho-0044521.webp|50% 55%',
      'Art',
      'Every neighborhood is built by hand, from woven branches to old fishing nets, and many are new each summer.',
    ],
    [
      'Food',
      '@i/pk-curation-09.jpg|55% 50%',
      'Food',
      'Lunch from Northwest kitchens at the Market. On Curation nights, a chef and an artist cook by the creek.',
    ],
    [
      'Music',
      '@i/xp-music-woods-3.jpg|50% 55%',
      'Music',
      'Afternoon into night: stages in the forest, in old barns, on a meadow facing Mt. Hood. Find your band.',
    ],
    [
      'Family',
      "Kids' Music All Weekend",
      'Family',
      'Kids get their own festival at Coyote: a stage, forts in the woods and a Sunday puppet parade.',
    ],
    [
      'Wellness',
      'Vinyasa Before the Music',
      'Wellness',
      'Morning yoga in a barn, a sound bath at the Refuge, a cedar shower before the music starts.',
    ],
    [
      'DJs',
      'Dance Under the Lights',
      'DJs',
      'After the last band, the dancing moves under strings of lights at the Windmill and onto the forest floor.',
    ],
    [
      'Camping',
      'Earn Your View',
      'Camping',
      'Unzip the tent under giant ferns or high on the hillside, and the music is a short walk away.',
    ],
  ];
  var XINTRO = [
    'Not a field with rented stages. A place built by hand in a forest, and you live in it all weekend.',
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
      b: 'Every neighborhood and everything to do, on one map of the farm.',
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
        j,
        m = 0;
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
      var seen = {},
        WL = [];
      ROT.forEach(function (k) {
        var w = xcWonder(k),
          cr = XWN.filter(function (r) {
            return r[0] === k;
          }).sort(function (a, b) {
            return b[1] - a[1];
          }); /* the newest build first: the live data may be newer than Copy Review's file */
        if (false && w && (!cr.length || +w.y > cr[0][1]))
          WL.push({ k: k, y: +w.y, t: w.t, b: (XPB.Architecture || {})[k] || w.d });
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
        w = null,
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
        '<img class="h2-xci2" src="' +
        esc(c.img) +
        '" alt="" loading="lazy" decoding="async" style="object-position:' +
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
        '</span></button></article>'
      );
    }).join('');
    box._L = L;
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
  function xpWhere(a) {
    var K = xpList(XPF);
    $('.h2-xp-t', a).innerHTML = xpIc(XPF) + '<span>' + esc(XPLAB(XPF)) + ' at Pickathon</span>';
    $('.h2-xp-d', a).textContent = XPD[XPF] || '';
    $('.h2-xp-w', a).innerHTML =
      XPF === 'Architecture'
        ? '<button type="button" class="h2-xp-bw" data-h2="xpbuild">Build with us<span aria-hidden="true"> →</span></button>'
        : '<span class="h2-xp-wl">Where to find it</span>' +
          K.map(function (hk) {
            var H = D.hoods[hk];
            return (
              '<button type="button" class="h2-xp-e" data-xh="' +
              hk +
              '"><img src="' +
              esc(XIC[hk] ? 'ic/' + hk + '.svg' : H.icw || H.ic || '') +
              '" alt=""><span>' +
              esc(H.n) +
              '</span></button>'
            );
          }).join('');
    xpOn();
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
  function xpOn() {
    var a = root && $('[data-h2="xp"]', root),
      r = root && $('[data-h2="hcards"]', root);
    if (!a || !r || !r.children.length) return;
    var c = r.children[ccMid(r).i],
      k = c && c.getAttribute('data-h');
    $$('.h2-xp-e', a).forEach(function (e) {
      var on = e.getAttribute('data-xh') === k;
      e.classList.toggle('on', on);
      if (on) e.setAttribute('aria-current', 'true');
      else e.removeAttribute('aria-current');
    });
  }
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
  function xpCenter(a, smooth) {
    var row = $('.h2-xp-ch', a),
      b = row && $('.h2-xp-c.on', row);
    if (!row || !b || row.scrollWidth <= row.clientWidth + 2) return;
    var x = b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
    try {
      row.scrollTo({ left: x, behavior: smooth ? 'smooth' : 'auto' });
    } catch (e) {
      row.scrollLeft = x;
    }
  }
  function xpDraw() {
    var a = root && $('[data-h2="xp"]', root);
    if (!a || a._built || !D || !D.hoods || !ALLH.length) return;
    a._built = 1;
    var W = XPO.filter(function (t) {
      return xpList(t).length;
    });
    a.innerHTML =
      '<p class="h2-xp-h">What do you want to experience?</p><div class="h2-xp-ch" role="group" aria-label="Experiences">' +
      W.map(function (t) {
        return (
          '<button type="button" class="h2-xp-c' +
          (t === XPF ? ' on' : '') +
          '" data-xp="' +
          t +
          '" aria-pressed="' +
          (t === XPF) +
          '"><span class="h2-xpi">' +
          xpIc(t) +
          '</span><span class="h2-xpl">' +
          esc(XPLAB(t)) +
          '</span></button>'
        );
      }).join('') +
      '</div><div class="h2-xp-card"><p class="h2-xp-t"></p><p class="h2-xp-d"></p><div class="h2-xp-w"></div></div>';
    xpWhere(a);
    setTimeout(function () {
      xpCenter(a, false);
    }, 60);
    a.addEventListener('click', function (ev) {
      var rr = $('[data-h2="hcards"]', root),
        e = ev.target.closest('.h2-xp-e');
      if (e) {
        if (!rr) return;
        if (e.classList.contains('on')) {
          homeOpenHood(e.getAttribute('data-xh'));
          return;
        }
        xpGo(rr, e.getAttribute('data-xh'));
        return;
      }
      var b = ev.target.closest('button[data-xp]');
      if (!b) return;
      var t = b.getAttribute('data-xp');
      if (t === XPF) return;
      XPF = t;
      $$('.h2-xp-c', a).forEach(function (c) {
        var on = c.getAttribute('data-xp') === XPF;
        c.classList.toggle('on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      xpCenter(a, true);
      xpWhere(a);
      ROT = xpList(XPF);
      XPS = 1;
      drawHoods();
    });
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
    'Kamasi Washington|2015': 'VID-002602',
    'The Marías|2019': 'VID-001522',
    'Khruangbin|2019': 'VID-001477',
    'Big Thief|2017': 'VID-002441',
    'Lake Street Dive|2012': 'VID-003374',
    'Black Pumas|2018': 'VID-004434',
    'Mac DeMarco|2014': 'VID-002527',
    'Geese|2024': 'VID-002033',
  }; /* Video Catalog -75 (Dec 7 09:45): 14 loops cut from each card's own song, framed to the card photo */
  /* Zale Dec 7 01:19 (video_catalog-68): these two cards play Pickathon's own full sets, opened at the loop's moment, so loop and song match */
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
  function pvOff(r) {
    r.querySelectorAll('video.h2-cc-pv').forEach(function (v) {
      try {
        v.pause();
        v.removeAttribute('src');
        v.load();
      } catch (e) {}
      var c = v.closest('.h2-cc');
      if (c) c.classList.remove('h2-cc-live');
      v.remove();
    });
    r.querySelectorAll('.h2-cc-mute').forEach(function (b) {
      b.remove();
    });
  }
  function pvOn(r, i, wait) {
    clearTimeout(PVT);
    PVT = setTimeout(
      function () {
        var L = (r.closest('.h2-s5') || {})._L || [],
          c = r.children[i];
        if (!c || !pvOK()) {
          pvOff(r);
          return;
        }
        var ph = c.querySelector('.h2-cc-ph'),
          bi = ph && +ph.getAttribute('data-i'),
          a = L[bi],
          pv = a && PV[a.n + '|' + a.y],
          src = pv ? 'v/pv/' + pv + '.mp4' : '';
        if (c.querySelector('video.h2-cc-pv')) return;
        pvOff(r);
        if (!src || !ph) return;
        if (!PVIO && window.IntersectionObserver) {
          PVIO = new IntersectionObserver(
            function (es) {
              es.forEach(function (e) {
                PVON = e.isIntersecting;
                var v = r.querySelector('video.h2-cc-pv');
                if (v) {
                  try {
                    if (PVON) v.play();
                    else v.pause();
                  } catch (x) {}
                }
              });
            },
            { threshold: 0.35 }
          );
          PVIO.observe(r);
        }
        var im = ph.querySelector('img'),
          v = document.createElement('video');
        v.className = 'h2-cc-pv';
        v.muted = true;
        v.defaultMuted = true;
        v.loop = true;
        v.playsInline = true;
        v.setAttribute('playsinline', '');
        v.setAttribute('muted', '');
        v.setAttribute('aria-hidden', 'true');
        v.preload = 'auto';
        if (im) {
          v.poster =
            im.currentSrc ||
            im.src; /* the card's own photo stays the picture until the loop is really playing (Zale Dec 7 06:33) */
        }
        v.src = src;
        v.addEventListener('playing', function () {
          c.classList.add('h2-cc-live');
        });
        v.addEventListener('error', function () {
          pvOff(r);
        });
        ph.insertBefore(v, im ? im.nextSibling : ph.firstChild);
        var m = document.createElement('span');
        m.className = 'h2-cc-mute';
        m.setAttribute('aria-hidden', 'true');
        m.innerHTML =
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';
        ph.appendChild(m);
        {
          try {
            var pp = v.play();
            if (pp && pp.catch) pp.catch(function () {});
          } catch (e) {}
        }
      },
      wait == null ? 450 : wait
    );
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
      if (c.querySelector('video.h2-cc-pv')) return;
      pvOn(r, i, 120);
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
          if (r.getAttribute('data-h2') === 'hcards') xpLock(r);
          markMid(r);
        });
      },
      { passive: true }
    );
  }
  /* Zale Nov 16: Another crossfades to a new pick (a shuffled deck, no repeats until all are seen); no sliding, works the same in Safari */
  function anotherFade(r) {
    if (!r || r._fading || !r.children.length) return;
    var K = r._K || 0,
      N = r._N || r.children.length,
      cur = ccMid(r).i,
      real = (((cur - K) % N) + N) % N;
    /* Zale Nov 16: the deck is weighted by magnitude, so the biggest names come up first and the smaller ones only after many clicks (Geese is pinned high). A weighted shuffle: key = -ln(random) / weight, smallest key first. */
    if (!r._bag || !r._bag.length) {
      var sec = r.closest ? r.closest('.h2-s5') : null,
        LL = (sec && sec._L) || [],
        HOT = { Geese: 9.5 };
      /* neighborhoods (Zale Nov 16): the major stages and the big gathering places first; Farmhouse, Orchard, Curation and Quail Trail are part of it but come later */ var HW =
        {
          woods: 9,
          paddock: 9,
          cherryhill: 9,
          grove: 9,
          windmill: 9,
          galaxy: 9,
          lucky: 9,
          courtyard: 8,
          refuge: 8,
          coyote: 8,
          market: 7.5,
          curation: 5,
          quailtrail: 5,
          farmhouse: 4.5,
          orchard: 4.5,
        };
      r._bag = [];
      for (var q = 0; q < N; q++)
        if (q !== real) {
          var aq = LL[q] || {},
            mm = HOT[aq.n] || parseFloat(aq.m) || 5,
            hid = r.children[K + q] && r.children[K + q].getAttribute('data-h');
          if (hid) mm = HW[hid] || 5;
          r._bag.push([-Math.log(Math.random() || 1e-9) / Math.exp(0.9 * (mm - 4)), q]);
        }
      r._bag.sort(function (x, y) {
        return y[0] - x[0];
      });
      r._bag = r._bag.map(function (x) {
        return x[1];
      });
    }
    var nx = r._bag.pop();
    if (nx === real && r._bag.length) nx = r._bag.pop();
    r._fading = 1;
    var fast = reduced();
    r.style.transition = fast ? 'none' : 'opacity .24s ease';
    r.style.opacity = '0';
    setTimeout(
      function () {
        jumpTo(r, K + nx);
        try {
          hcLabel();
        } catch (e) {}
        r.style.opacity = '1';
        setTimeout(function () {
          r._fading = 0;
        }, 260);
      },
      fast ? 0 : 250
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
      if (keep) {
        var m = ccMid(r);
        k = m.i;
      }
      jumpTo(r, k);
    };
    if (window.requestAnimationFrame)
      requestAnimationFrame(function () {
        requestAnimationFrame(go);
      });
    else setTimeout(go, 30);
  }
  function loopFix(r) {
    var K = r._K || 0,
      N = r._N || 0;
    if (!K || !N) return;
    var m = ccMid(r);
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
  function hoodOrder() {
    var ids = hoodIds(D);
    return LEAD.filter(function (k) {
      return ids.indexOf(k) >= 0;
    }).concat(
      ids.filter(function (k) {
        return LEAD.indexOf(k) < 0;
      })
    );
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
  /* Zale, Nov 15: the best 11 hero shots (crowd, performers, place), each with its own phone crop focus */
  var REEL = [
    { i: 'i/r3-hood-windmill.jpg', p: '60% 50%' },
    { i: 'ss/ss172-dc5d584e.jpg', p: '45% 50%' },
    { i: 'i/r3-home-hero.jpg', p: '78% 50%' },
    { i: 'ss/ss304-01b3f087.jpg', p: '45% 50%' },
    { i: 'ss/ss254-3461ba26.jpg', p: '65% 50%' },
    { i: 'ss/ss193-2744e4f3.jpg', p: '38% 50%' },
    { i: 'i/p746.jpg', p: '50% 50%' },
    { i: 'i/318.jpg', p: '50% 50%' },
    { i: 'court-fish-night-2025-a.jpg', p: '60% 50%' },
    { i: 'i/p563.jpg', p: '42% 50%' },
    { i: 'i/p775.jpg', p: '50% 50%' },
    { i: 'i/p573.jpg', p: '32% 50%' },
  ];
  var HSH = null;
  function heroes() {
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
    setTimeout(function () {
      if (root) heroLoad(1);
    }, 2500);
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
  function nk(s) {
    return String(s || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
  }
  /* one screen per section: the visible screen under the header (and the ticket line) and above the tabs. On load and resize only. */
  function vars() {
    if (!root) return;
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
    root.classList.toggle('h2-simple', SIMPLE); /* the cookie strip (first visit): each screen ends above it */
    var v = Math.round(scr) + 'px|' + tl + 'px|' + ckh;
    if (root._v !== v || !root.style.getPropertyValue('--scr')) {
      /* the renderer resets the island's own attributes on every render */ root._v = v;
      root.style.setProperty('--scr', Math.round(scr) + 'px');
      root.style.setProperty('--tl', tl + 'px');
      root.style.setProperty('--ckh', ckh + 'px');
    }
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
    if (cur) mapPick(cur); /* the map box changed size: re-frame the pin */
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
  /* BEFORE AND AFTER (Zale 23:38): two labeled states over the poster, in that year's paper and ink. The left one is lit while the bill is as printed,
     the line between them fills as the names move (it follows pk-climb's own time bar), the right one is lit when the bill rests on today's order. */
  var baT = null;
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
    var key0 = D.year + '|' + hoodIds(D).length;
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
      el.classList.toggle('h2-simple', SIMPLE);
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
      el.classList.toggle('h2-simple', SIMPLE);
      el.innerHTML = skeleton(D);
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
      if (SIMPLE) {
        var xp0 = '__mix';
        XPF = '';
        xpPick(xp0);
        if (!root._hcT) root._hcT = setInterval(hcTick, 4000);
        if (!root._pqT) root._pqT = setTimeout(pqTick, 7000);
      } else
        hood(
          cur && D.hoods[cur]
            ? cur
            : SIMPLE && ROT.length
              ? (function () {
                  var last = '';
                  try {
                    last = localStorage.getItem('pk-h0') || '';
                  } catch (e) {}
                  var k0 = ROT[(ROT.indexOf(last) + 1) % ROT.length];
                  try {
                    localStorage.setItem('pk-h0', k0);
                  } catch (e) {}
                  return k0;
                })()
              : hoodOrder()[0]
        );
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
    if (!b) return;
    if (b.hasAttribute('data-h2tix')) {
      e.preventDefault();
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
    if (b.classList.contains('h2-em')) {
      var hk = b.getAttribute('data-h');
      if (hk === cur && Date.now() - (root._pickAt || 0) > 400) {
        go('hood', { h: cur });
        return;
      }
      hood(hk);
      root._pickAt = Date.now();
      return;
    } /* Zale Nov 14: the first tap picks (map glides in), a second tap on the same one opens it */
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
        var bi = +b.getAttribute('data-i'),
          BL = sl._L
            .slice(bi)
            .concat(sl._L.slice(0, bi))
            .filter(function (z) {
              return z && z.vu && !/open\.spotify\.com/.test(z.vu);
            });
        if (window.__pkRadio && BL.length) {
          window.__pkRadio(
            BL.map(function (z) {
              var cc = clipCap(z);
              return { u: z.vu, a: z.n, y: z.y, s: cc && cc !== 'Listen' ? cc : '' };
            }),
            'Before they were big',
            1
          );
        } else if (window.__pkPlayVid) {
          var cc = clipCap(ba);
          window.__pkPlayVid(ba.vu, ba.n + (cc && cc !== 'Listen' ? ' · ' + cc : '') + ' · Pickathon ' + ba.y);
        }
      } catch (x) {}
      return;
    }
    if (a === 'hood' || a === 'hgo') {
      if (cur) {
        try {
          var mnH = homeSc();
          window.__pkHomeY = { y: mnH ? mnH.scrollTop : 0, t: Date.now() };
        } catch (x) {}
        go('hood', { h: cur });
      }
      return;
    } /* Back from the neighborhood's page returns to this spot on Home, not the top */
    if (a === 'hnext') {
      hoodNext();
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
    if (a === 'hmap') {
      /* Zale Nov 15: a tap on the map picks the neighborhood under the finger, like its emblem (photo and name change); the photo opens the page. A keyboard press opens the page. */
      if (!e.clientX && !e.clientY) {
        if (cur) go('hood', { h: cur });
        return;
      }
      var mk = mapHit(e);
      if (!mk) return;
      if (mk !== cur) hood(mk);
      root._pickAt = Date.now();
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
        XPF = xc.xe;
        window.__pkXPF = xc.xe;
        window.__pkMapXP = xc.xe;
        homeOpenHood(xc.k);
        XPF = '__mix';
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
  function holdPics() {
    try {
      var home = !location.hash.replace(/^#\/?/, '');
      if (home) {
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
    hood: function (k) {
      hood(k);
    },
  };
  syncAll();
})();
