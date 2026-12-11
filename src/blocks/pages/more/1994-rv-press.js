/* rv-press: the values the Press template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('press', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['press'] = function (C) {
  'use strict';
  var nav = C.nav,
    out = C.out,
    phone = C.phone,
    secNav = C.secNav;
  var PH = [
    {
      i: 'i/p574.jpg',
      alt: 'Paddock Stage at night, Pickathon 2026',
      cap: 'Paddock Stage at night · 2026 · Photo: Norman Eder',
    },
    {
      i: 'i/p476.jpg',
      alt: 'El Khat on the Paddock Stage, Pickathon 2026',
      cap: 'El Khat on the Paddock Stage · 2026 · Photo: Jason Redmond',
    },
    {
      i: 'i/p775.jpg',
      alt: 'The Womack Sisters at the Woods Stage, Pickathon 2026',
      cap: 'The Womack Sisters at the Woods Stage · 2026 · Photo: Justin Kent',
    },
    { i: 'i/p640.jpg', alt: 'Galaxy Barn, Pickathon 2026', cap: 'Galaxy Barn · 2026 · Photo: Norman Eder' },
    { i: 'i/p563.jpg', alt: 'Grove Stage, Pickathon 2026', cap: 'Grove Stage · 2026 · Photo: Brooke Hoyer' },
    {
      i: 'i/p479.jpg',
      alt: 'Lyrics Born at Cherry Hill, Pickathon 2026',
      cap: 'Lyrics Born at Cherry Hill · 2026 · Photo: Jason Redmond',
    },
    { i: 'i/p750.jpg', alt: 'Windmill Stage, Pickathon 2026', cap: 'Windmill Stage · 2026 · Photo: Andy Meeks' },
    { i: 'i/p666.jpg', alt: 'Market neighborhood, Pickathon 2026', cap: 'Market neighborhood · 2026' },
    { i: 'i/p729.jpg', alt: 'Courtyard neighborhood, Pickathon 2026', cap: 'Courtyard neighborhood · 2026' },
  ];
  out.press = {
    factGrid: 'display: grid; gap: 10px; grid-template-columns: repeat(' + (phone ? '2' : '4') + ', minmax(0, 1fr))',
    panelTop: phone ? 'calc(126px + env(safe-area-inset-top, 0px))' : '74px',
    facts: [
      ['1999', 'First Pickathon'],
      ['2006', 'On Pendarvis Farm ever since'],
      ['12,000', 'Capacity, about 10,000 on the busiest day'],
      ['20', 'Hand-built neighborhoods, each by its own design team'],
      ['Aug 5–8, 2027', 'Pickathon 2027, 12 miles from Portland'],
      ['1,179', 'Videos filmed on the farm'],
      ['44+', 'Alumni whose first Grammy nomination came after playing Pickathon'],
      ['8', 'Alumni later nominated for Best New Artist'],
    ].map(function (f) {
      return { v: f[0], k: f[1] };
    }),
    quotes: [
      ['“The best indie festival in the country.”', 'Paste, 2023 and 2025'],
      [
        'At Pickathon, “the best artists look as if they’d been whittled from the surrounding woods.”',
        'The New York Times, 2014',
      ],
      ['“Imagine a music festival without any of the worst parts of a music festival.”', 'SPIN, 2025'],
      ['“Play Pickathon well, the story goes, and you just might make it big.”', 'Newsweek, 2015'],
    ].map(function (q) {
      return { t: q[0], s: q[1] };
    }),
    angles: [
      [
        'Played here early',
        'Billy Strings played in 2015 as half of a duo with no label. The Marías played in 2019 with two EPs. Geese played in 2024, a year before the best-reviewed album of 2025.',
        'Open the Pickathon Archive →',
        nav('past'),
      ],
      [
        'Architecture you can walk through',
        'Each neighborhood is designed by architects and builders, then given a permanent home after the festival.',
        'Where they went →',
        secNav('build#pk-sec-went'),
      ],
      [
        'Filmed on the farm',
        'More than 1,100 videos, including Nathaniel Rateliff’s 6.5 million-view set.',
        'Watch →',
        secNav('past#pk-sec-watch'),
      ],
    ].map(function (a) {
      return { t: a[0], x: a[1], cta: a[2], go: a[3] };
    }),
    photos: PH,
  };
};
