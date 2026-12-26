/* ONE LOCK (Zale Dec 22 12:58 to 16:22: "it's literally every series"; standard: photo-catalog/design_specs/shelf_standard_dec22_draft1.md,
   sections 2 to 4). One piece of code for the 2027 Lineup, every past summer and every Watch series on the phone:
   - the glass panel rides up with the finger and nothing inside it changes size;
   - its title row stops between Back and the ticket (the browser holds it there itself, position: sticky, so it never shakes);
   - everything under the title keeps sliding up and tucks behind it, words first; the controls are the panel's last row and the real ones;
   - locked: title, then one row (the 2027 schedule adds the days); pulling down plays it in reverse;
   - it rests open or locked, never between.
   0014 finds the cards and hands them over: __s1Lock(op, C, B, lu). C = the panel on the photo, B = the page's own bar, lu = the list. */
(function () {
  if (!window.__S1) return;
  var SAFE = 'env(safe-area-inset-top,0px)', TT = 44, TP = 14, GAP = 10, ROW = 48, PB = 12, HL = TP + TT + GAP + ROW + PB, CAP = 58;
  var CSS = '@media (max-width:899px){' +
    /* the opening screen: photo and panel, then the shelf's own top edge peeks in */
    '.s1op:not(#z#z#z){height:calc(100svh - var(--s1tab,0px) - var(--s1bar,0px) - (58px - var(--s1bn,0)*36px))!important;min-height:calc(500px - var(--s1bar,0px))!important;max-height:none!important;overflow:visible!important;overflow-anchor:none}' +
    '.s1op .gl-on:not(#z#z),.s1op .sx-glon:not(#z#z){bottom:var(--ds-capb,218px)!important}' +
    '.s1dim{position:absolute;inset:0;z-index:2;opacity:0;pointer-events:none}' +
    /* the panel */
    '.s1c:not(#z#z#z){position:absolute!important;left:8px!important;right:8px!important;top:auto!important;bottom:' + GAP + 'px!important;z-index:7!important;display:flex!important;flex-direction:column;box-sizing:border-box;margin:0!important;' +
      'padding:' + TP + 'px 16px calc(' + PB + 'px + var(--s1rw,' + (GAP + ROW) + 'px))!important;border-radius:26px!important;opacity:1;transform:none!important;visibility:visible;overflow:visible!important;transition:none!important}' +
    '.s1c.s1off:not(#z#z#z){visibility:hidden!important;pointer-events:none!important}' +
    '.s1c>*:not(#z#z){order:2}' +
    '.s1c>.ds-grow:not(#z#z){order:0;position:sticky!important;top:calc(' + SAFE + ' + 12px);z-index:3;display:flex!important;flex:0 0 ' + TT + 'px;height:' + TT + 'px;align-items:center;justify-content:center!important;gap:10px!important;margin:0!important;padding:0 38px!important;box-sizing:border-box;min-width:0}' +
    '.s1c>.ds-grow:not(#z#z)::before,.s1b .lub2:not(#z#z)::before,.s1b .ds-wr1:not(#z#z)::before,.s1cap::before{content:"";position:absolute;left:50%;top:-8px;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}' +
    '.s1c .ds-gttl:not(#z#z){flex:0 1 auto!important;width:auto!important;min-width:0;margin:0!important}' +
    '.s1c .ds-gt:not(#z#z),.s1b .lub-ser:not(#z#z),.s1b .ds-wser:not(#z#z){margin:0!important;font:400 var(--s1tf,21px)/1.1 var(--display,"Pickathon 2014",sans-serif)!important;letter-spacing:.02em!important;text-transform:uppercase;color:#F2EDE3;white-space:nowrap!important;overflow:visible!important;text-indent:0!important;animation:none!important;-webkit-mask:none!important;mask:none!important}' +
    '.s1c .ds-glogo:not(#z#z),.s1c .sx-gllogo:not(#z#z),.s1b .ds-glogo:not(#z#z),.s1b .sx-gllogo:not(#z#z){flex:0 0 36px!important;width:36px!important;height:36px!important;border-radius:9px!important;margin:0!important}' +
    '.s1c .gl-sh:not(#z#z),.s1c .sx-glpl:not(#z#z){margin:8px 0 0!important;text-align:left!important;max-height:none!important}' +
    '.s1c .gl-lr:not(#z#z),.s1c .sx-gllr:not(#z#z){margin:2px 0 0!important;padding:0!important;border:0!important;min-height:44px}' +
    '.s1c .sx-gllr:not(#z#z) *{white-space:nowrap}' +
    /* the page's own bar: it lies exactly over the panel's last row, so its controls are the panel's controls */
    '.s1lu:not(#z#z#z){padding-top:0!important;position:relative!important;z-index:8!important;margin-top:calc(-' + (HL + GAP - GAP - ROW) + 'px - var(--s1rw,' + (GAP + ROW) + 'px))!important;min-height:100svh!important;background:linear-gradient(transparent 0,transparent calc(var(--s1rw,' + (GAP + ROW) + 'px) + ' + (HL + 22 - ROW) + 'px),var(--s1bg,#2B2628) calc(var(--s1rw,' + (GAP + ROW) + 'px) + ' + (HL + 22 - ROW) + 'px))!important;pointer-events:none}' +
    '.s1lu>*{pointer-events:auto}' +
    '.s1lu:not(#z)::before{content:"";position:absolute;left:0;right:0;top:calc(var(--s1rw,' + (GAP + ROW) + 'px) + ' + (HL - ROW) + 'px);height:22px;border-radius:22px 22px 0 0;background:var(--s1bg,#2B2628);box-shadow:inset 0 1px 0 rgba(255,255,255,.12);pointer-events:none}' +
    '.s1b:not(#z#z#z){position:sticky!important;top:calc(' + SAFE + ' - 2px)!important;z-index:12!important;display:flex!important;flex-direction:column;box-sizing:border-box;margin:0 calc(8px - var(--s1lp,16px)) 0!important;padding:' + TP + 'px 16px ' + PB + 'px!important;' +
      'background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;border:0!important;border-radius:0!important;opacity:1!important;visibility:visible!important;transition:none!important;pointer-events:none!important}' +
    '.s1b .lub2:not(#z#z),.s1b .ds-wr1:not(#z#z){order:0;position:relative;display:flex!important;height:' + TT + 'px;flex:0 0 ' + TT + 'px;min-height:0!important;align-items:center!important;justify-content:center!important;gap:10px!important;margin:0 0 ' + GAP + 'px!important;padding:0 38px!important;box-sizing:border-box;visibility:hidden}' +
    '.s1b .lub-fy:not(#z#z){display:flex;align-items:center;justify-content:center!important;gap:10px!important;min-width:0;max-width:100%}' +
    '.s1b .lub1:not(#z#z),.s1b .ds-wch:not(#z#z){order:1;height:' + ROW + 'px;flex:0 0 ' + ROW + 'px;align-items:center!important;margin:0!important;pointer-events:auto;box-sizing:border-box}' +
    '.s1b .ds-wch:not(#z#z){margin:0 -16px!important;padding:0 16px!important}' +
    '.s1b>.lub-sel:not(#z#z),.s1b>.ds-wsel:not(#z#z),.s1b>.lub-pr:not(#z#z){display:none!important}' +
    '.s1b.ds-stuck:not(#z#z#z){pointer-events:auto!important}' +
    '.s1b.ds-stuck .lub2:not(#z#z),.s1b.ds-stuck .ds-wr1:not(#z#z){visibility:visible}' +
    /* locked: the same glass, over the list's own color so nothing reads through it */
    '.s1b:not(#z#z#z)::before,.s1b:not(#z#z#z)::after{content:"";position:absolute;pointer-events:none;opacity:0}' +
    '.s1b:not(#z#z#z)::before{z-index:-2;left:-8px;right:-8px;top:-120px;bottom:calc(var(--s1rl,0px) - ' + GAP + 'px);height:auto;background:linear-gradient(var(--s1bg,#2B2628) calc(100% - 14px),transparent)}' +
    '.s1b:not(#z#z#z)::after{z-index:-1;left:0;right:0;top:0;bottom:var(--s1rl,0px);height:auto;border-radius:26px;background:rgba(62,56,58,.62);box-shadow:inset 0 .5px 0 rgba(255,255,255,.3),inset 0 0 0 .5px rgba(255,255,255,.12),0 14px 30px rgba(0,0,0,.35)}' +
    '.s1b.ds-stuck:not(#z#z#z)::before,.s1b.ds-stuck:not(#z#z#z)::after{opacity:1}' +
    /* the shelf's top: its own handle and what it holds */
    '.s1lu>.s1cap:not(#z#z#z){position:absolute!important;left:0;right:0;top:calc(var(--s1rw,' + (GAP + ROW) + 'px) + ' + (HL - ROW) + 'px);height:' + CAP + 'px;z-index:1;margin:0!important;padding:22px 20px 0!important;box-sizing:border-box;font:400 20px/1.1 var(--display,"Pickathon 2014",sans-serif);letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3;pointer-events:none;text-align:left}' +
    '.s1b.s1nr .ds-wch:not(#z#z),.s1b.s1nr .lub1:not(#z#z){display:none!important}.s1b.s1nr .ds-wr1:not(#z#z){margin-bottom:0!important}' +
    '.s1cap::before{top:9px}' +
    '.s1sp{height:' + (CAP + GAP) + 'px;pointer-events:none}' +
    /* 2027 schedule: the days join the locked panel; on the open one they wait. The clock sits under the panel */
    '.s1b .sgb:not(#z#z):not([hidden]){order:3;margin:' + GAP + 'px -24px 0!important;width:auto!important;background:none!important;border:0!important;border-radius:0!important;overflow:visible!important}' +
    '.s1b .sgb .pkpl-gsbd:not(#z#z){display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:8px!important;padding:0 24px ' + PB + 'px!important;border:0!important;visibility:hidden}' +
    '.s1b.ds-stuck .sgb .pkpl-gsbd:not(#z#z){visibility:visible}' +
    '.s1b .sgb .pkpl-gsbj:not(#z#z){flex-direction:row!important;gap:7px;min-height:44px!important;border:1px solid rgba(242,237,227,.24)!important;border-radius:12px!important;color:#CFC9BC}' +
    '.s1b .sgb .pkpl-gsbj.on:not(#z#z){border-color:#F2CF62!important;background:rgba(242,207,98,.16)!important;color:#F2CF62}' +
    '.s1b .sgb .pkpl-gsbj.on:not(#z#z)::after{display:none}.s1b .sgb .pkpl-gsbj b:not(#z#z){font-size:17px;color:inherit}.s1b .sgb .pkpl-gsbj small:not(#z#z){letter-spacing:.06em;color:inherit}' +
    '.s1b.s1sc:not(#z#z#z){padding-bottom:0!important}' +
    /* Dec 22: the hours start after the stage column, so each label stands over its own sets (they stood a column too far left) */
    '.s1b .sgb .pkpl-sgrw:not(#z#z){padding-left:var(--sgcol,86px)!important;box-sizing:border-box}' +
    /* Discoveries, Legends, Deep cuts: a tile carries year, series, band and song, so no ring on top of the words (R033, like the Lineup's own grid) */
    '.sx-glch~.sx-body .sx-er .sx-ring:not(#z#z),.sx-glch~.sx-body .sx-er .ds-card-play:not(#z#z){display:none!important}.sx-glch~.sx-body .sx-eps:not(#z){margin-top:0!important}' +
    /* THE COVER on the phone (Zale Dec 23 02:30 "Yes"; design_specs/cover_standard_dec23_draft1.md): the panel is not glass any more. The gold line and the
       headline stand on the poster and stay with it; the sheet slides up over them. The sheet's edge shows its handle and the first row, frosted gray;
       the choices wait in the bar until it locks. --cv runs 0 (open) to 1 (the sheet has reached the headline's top). */
    /* Dec 25 (Zale 08:48, "I've seen old pages"): with the player bar up the cover lost its whole height and three names of the bill. It gave up half, so the shelf's edge sat under the bar with its words
       hidden: two drawers, two handles (Zale Dec 25 20:32). ONE DRAWER (20:39 "Go with 1"): the bar is the bottom row of the shelf's own edge, so the cover ends above both */
    '.s1op.cv:not(#z#z#z#z){height:calc(100svh - var(--s1tab,0px) - var(--s1bar,0px) - 58px)!important}' +
    /* Dec 24 (Zale 11:22 "the image jerks up and down in the background", 11:28 rule: the photo is pinned): the cover is held in place by the browser
       itself (position: sticky) while the shelf slides over it. It used to scroll away and be pushed back by script on every scroll event, a frame late
       on a phone. The lock now reads how far the page has travelled from the cover's own place in the page (f.o0), not from where the cover is drawn. */
    '.s1op.cv.s1pin:not(#z#z#z#z){position:sticky!important;top:0!important}' +
    '.s1c.cv:not(#z#z#z#z){left:20px!important;right:20px!important;bottom:16px!important;padding:0!important;border-radius:0!important;background:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;pointer-events:none!important}' +
    '.s1c.cv::before,.s1c.cv::after{content:none!important}' +
    '.s1c.cv>*:not(.cvk):not(.cvh):not(#z#z#z){display:none!important}' +
    '.s1c.cv>.cvk{order:0;display:block;margin:0 0 8px;font:600 14px/1.25 var(--text,"Bricolage Grotesque",sans-serif);color:rgba(242,237,227,.94);text-shadow:0 1px 10px rgba(0,0,0,.7)}.s1c.cv>.cvk b{font-weight:800;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#F2CF62}' +
    '.s1c.cv>.cvh{order:1;display:flex;align-items:center;gap:12px;margin:0;color:#F2EDE3;text-shadow:0 2px 14px rgba(0,0,0,.55)}' +
    '.cvh .cvm{flex:none;display:grid;place-items:center}.s1c .cvh .cvm img:not(#z#z){height:84px!important;width:auto!important;max-width:none;display:block}' +
    '.s1c .cvh .cvm.tile{width:60px;height:60px;border-radius:14px;overflow:hidden;background:#F2EDE3}.s1c .cvh .cvm.tile img:not(#z#z#z){width:100%!important;height:100%!important;object-fit:contain}.s1c .cvh .cvm.tile i{display:block;width:82%;height:82%;background:#2B2628;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}' +
    '.s1c .cvh .cvt{display:block;font:400 30px/1.04 var(--display,"Pickathon 2014",sans-serif);letter-spacing:.02em;text-transform:uppercase;text-wrap:balance}' +
    '.s1c .cvh .cvt .cvpk{display:block;font:400 19px/1.1 var(--display,"Pickathon 2014",sans-serif);letter-spacing:.2em;margin:0 0 -.1em}.s1c .cvh .cvt.cvy{font-size:56px;line-height:1.14}' +
    '.s1b.cv:not(.ds-stuck) .lub1:not(#z#z#z),.s1b.cv:not(.ds-stuck) .ds-wch:not(#z#z#z),.s1b.cv:not(.ds-stuck) .sgb:not(#z#z#z){visibility:hidden!important;pointer-events:none!important}' +
    '.s1op.cv .ss-r .sstv:not(#z#z#z#z#z){display:none!important}.s1op.cv .ss-r .ssn.cvon:not(#z#z#z#z#z){color:#F2CF62!important;-webkit-text-fill-color:#F2CF62!important}.s1op.cv .ss-r .ssn.cvon::before{content:"";display:inline-block;border:.3em solid transparent;border-left:.48em solid #F2CF62;border-right:0;margin-right:.3em;vertical-align:.06em}' +
    '.s1op.cv .gl-nm .gl-nk:not(#z#z#z#z){display:none!important}.s1op.cv .gl-nm>b.cvon:not(#z#z#z#z){color:#F2CF62!important}.s1op.cv .gl-nm>b.cvon::before{content:"";display:inline-block;border:.3em solid transparent;border-left:.48em solid #F2CF62;border-right:0;margin-right:.3em;vertical-align:.06em}' +
    /* Dec 24 (Zale 11:36 "Edge + words", 14:21 "way more clear"): at rest the peek is the shelf's lit top edge, its handle at one fixed brightness and ONE
       readable line (what the shelf holds, and how many; the words are set by the cover template, 0018). The strip takes the photo's hue (--s1tn, clamped
       dark, set by 0018) and nothing of the list shows through it; hue and line clear over the first fifth of the pull (--cv), as the list comes up. */
    '.s1lu.cv>.s1cap:not(#z#z#z#z){border-radius:22px 22px 0 0;letter-spacing:.06em;color:rgba(242,237,227,calc(1 - 2*var(--cv,0)))!important;background:var(--s1tn,#1b1718);background:color-mix(in srgb,var(--s1tn,#1b1718) clamp(0%,calc((1 - var(--cv,0))*200%),100%),transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,calc(.22*(1 - var(--cv,0))));white-space:nowrap;overflow:hidden}' +
    '.s1lu.cv>.s1cap[data-n]::after{content:attr(data-n);margin-left:10px;font:600 15px/1 var(--text,"Bricolage Grotesque",sans-serif);letter-spacing:0;text-transform:none;color:rgba(185,179,166,calc(1 - 2*var(--cv,0)))}' +
    '.s1lu.cv.cv1>.s1cap:not(#z#z#z#z#z){background:none}' +
    /* one drawer: with the player up the shelf's edge runs on down behind it, a thin line between the two rows. It clears with the pull like the edge itself */
    '.s1lu.cv>.s1cap:not(#z#z#z#z){height:calc(58px + var(--s1bn,0)*(var(--s1bar,0px) + 2px))!important}' +
    '.s1lu.cv>.s1cap:not(#z#z#z#z)>i{display:block;position:absolute;left:16px;right:16px;top:58px;height:1px;background:rgba(242,237,227,calc(.16*var(--s1bn,0)*(1 - var(--cv,0))))}' +
    '.s1lu.cv>.s1sp:not(#z#z){height:30px!important}' +
    /* THE DRAWER GROWS ITS OWN TOP (Zale Dec 26 02:50: "it should actually grow out of the handle as we pull up", not "materialize at the top"; replaces the
       fade of Dec 23). One piece from the first touch: the drawer's top edge rises above the list as you pull (--s1g 0 at rest, 1 locked), its one handle
       always on that edge, and the title row, then the choices, come up out of it, in the drawer's own color. Nothing fades and nothing floats over the
       photo. As it locks the same shape draws in to the glass panel. --s1gh is the panel's height */
    '.s1b.cv:not(#z#z#z#z){--s1gx:calc((1 - var(--s1g,0))*(var(--s1gh,128px) + ' + GAP + 'px))}' +
    '.s1b.cv:not(.ds-stuck):not(#z#z#z#z){clip-path:inset(var(--s1gx) -8px calc(100% - var(--s1gh,128px) - ' + GAP + 'px) -8px round 22px 22px 0 0)}' +
    '.s1b.cv:not(.ds-stuck):not(#z#z#z#z)::before{opacity:0}' +
    '.s1b.cv.ds-stuck:not(#z#z#z#z)::before{bottom:calc(var(--s1rl,0px) - ' + (GAP + 26) + 'px)}' +   /* the moment it locks no name on the photo shows between the panel and the list */
    '.s1b.cv:not(#z#z#z#z)::after{transition:left .18s ease-out,right .18s ease-out,bottom .18s ease-out,border-radius .18s ease-out,background-color .18s ease-out}' +
    '.s1b.cv:not(.ds-stuck):not(#z#z#z#z)::after{opacity:1;top:var(--s1gx);left:-8px;right:-8px;bottom:calc(100% - var(--s1gh,128px) - 36px);border-radius:22px 22px 0 0;background:var(--s1bg,#2B2628);background:color-mix(in srgb,var(--s1tn,#1b1718) calc((1 - var(--cv,0))*100%),var(--s1bg,#2B2628));box-shadow:inset 0 1px 0 rgba(255,255,255,.2);transition:none}' +
    '.s1b.cv:not(.ds-stuck) .lub2:not(#z#z#z),.s1b.cv:not(.ds-stuck) .ds-wr1:not(#z#z#z){visibility:visible;transform:translate3d(0,var(--s1gx),0)}' +
    '.s1b.cv:not(.ds-stuck) .lub1:not(#z#z#z#z),.s1b.cv:not(.ds-stuck) .ds-wch:not(#z#z#z#z){visibility:visible!important;transform:translate3d(0,var(--s1gx),0)}' +   /* seen as it rises, not usable until it locks */
    '.s1b.cv:not(.ds-stuck) .lub2:not(#z#z#z)::before,.s1b.cv:not(.ds-stuck) .ds-wr1:not(#z#z#z)::before{display:block;top:-5px}' +
    '.s1lu.cv.s1gr>.s1cap:not(#z#z)::before{visibility:hidden}.s1lu.cv.s1gr:not(#z)::before{border-radius:0;box-shadow:none}.s1lu.cv.s1gr>.s1cap:not(#z#z#z#z#z){box-shadow:none}' +   /* one handle: it has moved up with the edge */
    '.s1lu.cv:not(.cv1)>*:not(.s1b):not(.s1cap):not(.s1sp):not(#z){filter:grayscale(calc((1 - var(--cvk,0))*.92)) brightness(calc(.52 + var(--cvk,0)*.48));opacity:calc(var(--cvk,0)*5)}'   /* at rest the peek is the handle on a clean strip: a third of one photo read as a broken picture (fresh eyes, Dec 23) */ +
    '.s1n0 .lub-n{display:none!important}' +
    '.s1b .lub-dd:not(#z#z){top:calc(100% - var(--s1rl,0px) + 6px)!important;left:0!important;right:0!important;width:auto!important;pointer-events:auto}' +
    '}';
  var L = [];
  try { window.CSS.registerProperty({ name: '--cvk', syntax: '<number>', inherits: false, initialValue: '0' }); } catch (x) {}   /* stays on the row it is set on */
  function scr() { return document.getElementById('pk-scroll-phone'); }
  function col(e) { while (e) { var c = getComputedStyle(e).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; e = e.parentElement || (e.getRootNode && e.getRootNode().host); } return '#2B2628'; }
  /* a place on the Farm has the growing drawer too, but only over its photos (X.grow says when). Its panel then stays on the photo and the drawer covers it */
  function grow(f) {
    if (!f.X.grow) return; var on = !!f.X.grow(); if (f.gw === on) return;
    f.gw = on; f.pin = on ? 1 : 0; f.o0 = f.nr = f.oy = f.cz = f.g4 = null; f.op.classList.toggle('s1pin', on);
    [f.B, f.lu].forEach(function (e) { e.classList.toggle('cv', on); e.style.setProperty('--s1tn', 'var(--s1bg)'); }); f.B.style.setProperty('--s1bg', f.lu.style.getPropertyValue('--s1bg')); f.lu.classList.remove('s1gr', 'cv1');
    if (on) { f.C.style.translate = ''; [].forEach.call(f.op.children, function (k) { if (k !== f.C) k.style.transform = ''; }); }
  }
  function add(op, C, B, lu, X) {
    var f = op._s1l; X = X || {};
    if (!f) {
      if (!X.any && !matchMedia('(max-width:899px)').matches) return null;
      var R = op.getRootNode(); if (!(R.getElementById && R.getElementById('s1-lock'))) { var st = document.createElement('style'); st.id = 's1-lock'; st.textContent = X.any ? CSS.replace('@media (max-width:899px){', '@media all{') : CSS; (R.head || R).appendChild(st); }
      f = op._s1l = { op: op, C: C, B: B, lu: lu, T: X.T || C.querySelector('.ds-grow'), sc: X.sc || null, X: X };
      lu.style.setProperty('--s1bg', col(lu)); lu.style.setProperty('--s1lp', (parseFloat(getComputedStyle(lu).paddingLeft) || 0) + 'px');
      f.dim = document.createElement('i'); f.dim.className = 's1dim'; f.dim.style.background = col(lu); op.insertBefore(f.dim, op.firstChild);
      f.cap = document.createElement('p'); f.cap.className = 's1cap'; f.sp = document.createElement('div'); f.sp.className = 's1sp';
      lu.insertBefore(f.sp, B.nextSibling); lu.insertBefore(f.cap, f.sp);
      op.classList.add('s1op'); C.classList.add('s1c'); B.classList.add('s1b'); lu.classList.add('s1lu'); lu.style.marginLeft = lu.style.marginLeft;
      /* the cover (not the Farm's column, which keeps its panel) */
      if (!X.any && window.CSS && window.CSS.supports && window.CSS.supports('position', 'sticky')) { f.pin = 1; op.classList.add('s1pin'); }
      if (!X.any) { f.k = document.createElement('p'); f.k.className = 'cvk'; f.h = document.createElement('h2'); f.h.className = 'cvh'; C.appendChild(f.k); C.appendChild(f.h); [op, C, B, lu].forEach(function (e) { e.classList.add('cv'); }); }
      /* the filter opens from the locked panel, where it has the screen */
      B.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.lub-f'); if (!b || f.on || f.pass) return;
        e.stopPropagation(); e.preventDefault(); go(f, 1); var n = 0, t = setInterval(function () { if (f.on || ++n > 14) { clearInterval(t); f.pass = 1; b.click(); f.pass = 0; } }, 60);
      }, true);
      L.push(f);
    }
    if (X.T) f.T = X.T;
    words(f); move(f);
    return f;
  }
  /* the title says what is picked; one size, whatever the page, that fits between Back and the ticket */
  function words(f) {
    grow(f);
    var B = f.B, C = f.C, nm = B.querySelector('.lub-nm'), t = C.querySelector('.ds-gt'), s = B.querySelector('.lub-ser,.ds-wser'), x = nm ? (nm.textContent || '').trim() : t ? t.textContent : '';
    if (nm) { x = x.replace(/^(\d{4}) (lineup|schedule)$/i, '$1 music $2'); if (f.h) x = x.replace(/^(\d{4}) (?:music )?(?:lineup|schedule)$/i, 'Pickathon $1'); }
    if (f.h && x && f.hx !== x) {
      f.hx = x; f.h.textContent = '';
      var lg = C.querySelector('.ds-glogo,.sx-gllogo'), yr = /^pickathon (\d{4})$/i.exec(x), mk = document.createElement('span'), tt = document.createElement('span'); mk.className = 'cvm'; tt.className = 'cvt' + (yr ? ' cvy' : '');
      if (f.op.classList.contains('ss-27')) mk.innerHTML = '<img src="logo27-bat-only.png" alt="">'; else if (lg) { mk.className = 'cvm tile'; mk.innerHTML = lg.innerHTML; }
      if (mk.firstChild) f.h.appendChild(mk);
      if (yr) { var sm = document.createElement('span'); sm.className = 'cvpk'; sm.textContent = 'Pickathon'; tt.appendChild(sm); tt.appendChild(document.createTextNode(yr[1])); } else tt.textContent = x;
      f.h.appendChild(tt);
    }
    if (x && t && t.textContent !== x) t.textContent = x;
    if (x && s && s.textContent !== x) s.textContent = x;
    if (t && x && (f.tx !== x || f.tw !== C.clientWidth) && C.clientWidth) {
      f.tx = x; f.tw = C.clientWidth; var room = C.clientWidth - 32 - 76 - 58;
      f.op.style.setProperty('--s1tf', '21px'); var w = t.scrollWidth, z = w > room ? Math.max(12, Math.floor(21 * room / w * 10) / 10) : 21;
      f.op.style.setProperty('--s1tf', z + 'px'); f.lu.style.setProperty('--s1tf', z + 'px');
      if (document.fonts && document.fonts.status !== 'loaded') f.tx = '';
    }
    /* one season and nothing to choose: the panel is its title (Zale 16:26, series with and without seasons) */
    var ch = B.querySelector('.ds-wch'), nr = f.X.nr ? !(f.gw && f.X.row && f.X.row()) : (!!ch && ch.querySelectorAll('.sx-chip').length < 2);
    if (f.nr !== nr) { f.nr = nr; B.classList.toggle('s1nr', nr); [C, f.lu].forEach(function (e) { e.style.setProperty('--s1rw', nr || (f.gw && e === C) ? '0px' : (GAP + ROW) + 'px'); }); }
    /* nothing filtered: no number on the filter button (it counted 'Music' itself as a pick) */
    var fb = B.querySelector('.lub-f'), ft = B.querySelector('.lub-t'); if (fb && ft) fb.classList.toggle('s1n0', /^(all music|music|everything)$/i.test((ft.textContent || '').trim()));
    var sc = f.lu.classList.contains('sch'), n = (C.textContent || '').match(/(\d+)\s+(acts?|sets?|episodes?|films?|videos?|classes|dinners?|vendors?)\b/i), c2 = B.querySelector('.lub-c'), m = c2 && /of (\d+)/.exec(c2.textContent || '');
    /* every act on the page counts, with a video or without (2026 said 5 acts; it has 70) */
    var tl = f.lu.querySelectorAll('.ss-c[data-an]:not([hidden])').length; if (tl) m = [0, tl];
    var day = sc && B.querySelector('.pkpl-gsbj.on'), cp = day ? (day.getAttribute('aria-label') || '').split(' ')[0] : m ? 'All ' + m[1] + ' acts' : n ? n[0] : '';
    if (f.X.cap) cp = f.X.cap(); if (cp && (!f.h || sc) && f.cap.textContent !== cp) { f.cap.textContent = cp; f.cap.removeAttribute('data-n'); }   /* on a cover the peek's words are the cover template's (0018) */
    if (f.h) { if (!f.ln) f.ln = document.createElement('i'); if (f.ln.parentNode !== f.cap) f.cap.appendChild(f.ln); lit(f); }
    if (f.k) { var kn = tl ? tl + ' acts' : n ? n[0] : '', kt = (f.op.classList.contains('ss-27') ? 'Aug 5\u20138, 2027|' : '|') + kn; if (f.kt !== kt) { f.kt = kt; f.k.textContent = ''; var kb = document.createElement('b'); kb.textContent = f.op.classList.contains('ss-27') ? 'Aug 5\u20138, 2027' : kn; f.k.appendChild(kb); if (f.op.classList.contains('ss-27') && kn) f.k.appendChild(document.createTextNode(' \u00b7 ' + kn)); } }
    B.classList.toggle('s1sc', sc);
    if (sc) { var cl = f.lu.querySelector('.pkpl-sgg .pkpl-sgs'), cw = cl ? Math.round(cl.getBoundingClientRect().width) : 0; if (cw && f.cw !== cw) { f.cw = cw; B.style.setProperty('--sgcol', cw + 'px'); } }
    var rail = sc && B.querySelector('.sgb .pkpl-sgrw'), rl = rail ? rail.offsetHeight : 0;
    if (f.rl !== rl) { f.rl = rl; B.style.setProperty('--s1rl', rl + 'px'); }
    var sp = sc ? '0px' : f.X.sp ? f.X.sp() : ''; if (f.sp.style.height !== sp) f.sp.style.height = sp;
    var cb = Math.round(f.op.getBoundingClientRect().bottom - C.getBoundingClientRect().top + 14) + 'px'; if (f.cb !== cb) { f.cb = cb; f.op.style.setProperty('--ds-capb', cb); }
  }
  /* the cover: the band on screen is the lit name in the bill; the photo changes by itself, so this looks again twice a second */
  function lit(f) { var who = ((f.op.querySelector('.gl-pf b,.sx-glpf b') || {}).textContent || '').trim().toLowerCase(); if (f.who === who) return; f.who = who; [].forEach.call(f.op.querySelectorAll('.ss-r .ssn,.gl-nm>b'), function (q) { q.classList.toggle('cvon', !!who && (q.getAttribute('data-an') || q.textContent || '').trim().toLowerCase() === who); }); if (window.__cvPass) window.__cvPass(); }
  window.__cvLit = function () { L.forEach(function (f) { if (f.h && f.op.isConnected && f.op.offsetHeight) lit(f); }); };   /* called by the page in the frame the photo changes */
  setInterval(function () { if (document.hidden) return; L.forEach(function (f) { if (f.h && f.op.isConnected && f.op.offsetHeight) lit(f); }); mark(resting()); }, 500);
  var S = window.__s1LkS = { any: false, ns: false, pm: 0 };
  function move(f) {
    if (!f.op.isConnected || !f.op.offsetHeight || !f.T) return; if (f.X.grow && f.gw !== !!f.X.grow()) words(f);
    var O = f.X.any && f.sc && innerWidth >= 900 ? f.sc.getBoundingClientRect().top : 0, or = f.op.getBoundingClientRect(), br = f.B.getBoundingClientRect(), vt = f.pin ? place(f) : or.top, y = Math.max(0, Math.round(O - vt));   /* O: on a computer the Farm's column starts lower than the window */
    /* the panel's bottom edge is where the bar's own row ends: locked when the bar has reached its place */
    var P = parseFloat(getComputedStyle(f.B).top) || 0, hl = HL - (f.nr ? GAP + ROW : 0), b0 = vt + or.height - O - (hl + GAP), on = y > 0 && b0 <= P + 0.5, h0 = f.C.offsetHeight, y1 = or.height - GAP - h0 - P, y2 = or.height - hl - GAP - P;
    f.y = y; f.y1 = y1; f.y2 = y2; f.see = or.right > 1 && or.left < innerWidth - 1;
    var tb = !f.pin && f.oy !== y ? f.T.getBoundingClientRect().bottom + 2 : 0;   /* every place is read before anything is written: a read after a write makes the phone lay the page out again */
    if (f.oy !== y) {
      f.oy = y;
      if (!f.pin) [].forEach.call(f.op.children, function (k) { if (k !== f.C) k.style.transform = y ? 'translate3d(0,' + Math.min(y, y2 + 400) + 'px,0)' : ''; });
      if (f.h || f.gw) { if (!f.pin) f.C.style.translate = y ? '0 ' + Math.min(y, y2 + 400) + 'px' : ''; var cz = Math.round(Math.max(0, Math.min(1, y / Math.max(60, y2 * .2))) * 100) / 100, kn9 = f.lu.children.length; if (f.cz !== cz || (f.kn !== kn9 && cz < 1)) { f.cz = cz; f.kn = kn9;
        /* the fade goes to the pieces that use it. On the list itself every act in it (1,100 elements) was restyled on every frame of the pull (Dec 26) */
        [].forEach.call(f.lu.children, function (k) { k.style.setProperty(k === f.B || k === f.cap ? '--cv' : '--cvk', cz); }); f.lu.classList.toggle('cv1', cz === 1); } }
      var a = Math.max(0, Math.min(1, y / Math.max(1, y1 * .7)));
      [].forEach.call(f.op.children, function (k) { if (k !== f.C && k !== f.dim && !/ss-ph|sx-glp|ss-fd/.test(k.className) && k.tagName !== 'IMG' && k.tagName !== 'VIDEO') k.style.opacity = y ? String(Math.max(0, 1 - a * 1.4)) : ''; });
      f.dim.style.opacity = String(y <= y1 ? (.3 * Math.max(0, y / Math.max(1, y1))).toFixed(3) : Math.min(1, .3 + .7 * (y - y1) / Math.max(1, y2 - y1)).toFixed(3));
      /* words tuck behind the title: each is cut exactly at the title row's lower edge. A pinned panel does not move, so nothing tucks */
      if (!f.pin) [].map.call(f.C.children, function (k) { return k === f.T || y <= y1 ? 0 : Math.max(0, tb - k.getBoundingClientRect().top); }).forEach(function (c, i) { var k = f.C.children[i], v = c > 0 ? 'inset(' + Math.min(c, 400).toFixed(1) + 'px -20px -20px -20px)' : ''; if (k !== f.T && k.style.clipPath !== v) { k.style.clipPath = v; k.style.webkitClipPath = v; } });
    }
    if (f.h || f.gw) { var g4 = on ? 1 : Math.round(Math.max(0, Math.min(1, y / Math.max(1, y2))) * 1000) / 1000; if (f.gh !== hl) { f.gh = hl; f.B.style.setProperty('--s1gh', hl + 'px'); } if (f.g4 !== g4) { f.g4 = g4; f.B.style.setProperty('--s1g', g4); f.lu.classList.toggle('s1gr', g4 > 0); } }
    if (f.on !== on) { f.on = on; f.B.classList.toggle('ds-stuck', on); f.C.classList.toggle('s1off', on); }
  }
  /* where a pinned cover would be if it scrolled with the page: its parent's place plus its own offset in the parent (measured once per width, with the pin off for that one read) */
  function place(f) {
    var pr = f.op.parentNode && f.op.parentNode.getBoundingClientRect ? f.op.parentNode : f.op.getRootNode().host, w = f.op.clientWidth, st = pr === f.sc ? pr.scrollTop : 0;   /* the Farm's page is its own scroller */
    if (f.o0 == null || f.ow !== w) { f.ow = w; f.op.classList.remove('s1pin'); f.o0 = f.op.getBoundingClientRect().top - pr.getBoundingClientRect().top + st; f.op.classList.add('s1pin'); }
    return pr.getBoundingClientRect().top + f.o0 - st;
  }
  function mark(od) { if (S.od !== od) { S.od = od; document.documentElement.classList.toggle('s1od', od); } }
  /* a page without a shelf must never keep the bar's see-through dress: off as the address changes, back on by the page that has a cover */
  function resting() { return innerWidth < 900 && L.some(function (f) { return f.h && f.y <= 1 && f.see && f.op.isConnected && f.op.offsetHeight; }); }
  window.addEventListener('hashchange', function () { mark(false); [60, 200, 450].forEach(function (t) { setTimeout(function () { mark(resting()); }, t); }); });
  function pass() {
    var any = false, ns = false, pm = 0, any0 = false;
    L = L.filter(function (f) { return f.op.isConnected; });
    L.filter(function (f) { return f.op.offsetHeight; }).forEach(function (f) { move(f); if (f.h && f.y <= 1 && f.see) any0 = true; if (f.on) any = true;  if (f.y > f.y1 - 70) ns = true; pm = Math.max(pm, f.on ? 1 : Math.min(1, f.y / Math.max(1, f.y1))); });
    S.any = any; S.ns = ns; S.pm = pm;
    mark(innerWidth < 900 && any0);   /* the shelf rests at its edge: the player bar is its bottom row (0016 dresses it) */
  }
  window.__s1LockPass = pass;
  /* between its two resting places: a touch there catches the drawer, it is never a tap on what lies under the finger (0190 asks) */
  window.__s1Mid = function () { return innerWidth < 900 && L.some(function (f) { return f.op.isConnected && f.op.offsetHeight && f.y > 1 && !f.on; }); };
  window.__s1Lock = add;
  window.__s1Rest = function () { tch = false; /* called as the finger lifts: when the thing touched was redrawn away (the opening page's words), the document never hears that lift */ clearTimeout(idle); idle = setTimeout(rest, 60); };
  window.__s1LockMove = function (f) { f.oy = null; words(f); move(f); };
  /* two resting places. When the scroll has come to rest between them, it goes on to the one it was heading for */
  var tch = false, last = 0, dir = 1, idle = 0, busy = 0;
  function cur() { return L.filter(function (f) { return f.op.isConnected && f.op.offsetHeight; })[0]; }
  function go(f, lock) { var s = f.sc || scr(); if (!s) return; var top = s.scrollTop - f.y + (lock ? Math.ceil(f.y2) + 1 : 0); busy = Date.now() + 700; s.scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  function rest() {
    if (tch || Date.now() < busy || window.__s1Hold || innerWidth >= 900) return;   /* no pulling to a stop on a computer */
    var f = cur(); if (!f || (f.X.still && f.X.still()) || f.y <= 1 || f.y >= f.y2) return;
    var p = f.y / f.y2; go(f, dir > 0 ? p > .12 : p > .88);
  }
  document.addEventListener('scroll', function (e) {
    var f0 = cur(), s = f0 && f0.sc || scr(); if (!s || e.target !== s) return;
    var t = s.scrollTop; if (t !== last) dir = t > last ? 1 : -1; last = t;
    clearTimeout(idle); idle = setTimeout(rest, 130);
  }, { capture: true, passive: true });
  document.addEventListener('touchstart', function () { tch = true; busy = 0; }, { capture: true, passive: true });
  ['touchend', 'touchcancel'].forEach(function (k) { document.addEventListener(k, function (e) { if (e.touches && e.touches.length) return; tch = false; clearTimeout(idle); idle = setTimeout(rest, 130); }, { capture: true, passive: true }); });
})();
