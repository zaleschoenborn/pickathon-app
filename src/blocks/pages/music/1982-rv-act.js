/* rv-act: the values the Past artist (act) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split step 3).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('act', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['act'] = function (C) {
  'use strict';
  var GFXC = C.GFXC,
    R = C.R,
    VIDS = C.VIDS,
    archAll = C.archAll,
    cur = C.cur,
    d = C.d,
    out = C.out,
    phone = C.phone,
    self = C.self,
    st = C.st,
    vYT = C.vYT;
  out.act = (function () {
    if (R !== 'act') return { show: false };
    var nk = window.__pkNK,
      nm = cur.n || '',
      yr = String(cur.y || ''),
      key = nk(nm),
      AL0 = d.actAlias || {};
    if (AL0[key]) key = AL0[key];
    try {
      window.__pkYGa = yr;
    } catch (e) {}
    var a0 =
        archAll().filter(function (x) {
          return nk(x.n) === key;
        })[0] || null,
      a = a0 || { n: nm, years: [+yr], line: '', img: '', g: '', kind: '' };
    var yb =
      ((d.yearBill || {})[yr] || []).filter(function (b) {
        return nk(b.n) === key;
      })[0] || null;
    if (yb && yb.f) nm = yb.n; /* one name per act across years (actAlias) */
    var GLm = {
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
    var KLm = {
      disc: ['Discovery', '#9FCB8A'],
      leg: ['Legend', '#D6B54A'],
      deep: ['Deep cut', '#7FD3E6'],
      none: ['', '#B9B3A6'],
    };
    var NMU = !!(yb && yb.f),
      LUC = {
        Family: '#C9A7E0',
        DJs: '#7FD3E6',
        Literary: '#F2B33D',
        Comedy: '#E27D7D',
        Wellness: '#9FCB8A',
        Curation: '#B7A6E0',
      };
    var kk = yb ? yb.k : !a0 ? 'none' : a.dc ? 'deep' : a.leg ? 'leg' : 'disc',
      kl = yb && yb.c ? yb.c : (KLm[kk] || KLm.none)[0],
      gk = NMU ? '' : (yb && yb.g) || a.g || '';
    var yrs = (yb && yb.f && yb.yrs ? yb.yrs.concat(a0 ? a.years || [] : []) : a.years || [])
      .map(Number)
      .filter(function (y, i, A) {
        return A.indexOf(y) === i;
      })
      .filter(function (y) {
        return !!y;
      });
    if (!yrs.length && +yr) yrs = [+yr];
    yrs.sort(function (p, q) {
      return p - q;
    });
    var fy = yrs[0] || +yr,
      PH = ((d.yearPhotos || {})[yr] || {})[nm];
    var img = (PH && PH.i) || a.img || '';
    var ALN = { sturgillsimpson: { 2011: 'Sunday Valley' }, leefields: { 2011: 'Lee Fields & The Expressions' } },
      AK = {};
    if (ALN[key])
      Object.keys(ALN[key]).forEach(function (yy) {
        AK[nk(ALN[key][yy]) + '|' + yy] = ALN[key][yy];
      });
    var vids = (typeof VIDS !== 'undefined' ? VIDS : []).filter(function (v) {
      return v && v.a && (nk(v.a) === key || AK[nk(v.a) + '|' + v.y]) && !v.nonact && !v.cur && v.y && v.y < 2025;
    });
    vids.sort(function (p, q) {
      var pa = +p.y === +yr ? 0 : 1,
        qa = +q.y === +yr ? 0 : 1;
      if (pa !== qa) return pa - qa;
      if (pa === 1 && +p.y !== +q.y) return +q.y - +p.y;
      return (p.f ? 1 : 0) - (q.f ? 1 : 0) || (q.v || 0) - (p.v || 0);
    });
    var seenU = {},
      VL = [];
    vids.forEach(function (v) {
      var o = vYT(v);
      if (!o || !o.u || seenU[o.u]) return;
      seenU[o.u] = 1;
      VL.push({
        u: o.u,
        th: o.thBig || o.th || '',
        pill: 'Watch',
        t: v.f ? 'Full set' : v.s || 'Live at Pickathon',
        y: v.y,
        vn: v.vn || '',
        s: v.s || '',
        f: !!v.f,
        cad: !!v.cad,
        vw: v.v || 0,
        an: AK[nk(v.a) + '|' + v.y] || nm,
        song: (function () {
          var an0 = AK[nk(v.a) + '|' + v.y] || nm,
            nms = [nk(v.a), nk(nm), nk(an0)];
          var rs0 = String(v.s || '');
          if (!/\s[-\u2013|]\s/.test(rs0) && /-\d{4}$/.test(rs0) && rs0.indexOf('-') > 0)
            rs0 = rs0
              .replace(/-\d{4}$/, '')
              .split('-')
              .slice(1, -1)
              .join('-')
              .replace(/_/g, ' ');
          var parts = rs0
            .replace(/\s*@\s*Pickathon.*$/i, '')
            .split(/\s+[-\u2013|]\s+/)
            .map(function (x) {
              return x.replace(/\s*[\(\[]\s*(live|official)\b.*$/i, '').trim();
            })
            .filter(function (x) {
              var k0 = nk(x.replace(/\s*\(.*$/, ''));
              return (
                x &&
                nms.indexOf(k0) < 0 &&
                !/^pickathon(\s+\d{4})?$/i.test(x) &&
                !/(stage|sessions?|kexp|live)$/i.test(x) &&
                !/^s\d\de\d\d$/i.test(x) &&
                !/^full set$/i.test(x)
              );
            });
          return parts.length ? parts[0] : '';
        })(),
      });
    });
    if (!img && VL.length) img = VL[0].th;
    var playAt = function (i) {
      return function (e) {
        try {
          if (e && e.preventDefault) e.preventDefault();
        } catch (er) {}
        if (window.__pkRadio)
          window.__pkRadio(
            VL.map(function (z) {
              return { u: z.u, a: nm, y: z.y, s: z.s, vn: z.vn };
            })
              .slice(i)
              .concat(
                VL.slice(0, i).map(function (z) {
                  return { u: z.u, a: nm, y: z.y, s: z.s, vn: z.vn };
                })
              ),
            String(nm || '')
          );
      };
    };
    var seqOrd = function (list) {
      var sg = list
          .filter(function (z) {
            return !z.f && !z.cad;
          })
          .sort(function (p, q) {
            return q.vw - p.vw;
          }),
        out2 = [],
        last = null;
      while (sg.length) {
        var ix = 0;
        for (var k = 0; k < sg.length; k++) {
          if (sg[k].vn !== last) {
            ix = k;
            break;
          }
        }
        var z = sg.splice(ix, 1)[0];
        out2.push(z);
        last = z.vn;
      }
      var fl = list
        .filter(function (z) {
          return z.f || z.cad;
        })
        .sort(function (p, q) {
          return (q.cad ? 1 : 0) - (p.cad ? 1 : 0) || q.vw - p.vw;
        });
      return out2.concat(fl);
    };
    var byY = {},
      seenS = {};
    VL.slice()
      .sort(function (p, q) {
        return q.vw - p.vw;
      })
      .forEach(function (z) {
        var sk =
          z.song && !z.f ? (z.song + '|' + String(z.vn || '').replace(/ Stage$/, '') + '|' + z.y).toLowerCase() : '';
        if (sk && seenS[sk]) return;
        if (sk) seenS[sk] = 1;
        (byY[z.y] = byY[z.y] || []).push(z);
      });
    var gYs = Object.keys(byY)
      .map(Number)
      .sort(function (p, q) {
        var pa = p === +yr ? 0 : 1,
          qa = q === +yr ? 0 : 1;
        return pa - qa || q - p;
      });
    var toQ = function (z) {
      return { u: z.u, a: z.an, y: z.y, s: z.s, vn: z.vn };
    };
    var playG = function (lst, i) {
      return function (e) {
        try {
          if (e && e.preventDefault) e.preventDefault();
        } catch (er) {}
        if (window.__pkRadio)
          window.__pkRadio(
            lst.slice(i).concat(lst.slice(0, i)).map(toQ),
            lst[0] && lst[0].y ? 'Pickathon ' + lst[0].y : ''
          );
      };
    };
    var GR = gYs.map(function (gy, gi) {
      var lst = seqOrd(byY[gy]),
        rid = 'pk-vr-' + gi,
        an0 = lst[0].an;
      var scr = function (dir) {
        return function (e) {
          try {
            if (e && e.preventDefault) e.preventDefault();
            var r0 = document.getElementById(rid);
            if (r0) r0.scrollBy({ left: dir * (r0.clientWidth + 16), behavior: 'smooth' });
          } catch (er) {}
        };
      };
      return {
        y: String(gy),
        rid: rid,
        hasAs: an0 !== nm,
        as: an0,
        hasArr: lst.length > 4,
        prev: scr(-1),
        next: scr(1),
        lst: lst,
        tiles: lst.map(function (z, i) {
          var vv0 = String(z.vn || '').replace(/ Stage$/, '');
          return {
            th: z.th,
            hasTh: !!z.th,
            title: z.f ? z.an : z.song || 'Live at Pickathon',
            vn: vv0,
            hasVn: !!vv0,
            tag: z.cad ? 'A Concert A Day' : z.f ? 'Full set' : '',
            hasTag: !!(z.cad || z.f),
            label: 'Play ' + (z.f ? 'the full set' : z.song || 'this clip') + ' by ' + z.an + ', Pickathon ' + gy,
            play: playG(lst, i),
          };
        }),
      };
    });
    var PLAY0 = GR.length ? playG(GR[0].lst, 0) : function () {},
      PLAYL = GR.length ? 'Watch ' + nm + ', ' + GR[0].y : 'Watch ' + nm;
    var LY = String(+yr || fy),
      LTk = ((d.listenTracks || {})[LY] || {})[key],
      LPl = (d.playlistMain || {})[LY],
      LUrl = LPl
        ? LTk
          ? 'https://open.spotify.com/track/' + LTk + '?context=spotify:playlist:' + LPl
          : 'https://open.spotify.com/playlist/' + LPl
        : '';
    var meta = [kl, GLm[gk] || ''].filter(Boolean).join(' · ');
    var AP = (d.actPages || {})[key] || null,
      apMore = !!(self.state.more && self.state.more['act:' + key]);
    var DJA = { allenthayer: 'ambassador', ericaquamanhedford: 'aquaman' },
      nkD = function (x) {
        var k0 = (AL0[nk(x)] || nk(x)).replace(/^dj(?=[a-z]{4})/, '').replace(/^the(?=[a-z]{4})/, '');
        return DJA[k0] || k0;
      },
      keyD =
        nkD(nm); /* one DJ across years: 'Greg Vandy' = 'DJ Greg Vandy', 'The Ambassador' = Allen Thayer (his bio) */
    var SETS = (function () {
      try {
        var PS = d.pastSched || {},
          DAYS = { Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday', Mon: 'Monday' };
        var tf = function (t) {
          var h = +t.slice(0, 2),
            m = t.slice(3, 5);
          return (h % 12 === 0 ? 12 : h % 12) + (m === '00' ? '' : ':' + m) + (h >= 12 ? ' p.m.' : ' a.m.');
        };
        var AS = d.actSets || {},
          YS0 = {},
          WY = {};
        Object.keys(PS)
          .concat(Object.keys(AS))
          .forEach(function (y) {
            YS0[y] = 1;
          });
        try {
          (window.__pkWay ? window.__pkWay.actYears(d, nm) : []).forEach(function (y) {
            if (+y < 2027) {
              YS0[y] = 1;
              WY[y] = 1;
            }
          });
        } catch (e0) {} /* Round 3: every year played (way-finder data), sessions and early years included */
        return Object.keys(YS0)
          .sort()
          .reverse()
          .map(function (y) {
            var sk = {},
              rows = (PS[y] || []).filter(function (r) {
                if (nkD(r[4]) !== keyD || (!r[2] && !r[1]) || sk[r[0] + r[1] + r[2]]) return false;
                sk[r[0] + r[1] + r[2]] = 1;
                return true;
              });
            Object.keys(AS[y] || {})
              .filter(function (k0) {
                return nkD(k0) === keyD;
              })
              .reduce(function (L0, k0) {
                return L0.concat(AS[y][k0]);
              }, [])
              .forEach(function (r) {
                if (r[2] && !sk[r[0] + r[1] + r[2]]) {
                  sk[r[0] + r[1] + r[2]] = 1;
                  rows.push(r);
                }
              });
            var DO = { Thu: 0, Fri: 1, Sat: 2, Sun: 3, Mon: 4 };
            var LT = function (t) {
              return (+String(t).slice(0, 2) < 5 ? '3' : '1') + t;
            };
            rows.sort(function (p, q) {
              return DO[p[0]] - DO[q[0]] || (LT(p[1]) < LT(q[1]) ? -1 : LT(p[1]) > LT(q[1]) ? 1 : 0);
            });
            if (!rows.length && !WY[y]) return null;
            if (!rows.length) rows = [['', '', '', '', nm]];
            return {
              y: y,
              goY: function () {
                self.go('past', { y: y });
              },
              rows: rows.map(function (r) {
                return {
                  t: r[0] ? (DAYS[r[0]] || r[0]) + (r[1] ? ' · ' + tf(r[1]) : '') : 'Set times not on record',
                  place: r[2] || (r[0] ? 'Main stage' : ''),
                  sh: nkD(r[4]) !== keyD ? r[4] : '',
                  hasSh: nkD(r[4]) !== keyD,
                  hasGo: !!r[3],
                  noGo: !r[3],
                  go: r[3]
                    ? function () {
                        self.go('hood', { h: r[3], y: y });
                      }
                    : function () {},
                };
              }),
            };
          })
          .filter(Boolean);
      } catch (e) {
        return [];
      }
    })();
    return {
      show: true,
      ahCls:
        (nm.length >= 10 ? 'pk-ah-long' : '') +
        (AP && AP.heroArt ? ' pk-ah-art' : '') +
        (AP && !AP.hero ? ' pk-ah-none' : ''),
      hasStar: !!AP && !!String(yr || fy),
      starOn: (st.pstars || []).some(function (z) {
        return z.y === String(yr || fy) && z.n === nm;
      })
        ? 'true'
        : 'false',
      starIcon: (st.pstars || []).some(function (z) {
        return z.y === String(yr || fy) && z.n === nm;
      })
        ? '\u2605'
        : '\u2606',
      starL:
        ((st.pstars || []).some(function (z) {
          return z.y === String(yr || fy) && z.n === nm;
        })
          ? 'Remove '
          : 'Star ') + nm,
      star: function (e) {
        try {
          if (e && e.preventDefault) e.preventDefault();
          if (e && e.stopPropagation) e.stopPropagation();
        } catch (er) {}
        self.pStar(nm, String(yr || fy));
      },
      hasPage: !!AP,
      noPage: !AP,
      heroImg: AP ? (phone ? AP.heroM || AP.hero : AP.hero) : '',
      heroLine: [kl, GLm[gk] || '', AP ? AP.heroSt || '' : ''].filter(Boolean).join(' · '),
      heroKind: [kl || 'Played Pickathon', GLm[gk] || ''].filter(Boolean).join(' · '),
      heroSub: (function () {
        try {
          var yy0 = String((AP && AP.yr) || fy),
            S0 = (SETS || []).filter(function (z) {
              return z.y === yy0;
            })[0],
            P0 = [];
          if (S0)
            S0.rows.forEach(function (r) {
              var pl = String(r.place || '').replace(/ Stage$/, '');
              if (pl && P0.indexOf(pl) < 0) P0.push(pl);
            });
          return (
            'Pickathon ' +
            yy0 +
            (P0.length
              ? ' \u00b7 ' + (P0.length > 1 ? P0.slice(0, -1).join(', ') + ' and ' + P0[P0.length - 1] : P0[0])
              : '')
          );
        } catch (e) {
          return '';
        }
      })(),
      stN: (function () {
        var v0 = (VL && VL[0]) || {};
        return String(v0.vn || '').replace(/ Stage$/, '');
      })(),
      stIc: (function () {
        var n1 = (VL && VL[0] && String(VL[0].vn || '').replace(/ Stage$/, '')) || '';
        var M1 = {
          Woods: 'ic2/woods.png',
          Paddock: 'ic2/paddock.png',
          'Cherry Hill': 'ic2/cherryhill.png',
          Grove: 'ic2/grove.png',
          Windmill: 'ic2/windmill.png',
          'Galaxy Barn': 'ic2/galaxy.png',
          'Lucky Barn': 'ic2/lucky.png',
        };
        return M1[n1] || '';
      })(),
      hasStN: !!(VL && VL[0] && VL[0].vn),
      heroYr: AP && AP.yr ? String(AP.yr) : fy,
      story: AP
        ? (function () {
            var HY = AP && AP.yr ? String(AP.yr) : fy,
              SY = null;
            try {
              SY =
                (SETS || []).filter(function (z) {
                  return String(z.y) === HY && z.rows && z.rows.length && z.rows[0].t !== 'Set times not on record';
                })[0] || null;
            } catch (eS) {}
            var L = AP.story.map(function (b) {
              var at = /^At Pickathon/.test(b.h || '') && !!SY;
              return {
                h: b.h,
                t: b.t,
                hasT: !!b.t,
                isAt: at,
                isTx: !at,
                rows: at ? SY.rows : [],
                hasMore: !at && apMore && b.more && b.more.length > 0,
                more: (b.more || []).map(function (p) {
                  return { p: p };
                }),
              };
            });
            if (
              SY &&
              !L.some(function (b) {
                return b.isAt;
              })
            ) {
              var ix = L.length;
              for (var q = 0; q < L.length; q++) {
                if (/^Since/.test(L[q].h || '')) {
                  ix = q;
                  break;
                }
              }
              L.splice(ix, 0, {
                h: 'At Pickathon',
                t: '',
                hasT: false,
                isAt: true,
                isTx: false,
                rows: SY.rows,
                hasMore: false,
                more: [],
              });
            }
            return L;
          })()
        : [],
      hasStory: !!AP,
      canMore:
        !!AP &&
        AP.story.some(function (b) {
          return b.more && b.more.length;
        }),
      moreL: apMore ? 'Show less' : 'Read more',
      moreOpen: apMore ? 'true' : 'false',
      toggleMore: function () {
        var m = Object.assign({}, self.state.more);
        m['act:' + key] = !apMore;
        self.setState({ more: m });
      },
      setYrs: SETS,
      hasSets:
        SETS.length > 0 &&
        !(
          AP &&
          (SETS || []).some(function (z) {
            return (
              String(z.y) === (AP && AP.yr ? String(AP.yr) : fy) &&
              z.rows &&
              z.rows.length &&
              z.rows[0].t !== 'Set times not on record'
            );
          })
        ),
      gal:
        AP && AP.gal
          ? AP.gal.map(function (g) {
              return {
                u: (phone && (window.innerWidth || 0) < 900) || !g.i ? g.m : g.i,
                by: g.by,
                st: g.st || '',
                pos: g.pos || '50% 50%',
                alt: nm + ' at Pickathon ' + fy + ', photo by ' + g.by,
              };
            })
          : [],
      hasGal: !!(AP && AP.gal && AP.gal.length),
      n: nm,
      kc: NMU ? LUC[yb.lu] || '#B9B3A6' : (KLm[kk] || KLm.none)[1],
      meta: meta,
      metaK: kl,
      metaG: GLm[gk] || '',
      phSt: (function () {
        var B = (d.yearBrand || {})[String(+yr || fy)] || {};
        return 'background:' + (B.paper || '#F2EDE3') + ';color:' + (B.ink || '#2B2628');
      })(),
      phBadge: ((d.yearBrand || {})[String(+yr || fy)] || {}).card || '',
      hasPhB: !!((d.yearBrand || {})[String(+yr || fy)] || {}).card,
      phLu: NMU ? (yb.lu === 'DJs' ? 'DJ' : yb.lu) : 'Pickathon',
      links: (NMU && yb.lk ? yb.lk : []).map(function (u) {
        var m = String(u).match(
          /instagram|facebook|bandcamp|spotify|youtube|soundcloud|tiktok|linktr|twitter|\/\/(?:www\.)?x\.com/i
        );
        return {
          u: u,
          l: m
            ? {
                instagram: 'Instagram',
                facebook: 'Facebook',
                bandcamp: 'Bandcamp',
                spotify: 'Spotify',
                youtube: 'YouTube',
                soundcloud: 'SoundCloud',
                tiktok: 'TikTok',
                linktr: 'Links',
                twitter: 'X',
              }[m[0].toLowerCase()] || 'X'
            : 'Website',
        };
      }),
      hasLinks: !!(NMU && yb.lk && yb.lk.length),
      hasMeta: !!meta,
      fy:
        'First played Pickathon ' +
        Math.min.apply(
          null,
          yrs
            .concat(
              SETS.map(function (q) {
                return +q.y;
              })
            )
            .concat([+fy || 9999])
        ),
      yearsL: (function () {
        var Z = yrs
          .concat(
            SETS.map(function (q) {
              return +q.y;
            })
          )
          .filter(function (y, i, A) {
            return y && A.indexOf(y) === i;
          })
          .sort();
        return Z.length > 1 ? 'Played Pickathon ' + Z.join(', ') : '';
      })(),
      hasYears:
        yrs
          .concat(
            SETS.map(function (q) {
              return +q.y;
            })
          )
          .filter(function (y, i, A) {
            return y && A.indexOf(y) === i;
          }).length > 1,
      img: img,
      hasImg: !!img,
      noImg: !img,
      gy: String(+yr || fy),
      /* QA M11: no photo and no year poster -> the designed 'Pickathon YEAR' tile graphic, never a plain box */ gc:
        'pk-gfx g' + (typeof GFXC === 'function' ? GFXC(nm) : 0),
      noImgB: !img && !!((d.yearBrand || {})[String(+yr || fy)] || {}).card,
      noImgG: !img && !((d.yearBrand || {})[String(+yr || fy)] || {}).card,
      line: (NMU && yb.l) || a.line || '',
      hasLine: !!((NMU && yb.l) || a.line),
      vids: VL.map(function (z, i) {
        return {
          th: z.th,
          hasTh: !!z.th,
          pill: z.pill,
          t: z.t,
          y: z.y || '',
          sub: '',
          st: (function () {
            var n0 = String(z.vn || '').replace(/ Stage$/, '');
            var MPa = {
              Woods: ['Woods', 'ic2/woods.png'],
              Paddock: ['Paddock', 'ic2/paddock.png'],
              'Cherry Hill': ['Cherry Hill', 'ic2/cherryhill.png'],
              Grove: ['Grove', 'ic2/grove.png'],
              Windmill: ['Windmill', 'ic2/windmill.png'],
              'Galaxy Barn': ['Galaxy Barn', 'ic2/galaxy.png'],
              'Lucky Barn': ['Lucky Barn', 'ic2/lucky.png'],
            };
            return MPa[n0] ? MPa[n0][0] : n0;
          })(),
          stI: (function () {
            var n0 = String(z.vn || '').replace(/ Stage$/, '');
            var MPb = {
              Woods: 'ic2/woods.png',
              Paddock: 'ic2/paddock.png',
              'Cherry Hill': 'ic2/cherryhill.png',
              Grove: 'ic2/grove.png',
              Windmill: 'ic2/windmill.png',
              'Galaxy Barn': 'ic2/galaxy.png',
              'Lucky Barn': 'ic2/lucky.png',
            };
            return MPb[n0] || '';
          })(),
          hasSt: !!z.vn,
          hasStI: !!(
            String(z.vn || '').replace(/ Stage$/, '') &&
            { Woods: 1, Paddock: 1, 'Cherry Hill': 1, Grove: 1, Windmill: 1, 'Galaxy Barn': 1, 'Lucky Barn': 1 }[
              String(z.vn || '').replace(/ Stage$/, '')
            ]
          ),
          play: playAt(i),
        };
      }),
      hasVids: VL.length > 0,
      watch: PLAY0,
      playL: PLAYL,
      groups: GR,
      back: function () {
        self.back();
      },
      backL: yr ? 'Back to Pickathon ' + yr : 'Back',
      backB: (function () {
        var pv = st.stack[st.stack.length - 2];
        if (pv && pv.r === 'past' && st.pastY) {
          var pk0 = String(st.pastY);
          return (
            'Back to ' + (pk0 === '1999\u20132009' ? 'before 2010' : pk0 === '2020\u20132021' ? '2020\u201321' : pk0)
          );
        }
        if (pv && pv.r === 'lineup' && st.luArch) return 'Back to the archive';
        return 'Back';
      })(),
      hasListen: !!LUrl && !NMU,
      svcCls: 'pk-sv-' + (st.svc || 'sp'),
      svcN:
        { sp: 'Spotify', am: 'Apple Music', yt: 'YouTube Music', az: 'Amazon Music', td: 'Tidal' }[st.svc || 'sp'] ||
        'Spotify',
      listen: function (e) {
        try {
          if (e && e.preventDefault) e.preventDefault();
        } catch (er) {}
        var go = function (sv) {
          var hit = ((d.playlists || {}).past || []).filter(function (p) {
              return String(p.y) === String(LY) && /lineup|artists/i.test(p.n || '');
            })[0],
            U = (sv !== 'sp' && hit && hit[sv]) || LUrl;
          if (!LTk) {
            var qn = encodeURIComponent(nm);
            U =
              sv === 'sp'
                ? 'https://open.spotify.com/search/' + qn
                : sv === 'am'
                  ? 'https://music.apple.com/us/search?term=' + qn
                  : sv === 'yt'
                    ? 'https://music.youtube.com/search?q=' + qn
                    : U;
          }
          /* an act with no song of its own in the year playlist searches for the act; never start the year playlist on someone else's song (Zale, Nov 16: Robyn Hitchcock opened Deer Tick) */ try {
            if (window.__pkOpenMusic) window.__pkOpenMusic(U);
            else window.open(U, '_blank', 'noopener');
          } catch (x) {}
        };
        if (window.__pkWithSvc) window.__pkWithSvc(go);
        else go(self.state.svc || 'sp');
      },
    };
  })();
  (function () {
    var A = out.act;
    if (!A || A.show === false) return;
    try {
      var cy = String((cur && cur.y) || ''),
        tm = /^\d{4}$/.test(cy) && +cy < 2027 ? cy : '',
        YL = d.yearLogo || {},
        YB = d.yearBrand || {};
      var dec = function (y) {
        var B = YB[String(y)] || {};
        return { logo: YL[String(y)] || '', hasLogo: !!YL[String(y)], warm: B.warm || B.light || '#D6B54A' };
      };
      var all = (A.setYrs || []).filter(Boolean);
      var yrsSet = {};
      all.forEach(function (q) {
        yrsSet[q.y] = 1;
      });
      try {
        (window.__pkWay ? window.__pkWay.actYears(d, A.n) : []).forEach(function (y) {
          if (+y < 2027) yrsSet[String(y)] = 1;
        });
      } catch (e1) {}
      if (tm) yrsSet[tm] = 1;
      var list = tm
        ? all.filter(function (q) {
            return String(q.y) === tm;
          })
        : all;
      A.setsAll = !tm;
      list.forEach(function (q) {
        var o = dec(q.y);
        q.logo = o.logo;
        q.hasLogo = o.hasLogo;
        q.warm = o.warm;
        q.hl = 'At Pickathon ' + q.y;
      });
      A.setYrs = list;
      A.hasSets = list.length > 0;
      var G = A.groups || [];
      if (
        tm &&
        G.some(function (g) {
          return String(g.y) === tm;
        })
      )
        G = G.filter(function (g) {
          return String(g.y) === tm;
        });
      G.forEach(function (g) {
        var o = dec(g.y);
        g.logo = o.logo;
        g.hasLogo = o.hasLogo;
        g.warm = o.warm;
      });
      A.groups = G;
      var ys = Object.keys(yrsSet)
        .map(Number)
        .filter(function (y) {
          return y && y < 2027;
        })
        .sort(function (p, q) {
          return q - p;
        });
      A.fyR = 'Pickathon ' + (ys.length ? ys[ys.length - 1] : tm || '');
      A.yrChips = ys.map(function (y) {
        return {
          l: 'Pickathon ' + y,
          cur: String(y) === tm ? 'true' : 'false',
          go: function () {
            self.go('act', { n: A.n, y: String(y) });
          },
        };
      });
      A.hasYrChips = !!tm && ys.length > 0;
      A.hasPb = !tm && ys.length > 0;
      A.pb = (!tm && window.pkYearWall && window.pkYearWall.tileData ? ys : []).map(function (y) {
        var T = window.pkYearWall.tileData(y);
        T.go = function () {
          self.go('act', { n: A.n, y: String(y) });
        };
        return T;
      });
    } catch (e0) {}
  })();
};
