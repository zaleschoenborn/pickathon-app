/* About: its words and photos (the page itself is 1600-pk-about1.js). Owner: Design: About.
   Words: draft for Copy Review (Dec 26 2026). Facts: Pickathon History our_story_eras_draft1 (all scored 7 or higher) and Press's quote file.
   tall: the same cover photo cut upright and small, for phones. wide: another photo for computers.
   to: route:x | route:x:key=value | hood:id | page:x | plan:step:case | room:x (another topic here) | era:x (a card here) | mail:address | url:https://... */
window.__pkAboutStory = {
  story: {
    name: 'Our story', ph: 'i/pk-woods-12.jpg', pos: '74% 40%', tall: 'i/about/cover-story-p.webp', alt: 'A crowd in the Woods passing an upright bass overhead',
    gold: 'Built by its community', text: 'Pickathon is a music festival just outside Portland, Oregon, since 1999.',
    see: 'See our story', ask: ['Join us', 'route:getinv'],
    eras: { h: 'Four eras', r: ['before', 'home', 'again', 'last'], go: ['Hear it on the podcast', 'page:pickathon-podcast-guide'] },
    began: {
      h: 'How the neighborhoods began',
      x: 'Portland State students built a new Treeline Stage every summer from 2014 to 2019. In 2022 the whole farm came back as neighborhoods, each built by its own team.',
      r: [
        { g: '2016', t: 'Leaning studs', s: 'Students built the stage, and the wide steps to sit on.', ph: 'i/farm27/pho-0002974.webp', pos: '64% 20%', to: 'route:past:y=2016' },
        { g: '2017', t: 'Roof trusses', s: 'After the festival they became sleeping pods for a veterans village.', ph: 'i/farm27/pho-0004695.webp', pos: '50% 26%', to: 'route:past:y=2017' },
        { g: '2022', t: 'A whole neighborhood', s: 'Portland State students built Cherry Hill, and they still do.', ph: 'i/pk-yr2022-4.jpg', pos: '50% 50%', to: 'hood:cherryhill' },
      ],
      go: ['See the neighborhoods today', 'route:hoods'],
    },
    art: { h: 'New art every summer', x: 'Been before? Tap your summer.' },
    stands: {
      h: 'Made by its community',
      r: [
        { t: 'Work, sell or build', s: 'Volunteers ran the first one. There is a way in for you too.', ph: 'i/300.jpg', pos: '50% 40%', to: 'route:getinv' },
        { t: 'Leave the farm better', s: 'Reusable cups since 2010, real dishes since 2011.', ph: 'i/about/world-zero.jpg', pos: '38% 30%', to: 'page:commitment-to-sustainability' },
        { t: 'Good for artists', s: 'Most play more than once, on different stages.', ph: 'i/about/press-dylan-earl.jpg', pos: '50% 50%', to: 'route:lineup' },
      ],
    },
  },
  contact: {
    name: 'Contact', ph: 'i/pk-welcomelot-13.jpg', pos: '78% 50%', tall: 'i/about/cover-contact-p.webp', alt: 'People with camping gear arriving at the front gate',
    gold: 'Questions? Write to us', text: 'We are a small staff and get a lot of mail, so please give us a few days.',
    see: 'See who to ask', ask: ['Write to us', 'mail:info@pickathon.com'],
    h: 'Who to ask',
    r: [
      { g: 'info@pickathon.com', t: 'Tickets and questions', s: 'And everything else.', to: 'mail:info@pickathon.com' },
      { g: 'press@pickathon.com', t: 'Press', s: 'Interviews, photos and press passes.', to: 'mail:press@pickathon.com' },
      { g: 'Join us', t: 'Work, sell, sponsor or build', s: 'Each one has its own way in.', to: 'route:getinv' },
      { g: 'Neighbors', t: 'Live near the farm?', s: 'Dates, roads and how to reach us.', to: 'room:neighbors' },
      { g: 'Newsletter', t: 'Hear first', s: 'Lineup, tickets, and the day work trade and vendor applications open.', to: 'url:https://pickathon.com/subscribe/' },
    ],
  },
  press: {
    name: 'Press', ph: 'i/p574.jpg', pos: '44% 50%', tall: 'i/about/cover-press-p.webp', alt: 'A band on the Paddock Stage at night in green light',
    gold: 'Write about Pickathon', text: 'Facts, quotes and photos, and how to get a press pass.',
    see: 'See the facts', ask: ['Ask for a press pass', 'mail:press@pickathon.com?subject=Press%20pass%2C%20Pickathon%202027&body=Outlet%3A%0AWhat%20you%20are%20writing%3A%0ADays%20you%20would%20like%20to%20come%3A%0A'],
    facts: { h: 'The short version', r: [['1999', 'First Pickathon'], ['2006', 'On Pendarvis Farm since'], ['Aug 5–8', 'Pickathon 2027']], x: 'Pickathon is a four-day music festival on Pendarvis Farm in Happy Valley, Oregon, just outside Portland. It began in 1999 as a one-day benefit for KBOO community radio. Architects, builders and students design its stages and neighborhoods, and many builds get a second life after the festival.' },
    quotes: {
      h: 'What they’ve said',
      r: [
        ['“might be the most interesting venue in the country”', 'NPR / OPB Music, 2016, on the Woods Stage', 'https://www.npr.org/2016/08/02/488364787/watch-ty-segall-perform-feel-live-at-pickathon'],
        ['“Pickathon Showed Why It’s the Best Indie Festival in the Country”', 'Paste headline, 2023', 'https://www.pastemagazine.com/music/pickathon/pickathon-2023'],
        ['“the best festival I’ve ever been to, by a fairly wide margin”', 'Grist, 2012', 'https://grist.org/article/friday-music-blogging-pickathon-2012/'],
      ],
    },
    awards: {
      h: 'Awards',
      r: [
        { g: '2016, 2024, 2025 and 2026', t: 'Best music festival', s: 'Willamette Week’s Best of Portland readers’ poll.' },
        { g: '2020', t: 'Clearwater Award', s: 'Folk Alliance International, for ending single-use cups, bottles, dishes and utensils.' },
        { g: '2013', t: 'Recyclers’ special award', s: 'Association of Oregon Recyclers.' },
      ],
    },
    ideas: {
      h: 'Story ideas',
      r: [
        { g: 'Played here early', t: 'Before they were big', s: 'Billy Strings came in 2015 as half of a duo with no label. The Marías came in 2019 with two EPs.', to: 'route:lineup:arch=disc' },
        { g: 'Architecture', t: 'Stages you walk through', s: 'Architects, builders and students design the neighborhoods.', to: 'route:build' },
        { g: 'Reuse', t: 'Real dishes, every meal', s: 'Reusable cups since 2010, real dishes since 2011, and a 2020 Clearwater Award.', to: 'page:commitment-to-sustainability' },
        { g: 'Film', t: 'Filmed on the farm', s: 'Sets and sessions from past summers.', to: 'route:lineup:arch=all' },
      ],
    },
    photos: {
      h: 'Photos you can request', x: 'Write to press@pickathon.com for permission and full-size files. Please credit the photographer.',
      r: [
        ['i/about/press-dylan-earl.jpg', 'Dylan Earl, Woods', 'Graeme Harrison'],
        ['i/about/press-folk-bitch-trio.jpg', 'Folk Bitch Trio, Cherry Hill', 'Graeme Harrison'],
        ['i/about/press-setting.jpg', 'Setting, Windmill', 'Justin Kent'],
        ['i/about/press-thee-sinseers.jpg', 'Thee Sinseers, Paddock', 'Norman Eder'],
        ['i/about/press-grove.jpg', 'The Grove by day', 'Andy Meeks'],
        ['i/about/press-galaxy-barn.jpg', 'Galaxy Barn', 'Norman Eder'],
      ],
      y: '2026',
    },
  },
  neighbors: {
    name: 'Neighbors', ph: 'i/pk-paddock-01.jpg', pos: '50% 50%', tall: 'i/about/cover-neighbors-p.webp', alt: 'Mt. Hood and nearby houses behind the Paddock stage at dusk',
    wide: { ph: 'i/pk-orchard-14.jpg', pos: '50% 40%', alt: 'The barns and trees at Pendarvis Farm on a quiet day' },
    gold: 'For the people who live here', text: 'Dates, roads, and how to reach us about noise or traffic.',
    see: 'See what to expect', ask: ['Write to us', 'mail:info@pickathon.com'],
    h: 'What to expect',
    r: [
      { g: 'When', t: 'August 5 to 8, 2027', s: 'Thursday to Sunday. Gates open Wed, Aug 4.' },
      { g: 'Roads', t: 'Most cars park off the farm', s: 'People ride a shuttle to the gate from the Welcome Lot.', to: 'plan:travel' },
      { g: 'Giving back', t: 'Builds get a second life', s: 'They have gone to schools, gardens and community spaces.', to: 'page:community' },
      { g: 'Talk to us', t: 'Noise, traffic or an idea', s: 'Write to info@pickathon.com. We’d rather hear early.', to: 'mail:info@pickathon.com' },
    ],
  },
  /* one card each (Info Sheet) */
  eras: {
    before: {
      y: '1999–2005', t: 'Before the farm', s: 'It began as a one-day benefit for KBOO community radio, run by volunteers.', badge: '99',
      art: ['i/about/poster-1999.webp', 'The first Pickathon poster, 1999: a benefit for KBOO, September 25th'],
      facts: [['1999', 'One day, for KBOO'], ['2003', 'Two days in August'], ['2005', 'A year at Pudding River']],
      x: 'Pickathon began on September 25, 1999, as a one-day benefit for KBOO community radio at Horning’s Hideout, near North Plains, Oregon. Volunteers ran it, and the money went to the station. By 2003 it was a two-day roots music festival with a Friday night square dance.',
      go: [['The first summer, 1999', 'route:past:y=1999'], ['Summer 2005', 'route:past:y=2005']],
    },
    home: {
      y: '2006–2019', t: 'Finding our home', s: 'Pickathon moves to Pendarvis Farm, and students start building stages.', badge: '06',
      ph: 'i/about/era-home-2007.webp', alt: 'A string band playing to people on hay bales in the Woods, 2007',
      facts: [['2006', 'Pendarvis Farm'], ['2007', 'Three days'], ['2014', 'First Treeline Stage']],
      x: 'In 2006 Pickathon moved to Pendarvis Farm, and in 2007 it grew to three days. Portland State students designed and built the Treeline Stage starting in 2014, with a new design each year through 2019. The festival filmed its sets and shared them online.',
      go: [['The first summer here, 2006', 'route:past:y=2006'], ['Summer 2019', 'route:past:y=2019']],
    },
    again: {
      y: '2020–2023', t: 'Starting over', s: 'Two summers off, then back in 2022 as neighborhoods.', badge: '22',
      ph: 'i/pk-yr2022-5.jpg', alt: 'People on the grass at Pickathon 2022',
      facts: [['2020', 'Canceled by COVID'], ['2021', 'No festival at the farm'], ['2022', 'Back, in a new layout']],
      x: 'The festival returned in 2022 laid out as neighborhoods. Each area was designed and built by its own team, such as Portland State students at Cherry Hill and the Branch Crew in the Woods. After the 2023 festival, we had the idea for Creative Neighborhoods.',
      go: [['Summer 2022', 'route:past:y=2022'], ['Cherry Hill on the Farm', 'hood:cherryhill']],
    },
    last: {
      y: '2024–now', t: 'Building to last', s: 'A 10-year permit, and our own nonprofit to build with.', badge: '24',
      ph: 'i/pk-yr2024-5.jpg', alt: 'A stage built as a giant painted face at Pickathon 2024',
      facts: [['2024', 'A 10-year permit'], ['2024', 'Our own nonprofit'], ['Now', 'Builds get a second life']],
      x: 'In early 2024 we started Creative Neighborhoods as its own nonprofit, and Happy Valley approved a 10-year permit for the festival at Pendarvis Farm. The nonprofit designs and builds the neighborhoods with architects, schools and makers, and works to give them a second life after the festival.',
      go: [['Summer 2024', 'route:past:y=2024'], ['Build with Pickathon', 'route:build']],
    },
  },
};
