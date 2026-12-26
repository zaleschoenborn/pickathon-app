/* COVER PAGE: the one shape for pages that explain (Plan your trip, Join us, About). Owned by Design: Sitewide Rules. Looks: 0024-cover-page.css.
   Dec 26 02:50: the page under the cover is a drawer like Lineup, Watch and the Farm. Its handle peeks; pulled up, its own top grows out of that edge
   (icon and title, then the topics) and locks at the top. Same move, same numbers as 0015.
   Zale, Dec 26: 02:06 (Give), 02:15 (all topics), 02:20 (the title starts where it locks, just clear of Back), 02:23 (the icon sits where Back will be),
   02:26 (Join us, Plan and About). Spec: get_involved-128. The cover invites, the page answers, one card opens for one thing (Info Sheet, 0019).

   var c = pkCoverPage(el, {
     label: 'Plan your trip',
     topics: [{ k: 'stay', name: 'Sleep',            the short word: on the icon strip, on the cover and in the header, always the same
                icon: '<svg ...>',                   currentColor
                ph: 'i/x.jpg', pos: '50% 40%', alt: '',
                gold: 'Tent camping is included', text: 'Up to two lines',
                see: 'See places to sleep',          the cover's button: it only scrolls down to the answers
                ask: ['Pick your days', fn],         the button that locks at the bottom once you are there: the page's real ask
                body: '<h2 class="cp-h">4 ways to stay</h2>...'   its first heading peeks at the bottom of the cover
              }],
     first: 'stay', at: 'cover' | 'list',            where to open
     hide: ['']                                      topics that are not on the strip (an opening cover)
     onTopic: function (k) {}                        a swipe, the strip or "Next" changed the topic
   });
   c.show(k)  c.toList(smooth)  c.toTop()  c.where() 'cover' | 'list'  c.topic()
   One topic only: no strip, no swipe, no Next. Rows: .cp-r (photo or icon, gold line, name, line). Questions: .cp-q. Both are in 0024. */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.pkCoverPage = function (el, o) {
    var T = o.topics, hide = o.hide || [], strip = T.filter(function (t) { return hide.indexOf(t.k) < 0; }), one = T.length < 2, topic = null, live = true;
    var by = function (k) { return T.filter(function (t) { return t.k === k; })[0] || T[0]; }, idx = function (k) { return T.indexOf(by(k)); };
    el.innerHTML = '<div class="cp' + (one ? ' one' : '') + '"><div class="cp-cover"><div class="cp-phs">' +
      T.map(function (t) { return '<div class="cp-ph" role="img" data-ph="' + t.k + '" aria-label="' + esc(t.alt) + '" style="background-position:' + (t.pos || '50% 50%') + '"></div>'; }).join('') + '<div class="cp-sh" aria-hidden="true"></div></div>' +
      '<div class="cp-t"><i class="cp-ic" aria-hidden="true"></i><h1 class="cp-tt pkp-head"></h1></div>' +
      '<div class="cp-in"><div class="cp-txs">' + T.map(function (t) { return '<div class="cp-tx" data-tx="' + t.k + '"><div class="cp-g">' + esc(t.gold) + '</div><p class="cp-x">' + esc(t.text) + '</p></div>'; }).join('') + '</div><div class="cp-gl">' +
      (strip.length > 1 ? '<div class="cp-st" role="group" aria-label="Topics">' + strip.map(function (t) { return '<span role="button" tabindex="0" class="cp-b" data-tp="' + t.k + '">' + t.icon + '<span>' + esc(t.name) + '</span></span>'; }).join('') + '</div>' : '') +
      '<button type="button" class="ds-btn cp-see"></button></div></div></div>' +
      /* the drawer: its own top (handle, icon and title, the topics) grows out of its edge as it is pulled */
      '<div class="cp-sheet"><div class="cp-hd"><div class="cp-hr"><i class="cp-hi" aria-hidden="true"></i><b class="cp-ht pkp-head"></b></div>' +
      (strip.length > 1 ? '<div class="cp-ps" role="group" aria-label="Topics">' + strip.map(function (t) { return '<span role="button" tabindex="0" class="cp-p" data-tp="' + t.k + '">' + esc(t.name) + '</span>'; }).join('') + '</div>' : '') +
      '</div><i class="cp-grip" aria-hidden="true"></i><div class="cp-body"></div><div class="cp-ask"><button type="button" class="ds-btn cp-go"></button></div></div></div>';
    var C = el.firstChild, $ = function (s) { return C.querySelector(s); }, all = function (s, f) { [].forEach.call(C.querySelectorAll(s), f); };
    var tt = $('.cp-tt'), see = $('.cp-see'), ask = $('.cp-go'), body = $('.cp-body'), sheet = $('.cp-sheet'), hd = $('.cp-hd'), H = document.documentElement, big = function () { return innerWidth >= 1024; };
    function sc() { for (var n = el.parentElement; n && n !== document.body; n = n.parentElement) if (/auto|scroll/.test(getComputedStyle(n).overflowY)) return n; return document.scrollingElement; }
    function top0() { var s = sc(); return s === document.scrollingElement ? 0 : s.getBoundingClientRect().top; }
    function load(t) { var p = $('[data-ph="' + t.k + '"]'); if (p && !p.style.backgroundImage && t.ph) p.style.backgroundImage = 'url("' + t.ph + '")'; return p; }
    /* y: how far the drawer has been pulled. y2: where its grown top reaches the top of the screen and locks. g: 0 at rest, 1 locked */
    var y = 0, y2 = 1, on = false, last = 0, dir = 1, tch = false, idle = 0, busy = 0;
    function spot() {
      if (!C.isConnected || big()) return;
      y = Math.max(0, top0() - C.getBoundingClientRect().top); y2 = Math.max(1, sheet.offsetTop - hd.offsetHeight);
      var g = Math.min(1, y / y2); on = g >= 1;
      C.style.setProperty('--cp-g', g.toFixed(4)); C.classList.toggle('up', y > 1); C.classList.toggle('past', on); $('.cp-ask').inert = !on; hd.inert = !on;
      H.classList.toggle('cp-up', y > 60);
    }
    /* two resting places, open or locked, like every other drawer: a pull let go in between goes on the way it was heading */
    function rest() { if (tch || Date.now() < busy || big() || !C.isConnected) return; spot(); if (y <= 1 || on) return; var p = y / y2; if (dir > 0 ? p > .12 : p > .88) toList(true); else toTop(true); }
    function paint(k) {
      var t = by(k); topic = t.k; load(t);
      all('.cp-ph', function (e) { var on = e.getAttribute('data-ph') === topic; e.classList.toggle('on', on); e.setAttribute('aria-hidden', !on); });
      all('.cp-tx', function (e) { e.classList.toggle('on', e.getAttribute('data-tx') === topic); });
      all('.cp-b,.cp-p', function (e) { e.setAttribute('aria-pressed', e.getAttribute('data-tp') === topic); });
      tt.textContent = t.name; $('.cp-ic').innerHTML = $('.cp-hi').innerHTML = t.icon; $('.cp-ht').textContent = t.name; see.textContent = t.see; ask.textContent = t.ask[0];
      var nx = one || hide.indexOf(topic) >= 0 ? null : T[idx(topic) + 1]; /* an opening cover lists the topics itself */
      body.innerHTML = '<div class="cp-bi">' + t.body + '</div>' + (nx ? '<button type="button" class="cp-nx" data-nx="' + nx.k + '"><i>' + nx.icon + '</i><span><small>Next</small><b class="pkp-head">' + esc(nx.name) + '</b></span></button>' : '');
      /* the photos to each side wait until this one is in, so a phone never downloads three to show one (site_build-576) */
      var im = new Image(); im.onload = im.onerror = function () { setTimeout(function () { if (C.isConnected && topic === t.k) { var i = idx(topic); if (T[i + 1]) load(T[i + 1]); if (T[i - 1]) load(T[i - 1]); } }, 1200); }; im.src = t.ph || '';
      var pl = $('.cp-p[aria-pressed="true"]'); if (pl) pl.parentNode.scrollLeft = pl.offsetLeft - (pl.parentNode.clientWidth - pl.offsetWidth) / 2;
      spot();
    }
    var again = 0;
    function to(v, sm) {
      var s = sc(), was = -1, n = 0; sm = sm && !matchMedia('(prefers-reduced-motion: reduce)').matches; v = Math.max(0, Math.min(v, s.scrollHeight - s.clientHeight));
      busy = Date.now() + (sm ? 700 : 0); clearInterval(again); s.scrollTo({ top: v, behavior: sm ? 'smooth' : 'auto' });
      /* Safari can drop a smooth scroll after its first step when the page's classes change under it: if it has stopped short, ask again, then jump (Plan's chat, Dec 26) */
      if (sm) again = setInterval(function () { var at = s.scrollTop; if (tch || !C.isConnected || Math.abs(at - v) < 2 || ++n > 14) { clearInterval(again); return; } if (at === was) { busy = Date.now() + 500; s.scrollTo({ top: v, behavior: n < 6 ? 'smooth' : 'auto' }); } was = at; }, 80);
    }
    function toTop(sm) { to(0, sm); }
    function toList(sm) { var s = sc(); if (big()) to(s.scrollTop + body.getBoundingClientRect().top - 88, sm); else { spot(); to(s.scrollTop - y + Math.ceil(y2) + 1, sm); } }
    function show(k, quiet) { if (k === topic) return; var was = on; paint(k); if (was) toList(); if (!quiet && o.onTopic) o.onTopic(topic); }
    C.addEventListener('click', function (e) {
      var b = e.target.closest('.cp-b,.cp-p,.cp-see,.cp-go,.cp-nx,.cp-hr,.cp-qh') || (!on && !big() && e.target.closest('.cp-sheet')); if (!b) return;
      if (b === see || b === sheet) toList(true); else if (b === ask) by(topic).ask[1](topic);
      else if (b.classList.contains('cp-hr')) toTop(true);
      else if (b.classList.contains('cp-qh')) b.setAttribute('aria-expanded', b.parentNode.classList.toggle('open'));
      else if (b.classList.contains('cp-nx')) { show(b.getAttribute('data-nx')); }
      else show(b.getAttribute('data-tp'));
    });
    C.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && /cp-[bp]\b/.test(e.target.className)) { e.preventDefault(); show(e.target.getAttribute('data-tp')); } });
    function gone() { if (C.isConnected) return false; if (live) { live = false; document.removeEventListener('scroll', onS, true); removeEventListener('resize', spot); H.classList.remove('cp-up'); } return true; }
    function onS(e) { if (gone()) return; spot(); var t = sc().scrollTop; if (t !== last) dir = t > last ? 1 : -1; last = t; clearTimeout(idle); idle = setTimeout(rest, 130); }
    document.addEventListener('scroll', onS, { capture: true, passive: true }); addEventListener('resize', spot);
    addEventListener('hashchange', function () { if (live) setTimeout(gone, 60); });
    C.addEventListener('touchstart', function () { tch = true; busy = 0; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (k) { C.addEventListener(k, function () { tch = false; clearTimeout(idle); idle = setTimeout(rest, 130); }, { passive: true }); });
    if (window.ResizeObserver) new ResizeObserver(spot).observe(hd);
    if (window.IntersectionObserver) new IntersectionObserver(spot, { threshold: [0, 1] }).observe(sheet); /* opened while hidden (Back from Tickets): read the place again once it shows */
    /* swipe the cover to the next topic; it stops at both ends. The phone's own back swipe keeps its edge */
    if (!one) (function () {
      var x0 = 0, y0 = 0, on = 0, dx = 0, cur = null, nxt = null, to = null, W = 0;
      function clear() { [cur, nxt].forEach(function (i) { if (i) { i.classList.remove('drag', 'go'); i.style.transform = ''; } }); cur = nxt = null; }
      C.addEventListener('touchstart', function (e) { on = 0; if (e.touches.length !== 1 || cur || sheet.contains(e.target) || y > 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; W = C.clientWidth; if (x0 < 24 || x0 > W - 24) return; on = 1; dx = 0; }, { passive: true });
      C.addEventListener('touchmove', function (e) {
        if (!on) return; dx = e.touches[0].clientX - x0; var dy = e.touches[0].clientY - y0;
        if (on === 1) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { on = 0; return; } if (Math.abs(dx) < 10) return; on = 2; }
        if (e.cancelable) e.preventDefault();
        var t = T[idx(topic) + (dx < 0 ? 1 : -1)] || null;
        if (nxt && t !== to) { nxt.classList.remove('drag'); nxt.style.transform = ''; nxt = null; }
        to = t; cur = $('.cp-ph.on'); cur.classList.add('drag');
        if (!t) { cur.style.transform = 'translate3d(' + dx * .22 + 'px,0,0)'; return; }
        nxt = load(t); nxt.classList.add('drag'); cur.style.transform = 'translate3d(' + dx + 'px,0,0)'; nxt.style.transform = 'translate3d(' + (dx + (dx < 0 ? W : -W)) + 'px,0,0)';
      }, { passive: false });
      function end() {
        if (on !== 2) { on = 0; return; } on = 0;
        var ok = to && Math.abs(dx) > Math.min(70, W * .2), t = to, d = dx;
        [cur, nxt].forEach(function (i) { if (i) i.classList.add('go'); });
        if (cur) cur.style.transform = ok ? 'translate3d(' + (d < 0 ? -W : W) + 'px,0,0)' : 'translate3d(0,0,0)';
        if (nxt) nxt.style.transform = ok ? 'translate3d(0,0,0)' : 'translate3d(' + (d < 0 ? W : -W) + 'px,0,0)';
        setTimeout(function () { if (ok) show(t.k); clear(); }, 230);
      }
      C.addEventListener('touchend', end); C.addEventListener('touchcancel', end);
      C.addEventListener('keydown', function (e) { if (!e.target.classList.contains('cp-b')) return; var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, t = d && strip[strip.indexOf(by(topic)) + d]; if (!t) return; e.preventDefault(); show(t.k); $('[data-tp="' + t.k + '"]').focus(); });
    })();
    paint(o.first == null ? T[0].k : o.first);
    if (o.at === 'list') { toList(); setTimeout(function () { if (C.isConnected && !on) toList(); }, 80); }
    /* a direct link on a computer: the site holds every page at the top while it loads (0390), so go back to the answers until the visitor does something */
    if (o.at === 'list' && big()) (function () {
      var hold = true, off = function () { hold = false; removeEventListener('scroll', keep); }, keep = function () { if (!C.isConnected) return off(); if (hold && scrollY < 5) toList(); };
      ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (n) { addEventListener(n, off, { passive: true, once: true }); });
      addEventListener('scroll', keep, { passive: true }); setTimeout(off, 5000);
    })();
    return { show: function (k) { show(k, true); }, toList: toList, toTop: toTop, topic: function () { return topic; }, where: function () { return (big() ? body.getBoundingClientRect().top < innerHeight / 2 : on) ? 'list' : 'cover'; }, el: C };
  };
  /* the shared rows and questions, so no page draws its own */
  window.pkCoverPage.rows = function (a) { return '<div class="cp-rs">' + a.filter(Boolean).map(function (r) {
    var g = r.to ? 'button' : 'div';
    return '<' + g + (r.to ? ' type="button" data-to="' + esc(r.to) + '"' : '') + ' class="cp-r">' + (r.ph ? '<img class="cp-rp" src="' + esc(r.ph) + '" alt="" loading="lazy" decoding="async"' + (r.pos ? ' style="object-position:' + r.pos + '"' : '') + '>' : r.icon ? '<span class="cp-rp">' + r.icon + '</span>' : '') +
      '<span class="cp-rm">' + (r.g ? '<span class="cp-rg">' + esc(r.g) + '</span>' : '') + '<b class="pkp-head">' + esc(r.t) + '</b>' + (r.s ? '<span class="cp-rs2">' + esc(r.s) + '</span>' : '') + '</span>' + (r.to ? '<i class="cp-ra" aria-hidden="true"></i>' : '') + '</' + g + '>'; }).join('') + '</div>'; };
  window.pkCoverPage.questions = function (a) { return '<h2 class="cp-h pkp-head">Questions</h2><div class="cp-qs">' + a.map(function (q) { return '<div class="cp-q"><button type="button" class="cp-qh" aria-expanded="false"><span>' + esc(q[0]) + '</span><i aria-hidden="true"></i></button><div class="cp-qa">' + q[1] + '</div></div>'; }).join('') + '</div>'; };
})();
