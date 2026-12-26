/* ONE LOCK, the Farm (Zale Dec 22 12:58 to 16:34; standard section 5). The same panel and the same lock as every series (0015), plus the
   Farm's own two views: photos or map, one button on every screen (Dec 25: no heights anywhere on the Farm). A pull up goes down into the list;
   a pull down at the top shows the map. Nothing picked: the shelf names the neighborhood in the photo and a pull up opens it. */
(function () {
  if (!window.__S1 || !window.__s1Lock) return;
  var H = document.documentElement, X = ':not(#z#z#z#z)', P = 'html.s1.pkgl-on #pkgl#pkgl ', M = '@media (max-width:899px){';
  var css = M +
    /* the panel lives in the page now, so the page's own scroll carries it */
    P + '.pkgl-sc' + X + '{touch-action:auto}' +
    'html.s1.pkgl-on.pkgl-half:not(.pkgl-front) #pkgl#pkgl .s1op' + X + '{height:100%!important;min-height:0!important}' +
    'html.s1.pkgl-on.pkgl-front #pkgl#pkgl .s1op' + X + '{height:calc(100svh - var(--s1tab,0px) - var(--s1bar,0px))!important}' +   /* the opening guide has no list under it: the panel rests on the bar, map or photo behind */
    P + '.s1c' + X + '{width:auto!important;max-width:none!important;pointer-events:auto!important;animation:none!important;gap:0!important}' +
    P + '.s1c' + X + '::after{display:none!important}' +
    'html.s1.pkgl-half:not(.pkgl-front) #pkgl#pkgl .s1c' + X + '{bottom:6px!important;padding-bottom:calc(12px + var(--s1bn,0)*72px)!important}' +
    /* title row: icon and title, centered, one line */
    P + '.s1c .pkgl-r1' + X + '{order:0;position:sticky!important;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:3;display:flex!important;flex:0 0 44px;height:44px;align-items:center!important;justify-content:center!important;gap:10px!important;margin:0!important;padding:0 38px!important;box-sizing:border-box;min-width:0}' +
    P + '.s1c .pkgl-r1' + X + '::before{content:"";position:absolute;left:50%;top:-8px;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}' +
    /* Dec 24 (Zale 14:21, opening pages one family): with a guide open the shelf below carries the one handle, so the title card shows none (it read as two stacked grabbers); the front card, which is itself the sheet, keeps its own */
    'html.s1.pkgl-on.pkgl-full:not(.pkgl-front) #pkgl#pkgl .s1c .pkgl-r1' + X + '::before{display:none!important;content:none!important}' +
    P + '.s1c .pkgl-tt' + X + '{flex:0 1 auto!important;display:block!important;min-width:0;width:auto!important;text-align:left}' +
    P + '.s1c .ds-gt' + X + '{display:block!important;margin:0!important;font:400 var(--s1tf,21px)/1.1 var(--display,"Pickathon 2014"),sans-serif!important;letter-spacing:.02em!important;white-space:nowrap!important;overflow:visible!important;-webkit-line-clamp:unset!important;max-height:none!important}' +
    P + '.s1c .pkgl-r1 .ds-gk' + X + ',' + P + '.s1c .ds-tsub' + X + ',' + P + '.s1c .ds-tbtn' + X + ',' + P + '.s1c .ds-fsel' + X + ',' + P + '.s1c .ds-fdays' + X + ',' + P + '.s1c .pkgl-schrow' + X + ',' + P + '.s1c .pkgl-up' + X + ',' + P + '.s1c .pkgl-play' + X + ',' + P + '.s1c .pkgl-pill' + X + ',' + P + '.s1c .pkgl-xpk' + X + '{display:none!important}' +
    P + '.s1c .ds-glogo' + X + '{flex:0 0 36px!important;width:36px!important;height:36px!important;border-radius:9px!important;margin:0!important}' + P + '.s1c .ds-glogo' + X + ' :is(svg,img,.pkgl-em){width:26px!important;height:26px!important}' +
    P + '.s1c.ds-front .pkgl-r1' + X + '{height:auto!important;flex:0 0 auto!important;min-height:48px;padding:0!important}' + P + '.s1c.ds-front .ds-gt' + X + '{font-size:21px!important;white-space:normal!important;max-width:270px;text-wrap:balance}' +
    /* the small line: share, where and how many, the filter */
    P + '.s1k' + X + '{order:1;display:flex;align-items:center;justify-content:space-between;margin:0 -8px!important;min-height:44px}' +
    P + '.s1k p' + X + '{display:block!important;margin:0!important;flex:1;text-align:center;font:800 13px/1.2 var(--text,"Bricolage Grotesque"),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62;white-space:nowrap!important}' +
    P + '.s1k p span' + X + '{margin-left:6px;font-weight:600;font-size:14px;letter-spacing:0;text-transform:none;color:#C9C2B5}' +
    P + '.s1k button' + X + '{flex:none;width:44px;height:44px;padding:0;border:0;background:none;color:#F2EDE3;display:grid;place-items:center}' + P + '.s1k .fl' + X + '{color:#F2CF62}' +
    P + '.s1k .fl svg' + X + '{width:34px;height:34px;padding:7px;box-sizing:border-box;border-radius:50%;box-shadow:inset 0 0 0 1.5px #F2CF62}' +
    P + '.s1c.ds-front .s1k button' + X + '{visibility:hidden}' + P + '.s1c.ds-front .s1k' + X + '{min-height:28px;margin-top:4px!important}' + P + '.s1c.ds-front .s1k button' + X + '{height:28px}' +
    P + '.s1c :is(.pkgl-hk,.ds-ghook)' + X + '{order:2;margin:0!important;padding:0 6px!important;text-align:center!important;text-wrap:balance}' + P + '.s1c .pkgl-embw' + X + '{order:3;margin:10px -16px 0!important}' + P + '.s1c .pkgl-emb' + X + '{margin:0!important;padding:0 16px!important}' + P + '.s1c .pkgl-grid' + X + '{order:4;margin-top:12px!important}' + P + '.s1c .pkgl-nol' + X + '{order:2}' +
    /* the shelf */
    P + '.s1lu' + X + '{padding:0 0 130px!important;border-radius:0!important;box-shadow:none!important;clip-path:none!important}' + P + '.s1lu' + X + '[data-dsh]::before{content:""!important;padding:0!important;font-size:0!important}' +
    P + '.s1lu .pkgl-pickp' + X + '{display:none!important}' +
    P + '.s1cap' + X + '{font:400 20px/1.1 var(--display,"Pickathon 2014"),sans-serif!important}' + P + '.s1cap' + X + '[data-n]::after{content:attr(data-n);margin-left:10px;font:500 14px/1 var(--text,"Bricolage Grotesque"),sans-serif;letter-spacing:0;text-transform:none;color:#C9C2B5}' + P + '.s1cap' + X + ' small{display:block;margin-top:5px;font:500 14px/1.3 var(--text,"Bricolage Grotesque"),sans-serif;letter-spacing:0;text-transform:none;color:#C9C2B5}' +
    /* the locked panel's days, then the filter */
    P + '.s1fd' + X + '{order:3;display:flex!important;gap:8px;height:48px;margin:10px 0 0!important;align-items:center;visibility:hidden}' + P + '.s1b.ds-stuck .s1fd' + X + '{visibility:visible;pointer-events:auto}' + P + '.s1fd' + X + ':empty{display:none!important}' +
    P + '.s1fd button' + X + '{flex:1 1 0;min-width:0;height:44px;padding:0;border-radius:12px;border:1px solid rgba(242,237,227,.24);background:none;color:#CFC9BC;font:700 14px/1 var(--text,"Bricolage Grotesque"),sans-serif;letter-spacing:.06em;text-transform:uppercase}' + P + '.s1fd button b' + X + '{margin-left:6px;font:400 17px/1 var(--display,"Pickathon 2014"),sans-serif}' +
    P + '.s1fd button.on' + X + '{border-color:#F2CF62;background:rgba(242,207,98,.16);color:#F2CF62}' + P + '.s1fd .fl' + X + '{flex:0 0 44px;border-radius:50%;border-color:#F2CF62;color:#F2CF62;display:grid;place-items:center}' + P + '.s1fd .fl svg' + X + '{width:20px;height:20px}' +
    P + '.s1b .ds-glogo' + X + ' :is(svg,img,.pkgl-em){width:26px!important;height:26px!important}' + P + '.s1b .ds-glogo .pkgl-em' + X + '{background:#2B2628!important}' + P + '.s1b .ds-glogo' + X + '{display:grid;place-items:center;background:#F2EDE3;color:#2B2628}' +
    /* Back and the ticket are the site's own, as on every page; Share moved into the panel */
    P + '.pkgl-top' + X + '{display:flex!important;top:calc(12px + env(safe-area-inset-top,0px))!important;left:12px!important;right:12px!important;z-index:14!important}' + P + '.pkgl-top .pkgl-sh' + X + '{display:none!important}' + P + '.pkgl-top .pkgl-bk' + X + '{width:44px!important;height:44px!important;background:rgba(30,26,28,.93)!important;box-shadow:0 4px 14px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(242,237,227,.5)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' + 'html.s1.pkgl-on .pk-fpbk:not(#z#z#z){z-index:2147482500!important;display:grid!important;visibility:visible!important}' +
    /* half and smallest rest on the player bar as one piece of glass */
    'html.s1.pkgl-on.pkgl-half:not(.pkgl-front) body .pk-vo.pk-vo-dock .pk-gbc .gdk:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz){background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;border-radius:0 0 26px 26px!important}' + 'html.s1.pkgl-on.pkgl-half:not(.pkgl-front) #s1pre{background:none;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none}' +
    /* and so on the opening pages, while the shelf rests at its edge (html.s1od, set by 0015): no glass and no handle of its own. As the shelf is pulled it is the floating bar again */
    'html.s1:not(.pkgl-on) body .pk-vo.pk-vo-dock .pk-gbc .gdk:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz){transition:background-color .2s ease,box-shadow .2s ease!important}' +
    'html.s1.s1od:not(.pkgl-on) body .pk-vo.pk-vo-dock .pk-gbc .gdk:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz){background-color:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important}' + 'html.s1.s1od:not(.pkgl-on) body .pk-vo.pk-vo-dock .pk-gbc .gdk:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz)::after{opacity:0!important}' +
    'html.s1.s1od:not(.pkgl-on) #s1pre{background:none;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none}' +
    'html.s1.pkgl-half:not(.pkgl-front) #pkgl#pkgl .s1c' + X + '::after{display:block!important;content:""!important;position:absolute!important;left:14px!important;right:14px!important;top:auto!important;bottom:calc(var(--s1bn,0)*72px)!important;width:auto!important;height:1px!important;margin:0!important;border-radius:0!important;background:rgba(242,237,227,.16)!important;opacity:var(--s1bn,0)!important}' +
    'html.s1.pkgl-half:not(.pkgl-front) #pkgl#pkgl .s1c .pkgl-r1' + X + '{position:relative!important;top:0!important}' +   /* the title keeps its exact place in the panel at every height */
    'html.s1small #pkgl#pkgl .s1c' + X + '{height:calc(70px + var(--s1bn,0)*72px)!important}' + 'html.s1small #pkgl#pkgl .s1c>*' + X + ':not(.pkgl-r1){visibility:hidden!important}' +
    /* A PLACE PULLS LIKE EVERY OTHER PAGE (Zale Dec 26 03:09): over its photos the panel stays where it is and the drawer grows its own top out of its one
       handle (0015): title first, then the days. .cv is on only then; the map keeps its low bar and its button */
    P + '.s1op.s1pin' + X + '{position:sticky!important;top:0!important}' +
    P + '.s1b:not(.s1nr) .s1fd' + X + '{margin-top:0!important}' + P + '.s1b.cv:not(.ds-stuck) .s1fd' + X + '{visibility:visible;pointer-events:none;transform:translate3d(0,var(--s1gx),0)}' +
    P + '.s1lu.cv>.s1cap' + X + '[data-n]::after{color:rgba(201,194,181,calc(1 - 2*var(--cv,0)))}' +
  '}';
  /* the computer (Zale Dec 22 18:38, computer_3_dec22_draft1.png): the same panel in the column at the left, the map beside it. One height,
     no handle; the title locks at the top of the column. Nothing here is a second copy: it is the phone's rules, sized to the column */
  var PF = 'html.s1.pkgl-on #pkgl#pkgl ';
  var big = css.replace(M, '@media (min-width:900px){').replace(/html\.s1\.pkgl-on \.pk-fpbk[^}]*}/, '').slice(0, -1) +
    'html.s1.pkgl-on #pkgl#pkgl' + X + '{top:calc(var(--d1h,89px) + 14px)!important;bottom:calc(16px + var(--d1b,0px))!important;transition:bottom .3s ease}' +
    'html.s1.pkgl-on.pkgl-full #pkgl#pkgl .s1op' + X + '{height:calc(var(--s1fh,700px) - 58px)!important;min-height:0!important}' +
    'html.s1.pkgl-on.pkgl-front.pkgl-full #pkgl#pkgl .s1op' + X + '{height:var(--s1fh,700px)!important}' +
    PF + '.s1lu' + X + '{min-height:var(--s1fh,700px)!important;padding-bottom:40px!important}' +
    PF + '.s1c .pkgl-r1' + X + '::before,' + PF + '.s1b .ds-wr1' + X + '::before,' + PF + '.s1cap' + X + '::before{display:none!important}' +
    PF + '.s1c .ds-gt' + X + ',' + PF + '.s1b .ds-wser' + X + '{font-size:var(--s1tf,22px)!important}' +
    PF + '.s1b' + X + '{top:0!important}' + PF + '.s1c .pkgl-r1' + X + '{top:14px}' +
    PF + '.pkgl-top' + X + '{top:14px!important;left:14px!important;right:14px!important}' +
    PF + '.s1fd button' + X + '{cursor:pointer}' + PF + '.s1k button' + X + '{cursor:pointer}' +
  '}';
  /* THE LOW BAR (Zale Dec 22 23:20, cover_6_farm_map_dec22_draft3.png; phone only). With the photo up the bar is the title and one row of
     neighborhoods with the picker at its end. On the map the bar is the title alone, because the map is the picker. One button switches
     between the two; nothing to pull and no heights to learn. Dec 25 (Zale 22:24, 22:58): the opening page has the same button and one card height. */
  var N = 'html.s1.pkgl-on:not(.pkgl-front) #pkgl#pkgl ';
  var low = M +
    N + '.s1c .s1k' + X + ',' + N + '.s1c :is(.pkgl-hk,.ds-ghook)' + X + '{display:none!important}' +
    P + '.s1c' + X + '{overflow:visible!important}' +
    N + '.s1c .pkgl-embw' + X + '{position:relative;margin:8px -16px 0!important;height:48px!important;min-height:0!important}' +
    N + '.s1c .pkgl-emb' + X + '{display:flex!important;align-items:center!important;gap:8px!important;height:48px!important;padding:0 66px 0 16px!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 84px),transparent calc(100% - 56px));mask-image:linear-gradient(90deg,#000 calc(100% - 84px),transparent calc(100% - 56px))}' +
    N + '.s1c .pkgl-emb>button' + X + '{flex:0 0 auto!important;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:7px!important;width:auto!important;min-width:0!important;height:44px!important;min-height:0!important;padding:0 15px 0 9px!important;border-radius:22px!important;font:700 15px/1 var(--text,"Bricolage Grotesque"),sans-serif!important;white-space:nowrap!important}' +
    N + '.s1c .pkgl-emb>button .pkgl-em' + X + '{flex:0 0 26px!important;width:26px!important;height:26px!important;margin:0!important}' +
    N + '.s1c .s1pk' + X + '{position:absolute;right:14px;top:2px;width:44px;height:44px;padding:0;border-radius:50%;border:1.5px solid #F2CF62;background:rgba(30,26,28,.6);color:#F2CF62;display:grid;place-items:center;z-index:2}' + N + '.s1c .s1pk svg' + X + '{width:20px;height:20px}' +
    P + '.s1c .s1mp' + X + '{position:absolute;right:6px;top:-58px;height:44px;padding:0 16px 0 13px;border-radius:22px;border:1.5px solid rgba(242,237,227,.5);background:rgba(30,26,28,.93);box-shadow:0 4px 14px rgba(0,0,0,.4);color:#F2EDE3;display:flex!important;align-items:center;gap:7px;font:700 15px/1 var(--text,"Bricolage Grotesque"),sans-serif;visibility:visible!important;opacity:1!important;z-index:3}' + P + '.s1c .s1mp svg' + X + '{width:19px;height:19px;flex:none}' +
    'html.s1.pkgl-on.pkgl-front #pkgl#pkgl .s1c .s1pk' + X + '{display:none!important}' +
    'html.s1.pkgl-on.pkgl-half:not(.pkgl-front) #pkgl#pkgl .s1c .s1pk' + X + '{display:none!important}' +
  '}';
  low += '@media (min-width:900px){#pkgl#pkgl .s1c :is(.s1mp,.s1pk)' + X + '{display:none!important}}';
  /* Dec 24 10:25 (Zale "Yes", picture farm_place_filter_by_name_mock_dec24_draft1.jpg): on the phone the filter sits beside the name, on guides and places alike,
     as the computer has it, so the row of neighborhoods runs the full width and none hides under the button. Design: The Farm's edit, for Studio's review. */
  low += '@media (max-width:899px){' + N + '.s1c .s1pk' + X + '{top:-52px!important}' + N + '.s1c .pkgl-embw' + X + '{z-index:4}' + N + '.s1c .pkgl-r1' + X + '{padding-right:54px!important}' +   /* the row of places sits above the title row so the button takes its own taps */
    N + '.s1c .pkgl-emb' + X + '{padding-right:16px!important;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent)!important;mask-image:linear-gradient(90deg,#000 calc(100% - 26px),transparent)!important}}';   /* the computer keeps the photo beside the map and its full-size buttons: no switch */
  /* THE COMPUTER'S SHORT PANEL (Zale Dec 23 10:46 to 10:53, picture farm_shorter_panel_dec23_draft1.png, version A). One title row: Share, the title in
     the middle, the filter. No "The Farm 2027" line and no description, so the photo gets the room. The days live on the schedule itself: they ride up
     with it and stop under the title, so nothing has to appear. Locked, Back takes Share's place and the title does not move. */
  var K = 'html.s1.pkgl-on:not(.pkgl-front) #pkgl#pkgl ';
  var desk = '@media (max-width:899px){#pkgl#pkgl :is(.s1rb,.s1dr)' + X + '{display:none!important}}@media (min-width:900px){' +
    K + '.s1c .s1k' + X + ',' + K + '.s1c :is(.pkgl-hk,.ds-ghook)' + X + ',' + PF + '.s1fd' + X + '{display:none!important}' +
    'html.s1.pkgl-front #pkgl#pkgl :is(.s1rb,.s1dr)' + X + '{display:none!important}' +
    K + '.s1c .pkgl-embw' + X + '{margin-top:12px!important}' +
    K + '.s1rb' + X + '{position:absolute;top:0;width:44px;height:44px;padding:0;border:0;background:none;color:#F2EDE3;display:grid;place-items:center;cursor:pointer;z-index:1}' +
    K + '.s1rb.sh' + X + '{left:-10px}' + K + '.s1rb.fl' + X + '{right:-10px;color:#F2CF62}' +
    K + '.s1rb.fl svg' + X + '{width:34px;height:34px;padding:7px;box-sizing:border-box;border-radius:50%;box-shadow:inset 0 0 0 1.5px #F2CF62}' +
    K + '.s1cap' + X + '[data-n]::after{content:attr(data-n);margin-left:10px;font:500 14px/1 var(--text,"Bricolage Grotesque"),sans-serif;letter-spacing:0;text-transform:none;color:#C9C2B5}' +
    K + '.s1dr' + X + '{position:sticky;top:var(--s1bh,68px);z-index:13;display:flex;gap:8px;margin:0;padding:0 24px 12px;pointer-events:auto}' + K + '.s1dr' + X + ':empty{display:none!important}' +
    K + '.s1dr button' + X + '{flex:1 1 0;min-width:0;height:44px;padding:0;border-radius:12px;border:1px solid rgba(242,237,227,.24);background:none;color:#CFC9BC;font:700 14px/1 var(--text,"Bricolage Grotesque"),sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}' + K + '.s1dr button b' + X + '{margin-left:6px;font:400 17px/1 var(--display,"Pickathon 2014"),sans-serif}' +
    K + '.s1dr button.on' + X + '{border-color:#F2CF62;background:rgba(242,207,98,.16);color:#F2CF62}' +
    /* once the days have stopped under the title, the title's glass reaches down behind them */
    K + '.s1b' + X + '::after{transition:bottom .16s ease}' + K + '.s1b.s1dk' + X + '::after{bottom:-56px}' + K + '.s1b.s1dk' + X + '::before{bottom:-66px}' +
  '}';
  var st = document.createElement('style'); st.id = 's1-farm'; st.textContent = css + big + low + desk; document.head.appendChild(st);
  var fh = 0; function fhSet() { var g = document.getElementById('pkgl'); if (!g || innerWidth < 900) return; var h = g.clientHeight; if (h && h !== fh) { fh = h; H.style.setProperty('--s1fh', h + 'px'); if (W && W.f) window.__s1LockMove(W.f); } }
  /* a guide with no neighborhood picked: scrolling on opens the one in the photo, as a pull up does on the phone */
  document.addEventListener('scroll', function (e) { if (innerWidth < 900 || !W || e.target !== W.sc || W.sc.scrollTop < 24 || W.picking) return; if (S().mode !== 'xp' || !G().pick) return; W.picking = 1; try { G().pick(); if (W.f) window.__s1LockMove(W.f); } catch (x) {} setTimeout(function () { if (W) W.picking = 0; }, 900); }, true);
  addEventListener('resize', fhSet); setInterval(fhSet, 400);
  var FL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><g data-pki="filter" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 8h8M17 8h3.5M3.5 16H7M12.5 16h8"/><circle cx="14.2" cy="8" r="2.6"/><circle cx="9.8" cy="16" r="2.6"/></g></svg>', SH = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="share" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g></svg>';
  var MP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="map" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 6.5 9 4.3l6 2.4 5.5-2.2v13L15 19.7l-6-2.4-5.5 2.2z"/><path d="M9 4.3v13M15 6.7v13"/></g></svg>', PH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="photos" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 7 6 4.5h12L20.5 7v10L18 19.5H6L3.5 17z"/><path d="M4 16.5 9.2 11l4.3 4.5 2.3-2.3 4.2 4"/><path d="M15.7 8.6h0" stroke-width="2.7"/></g></svg>';
  /* Map or Photos: one tap, and the bar follows (the title alone on the map) */
  function flip() { if (!W || !G().half) return; var to = H.classList.contains('pkgl-half') ? 0 : 1; try { G().half(to); } catch (x) {} if (phone() && S().mode !== 'front') small(!!to); dress(); if (G().fit) G().fit(); if (W.f) window.__s1LockMove(W.f); }
  var W = null;   /* what we hold on the Farm now */
  function G() { return window.__pkGlass || {}; }
  function S() { try { return G().state(); } catch (x) { return {}; } }
  function phone() { return matchMedia('(max-width:899px)').matches; }
  function row(C) { var h = C.querySelector('.pkgl-hd'); if (h) h.classList.add('pkgl-r1'); return C.querySelector('.pkgl-r1'); }   /* the guide's opening card names its title row differently */
  /* where the open panel's top edge rests at full height, whatever the page is doing now: the photo's frame ends just under it (Zale Dec 21 15:30) */
  window.__s1FarmTop = function () { if (!W || !W.C.offsetHeight) return 0; var cs = getComputedStyle(H), v = function (n) { return parseFloat(cs.getPropertyValue(n)) || 0; }, half = H.classList.contains('pkgl-half') && !H.classList.contains('pkgl-front'), bn = v('--s1bar') ? 1 : 0; if (H.classList.contains('s1small')) return W.top || 0;
    return (W.top = Math.max(500 - bn * 76, innerHeight - v('--s1tab') - v('--s1bar') - (H.classList.contains('pkgl-front') ? 0 : 58 - bn * 36)) - 10 - (W.C.offsetHeight - (half ? bn * 72 : 0))); };
  function rowBtn(k) { var b = document.createElement('button'); b.type = 'button'; b.className = 's1rb ' + k; b.setAttribute('aria-label', k === 'sh' ? 'Share' : 'Choose a neighborhood and a guide'); b.innerHTML = k === 'sh' ? SH : FL; b.onclick = function (e) { e.stopPropagation(); if (k === 'fl') { if (window.__s1Pick) window.__s1Pick(); return; } var q = W && W.C.querySelector('.s1k .sh'); if (q) q.click(); }; return b; }
  function dress() {   /* our small line and our copy of the title; run again whenever the Farm redraws its card */
    if (!W) return; var C = W.C, s = S(); W.md = s.mode; var gt = C.querySelector('.ds-gt'), r1 = row(C); if (!gt || !r1) return;
    var esc9 = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };   /* Dec 24: the gold line says what the page's own kicker says (the opening card: "Summer camp for your soul") */
    var k = C.querySelector('.s1k');
    if (!k) { k = document.createElement('div'); k.className = 's1k'; k.innerHTML = '<button type="button" class="sh" aria-label="Share">' + SH + '</button><p>' + esc9((C.querySelector('.ds-gk') || {}).textContent || 'The Farm \u00b7 2027') + '<span></span></p><button type="button" class="fl" aria-label="Choose a neighborhood and a guide">' + FL + '</button>';
      k.querySelector('.sh').onclick = function (e) { e.stopPropagation(); var u = location.href; try { if (navigator.share) navigator.share({ title: 'Pickathon \u00b7 The Farm', url: u }); else if (navigator.clipboard) navigator.clipboard.writeText(u); } catch (x) {} };
      k.querySelector('.fl').onclick = function (e) { e.stopPropagation(); if (window.__s1Pick) window.__s1Pick(); };
      r1.parentNode.insertBefore(k, r1.nextSibling); }
    var ew = C.querySelector('.pkgl-embw'), pk = C.querySelector('.s1pk');
    if (ew && (!pk || pk.parentNode !== ew)) { if (pk) pk.remove(); pk = document.createElement('button'); pk.type = 'button'; pk.className = 's1pk'; pk.setAttribute('aria-label', 'Choose a neighborhood and a guide'); pk.innerHTML = FL; pk.onclick = function (e) { e.stopPropagation(); if (window.__s1Pick) window.__s1Pick(); }; ew.appendChild(pk); }
    var mp = C.querySelector('.s1mp'), hf = H.classList.contains('pkgl-half');
    if (!mp) { mp = document.createElement('button'); mp.type = 'button'; mp.className = 's1mp'; mp.onclick = function (e) { e.stopPropagation(); flip(); }; C.appendChild(mp); }
    if (mp._h !== hf) { mp._h = hf; mp.innerHTML = (hf ? PH : MP) + '<span>' + (hf ? 'Photos' : 'Map') + '</span>'; mp.setAttribute('aria-label', hf ? 'Show the photos' : 'Show the map'); }
    var wd = words(s), u = s.n === 1 ? wd[1] : wd[2], n = s.mode === 'front' ? '' : s.mode === 'xp' ? 'The whole farm' : s.n ? s.n + (u ? ' ' + u : '') : '';
    n = n ? '\u00b7 ' + n : ''; var sp = k.querySelector('span'); if (sp.textContent !== n) sp.textContent = n;
    C.classList.add('s1c');
    if (!r1.querySelector('.s1rb')) r1.appendChild(rowBtn('sh')), r1.appendChild(rowBtn('fl'));
    /* the title is what is on, at every size and in every state: "Woods music", "Music"; never lineup or schedule (computers Dec 23 10:46, phone places 16:09, phone guides 18:23) */
    var lw = gt.querySelector('.ds-tlw'), lt = lw && lw.firstChild; if (lt && lt.nodeType === 3 && /^lineup$/i.test(lt.data.trim())) { lt.data = ''; var pv = lw.previousSibling; if (pv && pv.nodeType === 3) pv.data = pv.data.trim().replace(/\bDJ$/, 'DJs'); }
    if (W.f && W.f.cap) { var cn = s.mode === 'place' && s.n ? s.n + (u && wd[0].toLowerCase() !== wd[2] ? ' ' + u : '') : '';   /* "Builds 10", "Schedule 20 sets", "Lineup 12 vendors": the unit only when the heading doesn't already say it */ if (cn) { if (W.f.cap.getAttribute('data-n') !== cn) W.f.cap.setAttribute('data-n', cn); } else if (W.f.cap.hasAttribute('data-n')) W.f.cap.removeAttribute('data-n'); }
    var B = W.B, t = (gt.textContent || '').trim(), w = B.querySelector('.ds-wser'); if (w.textContent !== t) w.textContent = t;
    var lg = C.querySelector('.ds-glogo'), l2 = B.querySelector('.ds-glogo'); if (lg && l2._h !== lg.innerHTML) { l2._h = lg.innerHTML; l2.innerHTML = lg.innerHTML; }
    var D = s.mode === 'place' && G().days ? G().days() : [], sig = D.map(function (d) { return d.id + (d.on ? '*' : ''); }).join('|'), fd = B.querySelector('.s1fd');
    var dr = W.dr; if (dr._s !== sig) { dr._s = sig; dr.innerHTML = ''; D.forEach(function (d) { var b = document.createElement('button'); b.type = 'button'; b.className = d.on ? 'on' : ''; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', d.on ? 'true' : 'false'); b.innerHTML = '<i style="font-style:normal"></i><b></b>'; b.firstChild.textContent = d.w[0]; b.lastChild.textContent = d.w[1]; b.onclick = function () { day(d.id); }; dr.appendChild(b); }); }
    if (fd._s !== sig) { fd._s = sig; fd.innerHTML = ''; D.forEach(function (d) { var b = document.createElement('button'); b.type = 'button'; b.className = d.on ? 'on' : ''; b.innerHTML = '<i style="font-style:normal"></i><b></b>'; b.firstChild.textContent = d.w[0]; b.lastChild.textContent = d.w[1]; b.onclick = function () { day(d.id); }; fd.appendChild(b); });
      if (D.length) { var fb = document.createElement('button'); fb.type = 'button'; fb.className = 'fl'; fb.setAttribute('aria-label', 'Choose a neighborhood and a guide'); fb.innerHTML = FL; fb.onclick = function () { if (window.__s1Pick) window.__s1Pick(); }; fd.appendChild(fb); } }
  }
  /* the days have reached the title: the glass takes them in */
  function docked() { if (!W || phone()) return; var bh = W.B.offsetHeight; if (bh && W.bh !== bh) { W.bh = bh; W.lu.style.setProperty('--s1bh', bh + 'px'); } var on = !!W.dr.firstChild && W.B.classList.contains('ds-stuck') && W.dr.getBoundingClientRect().top <= W.B.getBoundingClientRect().bottom + 1; if (W.dk !== on) { W.dk = on; W.B.classList.toggle('s1dk', on); } }
  function day(id) { var sec = G().day && G().day(id); if (!sec || !W) return; var top = W.sc.scrollTop + sec.getBoundingClientRect().top - (phone() ? W.B.getBoundingClientRect().bottom + 8 : W.g.getBoundingClientRect().top + W.B.offsetHeight + W.dr.offsetHeight + 10); W.sc.scrollTo({ top: top, behavior: 'smooth' }); }
  /* the list's heading word and what its rows are called (Zale Dec 21 23:59: vendors, makers, practices, causes; Dec 23: Schedule, Lineup or Builds) */
  function words(s) {
    var e = s.e || '', w9 = G().words && G().words(); if (w9) return w9;   /* the Farm's own lists name themselves: At the bar, Arriving here */
    return /Art|Archit/.test(e) ? ['Builds', 'build', 'builds'] : /Mission/.test(e) ? ['Causes', 'cause', 'causes'] : /Sustain/.test(e) ? ['Practices', 'practice', 'practices']
      : s.timed ? ['Schedule'].concat(/Well|Family/.test(e) ? ['event', 'events'] : ['set', 'sets']) : /Food/.test(e) ? ['Lineup', 'vendor', 'vendors'] : /Craft/.test(e) ? ['Lineup', 'maker', 'makers'] : ['Lineup', '', ''];
  }
  function cap() {
    if (S().mode === 'place') return words(S())[0];
    var s = S(); if (s.mode === 'front') return ''; var ls = W.lu.getAttribute('data-dsh') || '';
    if (s.mode === 'xp') { var c9 = G().cap && G().cap(); if (c9) return c9; var nm = G().shown && G().shown() || '', nm = (nm && window.__dsPlace ? window.__dsPlace(nm) : nm).replace(/^The /, ''), g = s.e === 'DJs' ? 'DJs' : /Archit/.test(s.e || '') ? 'art' : (s.e || '').toLowerCase(); return /Sustain/.test(s.e || '') ? 'Practices' : nm ? nm + ' ' + g : ls; }   /* Sustainability belongs to the whole festival (Zale Dec 20 20:44): no neighborhood named until one is picked */   /* the shelf names the neighborhood in the photo, in the title's own words: "Woods music", never schedule */
    return s.timed ? ls : ls.replace(/ schedule$/i, ' lineup');
  }
  window.__s1Farm = function (g, C, sc, hero, front) {
    fhSet();
    if (!W || W.C !== C || !C.isConnected) {
      var lu = g.querySelector('.pkgl-list'), B = document.createElement('div'); B.className = 's1b s1nr ds-fold';
      B.innerHTML = '<div class="ds-wr1"><span class="ds-glogo"></span><p class="ds-wser"></p></div><div class="s1fd" role="tablist" aria-label="Days"></div>'; B.firstChild.appendChild(rowBtn('fl'));
      var dr = document.createElement('div'); dr.className = 's1dr'; dr.setAttribute('role', 'tablist'); dr.setAttribute('aria-label', 'Days');
      hero.appendChild(C);   /* into the page: its own scroll carries the panel */
      W = { g: g, C: C, sc: sc, hero: hero, lu: lu, B: B, dr: dr, ph: g.querySelector('.pkgl-ph') };
      /* Studio check Dec 23: a single jump (Space, Page Down, End) fires its one scroll event before the title is marked stuck, so the days were left without their glass and the list showed through the buttons. Look again once the jump has settled */
      var dkT = 0; sc.addEventListener('scroll', function () { docked(); clearTimeout(dkT); dkT = setTimeout(docked, 140); }, { passive: true });
      /* the Farm rewrites the list; our bar, heading and spacer go back in the same breath */
      new MutationObserver(function () { if (!W || W.lu !== lu) return; keep(); }).observe(lu, { childList: true });
      new MutationObserver(function () { if (window.__dsFarm) window.__dsFarm(); dress(); }).observe(C, { childList: true });   /* a redraw is dressed before it is ever painted */
      keep(); dress();
      W.f = window.__s1Lock(hero, C, B, lu, { any: 1, T: row(C), sc: sc, nr: true, cap: cap, grow: function () { return W.md === 'place' && phone() && H.classList.contains('pkgl-full') && !H.classList.contains('pkgl-front'); }, row: function () { return !!B.querySelector('.s1fd button'); }, sp: function () { return phone() && B.querySelector('.s1fd button') ? '16px' : ''; }, still: function () { return !H.classList.contains('pkgl-full') || S().mode !== 'place'; } });
      keep();
    }
    dress(); if (W.f) { W.f = window.__s1Lock(hero, C, W.B, W.lu, { T: row(C) }) || W.f; }
  };
  function keep() { var L = W.lu, f = W.f; if (L.firstChild !== W.B) L.insertBefore(W.B, L.firstChild); if (f) { if (f.sp.parentNode !== L || f.sp.previousSibling !== f.cap) { L.insertBefore(f.cap, W.B.nextSibling); L.insertBefore(f.sp, f.cap.nextSibling); } if (W.dr.parentNode !== L || W.dr.previousSibling !== f.sp) L.insertBefore(W.dr, f.sp.nextSibling); docked(); } }
  window.__s1FarmTap = function () { if (H.classList.contains('s1small')) { if (phone() && S().mode !== 'front') flip(); else small(false); return true; } return false; };
  /* ---- pulls ---- */
  var EZ = 'cubic-bezier(.32,.72,.2,1)', D = null;
  /* a tap (a guide, a neighborhood, Back) moves the panel the way a finger would: from where it was to where it rests, words fading in */
  var RM = matchMedia('(prefers-reduced-motion:reduce)');
  window.__s1FarmFlip = function () {
    if (!W || !W.C.isConnected || !phone() || !W.seen) { if (W) W.seen = H.classList.contains('pkgl-on'); return null; }
    var a = W.C.getBoundingClientRect(), s0 = S(), k0 = [s0.mode, s0.e, s0.n0].join('|'), t0 = (W.C.querySelector('.ds-gt') || {}).textContent, wasHalf = H.classList.contains('pkgl-half');
    return function () {
      if (RM.matches || !W.C.animate || !a.height) return; if (wasHalf && !H.classList.contains('pkgl-half')) H.classList.remove('s1small');
      var b = W.C.getBoundingClientRect(), d = a.top - b.top, t1 = (W.C.querySelector('.ds-gt') || {}).textContent; if (!b.height) return;
      if (W.an) { try { W.an.cancel(); } catch (x) {} W.an = null; b = W.C.getBoundingClientRect(); d = a.top - b.top; }
      if (Math.abs(d) > 1 && Math.abs(d) < 520) { W.busy = Date.now() + 340; W.C.style.setProperty('animation', 'none', 'important'); W.an = W.C.animate([{ translate: '0 ' + d + 'px' }, { translate: '0 0' }], { duration: 320, easing: EZ }); W.an.onfinish = function () { W.an = null; }; }
      if (t0 !== t1) [].forEach.call(W.C.children, function (k) { k.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); });
      if (wasHalf && !H.classList.contains('pkgl-half')) W.lu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    };
  };
  function small(on) { [].forEach.call(W.C.children, function (k) { k.style.removeProperty('visibility'); }); H.classList.toggle('s1small', !!on); }
  function mv(e) {
    if (!D || D.no || e.touches.length > 1) return; var t = e.touches[0], dx = t.clientX - D.x, dy = t.clientY - D.y;
    if (!D.pull) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dx) > Math.abs(dy)) { D.no = 1; return; }
      var s = S(), full = H.classList.contains('pkgl-full'), UP = dy < 0; D.y = t.clientY;
      /* a guide's or a place's low bar on the map: a pull up opens its photos, the same as its button (Zale 11:11). A pull down at the top goes back to the map (User Testing 12:23) */
      if (UP ? !full && s.mode !== 'front' : full && W.sc.scrollTop <= 1) { D.no = 1; W.busy = Date.now() + 340; flip(); return; }
      if (!UP || !(s.mode === 'front' || s.mode === 'xp') || !G().pick || !G().pick()) { D.no = 1; return; }
      D.pull = 1; if (W.f) window.__s1LockMove(W.f);   /* the page follows the finger down into the list */
    }
    if (e.cancelable) e.preventDefault(); W.sc.scrollTop = Math.max(0, D.y - t.clientY);
    clearTimeout(D.w); D.w = setTimeout(up, 2500);   /* a touch whose end never arrives (an iPhone can lose it at the edge) still comes to rest */
  }
  function up() {
    var d = D; D = null; if (!d) return; clearTimeout(d.w); d.t.removeEventListener('touchmove', mv); d.t.removeEventListener('touchend', up); d.t.removeEventListener('touchcancel', up);
    if (d.pull) window.__s1Rest();
  }
  document.addEventListener('touchstart', function (e) {
    if (!W || !W.C.isConnected || !H.classList.contains('pkgl-on') || !phone() || e.touches.length > 1 || Date.now() < (W.busy || 0)) return;
    var t = e.target; if (!t.closest || !(t === W.sc || onEdge(e) || t.closest('#pkgl .s1c') || t.closest('#pkgl .pkgl-hero') || t.closest('#pkgl .pkgl-ph'))) return;   /* W.sc itself: the drawer's peeking edge, its title and handle */
    var p = e.touches[0]; D = { t: t, x: p.clientX, y: p.clientY };
    t.addEventListener('touchmove', mv, { passive: false }); t.addEventListener('touchend', up); t.addEventListener('touchcancel', up);   /* on the thing touched, so a redraw can't lose the pull */
  }, { capture: true, passive: true });
  /* at rest the title lies over the list's first row, so a finger on the title lands on that row: inside the list and at or below the title's top still means the title */
  function onEdge(e) { var y = e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY; return !!(W && W.f && W.sc.scrollTop <= 1 && e.target.closest && e.target.closest('#pkgl .pkgl-list') && y >= W.f.cap.getBoundingClientRect().top); }
  /* a tap on the drawer's peeking edge opens it, like the closed drawer on every page (User Testing Dec 26: the title did nothing). On a guide it first opens the neighborhood it names */
  document.addEventListener('click', function (e) {
    if (!W || !W.f || !phone() || !(e.target === W.sc || onEdge(e)) || !H.classList.contains('pkgl-full') || W.sc.scrollTop > 1 || e.clientY < W.f.cap.getBoundingClientRect().top) return;
    e.stopPropagation(); e.preventDefault();   /* never opens the hidden row under the title */
    var m = S().mode; if (m === 'xp' && G().pick) G().pick(); else if (m !== 'place') return;
    setTimeout(function () { if (!W || !W.f) return; dress(); window.__s1LockMove(W.f); W.sc.scrollTo({ top: Math.ceil(W.f.y2) + 1, behavior: RM.matches ? 'auto' : 'smooth' }); }, 60);   /* once its days are drawn, so it stops on the first one */
  }, true);
  /* leaving the map, or a new guide or place: never left at the smallest height by accident */
  setInterval(function () { if (W && !H.classList.contains('pkgl-on')) W.seen = false; if (H.classList.contains('s1small') && !H.classList.contains('pkgl-half')) H.classList.remove('s1small'); if (W && phone() && H.classList.contains('pkgl-on') && H.classList.contains('pkgl-half') && !H.classList.contains('s1small') && S().mode !== 'front') { small(true); dress(); } }, 300);
})();
