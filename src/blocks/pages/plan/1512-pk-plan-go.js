/* pk-plan-go: Plan your trip, step by step, on the ticket-step look (design_trip_info, Dec 19 overnight; Zale Dec 11, design_home-178).
   Route #/plan/go/<step>. Drawn by 1510's draw() through window.pkPlanGo(el, api, step); 1510 keeps the record (pk27plan, and the
   plan-only seed of pk27order) and every price. This file only draws the steps and reads or writes through `api`.
   The look copies the ticket steps (photo with the question on it, a row of short tiles, an info panel that is always open,
   a pinned bottom bar with one Continue) with the shared --ds tokens; the ticket CSS itself is scoped to #tk7, so it is not loaded here.
   Rules (Zale, via design_home-178): steps hold still; every step button reads Continue and the last names where it goes; when Continue
   waits a line says why; the way out is the round back arrow at top left; counts use plus and minus; a ticket holder skips Days and People.
   Decided overnight (Dec 19): on Plan a one-answer tile is picked by tapping it (nothing is bought here, so a second tap is friction);
   counts still use plus and minus. */
(function () {
  'use strict';
  var A = null,
    ROOT = null;

  var STEPS = [
    { k: 'days', n: 'Days' },
    { k: 'people', n: 'People' },
    { k: 'sleep', n: 'Sleep' },
    { k: 'travel', n: 'Travel' },
    { k: 'plan', n: 'Plan' },
  ];

  var DAYS = [
    ['p4', 'Thu to Sun', '4 days', 'The whole weekend, from the first set Thursday to the last on Sunday. Camping is included.', ['Camping included', 'Most acts play twice, so a clash rarely costs you', 'Add Wednesday early arrival for first pick of camp']],
    ['p3', 'Fri to Sun', '3 days', 'Three days on the farm, Friday to Sunday. Camping is included.', ['Camping included', 'Most acts play twice', 'Kids 12 and under free']],
    ['d2', 'Sat and Sun', 'Weekend', 'A two-day ticket for Saturday and Sunday. No camping, so you come in each day.', ['Ages 13 and up', 'No camping', 'Come and go each day']],
    ['d1', 'One day', 'Any day', 'One day of your choice. No camping, so plan how you get there and home.', ['Ages 13 and up', 'No camping', 'Pick the day in Tickets']],
  ];
  var PEOPLE = [
    ['adult', 'Adults', '18 and up', 'Everyone 18 and over. Your pass covers every stage, every day you picked.'],
    ['teen', 'Teens', 'Half the 4-Day', 'Teens 13 to 17 get a Teen Pass at half the 4-Day price, good all four days. Close to bands they can’t see in 21+ clubs.'],
    ['kid', 'Kids', 'Free, 12 and under', 'Kids 12 and under are free. Coyote is the kids’ neighborhood, with its own stage and things to make.'],
  ];
  var SLEEP = [
    ['tent', 'Tent camping', 'Included', 'i/pk-wildcamp-09.jpg', 'Pitch your tent in the woods, a short walk from the stages. It comes with a 3- or 4-Day Pass.', ['Lush, Wild or Quiet Camp', 'First come, first served: come Thursday for a good spot', 'Your gear rides the gear shuttle']],
    ['car', 'Vehicle camping', 'Car, van or RV', 'i/pk-lushcamp-05.jpg', 'Sleep in your car, van or RV at Willow or South Camp. It needs a Vehicle Camping Pass, one per vehicle.', ['Willow and South Camp', 'One pass per vehicle', 'Added on the last page, with one button']],
    ['none', 'Stay nearby', 'Home or a hotel', 'i/pk-farmhouse-01.jpg', 'Sleep at home or nearby and come in each day. Day tickets have no camping.', ['Hotels and rentals nearby', 'Plan your way in each day', 'Drop-off at the Farmhouse entrance']],
  ];
  var TRAVEL = [
    ['drive', 'Driving', 'Welcome Lot', 'i/pk-welcomelot-13.jpg', 'Park at the Welcome Lot, 19208 SE Foster Rd. A free shuttle runs to the Farmhouse entrance until about 2 am, or walk the trail, about a mile.', ['Don’t type “Pickathon” into your GPS', 'One parking pass per car']],
    ['shuttle', 'MAX + shuttle', 'No car needed', 'i/pk-welcomelot-01.jpg', 'Ride MAX to Lents Town Center, then the Pickathon Shuttle to the Farmhouse entrance. Your gear rides the bus with you.', ['From the airport, a train or a hotel', 'Shuttle ticket per rider over 12', 'Gear rides with you']],
    ['bike', 'Bike', 'Springwater Corridor', 'i/pk-farmhouse-24.jpg', 'Ride in on the Springwater Corridor. Group rides leave from Portland, and your gear rides the gear shuttle.', ['Free Bicycle Pass', 'A corral out front', 'Group rides from Portland']],
    ['drop', 'Drop-off', 'Rideshare or a friend', 'i/pk-farmhouse-01.jpg', 'A rideshare or a friend drops you at the Farmhouse entrance.', ['Farmhouse entrance', 'No parking pass needed', 'Same spot for pick-up']],
  ];
  var HERO = {
    days: ['i/pk-paddock-01.jpg', 'When are you coming?', 'Four days on a farm in the hills, every stage within a walk.'],
    people: ['i/pk-coyote-01.jpg', 'Who’s coming?', 'Kids are free, teens are half, and everyone gets every stage.'],
    sleep: ['i/pk-wildcamp-09.jpg', 'Where will you sleep?', 'Camp in the woods, sleep in your van, or come in each day.'],
    travel: ['i/pk-welcomelot-13.jpg', 'How are you getting here?', 'Every way in ends at the Farmhouse entrance.'],
    plan: ['i/pk-paddock-c11.jpg', 'Your trip', 'Everything for your weekend, in the order it happens.'],
  };

  var looked = {}; // the tile being looked at on each step (only looks; it never changes the plan by itself)

  function esc(s) {
    return A.esc(s);
  }
  function steps() {
    // a ticket holder skips Days and People (design_home-178)
    return A.real()
      ? STEPS.filter(function (s) {
          return s.k !== 'days' && s.k !== 'people';
        })
      : STEPS.slice();
  }
  function idx(k) {
    var l = steps();
    for (var i = 0; i < l.length; i++) if (l[i].k === k) return i;
    return -1;
  }
  function camp() {
    var e = A.effective();
    return e.camp;
  }
  function find(list, k) {
    for (var i = 0; i < list.length; i++) if (list[i][0] === k) return list[i];
    return null;
  }
  function partyLine(p) {
    var a = [];
    if (p.adult) a.push(p.adult + (p.adult === 1 ? ' adult' : ' adults'));
    if (p.teen) a.push(p.teen + (p.teen === 1 ? ' teen' : ' teens'));
    if (p.kid) a.push(p.kid + (p.kid === 1 ? ' kid' : ' kids'));
    return a.join(', ') || 'Nobody yet';
  }
  function tripLine() {
    var w = A.want(),
      e = A.effective(),
      d = find(DAYS, w.len),
      s = find(SLEEP, e.camp ? (e.sleep === 'rv' ? 'car' : e.sleep) : 'none'),
      t = find(TRAVEL, e.go);
    return [d ? d[2] : '', s ? s[1] : '', t ? t[1] : ''].filter(Boolean).join(' · ');
  }

  /* ---------- the pieces ---------- */
  function hero(k) {
    var h = HERO[k],
      l = steps(),
      i = idx(k),
      ph = h[0];
    if (k === 'sleep' && looked.sleep) ph = find(SLEEP, looked.sleep)[3];
    if (k === 'travel' && looked.travel) ph = find(TRAVEL, looked.travel)[3];
    return (
      '<div class="pg-hero"><img class="pg-ph" src="' +
      ph +
      '" alt="" decoding="async">' +
      '<span role="button" tabindex="0" class="pg-back" data-pg-back aria-label="Back">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</span>' +
      '<div class="pg-hd"><h1 class="pg-q pl-d" tabindex="-1">' +
      esc(h[1]) +
      '</h1><p class="pg-x">' +
      esc(h[2]) +
      '</p></div></div>' +
      '<ol class="pg-prog" aria-label="Steps">' +
      l
        .map(function (s, j) {
          return (
            '<li class="' +
            (j < i ? 'done' : j === i ? 'now' : '') +
            '"' +
            (j === i ? ' aria-current="step"' : '') +
            '>' +
            (j < i ? '<button type="button" data-pg-to="' + s.k + '">' + esc(s.n) + '</button>' : '<span>' + esc(s.n) + '</span>') +
            '</li>'
          );
        })
        .join('') +
      '</ol>'
    );
  }
  function panel(story, facts, extra) {
    return (
      '<section class="pg-panel" aria-live="polite"><p class="pg-story">' +
      esc(story) +
      '</p><ul class="pg-facts">' +
      facts
        .map(function (f) {
          return '<li>' + esc(f) + '</li>';
        })
        .join('') +
      '</ul>' +
      (extra || '') +
      '</section>'
    );
  }
  function tile(step, k, name, fact, on, lk, more) {
    return (
      '<div role="button" tabindex="0" class="pg-tile' +
      (on ? ' on' : '') +
      (lk ? ' lk' : '') +
      '" data-pg-tile="' +
      step +
      ':' +
      k +
      '" aria-pressed="' +
      (on ? 'true' : 'false') +
      '"><span class="pg-tn">' +
      esc(name) +
      '</span><span class="pg-tf">' +
      esc(fact) +
      '</span>' +
      (more || '') +
      '</div>'
    );
  }
  function stepper(k, n, min, max) {
    return (
      '<span class="pg-st"><span role="button" tabindex="0" class="pg-sb" data-pg-n="' +
      k +
      ':-1" aria-label="Fewer"' +
      (n <= min ? ' aria-disabled="true"' : '') +
      '>−</span><b class="pg-sn" aria-live="polite">' +
      n +
      '</b><span role="button" tabindex="0" class="pg-sb" data-pg-n="' +
      k +
      ':1" aria-label="More"' +
      (n >= max ? ' aria-disabled="true"' : '') +
      '>+</span></span>'
    );
  }
  function bar(k, ok, why) {
    var l = steps(),
      last = idx(k) === l.length - 1,
      p = A.party(),
      sum = k === 'plan' ? partyLine(p) : tripLine() || partyLine(p);
    var btn;
    if (last) {
      var bought = A.real() && A.ctx().bought;
      // a ticket holder adds paid picks (vehicle camping, parking) to the order; everyone else finishes in Tickets
      btn = bought
        ? '<button type="button" class="pg-next" data-pg-go="' + esc(A.tix('extras')) + '">Add to my order</button>'
        : '<button type="button" class="pg-next" data-pg-go="' + esc(A.tix('plan')) + '">Go to tickets</button>';
    } else btn = '<button type="button" class="pg-next" data-pg-next' + (ok ? '' : ' aria-disabled="true"') + '>Continue</button>';
    return (
      '<div class="pg-bar"><div class="pg-sum"><b>' +
      esc(k === 'plan' ? 'Your weekend' : 'Your trip') +
      '</b><span>' +
      esc(sum) +
      '</span></div>' +
      btn +
      '</div>' +
      (!ok && why ? '<p class="pg-why" role="status">' + esc(why) + '</p>' : '')
    );
  }

  /* ---------- steps ---------- */
  function daysStep() {
    var w = A.want(),
      lk = looked.days || w.len,
      d = find(DAYS, lk) || DAYS[0];
    return {
      body:
        '<div class="pg-tiles pg-t4">' +
        DAYS.map(function (x) {
          return tile('days', x[0], x[2], x[1], w.len === x[0], lk === x[0]);
        }).join('') +
        '</div>' +
        panel(d[3], d[4]),
      ok: true,
    };
  }
  function peopleStep() {
    var p = A.party(),
      lk = looked.people || 'adult',
      d = find(PEOPLE, lk),
      total = p.adult + p.teen + p.kid;
    return {
      body:
        '<div class="pg-tiles pg-t3">' +
        PEOPLE.map(function (x) {
          return tile('people', x[0], x[1], x[2], p[x[0]] > 0, lk === x[0], stepper(x[0], p[x[0]], 0, 10));
        }).join('') +
        '</div>' +
        panel(d[3], [partyLine(p)]),
      ok: p.adult > 0,
      why: p.adult > 0 ? '' : total ? 'Every group needs an adult on the order.' : 'Add at least one adult to continue.',
    };
  }
  function sleepStep() {
    var e = A.effective(),
      cur = e.camp ? (e.sleep === 'rv' ? 'car' : e.sleep) : 'none',
      lk = looked.sleep || cur,
      d = find(SLEEP, lk),
      noCamp = !camp(),
      extra = '';
    if (lk === 'car' && cur === 'car')
      extra =
        '<div class="pg-seg" role="group" aria-label="Which vehicle">' +
        ['car', 'rv']
          .map(function (v) {
            return '<span role="button" tabindex="0" class="pg-chip' + (e.sleep === v ? ' on' : '') + '" data-pg-veh="' + v + '" aria-pressed="' + (e.sleep === v) + '">' + (v === 'car' ? 'Car or van' : 'RV') + '</span>';
          })
          .join('') +
        '</div>' +
        (A.vehLine() ? '<p class="pg-note">' + A.vehLine().replace(/^[\s,.]+/, '').replace(/^./, function (c) { return c.toUpperCase(); }) + '.</p>' : '');
    var intro = '';
    if (A.real()) {
      // the order already holds the days and the people (design_home-178: "Your tickets: 2 adults, Thu to Sun" + Change)
      var g = A.ctx(),
        dd = find(DAYS, g.pass),
        who = partyLine({ adult: g.adult || 0, teen: g.teen || 0, kid: g.kid || 0 });
      intro =
        '<p class="pg-have">' +
        esc((g.bought ? 'Your tickets: ' : 'Your order: ') + who + (dd ? ', ' + dd[1] : '')) +
        ' <span role="button" tabindex="0" class="pg-link" data-pg-go="' +
        esc(g.bought ? 'route:mine' : A.tix('days')) +
        '">' +
        (g.bought ? 'See them' : 'Change') +
        '</span></p>';
    }
    return {
      body:
        intro +
        '<div class="pg-tiles pg-t3">' +
        SLEEP.map(function (x) {
          var off = noCamp && x[0] !== 'none';
          return tile('sleep', x[0], x[1], off ? 'Not with a day ticket' : x[2], cur === x[0], lk === x[0]).replace('class="pg-tile', 'class="pg-tile' + (off ? ' off' : ''));
        }).join('') +
        '</div>' +
        panel(d[4], d[5], extra),
      ok: true,
    };
  }
  function travelStep() {
    var e = A.effective(),
      lk = looked.travel || e.go,
      d = find(TRAVEL, lk) || TRAVEL[0];
    return {
      body:
        '<div class="pg-tiles pg-t4">' +
        TRAVEL.map(function (x) {
          return tile('travel', x[0], x[1], x[2], e.go === x[0], lk === x[0]);
        }).join('') +
        '</div>' +
        panel(d[4], d[5], e.veh ? '<p class="pg-note">You’re bringing a vehicle to camp, so you’ll drive in.</p>' : ''),
      ok: true,
    };
  }
  function planStep() {
    var w = A.want(),
      e = A.effective(),
      g0 = A.real() ? A.ctx() : null,
      p = g0 ? { adult: g0.adult || 0, teen: g0.teen || 0, kid: g0.kid || 0 } : A.party(),
      d = find(DAYS, g0 ? g0.pass : w.len),
      t = find(TRAVEL, e.go),
      sl = e.camp ? (e.sleep === 'rv' ? 'car' : e.sleep) : 'none',
      s = find(SLEEP, sl);
    function sec(h, body, link) {
      return '<section class="pg-sec"><h2 class="pg-sh">' + esc(h) + '</h2><p>' + body + '</p>' + (link ? '<button type="button" class="pl-tlink" data-pg-go="' + link[1] + '">' + esc(link[0]) + ' →</button>' : '') + '</section>';
    }
    var bring = ['A water bottle', 'layers for hot days and cool nights', 'a low chair'];
    if (sl === 'tent') bring.push('your tent and bedding');
    if (sl === 'car') bring.push('what you need to sleep in your vehicle');
    if (p.kid) bring.push('sun hats and earplugs for the kids');
    var total = A.total();
    return {
      body:
        '<div class="pg-plan">' +
        '<p class="pg-lead"><b>' +
        esc((d ? d[2] : '') + ' · ' + partyLine(p)) +
        '</b>' +
        (total && !(A.real() && A.ctx().bought) ? '<span>About ' + A.money(total) + ' for your group, fee included. Prices may change.</span>' : '') +
        '</p>' +
        sec('Getting in', esc(t ? t[4] + (t[0] === 'drive' ? ' Don’t type “Pickathon” into your GPS.' : '') : ''), ['Every way in', 'step:arrive']) +
        sec('Settling in', esc(s ? s[4] : ''), ['Every way to stay', 'step:sleep']) +
        sec('What to bring', esc(bring.join(', ').replace(/, ([^,]*)$/, ', and $1')) + '. No fires, pets, generators or outside alcohol.', ['Everything before you go', 'step:pack']) +
        sec('Good to know', 'Food and drink are on the farm all weekend, and water is free. Bring a past Pickathon cup or dish, or buy a dish token once and take the dish home.' + (p.kid ? ' Coyote is the kids’ neighborhood.' : ''), ['Food, water, kids and access', 'step:farm']) +
        sec('Getting out', 'The free shuttle runs back to the lot until about 2 am. Pack up on your last morning; the gear shuttle takes your things to the lot.', ['Going home, step by step', 'step:home']) +
        '</div>',
      ok: true,
    };
  }

  /* ---------- draw and wire ---------- */
  function draw(el, api, k) {
    A = api;
    ROOT = el;
    var l = steps();
    if (idx(k) < 0) k = l[0].k;
    var S = { days: daysStep, people: peopleStep, sleep: sleepStep, travel: travelStep, plan: planStep }[k]();
    el.innerHTML =
      '<div class="pg" data-pg="' +
      k +
      '">' +
      hero(k) +
      '<div class="pg-body">' +
      S.body +
      '</div>' +
      bar(k, S.ok, S.why) +
      '</div>';
    var was = el.getAttribute('data-pg-step');
    el.setAttribute('data-pg-step', k);
    if (was !== k)
      try {
        window.scrollTo(0, 0); // a new step starts at its photo
      } catch (x) {}
    document.documentElement.classList.add('pg-full'); // full-screen steps: no site header, no app tabs (like the ticket steps)
  }
  function redraw() {
    if (!ROOT || !A) return;
    var k = ROOT.getAttribute('data-pg-step') || 'days',
      y = window.scrollY;
    draw(ROOT, A, k);
    try {
      window.scrollTo(0, y);
    } catch (x) {}
  }
  function nextOf(k) {
    var l = steps(),
      i = idx(k);
    return i >= 0 && i < l.length - 1 ? l[i + 1].k : '';
  }
  document.addEventListener('click', function (ev) {
    if (!ROOT || !ROOT.contains(ev.target)) return;
    var t = ev.target.closest('[data-pg-n],[data-pg-tile],[data-pg-next],[data-pg-back],[data-pg-to],[data-pg-go],[data-pg-veh]');
    if (!t) return;
    ev.preventDefault();
    var k = ROOT.getAttribute('data-pg-step');
    if (t.hasAttribute('data-pg-n')) {
      ev.stopPropagation();
      if (t.getAttribute('aria-disabled') === 'true') return;
      var a = t.getAttribute('data-pg-n').split(':'),
        p = A.party(),
        o = { adult: p.adult, teen: p.teen, kid: p.kid };
      o[a[0]] = Math.max(0, Math.min(10, (o[a[0]] || 0) + +a[1]));
      looked.people = a[0];
      A.party(o);
      redraw();
      return;
    }
    if (t.hasAttribute('data-pg-tile')) {
      var b = t.getAttribute('data-pg-tile').split(':');
      looked[b[0]] = b[1];
      if (b[0] === 'days') A.set('len', b[1]);
      if (b[0] === 'sleep' && !t.classList.contains('off')) A.set('sleep', b[1] === 'car' && A.want().sleep === 'rv' ? 'rv' : b[1]);
      if (b[0] === 'travel') A.set('go', b[1]);
      redraw();
      return;
    }
    if (t.hasAttribute('data-pg-veh')) {
      A.set('sleep', t.getAttribute('data-pg-veh'));
      redraw();
      return;
    }
    if (t.hasAttribute('data-pg-next')) {
      if (t.getAttribute('aria-disabled') === 'true') {
        var w = ROOT.querySelector('.pg-why');
        if (w) w.focus && w.focus();
        return;
      }
      var n = nextOf(k);
      if (n) A.go('step:go:' + n);
      return;
    }
    if (t.hasAttribute('data-pg-to')) {
      A.go('step:go:' + t.getAttribute('data-pg-to'));
      return;
    }
    if (t.hasAttribute('data-pg-back')) {
      try {
        if (history.length > 1) {
          history.back();
          return;
        }
      } catch (x) {}
      A.go('step:');
      return;
    }
    if (t.hasAttribute('data-pg-go')) {
      A.go(t.getAttribute('data-pg-go'));
    }
  });
  document.addEventListener('keydown', function (ev) {
    if (!ROOT || !ROOT.contains(ev.target)) return;
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.hasAttribute && (ev.target.hasAttribute('data-pg-n') || ev.target.hasAttribute('data-pg-tile') || ev.target.hasAttribute('data-pg-veh') || ev.target.hasAttribute('data-pg-back'))) {
      ev.preventDefault();
      ev.target.click();
    }
  });
  function leave() {
    if (!/^#\/plan\/go(\/|$)/.test(location.hash || '')) {
      document.documentElement.classList.remove('pg-full');
      ROOT = null;
    }
  }
  (function () {
    // the two rules outside #pl2 (plan-style is scoped to #pl2): full-screen steps hide the site header and the app tabs
    var st = document.createElement('style');
    st.id = 'pk-plan-go-full';
    st.textContent = 'html.pg-full #root header{display:none!important}html.pg-full nav[aria-label="App"]{display:none!important}';
    document.head.appendChild(st);
  })();
  window.addEventListener('hashchange', leave);
  window.addEventListener('popstate', leave);
  window.pkPlanGo = draw;
  // this file can load after 1510 already drew #/plan/go as the hub: draw the step now
  (function () {
    var m = /^#\/plan\/go(?:\/([a-z]+))?/.exec(location.hash || ''),
      el = document.getElementById('pl2');
    if (m && el && window.__pkPlanApi) draw(el, window.__pkPlanApi, m[1] || 'days');
  })();
})();
