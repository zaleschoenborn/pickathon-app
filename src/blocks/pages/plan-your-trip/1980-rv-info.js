/* rv-info: the values the Plan your trip (info) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('info', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['info'] = function (C) {
  'use strict';
  var SEA = C.SEA,
    d = C.d,
    infoGo = C.infoGo,
    m27 = C.m27,
    nav = C.nav,
    openH = C.openH,
    out = C.out,
    planFaq = C.planFaq,
    pr27 = C.pr27,
    pr27f = C.pr27f,
    self = C.self,
    st = C.st;
  var meI = st.me,
    from = meI ? [meI.x, meI.y] : d.hoods.farmhouse ? d.hoods.farmhouse.p : [45, 86];
  var wk = function (k) {
    var p = d.hoods[k].p;
    return Math.max(
      1,
      Math.round(Math.sqrt(Math.pow(p[0] - from[0], 2) + Math.pow((p[1] - from[1]) * 1.3335, 2)) * 0.13)
    );
  };
  var nearList = Object.keys(d.hoods)
    .filter(function (k) {
      return d.hoods[k].p && (d.hoods[k].k !== 'camp' || (d.hoods[k].am || []).length);
    })
    .sort(function (a, b) {
      return wk(a) - wk(b);
    })
    .slice(0, 7)
    .map(function (k) {
      var h = d.hoods[k];
      return {
        n: h.n,
        min: wk(k) + ' min',
        what: h.am && h.am.length ? h.am.slice(0, 4).join(' · ') : h.t,
        go: openH(k),
      };
    });
  var tripP4 = pr27('p4'),
    tripTeenHalf = tripP4 && Math.abs(pr27('teen') * 2 - tripP4) <= 3,
    tripKidFree = pr27('child') === 0;
  var tripLn = function (t, k, v) {
    return { t: t, go: infoGo([t, k, v]) };
  };
  var tripPaths = [
    {
      t: '1 · Before you buy',
      img: 'i/p451.jpg',
      x: 'Which pass, what it costs and what to pack.',
      l: [
        tripLn('Passes and prices', 'route', 'tickets'),
        tripLn('What to pack', 'page', 'what-to-bring-to-pickathon'),
      ],
    },
    {
      t: '2 · Arrive',
      img: 'i/p763.jpg',
      x: 'The Welcome Lot, the shuttle, biking in and gate hours.',
      l: [tripLn('Getting here: drive, shuttle, bike', 'page', 'traveling-to-pickathon')],
    },
    {
      t: '3 · Sleep',
      img: 'i/pk-lushcamp-04.jpg',
      x: 'Tents in the woods are included. Car camping and nearby stays are here too.',
      l: [tripLn('Camping and where to stay', 'page', 'camping')],
    },
    {
      t: '4 · At the farm',
      img: 'i/p451.jpg',
      x: 'Every neighborhood on one map. Tap one for its stages, food and what’s there for kids.',
      l: [tripLn('Neighborhoods and map', 'route', 'hoods')],
    },
  ];
  var tripEvery = [tripLn('Accessibility', 'page', 'ada-info')];
  var tripBasics = [
    { b: 'Aug 5–8, 2027', s: 'Gates open Wed, Aug 4' },
    { b: 'Happy Valley, OR', s: 'Half an hour from Portland' },
    { b: 'Camping included', s: 'Tents in the woods, free' },
    { b: 'From ' + m27(pr27f('p3')), s: '3-day weekend pass' },
  ];
  out.info = {
    trip: { basics: tripBasics, tix: nav('tickets'), paths: tripPaths, every: tripEvery },
    title: SEA === 'fest' ? 'Info & near me' : 'Plan your trip',
    showNear: SEA === 'fest',
    near: nearList,
    nearHead: meI ? 'Near you' : 'Near the main gate',
    nearSub: meI
      ? 'Walk times from where you are' + (meI.demo ? ' (demo spot)' : '') + '.'
      : 'Tap “Find me” to sort by where you are.',
    findMe: function () {
      self.findMe();
    },
    findLabel: meI ? 'Update' : 'Find me',
    paths: d.info
      .map(function (p, i) {
        var hot = p.feat ? p.feat.indexOf(SEA) >= 0 : i === 0;
        return {
          hot: hot,
          t: p.t,
          x: p.x || '',
          style:
            'padding: 20px; border-radius: 16px; ' +
            (hot
              ? 'background: #24301F; color: #F2EDE3; border: 1px solid #3A4A33'
              : 'background: #1A2017; border: 1px solid #2A3125; color: #F2EDE3'),
          items: p.i.map(function (it) {
            return { t: it[0], go: infoGo(it) };
          }),
        };
      })
      .map(function (p, i) {
        p.i0 = i;
        return p;
      })
      .sort(function (a, b) {
        return (b.hot ? 1 : 0) - (a.hot ? 1 : 0) || a.i0 - b.i0;
      }),
    faq: d.faq.map(function (f, i) {
      var o = st.faq === i;
      return {
        more: f[2] ? f[2][0] : 'More',
        go: f[2] ? infoGo(f[2]) : nav('info'),
        q: f[0],
        a: /payment plans\?/i.test(f[0]) ? planFaq : f[1],
        isOpen: o,
        open: o ? 'true' : 'false',
        sign: o ? '−' : '+',
        toggle: function () {
          self.setState({ faq: o ? -1 : i });
        },
      };
    }),
  };
};
