/* One entry card that folds (Zale Dec 20 15:30-15:37, R019; owned by Design: Sitewide Rules under R010).
   The entry glass card leads with the series and carries the page's control row under the title; the pinned bar keeps the same order
   (series big, the selection second and smaller), so the card reads as folding into the bar. Works on Lineup & Watch's page in its
   shadow root without changing their data or handlers: the card's controls press the bar's own buttons. */
(function () {
  var CSS = [
    /* pinned bar: series first and big, then the switch row, then the selection small */
    '.lub.ds-fold{display:flex;flex-direction:column}',
    '.lub.ds-fold .lub2{order:-1;margin:0 0 10px!important;align-items:center!important}',
    '.lub.ds-fold .lub-fy{display:flex;align-items:center;gap:10px;flex:none}',
    '.lub.ds-fold .lub-fy img{width:36px;height:36px;border-radius:8px}',
    '.lub.ds-fold .lub-ser{margin:0;font:400 26px/1 var(--display,"Pickathon 2014",sans-serif);text-transform:uppercase;letter-spacing:.01em;color:#F2EDE3;white-space:nowrap}',
    '.lub.ds-fold .lub-tw{display:none}',
    '.lub.ds-fold .lub-sel{display:flex;align-items:baseline;gap:8px;margin:10px 0 0;font:700 15px/1.2 var(--text,"Bricolage Grotesque");color:#F2CF62;text-transform:uppercase;letter-spacing:.08em}',
    '.lub.ds-fold .lub-sel span{color:#C9C2B5;letter-spacing:0;text-transform:none}',
    '.lub.ds-fold .lub-c{margin-left:auto}',
    '.lub.ds-fold .lub-y{display:none!important}',
    /* entry card: the same control row under the title */
    /* Dec 20 15:44-15:47 (Zale): the fold on the phone. The hero is about three quarters of the screen, so the first tiles peek below it;
       the pinned bar is the same glass card (inset, rounded) and sits in the card's slot; as you scroll, the card trims (hook and Liner
       notes row tuck away, the title steps down) and becomes the pinned bar exactly as it reaches the top; the photo darkens a little */
    '@media (max-width:899px){',
    '.ss-op.gl.ds-fold-op{height:calc(100svh - 64px)!important;min-height:520px}',
    /* Zale 15:58: pinned means locked to the very top, no margin; the bar's first row leaves room for the back button (44 at left 12, top safe+8) */
    '.lub.ds-fold.ds-fold-on .lub2{padding-left:52px!important}',
    '.lub.ds-fold.ds-fold-on{top:0!important;margin:0 0 18px!important;padding:calc(env(safe-area-inset-top,0px) + 16px) 14px 14px!important;border-radius:0 0 22px 22px;background:var(--ds-glass-bg,rgba(40,35,37,.72))!important;-webkit-backdrop-filter:var(--ds-glass-filter,blur(24px) saturate(1.4));backdrop-filter:var(--ds-glass-filter,blur(24px) saturate(1.4));box-shadow:var(--ds-glass-edge,inset 0 .5px 0 rgba(255,255,255,.22)),0 10px 30px rgba(0,0,0,.4)!important}',
    /* schedule view: the time row must line up with the grid edge to edge, so the pinned bar goes full width there and the row closes its bottom */
    '.sch .lub.ds-fold.ds-fold-on{margin:0 calc(-1*clamp(16px,3vw,40px))!important;border-radius:0!important;padding:calc(env(safe-area-inset-top,0px) + 16px) clamp(16px,3vw,40px) 0!important}',
    '.lub.ds-fold .lub2 .lub-c{display:none!important}',
    '.lub.ds-fold .lu27bk{display:none!important}',
    '.sch .lub.ds-fold.ds-fold-on .sgb{margin-bottom:0!important}',
    '.lub.ds-fold.ds-fold-on:not(.ds-stuck){opacity:0;visibility:hidden;pointer-events:none}',
    '.gl-card.ds-folding{overflow:hidden;will-change:height}',
    '.gl-card.ds-folding .gl-sh,.gl-card.ds-folding .gl-lr{transition:none}',
    '.gl-card.ds-gone{opacity:0!important;pointer-events:none!important}',
    /* the page's own fade-out of the card (gl-gone) gives way to the fold */
    '.ds-fold-op .gl-card.gl-gone:not(.ds-gone){opacity:1!important;transform:none!important;pointer-events:auto!important;visibility:visible!important}',
    '.ds-fold-dim{position:absolute;inset:0;z-index:1;background:#000;opacity:0;pointer-events:none}',
    '}',
    '.gl-card .lub.ds-fold-in{position:static!important;top:auto!important;margin:12px 0 2px!important;padding:0!important;background:none!important;box-shadow:none!important;display:block}',
    '.gl-card .lub.ds-fold-in .lub1{display:flex;align-items:center;gap:10px}',
    '.gl-card .lub.ds-fold-in .lub-sw{flex:1 1 auto;width:auto;min-width:0}',
    '.gl-card .lub.ds-fold-in .lub-f{margin-left:auto}',
    /* a page with no switch (past summers): the selection and the filter share one row, in the card and in the bar */
    '.lub.ds-fold.no-sw .lub-sel{flex:1;margin:0}',
    '.lub.ds-fold.no-sw .lub1{align-items:center}',
    '.gl-card .lub.ds-fold-in .lub-sel{flex:1;margin:0;font:700 15px/1.2 var(--text,"Bricolage Grotesque");color:#F2CF62;text-transform:uppercase;letter-spacing:.08em}'
  ].join('');
  function css(R) { if (R.getElementById && R.getElementById('ds-fold-css')) return; var s = document.createElement('style'); s.id = 'ds-fold-css'; s.textContent = CSS; (R.head || R).appendChild(s); }
  function series(lu) { var y27 = lu.classList.contains('ss-lu27'); return 'Pickathon ' + (y27 ? '2027' : (lu.dataset.y || '')); }
  function foldBar(B, lu) {
    if (B.classList.contains('ds-fold') || !B.querySelector('.lub2') || !B.querySelector('.lub1')) return;
    B.classList.add('ds-fold');
    var l2 = B.querySelector('.lub2'), y = B.querySelector('.lub-y img');
    var fy = document.createElement('div'); fy.className = 'lub-fy';
    fy.innerHTML = (y ? '<img alt="" src="' + y.getAttribute('src') + '">' : '') + '<p class="lub-ser"></p>';
    fy.querySelector('.lub-ser').textContent = series(lu);
    l2.insertBefore(fy, l2.firstChild);
    var sel = document.createElement('p'); sel.className = 'lub-sel';
    if (B.querySelector('.lub-sw')) B.insertBefore(sel, B.querySelector('.lub-pr'));
    else { B.classList.add('no-sw'); var l1 = B.querySelector('.lub1'); l1.insertBefore(sel, B.querySelector('.lub-f')); }
  }
  function syncSel(B) {
    var t = B.querySelector('.lub-t'), m = B.querySelector('.lub-m'), k = B.querySelector('.lub-k'), sel = B.querySelector('.lub-sel');
    if (!sel || !t) return;
    var tx = (t.textContent || '').trim() + (m && m.textContent ? ' ' + m.textContent.trim() : ''), kk = (k && k.textContent || '').trim();
    var v = /schedule/i.test(kk) ? 'Schedule \u00b7 ' : '';
    /* schedule view: the day and time of day ride on the selection line (gray), not beside the series name where it would not fit */
    var c = B.querySelector('.lub2 .lub-c'), day = c ? (c.textContent || '').trim() : '';
    var key = v + tx + '|' + day;
    if (sel._t !== key) { sel._t = key; sel.textContent = v + tx; if (day) { var sp = document.createElement('span'); sp.textContent = day; sel.appendChild(sp); } }
  }
  function foldCard(C, B) {
    if (C.querySelector('.ds-fold-in')) return;
    var wrap = document.createElement('div'); wrap.className = B.className.replace(/\bds-fold\b/, '') + ' ds-fold-in';
    var row = document.createElement('div'); row.className = 'lub1'; wrap.appendChild(row);
    if (!B.querySelector('.lub-sw')) { var sc = document.createElement('p'); sc.className = 'lub-sel'; row.appendChild(sc); }
    var sw = B.querySelector('.lub-sw'), f = B.querySelector('.lub-f');
    if (sw) { var s2 = sw.cloneNode(true); s2.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var real = B.querySelector('.lub-sw button[data-v="' + b.dataset.v + '"]'); if (real) real.click(); }); }); row.appendChild(s2); }
    if (f) { var f2 = f.cloneNode(true); f2.addEventListener('click', function (e) { e.stopPropagation(); var lu = B.parentNode; try { lu.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) {} setTimeout(function () { f.click(); }, 450); }); row.appendChild(f2); }
    var after = C.querySelector('.gl-sh') || C.querySelector('.ds-grow'); if (!after || !after.parentNode) return;
    after.parentNode.insertBefore(wrap, after.nextSibling);
    C._row = row;
  }
  function mirror(C, B) {   /* keep the card's copy of the switch and the filter count in step with the bar */
    var row = C._row; if (!row) return;
    var sw = B.querySelector('.lub-sw'), s2 = row.querySelector('.lub-sw');
    if (sw && s2 && s2.className !== sw.className) s2.className = sw.className;
    if (sw && s2) sw.querySelectorAll('button').forEach(function (b, i) { var c = s2.querySelectorAll('button')[i]; if (c && c.getAttribute('aria-selected') !== b.getAttribute('aria-selected')) { c.setAttribute('aria-selected', b.getAttribute('aria-selected')); c.className = b.className; } });
    var n = B.querySelector('.lub-n'), n2 = row.querySelector('.lub-n'), f = B.querySelector('.lub-f'), f2 = row.querySelector('.lub-f');
    if (n && n2 && n2.textContent !== n.textContent) n2.textContent = n.textContent;
    if (f && f2 && f2.className !== f.className) f2.className = f.className;
    var s1 = B.querySelector('.lub-sel'), s3 = row.querySelector('.lub-sel'); if (s1 && s3 && s3.innerHTML !== s1.innerHTML) s3.innerHTML = s1.innerHTML;
  }
  function run() {
    var hosts = [document]; document.querySelectorAll('.lx-host').forEach(function (h) { if (h.shadowRoot) hosts.push(h.shadowRoot); });
    hosts.forEach(function (R) {
      R.querySelectorAll('.lub').forEach(function (B) {
        var lu = B.parentNode; if (!lu) return;
        if (B.classList.contains('ds-fold-in')) return;
        css(R); foldBar(B, lu); if (!B.classList.contains('ds-fold')) return; syncSel(B);
        var op = lu.parentNode && lu.parentNode.querySelector('.ss-op.gl'), C = op && op.querySelector('.gl-card');
        if (C) { foldCard(C, B); mirror(C, B); setupFold(op, C, B, lu); }
      });
    });
  }
  /* the fold: one pass per frame while scrolling */
  var F = [];
  function setupFold(op, C, B, lu) {
    if (op._dsf || !matchMedia('(max-width:899px)').matches) return;
    op._dsf = 1; op.classList.add('ds-fold-op'); B.classList.add('ds-fold-on');
    var dim = document.createElement('i'); dim.className = 'ds-fold-dim'; op.insertBefore(dim, op.firstChild);
    var f = { op: op, C: C, B: B, lu: lu, dim: dim, sh: C.querySelector('.gl-sh'), lr: C.querySelector('.gl-lr'), t: C.querySelector('.gl-t') };
    F.push(f); align(f);
  }
  function align(f) {   /* put the bar's slot exactly under the card: bar bottom = card bottom */
    f.lu.style.marginTop = '0px'; f.C.style.height = ''; f.C.classList.remove('ds-folding');
    var cb = f.C.getBoundingClientRect().bottom, bb = f.B.getBoundingClientRect().bottom;
    if (f.B.classList.contains('ds-stuck')) return;
    f.shift = Math.round(cb - bb); f.lu.style.marginTop = f.shift + 'px';
    f.h0 = f.C.offsetHeight; f.hb = f.B.offsetHeight;
    f.C.style.left = ''; f.C.style.right = ''; var cs = getComputedStyle(f.C); f.l0 = parseFloat(cs.left) || 0; f.r0 = parseFloat(cs.right) || 0;
    f.g = f.C.querySelector('.ds-grow');
    f.shH = f.sh ? f.sh.offsetHeight : 0; f.lrH = f.lr ? f.lr.offsetHeight : 0;
  }
  function fold() {
    if (!document.getElementById('ds-fold-top')) { var t = document.createElement('style'); t.id = 'ds-fold-top'; t.textContent = 'html.pk-dsfold.pk-dsfold .pk-fpbk{display:grid!important}'; document.head.appendChild(t); }
    var any = false;
    F.forEach(function (f) {
      if (!f.op.isConnected) return;
      var top = parseFloat(getComputedStyle(f.B).top) || 0;
      var cb = f.C.getBoundingClientRect().bottom, end = top + f.hb, start = end + 220;
      var p = Math.max(0, Math.min(1, (start - cb) / (start - end)));
      var stuck = f.B.getBoundingClientRect().top <= top + 0.5;
      if (p > 0 && !stuck) {
        f.C.classList.add('ds-folding');
        f.C.style.height = Math.round(f.h0 + (f.hb - f.h0) * p) + 'px';
        if (f.sh) { f.sh.style.maxHeight = Math.round(f.shH * (1 - p)) + 'px'; f.sh.style.opacity = String(Math.max(0, 1 - p * 1.6)); f.sh.style.overflow = 'hidden'; }
        if (f.lr) f.lr.style.opacity = String(Math.max(0, 1 - p * 1.6));
        if (f.t) f.t.style.setProperty('font-size', (30 - 4 * p).toFixed(1) + 'px', 'important');
        /* the card widens to the screen edges and squares its top corners as it reaches the top, and its title row slides right to clear the back button */
        f.C.style.left = (f.l0 * (1 - p)).toFixed(1) + 'px'; f.C.style.right = (f.r0 * (1 - p)).toFixed(1) + 'px';
        var rr = (22 * (1 - p)).toFixed(1) + 'px'; f.C.style.borderTopLeftRadius = rr; f.C.style.borderTopRightRadius = rr;
        if (f.g) f.g.style.paddingLeft = (38 * p).toFixed(1) + 'px';
      } else if (!stuck) {
        f.C.style.left = ''; f.C.style.right = ''; f.C.style.borderTopLeftRadius = ''; f.C.style.borderTopRightRadius = '';
        if (f.g) f.g.style.paddingLeft = '';
        f.C.classList.remove('ds-folding'); f.C.style.height = '';
        if (f.sh) { f.sh.style.maxHeight = ''; f.sh.style.opacity = ''; }
        if (f.lr) f.lr.style.opacity = '';
        if (f.t) f.t.style.removeProperty('font-size');
      }
      f.B.classList.toggle('ds-stuck', stuck); if (stuck && f.op.isConnected) any = true;
      f.C.classList.toggle('ds-gone', stuck);
      f.dim.style.opacity = String((p * 0.35).toFixed(3));
    });
    /* the floating back button stays over the pinned bar's first row (the bar leaves it room) */
    document.documentElement.classList.toggle('pk-dsfold', any);
  }
  var raf = 0;
  function onScroll() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; fold(); }); }
  document.addEventListener('scroll', onScroll, true);
  addEventListener('resize', function () { F.forEach(align); fold(); });
  setInterval(run, 400);
})();
