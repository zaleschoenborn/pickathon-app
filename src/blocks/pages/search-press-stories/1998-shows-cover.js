/* SHOWS (Pickathon Presents), route 'presents', address #/presents. Owner: Design: Shows and News (design_other_pages).
   Zale, Dec 26 2026: build Shows on the sitewide Cover Page that Join us, Plan your trip and About use (start/0023, looks in styles/0024).
   Spec: Dropbox work/design_studio/cover_drawer_card_spec_dec26.md (cover invites, drawer answers, card is one thing in detail).
   Three topics, one photo each: Shows (the one-off shows, by date), Weekly (the four weekly nights), Saloon (the Showdown, our home base).
   Topic names stay short: the title locks beside Back at 33px, and "Showdown" ran into the search button at 390 wide.
   Nothing is drawn here: the cover, the drawer, the rows, the buttons and the card are the shared parts. A show or a weekly night opens as a card
   (pkInfoSheet, start/0019): poster, when, doors, where, and one gold button that opens its TicketWeb page in a new tab.
   Listings come from data.showdown (the Showdown Saloon feed, Site Build); the weekly nights are the feed's series codes (sq, ts, ww, ce).
   Draws into <div id="pp1" data-pk-own>. Words are drafts until Copy Review writes them. */
(function () {
  'use strict';
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SITE = 'https://www.showdownpdx.com/',
    MAP = 'https://www.google.com/maps/search/?api=1&query=Showdown+Saloon+1195+SE+Powell+Blvd+Portland+OR',
    INSTA = 'https://www.instagram.com/pickathonpresents/';
  function svg(p) { return '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  /* stand-in topic icons in Design Studio's format (40 box, 1.9 line); Studio draws the final set */
  var IC = {
    shows: svg('<rect x="14.500" y="4.500" width="11" height="17" rx="5.500"/><path d="M9 17.500a11 11 0 0 0 22 0M20 28.500V35M13 35h14"/>'),
    weekly: svg('<path d="M12 6.500q3.500 2.500 7 0 3.500 2.500 7 0V19c0 3 1.500 4.500 4.500 5.500l3 1c2 .700 3 2 3 4V32H21l-1-3h-3v3h-5z"/>'),
    saloon: svg('<path d="M5.500 8v26M34.500 8v26M5.500 14.500c4.500-3 8.500-3 12.500 0v13c-4-3-8-3-12.500 0M34.500 14.500c-4.500-3-8.500-3-12.500 0v13c4-3 8-3 12.500 0"/>'),
    cal: svg('<rect x="5" y="8" width="30" height="26" rx="3"/><path d="M5 16.500h30M13 4.500v7M27 4.500v7"/>'),
    pin: svg('<path d="M20 36s11-9.500 11-18.500a11 11 0 0 0-22 0C9 26.500 20 36 20 36z"/><circle cx="20" cy="17.500" r="4"/>'),
    follow: svg('<rect x="6" y="6" width="28" height="28" rx="8"/><circle cx="20" cy="20" r="6.500"/><path d="M28.500 11.500h0" stroke-width="3.400"/>')
  };
  var WEEK = [
    /* feed series code, usual day (for our own reference: the page prints only real dates from the feed), name, line */
    ['sq', 'Mondays', 'Square Dancing', 'Old-time square dancing to a live string band, with a caller who teaches every dance.'],
    ['ts', 'Tuesdays', 'Two-Step Tuesday', 'A beginner-friendly two-step lesson, then a live band and an open dance floor.'],
    ['ww', 'Wednesdays', 'Whiskey Wednesday', 'Country, western swing, Americana and honky-tonk, with an intermediate dance lesson most weeks.'],
    ['ce', 'Sundays', 'Casual Eddie’s Residency', 'Casual Eddie holds down the Showdown every week with special guests.']
  ];
  function app() { return window.comp || window.__pkApp || null; }
  function site() { var a = app(); return (a && a.state) || window.__pkSt || {}; }
  function today() { var t = site().today; if (typeof t === 'string' && t) return t; try { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' }); } catch (e) { return new Date(Date.now() - 8 * 3600e3).toISOString().slice(0, 10); } }
  function day(d) { var dt = new Date(d + 'T12:00:00'); return { dow: DOW[dt.getDay()], md: MON[dt.getMonth()] + ' ' + dt.getDate() }; }
  function time(t) { return String(t || '').replace(':00', '').replace(' PM', ' pm').replace(' AM', ' am'); }
  function open(u) { if (!/^https:\/\//.test(u)) return; try { var w = window.open(u, '_blank', 'noopener'); if (w) w.opener = null; } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function p(s) { return '<p class="cp-l pk-krtk">' + s + '</p>'; }
  function h(s) { return '<h2 class="cp-h pkp-head">' + s + '</h2>'; }
  /* a listing reads "Headliner with Support and ...": the name is what comes before the first " with ", the rest is the line under it */
  function split(t) { var i = String(t).search(/ with /i); return i > 0 ? [t.slice(0, i), t.slice(i + 1)] : [t, '']; }
  function when(e, T) { var d = day(e.d); return (e.d === T ? 'Tonight' : d.dow + ', ' + d.md) + (e.tm ? ' · ' + time(e.tm) : ''); }
  function where(e) { return e.v && e.v !== 'Showdown Saloon' ? e.v : ''; }
  function evKey(e) { return e.d + '|' + e.u; }
  var POSTER = 'i/p9513.jpg'; /* a set list on the Showdown stage: stands in for a listing with no poster */

  function model() {
    var S = (site().data || {}).showdown || { events: [] }, T = today();
    /* a listing needs a real date, a name and an https ticket page; same-day listings go by start time */
    function mins(t) { var m = /^(\d+):(\d+) *([AP])M/i.exec(t || ''); return m ? (m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0)) * 60 + +m[2] : 1440; }
    var fut = (S.events || []).filter(function (e) { return e && /^\d{4}-\d{2}-\d{2}$/.test(e.d || '') && !isNaN(new Date(e.d + 'T12:00:00')) && e.d >= T && String(e.t || '').trim() && /^https:\/\//.test(e.u || ''); })
      .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : mins(a.tm) - mins(b.tm); });
    var wk = WEEK.map(function (w) { return { w: w, e: fut.filter(function (x) { return x.s === w[0]; })[0] || null }; })
      .sort(function (a, b) { return (a.e ? a.e.d : '9') < (b.e ? b.e.d : '9') ? -1 : 1; });
    return { T: T, one: fut.filter(function (e) { return !e.s; }), fut: fut, wk: wk, up: S.updated ? day(S.updated).md : '' };
  }
  function topics(M) {
    var R = window.pkCoverPage.rows, nx = M.one[0], nw = M.wk[0] && M.wk[0].e ? M.wk[0] : null;
    var shows = M.one.length ? h(M.one.length + (M.one.length === 1 ? ' upcoming show' : ' upcoming shows')) + R(M.one.map(function (e) {
      var n = split(e.t);
      return { ph: e.img || POSTER, g: when(e, M.T), t: n[0], s: [n[1], where(e)].filter(Boolean).join(' · '), to: 'ev:' + evKey(e) };
    })) : h('Upcoming shows') + p('New shows are on the way. The Showdown calendar has the latest.');
    shows += p('Every show at the Showdown' + (M.up ? ', from showdownpdx.com, updated ' + M.up : '') + '. Tickets are sold by TicketWeb.') +
      R([{ icon: IC.follow, t: '@pickathonpresents', s: 'Follow Pickathon Presents on Instagram', to: 'url:' + INSTA }]);
    var weekly = h(WEEK.length + ' weekly nights') + R(M.wk.map(function (x) {
      var w = x.w, e = x.e;
      return { ph: e ? e.img || POSTER : 'i/p9512.jpg', pos: e ? '' : '80% 50%', g: e ? (e.d === M.T ? '' : 'Next: ') + when(e, M.T) : 'Dates at showdownpdx.com', t: w[2], s: w[3], to: e ? 'wk:' + w[0] : 'url:' + SITE };
    })) + p('Throw on your pearl snaps and dust off your cowboy hat. We have some dancing to do.');
    var home = h('Our home base') +
      p('A big dance floor, a stage made for country, Americana and bluegrass, and a room full of people who came to dance.') +
      R([
        { icon: IC.pin, g: '21 and over', t: '1195 SE Powell Blvd', s: 'Portland, OR 97202' },
        { icon: IC.cal, t: 'Showdown calendar', s: 'Every night, at showdownpdx.com', to: 'url:' + SITE }
      ]);
    return [
      { k: 'shows', name: 'Shows', icon: IC.shows, ph: 'i/p9518.jpg', pos: '50% 30%', alt: 'A singer playing acoustic guitar in cowboy boots on the Showdown stage, among red flowers',
        gold: nx ? (nx.d === M.T ? '' : 'Next: ') + when(nx, M.T) : 'Shows all year', text: 'Pickathon Presents puts on shows all year at the Showdown Saloon in Southeast Portland.',
        see: nx ? 'See upcoming shows' : 'See what’s next', ask: nx ? [(nx.d === M.T ? 'Tonight’s show' : 'Next show: ' + day(nx.d).md), function () { go('ev:' + evKey(nx)); }] : ['Calendar at showdownpdx.com', function () { open(SITE); }], body: shows },
      { k: 'weekly', name: 'Weekly', icon: IC.weekly, ph: 'i/p9512.jpg', pos: '80% 50%', alt: 'A crowd on the floor at the Showdown Saloon',
        gold: nw ? (nw.e.d === M.T ? '' : 'Next: ') + when(nw.e, M.T) : 'Dance nights at the Showdown', text: 'Dance lessons, live bands and an open floor at the Showdown. Beginners welcome.',
        see: 'See the weekly nights', ask: nw ? [(nw.e.d === M.T ? 'Tonight: ' : 'Next: ') + nw.w[2], function () { go('wk:' + nw.w[0]); }] : ['Calendar at showdownpdx.com', function () { open(SITE); }], body: weekly },
      { k: 'saloon', name: 'Saloon', icon: IC.saloon, ph: 'i/p9507.jpg', pos: '74% 50%', alt: 'A trio singing on the Showdown Saloon stage under red and purple light',
        gold: 'Southeast Portland · 21+', text: 'The Showdown Saloon is our honky tonk, open all year.',
        see: 'See the Showdown', ask: ['Directions in Google Maps', function () { open(MAP); }], body: home }
    ];
  }

  /* the card: one show, or one weekly night with its next date */
  function card(e, o) {
    var d = day(e.d), n = split(e.t), v = where(e), facts = [['When', (e.d === today() ? 'Tonight, ' : d.dow + ', ') + d.md]];
    if (e.dr) facts.push(['Doors', time(e.dr)]);
    if (e.tm) facts.push(['Show', time(e.tm)]);
    window.pkInfoSheet.open({ big: true, photo: e.img || POSTER, photoAlt: 'Show poster for ' + e.t, title: (o && o.title) || n[0], lead: (o && o.lead) || n[1], facts: facts,
      after: '<p class="pk-krtk">' + (v ? 'At ' + esc(v) + '. ' : 'At the Showdown Saloon, 1195 SE Powell Blvd. 21 and over. ') + 'Prices and tickets are at TicketWeb, which opens in a new tab.</p>', focus: o && o.focus, button: 'Tickets at TicketWeb', onButton: function () { open(e.u); } });
  }
  function go(to) {
    var c = to.indexOf(':'), k = to.slice(0, c), v = to.slice(c + 1), M = model(), f = '.cp-r[data-to="' + to.replace(/["\\]/g, '\\$&') + '"]';
    if (k === 'url') return open(v);
    if (!window.pkInfoSheet) return;
    if (k === 'ev') { var e = M.fut.filter(function (y) { return evKey(y) === v; })[0]; return e ? card(e, { focus: f }) : open(v.slice(11)); } /* the key is the show's date and its own ticket address, so a list drawn yesterday still opens the right show */
    if (k === 'wk') {
      var x = M.wk.filter(function (y) { return y.w[0] === v; })[0];
      if (x && x.e) return card(x.e, { title: x.w[2], lead: split(x.e.t)[1] || x.w[3], focus: f }); /* who plays this week, or the night's own line */
      open(SITE);
    }
  }
  var root = null, key = '', page = null;
  function sync() {
    var el = document.getElementById('pp1');
    if (!el) { root = null; page = null; return; }
    if (!window.pkCoverPage || !(site().data || {}).showdown) return;
    var M = model(), k = M.fut.length + '|' + M.up + '|' + today();
    if (el === root && el.firstChild && k === key) return;
    var was = page && el === root ? page.topic() : null;
    root = el; key = k;
    page = window.pkCoverPage(el, { label: 'Shows', topics: topics(M), first: was || 'shows' });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.cp-r[data-to]') : null;
    if (!b || !root || !root.contains(b)) return;
    e.preventDefault(); go(b.getAttribute('data-to'));
  });
  var render0 = window.__render;
  if (typeof render0 === 'function') window.__render = function () {
    var r = render0.apply(this, arguments);
    try { sync(); } catch (e) { if (window.console) console.error('shows-cover', e); }
    return r;
  };
  (function boot(n) {
    var a = app();
    if (!a || !a.state || !a.state.data) { if (n < 200) setTimeout(function () { boot(n + 1); }, 50); return; }
    try { sync(); } catch (e) {}
  })(0);
  window.__pkShows = { refresh: function () { key = ''; sync(); } };
})();
