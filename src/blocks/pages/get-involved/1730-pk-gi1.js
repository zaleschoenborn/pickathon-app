/* pk-gi1: Get involved and Brands at the farm, build 3 (Dec 25 2026). Two routes, one block:
     #/get-involved                       the door: four ways in on one card, a chip opens the lead sheet (?want=help|built|give|brand opens on that way)
     #/partners                           the brand page: why, who is here, one Start button
     #/partners?for=camping&love=bar      the page built from a brand's picks (a link Zale can send)
   Draws into <div id="gi1" data-pk-own> and <div id="br1" data-pk-own>; the sheets live in <div id="gi-sheets"> on the body, above the bars.
   Words and examples: 1720-pk-gi1-data.js. Partners: data.partners, data.nbp. Second lives: hoods.<id>.nx.
   Leads go to the Build with us store (Sheet + sponsorship@). Its "website" field is the bot trap, so a real website travels in the note. */
(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function app() {
    return window.comp || window.__pkApp || null;
  }
  function data() {
    var a = app();
    return (((a && a.state) || window.__pkSt || {}).data) || {};
  }
  function by(list, id) {
    for (var i = 0; i < (list || []).length; i++) if (list[i][0] === id || list[i].id === id) return list[i];
    return null;
  }
  var S = window.__pkGetInvolved;
  var P = {
    help: '<path d="M14 6l4 4-9 9H5v-4z"/><path d="M13 3l8 8"/>',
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
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
  };
  function ico(k, s) {
    return (
      '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) +
      '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[k] || '') + '</svg>'
    );
  }
  function src(k) {
    return k.indexOf('/') >= 0 ? k : 'i/getinvolved/' + k + '.webp';
  }
  function img(k, pos, alt, first) {
    return (
      '<img src="' + esc(src(k)) + '" alt="' + esc(alt || '') + '" style="object-position:' + esc(pos || '50% 50%') + '" decoding="async"' +
      (first ? ' fetchpriority="high"' : ' loading="lazy"') + '>'
    );
  }

  /* ---------- state ---------- */
  var way = 0,
    world = '',
    loves = [],
    brandName = '',
    lead = { who: 'me', way: '', picks: [] },
    typed = {};

  /* ---------- the door ---------- */
  function went() {
    var h = data().hoods || {},
      skip = new RegExp(S.went.skip, 'i'),
      L = [];
    Object.keys(h).forEach(function (k) {
      var x = h[k];
      if (x && x.nx && !skip.test(x.nx)) L.push({ id: k, n: x.n || k, nx: x.nx });
    });
    return L;
  }
  function peek(attr, t, sub) {
    return '<button type="button" class="gi-b gi-peek" ' + attr + '><span class="gi-pt pkp-head">' + esc(t) + '</span>' + (sub ? '<span class="gi-ps">' + esc(sub) + '</span>' : '') + '</button>';
  }
  function chipsOf(w) {
    if (w.go) return '<p class="gi-more1">' + esc(w.x) + '</p><button type="button" class="gi-b gi-pill" data-gi="brand">' + esc(w.go) + '</button>';
    return w.chips
      .map(function (c) {
        return '<button type="button" class="gi-b gi-chip" data-gi="chip" data-v="' + esc(c) + '">' + esc(c) + '</button>';
      })
      .join('');
  }
  function door() {
    var n = went().length;
    return (
      '<section class="gi-door" aria-label="Get involved">' +
      '<div class="gi-slides" tabindex="-1">' +
      S.ways
        .map(function (w, i) {
          return (
            '<div class="gi-slide" aria-hidden="' + (i === way ? 'false' : 'true') + '">' + img(w.im, w.pos, w.alt, i === way) +
            '<div class="gi-shade"></div><div class="gi-cap"><div class="gi-gold">' + esc(w.gold) + '</div><p class="gi-hook">' + esc(w.hook) + '</p></div></div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="gi-front"><h1 class="gi-title">Get involved</h1><div class="gi-capgap" aria-hidden="true"></div>' +
      '<div class="gi-card"><div class="gi-tabs" role="tablist" aria-label="Ways to get involved">' +
      S.ways
        .map(function (w, i) {
          return '<button type="button" class="gi-b gi-tab" role="tab" id="gi-tab-' + w.id + '" aria-controls="gi-pane" data-gi="way" data-v="' + i + '">' + esc(w.t) + '</button>';
        })
        .join('') +
      '</div><div id="gi-pane" role="tabpanel"><p class="gi-q"></p><div class="gi-chips"></div></div></div></div>' +
      '<button type="button" class="gi-b gi-arrow gi-ar-p" data-gi="step" data-v="-1" aria-label="Previous way">' + ico('prev', 22) + '</button>' +
      '<button type="button" class="gi-b gi-arrow gi-ar-n" data-gi="step" data-v="1" aria-label="Next way">' + ico('next', 22) + '</button>' +
      (n ? peek('data-gi="went"', S.went.t, n + ' builds') : '') +
      '</section>'
    );
  }
  function paintWay(root) {
    var w = S.ways[way];
    if (!root || !root.querySelector('.gi-card')) return;
    [].forEach.call(root.querySelectorAll('.gi-tab'), function (t, i) {
      t.setAttribute('aria-selected', i === way ? 'true' : 'false');
      t.tabIndex = i === way ? 0 : -1;
    });
    [].forEach.call(root.querySelectorAll('.gi-slide'), function (s, i) {
      s.setAttribute('aria-hidden', i === way ? 'false' : 'true');
    });
    root.querySelector('#gi-pane').setAttribute('aria-labelledby', 'gi-tab-' + w.id);
    root.querySelector('.gi-q').textContent = w.q;
    root.querySelector('.gi-chips').innerHTML = chipsOf(w);
    root.firstChild.style.setProperty('--gi-card', Math.round(root.querySelector('.gi-card').getBoundingClientRect().height) + 'px');
    root.querySelector('.gi-ar-p').disabled = way === 0;
    root.querySelector('.gi-ar-n').disabled = way === S.ways.length - 1;
  }
  function goWay(root, i, now) {
    way = Math.max(0, Math.min(S.ways.length - 1, i));
    var s = root.querySelector('.gi-slides');
    var still = now || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    s.__to = Date.now() + (still ? 0 : 700);
    s.scrollTo({ left: way * s.clientWidth, behavior: still ? 'auto' : 'smooth' });
    paintWay(root);
  }
  function wireSlides(root) {
    var s = root.querySelector('.gi-slides');
    if (!s) return;
    s.addEventListener(
      'scroll',
      function () {
        if (s.__to && Date.now() < s.__to) return; /* a tab press is already showing its own way */
        var i = Math.round(s.scrollLeft / Math.max(1, s.clientWidth));
        if (i !== way) {
          way = i;
          paintWay(root);
        }
      },
      { passive: true }
    );
  }

  /* ---------- the brand page ---------- */
  function exCard(e, h) {
    return (
      '<figure class="gi-ex">' + img(e[0], e[1], '') + '<figcaption class="gi-exw"><span class="gi-kick">' + esc(e[2]) + '</span><' + (h || 'h3') + ' class="gi-ext pkp-head">' + esc(e[3]) + '</' + (h || 'h3') + '><span class="gi-exl">' + esc(e[4]) + '</span></figcaption></figure>'
    );
  }
  function row(L, cls, label) {
    return (
      '<div class="gi-exs ' + cls + '" tabindex="0" role="group" aria-label="' + esc(label) + '">' + L.map(function (e) { return exCard(e); }).join('') + '</div>' +
      '<div class="gi-dots" aria-hidden="true">' + L.map(function (e, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>'
    );
  }
  function part(n, h, body, id, media) {
    var head = '<h2 class="gi-ph"><b>' + n + '</b><span>' + esc(h) + '</span></h2>' + body;
    return '<section class="gi-part' + (media ? ' gi-two' : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + (media ? '<div class="gi-pw">' + head + '</div>' + media : head) + '</section>';
  }
  function logo(q, area, max) {
    var a = q.la || 2.5,
      w = Math.sqrt(area * a),
      h = w / a;
    if (h > max) {
      h = max;
      w = h * a;
    }
    var im = '<img src="' + esc(q.lc || q.l) + '" alt="' + esc(q.n) + '" loading="lazy" decoding="async" style="width:' + Math.round(w) + 'px;height:' + Math.round(h) + 'px">';
    return q.u ? '<a class="gi-logo" href="' + esc(q.u) + '" target="_blank" rel="noopener">' + im + '</a>' : '<span class="gi-logo">' + im + '</span>';
  }
  function brandPage() {
    var B = S.brand,
      T = data().partners || [],
      all = T.reduce(function (n, t) {
        return n + t.p.length;
      }, 0),
      big = (T[0] || { p: [] }).p,
      mid = (T[1] || { p: [] }).p.slice(0, 7);
    var bill = all
      ? '<div class="gi-bill"><div class="gi-kick">' + esc(B.all) + '</div>' +
        big.map(function (q) { return '<div class="gi-b1 pkp-head">' + esc(q.n) + '</div>'; }).join('') +
        mid.map(function (q) { return '<div class="gi-b2 pkp-head">' + esc(q.n) + '</div>'; }).join('') +
        '<button type="button" class="gi-b gi-more" data-gi="partners">See all ' + all + '</button>' +
        '</div>'
      : '';
    return (
      '<section class="gi-hero">' + img(B.im, B.pos, B.alt, true) + '<div class="gi-shade"></div>' + bill +
      '<div class="gi-htext"><h1 class="gi-state">' + esc(B.h) + '</h1><p class="gi-sub">' + esc(B.sub) + '</p><p class="gi-quote">' + esc(B.quote) + '</p>' +
      '<button type="button" class="gi-b gi-pill" data-gi="start">' + esc(B.start) + '</button></div></section><div class="gi-body">' +
      B.parts
        .map(function (p, i) {
          var x = p.x ? '<p class="gi-lead">' + esc(p.x) + '</p>' : '';
          var m = '';
          if (p.ph) m = '<figure class="gi-ex">' + img(p.ph[0], p.ph[1], p.ph[2]) + '</figure>';
          if (p.acts || p.shots) x += row(p.acts || p.shots, p.acts ? 'gi-acts' : 'gi-pair', p.acts ? 'Artists who played early' : 'Brands at the farm');
          if (p.tags) x += '<p class="gi-lead gi-tags">' + p.tags.map(function (t, i) { return '<b>' + esc(t) + (i < p.tags.length - 1 ? '<i>·</i>' : '') + '</b>'; }).join(' ') + '</p><button type="button" class="gi-b gi-pill" data-gi="start">' + esc(B.start) + '</button>';
          return part(i + 1, p.h, x, '', m);
        })
        .join('') +
      (big.length
        ? '<section class="gi-part gi-here"><h2 class="gi-h2">' + esc(B.all) + '</h2><div class="gi-logos gi-l1">' + big.map(function (q) { return logo(q, 6500, 84); }).join('') + '</div><button type="button" class="gi-b gi-ghost" data-gi="partners">See all ' + all + '</button></section>'
        : '') +
      '</div>'
    );
  }

  /* ---------- Build with us: for someone deciding to hire us (Zale, Dec 25) ---------- */
  function half(h) {
    return '<span>' + img(h[0], h[1], h[2]) + '<i>' + esc(h[3]) + '</i></span>';
  }
  function buildPage() {
    var B = S.build;
    return (
      '<section class="gi-hero gi-hero2 gi-tall">' + img(B.im, B.pos, B.alt, true) + '<div class="gi-shade"></div><div class="gi-htext"><div class="gi-kick">' + esc(B.kick) + '</div><h1 class="gi-title">' + B.h.map(esc).join('<br>') + '</h1><p class="gi-hook">' + esc(B.hook) + '</p><button type="button" class="gi-b gi-pill" data-gi="hire">' + esc(B.go) + '</button></div>' +
      peek('data-gi="down"', B.peek, '4 parts') + '</section><div class="gi-body gi-body2">' +
      part(1, B.steps.h, '<ol class="gi-when">' + B.steps.rows.map(function (w) { return '<li><div class="gi-kick">' + esc(w[0]) + '</div><div><h3 class="pkp-head">' + esc(w[1]) + '</h3><p>' + esc(w[2]) + '</p></div></li>'; }).join('') + '</ol>', 'gi-first') +
      part(2, B.pairs.h, '<div class="gi-pairs">' + B.pairs.rows.map(function (q) { return '<figure class="gi-pair2"><div class="gi-two2">' + half(q.a) + half(q.b) + '</div><figcaption><h3 class="pkp-head">' + esc(q.t) + '</h3><p>' + esc(q.x) + '</p></figcaption></figure>'; }).join('') + '</div><button type="button" class="gi-tlink" data-gi="go" data-v="farm:art">' + esc(B.pairs.more) + '</button>') +
      part(3, B.crew.h, '<dl class="gi-crew">' + B.crew.rows.map(function (q) { return '<div><dt class="gi-kick">' + esc(q[0]) + '</dt><dd>' + q[1].map(esc).join('<br>') + '</dd></div>'; }).join('') + '</dl><p class="gi-lead">' + esc(B.crew.x) + '</p>') +
      part(4, B.who.h, '<div class="gi-opts">' + B.who.rows.map(function (o) { return '<button type="button" class="gi-opt" data-gi="hire" data-v="' + esc(o[2]) + '"><b class="pkp-head">' + esc(o[0]) + '</b><span>' + esc(o[1]) + '</span></button>'; }).join('') + '</div><button type="button" class="gi-b gi-pill" data-gi="hire">' + esc(B.go) + '</button><button type="button" class="gi-tlink" data-gi="go" data-v="route:getinv">' + esc(B.who.foot) + '</button>') +
      '</div>'
    );
  }

  /* ---------- the page built from a brand's picks ---------- */
  var ORDER = ['bar', 'neighborhood', 'product', 'experience', 'practice', 'open'];
  function lead1() {
    for (var i = 0; i < ORDER.length; i++) if (loves.indexOf(ORDER[i]) >= 0) return ORDER[i];
    return 'open';
  }
  function examples() {
    var k = lead1();
    if (k !== 'bar' && k !== 'neighborhood' && !(k === 'product' && world === 'drinks') && S.byWorld[world]) return S.byWorld[world];
    return S.byKind[k] || (world === 'drinks' ? S.byKind.bar : S.byKind.experience);
  }
  function pickNames() {
    var w = by(S.worlds, world),
      out = w && w[0] !== 'unsure' ? [w[1]] : [];
    loves.forEach(function (l) {
      var x = by(S.loves, l);
      if (x && l !== 'open') out.push(x[1]);
    });
    return out.length ? out : ['Not sure yet'];
  }
  function tags(list) {
    return '<ul class="gi-picks">' + list.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  }
  function builtPage() {
    var K = S.kinds[lead1()],
      E = examples(),
      w = by(S.worlds, world),
      own = E === S.byWorld[world];
    return (
      '<section class="gi-hero gi-hero2">' + img(E[0][0], E[0][1], '', true) + '<div class="gi-shade"></div><div class="gi-htext"><div class="gi-kick">Built from your picks</div><h1 class="gi-title">' + esc(K.t) + '</h1><div class="gi-gold">' + esc(pickNames().join(' · ')) + '</div><p class="gi-hook">Here’s what that could look like in 2027.</p></div>' +
      peek('data-gi="down"', 'What it could look like', '4 parts') + '</section><div class="gi-body gi-body2">' +
      part(1, S.brand.parts[1].h, '<p class="gi-lead">' + esc(S.brand.parts[1].x) + '</p>', 'gi-first') +
      part(
        2,
        own ? 'What it has looked like here' : K.ex,
        '<div class="gi-exs" tabindex="0" role="group" aria-label="Examples from past festivals">' + E.slice(1).concat(E.slice(0, 1)).map(function (e) { return exCard(e); }).join('') /* the first is already the cover, so it closes the set */ + '</div>' +
          (E.length > 1 ? '<div class="gi-dots" aria-hidden="true">' + E.map(function (e, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : '')
      ) +
      part(
        3,
        'Your name, where it happens',
        '<div class="gi-try"><div class="gi-mini">' + img(E[0][0], E[0][1], '') + '<div class="gi-shade"></div><div class="gi-minic"><span class="gi-kick">' + esc(w && world !== 'unsure' ? w[1] : 'At the farm') + '</span><span class="gi-minit pkp-head">' + esc(K.card) + '</span><span class="gi-minib"><span>' + esc(K.by) + '</span><b class="gi-name">' + esc(brandName || 'Your brand') + '</b></span></div></div>' +
          '<div class="gi-tryf"><label for="gi-try">See it with your name</label><input id="gi-try" class="gi-in" type="text" maxlength="28" autocomplete="organization" placeholder="Your brand" value="' + esc(brandName) + '"></div></div>'
      ) +
      part(
        4,
        S.brand.parts[3].h,
        '<p class="gi-lead">Want this made for your brand, with the details?</p>' + tags(pickNames()) + '<button type="button" class="gi-b gi-pill" data-gi="tell">Tell us about you</button><button type="button" class="gi-b gi-link" data-gi="start">Change my picks</button>'
      ) +
      '</div>'
    );
  }

  /* ---------- sheets (on the body, above the bars) ---------- */
  var host = null,
    open = '',
    back = null,
    step = false, /* the open sheet has its own history step, so the phone's Back closes it first (Site QA, Dec 25) */
    after = null;
  function unstep(then) {
    if (!step) {
      if (then) then();
      return;
    }
    step = false;
    var done = false;
    after = function () {
      if (done) return;
      done = true;
      after = null;
      if (then) then();
    };
    setTimeout(after, 500); /* in case the browser never answers */
    history.back();
  }
  function sheetHost() {
    if (!host || !host.isConnected) {
      host = document.createElement('div');
      host.id = 'gi-sheets';
      document.body.appendChild(host);
    }
    return host;
  }
  function sheet(kind, label, body) {
    var h = sheetHost();
    if (!open) back = document.activeElement;
    var was = open;
    open = kind;
    if (!was && !step)
      try {
        history.pushState(history.state, '', window.location.href);
        step = true;
      } catch (e) {}
    h.innerHTML =
      '<div class="gi-scrim" data-gi="close"></div><div class="gi-sheet gi-s-' + kind + '" role="dialog" aria-modal="true" aria-label="' + esc(label) + '" tabindex="-1"><span class="gi-grab" aria-hidden="true"></span><button type="button" class="gi-b gi-x" data-gi="close" aria-label="Close">' + ico('close', 20) + '</button><div class="gi-sin">' + body + '</div></div>';
    var s = h.querySelector('.gi-sheet');
    if (was) h.classList.add('on');
    else
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          h.classList.add('on');
        });
      });
    s.focus({ preventScroll: true });
  }
  function closeSheet(quiet, then) {
    if (!open) {
      if (then) then();
      return;
    }
    keep();
    open = '';
    if (host) {
      host.classList.remove('on');
      var h = host;
      setTimeout(function () {
        if (!open && h) h.innerHTML = '';
      }, 260);
    }
    if (!quiet && back && back.isConnected) back.focus({ preventScroll: true });
    back = null;
    unstep(then);
  }
  function wentSheet() {
    var L = went();
    sheet(
      'went',
      S.went.t,
      '<h2 class="gi-sh">' + esc(S.went.t) + '</h2><p class="gi-ssub">' + L.length + ' builds from the 2026 festival</p><ul class="gi-rows">' +
        L.map(function (x) {
          return '<li><img src="ic3/' + esc(x.id) + '.png" alt="" width="40" height="40" loading="lazy"><div><b class="pkp-head">' + esc(x.n) + '</b><span>' + esc(x.nx) + '</span></div></li>';
        }).join('') +
        '</ul><h3 class="gi-kick gi-soonh">' + esc(S.soon.t) + '</h3>' +
        S.soon.rows.map(function (r) {
          return '<button type="button" class="gi-b gi-row" data-gi="go" data-v="' + esc(r[2]) + '"><span><b>' + esc(r[0]) + '</b>' + esc(r[1]) + '</span>' + ico('next', 18) + '</button>';
        }).join('') +
        '<div class="gi-links">' + S.soon.more.map(function (r) { return '<button type="button" class="gi-b gi-link" data-gi="go" data-v="' + esc(r[1]) + '">' + esc(r[0]) + '</button>'; }).join('') + '</div>'
    );
  }
  function partnerSheet() {
    var d = data(),
      T = d.partners || [],
      N = d.nbp || [];
    sheet(
      'partners',
      S.brand.all,
      '<h2 class="gi-sh">' + esc(S.brand.all) + '</h2>' +
        T.map(function (t, i) {
          return '<h3 class="gi-kick gi-tier">' + esc(t.t) + '</h3><div class="gi-logos gi-l' + (i + 1) + '">' + t.p.map(function (q) { return i === 0 ? logo(q, 6500, 84) : logo(q, 2400, 48); }).join('') + '</div>';
        }).join('') +
        (N.length
          ? '<h3 class="gi-kick gi-tier">Who builds the neighborhoods</h3><ul class="gi-nbp">' + N.map(function (q) { return '<li><b>' + esc(q.n) + '</b><span>' + esc(q.r) + ' · ' + esc(q.h) + '</span></li>'; }).join('') + '</ul>'
          : '')
    );
  }
  function pickSheet() {
    sheet(
      'pick',
      'Your picks',
      '<h2 class="gi-sh">Your brand’s world</h2><div class="gi-grid" role="group" aria-label="Your brand’s world">' +
        S.worlds.map(function (w) {
          return '<button type="button" class="gi-b gi-tile" data-gi="world" data-v="' + w[0] + '">' + ico(w[0]) + '<span>' + esc(w[1]) + '</span></button>';
        }).join('') +
        '</div><h2 class="gi-sh gi-sh2">What you’d love</h2><div class="gi-chips gi-cl" role="group" aria-label="What you’d love, pick any">' +
        S.loves.map(function (l) {
          return '<button type="button" class="gi-b gi-chip" data-gi="love" data-v="' + l[0] + '">' + esc(l[1]) + '</button>';
        }).join('') +
        '</div><p class="gi-err" role="alert"></p><button type="button" class="gi-b gi-pill" data-gi="show">Show me</button>'
    );
    paintPicks();
  }
  function paintPicks() {
    if (!host) return;
    [].forEach.call(host.querySelectorAll('[data-gi="world"]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-v') === world ? 'true' : 'false');
    });
    [].forEach.call(host.querySelectorAll('[data-gi="love"]'), function (b) {
      b.setAttribute('aria-pressed', loves.indexOf(b.getAttribute('data-v')) >= 0 ? 'true' : 'false');
    });
  }
  function field(id, label, o) {
    o = o || {};
    return (
      '<div class="gi-f' + (o.co ? ' gi-co' : '') + '"><label for="gi-' + id + '">' + label + '</label><input class="gi-in" id="gi-' + id + '" name="' + id + '" type="' + (o.type || 'text') + '"' +
      (o.mode ? ' inputmode="' + o.mode + '"' : '') + ' autocomplete="' + (o.ac || 'off') + '" placeholder="' + esc(o.ph || '') + '" value="' + esc(typed[id] || '') + '"></div>'
    );
  }
  function leadSheet() {
    if (lead.way === 'brand' && brandName && !typed.org) typed.org = brandName;
    sheet(
      'lead',
      'Tell us about you',
      '<form class="gi-form" novalidate><div class="gi-kick">Your picks</div>' + tags(lead.picks) +
        '<div class="gi-sw" role="group" aria-label="Who are you?"><button type="button" class="gi-b" data-gi="who" data-v="me">Just me</button><button type="button" class="gi-b" data-gi="who" data-v="co">A company or group</button></div>' +
        field('org', 'Company or group', { co: 1, ac: 'organization' }) +
        field('name', 'Your name', { ac: 'name', ph: 'First and last' }) +
        field('email', 'Email', { ac: 'email', type: 'email', mode: 'email', ph: 'you@example.com' }) +
        field('web', 'Website <i>(optional)</i>', { co: 1, ac: 'url', mode: 'url', ph: 'yourbrand.com' }) +
        '<button type="button" class="gi-b gi-link" data-gi="note"' + (typed.note ? ' hidden' : '') + '>+ Add a note</button><div class="gi-f gi-nf"' + (typed.note ? '' : ' hidden') + '><label for="gi-note">Anything else?</label><textarea class="gi-in" id="gi-note" name="note" rows="3">' + esc(typed.note || '') + '</textarea></div>' +
        '<input class="gi-trap" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<p class="gi-err" role="alert"></p><button type="submit" class="gi-b gi-pill">Send</button><p class="gi-fine">' + (lead.way === 'brand' ? 'We’ll reply with ideas for your brand. ' : '') + 'We only use this to follow up with you.</p></form>'
    );
    paintWho();
  }
  function paintWho() {
    if (!host) return;
    [].forEach.call(host.querySelectorAll('[data-gi="who"]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-v') === lead.who ? 'true' : 'false');
    });
    [].forEach.call(host.querySelectorAll('.gi-co'), function (f) {
      f.hidden = lead.who !== 'co';
    });
  }
  function keep() {
    var f = host && host.querySelector('.gi-form');
    if (!f) return;
    ['name', 'email', 'org', 'web', 'note'].forEach(function (k) {
      if (f.elements[k]) typed[k] = f.elements[k].value;
    });
  }
  function send(f) {
    keep();
    var err = host.querySelector('.gi-err'),
      name = (typed.name || '').trim(),
      email = (typed.email || '').trim(),
      org = (typed.org || '').trim(),
      bad = '';
    [].forEach.call(f.querySelectorAll('[aria-invalid]'), function (x) {
      x.removeAttribute('aria-invalid');
    });
    if (lead.who === 'co' && !org) bad = ['org', 'Please add your company or group.'];
    else if (!name) bad = ['name', 'Please add your name.'];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad = ['email', 'Please check your email address.'];
    if (bad) {
      err.textContent = bad[1];
      f.elements[bad[0]].setAttribute('aria-invalid', 'true');
      f.elements[bad[0]].focus();
      return;
    }
    var W = by(S.ways, lead.way) || {},
      co = lead.who === 'co',
      note = [];
    if (co) note.push('Company or group: ' + org);
    if (co && (typed.web || '').trim()) note.push('Site: ' + typed.web.trim());
    if ((typed.note || '').trim()) note.push(typed.note.trim());
    var lp = new URLSearchParams({
      way: lead.way === 'brand' ? 'Brand partner' : W.t || 'Get involved',
      who: co ? 'Company or group: ' + org : 'Just me',
      budget: '',
      wants: lead.picks.join(', '),
      note: note.join('\n'),
      name: name,
      email: email,
      build: '',
      from: 'pickathon.com ' + String(window.location.hash || '').split('?')[0],
      website: f.elements.website.value || '',
    });
    var J = (data().buildPage || {}).join || {};
    try {
      fetch(J.leads || S.leads, { method: 'POST', mode: 'no-cors', body: lp }).catch(function () {});
    } catch (e) {}
    typed.note = '';
    sheet(
      'thanks',
      'Thank you',
      '<div aria-live="polite"><h2 class="gi-title gi-thx">Thanks, ' + esc(name.split(/\s+/)[0]) + '.</h2><p class="gi-hook">We’ll get back to you soon.</p>' + tags(co ? lead.picks.concat([org]) : lead.picks) + '</div><button type="button" class="gi-b gi-ghost" data-gi="close">Done</button>'
    );
  }

  /* ---------- drawing ---------- */
  function fit(el) {
    var m = el.closest('main'),
      phone = m && m.id === 'pk-scroll-phone',
      h = phone ? m.clientHeight : window.innerHeight - Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
    if (el.firstChild) el.firstChild.style.setProperty('--gi-fold', h + 'px'); /* the true first screen, for a phone on its side */
    if (el.firstChild) el.firstChild.style.setProperty('--gi-h', Math.max(520, h) + 'px');
  }
  /* the frame changes height when the cookie bar or the browser bar comes and goes */
  var ro = null,
    roH = 0;
  function reflow() {
    if (lastDoor) {
      fit(lastDoor);
      goWay(lastDoor, way, true);
    }
    if (lastBrand) fit(lastBrand);
    if (lastHire) fit(lastHire);
  }
  function watchFrame(el) {
    var m = el.closest('main');
    if (ro || !window.ResizeObserver || !m || m.id !== 'pk-scroll-phone') return;
    roH = m.clientHeight;
    ro = new ResizeObserver(function () {
      if (m.clientHeight === roH) return;
      roH = m.clientHeight;
      reflow();
    });
    ro.observe(m);
  }
  var lastDoor = null,
    lastBrand = null,
    lastHire = null,
    brandKey = '';
  function sync() {
    var g = document.getElementById('gi1'),
      b = document.getElementById('br1'),
      h = document.getElementById('bd1');
    if (!g) lastDoor = null;
    if (!h) lastHire = null;
    if (!b) lastBrand = null;
    if (!g && !b && !h) {
      if (open) {
        step = false; /* the page itself is gone */
        closeSheet(true);
      }
      if (ro) ro.disconnect();
      ro = null;
      return;
    }
    watchFrame(g || b || h);
    if (!data().hoods && !data().partners) return;
    var st = (app() && app().state && app().state.stack) || [],
      e = st[st.length - 1] || {};
    if (g && (g !== lastDoor || !g.firstChild)) {
      lastDoor = g;
      var want = { back: 'give' }[e.want] || e.want;
      S.ways.forEach(function (w, i) {
        if (w.id === want) way = i;
      });
      g.innerHTML = '<div class="gi1">' + door() + '</div>'; /* the app's render resets the island's own class and style, so both live inside it */
      fit(g);
      wireSlides(g);
      paintWay(g);
      goWay(g, way, true);
      if (want === 'work' || want === 'sell') wentSheet();
    }
    if (h && e.r === 'build') {
      if (h !== lastHire || !h.firstChild) {
        lastHire = h;
        h.innerHTML = '<div class="gi1">' + buildPage() + '</div>';
        fit(h);
      }
      if (e.door && !e.met) {
        e.met = 1; /* a link that asks for the form opens it once, not again on Back */
        DO.hire(S.build.picks[e.pick] || '');
      }
    }
    if (b) {
      var fw = e.r === 'partners' && by(S.worlds, e.fit) ? e.fit : '',
        k = fw ? fw + '|' + (e.love || '') : '';
      var full = k + '|' + (data().partners || []).length;
      if (b !== lastBrand || !b.firstChild || full !== brandKey) {
        var moved = b === lastBrand;
        lastBrand = b;
        brandKey = full;
        if (k) {
          world = fw;
          loves = (e.love || '').split(',').filter(function (l) {
            return by(S.loves, l);
          });
        }
        b.innerHTML = '<div class="gi1">' + (k ? builtPage() : brandPage()) + '</div>';
        fit(b);
        wireEx(b);
        if (moved) toTop(b);
      }
    }
  }
  function toTop(el) {
    var m = el.closest('main');
    if (m && m.id === 'pk-scroll-phone') m.scrollTop = 0;
    else window.scrollTo(0, 0);
  }
  function wireEx(root) {
    [].forEach.call(root.querySelectorAll('.gi-exs'), wireOne);
  }
  function wireOne(x) {
    var d = x.nextElementSibling && x.nextElementSibling.className === 'gi-dots' ? x.nextElementSibling.children : [];
    if (!x || d.length < 2) return;
    x.addEventListener(
      'scroll',
      function () {
        var n = Math.round(x.scrollLeft / Math.max(1, x.firstChild.offsetWidth));
        if (x.scrollLeft + x.clientWidth >= x.scrollWidth - 4) n = d.length - 1;
        [].forEach.call(d, function (i, j) {
          i.className = j === n ? 'on' : '';
        });
      },
      { passive: true }
    );
  }
  function go(to) {
    var a = app(),
      c = to.indexOf(':'),
      k = to.slice(0, c),
      v = to.slice(c + 1);
    if (k === 'url') window.open(v, '_blank', 'noopener');
    closeSheet(true, function () {
      if (k === 'farm') {
        if (window.__pkFarmGuide) window.__pkFarmGuide(v);
        a.go('hoods');
      } else if (k === 'hash') window.location.hash = v;
      else if (a && k === 'page') a.go('page', { p: v });
      else if (a && k === 'route') a.go(v);
    });
  }
  var DO = {
    way: function (v) {
      goWay(lastDoor, +v);
    },
    step: function (v) {
      goWay(lastDoor, way + +v);
    },
    chip: function (v) {
      lead = { who: S.ways[way].id === 'built' ? 'co' : 'me', way: S.ways[way].id, picks: [S.ways[way].t, v] };
      leadSheet();
    },
    brand: function () {
      go('route:partners');
    },
    went: wentSheet,
    partners: partnerSheet,
    start: pickSheet,
    world: function (v) {
      world = v;
      host.querySelector('.gi-err').textContent = '';
      paintPicks();
    },
    love: function (v) {
      var i = loves.indexOf(v);
      if (i >= 0) loves.splice(i, 1);
      else if (v === 'open') loves = ['open'];
      else
        loves = loves
          .filter(function (l) {
            return l !== 'open';
          })
          .concat([v]);
      paintPicks();
    },
    show: function () {
      if (!world) {
        host.querySelector('.gi-err').textContent = 'Pick a world to see your page.';
        return;
      }
      closeSheet(true, function () {
        app().go('partners', { fit: world, love: loves.join(',') });
      });
    },
    down: function () {
      var f = document.getElementById('gi-first');
      if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    hire: function (v) {
      lead = { who: 'co', way: 'built', picks: [by(S.ways, 'built').t].concat(v ? [v] : []) };
      leadSheet();
    },
    tell: function () {
      lead = { who: 'co', way: 'brand', picks: pickNames() };
      leadSheet();
    },
    who: function (v) {
      lead.who = v;
      paintWho();
    },
    note: function (v, b) {
      b.hidden = true;
      host.querySelector('.gi-nf').hidden = false;
      host.querySelector('#gi-note').focus();
    },
    go: go,
    close: function () {
      closeSheet();
    },
  };
  function mine(n) {
    return n && ((lastDoor && lastDoor.contains(n)) || (lastBrand && lastBrand.contains(n)) || (lastHire && lastHire.contains(n)) || (host && host.contains(n)));
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-gi]');
    if (!mine(b)) return;
    e.preventDefault();
    var f = DO[b.getAttribute('data-gi')];
    if (f) f(b.getAttribute('data-v') || '', b);
  });
  document.addEventListener('submit', function (e) {
    if (!e.target.classList || !e.target.classList.contains('gi-form')) return;
    e.preventDefault();
    send(e.target);
  });
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'gi-try') return;
    brandName = e.target.value.trim();
    typed.org = brandName;
    var n = lastBrand && lastBrand.querySelector('.gi-name');
    if (n) n.textContent = brandName || 'Your brand';
  });
  document.addEventListener('keydown', function (e) {
    if (open) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSheet();
        return;
      }
      if (e.key === 'Tab') {
        var L = [].filter.call(host.querySelectorAll('button,a,input:not(.gi-trap),textarea'), function (x) {
          return x.getClientRects().length;
        });
        if (!L.length) return;
        var a = document.activeElement,
          first = L[0],
          last = L[L.length - 1];
        if (e.shiftKey && (a === first || !host.contains(a) || a.classList.contains('gi-sheet'))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (a === last || !host.contains(a))) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && lastDoor && e.target.classList && e.target.classList.contains('gi-tab')) {
      e.preventDefault();
      goWay(lastDoor, way + (e.key === 'ArrowRight' ? 1 : -1));
      lastDoor.querySelectorAll('.gi-tab')[way].focus();
    }
  });
  var render0 = window.__render;
  if (typeof render0 === 'function')
    window.__render = function () {
      var r = render0.apply(this, arguments);
      try {
        sync();
      } catch (e) {
        if (window.console) console.error('pk-gi1', e);
      }
      return r;
    };
  function again() {
    try {
      sync();
    } catch (e) {}
  }
  window.addEventListener('hashchange', again);
  window.addEventListener('popstate', function () {
    if (after) after();
    else if (open && step) {
      step = false;
      closeSheet();
    }
    again();
  });
  window.addEventListener('resize', reflow);
  (function boot(n) {
    var a = app();
    if (a && a.state && a.state.data) again();
    else if (n < 200)
      setTimeout(function () {
        boot(n + 1);
      }, 50);
  })(0);
})();
