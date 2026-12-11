/* rv-page: the values the Info page (page) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('page', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['page'] = function (C) {
  'use strict';
  var SEA = C.SEA,
    blockRows = C.blockRows,
    cur = C.cur,
    d = C.d,
    fe27 = C.fe27,
    infoGo = C.infoGo,
    linkGo = C.linkGo,
    m27 = C.m27,
    out = C.out,
    pr27 = C.pr27,
    st = C.st;
  var P = (d.pages || {})[cur.p] || { t: 'Page not found', b: [] };
  var grp = d.info.filter(function (g) {
    return g.i.some(function (it) {
      return it[1] === 'page' && it[2] === cur.p;
    });
  })[0] || { t: (st.season || 'off') === 'fest' ? 'Info' : 'Plan your trip', i: [] };
  var rel = ((d.related || {})[cur.p] || []).map(function (it) {
    return { label: it[0], go: infoGo(it) };
  });
  var hs2 = P.b
    .filter(function (b) {
      return b[0] === 'h';
    })
    .map(function (b, i) {
      return {
        t: b[1]
          .replace(/^(OPTION|SECTION) \d+: /, '')
          .toLowerCase()
          .replace(/(^|\s)\S/g, function (m) {
            return m.toUpperCase();
          }),
        go: function () {
          try {
            var el = document.getElementById('pk-h-' + i);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } catch (e) {}
        },
      };
    });
  var pim = P.im || [];
  out.page = {
    cta: !!P.cta,
    hero: pim[0] || '',
    hasHero: pim.length > 0,
    moreIm: pim.slice(1).map(function (i) {
      return { i: i };
    }),
    hasMoreIm: pim.length > 1,
    hasToc: hs2.length >= 3,
    toc: hs2,
    hasNext: rel.length > 0,
    next: rel[0] || { label: '', go: null },
    hasRel: rel.length > 1,
    related: rel.slice(1),
    t: P.t,
    path: cur.p === 'community' ? 'Creative Neighborhoods' : grp.t,
    stale: /2026|2025/.test(P.t) || !!P.stale,
    blocks: blockRows(
      JSON.parse(
        JSON.stringify(P.b).replace(/⟨(\w+)⟩/g, function (m, k) {
          if (k === 'dmin') {
            var dk0 = ['dthu', 'dfri', 'dsat', 'dsun'];
            if (SEA === 'fest') {
              var tI0 = Math.max(
                0,
                d.days
                  .map(function (x) {
                    return x.id;
                  })
                  .indexOf(st.day)
              );
              dk0 = dk0.slice(tI0);
            }
            var dm = dk0.map(pr27).filter(function (x) {
              return x > 0;
            });
            return dm.length ? m27(fe27(Math.min.apply(null, dm))) : '';
          }
          var v = pr27(k);
          return v ? m27(fe27(v)) : 'see Tickets';
        })
      ),
      P.lk
    ),
    ext: (P.ex || []).map(function (x) {
      var g = linkGo(x[1]);
      return { label: x[0], u: x[1], isA: !g, isB: !!g, go: g, tg: /^(mailto|tel):/.test(x[1]) ? '_self' : '_blank' };
    }),
    hasExt: !!(P.ex && P.ex.length),
    siblings: grp.i
      .filter(function (it) {
        return !(it[1] === 'page' && it[2] === cur.p);
      })
      .map(function (it) {
        return { label: it[0], go: infoGo(it) };
      }),
  };
};
