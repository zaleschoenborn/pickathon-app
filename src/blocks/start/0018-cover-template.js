/* COVER TEMPLATE, stage 1 (Zale Dec 23 12:15 to 13:42; checklist work/design_studio/cover_build_checklist_dec23_draft1.md; owned by Design: Sitewide Rules).
   One cover for the 2027 Lineup, past summers, series and artists. This file layers the Dec 23 decisions on ONE LOCK (0015 phone, 0017 computer).
   B1 B2 B5 B6 B7 (lineups): the bill is one band per row in the page's own order, all cream; the act on screen turns gold and grows in place to
       one fixed size; a real smallest size; "+ N more" at the end. The rows, their order and their booked size (--zt) are the page's (Lineup & Watch);
       this file only draws them. A2 A3: under the series name, the band on screen in gold and its hook; one play ring in the middle of the photo.
   A4: nothing dark lies over the cover photo. The photo stays crisp; letters carry their own tight shadow. The panel's dim (.s1dim) is not a wash:
       it is 0 at rest and only rises while the sheet is pulled up, so it stays.
   OPENING PAGES, ONE FAMILY (Zale Dec 24 14:21 "this is the way to go", locked 14:34 on opening_pages_one_family_phone_and_computer_dec24_draft2.jpg;
   his words are in the Dec 24 lines of the checklist). Phone and computer alike, lineups and Watch series:
   - title, then the act on screen with ONE play ring left of its name, then one line (lineups: the hook; series: the episode, then the hook);
     no ring in the middle of the photo, no gold triangle in the bill;
   - the caption block keeps one height, so nothing jumps when the photo turns;
   - the bill runs longer, in the page's own order (the list's tiles), down to a clear band above the title; "+ N more" counts what is left;
   - the shelf's peek is its handle and one readable line (the line itself is drawn by the lock blocks, 0015 and 0017). */
(function () {
  if (!window.__S1) return;
  var TS = '0 1px 2px rgba(0,0,0,.95),0 0 5px rgba(0,0,0,.8),0 0 11px rgba(0,0,0,.55)';
  var CSS =
    /* phone and computer: the cover's own washes are off */
    '.s1op.cv .ss-fd:not(#z#z#z),.s1op.cv .sx-glfd:not(#z#z#z),.s1op.cv .gl-scrim:not(#z#z#z),.s1op.cv .sx-glsc:not(#z#z#z),' +
    '.d1op.cv .ss-fd:not(#z#z#z),.d1op.cv .sx-glfd:not(#z#z#z),.d1op.cv .gl-scrim:not(#z#z#z),.d1op.cv .sx-glsc:not(#z#z#z){background:none!important;display:none!important}' +
    /* every word on the cover photo reads on its own */
    '.s1op.cv .ss-r .ssn:not(#z#z),.d1op.cv .ss-r .ssn:not(#z#z),.s1op.cv .gl-on:not(#z#z),.d1op.cv .gl-on:not(#z#z),.s1op.cv .sx-glon:not(#z#z),.d1op.cv .sx-glon:not(#z#z){text-shadow:' + TS + '!important}' +
    '.s1c.cv>.cvk:not(#z#z),.s1c.cv>.cvh:not(#z#z),.d1c.cv .cvk:not(#z#z),.d1c.cv .cvh:not(#z#z){text-shadow:' + TS + '!important}';
  var G = '#F2CF62', C0 = '#F2EDE3';
  /* THE OPENING JUMP (Site QA -12, Zale Dec 24 22:40). A cover is laid out in steps: the page's own draw, the lock (0015, 0017), then the words and the
     bill's fit here, and each step used to be seen. Until the lock has it, a cover's words and the list under it stay unseen (the photo shows); until
     the fit has held still (.cvrdy, set by settle) the title block and the bill do. Then they come in together with a short fade.
     settle gives up waiting after 1.5 s and shows the cover as it is, so nothing can stay hidden. */
  var PRE = '.ss-op.gl:not(.s1op):not(.d1op):not(.cvrdy)', HOLD = '.ss-op.cv:not(.cvrdy)', Z = ':not(#z#z#z#z#z#z)';
  /* Dec 25 (Zale 12:06: "dots like you see on the farm"): how many slides a cover has and which one is on, drawn exactly like the Farm's, on every
     lineup, past summer and series, phone and computer. A tight shadow keeps them readable on a bright photo. */
  CSS += ':is(.ss-op,.sx-gl).cv .gl-dots:not(#z#z#z){display:flex!important;justify-content:center;gap:6px;top:calc(22px + env(safe-area-inset-top,0px))!important;z-index:6}' +
    ':is(.ss-op,.sx-gl).cv .gl-dots i:not(#z#z#z){width:6px;height:6px;border-radius:3px;background:rgba(242,237,227,.55);box-shadow:0 0 3px rgba(0,0,0,.55);transition:width .25s ease}' +
    ':is(.ss-op,.sx-gl).cv .gl-dots i.on:not(#z#z#z){width:18px;background:#F2EDE3}';
  CSS += '@keyframes cvin{from{opacity:0}to{opacity:1}}' +
    [PRE + ' .gl-card', PRE + ' .gl-nm', PRE + ' .gl-on', PRE + ' .ss-r', PRE + '~.ss-lu', PRE + '~.ss-lu *', HOLD + ' .s1c', HOLD + ' .d1c', HOLD + ' .gl-nm', HOLD + ' .ss-r', HOLD + ' .gl-on', PRE + ' .ss-r *', PRE + ' .gl-nm *', PRE + ' .gl-on *', HOLD + ' .ss-r .ssn', HOLD + ' .ss-r *', HOLD + ' .gl-nm *', HOLD + ' .gl-on *' /* Dec 25: the names set their own visibility, so they flashed up, vanished and faded in */].map(function (q) { return q + Z; }).join(',') + '{visibility:hidden!important}' +
    '.ss-op.gl:not(.cvrdy) .ss-r .ssn:not(#z#z#z#z#z#z#z#z){transition:none!important}' +   /* unseen names take their size at once; growing slowly kept the cover waiting */
    '@media (prefers-reduced-motion:no-preference){.ss-op.cv.cvrdy .s1c,.ss-op.cv.cvrdy .d1c,.ss-op.cv.cvrdy .gl-nm,.ss-op.cv.cvrdy .ss-r{animation:cvin .2s ease both}}';
  function bill(sel, lo, hi, k, grown, mw, gap) {
    var R = sel + ' .ss-r:not(#z#z#z#z#z#z)', S = sel + ' .ss-r .ssns:not(#z#z#z#z#z#z)', N = sel + ' .ss-r .ssn:not(#z#z#z#z#z#z)';
    return R + '{width:auto!important;max-width:' + mw + 'px!important}' +
      S + '{position:static!important;display:flex!important;flex-direction:column!important;align-items:flex-end!important;gap:' + gap + 'px!important;height:auto!important;min-height:0!important}' +
      N + '{position:static!important;inset:auto!important;transform:none!important;translate:none!important;scale:none!important;display:block!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;margin:0!important;padding:0!important;' +   /* every name shown can be tapped (the page turns taps off on its lower rows, which the cover shows) */
        'font-size:clamp(' + lo + 'px,calc(var(--zt,20)*' + k + 'px),' + hi + 'px)!important;line-height:.98!important;text-align:right!important;white-space:normal!important;text-wrap:balance;max-width:' + mw + 'px!important;' +
        'color:' + C0 + '!important;-webkit-text-fill-color:' + C0 + '!important;background:none!important;transition:font-size .9s cubic-bezier(.45,0,.2,1),color .5s ease!important}' +
      N.replace(':not(', '.cvon:not(') + '{font-size:' + grown + 'px!important;color:' + G + '!important;-webkit-text-fill-color:' + G + '!important;margin:' + Math.round(gap / 2) + 'px 0!important}' +
      sel + ' .ss-r .ssn.cvcut:not(#z#z#z#z#z#z#z){display:none!important}' +
      sel + ' .ss-r .ssn>i:not(#z#z#z),' + sel + ' .ss-r .ssn::before,' + sel + ' .ss-r .ssn::after{display:none!important;content:none!important}' +
      sel + ' .ss-r .ssn.cvon:not(#z#z#z#z#z#z#z)::before{display:none!important;content:none!important;border:0!important}' +
      sel + ' .ss-r .ssns[data-more]::after{content:attr(data-more);font:800 ' + (lo - 2) + 'px/1 var(--text,"Bricolage Grotesque",sans-serif);letter-spacing:.14em;text-transform:uppercase;color:' + G + ';text-shadow:' + TS + ';margin-top:2px}';
  }
  CSS += bill('.s1op.cv', 13, 19, .62, 25, 236, 6) + '@media (min-width:900px){' + bill('.d1op.cv', 18, 30, .95, 42, 520, 9) + '}' +
    /* 2027: nothing grows, the bill is just shown; the act on screen is gold at its own size (B8) */
    '.s1op.ss-27.cv .ss-r .ssn.cvon:not(#z#z#z#z#z#z#z){font-size:clamp(13px,calc(var(--zt,20)*.62px),19px)!important;margin:0!important}' +
    '@media (min-width:900px){.d1op.ss-27.cv .ss-r .ssn.cvon:not(#z#z#z#z#z#z#z){font-size:clamp(18px,calc(var(--zt,20)*.95px),30px)!important;margin:0!important}}' +
    /* the sheet edge under the phone cover (Zale Dec 23 14:34): the first row is there to be seen at rest, gray and dim, and comes up to full color as the sheet is pulled (--cv 0 to 1). One faded treatment, no tint taken from the photo. */
    '.s1lu.cv:not(.cv1)>*:not(.s1b):not(.s1cap):not(.s1sp):not(#z#z#z){filter:grayscale(calc((1 - var(--cvk,0))*.9)) brightness(calc(.74 + var(--cvk,0)*.26))!important;opacity:calc(2*var(--cvk,0) - 1)!important}' +   /* Dec 26: the strip's words go first, then the list comes, so the two never lie over each other */
    /* computer: the strip under the photo is the handle and the same one line; the list waits below the window's edge, no cropped tiles (Dec 24) */
    '@media (min-width:900px){.d1lu.cv:not(.cv1)>*:not(.d1b):not(#z#z#z#z){top:0!important}' +
    '.d1b.cv>.d1pk:not(#z#z#z){position:absolute;left:var(--d1g,64px);top:0;height:100%;max-height:72px;margin:0;display:flex;align-items:center;font:400 20px/1 var(--display,"Pickathon 2014",sans-serif);letter-spacing:.06em;text-transform:uppercase;color:#F2EDE3;white-space:nowrap;pointer-events:none;opacity:calc(1 - var(--cv,0));visibility:visible}' +
    '.d1b.cv>.d1pk[data-n]::after{content:attr(data-n);margin-left:12px;font:600 15px/1 var(--text,"Bricolage Grotesque",sans-serif);letter-spacing:0;text-transform:none;color:#B9B3A6}}' +
    /* phone bottom block: series name on one line, then the band on screen in gold and its hook; the count moves to the bill */
    '.s1c.cv>.cvk:not(#z#z#z#z){display:none!important}' +
    '.s1c.cv .cvh .cvt.cvy:not(#z#z){font-size:30px!important;line-height:1.04!important}.s1c.cv .cvh .cvt .cvpk:not(#z#z){display:inline!important;font-size:inherit!important;letter-spacing:.02em!important;margin:0!important}.s1c.cv .cvh .cvt .cvpk::after{content:" "}' +
    '.cvh .cvt>.cvx:not(#z#z){display:grid!important;grid-template-columns:40px minmax(0,1fr);column-gap:12px;align-items:center;margin:8px 0 0;text-transform:none;letter-spacing:0}' +
    /* the one play ring: the site's own ring at 40px, left of the name, on the name's line (a label above shares the ring's height); 44px to the finger */
    '.cvx .cvr{grid-column:1;grid-row:1/span 3;align-self:center;position:relative;width:44px;height:44px;margin:-2px;padding:0;border:0;background:none;color:#fff;display:grid;place-items:center;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent}' +
    '.cvx .cvr::before{content:"";position:absolute;inset:2px;border-radius:50%;border:1.5px solid rgba(255,255,255,.92);background:rgba(20,17,18,.42);box-sizing:border-box}' +
    '.cvx .cvr svg{position:relative;width:16px;height:16px;fill:#fff;display:block;margin-left:1px}.cvx .cvr[hidden]{display:grid;visibility:hidden}' +
    '.cvx .cvr:focus-visible::before{outline:2px solid ' + G + ';outline-offset:2px}' +
    '.cvx .cvxl{grid-column:2;grid-row:1}.cvx .cvxn{grid-column:2;grid-row:2}.cvx .cvxs{grid-column:2;grid-row:3}.cvx .cvxh{grid-column:1/-1;grid-row:4}' +
    /* one height whatever the photo: a past summer always keeps the label's line, the name is one line, the hook keeps two lines (phone) */
    '.cvx:not(.c27):not(.cser) .cvxl:empty:not(#z){display:block;height:12px}' +
    /* the ring spans the label and the name; the browser shared its height over the empty rows too and opened gaps above the name and above the line under it (Dec 25) */
    '.cvh .cvt>.cvx:not(.cser):not(#z#z){grid-template-rows:auto auto 0 auto}.cvh .cvt>.cvx.c27:not(#z#z){grid-template-rows:0 auto 0 auto}.cvh .cvt>.cvx.cser.nol:not(#z#z){grid-template-rows:0 40px auto auto}.d1c.cv .cvh .cvt>.cvx.cser.nol:not(#z#z){grid-template-rows:0 44px auto auto}' +
    '.cvx.c27 .cvxn,.cvx.cser.nol .cvxn{line-height:40px!important}' +
    '.cvx .cvxn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}' +
    '.cvh .cvx .cvxn.cv2l:not(#z#z#z){white-space:normal;font-size:15px!important;line-height:19px!important;min-height:40px;display:flex!important;align-items:center;text-wrap:balance}.d1c.cv .cvh .cvx .cvxn.cv2l:not(#z#z#z){font-size:20px!important;line-height:22px!important;min-height:44px}' +
    '.cvx .cvxs{display:block;margin:5px 0 0;font:600 15px/1.2 var(--text,"Bricolage Grotesque",sans-serif);color:' + C0 + ';text-shadow:' + TS + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.cvx:not(.cser) .cvxs{display:none}' +
    '.s1c.cv>.cvh.cvhs:not(#z#z#z#z),.d1c.cv>.cvh.cvhs:not(#z#z#z#z){align-items:flex-start!important}' +
    '.cvx .cvxh:empty:not(#z){display:block}.cvx .cvxh:not(#z){min-height:39px;margin-top:8px}' +
    '.cvx .cvxl{display:block;font:800 12px/1 var(--text,"Bricolage Grotesque",sans-serif);letter-spacing:.16em;text-transform:uppercase;color:' + C0 + ';margin:0 0 4px;text-shadow:' + TS + '}.cvx .cvxl:empty{display:none}' +
    '.cvx .cvxn{display:block;text-transform:uppercase;font:400 19px/1 var(--display,"Pickathon 2014",sans-serif);letter-spacing:.04em;text-transform:uppercase;color:' + G + ';text-shadow:' + TS + '}' +
    '.cvx .cvxh{display:block;margin:6px 0 0;font:600 15px/1.3 var(--text,"Bricolage Grotesque",sans-serif);color:' + C0 + ';text-shadow:' + TS + ';max-width:300px}.cvx .cvxh:empty{display:none}' +
    '.cvh .cvm.cvfree:not(#z#z#z#z){width:auto!important;height:auto!important;border-radius:0!important;overflow:visible!important;background:none!important;box-shadow:none!important}' +
    '.cvh .cvm.cvfree img:not(#z#z#z#z#z){width:auto!important;height:var(--cvmh,76px)!important;max-width:none!important;object-fit:contain!important;background:none!important;border-radius:0!important;filter:drop-shadow(0 1px 5px rgba(0,0,0,.45))}' +
    '.s1c.cv>.cvh:not(#z#z#z),.d1c.cv>.cvh:not(#z#z#z){align-items:center!important}' +
    /* computer: the same block as the phone, larger. No count line, no stacked year, name and ring off the left edge */
    '@media (min-width:900px){.d1c.cv>.d1k:not(#z#z#z#z){display:none!important}' +
    '.d1c.cv .cvh .cvt.cvy:not(#z#z#z){font-size:58px!important;line-height:1.02!important;white-space:nowrap}.d1c.cv .cvh .cvt .cvpk:not(#z#z#z){display:inline!important;font-size:inherit!important;letter-spacing:.02em!important;margin:0!important}.d1c.cv .cvh .cvt .cvpk::after{content:" "}' +
    '.d1c.cv .cvh:not(#z#z#z){gap:22px!important}.d1c.cv .cvx .cvxl{font-size:14px;margin:0 0 6px}.d1c.cv .cvx .cvxn{font-size:34px}.d1c.cv .cvx .cvxh:not(#z#z){font-size:20px;margin-top:10px;max-width:min(720px,calc(100vw - 480px));white-space:normal;min-height:26px}.d1c.cv .cvh .cvt>.cvx:not(#z#z#z){margin-top:12px;column-gap:16px}' +
    '.d1c.cv .cvx:not(.c27):not(.cser) .cvxl:empty:not(#z#z){height:14px}.d1c.cv .cvx.c27 .cvxn,.d1c.cv .cvx.cser.nol .cvxn{line-height:44px!important}.d1c.cv .cvx .cvxs{font-size:18px;margin-top:6px}' +
    '}' +
    /* Dec 24: the ring left the middle of the photo; the page's own play block stays in the page (the ring by the name presses it) but is not drawn */
    '.s1op.cv .gl-on:not(#z#z#z#z#z),.d1op.cv .gl-on:not(#z#z#z#z#z),.s1op.cv .sx-glon:not(#z#z#z#z#z),.d1op.cv .sx-glon:not(#z#z#z#z#z){display:none!important}' +
    /* the 2027 phone bill (the page's .gl-nm): all of it shows, no clip, no triangle; rows past the clear band step out; "+ N more" as on the other bills */
    '.s1op.cv .gl-nm:not(#z#z#z#z#z){max-height:none!important;height:auto!important;overflow:visible!important;-webkit-mask-image:none!important;mask-image:none!important}' +
    '.s1op.cv .gl-nm>b.cvon:not(#z#z#z#z#z)::before{display:none!important;content:none!important}' +
    '.s1op.cv .gl-nm>b:not(#z#z#z#z#z){text-shadow:' + TS + '!important}.s1op.cv .gl-nm>b.cvcut:not(#z#z#z#z#z){display:none!important}' +
    '.s1op.cv .gl-nm[data-more]::after{content:attr(data-more);font:800 11px/1 var(--text,"Bricolage Grotesque",sans-serif);letter-spacing:.14em;text-transform:uppercase;color:' + G + ';text-shadow:' + TS + ';margin-top:6px}';
  /* the year's free color mark (Artwork, year_marks_free), no tile, sized by area so a wide mark and a tall one weigh the same */
  function mark(h, T, big) {
    var m = h.querySelector('.cvm'), im = m && m.querySelector('img'); if (!im) return;
    var y = (/((19|20)\d\d)/.exec(T.firstChild && T.textContent || '') || [])[1]; if (!y || y === '2021') return;
    var src = 'i/ymark/m/y' + y.slice(2) + '.webp'; /* the same marks at the size drawn here (ymark_m.py, Site QA -22) */ if (im.getAttribute('data-fm') === src) return;
    im.setAttribute('data-fm', src); im.removeAttribute('onerror');
    im.onload = function () { var ar = (im.naturalWidth || 1) / (im.naturalHeight || 1); m.style.setProperty('--cvmh', Math.round((big ? 150 : 76) / Math.sqrt(ar)) + 'px'); m.classList.remove('tile'); m.classList.add('cvfree'); };
    im.src = src;
  }
  function settle(op) {
    if (op.classList.contains('cvrdy')) return;
    var t = Date.now(), C = op.querySelector('.s1c.cv,.d1c.cv'), b = C && C.getBoundingClientRect(), bill = op.querySelector('.ss-r .ssns'), done = C && (C.querySelector('.cvr') || !op.querySelector('.ss-r .ssn[data-an],.sx-glpf'));
    op._cv0 = op._cv0 || t;
    var k = b ? Math.round(b.top) + '|' + Math.round(b.height) + '|' + (bill ? bill.getAttribute('data-fit') + '|' + Math.round(bill.getBoundingClientRect().height) : '') : '';
    if (op._cvk !== k) { op._cvk = k; op._cvt = t; }
    if (t - op._cv0 > 1500 || (done && t - op._cvt >= 80)) { op.classList.add('cvrdy'); return; }
    if (!op._cvq) { op._cvq = 1; setTimeout(function () { op._cvq = 0; pass(); }, 45); }
  }
  function room(op, x, hk) {
    var w = Math.round(hk.parentNode.getBoundingClientRect().width); if (!w || x._rw === w) return;
    var set = {}, m = 0; [].forEach.call(op.querySelectorAll('.ss-ph[data-n]'), function (p) { set[p.getAttribute('data-n')] = 1; });
    var t = document.createElement('span'); t.className = 'cvxh'; t.style.cssText = 'position:absolute;visibility:hidden;margin:0;width:' + w + 'px'; x.appendChild(t);
    [].forEach.call(op.querySelectorAll('.ss-r .ssn[data-hook]'), function (r) { if (!set[r.getAttribute('data-an')]) return; t.textContent = r.getAttribute('data-hook'); m = Math.max(m, t.offsetHeight); });
    x.removeChild(t); if (m) { x._rw = w; hk.style.minHeight = m + 'px'; }
  }
  var RING = '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>';
  function nz(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  /* the caption block under the title: ring, label, name, episode line (series), hook. Made once per cover. */
  function block(op, T) {
    var x = T.querySelector('.cvx');
    if (!x) { x = document.createElement('span'); x.className = 'cvx'; T.appendChild(x); }
    if (!x.querySelector('.cvr')) {
      x.innerHTML = '<button type="button" class="cvr" aria-label="Play">' + RING + '</button><span class="cvxl"></span><b class="cvxn"></b><span class="cvxs"></span><span class="cvxh"></span>'; x.removeAttribute('data-n');
      /* the ring presses the page's own play button (Lineup & Watch's), so what plays is the page's call */
      var ring = x.querySelector('.cvr'), named = '';
      ring.addEventListener('pointerdown', function () { named = x.querySelector('.cvxn').textContent; });
      ring.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        /* the photo can turn just before this block's name does: play the act that was named when the finger came down (the page reads __was) */
        var ph = named && [].filter.call(op.querySelectorAll('.ss-ph[data-n]'), function (f) { return nz(f.getAttribute('data-n')) === nz(named); })[0]; named = '';
        if (ph) op.__was = { n: ph.getAttribute('data-n'), t: Date.now() };
        var b = op.querySelector('.gl-on .gl-p,.sx-glon .sx-glgo'); if (b) b.click();
      });
    }
    return x;
  }
  /* a long name gets smaller until it fits its line; a band's name is never cut off with dots */
  function whole(n) {
    n.style.removeProperty('font-size'); n.classList.remove('cv2l'); var w = n.clientWidth, sw = n.scrollWidth; if (!w || sw <= w) return;
    var f = parseFloat(getComputedStyle(n).fontSize) * w / sw - .3, two = n.parentNode.matches('.c27,.cser.nol');
    if (two && f < 15) { n.classList.add('cv2l'); return; }   /* very long, and the row is 40px high: two lines in the same height */
    n.style.setProperty('font-size', Math.max(11, Math.floor(f * 10) / 10) + 'px', 'important');
  }
  function ring(op, x, nm) { var r = x.querySelector('.cvr'), b = op.querySelector('.gl-on .gl-p,.sx-glon .sx-glgo'), hid = !b || b.hidden || !nm; if (r.hidden !== hid) r.hidden = hid; var lab = 'Play ' + nm; if (r.getAttribute('aria-label') !== lab) r.setAttribute('aria-label', lab); }
  /* the longer bill: names this page's own list holds, in its order, that the bill does not show yet. Added once per list state; the rows are the page's
     own row shape at its smallest size, so its click and its styles apply. When Lineup & Watch's build writes the longer bill itself, nothing is added here. */
  function longer(op, lu, host, sel, mk) {
    var tiles = lu ? lu.querySelectorAll('.ss-c[data-an]' + (op.classList.contains('ss-27') ? '[data-lu="music"]' : '')) : [], vis = [], i;
    for (i = 0; i < tiles.length; i++) if (!tiles[i].hidden) vis.push(tiles[i]);
    var rows = host.querySelectorAll(sel), key = vis.length + '|' + rows.length + '|' + host.querySelectorAll('.cvadd').length;
    if (host._lk === key || !rows.length) return; var have = {}; for (i = 0; i < rows.length; i++) have[nz(rows[i].getAttribute('data-an') || rows[i].textContent)] = 1;
    var n = rows.length; for (i = 0; i < vis.length && n < 26; i++) { var a = vis[i].getAttribute('data-an'), k = nz(a); if (!k || have[k]) continue; have[k] = 1; host.appendChild(mk(rows[rows.length - 1], vis[i], a)); n++; }
    host._lk = vis.length + '|' + n + '|' + host.querySelectorAll('.cvadd').length; host.removeAttribute('data-fit');
  }
  function mkRow(last, tile, a) { var c = last.cloneNode(false); c.className = 'ssn xt xn cvadd'; c.setAttribute('data-an', a); c.setAttribute('data-art', tile.getAttribute('data-art') || ''); c.setAttribute('data-ay', tile.getAttribute('data-ay') || last.getAttribute('data-ay') || '');
    ['data-cls', 'data-hook', 'data-then', 'data-now', 'data-feat', 'data-id', 'data-t'].forEach(function (q) { c.removeAttribute(q); }); c.setAttribute('style', '--zt:20;--zn:20'); c.textContent = a.toUpperCase(); return c; }
  function mkB(last, tile, a) { var c = document.createElement('b'); c.className = 'cvadd'; c.textContent = a; c.setAttribute('role', 'button'); c.tabIndex = 0; c.style.cursor = 'pointer'; c.style.pointerEvents = 'auto'; return c; }
  /* fit: the bill ends above a clear band. Phone: about 92px above the title block (118 in the drawing, whose caption block was shorter). Computer: 56px above the photo's foot, or above the title block when
     the two would meet. Rows leave from the bottom, never the act on screen and never one of the page's featured rows. Worked out once per size and list. */
  function fit(op, host, sel, C, wide) {
    var rows = host.querySelectorAll(sel); if (!rows.length) return 0;
    var ob = op.getBoundingClientRect(), cb = C.getBoundingClientRect(), hb0 = host.getBoundingClientRect(); if (ob.height < 200 || !hb0.height) return rows.length - host.querySelectorAll('.cvcut').length;
    var on = host.querySelector('.cvon'), key = rows.length + '|' + Math.round(ob.width) + '|' + Math.round(ob.height) + '|' + Math.round(cb.top - ob.top) + '|' + (on ? nz(on.textContent) : ''), j;
    /* the key also carries the bill's height after the last fit: names change size as fonts and the page's own size steps land, and a fit made too early must be made again */
    if (host.getAttribute('data-fit') !== key + '|' + Math.round(hb0.height)) {
      for (j = 0; j < rows.length; j++) { rows[j].classList.remove('cvcut'); if (rows[j].style.visibility) rows[j].style.visibility = ''; }
      var lim = !wide ? cb.top - 92 : (hb0.left < cb.right + 24 ? cb.top - 40 : ob.bottom - 56);
      for (j = rows.length - 1; j >= 6 && host.getBoundingClientRect().bottom > lim; j--) { var r = rows[j]; if (r.classList.contains('cvon') || r.getAttribute('data-feat')) continue; if (sel === 'b' || /\b(xn|cvadd)\b/.test(r.className)) r.classList.add('cvcut'); }
      /* a short phone, or the player bar up: when that is not enough and the names would run into the title, the lowest featured rows leave too. One comes back while it is the act on screen. */
      if (!wide) for (j = rows.length - 1; j >= 3 && host.getBoundingClientRect().bottom > cb.top - 20; j--) if (!rows[j].classList.contains('cvon')) rows[j].classList.add('cvcut');
      host.setAttribute('data-fit', key + '|' + Math.round(host.getBoundingClientRect().height));
    }
    return rows.length - host.querySelectorAll('.cvcut').length;
  }
  function more(op, host, shown) { var lc = op.querySelector('.gl-lc'), tot = lc ? parseInt((lc.textContent || '').replace(/[^0-9]/g, ''), 10) : 0, m = tot > shown ? '+ ' + (tot - shown) + ' more' : ''; if ((host.getAttribute('data-more') || '') !== m) { if (m) host.setAttribute('data-more', m); else host.removeAttribute('data-more'); } }
  var REELS = null, REELQ = 0;
  function reels() { if (REELS || REELQ) return; REELQ = 1; try { fetch('lx/series_reels.json').then(function (r) { return r.json(); }).then(function (d) { REELS = (d && d.series) || {}; }, function () { REELS = {}; }); } catch (e) { REELS = {}; } }
  /* a Watch series page: mark and series title (drawn by the lock), then ring and artist, the episode line, and a tagline. The tagline is the act's
     existing hook for now (Zale Dec 24 14:34): the slide's own cover hook where Lineup & Watch's reel file has one (design_lineup_watch-543), else the
     artist's hook through pkArtist; none: the line stays empty and keeps its height. Per-series wording later is Copy's. */
  function series(op, C) {
    var h = C.querySelector('.cvh'), T = h && h.querySelector('.cvt'), pf = op.querySelector('.sx-glon .sx-glpf'); if (!T || !pf) return;
    var x = block(op, T), nm = (pf.querySelector('b').textContent || '').trim(), ln = (pf.querySelector('small').textContent || '').trim(), ttl = (T.firstChild && T.firstChild.nodeValue || '').trim();
    if (!x.classList.contains('cser')) x.classList.add('cser', 'nol'); if (!h.classList.contains('cvhs')) h.classList.add('cvhs');
    ring(op, x, nm); var xs = x.querySelector('.cvxs'); if (xs.textContent !== ln) xs.textContent = ln;
    reels(); var k = nm + '|' + ln + '|' + (REELS ? 1 : 0);
    if (x.getAttribute('data-n') === k) return; x.setAttribute('data-n', k); x.querySelector('.cvxn').textContent = nm; whole(x.querySelector('.cvxn')); var hk = x.querySelector('.cvxh'); hk.textContent = ''; if (!nm) return;
    var sl = ((REELS && REELS[ttl] && REELS[ttl].slides) || []).filter(function (q) { return q.act === nm && ln.indexOf('S' + q.year) === 0; })[0] || ((REELS && REELS[ttl] && REELS[ttl].slides) || []).filter(function (q) { return q.act === nm; })[0];
    if (sl && sl.hook) { hk.textContent = sl.hook; return; }
    if (ttl === 'Seriously?') return;   /* a comedy bit's guest has a story of its own; it is not this episode's line */
    if (window.pkArtist && window.pkArtist.hook) window.pkArtist.hook((sl && sl.slug) || nz(nm)).then(function (t) { if (x.getAttribute('data-n') === k) hk.textContent = t || ''; }, function () {});
  }
  /* the peek's one line: what the shelf holds and how many, read from the page's own count (Lineup & Watch's .gl-lc / .sx-gllc). Phone: the lock's
     .s1cap; computer: a line in the bar. Not on the 2027 schedule view, where the lock writes the day. */
  function peek(R, op, wide) {
    var lu = R.querySelector(wide ? '.d1lu.cv' : '.s1lu.cv'); if (!lu || lu.classList.contains('sch')) return;
    var t = '', n = '', g = op.querySelector('.sx-gllc'), l = op.querySelector('.gl-lc'), m;
    if (g && (m = /Season\s+(\S+)\s+\u00b7\s+(.+)/.exec(g.textContent || ''))) { t = m[1] + ' season'; n = m[2]; }
    else if (g && /^\d+ \S+$/.test((g.textContent || '').trim())) { t = 'Every summer'; n = g.textContent.trim(); }   /* Discoveries, Legends, Deep cuts: every summer in one list */
    else if (l) { var x = (l.textContent || '').trim(); if (/^\d+ acts?$/.test(x)) { t = 'All music'; n = x; } else if ((m = /^(.*) \u00b7 (\d+)$/.exec(x))) { t = m[1]; n = m[2] + (m[2] === '1' ? ' act' : ' acts'); } }
    if (!t) return;
    var e = wide ? null : lu.querySelector('.s1cap');
    if (wide) { var B = lu.querySelector('.d1b.cv'); if (!B) return; e = B.querySelector('.d1pk'); if (!e) { e = document.createElement('p'); e.className = 'd1pk'; e.setAttribute('aria-hidden', 'true'); B.appendChild(e); } }
    if (!e) return; if (e.textContent !== t) e.textContent = t; if (e.getAttribute('data-n') !== n) e.setAttribute('data-n', n);
    if (!wide) tint(op, lu);
  }
  /* the strip's hue: the average of the photo's lower fifth, kept dark (lightness 9 to 16%) and quiet (saturation to 34%), so it belongs to the photo
     and the line on it always reads. Worked out once per photo; a photo that cannot be read leaves the plain dark strip. */
  /* Dec 26: the photo is read off the main thread, from the file the browser already has. Reading it from the picture on the page made the phone unpack the
     whole photo again and froze a pull for 0.2 to 0.45 s each time the cover changed. The color goes on the strip and the bar, not on the list of every act. */
  var HUE = {};
  function tint(op, lu) {
    var im = op.querySelector('img.ss-ph.on') || op.querySelector('img.sx-glp'), src = im && im.complete && im.naturalWidth ? (im.currentSrc || im.src) : ''; if (!src || lu._tn === src) return; lu._tn = src;
    function put(v) { if (lu._tn === src) [].forEach.call(lu.querySelectorAll(':scope>.s1cap,:scope>.s1b'), function (e) { if (v) e.style.setProperty('--s1tn', v); else e.style.removeProperty('--s1tn'); }); }
    if (HUE[src] != null) return put(HUE[src]); if (!window.createImageBitmap || !window.fetch) return put('');
    var w = im.naturalWidth, h = im.naturalHeight;
    fetch(src).then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b, 0, Math.floor(h * .8), w, Math.floor(h * .2), { resizeWidth: 8, resizeHeight: 8 }); }).then(function (bm) {
      var cv = document.createElement('canvas'); cv.width = cv.height = 8; var c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(bm, 0, 0); put(HUE[src] = dark(c.getImageData(0, 0, 8, 8).data));
    }).catch(function () { put(HUE[src] = ''); });
  }
  function dark(d) {
    var r = 0, g = 0, b = 0, i; for (i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } r /= 16320; g /= 16320; b /= 16320;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), L = (mx + mn) / 2, S = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * L - 1)), H = mx === mn ? 0 : mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
    return 'hsl(' + Math.round((H * 60 + 360) % 360) + ' ' + Math.round(Math.min(.34, S) * 100) + '% ' + Math.round(Math.max(.09, Math.min(.16, L * .45)) * 100) + '%)';
  }
  function draw(R) {
    var all = R.querySelectorAll ? R.querySelectorAll('.ss-op.gl') : []; for (var a = 0; a < all.length; a++) if (all[a].offsetHeight) settle(all[a]);
    var ops = R.querySelectorAll ? R.querySelectorAll('.s1op.cv,.d1op.cv') : [];
    for (var i = 0; i < ops.length; i++) {
      var op = ops[i], wide = op.classList.contains('d1op'), C = op.querySelector('.s1c.cv,.d1c.cv'); if (!C || !op.offsetHeight) continue;
      peek(R, op, wide);
      if (op.classList.contains('sx-gl')) { series(op, C); settle(op, C); continue; }
      var ss = op.querySelector('.ss-r .ssns'); if (!ss) continue;
      var rows = ss.querySelectorAll('.ssn[data-an]'); if (!rows.length) continue;
      var lu = R.querySelector('.s1lu.cv,.d1lu.cv'), nmb = op.querySelector('.gl-nm'), useB = nmb && !nmb.hidden && nmb.getClientRects().length && nmb.querySelector('b');
      if (useB) { longer(op, lu, nmb, 'b', mkB); more(op, nmb, fit(op, nmb, 'b', C, wide)); }
      else { longer(op, lu, ss, '.ssn[data-an]', mkRow); more(op, ss, fit(op, ss, '.ssn[data-an]', C, wide)); }
      var h = C.querySelector('.cvh'), T = h && h.querySelector('.cvt'); if (!T) continue;
      var x = block(op, T), is27 = op.classList.contains('ss-27'); if (x.classList.contains('c27') !== is27) x.classList.toggle('c27', is27);
      mark(h, T, /d1c/.test(C.className));
      var on = ss.querySelector('.ssn.cvon'), nm = on ? on.getAttribute('data-an') : '';
      ring(op, x, nm); var ww = C.clientWidth; if (x._ww !== ww) { x._ww = ww; x._fr = 0; } if (!x._fr && (!document.fonts || document.fonts.status === 'loaded')) { x._fr = 1; whole(x.querySelector('.cvxn')); }
      /* the small label above the band: the act-year's class as the live class path has it (Discovery, Legend, Deep cut), put on the row by the page as data-cls.
         One word: when an act has both flags the class path already keeps the one earned first. Nothing is worked out or typed here. */
      var lb = (on && on.getAttribute('data-cls')) || '', xl = x.querySelector('.cvxl'); if (xl.textContent !== lb) xl.textContent = lb;
      if (x.getAttribute('data-n') !== nm) { x.setAttribute('data-n', nm); x.querySelector('.cvxn').textContent = nm; whole(x.querySelector('.cvxn')); var hk = x.querySelector('.cvxh');
        /* Zale Dec 25 08:49: "swipe a band sideways, text jerks up and down". The name changed a frame before its line, and the lines run one to three
           rows, so the headline moved on every swipe. The line now changes with the name, and its box keeps the height of the longest line in the set. */
        room(op, x, hk);
        /* the hero text is the hook that heads the act's liner-notes story (Zale Dec 23 14:28: "I prefer the hooks from the stories in the liner notes"):
           story.title in Copy's live shelf story, read through pkArtist (Lineup & Watch's bundle). Nothing typed here and no other stand-in.
           Dec 23 15:20 (design_lineup_watch-489): where the row carries data-hook (Lineup & Watch's merged hook, 70 characters or less) that line shows
           first; story.title only where the row has none. data-hs on the block says which is showing (row or story). */
        x.removeAttribute('data-hs');
        var rh = on && on.getAttribute('data-hook');
        if (rh) { hk.textContent = rh; x.setAttribute('data-hs', 'row'); }
        else { hk.textContent = ''; if (on && window.pkArtist && window.pkArtist.timeline) (function (x, hk, nm, sl) { window.pkArtist.timeline(sl).then(function (t) { var h = t && t.story && t.story.title; if (x.getAttribute('data-n') === nm) { hk.textContent = h || ''; if (h) x.setAttribute('data-hs', 'story'); } }, function () {}); })(x, hk, nm, on.getAttribute('data-art')); } }
    }
  }
  /* the cover is drawn inside the page's own root (.lx-host), so the rules go there; written once per root, nothing is written again at rest */
  function put(R) { if (!R || (R.getElementById && R.getElementById('pk-cover-template-css'))) return; var st = document.createElement('style'); st.id = 'pk-cover-template-css'; st.textContent = CSS; (R.head || R).appendChild(st); }
  function pass() { put(document); var hs = document.querySelectorAll('.lx-host'); for (var i = 0; i < hs.length; i++) if (hs[i].shadowRoot) { put(hs[i].shadowRoot); try { draw(hs[i].shadowRoot); } catch (e) {} } }
  pass(); setInterval(pass, 700); window.__cvPass = pass;   /* 0014 calls it in the frame a cover first draws */
  /* A5 click rule (Zale Dec 23 12:22): a name in the bill opens that act's page and does not play; only the photo or the ring plays.
     The page's own row click (lx.js, Lineup & Watch) opens the act; this only tells the player, just before, to open it without playing
     (window.__pkQuietNext, player block 0730). When lx.js makes the call itself this listener can go (design_studio mail to L&W). */
  document.addEventListener('click', function (e) { try { var p = e.composedPath ? e.composedPath() : [], k; for (k = 0; k < p.length && k < 6; k++) if (p[k] && p[k].matches && p[k].matches('a.ssn')) { if (window.__pkQuietNext) window.__pkQuietNext(); return; } } catch (x) {} }, true);
})();
