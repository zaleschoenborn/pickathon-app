/* rv-mine: the values the My Pickathon template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('mine', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['mine'] = function (C) {
  'use strict';
  var SEA = C.SEA,
    byArtist = C.byArtist,
    chip = C.chip,
    d = C.d,
    dayS = C.dayS,
    hoodIdOf = C.hoodIdOf,
    ms = C.ms,
    nStars = C.nStars,
    nav = C.nav,
    nowIso = C.nowIso,
    nowMs = C.nowMs,
    openA = C.openA,
    out = C.out,
    sameNm = C.sameNm,
    self = C.self,
    setsOf = C.setsOf,
    st = C.st,
    stage = C.stage,
    stars = C.stars,
    t12 = C.t12,
    walkMin = C.walkMin,
    whenOf = C.whenOf;
  var mine = d.sets.filter(function (s) {
      return s.d === st.mineDay && stars[s.id];
    }),
    rowsM = [],
    clashes = 0;
  var nowPut = false;
  mine.forEach(function (s, i) {
    if (SEA === 'fest' && !nowPut && ms(s.e) > nowMs && st.mineDay === st.day) {
      nowPut = true;
      rowsM.push({ isNow: true, isWalk: false, isSet: false, nowText: 'Now · ' + t12(nowIso) });
    }
    var prev = mine[i - 1],
      hId = hoodIdOf(s),
      over = mine.filter(function (o) {
        return o.id !== s.id && ms(o.s) < ms(s.e) && ms(s.s) < ms(o.e);
      });
    if (over.length) clashes++;
    if (
      prev &&
      over.every(function (o) {
        return o.id !== prev.id;
      })
    ) {
      var pId = hoodIdOf(prev),
        gap = (ms(s.s) - ms(prev.e)) / 60000,
        w = pId !== hId ? walkMin(pId, hId) : 0;
      rowsM.push({
        isWalk: true,
        isSet: false,
        walk: w
          ? 'About ' +
            w +
            ' min walk to ' +
            d.hoods[hId].n +
            (gap > w ? ' · ' + Math.round(gap - w) + ' min to spare' : ' · leave a little early')
          : gap > 0
            ? Math.round(gap) + ' min break in ' + d.hoods[hId].n
            : 'Stay put in ' + d.hoods[hId].n,
        walkStyle: 'margin: -2px 0 8px 82px; font-size: 13px; color: ' + (w && gap < w ? '#F0B66A' : '#B9B3A6'),
      });
    }
    var a = d.artists[s.a],
      again = (byArtist[s.a] || []).filter(function (o) {
        return o.id !== s.id;
      })[0];
    rowsM.push({
      isWalk: false,
      isSet: true,
      start: t12(s.s),
      end: 'to ' + t12(s.e),
      name: a.n,
      img: a.i || '',
      hasImg: !!a.i,
      where: stage[s.st].n + (sameNm(stage[s.st].n, d.hoods[hId].n) ? '' : ' · ' + d.hoods[hId].n),
      clash: over.length > 0,
      clashText: over.length
        ? 'Overlaps ' +
          over
            .map(function (o) {
              return d.artists[o.a].n;
            })
            .join(', ') +
          (again ? ' · plays again ' + whenOf(again) : ' · only set')
        : '',
      card:
        'display: flex; align-items: center; gap: 12px; padding: 12px; margin-bottom: 8px; border-radius: 14px; background: #1A2017; border: 1px solid ' +
        (over.length ? '#F0B66A' : '#2A3125') +
        (SEA === 'fest' && st.mineDay === st.day && ms(s.e) <= nowMs ? '; opacity: 0.45' : ''),
      open: openA(s.a),
      toggle: function () {
        self.toggle(s.id);
      },
    });
  });
  var mEarly = SEA === 'off' || SEA === 'lineup';
  var savedK = Object.keys(stars)
    .filter(function (k) {
      return k.indexOf('a:') === 0 && d.artists[k.slice(2)];
    })
    .map(function (k) {
      return k.slice(2);
    });
  var needPick = mEarly
    ? savedK
    : savedK.filter(function (k) {
        return !setsOf(k).some(function (x) {
          return stars[x.id];
        });
      });
  var allMine = d.sets
    .filter(function (s) {
      return stars[s.id];
    })
    .sort(function (a, b) {
      return ms(a.s) - ms(b.s);
    });
  var shBase =
    typeof window !== 'undefined' && /github\.io|localhost/.test(window.location.host)
      ? window.location.origin + window.location.pathname
      : 'https://pickathon.com/my/';
  var shareUrl =
    shBase +
    '#picks=' +
    (allMine.length
      ? allMine.map(function (s) {
          return s.id;
        })
      : savedK.map(function (k) {
          return 'A_' + k;
        })
    ).join(',') +
    (st.myName ? '&who=' + encodeURIComponent(st.myName) : '');
  var shareTxt = allMine.length
    ? 'My Pickathon picks (' +
      allMine.length +
      ' sets): ' +
      allMine
        .slice(0, 6)
        .map(function (s) {
          return d.artists[s.a].n;
        })
        .join(', ') +
      (allMine.length > 6 ? ' and more' : '')
    : 'My Pickathon 2027 picks (' +
      savedK.length +
      ' artists): ' +
      savedK
        .slice(0, 6)
        .map(function (k) {
          return d.artists[k].n;
        })
        .join(', ') +
      (savedK.length > 6 ? ' and more' : '');
  var frP = SEA === 'off' ? [] : st.friendPicks || [];
  var fr = frP.filter(function (id) {
    return d.sets.some(function (s) {
      return String(s.id) === String(id);
    });
  });
  var frA = frP
    .filter(function (id) {
      return /^A_/.test(id) && d.artists[id.slice(2)];
    })
    .map(function (id) {
      return id.slice(2);
    });
  var cardKeys = (
      mEarly
        ? savedK
        : allMine.map(function (s) {
            return s.a;
          })
    ).filter(function (x, i, a) {
      return a.indexOf(x) === i;
    }),
    cardNames = cardKeys.map(function (k) {
      return d.artists[k].n;
    });
  var cardTitle =
    SEA === 'lineup'
      ? ['My Pickathon', '2027 picks']
      : SEA === 'off'
        ? ['My Pickathon', 'favorites']
        : ['My Pickathon', 'weekend'];
  out.mine = {
    hasAny: allMine.length > 0,
    canShareA: mEarly && savedK.length > 0 && SEA === 'lineup',
    shareAToast: st.shareAToast || '',
    hasShareAToast: !!st.shareAToast,
    shareA: function () {
      var ok = 'Link copied. Send it to your friends.';
      try {
        if (navigator.share) {
          navigator.share({ title: 'My Pickathon 2027 picks', text: shareTxt, url: shareUrl }).catch(function () {});
          ok = '';
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(shareTxt + ' ' + shareUrl).catch(function () {});
        }
      } catch (e) {}
      if (ok) {
        self.setState({ shareAToast: ok });
        setTimeout(function () {
          self.setState({ shareAToast: '' });
        }, 4000);
      }
    },
    canCard: true,
    shTabs: [
      [
        'years',
        'Years I went',
        (st.myYears || []).length
          ? (st.myYears || []).length + ((st.myYears || []).length === 1 ? ' year' : ' years')
          : 'Tap the years you came',
      ],
      [
        'disc',
        'My discoveries',
        Object.keys(st.disc || {}).length
          ? Object.keys(st.disc || {}).length +
            (Object.keys(st.disc || {}).length === 1 ? ' year saved' : ' years saved')
          : 'Pick 1 to 5 from any year',
      ],
      [
        'top3',
        'All-time top 5',
        (st.top3 || []).length
          ? (st.top3 || []).length + ' of 5 picked'
          : (st.myYears || []).length
            ? 'Start from your ' + (st.myYears || []).length + ' year' + ((st.myYears || []).length === 1 ? '' : 's')
            : 'Your five, across every year',
      ],
    ]
      .concat(
        cardNames.length
          ? [
              [
                'picks',
                SEA === 'off' ? 'My 2026 favorites' : SEA === 'lineup' ? 'My 2027 picks' : 'My weekend',
                cardNames.length + (cardNames.length === 1 ? ' artist' : ' artists'),
              ],
            ]
          : []
      )
      .map(function (t) {
        var on = (st.shType || 'years') === t[0];
        return {
          t: t[1],
          sub: t[2],
          on: on ? 'true' : 'false',
          style:
            'min-height: 64px; padding: 10px 14px; border-radius: 14px; font: inherit; text-align: left; cursor: pointer; ' +
            (on
              ? 'border: 2px solid #F2EDE3; background: #F2EDE3; color: #12160F'
              : 'border: 1px solid #727D6B; background: #1A2017; color: #F2EDE3'),
          pick: function () {
            self.setState({ shType: t[0] });
          },
        };
      }),
    shDisc: st.shType === 'disc',
    discNote: Object.keys(st.disc || {}).length
      ? 'Saved on this device. Tap a year to edit it, or make its card again.'
      : 'Pick a year you were there, then the 1 to 5 acts you found.',
    discGo: function () {
      self.go('past', {});
    },
    discYears: (d.past.years || [])
      .filter(function (q) {
        return q.names && q.names.length;
      })
      .map(function (q) {
        var on = st.dy === q.y;
        return {
          t: q.y,
          on: on ? 'true' : 'false',
          has: !!(st.disc || {})[q.y],
          style:
            'flex: none; min-height: 40px; padding: 0 14px; border-radius: 999px; font: inherit; font-weight: 800; cursor: pointer; white-space: nowrap; ' +
            (on
              ? 'border: 0; background: #F2EDE3; color: #12160F'
              : (st.disc || {})[q.y]
                ? 'border: 1px solid #F2B33D; background: transparent; color: #F2B33D'
                : 'border: 1px solid #4A5544; background: transparent; color: #F2EDE3'),
          pick: function () {
            self.setState({
              dy: on ? null : q.y,
              iwt: on ? null : { y: q.y, picks: ((self.state.disc || {})[q.y] || []).slice(), q: '' },
            });
          },
        };
      }),
    dyOn:
      !!st.dy &&
      (d.past.years || []).some(function (q) {
        return q.y === st.dy;
      }),
    dy: st.dy || '',
    dw: (function () {
      var Y = null;
      (d.past.years || []).forEach(function (q) {
        if (q.y === st.dy) Y = q;
      });
      return Y ? self.iwFor(Y) : { picked: [], chips: [], bgs: [] };
    })(),
    discList: Object.keys(st.disc || {})
      .sort()
      .map(function (yy) {
        var nm = (st.disc || {})[yy] || [];
        return {
          t: yy + ' · ' + nm.join(', '),
          make: function () {
            self.discCard(yy, nm);
          },
          rm: function () {
            var o = Object.assign({}, self.state.disc || {});
            delete o[yy];
            self.setState({ disc: o });
            try {
              localStorage.setItem('pk-disc-2027', JSON.stringify(o));
            } catch (er) {}
          },
        };
      }),
    starGroups: (function () {
      var PS = st.pstars || [],
        ys = [];
      PS.forEach(function (z) {
        if (ys.indexOf(z.y) < 0) ys.push(z.y);
      });
      return ys.sort().map(function (yy) {
        var nm = PS.filter(function (z) {
          return z.y === yy;
        }).map(function (z) {
          return z.n;
        });
        return {
          t: yy + ' \u00b7 ' + nm.length + (nm.length === 1 ? ' star' : ' stars'),
          names: nm.join(', '),
          make: function () {
            self.pTop(yy, false);
          },
          rm: function () {
            var L2 = (self.state.pstars || []).filter(function (z) {
              return z.y !== yy;
            });
            try {
              window.localStorage.setItem('pk-pstars-2027', JSON.stringify(L2));
            } catch (er) {}
            self.setState({ pstars: L2 });
          },
        };
      });
    })(),
    pickNote:
      'Some years have more than five stars. Tick the five that go on each card (up to five a year). The all-time card uses these picks too.',
    pickRows: (function () {
      var PS = st.pstars || [],
        ys = [],
        rows = [];
      PS.forEach(function (z) {
        if (ys.indexOf(z.y) < 0) ys.push(z.y);
      });
      ys.sort().forEach(function (yy) {
        var nm = PS.filter(function (z) {
          return z.y === yy;
        }).map(function (z) {
          return z.n;
        });
        if (nm.length <= 5) return;
        var cur = self.pPicks(yy);
        nm.forEach(function (n) {
          var on = cur.indexOf(n) >= 0;
          rows.push({
            t: yy + ' · ' + n,
            on: on ? 'true' : 'false',
            mark: on ? '✓' : '+',
            style:
              'min-height: 40px; padding: 0 14px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; border: 1px solid #4A5544; ' +
              (on ? 'background: #F2B33D; color: #12160F' : 'background: transparent; color: #F2EDE3'),
            tog: function () {
              self.pTogPick(yy, n);
            },
          });
        });
      });
      return rows;
    })(),
    hasPick: (function () {
      var c = {};
      (st.pstars || []).forEach(function (z) {
        c[z.y] = (c[z.y] || 0) + 1;
      });
      return Object.keys(c).some(function (k) {
        return c[k] > 5;
      });
    })(),
    hasStars: (st.pstars || []).length > 0,
    allMake: function () {
      self.pTop(null, true);
    },
    yearsLine: 'Your Pickathons: ' + (st.myYears || []).length + ((st.myYears || []).length === 1 ? ' year' : ' years'),
    showMake: st.shType !== 'disc',
    shTop3: st.shType === 'top3',
    shYears: (st.shType || 'years') === 'years',
    shPicks: st.shType === 'picks',
    picksNote:
      cardNames.length +
      (cardNames.length === 1 ? ' artist' : ' artists') +
      (cardNames.length > 10 ? ' · the first 10 go on the card' : '') +
      ': ' +
      cardNames.slice(0, 6).join(', ') +
      (cardNames.length > 6 ? '…' : ''),
    t3q: st.shQ || '',
    t3onQ: function (e) {
      self.setState({ shQ: e && e.target ? e.target.value : '' });
    },
    t3key: function (e) {
      if (e && e.key === 'Enter') {
        var h = self._t3first || null;
        if (h) {
          e.preventDefault();
          h();
        }
      }
    },
    t3sel: (st.top3 || []).map(function (x, ix) {
      return {
        t: '#' + (ix + 1) + ' ' + x[0] + ' · ' + (/–/.test(x[1]) ? 'early years' : x[1]),
        rm: function () {
          var a = (self.state.top3 || []).slice();
          a.splice(ix, 1);
          self.setState({ top3: a });
          try {
            localStorage.setItem('pk-share-2027', JSON.stringify({ top3: a, myYears: self.state.myYears || [] }));
          } catch (er) {}
        },
      };
    }),
    hasT3sel: (st.top3 || []).length > 0,
    t3hits: (function () {
      var NM = function (t) {
        return String(t)
          .normalize('NFD')
          .replace(/[̀-ͯ]/g, '')
          .toLowerCase()
          .replace(/\s*\((with|feat)[^)]*\)/g, '')
          .replace(/\s+(&|and|with)\s+(the\s+)?[^&]*$/i, function (m) {
            return /strings|julin|cairo|band|orchestra/i.test(m) ? '' : m;
          })
          .replace(/["'’.,!]/g, '')
          .replace(/\s+/g, ' ')
          .trim();
      };
      var q = NM(st.shQ || '');
      self._t3first = null;
      if (q.length < 2 || (st.top3 || []).length >= 5) return [];
      var picked = (st.top3 || []).map(function (x) {
        return NM(x[0]);
      });
      var groups = {},
        order = [];
      var addN = function (n, y) {
        var k = NM(n);
        if (!k || picked.indexOf(k) >= 0) return;
        if (!groups[k]) {
          groups[k] = { n: n, ys: [] };
          order.push(k);
        }
        if (groups[k].ys.indexOf(y) < 0) groups[k].ys.push(y);
        if (n.length < groups[k].n.length) groups[k].n = n;
      };
      d.past.years
        .slice()
        .reverse()
        .forEach(function (y) {
          (y.all || y.names || []).forEach(function (n) {
            addN(String(n), y.y);
          });
        });
      Object.keys(d.artists).forEach(function (k) {
        var A = d.artists[k];
        if (A.l === 'music' || A.l === 'djs' || A.l === 'comedy' || A.l === 'literary') addN(A.n, '2026');
      });
      var alum = (d.past.alumni || []).map(function (a) {
        return NM(a[0]);
      });
      var hits = order
        .filter(function (k) {
          return k.indexOf(q) >= 0;
        })
        .sort(function (a, b) {
          var sa = (a.indexOf(q) === 0 ? 0 : 2) + (alum.indexOf(a) >= 0 ? 0 : 1),
            sb = (b.indexOf(q) === 0 ? 0 : 2) + (alum.indexOf(b) >= 0 ? 0 : 1);
          return sa - sb || a.length - b.length;
        })
        .slice(0, 6);
      var out2 = [];
      hits.forEach(function (k) {
        var G = groups[k];
        G.ys.slice(-3).forEach(function (yy) {
          out2.push({
            t: G.n + ' · ' + (/–/.test(yy) ? 'early years' : yy),
            pick: function () {
              var a = (self.state.top3 || []).concat([[G.n, yy]]).slice(0, 5);
              self.setState({ top3: a, shQ: '' });
              try {
                localStorage.setItem('pk-share-2027', JSON.stringify({ top3: a, myYears: self.state.myYears || [] }));
              } catch (er) {}
            },
          });
        });
      });
      out2 = out2.slice(0, 8);
      if (out2[0]) self._t3first = out2[0].pick;
      return out2;
    })(),
    t3full: (st.top3 || []).length >= 5,
    t3hint:
      (st.top3 || []).length >= 5
        ? 'Your top 5 is set. Tap one to swap it out.'
        : 'Search any act from 1999 to 2026, and pick the year you saw them. ' +
          (5 - (st.top3 || []).length) +
          ' to go.',
    noHits:
      (st.shQ || '').trim().length >= 2 &&
      (st.top3 || []).length < 5 &&
      !(function () {
        return self._t3first;
      })(),
    yrChips: (function () {
      var A = [];
      for (var yy = 1999; yy <= 2026; yy++) if (yy !== 2020 && yy !== 2021) A.push(String(yy));
      return A;
    })().map(function (yy) {
      var on = (st.myYears || []).indexOf(yy) >= 0;
      return {
        t: yy,
        on: on ? 'true' : 'false',
        style: chip(on) + '; min-height: 40px; padding: 0 10px',
        pick: function () {
          var a = (self.state.myYears || []).slice(),
            ix = a.indexOf(yy);
          if (ix >= 0) a.splice(ix, 1);
          else a.push(yy);
          self.setState({ myYears: a });
          try {
            localStorage.setItem('pk-share-2027', JSON.stringify({ top3: self.state.top3 || [], myYears: a }));
          } catch (er) {}
        },
      };
    }),
    yrCount: (st.myYears || []).length,
    makeDis:
      ((st.shType || 'years') === 'top3'
        ? (st.top3 || []).length
        : (st.shType || 'years') === 'years'
          ? (st.myYears || []).length
          : cardNames.length) > 0
        ? 'false'
        : 'true',
    canMake:
      (st.shType || 'years') === 'top3'
        ? (st.top3 || []).length > 0
        : (st.shType || 'years') === 'years'
          ? (st.myYears || []).length > 0
          : cardNames.length > 0,
    makeStyle:
      'margin-top: 14px; min-height: 46px; padding: 0 20px; border-radius: 999px; font: inherit; font-weight: 800; ' +
      (((st.shType || 'years') === 'top3'
        ? (st.top3 || []).length
        : (st.shType || 'years') === 'years'
          ? (st.myYears || []).length
          : cardNames.length) > 0
        ? 'border: 0; background: #F2B33D; color: #12160F; cursor: pointer'
        : 'border: 1px dashed #727D6B; background: transparent; color: #B9B3A6; cursor: default'),
    makeLabel:
      (st.shType || 'years') === 'top3'
        ? (st.top3 || []).length
          ? 'Make my top ' + (st.top3 || []).length + ' card'
          : 'Pick at least one act first'
        : (st.shType || 'years') === 'years'
          ? (st.myYears || []).length
            ? 'Make my ' + (st.myYears || []).length + '-year card'
            : 'Tap the years you came first'
          : 'Make my card',
    hasIncoming: !!st.incoming,
    incomingT: st.incoming
      ? (st.incoming.who ? st.incoming.who + '’s' : 'A friend’s') +
        (st.incoming.top3
          ? ' all-time Pickathon top 5: ' +
            st.incoming.top3
              .map(function (x) {
                return x[0];
              })
              .join(', ')
          : ' Pickathon years: ' +
            (st.incoming.yrs || []).length +
            ' of them, since ' +
            ((st.incoming.yrs || []).slice().sort()[0] || ''))
      : '',
    incomingGo: function () {
      self.setState({ incoming: null });
      try {
        var el = document.getElementById('pk-share-hub');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) {}
    },
    makeCard: function () {
      var T = self.state.shType || 'years',
        all = (function () {
          var A = [];
          for (var yy = 1999; yy <= 2026; yy++) if (yy !== 2020 && yy !== 2021) A.push(String(yy));
          return A;
        })();
      var byName = {};
      Object.keys(d.artists).forEach(function (k) {
        byName[d.artists[k].n.toLowerCase()] = d.artists[k].i;
      });
      if (T === 'top3') {
        var t3 = self.state.top3 || [];
        if (!t3.length) return;
        self.shareCard({
          kind: 'top3',
          title: ['My all-time', 'Pickathon top ' + t3.length],
          list: t3,
          imgs: [],
          footer: 'Aug 5–8, 2027',
          text:
            'My all-time Pickathon top ' +
            t3.length +
            ': ' +
            t3
              .map(function (x) {
                return x[0];
              })
              .join(', ') +
            '.',
          link:
            'https://pickathon.com/my#top3=' +
            encodeURIComponent(
              t3
                .map(function (x) {
                  return x[0] + '|' + x[1];
                })
                .join(';')
            ),
        });
        return;
      }
      if (T === 'years') {
        var my = (self.state.myYears || []).slice().sort();
        if (!my.length) return;
        var n2 = my.length,
          tier = n2 >= 10 ? 'Lifer' : n2 >= 5 ? 'Regular' : n2 >= 2 ? 'Coming back' : 'First of many';
        var LG = {},
          BY = {},
          BADGE = '';
        try {
          BADGE = self.state.data.past.badge || '';
          (self.state.data.past.years || []).forEach(function (q) {
            if (q.logo) LG[q.y] = q.logo;
          });
        } catch (e) {}
        if (BADGE)
          my.forEach(function (q) {
            if (!LG[q]) {
              LG[q] = BADGE;
              BY[q] = 1;
            }
          });
        self.shareCard({
          kind: 'years',
          imgs: my
            .slice(-11)
            .filter(function (q) {
              return LG[q];
            })
            .map(function (q) {
              return LG[q];
            }),
          lgKeys: my.slice(-11).filter(function (q) {
            return LG[q];
          }),
          badgeYears: my
            .slice(-11)
            .filter(function (q) {
              return LG[q];
            })
            .map(function (q) {
              return BY[q] ? q : '';
            }),
          title: ['My Pickathon', 'years'],
          count: n2,
          tier: tier,
          mine: my,
          all: all,
          first: my[0],
          hook: 'How many have you been to?',
          text: 'I’ve been to ' + n2 + ' Pickathon' + (n2 === 1 ? '' : 's') + ', since ' + my[0] + '.',
          link: 'https://pickathon.com/my#yrs=' + my.join(','),
        });
        return;
      }
      if (!cardNames.length) return;
      self.shareCard({
        kind: 'list',
        numbered: true,
        title: SEA === 'off' ? ['My 2026', 'favorites'] : cardTitle,
        list: cardNames,
        more: cardNames.length > 10 ? '+ ' + (cardNames.length - 10) + ' more' : '',
        imgs: cardKeys
          .map(function (k) {
            return d.artists[k].i;
          })
          .filter(Boolean),
        logo: SEA === 'lineup' || SEA === 'sched' ? 'i/p581.png' : '',
        footer: 'Aug 5–8, 2027',
        text: shareTxt,
        link: shareUrl,
      });
    },
    cardSub: 'Build it once, it stays on this device. Make a story-size image for Instagram, texts or anywhere.',
    nAll: allMine.length,
    link: shareUrl,
    shareOpen: !!st.shareOpen,
    shareClose: function () {
      self.setState({ shareOpen: false });
    },
    share: function () {
      try {
        if (navigator.share) {
          navigator.share({ title: 'My Pickathon picks', text: shareTxt, url: shareUrl }).catch(function () {});
          return;
        }
      } catch (e) {}
      self.setState({ shareOpen: true, copied: false });
    },
    copy: function () {
      try {
        navigator.clipboard.writeText(shareTxt + ' ' + shareUrl);
      } catch (e) {}
      self.setState({ copied: true });
    },
    copyLabel: st.copied ? 'Copied ✓' : 'Copy link',
    mailto:
      'mailto:?subject=' +
      encodeURIComponent('My Pickathon picks') +
      '&body=' +
      encodeURIComponent(shareTxt + '\n\nSee them and add them to yours: ' + shareUrl),
    sms: 'sms:?&body=' + encodeURIComponent(shareTxt + ' ' + shareUrl),
    fb: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareUrl),
    print: function () {
      self.setState({ printing: true });
      setTimeout(function () {
        try {
          window.print();
        } catch (e) {}
        self.setState({ printing: false });
      }, 300);
    },
    hasFriend: fr.length + frA.length > 0,
    friendLine:
      (st.friendWho ? st.friendWho + ' shared ' : 'A friend shared ') +
      (frA.length && !fr.length
        ? frA.length + ' artist' + (frA.length === 1 ? '' : 's')
        : fr.length + ' set' + (fr.length === 1 ? '' : 's')) +
      ' with you. ' +
      (function () {
        var both =
          fr.filter(function (id) {
            return stars[id];
          }).length +
          frA.filter(function (k) {
            return stars['a:' + k];
          }).length;
        return both ? 'You both picked ' + both + '.' : 'Here’s how it lines up with yours.';
      })(),
    friendRows: fr
      .map(function (id) {
        return d.sets.filter(function (x) {
          return String(x.id) === String(id);
        })[0];
      })
      .filter(Boolean)
      .sort(function (a, b) {
        return ms(a.s) - ms(b.s);
      })
      .map(function (x) {
        var mine0 = !!stars[x.id];
        return {
          name: d.artists[x.a] ? d.artists[x.a].n : '',
          when: whenOf(x) + ' · ' + (stage[x.st] ? stage[x.st].n : ''),
          tag: mine0 ? 'Both of you' : 'Only ' + (st.friendWho || 'them'),
          tagStyle:
            'flex: none; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 800; ' +
            (mine0
              ? 'background: #9FCB8A; color: #12160F'
              : 'background: transparent; color: #CFC9BC; border: 1px solid #4A5544'),
          canAdd: !mine0,
          add: function () {
            var n = Object.assign({}, self.state.stars || {});
            n[x.id] = true;
            try {
              window.localStorage.setItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026', JSON.stringify(n));
            } catch (e) {}
            self.setState({ stars: n });
          },
        };
      })
      .concat(
        frA.map(function (k) {
          var mine0 = !!stars['a:' + k];
          return {
            name: d.artists[k].n,
            when: (st.friendWho ? st.friendWho + '’s pick · ' : 'Their pick · ') + (d.artists[k].ol || ''),
            tag: mine0 ? 'Both of you' : 'Only ' + (st.friendWho || 'them'),
            tagStyle:
              'flex: none; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 800; ' +
              (mine0
                ? 'background: #9FCB8A; color: #12160F'
                : 'background: transparent; color: #CFC9BC; border: 1px solid #4A5544'),
            canAdd: !mine0,
            add: function () {
              var n = Object.assign({}, self.state.stars || {});
              n['a:' + k] = true;
              try {
                window.localStorage.setItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026', JSON.stringify(n));
              } catch (e) {}
              self.setState({ stars: n });
            },
          };
        })
      ),
    friendKeep: function () {
      var nm = st.friendWho || 'Friend ' + (Object.keys(self.state.friends || {}).length + 1);
      var f = Object.assign({}, self.state.friends || {});
      f[nm] = fr.concat(
        frA.map(function (k) {
          return 'A_' + k;
        })
      );
      try {
        window.localStorage.setItem('pk-friends', JSON.stringify(f));
      } catch (e) {}
      self.setState({ friends: f, friendPicks: null });
    },
    friendKeepLabel: 'Keep ' + (st.friendWho ? st.friendWho + '’s' : 'their') + ' plan',
    friendTixLabel: 'Come with ' + (st.friendWho || 'them') + ': get tickets',
    friendTix: function () {
      self.go('tickets');
    },
    hasFriends: Object.keys(st.friends || {}).length > 0,
    friendList: Object.keys(st.friends || {}).map(function (nm) {
      var ids = (st.friends || {})[nm] || [];
      var both = ids.filter(function (id) {
        return stars[id];
      }).length;
      return {
        name: nm,
        line: ids.length + ' sets · ' + both + ' in common',
        view: function () {
          self.setState({ friendPicks: ids, friendWho: nm });
        },
        remove: function () {
          var f = Object.assign({}, self.state.friends || {});
          delete f[nm];
          try {
            window.localStorage.setItem('pk-friends', JSON.stringify(f));
          } catch (e) {}
          self.setState({ friends: f });
        },
      };
    }),
    myName: st.myName || '',
    onName: function (e) {
      var v = e && e.target ? e.target.value.slice(0, 30) : '';
      try {
        window.localStorage.setItem('pk-myname', v);
      } catch (x) {}
      self.setState({ myName: v });
    },
    canNative: typeof navigator !== 'undefined' && !!navigator.share,
    nativeShare: function () {
      try {
        navigator.share({ title: 'My Pickathon weekend', text: shareTxt, url: shareUrl }).catch(function () {});
      } catch (e) {}
    },
    friendAdd: function () {
      var n = Object.assign({}, self.state.stars || {});
      fr.forEach(function (id) {
        d.sets.forEach(function (s) {
          if (String(s.id) === String(id)) n[s.id] = true;
        });
      });
      frA.forEach(function (k) {
        n['a:' + k] = true;
      });
      self.setState({ stars: n, friendPicks: null });
      try {
        window.localStorage.setItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026', JSON.stringify(n));
      } catch (e) {}
    },
    friendDismiss: function () {
      self.setState({ friendPicks: null });
    },
    friendGrid: fr.length > 0 && (SEA === 'sched' || SEA === 'fest'),
    friendToGrid: function () {
      self.go('schedule');
    },
    askSign: !st.user,
    hasSaved: needPick.length > 0 && SEA !== 'off',
    saved: needPick.map(function (k) {
      var a = d.artists[k],
        n = setsOf(k).length;
      return {
        name: a.n,
        img: a.i || '',
        hasImg: !!a.i,
        open: openA(k),
        cta: mEarly
          ? 'Times come out in early summer'
          : n > 1
            ? 'Plays ' + n + ' times · pick a set →'
            : 'Add their set →',
      };
    }),
    savedHead: mEarly
      ? 'Your saved artists (' + needPick.length + ')'
      : 'Pick a set for ' + needPick.length + ' saved artist' + (needPick.length > 1 ? 's' : ''),
    savedSub: mEarly
      ? 'When set times come out, each one turns into their sets so you can pick when to see them.'
      : 'Set times are out. Choose when you’ll see each one.',
    early: mEarly,
    live: !mEarly,
    earlyT: savedK.length
      ? savedK.length + (savedK.length === 1 ? ' act starred' : ' acts starred')
      : 'Nothing starred yet',
    earlyX:
      SEA === 'off'
        ? 'When the 2027 lineup is out, star the acts you want. Your weekend fills in here once set times land, with walk times between stages.'
        : savedK.length
          ? savedK
              .slice(0, 3)
              .map(function (k) {
                var a = d.artists[k];
                return a ? a.n : '';
              })
              .filter(Boolean)
              .join(', ') +
            (savedK.length > 3 ? ' and ' + (savedK.length - 3) + ' more' : '') +
            '. Your weekend fills in when the schedule is out.'
          : 'Star acts in the lineup. Your weekend fills in when the schedule is out.',
    earlyBtn: SEA === 'off' ? 'See the 2027 lineup' : 'See the lineup',
    earlyGo: nav('lineup'),
    rows: rowsM,
    empty: !mine.length,
    sub: mEarly
      ? ''
      : nStars === 0 && !savedK.length
        ? 'Nothing starred yet. Tap ☆ on any set and your day builds here, with walk times between stages.'
        : (nStars === 0 && savedK.length
            ? savedK.length + ' artists saved, pick their sets below · '
            : nStars + (nStars === 1 ? ' set' : ' sets') + ' starred · ') +
          (clashes ? clashes + ' overlap on this day — tap one to see its other time' : 'no overlaps this day') +
          ' · walk times are estimates',
    days: d.days.map(function (x) {
      var c = d.sets.filter(function (s) {
        return s.d === x.id && stars[s.id];
      }).length;
      return {
        label: x.n + (c ? ' · ' + c : ''),
        on: x.id === st.mineDay ? 'true' : 'false',
        style: dayS(x.id === st.mineDay),
        pick: function () {
          self.setState({ mineDay: x.id });
        },
      };
    }),
  };
  if (out.mine) {
    var q3 = String(st.shQ || '').trim();
    out.mine.t3none = q3.length >= 2 && (st.top3 || []).length < 5 && !(out.mine.t3hits || []).length;
    out.mine.t3noneText = 'No act called “' + q3 + '” in our lineups yet. Check the spelling, or try part of the name.';
  }
};
