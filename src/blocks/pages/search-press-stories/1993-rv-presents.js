/* rv-presents: the values the Pickathon Presents template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('presents', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['presents'] = function (C) {
  'use strict';
  var TODAY = C.TODAY,
    d = C.d,
    out = C.out,
    self = C.self,
    st = C.st;
  var SDN = (d && d.showdown) || { events: [] },
    ppOnly = !!st.ppOnly,
    MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var ppT = (typeof TODAY === 'string' && TODAY) || new Date().toISOString().slice(0, 10);
  var ppEv = (SDN.events || [])
    .filter(function (e) {
      return e.d >= ppT && (!ppOnly || e.pp);
    })
    .sort(function (a, b) {
      return a.d < b.d ? -1 : a.d > b.d ? 1 : 0;
    })
    .map(function (e) {
      var dt = new Date(e.d + 'T12:00:00');
      return {
        t: e.t,
        u: e.u,
        img: e.img || '',
        v: e.v || 'Showdown Saloon',
        pp: !!e.pp,
        mon: MON[dt.getMonth()],
        day: String(dt.getDate()),
        dow: DOW[dt.getDay()],
        when:
          DOW[dt.getDay()] +
          ' ' +
          MON[dt.getMonth()] +
          ' ' +
          dt.getDate() +
          ' · ' +
          (e.tm || '') +
          (e.v && e.v !== 'Showdown Saloon' ? ' · ' + e.v : ''),
      };
    });
  var ppN = st.ppN || 8,
    ppAll = ppEv;
  ppEv = ppAll.slice(0, ppN);
  var ppFut = (SDN.events || [])
    .filter(function (e) {
      return e.d >= ppT;
    })
    .sort(function (a, b) {
      return a.d < b.d ? -1 : a.d > b.d ? 1 : 0;
    });
  var ppPick = ppFut
    .filter(function (e) {
      return e.feat === true || (e.pp && !e.s && e.feat !== false);
    })
    .slice(0, 4)
    .map(function (e) {
      var dt = new Date(e.d + 'T12:00:00');
      return {
        t: e.t,
        u: e.u,
        img: e.img || 'i/p9518.jpg',
        when:
          DOW[dt.getDay()] +
          ' ' +
          MON[dt.getMonth()] +
          ' ' +
          dt.getDate() +
          ' · ' +
          (e.tm || '') +
          ' · ' +
          (e.v || 'Showdown Saloon'),
      };
    });
  var ppWk = [
    [
      'Mondays',
      'sq',
      'Square Dancing',
      'Old-time square dancing to a live string band, with a caller who teaches every dance.',
    ],
    [
      'Tuesdays',
      'ts',
      'Two-Step Tuesday',
      'A beginner-friendly two-step lesson, then a live band takes the stage and the dance floor opens up.',
    ],
    [
      'Wednesdays',
      'ww',
      'Whiskey Wednesday',
      'Country, western swing, Americana and honky-tonk, plus an intermediate dance lesson.',
    ],
    [
      'Sundays',
      'ce',
      'Casual Eddie’s Residency',
      'Casual Eddie holds down the Showdown every week with special guests.',
    ],
  ].map(function (w) {
    var nx = ppFut.filter(function (e) {
        return e.s === w[1];
      })[0],
      dt = nx ? new Date(nx.d + 'T12:00:00') : null;
    return {
      day: w[0],
      name: w[2],
      line: w[3],
      u: nx ? nx.u : '',
      next: dt ? 'Next ' + MON[dt.getMonth()] + ' ' + dt.getDate() : '',
    };
  });
  var ppUp = SDN.updated ? new Date(SDN.updated + 'T12:00:00') : null;
  out.pp = {
    hero: 'i/p9512.jpg',
    img: {
      trio: 'i/p9507.jpg',
      bar: 'i/p9502.jpg',
      stage: 'i/p9506.jpg',
      blur: 'i/p9503.jpg',
      hat: 'i/p9508.jpg',
      horn: 'i/p9509.jpg',
      crowd: 'i/p9510.jpg',
      setlist: 'i/p9513.jpg',
      piano: 'i/p9511.jpg',
      rose: 'i/p9504.jpg',
      sdword: 'i/p9514.jpg',
      sdbadge: 'i/p9515.jpg',
      sdskull: 'i/p9516.jpg',
      solo: 'i/p9518.jpg',
    },
    events: ppEv,
    has: ppEv.length > 0,
    none: ppEv.length === 0,
    picks: ppPick,
    hasPicks: ppPick.length > 0,
    weekly: ppWk,
    more: ppAll.length > ppEv.length,
    showMore: function () {
      self.setState({ ppN: ppN + 8 });
    },
    updated: ppUp ? 'Listings from showdownpdx.com · updated ' + MON[ppUp.getMonth()] + ' ' + ppUp.getDate() : '',
    chips: [
      ['all', 'All shows'],
      ['pp', 'Pickathon Presents'],
    ].map(function (c) {
      var on = (c[0] === 'pp') === ppOnly;
      return {
        label: c[1],
        on: on ? 'true' : 'false',
        pick: function () {
          self.setState({ ppOnly: c[0] === 'pp', ppN: 8 });
        },
      };
    }),
    toCal: function () {
      try {
        var el = document.getElementById('pp-cal');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) {}
    },
  };
};
