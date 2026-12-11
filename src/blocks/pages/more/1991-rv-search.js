/* rv-search: the values the Search template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('search', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['search'] = function (C) {
  'use strict';
  var d = C.d,
    kindOf = C.kindOf,
    luName = C.luName,
    nav = C.nav,
    openA = C.openA,
    openH = C.openH,
    openP = C.openP,
    openS = C.openS,
    out = C.out,
    sDate = C.sDate,
    self = C.self,
    setsOf = C.setsOf,
    st = C.st,
    stage = C.stage,
    stories = C.stories,
    whenOf = C.whenOf;
  var gq = (st.gq || '')
      .toLowerCase()
      .replace(/[’‘']/g, '')
      .trim()
      .replace(/\b(bathrooms?|toilets?|porta[- ]?pott(?:y|ies)|potty|loo|washrooms?)\b/g, 'restroom')
      .replace(/\b(children|child|toddlers?)\b/g, 'kids')
      .replace(/\bfirst[- ]?aid\b|\bmedic(?:s)?\b|\bnurse\b/g, 'medical'),
    words = gq ? gq.split(/\s+/) : [];
  var has = function (txt) {
    txt = txt.toLowerCase().replace(/[’‘']/g, '');
    return words.every(function (w) {
      return txt.indexOf(w) >= 0;
    });
  };
  var groupsS = [];
  if (words.length) {
    var ar = Object.keys(d.artists)
      .filter(function (k) {
        var a = d.artists[k];
        return has(a.n + ' ' + (a.bf || []).join(' '));
      })
      .sort(function (a, b) {
        return (has(d.artists[a].n) ? 0 : 1) - (has(d.artists[b].n) ? 0 : 1);
      })
      .slice(0, 12)
      .map(function (k) {
        var a = d.artists[k],
          ss = setsOf(k);
        return {
          t: a.n,
          s:
            (luName[a.l] || '') +
            ' · ' +
            (ss.length
              ? ss
                  .map(function (s) {
                    return whenOf(s) + ' ' + stage[s.st].n;
                  })
                  .join(' · ')
              : kindOf(k)),
          img: a.i || '',
          hasImg: !!a.i,
          go: openA(k),
        };
      });
    var par = (function () {
      try {
        var nkS2 = window.__pkNK,
          IX = {},
          AL2 = d.actAlias || {},
          inA = {};
        Object.keys(d.artists).forEach(function (k) {
          inA[nkS2(d.artists[k].n)] = 1;
        });
        Object.keys(d.yearBill || {}).forEach(function (y) {
          (d.yearBill[y] || []).forEach(function (b) {
            var k = nkS2(b.n);
            if (!k) return;
            var e = IX[k] || (IX[k] = { n: b.n, ys: {}, lu: b.lu || 'Music', al: [] });
            e.ys[y] = 1;
            (b.yrs || []).forEach(function (y2) {
              e.ys[y2] = 1;
            });
          });
        });
        Object.keys(AL2).forEach(function (v) {
          if (IX[AL2[v]]) IX[AL2[v]].al.push(v);
        });
        var wk = words.map(nkS2).filter(Boolean);
        return Object.keys(IX)
          .filter(function (k) {
            var e = IX[k];
            return (
              has(e.n) ||
              (wk.length &&
                wk.every(function (w) {
                  return e.al.some(function (v) {
                    return v.indexOf(w) >= 0;
                  });
                }))
            );
          })
          .slice(0, 12)
          .map(function (k) {
            var e = IX[k],
              ys = Object.keys(e.ys)
                .filter(function (y) {
                  return +y <= +(d.year || 2026);
                })
                .sort(),
              ly = ys[ys.length - 1],
              ph = (((d.yearPhotos || {})[ly] || {})[e.n] || {}).i || '';
            return {
              t: e.n,
              s: (e.lu === 'DJs' ? 'DJ' : e.lu) + ' \u00b7 Played Pickathon ' + ys.join(', '),
              img: ph,
              hasImg: !!ph,
              go: function () {
                self.go('act', { n: e.n, y: ly });
              },
            };
          });
      } catch (er) {
        return [];
      }
    })(); /* every past act's page (year pages), alternate billings included */
    var hr = Object.keys(d.hoods)
      .filter(function (k) {
        var h = d.hoods[k];
        return has(
          h.n +
            ' ' +
            h.t +
            ' ' +
            h.b +
            ' ' +
            h.d.join(' ') +
            ' ' +
            h.am.join(' ') +
            ' ' +
            h.de +
            ' ' +
            h.bu +
            ' ' +
            h.nx
        );
      })
      .map(function (k) {
        var h = d.hoods[k];
        return { t: h.n, s: h.t + (h.b ? ' · 2026: ' + h.b : ''), img: h.i, hasImg: !!h.i, go: openH(k) };
      });
    var sr = stories
      .filter(function (s) {
        return has(
          s.t +
            ' ' +
            s.x +
            ' ' +
            (s.f || [])
              .map(function (b) {
                return b[0] === 'l' ? b[1].join(' ') : b[1];
              })
              .join(' ')
        );
      })
      .sort(function (a, b) {
        return (has(a.t) ? 0 : 1) - (has(b.t) ? 0 : 1);
      })
      .slice(0, 10)
      .map(function (s) {
        return { t: s.t, s: s.ty + ' · ' + sDate(s.d), img: s.i, hasImg: !!s.i, go: openS(s.id) };
      });
    var pr = Object.keys(d.pages || {})
      .filter(function (k) {
        var p = d.pages[k];
        return has(
          p.t +
            ' ' +
            p.b
              .map(function (b) {
                return b[0] === 'l' ? b[1].join(' ') : b[1];
              })
              .join(' ')
        );
      })
      .map(function (k) {
        return { t: d.pages[k].t, s: 'Plan your trip', img: '', hasImg: false, go: openP(k) };
      });
    var tr = [].concat.apply(
      [],
      d.tickets.map(function (g) {
        return g.items
          .filter(function (it) {
            return has(it[1] + ' ' + it[2] + ' ' + it[3]);
          })
          .map(function (it) {
            return { t: it[1], s: 'Tickets · see current price', img: '', hasImg: false, go: nav('tickets') };
          });
      })
    );
    var tHit = function (x) {
      var tt = String(x.t || '')
        .toLowerCase()
        .replace(/[’‘']/g, '');
      return words.every(function (w) {
        return new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(tt);
      })
        ? 2
        : has(x.t)
          ? 1
          : 0;
    };
    [
      ['Neighborhoods', hr],
      ['Artists', ar],
      ['Past artists', par],
      ['Plan your trip', pr],
      ['Tickets & add-ons', tr],
      ['Stories', sr],
    ]
      .map(function (g, gi) {
        var it2 = g[1].slice().sort(function (p1, p2) {
          return tHit(p2) - tHit(p1);
        });
        return { g: g, it: it2, sc: (it2.length ? (tHit(it2[0]) === 2 ? 0 : tHit(it2[0]) === 1 ? 5 : 10) : 10) + gi };
      })
      .sort(function (a1, b1) {
        return a1.sc - b1.sc;
      })
      .forEach(function (o) {
        if (o.it.length) groupsS.push({ t: o.g[0] + ' (' + o.it.length + ')', items: o.it });
      });
  }
  var total = groupsS.reduce(function (n, g) {
    return n + g.items.length;
  }, 0);
  out.gs = {
    q: st.gq,
    onQ: function (e) {
      self.setState({ gq: e && e.target ? e.target.value : '' });
    },
    groups: groupsS,
    count: words.length ? total + ' results for "' + st.gq + '"' : 'Search everything on the site at once.',
    suggest: ['camping', 'shuttle', 'kids', 'Steve Earle', 'Grove', 'zero waste', 'yoga'].map(function (w) {
      return {
        label: w,
        go: function () {
          self.setState({ gq: w });
        },
      };
    }),
  };
};
