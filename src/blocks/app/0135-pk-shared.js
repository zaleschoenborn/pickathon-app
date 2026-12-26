/* pk-shared: small pieces several pages need before their page code has loaded (Site Build, Dec 8 2026, code split).
   Tickets (1070), Plan your trip (1510) and My Pickathon (0970) now load with their page groups (src/pages.json), on their page or in
   idle time. What Home, the router and the stars need at start moved here unchanged, each from the block named beside it. */

/* from 1070-pk-tk2.js (owner design_home): Home's summer camp card data */
window.pkXc = window.pkXc || {
  XCT: {
    Wellness: {
      lucky: [
        ['Vinyasa Before the Music', 'Morning flow in the Lucky Barn. Stretch out last night, get loose for tonight.'],
        ['Qigong in the Lucky Barn', 'Slow, steady movement and breath to start the morning in the Lucky Barn.'],
      ],
      courtyard: [
        ['Rise & Shine Yoga', 'A morning class at the Courtyard, built for sore dancing legs and stiff camping backs.'],
      ],
      refuge: [
        [
          'Yoga in the Refuge',
          'Vinyasa flow and somatic movement on rugs under the trees, gentle enough for any body.',
        ],
        [
          'Plant Meditations at the Herb Shoppe',
          'Guided plant meditations, cacao and story circles with the Herb Shoppe, tucked into the Refuge.',
        ],
        [
          'A Mindful Recovery Space',
          'Peer-led recovery meetings in the Refuge, a sober-friendly space open all weekend.',
        ],
        [
          'Massage in the Woods',
          'A cedar shower first, then a massage under the trees. Your dancing body, ready for one more night.',
        ],
        ['Sound Bath', 'Lie back and let sound wash over you, a slow reset between loud nights.'],
        [
          'Cedar Showers',
          'Rinse off the dust in a hand-built cedar shower under the trees, then head back to the music.',
        ],
        ['Tea Ceremony', 'Slow down with a cup of tea and a little ceremony, a quiet pause in a loud weekend.'],
        [
          'Tarot and Readings',
          'Sit for a reading and see what the cards, or the reader, have to say about your weekend.',
        ],
        [
          'Poetry on a Typewriter',
          'Poetry made on a typewriter, a small, slow thing to carry home from a big weekend.',
        ],
      ],
      coyote: [
        [
          'Family Yoga',
          'Kids and parents on the mat together in the woods, easy and gentle, before the Coyote Stage starts.',
        ],
      ],
      windmill: [
        ['Fun Run', 'A 3 to 5 mile run at a conversational pace, leaving from the Windmill.'],
        [
          'Hike Scouters Mountain',
          'Three and a half hilly miles into the nature park with a local guide, leaving on time.',
        ],
      ],
      trails: [
        [
          'Four Miles of Forest',
          'Trails from the creek up toward Scouters Mountain. Slip away between sets and follow the music back.',
        ],
      ],
    },
    Family: {
      coyote: [
        [
          'Summer Camp for Your Kids',
          'At Coyote, kids get a festival of their own: a stage, forts in the woods, a Sunday puppet parade.',
        ],
        [
          'Archery and Adventure Games',
          'Bows, targets and field games in the woods, with room for kids to run until they are tired.',
        ],
        ['Wilderness Survival School', 'A school in the woods where kids learn how to look after themselves outdoors.'],
        ['Make Something by Hand', 'Kids make something with their own hands at Coyote and carry it back to camp.'],
        [
          "Kids' Music All Weekend",
          'A full schedule of music just for kids at the Coyote Stage, with real bands who play for little ears.',
        ],
        [
          'Gaga Ball Pit',
          'Kids bounce a ball and each other around a little wooden pen at Coyote, and nobody wants to leave.',
        ],
        ["Kids' Talent Show", "Take the stage at the kids' talent show on Sunday, with the whole farm cheering."],
        [
          'Music Classes',
          'Morning music classes at Coyote where little ones sing, shake and play along with a grown-up.',
        ],
        [
          'Sunday Storytime',
          'Settle in on Sunday morning for stories read aloud at Coyote, the gentlest start to the day.',
        ],
        ['A Quiet Nest for Babies', 'A calm spot at Coyote for babies and their parents to rest between songs.'],
      ],
    },
    DJs: {
      woods: [
        [
          'Forest Floor Dance Party',
          'The last band ends and the Woods keeps going. Dance under the firs long after dark.',
        ],
      ],
      curation: [
        [
          'Dancing Between the Tables',
          'A DJ spins as the evening settles in at Curation, and the dancing starts between the tables.',
        ],
      ],
      courtyard: [
        [
          'Dance Around the Lilies',
          'An open-air dance floor beside the barn, circled by two giant wooden water lilies.',
        ],
      ],
      windmill: [
        [
          'Dance Under the Lights',
          'After dark the Windmill turns into a dance floor under strings of colored lights. Come as you are, frogs welcome.',
        ],
      ],
      market: [
        [
          'Records at the Crossroads',
          'Every path crosses at the Market, and friends find each other. Stay for one song, stay for ten.',
        ],
      ],
    },
    Food: {
      curation: [
        [
          'Dinner at a Hidden Table',
          'A chef and an artist make the meal together beside the creek, and a band plays between courses.',
        ],
        ['Brunch at Curation', 'In the morning the chef and artist set another table, this time for brunch.'],
        [
          'Happy Hour at Curation',
          'Plates come out of the kitchen and drinks start pouring as the evening at Curation gets going.',
        ],
      ],
      market: [
        [
          'Northwest Kitchens',
          'Kitchens from around the Northwest at the Market, plus a farmers market of fresh fruit.',
        ],
        ['Every Kind of Bowl', 'Bowls, pizza and sandwiches from kitchens across the Northwest. Eat what looks good.'],
        [
          'Ice Cream at the Market',
          'A cone from the Market on a hot afternoon, and the sweetest way to spend the break between sets.',
        ],
      ],
      windmill: [
        ['Lunch Under the Firs', 'Eat on the shady hillside, close enough to hear the Windmill Stage while you do.'],
      ],
      lucky: [['A Bite Between Shows', "Grab a bite on the main path by the Lucky Barn and you won't miss a note."]],
      paddock: [
        [
          'Food Trucks at the Paddock',
          'Food trucks parked near the Paddock, so dinner is a short walk from the big stage.',
        ],
      ],
    },
    Drinks: {
      woods: [
        [
          'The Bar in the Trees',
          'A bar glowing in the forest after dark, steps from the Woods Stage, ready for the next round.',
        ],
      ],
      windmill: [
        [
          'Coffee, Then Cocktails',
          'A coffee vendor pours your first cup on the hillside. By evening the Windmill Bar takes over.',
        ],
        [
          'Morning Coffee on the Hill',
          'The Brew Crew pours coffee on the hillside, a slow start before the first set.',
        ],
        [
          'Evenings at the Windmill Bar',
          'When the sun drops, the Windmill Bar takes over the hillside, with the stage a few steps away.',
        ],
      ],
      curation: [
        ['Poured for the Menu', "Wine, cider and cocktails picked to go with the chef's menu at every Curation meal."],
      ],
      grove: [
        [
          'A Cold One in the Shade',
          'A bar under the Douglas firs at the Grove. Order a cold one and take your time between sets.',
        ],
      ],
      courtyard: [
        ['The Galaxy Bar', 'Steps from the dance floor, so the next round never pulls you away from the music.'],
      ],
      market: [
        [
          'Coffee at the Market',
          'Start the morning with a cup from the Market coffee stand: drip, lattes, iced tea and hot cocoa.',
        ],
        [
          'Kombucha at the Market',
          'Something cold with no alcohol: Brew Dr. Kombucha is on tap right off the Market path.',
        ],
        ['The Market Bar', 'The bar at the Market, where every path crosses. Meet here, and plans get made.'],
      ],
    },
    Camping: {
      wildcamp: [
        [
          'Earn Your View',
          'Wild Camp climbs to the top of the farm: big trees, a hillside of tents, a short walk down.',
        ],
      ],
      lushcamp: [
        [
          'Wake Up Under Ferns',
          'Giant ferns and leafy shade at Lush Camp. Wake under a green canopy, not in a hot tent.',
        ],
      ],
      willowcamp: [['Sleep in Your Rig', 'Car, van and RV camping at Willow Camp. Park once, then walk to the music.']],
      southcamp: [
        [
          'Van Camp by the Gate',
          'Car, van and RV camping in the South Lot, with the shuttle and ticketing right there.',
        ],
      ],
    },
    Comedy: {
      lucky: [
        ['Comics in a Barn', 'Touring comedians take the Lucky Barn for ninety minutes. Small enough to heckle back.'],
        ['The Room Laughs', 'The Lucky Barn packs in tight, and a good set turns the whole room into the audience.'],
      ],
    },
    Literary: {
      woods: [
        [
          'Sunday Stories in the Woods',
          'Storytelling and spoken word on the Woods Stage Sunday morning, coffee in hand, nowhere to be.',
        ],
      ],
      windmill: [
        [
          'Authors on the Hill',
          'Writers read from their work on the Windmill hillside Sunday morning. Bring nothing but time.',
        ],
      ],
    },
    Art: {
      windmill: [
        ['Murals Painted Live', 'Watch artists paint a wall over the weekend, then pick up a brush in the workshop.'],
      ],
      coyote: [
        [
          'Silver Among the Trees',
          'Peter Gronquist hung a huge shimmering silver cloth high in the trees over Coyote.',
        ],
      ],
      grove: [
        [
          'The Glowing Frog',
          'Portal Arts Collective has brought its big, glowing pieces to Pickathon for years. This green frog lit up the Grove.',
        ],
      ],
      quailtrail: [
        ['The Grotto Gallery', 'A small gallery tucked just up the trail from the Market. Worth the detour.'],
      ],
    },
    Craft: {
      market: [['Craft Row', 'Makers and artists selling what they made by hand. Meet the person who made it.']],
      paddock: [
        [
          'Merry Pop In Shop',
          'Secondhand treasures and repurposed finds. Something for your camp, something to take home, nothing too serious.',
        ],
      ],
    },
  },
  XCP: {
    'The Room Laughs': ['i/xc/comedycrowd.webp', '50% 40%'],
    'Comics in a Barn': ['i/xc/comics.webp', '25% 40%'],
    'Vinyasa Before the Music': ['i/xc/vinyasa.webp', '50% 60%'],
    'Coffee, Then Cocktails': ['i/xc/windmillcoffee.webp', '62% 50%'],
    'Coffee at the Market': ['i/xc/marketcoffee.webp', '68% 40%'],
    'Kombucha at the Market': ['i/xc/kombucha.webp', '50% 50%'],
    'Earn Your View': ['i/xc/campwild.webp', '50% 50%'],
    'Sleep in Your Rig': ['i/xc/campwillow.webp', '50% 50%'],
    'Van Camp by the Gate': ['i/xc/campsouth.webp', '18% 50%'],
    'Dance Under the Lights': ['i/xc/djwindmill.webp', '50% 50%'],
    'Dancing Between the Tables': ['i/xc/djcuration.webp', '75% 50%'],
    'Forest Floor Dance Party': ['i/xc/djwoods.webp', '50% 50%'],
    'Records at the Crossroads': ['i/xc/djmarket2.webp', '45% 50%'],
    'The Glowing Frog': ['i/xc/artfrog.webp', '50% 50%'],
    'Silver Among the Trees': ['i/xc/artsilver.webp', '50% 50%'],
    'Sunday Stories in the Woods': ['i/xc/litwoods.webp', '50% 40%'],
    'The Galaxy Bar': ['i/xc/galaxybar.webp', '12% 90%'],
    'Poured for the Menu': ['i/xc/pouring.webp', '30% 50%'],
    'Lunch Under the Firs': ['i/xc/lunchfirs.webp', '45% 50%'],
    'A Bite Between Shows': ['i/xc/pizza.webp', '50% 50%'],
    'Ice Cream at the Market': ['i/xc/bite.webp', '50% 40%'],
    'Every Kind of Bowl': ['i/xc/bowls.webp', '50% 50%'],
    'Food Trucks at the Paddock': ['i/xc/truck.webp', '50% 50%'],
    'Happy Hour at Curation': ['i/xc/happyhour.webp', '50% 50%'],
    'Northwest Kitchens': ['i/xc/nwkitchens.webp', '50% 50%'],
    'Brunch at Curation': ['i/xc/brunch.webp', '45% 50%'],
    'Dinner at a Hidden Table': ['i/pk-curation-02.jpg', '40% 50%'],
    'Rise & Shine Yoga': ['i/xc/riseshine.webp', '40% 60%'],
    'Archery and Adventure Games': ['i/xc/swing.webp', '40% 45%'],
    'Wilderness Survival School': ['i/xc/foxtrail.webp', '50% 40%'],
    "Kids' Music All Weekend": ['i/xc/kidsmusic.webp', '55% 50%'],
    'Gaga Ball Pit': ['i/xc/gaga.webp', '50% 50%'],
    'Make Something by Hand': ['i/xc/crown.webp', '45% 50%'],
    'Music Classes': ['i/xc/ukulele.webp', '50% 50%'],
    "Kids' Talent Show": ['i/xc/sing.webp', '30% 50%'],
    'Sunday Storytime': ['i/xc/hay.webp', '50% 50%'],
    'A Quiet Nest for Babies': ['i/xc/quiet.webp', '40% 50%'],
    'Cedar Showers': ['i/xc/shower2.webp', '50% 50%'],
    'Massage in the Woods': ['i/xc/massage2.webp', '50% 50%'],
    'Yoga in the Refuge': ['i/xc/refugeyoga.webp', '50% 50%'],
    'Qigong in the Lucky Barn': ['i/xc/qigong.webp', '50% 50%'],
    'Fun Run': ['i/xc/funrun.webp', '50% 50%'],
    'Hike Scouters Mountain': ['i/xc/hike.webp', '50% 50%'],
    'Plant Meditations at the Herb Shoppe': ['i/xc/herbshoppe.webp', '50% 50%'],
    'A Mindful Recovery Space': ['i/xc/recovery.webp', '68% 50%'],
    'Sound Bath': ['i/xc/soundbath.webp', '60% 50%'],
    'Tea Ceremony': ['i/xc/bowl.webp', '45% 50%'],
    'Poetry on a Typewriter': ['i/xc/typewriter.webp', '50% 50%'],
  },
  XPL: {
    Music: ['woods', 'paddock', 'cherryhill', 'grove', 'windmill', 'galaxy', 'lucky', 'farmhouse', 'curation'],
    Wellness: ['lucky', 'courtyard', 'refuge', 'coyote', 'windmill', 'trails'],
    Food: ['curation', 'market', 'paddock', 'windmill', 'lucky'],
    Camping: ['wildcamp', 'lushcamp', 'willowcamp', 'southcamp'],
    Literary: ['woods', 'windmill'],
    DJs: ['market', 'courtyard', 'windmill', 'woods', 'curation'],
    Art: ['windmill', 'grove', 'coyote', 'quailtrail'],
  },
  XHOLD: {
    'Tarot and Readings': 1,
    'Archery and Adventure Games': 1,
    'Morning Coffee on the Hill': 1,
    'Sunday Storytime': 1,
  },
}; /* Nov 24: ONE list of card words, photos, place order and held cards for Home and Tickets (Zale). Edit it here only. */
(function () {
  'use strict';
  /* from 1070-pk-tk2.js: until the ticket system supplies them, a returning buyer has no last order and no passes */
  if (!window.pkLastOrder)
    window.pkLastOrder = function () {
      return null;
    };
  /* from 1100-pk-gx.js (Dec 8, build 5670): passes received as a gift, saved on this device. Home and Plan read them at start, so the
     reader stays here; the gift and transfer code itself loads with My Pickathon and Tickets (group acct). */
  window.pkMyPasses = function () {
    try {
      var m = JSON.parse(window.localStorage.getItem('pk27mine') || 'null');
      if (m && m.length)
        return m.map(function (x) {
          return { name: x.name, qty: x.qty };
        });
    } catch (e) {}
    return null;
  };

  /* from 1510-pk-plan2.js (owner design_trip_info): old info pages redirect to Plan your trip steps; read by the router at start */
  window.pkTripRedirect = {
    'traveling-to-pickathon': 'arrive',
    'bike-to-pickathon': 'arrive:bike',
    camping: 'sleep',
    lodging: 'sleep:hotel',
    'what-to-bring-to-pickathon': 'pack',
    'ada-info': 'farm:access',
    'getting-around-pickathon-neighborhood-map': 'farm',
    'commitment-to-sustainability': 'farm:food',
    'easy-day': 'sleep:hotel',
    'pickathon-2026-tickets-passes': 'tickets',
  };

  /* About (owner design_about, Dec 26): Our story, Press, Contact and Neighbors are topics of one page; old links to them land on their topic */
  window.pkAboutRoom = function (r, x) {
    var t = r === 'page' ? { 'contact-pickathon': 'contact', neighbors: 'neighbors' }[x && x.p] : { about: 'story', press: 'press' }[r];
    return t ? (t === 'story' ? { c: 'list' } : { t: t }) : null;
  };

  /* from 0970-pk-acct.js (owner design_my_pickathon): stars on things to do, saved on this device; Home and the stars use them */
  var XSK = 'pk-xstars-2027';
  function xsAll() {
    try {
      return JSON.parse(localStorage.getItem(XSK) || 'null') || [];
    } catch (e) {
      return [];
    }
  }
  window.__pkXS = window.__pkXS || {
    all: xsAll,
    has: function (k) {
      return xsAll().some(function (r) {
        return r.k === k;
      });
    },
    toggle: function (rec) {
      var l = xsAll(),
        i = -1;
      l.forEach(function (r, j) {
        if (r.k === rec.k) i = j;
      });
      if (i >= 0) l.splice(i, 1);
      else l.push(rec);
      try {
        localStorage.setItem(XSK, JSON.stringify(l));
      } catch (e) {}
      try {
        window.dispatchEvent(new Event('pkxs'));
      } catch (e) {}
      return i < 0;
    },
  };

  /* 0970 keeps what a gift, join or bingo card link carried (#/mine?gift=...); the router drops the ?query before that code loads, so keep it here */
  window.__pkHQ0 = location.hash + '&' + location.search;
  window.addEventListener(
    'hashchange',
    function (e) {
      if (/[?&](gift|join|bingo)=/.test(e.newURL || '')) window.__pkHQ0 = (e.newURL || '').split('#')[1] || '';
    },
    true
  );

  /* the More tab opens Plan's More sheet (1510). If that code has not loaded yet, load it first, then open the sheet.
     Same selector and test as 1510's own handler, which takes over once it has run. */
  var OLDMORE = /[?&]old=[a-z,]*\bmore\b/.test(location.search);
  document.addEventListener(
    'click',
    function (e) {
      if (OLDMORE || window.__pkPlan2 || !e.target.closest) return;
      var b = e.target.closest('#root nav[aria-label="App"] button, #root [data-more-wrap] > button, #root .pk-mnu');
      if (!b) return;
      if (!(b.closest('[data-more-wrap]') || b.classList.contains('pk-mnu') || /^\s*More\s*$/.test(b.textContent))) return;
      e.preventDefault();
      e.stopPropagation();
      if (window.__pkPagesLoad)
        window.__pkPagesLoad('plan', function () {
          try {
            if (window.__pkPlan2) window.__pkPlan2.more(b);
          } catch (x) {}
        });
    },
    true
  );
})();
