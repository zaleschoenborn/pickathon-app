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
    S = { id: '', tab: 'sched', day: '', chip: 'all', b: null, bi: 0, focus: '' },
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
        try { var BC9 = window.__pkBC || {}; Object.keys(j.hoods || {}).forEach(function (id) { var ac = (BC9[id] || {}).acov; if (!ac) return; (j.hoods[id].builds || []).forEach(function (b) { var v = ac[b.y]; if (!v) return; b.cover = v[0]; b.ph = [v[0]].concat((b.ph || []).filter(function (u) { return u !== v[0] && !/PHO-00(46376|21483|44149)/.test(u); })); }); }); } catch (e9) {}   /* Dec 19 (Zale 00:33): design_farm's eye-picked build photo leads each Art year (Photo Catalog asked to adopt); the wedding and the bridge are out */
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
      else if (k < 0 && ids.length && dt > ids[ids.length - 1]) dt = ids[ids.length - 1];   /* Dec 22: after midnight on the last night belongs to Sunday; those sets were dropped (Paddock 15 of 16, Courtyard 9 of 10) */
    }
    return dt;
  }
  function stagesOf(id, d) {
    return d.stages
      .filter(function (x) {
        return id === '*' ? !!(X && X.hoods[x.h]) : x.h === id;   /* '*' = every public place (the 2027 lineup's schedule in the player) */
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
        var hx = window.__pkSetHood ? window.__pkSetHood(s.id) : '';   /* Dec 22: where the set really was (Market DJs, Courtyard DJs and Wellness), when the feed's stage says otherwise */
        return hx ? (id === '*' ? !!(X && X.hoods[hx]) : hx === id) : st.indexOf(s.st) >= 0;
      })
      .map(function (s) {
        var a = d.artists[s.a] || {},
          gw = (a.gn || []).slice(0, 2).map(function (g) {
            return G[g] || g;
          });
        var stg = d.stages.filter(function (x) { return x.id === s.st; })[0] || {};
        return {
          pl: ((window.__pkSetHood && window.__pkSetHood(s.id) && X && (X.hoods[window.__pkSetHood(s.id)] || {}).n) || stg.n || ''),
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
  /* Dec 17 20:39 (Zale): a swipe on a Farm guide's photo stays in that place: more photos of the same place, guide and summer
     (Design: Farm's curated set first, then the place's gallery, then that year's build photos for Art). Loads the place data on first call. */
  window.__pkPlacePics = function (id, lk, y) {
    if (!X) { load(); return null; }
    var h = X.hoods[id] || {}, out = [], seen = {}, add = function (i, yy, po) { if (i && !seen[i] && (!y || String(yy) === String(y))) { seen[i] = 1; out.push({ i: i, y: yy, p: po || '' }); } };
    ((((window.pkplPlaceGal17 || {})[id]) || {})[lk] || []).forEach(function (x) { add(x.i, x.y, x.p); });
    (((h.gal || {})[lk]) || []).forEach(function (x) { add(x.i, x.y, x.po); });
    if (lk === 'art') (h.builds || []).forEach(function (b) { var av = ((((window.__pkBC || {})[id] || {}).acov || {})[b.y] || [])[0]; [av || b.cover].concat((b.ph || []).filter(function (u) { return !av || !/PHO-00(46376|21483|44149)/.test(u); })).forEach(function (i) { add(i, b.y, ''); }); });
    return out;
  };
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
    if (!document.querySelector('link[href="lx/fonts.css"]')) {   /* Dec 15: the display face, when the place opens before any lx page has */
      var fl = document.createElement('link');
      fl.rel = 'stylesheet';
      fl.href = 'lx/fonts.css';
      document.head.appendChild(fl);
    }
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
      /* guide slides: the photo fills the top of the window and fades to charcoal; the words sit on the fade, under the picture */
      '.pkpv-win.pkpv-gw{display:flex;flex-direction:column;height:auto!important;max-height:none!important;background:#2B2628}',
      '.pkpv-win.pkpv-gw .pkpv-gal{position:relative;inset:auto;flex:none;height:62vw;max-height:440px;-webkit-mask-image:linear-gradient(180deg,#000 74%,transparent);mask-image:linear-gradient(180deg,#000 74%,transparent)}',
      '.pkpv-win.pkpv-gw:after{background:linear-gradient(180deg,rgba(15,13,11,.35),rgba(15,13,11,0) 18%)}',
      '.pkpv-win.pkpv-gw .pkpv-cap{position:relative;left:auto;right:auto;bottom:auto;margin:-26px 16px 0;padding-bottom:14px}',
      '.pkpv-win.pkpv-gw .pkpv-cap small{font-size:12px;color:#C9C2B5;letter-spacing:.12em}',
      '.pkpv-win.pkpv-gw .pkpv-cap b:not(#pkz#pkz){font-size:26px!important;line-height:1.02!important;margin-top:6px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}',
      '.pkpv-win.pkpv-gw .pkpv-ln{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}',
      '.pkpv-ln{margin:8px 0 0;font:400 15px/1.35 ' + F + ';color:#E8E1D5;max-width:34em}',
      '.pkpv-band{margin:0;padding:4px 16px 12px;background:#2B2628;font:400 15px/1.4 ' + F + ';color:#C9C2B5}',
      '.pkpv-gr{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:6px 12px 12px;background:#2B2628}.pkpv-gr::-webkit-scrollbar{display:none}',
      '.pkpv-gi{flex:0 0 auto;min-width:64px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 2px;border:0;background:none;color:#F2EDE3;cursor:pointer}',
      '.pkpv-gi i{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:#1E1A1B;box-shadow:inset 0 0 0 1px rgba(242,237,227,.18)}',
      '.pkpv-gi svg{width:22px;height:22px}',
      '.pkpv-gi span{font:700 12.5px/1.1 ' + F + ';color:#C9C2B5;white-space:nowrap}',
      '.pkpv-gi.show i,.pkpv-gi.on i{box-shadow:0 0 0 2px #F2EDE3!important;background:#2B2628}.pkpv-gi.on span,.pkpv-gi.show span{color:#F2EDE3}',
      '.pkpv-dots{display:flex;gap:5px;margin-bottom:4px;flex:none}.pkpv-dots i{width:6px;height:6px;border-radius:50%;background:rgba(244,239,230,.4)}.pkpv-dots i.on{background:#F4EFE6}',
      '.pkpv-hd{display:flex;align-items:center;gap:12px;padding:16px 16px 6px;background:#2B2628}',
      '.pkpv-ps{padding:6px 0 10px;background:#2B2628}.pkpv-psh{display:flex;align-items:center;justify-content:space-between;padding:0 16px 8px}',
      '.pkpv-psh h3{margin:0;font:800 12px/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#C9C2B5}',
      '.pkpv-psa{min-height:44px;padding:0 4px;border:0;background:none;color:#F2EDE3;font:700 14px/1 system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
      '.pkpv-psr{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-left:16px;scrollbar-width:none;padding:0 16px 2px}.pkpv-psr::-webkit-scrollbar{display:none}',
      '.pkpv-pst{flex:0 0 min(62vw,240px);scroll-snap-align:start;display:flex;flex-direction:column;gap:3px;padding:0;border:0;background:none;color:#F2EDE3;text-align:left;cursor:pointer}',
      '.pkpv-pst .p{position:relative;display:block;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#1E1A1B}.pkpv-pst .p img{width:100%;height:100%;object-fit:cover;display:block}',
      '.pkpv-pst .r{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border:2.5px solid rgba(255,255,255,.95);border-radius:50%;background:rgba(21,17,15,.35)}',
      '.pkpv-pst .r:after{content:"";position:absolute;left:16px;top:12px;border-left:14px solid #fff;border-top:9px solid transparent;border-bottom:9px solid transparent}',
      '.pkpv-pst b{display:block;margin-top:4px;font:700 15px/1.2 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pkpv-pst small{font:500 13px/1.2 system-ui,sans-serif;color:#C9C2B5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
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
      '.pkpv .pkpv-pegs{position:sticky;top:calc(min(56.25vw,420px) + 49px);z-index:4}',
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
      '.pkpv-tmb{width:100%;background:none;border:0;border-bottom:1px solid #3F383A;color:inherit;text-align:left;cursor:pointer}.pkpv-tmb:after{content:"\u203a";margin-left:auto;font:400 26px/1 serif;color:#CFC9BC}',
      '.pkpv-jr .ln2{display:block;margin-top:4px;font:400 14px/1.35 ' + F + ';color:#CFC9BC}.pkpv-bl{font:600 17px/1.4 ' + F + '!important;color:#F2EDE3!important}',
      '.pkpv-ba{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.pkpv-ba>div{padding:12px;border:1px solid #3F383A;border-radius:10px}.pkpv-ba small{display:block;font:700 12px/1.2 ' + F + ';letter-spacing:.1em;text-transform:uppercase;color:#CFC9BC;margin-bottom:6px}.pkpv-ba b{font:700 15px/1.3 ' + F + '}',
      '.pkpv-st2{font:400 16px/1.5 ' + F + ';color:#E8E2D6}.pkpv-vy{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid #3F383A}.pkpv-vy b{flex:0 0 64px;font:700 14px/1.3 ' + F + ';color:#CFC9BC}.pkpv-vy span{font:400 15px/1.35 ' + F + '}',
      '.pkpv-tm .av{width:44px;height:44px;border-radius:50%;background:#352F31;border:1px solid #5A5254;display:grid;place-items:center;font:800 14px/1 ' + F + ';color:#F2CF62;flex:none}',
      '.pkpv-tm b{display:block;font:750 16px/1.2 ' + F + '}.pkpv-tm em{display:block;margin-top:3px;font:600 14px/1.2 ' + F + ';font-style:normal;color:#CFC9BC}',
      '.pkpv-ds{margin-top:10px;padding:12px;border-radius:12px;background:#352F31;border:1px solid #5A5254}.pkpv-ds b{display:block;font:750 16px/1.2 ' + F + '}.pkpv-ds span{display:block;margin-top:5px;font:500 14.5px/1.4 ' + F + ';color:#E8E2D5}',
      '.pkpv-mus{margin-top:10px;display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:12px;background:#352F31;border:1px solid #5A5254;color:inherit;text-align:left;cursor:pointer;font:inherit}',
      '.pkpv-mus span.p{width:72px;height:48px;border-radius:8px;background:#1E1A1B center/cover;flex:none}.pkpv-mus b{display:block;font:750 15px/1.2 ' + F + '}.pkpv-mus small{display:block;margin-top:3px;font:500 14px/1.3 ' + F + ';color:#CFC9BC}',
      '.pkpv-cn{margin-top:20px;padding:14px;border-radius:14px;border:1.5px solid rgba(242,207,98,.55)}.pkpv-cn b{display:block;font:400 19px/1.1 ' + P + ';letter-spacing:.03em;text-transform:uppercase}.pkpv-cn span{display:block;margin-top:6px;font:500 14.5px/1.4 ' + F + ';color:#E8E2D5}',
      '.pkpv-cn a{margin-top:14px;display:grid;place-items:center;height:46px;border-radius:999px;border:1.5px solid rgba(242,207,98,.75);font:800 14px/1 ' + F + ';letter-spacing:.05em;text-transform:uppercase;color:#F4EFE6;text-decoration:none}',
      /* Dec 14 13:20 (Zale A): the window is a gallery of the place over the years; swipe it */
      '.pkpv-gal{position:absolute;inset:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}',
      '.pkpv-gal::-webkit-scrollbar{display:none}.pkpv-sl{flex:0 0 100%;height:100%;scroll-snap-align:start}',
      '.pkpv-sl img{display:block;width:100%;height:100%;object-fit:cover}',
      '.pkpv-win.none{display:grid;place-items:center;background:#1E1A1B}.pkpv-win.none>img{width:92px;height:92px;object-fit:contain;opacity:.8}',
      /* (Zale B) a day in the life: experiences at this place at a time of day, each with a photo of it here */
      '.pkpv-tile{flex:0 0 160px}.pkpv-tile span{height:110px;background-position:center}',
      '.pkpv-tile span.none{display:grid;place-items:center;background:#1E1A1B;border:1px solid #5A5254}.pkpv-tile span.none img{width:44px;height:44px;opacity:.7}',
      '.pkpv-tile em{display:block;margin-top:5px;font:650 15px/1.25 ' + F + ';font-style:normal;color:#F4EFE6;white-space:normal}',
      /* (Zale C) an act with nothing to play: its photo full screen and its liner notes; whatever plays keeps playing in the dock */
      '.pkpv-st{position:fixed;inset:0;z-index:2147482800;background:#0F0D0B;color:#F4EFE6;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;font-family:' + F + '}',
      '.pkpv-st::-webkit-scrollbar{display:none}',
      '.pkpv-stw{position:sticky;top:0;height:min(118vw,62vh);background:#000;overflow:hidden}',
      '.pkpv-stw>img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 25%}',
      '.pkpv-stw:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(15,13,11,.35),rgba(15,13,11,0) 28%,rgba(15,13,11,0) 55%,rgba(15,13,11,.9));pointer-events:none}',
      '.pkpv-stw .pkpv-cap{bottom:40px}',
      '.pkpv-stn{position:relative;z-index:6;margin-top:-26px;min-height:62vh;padding:0 0 calc(130px + env(safe-area-inset-bottom,0px));background:#2B2628;border-radius:20px 20px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.45)}',
      '.pkpv-stn>i{display:block;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin:0 auto;border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72));position:relative;top:10px}',
      '.pkpv-stk{padding:24px 16px 6px}.pkpv-stk span{display:block;font:800 14px/1.2 ' + F + ';letter-spacing:.16em;text-transform:uppercase;color:#F2CF62}',
      '.pkpv-stk b{display:block;margin-top:4px;font:400 22px/1 ' + P + '!important;letter-spacing:.04em;text-transform:uppercase;color:#F2EDE3}',
      '.pkpv-stb p{margin:10px 16px 0;font:500 16px/1.5 ' + F + ';color:#E8E2D5}',
      /* inside the shared player: the context bar is the place's name and Schedule | Art */
      '.pk-vo-ph .pk-vo-cb.pl{display:block!important;padding:0!important;background:#2B2628!important;height:auto!important;min-height:0!important}',
      '.pk-vo-ph .pk-vo-cb.pl .pkpv-hd{padding:12px 16px 2px}',
      '.pk-vo-ph .pk-vo-cb.pl .pkpv-pegs{position:static!important}',
      ':where(html[data-has~="pv"]) body:not(.pkz.pkz) .pk-vo.pk-vo-dock:before{display:none!important}',
      '.pkpv-pegs button{flex:none!important;width:auto!important}',
      /* Dec 15 21:04 (one look with the Lineup page): named tabs with icons and a gold underline; the pick as a gold word; the date strip */
      '.pkpv-bar{gap:0!important;padding:0 16px!important;border-bottom:1px solid rgba(242,237,227,.14)}',
      '.pkpv-bar button{flex:1 1 0!important;display:flex!important;align-items:center;justify-content:center;gap:8px;height:48px!important;border:0!important;border-radius:0!important;background:none!important;color:rgba(242,237,227,.6)!important;font:400 17px/1 ' + P + '!important;letter-spacing:.06em;text-transform:uppercase;position:relative}',
      '.pkpv-bar button svg{width:18px;height:18px}',
      '.pkpv-bar button span{font:400 17px/1 ' + P + '!important;letter-spacing:.06em}',
      '.pkpv-bar button[aria-pressed=true]{color:#F2EDE3!important;background:none!important}',
      '.pkpv-bar button[aria-pressed=true] svg{stroke:#F2CF62}',
      '.pkpv-bar button[aria-pressed=true]:after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:3px;background:#F2CF62}',
      '.pkpv-pegs.pk2{display:block!important;padding:0!important;overflow:visible!important;border:0!important;background:#2B2628}',
      '.pkpv-pick{display:flex;align-items:center;gap:10px;padding:6px 16px}',
      '.pkpv-pegs.pk2 .chip{margin:0!important;height:44px!important;padding:0 1px!important;border:0!important;border-radius:0!important;background:none!important;color:#F2CF62!important;font:400 19px/1 ' + P + '!important;letter-spacing:.04em;text-transform:uppercase;gap:8px!important;position:relative}',
      '.pkpv-pegs.pk2 .chip:after{content:"";position:absolute;left:0;right:0;bottom:8px;height:2px;background:rgba(242,207,98,.5)}',
      '.pkpv-pegs.pk2 .chip span{font-size:12px;color:rgba(242,207,98,.85)}',
      '.pkpv-days{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));padding:0 16px;background:#221E20;border-top:1px solid rgba(242,237,227,.08);border-bottom:1px solid rgba(242,237,227,.1)}',
      '.pkpv-day{position:relative;min-height:58px;border:0!important;border-radius:0!important;background:none!important;color:rgba(242,237,227,.5)!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:0!important;width:auto!important}',
      '.pkpv-day small{font:700 14px/1 ' + F + '!important;letter-spacing:.12em;text-transform:uppercase}',
      '.pkpv-day b{font:400 22px/1 ' + P + '!important;letter-spacing:.02em;color:inherit}',
      '.pkpv-day[aria-pressed=true]{color:#F2EDE3!important}',
      '.pkpv-day[aria-pressed=true] small{color:#F2CF62}',
      '.pkpv-day[aria-pressed=true]:after{content:"";position:absolute;left:22%;right:22%;bottom:-1px;height:3px;background:#F2CF62}',
      '.pk-vo-ph .pk-vo-up.pkpv-in{display:block!important;background:#2B2628;padding:0 0 120px!important;margin:0!important}',
      '.pk-vo-ph .pk-vo-upw:has(.pkpv-in){background:#2B2628;margin:0!important;padding:0!important}',
      '.pk-vo-ph .pk-vo-upw:has(.pkpv-in) .pk-vo-upl{display:none!important}',
      /* Dec 15 (Zale, Briscoe): an act with nothing to play shows its photo exactly where and how big the player's video sits (16:9 under the
         status bar), and the liner notes scroll under it, locked below, like the player; they never pull up over the photo */
      '@media (max-width:1023px),(pointer:coarse){' +
        '.pkpv-st .pkpv-stw:not(#pkz#pkz){height:calc(56.25vw + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px);box-sizing:border-box;z-index:8;box-shadow:0 -80px 0 0 #000}' +
        '.pkpv-st .pkpv-stw:not(#pkz#pkz)>img{height:100%}.pkpv-st .pkpv-stw:not(#pkz#pkz) .pkpv-cap{bottom:14px}' +
        '.pkpv-st .pkpv-stn:not(#pkz#pkz){margin-top:0;border-radius:0;box-shadow:none}.pkpv-st .pkpv-stn:not(#pkz#pkz)>i{display:none}' +
      '}',
      /* Dec 14 (handoff item 1): desktop (a mouse, 1024px and wider) puts the window on the left, full height and sticky, and the place's
         sheet in a 520px column on the right that scrolls; touch tablets keep the phone layout in both orientations (rulebook) */
      '@media (min-width:1024px) and (pointer:fine){' +
        '.pkpv{display:grid;grid-template-columns:minmax(0,1fr) 520px;align-items:start}' +
        '.pkpv-win{grid-column:1;height:100vh;max-height:none}' +
        '.pkpv-sh{grid-column:2;min-height:100vh;border-left:1px solid #3F383A}' +
        '.pkpv .pkpv-bar{top:0}.pkpv .pkpv-pegs{top:49px}' +
        '.pkpv-cap{left:32px;right:32px;bottom:28px}.pkpv-cap b{font-size:34px!important}.pkpv-cb{top:20px}.pkpv-cb.l{left:20px}.pkpv-cb.r{right:20px}' +
        '.pkpv-st{display:grid;grid-template-columns:minmax(0,1fr) 520px;align-items:start}' +
        '.pkpv-stw{height:100vh}.pkpv-stw .pkpv-cap{bottom:28px}' +
        '.pkpv-stn{margin-top:0;border-radius:0;min-height:100vh;box-shadow:none;border-left:1px solid #3F383A}' +
      '}',
    ]
      .join('')
      .replace(/(^|\})(\.pkpv[\w-]*)/g, '$1$2:not(#pkz#pkz)');
    document.head.appendChild(c);
    var c17 = E('style');   /* Dec 17 03:08 (Zale): the place card in the guide-card style: photo hero, words on the photo, lineup buttons on its bottom edge, then the weekend */
    c17.id = 'pkpv-css17';
    c17.textContent = [
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz){background:#15110F!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win{height:min(58vh,520px)!important;min-height:340px!important;border-radius:24px 24px 0 0!important;overflow:hidden!important;background-color:#15110F!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win:before{content:"";position:absolute;left:0;right:0;top:0;height:120px;z-index:2;pointer-events:none;background:linear-gradient(to bottom,rgba(21,17,15,.7),rgba(21,17,15,0))}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cb{width:44px!important;height:44px!important;border-radius:50%!important;background:rgba(8,10,7,.62) padding-box!important;border:2px solid transparent!important;box-shadow:none!important;filter:drop-shadow(0 2px 8px rgba(0,0,0,.45));color:#F2EDE3!important;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:4!important}',
      '/* Dec 17 (Zale via Studio -480): phone schedule rows get more love: photo 42% of the row, time and lineup on it, name, style in gold, one line, balanced */ ',
      '@media (max-width:899px){html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar{display:grid!important;grid-template-columns:42% 1fr!important;column-gap:16px!important;align-items:center!important;padding:14px 16px!important;min-height:0!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .p{width:100%!important;height:auto!important;aspect-ratio:4/3!important;border-radius:14px!important;background-size:cover!important;background-position:center 30%!important;position:relative!important;overflow:hidden!important}',
      "html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .p:after{content:'';position:absolute;inset:45% 0 0 0;background:linear-gradient(to bottom,rgba(21,17,15,0),rgba(21,17,15,.78))}",
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .p b{position:absolute!important;left:10px!important;bottom:22px!important;z-index:1;font:800 17px/1 Bricolage Grotesque,system-ui,sans-serif!important;color:#F2EDE3!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .p em{position:absolute!important;left:10px!important;bottom:8px!important;z-index:1;font:800 11px/1 Bricolage Grotesque,system-ui,sans-serif!important;letter-spacing:.12em!important;color:#F2CF62!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .p i{position:absolute!important;z-index:1}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .tx{display:flex!important;flex-direction:column!important;gap:5px!important;min-width:0}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .tx b{font:800 19px/1.15 Bricolage Grotesque,system-ui,sans-serif!important;color:#F2EDE3!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .tx em{font:700 14px/1.2 Bricolage Grotesque,system-ui,sans-serif!important;color:#F2CF62!important;font-style:normal!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .tx small{font:400 14px/1.35 Bricolage Grotesque,system-ui,sans-serif!important;color:#CFC9BC!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}}',
      '/* Dec 17 15:32-15:47 (Zale via Studio -485): name on the day row, sliding underline, clear day starts, edge under the bar, play ring off faces */ ',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pegs{display:flex!important;align-items:center!important;box-shadow:0 1px 0 rgba(242,237,227,.12),0 12px 16px -10px rgba(0,0,0,.75)!important;padding:0 8px!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pn{display:none;align-items:center;gap:8px;flex:0 0 auto;padding:0 8px 0 6px;max-width:38%}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pn img{width:30px;height:30px;object-fit:contain}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pn b{font:400 17px/1.05 "Pickathon 2014",sans-serif;color:#F2EDE3;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pegs.pkpv-pg17 .pkpv-pn{display:flex}',
      /* Dec 18 13:46: the pinned day row is solid and leaves room at its ends for back and share (sitewide -498: they move into the bar) */
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pegs.pkpv-pg17{background:#1C1816!important;flex-wrap:wrap!important;z-index:9!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pegs.pkpv-pg17 .pkpv-pn{max-width:none!important;flex:1 0 100%!important;height:56px!important;justify-content:center!important;padding:0 60px!important;box-sizing:border-box!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pegs.pkpv-pg17 .pkpv-days{flex:1 0 100%!important}',
      /* Dec 17 20:52 (Zale): once the photo starts to shrink it has a finished bottom edge, and the buttons slide under it */
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win .pkpv-gal.pkpv-g17e{box-shadow:0 1px 0 rgba(242,237,227,.14),0 14px 18px -10px rgba(0,0,0,.8)!important;overflow-y:hidden}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gr{will-change:clip-path}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pegs .pkpv-days{position:relative!important;flex:1 1 auto!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pegs.pkpv-pg17 .pkpv-day{min-height:52px!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pegs.pkpv-pg17 .pkpv-day b{font-size:18px!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-pegs.pkpv-pg17 .pkpv-day small{font-size:12px!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-day[aria-pressed=true]:after{display:none!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ul{position:absolute;left:0;bottom:-1px;height:3px;background:#F2CF62;border-radius:2px;transition:transform .32s cubic-bezier(.2,.8,.2,1),width .32s cubic-bezier(.2,.8,.2,1);pointer-events:none}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-dh{display:flex!important;align-items:baseline!important;gap:12px!important;padding:26px 16px 12px!important;background:#1C1816!important;border-top:1px solid rgba(242,207,98,.35)!important;border-bottom:1px solid #3F383A!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-dh b{font:400 26px/1 "Pickathon 2014",sans-serif!important;letter-spacing:.03em!important;color:#F2CF62!important;text-transform:uppercase}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-dh span{font:600 15px/1.2 Bricolage Grotesque,system-ui,sans-serif!important;color:#CFC9BC!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .p i{left:50%!important;right:auto!important;top:50%!important;bottom:auto!important;margin:0!important;transform:translate(-50%,-50%)!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ar > .p{background-position:center 12%!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-ms{padding:6px 0 40px}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-msc{padding:18px 20px;border-bottom:1px solid #3F383A;display:flex;flex-direction:column;gap:6px}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-msc small{font:800 12px/1 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-msc b{font:700 18px/1.3 Bricolage Grotesque,system-ui,sans-serif;color:#F2EDE3}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-msc em{align-self:flex-start;font:700 12px/1 Bricolage Grotesque,system-ui,sans-serif;font-style:normal;color:#15110F;background:#F2CF62;border-radius:12px;padding:5px 9px}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-msc p{margin:0;font:400 15px/1.45 Bricolage Grotesque,system-ui,sans-serif;color:#CFC9BC}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cb svg{width:20px!important;height:20px!important;stroke:#F2EDE3!important;stroke-width:2.2!important}',   /* Zale 13:29: back and share always visible */
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap{left:0!important;right:0!important;bottom:0!important;padding:70px 20px 58px!important;background:linear-gradient(to bottom,rgba(21,17,15,0),rgba(21,17,15,.5) 45%,rgba(21,17,15,.7) 100%)!important;z-index:3}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap > div{display:grid!important;grid-template-columns:44px 1fr;column-gap:14px;align-items:center}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap small{grid-column:1 / -1;font:800 14px/1 Bricolage Grotesque,system-ui,sans-serif!important;letter-spacing:.14em!important;color:#F2EDE3!important;margin:0 0 8px!important;text-transform:none!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap .pkpv-emb{width:44px;height:44px;object-fit:contain;grid-column:1}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win .pkpv-cap > div > b{grid-column:2;font:400 30px/1 "Pickathon 2014",sans-serif!important;letter-spacing:.03em!important;text-transform:uppercase;color:#F2EDE3!important;padding-top:.14em;margin:0!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win .pkpv-cap > div:not(:has(.pkpv-emb)) > b{grid-column:1 / -1}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap .pkpv-ln{grid-column:1 / -1;font:400 16px/1.42 Bricolage Grotesque,system-ui,sans-serif!important;color:rgba(242,237,227,.92)!important;margin:10px 0 0!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap .pkpv-dots{display:none!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-sh{background:#15110F!important;margin-top:0!important;padding-top:0!important;border-radius:0!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gr{position:relative;z-index:5;margin:-50px 0 6px!important;padding:0 20px 12px!important;display:flex!important;gap:8px!important;overflow-x:auto;scrollbar-width:none;background:linear-gradient(to bottom,rgba(21,17,15,.6) 0,rgba(21,17,15,.85) 40px,#15110F 80px)!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gr::-webkit-scrollbar{display:none}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi{flex:0 0 74px!important;display:flex!important;flex-direction:column;align-items:center;gap:5px;padding:8px 2px 7px!important;border-radius:16px!important;border:1px solid rgba(242,237,227,.16)!important;background:rgba(21,17,15,.55)!important;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#F2EDE3!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi i{display:flex!important;align-items:center;justify-content:center;width:48px!important;height:48px!important;border-radius:50%!important;border:1.5px solid rgba(242,237,227,.85)!important;background:none!important;color:#F2EDE3!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi i svg{width:24px!important;height:24px!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi span{font:700 10.5px/1.1 Bricolage Grotesque,system-ui,sans-serif!important;letter-spacing:.04em!important;text-transform:uppercase;color:rgba(242,237,227,.62)!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi.on,html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi[aria-pressed=true]{border-color:rgba(242,237,227,.85)!important;background:rgba(242,237,227,.14)!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi.on i,html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi[aria-pressed=true] i{background:#F2EDE3!important;color:#15110F!important;border-color:#F2EDE3!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi.on span,html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi[aria-pressed=true] span{color:#F2EDE3!important}'
,
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win .pkpv-gal{position:absolute!important;inset:0!important;height:100%!important}','html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win .pkpv-sl{position:relative!important;inset:auto!important;height:100%!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win .pkpv-sl img{width:100%!important;height:100%!important;object-fit:cover!important}',
      'html.pkpl-pvh body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win{height:calc(55vh - 104px)!important;min-height:250px!important}',
      'html.pkpl-pvh body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap .pkpv-ln{display:none!important}',
      'html.pkpl-pvh body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap{padding-bottom:52px!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win.pkpv-gw{display:block!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win.pkpv-gw .pkpv-gal{-webkit-mask-image:none!important;mask-image:none!important;max-height:none!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win .pkpv-cap{position:absolute!important;margin:0!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win.pkpv-gw .pkpv-cap small{font-size:14px!important;color:#F2EDE3!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win .pkpv-cap > div > b{display:block!important;-webkit-line-clamp:unset!important;overflow:visible!important}',
      'html.pkpl-pvh body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap .pkpv-ln{display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:15px!important;margin-top:8px!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap{padding-bottom:66px!important}',
      'html.pkpl-pvh body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-cap{padding-bottom:62px!important}',
      'html.pkpl-pvh body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-win{height:calc(58vh - 96px)!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi.show{border-color:rgba(242,237,227,.85)!important;background:rgba(242,237,227,.14)!important}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi.show i{background:#F2EDE3!important;color:#15110F!important;border-color:#F2EDE3!important;transition:background .35s,color .35s}',
      'html body .pkpv:not(#pkz#pkz#pkz#pkz#pkz#pkz) .pkpv-gi.show span{color:#F2EDE3!important}'
    ].join('');
    document.head.appendChild(c17);

  }

  /* ---------- pieces ---------- */
  var IC = {
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>',
    share: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="share" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g></svg>',
    play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="#F4EFE6" aria-hidden="true"><g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>',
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
  /* Dec 15 (Zale 08:49, design_farm-206): a Past sets row under the place name, above Schedule and Art, on the half and full card.
     Single-song tiles (16:9, play ring, artist, then "year · song") picked by the Farm chat (window.__pkplPastSets(id)); a tap drops into
     that stage's Watch show at that year and song (__pkWatchShowPlay); See all opens the show at its newest year. */
  function pastSets() {
    var L = [];
    try { L = (window.__pkplPastSets && window.__pkplPastSets(S.id)) || []; } catch (e) {}
    if (!L.length) return null;
    var w = E('section', 'pkpv-ps'),
      hh = E('div', 'pkpv-psh');
    hh.appendChild(E('h3', '', 'Past sets'));
    var sa = E('button', 'ds-link pkpv-psa', 'See all');
    sa.type = 'button';
    sa.onclick = function (e) {
      e.stopPropagation();
      var y = L.map(function (t) { return String(t.y); }).sort().pop();
      if (window.__pkWatchShowPlay) window.__pkWatchShowPlay(L[0].show, y, '');
    };
    hh.appendChild(sa);
    w.appendChild(hh);
    var row = E('div', 'pkpv-psr');
    L.slice(0, 8).forEach(function (t) {
      var b = E('button', 'pkpv-pst');
      b.type = 'button';
      b.setAttribute('aria-label', 'Play ' + t.a + (t.s ? ', ' + t.s : '') + ', ' + t.y);
      var ph = E('span', 'p');
      if (t.th) { var im = E('img'); im.src = t.th; im.alt = ''; im.loading = 'lazy'; if (t.po) im.style.objectPosition = t.po; ph.appendChild(im); }
      ph.appendChild(E('i', 'r'));
      b.appendChild(ph);
      b.appendChild(E('b', '', t.a));
      b.appendChild(E('small', '', [t.y, t.s].filter(Boolean).join(' \u00b7 ')));
      b.onclick = function (e) {
        e.stopPropagation();
        if (window.__pkWatchShowPlay) window.__pkWatchShowPlay(t.show, t.y, t.u);
      };
      row.appendChild(b);
    });
    w.appendChild(row);
    return w;
  }
  /* Dec 15 17:26 (Zale; Design Studio -289 item 6, design_farm-241): the place card is the reverse of the guide card. The Schedule | Art
     tabs are retired; the picker is the place's guides as icons (stand-ins until Artwork's set), the one showing ringed in cream. Tapping
     one shows that guide here (its photos in the window, its sets or builds below); tapping it again goes back to everything. */
  var GIC = {
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    art: '<path d="M12 4 3 20h18z"/><path d="M12 10l-3.5 6h7z"/>',
    literary: '<path d="M4 5h11a3 3 0 0 1 3 3v11H7a3 3 0 0 1-3-3z"/><path d="M8 9h6M8 13h6"/>',
    djs: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/>',
    family: '<circle cx="8" cy="7" r="2.5"/><circle cx="16.5" cy="9.5" r="2"/><path d="M4 20v-4a4 4 0 0 1 8 0v4M13 20v-3a3.5 3.5 0 0 1 7 0v3"/>',
    food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 2-2.5 5-2.5 8h3V21"/>',
    drinks: '<g data-pki="drinks" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 4.5h12L16.5 20.5h-9z"/><path d="M6.5 10h11"/></g>',
    comedy: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5h.01M15 9.5h.01"/>',
    wellness: '<path d="M12 20c-5-2.5-7-6-7-10 3 0 5.5 1.5 7 4 1.5-2.5 4-4 7-4 0 4-2 7.5-7 10z"/>',
    craft: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.5 20 18M8 16.5 20 6"/>',
    mission: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',   /* Dec 17 (Studio -495): the guide's Mission icon, one icon everywhere */
    curation: '<path d="M4 11h16v2a8 8 0 0 1-16 0z"/><path d="M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>'
  };
  function guideList() {
    var h = hood(),
      L = lineupsOf(allRows(S.id)),
      out = [];
    L.forEach(function (x) {
      if (x.l === 'music') out.unshift({ k: 'music', n: x.n || 'Music' });
      else out.push({ k: x.l, n: x.n || GW[x.l] || x.l });
    });
    if ((h.builds || []).length) out.splice(out[0] && out[0].k === 'music' ? 1 : 0, 0, { k: 'art', n: 'Art' });
    if (window.__pkMission && window.__pkMission(S.id).length) out.splice(Math.min(out.length, out.some(function (x) { return x.k === 'art'; }) ? (out[0].k === 'music' ? 2 : 1) : 1), 0, { k: 'mission', n: 'Mission' });   /* Dec 17 18:20 (Zale): Mission beside Music and Art where the place has a hero story */
    return out;
  }
  function guideRow(onPick) {
    var G = guideList(),
      row = E('div', 'pkpv-gr');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'What is here');
    if (G.length < (PV17 ? 1 : 2)) return row;
    var cur = S.tab === 'art' ? 'art' : S.tab === 'mission' ? 'mission' : S.chip !== 'all' ? S.chip : '';
    G.forEach(function (g) {
      var b = E('button', 'pkpv-gi' + (g.k === cur ? ' on' : ''));
      b.type = 'button';
      b.setAttribute('data-g', g.k);
      b.setAttribute('aria-pressed', String(g.k === cur));
      b.innerHTML = '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (GIC[g.k] || GIC.music) + '</svg></i>';
      b.appendChild(E('span', '', g.n));
      b.onclick = function (e) {
        e.stopPropagation();
        onPick(g.k === cur ? '' : g.k);
      };
      row.appendChild(b);
    });
    return row;
  }
  function pickGuide(k) {
    S.b = null;
    if (k === 'art') {
      S.tab = 'art';
      S.chip = 'all';
    } else if (k === 'mission') {
      S.tab = 'mission';
      S.chip = 'all';
    } else {
      S.tab = 'sched';
      S.chip = k || 'all';
    }
    draw();
  }
  function band() {
    var h = hood();
    return h.hook ? E('p', 'pkpv-band', h.hook) : null;
  }
  function bar(onTab) {
    var b = E('div', 'pkpv-bar');
    b.setAttribute('role', 'tablist');
    [['sched', 'Schedule', '<g data-pki="schedule" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="12" cy="12" r="8.7"/><path d="M12 7v5.3l3.6 2"/></g>'], ['art', 'Art', '<path d="M4 20l6-11 4 7 2-3 4 7z"/><circle cx="16" cy="6" r="2"/>']].forEach(function (x) {
      var t = E('button', '');
      t.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' + x[2] + '</svg><span>' + x[1] + '</span>';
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
  /* Dec 15 21:04 (Zale: the sentence everywhere, places included): the pick reads as a gold word (EVERYTHING ▾ / DJS ✕) on its own line,
     and the days are the same date strip as the Lineup schedule (THU 5), heading the place's schedule. While 2026 stands in, 2027 dates. */
  function dnum(id) {
    try {
      var t = new Date(id + 'T12:00:00'),
        si = (window.__pkMode || {}).standin;
      if (si) {
        var k = [4, 5, 6, 0].indexOf(t.getDay());
        if (k >= 0) return 5 + k;
      }
      return t.getDate();
    } catch (e) {
      return '';
    }
  }
  function dayBtn(d, on, go) {
    var b = E('button', 'pkpv-day');
    b.type = 'button';
    b.appendChild(E('small', '', d.n));
    b.appendChild(E('b', '', String(dnum(d.id))));
    b.setAttribute('aria-pressed', String(!!on));
    b.setAttribute('aria-label', (d.f || d.n));
    b.onclick = function (e) {
      e.stopPropagation();
      go();
    };
    return b;
  }
  function pegs(rows, redraw) {
    var R = allRows(S.id),
      p = E('div', 'pkpv-pegs pk2'),
      pk = E('div', 'pkpv-pick'),
      dy = E('div', 'pkpv-days');
    daysOf(R).forEach(function (d) {
      dy.appendChild(dayBtn(d, d.id === S.day, function () {
        S.day = d.id;
        redraw();
      }));
    });
    if (false) {
      var b = E('button', '', d.n);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(d.id === S.day));
    }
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
    pk.appendChild(c);
    /* Dec 15: the guide icons now pick what to see; the "Everything ▾" word stays only where a place has no guide row */
    if (guideList().length < 2) p.appendChild(pk);
    p.appendChild(dy);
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
    if (r.key) b.setAttribute('data-k', r.key);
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
    if (!inPlayer) return schedAll(host, redraw);   /* Dec 15 (Zale 23:17): the place calendar runs Thu to Sun as one scroll */
    var cur = (LUN[S.chip] || '') && S.chip !== 'all' ? LUN[S.chip] : '';
    var dh = E('div', 'pkpv-dh');
    dh.appendChild(E('b', '', (D().days.filter(function (d) { return d.id === S.day; })[0] || {}).f ? (D().days.filter(function (d) { return d.id === S.day; })[0].f || '').split(',')[0] : ''));
    dh.appendChild(E('span', '', (cur ? cur + ' · ' : '') + span(rows)));
    host.appendChild(dh);
    var PL = rows.slice();   /* every act is an episode; one with no video plays as its still (auto-advance passes it) */
    rows.forEach(function (r) {
      var on = !!nm && r.n === nm;
      var b = rowEl(r, on);
      b.onclick = function (e) {
        e.stopPropagation();
        /* Dec 14 13:20 (Zale C): tapping ANY act opens it in the shared player full screen with its liner notes pulled up */
        if (inPlayer && P) {
          var k = -1;
          P.Q.forEach(function (q, x) {
            if (q._k === r.key) k = x;
          });
          if (k >= 0) {
            P.go(k);
            setTimeout(function () {
              if (window.__pkLinerOpen) window.__pkLinerOpen();
            }, 700);
            return;
          }
        }
        playFrom(PL, PL.indexOf(r), true);
      };
      host.appendChild(b);
      if (S.focus && r.key === S.focus) {
        S.focus = '';
        setTimeout(function () {
          try {
            b.scrollIntoView({ block: 'center' });
          } catch (e) {}
        }, 60);
      }
    });
    if (!rows.length) host.appendChild(E('p', 'pkpv-hook', 'Nothing here on this day.'));
  }
  /* Dec 15 (Zale 23:17, design_farm-248): one scroll through the weekend. Each day has its header; the day pegs follow the scroll and a tap
     on a peg glides to that day. Same as the Lineup's one-weekend schedule. */
  function schedAll(host, redraw) {
    var R = allRows(S.id), D9 = daysOf(R), nm = nowName(), cur = (LUN[S.chip] || '') && S.chip !== 'all' ? LUN[S.chip] : '';
    var pg = pegs([], redraw), heads = [];
    host.appendChild(pg);
    if (PV17) {   /* Dec 17 15:32-15:47 (Zale): the place name rides on the day row once the title fades; the gold underline slides between days */
      var h17 = hood(), pn = E('div', 'pkpv-pn');
      if (h17.ic) { var pi = E('img'); pi.alt = ''; pi.src = h17.ic; pn.appendChild(pi); }
      pn.appendChild(E('b', '', plWhat(h17.n, 0)));
      pg.insertBefore(pn, pg.firstChild);
      var dys = pg.querySelector('.pkpv-days');
      if (dys) { var ul = E('i', 'pkpv-ul'); dys.appendChild(ul); setTimeout(function () { var on0 = dys.querySelector('button[aria-pressed=true]'); if (on0) { ul.style.width = (on0.offsetWidth * 0.56) + 'px'; ul.style.transform = 'translateX(' + (on0.offsetLeft + on0.offsetWidth * 0.22) + 'px)'; } }, 0); }
    }
    var btns = function () { return Array.prototype.slice.call(pg.querySelectorAll('.pkpv-days button')); };
    var scroller = function () { var n = host; while (n && n !== document.body) { var o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 2) return n; n = n.parentElement; } return document.scrollingElement; };
    var mark = function (id) { S.day = id; var ix = D9.map(function (d) { return d.id; }).indexOf(id); btns().forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === ix)); b.classList.toggle('on', i === ix); }); var ul = pg.querySelector('.pkpv-ul'), bb = btns()[ix]; if (ul && bb) { ul.style.width = (bb.offsetWidth * 0.56) + 'px'; ul.style.transform = 'translateX(' + (bb.offsetLeft + bb.offsetWidth * 0.22) + 'px)'; } };
    btns().forEach(function (b, i) { b.onclick = function (e) { e.stopPropagation(); var hd = heads[i]; if (!hd) return; var sc = scroller(), top = hd.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - pg.offsetHeight - 4; try { sc.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); } catch (x) { sc.scrollTop = top; } mark(D9[i].id); }; });
    var PL = [];
    D9.forEach(function (d) {
      var rows = R.filter(function (r) { return r.day === d.id && (S.chip === 'all' || r.l === S.chip); });
      var dh = E('div', 'pkpv-dh');
      dh.setAttribute('data-day', d.id);
      dh.appendChild(E('b', '', (d.f || d.n || '').split(',')[0]));
      dh.appendChild(E('span', '', (cur ? cur + ' · ' : '') + (rows.length ? span(rows) : 'Nothing here this day')));
      host.appendChild(dh);
      heads.push(dh);
      rows.forEach(function (r) {
        PL.push(r);
        var b = rowEl(r, !!nm && r.n === nm);
        b.onclick = function (e) { e.stopPropagation(); playFrom(PL, PL.indexOf(r), true); };
        host.appendChild(b);
        if (S.focus && r.key === S.focus) { S.focus = ''; setTimeout(function () { try { b.scrollIntoView({ block: 'center' }); } catch (x) {} }, 60); }
      });
    });
    setTimeout(function () {
      var sc = scroller(); if (!sc) return;
      var ix = D9.map(function (d) { return d.id; }).indexOf(S.day);
      if (ix > 0 && heads[ix]) { var top = heads[ix].getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - pg.offsetHeight - 4; sc.scrollTop = Math.max(0, top); }
      var on = function () { if (!host.isConnected) return sc.removeEventListener('scroll', on); var lim = pg.getBoundingClientRect().bottom + 140, k = 0; heads.forEach(function (h, i) { if (h.getBoundingClientRect().top <= lim) k = i; }); if (D9[k] && D9[k].id !== S.day) mark(D9[k].id); };
      sc.addEventListener('scroll', on, { passive: true });
      if (ix >= 0) mark(S.day);
    }, 80);
  }
  function qItem(r) {
    var h = hood();
    /* Dec 15 (design_farm-208, design_studio-247): an act with nothing to play is a still in the same player, not the old pinned page */
    if (!r.u) return { still: true, a: r.n, s: '', c: r.n, k: null, y: '', th: r.i, ep: 0, vn: h.n, _k: r.key, kick: h.n + ' \u00b7 ' + dayName(r.day) + ' ' + r.t };
    return { u: r.u, a: r.n, s: h.n + ' \u00b7 ' + dayName(r.day) + ' ' + r.t, c: r.n + ' · ' + h.n + ' · ' + dayName(r.day) + ' ' + r.t, k: null, y: '', th: r.i, ep: 0, vn: h.n, _k: r.key };
  }
  function ctx(cue, r, lin) {
    var h = hood();
    var c = { key: 'place:' + S.id, show: h.n, y: '', episodes: 0, seasons: 1, line: '', h: '', r: '', icon: h.ic, cover: '', chan: false, link: null, place: API };
    if (lin) c.openLiner = true;
    if (cue && r) {
      c.cue = true;
      c.hero = r.i;
      c.kick = h.n + ' · ' + dayName(r.day) + ' ' + r.t;
      c.show = r.n;
    }
    return c;
  }
  /* Dec 18 17:09-17:25 (Zale; Studio -593 inline mode): the place card IS the player on the phone. The video takes the top of the card,
     the one bar pins under it with play/pause, the schedule stays below as the episode list, the playing set lit. Full height goes to the
     very top while something plays; half and bar-only keep it going. */
  var IN = { sig: '', L: [] };
  function galWrap(g) {   /* Dec 18 23:58 (Zale): swiping past the last photo goes round to the first, and back from the first to the last */
    if (!g || g.__wrap) return; g.__wrap = 1; var x0 = 0, y0 = 0, at = 0;
    g.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; at = g.scrollLeft; }, { passive: true });
    g.addEventListener('touchend', function (e) { var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; if (Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx)) return;
      var max = g.scrollWidth - g.clientWidth; if (max < 4) return;
      if (dx < 0 && at >= max - 4) g.scrollTo({ left: 0, behavior: 'smooth' }); else if (dx > 0 && at <= 4) g.scrollTo({ left: max, behavior: 'smooth' }); }, { passive: true });
  }
  function inVW() { return Math.round(Math.min(el ? el.clientWidth : innerWidth, 900) * 9 / 16); }
  function inPegs() { var pg = el && el.querySelector('.pkpv-pegs'); if (!pg) return; if (el.classList.contains('pkpv-play')) pg.style.setProperty('top', (inVW() + 72) + 'px', 'important'); else pg.style.setProperty('top', '72px', 'important'); }
  function inBar(paused) { var pp = el && el.querySelector('.pkpv-hdl .pp'); if (!pp) return; pp.hidden = false; pp.style.removeProperty('display'); pp.setAttribute('aria-label', paused ? 'Play' : 'Pause'); pp.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (paused ? '<g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g>' : '<g data-pki="pause_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></g>') + '</svg>'; }
  function inState(st) {
    if (!el) return;
    if (!st) { inEnd(); return; }
    IN.st = st;
    var k = (IN.L[st.i] || {})._k || '';
    Array.prototype.forEach.call(el.querySelectorAll('.pkpv-ar'), function (x) { x.classList.toggle('on', !!k && x.getAttribute('data-k') === k); });
    inBar(!!st.paused);
  }
  function inEnd() {
    if (el) { el.classList.remove('pkpv-play'); Array.prototype.forEach.call(el.querySelectorAll('.pkpv-ar.on'), function (x) { x.classList.remove('on'); }); }
    document.documentElement.classList.remove('pkpl-pvplay'); IN.sig = ''; inPegs();
    var pp = el && el.querySelector('.pkpv-hdl .pp'); if (pp) pp.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>';
  }
  window.__pkPlaceInlineStop = function () { try { if (window.__pkInline && window.__pkInline.on()) window.__pkInline.stop(); } catch (e) {} inEnd(); };
  function inVh() { var vh = el.querySelector('.pkpv-vh'); if (!vh) { vh = E('div', 'pkpv-vh'); vh.innerHTML = '<i class="g" aria-hidden="true"></i>'; var hd = el.querySelector('.pkpv-hdl'); el.insertBefore(vh, hd || el.firstChild); } return vh; }
  function inGrab() {   /* the handle on the video's top edge: the video frame sits above the card, so the grab strip lives above both */
    var g = document.querySelector('.pkpv-grab');
    if (!g) {
      g = document.createElement('div'); g.className = 'pkpv-grab'; g.innerHTML = '<i aria-hidden="true"></i>';
      [['x', 'Close, back to the guide', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg>', '.pkpv-cb.l'], ['s', 'Share', IC.share, '.pkpv-cb.r']].forEach(function (q) {   /* Studio -578 #2: X and share stay on the video's corner */
        var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'pkpv-gb ' + q[0]; bt.setAttribute('aria-label', q[1]); bt.innerHTML = q[2];
        bt.onclick = function (e) { e.preventDefault(); e.stopPropagation(); var t = el && el.querySelector(q[3]); if (t) t.click(); }; g.appendChild(bt); });
      document.body.appendChild(g); }
    var tick = function () {
      var vh = el && el.querySelector('.pkpv-vh'), on = !!(vh && el.classList.contains('pkpv-play') && vh.offsetHeight > 40 && !el.hidden);
      g.style.display = on ? 'block' : 'none';
      if (on) { var r = vh.getBoundingClientRect(); g.style.top = r.top + 'px'; g.style.left = r.left + 'px'; g.style.width = r.width + 'px'; }
      if (IN.sig) requestAnimationFrame(tick); else g.style.display = 'none';
    };
    if (!g._run || !IN.sig) { g._run = 1; requestAnimationFrame(tick); }
  }
  function inKeep() {   /* a redraw of the card keeps the player: the video spot, the class, the lit row and the bar's play/pause */
    if (!el || !IN.sig || !(window.__pkInline && window.__pkInline.on())) return;
    el.classList.add('pkpv-play'); var vh = inVh(); if (window.__pkInline._h !== vh) { window.__pkInline._h = vh; window.__pkInline.host(vh); }
    setTimeout(function () { inPegs(); if (IN.st) inState(IN.st); }, 0);
  }
  function inlinePlay(PL, i0, lin) {
    var vh = inVh();
    var L = PL.map(qItem), sig = L.map(function (x) { return x._k || x.u; }).join('|');
    el.classList.add('pkpv-play'); document.documentElement.classList.add('pkpl-pvplay');
    if (window.__pkInline && window.__pkInline.on() && IN.sig === sig) window.__pkInline.go(i0);
    else { IN.sig = sig; if (window.__pkInline) window.__pkInline._h = vh; window.__pkRadioInline(vh, L, plWhat('', 0), true, null, ctx(false, PL[i0], lin), i0, { onState: inState, barBottom: 0 }); }
    IN.L = L; el.scrollTop = 0; inPegs(); inGrab();
    if (window.__pkPvTall) window.__pkPvTall();
  }
  /* Next follows the list the person started from: the playable acts of this place, day and lineup, in schedule order, wrapping */
  function playFrom(PL, i0, lin) {
    if (!window.__pkRadio || i0 < 0) return;
    if (window.innerWidth < 900 && window.__pkRadioInline && el && PL[i0] && PL[i0].u) { inlinePlay(PL, i0, lin); played = true; return; }   /* Dec 18 17:09 (Zale): on the phone the place card becomes the player; you never leave the Farm */
    var cue = !played && !(now() || {}).open && !!(PL[i0] && PL[i0].u);   /* a still never gets the play-ring cue */
    window.__pkRadio(PL.map(qItem), hood().n, true, null, ctx(cue, PL[i0], lin), i0);
    played = true;
    /* Dec 15 (smoothness pass): the place card stays under the player. Hiding it made the Farm page step back in history, which popped
       the player's own step and closed the video as it opened; now Back (or pulling the video down) lands on the same place card. */
  }
  var API = {
    bar: function (cb) {
      API._cb = cb;
      cb.textContent = '';
      cb.appendChild(head());
      cb.appendChild(
        guideRow(function (k) {
          if (k === 'art') {
            if (window.__pkDock) window.__pkDock(true);
            open(S.id, { tab: 'art' });
            return;
          }
          S.chip = k || 'all';
          relist();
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
  /* Dec 14 13:20 (Zale C): an act with nothing to play opens like any act: its photo full screen (no play button) and the same liner notes
     as the Lineup page, pulled up. Whatever plays keeps playing in the dock. Back returns to where the tap came from. */
  /* Dec 15 21:43 (Zale: "Liner-notes pop-up: design_lineup_watch's version for the Farm and desktop", then "Merge and switch the Farm"):
     an act tapped here opens the site's one liner-notes pop-up (window.__pkShelf in 0730): the drawer on a phone, the 440px column on
     desktop. Whatever plays keeps playing. A "When and where" row moves this place to that day and row, or the page that opened it decides
     (r.jump). An act with no notes keeps the old picture-and-bio pop-up below. Edited by design_lineup_watch at Zale's ask; design_farm told. */
  function still(r, fromPlayer, tries) {
    if (window.__pkShelf) {
      var onSet = function (dn, t0, sn) {
        if (r.jump) return r.jump(dn, t0, sn);
        var d = D(),
          day = (d.days.filter(function (x) { return x.n === dn; })[0] || {}).id,
          st = (d.stages.filter(function (x) { return x.n === sn; })[0] || {}).h;
        if (fromPlayer && window.__pkDock) window.__pkDock(true);
        if (st) open(st, { day: day, keep: 1, focus: r.key, chip: 'all' });
      };
      window.__pkShelf(r.n, { img: r.i || '', onSet: onSet }).then(function (ok) {
        if (ok === true) return;
        if (ok === 'wait' && (tries || 0) < 4) return setTimeout(function () { still(r, fromPlayer, (tries || 0) + 1); }, 600);
        stillOld(r, fromPlayer);
      }, function () { stillOld(r, fromPlayer); });
      return;
    }
    stillOld(r, fromPlayer);
  }
  function stillOld(r, fromPlayer) {
    css();
    var n = now();
    if (n && n.open && !n.dock && window.__pkDock) window.__pkDock(true);
    var old = document.querySelector('.pkpv-st');
    if (old) old.remove();
    var s = E('div', 'pkpv-st');
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-modal', 'true');
    s.setAttribute('aria-label', r.n);
    var w = E('div', 'pkpv-stw');
    if (r.i) {
      var im = E('img');
      im.alt = '';
      im.src = r.i;
      w.appendChild(im);
    } else w.classList.add('none');
    var bk = E('button', 'pkpv-cb l');
    bk.type = 'button';
    bk.setAttribute('aria-label', 'Back');
    bk.innerHTML = IC.back;
    var shut = function () {
      s.remove();
      if (fromPlayer && window.__pkDock) window.__pkDock(false);
    };
    bk.onclick = shut;
    var sh = E('button', 'pkpv-cb r');
    sh.type = 'button';
    sh.setAttribute('aria-label', 'Share ' + r.n);
    sh.innerHTML = IC.share;
    sh.onclick = function () {
      var u = location.origin + location.pathname + '#/artist/' + r.n.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      try {
        if (navigator.share) return navigator.share({ title: r.n + ' at Pickathon', url: u }).catch(function () {});
      } catch (e) {}
      try {
        navigator.clipboard.writeText(u);
      } catch (e) {}
    };
    w.appendChild(bk);
    w.appendChild(sh);
    var c = E('div', 'pkpv-cap'),
      t = E('div');
    t.appendChild(E('small', '', r.kick != null ? r.kick : hood().n + ' \u00b7 ' + dayName(r.day) + ' ' + r.t));
    t.appendChild(E('b', '', r.n));
    c.appendChild(t);
    w.appendChild(c);
    s.appendChild(w);
    var ln = E('div', 'pkpv-stn');
    ln.appendChild(E('i'));
    var k = E('div', 'pkpv-stk');
    k.appendChild(E('span', '', 'Liner notes'));
    k.appendChild(E('b', '', r.n));
    ln.appendChild(k);
    var host = E('div', 'pkpv-stb');
    ln.appendChild(host);
    s.appendChild(ln);
    document.body.appendChild(s);
    /* "When and where" inside the notes: a set here moves this place to that day and row; a set elsewhere opens that place */
    host.addEventListener(
      'click',
      function (e) {
        var path = e.composedPath ? e.composedPath() : [],
          jr = null;
        path.some(function (x) {
          if (x && x.classList && x.classList.contains('ap2-pr')) return (jr = x);
        });
        if (!jr) return;
        e.preventDefault();
        e.stopPropagation();
        if (r.jump) {   /* opened from another page (the Lineup schedule): that page decides where a set takes you */
          s.remove();
          return r.jump(jr.getAttribute('data-sday'), jr.getAttribute('data-sstart'), jr.getAttribute('data-sstage'));
        }
        var d = D(),
          day = (d.days.filter(function (x) { return x.n === jr.getAttribute('data-sday'); })[0] || {}).id,
          st = (d.stages.filter(function (x) { return x.n === jr.getAttribute('data-sstage'); })[0] || {}).h;
        s.remove();
        if (fromPlayer && window.__pkDock) window.__pkDock(true);
        if (st) open(st, { day: day, keep: 1, focus: r.key, chip: 'all' });
      },
      true
    );
    var bio = function () {
      if (r.pa) return paPaint(host, r.pa);
      var a = (D().artists || {})[r.ak] || {};
      [a.ol].concat(a.bf || (a.b ? [a.b] : [])).forEach(function (x) {
        if (x && !/^\S+\.(com|info|org)|Instagram|Facebook/.test(x)) host.appendChild(E('p', '', x));
      });
    };
    var paint = function (tries) {
      if (!window.__pkLiner) return bio();
      window.__pkLiner(r.n, host).then(
        function (ok) {
          if (ok === 'wait' && tries < 4) return setTimeout(function () { paint(tries + 1); }, 600);
          if (ok !== true) bio();
        },
        bio
      );
    };
    paint(0);
  }

  /* ---------- the overlay (nothing playing, minimized player, or the Art tab) ---------- */
  function win(img, small, big, n, k) {
    var w = E('div', 'pkpv-win');
    if (img) w.style.backgroundImage = 'url("' + img + '")';
    var bk = E('button', 'pkpv-cb l');
    bk.type = 'button';
    bk.setAttribute('aria-label', 'Close, back to the guide');
    bk.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg>';   /* Dec 19 00:49 (Zale, Studio -620): a layer closes with an X top left on every size; never an arrow and an X together */   /* Dec 18 16:13 (Zale): inside the Farm an X steps back to the guide; the map's own back arrow leaves the Farm */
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
    if (window.__pkPlaceInlineStop) window.__pkPlaceInlineStop();
    if (el) el.hidden = true;
    var rd = document.querySelector('.pkpv-st');
    if (rd) rd.remove();
  }
  /* Dec 14 13:20 (Zale A): with nothing playing, the window is a gallery of this place over the years for the picked choice. Everything:
     the builds (Art) and Music first, year by year, newest first, then the place's other lineups. Never an act's press photo. Photos are
     STAND-IN picks from Photo Catalog's tags (place27.py gal) until Design: Farm sends its picks per place and kind. */
  var GW = { art: 'The build', music: 'Music', djs: 'DJs', literary: 'Readings', wellness: 'Wellness', family: 'Family', comedy: 'Comedy', food: 'Food', curation: 'Curation', craft: 'Craft' };
  function gallery(L) {
    var h = hood(),
      g = h.gal || {},
      tag = function (x, k) {
        return { i: x.i, y: x.y, n: x.n || '', po: x.po || '', k: k };
      };
    if (S.chip !== 'all' && !(((window.pkplPlaceGal17 || {})[S.id] || {})[S.chip] || []).length) {
      var one = (g[S.chip] || []).map(function (x) {
        return tag(x, S.chip);
      });
      if (one.length) return one;
    }
    /* the place's guides, one slide each (newest first): label "<Guide> at <Place> · year", the example as the big line, what that guide is
       like here as the short line. Copy Review's slide lines replace these stand-ins when they land (window.pkplPlaceWords[id][guide]). */
    var W = ((window.pkplPlaceWords || {})[S.id]) || {},
      XT = {},
      R0 = allRows(S.id);
    try {
      tiles(R0, lineupsOf(R0)).forEach(function (o) { XT[o.l] = o; });
    } catch (e) {}
    var first = function (s0) { return String(s0 || '').split(/(?<=[.!?])\s/)[0]; };
    var slides = [];
    guideList().forEach(function (gd) {
      var w0 = W[gd.k] || {}, sl = null;
      if (gd.k === 'art') {
        var b = (h.builds || []).filter(function (x) { return x.cover || (x.ph || []).length; })[0];
        if (w0.i) { var bY = (h.builds || []).filter(function (x) { return String(x.y) === String(w0.y); })[0] || {}; sl = { i: w0.i, y: w0.y, po: w0.p || '', k: 'art', big: w0.big || bY.n || '', line: w0.line || first(bY.d) }; }   /* Dec 15 (design_farm): the build photo the Art guide shows for this place (Photos' pick), never a crowd shot */
        else if (b) sl = { i: b.cover || b.ph[0], y: b.y, po: '', k: 'art', big: w0.big || b.n || '', line: w0.line || first(b.d) };
      } else {
        var ph = (g[gd.k] || []).slice().sort(function (a, c) { return String(c.y).localeCompare(String(a.y)); })[0];
        if (w0.i) sl = { i: w0.i, y: w0.y, po: w0.p || '', k: gd.k, big: w0.big || gd.n, line: w0.line || '' };   /* the guide's own slide for this place */
        else if (ph) sl = { i: ph.i, y: ph.y, po: ph.po || '', k: gd.k, big: w0.big || (XT[gd.k] || {}).t || gd.n, line: w0.line || (XT[gd.k] || {}).k || '' };
      }
      if (sl) { sl.lab = (gd.k === 'art' ? 'Art' : gd.n) + ' at ' + (/^the /i.test(h.n) ? h.n : 'The ' + h.n) + (sl.y ? ' \u00b7 ' + sl.y : ''); slides.push(sl); }
    });
    /* Dec 17 (Zale): opened from the map, show breadth first: one photo per lineup, then a second lap with each lineup's next photo,
       up to five laps; a thin lineup (Food, Drinks) drops out of later laps. Laps 2-5 come only from Design: Farm's curated gallery. */
    var G17 = (window.pkplPlaceGal17 || {})[S.id] || {};
    if (S.chip === 'all' && S.tab !== 'art' && (slides.length > 1 || (slides.length && Object.keys(G17).length))) {
      var u17 = {}, q17 = {}, lap1 = slides.slice();
      lap1.forEach(function (s0) { var L0 = (G17[s0.k] || [])[0]; if (L0 && L0.lead) { s0.i = L0.i; s0.y = L0.y || s0.y; s0.po = L0.p || ''; s0.who = L0.who || ''; } u17[s0.i] = 1; });   /* a curated lead replaces the stand-in first photo */
      lap1.forEach(function (s0) { q17[s0.k] = (G17[s0.k] || []).filter(function (x) { return x.i && !u17[x.i]; }); });
      for (var lp = 1; lp < 5; lp++) lap1.forEach(function (s0) { var x = q17[s0.k].shift(); if (x) { u17[x.i] = 1; slides.push({ i: x.i, y: x.y, who: x.who || '', po: x.p || '', k: s0.k, big: s0.big, line: s0.line, lab: s0.lab.replace(/ \u00b7 \d{4}$/, '') + (x.y ? ' \u00b7 ' + x.y : '') }); } });
      return slides;
    }
    var c17 = S.tab === 'art' ? 'art' : S.chip;
    if (c17 !== 'all' && (G17[c17] || []).length) {   /* opened from a guide: that lineup's own photos, its guide slide first */
      var f17 = slides.filter(function (s0) { return s0.k === c17; })[0], o17 = f17 ? [f17] : []; if (f17 && !f17.who) { var w17 = G17[c17].filter(function (x) { return x.i === f17.i; })[0]; if (w17) f17.who = w17.who || ''; }
      G17[c17].forEach(function (x) { if (!f17 || x.i !== f17.i) o17.push({ i: x.i, y: x.y, who: x.who || '', po: x.p || '', k: c17, big: f17 ? f17.big : '', line: f17 ? f17.line : '' }); });
      return o17.slice(0, 5);
    }
    var Y = {},
      out = [];
    (h.builds || []).forEach(function (b) {
      var p =
        ((((window.__pkBC || {})[S.id] || {}).acov || {})[b.y] || [])[0] ||   /* Dec 19 (Zale 00:33): the build itself, eye-picked per year */
        (W.art && W.art.i && String(W.art.y) === String(b.y) && W.art.i) ||   /* Dec 15 (design_farm): the Art guide's build photo for this place-year leads */
        b.cover ||   /* Photo Catalog's eye-picked build photo for that year */
        (b.ph || []).filter(function (u) {
          return /pk-pb-/.test(u);
        })[0];
      if (p) (Y[b.y] = Y[b.y] || {}).art = { i: p, y: b.y, n: '', bn: b.n || h.n, po: '', k: 'art' };
    });
    (g.art || []).forEach(function (x) {
      var o = (Y[x.y] = Y[x.y] || {});
      if (!o.art) o.art = tag(x, 'art');
    });
    (g.music || []).forEach(function (x) {
      var o = (Y[x.y] = Y[x.y] || {});
      if (!o.music) o.music = tag(x, 'music');
    });
    Object.keys(Y)
      .sort()
      .reverse()
      .forEach(function (y) {
        if (Y[y].art) out.push(Y[y].art);
        if (Y[y].music) out.push(Y[y].music);
      });
    L.forEach(function (x) {
      if (x.l !== 'music')
        (g[x.l] || []).slice(0, 3).forEach(function (p) {
          out.push(tag(p, x.l));
        });
    });
    return out.slice(0, 18);
  }
  function winGal(G) {
    var h = hood(),
      w = win('', '', '', 0, 0);
    if (!G.length) {
      w.classList.add('none');
      if (h.ic) {
        var ic = E('img');
        ic.alt = '';
        ic.src = h.ic;
        w.insertBefore(ic, w.firstChild);
      }
      w.querySelector('.pkpv-cap small').textContent = h.n;
      w.querySelector('.pkpv-cap b').textContent = h.t || h.n;
      return w;
    }
    var tr = E('div', 'pkpv-gal'); galWrap(tr);
    G.forEach(function (p, j) {
      var sl = E('div', 'pkpv-sl'),
        im = E('img');
      im.alt = '';
      if (j > 1) im.loading = 'lazy';
      im.src = p.i;
      if (p.po) im.style.objectPosition = p.po;
      sl.appendChild(im);
      tr.appendChild(sl);
    });
    w.insertBefore(tr, w.firstChild);
    var cap = w.querySelector('.pkpv-cap');
    if (PV17 && h.ic && !cap.querySelector('.pkpv-emb')) { var em9 = E('img', 'pkpv-emb'); em9.alt = ''; em9.src = h.ic; cap.firstChild.insertBefore(em9, cap.firstChild.querySelector('b')); }
    var sm = cap.querySelector('small'),
      bg = cap.querySelector('b'),
      ln = cap.firstChild.appendChild(E('p', 'pkpv-ln')),
      dd = E('div', 'pkpv-dots'),
      nd = Math.min(G.length, 6);
    for (var j = 0; j < nd; j++) dd.appendChild(E('i'));
    if (G.length > 1) cap.appendChild(dd);
    var at = -1,
      paint = function () {
        var k = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth));
        k = Math.max(0, Math.min(G.length - 1, k));
        if (k === at) return;
        at = k;
        var p = G[k];
        sm.textContent = p.lab || (p.bn ? 'The ' + p.y + ' build' : (p.k === 'art' ? 'Art' : GW[p.k] || '') + ' \u00b7 ' + p.y);
        if (PV17) { sm.textContent = ''; sm.hidden = true; var wo = cap.querySelector('.pkpv-who'); if (!wo) { wo = E('span', 'pkpv-who'); var bb = cap.querySelector('b'); bb.parentNode.insertBefore(wo, bb.nextSibling); } var who9 = p.who || (p.bn && p.k === 'art' ? p.bn : ''); wo.textContent = [who9, p.y].filter(Boolean).join(' \u00b7 '); wo.hidden = !wo.textContent; }   /* Dec 18 15:04 (Zale): who was on stage and when, under the place name; no badge, no 'Photo 2025' */   /* Dec 18 14:24 (Zale): the liner-notes gallery style, that summer's badge + the year, so a swipe through the years reads the same everywhere */   /* Dec 18 (Zale 11:58, Studio -547 note 4): the year is when the photo was taken (or the build's summer), not 'the Farm in 2025' */
        /* the build's own name; else a past year's own name for the ground ("Treeline Stage" in 2016 is Cherry Hill today) */
        bg.textContent = p.big || p.bn || (p.n && p.n !== h.n ? p.n : '') || h.t || h.n;
        ln.textContent = p.line || '';
        ln.hidden = !p.line;
        if (PV17) { var LB9 = { mission: 'Mission', art: 'Art', music: 'Music', djs: 'DJs', literary: 'Readings', wellness: 'Wellness', family: 'Family', comedy: 'Comedy', food: 'Food', curation: 'Curation', craft: 'Craft' }, ck9 = S.tab === 'art' ? 'art' : S.chip && S.chip !== 'all' ? S.chip : (p.bn ? 'art' : p.k || ''); bg.textContent = h.n; ln.textContent = (ck9 === 'mission' ? p.line : '') || (ck9 && window.__pkGuideLine ? window.__pkGuideLine(ck9, S.id) : '') || h.hook || p.line || ''; ln.hidden = !ln.textContent; }   /* Dec 17 03:32 (Zale): each photo in the rotation names its own lineup ('Woods Art') with that guide's line for the place */   /* Dec 17 (Zale): the place card reads like the guide card: year, emblem + "Courtyard DJs", the place's line */
        if (p.lab && el) Array.prototype.forEach.call(el.querySelectorAll('.pkpv-gi'), function (x) { x.classList.toggle('show', x.getAttribute('data-g') === p.k); });
        if (PV17 && el) { var gk9 = p.bn || p.k === 'art' ? 'art' : p.k; Array.prototype.forEach.call(el.querySelectorAll('.pkpv-gi'), function (x) { var on9 = x.getAttribute('data-g') === gk9; x.classList.toggle('show', on9); if (on9) { var rw9 = x.parentElement, l9 = x.offsetLeft - rw9.scrollLeft, r9 = l9 + x.offsetWidth; if (l9 < 8 || r9 > rw9.clientWidth - 8) { try { rw9.scrollTo({ left: Math.max(0, x.offsetLeft - (l9 < 8 ? 20 : rw9.clientWidth - x.offsetWidth - 20)), behavior: 'smooth' }); } catch (e9) {} } } }); }   /* Dec 17 03:27 (Zale): the button for the photo on screen lights up and the row nudges just enough to show it */
        var on = nd > 1 ? Math.round((k * (nd - 1)) / Math.max(1, G.length - 1)) : 0;
        Array.prototype.forEach.call(dd.children, function (x, i) {
          x.className = i === on ? 'on' : '';
        });
      };
    tr.addEventListener('scroll', function () {
      requestAnimationFrame(paint);
    }, { passive: true });
    paint();
    if (PV17) setTimeout(function () { at = -1; paint(); }, 0);   /* light the first photo's button once the row exists */
    if (G[0] && (G[0].lab || PV17) && G.length > 1) {
      w.classList.add('pkpv-gw');
      var stop = function () { clearInterval(w._rt); };
      tr.addEventListener('touchstart', stop, { passive: true });
      tr.addEventListener('pointerdown', stop, { passive: true });
      w._rt = setInterval(function () {
        if (!document.body.contains(w)) return clearInterval(w._rt);
        if (window.__pkFarmHeld) return;   /* Dec 17 15:30 (Zale): no rotation after the first touch on the Farm */
        tr.scrollTo({ left: ((at + 1) % G.length) * tr.clientWidth, behavior: at + 1 >= G.length ? 'auto' : 'smooth' });
      }, 5200);
    }
    return w;
  }
  /* Dec 14 13:20 (Zale B): a day in the life = the experiences at this place at a time of day, each with a photo of that experience here
     (Home's experience cards and photos, window.pkXc, where it has one for this place; else this place's own photo of that lineup).
     The time of day comes from when that lineup's sets run here. Tapping a tile sets the chip (one pattern). */
  var XLN = { djs: 'DJs', literary: 'Literary', wellness: 'Wellness', family: 'Family', comedy: 'Comedy', craft: 'Craft', food: 'Food' };
  function tod(rows) {
    var H = rows.map(function (r) {
      var x = +r.s.slice(11, 13);
      return x < 6 ? x + 24 : x;
    });
    if (!H.length) return '';
    var lo = Math.min.apply(null, H),
      hi = Math.max.apply(null, H);
    if (lo < 12) return hi <= 12 ? 'Morning' : hi >= 20 ? 'Morning to late' : 'Morning to afternoon';
    if (lo < 17) return hi >= 21 ? 'Day to night' : 'Afternoon';
    if (lo < 21) return hi >= 23 ? 'Evening to late' : 'Evening';
    return 'Late night';
  }
  function tiles(R, L) {
    var xc = window.pkXc || {},
      g = hood().gal || {};
    return L.map(function (x) {
      var T = ((xc.XCT || {})[XLN[x.l]] || {})[S.id] || [],
        o = { l: x.l, k: tod(R.filter(function (r) { return r.l === x.l; })), t: '', i: '', po: '' };
      T.some(function (c) {
        var p = (xc.XCP || {})[c[0]];
        if (p && !(xc.XHOLD || {})[c[0]]) {
          o.t = c[0];
          o.i = p[0];
          o.po = p[1] || '';
          return true;
        }
      });
      if (!o.i && (g[x.l] || []).length) {
        o.i = g[x.l][0].i;
        o.po = g[x.l][0].po || '';
      }
      if (!o.t) o.t = T.length ? T[0][0] : x.n;
      return o;
    });
  }
  /* Dec 17 13:35 (Zale): on a phone, the photo starts big and shrinks as you scroll to a video-player strip at the top; the schedule rides
     up under its bottom edge, the lineup buttons slide under it, the words fade, and the day strip locks just below it. One scroll
     listener; it writes styles only when a value changes. */
  window.__pkPlaceReflow = function () { if (!el) return; var w = el.querySelector('.pkpv-win'); if (w) w.__last = -1; pvHandle(); pv17Shrink(); };
  function pv17Shrink() {
    if (!el || (window.innerWidth >= 900 && !document.documentElement.classList.contains('pkpl-pvd'))) return;   /* Dec 19 00:25 (Zale): the desktop panel folds the same way: photo slides off, the bar and days pin */
    var w = el.querySelector('.pkpv-win'); if (!w) return;
    var g = w.querySelector('.pkpv-gal'), cap = w.querySelector('.pkpv-cap'), gr = el.querySelector('.pkpv-gr'), pg = el.querySelector('.pkpv-pegs');
    if (!w.__h0) {
      var H0 = Math.round(w.getBoundingClientRect().height), HM = w.querySelector('iframe, video') ? Math.round(Math.min(el.clientWidth, 520) * 9 / 16) : 0;   /* Dec 18 13:46 (Zale): with nothing playing, the photo slides off the top as you scroll the schedule; a video still stays 16:9 */   /* Zale 15:32: a photo shrinks to a 100px banner; a video stays 16:9, never cropped */
      if (!H0 || H0 <= HM + 40) return;
      w.__h0 = H0; w.__hm = HM;
      var sp = E('div', 'pkpv-sp17'); sp.style.height = (H0 - HM) + 'px'; sp.setAttribute('aria-hidden', 'true');
      w.parentNode.insertBefore(sp, w.nextSibling);
      w.style.setProperty('height', HM + 'px', 'important'); w.style.setProperty('min-height', '0', 'important');
      w.style.setProperty('overflow', 'visible', 'important'); w.style.setProperty('z-index', '6', 'important');
      if (pg) { pg.style.setProperty('top', (HM + (window.innerWidth < 900 ? 72 : 0) + (el.classList.contains('pkpv-play') ? inVW() : 0)) + 'px', 'important'); pg.style.setProperty('z-index', '5', 'important'); }
      w.__last = -1;
    }
    var hf = document.documentElement.classList, half9 = hf.contains('pkpl-pvh') && !hf.contains('pkpl-pvp') && !w.__hm;
    var H0b = half9 ? Math.min(w.__h0, Math.max(200, Math.round(innerHeight * 0.56 - 72 - 60 - 50))) : w.__h0;   /* Dec 18 14:06 (Zale): at half the photo fills the card above the day row and the first schedule line (Zale 14:24: photo is key); pulled up, it grows */
    if (w.__hu !== H0b) { w.__hu = H0b; var sp9 = w.parentNode.querySelector('.pkpv-sp17'); if (sp9) sp9.style.height = (H0b - w.__hm) + 'px'; w.__last = -1; }
    var HMb = w.__hm, st0 = el.scrollTop, s = Math.max(0, Math.min(st0, H0b - HMb)), pull = st0 < 0 ? -st0 : 0, gh = H0b - s + pull;   /* Dec 17 20:52 (Zale): pulled down at the top, the photo grows from its center instead of sliding */
    if (st0 === w.__last) return; w.__last = st0;
    if (!HMb) {   /* photo: slide it up and away (no banner); the day row pins at the top */
      if (g) { g.style.setProperty('height', (H0b + pull) + 'px', 'important'); g.style.setProperty('bottom', 'auto', 'important'); g.style.transform = 'translateY(' + (-s - pull) + 'px)'; }
      w.querySelectorAll('.pkpv-sl').forEach(function (x) { x.style.setProperty('height', (H0b + pull) + 'px', 'important'); });
      if (cap) { cap.style.setProperty('top', 'auto', 'important'); cap.style.setProperty('bottom', (-H0b) + 'px', 'important'); cap.style.transform = 'translateY(' + (-s) + 'px)'; cap.style.opacity = String(Math.max(0, 1 - s / (H0b * 0.45))); cap.style.pointerEvents = s > 20 ? 'none' : ''; }
      if (gr) { gr.style.clipPath = ''; gr.style.setProperty('z-index', '7', 'important'); }
      if (pg) pg.classList.toggle('pkpv-pg17', s >= H0b - 24);
      return;
    }
    if (g) { g.style.setProperty('height', gh + 'px', 'important'); g.style.setProperty('bottom', 'auto', 'important'); g.style.transform = pull ? 'translateY(' + (-pull) + 'px)' : ''; g.classList.toggle('pkpv-g17e', gh < H0b - 4); }
    w.querySelectorAll('.pkpv-sl').forEach(function (x) { x.style.setProperty('height', gh + 'px', 'important'); });
    if (cap) { cap.style.setProperty('top', 'auto', 'important'); cap.style.setProperty('bottom', (HMb - gh) + 'px', 'important'); cap.style.opacity = String(Math.max(0, 1 - s / ((H0b - HMb) * 0.6))); cap.style.pointerEvents = s > 20 ? 'none' : ''; }
    if (gr) { gr.style.setProperty('z-index', '7', 'important'); var cut = HMb - (gr.getBoundingClientRect().top - el.getBoundingClientRect().top); gr.style.clipPath = cut > 0 ? 'inset(' + Math.min(cut, gr.offsetHeight + 2) + 'px 0 0 0)' : ''; }   /* Dec 17 20:52 (Zale): the Music and Art buttons tuck smoothly under the photo's edge instead of snapping behind it */
    if (pg) pg.classList.toggle('pkpv-pg17', gh <= HMb + 24);   /* collapsed: the place name shows on the day row */
  }
  function plWhat(n, sched) {   /* Dec 18 13:46 (Zale): bars and handles name exactly what's inside: 'Paddock · Music schedule' */
    var L = { mission: 'Mission', art: 'Art', music: 'Music', djs: 'DJs', literary: 'Readings', wellness: 'Wellness', family: 'Family', comedy: 'Comedy', food: 'Food', curation: 'Curation', craft: 'Craft', drinks: 'Drinks' };
    var k = S.tab === 'art' ? 'art' : S.tab === 'mission' ? 'mission' : (S.chip && S.chip !== 'all' ? S.chip : ''), w = L[k] || '';
    n = n || (hood() || {}).n || '';
    return w ? n + ' \u00b7 ' + w : n;   /* Zale 14:24: nothing picked reads just 'Paddock' */   /* Dec 18 14:06 (Zale): 'Paddock · Music', 'Paddock · Art', or 'Paddock · Neighborhood' with nothing picked */
  }
  function pvHandle() {   /* Dec 18 15:45 (Zale; Studio -569 ONE BAR): the place card starts with the sitewide bar at every height: 72px glass, handle on its
     top edge, the place's mark and name, what's picked under it (key word gold), one gold ring on the right for the thumb (play this place's sets) */
    if (!el) return;
    var d = el.querySelector('.pkpv-hdl');
    if (!d) {
      d = E('div', 'pkpv-hdl'); d.setAttribute('role', 'button'); d.setAttribute('tabindex', '0');
      d.innerHTML = '<i class="g" aria-hidden="true"></i><i class="mk" aria-hidden="true"></i><span class="tx"><b></b><small></small></span><button type="button" class="pp" aria-label="Play this place"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg></button>';
      var vh0 = el.querySelector('.pkpv-vh'); el.insertBefore(d, vh0 ? vh0.nextSibling : el.firstChild);
      d.querySelector('.pp').onclick = function (e) {
        e.stopPropagation(); e.preventDefault();
        if (el.classList.contains('pkpv-play') && window.__pkInline && window.__pkInline.on()) { inBar(window.__pkInline.pp()); return; }
        var r = [].filter.call(el.querySelectorAll('.pkpv-ar'), function (x) { return /, play$/.test(x.getAttribute('aria-label') || ''); })[0];
        if (r) r.click();
      };
    }
    var h9 = hood() || {}, L = { mission: 'Mission', art: 'Art', music: 'Music', djs: 'DJs', literary: 'Readings', wellness: 'Wellness', family: 'Family', comedy: 'Comedy', food: 'Food', curation: 'Curation', craft: 'Craft', drinks: 'Drinks' };
    var k = S.tab === 'art' ? 'art' : S.tab === 'mission' ? 'mission' : (S.chip && S.chip !== 'all' ? S.chip : ''), w = L[k] || '';
    var kind = ({ stage: 'Stage neighborhood', around: 'Gathering neighborhood', camp: 'Camping neighborhood' })[h9.k || 'around'] || 'Neighborhood';
    var key9 = (h9.n || '') + '|' + k + '|' + (h9.ic || '');
    if (d.__k !== key9) {
      d.__k = key9;
      var mk = d.querySelector('.mk'), mu = S.id ? 'url(i/emb27/' + S.id + '.svg)' : ''; mk.style.webkitMaskImage = mu; mk.style.maskImage = mu; mk.hidden = !mu;   /* Studio -578: Artwork's vector line emblem, filled gold */
      d.querySelector('.tx b').textContent = h9.n || '';
      var sm = d.querySelector('.tx small'); sm.innerHTML = '';
      if (w) { sm.appendChild(E('em', '', w)); sm.appendChild(document.createTextNode(k === 'art' ? ' \u00b7 Builds by year' : k === 'mission' ? ' \u00b7 Stories' : ' \u00b7 Schedule')); }
      else sm.textContent = kind;
      d.setAttribute('aria-label', (h9.n || '') + (w ? ', ' + w : ''));
    }
    var has = [].some.call(el.querySelectorAll('.pkpv-ar'), function (x) { return /, play$/.test(x.getAttribute('aria-label') || ''); });
    d.querySelector('.pp').hidden = !el.classList.contains('pkpv-play') && (!has || k === 'art');
    el.classList.toggle('pkpv-lk', S.tab === 'art' || S.tab === 'mission' || !!(S.chip && S.chip !== 'all')); }
  function pv17Hook() {
    inKeep();
    pvHandle();
    if (!el || el.__pv17) return; el.__pv17 = 1;
    var ax = null;   /* Dec 17 20:52 (Zale): the photo scooted left on a pull down: a mostly vertical drag locks the gallery's sideways scroll */
    el.addEventListener('touchstart', function (e) { var gg = e.target.closest && e.target.closest('.pkpv-gal'); ax = gg && e.touches.length === 1 ? { g: gg, x: e.touches[0].clientX, y: e.touches[0].clientY, d: '' } : null; }, { passive: true });
    el.addEventListener('touchmove', function (e) { if (!ax || ax.d) return; var dx = Math.abs(e.touches[0].clientX - ax.x), dy = Math.abs(e.touches[0].clientY - ax.y); if (dx < 6 && dy < 6) return; ax.d = dy > dx ? 'y' : 'x'; if (ax.d === 'y') ax.g.style.overflowX = 'hidden'; }, { passive: true });
    var axEnd = function () { if (ax && ax.d === 'y') { var gg = ax.g; setTimeout(function () { gg.style.overflowX = ''; }, 60); } ax = null; };
    el.addEventListener('touchend', axEnd, { passive: true }); el.addEventListener('touchcancel', axEnd, { passive: true });
    var q = 0; el.addEventListener('scroll', function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; pv17Shrink(); }); }, { passive: true });
  }
  var PV17 = true;   /* Dec 17 03:08 (Zale): place card in the guide-card style (design_farm builds it) */
  function draw() {
    if (!el) return;
    var keep = el.scrollTop;
    el.textContent = '';
    var h = hood();
    if (S.tab === 'art') return drawArt(keep);
    if (S.tab === 'mission') return drawMission(keep);
    var R = allRows(S.id),
      L = lineupsOf(R),
      cur = L.filter(function (x) {
        return x.l === S.chip;
      })[0];
    el.appendChild(winGal(gallery(L)));
    var sh = E('div', 'pkpv-sh');
    if (PV17) { pv17Hook(); setTimeout(pv17Shrink, 0); setTimeout(pv17Shrink, 400); }
    if (!PV17) sh.appendChild(head());
    sh.appendChild(guideRow(pickGuide));
    var bd0 = PV17 ? null : band();
    if (bd0) sh.appendChild(bd0);
    /* Dec 15 17:29 (Zale, design_farm-243): no Past sets row on the place card; the window carries the place's photos */
    if (false) {
      sh.appendChild(E('div', 'pkpv-k', 'A day in the life · tap to filter'));
      var tl = E('div', 'pkpv-tiles');
      tiles(R, L).forEach(function (x) {
        var b = E('button', 'pkpv-tile');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(S.chip === x.l));
        b.setAttribute('aria-label', x.k + ', ' + x.t);
        var s = E('span');
        if (x.i) {
          s.style.backgroundImage = 'url("' + x.i + '")';
          if (x.po) s.style.backgroundPosition = x.po;
        } else {
          s.className = 'none';
          if (h.ic) {
            var ic = E('img');
            ic.alt = '';
            ic.src = h.ic;
            s.appendChild(ic);
          }
        }
        b.appendChild(s);
        b.appendChild(E('b', '', x.k));
        b.appendChild(E('em', '', x.t));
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
      .split(/[,;]\s*/)
      .forEach(function (x) {
        x = x.trim();
        if (x && !T.some(function (t) { return t.n === x; })) T.push({ n: x, r: 'Built it' });
      });
    if (b.sp) T.push({ n: b.sp.replace(/\s*\(.*\)$/, ''), r: 'Partner' + ((b.sp.match(/\((.*)\)/) || [])[1] ? ' · ' + b.sp.match(/\((.*)\)/)[1] : '') });
    return T;
  }
  /* Dec 15 (Pickathon History journey files): a build card carries the place's name that year when it differs from today's (Treeline
     Stage under Cherry Hill, Mt Hood and Starlight under the Paddock, Workshop Barn under Lucky) */
  /* Dec 15 (Copy Review partners draft 1; Zale 17:50 'build it now'): partner shelves and build one-liners, from window.__pkplPartners */
  function nrm(s) { return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(the|inc|llc|co)\b/g, '').replace(/\s+/g, ' ').trim(); }
  function partnerOf(n) {
    var PP = (window.__pkplPartners || {}).p || {}, A = { psu: 'portland state university school of architecture', 'portland state': 'portland state university school of architecture', 'portland state university': 'portland state university school of architecture' }, k = nrm(n);
    if (/^psu\b|^portland state\b/.test(k)) k = 'portland state university school of architecture'; k = A[k] || k; if (!k) return null;
    for (var id in PP) { var m = nrm(PP[id].n); if (m === k || (k.length >= 8 && (m.indexOf(k) === 0 || k.indexOf(m) === 0))) return Object.assign({ id: id }, PP[id]); }
    return null;
  }
  function buildLine(b) {
    var L = (window.__pkplPartners || {}).lines || [], a = nrm(pnm(b)), h = nrm(hood().n);
    var r = L.filter(function (x) { var p = nrm(x.pl).replace(/ /g, ''); return String(x.y) === String(b.y) && (p === a.replace(/ /g, '') || p === h.replace(/ /g, '') || (p === 'treeline' && a.replace(/ /g, '').indexOf('treeline') >= 0)); })[0];
    return r ? r.line : '';
  }
  /* a partner is a subject like any act: its shelf is the same liner-notes shelf; until the shared shelf holds it, Copy's partner lines fill it */
  function paPaint(host, p) {
    var bn = E('div', 'pkpv-bn pkpv-pa');
    if (p.hs) bn.appendChild(E('div', 's', p.hs));
    if (p.hl) bn.appendChild(E('p', '', p.hl));
    if (p.b || p.a) { var ba = E('div', 'pkpv-ba'); [['Before', p.bd, p.b], ['After', p.ad, p.a]].forEach(function (x) { if (!x[2]) return; var c = E('div'); c.appendChild(E('small', '', x[0] + (x[1] ? ' \u00b7 ' + x[1] : ''))); c.appendChild(E('b', '', x[2])); ba.appendChild(c); }); bn.appendChild(ba); }
    if (p.story) bn.appendChild(E('p', 'pkpv-st2', p.story));
    var V = p.visit || {}, vy = Object.keys(V).sort().reverse();
    if (vy.length) { bn.appendChild(E('div', 'k2', 'What they built here')); vy.forEach(function (y) { var r = E('div', 'pkpv-vy'); r.appendChild(E('b', '', y)); r.appendChild(E('span', '', V[y])); bn.appendChild(r); }); }
    if ((p.beats || []).length) { bn.appendChild(E('div', 'k2', 'Along the way')); p.beats.forEach(function (x) { var r = E('div', 'pkpv-vy'); r.appendChild(E('b', '', x[0])); r.appendChild(E('span', '', x[1])); bn.appendChild(r); }); }
    host.appendChild(bn);
  }
  function pnm(b) {
    return (b && b.pn) || hood().n;
  }
  /* Dec 17 18:20 (Zale): the place's Mission: its hero stories, downstream first (where the materials went), then who learned by
     building it, then the build; photos rotate in that order; each story below with its year, build and status */
  function drawMission(keep) {
    if (PV17) { pv17Hook(); setTimeout(pv17Shrink, 0); setTimeout(pv17Shrink, 400); }
    var M9 = (window.__pkMission && window.__pkMission(S.id)) || [], G = [];
    M9.forEach(function (r) { (r.slides || []).forEach(function (z) { if (G.length < 8 && z.i) G.push({ i: z.i, y: r.y, po: z.p || '', k: 'mission', big: '', line: r.head || z.w || '', lab: '' }); }); });
    el.appendChild(winGal(G));
    var sh = E('div', 'pkpv-sh');
    sh.appendChild(guideRow(pickGuide));
    var ls = E('div', 'pkpv-ms');
    M9.forEach(function (r) {
      var c = E('div', 'pkpv-msc');
      c.appendChild(E('small', '', r.y + (r.build ? ' \u00b7 ' + String(r.build).split(' \u00b7 ')[0] : '')));   /* the build's name, not its makers (Zale 13:28) */
      c.appendChild(E('b', '', r.head || ''));
      if (r.status && r.status !== 'DELIVERED') c.appendChild(E('em', '', r.status === 'IN PROGRESS' ? 'In progress' : 'Planned'));
      if (r.short) c.appendChild(E('p', '', r.short));
      if (r.train) c.appendChild(E('p', '', r.train));
      ls.appendChild(c);
    });
    sh.appendChild(ls);
    el.appendChild(sh);
    el.scrollTop = keep || 0;
  }
  function drawArt(keep) {
    if (PV17) { pv17Hook(); setTimeout(pv17Shrink, 0); setTimeout(pv17Shrink, 400); }
    var h = hood(),
      B = h.builds || [];
    if (S.b) return drawBuild(S.b);
    var top = (B.filter(function (b) { return b.ph && b.ph.length; })[0] || {}).ph;
    var b0 = B.filter(function (b) { return b.ph && b.ph.length; })[0] || {};
    var wa = win((top && top[0]) || (h.ph[0] || {}).i || '', 'Art at ' + (/^the /i.test(h.n) ? h.n : 'The ' + h.n) + (b0.y ? ' \u00b7 ' + b0.y : ''), b0.n || 'Built new every year', 0, 0);
    if (b0.d) { var l0 = E('p', 'pkpv-ln', String(b0.d).split(/(?<=[.!?])\s/)[0]); wa.querySelector('.pkpv-cap > div').appendChild(l0); }
    /* the same frame as the guide slides: the build photo on top, the words under it */
    var ph0 = (top && top[0]) || (h.ph[0] || {}).i || '';
    if (ph0) { var gl0 = E('div', 'pkpv-gal'), sl0 = E('div', 'pkpv-sl'), im0 = E('img'); im0.alt = ''; im0.src = ph0; sl0.appendChild(im0); gl0.appendChild(sl0); wa.style.backgroundImage = ''; wa.insertBefore(gl0, wa.firstChild); wa.classList.add('pkpv-gw'); }
    el.appendChild(wa);
    var sh = E('div', 'pkpv-sh');
    sh.appendChild(head());
    sh.appendChild(guideRow(pickGuide));
    var eps = E('div', 'pkpv-eps');
    B.forEach(function (b) {
      var j = E('button', 'pkpv-jr');
      j.type = 'button';
      var bd = E('span', 'bd');
      bd.style.backgroundImage = 'url("i/y' + b.y.slice(2) + '-circle.webp")';
      j.appendChild(bd);
      j.appendChild(E('span', 'yr', b.y));
      if (b.n) j.appendChild(E('span', 'en', b.n));   /* Dec 19 (decided overnight, Zale disliked 'Woods 2025'): a year with no build name shows the year and credit only, never 'Place YEAR' */
      var bl = buildLine(b);
      if (bl) j.appendChild(E('span', 'ln2', bl));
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
    var w = win('', pnm(b) + ' · ' + b.y, b.n || pnm(b) + ' ' + b.y, ph.length, S.bi % ph.length);
    /* Dec 17 20:57 (Zale: the Fractal Forest page was "scary bad", a photo strip over a black gap): the build's photos are the same
       swipe gallery as the place card, so the photo shrinks to the banner as you scroll and the words sit low on it */
    var gb = E('div', 'pkpv-gal'); galWrap(gb);
    ph.forEach(function (u) { var sl = E('div', 'pkpv-sl'), im = E('img'); im.alt = ''; im.src = u; im.decoding = 'async'; sl.appendChild(im); gb.appendChild(sl); });
    w.insertBefore(gb, w.firstChild); w.classList.add('pkpv-gw');
    gb.addEventListener('scroll', function () { var k = Math.round(gb.scrollLeft / Math.max(1, gb.clientWidth)); if (k === S.bi) return; S.bi = k; Array.prototype.forEach.call(w.querySelectorAll('.pkpv-dots i'), function (x, j) { x.className = j === k ? 'on' : ''; }); }, { passive: true });
    el.appendChild(w);
    if (S.bi) requestAnimationFrame(function () { gb.scrollLeft = S.bi * gb.clientWidth; });
    var sh = E('div', 'pkpv-sh'),
      bn = E('div', 'pkpv-bn');
    bn.appendChild(E('h3', '', pnm(b) + ' ' + b.y));
    bn.appendChild(E('div', 's', b.n ? b.n : 'The ' + b.y + ' build'));
    var bl2 = buildLine(b);
    if (bl2) bn.appendChild(E('p', 'pkpv-bl', bl2));
    if (b.d) bn.appendChild(E('p', '', b.d));
    var T = team(b);
    if (T.length) {
      bn.appendChild(E('div', 'k2', 'Who made it'));
      T.forEach(function (t) {
        var pa = partnerOf(t.n), r = E('button', 'pkpv-tm pkpv-tmb');
        r.type = 'button';
        r.onclick = function () { still({ n: pa ? pa.n : t.n, i: ph[0] || '', kick: 'Design-build \u00b7 ' + pnm(b) + ' ' + b.y + ' \u00b7 ' + t.r, pa: pa, key: '' }); };   /* Zale 17:53: a partner is a subject on the design-build listing; tapping it opens its shelf, the same as an act */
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
      bn.appendChild(E('div', 'k2', 'Music from ' + (/^The /.test(pnm(b)) ? pnm(b) : 'the ' + pnm(b)) + ', ' + b.y));
      var m = E('button', 'pkpv-mus');
      m.type = 'button';
      var mp = E('span', 'p');
      if (b.mu[0].th) mp.style.backgroundImage = 'url("' + b.mu[0].th + '")';
      m.appendChild(mp);
      var mt = E('span');
      mt.appendChild(E('b', '', 'Play ' + pnm(b) + ', ' + b.y));
      var names = [];
      b.mu.forEach(function (x) {
        if (names.indexOf(x.a) < 0) names.push(x.a);
      });
      mt.appendChild(E('small', '', b.mu.length + (b.mu.length === 1 ? ' video · ' : ' videos · ') + names.slice(0, 3).join(', ') + (names.length > 3 ? '…' : '')));
      m.appendChild(mt);
      m.onclick = function () {
        if (!window.__pkRadio) return;
        window.__pkRadio(b.mu.map(function (x) { return { u: x.u, a: x.a, s: x.s, y: x.y, th: x.th, vn: pnm(b) }; }), pnm(b) + ' ' + b.y, true, null, { key: 'placeyr:' + S.id + ':' + b.y + (b.ln ? ':' + b.ln : ''), show: pnm(b), y: b.y, episodes: b.mu.length, seasons: 1, line: '', h: '', r: '', icon: h.ic, cover: '', chan: false, link: null }, 0);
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
      if (o.focus) S.focus = o.focus;
      if (!Ds.some(function (x) { return x.id === S.day; })) S.day = Ds.length ? Ds[0].id : '';
      if (S.chip !== 'all' && !R.some(function (r) { return r.l === S.chip; })) S.chip = 'all';
      /* moving places while something plays: if that act also plays here, the card opens on its day and row, and this place becomes
         the queue without restarting the video; if not, it keeps its own queue in the bar */
      var n = now();
      /* Dec 14 (Zale, Sa-Roc case): from any list, not only another place */
      if (n && n.open && n.q && n.key !== 'place:' + id) {
        var mine = R.filter(function (r) {
          return r.u && r.n === n.q.a;
        })[0];
        if (mine) {
          S.day = mine.day;
          S.chip = 'all';
          S.focus = mine.key;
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
  window.__pkPlaceCur = function () { return { tab: S.tab, chip: S.chip, day: S.day }; };   /* Dec 18 13:25 (Zale): the Farm keeps your guide, lineup and day as you hop between places */
  /* Dec 14 (Zale 12:40): the same still for an act with nothing to play, opened from the Lineup page's Schedule. o = { n, i, ak, kick, jump } */
  window.__pkActStill = function (o) {
    load();
    /* Dec 15 (design_studio-247: one shelf for every act; the pinned-photo page is retired): the act opens in the lineup player */
    if (window.__pkRadio) return window.__pkRadio([{ still: true, c: o.n, k: null, a: o.n, s: '', y: '', th: o.i || '', po: '', ep: 0, vn: 'The 2027 Lineup', kick: o.kick || '' }], 'The 2027 Lineup', true, null, { key: 'lu27', show: 'The 2027 Lineup', y: '2027', episodes: 1, seasons: 1, line: '', h: '', r: '', icon: '', cover: '', chan: false, link: null, openLiner: true }, 0);
    still({ n: o.n, i: o.i || '', ak: o.ak || '', kick: o.kick || '', jump: o.jump || null, key: '' }, false);
  };
  window.__pkPlaceClose = close;
  /* Dec 18 23:02-23:40 (Zale; Studio -598/-599/-600): on desktop a place opens the shared pop-up card over a blurred Farm. Its top rotates the
     place's photos (who played + year) until a set is picked; below is the place's 2027 schedule. Only an X closes it. */
  var HK = {};   /* artists' one-line hooks from their liner pages (Lineup & Watch owns them), fetched once */
  function hookOf(n) {
    var sl = String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
    if (!sl) return Promise.resolve('');
    if (HK[sl] != null) return Promise.resolve(HK[sl]);
    return window.pkArtist.hook(sl).then(function (h) { HK[sl] = h; return h; });
  }
  window.__pkPlaceDesk = function (id, o) {
    o = o || {}; css();
    return load().then(function () {
      if (!D() || !window.__pkRadio) return false;
      S.id = id; S.tab = 'sched'; S.b = null; if (o.chip) S.chip = o.chip; else S.chip = S.chip || 'all';
      var R0 = allRows(id);
      if (S.chip !== 'all' && !R0.some(function (r) { return r.l === S.chip; })) S.chip = 'all';
      var R = R0.filter(function (r) { return S.chip === 'all' || r.l === S.chip; });
      if (!R.length) return false;
      var h = hood(), Ds = daysOf(R), DN = { Mon: 'MON', Tue: 'TUE', Wed: 'WED', Thu: 'THU', Fri: 'FRI', Sat: 'SAT', Sun: 'SUN' };
      var dl = function (dayId) { var dt = new Date(dayId + 'T12:00:00'); return isNaN(dt) ? dayName(dayId) : dt.toLocaleDateString('en-US', { weekday: 'long' }); };
      var dd = function (dayId) { var dt = new Date(dayId + 'T12:00:00'); return isNaN(dt) ? '' : (DN[dt.toLocaleDateString('en-US', { weekday: 'short' })] || '') + ' ' + dt.getDate(); };
      var lw = S.chip !== 'all' ? (LUN[S.chip] || S.chip) : 'Schedule';
      var G = (window.pkplPlaceGal17 || {})[id] || {}, gk = S.chip !== 'all' && G[S.chip] ? S.chip : (G.music ? 'music' : Object.keys(G)[0]);
      var gl = (G[gk] || []).slice().sort(function (a, b) { return (b.lead ? 1 : 0) - (a.lead ? 1 : 0); });   /* the guide's photo (the act you just saw there) leads */
      var cov = gl.slice(0, 12).map(function (x) { return { src: x.i, cap: [x.who || '', x.y || ''].filter(Boolean).join(' \u00b7 '), po: x.p || '50% 50%' }; });
      return Promise.all(R.map(function (r) { return hookOf(r.n); })).then(function (H) {
        var L = R.map(function (r, k) {
          var q = qItem(r);
          q.day = dl(r.day); q.dd = dd(r.day); q.tm = r.t; q.sty = (r.g || '').split(' \u00b7 ')[0]; q.frm = r.ol || ''; q.th = r.i; q.hl = H[k] || '';
          if (!r.u) q.still = true;
          return q;
        });
        var c = ctx(false, null, false);
        c.key = 'plc:' + id; c.cover = cov; c.blur = 1; c.xonly = 1; c.show = h.n;
        c.days = Ds.map(function (x) { var dr = R.filter(function (r) { return r.day === x.id; }); return { d: dl(x.id), dd: dd(x.id), span: lw + ' \u00b7 ' + span(dr) }; });
        c.place = { nm: h.n, mk: 'i/emb27/' + id + '.svg', ln: o.line || h.hook || '', kk: (lw === 'Schedule' ? 'SCHEDULE' : lw.toUpperCase()) + ' \u00b7 2027' };
        var i0 = 0; L.some(function (q, k) { if (q.u) { i0 = k; return true; } return false; });
        window.__pkRadio(L, h.n, true, '2027', c, i0);
        return true;
      });
    });
  };

  /* Dec 15 (Zale: Schedule in the lineup player shrank the video and dropped him on the Lineup page): the lineup player's Schedule stays
     in the player. The page between the video and the bar becomes the whole lineup's schedule for the picked lineup: day pegs, then one
     row per set in time order with its place. A row whose act is in the playing list plays there (P.go); an act with nothing to play
     opens its still with the notes. P = { Q, i, go, lu: picked lineup name or '' }. */
  var LS = { day: '' };
  window.__pkLuSched = function (host, P) {
    css();
    return load().then(function () {
      var d = D();
      if (!d) return;
      var lk = '';
      Object.keys(LUN).forEach(function (k) { if (P.lu && LUN[k].toLowerCase() === String(P.lu).toLowerCase()) lk = k; });
      var R = allRows('*').filter(function (r) { return !lk || r.l === lk; }),
        Ds = daysOf(R);
      if (!Ds.some(function (x) { return x.id === LS.day; })) {
        var cur = (P.Q[P.i] || {}).a, mine = R.filter(function (r) { return r.n === cur; })[0];
        LS.day = mine ? mine.day : Ds.length ? Ds[0].id : '';
      }
      host.textContent = '';
      host.classList.add('pkpv-in');
      host.classList.remove('pk-vo-eps');
      var pg = E('div', 'pkpv-pegs pk2'),
        dy0 = E('div', 'pkpv-days');
      Ds.forEach(function (x) {
        dy0.appendChild(dayBtn(x, x.id === LS.day, function () {
          LS.day = x.id;
          window.__pkLuSched(host, P);
        }));
      });
      pg.appendChild(dy0);
      host.appendChild(pg);
      var nm = (P.Q[P.i] || {}).a, focus = null;
      R.filter(function (r) { return r.day === LS.day; }).forEach(function (r) {
        var on = !!nm && r.n === nm,
          b = rowEl(r, on && !!r.u),
          em = b.querySelector('.p em');
        if (em) em.textContent = r.pl;   /* across places the row names its place, not its kind */
        b.onclick = function (e) {
          e.stopPropagation();
          var k = -1;
          P.Q.forEach(function (q, x) { if (k < 0 && canon(q.a) === canon(r.n)) k = x; });
          if (k >= 0) return P.go(k);
          if (!r.u) return still(r, true);
          if (P.add) return P.add({ u: r.u, c: r.n, k: null, a: r.n, s: '', y: '', th: r.i, po: '', ep: 0, vn: 'The 2027 Lineup' });
          playFrom([r], 0, true);
        };
        host.appendChild(b);
        if (on && !focus) focus = b;
      });
      if (focus) setTimeout(function () { try { focus.scrollIntoView({ block: 'center' }); } catch (e) {} }, 60);
    });
  };
  /* Dec 15 00:07: the player's Schedule now draws the Lineup page's grid (__lu27Grid); a tapped set opens the act exactly as the old list
     did: in the list = play it; no video = the still with its notes; otherwise it joins the list right after the one playing */
  window.__pkLuTap = function (name, P) {
    return load().then(function () {
      var k = -1;
      P.Q.forEach(function (q, x) { if (k < 0 && canon(q.a) === canon(name)) k = x; });
      if (k >= 0) return P.go(k);
      var r = allRows('*').filter(function (x) { return canon(x.n) === canon(name); })[0];
      if (!r) return;
      /* Dec 15 (design_studio-247): no video = the same player and shelf, the act's still in the window */
      if (!r.u && P.add) return P.add({ still: true, c: r.n, k: null, a: r.n, s: '', y: '', th: r.i, po: '', ep: 0, vn: 'The 2027 Lineup', kick: dayName(r.day) + ' ' + r.t + (r.pl ? ' \u00b7 ' + r.pl : '') });
      if (!r.u) return still(r, true);
      if (P.add) return P.add({ u: r.u, c: r.n, k: null, a: r.n, s: '', y: '', th: r.i, po: '', ep: 0, vn: 'The 2027 Lineup' });
      playFrom([r], 0, true);
    });
  };
  /* Dec 15 (design_farm-166/-168): the same first rows the place's Schedule shows, as data, so the Farm's half card and this sheet never
     disagree. __pkPlaceRows(id, {day, chip, n}) -> Promise of {day, days:[{id, f}], chips:[{l, n}], rows:[{t, n, a, s, i, l, kind, g,
     key, u, ol}], days[].hours}. Same defaults as opening the place: first day it plays, Everything; n = how many rows (default all). Plays nothing. */
  /* Dec 20 (Zale 21:42, glass Farm): a set tapped in the Farm's glass schedule plays in the one player, the place's sets of that lineup as the
     series, starting at the tapped one; acts with nothing to play are stills in the same player. */
  window.__pkPlacePlay = function (id, key, chip, o) { o = o || {};
    return load().then(function () {
      if (!D() || !window.__pkRadio) return false;
      var R = allRows(id).filter(function (r) { return !chip || chip === 'all' || r.l === chip; }), i0 = -1;
      R.forEach(function (r, x) { if (i0 < 0 && String(r.key) === String(key)) i0 = x; });
      if (i0 < 0) return false;
      var sid = S.id; S.id = id; var Q = R.map(function (r) { var q = qItem(r); if (r.ol) q.h = r.ol; return q; }), nm = hood().n; S.id = sid;
      /* Studio -740: a ctx with show makes it a series (the glass band card, "N of M \u00b7 Paddock Music \u203a"); mark = the place emblem in the kicker */
      window.__pkRadio(Q, nm, true, null, { key: 'plc:' + id, show: o.show || nm, mark: o.mark || '' }, i0);
      if (o.play) { var pp = document.querySelector('.pk-gbc .pp'); if (pp) pp.click(); }   /* the card's play disc: opens the band card playing */
      return true;
    });
  };
  window.__pkPlaceRows = function (id, o) {
    o = o || {};
    return load().then(function () {
      if (!D()) return null;
      var R = allRows(id),
        Ds = daysOf(R),
        day = o.day && Ds.some(function (x) { return x.id === o.day; }) ? o.day : Ds.length ? Ds[0].id : '',
        chip = o.chip && o.chip !== 'all' && R.some(function (r) { return r.l === o.chip; }) ? o.chip : 'all',
        rows = R.filter(function (r) {
          return r.day === day && (chip === 'all' || r.l === chip);
        });
      if (o.n) rows = rows.slice(0, o.n);
      return {
        day: day,
        chip: chip,
        days: Ds.map(function (x) {   /* Dec 17 (Studio -480): each day's hours for the shown lineup (Music when Everything), e.g. "6 PM to 1 AM" */
          var dr = R.filter(function (r) { return r.day === x.id && (chip === 'all' ? r.l === 'music' : r.l === chip); });
          if (!dr.length) dr = R.filter(function (r) { return r.day === x.id; });
          return { id: x.id, f: x.f || '', hours: dr.length ? span(dr) : '' };
        }),
        chips: lineupsOf(R).map(function (x) { return { l: x.l, n: x.n }; }),
        rows: rows.map(function (r) {
          return { t: r.t, n: r.n, a: r.ak, s: r.s, ol: r.ol || '', i: r.i, l: r.l, kind: r.kind, g: r.g, key: r.key, u: r.u };
        }),
      };
    });
  };
  window.addEventListener('pk-vo-now', function () {
    played = true;
    var st = document.querySelector('.pkpv-st');   /* something started playing from the notes: the still steps aside */
    if (st && !(now() || {}).dock) st.remove();
    if (el && !el.hidden && S.tab === 'sched') setTimeout(draw, 0);
  });
})();
