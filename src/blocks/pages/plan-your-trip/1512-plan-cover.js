/* PLAN YOUR TRIP, THE PAGE (Zale, Dec 25 2026: "Photo answers", then "Build everything"). Owner: design_trip_info.
   Drawings: Dropbox work/design_trip_info/plan_answer_book_dec25, drafts 7 (pop-up), 8 (page), 9 (gold button).
   One full photo that changes with each topic, a glass strip of six topics, one gold button that opens that topic's Info Sheet (0019).
   A sheet has two levels at most: the list, then one place. Swipe the photo to go to the next topic; it stops at both ends.
   The gold button in a sheet never depends on a choice not made yet: nothing picked goes to the first ticket step.
   Each topic, list and place has its own address (#/plan/stay, #/plan/stay/list, #/plan/stay/willow), so Back from Tickets reopens it.
   Prices, orders and links come from 1510 (the `K` it passes in); the step by step directions are 1510's PAGES, written once there. */
window.__pkPlanCover = function (K) {
  'use strict';
  var esc = function (x) { return K.esc(String(x == null ? '' : x).replace(/(\d)-Day/g, '$1\u2011Day')); }, root = null, topic = '', sheet = '', drawn = '', busy = false;
  var ORDER = ['days', 'people', 'stay', 'travel', 'extras', 'basics'];
  function svg(p) { return '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  /* Design Studio's topic icons (icons_plan_join_dec25) */
  var IC = {
    days: '<rect x="5" y="8" width="30" height="26" rx="3"/><path d="M5 16.5h30M13 4.5v7M27 4.5v7"/><path d="M12 25.5h0M17.4 25.5h0M22.8 25.5h0M28.2 25.5h0" stroke-width="3.8"/>',
    people: '<circle cx="13" cy="11" r="4.6"/><circle cx="27.5" cy="19.5" r="3.6"/><path d="M4 34v-6.5a9 9 0 0 1 18 0V34M26.2 27.3a6.6 6.6 0 0 1 8.8 6.2V34"/>',
    stay: '<path d="M4 33 20 8l16 25zM20 8 17.5 4M20 8l2.5-4M14 33l6-10 6 10"/>',
    travel: '<rect x="5" y="9" width="30" height="21" rx="3"/><path d="M5 20h30M12 30v3M28 30v3"/><path d="M12 25h0M28 25h0" stroke-width="3.4"/>',
    extras: '<path d="M6 20h28a14 13 0 0 1-28 0zM14 35h12M14 14.5c-2-2.2 2-4 0-6.5M20 14.5c-2-2.2 2-4 0-6.5M26 14.5c-2-2.2 2-4 0-6.5"/>',
    basics: '<path d="M20 4v3.5M20 17v3.5M20 30v6M14 36h12M9 7.5h17.5L32 12.25 26.5 17H9zM31 20.5H13.5L8 25.25 13.5 30H31z"/>',
    bike: '<circle cx="10" cy="26" r="6"/><circle cx="30" cy="26" r="6"/><path d="M10 26l7-13h8l5 13M17 13h-4M20 26l5-13"/>',
    pack: '<path d="M10 35V18a10 10 0 0 1 20 0v17zM15.5 9V7a4.5 4.5 0 0 1 9 0v2M14 24h12v7H14zM16 16.5h8"/>',
    bed: '<path d="M5 32V10M5 26h30v6M35 26v-4a5 5 0 0 0-5-5H16v9M10.5 20h0" /><circle cx="10.5" cy="20.5" r="2.6"/>'
  };

  /* ---------- what the visitor already has ---------- */
  function mode() { var g = K.trip(); return g.bought ? 'has' : g.started ? 'order' : 'none'; }
  function f(id, u) { return K.fee(id, 1, u || ''); }

  /* ---------- the page: photo, title, gold line, one sentence, gold button ---------- */
  function T(t) {
    var g = K.trip(), m = mode();
    var X = {
      '': {
        ph: 'i/pk-welcomelot-13.jpg', pos: '36% 40%', alt: 'Kids in sun hats and flower garlands arriving at the front gate',
        t: 'Plan your trip',
        g: m === 'has' ? 'You’re in' : m === 'order' ? 'You’ve started an order' : f('p3') ? 'From ' + f('p3') + ' with camping' : 'Aug 5 to 8, 2027',
        x: m === 'none' ? 'Four days on a forest farm, Aug 5 to 8, 2027. Kids 12 and under come free.' : g.line + '.',
        b: m === 'has' ? 'Open My Pickathon' : m === 'order' ? 'Finish your order' : 'See passes'
      },
      days: {
        ph: 'i/plan-days.jpg', pos: '63% 40%', alt: 'A singer in the middle of a packed crowd at night at Cherry Hill',
        t: 'Which days', g: f('p4') ? '4-Day Pass, ' + f('p4') : 'Aug 5 to 8, 2027',
        x: 'Thursday to Sunday. The 3-Day Pass is ' + (f('p3') || 'Friday to Sunday') + '. Camping comes with both.', b: 'See passes'
      },
      people: {
        ph: 'i/plan-people.jpg', pos: '46% 40%', alt: 'Friends dancing with their hands in the air at the Paddock',
        t: 'Who’s coming', g: 'Kids 12 and under are free', x: 'Teens 13 to 17 pay half for the 4-Day Pass. Every order needs one adult.', b: 'See who needs a pass'
      },
      stay: {
        ph: 'i/r3-home-lushcamp.jpg', pos: '24% 50%', alt: 'A man smiling in an orange hammock beside his tent in the woods',
        t: 'Where you sleep', g: 'Tent camping is included', x: 'With a 3-Day or 4-Day Pass. Car, van and RV sites cost extra.', b: 'See places to sleep'
      },
      travel: {
        ph: 'i/r3b-hood-welcomelot-1.jpg', pos: '62% 50%', alt: 'People stepping off the yellow Welcome Lot shuttle bus',
        t: 'Getting there', g: f('wpark') ? 'Weekend parking, ' + f('wpark') : 'Park, ride or bike in',
        x: 'At the Welcome Lot, with a free shuttle to the gate. We’ll post the address before you come.', b: 'See ways to get here'
      },
      extras: {
        ph: 'i/hr27-curation-madison-mcferrin-2023.jpg', pos: '78% 50%', alt: 'Long tables of people at a Curation meal in the woods while an artist sings',
        t: 'Extras', g: f('cfri') ? 'Curation, ' + f('cfri') + ' a seat' : 'Curation meals',
        x: 'A chef’s meal, then an artist plays. Most dinners sell out before the festival.', b: 'See the extras'
      },
      basics: {
        ph: 'i/pk-market-05.jpg', pos: '62% 50%', alt: 'People talking outside the food stalls at the Market under a blue sky',
        t: 'The basics', g: 'One pass covers every stage', x: 'Almost every act plays twice, on two stages. Food is on the farm, and water is free.', b: 'See the basics'
      }
    };
    return X[t];
  }
  var NAME = { days: 'Days', people: 'People', stay: 'Sleep', travel: 'Travel', extras: 'Extras', basics: 'Basics' };
  var ALL = [''].concat(ORDER);

  function pageHTML() {
    return '<div class="pl-cov" data-n="' + ORDER.length + '"><div class="pl-cov-phs">' +
      ALL.map(function (t) { var x = T(t); return '<div class="pl-cov-ph" role="img" data-ph="' + t + '" data-s="' + x.ph + '" aria-label="' + esc(x.alt) + '" style="background-position:' + x.pos + '"></div>'; }).join('') +
      '</div><div class="pl-cov-sh" aria-hidden="true"></div><div class="pl-cov-in"><div class="pl-cov-txs">' +
      /* every topic's words share one place, so the block keeps the tallest one's height and nothing jumps */
      ALL.map(function (t) { var x = T(t); return '<div class="pl-cov-tx" data-tx="' + t + '"><div class="pl-d pl-cov-t" role="heading" aria-level="1">' + esc(x.t) + '</div><p class="pl-cov-g">' + esc(x.g) + '</p><p class="pl-cov-x">' + esc(x.x) + '</p></div>'; }).join('') +
      '</div><div class="pl-cov-gl"><div class="pl-cov-st" role="group" aria-label="Topics">' +
      ORDER.map(function (t) { return '<span role="button" tabindex="0" class="pl-cov-b" data-tp="' + t + '">' + svg(IC[t]) + '<span>' + NAME[t] + '</span></span>'; }).join('') +
      '</div><span role="button" tabindex="0" class="pl-cov-go"></span></div></div></div>';
  }
  function $(s) { return root && root.querySelector(s); }
  function each(s, fn) { if (root) [].forEach.call(root.querySelectorAll(s), fn); }
  function load(t) { var im = $('[data-ph="' + t + '"]'); if (im && !im.style.backgroundImage) im.style.backgroundImage = 'url("' + im.getAttribute('data-s') + '")'; return im; }
  /* a background, not an <img>: the sitewide crop list (focus.js) would move these photos, which are cut for the words on them */
  function near(t) { var i = ALL.indexOf(t); if (i > 0) load(ALL[i - 1]); if (i < ALL.length - 1) load(ALL[i + 1]); }
  function paint(t) {
    topic = t; load(t);
    each('.pl-cov-ph', function (e) { e.classList.toggle('on', e.getAttribute('data-ph') === t); e.setAttribute('aria-hidden', e.getAttribute('data-ph') !== t); });
    each('.pl-cov-tx', function (e) { e.classList.toggle('on', e.getAttribute('data-tx') === t); });
    each('.pl-cov-b', function (e) { e.setAttribute('aria-pressed', e.getAttribute('data-tp') === t); });
    var g = $('.pl-cov-go'); if (g) g.textContent = T(t).b;
    setTimeout(function () { if (root && topic === t) near(t); }, 500);
  }
  /* a topic is a view of this page, not a step: the address changes in place and Back leaves the page */
  function show(t) { if (t === topic) return; paint(t); K.at(t, ''); }

  /* ---------- the pop-up's lists ---------- */
  function badge(b) { return '<span class="pl-r-b">' + (IC[b] ? svg(IC[b]) : '<img src="ic/' + b + '.svg" alt="">') + '</span>'; }
  function R(o) { /* b badge, t title, s line, p price, u under the price, to where it goes, a its answer (opens in place) */
    var tag = o.to || o.a ? 'button' : 'div', body = (o.b ? badge(o.b) : '') + '<span class="pl-r-m"><b>' + esc(o.t) + '</b>' + (o.s ? '<span>' + esc(o.s) + '</span>' : '') + '</span>' +
      (o.p ? '<span class="pl-r-p' + (/^[$+]|^from/.test(o.p) ? '' : ' w') + '">' + esc(o.p) + (o.u ? '<small>' + esc(o.u) + '</small>' : '') + '</span>' : '');
    return '<' + tag + (tag === 'button' ? ' type="button"' : '') + ' class="pl-r"' + (o.to ? ' data-to="' + o.to + '"' : '') + '>' + body + (o.to ? '<i class="pl-r-go" aria-hidden="true"></i>' : '') + '</' + tag + '>';
  }
  function rows(a) { return '<div class="pl2 pl-rs">' + a.filter(Boolean).map(R).join('') + '</div>'; }
  function p(s) { return '<p>' + s.replace(/(\d)-Day/g, '$1\u2011Day') + '</p>'; }
  function camp(id) { var v = K.veh(id); return v && v.sold ? { p: 'Sold out' } : { p: v && v.label ? v.label : f(id === 'southcamp' ? 'scar' : 'wcar'), u: 'a car' }; }
  function steps(page, c) {
    var g = K.trip(); return '<ol class="pl2 pl-do">' + K.pages[page].steps(c, true, g.go).map(function (s) { return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>'; }).join('') + '</ol>';
  }
  var LIST = {
    days: function () {
      return {
        lead: 'Aug 5 to 8, 2027. Tent camping comes with a 3-Day or 4-Day Pass.',
        html: rows([
          { t: '4-Day Pass', s: 'Thursday to Sunday, with camping', p: f('p4') },
          { t: '3-Day Pass', s: 'Friday to Sunday, with camping', p: f('p3') },
          { t: '2-Day Ticket', s: 'Saturday and Sunday, no camping', p: f('d2') },
          { t: 'One day', s: 'Any day, no camping. Thursday costs least', p: f('dthu') ? 'from ' + f('dthu') : '' },
          { t: 'Come Wednesday', s: 'First pick of camp, with a 4-Day Pass', p: f('early') ? '+ ' + f('early') : '', u: 'a person' }
        ]),
        questions: [
          ['What are the hours?', p('Gates open 9 am to 11 pm, Thursday to Sunday, and 5 to 10 pm on Wednesday. Those are 2026’s hours. We’ll post 2027 set times closer to the festival.')],
          ['Is one day enough?', p('Almost every act plays twice, on two stages, so even one day is a lot of music.')],
          ['What if my plans change?', p('All sales are final. Send a pass to a friend from My Pickathon. On a payment plan, you can send it once it’s paid off.')]
        ]
      };
    },
    people: function () {
      return {
        lead: 'Everyone 13 and up needs a pass, and every order needs one adult.',
        html: rows([
          { t: 'Adults', s: '18 and up', p: 'Any pass' },
          { t: 'Teens', s: '13 to 17, all four days', p: f('teen') },
          { b: 'coyote', t: 'Kids', s: '12 and under, with an adult', p: 'Free' },
          { t: 'Patron Pass', s: 'Backstage all weekend, any age', p: f('patron'), u: 'a person' }
        ]),
        questions: [
          ['What is there for kids?', p('Coyote is their neighborhood: a festival within the festival for kids and their grownups.')],
          ['Can I send a pass to someone?', p('Yes. Send a pass to a friend from My Pickathon. On a payment plan, you can send it once it’s paid off.')],
          ['Can teens buy a day ticket?', p('Yes, at the regular price. The Teen Pass is half the 4-Day price and good all four days, so it often costs less.')]
        ]
      };
    },
    stay: function () {
      var w = camp('willowcamp'), s = camp('southcamp');
      return {
        lead: 'Tent camping is included with a 3-Day or 4-Day Pass.',
        html: rows([
          { b: 'lushcamp', t: 'Tent in the woods', s: 'Lush Camp and Wild Camp', p: 'Included', to: 'tent' },
          { b: 'willowcamp', t: 'Willow Camp', s: 'Car, van or RV, with room to spread out', p: w.p, u: w.u, to: 'willow' },
          { b: 'southcamp', t: 'South Camp', s: 'Car, van or RV, steps from the gate', p: s.p, u: s.u, to: 'south' },
          { b: 'bed', t: 'Hotels nearby', s: 'Sleep in a bed and come in each day', to: 'hotels' }
        ]),
        questions: [
          ['Is there a quiet place?', p('Quiet Camp is a small corner of Lush Camp for families. It’s a festival, so bring earplugs if you sleep lightly.')],
          ['How do I get a good spot?', p('Come Thursday, or add Wednesday to a 4-Day Pass' + (f('early') ? ' for ' + f('early') + ' a person' : '') + '. Camp hosts help you pick a site.')],
          ['What’s at camp?', p('Free water at the camps, and hot showers at the Refuge for a fee. No fires, pets or generators.')]
        ]
      };
    },
    travel: function () {
      return {
        lead: 'We’ll post the 2027 parking address before you come.',
        html: rows([
          { b: 'welcomelot', t: 'Drive and park', s: 'Welcome Lot, free shuttle to the gate', p: f('wpark'), u: 'a car', to: 'drive' },
          { b: 'travel', t: 'MAX and the shuttle', s: 'From Lents Town Center', p: f('shuttle'), u: 'a rider', to: 'shuttle' },
          { b: 'bike', t: 'Bike in', s: 'Reserve a spot in the corral', p: 'Free', to: 'bike' },
          { b: 'farmhouse', t: 'Get dropped off', s: 'At the Farmhouse entrance', p: 'Free', to: 'drop' }
        ]),
        questions: [
          ['What happens to my gear?', p('The gear shuttle picks it up at the Welcome Lot or the Farmhouse entrance. It drops it at the nearest of four Gear Drops along the logging road.')],
          ['I’m flying in', p('The farm is about 20 minutes from PDX. Take a rideshare to the Farmhouse entrance, or ride MAX to Lents Town Center and catch the shuttle.')],
          ['I need accessible parking', p('We set up ADA parking and drop-off ahead of time. Write <a href="mailto:info@pickathon.com">info@pickathon.com</a> two weeks before you come and show your placard at the gate.')],
          ['When do I have to leave?', p('Everyone is off the farm by noon Monday.')]
        ]
      };
    },
    extras: function () {
      return {
        lead: 'Add them with your pass, or later. Curation dinners sell out first.',
        html: rows([
          { b: 'curation', t: 'Curation', s: 'A chef’s meal, then an artist plays', p: f('cfri'), u: 'a seat' },
          { t: 'Souvenir plate', s: 'Use it all weekend, then keep it', p: f('plate') },
          { t: 'Souvenir cup', s: 'Use it all weekend, then keep it', p: f('cup') },
          { t: 'Fund the Tools', s: 'Tools for the student build program', p: f('tools') },
          { t: 'Sponsor a Student', s: 'Sends a student through the build program', p: f('student') }
        ]),
        questions: [
          ['Do I need a pass for Curation?', p('Yes. A Curation seat is added to a pass or a ticket for that day.')],
          ['Can I bring my own cup?', p('Yes. Bring a past Pickathon cup or dish and use it all weekend. We don’t use single-use dishes.')]
        ]
      };
    },
    basics: function () {
      return {
        lead: 'If it’s your first time, start here.',
        html: rows([
          { b: 'woods', t: 'What’s a day like?', s: 'Stages, food and woods, on one map', to: '@route:hoods' },
          { b: 'pack', t: 'What to pack', s: 'A bottle, layers and a low chair', to: '@step:pack' },
          { b: 'people', t: 'Can I work for my pass?', s: 'Volunteer, trade work or sell at the Market', to: '@page:volunteer' }
        ]),
        questions: [
          ['Is there food?', p('All weekend, from restaurants and kitchens. Some cook only for Pickathon. Water is free.')],
          ['Is it accessible?', p('There is ADA parking, ADA campsites and accessible restrooms. The ground is natural and uneven, with hills and long walks, and the trail to the Woods is steep. Write <a href="mailto:info@pickathon.com">info@pickathon.com</a> two weeks ahead.')],
          ['What can’t I bring?', p('No fires, pets, generators or outside alcohol. Service animals are welcome.')],
          ['Who do I ask?', p('Write to <a href="mailto:info@pickathon.com">info@pickathon.com</a>.')]
        ]
      };
    }
  };
  var PLACE = {
    stay: {
      tent: function () { return { title: 'Tent in the woods', lead: 'Lush Camp is shaded and full of ferns. Wild Camp has big trees up on the ridge.', facts: [['Price', 'Included'], ['With', '3 or 4 days'], ['Your car', 'In the lot']], photo: 'i/pk-lushcamp-05.jpg', photoAlt: 'Tents among ferns and tall trees in Lush Camp', map: 'i/tk7/map_tent.webp', mapAlt: 'Map of Lush Camp and Wild Camp', html: steps('sleep', 'woods'), more: ['lushcamp', 'Lush Camp'] }; },
      willow: function () { var c = camp('willowcamp'); return { title: 'Willow Camp', lead: 'An open field under a big willow. Sleep beside your car, van or RV.', facts: [[c.u ? 'A car' : 'Price', c.p], ['To the gate', 'Half a mile'], ['Car site', '16′ × 18′']], photo: 'i/r3b-hood-willowcamp-1.jpg', photoAlt: 'Friends in camp chairs under a canopy between their vans at Willow Camp', map: 'i/tk7/map_willow.webp', mapAlt: 'Map: Willow Camp is half a mile east of the front gate',
        questions: [['Can I leave and come back?', p('On foot or by the free shuttle, yes. Your vehicle stays in camp until Monday.')], ['Vans and RVs?', p('Both have sites here. You pick the size in Tickets.')], ['Is there power?', p('For vans and RVs, as an add-on. No generators.')]], more: ['willowcamp', 'Willow Camp'], camp: 'willow', name: 'Willow', sold: c.p === 'Sold out' }; },
      south: function () { var c = camp('southcamp'); return { title: 'South Camp', lead: 'Right across from the main entrance. Sleep beside your car, van or RV.', facts: [[c.u ? 'A car' : 'Price', c.p], ['To the gate', 'Steps away'], ['Car site', '16′ × 18′']], photo: 'i/r3b-hood-southcamp-1.jpg', photoAlt: 'Camping at South Camp', map: 'i/tk7/map_south.webp', mapAlt: 'Map: South Camp is across the road from the front gate',
        questions: [['Can I leave and come back?', p('On foot, yes. Your vehicle stays in camp until Monday.')], ['Vans and RVs?', p('Both have sites here, and those sites include power.')]], more: ['southcamp', 'South Camp'], camp: 'south', name: 'South', sold: c.p === 'Sold out' }; },
      hotels: function () {
        var H = [['Monarch Hotel', 'Clackamas', '800-492-8700'], ['Courtyard by Marriott', 'Portland Southeast, Clackamas', '503-652-2900'], ['Sunnyside Inn and Suites', 'Clackamas', '503-652-1500']];
        return { title: 'Hotels nearby', lead: 'Sleep in a bed and come in each day.', html: '<div class="pl2 pl-hs">' + H.map(function (h) {
          return '<div class="pl-h"><b>' + h[0] + '</b><span>' + h[1] + '</span><div><a href="tel:+1' + h[2].replace(/-/g, '') + '">Call ' + h[2] + '</a><a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(h[0] + ' Clackamas OR') + '" target="_blank" rel="noopener">Directions</a></div></div>'; }).join('') + '</div>',
          questions: [['How do I get in each day?', p('Park at the Welcome Lot and ride the free shuttle, or take MAX and the Pickathon Shuttle. The lot shuttle runs until about 2 am.')]] };
      }
    },
    travel: {
      drive: function () { return { title: 'Drive and park', lead: 'The Welcome Lot has weekend and day parking. We’ll post the address before you come.', facts: [['Weekend', f('wpark')], ['One day', f('pthu') ? 'from ' + f('pthu') : ''], ['To the gate', 'A mile']], photo: 'i/pk-welcomelot-10.jpg', photoAlt: 'People boarding the yellow shuttle bus at the Welcome Lot', html: steps('arrive', 'drive') }; },
      shuttle: function () { return { title: 'MAX and the shuttle', lead: 'Ride the MAX Green Line to Lents Town Center, then our shuttle to the Farmhouse entrance.', facts: [['Per rider', f('shuttle')], ['12 and under', 'Free'], ['Your gear', 'Rides with you']], html: steps('arrive', 'shuttle') }; },
      bike: function () { return { title: 'Bike in', lead: 'About 11 miles from Reed College, mostly on flat paths.', facts: [['Bicycle Pass', 'Free'], ['Parking', 'Watched corral'], ['Your gear', 'Rides a truck']], html: steps('arrive', 'bike') }; },
      drop: function () { return { title: 'Get dropped off', lead: 'At the Farmhouse entrance, 16581 SE Hagen Rd.', facts: [['Price', 'Free'], ['To the gate', 'You’re there']], map: 'i/tk7/map_farmhouse.webp', mapAlt: 'Map of the Farmhouse entrance', html: steps('arrive', 'drop') }; }
    }
  };

  /* ---------- where the gold button in a sheet goes ---------- */
  function gold(t, pl) {
    var m = mode();
    if (m === 'has') return { days: ['See your passes', 'route:mine'], people: ['Open My Pickathon', 'route:mine'], stay: ['Add car camping', K.tix('sleep')], travel: ['Add parking or shuttle', K.tix('travel')], extras: ['Add extras', K.tix('extras')], basics: ['Open My Pickathon', 'route:mine'] }[t];
    if (m === 'order') return { days: ['Change your days', K.tix('days')], people: ['Change who’s coming', K.tix('who')], stay: [pl && pl.camp && !pl.sold ? 'Camp at ' + pl.name : 'Choose where you’ll sleep', K.tix('sleep')], travel: ['Choose how you’ll get here', K.tix('travel')], extras: ['Choose your extras', K.tix('extras')], basics: ['Finish your order', K.tix('plan')] }[t];
    return [pl && pl.camp && !pl.sold ? 'Camp at ' + pl.name : 'Pick your days', K.tix('days')];
  }
  function leave(t, pl) {
    var b = gold(t, pl);
    return { button: b[0], onButton: function () { try { if (pl && pl.camp && !pl.sold) sessionStorage.setItem('pk_tkcamp', pl.camp); } catch (e) {} out(b[1]); return false; } };
  }
  /* off to another page: the sheet comes down first, and its address stays in this history entry, so Back opens it again */
  function out(to) { busy = true; try { window.pkInfoSheet.gone(); } finally { busy = false; } sheet = ''; K.go(to); }
  function closed() { if (busy) return; sheet = ''; K.at(topic, ''); }
  function put(o, t, c) { busy = true; try { o.onClose = closed; window.pkInfoSheet.open(o); } finally { busy = false; } sheet = c; K.at(t, c, true); wire(t); }
  function list(t, back) {
    var L = LIST[t]();
    put(Object.assign({ title: T(t).t, lead: L.lead.replace(/(\d)-Day/g, '$1\u2011Day'), html: L.html, questions: L.questions, here: K.held(), focus: back }, leave(t)), t, 'list');
  }
  function place(t, c) {
    var P = PLACE[t] && PLACE[t][c]; if (!P) { list(t); return; }
    var o = P(); o.facts = (o.facts || []).filter(function (x) { return x[1]; });
    if (o.more) o.after = '<div class="pl2"><button type="button" class="pl-far" data-to="@hood:' + o.more[0] + '">See ' + esc(o.more[1]) + ' on the Farm<i class="pl-r-go" aria-hidden="true"></i></button></div>';
    put(Object.assign(o, { here: K.held(), back: function () { list(t, '[data-to="' + c + '"]'); } }, leave(t, o)), t, c);
  }
  function openAt(t, c) { if (!window.pkInfoSheet) return; if (c === 'list' || !(PLACE[t] && PLACE[t][c])) list(t); else place(t, c); }
  function wire(t) {
    var el = document.querySelector('.ds-info'); if (!el) return;
    el._plT = t; if (el._pl) return; el._pl = 1;
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-to]'); if (!b) return;
      var to = b.getAttribute('data-to');
      if (to.charAt(0) === '@') out(to.slice(1)); else place(el._plT, to);
    });
  }
  function act() {
    if (topic) { list(topic); return; }
    var m = mode();
    if (m === 'has') K.go('route:mine'); else if (m === 'order') K.go(K.tix('plan')); else { paint('days'); list('days'); }
  }

  /* ---------- touch: swipe the photo, tap the strip ---------- */
  function press(el, fn) {
    el.addEventListener('click', fn);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
  }
  function hook() {
    each('.pl-cov-b', function (b) { press(b, function () { show(b.getAttribute('data-tp')); }); });
    press($('.pl-cov-go'), act);
    var C = $('.pl-cov'), x0 = 0, y0 = 0, on = 0, dx = 0, cur = null, nxt = null, to = '', W = 0;
    function clear() { [cur, nxt].forEach(function (i) { if (i) { i.classList.remove('drag', 'go'); i.style.transform = ''; } }); cur = nxt = null; }
    C.addEventListener('touchstart', function (e) {
      on = 0; if (e.touches.length !== 1 || cur) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; W = C.clientWidth;
      if (x0 < 24 || x0 > W - 24) return; /* the phone's own back swipe lives at the edge */
      on = 1; dx = 0;
    }, { passive: true });
    C.addEventListener('touchmove', function (e) {
      if (!on) return;
      dx = e.touches[0].clientX - x0; var dy = e.touches[0].clientY - y0;
      if (on === 1) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { on = 0; return; } if (Math.abs(dx) < 10) return; on = 2; }
      if (e.cancelable) e.preventDefault();
      var i = ALL.indexOf(topic) + (dx < 0 ? 1 : -1), t = ALL[i];
      if (nxt && t !== to) { nxt.classList.remove('drag'); nxt.style.transform = ''; nxt = null; }
      to = t; cur = $('.pl-cov-ph.on'); cur.classList.add('drag');
      if (t === undefined) { cur.style.transform = 'translate3d(' + dx * .22 + 'px,0,0)'; return; }
      nxt = load(t); nxt.classList.add('drag');
      cur.style.transform = 'translate3d(' + dx + 'px,0,0)'; nxt.style.transform = 'translate3d(' + (dx + (dx < 0 ? W : -W)) + 'px,0,0)';
    }, { passive: false });
    function end() {
      if (on !== 2) { on = 0; return; } on = 0;
      var ok = to !== undefined && Math.abs(dx) > Math.min(70, W * .2), t = to, d = dx;
      [cur, nxt].forEach(function (i) { if (i) i.classList.add('go'); });
      if (cur) cur.style.transform = ok ? 'translate3d(' + (d < 0 ? -W : W) + 'px,0,0)' : 'translate3d(0,0,0)';
      if (nxt) nxt.style.transform = ok ? 'translate3d(0,0,0)' : 'translate3d(' + (d < 0 ? W : -W) + 'px,0,0)';
      setTimeout(function () { if (ok) show(t); clear(); }, 230);
    }
    C.addEventListener('touchend', end); C.addEventListener('touchcancel', end);
    C.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      var t = ORDER[ORDER.indexOf(topic) + d]; if (!t) return; e.preventDefault(); show(t); var b = $('[data-tp="' + t + '"]'); if (b) b.focus();
    });
  }

  return {
    draw: function (el, t, c) {
      if (ALL.indexOf(t) < 0) { t = ''; c = ''; }
      var k = JSON.stringify(ALL.map(T)); /* prices or the order changed: draw the words again */
      if (el !== root || k !== drawn || !el.querySelector('.pl-cov')) { root = el; drawn = k; el.innerHTML = pageHTML(); hook(); paint(t); }
      else if (t !== topic) paint(t);
      if (!t || !c || c === sheet) return;
      if (K.held()) { openAt(t, c); return; }
      /* a link or a round Back came here: put the topic under the sheet first, and open once the address has settled */
      sheet = c; K.at(t, '');
      setTimeout(function () { if (root && document.contains(root) && topic === t && !document.querySelector('.ds-info.in')) openAt(t, c); }, 60);
    }
  };
};
