/* ONE LOCK, COMPUTER (Zale Dec 22 18:38 "Yes" to the four computer pictures; changed Dec 22 21:50: "have it in the bar below already. You don't need it
   up in the hero image, that just needs to be kind of the title ... smooth, already kind of in its position ... a series name over on the left side of that bar too").
   Every series (2027 Lineup, past summers, every Watch series, Discoveries, Legends, Deep cuts) at 900 wide and up:
   - an edge-to-edge photo with the glass panel at lower left: mark, title, one gold line, the words. No choices on the photo;
   - under the photo, in place from the start, one row: the mark and series name at left, the page's choices at right. It scrolls up with the page and
     stops under the site header. Nothing appears, fades, moves sideways or changes size.
   0014 finds the pieces and hands them over: __s1Desk(op, C, B, lu). C = the panel, B = the page's own bar (it is the row, first thing in the list), lu = the list. */
(function () {
  if (!window.__S1) return;
  var MQ = matchMedia('(min-width:900px)'), H = document.documentElement, ROW = 72, PT = 18, TT = 40;
  var CSS = '@media (min-width:900px){' +
    '.d1op:not(#z#z#z){position:relative!important;left:auto!important;width:var(--d1w,100vw)!important;max-width:none!important;margin:0 calc((100% - var(--d1w,100vw))/2)!important;height:calc(100svh - var(--d1h,89px) - 176px - var(--d1b,0px))!important;min-height:400px!important;max-height:none!important;aspect-ratio:auto!important;overflow:hidden!important;overflow-anchor:none;border-radius:0!important;background:#0e0c0c}' +
    '.d1op .ss-ph:not(#z#z){top:0!important;height:100%!important}' +
    '.d1op .ss-l:not(#z#z),.d1op .ss-ring:not(#z#z),.d1op .gl-nm:not(#z#z),.d1op .gl-lr:not(#z#z),.d1op .sx-gllr:not(#z#z),.d1op .sx-glx,.d1op .sx-glsh{display:none!important}' +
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
    /* the choices in the row */
    '.d1b .lub-sw:not(#z#z){flex:0 1 320px!important;max-width:none;width:auto;height:46px;box-sizing:border-box}.d1b .lub-f:not(#z#z){flex:none;margin:0!important;position:relative}' +
    '.d1b .lub-f[data-l]:not(#z#z#z){width:auto!important;border-radius:23px!important;padding:0 16px!important;display:flex!important;align-items:center;gap:12px;color:#F2CF62}.d1b .lub-f[data-l]:not(#z#z#z)::before{content:attr(data-l);font:700 15px/1 var(--text,"Bricolage Grotesque",sans-serif);color:#F2EDE3;white-space:nowrap}.d1b .lub-f[data-l] .lub-n:not(#z){display:none!important}' +
    '.d1n0 .lub-n{display:none!important}.d1n0.lub-f:not(#z){color:#F2CF62}' +
    '.d1b .ds-wch:not(#z#z){display:flex!important;flex:1 1 auto!important;flex-wrap:nowrap!important;gap:8px!important;min-width:0;margin:0!important;padding:0!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,#000 calc(100% - 36px),transparent);mask:linear-gradient(90deg,#000 calc(100% - 36px),transparent)}' +
    '.sx-chips.d1fit:not(#z#z#z){-webkit-mask:none!important;mask:none!important}' +
    '.d1b .ds-wch::-webkit-scrollbar{display:none}.d1b .sx-chip:not(#z){flex:0 0 auto;min-height:44px}' +
    '.d1op:not(#z)::after{content:none!important}' +
    '.d1lu .ss-c .ss-cx b:not(#z#z){font-size:18px!important;line-height:1.08!important}.d1lu .ss-c .ss-cg:not(#z#z),.d1lu .ss-c .ss-cx>span:not(#z#z){font-size:14px!important}' +
    '.d1lu .sx-hook:not(#z#z){margin:0 0 24px!important;max-width:820px}.d1lu .sx-hook .sx-hk:not(#z#z#z){font:500 16px/1.5 var(--text,"Bricolage Grotesque",sans-serif)!important}' +
    /* THE COVER (Zale Dec 23 02:30 "Yes"; design_specs/cover_standard_dec23_draft1.md): a poster, not a panel. The bill top right with the band on screen lit,
       ring and band bottom left, the gold line and the headline; the sheet's edge and the tops of the first row peek in, frosted gray. The sheet slides up over
       the poster (the poster stays), its edge fills in as the bar, and the tiles come up in color. --cv runs 0 (open) to 1 (locked). */
    '.d1op.cv:not(#z#z#z){position:sticky!important;top:var(--d1h,89px)!important;z-index:0!important;height:calc(100svh - var(--d1h,89px) - 72px - var(--d1b,0px))!important}' +
    '.d1op.cv .ss-r .sstv:not(#z#z){display:none!important}' +
    '.d1op.cv .ss-r .ssn.cvon:not(#z#z#z){color:#F2CF62!important}.d1op.cv .ss-r .ssn.cvon::before{content:"";display:inline-block;border:.3em solid transparent;border-left:.48em solid #F2CF62;border-right:0;margin-right:.3em;vertical-align:.06em}' +
    '.d1op.cv .ss-fd:not(#z#z),.d1op.cv .sx-glfd:not(#z#z){background:linear-gradient(180deg,rgba(10,8,9,.38),rgba(10,8,9,0) 24%,rgba(10,8,9,0) 46%,rgba(20,16,17,.92) 88%)!important}' +
    '.d1c.cv:not(#z#z#z#z){left:var(--d1g,64px)!important;bottom:30px!important;width:min(760px,60vw)!important;padding:0!important;border-radius:0!important;background:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;display:flex!important;flex-direction:column}' +
    '.d1c.cv::before,.d1c.cv::after{content:none!important}' +
    '.d1c.cv>.ds-grow:not(#z#z#z),.d1c.cv>.d1w:not(#z#z){display:none!important}' +
    '.d1c.cv>.d1k:not(#z#z){order:0;margin:0 0 10px!important;font-size:17px;color:rgba(242,237,227,.92);text-shadow:0 1px 10px rgba(0,0,0,.7)}.d1c.cv>.d1k b{font-size:14px;letter-spacing:.16em}' +
    '.cvh{order:1;display:flex;align-items:center;gap:20px;margin:0;color:#F2EDE3;text-shadow:0 2px 18px rgba(0,0,0,.55)}' +
    '.cvh .cvm{flex:none;display:grid;place-items:center}.cvh .cvm img:not(#z#z){height:clamp(120px,22vh,200px)!important;width:auto!important;max-width:none;display:block}.cvh .cvm.tile{aspect-ratio:1;border-radius:18px;overflow:hidden;background:#F2EDE3;height:clamp(88px,14vh,132px)}.cvh .cvm.tile img:not(#z#z#z){width:100%!important;height:100%!important;object-fit:contain}.cvh .cvm.tile i{display:block;width:82%;height:82%;background:#2B2628;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}' +
    '.cvh .cvt{display:block;font:400 clamp(56px,10vh,96px)/1 var(--display,"Pickathon 2014",sans-serif);letter-spacing:.02em;text-transform:uppercase;text-wrap:balance}' +
    '.cvh .cvt .cvpk{display:block;font:400 clamp(30px,5vh,48px)/1.1 var(--display,"Pickathon 2014",sans-serif);letter-spacing:.22em;margin:0 0 4px}.cvh .cvt.cvy{font-size:clamp(90px,16.500vh,148px);line-height:1.16}.cvh .cvt.cvy .cvpk{margin-bottom:-.12em}' +
    /* the sheet: its edge is the bar's own row, empty but for the handle until it travels */
    '.d1lu.cv:not(#z#z#z){z-index:2!important;background:var(--d1bg,#2B2628)!important;border-radius:calc((1 - var(--cv,0))*22px) calc((1 - var(--cv,0))*22px) 0 0;margin-top:calc(-22px*(1 - var(--cvr,0)))}' +
    '.d1b.cv:not(#z#z#z)::before{opacity:var(--cv,0);border-radius:calc((1 - var(--cv,0))*22px) calc((1 - var(--cv,0))*22px) 0 0;box-shadow:inset 0 calc(-1px*var(--cv,0)) 0 rgba(255,255,255,.1)}' +
    '.d1b.cv:not(#z#z#z)::after{content:""!important;position:absolute;left:50%;top:10px;width:56px;height:5px;margin-left:-28px;border-radius:3px;background:rgba(242,237,227,.42);opacity:calc(1 - var(--cv,0));pointer-events:none}' +
    '.d1b.cv>*:not(#z#z){opacity:var(--cv,0)}.d1b.cv.cv0>*:not(#z#z){visibility:hidden}' +
    '.d1b.cv .d1m:not(#z#z#z#z){margin-left:6px;padding:10px 0;font-size:15px;white-space:nowrap}.d1b.cv .d1sh:not(#z#z){margin:0 -8px 0 0;flex:none}' +
    '.d1lu.cv>.d1cap:not(#z#z){display:none!important}' +
    '.d1lu.cv:not(.cv1)>*:not(.d1b):not(#z#z#z){position:relative!important;top:calc((1 - var(--cv,0))*-58px)!important;filter:grayscale(calc((1 - var(--cv,0))*.92)) brightness(calc(.52 + var(--cv,0)*.48))}' +
    '.d1lu.cv .ss-q:not(#z#z),.d1lu.cv .sx-eps:not(#z#z#z){margin-top:14px!important}' +
    /* the locked row */
    '.d1b:not(#z#z#z){position:sticky!important;top:var(--d1h,89px)!important;z-index:23!important;display:grid!important;grid-template-columns:minmax(0,auto) minmax(0,1fr);column-gap:32px;align-items:center;box-sizing:border-box;width:var(--d1w,100vw)!important;max-width:none!important;' +
      'margin:0 calc((100% - var(--d1w,100vw))/2)!important;padding:0 var(--d1g,64px)!important;min-height:' + ROW + 'px;background:none!important;box-shadow:none!important;border:0!important;border-radius:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;opacity:1!important;visibility:visible!important;translate:none!important;transform:none!important;pointer-events:auto;transition:none!important}' +
    '.d1b:not(#z#z#z)::before{content:"";position:absolute;inset:0;z-index:-1;height:auto;background:var(--d1bg,#2B2628);box-shadow:inset 0 -1px 0 rgba(255,255,255,.1)}.d1b.d1on:not(#z#z#z)::before{box-shadow:inset 0 -1px 0 rgba(255,255,255,.1),0 14px 26px -12px rgba(0,0,0,.55)}.d1b:not(#z#z#z)::after{content:none!important}' +
    '.d1b .lub2:not(#z#z),.d1b .ds-wr1:not(#z#z){order:0;grid-column:1;grid-row:1;display:flex!important;align-items:center!important;justify-content:flex-start!important;height:' + ROW + 'px;min-height:0;margin:0!important;padding:0!important;gap:14px!important;min-width:0}' +
    '.d1b .lub-fy:not(#z#z){display:flex!important;align-items:center;gap:14px!important;min-width:0}' +
    '.d1b .lub-tw:not(#z#z),.d1b .lub-c:not(#z#z),.d1b>.lub-sel:not(#z#z),.d1b .lub1>.lub-sel:not(#z#z),.d1b>.ds-wsel:not(#z#z),.d1b>.lub-pr:not(#z#z),.d1b .lub-y:not(#z#z){display:none!important}' +
    '.d1b .lub1:not(#z#z),.d1b .ds-wch:not(#z#z){order:0;grid-column:2;grid-row:1;justify-self:end;max-width:100%;margin:0!important}' +
    '.d1b .lub1:not(#z#z){display:flex!important;width:100%;justify-content:flex-end;align-items:center;gap:12px;height:' + ROW + 'px}' +
    '.d1b .sgb:not(#z#z):not([hidden]){grid-column:1/-1;grid-row:2;margin:0!important;width:100%!important;min-width:0}' +
    '.d1b .sgb .pkpl-sgrw:not(#z#z){padding-left:var(--sgcol,96px)!important;box-sizing:border-box}' +
    /* 2027 schedule: the days. Room beside the title: in the same row; narrower: their own line */
    '.d1b .sgb .pkpl-gsbd:not(#z#z#z){display:grid!important;grid-template-columns:repeat(4,minmax(0,112px))!important;gap:8px!important;max-width:none!important;padding:0 0 10px!important;border:0!important}' +
    '.d1b .sgb .pkpl-gsbj:not(#z#z){flex-direction:row!important;gap:7px;min-height:44px!important;border:1px solid rgba(242,237,227,.24)!important;border-radius:12px!important;background:none!important;color:#CFC9BC}.d1b .sgb .pkpl-gsbj.on:not(#z#z){border-color:#F2CF62!important;background:rgba(242,207,98,.16)!important;color:#F2CF62}.d1b .sgb .pkpl-gsbj.on:not(#z#z)::after{display:none}' +
    '.d1b .sgb .pkpl-gsbj b:not(#z#z){font-size:18px!important;color:inherit}.d1b .sgb .pkpl-gsbj small:not(#z#z){font-size:14px!important;letter-spacing:.06em;color:inherit}' +
    '@media (min-width:1280px){.d1b .sgb .pkpl-gsbd:not(#z#z#z){position:absolute!important;top:14px;left:auto!important;width:auto!important;right:calc(var(--d1g,64px) + 320px + 12px + 48px + 28px);padding:0!important;grid-template-columns:repeat(4,96px)!important}}' +
    '.d1b .lub-dd:not(#z#z){left:auto!important;right:var(--d1g,64px)!important;top:calc(' + ROW + 'px + 8px)!important;width:min(480px,46vw)!important}.d1b.d1up .lub-dd:not(#z#z){top:auto!important;bottom:calc(100% + 8px)!important}' +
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
      f.cap = el('p', 'd1cap'); lu.insertBefore(f.cap, B.nextSibling);
      op.classList.add('d1op'); C.classList.add('d1c'); B.classList.add('d1b'); lu.classList.add('d1lu');
      /* the cover: the headline stands on the poster itself */
      f.h = el('h2', 'cvh'); f.k.parentNode.insertBefore(f.h, f.k.nextSibling);
      [op, C, B, lu].forEach(function (e) { e.classList.add('cv'); }); B.classList.add('cv0');
      /* Share and the series' own story lived in the panel; on the cover they ride in the bar: the story beside the title, Share at the far right */
      var t2 = B.querySelector('.lub2,.ds-wr1'), r2 = B.querySelector('.lub1'); if (m && t2) { m.textContent = 'Liner notes'; t2.appendChild(m); } if (s2 && (r2 || t2)) (r2 || t2).appendChild(s2);
      var pw = op.closest('.phone'); if (pw) pw.classList.add('d1ph');
      var sx = op.closest('.sx'); if (sx) { f.sx = sx; sx.classList.add('d1sx'); }
      /* Lineup or Schedule picked while the row is still low: the page glides up until the row is under the header. A season or a style stays put: its photo, count and first tiles change right there */
      B.addEventListener('click', function (e) { var b = e.target.closest('.lub-sw button'); if (b && !f.on) setTimeout(function () { dock(f); }, 60); });
      L.push(f);
    }
    words(f); place(f);
  }
  /* a wide window scrolls the page itself; between 900 and about 1100 the page scrolls inside its own box under the header */
  function box(f) { var e = f.op; while (e) { if (e.nodeType === 1 && e !== H && e !== document.body && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2) return e; e = e.parentElement || (e.getRootNode && e.getRootNode().host); } return null; }
  function top0(f) { return Math.max(hd || 89, f.sc ? Math.round(f.sc.getBoundingClientRect().top) : 0); }
  function dock(f) { if (!f.op.isConnected) return; var scr = f.sc || document.scrollingElement || H, d = f.lu.getBoundingClientRect().top - top0(f); if (d > 1) scr.scrollTo({ top: Math.ceil(scr.scrollTop + d), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  function words(f) {
    var B = f.B, C = f.C, nm = B.querySelector('.lub-nm'), t = C.querySelector('.ds-gt'), s = B.querySelector('.lub-ser,.ds-wser'), x = nm ? (nm.textContent || '').trim() : t ? t.textContent : '';
    if (nm) x = x.replace(/^(\d{4}) (?:music )?(?:lineup|schedule)$/i, 'Pickathon $1');   /* Dec 23 (Zale 02:24): the headline and the bar say Pickathon 2027 */
    if (x && t && t.textContent !== x) t.textContent = x;
    if (x && s && s.textContent !== x) s.textContent = x;
    if (t && x && f.tx !== x + C.clientWidth && C.clientWidth) {
      f.tx = x + C.clientWidth; f.op.style.setProperty('--d1tf', '24px'); var rm = C.clientWidth - 40 - 54 - 50, w = t.scrollWidth, z = w > rm ? Math.max(15, Math.floor(24 * rm / w * 10) / 10) : 24;
      f.op.style.setProperty('--d1tf', z + 'px'); f.lu.style.setProperty('--d1tf', z + 'px'); if (document.fonts && document.fonts.status !== 'loaded') f.tx = '';
    }
    if (f.h && x && f.hx !== x) {
      f.hx = x; f.h.textContent = '';
      var lg = C.querySelector('.ds-glogo,.sx-gllogo'), yr = /^pickathon (\d{4})$/i.exec(x), mk = el('span', 'cvm'), tt = el('span', 'cvt' + (yr ? ' cvy' : ''));
      if (f.op.classList.contains('ss-27')) mk.innerHTML = '<img src="logo27-bat-only.png" alt="">'; else if (lg) { mk.className = 'cvm tile'; mk.innerHTML = lg.innerHTML; var li = lg.querySelector('i'); if (li) mk.firstElementChild && mk.firstElementChild.style.setProperty('--m', getComputedStyle(li).getPropertyValue('--m')); }
      if (mk.firstChild) f.h.appendChild(mk);
      if (yr) { var sm = el('span', 'cvpk'); sm.textContent = 'Pickathon'; tt.appendChild(sm); tt.appendChild(document.createTextNode(yr[1])); } else tt.textContent = x;
      f.h.appendChild(tt);
    }
    var who = ((f.op.querySelector('.gl-pf b,.sx-glpf b') || {}).textContent || '').trim().toLowerCase();
    if (f.who !== who) { f.who = who; [].forEach.call(f.op.querySelectorAll('.ss-r .ssn'), function (n) { n.classList.toggle('cvon', !!who && (n.getAttribute('data-an') || n.textContent || '').trim().toLowerCase() === who); }); }
    var lc = (C.querySelector('.gl-lc,.sx-gllc') || {}).textContent || '', n = lc.match(/(\d+)\s+(acts?|episodes?|films?|classes|dinners?|vendors?)\b/i), y = lc.match(/Season (\d{4})/), k = f.op.getAttribute('data-k'), ch = f.op.hasAttribute('data-chn');
    var kh = k ? k.split(' \u00b7 ') : ch ? ['Every summer', n ? n[0] : ''] : f.op.classList.contains('ss-27') ? ['Aug 5\u20138, 2027', n ? n[0] : ''] : [n ? n[0] : 'Pickathon', ''], kt = kh.join('|');
    if (f.kt !== kt) { f.kt = kt; f.k.textContent = ''; var kb = el('b', ''); kb.textContent = kh[0]; f.k.appendChild(kb); if (kh[1]) f.k.appendChild(document.createTextNode(' \u00b7 ' + kh[1])); }
    var fb = B.querySelector('.lub-f'), wc = B.querySelector('.ds-wch');
    /* no Lineup/Schedule switch beside it: the filter says what is showing */
    if (fb && !B.querySelector('.lub-sw')) { var fl = ((B.querySelector('.ds-snm') || {}).textContent || 'All music').trim(); if (fb.getAttribute('data-l') !== fl) fb.setAttribute('data-l', fl); } else if (fb) fb.removeAttribute('data-l');
    if (fb) fb.classList.toggle('d1n0', /^(all music|music|everything)$/i.test(((B.querySelector('.lub-t') || {}).textContent || '').trim()));
    if (wc) { wc.style.visibility = wc.querySelectorAll('.sx-chip').length < 2 ? 'hidden' : ''; if (wc.clientWidth) wc.classList.toggle('d1fit', wc.scrollWidth <= wc.clientWidth + 1); }
    var c3 = B.querySelector('.lub-c'), tl = f.lu.querySelectorAll('.ss-c[data-an]:not([hidden])').length, m3 = tl ? [0, tl] : c3 && /of (\d+)/.exec(c3.textContent || ''), cp = m3 ? (f.op.classList.contains('ss-27') || /music|^pickathon \d{4}$/i.test(x) ? 'All ' + m3[1] + ' acts' : m3[1]) : n ? n[0].replace(/^(\d+ episodes?)$/i, '$1') + (y ? ', ' + y[1] : '') : '';
    var cl = f.lu.classList.contains('sch') && f.lu.querySelector('.pkpl-sgg .pkpl-sgs'), cw = cl ? Math.round(cl.getBoundingClientRect().width) : 0; if (cw && f.cw !== cw) { f.cw = cw; B.style.setProperty('--sgcol', cw + 'px'); }
    if (ch && n) cp = n[0]; if (cp && f.cap.textContent !== cp) f.cap.textContent = cp;
  }
  function place(f) {
    if (!f.op.offsetHeight) return;
    f.sc = box(f); var st = f.sc ? Math.max(0, (hd || 89) - Math.round(f.sc.getBoundingClientRect().top)) + 'px' : ''; if (f.st !== st) { f.st = st; [f.B, f.op].forEach(function (e) { if (st) e.style.setProperty('top', st, 'important'); else e.style.removeProperty('top'); }); }
    /* the page scrolls inside its own box (an iPad on its side): the cover fills that box, less the sheet's 72px edge, so its words clear the app's tabs */
    var ht = f.sc && f.op.classList.contains('cv') ? 'calc(' + (f.sc.clientHeight - parseInt(st, 10) - 72) + 'px - var(--d1b,0px))' : ''; if (f.ht !== ht) { f.ht = ht; if (ht) f.op.style.setProperty('height', ht, 'important'); else f.op.style.removeProperty('height'); }
    [].forEach.call(f.op.querySelectorAll('.ss-r .ssn'), function (n) { var v = n.getBoundingClientRect().bottom > f.op.getBoundingClientRect().bottom - 14 ? 'hidden' : ''; if (n.style.visibility !== v) n.style.visibility = v; });
    var o = f.op.getBoundingClientRect(), c = f.C.getBoundingClientRect();
    var cb = Math.round(o.bottom - c.top + 26) + 'px'; if (f.cb !== cb) { f.cb = cb; f.op.style.setProperty('--d1c', cb); }
    move(f);
  }
  function move(f) {
    if (!f.op.offsetHeight) return;
    var h = top0(f), r = f.B.getBoundingClientRect(), on = r.top <= h + .5, up = r.top - h > window.innerHeight - r.bottom;
    if (f.on !== on) { f.on = on; f.B.classList.toggle('d1on', on); f.B.classList.toggle('ds-stuck', on); }
    if (f.up !== up) { f.up = up; f.B.classList.toggle('d1up', up); }
    /* the cover: how far the sheet has travelled, 0 at rest to 1 over its first 170px; the bar fills in and the tiles take their color with it */
    var rest = (f.sc ? Math.round(f.sc.getBoundingClientRect().bottom) : window.innerHeight) - 72, cv = Math.max(0, Math.min(1, (rest - r.top) / 170)), cz = Math.round(cv * 100) / 100;
    if (f.cv !== cz) { f.cv = cz; f.lu.style.setProperty('--cv', cz); f.B.classList.toggle('cv0', cz === 0); f.lu.classList.toggle('cv1', cz === 1); }
  }
  function pass() { L = L.filter(function (f) { return f.op.isConnected; }); L.forEach(move); }
  window.__s1Desk = add;
  window.__s1DeskL = function () { return L; };
  addEventListener('scroll', pass, { passive: true, capture: true });
  addEventListener('resize', function () { room(); L.forEach(function (f) { if (f.op.isConnected && MQ.matches) { words(f); place(f); } }); });
  room(); setInterval(function () { if (document.hidden || !MQ.matches) return; room(); L.forEach(function (f) { if (f.op.isConnected) { words(f); place(f); } }); }, 500);
})();
