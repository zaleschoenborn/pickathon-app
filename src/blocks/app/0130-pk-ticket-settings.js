/* TICKET ROUNDS: THE ONE SETTINGS BLOCK (founder ruling, Nov 11 2026).
   Every banner, label, button, price and on-sale switch on the site reads from here through window.pkTix().
   Nothing about a round is typed anywhere else; the sale dates and prices in data.json "announce" rows are ignored.
   rounds, in order. One price column per round, same order, in "prices".
     id        short code used by the site (do not rename "holiday" or "early")
     name      what visitors read ("Holiday Sale passes are on sale")
     opensAt   the moment the round opens. ISO time with the Pacific offset (-08:00 Nov to mid-March, -07:00 after).
     endsAt    the last moment of the round; null = runs until the next round opens
     announceEnd false = the end date is never shown to visitors (Zale, Nov 11 23:30: the Holiday Sale has no announced end date).
               The round still switches off at endsAt; only the copy stops naming the date.
     showTime  true = copy says the clock time ("Nov 19 at 10 am PT"); false = date only
     plans     true = payment plans are offered in this round
     season    rounds with no opensAt yet switch on with the site season (lineup out / schedule out / festival)
     working   true = the date is not final (shown to staff only, never to visitors)
   plans: minOrder = smallest order (before fee) that can use a plan; lastPayment = the date the final payment is due.
          The number of payments is worked out from the order date: the first today, then one a month, the last on or before lastPayment.
   prices: dollars per item per round, before the 5% fee. Columns: Holiday, Early Bird, Line up, Fan, Summer, Discovery, Festival.
   regularRound: the round whose price is quoted as "regular".
   holdMinutes: how long passes are held at checkout. It must equal the ticket system's own setting for the event (cartLifetime, 10 by default).
                The real end time comes back with each order; this number is only what the page uses until then, and in the preview.
   sameAgain: false = off. true shows the "Been before? Sign in" line and the "Same again" shortcut for returning buyers.
              Turn it on only when the ticket system can supply a signed-in buyer's last order (window.pkLastOrder). */
window.PK_TICKETS = {
  rounds: [
    {
      id: 'holiday',
      name: 'Holiday Sale',
      opensAt: '2026-11-19T10:00:00-08:00',
      endsAt: '2026-11-30T23:59:59-08:00',
      announceEnd: false,
      showTime: true,
      plans: false,
    },
    {
      id: 'early',
      name: 'Early Bird',
      opensAt: '2027-01-05T00:00:00-08:00',
      endsAt: null,
      showTime: false,
      plans: true,
      working: true,
    },
    { id: 'lineup', name: 'Line up', season: 'lineup', plans: true },
    { id: 'fan', name: 'Fan', season: 'sched', plans: true },
    { id: 'summer', name: 'Summer', plans: true },
    { id: 'discovery', name: 'Discovery', plans: true },
    { id: 'festival', name: 'Festival', season: 'fest', plans: true },
  ],
  regularRound: 'fan',
  holdMinutes: 10,
  feeRounding: '' /* 'up' when the live ticket system rounds each price with its fee up to the dollar (pkFeeUp) */,
  feeRate: 0.05 /* Zale, Nov 11 2026: every price shown includes this fee (pkWithFee); Checkout breaks it out on its own line */,
  sameAgain: false,
  /* checkoutUrl: where "Checkout" hands the order (Zale, Nov 11: the hand-off for Nov 19). The page posts tickets[<ticket system id>]=quantity
     for each line, the ids taken from the live ticket feed (ticketTypes[].id). With no ids the Tickets page holds on "Prices didn't load".
     checkoutPreview: true shows the old in-site preview sheet instead (staff only; never on for buyers). */
  checkoutUrl: 'https://pickathon.com/tickets-new',
  /* Sale switch (Zale, Nov 15 evening: "clock + switch override"). Each round opens by itself at its opensAt. This WordPress feed can override:
     {"on":true} opens the first round not yet over right away; {"on":false} keeps everything closed, even after opensAt.
     If the feed is missing, broken or says nothing (no "on" true/false), the clock decides. Kris adds the endpoint; see docs/requests_from_site_design_nov13.md. */
  saleSwitchUrl: 'https://pickathon.com/wp-json/pickathon/v1/sale',
  checkoutPreview: false,
  plans: {
    minOrder: 300,
    lastPayment: '2027-07-21',
    lastPaymentWorking: true,
  } /* Zale, Nov 11 2026: a plan is as many monthly payments as fit between the day of the order and the last-payment date, so everything is paid before the festival. July 21 is the working date. */,
  prices: {
    /* Holiday column checked against pickathon.com/tickets on Dec 9 2026 (Thursday, Friday, Sunday and day parking corrected). */
    p4: [555, 570, 580, 600, 620, 635, 645],
    p3: [460, 475, 485, 505, 525, 540, 550],
    teen: [277.5, 285, 290, 300, 310, 317.5, 322.5],
    child: [0, 0, 0, 0, 0, 0, 0],
    early: [69, 71.25, 72.75, 126.25, 131.25, 135, 137.5],
    patron: [1830, 1900, 1940, 2020, 2100, 2160, 2200],
    d2: [391, 403.75, 455, 475, 510, 525, 535],
    dthu: [139, 142.5, 145.5, 166.65, 225.75, 232.2, 236.5],
    dfri: [231, 237.5, 242.5, 252.5, 262.5, 270, 275],
    dsat: [248, 257.5, 262.5, 272.5, 282.5, 290, 295],
    dsun: [228, 237.5, 242.5, 252.5, 262.5, 270, 275],
    wpark: [105, 105, 105, 105, 105, 105, 105],
    opark: [125, 125, 125, 125, 125, 125, 125],
    bike: [0, 0, 0, 0, 0, 0, 0],
    shuttle: [50, 50, 50, 50, 50, 50, 50],
    pthu: [40, 40, 40, 40, 40, 40, 40],
    pfri: [55, 55, 55, 55, 55, 55, 55],
    psat: [55, 55, 55, 55, 55, 55, 55],
    psun: [55, 55, 55, 55, 55, 55, 55],
    scar: [850, 850, 850, 850, 850, 850, 700],
    svan: [1250, 1250, 1250, 1250, 1250, 1250, 1100],
    srv: [1900, 1900, 1900, 1900, 1900, 1900, 1700],
    wcar: [425, 425, 425, 425, 425, 425, 350],
    wvan: [625, 625, 625, 625, 625, 625, 550],
    wrv: [950, 950, 950, 950, 950, 950, 850],
    wvanp: [200, 200, 200, 200, 200, 200, 200],
    wrvp: [350, 350, 350, 350, 350, 350, 350],
    cfri: [125, 125, 125, 125, 125, 125, 125],
    csatb: [125, 125, 125, 125, 125, 125, 125],
    csath: [125, 125, 125, 125, 125, 125, 125],
    csatd: [125, 125, 125, 125, 125, 125, 125],
    csunb: [125, 125, 125, 125, 125, 125, 125],
    cup: [15, 15, 15, 15, 15, 15, 15],
    plate: [17, 17, 17, 17, 17, 17, 17],
    coozie: [5, 5, 5, 5, 5, 5, 5],
    tools: [45, 45, 45, 45, 45, 45, 45],
    student: [230, 237.5, 242.5, 252.5, 262.5, 270, 275],
  },
};
/* The one fee rule (A12): a shown price = the base price (live feed, else this block) x (1 + feeRate), to the cent. */
/* Sale switch loader (Zale, Nov 15 evening): pkSaleState is 'pending' (closed while we ask, at most 5 seconds), then 'on', 'off' or 'none' (no usable answer: the clock decides).
   pkSaleOn stays true only for an explicit {"on":true}. A page left open re-checks when the next round's opening time arrives. */
/* Zale Nov 22 18:31 (Home redrew 'Remind me' then 'Get tickets' on every load): start from the last answer this browser got (kept 24 h), or on a
   first visit from the clock ('none'), instead of 'closed while we ask'. The answer still arrives and redraws once, only when it differs. */
window.pkSaleOn = false;
window.pkSaleState = (function () {
  try {
    var m = JSON.parse(localStorage.getItem('pk-sale-last') || 'null');
    if (m && /^(on|off|none)$/.test(m.v) && Date.now() - m.t < 864e5) return m.v;
  } catch (e) {}
  return 'none';
})();
window.pkSaleOn = window.pkSaleState === 'on';
(function () {
  var fire = function () {
    try {
      window.dispatchEvent(new Event('pk-sale-switch'));
    } catch (e) {}
  };
  var asked = false;
  var set = function (v) {
    if (asked) return;
    asked = true;
    try {
      localStorage.setItem('pk-sale-last', JSON.stringify({ v: v, t: Date.now() }));
    } catch (e) {}
    if (window.pkSaleState === v) return;
    window.pkSaleState = v;
    window.pkSaleOn = v === 'on';
    fire();
  };
  var u = (window.PK_TICKETS || {}).saleSwitchUrl;
  if (!u || typeof fetch !== 'function') {
    set('none');
  } else {
    setTimeout(function () {
      set('none');
    }, 5000);
    fetch(u, { cache: 'no-store', credentials: 'omit' })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (j) {
        set(j && j.on === true ? 'on' : j && j.on === false ? 'off' : 'none');
      })
      .catch(function () {
        set('none');
      });
  }
  /* wake up at the next opening time (only if it is within a day) so an open page flips from coming soon to the store */
  try {
    var now = Date.now(),
      nx = ((window.PK_TICKETS || {}).rounds || [])
        .map(function (r) {
          return r.opensAt ? Date.parse(r.opensAt) : NaN;
        })
        .filter(function (t) {
          return t > now;
        })
        .sort()[0];
    if (nx && nx - now < 864e5) setTimeout(fire, nx - now + 1500);
  } catch (e) {}
})();
/* the festival's date (Portland), as 2027-01-21: payment plan dates count from it, on every screen anywhere. The ticket system does the same */
window.pkDay = function (ms) {
  try {
    return new Date(ms == null ? Date.now() : ms).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
  } catch (e) {
    return new Date((ms == null ? Date.now() : ms) - 8 * 3600e3).toISOString().slice(0, 10);
  }
};
window.pkFeeRate = function () {
  var r = (window.PK_TICKETS || {}).feeRate;
  return typeof r === 'number' ? r : 0.05;
};
/* Dec 26 (Zale 10:35, "round things up to the nearest dollar"): each price with its fee goes up to the next whole dollar, so $598.50 is $599.
   The ticket system must charge the same, so it says when: event.feeRounding 'up' in its feed. With no feed answer the settings block's
   feeRounding decides ('' = to the cent, as the live ticket system charges today); set it to 'up' when that system does. */
window.pkFeeUp = function () {
  var f = window.pkFeed || {};
  return (f.state === 'live' ? (f.event || {}).feeRounding : (window.PK_TICKETS || {}).feeRounding) === 'up';
};
window.pkFeeWords = function () {
  return Math.round(window.pkFeeRate() * 100) + '% fee' + (window.pkFeeUp() ? ', rounded up to the dollar' : '');
};
window.pkWithFee = function (base) {
  var c = Math.round((+base || 0) * 100 * (1 + window.pkFeeRate())); // whole cents first, so $100 is $105 and never $106
  return (window.pkFeeUp() ? Math.ceil(c / 100) * 100 : c) / 100;
};
/* Reads the block. testDay = the "When" date from the staff test bar (a whole day, so a round counts as open on its opening day); season = off | lineup | sched | fest. */
window.pkTix = function (testDay, season) {
  /* Dec 11 (Zale): the live site models FULL SCHEDULE but keeps today's price round. A mode can name the price season apart from the page
     season (block 0002 tixSeason); 'off' = rounds by the date only. */
  var MS = window.__pkMode || {};
  if (MS.tixSeason) season = MS.tixSeason;
  var C = window.PK_TICKETS,
    TZ = 'America/Los_Angeles',
    now = Date.now();
  var pd = window.pkDay;
  var fm = function (ms, o) {
    try {
      o.timeZone = TZ;
      return new Date(ms).toLocaleString('en-US', o);
    } catch (e) {
      return '';
    }
  };
  /* Zale, Dec 1: the site launches Jan 6, 2027 with tickets on sale; until that day it shows the Jan 6 state (tickets available), whatever the switch says. Real dates take over from Jan 6. */
  var LAUNCH = '2027-01-06',
    preLaunch = !testDay && pd(now) < LAUNCH;
  if (preLaunch) testDay = LAUNCH;
  var today = testDay || pd(now);
  var R = C.rounds.map(function (r, i) {
    var o = {
      id: r.id,
      name: r.name,
      col: i,
      plans: !!r.plans && MS.payPlan !== false /* PAYMENT PLAN flag (block 0002, Zale Dec 13): off = no round offers a plan */,
      season: r.season || '',
      working: !!r.working,
      dated: !!r.opensAt,
    };
    if (r.opensAt) {
      o.at = Date.parse(r.opensAt);
      o.day = pd(o.at);
      var nx = C.rounds[i + 1];
      o.end = r.endsAt ? Date.parse(r.endsAt) : nx && nx.opensAt ? Date.parse(nx.opensAt) - 1 : Infinity;
      o.endDay = isFinite(o.end) ? pd(o.end) : '9999-12-31';
      o.over = testDay ? testDay > o.endDay : now > o.end;
      o.opened = testDay ? testDay >= o.day : now >= o.at;
      o.live = false; /* the clock; the switch can override below */
      o.isToday = today === o.day;
      o.dayS = fm(o.at, { month: 'short', day: 'numeric' });
      o.dayL = fm(o.at, { weekday: 'long', month: 'short', day: 'numeric' });
      o.dayFull = fm(o.at, { weekday: 'long', month: 'long', day: 'numeric' });
      o.time = r.showTime
        ? fm(o.at, { hour: 'numeric', minute: '2-digit' })
            .replace(':00', '')
            .replace(/\s*(AM|PM)/, function (m, a) {
              return ' ' + a.toLowerCase();
            }) + ' PT'
        : '';
      var t = o.time ? ' at ' + o.time : '';
      o.whenS = (o.isToday ? 'today' : o.dayS) + t;
      o.whenC = (o.isToday ? 'today' : o.dayS) + (o.time ? ', ' + o.time : '');
      o.whenL = (o.isToday ? 'today' : o.dayL) + t;
      o.whenFull = (o.isToday ? 'today' : o.dayFull) + t;
      o.endS =
        isFinite(o.end) && r.announceEnd !== false
          ? fm(o.end, { month: 'short', day: 'numeric' })
          : ''; /* '' = no end date in any copy */
    }
    return o;
  });
  /* Zale, Nov 15 evening: clock + switch override. 'on' opens the first round not yet over now, whatever the date; 'off' (and 'pending', while we ask) closes everything;
     'none' (no usable answer) leaves the clock: a round is open from its opensAt until it ends. */
  var SS = preLaunch ? 'none' : window.pkSaleState || 'none',
    firstOpen =
      SS === 'on'
        ? R.filter(function (r) {
            return r.dated && !r.over;
          })[0]
        : null;
  R.forEach(function (r) {
    if (r.dated) {
      if (SS === 'on') r.opened = !!firstOpen && r.id === firstOpen.id;
      else if (SS === 'off' || SS === 'pending') r.opened = false;
      r.live = r.opened && !r.over;
      r.isToday = !r.opened && today === r.day;
    }
  });
  var by = {};
  R.forEach(function (r) {
    by[r.id] = r;
  });
  var dated = R.filter(function (r) {
    return r.dated;
  });
  var cur = null,
    next = null;
  dated.forEach(function (r) {
    if (r.live) cur = r;
  });
  dated.forEach(function (r) {
    if (!next && !r.opened && !r.over) next = r;
  });
  if (season && season !== 'off') {
    var sr = R.filter(function (r) {
      return r.season === season;
    })[0];
    if (sr) {
      cur = sr;
      next = null;
    }
  }
  var show = cur || next || dated[dated.length - 1] || R[0];
  var PLN = (function () {
    var P = C.plans;
    if (P.payments) return P.payments;
    var a = String(today).slice(0, 10).split('-').map(Number),
      b = String(P.lastPayment || '')
        .split('-')
        .map(Number);
    if (a.length < 3 || b.length < 3 || !a[0] || !b[0]) return 3;
    var m = (b[0] - a[0]) * 12 + (b[1] - a[1]) - (a[2] > b[2] ? 1 : 0);
    return Math.max(1, m + 1);
  })();
  return {
    rounds: R,
    by: by,
    cur: cur,
    next: next,
    show: show,
    col: show.col,
    open: !!cur,
    plans: !!(cur && cur.plans && PLN >= 2),
    planOff: MS.payPlan === false,
    prices: C.prices,
    regularCol: (by[C.regularRound] || R[0]).col,
    planMin: C.plans.minOrder,
    planN: PLN,
    planLast: C.plans.lastPayment,
    planNote: (function () {
      /* Round 3 (A3): when the round on show has no plans, the one line that says when they open and the last payment */
      if (show.plans) return '';
      var nx = null;
      R.forEach(function (r) {
        if (!nx && r.dated && r.plans && r.col > show.col) nx = r;
      });
      var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(C.plans.lastPayment || '');
      if (!nx || !m) return '';
      return (
        'Payment plans open ' +
        nx.dayS +
        ', with the last payment ' +
        [
          'January',
          'February',
          'March',
          'April',
          'May',
          'June',
          'July',
          'August',
          'September',
          'October',
          'November',
          'December',
        ][+m[2] - 1] +
        ' ' +
        +m[3] +
        ', ' +
        m[1] +
        '.'
      );
    })(),
    today: today,
    holdMin: Math.max(1, +C.holdMinutes || 10),
    sameAgain: !!C.sameAgain,
  };
};
/* The page switches by itself at the moment a round opens or ends (no reload), and again when a sleeping tab wakes. */
(function () {
  var last = '';
  var key = function () {
    try {
      var T = window.pkTix();
      return (T.cur ? T.cur.id : '-') + '|' + (T.next ? T.next.id + (T.next.isToday ? 't' : '') : '-');
    } catch (e) {
      return '';
    }
  };
  var check = function () {
    var k = key();
    if (k !== last) {
      last = k;
      try {
        if (window.__pkSet) window.__pkSet({ tixTick: Date.now() });
      } catch (e) {}
    }
  };
  var arm = function () {
    try {
      var T = window.pkTix(),
        now = Date.now(),
        ms = Infinity;
      T.rounds.forEach(function (r) {
        if (!r.dated) return;
        [r.at, r.end + 1].forEach(function (t) {
          if (t > now && t - now < ms) ms = t - now;
        });
      });
      if (ms < 2e9)
        setTimeout(function () {
          check();
          arm();
        }, ms + 200);
    } catch (e) {}
  };
  last = key();
  arm();
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) check();
  });
  window.addEventListener('pageshow', check);
})();
