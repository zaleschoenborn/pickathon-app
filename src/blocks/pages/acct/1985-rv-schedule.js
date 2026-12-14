/* rv-schedule: the values the Schedule template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('schedule', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['schedule'] = function (C) {
  'use strict';
  var d = C.d,
    out = C.out,
    self = C.self;
  out.schedKick = 'Pickathon 2027 \u00b7 ' + String(out.whenLine || '').replace(/,\s*\d{4}$/, '');
  out.schedLastK = (function () {
    try {
      var D = (d && d.days) || [],
        f = D[0],
        l = D[D.length - 1],
        m = function (x) {
          var q = String(x.f || '').split(', ')[1] || '';
          return q.replace('July ', 'Jul ').replace('August ', 'Aug ');
        };
      return (
        'Pickathon ' +
        String(f.id).slice(0, 4) +
        ' \u00b7 ' +
        m(f) +
        ' \u2013 ' +
        m(l).replace(/^(\w+) /, function (z, mo) {
          return m(f).indexOf(mo) === 0 ? '' : z;
        })
      );
    } catch (e) {
      return 'Last summer';
    }
  })();
  out.schedDoor = {
    search: function () {
      self.go('search');
    },
    years: function (e) {
      if (window.pkYearWall) {
        window.pkYearWall.open(e && e.currentTarget);
        return;
      }
      self.go('lineup');
    },
  };
};
/* rv-schedule: the values the Schedule template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('schedule2', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['schedule2'] = function (C) {
  'use strict';
  var SEA = C.SEA,
    chip = C.chip,
    d = C.d,
    hoodIdOf = C.hoodIdOf,
    ms = C.ms,
    nowMs = C.nowMs,
    openA0 = C.openA,
    // Dec 13 (planning_hub-360, Zale 17:39): a band tap opens the same pop-up as the 2027 Lineup page (the lineup player with the liner
    // notes up, window.__pkActOpen in 0730). An act with no promo video keeps the old artist sheet.
    openA = function (k) {
      var f = openA0(k);
      return function (e) {
        var n = (d.artists[k] || {}).n || k;
        if (window.__pkActOpen) {
          window.__pkActOpenMiss = function () { f(e); };
          if (window.__pkActOpen(n)) { if (e && e.preventDefault) e.preventDefault(); return; }
        }
        return f(e);
      };
    },
    openH = C.openH,
    out = C.out,
    phone = C.phone,
    sameNm = C.sameNm,
    self = C.self,
    st = C.st,
    stage = C.stage,
    stars = C.stars,
    t12 = C.t12;
  var PL = window.__pkPlan(d, stars),
    dayN2 = {};
  (d.days || []).forEach(function (x) {
    dayN2[x.id] = x.n;
  });
  var whenS = function (x) {
      return (dayN2[x.d] || '') + ' ' + t12(x.s);
    },
    stN2 = function (x) {
      return (stage[x.st] || {}).n || '';
    },
    aN = function (k) {
      return (d.artists[k] || {}).n || k;
    };
  var saveS = function (fn) {
    var s2 = {};
    try {
      s2 =
        JSON.parse(window.localStorage.getItem(window.__pkSK()) || 'null') || Object.assign({}, self.state.stars || {});
    } catch (e) {
      s2 = Object.assign({}, self.state.stars || {});
    }
    fn(s2);
    try {
      window.localStorage.setItem(window.__pkSK(), JSON.stringify(s2));
    } catch (e) {}
    self.setState({ stars: s2 });
  };
  var keepSet = function (x) {
    return function () {
      saveS(function (s2) {
        d.sets.forEach(function (y) {
          if (y.a === x.a) delete s2[y.id];
        });
        s2[x.id] = true;
        s2['a:' + x.a] = true;
      });
    };
  };
  var frOn = (SEA === 'sched' || SEA === 'fest') && (st.friendPicks || []).length > 0,
    frWho = st.friendWho || '',
    frSet = {},
    frN = 0,
    frBoth = 0;
  if (frOn) {
    (st.friendPicks || []).forEach(function (id) {
      var ak = /^A_/.test(id) ? id.slice(2) : null;
      d.sets.forEach(function (y) {
        if (ak ? y.a === ak : String(y.id) === String(id)) frSet[y.id] = 1;
      });
    });
    Object.keys(frSet).forEach(function (id) {
      frN++;
      if (PL.pick[id]) frBoth++;
    });
    if (!frN) frOn = false;
  }
  var frI = (frWho.trim().charAt(0) || '\u2022').toUpperCase(),
    frNm = frWho || 'A friend',
    frPos = frWho ? frWho + '\u2019s' : 'Your friend\u2019s';
  var schRow = function (x) {
    var w = PL.pick[x.id] || 'off',
      nm = aN(x.a),
      at = whenS(x) + ' at ' + stN2(x);
    return {
      fr: !!frSet[x.id],
      frI: frI,
      frB: frSet[x.id] && w !== 'off' ? 'true' : 'false',
      frL: frSet[x.id]
        ? w !== 'off'
          ? 'You and ' + (frWho || 'your friend') + ' both picked this'
          : frNm + ' picked this'
        : '',
      st: w,
      on: w === 'mine' ? 'true' : w === 'auto' ? 'mixed' : 'false',
      icon: w === 'off' ? '☆' : '★',
      btn: '',
      label:
        w === 'mine'
          ? 'Remove ' + nm + ', ' + at + ', from your plan'
          : w === 'auto'
            ? nm + ', ' + at + ', is in your plan, picked for you. Keep this set'
            : 'Star ' + nm + ', ' + at,
      toggle: function () {
        saveS(function (s2) {
          if (w === 'mine') {
            delete s2[x.id];
            if (
              !d.sets.some(function (y) {
                return y.a === x.a && y.id !== x.id && s2[y.id];
              })
            )
              delete s2['a:' + x.a];
          } else {
            s2[x.id] = true;
            s2['a:' + x.a] = true;
          }
        });
      },
    };
  };
  out.bmw = { show: false };
  out.clash = (function () {
    var L = [];
    PL.stuck.forEach(function (o) {
      var by = [];
      o.by.forEach(function (g) {
        g.forEach(function (z) {
          if (by.indexOf(z.a) < 0) by.push(z.a);
        });
      });
      var days = [];
      o.opts.forEach(function (x) {
        if (days.indexOf(dayN2[x.d]) < 0) days.push(dayN2[x.d]);
      });
      var lead =
        o.opts.length === 1
          ? aN(o.a) + '’s set overlaps '
          : (o.opts.length === 2 ? 'Both ' : 'All ' + o.opts.length + ' ') +
            (days.length === 1 ? days[0] + ' ' : '') +
            aN(o.a) +
            ' sets overlap ';
      L.push({
        text:
          (o.opts.length === 1
            ? aN(o.a) + '’s set clashes: '
            : (o.opts.length === 2 ? 'Both ' : 'All ' + o.opts.length + ' ') + aN(o.a) + ' sets clash: ') +
          o.opts
            .map(function (x, i) {
              return (
                whenS(x) +
                ' with ' +
                o.by[i]
                  .map(function (z) {
                    return aN(z.a);
                  })
                  .join(', ')
              );
            })
            .join('; ') +
          '. Pick one.',
        fixes: o.opts
          .map(function (x) {
            return { label: aN(o.a) + ' · ' + whenS(x) + ', ' + stN2(x), go: keepSet(x) };
          })
          .concat([
            {
              label: 'Skip ' + aN(o.a),
              go: function () {
                saveS(function (s2) {
                  delete s2['a:' + o.a];
                });
              },
            },
          ]),
      });
    });
    PL.pairs.forEach(function (pq) {
      var fixes = [];
      pq.forEach(function (x) {
        var alt = d.sets.filter(function (y) {
          return (
            y.a === x.a &&
            y.id !== x.id &&
            y.s &&
            y.e &&
            !PL.chosen.some(function (z) {
              return z.id !== x.id && PL.ov(y, z);
            })
          );
        })[0];
        if (alt)
          fixes.push({
            label: 'Catch ' + aN(x.a) + ' ' + whenS(alt) + ' at ' + stN2(alt) + ' instead',
            go: keepSet(alt),
          });
      });
      L.push({
        text:
          aN(pq[0].a) +
          ' (' +
          whenS(pq[0]) +
          ', ' +
          stN2(pq[0]) +
          ') overlaps ' +
          aN(pq[1].a) +
          ' (' +
          whenS(pq[1]) +
          ', ' +
          stN2(pq[1]) +
          ').',
        fixes: fixes,
      });
    });
    return {
      has: L.length > 0,
      list: L.slice(0, 3).map(function (c) {
        return Object.assign(c, { hasFix: c.fixes.length > 0, noFix: !c.fixes.length });
      }),
      more: L.length > 3 ? '+ ' + (L.length - 3) + ' more overlaps in your plan' : '',
    };
  })();
  var F = [
    ['all', 'All'],
    ['music', 'Music'],
    ['djs', 'DJs'],
    ['family', 'Family'],
    ['wellness', 'Wellness'],
    ['comedy', 'Comedy'],
    ['literary', 'Literary'],
    ['curation', 'Curation'],
    ['starred', '★ Your plan'],
  ];
  if (frOn) F.push(['friend', frPos + ' plan']);
  else if (st.schedF === 'friend') st.schedF = 'all';
  out.sched = {
    chips: F.map(function (f) {
      return {
        label: f[1],
        on: f[0] === st.schedF ? 'true' : 'false',
        style: chip(f[0] === st.schedF),
        pick: function () {
          self.setState({ schedF: f[0] });
        },
      };
    }),
    grid: !phone,
    list: phone,
    items: [],
    cols: [],
    rows: [],
    gridCols: '',
    minW: '',
    empty: false,
  };
  var pass = function (s) {
    return (
      s.d === st.day &&
      (st.schedF === 'all' ||
        (st.schedF === 'starred' ? !!PL.pick[s.id] : st.schedF === 'friend' ? !!frSet[s.id] : s.l === st.schedF))
    );
  };
  (function () {
    var S = out.sched,
      planIds = Object.keys(PL.pick),
      live = SEA === 'sched' || SEA === 'fest';
    var raw = (st.friendPicks || []).slice(),
      saved = st.friends || {},
      key = frWho || '',
      same = function (a, b) {
        return a && b && a.length === b.length && a.slice().sort().join(',') === b.slice().sort().join(',');
      };
    var isSaved =
      frOn &&
      Object.keys(saved).some(function (nm) {
        return same(saved[nm], raw);
      });
    S.frShow = frOn;
    S.frK = frPos + ' plan';
    S.frLine =
      frN +
      (frN === 1 ? ' set' : ' sets') +
      ' \u00b7 ' +
      (frBoth ? frBoth + ' in common with yours' : 'none in common with yours yet') +
      '. Star any set to add it to your plan.';
    S.frCanKeep = frOn && !isSaved;
    S.frSaved = isSaved;
    S.frKeepLabel = 'Save ' + (frWho ? frWho + '\u2019s' : 'this') + ' plan';
    S.frKeep = function () {
      var nm = key || 'Friend ' + (Object.keys(self.state.friends || {}).length + 1);
      var f = Object.assign({}, self.state.friends || {});
      f[nm] = raw;
      try {
        window.localStorage.setItem('pk-friends', JSON.stringify(f));
      } catch (e) {}
      self.setState({ friends: f, friendWho: nm });
    };
    S.frClose = function () {
      self.setState({ friendPicks: null, schedF: self.state.schedF === 'friend' ? 'all' : self.state.schedF });
    };
    var shBase =
      typeof window !== 'undefined' && /github\.io|localhost|127\.0\.0\.1/.test(window.location.host)
        ? window.location.origin + window.location.pathname
        : 'https://pickathon.com/my/';
    var url =
      shBase + '#picks=' + planIds.join(',') + (st.myName ? '&who=' + encodeURIComponent(st.myName) : '') + '&on=grid';
    var names = planIds
      .map(function (id) {
        var x = d.sets.filter(function (y) {
          return String(y.id) === String(id);
        })[0];
        return x ? aN(x.a) : '';
      })
      .filter(function (v, i, a) {
        return v && a.indexOf(v) === i;
      });
    var txt =
      'My Pickathon plan (' +
      planIds.length +
      (planIds.length === 1 ? ' set' : ' sets') +
      '): ' +
      names.slice(0, 6).join(', ') +
      (names.length > 6 ? ' and more' : '');
    S.shShow = live && planIds.length > 0 && !frOn;
    S.shLabel = 'Share my plan';
    S.shToastOn = !!st.schShT;
    S.shToast = st.schShT || '';
    S.shGo = function () {
      try {
        if (navigator.share) {
          navigator.share({ title: 'My Pickathon plan', text: txt, url: url }).catch(function () {});
          return;
        }
      } catch (e) {}
      var done = function (m) {
        self.setState({ schShT: m });
        setTimeout(function () {
          self.setState({ schShT: '' });
        }, 6000);
      };
      try {
        navigator.clipboard.writeText(url).then(
          function () {
            done(
              st.myName
                ? 'Link copied. Paste it into a message.'
                : 'Link copied. Add your first name in My Pickathon so friends know whose plan it is.'
            );
          },
          function () {
            self.setState({ shareOpen: true, copied: false });
            self.go('mine');
          }
        );
      } catch (e) {
        self.setState({ shareOpen: true, copied: false });
        self.go('mine');
      }
    };
  })();
  var daySets = d.sets.filter(pass);
  var byT = st.schedBy === 'time';
  out.sched.grid = false;
  out.sched.list = byT;
  out.sched.byTime = byT;
  out.sched.byStage = false;
  out.sched.sgOn = !byT;
  out.sched.modeBtns = [
    ['grid', 'Grid'],
    ['time', 'List'],
  ].map(function (m) {
    var on = (m[0] === 'time') === byT;
    return {
      label: m[1],
      on: on ? 'true' : 'false',
      pick: function () {
        self.setState({ schedBy: m[0] });
      },
      style: '',
    };
  });
  (function () {
    var rows = [],
      last = '',
      earlyN = 0,
      dsT = daySets;
    if (SEA === 'fest' && !st.schedEarly) {
      dsT = daySets.filter(function (s) {
        return ms(s.e) > nowMs;
      });
      earlyN = daySets.length - dsT.length;
    }
    out.sched.hasEarly = earlyN > 0;
    out.sched.earlyLabel = 'Show ' + earlyN + ' earlier sets today ↑';
    out.sched.showEarly = function () {
      self.setState({ schedEarly: true });
    };
    dsT
      .slice()
      .sort(function (p, q) {
        return p.s < q.s ? -1 : p.s > q.s ? 1 : 0;
      })
      .forEach(function (s) {
        var hr = t12(s.s.slice(0, 13) + ':00');
        if (hr !== last) {
          rows.push({ isHour: true, isSet: false, hour: hr });
          last = hr;
        }
        var h = d.hoods[hoodIdOf(s)] || { n: '' };
        var sn = (stage[s.st] || {}).n || '';
        rows.push(
          Object.assign(schRow(s), {
            isHour: false,
            isSet: true,
            name: (d.artists[s.a] || {}).n || s.a,
            where: sn + (sameNm(sn, h.n) ? '' : ' · ' + h.n),
            time: t12(s.s) + '–' + t12(s.e),
            open: openA(s.a),
          })
        );
      });
    out.sched.items = rows;
  })();
  window.__pkSG = {
    v: (window.__pkSG ? window.__pkSG.v : 0) + 1,
    phone: !!phone,
    day: st.day,
    fest: SEA === 'fest',
    nowMs: nowMs,
    empty: !daySets.length,
    sets: daySets.map(function (s) {
      var r0 = schRow(s),
        hk = hoodIdOf(s);
      return {
        id: s.id,
        n: (d.artists[s.a] || {}).n || s.a,
        s: s.s,
        e: s.e,
        l: s.l,
        hk: hk,
        w: r0.st,
        label: r0.label,
        tog: r0.toggle,
        open: openA(s.a),
      };
    }),
    hoods: (function () {
      var o = {};
      Object.keys(d.hoods).forEach(function (k) {
        o[k] = d.hoods[k].n;
      });
      return o;
    })(),
    openH: function (k) {
      openH(k)();
    },
  };
  setTimeout(function () {
    if (window.__pkSGlater) window.__pkSGlater();
  }, 0);
};

/* Same helper as in 0730 (the player group loads on demand, the Schedule's group is already here when a band is tapped). */
/* Dec 13 (planning_hub-360, Zale 17:39): one artist pop-up everywhere. window.__pkActOpen(name) opens the same lineup player as the 2027
   Lineup page (the lineup as a show, each act an episode, promo videos) on that act with the liner notes up. The list comes from
   lx/lu27_list.json (written by season_page.py). An act with no promo video returns false, so the caller keeps its own fallback. */
(function () {
  var L = null, P = null;
  function load() {
    if (L) return Promise.resolve(L);
    if (!P) P = fetch('lx/lu27_list.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { L = j || []; return L; }).catch(function () { L = []; return L; });
    return P;
  }
  if (window.__pkActOpen) return;   // the player group defines the same helper; first one wins
  window.__pkActOpen = function (name) {
    if (!window.__pkRadio) return false;
    var n = String(name || '').trim();
    if (L) return go(L);
    load().then(function (l) { if (!go(l) && window.__pkActOpenMiss) window.__pkActOpenMiss(n); });
    return true;
    function go(l) {
      var i0 = -1; l.forEach(function (x, i) { if (i0 < 0 && x.a === n) i0 = i; });
      if (i0 < 0) return false;
      var list = l.map(function (x) { return { u: x.u, c: x.a + ' · Promo', k: null, a: x.a, s: 'Promo', y: x.y || '', th: x.th, po: x.po }; });
      window.__pkRadio(list, 'The 2027 Lineup', true, null, { key: 'lu27', show: 'The 2027 Lineup', y: '2027', episodes: list.length, seasons: 1, line: '', h: '', r: '', icon: '', cover: '', chan: false, link: null, openLiner: true }, i0);
      return true;
    }
  };
  if ('requestIdleCallback' in window) requestIdleCallback(function () { if (/schedule|lineup/.test(location.hash)) load(); });
})();
