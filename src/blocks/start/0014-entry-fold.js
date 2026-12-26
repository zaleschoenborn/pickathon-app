/* One entry card that folds (Zale Dec 20 15:30-15:37, R019; owned by Design: Sitewide Rules under R010).
   The entry glass card leads with the series and carries the page's control row under the title; the pinned bar keeps the same order
   (series big, the selection second and smaller), so the card reads as folding into the bar. Works on Lineup & Watch's page in its
   shadow root without changing their data or handlers: the card's controls press the bar's own buttons. */
(function () {
  var CSS = [
    /* Zale 23:17 (laptop): the hero words don't sit static on the photos forever. On a wide screen they fade after 5 s without the
       mouse moving and come back on any move, scroll or key */
    '@media (min-width:900px){.ss-op .ss-l,.ss-op .ss-r,.ss-op .ss-ring{transition:opacity .9s ease}.ss-op.ds-idle .ss-l,.ss-op.ds-idle .ss-r,.ss-op.ds-idle .ss-ring{opacity:0!important;pointer-events:none}}',
    /* pinned bar: series first and big, then the switch row, then the selection small */
    '.lub.ds-fold{display:flex;flex-direction:column}',
    '.lub.ds-fold .lub2{order:-1;margin:0 0 10px!important;align-items:center!important}',
    '.lub.ds-fold .lub-fy{display:flex;align-items:center;gap:10px;flex:none}',
    '.lub.ds-fold .lub-fy img{width:36px;height:36px;border-radius:8px}',
    '.lub.ds-fold .lub-fy .ds-glogo{flex:0 0 auto;width:44px;height:44px}',
    '.lub.ds-fold .lub-ser{margin:0;font:400 var(--ds-tfs,26px)/1 var(--display,"Pickathon 2014",sans-serif);text-transform:uppercase;letter-spacing:.01em;color:#F2EDE3;white-space:nowrap}',
    '.lub.ds-fold .lub-tw{display:none}',
    '.lub.ds-fold .lub-sel{display:flex;align-items:baseline;gap:8px;margin:10px 0 0;font:700 15px/1.2 var(--text,"Bricolage Grotesque");color:#F2CF62;text-transform:uppercase;letter-spacing:.08em}',
    '.gl-card .lub.ds-fold-in .lub-sel span{margin-left:8px;color:#C9C2B5;letter-spacing:0;text-transform:none;font-weight:600}',
    '.lub.ds-fold .lub-sel span{color:#C9C2B5;letter-spacing:0;text-transform:none}',
    '.lub.ds-fold .lub-sel{white-space:nowrap;min-width:0;overflow:hidden}.lub.ds-fold .lub-sel .ds-snm{font:inherit;min-width:0;overflow:hidden;text-overflow:ellipsis}.lub.ds-fold .lub-sel .ds-smo,.lub.ds-fold .lub-sel span{flex:none}',
    '.lub.ds-fold .lub-sel .ds-smo{font-style:normal;font-size:.8em;letter-spacing:.04em;color:#F2CF62;opacity:.85}',
    '.lub.ds-fold .lub-c{margin-left:auto}',
    '.lub.ds-fold .lub-y{display:none!important}',
    /* entry card: the same control row under the title */
    /* Dec 20 15:44-15:47 (Zale): the fold on the phone. The hero is about three quarters of the screen, so the first tiles peek below it;
       the pinned bar is the same glass card (inset, rounded) and sits in the card's slot; as you scroll, the card trims (hook and Liner
       notes row tuck away, the title steps down) and becomes the pinned bar exactly as it reaches the top; the photo darkens a little */
    /* Farm 396 (Zale 23:42, laptop): the filter panel ran off the bottom of the window and cut off Show. It fits the window, scrolls inside, Show stays in view */
    '.lub .lub-dd{overflow-y:auto;overscroll-behavior:contain}.lub .lub-dd .lub-go{position:sticky!important;bottom:0!important;z-index:2;box-shadow:0 -14px 18px rgba(30,26,28,.9)}',
    '@media (max-width:899px){',
    /* Zale 20:11: the card sits low on the opening screen; under it one small line says the list is below (no peek of tiles) */
    '.ss-op.gl.ds-fold-op{height:calc(100svh - max(48px,var(--s1tab,0px) + 2px) - var(--s1bar,0px))!important;min-height:calc(520px - var(--s1bar,0px))}',
    /* one shelf: the series card stays while music plays, resting above the player bar (it used to vanish: Zale Dec 22 12:58, "glass
       pop-up missing"); the small scroll hint steps out while the bar is there */
    (window.__S1 ? '.sx-gl.sx-dock .ds-gcard:not(.ds-gone):not(#z){opacity:1!important;pointer-events:auto!important}.sx-gl.sx-dock .sx-glon:not(#z){opacity:1!important;pointer-events:auto!important}.ds-fhint:not(#z){opacity:calc(1 - var(--s1bn,0))!important}' : ''),
    '.ds-fsp{position:relative;pointer-events:none}',
    /* Zale 10:53: the name and its line sit clear above the card on every glass entry: Watch series (.sx-glon) as well as Lineup and past summers (.gl-on) */
    '.ds-fold-op .gl-on:not(#z),.ds-fold-op .sx-glon:not(#z){bottom:var(--ds-capb,218px)!important}',
    /* Zale Dec 21 08:48 (mock_lineup_glass_title_dec21, "Centered from the start"): every glass title card sets its title row and its
       line centered from the first screen; the card slides up whole and the title arrives at the pinned bar's center, solid, never faded */
    '.ds-fold-op .ds-gcard .ds-grow:not(#z){justify-content:center!important;text-align:center}',
    '.ds-fold-op .ds-gcard .ds-grow>.ds-gttl:not(#z){flex:0 1 auto!important;width:auto!important;min-width:0}',
    /* Zale 11:11: only the title is centered; the line under it stays left aligned */
    '.ds-fhint{position:absolute;left:0;right:0;bottom:0;height:36px;display:flex;align-items:center;justify-content:center;gap:6px;margin:0;font:600 13px/1 var(--text,"Bricolage Grotesque",sans-serif);color:#C9C2B5;letter-spacing:.02em}',
    '.ds-fhint svg{width:14px;height:14px}',
    '.ds-fold-op{overflow-anchor:none}',
    /* Zale 15:58: pinned means locked to the very top, no margin; the bar's first row leaves room for the back button (44 at left 12, top safe+8) */
    '.lub.ds-fold.ds-fold-on .lub2{padding-left:52px!important}',
    /* Zale 00:57: the pinned title stays clear of the back arrow and the right edge; a long one scrolls slowly like Spotify, with soft edges */
    '.lub.ds-fold.ds-fold-on .lub2 .lub-fy{min-width:0;max-width:100%}.lub.ds-fold.ds-fold-on .lub-ser,.ds-wser{min-width:0;white-space:nowrap!important;overflow:hidden!important;text-overflow:clip!important}',
    '.ds-mq{-webkit-mask:linear-gradient(90deg,#000 0,#000 calc(100% - 22px),transparent);mask:linear-gradient(90deg,#000 0,#000 calc(100% - 22px),transparent);animation:ds-mq var(--mqt,9s) linear infinite}',
    '@keyframes ds-mq{0%,18%{text-indent:0}82%,100%{text-indent:var(--mqd,0px)}}',
    /* Dec 21 14:50 (Zale): the hand-off from card to pinned bar is instant; the title never fades on the way up */
    '.lub.ds-fold.ds-fold-on.ds-stuck,.ds-wbar.ds-stuck{transition:none!important}',
    '.lub.ds-fold.ds-fold-on{top:0!important;margin:0 0 18px!important;padding:calc(env(safe-area-inset-top,0px) + 16px) 14px 14px!important;border-radius:0 0 22px 22px;background:var(--ds-glass-bg,rgba(40,35,37,.72))!important;-webkit-backdrop-filter:var(--ds-glass-filter,blur(24px) saturate(1.4));backdrop-filter:var(--ds-glass-filter,blur(24px) saturate(1.4));box-shadow:var(--ds-glass-edge,inset 0 .5px 0 rgba(255,255,255,.22)),0 10px 30px rgba(0,0,0,.4)!important}',
    /* schedule view: the time row must line up with the grid edge to edge, so the pinned bar goes full width there and the row closes its bottom */
    '.sch .lub.ds-fold.ds-fold-on{margin:0 calc(-1*clamp(16px,3vw,40px))!important;border-radius:0!important;padding:calc(env(safe-area-inset-top,0px) + 16px) clamp(16px,3vw,40px) 0!important}',
    '.lub.ds-fold .lub2 .lub-c{display:none!important}',
    '.lub.ds-fold .lu27bk{display:none!important}',
    '.sch .lub.ds-fold.ds-fold-on .sgb{margin-bottom:0!important}',
    /* the sheet: the list's own background starts just under the bar's slot, with a rounded top edge; the card rides above it */
    '.ds-fsheet{position:relative!important;z-index:6!important;background:linear-gradient(transparent 0,transparent var(--ds-fsheet-top,0px),var(--ds-fsheet-bg) var(--ds-fsheet-top,0px))!important}',
    '.ds-fsheet::before{content:"";position:absolute;left:0;right:0;top:calc(var(--ds-fsheet-top,0px) - 22px);height:22px;border-radius:22px 22px 0 0;background:var(--ds-fsheet-bg);pointer-events:none}',
    '.ds-fold-op .gl-card,.ds-fold-op .ds-gcard{z-index:7!important}',
    '.ds-fold-op{overflow:visible!important}',
    /* R023 (Zale 19:16): the opening card is the cover (series, line, Liner notes); its controls unfold in the last part of the fold,
       so they are there as the card locks into the pinned bar */
    '.gl-card .lub.ds-fold-in,.ds-gcard .ds-wch.ds-fold-in{max-height:0;opacity:0;overflow:hidden;margin-top:0!important;margin-bottom:0!important;pointer-events:none}',
    /* R017 (Zale 15:16, again 19:07): ahead tiles have no play ring; the 2027 Lineup tile opens the band on its photo with play there */
    '.ss-lu27 .ss-q .ss-c[data-u]::after{display:none!important}',
    '.lub.ds-fold.ds-fold-on:not(.ds-stuck){opacity:0;visibility:hidden;pointer-events:none}',
    /* Zale 23:17 (froze, no way out): the filter's open panel lives in the real bar, which is hidden while the card carries the bar.
       While the panel is open, the panel itself shows (the bar row stays hidden) and takes taps */
    '.lub.ds-fold.ds-fold-on.dd:not(.ds-stuck){opacity:1!important;pointer-events:none}.lub.ds-fold.ds-fold-on.dd:not(.ds-stuck) .lub-dd{visibility:visible!important;pointer-events:auto!important}',
    '.gl-card.ds-folding,.ds-gcard.ds-folding{overflow:hidden;will-change:height}',
    /* Watch series (R019, season picker): same fold; hero 3/4, card carries the seasons, the pinned bar is series big, seasons, selection small */
    '.sx-gl.ds-fold-op{height:calc(100svh - max(48px,var(--s1tab,0px) + 2px) - var(--s1bar,0px))!important;min-height:calc(520px - var(--s1bar,0px))}',
    '.ds-gcard.ds-gone{opacity:0!important;pointer-events:none!important}',
    '.sx-body .sx-chips.ds-hide{display:none!important}',
    '.ds-wbar{position:sticky;top:0;z-index:6;margin-bottom:14px;padding:calc(env(safe-area-inset-top,0px) + 16px) 14px 14px;border-radius:0 0 22px 22px;background:var(--ds-glass-bg,rgba(40,35,37,.72));-webkit-backdrop-filter:var(--ds-glass-filter,blur(24px) saturate(1.4));backdrop-filter:var(--ds-glass-filter,blur(24px) saturate(1.4));box-shadow:var(--ds-glass-edge,inset 0 .5px 0 rgba(255,255,255,.22)),0 10px 30px rgba(0,0,0,.4)}',
    '.ds-wbar:not(.ds-stuck){opacity:0;visibility:hidden;pointer-events:none}',
    /* pinned over reading text and tiles: the glass goes nearly solid so the series, controls and selection stay legible */
    '.ds-wbar.ds-stuck,.lub.ds-fold.ds-fold-on.ds-stuck{background:rgba(36,31,33,.92)!important}',
    /* Dec 21 12:39: the pinned top row leaves room for the ticket on the right as well as Back on the left (8px gaps) */
    /* Dec 21 14:50 (Zale): pinned, the bar is the top of the screen, wall to wall: no rounded corners, no edge line, a soft fade under it.
       The logo and title stay the same size as on the card and sit centered between Back and the ticket (64px in from each edge) */
    '.lub.ds-fold.ds-fold-on:not(#z),.ds-wbar:not(#z){margin-left:calc(-1*clamp(16px,3vw,40px))!important;margin-right:calc(-1*clamp(16px,3vw,40px))!important;padding-left:calc(14px + clamp(16px,3vw,40px))!important;padding-right:calc(14px + clamp(16px,3vw,40px))!important;border-radius:0!important;box-shadow:none!important}',
    '.lub.ds-fold.ds-fold-on.ds-stuck::after,.ds-wbar.ds-stuck::after{content:"";position:absolute;left:0;right:0;top:100%;height:18px;background:linear-gradient(rgba(36,31,33,.92),rgba(36,31,33,0));pointer-events:none}',
    '.gl-card.ds-folding::after,.ds-gcard.ds-folding::after{content:"";position:absolute;left:0;right:0;top:100%;height:18px;background:linear-gradient(rgba(36,31,33,.92),rgba(36,31,33,0));opacity:var(--ds-fw,0);pointer-events:none}',
    '.lub.ds-fold.ds-fold-on .lub2{padding-left:34px!important;padding-right:34px!important;justify-content:center}.lub.ds-fold.ds-fold-on .lub2 .lub-fy{justify-content:center;gap:12px!important}',
    '.ds-wbar .ds-wr1{padding-left:34px!important;padding-right:34px!important;justify-content:center;gap:12px!important}',   /* bar inset 14 + 50 = 64 */   /* card edge 16 + 14 inside = 30; Back and ticket end 56px in, + 8px gap = 64 */
    '.ds-wr1{display:flex;align-items:center;gap:10px;min-height:36px;padding-left:52px;margin-bottom:10px}',
    '.ds-wr1 .sx-gllogo{flex:0 0 auto;display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:#F2EDE3}',
    '.ds-wr1 .sx-gllogo i{display:block;width:34px;height:34px;background:#2B2628;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}',
    '.ds-wbar .ds-wsel span{font-weight:600}',
    '.ds-wser{margin:0;min-width:0;font:400 var(--ds-tfs,26px)/1 var(--display,"Pickathon 2014",sans-serif);text-transform:uppercase;letter-spacing:.01em;color:#F2EDE3;white-space:nowrap;overflow:hidden}',
    '.ds-wch.sx-chips{display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0!important;padding:0!important}',
    '.ds-wch.sx-chips::-webkit-scrollbar{display:none}',
    '.ds-wch .sx-chip{flex:0 0 auto;min-height:44px}',
    '.ds-wsel{margin:10px 0 0;font:700 15px/1.2 var(--text,"Bricolage Grotesque");color:#F2CF62;text-transform:uppercase;letter-spacing:.08em}',
    '.ds-wsel span{margin-left:8px;color:#C9C2B5;letter-spacing:0;text-transform:none}',
    '.ds-gcard .ds-wch{margin:12px 0 4px!important}',
    '.gl-card.ds-folding .gl-sh,.gl-card.ds-folding .gl-lr{transition:none}',
    '.gl-card.ds-gone{opacity:0!important;pointer-events:none!important}',
    /* the page's own fade-out of the card (gl-gone) gives way to the fold */
    '.ds-fold-op .ds-gcard.gl-gone:not(.ds-gone),.ds-fold-op .gl-card.gl-gone:not(.ds-gone){opacity:1!important;transform:none!important;pointer-events:auto!important;visibility:visible!important}',
    '.ds-fold-dim{position:absolute;inset:0;z-index:1;background:#000;opacity:0;pointer-events:none}',
    '}',
    /* the one transparent play ring sitewide (Zale 20:11): the Lineup hero's shortcut too */
    /* Dec 21 14:50 (Zale): one play ring on every video, the Watch one: white ring, see-through dark disc, no frosted blur */
    '.ds-gplay:not(#z){border:2px solid rgba(255,255,255,.92)!important;background:rgba(21,17,15,.35)!important;color:#fff!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    '.gl-card .lub.ds-fold-in{position:static!important;top:auto!important;margin:12px 0 2px!important;padding:0!important;background:none!important;box-shadow:none!important;display:block}',
    '.gl-card .lub.ds-fold-in .lub1{display:flex;align-items:center;gap:10px}',
    '.gl-card .lub.ds-fold-in .lub-sw{flex:1 1 auto;width:auto;min-width:0}',
    '.gl-card .lub.ds-fold-in .lub-f{margin-left:auto}',
    /* a page with no switch (past summers): the selection and the filter share one row, in the card and in the bar */
    '.lub.ds-fold.no-sw .lub-sel{flex:1;margin:0}',
    '.lub.ds-fold.no-sw .lub1{align-items:center}',
    '.gl-card .lub.ds-fold-in > .lub-sel{display:flex;margin:10px 0 0!important}',
    '.gl-card .lub.ds-fold-in .lub-sel{flex:1;margin:0;font:700 15px/1.2 var(--text,"Bricolage Grotesque");color:#F2CF62;text-transform:uppercase;letter-spacing:.08em}'
  ].join('');
  function css(R) { if (R.getElementById && R.getElementById('ds-fold-css')) return; var s = document.createElement('style'); s.id = 'ds-fold-css'; s.textContent = CSS; (R.head || R).appendChild(s); }
  function series(lu) { var y27 = lu.classList.contains('ss-lu27'); return 'Pickathon ' + (y27 ? '2027' : (lu.dataset.y || '')); }
  function foldBar(B, lu) {
    if (B.classList.contains('ds-fold') || !B.querySelector('.lub2') || !B.querySelector('.lub1')) return;
    B.classList.add('ds-fold');
    var l2 = B.querySelector('.lub2'), y = B.querySelector('.lub-y img');
    var fy = document.createElement('div'); fy.className = 'lub-fy';
    fy.innerHTML = (y ? '<img alt="" loading="lazy" src="' + y.getAttribute('src') + '">' : '') + '<p class="lub-ser"></p>';
    fy.querySelector('.lub-ser').textContent = series(lu);
    l2.insertBefore(fy, l2.firstChild);
    var sel = document.createElement('p'); sel.className = 'lub-sel';
    if (B.querySelector('.lub-sw')) B.insertBefore(sel, B.querySelector('.lub-pr'));
    else { B.classList.add('no-sw'); var l1 = B.querySelector('.lub1'); l1.insertBefore(sel, B.querySelector('.lub-f')); }
  }
  function syncSel(B) {
    var t = B.querySelector('.lub-t'), m = B.querySelector('.lub-m'), k = B.querySelector('.lub-k'), sel = B.querySelector('.lub-sel');
    if (!sel || !t) return;
    var tx = (t.textContent || '').trim(), mo = (m && m.textContent || '').trim(), kk = (k && k.textContent || '').trim();
    var v = /schedule/i.test(kk) ? 'Schedule \u00b7 ' : '';
    /* schedule view: the day and time of day ride on the selection line (gray), not beside the series name where it would not fit */
    var c = B.querySelector('.lub2 .lub-c'), day = c ? (c.textContent || '').trim() : '';
    var key = v + tx + '|' + mo + '|' + day;
    /* Zale Dec 21 13:02 (picked "First pick + count"): this line never scrolls. The first pick gives way (it ends in "..." if it must),
       while "+ 2 more" and the count always show in full; tapping the bar's filter spells every pick out */
    if (sel._t !== key) { sel._t = key; sel.textContent = '';
      var nm = document.createElement('b'); nm.className = 'ds-snm'; nm.textContent = v + tx; sel.appendChild(nm);
      if (mo) { var em = document.createElement('em'); em.className = 'ds-smo'; em.textContent = mo; sel.appendChild(em); }
      if (day) { var sp = document.createElement('span'); sp.textContent = day; sel.appendChild(sp); } }
  }
  function foldCard(C, B) {
    if (C.querySelector('.ds-fold-in')) return;
    var wrap = document.createElement('div'); wrap.className = B.className.replace(/\bds-fold\b/, '') + ' ds-fold-in';
    var row = document.createElement('div'); row.className = 'lub1'; wrap.appendChild(row);
    if (!B.querySelector('.lub-sw')) { var sc = document.createElement('p'); sc.className = 'lub-sel'; row.appendChild(sc); }
    var sw = B.querySelector('.lub-sw'), f = B.querySelector('.lub-f');
    if (sw) { var s2 = sw.cloneNode(true); s2.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var real = B.querySelector('.lub-sw button[data-v="' + b.dataset.v + '"]'); if (real) real.click(); }); }); row.appendChild(s2); }
    if (f) { var f2 = f.cloneNode(true); f2.addEventListener('click', function (e) { e.stopPropagation(); var lu = B.parentNode; try { lu.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) {} setTimeout(function () { f.click(); }, 450); }); row.appendChild(f2); }
    if (sw) { var sc3 = document.createElement('p'); sc3.className = 'lub-sel'; wrap.appendChild(sc3); }   /* the selection line too, so the card ends exactly as the pinned bar */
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
    var s1 = B.querySelector('.lub-sel'), s3 = row.parentNode.querySelector('.lub-sel'); if (s1 && s3 && s3.innerHTML !== s1.innerHTML) s3.innerHTML = s1.innerHTML;
  }
  /* Zale 00:57 (phone hero): swipe left or right through the hero's bands with give: the photo and its name follow the finger, the next
     band peeks in from the side, and a real pull or a flick moves on (Lineup & Watch's rotation steps through op.__go). */
  function heroSwipe(op) {
    if (op._dsw || !matchMedia('(max-width:899px)').matches) return; op._dsw = 1;
    var sx = 0, sy = 0, dx = 0, lock = 0, t0 = 0, on = null, nx = null, dir = 0, ON = null;
    var phs = function () { return [].slice.call(op.querySelectorAll('.ss-ph')); };
    var clr = function (el) { if (el) { el.style.transform = ''; el.style.opacity = ''; el.style.transition = ''; } };
    op.addEventListener('touchstart', function (e) {
      var t = e.target; if (t.closest && t.closest('.gl-card,.ds-gcard,button,a,.lub')) { lock = -1; return; }
      var p = e.touches[0]; sx = p.clientX; sy = p.clientY; dx = 0; lock = 0; t0 = Date.now(); on = op.querySelector('.ss-ph.on'); nx = null; ON = op.querySelector('.gl-on');
    }, { passive: true });
    op.addEventListener('touchmove', function (e) {
      if (lock < 0 || !on) return;
      var p = e.touches[0], ddx = p.clientX - sx, ddy = p.clientY - sy;
      if (!lock) { if (Math.abs(ddx) > 10 && Math.abs(ddx) > Math.abs(ddy) * 1.2) lock = 1; else if (Math.abs(ddy) > 10) { lock = -1; return; } else return; }
      if (e.cancelable) e.preventDefault();
      var L = phs(), n = L.length; if (n < 2) return;
      dx = ddx; dir = dx < 0 ? 1 : -1;
      var k = L.indexOf(on), nk = (k + dir + n) % n;
      if (nx && nx !== L[nk]) clr(nx);
      nx = L[nk];
      var W = op.clientWidth, g = dx * 0.55;
      on.style.transition = 'none'; on.style.transform = 'translate3d(' + g.toFixed(1) + 'px,0,0)';
      nx.style.transition = 'none'; nx.style.opacity = '1'; nx.style.transform = 'translate3d(' + ((dir > 0 ? W : -W) + g).toFixed(1) + 'px,0,0)';
      if (ON) { ON.style.transition = 'none'; ON.style.transform = 'translate3d(' + g.toFixed(1) + 'px,0,0)'; ON.style.opacity = String(Math.max(0, 1 - Math.abs(g) / 160).toFixed(3)); }
    }, { passive: false });
    var end = function () {
      if (lock !== 1 || !on || !nx) { lock = 0; return; }
      lock = 0;
      var v = Math.abs(dx) / Math.max(1, Date.now() - t0), go = typeof op.__go === 'function' && (Math.abs(dx) > 90 || (v > 0.5 && Math.abs(dx) > 30));
      var W = op.clientWidth, ez = 'transform .32s cubic-bezier(.2,.8,.2,1),opacity .32s ease', a = on, b = nx, o = ON;
      if (go) {
        a.style.transition = ez; a.style.transform = 'translate3d(' + (dir > 0 ? -W : W) + 'px,0,0)';
        b.style.transition = ez; b.style.transform = 'translate3d(0,0,0)';
        if (o) { o.style.transition = 'opacity .2s ease'; o.style.opacity = '0'; }
        setTimeout(function () {
          a.style.transition = 'none'; b.style.transition = 'none'; a.style.opacity = '0';
          try { op.__go(dir); } catch (x) {}
          requestAnimationFrame(function () { a.style.transform = ''; b.style.transform = ''; b.style.opacity = ''; a.style.opacity = '';
            setTimeout(function () { a.style.transition = ''; b.style.transition = ''; if (o) { o.style.transition = 'opacity .3s ease'; o.style.transform = ''; o.style.opacity = ''; setTimeout(function () { clr(o); }, 320); } }, 60); });
        }, 330);
      } else {
        a.style.transition = ez; a.style.transform = '';
        b.style.transition = ez; b.style.transform = 'translate3d(' + (dir > 0 ? W : -W) + 'px,0,0)';
        if (o) { o.style.transition = ez; o.style.transform = ''; o.style.opacity = ''; }
        setTimeout(function () { clr(a); clr(b); clr(o); }, 340);
      }
    };
    op.addEventListener('touchend', end); op.addEventListener('touchcancel', end);
  }
  setInterval(function () { try { var lh = document.querySelector('.lx-host'); if (lh && lh.shadowRoot) [].forEach.call(lh.shadowRoot.querySelectorAll('.ss-op.gl'), heroSwipe); } catch (x) {} }, 1000);
  /* Zale 01:37: the page's own silent clips (Watch hero, Lineup hero) pause while a player card is open over them, and pick up again after */
  setInterval(function () {
    try {
      var open = !!document.querySelector('.pk-vo:not(.pk-vo-dock):not(.pk-vo-idle)');
      var vs = [].slice.call(document.querySelectorAll('video')); var lh = document.querySelector('.lx-host'); if (lh && lh.shadowRoot) vs = vs.concat([].slice.call(lh.shadowRoot.querySelectorAll('video')));
      vs.forEach(function (v) {
        if (v.closest && v.closest('.pk-vo')) return;
        if (open && !v.paused) { v._dsPz = 1; v.pause(); }
        else if (!open && v._dsPz) { v._dsPz = 0; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      });
    } catch (x) {}
  }, 400);
  /* Zale Dec 21 01:55-02:37 (R046 desktop): on a laptop the Farm runs the phone's glass flow inside one floating glass panel on the
     left, with a margin above and below, and the map living underneath it (Farm's __pkGlassDesk opt-in, design_farm-400) */
  /* Dec 21 night: any window 900 wide or more, a tablet turned sideways included, gets the phone-shaped panel (the old desktop guide panel showed there, rot2 test); phones stay full screen */
  try {
    var dmq = matchMedia('(min-width:900px)');
    /* Dec 21 night (rot2): every device runs the one phone flow and the flag never changes, so turning a phone or tablet never resets the
       pick or blanks the photo (Farm's desk() rebuild did); how wide the frame sits is CSS only */
    window.__pkGlassDesk = true;
    var dset = function () { return; try { if (window.__pkGlass && window.__pkGlass.desk) window.__pkGlass.desk(dmq.matches); } catch (x) {} };
    if (dmq.addEventListener) dmq.addEventListener('change', dset); else if (dmq.addListener) dmq.addListener(dset);
  } catch (x) {}
  (function () {
    var st = document.createElement('style'); st.id = 'ds-farm-desk';
    st.textContent = '@media (orientation:landscape) and (max-height:600px){html.pkgl-on #pkgl:not(#pkz){left:12px!important;top:10px!important;bottom:10px!important;right:auto!important;width:min(400px,48vw)!important;height:auto!important;border-radius:24px;overflow:hidden;background:#1E1A1C;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 20px 60px rgba(0,0,0,.5);transform:translateZ(0);contain:layout paint}html.pkgl-on:not(.pkgl-half) #pkgl .pkgl-hero:not(#pkz){height:calc(100vh - 84px)!important;min-height:0!important}}' +
      '@media (min-width:900px){' +
      /* the frame is shorter than the window: the photo is sized to the frame so the card sits where it does on a phone */
      'html.pkgl-on:not(.pkgl-half) #pkgl .pkgl-hero:not(#pkz){height:calc(100vh - 250px)!important;min-height:0!important}' +
      /* Zale 03:18 + 03:40 (draft 6, D): the desktop panel is the phone screen in proportion, not an all-glass panel: the same photo,
         glass card and sheet as the phone, scrolling inside one phone-shaped frame that floats on the map, so it is one pattern everywhere */
      'html.pkgl-on #pkgl:not(#pkz){left:24px!important;top:104px!important;bottom:20px!important;right:auto!important;width:min(430px,34vw)!important;height:auto!important;border-radius:30px;overflow:hidden;pointer-events:auto;' +
        'background:#1E1A1C;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 30px 80px rgba(0,0,0,.5);transform:translateZ(0);contain:layout paint}' +
      'html.pkgl-on .pkpl-gl,html.pkgl-on .pkpl-guide,html.pkgl-on .pkpl-side{visibility:hidden!important}' +
    '}' +
      /* R048 (Zale 03:12, draft 5 on phone and desktop): the neighborhood rail looks the same on both */
      /* the guide's neighborhood picker: generous buttons in a row that scrolls sideways, kept apart from the experience pill */
      'html.pkgl-on #pkgl .pkgl-card:not(.ds-pin) .pkgl-embw:not(#pkz){display:block!important;overflow:visible!important;margin:10px 0 0!important}' +
      'html.pkgl-on #pkgl .pkgl-emb:not(#pkz){overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;margin:0 -16px!important;padding:4px 16px 6px!important;-webkit-mask:linear-gradient(90deg,#000 88%,transparent);mask:linear-gradient(90deg,#000 88%,transparent)}html.pkgl-on #pkgl .pkgl-emb::-webkit-scrollbar{display:none}' +
      'html.pkgl-on #pkgl .pkgl-emb .pkgl-em:not(#pkz){width:44px!important;height:44px!important;background:#F2EDE3!important}html.pkgl-on #pkgl .pkgl-emb button[aria-pressed="true"] .pkgl-em:not(#pkz){background:#F2CF62!important}' +
      'html.pkgl-on #pkgl .pkgl-emb:not(#pkz){display:flex!important;flex-wrap:nowrap!important;gap:10px!important}' +
      'html.pkgl-on #pkgl .pkgl-emb button[aria-label]:not(#pkz){flex:none!important;width:96px!important;height:96px!important;border-radius:20px!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(255,255,255,.06)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)!important}' +
      'html.pkgl-on #pkgl .pkgl-emb button[aria-label]:not(#pkz) img,html.pkgl-on #pkgl .pkgl-emb button[aria-label]:not(#pkz) svg{width:44px!important;height:44px!important}' +
      'html.pkgl-on #pkgl .pkgl-emb button[aria-label]:not(#pkz)::after{content:attr(aria-label);font:700 12.5px/1.1 var(--ds-font,"Bricolage Grotesque",sans-serif);color:#F2EDE3;white-space:nowrap}' +
      'html.pkgl-on #pkgl .pkgl-emb button[aria-pressed="true"]:not(#pkz){box-shadow:inset 0 0 0 2px #F2CF62!important;background:rgba(242,207,98,.12)!important}html.pkgl-on #pkgl .pkgl-emb button[aria-pressed="true"]:not(#pkz)::after{color:#F2CF62}' +
      /* review (Dec 21 night): one count, under the title; under the rail, a cue until a place is picked (Zale 03:18 'pick a neighborhood') */
      '#pkgl .pkgl-card.ds-farm:has(.pkgl-emb button[aria-pressed="true"]) .ds-fsel:not(#pkz){display:none!important}' +
      '#pkgl .pkgl-card.ds-farm:not(:has(.pkgl-emb button[aria-pressed="true"])) .ds-fsel:not(#pkz){display:block!important;font-size:0!important;margin:12px 0 0!important}' +
      /* Zale Dec 21 13:58: the "pick a neighborhood" prompt lives under the card (the Farm's list line), never inside the glass */
      '#pkgl .pkgl-card.ds-farm .ds-fsel:not(#pkz#pkz){display:none!important}' +
      '#pkgl .pkgl-card.ds-front .ds-tsub:not(#pkz),#pkgl .pkgl-card.ds-front .ds-tbtn:not(#pkz){display:none!important}' +
      '#pkgl .pkgl-card.ds-farm .ds-fsel:not(#pkz)::before{content:"";font:700 14px/1.2 var(--text,"Bricolage Grotesque"),sans-serif;letter-spacing:.02em;text-transform:none;color:#C9C2B5}' +
      '#pkgl .pkgl-card.ds-farm .ds-tbtn:not(#pkz){width:44px!important;height:44px!important}#pkgl .pkgl-card.ds-farm .ds-tbtn svg:not(#pkz){width:18px!important;height:18px!important;stroke-width:2.2!important}' +
      /* review: one way out on a laptop: the card's back (to the guide) stays, the header's back disc steps aside while the Farm card is open */
      '@media (min-width:900px){html.pkgl-on .pk-dbk:not(#pkz){visibility:hidden!important}}' +
      /* review H1: nothing under 14px in the Farm card at any size */
      '#pkgl .pkgl-card.ds-farm .ds-tsub:not(#pkz),#pkgl .pkgl-card.ds-farm .ds-tsub span:not(#pkz){font-size:14px!important}#pkgl .pkgl-card .ds-gk:not(#pkz){font-size:14px!important}' +
      'html.pkgl-on #pkgl .pkgl-emb button[aria-label]:not(#pkz)::after{font-size:14px!important}' +
      /* review: pinned is the title row and the days only; the filter keeps its distance from Share */
      '#pkgl .pkgl-card.ds-pin .pkgl-embw:not(#pkz#pkz),#pkgl .pkgl-card.ds-pin .ds-fsel:not(#pkz#pkz){display:none!important}' +
      '#pkgl .pkgl-card.ds-pin .ds-tbtn:not(#pkz){margin-right:16px!important}' +
      /* no ellipsis on the place line (label standard): two lines */
      'html.pkgl-on #pkgl .pkgl-card p:not(#pkz){text-overflow:clip!important;white-space:normal!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important}';
    (document.head || document.documentElement).appendChild(st);
  })();
  /* Dec 21 night: on a laptop the mouse wheel over the Farm frame scrolls the frame (the map underneath was taking the wheel) */
  try {
    window.addEventListener('wheel', function (e) {
      var g = e.target && e.target.closest && e.target.closest('#pkgl'); if (!g || !document.documentElement.classList.contains('pkgl-on')) return;
      var sc = g.querySelector('.pkgl-sc'); if (!sc || sc.scrollHeight <= sc.clientHeight) return;
      e.stopImmediatePropagation(); e.preventDefault(); sc.scrollTop += e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    }, { capture: true, passive: false });
  } catch (x) {}
  setInterval(function () {   /* Zale 00:57: any pinned title too long for its room scrolls like Spotify */
    try {
      var roots = [document]; var lh = document.querySelector('.lx-host'); if (lh && lh.shadowRoot) roots.push(lh.shadowRoot);
      roots.forEach(function (r) {
        [].forEach.call(r.querySelectorAll('.lub.ds-fold.ds-fold-on .lub-ser,.ds-wser'), function (el) {
          if (el.closest('.s1b')) return;   /* one lock sizes its own title */
          /* Dec 21 12:39: with the ticket back in the top row the title has less room; it first shrinks a little (to 19px at most), and
             only a title still too long after that scrolls, so a short one like "Pickathon 2027" sits still */
          var pin = el.closest('.ds-stuck');
          if (pin) {
            /* measure with the scroll stopped (a running text-indent animation beats inline styles) and the title at its own size;
               the room is the row's width less the logo, because the title box itself only ever wraps its text */
            el.classList.remove('ds-mq'); el.style.fontSize = '';
            var row = el.closest('.lub2,.ds-wr1'), lg = row && row.querySelector('.ds-glogo,.sx-gllogo,img');
            var cs = row && getComputedStyle(row), room = row ? row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (lg ? lg.getBoundingClientRect().width + 10 : 0) : el.clientWidth;
            var base = parseFloat(getComputedStyle(el).fontSize) || 24, need = el.scrollWidth;
            if (need > room + 1 && room > 0) el.style.fontSize = Math.max(19, Math.floor(base * room / need * 10) / 10) + 'px';
          } else if (el.style.fontSize) el.style.fontSize = '';
          var over = el.scrollWidth - el.clientWidth;
          if (el.classList.contains('ds-mq')) { el.style.textIndent = '0'; over = el.scrollWidth - el.clientWidth; el.style.textIndent = ''; }
          if (over > 4 && el.clientWidth > 0) { el.style.setProperty('--mqd', -(over + 28) + 'px'); el.style.setProperty('--mqt', Math.max(6, (over + 28) / 22 + 4).toFixed(1) + 's'); el.classList.add('ds-mq'); }
          else el.classList.remove('ds-mq');
        });
      });
    } catch (x) {}
  }, 1500);
  setInterval(function () {   /* the open filter panel always ends inside the window (Farm 396) */
    document.querySelectorAll('.lx-host').forEach(function (h) { var R = h.shadowRoot; if (!R) return;
      R.querySelectorAll('.lub.dd .lub-dd').forEach(function (d) { var t = d.getBoundingClientRect().top, m = Math.max(220, Math.floor(innerHeight - t - 16)); if (d._mh !== m) { d._mh = m; d.style.setProperty('max-height', m + 'px', 'important'); } }); });
  }, 250);
  /* Dec 21 night (rubric: subject crop, faces in frame): on a wide hero a tall or square photo shows the band's faces, not their
     chests: the default 35% drop becomes 15% when the frame is much wider than the photo. A photo with its own position keeps it. */
  /* Zale 11:11 (crops back on past summers: Goth Babe not in frame): every hero photo's lead, placed by eye on the full set (Dec 21,
     106 photos, work/design_studio/night_dec21/hero_faces_dec21.json), lands left of the names; a photo with no room to slide zooms a little (at most 1.45x) */
  var FACE = {"00e087bc0e24":[0.47,0.08],"054321abc1c1":[0.32,0.3],"09a93782c5df":[0.381,0.285],"0abaa4f58d7f":[0.5,0.33],"0d77f967ee9a":[0.515,0.1],"0dd525518c66":[0.368,0.22],"11151869a7d6":[0.578,0.08],"16686f6ba5be":[0.791,0.408],"185a53de20dc":[0.59,0.18],"1b6be70ea90b":[0.502,0.3],"1dfa6a3885ee":[0.43,0.18],"20326566d48f":[0.724,0.357],"226fb635bedb":[0.626,0.342],"2cfbe848c3ae":[0.72,0.5],"32b09bb57dfd":[0.08,0.4],"342b704d3542":[0.559,0.294],"342bd5331097":[0.15,0.13],"381f3d28be6e":[0.483,0.25],"3899e0d52e62":[0.37,0.3],"39a727c9059f":[0.484,0.15],"3d37d6246a62":[0.515,0.24],"408a7ed6f1b7":[0.18,0.25],"4254ca069287":[0.598,0.25],"43194db09360":[0.83,0.25],"43b8860b04c7":[0.229,0.3],"4505f09be142":[0.353,0.169],"477a3686554f":[0.33,0.3],"4cec08f07fb7":[0.683,0.15],"4fd0f8c0459c":[0.88,0.4],"5260628873a5":[0.45,0.32],"535c24781f9d":[0.498,0.2],"580bf6989023":[0.379,0.17],"58173874df44":[0.4,0.35],"59ba4a8acf5a":[0.356,0.447],"5b9ef0962ce5":[0.234,0.3],"5c83f44e3bce":[0.596,0.243],"62ae54d61b1e":[0.629,0.15],"63596a4b3941":[0.45,0.4],"63fc26357b8b":[0.313,0.161],"641fb4e7b85c":[0.413,0.2],"6580c6bd2c91":[0.573,0.169],"71ed70a645b9":[0.519,0.1],"742f24e0d16e":[0.83,0.27],"74546321a743":[0.713,0.08],"77464df2f7be":[0.512,0.12],"7948434d8601":[0.43,0.3],"79891756348c":[0.432,0.08],"7c95b4cf1fc0":[0.554,0.456],"7d752bf95180":[0.83,0.25],"7f807e5c0f5b":[0.377,0.179],"81158b77e578":[0.294,0.16],"81a6eadda5a8":[0.458,0.24],"821c2b02ccb1":[0.318,0.196],"84e960e069da":[0.85,0.27],"84f10b56598b":[0.729,0.32],"850e3e26c02a":[0.459,0.393],"86ae47e8d959":[0.66,0.185],"89399cc8a736":[0.905,0.25],"899b46ddac66":[0.518,0.32],"8b5d44570a3d":[0.272,0.456],"8b9dd665b924":[0.483,0.214],"8bb6204280b4":[0.554,0.164],"8c8193bfe918":[0.38,0.22],"8d8f1f7ab805":[0.693,0.085],"8f84b34fdfbe":[0.25,0.48],"90ffed3f8a8e":[0.12,0.3],"921ff6f874bd":[0.64,0.25],"99374bf895a9":[0.865,0.22],"9d7c1597fa8d":[0.305,0.2],"9fabaf8620f2":[0.8,0.459],"9fd5e2e762d2":[0.34,0.1],"a057e649cebc":[0.471,0.412],"a0a689b758f4":[0.873,0.197],"a8bde207545f":[0.6,0.3],"a9cc81a4c304":[0.499,0.391],"abdffab40128":[0.319,0.12],"b100f4d16972":[0.545,0.261],"b29226f2e473":[0.407,0.275],"b2c2f394c53b":[0.278,0.25],"bfdb21a9a744":[0.632,0.15],"c00c8f375f88":[0.348,0.36],"c9320169545a":[0.598,0.25],"ca4ecdb2284d":[0.383,0.2],"ce0db01fcdf7":[0.37,0.256],"d540dd08cef6":[0.732,0.202],"d908beb903bd":[0.38,0.218],"db721f19bd00":[0.35,0.15],"e004664bd180":[0.72,0.25],"e0cf062cdf7a":[0.48,0.246],"e18110427340":[0.699,0.377],"e1a21bfe68ce":[0.339,0.309],"e31d1e0079cb":[0.826,0.2],"e4cd176e28c2":[0.169,0.25],"e5825f14ca4b":[0.48,0.4],"e9140b77a272":[0.353,0.09],"ef4a90471fe8":[0.526,0.171],"f3d06fbc2e77":[0.567,0.294],"f3f8f45eeaa1":[0.525,0.315],"f44d2cd8bc2a":[0.795,0.214],"f988684c1ab6":[0.439,0.12],"fe64454b7a55":[0.58,0.3],"ff88343f3e4a":[0.543,0.377],"10bd956ba6af":[0.522,0.154],"e01f1f96711a":[0.521,0.199]};
  /* the 2027 names' phone sizes, one sheet per page root. Dec 24: also put in by run(), in the frame the page first shows; set here alone, the names grew a size a second later */
  function glnm(R) {
    if (!R.getElementById('ds-glnm')) { var st9 = document.createElement('style'); st9.id = 'ds-glnm';
      st9.textContent = '.gl-nm .gl-nk:not(#pkz){font-size:13px!important;margin-bottom:8px!important}.gl-nm b:not(#pkz){font-size:22px!important;line-height:1.16!important}' +
        '.gl-nm b:nth-of-type(n+5):not(#pkz){font-size:19px!important}.gl-nm b:nth-of-type(n+9):not(#pkz){font-size:16px!important}';
      R.appendChild(st9); }
  }
  setInterval(function () {
    try {
      document.querySelectorAll('.lx-host').forEach(function (h) { var R = h.shadowRoot; if (!R) return;
        /* Zale 08:49: the 2027 names on the phone hero are bigger (one step up per tier) */
        glnm(R);
        /* Zale 11:20: a name on the 2027 poster opens that band the way its lineup tile does: the player on the band, cued (the
           2027 Lineup never plays on its own; play is on the photo) */
        R.querySelectorAll('.ss-op .gl-nm').forEach(function (nm) {
          if (nm._dsTap) return; nm._dsTap = 1; nm.removeAttribute('aria-hidden');
          nm.style.setProperty('pointer-events', 'auto', 'important');
          nm.addEventListener('click', function (e) {
            var bb = e.target.closest && e.target.closest('b'); if (!bb) return;
            var cn = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }, k = cn(bb.textContent);
            var t = [].filter.call(R.querySelectorAll('.ss-lu27 .ss-c[data-an], .ss-lu .ss-c[data-an]'), function (c) { return cn(c.getAttribute('data-an')) === k; })[0];
            if (t) { e.preventDefault(); e.stopPropagation(); t.click(); }
          });
          [].forEach.call(nm.querySelectorAll('b'), function (bb) { bb.setAttribute('role', 'button'); bb.tabIndex = 0; bb.style.cursor = 'pointer'; bb.style.pointerEvents = 'auto';
            bb.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bb.click(); } }); });
        });
        /* one shelf: with the player bar up the opening is shorter; names that would run into the band's caption or its play ring step out */
        if (window.innerWidth < 900) R.querySelectorAll('.ss-op.gl').forEach(function (op) {
          var on = op.querySelector('.gl-on'), lim = on && on.offsetHeight ? on.getBoundingClientRect().top - 8 : 0; if (!lim) return;
          op.querySelectorAll('.ss-r .ssn,.gl-nm b').forEach(function (n) { var hit = n.getBoundingClientRect().bottom > lim, v = hit ? 'hidden' : ''; if (n.style.visibility !== v) n.style.visibility = v; });
        });
        R.querySelectorAll('.ss-op img.ss-ph').forEach(function (im) {
          if (!im.naturalWidth) return;
          /* Zale 08:49: the face sits left of the names, never under them: detected faces (OpenCV, Dec 21) place the photo so the
             face lands about a third in from the left and a third down, whatever the frame size */
          var fk = (/([0-9a-f]{12})\.jpg/.exec(im.getAttribute('src') || '') || [])[1], fp = fk && FACE[fk];
          if (fp && im.clientWidth) {
            var fw = im.clientWidth, fh = im.clientHeight, sc = Math.max(fw / im.naturalWidth, fh / im.naturalHeight), W = im.naturalWidth * sc, H = im.naturalHeight * sc;
            var px = W - fw > 1 ? Math.max(0, Math.min(1, (fp[0] * W - fw * 0.3) / (W - fw))) : 0.5, py = H - fh > 1 ? Math.max(0, Math.min(1, (fp[1] * H - fh * 0.3) / (H - fh))) : 0.5;
            var v = Math.round(px * 100) + '% ' + Math.round(py * 100) + '%'; if (im.style.objectPosition !== v) im.style.objectPosition = v;
            /* still under the names (right side, top half) on a tall frame: zoom from the right edge just enough to slide the lead left */
            var fx2 = fp[0] * W - px * (W - fw), fy2 = fp[1] * H - py * (H - fh), z = 1;
            if (fw / fh < 0.9 && fx2 > 0.36 * fw && fy2 < 0.5 * fh) z = Math.min(1.45, 0.64 * fw / Math.max(1, fw - fx2));
            var tf = z > 1.01 ? 'scale(' + z.toFixed(3) + ')' : '', to = z > 1.01 ? '100% ' + Math.round(fy2) + 'px' : '';
            if (im.style.transform !== tf) { im.style.transform = tf; im.style.transformOrigin = to; }
            return;
          }
          var fr = im.clientWidth / Math.max(1, im.clientHeight), ar = im.naturalWidth / im.naturalHeight, d = im.getAttribute('style') || '';
          if (im._dsPo === undefined) im._dsPo = /50% 35%/.test(d) ? 1 : 0;
          if (!im._dsPo) return;
          im.style.objectPosition = fr > ar * 1.25 ? '50% 15%' : '50% 35%';
        });
      });
    } catch (x) {}
  }, 1000);
  var idleT = 0;
  function heroWake() {
    clearTimeout(idleT);
    var ops = []; document.querySelectorAll('.lx-host').forEach(function (h) { if (h.shadowRoot) [].push.apply(ops, h.shadowRoot.querySelectorAll('.ss-op')); });
    ops.forEach(function (op) { op.classList.remove('ds-idle'); });
    if (window.innerWidth < 900 || !ops.length) return;
    idleT = setTimeout(function () { ops.forEach(function (op) { var b = op.getBoundingClientRect(); if (b.bottom > innerHeight * .5) op.classList.add('ds-idle'); }); }, 5000);
  }
  ['mousemove', 'keydown', 'wheel', 'pointerdown', 'hashchange'].forEach(function (ev) { window.addEventListener(ev, heroWake, { passive: true }); });
  setTimeout(heroWake, 3000);
  function run() {
    var hosts = [document]; document.querySelectorAll('.lx-host').forEach(function (h) { if (h.shadowRoot) hosts.push(h.shadowRoot); });
    hosts.forEach(function (R) {
      if (R !== document) glnm(R);
      watchBar(R);
      R.querySelectorAll('.lub').forEach(function (B) {
        var lu = B.parentNode; if (!lu) return;
        if (B.classList.contains('ds-fold-in')) return;
        css(R); foldBar(B, lu); if (!B.classList.contains('ds-fold')) return; syncSel(B);
        var op = lu.parentNode && lu.parentNode.querySelector('.ss-op.gl'), C = op && op.querySelector('.gl-card');
        if (C && window.__s1Desk && matchMedia('(min-width:900px)').matches) { sameRow(C.querySelector('.ds-glogo'), null, B.querySelector('.lub-fy'), null); window.__s1Desk(op, C, B, lu); return; }   /* the computer's lock (0017) */
        if (C && window.__s1Lock && matchMedia('(max-width:899px)').matches) { sameRow(C.querySelector('.ds-glogo'), null, B.querySelector('.lub-fy'), null); window.__s1Lock(op, C, B, lu); return; }   /* one lock (0015) */
        if (C) { foldCard(C, B); mirror(C, B); sameRow(C.querySelector('.ds-glogo'), C.querySelector('.gl-t'), B.querySelector('.lub-fy'), B.querySelector('.lub-ser')); setupFold(op, C, B, lu); }
      });
    });
  }
  /* Watch series: build the pinned bar and the card's season row from the page's own season chips (they press the real ones) */
  function chipsClone(ch, cls) {
    var d = document.createElement('div'); d.className = 'sx-chips ' + cls; d.setAttribute('role', 'tablist'); d.setAttribute('aria-label', 'Seasons');
    d.innerHTML = ch.innerHTML; d._sig = ch.innerHTML;
    d.addEventListener('click', function (e) {
      var b = e.target.closest('.sx-chip'); if (!b) return; e.stopPropagation();
      var r = ch.querySelector('.sx-chip[data-y="' + b.dataset.y + '"]'); if (r) r.click();
    });
    return d;
  }
  function syncChips(d, ch) {
    if (d._sig === ch.innerHTML) return; d._sig = ch.innerHTML;
    var keep = d.scrollLeft; d.innerHTML = ch.innerHTML; d.scrollLeft = keep;
    var on = d.querySelector('.sx-chip[aria-selected="true"]'); if (on && on.scrollIntoView && (on.offsetLeft < d.scrollLeft || on.offsetLeft + on.offsetWidth > d.scrollLeft + d.clientWidth)) d.scrollLeft = on.offsetLeft - 8;
  }
  function watchBar(R) {
    var big = matchMedia('(min-width:900px)').matches; if (!R.querySelector || (big && !window.__s1Desk)) return;
    var gl = R.querySelector('.sx-gl'), C = gl && gl.querySelector('.ds-gcard'), body = R.querySelector('.sx-body'), ch = body && body.querySelector('.sx-chips:not(.ds-wch)');
    if (!C || !ch) return;
    css(R);
    var B = body.querySelector('.ds-wbar');
    if (!B) {
      B = document.createElement('div'); B.className = 'ds-wbar ds-fold';
      var r1 = document.createElement('div'); r1.className = 'ds-wr1';
      var lg = C.querySelector('.sx-gllogo'); if (lg) r1.appendChild(lg.cloneNode(true));
      var sn = document.createElement('p'); sn.className = 'ds-wser'; r1.appendChild(sn);
      var sl = document.createElement('p'); sl.className = 'ds-wsel';
      B.appendChild(r1); B.appendChild(chipsClone(ch, 'ds-wch')); B.appendChild(sl);
      var pl = parseFloat(getComputedStyle(body).paddingLeft) || 0, pr = parseFloat(getComputedStyle(body).paddingRight) || 0;
      B.style.marginLeft = -pl + 'px'; B.style.marginRight = -pr + 'px';
      body.insertBefore(B, body.firstChild); ch.classList.add('ds-hide');
      body.style.minHeight = '100svh';   /* a short season can still scroll far enough to pin */
    }
    if (!window.__s1Lock && !C.querySelector('.ds-wch')) { var row = chipsClone(ch, 'ds-wch ds-fold-in'), pl2 = C.querySelector('.sx-glpl'); C.insertBefore(row, pl2 ? pl2.nextSibling : C.querySelector('.sx-gllr')); }
    [].forEach.call(R.querySelectorAll('.ds-wch'), function (d) { syncChips(d, ch); });
    var gt = C.querySelector('.ds-gt'), sn2 = B.querySelector('.ds-wser'); if (gt && sn2.textContent !== gt.textContent) sn2.textContent = gt.textContent;
    var lc = (C.querySelector('.sx-gllc') || {}).textContent || '', m = lc.split(' \u00b7 '), sel = B.querySelector('.ds-wsel');
    var key = lc; if (sel._k !== key) { sel._k = key; sel.textContent = m[0] || ''; if (m[1]) { var sp = document.createElement('span'); sp.textContent = m[1]; sel.appendChild(sp); } }
    if (big) { window.__s1Desk(gl, C, B, body); return; }
    if (window.__s1Lock) { window.__s1Lock(gl, C, B, body); return; }
    sameRow(null, C.querySelector('.ds-gt'), null, B.querySelector('.ds-wser'));
    setupFold(gl, C, B, body);
  }
  /* Zale 16:38: the pinned series row is the card's title row: the same cream tile and the same title type, so it just blocks in at the top */
  function sameRow(tile, title, row, ser) {
    if (row && tile && !row.querySelector('.ds-glogo')) { var im = row.querySelector('img'); var cl = tile.cloneNode(true); if (im) row.replaceChild(cl, im); else row.insertBefore(cl, row.firstChild); }
    if (title && ser && !title.closest('.ds-folding')) { var c = getComputedStyle(title); if (ser._fs !== c.fontSize + c.letterSpacing + c.fontFamily) { ser._fs = c.fontSize + c.letterSpacing + c.fontFamily; ser.style.setProperty('font-size', c.fontSize, 'important'); ser.style.setProperty('letter-spacing', c.letterSpacing, 'important'); ser.style.setProperty('font-family', c.fontFamily, 'important'); ser.style.setProperty('line-height', c.lineHeight, 'important'); } }
  }
  /* the fold: one pass per frame while scrolling */
  var F = [];
  function setupFold(op, C, B, lu) {
    if (op._dsf || !matchMedia('(max-width:899px)').matches) return;
    op._dsf = 1; op.classList.add('ds-fold-op'); B.classList.add('ds-fold-on');
    var dim = document.createElement('i'); dim.className = 'ds-fold-dim'; op.insertBefore(dim, op.firstChild);
    var f = { op: op, C: C, B: B, lu: lu, dim: dim, sh: C.querySelector('.gl-sh,.sx-glpl'), lr: C.querySelector('.gl-lr,.sx-gllr'), t: C.querySelector('.gl-t,.ds-gt') };
    /* R021 (Zale 16:30): the photo stays still; the card and the list slide up over it like a sheet (only the top layer moves, R015) */
    var bgOf = function (e) { while (e) { var c = getComputedStyle(e).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; e = e.parentElement || (e.getRootNode && e.getRootNode().host); } return '#2B2628'; };
    lu.classList.add('ds-fsheet'); lu.style.setProperty('--ds-fsheet-bg', bgOf(lu));
    F.push(f); align(f);
    /* the card can grow after it first draws (fonts arrive, a line wraps on a narrower phone): measure again so the name stays clear */
    try { var rz = 0; new ResizeObserver(function () { if (f.y > 4 || B.classList.contains('ds-stuck')) return; clearTimeout(rz); rz = setTimeout(function () { if (f.y <= 4) align(f); }, 120); }).observe(C); } catch (x) {}
  }
  /* Zale 20:11-20:15 (R025): one simple move. The card rides up with your finger and its title never changes size or speed, so it
     simply arrives at the top; on the way its line and Liner notes fade and tuck away, and the list follows the card's bottom edge
     (no gap, no overlap); near the top the card meets the screen edges and Lineup / Schedule drops in under the title; at the top it
     locks as the pinned bar, which sits exactly where the card ends. */
  var GAP = 10, HINT = 36;
  function align(f) {
    var C = f.C, B = f.B, lu = f.lu;
    lu.style.marginTop = '0px'; C.style.height = ''; C.style.top = ''; C.style.bottom = ''; C.style.left = ''; C.style.right = ''; C.style.paddingTop = ''; C.style.paddingLeft = ''; C.style.paddingRight = '';
    C.classList.remove('ds-folding'); if (f.g) f.g.style.paddingLeft = '';
    if (f.sh) { f.sh.style.maxHeight = ''; f.sh.style.opacity = ''; }
    if (f.lr) { f.lr.style.maxHeight = ''; f.lr.style.opacity = ''; }
    if (B.classList.contains('ds-stuck')) return;
    if (!f.sp) {
      f.sp = document.createElement('div'); f.sp.className = 'ds-fsp';
      var m = (C.textContent || '').match(/(\d+)\s+(acts|episodes|films|videos|sets)/i);
      f.sp.innerHTML = '<p class="ds-fhint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="up" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 15l7-7 7 7"/></g></svg><span></span></p>';
      f.sp.querySelector('span').textContent = m ? 'Scroll for all ' + m[1] + ' ' + m[2].toLowerCase() : 'Scroll for more';
      B.parentNode.insertBefore(f.sp, B.nextSibling);
    }
    f.sp.style.height = '0px';
    f.g = C.querySelector('.ds-grow'); C.style.paddingBottom = '';
    f.row = C.querySelector('.ds-fold-in');
    if (f.row) { f.row.style.maxHeight = 'none'; f.row.style.opacity = '1'; f.row.style.marginTop = '12px'; f.rowH = f.row.offsetHeight; f.rowM = 12; f.row.style.maxHeight = ''; f.row.style.opacity = ''; f.row.style.marginTop = ''; f.row.style.transform = ''; }
    /* Dec 21 14:50 (Zale): the title keeps one size from the card to the pinned bar */
    var ctt = C.querySelector('.ds-gt') || C.querySelector('.ds-gttl'); if (ctt) B.style.setProperty('--ds-tfs', getComputedStyle(ctt).fontSize);
    f.h0 = C.offsetHeight; f.hb = B.offsetHeight;
    f.pb0 = parseFloat(getComputedStyle(C).paddingBottom) || 0;
    f.shH = f.sh ? f.sh.offsetHeight : 0; f.lrH = f.lr ? f.lr.offsetHeight : 0;
    var cr = C.getBoundingClientRect(), br = B.getBoundingClientRect(), orr = f.op.getBoundingClientRect();
    /* pin the card by its top so the title rides with the scroll */
    C.style.top = Math.round(cr.top - orr.top) + 'px'; C.style.bottom = 'auto';
    var cs = getComputedStyle(C); f.l0 = parseFloat(cs.left) || 0; f.r0 = parseFloat(cs.right) || 0; f.pt0 = parseFloat(cs.paddingTop) || 0;
    /* the bar's top meets the card's top */
    lu.style.marginTop = Math.round(cr.top - br.top) + 'px';
    br = B.getBoundingClientRect(); var lr = lu.getBoundingClientRect();
    f.bOff = br.top - lr.top;
    f.l1 = br.left - orr.left; f.r1 = orr.right - br.right;
    var ct = C.querySelector('.ds-glogo,.sx-gllogo'), bt = B.querySelector('.lub-fy .ds-glogo,.lub-fy img,.ds-wr1 .sx-gllogo');
    f.dx = 0; f.dy = 0;
    if (ct && bt) { var a = ct.getBoundingClientRect(), b2 = bt.getBoundingClientRect(); f.dx = (b2.left - br.left) - (a.left - cr.left); f.dy = (b2.top - br.top) - (a.top - cr.top); }
    f.T0 = Math.max(1, cr.top - orr.top);
    /* Zale 22:06: the hero's band name and play ring always sit clear above the card */
    f.op.style.setProperty('--ds-capb', Math.round(orr.bottom - cr.top + 14) + 'px');
    /* the hint line fills the rest of the screen down to the home bar, so no tile peeks in under it */
    var pr = document.getElementById('ds-sb-probe'); if (!pr) { pr = document.createElement('i'); pr.id = 'ds-sb-probe'; pr.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom,0px);pointer-events:none;visibility:hidden'; document.body.appendChild(pr); }
    f.sb = pr.offsetHeight || 0; f.hint = HINT + f.sb + Math.max(0, Math.round(innerHeight - (cr.bottom + GAP + HINT + f.sb))); f.sp.firstChild.style.bottom = (f.hint - HINT) + 'px';
    f.fx = [].filter.call(f.op.children, function (k) { return k !== C && k !== f.dim && (k.textContent || '').trim(); });
    /* the card's height at the top, before its last padding: title + Lineup / Schedule row + selection (the line and Liner notes gone) */
    f.endH = f.h0 - f.shH - f.lrH + (f.rowH || 0) + (f.rowM || 0) + f.dy;
    /* Dec 21 14:50: measure where the card's title lands at the lock and nudge it onto the bar's title, so the hand-off doesn't jump */
    f.gx = 0; f.gy = 0;
    var bcs = getComputedStyle(B); f.pl0 = parseFloat(cs.paddingLeft) || 0; f.pr0 = parseFloat(cs.paddingRight) || 0;
    f.pl1 = parseFloat(bcs.paddingLeft) || f.pl0; f.pr1 = parseFloat(bcs.paddingRight) || f.pr0;
    try { var bT = B.querySelector('.lub-ser,.ds-wser'), cT = C.querySelector('.ds-gt') || C.querySelector('.ds-gttl');
      if (bT && cT) { fold1(f, f.T0); var c1 = cT.getBoundingClientRect(), k1 = C.getBoundingClientRect(), b1 = bT.getBoundingClientRect(), B1 = B.getBoundingClientRect();
        f.gx = Math.round(((b1.left - B1.left) - (c1.left - k1.left)) * 2) / 2; f.gy = Math.round(((b1.top - B1.top) - (c1.top - k1.top)) * 2) / 2;
        if (Math.abs(f.gx) > 24 || Math.abs(f.gy) > 24) { f.gx = 0; f.gy = 0; } } } catch (x) { f.gx = 0; f.gy = 0; }
    /* and the Lineup / Schedule row (or the seasons) lands on the bar's row */
    f.rx = 0; f.ry = 0;
    try { var cR = f.row && (f.row.querySelector('.lub1,.sx-chip') || f.row), bR = B.querySelector(':scope > .lub1,.ds-wch .sx-chip');
      if (cR && bR) { fold1(f, f.T0); var r1 = cR.getBoundingClientRect(), k2 = C.getBoundingClientRect(), r2 = bR.getBoundingClientRect(), B2 = B.getBoundingClientRect();
        f.rx = Math.round(((r2.left - B2.left) - (r1.left - k2.left)) * 2) / 2; f.ry = Math.round(((r2.top - B2.top) - (r1.top - k2.top)) * 2) / 2;
        if (Math.abs(f.rx) > 40 || Math.abs(f.ry) > 40) { f.rx = 0; f.ry = 0; } } } catch (x) { f.rx = 0; f.ry = 0; }
    f.y = -1; fold1(f, 0);
  }
  function fold1(f, y) {
    var C = f.C, p = Math.max(0, Math.min(1, y / f.T0));
    var a = Math.min(1, p / .65), q = Math.max(0, Math.min(1, (p - .4) / .6)), w = Math.max(0, Math.min(1, (p - .7) / .3));
    var ez = function (t) { return t * t * (3 - 2 * t); };
    a = ez(a); q = ez(q); w = ez(w);
    var h = f.h0;
    if (p > 0) {
      C.classList.add('ds-folding'); C.style.height = '';
      if (f.sh) { f.sh.style.overflow = 'hidden'; f.sh.style.maxHeight = (f.shH * (1 - a)).toFixed(1) + 'px'; f.sh.style.opacity = String(Math.max(0, 1 - a * 1.4)); }
      if (f.lr) { f.lr.style.overflow = 'hidden'; f.lr.style.maxHeight = (f.lrH * (1 - a)).toFixed(1) + 'px'; f.lr.style.opacity = String(Math.max(0, 1 - a * 1.4)); }
      if (f.row) { f.row.style.maxHeight = (f.rowH * q).toFixed(1) + 'px'; f.row.style.marginTop = (f.rowM * q).toFixed(1) + 'px'; f.row.style.opacity = String(q); f.row.style.transform = 'translate(' + ((f.rx || 0) * w).toFixed(1) + 'px,' + ((f.ry || 0) * w - 10 * (1 - q)).toFixed(1) + 'px)'; f.row.style.pointerEvents = q > .9 ? 'auto' : 'none'; }
      C.style.left = (f.l0 + (f.l1 - f.l0) * w).toFixed(1) + 'px'; C.style.right = (f.r0 + (f.r1 - f.r0) * w).toFixed(1) + 'px';
      var rr = (22 * (1 - w)).toFixed(1) + 'px'; C.style.borderTopLeftRadius = rr; C.style.borderTopRightRadius = rr;
      C.style.paddingTop = (f.pt0 + f.dy * w).toFixed(1) + 'px'; if (f.pl1 != null) { C.style.setProperty('padding-left', (f.pl0 + (f.pl1 - f.pl0) * w).toFixed(1) + 'px', 'important'); C.style.setProperty('padding-right', (f.pr0 + (f.pr1 - f.pr0) * w).toFixed(1) + 'px', 'important'); }
      /* Zale 00:57: the title no longer slides right under the back arrow and icons; it stays put and fades out as it nears the top,
         and the pinned bar fades in at the lock */
      if (f.g) { f.g.style.paddingLeft = '0px'; f.g.style.opacity = ''; f.g.style.transform = 'translate(' + ((f.gx || 0) * w).toFixed(1) + 'px,' + ((f.gy || 0) * w).toFixed(1) + 'px)'; }
      /* Dec 21 14:50 (Zale): as it locks, the card becomes the bar: square corners, no edge line, the bar's near-solid glass and its soft fade */
      var rb = (26 * (1 - w)).toFixed(1) + 'px'; C.style.borderBottomLeftRadius = rb; C.style.borderBottomRightRadius = rb;
      C.style.boxShadow = 'inset 0 .5px 0 rgba(255,255,255,' + (.3 * (1 - w)).toFixed(3) + '),inset 0 0 0 .5px rgba(255,255,255,' + (.1 * (1 - w)).toFixed(3) + '),0 18px 40px rgba(0,0,0,' + (.35 * (1 - w)).toFixed(3) + ')';
      C.style.background = 'rgba(36,31,33,' + (.38 + .54 * w).toFixed(3) + ')'; C.style.setProperty('--ds-fw', w.toFixed(3));
      f.p = p;
      /* the card's own height follows what it holds; at the top it ends exactly as tall as the pinned bar */
      C.style.paddingBottom = Math.max(0, f.pb0 + (f.hb - f.endH) * w).toFixed(1) + 'px';
      h = C.offsetHeight;
      /* the hero's own words (the names, the band and its play ring) fade as the card rises, so nothing shows through the glass */
      f.fx.forEach(function (k) { k.style.opacity = String(Math.max(0, 1 - a * 1.6)); });
    } else {
      C.style.paddingBottom = ''; f.fx.forEach(function (k) { k.style.opacity = ''; });
      C.classList.remove('ds-folding'); C.style.height = ''; C.style.left = ''; C.style.right = ''; C.style.borderTopLeftRadius = ''; C.style.borderTopRightRadius = ''; C.style.paddingTop = '';
      C.style.borderBottomLeftRadius = ''; C.style.borderBottomRightRadius = ''; C.style.paddingLeft = ''; C.style.paddingRight = ''; C.style.boxShadow = ''; C.style.background = ''; C.style.removeProperty('--ds-fw');
      if (f.g) { f.g.style.paddingLeft = ''; f.g.style.opacity = ''; f.g.style.transform = ''; } f.p = 0;
      if (f.sh) { f.sh.style.maxHeight = ''; f.sh.style.opacity = ''; }
      if (f.lr) { f.lr.style.maxHeight = ''; f.lr.style.opacity = ''; }
      if (f.row) { f.row.style.maxHeight = ''; f.row.style.marginTop = ''; f.row.style.opacity = ''; f.row.style.transform = ''; f.row.style.pointerEvents = ''; }
    }
    /* the list follows the card's bottom edge; the hint fades as soon as you move */
    if (f.sp) { var v = h - f.hb + GAP + (f.hint || HINT) * (1 - a); f.sp.style.height = Math.max(0, v).toFixed(1) + 'px'; f.sp.style.marginTop = Math.min(0, v).toFixed(1) + 'px'; f.sp.firstChild.style.opacity = String(Math.max(0, 1 - p * 4)); }
    f.lu.style.setProperty('--ds-fsheet-top', Math.round(f.bOff + h + GAP) + 'px');
    f.dim.style.opacity = String((p * 0.35).toFixed(3));
  }
  function fold() {
    if (!document.getElementById('ds-fold-top')) { var t = document.createElement('style'); t.id = 'ds-fold-top'; t.textContent = 'html.pk-dsfold.pk-dsfold .pk-fpbk{display:grid!important}' +
      /* Zale 19:10 + Dec 21 12:39: a pinned bar sits in the top row, Back | bar | ticket; only the extra button (search or share) steps aside while pinned (it returns at the photo); the ticket stays */
      '#pk-apptop .g:last-child .sr{transition:opacity .2s ease}html.pk-apptop.pk-dsfold #pk-apptop .g:last-child .sr,html.pk-apptop.ds-fpin #pk-apptop .g:last-child .sr,html.ds-pinbar #pk-apptop .g:last-child .sr{opacity:0;pointer-events:none}'; document.head.appendChild(t); }
    var any = false;
    F.forEach(function (f) {
      if (!f.op.isConnected) return;
      var y = Math.max(0, Math.round(-f.op.getBoundingClientRect().top));
      if (f.y !== y) { f.y = y; [].forEach.call(f.op.children, function (k) { if (k !== f.C) k.style.transform = y ? 'translate3d(0,' + y + 'px,0)' : ''; }); }
      var top = parseFloat(getComputedStyle(f.B).top) || 0;
      var stuck = f.B.getBoundingClientRect().top <= top + 0.5 && y > 0;
      if (!stuck && f.B.offsetHeight !== f.hb) align(f);
      if (!stuck) fold1(f, y); else fold1(f, f.T0);
      f.B.classList.toggle('ds-stuck', stuck); if (stuck) any = true;
      f.C.classList.toggle('ds-gone', stuck);
    });
    var S1L = window.__s1LkS; if (window.__s1LockPass) { window.__s1LockPass(); if (S1L.any) any = true; }
    /* the floating back button stays over the pinned bar's first row (the bar leaves it room) */
    __dsT(document.documentElement, 'pk-dsfold', any);
    /* Dec 21 14:50 (Zale): the header's top shade must not dim the card's title as it rides into the pinned bar; the card and bar are their own backing */
    var ns = false; F.forEach(function (f) { if (f.op.isConnected && (f.B.classList.contains('ds-stuck') || f.C.getBoundingClientRect().top < 110)) ns = true; });
    if (S1L && S1L.ns) ns = true;
    __dsT(document.documentElement, 'ds-noscrim', ns);
    if (window.__s1Farm) __dsT(document.documentElement, 'ds-fpin', !!(any && document.documentElement.classList.contains('pkgl-on')));
    if (!document.getElementById('ds-noscrim-css')) { var ncs = document.createElement('style'); ncs.id = 'ds-noscrim-css'; ncs.textContent = 'html.ds-noscrim body::after{opacity:0!important}'; document.head.appendChild(ncs); }
    /* Zale 00:57: search and tickets bow out early as the card rises, so the title never passes under them */
    try {
      var pm = 0; F.forEach(function (f) { if (f.op.isConnected) pm = Math.max(pm, f.B.classList.contains('ds-stuck') ? 1 : (f.p || 0)); });
      if (S1L) pm = Math.max(pm, S1L.pm);
      var rg = document.querySelector('#pk-apptop .g:last-child .sr');   /* Dec 21 12:39: only the extra button bows out; the ticket stays (the bar leaves it room) */
      if (rg) { var ro = Math.max(0, 1 - pm * 3); rg.style.opacity = ro < 1 ? ro.toFixed(3) : ''; rg.style.pointerEvents = ro < .5 ? 'none' : ''; }
    } catch (x) {}
  }

  /* Farm guide (Zale 15:56-15:58, R020): the same fold on the Farm's guide view. The page's own glass card rides up with the photo and locks
     flush to the top as the pinned bar; the bottom bar steps aside (the bottom is only for the player). Guide and neighborhood both change in
     place: the guide pill, then every neighborhood spelled out by name; pinned, the days join the bar. Controls press the page's own buttons. */
  var FCSS = '@media all{' +   /* Dec 21 night (Zale 03:40): the Farm card is one pattern; the desktop and tablet frame shows the phone card */
    /* Zale 22:23: the place card says less, so the photo can be taller: no play ring or "Up first" in the card (play lives in the
       videos and the bar), the line runs to two lines instead of cutting off, and the flat "Paddock 15 sets" and "Schedule" rows give
       way to a real header at the top of the list ("Paddock schedule") */
    '#pkgl .pkgl-card.ds-farm .pkgl-play,#pkgl .pkgl-card.ds-farm .pkgl-up,#pkgl .pkgl-card.ds-farm .pkgl-schrow,#pkgl .pkgl-card.ds-farm .ds-fsel{display:none!important}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-hk{white-space:normal!important;text-overflow:clip!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-align:left}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-r1{display:flex!important;align-items:center;gap:12px}' +
    /* Farm -404 / Copy -390: the opening card's line is never cut; it gets the lines it needs */
    'html.pkgl-on #pkgl .pkgl-card.ds-front p:not(#pkz#pkz),#pkgl .pkgl-card.ds-farm.ds-front .pkgl-hk:not(#pkz#pkz){-webkit-line-clamp:4!important}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-r1 .pkgl-tt{flex:1;min-width:0;display:flex!important;flex-wrap:wrap;align-items:center;column-gap:8px;row-gap:4px}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-tt .ds-gk{flex:0 0 100%}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-tt{display:block!important}#pkgl .pkgl-card.ds-farm .pkgl-tt .ds-gt{display:inline!important;margin-right:8px!important}#pkgl .pkgl-card.ds-farm .pkgl-tt .ds-tbtn{display:inline-grid!important;vertical-align:-4px}#pkgl .pkgl-card.ds-farm .pkgl-tt .ds-tsub{display:block}' +
    '#pkgl .pkgl-list.ds-lempty{display:none!important}' +
    '#pkgl .pkgl-card.ds-farm .ds-tlw{white-space:nowrap}#pkgl .pkgl-card.ds-farm .ds-tlw .ds-tbtn{margin-left:10px}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-tt .ds-gt{flex:0 1 auto;min-width:0;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;cursor:pointer}' +
    '#pkgl .pkgl-card.ds-farm .ds-tbtn{flex:none;width:30px;height:30px;padding:0;border:1.5px solid #F2CF62;border-radius:50%;background:none;display:grid;place-items:center;cursor:pointer}' +
    '#pkgl .pkgl-card.ds-farm .ds-tbtn svg{width:16px;height:16px;fill:none;stroke:#F2CF62;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}' +
    '#pkgl .pkgl-card.ds-farm .ds-tsub{flex:0 0 100%;margin:0;font:800 13px/1.2 var(--text,"Bricolage Grotesque"),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#F2CF62;cursor:pointer}' +
    '#pkgl .pkgl-card.ds-farm .ds-tsub span{margin-left:8px;font-weight:600;letter-spacing:0;text-transform:none;color:#C9C2B5}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-pill{display:none!important}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-embw{display:none!important}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-tt .ds-gk{display:none!important}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-tt .ds-gt{font-size:21px!important;white-space:nowrap!important}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-tt{flex-wrap:wrap}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-r1 > :not(.pkgl-tt){display:none!important}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-r1{padding:0 46px!important}' +
    '#pkgl .pkgl-card .pkgl-embw{display:none!important}' +
    '#pkgl.ds-whole .pkgl-ph .pkgl-sl{position:relative;overflow:hidden}' +
    '#pkgl.ds-whole .pkgl-ph .pkgl-sl::before{content:"";position:absolute;inset:-40px;background:var(--pkgl-pic) center/cover no-repeat;filter:blur(30px) brightness(.72) saturate(1.15);z-index:0}' +
    '#pkgl.ds-whole .pkgl-ph .pkgl-sl img.pkgl-im{position:relative;z-index:1;object-fit:contain!important;object-position:50% 36%!important}' +
    '#pkgl .pkgl-list[data-dsh]::before{content:attr(data-dsh);display:block;padding:24px 20px 6px;font:400 26px/1.05 "Pickathon 2014",sans-serif;text-transform:uppercase;letter-spacing:.01em;color:#F2EDE3}' +
    'html.pkgl-on:not(.pkgl-half) #pkgl .pkgl-hero{height:calc(100svh - 88px)!important;min-height:520px}' +   /* review C3: the schedule heading and the first day line peek under the card */
    'html.pkgl-on:not(.pkgl-half) .pkgl-ser{display:none!important}' +
    'html.pkgl-on .pkgl-card.ds-farm.ds-ffold{position:absolute!important;bottom:auto!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;transform:none!important;transition:none!important;box-sizing:border-box}' +
    '#pkgl .pkgl-card.ds-farm.ds-folding{overflow:hidden}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-embw{display:none!important;flex-wrap:nowrap!important;align-items:center;gap:8px}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-embw .pkgl-pill{flex:0 0 auto;box-shadow:inset 0 0 0 1.5px #F2CF62!important;color:#F2CF62!important}' +
    '#pkgl .pkgl-card.ds-farm .ds-fsel{margin:10px 0 0;font:700 14px/1.2 var(--text,"Bricolage Grotesque");color:#F2CF62;text-transform:uppercase;letter-spacing:.06em}' +
    '#pkgl .pkgl-card.ds-farm .ds-fsel span{margin-left:8px;font-weight:600;color:#C9C2B5;letter-spacing:0;text-transform:none}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-emb{flex:1 1 auto!important;min-width:0!important;display:flex!important;flex-wrap:nowrap!important;gap:8px!important;overflow-x:auto;scrollbar-width:none;margin:0!important;padding:0!important;-webkit-mask:linear-gradient(90deg,#000 88%,transparent);mask:linear-gradient(90deg,#000 88%,transparent)}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-emb::-webkit-scrollbar{display:none}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-emb button{flex:0 0 auto!important;display:inline-flex!important;align-items:center;gap:7px;width:auto!important;min-width:0!important;height:44px!important;padding:0 16px 0 10px!important;border-radius:999px!important;border:1px solid rgba(242,237,227,.22)!important;background:rgba(255,255,255,.06)!important;color:#F2EDE3}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-emb button::after{content:attr(aria-label)!important;position:static!important;inset:auto!important;height:auto!important;border-radius:0!important;font:600 15px/1 var(--text,"Bricolage Grotesque");white-space:nowrap}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-emb button .pkgl-em{flex:0 0 auto;width:24px!important;height:24px!important;margin:0!important}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-emb button[aria-pressed="true"]{background:#F2EDE3!important;color:#2B2628!important;border-color:#F2EDE3!important}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-emb button[aria-pressed="true"] .pkgl-em{background:#2B2628!important}' +
    '#pkgl .pkgl-card.ds-farm .ds-fdays{display:none}' +
    '#pkgl .pkgl-card.ds-farm .pkgl-schrow span{display:none!important}' +
        '#pkgl .pkgl-card.ds-farm.ds-ffold.ds-pin{left:0!important;right:0!important;top:0!important;border-radius:0 0 22px 22px!important;padding:calc(env(safe-area-inset-top,0px) + 16px) 14px 12px!important;background:rgba(36,31,33,.92)!important}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-r1{padding:0 52px}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-hk,.pkgl-card.ds-farm.ds-pin .pkgl-schrow,.pkgl-card.ds-farm.ds-pin .ds-fsel{display:none!important}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-embw{flex-wrap:nowrap!important;margin-top:10px}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-pill{flex:0 0 auto}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .pkgl-emb{flex:1 1 auto!important;min-width:0}' +
    '#pkgl .pkgl-card.ds-farm.ds-pin .ds-fdays{display:flex;gap:6px;margin-top:10px}' +
    '.ds-fdays button{flex:1 1 0;min-height:44px;border-radius:12px;border:1px solid rgba(242,237,227,.18);background:rgba(255,255,255,.04);color:#F2EDE3;font:700 13px/1 var(--text,"Bricolage Grotesque");text-transform:uppercase;letter-spacing:.06em;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}' +
    '.ds-fdays button b{font-size:16px}' +
    '.ds-fdays button.on{border-color:#F2CF62;color:#F2CF62;background:rgba(242,207,98,.12)}' +
    'html.ds-fpin .pkgl-top{z-index:6!important}' +
    'html.ds-fpin .pkgl-top button{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    '}';
  var FM = null;
  /* Farm -405: a class is written only when it changes, so a timer pass at rest touches nothing */
  function dsCls(el, c, on) { if (el && el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); }
  function farm() {
    var g = document.querySelector('.pkgl'), C = g && g.querySelector('.pkgl-card'), sc = g && g.querySelector('.pkgl-sc'), hero = sc && sc.querySelector('.pkgl-hero');
    if (!C || !hero) { if (FM) { FM = null; document.documentElement.classList.remove('ds-fpin'); } return; }
    if (!document.getElementById('ds-farm-css')) { var st = document.createElement('style'); st.id = 'ds-farm-css'; st.textContent = FCSS; document.head.appendChild(st); }
    dsCls(C, 'ds-farm', true);   /* the named neighborhoods and the selection line hold everywhere the card shows */
    var half = document.documentElement.classList.contains('pkgl-half');   /* the map half view keeps its own place: no fold there */
    if (window.__s1Farm) FM = null;
    else if (half) { if (FM && FM.C === C) { C.classList.remove('ds-ffold', 'ds-pin'); farmP(FM, 0); C.style.top = ''; document.documentElement.classList.remove('ds-fpin'); } FM = null; }
    else dsCls(C, 'ds-ffold', true);
    var fresh = !half && (!FM || FM.C !== C);
    var ew = C.querySelector('.pkgl-embw'), emb = ew && ew.querySelector('.pkgl-emb');
    if (ew && emb && !C.querySelector('.ds-fsel')) { var sl = document.createElement('p'); sl.className = 'ds-fsel'; ew.parentNode.insertBefore(sl, ew.nextSibling); }
    var sr = C.querySelector('.pkgl-schrow span'), fs = C.querySelector('.ds-fsel');
    if (fs) { var pr = C.querySelector('.pkgl-emb [aria-pressed="true"]'), k = (sr && sr.textContent || '').trim() + (pr ? '|' + pr.getAttribute('aria-label') : ''), parts = (sr && sr.textContent || '').trim().split(' \u00b7 '); if (pr) parts[0] = pr.getAttribute('aria-label'); if (fs._k !== k) { fs._k = k; fs.textContent = parts[0] || ''; if (parts[1]) { var sp = document.createElement('span'); sp.textContent = parts[1]; fs.appendChild(sp); } } }
    /* Zale 22:33 (R029, redone): the title is the control. The big title is the place ("Paddock", or "The whole farm") with a ▾;
       under it the guide and the count in gold ("Music · 15 sets"). Tapping it opens one sheet: Where (the whole farm or a
       neighborhood) and What (Music, DJs, Art...). The opening card keeps one sideways row of neighborhood names so the farm is
       taught; pinned, the card is just the title line and the days. */
    var tt = C.querySelector('.pkgl-tt'), gt = C.querySelector('.pkgl-tt .ds-gt') || C.querySelector('.ds-gt'), st0 = {};
    try { st0 = window.__pkGlass ? window.__pkGlass.state() : {}; } catch (x) {}
    var pp = C.querySelector('.pkgl-emb [aria-pressed="true"]'), place = pp ? dsPlace(pp.getAttribute('aria-label')) : '';
    /* Zale 22:38 (R031): the title names the filter in words, big: "Paddock music lineup", "Music lineup" for the whole farm;
       the count sits small under it */
    /* a place whose own button isn't in this guide's row (Farmhouse in Food, or "No music at the Market") is still that place, never the guide */
    var lone = !place && st0.mode === 'place' && st0.k ? dsPlace((window.__pkGlass.shown && window.__pkGlass.shown()) || '') : '', noX = lone && C.classList.contains('pkgl-none');
    if (lone) place = lone;
    var gnm = st0.e || ((C.querySelector('.pkgl-pill') || {}).textContent || '').replace(/[\u25be\u25bc]/g, '').trim() || 'Music';
    var gl = { Architecture: ['Art & design', 'art'], Art: ['Art & design', 'art'], Mission: ['The mission', 'mission'], Sustainability: ['Sustainability', 'sustainability'] }[gnm];
    /* Zale Dec 21 13:53 (picked): before anything is picked the card is the guide's opening card, not "Music lineup" */
    var front = st0.mode === 'front' && !st0.e;
    dsCls(C, 'ds-front', !!front);
    if (gt) { var t9 = !front && window.__pkGlass && window.__pkGlass.title && window.__pkGlass.title(); /* the Farm names its own page where place + guide reads wrong: Lush Camp, Shade & sun, Woods drinks */ var want = t9 ? t9 : front ? 'Pickathon Neighborhood Guide' : noX ? place : !place ? ({ Architecture: 'Art', DJs: 'DJ' }[gnm] || gnm) + ' guide' /* Zale Dec 24 21:41: every guide says guide */ : gl ? place + ' ' + gl[1] : place + ' ' + dsGw(gnm) + ' lineup'; if (gt._w !== want || !gt.querySelector('.ds-tlw')) { gt._w = want; var ws = want.split(' '), last = ws.pop(); gt.textContent = ws.length ? ws.join(' ') + ' ' : ''; var lw = document.createElement('span'); lw.className = 'ds-tlw'; lw.textContent = last; gt.appendChild(lw); var tb0 = C.querySelector('.ds-tbtn'); if (tb0) lw.appendChild(tb0); } }
    if (tt && gt && !tt.querySelector('.ds-tbtn')) {
      var tb = document.createElement('button'); tb.type = 'button'; tb.className = 'ds-tbtn'; tb.setAttribute('aria-label', 'Choose a neighborhood and a guide');
      /* Zale 03:18: the chevron didn't read as changeable; the title carries the site's filter control (sliders, like Lineup's) */
      tb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="filter" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 8h8M17 8h3.5M3.5 16H7M12.5 16h8"/><circle cx="14.2" cy="8" r="2.6"/><circle cx="9.8" cy="16" r="2.6"/></g></svg>';
      (gt.querySelector('.ds-tlw') || gt).appendChild(tb);
      var sb = document.createElement('p'); sb.className = 'ds-tsub'; tt.appendChild(sb);
      [tb, gt, sb].forEach(function (el) { el.addEventListener('click', function (e) { e.stopPropagation(); if (window.__s1FarmTap && window.__s1FarmTap()) return; fSheet(true, C); }); });
      window.__s1Pick = function () { fSheet(true, C); };

    }
    var sbl = tt && tt.querySelector('.ds-tsub');
    if (sbl) { var cnt = (((C.querySelector('.pkgl-schrow span') || {}).textContent || '').match(/\d+\s+(sets|acts|events|classes|things)/) || [''])[0]; var gd2 = st0.e || ((C.querySelector('.pkgl-pill') || {}).textContent || '').replace(/[\u25be\u25bc]/g, '').trim(); var kk2 = gd2 + '|' + cnt; kk2 += '|' + place; if (sbl._k !== kk2) { sbl._k = kk2; sbl.textContent = place ? place : 'The whole farm'; if (cnt) { var cs2 = document.createElement('span'); cs2.textContent = cnt; sbl.appendChild(cs2); } } }
    /* Zale 22:55: builds and art are never zoomed in. On the Art, Mission and Sustainability guides a wide photo shows whole, full
       width in the upper hero, over a dimmed, blurred copy of itself */
    var whole = false;   /* Zale 23:22: shown whole looked terrible; photos fill the full height. No zoom is solved by picking pulled-back photos, not by shrinking them */
    dsCls(g, 'ds-whole', whole);
    if (whole) [].forEach.call(g.querySelectorAll('.pkgl-ph .pkgl-sl'), function (sl) { var im = sl.querySelector('img.pkgl-im'); var u = im && (im.currentSrc || im.src); if (u && sl._u !== u) { sl._u = u; sl.style.setProperty('--pkgl-pic', 'url("' + u + '")'); } });
    var lst = g.querySelector('.pkgl-list'), pr2 = C.querySelector('.pkgl-emb [aria-pressed="true"]'), gd = ((C.querySelector('.pkgl-pill') || {}).textContent || '').replace(/[\u25be\u25bc]/g, '').trim();
    /* the list header says what the list is; an empty list (no schedule for this guide or place) shows nothing, never "Nothing on ... yet" */
    if (lst) { var gw = gl ? '' : dsGw(gnm) + ' ', hh = (pr2 ? dsPlace(pr2.getAttribute('aria-label')) + ' ' + gw : (gl ? gl[0] : gnm) + ' ') + 'schedule'; if (gl) hh = (pr2 ? dsPlace(pr2.getAttribute('aria-label')) + ' ' : '') + gl[0];
      if (lst.getAttribute('data-dsh') !== hh) lst.setAttribute('data-dsh', hh);
      var emp = /^\s*Nothing on /i.test(lst.textContent || ''); dsCls(lst, 'ds-lempty', emp); dsCls(g, 'ds-noList', emp); }
    var real = g.querySelector('.pkgl-ser .pkgl-cdays'), dd = C.querySelector('.ds-fdays');
    if (real && !dd) {
      dd = document.createElement('div'); dd.className = 'ds-fdays'; dd.setAttribute('role', 'tablist'); dd.setAttribute('aria-label', 'Days');
      dd.addEventListener('click', function (e) { var b = e.target.closest('button[data-d]'); if (!b) return; e.stopPropagation(); var r = g.querySelector('.pkgl-ser .pkgl-dd[data-gldj="' + b.dataset.d + '"]'); if (r) r.click(); });
      C.appendChild(dd);
    }
    if (real && dd) {
      var key = real.innerHTML; if (dd._k !== key) { dd._k = key; dd.innerHTML = '';
        [].forEach.call(real.querySelectorAll('.pkgl-dd'), function (r) { var b = document.createElement('button'); b.type = 'button'; b.dataset.d = r.dataset.gldj; b.className = r.classList.contains('on') ? 'on' : ''; b.setAttribute('aria-selected', r.classList.contains('on') ? 'true' : 'false'); b.innerHTML = '<i style="font-style:normal">' + (r.querySelector('i') || {}).textContent + '</i><b>' + (r.querySelector('b') || {}).textContent + '</b>'; dd.appendChild(b); }); }
    }
    if (window.__s1Farm) { window.__s1Farm(g, C, sc, hero, front); return; }   /* one lock (0016) */
    if (half) return;
    if (fresh) { FM = { g: g, C: C, sc: sc, hero: hero }; farmMeasure(); }
    else if (!C.classList.contains('ds-pin') && FM.p0 && C.offsetHeight) {   /* re-measure at rest, but only when what the card holds or its width changed (Farm -405) */
      var mk = (C.textContent || '').length + '|' + C.offsetWidth + '|' + innerWidth + '|' + innerHeight + '|' + (document.fonts ? document.fonts.status : '');
      if (FM._mk !== mk) { FM._mk = mk; farmMeasure(); }
    }
    farmFold();
  }
  /* the Where / What sheet opened from the Farm card's title */
  var FS = null;
  function fSheet(on, C) {
    if (!FS) {
      var st = document.createElement('style'); st.textContent = '.ds-fs-dim{position:fixed;inset:0;z-index:2147483590;background:rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .26s ease}.ds-fs-dim.on{opacity:1;pointer-events:auto}' +
        '.ds-fs{position:fixed;left:0;right:0;bottom:0;z-index:2147483591;max-height:86svh;overflow-y:auto;padding:14px 18px calc(24px + env(safe-area-inset-bottom,0px));border-radius:26px 26px 0 0;background:#2B2628;color:#F2EDE3;box-shadow:0 -14px 36px rgba(0,0,0,.5);transform:translateY(105%);transition:transform .3s cubic-bezier(.2,.8,.25,1);font-family:var(--ds-font,"Bricolage Grotesque"),sans-serif}.ds-fs.on{transform:none}' +
        '.ds-fs .hd{width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72));margin:0 auto 10px}.ds-fs h4{margin:16px 0 10px;font:800 12px/1 inherit;letter-spacing:.14em;text-transform:uppercase;color:#C9C2B5}' +
        '.ds-fs .ch{display:flex;flex-wrap:wrap;gap:8px}.ds-fs .ch button{min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid #4a4244;background:none;color:#F2EDE3;font:700 15px/1 inherit;cursor:pointer}.ds-fs .ch button.on{background:#F2CF62;border-color:#F2CF62;color:#1E1A1C}' +
        '.ds-fs .go{display:block;width:100%;margin-top:20px;min-height:52px;border:0;border-radius:999px;background:#F2CF62;color:#1E1A1C;font:800 16px/1 inherit;cursor:pointer}';
      document.head.appendChild(st);
      var dim = document.createElement('div'); dim.className = 'ds-fs-dim';
      FS = document.createElement('section'); FS.className = 'ds-fs'; FS.setAttribute('aria-label', 'Choose where and what');
      FS.innerHTML = '<div class="hd"></div><h4>Where</h4><div class="ch w"></div><h4>What</h4><div class="ch x"></div><button type="button" class="go"></button>';
      document.body.appendChild(dim); document.body.appendChild(FS); FS._dim = dim;
      dim.onclick = function () { fSheet(false); };
      FS.querySelector('.go').onclick = function () { fSheet(false); };
    }
    if (!on) { FS.classList.remove('on'); FS._dim.classList.remove('on'); return; }
    FS._C = C; fFill(); FS._dim.classList.add('on'); void FS.offsetWidth; FS.classList.add('on');
  }
  window.addEventListener('hashchange', function () { try { if (FS && FS.classList.contains('on')) fSheet(false); } catch (x) {} });   /* the Farm picker never follows you to another page */
  window.__dsPlace = dsPlace; window.__dsFarm = function () { try { farm(); } catch (x) {} };
  function dsPlace(n) { return n === 'Lucky' ? 'Lucky Barn' : n; }
  function dsGw(g) { return g === 'DJs' ? 'DJ' : String(g).toLowerCase(); }
  function fFill() {
    var C = document.querySelector('#pkgl .pkgl-card') || FS._C; if (!C) return; FS._C = C;
    var st = {}; try { st = window.__pkGlass.state(); } catch (x) {}
    /* Zale 22:56: the lists never rebuild under the finger (no jump): same items, only the picked mark moves.
       What shows only the guides that this place has; Where shows only the places that this guide has (Farm's own list) */
    var w = FS.querySelector('.w'), x = FS.querySelector('.x'), W = [], X = [];
    var pressed = C.querySelector('.pkgl-emb [aria-pressed="true"]');
    W.push(['The whole farm', !pressed, function () { try { window.__pkGlass.xp(st.e); } catch (e) {} }]);
    [].forEach.call(C.querySelectorAll('.pkgl-emb button[aria-label]'), function (r) { var lb = r.getAttribute('aria-label'); W.push([lb === 'Lucky' ? 'Lucky Barn' : lb, r.getAttribute('aria-pressed') === 'true', function () { if (r.getAttribute('aria-pressed') !== 'true') r.click(); }]); });
    [].forEach.call(C.querySelectorAll('.pkgl-xpk button'), function (r) { if (pressed && r.classList.contains('pkgl-off')) return; var lb = r.textContent.trim(); X.push([lb, lb === st.e, function () { if (lb !== st.e) r.click(); }]); });
    var put = function (box, L) {
      var sig = L.map(function (i) { return i[0]; }).join('|');
      if (box._sig !== sig) { box._sig = sig; box.textContent = ''; L.forEach(function () { var b = document.createElement('button'); b.type = 'button'; box.appendChild(b); }); }
      L.forEach(function (i, k) { var b = box.children[k]; b.textContent = i[0]; b.classList.toggle('on', !!i[1]); b.onclick = function () { i[2](); setTimeout(fFill, 450); }; });
    };
    var sc = FS.scrollTop; put(w, W); put(x, X); FS.scrollTop = sc;
    var cnt = (((C.querySelector('.pkgl-schrow span') || {}).textContent || '').match(/\d+\s+(sets|acts|events|classes|things)/) || [''])[0];
    FS.querySelector('.go').textContent = cnt ? 'Show ' + cnt : 'Done';
  }
  function farmP(f, p, force) {   /* one step of the fold: hook, selection and schedule row tuck away, the days row opens, the card widens */
    var C = f.C;
    /* Farm -405 (Zale's redraw hunt): write the fold's styles only when the step changes */
    if (!force && f._lp === p) return; f._lp = p;
    (f.K || []).forEach(function (k) { if (!k.el) return; k.el.style.overflow = 'hidden'; k.el.style.maxHeight = p > 0 ? (k.h * (1 - p)).toFixed(1) + 'px' : ''; k.el.style.opacity = p > 0 ? String(Math.max(0, 1 - p * 1.6)) : ''; k.el.style.marginTop = p > 0 ? (k.m * (1 - p)).toFixed(1) + 'px' : ''; });
    var d = C.querySelector('.ds-fdays'); if (d) { d.style.display = p > 0 ? 'flex' : ''; d.style.overflow = 'hidden'; d.style.maxHeight = p > 0 ? (54 * p).toFixed(1) + 'px' : ''; d.style.marginTop = p > 0 ? (10 * p).toFixed(1) + 'px' : ''; d.style.opacity = p > 0 ? String(Math.max(0, p * 1.6 - .6)) : ''; }
    C.style.left = p > 0 ? (f.l0 * (1 - p)).toFixed(1) + 'px' : ''; C.style.right = p > 0 ? (f.r0 * (1 - p)).toFixed(1) + 'px' : '';
    var rr = p > 0 ? (22 * (1 - p)).toFixed(1) + 'px' : ''; C.style.borderTopLeftRadius = rr; C.style.borderTopRightRadius = rr;
    var r1 = C.querySelector('.pkgl-r1'); if (r1) { r1.style.paddingLeft = p > 0 ? (52 * p).toFixed(1) + 'px' : ''; r1.style.paddingRight = p > 0 ? (66 * p).toFixed(1) + 'px' : ''; }   /* Zale 03:03: the pinned title and its ring stay clear of the share button */
    C.style.paddingTop = p > 0 ? (f.pt0 + (16 - f.pt0) * p).toFixed(1) + 'px' : '';
  }
  function farmMeasure() {
    var f = FM; if (!f) return; var C = f.C;
    C.classList.remove('ds-pin'); C.style.top = ''; farmP(f, 0, 1);
    var cs = getComputedStyle(C); f.l0 = parseFloat(cs.left) || 12; f.r0 = parseFloat(cs.right) || 12; f.pt0 = parseFloat(cs.paddingTop) || 14;
    f.K = [C.querySelector('.pkgl-hk'), C.querySelector('.ds-fsel'), C.querySelector('.pkgl-schrow')].map(function (el) { return { el: el, h: el ? el.offsetHeight : 0, m: el ? parseFloat(getComputedStyle(el).marginTop) || 0 : 0 }; });
    farmP(f, 1, 1); f.hb = C.offsetHeight; farmP(f, 0, 1);
  }
  function farmFold() {
    var f = FM; if (!f || !f.C.isConnected) return;
    var C = f.C, listTop = f.hero.getBoundingClientRect().bottom, span = 240;
    var p = Math.max(0, Math.min(1, (f.hb + 12 + span - listTop) / span));
    var pin = listTop <= f.hb + 0.5;
    if (C.classList.contains('ds-pin') !== pin) C.classList.toggle('ds-pin', pin);
    if (document.documentElement.classList.contains('ds-fpin') !== pin) __dsT(document.documentElement, 'ds-fpin', pin);
    f.p0 = p === 0;
    if (pin) { farmP(f, 0); if (C.style.top) C.style.top = ''; return; }
    farmP(f, p);
    var tp = Math.round(listTop - C.offsetHeight - 12 * (1 - p)) + 'px'; if (C.style.top !== tp) C.style.top = tp;
  }
  var raf = 0;
  function onScroll() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; fold(); farmFold(); }); }
  document.addEventListener('scroll', onScroll, true);
  addEventListener('resize', function () { F.forEach(align); fold(); if (FM) { farmMeasure(); farmFold(); } });
  setInterval(function () { run(); farm(); }, 400);
  /* L&W -431 (Zale 17:30, the Lineup jerk): set the fold up in the same frame the page's entry card first draws, not up to 400 ms later.
     A watcher on the page (and inside Lineup & Watch's shadow root) runs the setup before the browser paints new entry markup */
  (function () {
    var pend = 0, seen = [];
    var hit = function (L) {
      for (var k = 0; k < L.length; k++) {
        var a = L[k].addedNodes; for (var j = 0; j < a.length; j++) { var n = a[j]; if (n.nodeType !== 1) continue;
          /* Dec 24 (Site QA -12, the cover jumps as it opens): the page adds its title card (.gl-card, .ds-gcard) and its bill (.gl-nm) a step after the
             cover itself, so those count too; and the cover template (0018) draws its caption block and bill in the same frame */
          if (n.matches && n.matches('.lub,.ss-op,.lx-host,.sx-gl,.gl-card,.ds-gcard,.gl-nm') || (n.querySelector && n.querySelector('.lub,.ss-op.gl,.lx-host,.sx-gl,.gl-card,.ds-gcard'))) return true; }
      }
      return false;
    };
    var go = function (L) { if (pend || !hit(L)) return; pend = 1; try { watchHosts(); run(); if (window.__cvPass) window.__cvPass(); } catch (x) {} pend = 0; };
    var mo = new MutationObserver(go);
    /* Dec 24: a page drawn inside a frame (the app renders in its own animation-frame step, after ours) was still painted once before the setup. A size
       watcher on each Lineup & Watch root fires after layout and before paint in that same frame, so the setup lands before anything is shown. */
    var ro = window.ResizeObserver ? new ResizeObserver(function () { if (pend) return; pend = 1; try { watchHosts(); run(); if (window.__cvPass) window.__cvPass(); } catch (x) {} pend = 0; }) : null;
    var watchHosts = function () { document.querySelectorAll('.lx-host').forEach(function (h) { var R = h.shadowRoot; if (ro && !h._s1ro) { h._s1ro = 1; ro.observe(h); } if (R && seen.indexOf(R) < 0) { seen.push(R); mo.observe(R, { childList: true, subtree: true }); } }); };
    try { mo.observe(document.body || document.documentElement, { childList: true, subtree: true }); watchHosts(); } catch (x) {}
    /* A page that is already in the document is shown by a route change, which adds no nodes, so the watcher above never sees it and the cover waited for
       the 400 ms tick: its title card was drawn at the top, then jumped to its place (Site QA -12). For half a second after a route change, or a tap that
       may cause one, the setup runs every frame, so the first frame the page shows is already laid out. */
    /* It stops early: six frames after every cover on screen is locked, or after 20 frames on a page that has no Lineup & Watch root on screen; a page
       that is still being fetched gets up to 2.5 seconds. */
    var bn = 0, br = 0, bk = 0, bf = 0, covers = function () { var st = 0, hs = document.querySelectorAll('.lx-host'), i, j; for (i = 0; i < hs.length; i++) { var R = hs[i].shadowRoot; if (!R || !hs[i].getClientRects().length) continue; st = Math.max(st, 1); var o = R.querySelectorAll('.ss-op.gl,.sx-gl'); for (j = 0; j < o.length; j++) if (o[j].offsetHeight) { if (!/\b(s1op|d1op)\b/.test(o[j].className)) return 2; st = 3; } } return st; };   /* 0 no root, 1 root but no cover yet, 2 a cover not locked, 3 all locked */
    var burst = function () { bn = 150; bk = 0; bf = 0; if (br) return; var step = function () { br = 0; try { watchHosts(); run(); if (window.__cvPass) window.__cvPass(); } catch (x) {} var c = covers(); bf++; bk = c === 3 ? bk + 1 : 0; if (bk >= 6 || (c === 0 && bf >= 20)) bn = 0; if (--bn > 0) br = requestAnimationFrame(step); }; br = requestAnimationFrame(step); };
    addEventListener('hashchange', burst); addEventListener('popstate', burst); document.addEventListener('click', burst, true);
    /* a route change made in script (the app's own go) starts the same half second, before the page is shown */
    var wrap = function () { var A = window.__app; if (!A || typeof A.go !== 'function' || A.go._s1b) return; var g0 = A.go; A.go = function () { burst(); try { run(); } catch (x) {} var r = g0.apply(this, arguments); try { watchHosts(); run(); if (window.__cvPass) window.__cvPass(); } catch (x) {} return r; }; A.go._s1b = 1; };
    wrap(); setInterval(wrap, 1500);
  })();

  /* Farm one glass unit (Zale Dec 21 12:14-12:26, mock farm_one_glass_unit_dec21_draft3; Design: Sitewide Rules builds it, the Farm
     only provides its card). While something plays on the phone Farm:
     - half view: the place card carries a handle and the player row lives inside the same glass at its bottom, under a hairline;
     - full page: the player is the same glass bar at the bottom;
     - pulled all the way down: the card folds to its title row resting on the player; pull up (or tap) to bring it back.
     Music never switches by itself: moving to another neighborhood changes the card only; the row keeps naming its own list. */
  (function () {
    var H = document.documentElement;
    var st = document.createElement('style'); st.id = 'ds-unit-css';
    var D = '.pk-vo.pk-vo-ph.pk-gb.pk-vo-dock:not(#pkz#pkz#pkz#pkz)';
    st.textContent = '@media (max-width:899px){' +
      /* the handle shows on every half card, playing or not: it says "pull me up" */
      /* Zale Dec 21 13:24: the band and year at the top label the photo; once the map shows (half or folded) the photo is gone, so its label and dots go too */
      /* the photo label never runs under the top discs (Back left; share and ticket right) */
      '#pkgl .pkgl-cap{left:64px!important;right:116px!important;width:auto!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      'html.pkgl-half #pkgl .pkgl-cap,html.pkgl-half #pkgl .pkgl-dots{opacity:0!important;visibility:hidden!important;transition:opacity .2s ease}' +
      'html.pkgl-half #pkgl .pkgl-card::after{content:"";position:absolute;top:7px;left:50%;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72));pointer-events:none}' +
      'html.ds-unit.pkgl-half #pkgl .pkgl-card{top:auto!important;bottom:8px!important;padding-bottom:98px!important}' +
      'html.ds-unit.ds-ufold #pkgl#pkgl .pkgl-card.pkgl-card>:not(.pkgl-r1){display:none!important}' +
      'html.ds-unit.ds-ufold #pkgl .pkgl-card{padding-top:20px!important}' +
      /* the row: inside the card's glass, no box of its own */
      'html.ds-unit.pkgl-half ' + D + '{left:12px!important;right:13px!important;bottom:8px!important;width:auto!important;height:86px!important;background:transparent!important;box-shadow:none!important;border-radius:0 0 26px 26px!important;border-top:1px solid rgba(242,237,227,.16)!important;overflow:hidden!important}' +
      'html.ds-unit.pkgl-half ' + D + ' .pk-gbm .mh{display:none!important}' +
      /* a smaller picture, so the list name and the band fit beside it */
      'html.ds-unit ' + D + ' .pk-vo-fr{left:12px!important;top:20px!important;width:62px!important;height:44px!important;border-radius:9px!important}' +
      'html.ds-unit ' + D + ' .pk-gbm.pk-gbm{left:84px!important;padding-left:0!important}html.ds-unit ' + D + ' .pk-gbm .pp{margin-left:4px!important}' +
      'html.ds-unit ' + D + ' .pk-vo-cov .pk-vo-covp{display:none!important}' +
      'html.ds-unit ' + D + ' .pk-gbm .ds-gk{gap:6px}html.ds-unit ' + D + ' .pk-gbm .ds-gk svg{display:none}html.ds-unit ' + D + ' .pk-gbm .ds-gk .ds-ul{flex:0 1 auto;letter-spacing:.05em}html.ds-unit ' + D + ' .pk-gbm .ds-gk .mk:not(#pkz#pkz){flex:none;text-transform:none!important;letter-spacing:0!important;color:#C9C2B5!important;font-weight:600!important}' +
      /* the full page: the same glass, as a bar */
      'html.ds-unit:not(.pkgl-half) ' + D + '{left:8px!important;right:8px!important;bottom:8px!important;width:auto!important;border-radius:24px!important;background:rgba(36,31,33,.55)!important;-webkit-backdrop-filter:blur(28px) saturate(1.7);backdrop-filter:blur(28px) saturate(1.7);box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 0 0 1px rgba(242,237,227,.14)!important;overflow:hidden!important}' +
      /* the list name leads the row's small line: gold caps, then the count */
      '.pk-gbm .ds-gk .ds-ul{font:800 11px/1 var(--ds-font,"Bricolage Grotesque"),sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#F2CF62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}' +
      '.pk-gbm .ds-gk .ds-ul:empty{display:none}html:not(.pkgl-on) .pk-gbm .ds-gk .ds-ul{display:none}' +
      '}';
    document.head.appendChild(st);
    setInterval(function () {
      var dock = document.querySelector('.pk-vo.pk-gb.pk-vo-dock');
      var on = !window.__s1Farm && innerWidth < 900 && H.classList.contains('pkgl-on') && !!dock && !!document.querySelector('#pkgl .pkgl-card');
      __dsT(H, 'ds-unit', on);
      if ((!on || !H.classList.contains('pkgl-half')) && H.classList.contains('ds-ufold')) H.classList.remove('ds-ufold');
    }, 250);
    /* pulling the half card down folds it onto the player; pulling up (or a tap) brings it back to half, not to the full page */
    var y0 = null, onCard = false;
    addEventListener('touchstart', function (e) {
      if (!H.classList.contains('ds-unit') || !H.classList.contains('pkgl-half')) { y0 = null; return; }
      var c = e.target.closest && e.target.closest('#pkgl .pkgl-card'); onCard = !!c;
      y0 = c ? e.touches[0].clientY : null;
    }, { capture: true, passive: true });
    addEventListener('touchend', function (e) {
      if (y0 == null) return;
      var dy = e.changedTouches[0].clientY - y0; y0 = null;
      if (H.classList.contains('ds-ufold')) {
        if (dy < -40 || Math.abs(dy) < 8) { H.classList.remove('ds-ufold'); e.stopPropagation(); }
        return;
      }
      if (dy > 60 && onCard && !(e.target.closest && e.target.closest('.pkgl-embw,.pkgl-emb'))) { H.classList.add('ds-ufold'); e.stopPropagation(); }
    }, { capture: true, passive: true });
  })();
})();
