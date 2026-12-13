/* rv-lineup: the values the Lineup template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('lineup', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['lineup'] = function (C) {
  'use strict';
  var SEA = C.SEA,
    TAGOF = C.TAGOF,
    aStar = C.aStar,
    byArtist = C.byArtist,
    chip = C.chip,
    d = C.d,
    dayN = C.dayN,
    hereOf = C.hereOf,
    kindOf = C.kindOf,
    luName = C.luName,
    noSched = C.noSched,
    openA = C.openA,
    out = C.out,
    phone = C.phone,
    self = C.self,
    setsOf = C.setsOf,
    st = C.st,
    stage = C.stage,
    svc = C.svc,
    svcN = C.svcN,
    tagsFor = C.tagsFor,
    tagsOf = C.tagsOf,
    topSongs = C.topSongs,
    whenOf = C.whenOf;
  var FEAT = [
    'steve-earle',
    'built-to-spill-3',
    'marcos-valle',
    'shakey-graves-2',
    'sa-roc',
    'mary-halvorson',
    'widowspeak',
    'the-travelin-mccourys',
  ].filter(function (k) {
    return d.artists[k];
  });
  out.lineup = {
    chipRow: 'display: flex; flex-wrap: nowrap; gap: 8px; overflow-x: auto; padding: 14px 0 6px',
    hasFeat: st.lineup === 'music' && !st.genre,
    isMusic: st.lineup === 'music',
    genreRow:
      'display: flex; flex-wrap: ' +
      (phone ? 'nowrap; overflow-x: auto; margin: 0 -16px; padding: 8px 16px 4px' : 'wrap; padding: 8px 0 4px') +
      '; gap: 6px',
    hasTags: tagsFor(st.lineup).length > 1,
    tagLabel: st.lineup === 'music' ? 'Filter by genre' : 'Filter by type',
    genres: [{ id: '', n: st.lineup === 'music' ? 'All genres' : 'All' }].concat(tagsFor(st.lineup)).map(function (g) {
      var on = (st.genre || '') === g.id;
      return {
        label: g.n,
        on: on ? 'true' : 'false',
        style: chip(on) + '; flex: none; min-height: 36px; font-size: 14px',
        pick: function () {
          self.setState({ genre: g.id });
        },
      };
    }),
    featRow: 'display: flex; gap: 12px; overflow-x: auto; padding-bottom: 6px',
    featW: phone ? '150px' : '190px',
    feat: FEAT.map(function (k) {
      var a = d.artists[k];
      return Object.assign(aStar(k), {
        hasSp: a.l === 'music' || a.l === 'djs',
        sp: topSongs(k),
        spLabel: 'Top songs by ' + a.n + ' on ' + svcN,
        name: a.n,
        img: a.i || '',
        when: noSched
          ? a.ol || ''
          : (a.ol ? a.ol + ' · ' : '') +
            (SEA === 'off' ? 'Played ' : '') +
            setsOf(k)
              .slice(0, 2)
              .map(function (s) {
                return dayN[s.d] + ' ' + stage[s.st].n;
              })
              .join(' · '),
        open: openA(k),
      });
    }),
    startLab:
      ['food', 'beverages', 'craft'].indexOf(st.lineup) >= 0
        ? 'Start here'
        : SEA === 'off'
          ? '2026 standouts · they played last summer'
          : 'Start here',
    azLab:
      {
        food: 'All 2026 food vendors, A to Z',
        beverages: '2026 beverage partners, A to Z',
        craft: 'All 2026 craft vendors, A to Z',
      }[st.lineup] || (SEA === 'off' ? 'Everyone who played in 2026, A to Z' : 'Everyone, A to Z'),
    isOff: SEA === 'off',
    chips: d.lineups.map(function (l) {
      return {
        label: l.n,
        on: l.id === st.lineup ? 'true' : 'false',
        style: chip(l.id === st.lineup),
        pick: function () {
          self.setState({ lineup: l.id, genre: '' });
        },
      };
    }),
  };
  var LIDS = d.lineups.map(function (l) {
    return l.id;
  });
  var lfBase = st.lineup + '|' + (st.genre || '') + '|' + (st.barH || '');
  var LF =
    st.lf && st.lf.base === lfBase
      ? st.lf
      : { t: [st.lineup], g: st.genre ? [st.genre] : [], d: [], s: [], b: st.barH ? [st.barH] : [] };
  var setLF = function (nf) {
    var c = self.state,
      lu = nf.t.length ? nf.t[0] : c.lineup,
      ge = nf.g[0] || '',
      bh = nf.b[0] || '';
    nf.base = lu + '|' + ge + '|' + bh;
    self.setState({ lineup: lu, genre: ge, barH: bh, lf: nf });
  };
  var tog = function (key, v) {
    return function () {
      var nf = { t: LF.t.slice(), g: LF.g.slice(), d: LF.d.slice(), s: LF.s.slice(), b: LF.b.slice() },
        i = nf[key].indexOf(v);
      if (i >= 0) nf[key].splice(i, 1);
      else nf[key].push(v);
      if (key === 't') {
        var ok = {};
        nf.t.forEach(function (t) {
          tagsFor(t).forEach(function (g) {
            ok[g.id] = 1;
          });
        });
        nf.g = nf.g.filter(function (g) {
          return ok[g];
        });
        if (nf.t.indexOf('beverages') < 0) nf.b = [];
      }
      setLF(nf);
    };
  };
  var memb = function (lid) {
    var L0 =
      d.lineups.filter(function (l) {
        return l.id === lid;
      })[0] || {};
    return L0.m
      ? L0.m.filter(function (k) {
          var a = d.artists[k];
          return a && !(!a.i && /, /.test(a.n) && lid === 'music');
        })
      : Object.keys(d.artists).filter(function (k) {
          return d.artists[k].l === lid && byArtist[k];
        });
  };
  var TY = LF.t.length ? LF.t : LIDS,
    kT = {},
    ks = [];
  TY.forEach(function (lid) {
    memb(lid).forEach(function (k) {
      if (!kT[k]) {
        kT[k] = lid;
        ks.push(k);
      }
    });
  });
  var gOf = {};
  TY.forEach(function (lid) {
    tagsFor(lid).forEach(function (g) {
      gOf[g.id] = lid;
    });
  });
  var selG = LF.g.filter(function (g) {
    return gOf[g];
  });
  if (selG.length)
    ks = ks.filter(function (k) {
      var mine = selG.filter(function (g) {
        return gOf[g] === kT[k];
      });
      return (
        !mine.length ||
        tagsOf(k).some(function (g) {
          return mine.indexOf(g) >= 0;
        })
      );
    });
  if (LF.b.length)
    ks = ks.filter(function (k) {
      return (
        kT[k] !== 'beverages' ||
        (d.artists[k].bh || []).some(function (h) {
          return LF.b.indexOf(h) >= 0;
        })
      );
    });
  if (st.lret)
    ks = ks.filter(function (k) {
      return !!hereOf(k);
    });
  var preDS = ks.slice();
  var setOk = function (x) {
    return (!LF.d.length || LF.d.indexOf(x.d) >= 0) && (!LF.s.length || LF.s.indexOf(x.st) >= 0);
  };
  if (!noSched && (LF.d.length || LF.s.length))
    ks = ks.filter(function (k) {
      return setsOf(k).some(setOk);
    });
  var firstSet = function (k) {
    var xs = setsOf(k)
      .filter(setOk)
      .slice()
      .sort(function (p, q) {
        return p.s < q.s ? -1 : p.s > q.s ? 1 : 0;
      });
    return xs[0];
  };
  var SORT = noSched ? 'az' : st.lsort || 'az';
  var az = function (a, b) {
    return (d.artists[a].i ? 0 : 1) - (d.artists[b].i ? 0 : 1) || d.artists[a].n.localeCompare(d.artists[b].n);
  };
  if (SORT === 'az') ks = ks.slice().sort(az);
  else
    ks = ks.slice().sort(function (a, b) {
      var p = firstSet(a),
        q = firstSet(b);
      if (!p || !q) return (p ? 0 : 1) - (q ? 0 : 1) || az(a, b);
      if (SORT === 'stage') {
        var c = (stage[p.st] ? stage[p.st].n : '').localeCompare(stage[q.st] ? stage[q.st].n : '');
        if (c) return c;
      }
      return p.s < q.s ? -1 : p.s > q.s ? 1 : az(a, b);
    });
  var nTimed = ks.filter(function (k) {
    return setsOf(k).length;
  }).length;
  var chipO = function (on) {
    return chip(on) + '; flex: none; min-height: 40px; font-size: 14px';
  };
  var secs = [
    {
      t: 'Type',
      hint: LF.t.length ? '' : 'Showing everything',
      opts: d.lineups.map(function (l) {
        var on = LF.t.indexOf(l.id) >= 0;
        return { label: l.n, on: on ? 'true' : 'false', style: chipO(on), pick: tog('t', l.id) };
      }),
    },
  ];
  if (LF.t.length)
    LF.t.forEach(function (lid) {
      var gs = tagsFor(lid);
      if (gs.length > 1)
        secs.push({
          t: (lid === 'music' ? 'Genre' : 'Kind') + (LF.t.length > 1 ? ' · ' + (luName[lid] || lid) : ''),
          hint: 'pick any',
          opts: gs.map(function (g) {
            var on = LF.g.indexOf(g.id) >= 0;
            return { label: g.n, on: on ? 'true' : 'false', style: chipO(on), pick: tog('g', g.id) };
          }),
        });
    });
  if (TY.indexOf('beverages') >= 0)
    secs.push({
      t: 'Pouring at',
      hint: '',
      opts: Object.keys(d.hoods)
        .filter(function (k) {
          return d.hoods[k].bar && d.hoods[k].bar.length;
        })
        .map(function (k) {
          var on = LF.b.indexOf(k) >= 0;
          return { label: d.hoods[k].n, on: on ? 'true' : 'false', style: chipO(on), pick: tog('b', k) };
        }),
    });
  if (!noSched) {
    secs.push({
      t: 'Day',
      hint: SEA === 'off' ? '2026 days' : '',
      opts: d.days.map(function (x) {
        var on = LF.d.indexOf(x.id) >= 0;
        return { label: x.n, on: on ? 'true' : 'false', style: chipO(on), pick: tog('d', x.id) };
      }),
    });
    var stU = {};
    preDS.forEach(function (k) {
      setsOf(k).forEach(function (x) {
        if (stage[x.st]) stU[x.st] = 1;
      });
    });
    LF.s.forEach(function (x) {
      if (stage[x]) stU[x] = 1;
    });
    secs.push({
      t: 'Stage',
      hint: '',
      opts: Object.keys(stU)
        .sort(function (p, q) {
          return stage[p].n.localeCompare(stage[q].n);
        })
        .map(function (x) {
          var on = LF.s.indexOf(x) >= 0;
          return { label: stage[x].n, on: on ? 'true' : 'false', style: chipO(on), pick: tog('s', x) };
        }),
    });
  }
  if (!LF.t.length || LF.t.indexOf('music') >= 0)
    secs.push({
      t: 'History',
      hint: '',
      opts: [
        {
          label: '★ Returning favorites',
          on: st.lret ? 'true' : 'false',
          style: chipO(!!st.lret),
          pick: function () {
            self.setState({ lret: !self.state.lret });
          },
        },
      ],
    });
  var applied = [];
  if (st.lret)
    applied.push({
      label: 'Returning favorites',
      x: function () {
        self.setState({ lret: false });
      },
    });
  if (!LF.t.length)
    applied.push({
      label: 'All types',
      x: function () {
        setLF({ t: ['music'], g: [], d: [], s: [], b: [] });
      },
    });
  LF.t.forEach(function (x) {
    applied.push({ label: luName[x] || x, x: tog('t', x) });
  });
  selG.forEach(function (x) {
    var g = tagsFor(gOf[x]).filter(function (g) {
      return g.id === x;
    })[0];
    applied.push({ label: g ? g.n : x, x: tog('g', x) });
  });
  LF.b.forEach(function (x) {
    applied.push({ label: 'At ' + (d.hoods[x] ? d.hoods[x].n : x), x: tog('b', x) });
  });
  if (!noSched) {
    LF.d.forEach(function (x) {
      applied.push({ label: dayN[x] || x, x: tog('d', x) });
    });
    LF.s.forEach(function (x) {
      applied.push({ label: stage[x] ? stage[x].n : x, x: tog('s', x) });
    });
  }
  var nF = LF.t.length + selG.length + LF.b.length + (noSched ? 0 : LF.d.length + LF.s.length) + (st.lret ? 1 : 0);
  var SN = { az: 'A to Z', time: 'Day and time', stage: 'Stage' };
  out.lf = {
    open: function () {
      try {
        self._lfOpener = document.activeElement;
      } catch (e) {}
      self.setState({ lfO: true, lsO: false });
      setTimeout(function () {
        try {
          document.getElementById('pk-lf-x').focus();
        } catch (x) {}
      }, 30);
    },
    close: function () {
      self.setState({ lfO: false });
    },
    stop: function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
    },
    isOpen: !!st.lfO,
    openA: st.lfO ? 'true' : 'false',
    n: String(nF),
    hasN: nF > 0,
    applied: applied,
    secs: secs,
    clear: function () {
      setLF({ t: [], g: [], d: [], s: [], b: [] });
    },
    showN:
      'Show ' +
      ks.length +
      ' ' +
      ((LF.t.length === 1 &&
        { food: ['vendor', 'vendors'], craft: ['vendor', 'vendors'], beverages: ['partner', 'partners'] }[LF.t[0]]) || [
        'act',
        'acts',
      ])[ks.length === 1 ? 0 : 1],
    // Dec 13 drawer standard (design_studio-201): charcoal #352F31, 1px line, 24px corners, handle, no green; 768+ a centered 560px panel
    sheet: phone
      ? 'position: absolute; left: 0; right: 0; bottom: 0; max-height: 90%; display: flex; flex-direction: column; box-sizing: border-box; padding-top: 22px; background: #352F31 linear-gradient(#8A8082, #8A8082) center 12px / 56px 5px no-repeat; color: #F2EDE3; border-radius: 24px 24px 0 0; border: 1px solid #5A5254; border-bottom: 0; box-shadow: 0 -14px 36px rgba(0,0,0,0.65)'
      : 'position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(560px, 92vw); max-height: 86%; display: flex; flex-direction: column; background: #352F31; color: #F2EDE3; border: 1px solid #5A5254; border-radius: 24px; box-shadow: 0 24px 60px rgba(0,0,0,0.65); overflow: hidden',
    canSort: !noSched,
    sortN: SN[SORT],
    sortO: !!st.lsO && !noSched,
    sortOA: st.lsO ? 'true' : 'false',
    sortToggle: function () {
      self.setState({ lsO: !self.state.lsO });
    },
    sorts: ['az', 'time', 'stage'].map(function (k) {
      var on = SORT === k;
      return {
        label: SN[k],
        on: on ? 'true' : 'false',
        style: chipO(on),
        pick: function () {
          self.setState({ lsort: k, lsO: false });
        },
      };
    }),
  };
  out.lineup.newTo = SEA === 'lineup' || SEA === 'sched';
  out.lineup.isEmpty = ks.length === 0;
  out.lineup.clearAll = function () {
    self.setState({ lret: false });
    setLF({ t: ['music'], g: [], d: [], s: [], b: [] });
  };
  out.lineup.hasFeat = LF.t.length === 1 && LF.t[0] === 'music' && nF === 1 && SORT === 'az';
  out.lineup.isMusic = LF.t.length === 1 && LF.t[0] === 'music';
  var tyName =
    LF.t.length === 1
      ? (luName[LF.t[0]] || '') + ' lineup'
      : LF.t.length === 2
        ? (luName[LF.t[0]] || '') + ' and ' + (luName[LF.t[1]] || '') + ' lineups'
        : LF.t.length
          ? LF.t.length + ' lineups'
          : 'whole lineup';
  out.lineup.count =
    (LF.t.length === 1 &&
    {
      food: ' food vendors in the 2026 lineup',
      beverages: ' featured 2026 beverage partners',
      craft: ' craft vendors in the 2026 lineup',
    }[LF.t[0]]
      ? ks.length +
        {
          food: ' food vendors in the 2026 lineup',
          beverages: ' featured 2026 beverage partners',
          craft: ' craft vendors in the 2026 lineup',
        }[LF.t[0]]
      : SEA === 'off'
        ? ks.length + ' played in the 2026 ' + tyName
        : ks.length + ' in the ' + tyName) +
    (SORT !== 'az' ? ' · sorted by ' + SN[SORT].toLowerCase() : '') +
    (SEA === 'lineup'
      ? ' · tap ☆ to save the ones you want to see'
      : SEA === 'off'
        ? ''
        : nTimed === ks.length
          ? ' · every card links to their sets'
          : nTimed
            ? ' · ' + nTimed + ' with set times'
            : '');
  var fhOnly = function (k) {
    var S0 = d.sets.filter(function (x) {
      return x.a === k;
    });
    return (
      S0.length > 0 &&
      S0.every(function (x) {
        return x.st === 'farmhouse';
      })
    );
  };
  var ksMain = ks.filter(function (k) {
      return !fhOnly(k);
    }),
    ksFh = ks.filter(fhOnly).sort(function (p, q) {
      return d.artists[p].n.localeCompare(d.artists[q].n);
    });
  ks = ksMain.concat(ksFh);
  out.lineup.cards = ks.map(function (k) {
    var a = d.artists[k],
      ss = noSched
        ? []
        : LF.d.length || LF.s.length || SORT !== 'az'
          ? setsOf(k)
              .filter(setOk)
              .slice()
              .sort(function (p, q) {
                return p.s < q.s ? -1 : 1;
              })
          : setsOf(k);
    return Object.assign(aStar(k), {
      hasSp: kT[k] === 'music' || kT[k] === 'djs',
      sp: topSongs(k),
      svcSuffix: phone
        ? ''
        : ' · ' +
          ({ sp: 'Spotify', am: 'Apple Music', yt: 'YouTube Music', az: 'Amazon Music', td: 'Tidal' }[svc] || ''),
      svcShort: { sp: 'Spotify', am: 'Apple', yt: 'YouTube', az: 'Amazon', td: 'Tidal' }[svc] || 'Spotify',
      spLabel: 'Top songs by ' + a.n + ' on ' + svcN,
      who: a.ol || '',
      hasWho: !!a.ol,
      name: a.n,
      img: a.i || '',
      hasImg: !!a.i,
      noImg: !a.i,
      initial: a.n.charAt(0),
      here: TAGOF(d.artists[k].n) || hereOf(k),
      hasHere: !!(TAGOF(d.artists[k].n) || hereOf(k)),
      when: noSched
        ? ''
        : ss.length
          ? (SEA === 'off' ? 'Played 2026 · ' : '') +
            ss
              .slice(0, 2)
              .map(function (s) {
                return SORT !== 'az' && SEA !== 'off'
                  ? whenOf(s) + ' · ' + stage[s.st].n
                  : dayN[s.d] + ' ' + stage[s.st].n;
              })
              .join('\n')
          : kindOf(k),
      open: openA(k),
    });
  });
  out.lineup.hasListen = out.lineup.cards.some(function (c) {
    return c.hasSp;
  });
};
