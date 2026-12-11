/* Schedule stars (Zale, Nov 13; stars.md): saved per schedule year on the device; the plan keeps every starred set and picks a set that doesn't clash for each starred act */ window.__pkSK =
  function () {
    return 'pk-site-mine-' + (window.__pkSY || '2026');
  };
window.__pkPlan = function (d, stars) {
  var T = function (x) {
      return x.s && x.e;
    },
    ov = function (p, q) {
      return p.s < q.e && q.s < p.e;
    },
    S = (d && d.sets) || [];
  stars = stars || {};
  var exp = S.filter(function (x) {
      return stars[x.id] && T(x);
    }),
    acts = {},
    expA = {},
    pick = {};
  Object.keys(stars).forEach(function (k) {
    if (k.indexOf('a:') === 0 && stars[k]) acts[k.slice(2)] = 1;
  });
  exp.forEach(function (x) {
    acts[x.a] = 1;
    expA[x.a] = 1;
    pick[x.id] = 'mine';
  });
  var chosen = exp.slice(),
    stuck = [];
  Object.keys(acts)
    .filter(function (a) {
      return !expA[a];
    })
    .map(function (a) {
      return {
        a: a,
        c: S.filter(function (x) {
          return x.a === a && T(x);
        }).sort(function (p, q) {
          return p.s < q.s ? -1 : 1;
        }),
      };
    })
    .filter(function (o) {
      return o.c.length;
    })
    .sort(function (p, q) {
      return p.c.length - q.c.length || (p.c[0].s < q.c[0].s ? -1 : 1);
    })
    .forEach(function (o) {
      var f = o.c.filter(function (x) {
        return !chosen.some(function (z) {
          return ov(x, z);
        });
      })[0];
      if (f) {
        chosen.push(f);
        pick[f.id] = 'auto';
      } else
        stuck.push({
          a: o.a,
          opts: o.c,
          by: o.c.map(function (x) {
            return chosen.filter(function (z) {
              return ov(x, z);
            });
          }),
        });
    });
  var pairs = [];
  for (var i = 0; i < exp.length; i++)
    for (var j = i + 1; j < exp.length; j++) {
      if (exp[i].a !== exp[j].a && ov(exp[i], exp[j])) pairs.push([exp[i], exp[j]]);
    }
  return { pick: pick, chosen: chosen, stuck: stuck, pairs: pairs, ov: ov };
};
