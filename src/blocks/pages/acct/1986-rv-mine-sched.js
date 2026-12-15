/* rv-mineSched: the values the My Pickathon in schedule season template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('mineSched', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['mineSched'] = function (C) {
  'use strict';
  /* user_testing-11 (Dec 15): sets starred on the Lineup and Schedule grid live in the shared set store (pk-sstars-<festival year>, __pkStar kind 'set');
     read it too, so My Pickathon sees every starred set whatever the core state holds. */
  var pkSS = function (o) {
    var m = {};
    Object.keys(o || {}).forEach(function (k) {
      m[k] = o[k];
    });
    try {
      var S = JSON.parse(localStorage.getItem('pk-sstars-' + (window.__pkFY ? window.__pkFY() : '2027')) || 'null') || {};
      Object.keys(S).forEach(function (k) {
        m[k] = m[k] || true;
      });
    } catch (e) {}
    return m;
  };
  var d = C.d,
    out = C.out,
    self = C.self,
    stars = pkSS(C.stars);
  var stSets = d.sets
    .filter(function (x) {
      return stars[x.id] && x.s && x.e;
    })
    .sort(function (p, q) {
      return p.s < q.s ? -1 : 1;
    });
  var ovl = function (p, q) {
    return p.s < q.e && q.s < p.e;
  };
  var stN = function (x) {
    var st0 = (d.stages || []).filter(function (g) {
      return g.id === x.st;
    })[0];
    return st0 ? st0.n : '';
  };
  var whenOf = function (x) {
    var dn =
      (
        (d.days || []).filter(function (g) {
          return g.id === x.d;
        })[0] || {}
      ).n || '';
    var h = Number(x.s.slice(11, 13)),
      m = x.s.slice(14, 16);
    return dn + ' ' + (h % 12 || 12) + (m !== '00' ? ':' + m : '') + (h < 12 ? ' AM' : ' PM');
  };
  /* clash choices move set stars; site_build-150: go through __pkStar so both set stores (pk-site-mine and pk-sstars) move together */
  var SK = function () {
    return window.__pkStar && window.__pkStar.toggle && window.__pkStar.has;
  };
  var legacy = function (offId, onId) {
    var s2 = {};
    try {
      s2 =
        JSON.parse(window.localStorage.getItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026') || 'null') ||
        Object.assign({}, self.state.stars || {});
    } catch (e) {
      s2 = Object.assign({}, self.state.stars || {});
    }
    delete s2[offId];
    if (onId != null) s2[onId] = true;
    try {
      window.localStorage.setItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026', JSON.stringify(s2));
    } catch (e) {}
    self.setState({ stars: s2 });
  };
  var setStar = function (offId, onId) {
    return function () {
      if (!SK()) return legacy(offId, onId);
      if (window.__pkStar.has('set', offId)) window.__pkStar.toggle('set', offId);
      else legacy(offId, null);
      if (!window.__pkStar.has('set', onId)) window.__pkStar.toggle('set', onId);
    };
  };
  var dropStar = function (offId) {
    return function () {
      if (!SK()) return legacy(offId, null);
      if (window.__pkStar.has('set', offId)) window.__pkStar.toggle('set', offId);
      else legacy(offId, null);
    };
  };
  var CL = [];
  for (var ci = 0; ci < stSets.length; ci++)
    for (var cj = ci + 1; cj < stSets.length; cj++) {
      var p = stSets[ci],
        q = stSets[cj];
      if (p.a !== q.a && ovl(p, q)) CL.push([p, q]);
    }
  out.clash.list = CL.slice(0, 3).map(function (pq) {
    var fixes = [];
    pq.forEach(function (x, xi) {
      var have = stSets.filter(function (z) {
        return z.a === x.a && z.id !== x.id;
      })[0];
      if (have) {
        fixes.push({
          label: 'You already have ' + (d.artists[x.a] || {}).n + ' ' + whenOf(have) + ': drop this one',
          go: dropStar(x.id),
        });
        return;
      }
      var alt = d.sets.filter(function (y) {
        return (
          y.a === x.a &&
          y.id !== x.id &&
          y.s &&
          y.e &&
          !stSets.some(function (z) {
            return z.id !== x.id && z.id !== y.id && ovl(y, z);
          })
        );
      })[0];
      if (alt)
        fixes.push({
          label: 'Catch ' + (d.artists[x.a] || {}).n + ' ' + whenOf(alt) + ' at ' + stN(alt) + ' instead',
          go: setStar(x.id, alt.id),
        });
    });
    return {
      text:
        (d.artists[pq[0].a] || {}).n +
        ' (' +
        whenOf(pq[0]) +
        ', ' +
        stN(pq[0]) +
        ') overlaps ' +
        (d.artists[pq[1].a] || {}).n +
        ' (' +
        whenOf(pq[1]) +
        ', ' +
        stN(pq[1]) +
        ').',
      fixes: fixes,
      hasFix: fixes.length > 0,
      noFix: !fixes.length,
    };
  });
  out.clash.has = CL.length > 0;
  out.clash.more = CL.length > 3 ? '+ ' + (CL.length - 3) + ' more overlaps in your plan' : '';
};
