/* rv-about: the values the About (old) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('about', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['about'] = function (C) {
  'use strict';
  var d = C.d,
    out = C.out,
    phone = C.phone,
    secNav = C.secNav;
  var AB = d.about || { chapters: [], press: [] };
  var SH = {
    before: '1999-2005',
    home: '2006-2019',
    again: '2020-2023',
    last: '2024-now',
    start: 'How it started',
    discovery: 'Discovery',
    legends: 'Legends',
    film: 'On film',
    arch: 'Architecture',
    green: 'Sustainability',
  };
  out.about = {
    chapters: AB.chapters.map(function (c) {
      return {
        id: c.id,
        short: SH[c.id] || c.id,
        h: c.h,
        paras: c.x.map(function (t) {
          return { t: t };
        }),
        hasCta: !!c.cta,
        cta: c.cta ? c.cta[0] : '',
        go: c.cta ? secNav(c.cta[1]) : function () {},
      };
    }),
    press: AB.press,
    h2size: phone ? '28px' : '40px',
  };
};
