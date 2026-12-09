/* rv-tickets: the values the Tickets template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('tickets', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['tickets'] = function (C) {
  'use strict';
  var PR27 = C.PR27,
    RH = C.RH,
    SEA = C.SEA,
    TIX = C.TIX,
    d = C.d,
    fe27 = C.fe27,
    inHoliday = C.inHoliday,
    m27 = C.m27,
    nav = C.nav,
    openP = C.openP,
    out = C.out,
    phone = C.phone,
    planFaq = C.planFaq,
    planLine = C.planLine,
    pr27 = C.pr27,
    pr27f = C.pr27f,
    saleBefore = C.saleBefore,
    saleOpen = C.saleOpen,
    self = C.self,
    shufS = C.shufS,
    st = C.st,
    tierName = C.tierName;
  var cart = st.cart,
    money = function (n) {
      return (
        '$' +
        n
          .toFixed(2)
          .replace(/\.00$/, '')
          .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      );
    };
  var T27 =
    d.tickets[0] && d.tickets[0].id === 'y2027'
      ? d.tickets[0].items
      : [
          [
            'p4',
            '4-Day Pass',
            'Thu Aug 5 – Sun Aug 8',
            'The full festival, Thursday to Sunday night. Camping in the woods included.',
            540,
            'Best value',
            0,
          ],
          [
            'p3',
            '3-Day Pass',
            'Fri Aug 6 – Sun Aug 8',
            'The classic weekend escape. Camping in the woods included.',
            445,
            '',
            0,
          ],
          [
            'patron',
            'Patron Pass',
            'All access · limited',
            'All-inclusive, with Wednesday early entry.',
            1780,
            'Limited',
            0,
          ],
          [
            'teen',
            'Teen Pass',
            'Ages 13–17 · 4 days',
            'Half-price 4-day access with a ticketed adult.',
            270,
            '50% off',
            0,
          ],
          ['child', 'Child Pass', 'Ages 12 and under', 'Free with a ticketed adult.', 0, '', 0],
          [
            'early',
            'Wednesday Early Arrival',
            'Wed Aug 4 · 5 PM',
            'Claim your forest campsite a day early. For 4-Day Pass holders.',
            67,
            '',
            0,
          ],
          [
            'up34',
            '3-to-4 Day Upgrade',
            'Adds Thursday Aug 5',
            'Turn a 3-Day Pass into the full four days.',
            99,
            '',
            0,
          ],
          ['d2', '2-Day Ticket', 'Sat Aug 7 + Sun Aug 8', 'Saturday and Sunday. No camping.', 378, '', 0],
          ['dthu', 'Thursday', 'Thu Aug 5', 'Single day, ages 13 and up.', 134, '', 0],
          ['dfri', 'Friday', 'Fri Aug 6', 'Single day, ages 13 and up.', 223, '', 0],
          ['dsat', 'Saturday', 'Sat Aug 7', 'Single day, ages 13 and up.', 243, '', 0],
          ['dsun', 'Sunday', 'Sun Aug 8', 'Single day, ages 13 and up.', 223, '', 0],
          [
            'pthu',
            'Thursday Parking',
            'Welcome Lot',
            'One vehicle. Free shuttle, or a 1-mile walk or bike.',
            40,
            '',
            0,
          ],
          ['pfri', 'Friday Parking', 'Welcome Lot', 'One vehicle. Free shuttle, or a 1-mile walk or bike.', 55, '', 0],
          [
            'psat',
            'Saturday Parking',
            'Welcome Lot',
            'One vehicle. Free shuttle, or a 1-mile walk or bike.',
            55,
            '',
            0,
          ],
          ['psun', 'Sunday Parking', 'Welcome Lot', 'One vehicle. Free shuttle, or a 1-mile walk or bike.', 55, '', 0],
          [
            'wpark',
            'Weekend Parking',
            'Welcome Lot',
            'One vehicle for the weekend, plus the free shuttle.',
            105,
            '',
            0,
          ],
          ['opark', 'Oversized Parking', 'Vehicles 16′–24′', 'Trucks, SUVs and vans.', 125, '', 0],
          ['shuttle', 'Shuttle Pass', 'One person', 'Unlimited rides.', 50, '', 0],
          [
            'bike',
            'Bike Parking',
            'Secure and staffed',
            'One bicycle parked on site. Free, but reserve a space.',
            0,
            '',
            0,
          ],
          [
            'wcar',
            'Car Camping · Willow Camp',
            'Fits within 16′×18′',
            'Free shuttle, or a half-mile walk or bike to the gate.',
            350,
            '',
            0,
          ],
          [
            'scar',
            'Car Camping · South Camp',
            'Fits within 16′×18′',
            'Right across from the main entrance.',
            700,
            '',
            0,
          ],
          ['wrv', 'RV · Willow Camp', '26′–36′', 'RV spot in Willow Camp.', 850, '', 0],
          [
            'wrvp',
            'RV Power Add-On · Willow',
            'One 125V 30A outlet',
            'For a Willow Camp RV spot. No generators.',
            350,
            '',
            0,
          ],
          ['wvan', 'Camper Van · Willow Camp', '16′–26′', 'Camper van spot in Willow Camp.', 0, '', 1],
          [
            'wvanp',
            'Camper Van Power Add-On · Willow',
            'One household outlet',
            'For a Willow Camp van spot. No generators.',
            200,
            '',
            0,
          ],
          ['svan', 'Camper Van · South Camp', '16′–26′', 'Includes one household outlet.', 0, '', 1],
          ['srv', 'RV · South Camp', '26′–36′', 'Includes one 125V 30A RV outlet.', 0, '', 1],
          ['cfri', 'Friday Dinner', 'Fri Aug 6', 'Chef and artist announced in spring. 100 seats.', 125, '', 0],
          ['csatb', 'Saturday Brunch', 'Sat Aug 7', 'Chef and artist announced in spring. 100 seats.', 125, '', 0],
          ['csath', 'Saturday Happy Hour', 'Sat Aug 7', 'Chef and artist announced in spring. 100 seats.', 125, '', 0],
          ['csatd', 'Saturday Dinner', 'Sat Aug 7', 'Chef and artist announced in spring. 100 seats.', 125, '', 0],
          ['csunb', 'Sunday Brunch', 'Sun Aug 8', 'Chef and artist announced in spring. 100 seats.', 125, '', 0],
          [
            'tools',
            'Fund the Tools',
            'Creative Neighborhoods',
            'Stage and build equipment for the student build program.',
            45,
            '',
            0,
          ],
          [
            'student',
            'Sponsor a Student',
            'Creative Neighborhoods',
            'Send a pre-apprenticeship student through the build program.',
            223,
            '',
            0,
          ],
          ['plate', 'Souvenir Plate', 'Zero waste', 'Waiting for you at the festival.', 17, '', 0],
          ['cup', 'Souvenir Cup', 'Zero waste', 'Reusable festival cup.', 15, '', 0],
          ['coozie', 'Cup Coozie', 'Zero waste', 'Keeps the cup cold.', 5, '', 0],
        ];
  T27 = T27.filter(function (t) {
    return t[0] !== 'up34';
  }).map(function (t) {
    t = t.slice();
    if (PR27[t[0]]) t[4] = pr27(t[0]);
    var so = { wvan: 0, srv: 1, svan: 1 }[t[0]];
    if (so !== undefined) t[6] = so;
    var fd = window.pkFeedItem && window.pkFeedItem(t[0]);
    if (fd) {
      t[4] = fd.price.amount / 100;
      t[6] = fd.soldOut ? 1 : 0;
    }
    return t;
  });
  var all2 = {};
  T27.forEach(function (it) {
    all2[it[0]] = it;
  });
  var path = st.tixPath;
  var DIN = ['cfri', 'csatb', 'csath', 'csatd', 'csunb'],
    GIVE = ['tools', 'student', 'plate', 'cup', 'coozie'];
  var PATHS = {
    weekend: [
      ['Pick your pass', 'Camping in the woods and every stage are included.', ['p4', 'p3', 'patron']],
      [
        'Teens & kids',
        'Teens 13–17 get a half-price 4-day pass with any ticketed adult. Kids 12 and under are free.',
        ['teen', 'child'],
      ],
      ['Upgrades', 'Arrive Wednesday with your 4-Day pass.', ['early']],
      [
        'Getting there',
        'Park at the Welcome Lot and walk in or take the free shuttle. Coming by MAX? Add a Shuttle Pass.',
        ['wpark', 'opark', 'shuttle', 'bike'],
      ],
      [
        'Sleeping in a vehicle?',
        'Tent camping in the woods is included with every weekend pass. Pick a spot by length: car up to 16′, camper van 16–26′, RV 26–36′. No hookups or generators; power add-ons available.',
        ['wcar', 'scar', 'wrv', 'wrvp', 'wvan', 'wvanp', 'svan', 'srv'],
      ],
      [
        'Feast in the Forest',
        'Five Curation meals pairing a Portland chef with a festival artist. Needs a pass for that day.',
        DIN,
      ],
      ['Give back & zero waste', 'Fund the student build program, and bring home a plate, cup and coozie.', GIVE],
    ],
    day: [
      ['Pick your days', 'Ages 13 and up. Day tickets don’t include camping.', ['d2', 'dthu', 'dfri', 'dsat', 'dsun']],
      ['Bringing kids?', 'Kids 12 and under are free with a ticketed adult.', ['child']],
      [
        'Parking',
        'Park at the Welcome Lot and walk in or take the free shuttle. Coming by MAX? Add a Shuttle Pass.',
        ['pthu', 'pfri', 'psat', 'psun', 'shuttle', 'bike'],
      ],
      ['Feast in the Forest', 'Five Curation meals. Needs a ticket for that day.', DIN],
      ['Give back & zero waste', 'Fund the student build program, and bring home a plate, cup and coozie.', GIVE],
    ],
  };
  var pathIds = function (pk) {
    var ids = {};
    PATHS[pk].forEach(function (g) {
      g[2].forEach(function (i) {
        ids[i] = true;
      });
    });
    return ids;
  };
  var choose = function (pk) {
    var ids = pathIds(pk),
      c = {};
    Object.keys(self.state.cart).forEach(function (k) {
      if (ids[k]) c[k] = self.state.cart[k];
    });
    self.setState({ tixPath: pk, cart: c, paid: false });
    self.toTop(0);
  };
  var setQ = function (id, q) {
    var c = Object.assign({}, self.state.cart);
    if (q <= 0) delete c[id];
    else c[id] = q;
    self.setState({ cart: c, paid: false });
  };
  var own = st.user ? { p4: 2 } : {};
  var adult4 = (cart.p4 || 0) + (own.p4 || 0) + (cart.patron || 0),
    weekendAdult = adult4 + (cart.p3 || 0),
    anyAdult =
      weekendAdult + (cart.d2 || 0) + (cart.dthu || 0) + (cart.dfri || 0) + (cart.dsat || 0) + (cart.dsun || 0);
  var hasSat = weekendAdult || cart.d2 || cart.dsat,
    hasSun = weekendAdult || cart.d2 || cart.dsun,
    hasFri = weekendAdult || cart.dfri;
  var NEED = {
    early: [cart.patron && !cart.p4 ? 'Included with Patron' : cart.p4 ? '' : 'For 4-Day Pass holders', 'p4'],
    up34: [cart.p3 ? '' : 'For 3-Day Pass holders', 'p3'],
    teen: [anyAdult ? '' : 'Needs a ticketed adult', 'p3'],
    child: [anyAdult ? '' : 'Free with any adult ticket', path === 'day' ? 'dsat' : 'p3'],
    wrvp: [cart.wrv ? '' : 'For a Willow RV spot', 'wrv'],
    wvanp: [cart.wvan ? '' : 'Willow van spots are sold out', ''],
    cfri: [hasFri ? '' : 'Needs a Friday ticket', path === 'day' ? 'dfri' : 'p3'],
    csatb: [hasSat ? '' : 'Needs a Saturday ticket', path === 'day' ? 'dsat' : 'p3'],
    csath: [hasSat ? '' : 'Needs a Saturday ticket', path === 'day' ? 'dsat' : 'p3'],
    csatd: [hasSat ? '' : 'Needs a Saturday ticket', path === 'day' ? 'dsat' : 'p3'],
    csunb: [hasSun ? '' : 'Needs a Sunday ticket', path === 'day' ? 'dsun' : 'p3'],
  };
  ['wcar', 'scar', 'wrv'].forEach(function (k) {
    NEED[k] = [weekendAdult ? '' : 'For weekend pass holders', 'p4'];
  });
  var BEFORE = [
    [
      'Is camping included?',
      'Yes. Tent camping in the woods comes with every 3-Day, 4-Day and Patron pass. Sleeping in a car, van or RV needs a vehicle spot. Day tickets don’t include camping.',
    ],
    [
      '3-Day or 4-Day?',
      'The 3-Day runs Friday to Sunday. The 4-Day adds Thursday, and only 4-Day holders can add Wednesday early arrival (+' +
        m27(pr27f('early')) +
        ' each) to claim a campsite first. You can upgrade a 3-Day later.',
    ],
    [
      'Can I bring my kids?',
      'Kids 12 and under are free with a ticketed adult. Teens 13–17 get a half-price 4-day pass with any ticketed adult. Coyote is the family neighborhood, with its own stage.',
    ],
    [
      'How do I get in?',
      'Drive to the Welcome Lot (add parking), check in from your car, drop your gear, then walk a mile through the woods or take the free shuttle. Coming by MAX? Add a Shuttle Pass. Biking? Reserve free bike parking.',
    ],
    [
      'How big is it?',
      'Pickathon is capped at 12,000. On the busiest day last year about 10,000 people were on the farm, spread across the neighborhoods and the woods.',
    ],
    [
      'Are there senior, student or military discounts?',
      'No. Every adult pays the same price, and prices are lowest early in the year. Kids 12 and under are free with a ticketed adult, and day tickets are the most affordable way to come for part of the weekend.',
    ],
    ['Are there payment plans?', planFaq],
    [
      'Can I work for a ticket?',
      'Yes. Work traders give about 16–24 hours of pre- or post-festival work in exchange for one adult weekend ticket. 18 and older; apply at worktrade.pickathon.com.',
    ],
    [
      'Can I get a refund?',
      'All sales are final, including for weather or lineup changes. See the full terms on pickathon.com.',
    ],
    [
      'Why does it cost what it does?',
      'Every stage is built by hand on the farm, most artists play twice, and camping, reusable dishes and free water are part of the weekend. It’s a small festival on purpose.',
    ],
  ];
  var VEH = ['wcar', 'scar', 'wrv', 'wrvp', 'wvan', 'wvanp', 'svan', 'srv'];
  var PL = path
    ? PATHS[path].filter(function (g) {
        return !(
          path === 'weekend' &&
          g[0] === 'Sleeping in a vehicle?' &&
          (st.tixSleep === 'tent' || st.tixSleep === 'hotel')
        );
      })
    : null;
  var setSleep = function (v) {
    return function () {
      var c = Object.assign({}, self.state.cart);
      if (v !== 'vehicle')
        VEH.forEach(function (k) {
          delete c[k];
        });
      self.setState({ tixSleep: v, cart: c });
    };
  };
  var SLEEP = [
    ['tent', 'In a tent in the woods', 'Free with your pass. Most people do this.'],
    ['vehicle', 'In a car, van or RV', 'Add a vehicle spot at Willow or South Camp.'],
    ['hotel', 'Off site', 'Hotel or home. Park and walk in each day.'],
  ];
  var groups = path
    ? PL.map(function (g, gi) {
        return {
          n: gi + 1,
          of: PL.length,
          t: g[0],
          x: g[1],
          hasSold: g[2].some(function (id) {
            return all2[id] && all2[id][6];
          }),
          soldLine:
            'Sold out: ' +
            g[2]
              .filter(function (id) {
                return all2[id] && all2[id][6];
              })
              .map(function (id) {
                return all2[id][1];
              })
              .join(', '),
          items: g[2]
            .filter(function (id) {
              return all2[id] && !all2[id][6];
            })
            .map(function (id) {
              var it = all2[id],
                q = cart[id] || 0,
                nd = NEED[id] || ['', ''],
                lk = it[6] ? '' : nd[0],
                fixId = nd[1];
              return {
                zero: !q,
                decStyle:
                  'width: 40px; height: 40px; border-radius: 999px; border: 1px solid #4A5544; background: transparent; color: #F2EDE3; font: inherit; font-size: 18px; cursor: pointer' +
                  (q ? '' : '; opacity: 0.35; cursor: default'),
                fix: function () {
                  if (!fixId) return;
                  var c = Object.assign({}, self.state.cart);
                  c[fixId] = (c[fixId] || 0) + 1;
                  self.setState({ cart: c, paid: false });
                },
                fixLabel: fixId
                  ? '+ Add the ' +
                    (/^(Thursday|Friday|Saturday|Sunday)$/.test(all2[fixId][1])
                      ? 'a ' + all2[fixId][1] + ' ticket'
                      : 'a ' + all2[fixId][1])
                  : '',
                fixable: !!lk && !!fixId && lk.indexOf('Included') < 0,
                name: it[1],
                when: it[2],
                desc: it[3],
                price: it[6] ? '' : it[4] ? money(it[4]) : 'Free',
                sold: !!it[6],
                locked: !!lk && !q,
                lockText: lk,
                can: !it[6] && (!lk || q > 0),
                qty: q,
                hasBadge: !!it[5],
                badge: it[5],
                inc: function () {
                  setQ(id, q + 1);
                },
                dec: function () {
                  setQ(id, q - 1);
                },
                style:
                  'display: flex; flex-direction: column; gap: 3px; padding: 16px; border-radius: 14px; ' +
                  (q
                    ? 'background: #24301F; border: 2px solid #9FCB8A'
                    : 'background: #1A2017; border: 1px solid #2A3125') +
                  (it[6] ? '; opacity: 0.55' : lk && !q ? '; opacity: 0.85' : ''),
              };
            }),
        };
      })
    : [];
  var lines = [],
    sub = 0,
    nItems = 0;
  Object.keys(cart).forEach(function (id) {
    var it = all2[id];
    if (!it) return;
    sub += it[4] * cart[id];
    nItems += cart[id];
    lines.push({
      q: cart[id],
      n: it[1],
      t: it[4] ? money(it[4] * cart[id]) : 'Free',
      rm: function () {
        setQ(id, 0);
      },
    });
  });
  var warn = [];
  if (cart.early && !cart.p4)
    warn.push({
      t: cart.patron
        ? 'The Patron Pass already includes Wednesday early arrival — no need to add it.'
        : 'Wednesday Early Arrival is for 4-Day Pass holders.',
    });
  if (cart.early && cart.p4 && cart.early > cart.p4) warn.push({ t: 'One Early Arrival per 4-Day Pass.' });
  if (cart.up34 && (!cart.p3 || cart.up34 > cart.p3)) warn.push({ t: 'One 3-to-4 Day Upgrade per 3-Day Pass.' });
  if (cart.teen && !anyAdult) warn.push({ t: 'The Teen Pass needs a ticketed adult.' });
  if (cart.child && !anyAdult) warn.push({ t: 'Child passes need a ticketed adult.' });
  if ((cart.wcar || cart.scar || cart.wrv) && !weekendAdult)
    warn.push({ t: 'Vehicle camping is for weekend pass holders.' });
  if (cart.wrvp && !cart.wrv) warn.push({ t: 'The RV power add-on needs a Willow RV spot.' });
  DIN.forEach(function (k) {
    if (cart[k] && NEED[k][0]) warn.push({ t: all2[k][1] + ': ' + NEED[k][0].toLowerCase() + '.' });
  });
  var fee = Math.round(sub * 5) / 100,
    ok = !!(lines.length && !warn.length);
  var isMain = function (g, gi) {
    return (
      (gi < 2 && g.t !== 'Sleeping in a vehicle?') || (g.t === 'Sleeping in a vehicle?' && st.tixSleep === 'vehicle')
    );
  };
  var gMain = groups.filter(isMain),
    gExtra = groups.filter(function (g, gi) {
      return !isMain(g, gi);
    });
  var xOnly = !!((st.user || SEA === 'fest') && st.tixExtras && path === 'weekend');
  if (xOnly) {
    gMain = groups.filter(function (g, gi) {
      return gi >= 2 && !(SEA === 'fest' && /upgrade/i.test(g.t || ''));
    });
    gExtra = [];
  }
  gMain.concat(gExtra).forEach(function (g, gi) {
    g.n = gi + 1;
    g.of = groups.length;
  });
  T27 = T27.filter(function (t) {
    return t[0] !== 'up34';
  });
  var byId27 = {};
  T27.forEach(function (t) {
    byId27[t[0]] = t;
  });
  var LCAMP = 'https://pickathon.com/info/camping/',
    LTRAV = 'https://pickathon.com/info/traveling-to-pickathon/';
  var segs = function (x) {
    return (typeof x === 'string' ? [x] : x).map(function (q) {
      return typeof q === 'string' ? { t: q, a: false, na: true, h: '' } : { t: q[0], h: q[1], a: true, na: false };
    });
  };
  var walk1 = [['Free shuttle and/or 1 mile walk/bike', LCAMP]];
  var INC = {
    p4: [
      'The Complete Arc: witness the full evolution of the festival from Thursday to Sunday night',
      'Built-in Comfort: access to architectural lounges, deep shade, and wellness programming',
      'Includes Walk-in Woods Camping (if you choose to stay) and continuous Parking Shuttle access',
      'Unlimited access to all stages, neighborhoods, and drinking water stations',
    ],
    p3: [
      'The Classic Weekend: perfect for those who need a Friday escape into the trees',
      'Admission for Friday, Saturday, and Sunday of the festival',
      'Includes Walk-in Woods Camping (if you choose to stay) and continuous Parking Shuttle access',
      'Unlimited access to all stages, neighborhoods, and drinking water stations during your stay',
    ],
    teen: [
      'Future Citizens: discounted 4-Day weekend access to ensure the next generation can join the family',
      'Requires adult accompaniment and matching adult pass',
      'Includes Walk-in Woods Camping (if you choose to stay) and continuous Parking Shuttle access',
    ],
    child: [
      'Kids are free citizens: no ticket fee required for children aged 12 and under',
      'Requires registration alongside a ticketed adult guardian pass',
      'Access to forest stages, kids activities, and family camping areas',
    ],
    early: [
      'Claim your favorite forest campsite a day early (Wednesday at 5:00 PM)',
      'Enjoy a quiet “test the magic” preview of the farm’s lights and soundscapes',
      'Note: Must be purchased in conjunction with a 4-Day Pass',
    ],
    patron: [
      'Don’t just watch the festival. Join the inner circle. Standard “VIP” usually means separation; the Patron Pass means connection. This is for those who want to support the festival’s mission while enjoying the ultimate backstage experience.',
      'The ultimate all-inclusive experience. Wednesday early entry included.',
      'Artist Village Access: Complimentary catering and beverages shared with the artists and crew.',
      'The Inside Track: Access to backstage hospitality at every stage and entry to exclusive “pop-up” performances.',
      'Ultimate Ease: Includes Wednesday Early Arrival and a dedicated Express Concierge for check-in.',
    ],
    wpark: ['One car/truck/van/motorcycle', walk1, 'This pass is good for the same days as your festival pass.'],
    opark: ['For vehicles 16′–24′ long', walk1],
    shuttle: ['One person, unlimited rides', '12 years old or older requires a pass'],
    bike: ['One bicycle parked onsite'],
    d2: [
      'The Weekend Warrior: catch Saturday night energy and Sunday recovery vibes in one package',
      'Admission for Saturday and Sunday of the festival (no camping included)',
      'Includes continuous Parking Shuttle access and unlimited stage access',
    ],
    pthu: ['One car/truck/van/motorcycle', walk1],
    pfri: ['One car/truck/van/motorcycle', walk1],
    psat: ['One car/truck/van/motorcycle', walk1],
    psun: ['One car/truck/van/motorcycle', walk1],
    wcar: ['Must fit within 16′×18′'],
    wvan: ['Between 16′–26′ long'],
    wvanp: ['One household outlet', 'No generators allowed'],
    wrv: ['Between 26′–36′ long'],
    wrvp: ['One 125V 30A RV outlet', 'No generators allowed'],
    scar: ['Must fit within 16′×18′', 'Across from festival entrance'],
    svan: ['Between 16′–26′ long', 'Across from festival entrance', 'Includes one household outlet'],
    srv: ['Between 26′–36′ long', 'Across from festival entrance', 'Includes one 125V 30A RV outlet'],
  };
  var OVR = {
    p4: ['4-Day Pass', 'Thu Aug 5 – Sun Aug 8'],
    p3: ['3-Day Pass', 'Fri Aug 6 – Sun Aug 8'],
    teen: ['Teen Pass', 'Ages 13–17'],
    child: ['Child Pass', 'Ages 12 & under'],
    early: ['Early Wednesday Entry', '4-Day Pass required'],
    patron: ['Patron Pass', 'All access'],
    wpark: ['Weekend Parking', 'Standard vehicle'],
    opark: ['Oversized Parking', 'Trucks, SUVs & vans'],
    shuttle: ['Weekend Shuttle', 'Round-trip from Portland'],
    bike: ['Bike Parking', 'Secure & staffed'],
    wcar: ['Car Camping', '16′×18′'],
    wvan: ['Camper Van', '16′–26′'],
    wvanp: ['Camper Van Power (15A)', 'Add-on'],
    wrv: ['RV Camping', '26′–36′'],
    wrvp: ['RV Power (30A)', 'Add-on'],
    scar: ['Car Camping', '16′×18′'],
    svan: ['Camper Van', '16′–26′'],
    srv: ['RV Camping', '26′–36′'],
    d2: ['2-Day Ticket', 'Sat Aug 7 + Sun Aug 8'],
    dthu: ['Thursday Ticket', 'Thu Aug 5 only'],
    dfri: ['Friday Ticket', 'Fri Aug 6 only'],
    dsat: ['Saturday Ticket', 'Sat Aug 7 only'],
    dsun: ['Sunday Ticket', 'Sun Aug 8 only'],
    pthu: ['Thursday Parking', 'Thu Aug 5 only'],
    pfri: ['Friday Parking', 'Fri Aug 6 only'],
    psat: ['Saturday Parking', 'Sat Aug 7 only'],
    psun: ['Sunday Parking', 'Sun Aug 8 only'],
    plate: ['Souvenir Plate', 'Pre-order'],
    cup: ['Souvenir Cup', 'Pre-order'],
    coozie: ['Cup Coozie', 'Pre-order'],
  };
  var incOpen = st.tixInc || {};
  var rowOf = function (k, first) {
    var t = byId27[k];
    if (!t) return null;
    var o = OVR[k] || [t[1], t[2]];
    var sold = o[2] === 'sold' ? true : o[2] === 'open' ? false : SEA !== 'off' && !!t[6];
    var inc = INC[k] || [];
    var on = !!incOpen[k];
    return {
      n: o[0],
      w: o[1],
      p: sold ? 'Sold out' : t[4] ? m27(fe27(t[4])) : o[2] === 'open' ? 'Price soon' : 'Free',
      pStyle:
        'flex: none; font-weight: 800; font-size: 17px; text-align: right; ' +
        (sold ? 'color: #B9B3A6' : 'color: #F2EDE3'),
      bt: first ? '0' : '1px solid #2A3125',
      hasInc: inc.length > 0,
      inc: inc.map(function (b) {
        return { segs: segs(b) };
      }),
      open: on,
      openA: on ? 'true' : 'false',
      chev: 'display: inline-block; transition: transform .15s; ' + (on ? 'transform: rotate(180deg)' : ''),
      toggle: function () {
        var m = Object.assign({}, self.state.tixInc || {});
        m[k] = !m[k];
        self.setState({ tixInc: m });
      },
    };
  };
  var grp = function (t, w, sx, ids) {
    var rows = ids
      .map(function (k, n) {
        return rowOf(k, n === 0 && !t);
      })
      .filter(Boolean);
    return { t: t, w: w, hasT: !!t, segs: segs(sx || ''), rows: rows };
  };
  var para = function (x, last) {
    return {
      segs: segs(x),
      style: 'margin: 0 0 ' + (last ? '0' : '10px') + '; color: #E6E0D3; font-size: 16px; line-height: 1.55',
    };
  };
  var sec = function (eye, title, intro, groups) {
    return {
      eye: eye,
      title: title,
      intro: intro.map(function (x, n) {
        return para(x, n === intro.length - 1);
      }),
      groups: groups,
    };
  };
  var closedSecs = [
    sec(
      'Passes',
      'Festival passes',
      [
        'Tent camping in the woods is included with every weekend pass. Open “What’s included” on any pass for the details.',
      ],
      [
        grp('', '', '', ['p4', 'p3', 'teen', 'child', 'early', 'patron']),
        grp(
          'Day tickets',
          'Ages 13 and up',
          'Just here for a day or two? Day tickets do not include camping. Add single-day parking if you’re driving.',
          ['d2', 'dthu', 'dfri', 'dsat', 'dsun']
        ),
      ]
    ),
    sec(
      'Getting there',
      'Parking & transportation',
      [
        'Getting here is easy. Driving? Grab a Weekend Parking Pass for our Welcome Lot, a mile from the gate. Free shuttles run all weekend between your car and the festival.',
        [
          'Getting dropped off? Uber, Lyft and friends are welcome at our drop-off zone. Biking or taking transit? Even better. Our ',
          ['Travel Guide', LTRAV],
          ' has maps, directions and tips for every way in.',
        ],
      ],
      [
        grp('Weekend', 'Parking & getting in', '', ['wpark', 'opark', 'shuttle', 'bike']),
        grp('Single day', 'Parking', 'Parking in the Welcome Lot for one day, to match your day ticket.', [
          'pthu',
          'pfri',
          'psat',
          'psun',
        ]),
      ]
    ),
    sec(
      'Staying there',
      'Camping & vehicle passes',
      [
        'Tent camping in the woods is included with every weekend pass. Want to sleep in your car, van or RV? Add a Vehicle Camping Pass below.',
      ],
      [
        grp(
          'Willow Camp',
          'The scenic retreat',
          [
            'Grassy meadows and shade trees, a half mile from the gate. ',
            ['Free shuttle, or walk or bike in', LCAMP],
            '. Add power if you need it.',
          ],
          ['wcar', 'wvan', 'wvanp', 'wrv', 'wrvp']
        ),
        grp(
          'South Camp',
          'The inner circle',
          'Right across from the festival entrance, close to the main stages. Power included.',
          ['scar', 'svan', 'srv']
        ),
      ]
    ),
    sec(
      'Dining',
      'Curation: Feast in the Forest',
      [
        'Our most beloved tradition: Portland’s top chefs and festival artists team up for a 1.5-hour, multi-course meal at a shared table hidden in the woods. Each seating is just 100 guests, so they go fast. You’ll need a festival pass for that day too.',
      ],
      [grp('', '', '', ['cfri', 'csatb', 'csath', 'csatd', 'csunb'])]
    ),
    sec(
      'Zero waste initiative',
      'Reusable dishware & cups',
      [
        'We ditched single-use plastic in 2010 and single-use dishes in 2011, a first for a major festival. Pre-order your own cup, plate and coozie and they’ll be waiting for you at the farm.',
      ],
      [grp('', '', '', ['plate', 'cup', 'coozie'])]
    ),
  ];
  var LTABS = [
    ['Passes', ['p4', 'p3', 'teen', 'child', 'early', 'patron']],
    ['Day', ['d2', 'dthu', 'dfri', 'dsat', 'dsun']],
    ['Getting there', ['wpark', 'opark', 'shuttle', 'bike', 'pthu', 'pfri', 'psat', 'psun']],
    ['Vehicle camping', ['wcar', 'wvan', 'wvanp', 'wrv', 'wrvp', 'scar', 'svan', 'srv']],
    ['Extras', ['cfri', 'csatb', 'csath', 'csatd', 'csunb', 'plate', 'cup', 'coozie', 'tools', 'student']],
  ];
  var lTab = st.tixTab || 'Passes',
    lFree = { child: 1, bike: 1 };
  var lRow = function (k) {
    var t = byId27[k];
    if (!t) return null;
    var o = OVR[k] || [t[1], t[2]];
    var so = o[2] === 'sold' ? true : o[2] === 'open' ? false : SEA !== 'off' && !!t[6];
    var inc0 =
      (INC[k] || []).filter(function (x) {
        return typeof x === 'string';
      })[0] || '';
    var nm = o[0];
    if (/^w(car|van|rv)/.test(k)) nm = 'Willow · ' + nm;
    else if (/^s(car|van|rv)/.test(k)) nm = 'South · ' + nm;
    var pr = t[4] ? m27(fe27(t[4])) : lFree[k] ? 'Free' : '';
    return {
      n: nm,
      w: o[1] || t[2] || '',
      x: t[3] || inc0,
      badge: t[5] || '',
      hasBadge: !!t[5],
      p: so ? 'Sold out' : pr,
      pStyle:
        'flex: none; font-weight: 800; font-size: 17px; text-align: right; ' +
        (so ? 'color: #B9B3A6' : 'color: #F2EDE3'),
    };
  };
  var listTabs = LTABS.map(function (T) {
    var on = T[0] === lTab;
    return {
      t: T[0],
      on: on ? 'true' : 'false',
      style:
        'flex: none; min-height: 44px; padding: 0 4px; margin-right: 22px; border: 0; border-bottom: 3px solid ' +
        (on ? '#F2B33D' : 'transparent') +
        '; background: transparent; font: inherit; font-weight: 800; cursor: pointer; color: ' +
        (on ? '#F2EDE3' : '#B9B3A6'),
      pick: function () {
        self.setState({ tixTab: T[0] });
      },
    };
  });
  var listRows = (LTABS.filter(function (T) {
    return T[0] === lTab;
  })[0] || LTABS[0])[1]
    .map(lRow)
    .filter(Boolean);
  out.tb = (function () {
    var tbWide = !phone && (st.vw || (typeof window !== 'undefined' ? window.innerWidth : 1300)) >= 1200;
    var B = Object.assign(
      {
        a4: 0,
        a3: 0,
        tn: 0,
        kd: 0,
        pt: 0,
        dp: 0,
        days: [],
        go: {},
        cars: 1,
        over: false,
        riders: 0,
        bikes: 1,
        sleep: 'tent',
        vlen: '',
        spot: '',
        vq: {},
        power: false,
        wed: false,
        meals: [],
        seats: 0,
        kit: 0,
        give: [],
        patAll: false,
        patOk: false,
      },
      st.tb || {}
    );
    if (typeof B.go !== 'object' || !B.go) B.go = {};
    if (typeof B.vq !== 'object' || !B.vq) B.vq = {};
    if (B.spot && !Object.keys(B.vq).length) {
      B.vq = {};
      B.vq[B.spot] = 1;
    }
    if (typeof B.dq !== 'object' || !B.dq) B.dq = {};
    if (
      !Object.keys(B.dq).some(function (k) {
        return B.dq[k] > 0;
      }) &&
      B.days &&
      B.days.length
    ) {
      B.dq = {};
      B.days.forEach(function (dd) {
        B.dq[dd] = Math.max(1, B.dp || 1);
      });
    }
    B.days = Object.keys(B.dq).filter(function (k) {
      return B.dq[k] > 0;
    });
    if (B.days.length)
      B.dp = Math.max.apply(
        null,
        B.days.map(function (k) {
          return B.dq[k];
        })
      );
    var upd = function (o) {
      var nb = Object.assign({}, B, o);
      if (('dp' in o || 'days' in o) && !('dq' in o)) nb.dq = {};
      if (!nb.a4) nb.wed = false;
      if (!(nb.a4 + nb.a3 + nb.pt + nb.dp + nb.tn + nb.kd)) {
        nb.meals = [];
        nb.kit = 0;
        nb.give = [];
        nb.wed = false;
        nb.go = {};
        nb.vq = {};
      }
      self.setState({ tb: nb, paid: false });
    };
    var P = function (id) {
        return all2[id] ? all2[id][4] : 0;
      },
      sold = function (id) {
        return !!(all2[id] && all2[id][6]);
      };
    var weekend = B.a4 + B.a3 + B.pt > 0,
      isDay = B.dp > 0;
    var adults = B.a4 + B.a3 + B.pt + (isDay ? B.dp : 0),
      people = adults + B.tn + B.kd,
      p13 = adults + B.tn;
    var DAYS = [
      ['dthu', 'Thu', ['pthu'], ['']],
      ['dfri', 'Fri', ['pfri'], ['cfri']],
      ['dsat', 'Sat', ['psat'], ['csatb', 'csath', 'csatd']],
      ['dsun', 'Sun', ['psun'], ['csunb']],
      ['d2', 'Sat + Sun', ['psat', 'psun'], ['csatb', 'csath', 'csatd', 'csunb']],
    ];
    if (SEA === 'fest') {
      var DIX = { dthu: 0, dfri: 1, dsat: 2, dsun: 3, d2: 2 };
      var tIx = Math.max(
        0,
        d.days
          .map(function (x) {
            return x.id;
          })
          .indexOf(st.day)
      );
      DAYS = DAYS.filter(function (D) {
        return DIX[D[0]] >= tIx;
      });
      if (tIx > 0 && DAYS.length) DAYS[0] = [DAYS[0][0], DAYS[0][1] + ' (today)', DAYS[0][2], DAYS[0][3]];
    }
    var q = {};
    var add = function (id, n) {
      if (n > 0 && all2[id]) q[id] = (q[id] || 0) + n;
    };
    var fixes = [],
      fixText = '';
    var dayTeens = !weekend && isDay;
    add('p4', B.a4);
    add('p3', B.a3);
    add('patron', B.pt + (B.pt && B.patAll ? B.tn + B.kd : 0));
    if (!(B.pt && B.patAll) && !dayTeens) {
      if (B.a3 > 0 && !B.a4) add('p3', B.tn);
      else add('teen', B.tn);
    }
    if (isDay)
      B.days.forEach(function (dd) {
        add(dd, (B.dq[dd] || B.dp) + (dayTeens ? B.tn : 0));
      });
    if (!(B.pt && B.patAll)) add('child', B.kd);
    if ((B.tn || B.kd) && !adults) {
      fixText = 'Teens and kids come with a ticketed adult. Add an adult pass above.';
      fixes =
        SEA === 'fest'
          ? [
              {
                t: 'Add an adult day ticket',
                go: function () {
                  upd({ dp: Math.max(1, B.dp || 0) });
                },
              },
            ]
          : [
              {
                t: 'Add a 4-Day adult (' + money(P('p4')) + ')',
                go: function () {
                  upd({ a4: 1 });
                },
              },
              {
                t: 'Add a 3-Day adult (' + money(P('p3')) + ')',
                go: function () {
                  upd({ a3: 1 });
                },
              },
            ];
    } else if (B.pt && (B.tn || B.kd) && !B.patAll && !B.patOk) {
      fixText = 'Going backstage? Everyone, kids too, needs a Patron Pass for those areas.';
      fixes = [
        {
          t: 'Make them Patron too (+' + money(P('patron') * (B.tn + B.kd) - P('teen') * B.tn) + ')',
          go: function () {
            upd({ patAll: true });
          },
        },
        {
          t: 'They’ll stay out front',
          go: function () {
            upd({ patOk: true });
          },
        },
      ];
    }
    if (isDay && !B.days.length) {
      fixText = fixText || 'Pick the days for your day tickets.';
    }
    var dayParks = [],
      dayDin = [];
    if (isDay)
      B.days.forEach(function (dd) {
        DAYS.forEach(function (D) {
          if (D[0] === dd) {
            dayParks = dayParks.concat(D[2]);
            dayDin = dayDin.concat(D[3]);
          }
        });
      });
    dayParks = dayParks.filter(function (x, i, a) {
      return a.indexOf(x) === i;
    });
    var VS = {
      car: [
        ['wcar', 'Willow Camp', 'Free shuttle, or a half-mile walk or bike to the gate.'],
        ['scar', 'South Camp', 'Right across from the main entrance.'],
      ],
      van: [
        ['wvan', 'Willow Camp', 'Camper van spot, 16–26′.'],
        ['svan', 'South Camp', 'Includes one household outlet.'],
      ],
      rv: [
        ['wrv', 'Willow Camp', 'RV spot, 26–36′.'],
        ['srv', 'South Camp', 'Includes one 125V 30A outlet.'],
      ],
    };
    var POW = { wrv: 'wrvp', wvan: 'wvanp' };
    var vqOk = {};
    Object.keys(B.vq).forEach(function (k) {
      var q = +B.vq[k] || 0;
      if (q > 0 && !sold(k)) vqOk[k] = q;
    });
    var vN = Object.keys(vqOk).reduce(function (a, k) {
      return a + vqOk[k];
    }, 0);
    var vCamp = weekend && B.sleep === 'vehicle' && vN > 0;
    if (vCamp)
      Object.keys(vqOk).forEach(function (k) {
        add(k, vqOk[k]);
        if (B.power && POW[k] && !sold(POW[k])) add(POW[k], vqOk[k]);
      });
    var G = B.go,
      anyGo = !!(G.drive || G.max || G.bike || G.drop);
    var riders = Math.max(1, Math.min(p13 || 1, B.riders || (G.drive ? Math.max(1, p13 - B.cars * 4) : p13) || 1));
    if (G.drive) {
      var pc = Math.max(0, B.cars - (vCamp ? vN : 0));
      if (weekend && !(isDay && B.park === 'days')) add(B.over ? 'opark' : 'wpark', pc);
      else
        dayParks.forEach(function (pk) {
          add(pk, pc);
        });
    }
    if (G.max) add('shuttle', riders);
    if (G.bike) add('bike', B.bikes);
    var n4 = B.a4;
    var dinners = weekend
      ? ['cfri', 'csatb', 'csath', 'csatd', 'csunb']
      : dayDin.filter(function (x, i, a) {
          return x && a.indexOf(x) === i;
        });
    var seats = Math.max(1, Math.min(20, B.seats || Math.min(2, adults + B.tn) || 1)),
      mealsOn = (B.meals || []).filter(function (m) {
        return dinners.indexOf(m) >= 0 && all2[m] && !sold(m);
      });
    if (adults + B.tn + B.kd > 0) {
      if (B.wed && n4 > 0) add('early', n4);
    }
    if (adults + B.tn + B.kd > 0)
      mealsOn.forEach(function (m) {
        add(m, seats);
      });
    if (adults + B.tn + B.kd > 0) {
      ['plate', 'cup', 'coozie'].forEach(function (k) {
        add(k, B.kit || 0);
      });
      (B.give || []).forEach(function (k) {
        add(k, 1);
      });
    }
    var lines = [],
      sub = 0,
      n = 0,
      KIT = { plate: 1, cup: 1, coozie: 1 };
    Object.keys(q).forEach(function (id) {
      var it = all2[id];
      sub += it[4] * q[id];
      n += KIT[id] && id !== 'plate' ? 0 : q[id];
      if (KIT[id]) {
        if (id === 'plate')
          lines.push({ q: q[id], n: 'Zero-waste set', t: money((P('plate') + P('cup') + P('coozie')) * q[id]) });
        return;
      }
      lines.push({
        q: q[id],
        n: id === 'child' ? 'Kids, 12 and under' : (/^c(fri|sat|sun)/.test(id) ? 'Curation · ' : '') + it[1],
        t: it[4] ? money(it[4] * q[id]) : 'Free',
      });
    });
    var passes = adults + B.tn + B.kd;
    var needSpot = weekend && B.sleep === 'vehicle' && !vCamp;
    var GIFT = { tools: 1, student: 1 },
      giftSub = 0;
    Object.keys(q).forEach(function (id) {
      if (GIFT[id]) giftSub += all2[id][4] * q[id];
    });
    var fee = Math.round((sub - giftSub) * 5) / 100,
      ready = passes > 0 && !fixes.length && !(isDay && !B.days.length) && !needSpot;
    var dayPP = 0;
    if (isDay)
      B.days.forEach(function (dd) {
        dayPP += P(dd);
      });
    var dqEven = B.days.every(function (k) {
      return B.dq[k] === B.dq[B.days[0]];
    });
    var swap = null;
    if (SEA !== 'fest' && isDay && !weekend && B.days.length && dqEven) {
      var hasThu = B.days.indexOf('dthu') >= 0;
      if (!hasThu && dayPP > P('p3')) swap = ['a3', 'p3', '3-Day Pass'];
      else if (dayPP > P('p4') || (hasThu && B.days.length >= 3)) swap = ['a4', 'p4', '4-Day Pass'];
    }
    var swapSave = swap ? dayPP - P(swap[1]) : 0;
    var curLen =
        B.len ||
        (B.a4 > 0 ? '4' : B.a3 > 0 ? '3' : isDay ? (B.days.length === 1 && B.days[0] === 'd2' ? 'sat' : 'one') : ''),
      adN = adults > 0 ? adults : Math.max(1, B.ad || 1);
    var plan = function (o) {
      var len = o.len !== undefined ? o.len : curLen,
        ad = o.ad !== undefined ? o.ad : adN,
        od = o.oneDay || (B.days[0] && B.days[0] !== 'd2' ? B.days[0] : '') || B.oneDay || '';
      var z = {
        len: len,
        ad: ad,
        oneDay: od,
        a4: 0,
        a3: 0,
        dp: 0,
        days: [],
        pt: 0,
        patAll: false,
        wed: len === '4' ? !!B.wed : false,
      };
      if (len === '4') z.a4 = ad;
      else if (len === '3') z.a3 = ad;
      else if (len === 'sat') {
        z.dp = ad;
        z.days = ['d2'];
      } else if (len === 'one') {
        z.dp = ad;
        z.days = od ? [od] : [];
      }
      if (len === 'sat' || len === 'one') {
        z.sleep = 'tent';
        z.vq = {};
        z.power = false;
      }
      if (!len) {
        z.ad = ad;
      }
      upd(z);
    };
    var opt = function (on) {
      return (
        'width: 100%; min-height: 56px; text-align: left; padding: 12px 16px; border-radius: 16px; font: inherit; cursor: pointer; color: ' +
        (on ? '#12160F' : '#F2EDE3') +
        '; background: ' +
        (on ? '#F2EDE3' : '#12160F') +
        '; border: ' +
        (on ? '2px solid #F2EDE3' : '1px solid #4A5544')
      );
    };
    var chipS = function (on) {
      return (
        'min-height: 44px; padding: 0 16px; border-radius: 999px; font: inherit; font-weight: 700; cursor: pointer; ' +
        (on
          ? 'background: #F2B33D; color: #12160F; border: 0'
          : 'background: transparent; color: #F2EDE3; border: 1px solid #727D6B')
      );
    };
    var step = function (k, d, lo, hi) {
      return function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        var o = {};
        o[k] = Math.max(lo, Math.min(hi, (B[k] || 0) + d));
        upd(o);
      };
    };
    var card = function (on) {
      return (
        'display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; border-radius: 16px; box-sizing: border-box; ' +
        (on
          ? 'background: #F2EDE3; color: #12160F; border: 2px solid #F2EDE3'
          : 'background: #12160F; color: #F2EDE3; border: 1px solid #4A5544')
      );
    };
    var stepS = function (on, dim) {
      return (
        'width: 44px; height: 44px; border-radius: 999px; font: inherit; font-size: 20px; font-weight: 800; cursor: pointer; background: transparent; border: 1.5px solid ' +
        (on ? '#12160F' : '#9FCB8A') +
        '; color: ' +
        (on ? '#12160F' : '#9FCB8A') +
        (dim ? '; opacity: 0.55' : '')
      );
    };
    var passCard = function (k, t, x, price, hi) {
      var v = B[k] || 0,
        on = v > 0;
      return {
        decDis: v <= 0,
        t: t,
        x: x,
        p: price,
        n: v,
        style: card(on),
        inc: step(k, 1, 0, hi || 12),
        dec: step(k, -1, 0, hi || 12),
        incS: stepS(on, v >= (hi || 12)),
        decS: stepS(on, v <= 0),
        lab: t,
      };
    };
    var miniSum = ['p4', 'p3', 'patron', 'teen', 'child', 'd2', 'dthu', 'dfri', 'dsat', 'dsun']
      .filter(function (id) {
        return q[id];
      })
      .map(function (id) {
        return q[id] + ' × ' + all2[id][1].replace(' Pass', '').replace(' Ticket', '').replace('Child', 'Kids');
      })
      .join(' · ');
    var prevEx = '';
    var buyNames = shufS(
      [
        'shakey-graves-2',
        'steve-earle',
        'marcos-valle',
        'built-to-spill-3',
        'sa-roc',
        'mary-halvorson',
        'widowspeak',
        'the-travelin-mccourys',
      ].filter(function (k) {
        return d.artists[k];
      }),
      'buy'
    )
      .slice(0, 3)
      .map(function (k) {
        return d.artists[k].n;
      });
    var nActs =
      (
        (
          d.lineups.filter(function (l) {
            return l.id === 'music';
          })[0] || { m: [] }
        ).m || []
      ).filter(function (k) {
        var a = d.artists[k];
        return a && !(!a.i && /, /.test(a.n));
      }).length || 85;
    var giftOn = !!B.gift,
      giftTo = B.giftTo || '',
      escH = function (s) {
        return String(s).replace(/[<>&]/g, function (c) {
          return { '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c];
        });
      };
    return {
      show: (saleOpen || (saleBefore && SEA === 'off')) && !xOnly && !st.tixList,
      isFest: SEA === 'fest',
      notFest: SEA !== 'fest',
      hasCampHint: !!st.tixCampFrom && !passes && !isDay,
      campHint: 'Start with a weekend pass. Your ' + st.tixCampFrom + ' Camp spot is in step 2.',
      buyActs: nActs + ' bands',
      buyNames: buyNames.length === 3 ? buyNames[0] + ', ' + buyNames[1] + ' and ' + buyNames[2] : buyNames.join(', '),
      buyMore: nav('lineup'),
      buyMoreL: 'See who else played →',
      giftShow: SEA !== 'fest',
      gift: giftOn,
      giftT: function () {
        upd({ gift: !giftOn });
      },
      giftTo: giftTo,
      giftIn: function (e) {
        upd({ giftTo: e && e.target ? e.target.value : '' });
      },
      giftNote:
        'After checkout you get a card to print and hand over' +
        (giftTo ? ' to ' + giftTo : '') +
        '. The passes stay in your My Pickathon until you send them on.',
      giftPrint: function () {
        try {
          var w = window.open('', '_blank');
          if (!w) return;
          var who = giftTo || 'You';
          w.document.write(
            '<!doctype html><title>Pickathon gift</title><body style="margin:0;font-family:Georgia,serif;background:#12160F;color:#F2EDE3;display:flex;align-items:center;justify-content:center;min-height:100vh"><div style="max-width:560px;margin:24px;padding:48px;border:2px solid #F2B33D;border-radius:24px;text-align:center"><p style="letter-spacing:.2em;font-size:13px;color:#F2B33D;margin:0 0 18px">PICKATHON 2027 · AUG 5–8 · PENDARVIS FARM</p><h1 style="font-size:40px;line-height:1.1;margin:0 0 12px;font-weight:800">' +
              escH(who) +
              ', you’re going to Pickathon.</h1><p style="font-size:18px;color:#CFC9BC;margin:0 0 20px">' +
              escH(miniSum) +
              '</p><p style="font-size:16px;line-height:1.5;margin:0 0 24px">Four days in the woods, camping included, and ' +
              nActs +
              ' bands you mostly haven’t heard of yet. Your pass is waiting in My Pickathon.</p><p style="font-size:14px;color:#9FCB8A;margin:0">From ____________________</p></div><script>setTimeout(function(){window.print()},400)<\/script></body>'
          );
          w.document.close();
        } catch (e) {}
      },
      tierLine:
        SEA === 'fest'
          ? 'This weekend: day tickets, parking and add-ons'
          : inHoliday
            ? RH.name + ' prices · going up without notice'
            : tierName + ' pricing · goes up without notice' + (TIX.plans ? ' · payment plans available' : ''),
      passGrid: 'display: grid; gap: 10px; grid-template-columns: ' + (phone ? '1fr' : 'repeat(2, minmax(0, 1fr))'),
      passes: (SEA === 'fest'
        ? []
        : [
            passCard('a4', '4-Day Pass', 'Thu–Sun · camp in the woods · adults 18+', money(P('p4'))),
            passCard('a3', '3-Day Pass', 'Fri–Sun · camp in the woods · adults 18+', money(P('p3'))),
            passCard(
              'tn',
              'Teen Pass',
              '13–17 · all 4 days at half price with any ticketed adult. On a day trip, teens get day tickets.',
              money(P('teen'))
            ),
          ]
      ).concat([passCard('kd', 'Kids', '12 and under · free with any ticketed adult', 'Free')]),
      dayCard: Object.assign(
        passCard(
          'dp',
          'Day tickets',
          'No camping · sleep at home · 13 and up',
          'From ' +
            money(
              Math.min.apply(
                null,
                DAYS.filter(function (D) {
                  return D[0] !== 'd2';
                })
                  .map(function (D) {
                    return P(D[0]);
                  })
                  .concat([P('dsun')])
              )
            )
        ),
        {
          inc: function (e) {
            if (e && e.stopPropagation) e.stopPropagation();
            upd({ dayOpen: true });
          },
        }
      ),
      isDay: isDay,
      dayChips: DAYS.map(function (D) {
        var v = B.dq[D[0]] || 0,
          on = v > 0;
        var setD = function (dl) {
          return function (e) {
            if (e && e.stopPropagation) e.stopPropagation();
            var dq = Object.assign({}, B.dq);
            var nv = Math.max(0, Math.min(12, (dq[D[0]] || 0) + dl));
            if (nv) dq[D[0]] = nv;
            else delete dq[D[0]];
            var ks = Object.keys(dq);
            upd({
              dq: dq,
              days: ks,
              dp: ks.length
                ? Math.max.apply(
                    null,
                    ks.map(function (k) {
                      return dq[k];
                    })
                  )
                : 0,
              dayOpen: true,
            });
          };
        };
        return {
          t: D[1] + ' · ' + money(P(D[0])),
          n: v,
          dec: setD(-1),
          inc: setD(1),
          decS: stepS(false, v <= 0),
          incS: stepS(false, v >= 12),
          style:
            'display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 8px 8px 14px; border-radius: 14px; box-sizing: border-box; ' +
            (on
              ? 'background: #12160F; color: #F2EDE3; border: 2px solid #12160F'
              : 'background: transparent; color: #12160F; border: 1.5px solid #12160F'),
        };
      }),
      showDays: isDay || !!B.dayOpen,
      dayOpenNo: !(isDay || B.dayOpen),
      dayOpenYes: !!(isDay || B.dayOpen),
      dayTotalT: (function () {
        var t = 0;
        B.days.forEach(function (k) {
          t += B.dq[k];
        });
        return t + (t === 1 ? ' ticket' : ' tickets');
      })(),
      parkChoice: !!G.drive && weekend && isDay,
      parkOpts: [
        ['weekend', 'Weekend parking'],
        ['days', 'Just my day-ticket days'],
      ].map(function (o) {
        var on = (B.park === 'days') === (o[0] === 'days');
        return {
          t: o[1],
          on: on ? 'true' : 'false',
          style: chipS(on),
          pick: function () {
            upd({ park: o[0] });
          },
        };
      }),
      dayTip:
        SEA === 'fest'
          ? 'Show the ticket on your phone at the gate. Kids 12 and under are free with you.'
          : 'Tip: a 3-Day pass with camping is only ' + money(P('p3') - P('d2')) + ' more than Saturday + Sunday.',
      hasFix: !!fixText,
      fixText: fixText,
      fixes: fixes,
      patCard: passCard(
        'pt',
        'Patron Pass',
        'All four days, plus backstage hospitality, a dedicated concierge and early entry. Very limited.',
        money(P('patron')) + ' per person',
        8
      ),
      patOn: B.pt > 0,
      q1: [
        ['4', '4 days', 'Thu–Sun · camping' + (P('p4') > 0 ? ' · ' + money(P('p4')) : '')],
        ['3', '3 days', 'Fri–Sun · camping' + (P('p3') > 0 ? ' · ' + money(P('p3')) : '')],
        ['sat', 'Sat + Sun', 'No camping' + (P('d2') > 0 ? ' · ' + money(P('d2')) : '')],
        ['one', 'One day', 'Pick the day'],
      ].map(function (Cx) {
        var on = curLen === Cx[0];
        return {
          t: Cx[1],
          x: Cx[2],
          on: on ? 'true' : 'false',
          style: opt(on),
          pick: function () {
            plan({ len: Cx[0] });
          },
        };
      }),
      q1Day: curLen === 'one',
      oneDays: [
        ['dthu', 'Thu'],
        ['dfri', 'Fri'],
        ['dsat', 'Sat'],
        ['dsun', 'Sun'],
      ].map(function (Cx) {
        var on = (B.days[0] || '') === Cx[0];
        return {
          t: Cx[1] + ' · ' + money(P(Cx[0])),
          on: on ? 'true' : 'false',
          style: chipS(on),
          pick: function () {
            plan({ len: 'one', oneDay: Cx[0] });
          },
        };
      }),
      who: [
        {
          t: 'Adults',
          x: 'Ages 18 and up',
          n: adN,
          lab: 'adult',
          dec: function () {
            plan({ ad: Math.max(1, adN - 1) });
          },
          inc: function () {
            plan({ ad: Math.min(12, adN + 1) });
          },
          decOff: adN <= 1 ? 'true' : 'false',
          decS: stepS(false, adN <= 1),
          incS: stepS(false, adN >= 12),
        },
        {
          t: 'Teens',
          x:
            curLen === '4'
              ? 'Ages 13–17 · half price, 4-Day only'
              : curLen
                ? 'Ages 13–17 · same ticket as adults'
                : 'Ages 13–17',
          n: B.tn,
          lab: 'teen',
          dec: step('tn', -1, 0, 12),
          inc: step('tn', 1, 0, 12),
          decOff: B.tn <= 0 ? 'true' : 'false',
          decS: stepS(false, B.tn <= 0),
          incS: stepS(false, B.tn >= 12),
        },
        {
          t: 'Kids',
          x: 'Ages 12 and under · free',
          n: B.kd,
          lab: 'kid',
          dec: step('kd', -1, 0, 12),
          inc: step('kd', 1, 0, 12),
          decOff: B.kd <= 0 ? 'true' : 'false',
          decS: stepS(false, B.kd <= 0),
          incS: stepS(false, B.kd >= 12),
        },
      ],
      step2: passes > 0,
      step3: passes > 0 && !(isDay && !weekend && B.days.length === 1 && B.days[0] !== 'd2'),
      gos: [
        ['drive', 'Drive', weekend ? 'Weekend parking ' + money(P('wpark')) + ' a car' : 'Parking for your days'],
        ['max', 'MAX + shuttle', 'Shuttle pass ' + money(P('shuttle')) + ' each'],
        ['bike', 'Bike', 'Free, staffed bike parking'],
        ['drop', 'Dropped off', 'Rideshare or a ride'],
      ]
        .map(function (Gx) {
          var on = !!G[Gx[0]];
          return {
            t: (on ? '✓ ' : '') + Gx[1],
            x: Gx[2],
            on: on ? 'true' : 'false',
            style: opt(on),
            pick: function () {
              var g2 = Object.assign({}, G);
              g2[Gx[0]] = !on;
              upd({ go: g2, unsure: false });
            },
          };
        })
        .concat([
          {
            t: (!anyGo ? '✓ ' : '') + 'Not sure yet',
            x: 'Parking and shuttle passes are sold on their own, so you can add one later.',
            on: !anyGo ? 'true' : 'false',
            style: opt(!anyGo) + '; grid-column: 1 / -1',
            pick: function () {
              upd({ go: {}, unsure: true });
            },
          },
        ]),
      goHint: 'Pick all that apply. Some driving, some on the shuttle? Choose both.',
      unsureNote: !anyGo && ready,
      howGo: function () {
        self.go('page', { p: 'traveling-to-pickathon' });
      },
      srcNote: 'Prices: ' + (saleBefore ? RH.name + ', opens ' + RH.whenS + '.' : tierName + '.'),
      isDrive: !!G.drive,
      isMax: !!G.max,
      isBike: !!G.bike,
      cars: B.cars,
      carInc: step('cars', 1, 1, 6),
      carDec: step('cars', -1, 1, 6),
      over: B.over,
      overT: function () {
        upd({ over: !B.over });
      },
      riders: riders,
      riderInc: function () {
        upd({ riders: Math.min(p13 || 1, riders + 1) });
      },
      riderDec: function () {
        upd({ riders: Math.max(1, riders - 1) });
      },
      bikes: B.bikes,
      bikeInc: step('bikes', 1, 1, 12),
      bikeDec: step('bikes', -1, 1, 12),
      vNote:
        vCamp && G.drive
          ? '' +
            (vN > 1
              ? 'Your camping vehicles park at their campsites, so they don’t need Welcome Lot parking.'
              : 'Your camping vehicle parks at its campsite, so it doesn’t need Welcome Lot parking.')
          : '',
      hasVNote: vCamp && !!G.drive,
      isWeekend: weekend,
      q3Show: passes > 0,
      q3Day: !weekend && isDay,
      sleeps: [
        ['tent', 'Tent in the woods', 'Included'],
        ['wcar', 'Car camp, Willow', money(P('wcar'))],
        ['scar', 'Car camp, South', money(P('scar'))],
        ['wrv', 'RV, Willow', money(P('wrv'))],
      ].map(function (Gx) {
        var isT = Gx[0] === 'tent',
          so = !isT && sold(Gx[0]),
          on = isT ? B.sleep === 'tent' : !!vqOk[Gx[0]];
        return {
          t: Gx[1],
          x: so ? 'Sold out' : Gx[2],
          sold: so,
          on: on ? 'true' : 'false',
          style: opt(on) + (so ? '; opacity: 0.4; cursor: default' : ''),
          pick: function () {
            if (so) return;
            if (isT) {
              upd({ sleep: 'tent', vq: {}, power: false });
              return;
            }
            var nv = {};
            nv[Gx[0]] = 1;
            upd({
              sleep: 'vehicle',
              vlen: Gx[0] === 'wrv' ? 'rv' : 'car',
              vq: nv,
              power: false,
              unsure: false,
              go: Object.assign({}, B.go, { drive: true, drop: false }),
            });
          },
        };
      }),
      vqKey: Object.keys(vqOk)[0] || '',
      vqN: String(vN),
      vqBtn: stepS(false, false),
      vqDec: function () {
        var k = Object.keys(vqOk)[0];
        if (!k) return;
        var nv = Object.assign({}, B.vq);
        nv[k] = Math.max(1, vqOk[k] - 1);
        upd({ vq: nv });
      },
      vqInc: function () {
        var k = Object.keys(vqOk)[0];
        if (!k) return;
        var nv = Object.assign({}, B.vq);
        nv[k] = Math.min(6, vqOk[k] + 1);
        upd({ vq: nv });
      },
      isVeh: weekend && B.sleep === 'vehicle',
      isHotel: weekend && B.sleep === 'hotel',
      goLodging: openP('lodging'),
      vlens: [
        ['car', 'Car, up to 16′'],
        ['van', 'Camper van, 16–26′'],
        ['rv', 'RV, 26–36′'],
      ].map(function (V) {
        var on = B.vlen === V[0];
        return {
          t: V[1],
          on: on ? 'true' : 'false',
          style: chipS(on),
          pick: function () {
            var o = { vlen: V[0] };
            if (!vN) {
              var first = (VS[V[0]].filter(function (x) {
                return !sold(x[0]);
              })[0] || [''])[0];
              if (first) {
                o.vq = {};
                o.vq[first] = 1;
              }
            }
            upd(o);
          },
        };
      }),
      spots: (VS[B.vlen] || []).map(function (V) {
        var so = sold(V[0]),
          q = so ? 0 : +B.vq[V[0]] || 0,
          on = q > 0;
        var setQ = function (d) {
          return function () {
            if (so) return;
            var nv = Object.assign({}, B.vq);
            nv[V[0]] = Math.max(0, Math.min(6, q + d));
            if (!nv[V[0]]) delete nv[V[0]];
            var o2 = { vq: nv };
            if (d > 0 && !(B.go && B.go.drive)) o2.go = Object.assign({}, B.go, { drive: true, drop: false });
            upd(o2);
          };
        };
        return {
          t: V[1],
          x: so ? 'Sold out' : V[2],
          p: so ? '' : money(P(V[0])) + ' each',
          sold: so,
          q: String(q),
          dec: setQ(-1),
          inc: setQ(1),
          lab: V[1] + ' ' + (B.vlen === 'car' ? 'car' : B.vlen === 'van' ? 'van' : 'RV') + ' spot',
          decS: so || q <= 0 ? 'opacity: 0.35; cursor: default' : '',
          incS: so || q >= 6 ? 'opacity: 0.35; cursor: default' : '',
          style:
            'display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; border-radius: 14px; box-sizing: border-box; color: ' +
            (on ? '#12160F' : '#F2EDE3') +
            '; background: ' +
            (on ? '#F2EDE3' : '#12160F') +
            '; border: 1px solid ' +
            (on ? '#F2EDE3' : '#4A5544') +
            (so ? '; opacity: 0.45' : ''),
          btn:
            'width: 38px; height: 38px; border-radius: 999px; border: 1.5px solid ' +
            (on ? '#12160F' : '#9FCB8A') +
            '; background: transparent; color: ' +
            (on ? '#12160F' : '#9FCB8A') +
            '; font: inherit; font-size: 20px; font-weight: 800; cursor: pointer; flex: none',
        };
      }),
      vSum: vN
        ? vN +
          (vN === 1 ? ' camping spot' : ' camping spots') +
          ': ' +
          Object.keys(vqOk)
            .map(function (k) {
              var nm =
                {
                  wcar: 'Willow car',
                  scar: 'South car',
                  wvan: 'Willow van',
                  svan: 'South van',
                  wrv: 'Willow RV',
                  srv: 'South RV',
                }[k] || k;
              return vqOk[k] + ' × ' + nm;
            })
            .join(', ') +
          '. Bringing a different size too? Switch the length above and add it.'
        : '',
      hasVSum: weekend && B.sleep === 'vehicle' && vN > 0,
      hasPower: Object.keys(vqOk).some(function (k) {
        return POW[k] && !sold(POW[k]);
      }),
      power: !!B.power,
      powerT: function () {
        upd({ power: !B.power });
      },
      powerLabel: (function () {
        var k = Object.keys(vqOk).filter(function (k) {
          return POW[k];
        })[0];
        return k
          ? 'Add power to your Willow ' +
              (k === 'wrv' ? 'RV' : 'van') +
              (Object.keys(vqOk).filter(function (x) {
                return POW[x];
              }).length > 1
                ? ' and van'
                : '') +
              ' spots (' +
              money(P(POW[k])) +
              ' each)'
          : '';
      })(),
      addGrid: 'display: grid; gap: 12px; grid-template-columns: ' + (phone ? '1fr' : 'repeat(2, minmax(0, 1fr))'),
      hasWed: curLen === '4' && !!all2.early,
      wedOn: B.wed ? 'true' : 'false',
      wedP: money(P('early')) + ' each',
      wedL: B.wed ? '✓ Wednesday Early Arrival' : 'Add Wednesday Early Arrival',
      wedT: function () {
        upd({ wed: !B.wed });
      },
      wedS: chipS(!!B.wed) + '; align-self: flex-start',
      hasMeals: dinners.length > 0,
      mealP: money(P('cfri')),
      mealAny: mealsOn.length > 0,
      mealSum:
        mealsOn.length +
        (mealsOn.length === 1 ? ' meal' : ' meals') +
        ' × ' +
        seats +
        (seats === 1 ? ' seat' : ' seats') +
        ' = ' +
        money(mealsOn.length * seats * P('cfri')),
      meals: dinners
        .filter(function (m) {
          return all2[m];
        })
        .map(function (m) {
          var on = mealsOn.indexOf(m) >= 0,
            so = sold(m);
          var nm = all2[m][1].replace('Saturday', 'Sat').replace('Sunday', 'Sun').replace('Friday', 'Fri');
          return {
            t: so ? nm + ' · sold out' : (on ? '✓ ' : '') + nm,
            on: on ? 'true' : 'false',
            style: chipS(on) + (so ? '; opacity: 0.4' : ''),
            pick: function () {
              if (so) return;
              var a = (B.meals || []).slice(),
                ix = a.indexOf(m);
              if (ix >= 0) a.splice(ix, 1);
              else a.push(m);
              upd({ meals: a, seats: seats });
            },
          };
        }),
      seats: seats,
      seatInc: function () {
        upd({ seats: Math.min(20, seats + 1) });
      },
      seatDec: function () {
        upd({ seats: Math.max(1, seats - 1) });
      },
      seatDecDim: seats <= 1 ? 'opacity: 0.35' : '',
      seatIncDim: seats >= 20 ? 'opacity: 0.35' : '',
      kit: B.kit || 0,
      kitP: money(P('plate') + P('cup') + P('coozie')) + ' a set',
      kitInc: function () {
        upd({ kit: Math.min(20, (B.kit || 0) + 1) });
      },
      kitDec: function () {
        upd({ kit: Math.max(0, (B.kit || 0) - 1) });
      },
      kitDecOff: B.kit || 0 ? 'false' : 'true',
      kitDecDim: B.kit || 0 ? '' : 'opacity: 0.35',
      kitIncDim: '',
      gives: [
        ['tools', 'Fund the tools'],
        ['student', 'Sponsor a student'],
      ]
        .filter(function (g) {
          return all2[g[0]];
        })
        .map(function (g) {
          var on = (B.give || []).indexOf(g[0]) >= 0;
          return {
            t: (on ? '✓ ' : '') + g[1] + ' · ' + money(P(g[0])) + ' · no fee',
            on: on ? 'true' : 'false',
            style: chipS(on),
            pick: function () {
              var a = (B.give || []).slice(),
                ix = a.indexOf(g[0]);
              if (ix >= 0) a.splice(ix, 1);
              else a.push(g[0]);
              upd({ give: a });
            },
          };
        }),
      lines: lines,
      empty: !lines.length,
      fee: money(fee),
      total: (passes && !ready ? 'from ' : '') + money(sub + fee),
      hasPlan: TIX.plans && sub > TIX.planMin && ready,
      plan: planLine(sub + fee),
      disabled: !ready,
      pay: function () {
        if (ready) self.setState({ paid: true });
      },
      paid: !!st.paid && ready,
      payLabel: ready
        ? saleOpen
          ? 'Buy these passes'
          : 'Remind me when it opens'
        : !passes
          ? 'Add a pass to start'
          : isDay && !B.days.length
            ? 'Pick your days'
            : fixes.length
              ? 'Choose an option above'
              : needSpot
                ? 'Pick a camping spot'
                : 'Finish above',
      next: function () {
        if (ready && !saleOpen) {
          try {
            var nf = document.getElementById('pk-notify');
            if (nf) nf.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } catch (e) {}
          return;
        }
        if (ready) {
          if (window.__pkCheckout) {
            window.__pkCheckout.open({
              lines: lines.map(function (l) {
                return { q: l.q, n: l.n, t: l.t };
              }),
              fee: money(fee),
              total: money(sub + fee),
              totalNum: Math.round((sub + fee) * 100) / 100,
              hasPlan: TIX.plans && sub > TIX.planMin && ready,
              plan: planLine(sub + fee),
            });
            return;
          }
          self.setState({ paid: true });
          setTimeout(function () {
            try {
              var el = document.querySelector('aside[aria-label="Your order"]');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } catch (e) {}
          }, 60);
          return;
        }
        var id = !passes || fixes.length || (isDay && !B.days.length) ? 'pk-tb-1' : 'pk-tb-2';
        try {
          var el = document.getElementById(id);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            var hd = el.querySelector('h2');
            if (hd) {
              hd.setAttribute('tabindex', '-1');
              hd.focus({ preventScroll: true });
            }
          }
          var say = document.getElementById('pk-say');
          if (!say) {
            say = document.createElement('p');
            say.id = 'pk-say';
            say.className = 'pk-sr';
            say.setAttribute('role', 'status');
            document.body.appendChild(say);
          }
          var need = !passes
            ? 'Add a pass to start.'
            : isDay && !B.days.length
              ? 'Pick your day.'
              : fixes.length
                ? 'Choose one of the options shown.'
                : needSpot
                  ? 'Pick a camping spot.'
                  : 'Finish the step above.';
          say.textContent = '';
          setTimeout(function () {
            say.textContent = 'Not ready to buy yet. ' + need;
          }, 60);
        } catch (e) {}
      },
      needSpot: needSpot,
      spotNote: needSpot
        ? B.vlen &&
          !(VS[B.vlen] || []).some(function (x) {
            return !sold(x[0]);
          })
          ? 'Those spots are sold out. Try another length, or tent camping (included).'
          : 'Pick a length and add a spot, or switch to tent camping.'
        : '',
      hasSwap: !!swap,
      swapT: swap
        ? 'A ' + swap[2] + ' costs ' + money(swapSave) + ' less per person than these days, and camping is included.'
        : '',
      swapGo: function () {
        if (!swap) return;
        var o = { dp: 0, days: [] };
        o[swap[0]] = (B[swap[0]] || 0) + B.dp;
        upd(o);
      },
      swapL: swap ? 'Switch to the ' + swap[2] : '',
      sayTotal: lines.length
        ? lines
            .map(function (l) {
              return l.q + ' ' + l.n;
            })
            .join(', ') +
          '. Total ' +
          (passes && !ready ? 'from ' : '') +
          money(sub + fee) +
          '.'
        : '',
      payCls: ready ? 'pk-cta pri pk-tb-buy' : 'pk-tb-wait',
      barCls: ready ? 'pk-cta pri pk-tb-buy' : 'pk-tb-wait', // on-sale fix 2: a finished order gets the one primary button look
      payStyle:
        'width: 100%; min-height: 52px; margin-top: 14px; border-radius: 999px; border: 0; font: inherit; font-size: 16px; font-weight: 800; cursor: pointer; ' +
        (ready
          ? 'background: #F2B33D; color: #12160F; border: 0'
          : 'background: transparent; color: #F2EDE3; border: 1.5px solid #F2EDE3'),
      cartStyle:
        'scroll-margin-top: 90px; min-width: 0; ' +
        (tbWide && lines.length <= 7 ? 'position: sticky; top: 96px; ' : '') +
        'background: #1A2017; border: 1px solid #2A3125; border-radius: 18px; padding: 20px; box-sizing: border-box',
      firstTop: SEA !== 'fest' && tbWide,
      firstBot: SEA !== 'fest' && !tbWide,
      wrapS: tbWide
        ? 'display: grid; gap: 24px; grid-template-columns: minmax(0, 1fr) 360px; align-items: start; margin: 14px 0 24px'
        : 'display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); max-width: 1080px; margin: 14px 0 0',
      showBar: lines.length > 0 && !tbWide,
      barOpen: !!st.tbOpen && !phone,
      barOpenS: st.tbOpen ? 'true' : 'false',
      barT: function () {
        if (phone) {
          try {
            var el = document.getElementById('pk-tb-order');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } catch (e) {}
          return;
        }
        self.setState({ tbOpen: !st.tbOpen });
      },
      barTog: phone ? 'See order ↓' : st.tbOpen ? 'Hide order ▾' : 'See order ▴',
      barWrap:
        'position: sticky; bottom: 0; z-index: 4; box-sizing: border-box; padding: 10px 16px; background: #0C0F0A; border-top: 1px solid #2A3125; box-shadow: 0 -6px 18px rgba(0,0,0,0.35); ' +
        (phone
          ? 'margin: 0 -16px'
          : 'max-width: 1080px; margin: 16px 0 0; border: 1px solid #2A3125; border-radius: 16px 16px 0 0; padding: 12px 20px'),
      barCount: n + (n === 1 ? ' item' : ' items') + ' · incl. fee',
      barBg: ready ? '#F2B33D' : '#F2EDE3',
      barLabel: ready
        ? saleOpen
          ? 'Buy'
          : 'Remind me'
        : phone && passes
          ? 'Next step'
          : !passes
            ? 'Add a pass'
            : isDay && !B.days.length
              ? 'Pick your days ↑'
              : fixes.length
                ? 'Choose an option ↑'
                : needSpot
                  ? 'Pick a spot ↑'
                  : 'Finish ↑',
    };
  })();
  out.tix = {
    listView: !!st.tixList && SEA !== 'fest',
    openList: function () {
      self.setState({ tixList: true });
      try {
        window.scrollTo(0, 0);
      } catch (e) {}
    },
    listBack: function () {
      self.setState({ tixList: false });
      try {
        window.scrollTo(0, 0);
      } catch (e) {}
    },
    listLine: 'Tent camping comes with every 3- and 4-day pass. Kids 12 and under are free.',
    listTabs: listTabs,
    listRows: listRows,
    preSale: !saleOpen && saleBefore,
    saleFrom: RH.name + ' prices, from ' + RH.whenS,
    ckPad: phone && !st.ckChoice ? 'height: 120px' : 'height: 0',
    pricesHidden: !saleOpen && saleBefore && !st.tixPrices,
    pricesShown: !(!saleOpen && saleBefore && !st.tixPrices),
    p3: m27(pr27f('p3')),
    p4: m27(pr27f('p4')),
    showPrices: function () {
      self.setState({ tixPrices: true });
    },
    closedSecs: closedSecs,
    closed: !saleOpen && !(st.tixList && SEA !== 'fest'),
    closedHead: saleBefore ? 'The ' + RH.name + ' begins ' + RH.whenFull : '2027 passes are back on sale soon',
    closedText: saleBefore
      ? 'Tickets will be available at the prices below for a limited time, so act fast. Plus, stay tuned for the lineup announcement in early 2027.'
      : 'Passes are back on sale soon. Stay tuned for the lineup announcement in early 2027.',
    closedCta: saleBefore
      ? 'Plan your order below. Sign up and we’ll remind you when it opens.'
      : 'Sign up for a reminder so you’re ready when passes are back.',
    xOnly: xOnly,
    xHead: SEA === 'fest' ? 'Add vehicle camping or parking' : 'Add to your 2 passes',
    xSub:
      SEA === 'fest'
        ? 'Already have a weekend pass? Add a Willow or South Camp spot, power, or parking for the rest of the weekend.'
        : 'Early arrival, upgrades, parking, vehicle camping, Curation dinners and more. Your passes already count, so nothing is locked.',
    hasOwn: (!!st.user || SEA === 'fest') && !xOnly && saleOpen,
    ownLabel:
      SEA === 'fest' && !st.user
        ? 'Have a weekend pass? Add vehicle camping or parking →'
        : st.user
          ? xOnly
            ? 'Need more passes for friends? Add passes →'
            : 'You have 2 passes. Buy more for friends below, or only need parking or vehicle camping? →'
          : 'Sign in to add more or transfer →',
    ownGo:
      st.user || SEA === 'fest'
        ? function () {
            self.setState({ tixPath: 'weekend', tixExtras: !xOnly });
          }
        : nav('account'),
    eyebrow:
      SEA === 'fest' ? 'This weekend: day tickets, parking and add-ons' : 'Pickathon 2027 · Aug 5–8 · Happy Valley',
    extra: gExtra,
    hasExtra: gExtra.length > 0,
    extraSum: gExtra
      .map(function (g) {
        return g.t;
      })
      .join(' · '),
    askSleep: path === 'weekend' && !xOnly,
    sleepNote: st.tixSleep === 'hotel' ? 'Need a place nearby?' : '',
    hasSleepNote: st.tixSleep === 'hotel',
    goLodging: openP('lodging'),
    sleep: SLEEP.map(function (o) {
      var on = st.tixSleep === o[0];
      return {
        t: o[1],
        x: o[2],
        on: on ? 'true' : 'false',
        pick: setSleep(o[0]),
        style:
          'flex: 1 1 200px; min-height: 64px; padding: 10px 14px; border-radius: 14px; text-align: left; font: inherit; cursor: pointer; ' +
          (on
            ? 'background: #F2EDE3; color: #12160F; border: 1px solid #F2EDE3'
            : 'background: #1A2017; color: #F2EDE3; border: 1px solid #4A5544'),
      };
    }),
    faq: BEFORE.map(function (f) {
      return { q: f[0], a: f[1] };
    }),
    choosing: false,
    chosen: !!xOnly && saleOpen && !st.tixList,
    groups: gMain,
    lines: lines,
    empty: !lines.length,
    warn: warn,
    fee: money(fee),
    total: money(sub + fee),
    doorGrid:
      'display: grid; grid-template-columns: repeat(' +
      (phone ? 1 : 2) +
      ', minmax(0, 1fr)); gap: ' +
      (phone ? '14px' : '22px'),
    doors: [
      [
        'weekend',
        'The whole weekend',
        '3-Day ' + m27(pr27f('p3')) + ' · 4-Day ' + m27(pr27f('p4')),
        ['Tent camping included', '3-Day Fri–Sun, 4-Day Thu–Sun', 'Add teens, early arrival, vehicle camping, dinners'],
        'i/297.jpg',
        'Weekend passes',
      ],
      [
        'day',
        'Just a day or two',
        'Day tickets ' +
          m27(fe27(Math.min(pr27('dthu'), pr27('dfri'), pr27('dsat'), pr27('dsun')))) +
          '–' +
          m27(fe27(Math.max(pr27('dthu'), pr27('dfri'), pr27('dsat'), pr27('dsun')))),
        [
          'Sleep at home, no gear',
          'Pick any day, or Saturday + Sunday for ' + m27(pr27f('d2')),
          'Tip: a 3-Day, tent camping included, is only ' + m27(pr27f('p3') - pr27('d2')) + ' more than Sat + Sun',
        ],
        'i/313.jpg',
        'Day tickets',
      ],
    ].map(function (o) {
      return {
        t: o[1],
        from: o[2],
        pts: o[3].map(function (t) {
          return { t: t };
        }),
        img: o[4],
        cta: o[5] + ' →',
        pick: function () {
          choose(o[0]);
        },
      };
    }),
    pathLabel:
      path === 'day'
        ? 'Day tickets · no camping'
        : SEA === 'fest' && xOnly
          ? 'For weekend pass holders · vehicle camping and parking'
          : 'Weekend passes · camping included',
    switchLabel: path === 'day' ? 'Switch to weekend passes' : 'Switch to day tickets',
    switchPath: function () {
      self.setState({ tixExtras: false });
      choose(path === 'day' ? 'weekend' : 'day');
    },
    showBar: phone && !!path,
    barCount: nItems ? nItems + (nItems === 1 ? ' item' : ' items') + ' · incl. fee' : 'Nothing yet',
    barBtn:
      'min-height: 46px; padding: 0 22px; border-radius: 999px; border: 0; font: inherit; font-weight: 800; cursor: pointer; ' +
      (ok ? 'background: #F2B33D; color: #12160F' : 'background: #2A3125; color: #8E897E'),
    cartStyle:
      'flex: 1 1 300px; min-width: 0; ' +
      (phone ? '' : 'position: sticky; top: 96px; ') +
      'background: #1A2017; border: 1px solid #2A3125; border-radius: 18px; padding: 20px; box-sizing: border-box',
    pay: function () {
      if (ok) self.setState({ paid: true });
    },
    paid: !!st.paid && ok,
    disabled: !ok,
    ariaDis: ok ? 'false' : 'true',
    payStyle:
      (phone ? 'display: none; ' : '') +
      'width: 100%; min-height: 50px; margin-top: 14px; border-radius: 999px; border: 0; font: inherit; font-size: 16px; font-weight: 800; cursor: pointer; ' +
      (ok ? 'background: #F2B33D; color: #12160F' : 'background: #2A3125; color: #8E897E'),
  };
};
