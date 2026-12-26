/* About: one page, four topics (Our story, Contact, Press, Neighbors) on the shared Cover Page (start/0023) and Info Sheet (start/0019). Owner: Design: About.
   Zale, Dec 26 2026: 02:44 (what About holds), 03:05 (the cover's button only goes down; the page's real ask locks once you are there), 03:06 (build it).
   Route 'aboutus': #/about-us, #/about-us/press, #/about-us/story/home (an era's card is open). Old links to Our story, Press, Contact and Neighbors
   come here (pkAboutRoom, app/0135). Words and photos: 1700-pk-about1-data.js. Styles: 1590-pk-about1-css.css. */
(function () {
  'use strict';
  var D = null, ORDER = ['story', 'contact', 'press', 'neighbors'];
  function svg(p) { return '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var ICON = {
    story: svg('<g data-pki="our_story" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M2.5 11.5 12 3.5l9.5 8"/><path d="M5 10v11h14V10"/><path fill="currentColor" stroke-width="1" d="M12 18l-3.2-3.1a2 2 0 0 1 3.2-2.3 2 2 0 0 1 3.2 2.3z"/></g>'),
    contact: svg('<g data-pki="contact" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 8l2.5-2.5h13L21 8v8l-2.5 2.5h-13L3 16z"/><path d="M4 7.3 12 13.5l8-6.2"/></g>'),
    press: svg('<g data-pki="press" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 4.5h13.5v15.5H5L3 18z"/><path d="M16.5 9.5H21V18l-2 2h-2.5"/><path d="M6.7 9h6M6.7 13.3h6"/></g>'),
    neighbors: svg('<g data-pki="neighbors" transform="scale(1.6667)" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M2.5 13 7.7 8.5l5.2 4.5v7H2.5z"/><path d="M12 7.5 16 4l5.5 4.8V20h-4.6"/></g>')
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function app() { return window.comp || window.__pkApp || null; }
  function top() { var a = app(), s = a && a.state && a.state.stack; return (s && s[s.length - 1]) || {}; }
  var root = null, page = null, topic = '', sheet = '', busy = false;

  /* ---------- the topics ---------- */
  function head(t, x) { return '<h2 class="cp-h pkp-head">' + esc(t) + '</h2>' + (x ? '<p class="cp-l">' + esc(x) + '</p>' : ''); }
  function img(src, alt, pos) { return '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (pos ? ' style="object-position:' + pos + '"' : '') + ' loading="lazy" decoding="async">'; }
  function far(x) { return '<button type="button" class="pg-about-far" data-to="' + esc(x[1]) + '">' + esc(x[0]) + '<i class="cp-ra" aria-hidden="true"></i></button>'; }
  function facts(r) { return '<div class="ds-info-facts pg-about-facts">' + r.map(function (f) { return '<div><b>' + esc(f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('') + '</div>'; }
  var rows = function (r) { return window.pkCoverPage.rows(r); };
  function years() { var o = []; for (var y = 2026; y >= 1999; y--) if (y !== 2020 && y !== 2021) o.push(y); return o; }
  var BODY = {
    story: function (S) {
      return head(S.eras.h) + '<div class="pg-about-eras">' + rows(S.eras.r.map(function (k) { var e = D.eras[k]; return { icon: '<img src="i/yb/y' + e.badge + '.webp" alt="">', g: e.y, t: e.t, s: e.s, to: 'era:' + k }; })) + '</div>' + far(S.eras.go) +
        head(S.began.h, S.began.x) + rows(S.began.r) + far(S.began.go) +
        head(S.art.h, S.art.x) + '<div class="pg-about-wall">' + years().map(function (y) { return '<button type="button" data-to="route:past:y=' + y + '" aria-label="Pickathon ' + y + '">' + img('i/yb/y' + String(y).slice(2) + '.webp', '') + '<span aria-hidden="true">' + y + '</span></button>'; }).join('') + '</div>' +
        head(S.stands.h) + rows(S.stands.r);
    },
    contact: function (S) { return head(S.h) + rows(S.r); },
    press: function (S) {
      return head(S.facts.h, S.facts.x) + facts(S.facts.r) +
        head(S.quotes.h) + '<div class="pg-about-quotes">' + S.quotes.r.map(function (q) { return '<a href="' + esc(q[2]) + '" target="_blank" rel="noopener"><span><q>' + esc(q[0]) + '</q><small>' + esc(q[1]) + ' ↗<em class="pg-about-vh"> (opens in a new tab)</em></small></span></a>'; }).join('') + '</div>' +
        head(S.awards.h) + rows(S.awards.r) +
        head(S.ideas.h) + rows(S.ideas.r) +
        head(S.photos.h, S.photos.x) + '<div class="pg-about-photos">' + S.photos.r.map(function (p) { return '<figure>' + img(p[0], p[1] + ', Pickathon ' + S.photos.y) + '<figcaption>' + esc(p[1]) + ', ' + S.photos.y + '<small>Photo: ' + esc(p[2]) + '</small></figcaption></figure>'; }).join('') + '</div>';
    },
    neighbors: function (S) { return head(S.h) + rows(S.r); }
  };

  /* ---------- the address: a view of this page, never a new step back ---------- */
  function at(t, c, held) {
    var e = top(); if (e.r !== 'aboutus') return;
    if (t === 'story' && !c) t = '';
    if (t) e.t = t; else delete e.t;
    if (c) e.c = c; else delete e.c;
    try {
      var x = { r: 'aboutus' }; if (t) x.t = t; if (c) x.c = c;
      var h = window.pkRoute.hashOf(x), st = Object.assign({}, history.state, { e: x, h: h }); if (!held) delete st.dsInfo;
      history.replaceState(st, '', location.pathname + location.search + h);
    } catch (z) {}
  }
  function go(to) {
    var a = app(), p = to.split(':'), k = p[0], v = p.slice(1).join(':'); if (!a) return;
    if (k === 'room') { show(v); return; }
    if (k === 'era') { era(v); return; }
    if (k === 'mail') { location.href = 'mailto:' + v; return; }
    if (k === 'url') { window.open(v, '_blank', 'noopener'); return; }
    /* off to another page: if the answers were open, Back comes back to them and not to the photo */
    if (!sheet && page && page.where() === 'list') at(topic, 'list');
    if (k === 'page') a.go('page', { p: v });
    else if (k === 'hood') a.go('hood', { h: v });
    else if (k === 'plan') a.go('info', p[2] ? { step: p[1], c: p[2] } : { step: p[1] });
    else if (p[2]) { var q = p[2].split('='), x = {}; x[q[0]] = q[1]; a.go(p[1], x); }
    else a.go(p[1]);
  }

  /* ---------- an era: one card, the shared Info Sheet ---------- */
  function era(k) {
    var e = D.eras[k]; if (!e || !window.pkInfoSheet) return;
    var held = !!(history.state && history.state.dsInfo);
    busy = true;
    try {
      window.pkInfoSheet.open({
        title: e.t, photo: e.ph, photoAlt: e.alt, big: !!e.ph, here: held,
        html: '<div class="ab1 pg-about-card">' + (e.art ? img(e.art[0], e.art[1]) : '') + facts(e.facts) + '<p>' + esc(e.x) + '</p>' + e.go.map(far).join('') + '</div>',
        onClose: function () {
          if (busy) return; sheet = '';
          if (!history.state) return; /* a typed address, not a Back: the router needs it as it is */
          at(topic, page && page.where() === 'list' ? 'list' : '');
          setTimeout(function () { var b = root && root.querySelector('[data-to="era:' + k + '"]'); if (b && !sheet) b.focus({ preventScroll: true }); }, 0);
        }
      });
    } finally { busy = false; }
    sheet = k; at('story', k, true);
    var el = document.querySelector('.ds-info'); if (!el || el._ab) return; el._ab = 1;
    el.addEventListener('click', function (x) {
      var b = x.target.closest('[data-to]'); if (!b) return;
      /* the card comes down but its address stays in this history entry, so Back opens it again */
      busy = true; try { window.pkInfoSheet.gone(); } finally { busy = false; }
      go(b.getAttribute('data-to')); sheet = '';
    });
  }

  /* ---------- the page ---------- */
  function title() { setTimeout(function () { if (window.__pkRetitle) window.__pkRetitle(); }, 0); }
  function show(t) { /* a row that leads to another topic lands on its answers */
    topic = t; page.show(t); at(t, ''); page.toList(); title();
    var h = root.querySelector('.cp-body h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function build(el, t, c) {
    page = window.pkCoverPage(el, {
      topics: ORDER.map(function (k) { var S = D[k], P = innerWidth >= 1024 && S.wide || S, up = innerWidth < 600 && innerHeight > innerWidth; return { k: k, name: S.name, icon: ICON[k], ph: up ? S.tall : P.ph, pos: up ? '50% 50%' : P.pos, alt: P.alt, gold: S.gold, text: S.text, see: S.see, ask: [S.ask[0], function () { go(S.ask[1]); }], body: BODY[k](S) }; }),
      first: t, at: c ? 'list' : 'cover',
      onTopic: function (k) { topic = k; at(k, ''); title(); }
    });
    topic = t;
    el.firstChild.addEventListener('click', function (e) { var b = e.target.closest('[data-to]'); if (b && el.contains(b)) go(b.getAttribute('data-to')); });
  }
  function sync() {
    var el = document.getElementById('ab1');
    if (!el) { root = null; sheet = ''; return; }
    D = window.__pkAboutStory; if (!window.pkCoverPage || !D) return; /* the words load just after this file */
    var e = top(); if (e.r !== 'aboutus') return;
    var t = ORDER.indexOf(e.t) >= 0 ? e.t : 'story', c = String(e.c || '');
    if (c !== 'list' && !(t === 'story' && D.eras[c])) c = '';
    if (el !== root || !el.querySelector('.cp')) { root = el; build(el, t, c); }
    else if (t !== topic) { topic = t; page.toTop(); page.show(t); if (c) page.toList(); }
    if (!c || c === 'list' || c === sheet) return;
    if (history.state && history.state.dsInfo) { /* Back to an open card: the router puts the focus on the page's title, so bring it into the card */
      era(c); setTimeout(function () { var x = document.querySelector('.ds-info.in .ds-info-x'); if (x && !x.closest('.ds-info').contains(document.activeElement)) x.focus({ preventScroll: true }); }, 150);
      return;
    }
    /* a shared link to a card: put the page under it first, and open once the address has settled */
    sheet = c; at(t, 'list');
    setTimeout(function () { sheet = ''; if (root && document.contains(root) && topic === t && !document.querySelector('.ds-info.in')) era(c); }, 60);
  }
  var render0 = window.__render;
  if (typeof render0 === 'function') window.__render = function () { var r = render0.apply(this, arguments); try { sync(); } catch (e) { if (window.console) console.error('about', e); } return r; };
  (function boot(n) { var a = app(); if (a && a.state && a.state.data) { try { sync(); } catch (e) {} } else if (n < 200) setTimeout(function () { boot(n + 1); }, 50); })(0);
})();
