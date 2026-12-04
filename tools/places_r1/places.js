/* pk-places: Places map and neighborhood pages, round 1 (Nov 13 2026). Source: tools/places_r1/places.js, spliced into index.html by tools/places_r1/build.py.
   Design: Dropbox _catalogs/design_note_map_neighborhoods_direction_nov12_full.md + addendum, addendum2, addendum3 (Zale, Nov 12 2026).
   Drawn into islands the app's renderer leaves alone (data-pk-own):
     #pkpl      the map (Places tab and every neighborhood page). One map node lives for the whole visit and moves between islands, so zoom and place survive a page change.
     #pkpl-sp   phone and portrait tablet: the see-through space above the sheet (the map shows through it; touches there go to the map)
     #pkpl-top  the top of the sheet / panel: grab bar, hero photos, kind, name, title, hook, and the schedule when one is posted
   The rest of the neighborhood page (video, This summer, Who built it, year by year, who played, a day here) is the app's own neighborhood page, restyled as the sheet by places.css.
   The old map (farmmap/lab-phone.html) stays for the past-year Time Machine and at ?old=places. No timers: layout runs on load, resize and the app's render. */
(function () {
  'use strict';
  var HH = /*@HOODS_HOME*/null;   /* tools/home_r2/hoods_home.json: shapes, pin points and the photo director's preview photos with crops */
  if (!HH) return;
  var NB = /*@NAME_BOXES*/null, NP = /*@NAME_PATHS*/null; var NBOX = NB;   /* NP: each neighborhood's lettering as drawn on the 2026 map (vector, from the PDF) */   /* where each neighborhood's own painted name sits on the art (from the 2026 PDF): labels go right on it */
  var MI = /*@MAP_ICONS*/null, AMI = /*@AMEN_ICONS*/null, CARDS = /*@CARDS*/null, BC = /*@BUILD_CARDS*/null;   /* CARDS: Home's cards for the Farm (Zale, Nov 24): {experience: {place: [{t, y, b, i, p, v}]}}, words from Copy Review's newest files, photos and clips as Home's (tools/places_r1/cards_build.py) */   /* the map's amenity icons, lifted from the 2026 layered map PDF: [kind, x, y, owner neighborhood] (tools/places_r1/map_icons.json) and their one-color glyphs (amen_icons.json) */
  var XH = /*@XP_HOME*/null, XM = /*@XP_MINE*/null;   /* experiences: Home's words, icons and photos (tools/places_r1/xp_home.json) and this chat's final Nov 19 picks (tools/places_r1/xp_manifest.json) */
  if (!XH || !XM) XH = XM = null;
  var XW = /*@XP_WORDS*/null, XWdone = false, BYW = /*@BY_WORDS*/null;   /* BYW: Copy's build stories (hoods.<id>.by.<year>.d on copy-review-nov22) until Site Build merges */   /* Copy Review's words (Nov 22 draft 1, tools/places_r1/xp_words.json); data.json xpWords wins once Site Build merges it */
  function words() {
    if (XWdone || !XH) return; var d = data(); if (!d || !d.hoods) return; XWdone = true;
    var W = d.xpWords || XW; if (!W) return; M0W = W.map || {}; XFW = W.XPF || {};
    Object.keys(W.XPD || {}).forEach(function (e) { XH.XPD[e] = W.XPD[e]; });
    Object.keys(W.XPB || {}).forEach(function (e) { XH.XPB[e] = XH.XPB[e] || {}; Object.keys(W.XPB[e]).forEach(function (k) { XH.XPB[e][k] = W.XPB[e][k]; }); });
    if (CARDS && CARDS._w && CARDS._w.xp_line) XH.XPD.Architecture = CARDS._w.xp_line;   /* Copy Review's Wonders line for the Farm (farm_words_nov24, row design_neighborhoods-46) */
    if (XW) { M0W = Object.assign({}, M0W, XW.map || {}); XFW = XW.XPF || {}; Object.keys(XW.XPD || {}).forEach(function (e) { XH.XPD[e] = XW.XPD[e]; }); }   /* Dec 2 (Zale): Copy Review's front page and guide-top words (farm_front_and_guide_tops_dec02_draft1.csv) win over the older data.json words on the Farm */
    HKW = W.hook || {}; DSW = W.desc || {}; WCN = W.cn || {};   /* read through hookOf/ddOf, so the shared data (and Home) are never changed */
  }
  var XFW = {}, M0W = {}, HKW = {}, DSW = {}, WCN = {}, HKEY = null;
  function kick(y) { return (M0W.buildKicker || 'The {year} build').replace('{year}', y); }   /* Copy, Nov 22 (copy_review-40 g) */
  function phoneFirst() { var t = M0W.phoneFirst || 'Pick one below to light up the map, or see all 20 neighborhoods.', a = 'see all ' + ids().length + ' neighborhoods', m = /see all \d+ neighborhoods/.exec(t);
    t = esc(t); return m ? t.replace(esc(m[0]), '<button type="button" class="pkpl-psall">' + esc(a) + '</button>') : t; }
  function hkey(h) { if (!HKEY) { HKEY = new Map(); var d = data(); Object.keys(d.hoods).forEach(function (k) { HKEY.set(d.hoods[k], k); }); } return HKEY.get(h); }
  function hookOf(h) { var k = h && hkey(h); return (k && HKW[k]) || (h && h.hook) || ''; }
  function ddOf(h) { var k = h && hkey(h); return (k && DSW[k]) || (h && h.dd) || ''; }
  var W = HH.size[0], H = HH.size[1], TF = 4898 / 2041, TS = 1024 / TF;   /* farmmap/t/<col>_<row>.webp: the full-detail map in 1024px tiles (4898 x 9144) */
  var KIND = { stage: 'Stage neighborhood', around: 'Gathering neighborhood', camp: 'Camping neighborhood' };
  var ORDER = ['woods', 'paddock', 'cherryhill', 'grove', 'windmill', 'galaxy', 'lucky', 'farmhouse', 'curation', 'refuge', 'coyote', 'courtyard', 'market', 'orchard', 'welcomelot', 'lushcamp', 'quailtrail', 'southcamp', 'wildcamp', 'willowcamp'];
  var CORE = ['woods', 'refuge', 'coyote', 'cherryhill', 'market', 'grove', 'windmill', 'paddock', 'galaxy', 'courtyard'];   /* desktop start: Woods down to the Courtyard (addendum 3) */
  var AMN = { stage: 'Stages', restroom: 'Restrooms', water: 'Water', food: 'Food', bar: 'Bars', coffee: 'Coffee', craft: 'Craft and makers', atm: 'ATMs', dishes: 'Dish return', dishwash: 'Dish wash', wash: 'Hand wash', medical: 'Medical', shower: 'Showers', charge: 'Charging', info: 'Info', ice: 'Ice', dj: 'DJ booths', smoke: 'Smoking', shuttle: 'Shuttle', bike: 'Bike parking', moto: 'Motorcycle parking', parking: 'Parking', rv: 'RV camping', carcamp: 'Car camping', access: 'Accessible camping', gear: 'Gear drops', tent: 'Camp sites', ticket: 'Tickets', merch: 'Merch' };
  var ISZ = { gear: 40 }, IS0 = 30;   /* plate size in map pixels (the art's plates were about 41) */
  function amGlyph(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ((AMI || {})[k] || '') + '</svg>'; }
  function amOf(k) { return (MI || []).filter(function (z) { return z[0] === k; }); }
  function amUse(z) { var w = ISZ[z[0]] || IS0; return '<use href="#pkpl-i-' + z[0] + '" x="' + (z[1] - w / 2) + '" y="' + (z[2] - w / 2) + '" width="' + w + '" height="' + w + '"/>'; }
  var AMEN = { restroom: ['Restrooms', 'restroom.webp'], water: ['Water', 'water.webp'], bar: ['Bars', 'bar.webp'], food: ['Food', 'food.webp'], coffee: ['Coffee', 'coffee.webp'], craft: ['Craft', 'craft.webp'], shower: ['Showers', 'shower.webp'], atm: ['ATMs', 'atm.webp'], kids: ['Kids', 'kids.svg'], shuttle: ['Shuttle', 'shuttle.webp'], access: ['Accessible', 'access.webp'], medical: ['Medical', 'medical.webp'], info: ['Info', 'info.webp'], charge: ['Charging', 'charge.webp'], merch: ['Merch', 'merch.webp'], ice: ['Ice', 'ice.webp'], dishes: ['Dish return', 'dishes.webp'], bike: ['Bike parking', 'bike.webp'], massage: ['Massage', 'massage.webp'], smoke: ['Smoking', 'smoke.webp'] };
  var HERO_MS = 6500, HERO_FADE = 1500;   /* Zale, Nov 19: calmer: 6.5 s per photo, 1.5 s crossfade */

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function app() { return window.comp || window.__pkApp || null; }
  function site() { var a = app(); return (a && a.state) || window.__pkSt || {}; }
  function data() { return site().data || null; }
  /* the sale line above Tickets comes from the site's own sale calendar (data.json announce), never a date typed here: whatever sale is on today says so, and no end date is printed (Zale's tickets copy rule) */
  function saleLine() {   /* Zale, Dec 2: until Jan 5 the Early Bird sale has not started, so the line says when; from Jan 5 it says it is on. Stand-in date from Zale, to be replaced by the tickets calendar (data.json announce) when that carries the real start. No end date is printed. */
    var n = new Date(), td = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
    if (td < '2026-11-19') return '';
    return td < '2027-01-05' ? 'Early Bird tickets go on sale Jan 5' : 'Early Bird pricing is on';
  }

  function top() { var s = site().stack || []; return s[s.length - 1] || {}; }
  function go(r, x, rep) { var a = app(); if (a && a.go) a.go(r, x || {}, rep); }
  function leaveFarm() {   /* the round back: back to the page before the Farm, past every place and guide opened on it. The Farm as the first page (a shared link, a reload, a new tab) goes Home (Nov 28) */
    var a = app(), S = (a && a.state && a.state.stack) || [], k = 0; while (k < S.length && (S[S.length - 1 - k].r === 'hoods' || S[S.length - 1 - k].r === 'hood')) k++;
    if (!a || !a.back || k >= S.length) { go('home'); return; }
    if (k > 1) a.state.stack = S.slice(0, S.length - k + 1); a.back();
    setTimeout(function () { try { var R = window.pkRoute, T = a.state.stack[a.state.stack.length - 1]; if (R && R.hashOf && T && T.r !== 'hoods' && T.r !== 'hood') { var h = R.hashOf(T); if (h && location.hash !== h && /neighborhoods|hood/.test(location.hash)) history.replaceState(history.state, '', h); } } catch (e) {} }, 0); }   /* Nov 29 (design review): the address follows the page you land on, so a reload or a share never reopens the Farm */
  function inApp() { if (window.navigator.standalone === true) return true; try { return !!(window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)); } catch (e) { return false; } }
  var FIRSTURL = (function () { try { var n = performance.getEntriesByType('navigation')[0]; return (n && n.name) || ''; } catch (e) { return ''; } })();
  function landedOnFarm() { var h = (FIRSTURL.split('#')[1] || ''); return /^\/(neighborhoods|hood\/)/.test(h); }   /* visitor r1: a bottom-tab tap resets the app's stack, so "first page" is read from the address the visitor arrived at */
  function farmFirst() { if (!landedOnFarm()) return false; var S = site().stack || []; for (var i = 0; i < S.length; i++) if (S[i].r !== 'hoods' && S[i].r !== 'hood') return false; return true; }
  function fbState(fb) {   /* Zale, Nov 28 16:40: in a browser tab the browser's own Back does the stepping, so the upper left stays empty; only when the Farm is where the visit started (a shared link, a search result) does a round Pickathon logo sit there, the way to the rest of the site. The installed app has no browser Back and keeps the round back arrow */
    var tab = !inApp(); fb.classList.toggle('pkpl-fb-tab', tab); fb.classList.toggle('pkpl-fb-first', tab && farmFirst()); }
  /* Nov 28: the browser's Back (and Android's back gesture) steps back through the Farm the same way the X does: an open guide or amenity list is its own history step, so Back closes it instead of leaving the Farm. Entries carry co:1, which the app's router ignores */
  var LAYER = 0;
  function inGuideStep() { return !!(history.state && history.state.pkplL); }
  var DEADL = 0;   /* Dec 3 (Zale: swiping showed a fragment of a closed list): the X no longer steps the history back, which left the closed guide as a 'forward' page the phone's swipe could peek at; it marks this entry closed instead, the next guide reuses it, and Back skips it */
  function layerPush() { if (inGuideStep() || top().r !== 'hoods') return; try { if (history.state && history.state.pkplD) { history.replaceState({ co: 1, pkplL: 1 }, '', location.href); DEADL = 0; LAYER = 1; return; } history.pushState({ co: 1, pkplL: 1 }, '', location.href); LAYER = 1; } catch (e) {} }
  function layerBack() { if (inGuideStep()) { try { history.replaceState({ co: 1, pkplD: 1 }, '', location.href); DEADL = 1; } catch (e) { history.back(); return true; } } LAYER = 0; return false; }   /* test r4: decided from the history entry itself, not a flag a Nearby Back could clear */
  function layerClose() { if (!M) return; if (M.amen && !M.xp) { M.amen = ''; amenDraw(); lit(); titleDraw(); home(); } else if (M.xp) xpPick(M.xp, 1); }
  var FINDL = 0, FINDPOP = null;   /* test r1 M2: search is its own history step: Back closes it and stays on the Farm */
  function findPush() { if (FINDL) return; var r = top().r; if (r !== 'hoods' && r !== 'hood') return; try { history.pushState({ co: 1, pkplF: 1 }, '', location.href); FINDL = 1; } catch (e) {} }
  function findClose(then) { var f = M && $('.pkpl-find', M.el); if (f) f.hidden = true; if (FINDL && history.state && history.state.pkplF) { FINDL = 0; FINDPOP = then || function () {}; history.back(); } else { FINDL = 0; if (then) then(); } }
  document.addEventListener('click', function (e) { if (!FINDL || !M || (e.target.closest && e.target.closest('#pkpl,#pkpl-top'))) return; var f = $('.pkpl-find', M.el); if (f) f.hidden = true; FINDL = 0; }, true);   /* test r2: a click outside the Farm (the desktop header) closes search; its history step is left behind and skipped below */
  window.addEventListener('popstate', function (ev) { var S0 = ev.state || {}; NB = []; if (S0.pkplF && !FINDL && !FINDPOP) { try { history.back(); } catch (e) {} return; } }, true);   /* a search step whose search is gone is skipped; after any Back the Nearby trail starts fresh */
  window.addEventListener('popstate', function () { if (FINDPOP) { var t = FINDPOP; FINDPOP = null; setTimeout(t, 0); return; } if (FINDL) { FINDL = 0; var f = M && $('.pkpl-find', M.el); if (f) f.hidden = true; } }, true);
  window.addEventListener('popstate', function (ev) { var S7 = ev.state || {}; if (S7.pkplD) { if (M && !M.xp && !M.amen && top().r === 'hoods') { try { history.back(); } catch (e) {} } return; } if (DEADL) { DEADL = 0; if (M && !M.xp && !M.amen && top().r === 'hoods' && !S7.pkplL && !S7.pkplF && !S7.co) { try { history.back(); } catch (e) {} } } }, true);   /* Back from a closed-list entry lands on the same Farm, so it steps once more; a closed entry reached by Back is skipped */
  window.addEventListener('popstate', function (ev) { var S = ev.state || {}; if (!M) return;
    if (S.pkplL) { if (top().r === 'hood') { var a = app(); if (a && a.back) a.back(true); return; } if (top().r === 'hoods' && !M.xp && !M.amen && !S.pkplF) { try { history.back(); } catch (e) {} } return; }   /* Back from a place opened from a guide: the place closes and the guide stays; a guide step whose guide is already closed is skipped */
    LAYER = 0; if (!S.pkplF && top().r === 'hoods' && (M.xp || M.amen)) layerClose(); });
  var V2Q = !/[?&]v1\b/.test(location.search), V2 = !/[?&]v1\b/.test(location.search), V2G = (location.search.match(/[?&]g=(\w+)/) || [])[1] || 'strong';   /* Zale Nov 22 00:39 'build it': the left-column layout is live on desktop; phone and tablet too since Nov 22 00:50; ?v1 shows the old layout */   /* MOCK Nov 21: left-column layout, gradient strength */
  var V2L = (location.search.match(/[?&]L=(\w+)/) || [])[1] || 'tiles';   /* MOCK: long-list style, tiles or cols */
  /* MOCK Nov 21 (Zale): a rough 2027 palette painted over today's map to judge it; provisional kit colors (near-black #2E292A, mauve #85506A, gold #BF9D27, pink #E5B6CC), official swatches pending from Artwork */
  /* Nov 28: the 2027 map files moved to ?v=4. The service worker keeps a ?v= file forever under the same URL, so phones that saw the map before the Nov 23 clean rebuild were still showing the old art (frog, old labels); a new version is the only way to replace it. Bump this again whenever map4 or t4 changes. */
  var PAL27 = !/[?&]pal=26/.test(location.search);   /* 2027 map look on every size (Zale Nov 22 'all form factors'); ?pal=26 shows the old colors */   /* 2027 map look on desktop (Zale Nov 22); phones keep the 2026 look until their check */
  /* Artwork's 2027 map fills (artwork-47, from Travis's binder inks): light tier and deep tier, alternating between neighbors */
  var P27 = { woods: '#D1A47D', cherryhill: '#D79D98', grove: '#8A7632', windmill: '#D79D98', paddock: '#D1A47D', galaxy: '#976D48', lucky: '#C2AD6A', farmhouse: '#D79D98', curation: '#9D6762',
    refuge: '#D19CB4', coyote: '#97667D', courtyard: '#D19CB4', market: '#97667D', orchard: '#97667D', quailtrail: '#B5ABAE',
    welcomelot: '#B5ABAE', willowcamp: '#7E7577' };
  function wide() { var w = window.innerWidth, h = window.innerHeight; return w >= 1200 || (w >= 900 && w > h) || (w >= 600 && w > h && h < 500); }   /* Nov 29 (Zale: a sideways phone uses the left panel, like a sideways iPad) */   /* desktop and sideways tablet: panel on the left, map on the right */
  function touch() { return !!(window.matchMedia && matchMedia('(hover: none)').matches); }
  function calm() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function ids() { var D = data(); return ORDER.filter(function (k) { return D && D.hoods[k] && HH.shapes[k]; }); }
  function pt(k) { var p = HH.pts[k] || (data().hoods[k] || {}).p || [50, 50]; return [p[0] / 100 * W, p[1] / 100 * H]; }
  var BOX = {};
  function box(k) {   /* the shape's bounds in map units */
    if (BOX[k]) return BOX[k];
    var n = String(HH.shapes[k] || '').match(/-?\d+(\.\d+)?/g) || [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (var i = 0; i + 1 < n.length; i += 2) { var x = +n[i], y = +n[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x0 > x1) { var p = pt(k); x0 = p[0] - 60; x1 = p[0] + 60; y0 = p[1] - 60; y1 = p[1] + 60; }
    if ((x1 - x0) * (y1 - y0) > 0.12 * W * H) { var q = pt(k), R = 340; x0 = q[0] - R; x1 = q[0] + R; y0 = q[1] - R; y1 = q[1] + R; }   /* Nov 20: the big camp zones (Wild Camp, Lush Camp) are most of the farm; frame them around their own emblem, not the whole zone, so a pick lands on the place */
    return (BOX[k] = [x0, y0, x1, y1]);
  }
  function union(L) { var b = [1e9, 1e9, -1e9, -1e9]; L.forEach(function (k) { var x = box(k); b = [Math.min(b[0], x[0]), Math.min(b[1], x[1]), Math.max(b[2], x[2]), Math.max(b[3], x[3])]; }); return b; }
  var STV = {"curation":[547.5,3622.8],"wildcamp":[736.3,520.0],"lucky":[813.4,3296.5],"windmill":[875.9,2575.2],"southcamp":[861.7,3564.0],"paddock":[1005.1,2803.1],"courtyard":[1039.3,3212.8],"orchard":[1041.8,3315.3],"galaxy":[1063.0,3103.6],"lushcamp":[1110.5,1468.9],"coyote":[1323.0,2080.2],"farmhouse":[1345.5,3316.5],"grove":[1331.8,2508.5],"cherryhill":[1386.4,2284.8],"market":[1532.6,2417.7],"willowcamp":[1641.0,3589.9],"woods":[1756.4,1317.6],"refuge":[1784.7,1984.7],"welcomelot":[1897.7,3589.5]};   /* Zale, Nov 29 22:45: vector stamps (Artwork, artwork-56) laid exactly over the stamps painted in the map art, so they stay sharp at any zoom; centers measured from map5 */
  function emb(k) { if (PAL27) return 'i/y27sv/' + k + '.svg';   /* 2027 look: Artwork's one-ink stamps (artwork-48) everywhere the map shows an emblem */
    var h = data().hoods[k] || {}; return h.icw || ('ic2/' + k + '.png'); }   /* the white emblems Home uses */
  function stageHood() { var D = data(), m = {}; (D.stages || []).forEach(function (s) { m[s.id] = s.h; }); return m; }


  /* ---------- experiences (Zale, Nov 19: it is all about the experience; Home's list, order, icons and words) ---------- */
  var XO = XH ? Object.keys(XH.XPD) : [];
  (function () { var lead = ['Music', 'Architecture'].filter(function (k) { return XO.indexOf(k) >= 0; }); XO = lead.concat(XO.filter(function (k) { return lead.indexOf(k) < 0; })); if (XO.indexOf('Architecture') >= 0) XO = XO.filter(function (k) { return k !== 'Art'; }); })();   /* Zale, Dec 1 16:05: one visitor guide called Art (the builds plus standalone pieces); the data keeps both lists */   /* Zale, Nov 22: Music first, then Architecture (independent review: first-timers reach for Music) */
  var XFIX = { Music: ['woods', 'paddock', 'cherryhill', 'grove', 'windmill', 'galaxy', 'lucky', 'farmhouse', 'curation'], DJs: ['market', 'courtyard', 'windmill', 'woods', 'curation'], Literary: ['woods', 'windmill'], Wellness: ['lucky', 'courtyard', 'refuge', 'coyote', 'windmill'] };   /* Zale's Nov 19 rulings over Home's first lists: no Literary or DJs at Lucky; Literary at the Woods; Wellness at Coyote is movement and play */
  var XPC = {}, XAC = {};
  function xpPlaces(e) {
    if (XPC[e]) return XPC[e]; var D = data(), L;
    if (e === 'Architecture') { var AP = XFIX.Art || Object.keys((XH.XPB || {}).Art || {}); L = ids().filter(function (k) { return D.hoods[k].k !== 'camp' || AP.indexOf(k) >= 0; }); }   /* Art guide: every build, plus camps with a standalone piece */
    else if (e === 'Camping') L = ['wildcamp', 'lushcamp', 'willowcamp', 'southcamp'];
    else L = XFIX[e] || Object.keys((XH.XPB || {})[e] || {});
    return (XPC[e] = L.filter(function (k) { return HH.shapes[k] && D.hoods[k]; }));
  }
  function xpAt(k) { return XAC[k] || (XAC[k] = XO.filter(function (e) { return xpPlaces(e).indexOf(k) >= 0; })); }
  function xpPhotos(e, k) {
    var out = [], add = function (z) { if (z && z.i && !out.some(function (o) { return o.i === z.i; })) out.push({ i: z.i, p: z.p || '50% 50%' }); };
    if (e === 'Architecture') (((XM.arch || {})[k]) || []).forEach(function (z) { add({ i: z.f, p: z.p }); });
    else {
      (((XM.xp || {})[e] || {})[k] || []).forEach(function (z) { add({ i: z.f, p: z.p }); });
      var h = ((XH.XPH || {})[e] || {})[k]; (Array.isArray(h) ? h : h ? [h] : []).forEach(function (z) { add(typeof z === 'string' ? { i: z } : z); });
    }
    if (out.length < 3 && e !== 'Architecture') (((XM.arch || {})[k]) || []).slice(0, 3 - out.length).forEach(function (z) { add({ i: z.f, p: z.p }); });
    return out.slice(0, e === 'Architecture' ? 8 : 5);
  }
  function thumbOf(e, k) { var cz = cardsOf(e, k)[0]; var z = cz ? { i: cz.i } : e && xpPhotos(e, k)[0]; return z ? 'i/th/' + z.i.split('?')[0].split('/').pop().replace(/\.\w+$/, '') + '.webp' : ''; }   /* Zale, Nov 22: menu first; small square photos made by tools/places_r1/thumbs.py */
  function pic(e, k) { var t = thumbOf(e, k); return t ? '<span class="pkpl-tw"><img class="pkpl-tp" src="' + esc(t) + '" alt="" loading="lazy" decoding="async"><img class="pkpl-te" src="' + esc(emb(k)) + '" alt=""></span>' : '<img src="' + esc(emb(k)) + '" alt="">'; }
  function XN(e) { return esc(e === 'Architecture' ? 'Art' : e); }   /* Zale, Dec 1 16:05: visitors read "Art" for the builds (a temporary city of imagination); architecture is the story of how it was made, told in the build section and credits */   /* Nov 28 (Zale 15:37, design_home-71): the plain word "Architecture" is back where visitors read it; "Wonders" is retired on the Farm */
  function cardsOf(e, k) { var ov = (((BC || {})[k] || {}).xp || {})[e]; var o = (ov && ov.cards) || ((CARDS || {})[e] || {})[k] || [];   /* Zale, Dec 1 15:56: the Farm may pick its own photos and draft lines per place and experience (build_cards.json xp); words go to Copy Review */ return e === 'Architecture' ? o.concat(((CARDS || {}).Art || {})[k] || []) : o; }
  function cardSet(k, first) { var o = [], seen = {}; [first].concat(XO.filter(function (e) { return e !== 'Architecture'; }), ['Architecture']).forEach(function (e) { if (!e || seen[e]) return; seen[e] = 1; cardsOf(e, k).forEach(function (c) { o.push({ e: e, c: c }); }); }); return o; }   /* a place's cards, the experience you came from first, then the experience order */
  function rowLine(e, k) { var r = (((CARDS || {})._row || {})[e] || {})[k]; if (r) return r; var L = cardsOf(e, k); if (e === 'Music' || e === 'Architecture' || !L.length) return ''; return L.length === 1 ? L[0].t : ''; }   /* Copy Review's row line when it lands (xpWords.ROW, row design_neighborhoods-46); else the card's title */
  function rowNames(e, k) { var L = cardsOf(e, k); return e !== 'Music' && e !== 'Architecture' && L.length > 1 ? L.map(function (c, i) { return '<span class="pkpl-cn" data-ci="' + i + '">' + esc(c.s || c.t) + '</span>'; }).join('<i aria-hidden="true"> \u00b7 </i>') : ''; }   /* Zale, Nov 23 16:03: the experience reads "Wonders" (design_home-52); label only, the data key stays Architecture until Copy decides the rest */
  function xpLine(e, k) { var rl = CARDS && rowLine(e, k); if (rl) return rl; if (CARDS && e !== 'Music' && e !== 'Architecture' && cardsOf(e, k).length > 1) return cardsOf(e, k).map(function (c) { return c.s || c.t; }).join(' \u00b7 '); var b = ((XH.XPB || {})[e] || {})[k]; return b || (e === 'Architecture' ? (hookOf(data().hoods[k]) || (data().hoods[k] || {}).t || '') : XH.XPD[e] || ''); }
  function xpIcon(e) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (XH.XPI[e] || '') + '</svg>'; }
  /* Dec 2 (Zale): a guide opens on its menu of kinds ("what do you want to do?"); a tapped kind lights only the neighborhoods that have it, on the map and in the list. Groups are draft words for Copy Review; a card joins a group by its short name (s) or title (t) */
  var BILL = /*@BILL*/null;
  var K26 = /*@KINDS26*/null;   /* Dec 2 (Zale): prototype from Lineup's 2026 listings (subjects_2026_draft9 kinds and styles, sets_2026_draft7 times), Family and Wellness only */
  var H26 = { 'coyote': 'coyote', 'coyote crafts': 'coyote', 'coyote workshop': 'coyote', 'cedarwood': 'coyote', 'feeding nest': 'coyote', 'trackers': 'coyote', 'the refuge': 'refuge', 'galaxy barn': 'galaxy', 'lucky barn': 'lucky', 'windmill': 'windmill', 'cherry hill': 'cherryhill', 'grove': 'grove', 'woods': 'woods', 'paddock': 'paddock', 'farmhouse': 'farmhouse', 'curation': 'curation', 'courtyard': 'courtyard', 'market': 'market', 'lucky': 'lucky', 'lush camp': 'lushcamp', 'orchard': 'orchard' };   /* names Lineup writes that are Farm places; stage words (Slab, Pumphouse, Edge) resolve through the site's stage table instead */
  (function () {   /* Dec 3 16:16 (Zale's 2026 Beverage Matrix, Google Sheet): which public bar pours which brand. Bars: Galaxy Bar = Galaxy Barn, Space Bar = Grove (Zale), Windmill, Cherry Hill, Woods; backstage bars and the Pumphouse left out; prices and quantities never copied. Listing names map to the sheet's brand names by this hand-checked table only (no fuzzy matching). Brands the sheet pours that Lineup has not listed are shown as stand-in listings (mock: 1) until Lineup adds them (row -144). Earlier places are kept, never blanked. */
    if (!K26) return;
    var BAR = { G: 'Courtyard', Wi: 'Windmill', Sp: 'Grove', CH: 'Cherry Hill', Wo: 'Woods' };
    var MX = { 'Freight': 'G Sp CH Wo', 'Gigantic': 'G Wi Sp CH Wo', 'Fort George': 'G CH Wo', 'pFriem': 'G Wi Sp', '10 Barrel': 'G Sp', 'Hopworks': 'G CH', 'Little Beast': 'Wi Sp', 'Tiny Giants': 'Sp CH', 'Ruse': 'G', 'Crux': 'Sp', 'Ecliptic': 'CH', 'Ferment': 'Wo',
      "Bauman's": 'G Wi CH', 'Bull Run': 'G CH', 'Bend': 'Sp CH', 'Swift': 'Sp Wo', 'Portland Cider': 'Sp', 'Finnriver': 'Wo',
      'Lolo Hops': 'G Wi Sp CH Wo', 'Wyld': 'G Wi Sp CH Wo', 'Brew Dr.': 'G Sp CH Wo', 'Ginger Cult': 'G Wi Sp CH', 'Portal': 'G Sp CH', 'Wilderton': 'G Wi Sp CH',
      'La Vieille Ferme': 'G Wi Sp CH Wo', 'Astral': 'G Wi Sp CH Wo', "Broker's Gin": 'G Wi Sp CH Wo', 'Bulleit': 'G Wi Sp CH Wo', 'New Deal / Stumptown': 'G Wi Sp', 'Sun Ranch': 'CH Wo' };
    var AL = { 'Freight Beer (The Foundry)': 'Freight', 'Gigantic Brewing': 'Gigantic', 'Fort George Brewery': 'Fort George', 'pFriem': 'pFriem', '10 Barrel': '10 Barrel', 'Hopworks': 'Hopworks', 'Little Beast Brewing': 'Little Beast', 'Tiny Giants Brewing': 'Tiny Giants', 'Ecliptic Brewing': 'Ecliptic', 'Ferment Brewing': 'Ferment',
      "Bauman's Cider": "Bauman's", 'Bull Run Cider': 'Bull Run', 'Swift Cider': 'Swift', 'Brew Dr Kombucha': 'Brew Dr.', 'Ginger Cult': 'Ginger Cult', 'Portal Tea': 'Portal', 'Wilderton Non-Alcoholic Botanical Spirits': 'Wilderton', 'La Vieille Ferme': 'La Vieille Ferme', 'Brokers Gin': "Broker's Gin", 'New Deal Distillery': 'New Deal / Stumptown' };
    var NEWL = [['Ruse', 'Beer', ['Pale ale']], ['Crux', 'Beer', ['Hazy IPA']], ['Bend', 'Cider', ['Fruited']], ['Portland Cider', 'Cider', ['Fruited', 'Dry']], ['Finnriver', 'Cider', ['Fruited']], ['Lolo Hops', 'Hop water', ['Alcohol-free']], ['Wyld', 'Kombucha & soda', ['CBD seltzer', 'Alcohol-free']], ['Astral', 'Spirits', ['Tequila', 'Margarita']], ['Bulleit', 'Spirits', ['Whiskey']], ['Sun Ranch', 'Spirits', ['Vodka']]];
    var bars = function (b) { return (MX[b] || '').split(' ').filter(Boolean).map(function (x) { return BAR[x]; }); };
    K26.forEach(function (r) { if (r.l !== 'Drinks') return; var b = AL[r.n]; if (!b || !MX[b]) return; var have = String(r.h || '').split('|').map(function (x) { return x.trim(); }).filter(function (x) { return x && x.toLowerCase() !== 'drinks bars'; }); bars(b).forEach(function (p) { if (have.indexOf(p) < 0) have.push(p); }); r.h = have.join('|'); r.mx = 1; });
    K26.forEach(function (r) { if (r.l !== 'Drinks' || r.mx) return; var have = String(r.h || '').split('|').map(function (x) { return x.trim(); }).filter(function (x) { return x && x.toLowerCase() !== 'drinks bars'; }); if (have.length && hk26(have.join('|')).length) return; var to = (r.k === 'Coffee' || r.k === 'Tea & mate') ? 'Windmill|Market' : (r.k === 'Wine' || r.k === 'Spirits' || /^bale breaker$/i.test(r.n)) ? 'Curation' : 'Market'; r.h = to; r.mock = 1; });   /* Zale 16:19: coffee was spread between the Windmill and the Market; the wines and spirits not in the matrix were likely Curation's; the rest stand at the Market bar for the mockup */
    var seen = {}; K26.forEach(function (r) { if (r.l === 'Drinks') seen[AL[r.n] || r.n] = 1; });
    for (var ps9 = K26.length - 1; ps9 >= 0; ps9--) if (K26[ps9].l === 'Drinks' && /^portland syrups$/i.test(K26[ps9].n)) K26.splice(ps9, 1);   /* Zale, Dec 3 16:38: Portland Syrups is part of the cocktails, not a drink of its own */
    NEWL.forEach(function (x, i) { if (seen[x[0]]) return; K26.push({ l: 'Drinks', n: x[0], art: '', app: 'MOCK-DR-' + (i + 1), k: x[1], st: x[2], h: bars(x[0]).join('|'), spot: '', when: 'all festival', sl: [], status: 'played', a: '', mock: 1, mx: 1 }); });
    K26.forEach(function (r) { if (r.l === 'Drinks' && r.h) r.h = r.h.split('|').map(function (t) { return /^galaxy( barn)?$/i.test(t.trim()) ? 'Courtyard' : t; }).filter(function (t, k, A9) { return A9.indexOf(t) === k; }).join('|'); });   /* Zale, Dec 3 16:43: the Galaxy Barn's bar is the Courtyard bar */
  })();
  var KPH = { Family: { 'Childcare': 'i/xp-family-coyote.jpg', 'Outdoor adventure': 'i/xc/trackers.webp', 'Craft workshop': 'i/xc/crown.webp', 'Music class': 'i/xc/sing.webp', 'Storytelling': 'i/xc/hay.webp', 'Nursing & feeding': 'i/xc/quiet.webp', 'Youth band': 'i/xc/ukulele.webp', 'Yoga': 'i/xp-well-coyote.jpg', "Kids' performances": 'i/xp2-family-coyote-1.jpg', 'Kids Camp': 'i/xp-family-coyote.jpg', 'Making things': 'i/xc/crown.webp', 'Music classes': 'i/xc/sing.webp', 'Stories': 'i/xc/hay.webp', 'Family yoga': 'i/xp-well-coyote.jpg', 'Feeding Nest': 'i/xc/quiet.webp' }, Wellness: { 'Sound bath': 'i/xc/soundbath.webp', 'Showers': 'i/xc/shower.webp', 'Readings': 'i/xp2-well-refuge-3.jpg', 'Yoga': 'i/xc/vinyasa.webp', 'Movement': 'i/pk-windmill-h1.jpg', 'Herbal & apothecary': 'i/xc/bowl.webp', 'Nature & craft': 'i/xc/tags.webp' } };
  var VGRP = { Family: { 'Performer': "Kids' performances", 'Youth band': "Kids' performances", 'Puppet show': "Kids' performances", 'Square dance': "Kids' performances", 'Stand-up': "Kids' performances", 'Open mic': "Kids' performances", 'Childcare': 'Kids Camp', 'Craft workshop': 'Making things', 'Art workshop': 'Making things', 'Face painting': 'Making things', 'Storytelling': 'Stories', 'Outdoor adventure': 'Outdoor adventure', 'Music class': 'Music classes', 'Yoga': 'Family yoga', 'Nursing & feeding': 'Feeding Nest', 'Teen program': 'Teens' } };   /* Dec 2 (Zale): visitor kinds on the Farm, grouped from Lineup's kinds (which stay as they are); words are drafts for Copy Review */
  VGRP.Music = { 'Folk & singer-songwriter': 'Folk & songwriters', 'Indie folk': 'Folk & songwriters', 'Alt-country & Americana': 'Americana & country', 'Country & honky-tonk': 'Americana & country', 'Country dance': 'Americana & country', 'Bluegrass & old-time': 'Bluegrass & old-time', 'Indie rock': 'Indie rock & pop', 'Indie pop': 'Indie rock & pop', 'Soul, R&B & hip-hop': 'Soul, R&B & hip-hop', 'Electronic & experimental': 'Electronic & experimental', 'Latin & global': 'Latin & global', 'Reggae': 'Latin & global', 'Psychedelic & jams': 'Psych & jams', 'Jazz': 'Jazz & blues', 'Blues': 'Jazz & blues' };
  VGRP.Food = { 'Bakery': 'Breakfast & bakery', 'Biscuits & breakfast': 'Breakfast & bakery', 'Latin & Mexican': 'Latin & Mexican', 'Thai': 'Asian & island', 'Japanese': 'Asian & island', 'Sushi & poke': 'Asian & island', 'Noodles & dumplings': 'Asian & island', 'Hawaiian': 'Asian & island', 'BBQ': 'Southern & BBQ', 'Southern': 'Southern & BBQ', 'Cajun & Creole': 'Southern & BBQ', 'Italian': 'Italian', 'Seafood': 'Seafood', 'Sandwiches': 'Sandwiches & dogs', 'Hot dogs': 'Sandwiches & dogs', 'Sweets & treats': 'Sweets & treats', 'Mini donuts': 'Sweets & treats', 'Frozen lemonade': 'Sweets & treats', 'Acai bowls': 'Sweets & treats', 'Juice & smoothies': 'Juice & tonics', 'Herbal tonics': 'Juice & tonics', 'Seasonal': 'Farm fresh', 'Organic': 'Farm fresh', 'Farm-grown': 'Farm fresh', 'Fermented': 'Farm fresh', 'Market & pantry': 'Farm fresh', 'Vegan': '' };   /* Vegan waits for the diet filter (Lineup row -127) */
  VGRP.Drinks = { 'Beer': 'Beer & cider', 'Cider': 'Beer & cider', 'Flavored malt beverage': 'Beer & cider', 'Wine': 'Wine', 'Spirits': 'Spirits', 'Coffee': 'Coffee & tea', 'Tea & mate': 'Coffee & tea', 'Non-alcoholic spirits': 'Non-alcoholic', 'Non-alcoholic beer': 'Non-alcoholic', 'Hop water': 'Non-alcoholic', 'Kombucha & soda': 'Non-alcoholic', 'Syrup': 'Non-alcoholic' };
  VGRP.Craft = { 'Jewelry': 'Jewelry', 'Apparel, knitwear & hats': 'Clothing & hats', 'Vintage & western wear': 'Clothing & hats', 'Vintage costumes': 'Clothing & hats', 'Art & prints': 'Art & prints', 'Home & goods': 'Home & goods', 'Bags & leather': 'Home & goods', 'Skincare & herbal': 'Home & goods', 'Rocks, books & oddities': 'Oddities & toys', 'Instruments & toys': 'Oddities & toys', 'Environment': 'Good causes', 'Music education': 'Good causes', 'Arts & culture': 'Good causes', 'Polaroid portraits': 'Portraits' };
  VGRP.Literary = { 'Author readings': 'Author readings', 'Storytelling': 'Storytelling', 'Poetry': 'Poetry' };
  VGRP.Architecture = { 'Installation': 'Installations', 'Light show': 'Installations', 'Stage': 'Stages', 'Pavilion & shelter': 'Pavilions & shelters', 'Community build': 'Community builds', 'Play structure': 'Play structures' };
  var KAX = { Music: 'st', DJs: 'st', Food: 'st', Craft: 'st' };   /* Dec 2 (Zale): the row splits a guide by the word that splits it: styles where Lineup's kinds are flat (Band, DJ, Food booth), kinds elsewhere */
  var VORD = { Drinks: ['Beer & cider', 'Wine', 'Spirits', 'Coffee & tea', 'Non-alcoholic'], Family: ["Kids' performances", 'Kids Camp', 'Making things', 'Outdoor adventure', 'Music classes', 'Stories', 'Family yoga', 'Feeding Nest', 'Teens'] };
  function hk26(n) { return String(n || '').split('|').map(function (x) { return H26[x.trim().toLowerCase()]; }).filter(Boolean); }
  var STARS = (function () { try { return JSON.parse(localStorage.getItem('pk-stars-proto') || '{}'); } catch (e) { return {}; } })();
  function hStar(id, nm) { var on = !!STARS[id]; return '<button type="button" class="pkpl-star pkpl-hst' + (on ? ' on' : '') + '" data-pk2="star" data-id="' + esc(id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Star ') + esc(nm) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button>'; }   /* Zale Dec 2: the star is back in the sheet header, for the guide or the subject you are on */
  function starSave() { try { localStorage.setItem('pk-stars-proto', JSON.stringify(STARS)); } catch (e) { } }
  function k26(e) { return (K26 || []).filter(function (r) { return r.l === e; }); }
  var KGRP = { Wellness: [['Yoga', /yoga|vinyasa/i], ['Sound bath', /sound bath/i], ['Cedar showers', /shower/i], ['Tea ceremony', /tea/i], ['Readings', /tarot|reading/i], ['Typewriter poetry', /typewriter/i], ['Hikes', /hike|trail|miles of forest/i]] };
  function xpKinds(e) {   /* [{n: label, at: {place: card}}] in menu order */
    var R26 = k26(e); if (R26.length) { var o26 = [], b26 = {}, VG = VGRP[e] || {}; var SHk = stageHood(), SA = {}, D9 = data(), LM = ((D9.lineups || []).filter(function (x) { return x.id === (LUID[e] || String(e).toLowerCase()); })[0] || {}).m || []; (D9.sets || []).forEach(function (z) { var h9 = SHk[z.st] || SPOT26[z.st]; if (z.a && h9) (SA[z.a] = SA[z.a] || []).indexOf(h9) < 0 && SA[z.a].push(h9); });
      R26.forEach(function (r) { var keys = KAX[e] === 'st' ? r.st.map(function (x) { return x in VG ? VG[x] : x; }) : [VG[r.k] || r.k]; keys.filter(function (kn, i9) { return kn && keys.indexOf(kn) === i9; }).forEach(function (kn) { var z = b26[kn]; if (!z) { z = b26[kn] = { n: kn, at: {}, L: [], st: [] }; o26.push(z); } z.L.push(r); r.st.forEach(function (x) { if (z.st.indexOf(x) < 0) z.st.push(x); }); hk26(r.h).concat(SA[r.a] || []).forEach(function (hk) { if (!z.at[hk]) { var c9 = (cardsOf(e, hk) || [])[0] || {}; z.at[hk] = { t: r.n, i: (KPH[e] || {})[kn] || (KPH[e] || {})[r.k] || '', p: '50% 50%', _f: c9.i }; } }); }); });
      o26.forEach(function (z) { z.ns = z.L.reduce(function (m, r) { return m + (r.sl.length || 1); }, 0); }); var VO = VORD[e]; o26.sort(function (a, b) { if (VO) { var ia = VO.indexOf(a.n), ib = VO.indexOf(b.n); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); } if (KAX[e]) return b.L.length - a.L.length; return (b.ns + (KPH[e] && KPH[e][b.n] ? 100 : 0)) - (a.ns + (KPH[e] && KPH[e][a.n] ? 100 : 0)); });
      var BN = {}; if (e === 'Music' && BILL && BILL.b) BILL.b.forEach(function (x, i) { BN[String(x[0]).toLowerCase()] = i; }); var rk = function (r) { var b = BN[String(r.n).toLowerCase()]; if (b != null) return b; var x = LM.indexOf(r.a); return 1000 + (x < 0 ? 1e6 : x); }, used = {};   /* poster order where there is one; one photo per tile */
      o26.forEach(function (z) { z.top = z.L.slice().sort(function (a9, b9) { return rk(a9) - rk(b9); }).map(function (r) { return r.n; }); if ((KPH[e] || {})[z.n]) return; var R9 = z.L.slice().sort(function (a9, b9) { return rk(a9) - rk(b9); }), best = null; R9.some(function (r) { var A9 = r.a && (D9.artists || {})[r.a]; if (A9 && A9.i && !used[A9.i]) { best = A9; return true; } return false; }); if (!best) R9.some(function (r) { var A9 = r.a && (D9.artists || {})[r.a]; if (A9 && A9.i) { best = A9; return true; } return false; }); if (!best) { var hk0 = Object.keys(z.at).filter(function (hk) { return z.at[hk]._f && !used[z.at[hk]._f]; })[0] || Object.keys(z.at).filter(function (hk) { return z.at[hk]._f; })[0]; if (hk0) best = { i: z.at[hk0]._f, p: '50% 50%' }; } if (best) { used[best.i] = 1; Object.keys(z.at).forEach(function (hk) { z.at[hk].i = best.i; z.at[hk].p = best.p || '50% 30%'; }); } });   /* no act photo: that guide's own photo of one of its places */
      return o26.filter(function (z) { return Object.keys(z.at).length || z.L.length; }); }
    var G = KGRP[e], out = [], by = {};
    xpPlaces(e).forEach(function (k) { (cardsOf(e, k) || []).forEach(function (c) { var nm = c.s || c.t, lab = nm; if (G) { lab = ''; G.some(function (g) { if (g[1].test(nm) || g[1].test(c.t || '')) { lab = g[0]; return true; } return false; }); if (!lab) lab = nm; } if (!by[lab]) { by[lab] = { n: lab, at: {} }; out.push(by[lab]); } if (!by[lab].at[k]) by[lab].at[k] = c; }); });
    if (G) out.sort(function (a, b) { var ia = G.findIndex(function (g) { return g[0] === a.n; }), ib = G.findIndex(function (g) { return g[0] === b.n; }); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    return out; }
  KGRP.Family = null; KGRP.Music = null; KGRP.DJs = null; KGRP.Food = null; KGRP.Drinks = null; KGRP.Craft = null; KGRP.Literary = null; KGRP.Architecture = null;   /* kinds or styles from Lineup's 2026 listings (K26) */
  var DAYN = { Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  function tm12(t) { var m = /^(\d+):(\d+)/.exec(t || ''); if (!m) return ''; var h = +m[1], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + (m[2] !== '00' ? ':' + m[2] : '') + ' ' + ap; }
  var KDESC = { Family: { "Kids' performances": 'Kid bands, puppet shows, sing-alongs and a square dance on the Coyote stage, every day.', 'Kids Camp': 'Drop the kids at Cedarwood for a 90-minute creative workshop: build, craft and explore in an outdoor classroom.', 'Making things': 'Crafts, art projects, face painting and noisemakers at the Coyote craft tables.', 'Outdoor adventure': 'Trackers Earth leads foam archery, folk crafts and role-playing games in the woods.', 'Music classes': 'Sing, dance and play along with Portland music teachers, ending in a talent show.', 'Stories': 'Storytime, and stories typed on the spot by a traveling typist.', 'Family yoga': 'A gentle morning stretch for kids and parents together.', 'Feeding Nest': 'A shaded, quiet nook to feed and rest little ones, all weekend.', 'Teens': 'A volunteer program that gives teens a real job at the festival.' },
    Wellness: { 'Sound bath': 'Lie back while gongs, crystal bowls and live strings wash over you, from morning to late night.', 'Yoga': 'Vinyasa flow and deep stretch classes in the barns to start the day.', 'Movement': 'Morning runs, a guided hike up Scouters Mountain, qigong and slow, restorative movement.', 'Readings': 'Tarot and astrology readings in the Refuge.', 'Massage & bodywork': 'Book a massage with one of the Refuge therapists, any time over the weekend.', 'Breath & meditation': 'Guided plant meditations and a cacao ceremony.', 'Herbal & apothecary': 'Herbal tea and remedies from two apothecaries.', 'Nature & craft': 'Weave with natural fibers or make a flower crown.', 'Showers': 'Private outdoor teak showers in the Refuge.', 'Circles & support': 'A daily recovery support circle.', 'Rest spot': 'A quiet place to lie down between sets.' } };   /* Dec 2 (Zale): what actually happens, drawn from the 2026 listings; drafts for Copy Review (xpWords.map.kindDesc wins) */
  var KSUMT = { Family: 'Something for every age', Wellness: 'Rest, reset, recover', Music: 'Find your sound', DJs: 'Dance till late', Food: 'Eat well all weekend', Drinks: 'Raise a glass', Craft: 'Made by hand', Literary: 'Words in the woods', Architecture: 'Built by hand' };   /* drafts for Copy Review (xpWords.map.kindSumTitle wins) */
  function kSum(e, KD) {   /* Dec 2 (Zale): with nothing picked, the same box (same title, same size) sums up the guide in plain words */
    var R = k26(e), lo = '', hi = '', dd = {}; var fh = function (t) { return (+t.slice(0, 2) < 5 ? '2' + (24 + +t.slice(0, 2) - 20) : t.slice(0, 2)) + t.slice(2); }; R.forEach(function (r) { r.sl.forEach(function (x) { dd[x.d] = 1; var a = fh(x.s), b = fh(x.e || x.s); if (!lo || a < fh(lo)) lo = x.s; if (!hi || b > fh(hi)) hi = x.e || x.s; }); });   /* a set after midnight belongs to the night before */
    var nm = KD.map(function (z) { return (KAX[e] || e === 'Drinks') ? z.n : z.n.toLowerCase(); }), list = nm.length > 3 ? nm.slice(0, 3).join(', ') + ' and more' : nm.slice(0, -1).join(', ') + (nm.length > 1 ? ' and ' : '') + nm[nm.length - 1];
    var dn = Object.keys(dd).length, when = (lo ? 'from ' + tm12(lo) + ' to ' + tm12(hi) : 'morning to night') + (dn === 4 ? ' every day' : '');
    var t = ((M0W.kindSumTitle || {})[e]) || KSUMT[e] || ('All of ' + XN(e)), line = (((M0W.kindSumLines || {})[e]) || M0W.kindSumLine || '{list}, {when}. ' + ({ Music: 'Pick one to see who plays it.', DJs: 'Pick one to see who spins it.', Food: 'Pick one to see who serves it.', Drinks: 'Pick one to see who pours it.', Craft: 'Pick one to see who makes it.', Literary: 'Pick one to see who reads.', Architecture: 'Pick one to see where it stands.' }[e] || 'Pick one to see what it is.')).replace('{list}', list.charAt(0).toUpperCase() + list.slice(1)).replace('{when}', when);
    return '<div class="pkpl-kp pkpl-kp0" role="region" aria-label="' + esc(XN(e)) + '"><div class="pkpl-kph"><b>' + esc(t) + '</b></div><p class="pkpl-kpd">' + esc(line) + '</p></div>'; }
  function kPanel(e, z) {   /* Dec 2 (Zale): one pattern: a short description of what to expect, then the same Places | Lineup | Schedule below */
    var tp = z.top || [], d = ((M0W.kindDesc || {})[e] || {})[z.n] || (KDESC[e] || {})[z.n] || (tp.length ? (e === 'Music' ? 'Begin with ' : '') + (tp.length > 3 ? tp.slice(0, 3).join(', ') + ' and more.' : tp.slice(0, -1).join(', ') + (tp.length > 1 ? ' and ' : '') + tp[tp.length - 1] + '.') : ''), st = d ? '' : (z.st || []).slice(0, 6).join(' \u00b7 ');   /* no description yet: name real listings, in poster order */
    return '<div class="pkpl-kp" role="region" aria-label="' + esc(z.n) + '"><div class="pkpl-kph"><b>' + esc(z.n) + '</b><button type="button" class="pkpl-kx" data-xk="" aria-label="Show everything"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' + (d ? '<p class="pkpl-kpd">' + esc(d) + '</p>' : '') + (st ? '<p class="pkpl-kps">' + esc(st) + '</p>' : '') + '</div>'; }
  function lsRows(R, showK) {   /* one schedule: open-all-weekend listings first, then by day; after midnight ends the night */
    var by = {}, un = []; R.forEach(function (r) { if (!r.sl.length) un.push(r); r.sl.forEach(function (x) { (by[x.d] = by[x.d] || []).push({ r: r, x: x }); }); });
    var ord9 = function (t) { var h = parseInt(t || '0', 10); return (h < 6 ? h + 24 : h) * 60 + parseInt(String(t || '0:0').split(':')[1] || 0, 10); };
    var star = function (id, nm) { var on = !!STARS[id]; return '<button type="button" class="pkpl-star' + (on ? ' on' : '') + '" data-pk="star" data-id="' + esc(id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Star ') + esc(nm) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button>'; };
    var nmB = function (r, sub) { return '<button type="button" class="pkpl-ksn" data-pk="lst" data-app="' + esc(r.app) + '"><b>' + esc(r.n) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</button>'; };
    var o = un.length ? '<h3 class="pkpl-ksd">Open all weekend</h3><ol class="pkpl-ksl">' + un.map(function (r) { return '<li><span class="pkpl-kst"></span>' + nmB(r, [showK ? r.k : '', r.spot].filter(Boolean).join(' \u00b7 ')) + star(r.app, r.n) + '</li>'; }).join('') + '</ol>' : '';
    return o + Object.keys(by).sort(function (a, b) { return 'ThuFriSatSun'.indexOf(a) - 'ThuFriSatSun'.indexOf(b); }).map(function (d) { return '<h3 class="pkpl-ksd">' + esc(DAYN[d] || d) + '</h3><ol class="pkpl-ksl">' + by[d].sort(function (a, b) { return ord9(a.x.s) - ord9(b.x.s); }).map(function (q) { return '<li><span class="pkpl-kst">' + esc(tm12(q.x.s)) + (q.x.e ? '<small>to ' + esc(tm12(q.x.e)) + '</small>' : '') + '</span>' + nmB(q.r, [showK ? q.r.k : '', q.x.w || q.r.spot].filter(Boolean).join(' \u00b7 ')) + star(q.x.id || q.r.app, q.r.n) + '</li>'; }).join('') + '</ol>'; }).join(''); }
  function kindSched(k, XE) {   /* Dec 2 (Zale): inside a neighborhood, one schedule with a chip per kind (All first); a guide kind arrives preselected; a name opens its listing */
    if (!XE) return ''; var R0 = k26(XE).filter(function (r) { return hk26(r.h).indexOf(k) >= 0; }); if (!R0.length) return '';
    var VG0 = VGRP[XE] || {}, kOf = function (r) { return VG0[r.k] || r.k; }, K = [], cnt = {}; R0.forEach(function (r) { var q = kOf(r); if (!cnt[q]) { cnt[q] = 0; K.push(q); } cnt[q] += r.sl.length || 1; }); K.sort(function (a, b) { return cnt[b] - cnt[a]; });
    var kk = TOP.kk && cnt[TOP.kk] ? TOP.kk : ''; if (kk) { K = [kk].concat(K.filter(function (q) { return q !== kk; })); } var R = kk ? R0.filter(function (r) { return kOf(r) === kk; }) : R0;
    var st = R.reduce(function (m, r) { r.st.forEach(function (x) { if (m.indexOf(x) < 0) m.push(x); }); return m; }, []);
    return '<section class="pkpl-ks" id="pkpl-ks" aria-label="' + esc(XN(XE)) + ' schedule at ' + esc(data().hoods[k].n) + '"><p class="pkpl-nbk">' + esc(XN(XE)) + ' at ' + esc(data().hoods[k].n) + ' \u00b7 2026 schedule</p>' +
      '<div class="pkpl-kch" role="group" aria-label="Show">' + [''].concat(K).map(function (q) { return '<button type="button" class="pkpl-kc' + (q === kk ? ' on' : '') + '" data-pk="kchip" data-k="' + esc(q) + '" aria-pressed="' + (q === kk) + '">' + esc(q || 'All') + (q ? '' : ' <small>' + R0.length + '</small>') + '</button>'; }).join('') + '</div>' +
      (kk && st.length ? '<p class="pkpl-kps">' + esc(st.slice(0, 6).join(' \u00b7 ')) + '</p>' : '') + lsRows(R, !kk) + '</section>'; }
  function placeSched(k, XE) {   /* Zale Dec 2 22:54: a place is the guide with the place locked: "What do you want to do?" + experience tiles from this place, one line, day chips, then a time column (time, photo, name, styles, a line, star); no filter sentence, one place */
    if (!XE || XE === 'Architecture') return ''; var D = data(), h = D.hoods[k], A = D.artists || {};
    var at = function (e) { return k26(e).filter(function (r) { return hk26(r.h).indexOf(k) >= 0; }); };
    var XA = (xpAt(k) || []).filter(function (e) { return e !== 'Architecture' && at(e).length; }); if (XA.indexOf(XE) < 0) return '';
    var R = at(XE), days = [], tm = {}; R.forEach(function (r) { r.sl.forEach(function (x) { if (x.w && hk26(x.w).indexOf(k) < 0) return; if (days.indexOf(x.d) < 0) days.push(x.d); }); });
    days.sort(function (a, b) { return 'ThuFriSatSun'.indexOf(a) - 'ThuFriSatSun'.indexOf(b); });
    var pd = TOP.pd && (TOP.pd === 'All' || days.indexOf(TOP.pd) >= 0) ? TOP.pd : (days[0] || 'All');
    var ord9 = function (t) { var q = parseInt(t || '0', 10); return (q < 6 ? q + 24 : q) * 60 + parseInt(String(t || '0:0').split(':')[1] || 0, 10); };
    var img = function (r) { var a = A[r.a] || {}; return a.i || ''; }, one = function (r) { var a = A[r.a] || {}, t = (a.bf && a.bf[0]) || a.b || ''; t = String(t).split(/(?<=[.!?])\s/)[0]; return t.length > 120 ? t.slice(0, 116).replace(/\s+\S*$/, '') + '…' : t; };
    var star = function (id, nm) { var on = !!STARS[id]; return '<button type="button" class="pkpl-star' + (on ? ' on' : '') + '" data-pk="star" data-id="' + esc(id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Star ') + esc(nm) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button>'; };
    var row = function (r, x) { var im = img(r), d = one(r); return '<li class="pkpl-pr"><span class="pkpl-prt">' + (x ? esc(tm12(x.s)) + '' : '') + '</span><button type="button" class="pkpl-pri" ' + (A[r.a] ? 'data-psj="' + esc(r.a) + '"' : 'data-pk="lst" data-app="' + esc(r.app) + '"') + ' aria-hidden="true" tabindex="-1">' + (im ? '<img src="' + esc(im) + '" alt="" loading="lazy" decoding="async">' : '') + '</button><button type="button" class="pkpl-prn" ' + (A[r.a] ? 'data-psj="' + esc(r.a) + '"' : 'data-pk="lst" data-app="' + esc(r.app) + '"') + '><b>' + esc(r.n) + '</b>' + (r.st.length ? '<small>' + esc(r.st.slice(0, 2).join(' · ')) + '</small>' : '') + (d ? '<em>' + esc(d) + '</em>' : '') + '</button>' + star(x ? x.id : r.app, r.n) + '</li>'; };
    var timed = []; R.forEach(function (r) { r.sl.forEach(function (x) { if (x.w && hk26(x.w).indexOf(k) < 0) return; timed.push({ r: r, x: x }); }); });   /* only the sets at this place */
    timed.sort(function (a, b) { return ('ThuFriSatSun'.indexOf(a.x.d) - 'ThuFriSatSun'.indexOf(b.x.d)) || (ord9(a.x.s) - ord9(b.x.s)); });
    var open = R.filter(function (r) { return !r.sl.length; });
    var LSN = '<button type="button" class="pkpl-pls" data-pk="plisten" aria-label="Listen to Pickathon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3.5v6H5a1 1 0 0 1-1-1zM20 14h-3.5v6H19a1 1 0 0 0 1-1z"/></svg></button>';
    var tiles = XA.length > 1 ? '<div class="pkpl-pqr"><p class="pkpl-gh pkpl-pq">' + esc((M0W.placeHead || {})[XE] || M0W.placeHead_ || 'What do you want to do?') + '</p>' + LSN + '</div><div class="pkpl-ptw" role="group" aria-label="Things to do at ' + esc(h.n) + '">' + XA.map(function (e) { var r0 = at(e).filter(img)[0], im = r0 ? img(r0) : (h.hi || h.i || ''); return '<button type="button" class="pkpl-ptt' + (e === XE ? ' on' : '') + '" data-pk="ptile" data-e="' + esc(e) + '" aria-pressed="' + (e === XE) + '">' + (im ? '<img src="' + esc(im) + '" alt="" loading="lazy" decoding="async">' : '') + '<span><b>' + esc(XN(e)) + '</b></span></button>'; }).join('') + '</div>' : '';
    var line = xpLine(XE, k) || '';
    return '<section class="pkpl-ps5" id="pkpl-ks" aria-label="' + esc(XN(XE)) + ' at ' + esc(h.n) + '">' + tiles + (line ? '<p class="pkpl-pln">' + esc(line) + '</p>' : '') +
      '<div class="pkpl-pdr"><div class="pkpl-kch" role="group" aria-label="Day">' + days.map(function (d, i) { return '<button type="button" class="pkpl-kc' + (i === 0 ? ' on' : '') + '" data-pk="pday" data-d="' + d + '" aria-pressed="' + (i === 0) + '">' + esc(DAYN[d] || d) + '</button>'; }).join('') + '</div></div>' +
      days.map(function (d) { var rr = timed.filter(function (q) { return q.x.d === d; }); return rr.length ? '<h3 class="pkpl-ksd pkpl-dh" data-dh="' + d + '" data-dl="' + esc(DAYN[d] || d) + '">' + esc(DAYN[d] || d) + '<small>' + esc(tm12(rr[0].x.s)) + ' to ' + esc(tm12(rr[rr.length - 1].x.e || rr[rr.length - 1].x.s)) + '</small></h3><ol class="pkpl-prl">' + rr.map(function (q) { return row(q.r, q.x); }).join('') + '</ol>' : ''; }).join('') +
      (open.length ? '<h3 class="pkpl-ksd">Open all weekend</h3><ol class="pkpl-prl">' + open.map(function (r) { return row(r, null); }).join('') + '</ol>' : '') + '</section>'; }
  function scrollerOf(el) { var q = el; while (q && q !== document.body) { var o = getComputedStyle(q).overflowY; if ((o === 'auto' || o === 'scroll') && q.scrollHeight > q.clientHeight + 5) return q; q = q.parentElement; } return null; }
  function jumpDay(scope, d) {   /* Zale Dec 2 23:01: days are one long list; a day chip scrolls to that day */
    var root = document.querySelector(scope) || document, h = root.querySelector('.pkpl-dh[data-dh="' + d + '"]'); if (!h) return; var sc = scrollerOf(h); if (!sc) return;
    var chips = root.querySelector('.pkpl-pdr'), nv = root.querySelector('.pkpl-pnv'), off = (chips ? chips.offsetHeight + 4 : 4) + (nv ? nv.offsetHeight : 0); sc.scrollTo({ top: sc.scrollTop + h.getBoundingClientRect().top - sc.getBoundingClientRect().top - off, behavior: 'smooth' }); }
  document.addEventListener('click', function (e) {   /* Zale Dec 3: place page: a row opens the card in place, back arrow returns to the same scroll spot */
    var r = e.target.closest && e.target.closest('#pkpl-top'); if (!r) return;
    var pj = e.target.closest('[data-psj]');
    var go = function (slug) { var sh = $('#pkpl-top .pkpl-sheet'); if (!TOP.subj && sh) TOP.sy = sh.scrollTop; (TOP.subjS = TOP.subjS || []).push(TOP.subj || ''); TOP.subj = slug; drawTop(); };
    if (pj) { e.stopPropagation(); e.preventDefault(); go(pj.getAttribute('data-psj')); return; }
    if (!TOP.subj) return;
    var bk = e.target.closest('[data-sbk]'), sj = e.target.closest('[data-subj]'), jm = e.target.closest('[data-sjump]'), sv = e.target.closest('[data-svid]');
    if (bk || jm) { e.stopPropagation(); e.preventDefault(); TOP.subj = (TOP.subjS || []).pop() || ''; if (jm) { TOP.subj = ''; TOP.subjS = []; } drawTop(); var sh2 = $('#pkpl-top .pkpl-sheet'), y = TOP.subj ? 0 : (TOP.sy || 0); if (sh2) { sh2.scrollTop = y; requestAnimationFrame(function () { sh2.scrollTop = y; setTimeout(function () { sh2.scrollTop = y; }, 80); }); } return; }
    if (sj) { e.stopPropagation(); e.preventDefault(); go(sj.getAttribute('data-subj')); return; }
    if (sv) { e.stopPropagation(); var A5 = (data().artists || {})[TOP.subj] || {}, V5 = A5.v || [], i5 = +sv.getAttribute('data-svid') || 0; if (window.__pkRadio && V5.length) window.__pkRadio(V5.slice(i5).concat(V5.slice(0, i5)).map(function (id) { return { u: 'https://www.youtube.com/watch?v=' + id, c: A5.n }; }), '', true); }
  }, true);
  document.addEventListener('scroll', function (e) {   /* the chip (place) or the sentence's day word (guide) follows the day in view */
    var c = e.target; if (!c || !c.querySelectorAll || c === document) return; var hs = c.querySelectorAll('.pkpl-dh'); if (!hs.length) return;
    var chips = c.querySelector('.pkpl-pdr'), nv8 = c.querySelector('.pkpl-pnv'), line = c.getBoundingClientRect().top + (chips ? chips.offsetHeight : 0) + (nv8 ? nv8.offsetHeight : 0) + 24, cur = hs[0];
    for (var i = 0; i < hs.length; i++) { if (hs[i].getBoundingClientRect().top <= line) cur = hs[i]; else break; }
    var d = cur.getAttribute('data-dh'); if (chips) { Array.prototype.forEach.call(chips.querySelectorAll('.pkpl-kc'), function (b) { var on = b.getAttribute('data-d') === d; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); } }); }
    else if (window.M0 !== undefined || true) { var w = c.querySelector('[data-gpk="d"]'); if (w && w.firstChild && w.firstChild.nodeType === 3 && w.firstChild.nodeValue !== cur.getAttribute('data-dl')) w.firstChild.nodeValue = cur.getAttribute('data-dl'); try { if (M) M.gd = d; } catch (x) { } } }, true);
  function lovWire(o) { o.addEventListener('click', function (e) { var b = e.target.closest('[data-lov]'); if (b && b.getAttribute('data-lov') === 'x') { o.classList.remove('on'); return; } var st = e.target.closest('[data-pk="star"]'); if (st) { var sid = st.getAttribute('data-id'); if (STARS[sid]) delete STARS[sid]; else STARS[sid] = 1; starSave(); var on9 = !!STARS[sid]; $$('[data-id="' + sid + '"]').forEach(function (q) { if (!q.classList.contains('pkpl-star')) return; q.classList.toggle('on', on9); q.setAttribute('aria-pressed', String(on9)); }); return; } var h9 = e.target.closest('[data-lh]'); if (h9) { o.classList.remove('on'); if (h9.hasAttribute('data-lid')) { schedJump(h9.getAttribute('data-lg'), h9.getAttribute('data-ld'), h9.getAttribute('data-lh'), h9.getAttribute('data-lid')); return; } open(h9.getAttribute('data-lh')); return; } var ac = e.target.closest('[data-lact]'); if (ac) { o.classList.remove('on'); go('act', { n: ac.getAttribute('data-lact'), y: '2026' }); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') o.classList.remove('on'); }); }
  function lstOpen(app) {   /* a listing, like a Lineup artist page: photo, what it is, every session with a star */
    var r = (K26 || []).filter(function (z) { return z.app === app; })[0]; if (!r && app !== '__init') return; var A = r ? ((data().artists || {})[r.a]) || {} : {}; if (!r) { if (!document.querySelector('.pkpl-lov')) { var o0 = document.createElement('div'); o0.className = 'pkpl-lov'; o0.setAttribute('role', 'dialog'); o0.setAttribute('aria-modal', 'true'); document.body.appendChild(o0); lovWire(o0); } return; } var bf, ks; A = ((data().artists || {})[r.a]) || {}, bf = A.bf || (A.b ? [A.b] : []), ks = hk26(r.h);
    var o = document.querySelector('.pkpl-lov'); if (!o) { o = document.createElement('div'); o.className = 'pkpl-lov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.appendChild(o); lovWire(o); }
    if (false) { o.addEventListener('click', function (e) { var b = e.target.closest('[data-lov]'); if (b && b.getAttribute('data-lov') === 'x') { o.classList.remove('on'); return; } var st = e.target.closest('[data-pk="star"]'); if (st) { var sid = st.getAttribute('data-id'); if (STARS[sid]) delete STARS[sid]; else STARS[sid] = 1; starSave(); var on9 = !!STARS[sid]; $$('[data-pk="star"][data-id="' + sid + '"]').forEach(function (q) { q.classList.toggle('on', on9); q.setAttribute('aria-pressed', String(on9)); }); return; } var h9 = e.target.closest('[data-lh]'); if (h9) { o.classList.remove('on'); open(h9.getAttribute('data-lh')); } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') o.classList.remove('on'); }); }
    o.setAttribute('aria-label', r.n);
    o.innerHTML = '<div class="pkpl-lsh"><button type="button" class="pkpl-lx" data-lov="x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' + (A.i ? '<img class="pkpl-lim" src="' + esc(A.i) + '" alt="">' : '') +
      '<div class="pkpl-lb"><p class="pkpl-lk">' + esc(XN(r.l)) + ' \u00b7 ' + esc(r.k) + ' \u00b7 Pickathon 2026</p><h2 class="pkpl-ln">' + esc(r.n) + '</h2>' + (r.st.length ? '<p class="pkpl-kps">' + esc(r.st.join(' \u00b7 ')) + '</p>' : '') +
      (bf.length ? '' : (A.lst ? '<p class="pkpl-lt pkpl-ltsoon">More about them soon.</p>' : '')) +
      bf.slice(0, 3).map(function (t) { return '<p class="pkpl-lt">' + esc(t) + '</p>'; }).join('') +
      '<h3 class="pkpl-ksd">' + (r.sl.length ? 'When and where' : 'Open all weekend') + '</h3>' + '<ol class="pkpl-ksl">' + (r.sl.length ? r.sl : [{ id: r.app }]).map(function (x) { return '<li><span class="pkpl-kst">' + (x.s ? esc((x.d || '') + ' ' + tm12(x.s)) : '') + '</span><span class="pkpl-ksn"><b>' + esc(x.w || r.spot || '') + '</b></span>' + '<button type="button" class="pkpl-star' + (STARS[x.id] ? ' on' : '') + '" data-pk="star" data-id="' + esc(x.id) + '" aria-pressed="' + !!STARS[x.id] + '" aria-label="Star"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button></li>'; }).join('') + '</ol>' +
      ks.map(function (h) { return '<button type="button" class="pk-cta sec pkpl-lgo" data-lh="' + h + '">' + esc(data().hoods[h].n) + ' on the map</button>'; }).join('') + '</div></div>';
    o.classList.add('on'); var x9 = o.querySelector('.pkpl-lx'); if (x9) x9.focus(); o.scrollTop = 0; }
  var SPOT26 = { 'coyote-crafts': 'coyote', 'coyote-workshop': 'coyote', 'coyote-stage': 'coyote', 'cedarwood': 'coyote', 'feeding-nest': 'coyote', 'trackers': 'coyote', 'refuge': 'refuge' };
  var LUID = { Drinks: 'beverages' };
  function fmtPick(names) { var n = names.length; return n === 1 ? names[0] : n === 2 ? names[0] + ' or ' + names[1] : names[0] + ', ' + names[1] + ' and ' + (n - 2) + ' more'; }   /* Design Studio Dec 2: never read as "all of these"; Copy Review owns the joining word */
  function chipPanel(grp, items, multi, picked) {   /* filter_sentence_dec2: inline chips under the sentence, All first, counts, gold when picked, Done and Clear */
    var any = multi ? picked.length > 0 : false;
    return '<div class="pkpl-gpk" role="group">' + (multi ? '<button type="button" class="pkpl-fc' + (!any ? ' on' : '') + '" data-gchip="' + grp + '|" aria-pressed="' + !any + '"><span>All</span></button>' : '') + items.map(function (it) { var on = multi ? picked.indexOf(it.v) >= 0 : it.v === picked, dim = it.c === 0 && !on; return '<button type="button" class="pkpl-fc' + (on ? ' on' : '') + (dim ? ' dim' : '') + '" data-gchip="' + grp + '|' + esc(it.v) + '" aria-pressed="' + on + '"' + (dim ? ' disabled' : '') + '>' + (it.img || '') + '<span>' + esc(it.n) + '</span>' + (it.c != null ? '<small>' + it.c + '</small>' : '') + '</button>'; }).join('') +
      '<div class="pkpl-fcf">' + (any ? '<button type="button" class="pkpl-fclr" data-gclr="' + grp + '">Clear</button>' : '<span></span>') + '<button type="button" class="pk-cta sec pkpl-fdone" data-gdone="1">Done</button></div></div>'; }
  function wordBtn(key, txt) { var pk = M.gpk || ''; return '<button type="button" class="pkpl-gw' + (pk === key ? ' open' : '') + '" data-gpk="' + key + '" aria-expanded="' + (pk === key) + '">' + esc(txt) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>'; }
  function ensureLst() {   /* Dec 3 (Zale): every drink presents like a lineup act: a page even when its photo and words are not in yet */
    var D = data(); if (!D || !D.artists || !K26) return; var L = (D.lineups || []).filter(function (x) { return x.id === 'beverages'; })[0];
    var DRB = /*@DRBIO*/null || {}; var DRL = /*@DRLOGO*/null || {};   /* Dec 3: logos from pickathon.com/partners (copied to i/dr/) */   /* Dec 3: one-line bios from a Gemini batch of the brands' own sites (copy_in/drink_brands_gemini_dec03_draft1.csv); drafts for Copy Review, unchecked */
    var SITE9 = { 'biotic ferments (nira soda)': 'biotic ferments', 'brew dr kombucha': 'brew dr.', 'freight beer (the foundry)': 'freight beer', 'ruse': 'ruse brewing', 'portland cider': 'portland cider company', 'lolo hops': 'lolo' }, BYN9 = {}; ((L && L.m) || []).forEach(function (s9) { var n9 = ((D.artists[s9] || {}).n || '').trim().toLowerCase(); if (n9 && s9.indexOf('lst-') !== 0) BYN9[n9] = s9; });   /* hand-checked names only */
    K26.forEach(function (r) { if (r.l !== 'Drinks') return; if ((!r.a || r.a.indexOf('lst-') === 0)) { var hit9 = BYN9[String(r.n).trim().toLowerCase()] || BYN9[SITE9[String(r.n).trim().toLowerCase()] || '@']; if (hit9) r.a = hit9; } if (!r.a) r.a = 'lst-' + String(r.app || r.n).toLowerCase().replace(/[^a-z0-9]+/g, '-'); if (r.a.indexOf('lst-') !== 0) { if (D.artists[r.a] && /^(freight beer|partybomb|holladay bourbon|kachka spirits|portland cider company|lolo)$/i.test(String(D.artists[r.a].n || ''))) D.artists[r.a].lg = 1; var x9 = D.artists[r.a], s9 = DRL[r.n] || DRL[x9 && x9.n]; if (x9 && !x9.i && s9) { x9.i = s9.replace(/^ph:/, ''); if (s9.indexOf('ph:') !== 0) x9.lg = 1; } return; }   /* fill blanks only on site pages */   /* site pages whose picture is a logo (looked at Dec 3) */ var q9 = DRB[r.n]; if (q9 && !r.k && q9.cat === 'Syrup') r.k = 'Syrup'; if (!D.artists[r.a]) D.artists[r.a] = { n: r.n, ol: [r.k].concat(r.st || []).filter(Boolean).slice(0, 3).join(' \u00b7 '), l: 'beverages', lst: 1 }; if (DRL[r.n] && D.artists[r.a].lst && !D.artists[r.a].i) { var ph9 = DRL[r.n].indexOf('ph:') === 0; D.artists[r.a].i = DRL[r.n].replace(/^ph:/, ''); if (!ph9) D.artists[r.a].lg = 1; } if (q9 && D.artists[r.a].lst && !D.artists[r.a].b) { D.artists[r.a].b = q9.b; if (q9.w) D.artists[r.a].x = [q9.w]; } if (L && (L.m || (L.m = [])).indexOf(r.a) < 0) L.m.push(r.a); }); }
  function luList(e) { ensureLst(); var D = data(), id = LUID[e] || String(e || '').toLowerCase(), L = (D.lineups || []).filter(function (x) { return x.id === id; })[0], KF = (e === M.xp) ? kindSet(e) : null; return L ? (L.m || []).filter(function (a) { return (D.artists || {})[a] && (!KF || KF.a[a]); }) : []; }
  function luHTML(e) {   /* Dec 2 (Zale): a guide's Lineup, before and beside its schedule: who is coming, photo first; Music filters by style */
    var D = data(), A = D.artists || {}, L = luList(e), SH = stageHood(), at = {}; (D.sets || []).forEach(function (z) { var h = SH[z.st] || SPOT26[z.st]; if (h && D.hoods[h]) { (at[z.a] = at[z.a] || []); if (at[z.a].indexOf(h) < 0) at[z.a].push(h); } }); k26(e).forEach(function (r) { if (!r.a) return; hk26(r.h).forEach(function (h) { if (!D.hoods[h]) return; (at[r.a] = at[r.a] || []); if (at[r.a].indexOf(h) < 0) at[r.a].push(h); }); });
    var G = (D.genres || []).filter(function (g) { return L.some(function (a) { return (A[a].gn || []).indexOf(g.id) >= 0; }); });
    M.ggs = (M.ggs || []).filter(function (id) { return G.some(function (g) { return g.id === id; }); });
    var hasG = function (a) { return !M.ggs.length || (A[a].gn || []).some(function (g) { return M.ggs.indexOf(g) >= 0; }); }, R = L.filter(hasG), pk = M.gpk || '';
    var gl = XO.filter(function (x) { return luList(x).length; }), pick = '';
    if (pk === 'g') pick = chipPanel('g', gl.map(function (x) { return { v: x, n: XN(x), c: luList(x).length, img: xpIcon(x) }; }), false, e);
    if (pk === 's') pick = chipPanel('s', G.map(function (g) { return { v: g.id, n: g.n, c: L.filter(function (a) { return (A[a].gn || []).indexOf(g.id) >= 0; }).length }; }).sort(function (a, b) { return b.c - a.c || (a.n < b.n ? -1 : 1); }), true, M.ggs);
    return '<div class="pkpl-gsw"><h3 class="pkpl-gtt">2026 Lineup <small>' + R.length + '</small></h3><p class="pkpl-gsq" aria-live="polite">' + (G.length > 1 && !(KAX[e] && kindOn(e)) ? '<b class="pkpl-gsg">' + (M.xk && kindOn(e) ? esc(M.xk) : XN(e)) + '</b>' : '') + (G.length > 1 && !(KAX[e] && kindOn(e)) ? ' <span>in</span> ' + wordBtn('s', M.ggs.length ? fmtPick(M.ggs.map(function (id) { return (G.filter(function (g) { return g.id === id; })[0] || {}).n; })) : 'every style') : '') + '</p>' + pick +
      luBody(e, R, A, at) + (function () { var X = k26(e).filter(function (r) { return !r.a && (!hk26(r.h).length || r.mock) && (!M.xk || (VGRP[e] || {})[r.k] === M.xk || r.k === M.xk); }); return X.length ? '<h3 class="pkpl-ksd">' + esc((M0W.acrossHead || {})[e] || (e === 'Drinks' ? 'More at the bars' : 'Across the farm')) + '</h3><ul class="pkpl-acl">' + X.map(function (r) { return '<li><button type="button" data-lsta="' + esc(r.app) + '"><b>' + esc(r.n) + '</b><small>' + esc(r.k) + (hk26(r.h)[0] ? ' \u00b7 ' + esc(data().hoods[hk26(r.h)[0]].n) : '') + '</small></button></li>'; }).join('') + '</ul>' : ''; })() + '</div>'; }   /* Dec 3 (Zale, via partners_sponsorship): drink partners with no known bar show as poured across the farm; nothing guessed */
  function luTile(a, A, at, big) { var D = data(), x = A[a], hs = at[a] || []; return '<button type="button" class="pkpl-lut' + (big ? ' pkpl-lub' : '') + (x.lg ? ' pkpl-lulg' : '') + '" data-subj="' + esc(a) + '">' + (x.i ? '<img src="' + esc(x.i) + '" alt="" loading="lazy" decoding="async">' : '<i class="pkpl-lu0" aria-hidden="true"><em>' + esc(String(x.n || '').replace(/^the\s+/i, '').charAt(0)) + '</em></i>') + '<span><b>' + esc(x.n) + '</b>' + ((x.l === 'beverages' && ((M0W.drinkLine || {})[x.n] || DRLN[x.n])) || x.ol ? '<small>' + esc((x.l === 'beverages' && ((M0W.drinkLine || {})[x.n] || DRLN[x.n])) || x.ol) + '</small>' : '') + (hs.length ? '<em>' + hs.map(function (h) { return '<img src="' + esc(emb(h)) + '" alt="' + esc(D.hoods[h].n) + '">'; }).join('') + '</em>' : '') + '</span></button>'; }
  var DRLN = /*@DRLINE*/null || {};
  function drinksBody(R, A, at) {   /* Dec 3 (Zale, 16:39 and picker "Bars, then menu"): drinks pour at several bars all weekend, so not a band grid: a swipe row of bar cards (logo strip each), then menu rows by kind; tap a bar to narrow the menu */
    var D = data(), BARS = ['courtyard', 'galaxy', 'windmill', 'grove', 'cherryhill', 'woods', 'curation', 'market'].filter(function (h) { return D.hoods[h] && R.some(function (a) { return (at[a] || []).indexOf(h) >= 0; }); }), MAIN = BARS.filter(function (h) { return ['courtyard', 'windmill', 'grove', 'cherryhill', 'woods'].indexOf(h) >= 0; });
    var every = function (a) { var hs = at[a] || []; return MAIN.length > 2 && MAIN.every(function (h) { return hs.indexOf(h) >= 0; }); };
    if (M.dbar && BARS.indexOf(M.dbar) < 0) M.dbar = '';
    var logo = function (a) { var x = A[a]; return x.i ? '<img src="' + esc(x.i) + '" alt="" loading="lazy" decoding="async"' + (x.lg ? '' : ' class="pkpl-dph"') + '>' : '<em>' + esc(String(x.n || '').replace(/^the\s+/i, '').charAt(0)) + '</em>'; };
    var cards = BARS.map(function (h) { var L = R.filter(function (a) { return (at[a] || []).indexOf(h) >= 0; }), own = L.filter(function (a) { return !every(a); }), ev = L.length - own.length; own.sort(function (a, b) { return (A[a].i ? 0 : 1) - (A[b].i ? 0 : 1) || (A[a].n < A[b].n ? -1 : 1); });
      return '<button type="button" class="pkpl-dbc' + (M.dbar === h ? ' on' : '') + '" data-dbar="' + esc(h) + '" aria-pressed="' + (M.dbar === h) + '"><span class="pkpl-dbh"><img src="' + esc(emb(h)) + '" alt=""><b>' + esc(D.hoods[h].n) + '</b><small>' + L.length + '</small></span><span class="pkpl-dbl">' + own.slice(0, 6).map(function (a) { return '<i>' + logo(a) + '</i>'; }).join('') + '</span><small class="pkpl-dbe">' + (ev ? '+ ' + ev + ' poured at every bar' : (own.length > 6 ? '+ ' + (own.length - 6) + ' more' : '&nbsp;')) + '</small></button>'; }).join('');
    var VG = VGRP.Drinks || {}, g = {}, ord = []; k26('Drinks').forEach(function (r) { if (r.a) g[r.a] = VG[r.k] || r.k || 'More'; }); Object.keys(VG).forEach(function (k) { if (ord.indexOf(VG[k]) < 0) ord.push(VG[k]); }); if (ord.indexOf('More') < 0) ord.push('More');
    var S = R.filter(function (a) { return !M.dbar || (at[a] || []).indexOf(M.dbar) >= 0; }).filter(function (a) { return !M.xk || (g[a] || 'More') === M.xk; });
    var where = function (a) { var hs = (at[a] || []).filter(function (h) { return D.hoods[h]; }); return every(a) ? 'Every bar' + (hs.length > MAIN.length ? ' · ' + hs.filter(function (h) { return MAIN.indexOf(h) < 0; }).map(function (h) { return D.hoods[h].n; }).join(' · ') : '') : hs.map(function (h) { return D.hoods[h].n; }).join(' · '); };
    var menu = ord.map(function (t) { var L = S.filter(function (a) { return (g[a] || 'More') === t; }).sort(function (a, b) { return A[a].n.toLowerCase() < A[b].n.toLowerCase() ? -1 : 1; }); return L.length ? '<h3 class="pkpl-ksd">' + esc(t) + ' <small>' + L.length + '</small></h3><ul class="pkpl-dmn">' + L.map(function (a) { var x = A[a], ln = (M0W.drinkLine || {})[x.n] || DRLN[x.n] || x.ol || ''; return '<li><button type="button" data-subj="' + esc(a) + '"><i class="pkpl-dml' + (x.i && !x.lg ? ' ph' : '') + '">' + logo(a) + '</i><span><b>' + esc(x.n) + '</b>' + (ln ? '<small>' + esc(ln) + '</small>' : '') + '<em>' + esc(where(a)) + '</em></span></button></li>'; }).join('') + '</ul>' : ''; }).join('');
    return '<h3 class="pkpl-gtt">The bars <small>' + BARS.length + '</small></h3><div class="pkpl-dbr">' + cards + '</div>' + (M.dbar ? '<p class="pkpl-dbf">Pouring at ' + esc(D.hoods[M.dbar].n) + ' <button type="button" data-dbar="' + esc(M.dbar) + '">Show every bar</button></p>' : '') + menu; }
  function luBody(e, R, A, at) {   /* Dec 2 (Zale): Music reads like the poster: the Lineup page's 2026 bill (yearBill tiers, then pkRankCmp, the page's own rule), top of the bill as big swipe cards, everyone else as a grid; a style filter flattens it */
    var D = data(), B = ((D.yearBill || {})[String(D.year || '')] || []).length ? D.yearBill[String(D.year)].map(function (r, i) { return { n: r.n, t: r.t, i: i }; }) : ((BILL && BILL.b) || []).map(function (r, i) { return { n: r[0], t: r[1], i: i }; }), bn = {}; B.forEach(function (r) { bn[String(r.n || '').toLowerCase()] = r; });
    var key = function (a) { return bn[String(A[a].n || '').toLowerCase()] || null; };
    /* Dec 3 16:45 (Zale): Drinks keeps the guide format (editorial, places, lineup tiles); drinksBody kept for later */
    if (e === 'Drinks' && !M.xk) { var g9 = {}, ord9 = [], VG9 = VGRP.Drinks || {}; k26(e).forEach(function (r) { if (r.a) g9[r.a] = VG9[r.k] || r.k || 'More'; }); Object.keys(VG9).forEach(function (k) { if (ord9.indexOf(VG9[k]) < 0) ord9.push(VG9[k]); }); R.forEach(function (a) { var t = g9[a] || 'More'; if (ord9.indexOf(t) < 0) ord9.push(t); });   /* Dec 3 (Zale): drinks sorted into their kinds, like a lineup */
      return ord9.map(function (t) { var L9 = R.filter(function (a) { return (g9[a] || 'More') === t; }).sort(function (a, b) { return (A[a].i ? 0 : 1) - (A[b].i ? 0 : 1) || (A[a].n < A[b].n ? -1 : 1); }); return L9.length ? '<h3 class="pkpl-ksd">' + esc(t) + '</h3><div class="pkpl-lug">' + L9.map(function (a) { return luTile(a, A, at); }).join('') + '</div>' : ''; }).join(''); }
    if (e !== 'Music' || !B.length) return '<div class="pkpl-lug">' + R.map(function (a) { return luTile(a, A, at); }).join('') + '</div>';
    var cmp = function (a, b) { var ra = key(a), rb = key(b), ta = ra ? ra.t || 4 : 5, tb = rb ? rb.t || 4 : 5; if (ta !== tb) return ta - tb; var ia = ra ? ra.i : 1e4, ib = rb ? rb.i : 1e4; return ia !== ib ? ia - ib : (A[a].n < A[b].n ? -1 : 1); };   /* within a tier, the bill's own order */
    var S = R.slice().sort(cmp); if ((M.ggs || []).length) return '<div class="pkpl-lug">' + S.map(function (a) { return luTile(a, A, at); }).join('') + '</div>';
    var top = S.filter(function (a) { var r = key(a); return r && (r.t || 4) <= 2; }), rest = S.filter(function (a) { return top.indexOf(a) < 0; });
    return (top.length ? '<p class="pkpl-ksd pkpl-lutop">' + esc(M0W.luBegin || 'Begin here') + '</p><div class="pkpl-lur">' + top.map(function (a) { return luTile(a, A, at, 1); }).join('') + '</div><p class="pkpl-ksd">' + esc(M0W.luMore || 'Keep wandering') + '</p>' : '') + '<div class="pkpl-lug">' + rest.map(function (a) { return luTile(a, A, at); }).join('') + '</div>'; }
  function luUnused(R, A, at) { return '<div class="pkpl-lug">' + R.map(function (a) { var x = A[a], hs = at[a] || []; return '<button type="button" class="pkpl-lut" data-subj="' + esc(a) + '">' + (x.i ? '<img src="' + esc(x.i) + '" alt="" loading="lazy" decoding="async">' : '<i class="pkpl-lu0" aria-hidden="true"><em>' + esc(String(x.n || '').replace(/^the\s+/i, '').charAt(0)) + '</em></i>') + '<span><b>' + esc(x.n) + '</b>' + (x.ol ? '<small>' + esc(x.ol) + '</small>' : '') + (hs.length ? '<em>' + hs.map(function (h) { return '<img src="' + esc(emb(h)) + '" alt="' + esc(D.hoods[h].n) + '">'; }).join('') + '</em>' : '') + '</span></button>'; }).join('') + '</div></div>'; }
  function subjHTML(slug) {   /* Dec 2 (Zale): Apple Maps style: the subject opens as a card inside the sheet, over the list; back returns to the same spot; built from the subject page's parts */
    var D = data(), A = (D.artists || {})[slug] || {}, SH = stageHood(), Y = String(D.year || '2026'), lg = (D.yearLogo || {})[Y];
    var mine = (D.sets || []).filter(function (z) { return z.a === slug && z.s; }).sort(function (a, b) { return a.s < b.s ? -1 : 1; });
    var dn = function (d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' }); } catch (x) { return d; } };
    var bf = A.bf || (A.b ? [A.b] : []), V = A.v || [], X = (A.x || []).filter(function (u) { return /^https?:/.test(u); });
    var lu = (D.lineups || []).filter(function (x) { return (x.m || []).indexOf(slug) >= 0; })[0], g0 = (A.gn || [])[0];
    var like = lu ? lu.m.filter(function (a) { return a !== slug && D.artists[a] && D.artists[a].i && (!g0 || (D.artists[a].gn || []).indexOf(g0) >= 0); }).slice(0, 4) : [];
    var sx = function (u) { var m = /(instagram|facebook|bandcamp|spotify|youtube|tiktok|twitter|x\.com|soundcloud)/i.exec(u); return m ? m[1].replace(/x\.com/i, 'X').replace(/^./, function (c) { return c.toUpperCase(); }) : 'Website'; };
    return '<div class="pkpl-sj"><div class="pkpl-sjbar"><button type="button" class="pkpl-sjb" data-sbk="1" aria-label="Back to the ' + esc((TOP.subj || (M && M.gv === 'sched')) ? 'schedule' : 'lineup') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="pkpl-sjt"><small>' + esc(TOP.subj ? (data().hoods[TOP.k] || {}).n || '' : XN(M.xp || '')) + ' \u00b7 Pickathon ' + Y + '</small><b>' + esc(A.n || slug) + '</b></div></div>' +
      (A.i || V.length ? '<div class="pkpl-sjh">' : '<div class="pkpl-sjh" hidden>') + (A.i ? '<img src="' + esc(A.i) + '" alt="">' : '') + (lg ? '<img class="pkpl-sjl" src="' + esc(lg) + '" alt="Pickathon ' + Y + '">' : '') + (V.length ? '<button type="button" class="pkpl-sjp" data-svid="0" aria-label="Play ' + esc(A.n) + '"><i></i></button>' : '') + '</div>' +
      '<div class="pkpl-sjc">' + (A.ol ? '<p class="pkpl-sjo">' + esc(A.ol) + '</p>' : '') +
      (mine.length ? '<h3 class="pkpl-ksd">When and where</h3><ol class="pkpl-gsl">' + mine.map(function (z) { var h = SH[z.st] || SPOT26[z.st] || ''; return '<li><span class="pkpl-kst">' + esc(dn(z.d) + ' ' + tm12((z.s.split(' ')[1]) || '')) + '</span>' + (h && D.hoods[h] ? '<button type="button" class="pkpl-gse" data-sjump="' + esc(z.l + '|' + z.d + '|' + h + '|' + z.id) + '" aria-label="' + esc(D.hoods[h].n) + '"><img src="' + esc(emb(h)) + '" alt=""></button><span class="pkpl-gsn"><button type="button" class="pkpl-gsa" data-sjump="' + esc(z.l + '|' + z.d + '|' + h + '|' + z.id) + '">' + esc(D.hoods[h].n) + '</button><small class="pkpl-sjs">See the ' + esc(dn(z.d)) + ' schedule there</small></span>' : '<span class="pkpl-gsn"></span>') + '<button type="button" class="pkpl-star' + (STARS[String(z.id)] ? ' on' : '') + '" data-pk2="star" data-id="' + esc(String(z.id)) + '" aria-pressed="' + !!STARS[String(z.id)] + '" aria-label="Star ' + esc(A.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button></li>'; }).join('') + '</ol>' : '') +
      (function () { var seen = {}; mine.forEach(function (z) { var h = SH[z.st] || SPOT26[z.st]; if (h) seen[h] = 1; }); var W = []; (K26 || []).forEach(function (r) { if (r.a !== slug) return; hk26(r.h).forEach(function (h) { if (!seen[h] && D.hoods[h]) { seen[h] = 1; W.push([h, r.spot && r.spot.toLowerCase() !== String(D.hoods[h].n).toLowerCase() ? r.spot : '']); } }); });   /* Dec 3 (Zale): every subject card says where, with or without a time (food, drinks, crafts, classes) */
        return W.length ? (mine.length ? '' : '<h3 class="pkpl-ksd">Where</h3>') + '<ol class="pkpl-gsl pkpl-gwh">' + W.map(function (w) { return '<li><button type="button" class="pkpl-gse" data-sjump="' + esc('||' + w[0] + '|') + '" aria-label="' + esc(D.hoods[w[0]].n) + '"><img src="' + esc(emb(w[0])) + '" alt=""></button><span class="pkpl-gsn"><button type="button" class="pkpl-gsa" data-sjump="' + esc('||' + w[0] + '|') + '">' + esc(D.hoods[w[0]].n) + '</button>' + (w[1] ? '<small class="pkpl-sjs">' + esc(w[1]) + '</small>' : '') + '</span></li>'; }).join('') + '</ol>' : ''; })() +
      (bf.length ? '' : (A.lst ? '<p class="pkpl-lt pkpl-ltsoon">More about them soon.</p>' : '')) +
      bf.slice(0, 3).map(function (t) { return '<p class="pkpl-lt">' + esc(t) + '</p>'; }).join('') +
      (V.length > 1 ? '<h3 class="pkpl-ksd">Watch</h3><div class="pkpl-sjv">' + V.slice(0, 6).map(function (id, i) { return '<button type="button" data-svid="' + i + '"><img src="https://i.ytimg.com/vi/' + esc(id) + '/hqdefault.jpg" alt="" loading="lazy"><i></i></button>'; }).join('') + '</div>' : '') +
      ((A.sp || X.length) ? '<div class="pkpl-sjx">' + (A.sp ? '<a class="pk-cta sec" href="https://open.spotify.com/artist/' + esc(A.sp) + '" target="_blank" rel="noopener">Listen</a>' : '') + X.slice(0, 4).map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(sx(u)) + '</a>'; }).join('') + '</div>' : '') +
      (like.length ? '<h3 class="pkpl-ksd">If you like them</h3><div class="pkpl-lug">' + like.map(function (a) { var x = D.artists[a]; return '<button type="button" class="pkpl-lut" data-subj="' + esc(a) + '">' + (x.i ? '<img src="' + esc(x.i) + '" alt="" loading="lazy">' : '<i class="pkpl-lu0" aria-hidden="true"><em>' + esc(String(x.n || '').replace(/^the\s+/i, '').charAt(0)) + '</em></i>') + '<span><b>' + esc(x.n) + '</b>' + (x.ol ? '<small>' + esc(x.ol) + '</small>' : '') + '</span></button>'; }).join('') + '</div>' : '') +
      (A.l === 'music' ? '<button type="button" class="pk-cta sec pkpl-lgo" data-lact2="' + esc(A.n) + '">Their full page, every year</button>' : '') + '</div></div>'; }
  function ps7Draw() { var p = $('.pkpl-ps', M.el); if (p) p._xp = 'x'; titleDraw(); }
  function kindSet(e) {   /* the picked kind's subjects (site slugs) and slots, for Lineup and Schedule */
    if (!M || !M.xk || !kindOn(e)) return null; var K = xpKinds(e).filter(function (z) { return z.n === M.xk; })[0]; if (!K || !K.L) return null; var a = {}, w = {}; K.L.forEach(function (r) { if (r.a) a[r.a] = 1; (r.sl || []).forEach(function (x) { if (x.wp) w[String(x.wp)] = 1; }); }); return { a: a, w: w, n: K.n }; }
  function gsRows(e) {   /* Dec 2 (Zale): one schedule; a guide sees it filtered to its lineup (2026 sets as the stand-in until 2027 times exist) */
    if (!e) return []; var D = data(), SH = stageHood(), lk = String(e).toLowerCase();
    var KF = (e === M.xp) ? kindSet(e) : null; return (D.sets || []).filter(function (z) { return z && z.l === lk && z.s && (!KF || KF.w[String(z.id)] || KF.a[z.a]); }).map(function (z) { return { z: z, h: SH[z.st] || SPOT26[z.st] || '' }; }).filter(function (q) { return q.h && D.hoods[q.h]; }); }
  function gsHTML(e) {
    var R = gsRows(e), D = data(), dd = [], hh = []; R.forEach(function (q) { var d = q.z.d; if (dd.indexOf(d) < 0) dd.push(d); if (hh.indexOf(q.h) < 0) hh.push(q.h); }); dd.sort();
    if (!M.gd || dd.indexOf(M.gd) < 0) M.gd = dd[0] || ''; M.gps = (M.gps || []).filter(function (k) { return hh.indexOf(k) >= 0; });
    var ord = xpPlaces(e); hh.sort(function (a, b) { var ia = ord.indexOf(a), ib = ord.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    var dnL = function (d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' }); } catch (x) { return d; } };
    var ord9 = function (t) { var m = /(\d\d):(\d\d)/.exec(t || ''); if (!m) return 0; var h = +m[1]; return (h < 6 ? h + 24 : h) * 60 + +m[2]; };
    var rows = R.filter(function (q) { return !M.gps.length || M.gps.indexOf(q.h) >= 0; }).sort(function (a, b) { return (a.z.d < b.z.d ? -1 : a.z.d > b.z.d ? 1 : 0) || (ord9(a.z.s) - ord9(b.z.s)); });
    var star = function (id, nm) { var on = !!STARS[id]; return '<button type="button" class="pkpl-star' + (on ? ' on' : '') + '" data-pk2="star" data-id="' + esc(id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Star ') + esc(nm) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button>'; };
    var gl = XO.filter(function (x) { return gsRows(x).length; }), pk = M.gpk || '', pick = '';
    if (pk === 'g') pick = chipPanel('g', gl.map(function (x) { return { v: x, n: XN(x), c: gsRows(x).filter(function (q) { return q.z.d === M.gd; }).length, img: xpIcon(x) }; }), false, e);
    if (pk === 'd') pick = chipPanel('d', dd.map(function (d) { return { v: d, n: dnL(d), c: R.filter(function (q) { return q.z.d === d && (!M.gps.length || M.gps.indexOf(q.h) >= 0); }).length }; }), false, M.gd);
    if (pk === 'p') pick = chipPanel('p', hh.map(function (k) { return { v: k, n: D.hoods[k].n, c: R.filter(function (q) { return q.z.d === M.gd && q.h === k; }).length, img: '<img src="' + esc(emb(k)) + '" alt="">' }; }), true, M.gps);
    return '<div class="pkpl-gsw"><h3 class="pkpl-gtt">2026 Schedule</h3><p class="pkpl-gsq" aria-live="polite">' + '<b class="pkpl-gsg">' + (M.xk && kindOn(e) ? esc(M.xk) : XN(e)) + '</b>' + ' <span>on</span> ' + wordBtn('d', dnL(M.gd)) + (hh.length > 1 ? ' <span>at</span> ' + wordBtn('p', M.gps.length ? fmtPick(M.gps.map(function (k) { return D.hoods[k].n; })) : (e === 'Music' ? 'every stage' : 'everywhere')) : (hh.length === 1 ? ' <span>at ' + esc(D.hoods[hh[0]].n) + '</span>' : '')) + '</p>' + pick +
      dd.map(function (d) { var rr = rows.filter(function (q) { return q.z.d === d; }); return rr.length ? '<h3 class="pkpl-ksd pkpl-dh" data-dh="' + d + '" data-dl="' + esc(dnL(d)) + '">' + esc(dnL(d)) + '</h3><ol class="pkpl-gsl">' + rr.map(function (q) { var A = (D.artists || {})[q.z.a] || {}, nm = A.n || q.z.a, hl = M.ghl && String(q.z.id) === String(M.ghl); return '<li' + (hl ? ' class="hl"' : '') + '><span class="pkpl-kst">' + esc(tm12((q.z.s.split(' ')[1]) || '')) + '</span><button type="button" class="pkpl-gse" data-hp="' + q.h + '" aria-label="' + esc(D.hoods[q.h].n) + ' on the map"><img src="' + esc(emb(q.h)) + '" alt=""></button><span class="pkpl-gsn"><button type="button" class="pkpl-gsa" data-subj="' + esc(q.z.a) + '">' + esc(nm) + '</button><button type="button" class="pkpl-gsp" data-hp="' + q.h + '">' + esc(D.hoods[q.h].n) + '</button></span>' + star(String(q.z.id), nm) + '</li>'; }).join('') + '</ol>' : ''; }).join('') + '</div>'; }
  function schedJump(lg, d, h, id) {   /* Dec 2 (Zale): a set's place in a subject lands on the same schedule, filtered to that place and day, with the set lit */
    var e = XO.filter(function (x) { return x.toLowerCase() === String(lg || '').toLowerCase(); })[0]; if (!e) { open(h); return; }
    if (top().r === 'hood') go('hoods');
    setTimeout(function () { if (M.xp !== e) xpPick(e); M.subj = ''; M.subjS = []; M.gv = 'sched'; M.gd = d; M.gps = [h]; M.ghl = id; M.gpk = ''; ps7Draw(); lit(); fitLit(); if (M.ps === 0) psSet(1);
      setTimeout(function () { var r = $('.pkpl-gsl li.hl', M.el), p = $('.pkpl-ps', M.el); if (r && p) p.scrollTop = Math.max(0, r.offsetTop - 140); }, 120); }, top().r === 'hood' ? 400 : 0); }
  function subjOpen(slug) {   /* a subject (what we used to call the artist page): who they are, every time and place, star each; a place closes this and opens it on the map */
    var D = data(), A = (D.artists || {})[slug]; if (!A) return; var SH = stageHood(), mine = (D.sets || []).filter(function (z) { return z.a === slug && z.s; }).sort(function (a, b) { return a.s < b.s ? -1 : 1; }), bf = A.bf || (A.b ? [A.b] : []);
    var o = document.querySelector('.pkpl-lov'); if (!o) { lstOpen('__init'); o = document.querySelector('.pkpl-lov'); } if (!o) return;
    var dn = function (d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' }); } catch (x) { return d; } };
    o.setAttribute('aria-label', A.n);
    o.innerHTML = '<div class="pkpl-lsh"><button type="button" class="pkpl-lx" data-lov="x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' + (A.i ? '<img class="pkpl-lim" src="' + esc(A.i) + '" alt="">' : '') +
      '<div class="pkpl-lb"><p class="pkpl-lk">' + esc(XN((A.l || '').replace(/^./, function (c) { return c.toUpperCase(); })) || '') + ' \u00b7 Pickathon 2026</p><h2 class="pkpl-ln">' + esc(A.n) + '</h2>' + bf.slice(0, 3).map(function (t) { return '<p class="pkpl-lt">' + esc(t) + '</p>'; }).join('') +
      '<h3 class="pkpl-ksd">When and where</h3><ol class="pkpl-ksl">' + mine.map(function (z) { var h = SH[z.st] || SPOT26[z.st] || ''; return '<li><span class="pkpl-kst">' + esc(dn(z.d).slice(0, 3) + ' ' + tm12((z.s.split(' ')[1]) || '')) + '</span><span class="pkpl-ksn">' + (h && D.hoods[h] ? '<button type="button" class="pkpl-lpl" data-lh="' + h + '" data-ld="' + esc(z.d) + '" data-lid="' + esc(String(z.id)) + '" data-lg="' + esc(z.l) + '">' + esc(D.hoods[h].n) + '</button>' : '') + '</span><button type="button" class="pkpl-star' + (STARS[String(z.id)] ? ' on' : '') + '" data-pk="star" data-id="' + esc(String(z.id)) + '" aria-pressed="' + !!STARS[String(z.id)] + '" aria-label="Star"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button></li>'; }).join('') + '</ol>' +
      (A.l === 'music' ? '<button type="button" class="pk-cta sec pkpl-lgo" data-lact="' + esc(A.n) + '">Full story, videos and more like this</button>' : '') + '</div></div>';
    o.classList.add('on'); o.scrollTop = 0; var x9 = o.querySelector('.pkpl-lx'); if (x9) x9.focus(); }
  function kindOn(e) { return Object.prototype.hasOwnProperty.call(KGRP, e); }
  var PENDC = null, PENDK = '';   /* the card a kind tap should open the place on */
  function litSet() { if (!M || !M.xp) return []; if (M.subj) { var SHs = stageHood(), Ls = []; (data().sets || []).forEach(function (z) { if (z.a !== M.subj) return; var h = SHs[z.st] || SPOT26[z.st]; if (h && data().hoods[h] && Ls.indexOf(h) < 0) Ls.push(h); }); if (Ls.length) return Ls; } if (M.gv === 'sched' && (M.gps || []).length) return M.gps.filter(function (k) { return data().hoods[k]; }); var L = xpPlaces(M.xp); if (M.xk && kindOn(M.xp)) { var K = xpKinds(M.xp).filter(function (z) { return z.n === M.xk; })[0]; if (K) L = Object.keys(K.at).filter(function (k) { return data().hoods[k]; }); } return L; }
  function curGroup() { if (!M || !M.cur || !M.xp) return null; var g = litSet(); return g.length > 1 && g.indexOf(M.cur) >= 0 ? g : null; }

  /* ---------- the map ---------- */
  var M = null;   /* one map for the whole visit */
  function makeMap() {
    var el = document.createElement('div'); el.className = 'pkpl-map'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Farm map');
    var shapes = ids().map(function (k) { return '<path class="pkpl-sh" data-h="' + k + '" d="' + HH.shapes[k] + '"/>'; }).join('');
    el.innerHTML =
      '<div class="pkpl-world"><img class="pkpl-base" src="farmmap/' + (PAL27 ? 'map5.webp?v=5' : 'map2.webp?v=3') + '" alt="" draggable="false" decoding="async" fetchpriority="high"><div class="pkpl-tiles"></div>' + (PAL27 ? '<div class="pkpl-stv" aria-hidden="true">' + Object.keys(STV).map(function (k) { var c = STV[k]; return '<img src="i/y27sv/' + k + '.svg" alt="" draggable="false" decoding="async" style="left:' + (c[0] - 38) + 'px;top:' + (c[1] - 38) + 'px">'; }).join('') + '</div>' : '') +
      '<svg class="pkpl-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs><filter id="pkpl-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' + Object.keys(AMI || {}).map(function (k) { return '<symbol id="pkpl-i-' + k + '" viewBox="0 0 24 24"><rect class="pkpl-ip" x=".75" y=".75" width="22.5" height="22.5" rx="5"/><g class="pkpl-ig" transform="translate(2.4 2.4) scale(.8)">' + AMI[k] + '</g></symbol>'; }).join('') + '</defs>' +
      '<g class="pkpl-ics">' + (MI || []).map(amUse).join('') + '</g>' +
      '<path class="pkpl-veil" fill-rule="evenodd" d=""/><g class="pkpl-icon"></g><g class="pkpl-shs">' + shapes + '</g><path class="pkpl-lit" d=""/><path class="pkpl-was" d=""/><g class="pkpl-nms">' + Object.keys(NP || {}).map(function (k) { return '<path data-h="' + k + '" d="' + NP[k] + '"/>'; }).join('') + '</g><path class="pkpl-hov" d=""/></svg></div>' +
      '<div class="pkpl-pins"></div><div class="pkpl-am"></div>' +
      '<div class="pkpl-title" aria-hidden="false"><p class="pkpl-k"><img class="pkpl-logo" src="logo27-gold.png" alt="Pickathon 2027"><span>Pickathon</span></p><h1 class="pkpl-d">Summer camp for your soul</h1><p class="pkpl-l">Pick an experience below, then tap a place that lights up</p><div class="pkpl-ab"></div><div class="pkpl-pl"></div></div>' +
      '<div class="pkpl-xls"></div>' +
      '<div class="pkpl-xb" role="toolbar" aria-label="Experiences">' + XO.map(function (e) { return '<button type="button" class="pkpl-xe" data-xp="' + e + '" aria-pressed="false">' + xpIcon(e) + '<span>' + XN(e) + '</span></button>'; }).join('') + '</div>' +
      '<div class="pkpl-tools"><button type="button" class="pk-cta sec pkpl-tb" data-pl="find" aria-label="Find a place, an act or water, food and more"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><span>Find</span></button>' +
      '<button type="button" class="pk-cta sec pkpl-tb pkpl-tbf" data-pl="full" aria-label="Full map" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span aria-hidden="true">Full map</span></button></div>' +
      '<div class="pkpl-amtag" hidden><span></span><button type="button" data-pl="amclear" aria-label="Clear">×</button></div>' +
      '<div class="pkpl-hovtag" hidden><b></b><small></small></div>';
    var pins = $('.pkpl-pins', el);
    pins.innerHTML = ids().map(function (k) { var h = data().hoods[k]; return '<button type="button" class="pkpl-em" data-h="' + k + '" aria-label="' + esc(h.n + ', ' + (KIND[h.k] || '')) + '"><img src="' + esc(emb(k)) + '" alt="" draggable="false"></button><span class="pkpl-nm" data-n="' + k + '">' + esc(h.n) + '</span>'; }).join('');
    M = { xp: '', el: el, world: $('.pkpl-world', el), tiles: $('.pkpl-tiles', el), svg: $('.pkpl-svg', el), pins: pins, s: 0, tx: 0, ty: 0, vw: 0, vh: 0, loaded: {}, done: {}, need: [], cur: '', hov: '', title: true, amen: '', anim: 0 };
    gestures(el);
    return M;
  }
  function minS() { if (V2 && wide()) { var cy = farmY(); return M.vh / (cy[1] - cy[0]) / 0.9; }   /* the callers allow 0.9 of this, so the farm's own height (not the art's empty bottom) fits the screen exactly */ if (v2p()) return M.vw / 1700 / 0.9;   /* phone: the whole farm fits the strip above the sheet */ return Math.min(M.vw / W, M.vh / H); }   /* MOCK: desktop zooms out no further than the farm's height */
  function maxS() { return 1.5 * TF / (window.devicePixelRatio || 1); }   /* Site Build Nov 22 (Zale: zoomed trail names not sharp): was 2.6x past the sharpest tiles; 1.5x keeps lettering crisp */
  function farmY() { return [0, union(ids())[3] + 40]; }   /* MOCK: the farm from the forest's top edge to just below the camps */
  function clampView(s, tx, ty) {   /* keep some map on screen */
    s = Math.max(minS() * 0.9, Math.min(maxS(), s));
    if (V2 && (wide() || v2p() || top().r === 'hood')) {   /* MOCK (Zale, Nov 21): top and bottom lock to the screen; zoomed in, a little margin; zoomed all the way out, none */
      var cy = farmY(), t0 = cy[0] * s, b0 = cy[1] * s, m = Math.min(28, Math.max(0, (s / (minS() * 0.9) - 1) * 120));
      var vb = v2p() ? clear() : (!wide() && top().r === 'hood') ? region() : { y: 0, h: M.vh };   /* phone: the farm may slide until its bottom reaches the top of the sheet */
      ty = b0 - t0 >= vb.h ? Math.min(m - t0, Math.max(vb.y + vb.h - b0 - m, ty)) : vb.y + (vb.h - t0 - b0) / 2;
      var l0 = 280 * s, r0 = 1980 * s, lc = !wide() ? 0 : lw();   /* Nov 29 (design review r5): with a place open too, the farm may slide right up to the panel's edge, so a place on the west side lands beside the panel, not behind it */   /* left and right lock too: the farm (map units 280-1980) reaches under the column and to the right edge, no dark gap either side (Zale, Nov 21) */
      var SF = wide() ? safe() : { l: 0, r: 0 }; lc = lc ? lc + Math.max(0, SF.l - 16) : 0; var rc = wide() ? 72 + Math.max(0, SF.r - 16) : 0; if (r0 - l0 >= M.vw) tx = Math.min(lc - l0, Math.max(M.vw - rc - r0, tx));   /* r7: and the right side may slide in past the round map buttons, so a place at the east edge (Welcome Lot) is never under them */   /* r6: the panel edge holds when the farm is wider than the screen too */
      else if (r0 - l0 >= M.vw - lc) tx = Math.min(lc - l0, Math.max(M.vw - rc - r0, tx));   /* Nov 21: narrower than the screen but wider than the space beside the column: it may slide anywhere from the column's edge to the right edge, so a place at the side (the Refuge) stays in view */
      else tx = lc + (M.vw - lc - (r0 - l0)) / 2 - l0;
    }
    if (M.free || (V2 && (v2p() || (!wide() && top().r === 'hood')))) return [s, tx, ty];   /* Zale, Nov 22: on phone the farm lock above is the only limit, so places behind the sheet can be dragged up into view */   /* a place was framed: its centre may sit past the map's edge (Zale, Nov 20) */
    var mw = W * s, mh = H * s, pad = 60, lx, hx, ly, hy;
    if (mw <= M.vw) { lx = -mw * 0.25; hx = M.vw - mw * 0.75; } else { lx = M.vw - mw - pad; hx = pad; }
    if (mh <= M.vh) { ly = -mh * 0.25; hy = M.vh - mh * 0.75; } else { ly = M.vh - mh - pad; hy = pad; }
    if (M.s && Math.abs(s - M.s) < 1e-6 && M.tx != null) { lx = Math.min(lx, M.tx); hx = Math.max(hx, M.tx); ly = Math.min(ly, M.ty); hy = Math.max(hy, M.ty); }   /* Nov 21 (Zale: the map "glitched back" on the Woods): a framed place can sit past the edge; a pan from there never snaps back, it only stops going further out */
    tx = Math.min(hx, Math.max(lx, tx)); ty = Math.min(hy, Math.max(ly, ty));
    return [s, tx, ty];
  }
  /* Nov 18 (fluid map): one paint per frame. While a finger or glide is moving the map only the world moves
     (pins ride along with one layer transform, or hide during a pinch); pins, tiles and the glow catch up when it settles. */
  function apply(s, tx, ty) {
    var c = clampView(s, tx, ty); M.s = c[0]; M.tx = c[1]; M.ty = c[2];
    if (!M.raf) M.raf = requestAnimationFrame(paint);
  }
  function paint() {
    M.raf = 0;
    M.world.style.transform = 'translate3d(' + M.tx + 'px,' + M.ty + 'px,0) scale(' + M.s + ')';
    var sv0 = M._sv || (M._sv = startView()[0]); M.el.classList.toggle('pkpl-near', M.s > sv0 * 1.9);   /* Zale, Nov 28: amenity icons show only zoomed in (or when searched or picked), like Apple's detail levels */
    if (M.moving) {
      var L = M.laid;
      if (L && Math.abs(L[0] - M.s) < 1e-6) { M.pins.style.transform = 'translate3d(' + (M.tx - L[1]) + 'px,' + (M.ty - L[2]) + 'px,0)'; M.el.classList.remove('pkpl-pinch'); }
      else M.el.classList.add('pkpl-pinch');
      return;
    }
    settle();
  }
  function settle() { M.pins.style.transform = ''; M.el.classList.remove('pkpl-pinch'); placePins(); M.laid = [M.s, M.tx, M.ty]; tiles(); edgeTags(); if (V2) placePins(); }
  function clampTags(host, cr) {   /* Nov 29 (design review, rounds 1-2): every tag stays whole on screen, below the round buttons, clear of the sheet's fade, and never on another tag. Works from drawn boxes, so CSS transforms on edge tags are counted */
    var o = M.el.getBoundingClientRect(), fb = $('.pkpl-fb', M.el), fbB = fb && fb.offsetParent ? fb.getBoundingClientRect().bottom - o.top + 6 : 0, lo = cr.y + cr.h - 34, x0 = cr.x + 8, x1 = cr.x + cr.w - 8, y0 = Math.max(cr.y + 8, fbB), placed = [];
    $$('.pkpl-edgetag', host).sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; }).forEach(function (t) {
      var b = t.getBoundingClientRect(), r = { l: b.left - o.left, t: b.top - o.top, w: b.width, h: b.height }, l0 = r.l, t0 = r.t;
      r.l = Math.max(x0, Math.min(x1 - r.w, r.l)); r.t = Math.max(y0, Math.min(lo - r.h, r.t));
      var hit = function () { return placed.some(function (p) { return r.l < p.l + p.w + 8 && p.l < r.l + r.w + 8 && r.t < p.t + p.h + 6 && p.t < r.t + r.h + 6; }); }, n = 0;
      while (hit() && n < 16) { r.l += 40; if (r.l + r.w > x1) { r.l = x0; r.t += r.h + 8; } n++; }
      if (hit() || r.t + r.h > lo || r.t < y0) { t.remove(); return; }
      t.style.left = (parseFloat(t.style.left) || 0) + (r.l - l0) + 'px'; t.style.top = (parseFloat(t.style.top) || 0) + (r.t - t0) + 'px'; placed.push(r); }); }
  function edgeTags() {   /* review Nov 22 #4, Zale chose edge tags: a lit place outside the view gets a small tag at that edge; tap it to slide there */
    var host = $('.pkpl-edge', M.el); if (!host) { host = document.createElement('div'); host.className = 'pkpl-edge'; M.el.appendChild(host); }
    if (!M.xp || top().r === 'hood' || (v2p() && M.ps === 2)) { host.innerHTML = ''; return; }
    var cr = clear(), D4 = data().hoods, out = [];
    litSet().forEach(function (k) { var b = box(k), mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, x = M.tx + mx * M.s, y = M.ty + my * M.s, d = null;
      if (y < cr.y + 10) d = 'up'; else if (y > cr.y + cr.h - 10) d = 'down'; else if (x < cr.x + 10) d = 'left'; else if (x > cr.x + cr.w - 10) d = 'right';
      if (!d || !D4[k]) return; var ar = { up: '\u2191', down: '\u2193', left: '\u2190', right: '\u2192' }[d];
      var px = d === 'left' ? cr.x + 8 : d === 'right' ? cr.x + cr.w - 8 : Math.max(cr.x + 70, Math.min(cr.x + cr.w - (d === 'down' ? 170 : 70), x)), py = d === 'up' ? cr.y + 8 : d === 'down' ? cr.y + cr.h - 52 : Math.max(cr.y + 30, Math.min(cr.y + cr.h - 60, y));
      out.push('<button type="button" class="pkpl-edgetag pkpl-et-' + d + '" data-et="' + k + '" data-mx="' + mx + '" data-my="' + my + '" style="left:' + Math.round(px) + 'px;top:' + Math.round(py) + 'px">' + ar + ' ' + esc(D4[k].n) + '</button>'); });
    var byEdge = {}; out = out.filter(function (h) { var d = /pkpl-et-(\w+)/.exec(h)[1]; byEdge[d] = (byEdge[d] || 0) + 1; return byEdge[d] <= (wide() ? 5 : 2); });
    var extra = Object.keys(byEdge).reduce(function (a, d) { return a + Math.max(0, byEdge[d] - (wide() ? 5 : 2)); }, 0);
    if (extra) out.push('<button type="button" class="pkpl-edgetag pkpl-et-down pkpl-etall" style="left:' + Math.round(cr.x + 60) + 'px;top:' + Math.round(cr.y + cr.h - 52) + 'px">' + esc((M0W.moreTag || '\u2193 {n} more').replace('{n}', extra)) + '</button>');
    host.innerHTML = out.join('');   /* round 3: never a wall of tags */
    requestAnimationFrame(function () { clampTags(host, cr); if (V2) placePins(); });
    ['up', 'down'].forEach(function (d) { var T = $$('.pkpl-et-' + d, host).sort(function (a, b) { return a.offsetLeft - b.offsetLeft; }), edge = -1e9;   /* tags on one edge never overlap (round 2) */
      T.forEach(function (t) { var w = t.offsetWidth, l = Math.max(t.offsetLeft - w / 2, edge + 8); t.style.left = Math.round(l + w / 2) + 'px'; edge = l + w; }); });
    var tl = $('.pkpl-tools', M.el), D = $$('.pkpl-et-down', host).sort(function (a, b) { return a.offsetLeft - b.offsetLeft; });   /* Nov 23: the bottom row stays left of the map buttons; what can't fit joins the "more" tag */
    if (tl && D.length) { var lim = tl.getBoundingClientRect().left - M.el.getBoundingClientRect().left - 10, L0 = cr.x + 8, W = function () { return D.reduce(function (a, t) { return a + t.offsetWidth + 8; }, -8); };
      var last = D[D.length - 1]; if (last.offsetLeft + last.offsetWidth / 2 > lim) {
        var cut = 0, all = D.filter(function (t) { return t.classList.contains('pkpl-etall'); })[0];
        while (L0 + W() > lim && D.length > 1) { var k = -1; for (var q = D.length - 1; q >= 0; q--) if (!D[q].classList.contains('pkpl-etall')) { k = q; break; } if (k < 0) break; D[k].remove(); D.splice(k, 1); cut++; }
        if (cut) { var n0 = all ? parseInt((/\d+/.exec(all.textContent) || [0])[0], 10) : 0; if (!all) { all = document.createElement('button'); all.type = 'button'; all.className = 'pkpl-edgetag pkpl-et-down pkpl-etall'; all.style.top = D[0] ? D[0].style.top : Math.round(cr.y + cr.h - 52) + 'px'; host.appendChild(all); D.unshift(all); } all.textContent = (M0W.moreTag || '\u2193 {n} more').replace('{n}', n0 + cut); }
        var x = Math.max(L0, lim - W()); D.forEach(function (t) { var w = t.offsetWidth; t.style.left = Math.round(x + w / 2) + 'px'; x += w + 8; }); } }
  }
  function moving(on) { if (on && M) { var ht = $('.pkpl-hovtag', M.el); if (ht) ht.hidden = true; } M.moving = on; M.el.classList.toggle('pkpl-moving', on); if (!on) { cancelAnimationFrame(M.raf); M.raf = 0; paint(); } }
  function fitBox(b, reg, pad, keepS) {   /* region in map-box px {x,y,w,h} */
    pad = pad == null ? 24 : pad;
    var s = keepS || Math.min((reg.w - pad * 2) / (b[2] - b[0]), (reg.h - pad * 2) / (b[3] - b[1]));
    s = Math.max(minS() * 0.9, Math.min(maxS(), s));
    var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    return [s, reg.x + reg.w / 2 - cx * s, reg.y + reg.h / 2 - cy * s];
  }
  function animTo(v, ms) {
    cancelAnimationFrame(M.anim);
    if (!M.s || calm() || ms === 0) { apply(v[0], v[1], v[2]); return; }
    var a = [M.s, M.tx, M.ty], t0 = -1, dur = ms || 520;
    var dsc = Math.hypot((M.vw / 2 - a[1]) / a[0] - (M.vw / 2 - v[1]) / v[0], (M.vh / 2 - a[2]) / a[0] - (M.vh / 2 - v[2]) / v[0]) * Math.min(a[0], v[0]), far = dsc / Math.max(320, Math.min(M.vw, M.vh));   /* Nov 20: a long move is a short flight: it eases out a little mid-way and takes a bit longer, so you see where you travel */
    var dip = far > 0.45 ? Math.min(0.9, Math.log(1 + (far - 0.45) * 0.8)) : 0; dur += Math.min(500, Math.max(0, far - 0.45) * 220);
    var ease = function (u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };   /* ease in and out: no lurch at the start */
    (function f(t) { if (t0 < 0) t0 = t; var u = Math.max(0, Math.min(1, (t - t0) / dur)), e = ease(u);   /* Nov 20: a frame's timestamp can be earlier than the start; clamping stops a one-frame fling to full zoom */
      var s = Math.exp(Math.log(a[0]) + (Math.log(v[0]) - Math.log(a[0])) * e - dip * Math.sin(Math.PI * e));
      /* interpolate the map point at the region's centre so the zoom feels anchored */
      var cx0 = (M.vw / 2 - a[1]) / a[0], cy0 = (M.vh / 2 - a[2]) / a[0], cx1 = (M.vw / 2 - v[1]) / v[0], cy1 = (M.vh / 2 - v[2]) / v[0];
      var cx = cx0 + (cx1 - cx0) * e, cy = cy0 + (cy1 - cy0) * e;
      if (!M.moving) moving(true);
      apply(s, M.vw / 2 - cx * s, M.vh / 2 - cy * s);
      if (u < 1) M.anim = requestAnimationFrame(f); else { M.anim = 0; moving(false); } })(performance.now());
  }
  function tiles() {
    var dpr = window.devicePixelRatio || 1, was = M.el.classList.contains('pkpl-hi'), on = M.s * dpr > (was ? 0.8 : 1.0);   /* Nov 23 (Zale: Wild Camp flashes while zooming out): a gap between switching on and off, so the detail layer doesn't blink at the edge */
    M.el.classList.toggle('pkpl-hi', on); if (!on) return;
    var x0 = -M.tx / M.s, y0 = -M.ty / M.s, x1 = x0 + M.vw / M.s, y1 = y0 + M.vh / M.s, need = [];
    for (var c = Math.max(0, Math.floor(x0 / TS)); c <= Math.min(4, Math.floor(x1 / TS)); c++) for (var r = Math.max(0, Math.floor(y0 / TS)); r <= Math.min(8, Math.floor(y1 / TS)); r++) {
      var k = c + '_' + r; need.push(k); if (M.loaded[k]) continue; M.loaded[k] = 1;
      var im = document.createElement('img'); im.alt = ''; im.draggable = false; im.decoding = 'async';
      im.style.cssText = 'left:' + (c * TS) + 'px;top:' + (r * TS) + 'px;width:' + ((c === 4 ? 802 : 1024) / TF + 0.4) + 'px;height:' + ((r === 8 ? 952 : 1024) / TF + 0.4) + 'px';   /* a hair of overlap so no seam shows between tiles */
      im.onload = function () { this.classList.add('on'); M.done[this._k] = 1; tok(); }; im._k = k;
      im.src = 'farmmap/' + (PAL27 ? 't5/' : 't2/') + k + (PAL27 ? '.webp?v=5' : '.webp?v=3'); M.tiles.appendChild(im);
    }
    M.need = need; tok();
  }
  function tok() { M.el.classList.toggle('pkpl-tok', !!(M.need && M.need.length && M.need.every(function (k) { return M.done[k]; }))); }   /* full detail is in: the coarse base steps aside */
  /* emblems: the tap targets while zoomed out; the picked place shows its own ground (no emblem on it). Names show past the first zoom (phone, tablet) or on hover (desktop). */
  function placePins() {
    if (V2) { var Nn = $$('.pkpl-nm', M.pins), litL = (typeof litSet === 'function' ? litSet() : []) || [], far = M.s < minS() * (wide() ? 2.6 : 1.6), rr = Math.max(8, 60 * M.s), boxes = ids().map(function (q) { var pq = pt(q), qx = M.tx + pq[0] * M.s, qy = M.ty + pq[1] * M.s; var cr = rr * 0.6; return [qx - cr, qy - cr, qx + cr, qy + cr, q]; }).concat((function () { var er = M.el.getBoundingClientRect(); return $$('.pkpl-edgetag', M.el).filter(function (t) { return !t.hidden && t.offsetWidth; }).map(function (t) { var b = t.getBoundingClientRect(); return [b.left - er.left - 4, b.top - er.top - 4, b.right - er.left + 4, b.bottom - er.top + 4, '_edge']; }); })())   /* round 4: never under an edge arrow tag */   /* a tag may graze a neighbor's stamp rim, never its face */, ord = Nn.map(function (n) { return n.getAttribute('data-n'); }).sort(function (a, b) { var ka = data().hoods[a].k === 'stage' ? 0 : data().hoods[a].k === 'camp' ? 2 : 1, kb = data().hoods[b].k === 'stage' ? 0 : data().hoods[b].k === 'camp' ? 2 : 1; return ka - kb; });   /* Zale, Nov 29 22:40: one name per place -- the printed names were taken out of the map art (farmmap/map5, t5), so these tags are the names at every zoom; readable place names (stages first when names crowd); lit places keep their own big lettering */
      ord.forEach(function (k) { var n = $('.pkpl-nm[data-n="' + k + '"]', M.pins); if (!n) return; var p = pt(k), nb0 = NBOX && NBOX[k], x = nb0 ? M.tx + (nb0[0] + nb0[2]) / 2 * M.s : M.tx + p[0] * M.s, y = nb0 ? M.ty + (nb0[1] + nb0[3]) / 2 * M.s - 11 : M.ty + p[1] * M.s + Math.max(8, 60 * M.s) + 3;   /* the tag sits where the printed name was */ var rh9 = M.vh; try { rh9 = region().h || M.vh; } catch (e9) { }
        var hide = k === M.cur || x < 40 || x > M.vw - 40 || y < 70 || y > M.vh - 24;
        if (k === M.cur) { var inV = x >= 40 && x <= M.vw - 40 && y >= 70 && y <= rh9 - 24; hide = inV; if (!inV) { x = Math.max(56, Math.min(M.vw - 56, x)); y = Math.max(74, Math.min(rh9 - 34, y)); } }   /* Dec 2 (Zale): the open place's name is always on screen; when you zoom in past its own lettering it rides at the nearest visible spot */
        if (!hide) { n.hidden = false; n.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; var w = n.offsetWidth || 60, hgt = n.offsetHeight || 22, b = [x - w / 2 - 4, y - 2, x + w / 2 + 4, y + hgt + 2]; if (b[0] < 4 || b[2] > M.vw - 4 || boxes.some(function (q) { return q[4] !== k && b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; })) hide = true; else boxes.push(b.concat(['_' + k]));   /* never over another place's stamp or name, never cut at the edge */ }
        n.hidden = hide; });
      return; }
    var named = !wide() && M.s > minS() * 1.9, amen = !!M.amen;
    var L = $$('.pkpl-em', M.pins), N = $$('.pkpl-nm', M.pins);
    for (var i = 0; i < L.length; i++) {
      var k = L[i].getAttribute('data-h'), p = pt(k), x = M.tx + p[0] * M.s, y = M.ty + p[1] * M.s;
      var off = x < -40 || y < -40 || x > M.vw + 40 || y > M.vh + 40, hide = k === M.cur || amen || off;
      L[i].style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
      L[i].hidden = hide; L[i].tabIndex = hide ? -1 : 0;
      var n = N[i]; n.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; n.hidden = hide || !named || x < 60 || x > M.vw - 60 || y > M.vh - 30;   /* no clipped names at the edges */
    }
  }
  function chipsAboveFold() {   /* folded on a phone: the experience row sits just above the folded sheet, so it stays usable (Zale, Nov 20) */
    var c = cardEl(), xb = $('.pkpl-xb', M.el); if (!c || !xb) return;
    if (!wide() && !V2 && c.classList.contains('pkpl-folded')) xb.style.bottom = Math.max(0, Math.round(M.el.getBoundingClientRect().bottom - c.getBoundingClientRect().top)) + 'px';
    else xb.style.bottom = '';
  }
  function xbHome() { var xb = $('.pkpl-xb', M.el), t = $('.pkpl-title', M.el), want = M.el; if (xb && t && xb.parentNode !== want) want.appendChild(xb); }   /* desktop: a menu under the title; phone: the bottom row */
  function layout() {   /* on load, resize and every render: size the map to its box */
    if (!M || !M.el.isConnected) return; xbHome();
    var r = M.el.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
    if (!w || !h) return;
    var rx = Math.round(r.left), ry = Math.round(r.top), dx = M.rx == null ? 0 : rx - M.rx, dy = M.ry == null ? 0 : ry - M.ry; M.rx = rx; M.ry = ry;
    if (w === M.vw && h === M.vh && M.s && !dx && !dy) return;
    var had = !!M.s; M.vw = w; M.vh = h; M._sv = 0;
    if (!had) { home(true); return; }
    apply(M.s, M.tx - dx, M.ty - dy); if (M.raf) { cancelAnimationFrame(M.raf); paint(); }   /* paint in this frame, before the browser shows the new box */   /* Nov 20: the box moved or resized (a page change): keep the map where it sits on screen, so the next move starts from what you see, no jump */
    if (M.cur) frame(M.cur);   /* then glide to the place's framing for the new box */
  }
  function startView() {   /* desktop and sideways tablet: the festival core fills the width (the full farm is a narrow strip); phone: the whole farm */
    if (PANEL && wide()) { var cP = clear(), bP = union(CORE), sP = Math.min(cP.w / ((bP[2] - bP[0]) * 1.1), cP.h / ((bP[3] - bP[1]) * 0.62)); return [sP, cP.x + cP.w / 2 - (bP[0] + bP[2]) / 2 * sP, cP.y + cP.h / 2 - (bP[1] + bP[3]) / 2 * sP]; }   /* Nov 28: desktop opens on the festival core, big beside the panel; Woods and the Courtyard sit at the edges */   /* Nov 28 (Zale): desktop opens on the whole festival, beside the panel */
    if (v2p()) { var cr0 = clear(), b0 = union(ids().filter(function (q) { return (data().hoods[q].k || 'around') !== 'camp'; })), s0 = M.vw / 1700;   /* round 2: open on the festival, not the campground */ return [s0, -280 * s0, cr0.y + cr0.h / 2 - (b0[1] + b0[3]) / 2 * s0]; }   /* tried starting at the top-most place (Nov 22): the forest camps sit at the top, so it showed more forest; centered stays */   /* Zale, Nov 22 06:35: phone and tablet fill the screen like desktop: the farm's width edge to edge, the core centered in the strip above the sheet */
    if (!wide()) return fitBox([0, 0, W, H], { x: 0, y: 0, w: M.vw, h: M.vh }, 8);
    var b = union(CORE), s = M.vw / 1700;   /* the farm's own width (map units 280-1980) fills the screen */
    return [s, M.vw / 2 - 1130 * s, M.vh / 2 - (b[1] + b[3]) / 2 * s];
  }
  function home(now) { M.cur = ''; lit(); animTo(startView(), now ? 0 : 520); }
  /* the visible part of the map (phone: above the sheet) */
  function setY(el, y) { el.style.setProperty('--pkpl-y', y + 'px'); document.documentElement.style.setProperty('--pkpl-y', y + 'px'); }   /* r10: shared by the sheet drag and settleSheet (it was only inside sheetDrag, so a Nearby tap with the sheet pulled tall threw) */
  var SAFE_EL = null;
  function safe() { if (!SAFE_EL) { SAFE_EL = document.createElement('div'); SAFE_EL.setAttribute('aria-hidden', 'true'); SAFE_EL.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;top:0;left:0;width:0;height:0;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.appendChild(SAFE_EL); } var c = getComputedStyle(SAFE_EL); return { l: parseFloat(c.paddingLeft) || 0, r: parseFloat(c.paddingRight) || 0 }; }   /* r8: the notch and home-bar insets on a sideways phone, so framing keeps places clear of them */
  function lw() { if (PANEL) return Math.round(Math.max(440, Math.min(560, window.innerWidth * 0.36))); return Math.round(Math.max(400, Math.min(480, window.innerWidth * 0.32))); }   /* desktop left column: phone-card width, the map is the hero (Zale, Nov 19) */
  function sheetOpen() { var sc = scroller(); return openH(sc ? sc.clientHeight : 600); }   /* the card opens to the phone's scroll area less a map margin at the top (Nov 20, Zale) */
  function openH(vh) { if (V2 && !wide() && vh > 420) return Math.round(vh * 0.52);   /* Zale, Nov 28: a neighborhood opens as a card at half, Apple Maps style, the place lit on the map above; swipe up for the rest */   /* Zale, Nov 25: on a phone a neighborhood opens with the photo from the top (Zale, Nov 25 01:30: no map strip on arrival; pull down for the map); pulling down still shows the map */
    var h = Math.round(vh * 0.6) + (V2 && !wide() && vh > 500 ? 50 : 0); return V2 && !wide() && window.innerWidth < 600 ? Math.max(h, Math.min(272, Math.round(vh * 0.66))) : h; }   /* Zale, Nov 22 evening: short phones still open far enough for the whole photo plus a peek (the hero shrinks to fit, places.css) */   /* Zale, Nov 22: about 50px taller on phone and tablet so prev/next shows above the experience row */   /* open: the sheet covers 60%, the map shows above it (the yesterday default, Zale, Nov 20) */
  function v2Fit(v, L, one) {   /* MOCK round 4: no empty margin on the right; the framed places sit against the right side and the map runs under the left column */
    var b = union(L), s1 = v[0], tx = v[1], east = b[2] * s1 + tx, lim = M.vw - (one ? 190 : 84);
    if (east < lim) tx += lim - east;
    return [s1, tx, v[2]];
  }
  var PANEL = true;   /* Zale, Nov 28: sideways tablet and desktop use the same sheet as a floating panel on the left, like Apple Maps on iPad and the web */
  function v2p() { return V2 && (!wide() || PANEL) && top().r !== 'hood'; }
  function xbH() { var x = M && $('.pkpl-xb', M.el); return x ? x.offsetHeight : 56; }
  function hdH() { var x = M && $('.pkpl-psh2', M.el), q = M && $('.pkpl-psq', M.el); return x && v2p() ? x.offsetHeight + (q ? q.offsetHeight : 0) : 0; }   /* the cap (handle, title) plus the question line */
  function fitList(pl, t, n) {   /* Zale, Nov 22: the list grows to fill the room in the panel: bigger emblems and names, two columns, three only when two won't fit */
    if (!wide() || !n) return; pl.style.removeProperty('--pkpl-rh'); pl.classList.remove('pkpl-c3'); t.classList.remove('pkpl-tv');
    var need = function () { var ab0 = pl.nextElementSibling && pl.nextElementSibling.classList.contains('pkpl-ab') ? pl.nextElementSibling.offsetHeight + 18 : 0; return t.getBoundingClientRect().bottom - pl.getBoundingClientRect().top - 28 - ab0; };
    if (need() < Math.ceil(n / (n > 9 ? 3 : 2)) * (n > 9 ? 36 : 50)) t.classList.add('pkpl-tv');   /* Zale, Nov 22: short laptops (1280x720) tighten the headline and grid so every place fits above the bottom edge */
    var ab = pl.nextElementSibling && pl.nextElementSibling.classList.contains('pkpl-ab') ? pl.nextElementSibling : null;
    var room = t.getBoundingClientRect().bottom - pl.getBoundingClientRect().top - 38 - (ab ? ab.offsetHeight + 18 : 0);
    var rows = Math.ceil(n / 2), rh = Math.floor(room / rows);
    if (rh < 34 && n > 9) { pl.classList.add('pkpl-c3'); rows = Math.ceil(n / 3); rh = Math.floor(room / rows); }
    rh = Math.max(pl.classList.contains('pkpl-c3') && !t.classList.contains('pkpl-tv') ? 40 : 34, Math.min(76, rh)); pl.style.setProperty('--pkpl-rh', rh + 'px');
    var bdf = pl.closest('.pkpl-body'), ovf = bdf ? bdf.scrollHeight - bdf.clientHeight : 0; if (ovf > 0 && ovf < 60) { rh = Math.max(30, rh - Math.ceil(ovf / rows)); pl.style.setProperty('--pkpl-rh', rh + 'px'); }   /* a last few pixels over (a wrapped count line): trim the rows, never scroll */
    t.classList.remove('pkpl-tv2'); if (t.classList.contains('pkpl-tv') && (ab || pl).getBoundingClientRect().bottom > t.getBoundingClientRect().bottom - 6) t.classList.add('pkpl-tv2');   /* still over: the summary goes to one line */
  }
  var COVI = { Wellness: 'i/xp2-wellness-lucky-2.jpg', DJs: 'i/xp2-djs-market-2-cover.jpg', Drinks: 'i/xp2-drinks-curation-1.jpg', Camping: 'i/r3-hood-lushcamp.jpg' };   /* Zale, Nov 28 15:52: a guide's cover shows people doing the thing, not an empty room */
  function xpHero(x) { if (COVI[x]) return { i: COVI[x], p: '50% 35%' }; return xpHero0(x); }
  function xpHero0(x) { var L0 = xpPlaces(x), pk = x === 'Architecture' ? 'cherryhill' : L0[0], hp = null;
    for (var i = 0; !hp && i < L0.length + 1; i++) { var cand = i === 0 ? pk : L0[i - 1]; if (cand) hp = (x === 'Architecture' ? xpPhotos('Architecture', cand) : (((XM.xp || {})[x] || {})[cand] || []).map(function (z) { return { i: z.f, p: z.p }; }).concat(xpPhotos(x, cand)))[0] || null; }
    return hp; }
  function psHover() { if (!M || M._psh) return; M._psh = 1; M.el.addEventListener('mouseover', function (e) { if (!wide()) return; var r = e.target.closest && e.target.closest('.pkpl-ps [data-hp], .pkpl-ps [data-xp]'); var k = r && r.getAttribute('data-hp'); if ((k || null) === (M.hot || null)) return; M.hot = k || null; lit(); }); M.el.addEventListener('mouseleave', function () { if (M.hot) { M.hot = null; lit(); } }); }   /* Nov 28 (Zale): on desktop, pointing at a place in the panel lights it on the map */
  var COVF = { Music: [27, 52], Architecture: [52, 35], DJs: [42, 70], Family: [40, 35], Comedy: [46, 40], Literary: [60, 30], Wellness: [50, 30], Food: [38, 42], Craft: [45, 45], Drinks: [33, 26], Art: [28, 45], Camping: [50, 46] };   /* Zale, Nov 28 15:44: the person or subject on a guide's cover sits above the words (x%, y% of the photo, set by eye) */
  var COVZ = { DJs: 1.9 };   /* the DJs cover is a sharper 2700px copy, so it may zoom further to lift the crowd above the words */
  function fitCov() { if (!M) return; var cv = $('.pkpl-gcov', M.el), im = cv && cv.querySelector('img'); if (!im || cv.classList.contains('pkpl-gxf')) return; if (!im.naturalWidth) { im.onload = fitCov; return; } var f = COVF[M.xp] || [50, 40], fx = f[0] / 100, fy = f[1] / 100, W = cv.clientWidth, H = cv.clientHeight, t = cv.querySelector('.pkpl-gct'), th = t ? t.offsetHeight + 14 : 0, area = Math.max(H - th, H * 0.3), s = Math.max(W / im.naturalWidth, H / im.naturalHeight), ty = area * 0.5, need = (H - ty) / Math.max(0.05, 1 - fy) / (im.naturalHeight * s); s = s * Math.min(COVZ[M.xp] || 1.45, Math.max(1, need)); var iw = im.naturalWidth * s, ih = im.naturalHeight * s, ox = Math.min(Math.max(fx * iw - W / 2, 0), iw - W), oy = Math.min(Math.max(fy * ih - ty, 0), ih - H), S = function (k, v) { im.style.setProperty(k, v, 'important'); }; S('inset', 'auto'); S('left', -Math.round(ox) + 'px'); S('top', -Math.round(oy) + 'px'); S('width', Math.round(iw) + 'px'); S('height', Math.round(ih) + 'px'); S('max-width', 'none'); S('object-position', '50% 50%'); }   /* the photo zooms in (up to 1.45x) only when that is the only way to get the face above the words */
  function guidePts(x, Lp) {   /* Zale, Nov 28 15:40: three short points on a guide's cover, shown only when the sheet is pulled up (half stays calm); Copy Review owns the words (M0W.guidePts) */
    var P = (M0W.guidePts || {})[x]; if (!P) { var n = Lp.length, kind = { Music: 'stage neighborhoods' }[x] || (n === 1 ? 'neighborhood' : 'neighborhoods'); P = [n + ' ' + kind]; if (x === 'Music') P.push('Most bands play twice', 'A short walk between stages'); else { var D = data(), A0 = Array.isArray(D.sets) ? D.sets : Object.keys(D.sets || {}).map(function (q) { return D.sets[q]; }), lk = x.toLowerCase(), S = A0.filter(function (z) { return z && z.l === lk && z.s; }); if (S.length) { var yr = S.reduce(function (m, z) { return z.s.slice(0, 4) > m ? z.s.slice(0, 4) : m; }, '0'), Sy = S.filter(function (z) { return z.s.slice(0, 4) === yr; }); P.push(Sy.length + ' sessions in ' + yr); var t = Sy.map(function (z) { return z.s.slice(11, 16); }).filter(function (h) { return h >= '05:00'; }).sort()[0]; if (t) { var H = +t.slice(0, 2), mm = t.slice(3); P.push('First one at ' + (H % 12 || 12) + (mm !== '00' ? ':' + mm : '') + (H < 12 ? ' AM' : ' PM')); } } } }
    return '<ul class="pkpl-gpts">' + P.slice(0, 3).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>'; }
  function psH() { if (!M || !v2p()) return 0; var st = M.ps == null ? 1 : M.ps, top2 = xbH() + hdH(); if (st === 0) return 0; if (st === 2) { var fbx = $('.pkpl-fb', M.el), full = Math.max(0, M.vh - top2 - (fbx && fbx.offsetParent ? fbx.offsetTop + fbx.offsetHeight + 12 : 0)),   /* Nov 28: tall stops below the round buttons, like Apple Maps */ ps2 = $('.pkpl-ps', M.el), inner = ps2 && ps2.firstElementChild; if (window.innerWidth >= 600 && ps2) { var need = 0; Array.prototype.forEach.call(ps2.children, function (c) { need = Math.max(need, c.offsetTop + c.offsetHeight); }); if (need > 0) return Math.min(full, need + 24); } return full; }   /* Zale, Nov 22: on tablet a short list stops where it ends, the map shows above */
    return Math.max(200, Math.round((M.vh - top2) * 0.5)); }   /* Zale, Nov 28: the half height shows half the screen, map above, like Apple Maps */   /* Zale, Nov 22 06:19: half-open shows the title and summary only; pull up for the neighborhoods */
  function psPlace() {   /* size the sheet and slide the experience row and the handle on top of it */
    M.el.classList.toggle('pkpl-pstall', M.ps === 2); requestAnimationFrame(fitCov);   /* Nov 28 (Zale): a guide's cover grows when the sheet is pulled up, like a neighborhood's photo */
    var ps = $('.pkpl-ps', M.el), xb = $('.pkpl-xb', M.el), pg = $('.pkpl-psg', M.el), h = psH(); if (!ps) return;
    var qq = $('.pkpl-psq', M.el), hd = $('.pkpl-psh2', M.el), qh = qq ? qq.offsetHeight : 0, xh = xbH();
    if (wide()) { var hdw = $('.pkpl-psh2', M.el), tp0 = (window.matchMedia && matchMedia('(pointer: coarse)').matches) ? 72 : 16; ps.style.setProperty('top', (tp0 + (hdw ? hdw.offsetHeight : 0)) + 'px', 'important'); ps.style.setProperty('bottom', '16px', 'important'); ps.style.setProperty('height', 'auto', 'important'); if (hdw) { hdw.style.setProperty('top', tp0 + 'px', 'important'); hdw.style.setProperty('bottom', 'auto', 'important'); } if (xb) xb.style.bottom = ''; return; }   /* Nov 28: the floating panel on wide screens */
    ['top', 'bottom', 'height'].forEach(function (p) { ps.style.removeProperty(p); if (hd) hd.style.removeProperty(p); });   /* Nov 29: the wide panel's inline top/bottom must go when a turned device comes back to the sheet (it stayed stuck tall) */
    ps.style.height = h + 'px'; ps.classList.toggle('pkpl-psfull', M.ps === 2); ps.classList.toggle('pkpl-ps0', !h); ps.style.bottom = (xh + qh) + 'px'; if (xb) xb.style.bottom = '0px'; if (qq) qq.style.bottom = xh + 'px'; if (pg) { pg.setAttribute('aria-label', M.ps === 2 ? 'Show the map' : 'Show more'); }
    if (hd) hd.style.bottom = (h + xh + qh + (h < 2 && !xh ? sab() : 0)) + 'px'; M.el.style.setProperty('--pkpl-psb', (h + xh + hdH() + 10) + 'px');
  }
  function psSet(st) {   /* change the sheet and frame the map in what still shows */
    st = Math.max(0, Math.min(2, st)); MINI = (st === 0);   /* Zale, Nov 28: three resting heights like Apple Maps (small bar, half, tall); the visitor's last height sticks */ if (st === M.ps) return; M.ps = st; psPlace(); var mo = $('.pkpl-psmore', M.el); if (mo) { var nL = M.xp ? litSet().length : 0; mo.textContent = st === 2 ? 'Map' : 'See ' + (nL === 1 ? 'it' : 'them'); }
    if (st < 2) setTimeout(function () { if (!M || top().r === 'hood') return; if (M.xp || M.amen) fitLit(); else home(); }, calm() ? 0 : 60);
  }
  function psTouch() {   /* swipe up on the words, the row or the handle: full; swipe down at the top: half, then folded (same feel as the neighborhood sheet) */
    var t0 = null, inP = function (el) { return el && el.closest && el.closest('.pkpl-ps,.pkpl-psh2,.pkpl-psq,.pkpl-xb'); };
    M.el.addEventListener('touchstart', function (e) { if (!v2p() || e.touches.length !== 1 || !inP(e.target)) { t0 = null; return; } var p = e.touches[0]; t0 = { x: p.clientX, y: p.clientY, el: e.target, done: 0, sc: $('.pkpl-ps', M.el).scrollTop }; }, { passive: true });
    var hAt = function (st) { var o = M.ps; M.ps = st; var h = psH(); M.ps = o; return h; };   /* Zale, Nov 22: the sheet follows the finger and settles at the nearest stop */
    var place = function (h) { var ps = $('.pkpl-ps', M.el), hd = $('.pkpl-psh2', M.el), qq = $('.pkpl-psq', M.el), qh = qq ? qq.offsetHeight : 0, xh = xbH(); if (ps) { ps.style.height = h + 'px'; ps.classList.toggle('pkpl-ps0', h < 2); } if (hd) hd.style.bottom = (h + xh + qh) + 'px'; };
    M.el.addEventListener('touchmove', function (e) { if (!t0 || t0.done) return; var p = e.touches[0], dx = p.clientX - t0.x, dy = p.clientY - t0.y, ps = $('.pkpl-ps', M.el), onRow = t0.el.closest('.pkpl-xb,.pkpl-psh2,.pkpl-psq');
      if (!t0.drag) {
        if (Math.abs(dy) > 3 && Math.abs(dy) > Math.abs(dx) * 1.5 && e.cancelable && ((dy > 0 && M.ps > 0 && (onRow || (ps.scrollTop <= 0 && t0.sc <= 0))) || (dy < 0 && M.ps < 2))) e.preventDefault();   /* Zale Dec 2 23:35: take the gesture from the browser at the first move, before it starts scrolling or bouncing the page; the dead zone below only decides when the sheet starts to move */
        if (Math.abs(dy) < 12 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
        var up = dy < 0; if ((up && M.ps < 2) || (!up && (onRow || (ps.scrollTop <= 0 && t0.sc <= 0)) && M.ps > 0)) { t0.drag = 1; t0.h0 = hAt(M.ps); t0.max = hAt(2); t0.y = p.clientY; dy = 0; M.el.classList.add('pkpl-psdrag'); } else { t0.done = 1; return; }
      }
      if (e.cancelable) e.preventDefault(); t0.h = Math.max(0, Math.min(t0.max, t0.h0 - dy)); var tn = performance.now(); if (t0.lt && tn > t0.lt) t0.vv = 0.6 * (t0.vv || 0) + 0.4 * (dy - (t0.ly || 0)) / (tn - t0.lt); t0.lt = tn; t0.v = dy - (t0.ly || 0); t0.ly = dy; place(t0.h); }, { passive: false });
    var tEnd = function () { if (t0 && t0.drag) { M.el.classList.remove('pkpl-psdrag'); var h = t0.h == null ? t0.h0 : t0.h, hs = [hAt(0), hAt(1), hAt(2)], best = 0;
        hs.forEach(function (x, k) { if (Math.abs(x - h) < Math.abs(hs[best] - h)) best = k; });
        if (Math.abs(t0.vv || 0) > 0.6 && Math.abs(h - t0.h0) > 28) {   /* Dec 2 (Zale): only a real flick goes a stop; a small nudge settles at the nearest rest */ var cur = M.ps; best = t0.v < 0 ? Math.max(best, Math.min(2, cur + (h > hs[cur] ? 1 : 0))) : Math.min(best, Math.max(0, cur - (h < hs[cur] ? 1 : 0))); }   /* a quick flick goes one stop that way */
        if (best === M.ps) psPlace(); else psSet(best); }
      t0 = null; };
    M.el.addEventListener('touchend', tEnd, { passive: true }); M.el.addEventListener('touchcancel', tEnd, { passive: true });   /* an interrupted drag still settles at a stop */
    M.el.addEventListener('click', function (e) { var db = e.target.closest('[data-dbar]'); if (db && M.xp === 'Drinks') { var h9 = db.getAttribute('data-dbar'); M.dbar = M.dbar === h9 ? '' : h9; var ps7 = $('.pkpl-ps', M.el), y7 = ps7 ? ps7.scrollTop : 0, br7 = ps7 && $('.pkpl-dbr', ps7), bl7 = br7 ? br7.scrollLeft : 0; titleDraw(); if (ps7) { holdY(ps7, y7); var br8 = $('.pkpl-dbr', ps7); if (br8) br8.scrollLeft = bl7; } return; } var la = e.target.closest('[data-lsta]'); if (la) { lstOpen(la.getAttribute('data-lsta')); return; } var ka = e.target.closest('.pkpl-ksa'); if (ka) { var rw = ka.parentNode.querySelector('.pkpl-kst2'); if (rw) rw.scrollBy({ left: (ka.classList.contains('pkpl-ksl') ? -1 : 1) * rw.clientWidth * 0.8, behavior: 'smooth' }); return; } if (e.target.closest('.pkpl-psall')) { psSet(2); return; } if (e.target.closest('.pkpl-srch')) { if (M.ps === 0) psSet(1); findOpen(); return; } if (e.target.closest('.pkpl-gx')) { if ((M.amen || M.xp) && layerBack()) return; if (M.amen && !M.xp) { M.amen = ''; amenDraw(); lit(); titleDraw(); home(); return; } xpPick(M.xp); return; } var ac = e.target.closest('[data-amen]'); if (ac) { amenPick(ac.getAttribute('data-amen')); return; } if (e.target.closest('.pkpl-psh2') && !e.target.closest('button')) psSet(M.ps === 2 ? 1 : M.ps + 1); });
  }
  function clear() { var r = region(), t = wide() && (top().r !== 'hood' || PANEL) ? lw() + (PANEL ? 32 : 0) : 0, ti = $('.pkpl-title', M.el), up = wide() ? 78 : (M.title && ti ? Math.max(0, ti.offsetHeight - 14) : 0), dn = wide() ? 8 : (top().r === 'hood' ? sheetOpen() : 150); if (v2p() && wide()) { up = 16; dn = 16; t = lw() + 32; } else if (v2p()) { up = 64; dn = psH() + xbH() + hdH() + 8; } else if (!wide() && top().r === 'hood') up = 64; if (V2 && wide()) up = 16;   /* Nov 28: on phone and upright tablet the round back and Listen buttons cover the top 64px */ return { x: r.x + t, y: r.y + up, w: r.w - t, h: Math.max(160, r.h - up - dn) }; }   /* the lit places fill what is left */   /* above the experience bar and the amenity tag */
  function region() {
    if (wide() || top().r !== 'hood') return { x: 0, y: 0, w: M.vw, h: M.vh };
    /* the strip the map shows above the sheet: from the map top to the sheet's real top edge (open ~40%, folded almost all) */
    var c = cardEl(), mp = document.querySelector('#pkpl .pkpl-map'), h = Math.round(M.vh * 0.4);
    if (c && mp) h = c.getBoundingClientRect().top - mp.getBoundingClientRect().top;
    var bar9 = c && c.classList.contains('pkpl-full') && c.querySelector('.pkpl-bar'); if (bar9 && mp) { h = bar9.getBoundingClientRect().top - 14 - mp.getBoundingClientRect().top; return { x: 0, y: 0, w: M.vw, h: Math.max(72, Math.min(M.vh, Math.round(h))) }; }   /* Dec 3: full sheet, only a thin strip of map shows; the place is centered in it */
    return { x: 0, y: 0, w: M.vw, h: Math.max(160, Math.min(M.vh, Math.round(h))) };
  }
  function recenter() {   /* the sheet moved: keep the zoom, slide the selected place back to the middle of the map that shows (Zale, Nov 21) */
    if (!M || !M.cur || !M.s) return; if (M.userZ && Date.now() - M.userZ < 20000) return;   /* Dec 2 (Zale): the map never re-zooms or slides while you are zooming it yourself; a sheet that settles afterwards leaves your view alone */
    M.free = true; var g = curGroup(), ce = cardEl();
    if (g && ce && ce.classList.contains('pkpl-folded')) { var b9 = box(M.cur), w9 = b9[2] - b9[0], h9 = b9[3] - b9[1], m9 = Math.max(w9, h9) * 0.6; animTo(fitBox([b9[0] - m9, b9[1] - m9, b9[2] + m9, b9[3] + m9], region(), 8), 520); return; }   /* Zale, Nov 22: folded, zoomed on your place with its neighbors around it */   /* Zale, Nov 22: folded, the map shows the whole experience, not a tight zoom on one place */
    if (ce && ce.classList.contains('pkpl-full') && !wide()) { var p9 = pt(M.cur); animTo(fitBox([p9[0] - 1, p9[1] - 1, p9[0] + 1, p9[1] + 1], region(), 0, M.s), 480); return; }   /* Dec 3: full sheet: the place's emblem in the middle of the thin strip */
    animTo(fitBox(box(M.cur), region(), 0, M.s), 480);
  }
  function frame(k, now) {   /* first pick zooms in; another pick while zoomed keeps the zoom and centres */
    var zoomed = M.s > minS() * 1.9 && M.cur && M.cur !== k;
    var rg = region(); if (wide() && PANEL) rg = clear(); else if (wide()) rg = { x: rg.x, y: rg.y + 84, w: rg.w, h: rg.h - 84 };   /* Nov 28: on desktop the place sits in the map beside the panel */
    M.free = true;   /* desktop: below the experience row */
    var v = fitBox(box(k), rg, wide() ? 40 : 22, zoomed ? M.s : 0);
    if (!zoomed) v[0] = Math.min(v[0], wide() ? Math.min(1.5, startView()[0] * (PANEL ? 2.6 : 2.2)) : 1.7), v = fitBox(box(k), rg, 0, v[0]);   /* close enough to see the place, with its neighbors around it */
    if (M.glow && M.cur !== k) glow(''); M.cur = k; M.userZ = 0; lit(); animTo(v, now ? 0 : 560);
  }
  function lit() {
    var k = M.cur, L = (!k && M.amen) ? Object.keys(amenHoods()) : (!k && M.xp) ? litSet() : [], d = k ? HH.shapes[k] : L.map(function (h) { return HH.shapes[h]; }).join(' ');
    var grp = curGroup(), dLit = null; if (grp) { d = grp.map(function (h) { return HH.shapes[h]; }).join(' '); dLit = HH.shapes[k]; }   /* Zale, Nov 22: on a neighborhood page the whole experience stays lit; the place you're on gets the stronger outline */
    if (!k && V2 && M.hot && HH.shapes[M.hot]) d = HH.shapes[M.hot];   /* MOCK: the place the pointer is on is lit, everything else dims */
    var onSet = {}; (k ? [k].concat(grp || []) : L).forEach(function (h) { onSet[h] = 1; }); if (!k && V2 && M.hot) onSet[M.hot] = 1;
    $$('.pkpl-sh', M.svg).forEach(function (p) { p.classList.toggle('pkpl-on', !!onSet[p.getAttribute('data-h')]); }); M.el.classList.toggle('pkpl-anylit', Object.keys(onSet).length > 0);   /* Zale, Nov 28: every neighborhood calmer at rest; lit ones go back to full color */
    $('.pkpl-veil', M.svg).setAttribute('d', d ? 'M-4000,-4000H' + (W + 4000) + 'V' + (H + 4000) + 'H-4000Z ' + d : '');
    $('.pkpl-lit', M.svg).setAttribute('d', dLit || d);   /* Zale, Nov 22: the place you're on gets the glow; the rest of its experience stays lit but softer */
    var wp = $('.pkpl-was', M.svg); wp.setAttribute('d', grp ? grp.filter(function (h) { return h !== k; }).map(function (h) { return HH.shapes[h]; }).join(' ') : ((!k && M.was && (M.xp || M.amen || (V2 && wide())) && HH.shapes[M.was]) || '')); wp.classList.toggle('pkpl-wcur', !!grp);
    $$('.pkpl-sh', M.svg).forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-h') === k); });
    M.el.classList.toggle('pkpl-picked', !!k); M.el.classList.toggle('pkpl-xpon', !k && (!!M.xp || !!M.amen));
    var full = $('[data-pl="full"]', M.el); if (full) full.hidden = !k && !M.amen && !M.xp && !(M.s > startView()[0] * 1.15);
    placePins(); xpLabels(); xbDraw();
  }
  /* the experience bar, its title screen and the names on the lit places */
  function xbEnd() { var xr = M && $('.pkpl-xb', M.el); if (xr) { xr.classList.toggle('pkpl-xbmore', xr.scrollLeft + xr.clientWidth < xr.scrollWidth - 4); xr.classList.toggle('pkpl-xbleft', xr.scrollLeft > 4); } }
  function xbShow() { var xr = M && $('.pkpl-xb', M.el), cx0 = M && (top().r === 'hood' ? TOP.xp : M.xp), xs = cx0 && xr && $('.pkpl-xe[data-xp="' + cx0 + '"]', xr); if (!xs) return; if (xs.offsetLeft < xr.scrollLeft + 8 || xs.offsetLeft + xs.offsetWidth > xr.scrollLeft + xr.clientWidth - 8) xr.scrollTo({ left: Math.max(0, xs.offsetLeft + xs.offsetWidth / 2 - xr.clientWidth / 2), behavior: calm() ? 'auto' : 'smooth' }); }
  function xbDraw() {
    if (!M) return; var t = top(), at = (t.r === 'hood' && t.h) ? xpAt(t.h) : null;
    $$('.pkpl-xe', M.el).forEach(function (b) { var e = b.getAttribute('data-xp'); var cur = at ? TOP.xp : M.xp; b.setAttribute('aria-pressed', e === cur ? 'true' : 'false'); b.classList.toggle('quiet', false); });   /* Zale, Nov 22: no dimmed buttons; every experience works from anywhere */
    setTimeout(xbShow, 60); setTimeout(xbEnd, 420);
  }
  /* Dec 3 (Zale): a guide's top. The photo crossfades: for Music, DJs and Art, peak moments at each place; for Comedy, every comedy shot at Lucky; for the guides with kinds, one photo per kind, with where it happens. No bullets: one editorial paragraph under it. */
  var GPERF = { Music: 1, DJs: 1, Architecture: 1, Comedy: 1 }, GNOKIND = { Music: 1, DJs: 1, Comedy: 1 };   /* performance guides go straight from the words to Places, Lineup and Schedule (no style tiles) */
  function gHero(e, Lp, KD) {
    var out = [], seen = {}, D = data(), add = function (i, p, c) { if (i && !seen[i] && out.length < 8) { seen[i] = 1; out.push({ i: i, p: p || '50% 50%', c: c || '' }); } };
    var nm = function (k) { return (D.hoods[k] || {}).n || ''; };
    if (!GPERF[e] && KD && KD.length > 1) {
      KD.forEach(function (z) { var ks = Object.keys(z.at), c0 = z.at[ks[0]] || {}; add(c0.i || c0._f, c0.p, z.n + ' · ' + (ks.length > 2 ? ks.length + ' places' : ks.map(nm).join(' and '))); });
    }
    if (out.length < 3) {
      var per = e === 'Comedy' ? 8 : 2, P = Lp.map(function (k) { var L = []; (cardsOf(e, k) || []).forEach(function (c) { if (c.i && !/\/clip\//.test(c.i)) L.push({ i: c.i, p: c.p, c: nm(k) + (c.t && e !== 'Architecture' ? ' · ' + c.t + (c.y ? ' ' + c.y : '') : '') }); }); (((XM.xp || {})[e] || {})[k] || []).forEach(function (z) { L.push({ i: z.f, p: z.p, c: nm(k) }); }); if (e === 'Architecture') xpPhotos(e, k).forEach(function (z) { L.push({ i: z.i, p: z.p, c: nm(k) }); }); return L.slice(0, per); });
      for (var r = 0; r < per; r++) P.forEach(function (L) { if (L[r]) add(L[r].i, L[r].p, L[r].c); });
    }
    if (!out.length) { var cv = xpHero(e); if (cv) add(cv.i, cv.p, ''); }
    return out;
  }
  var GED = {   /* DRAFTS (Dec 3), only facts from the 2026 listings and earlier checked lines; Copy Review owns the words and Festival History grounds them in our blog posts (row design_neighborhoods-137). M0W.guideEd wins once written. */
    Music: 'Nine stages, each its own room, from a barn to a stage under the firs. Most bands play twice, so a set you missed comes around again. Start with a name you know and let the next one find you.',
    DJs: 'When the bands stop, the farm keeps dancing. DJs take over the Market, the Courtyard, the Windmill and the Woods, each with its own sound, into the night.',
    Architecture: 'Every neighborhood is designed and built new each summer with architects, students, builders and makers: stages, pavilions, light installations and play structures. When the festival ends, the structures move on to permanent homes in the community.',
    Comedy: 'The Lucky Barn turns into a comedy room: stand-up sets, close enough to see every face in the crowd.',
    Family: 'Kids get a weekend of their own: bands and puppet shows on the Coyote stage, craft and art workshops, music classes, stories, a square dance, a nest for nursing and feeding, and a program for teens.',
    Wellness: 'Yoga in a barn at 7:30 in the morning, a sound bath, a massage, a tea ceremony or a reading, and a cedar shower to finish. It is spread across five neighborhoods, all weekend.',
    Food: 'Farm-table plates, food trucks, a bakery and cafe, and food booths all weekend, plus the Curation dinners that pair a chef with an artist.',
    Drinks: 'Beer, cider, wine and spirits, and for everyone else hop water, kombucha, tea, coffee and alcohol-free beer and spirits, poured at bars across six neighborhoods.',
    Craft: 'Makers selling what they make by hand, vintage dealers and a photo booth, in the Market and the Paddock.',
    Literary: 'Poets, authors and storytellers, reading in the Woods and at the Windmill.'
  };
  function gEd(e) { return ((M0W.guideEd || {})[e]) || GED[e] || ''; }
  function gHeroRun() {   /* the standard crossfade: one photo at a time, its caption with it; still for reduced motion */
    if (!M) return; clearInterval(M._gxT); var cv = $('.pkpl-gcov.pkpl-gxf', M.el); if (!cv || calm()) return; var im = $$('img.pkpl-gxi', cv); if (im.length < 2) return;
    M._gxT = setInterval(function () { if (!cv.isConnected) { clearInterval(M._gxT); return; } var i = im.findIndex(function (x) { return x.classList.contains('on'); }), j = (i + 1) % im.length; im[i].classList.remove('on'); im[j].classList.add('on'); var cc = $('.pkpl-gcc', cv); if (cc) cc.textContent = im[j].getAttribute('data-c') || ''; }, 5200); }
  function holdY(ps, y) {   /* Dec 3 (Zale): picking a kind or a view never moves the screen */
    if (!ps) return; var sp = ps.querySelector(':scope > .pkpl-gpad'); if (!sp) { sp = document.createElement('div'); sp.className = 'pkpl-gpad'; sp.setAttribute('aria-hidden', 'true'); ps.appendChild(sp); } sp.style.height = '0px'; var need = y + ps.clientHeight - ps.scrollHeight; if (need > 0) sp.style.height = need + 'px'; ps.scrollTop = y; }
  function titleDraw() {
    var t = $('.pkpl-title', M.el); if (!t) return;

    var bk = $('.pkpl-bk0', t); if (!bk) { bk = document.createElement('button'); bk.type = 'button'; bk.className = 'pkpl-bk0'; bk.setAttribute('data-pl', 'allxp'); bk.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg><span>All experiences</span>'; t.insertBefore(bk, t.firstChild); }   /* Nov 20 (Zale): a way back above the experience's title, to the first screen with every experience */
    bk.hidden = !M.xp;
    var d = $('.pkpl-d', t);   /* desktop: the experience big, then "at" and the year's logo as the word Pickathon (Zale, Nov 19) */
    if (M.xp) d.innerHTML = '<span class="pkpl-xi">' + xpIcon(M.xp) + '</span><span class="pkpl-xt">' + XN(M.xp) + ' at Pickathon</span>';   /* the experience's icon as a graphic, same plate as the picked button (Zale, Nov 19) */
    else d.textContent = 'Summer camp for your soul';
    t.classList.toggle('pkpl-tx', !!M.xp);
    var bg = $('.pkpl-tbg', t); if (!bg) { bg = document.createElement('div'); bg.className = 'pkpl-tbg'; bg.setAttribute('aria-hidden', 'true'); t.insertBefore(bg, t.firstChild); }   /* desktop: the experience's hero photo behind the column, under a dark wash (Zale, Nov 19) */
    var hp = null; if (M.xp) { var L0 = litSet(), pk = M.xp === 'Architecture' ? 'cherryhill' : L0[0]; for (var i = 0; !hp && i < L0.length + 1; i++) { var cand = i === 0 ? pk : L0[i - 1]; if (cand) hp = (M.xp === 'Architecture' ? xpPhotos('Architecture', cand) : (((XM.xp || {})[M.xp] || {})[cand] || []).map(function (z) { return { i: z.f, p: z.p }; }).concat(xpPhotos(M.xp, cand)))[0] || null; } }
    if (hp) { var bu = 'url("' + hp.i + '")', bp = hp.p, pre = new Image(); bg._want = bu; pre.onload = pre.onerror = function () { if (bg._want === bu) { bg.style.backgroundImage = bu; bg.style.backgroundPosition = bp; } }; pre.src = hp.i; if (pre.complete) pre.onload(); } else { bg._want = ''; bg.style.backgroundImage = 'none'; }   /* Nov 20: the new hero photo is loaded before it replaces the old one, so no black gap between experiences */ t.classList.toggle('pkpl-hasbg', !!hp);
    $('.pkpl-l', t).textContent = M.xp ? ((XH.XPD[M.xp] || '') + (XFW[M.xp] ? ' ' + XFW[M.xp] : '')) : (wide() ? 'Pick an experience above, then a place' : 'Pick an experience below, then tap a place that lights up');
    var v2 = V2 && wide(); document.body.classList.toggle('pkpl-v2', v2); document.body.classList.toggle('pkpl-v2g', v2 && V2G === 'strong');
    if (v2) {   /* MOCK: experiences live in the left column, pinned; the words and places scroll under them */
      var g2 = $('.pkpl-g2', t), bd = $('.pkpl-body', t);
      if (!g2) { g2 = document.createElement('div'); g2.className = 'pkpl-g2'; g2.setAttribute('role', 'toolbar'); g2.setAttribute('aria-label', 'Experiences'); g2.innerHTML = XO.map(function (e) { return '<button type="button" class="pkpl-xe" data-xp="' + e + '" aria-pressed="false">' + xpIcon(e) + '<span>' + XN(e) + '</span></button>'; }).join('');
        bd = document.createElement('div'); bd.className = 'pkpl-body'; ['.pkpl-k', '.pkpl-d', '.pkpl-l', '.pkpl-ab', '.pkpl-pl'].forEach(function (q) { var n = $(q, t); if (n) bd.appendChild(n); }); t.appendChild(g2); t.appendChild(bd); }
      var plx = $('.pkpl-pl', bd), abx = $('.pkpl-ab', bd), pd = $('.pkpl-pd', bd);
      if (!pd) { pd = document.createElement('p'); pd.className = 'pkpl-pd'; bd.insertBefore(pd, plx); if (abx) bd.appendChild(abx);
        var hv = 0; bd.addEventListener('mouseover', function (e) { var r = e.target.closest('.pkpl-pr[data-hp]'); if (!r) return; var k = r.getAttribute('data-hp'), h = data().hoods[k]; if (bd._hk === k) return; bd._hk = k;
          pd.innerHTML = '<b>' + esc(h.n) + '</b> ' + esc(M.xp ? xpLine(M.xp, k) : (hookOf(h) || h.d || '')); pd.classList.add('on'); $$('.pkpl-pr', bd).forEach(function (x) { x.classList.toggle('pkpl-hot', x === r); }); M.hot = k; lit(); clearTimeout(hv); if (0) hv = setTimeout(function () {   /* Zale, Nov 22: hover only lights the place; the map moves on a click, never on a hover */ var rg = clear(), b = box(k), cx = M.tx + (b[0] + b[2]) / 2 * M.s, cy = M.ty + (b[1] + b[3]) / 2 * M.s; if (cx < rg.x + 40 || cx > rg.x + rg.w - 40 || cy < rg.y + 40 || cy > rg.y + rg.h - 40) { M.free = true; animTo([M.s, rg.x + rg.w / 2 - (b[0] + b[2]) / 2 * M.s, rg.y + rg.h / 2 - (b[1] + b[3]) / 2 * M.s], 520); } }, 160);   /* round 2: pointing lights the place where it is; the map only slides if it's off screen, never zooms */ }); }
      if (M.xp === 'Architecture') { var l2 = $('.pkpl-l', t); if (l2) l2.textContent = (XH.XPD.Architecture || '').split('. ')[0].replace(/\.?$/, '.') + (XFW.Architecture ? ' ' + XFW.Architecture : ''); }   /* MOCK: Architecture kept short (Zale, Nov 21); final words are Copy's */
      if (bd._xp !== M.xp) { bd._hk = null; pd.classList.remove('on'); pd.textContent = ''; if (!M.xp) M.s0 = null; }
      var pc = $('.pkpl-pc', bd); if (!pc) { pc = document.createElement('p'); pc.className = 'pkpl-pc'; bd.insertBefore(pc, pd); } var nL = M.xp ? litSet().length : 0; pc.textContent = M.xp ? 'In ' + nL + (nL === 1 ? ' neighborhood' : ' neighborhoods') : ''; pc.hidden = !M.xp;
      if (!$('.pkpl-gk', t)) { var gk = document.createElement('div'); gk.className = 'pkpl-gk'; gk.innerHTML = '<h2 class="pkpl-hook1">' + esc(M0W.arrival || 'Wander a city of neighborhoods in the forest, here for one weekend.') + '</h2><p class="pkpl-ask">' + esc(M0W.ask || 'What do you want to do?') + '</p>';   /* Zale, Nov 22 18:40 and 19:25: the hook leads on every size; the question is a small label right on the buttons; no counts */   /* Zale, Nov 21: the headline is about the experience; Copy polishes */ t.insertBefore(gk, g2); }
      pc.innerHTML = M.xp ? '<span class="pkpl-pci">' + xpIcon(M.xp) + '</span><b>' + XN(M.xp) + '</b><span class="pkpl-pcn">' + nL + (nL === 1 ? ' neighborhood' : ' neighborhoods') + '</span>' : ''; pc.hidden = !M.xp;
      bd._sum = M.xp ? (XH.XPD[M.xp] || '').split(/(?<=[.!?])\s/)[0] : '';   /* arrival: the hook above says it; pointing at a place still shows its line here */
      if (!bd._hk) pd.textContent = bd._sum; var abm = $('.pkpl-ab', bd), plm = $('.pkpl-pl', bd); if (abm && plm && plm.nextSibling !== abm) plm.after(abm);   /* Zale, Nov 22: Build with Pickathon closes the Architecture panel, after the places */
      if (!bd._lv) { bd._lv = 1; bd.addEventListener('mouseleave', function () { bd._hk = null; $$('.pkpl-pr', bd).forEach(function (x) { x.classList.remove('pkpl-hot'); }); pd.classList.remove('on'); pd.textContent = bd._sum; M.hot = null; lit(); }); }
      $$('.pkpl-xe', g2).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-xp') === M.xp ? 'true' : 'false'); });
      bk.hidden = true;
      if (!M.xp) $('.pkpl-l', t).textContent = XO.length + ' experiences across ' + ids().length + ' neighborhoods. Pick one and the map lights up.';
      if (bd._xp !== M.xp) { var px = bd._xp; bd._xp = M.xp; bd.scrollTop = 0; M.hot = null; bd.classList.remove('pkpl-rise', 'pkpl-xf'); void bd.offsetWidth; if (px !== undefined && !calm()) bd.classList.add('pkpl-xf'); }   /* MOCK: the list reorders between experiences, so it fades instead of jumping */
      var more = function () { bd.classList.toggle('pkpl-more', bd.scrollHeight - bd.scrollTop > bd.clientHeight + 4); }; if (!bd._on) { bd._on = 1; bd.addEventListener('scroll', more); } setTimeout(more, 0);
    }
    var v2p = V2 && (!wide() || PANEL); document.body.classList.toggle('pkpl-v2p', v2p);
    if (v2p) {   /* phone and upright tablet (Zale, Nov 22 'work on all form factors'): map on top, the swipe row of experiences, then the same words and places as the desktop column, in a sheet that pulls up to full and folds to the row */
      var ps = $('.pkpl-ps', M.el); if (!ps) { ps = document.createElement('div'); ps.className = 'pkpl-ps'; M.el.appendChild(ps); var hd = document.createElement('div'); hd.className = 'pkpl-psh2'; hd.innerHTML = '<button type="button" class="pkpl-psg" aria-label="Show more"><i></i></button><div class="pkpl-psht"></div>'; M.el.appendChild(hd); var qq = document.createElement('div'); qq.className = 'pkpl-psq'; qq.textContent = 'What do you want to experience?'; M.el.appendChild(qq); psTouch(); }
      var Lp = M.xp ? litSet() : [], D3 = data().hoods, tile = function (k, line) { return '<button type="button" class="pkpl-pr' + (line ? ' pkpl-prp' : '') + '" data-hp="' + k + '">' + (line ? pic(M.xp, k) : '<img src="' + esc(emb(k)) + '" alt="">') + '<span><b>' + esc(D3[k].n) + '</b>' + (line ? (rowNames(M.xp, k) ? '<small class="pkpl-cns">' + rowNames(M.xp, k) + '</small>' : '<small>' + esc(line) + '</small>') : '') + '</span></button>'; };
      var sum = M.xp === 'Architecture' ? (XH.XPD.Architecture || '').split('. ')[0].replace(/\.?$/, '.') : M.xp ? (XH.XPD[M.xp] || '').split(/(?<=[.!?])\s/)[0] : '';
      var XGX = '<button type="button" class="pkpl-gx" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      var amC = (M.amen && !M.xp) ? amenHoods() : null, amL = amC ? Object.keys(amC) : [];
      var bigPic = function (e, k) { var c = (cardsOf(e, k) || [])[0]; var z = c && c.i ? { i: c.i, p: c.p } : xpPhotos(e, k)[0]; return z || null; };
      if (M.xp) {   /* Zale, Nov 28: an open guide, Apple Maps style: cover photo, name, X; then its places as a two-column photo grid */
        var KD0 = kindOn(M.xp) ? xpKinds(M.xp) : [], HS = gHero(M.xp, Lp, KD0), ed = gEd(M.xp);
        var covHTML = '<div class="pkpl-gcov' + (HS.length > 1 ? ' pkpl-gxf' : '') + '" data-gk="' + esc(M.xp + '|' + HS.length) + '">' + HS.map(function (z, j) { return '<img class="pkpl-gxi' + (j ? '' : ' on') + '" src="' + esc(z.i) + '" alt="" decoding="async"' + (j > 1 ? ' loading="lazy"' : '') + ' data-c="' + esc(z.c) + '" style="object-position:' + esc(z.p || '50% 50%') + '">'; }).join('') + '<span class="pkpl-gct"><small>' + esc(M0W.guideWord || 'Guide') + ' \u00b7 ' + Lp.length + (Lp.length === 1 ? ' neighborhood' : ' neighborhoods') + '</small><b>' + XN(M.xp) + '</b>' + (ed ? '' : '<span class="pkpl-gcd">' + esc(sum) + '</span>') + (HS.length && HS[0].c ? '<em class="pkpl-gcc" aria-live="off">' + esc(HS[0].c) + '</em>' : '') + '</span></div>' + (ed ? '<p class="pkpl-ged">' + esc(ed) + '</p>' : '');   /* Dec 3 (Zale): crossfading photos with their place or kind; an editorial paragraph replaces the bullets */ $('.pkpl-psht', M.el).innerHTML = M.subj ? '<div class="pkpl-ght2 pkpl-ght3"><button type="button" class="pkpl-sjb" data-sbk="1" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span class="pkpl-gst"><small>' + esc(XN(M.xp)) + ' \u00b7 <span class="pkpl-gyw">Pickathon </span>2026</small><b>' + esc((((data().artists || {})[M.subj]) || {}).n || M.subj) + '</b></span></div>' : '<div class="pkpl-ght2"><b>' + XN(M.xp) + ' ' + esc(M0W.guideWord || 'guide') + '</b><i><span class="pkpl-gyw">Pickathon </span>' + esc(((M0W.farmKick || '').match(/20\d\d/) || [''])[0]) + '</i>' + hStar('guide:' + M.xp, XN(M.xp) + ' guide') + XGX + '</div>';   /* Dec 2 (Zale): the drag bar always says where you are */ requestAnimationFrame(fitCov);   /* Zale, Dec 1: the cover scrolls away with the guide; only the X stays */
        var KD = GNOKIND[M.xp] ? [] : KD0, Lp0 = xpPlaces(M.xp).length, KS = M.xk && KD.filter(function (z) { return z.n === M.xk; })[0];
        var kdOf = function (z) { var tp = z.top || []; return ((M0W.kindDesc || {})[M.xp] || {})[z.n] || (KDESC[M.xp] || {})[z.n] || (tp.length ? (tp.length > 2 ? tp.slice(0, 2).join(', ') + ' and more' : tp.join(' and ')) : ''); };
        var kmHTML = KD.length > 1 ? '<p class="pkpl-gh pkpl-kmh">' + esc((M0W.kindHead || {})[M.xp] || { Food: 'What are you hungry for?', Drinks: 'What are you drinking?', Craft: 'What are you looking for?', Literary: 'What sounds good?', Architecture: 'What do you want to see?' }[M.xp] || 'What do you want to do?') + '</p><div class="pkpl-ksw pkpl-k45w"><div class="pkpl-kst2 pkpl-k45" role="group" aria-label="Kinds of ' + esc(XN(M.xp)) + '">' + KD.map(function (z) { var k0 = Object.keys(z.at)[0], c0 = z.at[k0] || {}, im = c0.i || c0._f, d = kdOf(z); return '<button type="button" class="pkpl-k4' + (KS === z ? ' on' : '') + '" data-xk="' + esc(z.n) + '" aria-pressed="' + (KS === z) + '">' + (im ? '<img src="' + esc(im) + '" alt="" loading="lazy" decoding="async" style="object-position:' + esc(c0.p || '50% 50%') + '">' : '<i class="pkpl-lu0" aria-hidden="true"></i>') + '<span><b>' + esc(z.n) + '</b>' + (d ? '<small>' + esc(d) + '</small>' : '') + '</span>' + (KS === z ? '<em class="pkpl-k4x" aria-hidden="true">\u2715</em>' : '') + '</button>'; }).join('') + '</div></div>' : '';   /* Dec 3 (Zale): the kinds are 4:5 tiles in a swipe row, each with its own line; tap filters, tap again shows everything; no box of text under them */   /* Dec 2 (Zale): the kinds are the guide's first filter: a short swipe row; the picked kind's description always opens in one spot under it; everything below narrows to it */
        var xk0 = M.xk; M.xk = ''; var hasGS = gsRows(M.xp).length > 0, hasLU = luList(M.xp).length > 0; M.xk = xk0; if ((M.gv === 'sched' && !hasGS) || (M.gv === 'lineup' && !hasLU)) M.gv = '';
        var TBI = { '': '<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>', lineup: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>', sched: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>' };   /* Dec 2 (Zale): Places, Lineup, Schedule with a pin, a mic and a clock */
        var tb = function (v, n) { return '<button type="button" role="tab" data-gv="' + v + '" aria-selected="' + ((M.gv || '') === v) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + TBI[v] + '</svg>' + n + '</button>'; };
        var gbar = '<div class="pkpl-gbar"><small>' + esc(M0W.guideWord || 'Guide') + '</small><b>' + XN(M.xp) + '</b>' + (M.xk && kindOn(M.xp) ? '<span>\u00b7</span><button type="button" class="pkpl-gbk" data-xk="" aria-label="Clear ' + esc(M.xk) + '">' + esc(M.xk) + ' \u2715</button>' : '') + '</div>';   /* Dec 2 (Zale): a pinned title says where you are: the Farm, a guide, or a neighborhood */
        var tabHTML = (hasGS || hasLU) ? '<div class="pkpl-gtab" role="tablist" aria-label="View">' + tb('', 'Places') + (hasLU ? tb('lineup', 'Lineup') : '') + (hasGS ? tb('sched', 'Schedule') : '') + '</div>' : '';
        if (M.subj) { ps.innerHTML = subjHTML(M.subj); } else
        if (M.gv === 'sched' || M.gv === 'lineup') { ps.innerHTML = covHTML + kmHTML + tabHTML + (M.gv === 'sched' ? gsHTML(M.xp) : luHTML(M.xp)); } else
        ps.innerHTML = covHTML + kmHTML + tabHTML + '<h3 class="pkpl-gtt">' + (KS ? esc(KS.n) : 'Places') + ' <small>' + Lp.length + '</small></h3><div class="pkpl-ksw pkpl-k45w"><div class="pkpl-kst2 pkpl-k45 pkpl-p45' + (Lp.length === 1 ? ' pkpl-p1' : '') + '" role="group" aria-label="Places">' + Lp.map(function (k) { var z = (KS && KS.at[k] && KS.at[k].i) ? { i: KS.at[k].i, p: KS.at[k].p } : bigPic(M.xp, k), d = (KS && KS.at[k] ? KS.at[k].t : xpLine(M.xp, k)) || ''; var bl = ((M0W.placeLine || {})[M.xp] || {})[k] || ((XH.XPB || {})[M.xp] || {})[k] || '', alt = Lp.length === 1 ? HS.map(function (h) { return h.i; }).concat(xpPhotos(M.xp, k).map(function (h) { return h.i; })).filter(function (u) { return !z || u !== z.i; }).join('|') : ''; return '<button type="button" class="pkpl-k4 pkpl-p4" data-hp="' + k + '">' + (z ? '<img src="' + esc(z.i) + '" alt="" loading="lazy" decoding="async"' + (alt ? ' data-alt="' + esc(alt) + '"' : '') + ' style="object-position:' + esc(z.p || '50% 50%') + '">' : '<i class="pkpl-lu0" aria-hidden="true"></i>') + '<img class="pkpl-p4e" src="' + esc(emb(k)) + '" alt=""><span><b>' + esc(D3[k].n) + '</b>' + (d ? '<em>' + esc(d) + '</em>' : '') + (bl && bl !== d ? '<small>' + esc(bl) + '</small>' : '') + '</span></button>'; }).join('') + '</div></div>'
          + (M.xp === 'Architecture' ? '<div class="pkpl-psab"><button type="button" class="pk-cta sec pkpl-abb" data-go="build">Build with Pickathon</button></div>' : '');
        $$('.pkpl-p1 img[data-alt]', ps).forEach(function (im) { var L = im.getAttribute('data-alt').split('|').filter(Boolean), chk = function () { if (im.naturalWidth && im.naturalWidth < im.naturalHeight * 1.15 && L.length) { im.style.objectPosition = '50% 50%'; im.src = L.shift(); } }; im.addEventListener('load', chk); if (im.complete) chk(); });   /* Dec 3: one wide place card wants a wide photo; a tall one would be blown up */
        var gcN = $('.pkpl-gcov', ps); if (gcN) { if (M._gcov && M._gcov !== gcN && M._gcov.getAttribute('data-gk') === gcN.getAttribute('data-gk')) gcN.replaceWith(M._gcov); else M._gcov = gcN; setTimeout(gHeroRun, 0); }   /* Dec 3: the crossfade carries on through a kind or view switch instead of restarting */   /* Zale, Nov 22: Build with Pickathon closes the list on every size */
      } else if (amC) {   /* an amenity picked from the chips or Find: where it is */
        $('.pkpl-psht', M.el).innerHTML = '<div class="pkpl-gh2"><span class="pkpl-pci">' + amGlyph(M.amen) + '</span><span class="pkpl-ght"><b>' + esc((AMEN[M.amen] || [M.amen])[0]) + '</b><small>' + amL.length + (amL.length === 1 ? ' neighborhood' : ' neighborhoods') + '</small></span>' + XGX + '</div>';
        ps.innerHTML = '<div class="pkpl-psls">' + amL.map(function (k) { return tile(k, amC[k] + (amC[k] === 1 ? ' here' : ' here')); }).join('') + '</div>';
      } else {   /* Zale, Nov 28: search, amenity chips, Guides as cover cards, then Places by kind */
        $('.pkpl-psht', M.el).innerHTML = '<button type="button" class="pkpl-srch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><span>' + esc(M0W.search || 'Search places, coffee, water') + '</span></button>';
        var AMC = [['restroom', 'Restrooms'], ['water', 'Water'], ['food', 'Food'], ['coffee', 'Coffee'], ['medical', 'First aid']];
        var grp = [['stage', M0W.kindStage || 'Stage neighborhoods', M0W.subStage || 'Where the bands play, each stage its own sound.'], ['around', M0W.kindHang || 'Hangout neighborhoods', M0W.subHang || 'Coffee, crafts, a massage, a long lunch.'], ['camp', M0W.kindCamp || 'Camping neighborhoods', M0W.subCamp || 'Where you sleep, a short walk from it all.']];   /* Zale, Dec 1: one quiet line under each section (draft words, Copy Review to polish) */
        var SUBL = function (t) { return t ? '<p class="pkpl-gsub">' + esc(t) + '</p>' : ''; };
        var inHTML = '<div class="pkpl-fin"><p class="pkpl-fink">' + esc(M0W.farmKick || 'The Farm \u00b7 Aug 5 to 8, 2027') + '</p><h2>' + esc(M0W.farmHead || 'Built by hand, and new every summer.') + '</h2><p class="pkpl-finl">' + esc(M0W.farmLine || 'Each neighborhood keeps its own hours and its own mood. Start with what you love, or just wander.') + '</p></div>';   /* Zale, Dec 1 (option A): the Farm's own orientation, never Home's summer-camp lines */
        var amHTML = '<p class="pkpl-gh">' + esc(M0W.amenities || 'On the farm') + '</p>' + SUBL(M0W.subAmen || 'Water, restrooms, food and first aid.') + '<div class="pkpl-amc">' + AMC.map(function (a) { return '<button type="button" data-amen="' + a[0] + '">' + amGlyph(a[0]) + '<span>' + esc(a[1]) + '</span></button>'; }).join('') + '</div>';
        var gdHTML = '<p class="pkpl-gh">' + esc(M0W.guides || 'Guides') + '</p>' + SUBL(M0W.subGuides || 'Start with what you love.') + '<div class="pkpl-gds">' + XO.map(function (x) { var hp = xpHero(x); return '<button type="button" class="pkpl-gd" data-xp="' + x + '">' + (hp ? '<img src="' + esc(hp.i) + '" alt=""' + (wide() ? '' : ' loading="lazy"') + ' decoding="async" style="object-position:' + esc(hp.p || '50% 50%') + '">' : '') + '<span class="pkpl-gdn' + (String(x).length > 9 ? ' pkpl-gdl' : '') + '">' + XN(x) + '</span></button>'; }).join('') + '</div>';
        var plHTML = grp.map(function (g) { var ks = ids().filter(function (k) { return (D3[k].k || 'around') === g[0]; }); return ks.length ? '<p class="pkpl-gh">' + esc(g[1]) + '</p>' + SUBL(g[2]) + '<div class="pkpl-plr" role="group">' + ks.map(function (k) { return '<button type="button" class="pkpl-plc" data-hp="' + k + '"><img src="' + esc(emb(k)) + '" alt=""><span>' + esc(D3[k].n) + '</span></button>'; }).join('') + '</div>' : ''; }).join('');
        var fest = (site().season || 'off') === 'fest';   /* Zale, Nov 28 15:04: before the festival people browse (Guides, Places, amenities lower); during it they need restrooms, water and food first, then Places, then Guides */
        ps.innerHTML = inHTML + (fest ? amHTML + plHTML + gdHTML : gdHTML + plHTML + amHTML) + (M0W.themeClosing ? '<p class="pkpl-finl pkpl-fcl">' + esc(M0W.themeClosing) + '</p>' : '');
      }
      if (!ps._hb) { ps._hb = 1; ps.addEventListener('scroll', function () { var h9 = $('.pkpl-psh2', M.el); if (h9) h9.classList.toggle('pkpl-hard', ps.scrollTop > 6); }, { passive: true }); }   /* Dec 2 (Zale): soft over the photo, harder once things slide under it */
      var psKey = (M.xp || '') + '|' + (M.amen || '') + '|' + (M.xk || '') + '|' + (M.gv || '') + (M.gd || '') + (M.gp || '') + (M.gpk || '') + (M.ghl || '') + (M.ggs || []).join(',') + (M.gps || []).join(',') + '|' + (M.subj || ''); var kOnly = ps._xp && (ps._xp === 'x' || ps._xp.split('|').slice(0, 2).join('|') === psKey.split('|').slice(0, 2).join('|')); if (kOnly) ps._xp = psKey; if (ps._xp !== psKey) { var px2 = ps._xp; ps._xp = psKey; ps.scrollTop = 0; M.ps = MINI ? 0 : (M.ps == null ? 1 : M.ps);   /* Zale, Nov 28: picking a guide keeps the sheet at the height you left it; first arrival opens at half */   /* Zale, Nov 22: a new experience always opens half, so the map shows it lit */ ps.classList.remove('pkpl-xf'); void ps.offsetWidth; if (px2 !== undefined && !calm()) ps.classList.add('pkpl-xf'); var xr = $('.pkpl-xb', M.el), xs = M.xp && xr && $('.pkpl-xe[data-xp="' + M.xp + '"]', xr); if (xs) { var cx = xs.offsetLeft + xs.offsetWidth / 2 - xr.clientWidth / 2; if (xs.offsetLeft < xr.scrollLeft + 8 || xs.offsetLeft + xs.offsetWidth > xr.scrollLeft + xr.clientWidth - 8) xr.scrollTo({ left: Math.max(0, cx), behavior: calm() ? 'auto' : 'smooth' }); } }   /* the picked button is never half off the edge (Site Build, Nov 22) */
      var qq2 = $('.pkpl-psq', M.el); if (qq2) { qq2.classList.toggle('pkpl-psq0', !!M.xp); qq2.textContent = M.xp ? '' : (M0W.ask || 'What do you want to do?'); }   /* the question line is dropped: arrival's title asks it, and after a pick the pressed button answers it */
      var fb = $('.pkpl-fb', M.el); if (!fb) { fb = document.createElement('div'); fb.className = 'pkpl-fb'; fb.innerHTML = '<button type="button" class="pkpl-fbb pkpl-fbh" data-fb="home" aria-label="Pickathon home"><img src="logo27-gold.png" alt=""></button><button type="button" class="pkpl-fbb" data-fb="back" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><span class="pkpl-fbr"><button type="button" class="pkpl-fbb" data-fb="tix" aria-label="Tickets"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg></button><button type="button" class="pkpl-fbb" data-fb="listen" aria-label="Listen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg></button></span>'; M.el.appendChild(fb);   /* Zale, Nov 28 09:44: on the phone map the header gives way to round buttons over the map, Apple Maps style: back at upper left, Listen at upper right (the star joins later); the sheet's search is the only search */
        fb.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('[data-fb]'); if (!b) return; var hb = b.getAttribute('data-fb') === 'back' ? document.querySelector('header button[aria-label="Back"]') : document.querySelector('header .pk-lsn-b'); var fk = b.getAttribute('data-fb'); if (fk === 'home') { go('home'); return; } if (fk === 'tix') { go('tickets'); return; } if (fk !== 'back') { if (hb) hb.click(); return; } leaveFarm(); }); }   /* Nov 28 (spec: the X steps back one layer, the round back leaves the Farm) */
      fbState(fb);
      psHover(); psPlace(); var xr3 = $('.pkpl-xb', M.el); if (xr3 && !xr3._end) { xr3._end = 1; xr3.addEventListener('scroll', xbEnd, { passive: true }); } setTimeout(xbEnd, 400);
    } else { var ps0 = $('.pkpl-ps', M.el); if (ps0) ps0.style.height = ''; var xb0 = $('.pkpl-xb', M.el); if (xb0) xb0.style.bottom = ''; }
    var ab = $('.pkpl-ab', t);   /* Architecture: what it is and how to build with us (Zale, Nov 19: it's how sponsors find us) */
    if (ab) ab.innerHTML = M.xp === 'Architecture' ? '<p>Every summer we build a small city in the forest. Each neighborhood is designed and built new with architects, students, builders and makers, and when the festival ends the structures move on to permanent homes in the community. Two of our builds have won AIA awards.</p><button type="button" class="pk-cta sec pkpl-abb" data-go="build">Build with Pickathon</button>' : '';
    var pl = $('.pkpl-pl', t), L = M.xp ? litSet() : [];   /* desktop: where this experience happens; a row opens the place (Zale, Nov 19) */
    if (pl && v2 && !M.xp && !M.amen) {   /* MOCK round 5: before a pick, every neighborhood is a way in */
      var G = [['stage', 'Stages'], ['around', 'Hangouts'], ['camp', 'Camping']], D2 = data().hoods;
      pl.className = 'pkpl-pl pkpl-cols pkpl-c3'; t.classList.add('pkpl-long');
      pl.innerHTML = G.map(function (g) { var ks = ids().filter(function (k) { return (D2[k].k || 'around') === g[0]; }); return ks.length ? '<p class="pkpl-gh">' + g[1] + '</p>' + ks.map(function (k) { return '<button type="button" class="pkpl-pr" data-hp="' + k + '"><img src="' + esc(emb(k)) + '" alt=""><span><b>' + esc(D2[k].n) + '</b></span></button>'; }).join('') : ''; }).join('');
      return;
    }
    if (pl && !M.xp && !M.amen) { pl.innerHTML = '<div class="pkpl-pg">' + XO.map(function (e) { return '<button type="button" class="pkpl-xe" data-xp="' + e + '">' + xpIcon(e) + '<span>' + XN(e) + '</span></button>'; }).join('') + '</div>'; return; }   /* arrival: choose your adventure right under the title */
    if (pl) pl.innerHTML = L.length ? L.map(function (k) { var h = data().hoods[k]; return '<button type="button" class="pkpl-pr" data-hp="' + k + '"><img src="' + esc(emb(k)) + '" alt=""><span><b>' + esc(h.n) + '</b>' + (rowNames(M.xp, k) ? '<small class="pkpl-cns">' + rowNames(M.xp, k) + '</small>' : '<small>' + esc(xpLine(M.xp, k)) + '</small>') + '</span></button>'; }).join('') : '';
    if (v2 && pl) { pl.classList.remove('pkpl-cmp'); pl.classList.add('pkpl-cols'); pl.classList.remove('pkpl-c1'); pl.classList.toggle('pkpl-c3', false); t.classList.add('pkpl-long'); fitList(pl, t, L.length); }
    if (v2) { if (pl) pl.classList.remove('pkpl-many'); t.classList.remove('pkpl-tight', 'pkpl-tight2', 'pkpl-tight3', 'pkpl-tight4', 'pkpl-tight5', 'pkpl-tight6'); return; }
    if (pl && wide()) { pl.classList.remove('pkpl-many'); t.classList.remove('pkpl-tight', 'pkpl-tight2', 'pkpl-tight3', 'pkpl-tight4', 'pkpl-tight5', 'pkpl-tight6'); var over = function () { return t.scrollHeight > t.clientHeight + 2; };   /* fit without scrolling: full rows, then a compact grid, then a tighter title (Zale, Nov 19) */
      if (over()) t.classList.add('pkpl-tight'); if (L.length && over()) pl.classList.add('pkpl-many'); if (over()) t.classList.add('pkpl-tight2'); if (over()) t.classList.add('pkpl-tight3'); if (over()) t.classList.add('pkpl-tight4'); if (over()) t.classList.add('pkpl-tight5'); if (over()) t.classList.add('pkpl-tight6'); }
  }
  function xpLabels() {
    nmDraw(); var box = $('.pkpl-xls', M.el); if (!box) return; var C = (!M.cur && M.amen) ? amenHoods() : null, L = C ? Object.keys(C) : (!M.cur && M.xp) ? litSet() : [];
    box.innerHTML = L.map(function (k) { return '<span class="pkpl-xl" data-h="' + k + '">' + esc(data().hoods[k].n) + (C && C[k] ? ' · ' + C[k] : '') + '</span>'; }).join(''); xlPlace();
  }
  function nmDraw() {   /* the map's own lettering, crisp, for the lit places (Zale, Nov 19: no added tags) */
    var C = (!M.cur && M.amen) ? amenHoods() : null, L = curGroup() || (M.cur ? [M.cur] : C ? Object.keys(C) : M.xp ? litSet() : []);   /* Nov 22: the place you're on gets the same crisp lettering as lit places */
    $$('.pkpl-nms path', M.svg).forEach(function (p) { var k = p.getAttribute('data-h'), on = L.indexOf(k) >= 0, nb = (NB || {})[k]; p.classList.toggle('on', on); p.classList.toggle('dim', !on && L.length > 0); if (!on) p.removeAttribute('transform');   /* Zale, Nov 22: the other places' names stay readable over the veil */
      if (on && nb) { var cx = (nb[0] + nb[2]) / 2, cy = (nb[1] + nb[3]) / 2, f = Math.max(1, Math.min(1.6, 12 / ((nb[3] - nb[1]) * M.s))); p.setAttribute('transform', 'translate(' + cx + ' ' + cy + ') scale(' + f.toFixed(2) + ') translate(' + (-cx) + ' ' + (-cy) + ')'); } });
  }
  function xlPlace() { if (M.svg) nmDraw();
    var els = $$('.pkpl-xl', M.el); if (!els.length) return;
    var P = els.map(function (el) { var k = el.getAttribute('data-h'), nb = (NB || {})[k], p = nb ? [(nb[0] + nb[2]) / 2, (nb[1] + nb[3]) / 2] : pt(k); if (nb) el.style.fontSize = Math.max(9, Math.min(14, (nb[3] - nb[1]) * M.s * 0.9)) + 'px'; return { el: el, x: M.tx + p[0] * M.s, y: M.ty + p[1] * M.s, w: el.offsetWidth || 90 }; }).sort(function (a, b) { return a.y - b.y; });
    P.forEach(function (a, i) { for (var j = 0; j < i; j++) { var b = P[j]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 6 && Math.abs(a.y - b.y) < 17) a.y = b.y + 17; } a.x = Math.max(a.w / 2 + 6, Math.min(M.vw - a.w / 2 - 6, a.x)); a.el.style.transform = 'translate(' + Math.round(a.x) + 'px,' + Math.round(a.y) + 'px) translate(-50%,-50%)'; a.el.hidden = a.y < 0 || a.y > M.vh; });
  }
  function fitLit() {
    var L = M.amen ? Object.keys(amenHoods()) : litSet(); if (!L.length) { home(); return; }
    if (L.length > 1 && L.indexOf('curation') >= 0) L = L.filter(function (k) { return k !== 'curation'; });   /* Zale, Nov 22: Curation sits off the farm in its own box; framing on it zooms the farm out to nothing. Its box and edge tag show it */
    if (V2 && wide() && L.length <= 3) { var rgS = clear(), fS = fitBox(union(L), rgS, 36); var vS = v2Fit(fitBox(union(L), rgS, 36, Math.min(fS[0], startView()[0] * 2)), L); M.s0 = vS[0]; M.free = true; animTo(vS, 560); return; }   /* Nov 21: one to three places never zoom closer than twice the overview (Family) */
    if (V2 && wide() && L.length > 3 && !/[?&]z=0/.test(location.search)) {   /* MOCK: fill the screen: frame the heart of this experience, the far places sit off the edge and a drag or a row brings them in */
      var reg = clear(), s0 = fitBox(union(L), reg, 18)[0], K = L.slice(), up = L.filter(function (k) { return (box(k)[1] + box(k)[3]) / 2 < 2900; }), min = Math.ceil(L.length * 0.6);
      if (up.length >= 2 && up.length < L.length) { K = up; min = K.length;
        var cyOf = function (k) { var bb = box(k); return (bb[1] + bb[3]) / 2; }, far = null, fd = 0;
        K.forEach(function (k) { var rest = K.filter(function (j) { return j !== k; }), ys = rest.map(cyOf), lo = Math.min.apply(0, ys), hi = Math.max.apply(0, ys), y = cyOf(k), dd = y < lo ? lo - y : y > hi ? y - hi : 0; if (dd > fd) { fd = dd; far = k; } });
        if (far && fd > 600 && K.length > 2) K = K.filter(function (j) { return j !== far; }); min = K.length; }   /* one place far above or below the rest (the Woods for Music) comes in when pointed at; places beside each other all stay (Wellness) */   /* Nov 21: the upper places all stay in frame (Wellness lost the Refuge when it trimmed further) */   /* MOCK (Nov 21): tall experiences open on the wide upper farm; the lower places come in when you point at them */
      while (K.length > min && fitBox(union(K), reg, 18)[0] < s0 * 1.7) { var best = null, bs = 0; K.forEach(function (k) { var s1 = fitBox(union(K.filter(function (j) { return j !== k; })), reg, 18)[0]; if (s1 > bs) { bs = s1; best = k; } }); K = K.filter(function (j) { return j !== best; }); }
      var f0 = fitBox(union(K), reg, 18), bK = union(K), wFit = (reg.w - 36) / (bK[2] - bK[0]), vv = v2Fit(fitBox(bK, reg, 18, Math.min(maxS(), f0[0] * 1.4, wFit, startView()[0] * 2)), K);   /* never closer than twice the overview (Family is one place) */   /* zoom in to fill the height, but never so far that a lit place leaves the sides (Wellness) */   /* wide enough that the farm reaches from under the column to the right side */ M.s0 = vv[0]; M.free = true; animTo(vv, 560); return;
    }
    if (v2p()) { M.free = true; var Kp = L.slice(); var allIn = !!(M.subj || (M.gv === 'sched' && (M.gps || []).length > 1)); if (Kp.length > 2 && !M.xk && !allIn) { var cyp = function (k) { var bb = box(k); return (bb[1] + bb[3]) / 2; }, fp = null, fdp = 0; Kp.forEach(function (k) { var ys = Kp.filter(function (j) { return j !== k; }).map(cyp), lo = Math.min.apply(0, ys), hi = Math.max.apply(0, ys), y = cyp(k), dd = y < lo ? lo - y : y > hi ? y - hi : 0; if (dd > fdp) { fdp = dd; fp = k; } }); if (fp && fdp > 600) Kp = Kp.filter(function (j) { return j !== fp; }); }
      var vp = fitBox(union(Kp), clear(), 16), sc0 = startView()[0] * 2.2; if (allIn) { var bA = union(Kp), cA = clear(), sA = Math.max(minS() * 0.45, Math.min(vp[0], (cA.w - 32) / (bA[2] - bA[0]), (cA.h - 32) / (bA[3] - bA[1]))); vp = [sA, cA.x + cA.w / 2 - (bA[0] + bA[2]) / 2 * sA, cA.y + cA.h / 2 - (bA[1] + bA[3]) / 2 * sA]; animTo(vp, 560); return; }   /* Dec 2 (Zale): deep in a subject, the map pulls back to show every place it plays */ if (vp[0] > sc0) { var bq = union(Kp), crq = clear(); vp = [sc0, crq.x + crq.w / 2 - (bq[0] + bq[2]) / 2 * sc0, crq.y + crq.h / 2 - (bq[1] + bq[3]) / 2 * sc0]; }   /* one place (Comedy: Lucky) stays a place on the farm, not a close-up */
      animTo(vp, 560); return; }   /* phone: frame the lit places in the strip above the sheet; one place far above or below the rest (the Woods for Music) sits just off the edge, a drag brings it in */   /* phone: frame the lit places in the strip above the sheet */
    animTo(fitBox(union(L), clear(), wide() ? 18 : 16), 560);
  }
  function xpPick(e, fromPop) {
    var t0 = top(); M.was = (t0.r === 'hood' && t0.h) ? t0.h : '';   /* Zale, Nov 19: an experience button always goes back to the map; the place you were in keeps a soft outline */
    if (M.xp === e && !M.cur && top().r !== 'hood') { if (!fromPop && layerBack()) return; M.xp = ''; M.title = true; M.el.classList.remove('pkpl-notitle'); titleDraw(); lit(); home(); return; }   /* tap the picked experience again: back to the whole farm */
    if (!fromPop && e) layerPush(); M.xp = e; M.xk = ''; M.gv = (e === 'Music') ? 'lineup' : '';   /* Dec 2 (Zale): Music opens on its lineup */ M.gd = ''; M.gps = []; M.gpk = ''; M.ghl = ''; M.ggs = []; M.subj = ''; M.subjS = []; M.amen = ''; amenDraw(); M.cur = ''; M.title = true; M.el.classList.remove('pkpl-notitle'); titleDraw();
    if (top().r === 'hood') go('hoods');
    lit(); fitLit();
  }
  function hover(k, x, y) {
    if (k === M.hov) { if (k) moveTag(x, y); return; }
    M.hov = k; var p = $('.pkpl-hov', M.svg); p.setAttribute('d', k && k !== M.cur ? HH.shapes[k] : '');
    $$('.pkpl-em', M.pins).forEach(function (b) { b.classList.toggle('hov', b.getAttribute('data-h') === k); });
    var t = $('.pkpl-hovtag', M.el); if (!k || k === M.cur) { t.hidden = true; return; }
    var h = data().hoods[k]; $('b', t).textContent = h.n; $('small', t).textContent = KIND[h.k] || ''; t.hidden = false; moveTag(x, y);
  }
  function moveTag(x, y) { var t = $('.pkpl-hovtag', M.el); t.style.transform = 'translate(' + Math.round(Math.min(x + 16, M.vw - t.offsetWidth - 8)) + 'px,' + Math.round(Math.max(8, y - 44)) + 'px)'; }

  /* taps, drags, pinches and the wheel */
  function gestures(el) {
    var P = {}, start = null, moved = false, lastTap = 0, vel = [0, 0], last = null;
    function pts() { return Object.keys(P).map(function (k) { return P[k]; }); }
    function rel(e) { var r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    el.addEventListener('pointerdown', function (e) {
      M.free = false;   /* the visitor takes over: the edge limit returns */
      if (e.target.closest('.pkpl-tools,.pkpl-amtag,.pkpl-find,.pkpl-xb,.pkpl-pl,.pkpl-ab,.pkpl-ps,.pkpl-psh2,.pkpl-psq,.pkpl-edgetag')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      P[e.pointerId] = rel(e); cancelAnimationFrame(M.anim); cancelAnimationFrame(M.glide);
      var q = pts(); start = { s: M.s, tx: M.tx, ty: M.ty, p: q.map(function (a) { return a.slice(); }), t: Date.now() }; if (q.length === 1) moved = false;
      vel = [0, 0]; last = null;
      el.classList.add('pkpl-drag');
    });
    el.addEventListener('pointermove', function (e) {
      if (!P[e.pointerId]) { if (e.pointerType === 'mouse' && !touch()) { var r = rel(e), ik = iconHit(r); if (ik) { hover('', r[0], r[1]); amHover(ik, r[0], r[1]); el.style.cursor = 'pointer'; return; } amHover(''); el.style.cursor = ''; var hp = e.target.closest && e.target.closest('[data-h]'); hover(hp ? hp.getAttribute('data-h') : '', r[0], r[1]); } return; }
      P[e.pointerId] = rel(e); var q = pts(); if (!start) return;
      if (q.length === 1 && start.p.length === 1) {
        var dx = q[0][0] - start.p[0][0], dy = q[0][1] - start.p[0][1];
        if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return; if (!moved) moving(true); moved = true;
        var now = performance.now(); if (last) { var dt = Math.max(1, now - last.t), k = 0.75; vel = [vel[0] * (1 - k) + (q[0][0] - last.x) / dt * k, vel[1] * (1 - k) + (q[0][1] - last.y) / dt * k]; } last = { x: q[0][0], y: q[0][1], t: now };
        apply(start.s, start.tx + dx, start.ty + dy);
      } else if (q.length >= 2 && start.p.length >= 2) {
        if (!moved) moving(true); moved = true; vel = [0, 0]; last = null;
        var d0 = Math.hypot(start.p[0][0] - start.p[1][0], start.p[0][1] - start.p[1][1]) || 1, d1 = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]);
        var c0 = [(start.p[0][0] + start.p[1][0]) / 2, (start.p[0][1] + start.p[1][1]) / 2], c1 = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2];
        var s = Math.max(minS() * 0.9, Math.min(maxS(), start.s * d1 / d0)), mx = (c0[0] - start.tx) / start.s, my = (c0[1] - start.ty) / start.s;
        M.userZ = Date.now(); apply(s, c1[0] - mx * s, c1[1] - my * s);   /* Zale, Dec 1: the scale is held to the zoom limits BEFORE the anchor is worked out, so at the limit the spot under the fingers stays put (it drifted off screen) */
      }
    });
    function up(e) {
      if (!P[e.pointerId]) return; delete P[e.pointerId];
      var q = pts(); if (q.length) { start = { s: M.s, tx: M.tx, ty: M.ty, p: q.map(function (a) { return a.slice(); }), t: Date.now() }; last = null; vel = [0, 0]; return; }
      el.classList.remove('pkpl-drag');
      if (moved) {
        el._drag = Date.now();
        var sp = Math.hypot(vel[0], vel[1]), idle = last ? performance.now() - last.t : 999;
        if (sp > 0.25 && idle < 80 && !calm()) {   /* a flick glides and eases out */
          var vx = vel[0], vy = vel[1], t0 = performance.now();
          (function g(t) { var dt = Math.min(32, t - t0); t0 = t; var f = Math.pow(0.94, dt / 16.7); vx *= f; vy *= f;
            apply(M.s, M.tx + vx * dt, M.ty + vy * dt);
            if (Math.hypot(vx, vy) > 0.02) M.glide = requestAnimationFrame(g); else { moving(false); lit(); } })(t0);
        } else { moving(false); lit(); }
        return;
      }
      if (e.type === 'pointercancel') return;
      var r = rel(e), now = Date.now();
      if (now - lastTap < 320 && !e.target.closest('[data-h]')) { lastTap = 0; zoomAt(r, 2); return; }   /* double tap on open ground zooms in */
      lastTap = now;
    }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hover(''); });
    el.addEventListener('click', function (e) {
      if (el._drag && Date.now() - el._drag < 140) { e.stopPropagation(); e.preventDefault(); return; }
      if (e.target.closest('.pkpl-fb,.pkpl-welcome')) return; if (M.welGone) { e.stopPropagation(); e.preventDefault(); M.welGone(); return; }   /* final round 3: a tap on the map closes the welcome */   /* Nov 28: a tap on the round back or Listen button is never a map tap. Before this, the near-miss search below found the place under the button and opened it, so Back opened a place and stepped back to where it was (it looked like Back did nothing) */
      var et = e.target.closest('.pkpl-edgetag'); if (et && et.classList.contains('pkpl-etall')) { M.free = true; var crA = clear(), vA = fitBox(union(litSet()), crA, 24); animTo(vA, 520); return; }
      if (et) { var cr5 = clear(), mx5 = +et.getAttribute('data-mx'), my5 = +et.getAttribute('data-my'); M.free = true; animTo([M.s, cr5.x + cr5.w / 2 - mx5 * M.s, cr5.y + cr5.h / 2 - my5 * M.s], 460); return; }   /* slide to the tagged place */
      if (e.target.closest('.pkpl-psh2,.pkpl-psq') || (e.target.closest('.pkpl-ps') && !e.target.closest('button'))) return;   /* the phone sheet's handle and its blank space are not the map */
      var gw = e.target.closest('[data-gpk]'); if (gw && M.xp) { var kq = gw.getAttribute('data-gpk'); M.gpk = M.gpk === kq ? '' : kq; var p7 = $('.pkpl-ps', M.el), y7 = p7 ? p7.scrollTop : 0; ps7Draw(); if (p7) p7.scrollTop = y7; return; }
      var fc = e.target.closest('[data-gchip],[data-gclr],[data-gdone]'); if (fc && M.xp) { var y6 = ($('.pkpl-ps', M.el) || {}).scrollTop || 0;
        if (fc.hasAttribute('data-gdone')) M.gpk = '';
        else if (fc.hasAttribute('data-gclr')) { var cg = fc.getAttribute('data-gclr'); if (cg === 'p') M.gps = []; if (cg === 's') M.ggs = []; }
        else { var pv = fc.getAttribute('data-gchip'), gk = pv.slice(0, 1), vv = pv.slice(2); M.ghl = '';
          if (gk === 'g') { if (vv && vv !== M.xp) { var d6 = M.gd, gv6 = M.gv; xpPick(vv); M.gv = gv6; M.gd = d6; } M.gpk = ''; }
          if (gk === 'd') { M.gd = vv; M.gpk = ''; M.gdJump = vv; }
          if (gk === 'p' || gk === 's') { var arr = gk === 'p' ? (M.gps = M.gps || []) : (M.ggs = M.ggs || []); if (!vv) arr.length = 0; else { var ix = arr.indexOf(vv); if (ix >= 0) arr.splice(ix, 1); else arr.push(vv); } } }
        var p6 = $('.pkpl-ps', M.el); ps7Draw(); lit(); fitLit(); if (M.gdJump) { var hj = $('.pkpl-dh[data-dh="' + M.gdJump + '"]', M.el); M.gdJump = ''; if (hj && p6) { p6.scrollTop = p6.scrollTop + hj.getBoundingClientRect().top - p6.getBoundingClientRect().top - 8; return; } } if (p6) p6.scrollTop = y6; return; }   /* Dec 2 (Design Studio ruling, filter_sentence_dec2): pick-one for guide and day, pick-several for places and styles */
      var go7 = e.target.closest('[data-gset]'); if (go7 && M.xp) { var t7 = go7.getAttribute('data-gset'), v7 = go7.getAttribute('data-gval'); M.gpk = ''; M.ghl = ''; if (t7 === 'g') { if (v7 !== M.xp) { var d7 = M.gd, gv7 = M.gv; xpPick(v7); M.gv = gv7; M.gd = d7; } } if (t7 === 's') M.gg = v7; if (t7 === 'd') M.gd = v7; if (t7 === 'p') M.gp = v7; var p8 = $('.pkpl-ps', M.el), y8b = p8 ? p8.scrollTop : 0; ps7Draw(); lit(); fitLit(); if (p8) holdY(p8, y8b); return; }
      var gq = e.target.closest('[data-gv],[data-gd],[data-gpl]'); if (gq && M.xp) { if (gq.hasAttribute('data-gv')) { M.gv = gq.getAttribute('data-gv'); M.gps = []; M.gpk = ''; M.subj = ''; M.subjS = []; } if (gq.hasAttribute('data-gd')) M.gd = gq.getAttribute('data-gd'); if (gq.hasAttribute('data-gpl')) M.gp = gq.getAttribute('data-gpl'); var ps8 = $('.pkpl-ps', M.el), y8 = ps8 ? ps8.scrollTop : 0, rw8 = ps8 && $('.pkpl-k45:not(.pkpl-p45)', ps8), rl8 = rw8 ? rw8.scrollLeft : 0; titleDraw(); lit(); fitLit(); if (ps8) { holdY(ps8, y8); var rw9 = $('.pkpl-k45:not(.pkpl-p45)', ps8); if (rw9) rw9.scrollLeft = rl8; } if (M.ps === 0) psSet(1); return; }   /* Dec 2 (Zale): a guide's Places | Schedule switch, day and place chips; the map follows the place chip */
      var sj = e.target.closest('[data-subj]'); if (sj) { var ps6 = $('.pkpl-ps', M.el); if (M.xp && ps6) { if (!M.subj) M.subjY = ps6.scrollTop; (M.subjS = M.subjS || []).push(M.subj || ''); M.subj = sj.getAttribute('data-subj'); ps7Draw(); lit(); fitLit(); setTimeout(fitLit, 450); ps6.scrollTop = 0; if (M.ps === 0) psSet(1); } else subjOpen(sj.getAttribute('data-subj')); return; }   /* Dec 2 (Zale): Apple Maps: the card opens in the sheet; the map lights its places */
      var sb = e.target.closest('[data-sbk]'); if (sb) { var ps5 = $('.pkpl-ps', M.el); M.subj = (M.subjS || []).pop() || ''; ps7Draw(); lit(); fitLit(); var y5 = M.subj ? 0 : (M.subjY || 0); if (ps5) { ps5.scrollTop = y5; requestAnimationFrame(function () { ps5.scrollTop = y5; setTimeout(function () { ps5.scrollTop = y5; }, 80); }); } return; }
      var sjm = e.target.closest('[data-sjump]'); if (sjm) { var q5 = sjm.getAttribute('data-sjump').split('|'); M.subj = ''; M.subjS = []; schedJump(q5[0], q5[1], q5[2], q5[3]); return; }
      var sv = e.target.closest('[data-svid]'); if (sv && M.subj) { var A5 = (data().artists || {})[M.subj] || {}, V5 = A5.v || [], i5 = +sv.getAttribute('data-svid') || 0; if (window.__pkRadio && V5.length) window.__pkRadio(V5.slice(i5).concat(V5.slice(0, i5)).map(function (id) { return { u: 'https://www.youtube.com/watch?v=' + id, c: A5.n }; }), '', true); return; }
      var la = e.target.closest('[data-lact2]'); if (la) { go('act', { n: la.getAttribute('data-lact2'), y: '' }); return; }
      var sj = e.target.closest('[data-subj]'); if (sj) { subjOpen(sj.getAttribute('data-subj')); return; }
      var s2 = e.target.closest('[data-pk2="star"]'); if (s2) { var sid2 = s2.getAttribute('data-id'); if (STARS[sid2]) delete STARS[sid2]; else STARS[sid2] = 1; starSave(); var on2 = !!STARS[sid2]; s2.classList.toggle('on', on2); s2.setAttribute('aria-pressed', String(on2)); return; }
      var kb = e.target.closest('[data-xk]'); if (kb && M.xp) { var nk = kb.getAttribute('data-xk'); if (nk && nk !== M.xk) { var xk8 = M.xk; M.xk = nk; M.gv = (KAX[M.xp] && M.gv === 'lineup' && luList(M.xp).length) ? 'lineup' : gsRows(M.xp).length ? 'sched' : (luList(M.xp).length ? 'lineup' : ''); M.xk = xk8; M.gps = []; M.ggs = []; M.gpk = ''; } if (false && nk && xpPlaces(M.xp).length === 1) { var KK = xpKinds(M.xp).filter(function (z) { return z.n === nk; })[0], kk0 = KK && Object.keys(KK.at)[0]; if (kk0) { PENDC = { k: kk0, t: KK.at[kk0].t }; RAISE = true; open(kk0); return; } } M.xk = (nk && nk !== M.xk) ? nk : ''; var psk = $('.pkpl-ps', M.el), sc0 = psk ? psk.scrollTop : 0, rw0 = psk && $('.pkpl-k45:not(.pkpl-p45)', psk), rl0 = rw0 ? rw0.scrollLeft : 0; titleDraw(); lit(); fitLit(); if (psk) { holdY(psk, sc0); var rw1 = $('.pkpl-k45:not(.pkpl-p45)', psk); if (rw1) rw1.scrollLeft = rl0; } if (M.ps === 0) psSet(1); return; }   /* Dec 2 (Zale): a kind filters the guide's neighborhoods; tap it again (or Show all) for all */
      var xb = e.target.closest('[data-xp]'); if (xb) { xpPick(xb.getAttribute('data-xp')); return; }
      var gb = e.target.closest('[data-go]'); if (gb) { go(gb.getAttribute('data-go')); return; }
      var hp = e.target.closest('[data-hp]'); if (hp) { PENDK = hp.getAttribute('data-kk') || ((M.xk && M.xp) ? M.xk : ''); RAISE = true; if (v2p() && M.ps === 2 && !wide()) setTimeout(function () { if (window.__pkplPullUp) window.__pkplPullUp(); }, 120);   /* Zale, Dec 1: a list pulled up full opens the place full; the visitor's height is kept */ NB = []; if (M.title) { M.title = false; } var cn = e.target.closest('[data-ci]'); CI = cn ? +cn.getAttribute('data-ci') : 0; open(hp.getAttribute('data-hp')); return; }   /* a card name in the row opens the place on that card */
      var b = e.target.closest('[data-pl]'); if (b) { tool(b.getAttribute('data-pl'), b); return; }
      var a = e.target.closest('.pkpl-amdot'); if (a) return;
      if (!M.amen) { var r0 = rel(e), gk = iconHit(r0); if (gk) { amHover(''); if (gk === M.glow) { glow(''); } else { var fk = fitKind(gk); glow.s = fk ? fk[0] : 0; glow(gk); if (touch()) { var tg = $('.pkpl-amtag', M.el); if (!tg || tg.hidden || getComputedStyle(tg).display === 'none') { amHover(gk, M.vw / 2 - 40, 70); var ah = $('.pkpl-amhov', M.el); if (ah) ah.classList.add('pkpl-amtop'); clearTimeout(M._amt); M._amt = setTimeout(function () { amHover(''); }, 2600); } } }   /* Zale, Nov 29 21:55: on touch, tapping an icon also says what it is */ e.stopPropagation(); return; } }   /* Zale, Nov 23: an amenity is on top everywhere: click it and every one of that kind lights up across the farm, the map zooms out to show them all; the tag at the top clears it */   /* a tap on ANOTHER neighborhood's shape always opens that neighborhood (Zale, Nov 20: it got stuck behind an icon glow) */   /* Nov 20 (Zale): inside a place, tap one of its icons and every icon of that kind glows on the real map; the view stays put */
      var h = e.target.closest('[data-h]');
      if (!h && !wide() && e.clientX != null) { for (var ri = 0; ri < 16 && !h; ri++) { var ang = ri * Math.PI / 4, rr = ri < 8 ? 12 : 22, q = document.elementFromPoint(e.clientX + rr * Math.cos(ang), e.clientY + rr * Math.sin(ang)); h = q && q.closest && q.closest('#pkpl [data-h]'); } }   /* Nov 21: a finger that just misses a thin place (Quail Trail) still opens it */
      if (M.title) { M.title = false; M.el.classList.add('pkpl-notitle'); if (!h) return; }   /* the title screen holds until a click on the map or an icon */
      if (!h) { if (!wide() && top().r === 'hood' && cardEl() && !cardEl().classList.contains('pkpl-folded')) setFold(true); return; }   /* Nov 20 (Zale): tap the map above an open sheet to fold it and reach the rest of the map */
      tap(h.getAttribute('data-h'), e.target.closest('.pkpl-em'));
    }, true);
    el.addEventListener('wheel', function (e) { if (e.target.closest && e.target.closest('.pkpl-ps,.pkpl-psh2,.pkpl-psq,.pkpl-find,#pkpl-top,.pkpl-xb')) return;   /* test r2: over a panel the wheel and trackpad scroll the panel */
      if (wide() && !e.target.closest('.pkpl-find') && e.clientX - el.getBoundingClientRect().left < lw() && (M.xp || M.amen || M.title || top().r === 'hood') && e.target.closest('.pkpl-title,.pkpl-pl,.pkpl-xls')) return;   /* Nov 20: scrolling over the left column never moves the map or brings the full map back */
      e.preventDefault(); var r = rel(e); if (!M.moving) moving(true); clearTimeout(M.wt); M.wt = setTimeout(function () { moving(false); lit(); }, 140);
      var pad = !e.ctrlKey && e.deltaMode === 0 && (e.deltaX !== 0 || Math.abs(e.deltaY) < 40 || e.deltaY % 1 !== 0);   /* trackpad: two fingers move the map, pinch (ctrl+wheel) zooms; a mouse wheel zooms */
      if (pad) { apply(M.s, M.tx - e.deltaX, M.ty - e.deltaY); return; }
      var f = Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : e.ctrlKey ? 0.012 : 0.0022)), s = Math.max(minS() * 0.9, Math.min(maxS(), M.s * f)), mx = (r[0] - M.tx) / M.s, my = (r[1] - M.ty) / M.s; apply(s, r[0] - mx * s, r[1] - my * s); }, { passive: false });
    el.addEventListener('keydown', function (e) { if (e.target.closest('.pkpl-em,[data-pl],.pkpl-find')) return; var k = e.key, st = 80;
      if (k === '+' || k === '=') zoomAt([M.vw / 2, M.vh / 2], 1.4); else if (k === '-') zoomAt([M.vw / 2, M.vh / 2], 1 / 1.4);
      else if (/^Arrow/.test(k)) apply(M.s, M.tx + (k === 'ArrowLeft' ? st : k === 'ArrowRight' ? -st : 0), M.ty + (k === 'ArrowUp' ? st : k === 'ArrowDown' ? -st : 0)); else return; e.preventDefault(); });
  }
  function iconAt(p) {
    var mx = (p[0] - M.tx) / M.s, my = (p[1] - M.ty) / M.s, r = Math.max(16, 22 / M.s), best = null, bd = 1e9;
    (MI || []).forEach(function (z) { var d = Math.hypot(z[1] - mx, z[2] - my); if (d < r && d < bd) { bd = d; best = z[0]; } });
    return best;
  }
  function iconHit(p) { var k = iconAt(p); return k && (ISZ[k] || IS0) * M.s >= 13 ? k : null; }   /* only icons big enough to see on screen take a click */
  function amHover(k, x, y) { var t = $('.pkpl-amhov', M.el); if (!t) { t = document.createElement('div'); t.className = 'pkpl-amhov'; t.hidden = true; M.el.appendChild(t); } if (!k) { t.hidden = true; return; } t.textContent = (AMN[k] || k) + (k === M.glow ? '' : ' \u00b7 show all'); t.hidden = false; t.style.transform = 'translate(' + Math.round(Math.min(x + 14, M.vw - t.offsetWidth - 8)) + 'px,' + Math.round(Math.max(8, y - 40)) + 'px)'; }
  function fitKind(k) { var P = amOf(k); if (!P.length) return; var b = [1e9, 1e9, -1e9, -1e9]; P.forEach(function (z) { b[0] = Math.min(b[0], z[1]); b[1] = Math.min(b[1], z[2]); b[2] = Math.max(b[2], z[1]); b[3] = Math.max(b[3], z[2]); }); var pd = 60, v = fitBox([b[0] - pd, b[1] - pd, b[2] + pd, b[3] + pd], clear(), 24); M.free = true; animTo(v, 520); return v; }
  function glow(kind) {   /* the kind's icons glow wherever they sit on the map; the camera does not move */
    M.glow = kind || ''; var gs = glow.s || M.s; $('.pkpl-icon', M.svg).innerHTML = kind ? amOf(kind).map(function (z) { var w = Math.max(ISZ[z[0]] || IS0, 26 / gs); return '<use href="#pkpl-i-' + z[0] + '" x="' + (z[1] - w / 2) + '" y="' + (z[2] - w / 2) + '" width="' + w + '" height="' + w + '"/>'; }).join('') : ''; glow.s = 0;   /* glowing icons never drop below about 26 px on screen, so a farm-wide view still shows them */
    M.el.classList.toggle('pkpl-glowon', !!kind);
    var tag = $('.pkpl-amtag', M.el); if (!M.amen) { tag.hidden = !kind; if (kind) $('span', tag).textContent = (AMN[kind] || kind) + ' · ' + amOf(kind).length + ' on the farm'; }
  }
  function zoomAt(c, f) { var s = Math.max(minS() * 0.9, Math.min(maxS(), M.s * f)), mx = (c[0] - M.tx) / M.s, my = (c[1] - M.ty) / M.s; animTo([s, c[0] - mx * s, c[1] - my * s], 260); }
  /* a tap on a crowded cluster zooms into the cluster first (fingers can't hit small shapes) */
  function tap(k, isEm) {
    if (isEm && !wide()) {
      var p = pt(k), near = ids().filter(function (j) { if (j === M.cur) return false; var q = pt(j); return Math.hypot((q[0] - p[0]) * M.s, (q[1] - p[1]) * M.s) < 46; });
      if (near.length > 1) { var b = union(near), m = 30 / M.s; animTo(fitBox([b[0] - m, b[1] - m, b[2] + m, b[3] + m], region(), 40), 520); return; }
    }
    RAISE = true; NB = []; open(k);
  }
  function open(k) { if (top().r === 'hood' && top().h === k) { frame(k); return; } go('hood', { h: k }, top().r === 'hood'); }   /* test r2: moving from one place to another (map, guide, search) replaces the place, so the X and Back both step back to where the place was first opened */
  function tool(a) {
    if (a === 'full') { M.amen = ''; amenDraw(); M.xp = ''; M.was = ''; titleDraw(); if (top().r === 'hood') { go('hoods'); M.cur = ''; lit(); home(); return; } M.title = true; M.el.classList.remove('pkpl-notitle'); home(); return; }   /* Full map: the whole start view with the title back */
    if (a === 'allxp') { M.xp = ''; M.amen = ''; amenDraw(); M.was = ''; M.title = true; M.el.classList.remove('pkpl-notitle'); titleDraw(); lit(); home(); return; }
    if (a === 'find') { findOpen(); return; }
    if (a === 'amclear') { if (M.glow && !M.amen) { glow(''); return; } M.amen = ''; amenDraw(); lit(); return; }
  }

  /* ---------- amenities (from Find) ---------- */
  function amenDraw() {   /* Find picked an amenity: its icons ride above the dimming, its neighborhoods light up */
    var tag = $('.pkpl-amtag', M.el), L = M.amen ? amOf(M.amen) : [];
    $('.pkpl-icon', M.svg).innerHTML = L.map(amUse).join('');
    M.el.classList.toggle('pkpl-amon', !!M.amen);
    tag.hidden = !M.amen; if (M.amen) $('span', tag).textContent = M.amen === 'stage' ? 'Stages · ' + Object.keys(amenHoods()).length + ' on the farm' : (AMN[M.amen] || M.amen) + ' · ' + L.length + ' on the farm';
  }
  function stageCount() { var o = {}; ids().forEach(function (k) { if (data().hoods[k].k === 'stage') o[k] = 1; }); return o; }
  function amenHoods() { var o = {}; if (M.amen === 'stage') { ids().forEach(function (k) { if (data().hoods[k].k === 'stage') o[k] = 0; }); return o; } amOf(M.amen).forEach(function (z) { if (z[3]) o[z[3]] = (o[z[3]] || 0) + 1; }); return o; }
  function amenPlace() { $$('.pkpl-amdot', M.el).forEach(function (d) { var x = M.tx + (+d.getAttribute('data-x')) / 100 * W * M.s, y = M.ty + (+d.getAttribute('data-y')) / 100 * H * M.s; d.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; }); }
  var placePins0 = placePins; placePins = function () { placePins0(); amenPlace(); if (M && (M.xp || M.amen)) xlPlace(); };

  /* ---------- Find: neighborhoods, acts and amenities in one box ---------- */
  var ACTS = null;
  function actIndex() {
    if (ACTS) return ACTS; var D = data(), m = {}, HP = D.hoodProg || {}, SH = stageHood();
    Object.keys(HP).forEach(function (k) { (HP[k].kinds || []).forEach(function (g) { (g[1] || []).forEach(function (a) { var n = a[0], y = (a[1] || [])[0]; if (!n) return; var o = m[n] || (m[n] = { n: n, h: {}, y: 0 }); o.h[k] = Math.max(o.h[k] || 0, y || 0); o.y = Math.max(o.y, y || 0); }); }); });
    (D.sets || []).forEach(function (s) { var A = (D.artists || {})[s.a], k = SH[s.st]; if (!A || !k) return; var o = m[A.n] || (m[A.n] = { n: A.n, h: {}, y: 0 }); var y = +String(s.d || s.s).slice(0, 4); o.h[k] = Math.max(o.h[k] || 0, y); o.y = Math.max(o.y, y); });
    ACTS = Object.keys(m).map(function (n) { var o = m[n], best = Object.keys(o.h).sort(function (a, b) { return o.h[b] - o.h[a]; })[0]; return { n: n, h: best, y: o.h[best], f: fold(n) }; });
    return ACTS;
  }
  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^the /, ''); }
  var FT = 'farm';   /* Find's tab: On the farm or Neighborhoods; typing searches both */
  function findOpen() {
    var f = $('.pkpl-find', M.el);
    if (!f) { f = document.createElement('div'); f.className = 'pkpl-find'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Find');
      f.innerHTML = '<div class="pkpl-fbar"><input type="text" inputmode="search" placeholder="A place, an act, water…" aria-label="Find a place, an act or an amenity" autocomplete="off" enterkeyhint="search"><button type="button" data-pl="fclose" aria-label="Close Find">×</button></div><div class="pkpl-ftabs" role="tablist"><button type="button" role="tab" data-pl="ftab" data-t="farm" aria-selected="true">On the farm</button><button type="button" role="tab" data-pl="ftab" data-t="hoods" aria-selected="false">Neighborhoods</button></div><div class="pkpl-fres"></div>';
      M.el.appendChild(f);
      var inp = $('input', f); inp.addEventListener('input', function () { findDraw(inp.value); });
      f.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-pl');
        if (a === 'fclose') { findClose(); return; }
        if (a === 'ftab') { FT = b.getAttribute('data-t'); $$('[data-pl="ftab"]', f).forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); }); findDraw($('input', f).value); return; }
        var t = b.getAttribute('data-ft'), v = b.getAttribute('data-fv'); findClose(function () {
        if (M.title) { M.title = false; M.el.classList.add('pkpl-notitle'); }
        if (t === 'h') open(v); else if (t === 'a') { var o = actIndex().filter(function (x) { return x.n === v; })[0]; if (o) { FROM = o; open(o.h); } } else if (t === 'm') amenPick(v); }); });
      f.addEventListener('keydown', function (e) { if (e.key === 'Escape') { findClose(); } });
    }
    if (f.hidden !== false || !FINDL) findPush(); f.hidden = false; var i = $('input', f); i.value = ''; findDraw(''); setTimeout(function () { try { i.focus({ preventScroll: true }); } catch (x) {} }, 30);
  }
  function amenPick(v) { if (v) layerPush(); M.amen = v; M.xp = ''; M.cur = ''; titleDraw(); M.title = false; M.el.classList.add('pkpl-notitle'); if (top().r === 'hood') go('hoods'); amenDraw(); lit(); var HL = Object.keys(amenHoods()); if (HL.length) { animTo(fitBox(union(HL), clear(), wide() ? 40 : 16), 560); } var L = HL.length ? [] : amOf(v); if (L.length) {   /* frame the lit neighborhoods, the same way an experience does */
 var bx = [1e9, 1e9, -1e9, -1e9]; L.forEach(function (p) { var x = p[1], y = p[2]; bx = [Math.min(bx[0], x), Math.min(bx[1], y), Math.max(bx[2], x), Math.max(bx[3], y)]; }); animTo(fitBox([bx[0] - 60, bx[1] - 60, bx[2] + 60, bx[3] + 60], clear(), 30), 520); } }   /* Nov 28: the Find list and the sheet's amenity chips share this */
  var OLDN = [{"n": "Cedarwood", "h": "coyote", "same": false, "y": "2022-2026"}, {"n": "Coyote Cove", "h": "coyote", "same": true, "y": "2024-2025"}, {"n": "Coyote Crafts", "h": "coyote", "same": false, "y": "2026"}, {"n": "Coyote Stage", "h": "coyote", "same": true, "y": "2010, 2014-2026"}, {"n": "Coyote Corner", "h": "coyote", "same": true, "y": "2022"}, {"n": "Coyote Workshop", "h": "coyote", "same": false, "y": "2022-2026"}, {"n": "Curation (Backyard Bowl)", "h": "curation", "same": true, "y": "2016"}, {"n": "Feeding Nest", "h": "coyote", "same": false, "y": "2022-2026"}, {"n": "Fir Meadows Stage", "h": "paddock", "same": false, "y": "2007, 2010-2014"}, {"n": "Meadow Stage", "h": "paddock", "same": false, "y": "2014-2015"}, {"n": "Galaxy Courtyard", "h": "courtyard", "same": true, "y": "2025-2026"}, {"n": "Circus Court", "h": "courtyard", "same": true, "y": "2012"}, {"n": "Galaxy ArtYard", "h": "courtyard", "same": true, "y": "2018-2019"}, {"n": "The Court", "h": "courtyard", "same": true, "y": "2009-2011"}, {"n": "Lucky Barn", "h": "lucky", "same": true, "y": "2014-2026"}, {"n": "Gallery Barn", "h": "lucky", "same": true, "y": "2007"}, {"n": "Workshop Barn", "h": "lucky", "same": true, "y": "2008-2013, 2016, 2018"}, {"n": "Crossroads", "h": "paddock", "same": false, "y": "2022"}, {"n": "Mountain View Stage", "h": "paddock", "same": false, "y": "2009-2014"}, {"n": "Mt Hood Stage", "h": "paddock", "same": false, "y": "2016-2019"}, {"n": "Mountain Stage", "h": "paddock", "same": false, "y": "2015"}, {"n": "Orchard West with Trackers Earth", "h": "orchard", "same": true, "y": "2012"}, {"n": "The Orchard East", "h": "orchard", "same": true, "y": "2011"}, {"n": "The Orchard West", "h": "orchard", "same": true, "y": "2011"}, {"n": "Shady Grove", "h": "refuge", "same": false, "y": "2016"}, {"n": "Starlight Stage", "h": "paddock", "same": false, "y": "2009-2019"}, {"n": "Heartsong Late-Night Cabaret", "h": "paddock", "same": false, "y": "2007"}, {"n": "The Heartsong Cabaret", "h": "paddock", "same": false, "y": "2008"}, {"n": "Treeline Stage", "h": "cherryhill", "same": false, "y": "2014-2019"}, {"n": "Windmill Hill", "h": "paddock", "same": false, "y": "2013-2019, 2022"}, {"n": "In the Woods Stage", "h": "woods", "same": true, "y": "2007"}];   /* built by old_names.py from stage_aliases.csv: past names that point to a place on today's farm */
  function findDraw(q) {
    var f = $('.pkpl-find', M.el), out = $('.pkpl-fres', f), D = data(), Q = fold(q).trim();
    var hs = ids().filter(function (k) { return !Q || fold(D.hoods[k].n).indexOf(Q) >= 0 || fold(D.hoods[k].t).indexOf(Q) >= 0; });
    var SYN = { restroom: 'bathroom bathrooms toilet toilets porta potty potties portapotty loo washroom wc lavatory', water: 'drinking water refill fountain hydrate bottle', food: 'eat eats meal lunch dinner breakfast snack hungry food carts', bar: 'drinks drink beer wine cocktail booze', coffee: 'espresso latte cafe tea', atm: 'cash money', medical: 'first aid medic nurse doctor injury hurt help', charge: 'phone charger charging battery power outlet', info: 'info booth information help desk lost and found lost found questions', shower: 'shower wash up', smoke: 'smoke cigarette', shuttle: 'bus ride', tent: 'camping campsite tent', ticket: 'tickets box office will call wristband', merch: 'shirt shirts poster store shop' };   /* visitor r1 (on-site): everyday words lead to the list they mean */
    var synHit = function (k) { var w = SYN[k]; if (!w || Q.length < 3) return false; w = ' ' + w + ' '; return w.indexOf(' ' + Q) >= 0 || (' ' + Q + ' ').indexOf(' ' + w.trim().split(' ')[0] + ' ') >= 0 || w.split(' ').some(function (x) { return x.length >= 3 && (' ' + Q + ' ').indexOf(' ' + x + ' ') >= 0; }); };
    var am = Object.keys(AMN).filter(function (k) { return (k === 'stage' || amOf(k).length) && (!Q || fold(AMN[k]).indexOf(Q) >= 0 || fold(k).indexOf(Q) >= 0 || synHit(k)); });
    var ACTS_ON = false;   /* Zale, Nov 29 21:50: no act results until the 2027 schedule exists (a past act led to a place card that never names it); they return as this year's sets */
    var ac = ACTS_ON && Q.length >= 2 ? actIndex().filter(function (a) { return a.f.indexOf(Q) === 0 || a.f.indexOf(' ' + Q) >= 0; })   /* acts match from the start of a word, so 'eat' isn't Meatbodies */.sort(function (a, b) { return (a.f.indexOf(Q) - b.f.indexOf(Q)) || (b.y - a.y) || (a.n < b.n ? -1 : 1); }).slice(0, 8) : [];
    var yrs = function (y) { return String(y).replace(/(\d)-(\d)/g, '$1 to $2'); }, od = Q.length >= 3 ? OLDN.filter(function (o) { return fold(o.n).indexOf(Q) >= 0; }).slice(0, 4) : [];   /* visitor r1: past stage names (Treeline, Mt Hood, Starlight) lead to the place on today's farm */
    var showF = !!Q || FT === 'farm', showH = !!Q || FT === 'hoods'; if (!showF) am = []; if (!showH) hs = [];
    var tb = $('.pkpl-ftabs', f); if (tb) tb.hidden = !!Q;   /* typing searches both lists, so the tabs step aside */
    var g = function (h, L, c) { return L.length ? (Q ? '<p class="pkpl-fg">' + h + '</p>' : '') + (c ? '<div class="pkpl-f2">' + L.join('') + '</div>' : L.join('')) : ''; };   /* c: two columns, so the lists fit on one phone screen */
    out.innerHTML =
      g('On the farm', am.map(function (k) { return '<button type="button" data-ft="m" data-fv="' + k + '"><i class="pkpl-fi">' + amGlyph(k) + '</i><span><b>' + AMN[k] + '</b><small>' + (k === 'stage' ? Object.keys(stageCount()).length : amOf(k).length) + ' on the farm</small></span></button>'; }), 1) +
      g('Neighborhoods', hs.slice(0, Q ? 6 : 20).map(function (k) { var h = D.hoods[k]; return '<button type="button" data-ft="h" data-fv="' + k + '"><img src="' + esc(emb(k)) + '" alt=""><span><b>' + esc(h.n) + '</b></span></button>'; }), 1) +
      g('Past names', od.map(function (o) { var hn = D.hoods[o.h].n; return '<button type="button" data-ft="h" data-fv="' + o.h + '"><img src="' + esc(emb(o.h)) + '" alt=""><span><b>' + esc(o.n) + '</b><small>' + esc(o.same ? 'Now ' + hn + ' · ' + yrs(o.y) : yrs(o.y) + ' · near today\u2019s ' + hn) + '</small></span></button>'; })) +
      g('Acts', ac.map(function (a) { return '<button type="button" data-ft="a" data-fv="' + esc(a.n) + '"><img src="' + esc(emb(a.h)) + '" alt=""><span><b>' + esc(a.n) + '</b><small>' + esc(D.hoods[a.h].n + ' · Pickathon ' + a.y) + '</small></span></button>'; }));
    if (!out.innerHTML) out.innerHTML = '<p class="pkpl-fnone">Nothing on the farm by that name.</p>';
  }
  var FROM = null;   /* the act a Find pick came from (shown on the sheet) */

  /* ---------- the sheet / panel top ---------- */
  function photos(k) {
    var D = data(), h = D.hoods[k] || {}, L = (HH.prev[k] || []).map(function (e) { return { i: e.i, p: e.p }; });
    (h.hr || []).forEach(function (e) { if (L.length < 5 && !L.some(function (x) { return x.i === e.i; })) L.push({ i: e.i, p: k === 'woods' || !h.hip ? '50% 50%' : h.hip }); });
    if (!L.length && h.hi) L.push({ i: h.hi, p: h.hip || '50% 50%' });
    return L.slice(0, 5);
  }
  function sched(k) {   /* the posted schedule for this place (current festival year), by day */
    var D = data(), SH = stageHood(), Y = String(D.year || ''), out = {};
    (D.sets || []).forEach(function (s) { if (SH[s.st] !== k || String(s.d || s.s).slice(0, 4) !== Y) return; (out[s.d] = out[s.d] || []).push(s); });
    Object.keys(out).forEach(function (d) { out[d].sort(function (a, b) { return a.s < b.s ? -1 : 1; }); });
    return out;
  }
  function tm(s) { var m = String(s || '').match(/(\d\d):(\d\d)/); if (!m) return ''; var h = +m[1], ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m[2] !== '00' ? ':' + m[2] : '') + ' ' + ap; }
  var LBL = { music: 'Music', djs: 'DJ', family: 'Family', wellness: 'Wellness', comedy: 'Comedy', literary: 'Literary', curation: 'Curation', food: 'Food', craft: 'Craft' };
  var TOP = { k: '', xp: '', day: '', all: false, i: 0, timer: 0 }, CI = 0;

  /* Zale, Dec 1 (three panels and a visitor test, draft 3): the phone card before the lineup. Picture first, then what this place is (new every summer, built by makers, given a second life), every experience here as a photo tile (a tap switches the card to that experience, same as arriving from its guide), then the build, where it went next, build with us, past years, and the visit last. */
  function bcOf(k) { return (BC || {})[k] || {}; }
  function nbTop(k, h, XE) {
    var b = bcOf(k), by = h.by || {}, y = Object.keys(by).sort().pop();
    var cred = b.nocred ? '' : b.cred || (h.bu && y ? 'Built ' + y + ' by ' + h.bu : '');
    var X = (XH ? xpAt(k) : []).filter(function (e) { return e !== 'Architecture'; });
    if (XE && X.indexOf(XE) > 0) X = [XE].concat(X.filter(function (e) { return e !== XE; }));
    var CSn = CARDS ? cardSet(k, XE) : [], one = X.length === 1 && cardsOf(X[0], k).length > 1;   /* a place with one experience (the Refuge): its kinds are the tiles, each opens its photo */
    if (one) { var tk = CSn.map(function (z, i) { return z.e === X[0] ? '<button type="button" class="pkpl-nbt" data-pk="nbk" data-i="' + i + '" data-b="' + esc(z.c.b || '') + '"><img src="' + esc(z.c.i) + '" alt="" loading="lazy" style="object-position:' + esc(z.c.p || '50% 50%') + '"><b>' + esc(z.c.t) + '<span aria-hidden="true">\u203a</span></b></button>' : ''; }).join(''); }
    var tiles = one ? tk : X.map(function (e) { var c = cardsOf(e, k)[0] || xpPhotos(e, k)[0]; if (!c) return ''; return '<button type="button" class="pkpl-nbt' + (e === XE ? ' on' : '') + '" data-pk="xp" data-e="' + esc(e) + '" aria-pressed="' + (e === XE) + '"><img src="' + esc(c.i) + '" alt="" loading="lazy" style="object-position:' + esc(c.p || '50% 50%') + '"><b>' + XN(e) + '<span aria-hidden="true">›</span></b></button>'; }).join('');
    var exp = XE && XE !== 'Architecture', el1 = exp ? (((((BC || {})[k] || {}).xp || {})[XE] || {}).line || ((XH.XPB || {})[XE] || {})[k] || (cardsOf(XE, k)[0] || {}).b || '') : (b.line || (BC && BC._line) || '');   /* panel, Dec 1: the words follow what you tapped; the build line shows when you arrive for the place or its Art */
    return '<div class="pkpl-nb">' + (el1 ? '<p class="pkpl-nbl">' + esc(el1) + '</p>' : '') + (cred && (!exp || !TOP.tap) ? '<p class="pkpl-nbc">' + (exp && (b.pq || b.spread || (b.builds || []).length || h.bu) ? '<span>Art \u00b7 </span>' : '') + esc(cred) + '</p>' : '') + ((b.pq && (b.spread || (b.builds || []).length || h.bu) && !TOP.tap) ? '<button type="button" class="pkpl-nbjl pkpl-nbbl" data-pk="nbjump" data-to="pkpl-nb-build"><span>The build \u00b7 </span>' + esc(b.pq) + ' \u203a</button>' : '') + 
      (tiles ? (placeSched(k, XE) ? '' : '<div class="pkpl-nbh"><span>What you’ll find here</span><b>Tap a photo ›</b></div><div class="pkpl-nbr">' + tiles + '</div>') + (XE && XE !== 'Architecture' ? '<button type="button" class="pkpl-nbg" data-pk="xprow" data-e="' + esc(XE) + '">' + XN(XE) + ' everywhere on the farm ›</button>' : '') : '') +
      ((BC && BC._lineup && h.k === 'stage') ? '<p class="pkpl-nbu">' + esc(BC._lineup) + '</p>' : '') + '' + '</div>';
  }
  function nbBot(k, h, XE) {
    var b = bcOf(k), by = h.by || {}, y = Object.keys(by).sort().pop(), st = y && by[y], J = (BC && BC._join) || {};
    var pq = b.pq || (st && st.t) || '', how = b.how || '';
    var hasB = !!(b.pq || b.spread || (b.builds || []).length) || !!h.bu;   /* a credit alone (an artist, a chef) is not a build */   /* a place with no build on record (camps, Curation, Quail Trail) skips the build sections */
    var o = !hasB ? '' : '<section class="pkpl-nbs" id="pkpl-nb-build"><p class="pkpl-nbk">The build' + (y ? ' · ' + y : '') + '</p>' + (b.spread ? '<div class="pkpl-nbp"><img src="' + esc(b.spread) + '" alt="" loading="lazy" style="object-position:' + esc(b.spread_p || '50% 50%') + '"><span>Photo from ' + esc(b.spread_y || y || '') + '</span></div>' : '') +
      (pq ? '<i class="pkpl-nbrule" aria-hidden="true"></i><h2 class="pkpl-nbq">' + esc(pq) + '</h2>' : '') + (how ? '<p class="pkpl-nbw">' + esc(how) + '</p>' : '') + (b.next_short ? '<p class="pkpl-nbx"><span>Where it went \u2192</span> ' + esc(b.next_short) + '</p>' : '') +
      ((b.credits || []).length ? '<dl class="pkpl-nbcr">' + b.credits.slice(0, 2).map(function (c) { return '<div><dt>' + esc(c[0]) + '</dt><dd>' + esc(c[1]) + '</dd></div>'; }).join('') + '</dl>' : '') + '</section>';
    if ((b.builds || []).length) {   /* Zale, Dec 1 16:04: a place can have more than one build, each with its own team and its own next home (Windmill 2026: the cubes and the planters) */
      o += '<section class="pkpl-nbs"><p class="pkpl-nbk">The builds and where they went</p>' + b.builds.map(function (x) { return '<div class="pkpl-nbb">' + (x.i ? '<img src="' + esc(x.i) + '" alt="" loading="lazy">' : '') + '<div><b>' + esc(x.h) + '</b>' + ((x.cr || []).length ? '<dl class="pkpl-nbcr">' + x.cr.map(function (c) { return '<div' + (String(c[1]).length > 34 ? ' class="w"' : '') + '><dt>' + esc(c[0]) + '</dt><dd>' + esc(c[1]) + '</dd></div>'; }).join('') + '</dl>' : '<small>' + esc(x.by) + '</small>') + '<p>' + esc(x.what) + '</p>' + (x.next ? '<p class="pkpl-nbbn"><span>Where it went \u2192</span> ' + esc(x.next) + '</p>' : '') + '</div></div>'; }).join('') + (b.also_next ? '<p class="pkpl-nbw pkpl-nbsm">' + esc(b.also_next) + '</p>' : '') + '</section>';
    }
    var nx = (b.builds || []).length || !hasB ? null : (b.next || (h.nx && !b.next_short && !b.nonext ? { t: 'Next: ' + h.nx } : null));
    if (nx) o += '<section class="pkpl-nbs"><p class="pkpl-nbk">Where it went next</p>' + (nx.i ? '<div class="pkpl-nbp pkpl-nbn"><img src="' + esc(nx.i) + '" alt="" loading="lazy"><b>' + esc(nx.t) + '</b></div>' : '<p class="pkpl-nbw"><b>' + esc(nx.t) + '</b></p>') + (nx.d ? '<p class="pkpl-nbw pkpl-nbsm">' + esc(nx.d) + '</p>' : '') + '</section>';
    if (J.h && hasB) o += '<section class="pkpl-nbj" id="pkpl-nb-join">' + (b.join ? '<img src="' + esc(b.join) + '" alt="" loading="lazy" style="object-position:' + esc(b.join_p || '50% 50%') + '">' : '') + '<h3>' + esc(J.h) + '</h3><p>' + esc(J.p || '') + '</p><button type="button" class="pkpl-nbja" data-pk="bwp">' + esc(J.a || 'Build with us') + ' →</button></section>';
    if ((b.art || []).length) o += '<section class="pkpl-nbs" id="pkpl-nb-art"><p class="pkpl-nbk">Art here</p>' + b.art.map(function (x) { return '<div class="pkpl-nbb">' + (x.i ? '<img src="' + esc(x.i) + '" alt="" loading="lazy">' : '') + '<div><b>' + esc(x.t) + '</b><small>' + esc(x.y) + '</small><p>' + esc(x.d) + '</p></div></div>'; }).join('') + '</section>';   /* standalone art (Lineup row lineup-134) */
    if ((b.years || []).length) o += '<section class="pkpl-nbs" id="pkpl-nb-years"><p class="pkpl-nbk">' + esc(h.n || 'Here') + ' through the years</p><div class="pkpl-nby">' + b.years.map(function (r) { return '<div class="pkpl-nbyc"><img src="' + esc(r[2]) + '" alt="" loading="lazy" style="object-position:' + esc(r[3] || '50% 40%') + '"><b>' + esc(r[0]) + '</b>' + (r[1] ? '<small>' + esc(r[1]) + '</small>' : '') + '</div>'; }).join('') + '</div></section>';
    var am = (h.amk || []).filter(function (a) { return AMEN[a] && (AMI || {})[a]; });
    o += '<section class="pkpl-nbs pkpl-nbv" id="pkpl-nb-visit"><p class="pkpl-nbk">Visit</p>' + (b.good ? '<p class="pkpl-nbgf">' + esc(b.good) + '</p>' : '') + (am.length ? '<div class="pkpl-nbi">' + am.map(function (a) { return '<span>' + amGlyph(a) + esc(AMEN[a][0]) + '</span>'; }).join('') + '</div>' : '') + nearby(k) + '</section>';
    return o;
  }
  /* Dec 3 (Zale): the neighborhood page on phones. Bar like the guide's; a crossfading reel picked by how you came in (a guide: its best moments here; Art: the builds by year; the map: by kind of place); the idea of the place and its videos; three sticky buttons (Schedule, The build, Around); a schedule with a sticky day row, everything here or the guide you came from, square photo rows. */
  function pAt(k, e) { return k26(e).filter(function (r) { return hk26(r.h).indexOf(k) >= 0; }); }
  function pXA(k) { return (xpAt(k) || []).filter(function (e) { return e !== 'Architecture' && pAt(k, e).length; }); }
  function pOrd(t) { var q = parseInt(t || '0', 10); return (q < 6 ? q + 24 : q) * 60 + parseInt(String(t || '0:0').split(':')[1] || 0, 10); }
  function pReel(k, h, XE, from) {
    var D = data(), A = D.artists || {}, b = bcOf(k), out = [], seen = {}, add = function (i, p, c) { if (i && !seen[i] && !/\/clip\//.test(i) && out.length < 8) { seen[i] = 1; out.push({ i: i, p: p || '50% 50%', c: c || '' }); } };
    var y0 = Object.keys(h.by || {}).sort().pop(), build = function () { if (b.spread) add(b.spread, b.spread_p, (b.spread_y || y0 || '') + (b.pq ? ': ' + b.pq : '')); else if (h.hi) add(h.hi, h.hip, ''); };
    if (from === 'art') { build(); (b.years || []).forEach(function (r) { add(r[2], r[3], r[0] + (r[1] ? ': ' + r[1] : '')); }); (b.builds || []).forEach(function (x) { add(x.i, '', x.h); }); xpPhotos('Architecture', k).forEach(function (z) { add(z.i, z.p, ''); }); return out; }
    if (from === 'guide' && XE) { (cardsOf(XE, k) || []).forEach(function (c) { add(c.i, c.p, c.t + (c.y ? ' · ' + c.y : '')); }); (((XM.xp || {})[XE] || {})[k] || []).forEach(function (z) { add(z.f, z.p, XN(XE)); }); pAt(k, XE).forEach(function (r) { var a = A[r.a]; if (a && a.i) add(a.i, '', r.n); }); if (out.length < 3) build(); return out; }
    if (h.k === 'stage') { photos(k).slice(0, 2).forEach(function (z) { add(z.i, z.p, ''); }); } else build();   /* Dec 3 (Zale): a stage opens inside, on the map page's best shot; the build outside the barn is not the place */
    if (h.k === 'camp') { photos(k).forEach(function (z) { add(z.i, z.p, ''); }); return out; }
    if (h.k === 'stage') { (cardsOf('Music', k) || []).forEach(function (c) { add(c.i, c.p, c.t + (c.y ? ' · ' + c.y : '')); }); pXA(k).forEach(function (e) { (cardsOf(e, k) || []).forEach(function (c) { add(c.i, c.p, c.t + (c.y ? ' · ' + c.y : '')); }); }); if (out.length < 3) photos(k).forEach(function (z) { add(z.i, z.p, ''); }); return out; }
    var T = [];   /* mixed places and hangouts follow the day: morning to late night */
    pXA(k).forEach(function (e) { var c = (cardsOf(e, k) || [])[0]; pAt(k, e).forEach(function (r) { var x = (r.sl || [])[0], a = A[r.a]; T.push({ o: x ? pOrd(x.s) : 600, i: (a && a.i) || (c && c.i) || '', c: XN(e) + ' · ' + r.n }); }); });
    T.sort(function (a, b) { return a.o - b.o; }); var per = {}; T.forEach(function (t) { var g = t.c.split(' · ')[0]; if ((per[g] = (per[g] || 0) + 1) <= 2) add(t.i, '', t.c); });
    if (out.length < 3) photos(k).forEach(function (z) { add(z.i, z.p, ''); });
    return out;
  }
  function pSched(k, h, px) {
    var D = data(), A = D.artists || {}, XA = pXA(k); if (!XA.length) return '';
    var use = px && XA.indexOf(px) >= 0 ? [px] : XA, timed = [], open = [];
    use.forEach(function (e) { pAt(k, e).forEach(function (r) { var n0 = 0; (r.sl || []).forEach(function (x) { if (x.w && hk26(x.w).indexOf(k) < 0) return; n0++; timed.push({ r: r, x: x, e: e }); }); if (!(r.sl || []).length) open.push({ r: r, e: e }); }); });
    timed.sort(function (a, b) { return ('ThuFriSatSun'.indexOf(a.x.d) - 'ThuFriSatSun'.indexOf(b.x.d)) || (pOrd(a.x.s) - pOrd(b.x.s)); });
    var days = []; timed.forEach(function (q) { if (days.indexOf(q.x.d) < 0) days.push(q.x.d); });
    var one = function (r) { var a = A[r.a] || {}, t = (a.bf && a.bf[0]) || a.b || ''; t = String(t).split(/(?<=[.!?])\s/)[0]; return t.length > 130 ? t.slice(0, 126).replace(/\s+\S*$/, '') + '…' : t; };
    var row = function (q) { var r = q.r, x = q.x, a = A[r.a] || {}, d = one(r), id = x ? x.id : r.app, on = !!STARS[id], tgt = A[r.a] ? 'data-psj="' + esc(r.a) + '"' : 'data-pk="lst" data-app="' + esc(r.app) + '"';
      return '<li class="pkpl-sq"><button type="button" class="pkpl-sqp" ' + tgt + ' aria-hidden="true" tabindex="-1">' + (a.i ? '<img src="' + esc(a.i) + '" alt="" loading="lazy" decoding="async">' : '<i class="pkpl-sq0">' + xpIcon(q.e) + '</i>') + '<span class="pkpl-sqt"><b>' + (x ? esc(tm12(x.s)) : 'All weekend') + '</b><small>' + XN(q.e) + '</small></span></button><button type="button" class="pkpl-sqn" ' + tgt + '><b>' + esc(r.n) + '</b>' + ((r.st || []).length ? '<small>' + esc(r.st.slice(0, 2).join(' · ')) + '</small>' : '') + (d ? '<em>' + esc(d) + '</em>' : '') + '</button><button type="button" class="pkpl-star' + (on ? ' on' : '') + '" data-pk="star" data-id="' + esc(id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Star ') + esc(r.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button></li>'; };
    var chips = XA.length > 1 ? '<p class="pkpl-gh pkpl-pxq">' + esc(M0W.placeHead_ || 'What do you want to explore?') + '</p><div class="pkpl-ksw pkpl-k45w"><div class="pkpl-kst2 pkpl-k45 pkpl-pxt" role="group" aria-label="What to explore at ' + esc(h.n) + '">' + XA.map(function (e) { var on = px === e, r0 = pAt(k, e).filter(function (r) { return (A[r.a] || {}).i; })[0], c0 = (cardsOf(e, k) || [])[0], im = (c0 && c0.i && !/\/clip\//.test(c0.i)) ? c0.i : r0 ? A[r0.a].i : ''; return '<button type="button" class="pkpl-k4' + (on ? ' on' : '') + '" data-pk="pxp" data-e="' + esc(e) + '" aria-pressed="' + on + '">' + (im ? '<img src="' + esc(im) + '" alt="" loading="lazy" decoding="async">' : '<i class="pkpl-lu0" aria-hidden="true"></i>') + '<span><b>' + XN(e) + '</b></span></button>'; }).join('') + '</div></div>' : '';   /* Dec 3 15:08 (Zale): back to the photo picker, on the guide you came from (stages: Music) */
    return '<section class="pkpl-ps6" id="pkpl-p-sched" aria-label="Schedule at ' + esc(h.n) + '"><h2 class="pkpl-gtt pkpl-ptt2">Schedule <small>2026</small></h2>' + chips +
      days.map(function (d) { var rr = timed.filter(function (q) { return q.x.d === d; }); return '<h3 class="pkpl-ksd pkpl-dh" data-dh="' + d + '" data-dl="' + esc(DAYN[d] || d) + '">' + esc(DAYN[d] || d) + '<small>' + esc(tm12(rr[0].x.s)) + ' to ' + esc(tm12(rr[rr.length - 1].x.e || rr[rr.length - 1].x.s)) + '</small></h3><ol class="pkpl-sql">' + rr.map(row).join('') + '</ol>'; }).join('') +
      (function () { var dr = open.filter(function (q) { return q.e === 'Drinks' && A[q.r.a]; }), ot = open.filter(function (q) { return dr.indexOf(q) < 0; }); var at9 = {}; dr.forEach(function (q) { at9[q.r.a] = hk26(q.r.h).filter(function (x) { return D.hoods[x]; }); });   /* Dec 3 16:45 (Zale): drinks have no schedule but they are a lineup: pouring all weekend, as tiles grouped by kind, as important as the sets */
        var VG = VGRP.Drinks || {}, ord = []; Object.keys(VG).forEach(function (x) { if (ord.indexOf(VG[x]) < 0) ord.push(VG[x]); }); ord.push('More');
        var drH = dr.length ? '<h3 class="pkpl-ksd pkpl-dh0">Pouring all weekend <small>' + dr.length + '</small></h3>' + ord.map(function (t) { var L = dr.filter(function (q) { return (VG[q.r.k] || 'More') === t; }).map(function (q) { return q.r.a; }).filter(function (a, i, X) { return X.indexOf(a) === i; }).sort(function (a, b) { return (A[a].i ? 0 : 1) - (A[b].i ? 0 : 1) || (A[a].n < A[b].n ? -1 : 1); }); return L.length ? '<p class="pkpl-ksd pkpl-dk">' + esc(t) + '</p><div class="pkpl-lug">' + L.map(function (a) { return luTile(a, A, at9).replace('data-subj=', 'data-psj='); }).join('') + '</div>' : ''; }).join('') : '';
        return drH + (ot.length ? '<h3 class="pkpl-ksd">Open all weekend</h3><ol class="pkpl-sql">' + ot.map(row).join('') + '</ol>' : ''); })() +
      (px ? '<button type="button" class="pkpl-nbg" data-pk="xprow" data-e="' + esc(px) + '">' + XN(px) + ' everywhere on the farm ›</button>' : '') + '</section>'; }
  function pageHTML(k, h, XE, FROMG, stepOK, L, j) {
    var D = data(), b = bcOf(k), y0 = Object.keys(h.by || {}).sort().pop(), from = TOP.from || 'map';
    var R = pReel(k, h, XE, from), cred = b.nocred ? '' : b.cred || (h.bu && y0 ? 'Built ' + y0 + ' by ' + h.bu : '');
    var kindW = ({ stage: 'Stage neighborhood', around: 'Hangout neighborhood', camp: 'Camping neighborhood' })[h.k || 'around'];
    var kick = stepOK ? XN(XE) + ' · ' + (j + 1) + ' of ' + L.length + ' places' : kindW;
    var gl = XE && XE !== 'Architecture' ? (((((BC || {})[k] || {}).xp || {})[XE] || {}).line || ((XH.XPB || {})[XE] || {})[k] || '') : '';
    var idea = b.line || (BC && BC._line && '') || hookOf(h) || h.d || h.t || '';
    var sch = pSched(k, h, TOP.xp || ''), bot = nbBot(k, h, XE).replace('<p class="pkpl-nbk">Visit</p>', '<p class="pkpl-nbk">Around</p>').replace(b.good ? '<p class="pkpl-nbgf">' + esc(b.good) + '</p>' : '@@', ''), hasB = bot.indexOf('pkpl-nb-build') >= 0;
    var son = !!STARS['place:' + k];
    var bar = '<div class="pkpl-bar pkpl-bar2' + (FROMG ? ' pkpl-fromg' : '') + '" role="button" tabindex="0" aria-expanded="true" aria-label="Show or hide ' + esc(h.n) + '"><i aria-hidden="true"></i>' + (FROMG ? '<button type="button" class="pkpl-bxb" data-pk="close" aria-label="Back to the ' + esc(XN(M.xp)) + ' guide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' : '') + '<span class="pkpl-bmid"><img class="pkpl-bi" src="' + esc(emb(k)) + '" alt=""><span class="pkpl-bn">' + esc(h.n) + '<em>' + esc(kick) + '</em></span></span><button type="button" class="pkpl-star pkpl-bstar' + (son ? ' on' : '') + '" data-pk="star" data-id="place:' + esc(k) + '" aria-pressed="' + son + '" aria-label="' + (son ? 'Remove ' : 'Star ') + esc(h.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button>' + (!FROMG ? '<button type="button" class="pkpl-bx" data-pk="close" aria-label="Close ' + esc(h.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' : '') + '</div>';
    var reel = R.length ? '<div class="pkpl-phx' + (R.length > 1 ? ' pkpl-phxf' : '') + '">' + R.map(function (z, i) { return '<img class="pkpl-phi' + (i ? '' : ' on') + '" src="' + esc(z.i) + '" alt="" decoding="async"' + (i > 1 ? ' loading="lazy"' : '') + ' data-c="' + esc(z.c) + '" style="object-position:' + esc((BC && BC._hero_p && BC._hero_p[z.i]) || z.p || '50% 50%') + '">'; }).join('') + '</div>' + '<p class="pkpl-phc" aria-live="off">' + esc(R[0].c || '') + '</p>' : '';
    var DAYP = function (t) { var m = pOrd(t); return m < 720 ? 'Morning' : m < 1020 ? 'Afternoon' : m < 1260 ? 'Evening' : 'Late night'; };
    var dayL = pXA(k).map(function (e) { var T9 = []; pAt(k, e).forEach(function (r) { (r.sl || []).forEach(function (x) { if (x.w && hk26(x.w).indexOf(k) < 0) return; T9.push(x.s); }); }); T9.sort(function (a, b) { return pOrd(a) - pOrd(b); }); var f = T9.length ? T9[Math.floor(T9.length / 2)] : null;   /* the typical time, not the earliest */ var ln = (((((BC || {})[k] || {}).xp || {})[e] || {}).line) || ((XH.XPB || {})[e] || {})[k] || ''; var wp = /late[- ]night/i.test(ln) ? ['Late night', 1400] : /\bmorning\b/i.test(ln) && !/coffee sets to/i.test(ln) ? ['Morning', 600] : /evening|sunset/i.test(ln) ? ['Evening', 1150] : null;   /* the line's own time words win over the data's typical time */
      return ln ? { o: wp ? wp[1] : f ? pOrd(f) : 2000, p: wp ? wp[0] : f ? DAYP(f) : 'All weekend', e: e, l: ln } : null; }).filter(Boolean).sort(function (a, b) { return a.o - b.o; }); var aw9 = 0; dayL = dayL.filter(function (d) { return d.o < 2000 || aw9++ < 1; }).slice(0, 4);
    var hw = (M0W.hoodWords || {})[k] || {};   /* Copy Review's words (row -141) win where written */
    var lead = hw.lead || hookOf(h) || b.line || h.t || '', more = hw.keep ? [hw.keep] : [h.d, b.how].filter(function (t) { return t && t !== lead; });
    var intro = '<section class="pkpl-pin"><p class="pkpl-pik">' + esc(kindW) + '</p>' + (lead ? '<p class="pkpl-pil">' + esc(lead) + '</p>' : '') + (b.good ? '<p class="pkpl-pit">' + esc(b.good) + '</p>' : '') +
      (hw.day ? '<p class="pkpl-pdk">A day here</p><p class="pkpl-pit">' + esc(hw.day) + '</p>' : dayL.length > 1 ? '<p class="pkpl-pdk">A day here</p><ol class="pkpl-pday">' + dayL.map(function (d) { return '<li><b>' + esc(d.p) + '</b><span><em>' + XN(d.e) + '</em> ' + esc(d.l) + '</span></li>'; }).join('') + '</ol>' : (dayL[0] ? '<p class="pkpl-pit">' + esc(dayL[0].l) + '</p>' : '')) +
      (more.length ? '<div class="pkpl-more pkpl-pmo"><div class="pkpl-mtx">' + more.map(function (t) { return '<p class="pkpl-pit pkpl-pit2">' + esc(t) + '</p>'; }).join('') + '</div><button type="button" class="pkpl-rm" data-pk="rm" aria-expanded="false">Keep reading</button></div>' : '') +
      (cred ? '<p class="pkpl-nbc">' + esc(cred) + '</p>' : '') + '</section>' + vids(k, XE && XE !== 'Architecture' ? XE : '');   /* Dec 3 15:10 (Zale): what happens here in a day and the vibe, from our checked lines (Copy Review owns the words, row -141); the rest behind Keep reading */
    var nav = '<nav class="pkpl-pnv" aria-label="On this page">' + (sch ? '<button type="button" data-pk="pnav" data-to="pkpl-p-sched"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg><span>Schedule</span></button>' : '') + (hasB ? '<button type="button" data-pk="pnav" data-to="pkpl-nb-build"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7M5.5 9.5V20h13V9.5M10 20v-5h4v5"/></svg><span>The build</span></button>' : '') + '<button type="button" data-pk="pnav" data-to="pkpl-nb-visit"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg><span>Around</span></button></nav>';
    return bar + '<div class="pkpl-sheet pkpl-pg2' + (sch ? ' pkpl-has' : '') + '"><div class="pkpl-grab" aria-hidden="true"><i></i></div>' + reel + intro + nav + sch + bot + '</div>';
  }
  function pReelRun(el) {   /* the standard crossfade for the place reel; still for reduced motion */
    clearInterval(TOP.prT); var cv = $('.pkpl-phx.pkpl-phxf', el); if (!cv || calm()) return; var im = $$('img.pkpl-phi', cv); if (im.length < 2) return;
    TOP.prT = setInterval(function () { if (!cv.isConnected) { clearInterval(TOP.prT); return; } var i = im.findIndex(function (x) { return x.classList.contains('on'); }), n = (i + 1) % im.length; im[i].classList.remove('on'); im[n].classList.add('on'); var cc = $('.pkpl-phc', el); if (cc) cc.textContent = im[n].getAttribute('data-c') || ''; }, 5200); }
  function drawTop() {
    var el = document.getElementById('pkpl-top'); if (!el) return;
    var t = top(), k = t.h, D = data(); if (!k || !D.hoods[k]) { el.innerHTML = ''; return; }
    var h = D.hoods[k], season = site().season || 'off', S = (season === 'sched' || season === 'fest') ? sched(k) : {}, XA = XH ? xpAt(k) : [];
    if (TOP.k !== k) { var XM = XA.filter(function (e) { return e !== 'Architecture'; }); TOP.tap = false; TOP.xp = (M && M.xp && XA.indexOf(M.xp) >= 0) ? M.xp : (XM.length ? ((h.k === 'stage' && XM.indexOf('Music') >= 0) ? 'Music' : XM[0]) : (XA.indexOf('Architecture') >= 0 ? 'Architecture' : (XA[0] || ''))); }   /* Zale, Dec 1 16:35: on phones a map tap opens on the place's main experience (stages on Music); the build stays in the credit line and one scroll down */   /* a lit place opens as the picked experience; a dimmed one opens as Architecture */
    if (TOP.k !== k && (!wide() || PANEL)) { TOP.from = (M && M.xp) ? (M.xp === 'Architecture' ? 'art' : 'guide') : 'map'; }   /* Dec 3 (Zale): from the map a place shows everything here; from a guide, that guide */
    var XE = XH ? TOP.xp : '';
    var FROMG = (function () { if (wide() && !PANEL) return false; var S9 = site().stack || [], pv9 = S9[S9.length - 2]; return !!(pv9 && pv9.r === 'hoods' && M && M.xp); })();   /* Dec 3 (Zale): a place opened from a guide shows a back arrow, not an X; it returns to the same spot in the guide */
    if (XE) { if (XE === 'Architecture') S = {}; else Object.keys(S).forEach(function (d) { var r = S[d].filter(function (z) { return z.l === XE.toLowerCase(); }); if (r.length) S[d] = r; else delete S[d]; }); }
    var days = Object.keys(S).sort(), has = days.length > 0;
    if (TOP.k !== k) { TOP.k = k; TOP.subj = ''; TOP.subjS = []; TOP.all = false; TOP.i = 0; TOP.day = days[0] || ''; TOP.kk = ''; if (FROM && FROM.h !== k) FROM = null; } if (PENDK) { TOP.kk = PENDK; PENDK = ''; } if (PENDC && PENDC.k === k) { var pi9 = -1, n9 = 0; cardSet(k, XE).forEach(function (z) { if (z.e !== XE) return; if (pi9 < 0 && z.c && z.c.t === PENDC.t) pi9 = n9; n9++; }); if (pi9 >= 0) CI = pi9; PENDC = null; }
    if (days.indexOf(TOP.day) < 0) TOP.day = days[0] || '';
    var CS = CARDS ? cardSet(k, XE) : [], c0 = 0;   /* Zale, Nov 24: the place's photo is a swipe of Home's cards, starting with the experience you came from */
    if (CS.length) { for (var ci = 0, n0 = 0; ci < CS.length; ci++) if (CS[ci].e === XE) { if (n0 === CI) { c0 = ci; break; } n0++; } }
    var ph = CS.length ? CS.map(function (z) { return { i: z.c.i, p: z.c.p }; }) : XE ? xpPhotos(XE, k) : photos(k); if (!ph.length) ph = photos(k); var L = (XE && xpPlaces(XE).length > 1 && xpPlaces(XE).indexOf(k) >= 0) ? xpPlaces(XE) : ids(), j = L.indexOf(k), prev = L[(j - 1 + L.length) % L.length], next = L[(j + 1) % L.length], stepOK = !!(M && M.xp && XE && L.length > 1 && L.length < ids().length && j >= 0);
    var key = k + '|' + XE + '|' + (M && M.xp) + '|' + (TOP.kk || '') + '|' + (TOP.pd || '') + '|' + has + '|' + TOP.day + '|' + TOP.all + '|' + (FROM ? FROM.n : '') + '|' + wide() + '|' + CI + '|' + (TOP.subj || '') + '|' + FROMG + '|' + (TOP.from || '');
    if (el._key === key) return; el._key = key;
    if (TOP.subj) { el._cs = null; el.innerHTML = '<div class="pkpl-sheet pkpl-psjw">' + subjHTML(TOP.subj) + '</div>'; var sj0 = $('.pkpl-sheet', el); if (sj0) sj0.scrollTop = 0; return; }   /* Zale Dec 3: a row opens the act's card in place; the back arrow returns to the same spot */
    var dayN = {}; (D.days || []).forEach(function (d) { dayN[d.id] = d.n; });
    var rows = has ? S[TOP.day] : [], showN = TOP.all ? rows.length : 3;
    if (!wide() || PANEL) { clearTimeout(TOP.timer); el._cs = null; CI = 0; el.innerHTML = pageHTML(k, h, XE, FROMG, stepOK, L, j); TOP.i = 0; pReelRun(el); document.body.classList.remove('pkpl-xpup'); setTimeout(railArrows, 400); return; }   /* Dec 3: the new phone page */
    var html = (XH && M && wide() && !PANEL ? '<button type="button" class="pkpl-up" data-pk="up"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>The Farm' + ((TOP.xp || M.xp) ? ' \u00b7 ' + XN(TOP.xp || M.xp) : '') + '</button>' : '') +
      (XH && wide() && !PANEL ? '<div class="pkpl-hxr" role="toolbar" aria-label="Experiences">' + XO.map(function (e) { return '<button type="button" data-pk="xprow" data-e="' + esc(e) + '" aria-pressed="' + (e === XE) + '">' + xpIcon(e) + '<span>' + XN(e) + '</span></button>'; }).join('') + '</div>' : '')   /* Zale, Nov 22: the experience row is the main navigation on every size, desktop neighborhood pages too */ + '<div class="pkpl-bar' + (FROMG ? ' pkpl-fromg' : '') + '" role="button" tabindex="0" aria-expanded="true" aria-label="Show or hide ' + esc(h.n) + '"><i aria-hidden="true"></i>' + (FROMG ? '<button type="button" class="pkpl-bxb" data-pk="close" aria-label="Back to the ' + esc(XN(M.xp)) + ' guide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' : '') + (stepOK ? '<button type="button" class="pkpl-bst l" data-pk="step" data-to="' + prev + '" aria-label="Previous: ' + esc(D.hoods[prev].n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg></button>' : '') + '<span class="pkpl-bmid"><img class="pkpl-bi" src="' + esc(emb(k)) + '" alt=""><span class="pkpl-bn">' + esc(h.n) + '<em>' + (stepOK ? esc(XN(XE) + ' \u00b7 ' + (j + 1) + ' of ' + L.length + ' places') : ((bcOf(k).t || h.t) ? esc(bcOf(k).t || h.t) + '<small class="pkpl-bkd"> \u00b7 ' + esc(({ stage: 'Stage', around: 'Hangout', camp: 'Camping' })[h.k || 'around']) + '</small>' : esc(({ stage: 'Stage neighborhood', around: 'Hangout neighborhood', camp: 'Camping neighborhood' })[h.k || 'around']))) + '</em>' + '</span></span>' + (stepOK ? '<button type="button" class="pkpl-bst r" data-pk="step" data-to="' + next + '" aria-label="Next: ' + esc(D.hoods[next].n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' : '') + (!FROMG && (!wide() || PANEL) ? '<button type="button" class="pkpl-bx" data-pk="close" aria-label="Close ' + esc(h.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' : '') + '</div>' + (!wide() || PANEL ? '<div class="pkpl-acts2" role="group" aria-label="' + esc(h.n) + '">' + (whatHap(k, h) || has ? '<button type="button" class="pri" data-pk="q" data-to="soon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></svg><span>Schedule</span></button>' : '') + '<button type="button" data-pk="q" data-to="info"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg><span>Info</span></button><button type="button" disabled aria-disabled="true" title="Coming soon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg><span>Save</span></button></div>' : '') + '<div class="pkpl-sheet' + (has ? ' pkpl-has' : '') + '">' +
      (wide() ? '<button type="button" class="pkpl-grab pkpl-dgrab" data-pk="dgrab" aria-label="Show or hide the experiences"><i></i></button>' : '<div class="pkpl-grab" aria-hidden="true"><i></i></div>') +
      '<div class="pkpl-hero" aria-roledescription="carousel" aria-label="' + esc(h.n) + ' photos">' +
      ph.map(function (p, i) { return '<img src="' + esc(p.i) + '" alt="" style="object-position:' + esc((!wide() && BC && BC._hero_p && BC._hero_p[p.i]) || p.p) + '"' + (i === c0 ? '' : ' loading="lazy"') + ' draggable="false">'; }).join('') + (CS.length ? '<button type="button" class="pkpl-cplay" data-pk="cplay" aria-label="Play"' + (CS[c0].c.v ? '' : ' hidden') + '></button>' : '') +
      '<div class="pkpl-shade" aria-hidden="true"></div>' +
      '<button type="button" class="pkpl-arr l" data-pk="step" data-to="' + prev + '" aria-label="Previous ' + esc(XE && XE !== 'Architecture' ? XE + ' place' : 'place') + ': ' + esc(D.hoods[prev].n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg></button>' +
      '<button type="button" class="pkpl-arr r" data-pk="step" data-to="' + next + '" aria-label="Next ' + esc(XE && XE !== 'Architecture' ? XE + ' place' : 'place') + ': ' + esc(D.hoods[next].n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
      (ph.length > 1 ? '<button type="button" class="pkpl-parr l" data-pk="photo" data-d="-1" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="pkpl-parr r" data-pk="photo" data-d="1" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' : '') + (ph.length > 1 ? '<div class="pkpl-dots" aria-hidden="true" role="group" aria-label="' + (CS.length ? 'Things to do' : 'Photos') + '">' + ph.map(function (p, i) { return '<button type="button" tabindex="-1" data-pk="dot" data-i="' + i + '" aria-label="' + (CS.length ? esc(CS[i].c.t) + ', ' + (i + 1) + ' of ' + ph.length : 'Photo ' + (i + 1) + ' of ' + ph.length) + '"' + (i === c0 ? ' aria-current="true"' : '') + '><i></i></button>'; }).join('') + '</div>' : '') +
      (CS.length ? '<div class="pkpl-hi pkpl-chi"><div class="pkpl-chw">' + cardHi(CS[c0]) + '</div><div class="pkpl-qr" role="group" aria-label="Jump to"><button type="button" class="pkpl-q" data-pk="q" data-to="soon" aria-label="Schedule at ' + esc(h.n) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg><span>Schedule</span></button><button type="button" class="pkpl-q" data-pk="q" data-to="more"><span>More about ' + esc(h.n) + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button></div></div>' : '<div class="pkpl-hi">' + (XE && XE !== 'Architecture' ? '<p class="pkpl-kind pkpl-kx"><span class="pkpl-kci">' + xpIcon(XE) + '</span>' + esc(XE) + '</p>' : '<p class="pkpl-kind' + (XE ? ' pkpl-kx' : '') + '">' + (h.k === 'camp' ? esc(KIND[h.k] || '') : 'Art ' + (k === 'woods' ? 'in the Woods' : 'at ' + esc(h.n))) + '</p>') + '<div class="pkpl-nmrow"><img src="' + esc(emb(k)) + '" alt=""><h1>' + esc(h.n) + '</h1></div><p class="pkpl-tt">' + esc(XE ? xpLine(XE, k) : (h.t || '')) + '</p></div>') +
      '</div>' + nbTop(k, h, XE) + placeSched(k, XE) +   /* Zale, Dec 1 17:21: the same card on desktop */
      (XE && L.length > 1 && L.length < ids().length ? '<nav class="pkpl-stepl" aria-label="' + XN(XE) + ' places"><button type="button" data-pk="step" data-to="' + prev + '">\u2039 ' + esc(D.hoods[prev].n) + '</button><span>' + (j + 1) + ' of ' + L.length + '</span><button type="button" data-pk="step" data-to="' + next + '">' + esc(D.hoods[next].n) + ' \u203a</button></nav>' : '') +   /* Nov 22: walk this experience's places without the map */
      (FROM ? '<p class="pkpl-from">' + esc(FROM.n) + ' played ' + esc(h.n) + ' at Pickathon ' + FROM.y + '</p>' : '') +
      (has ? '<section class="pkpl-sc" aria-label="Schedule at ' + esc(h.n) + '"><div class="pkpl-days" role="group" aria-label="Day">' + days.map(function (d) { return '<button type="button" class="pk-cta sec pkpl-chip" data-pk="day" data-d="' + d + '"' + (d === TOP.day ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(dayN[d] || d.slice(5)) + '</button>'; }).join('') + '</div>' +
        '<ol class="pkpl-sets">' + rows.slice(0, showN).map(function (s) { var A = (D.artists || {})[s.a] || {}; return '<li><span class="pkpl-st">' + tm(s.s) + '</span><span class="pkpl-sa"><b>' + esc(A.n || s.a) + '</b><small>' + esc(LBL[s.l] || '') + '</small></span></li>'; }).join('') + '</ol>' +
        (rows.length > 3 ? '<button type="button" class="pk-cta sec pkpl-whole" data-pk="whole" aria-expanded="' + TOP.all + '">' + (TOP.all ? 'Show less' : 'Whole day at ' + esc(h.n)) + '</button>' : '') + '</section>' : '') +
      (true ? nbBot(k, h, XE) : (CS.length ? (has ? '' : whatHap(k, h) || soon(k, XE, h, has)) + xpAbout(k, XE, h) + whatIs(h, has) + yearIs(h) + '<div class="pkpl-credw"><div class="pkpl-cred"></div></div>' + vids(k, XE)   /* Zale, Nov 24 10:24-10:40: your visit first (2027 schedule, what's here, what this experience is like here), then about the place, then the story one level down (this year's build, who built it, past years); the swipe already shows everything here, so no Also at */
        : whatIs(h, has) + (has ? '' : whatHap(k, h) || soon(k, XE, h, has)) + vids(k, XE) + alsoAt(k, XE, h) + yearIs(h) + '<div class="pkpl-credw"><div class="pkpl-cred"></div></div>') + (!wide() || PANEL ? nearby(k) : '')) +   /* the last build is history, next to who built it */
      '</div>';
    setTimeout(railArrows, 400);
    /* Dec 2 (Zale): no Tickets bar on the card; tickets live in the header beside Listen (the ticket button goes to your tickets or checkout) */
    el._cs = CS.length ? CS : null; el._c0 = c0; CI = 0; el.innerHTML = html; (function () { var tt = $('.pkpl-hi .pkpl-tt', el), a1 = $('.pkpl-what .pkpl-ab1', el) || $('.pkpl-yr .pkpl-ab1', el); if (tt && a1 && tt.textContent.trim() === a1.textContent.trim()) a1.remove(); })();   /* never the same line twice (Architecture shows the hook on the photo) */ var cr9 = $('.pkpl-cred', el), cw9 = $('.pkpl-credw', el); if (cr9 && cw9) cw9.appendChild(cr9);   /* Nov 22 review: who built it comes after what's here */
    TOP.i = c0; heroArm(el); document.body.classList.toggle('pkpl-xpup', !!$('.pkpl-up', el));   /* our link up replaces the app's Back to map */
  }
  var VN = { woods: ['Woods', 'Woods Stage'], cherryhill: ['Cherry Hill'], grove: ['Grove'], windmill: ['Windmill'], paddock: ['Paddock'], galaxy: ['Galaxy Barn'], lucky: ['Lucky Barn'], curation: ['Curation'], farmhouse: ['Farmhouse'] };
  var MAG = null;
  function mag(a) { if (!MAG) { MAG = {}; var B = data().yearBill || {}; Object.keys(B).forEach(function (y) { (B[y] || []).forEach(function (r) { var n = (r.n || '').toLowerCase(); if (r.m && (!MAG[n] || r.m > MAG[n])) MAG[n] = r.m; }); }); } return MAG[(a || '').toLowerCase()] || 3; }
  function vidPool(k, e) {   /* every song video for this experience at this place; music when the experience has none (Zale, Nov 19) */
    var V = data().videos || [], song = function (v) { return !v.f && !/full set/i.test(v.s || ''); }, f = null, x = e;
    if (e === 'Comedy' && k === 'lucky') f = function (v) { return v.vn === 'Laugh'; };
    else if (e === 'Literary' && k === 'woods') f = function (v) { return v.vn === 'Spoken'; };
    else if ((e === 'Food' || e === 'Music') && k === 'curation') f = function (v) { return v.cur; };
    var L = f ? V.filter(function (v) { return f(v) && song(v); }) : [];
    if (!L.length && VN[k]) { x = 'Music'; L = V.filter(function (v) { return VN[k].indexOf(v.vn) >= 0 && !v.nonact && !v.cur && song(v); }); }
    return { L: L, x: x };
  }
  function vidPick(L, n) {   /* five: one per band, at most two a year, weighted to bigger acts and the catalog's best, fresh each visit */
    var by = {}; L.forEach(function (v) { var w = Math.pow(mag(v.a), 2) * (v.k ? 1.6 : 1); if (!by[v.a] || w * Math.random() > by[v.a].w * Math.random()) by[v.a] = { v: v, w: w }; });
    var C = Object.keys(by).map(function (a) { return by[a]; }), out = [], yc = {}, sk = [];
    while (out.length < n && C.length) { var T = C.reduce(function (t, c) { return t + c.w; }, 0), r = Math.random() * T, i = 0; while (i < C.length - 1 && (r -= C[i].w) > 0) i++;
      var c = C.splice(i, 1)[0]; if ((yc[c.v.y] || 0) >= 2) { sk.push(c); continue; } yc[c.v.y] = (yc[c.v.y] || 0) + 1; out.push(c.v); }
    while (out.length < n && sk.length) out.push(sk.shift().v);   /* few years on record: fill the rest anyway */
    return out.sort(function (a, b) { return mag(b.a) - mag(a.a); });
  }
  var VPK = {};
  function vidU(v) { return v.vm ? 'https://vimeo.com/' + v.vm + (v.vh ? '/' + v.vh : '') : 'https://www.youtube.com/watch?v=' + v.id; }
  function vids(k, XE) {   /* "Watch at <place>": five as a playlist, then a door to all of them */
    var P = vidPool(k, XE || 'Music'); if (!P.L.length) return '';
    var inCards = {}; cardSet(k, XE).forEach(function (z) { var v = z.c && z.c.v; if (v) inCards[(v.id || v.vm || v) + ''] = 1; }); var key = k + '|' + P.x, L = VPK[key] || (VPK[key] = vidPick(P.L.filter(function (v) { return !inCards[(v.id || v.vm) + '']; }), 10)),   /* Nov 28 (Zale): the videos below never repeat the ones already in the cards above */ h = data().hoods[k], nm = h.n;
    var lab = M0W.vidHead ? M0W.vidHead.replace('{place}', nm) : P.x === 'Music' ? 'Watch at ' + nm : 'Watch ' + P.x.toLowerCase() + ' at ' + nm;   /* Copy owns the heading (xpWords.map.vidHead) */
    return '<section class="pkpl-vids" aria-label="' + esc(lab) + '"><h2 class="pkpl-vh">' + esc(lab) + '</h2><div class="pkpl-vr">' + L.map(function (v, i) {
      var th = v.th || ('https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg');
      return '<div class="pkpl-vw"><button type="button" class="pkpl-vt" data-pk="vid" data-vk="' + esc(key) + '" data-i="' + i + '" aria-label="Play ' + esc(v.a) + ', Pickathon ' + v.y + '"><img src="' + esc(th) + '" alt="" loading="lazy"><span class="pkpl-pr0" aria-hidden="true"><i></i></span></button><button type="button" class="pkpl-vn" data-pk="act" data-n="' + esc(v.a) + '" data-y="' + esc(String(v.y)) + '"><b>' + esc(v.a) + '</b><small>Pickathon ' + v.y + '</small></button></div>';   /* Zale, Nov 22: no extra text; the picture plays, the name opens the artist page */
    }).join('') + (P.L.length > L.length ? '<button type="button" class="pkpl-vt pkpl-vall" data-pk="vall" data-h="' + k + '"><span><b>All ' + P.L.length + ' videos</b><small>at ' + esc(nm) + '</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' : '') + '</div>' + '</section>';
  }
  function storyIs(h, has) {   /* one story of the place (Zale, Nov 19): this year's headline, the place's one-liner, then this year's story and the place in one read; credits at the end */
    var by = h.by || {}, y = Object.keys(by).sort().pop(), st = y && by[y] && by[y].t ? by[y] : null;
    var j = function (d) { return Array.isArray(d) ? d.join(' ') : (d || ''); }, yr = st ? j(st.d) : '', ab = ddOf(h) || j(h.d), hk = has ? '' : (hookOf(h) || '');
    var body = [yr, ab].filter(Boolean).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    return '<section class="pkpl-yr"><p class="pkpl-sk">' + (st ? esc(kick(y)) : esc(h.n)) + '</p>' + (st ? '<h2>' + esc(st.t) + '</h2>' : '') + (hk ? '<p class="pkpl-ab1">' + esc(hk) + '</p>' : '') +
      (body ? '<div class="pkpl-more">' + body + '<button type="button" class="pkpl-rm" data-pk="rm" aria-expanded="false">Keep reading</button></div>' : '') + '<div class="pkpl-cred"></div></section>';
  }
  function yearIs(h) {   /* this year's story leads (Zale, Nov 19): kicker, headline, a few lines, Read more */
    var by = h.by || {}, y = Object.keys(by).sort().pop(), st = y && by[y]; if (!st || !st.t) return '';
    var bw = BYW && hkey(h) && BYW[hkey(h)] && BYW[hkey(h)][y], sd = (data().hoods[hkey(h)] || {}).by && bw ? bw : st.d; var tx = Array.isArray(sd) ? sd.join(' ') : (sd || '');
    return '<section class="pkpl-yr"><p class="pkpl-sk">' + esc(kick(y)) + '</p><h2>' + esc(st.t) + '</h2>' + (tx ? '<div class="pkpl-more"><p>' + esc(tx) + '</p><button type="button" class="pkpl-rm" data-pk="rm" aria-expanded="false">Keep reading</button></div>' : '') + (CARDS && CARDS._w && CARDS._w.wonders_2027 ? '<p class="pkpl-w27">' + esc(CARDS._w.wonders_2027) + '</p>' : '') + '</section>';
  }
  function xpAbout(k, XE, h) { var t = ((CARDS || {})._about || {})[XE]; t = t && (t[k] || t.all); if (!t) return ''; var L = XE === 'Architecture' ? 'Architecture' : XE;   /* Copy Review's block on what this experience is like here, from Pickathon's own stories (row design_neighborhoods-48) */
    return '<section class="pkpl-xa"><p class="pkpl-sk">' + esc(L + ' at ' + h.n) + '</p>' + (t.length < 300 ? '<p class="pkpl-wt">' + esc(t) + '</p>' : '<div class="pkpl-more"><p>' + esc(t) + '</p><button type="button" class="pkpl-rm" data-pk="rm" aria-expanded="false">Keep reading</button></div>') + '</section>'; }
  function whatIs(h, has) { var t = ddOf(h) || (Array.isArray(h.d) ? h.d.join(' ') : (h.d || '')), hk = has ? '' : (hookOf(h) || ''); if (!t && !hk) return '';
    var body = !t ? '' : t.length < 260 ? '<p class="pkpl-wt">' + esc(t) + '</p>' : '<div class="pkpl-more"><p>' + esc(t) + '</p><button type="button" class="pkpl-rm" data-pk="rm" aria-expanded="false">Keep reading</button></div>';   /* a short description shows whole */
    return '<div class="pkpl-what"><p class="pkpl-sk">' + esc((M0W.aboutKicker || 'About {place}').replace('{place}', h.n)) + '</p>' + (hk ? '<p class="pkpl-ab1">' + esc(hk) + '</p>' : '') + body + '</div>'; }
  var NB = [], STH = null;   /* places hopped through Nearby, for the X */
  function whatHap(k, h) {   /* Zale, Nov 28 11:37: before the 2027 lineup, no past lineups: the shape of a day here, read from the last posted schedule, naming no acts */
    var D = data(), A0 = Array.isArray(D.sets) ? D.sets : Object.keys(D.sets || {}).map(function (q) { return D.sets[q]; }), STH = STH || {}; var stOf = function (st) { if (STH[st] != null) return STH[st]; var sd = (D.stages || {})[st] || (Array.isArray(D.stages) ? D.stages.filter(function (z) { return z.id === st; })[0] : null), hk = sd && (sd.h || sd.hood); if (!hk) { var f = String(st).replace(/-/g, ''); hk = ids().filter(function (q) { return f === q || f.indexOf(q) === 0; })[0] || ''; } STH[st] = hk; return hk; }, S = A0.filter(function (x) { return x && x.s && (x.st === k || stOf(x.st) === k); });   /* stage ids (cherry-hill, lucky-barn, coyote-stage) belong to their neighborhood */
    if (!S.length) return '';
    var yr = S.reduce(function (m, x) { var y = x.s.slice(0, 4); return y > m ? y : m; }, '0'); S = S.filter(function (x) { return x.s.slice(0, 4) === yr; });
    var hr = function (s) { var t = s.slice(11, 16).split(':'), v = +t[0] + (+t[1]) / 60; return v < 5 ? v + 24 : v; };
    var W = M0W.whatWords || { music: 'bands', djs: 'DJ sets', wellness: 'runs, hikes and classes', literary: 'readings', comedy: 'comedy', family: 'kids’ programs', craft: 'workshops', food: 'food', art: 'art', curation: 'long-table dinners', drinks: 'drinks' };
    var LB = { music: 'Music', djs: 'DJs', wellness: 'Wellness', literary: 'Literary', comedy: 'Comedy', family: 'Family', craft: 'Craft', food: 'Food', art: 'Art', curation: 'Curation', drinks: 'Drinks' };
    var dayN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var dayTxt = function (L) { var ds = []; L.forEach(function (x) { var d = new Date(x.s.slice(0, 10) + 'T12:00:00').getDay(); if (x.s.slice(11, 13) < '05') d = (d + 6) % 7; if (ds.indexOf(d) < 0) ds.push(d); }); ds.sort(function (a, b) { return ((a + 3) % 7) - ((b + 3) % 7); }); return ds.length >= 3 ? dayN[ds[0]] + ' to ' + dayN[ds[ds.length - 1]] : ds.map(function (d) { return dayN[d]; }).join(' and '); };
    var t12 = function (v) { v = v % 24; var H = Math.floor(v), m = Math.round((v - H) * 60), ap = H < 12 ? 'AM' : 'PM'; H = H % 12 || 12; return H + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap; };
    var kinds = []; S.forEach(function (x) { if (kinds.indexOf(x.l) < 0) kinds.push(x.l); });
    var rowsH = [['Early', 0, 10], ['Midday', 10, 18], ['Night', 18, 30]].map(function (b) { var L = S.filter(function (x) { var v = hr(x.s); return v >= b[1] && v < b[2]; }); if (!L.length) return ''; var ks = []; L.forEach(function (x) { if (ks.indexOf(x.l) < 0) ks.push(x.l); }); var ws = ks.map(function (q) { return W[q] || q; }), line = ws.some(function (w) { return w.indexOf(',') >= 0; }) ? ws.join(' · ') : ws.length < 2 ? (ws[0] || '') : ws.slice(0, -1).join(', ') + ' and ' + ws[ws.length - 1];   /* visitor r1: kinds join as items, so 'runs, hikes and classes' stays whole */ line = line.charAt(0).toUpperCase() + line.slice(1); var lo = Math.min.apply(null, L.map(function (x) { return hr(x.s); })), hi = Math.max.apply(null, L.map(function (x) { return x.e ? hr(x.e) : hr(x.s) + 1; })); return { k: b[0], line: line, L: L }; }).filter(Boolean);
    var MR = []; rowsH.forEach(function (r) { var p = MR[MR.length - 1]; if (p && p.line === r.line) { p.k2 = r.k; p.L = p.L.concat(r.L); } else MR.push({ k: r.k, line: r.line, L: r.L }); });   /* visitor r1: day parts that read the same become one row, so a line never repeats */
    rowsH = MR.map(function (r) { var L = r.L, lo = Math.min.apply(null, L.map(function (x) { return hr(x.s); })), hi = Math.max.apply(null, L.map(function (x) { return x.e ? hr(x.e) : hr(x.s) + 1; })), lab = !r.k2 ? r.k : (r.k === 'Early' && r.k2 === 'Night' ? 'All day' : r.k + ' to ' + r.k2.toLowerCase()); return '<div class="pkpl-wh"><span class="pkpl-whk">' + lab + '</span><p>' + esc(r.line) + '<small>' + esc(dayTxt(L) + ', ' + t12(lo) + ' to ' + t12(hi)) + '</small></p></div>'; }).join('');
    return '<section class="pkpl-soon pkpl-whs" aria-label="What happens at ' + esc(h.n) + '"><p class="pkpl-sk">What happens at ' + esc(h.n) + '</p><h2>' + esc(M0W.dates || 'Thursday to Sunday, August 5 to 8') + '</h2><div class="pkpl-whc">' + kinds.map(function (q) { return '<span>' + esc(LB[q] || q) + '</span>'; }).join('') + '</div>' + rowsH + '<p class="pkpl-whn">' + esc(M0W.whatNote || 'Acts and times come with the 2027 lineup.') + '</p></section>';
  }
  function nearby(k) {   /* Zale, Nov 28: the closest neighborhoods, one tap to hop over (the X brings you back) */
    var b0 = box(k), cx = (b0[0] + b0[2]) / 2, cy = (b0[1] + b0[3]) / 2;
    var L = ids().filter(function (q) { return q !== k; }).map(function (q) { var b = box(q); return [q, Math.hypot((b[0] + b[2]) / 2 - cx, (b[1] + b[3]) / 2 - cy)]; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, 4);
    return '<section class="pkpl-near" aria-label="Nearby"><p class="pkpl-sk">Nearby</p><div>' + L.map(function (z) { return '<button type="button" data-pk="near" data-to="' + z[0] + '"><img src="' + esc(emb(z[0])) + '" alt=""><span>' + esc(data().hoods[z[0]].n) + '</span></button>'; }).join('') + '</div></section>';
  }
  function soon(k, XE, h, has) {
    if (has) return '';   /* the real schedule is showing: it is the 2027 card */   /* the 2027 schedule, summarized until it posts (Zale, Nov 19: more useful than every past year) */
    var HP = (data().hoodProg || {})[k], kinds = HP ? (HP.kinds || []).map(function (g) { return g[0]; }).filter(function (n) { return !/^(more|showcases)/i.test(n); }) : [];
    var lc = function (x) { return x.charAt(0).toLowerCase() + x.slice(1); }, what;
    var XW = { Music: 'music', DJs: 'DJ sets', Comedy: 'comedy', Literary: 'readings', Food: 'food', Drinks: 'drinks', Family: 'family fun', Wellness: 'wellness', Craft: 'craft', Art: 'art', Camping: 'camping' };
    if (!kinds.length) kinds = xpAt(k).filter(function (e) { return XW[e]; }).map(function (e) { return XW[e]; });   /* hoodProg dropped from the data (row -45): name what this place has from the same lists the experience panels use */
    var musicy = /legends|discoveries/i.test(kinds.join(' '));
    if (XE === 'Music') what = 'music from legends, discoveries and deep cuts';
    else if (XE && XE !== 'Architecture' && (musicy || !kinds.length)) what = ({ DJs: 'DJ sets', Comedy: 'comedy', Literary: 'readings and storytelling', Food: 'food and drink', Drinks: 'drinks' })[XE] || lc(XE);
    else if (musicy) what = 'music from legends, discoveries and deep cuts';
    else what = kinds.slice(0, 4).map(function (x) { return /^[A-Z]{2}/.test(x) ? x : lc(x); }).join(', ').replace(/, ([^,]*)$/, ' and $1') || (XE && XE !== 'Architecture' ? lc(XE) : 'programming');   /* Nov 24 panel test: never print the data key 'Architecture' to visitors */
    var am = (MI || []).filter(function (z) { return z[3] === k; }).map(function (z) { return z[0]; }).filter(function (x, i, a) { return a.indexOf(x) === i && x !== 'tent' && x !== 'gear'; });
    return '<section class="pkpl-soon" aria-label="2027 at ' + esc(h.n) + '"><p class="pkpl-sk">Schedule</p><h2>2027 at ' + esc(h.n) + '</h2><p>' + esc(M0W.soonLine ? M0W.soonLine.replace('{What}', what.charAt(0).toUpperCase() + what.slice(1)).replace('{place}', h.n) : 'Four days of ' + what + ' at ' + h.n + ', Thursday to Sunday, August 5 to 8. The full schedule posts with the 2027 lineup.') + '</p>' +
      (am.length ? '<div class="pkpl-sam">' + am.map(function (x) { return '<span><i class="pkpl-fi">' + amGlyph(x) + '</i>' + esc(AMN[x] || x) + '</span>'; }).join('') + '</div>' : '') + '</section>';
  }
  function alsoAt(k, XE, h) {   /* one tile per other experience at this place */
    if (!XE) return ''; var O = xpAt(k).filter(function (e) { return e !== XE; }); if (!O.length) return '';
    return '<section class="pkpl-also" aria-label="Also at ' + esc(h.n) + '"><h2>Also at ' + esc(h.n) + '</h2><div class="pkpl-at">' + O.map(function (e) {
      return '<button type="button" class="pkpl-ax pkpl-axc" data-pk="xp" data-e="' + esc(e) + '">' + xpIcon(e) + '<b>' + XN(e) + '</b></button>'; }).join('') + '</div></section>';   /* Nov 22: a side note in small chips, same look as the row */
  }
  function ringPlace(hero) { var pb = hero && $('.pkpl-cplay', hero), w = hero && ($('.pkpl-chi', hero) || $('.pkpl-chw', hero)); if (!pb) return; if (hero._tightFor !== TOP.i) { hero._tightFor = TOP.i; hero.classList.remove('pkpl-tight'); } pb.style.removeProperty('top'); pb.style.removeProperty('margin-top'); if (pb.hidden || !w) return; if (!wide() && !hero.classList.contains('pkpl-tight')) hero.classList.add('pkpl-tight');   /* Zale, Nov 29 21:20 (faces win): on phones a video card keeps the button centered and shows the act's name and year without the story line */   /* Zale, Nov 28 15:04: the play button sits in the true center of the photo; final round: never on the caption's words */
    requestAnimationFrame(function () { var H = hero.getBoundingClientRect(), C = w.getBoundingClientRect(), P = pb.getBoundingClientRect(); if (!H.height || !P.height) return; var capTop = C.top - H.top, half = P.height / 2, ctr = P.top - H.top + half; if (ctr + half + 16 <= capTop) return; if (capTop - 16 < P.height + 8 && !hero.classList.contains('pkpl-tight')) { hero.classList.add('pkpl-tight'); ringPlace(hero); return; }   /* no room above the words: the story line steps aside for this card so the button never sits on a word */
      pb.style.setProperty('margin-top', (-half) + 'px', 'important'); pb.style.setProperty('top', Math.max(half + 8, Math.round(capTop - 16 - half)) + 'px', 'important'); }); }
  function cardHi(z) { var c = z.c, k = top().h, H = (data().hoods || {})[k]; return '<p class="pkpl-ck">' + (H ? '<span class="pkpl-cpl"><img src="' + esc(emb(k)) + '" alt="">' + esc(H.n) + '</span><span class="pkpl-cdot" aria-hidden="true">\u00b7</span>' : '') + '<span class="pkpl-cxp">' + xpIcon(z.e) + XN(z.e) + '</span>' + (c.y ? '<span class="pkpl-cpy">' + (/^(Music|DJs|Comedy|Literary)$/.test(z.e) ? 'Played here ' : 'Photo from ') + esc(c.y) + '</span>' : '') + '</p><h2 class="pkpl-ct">' + esc(c.t) + '</h2>'   /* panel Dec 1: a past act must read as past, never as a 2027 booking */ + (c.b ? '<p class="pkpl-cb">' + esc(c.b) + '</p>' : ''); }
  function heroArm(el) {
    clearTimeout(TOP.timer); var hero = $('.pkpl-hero', el); if (!hero) return; hero._cs = el._cs || null; if (hero._cs) { TOP.i = el._c0 || 0; ringPlace(hero); setTimeout(function () { ringPlace(hero); }, 300); var f0 = $$('img', hero).filter(function (x) { return x.parentNode === hero; })[TOP.i]; if (f0) heroReady(f0).then(function (ok) { if (ok && f0.isConnected) { f0.classList.add('top'); requestAnimationFrame(function () { f0.classList.add('on'); }); } }); if (hero._cs.length < 2 || calm()) { cxRun(hero); return; } hero._loop = function step() { clearTimeout(TOP.timer); TOP.timer = setTimeout(function () { if (!hero.isConnected) return; if (document.hidden || hero._hold || hero.matches(':hover') || hero.contains(document.activeElement)) { step(); return; } heroShow(hero, (TOP.i + 1) % hero._cs.length); step(); }, HERO_MS); }; hero._loop(); return; }   /* Zale, Nov 28 14:03: the cards turn by themselves (every 6.5 s, 1.5 s crossfade, words travel with the photo); one-card places rotate extra photos of that moment instead */   /* cards never turn by themselves (Zale, Nov 24: like Home's picker); swipe, dots or arrows */
    var imgs = $$('img:not(.pkpl-nmrow img)', hero).filter(function (x) { return x.parentNode === hero; }); if (imgs.length > 1) heroReady(imgs[1]);
    if (imgs[0]) heroReady(imgs[0]).then(function (ok) { var f = imgs[0]; if (!ok || !f.isConnected || f.classList.contains('on') || TOP.i !== 0) return; requestAnimationFrame(function () { f.classList.add('top'); requestAnimationFrame(function () { f.classList.add('on'); }); }); });   /* the first photo fades in once it has decoded, never pops in over the dark frame (Zale, Nov 20) */
    if (imgs.length < 2 || calm()) return;
    (hero._loop = function step() { clearTimeout(TOP.timer); TOP.timer = setTimeout(function () { if (!hero.isConnected) return; if (document.hidden || hero.matches(':hover') || hero.contains(document.activeElement)) { step(); return; } heroShow(hero, (TOP.i + 1) % imgs.length); step(); }, HERO_MS); })();   /* the photo rotation itself, not layout */
  }
  function cxStop(hero) { clearTimeout(hero._cxt); hero._cxk = 0; var w = $('.pkpl-cx', hero); if (w) w.innerHTML = ''; }
  function cxRun(hero) {   /* Zale, Nov 25 ("photos now, Copy's cards later"): while a card is on screen, a few more photos of the same experience at the same place fade in under its words. The words stay; swiping still moves to the next card. Never with reduced motion, never under a clip */
    cxStop(hero); var z = hero._cs && hero._cs[TOP.i]; if (!z || z.c.v || !z.c.x || !z.c.x.length || calm()) return;
    var L = [[z.c.i, z.c.p]].concat(z.c.x), i0 = TOP.i, tk = hero._tok;
    (function step() { hero._cxt = setTimeout(function () {
      if (!hero.isConnected || TOP.i !== i0 || hero._tok !== tk) return; if (document.hidden || hero.matches(':hover') || hero.contains(document.activeElement)) { step(); return; }
      hero._cxk = (hero._cxk + 1) % L.length; var w = $('.pkpl-cx', hero);
      if (!w) { w = document.createElement('div'); w.className = 'pkpl-cx'; w.setAttribute('aria-hidden', 'true'); hero.insertBefore(w, $('.pkpl-shade', hero)); }
      if (hero._cxk === 0) { $$('img', w).forEach(function (x) { x.classList.remove('on'); }); setTimeout(function () { if (hero._cxk === 0) w.innerHTML = ''; }, HERO_FADE + 60); step(); return; }
      var im = document.createElement('img'); im.alt = ''; im.draggable = false; im.src = L[hero._cxk][0]; im.style.objectPosition = L[hero._cxk][1]; w.appendChild(im);
      heroReady(im).then(function (ok) { if (!im.isConnected) return; if (!ok) { im.remove(); step(); return; } requestAnimationFrame(function () { im.classList.add('on'); setTimeout(function () { $$('img', w).forEach(function (x) { if (x !== im) x.remove(); }); }, HERO_FADE + 60); step(); }); });
    }, HERO_MS); })();
  }
  function heroReady(im) {   /* the next photo is loaded and decoded before it fades in, so a fade never shows a blank */
    try { im.loading = 'eager'; } catch (x) {}
    var ld = (im.complete && im.naturalWidth) ? Promise.resolve(true) : new Promise(function (r) { var t = setTimeout(function () { r(false); }, 8000); im.addEventListener('load', function () { clearTimeout(t); r(true); }, { once: true }); im.addEventListener('error', function () { clearTimeout(t); r(false); }, { once: true }); });
    return ld.then(function (ok) { return ok && im.decode ? im.decode().then(function () { return true; }, function () { return true; }) : ok; });
  }
  document.addEventListener('pointerdown', function (e) { var h = e.target && e.target.closest && e.target.closest('#pkpl-top .pkpl-hero'); if (!h || h._held) return; h._held = 1; clearTimeout(TOP.timer); h._loop = function () { clearTimeout(TOP.timer); }; }, true);   /* visitor r1 (low vision): once the visitor touches the photo it stops turning, so its caption can be read at any pace; the arrows still step */
  document.addEventListener('mouseout', function (e) { var h = e.target && e.target.closest && e.target.closest('#pkpl-top .pkpl-hero'); if (h && !h.contains(e.relatedTarget) && h._loop) h._loop(); }, true);   /* r7: leaving the photo starts a full 6.5 s before the next turn */
  document.addEventListener('focusout', function (e) { var h = e.target && e.target.closest && e.target.closest('#pkpl-top .pkpl-hero'); if (h && !h.contains(e.relatedTarget) && h._loop) h._loop(); }, true);
  function heroShow(hero, i) {   /* Zale, Nov 19: a true crossfade. The new photo fades in on top; the one under it stays fully visible until the fade ends, then drops out unseen. No dark dip between photos */
    var imgs = $$('img', hero).filter(function (x) { return x.parentNode === hero; }); var nx = imgs[i]; if (!nx) return;
    var tok = (hero._tok = (hero._tok || 0) + 1); TOP.i = i; cxStop(hero);
    if (hero._cs && hero._cs[i]) { var hi = $('.pkpl-chw', hero), pb = $('.pkpl-cplay', hero); if (hi) { clearTimeout(hi._ft); hi.classList.add('pkpl-wfade'); hi._ft = setTimeout(function () { if (tok !== hero._tok) return; hi.innerHTML = cardHi(hero._cs[i]); ringPlace(hero); hi.classList.remove('pkpl-wfade'); }, calm() ? 0 : 450); } if (pb) pb.hidden = !hero._cs[i].c.v; ringPlace(hero); }   /* the card's words travel with its photo */
    $$('.pkpl-dots button', hero).forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    heroReady(nx).then(function (ok) {
      if (tok !== hero._tok || !hero.isConnected) return;
      if (!ok) return;
      imgs.forEach(function (x) { x.classList.remove('top'); });
      nx.classList.add('top'); requestAnimationFrame(function () { nx.classList.add('on'); });
      clearTimeout(hero._xt); hero._xt = setTimeout(function () { if (tok !== hero._tok) return; cxRun(hero); imgs.forEach(function (x) { if (x !== nx && x.classList.contains('on')) { x.classList.add('cut'); x.classList.remove('on'); void x.offsetWidth; x.classList.remove('cut'); } }); var nn = imgs[(i + 1) % imgs.length]; if (nn) heroReady(nn); }, HERO_FADE + 60);
    });
  }
  /* phone and portrait tablet: the sheet. Its scroll is the phone scroller: the space above it is see-through, so dragging the sheet down shows the map and dragging it up opens the page */
  function scroller() { return document.getElementById('pk-scroll-phone'); }
  function sheetVars() {   /* the map's height: the phone scroller, or the window under the sticky desktop header */
    var sc = scroller(), vh, hd = 0;
    if (sc) vh = sc.clientHeight; else { var h = document.querySelector('#root header'); hd = h && getComputedStyle(h).position === 'sticky' ? h.offsetHeight : 0; vh = window.innerHeight - ((top().r === 'hoods' || top().r === 'hood') && h ? Math.max(hd, Math.round(h.getBoundingClientRect().bottom)) : hd); }
    var k = vh + '|' + hd; if (k === sheetVars._k) return; sheetVars._k = k;
    document.documentElement.style.setProperty('--pkpl-vh', vh + 'px'); document.documentElement.style.setProperty('--pkpl-hd', hd + 'px'); document.documentElement.style.setProperty('--pkpl-open', openH(vh) + 'px');
  }
  var lastHood = '';
  function xbVar() { if (!M || wide()) return; var x = $('.pkpl-xb', M.el); if (x && x.offsetHeight) document.documentElement.style.setProperty('--pkpl-xbh', (x.offsetHeight + 5) + 'px'); }   /* tablet: the row can be two lines on a neighborhood page */
  function hhVar() { var hd = document.querySelector('#root header'); if (!hd || !wide()) return; var t = document.getElementById('pkpl-top'), sc = t && t.parentElement, inner = sc && sc !== document.body && /(auto|scroll)/.test(getComputedStyle(sc).overflowY); document.documentElement.style.setProperty('--pkpl-hh', (inner ? 0 : hd.offsetHeight) + 'px'); }   /* Nov 24 panel test: in the app shell (1024 and tablets) the page scrolls inside a box that already starts under the header, so the sticky back link sits at its top, not a header height lower */
  function settleSheet() { xbVar(); setTimeout(xbVar, 300); hhVar();   /* a new place opens with the sheet at about 60% (55% on portrait tablet) */
    var t = top(); if (t.r !== 'hood' || wide()) { lastHood = t.r === 'hood' ? t.h : ''; return; }
    if (lastHood === t.h) return; var prevHood = lastHood; lastHood = t.h;
    var sc0 = scroller(); if (sc0) sc0.scrollTop = 0; var kf = KEEPFOLD; KEEPFOLD = false; var raised = RAISE; RAISE = false; var keepFold = prevHood ? (raised ? false : SHEETFOLD) : false, keepY = prevHood && !raised ? SHEETY : 0; setFold(keepFold); if (prevHood && !keepFold && keepY < 0) { var ce1 = cardEl(); if (ce1) { ce1.classList.add('pkpl-anim'); setY(ce1, keepY); SHEETY = keepY; } } return;   /* Zale, Nov 25: the sheet is the visitor's to control. Picking another neighborhood (a tap on the map, the arrows) keeps it folded or open exactly as they left it; it only opens by itself when you first arrive from the map list */   /* Zale, Nov 22: stepping from the folded bar stays folded */   /* the card is pinned on phone; the page never scrolls to place it */
    var sc = scroller(), sp = document.getElementById('pkpl-sp'); if (!sc || !sp) return;
    var set = function () { if (!sp.isConnected) return; var vh = sc.clientHeight, f = window.innerWidth >= 700 ? 0.55 : 0.6; sc.scrollTop = Math.max(0, sp.offsetTop + sp.offsetHeight - Math.round(vh * (1 - f))); };
    var touched = false, mv = function () { touched = true; };
    ['touchstart', 'wheel', 'keydown', 'pointerdown'].forEach(function (k) { window.addEventListener(k, mv, { once: true, passive: true, capture: true }); });
    set(); requestAnimationFrame(set); setTimeout(function () { if (!touched) set(); }, 120);   /* once, after the app's own scroll-to-top for a new page */
  }

  /* the page never pinch-zooms (Zale, Nov 20): the map does its own pinch. iOS ignores user-scalable=no, so the Safari gesture is stopped here too */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) { document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });

  /* ---------- keeping in step with the app ---------- */
  function mount() { words();
    var isle = document.getElementById('pkpl'), t = top();
    document.body.classList.toggle('pkpl-on', !!isle);
    document.body.classList.toggle('pkpl-hood', !!isle && t.r === 'hood');
    if (isle && t.r === 'hood' && M) { var xr7 = $('.pkpl-xb', M.el); if (xr7) xr7.style.bottom = ''; }   /* the map sheet lifts the row; on a neighborhood page it goes back to just above the nav */
    document.body.classList.toggle('pkpl-wide', !!isle && wide());
    document.body.classList.toggle('pkpl-panel', !!isle && wide() && PANEL); if (PANEL) document.documentElement.style.setProperty('--pkpl-pw', lw() + 'px');
    document.body.classList.toggle('pkpl-touch', !!isle && wide() && PANEL && !!(window.matchMedia && matchMedia('(pointer: coarse)').matches));   /* Nov 28: a sideways tablet gets the phone's round buttons, no header or tabs */
    if (!isle) { lastHood = ''; return; }
    if (!data()) return;
    if (!M) makeMap();
    if (landedOnFarm() && !M._wel) { M._wel = 1; var D0 = data() || {}, XW = (D0.xpWords && D0.xpWords.home) || {}, t0 = top(), hn0 = t0.r === 'hood' && D0.hoods && D0.hoods[t0.h] ? D0.hoods[t0.h].n : '';
      var wl = document.createElement('section'); wl.className = 'pkpl-welcome'; wl.setAttribute('aria-label', 'Welcome to Pickathon');
      wl.innerHTML = '<button type="button" class="pkpl-wx" aria-label="Close">\u00d7</button><p class="pkpl-wk"><img src="logo27-gold.png" alt="">' + esc(M0W.welcomeKick || 'Pickathon · Aug 5–8, 2027 · Happy Valley, Oregon') + '</p><h2>' + esc(M0W.welcomeHead || 'Summer camp for your soul') + '</h2><p class="pkpl-wl">' + esc(M0W.welcome || XW.campIntro || 'Each year, Pickathon builds a city of neighborhoods. Then it\u2019s gone.') + '</p><div class="pkpl-wb"><button type="button" class="pk-cta pri" data-w="in">' + esc(hn0 ? 'Step inside ' + hn0 : 'Explore the farm') + '</button></div>';   /* Zale Dec 2 (design_home-89): no Tickets button on the welcome card */
      M.el.appendChild(wl); document.body.classList.add('pkpl-welc');
      var wph = function (n) { var hh = t0.h && D0.hoods && D0.hoods[t0.h], im = $('#pkpl-top .pkpl-hero img'), src = (hh && hh.hi) || (im && (im.currentSrc || im.getAttribute('src'))); /* Zale Dec 2 20:12: the welcome photo is the place itself (its build), not the first card, which can be an artist */ if (!src && t0.h && n < 12) { setTimeout(function () { wph(n + 1); }, 250); return; } if (!src) return; var f = document.createElement('div'); f.className = 'pkpl-wph'; f.style.backgroundImage = 'url(' + JSON.stringify(src) + ')'; wl.insertBefore(f, wl.firstChild); fetch('focus-hero.json').then(function (r) { return r.json(); }).then(function (J) { var q = J[src]; f.style.backgroundPosition = q ? q[0] + '% ' + q[1] + '%' : 'center 40%'; }).catch(function () {});   /* Zale 20:17: the subject-crop rule applies here too */ wl.classList.add('pkpl-wph-on'); }; wph(0);   /* Zale, Nov 29 21:40: the card leads with a photo of that place (the first photo on its card: its build, people in it) */
      var gone = M.welGone = function () { M.welGone = null; if (!wl.isConnected) return; wl.classList.add('pkpl-gone'); document.body.classList.remove('pkpl-welc'); setTimeout(function () { wl.remove(); }, 350); };
      wl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; e.stopPropagation(); gone(); if (b.getAttribute('data-w') === 'tix') go('tickets'); }); }   /* Zale, Nov 29 21:18: a shared link is a funnel for a new visitor: Home's "Summer camp for your soul" in one card (what Pickathon is, when, where), then step inside the place or go to tickets; words: Copy Review keys welcomeKick, welcomeHead, welcome */
    if (M.el.parentNode !== isle) { isle.appendChild(M.el); }
    sheetVars(); layout();
    if (M._tw !== wide()) { M._tw = wide(); titleDraw(); }   /* first paint and phone/desktop switch: the title's words and buttons */
    var hx = window.__pkMapXP; if (hx) { window.__pkMapXP = '';   /* Nov 28 (design_home-71): read BEFORE drawTop, so a place opened from a Home experience card opens on that experience's cards and chip (it opened on Wonders because the card was drawn first). Zale Nov 22 01:03: Home's 'Find Music in 9 neighborhoods' opens the map with Music picked; a place opened from Home keeps the experience (design_home-34) */
      if (XO.indexOf(hx) >= 0) { if (t.r === 'hoods') { if (M.xp !== hx) setTimeout(function () { if (M.xp !== hx) xpPick(hx); }, 0); } else if (t.r === 'hood') { M.xp = hx; setTimeout(function () { go('hoods', null, true); setTimeout(function () { if (M.xp !== hx || !$('.pkpl-gcov', M.el)) xpPick(hx); }, 60); }, 0); } } }   /* Zale, Dec 1: from Home's experience cards a visitor chose a guide, not a place: open the guide (below) */
    if (t.r === 'hood' && !M.cur && !wide()) { var ps0 = $('.pkpl-ps', M.el); M.psBack = { ps: M.ps == null ? 1 : M.ps, sc: M.psSc || (ps0 ? ps0.scrollTop : 0) }; }   /* final round: remember the sheet's height and scroll when a place opens from it */
    if (!M._scw) { M._scw = 1; M.el.addEventListener('scroll', function (e) { if (e.target.classList && e.target.classList.contains('pkpl-ps') && top().r === 'hoods') M.psSc = e.target.scrollTop; }, true); }
    drawTop();
    if (t.r === 'hood' && t.h && t.h !== M.cur && HH.shapes[t.h]) { if (M.title) { M.title = false; M.el.classList.add('pkpl-notitle'); } frame(t.h, !M.s); }   /* arriving at a place shows it, never the title screen */
    if (t.r === 'hoods' && M.cur) { M.was = M.cur; M.cur = ''; M.hot = ''; $$('.pkpl-hot', M.el).forEach(function (r) { r.classList.remove('pkpl-hot'); }); var bd9 = $('.pkpl-body', M.el), pd9 = bd9 && $('.pkpl-pd', bd9); if (bd9) bd9._hk = null; if (pd9 && bd9._sum) { pd9.textContent = bd9._sum; pd9.classList.remove('on'); } var from9 = M.was; if (wide() && from9 && bd9) { var r9 = $('.pkpl-pr[data-hp="' + from9 + '"]', bd9); if (r9 && pd9) { var xl9 = M.xp ? xpLine(M.xp, from9) : ''; if (xl9) { pd9.innerHTML = '<b>' + esc(data().hoods[from9].n) + '</b> ' + esc(xl9); } } if (r9) { r9.classList.add('pkpl-was'); setTimeout(function () { r9.classList.remove('pkpl-was'); }, 4000); } } if (v2p()) { var pb9 = M.psBack; M.psBack = null; M.ps = pb9 ? pb9.ps : 1; titleDraw(); psPlace(); if (pb9 && pb9.sc) { var ps9 = $('.pkpl-ps', M.el); if (ps9) [60, 400].forEach(function (d) { setTimeout(function () { var q = $('.pkpl-ps', M.el); if (q && !top().h) q.scrollTop = pb9.sc; }, d); }); }   /* final round: closing a place (X or Back) returns the sheet to the height and scroll the visitor left */ var mo2 = $('.pkpl-psmore', M.el); if (mo2) mo2.textContent = litSet().length === 1 ? 'See it' : 'See them'; }   /* round 2 #5 */ lit(); if (M.xp || M.amen) fitLit(); setTimeout(xbShow, 60); }   /* closing a card: back to the map you left, the experience's places lit, the sheet half open and the pick in view (review Nov 22 #1) */   /* closing a card: back to the experience's places, lit */
    settleSheet(); dedupe(); shape(); backMap(); setTimeout(railArrows, 600);
    var full = $('[data-pl="full"]', M.el); if (full) full.hidden = !M.cur && !M.amen && !(M.s > startView()[0] * 1.15);
    moreCue();
  }
  /* desktop scroll cue (Zale, Nov 20): the bottom of the panel fades out while more of the page is below; it clears at the end. Static, no icon. */
  function moreEl() {
    var b = document.getElementById('pkpl-more');
    if (b && b.isConnected) return b;
    b = document.createElement('div'); b.id = 'pkpl-more'; b.setAttribute('aria-hidden', 'true');
    document.body.appendChild(b);
    return b;
  }
  function moreScroller() {   /* the panel scroller on desktop, or the window when the page itself scrolls */
    var d = document.getElementById('pk-scroll-desk');
    if (d && d.scrollHeight > d.clientHeight + 4) return d;
    return document.scrollingElement || document.documentElement;
  }
  function moreCue() {
    if (!moreCue._on) { moreCue._on = 1; document.addEventListener('scroll', moreCue, true); window.addEventListener('resize', moreCue); }
    var on = document.body.classList.contains('pkpl-wide') && document.body.classList.contains('pkpl-hood');
    var b = on ? moreEl() : document.getElementById('pkpl-more');
    if (!b) return;
    var el = on ? moreScroller() : null;
    b.classList.toggle('pkpl-more-on', !!el && el.scrollTop + el.clientHeight < el.scrollHeight - 24);
  }
  function railArrows() {   /* round 3: on desktop every sideways rail on a neighborhood page gets ‹ › arrows, since a mouse can't swipe */
    if (!wide() || top().r !== 'hood') return;
    var root = document.getElementById('pk-scroll-desk') || document.getElementById('root'); if (!root) return;
    $$('#pkpl-top .pkpl-vr, #pkpl-top .pkpl-at, section.pk-hd-w *', root).forEach(function (r) {
      if (r._ra || r.scrollWidth <= r.clientWidth + 20) return; var cs = getComputedStyle(r); if (!/(auto|scroll)/.test(cs.overflowX)) return;
      r._ra = 1; var par = r.parentElement; par.classList.add('pkpl-rail');
      var mk = function (dir) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pkpl-rarr ' + dir; b.setAttribute('aria-label', dir === 'l' ? 'Scroll back' : 'Scroll on'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (dir === 'l' ? 'M15 5 8 12l7 7' : 'M9 5l7 7-7 7') + '"/></svg>'; b.addEventListener('click', function (e) { e.stopPropagation(); r.scrollBy({ left: (dir === 'l' ? -1 : 1) * r.clientWidth * 0.8, behavior: calm() ? 'auto' : 'smooth' }); }); par.appendChild(b); return b; };
      var bl = mk('l'), br = mk('r'), upd = function () { bl.hidden = r.scrollLeft < 8; br.hidden = r.scrollLeft + r.clientWidth >= r.scrollWidth - 8; var t = r.offsetTop + r.offsetHeight / 2; bl.style.top = br.style.top = t + 'px'; };
      r.addEventListener('scroll', upd, { passive: true }); upd();
    });
  }
  function shape() {   /* one clean page (Zale, Nov 19): fold the page's long description into the card with Read more, drop the duplicate video and summer boxes, credits into the story, walk times into the map card */
    if (top().r !== 'hood') return; var w = document.querySelector('#root section.pk-hd-w'), card = document.getElementById('pkpl-top'); if (!w || !card) return;
    var tgt = card.querySelector('.pkpl-cred'), who = w.querySelector('.pk-hd-who');
    if (tgt && who && !tgt.firstChild) { var cr = who.querySelector('.pk-hd-creds'), bt = who.querySelector('.pk-hd-pitch .pk-cta');
      if (cr) { var lb = document.createElement('p'); lb.className = 'pkpl-sk'; lb.textContent = 'Who built it'; tgt.appendChild(lb); tgt.appendChild(cr.cloneNode(true)); }
      var cnl = (DSW && HKW && hkey(data().hoods[top().h]) && (WCN[top().h] || '')) || ''; if (cnl) { var cp = document.createElement('p'); cp.className = 'pkpl-cnl'; cp.textContent = cnl; tgt.appendChild(cp); }
      if (bt) { var b2 = bt.cloneNode(true); b2.className = 'pk-cta sec pkpl-bw'; b2.addEventListener('click', function () { bt.click(); }); tgt.appendChild(b2); } }
  }
  function backMap() {   /* end of a neighborhood page: the map again; tap it to go back to how you came in (Zale, Nov 19) */
    var old = document.getElementById('pkpl-back'), t = top(), k = t.h;
    if (t.r !== 'hood' || !k || !HH.shapes[k]) { if (old) old.remove(); return; }
    var w = document.querySelector('#root section.pk-hd-w'); if (!w) return;
    var anchor = w.nextElementSibling && /partners/i.test(w.nextElementSibling.textContent || '') ? w.nextElementSibling : w;
    var xe = (TOP.xp && TOP.xp !== 'Architecture') ? TOP.xp : (M && M.xp) || '', key = k + '|' + xe;
    if (old && old._key === key && old.previousElementSibling === anchor) return; if (old) old.remove();
    var b = box(k), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, bw = Math.max(b[2] - b[0], b[3] - b[1]) * 2.6, bh = bw * 0.55;
    var vb = (cx - bw / 2) + ' ' + (cy - bh / 2) + ' ' + bw + ' ' + bh;
    var d = document.createElement('section'); d.id = 'pkpl-back'; d._key = key; d.className = 'pkpl-back';
    d.innerHTML = '<button type="button" aria-label="Back to the map' + (xe ? ': ' + esc(xe) + ' at Pickathon' : '') + '"><svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href="farmmap/' + (PAL27 ? 'map5.webp?v=5' : 'map2.webp?v=3') + '" x="0" y="0" width="' + W + '" height="' + H + '"/><path d="' + HH.shapes[k] + '" fill="rgba(255,236,170,.12)" stroke="#FFE7A3" stroke-width="' + (bw / 160) + '" stroke-linejoin="round"/></svg>' +
      '<span class="pkpl-bk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>' + (xe ? 'Back to ' + esc(xe) + ' at Pickathon' : 'Back to the map') + '</span></button>';
    d.querySelector('button').addEventListener('click', function () { if (M && xe) M.xp = xe; go('hoods'); });
    var lk = w.querySelector('.pk-hd-links'); if (lk) { var l2 = lk.cloneNode(true); l2.className = 'pk-hd-links pkpl-walk'; l2.querySelectorAll('button').forEach(function (x, i) { var src = lk.querySelectorAll('button')[i]; x.addEventListener('click', function () { src.click(); }); }); d.appendChild(l2); }
    anchor.parentNode.insertBefore(d, anchor.nextSibling);
  }
  function dedupe() { var d = document.querySelector('.pk-hd-desc0'), h = data().hoods[top().h || ''] || {}; if (d) d.classList.toggle('pkpl-dup', !!hookOf(h) && fold(d.textContent).trim() === fold(hookOf(h)).trim()); }
  function onClick(e) {
    var b = e.target.closest ? e.target.closest('[data-pk]') : null; if (!b || !b.closest('#pkpl-top')) return;
    var a = b.getAttribute('data-pk');
    if (a === 'step') { var ce0 = cardEl(); KEEPFOLD = !wide() && !!(ce0 && ce0.classList.contains('pkpl-folded')); FROM = null; if (TOP.xp && TOP.xp !== 'Architecture' && M) M.xp = TOP.xp; go('hood', { h: b.getAttribute('data-to') }, top().r === 'hood'); return; }   /* the arrows keep the experience: next Wellness place, and so on */
    if (a === 'close') { var S1 = site().stack || [], pv = S1[S1.length - 2], ap = app();   /* test r3: the X decides from the route stack: one step back when the entry under the place is another place or the Farm, else the Farm replaces the place (a place opened straight from Home or a shared link) */
      if (pv && ap && ap.back && (pv.r === 'hood' || pv.r === 'hoods')) { if (NB.length) NB.pop(); ap.back(); return; }
      NB = []; go('hoods', null, true); return; }
    if (a === 'near') { NB.push(top().h); go('hood', { h: b.getAttribute('data-to') }); return; }
    if (a === 'cplay') { var el9 = document.getElementById('pkpl-top'), cs9 = (el9 && el9._cs) || [], z9 = cs9[TOP.i];   /* Dec 2 (Zale): play stays in this neighborhood: the reel's own videos from the tapped card on, then more of this place's videos from the catalog; never the sitewide radio */
      if (z9 && z9.c.v && window.__pkRadio) { var seen9 = {}, Q9 = [], add9 = function (u, c) { if (u && !seen9[u]) { seen9[u] = 1; Q9.push({ u: u, c: c }); } };
        cs9.slice(TOP.i).concat(cs9.slice(0, TOP.i)).forEach(function (z) { if (z && z.c && z.c.v) add9(z.c.v, z.c.t + ' \u00b7 Pickathon ' + z.c.y); });
        try { var pl9 = vidPool(top().h, TOP.xp || 'Music').L.slice().sort(function () { return Math.random() - .5; }).slice(0, 12); pl9.forEach(function (v) { add9(vidU(v), v.a + ' \u00b7 Pickathon ' + v.y); }); } catch (e9) { }
        window.__pkRadio(Q9, '', true); } else if (z9 && z9.c.v && window.__pkPlayVid) window.__pkPlayVid(z9.c.v, z9.c.t + ' \u00b7 Pickathon ' + z9.c.y); return; }
    if (a === 'tosched') { var sc9 = document.querySelector('#pkpl-top .pkpl-soon, #pkpl-top .pkpl-sc'); if (sc9) sc9.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); return; }
    if (a === 'q') { var ab = b.parentNode; if (ab && ab.classList.contains('pkpl-acts2')) $$('button', ab).forEach(function (x) { x.classList.toggle('pri', x === b); if (x.getAttribute('data-pk') === 'q') x.setAttribute('aria-current', x === b ? 'true' : 'false'); });   /* final round: the button you tapped is the lit one */
      var cq = cardEl(), sel = { soon: ['.pkpl-sc', '.pkpl-soon', '.pkpl-what'], more: ['.pkpl-xa', '.pkpl-what', '.pkpl-soon'], info: ['.pkpl-what', '.pkpl-xa', '.pkpl-yr'] }[b.getAttribute('data-to')] || [], tq = null; if (!wide() && window.__pkplPullUp) window.__pkplPullUp(); sel.some(function (q) { tq = cq && $(q, cq); return tq; });
      if (tq) { if (cq.classList.contains('pkpl-folded')) setFold(false); setTimeout(function () { tq.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); }, 60); } return; }   /* Zale, Nov 24: quick links under the card pull you down the page (Schedule, More about) */
    if (a === 'photo') { var heroP = b.closest('.pkpl-hero'), nP = (heroP._cs && heroP._cs.length) || $$('img', heroP).filter(function (x) { return x.parentNode === heroP; }).length || 1; clearTimeout(TOP.timer); heroShow(heroP, ((TOP.i || 0) + (+b.getAttribute('data-d')) + nP) % nP); if (heroP._loop) heroP._loop(); return; }   /* Nov 29 (design review r5): photo arrows for mouse and keyboard */
    if (a === 'dot') { var hero = b.closest('.pkpl-hero'); clearTimeout(TOP.timer); heroShow(hero, +b.getAttribute('data-i')); if (hero._loop) hero._loop(); return; }
    if (a === 'day') { TOP.day = b.getAttribute('data-d'); TOP.all = false; drawTop(); return; }
    if (a === 'whole') { TOP.all = !TOP.all; drawTop(); return; }
    if (a === 'ptile') { var shp = document.querySelector('#pkpl-top .pkpl-sheet'), yp = shp ? shp.scrollTop : 0; TOP.xp = b.getAttribute('data-e'); TOP.pd = ''; TOP.kk = ''; TOP.all = false; drawTop(); if (shp) shp.scrollTop = yp; return; }
    if (a === 'pxp') { var shx = $('#pkpl-top .pkpl-sheet'), yx = shx ? shx.scrollTop : 0; TOP.xp = b.getAttribute('data-e') || ''; drawTop(); var shy = $('#pkpl-top .pkpl-sheet'); if (shy) holdY(shy, yx); return; }   /* Dec 3: Everything or one guide, the screen holds still */
    if (a === 'pnav') { var tg9 = document.getElementById(b.getAttribute('data-to')), shn = $('#pkpl-top .pkpl-sheet'), nv9 = $('#pkpl-top .pkpl-pnv'); if (tg9 && shn) { if (window.__pkplPullUp) window.__pkplPullUp(); setTimeout(function () { shn.scrollTo({ top: shn.scrollTop + tg9.getBoundingClientRect().top - shn.getBoundingClientRect().top - (nv9 ? nv9.offsetHeight : 0) - 4, behavior: calm() ? 'auto' : 'smooth' }); }, 40); } return; }
    if (a === 'pday') { jumpDay('#pkpl-top', b.getAttribute('data-d')); return; }
    if (a === 'plisten') { var lb = $$('.pk-lsn-b').filter(function (x) { return x.offsetParent !== null; })[0] || $('.pk-lsn-b'); if (lb) lb.click(); return; }   /* Zale Dec 2: the same Listen as the header, from the place's schedule */
    if (a === 'kchip') { TOP.kk = b.getAttribute('data-k') || ''; var shk = document.querySelector('#pkpl-top .pkpl-sheet'), y9 = shk ? shk.scrollTop : 0; drawTop(); if (shk) shk.scrollTop = y9; return; }
    if (a === 'lst') { lstOpen(b.getAttribute('data-app')); return; }
    if (a === 'up') { if (TOP.xp && TOP.xp !== M.xp) { M.xp = TOP.xp; M.cur = ''; } go('hoods'); return; }   /* panel test Nov 24: back returns to the experience this page shows, as its label says */
    if (a === 'rm') { var mo = b.closest('.pkpl-more'), o = mo.classList.toggle('open'); b.textContent = o ? 'Show less' : 'Keep reading'; b.setAttribute('aria-expanded', o); return; }
    if (a === 'vid') { var L = VPK[b.getAttribute('data-vk')] || [], i0 = +b.getAttribute('data-i') || 0, Q = L.slice(i0).concat(L.slice(0, i0)).map(function (v) { return { u: vidU(v), c: v.a + ' · Pickathon ' + v.y }; });
      if (window.__pkRadio) window.__pkRadio(Q, '', true); else if (false) ; else if (Q[0] && window.__pkPlayVid) window.__pkPlayVid(Q[0].u, Q[0].c); return; }   /* tap one: the five play in a row */
    if (a === 'vall') { go('watch', { hood: b.getAttribute('data-h') }); return; }
    if (a === 'dgrab') {   /* Zale, Nov 22: on desktop the neighborhood card rises over the experiences; the handle covers or shows them */
      var sh = $('#pkpl-top .pkpl-sheet'), gx = $('#pkpl-top .pkpl-hxr'); if (!sh || !gx) return;
      var gb = gx.getBoundingClientRect(), st = sh.getBoundingClientRect(), covered = st.top < gb.bottom - 8;
      window.scrollBy({ top: covered ? -(gb.bottom - st.top) : (st.top - gb.top), behavior: calm() ? 'auto' : 'smooth' }); return; }
    if (a === 'act') { go('act', { n: b.getAttribute('data-n'), y: b.getAttribute('data-y') || '' }); return; }   /* the video row's names lead to the artist page */
    if (a === 'xprow') { xpPick(b.getAttribute('data-e')); return; }   /* same rule as the phone row: to the map with that experience lit */
    if (a === 'tix') { go('tickets'); return; }
    if (a === 'star') { var sid = b.getAttribute('data-id'); if (STARS[sid]) delete STARS[sid]; else STARS[sid] = 1; starSave(); var on9 = !!STARS[sid]; b.classList.toggle('on', on9); b.setAttribute('aria-pressed', String(on9)); return; }   /* Dec 2 (Zale): the star starts here, on a session; prototype keeps stars on this device only until My Pickathon's stars are approved */
    if (a === 'nbjump') { var tg = document.getElementById(b.getAttribute('data-to')), shj = $('#pkpl-top .pkpl-sheet'); if (tg && shj) shj.scrollTo({ top: tg.offsetTop - 8, behavior: calm() ? 'auto' : 'smooth' }); return; }
    if (a === 'nbk') { var nl = $('#pkpl-top .pkpl-nbl'); if (nl && b.getAttribute('data-b')) nl.textContent = b.getAttribute('data-b'); $$('#pkpl-top .pkpl-nbt').forEach(function (x) { x.classList.toggle('on', x === b); }); var dt = $('#pkpl-top .pkpl-dots [data-i="' + b.getAttribute('data-i') + '"]'); if (dt) dt.click(); var shk = $('#pkpl-top .pkpl-sheet'); if (shk) shk.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); return; }
    if (a === 'bwp') { go('build'); return; }
    if (a === 'xp') { TOP.tap = !!b.closest('.pkpl-nb'); TOP.xp = b.getAttribute('data-e'); TOP.all = false; if (M) { M.xp = TOP.xp; lit(); } var sc = scroller(); drawTop(); xbDraw(); var sh = $('#pkpl-top .pkpl-sheet'); if (sh) sh.scrollTop = 0; if (wide()) { var msc = moreScroller(); if (msc) msc.scrollTop = 0; } shape(); return; }   /* round 3: the switch is seen (back to the photo), credits stay */   /* Zale, Nov 22: switching here also switches the row and the map */
  }
  /* sideways swipe on the sheet steps to the next place (phone, tablet; a mouse drag on desktop) */
  (function swipe() {
    var s = null;
    document.addEventListener('pointerdown', function (e) { var t = e.target.closest && e.target.closest('#pkpl-top .pkpl-hero'); s = t ? { x: e.clientX, y: e.clientY, t: Date.now() } : null; }, true);
    document.addEventListener('pointerup', function (e) { if (!s) return; var dx = e.clientX - s.x, dy = e.clientY - s.y, dt = Date.now() - s.t; s = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6 && dt < 700) { var hero = $('#pkpl-top .pkpl-hero'); if (!hero) return; var n = $$('img', hero).filter(function (x) { return x.parentNode === hero; }).length; if (n < 2) return; clearTimeout(TOP.timer); heroShow(hero, ((TOP.i || 0) + (dx < 0 ? 1 : -1) + n) % n); if (hero._loop) hero._loop(); } }, true);   /* Zale, Nov 24 panel test: a sideways swipe on the photo shows the next photo, as the dots promise; the next place is the name bar swipe and the arrows */
  })();
  document.addEventListener('touchend', function (e) { if (e.target && e.target.closest && e.target.closest('#pkpl-top .pkpl-hero')) e.stopPropagation(); }, true);   /* Nov 24: the site's older hood-page swipe (index.html) would step to the next place; on the photo the swipe belongs to the photos */
  /* the phone card: the bar is the handle; drag it down to fold, up to open, or tap it to flip */
  function cardEl() { return document.getElementById('pkpl-top'); }
  function sab() { var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pk-sab')) || 0; return Math.max(v, 8) + 14; }   /* Dec 2 (Zale): a folded sheet sits clear of the phone's swipe-home strip */
  function foldY() { var c = cardEl(), b = c ? parseFloat(getComputedStyle(c).bottom) || 0 : 0; return sheetOpen() - 56 - (V2 && !wide() ? sab() : 0) + (V2 && !wide() ? 0 : b); }   /* Nov 22: on phone the folded bar sits right above the experience row, which stays above the nav */   /* folded: only the bar with the logo and name shows above the tab bar (Zale, Nov 21) */
  var KEEPFOLD = false;
  var SHEETFOLD = false, SHEETY = 0, MINI = false, RAISE = false;   /* Zale, Nov 25 02:27: the phone sheet has two states, full or pulled down to a banner; MINI is the visitor's last choice and both sheets (experience list, neighborhood page) follow it */
  function setFold(f) { SHEETFOLD = !!f; MINI = !!f; SHEETY = f ? foldY() : 0; var el = cardEl(); if (!el) return; el.classList.add('pkpl-anim'); el.classList.toggle('pkpl-folded', !!f); el.classList.remove('pkpl-full'); el.style.setProperty('--pkpl-y', (f ? foldY() : 0) + 'px'); document.documentElement.style.setProperty('--pkpl-y', (f ? foldY() : 0) + 'px');   /* the chip row above the sheet follows it */ if (M.cur && !wide()) setTimeout(function () { if (M.cur) recenter(); }, 420); setTimeout(chipsAboveFold, 360);   /* after the sheet has finished sliding, so the strip above it is measured at rest */   /* the map re-centers on the selected place in the strip that shows */ var b = el.querySelector('.pkpl-bar'); if (b) b.setAttribute('aria-expanded', String(!f)); }
  (function sheetDrag() {
    /* Nov 20 (Zale): the bar is a handle. Three rests: full frame (pulled up past open), open (the default: a little map above), and folded (a thin bar). A pull down of about 30% of the travel folds it; a pull up past half the map strip takes the whole frame. */
    var st = null, VT = { y: 0, t: 0, v: 0 };
    var track = function (y) { var n = performance.now(); if (VT.t && n > VT.t) VT.v = 0.6 * VT.v + 0.4 * (y - VT.y) / (n - VT.t); VT.y = y; VT.t = n; }, snap = function (y, lo, hi) { var p = y + Math.max(-1.2, Math.min(1.2, VT.v)) * 130, R = [lo, 0, hi], b = R[0]; R.forEach(function (r) { if (Math.abs(r - p) < Math.abs(b - p)) b = r; }); return b; };   /* Dec 2 (Zale): the sheet follows the finger and settles at the nearest rest, carried by a flick, instead of snapping back */
    var onBar = function (t) { return t && t.closest && t.closest('#pkpl-top .pkpl-bar'); };
    var gapOf = function () { var sc = scroller(), c = cardEl(); if (!sc || !c) return 0; var fbH = !wide() ? 68 : 0; return Math.max(0, Math.round(c.getBoundingClientRect().top - sc.getBoundingClientRect().top - yNow(c)) - fbH); };   /* Dec 3 (Zale): measured at rest, wherever the sheet is now; at full it read 0, so the first pull down jumped straight to open */   /* Nov 28: pulled up, the card stops under the round back and Listen buttons */
    window.__pkplPullUp = function () { var el = cardEl(); if (!el || wide()) return; var g = gapOf(); el.classList.add('pkpl-anim'); el.classList.remove('pkpl-folded'); SHEETFOLD = false; MINI = false; SHEETY = -g; setY(el, -g); setTimeout(function () { if (M && M.cur && top().r === 'hood') { M.userZ = 0; recenter(); } }, 460); };   /* Dec 3 (Zale): opened full from a full guide, the place sits in the thin strip of map above the sheet */
    var yNow = function (el) { return parseFloat(el.style.getPropertyValue('--pkpl-y')) || 0; };
    var setY = function (el, y) { var g9 = gapOf(); el.classList.toggle('pkpl-full', g9 > 0 && y <= -g9 + 2); el.style.setProperty('--pkpl-y', y + 'px'); document.documentElement.style.setProperty('--pkpl-y', y + 'px'); };
    document.addEventListener('pointerdown', function (e) { if (wide() || !onBar(e.target) || e.target.closest('.pkpl-bst,.pkpl-bx')) return; var el = cardEl(); if (!el) return; VT = { y: e.clientY, t: performance.now(), v: 0 }; st = { x: e.clientX, y: e.clientY, base: yNow(el), gap: gapOf(), moved: false }; el.classList.remove('pkpl-anim'); try { e.target.closest('.pkpl-bar').setPointerCapture(e.pointerId); } catch (x) {} }, true);
    document.addEventListener('pointermove', function (e) { if (!st) return; var dy = e.clientY - st.y; if (Math.abs(e.clientX - st.x) > Math.abs(dy) * 1.5 && Math.abs(e.clientX - st.x) > 10) return; if (Math.abs(dy) > 6) st.moved = true; if (!st.moved) return; track(e.clientY); var lo = -st.gap, hi = foldY(); setY(cardEl(), Math.min(hi, Math.max(lo, st.base + dy))); }, true);
    var end = function (e) { if (!st) return; var s = st; st = null; var el = cardEl(); if (!el) return;
      var dx9 = e && e.clientX != null ? e.clientX - s.x : 0, dy9 = e && e.clientY != null ? e.clientY - s.y : 0;
      if (Math.abs(dx9) > 44 && Math.abs(dx9) > Math.abs(dy9) * 1.5) { var bs = el.querySelector('.pkpl-bst.' + (dx9 < 0 ? 'r' : 'l')); setY(el, s.base); el.classList.add('pkpl-anim'); if (bs) bs.click(); return; }   /* Zale, Nov 22: swipe the bar sideways for the next or previous place */
      if (!s.moved) { setFold(!el.classList.contains('pkpl-folded')); return; } var y = yNow(el), f = foldY(), t = snap(y, -s.gap, f), folded = t === f; el.classList.add('pkpl-anim'); el.classList.toggle('pkpl-folded', folded); SHEETFOLD = folded; MINI = folded; SHEETY = t; var b = el.querySelector('.pkpl-bar'); if (b) b.setAttribute('aria-expanded', String(!folded)); setY(el, t); if (M.cur && !wide()) setTimeout(function () { if (M.cur) recenter(); }, 420); setTimeout(chipsAboveFold, 360);   /* after the sheet has finished sliding, so the strip above it is measured at rest */ };
    document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
    /* Nov 21 (Zale): the sheet follows a swipe on its content, not only the bar. Swipe up: it grows to the full frame first, then the story scrolls. At the top of the story, swipe down: it slides back to open, and on down to the folded bar. */
    var tc = null;
    var inSheet = function (t) { return t && t.closest && t.closest('#pkpl-top .pkpl-sheet') && !onBar(t); };
    document.addEventListener('touchstart', function (e) { if (wide() || !inSheet(e.target) || e.touches.length !== 1) { tc = null; return; } var el = cardEl(), sh = document.querySelector('#pkpl-top .pkpl-sheet'); if (!el || !sh) return; VT = { y: e.touches[0].clientY, t: performance.now(), v: 0 }; tc = { x: e.touches[0].clientX, y: e.touches[0].clientY, base: yNow(el), gap: gapOf(), sh: sh, mode: null, sc: sh.scrollTop }; }, { capture: true, passive: true });
    document.addEventListener('touchmove', function (e) { if (!tc) return; var el = cardEl(); if (!el) return; var dy = e.touches[0].clientY - tc.y;
      if (!tc.mode) { var dx8 = e.touches[0].clientX - tc.x; if (Math.abs(dx8) > 6 && Math.abs(dx8) > Math.abs(dy) * 0.8) { tc.mode = 'scroll'; return; } if (Math.abs(dy) < 10) return;   /* Dec 2 (Zale): a sideways swipe on the reel belongs to the reel, never to the sheet */ var full = tc.base <= -tc.gap + 1; tc.mode = (dy < 0 && !full) || (dy > 0 && tc.sh.scrollTop <= 0 && tc.sc <= 0) ? 'sheet' : 'scroll'; if (tc.mode === 'sheet') { el.classList.remove('pkpl-anim'); tc.y = e.touches[0].clientY; dy = 0; } }
      if (tc.mode !== 'sheet') return; e.preventDefault(); track(e.touches[0].clientY); setY(el, Math.min(foldY(), Math.max(-tc.gap, tc.base + dy))); }, { capture: true, passive: false });
    var tend = function () { if (!tc) return; var s = tc; tc = null; if (s.mode !== 'sheet') return; var el = cardEl(); if (!el) return; var y = yNow(el), f = foldY(), t = snap(y, -s.gap, f), folded = t === f;
      el.classList.add('pkpl-anim'); el.classList.toggle('pkpl-folded', folded); var b = el.querySelector('.pkpl-bar'); if (b) b.setAttribute('aria-expanded', String(!folded)); setY(el, t);
      if (M.cur && !wide()) setTimeout(function () { if (M.cur) recenter(); }, 420); setTimeout(chipsAboveFold, 360); };
    document.addEventListener('touchend', tend, true); document.addEventListener('touchcancel', tend, true);
    document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && onBar(e.target) && !wide()) { e.preventDefault(); var el = cardEl(); setFold(!el.classList.contains('pkpl-folded')); } }, true);
  })();
  /* Nov 20 (Zale): the fade at the sheet's bottom shows only while more text is below */
  function moreCheck() { var sh = document.querySelector('#pkpl-top .pkpl-sheet'), t = cardEl(); if (!t) return; var more = !!sh && sh.scrollTop + sh.clientHeight < sh.scrollHeight - 8; t.classList.toggle('pkpl-more', more); }
  document.addEventListener('scroll', function (e) { if (e.target && e.target.classList && e.target.classList.contains('pkpl-sheet')) moreCheck(); }, true);
  function sync() { try { mount(); moreCheck(); } catch (e) { if (window.console) console.error('pk-places', e); } }
  var render0 = window.__render;
  if (typeof render0 === 'function') window.__render = function () { var r = render0.apply(this, arguments); sync(); return r; };
  document.addEventListener('click', onClick);
  var WAS_W = wide(), WAS_W0 = WAS_W;
  function onSize() { var w = wide(); if (M && w !== WAS_W) { if (w) M.psKeep = M.ps; else { var k = M.psKeep != null ? M.psKeep : (M.ps == null ? 1 : M.ps); M.psKeep = null; setTimeout(function () { if (!wide() && M && v2p()) { M.ps = k; psPlace(); } }, 80); } } WAS_W = w;   /* Nov 29 (design review): turning a phone or tablet sideways and back returns the sheet to the height the visitor left it at */
    var turned = M && w !== WAS_W0; WAS_W0 = w;
    sheetVars(); if (M) { layout(); } sync(); requestAnimationFrame(fitCov);
    if (turned) setTimeout(function () { if (!M) return; if (top().r === 'hood' && M.cur) frame(M.cur, true); else if (M.xp || M.amen) fitLit(); else home(); }, 260); }   /* Nov 29 (design review r4): after a turn the map re-frames what is open (a place, a guide or the whole farm) */
  window.addEventListener('resize', onSize);
  /* Nov 28, browser tab: Safari and Chrome change the visible screen as their address and tool bars slide away, and a phone does not always send a window resize for it. visualViewport resize is the second signal (the ResizeObserver on the scroller below is the third). Events only, no timers; sheetVars writes only when a height changed. */
  if (window.visualViewport) window.visualViewport.addEventListener('resize', onSize);
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { sheetVars(); layout(); }); var watch = function () { var sc = scroller(); if (sc && sc !== watch._on) { if (watch._on) ro.unobserve(watch._on); ro.observe(sc); watch._on = sc; } if (M && !M._ro) { M._ro = 1; ro.observe(M.el); } }; var mount0 = mount; mount = function () { mount0(); watch(); }; }
  window.__pkPlaces = { map: function () { return M; }, open: open, home: function () { if (M) home(); } };
  sync();
})();
/* Zale, Dec 1: the place header turns solid only at full height once content scrolls under it (Apple Maps); it softens again when you scroll back up or lower the sheet */
(function () {
  var chk = function () { var t = document.getElementById('pkpl-top'); if (!t || !document.body.classList.contains('pkpl-hood') || document.body.classList.contains('pkpl-wide')) { if (t) t.classList.remove('pkpl-hard'); return; } var sh = t.querySelector('.pkpl-sheet'); var full = t.getBoundingClientRect().top < 90; t.classList.toggle('pkpl-hard', !!sh && full && sh.scrollTop > 4); };
  document.addEventListener('scroll', function (e) { if (e.target && e.target.classList && e.target.classList.contains('pkpl-sheet')) chk(); }, true);
  ['touchend', 'pointerup', 'transitionend'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(chk, 30); }, true); });
})();
