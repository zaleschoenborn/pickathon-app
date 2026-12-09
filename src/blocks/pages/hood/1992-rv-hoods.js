/* rv-hoods: the values the The Farm (hoods) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('hoods', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['hoods'] = function (C) {
  'use strict';
  var OFFMAP = C.OFFMAP,
    d = C.d,
    hoodIdOf = C.hoodIdOf,
    openH = C.openH,
    out = C.out,
    phone = C.phone,
    self = C.self,
    st = C.st;
  out.secret = (function () {
    var S = d.secretStages || [];
    if (!S.length) return { show: false, items: [] };
    var open = !!st.secretOn;
    return {
      show: true,
      open: open,
      openA: open ? 'true' : 'false',
      head: open ? 'The stages that are not on the map' : 'There are three more',
      lead: open
        ? 'These never appear on the printed map and only show up on the schedule once you are on the farm. Second sets, late sets, and the smallest rooms we have.'
        : 'Three stages are left off the map on purpose. You find them on the farm, or here.',
      label: open ? 'Hide them again' : 'Show me →',
      toggle: function () {
        self.setState({ secretOn: !self.state.secretOn });
      },
      items: S.map(function (x) {
        var HS = (d.hoodsched || {})[x.id] || {};
        var n = 0;
        Object.keys(HS).forEach(function (y) {
          n += HS[y].length;
        });
        return {
          n: x.n,
          t: x.t,
          d: x.d,
          count: n ? n + ' sets across ' + Object.keys(HS).length + ' years →' : 'See what played here →',
          go: (function (id) {
            return function () {
              self.go('hood', { h: id });
            };
          })(x.id),
        };
      }),
    };
  })();
  out.hoods = {
    pins: Object.keys(d.hoods)
      .filter(function (k) {
        return d.hoods[k].p && !OFFMAP[k];
      })
      .map(function (k) {
        var H = d.hoods[k],
          col = H.k === 'stage' ? '#E86F51' : H.k === 'camp' ? '#F2B33D' : '#9FCB8A';
        return {
          n: H.n.replace(/^The /, '').replace(/ \(.*\)$/, ''),
          go: openH(k),
          dot:
            'display: block; width: 14px; height: 14px; border-radius: 999px; border: 2px solid #12160F; box-shadow: 0 0 0 2px #F2EDE3; background: ' +
            col,
          style:
            'position: absolute; left: ' +
            H.p[0] +
            '%; top: ' +
            H.p[1] +
            '%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; padding: 0; border: 0; background: transparent; cursor: pointer',
        };
      }),
    groups: [
      [
        'Stages & music',
        'Eight stages, each its own build and its own kind of night',
        ['woods', 'paddock', 'cherryhill', 'grove', 'windmill', 'galaxy', 'lucky', 'farmhouse'],
      ],
      [
        'Food, art & gathering',
        'Where you eat, browse, and run into everyone you know',
        ['market', 'courtyard', 'orchard', 'quailtrail', 'curation'],
      ],
      ['Wellness & kids', 'Slow down, stretch out, bring the whole family', ['refuge', 'coyote']],
      [
        'Camping & arrival',
        'Where you sleep, park and come in',
        ['lushcamp', 'wildcamp', 'southcamp', 'willowcamp', 'welcomelot'],
      ],
    ].map(function (G) {
      return {
        nlAfter: false,
        t: G[0],
        s: G[1],
        items: G[2]
          .filter(function (k) {
            return d.hoods[k];
          })
          .map(function (k) {
            var h = d.hoods[k],
              n = d.sets.filter(function (s) {
                return hoodIdOf(s) === k;
              }).length;
            return {
              n: h.n,
              t: h.t,
              img:
                phone &&
                [
                  'p500.jpg',
                  'pk-cherryhill-01.jpg',
                  'pk-courtyard-01.jpg',
                  'pk-coyote-01.jpg',
                  'pk-curation-10.jpg',
                  'pk-farmhouse-01.jpg',
                  'pk-grove-01.jpg',
                  'pk-lushcamp-01.jpg',
                  'pk-market-01.jpg',
                  'pk-orchard-01.jpg',
                  'pk-paddock-01.jpg',
                  'pk-quailtrail-01.jpg',
                  'pk-refuge-01.jpg',
                  'pk-welcomelot-01.jpg',
                  'pk-wildcamp-06.jpg',
                  'pk-windmill-01.jpg',
                ].indexOf(String(h.i).slice(2)) >= 0
                  ? 'm/' + h.i.slice(2)
                  : h.i,
              hasImg: !!h.i,
              /* Dec 6 (design_neighborhoods, Zale's OK 09:53): phones load the 840px m/ copy of each hood card photo (they show ~300px wide); was ~5 MB of full-size photos on every phone visit, even on the Farm where these cards are hidden */ meta: h.b
                ? '2026: ' + h.b
                : (h.am || []).slice(0, 3).join(' · ') || OFFMAP[k] || '',
              go: openH(k),
              nx: h.nx || '',
              hasNx: !!h.nx,
              ic: h.icw || '',
              hasIc: !!h.icw,
            };
          }),
      };
    }),
  };
};
