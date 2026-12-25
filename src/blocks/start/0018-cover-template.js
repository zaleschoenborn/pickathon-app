/* COVER TEMPLATE, stage 1 (Zale Dec 23 12:15 to 13:42; checklist work/design_studio/cover_build_checklist_dec23_draft1.md; owned by Design: Sitewide Rules).
   One cover for the 2027 Lineup, past summers, series and artists. This file layers the Dec 23 decisions on ONE LOCK (0015 phone, 0017 computer).
   B1 B2 B5 B6 B7 (lineups): the bill is one band per row in the page's own order, all cream; the act on screen turns gold and grows in place to
       one fixed size; a real smallest size; "+ N more" at the end. The rows, their order and their booked size (--zt) are the page's (Lineup & Watch);
       this file only draws them. A2 A3: under the series name, the band on screen in gold and its hook; one play ring in the middle of the photo.
   A4: nothing dark lies over the cover photo. The photo stays crisp; letters carry their own tight shadow. The panel's dim (.s1dim) is not a wash:
       it is 0 at rest and only rises while the sheet is pulled up, so it stays. */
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
  CSS += '@keyframes cvin{from{opacity:0}to{opacity:1}}' +
    [PRE + ' .gl-card', PRE + ' .gl-nm', PRE + ' .gl-on', PRE + ' .ss-r', PRE + '~.ss-lu', PRE + '~.ss-lu *', HOLD + ' .s1c', HOLD + ' .d1c', HOLD + ' .gl-nm', HOLD + ' .ss-r', HOLD + ' .gl-on'].map(function (q) { return q + Z; }).join(',') + '{visibility:hidden!important}' +
    '.ss-op.gl:not(.cvrdy) .ss-r .ssn:not(#z#z#z#z#z#z#z#z){transition:none!important}' +   /* unseen names take their size at once; growing slowly kept the cover waiting */
    '@media (prefers-reduced-motion:no-preference){.ss-op.cv.cvrdy .s1c,.ss-op.cv.cvrdy .d1c,.ss-op.cv.cvrdy .gl-nm,.ss-op.cv.cvrdy .ss-r{animation:cvin .2s ease both}}';
  function bill(sel, lo, hi, k, grown, mw, gap) {
    var R = sel + ' .ss-r:not(#z#z#z#z#z#z)', S = sel + ' .ss-r .ssns:not(#z#z#z#z#z#z)', N = sel + ' .ss-r .ssn:not(#z#z#z#z#z#z)';
    return R + '{width:auto!important;max-width:' + mw + 'px!important}' +
      S + '{position:static!important;display:flex!important;flex-direction:column!important;align-items:flex-end!important;gap:' + gap + 'px!important;height:auto!important;min-height:0!important}' +
      N + '{position:static!important;inset:auto!important;transform:none!important;translate:none!important;scale:none!important;display:block!important;opacity:1!important;visibility:visible!important;margin:0!important;padding:0!important;' +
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
    '.s1lu.cv:not(.cv1)>*:not(.s1b):not(.s1cap):not(.s1sp):not(#z#z#z){filter:grayscale(calc((1 - var(--cv,0))*.9)) brightness(calc(.74 + var(--cv,0)*.26))!important;opacity:1!important}' +
    /* phone bottom block: series name on one line, then the band on screen in gold and its hook; the count moves to the bill */
    '.s1c.cv>.cvk:not(#z#z#z#z){display:none!important}' +
    '.s1c.cv .cvh .cvt.cvy:not(#z#z){font-size:30px!important;line-height:1.04!important}.s1c.cv .cvh .cvt .cvpk:not(#z#z){display:inline!important;font-size:inherit!important;letter-spacing:.02em!important;margin:0!important}.s1c.cv .cvh .cvt .cvpk::after{content:" "}' +
    '.cvh .cvt>.cvx:not(#z#z){display:block!important;margin:6px 0 0;text-transform:none;letter-spacing:0}' +
    '.cvx .cvxl{display:block;font:800 12px/1 var(--text,"Bricolage Grotesque",sans-serif);letter-spacing:.16em;text-transform:uppercase;color:' + C0 + ';margin:0 0 6px;text-shadow:' + TS + '}.cvx .cvxl:empty{display:none}' +
    '.cvx .cvxn{display:block;text-transform:uppercase;font:400 19px/1 var(--display,"Pickathon 2014",sans-serif);letter-spacing:.04em;text-transform:uppercase;color:' + G + ';text-shadow:' + TS + '}' +
    '.cvx .cvxh{display:block;margin:6px 0 0;font:600 15px/1.3 var(--text,"Bricolage Grotesque",sans-serif);color:' + C0 + ';text-shadow:' + TS + ';max-width:300px}.cvx .cvxh:empty{display:none}' +
    '.cvh .cvm.cvfree:not(#z#z#z#z){width:auto!important;height:auto!important;border-radius:0!important;overflow:visible!important;background:none!important;box-shadow:none!important}' +
    '.cvh .cvm.cvfree img:not(#z#z#z#z#z){width:auto!important;height:var(--cvmh,76px)!important;max-width:none!important;object-fit:contain!important;background:none!important;border-radius:0!important;filter:drop-shadow(0 1px 5px rgba(0,0,0,.45))}' +
    '.s1c.cv>.cvh:not(#z#z#z),.d1c.cv>.cvh:not(#z#z#z){align-items:center!important}' +
    /* computer: the same block as the phone, larger. No count line, no stacked year, name and ring off the left edge */
    '@media (min-width:900px){.d1c.cv>.d1k:not(#z#z#z#z){display:none!important}' +
    '.d1c.cv .cvh .cvt.cvy:not(#z#z#z){font-size:58px!important;line-height:1.02!important;white-space:nowrap}.d1c.cv .cvh .cvt .cvpk:not(#z#z#z){display:inline!important;font-size:inherit!important;letter-spacing:.02em!important;margin:0!important}.d1c.cv .cvh .cvt .cvpk::after{content:" "}' +
    '.d1c.cv .cvh:not(#z#z#z){gap:22px!important}.d1c.cv .cvx .cvxl{font-size:14px;margin:0 0 8px}.d1c.cv .cvx .cvxn{font-size:34px}.d1c.cv .cvx .cvxh{font-size:20px;margin-top:10px;max-width:560px}.d1c.cv .cvh .cvt>.cvx:not(#z#z#z){margin-top:12px}' +
    '.d1op.cv .gl-on .gl-pf:not(#z#z#z#z){display:none!important}' +
    '.d1op.cv .gl-on:not(#z#z#z#z){left:50%!important;right:auto!important;bottom:auto!important;top:47%!important;width:auto!important;transform:translate(-50%,-50%)!important}' +
    '.d1op.cv .gl-on .gl-p:not(#z#z#z#z){width:96px!important;height:96px!important}.d1op.cv .gl-on .gl-p svg{width:30px;height:30px}}' +
    /* one play ring, the site's own, in the middle of the photo; the name that sat beside it is now in the block below */
    '.s1op.cv .gl-on .gl-pf:not(#z#z#z#z){display:none!important}' +
    '.s1op.cv .gl-on:not(#z#z#z#z){left:50%!important;right:auto!important;bottom:auto!important;top:47%!important;width:auto!important;transform:translate(-50%,-50%)!important}';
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
    var t = Date.now(), C = op.querySelector('.s1c.cv,.d1c.cv'), b = C && C.getBoundingClientRect(), bill = op.querySelector('.ss-r .ssns'), done = C && (C.querySelector('.cvx') || !op.querySelector('.ss-r .ssn[data-an]'));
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
  function draw(R) {
    var all = R.querySelectorAll ? R.querySelectorAll('.ss-op.gl') : []; for (var a = 0; a < all.length; a++) if (all[a].offsetHeight) settle(all[a]);
    var ops = R.querySelectorAll ? R.querySelectorAll('.s1op.cv,.d1op.cv') : [];
    for (var i = 0; i < ops.length; i++) {
      var op = ops[i], ss = op.querySelector('.ss-r .ssns'); if (!ss) continue;
      var rows = ss.querySelectorAll('.ssn[data-an]'); if (!rows.length) continue;
      /* fit: the bill ends above the play ring. Rows leave from the bottom, never a featured act (one still on today's list) and never the act on screen. Worked out once per size. */
      var ob = op.getBoundingClientRect(), key = rows.length + '|' + Math.round(ob.width) + '|' + Math.round(ob.height);
      if (ss.getAttribute('data-fit') !== key && ob.height > 200) {
        var j; for (j = 0; j < rows.length; j++) rows[j].classList.remove('cvcut');
        var ring = op.querySelector('.gl-on .gl-p'), rb = ring ? ring.getBoundingClientRect() : null, sb = ss.getBoundingClientRect(), under = rb && rb.height && rb.right > sb.left - 20, lim = under ? rb.top - 34 : ob.bottom - 76;
        for (j = rows.length - 1; j >= 0 && ss.getBoundingClientRect().bottom > lim; j--) { if (/\b(xn)\b/.test(rows[j].className) && !/\bcvon\b/.test(rows[j].className)) rows[j].classList.add('cvcut'); }
        ss.setAttribute('data-fit', key);
      }
      var shown = rows.length - ss.querySelectorAll('.ssn.cvcut').length;
      var lc = op.querySelector('.gl-lc'), tot = lc ? parseInt((lc.textContent || '').replace(/[^0-9]/g, ''), 10) : 0, more = tot > shown ? '+ ' + (tot - shown) + ' more' : '';
      if ((ss.getAttribute('data-more') || '') !== more) { if (more) ss.setAttribute('data-more', more); else ss.removeAttribute('data-more'); }
      var C = op.querySelector('.s1c.cv,.d1c.cv'), h = C && C.querySelector('.cvh'), T = h && h.querySelector('.cvt'); if (!T) continue;
      var x = T.querySelector('.cvx'); if (!x) { x = document.createElement('span'); x.className = 'cvx'; x.innerHTML = '<span class="cvxl"></span><b class="cvxn"></b><span class="cvxh"></span>'; T.appendChild(x); }
      mark(h, T, /d1c/.test(C.className));
      var on = ss.querySelector('.ssn.cvon'), nm = on ? on.getAttribute('data-an') : '';
      /* the small label above the band: the act-year's class as the live class path has it (Discovery, Legend, Deep cut), put on the row by the page as data-cls.
         One word: when an act has both flags the class path already keeps the one earned first. Nothing is worked out or typed here. */
      var lb = (on && on.getAttribute('data-cls')) || '', xl = x.querySelector('.cvxl'); if (xl.textContent !== lb) xl.textContent = lb;
      if (x.getAttribute('data-n') !== nm) { x.setAttribute('data-n', nm); x.querySelector('.cvxn').textContent = nm; var hk = x.querySelector('.cvxh');
        /* Zale Dec 25 08:49: "swipe a band sideways, text jerks up and down". The name changed a frame before its line, and the lines run one to three
           rows, so the headline moved on every swipe. The line now changes with the name, and its box keeps the height of the longest line in the set. */
        room(op, x, hk);
        /* the hero text is the hook that heads the act's liner-notes story (Zale Dec 23 14:28: "I prefer the hooks from the stories in the liner notes"):
           story.title in Copy's live shelf story, read through pkArtist (Lineup & Watch's bundle). Nothing typed here and no other stand-in.
           Dec 23 15:20 (design_lineup_watch-489): where the row carries data-hook (Lineup & Watch's merged hook, 70 characters or less; draft 1, not yet
           approved by Zale) that line shows first; story.title only where the row has none. data-hs on the block says which is showing (row or story). */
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
