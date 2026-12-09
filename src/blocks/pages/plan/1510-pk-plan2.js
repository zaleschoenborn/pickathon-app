/* pk-plan2: Plan your trip, the More sheet and the short footer, round 2 design (Nov 11 2026).
   Source: tools/plan_r2/pl2.js, spliced into index.html by tools/plan_r2/build.py (it replaces only <script id="pk-plan2"> and <style id="pk-plan2-css">).
   Design: flow/round2/design/plan.html and src/kit.js (PK.more, PK.footer); build notes "Plan your trip", "More sheet", "Footer".

   Three self-drawn islands (the app's renderer leaves the inside of a data-pk-own element alone):
     <div id="pl2">       Plan your trip, on the existing route 'info' (old page at ?old=plan and in festival season)
     <div id="pl2-foot">  the short footer; while it has content the old <footer> right after it is hidden (old footer at ?old=foot)
     the More sheet       a dialog appended to <body>; it takes over the phone More tab and the desktop More button (old menu at ?old=more)
   Every price, sale date and round comes from window.pkTix() (the pk-ticket-settings block) or the live price feed, by the same rule as Tickets.
   The trip facts below were checked against data.json pages (traveling-to-pickathon, camping, what-to-bring-to-pickathon, ada-info,
   bike-to-pickathon, lodging, pickathon-2026-tickets-passes) and the faq block on Nov 11. Hours are 2026's, and the page says so.
   The ticket order is the one record Tickets keeps (localStorage "pk27order"). Plan never changes a real order; with no order it seeds one
   (marked planOnly) so Tickets opens on the same three answers. The three answers themselves live in "pk27plan". */
(function () {
  'use strict';

  /* ======================================================================================
     PLACEHOLDER STRINGS. Mockup copy we have no data or ruling for yet. Zale to confirm or replace.
     Nothing outside this block is unbacked copy.
     ====================================================================================== */
  var COPY = {
    newDates: 'Gates open Wed, Aug 4. Wednesday is an add-on to the 4-Day Pass', // Round 3 (A2, A5): the price is added from the price table, "+$NN each"          // What's new line 1 (dates are the founder brief; the line does not yet say new or same as 2026)
    newCheckout: 'You pay right here on pickathon.com. Passes land in My Pickathon.', // What's new line 3 ("Passes land in My Pickathon" is the design's, not yet confirmed)
    zaleLines: [], // up to three more What's new lines from Zale, as ['Label', 'Text, saying new or same as 2026']; none yet, so nothing shows
    daysRun: 'Music runs from morning until late night. 2027 set times post closer to the festival.', // Full details, "How the days run"
  };
  var FEST = {
    dates: 'Aug 5–8, 2027',
    long: 'August 5–8, 2027',
    place: 'Pendarvis Farm, Happy Valley, Oregon',
    mail: 'info@pickathon.com',
    copy: '© 1999–2026 Pickathon LLC',
  };

  var LS = 'pk27order',
    LSP = 'pk27plan',
    FEE = window.pkFeeRate ? window.pkFeeRate() : 0.05;
  var BLANK = {
    pass: null,
    day: null,
    adult: 1,
    teen: 0,
    kid: 0,
    wed: false,
    sleep: 'tent',
    go: 'later',
    car: 1,
    patron: false,
  };
  var NS = {
    p4: '4-Day',
    p3: '3-Day',
    d2: 'Sat + Sun',
    dthu: 'Thursday',
    dfri: 'Friday',
    dsat: 'Saturday',
    dsun: 'Sunday',
  };
  var PARK = { dthu: 'pthu', dfri: 'pfri', dsat: 'psat', dsun: 'psun' };
  var OLDQ = (function () {
    try {
      return (window.location.search.match(/[?&]old=([a-z,]+)/) || [])[1] || '';
    } catch (e) {
      return '';
    }
  })();
  var OLD = { more: /\bmore\b/.test(OLDQ), foot: /\bfoot\b/.test(OLDQ) };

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
  function lsGet(k) {
    try {
      return JSON.parse(window.localStorage.getItem(k) || 'null');
    } catch (e) {
      return null;
    }
  }
  function lsSet(k, v) {
    try {
      window.localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }
  /* the site styles every p, li and label inside main, and every non-heading's font; these class names are its own opt-outs (same as Tickets) */
  function guard(r) {
    if (!r) return;
    $$('p,li,label', r).forEach(function (e) {
      e.classList.add('pk-krtk');
    });
    $$('.pl-d,.pl-stop-n', r).forEach(function (e) {
      e.classList.add('pkp-head');
    });
  }

  /* utility glyphs (the design kit's one-color set): rows and tabs only, 18 to 24 px, never enlarged */
  function oct(cx, cy, r) {
    var p = [],
      k = r * 0.414;
    [
      [-k, -r],
      [k, -r],
      [r, -k],
      [r, k],
      [k, r],
      [-k, r],
      [-r, k],
      [-r, -k],
    ].forEach(function (a, i) {
      p.push((i ? 'L' : 'M') + (cx + a[0]).toFixed(1) + ' ' + (cy + a[1]).toFixed(1));
    });
    return p.join(' ') + ' Z';
  }
  function hex(cx, cy, r) {
    var p = [];
    for (var i = 0; i < 6; i++) {
      var a = (Math.PI / 3) * i + Math.PI / 6;
      p.push((i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return p.join(' ') + ' Z';
  }
  var I = {
    search: [oct(10, 10, 7.8) + ' ' + oct(10, 10, 4.9), 'M14.6 16.4 L16.4 14.6 L22 20.2 L20.2 22 Z'],
    tent: ['M12 3 L22 20 L2 20 Z M12 10.5 L15.4 20 L8.6 20 Z', 'M10.6 2 L12 4.4 L13.4 2 L14.6 2.8 L12 7 L9.4 2.8 Z'],
    car: [
      'M2 16.5 L2 12 L5 11 L7.5 6 L16.5 6 L19 11 L22 12 L22 16.5 Z M8.8 7.9 L15.2 7.9 L16.7 11 L7.3 11 Z',
      hex(6.6, 17.6, 2.7),
      hex(17.4, 17.6, 2.7),
    ],
    cal: [
      'M3 5 L21 5 L21 21 L3 21 Z M5.5 10 L18.5 10 L18.5 18.5 L5.5 18.5 Z',
      'M7 2.5 h2.5 v4 h-2.5 Z',
      'M14.5 2.5 h2.5 v4 h-2.5 Z',
    ],
    chev: ['M8 4 L16.6 12 L8 20 L6 18 L12 12 L6 6 Z'],
    kid: [oct(12, 6.4, 3.3), 'M8 11 L16 11 L18 21 L6 21 Z'],
    bottle: ['M9.5 2 h5 v3 l2 3 v13.5 h-9 V8 l2 -3 Z M9.5 12 h5 v4 h-5 Z'],
    jacket: ['M8 3 L12 5.6 L16 3 L22 7 L19.6 11 L18 10 L18 21 L6 21 L6 10 L4.4 11 L2 7 Z'],
    id: ['M2 5 L22 5 L22 19 L2 19 Z M5 8.5 h5 v5 h-5 Z M12.5 9 h7 v1.8 h-7 Z M12.5 12.6 h5 v1.8 h-5 Z'],
    chair: ['M5 3 h2.6 v8 h8.8 v-2.5 h2.6 V21 h-2.6 v-7 H7.6 v7 H5 Z'],
    dog: [
      'M4 6 L8 3 L9.6 7 L14.4 7 L16 3 L20 6 L19 14 L15 20.5 L9 20.5 L5 14 Z M8.4 10.6 h2.2 v2.2 h-2.2 Z M13.4 10.6 h2.2 v2.2 h-2.2 Z M10.8 15.4 h2.4 l-1.2 1.8 Z',
    ],
    flame: [
      'M12 2 L16 8 L17.6 6.4 L20 13 L18 19 L13.6 22 L9.6 22 L5.6 18.6 L4.4 13 L8 8.4 L9 11 Z M12 13 L14.6 16.4 L13.6 19.6 L11 19.6 L9.8 17 Z',
    ],
    mug: ['M4 6 h11 v3 h4 l1.6 1.6 v5 L19 17.2 h-4 V21 H4 Z M15 11.4 h2.6 v3.4 H15 Z'],
    shade: ['M2 9 L12 3 L22 9 L22 11.4 L2 11.4 Z', 'M4 11.4 h2.2 V21 H4 Z', 'M17.8 11.4 H20 V21 h-2.2 Z'],
    gen: ['M3 8 h14 l4 3 v8 H3 Z M5.6 11 h6 v2 h-6 Z', 'M6 4.5 h8 V7 H6 Z'],
    info: [oct(12, 12, 9.6) + ' M11 6.4 h2 v2.2 h-2 Z M11 10.4 h2 v7.2 h-2 Z'],
    x: ['M5.5 4 L12 10.5 L18.5 4 L20 5.5 L13.5 12 L20 18.5 L18.5 20 L12 13.5 L5.5 20 L4 18.5 L10.5 12 L4 5.5 Z'],
  };
  function ic(n, c) {
    return (
      '<svg class="pl-ic ' +
      (c || '') +
      '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      I[n]
        .map(function (d) {
          return '<path fill-rule="evenodd" d="' + d + '"/>';
        })
        .join('') +
      '</svg>'
    );
  }

  /* ---------- the sale, from the one settings block ---------- */
  var T = null;
  function readTix() {
    var s = site();
    try {
      T = window.pkTix(s.today, s.season || 'off');
    } catch (e) {
      T = null;
    }
    return T;
  }
  function WF(n) {
    return window.pkWithFee ? window.pkWithFee(n) : Math.round(n * (1 + FEE) * 100) / 100;
  } // A12: shown prices include the fee
  function PS(id) {
    return WF(P(id));
  }
  function P(id) {
    var f = window.pkFeedItem && window.pkFeedItem(id);
    if (f && f.price && typeof f.price.amount === 'number') return f.price.amount / 100;
    var r = T && T.prices[id];
    return r ? Math.ceil(r[T.col]) : 0;
  } // the site's one price rule (same as Tickets)
  function has() {
    try {
      return !!(window.pkMyPasses && window.pkMyPasses());
    } catch (e) {
      return false;
    }
  }
  function when() {
    if (has()) return 'has';
    var s = site();
    if ((s.season || 'off') !== 'off' || (T && T.open)) return 'sale';
    return T && T.next ? 'pre' : 'closed';
  }

  /* ---------- the order record (read only here) and its totals, by the Tickets rules ---------- */
  function cleanO(s) {
    var o = {},
      k;
    s = s || {};
    for (k in BLANK) o[k] = k in s ? s[k] : BLANK[k];
    return o;
  }
  function key(s) {
    return s.pass === 'd1' ? s.day : s.pass;
  }
  function camping(s) {
    return s.pass === 'p4' || s.pass === 'p3';
  }
  function vehicle(s) {
    return camping(s) && /^(wcar|scar|wrv)$/.test(s.sleep);
  }
  function totals(s) {
    var L = [],
      k = key(s),
      cam = camping(s),
      veh = vehicle(s);
    if (!k) return { sub: 0, total: 0, n: 0 };
    var nA = s.adult - (s.patron ? 1 : 0),
      add = function (q, u) {
        L.push([q, u]);
      }; // [quantity, base unit]
    if (nA > 0) add(nA, P(k));
    if (s.patron) add(1, P('patron'));
    if (s.teen) add(s.teen, Math.min(P(k), P('teen')));
    if (s.pass === 'p4' && s.wed && nA + s.teen > 0) add(nA + s.teen, P('early'));
    if (veh) add(1, P(s.sleep));
    if (s.go === 'drive' && !veh) {
      if (cam) add(s.car, P('wpark'));
      else if (s.pass === 'd2') {
        add(s.car, P('psat'));
        add(s.car, P('psun'));
      } else add(s.car, P(PARK[s.day]));
    }
    if (s.go === 'shuttle' && !veh) add(s.adult + s.teen, P('shuttle'));
    /* A12: same sum as Tickets: shown (fee-in) unit prices x quantity */
    var sub = L.reduce(function (a, b) {
        return a + b[0] * b[1];
      }, 0),
      total =
        Math.round(
          L.reduce(function (a, b) {
            return a + b[0] * WF(b[1]);
          }, 0) * 100
        ) / 100;
    return { sub: sub, total: total, n: L.length };
  }
  function short(s) {
    var k = key(s);
    if (!k) return '';
    var nA = s.adult - (s.patron ? 1 : 0),
      n = nA + s.teen,
      a = [];
    a.push(
      (n ? n + ' × ' + NS[k] : '') +
        (s.patron ? (n ? ' + ' : '') + '1 Patron' : '') +
        (s.kid ? ' + ' + s.kid + (s.kid === 1 ? ' kid' : ' kids') : '')
    );
    if (s.pass === 'p4' && s.wed) a.push('Wed arrival');
    if (camping(s))
      a.push({ tent: 'tent', wcar: 'car camp', scar: 'car camp', wrv: 'RV', none: 'no camping' }[s.sleep]);
    if (!vehicle(s)) {
      if (s.go === 'drive') a.push(s.car + (s.car === 1 ? ' car' : ' cars'));
      if (s.go === 'shuttle') a.push('shuttle');
      if (s.go === 'bike') a.push('bike');
      if (s.go === 'drop') a.push('drop-off');
    }
    return a.join(', ');
  }
  function orderNow() {
    var raw = lsGet(LS) || {},
      o = cleanO(raw);
    return { o: o, real: !!key(o) && ['p4', 'p3', 'd2', 'd1'].indexOf(o.pass) >= 0 && !raw.planOnly, raw: raw };
  } // only a pass this page can show counts as a real order (an add-on or patron order is not)

  /* ---------- the three answers ---------- */
  var SLEEP_IN = { tent: 'tent', wcar: 'car', scar: 'car', wrv: 'rv', none: 'none' },
    SLEEP_OUT = { tent: 'tent', car: 'wcar', rv: 'wrv', none: 'none' };
  var OK = {
    len: ['p4', 'p3', 'd2', 'd1'],
    sleep: ['tent', 'car', 'rv', 'none'],
    go: ['drive', 'shuttle', 'bike', 'drop'],
  };
  var want = null;
  function startWant() {
    // from the ticket order if there is one, else what was picked here last, else 3 days, tent, driving
    var on = orderNow(),
      p = lsGet(LSP) || {},
      w = { len: 'p3', sleep: 'tent', go: 'drive' };
    ['len', 'sleep', 'go'].forEach(function (k) {
      if (OK[k].indexOf(p[k]) >= 0) w[k] = p[k];
    });
    if (on.real && OK.len.indexOf(on.o.pass) >= 0) {
      w.len = on.o.pass;
      if (SLEEP_IN[on.o.sleep]) w.sleep = SLEEP_IN[on.o.sleep];
      if (OK.go.indexOf(on.o.go) >= 0) w.go = on.o.go;
    }
    return w;
  }
  function effective() {
    if (OK.len.indexOf(want.len) < 0) want.len = 'p3'; // what the rules allow; "want" keeps what the person asked for, so going back restores it
    var camp = want.len === 'p4' || want.len === 'p3',
      sl = camp ? want.sleep : 'none',
      veh = sl === 'car' || sl === 'rv';
    return { len: want.len, camp: camp, sleep: sl, veh: veh, go: veh ? 'drive' : want.go };
  }
  function persist(e) {
    var p0 = lsGet(LSP) || {};
    ['len', 'sleep', 'go'].forEach(function (k) {
      p0[k] = want[k];
    });
    lsSet(LSP, p0); // keep the flow's own keys (party, day, flow)
    var on = orderNow();
    if (on.real) return; // a real ticket order is never changed from here
    var s = cleanO(on.raw);
    s.pass = e.len;
    s.sleep = e.camp ? SLEEP_OUT[e.sleep] : 'none';
    s.go = e.go;
    if (s.pass !== 'd1') s.day = null;
    if (s.pass !== 'p4') s.wed = false;
    s.planOnly = true;
    lsSet(LS, s);
    try {
      window.dispatchEvent(new StorageEvent('storage', { key: LS }));
    } catch (x) {} // Tickets re-reads the record when it hears this
  }

  /* ---------- Plan your trip ---------- */
  var root = null,
    lastKey = '',
    focusReq = '';
  var LEN_T = { p4: '4 days', p3: '3 days', d2: 'Sat + Sun', d1: 'One day' };
  function sel(id, label, opts) {
    return (
      '<div class="pl-pick"><label for="' +
      id +
      '">' +
      label +
      '</label><select id="' +
      id +
      '">' +
      opts
        .map(function (o) {
          return '<option value="' + o[0] + '">' + o[1] + '</option>';
        })
        .join('') +
      '</select></div>'
    );
  }
  function em(id, name) {
    return (
      '<button type="button" class="pl-at" data-map="' +
      id +
      '"><img src="ic2/' +
      id +
      '.png" alt="" width="36" height="36" loading="lazy" decoding="async"><span>' +
      esc(name) +
      ' on the map</span></button>'
    );
  }
  function lnk(label, go) {
    return '<button type="button" class="pl-tlink" data-go="' + go + '">' + esc(label) + '</button>';
  }
  function lowestNow() {
    try {
      var r = T.prices.p3,
        min = Math.min.apply(null, r);
      return r[T.by.holiday.col] === min;
    } catch (e) {
      return false;
    }
  }

  function newHTML() {
    var L = [['Aug 5–8', esc(COPY.newDates) + (P('early') ? ', +' + money(PS('early')) + ' each.' : '.')]],
      H = T && T.by && T.by.holiday;
    if (H && H.dated && !H.over)
      L.push([
        H.endS ? esc(H.dayS) + '–' + esc(String(H.endS).replace(/^[A-Za-z]+ /, '')) : 'From ' + esc(H.dayS),
        esc(H.name) + (lowestNow() ? ', the lowest prices of the year.' : '.') + '',
      ]);
    else if (T && T.cur)
      L.push([
        esc(T.cur.name),
        'On sale now.' +
          (T.plans
            ? ' Orders over ' + money(T.planMin) + ' can be paid in monthly payments, all paid before the festival.'
            : ''),
      ]);
    L.push(['Checkout', esc(COPY.newCheckout)]);
    COPY.zaleLines.slice(0, 3).forEach(function (z) {
      L.push([esc(z[0]), esc(z[1])]);
    });
    return L.map(function (l) {
      return '<li><b>' + l[0] + '</b><span>' + l[1] + '</span></li>';
    }).join('');
  }
  function closeBtn() {
    var w = when();
    if (w === 'pre') return btn('Remind me', 'remind');
    if (w === 'sale') return btn('Get tickets', 'route:tickets');
    if (w === 'has') return btn('Your passes', 'route:mine');
    return btn('Tickets', 'route:tickets', 'sec');
  }
  /* ======================================================================================
     Plan your trip in time order (plan_your_trip_journey.md, Zale Nov 9; rulings Nov 13: packing is its own page,
     the trip picks are remembered). The hub shows the basics, the three picks and four step cards with one button each.
     Each fact is written out once, on its step page; other pages link there. Old info pages redirect (window.pkTripRedirect).
     Copy is moved from data.json pages (traveling-to-pickathon, bike-to-pickathon, camping, lodging, ada-info, easy-day,
     what-to-bring-to-pickathon, commitment-to-sustainability); hours are 2026's and say so. Prices live on Tickets only.
     ====================================================================================== */
  var STEPS = ['arrive', 'sleep', 'farm', 'home'],
    LSV = 'pk27planv';
  /* window.pkTripRedirect (old info page -> step) moved to 0135-pk-shared.js, Dec 8 code split: the router reads it at start */
  /* photos: picked from the neighborhood galleries in data.json (Photo Catalog photos); crops from focus.json.
     Photo Catalog's "trip moment" tag (design_studio-65) will replace these lists when it lands. */
  var STRIP = {
    arrive: [
      'i/pk-welcomelot-13.jpg',
      'i/pk-welcomelot-10.jpg',
      'i/p531.jpg',
      'i/pk-farmhouse-01.jpg',
      'i/pk-farmhouse-24.jpg',
      'i/pk-welcomelot-01.jpg',
    ],
    sleep: [
      'i/pk-lushcamp-05.jpg',
      'i/r3-home-lushcamp.jpg',
      'i/pk-wildcamp-10.jpg',
      'i/pk-wildcamp-09.jpg',
      'i/68.jpg',
      'i/p502.jpg',
      'i/pk-lushcamp-01.jpg',
    ],
    farm: [
      'i/pk-coyote-01.jpg',
      'i/pk-paddock-c11.jpg',
      'i/455.jpg',
      'i/pk-coyote-21.jpg',
      'i/pk-paddock-01.jpg',
      'i/pk-paddock-c12.jpg',
      'i/pk-coyote-09.jpg',
    ],
  };
  var CARD_IM = {
    home: 'i/pk-welcomelot-01.jpg',
    buy: 'i/pk-welcomelot-13.jpg',
    arrive: 'i/pk-farmhouse-01.jpg',
    sleep: 'i/pk-lushcamp-05.jpg',
    farm: 'i/pk-paddock-c11.jpg',
    pack: 'i/pk-wildcamp-09.jpg',
  };
  /* subject-crop points from focus.json for these photos (rebuild if a crop changes) */
  var FOC = {
    'i/455.jpg': [54, 45],
    'i/68.jpg': [54, 32],
    'i/p502.jpg': [48, 36],
    'i/p531.jpg': [41, 55],
    'i/pk-coyote-01.jpg': [52, 51],
    'i/pk-coyote-09.jpg': [52, 48],
    'i/pk-coyote-21.jpg': [62, 26],
    'i/pk-farmhouse-01.jpg': [51, 50],
    'i/pk-farmhouse-24.jpg': [40, 60],
    'i/pk-lushcamp-01.jpg': [60, 37],
    'i/pk-lushcamp-05.jpg': [43, 41],
    'i/pk-paddock-01.jpg': [61, 47],
    'i/pk-paddock-c11.jpg': [66, 82],
    'i/pk-paddock-c12.jpg': [13, 54],
    'i/pk-welcomelot-01.jpg': [46, 46],
    'i/pk-welcomelot-10.jpg': [59, 52],
    'i/pk-welcomelot-13.jpg': [24, 33],
    'i/pk-wildcamp-09.jpg': [46, 40],
    'i/pk-wildcamp-10.jpg': [55, 44],
    'i/r3-home-lushcamp.jpg': [25, 50],
  };
  function focusOf(src) {
    var f = FOC[src];
    return f ? f[0] + '% ' + f[1] + '%' : '50% 50%';
  }
  function img(src, cls, eager) {
    return (
      '<img class="' +
      cls +
      '" src="' +
      src +
      '" alt="" style="object-position:' +
      focusOf(src) +
      '"' +
      (eager ? '' : ' loading="lazy"') +
      ' decoding="async">'
    );
  }
  function btn(label, go, kind) {
    return (
      '<button type="button" class="pk-cta ' +
      (kind || 'pri') +
      ' pl-btn" data-go="' +
      go +
      '">' +
      esc(label) +
      '</button>'
    );
  }
  function views() {
    return lsGet(LSV) || {};
  }
  function setView(step, c) {
    var v = views();
    v[step] = c;
    lsSet(LSV, v);
  }

  /* the four steps, each one answering one question */
  function dayPass() {
    return effective().len === 'd2' || effective().len === 'd1';
  }
  var GO_T = {
    drive: 'Driving',
    shuttle: 'MAX and the shuttle',
    bike: 'Biking',
    drop: 'Dropped off',
    fly: 'Flying in',
  };
  function planFirst() {
    return when() === 'has' || sharedVisit;
  } // a pass in hand, or a friend's plan: the plan leads. Everyone else is still looking, passes picked on Tickets included, so the answers lead (Zale, Nov 15 and 16)
  function cardsHTML(tail) {
    var e = effective(),
      pf = planFirst(),
      asked = pf || !!lsGet(LSQ) || orderNow().real;
    var sl = e.camp
      ? {
          tent: 'A tent in the woods, included.',
          car: 'Car camping in Willow or South Camp.',
          rv: 'An RV spot in Willow or South Camp.',
          none: 'Off site.',
        }[e.sleep]
      : 'Day tickets: home or a hotel nearby.';
    var K = {
      buy: [
        'Before you buy',
        'Which pass, and what will it cost?',
        asked
          ? LEN_T[e.len] + (e.camp ? ', camping included.' : ', no camping.')
          : 'One day to four. Camping comes with 3 or 4 days.',
        btn('Passes and prices', 'route:tickets', pf ? '' : 'sec'),
      ],
      pack: [
        'Get ready',
        'What do I pack?',
        !asked
          ? 'A short list. Food and drink are on the farm.'
          : e.camp
            ? 'A short list, set for how you are sleeping.'
            : 'A short list for a day on the farm.',
        btn('Packing list', 'step:pack', 'sec'),
      ],
      arrive: [
        'Arrive',
        'How do I get there and in?',
        asked ? 'You picked: ' + GO_T[e.go].toLowerCase() + '.' : 'Drive, ride the shuttle, bike or get dropped off.',
        btn('Arrive', 'step:arrive', 'sec'),
      ],
      sleep: [
        'Sleep',
        'Where do I sleep?',
        asked ? sl : 'A tent in the woods, your car, an RV, or off site.',
        btn('Sleep', 'step:sleep', 'sec'),
      ],
      farm: [
        'At the farm',
        'What is it like inside?',
        'Neighborhoods, food, water, kids and access.',
        btn('At the farm', 'step:farm', 'sec'),
      ],
      home: [
        'Going home',
        'How do I leave?',
        'Gear trucks out Sunday and Monday. Off the farm by noon Monday.',
        btn('Going home', 'step:home', 'sec'),
      ],
    };
    var ids = pf
      ? tail
        ? []
        : ['buy', 'pack', 'arrive', 'sleep', 'farm', 'home']
      : tail
        ? ['pack', 'home']
        : ['sleep', 'arrive', 'farm', 'buy'];
    return ids
      .map(function (id, n) {
        var c = K[id];
        var to = (/data-go="([^"]+)"/.exec(c[3]) || [])[1] || '';
        return (
          '<li class="pl-sc pl-row"><button type="button" class="pl-row-b" data-go="' +
          to +
          '"><span class="pl-sc-im">' +
          img(CARD_IM[id], 'pl-sc-img') +
          (pf ? '<span class="pl-sc-n pl-d">' + (n + 1) + '</span>' : '') +
          '</span>' +
          '<span class="pl-sc-tx"><span class="pl-sc-k">' +
          c[0] +
          '</span><span class="pl-sc-q">' +
          c[1] +
          '</span><span class="pl-sc-x">' +
          esc(c[2]) +
          '</span></span>' +
          '<svg class="pl-qa-c" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></li>'
        );
      })
      .join('');
  }

  /* the questions people ask most, answered on the page in one line each; a tap opens the step with the detail (Zale, Nov 24 15:47: core info first, simple). Facts only from the site's own pages. */
  var QA = [
    [
      'Where do I park?',
      'At the Welcome Lot, 19208 SE Foster Rd (don’t type “Pickathon” into your GPS). A free shuttle runs to the Farmhouse entrance until about 2 am.',
      'step:arrive:drive',
    ],
    [
      'Is there a shuttle from Portland?',
      'Yes. The Pickathon Shuttle runs round trip from the Lents Town Center MAX stop, with a Shuttle Pass.',
      'step:arrive:shuttle',
    ],
    [
      'Can I camp?',
      'Tent camping in the woods comes with any 3- or 4-Day Pass. Car, van and RV spots need a Vehicle Camping Pass.',
      'step:sleep:woods',
    ],
    [
      'Are kids free?',
      'Kids 12 and under get in free with a ticketed adult, and Coyote is a neighborhood built for them.',
      'step:farm:kids',
    ],
    [
      'Can I leave and come back?',
      'Yes, as often as you like. Show your parking pass when you return.',
      'step:arrive:drive',
    ],
    [
      'What should I bring?',
      'Skip the cooler: food and drink are on the farm. Bring a refillable bottle (water is free) and a battery pack.',
      'step:pack',
    ],
    ['What stays home?', 'Pets (service animals are welcome), outside alcohol and campfires.', 'step:pack'],
    [
      'Is it accessible?',
      'ADA parking and campsites and accessible restrooms. Email info@pickathon.com two weeks ahead to arrange more.',
      'step:farm:access',
    ],
  ];
  function qaHTML() {
    return (
      '<section class="pl-qa" id="pl-qa" aria-labelledby="pl-qa-h"><h2 class="pl-d pl-qa-h" id="pl-qa-h">Quick answers</h2><ul class="pl-qa-l">' +
      QA.map(function (q) {
        return (
          '<li><button type="button" class="pl-qa-r" data-go="' +
          q[2] +
          '"><span class="pl-qa-q">' +
          esc(q[0]) +
          '</span><span class="pl-qa-a">' +
          esc(q[1]) +
          '</span>' +
          '<svg class="pl-qa-c" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></li>'
        );
      }).join('') +
      '</ul></section>'
    );
  }

  /* Dec 2 (Zale): three doors instead of a list of questions. Every answer stays, sorted behind the door it belongs to; passes live on Tickets. */
  var DOORS3 = [
    [
      'arrive',
      'Getting here and home',
      'Park at the Welcome Lot, or ride the shuttle from Portland.',
      'i/pk-welcomelot-13.jpg',
    ],
    ['sleep', 'Where you’ll sleep', 'Tent camping in the woods comes with your weekend pass.', 'i/pk-lushcamp-05.jpg'],
    ['farm', 'Life on the farm', 'Food, water, kids and what to bring.', 'i/pk-paddock-c11.jpg'],
  ];
  function doorsHTML() {
    return (
      '<ul class="pl-doors3" id="pl-doors">' +
      DOORS3.map(function (d) {
        return (
          '<li><button type="button" class="pl-door3" data-go="step:' +
          d[0] +
          '">' +
          img(d[3], 'pl-door3-img') +
          '<span class="pl-door3-t"><span class="pl-d pl-door3-h">' +
          esc(d[1]) +
          '</span><span class="pl-door3-x">' +
          esc(d[2]) +
          '</span></span></button></li>'
        );
      }).join('') +
      '</ul><p class="pl-tixln" id="pl-tixln">Which pass, and what it costs: ' +
      lnk('see Tickets →', 'route:tickets') +
      '</p>'
    );
  }

  /* ---------- Dec 3 21:49 (Zale): Plan your trip is a question flow, like Tickets. Who is coming, which days, how you will stay
     (this sets up everything after it), how you will get here with your gear, then Your plan: what it costs, getting in and out,
     what it's like. Answers live in "pk27plan" (want + party + flow) and seed the planOnly order, so Tickets opens on the same picks. ---------- */
  var fstep = -1,
    fpick2 = false,
    fpick3 = false;
  function selDays() {
    var p = lsGet(LSP) || {},
      f = p.flow || {};
    if (p.days && p.days.push) return p.days;
    if (!f.days || p.unsure) return [];
    var e = effective(),
      on = orderNow(),
      w = cleanO(on.raw).wed ? ['w'] : [];
    return w.concat(
      {
        p4: ['dthu', 'dfri', 'dsat', 'dsun'],
        p3: ['dfri', 'dsat', 'dsun'],
        d2: ['dsat', 'dsun'],
        d1: [oneDay() || 'dsat'],
      }[e.len] || []
    );
  }
  function passOfDays(on) {
    // the cheapest ticket that covers the tapped days (same idea as Home's picker)
    var d = on.filter(function (x) {
      return x !== 'w';
    });
    if (on.indexOf('w') >= 0) return { k: 'p4', wed: true };
    if (!d.length) return null;
    if (d.length === 4 || (d.indexOf('dthu') >= 0 && d.length > 1)) return { k: 'p4' };
    if (d.indexOf('dfri') >= 0 && d.length > 1) return { k: 'p3' };
    if (d.length === 2) return { k: 'd2' };
    return { k: 'd1', day: d[0] };
  }
  function unsure() {
    return !orderNow().real && !!(lsGet(LSP) || {}).unsure;
  }
  function patronOn() {
    var on = orderNow();
    return !!cleanO(on.raw).patron;
  }
  function picked2(e, v) {
    var f = flowDone();
    return (fpick2 || f.stay) && e.sleep === v;
  }
  function picked3(e, v) {
    var f = flowDone();
    return (fpick3 || f.go) && e.go === v;
  }
  var DAY_T = { dthu: 'Thursday', dfri: 'Friday', dsat: 'Saturday', dsun: 'Sunday' };
  function party() {
    var on = orderNow();
    if (on.real) return { adult: on.o.adult, teen: on.o.teen, kid: on.o.kid };
    var p = (lsGet(LSP) || {}).party || {};
    return { adult: p.adult == null ? 2 : p.adult, teen: p.teen || 0, kid: p.kid || 0 };
  }
  function flowDone() {
    var f = (lsGet(LSP) || {}).flow || {};
    return f;
  }
  function oneDay() {
    var on = orderNow();
    if (on.real && on.o.pass === 'd1') return on.o.day;
    var d = (lsGet(LSP) || {}).day;
    return DAY_T[d] ? d : '';
  }
  function saveFlow(k, extra) {
    // remember an answer, then reseed the planOnly order with the party and the day
    var p = lsGet(LSP) || {};
    p.flow = p.flow || {};
    if (k) p.flow[k] = 1;
    for (var x in extra || {}) p[x] = extra[x];
    p.len = want.len;
    p.sleep = want.sleep;
    p.go = want.go;
    lsSet(LSP, p);
    persist(effective());
    var on = orderNow();
    if (on.real) return;
    var o = cleanO(on.raw),
      pt = party();
    o.adult = pt.adult;
    o.teen = pt.teen;
    o.kid = pt.kid;
    if (o.pass === 'd1') o.day = oneDay() || null;
    o.planOnly = true;
    lsSet(LS, o);
    try {
      window.dispatchEvent(new StorageEvent('storage', { key: LS }));
    } catch (x) {}
    syncViews();
  }
  function syncViews() {
    // the door pages skip the questions this flow already answered
    var e = effective(),
      f = flowDone();
    if (f.go || e.veh) setView('arrive', e.go);
    if (f.stay) setView('sleep', e.veh ? 'vehicle' : e.camp ? 'woods' : 'hotel');
  }
  function planReady() {
    var f = flowDone();
    return (
      orderNow().real || sharedVisit || (f.who && f.days && (f.stay || !effective().camp) && (f.go || effective().veh))
    );
  }
  function firstOpen() {
    var f = flowDone(),
      e = effective();
    if (!f.who) return 0;
    if (!f.days) return 1;
    if (e.camp && !f.stay) return 2;
    if (!e.veh && !f.go) return 3;
    return 4;
  }
  function each(id) {
    var v = P(id);
    return v ? money(WF(v)) + ' each' : '';
  }
  function ch(fl, t, x, on, dis, pr) {
    return (
      '<button type="button" class="pl-ask-c' +
      (on ? ' mine' : '') +
      '" data-fl="' +
      fl +
      '"' +
      (dis ? ' disabled aria-disabled="true"' : '') +
      (on ? ' aria-pressed="true"' : '') +
      '><span class="pl-ask-t">' +
      esc(t) +
      '</span>' +
      (pr ? '<span class="pl-ask-p">' + esc(pr) + '</span>' : '') +
      '<span class="pl-ask-s">' +
      esc(x) +
      '</span>' +
      (on ? '<span class="pl-ask-m">Your pick</span>' : '') +
      '</button>'
    );
  }
  function fee(id, q, unit) {
    var v = P(id);
    return v ? money(WF(v) * (q || 1)) + (unit || '') : '';
  }
  function parkPrice(e) {
    var d = oneDay();
    if (e.camp) return fee('wpark', 1, ' for the weekend, a car');
    if (e.len === 'd2') {
      var a = P('psat') + P('psun');
      return a ? money(WF(P('psat')) + WF(P('psun'))) + ' for both days, a car' : '';
    }
    return d ? fee(PARK[d], 1, ' for the day, a car') : '';
  }
  function goPrice(g, e, pt) {
    if (g === 'drive') return parkPrice(e);
    if (g === 'shuttle') {
      var n = pt.adult + pt.teen;
      return fee('shuttle', n, n > 1 ? ' for ' + n + ' riders' : ' a rider');
    }
    return g === 'bike' ? 'Free Bicycle Pass' : 'No pass needed';
  }
  function stayPrice(v) {
    if (v === 'tent') return 'Included with your pass';
    if (v === 'none') return 'No camping pass';
    return fee(v === 'car' ? 'wcar' : 'wrv', 1, ' a vehicle');
  }
  function runTotal() {
    var on = orderNow(),
      t = totals(on.real ? on.o : cleanO(on.raw));
    return t.total ? money(t.total) : '';
  }
  function howBox(title, steps, next) {
    // what the tapped choice means, with the running total, before moving on
    var tt = runTotal();
    return (
      '<section class="pl-how" aria-live="polite"><h3 class="pl-kick">' +
      esc(title) +
      '</h3><ol class="pl-num-steps">' +
      steps
        .map(function (s2, i) {
          return (
            '<li><span class="pl-ring pl-d">' +
            (i + 1) +
            '</span><div><p class="pl-st-t">' +
            esc(s2[0]) +
            '</p><p class="pl-st-x">' +
            esc(s2[1]) +
            '</p></div></li>'
          );
        })
        .join('') +
      '</ol>' +
      (tt ? '<p class="pl-how-t"><span>Your total with this</span><b class="pl-d">' + tt + '</b></p>' : '') +
      '<div class="pl-buy"><button type="button" class="pk-cta pri pl-btn" data-fl="' +
      next +
      '">Next</button></div><p class="pl-how-x">Tap another choice to compare.</p></section>'
    );
  }

  function flowTop(i) {
    return (
      '<div class="pl-fl-top">' +
      (i > 0
        ? '<button type="button" class="pl-tlink" data-fl="to:' +
          (i === 3 && effective().len !== 'p4' && effective().len !== 'p3' ? 1 : i - 1) +
          '">‹ Back</button>'
        : '<span></span>') +
      '<span class="pl-fl-n">' +
      (i + 1) +
      ' of 4</span></div>' +
      '<div class="pl-fl-bar" aria-hidden="true">' +
      [0, 1, 2, 3]
        .map(function (k) {
          return '<i' + (k <= i ? ' class="on"' : '') + '></i>';
        })
        .join('') +
      '</div>'
    );
  }
  function flowQ(i) {
    var e = effective(),
      pt = party(),
      f = flowDone(),
      h = flowTop(i);
    if (i === 0) {
      // Dec 3 22:27 (Zale): simpler, more graphic, and it should feel like a deal: kids free, teens half price
      return (
        h +
        '<h2 class="pl-d pl-fl-h" id="pl-fl-q" tabindex="-1">Who’s coming?</h2><div class="pl-who">' +
        [
          ['adult', 'Adults', '18 and up', ''],
          ['teen', 'Teens', '13 to 17', 'Half price'],
          ['kid', 'Kids', '12 and under', 'Free'],
        ]
          .map(function (r) {
            return (
              '<div class="pl-who-r"><div class="pl-who-l"><p class="pl-who-t">' +
              r[1] +
              '</p><p class="pl-who-a">' +
              r[2] +
              (r[3] ? ' <span class="pl-deal">' + r[3] + '</span>' : '') +
              '</p></div>' +
              '<div class="pl-cnt-s"><button type="button" class="pl-cnt-b" data-fl="cnt:' +
              r[0] +
              ':-1" aria-label="Fewer ' +
              r[1].toLowerCase() +
              '"' +
              (pt[r[0]] <= (r[0] === 'adult' ? 1 : 0) ? ' disabled' : '') +
              '>−</button><output class="pl-cnt-n" aria-live="polite">' +
              pt[r[0]] +
              '</output><button type="button" class="pl-cnt-b" data-fl="cnt:' +
              r[0] +
              ':1" aria-label="More ' +
              r[1].toLowerCase() +
              '"' +
              (pt[r[0]] >= 9 ? ' disabled' : '') +
              '>+</button></div></div>'
            );
          })
          .join('') +
        '</div><div class="pl-buy"><button type="button" class="pk-cta pri pl-btn" data-fl="who">Next</button></div>'
      );
    }
    if (i === 1) {
      // Dec 3 22:39 (Zale): a day picker like Home's; tap the days, we name the ticket that fits
      var on = selDays(),
        pk = passOfDays(on),
        un = unsure();
      var DD = [
        ['w', 'Wed', 'Aug 4', 'Early arrival'],
        ['dthu', 'Thu', 'Aug 5'],
        ['dfri', 'Fri', 'Aug 6'],
        ['dsat', 'Sat', 'Aug 7'],
        ['dsun', 'Sun', 'Aug 8'],
      ];
      var hd =
        h +
        '<h2 class="pl-d pl-fl-h" id="pl-fl-q" tabindex="-1">Which days?</h2><p class="pl-fl-x">Tap the days you want. We’ll find the ticket that fits.</p>' +
        '<div class="pl-dd" role="group" aria-label="Festival days">' +
        DD.map(function (d) {
          var pr = on.indexOf(d[0]) >= 0;
          return (
            '<button type="button" class="pl-dd-b" data-fl="dd:' +
            d[0] +
            '" aria-pressed="' +
            pr +
            '"><b class="pl-d">' +
            d[1] +
            '</b><span>' +
            d[2] +
            '</span>' +
            (d[3] ? '<em>' + d[3] + '</em>' : '') +
            '</button>'
          );
        }).join('') +
        '</div>';
      if (pk) {
        var NM = {
          p4: ['4-Day Pass', 'Thu to Sun · camping included'],
          p3: ['3-Day Pass', 'Fri to Sun · camping included'],
          d2: ['Sat + Sun Ticket', 'Day tickets · no camping'],
          d1: [(DAY_T[pk.day] || '') + ' Ticket', 'One day · no camping'],
        }[pk.k];
        var cov = {
            p4: ['dthu', 'dfri', 'dsat', 'dsun'],
            p3: ['dfri', 'dsat', 'dsun'],
            d2: ['dsat', 'dsun'],
            d1: [pk.day],
          }[pk.k],
          extra = cov
            .filter(function (d) {
              return on.indexOf(d) < 0;
            })
            .map(function (d) {
              return DAY_T[d];
            });
        hd +=
          '<div class="pl-that" aria-live="polite"><p class="pl-that-k">That’s the</p><p class="pl-d pl-that-n">' +
          esc(NM[0]) +
          '</p><p class="pl-that-m">' +
          esc(NM[1]) +
          '</p>' +
          (extra.length ? '<p class="pl-that-x">' + extra.join(' and ') + ' included</p>' : '') +
          '<p class="pl-that-p"><b>' +
          fee(pk.k === 'd1' ? pk.day : pk.k) +
          '</b><span>' +
          (pk.k === 'p4' || pk.k === 'p3' ? 'per adult' : 'each, ages 13 and up') +
          '</span></p>' +
          (pk.wed && P('early')
            ? '<p class="pl-that-x">+ ' + fee('early') + ' each for Wednesday early arrival</p>'
            : '') +
          '</div>' +
          (pk.k === 'p3' && P('p4')
            ? '<button type="button" class="pl-add" data-fl="dd:dthu"><span class="pl-add-t">+ Add Thursday</span><span class="pl-add-x">' +
              money(WF(P('p4')) - WF(P('p3'))) +
              ' more each for the 4-Day Pass.</span></button>'
            : '');
      } else
        hd +=
          '<p class="pl-fl-x pl-hint">' +
          (un
            ? 'Not sure yet is fine. Keep going and see what each choice costs.'
            : 'Not sure? Most people come Friday to Sunday.') +
          '</p>';
      if (pt.teen || pt.kid)
        hd +=
          '<p class="pl-group">' +
          (pt.teen
            ? '<span><b>' +
              (pt.teen === 1 ? 'Your teen comes' : 'Your ' + pt.teen + ' teens come') +
              '</b> all 4 days at half price' +
              (fee('teen') ? ', ' + fee('teen') + ' each' : '') +
              '.</span>'
            : '') +
          (pt.kid
            ? '<span><b>' +
              (pt.kid === 1 ? 'Your kid comes' : 'Your ' + pt.kid + ' kids come') +
              '</b> free, the same days as you.</span>'
            : '') +
          '</p>';
      if (P('patron') && !orderNow().real)
        hd +=
          '<button type="button" class="pl-add' +
          (patronOn() ? ' on' : '') +
          '" data-fl="patron" aria-pressed="' +
          patronOn() +
          '"><span class="pl-add-t">' +
          (patronOn() ? '✓ ' : '+ ') +
          'Make one a Patron pass</span><span class="pl-add-x">' +
          money(WF(P('patron'))) +
          ', any age, one per person, in place of one adult pass. Wed to Sun.</span></button>';
      return (
        hd +
        '<div class="pl-buy pl-dd-go">' +
        (pk || un ? '<button type="button" class="pk-cta pri pl-btn" data-fl="days">Next</button>' : '') +
        (un ? '' : '<button type="button" class="pk-cta sec pl-btn" data-fl="len:unsure">Not sure yet</button>') +
        '</div>'
      );
    }
    if (i === 2) {
      return (
        h +
        '<h2 class="pl-d pl-fl-h" id="pl-fl-q" tabindex="-1">How will you stay?</h2><p class="pl-fl-x">This sets up everything after it.</p><div class="pl-asks pl-asks1">' +
        ch(
          'sleep:tent',
          'Tent in the woods',
          'Lush, Wild or Quiet Camp.',
          picked2(e, 'tent'),
          false,
          stayPrice('tent')
        ) +
        ch(
          'sleep:car',
          'Car camping',
          'Sleep by your car at Willow or South Camp.',
          picked2(e, 'car'),
          false,
          stayPrice('car')
        ) +
        ch(
          'sleep:rv',
          'Van or RV',
          'Willow or South Camp, power as an add-on.',
          picked2(e, 'rv'),
          false,
          stayPrice('rv')
        ) +
        ch(
          'sleep:none',
          'Off site',
          'Home or a hotel nearby. Come in each day.',
          picked2(e, 'none'),
          false,
          stayPrice('none')
        ) +
        '</div>' +
        (fpick2 || f.stay
          ? howBox(
              {
                tent: 'How tent camping works',
                car: 'How car camping works',
                rv: 'How van and RV camping works',
                none: 'How staying off site works',
              }[e.sleep],
              PAGES.sleep.steps({ tent: 'woods', car: 'vehicle', rv: 'vehicle', none: 'hotel' }[e.sleep], e.camp, e.go),
              'next2'
            )
          : '')
      );
    }
    var camp = e.camp;
    return (
      h +
      '<h2 class="pl-d pl-fl-h" id="pl-fl-q" tabindex="-1">How will you get here?</h2><p class="pl-fl-x">' +
      (camp ? 'Every way in has a way for your gear.' : 'Come and go each day.') +
      '</p><div class="pl-asks pl-asks1">' +
      ch(
        'go:drive',
        'Drive and park',
        camp
          ? 'Any vehicle, oversize too. Weekend parking lets you come and go each night. Free shuttle in; drop your gear and we take it into the woods.'
          : 'Park at the Welcome Lot and ride the free shuttle to the Farmhouse entrance.',
        picked3(e, 'drive'),
        false,
        goPrice('drive', e, pt)
      ) +
      ch(
        'go:drop',
        'Rideshare to the Farmhouse',
        camp
          ? 'The hub for buses, rideshare and the gear shuttle. Drop your camp gear right there.'
          : 'The hub for buses and rideshare, about 25 minutes from Portland.',
        picked3(e, 'drop'),
        false,
        goPrice('drop', e, pt)
      ) +
      ch(
        'go:bike',
        'Bike in',
        camp
          ? 'Group rides from a couple of spots in Portland haul your gear. Park your bike at the front.'
          : 'A free Bicycle Pass. Park your bike at the front.',
        picked3(e, 'bike'),
        false,
        goPrice('bike', e, pt)
      ) +
      ch(
        'go:shuttle',
        'MAX and the shuttle',
        camp
          ? 'From Lents Town Center. Your gear rides the bus with you.'
          : 'From Lents Town Center, with a Shuttle Pass.',
        picked3(e, 'shuttle'),
        false,
        goPrice('shuttle', e, pt)
      ) +
      '</div>' +
      (fpick3 || f.go
        ? howBox(
            {
              drive: 'How driving works',
              drop: 'How rideshare works',
              bike: 'How biking in works',
              shuttle: 'How MAX and the shuttle work',
            }[e.go],
            inOut(e),
            'next3'
          )
        : '')
    );
  }
  function inOut(e) {
    var c = e.camp && !e.veh,
      L = [];
    if (e.veh) {
      L.push([
        'Drive to your camp',
        'Your Vehicle Camping Pass sends you to the right gate. Park once: you stay until Monday.',
      ]);
      L.push(['Set up', 'No generators. Power is an add-on for vans and RVs.']);
    } else if (e.go === 'drive') {
      L.push([
        'Park at the Welcome Lot',
        '19208 SE Foster Rd, Damascus. Don’t type “Pickathon” into your GPS. ' +
          (c ? 'A weekend parking pass.' : 'A parking pass for each day.'),
      ]);
      if (c)
        L.push([
          'Drop your gear at the gear shuttle',
          'At the Camphost Station in the lot, Wednesday to Saturday. We take it into the woods; meet it at the nearest of the four Gear Drops along the logging road.',
        ]);
      L.push(['Ride the free shuttle in', 'Or walk the trail, about a mile. The shuttle runs until about 2 am.']);
    } else if (e.go === 'drop') {
      L.push([
        'Rideshare to the Farmhouse',
        '16581 SE Hagen Rd, at the north end of the South Lot: the hub for buses, rideshare and the gear shuttle. Tell your driver to follow the “Pickathon Drop-Off” signs; never get out on Hagen Rd.',
      ]);
      if (c)
        L.push([
          'Drop your gear at the gear shuttle',
          'Bring your camp gear with you. We take it into the woods; meet it at the nearest of the four Gear Drops along the logging road.',
        ]);
    } else if (e.go === 'bike') {
      L.push(
        c
          ? [
              'Join a group ride',
              'Rides leave from a couple of spots in Portland, and we haul your gear. Times post with the 2027 schedule.',
            ]
          : ['Ride the Springwater Corridor', 'About 11 miles from Reed College, mostly flat paths.']
      );
      L.push(['Park your bike at the front', 'A free Bicycle Pass holds your spot in a secure, monitored corral.']);
    } else {
      L.push([
        'Ride MAX to Lents Town Center',
        'The shuttle stop is in front of The ZED / Zoiglhaus, 5716 SE 92nd Ave, not on the platform.',
      ]);
      L.push([
        'Ride the Pickathon Shuttle in',
        'It drops you at the Farmhouse entrance. A Shuttle Pass for each rider over 12.' +
          (c ? ' Your gear rides the bus with you; drop it at the gear shuttle there.' : ''),
      ]);
    }
    if (c)
      L.push([
        'Going home',
        'Drop your gear on Sunday. It meets you at the Farmhouse or the Welcome Lot, depending on how you leave. Off the farm by noon Monday.',
      ]);
    else if (!e.veh && e.go === 'drive')
      L.push([
        'Going home',
        'The free shuttle runs back to the lot until about 2 am, so you can stay for the late sets.',
      ]);
    return L;
  }
  function planHTML() {
    var e = effective(),
      pt = party(),
      on = orderNow(),
      o = on.real ? on.o : cleanO(on.raw),
      t = totals(o);
    var who =
      pt.adult +
      (pt.adult === 1 ? ' adult' : ' adults') +
      (pt.teen ? ', ' + pt.teen + (pt.teen === 1 ? ' teen' : ' teens') : '') +
      (pt.kid ? ', ' + pt.kid + (pt.kid === 1 ? ' kid' : ' kids') : '');
    var days = unsure() ? 'Not sure yet' : e.len === 'd1' ? DAY_T[oneDay()] || 'One day' : LEN_T[e.len];
    var stay = { tent: 'Tent in the woods', car: 'Car camping', rv: 'Van or RV', none: 'Off site' }[e.sleep];
    var go = e.veh
      ? 'Drive in'
      : {
          drive: 'Drive and park',
          drop: 'Rideshare to the Farmhouse',
          bike: 'Bike in',
          shuttle: 'MAX and the shuttle',
        }[e.go];
    var row = function (k, v, i) {
      return (
        '<li><span class="pl-sum-k">' +
        k +
        '</span><b>' +
        esc(v) +
        '</b>' +
        (on.real
          ? ''
          : '<button type="button" class="pl-tlink" data-fl="to:' +
            i +
            '" aria-label="Change ' +
            k.toLowerCase() +
            '">Change</button>') +
        '</li>'
      );
    };
    var steps = inOut(e),
      w = when();
    var like = [
      [
        'Bring very little',
        'Food and drink cost about what eating in town does, from restaurants you love, some that only serve at Pickathon. Most people eat out more than they planned. Water is free.',
      ],
    ];
    like.push([
      'Your cup, your dish',
      'Bring a past Pickathon cup or dish and use it all weekend, or buy a dish token once and take the dish home.',
    ]);
    if (e.camp && !e.veh)
      like.push([
        'Camping',
        'The camping guide helps you pick a spot and get organized. Quiet Camp is small, so expect a festival around you.',
        'step:sleep',
      ]);
    if (pt.kid || pt.teen)
      like.push(['Kids', '12 and under are free. Coyote is the kids’ neighborhood.', 'step:farm:kids']);
    like.push(['What to pack', 'A short list, set for your plan.', 'step:pack']);
    return (
      '<div class="pl-fl-top"><span class="pl-fl-n">' +
      (on.real ? 'From your tickets' : sharedVisit ? 'A friend sent you this plan' : '') +
      '</span>' +
      (on.real ? '' : '<button type="button" class="pl-tlink" data-fl="restart">Start over</button>') +
      '</div>' +
      '<h2 class="pl-d pl-fl-h" id="pl-fl-q" tabindex="-1">Your plan</h2>' +
      '<ul class="pl-sum">' +
      row('Coming', who, 0) +
      row('Days', days, 1) +
      (e.camp ? row('Staying', stay, 2) : '') +
      row('Getting here', go, e.veh ? 2 : 3) +
      '</ul>' +
      (unsure()
        ? '<section class="pl-cost" aria-label="What it costs"><p class="pl-kick">What it costs today</p><p class="pl-d pl-cost-n">' +
          money(t.total) +
          '</p><p class="pl-cost-x">With 4-day passes. With 3-day passes, adults pay ' +
          money(WF(P('p3'))) +
          ' each instead. Teens stay half the 4-Day; kids are free. Pick your days on Tickets.</p></section>'
        : '') +
      (t.total && !unsure()
        ? '<section class="pl-cost" aria-label="What it costs"><p class="pl-kick">' +
          (on.real ? 'Your order' : 'What it costs today') +
          '</p><p class="pl-d pl-cost-n">' +
          money(t.total) +
          '</p><p class="pl-cost-x">Today’s prices with the 5% fee, by the same rule as Tickets' +
          (pt.kid ? '. Kids are free' : '') +
          '.</p></section>'
        : '') +
      '<div class="pl-buy">' +
      (w === 'has'
        ? btn('Your tickets', 'route:mine')
        : btn(on.real ? 'Finish on Tickets' : 'Get these passes', 'route:tickets')) +
      '</div>' +
      (on.real
        ? ''
        : '<section class="pl-adds" aria-labelledby="pl-adds-h"><h3 class="pl-kick" id="pl-adds-h">Add-ons: buy before you come</h3>' +
          (e.len === 'p4' && P('early')
            ? '<button type="button" class="pl-add' +
              (o.wed ? ' on' : '') +
              '" data-fl="wed" aria-pressed="' +
              !!o.wed +
              '"><span class="pl-add-t">' +
              (o.wed ? '✓ ' : '+ ') +
              'Wednesday early arrival</span><span class="pl-add-x">' +
              money(WF(P('early'))) +
              ' each. Gates open Wed, Aug 4: first pick of camp sites.</span></button>'
            : '') +
          '<p class="pl-add-n"><b>Most Curation dinners sell out well ahead of time.</b> Chef and artist dinners, each with its own ticket: add them on Tickets with your passes.</p></section>') +
      '<h3 class="pl-kick pl-fl-sub">Getting in and out</h3><ol class="pl-num-steps">' +
      steps
        .map(function (s2, i) {
          return (
            '<li><span class="pl-ring pl-d">' +
            (i + 1) +
            '</span><div><p class="pl-st-t">' +
            esc(s2[0]) +
            '</p><p class="pl-st-x">' +
            esc(s2[1]) +
            '</p></div></li>'
          );
        })
        .join('') +
      '</ol>' +
      '<p class="pl-tixln">' +
      lnk('Gate hours and every detail →', 'step:arrive') +
      '</p>' +
      '<h3 class="pl-kick pl-fl-sub">What it’s like</h3><ul class="pl-like">' +
      like
        .map(function (l) {
          return (
            '<li>' +
            (l[2] ? '<button type="button" class="pl-like-b" data-go="' + l[2] + '">' : '<div class="pl-like-b">') +
            '<span class="pl-like-t">' +
            esc(l[0]) +
            (l[2] ? ' →' : '') +
            '</span><span class="pl-like-x">' +
            esc(l[1]) +
            '</span>' +
            (l[2] ? '</button>' : '</div>') +
            '</li>'
          );
        })
        .join('') +
      '</ul>' +
      '<div class="pl-plan-b"><button type="button" class="pk-cta sec pl-btn" id="pl-share">Send this plan to your group</button></div><p class="pl-next-p" id="pl-shared" role="status" hidden></p>'
    );
  }
  function flowHTML() {
    if (fstep < 0) fstep = planReady() ? 4 : firstOpen();
    return (
      '<section class="pl-flow" id="pl-flow" aria-labelledby="pl-fl-q">' +
      (fstep >= 4 ? planHTML() : flowQ(fstep)) +
      '</section>'
    );
  }
  function flowAct(a) {
    var on = orderNow(),
      e,
      sp = a.split(':'),
      k = sp[0],
      v = sp[1];
    if (k === 'to') {
      fstep = +v;
    } else if (k === 'restart') {
      var p0 = lsGet(LSP) || {};
      p0.flow = {};
      lsSet(LSP, p0);
      sharedVisit = false;
      fstep = 0;
    } else if (k === 'cnt') {
      var pt = party();
      pt[v] = Math.max(v === 'adult' ? 1 : 0, Math.min(9, pt[v] + +sp[2]));
      var p1 = lsGet(LSP) || {};
      p1.party = pt;
      lsSet(LSP, p1);
      saveFlow('', {});
    } else if (k === 'who') {
      saveFlow('who');
      fstep = 1;
    } else if (k === 'wed') {
      var ow = orderNow();
      if (!ow.real) {
        var rw = cleanO(ow.raw);
        rw.wed = !rw.wed;
        rw.planOnly = true;
        lsSet(LS, rw);
        try {
          window.dispatchEvent(new StorageEvent('storage', { key: LS }));
        } catch (x) {}
      }
    } else if (k === 'len' && v === 'unsure') {
      want.len = 'p4';
      want.askDay = false;
      saveFlow('', { unsure: 1, days: [] });
    } else if (k === 'dd') {
      var cur = selDays().slice(),
        ix = cur.indexOf(v);
      if (ix >= 0) cur.splice(ix, 1);
      else cur.push(v);
      var pk = passOfDays(cur);
      if (pk) want.len = pk.k;
      saveFlow('', { days: cur, unsure: 0, day: pk && pk.day ? pk.day : (lsGet(LSP) || {}).day });
      var ow = orderNow();
      if (!ow.real) {
        var ro = cleanO(ow.raw);
        ro.wed = !!(pk && pk.wed);
        if (pk && pk.k === 'd1') ro.day = pk.day;
        ro.planOnly = true;
        lsSet(LS, ro);
        try {
          window.dispatchEvent(new StorageEvent('storage', { key: LS }));
        } catch (x) {}
      }
    } else if (k === 'days') {
      saveFlow('days');
      e = effective();
      fstep = e.camp ? 2 : 3;
    } else if (k === 'patron') {
      var op = orderNow();
      if (!op.real) {
        var rp = cleanO(op.raw);
        rp.patron = !rp.patron;
        rp.planOnly = true;
        lsSet(LS, rp);
        try {
          window.dispatchEvent(new StorageEvent('storage', { key: LS }));
        } catch (x) {}
      }
    } else if (k === 'len') {
      var pu = lsGet(LSP) || {};
      delete pu.unsure;
      lsSet(LSP, pu);
      want.len = v;
      want.askDay = v === 'd1';
      if (v === 'd1') {
        saveFlow('', {});
      } else {
        saveFlow('days');
        e = effective();
        fstep = e.camp ? 2 : 3;
      }
    } else if (k === 'day') {
      want.askDay = false;
      saveFlow('days', { day: v });
      fstep = 3;
    } else if (k === 'sleep') {
      want.sleep = v;
      fpick2 = true;
      saveFlow('');
    } else if (k === 'next2') {
      saveFlow('stay');
      e = effective();
      fstep = e.veh ? 4 : 3;
      if (e.veh) saveFlow('go');
    } else if (k === 'go') {
      want.go = v;
      fpick3 = true;
      saveFlow('');
    } else if (k === 'next3') {
      saveFlow('go');
      fstep = 4;
    }
    update();
    if (k === 'sleep' || k === 'go') {
      try {
        var hb = root.querySelector('.pl-how');
        if (hb) {
          var hr = hb.getBoundingClientRect();
          if (hr.top > window.innerHeight * 0.8)
            window.scrollBy({ top: hr.top - window.innerHeight * 0.45, behavior: 'smooth' });
        }
      } catch (x) {}
    }
    try {
      var q = root.querySelector('#pl-fl-q');
      if (
        q &&
        k !== 'cnt' &&
        k !== 'sleep' &&
        k !== 'go' &&
        k !== 'wed' &&
        k !== 'patron' &&
        k !== 'dd' &&
        k !== 'len'
      ) {
        q.focus({ preventScroll: true });
        var r = root.querySelector('#pl-flow').getBoundingClientRect();
        if (r.top < 0 || r.top > window.innerHeight * 0.6) window.scrollBy(0, r.top - 80);
      }
    } catch (x) {}
  }

  /* ---------- Dec 5 23:19 (Zale): Plan your trip is a JOURNEY GUIDE. Five chapters, each a photo and the questions people ask;
     a tap opens the answer in place, fitted to the saved weekend. Choosing and pricing live in the shared ticket steps. ---------- */
  var gOpen = {}; // chapter id -> index of the one open question
  /* Panel round 1 (Dec 6): the order record (pk27order, shared with Tickets) is the ONE source for the weekend; cost comes from Tickets' own engine */
  function ord() {
    var r = lsGet(LS);
    return r && ['p4', 'p3', 'd2', 'd1', 'pat'].indexOf(r.pass) >= 0 && (r.adult || 0) + (r.teen || 0) > 0 ? r : null;
  }
  function gctx() {
    var r = ord();
    if (!r) return { has: false };
    var camp = r.pass === 'p4' || r.pass === 'p3' || r.pass === 'pat',
      sl = camp ? r.sleep || 'tent' : 'none',
      veh = /^(wcar|scar|wvan|svan|wrv|srv)$/.test(sl);
    return {
      has: true,
      pass: r.pass,
      day: r.day,
      wed: !!r.wed || r.pass === 'pat',
      adult: r.adult || 0,
      teen: r.teen || 0,
      kid: r.kid || 0,
      camp: camp && sl !== 'none',
      veh: veh,
      sleep: sl,
      go: veh ? 'drive' : r.go && r.go !== 'later' ? r.go : '',
      bought: when() === 'has',
    };
  }
  function tkOrder() {
    try {
      return window.__pkTk2 && window.__pkTk2.order ? window.__pkTk2.order() : null;
    } catch (x) {
      return null;
    }
  }
  function tkTotal() {
    var t = tkOrder();
    if (t && t.totalNum) return t.totalNum;
    var r = ord();
    return r ? totals(cleanO(r)).total : 0;
  }
  function hasCuration() {
    var t = tkOrder();
    return !!(
      t &&
      t.items &&
      t.items.some(function (i) {
        return /curation/i.test(i.name || '');
      })
    );
  }
  function tix(step, focus) {
    var t7 = window.__pkTk7,
      on = t7 && t7.on;
    on =
      typeof on === 'function'
        ? (function () {
            try {
              return t7.on();
            } catch (x) {
              return false;
            }
          })()
        : !!on;
    return on ? 'hash:#/tickets/' + step + '?trip=1' + (focus ? '&focus=' + focus : '') : 'route:tickets';
  } // focus=curation opens the seatings (design_home re #32 b)   // trip-mode step pages once design_home's are live, else Tickets
  function wkLine(g) {
    var who =
      g.adult +
      (g.adult === 1 ? ' adult' : ' adults') +
      (g.teen ? ', ' + g.teen + (g.teen === 1 ? ' teen' : ' teens') : '') +
      (g.kid ? ', ' + g.kid + (g.kid === 1 ? ' kid' : ' kids') : '');
    var days =
      g.pass === 'd1'
        ? DAY_T[g.day] || 'One day'
        : g.pass === 'd2'
          ? 'Sat + Sun'
          : g.pass === 'p3'
            ? 'Fri to Sun'
            : g.wed
              ? 'Wed to Sun'
              : 'Thu to Sun';
    var stay = !g.camp
      ? g.pass === 'p4' || g.pass === 'p3' || g.pass === 'pat'
        ? 'Staying nearby'
        : 'Day trip'
      : /rv/.test(g.sleep)
        ? 'RV camping'
        : /van/.test(g.sleep)
          ? 'Van camping'
          : g.veh
            ? 'Car camping'
            : 'Tent in the woods';
    var go = g.veh
      ? ''
      : { drive: 'Driving', drop: 'Rideshare', bike: 'Biking', shuttle: 'MAX and the shuttle' }[g.go] || '';
    return [who, days, stay, go].filter(Boolean).join(' · ');
  }
  function feedLive() {
    try {
      var f = window.pkFeedItem && window.pkFeedItem('p3');
      return !!(f && f.price && typeof f.price.amount === 'number');
    } catch (x) {
      return false;
    }
  }
  function vehInfo(id) {
    try {
      return window.pkTkAddonInfo && window.pkTkAddonInfo(id);
    } catch (x) {
      return null;
    }
  }
  /* Dec 6 (design_studio-123 audit): a sold-out camp never shows a price; the live feed wins over the data.json fallback */
  function vehLine() {
    var w = vehInfo('willowcamp'),
      s = vehInfo('southcamp');
    if (w && !w.sold && w.label) return ', from <b>' + w.label + '</b> at Willow Camp';
    /* Zale's standing rule (copy_review dec6b): South Camp van and RV is never printed as sold out */
    if (w && w.sold)
      return (
        '. Willow Camp is <b>sold out</b>' + (s && !s.sold && s.label ? '; South Camp from <b>' + s.label + '</b>' : '')
      );
    var f = fee('wcar');
    return f ? ', from <b>' + f + '</b> at Willow Camp' : '';
  }
  function GL(t, r) {
    return '<button type="button" class="pl-glink" data-go="' + r + '">' + t + ' →</button>';
  }
  var YOU = '<span class="pl-you">For your plan</span> ';
  function GUIDE() {
    var g = gctx(),
      sv = g.has,
      you = sv ? YOU : '',
      tc = g.camp && !g.veh;
    var park = fee('wpark'),
      sh = fee('shuttle');
    return [
      {
        id: 'before',
        t: 'Before you go',
        img: 'i/pk-coyote-15.jpg',
        alt: 'Kids watching a band from the wooden fort at Coyote',
        more: ['Everything before you go', 'step:pack'],
        q: [
          [
            'When is it?',
            function () {
              return (
                (sv && g.wed ? YOU + 'You’re in on <b>Wednesday</b>: gates 5 to 10 pm. ' : '') +
                '<b>Aug 5 to 8, 2027.</b> Gates open 9 am to 11 pm, Thursday to Sunday.' +
                (sv && g.wed ? '' : ' Wednesday early arrival is an add-on, 5 to 10 pm.') +
                ''
              );
            },
          ],
          [
            'Can I bring my kids?',
            function () {
              return sv && (g.kid || g.teen)
                ? you +
                    (g.kid ? 'Your ' + (g.kid === 1 ? 'kid comes' : g.kid + ' kids come') + ' <b>free</b>. ' : '') +
                    (g.teen
                      ? (g.teen === 1 ? 'Your teen gets' : 'Your ' + g.teen + ' teens each get') +
                        ' a <b>Teen Pass at half the 4-Day price</b>. It’s good all four days and still costs less than a 3-Day. '
                      : '') +
                    'Coyote is the kids’ neighborhood.'
                : 'Yes. <b>Kids 12 and under are free</b>, and teens 13 to 17 get a Teen Pass at half the 4-Day price, good all four days. Coyote is the kids’ neighborhood. ' +
                    GL('Add your crew', tix('who'));
            },
          ],
          [
            'Just one day?',
            function () {
              return (
                'A day ticket is for any one day, or Saturday and Sunday together. Ages 13 and up, no camping. ' +
                GL('Price a day', tix('days'))
              );
            },
          ],
          [
            'What does it cost?',
            function () {
              var c = sv ? tkTotal() : 0;
              return sv && c
                ? you +
                    'Your plan comes to <b>' +
                    money(c) +
                    '</b> at today’s prices, fee included. ' +
                    GL(g.bought ? 'Your tickets' : 'See it or change it', g.bought ? 'route:mine' : tix('plan'))
                : 'A 3-Day Pass with camping is <b>' +
                    (fee('p3') || '') +
                    '</b>, a 4-Day <b>' +
                    (fee('p4') || '') +
                    '</b>, fee included. Kids are free. ' +
                    GL('Price my trip', tix('days'));
            },
          ],
          [
            'What should I pack?',
            function () {
              return (
                (sv && tc ? you : '') +
                (tc ? 'Your tent, packed light, in containers you can carry. ' : '') +
                'A water bottle, layers for hot days and cool nights, a low chair. Food and drink are on the farm all weekend. <b>No fires, pets, generators or outside alcohol.</b>'
              );
            },
          ],
        ],
      },
      {
        id: 'here',
        t: 'Getting here',
        img: 'i/pk-welcomelot-13.jpg',
        alt: 'Campers arriving with packs at the front gate',
        more: ['Every way in, step by step', 'step:arrive'],
        q: [
          [
            'I’m driving',
            function () {
              return g.veh
                ? YOU +
                    'Drive straight to your camp: <b>your car parks at camp</b> with your Vehicle Camping Pass. Park once and stay until Monday.'
                : (sv && g.go === 'drive' ? you : '') +
                    'Park at the <b>Welcome Lot</b>, 19208 SE Foster Rd (don’t type “Pickathon” into your GPS). ' +
                    (park
                      ? 'A parking pass is <b>' +
                        park +
                        ' a car</b>' +
                        (tc ? ' for the weekend: come and go each night' : '') +
                        '. '
                      : '') +
                    'A free shuttle runs to the Farmhouse entrance until about 2 am, or walk the trail, about a mile.' +
                    (tc ? ' Drop your gear at the gear shuttle and we take it into the woods.' : '');
            },
          ],
          [
            'No car?',
            function () {
              return (
                (sv && (g.go === 'shuttle' || g.go === 'drop') ? you : '') +
                'From the airport, a train or a hotel, ride <b>MAX to Lents Town Center</b>, then the Pickathon Shuttle to the Farmhouse entrance' +
                (sh ? ', ' + sh + ' a rider over 12' : '') +
                ', your gear on the bus with you. Or take a rideshare to the Farmhouse.'
              );
            },
          ],
          [
            'Can I bike?',
            function () {
              return (
                (sv && g.go === 'bike' ? you : '') +
                'Yes. <b>Group rides</b> leave from Portland, and your gear rides the gear shuttle. A free Bicycle Pass holds your spot in the corral out front.'
              );
            },
          ],
          [
            'What happens to my gear?',
            function () {
              return g.veh
                ? YOU + 'It stays with you, at your car.'
                : 'The gear shuttle picks it up at the Welcome Lot or the Farmhouse entrance and drops it at the nearest of <b>four Gear Drops</b> along the logging road.';
            },
          ],
          [
            'Need accessible parking?',
            function () {
              return 'ADA parking and drop-off are set up ahead: write <a href="mailto:info@pickathon.com">info@pickathon.com</a> two weeks out and show your placard.';
            },
          ],
        ],
      },
      {
        id: 'camp',
        t: 'Your camp',
        img: 'i/pk-lushcamp-05.jpg',
        alt: 'Tents among ferns and tall trees in Lush Camp',
        more: ['Every way to stay', 'step:sleep'],
        q: [
          [
            'Where do I sleep?',
            function () {
              return sv
                ? YOU +
                    (!g.camp
                      ? 'You’re staying off the farm. ' + GL('Hotels and rentals nearby', 'step:sleep:hotel')
                      : g.veh
                        ? 'By your vehicle at camp, with your Vehicle Camping Pass. Park once and stay until Monday.'
                        : '<b>A tent in the woods</b>, included with your pass. Lush Camp is shaded and full of ferns; Wild Camp has towering Douglas firs up on the ridge. Camp hosts help you pick a site.')
                : '<b>Tent camping in the woods is included</b> with a 3- or 4-Day Pass. Car, van and RV spots are at Willow and South Camp with a Vehicle Camping Pass' +
                    vehLine() +
                    '. ' +
                    GL('Choose where you’ll sleep', tix('travel'));
            },
          ],
          [
            'How do I get a good spot?',
            function () {
              return sv && g.wed
                ? YOU + 'You’re in on <b>Wednesday</b>, so you get first pick of camp.'
                : 'Come Thursday, or add <b>Wednesday early arrival</b> to a 4-Day Pass' +
                    (fee('early') ? ' (' + fee('early') + ' a person)' : '') +
                    ' and get first pick of camp.' +
                    (sv && g.pass === 'p4' ? ' ' + GL('Add Wednesday', tix('extras')) : '');
            },
          ],
          [
            'Is there a quiet place?',
            function () {
              return 'Quiet Camp is a small corner of Lush Camp for families. It’s small, so expect a festival around you.';
            },
          ],
          [
            'Not camping?',
            function () {
              return (
                'Stay at home or nearby and come in each day. ' + GL('Hotels and rentals nearby', 'step:sleep:hotel')
              );
            },
          ],
        ],
      },
      {
        id: 'farm',
        t: 'Life on the farm',
        img: 'i/pk-market-05.jpg',
        alt: 'Food stalls and people in the sun at the Market',
        more: ['Food, water, kids and access', 'step:farm'],
        q: [
          [
            'What’s there to eat?',
            function () {
              return 'Food and drink on the farm all weekend, from restaurants and kitchens, some of which cook only for Pickathon. <b>Water is free.</b>';
            },
          ],
          [
            'Cups and dishes?',
            function () {
              return 'Bring a past Pickathon cup or dish and use it all weekend, or buy a <b>dish token</b> once and take the dish home.';
            },
          ],
          [
            'What is Curation?',
            function () {
              return (
                (hasCuration() ? YOU + 'You have a seat booked. ' : '') +
                'Chef-led meals on the farm. Each one has its own ticket. ' +
                (hasCuration() ? '' : GL('Add a seat', tix('extras', 'curation')))
              );
            },
          ],
          [
            'Where do I start?',
            function () {
              return (
                'Open the farm map and pick a stage to settle on. Most acts play more than once, often on different stages, so a clash rarely means missing someone. ' +
                GL('Open the farm map', 'route:hoods')
              );
            },
          ],
        ],
      },
      {
        id: 'home',
        t: 'Going home',
        img: 'i/pk-welcomelot-10.jpg',
        alt: 'People boarding the yellow shuttle bus at the Welcome Lot',
        more: ['Going home, step by step', 'step:home'],
        q: [
          [
            'When do I have to leave?',
            function () {
              return 'Everyone is <b>off the farm by noon Monday</b>. You can leave any time, but you can’t drive back in after the gates close.';
            },
          ],
          [
            'What about my gear?',
            function () {
              return g.veh
                ? YOU + 'Pack up at your car and drive out by noon Monday.'
                : (sv && tc ? you : '') +
                    'Drop it at the gear shuttle: trucks run Sunday 8 am to 7 pm and Monday 8 am to noon. It meets you at the ' +
                    (sv && tc && g.go === 'drive'
                      ? '<b>Welcome Lot</b>, where your car is.'
                      : sv && tc && g.go
                        ? '<b>Farmhouse entrance</b>, where you’ll head out.'
                        : 'Welcome Lot or the Farmhouse, depending on how you leave.');
            },
          ],
          [
            'Can I stay for the late sets?',
            function () {
              return 'Yes. The free shuttle runs back to the lot until about 2 am.';
            },
          ],
        ],
      },
    ];
  }
  function guideHTML() {
    var g = gctx(),
      G = GUIDE(),
      c = g.has ? tkTotal() : 0;
    var wk =
      '<section class="pl-wk" aria-labelledby="pl-wk-k"><p class="pl-kick" id="pl-wk-k">' +
      (g.bought ? 'Your tickets' : 'Your plan') +
      '</p>' +
      (g.has
        ? '<p class="pl-wk-v">' +
          esc(wkLine(g)) +
          '</p>' +
          (c
            ? '<p class="pl-wk-c">' +
              (g.bought ? 'Your order' : 'About') +
              ' <b>' +
              money(c) +
              '</b>' +
              (g.bought ? '' : feedLive() ? ' at today’s prices' : '. Prices may have changed.') +
              '</p>'
            : '') +
          '<div class="pl-buy">' +
          (g.bought
            ? btn('Your tickets', 'route:mine')
            : '<button type="button" class="pk-cta pri pl-btn" data-go="' +
              tix('plan') +
              '">See it or change it</button>') +
          '</div>'
        : (when() === 'sale' ? '<p class="pl-wk-s">Tickets are running out.</p>' : '') +
          '<p class="pl-wk-v">Tell us who’s coming. We’ll price your weekend and fit every answer below to it.</p><div class="pl-buy"><button type="button" class="pk-cta pri pl-btn" data-go="' +
          tix('days') +
          '">Price my trip</button></div>') +
      '</section>';
    var rail =
      '<nav class="pl-rail" aria-label="Chapters">' +
      G.map(function (x, i) {
        return (
          '<button type="button" class="pl-rail-b" data-ch="' + x.id + '">' + (i + 1) + ' · ' + esc(x.t) + '</button>'
        );
      }).join('') +
      '</nav>';
    var ch = G.map(function (x, i) {
      var o = gOpen[x.id];
      if (o != null && !x.q[o]) o = null;
      return (
        '<section class="pl-ch" id="pl-ch-' +
        x.id +
        '" aria-labelledby="pl-ch-h-' +
        x.id +
        '"><div class="pl-ch-ph"><img src="' +
        x.img +
        '" alt="' +
        esc(x.alt) +
        '" loading="lazy" decoding="async"><div class="pl-ch-t"><span>Chapter ' +
        (i + 1) +
        '</span><h2 class="pl-d" id="pl-ch-h-' +
        x.id +
        '" tabindex="-1">' +
        esc(x.t) +
        '</h2></div></div>' +
        '<div class="pl-qs">' +
        x.q
          .map(function (q, k) {
            return (
              '<button type="button" class="pl-q-b" data-q="' +
              x.id +
              ':' +
              k +
              '" aria-expanded="' +
              (o === k) +
              '" aria-controls="pl-a-' +
              x.id +
              '">' +
              esc(q[0]) +
              '</button>'
            );
          })
          .join('') +
        '</div>' +
        '<div class="pl-a" id="pl-a-' +
        x.id +
        '" aria-live="polite"' +
        (o == null ? ' hidden' : '') +
        '>' +
        (o == null ? '' : x.q[o][1]()) +
        '</div>' +
        '<p class="pl-ch-more">' +
        GL(esc(x.more[0]), x.more[1]) +
        '</p></section>'
      );
    }).join('');
    var end =
      '<section class="pl-end"><p class="pl-d pl-end-h">Your weekend on the farm starts here.</p><div class="pl-buy">' +
      (g.bought
        ? btn('Your tickets', 'route:mine')
        : '<button type="button" class="pk-cta pri pl-btn" data-go="' +
          tix(g.has ? 'plan' : 'days') +
          '">' +
          (g.has ? 'See your plan in Tickets' : 'Price my trip') +
          '</button>') +
      '</div></section>';
    return (
      wk +
      rail +
      ch +
      end +
      '<p class="pl-ask">Still wondering? Write to <a href="mailto:info@pickathon.com">info@pickathon.com</a></p>'
    );
  }
  var gIO = null;
  function guideWire() {
    // the chapter row marks the chapter in view and keeps it in sight
    try {
      if (gIO) gIO.disconnect();
      if (!('IntersectionObserver' in window)) return;
      gIO = new IntersectionObserver(
        function (es) {
          es.forEach(function (en) {
            if (!en.isIntersecting) return;
            var id = en.target.id.replace('pl-ch-', '');
            root.querySelectorAll('.pl-rail-b').forEach(function (b) {
              var on = b.getAttribute('data-ch') === id;
              if (on) {
                b.setAttribute('aria-current', 'true');
                var rl = b.parentNode;
                rl.scrollTo({ left: b.offsetLeft - 16, behavior: 'smooth' });
              } else b.removeAttribute('aria-current');
            });
          });
        },
        { rootMargin: '-40% 0px -55% 0px' }
      );
      root.querySelectorAll('.pl-ch').forEach(function (c) {
        gIO.observe(c);
      });
    } catch (x) {}
  }
  function hubHTML() {
    // Dec 5 (Zale): the photo, Your weekend, then the five-chapter journey guide
    return (
      '<div class="pl-in pl-guide">' +
      '<div class="pl-hero"><img src="i/pk-woods-01.jpg" alt="Kids on their parents’ shoulders in the crowd at the Woods stage, under tall trees" width="1400" height="933" decoding="async">' +
      '<div class="pl-hero-t"><h1 class="pl-d pl-h1">Plan your trip</h1><p class="pl-hero-x">Aug 5 to 8, 2027 · Happy Valley, Oregon</p></div></div>' +
      '<p class="pl-why">Discoveries before they’re big, legends up close, and neighborhoods built by architects in the woods.</p>' +
      guideHTML() +
      '</div>'
    );
  }

  /* ---------- step pages: chip back, marker, title, the fact people get wrong, one case at a time, shared facts, photos, next ---------- */
  var MAPS = 'https://www.google.com/maps/search/?api=1&query=19208+SE+Foster+Rd%2C+Damascus%2C+OR+97089';
  function S(t, x) {
    return [t, x];
  }
  var PAGES = {
    arrive: {
      n: 3,
      t: 'Getting here and home',
      line: 'How you get to the farm, through the gate, and home again.',
      fact: {
        k: 'Where to park',
        t: '19208 SE Foster Rd',
        s: 'The Welcome Lot, Damascus, OR 97089',
        x: 'Don’t type “Pickathon” into your GPS. It sends you to the wrong gate.',
        b:
          '<a class="pk-cta sec pl-btn" href="' +
          MAPS +
          '" target="_blank" rel="noopener">Open in maps<span class="pl-vh"> (opens in a new tab)</span></a>',
      },
      q: 'How are you getting to the farm?',
      cases: [
        ['drive', 'Driving'],
        ['bike', 'Ride your bike'],
        ['shuttle', 'Public transit'],
        ['drop', 'Take a ride'],
      ],
      extra: [['fly', 'Flying in?']],
      steps: function (c, camp, go) {
        if (c === 'drive')
          return [
            S('Drive to the Welcome Lot', 'Use the address above. Carpool if you can; space is limited.'),
            S(
              'Show your parking pass',
              'Every car needs one: day, weekend or oversize. Leave and come back as often as you like.'
            ),
            camp
              ? S(
                  'Load your gear on the trucks',
                  'At the Camphost Station in the lot, Wednesday to Saturday. Meet your bags at the nearest of the four Gear Drops along the logging road.'
                )
              : S(
                  'Walk or ride in',
                  'A one-mile trail in, or the free parking shuttle to the Farmhouse entrance, running until about 2 am.'
                ),
            camp
              ? S('Walk the trail in', 'About a mile in, or ride the free parking shuttle to the Farmhouse entrance.')
              : null,
          ].filter(Boolean);
        if (c === 'shuttle')
          return [
            S(
              'Ride MAX to Lents Town Center',
              'The Green Line. From Union Station, ride toward Clackamas Town Center.'
            ),
            S(
              'Walk to the shuttle sign',
              'Turn right on SE Foster Rd, then right on SE 92nd Ave. The stop is in front of The ZED / Zoiglhaus (5716 SE 92nd Ave), not on the platform. Don’t park there: cars get towed.'
            ),
            S(
              'Show your Shuttle Pass',
              'One for each rider over 12. The shuttle drops you at the Farmhouse entrance. There is no parking at the stop.'
            ),
            camp
              ? S(
                  'Camping? Bring your gear on the shuttle bus',
                  'Your gear rides with you. Most of what you need is on the farm; see What to bring for the short list.'
                )
              : null,
          ].filter(Boolean);
        if (c === 'bike')
          return [
            S(
              'Add a free Bicycle Pass',
              'It saves room for one bike inside the grounds all weekend. It also works for the mile from the Welcome Lot to the gate.'
            ),
            S(
              'Ride the Springwater Corridor',
              'About 11 miles from Reed College, mostly flat paths with some busier two-lane roads. Guided group rides with a gear truck post with the 2027 schedule. Questions: bike.pickathon@gmail.com.'
            ),
            S('Lock up at the bike corral', 'A secure, monitored corral on site.'),
            camp
              ? S(
                  'Camping? Drop your gear in the South Lot',
                  'Bikes have their own gear drop and pile in the South Lot, apart from the Welcome Lot trucks.'
                )
              : null,
          ].filter(Boolean);
        if (c === 'drop' && camp)
          return [
            S(
              'Rideshare to the Farmhouse',
              'South Lot, 16581 SE Hagen Rd, at the Farmhouse entrance. Tell your driver to follow the “Pickathon Drop-Off” signs.'
            ),
            S(
              'Drop your camp gear at the gear shuttle',
              'Bring it with you. We take it into the woods; meet it at the nearest of the four Gear Drops along the logging road.'
            ),
            S('Never get out on Hagen Rd', 'The main road isn’t safe for drop-offs.'),
          ];
        if (c === 'drop')
          return [
            S(
              'Rideshare to the Farmhouse',
              'To the Farmhouse entrance. Tell your driver to follow the “Pickathon Drop-Off” signs.'
            ),
            S('Never get out on Hagen Rd', 'The main road isn’t safe for drop-offs.'),
          ];
        return [
          S('Land at PDX', 'The farm is about 20 minutes from the airport.'),
          S(
            'Rideshare to the South Lot',
            'About 25 minutes to 16581 SE Hagen Rd. Pick Take a ride on the last page for the rest.'
          ),
          S(
            'Or ride MAX and the shuttle',
            'Red Line to Gateway Transit Center, then the Green Line to Lents Town Center. Pick Public transit for the rest.'
          ),
        ];
      },
      buy: { drive: 'Get a parking pass', shuttle: 'Get shuttle passes', bike: 'Add a Bicycle Pass' },
      shared: [
        'Gate hours',
        'Same days and hours as 2026.',
        [
          ['Wed', 'Early Arrival add-on: gates 5 pm to 10 pm'],
          ['Thu–Sun', 'Gates 9 am to 11 pm. You can leave any time, but you can’t drive in after the gates close.'],
          ['Mon', 'Everyone off the farm by noon'],
          [
            'Gear trucks out',
            'Sun 8 am to 7 pm, Mon 8 am to noon. Drop gear 30 minutes before the end, in the pile marked TO WELCOME LOT. Bikes and ADA guests have their own pile.',
          ],
          ['Shuttle', 'Thu–Sun 8 am to 2 am, Mon 8 am to 1 pm, about every 45 to 60 minutes'],
          [
            'ADA',
            'ADA parking and drop-off are set up ahead: write info@pickathon.com two weeks out and show your placard.',
          ],
        ],
      ],
      next: 'sleep',
    },
    sleep: {
      n: 4,
      t: 'Where you’ll sleep',
      line: 'Tents in the woods, a spot for your vehicle, or a bed nearby.',
      fact: {
        k: 'The one people get wrong',
        t: 'Your car stays in the lot',
        s: 'Tent camping is included with every 3-Day and 4-Day Pass',
        x: 'You can’t drive into the woods. Gear rides the trucks; sleeping in a vehicle needs a vehicle camping spot.',
        b: '',
      },
      factDay: {
        k: 'Day tickets',
        t: 'No camping on day tickets',
        s: 'Sleep at home or at a hotel nearby',
        x: 'Want to camp? A 3-Day or 4-Day Pass includes a tent site in the woods.',
        b: '',
      },
      q: 'How are you camping?',
      cases: [
        ['woods', 'Tent in the woods'],
        ['quiet', 'Quiet Camp'],
        ['vehicle', 'In a vehicle'],
        ['hotel', 'Hotel or rental nearby'],
        ['looking', 'Not sure yet'],
      ],
      steps: function (c, camp, go) {
        if (c === 'looking')
          return [
            S(
              'Tent in the woods',
              'Included with any 3-Day or 4-Day Pass. Lush Camp or Wild Camp, and Quiet Camp inside Lush.'
            ),
            S(
              'In a vehicle',
              'Car, camper van or RV spots at Willow Camp or South Camp. Needs a Vehicle Camping Pass.'
            ),
            S('Hotel or rental nearby', 'Sleep at home or nearby. Day tickets have no camping.'),
          ];
        if (c === 'woods')
          return [
            S(
              'Pick Lush or Wild Camp',
              'Lush Camp, east of the logging road: shaded and full of ferns. Wild Camp, west of it: towering Douglas firs up on the ridge, more secluded.'
            ),
            S('Come early for the best sites', 'Arrive Thursday, or add Wednesday Early Arrival to a 4-Day Pass.'),
            go === 'bike'
              ? S(
                  'Drop your gear in the South Lot',
                  'Bikes have their own gear drop and pile, apart from the Welcome Lot trucks. Camp hosts can help you pick a site.'
                )
              : go === 'shuttle'
                ? S(
                    'Bring your gear on the shuttle bus',
                    'It rides with you from the Lents Town Center stop. Camp hosts can help you pick a site.'
                  )
                : S(
                    'Let the gear shuttle carry your gear',
                    (go === 'drop' ? 'Drop it at the gear shuttle at the Farmhouse entrance. ' : '') +
                      'Label it and tie it down, then meet it at the nearest of the four Gear Drops along the logging road. Camp hosts can help you pick a site. Pack in containers you can carry from there.'
                  ),
          ];
        if (c === 'quiet')
          return [
            S('Inside Lush Camp', 'A quieter corner for families. It’s small, so expect a festival around you.'),
            S('Quiet hours until 9 am', 'They run overnight, every night of the festival.'),
            S('Same pass, same trucks', 'Included with any 3-Day or 4-Day Pass. Gear rides in like everywhere else.'),
          ];
        if (c === 'vehicle')
          return [
            S('Get a vehicle camping spot', 'The Welcome Lot is for parking only. No sleeping in the lot.'),
            S(
              'Willow Camp',
              'An open field under a big willow, a half-mile walk or free shuttle from the gate. Car (16′ × 18′), camper van and RV spots. Power is an add-on for vans and RVs.'
            ),
            S(
              'South Camp',
              'Right across from the main entrance. Van and RV spots include power. These sell out first.'
            ),
            S(
              'Park once',
              'No generators, and once you’re parked you stay until Monday. Your pass sends you to the right gate.'
            ),
          ];
        return [
          S(
            'Book a room nearby',
            'The Monarch Hotel, Clackamas (800-492-8700). Courtyard by Marriott Portland Southeast (503-652-2900). Sunnyside Inn & Suites (503-652-1500). Mt. Hood Territory and Travel Portland list more.'
          ),
          S(
            'Drive in each day',
            'Park at the Welcome Lot. The free parking shuttle runs to the Farmhouse entrance until about 2 am, so you can stay for the late sets.'
          ),
          S('Or leave the car', 'Rideshare to the South Lot, or ride MAX and the Pickathon Shuttle. See Arrive.'),
        ];
      },
      buy: { vehicle: 'Vehicle camping passes' },
      shared: [
        'In the camps',
        'What’s there when you wake up.',
        [
          ['Water', 'Free filtered water stations through the campgrounds. Bring a bottle.'],
          ['Showers', 'Hot showers are a paid service at the Refuge. Bring a towel or rent one.'],
          ['Charging', 'A paid phone charging service on site. There are no public phones.'],
          ['Ice', 'Ice and collectible Pickathon cups are sold on site.'],
          [
            'Leaving',
            'Break down camp and leave your gear at your Gear Drop on the logging road. Camp hosts haul it out; pick it up at the Welcome Lot or South Lot.',
          ],
          ['Morning', 'Yoga and wellness in the Refuge; treatments book on site.'],
        ],
      ],
      next: 'farm',
    },
    farm: {
      n: 5,
      t: 'Life on the farm',
      line: 'What it’s like once you’re through the gate, and what to bring.',
      fact: {
        k: 'Find your way',
        t: 'Every neighborhood, one map',
        s: 'Stages, food, water, restrooms and camps',
        x: 'Tap any neighborhood for what’s there this year.',
        b: btn('Open the map', 'route:hoods', 'sec'),
      },
      q: 'What do you want to know?',
      cases: [
        ['kids', 'Kids'],
        ['food', 'Food and water'],
        ['access', 'Access'],
      ],
      go: [
        ['step:pack', 'What to bring', 'Packing list and the rules'],
        ['route:hoods', 'Find your way', 'Every neighborhood, one map'],
      ],
      steps: function (c) {
        if (c === 'kids')
          return [
            S(
              '12 and under are free',
              'With a ticketed adult. Teens 13 to 17 get a Teen Pass at half the 4-Day price.'
            ),
            S('Coyote is their neighborhood', 'A festival within the festival for kids and their grownups.'),
            S('Pick a meeting spot', 'Choose one when you arrive, like a water station on the map.'),
          ];
        if (c === 'food')
          return [
            S(
              'Bring very little',
              'Food and drink on the farm all weekend, from restaurants and kitchens, some of which cook only for Pickathon. Bring a card or cash, and your ID for a drink.'
            ),
            S('Water is free', 'Refill your bottle at stations all over the farm.'),
            S(
              'Real cups and plates',
              'Pickathon dropped plastic in 2010 and single-use dishes in 2011. Bring a past Pickathon cup or dish and use it all weekend, or buy a dish token once and take the dish home.'
            ),
            S(
              'Solar and compost',
              'A solar array on the Galaxy Barn roof offsets all the barn’s festival power. Volunteers sort recycling and compost all weekend. Bike and transit riders get incentives.'
            ),
          ];
        return [
          S('Write us two weeks ahead', 'info@pickathon.com, to arrange accommodations.'),
          S(
            'What we provide',
            'ADA parking and campsites and accessible restrooms. Service animals, wheelchairs and electric scooters are welcome.'
          ),
          S('What we don’t', 'Wheelchairs, hearing aids, personal assistance or interpreters.'),
          S(
            'Plan for the ground',
            'Natural, uneven ground with hills and long walks between neighborhoods. The trail down to the Woods is steep.'
          ),
        ];
      },
      buy: {},
      shared: [
        'How the days run',
        'The 2027 set times post closer to the festival.',
        [
          ['Day', 'Shows start in the shaded woods while the sun is hot.'],
          ['Night', 'The crowds move to the open meadows under the stars.'],
          [
            'More than once',
            'Most acts play more than once, often on different stages, so one day still gets you a big slice of the lineup.',
          ],
          [
            'On the map',
            'First aid, info booths, restrooms, showers and water stations are all marked. Trails are lit at night.',
          ],
        ],
      ],
      next: 'home',
    },
    home: {
      n: 6,
      t: 'Going home',
      line: 'Breaking camp and getting your gear out.',
      fact: {
        k: 'Monday',
        t: 'Off the farm by noon',
        s: 'Same as 2026.',
        x: 'Drop your gear on Sunday or early Monday so it rides out ahead of you.',
        b: '',
      },
      q: 'How are you leaving?',
      cases: [
        ['camp', 'Tent camping'],
        ['vehicle', 'Vehicle camping'],
        ['day', 'Day trip or shuttle'],
      ],
      steps: function (c) {
        if (c === 'camp')
          return [
            S(
              'Break camp',
              'Carry your gear to the Gear Drop on the logging road and put it in the pile marked TO WELCOME LOT. Bikes and ADA guests use their own pile.'
            ),
            S(
              'Drop it in time',
              'Gear trucks run Sunday 8 am to 7 pm and Monday 8 am to noon. Drop your gear at least 30 minutes before the end, or it may not get picked up.'
            ),
            S(
              'Meet it at the Welcome Lot',
              'Walk the trail out or ride the parking shuttle, collect your gear and drive home. Bikes and ADA gear come out at the South Lot.'
            ),
          ];
        if (c === 'vehicle')
          return [
            S('Pack up at your spot', 'Vehicles stay parked until Monday. No driving in and out.'),
            S(
              'Leave by noon Monday',
              'Everyone is off the farm by noon. Your pass sends you out the gate you came in.'
            ),
          ];
        return [
          S(
            'Catch the shuttle back',
            'The Pickathon Shuttle to the Lents Town Center MAX runs Thursday to Sunday 8 am to 2 am, and Monday 8 am to 1 pm.'
          ),
          S(
            'Driving?',
            'The free parking shuttle runs to the Welcome Lot until about 2 am, so you can stay for the late sets.'
          ),
        ];
      },
      buy: {},
      shared: [
        'Going-home hours',
        'Same days and hours as 2026.',
        [
          ['Gear trucks', 'Sun 8 am to 7 pm, Mon 8 am to noon'],
          ['Shuttle to MAX', 'Mon 8 am to 1 pm'],
          ['Off the farm', 'Everyone by noon Monday'],
        ],
      ],
      next: '',
    },
  };
  function pickCase(step) {
    var P = PAGES[step],
      v = views()[step],
      ok = function (c) {
        return P.cases.some(function (x) {
          return x[0] === c;
        });
      },
      e = effective();
    if (stepCase && ok(stepCase)) return stepCase;
    if (step === 'arrive') return ok(v) && v === 'fly' ? 'fly' : e.go;
    if (step === 'sleep') {
      if (!e.camp) return 'hotel';
      if (e.veh) return 'vehicle';
      return ok(v) && v !== 'vehicle' && v !== 'hotel' ? v : 'woods';
    }
    if (step === 'home') {
      if (ok(v)) return v;
      return !e.camp ? 'day' : e.veh ? 'vehicle' : 'camp';
    }
    return ok(v) ? v : 'kids';
  }
  function stripHTML(step) {
    var L = STRIP[step] || [];
    if (!L.length) return '';
    return (
      '<div class="pl-strip" aria-label="Photos"><ul>' +
      L.map(function (s) {
        return '<li>' + img(s, 'pl-strip-img') + '</li>';
      }).join('') +
      '</ul></div>'
    );
  }
  function backChip(cur) {
    // Dec 2: the in-page back is the breadcrumb link "‹ Parent · Current" (sitewide_rules section 3, buttons.md), replacing the boxed chip
    return (
      '<nav class="pl-crumb" aria-label="Breadcrumb"><button type="button" class="pl-crumb-b" data-go="step:"><span aria-hidden="true">‹ </span>Plan your trip</button>' +
      (cur ? '<span class="pl-crumb-c" aria-current="page">· ' + esc(cur) + '</span>' : '') +
      '</nav>'
    );
  }

  var SUB = {
    arrive: {
      drive: 'Welcome Lot, free shuttle in',
      bike: 'Springwater Corridor, free Bicycle Pass',
      shuttle: 'MAX, then the Pickathon Shuttle',
      drop: 'Rideshare or a friend, to the Farmhouse entrance',
    },
    sleep: {
      woods: 'Included with a 3- or 4-Day Pass',
      quiet: 'A small, quieter corner of Lush Camp',
      vehicle: 'Car, van or RV spot',
      hotel: 'Sleep nearby, come in each day',
      looking: 'See the ways to stay side by side',
    },
    farm: { kids: 'Free 12 and under', food: 'Free water, no cooler needed', access: 'ADA parking and campsites' },
    home: {
      camp: 'Gear trucks out Sunday and Monday',
      vehicle: 'Leave by noon Monday',
      day: 'Shuttle or the parking lot',
    },
  };
  function mapBtn(q) {
    return (
      '<a class="pk-cta sec pl-btn" href="https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(q) +
      '" target="_blank" rel="noopener">Open in maps<span class="pl-vh"> (opens in a new tab)</span></a>'
    );
  }
  function factFor(step, c, day) {
    var P = PAGES[step];
    if (step === 'arrive') {
      if (c === 'drive') return P.fact;
      if (c === 'drop')
        return {
          k: 'Dropped off',
          t: '16581 SE Hagen Rd',
          s: 'The South Lot, at the Farmhouse entrance',
          x: 'The north end of the South Lot: the hub for buses, rideshare and the gear shuttle. Follow the “Pickathon Drop-Off” signs; never get out on Hagen Rd.',
          b: mapBtn('16581 SE Hagen Rd, Damascus, OR 97089'),
        };
      if (c === 'shuttle')
        return {
          k: 'The shuttle stop',
          t: '5716 SE 92nd Ave',
          s: 'In front of The ZED / Zoiglhaus, not on the platform',
          x: 'Don’t park there: cars get towed.',
          b: mapBtn('5716 SE 92nd Ave, Portland, OR'),
        };
      return null;
    }
    if (step === 'sleep')
      return day ? (c === 'hotel' ? P.factDay : null) : c === 'woods' || c === 'quiet' ? P.fact : null;
    if (step === 'home') return P.fact;
    return null;
  }
  var picked = '';
  function answeredCase(step) {
    // Dec 3: ask once, remember. A page skips its question when the answer is already known (an earlier pick, or an order in hand)
    if (step !== 'arrive' && step !== 'sleep' && step !== 'home') return '';
    var P = PAGES[step],
      all = P.cases.concat(P.extra || []),
      v = views()[step];
    if (
      v &&
      v !== 'looking' &&
      all.some(function (x) {
        return x[0] === v;
      })
    )
      return v;
    if (orderNow().real) return pickCase(step);
    if (step === 'home' && answeredCase('arrive') && answeredCase('sleep')) return pickCase('home');
    return '';
  }
  function applyCase(step, c) {
    if (c === 'looking') return; // still deciding: nothing is saved
    if (step === 'arrive' && c !== 'fly') {
      want.go = c;
      persist(effective());
    }
    if (step === 'sleep') {
      if (c === 'vehicle') {
        if (want.sleep !== 'car' && want.sleep !== 'rv') want.sleep = 'car';
      } else if (c === 'woods' || c === 'quiet') want.sleep = 'tent';
      persist(effective());
    }
    setView(step, c);
  }
  function labelOf(step, c) {
    var a = PAGES[step].cases.concat(PAGES[step].extra || []).filter(function (x) {
      return x[0] === c;
    })[0];
    return a ? a[1].replace(/\?$/, '') : '';
  }
  function planLine(skip) {
    // the two answers every page shares, each one a way back to change it; a page leaves out the one it already shows
    var a = answeredCase('arrive'),
      z = answeredCase('sleep');
    function row(step, c, k, ask) {
      return (
        '<p><span class="pl-pickd-q">' +
        k +
        '</span>' +
        (c
          ? '<b>' +
            esc(labelOf(step, c)) +
            '</b><button type="button" class="pl-tlink" data-go="step:' +
            step +
            ':?" aria-label="Change: ' +
            esc(ask) +
            '">Change</button>'
          : '<button type="button" class="pl-tlink" data-go="step:' + step + '">' + esc(ask) + ' →</button>') +
        '</p>'
      );
    }
    return (
      '<div class="pl-planln">' +
      (skip === 'arrive' ? '' : row('arrive', a, 'Getting there', 'Tell us how you’re getting there')) +
      (skip === 'sleep' ? '' : row('sleep', z, 'Camping', 'Tell us how you’re camping')) +
      '</div>'
    );
  }
  function stepHTML(step) {
    var P = PAGES[step],
      e = effective(),
      day = !e.camp,
      ex = P.extra || [];
    var all = P.cases.concat(ex),
      c = picked,
      hit =
        c &&
        all.filter(function (x) {
          return x[0] === c;
        })[0];
    var pf = planFirst(),
      nxId = { arrive: 'sleep', sleep: 'farm' }[step] || '',
      nx = nxId ? PAGES[nxId] : null;
    var head = '<div class="pl-in pl-page">' + backChip(P.t) + '<h1 class="pl-d pl-h1">' + P.t + '</h1>';
    if (!hit) {
      // the question: big choices, nothing else (Zale, Dec 3)
      var mine = answeredCase(step);
      return (
        head +
        '<p class="pl-lede">' +
        esc(P.line) +
        '</p>' +
        (step === 'sleep' && day
          ? '<p class="pl-askn">Day tickets have no camping. Sleep at home or at a hotel nearby, or choose a 3-Day or 4-Day Pass for a tent in the woods.</p>'
          : '') +
        '<h2 class="pl-kick" id="pl-q">' +
        esc(P.q) +
        '</h2><div class="pl-asks" role="group" aria-labelledby="pl-q">' +
        P.cases
          .map(function (x) {
            var dis = step === 'sleep' && day && x[0] !== 'hotel';
            return (
              '<button type="button" class="pl-ask-c' +
              (mine === x[0] ? ' mine' : '') +
              '"' +
              (dis ? ' disabled aria-disabled="true"' : '') +
              ' data-case="' +
              x[0] +
              '"><span class="pl-ask-t">' +
              esc(x[1]) +
              '</span><span class="pl-ask-s">' +
              esc((SUB[step] || {})[x[0]] || '') +
              '</span>' +
              (mine === x[0] ? '<span class="pl-ask-m">Your plan</span>' : '') +
              '</button>'
            );
          })
          .join('') +
        '</div>' +
        '<ul class="pl-asklinks">' +
        ex
          .map(function (x) {
            return (
              '<li><button type="button" class="pl-tlink" data-case="' + x[0] + '">' + esc(x[1]) + ' →</button></li>'
            );
          })
          .join('') +
        (P.go || [])
          .map(function (x) {
            return (
              '<li><button type="button" class="pl-tlink" data-go="' + x[0] + '">' + esc(x[1]) + ' →</button></li>'
            );
          })
          .join('') +
        (step === 'arrive'
          ? '<li><button type="button" class="pl-tlink" data-go="step:home">Heading home? Going home →</button></li>'
          : '') +
        '</ul></div>'
      );
    }
    var F = factFor(step, c, day),
      steps = P.steps(c, e.camp, e.go),
      buy = P.buy[c];
    if (c === 'looking') {
      // still deciding: the ways to stay side by side, nothing saved
      var LOOK = {
        woods: 'Included with a 3- or 4-Day Pass. Lush, Wild or Quiet Camp.',
        quiet: 'Inside Lush Camp, quiet until 9 am.',
        vehicle: 'Car, van or RV at Willow or South Camp. Needs a Vehicle Camping Pass.',
        hotel: 'Sleep at home or nearby. Day tickets have no camping.',
      };
      return (
        head +
        '<p class="pl-pickd"><span class="pl-pickd-q">' +
        esc(P.q) +
        '</span><b class="pl-pickd-a" id="pl-pickd" tabindex="-1">Not sure yet</b><button type="button" class="pl-tlink" data-reask>Back</button></p>' +
        '<p class="pl-lede">Here are the ways to stay. Pick one to see how it works; nothing is saved until you do.</p>' +
        '<div class="pl-asks">' +
        P.cases
          .filter(function (x) {
            return x[0] !== 'looking';
          })
          .map(function (x) {
            return (
              '<button type="button" class="pl-ask-c" data-case="' +
              x[0] +
              '"><span class="pl-ask-t">' +
              esc(x[1]) +
              '</span><span class="pl-ask-s">' +
              esc(LOOK[x[0]]) +
              '</span></button>'
            );
          })
          .join('') +
        '</div></div>'
      );
    }
    return (
      head +
      '<p class="pl-pickd"><span class="pl-pickd-q">' +
      esc(P.q) +
      '</span><b class="pl-pickd-a" id="pl-pickd" tabindex="-1">' +
      esc(hit[1].replace(/\?$/, '')) +
      '</b><button type="button" class="pl-tlink" data-reask>Change</button></p>' +
      (step === 'farm' ? '' : planLine(step)) +
      (F
        ? '<section class="pl-fact" aria-label="' +
          esc(F.k) +
          '"><p class="pl-fact-k">' +
          esc(F.k) +
          '</p><p class="pl-d pl-fact-t">' +
          esc(F.t) +
          '</p><p class="pl-fact-s">' +
          esc(F.s) +
          '</p><p class="pl-fact-x">' +
          esc(F.x) +
          '</p>' +
          (F.b ? '<div class="pl-fact-b">' + F.b + '</div>' : '') +
          '</section>'
        : '') +
      '<ol class="pl-num-steps">' +
      steps
        .map(function (s, i) {
          return (
            '<li><span class="pl-ring pl-d">' +
            (i + 1) +
            '</span><div><p class="pl-st-t">' +
            esc(s[0]) +
            '</p><p class="pl-st-x">' +
            esc(s[1]) +
            '</p></div></li>'
          );
        })
        .join('') +
      '</ol>' +
      (buy ? '<div class="pl-buy">' + btn(buy, 'route:tickets') + '</div>' : '') +
      '<details class="pl-more"><summary class="pl-tlink">' +
      esc(P.shared[0]) +
      '</summary><section class="pl-paper pl-card pl-shared" aria-labelledby="pl-h-sh"><h2 class="pl-d pl-d-card" id="pl-h-sh">' +
      esc(P.shared[0]) +
      '</h2><hr class="pl-rule2"><p class="pl-sh-s">' +
      esc(P.shared[1]) +
      '</p><ul class="pl-newl">' +
      P.shared[2]
        .map(function (r) {
          return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>';
        })
        .join('') +
      '</ul></section></details>' +
      stripHTML(step) +
      '<div class="pl-nextln">' +
      (nx
        ? '<button type="button" class="pl-tlink pl-nx" data-go="step:' + nxId + '">Next: ' + esc(nx.t) + ' →</button>'
        : !pf && step === 'farm'
          ? '<button type="button" class="pl-tlink pl-nx" data-go="route:tickets">Next: passes and prices →</button>'
          : '<button type="button" class="pl-tlink pl-nx" data-go="step:">Back to your plan →</button>') +
      '</div>' +
      '</div>'
    );
  }
  /* packing: its own page (Zale, Nov 13) */
  function packHTML() {
    var e = effective();
    var every = [
      'Walking shoes: the farm is dusty and hilly',
      'Layers for hot days and cool nights',
      'Sunscreen, a hat and sunglasses',
      'A water bottle to refill free',
      'A steel cup (sold on site, or bring yours)',
      'ID (to pick up tickets and to buy a drink) and a card or cash',
      'A battery pack: service is fine, but there are no public phones',
      'A low chair or a blanket',
    ];
    var ac = answeredCase('arrive'),
      sc = answeredCase('sleep'),
      veh = e.camp && e.veh && sc === 'vehicle';
    var vehL = [
      'No generators',
      'Power is an add-on for vans and RVs: add it with your spot',
      'Once you’re parked you stay until Monday, so pack everything before you park',
    ];
    var goL = !ac
      ? []
      : ac === 'bike'
        ? ['Bikes have their own gear drop in the South Lot, apart from the Welcome Lot trucks']
        : ac === 'drive' && e.camp && !e.veh
          ? ['Label your gear and tie it down: it rides the gear trucks to your camp']
          : ac === 'shuttle' && e.camp
            ? ['Your gear rides the shuttle bus with you']
            : ac === 'drop' && e.camp
              ? ['Bring your camp gear in the rideshare and drop it at the gear shuttle at the Farmhouse entrance']
              : [];
    var camp = [
      'Pack light: most of what you need is on site',
      'Pack in containers you can carry from the Gear Drop to your site, anywhere from 10 yards to a third of a mile',
      'A yoga mat for the morning classes',
    ];
    return (
      '<div class="pl-in pl-page">' +
      backChip('What to pack') +
      '<p class="pl-mark">Life on the farm</p><h1 class="pl-d pl-h1">What to pack</h1><p class="pl-lede">Everything else is on the farm. Skip the cooler: food and drink are on site all weekend.</p>' +
      planLine() +
      '<div class="pl-cols2"><div><h2 class="pl-kick">Everyone</h2><ul class="pl-list">' +
      every
        .map(function (x) {
          return '<li>' + esc(x) + '</li>';
        })
        .join('') +
      '</ul>' +
      (e.camp
        ? '<h2 class="pl-kick">Tent campers</h2><ul class="pl-list">' +
          camp
            .map(function (x) {
              return '<li>' + esc(x) + '</li>';
            })
            .join('') +
          '</ul>'
        : '') +
      (veh
        ? '<h2 class="pl-kick">Vehicle campers</h2><ul class="pl-list">' +
          vehL
            .map(function (x) {
              return '<li>' + esc(x) + '</li>';
            })
            .join('') +
          '</ul>'
        : '') +
      (goL.length
        ? '<h2 class="pl-kick">For how you’re getting there</h2><ul class="pl-list">' +
          goL
            .map(function (x) {
              return '<li>' + esc(x) + '</li>';
            })
            .join('') +
          '</ul>'
        : '') +
      '</div>' +
      '<section class="pl-paper pl-card" aria-labelledby="pl-h-rules"><h2 class="pl-d pl-d-card" id="pl-h-rules">The rules</h2><hr class="pl-rule2">' +
      '<div class="pl-rule"><p>Bring</p><ul><li>' +
      ic('bottle') +
      'Water bottle</li><li>' +
      ic('id') +
      'ID</li><li>' +
      ic('jacket') +
      'Layers</li><li>' +
      ic('chair') +
      'Low chair</li></ul></div>' +
      '<div class="pl-rule pl-rule-no"><p>Leave home</p><ul><li><span>' +
      ic('dog') +
      '</span>Pets</li><li><span>' +
      ic('mug') +
      '</span>Outside alcohol</li><li><span>' +
      ic('flame') +
      '</span>Fires, fireworks</li><li><span>' +
      ic('shade') +
      '</span>Shade tents</li><li><span>' +
      ic('gen') +
      '</span>Generators</li></ul></div>' +
      '<p class="pl-rule-x">Security checks vehicles at entry. Chairs left alone become shared seating. Firearms are not allowed.</p>' +
      '</section></div>' +
      '<div class="pl-nextln">' +
      (planFirst()
        ? '<button type="button" class="pl-tlink pl-nx" data-go="step:arrive">Next: Arrive →</button>'
        : '<button type="button" class="pl-tlink pl-nx" data-go="step:">Back to Plan your trip →</button>') +
      '</div></div>'
    );
  }

  var LSQ = 'pk27planq',
    LSS = 'pk27planseen',
    sharedIn = false,
    sharedVisit = false;
  var STEP_T = {
    pack: ['Get ready', 'What to bring, set for how you are sleeping.'],
    arrive: ['Arrive', 'How you get to the farm and through the gate.'],
    sleep: ['Sleep', 'Where you sleep, and what is there when you wake up.'],
    farm: ['At the farm', 'Water, shade, food, kids and access.'],
    home: ['Going home', 'Breaking camp and getting your gear out.'],
  };
  function seenSet() {
    var a = lsGet(LSS);
    return a && a.push ? a : [];
  }
  function markSeen(st) {
    var a = seenSet();
    if (a.indexOf(st) < 0) {
      a.push(st);
      lsSet(LSS, a);
    }
  }
  function nextStep(real, w) {
    // the one thing to do now: a pass first, then each step you have not opened, then packing
    if (w !== 'has') {
      // passes picked on Tickets are not passes bought: buying comes before packing
      if (w === 'pre')
        return {
          t: 'Get a reminder for the sale',
          x: 'We will tell you the day passes go on sale.',
          b: btn('Remind me', 'remind'),
        };
      if (real && w === 'sale')
        return {
          t: 'Finish your tickets',
          x: 'Your passes are picked. Buying them is the next step.',
          b: btn('Finish on Tickets', 'route:tickets'),
        };
      return {
        t: 'Choose your pass',
        x: 'Prices include the 5% fee.',
        b: btn(w === 'sale' ? 'Get tickets' : 'Passes and prices', 'route:tickets'),
      };
    }
    var sn = seenSet(),
      i,
      st;
    var OR = ['pack'].concat(STEPS);
    for (i = 0; i < OR.length; i++) {
      st = OR[i];
      if (sn.indexOf(st) < 0) return { t: STEP_T[st][0], x: STEP_T[st][1], b: btn(STEP_T[st][0], 'step:' + st) };
    }
    return {
      t: 'You are set',
      x: 'Check your packing list again the week before.',
      b: btn('Packing list', 'step:pack'),
    };
  }
  function planURL() {
    var e = effective(),
      base = '';
    try {
      base = window.location.href.split('#')[0].split('?')[0];
    } catch (x) {}
    return base + '#/plan?len=' + e.len + '&sleep=' + e.sleep + '&go=' + e.go;
  }
  function takeShared() {
    // a link from a friend carries the three picks; apply them once, then drop them from the address
    var h = '';
    try {
      h = window.location.hash || '';
    } catch (x) {}
    var m = h.match(/^#\/plan\?(.*)$/);
    if (!m) return;
    var q = {};
    m[1].split('&').forEach(function (p) {
      var kv = p.split('=');
      q[kv[0]] = kv[1];
    });
    var p = lsGet(LSP) || {},
      got = false;
    ['len', 'sleep', 'go'].forEach(function (k) {
      if (OK[k].indexOf(q[k]) >= 0) {
        p[k] = q[k];
        got = true;
      }
    });
    if (got) {
      lsSet(LSP, p);
      lsSet(LSQ, 1);
      sharedIn = true;
      sharedVisit = true;
    }
    try {
      window.history.replaceState(window.history.state, '', window.location.href.split('#')[0] + '#/plan');
    } catch (x) {}
  }
  function sharePlan() {
    var e = effective(),
      url = planURL(),
      txt =
        'My Pickathon plan: ' +
        LEN_T[e.len] +
        ', ' +
        { tent: 'tent', car: 'car camp', rv: 'RV', none: 'no camping' }[e.sleep] +
        ', ' +
        { drive: 'driving', shuttle: 'shuttle', bike: 'bike', drop: 'drop-off' }[e.go] +
        '. Aug 5–8, 2027.';
    var say = function (m) {
      var s = $('#pl-shared', root);
      if (s) {
        s.hidden = !m;
        s.textContent = m;
      }
    };
    if (window.navigator && navigator.share) {
      navigator.share({ title: 'My Pickathon plan', text: txt, url: url }).catch(function () {});
      return;
    }
    if (window.navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt + ' ' + url).then(
        function () {
          say('Link copied. Paste it into a message.');
        },
        function () {
          say(url);
        }
      );
      return;
    }
    say(url);
  }
  var stepNow = '',
    stepCase = '';
  function topEntry() {
    try {
      var s = site().stack;
      return s[s.length - 1] || {};
    } catch (e) {
      return {};
    }
  }
  function update() {
    if (!root) return;
    if (stepNow) {
      var y = 0;
      try {
        y = window.scrollY;
      } catch (x) {}
      root.innerHTML = stepNow === 'pack' ? packHTML() : stepHTML(stepNow);
      guard(root);
      return;
    }
    root.innerHTML = hubHTML();
    guard(root);
    guideWire();
    return;
    if (!$('#pl-steps', root)) return;
    var e = effective(),
      why = [];
    var L = $('#pl-len', root),
      SL = $('#pl-sleep', root),
      G = $('#pl-go', root);
    if (!e.camp && want.sleep !== 'none')
      why.push(
        '<b>' +
          LEN_T[e.len] +
          '</b> tickets have no camping, so Sleeping shows Off site. Your pick comes back with a 3 or 4 day pass.'
      );
    if (e.veh && want.go !== 'drive')
      why.push(
        '<b>' +
          (e.sleep === 'car' ? 'Car camping' : 'An RV spot') +
          ' means you drive in</b>, so Getting there shows Driving. ' +
          { shuttle: 'Shuttle', bike: 'Bike', drop: 'Drop-off' }[want.go] +
          ' comes back if you switch to a tent.'
      );
    L.value = e.len;
    SL.value = e.sleep;
    G.value = e.go;
    [].forEach.call(SL.options, function (o) {
      o.disabled = !e.camp && o.value !== 'none';
    });
    [].forEach.call(G.options, function (o) {
      o.disabled = e.veh && o.value !== 'drive';
    });
    var wy = $('#pl-why', root);
    wy.hidden = !why.length;
    wy.innerHTML = why.join('<br>');
    $('#pl-steps', root).innerHTML = cardsHTML();
    var s2 = $('#pl-steps2', root),
      t2 = cardsHTML(true);
    s2.innerHTML = t2;
    s2.hidden = !t2;
    var inn = $('.pl-in', root),
      pf = planFirst(),
      ld = pf ? 'plan' : 'look';
    if (inn && inn.getAttribute('data-lead') !== ld) {
      // move the real nodes, so reading and tab order match what is on screen
      inn.setAttribute('data-lead', ld);
      (pf
        ? [
            '#pl-ask',
            '#pl-plan',
            '#pl-doors',
            '#pl-tixln',
            '.pl-basics',
            '#pl-qa',
            '#pl-st-h',
            '#pl-steps',
            '#pl-steps2',
          ]
        : [
            '#pl-doors',
            '#pl-tixln',
            '.pl-basics',
            '#pl-qa',
            '#pl-st-h',
            '#pl-steps',
            '#pl-steps2',
            '#pl-ask',
            '#pl-plan',
          ]
      ).forEach(function (q) {
        var n = $(q, root);
        if (n) inn.appendChild(n);
      });
    }
    $('#pl-ask-k', root).textContent = pf ? 'Start here' : 'Ready to plan?';
    var asked = !!lsGet(LSQ) || orderNow().real;
    $('#pl-ask', root).hidden = asked || !pf;
    $('#pl-plan', root).hidden = !asked || !pf; // Dec 2: someone still looking sees the three doors only; the plan card is for passes in hand or a friend's link
    var on = orderNow(),
      k = $('#pl-nk', root),
      t = $('#pl-nt', root),
      n = $('#pl-nn', root),
      w = when();
    $('#pl-src', root).textContent = on.real
      ? w === 'has'
        ? 'Filled in from your ticket order. Change anything; your order stays as it is.'
        : 'Filled in from the passes you picked on Tickets. Change anything; your picks there stay as they are.'
      : sharedIn
        ? 'A friend sent you this plan. Change anything to make it yours.'
        : 'Change any of the three. Saved on this device, used on every step and on Tickets.';
    var nb = $('#pl-nb', root),
      nx = nextStep(on.real, w);
    k.textContent = 'Next';
    t.textContent = nx.t;
    n.textContent = nx.x;
    nb.innerHTML = nx.b;
    var dd = Math.ceil((Date.UTC(2027, 7, 4) - Date.now()) / 864e5);
    $('#pl-cd', root).textContent =
      dd > 0 ? 'Gates open Wed, Aug 4: ' + dd + (dd === 1 ? ' day' : ' days') + ' to go.' : '';
    guard(root);
  }
  function draw(el) {
    root = el;
    readTix();
    sharedIn = false;
    takeShared();
    want = startWant();
    var t = topEntry(),
      s = String(t.step || '');
    stepNow = STEPS.indexOf(s) >= 0 || s === 'pack' ? s : '';
    stepCase = String(t.c || '');
    picked = stepNow ? (stepCase === '?' ? '' : stepCase || answeredCase(stepNow)) : '';
    if (stepCase && stepCase !== '?' && stepNow && stepNow !== 'pack') applyCase(stepNow, stepCase);
    if (stepNow) markSeen(stepNow);
    el.classList.toggle('pl-onstep', !!stepNow);
    if (stepNow) {
      update();
      return;
    }
    fstep = -1;
    update();
  }
  function doFocus() {
    if (!focusReq || !root) return;
    var f = focusReq;
    focusReq = '';
    var tgt = f === 'new' ? $('#pl-new', root) : null;
    if (!tgt) return;
    setTimeout(function () {
      try {
        tgt.scrollIntoView({ block: 'start' });
      } catch (x) {}
    }, 60);
  }
  function chooseCase(c) {
    if (!stepNow || stepNow === 'pack') return;
    stepCase = '';
    picked = c;
    applyCase(stepNow, c);
    update();
    try {
      window.scrollTo(0, 0);
      var b = root.querySelector('#pl-pickd');
      if (b) b.focus({ preventScroll: true });
    } catch (x) {}
  }
  function reask() {
    picked = '';
    stepCase = '';
    update();
    try {
      window.scrollTo(0, 0);
      var b = root.querySelector('.pl-ask-c');
      if (b) b.focus({ preventScroll: true });
    } catch (x) {}
  }

  /* ---------- zoom on these pages (build notes: drop user-scalable=no and the text-size-adjust lock) ---------- */
  var VP0 = null,
    zoomOn = false;
  function zoom(on) {
    if (on === zoomOn) return;
    zoomOn = on;
    var vm = $('meta[name=viewport]');
    if (!vm) return;
    if (VP0 === null) VP0 = vm.getAttribute('content') || '';
    vm.setAttribute('content', on ? 'width=device-width, initial-scale=1, viewport-fit=cover' : VP0);
    document.documentElement.classList.toggle('pl2-zoom', on);
  }
  /* the installed app also blocks pinch with gesture listeners on document; on these pages they are skipped (capture on window runs first) */
  ['gesturestart', 'gesturechange'].forEach(function (t) {
    window.addEventListener(
      t,
      function (e) {
        if (zoomOn) e.stopImmediatePropagation();
      },
      true
    );
  });

  /* ---------- navigation ---------- */
  function mapH(id) {
    try {
      sessionStorage.setItem('pkmap.focus', id);
      sessionStorage.setItem('pkmap.force', '1');
    } catch (e) {}
    var a = app();
    if (!a) return;
    a.setState({ mapHood: id, sheet: false, mapHover: null });
    a.go('hoods');
  }
  function go(to) {
    if (to.indexOf('hash:') === 0) {
      location.hash = to.slice(5);
      return;
    }
    var a = app();
    if (!a) return;
    var c = to.indexOf(':'),
      k = c < 0 ? to : to.slice(0, c),
      v = c < 0 ? '' : to.slice(c + 1);
    if (k === 'route') {
      if (
        [
          'home',
          'lineup',
          'schedule',
          'stories',
          'tickets',
          'mine',
          'info',
          'hoods',
          'about',
          'aboutus',
          'getinv',
          'past',
          'build',
          'partners',
          'press',
          'presents',
        ].indexOf(v) >= 0
      )
        a.reset(v);
      else a.go(v);
      return;
    }
    if (k === 'page') {
      a.go('page', { p: v });
      return;
    }
    if (k === 'hood') {
      a.go('hood', { h: v });
      return;
    }
    if (k === 'map') {
      mapH(v);
      return;
    }
    if (k === 'plan') {
      var PM = { go: 'arrive', shuttle: 'arrive:shuttle', sleep: 'sleep', kids: 'farm:kids', pack: 'pack' };
      if (PM[v]) {
        go('step:' + PM[v]);
        return;
      }
      focusReq = v;
      if (topR() === 'info' && root && !stepNow) doFocus();
      else a.reset('info');
      return;
    }
    if (k === 'step') {
      // a step page, or '' for the hub; 'sleep:hotel' opens a step on one case
      var sp = v.split(':');
      if (!sp[0]) {
        var st0 = site().stack || [],
          pv = st0[st0.length - 2];
        if (pv && pv.r === 'info' && !pv.step) a.back();
        else a.reset('info');
        return;
      }
      if (sp[1] && sp[1] !== '?') setView(sp[0], sp[1]);
      a.go('info', sp[1] ? { step: sp[0], c: sp[1] } : { step: sp[0] });
      return;
    }
    if (k === 'remind') {
      if (window.__pkRemind) window.__pkRemind();
      else a.go('tickets');
      return;
    } // the Remind me sheet (build item 4) is another engineer's; until it exposes __pkRemind, Tickets shows the reminder field first before the sale
    if (k === 'signin') {
      if (window.__pkAcct && window.__pkAcct.signIn) window.__pkAcct.signIn();
      else a.go('account');
      return;
    }
    if (k === 'search') {
      a.go('search');
      a.setState({ gq: v });
      return;
    } // go('search') clears the query, so it is set after
    if (k === 'cookies') {
      a.setState({ ckChoice: '' });
      try {
        window.localStorage.removeItem('pk-ck');
      } catch (e) {}
      return;
    }
  }
  function topR() {
    try {
      var s = site().stack;
      return (s[s.length - 1] || {}).r;
    } catch (e) {
      return '';
    }
  }

  /* ---------- the More sheet: a dialog; focus moves in, Escape closes, focus returns, the More tab carries aria-expanded ---------- */
  var scrim = null,
    opener = null,
    inerted = [];
  function social() {
    var S = (site().data || {}).social || [],
      o = {};
    S.forEach(function (x) {
      o[String(x[0]).toLowerCase()] = x[1];
    });
    return [
      ['Instagram', o.instagram],
      ['YouTube', o.youtube],
      ['Spotify', o.spotify],
    ].filter(function (x) {
      return x[1];
    });
  }
  function follow(cls) {
    return social()
      .map(function (x) {
        return (
          '<a class="' +
          cls +
          '" href="' +
          esc(x[1]) +
          '" target="_blank" rel="noopener">' +
          x[0] +
          '<span class="pl-vh"> (opens in a new tab)</span></a>'
        );
      })
      .join('');
  }
  /* the More sheet, draft 3 (Zale approved the look Nov 24; menu named "More", design_studio-108). Order settled Nov 24 (re design_studio #108):
     search with four one-tap answers; three photo doors with three quick links each; What's on (Shows, Stories); Schedule and My Pickathon; Sign in and social.
     Lineup is in both bars, so it is not repeated here. Words: Copy Review, info_about_words_nov24_draft1.csv. */
  /* Dec 3: Zale found the sheet too busy (about 20 things at once). Now six plain rows that point at doors; the quick links, chips, photos and My Pickathon (the star) are gone.
     Search stays on phones only (the desktop header has its own magnifier). On desktop the panel hangs under the More button instead of covering the page. */
  var ROWS = [
    // Dec 3 21:49 (Zale): five rows; Schedule left the menu because it lives inside the Lineup
    ['Get involved', 'Crews, work trade, vendors, builds and partners.', 'route:getinv'],
    ['Plan your trip', 'Getting here, where to sleep and what to bring.', 'route:info'],
    ['Stories', 'News from the farm.', 'route:stories'],
    ['Shows', 'Pickathon Presents, all year.', 'route:presents'],
    ['About', 'Where Pickathon came from, and who builds it.', 'route:aboutus'],
  ];
  function hdrBuild() {
    try {
      var n = document.querySelector('#root nav[aria-label="Main"]');
      return !!(n && n.offsetParent && /Build with us/i.test(n.textContent));
    } catch (e) {
      return false;
    }
  } // the desktop header carries it (design_studio-127): no second card
  function moreHTML() {
    var u = site().user;
    return (
      '<div class="pl-sheet-top"><h2 class="pl-d pl-d-card" id="pl-more-h">More</h2><button type="button" class="pl-x" data-close aria-label="Close">' +
      ic('x') +
      '</button></div>' +
      '<form class="pl-search pl-search-ph" role="search" id="pl-more-f"><label class="pl-search-l">' +
      ic('search', 'pl-ic-sm') +
      '<span class="pl-vh">Search Pickathon</span><input type="search" name="q" placeholder="What do you need?" enterkeyhint="search" autocomplete="off"></label></form>' +
      /* Dec 3 22:00 (Zale, two pickers; design_other_pages-19): "Build with us" is a big photo card at the top of More, above the rows.
         Creative Neighborhoods is the funnel; the label is for first-timers, the page leads with the name. Line = the Build page's headline with Copy Review's "Many" (re design_trip_info #39). */
      (hdrBuild()
        ? ''
        : '<button type="button" class="pl-mbuild" data-go="route:build"><img src="i/bcard-cherryhill.jpg" alt="Cherry Hill lit pink and blue at night, people walking under its tall timber ring" loading="lazy" decoding="async">' +
          '<span class="pl-mb-c"><span class="pl-mb-k">Creative Neighborhoods</span><span class="pl-mb-t">Build with us <span aria-hidden="true">→</span></span><span class="pl-mb-x">Many of our stages don’t get torn down. They get given away.</span></span></button>') +
      '<nav class="pl-mlist" aria-label="More">' +
      ROWS.map(function (r) {
        return (
          '<button type="button" data-go="' +
          r[2] +
          '"><span class="pl-ml-t">' +
          r[0] +
          '</span><span class="pl-ml-x">' +
          esc(r[1]) +
          '</span></button>'
        );
      }).join('') +
      '</nav>' +
      '<div class="pl-mfoot"><button type="button" class="pl-pill pl-pill-sm" data-go="' +
      (u ? 'route:account' : 'signin') +
      '">' +
      (u ? 'Your account' : 'Sign in') +
      '</button><nav aria-label="Follow Pickathon">' +
      follow('pl-mf') +
      '</nav></div>'
    );
  }
  function tabBtns() {
    return $$('#root nav[aria-label="App"] button').filter(function (b) {
      return /^\s*More\s*$/.test(b.textContent);
    });
  }
  function deskBtn() {
    return $('#root [data-more-wrap] > button');
  }
  function marks() {
    // re-applied after every render: the renderer resets attributes the template does not have
    if (OLD.more) return;
    tabBtns().forEach(function (b) {
      b.setAttribute('aria-haspopup', 'dialog');
      b.setAttribute('aria-expanded', scrim ? 'true' : 'false');
    });
    var d = deskBtn();
    if (d) {
      d.setAttribute('aria-haspopup', 'dialog');
      d.setAttribute('aria-expanded', scrim ? 'true' : 'false');
    }
  }
  function closeMore(keepFocus) {
    if (!scrim) return;
    scrim.remove();
    scrim = null;
    inerted.forEach(function (e) {
      e.removeAttribute('inert');
    });
    inerted = [];
    marks();
    if (!onPlan()) zoom(false);
    if (!keepFocus && opener && document.contains(opener)) {
      try {
        opener.focus();
      } catch (e) {}
    }
  }
  function openMore(from) {
    if (scrim) {
      closeMore();
      return;
    }
    opener = from || document.activeElement;
    scrim = document.createElement('div');
    scrim.className = 'pl2 pl-scrim';
    scrim.innerHTML =
      '<div class="pl-sheet" role="dialog" aria-modal="true" aria-labelledby="pl-more-h">' + moreHTML() + '</div>';
    ['root', 'pk-co'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e && !e.hasAttribute('inert')) {
        e.setAttribute('inert', '');
        inerted.push(e);
      }
    });
    document.body.appendChild(scrim);
    guard(scrim);
    marks();
    zoom(true);
    var sh = scrim.firstChild;
    if (
      window.innerWidth >= 900 &&
      opener &&
      opener.getBoundingClientRect &&
      opener.closest &&
      opener.closest('[data-more-wrap]')
    ) {
      // desktop: a panel under the button, page left visible
      scrim.classList.add('pl-anchor');
      var r = opener.getBoundingClientRect(),
        w = 380;
      sh.style.top = Math.round(r.bottom + 10) + 'px';
      sh.style.left =
        Math.max(12, Math.min(window.innerWidth - w - 12, Math.round(r.left + r.width / 2 - w / 2))) + 'px';
    }
    scrim.addEventListener('click', function (e) {
      if (e.target === scrim || (e.target.closest && e.target.closest('[data-close]'))) {
        closeMore();
        return;
      }
      var b = e.target.closest ? e.target.closest('[data-go]') : null;
      if (b) {
        closeMore(true);
        go(b.getAttribute('data-go'));
      }
    });
    $('#pl-more-f', scrim).addEventListener('submit', function (e) {
      e.preventDefault();
      var v = (e.target.q.value || '').trim();
      closeMore(true);
      go('search:' + v);
    });
    var f = $('[data-close]', scrim);
    if (f) {
      try {
        f.focus();
      } catch (e) {}
    }
  }
  document.addEventListener(
    'keydown',
    function (e) {
      if (!scrim) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        closeMore();
        return;
      }
      if (e.key === 'Tab') {
        // keep Tab inside the sheet (the page behind is inert as well)
        var F = $$('button,a[href],input,select', scrim).filter(function (x) {
          return !x.disabled && x.offsetParent !== null;
        });
        if (!F.length) return;
        if (e.shiftKey && document.activeElement === F[0]) {
          e.preventDefault();
          F[F.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === F[F.length - 1]) {
          e.preventDefault();
          F[0].focus();
        }
      }
    },
    true
  );
  /* the phone More tab and the desktop More button open this sheet instead of the old menu (capture runs before the app's own handler) */
  document.addEventListener(
    'click',
    function (e) {
      if (OLD.more || !e.target.closest) return;
      var b = e.target.closest('#root nav[aria-label="App"] button, #root [data-more-wrap] > button');
      if (!b) return;
      if (b.closest('[data-more-wrap]') || /^\s*More\s*$/.test(b.textContent)) {
        e.preventDefault();
        e.stopPropagation();
        openMore(b);
      }
    },
    true
  );

  /* ---------- the short footer ---------- */
  var footKey = '';
  function footHTML() {
    return (
      '<footer class="pl-foot"><div class="pl-foot-in">' +
      '<div class="pl-foot-id"><button type="button" class="pl-foot-logo" data-go="route:home" aria-label="Pickathon home"><img src="footer-logo-s.webp" alt="" width="97" height="40" loading="lazy" decoding="async"></button>' +
      '<p class="pl-faddr">' +
      FEST.place +
      '<br>' +
      FEST.long +
      ' · <a href="mailto:' +
      FEST.mail +
      '">' +
      FEST.mail +
      '</a></p></div>' +
      '<nav class="pl-flinks" aria-label="About Pickathon">' +
      [
        ['About', 'route:aboutus'],
        ['Build with Pickathon', 'route:build'],
      ]
        .map(function (n) {
          return '<button type="button" data-go="' + n[1] + '">' + n[0] + '</button>';
        })
        .join('') +
      '</nav>' +
      '<nav class="pl-fsoc" aria-label="Follow Pickathon">' +
      follow('') +
      '</nav>' +
      /* legal line kept from the old footer (not in the design): privacy, terms and the cookie / do-not-sell choice must stay reachable */
      '<p class="pl-flegal"><span>' +
      FEST.copy +
      '</span><a href="https://pickathon.com/privacy/" target="_blank" rel="noopener">Privacy</a><a href="https://pickathon.com/terms/" target="_blank" rel="noopener">Terms</a><button type="button" data-go="cookies">Cookie choices · Do not sell or share my info</button></p>' +
      '</div></footer>'
    );
  }
  function syncFoot() {
    var el = document.getElementById('pl2-foot');
    if (!el || OLD.foot) return;
    var k = social().length + '|' + (el.firstChild ? 1 : 0);
    if (!el.firstChild || k !== footKey) {
      el.innerHTML = footHTML();
      guard(el);
      footKey = social().length + '|1';
    }
  }

  /* ---------- keeping in step with the app ---------- */
  function onPlan() {
    return !!document.getElementById('pl2');
  }
  function stateKey() {
    var F = window.pkFeed || {};
    return [
      when(),
      T ? T.show.id : '',
      T ? T.col : '',
      F.state,
      F.at,
      site().data ? 1 : 0,
      topEntry().step || '',
      topEntry().c || '',
    ].join('|');
  }
  function sync() {
    var el = document.getElementById('pl2');
    if (!el) {
      root = null;
      if (!scrim) zoom(false);
    } else {
      readTix();
      var k = stateKey();
      if (el !== root || !el.firstChild || k !== lastKey) {
        lastKey = k;
        draw(el);
      }
      zoom(true);
      doFocus();
    }
    syncFoot();
    marks();
  }
  var render0 = window.__render;
  if (typeof render0 === 'function')
    window.__render = function () {
      var r = render0.apply(this, arguments);
      try {
        sync();
      } catch (e) {
        if (window.console) console.error('pk-plan2', e);
      }
      return r;
    };
  document.addEventListener('change', function (e) {
    if (!root || !root.contains(e.target)) return;
    var t = e.target;
    if (t.id === 'pl-len') want.len = t.value;
    else if (t.id === 'pl-sleep') want.sleep = t.value;
    else if (t.id === 'pl-go') want.go = t.value;
    else return;
    persist(effective());
    update();
  });
  document.addEventListener('click', function (e) {
    var gq = e.target.closest ? e.target.closest('[data-q],[data-ch]') : null;
    if (gq && root && root.contains(gq)) {
      e.preventDefault();
      if (gq.hasAttribute('data-ch')) {
        var t = root.querySelector('#pl-ch-' + gq.getAttribute('data-ch'));
        if (t) {
          t.scrollIntoView({ behavior: 'smooth', block: 'start' });
          var hh = t.querySelector('h2');
          if (hh)
            setTimeout(function () {
              try {
                hh.focus({ preventScroll: true });
              } catch (x) {}
            }, 350);
        }
        return;
      }
      var pr = gq.getAttribute('data-q').split(':'),
        cid = pr[0],
        k = +pr[1],
        open = gOpen[cid] === k ? null : k;
      gOpen[cid] = open;
      var sec = root.querySelector('#pl-ch-' + cid),
        slot = sec && sec.querySelector('.pl-a'),
        Q = GUIDE().filter(function (x) {
          return x.id === cid;
        })[0];
      if (sec)
        sec.querySelectorAll('.pl-q-b').forEach(function (b) {
          b.setAttribute('aria-expanded', b === gq && open != null ? 'true' : 'false');
        });
      if (slot) {
        slot.innerHTML = open == null || !Q ? '' : Q.q[open][1]();
        slot.hidden = open == null;
      }
      return;
    }
    var fl = e.target.closest ? e.target.closest('[data-fl]') : null;
    if (fl && root && root.contains(fl)) {
      e.preventDefault();
      if (!fl.disabled) flowAct(fl.getAttribute('data-fl'));
      return;
    }
    var ak = e.target.closest ? e.target.closest('[data-ask],#pl-share') : null;
    if (ak && root && root.contains(ak)) {
      e.preventDefault();
      if (ak.id === 'pl-share') {
        sharePlan();
        return;
      }
      if (ak.getAttribute('data-ask') === 'camp') {
        want.len = 'p3';
        want.sleep = 'tent';
      } else {
        want.len = 'd1';
      }
      lsSet(LSQ, 1);
      persist(effective());
      update();
      return;
    }
    var b = e.target.closest ? e.target.closest('[data-go],[data-map],[data-case],[data-reask]') : null;
    if (!b) return;
    var own = (root && root.contains(b)) || b.closest('#pl2-foot');
    if (!own) return;
    if (b.hasAttribute('data-reask')) {
      e.preventDefault();
      reask();
      return;
    }
    if (b.hasAttribute('data-case')) {
      e.preventDefault();
      if (!b.disabled) chooseCase(b.getAttribute('data-case'));
      return;
    }
    e.preventDefault();
    if (b.hasAttribute('data-map')) mapH(b.getAttribute('data-map'));
    else go(b.getAttribute('data-go'));
  });
  window.addEventListener('storage', function (e) {
    if (e.key === LS && root && e.isTrusted) {
      want = startWant();
      update();
    }
  }); // an order changed in another tab
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      try {
        sync();
      } catch (e) {}
    }
  });

  window.__pkPlan2 = {
    refresh: function () {
      lastKey = '';
      footKey = '';
      sync();
    },
    more: openMore,
    closeMore: closeMore,
    focus: function (f) {
      go('plan:' + f);
    },
    step: function (x) {
      go('step:' + (x || ''));
    },
    copy: COPY,
  };
  function boot(n) {
    var a = app();
    if (!a || !a.state || !a.state.data) {
      if (n < 200)
        setTimeout(function () {
          boot(n + 1);
        }, 50);
      return;
    }
    try {
      sync();
    } catch (e) {}
  }
  try {
    sync();
  } catch (e) {}
  boot(0);
})();
