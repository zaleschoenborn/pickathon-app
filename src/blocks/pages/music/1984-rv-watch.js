/* rv-watch: the values the Watch template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('watch', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['watch'] = function (C) {
  'use strict';
  var VIDS = C.VIDS,
    archAll = C.archAll,
    out = C.out,
    self = C.self,
    st = C.st,
    vRange = C.vRange,
    vYT = C.vYT;
  (function () {
    /* Watch (Zale, Nov 13): summer first. Year chip + one stage chip, a big lead clip (top class rank), single songs one per artist first, full sets last. */
    var nk = function (x) {
      return String(x || '')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/^the\s+/, '')
        .replace(/[^a-z0-9]/g, '');
    };
    var isFull = function (v) {
      return v.f === 1 || !!v.cad || !!v.cur;
    };
    var vids = VIDS.filter(function (v) {
      return !v.nonact && v.y;
    });
    var yrsAll = [];
    vids.forEach(function (v) {
      if (yrsAll.indexOf(v.y) < 0) yrsAll.push(v.y);
    });
    yrsAll.sort(function (a, b) {
      return b - a;
    });
    var nSing = {};
    vids.forEach(function (v) {
      if (!isFull(v)) nSing[v.y] = (nSing[v.y] || 0) + 1;
    });
    var Y = 0;
    if (st.watchY) {
      var rg = vRange(String(st.watchY));
      Y =
        yrsAll.filter(function (y) {
          return y >= rg[0] && y <= rg[1];
        })[0] || 0;
    }
    if (!Y)
      Y =
        yrsAll.filter(function (y) {
          return (nSing[y] || 0) >= 6;
        })[0] ||
        yrsAll[0] ||
        0;
    var inY = vids.filter(function (v) {
      return v.y === Y;
    });
    var vCount = {};
    inY.forEach(function (v) {
      if (v.vn) vCount[v.vn] = (vCount[v.vn] || 0) + 1;
    });
    var V = st.watchV && vCount[st.watchV] ? st.watchV : '';
    var RKI = {};
    try {
      archAll()
        .filter(function (a) {
          return a.cat === 'music';
        })
        .sort(function (a, b) {
          var ka = { m: a.m, k: a.dc ? 'deep' : a.leg ? 'leg' : 'disc', c: a.cf, n: a.n },
            kb = { m: b.m, k: b.dc ? 'deep' : b.leg ? 'leg' : 'disc', c: b.cf, n: b.n };
          return (window.pkRankCmp ? window.pkRankCmp(ka, kb) : 0) || a.rank - b.rank;
        })
        .forEach(function (a, i) {
          var k = nk(a.n);
          if (!(k in RKI)) RKI[k] = i;
        });
    } catch (e) {}
    var byRank = function (L) {
      return L.map(function (v, i) {
        return { v: v, i: i, r: nk(v.a) in RKI ? RKI[nk(v.a)] : 99999 };
      })
        .sort(function (a, b) {
          return a.r - b.r || a.i - b.i;
        })
        .map(function (o) {
          return o.v;
        });
    };
    var pool = inY.filter(function (v) {
      return !V || v.vn === V;
    });
    var sing = byRank(
        pool.filter(function (v) {
          return !isFull(v);
        })
      ),
      fulls = byRank(pool.filter(isFull));
    var seenA = {},
      first = [],
      rest = [];
    sing.forEach(function (v) {
      var k = nk(v.a);
      (seenA[k] ? rest : first).push(v);
      seenA[k] = 1;
    });
    var order = first.concat(rest);
    var leadV = order[0] || fulls[0] || null;
    if (leadV && !order[0]) fulls = fulls.slice(1);
    var N = st.watchN || 24,
      NF = st.watchNF || 8;
    var tile = function (v) {
      var o = vYT(v);
      return {
        th: o.th,
        big: o.thBig,
        a: v.a,
        s: o.s || (isFull(v) ? 'Full set' : ''),
        w: (v.vn ? v.vn + ' · ' : '') + 'Pickathon ' + v.y,
        label: 'Play ' + v.a + (o.s ? ', ' + o.s : ''),
        play: function (e) {
          try {
            if (e && e.preventDefault) e.preventDefault();
          } catch (er) {}
          if (window.__pkRadio) window.__pkRadio([{ u: o.u, a: v.a, y: String(v.y), s: o.s }], '');
        },
      };
    };
    var gridAll = order.slice(1),
      grid = gridAll.slice(0, N),
      fl = fulls.slice(0, NF);
    var setSheet = function (s) {
      return function () {
        self.setState({ watchSh: s });
      };
    };
    var sh = st.watchSh === 'y' || st.watchSh === 'v' ? st.watchSh : '';
    var chips =
      sh === 'y'
        ? yrsAll.map(function (y) {
            return {
              l: String(y),
              n: String(
                (nSing[y] || 0) +
                  vids.filter(function (v) {
                    return v.y === y && isFull(v);
                  }).length
              ),
              on: y === Y ? 'true' : 'false',
              pick: function () {
                self.setState({ watchY: String(y), watchV: '', watchN: 24, watchNF: 8, watchSh: '' });
              },
            };
          })
        : [
            {
              l: 'All stages',
              n: String(inY.length),
              on: !V ? 'true' : 'false',
              pick: function () {
                self.setState({ watchV: '', watchN: 24, watchNF: 8, watchSh: '' });
              },
            },
          ].concat(
            Object.keys(vCount)
              .sort(function (a, b) {
                return vCount[b] - vCount[a] || (a < b ? -1 : 1);
              })
              .map(function (n) {
                return {
                  l: n,
                  n: String(vCount[n]),
                  on: V === n ? 'true' : 'false',
                  pick: function () {
                    self.setState({ watchV: n, watchN: 24, watchNF: 8, watchSh: '' });
                  },
                };
              })
          );
    var prevY = yrsAll.filter(function (y) {
      return y < Y;
    })[0];
    var toTop = function () {
      try {
        var m = document.querySelector('main');
        (m && m.scrollHeight > m.clientHeight + 50 ? m : window).scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) {}
    };
    out.watch = {
      y: String(Y),
      yL: String(Y),
      vL: V || 'All stages',
      vOn: V ? 'true' : 'false',
      openY: setSheet('y'),
      openV: setSheet('v'),
      closeSheet: setSheet(''),
      sheetOpen: !!sh,
      sheetT: sh === 'y' ? 'Summer' : 'Stage',
      chips: chips,
      hasLead: !!leadV,
      lead: leadV ? tile(leadV) : {},
      grid: grid.map(tile),
      hasGrid: grid.length > 0,
      hasMore: gridAll.length > N,
      moreL: 'Show more (' + (gridAll.length - N) + ' left)',
      more: function () {
        self.setState({ watchN: N + 24 });
      },
      fulls: fl.map(tile),
      hasFulls: fl.length > 0,
      hasMoreF: fulls.length > NF,
      moreFL: 'Show more full sets (' + (fulls.length - NF) + ' left)',
      moreF: function () {
        self.setState({ watchNF: NF + 8 });
      },
      none: !leadV,
      clearV: function () {
        self.setState({ watchV: '' });
      },
      goDisc: function () {
        self.setState({ archLead: null, archG: '', luYear: 'disc', luArch: true, lineup: 'music' });
        self.go('lineup', { keepArch: true });
      },
      hasPrev: !!prevY,
      prevL: prevY ? 'Watch ' + prevY + ' →' : '',
      goPrev: function () {
        self.setState({ watchY: String(prevY), watchV: '', watchN: 24, watchNF: 8 });
        toTop();
      },
    };
  })();
};
