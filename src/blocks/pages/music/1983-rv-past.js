/* rv-past: the values the Year pages (Pickathon YYYY) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('past', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['past'] = function (C) {
  'use strict';
  var ALI = C.ALI,
    FILMPLAY = C.FILMPLAY,
    FILMQ = C.FILMQ,
    NBR = C.NBR,
    SEA = C.SEA,
    VIDS = C.VIDS,
    archAll = C.archAll,
    archCard = C.archCard,
    d = C.d,
    goWatch = C.goWatch,
    nmKg = C.nmKg,
    openA = C.openA,
    out = C.out,
    pastKey = C.pastKey,
    phone = C.phone,
    self = C.self,
    st = C.st,
    vInYear = C.vInYear,
    vRange = C.vRange,
    vYT = C.vYT,
    vidFor = C.vidFor,
    vidOf = C.vidOf;
  var yrProof = function (k) {
    try {
      if (!d || !d.past || !/^\d{4}$/.test(String(k))) return { has: false, items: [], line: '' };
      var n = +k,
        y =
          d.past.years.filter(function (q) {
            return q.y === k;
          })[0] || {},
        acts = y.all && y.all.length ? y.all : y.names || [];
      var AA = archAll()
        .filter(function (x) {
          return x.cat === 'music' && (x.years || []).map(Number).indexOf(n) >= 0;
        })
        .sort(function (p, q) {
          return p.rank - q.rank;
        });
      var disc = AA.filter(function (x) {
          return !x.dc && !x.leg;
        }),
        leg = AA.filter(function (x) {
          return x.leg;
        }),
        dcs = AA.filter(function (x) {
          return x.dc;
        });
      var GL = {
        indie: 'Indie rock & pop',
        folk: 'Folk & songwriters',
        country: 'Country & Americana',
        bluegrass: 'Bluegrass & string band',
        soul: 'Soul, funk & blues',
        global: 'Latin & global',
        punk: 'Punk & heavy',
        jazz: 'Jazz',
        psych: 'Psychedelic',
        americana: 'Country & Americana',
        blues: 'Soul, funk & blues',
        hiphop: 'Hip-hop',
        electronic: 'Electronic & dance',
        experimental: 'Experimental & jams',
      };
      var seen = {},
        items = [];
      [
        [disc, 'Discovery', '#9FCB8A', 'disc'],
        [leg, 'Legend', '#D6B54A', 'leg'],
        [dcs, 'Deep cut', '#7FD3E6', 'deep'],
      ].forEach(function (G) {
        G[0].forEach(function (x) {
          if (seen[x.n]) return;
          seen[x.n] = 1;
          items.push({
            n: x.n,
            l: String(x.line || '')
              .replace(/\s+/g, ' ')
              .trim(),
            hasL: !!x.line,
            img: x.img || '',
            hasImg: !!x.img,
            kind: G[1],
            kc: G[2],
            kk: G[3],
            g: x.g || '',
            gl: GL[x.g] || '',
            mu: x.vu || '',
            mt: x.vt || '',
            hasV:
              !!x.vu &&
              /Pickathon/.test(x.vt || '') &&
              !/^Listen/.test(x.vt || '') &&
              (function (t) {
                var m = /20\d\d/.exec(t);
                return !m || +m[0] < 2025 || +m[0] === n;
              })(x.vt || ''),
            pf: '',
            hasPf: false,
            fy: String(Math.min.apply(null, (x.years || []).map(Number).filter(Boolean)) || ''),
          });
        });
      });
      var YB = (d.yearBill || {})[k];
      if (YB) {
        var KL = {
            disc: ['Discovery', '#9FCB8A'],
            leg: ['Legend', '#D6B54A'],
            deep: ['Deep cut', '#7FD3E6'],
            none: ['', '#9A9486'],
            fam: ['Family', '#C9A7E0'],
          },
          nkb = window.__pkNK,
          arch = {};
        AA.forEach(function (x) {
          arch[nkb(x.n)] = x;
        });
        var YPH = (d.yearPhotos || {})[k] || null,
          YVR = new RegExp('Pickathon\\s+' + k);
        /* A14 (Zale, Nov 11): 2007-2013 only, an act with no same-year photo may show a same-year video still; a real photo always wins */ var STY =
            (d.tileStillYears || []).map(Number).indexOf(+k) >= 0,
          STILL = function (nm) {
            try {
              var q = window.__pkNK,
                kk = q(nm),
                L = (typeof VIDS !== 'undefined' ? VIDS : []).filter(function (v) {
                  return v && v.a && +v.y === +k && q(v.a) === kk && !v.cad && !v.nonact && !v.un;
                });
              L.sort(function (p, r) {
                return (p.f || p.t ? 1 : 0) - (r.f || r.t ? 1 : 0) || (r.v || 0) - (p.v || 0);
              });
              for (var i = 0; i < L.length; i++) {
                var o = vYT(L[i]),
                  u = o.thBig || o.th || L[i].th || '';
                if (u) return u;
              }
              return '';
            } catch (e) {
              return '';
            }
          };
        var NFU = function (u) {
          try {
            if (!u) return '';
            var F = window.__pkFullSet;
            if (!F) {
              F = window.__pkFullSet = {};
              ((d && d.videos) || []).forEach(function (v) {
                if (v && (v.f === 1 || (v.t && v.t >= 25) || /full set/i.test(v.s || ''))) {
                  if (v.id) F[String(v.id).replace(/^vm/, '')] = 1;
                  if (v.vm) F[String(v.vm)] = 1;
                }
              });
            }
            var m =
              String(u).match(/(?:youtu\.be\/|[?&]v=|\/embed\/)([\w-]{11})/) ||
              String(u).match(/vimeo\.com\/(?:video\/)?(\d+)/);
            return m && F[m[1]] ? '' : u;
          } catch (e) {
            return u || '';
          }
        };
        items = YB.map(function (b) {
          var x = arch[nkb(b.n)] || {},
            vfb = NFU(x.vu) && YVR.test(x.vt || '') ? null : vidFor(b.n, [+k]),
            yph = YPH ? YPH[b.n] || null : null,
            yst,
            yimg;
          if (yph && yph.promo) yph = null;
          yst = !yph && STY ? STILL(b.n) : '';
          yimg = yph ? yph.i : yst;
          /* Years (art review 12): same-year only on every year, never a promo shot (2011 Ray Wylie Hubbard) and never an archive image when a year has no photo list (2002) */ return {
            n: b.n,
            l: String((b.f && b.l) || x.line || '')
              .replace(/\s+/g, ' ')
              .trim(),
            hasL: !!((b.f && b.l) || x.line),
            img: yimg,
            hasImg: !!yimg,
            kind: b.c || (KL[b.k] || KL.none)[0],
            kc: (KL[b.k] || KL.none)[1],
            kk: KL[b.k] ? b.k : 'none',
            fm: !!b.f,
            cat: b.f ? b.lu || String(b.c || '').split(/\s/)[0] || 'Other' : 'Music',
            g: b.g || '',
            gl: '',
            m: b.m || 0,
            tier: b.f
              ? b.t
              : b.k === 'leg' || b.k === 'disc'
                ? (b.m || 0) >= 7
                  ? 1
                  : 2
                : (b.m || 0) >= 7
                  ? 2
                  : (b.m || 0) >= 5
                    ? 3
                    : 4,
            mu: NFU((vfb && vfb.u) || x.vu || ''),
            mt: NFU((vfb && vfb.u) || x.vu || '') ? (vfb && vfb.t) || x.vt || '' : '',
            hasV:
              !!NFU((vfb && vfb.u) || x.vu) &&
              /Pickathon/.test((vfb && vfb.t) || x.vt || '') &&
              !/^Listen/.test((vfb && vfb.t) || x.vt || '') &&
              (function (t) {
                var m = /20\d\d/.exec(t);
                return !m || +m[0] < 2025 || +m[0] === n;
              })((vfb && vfb.t) || x.vt || '') &&
              (!YPH || YVR.test((vfb && vfb.t) || x.vt || '')),
            pf: '',
            hasPf: false,
            fy: String(Math.min.apply(null, (x.years || [n]).map(Number).filter(Boolean)) || ''),
          };
        });
      }
      var mn = disc
        .slice(0, 2)
        .concat(leg.slice(0, 1))
        .map(function (x) {
          return x.n;
        });
      if (mn.length < 3)
        mn = mn.concat(
          disc
            .slice(2)
            .concat(leg.slice(1), dcs)
            .slice(0, 3 - mn.length)
            .map(function (x) {
              return x.n;
            })
        );
      if (mn.length < 2) mn = acts.slice(0, 3);
      var line =
        mn.length > 1
          ? mn.slice(0, -1).join(', ') +
            ' and ' +
            mn[mn.length - 1] +
            ' all played one farm' +
            (n >= 2025 ? ' this year.' : ' that summer.')
          : '';
      var YS = (d.yearStory || {})[k] || {};
      if (YS.headline) line = YS.headline;
      var PRF = {};
      (YS.acts || []).forEach(function (a) {
        PRF[a.n] = a;
      });
      var FCs = [],
        POP = st.pfY === k ? st.pfOP || '' : '',
        FKs = st.pfY === k ? st.pfKs || [] : [],
        FGs = st.pfY === k ? st.pfGs || [] : [],
        FMs = st.pfY === k ? st.pfFm || [] : [],
        POPEN = st.pfY === k ? st.pfOpen || '' : '',
        LNS = st.pfY === k ? st.pfLn || '' : '';
      var nkx = window.__pkNK;
      var FOLD = {
        indie: 'Indie rock & pop',
        folk: 'Folk & songwriters',
        country: 'Country & Americana',
        americana: 'Country & Americana',
        bluegrass: 'Bluegrass & string band',
        soul: 'Soul, funk & blues',
        blues: 'Soul, funk & blues',
        global: 'Latin & global',
        punk: 'Punk & heavy',
        jazz: 'Jazz',
        psych: 'Psychedelic',
        hiphop: 'Hip-hop',
        electronic: 'Electronic & dance',
        experimental: 'Experimental & jams',
      };
      var GK = window.__pkGK;
      if (!GK) {
        GK = window.__pkGK = {};
        var GT0 = d.lnt || {};
        Object.keys(GT0).forEach(function (a0) {
          GK[nkx(a0)] = GT0[a0];
        });
      }
      var LNAMES = ['Family', 'DJs', 'Wellness', 'Literary', 'Food', 'Craft', 'Curation', 'Comedy'],
        LCOL = {
          Family: '#C9A7E0',
          DJs: '#7FD3E6',
          Wellness: '#9FCB8A',
          Literary: '#F2B33D',
          Food: '#E09A6B',
          Craft: '#D6B54A',
          Curation: '#B7A6E0',
          Comedy: '#E27D7D',
        },
        LHEAD = { Music: 'Genre', DJs: 'Sound' },
        LPL = {
          Music: 'artists',
          Family: 'family acts',
          DJs: 'DJs',
          Wellness: 'wellness listings',
          Literary: 'writers',
          Food: 'food vendors',
          Craft: 'craft vendors',
          Curation: 'chefs',
          Comedy: 'comedians',
        },
        LSG = {
          Music: 'artist',
          Family: 'family act',
          DJs: 'DJ',
          Wellness: 'wellness listing',
          Literary: 'writer',
          Food: 'food vendor',
          Craft: 'craft vendor',
          Curation: 'chef',
          Comedy: 'comedian',
        };
      items.forEach(function (x) {
        var c0 = x.cat || 'Music';
        x.lg = LNAMES.indexOf(c0) >= 0 ? c0 : 'Music';
        if (x.lg === 'Music') {
          var t0 = GK[nkx(x.n)] || (FOLD[x.g] ? [FOLD[x.g]] : []);
          x.gn = t0;
          x.gt1 = t0[0] || '';
        } else {
          x.gn = [];
          x.gt1 = '';
        }
      });
      var NMR = (d.yln || {})[k] || {},
        nmBy = {},
        CO = { leg: 0, disc: 1, deep: 2, none: 3 },
        ALx = d.actAlias || {},
        nkxA = function (x) {
          var q = nkx(x);
          return ALx[q] || q;
        };
      LNAMES.forEach(function (L) {
        var rows = NMR[L] || [],
          rowBy = {},
          seenL = {},
          out = [];
        rows.forEach(function (r) {
          rowBy[nkxA(r.n)] = r;
        });
        items
          .filter(function (x) {
            return x.lg === L;
          })
          .forEach(function (x) {
            var r = rowBy[nkxA(x.n)];
            seenL[nkxA(x.n)] = 1;
            out.push({ n: x.n, card: x, gn: (r && r.t) || [], kk: x.kk, vin: !!(r && r.v), am: !!(r && r.a) });
          });
        rows.forEach(function (r) {
          if (seenL[nkxA(r.n)]) return;
          seenL[nkxA(r.n)] = 1;
          out.push({ n: r.n, card: null, gn: r.t || [], kk: 'none', vin: !!r.v, am: !!r.a });
        });
        out.sort(function (a, b) {
          return (
            (a.card ? 0 : 1) - (b.card ? 0 : 1) ||
            (a.card ? CO[a.kk] - CO[b.kk] || (b.card.m || 0) - (a.card.m || 0) : 0) ||
            a.n.localeCompare(b.n)
          );
        });
        nmBy[L] = out;
      });
      var musN = items.filter(function (x) {
        return x.lg === 'Music';
      }).length;
      var tabsR = LNAMES.filter(function (L) {
        return nmBy[L].length > 0;
      })
        .map(function (L) {
          return {
            L: L,
            n:
              nmBy[L].filter(function (x) {
                return x.card;
              }).length || nmBy[L].length,
          };
        })
        .sort(function (a, b) {
          return b.n - a.n || a.L.localeCompare(b.L);
        });
      if (musN) tabsR.unshift({ L: 'Music', n: musN });
      var LN =
          LNS &&
          tabsR.some(function (t) {
            return t.L === LNS;
          })
            ? LNS
            : tabsR[0]
              ? tabsR[0].L
              : 'Music',
        isM = LN === 'Music';
      var chip = function (on) {
        return (
          'flex: none; min-height: 38px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; ' +
          (on
            ? 'background: #F2EDE3; color: #12160F; border: 1px solid #F2EDE3'
            : 'background: transparent; color: #F2EDE3; border: 1px solid #727D6B')
        );
      };
      var setP = function (o) {
        return function () {
          self.setState(
            Object.assign({ pfY: k, pfLn: LN, pfKs: FKs, pfGs: FGs, pfFm: FMs, pfOP: POP, pfOpen: POPEN }, o)
          );
        };
      };
      var tog = function (arr, v) {
        var a = arr.slice(),
          q = a.indexOf(v);
        if (q >= 0) a.splice(q, 1);
        else a.push(v);
        return a;
      };
      var noop = function () {};
      var poolAll = isM
        ? items.filter(function (x) {
            return x.lg === 'Music';
          })
        : nmBy[LN];
      var passK = function (x) {
          return !isM || !FKs.length || FKs.indexOf(x.kk) >= 0;
        },
        passF = function (x) {
          return !FMs.length || (FMs.indexOf('All vinyl') >= 0 && !!x.vin);
        },
        passG = function (x) {
          return (
            !FGs.length ||
            (x.gn || []).some(function (g) {
              return FGs.indexOf(g) >= 0;
            })
          );
        };
      var dimS = '; opacity: .4; cursor: default';
      var kcount = function (kk) {
          return poolAll.filter(function (x) {
            return x.kk === kk && passF(x) && passG(x);
          }).length;
        },
        kcAll = function (kk) {
          return poolAll.filter(function (x) {
            return x.kk === kk;
          }).length;
        };
      var kindsD = [
        ['disc', 'Discoveries'],
        ['leg', 'Legends'],
        ['deep', 'Deep cuts'],
        ['none', 'Also played'],
      ].filter(function (q) {
        return kcAll(q[0]) > 0;
      });
      var kchips =
        isM && kindsD.length > 1
          ? [
              {
                t:
                  'Everyone ' +
                  poolAll.filter(function (x) {
                    return passF(x) && passG(x);
                  }).length,
                on: !FKs.length ? 'true' : 'false',
                dis: 'false',
                dim: false,
                style: chip(!FKs.length),
                pick: setP({ pfKs: [] }),
              },
            ].concat(
              kindsD.map(function (q) {
                var on = FKs.indexOf(q[0]) >= 0,
                  n0 = kcount(q[0]),
                  dim = !n0 && !on;
                return {
                  t: q[1] + ' ' + n0,
                  on: on ? 'true' : 'false',
                  dis: dim ? 'true' : 'false',
                  dim: dim,
                  style: chip(on) + (dim ? dimS : ''),
                  pick: dim ? noop : setP({ pfKs: tog(FKs, q[0]) }),
                };
              })
            )
          : [];
      var gAll = {},
        gCur = {};
      poolAll.forEach(function (x) {
        (x.gn || []).forEach(function (g) {
          gAll[g] = (gAll[g] || 0) + 1;
        });
      });
      poolAll
        .filter(function (x) {
          return passK(x) && passF(x);
        })
        .forEach(function (x) {
          (x.gn || []).forEach(function (g) {
            gCur[g] = (gCur[g] || 0) + 1;
          });
        });
      var gNames =
        poolAll.length > 5
          ? Object.keys(gAll)
              .filter(function (g) {
                return gAll[g] < poolAll.length;
              })
              .sort(function (a, b) {
                return gAll[b] - gAll[a] || a.localeCompare(b);
              })
          : [];
      var gchips = gNames.map(function (g) {
        var on = FGs.indexOf(g) >= 0,
          dim = !gCur[g] && !on;
        return {
          t: g + ' ' + (gCur[g] || 0),
          on: on ? 'true' : 'false',
          dis: dim ? 'true' : 'false',
          dim: dim,
          style: chip(on) + (dim ? dimS : ''),
          pick: dim ? noop : setP({ pfGs: tog(FGs, g), pfOP: '' }),
        };
      });
      var fmAll = poolAll.filter(function (x) {
        return x.vin;
      }).length;
      var fchips = fmAll
        ? [
            {
              t:
                'All vinyl ' +
                poolAll.filter(function (x) {
                  return x.vin && passK(x) && passG(x);
                }).length,
              on: FMs.indexOf('All vinyl') >= 0 ? 'true' : 'false',
              dis: 'false',
              dim: false,
              style: chip(FMs.indexOf('All vinyl') >= 0),
              pick: setP({ pfFm: tog(FMs, 'All vinyl') }),
            },
          ]
        : [];
      items.forEach(function (x) {
        var P = PRF[x.n];
        if (P && P.proof && P.confidence !== 'low') {
          x.pf = P.proof;
          x.hasPf = true;
        }
      });
      var visAll = poolAll.filter(function (x) {
        return passK(x) && passF(x) && passG(x);
      });
      var pool = isM ? poolAll : [],
        vis = isM ? visAll : [],
        cchips = [],
        FCe = [LN],
        fCx = 0,
        musicOn = isM,
        pills = [];
      var sumOf = function (arr, all) {
        return arr.length ? (arr.length > 2 ? arr.length + ' picked' : arr.join(', ')) : all;
      };
      var KLab = { disc: 'Discoveries', leg: 'Legends', deep: 'Deep cuts', none: 'Also played' };
      var nmList = isM
        ? []
        : visAll.map(function (x) {
            var cd = x.card,
              parts = String(x.n).split(/\s*\|\s*/),
              rest = parts.slice(1).join(' · ');
            var sub = x.am
              ? 'Amenity · ' + LN
              : cd
                ? cd.kind
                : [x.gn[0] || (LN === 'Comedy' ? 'Stand-up' : ''), rest, x.vin ? 'All vinyl' : '']
                    .filter(Boolean)
                    .join(' · ') || LN;
            var im = cd && cd.img ? cd.img : '';
            return {
              n: parts[0],
              sub: sub,
              kc: LCOL[LN] || '#9A9486',
              phB: '',
              hasPhB: false,
              phBg: ((d.yearBrand || {})[k] || {}).paper || '#F2EDE3',
              isCard: !!cd,
              notCard: !cd,
              img: im,
              hasImg: !!im,
              noImg: !im,
              open: cd
                ? function (e) {
                    try {
                      if (e && e.preventDefault) e.preventDefault();
                    } catch (er) {}
                    self.go('act', { n: cd.n, y: k });
                  }
                : noop,
            };
          });
      (function () {
        var fi = -1;
        nmList.forEach(function (x, i) {
          if (fi < 0 && !x.isCard) fi = i;
        });
        if (fi > 0) {
          var nn = nmList.length - fi;
          nmList.splice(fi, 0, { n: 'Also on the lineup \u00b7 ' + nn, isHead: true, isCard: false, notCard: false });
        }
      })();
      var TD = [
        ['leg', 'Legends', '#D6B54A', 'clamp(24px, 3.4vw, 36px)'],
        ['disc', 'Discoveries', '#9FCB8A', 'clamp(20px, 2.6vw, 28px)'],
        ['deep', 'Deep cuts', '#7FD3E6', 'clamp(16px, 2vw, 20px)'],
      ];
      var tiers = TD.map(function (t) {
        var L = vis.filter(function (x) {
          return x.kk === t[0];
        });
        return {
          t: t[1],
          c: t[2],
          n: L.length,
          names: L.map(function (x) {
            var on = POPEN === x.n;
            return {
              n: x.n,
              st:
                'display: inline-block; margin: 2px 14px 4px 0; padding: 2px 0; border: 0; border-bottom: 2px solid ' +
                (on ? t[2] : 'transparent') +
                '; background: transparent; color: ' +
                (on ? t[2] : '#F2EDE3') +
                '; font-family: Bricolage Grotesque, sans-serif; font-weight: 800; font-size: ' +
                t[3] +
                '; line-height: 1.15; cursor: pointer',
              pick: setP({ pfOpen: on ? '' : x.n }),
            };
          }),
        };
      }).filter(function (t) {
        return t.n > 0;
      });
      var panel = POPEN
        ? items.filter(function (x) {
            return x.n === POPEN;
          })[0]
        : null;
      if (panel && panel.mu) {
        panel = Object.assign({}, panel, {
          play: (function (pp) {
            return function (e) {
              try {
                if (e && e.preventDefault) e.preventDefault();
              } catch (er) {}
              if (window.__pkRadio) window.__pkRadio([{ u: pp.mu, a: pp.n, y: k }], '');
            };
          })(panel),
        });
      }
      var tot3 = vis.length || 1,
        bar = TD.concat([['none', 'Also played', '#9A9486']]).map(function (t) {
          var c = vis.filter(function (x) {
            return x.kk === t[0];
          }).length;
          var ca = pool.filter(function (x) {
            return x.kk === t[0];
          }).length;
          return {
            w: ((100 * c) / tot3).toFixed(1) + '%',
            st: 'width: ' + ((100 * c) / tot3).toFixed(1) + '%; background: ' + t[2] + '; height: 100%',
            ok: c > 0,
            l: c + ' ' + t[1].toLowerCase(),
            all: ca,
            c: c,
            nm: t[1],
            col: t[2],
          };
        });
      var hasF0 = !!(FKs.length || FGs.length);
      var barL =
        (hasF0 ? vis.length + ' of ' + pool.length + ' shown' : pool.length + ' artists') +
        ' · ' +
        bar
          .filter(function (b) {
            return b.ok;
          })
          .map(function (b) {
            return b.l;
          })
          .join(' · ');
      var clear = setP({ pfKs: [], pfGs: [], pfFm: [], pfOP: '', pfOpen: '' });
      var MORE = st.pfY === k && !!st.pfMore;
      var showG = gchips.length > 0 && (MORE || FGs.length > 0);
      var nk3 = window.__pkNK,
        byN = {};
      items.forEach(function (x) {
        byN[nk3(x.n)] = x;
      });
      var chOpen = function (nm) {
        var z = byN[nk3(nm)];
        var nn = z ? z.n : nm;
        return function (e) {
          try {
            if (e && e.preventDefault) e.preventDefault();
          } catch (er) {}
          self.go('act', { n: nn, y: k });
        };
      };
      var chAct = function (nm) {
        var x = byN[nk3(nm)] || {
          n: nm,
          l: '',
          img: '',
          hasImg: false,
          mu: '',
          mt: '',
          hasV: false,
          kind: '',
          kc: '#B9B3A6',
          fy: '',
        };
        var P = PRF[x.n] || PRF[nm] || {};
        var pf = P.proof && P.confidence !== 'low' ? P.proof : '';
        var wl0 = x.mt;
        if (x.hasV && x.mu) {
          var wv0 = (typeof VIDS !== 'undefined' ? VIDS : []).filter(function (w) {
            return (w.id && x.mu.indexOf(w.id) >= 0) || (w.vm && x.mu.indexOf(w.vm) >= 0);
          })[0];
          var vn0 = wv0 && wv0.vn ? String(wv0.vn) : '';
          var WH = {
            'Slab Sessions': 'on the Slab',
            'Pumphouse Sessions': 'at the Pumphouse',
            'Edge Sessions': 'at the Edge',
            Edge: 'at the Edge',
            'On The Farm Sessions': 'on the farm',
            'Galaxy Barn': 'at the Galaxy Barn',
            'Lucky Barn': 'at the Lucky Barn',
            'Cherry Hill': 'at Cherry Hill',
            Grove: 'at the Grove',
            Windmill: 'at Windmill',
            Woods: 'on the Woods stage',
            'Woods Stage': 'on the Woods stage',
            Paddock: 'on the Paddock stage',
            'Paddock Stage': 'on the Paddock stage',
          };
          wl0 = 'Watch ' + x.n + (WH[vn0] ? ' ' + WH[vn0] : '');
          if (wl0.length > 30) wl0 = 'Watch ' + x.n;
        }
        return {
          open: chOpen(x.n),
          n: x.n,
          l: pf ? '' : x.l,
          hasL: !pf && !!x.l,
          pf: pf,
          hasPf: !!pf,
          img: x.img,
          hasImg: !!x.img,
          mu: x.mu,
          mt: wl0,
          hasV: !!x.hasV,
          hasA: !x.hasV && /^Listen to Pickathon/.test(x.mt || '') && /spotify/.test(x.mu || ''),
          kind: x.kind,
          kc: x.kc,
          lab: [x.kind, x.gt1 || (typeof GL !== 'undefined' ? GL[x.g] : '') || ''].filter(Boolean).join(' \u00b7 '),
          hasLab: !!x.kind,
          ok: !!pf || !!x.l,
        };
      };
      var chapters = (YS.scenes || [])
        .slice(0, 2)
        .map(function (c) {
          var A = (c.acts || [])
            .map(chAct)
            .filter(function (a) {
              return a.ok;
            })
            .sort(function (p, q) {
              return (q.hasImg ? 1 : 0) - (p.hasImg ? 1 : 0) || (q.hasPf ? 1 : 0) - (p.hasPf ? 1 : 0);
            })
            .slice(0, 3);
          var im = A.filter(function (a) {
            return a.hasImg;
          })[0];
          var bg = c.big && c.big.i ? c.big : null;
          return {
            t: c.name,
            x: c.blurb,
            acts: A,
            open: chOpen(bg ? bg.n : im ? im.n : ''),
            img: bg ? bg.i : im ? im.img : '',
            hasImg: !!bg || !!im,
            names: (c.acts || []).slice(0, 6).join(' · '),
          };
        })
        .filter(function (c) {
          return c.acts.length > 0;
        });
      var legA = items
        .filter(function (x) {
          return x.kk === 'leg';
        })
        .slice(0, 4)
        .map(function (x) {
          return chAct(x.n);
        });
      if (YS.legends_note && legA.length) {
        var li = legA.filter(function (a) {
          return a.hasImg;
        })[0];
        var lb = YS.legends_big && YS.legends_big.i ? YS.legends_big : null;
        chapters.push({
          t: 'Legends who chose to come',
          x: YS.legends_note,
          acts: legA.slice(0, 2),
          open: chOpen(lb ? lb.n : li ? li.n : ''),
          img: lb ? lb.i : li ? li.img : '',
          hasImg: !!lb || !!li,
          names: '',
        });
      }
      chapters.forEach(function (c, i) {
        c.flip = i % 2 === 1 ? 'pk-flip' : '';
      });
      var bill = { has: false, b1: [], b2: [], b3: [] };
      if (YB) {
        var mk = function (x) {
          var o = Object.assign({}, x);
          o.gl = x.gt1 || GL[x.g] || '';
          o.pl = String(x.mt || '').replace(/^[\u25b6\u25b8\s]+/, '');
          if (!x.hasImg && o.gl) o.gl = String(o.gl).split(/\s*(?:&|,|\band\b|\/)\s*/)[0];
          /* Gate 2 design 5: a bill slug's kind line is the first genre word ('Bluegrass'), never cut with an ellipsis */ o.sub =
            [x.kind, o.gl].filter(Boolean).join(' \u00b7 ');
          o.noImg = !x.hasImg;
          o.phB = '';
          o.hasPhB = false;
          /* Years B: a tile with no same-year photo is a bill slug (the name set as type), never the year's art repeated */ /* no img without a src (1999 has no poster card) */ o.phBg =
            ((d.yearBrand || {})[k] || {}).paper || '#F2EDE3';
          o.showV = false;
          var PSx = st.pstars || [],
            on0 = PSx.some(function (z) {
              return z.y === k && z.n === x.n;
            });
          o.starOn = on0 ? 'true' : 'false';
          o.starIcon = on0 ? '\u2605' : '\u2606';
          o.starL = (on0 ? 'Remove ' : 'Star ') + x.n;
          o.star = function (e) {
            try {
              if (e && e.preventDefault) e.preventDefault();
              if (e && e.stopPropagation) e.stopPropagation();
            } catch (er) {}
            self.pStar(x.n, k);
          };
          o.play = function (e) {
            try {
              if (e && e.preventDefault) e.preventDefault();
              if (e && e.stopPropagation) e.stopPropagation();
            } catch (er) {}
            if (x.mu && window.__pkRadio) window.__pkRadio([{ u: x.mu, a: x.n, y: k }], 'Pickathon ' + k);
          };
          o.open = function (e) {
            try {
              if (e && e.preventDefault) e.preventDefault();
            } catch (er) {}
            self.go('act', { n: x.n, y: k });
          };
          o.pick = function () {
            self.setState({ pfY: k, pfKs: FKs, pfGs: FGs, pfOpen: POPEN === x.n ? '' : x.n });
            setTimeout(function () {
              try {
                var e = document.querySelector('.pk-pfc');
                if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' });
              } catch (e2) {}
            }, 80);
          };
          return o;
        };
        var V2 = vis.map(mk);
        V2 = V2.map(function (x, i) {
          return [x, i];
        })
          .sort(function (p, q) {
            return (
              p[0].tier - q[0].tier ||
              (CO[p[0].kk] === undefined ? 9 : CO[p[0].kk]) - (CO[q[0].kk] === undefined ? 9 : CO[q[0].kk]) ||
              (q[0].m || 0) - (p[0].m || 0) ||
              String(p[0].n).localeCompare(String(q[0].n))
            );
          })
          .map(function (z) {
            return z[0];
          });
        bill = {
          has: true,
          b1: V2.filter(function (x) {
            return x.tier === 1;
          }),
          b2: V2.filter(function (x) {
            return x.tier === 2;
          }),
          b3: V2.filter(function (x) {
            return x.tier >= 3 && !x.fm;
          }),
          b4: V2.filter(function (x) {
            return x.fm;
          }),
        };
        var BM = bill.b3
          .filter(function (x) {
            return x.hasV && x.hasImg;
          })
          .slice(0, 8);
        bill.bm = BM;
        bill.hm = BM.length >= 3;
        if (bill.hm)
          bill.b3 = bill.b3.filter(function (x) {
            return BM.indexOf(x) < 0;
          });
        bill.h4 = bill.b4.length > 0;
        bill.h1 = bill.b1.length > 0;
        bill.h2 = bill.b2.length > 0;
        bill.h3 = bill.b3.length > 0;
        /* class shelves (Zale, Nov 8, Option A; lineup_filter.md): one swipe row per class on phone and tablet, See all opens a grid */
        var SHK = [
            ['leg', 'Legends', 'Already legends in their world when they played.', '#D6B54A', 1],
            ['disc', 'Discoveries', 'Small rooms before Pickathon, big rooms right after.', '#9FCB8A', 1],
            ['deep', 'Deep cuts', 'Loved by the people who know.', '#7FD3E6', 0],
            ['none', 'Also played', 'The rest of the bill.', '#9A9486', 0],
          ],
          shAll = V2.filter(function (x) {
            return !x.fm;
          });
        bill.shOn = (typeof window !== 'undefined' ? window.innerWidth : 1280) < 1200 && shAll.length > 8;
        bill.shelves = SHK.map(function (q) {
          var cs = shAll
            .filter(function (x) {
              return x.kk === q[0];
            })
            .sort(function (a2, b2) {
              return a2.tier - b2.tier || (b2.m || 0) - (a2.m || 0) || String(a2.n).localeCompare(String(b2.n));
            });
          var op = st.shOpen === k + '|' + q[0];
          return {
            k: q[0],
            name: q[1],
            n: cs.length,
            head: q[1].toUpperCase() + ' \u00b7 ' + cs.length,
            desc: q[2],
            color: q[3],
            cls: 'pk-sh ' + (q[4] ? 'pk-sh-big' : 'pk-sh-sm') + (op ? ' pk-sh-open' : ''),
            seeAll: op ? 'Back to the row' : 'See all ' + cs.length + ' \u2192',
            hasAll: cs.length > 5,
            toggle: function () {
              self.setState({ shOpen: op ? '' : k + '|' + q[0] });
            },
            jump: function () {
              try {
                var e = document.getElementById('pk-sh-' + q[0]);
                if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' });
              } catch (er) {}
            },
            id: 'pk-sh-' + q[0],
            cards: cs,
          };
        }).filter(function (q) {
          return q.n > 0;
        });
        bill.shClass = bill.shOn ? ' pk-sh-on' : '';
      }
      var PRFx = 0;
      var SQ = function (c) {
        var m = /^(.*?)\s+(\d+)$/.exec(String(c.t || ''));
        return Object.assign({}, c, {
          st2: '',
          fl: m ? m[1] : String(c.t || ''),
          fn: m ? m[2] : '',
          aria: m ? m[1] + ', ' + m[2] + (m[2] === '1' ? ' act' : ' acts') : String(c.t || ''),
        });
      };
      /* F1 (Zale, Nov 11): the filter sheet's chips are the site's selector pills (sentence case, quiet count), so the whole sheet fits one phone screen */ var fN =
          FKs.length + FGs.length + FMs.length,
        SHEET = !!(st.pfSheet && st.pfY === k);
      var sK = kchips.map(SQ),
        sC = cchips.map(SQ),
        sG = gchips.map(SQ),
        sF = fchips.map(SQ);
      var PSA = st.pstars || [],
        PSB = PSA.filter(function (z) {
          return z.y === k;
        });
      var IWY = (st.myYears || []).indexOf(k) >= 0;
      var SO = !!(st.pfSo && st.pfY === k);
      return {
        so: SO,
        soC: SO ? 'pk-so' : 'pk-sc',
        soA: SO ? 'true' : 'false',
        soL: SO ? 'Show less' : 'Read the ' + k + ' story',
        soTog: setP({ pfSo: !SO }),
        logo: y.logo || '',
        hasLogo: !!y.logo,
        fOpen: SHEET,
        fOpenA: SHEET ? 'true' : 'false',
        fTog: setP({ pfSheet: !SHEET }),
        fClose: setP({ pfSheet: false }),
        fBtnL: fN ? 'Filter \u00b7 ' + fN : 'Filter',
        fBtnC: fN ? 'pk-sqb gold' : 'pk-sqb out',
        sK: sK,
        sC: sC,
        sG: sG,
        sF: sF,
        hasSC: false,
        hasSK: sK.length > 0,
        hasSG: sG.length > 0,
        hasSF: sF.length > 0,
        gHead: (LHEAD[LN] || 'Type') + ' \u00b7 ' + LN,
        showN:
          'Show ' +
          (isM
            ? visAll.length
            : visAll.filter(function (x) {
                return x.card;
              }).length || visAll.length) +
          ' ' +
          ((isM
            ? visAll.length
            : visAll.filter(function (x) {
                return x.card;
              }).length || visAll.length) === 1
            ? LSG[LN]
            : LPL[LN]),
        hasTabs: tabsR.length > 1,
        tabs: tabsR.map(function (t) {
          var on = t.L === LN;
          return {
            l: t.L,
            n: String(t.n),
            sel: on ? 'true' : 'false',
            cl: on ? 'pk-lnt-b on' : 'pk-lnt-b',
            pick: on ? noop : setP({ pfLn: t.L, pfKs: [], pfGs: [], pfFm: [], pfOP: '', pfOpen: '', pfSheet: false }),
          };
        }),
        hasBar: isM,
        hasNm: nmList.length > 0,
        nm: nmList,
        mixL: k + ' music \u00b7 ' + musN + (musN === 1 ? ' band' : ' bands'),
        iwC: IWY ? 'pk-sqb out' : 'pk-sqb gold',
        starN: Math.min(PSB.length, 5) + ' of 5',
        iwOn: IWY ? 'true' : 'false',
        iwL: IWY ? '\u2713 I was there' : 'Were you there?',
        iwTog: function () {
          var MY = (self.state.myYears || []).slice(),
            i = MY.indexOf(k);
          if (i >= 0) MY.splice(i, 1);
          else MY.push(k);
          self.setState({ myYears: MY });
          try {
            localStorage.setItem('pk-share-2027', JSON.stringify({ top3: self.state.top3 || [], myYears: MY }));
          } catch (e) {}
        },
        starLine: 'Star five to make your ' + k + ' top five \u00b7 ' + PSB.length + ' of 5',
        hasStarLine: PSB.length > 0 && PSB.length < 5,
        ask: {
          on: PSB.length >= 5 && st.starAsk === k,
          y: k,
          n5: PSB.slice(0, 5)
            .map(function (z) {
              return z.n;
            })
            .join(', '),
          hasAll:
            PSA.length >= 5 &&
            PSA.some(function (z) {
              return z.y !== k;
            }),
          mkYear: function () {
            self.pTop(k, false);
          },
          mkAll: function () {
            self.pTop(k, true);
          },
          later: function () {
            self.setState({ starAsk: null });
          },
        },
        hasBill: bill.has,
        noBill: !bill.has,
        shOn: !!bill.shOn,
        shelves: bill.shelves || [],
        shClass: bill.shClass || '',
        b1: bill.b1 || [],
        b2: bill.b2 || [],
        b3: bill.b3 || [],
        bm: bill.bm || [],
        hm: !!bill.hm,
        b4: bill.b4 || [],
        h4: !!bill.h4,
        h1: !!bill.h1,
        h2: !!bill.h2,
        h3: !!bill.h3,
        reelX: items,
        chapters: chapters,
        hasCh: chapters.length > 0,
        has: items.length > 0,
        items: [],
        tiers: tiers,
        hasTiers: tiers.length > 0,
        panel: panel || {},
        hasPanel: !!panel,
        close: setP({ pfOpen: '' }),
        barSegs: bar
          .filter(function (b) {
            return b.all > 0;
          })
          .map(function (b) {
            var wpct = (100 * b.all) / (pool.length || 1),
              px = st.phone || (typeof window !== 'undefined' && window.innerWidth < 700) ? 358 : 900,
              room = (px * wpct) / 100,
              word = room > (b.nm.length + String(b.c).length + 3) * 7.4 + 8,
              dotOk = room > 26;
            return {
              nm: b.nm,
              cn: b.c === b.all ? String(b.all) : b.c + ' of ' + b.all,
              box: 'width: ' + wpct.toFixed(2) + '%; position: relative; background: ' + b.col + '33; overflow: hidden',
              fill:
                'position: absolute; left: 0; top: 0; bottom: 0; width: ' +
                (b.all ? ((100 * b.c) / b.all).toFixed(1) : 0) +
                '%; background: ' +
                b.col,
              cell:
                'width: ' +
                wpct.toFixed(2) +
                '%; min-width: 0; overflow: hidden; white-space: nowrap; font-size: 11.5px; font-weight: 800; line-height: 16px; color: ' +
                (b.c ? '#F2EDE3' : '#727D6B'),
              dot:
                'display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; background: ' +
                b.col,
              hasDot: dotOk,
              lab: word ? b.nm + ' ' + b.c : String(b.c),
            };
          }),
        totL: String(
          isM
            ? poolAll.length
            : poolAll.filter(function (x) {
                return x.card;
              }).length || poolAll.length
        ),
        totW:
          (isM
            ? poolAll.length
            : poolAll.filter(function (x) {
                return x.card;
              }).length || poolAll.length) === 1
            ? LSG[LN]
            : LPL[LN],
        shownL: FKs.length || FGs.length || FMs.length ? visAll.length + ' shown' : '',
        barA:
          pool.length +
          ' artists: ' +
          bar
            .filter(function (b) {
              return b.all > 0;
            })
            .map(function (b) {
              return b.all + ' ' + b.nm.toLowerCase();
            })
            .join(', '),
        fSum: (function () {
          var L = [];
          if (kchips.length)
            L.push({
              k: 'Kind',
              v: FKs.length
                ? FKs.map(function (q) {
                    return KLab[q] || q;
                  }).join(', ')
                : 'Everyone',
            });
          if (gchips.length) L.push({ k: LHEAD[LN] || 'Type', v: FGs.length ? FGs.join(', ') : 'All' });
          if (fchips.length) L.push({ k: 'Format', v: FMs.length ? FMs.join(', ') : 'All' });
          return L;
        })(),
        hasSum: true,
        noSum: false,
        barL: barL,
        hasClear: !!(FKs.length || FGs.length || FMs.length),
        clear: clear,
        pills: pills,
        hasPills: pills.length > 0,
        hasFbar: kchips.length > 0 || gchips.length > 0 || fchips.length > 0,
        openPills: pills.filter(function (p) {
          return p.isOpen;
        }),
        line: line,
        hasLine: !!line,
        mix: (function () {
          var cn = { leg: 0, disc: 0, deep: 0, none: 0 };
          (YB || []).forEach(function (b) {
            if (!b.f && cn[b.k] !== undefined) cn[b.k]++;
          });
          var tot = cn.disc + cn.leg + cn.deep + cn.none || 1;
          return [
            ['leg', 'Legends', '#D6B54A'],
            ['disc', 'Discoveries', '#9FCB8A'],
            ['deep', 'Deep cuts', '#7FD3E6'],
            ['none', 'Also played', '#9A9486'],
          ].map(function (z) {
            return {
              n: cn[z[0]],
              l: z[1],
              c: z[2],
              w: 'flex: ' + Math.max(cn[z[0]], 0.0001) + ' 1 0; background: ' + z[2],
              pc: Math.round((cn[z[0]] / tot) * 100) + '%',
            };
          });
        })(),
        hasMix: !!(YB && YB.length),
        svcCls: 'pk-sv-' + (st.svc || 'sp'),
        hasListen: !!(d.playlistMain || {})[k],
        listenL: 'Listen to the ' + k + ' playlist',
        listen: function (e) {
          try {
            if (e && e.preventDefault) e.preventDefault();
          } catch (er) {}
          var go = function (sv) {
            var hit = ((d.playlists || {}).past || []).filter(function (p) {
                return String(p.y) === String(k) && /lineup|artists/i.test(p.n || '');
              })[0],
              pl = (d.playlistMain || {})[k],
              LU = (hit && hit[sv]) || (pl ? 'https://open.spotify.com/playlist/' + pl : '');
            if (LU && window.__pkOpenMusic) window.__pkOpenMusic(LU);
          };
          if (window.__pkWithSvc) window.__pkWithSvc(go);
          else go(self.state.svc || 'sp');
        },
        sub:
          YS.story ||
          (n >= 2025
            ? 'Too soon to call. These are the ones to watch.'
            : 'Look back from here and see how it turned out.'),
        scenes: (YS.scenes || []).map(function (c) {
          return { t: c.name, x: c.blurb, a: (c.acts || []).slice(0, 4).join(' · ') };
        }),
        hasScenes: false,
        legNote: '',
        hasLeg: false,
        kchips: kchips,
        hasK: kchips.length > 0,
        gchips: gchips,
        hasG: showG,
        hasGBtn: gchips.length > 0 && !showG,
        moreG: setP({ pfMore: true }),
        hasMore: false,
        moreL: '',
        showMore: setP({}),
        none: visAll.length === 0 && poolAll.length > 0,
        clearK: setP({ pfKs: [], pfGs: [], pfFm: [], pfOP: '', pfOpen: '' }),
        total: items.length,
        rest: Math.max(0, (y.count || acts.length || 0) - items.length),
      };
    } catch (e) {
      return { has: false, items: [], line: '' };
    }
  };
  var jumpY = function (yy) {
    return function () {
      try {
        var el = document.getElementById('pk-y-' + yy.replace(/[^0-9]/g, ''));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) {}
    };
  };
  var deepOf = function (a) {
    var y0 = String(a.y[0]);
    var Y = d.past.years.filter(function (x) {
      return x.y === y0 || (x.y.indexOf('–') > 0 && y0 >= x.y.slice(0, 4) && y0 <= x.y.slice(-4));
    })[0];
    var yv = a.m ? ((a.m.t || '').match(/(19|20)\d\d/) || [String(a.y[a.y.length - 1])])[0] : '';
    return {
      n: a.n,
      l: a.l,
      img: a.pi || ALI2[a.n] || '',
      hasImg: !!(a.pi || ALI2[a.n]),
      noImg: !(a.pi || ALI2[a.n]),
      yr0: String(a.y[0]),
      hasM: !!a.m,
      mu: a.m ? a.m.u : '',
      mt: a.m ? (/documentary/i.test(a.m.t) ? '▶︎ Watch a video' : '▶︎ Watch at Pickathon ' + yv) : '',
      yrs: a.y.length > 2 ? a.y[0] + '–' + a.y[a.y.length - 1] : a.y.join(', '),
      go: jumpY(Y ? Y.y : y0),
      was: function () {
        var ak = Object.keys(d.artists).filter(function (k) {
            return nmKg(d.artists[k].n) === nmKg(a.n);
          })[0],
          A1 = ak ? d.artists[ak] : null;
        self.wasThere(a.n, a.y, a.l, (A1 && A1.i) || (Y && Y.img) || '');
      },
    };
  };
  var ALI2 = ALI;
  out.past = {
    goTop3: function () {
      self.setState({ shType: 'top3' });
      self.go('mine', {});
      setTimeout(function () {
        try {
          var el = document.getElementById('pk-share-hub');
          if (el) el.scrollIntoView({ block: 'start' });
        } catch (e) {}
      }, 260);
    },
    tagSize: phone ? '19px' : '28px',
    alum: (d.past.alumni || []).map(function (a) {
      var y = d.past.years.filter(function (x) {
        return x.y === a[1] || (x.y.indexOf('–') > 0 && a[1] >= x.y.slice(0, 4) && a[1] <= x.y.slice(-4));
      })[0];
      return { n: a[0], y: a[1], go: jumpY(y ? y.y : a[1]) };
    }),
    hasAlum: !!(d.past.alumni && d.past.alumni.length),
    hasDeep: !!(d.past.deep && d.past.deep.length),
    deepCount: (d.past.deep || []).length,
    deepGrid:
      'display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(' +
      (phone ? '260px' : '340px') +
      ', 1fr))',
    wall: (function () {
      var F = st.pastF || 'all';
      var rank = { h: 0, b: 1, r: 2, x: 3 };
      var L = (d.past.deep || [])
        .filter(function (a) {
          if (F === 'all') return a.t !== 'x';
          if (F === 'x') return a.t === 'x';
          if (F === 'h' || F === 'b' || F === 'r') return a.t === F;
          return a.g === F;
        })
        .slice()
        .sort(function (a, b) {
          return (
            (b.top ? 1 : 0) - (a.top ? 1 : 0) || (rank[a.t] || 9) - (rank[b.t] || 9) || (a.y[0] || 0) - (b.y[0] || 0)
          );
        });
      var lim = st.pastAll ? 999 : phone ? 9 : 12;
      self._wallN = L.length;
      self._wallShown = Math.min(lim, L.length);
      return L.slice(0, lim).map(deepOf);
    })(),
    wallCount: '',
    wallMore: false,
    wallMoreL: '',
    wallShowAll: function () {
      self.setState({ pastAll: true });
    },
    wallF: [
      ['all', 'All music'],
      ['h', 'Headlining now'],
      ['b', 'Big draws'],
      ['r', 'Rising'],
      ['indie', 'Indie'],
      ['folk', 'Folk'],
      ['soul', 'Soul'],
      ['country', 'Country'],
      ['bluegrass', 'Bluegrass'],
      ['x', 'Comedy & books'],
    ].map(function (f) {
      var on = (st.pastF || 'all') === f[0];
      return {
        t: f[1],
        on: on ? 'true' : 'false',
        style:
          'min-height: 36px; padding: 0 12px; border-radius: 999px; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; ' +
          (on
            ? 'border: 0; background: #F2EDE3; color: #12160F'
            : 'border: 1px solid #4A5544; background: transparent; color: #F2EDE3'),
        pick: function () {
          self.setState({ pastF: f[0], pastAll: false });
        },
      };
    }),
    deepGroups: [
      ['h', 'Headlining now'],
      ['b', 'Big draws'],
      ['r', 'Rising, and critics’ favorites'],
      ['x', 'Beyond music: comedy, books and TV'],
    ].map(function (g) {
      return {
        t: g[1],
        items: (d.past.deep || [])
          .filter(function (a) {
            return !a.top && a.t === g[0];
          })
          .map(deepOf),
      };
    }),
    watch: d.past.watch.map(vidOf),
    yearSize: phone ? '40px' : '56px',
    jumpRow:
      'display: flex; gap: 6px; margin-bottom: 24px; flex-wrap: nowrap; overflow-x: auto; padding-bottom: 6px; scrollbar-width: none',
    imgStyle:
      'flex: 1 1 ' +
      (phone ? '100%' : '420px') +
      '; max-width: ' +
      (phone ? '100%' : '520px') +
      '; width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: 16px',
    jump: d.past.years.map(function (y) {
      return {
        y: y.y,
        go: function () {
          try {
            var el = document.getElementById('pk-y-' + y.y.replace(/[^0-9]/g, ''));
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } catch (e) {}
        },
      };
    }),
    years: d.past.years.map(function (y) {
      var FEAT = {
        2026: 'Last summer. Hand-built neighborhoods, most artists playing twice, and a lineup that mixed Steve Earle and Marcos Valle with first-timers.',
        2024: 'Geese played the Woods a year before the best-reviewed album of 2025.',
        2019: 'The Marías, Tyler Childers, Khruangbin and Caamp on one weekend, all still on the way up.',
        2017: 'Billy Strings came back, Big Thief and Lucy Dacus arrived, and Charles Bradley played one of his last shows.',
        2015: 'Leon Bridges played weeks after his first record; Billy Strings was half of a duo with no label.',
        '1999–2009':
          'Seven years in Portland bars and barns, then 2006: the move to Pendarvis Farm. The Avett Brothers played the Galaxy Barn and took off.',
      };
      var why = FEAT[y.y] || '';
      var feat = !!why || y.y === '2020–2021';
      var isRange = y.y.indexOf('–') > 0;
      var yN = parseInt(y.y.slice(0, 4), 10);
      var alY = (d.past.deep || [])
        .filter(function (a) {
          return (
            a.y.some(function (yy) {
              return isRange ? yy >= yN && yy <= parseInt(y.y.slice(-4), 10) : yy === yN;
            }) &&
            (a.t === 'h' || a.t === 'b' || a.top)
          );
        })
        .slice(0, 6)
        .map(function (a) {
          return { n: a.n, u: a.m ? a.m.u : '', hasU: !!a.m };
        });
      var KEEPT = {
        2026: /Where Legends Play|Many Hands/i,
        2025: /picks you|Hidden World/i,
        2018: /Favorite Things|Wooded Camping/i,
        2013: /review roundup/i,
        2011: /How do we want to grow/i,
        2010: /Plastic Free/i,
        '1999–2009': /Avett Brothers|third venue/i,
        '2020–2021': /AConcertADay/i,
      };
      var st2 = (y.stories || [])
        .filter(function (t) {
          return KEEPT[y.y] && KEEPT[y.y].test(t.t);
        })
        .slice(0, 1)
        .map(function (t) {
          var dd = t.d || '';
          var when = dd
            ? (['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][
                parseInt(dd.slice(5, 7), 10) - 1
              ] || '') +
              ' ' +
              dd.slice(0, 4)
            : y.y.slice(-4);
          return { t: t.t.replace(/[!\s]+$/, ''), u: t.u, when: when };
        });
      var rowLine =
        (y.names || []).slice(0, 4).join(', ') +
        (y.count || (y.all || []).length
          ? ' and ' + ((y.count || (y.all || []).length) - Math.min(4, (y.names || []).length)) + ' more'
          : '');
      return {
        feat: feat,
        row: !feat,
        why: why,
        hasWhy: !!why,
        hasAl: alY.length > 0,
        al: alY,
        rowLine: rowLine,
        goLineup: function () {
          self.setState({ luYear: y.y, lineup: 'music' });
          self.go('lineup');
        },
        canShare: y.names.length > 0,
        hasSched: y.y === '2026' && (SEA === 'off' || SEA === 'lineup'),
        goSched: function () {
          self.go('schedule');
        },
        hasPl: (function () {
          var PL = d.playlists || {};
          return y.y === '2026'
            ? !!PL.main
            : (PL.past || []).some(function (x) {
                return x.y === y.y;
              });
        })(),
        plLabel: '♫ Hear ' + y.y.slice(-4),
        plGo: function () {
          var PL = d.playlists || {},
            all = out.lsn.allRaw || [];
          var idx =
            y.y === '2026'
              ? 0
              : all.findIndex(function (x) {
                  return x.past && x.y === y.y;
                });
          if (idx >= 0) self.playList(idx);
        },
        share: function () {
          var o = self.state.iwt,
            opening = !(o && o.y === y.y);
          var MY = (self.state.myYears || []).slice();
          if (opening && MY.indexOf(y.y) < 0) MY.push(y.y);
          self.setState({
            myYears: MY,
            iwt: opening ? { y: y.y, picks: ((self.state.disc || {})[y.y] || []).slice(), q: '' } : null,
          });
          try {
            window.localStorage.setItem('pk-share-2027', JSON.stringify({ top3: self.state.top3 || [], myYears: MY }));
          } catch (e) {}
        },
        iwOpen: !!(st.iwt && st.iwt.y === y.y),
        iwLabel: (st.myYears || []).indexOf(y.y) >= 0 ? '✓ I was there' : 'I was there',
        iw: self.iwFor(y),
        id: 'pk-y-' + y.y.replace(/[^0-9]/g, ''),
        y: y.y,
        note: y.note,
        hasNote: !!y.note && !why,
        img: y.img,
        hasImg: !!y.img,
        names: y.names.join(' · '),
        nameL: (function () {
          var AK = {};
          Object.keys(d.artists).forEach(function (k) {
            AK[nmKg(d.artists[k].n)] = k;
          });
          return y.names.map(function (n, i) {
            var k = y.y === '2026' ? AK[nmKg(n)] : null;
            return {
              n: n,
              isA: !!k,
              noA: !k,
              go: k ? openA(k) : function () {},
              sep: i < y.names.length - 1 ? ' · ' : '',
            };
          });
        })(),
        hasNames: y.names.length > 0,
        namesHead:
          y.y === '2026'
            ? 'Last summer · names to know'
            : y.count
              ? y.count + ' acts · the biggest names now'
              : 'On the lineup',
        br: (y.br || [])
          .filter(function (n) {
            return y.names.indexOf(n) < 0;
          })
          .slice(0, 12)
          .join(' · '),
        hasBr:
          (y.br || []).filter(function (n) {
            return y.names.indexOf(n) < 0;
          }).length > 0,
        all: (y.all || []).join(' · '),
        hasAll: !!(y.all && y.all.length > y.names.length),
        nAll: (y.all || []).length,
        stories: st2,
        hasStories: st2.length > 0,
        vids: (y.vids.length
          ? y.vids
          : (d.past.watch || []).filter(function (w) {
              return String(w.y) === y.y;
            })
        )
          .slice(0, 4)
          .map(vidOf),
        hasVids:
          (y.vids.length ||
            (d.past.watch || []).some(function (w) {
              return String(w.y) === y.y;
            })) > 0,
        vidHead: 'Filmed on the farm' + (y.nv > 4 ? ' · ' + y.nv + ' videos' : ''),
      };
    }),
  };
  out.past.wallCount =
    (self._wallN || 0) + (self._wallShown < self._wallN ? ' acts · showing ' + self._wallShown : ' acts');
  out.past.wallMore = self._wallShown < self._wallN;
  out.past.wallMoreL = 'Show all ' + (self._wallN || 0) + ' →';
  (function () {
    var PY = d.past.years,
      pk = pastKey(st.pastY),
      pi = Math.max(
        0,
        PY.map(function (x) {
          return x.y;
        }).indexOf(pk)
      ),
      Yc = out.past.years[pi] || {},
      lab = function (y) {
        return y === '2020–2021' ? '2020–21' : y;
      };
    var r0 =
      pk.indexOf('–') > 0
        ? [parseInt(pk.slice(0, 4), 10), parseInt(pk.slice(-4), 10)]
        : [parseInt(pk, 10), parseInt(pk, 10)];
    var FK = pk === '2020–2021' ? ['2020', '2021'] : [pk],
      FS = d.firsts || {};
    var isCad = pk === '2020–2021',
      chV = isCad
        ? VIDS.filter(function (v) {
            return v.cad;
          })
        : vInYear(pk);
    var firsts = [];
    FK.forEach(function (k) {
      (FS[k] || []).forEach(function (f) {
        firsts.push({ t: f.t, src: f.src || '', hasSrc: !!f.src, yl: FK.length > 1 ? k : '', hasYl: FK.length > 1 });
      });
    });
    var PRS = d.press || {},
      press = [];
    FK.forEach(function (k) {
      (PRS[k] || []).forEach(function (f) {
        press.push({ t: f.t, src: f.src || '', hasSrc: !!f.src, yl: FK.length > 1 ? k : '', hasYl: FK.length > 1 });
      });
    });
    var prAll = st.pastPr === pk;
    var mem = archAll().filter(function (a) {
      return a.years.some(function (yy) {
        return yy >= r0[0] && yy <= r0[1];
      });
    });
    mem.sort(function (a, b) {
      return a.rank - b.rank || (a.n < b.n ? -1 : 1);
    });
    var nMem = mem.length,
      capN = st.pastAllC === pk ? 999 : 6;
    var cards = mem.slice(0, capN).map(function (a) {
      var yy = a.years.filter(function (q) {
        return q >= r0[0] && q <= r0[1];
      })[0];
      return archCard(a, yy, true);
    });
    var go = function (k) {
      return function () {
        self.setState({ pastY: k });
        self.toTop(0);
      };
    };
    var prv = PY[pi + 1],
      nxt = PY[pi - 1],
      ttl = 'Pickathon ' + pk;
    out.past.vidW3 = phone ? '62%' : '220px';
    out.past.chipRow =
      'display: flex; gap: 6px; margin-bottom: 22px; ' +
      (phone
        ? 'flex-wrap: nowrap; overflow-x: auto; padding-bottom: 6px; scrollbar-width: none; margin-right: -16px'
        : 'flex-wrap: wrap');
    out.past.curLab = lab(pk);
    out.past.pyOpen = !!st.pyOpen;
    out.past.pyExp = st.pyOpen ? 'true' : 'false';
    out.past.pyBtn = 'Another year';
    out.past.pyTog = function (e) {
      if (window.pkYearWall) {
        window.pkYearWall.open(e && e.currentTarget);
        return;
      }
      self.setState({ pyOpen: !self.state.pyOpen });
    };
    /* B8: the year wall replaces the Pick a year sheet */ out.past.chips = [
      {
        label: '2027',
        on: 'false',
        style:
          'flex: none; min-height: 40px; padding: 0 14px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; background: transparent; color: #F2EDE3; border: 1px solid #4A5544',
        pick: function () {
          self.setState({ pyOpen: false, luArch: false, luYear: '' });
          self.go('lineup');
        },
      },
    ].concat(
      PY.map(function (y) {
        var on = y.y === pk;
        return {
          label: lab(y.y),
          on: on ? 'true' : 'false',
          style:
            'flex: none; min-height: 40px; padding: 0 14px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; ' +
            (on
              ? 'background: #F2EDE3; color: #12160F; border: 1px solid #F2EDE3'
              : 'background: transparent; color: #F2EDE3; border: 1px solid #4A5544'),
          pick: function () {
            self.setState({ pastY: y.y, pyOpen: false });
            setTimeout(function () {
              try {
                var c = document.querySelector('[aria-label="Pick a year"] [aria-pressed="true"]');
                if (c) c.scrollIntoView({ inline: 'center', block: 'nearest' });
              } catch (e) {}
            }, 60);
          },
        };
      })
    );
    var WALL = (function () {
      var F = st.wallK === pk ? st.wallF || 'all' : 'all',
        SEL = st.wallK === pk ? st.wallSel : null;
      var GL = {
        indie: 'Indie rock & pop',
        folk: 'Folk & songwriters',
        country: 'Country & Americana',
        bluegrass: 'Bluegrass & string band',
        soul: 'Soul, funk & blues',
        global: 'Latin & global',
        punk: 'Punk & heavy',
        jazz: 'Jazz',
        psych: 'Psychedelic',
        americana: 'Country & Americana',
        blues: 'Soul, funk & blues',
        hiphop: 'Hip-hop',
        electronic: 'Electronic & dance',
        experimental: 'Experimental & jams',
      };
      var XI = d.extraPh || {};
      var nk2 = window.__pkNK;
      var A0 = mem.filter(function (a) {
        return a.cat === 'music';
      });
      var have = {};
      A0.forEach(function (a) {
        have[nk2(a.n)] = 1;
      });
      var items = A0.map(function (a) {
        var im = [];
        [a.img].concat(XI[a.n] || []).forEach(function (u) {
          if (u && im.indexOf(u) < 0) im.push(u);
        });
        return {
          n: a.n,
          g: a.g,
          dis: !a.leg && !a.dc,
          leg: !!a.leg,
          dc: !!a.dc,
          rank: a.rank,
          vu: a.vu,
          line: a.line,
          sp: a.sp,
          imgs: im,
          yr:
            a.years.filter(function (q) {
              return q >= r0[0] && q <= r0[1];
            })[0] || a.years[0],
        };
      });
      (isCad ? [] : chV).forEach(function (v) {
        var k = nk2(v.a);
        if (!k || have[k] || /pickathon/.test(k)) return;
        have[k] = 1;
        items.push({
          n: v.a,
          g: '',
          dis: false,
          leg: false,
          dc: false,
          rank: 6,
          vu: v.vm ? 'https://vimeo.com/' + v.vm + (v.vh ? '/' + v.vh : '') : 'https://www.youtube.com/watch?v=' + v.id,
          line: '',
          sp: '',
          imgs: [
            v.vm ? v.th : 'https://i.ytimg.com/vi/' + v.id + (window.pkNo720[v.id] ? '/hqdefault.jpg' : '/hq720.jpg'),
          ],
          yr: v.y,
        });
      });
      if (parseInt(pk.slice(0, 4), 10) >= 2025)
        items.forEach(function (x) {
          x.vu = '';
        });
      items.sort(function (a, b) {
        return (b.vu ? 1 : 0) - (a.vu ? 1 : 0) || a.rank - b.rank || (a.n < b.n ? -1 : 1);
      });
      var gc = {};
      items.forEach(function (x) {
        if (x.g && GL[x.g]) gc[x.g] = (gc[x.g] || 0) + 1;
      });
      var chip = function (on) {
        return (
          'flex: none; min-height: 38px; padding: 0 14px; border-radius: 999px; font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; ' +
          (on
            ? 'background: #F2EDE3; color: #12160F; border: 1px solid #F2EDE3'
            : 'background: transparent; color: #F2EDE3; border: 1px solid #4A5544')
        );
      };
      var setF = function (k) {
        return function () {
          self.setState({ wallK: pk, wallF: k, wallSel: null });
        };
      };
      var cnt = function (f) {
        return items.filter(f).length;
      };
      var defs = [
        [
          'all',
          'Everyone',
          function () {
            return true;
          },
        ],
        [
          'dis',
          '★ Before they were big',
          function (x) {
            return x.dis;
          },
        ],
        [
          'dc',
          'Deep cuts',
          function (x) {
            return x.dc;
          },
        ],
        [
          'leg',
          '♛ Legends',
          function (x) {
            return x.leg;
          },
        ],
        [
          'vid',
          '▶ Has a clip',
          function (x) {
            return !!x.vu;
          },
        ],
      ];
      Object.keys(gc)
        .sort(function (a, b) {
          return gc[b] - gc[a];
        })
        .slice(0, 5)
        .forEach(function (g) {
          if (gc[g] >= 2)
            defs.push([
              'g:' + g,
              GL[g],
              function (x) {
                return x.g === g;
              },
            ]);
        });
      var chips = defs
        .filter(function (q) {
          return q[0] === 'all' || cnt(q[2]) > 0;
        })
        .map(function (q) {
          var on = F === q[0];
          return { label: q[1], on: on ? 'true' : 'false', style: chip(on), pick: setF(q[0]) };
        });
      var cur =
        defs.filter(function (q) {
          return q[0] === F;
        })[0] || defs[0];
      var shown = items.filter(cur[2]).slice(0, 60);
      var CL = ['#3B2633', '#1F3640', '#3D3320', '#2B3A24', '#2E2840'];
      var PS = st.pstars || [],
        PSY = PS.filter(function (z) {
          return z.y === pk;
        });
      var tiles = shown.map(function (x, q) {
        var big = !phone && x.vu && (x.leg || x.rank <= 1) && q < 14;
        var n = x.imgs.length;
        var base =
          'position: relative; display: block; overflow: hidden; border-radius: 12px; padding: 0; border: 0; width: 100%; height: 100%; text-align: left; color: #F2EDE3; font: inherit; cursor: pointer; background: ' +
          CL[q % CL.length] +
          ';';
        var imgs = x.imgs.slice(0, 3).map(function (u, j) {
          return {
            u: u,
            st:
              'position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; ' +
              (n > 1
                ? 'animation: pkxf' +
                  Math.min(n, 3) +
                  ' ' +
                  Math.min(n, 3) * 4 +
                  's infinite; animation-delay: ' +
                  j * 4 +
                  's; opacity: ' +
                  (j === 0 ? 1 : 0)
                : ''),
          };
        });
        return {
          n: x.n,
          vid: !!x.vu,
          novid: !x.vu,
          mu: x.vu,
          hasImg: n > 0,
          imgs: imgs,
          noImgTxt: n === 0,
          wrap: 'position: relative; ' + (big ? 'grid-column: span 2; grid-row: span 2;' : ''),
          st: base,
          play: !!x.vu,
          sel: SEL === x.n,
          info: function () {
            self.setState({ wallK: pk, wallF: F, wallSel: SEL === x.n ? null : x.n });
          },
          pick: function () {
            self.setState({ wallK: pk, wallF: F, wallSel: SEL === x.n ? null : x.n });
          },
          yl: 'Pickathon ' + x.yr,
          plc: 'Watch ' + x.yr,
          kind: x.leg ? '♛' : x.dc ? '◆' : x.dis ? '★' : '',
          starOn: PS.some(function (z) {
            return z.y === pk && z.n === x.n;
          })
            ? 'true'
            : 'false',
          starIcon: PS.some(function (z) {
            return z.y === pk && z.n === x.n;
          })
            ? '★'
            : '☆',
          starL:
            (PS.some(function (z) {
              return z.y === pk && z.n === x.n;
            })
              ? 'Remove '
              : 'Star ') + x.n,
          star: function () {
            self.pStar(x.n, pk);
          },
        };
      });
      var S =
        shown.filter(function (x) {
          return x.n === SEL;
        })[0] || null;
      var panel = S
        ? {
            n: S.n,
            line: S.line,
            hasLine: !!S.line,
            yl: 'Pickathon ' + S.yr,
            img: S.imgs[0] || '',
            hasImg: !!S.imgs[0],
            mu: S.vu,
            hasVid: !!S.vu,
            hasSp: !!S.sp && !S.vu,
            spu: S.sp ? 'https://open.spotify.com/artist/' + S.sp : '',
            kindL: S.leg ? 'Legend' : S.dc ? 'Deep cut' : S.dis ? 'Before they were big' : 'On the bill',
            close: function () {
              self.setState({ wallSel: null });
            },
          }
        : null;
      var FQ = FILMQ(pk);
      var film = {
        has: FQ.has,
        n: FQ.q.length,
        play: FILMPLAY(FQ.q, 'Pickathon ' + pk, ''),
        cover: FQ.has ? FQ.open.img : '',
        hasCover: !!(FQ.has && FQ.open.img),
        coverA: FQ.has ? FQ.open.a : '',
        pl: 'Watch from Pickathon ' + pk,
        chapters: FQ.ch.map(function (c) {
          return {
            title: c.title,
            cap: c.cap,
            play: FILMPLAY(c.clips, 'Pickathon ' + pk + ' · ' + c.title, ''),
            tiles: c.clips.map(function (z) {
              return {
                n: z.a,
                img: z.img,
                yl: 'Pickathon ' + z.y,
                plc: 'Watch ' + z.y,
                play: FILMPLAY(FQ.q, 'Pickathon ' + pk, z.u),
              };
            }),
          };
        }),
      };
      return {
        film: film,
        has: items.length > 0 && !film.has,
        chips: chips,
        tiles: tiles,
        cols: phone ? 'repeat(3, minmax(0, 1fr))' : 'repeat(6, minmax(0, 1fr))',
        count: shown.length + (shown.length === 1 ? ' act' : ' acts') + ' · tap a tile to play or read more',
        hasPanel: !!panel,
        panel: panel || {},
        starLine:
          PSY.length > 0 && PSY.length < 5
            ? 'Star five to make your ' + pk + ' top five · ' + PSY.length + ' of 5'
            : '',
        hasStarLine: PSY.length > 0 && PSY.length < 5,
        ask: {
          on: PSY.length >= 5 && st.starAsk === pk,
          y: pk,
          n5: PSY.slice(0, 5)
            .map(function (z) {
              return z.n;
            })
            .join(', '),
          hasAll:
            PS.length >= 5 &&
            PS.some(function (z) {
              return z.y !== pk;
            }),
          mkYear: function () {
            self.pTop(pk, false);
          },
          mkAll: function () {
            self.pTop(pk, true);
          },
          later: function () {
            self.setState({ starAsk: null });
          },
        },
      };
    })();
    var YRL = (function () {
      try {
        var TOURD = (d.yearTour || {})[pk],
          RS0 = (TOURD || (d.yearReel || {})[pk] || []).filter(function (q) {
            return q && q.i;
          });
        if (RS0.length < 3) return null;
        var PFX = yrProof(pk),
          IT = PFX.reelX || [];
        var nz = window.__pkNK,
          byI = {};
        IT.forEach(function (x) {
          byI[nz(x.n)] = x;
        });
        var seen = {};
        var SNM2 = {
            Woods: 'Woods stage',
            Paddock: 'Paddock stage',
            'Cherry Hill': 'Cherry Hill stage',
            Grove: 'Grove stage',
            Windmill: 'Windmill stage',
            Galaxy: 'Galaxy Barn',
            Lucky: 'Lucky Barn',
            Coyote: 'Coyote stage',
            Courtyard: 'Courtyard',
          },
          SIC2 = {
            Woods: 'ic2/woods.png',
            Paddock: 'ic2/paddock.png',
            'Cherry Hill': 'ic2/cherryhill.png',
            Grove: 'ic2/grove.png',
            Windmill: 'ic2/windmill.png',
            Galaxy: 'ic2/galaxy.png',
            Lucky: 'ic2/lucky.png',
            Coyote: 'ic2/coyote.png',
          };
        var FQT = TOURD ? FILMQ(pk) : { q: [] },
          FQM = {},
          TQ = [];
        RS0.forEach(function (q) {
          var z = FQT.q.filter(function (w) {
            return w.k === nz(q.n);
          })[0];
          if (!z && q.v) {
            var vv =
              (typeof VIDS !== 'undefined' ? VIDS : []).filter(function (w) {
                return nz(w.a) === nz(q.n) && w.y && vYT(w).u === q.v;
              })[0] ||
              (typeof VIDS !== 'undefined' ? VIDS : []).filter(function (w) {
                return nz(w.a) === nz(q.n) && +w.y === +pk;
              })[0] ||
              {};
            z = { u: q.v, k: nz(q.n), a: q.n, y: pk, vy: vv.y || pk, vn: vv.vn || '', s: q.sg || '' };
          }
          if (z && !FQM[z.k]) {
            FQM[z.k] = z;
            TQ.push(z);
          }
        });
        FQT.q.forEach(function (z) {
          if (!FQM[z.k]) TQ.push(z);
        });
        var L = [];
        RS0.forEach(function (q, i) {
          if (i === 0 && /^(Pickathon\s+\d{4}|Wait, they all played Pickathon \d{4}\?)$/.test(q.n)) return;
          var x = byI[nz(q.n)];
          seen[nz(q.n)] = 1;
          var tz = FQM[nz(q.n)];
          if (tz && !q.v) {
            q = Object.assign({}, q, { v: tz.u, sg: tz.s || q.sg || '' });
          }
          L.push({
            po: q.po || 0,
            sp: q.v ? '' : q.sp || '',
            tq: tz ? tz.u : '',
            lp: q.lp || '',
            i: q.i,
            n: q.n,
            k: q.k || '',
            l: q.l || '',
            s: SNM2[q.s] || q.s || '',
            hi: SIC2[q.s] || '',
            first: i === 0,
            mu: q.v ? q.v : !TOURD && !q.sp && !q.po && x && x.hasV ? x.mu : '',
            mt: q.v
              ? 'Watch from Pickathon ' + pk
              : !TOURD && !q.sp && !q.po && x && x.hasV
                ? String(x.mt || '').replace(/^[▶▸\s]+/, '')
                : '',
            sg: q.sg || '',
          });
        });
        var ord = { leg: 0, disc: 1, deep: 2 };
        var FULLU = {};
        (typeof VIDS !== 'undefined' ? VIDS : []).forEach(function (w) {
          if (w.f || w.cad || w.t) {
            try {
              FULLU[vYT(w).u] = 1;
            } catch (e) {}
          }
        });
        var STILL = /ytimg\.com|vimeocdn\.com|img\.youtube|i\.vimeo/;
        var X =
          TOURD ||
          !window.PK_REEL_TAIL /* Zale, Nov 14: a year reel is its curated top 10 only, no automatic tail from the Archive list */
            ? []
            : IT.filter(function (x) {
                return (
                  x.hasImg &&
                  !STILL.test(x.img || '') &&
                  String(x.l || '')
                    .replace(/\s+/g, ' ')
                    .trim().length > 20 &&
                  !x.fm &&
                  ord[x.kk] !== undefined &&
                  !seen[nz(x.n)]
                );
              }).sort(function (p, q) {
                return ord[p.kk] - ord[q.kk] || (p.tier || 9) - (q.tier || 9);
              });
        var legs = X.filter(function (x) {
            return x.kk === 'leg';
          }),
          dis = X.filter(function (x) {
            return x.kk === 'disc';
          }),
          dps = X.filter(function (x) {
            return x.kk === 'deep';
          });
        var mix = [],
          ii = 0;
        while (mix.length < 10 && (legs[ii] || dis[ii] || dps[ii] || dps[ii + 1])) {
          [dis[ii], dps[ii * 2], legs[ii], dps[ii * 2 + 1]].forEach(function (x) {
            if (x) mix.push(x);
          });
          ii++;
        }
        var fin = L.pop();
        mix.forEach(function (x) {
          var cl = String(x.l || '')
            .replace(/\s+/g, ' ')
            .trim();
          if (cl.length > 260) cl = cl.slice(0, 257).replace(/\s+\S*$/, '') + '…';
          L.push({
            i: x.img,
            n: x.n,
            k: x.kind + (x.gl ? ' · ' + x.gl : ''),
            l: cl,
            s: '',
            hi: '',
            first: false,
            mu: x.hasV && !FULLU[x.mu] ? x.mu : '',
            mt: x.hasV && !FULLU[x.mu] ? x.pl || String(x.mt || '').replace(/^[▶▸\s]+/, '') : '',
          });
        });
        L.push(fin);
        var LG = (d.yearLogo || {})[pk] || '';
        var RN = L.length,
          DUR = 9,
          TOT = RN * DUR;
        var slides = L.map(function (q, i) {
          if (q.first && !q.mu && !q.sp && !q.po && TQ[0])
            q = Object.assign({}, q, { mu: TQ[0].u, tq: TQ[0].u, mt: 'Watch' });
          return {
            i: q.i,
            n: q.n,
            k: q.k,
            l: q.l,
            s: q.s,
            hi: q.hi,
            hasHi: !!q.hi,
            cl: q.first ? 'pk-t0' : '',
            lg: q.first ? LG : '',
            lgSt: q.lp || '',
            hasLg: q.first && !!LG,
            kc: pkKc(q.k),
            sts: q.first ? pkSts(q.s) : [],
            hasSt: q.first && pkSts(q.s).length > 0,
            ld: i < 2 ? 'eager' : 'lazy',
            hasV: !!q.mu,
            hasSp: !q.mu && !!q.sp,
            sp: q.sp || '',
            mu: q.mu,
            mt: q.mt,
            sg: q.sg || '',
            tq: q.tq || '',
            play: (function (qq) {
              return function (e) {
                try {
                  if (e && e.preventDefault) e.preventDefault();
                  if (e && e.stopPropagation) e.stopPropagation();
                } catch (er) {}
                if (!qq.mu && qq.sp) {
                  window.open(qq.sp, '_blank', 'noopener');
                  return;
                }
                if (
                  qq.mu &&
                  slides.filter(function (z) {
                    return z.mu && !z.cl;
                  }).length > 1
                ) {
                  var CL = slides
                    .filter(function (z) {
                      return z.mu && !z.cl;
                    })
                    .map(function (z) {
                      var m0 =
                        TQ.filter(function (w) {
                          return w.u === z.mu;
                        })[0] || {};
                      return {
                        u: z.mu,
                        k: nz(z.n),
                        a: z.n,
                        y: pk,
                        vy: m0.vy || pk,
                        vn: m0.vn || '',
                        s: m0.s || z.sg || '',
                      };
                    });
                  if (
                    !CL.some(function (z) {
                      return z.u === qq.mu;
                    })
                  )
                    CL.unshift({ u: qq.mu, k: nz(qq.n), a: qq.n, y: pk, vy: pk, vn: '', s: qq.sg || '' });
                  FILMPLAY(CL, 'Pickathon ' + pk, qq.mu)();
                } else if (qq.mu && TQ.length > 1) {
                  var T2 = TQ.slice();
                  if (
                    !T2.some(function (z) {
                      return z.u === qq.mu;
                    })
                  )
                    T2.unshift({ u: qq.mu, k: nz(qq.n), a: qq.n, y: pk, vy: pk, vn: '', s: qq.sg || '' });
                  FILMPLAY(T2, 'Pickathon ' + pk, qq.mu)();
                } else if (qq.mu && window.__pkRadio)
                  window.__pkRadio([{ u: qq.mu, a: qq.n, y: pk }], 'Pickathon ' + pk);
                else if (qq.mu) window.open(qq.mu, '_blank', 'noopener');
              };
            })(q),
            st:
              'animation-name: pkyreelY; animation-duration: ' +
              TOT +
              's; animation-delay: ' +
              (i === 0 ? -0.9 : (i * DUR - 0.9).toFixed(2)).toString().replace(/^(\d)/, '$1') +
              's; --rn: ' +
              RN +
              '; --ad: ' +
              TOT +
              's; --adl: ' +
              (i === 0 ? -0.9 : (i * DUR - 0.9).toFixed(2)) +
              's' +
              (i === 0 ? '; opacity: 1' : ''),
            vs:
              'animation-name: pkyreelvY; animation-duration: ' +
              TOT +
              's; animation-delay: ' +
              (i === 0 ? -0.9 : (i * DUR - 0.9).toFixed(2)) +
              's',
          };
        });
        try {
          var css = document.getElementById('pk-yreel-kfY');
          var pc = 100 / RN,
            f = (0.9 / TOT) * 100,
            g = (0.45 / TOT) * 100,
            hh = (0.6 / TOT) * 100;
          var tx =
            '@keyframes pkyreelY{0%{opacity:0}' +
            f.toFixed(3) +
            '%{opacity:1}' +
            pc.toFixed(3) +
            '%{opacity:1}' +
            (pc + f).toFixed(3) +
            '%{opacity:0}100%{opacity:0}}@keyframes pkyreelvY{0%{visibility:visible;opacity:0}' +
            f.toFixed(3) +
            '%{opacity:1}' +
            pc.toFixed(3) +
            '%{opacity:1}' +
            (pc + f).toFixed(3) +
            '%{visibility:visible;opacity:0}' +
            (pc + f + 0.01).toFixed(3) +
            '%{visibility:hidden;opacity:0}100%{visibility:hidden;opacity:0}}' +
            '@keyframes pkyreelTX{0%{opacity:0}' +
            f.toFixed(3) +
            '%{opacity:0}' +
            (f + g).toFixed(3) +
            '%{opacity:0}' +
            (f + g + hh).toFixed(3) +
            '%{opacity:1}' +
            (pc - hh).toFixed(3) +
            '%{opacity:1}' +
            pc.toFixed(3) +
            '%{opacity:0}100%{opacity:0}}' +
            '@keyframes pkyreelT{0%{opacity:0}' +
            (f * 0.1).toFixed(3) +
            '%{opacity:0}' +
            f.toFixed(3) +
            '%{opacity:1}' +
            (pc - f * 0.4).toFixed(3) +
            '%{opacity:1}' +
            pc.toFixed(3) +
            '%{opacity:0}100%{opacity:0}}@keyframes pkyreelT0{0%{opacity:0}' +
            (f * 0.1).toFixed(3) +
            '%{opacity:0}' +
            f.toFixed(3) +
            '%{opacity:1}' +
            (pc - f * 0.4).toFixed(3) +
            '%{opacity:1}' +
            pc.toFixed(3) +
            '%{opacity:0}100%{opacity:0}}';
          tx +=
            '@keyframes pkyreelYR{0%{opacity:1}100%{opacity:1}}.pk-yrp .pk-yreel-f .pk-yreel-y{animation:pkyreelYR ' +
            TOT +
            's linear infinite;animation-delay:-0.9s;animation-fill-mode:both}@media(prefers-reduced-motion:reduce){.pk-yrp .pk-yreel-f .pk-yreel-y{animation:none}}';
          if (!css) {
            css = document.createElement('style');
            css.id = 'pk-yreel-kfY';
            document.head.appendChild(css);
          }
          if (css.textContent !== tx) css.textContent = tx;
        } catch (e) {}
        var fsT = function () {
          try {
            var el = document.getElementById('pk-yh-reel');
            if (!el) return;
            var on = !el.classList.contains('pk-yfull');
            el.classList.toggle('pk-yfull', on);
            document.documentElement.style.overflow = on ? 'hidden' : '';
            if (on && el.requestFullscreen) {
              el.requestFullscreen().catch(function () {});
            } else if (!on && document.fullscreenElement && document.exitFullscreen) {
              document.exitFullscreen().catch(function () {});
            }
            if (!el.__fsb) {
              el.__fsb = 1;
              document.addEventListener('fullscreenchange', function () {
                if (!document.fullscreenElement && el.classList.contains('pk-yfull')) {
                  el.classList.remove('pk-yfull');
                  document.documentElement.style.overflow = '';
                }
              });
            }
          } catch (e) {}
        };
        return {
          has: true,
          slides: slides,
          n: RN,
          logo: LG,
          hasLogo: !!LG,
          fs: fsT,
          tour: function () {
            try {
              var el = document.getElementById('pk-yh-reel');
              if (el && !el.classList.contains('pk-yfull')) fsT();
              var fr = el && el.querySelector('.pk-yreel-f');
              if (fr) {
                var cl = fr.querySelectorAll('.pk-rs,.pk-rv,.pk-rsg,.pk-yreel-y');
                cl.forEach(function (n) {
                  n.style.animation = 'none';
                });
                void fr.offsetWidth;
                cl.forEach(function (n) {
                  n.style.animation = '';
                });
              }
            } catch (e) {}
          },
          y: pk,
        };
      } catch (e) {
        return null;
      }
    })();
    if (YRL && YRL.slides) {
      try {
        YRL.slides.forEach(function (z) {
          if (z.cl === 'pk-t0') {
            z.cl = '';
          } /* Nov 10 Zale: no opener card, the first slide is an artist like every other */
        });
      } catch (e) {}
    }
    if (YRL) {
      var FQ2 = FILMQ(pk);
      if (FQ2.has) {
        YRL.tour = FILMPLAY(FQ2.q, 'Pickathon ' + pk, '');
      }
      YRL.playL = 'Watch the ' + pk + ' tour';
    } /* Years A: one reel label for every year */
    var SXf = function (pk) {
      try {
        var raw = (d.pastSched || {})[pk] || [],
          seen = {},
          stg = (function () {
            var o = {};
            raw.forEach(function (r) {
              if (r[2]) o[String(r[4]).toLowerCase()] = 1;
            });
            return o;
          })(),
          rows = raw.filter(function (r) {
            var q = r.join('|');
            if (seen[q]) return false;
            seen[q] = 1;
            if (!r[2] && stg[String(r[4]).toLowerCase()]) return false;
            return true;
          });
        if (!rows.length) return { has: false };
        var ORD = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon'],
          DL = { Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday', Mon: 'Monday' },
          days = [];
        rows.forEach(function (r) {
          if (r[0] && days.indexOf(r[0]) < 0) days.push(r[0]);
        });
        days.sort(function (a, b) {
          return ORD.indexOf(a) - ORD.indexOf(b);
        });
        var nkS = window.__pkNK,
          LUo = {},
          PGo = {};
        ((d.yearBill || {})[pk] || []).forEach(function (b) {
          PGo[nkS(b.n)] = b.n;
          if (b.f) LUo[nkS(b.n)] = b.lu;
        });
        var WITH = {};
        var ASo = (d.actSets || {})[pk] || {};
        Object.keys(ASo).forEach(function (k) {
          if (!PGo[k]) return;
          ASo[k].forEach(function (r) {
            var q = r[0] + r[1] + nkS(r[4]);
            (WITH[q] = WITH[q] || []).push(PGo[k]);
          });
        });
        var LK = { Family: 'kids', DJs: 'dj', Comedy: 'words', Literary: 'words' };
        var kOf = function (k, r) {
          if (r) {
            var lu = LUo[nkS(r[4])];
            if (lu && LK[lu]) return LK[lu];
            var W = WITH[r[0] + r[1] + nkS(r[4])] || [];
            for (var i = 0; i < W.length; i++) {
              var l2 = LUo[nkS(W[i])];
              if (l2 === 'Comedy' || l2 === 'Literary') return 'words';
              if (l2 === 'DJs') return 'dj';
            }
          }
          return k === 'music' ? 'music' : k === 'dj' ? 'dj' : k === 'kids' ? 'kids' : 'other';
        };
        var SXS = st.sxS || {},
          dSel = days.indexOf(SXS['d' + pk]) >= 0 ? SXS['d' + pk] : days[0];
        var KN = [
          ['music', 'Music'],
          ['dj', 'DJs'],
          ['kids', 'Family'],
          ['words', 'Comedy & readings'],
          ['other', 'Everything else'],
        ].filter(function (q) {
          return rows.some(function (r) {
            return r[0] === dSel && kOf(r[5], r) === q[0];
          });
        });
        var kSel = KN.some(function (q) {
          return q[0] === SXS['k' + pk];
        })
          ? SXS['k' + pk]
          : (KN[0] || ['music'])[0];
        var set = function (o) {
          return function () {
            var n = Object.assign({}, self.state.sxS || {}, o);
            self.setState({ sxS: n });
          };
        };
        var tf = function (t) {
          if (!t) return '';
          var h = +t.slice(0, 2),
            m = t.slice(3, 5);
          return (h % 12 === 0 ? 12 : h % 12) + (m === '00' ? '' : ':' + m) + (h >= 12 ? ' p.m.' : ' a.m.');
        };
        var list = rows.filter(function (r) {
          return r[0] === dSel && kOf(r[5], r) === kSel;
        });
        var late = function (t) {
          return +t.slice(0, 2) < 5 ? 1 : 0;
        };
        list.sort(function (a, b) {
          return late(a[1]) - late(b[1]) || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);
        });
        return {
          has: true,
          days: days.map(function (x) {
            return { l: DL[x] || x, on: x === dSel ? 'true' : 'false', pick: set({ ['d' + pk]: x }) };
          }),
          kinds:
            KN.length > 1
              ? KN.map(function (q) {
                  return { l: q[1], on: q[0] === kSel ? 'true' : 'false', pick: set({ ['k' + pk]: q[0] }) };
                })
              : [],
          hasKinds: KN.length > 1,
          count: list.length + (list.length === 1 ? ' set' : ' sets'),
          hasMore: list.length > 6 && (typeof window !== 'undefined' ? window.innerWidth : 1280) < 1200,
          colCls:
            list.length > 6 && (typeof window !== 'undefined' ? window.innerWidth : 1280) < 1200 && SXS.all !== pk
              ? 'pk-sxy-col'
              : '',
          moreL: SXS.all === pk ? 'Close the schedule' : 'Open all ' + list.length + ' sets',
          toggleMore: set({ all: SXS.all === pk ? '' : pk }),
          rows: list.map(function (r) {
            var pn = PGo[nkS(r[4])] || PGo[(d.actAlias || {})[nkS(r[4])]],
              isM = r[5] === 'music' || !!pn,
              W = pn ? [] : WITH[r[0] + r[1] + nkS(r[4])] || [];
            return {
              t: tf(r[1]),
              a: pn || r[4],
              isA: isM,
              noA: !isM,
              goA: function () {
                self.go('act', { n: pn || r[4], y: pk });
              },
              hasW: W.length > 0,
              w: W.map(function (n, i) {
                return {
                  n: n,
                  sep: i < W.length - 1 ? ', ' : '',
                  go: function () {
                    self.go('act', { n: n, y: pk });
                  },
                };
              }),
              place: r[2] || '',
              hasGo: !!r[3],
              noGo: !r[3],
              go: r[3]
                ? function () {
                    self.go('hood', { h: r[3], y: pk });
                  }
                : function () {},
            };
          }),
        };
      } catch (e) {
        return { has: false };
      }
    };
    var HDf = function (pk) {
      try {
        var raw = (d.pastSched || {})[pk] || [],
          by = {},
          seen = {},
          nk = window.__pkNK;
        var YB = (d.yearBill || {})[pk] || [],
          RK = {};
        YB.forEach(function (b, i) {
          RK[nk(b.n)] = {
            i:
              (b.f ? 1000 : 0) +
              ({ leg: 0, disc: 1, deep: 2 }[b.k] === undefined ? 3 : { leg: 0, disc: 1, deep: 2 }[b.k]) -
              (+b.m || 0) * 10 +
              i * 0.001,
            b: b,
          };
        });
        var YP = (d.yearPhotos || {})[pk] || {};
        raw.forEach(function (r) {
          if (!r[3] || !(d.hoods || {})[r[3]]) return;
          var q = r.join('|');
          if (seen[q]) return;
          seen[q] = 1;
          var H = (by[r[3]] = by[r[3]] || { n: 0, acts: {} });
          H.n++;
          var R = RK[nk(r[4])];
          if (R) H.acts[R.b.n] = R.i;
        });
        (d.actSets || {})[pk] &&
          Object.keys(d.actSets[pk]).length &&
          Object.keys(d.actSets[pk]).forEach(function (k0) {
            d.actSets[pk][k0].forEach(function (r) {
              var H = by[r[3]];
              var R = RK[k0];
              if (H && R && !(R.b.n in H.acts)) H.acts[R.b.n] = R.i;
            });
          });
        var WP = {};
        try {
          (window.__pkWay ? window.__pkWay.places(d, pk) : []).forEach(function (p) {
            WP[p.h] = p;
            if (!by[p.h]) by[p.h] = { n: p.sets, acts: {} };
          });
        } catch (e0) {} /* Round 3: places come from the way-finder data (one source with the neighborhood pills) */
        var PYR = {};
        ((d.past || {}).deep || []).concat(d.deepcuts || []).forEach(function (x) {
          if (x && x.pi && /^i\//.test(x.pi) && String(x.pyr) === String(pk)) PYR[nk(x.n)] = x.pi;
        });
        var USED = {},
          S2H = function (x) {
            return String(x || '')
              .toLowerCase()
              .replace(/ stage$/, '')
              .replace(/[^a-z]/g, '')
              .replace(/barn$/, '')
              .replace(/^galaxy$/, 'galaxy');
          };
        var items = Object.keys(by)
          .sort(function (a, b) {
            return by[b].n - by[a].n;
          })
          .map(function (h) {
            var H = by[h],
              A = Object.keys(H.acts).sort(function (a, b) {
                return H.acts[a] - H.acts[b];
              });
            var img = '',
              who = '';
            A.some(function (a) {
              var P = YP[a];
              if (P && P.i && !P.promo && !USED[P.i] && S2H(P.s) === h) {
                img = P.i;
                who = a;
                return true;
              }
              return false;
            });
            if (!img)
              A.some(function (a) {
                var P = YP[a];
                if (P && P.i && !P.promo && !USED[P.i]) {
                  img = P.i;
                  who = a;
                  return true;
                }
                return false;
              });
            if (!img)
              A.some(function (a) {
                var X = PYR[nk(a)];
                if (X && !USED[X]) {
                  img = X;
                  who = a;
                  return true;
                }
                return false;
              });
            if (img) USED[img] = 1; /* that summer's photos only (same-year rule) */
            var SC = {};
            raw.forEach(function (r) {
              if (r[3] === h && r[2]) SC[r[2]] = (SC[r[2]] || 0) + 1;
            });
            var then =
              Object.keys(SC).sort(function (a, b) {
                return SC[b] - SC[a];
              })[0] || '';
            var today = (d.hoods[h] || {}).n || h,
              nm = WP[h]
                ? WP[h].n
                : then && nk(then).indexOf(nk(today)) < 0 && nk(today).indexOf(nk(then).replace(/stage$/, '')) < 0
                  ? then
                  : today;
            var BRh = (d.yearBrand || {})[pk] || {};
            return {
              h: h,
              n: nm,
              now: nm !== today ? 'Today: ' + today : '',
              hasNow: nm !== today,
              bg: img ? '' : 'background: ' + (BRh.paper || '#2B2628'),
              cls: img ? '' : 'pk-hy-slug',
              /* Gate 2 design 9: no same-year photo: a place slug */ cnt: H.n + (H.n === 1 ? ' set' : ' sets'),
              sets: H.n,
              acts: A.slice(0, 3)
                .map(function (x) {
                  return String(x)
                    .replace(/\s+(feat[.:]|and special guest|Plays Kids|\().*$/i, '')
                    .replace(/ and the Jazz Cats$/, '');
                })
                .join(' · '),
              hasActs: A.length > 0,
              img: img,
              hasImg: !!img,
              ic: 'ic2/' + h + '.png',
              cap: who ? who + ' in ' + pk : '',
              go: function () {
                self.go('hood', { h: h, y: pk });
              },
              label:
                nm + ' in ' + pk + ': ' + H.n + ' sets' + (A.length ? ', including ' + A.slice(0, 3).join(', ') : ''),
            };
          })
          .sort(function (a, b) {
            return b.sets - a.sets;
          });
        return { has: items.length > 0, items: items, n: String(items.length) };
      } catch (e) {
        return { has: false, items: [] };
      }
    };
    var BRd = (d.yearBrand || {})[pk] || null;
    out.past.ch = Object.assign({}, Yc, {
      sx: SXf(pk),
      hy: HDf(pk),
      pf: yrProof(pk),
      hasBrand: !!BRd,
      brandBadge: BRd ? (/-year-badge\.svg$/.test(BRd.badge || '') && BRd.card ? BRd.card : BRd.badge) : '',
      brandDates: BRd ? BRd.dates || '' : '',
      brandStripe: BRd
        ? window.pkStripe(BRd).map(function (c) {
            return { st: 'background: ' + c };
          })
        : [],
      bandSt:
        (BRd ? '--yb-band: ' + BRd.band + '; --yb-warm: ' + BRd.warm + '; --yb-light: ' + BRd.light + '; ' : '') +
        (function () {
          /* Years B: the year's paper, inks and stripe for bill slugs and type treatments (1999 has no kit: the climb's cream paper and one ink) */ var C9 =
              (d.climb || {})[pk] || {},
            P9 = (BRd && BRd.paper) || C9.paper || '#F2EDE3',
            I9 = (BRd && BRd.ink) || (C9.inks || [])[0] || '#2B2628',
            J9 = (BRd && BRd.ink2) || (C9.inks || [])[1] || I9,
            S9 = BRd && BRd.stripe && BRd.stripe.length ? BRd.stripe : [I9, I9, I9, I9],
            G9 = (BRd && window.pkStripeGrad(Object.assign({ paper: P9 }, BRd))) || I9;
          return (
            '--yb-band: ' +
            ((BRd && BRd.band) || I9) +
            '; --yb-paper: ' +
            P9 +
            '; --yb-ink: ' +
            I9 +
            '; --yb-ink2: ' +
            J9 +
            '; --yb-btnink: ' +
            ((BRd && BRd.btnInk) || J9) +
            '; --yb-s1: ' +
            S9[0] +
            '; --yb-s2: ' +
            (S9[1] || S9[0]) +
            '; --yb-s3: ' +
            (S9[2] || S9[0]) +
            '; --yb-s4: ' +
            (S9[3] || S9[0]) +
            '; --yb-stripe: ' +
            G9 +
            ';'
          );
        })(),
      ybCls: BRd
        ? 'pk-yb-on' +
          (((d.yearBill || {})[pk] || []).length > 0 && +pk >= 2007
            ? self.state && self.state.slView === pk
              ? ' pk-pf-ph'
              : ' pk-pf-nm'
            : '')
        : '',
      slOn: !!BRd && ((d.yearBill || {})[pk] || []).length > 0,
      sl: (function () {
        try {
          var L = (d.yearBill || {})[pk] || [],
            ex = {};
          var YL = (d.yln || {})[pk] || {};
          Object.keys(YL).forEach(function (c) {
            (YL[c] || []).forEach(function (z) {
              ex[z.n] = 1;
            });
          });
          var M = L.filter(function (x) {
            return !x.f && !ex[x.n];
          });
          try {
            var fk = function (n) {
                return String(n || '')
                  .toLowerCase()
                  .replace(/^the\s+/, '')
                  .replace(/&/g, 'and')
                  .replace(/[^a-z0-9]/g, '');
              },
              CR = {};
            (((d.climbSrc || {})[pk] || {}).r || []).forEach(function (r) {
              CR[fk(r[0])] = r;
            });
            var TN = (d.billTN || {})[pk] || {};
            var KN = { disc: 'Discovery', leg: 'Legend', deep: 'Deep cut' };
            var RK = M.map(function (x) {
              var r = CR[fk(x.n)],
                t = TN[fk(x.n)];
              /* master classification: t = [at-festival magnitude, at-festival class, latest magnitude, today's class] */ return {
                n: x.n,
                m: r && r[6] != null ? r[6] : t && t[2] != null ? t[2] : x.m,
                k: t && t[3] ? KN[t[3]] : r ? r[1] : x.k,
                c: r ? r[3] : '',
                tm: t && t[0] != null ? +t[0] : 0,
                k0: t ? t[1] || 'none' : 'none',
                po: r ? +r[4] : 999,
              };
            });
            if (window.pkRankCmp) RK.sort(window.pkRankCmp);
            var n1 = Math.min(4, RK.length),
              n2 = Math.min(n1 + 8, RK.length),
              n3 = Math.min(n2 + 18, RK.length);
            /* Animated poster (Zale, Nov 15): type size follows magnitude, scaled to the year's top act; 'then' = the printed order (sizes from at-festival magnitude from 2009 on) */ try {
              var TP = RK.slice(0, n3),
                mxN = 0,
                mxT = 0;
              TP.forEach(function (x) {
                mxN = Math.max(mxN, +x.m || 0);
                mxT = Math.max(mxT, x.tm);
              });
              var pre9 = +pk < 2009 || !mxT,
                TO = TP.slice().sort(function (a, b) {
                  return pre9 ? a.po - b.po : b.tm - a.tm || a.po - b.po;
                });
              var szF = function (f, nm) {
                return Math.max(
                  15,
                  Math.min(15 + Math.pow(Math.max(0, Math.min(1, f)), 1.15) * 29, 994 / Math.max(8, String(nm).length))
                ).toFixed(1);
              };
              var mnN = mxN,
                mnT = mxT;
              TP.forEach(function (x) {
                mnN = Math.min(mnN, +x.m || 0);
                mnT = Math.min(mnT, x.tm);
              });
              TP.forEach(function (x, i) {
                var ti = TO.indexOf(x),
                  fN = mxN > mnN ? ((+x.m || 0) - mnN) / (mxN - mnN) : 1 - i / TP.length,
                  fT = pre9
                    ? Math.max(0, 1 - ti / Math.max(1, TP.length - 1))
                    : mxT > mnT
                      ? (x.tm - mnT) / (mxT - mnT)
                      : 0;
                x.st = '--sn: ' + szF(fN, x.n) + '; --st: ' + szF(fT, x.n) + '; --on: ' + i + '; --ot: ' + ti;
              });
            } catch (eP) {}
            M = RK.map(function (x, i) {
              var kk = String(x.k || '').toLowerCase();
              return {
                n: x.n,
                st: x.st || '',
                k0: x.k0 || 'none',
                kc:
                  kk.indexOf('disc') === 0
                    ? 'k-disc'
                    : kk.indexOf('leg') === 0
                      ? 'k-leg'
                      : kk.indexOf('deep') === 0
                        ? 'k-deep'
                        : 'k-none',
                t: i < n1 ? 1 : i < n2 ? 2 : i < n3 ? 3 : 4,
              };
            });
          } catch (eR) {}
          var mk = function (x) {
            return {
              n: x.n,
              st: x.st || '',
              k0: x.k0 || 'none',
              kc: x.kc || '',
              go: function (e) {
                try {
                  if (e && e.preventDefault) e.preventDefault();
                } catch (er) {}
                self.go('act', { n: x.n, y: pk });
              },
            };
          };
          var t1 = M.filter(function (x) {
              return x.t === 1;
            }).map(mk),
            t2 = M.filter(function (x) {
              return x.t === 2;
            }).map(mk),
            t3 = M.filter(function (x) {
              return x.t === 3;
            }).map(mk),
            t4 = M.filter(function (x) {
              return x.t >= 4;
            });
          var o = {
            t1: t1,
            t2: t2,
            t3: t3,
            h1: t1.length > 0,
            h2: t2.length > 0,
            h3: t3.length > 0,
            nMore: t4.length,
            hasMore: t4.length > 0,
            moreL: self.state && self.state.slMore === pk ? 'Show fewer' : 'See everyone \u00b7 ' + t4.length + ' more',
            more: t4.map(mk),
            mOpen: !!(self.state && self.state.slMore === pk),
            kick: 'Billed as they stand today \u00b7 tap any name',
            ph: !!(self.state && self.state.slView === pk),
          };
          o.sw = +pk >= 2007;
          var fS = String((self.state && self.state.slF) || ''),
            fC = fS.indexOf(pk + ':') === 0 ? fS.slice(pk.length + 1) : '';
          o.fCls = fC ? 'pk-slf pk-slf-' + fC : '';
          var cN = function (k, then) {
            return M.filter(function (x) {
              return then ? x.k0 === k : x.kc === 'k-' + k;
            }).length;
          };
          o.chips = [
            ['', 'All'],
            ['disc', 'Discoveries'],
            ['leg', 'Legends'],
            ['deep', 'Deep cuts'],
          ].map(function (c) {
            return {
              n0: c[0] ? String(cN(c[0], true)) : '',
              n1: c[0] ? String(cN(c[0], false)) : '',
              hasN: !!c[0],
              l: c[1],
              on: fC === c[0] ? 'on' : '',
              p: fC === c[0] ? 'true' : 'false',
              go: function () {
                self.setState({ slF: c[0] ? pk + ':' + c[0] : '' });
              },
            };
          });
          o.vCls = o.ph ? 'pk-sl-ph' : 'pk-sl-nm';
          o.nmP = o.ph ? 'false' : 'true';
          o.phP = o.ph ? 'true' : 'false';
          o.nmC = o.ph ? '' : 'on';
          o.phC = o.ph ? 'on' : '';
          o.toNm = function () {
            self.setState({ slView: '' });
          };
          o.toPh = function () {
            self.setState({ slView: pk });
          };
          o.mOpenS = o.mOpen ? 'true' : 'false';
          o.mTog = function () {
            self.setState({ slMore: o.mOpen ? '' : pk });
          };
          return o;
        } catch (e) {
          return { t1: [], t2: [], t3: [], more: [] };
        }
      })(),
      ybW: BRd ? 'pk-cta pri' : '',
      ybL: BRd ? 'pk-cta sec' : '',
      hasReel: !!YRL,
      reel: YRL || { slides: [] },
      hasImg: !!Yc.hasImg && !YRL,
      noImg: !!Yc.noImg && !YRL,
      film: WALL.film,
      hasVidsX: !WALL.film.has && !!Yc.hasVids && parseInt(pk.slice(0, 4), 10) < 2025,
      hasPressX: !WALL.film.has && !!Yc.hasPress,
      key: pk,
      title: pk,
      firsts: firsts,
      hasFirsts: firsts.length > 0,
      isMos: parseInt(pk.slice(0, 4), 10) <= 2013,
      notMos: parseInt(pk.slice(0, 4), 10) > 2013,
      mos: (function () {
        var y0 = parseInt(pk.slice(0, 4), 10),
          y1 = parseInt(pk.slice(-4), 10);
        if (y0 > 2013) return [];
        var T = [],
          seenA = {};
        var nk = function (x) {
          return String(x || '')
            .toLowerCase()
            .replace(/^the\s+/, '')
            .replace(/\band\b/g, '')
            .replace(/[^a-z0-9]/g, '');
        };
        ((d.yearHero || {})[pk] || []).forEach(function (i) {
          T.push({ i: i, n: '' });
        });
        (typeof VIDS !== 'undefined' ? VIDS : [])
          .filter(function (v) {
            return !v.cad && v.y >= y0 && v.y <= y1;
          })
          .sort(function (a, b) {
            return (b.v || 0) - (a.v || 0);
          })
          .forEach(function (v) {
            var k = nk(v.a);
            if (!k || seenA[k] || /pickathon/.test(k)) return;
            seenA[k] = 1;
            T.push({
              i: v.vm
                ? v.th
                : 'https://i.ytimg.com/vi/' + v.id + (window.pkNo720[v.id] ? '/hqdefault.jpg' : '/hq720.jpg'),
              n: v.a,
            });
          });
        try {
          archAll().forEach(function (a) {
            var k = nk(a.n);
            if (!a.img || seenA[k]) return;
            if (
              !(a.years || []).some(function (q) {
                return q >= y0 && q <= y1;
              })
            )
              return;
            seenA[k] = 1;
            T.push({ i: a.img, n: a.n });
          });
        } catch (e) {}
        var N = T.filter(function (t) {
            return t.n;
          }),
          P = T.filter(function (t) {
            return !t.n;
          });
        var out = [];
        var pi = 0,
          ni = 0;
        while (out.length < 12 && (pi < P.length || ni < N.length)) {
          if (ni < N.length) out.push(N[ni++]);
          if (ni < N.length && out.length < 12) out.push(N[ni++]);
          if (pi < P.length && out.length < 12) out.push(P[pi++]);
        }
        var A0 =
          d.past.years.filter(function (x) {
            return x.y === pk;
          })[0] || {};
        var NM = (A0.names || []).concat(A0.all || []);
        var have = {};
        out.forEach(function (t) {
          have[nk(t.n)] = 1;
        });
        var CL = ['#3B2633', '#1F3640', '#3D3320', '#2B3A24', '#2E2840'];
        var PO = d.photoOf || {};
        NM.filter(function (n) {
          return PO[n];
        })
          .concat(
            NM.filter(function (n) {
              return !PO[n];
            })
          )
          .forEach(function (n) {
            if (out.length >= 12 || have[nk(n)]) return;
            have[nk(n)] = 1;
            out.push({ i: PO[n] || '', n: n });
          });
        return out.map(function (t, q) {
          return {
            i: t.i,
            n: t.n,
            hasN: !!t.n && !!t.i,
            hasI: !!t.i,
            txt: !t.i,
            bg: 'background: ' + CL[q % CL.length],
          };
        });
      })(),
      theme: ((d.arc || {})[pk] || {}).th || '',
      luLn: ((d.arc || {})[pk] || {}).lu || '',
      hasLuLn: !!((d.arc || {})[pk] || {}).lu,
      eraStart: (d.eras || []).some(function (e) {
        return String(e.a) === pk.slice(0, 4);
      }),
      hasTheme: !!((d.arc || {})[pk] || {}).th,
      arcLn: ((d.arc || {})[pk] || {}).ln || '',
      hasArcLn: !!((d.arc || {})[pk] || {}).ln,
      restL: (function () {
        var A =
          d.past.years.filter(function (x) {
            return x.y === pk;
          })[0] || {};
        var nm = (A.names || []).map(function (x) {
          return String(x).toLowerCase();
        });
        var nk = function (x) {
          return String(x || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/^the\s+/, '')
            .replace(/[^a-z0-9]/g, '');
        };
        var VK = {};
        (typeof VIDS !== 'undefined' ? VIDS : []).forEach(function (v) {
          VK[nk(v.a)] = 1;
        });
        return (A.all || [])
          .filter(function (x) {
            return nm.indexOf(String(x).toLowerCase()) < 0;
          })
          .map(function (n) {
            var hv = !!VK[nk(n)];
            return {
              n: n,
              hv: hv,
              nv: !hv,
              go: function () {
                self.setState({ watchQ: n, watchY: '', watchCad: false, watchN: 48 });
                self.go('watch');
              },
            };
          });
      })(),
      luRest: (function () {
        var A =
          d.past.years.filter(function (x) {
            return x.y === pk;
          })[0] || {};
        var nm = (A.names || []).map(function (x) {
          return String(x).toLowerCase();
        });
        return (A.all || [])
          .filter(function (x) {
            return nm.indexOf(String(x).toLowerCase()) < 0;
          })
          .join('  ·  ');
      })(),
      noImg: !(((d.yearHero || {})[pk] || [])[0] || Yc.img || parseInt(pk.slice(0, 4), 10) <= 2013),
      whyBelow: !(((d.yearHero || {})[pk] || [])[0] || Yc.img || parseInt(pk.slice(0, 4), 10) <= 2013) && !!Yc.hasWhy,
      tStart: function (e) {
        try {
          self._tx = e.touches[0].clientX;
          self._ty = e.touches[0].clientY;
        } catch (er) {}
      },
      tEnd: function (e) {
        try {
          var dx = e.changedTouches[0].clientX - self._tx,
            dy = e.changedTouches[0].clientY - self._ty;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            var c = out.past.ch;
            if (dx < 0 && c.hasNext) c.goNext();
            if (dx > 0 && c.hasPrev) c.goPrev();
          }
        } catch (er) {}
      },
      topV: (function () {
        var L = (typeof VIDS !== 'undefined' ? VIDS : [])
          .filter(function (v) {
            var r1 = vRange(pk);
            return v.v && !v.cad && !v.cur && v.y >= r1[0] && v.y <= r1[1];
          })
          .sort(function (a, b) {
            return b.v - a.v;
          });
        if (!L.length) return { has: false };
        var o = vYT(L[0]);
        o.has = true;
        return o;
      })(),
      dk: (function () {
        var ARC = (d.arc || {})[pk];
        var A =
          ARC && ARC.f && ARC.f.length
            ? ARC.f
                .map(function (f) {
                  return {
                    t: f.t,
                    src: f.src,
                    lab:
                      (f.y && pk.indexOf('–') > 0 ? f.y + ' · ' : '') +
                      (f.k === 'firsts' ? 'A first' : f.k === 'moment' ? 'A moment' : 'That summer'),
                  };
                })
                .concat(
                  (ARC.lf || []).map(function (f) {
                    return { t: f.t, src: f.src, lab: 'On the bill' };
                  })
                )
            : firsts
                .map(function (f) {
                  return { t: f.t, src: f.src, lab: (f.yl ? f.yl + ' · ' : '') + 'A first' };
                })
                .concat(
                  press.map(function (f) {
                    return { t: f.t, src: f.src, lab: (f.yl ? f.yl + ' · ' : '') + 'That summer' };
                  })
                );
        var n = A.length;
        if (!n) return { has: false };
        var ci = st.pastCardK === pk ? st.pastCard || 0 : 0;
        ci = ((ci % n) + n) % n;
        var f = A[ci];
        var BG = [
          ['43,58,36', '#9FCB8A'],
          ['59,38,51', '#E58FB0'],
          ['31,54,64', '#7FD3E6'],
          ['61,51,32', '#F2B33D'],
          ['46,40,64', '#C9A0F0'],
        ];
        var c = BG[ci % BG.length];
        var HI = (d.yearHero || {})[pk] || [];
        var bgi = HI.length ? HI[ci % HI.length] : '';
        bgi = bgi && window.PACK && window.PACK[bgi] ? window.PACK[bgi] : bgi;
        self._dkCur = { pk: pk, ci: ci };
        var OUT = function (u) {
          u = String(u || '');
          var M = [
            ['wweek', 'Willamette Week'],
            ['portlandmercury', 'Portland Mercury'],
            ['pdxmonthly', 'Portland Monthly'],
            ['pastemagazine', 'Paste'],
            ['theringer', 'The Ringer'],
            ['glidemagazine', 'Glide Magazine'],
            ['savingcountrymusic', 'Saving Country Music'],
            ['spectrumculture', 'Spectrum Culture'],
            ['rollingstone', 'Rolling Stone'],
            ['npr.org', 'NPR'],
            ['kexp', 'KEXP'],
            ['oregonlive', 'The Oregonian'],
            ['opb.org', 'OPB'],
            ['axios', 'Axios'],
            ['pdx.edu', 'Portland State University'],
            ['wikipedia', 'Wikipedia'],
            ['liveforlivemusic', 'Live for Live Music'],
            ['orartswatch', 'Oregon ArtsWatch'],
            ['jambands', 'Jambands'],
            ['jambase', 'JamBase'],
            ['bandcamp', 'Pickathon live CD'],
            ['spotify', 'Pickathon live CD'],
            ['youtube', 'Pickathon on YouTube'],
            ['vimeo', 'Pickathon on Vimeo'],
            ['pamplinmedia', 'Portland Tribune'],
            ['portlandtribune', 'Portland Tribune'],
            ['bendbulletin', 'Bend Bulletin'],
            ['seattlerefined', 'Seattle Refined'],
            ['monsterfresh', 'Monsterfresh'],
            ['elevenpdx', 'Eleven PDX'],
            ['vrtxmag', 'Vortex'],
            ['nytimes', 'The New York Times'],
            ['pickathon.com', 'Pickathon'],
            ['spotify.com/show', 'Pickathon Podcast'],
            ['travelportland', 'Travel Portland'],
            ['pitchfork', 'Pitchfork'],
            ['stereogum', 'Stereogum'],
            ['billboard', 'Billboard'],
            ['newyorker', 'The New Yorker'],
            ['theguardian', 'The Guardian'],
          ];
          for (var i = 0; i < M.length; i++) if (u.indexOf(M[i][0]) >= 0) return M[i][1];
          var m = u.match(/\/\/(?:www\.)?([^\/]+)/);
          return m ? m[1] : 'From the archive';
        };
        var clip = ci % 2 === 0,
          quoted = /[“"]/.test(f.t);
        var qm = String(f.t || '').match(/^([^:“"]{2,48}):\s*[“"](.+?)[”"]?\.?$/);
        var qtext = qm ? qm[2].replace(/[”"]\s*$/, '') : String(f.t || '');
        var qa = qm ? qm[1] : OUT(f.src);
        if (qm && !/[.!?]$/.test(qtext)) qtext += '.';
        return {
          has: true,
          qt: qm ? '“' + qtext + '”' : qtext,
          qa: qa,
          n: n,
          nAll: firsts.length + press.length,
          outlet: OUT(f.src),
          mast: clip
            ? "display: block; align-self: stretch; padding-bottom: 8px; margin-bottom: 12px; border-bottom: 3px double #12160F; font-family: Georgia, 'Times New Roman', serif; font-weight: 700; font-size: 14px; letter-spacing: 0.14em; text-transform: uppercase; color: #12160F"
            : 'display: block; font-family: Georgia, serif; font-style: italic; font-size: 14px; color: ' +
              c[1] +
              '; margin-bottom: 10px',
          labS: clip
            ? 'align-self: flex-start; display: inline-block; padding: 2px 8px; background: #12160F; color: #F2EDE3; font-size: 10px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase'
            : 'align-self: flex-start; display: inline-block; padding: 3px 10px; border-radius: 999px; background: rgba(0,0,0,0.28); font-size: 11px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: ' +
              c[1],
          tst: clip
            ? "display: block; margin-top: 12px; font-family: Georgia, 'Times New Roman', serif; font-weight: 700; font-size: clamp(22px, 2.8vw, 30px); line-height: 1.22; color: #12160F" +
              (quoted ? '; font-style: italic' : '')
            : "display: block; margin-top: 12px; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(22px, 2.8vw, 30px); line-height: 1.2; color: #F2EDE3",
          subS:
            'display: block; margin-top: auto; padding-top: 16px; font-size: 13px; font-weight: 700; color: ' +
            (clip ? 'rgba(18,22,15,0.6)' : 'rgba(242,237,227,0.75)'),
          qS:
            'position: absolute; right: 14px; top: ' +
            (clip ? '30px' : '-6px') +
            '; font-family: Georgia, serif; font-size: 120px; line-height: 1; color: ' +
            (clip ? 'rgba(18,22,15,0.12)' : c[1]) +
            '; opacity: ' +
            (clip ? '1' : '0.35'),
          t: f.t,
          lab: f.lab,
          src: f.src,
          hasSrc: !!f.src,
          ac: c[1],
          pos: ci + 1 + ' / ' + n,
          style: clip
            ? 'position: relative; overflow: hidden; display: flex; flex-direction: column; width: 100%; min-height: 260px; margin-top: 12px; padding: 20px 22px 22px; border-radius: 4px; border: 0; background: #F2EDE3; background-image: radial-gradient(rgba(18,22,15,0.06) 1px, transparent 1px); background-size: 4px 4px; color: #12160F; font: inherit; text-align: left; cursor: pointer; transform: rotate(-0.6deg); box-shadow: 0 10px 24px rgba(0,0,0,0.45)'
            : 'position: relative; overflow: hidden; display: flex; flex-direction: column; width: 100%; min-height: 260px; margin-top: 12px; padding: 24px 22px 22px; border-radius: 20px; border: 0; background: linear-gradient(160deg, rgba(' +
              c[0] +
              ',0.94) 0%, rgba(' +
              c[0] +
              ',0.80) 100%)' +
              (bgi ? ', url("' + bgi + '") center / cover' : '') +
              ', rgb(' +
              c[0] +
              '); color: #F2EDE3; font: inherit; text-align: left; cursor: pointer',
          bar:
            'position: absolute; left: 0; bottom: 0; height: 4px; background: ' +
            c[1] +
            '; animation: ' +
            (ci % 2 ? 'pkdka' : 'pkdkb') +
            ' 8s linear forwards',
          q: /[“"]/.test(f.t) ? '“' : '✦',
          hold: function () {
            self._dkLast = Date.now() + 15000;
          },
          next: function () {
            self._dkLast = Date.now() + 8000;
            self.setState({ pastCardK: pk, pastCard: ci + 1 });
          },
          prev: function () {
            self._dkLast = Date.now();
            self.setState({ pastCardK: pk, pastCard: ci - 1 + n });
          },
        };
      })(),
      era: (function () {
        var y0 = parseInt(pk.slice(0, 4), 10);
        return (
          (d.eras || []).filter(function (e) {
            return y0 >= e.a && y0 <= e.b;
          })[0] || { lab: '', h: '', t: '' }
        );
      })(),
      hasEra: (d.eras || []).some(function (e) {
        var y0 = parseInt(pk.slice(0, 4), 10);
        return y0 >= e.a && y0 <= e.b;
      }),
      cx: pk === '2020–2021' ? ((d.past && d.past.lineup2020) || []).join(' · ') : '',
      hasCx: pk === '2020–2021' && !!(d.past && d.past.lineup2020 && d.past.lineup2020.length),
      nCx: ((d.past && d.past.lineup2020) || []).length,
      img: ((d.yearHero || {})[pk] || [])[0] || Yc.img || '',
      hasImg: !!(((d.yearHero || {})[pk] || [])[0] || Yc.img || parseInt(pk.slice(0, 4), 10) <= 2013),
      rot: ((d.yearHero || {})[pk] || []).length > 1 ? NBR((d.yearHero || {})[pk], 0) : [],
      press: prAll ? press : press.slice(0, 4),
      hasPress: press.length > 0,
      morePress: !prAll && press.length > 4,
      morePrL: 'More from that summer (' + (press.length - 4) + ')',
      showPr: function () {
        self.setState({ pastPr: pk });
      },
      cards: cards,
      hasCards: false,
      wall: WALL,
      moreCards: nMem > cards.length,
      moreL: 'Show all ' + nMem,
      showAll: function () {
        self.setState({ pastAllC: pk });
      },
      luOpen: st.pastLu === pk ? 'true' : 'false',
      luIsOpen: st.pastLu === pk,
      luL:
        (st.pastLu === pk ? 'Hide the full ' : 'See the full ') +
        pk +
        ' lineup (' +
        ((Yc.nAll || 0) > (Yc.nameL || []).length ? Yc.nAll : (Yc.nameL || []).length) +
        ' acts)',
      luTog: function () {
        self.setState({ pastLu: self.state.pastLu === pk ? '' : pk });
      },
      vids: chV.slice(0, isCad ? 999 : 8).map(vYT),
      hasVids: chV.length > 0,
      vidHead: isCad ? 'Watch A Concert A Day, 2020' : 'Filmed that summer',
      hasVidLead: isCad,
      vidLead:
        'With the farm dark, Pickathon released a full set from its archive every day: ' + chV.length + ' concerts.',
      vidAll: isCad || chV.length > 8,
      vidAllL: isCad ? 'Browse them on the Watch page →' : 'See all ' + chV.length + ' →',
      goVidAll: goWatch(isCad ? '' : pk, isCad),
      vidGrid:
        'display: grid; gap: 14px 12px; grid-template-columns: ' +
        (phone ? 'repeat(2, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))'),
      hasStories: false,
      whoHead: 'Who came out of ' + lab(pk),
      cols: phone ? '1fr' : 'repeat(3, minmax(0, 1fr))',
      yearSize: phone ? '64px' : '112px',
      hasNote: !!Yc.note,
      nameL: Yc.nameL || [],
      namesHead: Yc.namesHead || 'On the lineup',
      hasPrev: false,
      prevL: '',
      goPrev: function () {},
      hasNext: false,
      nextL: '',
      goNext:
        function () {} /* Years A (Nov 12): the era ‹ › arrows and swipe were a third year switcher; the year wall is the one way to change year */,
      shareL: 'Share ' + ttl,
      toast: st.pastToast || '',
      hasToast: !!st.pastToast,
      doShare: function () {
        var u = '';
        try {
          u = window.location.origin + window.location.pathname + '?y=' + pk.slice(0, 4);
        } catch (e) {}
        var ok = 'Link copied';
        try {
          if (navigator.share) {
            navigator
              .share({ title: ttl, text: ttl + ': the lineup, the firsts and who came out of it.', url: u })
              .catch(function () {});
            ok = '';
          } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(u).catch(function () {});
          } else {
            ok = u;
          }
        } catch (e) {}
        if (ok) {
          self.setState({ pastToast: ok });
          clearTimeout(self._ptT);
          self._ptT = setTimeout(function () {
            self.setState({ pastToast: '' });
          }, 2600);
        }
      },
      goDisc: function () {
        self.setState({
          archLead: self._pickLead || self._featLead || null,
          luYear: 'disc',
          luArch: true,
          lineup: 'music',
          archT: null,
          archC: null,
          archY: '',
        });
        self.go('lineup', { keepArch: true });
      },
    });
    /* one year-page pattern (QA B3, Nov 11): when the year has a bill, the old mosaic wall would repeat every name, so it stays off */ if (
      out.past.ch &&
      out.past.ch.pf &&
      out.past.ch.pf.hasBill &&
      out.past.ch.wall
    )
      out.past.ch.wall = Object.assign({}, out.past.ch.wall, { has: false });
    try {
      var CHx = out.past.ch;
      if (CHx) {
        var y0x = /^\d{4}$/.test(String(pk)) ? parseInt(pk, 10) : 0,
          rlx = ((d.yearTour || {})[pk] || (d.yearReel || {})[pk] || []).length,
          thOn = !!y0x && y0x <= 2013 && rlx < 3;
        if (thOn) {
          var BRx = (d.yearBrand || {})[pk] || {},
            CLx = (d.climb || {})[pk] || {},
            paper = BRx.paper || CLx.paper || '#F2EDE3',
            ink = BRx.ink || (CLx.inks || [])[0] || '#12160F';
          var lum = function (h) {
              h = String(h || '').replace('#', '');
              if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
              var c = [0, 2, 4].map(function (i) {
                var v = parseInt(h.substr(i, 2), 16) / 255;
                return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
              });
              return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
            },
            cr = function (a, b) {
              var A = lum(a),
                B = lum(b);
              return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05);
            };
          if (cr(paper, ink) < 4.5) ink = cr(paper, '#12160F') >= cr(paper, '#F2EDE3') ? '#12160F' : '#F2EDE3';
          var seenT = {},
            nmT = ((d.yearBill || {})[pk] || [])
              .filter(function (b) {
                return b && !b.f && b.n;
              })
              .sort(function (a, b) {
                return (a.t || 9) - (b.t || 9);
              })
              .filter(function (b) {
                var q = String(b.n)
                  .toLowerCase()
                  .replace(/[^a-z0-9]/g, '');
                if (seenT[q]) return false;
                seenT[q] = 1;
                return true;
              })
              .slice(0, 5)
              .map(function (b) {
                return { n: b.n };
              });
          CHx.th = {
            on: true,
            names: nmT,
            st:
              '--yth-paper: ' +
              paper +
              '; --yth-ink: ' +
              ink +
              '; --yth-ink2: ' +
              (BRx.ink2 || (CLx.inks || [])[1] || ink),
            cls: '',
            hasArt: false,
            typeArt: false,
            hasPlace: false,
            hasShare: false,
          };
          /* Years C (Nov 12): 1999-2008 open on the year's own artwork (the CD covers and posters the site already has) with History's place line; 1999 has no art, so its opener is a designed type poster in one ink */
          if (y0x <= 2008) {
            var PYn =
                ((d.past || {}).years || []).filter(function (x) {
                  return x.y === pk;
                })[0] || {},
              plc = String(PYn.note || ''),
              art = CLx.art || BRx.card || '';
            CHx.th.cls = 'pk-yth-c';
            CHx.th.hasPlace = !!plc;
            CHx.th.place = plc;
            CHx.th.place0 = plc.split(' · ')[0];
            CHx.th.hasShare = true;
            CHx.hasBrand = false;
            CHx.th.tPlace = CHx.th.place0.replace(/,\s*/g, ' \u00b7 ');
            CHx.th.hasTKick = /KBOO benefit/.test(
              JSON.stringify((d.yearStory || {})[pk] || {}) + JSON.stringify((d.arc || {})[pk] || {})
            );
            CHx.th.tKick =
              'A KBOO benefit'; /* Gate 2 design 11: the 1999 show card uses only what the site's data already says */
            if (!art) CHx.th.cls += ' pk-yth-c1';
            if (art) {
              CHx.th.hasArt = true;
              CHx.th.art = art;
              CHx.th.artAlt = 'Pickathon ' + pk + ' artwork';
              CHx.th.artCap = 'The ' + pk + ' artwork';
              CHx.th.artCls = +CLx.ar > 1.2 ? 'pk-yth-tall' : 'pk-yth-sq';
            } else CHx.th.typeArt = true;
          }
          CHx.heroPh = false;
          CHx.noImgH = false;
        } else {
          CHx.th = { on: false, names: [], st: '' };
          CHx.heroPh = !!CHx.hasImg;
          CHx.noImgH = !!CHx.noImg;
        }
      }
    } catch (eTH) {
      if (out.past.ch) {
        out.past.ch.th = { on: false, names: [], st: '' };
        out.past.ch.heroPh = !!out.past.ch.hasImg;
        out.past.ch.noImgH = !!out.past.ch.noImg;
      }
    }
  })();
};
