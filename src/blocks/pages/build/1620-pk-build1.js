/* pk-build1: Build with Pickathon, round 1 (Nov 13 2026). Route 'build'. Spec: photo-catalog/design_specs/build_page.md (Zale, Nov 8).
   Source: tools/build_r1/bd.js, spliced into index.html by tools/build_r1/build.py (<script id="pk-build1">, <style id="pk-build1-css">).
   Draws into <div id="bd1" data-pk-own> (the app's renderer leaves it alone). Every word comes from data.json buildPage and buildCopy;
   the builds row from hoods (2026: nx, by, hy; earlier years: pb + same-year pk-pb photos in hr) and privateBuilds.
   Dec 2: three doors under the hero; each opens a one-screen sheet on <body> (#bd1-sheet) that posts the same Google Form (buildForm). */
(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function app() {
    return window.comp || null;
  }
  function data() {
    var a = app();
    return (a && a.state && a.state.data) || null;
  }
  var FOC = null;
  function focusOf(src) {
    if (!FOC) {
      FOC = {};
      try {
        var x = new XMLHttpRequest();
        x.open('GET', 'focus.json', false);
        x.send();
        if (x.status === 200) FOC = JSON.parse(x.responseText) || {};
      } catch (e) {}
    }
    var f = FOC[src];
    return f ? f[0] + '% ' + f[1] + '%' : '50% 50%';
  }
  function yr(d) {
    return +(d.buildCopy || {}).year || 2027;
  }
  function fill(s, d) {
    var y = yr(d);
    return String(s || '')
      .replace(/\{year\}/g, y)
      .replace(/\{year2\}/g, y + 1);
  }

  /* ---------- the builds: every build with a downstream home and a photo of that build ---------- */
  function builds(d, P) {
    var skip = new RegExp(P.went.skip, 'i'),
      out = [];
    Object.keys(d.hoods || {}).forEach(function (k) {
      var h = d.hoods[k];
      if (!h || h.k === 'camp') return;
      var nx = String(h.nx || '').trim();
      if (!skip.test(nx)) {
        var im =
          (P.cards && P.cards[k]) ||
          (h.g && h.g[0] && h.g[0].i) ||
          h.i; /* the curated gallery's first shot: the structure, not the crowd */
        if (im) out.push({ kind: 'hood', y: '2026', h: k, nm: h.n, now: nx, im: im });
      }
      (h.pb || []).forEach(function (b) {
        var pt = String(b.pt || '').trim();
        if (skip.test(pt)) return;
        var ph = (h.hr || []).filter(function (r) {
          return r.y === b.y && /pk-pb-/.test(r.i);
        })[0];
        if (ph) out.push({ kind: 'hood', y: b.y, h: k, nm: h.n, now: pt, im: ph.i });
      });
    });
    var skipN = P.went.skipName ? new RegExp(P.went.skipName, 'i') : null;
    (d.privateBuilds || [])
      .filter(function (p) {
        return p.i;
      })
      .forEach(function (p, j) {
        if (p.nx && !(skipN && skipN.test(p.n)))
          out.push({
            kind: 'priv',
            y: String(p.y),
            nm: String(p.n).replace(/\s*\(.*\)$/, ''),
            now: p.nx,
            im: p.i,
            story: p.story || 0,
            bs: 'pb-' + j,
          });
      }); /* each private build opens its build story page (#/built/pb-N) */
    return out;
  }
  function firms(d) {
    var seen = {},
      L = [];
    Object.keys(d.hoods || {}).forEach(function (k) {
      (d.hoods[k].crl || []).forEach(function (c) {
        if (
          !/^(Design|Architecture|Design team)$/i.test(c[0]) ||
          !/Architect/i.test(c[1]) ||
          /University|School/i.test(c[1])
        )
          return;
        var n = c[1]
          .replace(/\s*&\s*Interiors$/, '')
          .replace(/\s+Architecture$/, '')
          .trim();
        if (!seen[n]) {
          seen[n] = 1;
          L.push(n);
        }
      });
    });
    L = L.slice(0, 4);
    if (L.length < 2) return L.join('');
    return L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
  }

  /* the deadline card's heading already says the due date, so the line under it carries only what is new:
     the late window (the part of buildCopy.note after its semicolon) and the reply promise (buildCopy.short, after its first sentence) */
  function dueLine(C) {
    var n = String(C.note || ''),
      i = n.indexOf(';'),
      late = i < 0 ? n : n.slice(i + 1).trim();
    late = late.charAt(0).toUpperCase() + late.slice(1);
    var rest = String(C.short || '')
      .split('. ')
      .slice(1)
      .join('. ')
      .trim();
    return (late + (rest ? ' ' + rest : '')).trim();
  }
  var V = { kind: 'hood', y: '' };
  function page(d) {
    var P = d.buildPage,
      C = d.buildCopy || {},
      all = builds(d, P);
    /* Zale, Dec 2: one row, where did it all go; no neighborhood or private split, newest first */
    /* newest first, but mix the years so one place does not open the row twice (Zale, Dec 2) */
    var byY = {};
    all.forEach(function (b) {
      (byY[b.y] = byY[b.y] || []).push(b);
    });
    var ys = Object.keys(byY).sort().reverse(),
      row = [],
      last = [];
    while (row.length < all.length) {
      var moved = false;
      ys.forEach(function (y) {
        var q = byY[y];
        if (!q.length) return;
        var i = 0;
        while (i < q.length - 1 && last.indexOf(q[i].nm) >= 0) i++;
        var c = q.splice(i, 1)[0];
        row.push(c);
        last.push(c.nm);
        if (last.length > 6) last.shift();
        moved = true;
      });
      if (!moved) break;
    }
    var H = P.hero,
      W = P.went,
      G = P.get;
    var cards = row
      .map(function (b) {
        var go =
          b.kind === 'hood' ? 'hood:' + b.h + ':' + b.y : b.bs ? 'built:' + b.bs : b.story ? 'story:' + b.story : '';
        var tag = go ? 'button type="button" data-bd-go="' + esc(go) + '"' : 'div';
        return (
          '<li class="bd-card"><' +
          tag +
          ' class="bd-cin' +
          (go ? ' bd-link' : '') +
          '"><span class="bd-cim"><img src="' +
          esc(b.im) +
          '" alt="" loading="lazy" decoding="async" style="object-position:' +
          focusOf(b.im) +
          '"></span>' +
          '<span class="bd-ctx"><span class="bd-ck">' +
          esc(b.y + ' · ' + b.nm) +
          '</span><span class="bd-cnow">' +
          esc(W.now) +
          '</span><span class="bd-cto">' +
          esc(b.now) +
          '</span></span></' +
          tag.split(' ')[0] +
          '></li>'
        );
      })
      .join('');
    var fs = firms(d);
    return (
      '<section class="bd-hero"><img class="bd-him" src="' +
      esc(H.im) +
      '" alt="" style="object-position:' +
      focusOf(H.im) +
      '"><div class="bd-hsh" aria-hidden="true"></div>' +
      '<button type="button" class="bd-tour" data-bd-tour="1" aria-label="' +
      esc(H.tour) +
      '"><span aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4 L20 12 L7 20 Z"/></svg></span>' +
      esc(H.tour) +
      '</button>' +
      '<div class="bd-hin"><p class="bd-k bd-hk">' +
      esc(H.k || C.eye || '') +
      '</p><h1 class="pl-d bd-h1">' +
      esc(H.t) +
      '</h1><p class="bd-hx">' +
      esc(H.x) +
      '</p>' +
      '<div class="bd-hb"><button type="button" class="pk-cta pri bd-cta" data-bd-join="1">' +
      esc(H.cta) +
      '</button></div></div></section>' +
      '<section class="bd-sec bd-join" id="bd-join"><div class="bd-in"><div class="bd-jc" id="bd-jc">' +
      joinHTML(d) +
      '</div></div></section>' +
      '<section class="bd-sec bd-went" id="bd-went"><div class="bd-in"><div class="bd-wh"><div><p class="bd-k">' +
      esc(W.k) +
      '</p><h2 class="pl-d bd-h2">' +
      esc(W.t) +
      '</h2></div>' +
      '<div class="bd-arr"><button type="button" class="bd-ib" data-bd-arr="-1" aria-label="Previous builds">‹</button><button type="button" class="bd-ib" data-bd-arr="1" aria-label="Next builds">›</button></div></div>' +
      '</div>' +
      '<ul class="bd-row" data-bd-row="1">' +
      cards +
      '</ul>' +
      (W.more
        ? '<div class="bd-in bd-mo"><button type="button" class="pk-cta sec bd-more" data-bd-go="built:">' +
          esc(W.more) +
          '</button></div>'
        : '') +
      '</section>' +
      '<section class="bd-sec"><div class="bd-in"><div class="bd-get"><p class="bd-k">' +
      esc(G.k) +
      '</p><h2 class="pl-d bd-h2">' +
      esc(G.t) +
      '</h2><ol class="bd-gl">' +
      G.items
        .map(function (g, i) {
          var x = g[1].replace('{firms}', fs);
          if (!fs) x = x.replace(/^Firms like\s+design it/, 'Leading firms design it');
          return (
            '<li><span class="bd-gn" aria-hidden="true">' +
            (i + 1) +
            '</span><span><strong>' +
            esc(g[0]) +
            '</strong>' +
            esc(x) +
            '</span></li>'
          );
        })
        .join('') +
      '</ol></div>' +
      '</div></section>'
    );
  }
  /* ---------- Build with us: two ways in, one card (Zale, Dec 2: like the old page's switch, far less reading) ----------
     A two-way switch (I want something built / I want to be part of it), optional tap chips, name and email, Send.
     Posts the Creative Neighborhoods Lead Capture Google Form (data.json buildForm); the way in and the picks go in the
     extra field. buildForm.live false = test mode. */
  var J = { mode: 'need', ans: {}, a: {}, sent: false, err: '', ctx: '' };
  function modeOf(Q) {
    return (
      Q.modes.filter(function (m) {
        return m.id === J.mode;
      })[0] || Q.modes[0]
    );
  }
  function joinHTML(d) {
    var Q = d.buildPage.join,
      M = modeOf(Q),
      live = !!(d.buildForm || {}).live;
    /* the sitewide two-way switch (shared_picker_and_switch_dec4): tablist, gold fill and a check mark when picked */
    var ck =
      '<svg class="bd-swck" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var sw =
      '<div class="bd-sw" role="tablist" aria-label="' +
      esc(Q.t) +
      '">' +
      Q.modes
        .map(function (m) {
          return (
            '<button type="button" role="tab" class="bd-swb" aria-selected="' +
            (m.id === M.id) +
            '" aria-checked="' +
            (m.id === M.id) +
            '" data-bd-mode="' +
            m.id +
            '"><span class="bd-swt">' +
            esc(m.t) +
            '</span><span class="bd-swx">' +
            esc(m.x) +
            '</span>' +
            (m.id === M.id ? ck : '') +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    var bs = builds(d, d.buildPage),
      yrs = {};
    bs.forEach(function (b) {
      yrs[b.y] = 1;
    });
    var proof =
      Q.proof && bs.length
        ? '<p class="bd-jproof">' +
          esc(Q.proof.replace('{n}', bs.length).replace('{y}', Object.keys(yrs).length)) +
          ' <button type="button" class="bd-jpl" data-bd-went="1">' +
          esc(Q.proofL) +
          '</button></p>'
        : '';
    var head =
      (Q.k ? '<p class="bd-k">' + esc(Q.k) + '</p>' : '') +
      '<h2 class="pl-d bd-h2" id="bd-jh">' +
      esc(Q.t) +
      '</h2>' +
      proof;
    if (J.sent)
      return (
        head +
        sw +
        '<div class="bd-jdone" tabindex="-1"><p class="bd-jdt">' +
        esc(Q.done) +
        '</p><p class="bd-jdx">' +
        esc(Q.doneX.replace('{email}', J.a.email || '')) +
        '</p>' +
        (live ? '' : '<p class="bd-jtest">' + esc(Q.test) + '</p>') +
        '</div>'
      );
    var qs = M.qs
      .map(function (q, n) {
        var got = J.ans[q[0]] || [];
        return (
          '<p class="bd-jq" id="bd-jq' +
          n +
          '">' +
          esc(q[1]) +
          '</p><div class="bd-jchips" role="group" aria-labelledby="bd-jq' +
          n +
          '">' +
          q[2]
            .map(function (o) {
              return (
                '<button type="button" class="bd-jchip" aria-pressed="' +
                (got.indexOf(o[0]) >= 0) +
                '" data-bd-q="' +
                q[0] +
                '" data-bd-pick="' +
                esc(o[0]) +
                '"' +
                (q[3] ? ' data-bd-multi="1"' : '') +
                '>' +
                esc(o[1]) +
                '</button>'
              );
            })
            .join('') +
          '</div>'
        );
      })
      .join('');
    var fld = function (k, lab, type, ac) {
      return (
        '<label class="bd-jl">' +
        esc(lab) +
        '<input type="' +
        type +
        '" autocomplete="' +
        ac +
        '" data-bd-f="' +
        k +
        '" value="' +
        esc(J.a[k] || '') +
        '"' +
        (J.err && !String(J.a[k] || '').trim() ? ' class="bd-jbad" aria-invalid="true"' : '') +
        ' required></label>'
      );
    };
    return (
      head +
      sw +
      qs +
      '<input type="text" tabindex="-1" autocomplete="off" aria-hidden="true" data-bd-f="website" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '<label class="bd-jl bd-jnote">' +
      esc(M.note) +
      ' <span>' +
      esc(Q.opt) +
      '</span><textarea rows="2" data-bd-f="note">' +
      esc(J.a.note || '') +
      '</textarea></label>' +
      '<div class="bd-jfs">' +
      fld('name', Q.name, 'text', 'name') +
      fld('email', Q.email, 'email', 'email') +
      '</div>' +
      (J.err
        ? '<p class="bd-jerr" role="alert"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v6.5M12 16.6v.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' +
          esc(J.err) +
          '</p>'
        : '') +
      '<div class="bd-jgo"><button type="button" class="pk-cta pri bd-cta bd-jsend" data-bd-send="1">' +
      esc(Q.send) +
      '</button><span class="bd-jfoot">' +
      esc(fill(M.foot, d)) +
      '</span></div>' +
      (live ? '' : '<p class="bd-jtest">' + esc(Q.test) + '</p>')
    );
  }
  function joinDraw(focus) {
    var c = root && root.querySelector('#bd-jc'),
      d = data();
    if (!c || !d) return;
    c.innerHTML = joinHTML(d);
    if (focus === 'done') {
      var x = c.querySelector('.bd-jdone');
      if (x)
        try {
          x.focus({ preventScroll: true });
        } catch (e) {}
    }
    if (focus === 'err') {
      var y = c.querySelector('[data-bd-f="' + (String(J.a.name || '').trim() ? 'email' : 'name') + '"]');
      if (y) y.focus();
    }
  }
  function joinSend() {
    var d = data(),
      Q = d.buildPage.join,
      M = modeOf(Q),
      G = d.buildForm || {},
      b = J.a;
    var nm = String(b.name || '').trim(),
      em = String(b.email || '').trim();
    if (!nm || !em) {
      J.err = Q.need2;
      joinDraw('err');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) {
      J.err = Q.badEmail;
      joinDraw('err');
      return;
    }
    b.email = em;
    var lines = ['Way in: ' + M.door];
    M.qs.forEach(function (q) {
      var got = J.ans[q[0]] || [];
      lines.push(
        q[1].replace(/ Pick any\.$/, '') +
          ' ' +
          (q[2]
            .filter(function (o) {
              return got.indexOf(o[0]) >= 0;
            })
            .map(function (o) {
              return o[1];
            })
            .join(', ') || 'not answered')
      );
    });
    if (J.ctx) lines.push('Came from the build story button, build type: ' + J.ctx);
    lines.push('Source: pickathon.com Build page');
    var extra = lines.join('\n');
    if (Q.leads) {
      /* Dec 6: our own lead store (Sheet + summary email to sponsorship@), one field per answer */
      var pk = function (k) {
        var q = M.qs.filter(function (x) {
          return x[0] === k;
        })[0];
        if (!q) return '';
        var got = J.ans[k] || [];
        return q[2]
          .filter(function (o) {
            return got.indexOf(o[0]) >= 0;
          })
          .map(function (o) {
            return o[1];
          })
          .join(', ');
      };
      var lp = new URLSearchParams({
        way: M.t,
        who: pk('kind'),
        budget: pk('fund'),
        wants: pk('how'),
        note: b.note || '',
        name: nm,
        email: em,
        build: J.ctx || '',
        from: 'pickathon.com ' + String(window.location.hash || '#/build').split('?')[0],
        website: b.website || '',
      });
      try {
        fetch(Q.leads, { method: 'POST', mode: 'no-cors', body: lp }).catch(function () {});
      } catch (e) {}
    } else {
      var E = G.entries || {},
        fd = new URLSearchParams();
      fd.append(E.name, nm);
      fd.append(E.org, '');
      fd.append(E.web, '');
      fd.append(E.email, em);
      fd.append(E.phone, '');
      fd.append(E.vision, b.note || '');
      fd.append(E.extra, extra);
      if (G.live && G.action) {
        try {
          fetch(G.action, { method: 'POST', mode: 'no-cors', body: fd }).catch(function () {});
        } catch (e) {}
      }
    }
    window.__pkBuildLast = extra;
    J.sent = true;
    J.err = '';
    joinDraw('done');
  }
  function toJoin() {
    var c = root && root.querySelector('#bd-join');
    if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  var root = null,
    lastKey = '';
  function sync() {
    var el = document.getElementById('bd1');
    if (!el) {
      root = null;
      return;
    }
    var d = data();
    if (!d || !d.buildPage) return;
    var k = V.kind + '|' + V.y;
    if (el !== root || !el.firstChild || k !== lastKey) {
      root = el;
      lastKey = k;
      el.innerHTML = page(d);
      [].forEach.call(el.querySelectorAll('.pl-d'), function (e) {
        e.classList.add('pkp-head');
      });
      arrows();
      fit();
    }
  }
  /* One screen per section. The hero fills the first screen on phone and tablet, and the builds photos take
     whatever height is left so the whole builds section (heading, chips, cards, stories button) fits the next one. */
  function headH() {
    /* height of the sticky header stack on layouts where the window scrolls (desktop) */
    var x = Math.round(window.innerWidth / 2),
      top = null,
      bot = null;
    for (var y = 1; y < 300; y += 6) {
      var e = document.elementFromPoint(x, y),
        hit = null;
      for (; e && e !== document.body && !hit; e = e.parentElement) {
        var ps = getComputedStyle(e).position;
        if (
          (ps === 'fixed' || ps === 'sticky') &&
          e.getBoundingClientRect().height <= 220 &&
          !(root && root.contains(e))
        )
          hit = e;
      }
      if (!hit) {
        if (top !== null) break;
        continue;
      }
      var r = hit.getBoundingClientRect();
      top = top === null ? r.top : Math.min(top, r.top);
      bot = bot === null ? r.bottom : Math.max(bot, r.bottom);
    }
    return top === null ? 0 : bot - top;
  }
  function fit() {
    if (!root || !root.firstChild) return;
    var hero = root.querySelector('.bd-hero'),
      went = root.querySelector('.bd-went');
    if (!hero || !went) return;
    var W = window.innerWidth,
      sc = document.getElementById('pk-scroll-phone'),
      band,
      first;
    if (sc && sc.contains(root) && getComputedStyle(sc).overflowY !== 'visible') {
      /* phone and tablet: the page scrolls inside this box, between the header and the tab bar */
      band = sc.clientHeight;
      first = band - (hero.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop);
    } else {
      band = window.innerHeight - headH();
      first = window.innerHeight - (hero.getBoundingClientRect().top + (window.pageYOffset || 0));
    }
    if (W < 1200) hero.style.minHeight = Math.round(Math.max(360, Math.min(first, W < 600 ? 760 : 720))) + 'px';
    else hero.style.minHeight = '';
    var card = went.querySelector('.bd-card');
    if (!card) return;
    went.style.setProperty('--bd-ph', '120px');
    var room = band - went.offsetHeight,
      max = Math.round(card.offsetWidth * 0.75);
    went.style.setProperty('--bd-ph', Math.max(120, Math.min(max, 120 + room)) + 'px');
  }
  function arrows() {
    if (!root) return;
    var r = root.querySelector('[data-bd-row]');
    if (!r) return;
    var a = root.querySelectorAll('[data-bd-arr]'),
      over = r.scrollWidth > r.clientWidth + 4;
    if (a[0]) a[0].disabled = !over || r.scrollLeft < 4;
    if (a[1]) a[1].disabled = !over || r.scrollLeft > r.scrollWidth - r.clientWidth - 4;
    root.querySelector('.bd-arr').style.visibility = over ? '' : 'hidden';
  }
  document.addEventListener(
    'scroll',
    function (e) {
      if (root && e.target && e.target.hasAttribute && e.target.hasAttribute('data-bd-row')) arrows();
    },
    true
  );
  window.addEventListener('resize', function () {
    arrows();
    fit();
  });
  window.addEventListener('load', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  function go(to) {
    var a = app();
    if (!a) return;
    var p = to.split(':');
    if (p[0] === 'hood') {
      a.go('hood', p[2] && p[2] !== '2026' ? { h: p[1], y: p[2] } : { h: p[1] });
      return;
    }
    if (p[0] === 'story') {
      a.go('story', { s: +p[1] });
      return;
    }
    if (p[0] === 'built') {
      a.go('buildstory', { b: p[1] });
      return;
    }
    if (p[0] === 'page') {
      a.go('page', { p: p[1] });
      return;
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    if (!root || !root.contains(t)) return;
    var b;
    if ((b = t.closest('[data-bd-join]'))) {
      e.preventDefault();
      toJoin();
      return;
    }
    if ((b = t.closest('[data-bd-went]'))) {
      e.preventDefault();
      var wn = root.querySelector('#bd-went');
      if (wn) wn.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if ((b = t.closest('[data-bd-mode]'))) {
      var m = b.getAttribute('data-bd-mode');
      if (m !== J.mode || J.sent) {
        J.mode = m;
        J.ans = {};
        J.ctx = '';
        J.sent = false;
        J.err = '';
        joinDraw();
        var nb = root.querySelector('[data-bd-mode="' + m + '"]');
        if (nb) nb.focus();
      }
      return;
    }
    if ((b = t.closest('[data-bd-pick]'))) {
      var qk = b.getAttribute('data-bd-q'),
        v = b.getAttribute('data-bd-pick'),
        arr = J.ans[qk] || [],
        k = arr.indexOf(v);
      if (b.hasAttribute('data-bd-multi')) {
        if (k >= 0) arr.splice(k, 1);
        else arr.push(v);
      } else {
        arr = k >= 0 ? [] : [v];
      }
      J.ans[qk] = arr;
      [].forEach.call(root.querySelectorAll('[data-bd-q="' + qk + '"]'), function (x) {
        x.setAttribute('aria-pressed', String(arr.indexOf(x.getAttribute('data-bd-pick')) >= 0));
      });
      return;
    }
    if ((b = t.closest('[data-bd-send]'))) {
      e.preventDefault();
      joinSend();
      return;
    }
    if ((b = t.closest('[data-bd-tour]'))) {
      e.preventDefault();
      var A = app();
      if (A && A.ssOpen) A.ssOpen('builds');
      return;
    }
    if ((b = t.closest('[data-bd-kind]'))) {
      V.kind = b.getAttribute('data-bd-kind');
      V.y = '';
      sync();
      return;
    }
    if ((b = t.closest('[data-bd-arr]'))) {
      var r = root.querySelector('[data-bd-row]'),
        c = r && r.querySelector('.bd-card');
      if (r && c)
        r.scrollBy({
          left: +b.getAttribute('data-bd-arr') * (c.offsetWidth + 16) * (window.innerWidth >= 1200 ? 2 : 1),
          behavior: 'smooth',
        });
      return;
    }
    if ((b = t.closest('[data-bd-go]'))) {
      e.preventDefault();
      go(b.getAttribute('data-bd-go'));
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (root && t && t.hasAttribute && t.hasAttribute('data-bd-year') && root.contains(t)) {
      V.y = t.value;
      sync();
    }
  });

  /* story pages call pkBuildStart('', buildType): the Build page, "I want something built", that type picked */
  window.pkBuildStart = function (kind, builds) {
    window.location.hash = '#/build?door=need' + (builds ? '&pick=' + encodeURIComponent(builds) : '');
  };
  /* deep links: #/build?door=need (something built) or door=part|help|back|hello (be part of it); door=give|sponsor|crew or &how=a,b pre-pick chips; optional &pick= */
  var doorDone = '';
  function deepLink() {
    var h = String(window.location.hash || ''),
      m = h.match(/^#\/build\?(?:.*&)?door=(need|part|help|back|hello|give|sponsor|crew)/);
    if (!m) {
      doorDone = '';
      return;
    }
    if (doorDone === h) return;
    doorDone = h;
    var pk = h.match(/[?&]pick=([^&]+)/);
    J.mode = m[1] === 'need' ? 'need' : 'part';
    J.ans = {};
    J.ctx = pk ? decodeURIComponent(pk[1]) : '';
    J.sent = false;
    J.err = '';
    /* door=give|sponsor|crew (or &how=a,b) pre-pick chips on "Be part of it" */
    var pre = { give: ['donate'], sponsor: ['sponsor'], crew: ['crew'] }[m[1]] || [],
      hw = h.match(/[?&]how=([^&]+)/);
    if (hw) pre = decodeURIComponent(hw[1]).split(',');
    if (J.mode === 'part' && pre.length) {
      J.ans.how = pre.filter(function (v) {
        return /^(design|build|materials|donate|sponsor|crew)$/.test(v);
      });
      J.ctx = '';
    }
    joinDraw();
    setTimeout(toJoin, 80);
  }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-bd-f')) {
      J.a[t.getAttribute('data-bd-f')] = t.value;
      if (J.err) {
        J.err = '';
        var x = root && root.querySelector('.bd-jerr');
        if (x) x.remove();
      }
    }
  });
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key === 'Enter' && t && t.tagName === 'INPUT' && t.getAttribute && t.getAttribute('data-bd-f')) {
      e.preventDefault();
      joinSend();
    }
  });
  /* rerender hook */
  var render0 = window.__render;
  if (typeof render0 === 'function')
    window.__render = function () {
      var r = render0.apply(this, arguments);
      try {
        sync();
        if (document.getElementById('bd1')) deepLink();
      } catch (e) {
        if (window.console) console.error('pk-build1', e);
      }
      return r;
    };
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
      if (document.getElementById('bd1')) deepLink();
    } catch (e) {}
  }
  boot(0);
})();
