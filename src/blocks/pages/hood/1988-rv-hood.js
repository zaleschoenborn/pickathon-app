/* rv-hood: the values the Neighborhood page template reads, computed only while that page is open (Site Build, Dec 8 2026, code split step 3).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('hood', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['hood'] = function (C) {
  'use strict';
  var HB = C.HB,
    NBHM = C.NBHM,
    NBKD = C.NBKD,
    NBPG = C.NBPG,
    NBR = C.NBR,
    OFFMAP = C.OFFMAP,
    PILL = C.PILL,
    R = C.R,
    SEA = C.SEA,
    VIDS = C.VIDS,
    ZONES = C.ZONES,
    byArtist = C.byArtist,
    cur = C.cur,
    d = C.d,
    distance = C.distance,
    galOf = C.galOf,
    hoodIdOf = C.hoodIdOf,
    isMore = C.isMore,
    kindName = C.kindName,
    luName = C.luName,
    nav = C.nav,
    nmKg = C.nmKg,
    openA = C.openA,
    openH = C.openH,
    openP = C.openP,
    out = C.out,
    pad = C.pad,
    phone = C.phone,
    sCard = C.sCard,
    saleOpen = C.saleOpen,
    self = C.self,
    setRow = C.setRow,
    shufS = C.shufS,
    st = C.st,
    stage = C.stage,
    stories = C.stories,
    t12 = C.t12,
    toggleMore = C.toggleMore,
    vYT = C.vYT,
    walkMin = C.walkMin,
    whenOf = C.whenOf;
  /* Dec 11 (Site Build): The Trails has only a stub record (Home's xpTrails adds it, no story) and is drawn by places.js alone;
     skip this builder for any place without a story so it doesn't stop on the missing text. */
  if (R === 'hood' && d.hoods && d.hoods[cur.h] && d.hoods[cur.h].d) {
    out.hyr = (function () {
      try {
        var y = String(cur.y || ''),
          h = cur.h;
        if (!y || y === String(d.year || '')) return { show: false };
        var nk = window.__pkNK,
          seen = {};
        var rows = ((d.pastSched || {})[y] || []).filter(function (r) {
          if (r[3] !== h) return false;
          var q = r.slice(0, 5).join('|');
          if (seen[q]) return false;
          seen[q] = 1;
          return true;
        });
        if (!rows.length) return { show: false };
        var YB = (d.yearBill || {})[y] || [],
          page = {};
        YB.forEach(function (b) {
          page[nk(b.n)] = b.n;
        });
        var withA = {};
        var AS = (d.actSets || {})[y] || {};
        Object.keys(AS).forEach(function (k) {
          AS[k].forEach(function (r) {
            if (r[3] !== h) return;
            if (!page[k]) return;
            var q = r[0] + r[1] + nk(r[4]);
            (withA[q] = withA[q] || []).push(page[k]);
          });
        });
        var ORD = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon'],
          DL = { Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday', Mon: 'Monday' },
          days = [];
        rows.forEach(function (r) {
          if (r[0] && days.indexOf(r[0]) < 0) days.push(r[0]);
        });
        days.sort(function (a, b) {
          return ORD.indexOf(a) - ORD.indexOf(b);
        });
        var dSel = days.indexOf(st.hyrD) >= 0 ? st.hyrD : days[0];
        var tf = function (t) {
            if (!t) return '';
            var hh = +t.slice(0, 2),
              m = t.slice(3, 5);
            return (hh % 12 === 0 ? 12 : hh % 12) + (m === '00' ? '' : ':' + m) + (hh >= 12 ? ' p.m.' : ' a.m.');
          },
          LT = function (t) {
            return (+String(t).slice(0, 2) < 5 ? '3' : '1') + t;
          };
        var list = rows
          .filter(function (r) {
            return r[0] === dSel;
          })
          .sort(function (a, b) {
            return LT(a[1]) < LT(b[1]) ? -1 : LT(a[1]) > LT(b[1]) ? 1 : 0;
          });
        var HN = ((d.hoods || {})[h] || {}).n || h;
        try {
          var PYh = window.pkPY ? window.pkPY(d, y, h) : null;
          if (PYh && PYh.pl && PYh.pl.n) HN = PYh.pl.n;
        } catch (e) {} /* Years D: that year's name */
        return {
          show: true,
          title: 'Pickathon ' + y + ' at ' + HN,
          sub: rows.length + (rows.length === 1 ? ' set' : ' sets') + ' here that summer',
          back: function () {
            var pv = st.stack[st.stack.length - 2];
            if (pv && pv.r === 'past') self.back();
            else self.go('past', { y: y });
          },
          backL: 'Back to Pickathon ' + y,
          days: days.map(function (x) {
            return {
              l: DL[x] || x,
              on: x === dSel ? 'true' : 'false',
              pick: function () {
                self.setState({ hyrD: x });
              },
            };
          }),
          rows: list.map(function (r) {
            var nm = page[nk(r[4])],
              W = withA[r[0] + r[1] + nk(r[4])] || [];
            return {
              t: tf(r[1]),
              a: r[4],
              isA: !!nm,
              noA: !nm,
              go: function () {
                self.go('act', { n: nm, y: y });
              },
              hasW: W.length > 0 && !nm,
              w: W.map(function (n, i) {
                return {
                  n: n,
                  sep: i < W.length - 1 ? ', ' : '',
                  go: function () {
                    self.go('act', { n: n, y: y });
                  },
                };
              }),
            };
          }),
        };
      } catch (e) {
        return { show: false };
      }
    })();
    out.nh = (function () {
      try {
        var h = cur.h,
          P = (d.hoodProg || {})[h];
        if (!P || (cur.y && String(cur.y) !== String(d.year || ''))) return { show: false };
        var nk = window.__pkNK,
          AL = d.actAlias || {},
          HN = ((d.hoods || {})[h] || {}).n || h;
        var span = function (ys) {
          var a = ys.map(Number).sort(),
            runs = [],
            i0 = 0;
          for (var i = 1; i <= a.length; i++) {
            if (i === a.length || (a[i] !== a[i - 1] + 1 && !(a[i - 1] === 2019 && a[i] === 2022))) {
              runs.push(i - 1 - i0 >= 2 ? a[i0] + '–' + a[i - 1] : a.slice(i0, i).join(', '));
              i0 = i;
            }
          }
          return runs.join(', ');
        };
        var latest = function (n) {
          var ly = '';
          Object.keys(d.yearBill || {}).forEach(function (y) {
            if (
              (d.yearBill[y] || []).some(function (b) {
                return b.n === n;
              }) &&
              (!ly || +y > +ly)
            )
              ly = y;
          });
          return ly;
        };
        var goA = function (n) {
          return function () {
            self.go('act', { n: n, y: latest(n) });
          };
        };
        var KS = st.nhK && st.nhK[0] === h ? st.nhK[1] : '',
          kinds = P.kinds.map(function (k) {
            return k[0] === 'More to hear' ? ['Also played', k[1]] : k;
          }),
          kSel = kinds.some(function (k) {
            return k[0] === KS;
          })
            ? KS
            : (kinds[0] || [''])[0];
        var cur0 = (kinds.filter(function (k) {
            return k[0] === kSel;
          })[0] || ['', []])[1],
          all = st.nhAll === h + '|' + kSel,
          NSH = phone ? 6 : 12,
          shown = all ? cur0 : cur0.slice(0, NSH);
        var YB = d.yearBrand || {};
        var regs = (P.regs || []).map(function (r) {
          var ly = latest(r[2]) || String(r[1][r[1].length - 1]),
            b = YB[ly] || {};
          return {
            n: r[0],
            ys: r[1].length + ' summers · ' + span(r[1]),
            isA: !!r[2],
            noA: !r[2],
            go: r[2] ? goA(r[2]) : function () {},
            img: r[3] || '',
            hasImg: !!r[3],
            noImg: !r[3],
            badge: b.card || '',
            bg: b.paper || '#F2EDE3',
          };
        });
        // a day here: the schedule as it ran, any year on record
        var PS = d.pastSched || {},
          SKIP = /sign-?ups? begin|registration|check-?in\b|^tba\b|^tbd\b/i;
        var yrs = Object.keys(PS)
          .filter(function (y) {
            return (
              +y >= 2018 &&
              (PS[y] || []).some(function (r) {
                return r[3] === h;
              })
            );
          })
          .sort();
        var YS = st.nhY && st.nhY[0] === h && yrs.indexOf(st.nhY[1]) >= 0 ? st.nhY[1] : yrs[yrs.length - 1];
        var seen = {},
          rows = (PS[YS] || []).filter(function (r) {
            if (r[3] !== h || SKIP.test(r[4] || '')) return false;
            var q = r.slice(0, 5).join('|');
            if (seen[q]) return false;
            seen[q] = 1;
            return true;
          });
        var ORD = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon'],
          DL = { Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday', Mon: 'Monday' },
          days = [];
        rows.forEach(function (r) {
          if (r[0] && days.indexOf(r[0]) < 0) days.push(r[0]);
        });
        days.sort(function (a, b) {
          return ORD.indexOf(a) - ORD.indexOf(b);
        });
        var DS =
          st.nhD && st.nhD[0] === h + YS && days.indexOf(st.nhD[1]) >= 0
            ? st.nhD[1]
            : days.indexOf('Sat') >= 0
              ? 'Sat'
              : days[0];
        var page = {};
        ((d.yearBill || {})[YS] || []).forEach(function (b) {
          page[nk(b.n)] = b.n;
        });
        var pg = function (t) {
          var k = nk(t);
          return page[k] || page[AL[k]] || '';
        };
        var withA = {},
          AS = (d.actSets || {})[YS] || {};
        Object.keys(AS).forEach(function (k) {
          AS[k].forEach(function (r) {
            if (r[3] !== h || !page[k]) return;
            var q = r[0] + r[1] + nk(r[4]);
            (withA[q] = withA[q] || []).push(page[k]);
          });
        });
        var tf = function (t) {
            if (!t) return '';
            var hh = +t.slice(0, 2),
              m = t.slice(3, 5);
            return (hh % 12 === 0 ? 12 : hh % 12) + (m === '00' ? '' : ':' + m) + (hh >= 12 ? ' p.m.' : ' a.m.');
          },
          LT = function (t) {
            return (+String(t).slice(0, 2) < 5 ? '3' : '1') + t;
          };
        var list0 = rows
            .filter(function (r) {
              return r[0] === DS;
            })
            .sort(function (a, b) {
              return LT(a[1]) < LT(b[1]) ? -1 : LT(a[1]) > LT(b[1]) ? 1 : 0;
            }),
          dAll = st.nhDA === h + YS + DS,
          DN = phone ? 5 : 8,
          list = dAll ? list0 : list0.slice(0, DN);
        var set = function (o) {
          return function () {
            self.setState(o);
          };
        };
        var STG = P.mode === 'stage',
          RNG = P.y0 === P.y1 ? String(P.y0) : P.y0 + '–' + P.y1;
        return {
          show: true,
          kick: (STG ? 'On the record, ' : 'Programming, ') + RNG,
          title: (STG ? 'Who played at ' : 'What happens at ') + HN,
          stat: P.stat
            ? P.stat
            : STG
              ? P.n + ' sets on the schedule, from ' + P.w + ' different acts.'
              : P.n + ' things on the schedule, from ' + P.w + ' different acts and activities.',
          kinds: kinds.map(function (k) {
            var on = k[0] === kSel;
            return {
              l: k[0],
              n: String(k[1].length),
              on: on ? 'true' : 'false',
              cl: on ? 'pk-lnt-b on' : 'pk-lnt-b',
              pick: set({ nhK: [h, k[0]], nhAll: '' }),
            };
          }),
          items: shown.map(function (it) {
            return {
              n: it[0],
              ys: it[1].length >= 2 ? it[1].length + ' summers \u00b7 ' + span(it[1]) : span(it[1]),
              isA: !!it[2],
              noA: !it[2],
              go: it[2] ? goA(it[2]) : function () {},
            };
          }),
          hasMore: cur0.length > NSH,
          more: set({ nhAll: all ? '' : h + '|' + kSel }),
          moreL: all ? 'Show fewer' : 'Show all ' + cur0.length,
          hasRegs: regs.length > 0,
          regs: regs,
          regSub: STG ? 'The acts that came back to this stage.' : 'Who came back the most summers.',
          dayK: 'The schedule as it ran',
          dayH: 'A day at ' + HN,
          years: yrs
            .slice()
            .reverse()
            .map(function (y) {
              return { l: y, on: y === YS ? 'true' : 'false', pick: set({ nhY: [h, y] }) };
            }),
          days: days.map(function (x) {
            return { l: DL[x] || x, on: x === DS ? 'true' : 'false', pick: set({ nhD: [h + YS, x] }) };
          }),
          dayMore: list0.length > DN,
          dayAll: set({ nhDA: dAll ? '' : h + YS + DS }),
          dayAllL: dAll ? 'Show less' : 'Whole day (' + list0.length + ')',
          rows: list.map(function (r) {
            var nm = pg(r[4]),
              W = (withA[r[0] + r[1] + nk(r[4])] || []).filter(function (n) {
                return nk(r[4]).indexOf(nk(n)) < 0;
              });
            return {
              t: tf(r[1]),
              a: r[4],
              isA: !!nm,
              noA: !nm,
              go: function () {
                self.go('act', { n: nm, y: YS });
              },
              hasW: W.length > 0 && !nm,
              w: W.map(function (n, i) {
                return {
                  n: n,
                  sep: i < W.length - 1 ? ', ' : '',
                  go: function () {
                    self.go('act', { n: n, y: YS });
                  },
                };
              }),
              pl: r[2] && nk(r[2]).indexOf(nk(HN)) < 0 && nk(HN).indexOf(nk(r[2])) < 0 ? r[2] : '',
              hasPl: !!(r[2] && nk(r[2]).indexOf(nk(HN)) < 0 && nk(HN).indexOf(nk(r[2])) < 0),
            };
          }),
        };
      } catch (e) {
        return { show: false };
      }
    })();
    out.hsc = (function () {
      var HS = (d.hoodsched || {})[cur.h] || {};
      var ys = Object.keys(HS).sort().reverse();
      if (!ys.length) return { show: false, items: [], years: [] };
      var sel = ys.indexOf(st.hscY) >= 0 ? st.hscY : ys[0];
      var AK = {};
      Object.keys(d.artists).forEach(function (k) {
        AK[nmKg(d.artists[k].n)] = k;
      });
      var list = HS[sel] || [];
      var chip = function (on) {
        return (
          'min-height: 38px; padding: 0 14px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; ' +
          (on
            ? 'background: #F2EDE3; color: #12160F; border: 1px solid #F2EDE3'
            : 'background: transparent; color: #F2EDE3; border: 1px solid #4A5544')
        );
      };
      return {
        show: true,
        note: 'Sets, workshops and sessions that happened here, from the festival schedule.',
        years: ys.map(function (y) {
          return {
            label: y,
            on: y === sel ? 'true' : 'false',
            style: chip(y === sel),
            pick: (function (yy) {
              return function () {
                self.setState({ hscY: yy });
              };
            })(y),
          };
        }),
        cols: phone ? '1fr' : 'repeat(3, minmax(0, 1fr))',
        items: [],
        groups: (function () {
          var XD = {};
          ((d.past || {}).deep || []).forEach(function (x) {
            if (x.t === 'x') XD[nmKg(x.n)] = /^Comedy/.test(x.l) ? 'comedy' : 'lit';
          });
          var LUC = {
            music: 'music',
            dj: 'dj',
            djs: 'dj',
            comedy: 'comedy',
            lit: 'lit',
            literary: 'lit',
            words: 'lit',
            spoken: 'lit',
          };
          var cat = function (n) {
            var k = AK[nmKg(n)],
              A = k ? d.artists[k] : null;
            if (A && A.l) {
              var c = LUC[String(A.l).toLowerCase()];
              if (c) return c;
              if (/dj/i.test(A.l)) return 'dj';
              if (/lit|word|book|poet/i.test(A.l)) return 'lit';
              if (/comed/i.test(A.l)) return 'comedy';
              if (/music/i.test(A.l)) return 'music';
              return 'more';
            }
            if (XD[nmKg(n)]) return XD[nmKg(n)];
            if (/^DJ\b|\bDJ\b|\(DJ|DJ set/i.test(n)) return 'dj';
            if (/comedy|stand-?up|comedian/i.test(n)) return 'comedy';
            if (/poet|poetry|reading|author|book|literary|story|spoken/i.test(n)) return 'lit';
            if (
              /yoga|meditat|sound ?bath|sound journey|breath|workshop|diy|make your own|ceremony|tarot|massage|stretch|movement|painting|craft|class|session|experience|sing-?a-?long|kirtan|recovery|tea\b|cacao|aromather|hike|run\b|walk|story ?time|kids|parade|dance class|square dance|q&a|panel|talk|tour|tasting|demo/i.test(
                n
              )
            )
              return 'more';
            return 'music';
          };
          var G = { music: [], dj: [], comedy: [], lit: [], more: [] };
          list.forEach(function (n) {
            G[cat(n)].push(n);
          });
          return [
            ['music', 'Music'],
            ['dj', 'DJs'],
            ['lit', 'Literary'],
            ['comedy', 'Comedy'],
            ['more', 'Workshops, wellness & more'],
          ]
            .filter(function (g) {
              return G[g[0]].length;
            })
            .map(function (g) {
              return {
                head: g[1] + ' · ' + G[g[0]].length,
                items: G[g[0]].map(function (n) {
                  var k = AK[nmKg(n)],
                    A = k ? d.artists[k] : null,
                    im = A && A.i ? A.i : '';
                  return {
                    n: n,
                    isA: !!k,
                    noA: !k,
                    go: k ? openA(k) : function () {},
                    img: im,
                    hasImg: !!im,
                    noImg: !im,
                    ini: String(n)
                      .replace(/^the\s+/i, '')
                      .charAt(0)
                      .toUpperCase(),
                  };
                }),
              };
            });
        })(),
        count: list.length + ' listed in ' + sel,
      };
    })();
    var hid = cur.h,
      H = d.hoods[hid];
    var all = d.sets.filter(function (s) {
      return hoodIdOf(s) === hid;
    });
    var hasSetsH = all.length > 0;
    var setsLineH = (function () {
      var seen = {},
        names = [];
      all
        .slice()
        .sort(function (p, q) {
          return p.s < q.s ? -1 : 1;
        })
        .forEach(function (x) {
          var A0 = d.artists[x.a];
          if (A0 && !seen[A0.n] && (A0.i || names.length < 3)) {
            seen[A0.n] = 1;
            names.push(A0.n);
          }
        });
      var N = Object.keys(seen).length;
      return all.length + ' sets.';
    })();
    var luHere = {};
    all.forEach(function (s) {
      luHere[luName[s.l]] = true;
    });
    var GLYPH = {
      stage: '♪',
      dj: '◉',
      bar: '◆',
      coffee: '☕',
      water: '◌',
      restroom: '▢',
      food: '◒',
      craft: '✂',
      yoga: '❀',
      massage: '❀',
      kids: '★',
      art: '✦',
      medical: '+',
      merch: '◇',
      tent: '△',
      rv: '▭',
      entry: '→',
      ticket: '▣',
      shuttle: '⇄',
      rideshare: '⇄',
      gear: '▤',
      charge: '⚡',
      run: '➶',
      parking: 'P',
      bike: '◎',
      moto: '◎',
      dot: '•',
    };
    var facts = [];
    var whoX = [];
    if (!(H.crl && H.crl.length)) {
      if (H.de) whoX.push(['Design', H.de]);
      if (H.bu) whoX.push(['Build', H.bu]);
    }

    var stagesHere = d.stages
      .filter(function (s) {
        return s.h === hid;
      })
      .map(function (s) {
        return s.n;
      });
    if (
      stagesHere.length &&
      !(
        stagesHere.length === 1 &&
        stagesHere[0].replace(/^The /, '').toLowerCase().indexOf(H.n.replace(/^The /, '').toLowerCase()) === 0
      )
    )
      facts.unshift(['Stages', stagesHere.join(', ')]);
    try {
      var an0 = (function () {
        var H0 = H;
        if (!H0 || !H0.p || OFFMAP[hid]) return '';
        var best = function (k) {
          var m = 1e9;
          ((d.amen || {})[k] || []).forEach(function (p) {
            var dx = p[0] - H0.p[0],
              dy = (p[1] - H0.p[1]) * 1.3335;
            m = Math.min(m, Math.sqrt(dx * dx + dy * dy));
          });
          return m < 1e8 ? Math.max(1, Math.round(m * 0.13)) : 0;
        };
        var r = best('restroom'),
          w = best('water');
        return (r ? 'Restrooms ~' + r + ' min walk' : '') + (r && w ? ' · ' : '') + (w ? 'water ~' + w + ' min' : '');
      })();
      if (an0) facts.push(['Nearby', an0]);
    } catch (e) {}
    var hluSel = (st.hluF || '').indexOf(hid + '|') === 0 ? st.hluF.slice(hid.length + 1) : '';
    var luIds = [];
    all.forEach(function (s) {
      if (luIds.indexOf(s.l) < 0) luIds.push(s.l);
    });
    if (luIds.indexOf(hluSel) < 0) hluSel = '';
    var hstSel = (st.hstF || '').indexOf(hid + '|') === 0 ? st.hstF.slice(hid.length + 1) : '';
    var dsets = all.filter(function (s) {
      return s.d === st.day && (!hluSel || s.l === hluSel) && (!hstSel || s.st === hstSel);
    });
    var hSt = stories
      .filter(function (s) {
        return s.h.indexOf(hid) >= 0;
      })
      .slice(0, 2)
      .map(sCard);
    var BYY = st.hoodYear && (H.by || {})[st.hoodYear] ? String(st.hoodYear) : '2026',
      BYB = (H.by || {})[BYY] || {};
    var galH = galOf(H).slice(1);
    var ssN = (d.screensaver || []).filter(function (x) {
      return x.h === hid;
    }).length;
    var LUOF = {
      stage: 'music',
      dj: 'djs',
      food: 'food',
      craft: 'craft',
      bar: 'beverages',
      coffee: 'beverages',
      yoga: 'wellness',
      massage: 'wellness',
      kids: 'family',
      art: 'curation',
    };
    var goLu = function (l) {
      return function () {
        self.setState({ lineup: l, genre: '' });
        self.go('lineup');
      };
    };
    var AMEXT = {
      wheelchair: 'webp',
      smoke: 'webp',
      accesscamp: 'webp',
      atm: 'webp',
      ice: 'webp',
      info: 'webp',
      shower: 'webp',
      dishes: 'webp',
      rv: 'webp',
      medical: 'webp',
      massage: 'webp',
      parking: 'webp',
      moto: 'webp',
      bar: 'webp',
      food: 'webp',
      coffee: 'webp',
      craft: 'webp',
      shuttle: 'webp',
      bike: 'webp',
      restroom: 'webp',
      water: 'webp',
      access: 'webp',
      dot: 'webp',
      merch: 'webp',
      dj: 'webp',
      charge: 'webp',
      stage: 'svg',
      entry: 'svg',
      run: 'svg',
      art: 'svg',
      yoga: 'svg',
      ticket: 'svg',
      kids: 'svg',
      rideshare: 'svg',
      tent: 'svg',
      gear: 'svg',
    };
    var amL = (H.am || []).map(function (n, j) {
      var k = (H.amk || [])[j],
        l = LUOF[k];
      if (l === 'music' && !luHere['Music'] && luHere['DJs']) l = 'djs';
      return {
        n: n,
        g: GLYPH[k] || '•',
        ic: 'amen/' + k + '.' + (AMEXT[k] || 'svg'),
        link: !!l,
        plain: !l,
        go: l ? goLu(l) : null,
      };
    });
    var aV = (function () {
      var P = H.p || [50, 50],
        w = 34,
        h = w * 0.5625;
      var x = Math.max(0, Math.min(100 - w, P[0] - w / 2)),
        y = Math.max(0, Math.min(100 - h, P[1] - h / 2));
      return [x, y, w, h];
    })();
    var aPins = Object.keys(d.hoods)
      .filter(function (k) {
        var p = d.hoods[k].p;
        return (
          p &&
          !OFFMAP[k] &&
          p[0] > aV[0] + 3 &&
          p[0] < aV[0] + aV[2] - 3 &&
          p[1] > aV[1] + 3 &&
          p[1] < aV[1] + aV[3] - 3
        );
      })
      .map(function (k) {
        var p = d.hoods[k].p,
          me = k === hid;
        return {
          label: me ? d.hoods[k].n : d.hoods[k].n + ' · ' + walkMin(hid, k) + ' min',
          go: me ? function () {} : openH(k),
          style:
            'position: absolute; left: ' +
            ((p[0] - aV[0]) / aV[2]) * 100 +
            '%; top: ' +
            ((p[1] - aV[1]) / aV[3]) * 100 +
            '%; transform: translate(-50%, -50%); white-space: nowrap; min-height: ' +
            (me ? '34px' : '28px') +
            '; padding: 0 ' +
            (me ? '12px' : '9px') +
            '; border-radius: 999px; font: inherit; font-weight: 800; font-size: ' +
            (me ? '14px' : '12px') +
            '; cursor: ' +
            (me ? 'default' : 'pointer') +
            '; ' +
            (me
              ? 'background: #12160F; color: #F2EDE3; border: 2px solid #F2EDE3; box-shadow: 0 2px 10px rgba(0,0,0,0.45); z-index: 2'
              : 'background: rgba(242,237,227,0.95); color: #12160F; border: 1px solid #12160F; box-shadow: 0 1px 4px rgba(0,0,0,0.3)'),
        };
      });
    var pbL = (H.pb || [])
      .filter(function (x) {
        return x.y < '2026' && x.v !== false;
      })
      .map(function (x) {
        var who = [];
        if (x.de) who.push({ k: 'Design', v: x.de });
        if (x.bu && x.bu !== x.de) who.push({ k: 'Build', v: x.bu });
        if (x.eng) who.push({ k: 'Engineering', v: x.eng });
        if (x.sp) who.push({ k: 'Materials from', v: x.sp });
        who.push({ k: 'Where it went', v: x.pt || 'Materials donated downstream' });
        var stIn =
          x.src && /pickathon\.com/.test(x.src)
            ? stories.filter(function (q) {
                return q.u && x.src.indexOf(q.u.replace(/\/$/, '')) === 0;
              })[0]
            : null;
        return {
          y: x.y,
          b: x.b || H.n + ' ' + x.y,
          who: who,
          d: x.d || '',
          hasSrc: !!stIn,
          goStory: stIn
            ? function () {
                self.go('story', { s: stIn.id });
              }
            : function () {},
          on: (st.hoodYear || '') === x.y,
          pickY: function () {
            self.setState({ hoodYear: self.state.hoodYear === x.y ? '' : x.y });
            setTimeout(function () {
              try {
                var sc = document.getElementById('pk-scroll-phone');
                if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
                else window.scrollTo({ top: 0, behavior: 'smooth' });
              } catch (e) {}
            }, 60);
          },
          hasPhotos: (H.hr || []).some(function (h) {
            return String(h.y) === String(x.y);
          }),
          onA: (st.hoodYear || '') === x.y ? 'true' : 'false',
          photosL: (st.hoodYear || '') === x.y ? 'Back to 2026 photos' : 'See ' + x.y + ' photos ↑',
        };
      });
    /* Nov 16: the story belongs to the year on screen. This year it is the 2026 build; a past year shows that year's build. Never the previous year's story under this year's name. */
    var stR = (function () {
      var Y = String(st.hoodYear || '');
      if (!Y || Y === '2026') {
        var b6 = (H.by || {})['2026'] || {};
        return b6.t ? { y: '2026', b: b6.t, d: (b6.d || [])[0] || '', who: [] } : { y: '', b: '', d: '', who: [] };
      }
      var m = pbL.filter(function (x) {
        return String(x.y) === Y;
      })[0];
      return m ? { y: m.y, b: m.b, d: m.d, who: m.who } : { y: '', b: '', d: '', who: [] };
    })();
    var pourK = Object.keys(d.artists).filter(function (k) {
      return (d.artists[k].bh || []).indexOf(hid) >= 0;
    });
    var CAMPV = { willowcamp: 'Willow', southcamp: 'South' },
      campT = hid === 'lushcamp' || hid === 'wildcamp',
      campV = !!CAMPV[hid];
    var campGoV = function () {
      self.setState({
        tixCampFrom: CAMPV[hid],
        tixPath: 'weekend',
        tixExtras: false,
        paid: false,
        tb: Object.assign({}, st.tb || {}, { sleep: 'vehicle', vlen: (st.tb && st.tb.vlen) || 'car' }),
      });
      self.go('tickets');
    };
    out.hood = {
      goCN: function () {
        self.go('page', { p: 'community' });
      },
      hasCamp: (campT || campV) && SEA !== 'fest',
      campL: campV
        ? saleOpen
          ? 'Add a ' + CAMPV[hid] + ' Camp spot'
          : 'How vehicle camping works'
        : saleOpen
          ? 'Get a weekend pass'
          : 'How camping works',
      campSub: campV
        ? saleOpen
          ? 'Vehicle spots go with a weekend pass. Pick your length in the cart.'
          : 'Spots open with the Holiday Sale, with a weekend pass.'
        : saleOpen
          ? 'Tent camping here is included with every weekend pass.'
          : 'Tent camping here is included with every weekend pass.',
      campGo: campV ? (saleOpen ? campGoV : openP('camping')) : saleOpen ? nav('tickets') : openP('camping'),
      hasPour: pourK.length > 0,
      pour: pourK.map(function (k) {
        return { n: d.artists[k].n, go: openA(k) };
      }),
      goDrinks: function () {
        self.setState({ lineup: 'beverages', barH: null, genre: '' });
        self.go('lineup');
      },
      watchSub: 'display: none',
      hasWatch: ssN >= 8,
      watchN: ssN,
      watch: function () {
        self.ssOpen(hid);
      },
      hasCrl: !!((H.crl && H.crl.length) || whoX.length),
      crGrid:
        'display: grid; grid-template-columns: ' +
        (phone ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fill, minmax(190px, 1fr))') +
        '; gap: 8px',
      hasAround: false,
      around: {
        inner:
          'position: absolute; left: ' +
          (-aV[0] / aV[2]) * 100 +
          '%; top: ' +
          (-aV[1] / aV[3]) * 100 +
          '%; width: ' +
          10000 / aV[2] +
          '%; height: ' +
          10000 / aV[3] +
          '%',
        pins: aPins,
      },
      hasPb: pbL.length > 0,
      pbVis: pbL.length > 0,
      pbCls: 'pk-pbrow',
      pb: pbL.map(function (x) {
        var y = String(x.y);
        var im =
          ({ grove: { 2025: 'i/p9006.jpg' }, windmill: { 2025: 'i/p9857.jpg' } }[hid] || {})[y] ||
          (
            (H.hr || []).filter(function (r) {
              return String(r.y) === y;
            })[0] || {}
          ).i ||
          (
            (H.g || []).filter(function (g) {
              return String(g.c || '').indexOf(y) >= 0;
            })[0] || {}
          ).i ||
          '';
        var raw =
          (H.pb || []).filter(function (p) {
            return String(p.y) === y;
          })[0] || {};
        return Object.assign({}, x, {
          img: im,
          hasImg: !!im,
          pt: raw.pt || '',
          hasPt: !!raw.pt,
          who: raw.pt
            ? (x.who || []).filter(function (w) {
                return !/where it went/i.test(String(w.k || ''));
              })
            : x.who,
        });
      }),
      play: (function () {
        var RX = {
          lucky: /Lucky Barn/i,
          woods: /^Woods( Stage| Series)?$/i,
          galaxy: /Galaxy Barn/i,
          paddock: /Paddock/i,
          cherryhill: /Cherry Hill|Tree ?line/i,
          windmill: /Windmill/i,
          grove: /^Grove( Stage| Series)?$/i,
          courtyard: /Courtyard/i,
          orchard: /Orchard/i,
          refuge: /Refuge/i,
          farmhouse: /Farmhouse/i,
          curation: /Curation/i,
        }[hid];
        if (!RX || typeof VIDS === 'undefined') return { show: false };
        var L0 = VIDS.filter(function (v) {
          return !v.nonact && !v.cad && !(v.vm && !v.th) && RX.test(String(v.vn || v.s || ''));
        });
        var HYy = String((cur && cur.y) || ''),
          PYv = window.pkPY ? window.pkPY(d, HYy, hid) : null;
        if (HYy && HYy !== String(d.year || '') && !(PYv && PYv.gone))
          L0 = L0.filter(function (v) {
            return String(v.y) === HYy;
          });
        /* a past year's view plays only that year's clips */ var FRX =
          /[-–]\s*(?:Lucky Barn|Galaxy Barn|Woods|Grove|Windmill|Paddock|Treeline|Cherry Hill|Mountain|Starlight|Courtyard|Orchard|Refuge|Farmhouse)(?: Stage)?\s*[-–]\s*(?:19|20)\d\d\b|full set|\\bpt ?\d\b|rough .*cut|-RAW/i;
        var noS = function (v) {
          var t = String(v.s || '')
              .toLowerCase()
              .replace(/^the /, ''),
            a = String(v.a || '')
              .toLowerCase()
              .replace(/^the /, '');
          if (a) t = t.split(a).join('');
          t = t.replace(
            /lucky barn|galaxy barn|galaxy|woods|grove|windmill|paddock|treeline|cherry hill|mountain|starlight|courtyard|orchard|refuge|farmhouse|stage|series|pickathon|pickathon|s\d\de\d\d|session|live|@/g,
            ''
          );
          return !t.replace(/[^a-z]/g, '');
        };
        var isF = function (v) {
          return !!v.f || FRX.test(String(v.s || '')) || noS(v);
        };
        var L1 = L0.filter(function (v) {
          return !isF(v);
        });
        var L1h = L1.filter(function (v) {
          return v.vm ? !!v.th : !window.pkNo720[v.id];
        });
        if (L1h.length >= 3) L1 = L1h;
        var L = L1;
        /* songs only on neighborhood pages (Zale, Nov 16): never a full set, even when a place has few songs */ var MS =
          L1.length ? L1.length : L.length;
        if (!L.length) return { show: false };
        var n = st.hoodPlayK === hid ? st.hoodPlay || 0 : 0;
        var ent0 = st.stack && st.stack.length ? st.stack[st.stack.length - 1] : null;
        self._hpLastV = self._hpLastV || {};
        self._hpMap = self._hpMap || new WeakMap();
        var base0;
        if (ent0 && self._hpMap.has(ent0)) base0 = self._hpMap.get(ent0);
        else {
          base0 = Math.floor(Math.random() * 9973);
          if (L.length > 1) {
            var lastI = self._hpLastV[hid];
            if (lastI != null) {
              var tries0 = 0;
              while (base0 % L.length === lastI % L.length && tries0++ < 20) base0 = Math.floor(Math.random() * 9973);
            }
          }
          if (ent0) self._hpMap.set(ent0, base0);
        }
        self._hpLastV[hid] = base0 + n;
        var v = L[((base0 % MS) + n) % L.length];
        var o = vYT(v);
        var HN = String(H.n || '').replace(/\s+(Stage|Neighborhood)$/i, '');
        o.pl = PILL('', v.y, !!v.f);
        var ys = L.map(function (x) {
          return x.y;
        }).filter(Boolean);
        var y0 = ys.length ? Math.min.apply(null, ys) : '';

        o.cap = (function () {
          var t = String(o.s || ''),
            esc = function (x) {
              return String(x || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            };
          t = t
            .replace(new RegExp(esc(H.n) + '(?: (?:Barn|Stage))?', 'ig'), ' ')
            .replace(new RegExp(esc(o.a), 'ig'), ' ')
            .replace(/\b(?:19|20)\d\d\b/g, ' ')
            .replace(/\bpt\.? ?\d\b/gi, ' ')
            .replace(/[-–|@]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          return t.replace(/[^a-z]/gi, '').length > 1 ? t : '';
        })();
        return {
          show: true,
          v: o,
          playV: function (e) {
            try {
              if (e && e.preventDefault) e.preventDefault();
            } catch (er) {}
            if (window.__pkRadio) window.__pkRadio([{ u: o.u, a: o.a, y: o.y, s: o.s, vn: o.vn || '' }], '');
          },
          shelf: (function () {
            var seen = {},
              out = [],
              S0 = ((base0 % L.length) + L.length) % L.length;
            for (var j = 0; j < L.length && out.length < 5; j++) {
              var ix = (S0 + j) % L.length,
                x = L[ix],
                ak = String(x.a || '').toLowerCase();
              if (!ak || seen[ak]) continue;
              seen[ak] = 1;
              var q = vYT(x);
              var nk9 = window.__pkNK,
                AP9 = null;
              try {
                AP9 =
                  (window.__pkArchPool ? window.__pkArchPool() : []).filter(function (z) {
                    return nk9(z.n) === nk9(x.a);
                  })[0] || null;
              } catch (e9) {}
              var fy9 =
                AP9 && AP9.years && AP9.years.length ? Math.min.apply(null, AP9.years.map(Number).filter(Boolean)) : 0;
              out.push({
                kindL: AP9 ? String(AP9.kind || 'Music') : 'Music',
                yl9: fy9 ? String(fy9) : String(q.yl || '').replace(/^Pickathon\s*/i, ''),
                thBig: q.thBig,
                a: q.a,
                s: q.s,
                yl: q.yl,
                label: q.label,
                go: (function (ix0) {
                  return function (e) {
                    try {
                      if (e && e.preventDefault) e.preventDefault();
                    } catch (er) {}
                    if (window.__pkRadio)
                      window.__pkRadio(
                        L.slice(ix0)
                          .concat(L.slice(0, ix0))
                          .map(function (z) {
                            return { u: vYT(z).u, a: z.a, y: z.y, s: z.s, vn: z.vn || '' };
                          }),
                        String(H.n || '')
                      );
                  };
                })(ix),
              });
            }
            return out;
          })(),
          reel: L.map(function (x) {
            return vYT(x).thBig;
          }),
          spin: function () {
            self.setState({ hoodPlayK: hid, hoodPlay: n + 1 });
          },
          btn: 'display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 38px; padding: 0 16px; border-radius: 6px; border: 2px solid #F2EDE3; background: #F2EDE3; color: #12160F; font: inherit; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; line-height: 1.15; cursor: pointer',
          ic:
            'display: inline-block; font-size: 15px; line-height: 1; transition: transform 0.55s cubic-bezier(0.2, 0.9, 0.3, 1.3); transform: rotate(' +
            n * 360 +
            'deg)',
        };
      })(),
      pbGrid:
        'display: grid; grid-template-columns: repeat(auto-fill, minmax(' +
        (phone ? '240px' : '260px') +
        ', 1fr)); gap: 12px; margin-bottom: 8px',
      hasBar: !!(H.bar && H.bar.length),
      barHead: SEA === 'off' || SEA === 'lineup' ? 'What poured at the bar in 2026' : 'At the bar',
      bar: (H.bar || []).map(function (b) {
        var BM = [
          [/partybomb/i, 'bev-partybomb'],
          [/deschutes/i, 'deschutes-brewery'],
          [/athletic/i, 'bev-athletic-brewing'],
          [/brew dr/i, 'bev-brew-dr'],
          [/portland cider/i, 'bev-portland-cider-company'],
          [/biotic/i, 'bev-biotic-ferments'],
          [/lolo/i, 'bev-lolo'],
          [/weird yerba|yerba mat/i, 'bev-drink-weird-yerba-mate'],
          [/freight/i, 'bev-freight-beer'],
          [/kachka/i, 'bev-kachka-spirits'],
          [/holladay/i, 'bev-holladay-bourbon'],
          [/nossa/i, 'bev-nossa-familia-coffee'],
          [/wilderton/i, 'wilderton-non-alcoholic-botanical-spirits'],
          [/ruse/i, 'bev-ruse-brewing'],
        ];
        return {
          t: b[0],
          items: b[1].map(function (x, i) {
            var hit = BM.filter(function (m) {
              return m[0].test(x) && d.artists[m[1]];
            })[0];
            return {
              x: x,
              sep: i < b[1].length - 1 ? ' · ' : '',
              isLink: !!hit,
              noLink: !hit,
              go: hit ? openA(hit[1]) : null,
            };
          }),
        };
      }),
      setsFolded: false,
      setsOpen: hasSetsH && !(SEA === 'off' || SEA === 'lineup'),
      prog: NBPG(hid),
      hasProg:
        !!NBPG(hid) &&
        String(NBPG(hid))
          .toLowerCase()
          .replace(/[^a-z]/g, '') !==
          String((H && H.n) || '')
            .toLowerCase()
            .replace(/[^a-z]/g, ''),
      progNote: SEA === 'off' || SEA === 'lineup' ? 'Schedule posts with the 2027 lineup.' : '',
      unfoldSets: function () {
        self.setState({ hoodSets: true });
      },
      setsLine: setsLineH,
      playHead: SEA === 'off' || SEA === 'lineup' ? 'Last year’s sets (2026)' : 'Playing here',
      hasPlayNote: !!NBPG(hid),
      playNote: NBPG(hid),
      gal: galH,
      hasGal: galH.length > 1,
      galW: phone ? '84%' : '44%',
      galH: phone ? '230px' : '340px',
      galNote: galH.length + 1 + ' photos from the farm · swipe for more',
      ic: H.ic || '',
      icw: H.icw || H.ic || '',
      icf: H.ic || '',
      hasIc: !!(H.icw || H.ic),
      mp: H.mp || '',
      hasMp: !!H.mp,
      storyY: stR.y,
      hasStory: !!stR.b,
      storyH: stR.b,
      storyP: stR.d,
      hasBeats: !!(stR.who && stR.who.length),
      beats: (stR.who || [])
        .filter(function (w) {
          return ['Design', 'Build', 'Engineering', 'Where it went'].indexOf(w.k) >= 0 && w.v;
        })
        .map(function (w) {
          return { k: w.k === 'Where it went' ? 'Downstream' : w.k, v: w.v };
        }),
      cutZ: false,
      cutC: true,
      cutSt:
        'background-image:url(farmmap/map.webp?v=36);background-size:' +
        10000 / aV[2] +
        '% ' +
        10000 / aV[3] +
        '%;background-position:' +
        (aV[0] / (100 - aV[2])) * 100 +
        '% ' +
        (aV[1] / (100 - aV[3])) * 100 +
        '%',
      onMap: function () {
        self.setState({ mapHood: hid, mapView: 'venue', sheet: true });
        if (SEA === 'fest') {
          self.go('home');
          return;
        }
        var i = -1;
        self.state.stack.forEach(function (e, k) {
          if (e.r === 'hoods') i = k;
        });
        if (i >= 0) self.setState({ stack: self.state.stack.slice(0, i + 1) });
        else self.go('hoods');
      },
      am: amL,
      hasAm: (H.am || []).length > 0,
      cr: whoX
        .concat(H.crl || [])
        .concat(H.k !== 'camp' || (H.crl && H.crl.length) ? [['Lumber', 'Hampton Lumber (every neighborhood)']] : [])
        .map(function (c) {
          return { k: c[0], v: c[1] };
        }),
      hasCr: true,
      goPastY: function () {
        self.go('past');
      },
      wcGo: function (e) {
        var t = e && e.target;
        if (t && t.closest && t.closest('a,button')) return;
        self.go('past');
      },
      goBuild: function () {
        self.go('build');
      },
      nx: H.nx || '',
      hasNx: !!H.nx,
      sp: (H.spn || []).join(', '),
      hasSp: !!(H.spn && H.spn.length),
      sideSticky: '',
      reel: (function () {
        var HY = st.hoodYear || '';
        var src = (H.hr || []).filter(function (x) {
          return HY ? String(x.y) === HY : !x.y || String(x.y) === '2026';
        });
        var G = (
          HY
            ? src.map(function (x) {
                return { i: x.i, y: (x.y || '') + (x.band && String(x.y) < '2026' ? ' · ' + x.band : '') };
              })
            : H.hr && H.hr.length > 1
              ? [{ i: H.i, y: (H.iy || '') + (H.ib && String(H.iy) < '2026' ? ' · ' + H.ib : '') }].concat(
                  src.map(function (x) {
                    return { i: x.i, y: (x.y || '') + (x.band && String(x.y) < '2026' ? ' · ' + x.band : '') };
                  })
                )
              : (H.g || []).map(function (x) {
                  return { i: x.i, y: '' };
                })
        )
          .filter(function (x) {
            return x.i;
          })
          .slice(0, 12);
        if (!G.length || (G.length < 2 && !HY)) return [];
        if (G.length === 1)
          return [{ i: G[0].i, y: G[0].y, hasY: !!G[0].y, delay: '0s', anim: 'none', st1: 'opacity: 1' }];
        G = [G[0]].concat(shufS(G.slice(1), 'hr' + G.length + G[0].i));
        return G.map(function (g, q) {
          return {
            i: g.i,
            y: g.y,
            hasY: !!g.y,
            delay: q * 6 + 's',
            anim: 'pkr' + G.length + ' ' + G.length * 6 + 's linear infinite',
            st1: '',
          };
        });
      })(),
      timeCol:
        'flex: none; width: ' +
        (phone ? '84px' : '120px') +
        '; font-weight: 700; color: #9FCB8A; font-size: ' +
        (phone ? '12px' : '14px') +
        '; line-height: 1.25',
      stories: hSt,
      hasStories: hSt.length > 0,
      n: H.n,
      t: H.t,
      b: H.b,
      hasBuild: !!(BYB.t || H.b),
      buildHead: BYB.t ? BYY + ': ' + BYB.t : H.b || '',
      byd: (BYB.d || []).map(function (x) {
        return { text: x, st: '' };
      }),
      hasByd: !!(BYB.d && BYB.d.length),
      bSum: (BYB.d || [])[0] || '',
      hasBSum: !!(BYB.d && BYB.d.length),
      bOpen: !!st.hoodBMore,
      bClosed: !st.hoodBMore,
      bToggle: function () {
        self.setState({ hoodBMore: !self.state.hoodBMore });
      },
      kind: kindName[H.k],
      img: H.i,
      hasImg: !!H.i,
      heroStyle:
        'position: relative; min-height: ' +
        (phone ? '300px' : 'clamp(320px, 40vh, 440px)') +
        '; display: flex; align-items: flex-end; overflow: hidden; background: #1E2A1B',
      heroInner:
        'position: relative; max-width: 1248px; width: 100%; margin: 0 auto; padding: 80px ' +
        pad +
        ' ' +
        (phone ? '20px' : '44px') +
        '; box-sizing: border-box',
      h1:
        "margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: " +
        (phone ? '44px' : '88px') +
        '; line-height: 1',
      d: (isMore ? H.d : H.d.slice(0, 1)).map(function (p, pi) {
        var t = p;
        if (!isMore && pi === 0 && t.length > 260) {
          var cut = t.slice(0, 280);
          var m = cut.match(/^[\s\S]*[.!?](?=\s|$)/);
          t = m && m[0].length > 80 ? m[0] : cut.replace(/\s+\S*$/, '') + '…';
        }
        return { text: t, st: '', cls: 'pk-h-d' + (!isMore && pi === 0 ? ' pk-h-dc' : '') };
      }),
      canMore:
        H.d.length > 1 ||
        (H.d[0] || '').length > (phone && typeof window !== 'undefined' && window.innerWidth <= 600 ? 130 : 260),
      moreOpen: isMore ? 'true' : 'false',
      moreLabel: isMore ? 'Show less' : 'Read more',
      toggleMore: toggleMore,
      facts: facts
        .filter(function (f) {
          return f[0] !== 'Nearby';
        })
        .map(function (f) {
          var cn = f[0] === 'Where it goes next';
          return {
            k: cn ? 'Creative Neighborhoods · ' + f[0] : f[0],
            v: f[1],
            kc: cn ? '#12160F' : '#B9B3A6',
            style:
              'padding: 14px 16px; border-radius: 14px; ' +
              (cn ? 'background: #24301F; color: #F2EDE3' : 'background: #1A2017; border: 1px solid #2A3125'),
          };
        }),
      hasSets: all.length > 0,
      lineups: Object.keys(luHere).join(' · ') + ' · ' + all.length + ' sets',
      dayEmpty: dsets.length === 0,
      sets: dsets.map(function (s) {
        var a = d.artists[s.a],
          other = (byArtist[s.a] || []).filter(function (o) {
            return o.id !== s.id;
          })[0];
        return Object.assign(setRow(s), {
          time: t12(s.s) + '–' + t12(s.e),
          name: a.n,
          img: a.i || '',
          hasImg: !!a.i,
          sub:
            luName[s.l] +
            (stagesHere.length > 1 ? ' · ' + stage[s.st].n : '') +
            (other ? ' · also ' + whenOf(other) + ', ' + stage[other.st].n : ''),
          open: openA(s.a),
        });
      }),
      near: Object.keys(d.hoods)
        .filter(function (k) {
          return k !== hid && !OFFMAP[k] && !OFFMAP[hid] && d.hoods[k].p && d.hoods[hid].p;
        })
        .sort(function (a, b) {
          return distance(hid, a) - distance(hid, b);
        })
        .slice(0, 3)
        .map(function (k) {
          var h = d.hoods[k];
          return {
            n: h.n,
            img: h.i,
            hasImg: !!h.i,
            meta: h.t + ' · about ' + walkMin(hid, k) + ' min walk',
            go: openH(k),
          };
        }),
    };
  }
  if (R === 'hood' && out.hood) {
    (function () {
      var hid2 = cur.h,
        Z = ZONES[hid2],
        mm = { show: false };
      if (Z && Z.length && !OFFMAP[hid2]) {
        var x0 = 100,
          x1 = 0,
          y0 = 100,
          y1 = 0,
          ext = function (p) {
            x0 = Math.min(x0, p[0]);
            x1 = Math.max(x1, p[0]);
            y0 = Math.min(y0, p[1]);
            y1 = Math.max(y1, p[1]);
          };
        Z.forEach(ext);
        var ch = phone
            ? Math.max(
                0.3,
                Math.min(0.8, 200 / Math.max(240, (typeof window !== 'undefined' ? window.innerWidth : 390) - 32))
              )
            : 1.12,
          cx = (x0 + x1) / 200,
          cy = (y0 + y1) / 200,
          bw = (x1 - x0) / 100,
          bh = (y1 - y0) / 100;
        var vw = Math.max(0.34, Math.min(0.62, Math.max(bw * 1.35, (bh * 1.35 * 2667) / (2000 * ch)))),
          Zm = 1 / vw;
        var px = Math.max(0, Math.min(100, ((Zm * cx - 0.5) / (Zm - 1)) * 100)),
          py = Math.max(0, Math.min(100, ((ch / 2 - cy * Zm * 1.3335) / (ch - Zm * 1.3335)) * 100));
        var iw = Zm * 100,
          ih2 = Zm * 133.35,
          ox = (px / 100) * (100 - iw),
          oy = (py / 100) * (ch * 100 - ih2);
        var polyD =
          'M' +
          Z.map(function (p) {
            return (ox + (p[0] / 100) * iw).toFixed(2) + ' ' + (oy + (p[1] / 100) * ih2).toFixed(2);
          }).join(' L') +
          ' Z';
        mm = {
          show: true,
          label: d.hoods[hid2].n,
          vb: '0 0 100 ' + (ch * 100).toFixed(2),
          poly: polyD,
          mask: 'M-5 -5 H105 V' + (ch * 100 + 5).toFixed(2) + ' H-5 Z ' + polyD,
          box: 'display: block; width: 100%; border: 1px solid #2A3125; border-radius: 14px; overflow: hidden; background: #1A2017; color: #F2EDE3',
          fill:
            'rgba(' +
            { music: '217,98,43', camp: '143,209,106', art: '201,168,230', well: '127,211,230' }[
              ['refuge', 'coyote'].indexOf(hid2) >= 0
                ? 'well'
                : ['woods', 'cherryhill', 'grove', 'windmill', 'paddock', 'galaxy', 'lucky', 'farmhouse'].indexOf(
                      hid2
                    ) >= 0
                  ? 'music'
                  : /camp$/.test(hid2)
                    ? 'camp'
                    : 'art'
            ] +
            ',0.5)',
          near: Object.keys(d.hoods)
            .filter(function (k) {
              return k !== hid2 && ZONES[k] && !OFFMAP[k];
            })
            .sort(function (a, b) {
              return distance(hid2, a) - distance(hid2, b);
            })
            .slice(0, 4)
            .map(function (k) {
              return { label: d.hoods[k].n.replace(/^The /, '') + ' · ' + walkMin(hid2, k) + ' min', go: openH(k) };
            }),
          img:
            'position: relative; display: block; width: 100%; aspect-ratio: 1 / ' +
            ch +
            '; background-image: url(' +
            out.mapImg +
            '); background-repeat: no-repeat; background-size: ' +
            Zm * 100 +
            '% auto; background-position: ' +
            px.toFixed(1) +
            '% ' +
            py.toFixed(1) +
            '%',
          goSel: function () {
            try {
              sessionStorage.setItem('pkmap.focus', hid2);
            } catch (e) {}
            var i = -1;
            self.state.stack.forEach(function (e, k) {
              if (e.r === 'hoods') i = k;
            });
            self.setState({ mapHood: hid2, sheet: true, mapHover: null });
            if (i >= 0) {
              self.setState({ stack: self.state.stack.slice(0, i + 1) });
            } else {
              self.go('hoods');
            }
            setTimeout(function () {
              try {
                var sh = document.querySelector('div[role=dialog][style*="max-height: 45%"]');
                if (sh) sh.scrollIntoView({ block: 'end' });
              } catch (e) {}
            }, 200);
          },
          go: function () {
            var i = -1;
            self.state.stack.forEach(function (e, k) {
              if (e.r === 'hoods') i = k;
            });
            self.setState({ mapHood: hid2, sheet: false, mapHover: null });
            if (i >= 0) {
              self.setState({ stack: self.state.stack.slice(0, i + 1) });
              self.toTop(self.state.stack[i].y || 0);
              self.announce();
            } else {
              self.go('hoods');
            }
          },
        };
      }
      var HB1 = HB[hid2];
      if (HB1) {
        var A = phone ? 2.4 : 2.0,
          bb = HB1.b,
          MWd = 2041,
          MHd = 3810,
          bw = bb[2] - bb[0],
          bh = bb[3] - bb[1];
        var fw = Math.min(MWd, Math.max(bw * 1.3, bh * 1.3 * A, 260)),
          fh = fw / A,
          ccx = (bb[0] + bb[2]) / 2,
          ccy = (bb[1] + bb[3]) / 2;
        var fx = ccx - fw / 2,
          fy = ccy - fh / 2,
          pc = function (v, t) {
            return ((v / t) * 100).toFixed(3) + '%';
          },
          ob = HB1.o;
        mm.show = true;
        mm.label = d.hoods[hid2].n;
        if (!mm.near) mm.near = [];
        mm.btn =
          'display: block; position: relative; overflow: hidden; width: 100%; aspect-ratio: ' +
          A +
          '; padding: 0; border: 0; background: #0F1712; cursor: pointer';
        mm.inner =
          'position: absolute; left: ' +
          ((-fx / fw) * 100).toFixed(3) +
          '%; top: ' +
          ((-fy / fh) * 100).toFixed(3) +
          '%; width: ' +
          ((MWd / fw) * 100).toFixed(3) +
          '%; height: ' +
          ((MHd / fh) * 100).toFixed(3) +
          '%';
        mm.base = 'farmmap/map.webp?v=36';
        mm.lit = 'farmmap/l/' + hid2 + '.webp';
        mm.litSt =
          'position: absolute; display: block; left: ' +
          pc(ob[0], MWd) +
          '; top: ' +
          pc(ob[1], MHd) +
          '; width: ' +
          pc(ob[2], MWd) +
          '; height: ' +
          pc(ob[3], MHd) +
          '; filter: drop-shadow(0 0 10px rgba(242,179,61,0.85)) drop-shadow(0 0 2px rgba(255,236,170,0.9))';
        mm.veil = 'position: absolute; inset: 0; background: rgba(10,14,8,0.5)';
        mm.goSel = function () {
          var i = -1;
          self.state.stack.forEach(function (e, k) {
            if (e.r === 'hoods') i = k;
          });
          try {
            if (i >= 0) {
              sessionStorage.removeItem('pkmap.frame');
              sessionStorage.removeItem('pkmap.force');
              sessionStorage.removeItem('pkmap.focus');
            } else {
              sessionStorage.setItem('pkmap.frame', hid2);
              sessionStorage.setItem('pkmap.focus', hid2);
              sessionStorage.setItem('pkmap.force', '1');
            }
          } catch (e) {}
          /* Zale Nov 16: from the map, the corner map is a plain Back: the map comes back exactly as left, no re-zoom; the map ignores taps for a moment so the same tap can't land on it and reopen the page */ try {
            document.documentElement.classList.add('pk-mhold');
            clearTimeout(window.__pkMhT);
            window.__pkMhT = setTimeout(function () {
              document.documentElement.classList.remove('pk-mhold');
            }, 650);
          } catch (e) {}
          self.setState({ mapHood: hid2, sheet: false, mapHover: null });
          if (i >= 0) {
            self.setState({ stack: self.state.stack.slice(0, i + 1) });
            self.toTop(self.state.stack[i].y || 0);
            self.announce();
          } else {
            self.go('hoods');
          }
        };
        /* Zale Nov 16: the hero's corner map is this neighborhood itself, zoomed in with its outline lit, not a ring on the farm */
        (function () {
          var cw = Math.min(MWd, MHd, Math.max(bw * 1.2, bh * 1.2, 170)),
            cx0 = Math.max(0, Math.min(MWd - cw, (bb[0] + bb[2]) / 2 - cw / 2)),
            cy0 = Math.max(0, Math.min(MHd - cw, (bb[1] + bb[3]) / 2 - cw / 2));
          out.hood.cutZ = true;
          out.hood.cutC = false;
          out.hood.cutLit = mm.lit;
          out.hood.cutIn =
            'left:' +
            ((-cx0 / cw) * 100).toFixed(3) +
            '%;top:' +
            ((-cy0 / cw) * 100).toFixed(3) +
            '%;width:' +
            ((MWd / cw) * 100).toFixed(3) +
            '%;height:' +
            ((MHd / cw) * 100).toFixed(3) +
            '%';
          out.hood.cutLitSt =
            'position:absolute;display:block;left:' +
            pc(ob[0], MWd) +
            ';top:' +
            pc(ob[1], MHd) +
            ';width:' +
            pc(ob[2], MWd) +
            ';height:' +
            pc(ob[3], MHd) +
            ';filter:drop-shadow(0 0 6px rgba(242,179,61,.9)) drop-shadow(0 0 1px rgba(255,236,170,.95))';
          out.hood.cutSt = 'background:#0F1712';
        })();
      }
      var ORD2 = [
          'willowcamp',
          'welcomelot',
          'southcamp',
          'curation',
          'farmhouse',
          'orchard',
          'courtyard',
          'lucky',
          'galaxy',
          'paddock',
          'windmill',
          'grove',
          'market',
          'cherryhill',
          'coyote',
          'refuge',
          'quailtrail',
          'woods',
          'lushcamp',
          'wildcamp',
        ],
        oi = ORD2.indexOf(hid2);
      if (oi >= 0) {
        var pv = ORD2[(oi + ORD2.length - 1) % ORD2.length],
          nx2 = ORD2[(oi + 1) % ORD2.length];
        out.hood.hasNav = true;
        out.hood.prevName = (d.hoods[pv] || {}).n || '';
        out.hood.nextName = (d.hoods[nx2] || {}).n || '';
        out.hood.prevGo = function () {
          self.hoodStep(-1);
        };
        out.hood.nextGo = function () {
          self.hoodStep(1);
        };
      } else {
        out.hood.hasNav = false;
      }
      var offS = SEA === 'off' || SEA === 'lineup';
      out.hood.side = {
        hasMap: !!mm.show,
        head: NBPG(hid) || (SEA === 'fest' ? 'On the schedule now' : '2027 lineup coming soon'),
        sub: offS ? 'Schedule posts with the 2027 lineup.' : 'Check back once the lineup is announced.',
        hasGo: !offS,
        go: function () {
          self.go('schedule');
        },
      };
      out.hood.progMain = phone && !out.hood.setsOpen && !!out.hood.hasProg;
      out.hood.pfWx = phone && (out.hood.progMain || !!out.hood.setsFolded || !!out.hood.hasAm);
      out.hood.mm = mm;
      out.hood.mmPh = !!mm.show && phone;
      out.hood.mmDk = !!mm.show && !phone;
      if (
        out.hood.play &&
        out.hood.play.v &&
        /(^|-)(19|20)\d\d(-|$)|RoughCut|\.(mp4|mov)$/i.test(out.hood.play.v.s || '')
      )
        out.hood.play.v.s = '';
      out.hood.vMain = !!(out.hood.play && out.hood.play.show) && phone;
      out.hood.vSide = !!(out.hood.play && out.hood.play.show) && !phone;
      out.hood.sfMain = !!out.hood.setsFolded && phone;
      out.hood.progSide = !phone && !out.hood.setsOpen;
      var LUN = { music: 'Music', djs: 'DJs', lit: 'Literary', literary: 'Literary' };
      var allH = d.sets.filter(function (s) {
          return hoodIdOf(s) === hid2;
        }),
        ids2 = [];
      allH.forEach(function (s) {
        if (ids2.indexOf(s.l) < 0) ids2.push(s.l);
      });
      var sel2 = (st.hluF || '').indexOf(hid2 + '|') === 0 ? st.hluF.slice(hid2.length + 1) : '';
      var chipSt = function (on) {
        return (
          'min-height: 32px; padding: 0 12px; border-radius: 999px; border: 1px solid ' +
          (on ? '#F2B33D' : '#6A6163') +
          '; background: ' +
          (on ? '#F2B33D' : 'transparent') +
          '; color: ' +
          (on ? '#12160F' : '#F2EDE3') +
          '; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer'
        );
      };
      var stIds = [];
      allH.forEach(function (s) {
        if (stIds.indexOf(s.st) < 0) stIds.push(s.st);
      });
      var selS = (st.hstF || '').indexOf(hid2 + '|') === 0 ? st.hstF.slice(hid2.length + 1) : '';
      out.hood.stShow = stIds.length > 1;
      out.hood.stChips = [
        {
          label: 'Everywhere',
          on: selS ? 'false' : 'true',
          style: chipSt(!selS),
          pick: function () {
            self.setState({ hstF: '' });
          },
        },
      ].concat(
        stIds.map(function (id) {
          return {
            label: (stage[id] && stage[id].n) || id,
            on: selS === id ? 'true' : 'false',
            style: chipSt(selS === id),
            pick: function () {
              self.setState({ hstF: hid2 + '|' + id });
            },
          };
        })
      );
      out.hood.luShow = ids2.length > 1;
      out.hood.luChips = [
        {
          label: 'All',
          on: sel2 ? 'false' : 'true',
          style: chipSt(!sel2),
          pick: function () {
            self.setState({ hluF: '' });
          },
        },
      ].concat(
        ids2.map(function (id) {
          return {
            label: luName[id] || LUN[id] || id,
            on: sel2 === id ? 'true' : 'false',
            style: chipSt(sel2 === id),
            pick: function () {
              self.setState({ hluF: hid2 + '|' + id });
            },
          };
        })
      );
      (function () {
        var H2 = d.hoods[hid2] || {},
          o = out.hood,
          P = o.play || {};
        o.hdImg = H2.hi || H2.i || '';
        o.hdPos = H2.hip || '50% 50%';
        o.hdRot = [];
        var HBP = {
          paddock: [
            [
              'i/hb-paddock-1.jpg',
              'Raising the timber cylinders, 2025',
              'Crew in safety vests raising a timber cylinder frame',
            ],
            ['i/hb-paddock-2.jpg', 'Timbre around the stage, 2025', 'Timber cylinders ringing the Paddock stage'],
            ['i/hb-paddock-3.jpg', 'Timbre lit up at night, 2025', 'Lit timber cylinders with a crowd at night'],
          ],
          cherryhill: [
            [
              'i/hb-cherryhill-1.jpg',
              'The serpent frame going up, 2025',
              'Douglas fir frame of the Water Serpent under construction',
            ],
            [
              'i/hb-cherryhill-2.jpg',
              'Dyed coffee-sack strips, 2025',
              'Burlap coffee-sack strips hanging from the timber frame',
            ],
            [
              'i/hb-cherryhill-3.jpg',
              'Cherry Hill at night, 2025',
              'Crowd and a salmon puppet at Cherry Hill at night',
            ],
          ],
          grove: [
            [
              'i/hb-grove-1.jpg',
              'The Fractal Forest frames, 2025',
              'Wooden A-frame structures framing the Grove stage',
            ],
            ['i/hb-grove-2.jpg', 'Building the 2026 Grove', 'Lattice structure being built at the Grove'],
          ],
          windmill: [
            ['i/hb-windmill-1.jpg', 'Kente patterns on the booths, 2025', 'Booth with Kente pattern panels'],
            ['i/hb-windmill-2.jpg', 'Pattern detail, 2025', 'Close-up of patterned panels and cords'],
            [
              'i/hb-windmill-3.jpg',
              'A booth in the AfroVillage, 2025',
              'Food booth with Kente panels and a line of people',
            ],
          ],
          lucky: [
            ['i/hb-lucky-1.jpg', 'Raising the bramble frames, 2025', 'Crew raising a tall wooden A-frame'],
            ['i/hb-lucky-2.jpg', 'Lucky Bramble, 2025', 'Tall slatted wooden A-frames'],
            ['i/hb-lucky-3.jpg', 'Lucky Bramble at night, 2025', 'Lit wooden A-frames at night'],
          ],
          farmhouse: [
            [
              'i/hb-farmhouse-1.jpg',
              'The timber spine at the entry, 2025',
              'People walking through a timber A-frame entry',
            ],
            ['i/hb-farmhouse-2.jpg', 'Walking the spine, 2025', 'Timber A-frame tunnel'],
            ['i/hb-farmhouse-3.jpg', 'The spine at dusk, 2025', 'Timber A-frame tunnel lit at dusk'],
          ],
          curation: [
            ['i/hb-curation-1.jpg', 'Long tables in the woods, 2022', 'Long dinner tables set in a forest clearing'],
            [
              'i/hb-curation-2.jpg',
              'A dinner set for the evening, 2023',
              'Woodland dinner setting with tables and a tent',
            ],
            ['i/hb-curation-3.jpg', 'Plates ready to go out, 2024', 'Rows of green plates being plated'],
          ],
          refuge: [
            ['i/hb-refuge-1.jpg', 'The way in, 2025', 'Red and white banners at the Refuge entrance'],
            ['i/hb-refuge-2.jpg', 'The Refuge sign, 2025', 'Painted Refuge sign among branches'],
            ['i/hb-refuge-3.jpg', 'The cedar showers, 2025', 'Shower area with a hand-painted sign'],
          ],
          coyote: [
            ['i/hb-coyote-1.jpg', 'Coyote Cove, 2025', 'Painted estuary set pieces in the Coyote neighborhood'],
            ['i/hb-coyote-2.jpg', 'A woven play structure, 2025', 'Curved woven wooden play structure'],
            ['i/hb-coyote-3.jpg', 'Salmon over the meadow, 2025', 'Hanging fish sculptures over a play deck'],
          ],
          courtyard: [
            ['i/hb-courtyard-1.jpg', 'The Gravity Pool arches, 2025', 'Arching wooden ribs of the Gravity Pool'],
            ['i/hb-courtyard-2.jpg', 'The steelhead spine, 2025', 'Wooden ribs with light bars'],
            ['i/hb-courtyard-3.jpg', 'Gravity Pool at night, 2025', 'Crowd inside the lit Gravity Pool at night'],
          ],
          market: [
            ['i/hb-market-1.jpg', 'Raising a peak, 2025', 'Crew lifting a large wall panel into place'],
            ['i/hb-market-2.jpg', 'The first peak standing, 2025', 'Volunteers bracing a tall framed panel'],
            ['i/hb-market-3.jpg', 'Framing the mountains, 2025', 'Tall framed panels under construction'],
          ],
          orchard: [
            ['i/hb-orchard-1.jpg', 'The Orchard Lounge, 2025', 'People sitting in a wooden lounge room'],
            [
              'i/hb-orchard-2.jpg',
              'Festival memories on the walls, 2025',
              'Wooden wall with records and framed photos',
            ],
            [
              'i/hb-orchard-3.jpg',
              'Twenty-five years of memorabilia, 2025',
              'Framed photos and a record on a lounge wall',
            ],
          ],
          woods: [
            [
              'i/hb-woods-1.jpg',
              'A woven portal on the trail in, 2019',
              'Woven branch portal over the trail to the Woods',
            ],
            [
              'i/hb-woods-2.jpg',
              'The arch into the Woods Stage, 2022',
              'Woven branch arch at the Woods Stage entrance',
            ],
            ['i/hb-woods-3.jpg', 'The canopy, rewoven from fallen limbs, 2026', 'Woven branch canopy with hanging art'],
          ],
        };
        o.buildPics = (HBP[hid2] || [])
          .filter(function (q) {
            var Y0 = String(st.hoodYear || '2026');
            return String(q[1]).indexOf(Y0) >= 0;
          })
          .map(function (q) {
            return { i: q[0], c: q[1], alt: q[2] };
          });
        o.hasBuildPics = o.buildPics.length > 0;
        /* Nov 15 (newcomers): the hero is a reel of the neighborhood's best shots (Home's curated list), so someone who has never been sees the place, not one photo */
        try {
          var RL = (NBHM[hid2] || [])
            .filter(function (u) {
              return u && u !== o.hdImg;
            })
            .slice(0, 4);
          if (RL.length) o.hdRot = NBR([o.hdImg].concat(RL), 0);
        } catch (e) {}
        o.hdKind = NBKD(hid2);
        o.hasT = !!H2.t;
        o.hdShort = H2.n || '';
        o.hdDesc = (function () {
          if (H2.dd) return H2.dd;
          var sn = function (t) {
            t = String(t || '')
              .trim()
              .replace(/\b(Mt|St|Dr|Mr|Mrs|Ms|Jr|vs)\. /g, '$1.\u00a0');
            return (t.match(/[\s\S]*?[.!?]["’”)]?(?=[ \t\n]+[A-Z“"‘(]|\s*$)/g) || [t])
              .map(function (x) {
                return x.trim();
              })
              .filter(Boolean);
          };
          var m = sn((H2.d || [])[0]);
          if (m.length < 2) m = m.concat(sn((H2.d || [])[1]).slice(0, 1));
          var two = m.slice(0, 2).join(' ');
          return (two.length > 320 ? m[0] : two) || '';
        })();
        var hv = !!(P.show && P.v);
        o.hdVidL = hv;
        o.hdVidR = hv;
        o.hdNoVid = !hv;
        o.hdColsCls = hv ? '' : 'pk-hd-nov';
        if (hv) {
          var cap = String(P.v.cap || '').trim();
          o.hdVCap = (cap ? cap + ' · ' : '') + (P.v.y ? 'Pickathon ' + P.v.y : '');
          o.hdSpin = P.ic || '';
        }
        o.hdNote = o.progNote || '';
        o.hdHasNote = !!o.hdNote && !!o.hasProg;
        o.sumCls =
          (cur &&
            cur.y &&
            String(cur.y) !== String(d.year || '') &&
            !((window.pkPY && window.pkPY(d, cur.y, hid2)) || {}).gone) ||
          !(o.hasProg || o.hdHasNote || o.hasAm || o.hasCamp)
            ? 'pk-off'
            : /* QC R3.5: no empty 'This summer at X' card (Orchard) */ 'pk-slim';
        /* Years (art review 11): one 'This summer at' design on every neighborhood page, camps included */ /* QA M17 (Nov 11): say each neighborhood's name the way its own copy says it ('Tour Lucky', 'Tour the Grove'), not a fixed 'Tour the X' */ o.hdTourN =
          (function () {
            var nm = String(H2.n || ''),
              bare = nm.replace(/^The /, '');
            if (/^The /.test(nm)) return 'the ' + bare;
            var tx = [H2.t, H2.hook, H2.d, H2.nx]
                .map(function (v) {
                  return Array.isArray(v) ? v.join(' ') : String(v || '');
                })
                .join(' '),
              q =
                bare.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
                '\\b(?!\\s+(?:[Ss]tage|[Nn]eighborhood|[Bb]arn|[Cc]af[eé]|[Bb]ar\\b))',
              withThe = (tx.match(new RegExp('\\b[Tt]he ' + q, 'g')) || []).length,
              all = (tx.match(new RegExp('\\b' + q, 'g')) || []).length;
            return (withThe * 2 > all ? 'the ' : '') + bare;
          })();
        var AMR = { 'Venue Entry/Exit': 'Entry and exit', DJ: 'DJ booth' };
        o.hdAm = (o.am || []).map(function (a) {
          return { n: AMR[a.n] || a.n, ic: a.ic };
        });
        var cr = (H2.crl || []).map(function (c) {
          return { k: c[0], v: c[1] };
        });
        if (
          (H2.sp || []).indexOf('hampton-lumber') >= 0 &&
          !cr.some(function (c) {
            return /lumber/i.test(c.k + ' ' + c.v);
          })
        )
          cr.push({ k: 'Lumber', v: 'Hampton Lumber' });
        o.hdCr = cr;
        o.hdHasCr = cr.length > 0;
        o.hdWho = cr.length > 0 || !!H2.nx;
        var HI = o.hdImg,
          used = {};
        used[HI] = 1;
        var yr = [];
        var B6 = (H2.by || {})['2026'];
        if (B6 && (B6.t || (B6.d || []).length)) {
          var im6 = (H2.hy || {})['2026'] || '';
          if (used[im6]) im6 = '';
          if (im6) used[im6] = 1;
          var l6 = String((B6.d || [])[0] || ''),
            s6 = l6.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [l6];
          yr.push({ y: '2026', b: B6.t || H2.n + ' 2026', l: s6.slice(0, 2).join(' ').trim(), img: im6 });
        }
        (o.pb || []).forEach(function (x) {
          var im = (H2.hy || {})[x.y] || x.img || '';
          if (used[im]) im = '';
          if (im) used[im] = 1;
          var dl = String(x.d || '');
          yr.push({ y: String(x.y), b: x.b, l: dl, img: im });
        });
        yr.sort(function (a, b) {
          return b.y < a.y ? -1 : b.y > a.y ? 1 : 0;
        });
        var shortL = function (t) {
          t = String(t || '')
            .trim()
            .replace(/\b(Mt|St|Dr|Mr|Mrs|Ms|Jr|vs)\. /g, '$1.\u00a0');
          var f = (t.match(/^[\s\S]*?[.!?](?=[ \t\n]+[A-Z“"‘(]|\s*$)/) || [t])[0];
          if (f.length > 120) {
            f = f.slice(0, 118).replace(/[\s,;:–—-]+\S*$/, '') + '…';
          }
          return f;
        };
        o.hdYr = yr.map(function (x) {
          x.l = shortL(x.l);
          return { y: x.y, b: x.b, l: x.l, hasL: !!x.l, img: x.img, hasImg: !!x.img, noImg: !x.img };
        });
        o.hdHasYr = yr.length > 0;
        o.hdMore = yr.length > 3;
        o.hdArr = function (e) {
          try {
            var b = e && e.target && e.target.closest ? e.target.closest('button') : null,
              w = b && b.closest('.pk-hd-yw'),
              r = w && w.querySelector('[data-hdrow]');
            if (!r) return;
            var dir = b.classList.contains('l') ? -1 : 1,
              card = r.firstElementChild,
              step = card ? card.getBoundingClientRect().width + 12 : r.clientWidth;
            r.scrollBy({ left: dir * step * 3, behavior: 'smooth' });
          } catch (x) {}
        };
        var pastHd =
          !!st.hoodYear && +st.hoodYear < 2026; /* Zale, Nov 13: past-year maps stay static until re-hooked */
        o.hdMap = !pastHd;
        o.hdMapGo = mm.show ? mm.goSel : o.onMap;
        o.hdWalk = '';
        if (!OFFMAP[hid2] && H2.p) {
          var nr = Object.keys(d.hoods)
            .filter(function (k) {
              return k !== hid2 && !OFFMAP[k] && d.hoods[k].p;
            })
            .sort(function (a, b) {
              return distance(hid2, a) - distance(hid2, b);
            })
            .slice(0, 3);
          if (nr.length)
            o.hdWalk =
              'Walk from ' +
              (H2.n || '') +
              ' · ' +
              nr
                .map(function (k) {
                  return d.hoods[k].n + ' ' + walkMin(hid2, k) + ' min';
                })
                .join(' · ');
        }
        o.hdHasWalk = !!o.hdWalk;
        /* Years package D (Nov 12, Zale Nov 11): a past year's page is that year's place: its name with "The ground that is X today" under it, a same-year hero (or the name set as type in the year's ink),
             year cards led by that year, that year's builders only (2026's hidden). A year with nothing on this ground keeps today's page with a one-line note. */
        o.whoH = 'Who built it';
        o.hasWhoH = true;
        o.whoCls = '';
        o.hdVidN = o.hdShort;
        o.pyCls = '';
        o.pySt = '';
        o.pyStripe = [];
        o.hasGround = false;
        o.pyGone = false;
        o.hasPyCap = false;
        o.pySlug = false;
        o.hdYr.forEach(function (x) {
          x.cls = '';
          x.tag = '';
          x.hasTag = false;
        });
        var PY = window.pkPY ? window.pkPY(d, cur && cur.y, hid2) : null;
        if (PY && PY.gone) {
          o.pyGone = true;
          o.pyNote = (H2.n || '') + ' isn’t in the ' + PY.y + ' schedule. This is ' + (H2.n || '') + ' today.';
          o.pyNoteL = 'Where it happened in ' + PY.y;
          o.pyNoteGo = function () {
            self.go('past', { y: PY.y });
            var n = 0,
              f = function () {
                var e = document.querySelector('#root .pk-hy');
                if (e) e.scrollIntoView({ block: 'start' });
                else if (++n < 20) setTimeout(f, 150);
              };
            setTimeout(f, 300);
          };
        } else if (PY && PY.pl) {
          var NM = PY.pl.n || H2.n || '',
            TD = H2.n || '',
            same = PY.nk(NM) === PY.nk(TD),
            BRp = (d.yearBrand || {})[PY.y] || {},
            nkA = window.__pkNK;
          o.n = NM;
          o.hdVidN = NM;
          o.hdKind = 'Pickathon ' + PY.y;
          o.hasWatch = false;
          o.pyCls = 'pk-hd-py';
          if (!same) {
            o.hasT = false;
            o.hasIc = false;
            o.hasGround = true;
            o.pyGround = 'The ground that is ' + TD + ' today';
          }
          var PBy =
            (H2.pb || []).filter(function (x) {
              return String(x.y) === PY.y;
            })[0] || null;
          if (!same) {
            o.hdDesc = PBy && PBy.d ? PBy.d : '';
          }
          /* hero: this place's own photo from that summer, else a photo from that year's catalog taken on this stage (tagged stage), headliners first, never a promo shot */
          var hero = '',
            hA = '',
            hBy = '',
            alt =
              ''; /* alt: the next-best photo of the same place that summer, for that year's card (never the hero twice) */
          (H2.hr || []).some(function (r) {
            if (String(r.y) === PY.y && r.i) {
              hero = r.i;
              hA = r.band || '';
              hBy = r.by || '';
              return true;
            }
            return false;
          });
          if (!hero) {
            var YPh = (d.yearPhotos || {})[PY.y] || {},
              ord = ((d.yearBill || {})[PY.y] || []).map(function (b) {
                return b.n;
              }),
              ks = Object.keys(YPh),
              rk = {};
            ord.forEach(function (n, i) {
              rk[nkA(n)] = i + 1;
            });
            ks.sort(function (a, b) {
              return (rk[nkA(a)] || 9999) - (rk[nkA(b)] || 9999);
            });
            ks.some(function (a) {
              var P = YPh[a];
              if (!P || !P.i || P.promo) return false;
              var sk = PY.nk(P.s);
              if (sk && (PY.stageKeys[sk] || sk === PY.nk(NM))) {
                if (!hero) {
                  hero = P.i;
                  hA = a;
                  hBy = P.ph || '';
                  return false;
                }
                alt = P.i;
                return true;
              }
              return false;
            });
          } else {
            (H2.hr || []).some(function (r) {
              if (String(r.y) === PY.y && r.i && r.i !== hero) {
                alt = r.i;
                return true;
              }
              return false;
            });
          }
          if (hero) {
            o.hdImg = hero;
            o.hdPos = '50% 22%';
            /* Gate 2 design 7: faces, not eyes, at 1440 */ o.hasPyCap = !!(hA || hBy);
            o.pyCap = [hA ? hA + ', ' + NM + ' ' + PY.y : '', hBy ? 'Photo ' + hBy : ''].filter(Boolean).join(' · ');
          } else {
            o.pySlug = true;
            o.pyCls += ' pk-hd-slug';
            o.hdImg = '';
            o.pySt =
              '--py-paper: ' +
              (BRp.paper || '#F2EDE3') +
              '; --py-ink: ' +
              (BRp.ink || '#2B2628') +
              '; --py-ink2: ' +
              (BRp.ink2 || BRp.ink || '#2B2628');
            o.pyStripe = (window.pkStripe(BRp).length ? window.pkStripe(BRp) : [BRp.ink || '#2B2628']).map(
              function (c) {
                return { st: 'background: ' + c };
              }
            );
          }
          /* who built it: that year's credits only */
          var crY = [];
          if (PBy) {
            if (PBy.de) crY.push({ k: 'Design', v: PBy.de });
            if (PBy.bu) crY.push({ k: 'Build', v: PBy.bu });
            if (PBy.eng) crY.push({ k: 'Engineering', v: PBy.eng });
          }
          o.hdCr = crY;
          o.hdHasCr = crY.length > 0;
          o.hasNx = !!(PBy && PBy.pt);
          o.nx = PBy && PBy.pt ? PBy.pt : '';
          o.hdWho = true;
          o.hasWhoH = crY.length > 0 || o.hasNx;
          o.whoH = 'Who built it in ' + PY.y;
          o.whoCls = o.hasWhoH
            ? ''
            : 'pk-hd-who1'; /* Gate 2 design 6: no builders that year, so the card is the pitch alone, one column */
          /* year cards follow the year: that year's card leads (made from its own name and hero when the year has no build card), marked as the year you're in */
          var L = o.hdYr.filter(function (x) {
            return x.y === PY.y;
          })[0];
          if (!L) L = { y: PY.y, b: NM, l: '', hasL: false, img: alt, hasImg: !!alt, noImg: !alt };
          else if (!L.hasImg && alt) {
            L.img = alt;
            L.hasImg = true;
            L.noImg = false;
          } else if (L.img === hero && L.img) {
            L.img = alt;
            L.hasImg = !!alt;
            L.noImg = !alt;
          }
          L.cls = 'pk-hd-ycur';
          L.tag = 'Pickathon ' + PY.y;
          L.hasTag = true;
          o.hdYr = [L].concat(
            o.hdYr.filter(function (x) {
              return x !== L && x.y !== PY.y;
            })
          );
          o.hdHasYr = true;
          o.hdMore = o.hdYr.length > 3;
        }
        var CG = (H2.cg || []).filter(function (g) {
          return g && g.i && g.i !== o.hdImg;
        });
        o.hasCg = H2.k === 'camp' && CG.length >= 2 && !(PY && PY.pl);
        o.cg = CG.slice(0, 4).map(function (g) {
          return {
            i: g.i,
            cap: [g.y ? 'Pickathon ' + g.y : '', g.by ? 'Photo ' + g.by : ''].filter(Boolean).join(' \u00b7 '),
            hasCap: !!(g.y || g.by),
          };
        }); /* Years (art review 11): camp pages get a short photo strip */
        (o.hdYr || []).forEach(function (x) {
          var B = (d.yearBrand || {})[x.y] || {},
            S = window.pkStripe(B);
          x.slugN = PY && PY.pl && x.y === PY.y ? PY.pl.n || H2.n : H2.n || '';
          x.slugSt =
            '--ys-paper: ' +
            (B.paper || '#F2EDE3') +
            '; --ys-ink: ' +
            (B.ink || '#2B2628') +
            '; --ys-ink2: ' +
            (B.ink2 || B.ink || '#2B2628');
          x.slugStripe = (S.length ? S : [B.ink || '#2B2628']).map(function (c) {
            return { st: 'background: ' + c };
          });
        }); /* Gate 2 design 8 */
        o.hasHdImg = !!o.hdImg;
        o.pyY = PY ? PY.y : '';
        if (!o.pySt) o.pySt = '';
        if (!o.pyStripe) o.pyStripe = [];
      })();
    })();
  }
};
