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
    days: '<g data-pki="days" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 8.5 6 6h12l2.5 2.5V18L18 20.5H6L3.5 18z"/><path d="M3.5 11h17M8 3.5V7M16 3.5V7"/><path d="M8 15.7h0M12 15.7h0M16 15.7h0" stroke-width="2.7"/></g>',
    people: '<g data-pki="people" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="8.5" cy="7.5" r="3.3"/><path d="M2.5 20v-2a6 6 0 0 1 12 0v2"/><circle cx="17.3" cy="11.5" r="2.5"/><path d="M17.5 16.5a4 4 0 0 1 4 3.5"/></g>',
    stay: '<g data-pki="sleep" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M2.5 20 12 5.5 21.5 20z"/><path d="M12 5.5l-1.7-2.7M12 5.5l1.7-2.7"/><path d="M8.7 20 12 14.5l3.3 5.5"/></g>',
    travel: '<g data-pki="shuttle" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M4 17.5H1.5v-11L3 5h15.5l4 6.5v6H20"/><path d="M9.5 17.5h5"/><path d="M1.5 11.5h21"/><path d="M7.5 5v6.5M13.5 5v6.5"/><circle cx="6.75" cy="17.8" r="2.4"/><circle cx="17.25" cy="17.8" r="2.4"/></g>',
    extras: '<g data-pki="food" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 12.3h17a8.5 7.7 0 0 1-17 0z"/><path d="M8.5 21h7"/><path d="M9.7 9c-1.4-1.4 1.2-2.8 0-5M14.3 9c-1.4-1.4 1.2-2.8 0-5"/></g>',
    basics: '<g data-pki="basics" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 3.5h11l3 2.5-3 2.5H5z"/><path d="M19 12.5H8L5 15l3 2.5h11z"/><path d="M12 8.5v4M12 17.5v4"/></g>',
    bike: '<g data-pki="bike" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="5.6" cy="16" r="3.8"/><circle cx="18.4" cy="16" r="3.8"/><path d="M5.6 16 9.7 9h5.8l2.9 7M9.7 9l2.6 5.5L15.5 9"/><path d="M8.2 9h3M15.5 9l-1-3h2.5"/></g>',
    pack: '<path d="M10 35V18a10 10 0 0 1 20 0v17zM15.5 9V7a4.5 4.5 0 0 1 9 0v2M14 24h12v7H14zM16 16.5h8"/>',
    bed: '<path d="M5 32V10M5 26h30v6M35 26v-4a5 5 0 0 0-5-5H16v9M10.5 20h0" /><circle cx="10.5" cy="20.5" r="2.6"/>'
  };

  /* ---------- what the visitor already has ---------- */
  function mode() { var g = K.trip(); return g.bought ? 'has' : g.started ? 'order' : 'none'; }
  function f(id, u) { return K.fee(id, 1, u || ''); }

  /* ---------- the page: photo, title, gold line, one sentence, gold button ---------- */
  /* photos: i/plan/<topic>.webp for the cover, -p.webp upright for a phone, -s.webp (360 wide) for a row; all cut from the site photo of the same place */
  function upright() { return innerWidth < 600 && innerHeight > innerWidth; }
  function T(t) {
    var g = K.trip(), m = mode();
    var X = {
      '': {
        ph: 'i/plan/your-trip.webp', pos: '36% 40%', alt: 'Kids in sun hats and flower garlands arriving at the front gate',
        t: 'Your trip',
        g: m === 'has' ? 'You’re in' : m === 'order' ? 'You’ve started an order' : f('p3') ? 'From ' + f('p3') + ' with camping' : 'Aug 5 to 8, 2027',
        x: m === 'none' ? 'Four days on a forest farm, Aug 5 to 8, 2027. Kids 12 and under come free.' : g.line + '.',
        b: 'See what to plan'
      },
      days: {
        ph: 'i/plan/days.webp', pos: '63% 40%', alt: 'A singer in the middle of a big crowd at night at Cherry Hill',
        t: 'Which days', g: f('p4') ? '4-Day Pass, ' + f('p4') : 'Aug 5 to 8, 2027',
        x: 'Thursday to Sunday. The 3-Day Pass is ' + (f('p3') || 'Friday to Sunday') + '. Camping comes with both.', b: 'See passes'
      },
      people: {
        ph: 'i/plan/people.webp', pos: '46% 40%', alt: 'Friends dancing with their hands in the air at the Paddock',
        t: 'Who’s coming', g: 'Kids 12 and under are free', x: 'Teens 13 to 17 pay half for the 4-Day Pass. Every order needs one adult.', b: 'See who needs a pass'
      },
      stay: {
        ph: 'i/plan/sleep.webp', pos: '24% 50%', alt: 'A man smiling in an orange hammock beside his tent in the woods',
        t: 'Where you sleep', g: 'Tent camping is included', x: 'With a 3-Day or 4-Day Pass. Car, van and RV sites cost extra.', b: 'See places to sleep'
      },
      travel: {
        ph: 'i/plan/travel.webp', pos: '62% 50%', alt: 'People stepping off the yellow Welcome Lot shuttle bus',
        t: 'Getting there', g: f('wpark') ? 'Weekend parking, ' + f('wpark') : 'Park, ride or bike in',
        x: 'At the Welcome Lot, with a free shuttle to the gate. We’ll post the address before you come.', b: 'See ways to get here'
      },
      extras: {
        ph: 'i/plan/extras.webp', pos: '78% 50%', alt: 'Long tables of people at a Curation meal in the woods while an artist sings',
        t: 'Extras', g: f('cfri') ? 'Curation, ' + f('cfri') + ' a seat' : 'Curation meals',
        x: 'A chef’s meal, then an artist plays. Most dinners sell out before the festival.', b: 'See the extras'
      },
      basics: {
        ph: 'i/plan/basics.webp', pos: '62% 50%', alt: 'People talking outside the food stalls at the Market under a blue sky',
        t: 'The basics', g: 'One pass covers every stage', x: 'Almost every act plays twice, on two stages. Food is on the farm, and water is free.', b: 'See the basics'
      }
    };
    var x = X[t]; if (upright()) { x.ph = x.ph.replace('.webp', '-p.webp'); x.pos = '50% 50%'; } /* a phone held upright gets the copy cut to what it shows */
    return x;
  }
  var NAME = { days: 'Days', people: 'People', stay: 'Sleep', travel: 'Travel', extras: 'Extras', basics: 'Basics' };
  var ALL = [''].concat(ORDER);

  var HEAD = { days: 'Passes', people: 'Who needs a pass', stay: '4 ways to stay', travel: '4 ways here', extras: 'Add to your pass', basics: 'Good to know' };
  /* ---------- the answers under each cover (they were a pop-up until Dec 26) ---------- */
  function badge(b) { return IC[b] ? svg(IC[b]) : '<img src="ic/' + b + '.svg" alt="">'; }
  var nd = function (x) { return String(x == null ? '' : x).replace(/(\d)-Day/g, '$1\u2011Day'); };
  function rows(a) { /* ph photo, b badge when there is no photo, t name, s line, p price, u after the price, to where it goes */
    return window.pkCoverPage.rows(a.filter(Boolean).map(function (o) { return { ph: o.ph, pos: o.pos, icon: o.b && !o.ph ? badge(o.b) : '', g: nd(o.p ? o.p + (o.u ? ' ' + o.u : '') : o.g || ''), t: nd(o.t), s: nd(o.s), to: o.to }; }));
  }
  function p(s) { return '<p>' + s.replace(/(\d)-Day/g, '$1\u2011Day') + '</p>'; }
  /* the cheapest single day, from the feed: the row never says a day is cheapest unless today's prices do */
  function cheapDay() {
    var a = [['dthu', 'Thursday'], ['dfri', 'Friday'], ['dsat', 'Saturday'], ['dsun', 'Sunday']].map(function (x) { var q = f(x[0]); return { d: x[1], p: q, n: parseFloat(String(q).replace(/[^\d.]/g, '')) }; }).filter(function (x) { return x.n > 0; });
    a.sort(function (x, y) { return x.n - y.n; });
    return !a.length ? { d: '', p: '' } : a[1] && a[1].n === a[0].n ? { d: '', p: a[0].p } : a[0];
  }
  function camp(id) { var v = K.veh(id); return v && v.sold ? { p: 'Sold out' } : { p: v && v.label ? v.label : f(id === 'southcamp' ? 'scar' : 'wcar'), u: 'a car' }; }
  function steps(page, c) {
    var g = K.trip(); return '<ol class="pl2 pl-do">' + K.pages[page].steps(c, true, g.go).map(function (s) { return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>'; }).join('') + '</ol>';
  }
  var LIST = {
    days: function () {
      var low = cheapDay();
      return {
        lead: 'Aug 5 to 8, 2027. Tent camping comes with a 3-Day or 4-Day Pass.',
        html: rows([
          { t: '4-Day Pass', s: 'Thursday to Sunday, with camping', p: f('p4') },
          { t: '3-Day Pass', s: 'Friday to Sunday, with camping', p: f('p3') },
          { t: '2-Day Ticket', s: 'Saturday and Sunday, no camping', p: f('d2') },
          { t: 'One day', s: 'Any day, no camping.' + (low.d === 'Thursday' ? ' Thursday costs least' : ''), p: low.p ? 'from ' + low.p : '' },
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
          { t: 'Kids', s: '12 and under, with an adult', p: 'Free' },
          { t: 'Patron Pass', s: 'Backstage all weekend, any age', p: f('patron'), u: 'a person' }
        ]),
        questions: [
          ['What is there for kids?', p('Coyote is their neighborhood: a festival within the festival for kids and their grownups.')],
          ['Can I send a pass to someone?', p('Yes. Send a pass to a friend from My Pickathon. On a payment plan, you can send it once it’s paid off.')],
          ['Can teens buy a day ticket?', p('Yes, at the regular price. The Teen Pass is half the 4-Day price and good all four days, so for two days or more it is usually the better price.')]
        ]
      };
    },
    stay: function () {
      var w = camp('willowcamp'), s = camp('southcamp');
      return {
        lead: 'Tent camping is included with a 3-Day or 4-Day Pass.',
        html: rows([
          { ph: 'i/plan/tent-s.webp', t: 'Tent in the woods', s: 'Lush Camp and Wild Camp', p: 'Included', to: 'tent' },
          { ph: 'i/plan/willow-s.webp', t: 'Willow Camp', s: 'Car, van or RV, with room to spread out', p: w.p, u: w.u, to: 'willow' },
          { ph: 'i/plan/south-s.webp', t: 'South Camp', s: 'Car, van or RV, steps from the gate', p: s.p, u: s.u, to: 'south' },
          { b: 'bed', t: 'Hotels nearby', s: 'Sleep in a bed and come in each day', g: 'Book your own', to: 'hotels' }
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
          { ph: 'i/plan/drive-s.webp', t: 'Drive and park', s: 'Welcome Lot, free shuttle to the gate', p: f('wpark'), u: 'a car', to: 'drive' },
          { b: 'travel', t: 'MAX and the shuttle', s: 'From Lents Town Center', p: f('shuttle'), u: 'a rider', to: 'shuttle' },
          { b: 'bike', t: 'Bike in', s: 'Reserve a spot in the corral', p: 'Free', to: 'bike' },
          { ph: 'i/plan/drop-s.webp', t: 'Get dropped off', s: 'At the Farmhouse entrance', p: 'Free', to: 'drop' }
        ]) + '<h2 class="cp-h">While you’re here</h2>' + rows([{ b: 'pack', t: 'Stay a few more days', s: 'Mt. Hood, the coast and Portland', g: 'Trip ideas', to: 'more' }]),
        questions: [
          ['What happens to my gear?', p('The gear shuttle picks it up at the Welcome Lot or the Farmhouse entrance. It drops it at the nearest of four Gear Drops along the logging road.')],
          ['I’m flying in', p('The farm is about 25 minutes from PDX. Take a rideshare to the Farmhouse entrance. Or take the MAX Red Line to Gateway, the Green Line to Lents Town Center, and our shuttle from there.')],
          ['I need accessible parking', p('We set up ADA parking and drop-off ahead of time. Write <a href="mailto:info@pickathon.com">info@pickathon.com</a> two weeks before you come and show your placard at the gate.')],
          ['When do I have to leave?', p('Everyone is off the farm by noon Monday.')]
        ]
      };
    },
    extras: function () {
      return {
        lead: 'Add them with your pass, or later. Curation dinners sell out first.',
        html: rows([
          { ph: 'i/plan/extras-s.webp', pos: '78% 50%', t: 'Curation', s: 'A chef’s meal, then an artist plays', p: f('cfri'), u: 'a seat' },
          { t: 'Souvenir plate', s: 'Use it all weekend, then keep it', p: f('plate') },
          { t: 'Souvenir cup', s: 'Use it all weekend, then keep it', p: f('cup') }
          /* one cause now (Zale, Dec 26 02:36): "Support Creative Neighborhoods" / "Our nonprofit turns festival builds into places people use all year"
             comes in here when the ticket feed carries its two amounts (copy_review-802) */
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
          { b: 'people', t: 'Can I work for my pass?', s: 'Volunteer, trade work or sell at the Market', to: '@hash:#/get-involved?want=work' }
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
        /* checked Dec 26 2026, facts and sources in Dropbox work/design_trip_info/travel_facts/ (ART-002077 was the Monarch Hotel until it became the Hilton Garden Inn); check again before each summer */
        var H = [['Hilton Garden Inn', 'Clackamas (it was the Monarch Hotel)', '503-652-1515', 'https://www.hilton.com/en/hotels/pdxcmgi-hilton-garden-inn-clackamas-portland/', 'Hilton Garden Inn'], ['Courtyard by Marriott', 'Portland Southeast, Clackamas', '503-652-2900', 'https://www.marriott.com/PDXCK', 'Courtyard by Marriott Portland Southeast'], ['Sunnyside Inn and Suites', 'Clackamas', '503-652-1500', 'https://www.sunnysideinnandsuites.com/', 'Sunnyside Inn and Suites']];
        var X = '" target="_blank" rel="noopener">';
        return { title: 'Hotels nearby', lead: 'Sleep in a bed, then drive or take a rideshare in each day.', html: '<div class="pl2 pl-hs">' + H.map(function (h) {
          return '<div class="pl-h"><b>' + h[0] + '</b><span>' + h[1] + '</span><div><a href="tel:+1' + h[2].replace(/-/g, '') + '">Call ' + h[2] + '</a><a href="' + h[3] + X + 'Website</a><a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(h[4] + ' Clackamas OR') + X + 'Directions</a></div></div>'; }).join('') + '</div>' +
          /* home first: the farm is in Happy Valley, in Mt. Hood Territory; then Portland (Zale, Dec 26) */
          guides('More in Mt. Hood Territory', 'https://www.mthoodterritory.com/', [['community/happy-valley', 'Happy Valley and Clackamas', 'The towns around the farm'], ['places-to-stay', 'Every place to stay', 'Hotels, cabins and campgrounds']]) +
          guides('In Portland, from Travel Portland', TP, [['plan/airport-hotels/', 'Airport hotels', 'About 25 minutes from the farm'], ['plan/convention-center-hotels/', 'Convention Center hotels', 'Near MAX. Change at Gateway for Lents'], ['plan/downtown-hotels/', 'Downtown hotels', 'Near MAX. Change at Gateway for Lents'], ['plan/rv-parks-portland/', 'RV parks', ''], ['plan/where-to-stay-in-portland/', 'Every place to stay', 'Hostels, guesthouses and vacation rentals']]),
          questions: [['How do I get in each day?', p('Plan on a rideshare to the Farmhouse entrance, or drive and park at the Welcome Lot. Our shuttles don’t stop at the hotels.') + p('We don’t know of a hotel that runs a ride to the farm. Ask when you book.')]] };
      }
    },
    travel: {
      drive: function () { return { title: 'Drive and park', lead: 'The Welcome Lot has weekend and day parking. We’ll post the address before you come.', facts: [['Weekend', f('wpark')], ['One day', f('pthu') ? 'from ' + f('pthu') : ''], ['To the gate', 'A mile']], photo: 'i/pk-welcomelot-10.jpg', photoAlt: 'People boarding the yellow shuttle bus at the Welcome Lot', html: steps('arrive', 'drive'), after: mode() === 'none' ? '<div class="pl2"><button type="button" class="pl-far" data-have="1">Already have a pass? Add parking<i class="pl-r-go" aria-hidden="true"></i></button></div>' : '' }; },
      shuttle: function () { return { title: 'MAX and the shuttle', lead: 'Ride the MAX Green Line to Lents Town Center, then our shuttle to the Farmhouse entrance. From downtown, change at Gateway.', facts: [['Per rider', f('shuttle')], ['12 and under', 'Free'], ['Last ride out', 'Midnight']], html: steps('arrive', 'shuttle'),
        /* TriMet's timetable of Dec 13 2026 to Jun 5 2027 (travel_facts, ART-002102); check again when the August 2027 one posts */
        questions: [['When is the last train?', p('The last train that gets you downtown leaves Lents about 12:25 am. The last one to Clackamas leaves about 12:30 am.') + p('Our last shuttle leaves the farm at midnight, and that’s cutting it close. If you need a train, take a shuttle by 11:30 pm. Staying later? Plan on a rideshare. Check <a href="https://trimet.org" target="_blank" rel="noopener">trimet.org</a> the week you come.')]] }; },
      bike: function () { return { title: 'Bike in', lead: 'About 11 miles from Reed College, mostly on flat paths.', facts: [['Bicycle Pass', 'Free'], ['Parking', 'Watched corral'], ['Your gear', 'Rides a truck']], html: steps('arrive', 'bike') }; },
      more: function () { return { title: 'Stay a few more days', lead: 'Happy Valley sits in Mt. Hood Territory. The mountain, the Gorge, the coast and Portland are all a day trip away.',
        html: guides('Around the farm, from Mt. Hood Territory', 'https://www.mthoodterritory.com/', [['itineraries', 'Maps and day trips', 'Farm loops, trails and the mountain']]) +
          guides('Across the state, from Travel Oregon', 'https://traveloregon.com/', [['places-to-go/regions/mt-hood-columbia-river-gorge/', 'Mt. Hood and the Columbia River Gorge', ''], ['places-to-go/regions/oregon-coast/', 'The Oregon Coast', ''], ['places-to-go/regions/willamette-valley/', 'The Willamette Valley', ''], ['things-to-do/trip-ideas/scenic-drives/', 'Scenic drives', ''], ['things-to-do/trip-ideas/', 'Every trip idea', '']]) +
          guides('In the city, from Travel Portland', TP, [['attractions/', 'Things to do in Portland', '']]) }; },
      drop: function () { return { title: 'Get dropped off', lead: 'At the Farmhouse entrance, 16581 SE Hagen Rd.', facts: [['Price', 'Free'], ['To the gate', 'You’re there']], map: 'i/plan/map-drop.webp', mapAlt: 'Map of the Farmhouse entrance', html: steps('arrive', 'drop') }; }
    }
  };

  /* a named visitor guide and the pages of it worth opening: links only, their lists are never copied here. Addresses checked Dec 26 2026 (work/design_trip_info/travel_facts/) */
  var TP = 'https://www.travelportland.com/';
  function guides(head, base, list) {
    return '<div class="pl2 pl-gs"><h3>' + head + '</h3>' + list.map(function (x) {
      return '<a class="pl-far" href="' + base + x[0] + '" target="_blank" rel="noopener"><span>' + x[1] + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</span><i class="pl-r-go" aria-hidden="true"></i></a>'; }).join('') + '</div>';
  }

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
  function closed() { if (busy) return; sheet = ''; K.at(topic, page && page.where() === 'list' ? 'list' : ''); }
  function put(o, t, c) { busy = true; try { o.onClose = closed; window.pkInfoSheet.open(o); } finally { busy = false; } sheet = c; K.at(t, c, true); wire(t); }
  /* one place is the only pop-up here: the shared card, its photo on top, an X (Zale, Dec 26: never a card from a card) */
  function place(t, c) {
    var P = PLACE[t] && PLACE[t][c]; if (!P || !window.pkInfoSheet) return;
    var o = P(); o.facts = (o.facts || []).filter(function (x) { return x[1]; });
    if (o.more) o.after = '<div class="pl2"><button type="button" class="pl-far" data-to="@hood:' + o.more[0] + '">See ' + esc(o.more[1]) + ' on the Farm<i class="pl-r-go" aria-hidden="true"></i></button></div>';
    put(Object.assign(o, { here: K.held(), big: true }, leave(t, o)), t, c);
  }
  function wire(t) {
    var el = document.querySelector('.ds-info'); if (!el) return;
    el._plT = t; if (el._pl) return; el._pl = 1;
    el.addEventListener('click', function (e) { if (e.target.closest('[data-have]')) { K.have(); out(K.tix('travel')); return; } var b = e.target.closest('[data-to]'); if (!b) return; var to = b.getAttribute('data-to'); if (to.charAt(0) === '@') out(to.slice(1)); else place(el._plT, to); });
  }

  /* ---------- the page: the shared Cover Page (0023) ---------- */
  var page = null;
  function answers(t) {
    if (!t) return '<h2 class="cp-h pkp-head">What to plan</h2>' + rows(ORDER.map(function (k) { var x = T(k); return { ph: x.ph.replace(/(-p)?\.webp$/, '-s.webp'), t: NAME[k], g: x.g, s: x.sub, to: '#' + k }; }));
    var L = LIST[t]();
    return '<h2 class="cp-h pkp-head">' + HEAD[t] + '</h2>' + (L.lead ? '<p class="cp-l">' + nd(L.lead) + '</p>' : '') + L.html + window.pkCoverPage.questions(L.questions);
  }
  function askOf(t) {
    if (t) return gold(t);
    var m = mode(); return m === 'has' ? ['Open My Pickathon', 'route:mine'] : m === 'order' ? ['Finish your order', K.tix('plan')] : ['Pick your days', K.tix('days')];
  }
  function build(el, t, c) {
    page = window.pkCoverPage(el, {
      topics: ALL.map(function (k) { var x = T(k), a = askOf(k); return { k: k, name: k ? NAME[k] : x.t, icon: svg(IC[k || 'pack']), ph: x.ph, pos: x.pos, alt: x.alt, gold: nd(x.g), text: nd(x.x), see: x.b, ask: [nd(a[0]), function () { leaveTo(a[1]); }], body: answers(k) }; }),
      hide: [''], first: t, at: c === 'list' ? 'list' : 'cover',
      onTopic: function (k) { topic = k; K.at(k, ''); }
    });
    topic = t;
    el.firstChild.addEventListener('click', function (e) {
      var b = e.target.closest('.cp-r[data-to]'); if (!b) return; var to = b.getAttribute('data-to');
      if (to.charAt(0) === '@') leaveTo(to.slice(1)); else if (to.charAt(0) === '#') { page.toTop(); topic = to.slice(1); page.show(topic); K.at(topic, ''); } else place(topic, to);
    });
  }
  /* off to another page: remember that the answers were open, so Back comes back to them and not to the photo */
  function leaveTo(to) { if (page && page.where() === 'list') K.at(topic, 'list'); K.go(to); }

  /* the phone was turned: the other cut of the photo */
  var was = upright(); addEventListener('resize', function () { if (upright() !== was) { was = !was; if (root && root.isConnected && window.__pkPlan2) window.__pkPlan2.refresh(); } });

  return {
    draw: function (el, t, c) {
      if (!window.pkCoverPage) return; /* the shared page (0023) is still loading; the loader draws again when it is here */
      if (ALL.indexOf(t) < 0) { t = ''; c = ''; }
      var k = JSON.stringify(ALL.map(function (x) { return [T(x), askOf(x), x && LIST[x]().html]; })); /* prices or the order changed: draw the words again */
      if (el !== root || k !== drawn || !el.querySelector('.cp')) { var keep = el === root && page && topic === t && page.where() === 'list'; root = el; drawn = k; build(el, t, keep ? 'list' : c); }
      else if (t !== topic) { topic = t; page.toTop(); page.show(t); if (c === 'list') page.toList(); }
      if (!t || !c || c === 'list' || c === sheet) return;
      if (K.held()) { place(t, c); return; }
      /* a link or a round Back came here: put the topic under the card first, and open once the address has settled */
      sheet = c; K.at(t, '');
      setTimeout(function () { if (root && document.contains(root) && topic === t && !document.querySelector('.ds-info.in')) place(t, c); }, 60);
    }
  };
};
