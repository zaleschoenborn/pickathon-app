/* JOIN US: one page, five topics (Work, Sell, Sponsor, Build, Give). Owner: get_involved (Design: Join Us). Zale, Dec 26 2026; drawings: Dropbox
   work/get_involved/join_us, drafts 25 and 26. It is the shared Cover Page (start/0023); the only pop-up is the ask, a form in the shared Info Sheet (0019).
     #/get-involved?want=work|sell|sponsor|build|give     (older links: help and built open Build, brand opens Sponsor, back opens Give)
     #/partners  opens on Sponsor        #/build  opens on Build, #/build?door=need with its form open
     #/partners?for=camping&love=bar     the page built from a brand's picks (a link Zale can send)
   Draws into <div id="gi1|br1|bd1" data-pk-own>. Words: 1720. Partners: data.partners.
   Forms go to the lead script, which sorts them into a Sheet per topic by "way" (work/get_involved/leads). Its "website" field is the bot trap. */
(function () {
  'use strict';
  var S = window.__pkGetInvolved;
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function app() { return window.comp || window.__pkApp || null; }
  function data() { var a = app(); return (((a && a.state) || window.__pkSt || {}).data) || {}; }
  function entry() { var s = (app() && app().state && app().state.stack) || []; return s[s.length - 1] || {}; }
  function by(list, id) { return !id ? null : (list || []).filter(function (x) { return x[0] === id || x.k === id; })[0] || null; }
  function svg(p, box) { return '<svg viewBox="0 0 ' + (box || '40 40') + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var IC = {
    work: '<path d="M13 4l7 9 7-9"/><rect x="9" y="13" width="22" height="22" rx="3"/><circle cx="20" cy="21" r="3.2"/><path d="M14.5 30.5c1-3 3-4.3 5.5-4.3s4.5 1.3 5.5 4.3"/>',
    sell: '<path d="M7 7h26l3 9H4z"/><path d="M4 16a4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0"/><path d="M8 20.5V35M32 20.5V35M8 27h24"/>',
    sponsor: '<path d="M10 36V5"/><path d="M10 6.5h22l-5 6.75L32 20H10z"/><path d="M6 36h8"/>',
    build: '<path d="M5 18 20 6l15 12"/><path d="M9 15v20M31 15v20M9 35h22M9 25h22M9 25l11-10 11 10"/>',
    give: '<path d="M20 34S5.5 25.5 5.5 15.2A7.7 7.7 0 0 1 20 11.5a7.7 7.7 0 0 1 14.5 3.7C34.5 25.5 20 34 20 34z"/>',
  };
  /* the brand picker's worlds (24 grid) */
  var W = {
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    drinks: '<path d="M6 3h12l-1.5 7a4.5 4.5 0 0 1-9 0z"/><path d="M12 14.5V21M8 21h8"/>',
    art: '<path d="M12 3l9 17H3z"/><path d="M8 13h8"/>',
    family: '<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3 20a6 6 0 0 1 12 0M14 20a4 4 0 0 1 7 0"/>',
    food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1-3 4-3 8h3"/>',
    craft: '<path d="M16 3l5 5L9 20H4v-5z"/>',
    wellness: '<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/>',
    mission: '<path d="M12 20s-8-4.6-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.4-8 10-8 10z"/>',
    sustainability: '<path d="M5 19C5 10 11 5 20 4c-1 9-6 15-15 15z"/><path d="M5 19l8-8"/>',
    travel: '<path d="M4 16v-3l2-5h12l2 5v3z"/><path d="M4 13h16"/><circle cx="7.5" cy="17" r="1.7"/><circle cx="16.5" cy="17" r="1.7"/>',
    camping: '<path d="M12 4L3 20h18z"/><path d="M12 13l-3 7M12 13l3 7"/>',
    stay: '<path d="M3 19V7M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="1.6"/>',
    building: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M3 9v6l9 5 9-5V9M12 14v6"/>',
    media: '<path d="M4 10h16v10H4z"/><path d="M7 10l10-6"/><circle cx="9" cy="15" r="2"/><path d="M14 14h3M14 17h3"/>',
    unsure: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
  };
  /* a name is a picture in i/getinvolved. Phones load a small copy: the examples (gi-) and builds (bp-) have one ending in -p; Home's artists and the Market crowd have theirs here */
  /* the builds' small copies are named in full: the publish step only sends out pictures whose names are written in the code */
  var SMALL = {
    'i/build/bp-before-lucky.webp': 'i/build/bp-before-lucky-p.webp', 'i/build/bp-after-lucky.webp': 'i/build/bp-after-lucky-p.webp',
    'i/build/bp-before-treeline.webp': 'i/build/bp-before-treeline-p.webp', 'i/build/bp-after-treeline2.webp': 'i/build/bp-after-treeline2-p.webp',
  };
  function src(k) {
    var f = k.indexOf('/') >= 0 ? k : 'i/getinvolved/' + k + '.webp';
    if (!phone()) return f;
    if (SMALL[f]) return SMALL[f];
    return f.replace(/(\/gi-[^/]+)\.webp$/, '$1-p.webp').replace(/^i\/up-(\w+)\.jpg$/, 'i/getinvolved/gi-act-$1-p.webp').replace('i/bcard-market.jpg', 'i/getinvolved/gi-crowd-p.webp');
  }
  function img(k, pos, alt) { return '<img src="' + esc(src(k)) + '" alt="' + esc(alt || '') + '" style="object-position:' + esc(pos || '50% 50%') + '" loading="lazy" decoding="async">'; }
  function phone() { return Math.min(screen.width, screen.height) < 600; }

  var page = null, root = null, world = '', loves = [], brandName = '', typed = {}, sent = false;

  /* ---------- the answers under each cover ---------- */
  function h(t) { return '<h2 class="cp-h pkp-head">' + esc(t) + '</h2>'; }
  function lead(t) { return '<p class="cp-l">' + esc(t) + '</p>'; }
  function rows(a) { return window.pkCoverPage.rows(a.map(function (r) { return { g: r[0], t: r[1], s: r[2], ph: r[3] && src(r[3]), to: r[4] }; })); }
  function contact() { var c = S.contact; return '<p class="gi-contact">' + esc(c[0]) + ' <button type="button" class="gi-t" data-gi="go" data-v="' + esc(c[2]) + '">' + esc(c[1]) + '</button></p>'; }
  function exCard(e) {
    return '<figure class="gi-ex">' + img(e[0], e[1]) + '<figcaption class="gi-exw"><span class="gi-kick">' + esc(e[2]) + '</span><h3 class="gi-ext pkp-head">' + esc(e[3]) + '</h3><span>' + esc(e[4]) + '</span></figcaption></figure>';
  }
  function shelf(L, label) {
    return '<div class="gi-exs' + (L.length > 3 ? ' gi-many' : '') + '" tabindex="0" role="group" aria-label="' + esc(label) + '">' + L.map(exCard).join('') + '</div>';
  }
  function logo(q, area, max) {
    var a = q.la || 2.5, w = Math.min(Math.sqrt(area * a), max * a);
    var im = '<img src="' + esc(q.lc || q.l) + '" alt="' + esc(q.n) + '" loading="lazy" decoding="async" style="width:' + Math.round(w) + 'px;height:' + Math.round(w / a) + 'px">';
    return q.u ? '<a class="gi-logo" href="' + esc(q.u) + '" target="_blank" rel="noopener">' + im + '</a>' : '<span class="gi-logo">' + im + '</span>';
  }
  function partners() {
    var T = data().partners || [], n = T.reduce(function (n, t) { return n + t.p.length; }, 0);
    if (!n) return '';
    return h(S.brand.all) + '<div class="gi-logos">' + T[0].p.map(function (q) { return logo(q, 6500, 84); }).join('') + '</div>' +
      (T.length > 1 ? '<button type="button" class="gi-ghost" data-gi="all" aria-expanded="false">See all ' + n + '</button><div class="gi-logos gi-small" hidden></div>' : '');
  }
  function sponsor() {
    var B = S.brand;
    return B.parts.map(function (p) {
      return h(p.h) + (p.x ? lead(p.x) : '') + (p.ph ? '<figure class="gi-ex gi-wide">' + img(p.ph[0], p.ph[1], p.ph[2]) + '</figure>' : '') +
        (p.acts || p.shots ? shelf(p.acts || p.shots, p.acts ? 'Artists who played early' : 'Brands at the farm') : '') +
        (p.tags ? '<ul class="gi-tags">' + p.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '');
    }).join('') + card(B.own, 'picks') + partners();
  }
  function card(c, go, v) { return '<button type="button" class="gi-card" data-gi="' + go + '"' + (v ? ' data-v="' + esc(v) + '"' : '') + '><span><b>' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span></span><i class="cp-ra" aria-hidden="true"></i></button>'; }
  function build() {
    var B = S.build;
    return h(B.steps.h) + rows(B.steps.rows) +
      h(B.pairs.h) + '<div class="gi-pairs">' + B.pairs.rows.map(function (q) {
        return '<figure class="gi-pair"><div>' + [q.a, q.b].map(function (x) { return '<span>' + img(x[0], x[1], x[2]) + '<i>' + esc(x[3]) + '</i></span>'; }).join('') + '</div><figcaption><h3 class="pkp-head">' + esc(q.t) + '</h3><p>' + esc(q.x) + '</p></figcaption></figure>';
      }).join('') + '</div><button type="button" class="gi-t" data-gi="go" data-v="farm:art">' + esc(B.pairs.more) + '</button>' +
      h(B.crew.h) + '<dl class="gi-crew">' + B.crew.rows.map(function (q) { return '<div><dt>' + esc(q[0]) + '</dt><dd>' + q[1].map(esc).join('<br>') + '</dd></div>'; }).join('') + '</dl>' + lead(B.crew.x) +
      h(B.who.h) + '<div class="gi-opts">' + B.who.rows.map(function (o) { return card(o, 'ask', 'build:' + o[2]); }).join('') + '</div><button type="button" class="gi-t" data-gi="ask" data-v="help">' + esc(B.who.foot) + '</button>';
  }
  function body(t) {
    if (t.k === 'sponsor') return sponsor();
    if (t.k === 'build') return build();
    if (t.k === 'give') return h(t.h) + lead(t.x) + h(t.done) + rows(t.rows) + card(t.own, 'topic', 'build') + contact();
    return h(t.h) + rows(t.rows) + contact();
  }

  /* ---------- the page built from a brand's picks ---------- */
  function lead1() { return ['bar', 'neighborhood', 'product', 'experience', 'practice', 'open'].filter(function (k) { return loves.indexOf(k) >= 0; })[0] || 'open'; }
  function examples() {
    var k = lead1();
    if (k !== 'bar' && k !== 'neighborhood' && !(k === 'product' && world === 'drinks') && S.byWorld[world]) return S.byWorld[world];
    return S.byKind[k] || (world === 'drinks' ? S.byKind.bar : S.byKind.experience);
  }
  function pickNames() {
    var w = by(S.worlds, world), out = w && world !== 'unsure' ? [w[1]] : [];
    loves.forEach(function (l) { var x = by(S.loves, l); if (x && l !== 'open') out.push(x[1]); });
    return out.length ? out : ['Not sure yet'];
  }
  function picked() {
    var K = S.kinds[lead1()], E = examples(), w = by(S.worlds, world), own = E === S.byWorld[world], P = S.brand.parts;
    return {
      k: 'picked', name: 'Sponsor', icon: svg(IC.sponsor), ph: src(E[0][0]), pos: E[0][1], alt: E[0][3] + ', ' + E[0][2],
      gold: K.t, text: 'Built from your picks: ' + pickNames().join(', ') + '.', see: 'See what it could look like', ask: ['Start a conversation', function () { ask('sponsor', pickNames()); }],
      body: h(own ? 'What it has looked like here' : K.ex) + shelf(E.slice(1).concat(E.slice(0, 1)), 'Examples from past festivals') /* the first is the cover, so it closes the set */ +
        h('Your name, where it happens') + '<div class="gi-try"><div class="gi-mini">' + img(E[0][0], E[0][1]) + '<div class="gi-minic"><span class="gi-kick">' + esc(w && world !== 'unsure' ? w[1] : 'At the farm') + '</span><b class="pkp-head">' + esc(K.card) + '</b><span class="gi-minib"><span>' + esc(K.by) + '</span><b class="gi-name">' + esc(brandName || 'Your brand') + '</b></span></div></div>' +
        '<div class="gi-f"><label for="gi-try">See it with your name</label><input id="gi-try" class="gi-in" type="text" maxlength="28" autocomplete="organization" placeholder="Your brand" value="' + esc(brandName) + '"></div></div>' +
        h(P[1].h) + lead(P[1].x) + '<button type="button" class="gi-t" data-gi="picks">Change my picks</button>',
    };
  }

  /* ---------- the ask: one form in the shared Info Sheet ---------- */
  function field(id, label, o) {
    o = o || {};
    return '<div class="gi-f"><label for="gi-' + id + '">' + esc(label) + '</label>' + (o.area ? '<textarea class="gi-in" id="gi-' + id + '" name="' + id + '" rows="2">' + esc(typed[id] || '') + '</textarea>' :
      '<input class="gi-in" id="gi-' + id + '" name="' + id + '" type="' + (o.type || 'text') + '"' + (o.type ? ' inputmode="' + o.type + '" autocapitalize="off"' : '') + ' autocomplete="' + (o.ac || 'off') + '" value="' + esc(typed[id] || '') + '">') + '</div>';
  }
  function chips(list, name) { return '<div class="gi-chips">' + list.map(function (c) { return '<label class="gi-chip"><input type="radio" name="' + name + '" value="' + esc(c[0]) + '"' + (typed[name] === c[0] ? ' checked' : '') + '><span>' + esc(c[1]) + '</span></label>'; }).join('') + '</div>'; }
  function ask(kind, picks) {
    var F = S.forms, soon = kind === 'work' || kind === 'sell', f = soon ? F.soon : F[kind];
    if (soon) typed.soon = kind;
    sent = false;
    if (kind === 'sponsor' && brandName && !typed.org) typed.org = brandName;
    var o = {
      title: f.t, lead: f.x, button: f.b, onButton: function () { return sent ? true : send(kind, picks || []); }, onClose: keep,
      html: '<form class="gi-form" novalidate>' +
        (soon ? '<fieldset><legend>' + esc(f.q) + '</legend>' + chips(f.picks, 'soon') + '</fieldset>' : (f.org ? field('org', 'Company or group', { ac: 'organization' }) : '') + field('name', 'Name', { ac: 'name' })) +
        field('email', 'Email', { type: 'email', ac: 'email' }) +
        (soon ? '<label class="gi-check"><input type="checkbox" name="news"' + (typed.news ? ' checked' : '') + '><span>' + esc(f.news) + '</span></label>' : field('note', F.note + ' (optional)', { area: 1 })) +
        '<button type="submit" hidden></button><input class="gi-trap" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="gi-err" role="alert"></p><p class="gi-fine">' + esc(F.fine) + '</p></form>',
    };
    if (!soon) { o.big = true; o.photo = src(phone() ? 'ju-form-p' : 'ju-form'); o.photoAlt = 'People resting under purple-roofed timber shelters'; }
    window.pkInfoSheet.open(o);
  }
  function form() { return document.querySelector('.ds-info .gi-form'); }
  /* what was typed stays if the card is closed by accident (until the page is reloaded; nothing is stored) */
  function keep() {
    var f = form(); if (!f) return;
    ['org', 'name', 'email', 'note'].forEach(function (k) { if (f.elements[k]) typed[k] = f.elements[k].value; });
    if (f.elements.news) typed.news = f.elements.news.checked;
    if (f.elements.soon) typed.soon = f.elements.soon.value;
  }
  function send(kind, picks) {
    keep();
    var f = form(), v = function (k) { return (typed[k] || '').trim(); }, bad = null, soon = f.elements.soon;
    if (soon) kind = typed.soon || kind;
    [].forEach.call(f.querySelectorAll('[aria-invalid]'), function (x) { x.removeAttribute('aria-invalid'); });
    if (f.elements.org && !v('org')) bad = ['org', 'Please add your company or group.'];
    else if (f.elements.name && !v('name')) bad = ['name', 'Please add your name.'];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) bad = ['email', 'Please check your email address.'];
    f.querySelector('.gi-err').textContent = bad ? bad[1] : '';
    if (bad) { f.elements[bad[0]].setAttribute('aria-invalid', 'true'); f.elements[bad[0]].focus(); return false; }
    /* the lead script sorts by "way"; a row without a name is kept only for news, so an email-only sign-up says so in the name */
    var WAY = { sponsor: 'Sponsor', build: 'Build', help: 'Help build', give: 'Give', work: 'Volunteer', sell: 'Vendor' }, want = { work: 'Volunteer', sell: 'Vendor' }[kind];
    var L = new URLSearchParams({
      way: soon && typed.news ? 'Tell me when it opens' : WAY[kind], who: f.elements.org ? 'Company or group: ' + v('org') : '', budget: '',
      wants: soon ? want + (typed.news ? ', News' : '') : picks.join(', '), note: soon ? '' : v('note'), name: soon ? '(email only)' : v('name'), email: v('email'), build: '',
      from: 'pickathon.com ' + String(location.hash || '').split('&')[0], website: f.elements.website.value || '',
    });
    try { fetch(((data().buildPage || {}).join || {}).leads || S.leads, { method: 'POST', mode: 'no-cors', body: L }).catch(function () {}); } catch (e) {}
    var first = soon ? '' : v('name').split(/\s+/)[0];
    typed.note = ''; sent = true;
    window.pkInfoSheet.open({ title: 'Thank you' + (first ? ', ' + first : ''), lead: soon ? S.forms.soon.thx : 'We’ll email you back.', button: 'Done', html: '<span role="status" class="gi-vh">Sent</span>' });
    return false;
  }

  /* ---------- a brand's picks, in the same shared card ---------- */
  function picks() {
    typed.world = world;
    window.pkInfoSheet.open({
      title: 'Your brand’s world', button: 'Show me',
      html: '<form class="gi-form gi-picks"><fieldset><legend class="gi-vh">Your brand’s world</legend><div class="gi-grid">' + S.worlds.map(function (w) { return '<label class="gi-tile"><input type="radio" name="world" value="' + w[0] + '"' + (world === w[0] ? ' checked' : '') + '><span>' + svg(W[w[0]], '24 24') + esc(w[1]) + '</span></label>'; }).join('') + '</div></fieldset>' +
        '<fieldset><legend>What you’d love</legend><div class="gi-chips">' + S.loves.map(function (l) { return '<label class="gi-chip"><input type="checkbox" name="love" value="' + l[0] + '"' + (loves.indexOf(l[0]) >= 0 ? ' checked' : '') + '><span>' + esc(l[1]) + '</span></label>'; }).join('') + '</div></fieldset><p class="gi-err" role="alert"></p></form>',
      onButton: function () {
        var f = form(), w = f.elements.world.value;
        if (!w) { f.querySelector('.gi-err').textContent = 'Pick a world to see your page.'; return false; }
        var l = [].filter.call(f.querySelectorAll('[name=love]:checked'), function () { return true; }).map(function (x) { return x.value; });
        leave(function (a) { a.go('partners', { fit: w, love: l.join(',') }); });
        return false;
      },
    });
  }

  /* ---------- moving on ---------- */
  /* the topic is written into this history entry: a view of the page, never a new step back */
  function at(k, list) {
    var e = entry(); if (['getinv', 'build', 'partners'].indexOf(e.r) < 0 || e.fit) return;
    e.want = k; delete e.door; delete e.pick; if (list) e.at = 'list'; else delete e.at;
    try {
      var x = { r: e.r, want: k }; if (list) x.at = 'list';
      var hh = window.pkRoute.hashOf(x);
      history.replaceState(Object.assign({}, history.state, { e: x, h: hh }), '', location.pathname + location.search + hh);
    } catch (z) {}
  }
  function leave(fn) {
    if (document.querySelector('.ds-info')) window.pkInfoSheet.gone();
    if (page && page.where() === 'list') at(page.topic(), true);
    fn(app());
  }
  function go(to) {
    var c = to.indexOf(':'), k = to.slice(0, c), v = to.slice(c + 1);
    leave(function (a) {
      if (!a) return;
      if (k === 'farm') { if (window.__pkFarmGuide) window.__pkFarmGuide(v); a.go('hoods'); }
      else if (k === 'page') a.go('page', { p: v });
      else a.go(v);
    });
  }
  var DO = {
    go: go,
    picks: picks,
    topic: function (v) { page.show(v); page.toTop(); at(v); },
    ask: function (v) { var c = v.split(':'); ask(c[0], c[1] ? [c[1]] : []); },
    all: function (v, b) {
      var s = b.nextElementSibling, open = s.hidden;
      if (open && !s.firstChild) s.innerHTML = (data().partners || []).slice(1).map(function (t) { return t.p.map(function (q) { return logo(q, 2400, 48); }).join(''); }).join('');
      s.hidden = !open; b.setAttribute('aria-expanded', open); b.hidden = open;
    },
  };
  document.addEventListener('click', function (e) {
    var b = root && e.target.closest && e.target.closest('[data-gi]');
    if (!b || !root.contains(b)) return;
    e.preventDefault();
    DO[b.getAttribute('data-gi')](b.getAttribute('data-v') || '', b);
  });
  document.addEventListener('submit', function (e) {
    if (!e.target.classList || !e.target.classList.contains('gi-form')) return;
    e.preventDefault();
    var b = document.querySelector('.ds-info .ds-info-go'); if (b) b.click();
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'gi-try') { brandName = typed.org = e.target.value.trim(); var n = root && root.querySelector('.gi-name'); if (n) n.textContent = brandName || 'Your brand'; }
    else if (e.target.closest && e.target.closest('.gi-form:not(.gi-picks)')) keep();
  });

  /* ---------- drawing ---------- */
  var OLD = { help: 'build', built: 'build', brand: 'sponsor', back: 'give', crew: 'build' }, key = '';
  function sync() {
    var el = document.getElementById('gi1') || document.getElementById('br1') || document.getElementById('bd1');
    if (!el) { root = page = null; return; }
    if (!data().hoods && !data().partners) return;
    if (!window.pkCoverPage) { setTimeout(safe, 60); return; } /* the shared page may load after this file */
    var e = entry(), fit = e.r === 'partners' && by(S.worlds, e.fit) ? e.fit : '', want = OLD[e.want] || e.want, d = { partners: 'sponsor', build: 'build' }[e.r] || 'work';
    if (!by(S.topics, want)) want = d;
    var k = fit ? fit + '|' + (e.love || '') : 'join|' + (data().partners || []).length;
    if (el === root && k === key && el.querySelector('.cp')) { if (page && !fit && want !== page.topic()) { page.toTop(); page.show(want); } return; }
    var again = el === root, up = phone() && innerWidth < innerHeight; root = el; key = k;
    if (fit) { world = fit; loves = (e.love || '').split(',').filter(function (l) { return by(S.loves, l); }); }
    page = window.pkCoverPage(el, {
      label: 'Join us', first: fit ? 'picked' : want, at: e.at === 'list' ? 'list' : 'cover', onTopic: function (t) { at(t); },
      topics: fit ? [picked()] : S.topics.map(function (t) { return { k: t.k, name: t.name, icon: svg(IC[t.k]), ph: src(up ? t.ph : t.wide), pos: up ? '50% 0%' : t.pos, alt: t.alt, gold: t.gold, text: t.text, see: t.see, ask: [t.ask, function () { ask(t.k); }], body: body(t) }; }),
    });
    if (again) page.toTop();
    if (e.r === 'build' && e.door && !e.met) { e.met = 1; setTimeout(function () { if (root === el) ask('build', S.build.picks[e.pick] ? [S.build.picks[e.pick]] : []); }, 120); }
  }
  function safe() { try { sync(); } catch (e) { if (window.console) console.error('pk-gi1', e); } }
  var render0 = window.__render;
  if (typeof render0 === 'function') window.__render = function () { var r = render0.apply(this, arguments); safe(); return r; };
  window.addEventListener('hashchange', safe);
  window.addEventListener('popstate', safe);
  (function boot(n) { var a = app(); if (a && a.state && a.state.data) safe(); else if (n < 200) setTimeout(function () { boot(n + 1); }, 50); })(0);
})();
