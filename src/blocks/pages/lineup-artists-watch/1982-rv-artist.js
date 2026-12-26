/* rv-artist: the values the Artist (2027 lineup act) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('artist', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['artist'] = function (C) {
  'use strict';
  var SEA = C.SEA,
    aStar = C.aStar,
    byArtist = C.byArtist,
    cur = C.cur,
    d = C.d,
    goPastY = C.goPastY,
    hoodIdOf = C.hoodIdOf,
    isMore = C.isMore,
    kindOf = C.kindOf,
    linkLabel = C.linkLabel,
    luName = C.luName,
    noSched = C.noSched,
    openA = C.openA,
    openH = C.openH,
    out = C.out,
    phone = C.phone,
    sCard = C.sCard,
    self = C.self,
    setRow = C.setRow,
    setsOf = C.setsOf,
    st = C.st,
    stage = C.stage,
    stories = C.stories,
    svc = C.svc,
    t12 = C.t12,
    tagsFor = C.tagsFor,
    tagsOf = C.tagsOf,
    toggleMore = C.toggleMore,
    topSongs = C.topSongs,
    whenOf = C.whenOf;
  var A_h = d.artists[cur.a] || { n: cur.a };
  var nmK = window.__pkNK;
  var myK = nmK(A_h.n);
  var hYears = [];
  ((d.past && d.past.years) || []).forEach(function (y) {
    if (
      (y.all || []).concat(y.names || []).some(function (n) {
        return nmK(n) === myK;
      })
    )
      hYears.push(y.y);
  });
  hYears = hYears
    .filter(function (y, i) {
      return hYears.indexOf(y) === i;
    })
    .sort();
  var pool = (self._ssPool || [])
    .concat(
      (d.screensaver || []).map(function (x) {
        return { u: (self._ssd || {})[x.k] || x.u || '', band: x.band || '', y: x.y || '2026', h: x.h, by: x.by };
      })
    )
    .filter(function (x) {
      return x.u && x.band && nmK(x.band) === myK;
    });
  if (!self._ssPool)
    setTimeout(function () {
      self.loadPool();
    }, 0);
  var farm = pool.slice(0, 12).map(function (x) {
    var hn0 = x.h && d.hoods[x.h] ? d.hoods[x.h].n : 'Pendarvis Farm';
    return { u: x.u, alt: A_h.n + ' at ' + hn0 + ', ' + x.y, cap: hn0 + ', ' + x.y + (x.by ? ' · ' + x.by : '') };
  });
  var ord = ['First', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
  var A = d.artists[cur.a] || { n: cur.a, l: 'music' },
    SS = noSched ? [] : setsOf(cur.a),
    near = [];
  SS.forEach(function (s) {
    d.sets.forEach(function (o) {
      if (o.a !== s.a && o.s === s.s && (o.l === 'music' || o.l === 'djs') && near.length < 4) {
        var oa = d.artists[o.a];
        near.push({
          name: oa.n,
          img: oa.i || '',
          hasImg: !!oa.i,
          where: stage[o.st].n + ' · ' + whenOf(o),
          open: openA(o.a),
        });
      }
    });
  });
  var aSt = stories
    .filter(function (s) {
      return s.a.indexOf(cur.a) >= 0;
    })
    .slice(0, 3)
    .map(sCard);
  var bioAll = (A.bf && A.bf.length ? A.bf : A.b ? [A.b] : []).map(function (p) {
    return { text: p };
  });
  var lk = (A.x || []).map(function (u) {
    return { u: u, label: linkLabel(u) };
  });
  var lsn = (A.x || []).filter(function (u) {
    return /bandcamp|spotify|youtube|soundcloud/i.test(u);
  })[0];
  var firstN = bioAll.length > 1 && /:\s*$/.test(bioAll[0].text) ? 2 : 1;
  var svA = aStar(cur.a);
  var dpA =
    ((d.past && d.past.deep) || []).filter(function (x) {
      return nmK(x.n) === myK;
    })[0] || null;
  out.artist = {
    hasHist: hYears.length > 0,
    year: SEA === 'off' ? '2026' : '2027',
    histHead:
      hYears.length > 1
        ? (ord[hYears.length - 1] || hYears.length + 'th') + ' time on the farm'
        : 'First time on the farm',
    histYears: hYears.length > 1 ? 'Played ' + hYears.join(', ') : hYears[0] || '',
    hasWas:
      hYears.filter(function (y) {
        return String(y) < '2027';
      }).length > 0,
    was: function () {
      var py = hYears.filter(function (y) {
        return String(y) < '2027';
      });
      self.wasThere(A.n, py, dpA ? dpA.l : '', A.i || '');
    },
    hasFarm: farm.length > 0,
    farm: farm,
    farmHead: 'On the farm · ' + farm.length + (farm.length === 12 ? '+' : '') + ' photos',
    farmW: phone ? '200px' : '240px',
    hasBh: !!(A.bh && A.bh.length),
    bh: (A.bh || [])
      .filter(function (h) {
        return d.hoods[h];
      })
      .map(function (h) {
        return { n: d.hoods[h].n, go: openH(h) };
      }),
    who: A.ol || '',
    hasWho: !!A.ol,
    hasPy: !!(A.py && A.py.length),
    py: (A.py || []).join(', '),
    goPy: goPastY(String((A.py || [])[0] || '')),
    hasDeepL: !!dpA,
    deepL: dpA ? dpA.l : '',
    hasDeepM: !!(dpA && dpA.m),
    deepMu: dpA && dpA.m ? dpA.m.u : '',
    deepMt: dpA && dpA.m ? dpA.m.t.replace('▶ ', '▶︎ ') : '',
    save: svA,
    saveLabel: svA.on === 'true' ? 'Saved to My Pickathon' : 'Save to My Pickathon',
    saveStyle:
      'display: inline-flex; align-items: center; gap: 8px; margin: 14px 0 0 8px; min-height: 46px; padding: 0 18px; border-radius: 999px; font: inherit; font-weight: 800; cursor: pointer; ' +
      (svA.on === 'true'
        ? 'background: #E86F51; color: #12160F; border: 0'
        : 'background: transparent; color: #F2EDE3; border: 1px solid #727D6B'),
    hasVid: !!(A.v && A.v.length),
    vid: A.v && A.v.length ? 'https://www.youtube.com/watch?v=' + A.v[0] : '',
    vidLabel: 'Watch them on YouTube' + (A.v && A.v.length > 1 ? ' · ' + A.v.length + ' videos' : ''),
    hasListen: A.l === 'music' || A.l === 'djs' || !!lsn,
    listenSel: A.l === 'music' || A.l === 'djs',
    canPlayHere: !!(A.sp && svc === 'sp' && (A.l === 'music' || A.l === 'djs') && !self._appMode && !self._noEmbed),
    listenLabel:
      A.sp && svc === 'sp' && (A.l === 'music' || A.l === 'djs') && !self._appMode && !self._noEmbed
        ? 'Listen'
        : 'Listen in ' + ((out.lsn && out.lsn.svcName) || 'your app') + ' ↗',
    listenGo: function () {
      if (A.sp && svc === 'sp' && (A.l === 'music' || A.l === 'djs') && !self._appMode && !self._noEmbed) {
        var sx = 'https://open.spotify.com/embed/artist/' + A.sp + '?utm_source=generator&theme=0';
        self._lbAt = Date.now();
        self.setState({ lbSrc: sx, lbH: 152, lbOpen: true, lbWhat: A.n });
        return;
      }
      var lu = A.l === 'music' || A.l === 'djs' ? topSongs(cur.a) : lsn || '';
      if (!lu) return;
      try {
        (
          window.__pkOpenMusic ||
          function (x) {
            window.open(x, '_blank', 'noopener');
          }
        )(lu);
      } catch (x) {}
    },
    playHere: function () {
      var sx = 'https://open.spotify.com/embed/artist/' + A.sp + '?utm_source=generator&theme=0';
      self._lbAt = Date.now();
      self.setState({ lbSrc: sx, lbH: 152, lbOpen: true, lbWhat: A.n });
    },
    listen:
      A.l === 'music' || A.l === 'djs'
        ? { u: topSongs(cur.a), label: 'Top songs' }
        : lsn
          ? { u: lsn, label: 'Listen on ' + linkLabel(lsn) }
          : { u: '', label: '' },
    genres: tagsOf(cur.a).map(function (gid) {
      var G = tagsFor(A.l).filter(function (g) {
        return g.id === gid;
      })[0] || { n: gid };
      var nO = Object.keys(d.artists).filter(function (k) {
        return k !== cur.a && d.artists[k].l === A.l && tagsOf(k).indexOf(gid) >= 0;
      }).length;
      return {
        n: G.n + (nO ? ' · ' + nO + ' more' : ''),
        go: function () {
          self.setState({ lineup: A.l, genre: gid });
          self.go('lineup');
        },
      };
    }),
    hasGenres: tagsOf(cur.a).length > 0,
    bioShown: isMore ? bioAll : bioAll.slice(0, firstN),
    canMore: bioAll.length > firstN,
    moreOpen: isMore ? 'true' : 'false',
    moreLabel: isMore ? 'Show less' : 'Read more',
    toggleMore: toggleMore,
    links: lk,
    hasLinks: lk.length > 0,
    stories: aSt,
    hasStories: aSt.length > 0,
    storiesLeft: !phone && aSt.length > 0,
    storiesBottom: phone && aSt.length > 0,
    nav: (function () {
      var lid =
        d.lineups.filter(function (l) {
          return l.id === st.lineup && (l.m || []).indexOf(cur.a) >= 0;
        })[0] ||
        d.lineups.filter(function (l) {
          return (l.m || []).indexOf(cur.a) >= 0;
        })[0] ||
        {};
      var ks = (lid.m || []).filter(function (k) {
        return d.artists[k] && !(!d.artists[k].i && /, /.test(d.artists[k].n));
      });
      if (st.genre && tagsOf(cur.a).indexOf(st.genre) >= 0)
        ks = ks.filter(function (k) {
          return tagsOf(k).indexOf(st.genre) >= 0;
        });
      ks = ks.slice().sort(function (a, b) {
        return (d.artists[a].i ? 0 : 1) - (d.artists[b].i ? 0 : 1) || d.artists[a].n.localeCompare(d.artists[b].n);
      });
      var ix = ks.indexOf(cur.a);
      if (ix < 0 || ks.length < 2) return { show: false };
      var pk = ks[ix - 1],
        nk = ks[ix + 1];
      var GNn =
        st.genre && tagsOf(cur.a).indexOf(st.genre) >= 0
          ? (
              tagsFor(lid.id).filter(function (g) {
                return g.id === st.genre;
              })[0] || {}
            ).n
          : '';
      return {
        show: true,
        hasPrev: !!pk,
        hasNext: !!nk,
        prevName: pk ? 'Prev: ' + d.artists[pk].n : '',
        nextName: nk ? 'Next: ' + d.artists[nk].n : '',
        prev: function () {
          if (pk) self.go('artist', { a: pk }, true);
        },
        next: function () {
          if (nk) self.go('artist', { a: nk }, true);
        },
        pos: ix + 1 + ' of ' + ks.length + ' · ' + (GNn || lid.n || ''),
      };
    })(),
    name: A.n,
    img: A.i || '',
    hasImg: !!A.i,
    bio: A.b || '',
    lineup: luName[A.l] || 'Music',
    setCount: noSched
      ? 'Set times come out with the schedule'
      : !SS.length
        ? kindOf(cur.a)
        : !byArtist[cur.a]
          ? 'Appears in'
          : SS.length === 1
            ? 'One set'
            : SEA === 'off'
              ? 'Played ' + SS.length + ' sets in 2026'
              : SS.length + ' chances to catch them',
    hasNear: near.length > 0 && (SEA === 'sched' || SEA === 'fest'),
    near: near,
    layout: 'display: flex; flex-wrap: wrap; gap: ' + (phone ? '20px' : '48px') + '; align-items: flex-start',
    imgCol: phone ? 'flex: 1 1 100%' : 'flex: 0 1 460px; min-width: 0',
    sets: SS.map(function (s) {
      var h = d.hoods[hoodIdOf(s)];
      return Object.assign(setRow(s), {
        when: whenOf(s) + '–' + t12(s.e),
        stage: stage[s.st].n + ' stage',
        hood: h.n + ' · ' + h.t,
        img: h.i,
        hasImg: !!h.i,
        goHood: openH(hoodIdOf(s)),
      });
    }),
  };
};
