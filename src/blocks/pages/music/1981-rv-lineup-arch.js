/* rv-lineupArch: the values the Lineup archive cards template reads, computed only while that page is open (Site Build, Dec 8 2026, code split step 3).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('lineupArch', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['lineupArch'] = function (C) {
  'use strict';
  var FY1 = C.FY1,
    R = C.R,
    SEA = C.SEA,
    VMTH = C.VMTH,
    YTTH = C.YTTH,
    archAll = C.archAll,
    d = C.d,
    goPastY = C.goPastY,
    hyOf = C.hyOf,
    isDiscA = C.isDiscA,
    nav = C.nav,
    nmKg = C.nmKg,
    openA = C.openA,
    openYear = C.openYear,
    out = C.out,
    phone = C.phone,
    self = C.self,
    shufS = C.shufS,
    st = C.st;
  out.luTease = (function () {
    var on = R === 'lineup' && SEA === 'off' && !st.luArch && ['food', 'beverages', 'craft'].indexOf(st.lineup) < 0;
    return {
      show: on,
      hideGrid: on,
      wall: (window.pkYearWall && window.pkYearWall.tileData
        ? [
            2026, 2025, 2024, 2023, 2022, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012, 2011, 2010, 2009, 2008, 2007,
            2006, 2005, 2004, 2003, 2002, 2001, 2000, 1999,
          ]
        : []
      ).map(function (y) {
        var T = window.pkYearWall.tileData(y);
        T.go = function () {
          self.go('past', { y: String(y) });
        };
        return T;
      }),
      head: 'Leave your email and we\u2019ll send the 2027 lineup the day it posts.',
      /* QA M10: the same Remind me sheet as the Tickets line (email only) */ remind: function () {
        try {
          if (window.__pkHome2 && window.__pkHome2.remind) {
            window.__pkHome2.remind();
            return;
          }
        } catch (e) {}
        self.go('tickets');
      },
      sub: '60+ acts on hand-built stages, most playing twice. Be first to hear who.',
      goPast: function () {
        self.setState({
          archLead: null,
          archT: null,
          archC: null,
          archY: '',
          luYear: 'disc',
          luArch: true,
          lineup: 'music',
        });
        self.go('lineup', { keepArch: true });
      },
      goDisc: function () {
        self.setState({
          archLead: self._pickLead || self._featLead || null,
          luYear: 'disc',
          luArch: true,
          lineup: 'music',
        });
        self.go('lineup', { keepArch: true });
      },
    };
  })();
  out.arch = (function () {
    var v = st.luYear;
    if (R !== 'lineup' || (v !== 'disc' && v !== 'leg' && v !== 'deep')) return { items: [] };
    /* Archive proof wall (Zale, Nov 13): music acts only, three classes, one genre picker, ranked biggest first, one single song per ring */
    var all = archAll().filter(function (a) {
      return a.cat === 'music' && a.vu;
    }); /* Zale Nov 19: only acts with a video show */
    var T = v === 'leg' ? { leg: 1 } : v === 'deep' ? { deep: 1 } : { disc: 1 };
    var GLB = { hiphop: 'Hip-hop', dj: 'DJ' },
      gLab = function (k) {
        return GLB[k] || (k ? String(k).charAt(0).toUpperCase() + String(k).slice(1) : '');
      };
    /* Zale, Nov 13: an act shows under every class it holds in any year (archCT ks: ['disc','leg',...]); without ks, the one class it has today */
    var has = function (a, k) {
      if (a.ks && a.ks.length) return a.ks.indexOf(k) >= 0;
      return k === 'deep' ? !!a.dc : k === 'leg' ? !a.dc && !!a.leg : isDiscA(a);
    };
    var CK = v === 'leg' ? 'leg' : v === 'deep' ? 'deep' : 'disc';
    var inCls = function (a) {
      return has(a, CK);
    };
    var G = st.archG || '';
    var LEADN = st.archLead;
    if (G && LEADN) {
      var la = all.filter(function (a) {
        return a.n === LEADN;
      })[0];
      if (la && la.g !== G) G = '';
    }
    var NCf = function (arr) {
      return {
        disc: arr.filter(function (a) {
          return has(a, 'disc');
        }).length,
        leg: arr.filter(function (a) {
          return has(a, 'leg');
        }).length,
        deep: arr.filter(function (a) {
          return has(a, 'deep');
        }).length,
      };
    };
    var NC = NCf(
      G
        ? all.filter(function (a) {
            return a.g === G;
          })
        : all
    );
    var types = [
      ['disc', 'Discoveries'],
      ['leg', 'Legends'],
      ['deep', 'Deep cuts'],
    ].map(function (t) {
      var on = !!T[t[0]];
      return {
        label: t[1],
        n: String(NC[t[0]]),
        on: on ? 'true' : 'false',
        pick: function () {
          self.setState({ luYear: t[0] });
        },
      };
    });
    var items = all.filter(function (a) {
      return inCls(a) && (!G || a.g === G);
    });
    var FULLV =
      self._fullV ||
      (self._fullV = (function () {
        var F = {};
        ((d && d.videos) || []).forEach(function (v) {
          if (!v) return;
          var full =
            v.f === 1 ||
            (v.t && v.t >= 25) ||
            /full set/i.test(v.s || '') ||
            /^[^@|()]+-[A-Za-z .&']+-(19|20)\d\d$/.test(String(v.s || '').trim());
          if (full) {
            if (v.id) F[String(v.id).replace(/^vm/, '')] = 1;
            if (v.vm) F[String(v.vm)] = 1;
          }
        });
        return F;
      })());
    var isFullU = function (u) {
      if (!u) return false;
      var m =
        String(u).match(/(?:youtu\.be\/|[?&]v=|\/embed\/)([\w-]{11})/) ||
        String(u).match(/vimeo\.com\/(?:video\/)?(\d+)/);
      return !!(m && FULLV[m[1]]);
    };
    var SH = {};
    shufS(items.slice(), 'arch').forEach(function (a, i) {
      SH[a.n] = i;
    });
    var RKO = function (a) {
      return { m: a.m, k: CK, c: a.cf, n: a.n };
    };
    items.sort(function (a, b) {
      return (
        (window.pkRankCmp ? window.pkRankCmp(RKO(a), RKO(b)) : 0) ||
        (b.vu || b.img ? 1 : 0) - (a.vu || a.img ? 1 : 0) ||
        a.rank - b.rank ||
        SH[a.n] - SH[b.n]
      );
    });
    if (LEADN) {
      var li = items
        .map(function (a) {
          return a.n;
        })
        .indexOf(LEADN);
      if (li < 0) {
        var nk = window.__pkNK;
        li = items
          .map(function (a) {
            return nk(a.n);
          })
          .indexOf(nk(LEADN));
      }
      if (li > 0) items.unshift(items.splice(li, 1)[0]);
    }
    var kindL = T.deep ? 'Deep cut' : T.leg ? 'Legend' : 'Discovery';
    var wcard = function (a) {
      var hv = !!a.vu && !isFullU(a.vu);
      var im = a.img || (a.vu ? YTTH(a.vu) || VMTH(a.vu) : '');
      var fy = String(FY1(a.years, a.yr));
      var y1 = String(
        Math.min.apply(
          null,
          (a.years || [])
            .map(Number)
            .filter(Boolean)
            .concat([+a.yr || 9999])
        )
      );
      return {
        n: a.n,
        k: kindL,
        nc:
          Math.max.apply(
            null,
            String(a.n || '')
              .split(/\s+/)
              .map(function (w) {
                return w.length;
              })
          ) > 10
            ? 'pk-aw-lg'
            : '',
        g: gLab(a.g) || '',
        fy: 'Pickathon ' + fy,
        yr: fy,
        img: im,
        hasImg: !!im,
        noImg: !im,
        ring: hv,
        ringL: 'Play ' + a.n,
        act: function (e) {
          var t = e && e.target;
          if (hv && t && t.closest && t.closest('.pk-aw-ring')) {
            try {
              e.preventDefault();
              e.stopPropagation();
            } catch (er) {}
            var ym = String(a.vt || '').match(/(19|20)\d\d/);
            if (window.__pkRadio) window.__pkRadio([{ u: a.vu, a: a.n, y: a.ext ? '' : ym ? ym[0] : fy }], '');
            return;
          }
          self.go('act', { n: a.n, y: y1 !== '9999' ? y1 : fy });
        },
      };
    };
    var cards = items.map(wcard);
    var tl = T.deep ? 'deep cuts' : T.leg ? 'legends' : 'discoveries';
    var gc = {};
    all.filter(inCls).forEach(function (a) {
      if (a.g) gc[a.g] = (gc[a.g] || 0) + 1;
    });
    var gKeys = Object.keys(gc).sort(function (x, y) {
      return gc[y] - gc[x] || (gLab(x) < gLab(y) ? -1 : 1);
    });
    var pickG = function (k) {
      return function () {
        self.setState({ archG: k, archGO: false });
      };
    };
    var gChips = [
      { l: 'All genres', n: String(all.filter(inCls).length), on: !G ? 'true' : 'false', pick: pickG('') },
    ].concat(
      gKeys.map(function (k) {
        return { l: gLab(k), n: String(gc[k]), on: G === k ? 'true' : 'false', pick: pickG(k) };
      })
    );
    if (G && !gc[G]) gChips.push({ l: gLab(G), n: '0', on: 'true', pick: pickG(G) });
    var LEDE =
      v === 'deep'
        ? 'The ones people who know still talk about.'
        : v === 'leg'
          ? 'Already legends in their world when they came to the farm.'
          : 'They played the farm in small rooms. Look how big they got.';
    return {
      total: String(items.length),
      items: cards,
      types: types,
      none: !cards.length,
      noneL: 'No ' + gLab(G).toLowerCase() + ' ' + tl + ' yet.',
      gL: G ? gLab(G) : 'All genres',
      gOn: G ? 'true' : 'false',
      gOpen: !!st.archGO,
      openG: function () {
        self.setState({ archGO: true });
      },
      closeG: function () {
        self.setState({ archGO: false });
      },
      gChips: gChips,
      clearG: function () {
        self.setState({ archG: '' });
      },
      lead: LEDE,
      endK: 'That’s all ' + items.length + (G ? ' ' + gLab(G).toLowerCase() : '') + ' ' + tl,
      goTix: nav('tickets'),
      goWatch: nav('watch'),
      goPast: nav('past'),
    };
  })();
  out.ly = (function () {
    if (R !== 'lineup' || !d.past) return { show: false, noShow: true, cur: true, curGrid: true, past: false };
    var curY = '2027';
    var arch = !!st.luArch;
    var Ys = d.past.years.filter(function (y) {
      return y.y !== curY && ((y.all || []).length || (y.names || []).length);
    });
    var isView = st.luYear === 'disc' || st.luYear === 'leg' || st.luYear === 'deep';
    var sel =
      st.luYear &&
      st.luYear !== curY &&
      Ys.some(function (y) {
        return y.y === st.luYear;
      })
        ? st.luYear
        : '';
    var chipSt = function (on) {
      return (
        'flex: none; min-height: 40px; padding: 0 14px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; ' +
        (on
          ? 'background: #F2EDE3; color: #12160F; border: 1px solid #F2EDE3'
          : 'background: transparent; color: #F2EDE3; border: 1px solid #4A5544')
      );
    };
    var lab = function (y) {
      return y === '1999–2009' ? 'Before 2010' : y === '2020–2021' ? '2020–21' : y;
    };
    var pick = function (y) {
      return function () {
        self.setState({ luYear: y, luArch: arch || !!y });
        try {
          scrollTo(0, 0);
        } catch (e) {}
        setTimeout(function () {
          try {
            var c = document.querySelector('[aria-label="Lineup year"] [aria-pressed="true"]');
            if (c) c.scrollIntoView({ inline: 'center', block: 'nearest' });
          } catch (e) {}
        }, 60);
      };
    };
    var chips = [
      { label: curY, on: sel || isView ? 'false' : 'true', style: chipSt(!sel && !isView), pick: pick('') },
    ].concat(
      Ys.map(function (y) {
        return { label: lab(y.y), on: sel === y.y ? 'true' : 'false', style: chipSt(sel === y.y), pick: openYear(y.y) };
      })
    );
    if (SEA === 'off')
      chips[0].pick = function () {
        self.setState({ luYear: '', luArch: false });
      };
    var views = [
      {
        label: '★ Discoveries',
        on: st.luYear === 'disc' ? 'true' : 'false',
        style: chipSt(st.luYear === 'disc'),
        pick: pick('disc'),
      },
      {
        label: '♛ Legends',
        on: st.luYear === 'leg' ? 'true' : 'false',
        style: chipSt(st.luYear === 'leg'),
        pick: pick('leg'),
      },
    ];
    var tease = SEA === 'off' && !arch && ['food', 'beverages', 'craft'].indexOf(st.lineup) < 0;
    chips.concat(views).forEach(function (c) {
      var f = c.pick;
      c.pick = function () {
        self.setState({ lyOpen: false });
        f();
      };
    });
    var lyA = !!st.lyOpen;
    var out0 = {
      open: lyA,
      openA: lyA ? 'true' : 'false',
      btnL: 'Another year',
      rowSt:
        'display: flex; gap: 6px; margin-bottom: 22px; ' +
        (phone
          ? 'flex-wrap: nowrap; overflow-x: auto; padding-bottom: 6px; scrollbar-width: none; margin-right: -16px'
          : 'flex-wrap: wrap'),
      showViews: false,
      noShow: !(['food', 'beverages', 'craft'].indexOf(st.lineup) < 0),
      tag: isView ? 'The Pickathon Archive' : 'The lineup, year by year',
      curL: isView ? 'Wait, they played here?' : lab(sel || curY),
      btnStyle:
        'display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border-radius: 999px; font: inherit; font-size: 15px; font-weight: 800; cursor: pointer; background: #F2EDE3; color: #12160F; border: 1px solid #F2EDE3',
      toggle: function (e) {
        /* B8: the year wall replaces the old chooser */ if (window.pkYearWall) {
          window.pkYearWall.open(e && e.currentTarget);
          return;
        }
        self.setState({ lyOpen: !lyA });
      },
      close: function () {
        self.setState({ lyOpen: false });
      },
      show: ['food', 'beverages', 'craft'].indexOf(st.lineup) < 0 && !tease,
      chips: chips,
      views: views,
      cur: !sel && !isView,
      curGrid: !sel && !isView && !tease,
      past: !!sel,
      isView: isView,
      notView: !isView,
      arch: arch,
    };
    if (!sel) return out0;
    var Y = Ys.filter(function (y) {
      return y.y === sel;
    })[0];
    var all = (Y.all && Y.all.length ? Y.all : Y.names).slice();
    var seen = {};
    all = all.filter(function (n) {
      var k = nmKg(n);
      if (seen[k]) return false;
      seen[k] = 1;
      return true;
    });
    var AK = {};
    Object.keys(d.artists).forEach(function (k) {
      AK[nmKg(d.artists[k].n)] = k;
    });
    out0.names = all.map(function (n) {
      var ys = hyOf(n).filter(function (y) {
        return y !== sel;
      });
      var k = AK[nmKg(n)];
      return {
        n: n,
        isA: !!k,
        noA: !k,
        go: k ? openA(k) : function () {},
        hasO: ys.length > 0,
        other: ys
          .slice()
          .reverse()
          .map(function (y) {
            return { y: lab(y), go: y === '2026' && SEA === 'off' ? pick('') : pick(y) };
          }),
      };
    });
    out0.note = Y.note || '';
    out0.hasNote = !!Y.note;
    out0.img = Y.img || '';
    out0.hasImg = !!Y.img;
    out0.cols = phone ? '1fr' : 'repeat(2, minmax(0, 1fr))';
    out0.count =
      all.length +
      ' acts on our list for ' +
      (sel === '1999–2009' ? 'the early years' : lab(sel)) +
      (out0.names.filter(function (x) {
        return x.hasO;
      }).length
        ? ' · ' +
          out0.names.filter(function (x) {
            return x.hasO;
          }).length +
          ' played other years too'
        : '');
    out0.goPast = goPastY(sel);
    out0.pastLabel = 'More from ' + lab(sel) + ': photos, videos and stories →';
    return out0;
  })();
};
