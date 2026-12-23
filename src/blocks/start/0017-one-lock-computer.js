/* ONE LOCK, COMPUTER (Zale Dec 22 18:38 "Yes" to the four computer pictures, work/design_studio/computer_1..4_dec22_draft1.png).
   Every series (2027 Lineup, past summers, every Watch series, Discoveries, Legends, Deep cuts) at 900 wide and up:
   - opens on an edge-to-edge photo with the same glass panel at lower left: mark, title, one gold line, the words, the page's own choices;
   - as the page scrolls the panel rides up; its title stops under the site header in one slim row and everything else slides behind it;
     the choices come in at the right end of that row as the panel's own tuck away. Nothing changes size, nothing snaps, no handles.
   0014 finds the pieces and hands them over: __s1Desk(op, C, B, lu). C = the panel, B = the page's own bar (it becomes the row), lu = the list. */
(function () {
  if (!window.__S1) return;
  var MQ = matchMedia('(min-width:900px)'), H = document.documentElement, ROW = 72, PT = 18, TT = 40;
  var CSS = '@media (min-width:900px){' +
    '.d1op:not(#z#z#z){position:relative!important;left:auto!important;width:var(--d1w,100vw)!important;max-width:none!important;margin:0 calc((100% - var(--d1w,100vw))/2)!important;height:calc(100svh - var(--d1h,89px) - 104px - var(--d1b,0px))!important;min-height:480px!important;max-height:none!important;aspect-ratio:auto!important;overflow:hidden!important;overflow-anchor:none;border-radius:0!important;background:#0e0c0c}' +
    '.d1op .ss-ph:not(#z#z){top:0!important;height:100%!important}' +
    '.d1op .ss-l:not(#z#z),.d1op .ss-ring:not(#z#z),.d1op .gl-nm:not(#z#z),.d1op .gl-dots,.d1op .gl-lr:not(#z#z),.d1op .sx-gllr:not(#z#z),.d1op .sx-glx,.d1op .sx-glsh{display:none!important}' +
    '.d1op .gl-scrim,.d1op .sx-glsc{display:none!important}' +
    '.d1op .gl-pv{position:absolute;inset:0;z-index:1;width:100%;height:100%;object-fit:cover;background:#000}.d1op .gl-pv[hidden]{display:none}' +
    '.d1op .ss-fd:not(#z),.d1op .sx-glfd:not(#z){position:absolute!important;inset:0!important;height:auto!important;z-index:1;pointer-events:none;background:linear-gradient(90deg,rgba(10,8,9,.5),rgba(10,8,9,0) 46%),linear-gradient(180deg,rgba(10,8,9,0) 52%,rgba(10,8,9,.5))!important}' +
    /* the names, top right (2027 and past summers) */
    '.d1op .ss-r:not(#z#z){left:auto!important;right:var(--d1g,64px)!important;top:clamp(28px,6vh,64px)!important;bottom:auto!important;transform:none!important;z-index:3}' +
    '.d1op .ss-r .ssn:not(#z#z){font-family:var(--display,"Pickathon 2014"),sans-serif!important;font-weight:400!important;letter-spacing:.03em!important;text-shadow:0 1px 10px rgba(0,0,0,.65)}' +
    /* who is in the photo, with the play ring beside the name */
    '.d1op .gl-on:not(#z#z),.d1op .sx-glon:not(#z#z){position:absolute!important;left:var(--d1g,64px)!important;right:auto!important;max-width:min(560px,46vw);bottom:var(--d1c,300px)!important;z-index:5;display:flex!important;align-items:center;gap:18px;opacity:1!important;transform:none!important;pointer-events:auto!important}' +
    '.d1op .gl-pf:not(#z#z):not([hidden]),.d1op .sx-glpf:not(#z#z){display:flex!important;flex:0 1 auto!important;flex-direction:column;gap:6px;margin:0!important;min-width:0;white-space:normal;text-shadow:0 1px 12px rgba(0,0,0,.7)}' +
    '.d1op .gl-pf:not(#z#z) b,.d1op .sx-glpf:not(#z#z) b{font:400 30px/1.04 var(--display,"Pickathon 2014",sans-serif)!important;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}' +
    '.d1op .gl-pf:not(#z#z) small,.d1op .sx-glpf:not(#z#z) small{font:600 16px/1.25 var(--text,"Bricolage Grotesque",sans-serif)!important;color:rgba(242,237,227,.94)}' +
    '.d1op .gl-on .gl-p:not(#z#z):not([hidden]),.d1op .sx-glon .sx-glgo:not(#z#z){flex:none;display:grid!important;place-items:center;width:64px!important;height:64px!important;margin:0!important;padding:0!important;border-radius:50%!important;cursor:pointer}' +
    '.d1op .gl-on .gl-p svg,.d1op .sx-glon .sx-glgo svg{width:28px;height:28px;margin-left:3px}' +
    /* the panel */
    '.d1c:not(#z#z#z){position:absolute!important;left:calc(var(--d1g,64px) - 20px)!important;right:auto!important;top:auto!important;bottom:36px!important;width:min(480px,46vw)!important;height:auto!important;box-sizing:border-box;z-index:6!important;display:block!important;margin:0!important;padding:' + PT + 'px 20px 20px!important;border-radius:26px!important;opacity:1!important;transform:none!important;visibility:visible!important;pointer-events:auto!important;overflow:visible!important;transition:none!important;text-align:left}' +
    '.d1c>.ds-grow:not(#z#z){display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:14px!important;height:' + TT + 'px;margin:0!important;padding:0!important;text-align:left}' +
    '.d1c .ds-glogo:not(#z#z),.d1c .sx-gllogo:not(#z#z),.d1b .ds-glogo:not(#z#z),.d1b .sx-gllogo:not(#z#z){flex:0 0 40px!important;width:40px!important;height:40px!important;border-radius:10px!important;margin:0!important;display:grid;place-items:center;overflow:hidden;background:#F2EDE3}' +
    '.d1c .ds-glogo img:not(#z),.d1b .ds-glogo img:not(#z){width:100%!important;height:100%!important;object-fit:contain;border-radius:0!important}.d1c .ds-glogo.is-full img:not(#z),.d1b .ds-glogo.is-full img:not(#z){object-fit:cover}' +
    '.d1b .sx-gllogo i{display:block;width:82%;height:82%;background:#2B2628;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}' +
    '.d1c .ds-gttl:not(#z#z){flex:1 1 auto!important;min-width:0;width:auto!important;margin:0!important}' +
    '.d1c .ds-gt:not(#z#z#z),.d1b .lub-ser:not(#z#z#z),.d1b .ds-wser:not(#z#z#z){margin:0!important;font:400 var(--d1tf,24px)/1.1 var(--display,"Pickathon 2014",sans-serif)!important;letter-spacing:.02em!important;text-transform:uppercase;color:#F2EDE3;white-space:nowrap!important;overflow:visible!important;text-indent:0!important;animation:none!important;-webkit-mask:none!important;mask:none!important}' +
    '.d1k:not(#z){display:block!important;margin:12px 0 0!important;font:600 15px/1.25 var(--text,"Bricolage Grotesque",sans-serif);color:#C9C2B5}.d1k b{font-weight:800;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62}' +
    '.d1c .gl-sh:not(#z#z#z):not([hidden]),.d1c .sx-glpl:not(#z#z#z){display:inline!important;margin:0!important;max-height:none!important;text-align:left;font:500 16px/1.5 var(--text,"Bricolage Grotesque",sans-serif)!important;color:rgba(242,237,227,.94)}' +
    '.phone.d1ph:not(#z#z){overflow:visible!important}' +
    '.d1w{margin:8px 0 0}.d1m:not(#z#z#z){display:inline;padding:6px 0;margin-left:8px;border:0;background:none;font:700 16px/1.5 var(--text,"Bricolage Grotesque",sans-serif);color:#F2CF62;cursor:pointer}' +
    '.d1sh{flex:none;width:44px;height:44px;margin:0 -10px 0 0;display:grid;place-items:center;padding:0;border:0;background:none;color:#F2EDE3;cursor:pointer}' +
    /* the choices: one row, the same in the panel and in the locked row */
    '.d1r{display:flex;align-items:center;gap:12px;margin:16px 0 0;min-width:0}.d1r[hidden]{display:none}' +
    '.d1r .lub-sw:not(#z#z),.d1b .lub-sw:not(#z#z){flex:1 1 auto!important;max-width:none;width:auto;height:46px;box-sizing:border-box}' +
    '.d1b .lub-sw:not(#z#z){flex:0 1 320px!important}' +
    '.d1r .lub-f:not(#z#z),.d1b .lub-f:not(#z#z){flex:none;margin:0!important;position:relative}.d1r .d1f:not(#z){flex:1;height:46px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;border:1px solid rgba(242,237,227,.3);border-radius:23px;background:none;font:700 15px/1 var(--text,"Bricolage Grotesque",sans-serif);color:#F2EDE3;cursor:pointer}' +
    '.d1n0 .lub-n{display:none!important}.d1n0.lub-f:not(#z){color:#F2CF62}' +
    '.d1r .sx-chips:not(#z#z),.d1b .ds-wch:not(#z#z){display:flex!important;flex:1 1 auto!important;flex-wrap:nowrap!important;gap:8px!important;min-width:0;margin:0!important;padding:0!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,#000 calc(100% - 36px),transparent);mask:linear-gradient(90deg,#000 calc(100% - 36px),transparent)}' +
    '.d1r .sx-chips:not(#z#z){margin-right:-20px!important;padding-right:20px!important}' +
    '.sx-chips.d1fit:not(#z#z#z){-webkit-mask:none!important;mask:none!important}' +
    '.d1r .sx-chips::-webkit-scrollbar,.d1b .ds-wch::-webkit-scrollbar{display:none}.d1r .sx-chip:not(#z),.d1b .sx-chip:not(#z){flex:0 0 auto;min-height:44px}' +
    '.d1r .lub-sw:not(#z#z){position:relative;display:flex!important;padding:0!important;border:1px solid rgba(242,237,227,.3)!important;border-radius:23px!important;background:none!important;overflow:hidden}.d1r .lub-sw .lub-pl{display:none!important}' +
    '.d1r .lub-sw button:not(#z#z#z){flex:1 1 0!important;width:auto!important;min-width:0;height:44px!important;margin:0!important;padding:0 12px!important;display:flex!important;align-items:center;justify-content:center;gap:8px;border:0!important;border-radius:22px!important;background:none!important;color:#CFC9BC!important;font:800 13px/1 var(--text,"Bricolage Grotesque",sans-serif)!important;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}' +
    '.d1r .lub-sw button.on:not(#z#z#z){background:#F2CF62!important;color:#2B2628!important}.d1r .lub-sw button span:not(#z#z){display:inline!important}.d1r .lub-sw button svg{flex:none;width:17px;height:17px}' +
    '.d1r .d1f:not(#z) span{white-space:nowrap}.d1r .d1f:not(#z) svg{flex:none;width:22px!important;height:22px!important;fill:none;stroke:#F2CF62;stroke-width:2;stroke-linecap:round}' +
    '.d1op:not(#z)::after{content:none!important}' +
    '.d1lu .ss-c .ss-cx b:not(#z#z){font-size:18px!important;line-height:1.08!important}.d1lu .ss-c .ss-cg:not(#z#z),.d1lu .ss-c .ss-cx>span:not(#z#z){font-size:14px!important}' +
    '.d1lu .sx-hook:not(#z#z){margin:0 0 24px!important;max-width:820px}.d1lu .sx-hook .sx-hk:not(#z#z#z){font:500 16px/1.5 var(--text,"Bricolage Grotesque",sans-serif)!important}' +
    /* the locked row */
    '.d1b:not(#z#z#z){position:sticky!important;top:var(--d1h,89px)!important;z-index:23!important;display:grid!important;grid-template-columns:minmax(0,auto) minmax(0,1fr);column-gap:32px;align-items:center;box-sizing:border-box;width:var(--d1w,100vw)!important;max-width:none!important;' +
      'margin:var(--d1t,-300px) calc((100% - var(--d1w,100vw))/2) calc(var(--d1t,-300px)*-1 - ' + ROW + 'px)!important;padding:0 var(--d1g,64px)!important;min-height:' + ROW + 'px;background:none!important;box-shadow:none!important;border:0!important;border-radius:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;opacity:1!important;visibility:hidden;pointer-events:none;transition:none!important}' +
    '.d1b.d1on:not(#z#z#z){visibility:visible;pointer-events:auto}' +
    '.d1b:not(#z#z#z)::before{content:"";position:absolute;inset:0;z-index:-1;height:auto;background:var(--d1bg,#2B2628);box-shadow:0 1px 0 rgba(255,255,255,.1),0 14px 26px -12px rgba(0,0,0,.55);opacity:0;transition:opacity .16s linear}.d1b:not(#z#z#z)::after{content:none!important}' +
    '.d1b.d1on:not(#z#z#z)::before{opacity:1}' +
    '.d1b .lub2:not(#z#z),.d1b .ds-wr1:not(#z#z){order:0;grid-column:1;grid-row:1;display:flex!important;align-items:center!important;justify-content:flex-start!important;height:' + ROW + 'px;min-height:0;margin:0!important;padding:0!important;gap:14px!important;min-width:0}' +
    '.d1b .lub-fy:not(#z#z){display:flex!important;align-items:center;gap:14px!important;min-width:0}' +
    '.d1b .lub-tw:not(#z#z),.d1b .lub-c:not(#z#z),.d1b>.lub-sel:not(#z#z),.d1b .lub1>.lub-sel:not(#z#z),.d1b>.ds-wsel:not(#z#z),.d1b>.lub-pr:not(#z#z),.d1b .lub-y:not(#z#z){display:none!important}' +
    '.d1b .lub1:not(#z#z),.d1b .ds-wch:not(#z#z){order:0;grid-column:2;grid-row:1;justify-self:end;max-width:100%;margin:0!important}' +
    '.d1b .lub1:not(#z#z){display:flex!important;width:100%;justify-content:flex-end;align-items:center;gap:12px;height:' + ROW + 'px}' +
    '.d1b .lub1:not(#z#z),.d1b .ds-wch:not(#z#z){opacity:0;translate:0 10px;pointer-events:none;transition:opacity .2s ease,translate .2s ease}' +
    '.d1b.d1ch .lub1:not(#z#z),.d1b.d1ch .ds-wch:not(#z#z){opacity:1;translate:0 0;pointer-events:auto}' +
    '.d1b .sgb:not(#z#z):not([hidden]){grid-column:1/-1;grid-row:2;margin:0!important;width:100%!important;min-width:0}' +
    '.d1b .sgb .pkpl-sgrw:not(#z#z){padding-left:var(--sgcol,96px)!important;box-sizing:border-box}' +
    /* 2027 schedule: the days. Room beside the title: in the same row; narrower: their own line */
    '.d1b .sgb .pkpl-gsbd:not(#z#z#z){display:grid!important;grid-template-columns:repeat(4,minmax(0,112px))!important;gap:8px!important;max-width:none!important;padding:0 0 10px!important;border:0!important}' +
    '.d1b .sgb .pkpl-gsbj:not(#z#z){flex-direction:row!important;gap:7px;min-height:44px!important;border:1px solid rgba(242,237,227,.24)!important;border-radius:12px!important;background:none!important;color:#CFC9BC}.d1b .sgb .pkpl-gsbj.on:not(#z#z){border-color:#F2CF62!important;background:rgba(242,207,98,.16)!important;color:#F2CF62}.d1b .sgb .pkpl-gsbj.on:not(#z#z)::after{display:none}' +
    '.d1b .sgb .pkpl-gsbj b:not(#z#z){font-size:18px!important;color:inherit}.d1b .sgb .pkpl-gsbj small:not(#z#z){font-size:14px!important;letter-spacing:.06em;color:inherit}' +
    '@media (min-width:1280px){.d1b .sgb .pkpl-gsbd:not(#z#z#z){position:absolute!important;top:14px;left:auto!important;width:auto!important;right:calc(var(--d1g,64px) + 320px + 12px + 48px + 28px);padding:0!important;grid-template-columns:repeat(4,96px)!important}}' +
    '.d1b .lub-dd:not(#z#z){left:auto!important;right:var(--d1g,64px)!important;top:calc(' + ROW + 'px + 8px)!important;width:min(480px,46vw)!important}' +
    /* the list: edge to edge with the photo, its heading first */
    '.d1lu:not(#z#z#z){position:relative!important;box-sizing:border-box!important;display:flow-root!important;width:var(--d1w,100vw)!important;max-width:none!important;margin:0 calc((100% - var(--d1w,100vw))/2)!important;padding:0 var(--d1g,64px) calc(60px + var(--d1b,0px))!important;min-height:calc(100svh - var(--d1h,89px))}' +
    '.d1cap:not(#z){display:block;margin:0!important;padding:30px 0 20px!important;font:400 24px/1.1 var(--display,"Pickathon 2014",sans-serif)!important;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}' +
    '.d1lu.sch .d1cap{display:none!important}' +
    '.d1lu .ss-q:not(#z){grid-template-columns:repeat(var(--d1n,6),minmax(0,1fr))!important;gap:14px!important}' +
    '.d1lu .ss-c1:not(#z){grid-column:auto!important;grid-row:auto!important}' +
    '.d1lu .sx-eps:not(#z#z){margin-top:0!important}.d1lu .sx-season:not(#z){margin:0!important}' +
    '.d1lu>.sx-chips:not(.ds-wch):not(#z#z),.d1lu>.sx-line,.d1lu>.sx-acts{display:none!important}' +
    '.sx-glch~.sx-body .sx-er .sx-ring:not(#z#z),.sx-glch~.sx-body .sx-er .ds-card-play:not(#z#z){display:none!important}' +
    '.d1sx .sx-top:not(#z#z),.d1sx .sx-bk:not(#z#z){display:none!important}' +
    '}';
  /* the series' story (Read more) is a page-high panel in the middle on a computer, not a sheet across the whole window */
  var g0 = document.createElement('style'); g0.textContent = '@media (min-width:900px){html.s1 #pk-scroll-desk>div:first-child:has(>.pk-backb):has(+.lx-sec){display:none!important}.pk-ssh:not(#z#z){left:50%!important;right:auto!important;width:min(760px,92vw);margin-left:calc(min(760px,92vw)/-2);top:calc(var(--d1h,89px) + 28px)!important;bottom:0!important;background:rgba(32,28,30,.93)!important;box-shadow:0 0 0 100vmax rgba(10,8,9,.55),0 30px 80px rgba(0,0,0,.5)}.pk-ssh .hdl:not(#z#z){display:none!important}.pk-ssh .hd:not(#z){cursor:default}}'; H.appendChild(g0);
  var shut = function () { if (MQ.matches && H.classList.contains('pk-sshon')) { var b = document.querySelector('.pk-ssh .hd .dn'); if (b) b.click(); } };
  addEventListener('hashchange', shut); document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  document.addEventListener('click', function (e) { if (H.classList.contains('pk-sshon') && !(e.target.closest && e.target.closest('.pk-ssh')) && Date.now() - opened > 400) { e.preventDefault(); e.stopPropagation(); shut(); } }, true); var opened = 0;
  var L = [];
  function bgOf(e) { while (e) { var c = getComputedStyle(e).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; e = e.parentElement || (e.getRootNode && e.getRootNode().host); } return '#2B2628'; }
  /* the site header's lower edge, the window's real width, the side margin and how many tiles fit */
  var hd = 0, gw = 0;
  function room() {
    var w = H.clientWidth, h = 0, hs = document.querySelectorAll('#root header,header.pk-dh,#root [data-desk-head]');
    for (var i = 0; i < hs.length; i++) { var r = hs[i].getBoundingClientRect(); if (r.width > w * .8 && r.top <= 1 && r.height > 40 && r.height < 140) { h = Math.round(r.height); break; } }
    if (h && h !== hd) { hd = h; H.style.setProperty('--d1h', h + 'px'); }
    if (w !== gw) { gw = w; H.style.setProperty('--d1w', w + 'px'); H.style.setProperty('--d1g', Math.max(w < 1100 ? 44 : 64, Math.round((w - 1680) / 2)) + 'px'); H.style.setProperty('--d1n', w < 1080 ? 4 : w < 1280 ? 5 : 6); }
  }
  function el(t, c, h) { var e = document.createElement(t); e.className = c; if (h) e.innerHTML = h; return e; }
  function add(op, C, B, lu) {
    if (!MQ.matches) return;
    var f = op._d1; room();
    if (!f) {
      var R = op.getRootNode(); if (!(R.getElementById && R.getElementById('d1-lock'))) { var st = document.createElement('style'); st.id = 'd1-lock'; st.textContent = CSS; (R.head || R).appendChild(st); }
      f = op._d1 = { op: op, C: C, B: B, lu: lu, g: C.querySelector('.ds-grow') };
      lu.style.setProperty('--d1bg', bgOf(lu));
      /* the panel's own parts: the gold line, the words with Read more, the choices */
      f.k = el('p', 'd1k'); f.g.parentNode.insertBefore(f.k, f.g.nextSibling);
      var p = C.querySelector('.gl-sh,.sx-glpl'), ln = C.querySelector('.gl-ln,.sx-glln'), sh = C.querySelector('.gl-sh2,.sx-glsh2');
      var w = el('div', 'd1w'); f.k.parentNode.insertBefore(w, f.k.nextSibling); if (p) w.appendChild(p); f.p = p;
      if (ln && ln.tagName === 'BUTTON') { var m = el('button', 'd1m'); m.type = 'button'; m.textContent = 'Read more'; m.addEventListener('click', function (e) { e.stopPropagation(); opened = Date.now(); ln.click(); }); w.appendChild(m); }
      if (sh) { var s2 = el('button', 'd1sh', sh.innerHTML); s2.type = 'button'; s2.setAttribute('aria-label', sh.getAttribute('aria-label') || 'Share'); s2.addEventListener('click', function (e) { e.stopPropagation(); sh.click(); }); f.g.appendChild(s2); }
      f.r = el('div', 'd1r'); C.appendChild(f.r);
      f.cap = el('p', 'd1cap'); lu.insertBefore(f.cap, B.nextSibling);
      op.classList.add('d1op'); C.classList.add('d1c'); B.classList.add('d1b'); lu.classList.add('d1lu');
      var pw = op.closest('.phone'); if (pw) pw.classList.add('d1ph');
      var sx = op.closest('.sx'); if (sx) { f.sx = sx; sx.classList.add('d1sx'); }
      f.r.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; e.stopPropagation(); var q;
        if (b.dataset.v) q = B.querySelector('.lub-sw button[data-v="' + b.dataset.v + '"]');
        else if (b.classList.contains('sx-chip')) { q = [].filter.call(lu.querySelectorAll('.sx-chips:not(.ds-wch) .sx-chip'), function (x) { return x.getAttribute('data-y') === b.getAttribute('data-y'); })[0]; }
        else { lock(f); var n = 0, t = setInterval(function () { if (f.ch || ++n > 20) { clearInterval(t); var x = B.querySelector('.lub-f'); if (x) x.click(); } }, 60); return; }
        if (q) q.click();
      });
      L.push(f);
    }
    words(f); place(f);
  }
  /* a wide window scrolls the page itself; between 900 and about 1100 the page scrolls inside its own box under the header */
  function box(f) { var e = f.op; while (e) { if (e.nodeType === 1 && e !== H && e !== document.body && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2) return e; e = e.parentElement || (e.getRootNode && e.getRootNode().host); } return null; }
  function top0(f) { return Math.max(hd || 89, f.sc ? Math.round(f.sc.getBoundingClientRect().top) : 0); }
  function lock(f) { var scr = f.sc || document.scrollingElement || H; scr.scrollTo({ top: Math.round(scr.scrollTop + f.B.getBoundingClientRect().top - top0(f) + (f.r.offsetTop || 0) + 60), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  function words(f) {
    var B = f.B, C = f.C, nm = B.querySelector('.lub-nm'), t = C.querySelector('.ds-gt'), s = B.querySelector('.lub-ser,.ds-wser'), x = nm ? (nm.textContent || '').trim() : t ? t.textContent : '';
    if (nm) x = x.replace(/^(\d{4}) (lineup|schedule)$/i, '$1 music $2');
    if (x && t && t.textContent !== x) t.textContent = x;
    if (x && s && s.textContent !== x) s.textContent = x;
    if (t && x && f.tx !== x + C.clientWidth && C.clientWidth) {
      f.tx = x + C.clientWidth; f.op.style.setProperty('--d1tf', '24px'); var rm = C.clientWidth - 40 - 54 - 50, w = t.scrollWidth, z = w > rm ? Math.max(15, Math.floor(24 * rm / w * 10) / 10) : 24;
      f.op.style.setProperty('--d1tf', z + 'px'); f.lu.style.setProperty('--d1tf', z + 'px'); if (document.fonts && document.fonts.status !== 'loaded') f.tx = '';
    }
    var lc = (C.querySelector('.gl-lc,.sx-gllc') || {}).textContent || '', n = lc.match(/(\d+)\s+(acts?|episodes?|films?|classes|dinners?|vendors?)\b/i), y = lc.match(/Season (\d{4})/), k = f.op.getAttribute('data-k'), ch = f.op.hasAttribute('data-chn');
    var kh = k ? k.split(' \u00b7 ') : ch ? ['Every summer', n ? n[0] : ''] : ['Pickathon' + (f.op.classList.contains('ss-27') ? ' \u00b7 Aug 5\u20138' : ''), n ? n[0] : ''], kt = kh.join('|');
    if (f.kt !== kt) { f.kt = kt; f.k.textContent = ''; var kb = el('b', ''); kb.textContent = kh[0]; f.k.appendChild(kb); if (kh[1]) f.k.appendChild(document.createTextNode(' \u00b7 ' + kh[1])); }
    /* the choices, copied from the row's own */
    var sw = B.querySelector('.lub-sw'), fb = B.querySelector('.lub-f'), wc = B.querySelector('.ds-wch'), sig = (sw ? sw.className + sw.innerHTML : '') + (fb ? fb.className + (fb.querySelector('.lub-n') || {}).textContent : '') + (wc ? wc.innerHTML : '') + ((B.querySelector('.ds-snm') || {}).textContent || '');
    if (f.sig !== sig) { f.sig = sig; var old = f.r.querySelector('.sx-chips'), sl = old ? old.scrollLeft : 0; f.r.textContent = '';
      var all = /^(all music|music|everything)$/i.test(((B.querySelector('.lub-t') || {}).textContent || '').trim()); if (fb) fb.classList.toggle('d1n0', all);
      if (sw) f.r.appendChild(sw.cloneNode(true));
      if (fb && sw) f.r.appendChild(fb.cloneNode(true));
      if (fb && !sw) { var q = el('button', 'd1f', '<span></span>' + (fb.querySelector('svg') || {}).outerHTML); q.type = 'button'; q.setAttribute('aria-label', 'Filter'); q.firstChild.textContent = ((B.querySelector('.ds-snm') || {}).textContent || 'All music').trim(); f.r.appendChild(q); }
      if (wc) { var c2 = el('div', 'sx-chips', wc.innerHTML); c2.setAttribute('role', 'tablist'); f.r.appendChild(c2); c2.scrollLeft = sl; f.r.hidden = wc.querySelectorAll('.sx-chip').length < 2; wc.style.visibility = f.r.hidden ? 'hidden' : ''; }
    }
    [f.r.querySelector('.sx-chips'), wc].forEach(function (c) { if (c && c.clientWidth) c.classList.toggle('d1fit', c.scrollWidth <= c.clientWidth + 1); });
    var c3 = B.querySelector('.lub-c'), tl = f.lu.querySelectorAll('.ss-c[data-an]:not([hidden])').length, m3 = tl ? [0, tl] : c3 && /of (\d+)/.exec(c3.textContent || ''), cp = m3 ? (f.op.classList.contains('ss-27') || /music/i.test(x) ? 'All ' + m3[1] + ' acts' : m3[1]) : n ? n[0].replace(/^(\d+ episodes?)$/i, '$1') + (y ? ', ' + y[1] : '') : '';
    var cl = f.lu.classList.contains('sch') && f.lu.querySelector('.pkpl-sgg .pkpl-sgs'), cw = cl ? Math.round(cl.getBoundingClientRect().width) : 0; if (cw && f.cw !== cw) { f.cw = cw; B.style.setProperty('--sgcol', cw + 'px'); }
    if (ch && n) cp = n[0]; if (cp && f.cap.textContent !== cp) f.cap.textContent = cp;
  }
  function place(f) {
    if (!f.op.offsetHeight) return;
    f.sc = box(f); var st = f.sc ? Math.max(0, (hd || 89) - Math.round(f.sc.getBoundingClientRect().top)) + 'px' : ''; if (f.st !== st) { f.st = st; if (st) f.B.style.setProperty('top', st, 'important'); else f.B.style.removeProperty('top'); }
    [].forEach.call(f.op.querySelectorAll('.ss-r .ssn'), function (n) { var v = n.getBoundingClientRect().bottom > f.op.getBoundingClientRect().bottom - 14 ? 'hidden' : ''; if (n.style.visibility !== v) n.style.visibility = v; });
    var o = f.op.getBoundingClientRect(), c = f.C.getBoundingClientRect(), bw = f.lu.getBoundingClientRect().top;
    var t = Math.round((c.top + PT + TT / 2 - ROW / 2) - bw); if (f.t !== t) { f.t = t; f.B.style.setProperty('--d1t', t + 'px'); }
    var cb = Math.round(o.bottom - c.top + 26) + 'px'; if (f.cb !== cb) { f.cb = cb; f.op.style.setProperty('--d1c', cb); }
    move(f);
  }
  function move(f) {
    if (!f.op.offsetHeight) return;
    var h = top0(f), y = h - f.op.getBoundingClientRect().top, b = f.B.getBoundingClientRect().top, on = y > 0 && b <= h + .5, r = f.r.hidden ? null : f.r.getBoundingClientRect(), ch = on && (!r || r.top + r.height * .5 < h + ROW);
    if (f.on !== on) { f.on = on; f.B.classList.toggle('d1on', on); f.B.classList.toggle('ds-stuck', on); f.g.style.visibility = on ? 'hidden' : ''; }
    if (f.ch !== ch) { f.ch = ch; f.B.classList.toggle('d1ch', ch); }
  }
  function pass() { L = L.filter(function (f) { return f.op.isConnected; }); L.forEach(move); }
  window.__s1Desk = add;
  window.__s1DeskL = function () { return L; };
  addEventListener('scroll', pass, { passive: true, capture: true });
  addEventListener('resize', function () { room(); L.forEach(function (f) { if (f.op.isConnected && MQ.matches) { words(f); place(f); } }); });
  room(); setInterval(function () { if (document.hidden || !MQ.matches) return; room(); L.forEach(function (f) { if (f.op.isConnected) { words(f); place(f); } }); }, 500);
})();
