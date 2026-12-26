/* pk-tk7: the ticket flow as six steps (Design Home, Dec 4 2026, Zale's mocks f13). Written here; the old
   tools/tickets_r3 copy is retired. Runs after pk-tk2.
   ONE ORDER: every pick is written to the same record as before (pk27order) through window.__pkTk2.set(); prices, sold-out
   flags, the cheapest pass for the days tapped (guidePlan) and checkout (proceed) all come from pk-tk2. Nothing is priced here.
   STEPS: days, who, stay (weekend and Patron only), go, extras, plan. Day tickets skip stay. Steps push history, so browser Back steps back.
   Dec 9: the old-page switch (localStorage pk27tk7 = 'off') is gone. A phone that still had it set from review kept showing the old Tickets look. */
(function () {
  'use strict';
  var SS = 'pk27tk7s';
  try {
    localStorage.removeItem('pk27tk7');
  } catch (e) {} /* clears the retired switch on phones that still carry it */
  /* the address this page load began on, and the later step it began on with an order (null until known; see mount) */
  var STEPS = ['days', 'who', 'stay', 'go', 'extras', 'plan'],
    NAMES = { days: 'Days', who: 'People', stay: 'Sleep', go: 'Travel', extras: 'Extras', plan: 'Your plan' };
  var DK = ['w', 'dthu', 'dfri', 'dsat', 'dsun'],
    DL = { w: ['WED', 4], dthu: ['THU', 5], dfri: ['FRI', 6], dsat: ['SAT', 7], dsun: ['SUN', 8] };
  /* Dec 9: what each day is. MOCKED from the 2026 schedule (music sets and stages that play); copy to be written with Zale. No crowd numbers. */
  var DAYF = {
    w: [
      'Wednesday, Aug 4',
      'Early arrival',
      'Gates open for campers a day early. Claim your spot and settle in; the music starts Thursday.',
      ['Four-day passes only', 'Camp opens, no music yet', 'Quiet evening on the farm'],
    ],
    dthu: [
      'Thursday, Aug 5',
      'Opening day',
      'The farm fills up and the first sets start in the afternoon.',
      ['About 29 music sets', 'Six stages play', 'First set around 1 pm'],
    ],
    dfri: [
      'Friday, Aug 6',
      'The first full day',
      'Every stage is open and the schedule is at its fullest.',
      ['About 39 music sets', 'Eight stages play', 'Curation dinner seatings'],
    ],
    dsat: [
      'Saturday, Aug 7',
      'The big day',
      'The deepest lineup of the weekend, from morning yoga to the late sets.',
      ['About 39 music sets', 'Eight stages play', 'Brunch, happy hour and dinner seatings'],
    ],
    dsun: [
      'Sunday, Aug 8',
      'Last day',
      'The final sets, one more brunch and a slow walk out through the trees.',
      ['About 30 music sets', 'Seven stages play', 'Everyone off the farm by noon Monday'],
    ],
  };
  var DP = null; // the Days step's answer, shown in the right column on desktop
  var IMG = {
    hero: 'i/ppl/tk-j1-cherryhill.jpg' /* Dec 20 (Zale 21:30): PHO-0019062, Jaime Delacruz, Cherry Hill 2023, Zale 5 (photo_catalog-462 J1-1) */,
    who: 'i/ppl/tk8-adults.jpg' /* Dec 24 (Zale's lead picks, Photo Catalog ticket_journey_picks_dec23_draft2): T1 PHO-0048524, hammocks at the Grove 2026 */,
    teen: 'i/ppl/tk8-teens.jpg' /* T2 PHO-0034810, teens with ice cream at the Market 2025 */,
    kid: 'i/ppl/tk8-kids.jpg' /* T3 PHO-0025418, kids at Coyote 2024 */,
    stay: 'i/xc/campwild.webp',
    go: 'i/ppl/tk-j4-frontgate.jpg' /* PHO-0049452, Andy Meeks, Front Gate 2026, Zale 5 (J4-1) */,
    extras: 'i/ppl/tk-j5-curation.jpg' /* PHO-0014175, Heather Binns, Curation 2022, Zale 5 (J5-1) */,
    plan: 'farmmap/h/willowcamp0.webp' /* trip-plan door (nothing bought) */,
    ckout: 'i/ppl/tk-j6-paddock-dusk.jpg' /* Review and the pay page: PHO-0028648, Justin Kent, Paddock at dusk 2024, Zale 5 (J6-1) */,
    done: 'i/ppl/tk-j7-market.jpg' /* You're in: PHO-0044093, Jaime Delacruz, Market 2026, Zale 5 (J7-1) */,
    tent: 'i/ppl/tk8-tent.jpg' /* T4 PHO-0046636, Lush Camp 2026 */,
    willow: 'farmmap/h/willowcamp1.webp',
    south: 'farmmap/h/southcamp1.webp',
    veh: 'i/ppl/tk8-vehicle.jpg' /* T5 PHO-0042043, van camping 2026 */,
    welcome: 'farmmap/h/welcomelot0.webp',
    farmhouse: 'farmmap/h/farmhouse0.webp',
    curation: 'i/xc/dinner.webp',
    give: 'i/ppl/tk8-give.jpg' /* T13 PHO-0042210, the build crew at the Grove 2026 */,
    near: 'i/ppl/tk8-shuttle.jpg' /* T8 PHO-0018478, the free shuttle bus 2023 */,
    bike: 'i/ppl/tk8-bike.jpg' /* T9 PHO-0014960, bikes arriving at the Farmhouse 2022 */,
    /* Dec 10 (Zale): drop-off shows the Farmhouse entrance, drive shows the lot crew, the shuttle shows the bus, Curation a full table */
    dropoff: 'i/ppl/tk-j4-frontgate.jpg' /* Dec 20: the Front Gate at the Farmhouse, PHO-0049452, Andy Meeks 2026, Zale 5 (J4-1) */,
    lotcrew: 'i/ppl/tk8-drive.jpg' /* T7 PHO-0047277, the Welcome Lot pavilion 2026 */,
    buswin: 'i/ppl/tk8-near.jpg' /* T6 Stay nearby, until a hotel photo exists: PHO-0045407, the shuttle at the Welcome Lot 2026 (photo_catalog-503) */,
    table: 'i/ppl/tk-j5-curation.jpg' /* T11 PHO-0014175, the Curation plates */,
    cup: 'i/ppl/tk8-cup.jpg' /* T12 PHO-0041096, the reusable cups 2026 */,
  };
  var K = function () {
    return window.__pkTk2;
  };
  var U = { step: 'days', open: {}, on: null, pat: false, seen: false, g: [], gn: 0 };
  try {
    var u0 = JSON.parse(sessionStorage.getItem(SS) || 'null');
    if (u0) U = Object.assign(U, u0);
  } catch (e) {}
  function keep() {
    try {
      sessionStorage.setItem(
        SS,
        JSON.stringify({
          step: U.step,
          open: U.open,
          on: U.on,
          pat: U.pat,
          seen: U.seen,
          g: U.g,
          gn: U.gn,
          tents: U.tents,
          lk: U.lk,
          vt: U.vt,
          vc: U.vc,
          far: U.far,
          tch: U.tch,
        })
      );
    } catch (e) {}
  }
  function esc(s) {
    return K().esc(s);
  }
  function money(n) {
    var s = K().money(n);
    return /\.\d$/.test(s) ? s + '0' : s;
  }
  function unit(id) {
    return K().unit(id) || 0;
  }
  function sold(id) {
    return K().sold ? K().sold(id) : false;
  }
  function rec() {
    return K().record();
  }
  function ord() {
    return K().order();
  }
  function set(o) {
    K().set(o);
    draw();
  }

  /* ---------- the group's days, the pass they make ---------- */
  function onFromRec(r) {
    var on = {};
    if (r.pass === 'p4')
      ['dthu', 'dfri', 'dsat', 'dsun'].forEach(function (d) {
        on[d] = 1;
      });
    else if (r.pass === 'p3')
      ['dfri', 'dsat', 'dsun'].forEach(function (d) {
        on[d] = 1;
      });
    else if (r.pass === 'd2')
      ['dsat', 'dsun'].forEach(function (d) {
        on[d] = 1;
      });
    else if (r.pass === 'd1' && r.day) on[r.day] = 1;
    else if (r.pass === 'pat')
      DK.forEach(function (d) {
        on[d] = 1;
      });
    mainMore(r).forEach(function (g) {
      if (g.pass === 'd1' && g.day) on[g.day] = 1;
    });
    if (r.wed) on.w = 1;
    return on;
  }
  /* Dec 5 (Zale): "someone's coming on different days" is a switch on Who, not a jump back. Each extra group has its own days and counts,
     priced by the same engine, and is written after the main group's own passes in S.more. */
  /* Dec 21 (Zale, picker: "Switch teens automatically"): when a teen's day tickets cost more than the Teen 4-Day, adults keep their
     day tickets and the teens get the Teen 4-Day (all four days, half price). The teens ride as their own group, { pass: 'p4',
     adult: 0, teen: n }, next to the adults' day tickets. Zale 12:25: teens on the Teen 4-Day can camp even when their adults hold day tickets; parking still follows the adults' tickets (1070 pbase) */
  function isTG(g) {
    return !!g && !g.adult && (g.teen || 0) > 0 && /^(p3|p4)$/.test(g.pass);
  }
  function tGroupN(r) {
    return (r.more || []).reduce(function (a, g) {
      return a + (isTG(g) ? g.teen : 0);
    }, 0);
  }
  function teenWin(each) {
    var t = unit('teen');
    return !!t && each > t + 0.004 && !sold('teen') && !sold('p4');
  }
  function gPasses(g) {
    var p = K().guidePlan(g.on || {}, false);
    if (!p || !p.k) return [];
    var a = Math.max(1, g.adult || 1),
      t = g.teen || 0,
      k = g.kid || 0;
    var tw = t && (p.k === 'days' || p.k === 'd2') && teenWin(p.each),
      tg = tw ? [{ pass: 'p4', adult: 0, teen: t, kid: 0 }] : [];
    if (tw) t = 0;
    if (p.k === 'days')
      return p.days
        .map(function (d) {
          return { pass: 'd1', day: d, adult: a + t, teen: 0, kid: k };
        })
        .concat(tg);
    if (p.k === 'd2') return [{ pass: 'd2', adult: a + t, teen: 0, kid: k }].concat(tg);
    return [{ pass: p.k, adult: a, teen: t, kid: k, wed: p.k === 'p4' && !!(g.on || {}).w }];
  }
  function groupPasses() {
    return (U.g || []).reduce(function (acc, g) {
      return acc.concat(gPasses(g));
    }, []);
  }
  function mainMore(r) {
    var m = r.more || [],
      n = U.gn || 0;
    return n && m.length >= n ? m.slice(0, m.length - n) : m;
  }
  function writeGroups() {
    var r = rec(),
      main = mainMore(r),
      gp = groupPasses();
    U.gn = gp.length;
    keep();
    set({ more: main.concat(gp) });
  }
  function soldNote(on, gone) {
    var NM = { w: 'Wednesday', dthu: 'Thursday', dfri: 'Friday', dsat: 'Saturday', dsun: 'Sunday' },
      all = DK.filter(function (d) {
        return gone[d];
      }),
      dt = ['dthu', 'dfri', 'dsat', 'dsun'].filter(function (d) {
        return !gone[d] && sold(d) && on[d];
      });
    var lst = function (a) {
      return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
    };
    var fd = all.filter(function (d) {
        return d !== 'w';
      }),
      note = '';
    if (fd.length) {
      var left = ['dthu', 'dfri', 'dsat', 'dsun']
          .filter(function (d) {
            return !gone[d];
          })
          .map(function (d) {
            return NM[d];
          }),
        pg = ['p3', 'p4'].filter(sold).length === 2;
      note =
        '<div class="t7-alert"><b>' +
        lst(
          fd.map(function (d) {
            return NM[d];
          })
        ) +
        (fd.length > 1 ? ' are' : ' is') +
        ' sold out' +
        (pg ? ', passes included' : '') +
        '</b><p>' +
        (left.length ? lst(left) + (left.length > 1 ? ' are' : ' is') + ' still open.' : '') +
        '</p></div>';
    }
    if (gone.w) note += '<p class="t7-note">Wednesday early arrival is sold out.</p>';
    if (note) return note;
    var pk = function (d) {
      return ['p4', 'p3', 'd2'].some(function (k) {
        return (
          !sold(k) && (k === 'p4' || (k === 'p3' && d !== 'dthu') || (k === 'd2' && (d === 'dsat' || d === 'dsun')))
        );
      });
    };
    var ss =
      !sold('d2') &&
      dt.every(function (d) {
        return d === 'dsat' || d === 'dsun';
      });
    if (dt.length)
      return (
        '<p class="t7-note">' +
        lst(
          dt.map(function (d) {
            return NM[d];
          })
        ) +
        '-only tickets are sold out. ' +
        (dt.every(pk)
          ? (ss ? 'The Sat + Sun ticket and passes' : 'Passes') +
            ' still include ' +
            (dt.length > 1 ? 'those days' : NM[dt[0]]) +
            '.'
          : '') +
        '</p>'
      );
    return '';
  }
  function plan() {
    if (!U.on) U.on = onFromRec(rec());
    return K().guidePlan(U.on, U.pat);
  }
  function kindOf(r) {
    return r.pass === 'p4' || r.pass === 'p3'
      ? 'wk'
      : r.pass === 'pat'
        ? 'pat'
        : r.pass === 'd2' || r.pass === 'd1'
          ? 'day'
          : '';
  }
  function camps(r) {
    if (r.pass === 'none') return true;
    if (!r.pass && !(r.more || []).length) return true;
    var k = kindOf(r);
    return (
      k === 'wk' ||
      k === 'pat' ||
      (r.more || []).some(function (g) {
        return /^(p3|p4|pat)$/.test(g.pass);
      })
    );
  }
  function applyDays() {
    var p = plan(),
      r = rec();
    if (!p || !p.k) return false;
    var o = { adult: Math.max(1, r.adult || 1), teen: r.teen || 0, kid: r.kid || 0, more: [] };
    var tn = (r.teen || 0) + tGroupN(r),
      tw = tn > 0 && (p.k === 'days' || p.k === 'd2') && teenWin(p.each),
      tg = tw ? [{ pass: 'p4', adult: 0, teen: tn, kid: 0 }] : [];
    o.teen = tw ? 0 : tn;
    if (p.k === 'days') {
      var ds = p.days.slice(),
        last = ds.pop();
      var gp0 = groupPasses();
      U.gn = gp0.length;
      keep();
      o.more = ds
        .map(function (d) {
          return { pass: 'd1', day: d, adult: o.adult, teen: 0, kid: 0 };
        })
        .concat(tg)
        .concat(gp0);
      o.pass = 'd1';
      o.day = last;
      o.wed = false;
    } else {
      o.pass = p.k;
      o.day = null;
      o.wed = p.k === 'p4' && !!U.on.w;
      var gp1 = groupPasses();
      U.gn = gp1.length;
      keep();
      o.more = tg.concat(gp1);
    }
    if (!(o.pass === 'p4' || o.pass === 'p3' || o.pass === 'pat') && /^(wcar|scar|wvan|svan|wrv|srv)$/.test(r.sleep))
      o.sleep = 'tent';
    K().set(o);
    return true;
  }
  function labOn(on) {
    var a = DK.filter(function (d) {
      return on[d];
    }).map(function (d) {
      return { w: 'Wed', dthu: 'Thu', dfri: 'Fri', dsat: 'Sat', dsun: 'Sun' }[d];
    });
    return !a.length ? '' : a.length > 2 ? a[0] + ' to ' + a[a.length - 1] : a.join(' and ');
  }
  function daysLabel(r) {
    var on = U.on || onFromRec(r),
      a = DK.filter(function (d) {
        return on[d];
      }).map(function (d) {
        return { w: 'Wed', dthu: 'Thu', dfri: 'Fri', dsat: 'Sat', dsun: 'Sun' }[d];
      });
    return !a.length ? '' : a.length > 2 ? a[0] + ' to ' + a[a.length - 1] : a.join(' and ');
  }
  function passName(r) {
    return (
      { p4: '4-Day Pass', p3: '3-Day Pass', d2: 'Sat + Sun tickets', d1: 'day tickets', pat: 'Patron Pass' }[r.pass] ||
      ''
    );
  }

  /* ---------- small parts ---------- */
  function st(act, n, lo, hi, lab) {
    return (
      '<div class="t7-st" role="group" aria-label="' +
      esc(lab || '') +
      '"><button type="button" data-a="' +
      act +
      '" data-d="-1"' +
      (n <= (lo || 0) ? ' disabled' : '') +
      ' aria-label="Fewer">−</button><span class="n num" aria-live="polite">' +
      n +
      '</span><button type="button" data-a="' +
      act +
      '" data-d="1"' +
      (n >= (hi || 12) ? ' disabled' : '') +
      ' aria-label="More">+</button></div>'
    );
  }
  function pk(on) {
    return '<span class="t7-pk' + (on ? ' on' : '') + '" aria-hidden="true">' + (on ? '✓' : '') + '</span>';
  }
  function facts(a) {
    return (
      '<ul class="t7-facts">' +
      a
        .map(function (x) {
          return '<li><span>' + x + '</span></li>';
        })
        .join('') +
      '</ul>'
    );
  }
  var MK = {
    adult: ['adult', 'What a pass includes', 'What a pass includes'],
    teen: ['teen', 'Teens at Pickathon', 'Teens at Pickathon'],
    kid: ['kids', 'Kids at Pickathon', 'Kids at Pickathon'],
    veh: ['south', 'Vehicle camps, maps and ADA', 'Vehicle camping'],
    bike: ['bike', 'How biking in works', 'How biking in works'],
    drop: ['drop', 'How drop-off works', 'How drop-off works'],
    none: ['none', 'Hotels and places to stay', 'Hotels and rentals'],
    tent: ['tent', 'Tent camps, gear and ADA', 'Tent camping'],
    willow: ['willow', 'See Willow Camp', 'What it’s like'],
    south: ['south', 'See South Camp', 'What it’s like'],
    drive: ['park', 'Where to park', 'Where to park'],
    shuttle: ['shuttle', 'Where it picks up', 'Where the shuttle stops'],
    cur: ['curation', 'What a seating is like', 'How seating works'],
  };
  var COL =
    null; /* Dec 9: on People, Sleep, Travel and Extras the same calls draw TILES: acc() and row() collect their choices and tileWrap() lays them out */
  function acc(id, on, t, p, pr, body, soldOut) {
    if (COL) {
      COL.push({ id: id, on: !!on, t: t, p: p, pr: pr, body: body, so: !!soldOut });
      return COL.length === 1 ? '<!--t7tiles-->' : '';
    }
    var open = U.open[U.step] === id,
      mk = MK[id];
    return (
      '<div class="t7-acc' +
      (on ? ' on' : '') +
      (soldOut ? ' sold' : '') +
      '"><button type="button" class="t7-ah" data-a="acc" data-id="' +
      id +
      '" aria-expanded="' +
      (open ? 'true' : 'false') +
      '">' +
      pk(on) +
      '<span><h3>' +
      t +
      '</h3><p>' +
      p +
      '</p></span><span class="pr">' +
      (soldOut ? '<span class="t7-tag">Sold out</span>' : pr) +
      '</span></button>' +
      (mk
        ? '<button type="button" class="t7-mlink" data-a="panel" data-id="' + mk[0] + '">' + mk[1] + ' →</button>'
        : '') +
      (open && body && !soldOut ? '<div class="t7-ab">' + body + '</div>' : '') +
      '</div>'
    );
  }
  var HPOS = {
    /* Dec 24: Photo Catalog's focus points (ticket_journey_picks draft2) */
    'i/ppl/tk8-adults.jpg': '70% 70%',
    'i/ppl/tk8-teens.jpg': '42% 45%',
    'i/ppl/tk8-kids.jpg': '50% 62%',
    'i/ppl/tk8-tent.jpg': '57% 48%',
    'i/ppl/tk8-vehicle.jpg': '54% 49%',
    'i/ppl/tk8-near.jpg': '45% 50%',
    'i/ppl/tk8-drive.jpg': '12% 62%',
    'i/ppl/tk8-shuttle.jpg': '38% 30%',
    'i/ppl/tk8-bike.jpg': '48% 30%',
    'i/ppl/tk8-cup.jpg': '45% 63%',
    'i/ppl/tk8-give.jpg': '49% 50%',
    'i/ppl/tk8-day-wed.jpg': '60% 60%',
    'i/ppl/tk8-day-thu.jpg': '55% 50%',
    'i/ppl/tk8-day-fri.jpg': '44% 45%',
    /* Dec 20: Photo Catalog's focus points (draft6) */
    'i/ppl/tk-j1-cherryhill.jpg': '63% 50%',
    'i/ppl/tk-j4-frontgate.jpg': '20% 47%',
    'i/ppl/tk-j5-curation.jpg': '59% 61%',
    'i/ppl/tk-j6-paddock-dusk.jpg': '55% 54%',
    'i/ppl/tk-j7-market.jpg': '49% 22%',
    'farmmap/h/welcomelot0.webp': '50% 42%',
    'i/ppl/kids-a.jpg': '50% 40%',
    'i/ppl/teens-icecream.jpg': '50% 30%',
    'farmmap/h/southcamp1.webp': '50% 55%',
    'i/ppl/tk-give-crew.jpg': '50% 45%',
    'i/ppl/tk-near-bus.jpg': '50% 35%',
    'i/ppl/tk-bike-arrive.jpg': '50% 40%',
    'farmmap/h/farmhouse3.webp': '50% 40%',
    'farmmap/h/welcomelot2.webp': '50% 30%',
    'farmmap/h/welcomelot3.webp': '50% 50%',
    'farmmap/h/curation3.webp': '50% 45%',
    'i/xc/comedycrowd.webp': '50% 25%',
  };
  /* Dec 15: one short line per tile for the photo (copy_review-205, work/copy_review/tickets/ticket_step_lines_dec15_draft1.csv) */
  var STORY = {
    adult: 'Four days of music, woods and long summer nights.',
    teen: 'Room to roam, new bands to find, and friends to find them with.',
    dteen: 'All four days for teens, at half the 4-Day: less than their day tickets.',
    kid: 'Coyote is the family home base, with kids camp, games and a stage of their own.',
    tent: 'Pitch your tent on the farm and wake up near the music.',
    veh: 'Your van is your camp; the music is a short walk away.',
    none: 'A real bed at night, back on the farm by the first set.',
    drive: 'Park at the Welcome Lot, then walk or ride the shuttle in.',
    shuttle: 'Ride MAX to Lents Town Center; the shuttle does the rest.',
    bike: 'Ride in with the group; your gear rides along for you.',
    drop: 'Get dropped at the Farmhouse entrance and walk right in.',
    cur: 'A chef and an artist, one night, long tables hidden on the farm.',
    dish: 'Your own steel cup and plate, washed and reused all weekend.',
    give: 'Help fund builds that go on to serve neighbors after August.',
  };
  var DAYSTORY = 'Four days on a farm in the hills, every stage within a walk.';
  /* the phone-size copy of a photo when there is one (0062) */
  function phonePhoto(src) {
    return window.__pkPhonePhoto ? window.__pkPhonePhoto(src) : src;
  }
  function hero(big, img, eb, h, lead, link) {
    if (!big) return '<div class="t7-head"><div class="t7-eb">' + eb + '</div><h1>' + h + '</h1></div>';
    return (
      '<div class="t7-hero' +
      (big ? '' : ' sm') +
      '" style="background-image:url(' +
      phonePhoto(img) +
      ');background-position:' +
      (HPOS[img] || '50% 35%') +
      '"><div class="tx"><div class="t7-eb">' +
      eb +
      '</div><h1>' +
      h +
      '</h1>' +
      (big && lead ? '<div class="t7-lead">' + lead + '</div>' : '') +
      '</div>' +
      (link || '') +
      '</div>'
    );
  }

  /* ---------- order lines, editable ---------- */
  var PWRID = /^(w|s)(car|van|rv)p$/,
    PASSID = /^(p4|p3|d2|dthu|dfri|dsat|dsun)$/,
    VEHID = /^(wcar|scar|wvan|svan|wrv|srv)$/,
    PARKID = /^(wpark|opark|pthu|pfri|psat|psun|dpark)$/;
  function groupOf(l) {
    return PASSID.test(l.id) || /^(teen|child|patron|early)$/.test(l.id)
      ? 'Passes'
      : VEHID.test(l.id) || PWRID.test(l.id)
        ? 'Camping'
        : PARKID.test(l.id) || l.id === 'shuttle' || l.id === 'bike'
          ? 'Getting there'
          : 'Extras';
  }
  function lineCtl(l, r) {
    if (PASSID.test(l.id) && (r.pass === l.id || (r.pass === 'd1' && r.day === l.id)))
      return st('n:adult', r.adult, 1, 12, l.n);
    if (l.id === 'patron') return st('n:adult', r.adult, 1, 12, l.n);
    if (l.id === 'teen') return st('n:teen', r.teen, 0, 12, l.n);
    if (l.id === 'child') return st('n:kid', r.kid, 0, 12, l.n);
    if (VEHID.test(l.id)) return st('n:sites', r.sites, 1, 6, l.n);
    if (PARKID.test(l.id)) return st('n:car', r.car, 1, 12, l.n);
    if ((r.x || {})[l.id] !== undefined) return st('x:' + l.id, r.x[l.id], 0, 12, l.n);
    return '';
  }
  function linesHTML(withCtl) {
    var o = ord(),
      r = rec(),
      G = {},
      order = ['Passes', 'Camping', 'Getting there', 'Extras'];
    o.record = r;
    var L = K().order().lines ? lineObjs() : [];
    L.forEach(function (l) {
      var g = groupOf(l);
      (G[g] = G[g] || []).push(l);
    });
    return (
      '<div class="t7-lns">' +
      order
        .filter(function (g) {
          return G[g];
        })
        .map(function (g) {
          return (
            '<h4>' +
            g +
            '</h4>' +
            G[g]
              .map(function (l) {
                var c = withCtl ? lineCtl(l, r) : '';
                return (
                  '<div class="t7-ln' +
                  (withCtl ? ' ed' : '') +
                  '"><span class="nm"><b>' +
                  esc(l.n) +
                  (!c && l.q > 1 ? ' ×' + l.q : '') +
                  '</b></span>' +
                  (withCtl ? c || '<span></span>' : '') +
                  '<span class="p">' +
                  (l.amt ? money(l.amt) : l.id === 'tent' ? 'Included' : 'Free') +
                  '</span><button type="button" class="x" data-a="rm" data-id="' +
                  l.id +
                  '" aria-label="Remove ' +
                  esc(l.n) +
                  '">✕</button></div>'
                );
              })
              .join('')
          );
        })
        .join('') +
      '</div>'
    );
  }
  function sharePlan() {
    /* the plan as plain text, plus a link where friends can price their own (pl2.js does the same for the hub) */
    var o = ord(),
      r = rec(),
      txt =
        'My Pickathon plan, Aug 5–8: ' +
        lineObjs()
          .map(function (l) {
            return (l.q > 1 ? l.q + ' × ' : '') + l.n;
          })
          .join(', ') +
        '. About ' +
        o.totalS +
        ' with the fee.',
      url = location.href.split('#')[0] + '#/tickets/days?trip=1';
    var say = function (m) {
      var el = document.getElementById('t7-shared');
      if (el) {
        el.hidden = !m;
        el.textContent = m;
      }
    };
    if (navigator.share) {
      navigator.share({ title: 'My Pickathon plan', text: txt, url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt + ' ' + url).then(
        function () {
          say('Copied. Paste it into a message.');
        },
        function () {
          say(txt + ' ' + url);
        }
      );
      return;
    }
    say(txt + ' ' + url);
  }
  function lineObjs() {
    var o = ord();
    return (o.items || []).map(function (it) {
      var u = it.unit ? unit(it.id) || it.unit : 0;
      return { id: it.id, q: it.qty, n: it.name, amt: Math.round(u * it.qty * 100) / 100 };
    });
  }
  function count() {
    return lineObjs().reduce(function (a, l) {
      return a + (l.q || 1);
    }, 0);
  }
  function removeLine(id) {
    var r = rec(),
      o = {};
    if (PASSID.test(id) || id === 'patron') {
      var hit = function (g) {
        return id === 'patron' ? g.pass === 'pat' : g.pass === id || (g.pass === 'd1' && g.day === id);
      };
      U.undo = JSON.stringify({ r: r, g: U.g || [], gn: U.gn || 0 });
      var mainAll = [{ pass: r.pass, day: r.day, adult: r.adult, teen: r.teen, kid: r.kid, wed: r.wed }]
        .concat(mainMore(r))
        .filter(function (g) {
          return g.pass && !hit(g);
        });
      var G2 = [];
      (U.g || []).forEach(function (g) {
        // a group keeps only the days whose tickets are still in the order
        var on = Object.assign({}, g.on || {}),
          ps = gPasses(g);
        if (!ps.some(hit)) {
          G2.push(g);
          return;
        }
        if (id === 'p4' || id === 'p3' || id === 'd2' || id === 'patron') return; // the group's whole pass went
        delete on[id];
        delete on.w;
        var ng = Object.assign({}, g, { on: on });
        if (gPasses(ng).length) G2.push(ng);
      });
      if (!mainAll.length && G2.length) {
        // nothing left of the main group: the first other-days group moves up
        var up = G2.shift();
        mainAll = gPasses(up);
      }
      U.g = G2;
      U.gn = 0;
      U.on = null;
      U.pat = false;
      if (!mainAll.length) {
        keep();
        K().clear();
        K().set({ sleep: r.sleep, go: r.go, x: r.x, car: r.car });
        go('days');
        return;
      }
      var gp = groupPasses();
      U.gn = gp.length;
      keep();
      var f = mainAll[0];
      set({
        pass: f.pass,
        day: f.day || null,
        adult: f.adult,
        teen: f.teen || 0,
        kid: f.kid || 0,
        wed: !!f.wed,
        more: mainAll.slice(1).concat(gp),
      });
      return;
    }
    if (id === 'teen') o.teen = 0;
    else if (id === 'child') o.kid = 0;
    else if (id === 'early') {
      o.wed = false;
      if (U.on) delete U.on.w;
    } else if (VEHID.test(id) || PWRID.test(id)) {
      if (PWRID.test(id)) o.pwr = false;
      else o.sleep = 'tent';
    } else if (PARKID.test(id) || id === 'shuttle' || id === 'bike') {
      var gone = id === 'shuttle' ? 'shuttle' : id === 'bike' ? 'bike' : 'drive',
        left = (r.modes || []).filter(function (m) {
          return m !== gone;
        });
      o.modes = left;
      o.go = left[0] || 'later';
    }
    else {
      var x = Object.assign({}, r.x || {});
      delete x[id];
      o.x = x;
    }
    set(o);
  }

  /* ---------- steps ---------- */
  function nextStep(s) {
    var i = STEPS.indexOf(s) + 1,
      r = rec();
    var n = STEPS[i];
    if (n === 'stay' && !camps(r)) n = 'go';
    return n;
  }
  function prevStep(s) {
    var i = STEPS.indexOf(s) - 1,
      r = rec();
    var p = STEPS[i];
    if (p === 'stay' && !camps(r)) p = 'who';
    return p;
  }
  var BARX = null,
    VCHIPS = '';
  /* Dec 17 (design_studio-497 a, Zale go 20:19): a waiting Continue is an outline, still tappable; a tap says what's missing */
  function waitWhy(nod) {
    return nod || U.step === 'days'
      ? 'Pick your days first'
      : U.step === 'stay' && U.lk && U.lk.stay === 'veh'
        ? 'Pick a camp for your vehicle'
        : { who: 'Add at least one adult', stay: 'Pick where you’ll sleep', go: 'Pick how you’ll get there' }[U.step] ||
          'Pick one to continue';
  }
  function waitAttr(ok, nod) {
    return ok ? '' : ' aria-disabled="true" data-why="' + esc(waitWhy(nod)) + '"';
  }
  function sayWhy(b) {
    var box = b.closest('.t8-bar, .t8-oc, .t7-bar, .t7-hbar, .t7-snav, .t7h-r, .t7-side') || b.parentNode,
      old = box.querySelector('.t7-wwhy, .t8-why');
    if (old) old.remove();
    var d = document.createElement('div');
    d.className = box.closest('.t8-page') ? 't8-why' : 't7-wwhy';
    d.setAttribute('role', 'status');
    d.textContent = b.getAttribute('data-why') || 'Pick one to continue';
    box.appendChild(d);
    clearTimeout(sayWhy.t);
    sayWhy.t = setTimeout(function () {
      if (d.parentNode) d.remove();
    }, 2600);
  }
  function bar(nextLabel, ok, nextTo) {
    if (t8on()) return bar8(nextLabel, ok, nextTo);
    BARX = { label: nextLabel, ok: ok, to: nextTo };
    var n = count(),
      o = ord(),
      i = STEPS.indexOf(U.step),
      pv = i > 0 ? prevStep(U.step) : '',
      nod = !rec().pass && !n && U.step !== 'days';
    if (nod) {
      ok = false;
      pv = 'days';
    }
    return (
      '<div class="t7-bar' +
      (nextTo === 'none' ? ' solo' : '') +
      '"><div class="r">' +
      (pv
        ? '<button type="button" class="t7-btn t7-bk" data-a="goto" data-id="' +
          pv +
          '" aria-label="Previous step">←</button>'
        : '') +
      '<button type="button" class="t7-ord" data-a="cart"><span><small>' +
      (U.door === 'trip' ? 'Trip estimate' : 'Your order' + (n ? ' · ' + n + (n === 1 ? ' item' : ' items') : '')) +
      '</small><b>' +
      (n ? o.totalS : U.step === 'days' ? 'Tap your days' : '—') + /* Dec 17 (User Testing): "$0" before any pick read as a price; on Days the bar says what to do, like Home's */
      '</b></span><i aria-hidden="true">⌃</i></button>' +
      (nextTo === 'none'
        ? ''
        : '<button type="button" class="t7-btn t7-pri" data-a="' +
          (nextTo === 'checkout' ? 'checkout' : 'next') +
          '"' +
          waitAttr(ok, nod) +
          '>' +
          nextLabel +
          (ok ? ' →' : '') +
          '</button>') +
      '</div>' +
      (U.undo
        ? '<div class="t7-hint">Removed. <button type="button" class="t7-glink" data-a="undo">Undo</button></div>'
        : ok
          ? ''
          : nod
            ? '<div class="t7-hint"><button type="button" class="t7-glink" data-a="goto" data-id="days">Pick your days to see a total</button></div>'
            : '<div class="t7-hint">' +
              ({ go: 'Pick how you’ll get there', days: 'Tap your days to continue' }[U.step] ||
                'Pick one to continue') +
              '</div>') +
      '</div>'
    );
  }
  function prow(p) {
    /* Dec 9: live price row under the pass card: Adults, Teens, Kids (teens half at weekend passes; one price for 13 and up on day tickets; Patron any age) */
    var wk = p.k === 'p3' || p.k === 'p4',
      pat = U.pat || p.k === 'pat',
      th = wk ? money(unit('teen')) : money(p.each);
    var cell = function (t, sub, v) {
      return '<div><small>' + t + '</small><b class="num">' + v + '</b><span>' + sub + '</span></div>';
    };
    return (
      '<div class="t7-prow">' +
      (pat
        ? cell('Anyone', 'any age', money(p.each))
        : wk
          ? cell('Adults', '18 and up', money(p.each)) +
            cell('Teens', '13 to 17', th) +
            cell('Kids', '12 and under', 'Free')
          : cell('Adults and teens', '13 and up, day tickets', money(p.each)) + cell('Kids', '12 and under', 'Free')) +
      '</div>'
    );
  }
  var DB = null;
  window.__pkTkImg = IMG; /* the pay page (1120) reads the Review photo from here */
  var DAYIMG = {
    w: 'i/ppl/tk8-day-wed.jpg' /* Dec 24 (draft2): Wed PHO-0032424 Grove by day, Thu PHO-0020093 Lucky Barn, Fri PHO-0020126 Windmill crowd */,
    dthu: 'i/ppl/tk8-day-thu.jpg',
    dfri: 'i/ppl/tk8-day-fri.jpg',
    dsat: 'i/ppl/tk-day2-sat.jpg',
    dsun: 'i/ppl/tk-day2-sun.jpg',
  }; /* Dec 9 (Zale): the Days photo follows the day you look at, and every day carries excitement. 2026 picks from Photo Catalog (photo_catalog-127): Wed PHO-0042315 arrivals at the welcome boards, Thu PHO-0046006 first dancing at the Grove, Fri PHO-0042579 dancing at the Woods, Sat PHO-0042684 Galaxy Barn arms up, Sun PHO-0045486 families at Coyote. 
     Dec 11 (Zale): stronger day heroes, a different place each night (photo_catalog-189/-192): Thu stays PHO-0046006 until a new pick (band in the top third),
     Fri PHO-0042596 packed Galaxy Barn, Sat PHO-0040661 bass passed over the crowd in the Woods, Sun PHO-0015821 Goth Babe crowd surf at Cherry Hill. */
  function days() {
    DP = null;
    DB = null;
    /* Dec 13: Home's section always shows the passes; "Already have a pass" only changes the Tickets page (it left Home stuck on "Prices are loading") */
    if (rec().pass === 'none' && !(root && root.classList.contains('t7-hm')))
      return (
        hero(false, '', 'Already have a pass', 'Add to your pass') +
        '<div class="t7-q"><div class="t7-alert"><b>You’re adding to a pass you already have.</b><p>Pick camping, parking or meals on the next steps. Your pass isn’t part of this order.</p></div><button type="button" class="t7-glink" data-a="newpass">Buy passes instead</button></div>' +
        bar('Continue', true)
      );
    var r = rec(),
      p = plan(),
      on = U.on,
      o = ord();
    if (U.back0 === undefined) {
      U.back0 = !!r.pass && count() > 0;
      keep();
    }
    /* Dec 20 (Zale): whenever someone comes back into the ticket path with an order already started, step one shows it with a
       Finish your order bar, until they touch the days.
       Dec 24 (Zale 02:50 and 03:00, "I'm kinda trapped here"): that now holds however they came back: the ticket button on any
       page, Home's panel, the app reopened, a reload. An order that got past step one always shows "Your order is saved. Start
       over" and Finish your order here, until a day is changed in this visit (U.dt). The old test missed most ways back in. */
    var ls0 = '';
    try {
      ls0 = localStorage.getItem('pk27step') || '';
    } catch (x) {}
    var back = !!r.pass && count() > 0 && STEPS.indexOf(ls0) > 0 && !U.dt;
    if (!unit('p3') && !unit('p4')) {
      if (!U.t0) U.t0 = Date.now();
      var wait = Date.now() - U.t0 < 8000;
      if (wait)
        setTimeout(
          function () {
            if (U.step === 'days') draw();
          },
          8100 - (Date.now() - U.t0)
        );
      return (
        hero(false, '', 'Aug 5–8 · Happy Valley, Oregon', 'Come this August') +
        '<div class="t7-q"' +
        (wait
          ? ' aria-busy="true"><span class="t7-ph" style="width:70%"></span><span class="t7-ph tile"></span><span class="t7-ph" style="width:55%"></span>'
          : '><div class="t7-alert err" role="alert"><b>Prices didn’t load.</b><p>Check your connection, then try again.</p></div><button type="button" class="t7-btn t7-pri" data-a="reload" style="width:100%">Try again</button>') +
        '</div>'
      );
    }
    var gone = {};
    DK.forEach(function (d) {
      var q = {};
      q[d] = true;
      var gp = K().guidePlan ? K().guidePlan(q, false) : null;
      gone[d] = !!(gp && gp.sold);
    });
    var look =
      U.look && DAYF[U.look]
        ? U.look
        : on.dsat ||
            (!on.w &&
              !DK.some(function (d) {
                return on[d];
              }))
          ? 'dsat'
          : DK.filter(function (d) {
              return on[d];
            })[0] || 'dsat';
    /* Dec 20 (Zale 21:30): before any day is picked, Come this August shows its own photo (J1-1, the Cherry Hill crowd); a tapped day still shows that day */
    var noPick =
      !U.look &&
      !on.w &&
      !DK.some(function (d) {
        return on[d];
      });
    var cal = DK.map(function (d) {
      var L = DL[d],
        dis = U.pat || gone[d],
        lk =
          d === look &&
          /* Dec 14: on Home, before any pick the photo carries the press quote, so no day looks picked */
          !(root && root.classList.contains('t7-hm') && !on.w && !DK.some(function (x) {
            return on[x];
          }));
      return (
        '<button type="button" class="t7-cal t7-tile' +
        (on[d] || U.pat ? ' on' : '') +
        (lk ? ' lk' : '') +
        (gone[d] ? ' sold' : '') +
        '" data-a="day" data-id="' +
        d +
        '" role="checkbox" aria-checked="' +
        (on[d] || U.pat ? 'true' : 'false') +
        '"' +
        (dis ? ' disabled' : '') +
        '><span class="bd">' +
        L[0] +
        '</span><span class="dn">' +
        L[1] +
        '</span>' +
        (gone[d] ? '<small class="so">Sold out</small>' : d === 'w' ? '<small>early</small>' : '') +
        '</button>'
      );
    }).join('');
    var DF = DAYF[look],
      dpanel =
        '<div class="t7-dpanel" aria-live="polite"><small>' +
        DF[0] +
        '</small><h3>' +
        DF[1] +
        '</h3>' +
        facts(DF[3]) +
        '</div>';
    var res =
      p && p.k
        ? '<div class="t7-card"><small>' +
          (p.k === 'days' ? 'That’s' : 'That’s the') +
          '</small><h3>' +
          esc(p.name) +
          '</h3><p>' +
          esc(p.meta) +
          '</p><div class="pr"><b class="num">' +
          money(p.each) +
          '</b><span>' +
          (U.pat ? 'per person' : 'per adult') +
          '</span></div></div>' +
          prow(p)
        : '';
    /* Dec 11 (Zale): Home on a phone shows the price for the days picked in ONE compact card, so the photo, the days, the price and the
       checkout bar fit the first screen. Same facts as the card and the age row (which wider screens keep). */
    var cp = '';
    if (p && p.k) {
      var cwk = p.k === 'p3' || p.k === 'p4',
        cpat = U.pat || p.k === 'pat';
      cp =
        '<div class="t7h-cp"><div class="t7h-cp1"><span class="l"><small>' +
        (p.k === 'days' ? 'That’s' : 'That’s the') +
        '</small><b>' +
        esc(p.name) +
        '</b><i>' +
        esc(p.meta) +
        '</i></span><span class="r"><b class="num">' +
        money(p.each) +
        '</b><small>' +
        (cpat ? 'per person' : cwk ? 'per adult' : 'adults and teens') +
        '</small></span></div><p class="t7h-cp2">' +
        (cpat ? 'Any age, one per person' : cwk ? 'Teens ' + money(unit('teen')) + ' · Kids 12 and under free' : 'Kids 12 and under free') +
        '</p></div>';
    }
    var dayFrom = Math.min.apply(null, ['dthu', 'dfri', 'dsat', 'dsun'].map(unit).filter(Boolean));
    var up = '';
    if (p && p.k === 'p3' && !U.pat) {
      var miss = ['dthu', 'dfri', 'dsat', 'dsun'].filter(function (d) {
        return !on[d];
      })[0];
      if (miss)
        up =
          '<button type="button" class="t7-up" data-a="day" data-id="' +
          miss +
          '"><span>Add ' +
          { dthu: 'Thursday', dfri: 'Friday', dsat: 'Saturday', dsun: 'Sunday' }[miss] +
          '</span><b>+' +
          money(unit('p4') - unit('p3')) +
          ' · 4-Day Pass</b></button>';
    } else if (p && p.k && !/^(p3|p4)$/.test(p.k) && !U.pat && p.each) {
      var DN = { dthu: 'Thursday', dfri: 'Friday', dsat: 'Saturday', dsun: 'Sunday' };
      if (on.dthu && !sold('p4') && unit('p4') > p.each)
        up =
          '<button type="button" class="t7-up" data-a="go4"><span>Make it all four days: the 4-Day Pass, tent camping included</span><b>+' +
          money(unit('p4') - p.each) +
          ' a person</b></button>';
      else if (!on.dthu && !sold('p3') && unit('p3') > p.each) {
        var need = ['dfri', 'dsat', 'dsun']
          .filter(function (d) {
            return !on[d];
          })
          .map(function (d) {
            return DN[d];
          });
        up =
          '<button type="button" class="t7-up" data-a="go3"><span>' +
          (need.length ? 'Add ' + need.join(' and ') + ' and it’s the 3-Day Pass' : 'Get the 3-Day Pass') +
          ', tent camping included</span><b>+' +
          money(unit('p3') - p.each) +
          ' a person</b></button>';
      }
    } else if (p && p.k === 'p4' && !U.pat && !on.w)
      up =
        '<button type="button" class="t7-up" data-a="day" data-id="w"><span>Add Wednesday early arrival</span><b>+' +
        money(unit('early')) +
        ' a person</b></button>';
    var wb = back
      ? '<div class="t7-wb"><b>' +
        (U.door === 'trip' ? 'Pick up your plan.' : 'Pick up where you left off.') +
        '</b><p>' +
        esc(o.summary || '') +
        ' · ' +
        o.totalS +
        '</p><div class="t7-two"><button type="button" class="t7-btn t7-pri" data-a="resume">' +
        (U.door === 'trip' ? 'See your plan' : 'Finish your order') +
        ' →</button><button type="button" class="t7-btn t7-sec" data-a="restart">Start over</button></div></div>'
      : '';
    var alt = sold('patron')
      ? '<p class="t7-alt">Patron Pass · sold out</p>'
      : '<button type="button" class="t7-alt' +
        (U.pat ? ' on' : '') +
        '" data-a="pat">' +
        (U.pat
          ? 'Patron Pass picked. <u>Undo</u>'
          : '<b>Patron Pass · ' +
            money(unit('patron')) +
            '</b><span>Backstage all weekend<i class="t7-alt-more">, meals in the artist village and early entry Wednesday. Any age.</i></span>') /* Dec 15: short phones show only the first clause (CSS hides .t7-alt-more), never a cut-off sentence */ +
        '</button>';
    var soldA =
      p && p.sold
        ? '<div class="t7-alert"><b>Those days are sold out.</b><p>Try other days' +
          (sold('patron') ? '' : ', or the Patron Pass') +
          '.</p></div>'
        : '';
    // Desktop (Zale, Dec 6): the question on the left, the answer in the right column (photo, then the pass, Add a day, Patron, Next)
    DB = {
      none:
        !window.__pkTkTapped ||
        (!on.w && !DK.some(function (d) {
          return on[d];
        })) /* Dec 14 (Zale): the press quote shows on Home's photo until a day is tapped in this visit; picks saved from an earlier visit don't hide it */,
      img: (noPick ? IMG.hero : DAYIMG[look] || IMG.hero),
      cal: cal,
      dpanel: dpanel,
      res: res,
      cp: cp,
      up: up,
      alt: alt,
      soldA: soldA,
      ok: !!(p && p.k),
      price:
        (sold('p3') ? '3-Day sold out' : '3-Day ' + money(unit('p3'))) +
        ' · ' +
        (sold('p4') ? '4-Day sold out' : '4-Day ' + money(unit('p4'))),
    };
    DP = {
      wb: wb,
      ans: soldA + res + up + alt,
      ok: !!(p && p.k),
      price:
        (sold('p3') ? '3-Day sold out' : '3-Day ' + money(unit('p3'))) +
        ' · ' +
        (sold('p4') ? '4-Day sold out' : '4-Day ' + money(unit('p4'))),
    };
    {
      /* Dec 18 rebuild: Thu to Sun as four day tiles (a cream ring when picked, never gold), the pass as a quiet block,
         then Wednesday and the Patron Pass as check rows (design_studio-507: Patron's price in its line) */
      var d4 = ['dthu', 'dfri', 'dsat', 'dsun']
        .map(function (d) {
          var pon = on[d] || U.pat;
          return (
            '<button type="button" class="t8-day' +
            (pon ? ' on' : '') +
            (gone[d] ? ' sold' : '') +
            '" data-a="day" data-id="' +
            d +
            '" role="checkbox" aria-checked="' +
            (pon ? 'true' : 'false') +
            '"' +
            (U.pat || gone[d] ? ' disabled' : '') +
            '><span>' +
            DL[d][0] +
            '</span><b class="num">' +
            DL[d][1] +
            '</b>' +
            /* Dec 23 (Zale 14:26, design_studio-1140): each day button carries its own price, so the first price read is on the thing you tap */
            (gone[d] ? '<small>Sold out</small>' : unit(d) > 0 ? '<small class="t8-dp">' + money(unit(d)) + '</small>' : '') +
            '</button>'
          );
        })
        .join('');
      var pw8 = U.pat || (p && p.k === 'pat'),
        wk8 = p && (p.k === 'p3' || p.k === 'p4');
      var pass8 =
        p && p.k
          ? '<div class="t8-pass"><div><p class="t8-k">Your pass</p><p class="t8-pn">' +
            esc(p.name) +
            '</p><p class="t8-pm">' +
            esc(p.meta) +
            '</p><p class="t8-pm">' +
            (pw8 ? 'Any age, one per person.' : wk8 ? 'Teens ' + money(unit('teen')) + '. Kids 12 and under free.' : 'Kids 12 and under free.') +
            '</p>' +
            /* Dec 19 (user_testing-37): Friday + Saturday becomes the 3-Day because the 3-Day costs less than the two days on their own
               (Thu, Sat, Sun the same for the 4-Day). Say so, with the numbers, so nobody thinks a day was added to charge more.
               Every figure comes from the price data; the line shows only when the pass really is cheaper. */
            (function () {
              if (!wk8 || U.pat) return '';
              var cov = p.k === 'p4' ? ['dthu', 'dfri', 'dsat', 'dsun'] : ['dfri', 'dsat', 'dsun'],
                NM = { dthu: 'Thursday', dfri: 'Friday', dsat: 'Saturday', dsun: 'Sunday' },
                raw = cov.filter(function (d) {
                  return U.on && U.on[d];
                }),
                add = cov.filter(function (d) {
                  return !(U.on && U.on[d]);
                });
              if (!raw.length || !add.length) return '';
              var sep = raw.reduce(function (t, d) {
                  return t + unit(d);
                }, 0),
                pp = unit(p.k);
              if (!(sep > pp)) return '';
              var nm = function (a) {
                return a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
              };
              return (
                '<p class="t8-pm">' +
                esc(nm(raw.map(function (d) { return NM[d]; }))) +
                ' on their own: ' +
                money(sep) +
                '. The ' +
                (p.k === 'p4' ? '4-Day' : '3-Day') +
                ' is ' +
                money(sep - pp) +
                ' less and adds ' +
                esc(nm(add.map(function (d) { return NM[d]; }))) +
                '.</p>'
              );
            })() +
            '</div></div>' /* Studio -841 #3: one price, in the bar */
          : /* Dec 23 (Zale 14:26): the day prices sit on the day buttons now; this line gives the reason to buy today (rulebook: "Tickets are
               running out" in every round, no end date), the pass prices and what is included */
            /* Dec 25 (user_testing-69, Zale's go 22:27): the two passes get a line each, with the days and the price, before anything is
               tapped; they sat in the small print. A tap picks those days. Prices are the same, from the price data. */
            [
              ['p3', 'go3', '3\u2011Day Pass', 'Fri\u2013Sun'],
              ['p4', 'go4', '4\u2011Day Pass', 'Thu\u2013Sun'],
            ]
              .map(function (x) {
                var so = sold(x[0]);
                return (
                  '<button type="button" class="t7-up" style="align-items:center"' +
                  (so ? ' disabled' : ' data-a="' + x[1] + '"') +
                  '><span>' + x[2] + ' · ' + x[3] + '</span><b class="num">' + (so ? 'Sold out' : money(unit(x[0]))) + '</b></button>'
                );
              })
              .join('') +
            '<div class="t8-pass none"><p class="t8-pm"><b class="t8-now">' +
            (o.roundName ? esc(o.roundName) + ' prices. ' : '') +
            'Tickets are running out.</b>' +
            /* Dec 23 (Zale 15:30): the pass price is a big number to meet cold; when the payment plan switch is on, say so here */
            (o.planOffer ? ' Orders over ' + esc(o.planMinS) + ' can be paid monthly.' : '') +
            ' Tent camping included, kids 12 and under free, fee included in every price.</p></div>';
      var wed8 = gone.w
        ? t8row({ id: 'w', ic: 'sun', k: 'so', t: 'Arrive Wednesday', l: 'Aug 4' })
        : t8row({
            id: 'w',
            ic: 'sun',
            k: 'chk',
            a: 'day',
            did: 'w',
            on: !!(on.w || U.pat),
            dis: U.pat,
            t: 'Arrive Wednesday',
            l: U.pat ? 'Aug 4 · included with the Patron Pass' : 'Aug 4 · +' + money(unit('early')) + ' a person',
          });
      var pat8 = sold('patron')
        ? t8row({ id: 'pat', ic: 'star', k: 'so', t: 'Patron Pass', l: 'Backstage all weekend · any age' })
        : t8row({
            id: 'pat',
            ic: 'star',
            k: 'chk',
            a: 'pat',
            on: !!U.pat,
            t: 'Patron Pass',
            l: 'Backstage all weekend · any age · ' + money(unit('patron')),
          });
      /* Dec 18 03:23 (Zale): Home's "Come this August" uses the same step one on every size */
      DB.t8 = { d4: d4, pass8: pass8, up: up && !(p && p.k === 'p4') ? up : '', wed8: wed8, pat8: pat8, soldA: soldA };
      if (t8on())
      return (
        (HM8
          ? t8hero((noPick ? IMG.hero : DAYIMG[look] || IMG.hero), 'Come this August', 'Aug 5–8 · Happy Valley, Oregon', '')
          : /* Dec 21 (Zale 15:10, Studio -1006): step one has one headline everywhere, the same as Home's */
            t8hero((noPick ? IMG.hero : DAYIMG[look] || IMG.hero), 'Come this August', U.door === 'trip' ? 'Plan your trip. Nothing is bought.' : 'Aug 5–8 · Happy Valley, Oregon', '')) +
        '<div class="t8-body t8-dq">' +
        (back && t8on()
          ? /* Dec 24 (Zale 03:00): Start over asks once before it empties the order */
            U.rsAsk
            ? '<div class="t8-wbx t8-wbq" role="group" aria-label="Start over"><span>Empty your order and start over?</span><button type="button" class="t8-link" data-a="restart">Yes, start over</button><button type="button" class="t8-link" data-a="keepit">Keep it</button></div>'
            : '<div class="t8-wbx">Your order is saved. <button type="button" class="t8-link" data-a="restart" data-id="ask">Start over</button></div>'
          : '') +
        '<div class="t8-days" role="group" aria-label="Your days">' +
        d4 +
        '</div>' +
        soldA +
        pass8 +
        (up && !(p && p.k === 'p4') ? up : '') +
        (U.wpo || on.w || U.pat
          ? '<div class="t8-rows t8-two">' + wed8 + pat8 + '</div>'
          : '<button type="button" class="t8-link t8-wpo" data-a="wpo">Arrive Wednesday or the Patron Pass</button>') +
        soldNote(on, gone) +
        '<button type="button" class="t8-link" data-a="haspass">Already have a pass? Add camping, parking or meals</button>' +
        '</div>' +
        (back ? bar8('Finish your order', true, 'resume') : bar('Continue', !!(p && p.k)))
      );
    }
    return (
      hero(
        true,
        (noPick ? IMG.hero : DAYIMG[look] || IMG.hero),
        U.door === 'trip' ? 'Plan your trip · nothing is bought' : 'Aug 5–8 · Happy Valley, Oregon',
        'Come this August',
        '',
        '' /* Dec 10 (Zale): day pop-ups off for now */
      ) +
      '<div class="t7-q t7-dq">' +
      (back
        ? '<div class="t7-wb t7-m1"><b>' +
          (U.door === 'trip' ? 'Pick up your plan.' : 'Pick up where you left off.') +
          '</b><p>' +
          esc(o.summary || '') +
          ' · ' +
          o.totalS +
          '</p><div class="t7-two"><button type="button" class="t7-btn t7-pri" data-a="resume">' +
          (U.door === 'trip' ? 'See your plan' : 'Finish your order') +
          ' →</button><button type="button" class="t7-btn t7-sec" data-a="restart">Start over</button></div></div>'
        : '') +
      '<div class="t7-dd">' +
      cal +
      '</div><div class="t7-hint' +
      (p && p.k ? ' has' : '') +
      '">' +
      '<p class="t7-pl">Almost every act plays two sets on two stages. Tap your days and we’ll find the ticket.<b>' +
      (o.roundName ? esc(o.roundName) + ' · ' : '') +
      (sold('p3') ? '<s>3-Day</s> sold out' : '3-Day ' + money(unit('p3'))) +
      ' · ' +
      (sold('p4') ? '<s>4-Day</s> sold out' : '4-Day ' + money(unit('p4'))) +
      ' · Tent camping included · Kids free · Fee included</b></p>' +
      '<div class="t7-m1 t7-hres">' +
      soldA +
      res +
      cp +
      up +
      '</div></div>' +
      soldNote(on, gone) +
      '<button type="button" class="t7-glink t7-hp' +
      (p && p.k ? ' t7-hpk' : '') +
      '" data-a="haspass">Already have a pass? Add camping, parking or meals →</button><div class="t7-m1">' +
      alt +
      '</div>' +
      '</div>' +
      bar('Continue', !!(p && p.k)).replace('class="t7-bar', 'class="t7-bar t7-m1')
    );
  }
  /* Dec 9 (Zale): Home's "Come this August" USES the Days step: photo left with the day tiles and day panel, Early Bird prices on the right (pass card and the adult/teen/kid row), Next as a cream round pill that hands off to Tickets. */
  function homeHTML() {
    days();
    if (!DB) return '<div class="t7h"><p class="t7-pl">Prices are loading…</p></div>';
    if (DB.t8) {
      /* Dec 18 03:23 (Zale): Home's ticket section is step one, the same on every size: four day tiles (cream ring), the pass as a
         quiet block, Wednesday and Patron as rows, one Continue. Laptops hold it in the order card's look on the right. */
      var T = DB.t8;
      return (
        '<div class="t7h t8h"><div class="t7h-l"><div class="t7h-ph" style="background-image:url(' +
        phonePhoto(DB.img) +
        ')" role="img" aria-label="Pickathon 2026 on the farm">' +
        homeTitle() +
        '</div><div class="t8-days" role="group" aria-label="Your days">' +
        T.d4 +
        '</div></div><div class="t7h-r t8h-r"><div class="t8-hcard">' +
        (DB.ok ? '' : '<div class="t8-k">Tap the days you’re coming</div>') +
        T.soldA +
        T.pass8.replace(/class="t7-up"/g, 'class="t8x-up"').replace(/<\/span><b /g, '</span> <b ') +
        T.up.replace(/class="t7-up"/g, 'class="t8x-up"').replace(/<\/span><b>/g, '</span> <b>') /* Studio -542: never "Thursday+$99.75" */ +
        '<div class="t8-rows">' +
        T.wed8 +
        T.pat8 +
        '</div><button type="button" class="t8-go full t8h-next' +
        (DB.ok ? '' : ' wait') +
        '" data-a="next"' +
        waitAttr(DB.ok, 1) +
        '>Continue</button></div></div></div>' +
        homeBar()
      )
        .replace(/<p(\s|>)/g, '<div$1')
        .replace(/<\/p>/g, '</div>');
    }
    var right = DB.ok
      ? DB.soldA + DB.res + DB.cp + DB.up + DB.alt
      : '<p class="t7h-pr">' + DB.price + '<br>Tent camping included · Kids free</p>' + DB.soldA + DB.alt;
    return (
      '<div class="t7h"><div class="t7h-l"><div class="t7h-ph" style="background-image:url(' +
      phonePhoto(DB.img) +
      ')" role="img" aria-label="Pickathon 2026 on the farm">' +
      homeTitle() +
      '</div>' +
      '<div class="t7-dd">' +
      DB.cal +
      '</div>' +
      '</div>' +
      '<div class="t7h-r">' +
      /* Dec 15 (Zale OK 19:57, design_studio-315 #3): on the laptop the column opens by asking for the days until one is picked */
      (DB.ok ? '' : '<p class="t7h-ask">Tap the days you’re coming</p>') +
      right +
      /* Dec 12 (Zale's laptop): Next uses the site's primary button, like the bar's; "Kids free" only when no Kids card says it */
      '<button type="button" class="t7-btn t7-pri t7h-next" data-a="next"' +
      waitAttr(DB.ok, 1) +
      '>Continue</button><p class="t7h-fine">' /* Dec 15 (Zale "Do it", Design Studio -246 fix 5): Continue */ +
      (DB.ok ? 'Fee included' : 'Pick your days first. Fee included.') /* Dec 14: "Kids free" is already said once above; Dec 15 (-315 #3): the waiting line says why */ +
      '</p></div></div>' +
      homeBar()
    );
  }
  /* Dec 11 (Zale: "put the words on the photo", fit the phone): the section's title and dates sit on the photo (phone CSS shows this
     copy and hides the stacked one; screen readers keep the real h2). Words come from Home's own heading, never typed twice. */
  function homeTitle() {
    var h = document.getElementById('h2-h4'),
      d = document.querySelector('#pkh2 .h2-s6l'),
      n = h && h.parentElement && h.parentElement.querySelector('.h2-btn');
    /* Dec 14 (Zale): the press quote rides on the ticket photo until a day is picked; picking a day brings that day's photo and words,
       and clearing the pick or starting a new order brings the quote back. One short quote per visit, chosen by Home (1140). */
    var pq = DB && DB.none && window.__pkHomeQuote;
    return (
      (pq
        ? '<figure class="t7h-pq"><blockquote>“' +
          esc(pq.q) +
          '”</blockquote><figcaption>' +
          esc(pq.o) +
          (pq.y ? ', ' + esc(pq.y) : '') +
          '</figcaption></figure>'
        : '') +
      '<div class="t7h-ttl" aria-hidden="true">' +
      (n ? '<b>' + esc(n.textContent) + '</b>' : '') +
      '<span class="t">' +
      esc(h ? h.textContent : 'Come this August') +
      '</span>' +
      (d ? '<span class="d">' + esc(d.textContent) + '</span>' : '') +
      '</div>'
    );
  }
  /* Dec 11 (Zale): on a phone the section fits the screen when you arrive: photo with its words, the day tiles and the checkout bar.
     The photo takes whatever height is left (never under 220px). The bar shows only once the section is on screen. */
  var fitRaf = 0,
    fitRes = 0,
    fitBase = 0,
    fitY = 0;
  function homeFit() {
    fitRaf = 0;
    var r = document.getElementById('tk7');
    if (!r || !r.classList.contains('t7-hm') || !r.isConnected || !r.getClientRects().length) {
      /* only when there is something to take off: this runs on every frame of every page's scroll (Dec 26) */
      if (/pk-hdr-tuck|tk7-hbar-on/.test(document.documentElement.className)) document.documentElement.classList.remove('pk-hdr-tuck', 'tk7-hbar-on');
      return;
    }
    var ph = r.querySelector('.t7h-ph'),
      dd = r.querySelector('.t7-dd'),
      bar = r.querySelector('.t7-hbar'),
      sec = document.getElementById('h2-h4'),
      H = document.documentElement;
    if (!ph) return;
    var phone = window.innerWidth < 768;
    if (phone) {
      var sc = ph.parentElement;
      while (sc && sc !== document.body) {
        var oy = getComputedStyle(sc).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && sc.scrollHeight > sc.clientHeight + 1) break;
        sc = sc.parentElement;
      }
      var top = sc && sc !== document.body ? sc.getBoundingClientRect().top : 0,
        bot = sc && sc !== document.body ? sc.getBoundingClientRect().bottom : window.innerHeight,
        bh = bar ? bar.offsetHeight || 102 : 0,
        avail = bot - top - bh,
        ddh = dd ? dd.offsetHeight : 90,
        rb = r.querySelector('.t7h-r'),
        /* room for the price for the days picked; reserved before the first pick too, and never shrunk, so the photo doesn't jump */
        rh = Math.max(rb ? rb.offsetHeight : 0, 150, fitRes);
      fitRes = rh;
      var h = Math.round(avail - ddh - rh - 12 - 12 - 12 - 16);
      /* Dec 19 (user_testing-32): on a 360x740 phone the photo fell to 180px and the title, date and quote crowded it; 240px floor (Home scrolls freely, Dec 18) */
      h = Math.max(240, Math.min(h, Math.round(window.innerWidth * 1.15)));
      /* sized with the header showing; while the header is tucked away the photo takes its room, growing as the header slides,
         so the days, prices and bar stay exactly where they are and no empty band opens at the bottom */
      if (!H.classList.contains('pk-hdr-tuck')) fitBase = h;
      r.style.setProperty('--t7h-phh', fitBase + (H.classList.contains('pk-hdr-tuck') ? parseFloat(H.style.getPropertyValue('--pk-hdrh')) || 0 : 0) + 'px');
      H.style.setProperty('--t7-hbarh', bh + 'px');
      /* Dec 11 (Zale: "a lot of space here"): the bar keeps its spot even while the cookie sheet is open; the sheet sits over it */
      var on = !!(sec && (sec.closest('.h2-bt') || sec).parentElement && ph.getBoundingClientRect().top < window.innerHeight * 0.6 && (Date.now() < (window.__pkTkAuto || 0) || r.getBoundingClientRect().bottom > window.innerHeight * 0.45)); /* Dec 14: the bar belongs to the ticket section only, not the footer */
      r.classList.toggle('t7-hbar-on', on);
      H.classList.toggle('tk7-hbar-on', on);
      /* Dec 11 (Zale): in the installed app the tabs are the navigation, so at the ticket section the header tucks away as you scroll
         down and slides back the moment you pull up. A phone browser keeps its header (it has no tabs). */
      var app = false /* Dec 14 17:45 (Zale, after trying it on his iPhone): Home scrolls freely on phones; no header tuck or lock at the ticket section */,
        y = sc && sc !== document.body ? sc.scrollTop : window.scrollY,
        dy = y - fitY;
      fitY = y;
      var hd = document.querySelector('#root header');
      if (hd && !H.classList.contains('pk-hdr-tuck')) H.style.setProperty('--pk-hdrh', hd.offsetHeight + 'px');
      /* Dec 11 (Zale): only as the section settles into place: once the photo reaches the header, a further scroll down pushes the
         header up; any pull up brings it back. */
      var hdB = hd && !H.classList.contains('pk-hdr-tuck') ? hd.getBoundingClientRect().bottom : top,
        near = ph.getBoundingClientRect().top <= hdB + 12;
      var was = H.classList.contains('pk-hdr-tuck'),
        pauto = Date.now() < (window.__pkTkAuto || 0);
      if (!pauto && (!app || !on)) H.classList.remove('pk-hdr-tuck');
      else if (!pauto && homeFit._dir < 0 && dy < -4) H.classList.remove('pk-hdr-tuck');
      else if (dy > 4 && near) H.classList.add('pk-hdr-tuck');
      /* Dec 14 (Zale: snap back, keep the footer): on phones too, coming down (or drifting into the footer) the page settles with the
         ticket photo at the top and the header away; a second scroll down from there reaches the footer; a pull up starts over */
      var pt = ph.getBoundingClientRect().top - top,
        vh = bot - top;
      if (pt > vh * 0.35) homeFit._pset = homeFit._pfoot = false;
      if (!pauto && homeFit._dir < 0 && dy < -4) homeFit._pset = homeFit._pfoot = false;
      if (!pauto && homeFit._pset && homeFit._dir > 0 && dy > 4) homeFit._pfoot = true;
      clearTimeout(homeFit._psnap);
      if (false /* Dec 14 17:45: no settle on phones (Zale) */ && !pauto && homeFit._dir > 0 && !homeFit._pfoot && pt < vh * 0.35 && pt > -vh * 1.5 && Math.abs(pt) > 6)
        homeFit._psnap = setTimeout(function () {
          var p3 = ph.getBoundingClientRect().top - (sc && sc !== document.body ? sc.getBoundingClientRect().top : 0);
          if (homeFit._pfoot || !(p3 < vh * 0.35 && p3 > -vh * 1.5 && Math.abs(p3) > 6)) return;
          homeFit._pset = true;
          window.__pkTkAuto = Date.now() + 1300;
          H.classList.add('pk-hdr-tuck');
          r.style.setProperty('--t7h-phh', fitBase + (parseFloat(H.style.getPropertyValue('--pk-hdrh')) || 0) + 'px');
          /* measure again once the header has gone and the photo has taken its room */
          setTimeout(function () {
            /* after the header's slide (0.25s), so the measure is final */
            (function () {
              var st0 = sc && sc !== document.body ? sc.getBoundingClientRect().top : 0,
                tgt = (sc && sc !== document.body ? sc.scrollTop : window.scrollY) + ph.getBoundingClientRect().top - st0;
              window.__pkTkAuto = Date.now() + 900;
              try {
                (sc && sc !== document.body ? sc : window).scrollTo({ top: tgt, behavior: 'smooth' });
              } catch (x) {}
              setTimeout(homeFitSoon, 1050); /* if anything interrupted the ease, check once more when it should be done */
            })();
          }, 300);
        }, 260);
      if (was !== H.classList.contains('pk-hdr-tuck'))
        r.style.setProperty('--t7h-phh', fitBase + (H.classList.contains('pk-hdr-tuck') ? parseFloat(H.style.getPropertyValue('--pk-hdrh')) || 0 : 0) + 'px');
    } else {
      r.classList.remove('t7-hbar-on');
      H.classList.remove('tk7-hbar-on');
      /* Dec 14 11:25 (Zale): on tablet and desktop the header stays; the page has a lock point that frames the ticket section under
         the header (centered when the screen is taller than the section). Scrolling down into it, the page settles there. Home has no
         footer now (its links live under More), so the ticket section is the end of the page. */
      H.classList.remove('pk-hdr-tuck');
      var hd2 = document.querySelector('#root header'),
        bt = (sec && (sec.closest('.h2-bt') || sec)) || r,
        y2 = window.scrollY,
        d2 = y2 - fitY;
      fitY = y2;
      if (hd2) H.style.setProperty('--pk-hdrh', hd2.offsetHeight + 'px');
      /* the section is one screen tall under the header with its content centered (1130), so the lock point is its top at the header */
      if (bt !== r && bt.offsetHeight < 4) bt = r.closest('section') || r; /* the heading moved onto the photo (Dec 14): lock on the section */
      H.style.setProperty('--pk-tk-bth', (bt.closest('section') ? 0 : bt.offsetHeight) + 'px');
      var lockOff = function () {
        var hb = hd2 ? Math.max(0, hd2.getBoundingClientRect().bottom) : 0;
        /* Dec 20 (design_studio-862 #6): the laptop two-pane step one locks flush under the header */
        var t2p = document.querySelector('#tk7.t7-hm .t8-2p'),
          tg = (t2p && t2p.closest('section')) || bt;
        return tg.getBoundingClientRect().top - hb;
      };
      window.__pkTkLockOff = lockOff;
      var off = lockOff(),
        auto = Date.now() < (window.__pkTkAuto || 0);
      /* Dec 14: the settle on tablet and desktop is Home's panel engine (1140); this keeps the lock point for Get tickets */
      void off;
      void auto;
    }
  }
  function homeFitSoon() {
    if (!fitRaf) fitRaf = requestAnimationFrame(homeFit);
  }
  if (!window.__pkHomeFit) {
    window.__pkHomeFit = 1;
    /* the settle follows the visitor's own direction (wheel, keys, finger), never scroll jumps from layout */
    var ty0 = null;
    window.addEventListener('wheel', function (e) { if (e.deltaY) homeFit._dir = e.deltaY > 0 ? 1 : -1; }, { passive: true, capture: true });
    window.addEventListener('keydown', function (e) { if (/^(ArrowDown|PageDown| |End)$/.test(e.key)) homeFit._dir = 1; else if (/^(ArrowUp|PageUp|Home)$/.test(e.key)) homeFit._dir = -1; }, true);
    window.addEventListener('touchstart', function (e) { ty0 = e.touches && e.touches[0] ? e.touches[0].clientY : null; }, { passive: true, capture: true });
    window.addEventListener('touchmove', function (e) { if (ty0 != null && e.touches && e.touches[0]) { var d = ty0 - e.touches[0].clientY; if (Math.abs(d) > 6) homeFit._dir = d > 0 ? 1 : -1; } }, { passive: true, capture: true });
    document.addEventListener('scroll', homeFitSoon, { capture: true, passive: true });
    window.addEventListener('resize', homeFitSoon);
    window.addEventListener('resize', function () {
      stepFit();
    });
    window.addEventListener('hashchange', function () {
      document.documentElement.classList.remove('pk-hdr-tuck');
      homeFitSoon();
    });
  }
  /* Dec 10 (Zale): Home keeps a checkout bar at the bottom of phones and the app from the start. With nothing picked it shows
     one adult on the 4-Day; once an order exists it shows the order. The helper line sits in the bar. */
  function homeBar() {
    var n = count(),
      o = ord(),
      ok = !!(DB && DB.ok),
      p4 = unit('p4'),
      box,
      act,
      lab = 'Continue'; /* Dec 15 (Zale, -246 fix 5) */
    if (n) {
      box =
        '<button type="button" class="t7-ord" data-a="cart" aria-label="Your order"><span><small>' +
        n +
        (n === 1 ? ' item' : ' items') +
        '</small><b>' +
        o.totalS +
        '</b></span><i aria-hidden="true">⌃</i></button>';
      act = ok ? 'data-a="next"' : 'data-a="goto" data-id="who"';
      var far = '';
      try {
        far = localStorage.getItem('pk27step') || '';
      } catch (x) {}
      if (far && far !== 'days' && STEPS.indexOf(far) > 0) {
        act = 'data-a="goto" data-id="' + far + '"';
        lab = 'Continue: ' + (far === 'plan' ? 'checkout' : NAMES[far].toLowerCase()) + ' →';
      }
    } else {
      /* Dec 15 (Zale, from user_testing-9): before a day is picked the bar no longer shows a 4-Day price nobody chose. It asks
         for the days, Continue waits, and the first tap fills it in place (nothing moves). Replaces the Dec 10 "one adult on the 4-Day". */
      box = ok
        ? '<div class="t7-ord t7-ord0"><span><small>4-Day · 1 adult</small><b>' +
          (sold('p4') || !p4 ? '—' : money(p4)) +
          '</b></span></div>'
        : '<div class="t7-ord t7-ord0 t7-ask"><span><small>Tickets</small><b>Tap the days you’re coming</b></span></div>';
      act = ok ? 'data-a="next"' : 'data-a="next"' + waitAttr(false, 1);
    }
    if (DB && DB.t8) {
      /* Dec 18: Home's phone bar in the steps' look: the total (or the ask) on the left, Continue on the right */
      var wait8 = !n && !ok;
      return (
        '<div class="t7-bar t7-hbar"><div class="r t8h-bar">' +
        (n
          ? '<button type="button" class="t8-tot" data-a="cart" aria-label="Your order"><b class="num">' +
            o.totalS +
            '</b><small>' +
            n +
            (n === 1 ? ' item' : ' items') +
            ' · fee included</small></button>'
          : '<div class="t8-tot"><b>Tickets</b><small>' + (ok ? '4-Day ' + money(p4) + ' an adult' : window.innerWidth < 380 ? 'Pick your days' : 'Tap the days you’re coming') /* Dec 19 (user_testing-32): fits one line next to Continue on small phones */ + '</small></div>') +
        '<button type="button" class="t8-go' +
        (wait8 ? ' wait' : '') +
        '" ' +
        act +
        '>' +
        lab.replace(/ →$/, '') +
        '</button></div></div>'
      );
    }
    return (
      '<div class="t7-bar t7-hbar"><div class="r">' +
      box +
      '<button type="button" class="t7-btn t7-pri" ' +
      act +
      '>' +
      lab +
      '</button></div></div>' /* Dec 11 (Zale): the helper line left the bar; the price card says it */
    );
  }
  function who() {
    if (rec().pass === 'none') {
      var r0 = rec();
      return (
        hero(false, IMG.who, 'Adding to your pass', 'How many of you?') +
        '<div class="t7-q"><p class="t7-pass">Camping and parking go by vehicle. This count only matters if you ride the shuttle.</p>' +
        row(IMG.who, 'People', 'Each with their own pass', 'adult', r0.adult, 1) +
        '</div>' +
        bar('Continue', r0.adult > 0)
      );
    }
    var r = rec(),
      k = kindOf(r),
      dl = daysLabel(r),
      pat = k === 'pat',
      day = k === 'day';
    var each =
      r.pass === 'pat'
        ? unit('patron')
        : r.pass === 'd1'
          ? (
              lineObjs().filter(function (l) {
                return PASSID.test(l.id);
              })[0] || {}
            ).amt / Math.max(1, r.adult)
          : unit(r.pass);
    /* Zale Dec 7: the same-days switch is useful but was loud at the bottom; it now sits under the adults it is about, quiet, and names the days */
    var SPL = pat || (r.adult < 2 && !(U.g || []).length) ? '' : splitUI(dl);
    /* the whole cost of one person's day tickets for these days (Who's own each is one day's line) */
    var dEach = day ? (plan() || {}).each || each : each,
      TW = day && teenWin(dEach);
    var rows = pat
      ? row(IMG.who, 'People', 'Any age · <em>' + money(each) + '</em> each', 'adult', r.adult, 1)
      : day && TW
        ? row(IMG.who, 'Adults', '18 and up · day tickets · <em>' + money(dEach) + '</em> each', 'adult', r.adult, 1) +
          SPL +
          row(IMG.teen, 'Teens', '13 to 17 · Teen 4-Day <em>' + money(unit('teen')) + '</em>, less than day tickets', 'dteen', tGroupN(r), 0) +
          row(IMG.kid, 'Kids', '12 and under · <em>free</em>', 'kid', r.kid, 0)
      : day
        ? row(IMG.who, 'Adults and teens', '13 and up · day tickets · <em>' + money(each) + '</em> each', 'adult', r.adult, 1) +
          SPL +
          row(IMG.kid, 'Kids', '12 and under · <em>free</em>', 'kid', r.kid, 0)
        : row(IMG.who, 'Adults', '18 and up · <em>' + money(each) + '</em> each', 'adult', r.adult, 1) +
          SPL +
          row(IMG.teen, 'Teens', '13 to 17 · <em>' + money(unit('teen')) + '</em> each', 'teen', r.teen, 0) +
          row(IMG.kid, 'Kids', '12 and under · <em>free</em>', 'kid', r.kid, 0);
    var people = [
      r.adult +
        (pat
          ? ' ' + (r.adult === 1 ? 'person' : 'people')
          : day
            ? (r.adult === 1 ? ' person' : ' people') + ' 13 and up'
            : r.adult === 1
              ? ' adult'
              : ' adults'),
      !pat && !day && r.teen ? r.teen + (r.teen === 1 ? ' teen' : ' teens') : '',
      !pat && r.kid ? r.kid + (r.kid === 1 ? ' kid' : ' kids') : '',
    ]
      .filter(Boolean)
      .join(', ');
    var nudge =
      r.pass === 'p3' && unit('p4') > each
        ? '<button type="button" class="t7-nudge" data-a="go4">Add Thursday: the 4-Day Pass is <b>' +
          money(unit('p4') - each) +
          ' more</b> each. <u>Switch to 4 days</u></button>'
        : day && unit('p4') > each
          ? '<button type="button" class="t7-nudge" data-a="go4">All four days is <b>' +
            money(unit('p4') - each) +
            ' more</b> each, and your tent site in the forest comes with it. <u>Switch to 4 days</u></button>'
          : '';
    return (
      hero(false, IMG.who, (dl ? dl + ' · ' : '') + passName(r), 'Who’s coming?') +
      '<div class="t7-q">' +
      rows +
      '<!--gold-->' +
      nudge +
      /* Dec 17 21:00 (Zale): one line under the People tiles; the group total lives in the bar */
      ('' && people) +
      ('' && (U.g || []).length
        ? ', plus ' +
          (U.g || []).reduce(function (a, g) {
            return a + (g.adult || 1) + (g.teen || 0) + (g.kid || 0);
          }, 0) +
          ' on other days'
        : '') +
      '' +
      /* Dec 20 (Studio -841 #3): the why-this-pass line is said once, on Days; People no longer repeats it */
      '<p class="t7-pass" hidden>' +
      (U.on && labOn(U.on) && labOn(U.on) !== labOn(onFromRec(r)) && /^(p3|p4)$/.test(r.pass)
        ? 'You picked <b>' +
          esc(labOn(U.on)) +
          '</b>. Day tickets for those days cost more than the ' +
          passName(r) +
          ', so you get the ' +
          passName(r) +
          ': <b>' +
          esc(labOn(onFromRec(r))) +
          '</b>.'
        : 'You picked <b>' +
          esc(dl) +
          '</b>, so ' +
          (r.teen && /^(p3|p4)$/.test(r.pass)
            ? 'adults get the ' + passName(r) + ' and teens get the Teen Pass'
            : 'everyone gets ' + (r.pass === 'd1' ? 'day tickets' : 'the ' + passName(r))) +
          '.') +
      '</p><!--/gold-->' +
      '<p class="t7-note">At least one adult on every order.</p>' +
      '</div>' +
      bar('Continue', r.adult > 0)
    );
  }
  function splitUI(dl) {
    var G = U.g || [],
      r0 = rec(),
      day = kindOf(r0) === 'day',
      who0 = day ? 'Everyone 13 and up' : r0.adult === 2 ? 'Both adults' : 'All ' + r0.adult + ' adults',
      /* Dec 17 (design_studio-497 c): two choice chips in the tile style replace the switch; the chosen one does nothing on tap */
      chip = function (on, t) {
        return (
          '<button type="button" class="t7-gch' +
          (on ? ' on' : '') +
          '" role="radio" aria-checked="' +
          on +
          '"' +
          (on ? '' : ' data-a="split"') +
          '>' +
          t +
          '</button>'
        );
      },
      sw =
        '<div class="t7-gchs" role="radiogroup" aria-label="' +
        esc(who0) +
        '">' +
        chip(!G.length, 'Everyone, ' + esc(dl || 'same days')) +
        chip(!!G.length, 'Mixed days') /* Dec 18 (design_studio-507 #5): Copy to word it */ +
        '</div>';
    if (!G.length) return sw;
    return (
      sw +
      G.map(function (g, i) {
        var p = K().guidePlan(g.on || {}, false),
          wk = p && (p.k === 'p3' || p.k === 'p4');
        var chips = DK.map(function (d) {
          var on = !!(g.on || {})[d];
          return (
            '<button type="button" class="t7-gdc' +
            (on ? ' on' : '') +
            '" aria-pressed="' +
            on +
            '" data-a="gday" data-i="' +
            i +
            '" data-id="' +
            d +
            '">' +
            { w: 'Wed', dthu: 'Thu', dfri: 'Fri', dsat: 'Sat', dsun: 'Sun' }[d] +
            '</button>'
          );
        }).join('');
        var res =
          p && p.k
            ? '<p class="t7-gres"><b>' + esc(p.name) + '</b> · ' + money(p.each) + ' each</p>'
            : '<p class="t7-gres mut">Tap the days they’re here.</p>';
        var gr = function (t, sub, f, n, lo) {
          return (
            '<div class="t7-pp' +
            (n ? ' on' : '') +
            '"><div><h3>' +
            t +
            '</h3><p>' +
            sub +
            '</p></div>' +
            '<div class="t7-st" role="group" aria-label="' +
            t +
            '"><button type="button" data-a="gn:' +
            f +
            '" data-i="' +
            i +
            '" data-d="-1"' +
            (n <= lo ? ' disabled' : '') +
            ' aria-label="Fewer">−</button><span class="n num">' +
            n +
            '</span><button type="button" data-a="gn:' +
            f +
            '" data-i="' +
            i +
            '" data-d="1"' +
            (n >= 12 ? ' disabled' : '') +
            ' aria-label="More">+</button></div></div>'
          );
        };
        return (
          '<div class="t7-grp"><div class="gh"><b>Coming on other days</b><button type="button" class="t7-glink" data-a="gdel" data-i="' +
          i +
          '">Remove</button></div><div class="t7-gd">' +
          chips +
          '</div>' +
          res +
          gr(wk ? 'Adults' : 'Adults and teens', wk ? '18 and up' : '13 and up · day tickets', 'adult', g.adult || 1, 1) +
          gr('Kids', '12 and under · free', 'kid', g.kid || 0, 0) +
          '</div>'
        );
      }).join('') +
      (G.length < 3
        ? '<button type="button" class="t7-glink add" data-a="gadd">+ Another group on other days</button>'
        : '')
    );
  }
  function row(img, t, p, f, n, lo) {
    if (COL) {
      COL.push({ id: f, on: n > 0, t: t, p: p, n: n, lo: lo, count: true, body: '' });
      return COL.length === 1 ? '<!--t7tiles-->' : '';
    }
    return (
      '<div class="t7-pp' +
      (n ? ' on' : '') +
      '"><div><h3>' +
      t +
      '</h3><p>' +
      p +
      '</p></div>' +
      st('n:' + f, n, lo, 12, t) +
      '</div>'
    );
  }

  var VEH = { willow: ['wcar', 'wvan', 'wrv'], south: ['scar', 'svan', 'srv'] },
    VN = ['Car', 'Van', 'RV'];
  function campOf(s) {
    return /^w/.test(s) && s !== 'tent' ? 'willow' : /^s/.test(s) ? 'south' : s;
  }
  function vehChips(camp, r) {
    return (
      '<div class="t7-chips">' +
      VEH[camp]
        .map(function (id, i) {
          var so = sold(id);
          return (
            '<button type="button" class="t7-chip' +
            (r.sleep === id ? ' on' : '') +
            '" data-a="sleep" data-id="' +
            id +
            '"' +
            (so ? ' disabled' : '') +
            '>' +
            VN[i] +
            '<span class="num">' +
            (so ? 'Sold out' : money(unit(id))) +
            '</span></button>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  var SLINE = '';
  function partyN(r) {
    return Math.max(1, (r.adult || 0) + (r.teen || 0) + tGroupN(r) + (r.kid || 0));
  }
  function stay() {
    var r = rec(),
      cur = campOf(r.sleep);
    var pw =
      r.sleep === 'wvan' || r.sleep === 'wrv'
        ? '<div class="t7-cnt"><span>Power at your site +' +
          money(unit(r.sleep + 'p')) +
          '</span><button type="button" class="t7-chip' +
          (r.pwr ? ' on' : '') +
          '" style="flex:none;padding:0 14px" data-a="pwr">' +
          (r.pwr ? 'Added' : 'Add power') +
          '</button></div>'
        : '';
    var body = function (camp) {
      if (camp === 'tent')
        return (
          '<p class="t7-why">Pitch your tent in the forest and walk to every stage. Your weekend pass covers the site.</p>' +
          facts([
            'Included with every weekend pass',
            'Bring your own tent',
            'Wednesday early arrival claims a spot a day early (4-Day)',
          ]) +
          '<div class="t7-fcfs">Camping is first come, first served. Your spot is held when you check out.</div>'
        );
      var w = camp === 'willow';
      return (
        '<p class="t7-why">' +
        (w
          ? 'An open field under a big willow. Sleep beside your car, van or RV, then walk or ride the free shuttle to the gate.'
          : 'Right across from the Farmhouse, the main entrance. Van and RV spots include power.') +
        '</p>' +
        facts(
          w
            ? ['About a half-mile walk, or the free shuttle', 'Your site is your car’s parking']
            : ['Across from the main entrance', 'Your site is your car’s parking']
        ) +
        '<div class="t7-lab">Pick your vehicle</div>' +
        vehChips(camp, r) +
        (campOf(r.sleep) === camp
          ? '<div class="t7-cnt"><span>Sites</span>' + st('n:sites', r.sites, 1, 6, 'Sites') + '</div>' + pw
          : '')
      );
    };
    var from = function (c) {
      return 'from ' + money(Math.min.apply(null, VEH[c].map(unit)));
    };

    var kd = kindOf(r);
    if (VEH.willow.concat(VEH.south).indexOf(r.sleep) >= 0) {
      U.vc = cur;
      U.vt = VEH[cur].indexOf(r.sleep);
    }
    var vt = U.vt || 0,
      vc = U.vc || 'willow',
      isV = cur === 'willow' || cur === 'south',
      soldAll = VEH.willow.every(sold) && VEH.south.every(sold);
    /* Dec 9 (Zale): pick the vehicle, then each camp says where it is, the price for that vehicle or Sold out, and its power; Willow power is an add-on inside its card */
    var PWD = { wvan: 'one household outlet', wrv: 'one 125V 30A outlet' };
    var camp = function (c, nm, where) {
      var vid = VEH[c][vt],
        so = sold(vid),
        on = isV && cur === c,
        pid = vid + 'p';
      /* Dec 9 (Zale): short facts, the neighborhood's own logo, plus and minus like the tiles; laid out as head (logo, name, price), one line about the place, then a foot row (power left, sites right) */
      var VSZ = ['fits 16′×18′', '16′ to 26′', '26′ to 36′'];
      /* each power label has a long form (wider screens) and a short one (.ps, a phone's one-row card) */
      var two = function (l, sh) {
        return '<span class="pl">' + l + '</span><span class="ps">' + sh + '</span>';
      };
      var pwl =
        vt === 0
          ? '<span class="pw">No power at car sites</span>'
          : c === 'south'
            ? '<span class="pw">' + two('⚡ Power included', '⚡ Included') + '</span>'
            : /* Dec 12 (Zale: "how will people buy electricity on Willow?"): always a clear, optional button; tapping it before
                 Willow is picked picks one Willow site with power */
              '<button type="button" class="t7-pwc' +
                (on && r.pwr ? ' on' : '') +
                '" data-a="' +
                (on ? 'pwr' : 'pwrw') +
                '" aria-pressed="' +
                (on && r.pwr ? 'true' : 'false') +
                '">' +
                (on && r.pwr ? two('⚡ Power added ✓', '⚡ Power ✓') : two('⚡ Add power · +' + money(unit(pid)), '⚡ Power +' + money(unit(pid)))) +
                '</button>';
      var ctl = so
        ? '<span class="t7-so">Sold out</span>'
        : on
          ? r.sites > 1
            ? st('n:sites', r.sites, 1, 6, nm + ' sites')
            : st('n:sites', 1, 0, 6, nm + ' sites').replace(
                'data-a="n:sites" data-d="-1"',
                'data-a="pk:camp' + c.charAt(0) + '" data-d="-1"'
              )
          : st('pk:camp' + c.charAt(0), 0, 0, 1, nm + ' sites');
      return (
        '<div class="t7-camp' +
        (c === vw ? ' vw' : '') +
        (vt === 0 ? ' vt0' : '') +
        (on ? ' on' : '') +
        (so ? ' sold' : '') +
        '"><div class="hd"><img src="ic/' +
        c +
        'camp.svg" alt="" width="40" height="40"><b>' +
        nm +
        '</b><em>' +
        (so ? '' : money(unit(vid))) +
        '</em></div><p class="wh">' +
        where +
        '</p><p class="wh2">' +
        (c === 'south' ? 'At the main gate' : 'Half a mile out') +
        '</p><p class="vs">' +
        VN[vt] +
        ' sites ' +
        VSZ[vt] +
        (vt && c === 'willow' ? ' · power add-on is ' + PWD[vid] : '') +
        '</p><div class="ft">' +
        pwl +
        ctl +
        '</div></div>'
      );
    };
    VCHIPS =
      '<div class="t7-vsw" role="group" aria-label="Your vehicle">' +
      VN.map(function (n, i) {
        return (
          '<button type="button" class="' +
          (i === vt ? 'on' : '') +
          '" data-a="vt" data-id="' +
          i +
          '">' +
          n +
          '</button>'
        );
      }).join('') +
      '</div>';
    /* Dec 11 (Zale, phone window): a phone shows one camp at a time; this switch picks which one you're looking at */
    var vw = U.vw || (isV ? cur : 'south');
    var vbody =
      '<div class="t7-vbox">' +
      VCHIPS +
      '<div class="t7-vsw t7-cvw" role="group" aria-label="Which camp">' +
      [
        ['south', 'South Camp', 'By the main entrance'],
        ['willow', 'Willow Camp', 'Half a mile out'],
      ]
        .map(function (x) {
          return (
            '<button type="button" class="' +
            (x[0] === vw ? 'on' : '') +
            '" data-a="vw" data-id="' +
            x[0] +
            '"><b>' +
            x[1] +
            '</b><small>' +
            x[2] +
            '</small></button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="t7-camps">' +
      camp('south', 'South Camp', 'On site, in the lot across the street from the Farmhouse, by the main entrance.') +
      camp(
        'willow',
        'Willow Camp',
        'An open field under a big willow, half a mile from the farm. A nice retreat: walk in or ride the shuttle.'
      ) +
      '</div></div>' +
      '<div class="t7-fcfs">Camping is first come, first served. Your spot is held when you check out.</div>';
    var N = partyN(r);
    if (U.tents == null) U.tents = r.sleep === 'tent' ? N : 0;
    var tn = Math.min(U.tents, N),
      rest = N - tn,
      vl = VN[vt] || 'vehicle';
    SLINE =
      isV && !tn
        ? (N === 2 ? 'Both' : 'All ' + N) + ' in the ' + vl + (r.sites > 1 ? ' (' + r.sites + ' sites)' : '')
        : isV
          ? [
              tn ? tn + ' in tents' : '',
              r.sites + ' ' + vl + (r.sites > 1 ? 's' : ''),
              rest ? rest + (rest === 1 ? ' other' : ' others') + ' in the ' + vl : '',
            ]
              .filter(Boolean)
              .join(', ')
          : tn >= N
            ? 'All ' + N + ' in tents'
            : tn
              ? tn + ' in tents, ' + rest + ' staying nearby'
              : N > 1
                ? 'Everyone stays nearby'
                : 'Staying nearby';
    if (N === 1) SLINE = tn ? 'in a tent' : isV ? 'in the ' + vl : 'staying nearby';
    SLINE = '<p class="t7-sleepline"><b>' + (N === 1 ? 'You:' : 'Your group of ' + N + ':') + '</b> ' + SLINE + '</p>';
    /* Dec 18 rebuild: Vehicle opens Car/Van/RV, then South and Willow as rows with their own steppers, indented under it */
    var campRow = function (c, nm, where) {
      var vid = VEH[c][vt],
        so = sold(vid),
        on = isV && cur === c,
        ctl = on
          ? r.sites > 1
            ? st('n:sites', r.sites, 1, 6, nm + ' sites')
            : st('n:sites', 1, 0, 6, nm + ' sites').replace('data-a="n:sites" data-d="-1"', 'data-a="pk:camp' + c.charAt(0) + '" data-d="-1"')
          : st('pk:camp' + c.charAt(0), 0, 0, 1, nm + ' sites');
      var pw =
        vt && c === 'south'
          ? ' · power included'
          : '';
      var row8 = so
        ? t8row({ id: 'camp' + c, k: 'so', t: nm, l: where, ic: 'none' })
        : t8row({
            id: 'camp' + c,
            k: 'cnt',
            n: on ? r.sites : 0,
            t: nm,
            l: where + ' · ' + money(unit(vid)) + (vt === 2 ? ' an RV site' : ' a ' + VN[vt].toLowerCase() + ' site') + pw,
            ctl: ctl,
          });
      row8 = askRow('camp' + c, row8);
      if (vt && c === 'willow' && !so)
        row8 +=
          '<button type="button" class="t8-chip t8-pw' +
          (on && r.pwr ? ' on' : '') +
          '" data-a="' +
          (on ? 'pwr' : 'pwrw') +
          '" aria-pressed="' +
          (on && r.pwr ? 'true' : 'false') +
          '">' +
          (on && r.pwr ? 'Power added at Willow ✓' : 'Add power at Willow · +' + money(unit(vid + 'p'))) +
          '</button>';
      return row8;
    };
    var tentRow = function (lab) {
      return N > 1 ? t8row({ id: 'tn', k: 'cnt', ic: 'tent', n: tn, t: lab, l: 'Out of your group of ' + N, ctl: st('tn', tn, 0, N, lab) }) : '';
    };
    NEST.veh =
      '<div class="t8-seg" role="group" aria-label="Your vehicle">' +
      VN.map(function (n, i) {
        return '<button type="button" class="' + (i === vt ? 'on' : '') + '" data-a="vt" data-id="' + i + '" aria-pressed="' + (i === vt ? 'true' : 'false') + '">' + n + '</button>';
      }).join('') +
      '</div>' +
      campRow('south', 'South Camp', 'By the main gate') +
      campRow('willow', 'Willow Camp', 'Half a mile out') +
      (isV ? tentRow('Also in tents') : '') +
      '<p class="t8-note">Camping is first come, first served. Your spot is held when you check out.</p>';
    NEST.tent = tentRow('People in tents');
    return (
      hero(false, '', 'Camping comes with your ' + (kd === 'pat' ? 'Patron Pass' : 'pass'), 'Where will you sleep?') +
      '<div class="t7-q">' +
      acc(
        'tent',
        tn > 0,
        'Tent camping',
        'Your tent in the forest, a walk from every stage' /* Zale Dec 13: don't promise Quiet Camp */,
        'Included',
        body('tent')
      ) +
      acc(
        'veh',
        isV,
        'Vehicle camping',
        soldAll ? 'Sold out. Tent camping is still included.' : t8on() ? 'Car, van or RV at South or Willow Camp' : 'Car, van or RV · Willow or South Camp',
        soldAll ? '' : (t8on() ? 'From ' : 'from ') +
          money(
            Math.min.apply(
              null,
              VEH.willow
                .concat(VEH.south)
                .filter(function (v) {
                  return !sold(v);
                })
                .map(unit)
            )
          ) +
          (t8on() ? ' a site' : ''),
        vbody,
        soldAll
      ) +
      acc('none', r.sleep === 'none', 'Stay nearby', 'Sleep in a bed and come in each day', '', '') +
      '<button type="button" class="t7-quiet" data-a="panel" data-id="ada"><u>ADA camping and parking</u> <span aria-hidden="true">→</span></button></div>' +
      bar('Continue', !!r.sleep && !(t8on() && U.lk && U.lk.stay === 'veh' && !isV))
    );
  }
  function gearNote(r, g) {
    // Zale, Dec 6: where you sleep and how you come decide what happens to your gear
    if (r.sleep !== 'tent' || !g || g === 'later') return '';
    var t = {
      drive:
        'Park at the Welcome Lot and drop your gear at the <b>Camphost Station</b>. The trucks carry it into the woods; meet it at the nearest of the four Gear Drops.',
      shuttle: 'Your camp gear rides the shuttle bus with you to the Farmhouse.',
      drop: 'Bring your gear to the drop-off and leave it at the <b>gear shuttle</b> at the Farmhouse. Meet it at the nearest of the four Gear Drops in the woods.',
      bike: 'Group rides leave from a couple of spots in Portland, and we haul your gear. Times post with the 2027 schedule.',
    }[g];
    return t ? '<div class="t7-gear"><b>Your tent gear</b><p>' + t + '</p></div>' : '';
  }
  function getThere() {
    var r = rec(),
      veh = VEHID.test(r.sleep),
      day = kindOf(r) === 'day',
      riders = r.adult + (kindOf(r) === 'wk' ? r.teen : 0) + tGroupN(r);
    var parks = K().parkIds ? K().parkIds() : ['wpark'],
      pPrice = parks.reduce(function (a, id) {
        return a + unit(id);
      }, 0);
    var driveBody = veh
      ? '<p class="t7-why">Your car parks at your ' +
        (campOf(r.sleep) === 'willow' ? 'Willow' : 'South') +
        ' Camp site, so it needs no parking pass.</p>' +
        facts(['Pack everything before you park: once you’re in, you stay until Monday'])
      : '<p class="t7-why">Park at the Welcome Lot, then ride the free shuttle or walk the trail to the gate.</p>' +
        facts([
          day
            ? r.pass === 'd2'
              ? 'One pass per car, good Saturday and Sunday'
              : 'One pass per car, per day'
            : 'One pass per car, good all weekend',
          'The free shuttle runs until about 2 am',
        ]) +
        '<div class="t7-lab">Your vehicle</div>' +
        (day
          ? '<p class="t7-fine">Car or motorcycle up to 16′. Oversized parking (16′ to 24′) is sold for the weekend only.</p>'
          : '<div class="t7-chips"><button type="button" class="t7-chip' +
            (r.big ? '' : ' on') +
            '" data-a="big" data-id="0">Up to 16′ · ' +
            money(unit('wpark')) +
            '</button><button type="button" class="t7-chip' +
            (r.big ? ' on' : '') +
            (sold('opark') ? ' sold" disabled' : '"') +
            ' data-a="big" data-id="1">Oversized 16′–24′ · ' +
            (sold('opark') ? 'sold out' : money(unit('opark'))) +
            '</button></div>');
    var shBody =
      '<p class="t7-why">Ride MAX to Lents Town Center, then the Pickathon Shuttle to the Farmhouse entrance. Round trip, unlimited rides.</p>' +
      facts([
        'One pass per rider 13 and up',
        'Your camp gear rides on the bus with you',
        'Driving too? Some of you can drive and some can ride',
      ]);
    /* Dec 18 rebuild: with Drive picked, the car size opens under the row as the two-option chips */
    if (!veh)
      NEST.drive = day
        ? '<p class="t8-note">Car or motorcycle up to 16′. Oversized parking (16′ to 24′) is sold for the weekend only.</p>'
        : '<div class="t8-seg" role="group" aria-label="Your vehicle"><button type="button" class="' +
          (r.big ? '' : 'on') +
          '" data-a="big" data-id="0" aria-pressed="' +
          (r.big ? 'false' : 'true') +
          '">Up to 16′ · ' +
          money(unit('wpark')) +
          '</button><button type="button" class="' +
          (r.big ? 'on' : '') +
          '" data-a="big" data-id="1" aria-pressed="' +
          (r.big ? 'true' : 'false') +
          '"' +
          (sold('opark') ? ' disabled' : '') +
          '>16′ to 24′ · ' +
          (sold('opark') ? 'sold out' : money(unit('opark'))) +
          '</button></div>';
    var g = r.go,
      M = r.modes || [],
      hm = function (m) {
        return M.indexOf(m) >= 0;
      };
    return (
      hero(
        false,
        '',
        day
          ? 'Day tickets · you come and go each day'
          : r.sleep === 'tent'
            ? 'Tent camping · this decides where your gear goes'
            : r.sleep === 'none'
              ? 'Staying nearby · you come in each day'
              : 'The front gate is at the Farmhouse',
        'How are you getting there?'
      ) +
      '<div class="t7-q">' +
      acc(
        'drive',
        hm('drive') || veh,
        'Drive',
        veh ? 'Your car parks at camp' : 'Park at the Welcome Lot',
        veh
          ? 'Included'
          : pPrice
            ? money(pPrice) + ' a car'
            : money(Math.min.apply(null, ['pthu', 'pfri', 'psat', 'psun'].map(unit).filter(Boolean))) +
              ' a day · ' +
              money(unit('wpark')) +
              ' weekend',
        driveBody
      ) +
      (veh
        ? '<p class="t7-note">Your vehicle camping site means you drive in and park at camp.</p>'
        : acc(
            'shuttle',
            hm('shuttle'),
            t8on() ? 'MAX and shuttle' : 'MAX + Pickathon Shuttle',
            sold('shuttle')
              ? 'Shuttle passes are sold out. Drive, bike or get dropped off.'
              : t8on()
                ? 'MAX to Lents, then our shuttle'
                : 'From the airport, a train or a hotel. No car needed' + (r.kid ? '. Kids 12 and under ride free' : ''),
            money(unit('shuttle')) + ' a rider',
            shBody,
            sold('shuttle')
          ) +
          acc(
            'bike',
            hm('bike'),
            'Bike',
            t8on() ? 'Bicycle Pass and a corral' : 'About 11 miles on the Springwater Corridor',
            'Free',
            '<p class="t7-why">A free Bicycle Pass holds your spot in a secure, monitored corral at the front.</p>'
          ) +
          acc(
            'drop',
            hm('drop'),
            t8on() ? 'Drop-off' : 'Drop-off or rideshare',
            t8on() ? 'In and out at the Farmhouse' : 'At the Farmhouse entrance',
            'Free',
            '<p class="t7-why">In and out only: your driver can’t park or wait on site. Follow the “Pickathon Drop-Off” signs to the Farmhouse.</p>'
          ) +
          acc(
            'later',
            g === 'later' && U.open.go === 'later',
            'Not sure yet',
            'Decide later. It stays open on your plan.',
            '',
            ''
          )) +
      gearNote(r, g) +
      (!!g && (g !== 'later' || U.open.go === 'later' || veh)
        ? ''
        : '<p class="t7-why t7-need">Pick how you’re getting there, or tap Not sure yet.</p>') +
      '</div>' +
      bar('Continue', !!g && (g !== 'later' || U.open.go === 'later' || veh))
    );
  }
  var MEALS = [
    ['cfri', 'Friday dinner', 'Aug 6'],
    ['csatb', 'Saturday brunch', 'Aug 7'],
    ['csath', 'Saturday happy hour', 'Aug 7'],
    ['csatd', 'Saturday dinner', 'Aug 7'],
    ['csunb', 'Sunday brunch', 'Aug 8'],
  ];
  function xrow(id, t, sub) {
    var r = rec(),
      q = (r.x || {})[id] || 0,
      so = sold(id);
    return (
      '<div class="t7-cnt"><span><b>' +
      t +
      '</b>' +
      (sub ? ' <span class="nw">· ' + sub + '</span>' : '') +
      '</span>' +
      (so ? '<span class="t7-tag">Sold out</span>' : st('x:' + id, q, 0, 12, t)) +
      '</div>'
    );
  }
  function extras() {
    var r = rec(),
      x = r.x || {},
      has = function (ids) {
        return ids.some(function (i) {
          return x[i];
        });
      };
    var got = function (ids, one, many, def) {
      var q = 0,
        amt = 0;
      ids.forEach(function (i) {
        var n = +x[i] || 0;
        q += n;
        amt += n * (unit(i) || 0);
      });
      return q ? (one ? q + ' ' + (q === 1 ? one : many) + ' · ' : '') + money(amt) : def;
    }; /* Dec 6 (Zale): a picked card on Extras shows what you picked */
    var meals = MEALS.filter(function (m) {
      return K().xok ? K().xok(m[0]) : true;
    });
    var cur =
      '<p class="t7-why">Long tables hidden on the farm: a chef’s meal, course after course, then an artist plays for the room.</p>' +
      facts(['One ticket per seat, on top of your pass', 'Seatings on the days your group is here']) +
      '<div class="t7-lab">Seatings on your days</div>' +
      (meals.length
        ? '<div class="t7-cgrid">' +
          meals
            .map(function (m) {
              return xrow(m[0], m[1], m[2]);
            })
            .join('') +
          '</div>'
        : '<p class="t7-note">No seatings on your days.</p>');
    var dish =
      '<p class="t7-why">The farm runs on reusable dishes. Pre-order yours and it’s waiting when you arrive.</p>' +
      '<div class="t7-cgrid">' +
      xrow('cup', 'Souvenir cup', money(unit('cup'))) +
      xrow('plate', 'Souvenir plate', money(unit('plate'))) +
      xrow('coozie', 'Cup coozie', money(unit('coozie'))) +
      '</div>';
    var give =
      '<p class="t7-why">Chip in for the tools, and for the students who help build the neighborhoods each summer.</p>' +
      '<div class="t7-cgrid">' +
      xrow('tools', 'Fund the Tools', money(unit('tools'))) +
      xrow('student', 'Sponsor a Student', money(unit('student'))) +
      '</div>';
    /* Dec 18 rebuild (Zale 23:30): each extra opens in place: one line on what it is, then its rows with + and − */
    var x8 = function (id, t, sub) {
      var q = (r.x || {})[id] || 0;
      return sold(id)
        ? t8row({ id: 'x' + id, k: 'so', t: t, l: sub })
        : t8row({ id: 'x' + id, k: 'cnt', n: q, t: t, l: sub, ctl: st('x:' + id, q, 0, 12, t) });
    };
    NEST.cur =
      '<p class="t8-note">Long tables hidden on the farm: a chef’s meal, course after course, then an artist plays for the room. One ticket per seat.</p>' +
      (meals.length
        ? meals
            .map(function (m) {
              return x8(m[0], m[1], m[2] + ' · ' + money(unit(m[0])) + ' a seat');
            })
            .join('')
        : '<p class="t8-note">No seatings on your days.</p>');
    NEST.dish =
      '<p class="t8-note">The farm runs on reusable dishes. Pre-order yours and it’s waiting when you arrive.</p>' +
      x8('cup', 'Souvenir cup', money(unit('cup'))) +
      x8('plate', 'Souvenir plate', money(unit('plate'))) +
      x8('coozie', 'Cup coozie', money(unit('coozie')));
    NEST.give =
      '<p class="t8-note">Chip in for the tools, and for the students who help build the neighborhoods each summer.</p>' +
      x8('tools', 'Fund the Tools', money(unit('tools'))) +
      x8('student', 'Sponsor a Student', money(unit('student')));
    return (
      hero(false, IMG.extras, 'All optional', 'Add to your weekend') +
      '<div class="t7-q t7-multi">' +
      acc(
        'cur',
        has(
          MEALS.map(function (m) {
            return m[0];
          })
        ),
        'Curation',
        'A chef’s meal on the farm',
        got(
          MEALS.map(function (m) {
            return m[0];
          }),
          'seat',
          'seats',
          money(unit('cfri')) + ' a seat'
        ),
        cur
      ) +
      acc(
        'dish',
        has(['cup', 'plate', 'coozie']),
        'Your own cup and plate',
        'The farm runs on reusable dishes',
        got(['cup', 'plate', 'coozie'], 'item', 'items', 'from ' + money(unit('coozie'))),
        dish
      ) +
      acc(
        'give',
        has(['tools', 'student']),
        'Give back',
        'Help build next year’s neighborhoods',
        got(['tools', 'student'], '', '', 'from ' + money(unit('tools'))),
        give
      ) +
      '</div>' +
      bar(U.door === 'trip' ? 'Continue' : 'Review your order', true) /* Dec 15: Continue on every step; the last one names checkout */
    );
  }
  /* Dec 12 (Zale's arrival-to-exit plan): five beats tailored to the order, in Copy Review's words
     (work/copy_review/ticket/ticket_story_words_dec11_draft1.csv, "ready" rows only; HELD and HOLD rows stay out until cleared).
     Shared with My Pickathon as window.pkWeekend(). */
  var WK = {
    pack: {
      tent: 'Bring a tent, a bag and a water bottle. Skip the cooler: the farm has food. Add layers for hot days and cool nights, and a low chair. It’s a festival, so expect noise: earplugs and an eye mask help light sleepers.',
      kids: 'Earplugs for every ear, big and small, and over the ear protectors for the youngest. It’s a festival, so expect noise.',
      veh: 'Pack everything before you park. Once you’re in, you stay until Monday.',
      none: 'A water bottle, layers for hot days and cool nights, and a low chair.',
      light: 'Pack light. Your gear rides the bus with you, and the group ride hauls it for tent campers.',
    },
    there: {
      drive: 'Park at the Welcome Lot, then walk in or ride the free shuttle, which runs until about 2 am. One pass per car.',
      veh: 'Vehicle campers park at their camp site.',
      veh2: 'Your car stays at your South or Willow Camp site, so you skip the Welcome Lot and need no parking pass.',
      shuttle: 'Ride MAX to Lents Town Center, then the Pickathon Shuttle to the Farmhouse.',
      bike: 'It’s about 11 miles on the Springwater Corridor. A free Bicycle Pass holds your spot in a corral at the front. Group rides leave from Portland.',
      drop: 'Your driver can drop you at the Farmhouse entrance, 16581 SE Hagen Rd, but can’t park or wait. Never get out on the road itself.',
    },
    settle: {
      tent: 'Camp spots are first come, first served. Camphost Station trucks carry your gear into the woods.',
      veh: 'South Camp is steps from the gate. Willow has room to spread out, with a power add-on.',
      none: 'Find a spot at any stage and set up your low chair.',
    },
    weekend: {
      all: 'Food and drink are on the farm all weekend. The Farm guide and the schedule show you where.',
      kids: 'Coyote is the kids’ neighborhood. Kids 12 and under get in free.',
      cur: 'Your Curation seat: ',
    },
    home: {
      /* Dec 13 (Zale): advertise noon Monday so nobody is left waiting (Copy Review draft 5, copy_review-58) */
      veh: 'Everyone is off the farm by noon Monday. You can leave any time, but you can’t drive back in after the gates close.',
      tent: 'Gear trucks run Sunday 8 am to 7 pm and Monday from 8 am. Have your gear at the Gear Drop by noon Monday so you’re not left waiting.',
      drop: 'Your driver can pick you up at the Farmhouse entrance.',
      lot: 'The free shuttle back to the lot runs until about 2 am.',
    },
  };
  function weekend(r) {
    r = r || rec();
    var veh = VEHID.test(r.sleep || ''),
      camp = camps(r) && r.sleep !== 'none',
      sl = veh ? 'veh' : camp ? 'tent' : 'none',
      modes = (r.modes || []).length ? r.modes : r.go && r.go !== 'later' ? [r.go] : [],
      x = r.x || {},
      out = [];
    var pack = [WK.pack[sl]];
    /* Dec 21 (Zale: "we should be using what they have"): the packing list is Plan's own (1510 What to pack, read through
       window.__pkInfoPack), so the ticket path and the Plan page say the same thing. Our short lines stay only as the fallback */
    var IP = typeof window.__pkInfoPack === 'function' ? window.__pkInfoPack({ camp: camp, veh: veh, go: '' }) : null;
    if (IP && IP.every) {
      pack = IP.every.slice();
      if (camp && !veh) pack = pack.concat(IP.camp || []);
      if (veh) pack = pack.concat(IP.vehL || []);
      modes.forEach(function (m) {
        var g = window.__pkInfoPack({ camp: camp, veh: veh, go: m });
        ((g && g.goL) || []).forEach(function (l) {
          if (pack.indexOf(l) < 0) pack.push(l);
        });
      });
      if (r.kid) pack.push(WK.pack.kids);
    } else {
      if (r.kid) pack.push(WK.pack.kids);
      if (!veh && (modes.indexOf('bike') > -1 || modes.indexOf('shuttle') > -1)) pack.push(WK.pack.light);
    }
    var there = veh ? [WK.there.veh, WK.there.veh2] : modes.map(function (m) {
      return WK.there[m];
    }).filter(Boolean);
    var wk = [WK.weekend.all];
    if (r.kid) wk.push(WK.weekend.kids);
    MEALS.forEach(function (m) {
      if (x[m[0]]) wk.push(WK.weekend.cur + m[1] + ', ' + m[2] + (x[m[0]] > 1 ? ' (' + x[m[0]] + ' seats)' : '') + '.');
    });
    var home = [];
    if (veh) home.push(WK.home.veh);
    else if (sl === 'tent') home.push(WK.home.tent);
    if (modes.indexOf('drop') > -1) home.push(WK.home.drop);
    if (!veh && modes.indexOf('drive') > -1) home.push(WK.home.lot);
    [['Pack', pack], ['Getting there', there], ['Settling in', [WK.settle[sl]]], ['The weekend', wk], ['Going home', home]].forEach(function (b) {
      var l = b[1].filter(Boolean);
      if (l.length) out.push({ beat: b[0], lines: l });
    });
    return out;
  }
  window.pkWeekend = function () {
    try {
      return weekend(rec());
    } catch (e) {
      return [];
    }
  };
  function planSecs(r) {
    return weekend(r)
      .map(function (b) {
        return (
          '<div class="t7-sec2"><h3>' +
          b.beat +
          '</h3><ul>' +
          b.lines
            .map(function (x) {
              return '<li>' + esc(x) + '</li>';
            })
            .join('') +
          '</ul></div>'
        );
      })
      .join('');
  }
  function payNow() {
    var w = K().when ? K().when() : 'sale';
    U.pay = w === 'sale' ? 'going' : '';
    K().proceed();
    if (w !== 'sale') return;
    draw();
    setTimeout(function () {
      var g = K().gate ? K().gate() : '';
      if (document.visibilityState === 'hidden') return; // the pay page is opening
      U.pay = g === 'loading' ? 'loading' : g === 'down' ? 'down' : '';
      draw();
      if (g === 'loading')
        setTimeout(function () {
          if (U.step === 'plan' && U.pay === 'loading') payNow();
        }, 2500);
    }, 900);
  }
  function payNote() {
    if (U.pay === 'going') return '<p class="t7-pay" role="status">Opening the secure pay page…</p>';
    if (U.pay === 'loading') return '<p class="t7-pay" role="status">Checking today’s prices with the ticket office…</p>';
    if (U.pay === 'down')
      return (
        '<p class="t7-pay t7-pay-x" role="alert">We couldn’t reach the ticket office just now. Your order is saved on this device. ' +
        '<button type="button" class="t7-link" data-a="checkout">Try again</button></p>'
      );
    return '';
  }
  function planStep() {
    var r = rec(),
      o = ord(),
      lines = lineObjs(),
      w = K().when ? K().when() : 'sale';
    if (
      camps(r) &&
      (r.sleep === 'tent' || !r.sleep || r.sleep === 'later') &&
      !lines.some(function (l) {
        return /tent/i.test(l.n);
      })
    )
      lines.push({ n: 'Tent camping', q: 1, amt: 0 });
    if (
      r.kid &&
      !lines.some(function (l) {
        return /kid/i.test(l.n);
      })
    )
      lines.push({ n: 'Kids, 12 and under', q: r.kid, amt: 0 });
    var buy = U.door !== 'trip';
    var cta = !buy && w === 'sale' ? 'Buy these tickets' : w === 'sale' ? 'Continue to payment' : 'Save my order';
    /* Dec 10 (Zale): the Checkout step is order and payment only. The trip guide ("Your weekend") is for after you buy:
       it lives in Plan your trip, which the thank-you page links to */
    var payWays =
      w === 'sale'
        ? '<p class="t7-payways">Card, Apple Pay or Google Pay.' +
          (o.hasPlan && o.plan ? ' Or pay over time: ' + esc(o.plan) + '.' : '') +
          '</p>'
        : '';
    var open =
      !(r.modes || []).length && !(VEHID.test(r.sleep || '') && camps(r))
        ? '<div class="t7-open"><span><b>Getting there isn’t picked.</b> Parking and shuttle passes can sell out.</span>' +
          '<button type="button" class="t7-link" data-a="goto" data-id="go">Pick now</button></div>'
        : '';
    if (t8on()) {
      /* Dec 18 rebuild: the order card (total 28px, one full-width gold Pay, the small print in full); laptops move the order
         and Pay into the right column and show the trip as four boxes, each with Edit */
      var sum8 = [
        ['who', 'Who', ans('who', r)],
        camps(r) ? ['stay', 'Sleep', ans('stay', r)] : null,
        ['go', 'Travel', ans('go', r).split(' · ')[0]],
        ['extras', 'Extras', ans('extras', r)],
      ]
        .filter(Boolean)
        .map(function (b) {
          return (
            '<div class="t8-box"><p class="t8-k">' +
            b[1] +
            '</p><p class="t8-bv">' +
            esc(b[2]) +
            '</p><button type="button" class="t8-link" data-a="goto" data-id="' +
            b[0] +
            '" aria-label="Edit ' +
            b[1] +
            '">Edit</button></div>'
          );
        })
        .join('');
      return (
        t8hero(
          buy ? IMG.ckout : IMG.plan,
          buy ? 'Review' : 'Your plan' /* Zale Dec 20: step six is Review; the pay page is the checkout */,
          esc(
            buy
              ? [ans('who', r), VEHID.test(r.sleep || '') && camps(r) ? (/^s/.test(r.sleep) ? 'South Camp' : 'Willow Camp') : r.sleep === 'tent' && camps(r) ? 'Tent camping' : r.sleep === 'none' ? 'Staying nearby' : '']
                  .filter(Boolean)
                  .join(' · ')
              : U.door === 'trip'
                ? 'An estimate. Nothing is bought until you tap Buy these tickets.'
                : 'Saved. It’s in Plan your trip whenever you need it.'
          ),
          ''
        ) +
        '<div class="t8-body t8-cq">' +
        open +
        '<div class="t8-sum">' +
        sum8 +
        '</div>' +
        '<div class="t8-ord"><div class="t8-hd2"><p class="t8-k">' +
        (buy ? 'Your order' : 'Your estimate') +
        '</p><button type="button" class="t8-link" data-a="cart">Edit</button></div><div class="t8-obox">' +
        t8lines() +
        '<div class="t8-tt"><span>Total, fee included</span><b class="num">' +
        o.totalS +
        '</b></div><button type="button" class="t8-go full" data-a="checkout"' +
        (o.ready ? '' : ' disabled') +
        '>' +
        cta +
        '</button>' +
        payNote() +
        t8fine(o, w) +
        '</div></div>' +
        (U.door === 'trip'
          ? '<button type="button" class="t7-btn t7-sec" data-a="share">Send this plan to your group</button><p class="t7-fine" id="t7-shared" hidden></p>'
          : '') +
        (buy
          ? /* Dec 25: not on phones; it sat below the order, out of sight, and made Review scroll. The thank-you page has it. */
            window.innerWidth < 1024
            ? ''
            : '<button type="button" class="t8-link t8-wk" data-a="wknd">Your weekend: what to pack, getting there and home</button>'
          : '<p class="t8-h">Your weekend</p>' + planSecs(r)) +
        '</div>' +
        /* Dec 24 (Zale 22:01, "keep it fixed"): on phones Review uses the same frame as every other step. The total and the gold
           button sit in the fixed bar; the copy inside the order card is for laptops only (1068 hides it on phones) */
        bar8(cta, !!o.ready, 'checkout')
      );
    }
    return (
      /* Dec 17 (design_studio-497 e): Checkout gets the same photo frame as the steps, with the group on it; the order sits right under */
      (buy
        ? hero(
            true,
            IMG.ckout,
            esc(
              [
                ans('who', r),
                VEHID.test(r.sleep || '') && camps(r)
                  ? /^s/.test(r.sleep) ? 'South Camp' : 'Willow Camp'
                  : r.sleep === 'tent' && camps(r)
                    ? 'Tent camping'
                    : r.sleep === 'none'
                      ? 'Staying nearby'
                      : '',
              ]
                .filter(Boolean)
                .join(' · ')
            ),
            'Checkout',
            ''
          )
        : hero(false, IMG.plan, 'Your trip, priced out', 'Your plan')) +
      '<div class="t7-q' +
      (buy ? ' t7-cq' : '') +
      '">' +
      (buy ? '' : '<p class="t7-saved"><i aria-hidden="true">✓</i>') +
      (buy
        ? ''
        : U.door === 'trip'
        ? 'This is an estimate. Nothing is bought until you tap Buy these tickets.'
        : 'Saved. It’s in Plan your trip whenever you need it.') +
      (buy ? '' : '</p>') +
      open +
      '<div class="t7-obox">' +
      lines
        .map(function (l) {
          return (
            '<div class="t7-ol"><span>' +
            esc(l.amt ? l.n : l.n.replace(/, free$/i, '')) +
            (l.q > 1 ? ' ×' + l.q : '') +
            '</span><span>' +
            (l.amt ? money(l.amt) : /tent|camp/i.test(l.n) ? 'Included' : 'Free') +
            '</span></div>'
          );
        })
        .join('') +
      '<div class="t7-tt"><span>Total, fee included</span><b>' +
      o.totalS +
      '</b></div><button type="button" class="t7-btn t7-pri" style="width:100%;margin-top:12px" data-a="checkout"' +
      (o.ready ? '' : ' disabled') +
      '>' +
      cta +
      ' →</button>' +
      payNote() +
      payWays +
      (U.door === 'trip'
        ? '<button type="button" class="t7-btn t7-sec" style="width:100%;margin-top:10px" data-a="share">Send this plan to your group</button><p class="t7-fine" id="t7-shared" hidden></p>'
        : '') +
      '<button type="button" class="t7-link" data-a="cart" style="text-align:center;width:100%">' +
      (U.door === 'trip' ? 'Change your plan' : 'Change your order') +
      '</button><p class="t7-fine">' +
      (U.door === 'trip'
        ? 'Prices include the 5% fee and can change between sale rounds.'
        : 'All sales final. Send a pass to a friend any time from My Pickathon.') +
      '</p></div>' +
      (buy
        ? '<button type="button" class="t7-link t7-wkl" data-a="wknd" style="display:block;width:100%;margin-top:14px;text-align:left">Your weekend: what to pack, getting there and home <span aria-hidden="true">›</span></button>'
        : '<h2 class="t7-h">Your weekend</h2>' + planSecs(r)) +
      '</div>' +
      bar('', true, 'none')
    );
  }

  /* ---------- rail (desktop), side order (desktop) ---------- */
  function ans(s, r) {
    if (r.pass === 'none' && s === 'days') return 'A pass you already have';
    if (r.pass === 'none' && s === 'who') return r.adult + (r.adult === 1 ? ' person' : ' people');
    if (s === 'days') return daysLabel(r) + (r.pass ? ', ' + passName(r) : '');
    if (s === 'who')
      return [
        r.adult + (r.adult === 1 ? ' adult' : ' adults'),
        r.teen + tGroupN(r) ? r.teen + tGroupN(r) + ' teen' + (r.teen + tGroupN(r) > 1 ? 's' : '') : '',
        r.kid ? r.kid + ' kid' + (r.kid > 1 ? 's' : '') : '',
      ]
        .filter(Boolean)
        .join(', ');
    if (s === 'stay')
      return !camps(r)
        ? 'Day tickets: no camping'
        : r.sleep === 'tent'
          ? 'Tent camping'
          : r.sleep === 'none'
            ? 'Hotel or rental nearby'
            : (campOf(r.sleep) === 'willow' ? 'Willow Camp, ' : 'South Camp, ') +
              VN[VEH[campOf(r.sleep)].indexOf(r.sleep)].toLowerCase() +
              ' site';
    if (s === 'go')
      return [
        VEHID.test(r.sleep) && camps(r)
          ? 'Drive to camp'
          : (r.modes || []).length
            ? r.modes
                .map(function (m) {
                  return { drive: 'Drive', shuttle: 'MAX + shuttle', bike: 'Bike', drop: 'Drop-off' }[m];
                })
                .join(' + ')
            : 'Not sure yet',
        camps(r) ? ans('stay', r) : '',
      ]
        .filter(Boolean)
        .join(' · ');
    if (s === 'extras') {
      var n = Object.keys(r.x || {}).reduce(function (a, k) {
        return a + (+r.x[k] || 0);
      }, 0);
      return n ? n + ' extra' + (n > 1 ? 's' : '') : 'None';
    }
    return '';
  }
  function pills() {
    /* Dec 9 (prototype): every step named across the top, current outlined in gold, done plain, later dimmer; any done step is a button */
    var r = rec(),
      i = STEPS.indexOf(U.step),
      /* Dec 17 (design_studio-497 b): when six names don't fit beside the arrow, the phone shows previous, current and next as whole words */
      w0 = Math.max(0, Math.min(STEPS.length - 3, i - 1));
    return (
      '<ol class="t7-pls">' +
      STEPS.map(function (s, k) {
        var nm = s === 'plan' ? (U.door === 'trip' ? 'Plan' : 'Review') : NAMES[s],
          far = (U.far = Math.max(U.far || 0, i)),
          c = k < i ? 'dn' : k === i ? 'now' : k <= far ? 'dn rc' : '';
        if (s === 'stay' && !camps(r))
          return (
            '<li class="t7-sp off' + (k >= w0 && k < w0 + 3 ? ' w3' : '') + '" title="Day tickets don’t include camping" aria-label="' +
            nm +
            ': skipped, day tickets don’t include camping"><span style="text-decoration:none">' +
            nm +
            '</span></li>'
          ); /* Dec 9 (Zale): day-only orders skip Sleep; show it grayed so the skip makes sense */
        return (
          '<li class="t7-sp ' +
          c +
          (k >= w0 && k < w0 + 3 ? ' w3' : '') +
          '"' +
          (k === i ? ' aria-current="step"' : '') +
          '>' +
          (k !== i && k <= far
            ? '<button type="button" data-a="goto" data-id="' +
              s +
              '" aria-label="Change ' +
              nm +
              ': ' +
              esc(ans(s, r)) +
              '">' +
              nm +
              '</button>'
            : '<span>' + nm + '</span>') +
          '</li>'
        );
      }).join('') +
      '</ol>'
    );
  }
  function rail() {
    return '<nav class="t7-rail" aria-label="Ticket steps">' + pills() + '</nav>';
  }
  function side() {
    var o = ord(),
      n = count(),
      w = K().when ? K().when() : 'sale';
    if (U.step === 'days' && DP && rec().pass !== 'none') {
      var tot = n
        ? /* Dec 12 (Zale): the order is a bag you can open here too, like the phone's bar */
          '<button type="button" class="t7-dtot t7-dcart" data-a="cart"><span>' +
          (U.door === 'trip' ? 'Estimate' : 'Your order') +
          ' · ' +
          n +
          (n === 1 ? ' item' : ' items') +
          ' · fee included</span><b class="num">' +
          o.totalS +
          ' <span aria-hidden="true">⌃</span></b></button>'
        : '';
      var next =
        '<button type="button" class="t7-btn t7-pri t7-dnext" data-a="next"' +
        waitAttr(DP.ok, 1) +
        '>Continue</button>';
      if (!DP.ok)
        return (
          '<aside class="t7-side t7-dside t7-dph" aria-label="Pickathon">' +
          '<div class="ph" style="background-image:url(' +
          IMG.hero +
          ')" role="img" aria-label="The crowd at the Windmill stage, Pickathon 2024"></div><p class="t7-dpr">' +
          DP.price +
          '<br>Tent camping included · Kids free</p>' +
          DP.ans +
          '</aside>'
        );
      if (DP.wb) return '<aside class="t7-side t7-dside" aria-label="Your order">' + DP.wb + '</aside>'; // Welcome back already says the pass and total; Finish your order is the next step
      return (
        '<aside class="t7-side t7-dside" aria-label="Your pass">' + (DP.wb || '') + DP.ans + next + tot + '</aside>'
      );
    }
    /* Dec 9 (Zale): on desktop the order lives on the right: total, Back and Next on top, the full order list opens below them (no bottom bar, no pop-up) */
    var i0 = STEPS.indexOf(U.step),
      pv0 = i0 > 0 ? prevStep(U.step) : '',
      bx = BARX || {};
    var nav =
      '<div class="t7-snav">' +
      /* Dec 16 (Zale, design_studio-326): on laptops the way back is tapping a done step's name; no small ← in the order column */
      ('' && pv0) +
      (bx.to === 'none'
        ? ''
        : '<button type="button" class="t7-btn t7-pri" data-a="' +
          (bx.to === 'checkout' ? 'checkout' : 'next') +
          '"' +
          waitAttr(bx.ok, !rec().pass && !count() && U.step !== 'days') +
          '>' +
          (bx.label || 'Next') +
          (bx.ok ? ' →' : '') +
          '</button>') +
      '</div>';
    return (
      '<aside class="t7-side t7-oside" aria-label="Your order"><div class="t7-stop"><h2>' +
      (U.door === 'trip' ? 'Your estimate' : 'Your order') +
      '</h2><b class="num">' +
      (n ? o.totalS : '$0') +
      '</b></div><p class="t7-fine">' +
      (n
        ? n + (n === 1 ? ' item' : ' items') + ' · fee included · nothing is charged until checkout'
        : 'Your passes show up here, with the total.') +
      '</p>' +
      nav +
      /* Dec 17 (Zale): no "Checkout now" beside Continue on laptops; one gold action per step, Checkout stays one tap away in the step names */
      (n && !(w === 'sale' && U.door !== 'trip') && bx.to !== 'checkout' && U.step !== 'checkout' && (U.step === 'plan' ? U.door === 'trip' : nextStep(U.step) !== 'plan')
        ? '<button type="button" class="t7-btn t7-cko" data-a="checkout"' +
          (o.ready ? '' : ' disabled') +
          '>' +
          (w === 'sale' ? (U.door === 'trip' ? 'Buy these tickets' : 'Review your order') : 'Save my order') +
          ' →</button>' +
          (U.step === 'plan' && U.door === 'trip' ? payNote() : '')
        : '') +
      (n ? linesHTML(false) : '') +
      '</aside>'
    );
  }
  function prog() {
    var i = STEPS.indexOf(U.step),
      pv = i > 0 ? prevStep(U.step) : '';
    return (
      '<div class="t7-prog">' +
      /* Dec 12 (Zale): no "‹ Home" link; the header and app back already go home. Coming from Plan your trip keeps its way back. */
      (pv || U.door !== 'trip' ? '' : '<button type="button" class="t7-back" data-a="exit">‹ Plan your trip</button>') +
      '<nav class="t7-pnav" aria-label="Ticket steps">' +
      pills() +
      '</nav></div>'
    );
  }

  /* ---------- panels (the More about layer) ---------- */
  var GEARIN = [
    'Park at the Welcome Lot and drop your gear at the <b>Camphost Station</b>, Wednesday to Saturday.',
    'The trucks carry it into the woods. Meet it at the nearest of the <b>four Gear Drops</b> on the logging road (1 to 4 on the map).',
    'Camp hosts help you pick a site. Pack in containers you can carry from the Gear Drop.',
  ];
  var SH = {
    tent: {
      sib: 'camp',
      eb: 'Included with your pass',
      t: 'Tent camping',
      img: IMG.tent,
      lead: 'Pitch your tent in the forest and walk to every stage. Your weekend pass covers the site.',
      secs: [
        [
          'What it’s like',
          'Two camps in the woods',
          [
            '<b>Lush Camp</b>, east of the logging road: shaded and full of ferns.',
            '<b>Wild Camp</b>, west of it: big trees up the hillside, the most remote and scenic.',
            'Come early for the best sites: arrive Thursday, or add Wednesday early arrival to a 4-Day.',
          ],
        ],
        ['Your gear', 'Getting your gear in', GEARIN],
        [
          'Around camp',
          'When you wake up',
          [
            '<b>Water</b> is free at the camps.',
            '<b>Food and drink</b> are on the farm all weekend. Skip the cooler.',
            '<b>Hot showers</b> are a paid service at the Refuge.',
          ],
        ],
        [
          'Pack',
          'What to bring',
          [
            'Your tent, and pack light: most of what you need is on site.',
            'A water bottle, layers for hot days and cool nights, a low chair.',
            'No fires, pets or outside alcohol.',
          ],
        ],
        [
          'Going home',
          'Breaking camp',
          [
            'Leave your gear at your Gear Drop in the pile marked <b>TO WELCOME LOT</b>. Trucks carry it out; pickup times come with the 2027 guide.',
          ],
        ],
        [
          'Access',
          'Accessible camping and parking',
          [
            'ADA campsites, ADA parking and accessible restrooms. Service animals, wheelchairs and electric scooters are welcome.',
            '<button type="button" class="t7-link" data-a="panel" data-id="ada">ADA sites and help →</button>',
          ],
        ],
      ],
      map: 'i/tk7/map_tent.webp',
      mapnote:
        '<b>1 to 4</b>: the Gear Drops, numbered up the logging road from the gate. Tents mark the campsites; dashed lines are the trails.',
      act: 'tent',
    },
    willow: {
      sib: 'camp',
      eb: 'Vehicle camping, room to spread out',
      t: 'Willow Camp',
      img: IMG.willow,
      lead: 'An open field under a big willow, with room around your car, van or RV to set up a real camp. The gate is a half-mile walk, or ride the free shuttle.',
      secs: [
        [
          'What it’s like',
          'Room to spread out',
          [
            'Car spots are 16 by 18 feet. Camper van and RV spots too.',
            'Restrooms, water and the shuttle are at the camp.',
          ],
        ],
        [
          'Arriving',
          'Park once',
          [
            'Your pass sends you to the right gate.',
            'Pack everything before you park: once you’re in, you stay until Monday.',
            'The Welcome Lot is for parking only. No sleeping in the lot.',
          ],
        ],
        [
          'Power',
          'Power and rules',
          ['<b>Power is an add-on</b> for vans and RVs. Add it with your spot.', 'No generators.'],
        ],
        [
          'Access',
          'Accessible camping and parking',
          [
            'ADA campsites, ADA parking and accessible restrooms. Service animals, wheelchairs and electric scooters are welcome.',
            '<button type="button" class="t7-link" data-a="panel" data-id="ada">ADA sites and help →</button>',
          ],
        ],
      ],
      map: 'i/tk7/map_willow.webp',
      mapnote: 'A half-mile walk to the front gate, or ride the free shuttle.',
      veh: 'willow',
    },
    south: {
      sib: 'camp',
      eb: 'RV & car camping',
      t: 'South Camp',
      img: IMG.south,
      lead: 'The closest you can sleep to the music with your vehicle: right across from the Farmhouse, the main entrance. Van and RV spots include power.',
      secs: [
        [
          'What it’s like',
          'Steps from the gate',
          [
            'Car, camper van and RV spots, right across from the main entrance.',
            'Restrooms, rideshare, bike parking and the gear drop are all here.',
          ],
        ],
        [
          'Arriving',
          'Park once',
          [
            'Your pass sends you to the right gate.',
            'Pack everything before you park: once you’re in, you stay until Monday.',
          ],
        ],
        ['Power', 'Power and rules', ['<b>Van and RV spots include power.</b>', 'No generators.']],
        [
          'Access',
          'Accessible camping and parking',
          [
            'ADA campsites, ADA parking and accessible restrooms. Service animals, wheelchairs and electric scooters are welcome.',
            '<button type="button" class="t7-link" data-a="panel" data-id="ada">ADA sites and help →</button>',
          ],
        ],
      ],
      map: 'i/tk7/map_south.webp',
      mapnote: 'Directly across the road from the front gate.',
      veh: 'south',
    },
    park: {
      sib: 'go',
      eb: 'Drive and park',
      t: 'Parking',
      img: 'farmmap/h/welcomelot3.webp',
      lead: 'Anyone not sleeping in a vehicle parks at the Welcome Lot, then rides the free shuttle or walks the trail to the gate.',
      secs: [
        [
          'Where',
          'The Welcome Lot',
          [
            'We’ll post the exact address and directions before you come.',
            'One pass per car. Vehicle campers park at their camp instead.',
            'Parking only: no sleeping in the lot.',
          ],
        ],
        [
          'To the gate',
          'Getting to the gate',
          [
            'A free shuttle runs to the gate until about 2 am, so you can stay for the late sets.',
            'Or walk the trail.',
          ],
        ],
        ['Gear', 'Camping? Your gear', GEARIN.slice(0, 2)],
      ],
      map: 'i/tk7/map_welcome.webp',
      mapnote: 'The Welcome Lot and the front gate.',
      act: 'drive',
    },
    shuttle: {
      sib: 'go',
      eb: 'No car needed',
      t: 'MAX + Pickathon Shuttle',
      img: 'farmmap/h/welcomelot0.webp',
      lead: 'Ride MAX to Lents Town Center, then the Pickathon Shuttle to the Farmhouse, the front gate. Round trip, unlimited rides all weekend.',
      secs: [
        [
          'How it works',
          'How it works',
          [
            'One pass per rider 13 and up.',
            'There is no parking at the stop.',
            'Camping? Your gear rides on the bus with you.',
          ],
        ],
        [
          'No car',
          'Flying or coming by train',
          [
            'Fly into PDX and you never need a car. Ride the MAX Red Line to Gateway Transit Center and change to the Green Line to Lents Town Center/SE Foster.',
            'Coming by Amtrak? From Union Station, ride MAX east to Gateway Transit Center and change to the Green Line.',
            'The shuttle stop is in front of The ZED / Zoiglhaus, 5716 SE 92nd Ave, not on the platform.',
            'MAX routes change; check <a href="https://trimet.org" target="_blank" rel="noopener">trimet.org</a> for 2027 service.',
          ],
        ],
        ['Hours', 'When it runs', ['Runs until about 2 am, Thursday to Sunday. Exact 2027 hours come with the guide.']],
      ],
      map: 'i/tk7/map_farmhouse.webp',
      mapnote: 'The shuttle drops you at the Farmhouse, the front gate.',
      act: 'shuttle',
    },
    bike: {
      sib: 'go',
      eb: 'A free Bicycle Pass',
      t: 'Bike in',
      cta: 'Choose biking in',
      img: IMG.farmhouse,
      lead: 'A free Bicycle Pass holds your spot in a secure, monitored corral at the front.',
      secs: [
        [
          'Getting here',
          'Getting here',
          [
            'Ride the Springwater Corridor: about 11 miles from Reed College, mostly flat paths.',
            'Park your bike at the front, in the corral.',
          ],
        ],
        [
          'Your gear',
          'Camping? Ride with the group',
          [
            'Group rides leave from a couple of spots in Portland, and we haul your gear. Times post with the 2027 schedule.',
          ],
        ],
      ],
      map: 'i/tk7/map_farmhouse.webp',
      mapnote: 'The front gate at the Farmhouse.',
      act: 'bike',
    },
    drop: {
      sib: 'go',
      eb: 'Rideshare or a ride',
      t: 'Drop-off at the Farmhouse',
      cta: 'Choose drop-off',
      img: 'farmmap/h/welcomelot1.webp',
      lead: '16581 SE Hagen Rd, at the Farmhouse entrance: the hub for buses, rideshare and the gear shuttle. About 25 minutes from Portland.',
      secs: [
        [
          'No waiting',
          'Your driver can’t wait on site',
          [
            'Drop-off and pick-up are in and out: there is no place for a car to park or wait. Tell your driver before you go.',
            'Rideshare (Lyft or Uber) is the quickest way in and out.',
            'Getting picked up? Wait under the shelter at the Farmhouse, and have your driver come when you’re there.',
          ],
        ],
        [
          'Getting dropped off',
          'Getting dropped off',
          [
            'Tell your driver to follow the “Pickathon Drop-Off” signs.',
            'Never get out on Hagen Rd. The main road isn’t safe for drop-offs.',
          ],
        ],
        [
          'Your gear',
          'Camping gear',
          [
            'Bring your camp gear with you and drop it at the gear shuttle there. We take it into the woods; meet it at the nearest of the four Gear Drops along the logging road.',
            'Going home: drop your gear on Sunday. It meets you at the Farmhouse or the Welcome Lot, depending on how you leave. Off the farm by noon Monday.',
          ],
        ],
      ],
      map: 'i/tk7/map_farmhouse.webp',
      mapnote: 'Drop-off is at the Farmhouse, the front gate.',
      act: 'drop',
    },
    none: {
      sib: 'camp',
      eb: 'Stay nearby',
      t: 'Hotel or rental nearby',
      cta: 'I’ll stay nearby',
      img: IMG.welcome,
      lead: 'Sleep in a bed nearby and come in each day. Our hotel partners are a short drive from the farm.',
      secs: [
        [
          'Where to stay',
          'Our hotel partners',
          [
            'Hilton Garden Inn, Clackamas: <span class="nw">503-652-1515</span>',
            'Courtyard by Marriott Portland Southeast: <span class="nw">503-652-2900</span>',
            'Sunnyside Inn & Suites: <span class="nw">503-652-1500</span>',
            'More places: <a href="https://www.mthoodterritory.com/places-to-stay" target="_blank" rel="noopener">Mt. Hood Territory lodging</a> and <a href="https://www.travelportland.com/plan/where-to-stay-in-portland/" target="_blank" rel="noopener">Travel Portland: places to stay</a>',
          ],
        ],
        [
          'Coming and going',
          'Coming in each day',
          [
            'Drive: park at the Welcome Lot and ride the free shuttle in. The shuttle runs until 2 am, so you can stay for the late sets.',
            'No car needed: stay near a MAX stop, ride to Lents Town Center and take the Pickathon Shuttle in. Or rideshare to the Farmhouse.',
            '<a href="#/plan/sleep/hotel" data-a="trip">Where to stay, in Plan your trip →</a>',
          ],
        ],
        [
          'Access',
          'Accessible parking',
          [
            'ADA parking and accessible restrooms. Service animals, wheelchairs and electric scooters are welcome.',
            '<button type="button" class="t7-link" data-a="panel" data-id="ada">ADA sites and help →</button>',
          ],
        ],
      ],
      map: 'i/tk7/map_welcome.webp',
      mapnote: 'The Welcome Lot, where you park each day, and the front gate.',
      act: 'none',
    },
    curation: {
      eb: 'A chef and an artist',
      t: 'Curation',
      img: 'm/pk-curation-01.jpg',
      lead: 'A hundred people at long tables somewhere hidden on the farm. Records spin as you sit down, a chef sends out course after course, and then an artist plays for the room.',
      secs: [
        [
          'Your seat',
          'What your seat gets you',
          [
            'The meal, drinks with or without alcohol, and the set: about an hour and a half.',
            'One ticket per seat, on top of your pass.',
          ],
        ],
      ],
      act: 'cur',
      cta: 'Choose a seating',
    },
    ada: {
      eb: 'Accessibility',
      t: 'Accessible camping and parking',
      img: IMG.farmhouse,
      lead: 'ADA campsites, ADA parking and accessible restrooms. Service animals, wheelchairs and electric scooters are welcome.',
      secs: [
        [
          'Arrange',
          'Arrange what you need',
          [
            'Need something else? Email info@pickathon.com two weeks ahead.',
            'First aid, info booths, restrooms, showers and water stations are all marked. Trails are lit at night.',
          ],
        ],
      ],
      act: 'close',
    },
  };
  (function () {
    var DS = { w: 'early', dthu: 'Thu', dfri: 'Fri', dsat: 'Sat', dsun: 'Sun' };
    Object.keys(DAYF).forEach(function (k) {
      var F = DAYF[k];
      SH['day_' + k] = {
        eb: F[0],
        t: F[1],
        img: DAYIMG[k] || IMG.hero,
        lead: F[2],
        secs: [['d', 'The day at a glance', F[3]]],
      };
    });
    /* Dec 9 (Zale): Who's coming is the pitch. Adults: the best weekend of the year with your friends, not a family thing. Teens: the bands they can't see in 21+ rooms. Kids: easy to bring, and it's still Pickathon. Each ends with a door into the Farm. Words for Copy Review to polish. */
    SH.adult = {
      eb: '18 and up',
      t: 'The best weekend of your year',
      img: IMG.who,
      lead: 'Four days in a forest with your friends. Music in barns, woods and an orchard, late nights, long breakfasts, and the band you will talk about all year. If you know, you know. If you don’t, you’re about to.',
      secs: [
        [
          'c',
          'A city that’s only here one weekend',
          [
            'Neighborhoods built new every year, each with its own stage, bar or hideout',
            'Almost every act plays two sets on two stages, so you can catch who you missed',
            'Wander: art, readings, dance parties and food from the region’s best kitchens',
          ],
        ],
        [
          'p',
          'Your pass covers',
          [
            'Every stage, every set, on your days',
            'Tent camping in the forest',
            'Kids 12 and under come free with you',
            'The 5% fee is already in the price',
          ],
        ],
      ],
      link: ['Explore the Farm', '#/neighborhoods'],
    };
    SH.teen = {
      eb: '13 to 17 · half the 4-Day price',
      t: 'Teens get the real thing',
      img: IMG.teen,
      lead: 'This is where teens see the bands they can’t get into in 21+ clubs: up close, on a farm, all weekend long.',
      secs: [
        [
          't',
          'Their own weekend',
          [
            'A Teen Pass is good all four days',
            'Tent camping is included, like every pass',
            'At least one adult on the order',
          ],
        ],
      ],
      link: ['Explore the Farm', '#/neighborhoods'],
    };
    SH.kids = {
      eb: '12 and under · free',
      t: 'Bring the kids',
      img: IMG.kid,
      lead: 'Kids 12 and under come free with a ticketed adult, and the farm has room for them. This isn’t a family festival. It’s Pickathon, and your kids come too.',
      secs: [
        [
          'k',
          'Easy with kids',
          [
            'Coyote is the kids’ neighborhood',
            'At least one adult on every order',
          ],
        ],
      ],
      link: ['See Coyote, the kids’ neighborhood', '#/hood/coyote'],
    };
  })();
  var SIBS = {
    camp: [
      ['tent', 'Tent'],
      ['willow', 'Willow'],
      ['south', 'South'],
      ['none', 'Nearby'],
    ],
    go: [
      ['park', 'Parking'],
      ['shuttle', 'Shuttle'],
      ['bike', 'Bike'],
      ['drop', 'Drop-off'],
    ],
  };
  var scrim = null,
    sheetEl = null,
    opener = null;
  function closeSheet(byHand) {
    if (byHand === true && sheetEl && history.state && history.state.tk7sh) {
      try {
        history.back();
      } catch (e) {}
      return;
    }
    document.documentElement.classList.remove('t7-sh');
    if (sheetEl && sheetEl.classList.contains('t8-sheet')) U.cart = false;
    U.pkey = null;
    if (scrim) scrim.remove();
    if (sheetEl) sheetEl.remove();
    scrim = sheetEl = null;
    document.removeEventListener('keydown', escKey);
    if (opener && opener.focus)
      try {
        opener.focus();
      } catch (e) {}
  }
  function escKey(e) {
    if (e.key === 'Escape') closeSheet(true);
  }
  function openSheet(html, full) {
    var keepK = U.pkey;
    closeSheet();
    U.pkey = keepK;
    opener = document.activeElement;
    scrim = document.createElement('div');
    scrim.className = 't7-scrim';
    scrim.addEventListener('click', function () {
      closeSheet(true);
    });
    sheetEl = document.createElement('div');
    sheetEl.className = 't7-sheet' + (full ? ' full' : '');
    sheetEl.setAttribute('role', 'dialog');
    sheetEl.setAttribute('aria-modal', 'true');
    sheetEl.innerHTML = html;
    document.body.appendChild(scrim);
    document.body.appendChild(sheetEl);
    document.documentElement.classList.add('t7-sh');
    sheetEl.addEventListener('click', onClick);
    document.addEventListener('keydown', escKey);
    var f = sheetEl.querySelector('.x0');
    if (f) f.focus();
  }
  /* ---------- Dec 18 info sheets (Zale OK Dec 18 00:30; mock work/design_home/ticket_info_sheet_mock_dec18_draft1):
     phone: a half sheet over the dimmed step, grab handle, pull up for more, pull down / tap outside / X to close;
     laptop: a 480px panel from the right. Top to bottom: sibling tabs, name and one line, three quick facts, photo and small map,
     the questions as tap-to-open answers (the likeliest one open), one gold action for what you're reading.
     Answers come only from the published panel facts (SH); Copy Review writes the final questions (T8Q drafts below). ---------- */
  var T8Q = {
    'What it’s like': 'What’s it like?',
    'Two camps in the woods': 'Where do tents go?',
    'Getting your gear in': 'How does my gear get in?',
    'When you wake up': 'What’s at camp?',
    'What to bring': 'What should I pack?',
    'Breaking camp': 'How do I pack out?',
    'Accessible camping and parking': 'Is it accessible?',
    'Accessible parking': 'Is it accessible?',
    'Room to spread out': 'How big is a spot?',
    'Steps from the gate': 'How close is it?',
    'Park once': 'When do I arrive, and can I leave?',
    'Power and rules': 'Is there power?',
    'The Welcome Lot': 'Where do I park?',
    'Getting to the gate': 'How do I get to the gate?',
    'Camping? Your gear': 'What about my camping gear?',
    'How it works': 'How does it work?',
    'Flying or coming by train': 'Flying or coming by train?',
    'When it runs': 'When does it run?',
    'Getting here': 'What’s the route?',
    'Camping? Ride with the group': 'Can I bike with my gear?',
    'Your driver can’t wait on site': 'Can my driver wait?',
    'Getting dropped off': 'Where do I get dropped off?',
    'Camping gear': 'What about my camping gear?',
    'Our hotel partners': 'Where should I stay?',
    'Coming in each day': 'How do I get in each day?',
    'What your seat gets you': 'What does a seat include?',
    'Arrange what you need': 'How do I arrange help?',
    'A city that’s only here one weekend': 'What’s the weekend like?',
    'Your pass covers': 'What does my pass cover?',
    'Their own weekend': 'What do teens get?',
    'Easy with kids': 'Can I bring the kids?',
    'The day at a glance': 'What’s on that day?',
  };
  /* the likeliest question opens first */
  var T8OPEN = { south: 'Power and rules', willow: 'Power and rules', tent: 'Getting your gear in', park: 'The Welcome Lot', none: 'Our hotel partners', drop: 'Your driver can’t wait on site' };
  function t8facts(key) {
    var r = rec(),
      vt = pvt(),
      F = {
        tent: [['Where', 'Lush and Wild Camps'], ['Price', 'Included'], ['Bring', 'Your own tent']],
        south: [['Where', 'Across from the gate'], [VN[vt] + ' site', money(unit(VEH.south[vt]))], ['Power', vt ? 'Included' : 'Vans and RVs']],
        willow: [['Where', 'Half a mile out'], [VN[vt] + ' site', money(unit(VEH.willow[vt]))], ['Power', vt ? 'Add-on' : 'Vans and RVs, add-on']],
        none: [['Where', 'Hotels nearby'], ['Parking', 'Welcome Lot'], ['Shuttle', 'Until about 2 am']],
        park: [['Where', 'The Welcome Lot'], ['Weekend', money(unit('wpark')) + ' a car'], ['Shuttle', 'Free, until 2 am']],
        shuttle: [['From', 'Lents Town Center'], ['Pass', money(unit('shuttle')) + ' a rider'], ['Rides', 'Unlimited']],
        bike: [['Route', 'Springwater Corridor'], ['Pass', 'Free'], ['Bikes', 'A corral at the gate']],
        drop: [['Where', 'The Farmhouse'], ['Price', 'Free'], ['Waiting', 'No waiting on site']],
        curation: [['Seat', money(unit('cfri'))], ['Length', 'About 90 minutes'], ['Tickets', 'One per seat']],
      };
    return F[key] || null;
  }
  /* Dec 26 (Zale 01:45, 01:49): the Sleep card sells the choice. Its tabs, Car/Van/RV and power only LOOK (U.pvt, U.ppw); the gold button is
     the one thing that changes the order. Prices, sold out and power all come from the same price data and rules as the step's own rows. */
  var CAMPK = /^(tent|willow|south|none)$/;
  function pvt() {
    return U.pvt != null ? U.pvt : U.vt || 0;
  }
  function campNow() {
    var r = rec();
    return CAMPK.test(campOf(r.sleep || '')) ? campOf(r.sleep) : '';
  }
  function campPwr() {
    var r = rec();
    return pvt() > 0 && (U.ppw != null ? U.ppw : campNow() === 'willow' && !!r.pwr);
  }
  function campWhy(key) {
    var w = unit(VEH.willow[pvt()]),
      s = unit(VEH.south[pvt()]);
    return {
      tent: 'Included with your pass',
      south: 'Steps from the front gate',
      willow: Math.abs(w * 2 - s) < 0.01 ? 'Half the price of South Camp' : w < s ? money(s - w) + ' less than South Camp' : 'An open field under a big willow',
      none: 'A real bed, a short drive away',
    }[key];
  }
  function campFoot(key) {
    var r = rec(),
      now = campNow(),
      go = function (l, x, dis) {
        return '<button type="button" class="t8-sgo" data-a="' + (x || 'close') + '" data-id="' + key + '"' + (dis ? ' disabled' : '') + '>' + l + '</button>';
      };
    if (key === 'tent') return now === 'tent' ? go('Keep tent camping') : go('Choose tent camping · included', 'cpick');
    if (key === 'none') return now === 'none' ? go('Keep staying nearby') : go('I’ll stay nearby', 'cpick');
    var vt = pvt(),
      vid = VEH[key][vt],
      nm = key === 'south' ? 'South' : 'Willow',
      pw = key === 'willow' && campPwr(),
      n = now === key ? r.sites || 1 : 1,
      amt = money((unit(vid) + (pw ? unit(vid + 'p') : 0)) * n),
      same = r.sleep === vid && (key !== 'willow' || !vt || !!r.pwr === pw);
    return (
      '<div class="t8-pvt" role="group" aria-label="Your vehicle">' +
      VN.map(function (v, i) {
        var so = sold(VEH[key][i]);
        return '<button type="button" data-a="pvt" data-id="' + i + '" class="' + (i === vt ? 'on' : '') + '" aria-pressed="' + (i === vt) + '"' + (so ? ' disabled' : '') + '>' + v + (so ? '<small>Sold out</small>' : '') + '</button>';
      }).join('') +
      '</div>' +
      (key === 'willow' && vt && !sold(vid)
        ? '<button type="button" class="t8-ppw' + (pw ? ' on' : '') + '" data-a="ppw" aria-pressed="' + pw + '"><i aria-hidden="true"></i><span>Add power</span><b>+' + money(unit(vid + 'p')) + '</b></button>'
        : '') +
      (sold(vid)
        ? go(VN[vt] + ' sites are sold out', 'close', true)
        : same
          ? go('Keep ' + nm + (n > 1 ? ' · ' + n + ' sites' : ''))
          : go((now === key ? 'Change to ' + (r.sleep === vid ? nm + (pw ? ' with power' : ' without power') : (vt === 2 ? 'an RV' : 'a ' + VN[vt].toLowerCase()) + ' site') : 'Choose ' + nm) + (n > 1 ? ' · ' + n + ' sites' : '') + ' · ' + amt, 'cpick'))
    );
  }
  function t8act(key) {
    if (CAMPK.test(key) && U.step === 'stay') return campFoot(key);
    /* the ONE gold action: choose what you're reading, else back to tickets */
    var r = rec(),
      vt = U.vt || 0,
      veh = VEHID.test(r.sleep || ''),
      A = {
        tent: ['sl', 'tent', '', 'Choose tent camping · included', r.sleep === 'tent' && !veh],
        south: ['pk:camps', '', '1', 'Choose South Camp · ' + money(unit(VEH.south[vt])), campOf(r.sleep) === 'south'],
        willow: ['pk:campw', '', '1', 'Choose Willow Camp · ' + money(unit(VEH.willow[vt])), campOf(r.sleep) === 'willow'],
        none: ['sl', 'none', '', 'I’ll stay nearby', r.sleep === 'none'],
        park: veh ? null : ['tv:drive', '', '1', 'Choose parking · ' + money(unit('wpark')) + ' a car', (r.modes || []).indexOf('drive') >= 0],
        shuttle: veh ? null : ['tv:shuttle', '', '1', 'Choose the shuttle · ' + money(unit('shuttle')) + ' a rider', (r.modes || []).indexOf('shuttle') >= 0],
        bike: veh ? null : ['tv:bike', '', '1', 'Choose biking in · free', (r.modes || []).indexOf('bike') >= 0],
        drop: veh ? null : ['tv:drop', '', '1', 'Choose drop-off · free', (r.modes || []).indexOf('drop') >= 0],
        curation: ['xo', 'cur', '', 'See the seatings', false],
      }[key];
    if (!A || A[4] || (key === 'south' || key === 'willow' ? U.step !== 'stay' : false))
      return '<button type="button" class="t8-sgo" data-a="close">' + (A && A[4] ? 'Done' : 'Back to tickets') + '</button>';
    return (
      '<button type="button" class="t8-sgo" data-a="shgo" data-x="' +
      A[0] +
      '"' +
      (A[1] ? ' data-xid="' + A[1] + '"' : '') +
      (A[2] ? ' data-xd="' + A[2] + '"' : '') +
      '>' +
      A[3] +
      '</button>'
    );
  }
  function t8qs(secs, openT) {
    return secs
      .map(function (sc, i) {
        var q = T8Q[sc[1]] || sc[1],
          open = openT ? sc[1] === openT : i === 0;
        return (
          '<div class="t8-q' +
          (open ? ' open' : '') +
          '"><button type="button" class="t8-qh" data-a="qo" aria-expanded="' +
          open +
          '"><span>' +
          q +
          '</span><i aria-hidden="true"></i></button><div class="t8-qa">' +
          sc[2]
            .map(function (x) {
              return '<div>' + x + '</div>';
            })
            .join('') +
          '</div></div>'
        );
      })
      .join('');
  }
  var T8TOP = [
    ['all', 'All', ['adult', 'kids', 'tent', 'south', 'park', 'shuttle', 'ada']],
    ['tickets', 'Tickets', ['adult', 'teen']],
    ['kids', 'Kids', ['kids']],
    ['camping', 'Camping', ['tent', 'willow', 'south', 'none']],
    ['travel', 'Getting there', ['park', 'shuttle', 'bike', 'drop']],
  ];
  /* Dec 18: the order pop-up (the bar's total, Edit) in the same sheet: every line with its count and Remove, the total, one gold button */
  function cart8() {
    var o = ord(),
      r = rec(),
      w = K().when ? K().when() : 'sale',
      G = {},
      order = ['Passes', 'Camping', 'Getting there', 'Extras'];
    (K().order().lines ? lineObjs() : []).forEach(function (l) {
      var g = groupOf(l);
      (G[g] = G[g] || []).push(l);
    });
    var body =
      '<h2 class="t8-sh">' +
      (U.door === 'trip' ? 'Your estimate' : 'Your order') +
      '</h2>' +
      (U.undo ? '<div class="t8-cundo">Removed. <button type="button" data-a="undo">Undo</button></div>' : '') +
      (count()
        ? order
            .filter(function (g) {
              return G[g];
            })
            .map(function (g) {
              return (
                '<div class="t8-cg">' +
                g +
                '</div>' +
                G[g]
                  .map(function (l) {
                    var c = lineCtl(l, r);
                    return (
                      '<div class="t8-ln"><div class="t8-lt"><b>' +
                      esc(l.n) +
                      (!c && l.q > 1 ? ' × ' + l.q : '') +
                      '</b><small class="num">' +
                      (l.amt ? money(l.amt) : l.id === 'tent' ? 'Included' : 'Free') +
                      '</small><button type="button" class="t8-rm" data-a="rm" data-id="' +
                      l.id +
                      '" aria-label="Remove ' +
                      esc(l.n) +
                      '">Remove</button></div>' +
                      (c ? t8st(c) : '') +
                      '</div>'
                    );
                  })
                  .join('')
              );
            })
            .join('')
        : '<div class="t8-lead">Nothing yet. Tap your days to start.</div>');
    var foot =
      '<div class="t8-ctt"><span>Total, fee included</span><b class="num">' +
      o.totalS +
      '</b></div>' +
      (U.step === 'plan' || !count()
        ? '<button type="button" class="t8-sgo" data-a="close">Done</button>'
        : '<button type="button" class="t8-sgo" data-a="checkout"' +
          (o.ready ? '' : ' disabled') +
          '>' +
          (w === 'sale' ? (U.door === 'trip' ? 'Buy these tickets' : 'Go to checkout') : 'Save my order') +
          '</button>');
    return { head: '<div class="t8-tabs"></div>', body: body, foot: foot, label: 'Your order' };
  }
  /* Dec 25 (Zale 23:36, design_trip_info-68): the steps, what was picked in each, one tap to change it. Prices and Remove stay in Your order. */
  function stepNm(s) {
    return s === 'plan' ? (U.door === 'trip' ? 'Plan' : 'Review') : NAMES[s];
  }
  function steps8() {
    var r = rec(),
      far = Math.max(U.far || 0, STEPS.indexOf(U.step));
    var body =
      '<h2 class="t8-sh">Your steps</h2><ol class="t8-stl">' +
      STEPS.filter(function (s) {
        return !(s === 'stay' && !camps(r));
      })
        .map(function (s) {
          var cur = s === U.step,
            ok = !cur && STEPS.indexOf(s) <= far,
            picked = s === 'days' && !r.pass && !count() ? 'Not picked yet' : s === 'go' ? ans('go', r).split(' · ')[0] : ans(s, r),
            sub = cur ? 'You’re here' : s === 'plan' ? 'Your order, then pay' : ok ? picked : 'Not picked yet',
            tx = '<span><b>' + stepNm(s) + '</b><small>' + esc(sub) + '</small></span>';
          return (
            '<li' + (cur ? ' class="now" aria-current="step"' : ok ? '' : ' class="off"') + '>' +
            (ok ? '<button type="button" data-a="jump" data-id="' + s + '">' + tx + '<i class="t8-chev" aria-hidden="true"></i></button>' : '<div>' + tx + '</div>') +
            '</li>'
          );
        })
        .join('') +
      '</ol>';
    return {
      head: '<div class="t8-tabs"></div>',
      body: body,
      foot: '<button type="button" class="t8-sgo" data-a="close">Back to ' + stepNm(U.step) + '</button>',
      label: 'Your steps',
    };
  }
  /* go to a step from the list, and remember where to return. The list's own history entry becomes that step, so Back returns to the
     step they were on */
  function jump(s) {
    var from = U.ret || U.step;
    if (STEPS.indexOf(s) < STEPS.indexOf(from)) {
      U.retN = U.ret ? 2 : 1;
      if (!U.ret) U.retC = camps(rec()) ? 1 : 0;
      U.ret = from;
    } else U.ret = '';
    U.far = Math.max(U.far || 0, STEPS.indexOf(U.step));
    if (history.state && history.state.tk7sh) location.replace(addr(s));
    go(s, true);
  }
  /* the gold button after a change: back to the step they were on, or to the step the change opened up or took away, saying why */
  function jumpBack() {
    if (U.step === 'days' && !applyDays()) return;
    var r = rec(),
      to = U.ret,
      now = camps(r),
      ix = STEPS.indexOf(to),
      why = '';
    if (now && !U.retC && ix > STEPS.indexOf('stay')) {
      to = 'stay';
      why = 'Your pass includes camping now. Pick where you’ll sleep.';
    } else if (!now && U.retC && ix >= STEPS.indexOf('stay')) {
      why = 'Day tickets don’t include camping, so Sleep is off your order.';
      if (to === 'stay' || !(r.modes || []).length) to = 'go';
    }
    var same = to === U.ret && U.retN === 1;
    U.ret = '';
    U.say = why ? { s: to, t: why } : null;
    if (same) history.back();
    else go(to);
  }
  function panel8(key) {
    if (key === '_steps') {
      var s8 = steps8();
      U.cart = false;
      return t8open('_steps', s8.head, s8.body, s8.foot, s8.label);
    }
    if (key === '_cart') {
      var c8 = cart8();
      U.cart = true;
      return t8open('_cart', c8.head, c8.body, c8.foot, c8.label);
    }
    U.cart = false;
    var gen = key === '_q' || /^_q:/.test(key),
      o = gen ? null : SH[key];
    if (!gen && !o) return;
    var head, body, foot;
    if (gen) {
      /* Dec 20 (Zale 16:45): people are learning how Pickathon works while they buy. Questions opens on the step they're on (3-5
         questions), "New to Pickathon?" folded on top for first-timers, then every question with search, then a real person.
         The order stays on screen behind the sheet; the way back names the step. Words are mock until Copy Review. */
      /* Dec 20 (Zale 16:49): first full draft of the answers, written for someone working out how Pickathon works while they buy.
         Facts only from what the site already says (prices from the price data). Copy Review reviews next. */
      var M = function (id) {
          return money(unit(id));
        },
        hold = Math.max(1, +(window.PK_TICKETS || {}).holdMinutes || 10),
        plan8 = (function () {
          try {
            var o = K().order ? K().order() : {};
            return o.hasPlan && o.plan ? o.plan : '';
          } catch (x) {
            return '';
          }
        })(),
        SQ = {
          days: [
            ['Which days should I pick?', ['Tap the days you want to be there. If those days cost more than a pass, you get the pass instead, and we show you why with the numbers.', 'Almost every act plays two sets on two stages, so even one day is a lot of music.']],
            ['3-Day or 4-Day?', ['The 3-Day is Friday to Sunday (' + M('p3') + '). The 4-Day adds Thursday (' + M('p4') + ').', 'Only the 4-Day can add Wednesday early arrival on Aug 4 (+' + M('early') + ' a person).']],
            ['What does a pass cover?', ['Every stage and every set on your days.', 'The 3-Day and 4-Day include tent camping in the forest. Kids 12 and under come free with you.', 'The 5% fee is already in every price.']],
            ['What is the Patron Pass?', ['Backstage all weekend, for any age. Every person on the order needs their own Patron Pass (' + M('patron') + '), kids included. Wednesday early arrival is included.', 'Patrons camp like everyone else: nothing is reserved, and car, van and RV camping is not included.']],
            ['Already have a pass?', ['Add camping, parking or meals from the link under the days, or any time from My Pickathon.']],
          ],
          who: [
            ['Who needs a pass?', ['Everyone 13 and up. Kids 12 and under come free with you.', 'Every order needs at least one adult.']],
            ['What do teens get?', ['Teens 13 to 17 get the weekend at the teen price, ' + M('teen') + ', half the 4-Day. There is no teen price on day or 2-Day tickets.']],
            ['Is it good for kids?', ['Kids are welcome, and 12 and under come free. Coyote is the family home base, with kids camp, games and a stage of their own.']],
            ['Can I send a pass to someone?', ['Yes, any time from My Pickathon. The pass moves once your friend accepts it by email, and until then you can take it back. All sales are final.']],
          ],
          stay: [
            ['Do I have to camp?', ['No. Pick Stay nearby, sleep in a bed and come in each day.']],
            ['Where do tents go?', ['Lush Camp, east of the logging road: shaded by leafy trees and full of ferns. Wild Camp, west of it: big trees up the hillside, the most remote and scenic.', 'Come early for the best sites: arrive Thursday, or add Wednesday early arrival to a 4-Day.']],
            ['How does my gear get in?', ['Park at the Welcome Lot and drop your gear at the Camphost Station, Wednesday to Saturday. The trucks carry it into the woods to the nearest of four Gear Drops along the logging road.', 'Camp hosts help you pick a site. Pack in containers you can carry from the Gear Drop.']],
            ['Can I sleep in my car, van or RV?', ['Yes. South Camp is right across from the main entrance. Willow Camp is half a mile out.', 'Pack everything before you park: your car stays in camp all weekend, with no coming and going. No generators.']],
            ['What is at camp?', ['Free water at the camps, and food and drink on the farm all weekend, from favorite restaurants, some that only serve at Pickathon. Most people bring very little, so skip the cooler.', 'Hot showers are a paid service at the Refuge.', 'It is a festival, so expect noise. Earplugs and an eye mask help light sleepers.']],
          ],
          go: [
            ['Where do I park?', ['At the Welcome Lot. We’ll post the exact address and directions before you come.', 'One parking pass per car. Parking only: no sleeping in the lot.']],
            ['How do I get from the lot to the gate?', ['A free shuttle runs to the gate until about 2 am, so you can stay for the late sets. Or walk the trail, about a mile.']],
            ['How do MAX and the shuttle work?', ['Ride the MAX Green Line to Lents Town Center/SE Foster. The Pickathon shuttle stops in front of The ZED / Zoiglhaus, 5716 SE 92nd Ave.', 'One shuttle pass per rider 13 and up. Camping? Your gear rides on the shuttle with you. There is no parking at the stop.']],
            ['Flying or coming by train?', ['Fly into PDX and you never need a car: MAX Red Line to Gateway, then the Green Line. From Amtrak at Union Station, ride MAX east to Gateway and change to the Green Line.', 'MAX routes change; check trimet.org for 2027 service.']],
            ['Can I bike in?', ['Yes, on the Springwater Corridor. A free Bicycle Pass gets you a spot in the corral.', 'Pickathon also runs group bike rides from a couple of spots in Portland, and hauls the riders’ gear.']],
          ],
          extras: [
            ['What is Curation?', ['Long tables hidden on the farm: a chef’s meal, course after course, then an artist plays for the room. One ticket per seat.', 'Curation is an add-on for people who hold a pass, and most seatings sell out well ahead, so buy before you arrive.']],
            ['Why a cup and plate?', ['The farm runs on reusable dishes. Bring a past Pickathon cup or dish and use it all weekend, or buy a dish token once and take the dish home. Pre-order yours and it’s waiting when you arrive.']],
            ['What does giving back do?', ['It funds the tools, and the students who help build the neighborhoods each summer.']],
            ['Can I add these later?', ['Yes, any time from My Pickathon.']],
          ],
          plan: [
            ['Are my passes held?', ['When you continue to payment, your passes are held for ' + hold + ' minutes while you pay.']],
            ['How do I pay?', ['Card, Apple Pay or Google Pay.']],
          ].concat(plan8 ? [['Can I pay in installments?', ['Yes, while the payment plan is offered: ' + plan8 + '.']]] : []).concat([

            ['Do I print anything?', ['No. Your passes are in My Pickathon. Bring ID in August.']],
            ['Can I get a refund?', ['All sales are final. If plans change, send a pass to a friend from My Pickathon.']],
            ['Is it accessible?', ['ADA campsites, ADA parking and accessible restrooms. Service animals, wheelchairs and electric scooters are welcome. Email info@pickathon.com two weeks ahead for anything else.']],
          ]),
        },
        /* Zale Dec 20: answers stay in the panel; the one way out is the farm map as a layer over the tickets (design_farm's hook),
           which closes back to the same answer. The link only shows once the hook exists. */
        MAPQ = {
          'Where do tents go?': 'Lush Camp|Wild Camp',
          'Can I sleep in my car, van or RV?': 'South Camp|Willow Camp',
          'Where do I park?': 'Welcome Lot',
          'How do I get from the lot to the gate?': 'Welcome Lot',
          'How does my gear get in?': 'Welcome Lot',
        },
        toSec = function (a) {
          return a.map(function (x) {
            var ln = x[1].map(esc);
            if (MAPQ[x[0]])
              ln.push('<button type="button" class="t8-link t8-maplink" data-a="maplayer" data-id="' + esc(MAPQ[x[0]]) + '">See it on the map</button>');
            return ['', x[0], ln];
          });
        },
        mine = toSec(SQ[U.step] || SQ.days),
        rest = [];
      Object.keys(SQ).forEach(function (k) {
        if (k === (SQ[U.step] ? U.step : 'days')) return;
        toSec(SQ[k]).forEach(function (sc) {
          if (
            !rest.some(function (x) {
              return x[1] === sc[1];
            })
          )
            rest.push(sc);
        });
      });
      var
        stepNm = U.step === 'plan' ? 'Review' : NAMES[U.step] || 'Days',
        NEW = [
          ['Four days on a farm', 'Thursday to Sunday, Aug 5–8, on Pendarvis Farm in Happy Valley, outside Portland. Every stage is a walk away.', 'i/ppl/tk8-new-farm.jpg' /* Dec 24 (draft2 N1): PHO-0042462, two campers arriving through the cedar gateway 2026; Zale Dec 24: excellent for this card */ /* PHO-0033815, the Woods by day 2025, Zale 5 (design_studio-875) */],
          ['Neighborhoods, not one big stage', 'The farm is built into neighborhoods, with stages, bars and hideouts spread among them. Almost every act plays two sets, on two stages, so you can catch who you missed.', 'i/ppl/tk8-new-hoods.jpg' /* Dec 24 (draft2 N2): PHO-0048739, the Courtyard at night */ /* PHO-0026905, Windmill by day 2024, Zale 5 */],
          ['Camping is included', 'The 3-Day and 4-Day passes include a tent spot in the forest, a walk from the music. Or sleep nearby and come in each day.', 'i/ppl/tk8-new-camp.jpg' /* Dec 24 (draft2 N3): PHO-0055414, the hammock with a book */ /* PHO-0035583, hammocks in Lush Camp 2025, Zale 5 */],
          ['Getting in', 'Park at the Welcome Lot and take the shuttle to the gate, ride MAX to the shuttle stop, or bike in on the Springwater Corridor.', 'i/ppl/tk-new-in.jpg' /* PHO-0032784, the Farmhouse gate 2025, Zale 5 */],
        ];
      head = '<div class="t8-tabs"></div>';
      body =
        '<h2 class="t8-sh">Questions about ' +
        esc(stepNm) +
        '</h2>' +
        '<details class="t8-new"><summary>New to Pickathon? Four things to know</summary><div class="t8-new-g">' +
        NEW.map(function (n) {
          /* Dec 21 (Zale): one small photo per card, 4:3 */
          return n[2]
            ? '<div class="t8-new-c" style="display:grid;grid-template-columns:96px 1fr;gap:14px;align-items:start">' +
                '<img src="' + n[2] + '" alt="" loading="lazy" width="640" height="480" style="display:block;width:96px;height:72px;object-fit:cover;border-radius:8px">' +
                '<div><b>' + n[0] + '</b><div>' + n[1] + '</div></div></div>'
            : '<div class="t8-new-c"><b>' + n[0] + '</b><div>' + n[1] + '</div></div>';
        }).join('') +
        '</div></details>' +
        '<div class="t8-qs t8-qmine">' +
        t8qs(mine, mine[0] ? mine[0][1] : null) +
        '</div>' +
        '<div class="t8-qall"><div class="t8-k">Every question</div>' +
        '<label class="t8-srch"><span class="t8-vh">Search the questions</span><input type="search" data-q="1" placeholder="Search tickets, camping, kids…" autocomplete="off"></label>' +
        '<div class="t8-qs">' +
        t8qs(rest, '__none__') +
        '</div>' +
        '<div class="t8-none" hidden>Nothing matches yet. Try another word.</div></div>' +
        '<div class="t8-ask2">Still stuck? <a href="mailto:info@pickathon.com">Email us</a> and a person writes back.</div>';
      foot = '<button type="button" class="t8-sgo" data-a="close">Back to ' + esc(stepNm) + '</button>';
    } else {
      var sib = o.sib ? SIBS[o.sib] : null;
      var camp8 = o.sib === 'camp' && U.step === 'stay';
      head = sib
        ? (camp8 ? '<p class="t8-pst"><b>Sleep</b> · ' + stepNo() + '</p>' : '') +
          '<div class="t8-tabs' + (camp8 ? ' camp' : '') + '" role="tablist">' +
          sib
            .map(function (s) {
              return (
                '<button type="button" role="tab" aria-selected="' +
                (s[0] === key) +
                '" class="' +
                (s[0] === key ? 'on' : '') +
                (camp8 && s[0] === campNow() ? ' mine' : '') +
                '" data-a="panel" data-id="' +
                s[0] +
                '">' +
                s[1] +
                (camp8 && s[0] === campNow() ? '<span class="t8-vh">, your pick now</span>' : '') +
                '</button>'
              );
            })
            .join('') +
          '</div>'
        : '<div class="t8-tabs"></div>';
      var fx = t8facts(key);
      body =
        '<h2 class="t8-sh">' +
        o.t +
        '</h2>' +
        (camp8 ? '<p class="t8-why">' + campWhy(key) + '</p>' : '') +
        '<div class="t8-lead">' +
        o.lead +
        '</div>' +
        (fx
          ? '<div class="t8-facts">' +
            fx
              .map(function (f) {
                return '<div><span>' + f[0] + '</span><b>' + f[1] + '</b></div>';
              })
              .join('') +
            '</div>'
          : '') +
        '<div class="t8-pics' +
        (o.map ? '' : ' one') +
        '"><div style="background-image:url(' +
        o.img +
        ')" role="img" aria-label="' +
        esc(o.t) +
        '"></div>' +
        (o.map ? '<div class="map" style="background-image:url(' + o.map + ')" role="img" aria-label="Map: ' + esc(plain(o.mapnote || o.t)) + '"></div>' : '') +
        '</div>' +
        '<div class="t8-qs">' +
        t8qs(
          camp8 /* the likeliest question comes first, already open */
            ? o.secs.slice().sort(function (x, y) {
                return (y[1] === T8OPEN[key]) - (x[1] === T8OPEN[key]);
              })
            : o.secs,
          T8OPEN[key]
        ) +
        '</div>' +
        (o.link ? '<a class="t8-slink pv-link" data-ret="' + key + '" href="' + o.link[1] + '">' + o.link[0] + '</a>' : '');
      foot = t8act(key);
    }
    return t8open(key, head, body, foot, gen ? 'Questions' : o.t);
  }
  function t8open(key, head, body, foot, label) {
    U.pkey = key;
    var hs = history.state || {};
    try {
      if (!U.shKeep) {
        if (!hs.tk7sh) history.pushState({ tk7: U.step, tk7sh: key }, '', location.href);
        else if (hs.tk7sh !== key) history.replaceState(Object.assign({}, hs, { tk7: hs.tk7 || U.step, tk7sh: key }), '', location.href);
      }
    } catch (e) {}
    var keepK = U.pkey,
      same = sheetEl && sheetEl.classList.contains('t8-sheet');
    if (same) {
      /* a tab inside the sheet swaps its contents in place, no new slide */
      sheetEl.querySelector('.t8-shd').innerHTML = '<button type="button" class="t8-x x0" data-a="close" aria-label="Close"></button>' + head; /* Dec 19 (design_studio-621, Zale 00:49): the X sits top left, where a back arrow would */
      sheetEl.querySelector('.t8-sbd').innerHTML = body;
      sheetEl.querySelector('.t8-sft').innerHTML = foot;
      if (key !== '_cart' && !U.pstay) sheetEl.querySelector('.t8-sbd').scrollTop = 0;
      U.pstay = 0;
      sheetEl.classList.toggle('card', key !== '_cart');
      U.pkey = keepK;
      return;
    }
    closeSheet();
    U.pkey = keepK;
    opener = document.activeElement;
    scrim = document.createElement('div');
    scrim.className = 't8-dim';
    scrim.addEventListener('click', function () {
      closeSheet(true);
    });
    sheetEl = document.createElement('div');
    sheetEl.className = 't8-sheet' + (key === '_cart' ? '' : ' card'); /* Dec 26 (Zale): every info pop-up is a full-height card with a gap all round and no handle; only the order stays a sheet */
    sheetEl.setAttribute('role', 'dialog');
    sheetEl.setAttribute('aria-modal', 'true');
    sheetEl.setAttribute('aria-label', label);
    sheetEl.innerHTML =
      '<div class="t8-grab" aria-hidden="true"></div><div class="t8-shd"><button type="button" class="t8-x x0" data-a="close" aria-label="Close"></button>' +
      head +
      '</div><div class="t8-sbd">' +
      body +
      '</div><div class="t8-sft">' +
      foot +
      '</div>';
    document.body.appendChild(scrim);
    document.body.appendChild(sheetEl);
    document.documentElement.classList.add('t7-sh');
    sheetEl.addEventListener('click', onClick);
    sheetEl.addEventListener('input', function (e) {
      if (!e.target.getAttribute || !e.target.getAttribute('data-q')) return;
      var v = e.target.value.trim().toLowerCase(),
        n = 0;
      [].slice.call(sheetEl.querySelectorAll('.t8-q')).forEach(function (q) {
        var hit = !v || q.textContent.toLowerCase().indexOf(v) >= 0;
        q.hidden = !hit;
        if (hit) n++;
      });
      sheetEl.querySelector('.t8-none').hidden = n > 0;
    });
    document.addEventListener('keydown', escKey);
    /* phones: drag the handle or the top down to close, up to see more. Dec 20 (R009/R010): the shared sheet motion (start/0013) moves
       it like Maps and Spotify: it follows the finger, gives at the top, and snaps to tall, normal or closed by the flick */
    var sh8 = sheetEl;
    if (window.__pkSheetDrag) window.__pkSheetDrag(sh8, {
      grips: [sh8.querySelector('.t8-grab'), sh8.querySelector('.t8-shd')],
      body: sh8.querySelector('.t8-sbd'),
      stops: sh8.classList.contains('card') ? [function () {}, 'close'] : [function () { sh8.classList.add('up'); }, function () { sh8.classList.remove('up'); }, 'close'],
      at: function () { return sh8.isConnected ? (sh8.classList.contains('card') || sh8.classList.contains('up') ? 0 : 1) : -1; },
      open: function () {},
      close: function () { closeSheet(true); },
      skip: function (e) { return !!(e.target.closest && e.target.closest('button,input,a')); }
    });
    sheetEl.querySelector('.t8-sbd').addEventListener(
      'scroll',
      function () {
        if (this.scrollTop > 24) sheetEl.classList.add('up');
      },
      { passive: true }
    );
    requestAnimationFrame(function () {
      if (sheetEl) sheetEl.classList.add('in');
    });
    /* Studio -528: focus moves into the sheet (its title) for keyboards and screen readers, with no ring on the X for a tap */
    var f = sheetEl.querySelector('.t8-sh') || sheetEl.querySelector('.x0');
    if (f) {
      f.setAttribute('tabindex', '-1');
      f.focus({ preventScroll: true });
    }
  }
  function panel(key) {
    if (t8on()) return panel8(key);
    /* Dec 9 (Zale): the learn-more panel answers the visitor's questions: the photo and name stay at the top while the full story, every section and a small map scroll under it; choosing happens on the page, not here. */
    var o = SH[key];
    if (!o) return;

    var body =
      '<div class="pv-hero" style="background-image:url(' +
      o.img +
      ')"><div class="pv-tx"><div class="ebs">' +
      o.eb +
      '</div><h2>' +
      o.t +
      '</h2></div></div>' +
      '<div class="in"><p class="lead2">' +
      o.lead +
      '</p>' +
      o.secs
        .map(function (sc) {
          return (
            '<div class="pv-sec"><h3>' +
            sc[1] +
            '</h3><ul class="pv-facts">' +
            sc[2]
              .map(function (x) {
                return '<li>' + x + '</li>';
              })
              .join('') +
            '</ul></div>'
          );
        })
        .join('') +
      (o.link
        ? '<a class="pv-link" data-ret="' +
          key +
          '" href="' +
          o.link[1] +
          '">' +
          o.link[0] +
          ' <span aria-hidden="true">→</span></a>'
        : '') +
      (o.map
        ? '<div class="pv-sec pv-map"><h3>Where it is</h3><img src="' +
          o.map +
          '" alt="Map: ' +
          esc(o.t) +
          '"><small>' +
          o.mapnote +
          '</small></div>'
        : '') +
      '</div>';
    var r9 = rec(),
      kids = +r9.kid || 0,
      teens = +r9.teen || 0,
      dayOnly = !camps(r9),
      notes = [];
    if (teens && key === 'adult')
      notes.push(
        'Your teen' +
          (teens > 1 ? 's get Teen Passes' : ' gets a Teen Pass') +
          ' at half the 4-Day price, good all four days.'
      );
    if (dayOnly && /^(tent|willow|south)$/.test(key))
      notes.push('Day tickets don’t include camping. Make it a 3-Day or 4-Day Pass to camp.');
    if (notes.length)
      body = body.replace(
        '<div class="in"><p class="lead2">',
        '<div class="in"><div class="pv-you"><b>For your group</b>' +
          notes
            .map(function (n) {
              return '<p>' + n + '</p>';
            })
            .join('') +
          '</div><p class="lead2">'
      );
    var foot = ''; /* Dec 9 (Zale): one way out, the X; the photo and X stay put while the panel scrolls */
    /* Dec 12 (Zale): on a phone the info fills the screen, so it is a page: a back arrow, and the phone's back closes it.
       Bigger screens float it as a box: X. Both push a history entry, so the browser or phone back always closes it,
       and coming back from a page it linked to (the map) reopens it. */
    var asPage = window.innerWidth < 768;
    U.pkey = key;
    var hs = history.state || {};
    try {
      if (!hs.tk7sh) history.pushState({ tk7: U.step, tk7sh: key }, '', location.href);
      else if (hs.tk7sh !== key) history.replaceState({ tk7: hs.tk7 || U.step, tk7sh: key }, '', location.href);
    } catch (e) {}
    openSheet(
      '<div class="grab"></div>' +
        (asPage
          ? '<button type="button" class="x0 bk" data-a="close" aria-label="Back"><span aria-hidden="true">‹</span></button>'
          : '<button type="button" class="x0" data-a="close" aria-label="Close">✕</button>') +
        '<div class="body t7-pv">' +
        body +
        '</div>' +
        foot
    );
  }
  function cartSheet() {
    /* Home's step one too (Dec 26): the same sheet as every step, with its own history entry, so the phone's Back closes it and stays on
       Days (user_testing-91). Its styles are in the full ticket file, which html.t7-sh brings in (src/pages.json, full_when) */
    if (t8on() || root.classList.contains('t7-hm')) return panel8('_cart');
    U.pkey = null;
    var o = ord(),
      w = K().when ? K().when() : 'sale';
    openSheet(
      '<div class="grab"></div><button type="button" class="x0" data-a="close" aria-label="Close">✕</button><div class="in"><h2 style="margin-top:12px">' +
        (U.door === 'trip' ? 'Your estimate' : 'Your order') +
        '</h2>' +
        (U.undo
          ? '<p class="t7-undo">Removed. <button type="button" class="t7-glink" data-a="undo">Undo</button></p>'
          : '') +
        '</div><div class="body"><div class="in">' +
        (count() ? linesHTML(true) : '<p>Nothing yet. Tap your days to start.</p>') +
        '</div></div><div class="foot"><div class="ttl"><span>Total, fee included</span><b>' +
        o.totalS +
        '</b></div><div class="two"><button type="button" class="t7-btn t7-sec" data-a="close">Done</button><button type="button" class="t7-btn t7-pri" data-a="checkout"' +
        (o.ready ? '' : ' disabled') +
        '>' +
        (w === 'sale' ? (U.door === 'trip' ? 'Buy these tickets' : 'Review your order') : 'Save my order') +
        ' →</button></div></div>',
      true
    );
  }

  /* ---------- draw, navigation ---------- */
  var root = null;
  /* Dec 24 (Zale 02:50): the round Back (0008) asks for the step before when the visitor arrived straight on a later step, so Back
     never throws them out of the ticket path from the middle */
  window.__pkTkPrev = function () {
    var list = STEPS.filter(function (x) {
        return !(x === 'stay' && !camps(rec()));
      }),
      k = list.indexOf(U.step);
    if (k > 0 && history.state && history.state.tkb && root && document.contains(root)) {
      history.back(); /* the page before this one in history is the step before: the same move as the phone's own Back */
      return true;
    }
    if (k < 1 || !root || !document.contains(root) || root.classList.contains('t7-layer')) return false;
    go(list[k - 1], true);
    swap(addr(list[k - 1]));
    return true;
  };
  /* change the address in place, as a real move the router follows (a bare replaceState left the router on the old step, and its next
     redraw wrote the old address back) */
  function swap(h) {
    try {
      window.__pkTkRep = h;
      location.replace(h);
    } catch (e) {}
  }
  /* Dec 25 (Zale, get_involved-63): an unfinished order opens where they left off. Zale 23:36: Back from there returns to the page they
     came from, so the steps before it no longer go into the browser history; the step list (steps8) is the way to them.
     tkb marks a history entry whose neighbor below is the step before (Continue writes it). */
  function openLeft(force) {
    var s = '';
    try {
      s = (!force && localStorage.getItem('pk27left')) || localStorage.getItem('pk27step') || '';
    } catch (x) {}
    if (s === 'stay' && !camps(rec())) s = 'go';
    var list = STEPS.filter(function (x) {
        return !(x === 'stay' && !camps(rec()));
      }),
      k = list.indexOf(s);
    if (k < 1 || !rec().pass || !count()) return '';
    LEFTTO = s;
    /* the router finishes writing its own address (Days) first; then the steps go in and the last one is a real move it follows */
    setTimeout(function () {
      LEFTTO = '';
      if (!/^#\/tickets(\/days)?\/?$/.test(location.hash || '')) return;
      try {
        if (!/days/.test(location.hash)) history.replaceState(history.state, '', addr('days')); /* a bare Tickets link */
        swap(addr(s));
      } catch (x) {}
    }, 120);
    return s;
  }
  var LEFTTO = '';
  function go(s, noPush) {
    if (s === 'stay' && !camps(rec())) s = 'go';
    if (STEPS.indexOf(s) < 0) return;
    U.hdrShow = false;
    var from0 = U.step;
    if (s !== U.step) U.pay = '';
    U.step = s;
    /* Dec 11 (Zale): the step row lets you jump back AND forward to any step you've already reached */
    U.far = Math.max(U.far || 0, STEPS.indexOf(s));
    if (s !== 'days') U.seen = true;
    /* Dec 11 (Zale): remember the step they reached, across app launches, so Home's bar and the Tickets tab drop them back into it */
    try {
      if (s !== 'days') localStorage.setItem('pk27step', s);
      localStorage.setItem('pk27left', s);
    } catch (x) {}
    var fwd = STEPS.indexOf(s) - STEPS.indexOf(from0) > 0;
    keep();
    closeSheet();
    if (root && !root.classList.contains('t7-layer')) {
      if (!noPush && location.hash !== addr(s)) {
        try {
          var near = STEPS.filter(function (x) {
              return !(x === 'stay' && !camps(rec()));
            }),
            one = fwd && near.indexOf(s) - near.indexOf(from0) === 1 && location.hash === addr(from0);
          location.hash = addr(s);
          if (one) history.replaceState(Object.assign({}, history.state || {}, { tkb: 1 }), '', location.href);
        } catch (e) {}
      }
      draw();
      toTop();
      return;
    }
    if (!noPush)
      try {
        history.pushState({ tk7: s }, '', location.href);
      } catch (e) {}
    draw();
    try {
      if (root) root.scrollTop = 0;
    } catch (e) {}
  }
  /* a link inside the info (the map, Plan your trip) leaves Tickets: take the info down with it; back brings it back */
  window.addEventListener('hashchange', function () {
    if (sheetEl && U.pkey && !/^#\/tickets/.test(location.hash)) closeSheet();
  });
  window.addEventListener('popstate', function (e) {
    if (e.state && e.state.tk7sh) {
      var k = e.state.tk7sh;
      /* back from a page the info linked to (the map): let the step draw first, then reopen the same info */
      setTimeout(function () {
        if (!sheetEl && root && document.contains(root)) panel(k);
      }, 350);
      return;
    }
    if (sheetEl && U.pkey) closeSheet();
    if (!root || !root.classList.contains('t7-layer')) return;
    if (e.state && e.state.tk7) {
      closeSheet();
      go(e.state.tk7, true);
    } else if (root.classList.contains('t7-layer')) exit();
  });
  var TIMG = {
    adult: IMG.who,
    teen: IMG.teen,
    kid: IMG.kid,
    tent: IMG.tent,
    veh: IMG.veh,
    none: IMG.buswin,
    drive: IMG.lotcrew,
    shuttle: IMG.near,
    bike: IMG.bike,
    drop: IMG.dropoff,
    later: IMG.go,
    cur: IMG.table,
    dish: IMG.cup,
    give: IMG.give,
  };
  var TKIND = { who: 'Who is coming', stay: 'Where you sleep', go: 'How you get there', extras: 'Optional' };
  function plain(x) {
    return String(x || '').replace(/<[^>]+>/g, '');
  }
  var PIC = {
    adult: '<circle cx="20" cy="10" r="5"/><path d="M9 36v-8a11 11 0 0 1 22 0v8"/>',
    teen: '<circle cx="20" cy="13" r="4.5"/><path d="M11 36v-6a9 9 0 0 1 18 0v6"/>',
    dteen: '<circle cx="20" cy="13" r="4.5"/><path d="M11 36v-6a9 9 0 0 1 18 0v6"/>',
    kid: '<circle cx="20" cy="17" r="4"/><path d="M13 36v-4a7 7 0 0 1 14 0v4"/>',
    tent: '<g data-pki="sleep" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M2.5 20 12 5.5 21.5 20z"/><path d="M12 5.5l-1.7-2.7M12 5.5l1.7-2.7"/><path d="M8.7 20 12 14.5l3.3 5.5"/></g>',
    veh: '<path d="M4 28V14h22v14M26 19h6l4 5v4H26"/><circle cx="13" cy="29" r="3"/><circle cx="30" cy="29" r="3"/>',
    none: '<path d="M6 34V12l14-6 14 6v22M6 34h28"/><path d="M15 34V23h10v11M15 17h4M21 17h4"/>',
    drive: '<g data-pki="car" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 18v-5l2.5-2 2.2-5h8.6l2.2 5 2.5 2v5z"/><path d="M5.5 11h13"/><path d="M6.5 18v2.7M17.5 18v2.7"/><path d="M7.2 14.6h0" stroke-width="2.4"/><path d="M16.8 14.6h0" stroke-width="2.4"/></g>',
    shuttle:
      '<g data-pki="shuttle" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M4 17.5H1.5v-11L3 5h15.5l4 6.5v6H20"/><path d="M9.5 17.5h5"/><path d="M1.5 11.5h21"/><path d="M7.5 5v6.5M13.5 5v6.5"/><circle cx="6.75" cy="17.8" r="2.4"/><circle cx="17.25" cy="17.8" r="2.4"/></g>',
    bike: '<g data-pki="bike" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="5.6" cy="16" r="3.8"/><circle cx="18.4" cy="16" r="3.8"/><path d="M5.6 16 9.7 9h5.8l2.9 7M9.7 9l2.6 5.5L15.5 9"/><path d="M8.2 9h3M15.5 9l-1-3h2.5"/></g>',
    drop: '<path d="M20 6v20M12 18l8 8 8-8"/><path d="M6 33h28"/>',
    cur: '<path d="M8 14h24M12 14v14M28 14v14M6 28h28"/><circle cx="20" cy="10" r="2"/>',
    dish: '<path d="M10 12h12l-1.5 16h-9zM26 18h6M29 14v16M24 30h10"/>',
    give: '<path d="M20 31s-11-6.5-11-14a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 7.5-11 14-11 14z"/>',
    sun: '<circle cx="20" cy="20" r="6"/><path d="M20 5v5M20 30v5M5 20h5M30 20h5M9.5 9.5l3.5 3.5M27 27l3.5 3.5M9.5 30.5l3.5-3.5M27 13l3.5-3.5"/>',
    star: '<g data-pki="follow" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 3.7l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.8l-5.2 2.9L8 13.8l-4.4-4 5.9-.7z"/></g>',
  };
  /* Dec 10 (Zale): ways in add up instead of replacing each other. Drive counts cars, the shuttle counts riders,
     bike and drop-off are on or off; minus to zero takes that way out of the order */
  function riders13(r) {
    return (
      (r.adult || 0) +
      (kindOf(r) === 'wk' ? r.teen || 0 : 0) +
      (r.more || []).reduce(function (a, g) {
        return a + (g.adult || 0) + (g.teen || 0);
      }, 0)
    );
  }
  function tvCtl(t) {
    var r = rec(),
      on = (r.modes || []).indexOf(t.id) >= 0,
      full = Math.max(1, riders13(r));
    if (t.id === 'drive') return st('tv:drive', on ? r.car : 0, 0, 12, 'Cars');
    if (t.id === 'shuttle') return st('tv:shuttle', on ? Math.min(r.ride || full, full) : 0, 0, full, 'Riders');
    return st('tv:' + t.id, on ? 1 : 0, 0, 1, plain(t.t));
  }
  /* ---------- Dec 18 rebuild (Zale OK Dec 17 23:20, mock work/design_home/ticket_steps_mock_dec17_draft1; design_studio-507 pass):
     ONE system for every step. Photo with the question, one line and a More link; under it ONE kind of choice row: full width,
     icon, name, one line, and on the right a check circle (pick one), a stepper (count) or a chevron (opens in place).
     A tap on a pick-one row picks it. Gold only for a picked check, the two-option chips and Continue/Pay; counter rows never turn gold.
     Styles: 1068-pk-tk8-css.css only. Home's "Come this August" keeps the t7 markup. ---------- */
  var NEST = {}; /* what opens in place under a picked row, by row id; each builder fills its own */
  var STEPLINE = {
    who: 'Everyone gets their own pass. Kids 12 and under are free.',
    stay: 'Camping comes with your pass.',
    go: 'Pick every way your group is coming in.',
    extras: 'All optional. Add now or any time from My Pickathon.',
  }; /* Dec 18: mock lines, waiting on Copy Review */
  function t8on() {
    if (HM8) return true;
    return !(root && (root.classList.contains('t7-hm') || root.classList.contains('t7-layer')));
  }
  /* Dec 20 (Zale + design_studio-841/-842, R011): Home's Come this August IS step one of the ticket path, drawn by the same step
     code as #/tickets/days (full-bleed photo, "Days · 1 of 6", one gold Continue); only its title is Home's. */
  var HM8 = 0,
    HM8T = 0;
  window.__pkTkEntry = 1; /* a fresh page load is an entry into the ticket path */
  /* laptops: step one fills the screen below the header exactly; the photo gives up height until the days, the price line and the
     order card all fit (never under 200px) */
  function hm8Fit() {
    var R = root;
    if (!R || !R.classList.contains('t7-hm') || !R.isConnected) return;
    var sec = R.parentElement,
      he = R.querySelector('.t8-hero');
    if (!sec || !he) return;
    if (window.innerWidth < 1024) {
      he.style.removeProperty('height');
      /* Dec 21 (Zale 01:10, his PWA): on phones Come this August is exactly the scroller's height, not 100svh, so it locks flush
         with the photo's top on screen and nothing scrolls past it, with or without the app's tab bar */
      var sc = sec.closest('#pk-scroll-phone') || document.scrollingElement,
        hv = sc && sc !== document.scrollingElement ? sc.clientHeight : window.innerHeight;
      if (hv > 300) {
        sec.style.setProperty('min-height', hv + 'px', 'important');
        sec.style.setProperty('height', hv + 'px', 'important');
        sec.style.setProperty('--h2tk-h', hv + 'px');
      } else {
        sec.style.removeProperty('min-height');
        sec.style.removeProperty('height');
        sec.style.removeProperty('--h2tk-h');
      }
      return;
    }
    var hdr = document.querySelector('header'),
      hh = hdr && getComputedStyle(hdr).position !== 'static' ? hdr.getBoundingClientRect().height : 0,
      room = window.innerHeight - hh,
      box = sec.closest('#pk-scroll-phone');
    /* an iPad on its side in the installed app: the page scrolls in its own box between the header and the tabs, so that box is the room */
    if (box && box.clientHeight > 300 && box.getBoundingClientRect().top > 1) room = box.clientHeight;
    he.style.removeProperty('height');
    if (R.querySelector('.t8-2p')) {
      sec.style.setProperty('padding', '0', 'important');
      sec.style.setProperty('box-sizing', 'border-box', 'important');
      sec.style.setProperty('min-height', room + 'px', 'important');
      sec.style.removeProperty('height');
      return;
    }
    sec.style.setProperty('box-sizing', 'border-box', 'important');
    sec.style.setProperty('min-height', room + 'px', 'important');
    sec.style.setProperty('height', room + 'px', 'important');
    var cs = getComputedStyle(sec),
      over = R.getBoundingClientRect().height + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) - room;
    /* the photo takes up the slack either way: smaller when the screen is short, taller (to 460px) when there is room */
    he.style.setProperty('height', Math.max(200, Math.min(460, Math.round(he.getBoundingClientRect().height - over))) + 'px');
  }
  function hm8FitSoon() {
    clearTimeout(HM8T);
    HM8T = setTimeout(hm8Fit, 30);
    requestAnimationFrame(hm8Fit);
  }
  window.addEventListener('resize', hm8FitSoon);
  /* R011 (Zale Dec 20 12:30): from Come this August to checkout the ticket path is one focused mode. html.pk-tkframe is set while
     Home's step one fills the screen and on every step page; Design Studio hides the header, app buttons and tab bar on it. */
  var TKF = { home: 0, page: 0 },
    TKIO = null;
  function tkFrameSync() {
    var onPage = /^#\/tickets\/./.test(location.hash || '') && !!(root && root.isConnected && !root.classList.contains('t7-hm'));
    TKF.page = onPage ? 1 : 0;
    var was = document.documentElement.classList.contains('pk-tkframe');
    document.documentElement.classList.toggle('pk-tkframe', !!(TKF.home || TKF.page));
    /* the tab bar may hide with the frame, which changes the room; refit once it has */
    if (was !== document.documentElement.classList.contains('pk-tkframe')) setTimeout(hm8FitSoon, 80);
    if (was && !document.documentElement.classList.contains('pk-tkframe') && window.__pkHomeRefit) setTimeout(window.__pkHomeRefit, 0);
    /* Dec 24: and when the frame comes on, the panel settles flush at the top (Home's pin), so Continue is on screen */
    if (!was && document.documentElement.classList.contains('pk-tkframe'))
      setTimeout(function () {
        if (window.__pkTkPin) window.__pkTkPin();
      }, 140);
  }
  function tkFrameWatch() {
    var R = root;
    if (!R || !R.classList.contains('t7-hm') || !('IntersectionObserver' in window)) return tkFrameSync();
    var sec = R.parentElement;
    if (!sec || sec._tkio) return tkFrameSync();
    if (TKIO) TKIO.disconnect();
    TKIO = new IntersectionObserver(
      function (es) {
        /* Dec 21 (Zale 09:15, iPhone: "flickering between two pages"): hysteresis. The frame comes on at 85% visible and only goes
           off below 50%, and never flips again within 700ms. Hiding the tab bar resizes the frame, which used to push the ratio back
           under 85% and bring the bar back, over and over. */
        var now = Date.now(),
          held = 700 - (now - (TKF.at || 0));
        es.forEach(function (e) {
          var r = e.intersectionRatio;
          if (TKF.home) {
            if (r < 0.5 && now - (TKF.at || 0) > 700) {
              TKF.home = 0;
              TKF.at = now;
            }
          } else if (r >= 0.85 && now - (TKF.at || 0) > 700) {
            TKF.home = 1;
            TKF.at = now;
          }
        });
        tkFrameSync();
        /* a change ignored inside those 700ms is looked at again after them; without this a computer opening #/tickets directly could
           stay without its step names and X, because nothing moved again */
        if (held > 0 && TKIO)
          setTimeout(
            function (io) {
              if (io !== TKIO || !sec.isConnected) return;
              io.unobserve(sec);
              io.observe(sec);
            },
            held + 40,
            TKIO
          );
      },
      { threshold: [0, 0.5, 0.85, 1] }
    );
    TKIO.observe(sec);
    sec._tkio = 1;
    /* Dec 21 (Zale 01:10): on phones Come this August is the end of the page. Scrolling stops with its top flush at the top of the
       screen, so nothing that sits below it (the cookie choice, the app's spacing) can push the photo up off the screen */
    var sc = sec.closest('#pk-scroll-phone');
    if (sc && !sc._tkcap) {
      sc._tkcap = 1;
      var capT = 0;
      sc.addEventListener(
        'scroll',
        function () {
          if (window.innerWidth >= 1024 || !sec.isConnected) return;
          /* only once the scroll has come to rest: setting scrollTop during an iPhone fling makes the page jump */
          clearTimeout(capT);
          capT = setTimeout(function () {
            var cap = sc.scrollTop + sec.getBoundingClientRect().top - sc.getBoundingClientRect().top;
            if (sc.scrollTop > cap + 1) sc.scrollTop = cap;
          }, 160);
        },
        { passive: true }
      );
    }
  }
  window.addEventListener('hashchange', function (e) {
    setTimeout(tkFrameSync, 0);
    /* remember the page before the ticket path, for X Leave */
    try {
      var o = new URL(e.oldURL).hash || '#/',
        n = location.hash || '';
      if (/^#\/tickets/.test(n) && !/^#\/tickets/.test(o)) {
        sessionStorage.setItem('pk_tkfrom', o);
        window.__pkTkEntry = 1;
        setTimeout(function () {
          try {
            /* only a bare #/tickets redraws here (step one with the Finish bar); a step address is drawn by the route */
            if (root && root.isConnected && !root.classList.contains('t7-hm') && /^#\/?tickets\/?$/.test(location.hash || '')) draw();
          } catch (x) {}
        }, 60);
      }
      if (!/^#\/tickets/.test(n) && !/^#\/?$/.test(n)) window.__pkTkEntry = 0;
    } catch (x) {}
  });
  /* Dec 21 (Zale 02:09, picked "Open the Farm, Back returns"): until design_farm's map layer (window.__pkMapLayer) exists,
     "See it on the map" opens the Farm itself. Camp answers open the Camping guide; the lot answers open the whole farm map.
     The ticket step stays in history, so Back returns to the same step with the order kept. */
  function mapStopgap(names) {
    var camp = (names || []).some(function (n) {
      return /Camp/.test(n);
    });
    try {
      sessionStorage.setItem('pk_tkfrom', location.hash || '#/tickets');
    } catch (x) {}
    if (window.__pkGoFarm) window.__pkGoFarm();
    else location.hash = '#/neighborhoods';
    if (!camp) return;
    (function w(n) {
      var pb = [].slice.call(document.querySelectorAll('button[data-xp="Camping"]')).filter(function (e) {
        return e.offsetParent;
      })[0];
      if (pb) {
        try {
          pb.click();
          /* the guide adds its own history step; one Back from the guide should still land on the ticket step */
          window.__pkMapHop = Date.now();
        } catch (x) {}
      } else if (n < 50)
        setTimeout(function () {
          w(n + 1);
        }, 120);
    })(0);
  }
  window.addEventListener('popstate', function (e) {
    var t = window.__pkMapHop;
    if (!t) return;
    window.__pkMapHop = 0;
    if (Date.now() - t < 30 * 60 * 1000 && /^#\/?neighborhoods/.test(location.hash || '') && !(e.state && e.state.pkplL)) {
      try {
        history.back();
      } catch (x) {}
    }
  });
  function t8st(html) {
    /* the shared stepper, drawn as the round 40px rings (own class and labels, so no older stepper layer reaches it) */
    return String(html)
      .replace(/class="t7-st"/g, 'class="t8-st"')
      .replace(/aria-label="Fewer"/g, 'aria-label="One fewer"')
      .replace(/aria-label="More"/g, 'aria-label="One more"')
      /* the sitewide main button[aria-pressed] layer (1180) paints any pressed button gold: step pages say checked instead */
      .replace(/<button([^>]*?) aria-pressed="(true|false)"/g, function (x, a, v) {
        return '<button' + a + (/ role="/.test(a) ? '' : ' role="checkbox"') + ' aria-checked="' + v + '"';
      })
      .replace(/class="([^"]*)"/g, function (x, c) {
        /* every older t7 part inside a step page gets its t8x twin, so no older layer reaches it; 1068 styles the ones still used */
        return 'class="' + c.replace(/\bt7-/g, 't8x-') + '"';
      });
  }
  /* Studio -841 #5 (Dec 20): Questions? leaves the top bar; it is one quiet line above the bar on every step */
  function t8askLine(h) {
    var q = '<div class="t8-askl"><button type="button" class="t8-link" data-a="panel" data-id="_q">Questions? We can help</button>' +
      /* Dec 25: people now land on the step they left, so Start over is on every step, not only on Days */
      (U.step !== 'days' && rec().pass && count() ? '<button type="button" class="t8-link t8-so" data-a="restart" data-id="ask">Start over</button>' : '') +
      '</div>';
    var i = h.indexOf('<div class="t8-bar"');
    return i < 0 ? h + q : h.slice(0, i) + q + h.slice(i);
  }
  /* Dec 20 (Zale 13:43 "the desktop steps need love"): laptops get a real two-pane checkout. The step's photo and question fill the
     left half, fixed under the header; the right half holds the step bar, the choices, the order and one gold Continue. Built by
     moving the rendered parts, so every step and Home's step one share it. */
  var T8W = window.innerWidth >= 1024;
  function t8desk(R) {
    if (!R || window.innerWidth < 1024) return;
    var pg = R.querySelector('.t8-page');
    if (!pg || pg.querySelector('.t8-dk')) return;
    var he = pg.querySelector('.t8-hero'),
      strip = pg.querySelector('.t8-strip'),
      grid = pg.querySelector('.t8-grid');
    if (!he || !grid) return;
    var hdr = document.querySelector('header');
    pg.style.setProperty('--t8-hd', (hdr ? Math.round(hdr.getBoundingClientRect().height) : 0) + 'px');
    var dk = document.createElement('div'),
      L = document.createElement('div'),
      Rt = document.createElement('div');
    dk.className = 't8-dk';
    L.className = 't8-dkl';
    Rt.className = 't8-dkr';
    L.appendChild(he);
    if (strip) Rt.appendChild(strip);
    Rt.appendChild(grid);
    dk.appendChild(L);
    dk.appendChild(Rt);
    pg.appendChild(dk);
    pg.classList.add('t8-2p');
  }
  window.addEventListener('resize', function () {
    var w = window.innerWidth >= 1024;
    if (w !== T8W) {
      T8W = w;
      try {
        draw();
      } catch (x) {}
    }
  });
  function t8ic(id) {
    return PIC[id] ? '<svg class="t8-ic" viewBox="0 0 40 40" aria-hidden="true">' + PIC[id] + '</svg>' : '';
  }
  /* one choice row. k: 'chk' pick one or on/off, 'cnt' a count, 'opn' opens in place, 'so' sold out */
  function t8row(o) {
    var tx =
      t8ic(o.ic || o.id) +
      '<span class="t8-tx"><b>' +
      o.t +
      '</b>' +
      (o.l ? '<small>' + o.l + '</small>' : '') +
      '</span>';
    if (o.k === 'cnt')
      return '<div class="t8-row cnt' + (o.n ? ' has' : '') + '" data-row="' + o.id + '">' + tx + t8st(o.ctl) + '</div>';
    if (o.k === 'so')
      return '<div class="t8-row so" data-row="' + o.id + '">' + tx + '<span class="t8-so">Sold out</span></div>';
    var attrs =
      ' data-a="' + o.a + '"' + (o.did ? ' data-id="' + o.did + '"' : '') + (o.d != null ? ' data-d="' + o.d + '"' : '');
    if (o.k === 'opn')
      return (
        '<button type="button" class="t8-row opn' +
        (o.on ? ' on' : '') +
        (o.open ? ' open' : '') +
        '" data-row="' +
        o.id +
        '"' +
        attrs +
        ' aria-expanded="' +
        (o.open ? 'true' : 'false') +
        '">' +
        tx +
        '<span class="t8-chev" aria-hidden="true"></span></button>'
      );
    return (
      '<button type="button" class="t8-row chk' +
      (o.on ? ' on' : '') +
      '" data-row="' +
      o.id +
      '"' +
      attrs +
      (o.radio ? ' role="radio" aria-checked="' : ' role="checkbox" aria-checked="') +
      (o.on ? 'true' : 'false') +
      '"' +
      (o.dis ? ' disabled' : '') +
      '>' +
      tx +
      '<span class="t8-ck" aria-hidden="true"></span></button>'
    );
  }
  function t8line(t) {
    return [t.p, t.pr].filter(Boolean).join(' · ');
  }
  /* the photo: question, one line, a small More link; the 3px progress line along its bottom edge */
  /* Dec 18 (design_studio-507 #1): the title never sits on faces. These frames zoom in and slide so the people ride high and the
     lower third (under the title) is calm; size is relative to the frame's width */
  var T8BG = {
    'farmmap/h/southcamp1.webp': ['150%', '50% 100%'],
    'farmmap/h/welcomelot2.webp': ['135%', '55% 12%'],
  };
  function t8hero(img, title, line, more) {
    var i = STEPS.indexOf(U.step),
      skip = !camps(rec());
    var segs = STEPS.map(function (s, k) {
      if (s === 'stay' && skip) return '';
      return '<i class="' + (k < i ? 'dn' : k === i ? 'now' : '') + '"></i>';
    }).join('');
    return (
      '<div class="t8-hero" style="background-image:url(' +
      phonePhoto(img) +
      ');background-position:' +
      (T8BG[img] ? T8BG[img][1] + ';background-size:' + T8BG[img][0] + ' auto' : HPOS[img] || '50% 35%') +
      '">' +
      '<div class="t8-cap"><h1>' +
      title +
      '</h1>' +
      (line || more ? '<div class="ln"><p>' + (line || '') + '</p>' + (more || '') + '</div>' : '') +
      '</div><div class="t8-prog" aria-hidden="true">' +
      segs +
      '</div></div>'
    );
  }
  function t8more(id) {
    var mk = MK[id];
    /* short More links (mock), so the photo's line keeps its two lines; Copy Review to confirm */
    var T8MORE = {
      adult: 'What’s included',
      teen: 'Teens',
      kid: 'Kids at Pickathon',
      drive: 'Where to park',
      shuttle: 'Shuttle stops',
      bike: 'Biking in',
      drop: 'Drop-off',
      cur: 'Seatings',
    };
    return mk ? '<button type="button" class="t8-more" data-a="panel" data-id="' + mk[0] + '">' + (T8MORE[id] || mk[2]) + '</button>' : '';
  }
  function stepNo() {
    var list = STEPS.filter(function (s) {
      return !(s === 'stay' && !camps(rec()));
    });
    return list.indexOf(U.step) + 1 + ' of ' + list.length;
  }
  /* the step's place on the phone: the name and "N of 6", right of the round back arrow; laptops get every name */
  function t8strip() {
    var r = rec(),
      list = STEPS.filter(function (s) {
        return !(s === 'stay' && !camps(r));
      }),
      i = list.indexOf(U.step),
      far = (U.far = Math.max(U.far || 0, STEPS.indexOf(U.step))),
      nm = function (s) {
        return s === 'plan' ? (U.door === 'trip' ? 'Plan' : 'Review') : NAMES[s];
      };
    var names = list
      .map(function (s) {
        var k = STEPS.indexOf(s),
          cur = s === U.step,
          dn = !cur && k <= far;
        return (
          '<li class="' +
          (cur ? 'now' : dn ? 'dn' : '') +
          '"' +
          (cur ? ' aria-current="step"' : '') +
          '>' +
          (dn
            ? '<button type="button" data-a="goto" data-id="' + s + '" aria-label="Change ' + nm(s) + ': ' + esc(ans(s, r)) + '">' + nm(s) + '</button>'
            : '<b class="t8-nm">' + nm(s) + '</b>') /* not a span: a sitewide layer forces every nav span to 11px */ +
          '</li>'
        );
      })
      .join('');
    return (
      '<nav class="t8-strip" aria-label="Ticket steps">' +
      (HM8 ? '<button type="button" class="t8-leave ds-round" data-a="hmexit" aria-label="Leave tickets. Your order is kept."><span aria-hidden="true">✕</span></button>' : '<button type="button" class="t8-leave ds-round" data-a="exit" aria-label="Leave tickets. Your order is kept."><span aria-hidden="true">✕</span></button>') +
      /* Dec 25 (Zale 23:36, design_trip_info-68): on a phone the step's name opens the list of steps. Not on Home: only Days is there */
      (HM8 ? '<p class="t8-where">' : '<button type="button" class="t8-where t8-wbtn" data-a="steps" aria-haspopup="dialog" aria-label="' + nm(U.step) + ', step ' + (i + 1) + ' of ' + list.length + '. See or change your steps">') +
      '<b>' +
      nm(U.step) +
      '</b> · ' +
      (i + 1) +
      ' of ' +
      list.length +
      (HM8 ? '</p>' : '<i class="t8-chev" aria-hidden="true"></i></button>') +
      '<ol class="t8-names">' +
      names +
      '</ol></nav>'
    );
  }
  /* Dec 26 (Zale 01:38 "HOW DO YOU POP UP THE INFO I DONT SEE IT"): the way in sits on each place, as the buyer's own question */
  var ASK8 = { veh: ['south', 'Compare South and Willow'], tent: ['tent', 'What’s tent camping like?'], campsouth: ['south', 'What’s South like?'], campwillow: ['willow', 'What’s Willow like?'], none: ['none', 'Where would I stay?'] };
  function askRow(id, row) {
    var q = ASK8[id];
    return q ? '<div class="t8-askw' + (/^camp/.test(id) ? ' in' : '') + '">' + row + '<button type="button" class="t8-how" data-a="panel" data-id="' + q[0] + '">' + q[1] + '</button></div>' : row;
  }
  function rowsWrap(h, c) {
    var r = rec(),
      L = (U.lk = U.lk || {}),
      look = L[U.step];
    var quiet = c.filter(function (t) {
      return t.id === 'later';
    })[0];
    c = c.filter(function (t) {
      return t.id !== 'later';
    });
    var veh = VEHID.test(r.sleep || ''),
      isV = /^(willow|south)$/.test(campOf(r.sleep));
    /* the row the photo speaks for: the one picked, else the first */
    var cur =
      c.filter(function (t) {
        return t.id === look && (t.on || U.step === 'stay' || /^(cur|dish|give)$/.test(t.id));
      })[0] ||
      c.filter(function (t) {
        return t.on;
      })[0] ||
      c[0];
    var rows = c
      .map(function (t) {
        var nest = '',
          o = { id: t.id, t: t.t, l: t.count ? t.p : t8line(t) };
        if (t.so) o.k = 'so';
        else if (U.step === 'stay') {
          /* pick one: tent, vehicle (opens its camps) or nearby */
          var vOpen = isV || look === 'veh';
          o.k = 'chk';
          o.a = 'sl';
          o.did = t.id;
          o.radio = 1;
          o.on = t.id === 'veh' ? vOpen : t.id === 'tent' ? !vOpen && r.sleep === 'tent' : !vOpen && r.sleep === 'none';
          if (o.on && NEST[t.id]) nest = NEST[t.id];
        } else if (t.count) {
          o.k = 'cnt';
          o.n = t.n;
          o.ctl = st('n:' + t.id, t.n, t.lo || 0, 12, plain(t.t));
        } else if (U.step === 'go' && !veh && (t.id === 'drive' || t.id === 'shuttle')) {
          o.k = 'cnt';
          o.n = t.on;
          o.ctl = tvCtl(t);
          if (t.on && NEST[t.id]) nest = NEST[t.id];
        } else if (U.step === 'go' && !veh && (t.id === 'bike' || t.id === 'drop')) {
          o.k = 'chk';
          o.a = 'tv:' + t.id;
          o.d = t.on ? -1 : 1;
          o.on = t.on;
        } else if (/^(cur|dish|give)$/.test(t.id)) {
          var opn = look === t.id;
          o.k = 'opn';
          o.a = 'xo';
          o.did = t.id;
          o.on = t.on;
          o.open = opn;
          if (opn) nest = NEST[t.id] || '';
        } else {
          o.k = 'chk';
          o.a = 'pk:' + t.id;
          o.d = t.on ? -1 : 1;
          o.on = t.on;
          if (t.on && NEST[t.id]) nest = NEST[t.id];
        }
        return (U.step === 'stay' && !(t.id === 'veh' && o.on) ? askRow(t.id, t8row(o)) : t8row(o)) + (nest ? '<div class="t8-sub">' + nest + '</div>' : '');
      })
      .join('');
    var m = /<div class="t7-head"><div class="t7-eb">([\s\S]*?)<\/div><h1>([\s\S]*?)<\/h1><\/div>/.exec(h);
    var line =
      STORY[cur.id] && /^(stay|go)$/.test(U.step) && (cur.on || (U.step === 'stay' && look === cur.id)) ? STORY[cur.id] : STEPLINE[U.step] || (m ? m[1] : '');
    if (U.step === 'who' && kindOf(r) === 'pat') line = m ? m[1] : line;
    if (U.step === 'go' && veh) line = 'Your car parks at your camp site and stays all weekend.';
    var hz = m ? t8hero(TIMG[cur.on || U.step === 'stay' ? cur.id : ''] || TIMG[c[0].id] || IMG.hero, m[2], esc(plain(line)), U.step === 'stay' ? '' : t8more(cur.id)) : '';
    if (m) h = h.replace(m[0], '');
    var gm = /<!--gold-->([\s\S]*?)<!--\/gold-->/.exec(h),
      gold = gm ? gm[1] : '';
    if (gm) h = h.replace(gm[0], '');
    var ql = quiet
      ? '<button type="button" class="t8-quiet" data-a="pk:later" data-d="' +
        (quiet.on ? -1 : 1) +
        '" aria-pressed="' +
        (quiet.on ? 'true' : 'false') +
        '">' +
        (quiet.on ? 'Not sure yet ✓' : 'Not sure yet? Decide later') +
        '</button>'
      : '';
    return (
      hz +
      h.replace('<div class="t7-q', '<div class="t8-body t7-q').replace(
        '<!--t7tiles-->',
        '<div class="t8-rows' + (U.step === 'go' || U.step === 'stay' ? ' t8-two' : '') + '" role="group" aria-label="Choices">' +
          rows +
          '</div>' +
          ql +
          (gold ? '<div class="t8-gold">' + gold + '</div>' : '')
      )
    );
  }
  /* the bar: total and "Fee included" on the left, Continue on the right (phones and tablets standing up) */
  function resumeN() {
    var lastS = '';
    try {
      lastS = localStorage.getItem('pk27step') || '';
    } catch (x) {}
    var list = STEPS.filter(function (x) {
      return !(x === 'stay' && !camps(rec()));
    });
    var k = list.indexOf(lastS);
    return (k > 0 ? k + 1 : 2) + ' of ' + list.length;
  }
  function bar8(nextLabel, ok, nextTo) {
    BARX = { label: nextLabel, ok: ok, to: nextTo };
    var n = count(),
      o = ord(),
      nod = !rec().pass && !n && U.step !== 'days';
    if (nod) ok = false;
    if (nextTo === 'none') return '';
    if (U.ret && STEPS.indexOf(U.step) >= STEPS.indexOf(U.ret)) U.ret = '';
    if (U.ret && !HM8) {
      nextTo = 'ret';
      nextLabel = 'Back to ' + stepNm(U.ret);
    }
    return (
      '<div class="t8-bar"><button type="button" class="t8-tot" data-a="cart" aria-label="Your order"><b class="num">' +
      (n && !(U.step === 'days' && U.dt && !rec().pass) ? o.totalS : U.step === 'days' ? 'Pick your days' : '—') +
      '</b><small>' +
      (nextTo === 'resume'
        ? 'Saved · step ' + esc(resumeN()) /* Dec 24: short, so Finish your order stays on one line; the pass is named above */
        : n
          ? U.door === 'trip'
            ? 'Estimate · fee included'
            : (U.gn || partyN(rec()) < 2 ? '' : 'For ' + partyN(rec()) + ' · ') + (U.gn || partyN(rec()) < 2 ? 'Fee' : 'fee') + ' included' /* Dec 26 (design_studio-1307): the total says how many people it covers */
          : U.step === 'days'
            ? 'Fee included' /* Dec 20 (design_studio-862 #3): two lines, never three */
            : '') +
      '</small></button><button type="button" class="t8-go' +
      (ok ? '' : ' wait') +
      '" data-a="' +
      (nextTo === 'checkout' ? 'checkout' : nextTo === 'resume' ? 'resume' : nextTo === 'ret' ? 'ret' : 'next') +
      '"' +
      waitAttr(ok, nod) +
      '>' +
      nextLabel +
      '</button>' +
      (U.undo ? '<div class="t8-undo">Removed. <button type="button" data-a="undo">Undo</button></div>' : '') +
      '</div>'
    );
  }
  /* laptops: the order card on the right holds the lines, the total and the ONE gold button */
  function side8() {
    var o = ord(),
      n = count(),
      bx = BARX || {},
      plan = U.step === 'plan',
      w = K().when ? K().when() : 'sale',
      buy = U.door !== 'trip';
    var btn = plan
      ? buy || w !== 'sale'
        ? '<button type="button" class="t8-go full" data-a="checkout"' +
          (o.ready ? '' : ' disabled') +
          '>' +
          (w === 'sale' ? (buy ? 'Continue to payment' : 'Buy these tickets') : 'Save my order') +
          '</button>'
        : ''
      : bx.to === 'none'
        ? ''
        : '<button type="button" class="t8-go full' +
          (bx.ok ? '' : ' wait') +
          '" data-a="' +
          (bx.to === 'checkout' ? 'checkout' : bx.to === 'resume' ? 'resume' : 'next') +
          '"' +
          waitAttr(bx.ok, !rec().pass && !n && U.step !== 'days') +
          '>' +
          (bx.label || 'Continue') +
          '</button>';
    return (
      '<aside class="t8-oc" aria-label="' +
      (buy ? 'Your order' : 'Your estimate') +
      '"><p class="t8-k">' +
      (buy ? 'Your order' : 'Your estimate') +
      '</p>' +
      (n
        ? '<div class="t8-lines">' + t8lines() + '</div><button type="button" class="t8-tt" data-a="cart" aria-label="Your order: see every line"><span>' + esc(ord().summary || 'Total, fee included') + '</span><b class="num">' + o.totalS + '</b></button>'
        : '<p class="t8-empty">Pick your days to see your passes and the total here.</p>') +
      btn +
      (plan ? payNote() + t8fine(o, w) : n ? '<p class="t8-sm">Nothing is charged until you pay.</p>' : '') +
      '</aside>'
    );
  }
  function t8lines(withRm) {
    var r = rec(),
      lines = lineObjs();
    if (
      camps(r) &&
      r.sleep === 'tent' &&
      !lines.some(function (l) {
        return /tent/i.test(l.n);
      })
    )
      lines.push({ n: 'Tent camping', q: 1, amt: 0 });
    if (
      r.kid &&
      !lines.some(function (l) {
        return /kid/i.test(l.n);
      })
    )
      lines.push({ n: 'Kids, 12 and under', q: r.kid, amt: 0 });
    return lines
      .map(function (l) {
        return (
          '<div class="t8-ol"><span>' +
          esc(l.amt ? l.n : l.n.replace(/, free$/i, '')) +
          (l.q > 1 ? ' × ' + l.q : '') +
          '</span><b class="num">' +
          (l.amt ? money(l.amt) : /tent|camp/i.test(l.n) ? 'Included' : 'Free') +
          '</b></div>'
        );
      })
      .join('');
  }
  function t8fine(o, w) {
    return (
      '<p class="t8-fine">' +
      (w === 'sale' ? 'Card, Apple Pay or Google Pay.' + (o.hasPlan && o.plan ? ' Or pay over time: <b>' + esc(o.plan) + '</b>.' : '') + ' ' : '') +
      (U.door === 'trip'
        ? 'Prices include the 5% fee and can change between sale rounds.'
        : 'All sales final. Send a pass to a friend any time from My Pickathon.') +
      '</p>'
    );
  }
  function tileWrap(h, c) {
    var L = (U.lk = U.lk || {}),
      look = L[U.step],
      pick = function (x) {
        return c.filter(function (t) {
          return t.id === x && !t.so;
        })[0];
      };
    var cur =
      pick(look) ||
      c.filter(function (t) {
        return t.on;
      })[0] ||
      c.filter(function (t) {
        return !t.so;
      })[0] ||
      c[0];
    var quiet = c.filter(function (t) {
      return t.id === 'later';
    })[0];
    c = c.filter(function (t) {
      return t.id !== 'later';
    });
    if (cur.id === 'later')
      cur =
        c.filter(function (t) {
          return t.on;
        })[0] || c[0];
    var curCtl = '';
    var tiles =
      '<div class="t7-tl t7-n' +
      c.length +
      '" role="group" aria-label="Choices">' +
      c
        .map(function (t) {
          var lk = t === cur,
            ctl = '';
          if (!t.so && (lk || t.on))
            ctl =
              U.step === 'go' && /^(drive|shuttle|bike|drop)$/.test(t.id) && !VEHID.test(rec().sleep || '')
                ? tvCtl(t)
                : t.id === 'veh' && VCHIPS
                ? VCHIPS
                : t.id === 'tent' && U.step === 'stay'
                  ? st('tn', Math.min(U.tents || 0, partyN(rec())), 0, partyN(rec()), 'People in tents')
                  : t.count
                    ? st('n:' + t.id, t.n, t.lo || 0, 12, plain(t.t))
                    : /^(cur|dish|give|none|veh)$/.test(t.id) ||
                        (t.on && t.id === (U.step === 'stay' ? 'tent' : 'later'))
                      ? ''
                      : st('pk:' + t.id, t.on ? 1 : 0, 0, 1, plain(t.t));
          if (lk) curCtl = ctl;
          return (
            '<div class="t7-tile2' +
            (t.on ? ' on' : '') +
            (lk ? ' lk' : '') +
            (t.so ? ' sold' : '') +
            '"><button type="button" class="t7-tk" data-a="lk" data-id="' +
            t.id +
            '"' +
            (t.so ? ' disabled' : '') +
            '>' +
            (PIC[t.id] ? '<svg class="ic" viewBox="0 0 40 40" aria-hidden="true">' + PIC[t.id] + '</svg>' : '') +
            '<span class="nm">' +
            t.t +
            '</span><span class="ft">' +
            (t.so ? 'Sold out' : t.count ? t.p : t.pr || '') +
            '</span></button>' +
            (ctl ? '<div class="ct">' + ctl + '</div>' : '') +
            '</div>'
          );
        })
        .join('') +
      '</div>';
    var mk = MK[cur.id],
      /* Dec 11 (Zale, option 1): more info lives on the photo; the photo shows the tile you're looking at, a chip on it says so, and a tap anywhere on the photo opens the pop-up */
      plink = mk
        ? '<button type="button" class="t7-plink" data-a="panel" data-id="' +
          mk[0] +
          '" aria-label="' +
          esc(plain(mk[1])) +
          '"><span class="pl">' +
          mk[1] +
          ' <span aria-hidden="true">→</span></span><span class="ps" aria-hidden="true">' +
          (mk[2] || mk[1]) +
          ' ›</span></button>'
        : '';
    /* Dec 9 (Zale): the box under the tiles only repeated the tile; it now holds only what the tile can't (vehicle chips, camp cards), else it goes */
    var panel = cur.body ? '<div class="t7-tp" aria-live="polite">' + cur.body + '</div>' : '';
    var m = /<div class="t7-head"><div class="t7-eb">([\s\S]*?)<\/div><h1>([\s\S]*?)<\/h1><\/div>/.exec(h);
    var cf = plain(cur.count ? cur.p || '' : cur.pr || ''),
      ceb =
        plain(cur.t) +
        (cf
          ? ' · ' + cf
          : ''); /* Dec 9 (Zale): the line over the question names the tile you are looking at, not a fixed slogan */
    /* Dec 15 (draft 4, Zale OK 18:43; design_studio-309): the photo line tells the tile's short story (Copy Review,
       copy_review-205); the fact stays on the tile. Until a line exists, the first sentence of the tile's own story. */
    var story = STORY[cur.id] || (plain(cur.why || '').match(/^[^.!?]+[.!?]/) || [''])[0];
    /* Dec 17 (Zale's audit): with a car, van or RV site the car parks at the camp, not the Welcome Lot */
    if (cur.id === 'drive' && VEHID.test(rec().sleep || '')) story = 'Your car parks at your camp site and stays all weekend.';
    if (story) ceb = story;
    /* Dec 11 (Zale): the photo asks the step's question until you tap a tile, then its title speaks to that choice */
    var TT = {
        adult: 'Adults, 18 and up',
        teen: 'Bringing teens',
        dteen: 'Bringing teens',
        kid: 'Bringing kids',
        tent: 'Camp in the forest',
        veh: 'Camp by your car',
        none: 'Stay nearby',
        drive: 'Drive and park',
        shuttle: 'Ride the shuttle',
        bike: 'Bike in',
        drop: 'Get dropped off',
        cur: 'Dinner, then a show',
        dish: 'Your own cup and plate',
        give: 'Help build the farm',
      },
      ttl = m ? (U.tch && U.tch[U.step] && TT[cur.id]) || m[2] : '';
    var hz = m ? hero(true, TIMG[cur.id] || IMG.hero, esc(ceb), ttl, '', plink) : '';
    if (hz && mk) hz = hz.replace('<div class="t7-hero', '<div data-a="panel" data-id="' + mk[0] + '" class="t7-hero');
    if (m) h = h.replace(m[0], '');
    var gm = /<!--gold-->([\s\S]*?)<!--\/gold-->/.exec(h),
      gold = gm ? gm[1] : '';
    if (gm) h = h.replace(gm[0], '');
    var ql = quiet
      ? '<button type="button" class="t7-quiet' +
        (c.some(function (t) {
          return t.on;
        })
          ? ' t7-qhas'
          : '') +
        '" data-a="pk:later" data-d="1">' +
        (quiet.on ? 'Not sure yet ✓' : 'Not sure yet. Decide later') +
        '</button>'
      : '';
    return h.replace(
      '<!--t7tiles-->',
      '<div class="t7-tw' +
        (panel ? '' : ' t7-one') +
        (cur.on ? '' : ' t7-np') +
        '"><div class="t7-lc">' +
        hz +
        tiles +
        (U.step === 'go' && curCtl && c.length > 1
          ? '<div class="t7-lkct"><span>' +
            esc({ drive: 'Cars', shuttle: 'Riders', bike: 'Bicycle Pass', drop: 'Drop-off' }[cur.id] || plain(cur.t)) +
            '</span>' +
            curCtl +
            '</div>'
          : '') +
        helpFor(cur.id) +
        (U.step === 'stay' && VCHIPS && cur.id === 'veh' /* Dec 11: only while you look at Vehicle camping */
          ? '<div class="t7-vbar">' + VCHIPS + '</div>'
          : '') +
        ql +
        (U.step === 'stay' && !panel ? SLINE : '') +
        (gold ? '<div class="t7-gold">' + gold + '</div>' : '') +
        '</div>' +
        panel +
        (U.step === 'stay' && panel ? SLINE : '') +
        '</div>'
    );
  }
  /* Dec 11 (Zale: lock every step into one phone window; "be really good about the helpful language below the selections").
     One helper line under the choices, for the tile you're looking at, written only from the facts this step already states.
     Phone CSS shows it in place of the facts list and the notes; wider screens keep the full panel. */
  function helpFor(id) {
    var r = rec(),
      wk = r.pass === 'p3' || r.pass === 'p4',
      day = !wk && r.pass !== 'pat' && !U.pat,
      veh = VEHID.test(r.sleep || ''),
      tent = r.sleep === 'tent',
      H = {
        /* Dec 17 21:00 (Zale): one line, words to Copy Review */
        adult:
          (r.teen && wk
            ? 'Adults get the ' + passName(r) + ', teens the Teen Pass.'
            : 'Everyone gets ' + (r.pass === 'd1' ? 'day tickets.' : 'the ' + passName(r) + '.')) +
          ' At least one adult per order.',
        teen: wk ? 'Teens are 13 to 17, at half the adult price.' : 'Day tickets are one price for everyone 13 and up.',
        kid: 'Kids 12 and under get in free.',
        tent:
          (partyN(r) > 1 ? 'The number is how many of you sleep in tents. ' : '') /* Dec 15, user_testing-9 note 5 */ +
          'Included with your pass: pitch your tent in the forest and walk to every stage. First come, first served.',
        veh:
          'Sleep next to your car, van or RV: your site is its parking. ' +
          ['Car sites fit 16′×18′.', 'Van sites fit 16′–26′.', 'RV sites fit 26′–36′.'][U.vt || 0],
        none: 'Have your own place nearby? Come in each day. Need a bed? Our hotel partners are a short drive away.',
        drive: veh
          ? 'Your car parks at your ' +
            (campOf(r.sleep) === 'willow' ? 'Willow' : 'South') +
            ' Camp site, so it needs no parking pass. Pack everything before you park: once you’re in, you stay until Monday.'
          : (tent
              ? 'Park at the Welcome Lot and drop your gear at the Camphost Station; trucks carry it into the woods. '
              : 'Park at the Welcome Lot; walk in or ride the free shuttle (until about 2 am). ') +
            (day ? (r.pass === 'd2' ? 'One pass per car, good Saturday and Sunday.' : 'One pass per car, per day.') : 'One pass per car, good all weekend.'),
        shuttle:
          'Ride MAX to Lents Town Center, then the Pickathon Shuttle to the Farmhouse. One pass per rider 13 and up' +
          (tent ? '; your camp gear rides the bus with you.' : ', unlimited rides.'),
        bike:
          'About 11 miles on the Springwater Corridor. A free Bicycle Pass holds your spot in a monitored corral at the front.' +
          (tent ? ' Group rides leave from Portland, and we haul your gear.' : ''),
        drop:
          'In and out at the Farmhouse entrance: your driver can’t park or wait on site.' +
          (tent ? ' Leave your gear at the gear shuttle there.' : ''),
        cur: 'A chef’s meal on the farm, then an artist plays. One seat each.',
        dish: 'The farm runs on reusable dishes. Pre-order yours and it’s waiting when you arrive.',
        give: 'Chip in for the tools, and for the students who help build the neighborhoods each summer.',
      },
      t = H[id];
    if (!t) return '';
    /* the link to more lives on the photo now (Dec 11, option 1) */
    return '<p class="t7-help">' + esc(t) + '</p>';
  }
  /* the photo band on a phone is sized by the screen, never by what's picked, so switching tiles never moves the page */
  /* Dec 12 (Zale): in the installed app the ticket steps tuck the header away (the app's tabs stay, so you can always leave);
     pull down on the step to bring it back; the next step tucks it again. A phone browser has no tabs, so its header stays. */
  var tuckY = null;
  function tkLeft() {
    if (!/^#\/tickets/.test(location.hash)) {
      document.documentElement.classList.remove('tk7-step-tuck');
      tkFull(false, null);
      tkFrameSync();
    }
  }
  window.addEventListener('hashchange', tkLeft);
  window.addEventListener('pk-tkleave', function () {
    TKF.home = 0;
    [0, 60, 420, 900].forEach(function (ms) {
      setTimeout(tkLeft, ms); /* a late measure of the step (stepFit) can put the look back once */
    });
  });
  /* Dec 15 (draft 4, Zale OK 18:43; design_studio-309): on phones the steps are full screen (tk7-full hides the app tabs;
     1067 drops the bar to the bottom). Dec 16 (Zale, -328): no close ×; the round arrow is the way out.
     tk7-story moves the tile story onto the photo line. The current step name stays centered in the strip. */
  var tkEntry = '';
  function tkFull(on, R) {
    var H = document.documentElement;
    try {
      if (on && !H.classList.contains('tk7-full')) {
        var ph = window.__pkPrevHash;
        if (ph != null && !/^\/?tickets/.test(ph)) tkEntry = '#' + (ph.charAt(0) === '/' ? ph : '/' + ph);
      }
      H.classList.toggle('tk7-full', !!on);
      /* Dec 16 (Zale, design_studio-328): no close × on the phone steps; the round arrow steps back and leaves from Days */
      var x = document.querySelector('.pk-tkx');
      if (x) x.remove();
      var st = !!(R && R.isConnected && !R.classList.contains('t7-hm') && !R.classList.contains('t7-layer'));
      H.classList.toggle('tk7-story', st);
      if (st) {
        var nv = R.querySelector('.t7-prog .t7-pnav'),
          ol = nv && nv.querySelector('.t7-pls');
        if (nv && ol) {
          nv.classList.remove('t7-pl3');
          if (ol.scrollWidth > ol.clientWidth + 1) nv.classList.add('t7-pl3');
        }
        var cur = R.querySelector('.t7-prog .t7-sp.now');
        if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
      }
    } catch (e) {}
  }
  function stepTuck(R) {
    var H = document.documentElement,
      /* Dec 13 (Zale): the phone browser tucks it too; Safari's bars leave too little room for a step otherwise */
      app = window.innerWidth < 768,
      want = !!(app && R && !R.classList.contains('t7-hm') && !R.classList.contains('t7-layer') && !U.hdrShow);
    tkFull(!!(app && R && R.isConnected && !R.classList.contains('t7-hm') && !R.classList.contains('t7-layer')), R);
    if (want && !H.classList.contains('tk7-step-tuck')) {
      var hd = document.querySelector('#root header');
      if (hd && hd.offsetHeight) H.style.setProperty('--pk-hdrh', hd.offsetHeight + 'px');
    }
    /* Dec 14 17:44 (Zale): the step holds still; the phone scroller doesn't bounce while a step is open (scrolls only if it can't fit) */
    var psc = document.getElementById('pk-scroll-phone');
    if (psc) psc.style.overscrollBehaviorY = want ? 'none' : '';
    if (want !== H.classList.contains('tk7-step-tuck')) {
      /* Dec 15 (site_build-130/-142): entering a step tucks the header at once, with no slide, so the page doesn't shift; only a pull
         (phone browser) animates it */
      var hdT = !stepTuck._pull && document.querySelector('#root header');
      if (hdT) hdT.style.transition = 'none';
      H.classList.toggle('tk7-step-tuck', want);
      if (hdT) {
        void hdT.offsetHeight;
        requestAnimationFrame(function () {
          hdT.style.transition = '';
        });
      }
      stepTuck._pull = 0;
      setTimeout(stepFit, 280); /* the header slides; measure again when it has */
    }
    if (R && !R.__tuckT) {
      R.__tuckT = 1;
      R.addEventListener(
        'touchstart',
        function (e) {
          tuckY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
        },
        { passive: true }
      );
      var pull = function (e, list) {
        if (tuckY == null || !list || !list[0]) return;
        /* Dec 14 17:44 (Zale): in the installed app the step holds still: no pull to bring the header back (the tabs are there) */
        if (!document.documentElement.classList.contains('pk-brw')) return;
        var dy = list[0].clientY - tuckY;
          if (dy > 40 && document.documentElement.classList.contains('tk7-step-tuck')) {
            stepTuck._pull = 1;
            U.hdrShow = true;
            tuckY = null;
            stepTuck(R);
          } else if (dy < -40 && U.hdrShow) {
            stepTuck._pull = 1;
            U.hdrShow = false;
            tuckY = null;
            stepTuck(R);
          }
      };
      /* browsers may send few touchmoves once a drag starts, so the lift counts too */
      R.addEventListener('touchmove', function (e) { pull(e, e.touches); }, { passive: true });
      R.addEventListener('touchend', function (e) { pull(e, e.changedTouches); }, { passive: true });
    }
  }
  /* Sleep's gold question sits in its row's foot. With the phone's text set very large it takes two lines, so the row makes room (site_qa-97) */
  function askFit(R) {
    [].slice
      .call(R.querySelectorAll('.t8-askw > .t8-how'))
      .map(function (q) {
        return [q, q.offsetHeight];
      })
      .forEach(function (x) {
        if (x[1] > 45) x[0].previousElementSibling.style.setProperty('padding-bottom', x[1] + 4 + 'px', 'important');
      });
  }
  function stepFit() {
    var R = document.getElementById('tk7');
    if (!R || R.classList.contains('t7-hm') || R.classList.contains('t7-layer')) {
      document.documentElement.classList.remove('tk7-step-tuck');
      tkFull(false, null);
      return;
    }
    stepTuck(R);
    if (R.querySelector('.t8-page')) {
      /* Dec 18 rebuild: the photo is a fixed 264px (300px on laptops); the page scrolls, and its foot clears the bar by 16px */
      askFit(R);
      photoFit();
      return;
    }
    /* Dec 12 (Zale): tablet and desktop follow the phone's pattern too: the step fits its screen, the photo gives way */
    var big = window.innerWidth >= 768;
    var scs = [document.getElementById('pk-scroll-phone'), document.getElementById('pk-scroll-desk')].filter(function (e) {
        return e && e.getClientRects().length && e.scrollHeight >= e.clientHeight && getComputedStyle(e).overflowY !== 'visible';
      }),
      sc = scs[0] || document.scrollingElement,
      scBot = sc === document.scrollingElement ? window.innerHeight : sc.getBoundingClientRect().bottom,
      prog = R.querySelector('.t7-prog') || R.querySelector('.t7-pnav'),
      bar = [].slice.call(R.querySelectorAll('.t7-bar')).filter(function (e) {
        return e.getClientRects().length;
      })[0],
      top = prog ? prog.getBoundingClientRect().bottom : sc.getBoundingClientRect ? sc.getBoundingClientRect().top : 0,
      bt = bar ? bar.getBoundingClientRect().top : scBot - 16,
      room = bt - top;
    /* per step, never per tile: the room each step's longest state needs below the photo */
    var need = { days: 470, who: 340, stay: 470, go: 380, extras: 400, plan: 0 }[U.step] || 470;
    var floor = U.step === 'stay' ? 84 : U.step === 'days' ? (window.innerHeight < 700 ? 84 : 100) : 104,
      hh;
    hh = Math.max(floor, Math.min(U.step === 'days' ? 300 : 220, Math.round(room - need)));
    if (big) {
      /* start tall; the measure below brings it down to what the screen allows */
      floor = 160;
      hh = Math.max(floor, Math.min(window.innerWidth >= 1200 ? 360 : 420, Math.round(room - 300)));
    }
    /* Dec 11 (Zale saw Sleep scroll on his iPhone): the guess above can miss on a real phone (fonts, safe areas). Measure what's
       really under the photo and, if it runs under the bar, shrink the photo by that much. Remember the smaller size for the
       step, so the photo never grows back and jumps when you switch tiles. Extras may still scroll (its dinners). */
    U.hhMin = U.hhMin || {};
    var key = U.step + ':' + Math.round(room);
    if (U.hhMin[key]) hh = Math.min(hh, U.hhMin[key]);
    R.style.setProperty('--t7-hh', hh + 'px');
    /* the room under the content is exactly the bar's: when the step fits, there is nothing to scroll (Zale Dec 11 22:10) */
    if (bar && sc.getBoundingClientRect) {
      var sb = sc === document.scrollingElement ? window.innerHeight : sc.getBoundingClientRect().bottom;
      R.style.setProperty('--t7-under', Math.max(0, Math.round(sb - bar.getBoundingClientRect().top) + 8) + 'px');
    } else R.style.setProperty('--t7-under', '16px'); /* desktop: the order sits beside the step, nothing to clear below */
    if (U.step === 'plan' || (!bar && !big)) return;
    var pg = R.querySelector('.t7-page'),
      lo = 0;
    if (!pg) return;
    [].slice.call(pg.querySelectorAll('.t7-tw, .t7-help, .t7-tp, .t7-vbox, .t7-camps, .t7-lkct, .t7-alt, .t7-hres, .t7-up, .t7-days, .t7-cgrid, .t7-cnt')).forEach(function (e) {
      if (!e.getClientRects().length || e.closest('.t7-bar')) return;
      lo = Math.max(lo, e.getBoundingClientRect().bottom);
    });
    var over = Math.ceil(lo - ((bar ? bar.getBoundingClientRect().top : scBot) - 6));
    if (over > 0 && hh > floor) {
      hh = Math.max(floor, hh - over);
      U.hhMin[key] = hh;
      R.style.setProperty('--t7-hh', hh + 'px');
    }
  }
  function stepHTML() {
    if (U.step === 'stay' && !camps(rec())) U.step = 'go';
    var fn = { days: days, who: who, stay: stay, go: getThere, extras: extras, plan: planStep }[U.step];
    if (U.step === 'days' || U.step === 'plan') return t8on() ? t8st(fn()) : fn();
    NEST = {};
    COL = [];
    var h, c;
    try {
      h = fn();
    } finally {
      c = COL;
      COL = null;
    }
    if (t8on()) return t8st(c.length ? rowsWrap(h, c) : h);
    return c.length ? tileWrap(h, c) : h;
  }
  function toTop() {
    try {
      window.scrollTo(0, 0);
      for (var e = root; e; e = e.parentElement) if (e.scrollTop) e.scrollTop = 0;
    } catch (x) {}
  }
  document.addEventListener(
    'click',
    function (e) {
      var a = e.target && e.target.closest && e.target.closest('.pv-link[data-ret]');
      if (!a) return;
      try {
        sessionStorage.setItem('pk_tkret', a.getAttribute('data-ret'));
        sessionStorage.setItem('pk_tkout', '1');
      } catch (x) {}
      closeSheet();
    },
    true
  );
  /* Dec 10 (Zale): "I need the navigation". The checkout bar (ticket steps and Home) sits on top of the app's bottom tabs, never over
     them: measure where the tabs really are and hand it to the CSS as --pk-navh (0 when there are no tabs, as in a phone browser).
     A drag that starts on the bar never moves the page frame (iPhone could slide the whole app up and hide the tabs behind it). */
  var navRaf = 0;
  function navPlace() {
    navRaf = 0;
    var n = document.querySelector('#root nav[aria-label="App"]'),
      h = 0;
    if (n) {
      var r = n.getBoundingClientRect(),
        vh = window.innerHeight || document.documentElement.clientHeight;
      if (r.height > 0 && getComputedStyle(n).display !== 'none' && r.top > vh / 2) h = Math.max(0, Math.round(vh - r.top));
    }
    var H = document.documentElement,
      se = document.scrollingElement;
    /* installed app: the page scrolls inside main, so a moved frame is always a slip; put it back */
    if (h && !H.classList.contains('pk-brw')) {
      if (se && se.scrollTop > 0) se.scrollTop = 0;
      /* the app's own frame (the box around header, page and tabs) never scrolls; a scrollIntoView can slide it (Dec 11) */
      for (var a = n.parentElement; a && a !== document.body && a !== H; a = a.parentElement) if (a.scrollTop > 0) a.scrollTop = 0;
    }
    /* only when it changed: this runs on every frame of a scroll (Dec 25, site_qa-79) */
    if (H.style.getPropertyValue('--pk-navh') !== h + 'px') H.style.setProperty('--pk-navh', h + 'px');
    if (H.classList.contains('pk-navb') !== h > 0) H.classList.toggle('pk-navb', h > 0);
  }
  var navT = 0;
  function navSoon() {
    if (!navRaf) navRaf = requestAnimationFrame(navPlace);
    /* the app may redraw its tabs just after a route change: look again once it settles */
    clearTimeout(navT);
    navT = setTimeout(navPlace, 400);
  }
  if (!window.__pkNavB) {
    window.__pkNavB = 1;
    window.addEventListener('resize', navSoon);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', navSoon);
    document.addEventListener('scroll', navSoon, { capture: true, passive: true });
    window.addEventListener('hashchange', navSoon);
    document.addEventListener(
      'touchmove',
      function (e) {
        if (e.target && e.target.closest && e.target.closest('#tk7 .t7-bar, #tk7 .t8-bar') && e.cancelable) e.preventDefault();
      },
      { passive: false }
    );
  }
  /* Dec 26 (design_trip_info-70): "Camp at Willow" in Plan your trip leaves the camp's name in this visit (pk_tkcamp). Sleep picks it, says so,
     and it stays theirs to change. Days without camping, or a sold-out camp, drop it with a plain line. Read once, then gone. */
  function campPre() {
    var c = '',
      r = rec(),
      say;
    try {
      c = sessionStorage.getItem('pk_tkcamp') || '';
    } catch (e) {}
    if (!VEH[c] || !r.pass || r.pass === 'none' || !/^(stay|go)$/.test(U.step)) return;
    var ok = camps(r),
      nm = c === 'willow' ? 'Willow Camp' : 'South Camp';
    if (ok && U.step === 'go') return;
    try {
      sessionStorage.removeItem('pk_tkcamp');
    } catch (e) {}
    if (!ok) say = 'Your days don’t include camping, so ' + nm + ' isn’t in your order.';
    else {
      var isV = VEHID.test(r.sleep || ''),
        vt = isV ? VEH[campOf(r.sleep)].indexOf(r.sleep) : U.vt || 0,
        vid = VEH[c][vt],
        v = vt === 2 ? 'an RV' : 'a ' + VN[vt].toLowerCase();
      if (sold(vid)) say = nm + ' is sold out for ' + v + '.';
      else {
        if (r.sleep !== vid) {
          if (!isV) U.tents = 0;
          K().set({ sleep: vid, sites: 1 });
        }
        U.lk = U.lk || {};
        U.lk.stay = 'veh';
        U.tch = U.tch || {};
        U.tch.stay = 1;
        U.vc = c;
        U.vt = vt;
        say = nm + ' is picked for ' + v + ', from Plan your trip. You can change it here.';
      }
    }
    U.say = { s: U.step, t: say, c: 1 };
    keep();
  }
  function draw() {
    navSoon();
    /* Zale Dec 14 (jerky pages): size the photo before the first paint; the photo drew at 160px and grew to 360px a frame later, pushing the day tiles down */
    try {
      stepFit();
    } catch (e) {}
    setTimeout(stepFit, 0);
    setTimeout(stepFit, 350);
    if (!root || !root.classList.contains('t7-hm')) document.documentElement.classList.remove('pk-hdr-tuck');
    homeFitSoon();
    setTimeout(homeFit, 300);
    if (!root || !K()) return;
    if (root.classList.contains('t7-hm')) {
      days();
      if (!DB || !DB.t8) {
        root.innerHTML = homeHTML();
        return;
      }
      var st0 = U.step;
      HM8 = 1;
      U.step = 'days';
      try {
        root.innerHTML = ('<div class="t8-page t8-p-days t8-hm">' + t8strip() + '<div class="t8-grid"><div class="t8-main">' + t8askLine(stepHTML()) + '</div>' + side8() + '</div></div>')
          .replace(/<p(\s|>)/g, '<div$1')
          .replace(/<\/p>/g, '</div>')
          .replace(/<h3(\s|>)/g, '<div role="heading" aria-level="3"$1')
          .replace(/<\/h3>/g, '</div>');
      } finally {
        HM8 = 0;
        U.step = st0;
      }
      t8desk(root);
      if (root.parentElement) {
        root.parentElement.classList.add('h2-s6-t8');
        /* older Home layers pad this section with !important; step one is edge to edge and exactly one screen */
        if (window.innerWidth < 1024) root.parentElement.style.setProperty('padding', '0', 'important');
        else root.parentElement.style.removeProperty('padding');
        hm8FitSoon();
        tkFrameWatch();
      }
      return;
    }
    if (U.gn && (rec().more || []).length < U.gn) {
      U.g = [];
      U.gn = 0;
      keep();
    }
    var top = root.classList.contains('t7-layer')
      ? '<div class="t7-top"><button type="button" class="t7-home" data-a="exit" aria-label="Back to Pickathon. Your order is kept."><img src="logo27-gold.png" alt="" class="t7-logo"></button><span class="t7-tt2">Get tickets · Aug 5–8, 2027</span><button type="button" class="t7-exit" data-a="exit" aria-label="Close tickets">✕</button></div>'
      : '';
    var RET = '';
    try {
      RET = sessionStorage.getItem('pk_tkret') || '';
      if (RET) sessionStorage.removeItem('pk_tkret');
    } catch (e) {}
    if (RET && SH[RET])
      setTimeout(function () {
        panel(RET);
      }, 60); /* Dec 9 (Zale): coming back from Coyote or the Farm lands on the panel they left, not just the step */
    if (t8on()) {
      campPre();
      var body8 = t8askLine(stepHTML());
      if (U.say && U.say.s !== U.step) U.say = null;
      if (U.say) body8 = body8.replace(/<div class="t8-body[^>]*>/, function (m) { return m + '<div class="t8-wbx" role="status">' + esc(U.say.t) + '</div>'; });
      /* the sitewide main p layers force body size on every paragraph, so a step page writes its lines as divs */
      root.innerHTML = (
        top +
        '<div class="t8-page t8-p-' +
        U.step +
        '">' +
        t8strip() +
        '<div class="t8-grid"><div class="t8-main">' +
        body8 +
        '</div>' +
        side8() +
        '</div></div>'
      )
        .replace(/<p(\s|>)/g, '<div$1')
        .replace(/<\/p>/g, '</div>')
        .replace(/<h3(\s|>)/g, '<div role="heading" aria-level="3"$1')
        .replace(/<\/h3>/g, '</div>');
      t8desk(root);
      tkFrameSync(); /* first: it hides the bottom tabs, and the photo is fitted to the room that leaves (Dec 26: it used to be cut, then grow back 67px) */
      photoFit();
      if (sheetEl && U.cart) cartSheet();
      return;
    }
    root.innerHTML =
      top +
      '<div class="t7-page' +
      (/^(who|stay|go|extras)$/.test(U.step) ? ' t7-tws' : '') + ' t7-p-' + U.step +
      '">' +
      rail() +
      '<div class="t7-mid">' +
      prog() +
      stepHTML() +
      '</div>' +
      side() +
      '</div>';
    if (sheetEl && U.cart) cartSheet();
  }
  function onClick(e) {
    var b = e.target.closest ? e.target.closest('[data-a]') : null;
    if (!b) return;
    var a = b.getAttribute('data-a'),
      id = b.getAttribute('data-id'),
      r = rec();
    if (b.getAttribute('aria-disabled') === 'true' && b.hasAttribute('data-why')) {
      sayWhy(b);
      return;
    }
    if (U.say && U.say.c && /^(sl|vt|sleep|pwr|pwrw|cpick|tn|n:|pk:)/.test(a)) U.say = null; /* they changed the camp: the line has done its job */
    if (a === 'maplayer') {
      try {
        (window.__pkMapLayer || mapStopgap)(String(id || '').split('|'));
      } catch (x) {}
      return;
    }
    if (a === 'wpo') {
      U.wpo = 1;
      draw();
      return;
    }
    if (a === 'day') {
      window.__pkTkEntry = 0;
      U.dt = 1; /* Dec 24: a day changed in this visit: step one goes back to plain Continue */
      window.__pkTkTapped = 1; /* Dec 14: a day tapped in this visit; Home's press quote steps aside */
      U.look = id;
      U.on = U.on || {};
      if (U.on[id]) {
        delete U.on[id];
        if (id !== 'w') delete U.on.w;
      } else U.on[id] = 1;
      if (U.on.w)
        ['dthu', 'dfri', 'dsat', 'dsun'].forEach(function (d) {
          U.on[d] = 1;
        });
      keep();
      if (plan() && plan().k) applyDays();
      /* Dec 26 (design_studio-1307): the last day taken off clears the pass too, so no old price stays in the bar or the saved order */
      else if (!Object.keys(U.on).length && r.pass) K().set({ pass: null, day: null, wed: false });
      draw();
      /* Dec 13 (Zale, phone browser): Home's ticket section is the teaser. The first day picked there takes you straight into
         the locked Days step with that day already picked, so nobody is left in a half-locked section of a scrolling page. */
      var H = document.documentElement;
      if (root && root.classList.contains('t7-hm') && H.classList.contains('pk-brw') && window.innerWidth < 768 && U.on[id])
        setTimeout(function () {
          location.hash = addr('days');
        }, 180);
      return;
    }
    if (a === 'pat') {
      U.pat = !U.pat;
      U.on = U.pat ? { w: 1, dthu: 1, dfri: 1, dsat: 1, dsun: 1 } : {};
      keep();
      if (U.pat) applyDays();
      else if (r.pass === 'pat') K().set({ pass: null, wed: false });
      draw();
      return;
    }
    if (a === 'vw') {
      U.vw = id;
      U.lk = U.lk || {};
      U.lk.stay = 'veh';
      keep();
      draw();
      return;
    }
    if (a === 'vt') {
      U.vt = +id;
      U.lk = U.lk || {};
      U.lk.stay = 'veh';
      var cc = campOf(r.sleep);
      if (cc === 'willow' || cc === 'south') set({ sleep: VEH[cc][+id] });
      else {
        keep();
        draw();
      }
      return;
    }
    if (a === 'tn') {
      var N2 = partyN(r),
        t2 = Math.max(0, Math.min(N2, Math.min(U.tents || 0, N2) + +b.getAttribute('data-d')));
      U.tents = t2;
      U.lk = U.lk || {};
      U.lk.stay = 'tent';
      if (!VEHID.test(r.sleep)) {
        set({ sleep: t2 > 0 ? 'tent' : 'none' });
        return;
      }
      keep();
      draw();
      return;
    }
    /* a tap on a tile or its controls means the person has answered: the photo title now names their choice */
    if (b.closest && (b.closest('.t7-tl') || b.closest('.t7-tp') || b.closest('.t7-lkct')) && a !== 'panel') {
      U.tch = U.tch || {};
      U.tch[U.step] = 1;
    }
    /* Dec 18 rebuild: Sleep is pick one. Tent puts everyone in tents, Nearby nobody; Vehicle opens its camps in place */
    if (a === 'sl') {
      U.lk = U.lk || {};
      U.lk.stay = id;
      U.tch = U.tch || {};
      U.tch.stay = 1;
      if (id === 'tent') {
        U.tents = partyN(r);
        set({ sleep: 'tent' });
        return;
      }
      if (id === 'none') {
        U.tents = 0;
        set({ sleep: 'none' });
        return;
      }
      keep();
      draw();
      return;
    }
    /* Extras rows open in place (one at a time); a second tap closes */
    if (a === 'xo') {
      U.lk = U.lk || {};
      U.lk.extras = U.lk.extras === id ? '' : id;
      keep();
      draw();
      return;
    }
    if (a === 'lk') {
      U.lk = U.lk || {};
      U.lk[U.step] = id;
      keep();
      draw();
      return;
    }
    var tv = /^tv:(\w+)$/.exec(a);
    if (tv) {
      var md = tv[1],
        dd = +b.getAttribute('data-d'),
        MS = (r.modes || []).slice(),
        had = MS.indexOf(md) >= 0,
        full = Math.max(1, riders13(r)),
        oo = {},
        n2;
      U.lk = U.lk || {};
      U.lk.go = md;
      if (md === 'drive') n2 = had ? r.car + dd : dd > 0 ? 1 : 0;
      else if (md === 'shuttle')
        n2 = had ? Math.min(r.ride || full, full) + dd : dd > 0 ? (MS.indexOf('drive') >= 0 ? 1 : full) : 0;
      else n2 = dd > 0 ? 1 : 0;
      if (n2 <= 0)
        MS = MS.filter(function (x) {
          return x !== md;
        });
      else {
        if (!had) MS.push(md);
        if (md === 'drive') oo.car = Math.min(12, n2);
        if (md === 'shuttle') oo.ride = n2 >= full ? 0 : n2;
      }
      oo.modes = MS;
      oo.go = MS[0] || 'later';
      U.open.go = ''; /* picking a way ends "Decide later" */
      keep();
      set(oo);
      return;
    }
    var pm = /^pk:(\w+)$/.exec(a);
    if (pm) {
      var tid = pm[1],
        upd = +b.getAttribute('data-d') > 0;
      U.lk = U.lk || {};
      U.lk[U.step] = tid;
      if (U.step === 'stay') {
        if (tid === 'tent' || tid === 'none') {
          set({ sleep: upd ? tid : 'none' });
          return;
        }
        var cp = tid === 'veh' ? U.vc || 'willow' : tid === 'campw' ? 'willow' : 'south',
          vt = U.vt || 0,
          pickV = function (c) {
            return !sold(VEH[c][vt])
              ? VEH[c][vt]
              : VEH[c].filter(function (v) {
                  return !sold(v);
                })[0];
          };
        if (!upd) {
          set({ sleep: (U.tents || 0) > 0 ? 'tent' : 'none' });
          return;
        }
        var vid = pickV(cp) || pickV(cp === 'willow' ? 'south' : 'willow');
        if (!vid) return;
        if (!VEHID.test(r.sleep)) U.tents = 0;
        U.vc = campOf(vid);
        set({ sleep: vid, sites: campOf(r.sleep) === U.vc ? r.sites : 1 });
        return;
      }
      if (U.step === 'go') {
        /* "Not sure yet? Decide later" (user_testing-103): a fresh order already says 'later', so the buyer's own tap is kept in U.open.go, which
           the tick and Continue read. It takes off any way picked before it; a second tap takes the answer back */
        U.open.go = upd ? tid : '';
        keep();
        set(upd && tid === 'later' ? { go: 'later', modes: [] } : { go: upd ? tid : 'later' });
        return;
      }
      return;
    }
    if (a === 'acc') {
      var was = U.open[U.step] === id;
      U.open[U.step] = was ? '' : id;
      keep();
      if (!was && (id === 'tent' || id === 'none')) {
        set({ sleep: id });
        return;
      }
      if (!was && /^(drive|shuttle|bike|drop|later)$/.test(id)) {
        set({ go: id });
        return;
      }
      draw();
      return;
    }
    if (a === 'start4') {
      U.on = { dthu: 1, dfri: 1, dsat: 1, dsun: 1 };
      U.pat = false;
      keep();
      if (applyDays()) go('who');
      else draw();
      return;
    }
    if (a === 'next' || a === 'goto') window.__pkTkEntry = 0;
    if (a === 'next') {
      var n = nextStep(U.step);
      if (U.step === 'days' && !applyDays()) return;
      if (n) go(n);
      return;
    }
    if (a === 'goto') {
      go(id);
      return;
    }
    if (a === 'steps') {
      panel8('_steps');
      return;
    }
    if (a === 'jump') {
      jump(id);
      return;
    }
    if (a === 'ret') {
      jumpBack();
      return;
    }
    if (a === 'exit') {
      exit();
      return;
    }
    /* Zale 01:10 + R011 (Studio, Dec 21 night): on Home the frame has X Leave too; it keeps the order and scrolls Home back up out of the frame */
    if (a === 'hmexit') {
      try {
        var fr0 = document.querySelector('.t7-hm'), sc0 = fr0 && fr0.parentElement;
        while (sc0 && sc0 !== document.body && !(sc0.scrollHeight > sc0.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(sc0).overflowY))) sc0 = sc0.parentElement;
        (sc0 && sc0 !== document.body ? sc0 : document.scrollingElement).scrollBy({ top: -Math.round(window.innerHeight * 0.9), behavior: 'smooth' });
      } catch (x) {}
      return;
    }
    if (a === 'haspass') {
      K().set(Object.assign({}, rec(), { pass: 'none', more: [], day: null, adult: 1, teen: 0, kid: 0, wed: false }));
      U.g = [];
      U.gn = 0;
      U.on = null;
      keep();
      go('go');
      return;
    }
    if (a === 'newpass') {
      K().clear();
      U.on = null;
      keep();
      draw();
      return;
    }
    if (a === 'share') {
      sharePlan();
      return;
    }
    if (a === 'reload') {
      try {
        location.reload();
      } catch (e) {}
      return;
    }
    if (a === 'resume') {
      U.seen = true;
      window.__pkTkEntry = 0;
      if (root && root.classList.contains('t7-hm')) {
        window.__pkTkIn = 2;
        location.hash = '#/tickets/days';
        return;
      }
      /* Dec 20 (Zale): Finish your order takes you back to the step you left, not straight to Review */
      var lastS = '';
      try {
        lastS = localStorage.getItem('pk27step') || '';
      } catch (x) {}
      var toS = STEPS.indexOf(lastS) > 0 ? lastS : 'who';
      go(toS);
      return;
    }
    if (a === 'keepit') {
      U.rsAsk = 0;
      draw();
      return;
    }
    if (a === 'restart' && id === 'ask' && !U.rsAsk) {
      U.rsAsk = 1;
      if (U.step !== 'days') {
        U.dt = 0;
        go('days'); /* the question sits over the days */
        return;
      }
      draw();
      return;
    }
    if (a === 'restart') {
      U.rsAsk = 0;
      K().clear();
      try {
        localStorage.removeItem('pk27step');
        localStorage.removeItem('pk27left');
      } catch (x) {}
      U.on = {};
      U.far = 0;
      U.tch = {};
      U.pat = false;
      U.g = [];
      U.seen = true;
      keep();
      draw();
      return;
    }
    if (a === 'undo') {
      try {
        var uo = JSON.parse(U.undo);
        U.undo = null;
        U.g = uo.g || [];
        U.gn = uo.gn || 0;
        U.on = null;
        keep();
        K().clear();
        K().set(uo.r);
        draw();
        if (U.cart) cartSheet();
      } catch (err) {}
      return;
    }
    if (U.undo && a !== 'cart' && a !== 'close') {
      U.undo = null;
    }
    if (a === 'go3') {
      U.on = { dfri: 1, dsat: 1, dsun: 1 };
      U.pat = false;
      keep();
      applyDays();
      draw();
      return;
    }
    if (a === 'go4') {
      U.on = { dthu: 1, dfri: 1, dsat: 1, dsun: 1 };
      U.pat = false;
      keep();
      applyDays();
      draw();
      return;
    }
    /* Zale Dec 7: splitting moves one of YOUR adults to other days (same ticket, different days), it doesn't add a person; joining moves them back */
    if (a === 'split') {
      var r1 = rec(),
        back = (U.g || []).reduce(function (t, g) {
          return t + (g.adult || 0);
        }, 0);
      if ((U.g || []).length) {
        U.g = [];
        writeGroups();
        set({ adult: Math.min(12, (r1.adult || 0) + back) });
      } else if ((r1.adult || 0) >= 2) {
        U.g = [{ on: Object.assign({}, onFromRec(r1) || {}), adult: 1, teen: 0, kid: 0 }];
        writeGroups();
        set({ adult: r1.adult - 1 });
      }
      return;
    }
    if (a === 'gadd') {
      U.g = (U.g || []).concat([{ on: {}, adult: 1, teen: 0, kid: 0 }]).slice(0, 3);
      keep();
      draw();
      return;
    }
    if (a === 'gdel') {
      var gx = U.g.splice(+b.getAttribute('data-i'), 1)[0] || {};
      writeGroups();
      if (gx.adult) set({ adult: Math.min(12, (rec().adult || 0) + gx.adult) });
      return;
    } /* their adults come back to the main group */
    if (a === 'gday') {
      var gi = U.g[+b.getAttribute('data-i')];
      if (gi) {
        gi.on = gi.on || {};
        if (gi.on[id]) {
          delete gi.on[id];
          if (id !== 'w') delete gi.on.w;
        } else gi.on[id] = 1;
        if (gi.on.w)
          ['dthu', 'dfri', 'dsat', 'dsun'].forEach(function (d) {
            gi.on[d] = 1;
          });
        writeGroups();
      }
      return;
    }
    var gm = /^gn:(\w+)$/.exec(a);
    if (gm) {
      var gg = U.g[+b.getAttribute('data-i')];
      if (gg) {
        gg[gm[1]] = Math.max(gm[1] === 'adult' ? 1 : 0, Math.min(12, (gg[gm[1]] || 0) + +b.getAttribute('data-d')));
        writeGroups();
      }
      return;
    }
    if (a === 'addgroup') {
      if (K().addPass) {
        try {
          K().addPass();
        } catch (err) {}
      }
      U.on = {};
      U.pat = false;
      go('days');
      return;
    }
    if (a === 'sleep') {
      set(VEHID.test(id) && id !== r.sleep ? { sleep: id, sites: 1 } : { sleep: id });
      return;
    }
    if (a === 'sleepnone') {
      set({ sleep: 'none' });
      go(nextStep('stay'));
      return;
    }
    if (a === 'pwr') {
      set({ pwr: !r.pwr });
      return;
    }
    if (a === 'pwrw') {
      var wv = VEH.willow[U.vt || 0];
      if (!wv || sold(wv)) return;
      if (!VEHID.test(r.sleep)) U.tents = 0;
      U.vc = 'willow';
      set({ sleep: wv, sites: 1, pwr: true });
      return;
    }
    if (a === 'big') {
      set({ big: id == null ? !r.big : id === '1' });
      return;
    }
    if (a === 'cart') {
      U.cart = true;
      cartSheet();
      return;
    }
    if (a === 'close') {
      U.cart = false;
      U.psites = 0;
      closeSheet(true);
      return;
    }
    if (a === 'checkout') {
      closeSheet();
      /* Dec 10 (Zale): from an early step, Checkout now goes to the Checkout step (what you have, anything still open, the total);
         only the Checkout step's own button starts the payment, and it always answers on screen */
      if (U.step !== 'plan') {
        U.pay = '';
        go('plan');
        return;
      }
      payNow();
      return;
    }
    if (a === 'rm') {
      removeLine(id);
      if (U.cart) cartSheet();
      return;
    }
    if (a === 'wknd') {
      SH.wknd = {
        eb: 'Your weekend',
        t: 'Made for your order',
        img: IMG.plan,
        lead: 'What to pack, how you get in, settling in and getting home. It’s saved in My Pickathon after you buy.',
        secs: weekend(rec()).map(function (b) {
          return [b.beat, b.beat, b.lines.map(esc)];
        }),
      };
      panel('wknd');
      return;
    }
    if (a === 'qo') {
      var q8 = b.parentNode,
        op8 = !q8.classList.contains('open');
      q8.classList.toggle('open', op8);
      b.setAttribute('aria-expanded', op8 ? 'true' : 'false');
      return;
    }
    if (a === 'shgo') {
      /* the sheet's one gold action: close it, then do what the matching row would do */
      var f8 = document.createElement('button');
      f8.setAttribute('data-a', b.getAttribute('data-x'));
      if (b.getAttribute('data-xid')) f8.setAttribute('data-id', b.getAttribute('data-xid'));
      if (b.getAttribute('data-xd')) f8.setAttribute('data-d', b.getAttribute('data-xd'));
      closeSheet(true);
      setTimeout(function () {
        onClick({ target: f8 });
      }, 80);
      return;
    }
    if (a === 'pvt' || a === 'ppw') {
      if (a === 'pvt') U.pvt = +id;
      else U.ppw = !campPwr();
      U.pstay = 1;
      panel(U.pkey);
      var bk8 = sheetEl && sheetEl.querySelector(a === 'pvt' ? '[data-a="pvt"][data-id="' + id + '"]' : '[data-a="ppw"]');
      if (bk8) bk8.focus({ preventScroll: true });
      return;
    }
    if (a === 'cpick') {
      /* the card's gold button: the same change the step's own rows make, then back to the step */
      var ck = id,
        cv = pvt(),
        cp8 = campPwr(),
        cid = VEH[ck] && VEH[ck][cv];
      if (cid && sold(cid)) return;
      closeSheet(true);
      setTimeout(function () {
        var r0 = rec(),
          up = { sleep: cid || ck };
        U.lk = U.lk || {};
        U.lk.stay = cid ? 'veh' : ck;
        U.tch = U.tch || {};
        U.tch.stay = 1;
        if (cid) {
          if (!VEHID.test(r0.sleep)) U.tents = 0;
          up.sites = campOf(r0.sleep) === ck ? r0.sites : 1;
          if (ck === 'willow' && cv) up.pwr = cp8;
          U.vc = ck;
          U.vt = cv;
        } else U.tents = ck === 'tent' ? partyN(r0) : 0;
        keep();
        set(up);
      }, 80);
      return;
    }
    if (a === 'panel') {
      if (!(b.closest && b.closest('.t8-sheet'))) U.pvt = U.ppw = null;
      U.psites = 0;
      U.pveh = null;
      panel(id);
      return;
    }
    if (a === 'jump') {
      var t = sheetEl && sheetEl.querySelector('#t7' + id);
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (a === 'pveh') {
      U.pveh = id;
      sheetEl.querySelectorAll('[data-a="pveh"]').forEach(function (c) {
        c.classList.toggle('on', c === b);
      });
      var add = sheetEl.querySelector('[data-a="padd"]');
      if (add) {
        add.setAttribute('data-id', id);
        add.textContent = (r.sleep === id ? 'Update' : 'Add') + ' · ' + money(unit(id) * (U.psites || 1));
      }
      return;
    }
    if (a === 'psites') {
      var cur = U.psites || 1;
      U.psites = Math.max(1, Math.min(6, cur + +b.getAttribute('data-d')));
      panel(U.pkey);
      return;
    }
    if (a === 'padd') {
      set({ sleep: id, sites: U.psites || (r.sleep === id ? r.sites : 1) });
      U.open.go = campOf(id);
      keep();
      U.psites = 0;
      closeSheet();
      draw();
      return;
    }
    if (a === 'trip') {
      e.preventDefault();
      var hr = b.getAttribute('href');
      closeSheet();
      exit();
      setTimeout(function () {
        location.hash = hr;
      }, 0);
      return;
    }
    if (a === 'pchoose' && id === 'cur') {
      closeSheet();
      U.open.extras = 'cur';
      keep();
      if (U.step !== 'extras') go('extras');
      else draw();
      return;
    }
    if (a === 'pchoose') {
      closeSheet();
      if (id === 'tent' || id === 'none') {
        U.open.go = id;
        keep();
        set({ sleep: id });
      } else if (/^(drive|shuttle|bike|drop)$/.test(id)) {
        U.open.go = id;
        keep();
        set({ go: id });
      }
      return;
    }
    var m = /^(n|x):(\w+)$/.exec(a);
    if (m) {
      var d = +b.getAttribute('data-d'),
        o = {};
      if (m[1] === 'n' && m[2] === 'dteen') {
        var M0 = (r.more || []).slice(),
          ti = -1;
        M0.forEach(function (g, i) {
          if (isTG(g)) ti = i;
        });
        var tv = Math.max(0, Math.min(12, tGroupN(r) + d));
        if (ti >= 0) {
          if (tv) M0[ti] = Object.assign({}, M0[ti], { teen: tv });
          else M0.splice(ti, 1);
        } else if (tv) M0.splice(Math.max(0, M0.length - (U.gn || 0)), 0, { pass: 'p4', adult: 0, teen: tv, kid: 0 });
        set({ more: M0 });
        if (U.cart) cartSheet();
        return;
      }
      if (m[1] === 'n') {
        var lim = { adult: [1, 12], teen: [0, 12], kid: [0, 12], sites: [1, 6], car: [1, 12] }[m[2]] || [0, 12];
        o[m[2]] = Math.max(lim[0], Math.min(lim[1], (r[m[2]] || 0) + d));
      } else {
        var x = Object.assign({}, r.x || {});
        x[m[2]] = Math.max(0, Math.min(12, (x[m[2]] || 0) + d));
        if (!x[m[2]]) delete x[m[2]];
        o.x = x;
      }
      set(o);
      if (U.cart) cartSheet();
      return;
    }
  }
  function mountHome(t2) {
    navSoon();
    document.documentElement.classList.remove('tk7-on');
    document.documentElement.classList.add('tk7h-on');
    var el = document.getElementById('tk7');
    if (!el || !el.classList.contains('t7-hm')) {
      el = document.createElement('div');
      el.id = 'tk7';
      el.className = 't7-hm';
      el.setAttribute('data-pk-own', '1');
      t2.parentNode.insertBefore(el, t2);
      el.addEventListener('click', onClick);
    }
    if (el !== root || !el.firstChild) {
      root = el;
      U.step = 'days';
      U.seen = true;
      if (!U.on) U.on = onFromRec(rec());
      keep();
      draw();
    }
  }
  function mount() {
    if (!K()) {
      document.documentElement.classList.remove('tk7-on');
      return;
    }
    var t2 = document.getElementById('tk2');
    if (t2 && t2.classList.contains('tk2-home')) {
      mountHome(t2);
      return;
    }
    document.documentElement.classList.remove('tk7h-on');
    if (!t2) {
      if (root && !document.body.contains(root)) root = null;
      document.documentElement.classList.remove('tk7-on');
      return;
    }
    document.documentElement.classList.add('tk7-on');
    var el = document.getElementById('tk7');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tk7';
      el.setAttribute('data-pk-own', '1');
      t2.parentNode.insertBefore(el, t2);
      el.addEventListener('click', onClick);
    }
    var raw = /^#\/?tickets\/([a-z-]+)/.exec(location.hash || ''),
      want = raw ? U2S[raw[1]] || 'days' : '';
    if (raw) U.door = tripAddr() ? 'trip' : '';
    /* Dec 20 (Zale): a bare #/tickets is the way in: step one, never a step in the middle */
    /* Dec 25 (Zale): reached from another page with an unfinished order: open the step it was left on, with the steps before it in history */
    if (window.__pkTkIn && U.door !== 'trip' && (!raw || want === 'days')) {
      var forceL = window.__pkTkIn === 2;
      window.__pkTkIn = 0;
      try {
        if (!raw) history.replaceState(history.state, '', addr('days'));
      } catch (e) {}
      var left0 = openLeft(forceL);
      want = left0 || 'days';
      raw = [1, S2U[want] || 'days'];
      if (left0) window.__pkTkEntry = 0;
    } else if (raw) window.__pkTkIn = 0;
    if (LEFTTO && want === 'days') want = LEFTTO; /* on its way there (openLeft) */
    if (!raw && /^#\/?tickets\/?$/.test(location.hash || '') && U.step !== 'days') {
      want = 'days';
      window.__pkTkEntry = 1;
    }
    if (raw && /[?&]focus=curation/.test(location.hash || '')) {
      U.open.extras = 'cur';
      keep();
    }
    if ((want === 'who' || want === 'plan') && !rec().pass && !count())
      want = 'days'; /* nothing picked yet: start at the days */
    if (want && !LEFTTO && location.hash !== addr(want)) {
      var fixTo = addr(want),
        seen = location.hash,
        fix = function () {
          if (location.hash === seen || location.hash === fixTo) {
            if (location.hash !== fixTo)
              try {
                history.replaceState(history.state, '', fixTo);
              } catch (e) {}
          }
        };
      fix();
      setTimeout(fix, 60);
      setTimeout(fix, 400); /* the router writes its own copy of the address just after us */
    } /* one address per page: #/tickets/meals, /order, an empty order's /travel all settle on the page shown */
    if (el !== root || (want && want !== U.step)) {
      var moved = el === root;
      /* Dec 18: the app's router can redraw the page just after an info sheet opens (an empty order on Days):
         the same sheet comes straight back, its history entry kept */
      var reSheet = el !== root && want === U.step && sheetEl && sheetEl.classList.contains('t8-sheet') ? U.pkey : null;
      if (el !== root) {
        U.dt = 0; /* a new visit to the ticket path: step one shows a saved order again */
        U.rsAsk = 0;
      }
      root = el;
      closeSheet();
      if (reSheet)
        setTimeout(function () {
          if (sheetEl || !root || !document.contains(root)) return;
          U.shKeep = 1;
          try {
            history.replaceState(Object.assign({}, history.state || {}, { tk7: U.step, tk7sh: reSheet }), '', location.href);
          } catch (e) {}
          panel8(reSheet);
          U.shKeep = 0;
        }, 0);
      if (want) U.step = want;
      else if (window.__pkTixKeep && rec().pass) {
        /* Dec 12 (Zale): the Tickets tab (with its count) brings you back to the step you were on, not to People */
        var last = '';
        try {
          last = localStorage.getItem('pk27step') || '';
        } catch (e) {}
        /* Dec 20 (Zale, supersedes Dec 12): Tickets never drops you mid-order. It opens step one with your order showing and a
           Finish your order bar that takes you back to the step you left */
        U.step = 'days';
        if (STEPS.indexOf(last) > 0) window.__pkTkEntry = 1; /* Dec 25: an unfinished order never reaches here from outside (openLeft above) */
      }
      if (U.step !== 'days') U.seen = true;
      if (!LEFTTO && raw)
        try {
          localStorage.setItem('pk27left', U.step); /* Back and the swipe move the step too */
        } catch (x) {}
      if (!U.on) U.on = onFromRec(rec());
      keep();
      draw();
      /* Dec 21 (Zale 15:15, design_studio-1026): on Home's ticket panel each late redraw (a page's code arriving) sent the page to the
         top and Home's re-aim brought it back down: the jerk. Home's panel keeps its place; Home re-aims in the same frame instead. */
      if (root.classList.contains('t7-hm') || root.closest('#pkh2')) {
        if (window.__pkTkReaim) window.__pkTkReaim();
      } else toTop();
    }
  }
  /* Dec 23 (Zale 17:07, laptops): where a step's choices scroll inside the pane, mark the scroller while more is below (t8-below: 1068
     fades its foot), so nobody misses that there is more */
  /* Dec 25 (Zale 08:47: "I can still scroll on Review, it doesn't lock"): on upright phones the photo gives up height until the whole step
     fits the screen (never under 120px). Only an order too long even for that scrolls, inside its own box. */
  /* the page's foot clears the order bar, so the bar is measured before anything is fitted above it */
  function barRoom(R) {
    var b = R.querySelector('.t8-page .t8-bar');
    R.style.setProperty('--t8-barh', (b && b.getClientRects().length ? Math.round(b.getBoundingClientRect().height) : 0) + 'px');
  }
  function photoFit() {
    if (root && root.querySelector('.t8-page')) barRoom(root);
    if (!root || root.classList.contains('t7-hm') || window.innerWidth >= 768 || window.innerHeight < window.innerWidth) return;
    var H = root.querySelector('.t8-page .t8-hero'),
      B = root.querySelector('.t8-page .t8-body');
    if (!H || !B) return;
    var pl = root.querySelector('.t8-page.t8-p-plan'),
      sc = document.getElementById('pk-scroll-phone'),
      h1 = H.querySelector('h1,h2,h3');
    var over = function () {
        return pl ? B.scrollHeight - B.clientHeight : sc && sc.contains(root) ? sc.scrollHeight - sc.clientHeight : 0;
      },
      /* the words keep clear of Back, the step name and X (they end 60px down) */
      low = function () {
        return h1 ? Math.ceil(H.getBoundingClientRect().bottom - h1.getBoundingClientRect().top + 60) : 120;
      },
      cut = function () {
        var o = over();
        if (o > 0) H.style.setProperty('height', Math.max(low(), Math.round(H.getBoundingClientRect().height - o)) + 'px', 'important');
      };
    H.style.removeProperty('height');
    H.classList.remove('t8-tight');
    cut();
    if (over() > 0) {
      H.classList.add('t8-tight'); /* short phones: a smaller headline on one line buys the last of the room */
      if (h1 && h1.scrollWidth > h1.clientWidth + 1) H.classList.remove('t8-tight'); /* very large text: one line would run off the edge, so it keeps two */
      cut();
    }
  }
  window.addEventListener('resize', function () {
    setTimeout(photoFit, 60);
  });
  function paneMore() {
    var L = document.querySelectorAll('#tk7 .t8-2p .t8-body, #tk7 .t8-p-plan .t8-body, #tk7 .t8-hm .t8-body'); /* Dec 24: Review on phones scrolls inside too */
    for (var i = 0; i < L.length; i++) L[i].classList.toggle('t8-below', L[i].scrollHeight - L[i].scrollTop - L[i].clientHeight > 6);
  }
  window.addEventListener(
    'scroll',
    function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('t8-body')) paneMore();
    },
    true
  );
  window.addEventListener('resize', paneMore);
  /* a tap can redraw the step without a page render (picking a day, a tent): check again once it has settled */
  document.addEventListener(
    'click',
    function (e) {
      if (!e.target || !e.target.closest || !e.target.closest('#tk7')) return;
      setTimeout(paneMore, 80);
      setTimeout(paneMore, 700);
    },
    true
  );
  var r0 = window.__render;
  if (typeof r0 === 'function')
    window.__render = function () {
      var out = r0.apply(this, arguments);
      try {
        mount();
      } catch (err) {
        if (window.console) console.error('tk7', err);
      }
      try {
        if (window.__pkTkReaim) window.__pkTkReaim(); /* same frame as the redraw, so the page never paints at the top */
        if (window.__pkTkPin) window.__pkTkPin(); /* Dec 23: and the locked panel keeps its place after every redraw */
        paneMore();
        setTimeout(paneMore, 400);
        setTimeout(paneMore, 1500);
      } catch (err) {}
      return out;
    };
  /* Home's day picker (and any other door into pk-tk2's step sheet) hands the steps to this flow, as a full-screen layer over the page */
  /* Dec 5 (Zale): the steps are real pages. #/tickets/<step> is the address; ?trip=1 is the Plan your trip door (estimate, then "Buy these tickets"). */
  var S2U = { days: 'days', who: 'who', stay: 'sleep', go: 'travel', extras: 'extras', plan: 'plan' },
    U2S = {
      days: 'days',
      passes: 'days',
      who: 'who',
      sleep: 'stay',
      travel: 'go',
      camping: 'stay',
      parking: 'go',
      extras: 'extras',
      meals: 'extras',
      addons: 'extras',
      plan: 'plan',
      order: 'plan',
    };

  function tripAddr() {
    return /[?&]trip=1/.test(location.hash || '');
  }
  function addr(s) {
    return '#/tickets/' + (S2U[s] || 'days') + (U.door === 'trip' ? '?trip=1' : '');
  }
  function take(step, add) {
    if (!K()) return false;
    var s = { days: 'days', who: 'who', travel: 'go', order: 'plan' }[step] || 'who';
    if (add) {
      U.on = {};
      U.pat = false;
      s = 'days';
    } else U.on = onFromRec(rec());
    U.seen = true;
    U.open = {};
    keep();
    U.step = s;
    U.door = '';
    keep();
    try {
      location.hash = addr(s);
      return true;
    } catch (e) {}
    var el = document.getElementById('tk7');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tk7';
      el.className = 't7-layer';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-label', 'Get tickets');
      document.body.appendChild(el);
      el.addEventListener('click', onClick);
    }
    root = el;
    document.documentElement.classList.add('t7-lock');
    try {
      history.pushState({ tk7: s }, '', location.href);
    } catch (e) {}
    U.step = s;
    keep();
    draw();
    el.scrollTop = 0;
    return true;
  }
  function exit() {
    closeSheet();
    if (root && !root.classList.contains('t7-layer')) {
      /* Dec 20 (Zale): Leave goes back where the visitor came from (Home if they arrived by link); the order is kept */
      var from = '';
      try {
        from = sessionStorage.getItem('pk_tkfrom') || '';
      } catch (e) {}
      try {
        location.hash = U.door === 'trip' ? '#/plan' : from && !/^#\/tickets/.test(from) ? from : '#/';
      } catch (e) {}
      return;
    }
    if (root && root.classList.contains('t7-layer')) {
      root.remove();
      root = null;
      document.documentElement.classList.remove('t7-lock');
      try {
        if (window.__pkTk2) window.__pkTk2.refresh();
      } catch (e) {}
    }
  }
  window.__pkTk7 = {
    count: function () {
      return count();
    },
    on: function () {
      return true;
    },
    mount: mount,
    go: go,
    draw: draw,
    take: take,
    exit: exit,
    state: function () {
      return U;
    },
  };
  setTimeout(function () {
    try {
      mount();
    } catch (e) {}
  }, 0);
})();
