/* pk-gi1: the Get involved door, build 2 (Dec 6 2026). Route 'getinv', address #/get-involved (deep link #/get-involved?want=<pick id>).
   Question first, like Plan: "What do you want to do?" -> the list folds to "You picked · Change" and one answer card shows (photo, one line,
   one proof line, one button). Creative Neighborhoods' three ways lead; Work trade and Vendors say when they open (never disabled, never "Apply").
   Source: tools/getinvolved_r1/gi.js, spliced into index.html by tools/getinvolved_r1/build.py. Data: data.json getInvolved, else the embedded
   window.__pkGetInvolved (tools/getinvolved_r1/getinvolved.json). Draws into <div id="gi1" data-pk-own>. */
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
  function site() {
    var a = app();
    return (a && a.state) || window.__pkSt || {};
  }
  var CHEV =
    '<svg class="gi-chev" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ARR =
    '<svg class="gi-arr" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var want = '';
  function pickOf(S, id) {
    return (
      (S.picks || []).filter(function (p) {
        return p.id === id;
      })[0] || null
    );
  }
  function html(S) {
    var H = S.hero || {},
      P = want ? pickOf(S, want) : null,
      o = '';
    o +=
      '<section class="gi-hero"><img src="' +
      esc(H.im) +
      '" alt="' +
      esc(H.alt) +
      '" style="object-position:' +
      esc(H.pos || '50% 50%') +
      '" fetchpriority="high" decoding="async">' +
      '<div class="gi-hx">' +
      (H.kick ? '<p class="gi-kick">' + esc(H.kick) + '</p>' : '') +
      '<h1 class="gi-h1">' +
      esc(H.h1) +
      '</h1>' +
      (H.line ? '<p class="gi-line">' + esc(H.line) + '</p>' : '') +
      '</div></section>';
    o += '<section class="gi-ask" aria-labelledby="gi-q">';
    if (!P) {
      var row = function (p) {
        return (
          '<li><button type="button" class="gi-go gi-row' +
          (p.state === 'closed' ? ' gi-soon' : '') +
          '" data-gi-want="' +
          esc(p.id) +
          '">' +
          '<span class="gi-rt"><span class="gi-rh">' +
          esc(p.title) +
          '</span><span class="gi-rs">' +
          esc(p.sub) +
          '</span></span>' +
          CHEV +
          '</button></li>'
        );
      };
      o += '<h2 class="gi-q" id="gi-q">' + esc(S.q) + '</h2>';
      (S.groups || [{ id: '', t: '' }]).forEach(function (g, gi) {
        var L = (S.picks || []).filter(function (p) {
          return !g.id || p.group === g.id;
        });
        if (!L.length) return;
        o +=
          (g.t ? '<h3 class="gi-gh" id="gi-g' + gi + '">' + esc(g.t) + '</h3>' : '') +
          '<ul class="gi-rows"' +
          (g.t ? ' aria-labelledby="gi-g' + gi + '"' : '') +
          '>' +
          L.map(row).join('') +
          '</ul>';
      });
    } else {
      o +=
        '<h2 class="gi-sr" id="gi-q">' +
        esc(S.q) +
        '</h2>' +
        '<div class="gi-you"><span class="gi-yl">' +
        esc(S.q) +
        '</span><span class="gi-yv">' +
        esc(P.title) +
        '</span>' +
        '<button type="button" class="gi-go gi-chg" data-gi-want="">' +
        esc(S.change || 'Change') +
        ' ›</button></div>' +
        '<article class="gi-card" aria-labelledby="gi-at"><img src="' +
        esc(P.im) +
        '" alt="' +
        esc(P.alt) +
        '" style="object-position:' +
        esc(P.pos || '50% 50%') +
        '" decoding="async">' +
        '<div class="gi-tx"><span class="gi-lab">' +
        esc(P.label) +
        '</span><h3 id="gi-at" tabindex="-1" class="gi-t' +
        ((P.ct || P.title).length > 22 ? ' gi-tl' : '') +
        '">' +
        esc(P.ct || P.title) +
        '</h3>' +
        (P.line ? '<p class="gi-l">' + esc(P.line) + '</p>' : '') +
        (P.proof ? '<p class="gi-pf">' + esc(P.proof) + '</p>' : '') +
        '<button type="button" class="pk-cta ' +
        (P.state === 'open' ? 'pri' : 'sec') +
        ' gi-btn gi-go" data-gi-go="' +
        esc(P.to) +
        '">' +
        esc(P.button) +
        ARR +
        '</button>' +
        (P.note ? '<p class="gi-note">' + esc(P.note) + '</p>' : '') +
        '</div></article>';
    }
    o += '</section>';
    o +=
      '<div class="gi-links">' +
      (S.links || [])
        .map(function (l) {
          return '<button type="button" class="gi-lk gi-go" data-gi-go="' + esc(l.to) + '">' + esc(l.t) + '</button>';
        })
        .join('') +
      '</div>';
    return o;
  }
  function go(to) {
    var a = app(),
      c = to.indexOf(':'),
      k = to.slice(0, c),
      v = to.slice(c + 1);
    if (k === 'hash') {
      window.location.hash = v;
      return;
    }
    if (k === 'mail') {
      window.location.href = 'mailto:' + v;
      return;
    }
    if (!a) return;
    if (k === 'route') {
      a.go(v);
      return;
    }
    if (k === 'page') {
      a.go('page', { p: v });
      return;
    }
    if (k === 'story') {
      a.go('story', { s: +v });
      return;
    }
    if (k === 'url') {
      window.open(v, '_blank', 'noopener');
      return;
    }
  }
  function data() {
    return (site().data || {}).getInvolved || window.__pkGetInvolved || null;
  }
  var root = null,
    lastKey = '',
    lastHash = '';
  function fromHash(S) {
    var h = String(window.location.hash || '');
    if (h === lastHash) return;
    lastHash = h;
    var m = h.match(/^#\/get-involved\?(?:.*&)?want=([a-z]+)/);
    want = m && pickOf(S, m[1]) ? m[1] : '';
  }
  function draw(focusCard) {
    var S = data();
    if (!root || !S) return;
    root.innerHTML = html(S);
    lastKey = JSON.stringify(S).length + '|' + want;
    if (focusCard) {
      var t = root.querySelector(want ? '#gi-at' : '.gi-row'),
        box = root.querySelector('.gi-ask');
      if (box && box.scrollIntoView) box.scrollIntoView({ block: 'start', behavior: 'smooth' });
      if (t)
        setTimeout(function () {
          try {
            t.focus({ preventScroll: true });
          } catch (e) {
            t.focus();
          }
        }, 60);
    }
  }
  function sync() {
    var el = document.getElementById('gi1');
    if (!el) {
      root = null;
      lastHash = '';
      return;
    }
    var S = data();
    if (!S) return;
    fromHash(S);
    var k = JSON.stringify(S).length + '|' + want;
    if (el !== root || !el.firstChild || k !== lastKey) {
      root = el;
      draw(false);
    }
  }
  document.addEventListener('click', function (e) {
    if (!root || !e.target.closest) return;
    var w = e.target.closest('[data-gi-want]');
    if (w && root.contains(w)) {
      e.preventDefault();
      want = w.getAttribute('data-gi-want');
      draw(true);
      return;
    }
    var b = e.target.closest('[data-gi-go]');
    if (!b || !root.contains(b)) return;
    e.preventDefault();
    go(b.getAttribute('data-gi-go'));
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
  window.addEventListener('hashchange', function () {
    try {
      sync();
    } catch (e) {}
  });
  function boot(n) {
    var a = app();
    if (!a || !a.state || !a.state.data) {
      if (n < 200)
        setTimeout(function () {
          boot(n + 1);
        }, 50);
      return;
    }
    try {
      sync();
    } catch (e) {}
  }
  boot(0);
  window.__pkGi1 = {
    refresh: function () {
      lastKey = '';
      sync();
    },
    pick: function (id) {
      want = id || '';
      draw(true);
    },
  };
})();
