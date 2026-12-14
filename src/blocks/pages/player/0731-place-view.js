/* The place view (Design: Lineup and Watch, Dec 14 2026; Zale's journey spec, design_specs/journey_view_dec14_draft1.md, mocks draft 3-4).
   One page per place (the Woods, the Galaxy Barn...): Schedule | Art.
   - Schedule: one list of the place's acts in time order, a day row and the one lineup chip ("Everything ▾"); the day-in-the-life
     tiles are the chip's choices shown big. The list is the playlist: tapping an act with a video plays it in the shared player (0730)
     with this list as the queue, schedule order, wrapping; acts with nothing to play are read, not played (photo and notes).
   - Art: the place's builds, newest first; a build year opens with its photos first, then the team, the story, what happened next,
     that year's music here, and one way in to Creative Neighborhoods.
   Open with window.__pkPlace(id, {tab, day, chip}). Design: Farm calls it from the map. Data: the site data (sets, artists, stages,
   days, lineups) plus lx/place27.json (promo videos, place photos, builds), made by tools/lineup_2027_r1/build/place27.py. */
(function () {
  if (/[?&]embed=1/.test(location.search)) return;
  var X = null,
    XP = null,
    el = null,
    S = { id: '', tab: 'sched', day: '', chip: 'all', b: null, bi: 0 },
    played = false;
  var KIND = { music: 'Music', djs: 'DJ', literary: 'Reading', wellness: 'Wellness', family: 'Family', comedy: 'Comedy', craft: 'Craft', food: 'Food' };
  var LUN = { music: 'Music', djs: 'DJs', literary: 'Readings', wellness: 'Wellness', family: 'Family', comedy: 'Comedy', craft: 'Craft' };
  function D() {
    try {
      return window.__pkApp.state.data || null;
    } catch (e) {
      return null;
    }
  }
  function load() {
    if (XP) return XP;
    var v = (document.querySelector('script[src*="lx/lx.js"]') || {}).src || '';
    var q = (v.match(/\?v=\d+/) || [''])[0];
    XP = fetch('lx/place27.json' + q)
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        X = j;
        return j;
      })
      .catch(function () {
        X = { promo: {}, hoods: {} };
        return X;
      });
    return XP;
  }
  function canon(s) {
    return String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9]/g, '');
  }
  function E(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  }
  function t12(t) {
    var h = +t.slice(0, 2),
      m = t.slice(3, 5);
    return (h % 12 || 12) + (m !== '00' ? ':' + m : '') + ' ' + (h < 12 ? 'AM' : 'PM');
  }
  function fday(s, d) {
    var dt = s.s.slice(0, 10);
    if (+s.s.slice(11, 13) < 6) {
      var ids = d.days.map(function (x) {
        return x.id;
      });
      var k = ids.indexOf(dt);
      if (k > 0) dt = ids[k - 1];
    }
    return dt;
  }
  function stagesOf(id, d) {
    return d.stages
      .filter(function (x) {
        return x.h === id;
      })
      .map(function (x) {
        return x.id;
      });
  }
  /* every set at a place, as rows */
  function allRows(id) {
    var d = D();
    if (!d) return [];
    var st = stagesOf(id, d),
      G = {};
    (d.genres || []).forEach(function (g) {
      G[g.id] = g.n;
    });
    return d.sets
      .filter(function (s) {
        return st.indexOf(s.st) >= 0;
      })
      .map(function (s) {
        var a = d.artists[s.a] || {},
          gw = (a.gn || []).slice(0, 2).map(function (g) {
            return G[g] || g;
          });
        return {
          key: s.id,
          ak: s.a,
          n: a.n || '',
          day: fday(s, d),
          s: s.s,
          t: t12(s.s.slice(11, 16)),
          l: s.l,
          kind: KIND[s.l] || s.l,
          g: gw.join(' · '),
          ol: a.ol || '',
          i: a.i || '',
          u: (X && X.promo[canon(a.n)]) || '',
        };
      })
      .sort(function (a, b) {
        return a.s < b.s ? -1 : a.s > b.s ? 1 : 0;
      });
  }
  function daysOf(rows) {
    var d = D(),
      have = {};
    rows.forEach(function (r) {
      have[r.day] = 1;
    });
    return d.days.filter(function (x) {
      return have[x.id];
    });
  }
  function lineupsOf(rows) {
    var seen = [],
      by = {};
    rows.forEach(function (r) {
      if (!by[r.l]) {
        by[r.l] = { l: r.l, n: LUN[r.l] || r.kind, i: '', t: r.s.slice(11, 13) };
        seen.push(by[r.l]);
      }
      if (!by[r.l].i && r.i) by[r.l].i = r.i;
    });
    return seen;
  }
  function viewRows() {
    var R = allRows(S.id);
    return R.filter(function (r) {
      return r.day === S.day && (S.chip === 'all' || r.l === S.chip);
    });
  }
  function hood() {
    return (X && X.hoods[S.id]) || { n: S.id, hook: '', ic: '', ph: [], builds: [] };
  }
  function dayName(id) {
    var x = (D().days || []).filter(function (d) {
      return d.id === id;
    })[0];
    return x ? x.n : '';
  }
  function now() {
    try {
      return window.__pkNow ? window.__pkNow() : null;
    } catch (e) {
      return null;
    }
  }
  function nowName() {
    var n = now();
    return n && n.open && n.q ? n.q.a || '' : '';
  }

  /* ---------- styles ---------- */
  function css() {
    if (document.getElementById('pkpv-css')) return;
    var c = E('style');
    c.id = 'pkpv-css';
    var F = '"Bricolage Grotesque",system-ui,sans-serif',
      P = '"Pickathon 2014",sans-serif';
    c.textContent = [
      '.pkpv{position:fixed;inset:0;z-index:2147482600;background:#0F0D0B;color:#F4EFE6;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;font-family:' + F + ';-webkit-font-smoothing:antialiased}',
      '.pkpv::-webkit-scrollbar{display:none}.pkpv[hidden]{display:none}',
      '.pkpv-win{position:sticky;top:0;z-index:5;height:56.25vw;max-height:420px;background:#000 center/cover no-repeat;overflow:hidden}',
      '.pkpv-win:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,.35),rgba(15,13,11,0) 30%,rgba(15,13,11,0) 50%,rgba(15,13,11,.88));pointer-events:none}',
      '.pkpv-cb{position:absolute;top:12px;z-index:3;width:44px;height:44px;border-radius:50%;background:rgba(21,17,15,.62);border:1px solid rgba(244,239,230,.18);display:grid;place-items:center;color:#F4EFE6;cursor:pointer;padding:0}',
      '.pkpv-cb.l{left:12px}.pkpv-cb.r{right:12px}',
      '.pkpv-cap{position:absolute;left:16px;right:16px;bottom:12px;z-index:2;display:flex;align-items:flex-end;justify-content:space-between;gap:10px;pointer-events:none}',
      '.pkpv-cap small{display:block;font:700 14px/1 ' + F + ';letter-spacing:.1em;text-transform:uppercase;color:#F2CF62}',
      '.pkpv-cap b:not(#pkz#pkz){display:block;margin-top:6px;font:400 21px/1.05 ' + P + '!important;letter-spacing:.03em;text-transform:uppercase}',
      '.pkpv-dots{display:flex;gap:5px;margin-bottom:4px;flex:none}.pkpv-dots i{width:6px;height:6px;border-radius:50%;background:rgba(244,239,230,.4)}.pkpv-dots i.on{background:#F4EFE6}',
      '.pkpv-hd{display:flex;align-items:center;gap:12px;padding:16px 16px 6px;background:#2B2628}',
      '.pkpv-hd .ic{width:38px;height:38px;border-radius:50%;background:#1E1A1B;display:grid;place-items:center;flex:none}.pkpv-hd .ic img{width:30px;height:30px;object-fit:contain}',
      '.pkpv-hd h2:not(#pkz#pkz){flex:1;margin:0;font:400 22px/1 ' + P + '!important;letter-spacing:.06em;text-transform:uppercase}',
      '.pkpv-sh{background:#2B2628;min-height:calc(100vh - 56.25vw);padding-bottom:110px}',
      '.pkpv-bar,.pk-vo-cb.pl .pkpv-bar{display:flex;gap:8px;padding:8px 16px 10px;background:#2B2628}',
      '.pkpv .pkpv-bar{position:sticky;top:min(56.25vw,420px);z-index:4}',
      '.pkpv-bar button{flex:1;height:44px;border-radius:999px;border:1px solid #5A5254;background:transparent;color:#CFC9BC;font:800 14px/1 ' + F + ';letter-spacing:.07em;text-transform:uppercase;cursor:pointer}',
      '.pkpv-bar button[aria-pressed=true]{background:#F4EFE6;color:#1A1617;border-color:#F4EFE6}',
      '.pkpv-hook{margin:6px 16px 4px;font:600 16px/1.38 ' + F + ';color:#E8E2D5}',
      '.pkpv-k{margin:14px 16px 0;font:700 14px/1 ' + F + ';letter-spacing:.12em;text-transform:uppercase;color:#A9A294}',
      '.pkpv-tiles{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:10px 16px 4px}.pkpv-tiles::-webkit-scrollbar{display:none}',
      '.pkpv-tile{flex:0 0 150px;text-align:left;background:none;border:0;padding:0;color:inherit;cursor:pointer}',
      '.pkpv-tile span{display:block;height:96px;border-radius:12px;background:#1E1A1B center/cover;box-shadow:inset 0 0 0 0 #F2CF62}',
      '.pkpv-tile[aria-pressed=true] span{box-shadow:inset 0 0 0 3px #F2CF62}',
      '.pkpv-tile b{display:block;margin-top:8px;font:700 14px/1 ' + F + ';letter-spacing:.08em;text-transform:uppercase;color:#F2CF62}',
      '.pkpv-pegs{display:flex;gap:6px;align-items:center;padding:8px 16px;overflow-x:auto;scrollbar-width:none;background:#2B2628;border-top:1px solid #3F383A;border-bottom:1px solid #3F383A}',
      '.pkpv .pkpv-pegs{position:sticky;top:calc(min(56.25vw,420px) + 62px);z-index:4}',
      '.pkpv-pegs button{height:44px;min-width:48px;padding:0 12px;border-radius:999px;border:1px solid #5A5254;background:transparent;color:#CFC9BC;font:700 15px/1 ' + F + ';cursor:pointer}',
      '.pkpv-pegs button[aria-pressed=true]{background:#F4EFE6;color:#1A1617;border-color:#F4EFE6}',
      '.pkpv-pegs .chip{margin-left:auto;display:inline-flex;align-items:center;gap:8px;background:#F2CF62;border-color:#F2CF62;color:#1A1617;font-weight:800;white-space:nowrap}',
      '.pkpv-pegs .chip.all{background:transparent;color:#F2CF62;border-color:#F2CF62}',
      '.pkpv-menu{position:fixed;z-index:2147483500;right:16px;min-width:200px;background:#1E1A1B;border:1px solid #5A5254;border-radius:12px;padding:6px;box-shadow:0 16px 40px rgba(0,0,0,.6)}',
      '.pkpv-menu button{display:block;width:100%;min-height:44px;padding:0 14px;border:0;border-radius:8px;background:transparent;color:#F4EFE6;font:700 15px ' + F + ';text-align:left;cursor:pointer}',
      '.pkpv-menu button[aria-current=true]{color:#F2CF62}',
      '.pkpv-dh{display:flex;gap:10px;align-items:baseline;padding:12px 16px 8px;border-bottom:1px solid #3F383A}',
      '.pkpv-dh b{font:800 14px/1 ' + F + ';letter-spacing:.14em;text-transform:uppercase;color:#F2CF62}.pkpv-dh span{font:500 14px/1 ' + F + ';color:#CFC9BC}',
      '.pkpv-ar{display:flex;gap:12px;width:100%;padding:12px 16px;border:0;border-bottom:1px solid #3F383A;background:transparent;color:inherit;text-align:left;cursor:pointer;font:inherit}',
      '.pkpv-ar .p{flex:none;width:92px;height:112px;border-radius:10px;background:#1E1A1B center/cover;position:relative;overflow:hidden}',
      '.pkpv-ar .p:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,0) 40%,rgba(15,13,11,.85))}',
      '.pkpv-ar .p b{position:absolute;left:8px;bottom:24px;z-index:1;font:800 15px/1 ' + F + ';color:#F4EFE6}',
      '.pkpv-ar .p em{position:absolute;left:8px;bottom:8px;z-index:1;font:800 13px/1 ' + F + ';font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:#F2CF62}',
      '.pkpv-ar .p i{position:absolute;left:50%;top:38%;z-index:1;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:1.5px solid rgba(244,239,230,.9);display:grid;place-items:center}',
      '.pkpv-ar .p u{position:absolute;left:6px;top:6px;z-index:2;text-decoration:none;font:800 12px/1 ' + F + ';letter-spacing:.08em;color:#1A1617;background:#F2CF62;padding:4px 5px;border-radius:4px}',
      '.pkpv-ar.on{background:#352F31}.pkpv-ar.on .p{box-shadow:inset 0 0 0 2px #F2CF62}.pkpv-ar.on .p i{display:none}',
      '.pkpv-ar .tx{flex:1;min-width:0;padding-top:2px}.pkpv-ar .tx b{display:block;font:750 17px/1.18 ' + F + ';color:#F4EFE6}',
      '.pkpv-ar .tx em{display:block;margin-top:5px;font:700 14px/1.25 ' + F + ';font-style:normal;color:#F2CF62}',
      '.pkpv-ar .tx small{display:block;margin-top:5px;font:500 14px/1.35 ' + F + ';color:#CFC9BC}',
      /* Art */
      '.pkpv-eps{padding:8px 0 20px}',
      '.pkpv-jr{display:block;width:calc(100% - 38px);position:relative;margin-left:38px;padding:12px 16px 14px 26px;border:0;border-left:2px solid #5A5254;background:transparent;color:inherit;text-align:left;cursor:pointer;font:inherit}',
      '.pkpv-jr .bd{position:absolute;left:-23px;top:8px;width:44px;height:44px;border-radius:50%;background:#1E1A1B center/cover;box-shadow:0 0 0 4px #2B2628}',
      '.pkpv-jr .yr{display:block;font:400 22px/1 ' + P + '!important;letter-spacing:.02em}',
      '.pkpv-jr .en{display:block;margin-top:6px;font:750 16px/1.2 ' + F + '!important;color:#F4EFE6}',
      '.pkpv-jr .by{display:block;margin-top:3px;font:600 14px/1.25 ' + F + '!important;color:#F2CF62}',
      '.pkpv-jr .bi{display:block;margin-top:9px;height:104px;border-radius:12px;background:#1E1A1B center/cover}',
      '.pkpv-jr .bi.none{display:grid;place-items:center;border:1px solid #5A5254}.pkpv-jr .bi.none img{width:46px;height:46px;opacity:.75}',
      '.pkpv-bn{padding:18px 16px 30px}',
      '.pkpv-bn h3{margin:0;font:400 20px/1.1 ' + P + '!important;letter-spacing:.03em;text-transform:uppercase}',
      '.pkpv-bn .s{margin-top:6px;font:700 14px/1.3 ' + F + ';color:#F2CF62}',
      '.pkpv-bn p{margin:10px 0 0;font:500 15px/1.45 ' + F + ';color:#E8E2D5}',
      '.pkpv-bn .k2{margin-top:18px;font:800 14px/1 ' + F + ';letter-spacing:.12em;text-transform:uppercase;color:#A9A294}',
      '.pkpv-tm{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #3F383A}',
      '.pkpv-tm .av{width:44px;height:44px;border-radius:50%;background:#352F31;border:1px solid #5A5254;display:grid;place-items:center;font:800 14px/1 ' + F + ';color:#F2CF62;flex:none}',
      '.pkpv-tm b{display:block;font:750 16px/1.2 ' + F + '}.pkpv-tm em{display:block;margin-top:3px;font:600 14px/1.2 ' + F + ';font-style:normal;color:#CFC9BC}',
      '.pkpv-ds{margin-top:10px;padding:12px;border-radius:12px;background:#352F31;border:1px solid #5A5254}.pkpv-ds b{display:block;font:750 16px/1.2 ' + F + '}.pkpv-ds span{display:block;margin-top:5px;font:500 14.5px/1.4 ' + F + ';color:#E8E2D5}',
      '.pkpv-mus{margin-top:10px;display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:12px;background:#352F31;border:1px solid #5A5254;color:inherit;text-align:left;cursor:pointer;font:inherit}',
      '.pkpv-mus span.p{width:72px;height:48px;border-radius:8px;background:#1E1A1B center/cover;flex:none}.pkpv-mus b{display:block;font:750 15px/1.2 ' + F + '}.pkpv-mus small{display:block;margin-top:3px;font:500 14px/1.3 ' + F + ';color:#CFC9BC}',
      '.pkpv-cn{margin-top:20px;padding:14px;border-radius:14px;border:1.5px solid rgba(242,207,98,.55)}.pkpv-cn b{display:block;font:400 19px/1.1 ' + P + ';letter-spacing:.03em;text-transform:uppercase}.pkpv-cn span{display:block;margin-top:6px;font:500 14.5px/1.4 ' + F + ';color:#E8E2D5}',
      '.pkpv-cn a{margin-top:14px;display:grid;place-items:center;height:46px;border-radius:999px;border:1.5px solid rgba(242,207,98,.75);font:800 14px/1 ' + F + ';letter-spacing:.05em;text-transform:uppercase;color:#F4EFE6;text-decoration:none}',
      /* the read sheet: an act with nothing to play */
      '.pkpv-rd{position:fixed;left:0;right:0;bottom:0;z-index:2147483400;max-height:78vh;overflow-y:auto;background:#1E1A1B;border-top:1px solid #5A5254;border-radius:20px 20px 0 0;padding:0 0 28px;box-shadow:0 -10px 30px rgba(0,0,0,.5);color:#F4EFE6;font-family:' + F + '}',
      '.pkpv-rd .ph{height:220px;background:#000 center 22%/cover;border-radius:20px 20px 0 0;position:relative}',
      '.pkpv-rd .x{position:absolute;right:12px;top:12px;width:44px;height:44px;border-radius:50%;background:rgba(21,17,15,.62);border:1px solid rgba(244,239,230,.25);color:#F4EFE6;font-size:16px;cursor:pointer}',
      '.pkpv-rd .bd{padding:16px}.pkpv-rd h3{margin:0;font:400 22px/1.1 ' + P + '!important;text-transform:uppercase}.pkpv-rd .s{margin-top:6px;font:700 14px/1.3 ' + F + ';color:#F2CF62}',
      '.pkpv-rd p{margin:10px 0 0;font:500 15px/1.45 ' + F + ';color:#E8E2D5}.pkpv-rd .lk{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
      '.pkpv-rd .lk a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #5A5254;color:#F4EFE6;text-decoration:none;font:700 14px ' + F + '}',
      /* inside the shared player: the context bar is the place's name and Schedule | Art */
      '.pk-vo-ph .pk-vo-cb.pl{display:block!important;padding:0!important;background:#2B2628!important;height:auto!important;min-height:0!important}',
      '.pk-vo-ph .pk-vo-cb.pl .pkpv-hd{padding:12px 16px 2px}',
      '.pk-vo-ph .pk-vo-cb.pl .pkpv-pegs{position:static!important}',
      'body:has(.pkpv:not([hidden])) .pk-vo.pk-vo-dock:before{display:none!important}',
      '.pkpv-pegs button{flex:none!important;width:auto!important}',
      '.pk-vo-ph .pk-vo-up.pkpv-in{display:block!important;background:#2B2628;padding:0 0 120px!important;margin:0!important}',
      '.pk-vo-ph .pk-vo-upw:has(.pkpv-in){background:#2B2628;margin:0!important;padding:0!important}',
      '.pk-vo-ph .pk-vo-upw:has(.pkpv-in) .pk-vo-upl{display:none!important}',
    ]
      .join('')
      .replace(/(^|\})(\.pkpv[\w-]*)/g, '$1$2:not(#pkz#pkz)');
    document.head.appendChild(c);
  }

  /* ---------- pieces ---------- */
  var IC = {
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    share: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
    play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="#F4EFE6" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  };
  function head() {
    var h = hood(),
      hd = E('div', 'pkpv-hd'),
      ic = E('span', 'ic');
    if (h.ic) {
      var im = E('img');
      im.src = h.ic;
      im.alt = '';
      ic.appendChild(im);
    }
    hd.appendChild(ic);
    hd.appendChild(E('h2', '', h.n));
    return hd;
  }
  function bar(onTab) {
    var b = E('div', 'pkpv-bar');
    b.setAttribute('role', 'tablist');
    [['sched', 'Schedule'], ['art', 'Art']].forEach(function (x) {
      var t = E('button', '', x[1]);
      t.type = 'button';
      t.setAttribute('aria-pressed', String(S.tab === x[0]));
      t.onclick = function (e) {
        e.stopPropagation();
        if (S.tab === x[0] && !S.b) return;
        S.tab = x[0];
        S.b = null;
        onTab(x[0]);
      };
      b.appendChild(t);
    });
    return b;
  }
  function pegs(rows, redraw) {
    var R = allRows(S.id),
      p = E('div', 'pkpv-pegs');
    daysOf(R).forEach(function (d) {
      var b = E('button', '', d.n);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(d.id === S.day));
      b.onclick = function (e) {
        e.stopPropagation();
        S.day = d.id;
        redraw();
      };
      p.appendChild(b);
    });
    var L = lineupsOf(R),
      cur = L.filter(function (x) {
        return x.l === S.chip;
      })[0];
    var c = E('button', 'chip' + (cur ? '' : ' all'));
    c.type = 'button';
    c.textContent = cur ? cur.n : 'Everything';
    c.appendChild(E('span', '', cur ? '✕' : '▾'));
    c.setAttribute('aria-label', cur ? 'Showing ' + cur.n + '. Show everything' : 'Choose what to see');
    c.onclick = function (e) {
      e.stopPropagation();
      if (cur) {
        S.chip = 'all';
        redraw();
        return;
      }
      menu(c, L, redraw);
    };
    p.appendChild(c);
    return p;
  }
  function menu(anchor, L, redraw) {
    var old = document.querySelector('.pkpv-menu');
    if (old) {
      old.remove();
      return;
    }
    var m = E('div', 'pkpv-menu');
    m.setAttribute('role', 'menu');
    [{ l: 'all', n: 'Everything' }].concat(L).forEach(function (x) {
      var b = E('button', '', x.n);
      b.type = 'button';
      b.setAttribute('aria-current', String(S.chip === x.l));
      b.onclick = function (e) {
        e.stopPropagation();
        S.chip = x.l;
        m.remove();
        redraw();
      };
      m.appendChild(b);
    });
    var r = anchor.getBoundingClientRect();
    m.style.top = Math.min(r.bottom + 6, innerHeight - 60 * (L.length + 1)) + 'px';
    document.body.appendChild(m);
    setTimeout(function () {
      document.addEventListener(
        'click',
        function f() {
          m.remove();
          document.removeEventListener('click', f, true);
        },
        true
      );
    }, 0);
  }
  function span(rows) {
    if (!rows.length) return '';
    var a = rows[0].s.slice(11, 16),
      d = D(),
      z = '';
    rows.forEach(function (r) {
      var s = d.sets.filter(function (x) {
        return x.id === r.key;
      })[0];
      if (s && (!z || s.e > z)) z = s.e;
    });
    return t12(a) + (z ? ' to ' + t12(z.slice(11, 16)) : '');
  }
  function rowEl(r, on) {
    var b = E('button', 'pkpv-ar' + (on ? ' on' : ''));
    b.type = 'button';
    b.setAttribute('aria-label', r.n + ', ' + dayName(r.day) + ' ' + r.t + (r.u ? ', play' : ', read'));
    var p = E('span', 'p');
    if (r.i) p.style.backgroundImage = 'url("' + r.i + '")';
    if (on) p.appendChild(E('u', '', 'PLAYING'));
    else if (r.u) {
      var ri = E('i');
      ri.innerHTML = IC.play;
      p.appendChild(ri);
    }
    p.appendChild(E('b', '', r.t));
    p.appendChild(E('em', '', r.kind));
    b.appendChild(p);
    var tx = E('span', 'tx');
    tx.appendChild(E('b', '', r.n));
    if (r.g) tx.appendChild(E('em', '', r.g));
    if (r.ol) tx.appendChild(E('small', '', r.ol));
    b.appendChild(tx);
    return b;
  }
  /* the schedule list: overlay and player share it */
  function schedList(host, inPlayer, P) {
    var rows = viewRows(),
      nm = nowName(),
      redraw = function () {
        if (inPlayer) relist();
        else draw();
      };
    if (!inPlayer) host.appendChild(pegs(rows, redraw));
    var cur = (LUN[S.chip] || '') && S.chip !== 'all' ? LUN[S.chip] : '';
    var dh = E('div', 'pkpv-dh');
    dh.appendChild(E('b', '', (D().days.filter(function (d) { return d.id === S.day; })[0] || {}).f ? (D().days.filter(function (d) { return d.id === S.day; })[0].f || '').split(',')[0] : ''));
    dh.appendChild(E('span', '', (cur ? cur + ' · ' : '') + span(rows)));
    host.appendChild(dh);
    var PL = rows.filter(function (r) {
      return r.u;
    });
    rows.forEach(function (r) {
      var on = !!nm && r.n === nm && !!r.u;
      var b = rowEl(r, on);
      b.onclick = function (e) {
        e.stopPropagation();
        if (!r.u) return read(r);
        if (inPlayer && P) {
          var k = -1;
          P.Q.forEach(function (q, x) {
            if (q._k === r.key) k = x;
          });
          if (k >= 0) return P.go(k);
        }
        playFrom(PL, PL.indexOf(r));
      };
      host.appendChild(b);
    });
    if (!rows.length) host.appendChild(E('p', 'pkpv-hook', 'Nothing here on this day.'));
  }
  function qItem(r) {
    var h = hood();
    return { u: r.u, a: r.n, s: h.n + ' \u00b7 ' + dayName(r.day) + ' ' + r.t, c: r.n + ' · ' + h.n + ' · ' + dayName(r.day) + ' ' + r.t, k: null, y: '', th: r.i, ep: 0, vn: h.n, _k: r.key };
  }
  function ctx(cue, r) {
    var h = hood();
    var c = { key: 'place:' + S.id, show: h.n, y: '', episodes: 0, seasons: 1, line: '', h: '', r: '', icon: h.ic, cover: '', chan: false, link: null, place: API };
    if (cue && r) {
      c.cue = true;
      c.hero = r.i;
      c.kick = h.n + ' · ' + dayName(r.day) + ' ' + r.t;
      c.show = r.n;
    }
    return c;
  }
  /* Next follows the list the person started from: the playable acts of this place, day and lineup, in schedule order, wrapping */
  function playFrom(PL, i0) {
    if (!window.__pkRadio || i0 < 0) return;
    var cue = !played && !(now() || {}).open;
    window.__pkRadio(PL.map(qItem), hood().n, true, null, ctx(cue, PL[i0]), i0);
    played = true;
    if (el) el.hidden = true;
  }
  var API = {
    bar: function (cb) {
      API._cb = cb;
      cb.textContent = '';
      cb.appendChild(head());
      cb.appendChild(
        bar(function (t) {
          if (t === 'art') {
            if (window.__pkDock) window.__pkDock(true);
            open(S.id, { tab: 'art' });
          }
        })
      );
      cb.appendChild(pegs(viewRows(), relist));
    },
    list: function (host, P) {
      host.classList.add('pkpv-in');
      host.classList.remove('pk-vo-eps');   /* the player's episode-tile rules would restyle the rows */
      API._host = host;
      API._P = P;
      schedList(host, true, P);

    },
  };
  function relist() {
    var h = API._host;
    if (!h) return;
    if (API._cb) API.bar(API._cb);
    h.textContent = '';
    schedList(h, true, API._P);
  }
  /* an act with nothing to play: its photo and notes; whatever plays keeps playing */
  function read(r) {
    css();
    var d = D(),
      a = (d && d.artists[r.ak]) || {};
    var old = document.querySelector('.pkpv-rd');
    if (old) old.remove();
    var s = E('div', 'pkpv-rd');
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-label', r.n);
    var ph = E('div', 'ph');
    if (r.i) ph.style.backgroundImage = 'url("' + r.i + '")';
    var x = E('button', 'x', '✕');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close');
    x.onclick = function () {
      s.remove();
    };
    ph.appendChild(x);
    s.appendChild(ph);
    var bd = E('div', 'bd');
    bd.appendChild(E('h3', '', r.n));
    bd.appendChild(E('div', 's', [hood().n + ' · ' + dayName(r.day) + ' ' + r.t, r.g || r.kind].filter(Boolean).join(' · ')));
    var bf = a.bf || (a.b ? [a.b] : []);
    if (r.ol) bd.appendChild(E('p', '', r.ol));
    (bf || []).slice(0, 2).forEach(function (t) {
      if (!/^\S+\.(com|info|org)|Instagram|Facebook/.test(t)) bd.appendChild(E('p', '', t));
    });
    if (a.x && a.x.length) {
      var lk = E('div', 'lk');
      a.x.slice(0, 4).forEach(function (u) {
        var l = E('a', '', /instagram/.test(u) ? 'Instagram' : /facebook/.test(u) ? 'Facebook' : /bandcamp/.test(u) ? 'Bandcamp' : /spotify/.test(u) ? 'Spotify' : /soundcloud/.test(u) ? 'SoundCloud' : 'Website');
        l.href = u;
        l.target = '_blank';
        l.rel = 'noopener';
        lk.appendChild(l);
      });
      bd.appendChild(lk);
    }
    s.appendChild(bd);
    document.body.appendChild(s);
  }

  /* ---------- the overlay (nothing playing, minimized player, or the Art tab) ---------- */
  function win(img, small, big, n, k) {
    var w = E('div', 'pkpv-win');
    if (img) w.style.backgroundImage = 'url("' + img + '")';
    var bk = E('button', 'pkpv-cb l');
    bk.type = 'button';
    bk.setAttribute('aria-label', 'Back');
    bk.innerHTML = IC.back;
    bk.onclick = back;
    var sh = E('button', 'pkpv-cb r');
    sh.type = 'button';
    sh.setAttribute('aria-label', 'Share ' + hood().n);
    sh.innerHTML = IC.share;
    sh.onclick = share;
    w.appendChild(bk);
    w.appendChild(sh);
    var c = E('div', 'pkpv-cap'),
      t = E('div');
    t.appendChild(E('small', '', small));
    t.appendChild(E('b', '', big));
    c.appendChild(t);
    if (n > 1) {
      var dd = E('div', 'pkpv-dots');
      for (var j = 0; j < Math.min(n, 6); j++) dd.appendChild(E('i', j === k ? 'on' : ''));
      c.appendChild(dd);
    }
    w.appendChild(c);
    return w;
  }
  function share() {
    var u = location.origin + location.pathname + '#/hood/' + S.id,
      t = hood().n + ' at Pickathon';
    try {
      if (navigator.share) return navigator.share({ title: t, url: u });
    } catch (e) {}
    try {
      navigator.clipboard.writeText(u);
    } catch (e) {}
  }
  function back() {
    if (S.b) {
      S.b = null;
      draw();
      return;
    }
    close();
  }
  function close() {
    if (el) el.hidden = true;
    var rd = document.querySelector('.pkpv-rd');
    if (rd) rd.remove();
  }
  function draw() {
    if (!el) return;
    var keep = el.scrollTop;
    el.textContent = '';
    var h = hood();
    if (S.tab === 'art') return drawArt(keep);
    var R = allRows(S.id),
      L = lineupsOf(R),
      cur = L.filter(function (x) {
        return x.l === S.chip;
      })[0];
    var img = (h.ph[0] || {}).i || '';
    if (cur && cur.i) img = cur.i;
    var y0 = (h.ph[0] || {}).y;
    el.appendChild(win(img, cur ? h.n + ' \u00b7 ' + cur.n : h.n + (y0 ? ' \u00b7 ' + y0 : ''), cur ? cur.n : h.t || h.n, cur ? 0 : Math.min(h.ph.length, 4), 0));
    var sh = E('div', 'pkpv-sh');
    sh.appendChild(head());
    sh.appendChild(bar(draw));
    if (h.hook) sh.appendChild(E('p', 'pkpv-hook', h.hook));
    if (L.length > 1) {
      sh.appendChild(E('div', 'pkpv-k', 'A day in the life · tap to filter'));
      var tl = E('div', 'pkpv-tiles');
      L.forEach(function (x) {
        var b = E('button', 'pkpv-tile');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(S.chip === x.l));
        var s = E('span');
        if (x.i) s.style.backgroundImage = 'url("' + x.i + '")';
        b.appendChild(s);
        b.appendChild(E('b', '', x.n));
        b.onclick = function () {
          S.chip = S.chip === x.l ? 'all' : x.l;
          draw();
        };
        tl.appendChild(b);
      });
      sh.appendChild(tl);
    }
    schedList(sh, false);
    el.appendChild(sh);
    el.scrollTop = keep;
  }
  function initials(s) {
    return String(s || '')
      .replace(/\(.*?\)/g, '')
      .split(/\s+/)
      .filter(function (w) {
        return /^[A-Z]/.test(w);
      })
      .slice(0, 2)
      .map(function (w) {
        return w[0];
      })
      .join('');
  }
  function team(b) {
    var T = [];
    String(b.de || '')
      .split(/,\s*(?![^()]*\))/)
      .forEach(function (x) {
        x = x.trim();
        if (!x) return;
        var m = x.match(/^(.*?)\s*\((.*)\)$/);
        T.push({ n: m ? m[1] : x, r: m ? m[2].replace(/^lead$/, 'Design lead').replace(/^./, function (c) { return c.toUpperCase(); }) : 'Design' });
      });
    String(b.bu || '')
      .split(/,\s*/)
      .forEach(function (x) {
        x = x.trim();
        if (x && !T.some(function (t) { return t.n === x; })) T.push({ n: x, r: 'Built it' });
      });
    if (b.sp) T.push({ n: b.sp.replace(/\s*\(.*\)$/, ''), r: 'Partner' + ((b.sp.match(/\((.*)\)/) || [])[1] ? ' · ' + b.sp.match(/\((.*)\)/)[1] : '') });
    return T;
  }
  function drawArt(keep) {
    var h = hood(),
      B = h.builds || [];
    if (S.b) return drawBuild(S.b);
    var top = (B.filter(function (b) { return b.ph && b.ph.length; })[0] || {}).ph;
    el.appendChild(win((top && top[0]) || (h.ph[0] || {}).i || '', h.n + ' · Art', 'Built new every year', 0, 0));
    var sh = E('div', 'pkpv-sh');
    sh.appendChild(head());
    sh.appendChild(bar(draw));
    var eps = E('div', 'pkpv-eps');
    B.forEach(function (b) {
      var j = E('button', 'pkpv-jr');
      j.type = 'button';
      var bd = E('span', 'bd');
      bd.style.backgroundImage = 'url("i/y' + b.y.slice(2) + '-circle.webp")';
      j.appendChild(bd);
      j.appendChild(E('span', 'yr', b.y));
      j.appendChild(E('span', 'en', b.n || h.n + ' ' + b.y));
      var by = [b.de, b.bu].filter(Boolean)[0];
      if (by) j.appendChild(E('span', 'by', by.replace(/\s*\([^)]*\)/g, '')));
      var bi = E('span', 'bi' + (b.ph && b.ph.length ? '' : ' none'));
      if (b.ph && b.ph.length) bi.style.backgroundImage = 'url("' + b.ph[0] + '")';
      else if (h.ic) {
        var im = E('img');
        im.src = h.ic;
        im.alt = '';
        bi.appendChild(im);
      }
      j.appendChild(bi);
      j.onclick = function () {
        S.b = b;
        S.bi = 0;
        draw();
        el.scrollTop = 0;
      };
      eps.appendChild(j);
    });
    sh.appendChild(eps);
    el.appendChild(sh);
    el.scrollTop = keep || 0;
  }
  function drawBuild(b) {
    var h = hood(),
      ph = b.ph && b.ph.length ? b.ph : [(h.ph[0] || {}).i || ''];
    var w = win(ph[S.bi % ph.length], h.n + ' · ' + b.y, b.n || h.n + ' ' + b.y, ph.length, S.bi % ph.length);
    w.style.height = 'min(110vw,560px)';
    w.style.maxHeight = 'none';
    w.style.position = 'relative';
    w.onclick = function (e) {
      if (e.target.closest('.pkpv-cb')) return;
      S.bi = (S.bi + 1) % ph.length;
      w.style.backgroundImage = 'url("' + ph[S.bi] + '")';
      var d = w.querySelectorAll('.pkpv-dots i');
      Array.prototype.forEach.call(d, function (x, k) {
        x.className = k === S.bi ? 'on' : '';
      });
    };
    el.appendChild(w);
    var sh = E('div', 'pkpv-sh'),
      bn = E('div', 'pkpv-bn');
    bn.appendChild(E('h3', '', h.n + ' ' + b.y));
    bn.appendChild(E('div', 's', b.n ? b.n : 'The ' + b.y + ' build'));
    if (b.d) bn.appendChild(E('p', '', b.d));
    var T = team(b);
    if (T.length) {
      bn.appendChild(E('div', 'k2', 'Who made it'));
      T.forEach(function (t) {
        var r = E('div', 'pkpv-tm');
        r.appendChild(E('span', 'av', initials(t.n) || '•'));
        var tx = E('div');
        tx.appendChild(E('b', '', t.n));
        tx.appendChild(E('em', '', t.r));
        r.appendChild(tx);
        bn.appendChild(r);
      });
    }
    if (b.pt) {
      bn.appendChild(E('div', 'k2', 'What happened next'));
      var ds = E('div', 'pkpv-ds');
      ds.appendChild(E('b', '', /^stays on the farm/i.test(b.pt) ? 'Stays on the farm' : 'Downstream'));
      ds.appendChild(E('span', '', b.pt.replace(/^Stays on the farm,\s*/i, '').replace(/^./, function (c) { return c.toUpperCase(); })));
      bn.appendChild(ds);
    }
    if (b.mu && b.mu.length) {
      bn.appendChild(E('div', 'k2', 'Music from ' + (/^The /.test(h.n) ? h.n : 'the ' + h.n) + ', ' + b.y));
      var m = E('button', 'pkpv-mus');
      m.type = 'button';
      var mp = E('span', 'p');
      if (b.mu[0].th) mp.style.backgroundImage = 'url("' + b.mu[0].th + '")';
      m.appendChild(mp);
      var mt = E('span');
      mt.appendChild(E('b', '', 'Play ' + h.n + ', ' + b.y));
      var names = [];
      b.mu.forEach(function (x) {
        if (names.indexOf(x.a) < 0) names.push(x.a);
      });
      mt.appendChild(E('small', '', b.mu.length + (b.mu.length === 1 ? ' video · ' : ' videos · ') + names.slice(0, 3).join(', ') + (names.length > 3 ? '…' : '')));
      m.appendChild(mt);
      m.onclick = function () {
        if (!window.__pkRadio) return;
        window.__pkRadio(b.mu.map(function (x) { return { u: x.u, a: x.a, s: x.s, y: x.y, th: x.th, vn: h.n }; }), h.n + ' ' + b.y, true, null, { key: 'placeyr:' + S.id + ':' + b.y, show: h.n, y: b.y, episodes: b.mu.length, seasons: 1, line: '', h: '', r: '', icon: h.ic, cover: '', chan: false, link: null }, 0);
        played = true;
      };
      bn.appendChild(m);
    }
    var cn = E('div', 'pkpv-cn');
    cn.appendChild(E('b', '', 'Build the next one'));
    cn.appendChild(E('span', '', 'Creative Neighborhoods designs and builds places like this, here and for good.'));
    var a = E('a', '', 'Build with us →');
    a.href = '#/build';
    a.onclick = close;
    cn.appendChild(a);
    bn.appendChild(cn);
    sh.appendChild(bn);
    el.appendChild(sh);
  }

  /* ---------- open ---------- */
  function open(id, o) {
    o = o || {};
    css();
    return load().then(function () {
      var d = D();
      if (!d) return false;
      var prev = S.id;
      S.id = id;
      S.tab = o.tab || (prev === id ? S.tab : 'sched');
      S.b = null;
      if (o.chip) S.chip = o.chip;
      else if (prev !== id && !o.keep) S.chip = S.chip || 'all';
      var R = allRows(id),
        Ds = daysOf(R);
      if (o.day) S.day = o.day;
      if (!Ds.some(function (x) { return x.id === S.day; })) S.day = Ds.length ? Ds[0].id : '';
      if (S.chip !== 'all' && !R.some(function (r) { return r.l === S.chip; })) S.chip = 'all';
      /* moving places while something plays: if that act also plays here, the card opens on its day and row, and this place becomes
         the queue without restarting the video; if not, it keeps its own queue in the bar */
      var n = now();
      if (n && n.open && n.q && /^place:/.test(n.key || '') && n.key !== 'place:' + id) {
        var mine = R.filter(function (r) {
          return r.u && r.n === n.q.a;
        })[0];
        if (mine) {
          S.day = mine.day;
          S.chip = 'all';
          var PL = viewRows().filter(function (r) { return r.u; }),
            at = PL.map(function (r) { return r.key; }).indexOf(mine.key);
          if (window.__pkRequeue && at >= 0) window.__pkRequeue(PL.map(qItem), at, ctx(false));
        }
      }
      if (!el) {
        el = E('div', 'pkpv');
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-modal', 'true');
        document.body.appendChild(el);
      }
      el.setAttribute('aria-label', hood().n);
      el.hidden = false;
      el.scrollTop = 0;
      draw();
      return true;
    });
  }
  window.__pkPlace = open;
  window.__pkPlaceClose = close;
  window.addEventListener('pk-vo-now', function () {
    played = true;
    if (el && !el.hidden && S.tab === 'sched') setTimeout(draw, 0);
  });
})();
