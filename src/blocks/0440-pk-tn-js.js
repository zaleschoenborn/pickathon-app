
(function () {
  var COL = [['leg', 'Legends', 'Legend', '#D6B54A'], ['disc', 'Discoveries', 'Discovery', '#9FCB8A'], ['deep', 'Deep cuts', 'Deep cut', '#7FD3E6'], ['none', 'Also played', 'Also played', '#8E887D']];   /* Round 3 B7: Neither is not a class; the rest of the bill sits quiet, in grey, with no class name */
  var CI = { leg: 0, disc: 1, deep: 2, none: 3 };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ST = {};
  function mo(s) { var p = s.split('-'); return MON[+p[1] - 1] + ' ' + p[0]; }
  function months(a, b) { var x = a.split('-'), z = b.split('-'); return (+z[0] - +x[0]) * 12 + (+z[1] - +x[1]); }
  function cap(Y, i) {
    var n = Y.dates.length - 1;
    if (i === n) return 'Now';
    if (i === Y.fest) return 'At the festival';
    if (i < Y.fest) return 'When booked';
    var m = months(Y.dates[Y.fest], Y.dates[i]);
    return m === 6 ? 'Six months on' : m === 12 ? 'A year on' : m === 18 ? '18 months on' : m === 24 ? 'Two years on' : m + ' months on';
  }
  function nextRating() { var t = new Date(), y = t.getFullYear(), m = t.getMonth(); return m < 1 ? 'Feb 1, ' + y : m < 7 ? 'Aug 1, ' + y : 'Feb 1, ' + (y + 1); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function openAct(n, y) {
    var b = document.querySelector('button.pk-b1[aria-label^="' + n.replace(/"/g, '\\"') + '"]') || document.querySelector('button.pk-b3[aria-label^="' + n.replace(/"/g, '\\"') + '"]');
    try { if (window.__pkApp && window.__pkApp.go) { window.__pkApp.go('act', { n: n, y: y }); return; } } catch (e) {}
    if (b) b.click();
  }
  function build(host, y, Y) {
    var RM0 = false; try { RM0 = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {} var s = ST[y] || (ST[y] = { i: Y.dates.length - 1, sel: null });  /* Round 3 (M7): opens on Today, so its counts match the bill's classes; it still plays forward once when it scrolls into view */
    var F = Y.fest, N = Y.dates.length - 1;
    /* Zale, Nov 11: one calendar and a slider drive the dots. Position s.f is continuous; between two rated dates each act that changes class moves at its own steady point, so the in-between months read as a gradual reshuffle until the six-month data fills them in. */
    if (s.f == null) s.f = s.i;
    var hsh = function (t) { var h = 7; for (var q = 0; q < t.length; q++) h = (h * 31 + t.charCodeAt(q)) % 9973; return h / 9973; };
    var TH = Y.acts.map(function (a) { return 0.18 + 0.64 * hsh(a.n); });
    var ix = function (k, f) { var i0 = Math.min(N, Math.floor(f + 1e-6)), fr = f - i0; return (i0 < N && fr >= TH[k]) ? i0 + 1 : i0; };
    var sig = function () { return Y.acts.map(function (a, k) { return ix(k, s.f); }).join(''); }, lastSig = '';
    if (s.sel == null) {
      var best = null, bv = -99;
      Y.acts.forEach(function (a, k) { if (a.c[F] !== a.c[N]) { var v = (a.m[N] - a.m[F]) * 100 + a.m[N]; if (v > bv) { bv = v; best = k; } } });
      s.sel = best == null ? 0 : best;
    }
    if (!window._tnTg) { window._tnTg = 1; document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('.pk-tn-tg'); if (!b) return; var w0 = b.closest('.pk-tn'), o = w0.classList.toggle('pk-tn-open'); (window._tnOpen = window._tnOpen || {})[w0.getAttribute('data-y')] = o; b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.textContent = o ? 'Hide the dots' : 'See who moved up'; }); }
    var ONE = !Y.dates || Y.dates.length < 2;   /* only a Now snapshot for this year: no date stepper, no festival claim */
    var w = document.createElement('div');
    w.className = 'pk-tn' + (ONE ? ' pk-tn-one' : '') + (Y.dates && Y.dates.length === 2 ? ' pk-tn-two' : ''); w.setAttribute('data-y', y); var TNO = !(window._tnOpen && window._tnOpen[y] === false); if (TNO) w.className += ' pk-tn-open'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Who broke out: how the ' + y + ' bands moved since the festival');
    var RK = { leg: 3, disc: 2, deep: 1, none: 0 }, UP = ONE ? [] : Y.acts.filter(function (q) { return RK[q.c[q.c.length - 1]] > RK[q.c[0]]; }), NUP = UP.length, TOPU = UP.slice().sort(function (p1, q1) { return (RK[q1.c[q1.c.length - 1]] - RK[p1.c[p1.c.length - 1]]) || ((q1.m[q1.m.length - 1] || 0) - (p1.m[p1.m.length - 1] || 0)); }).slice(0, 3).map(function (q) { return q.n; }), TOPL = TOPU.length > 1 ? TOPU.slice(0, -1).join(', ') + ' and ' + TOPU[TOPU.length - 1] : (TOPU[0] || ''); if (!ONE && NUP === 0) w.style.setProperty('display', 'none', 'important');
    var TTL = ONE ? 'Where ' + y + ' stands now' : NUP === 0 ? 'Nobody has moved up since ' + y : 'Who broke out since ' + y, SUB = (!ONE && NUP > 0) ? (function () { var CL = { leg: ['Legend', '#D6B54A'], disc: ['Discovery', '#9FCB8A'], deep: ['Deep cut', '#7FD3E6'], none: ['Also played', '#9A9486'] }, esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }; var rows = UP.slice().sort(function (p1, q1) { return (RK[q1.c[q1.c.length - 1]] - RK[p1.c[p1.c.length - 1]]) || ((q1.m[q1.m.length - 1] || 0) - (p1.m[p1.m.length - 1] || 0)); }).slice(0, 3).map(function (q) { var a = CL[q.c[0]] || CL.none, z = CL[q.c[q.c.length - 1]] || CL.none; return '<li class="pk-tn-mv"><b>' + esc(q.n) + '</b><span class="pk-tn-ch"><i style="background:' + a[1] + '"></i>' + a[0] + '<em aria-hidden="true">\u2192</em><i style="background:' + z[1] + '"></i>' + z[0] + '</span></li>'; }).join(''); return '<ul class="pk-tn-mvs" aria-label="Biggest movers">' + rows + '</ul>'; })() : '';
    w.innerHTML = '<p class="pk-tn-k">' + (ONE ? 'Where they stand' : 'Who broke out') + '</p><h3 class="pk-tn-h">' + TTL + '</h3>' + SUB + '<button type="button" class="pk-tn-tg" aria-expanded="' + (TNO ? 'true' : 'false') + '">' + (TNO ? 'Hide the dots' : (ONE ? 'See the dots' : 'See all ' + NUP + ' who moved up \u2192')) + '</button>' +
      (ONE ? '<p class="pk-tn-p">The ' + Y.acts.length + ' bands of ' + y + ', by class now.</p>' : Y.dates.length === 2 ? '<p class="pk-tn-p">The ' + Y.acts.length + ' bands of ' + y + ', by class at the festival and now.</p>' : '<p class="pk-tn-p">The ' + Y.acts.length + ' bands of ' + y + ', by class at the festival and now. Nobody is a Discovery at the festival; it shows in the rooms they play after.</p>') +
      '<div class="pk-tn-nav"><span class="pk-tn-cal" aria-hidden="true"><b></b><b></b></span><div class="pk-tn-sl"><input type="range" class="pk-tn-rg" min="0" max="1000" value="1000" aria-label="Slide from the ' + y + ' festival to today"><span class="pk-tn-cap" aria-live="polite"></span></div><button type="button" class="pk-tn-chip pk-tn-playb" aria-label="Play the years">\u25B6 Play</button></div>' +
      '<p class="pk-tn-now">' + 'Now' + '</p><div class="pk-tn-cols">' + COL.map(function (c, ci) { var nF = 0; if (!ONE) Y.acts.forEach(function (a) { if (CI[a.c[F]] === ci) nF++; }); return '<div style="--c:' + c[3] + '"><b></b><span>' + c[1] + '</span>' + (ONE ? '' : '<small>' + (c[0] === 'disc' ? 'after the festival' : nF + ' at the festival') + '</small>') + '</div>'; }).join('') + '</div>' +
      '<div class="pk-tn-f" aria-hidden="true"><span class="pk-tn-tip" aria-hidden="true"></span>' + Y.acts.map(function (a, k) { return '<button type="button" class="pk-tn-dot" tabindex="-1" data-k="' + k + '"></button>'; }).join('') + '</div>' +
      (!ONE && Y.acts.some(function (a) { return a.c[F] !== a.c[N]; }) ? '<p class="pk-tn-ring">Ringed: changed class since the festival.</p>' : '') + '<div class="pk-tn-card" aria-live="polite"></div>' +
      '<p class="pk-tn-fn">' + 'Classes use what we know now.' + '</p>';
    var dots = w.querySelectorAll('.pk-tn-dot'), field = w.querySelector('.pk-tn-f'), tip = w.querySelector('.pk-tn-tip');
    /* Play the years: one fixed-length run (7.2 s) from the festival to today, however many years that is; the date counts through and every dot glides to its column when its class changes (Zale, Nov 10) */
    var PDUR = 6400, raf = null, playing = false, RMo = false, pu = 0, tmo = null; try { RMo = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    function dstamp(fi) { var i = Math.min(N - 1, Math.floor(fi)), f = fi - i, A0 = Date.parse(Y.dates[i]), B0 = Date.parse(Y.dates[i + 1]), t = new Date(A0 + (B0 - A0) * f); return MON[t.getUTCMonth()].toUpperCase() + ' ' + t.getUTCFullYear(); }
    function playUi() { var pb = w.querySelector('.pk-tn-playb'); if (pb) { pb.textContent = playing ? '\u275A\u275A Pause' : (pu >= 1 || (pu === 0 && s.i >= N) ? '\u21BB Replay' : pu > 0 ? '\u25B6 Resume' : '\u25B6 Play'); pb.setAttribute('aria-pressed', String(playing)); } }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = null; if (tmo) clearTimeout(tmo); tmo = null; playing = false; w.classList.remove('pk-tn-play'); playUi(); }
    /* one fixed-length run (7.2 s); a pause resumes where it stopped; a replay glides back to the festival, holds a second there, then runs (no jumps) */
    function play() {
      if (N < 1) return; var wasPlaying = playing; stop(); if (wasPlaying) return;
      if (RMo) { pu = 1; s.i = N; s.f = N; paint(true); return; }
      var resume = pu > 0 && pu < 1, lead = 0;
      playing = true; w.classList.add('pk-tn-play');
      if (!resume) { pu = 0; var back = s.f > 0.001; s.f = 0; s.i = 0; paint(true); lead = (back ? 950 : 0) + 400; }
      playUi(); var t0 = null, base = pu;
      var step = function (now) { if (!playing) return; if (t0 == null) t0 = now + lead; if (now < t0) { raf = requestAnimationFrame(step); return; }
        var u = Math.min(1, base + (now - t0) / PDUR); pu = u; var e = u, fi = e * N, i = u >= 1 ? N : Math.floor(fi + 1e-6);
        s.f = u >= 1 ? N : fi; s.i = Math.round(s.f); var sg = sig(); if (sg !== lastSig) paint(true); else clock();
        if (u < 1) raf = requestAnimationFrame(step); else { stop(); paint(true); } };
      raf = requestAnimationFrame(step);
    }
    w.__play = play;
    if (false && !ONE && 'IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting && !s.played && field.classList.contains('on')) { s.played = true; io.disconnect(); setTimeout(play, 500); } }); }, { threshold: 0.6 }); io.observe(field); }
    function lab(a, i) { return COL[CI[a.c[i]]][2]; }
    function dateOK(n, i) { return window.__pkTnDateOK ? window.__pkTnDateOK(y, Y, n, i) : i < N; }
    function layout(anim) {
      var cols = w.querySelectorAll('.pk-tn-cols div'); if (!cols.length || !cols[0].offsetWidth) return; w.classList.toggle('pk-tn-anim', !!anim && field.classList.contains('on'));
      /* measure once per layout, and only when the width changed: reading offsets inside the dot loop forced a style recalculation per dot (review r2: 0.6-1 s per slider step) */
      var gw = w.clientWidth; if (!w.__geo || w.__geo.w !== gw) { var cs = getComputedStyle(w), D0 = parseFloat(cs.getPropertyValue('--tn-d')) || 20, G0 = 4, fx = field.offsetLeft, ox = [], colW = cols[0].offsetWidth; for (var c0 = 0; c0 < cols.length; c0++) ox.push(cols[c0].offsetLeft - fx); var per0 = Math.max(1, Math.floor((colW + G0) / (D0 + G0))), mr = 1; [N].forEach(function (i0) { var cn = [0, 0, 0, 0]; Y.acts.forEach(function (a) { cn[CI[a.c[i0]]]++; });   /* Years: the panel holds at Now, so the field is as tall as Now's columns */ cn.forEach(function (n) { mr = Math.max(mr, Math.ceil(n / per0)); }); }); w.__geo = { w: gw, D: D0, G: G0, ox: ox, per: per0 }; field.style.height = (mr * (D0 + G0) - G0) + 'px'; }
      var GEO = w.__geo, D = GEO.D, G = GEO.G, per = GEO.per, groups = [[], [], [], []];
      Y.acts.forEach(function (a, k) { groups[CI[a.c[ix(k, s.f)]]].push(k); });
      w.__pos = w.__pos || [];
      groups.forEach(function (g, ci) {
        g.sort(function (p, q) { return (Y.acts[q].m[ix(q, s.f)] - Y.acts[p].m[ix(p, s.f)]) || Y.acts[p].n.localeCompare(Y.acts[q].n); });
        g.forEach(function (k, r) { var x = GEO.ox[ci] + (r % per) * (D + G), y2 = Math.floor(r / per) * (D + G); w.__pos[k] = [x + D / 2, y2 + D / 2]; var tf = 'translate(' + x + 'px,' + y2 + 'px)', d = dots[k]; if (d.__tf !== tf) { d.style.transform = tf; d.__tf = tf; } });
      });
      var cnt = groups.map(function (g) { return g.length; }), setC = function () { w.querySelectorAll('.pk-tn-cols b').forEach(function (b, ci) { if (b.textContent !== String(cnt[ci])) b.textContent = cnt[ci]; }); }; if (anim && field.classList.contains('on')) setTimeout(setC, 450); else setC();  /* each count follows its dots; never cancelled by a later frame (review r2 C3) */
      field.classList.add('on');
    }
    function clock() { var cal = w.querySelector('.pk-tn-cal'); if (!cal) return; var ds = (N < 1 || s.f >= N - 1e-6) ? mo(Y.dates[N]).toUpperCase() : dstamp(s.f), pp = ds.split(' '); if (cal.firstChild.textContent !== pp[0]) cal.firstChild.textContent = pp[0]; if (cal.lastChild.textContent !== pp[1]) cal.lastChild.textContent = pp[1];
      var cp = w.querySelector('.pk-tn-cap'), ct = s.f >= N - 1e-6 ? 'Today' : Math.abs(s.f - F) < 1e-6 ? 'At the festival' : s.f < F ? 'Before the festival' : 'Since the festival'; if (cp.textContent !== ct) cp.textContent = ct;
      var rg = w.querySelector('.pk-tn-rg'), rv = Math.round(s.f / Math.max(1, N) * 1000); if (rg && Math.abs(+rg.value - rv) > 1) rg.value = rv; }
    function paint(anim) {
      var i = s.i, a = Y.acts[s.sel];
      clock(); playUi(); lastSig = sig();
      dots.forEach(function (d, k) {
        var x = Y.acts[k], cc = COL[CI[x.c[ix(k, s.f)]]][3]; if (d.__c !== cc) { d.style.setProperty('--c', cc); d.__c = cc; }
        d.classList.toggle('mv', x.c[F] !== x.c[N]); d.classList.toggle('sel', k === s.sel);
        d.setAttribute('aria-label', x.n + ': ' + lab(x, i) + ' in ' + (i === N ? 'today' : mo(Y.dates[i])) + (x.c[F] !== x.c[N] ? ', changed since the festival' : ''));
        d.setAttribute('aria-pressed', String(k === s.sel));
      });
      var ch = a.c[F] !== a.c[N], h = '<b>' + esc(a.n) + '</b>';
      if (ch) {
        var j = N; while (j > 0 && a.c[j - 1] === a.c[N]) j--;
        /* QA M7 (Nov 11): nobody is a Discovery at the festival. Discovery is earned after, and the card shows it as that year's class,
           so a breakout reads as 'A YYYY Discovery', with what it was rated at the festival and when it broke out. */
        var dI = -1; for (var q3 = F + 1; q3 <= N; q3++) if (a.c[q3] === 'disc') { dI = q3; break; }
        /* Round 3 (A7): a month shows only when the class table dated the step (a step at Today is undated) and it agrees with the act's own copy. (B7): Neither acts read quietly */
        if (dI > 0 && a.c[F] !== 'disc') h += '<span>A ' + esc(y) + ' Discovery' + (a.c[F] === 'none' ? '' : ': rated ' + lab(a, F) + ' at the festival') + (a.c[N] === 'leg' ? ', now a Legend' : '') + '</span>' + (dateOK(a.n, dI) ? '<i>Broke out ' + mo(Y.dates[dI]) + '</i>' : '');
        else if (a.c[N] === 'none') h += '<span>At the festival: ' + lab(a, F) + '</span>';
        else h += '<span>' + (a.c[F] === 'none' ? 'Now' : 'At the festival: ' + lab(a, F) + ' → Now') + ': ' + lab(a, N) + '</span>' + (dateOK(a.n, j) ? '<i>Became a' + (/^[AEIOU]/.test(lab(a, N)) ? 'n ' : ' ') + lab(a, N) + ': ' + mo(Y.dates[j]) + '</i>' : '');
      } else h += a.c[N] === 'none' ? '<span>On the ' + esc(y) + ' bill</span>' : '<span>' + lab(a, N) + (ONE ? ' now' : ' at the festival and now') + '</span>';
      h += '<button type="button" class="pk-tn-go">Artist page →</button>';
      var card = w.querySelector('.pk-tn-card'); if (card.__h === h) { layout(anim); return; } card.__h = h; card.innerHTML = h;
      card.querySelector('.pk-tn-go').onclick = function () { openAct(a.n, y); };
      layout(anim);
    }
    w.addEventListener('click', function (e) {
      var fl = e.target.closest('.pk-tn-f'); if (fl && w.__pos && e.detail !== 0) { var fr2 = field.getBoundingClientRect(), px = e.clientX - fr2.left, py = e.clientY - fr2.top, bk = -1, bd = 24; for (var q2 = 0; q2 < w.__pos.length; q2++) { var pp = w.__pos[q2]; if (!pp) continue; var dd = Math.hypot(pp[0] - px, pp[1] - py); if (dd < bd) { bd = dd; bk = q2; } } if (bk >= 0) { s.sel = bk; paint(); } return; }  /* the dot nearest the finger, within 24px (review r2 C4) */
      var t = e.target.closest('button'); if (!t || !w.contains(t)) return;
      if (t.classList.contains('pk-tn-playb')) { s.played = true; if (playing) stop(); else play(); }
      else if (t.classList.contains('pk-tn-sb')) { stop(); s.i = Math.max(0, Math.min(N, s.i + +t.dataset.d)); pu = s.i / N; paint(true); }
      else if (t.classList.contains('pk-tn-chip')) { stop(); s.i = +t.dataset.j; pu = s.i >= N ? 1 : 0; paint(true); }
      else if (t.classList.contains('pk-tn-dot')) { s.sel = +t.dataset.k; paint(); }
    });
    var rg0 = w.querySelector('.pk-tn-rg'); if (rg0) rg0.addEventListener('input', function () { stop(); s.played = true; s.f = +rg0.value / 1000 * N; s.i = Math.round(s.f); var x = N ? s.f / N : 1; pu = Math.max(0, Math.min(1, x)); if (sig() !== lastSig) paint(true); else { clock(); playUi(); } });
    w.addEventListener('mouseover', function (e) {
      var t = e.target.closest('.pk-tn-dot'); if (!t) { tip.classList.remove('on'); return; }
      var r = t.getBoundingClientRect(), fr = field.getBoundingClientRect();
      tip.textContent = Y.acts[+t.dataset.k].n; tip.style.left = (r.left - fr.left + r.width / 2) + 'px'; tip.style.top = (r.top - fr.top) + 'px'; tip.classList.add('on');
    });
    w.addEventListener('mouseleave', function () { tip.classList.remove('on'); });
    var st0 = host.closest('.pk-story'), pf0 = host.closest('.pk-pf'), rl0 = pf0 && pf0.parentNode.querySelector('.pk-yreel'); if (rl0 && rl0.parentNode === pf0.parentNode) { w.className += ' pk-tn-top'; rl0.parentNode.insertBefore(w, rl0.nextSibling); }   /* Years A (Nov 12): photo first on every width, the panel follows the reel */ else (st0 ? st0.parentNode : host.parentNode).insertBefore(w, st0 || host); host.classList.add('pk-tn-off');  /* right under the year badge, above the photo reel (review r1 C1) */
    w.__layout = layout; paint();
    return w;
  }
  /* Round 3 (A7, M7): the panel's bands are the year's music bill (lineup is the source of truth): acts the bill dropped
     (did not play, moved year) leave, bill acts the ratings lack join with their bill class at every date. */
  var nkT = function (x) { return String(x || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]/g, ''); };
  function data() { try { return window.__pkApp.state.data || null; } catch (e) { return null; } }
  function reconcile(y, Y) {
    var d = data(), B = d && d.yearBill && d.yearBill[y]; if (!B || !Y || !Y.acts) return Y;
    var bill = B.filter(function (b) { return !b.f; }), inB = {}, have = {}; bill.forEach(function (b) { inB[nkT(b.n)] = b; });
    var acts = Y.acts.filter(function (a) { var k = nkT(a.n); if (!inB[k] || have[k]) return false; have[k] = 1; return true; }), n = Y.dates.length;
    bill.forEach(function (b) { var k = nkT(b.n); if (have[k]) return; have[k] = 1; var c = b.k && /^(leg|disc|deep)$/.test(b.k) ? b.k : 'none', m = +b.m || 0, A = [], M = []; for (var i = 0; i < n; i++) { A.push(c); M.push(m); } acts.push({ n: b.n, c: A, m: M }); });
    return Object.assign({}, Y, { acts: acts });
  }
  /* A breakout month shows only when it is dated before Today and no later than any year the act's own copy (artist card and page lines) names after the festival */
  window.__pkTnDateOK = function (y, Y, n, i) {
    var N = Y.dates.length - 1; if (i >= N || i <= 0) return false;
    var by = +String(Y.dates[i]).slice(0, 4), fy = +y, d = data(), k = nkT(n), txt = [];
    try { [(d.past || {}).deep || [], d.deepcuts || [], d.archCT || []].forEach(function (L) { L.forEach(function (x) { if (x && nkT(x.n) === k) txt.push(x.l || '', x.line || ''); }); }); } catch (e) {}
    var yrs = (txt.join(' ').match(/\b(19|20)\d\d\b/g) || []).map(Number).filter(function (v) { return v > fy && v < by; });
    return !yrs.length;
  };
  var ro = null;
  function tick() {
    var R = window.__pkYR || {}, m = document.querySelector('.pk-yp-mount[data-y]'), mix = document.querySelector('#root .pk-story .pk-st-mix');
    if (!mix || !mix.offsetParent && !mix.classList.contains('pk-tn-off')) return;
    var y = m && m.getAttribute('data-y'), Y = y && R[y];
    var old = document.querySelector('#root .pk-tn');
    if (window.PK_TN_ON !== true || !Y || !Y.acts || !Y.acts.length) { if (old) old.remove(); mix.classList.remove('pk-tn-off'); return; }   /* Zale, Nov 14: no Then-and-now dots on any year page; the story card keeps its class bar. Code kept behind PK_TN_ON */
    if (old && old.getAttribute('data-y') === y) return;
    if (old) old.remove();
    var w = build(mix, y, reconcile(y, Y)); w.setAttribute('data-y', y);
    if (window.ResizeObserver) { if (ro) ro.disconnect(); ro = new ResizeObserver(function () { w.__layout(); }); ro.observe(w.querySelector('.pk-tn-cols')); }
  }
  setInterval(tick, 400);
  /* mount the panel in the same frame the year page appears, so it does not push the reel down after first paint (test kit: layout shift 0.35 on the 2024 page) */
  try { var tq = 0; new MutationObserver(function () { if (tq) return; tq = requestAnimationFrame(function () { tq = 0; try { tick(); } catch (e) {} }); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
