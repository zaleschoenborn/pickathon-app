/* pk-build1: Build with Pickathon, round 1 (Nov 13 2026). Route 'build'. Spec: photo-catalog/design_specs/build_page.md (Zale, Nov 8).
   Source: tools/build_r1/bd.js, spliced into index.html by tools/build_r1/build.py (<script id="pk-build1">, <style id="pk-build1-css">).
   Draws into <div id="bd1" data-pk-own> (the app's renderer leaves it alone). Every word comes from data.json buildPage and buildCopy;
   the builds row from hoods (2026: nx, by, hy; earlier years: pb + same-year pk-pb photos in hr) and privateBuilds.
   Dec 2: three doors under the hero; each opens a one-screen sheet on <body> (#bd1-sheet) that posts the same Google Form (buildForm). */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function app() { return window.comp || null; }
  function data() { var a = app(); return (a && a.state && a.state.data) || null; }
  var FOC = null;
  function focusOf(src) {
    if (!FOC) { FOC = {}; try { var x = new XMLHttpRequest(); x.open('GET', 'focus.json', false); x.send(); if (x.status === 200) FOC = JSON.parse(x.responseText) || {}; } catch (e) {} }
    var f = FOC[src]; return f ? f[0] + '% ' + f[1] + '%' : '50% 50%';
  }
  function yr(d) { return +((d.buildCopy || {}).year) || 2027; }
  function fill(s, d) { var y = yr(d); return String(s || '').replace(/\{year\}/g, y).replace(/\{year2\}/g, y + 1); }

  /* ---------- the builds: every build with a downstream home and a photo of that build ---------- */
  function builds(d, P) {
    var skip = new RegExp(P.went.skip, 'i'), out = [];
    Object.keys(d.hoods || {}).forEach(function (k) {
      var h = d.hoods[k]; if (!h || h.k === 'camp') return;
      var nx = String(h.nx || '').trim();
      if (!skip.test(nx)) {
        var im = (P.cards && P.cards[k]) || (h.g && h.g[0] && h.g[0].i) || h.i; /* the curated gallery's first shot: the structure, not the crowd */
        if (im) out.push({ kind: 'hood', y: '2026', h: k, nm: h.n, now: nx, im: im });
      }
      (h.pb || []).forEach(function (b) {
        var pt = String(b.pt || '').trim(); if (skip.test(pt)) return;
        var ph = (h.hr || []).filter(function (r) { return r.y === b.y && /pk-pb-/.test(r.i); })[0];
        if (ph) out.push({ kind: 'hood', y: b.y, h: k, nm: h.n, now: pt, im: ph.i });
      });
    });
    var pbi = 0; (d.privateBuilds || []).filter(function (p) { return p.i; }).forEach(function (p, j) { if (p.nx) out.push({ kind: 'priv', y: String(p.y), nm: String(p.n).replace(/\s*\(.*\)$/, ''), now: p.nx, im: p.i, story: p.story || 0, bs: 'pb-' + j }); });  /* each private build opens its build story page (#/built/pb-N) */
    return out;
  }
  function firms(d) {
    var seen = {}, L = [];
    Object.keys(d.hoods || {}).forEach(function (k) { (d.hoods[k].crl || []).forEach(function (c) {
      if (!/^(Design|Architecture|Design team)$/i.test(c[0]) || !/Architect/i.test(c[1]) || /University|School/i.test(c[1])) return;
      var n = c[1].replace(/\s*&\s*Interiors$/, '').replace(/\s+Architecture$/, '').trim(); if (!seen[n]) { seen[n] = 1; L.push(n); } }); });
    L = L.slice(0, 4); if (L.length < 2) return L.join('');
    return L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
  }

  /* the deadline card's heading already says the due date, so the line under it carries only what is new:
     the late window (the part of buildCopy.note after its semicolon) and the reply promise (buildCopy.short, after its first sentence) */
  function dueLine(C) {
    var n = String(C.note || ''), i = n.indexOf(';'), late = i < 0 ? n : n.slice(i + 1).trim();
    late = late.charAt(0).toUpperCase() + late.slice(1);
    var rest = String(C.short || '').split('. ').slice(1).join('. ').trim();
    return (late + (rest ? ' ' + rest : '')).trim();
  }
  var V = { kind: 'hood', y: '' };
  function page(d) {
    var P = d.buildPage, C = d.buildCopy || {}, all = builds(d, P);
    var years = []; all.forEach(function (b) { if (b.kind === V.kind && years.indexOf(b.y) < 0) years.push(b.y); }); years.sort().reverse();
    if (years.indexOf(V.y) < 0) V.y = years[0] || '';
    var row = all.filter(function (b) { return b.kind === V.kind && b.y === V.y; });
    var H = P.hero, W = P.went, G = P.get, D = P.doors;
    var chips = W.chips.filter(function (c) { return all.some(function (b) { return b.kind === c[0]; }); }).map(function (c) {
      return '<button type="button" class="bd-chip" aria-pressed="' + (V.kind === c[0]) + '" data-bd-kind="' + c[0] + '">' + esc(c[1]) + '</button>'; }).join('');
    var ysel = years.length > 1 ? '<label class="bd-ysel"><span class="bd-sr">Year</span><select data-bd-year>' + years.map(function (y) { return '<option' + (y === V.y ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></label>' : '';
    var cards = row.map(function (b) {
      var go = b.kind === 'hood' ? 'hood:' + b.h + ':' + b.y : b.bs ? 'built:' + b.bs : b.story ? 'story:' + b.story : '';
      var tag = go ? 'button type="button" data-bd-go="' + esc(go) + '"' : 'div';
      return '<li class="bd-card"><' + tag + ' class="bd-cin' + (go ? ' bd-link' : '') + '"><span class="bd-cim"><img src="' + esc(b.im) + '" alt="" loading="lazy" decoding="async" style="object-position:' + focusOf(b.im) + '"></span>' +
        '<span class="bd-ctx"><span class="bd-ck">' + esc(b.y + ' · ' + b.nm) + '</span><span class="bd-cnow">' + esc(W.now) + '</span><span class="bd-cto">' + esc(b.now) + '</span></span></' + tag.split(' ')[0] + '></li>'; }).join('');
    var fs = firms(d);
    return '<section class="bd-hero"><img class="bd-him" src="' + esc(H.im) + '" alt="" style="object-position:' + focusOf(H.im) + '"><div class="bd-hsh" aria-hidden="true"></div>' +
      '<button type="button" class="bd-tour" data-bd-tour="1" aria-label="' + esc(H.tour) + '"><span aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4 L20 12 L7 20 Z"/></svg></span>' + esc(H.tour) + '</button>' +
      '<div class="bd-hin"><p class="bd-k bd-hk">' + esc(H.k || C.eye || '') + '</p><h1 class="pl-d bd-h1">' + esc(H.t) + '</h1><p class="bd-hx">' + esc(H.x) + '</p>' +
      '<div class="bd-hb"><button type="button" class="pk-cta pri bd-cta" data-bd-doors="1">' + esc(H.cta) + '</button></div></div></section>' + doors(d) +
      '<section class="bd-sec bd-went" id="bd-went"><div class="bd-in"><div class="bd-wh"><div><p class="bd-k">' + esc(W.k) + '</p><h2 class="pl-d bd-h2">' + esc(W.t) + '</h2></div>' +
      '<div class="bd-arr"><button type="button" class="bd-ib" data-bd-arr="-1" aria-label="Previous builds">‹</button><button type="button" class="bd-ib" data-bd-arr="1" aria-label="Next builds">›</button></div></div>' +
      '<div class="bd-chips">' + chips + ysel + '</div></div>' +
      '<ul class="bd-row" data-bd-row="1">' + cards + '</ul>' + (W.more ? '<div class="bd-in bd-mo"><button type="button" class="pk-cta sec bd-more" data-bd-go="built:">' + esc(W.more) + '</button></div>' : '') + '</section>' +
      '<section class="bd-sec"><div class="bd-in"><div class="bd-get"><p class="bd-k">' + esc(G.k) + '</p><h2 class="pl-d bd-h2">' + esc(G.t) + '</h2><ol class="bd-gl">' +
      G.items.map(function (g, i) { var x = g[1].replace('{firms}', fs); if (!fs) x = x.replace(/^Firms like\s+design it/, 'Leading firms design it'); return '<li><span class="bd-gn" aria-hidden="true">' + (i + 1) + '</span><span><strong>' + esc(g[0]) + '</strong>' + esc(x) + '</span></li>'; }).join('') + '</ol></div>' +
      '</div></section>' +
      '<section class="bd-sec bd-last"><div class="bd-in"><div class="bd-due"><h2 class="pl-d bd-h2">' + esc(D.hello.t) + '</h2><p class="bd-dx">' + esc(D.hello.x) + '</p>' +
      '<button type="button" class="pk-cta sec bd-cta" data-bd-ask="hello">' + esc(D.hello.cta) + '</button></div></div></section>';
  }
  /* the three doors (Zale, Dec 1): one photo card each; the whole card opens that door's one-screen sheet */
  function doors(d) {
    var D = d.buildPage.doors;
    return '<section class="bd-sec bd-doors" id="bd-doors"><div class="bd-in"><p class="bd-k">' + esc(D.k) + '</p><h2 class="pl-d bd-h2">' + esc(D.t) + '</h2><ul class="bd-dg">' +
      D.items.map(function (o) {
        return '<li><button type="button" class="bd-door' + (o.gold ? ' bd-gold' : '') + '" data-bd-ask="' + o.id + '"><span class="bd-dim"><img src="' + esc(o.im) + '" alt="" loading="lazy" decoding="async" style="object-position:' + focusOf(o.im) + '"><span class="bd-dch">' + esc(o.chip) + '</span></span>' +
          '<span class="bd-dtx"><span class="bd-dk">' + esc(o.k) + '</span><span class="bd-dt">' + esc(o.t) + '</span><span class="bd-dx2">' + esc(o.x) + '</span>' +
          '<span class="bd-db' + (o.gold ? ' pri' : '') + '">' + esc(o.cta) + '<span aria-hidden="true">→</span></span><span class="bd-df">' + esc(fill(o.foot, d)) + '</span></span></button></li>'; }).join('') +
      '</ul></div></section>';
  }

  var root = null, lastKey = '';
  function sync() {
    var el = document.getElementById('bd1'); if (!el) { root = null; return; }
    var d = data(); if (!d || !d.buildPage) return;
    var k = V.kind + '|' + V.y;
    if (el !== root || !el.firstChild || k !== lastKey) {
      root = el; lastKey = k; el.innerHTML = page(d);
      [].forEach.call(el.querySelectorAll('.pl-d'), function (e) { e.classList.add('pkp-head'); });
      arrows(); fit();
    }
  }
  /* One screen per section. The hero fills the first screen on phone and tablet, and the builds photos take
     whatever height is left so the whole builds section (heading, chips, cards, stories button) fits the next one. */
  function headH() { /* height of the sticky header stack on layouts where the window scrolls (desktop) */
    var x = Math.round(window.innerWidth / 2), top = null, bot = null;
    for (var y = 1; y < 300; y += 6) {
      var e = document.elementFromPoint(x, y), hit = null;
      for (; e && e !== document.body && !hit; e = e.parentElement) { var ps = getComputedStyle(e).position; if ((ps === 'fixed' || ps === 'sticky') && e.getBoundingClientRect().height <= 220 && !(root && root.contains(e))) hit = e; }
      if (!hit) { if (top !== null) break; continue; }
      var r = hit.getBoundingClientRect(); top = top === null ? r.top : Math.min(top, r.top); bot = bot === null ? r.bottom : Math.max(bot, r.bottom);
    }
    return top === null ? 0 : bot - top;
  }
  function fit() {
    if (!root || !root.firstChild) return;
    var hero = root.querySelector('.bd-hero'), went = root.querySelector('.bd-went'); if (!hero || !went) return;
    var W = window.innerWidth, sc = document.getElementById('pk-scroll-phone'), band, first;
    if (sc && sc.contains(root) && getComputedStyle(sc).overflowY !== 'visible') { /* phone and tablet: the page scrolls inside this box, between the header and the tab bar */
      band = sc.clientHeight; first = band - (hero.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop);
    } else { band = window.innerHeight - headH(); first = window.innerHeight - (hero.getBoundingClientRect().top + (window.pageYOffset || 0)); }
    if (W < 1200) hero.style.minHeight = Math.round(Math.max(360, Math.min(first, W < 600 ? 760 : 720))) + 'px'; else hero.style.minHeight = '';
    var card = went.querySelector('.bd-card'); if (!card) return;
    went.style.setProperty('--bd-ph', '120px');
    var room = band - went.offsetHeight, max = Math.round(card.offsetWidth * 0.75);
    went.style.setProperty('--bd-ph', Math.max(120, Math.min(max, 120 + room)) + 'px');
  }
  function arrows() {
    if (!root) return; var r = root.querySelector('[data-bd-row]'); if (!r) return;
    var a = root.querySelectorAll('[data-bd-arr]'), over = r.scrollWidth > r.clientWidth + 4;
    if (a[0]) a[0].disabled = !over || r.scrollLeft < 4; if (a[1]) a[1].disabled = !over || r.scrollLeft > r.scrollWidth - r.clientWidth - 4;
    root.querySelector('.bd-arr').style.visibility = over ? '' : 'hidden';
  }
  document.addEventListener('scroll', function (e) { if (root && e.target && e.target.hasAttribute && e.target.hasAttribute('data-bd-row')) arrows(); }, true);
  window.addEventListener('resize', function () { arrows(); fit(); });
  window.addEventListener('load', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  function go(to) {
    var a = app(); if (!a) return; var p = to.split(':');
    if (p[0] === 'hood') { a.go('hood', p[2] && p[2] !== '2026' ? { h: p[1], y: p[2] } : { h: p[1] }); return; }
    if (p[0] === 'story') { a.go('story', { s: +p[1] }); return; }
    if (p[0] === 'built') { a.go('buildstory', { b: p[1] }); return; }
    if (p[0] === 'page') { a.go('page', { p: p[1] }); return; }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null; if (!t) return;
    var s = t.closest('#bd1-sheet'); if (s) { sheetClick(e, t); return; }
    if (!root || !root.contains(t)) return;
    var b;
    if ((b = t.closest('[data-bd-ask]'))) { e.preventDefault(); open(b.getAttribute('data-bd-ask')); return; }
    if ((b = t.closest('[data-bd-doors]'))) { e.preventDefault(); var dd = root.querySelector('#bd-doors'); if (dd) dd.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if ((b = t.closest('[data-bd-tour]'))) { e.preventDefault(); var A = app(); if (A && A.ssOpen) A.ssOpen('builds'); return; }
    if ((b = t.closest('[data-bd-kind]'))) { V.kind = b.getAttribute('data-bd-kind'); V.y = ''; sync(); return; }
    if ((b = t.closest('[data-bd-arr]'))) { var r = root.querySelector('[data-bd-row]'), c = r && r.querySelector('.bd-card'); if (r && c) r.scrollBy({ left: (+b.getAttribute('data-bd-arr')) * (c.offsetWidth + 16) * (window.innerWidth >= 1200 ? 2 : 1), behavior: 'smooth' }); return; }
    if ((b = t.closest('[data-bd-go]'))) { e.preventDefault(); go(b.getAttribute('data-bd-go')); }
  });
  document.addEventListener('change', function (e) { var t = e.target; if (root && t && t.hasAttribute && t.hasAttribute('data-bd-year') && root.contains(t)) { V.y = t.value; sync(); } });

  /* ---------- One door, one screen (Zale, Dec 2: "as simple as possible; get them in the door, talk after") ----------
     Optional tap chips, name and email (required), organization and a note (optional), Send. Every door posts the same
     Google Form (data.json buildForm, Creative Neighborhoods Lead Capture); the door and the picks go in the extra field.
     buildForm.live false = test mode: nothing is sent and the sheet says so. Flip it to true to connect. */
  var S = { door: 'need', a: {}, picks: [], sent: false, err: '', last: null };
  function sheetEl() { var s = document.getElementById('bd1-sheet'); if (!s) { s = document.createElement('div'); s.id = 'bd1-sheet'; s.className = 'bd1s'; s.hidden = true; document.body.appendChild(s); } return s; }
  function open(door, pre) {
    var d = data(); if (!d || !d.buildPage || !d.buildPage.ask) return;
    var A = d.buildPage.ask; door = A[door] ? door : 'need';
    S.last = document.activeElement; S.err = '';
    if (S.sent || S.door !== door) { S.sent = false; S.picks = []; }
    S.door = door; if (pre && S.picks.indexOf(pre) < 0) S.picks.push(pre);
    var s = sheetEl(); s.hidden = false; document.documentElement.classList.add('bd1-lock'); draw(true);
  }
  /* story pages call pkBuildStart('', buildType): door 1 with that build type picked */
  window.pkBuildStart = function (kind, builds) { open('need', builds || ''); };
  window.pkBuildDoor = open;
  function close() { var s = sheetEl(); s.hidden = true; document.documentElement.classList.remove('bd1-lock'); try { if (S.last && S.last.focus) S.last.focus(); } catch (e) {} }
  function draw(focusHead) {
    var d = data(), A = d.buildPage.ask, Q = A[S.door], s = sheetEl(), live = !!(d.buildForm || {}).live, h;
    var top = '<div class="bds-top"><span class="bds-sp"></span><span class="bds-ct">' + esc(Q.k) + '</span><button type="button" class="bds-ib" data-bds="close" aria-label="Close">✕</button></div>';
    if (S.sent) {
      h = '<h2 class="bds-q" tabindex="-1">' + esc(A.done) + '</h2><p class="bds-h">' + esc(A.doneX.replace('{email}', S.a.email || '')) + '</p>' +
        (live ? '' : '<p class="bds-test">' + esc(A.test) + '</p>') + '<button type="button" class="bds-btn sec" data-bds="builds">' + esc(A.doneB) + '</button>';
    } else {
      var fld = function (k, type, ac) { return '<label class="bds-l">' + esc(A[k]) + '<input type="' + type + '" autocomplete="' + ac + '" data-bds-f="' + k + '" value="' + esc(S.a[k] || '') + '"' + (k === 'name' || k === 'email' ? ' required' : '') + '></label>'; };
      h = '<h2 class="bds-q" tabindex="-1" id="bds-q">' + esc(Q.q) + '</h2>' +
        (Q.o ? '<p class="bds-h">' + esc(A.pick) + '</p><div class="bds-chips" role="group" aria-labelledby="bds-q">' + Q.o.map(function (o) { return '<button type="button" class="bds-chip" aria-pressed="' + (S.picks.indexOf(o[0]) >= 0) + '" data-bds-pick="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="bds-fs">' + fld('name', 'text', 'name') + fld('email', 'email', 'email') + fld('org', 'text', 'organization') +
        '<label class="bds-l bds-wide">' + esc(A.note) + '<textarea rows="2" data-bds-f="note">' + esc(S.a.note || '') + '</textarea></label></div>' +
        (S.err ? '<p class="bds-err" role="alert">' + esc(S.err) + '</p>' : '') + '<button type="button" class="bds-btn pri" data-bds="send">' + esc(A.send) + '</button>' +
        (live ? '' : '<p class="bds-test">' + esc(A.test) + '</p>');
    }
    s.innerHTML = '<div class="bds-back" data-bds="close"></div><div class="bds-panel" role="dialog" aria-modal="true" aria-label="' + esc(Q.k) + '">' + top + '<div class="bds-body">' + h + '</div></div>';
    if (focusHead) { var q = s.querySelector('.bds-q'); if (q) try { q.focus({ preventScroll: true }); } catch (e) {} }
  }
  function send() {
    var d = data(), A = d.buildPage.ask, Q = A[S.door], b = S.a, G = d.buildForm || {};
    var nm = String(b.name || '').trim(), em = String(b.email || '').trim();
    if (!nm || !em) { S.err = A.need2; draw(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { S.err = A.badEmail; draw(); return; }
    b.email = em;
    var picks = (Q.o || []).filter(function (o) { return S.picks.indexOf(o[0]) >= 0; }).map(function (o) { return o[1]; });
    var extra = ['Door: ' + Q.door, (Q.o ? Q.q + ' ' + (picks.join(', ') || 'not answered') : ''), 'Source: pickathon.com Build page'].filter(Boolean).join('\n');
    var E = G.entries || {}, fd = new URLSearchParams();
    fd.append(E.name, nm); fd.append(E.org, b.org || ''); fd.append(E.web, ''); fd.append(E.email, em); fd.append(E.phone, ''); fd.append(E.vision, b.note || ''); fd.append(E.extra, extra);
    if (G.live && G.action) { try { fetch(G.action, { method: 'POST', mode: 'no-cors', body: fd }).catch(function () {}); } catch (e) {} }
    window.__pkBuildLast = extra; S.sent = true; S.err = ''; draw(true);
  }
  function sheetClick(e, t) {
    var b;
    if ((b = t.closest('[data-bds-pick]'))) { var v = b.getAttribute('data-bds-pick'), i = S.picks.indexOf(v); if (i >= 0) S.picks.splice(i, 1); else S.picks.push(v); b.setAttribute('aria-pressed', String(i < 0)); return; }
    if (!(b = t.closest('[data-bds]'))) return; var k = b.getAttribute('data-bds');
    if (k === 'close') close();
    else if (k === 'send') send();
    else if (k === 'builds') { close(); var w = document.getElementById('bd-went'); if (w) w.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  /* deep links: #/build?door=need|help|back|hello opens that door once (the neighborhood card's build-crew button uses door=help) */
  var doorDone = '';
  function deepLink() {
    var m = String(window.location.hash || '').match(/^#\/build\?(?:.*&)?door=(need|help|back|hello)/);
    if (!m) { doorDone = ''; return; } if (doorDone === window.location.hash) return; doorDone = window.location.hash; setTimeout(function () { open(m[1]); }, 60);
  }
  document.addEventListener('input', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-bds-f')) S.a[t.getAttribute('data-bds-f')] = t.value; });
  document.addEventListener('change', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-bds-f')) S.a[t.getAttribute('data-bds-f')] = t.value; });
  document.addEventListener('keydown', function (e) {
    var s = document.getElementById('bd1-sheet'); if (!s || s.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') { var f = [].filter.call(s.querySelectorAll('button,input,select,textarea'), function (x) { return !x.disabled && x.offsetParent !== null; }); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  });
  /* leaving the Build page closes the sheet */
  var render0 = window.__render;
  if (typeof render0 === 'function') window.__render = function () { var r = render0.apply(this, arguments); try { sync(); if (document.getElementById('bd1')) deepLink(); var s = document.getElementById('bd1-sheet'); if (s && !s.hidden && !document.getElementById('bd1')) close(); } catch (e) { if (window.console) console.error('pk-build1', e); } return r; };
  function boot(n) { var a = app(); if (!a || !a.state || !a.state.data) { if (n < 200) setTimeout(function () { boot(n + 1); }, 50); return; } try { sync(); if (document.getElementById('bd1')) deepLink(); } catch (e) {} }
  boot(0);
})();
