/* rv-stories: the values the Stories list template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('stories', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['stories'] = function (C) {
  'use strict';
  var chip = C.chip,
    d = C.d,
    out = C.out,
    sCard = C.sCard,
    self = C.self,
    st = C.st,
    stories = C.stories;
  var TY = [
    'all',
    'Lineup & music',
    'Neighborhoods & builds',
    'Food, wellness & more',
    'Creative Neighborhoods',
    'Tickets & merch',
    'Community',
  ];
  var q = (st.q || '').toLowerCase().trim();
  var hits = stories.filter(function (s) {
    if (st.sType === 'Creative Neighborhoods') {
      if (!s.cn) return false;
    } else if (st.sType !== 'all' && s.ty !== st.sType) return false;
    if (st.sYear && st.sYear !== 'all' && st.sYear !== 'top' && s.d.slice(0, 4) !== st.sYear) return false;
    if (!q) return true;
    var hay = (
      s.t +
      ' ' +
      s.x +
      ' ' +
      (s.f || [])
        .map(function (b) {
          return b[0] === 'l' ? b[1].join(' ') : b[1];
        })
        .join(' ') +
      ' ' +
      s.h
        .map(function (h) {
          return d.hoods[h] ? d.hoods[h].n : '';
        })
        .join(' ') +
      ' ' +
      s.a
        .map(function (a) {
          return d.artists[a] ? d.artists[a].n : '';
        })
        .join(' ')
    ).toLowerCase();
    return q.split(/\s+/).every(function (w) {
      return hay.indexOf(w) >= 0;
    });
  });
  if (st.sYear === 'top' && !q)
    hits = hits.slice().sort(function (a, b) {
      return (b.pv || 0) - (a.pv || 0);
    });
  if (q) {
    var score = function (s) {
      var t = (
        s.t +
        ' ' +
        s.h
          .map(function (h) {
            return d.hoods[h] ? d.hoods[h].n : '';
          })
          .join(' ') +
        ' ' +
        s.a
          .map(function (a) {
            return d.artists[a] ? d.artists[a].n : '';
          })
          .join(' ')
      ).toLowerCase();
      return q.split(/\s+/).every(function (w) {
        return t.indexOf(w) >= 0;
      })
        ? 0
        : 1;
    };
    hits = hits
      .map(function (s, i) {
        return [score(s), i, s];
      })
      .sort(function (a, b) {
        return a[0] - b[0] || a[1] - b[1];
      })
      .map(function (x) {
        return x[2];
      });
  }
  out.stories = {
    q: st.q,
    onQ: function (e) {
      self.setState({ q: e && e.target ? e.target.value : '' });
    },
    types: TY.map(function (t) {
      return {
        label: t === 'all' ? 'All stories' : t,
        on: st.sType === t ? 'true' : 'false',
        style: chip(st.sType === t),
        pick: function () {
          self.setState({ sType: t, sMore: 12 });
        },
      };
    }),
    years: [
      ['all', 'Aug 2025 – now'],
      ['top', 'Most read'],
      ['2026', '2026'],
      ['2025', '2025'],
    ].map(function (y) {
      return {
        label: y[1],
        on: st.sYear === y[0] ? 'true' : 'false',
        style: chip(st.sYear === y[0]),
        pick: function () {
          self.setState({ sYear: y[0] });
        },
      };
    }),
    count: hits.length + ' of ' + stories.length + ' stories' + (q ? ' matching "' + st.q + '"' : ''),
    items: (function () {
      var pin = !q && (st.sType || 'all') === 'all' ? d.pinnedStory : null;
      return hits
        .filter(function (x) {
          return x.id !== pin;
        })
        .slice(0, st.sMore || 12)
        .map(sCard);
    })(),
    feat: (function () {
      var P =
        d.pinnedStory &&
        stories.filter(function (x) {
          return x.id === d.pinnedStory;
        })[0];
      if (!P || q || (st.sType || 'all') !== 'all') return { show: false };
      var c = sCard(P);
      c.show = true;
      c.xl = P.x || '';
      return c;
    })(),
    hasMore: hits.length > (st.sMore || 12),
    moreLabel: 'Show ' + Math.min(12, hits.length - (st.sMore || 12)) + ' more',
    showMore: function () {
      self.setState({ sMore: (st.sMore || 12) + 12 });
    },
  };
};
