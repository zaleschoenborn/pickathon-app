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
      sel + ' .ss-r .ssns[data-more]::after{content:attr(data-more);font:800 ' + (lo - 2) + 'px/1 var(--text,"Bricolage Grotesque",sans-serif);letter-spacing:.14em;text-transform:uppercase;color:' + G + ';text-shadow:' + TS + ';margin-top:2px}';
  }
  CSS += bill('.s1op.cv', 13, 19, .62, 25, 236, 6) + '@media (min-width:900px){' + bill('.d1op.cv', 18, 30, .95, 42, 520, 9) + '}' +
    /* phone bottom block: series name on one line, then the band on screen in gold and its hook; the count moves to the bill */
    '.s1c.cv>.cvk:not(#z#z#z#z){display:none!important}' +
    '.s1c.cv .cvh .cvt.cvy:not(#z#z){font-size:30px!important;line-height:1.04!important}.s1c.cv .cvh .cvt .cvpk:not(#z#z){display:inline!important;font-size:inherit!important;letter-spacing:.02em!important;margin:0!important}.s1c.cv .cvh .cvt .cvpk::after{content:" "}' +
    '.s1c.cv>.cvx:not(#z#z#z#z){display:block!important;order:2;margin:-14px 0 0 72px}' +
    '.cvx .cvxl{display:block;font:800 12px/1 var(--text,"Bricolage Grotesque",sans-serif);letter-spacing:.16em;text-transform:uppercase;color:' + C0 + ';margin:0 0 6px;text-shadow:' + TS + '}.cvx .cvxl:empty{display:none}' +
    '.cvx .cvxn{display:block;font:400 19px/1 var(--display,"Pickathon 2014",sans-serif);letter-spacing:.04em;text-transform:uppercase;color:' + G + ';text-shadow:' + TS + '}' +
    '.cvx .cvxh{display:block;margin:6px 0 0;font:600 15px/1.3 var(--text,"Bricolage Grotesque",sans-serif);color:' + C0 + ';text-shadow:' + TS + ';max-width:300px}.cvx .cvxh:empty{display:none}' +
    /* one play ring, the site's own, in the middle of the photo; the name that sat beside it is now in the block below */
    '.s1op.cv .gl-on .gl-pf:not(#z#z#z#z){display:none!important}' +
    '.s1op.cv .gl-on:not(#z#z#z#z){left:50%!important;right:auto!important;bottom:auto!important;top:47%!important;width:auto!important;transform:translate(-50%,-50%)!important}';
  function draw(R) {
    var ops = R.querySelectorAll ? R.querySelectorAll('.s1op.cv,.d1op.cv') : [];
    for (var i = 0; i < ops.length; i++) {
      var op = ops[i], ss = op.querySelector('.ss-r .ssns'); if (!ss) continue;
      var rows = ss.querySelectorAll('.ssn[data-an]'); if (!rows.length) continue;
      /* fit: the bill ends above the play ring. Rows leave from the bottom, never a featured act (one still on today's list) and never the act on screen. Worked out once per size. */
      var ob = op.getBoundingClientRect(), key = rows.length + '|' + Math.round(ob.width) + '|' + Math.round(ob.height);
      if (ss.getAttribute('data-fit') !== key && ob.height > 200) {
        var j; for (j = 0; j < rows.length; j++) rows[j].classList.remove('cvcut');
        var ring = op.querySelector('.gl-on .gl-p'), rb = ring ? ring.getBoundingClientRect() : null, lim = (rb && rb.height ? rb.top : ob.top + ob.height * .44) - 34;
        for (j = rows.length - 1; j >= 0 && ss.getBoundingClientRect().bottom > lim; j--) { if (/\b(xn)\b/.test(rows[j].className) && !/\bcvon\b/.test(rows[j].className)) rows[j].classList.add('cvcut'); }
        ss.setAttribute('data-fit', key);
      }
      var shown = rows.length - ss.querySelectorAll('.ssn.cvcut').length;
      var lc = op.querySelector('.gl-lc'), tot = lc ? parseInt((lc.textContent || '').replace(/[^0-9]/g, ''), 10) : 0, more = tot > shown ? '+ ' + (tot - shown) + ' more' : '';
      if ((ss.getAttribute('data-more') || '') !== more) { if (more) ss.setAttribute('data-more', more); else ss.removeAttribute('data-more'); }
      var C = op.querySelector('.s1c.cv'), h = C && C.querySelector('.cvh'); if (!h) continue;
      var x = C.querySelector('.cvx'); if (!x) { x = document.createElement('p'); x.className = 'cvx'; x.innerHTML = '<span class="cvxl"></span><b class="cvxn"></b><span class="cvxh"></span>'; h.parentNode.insertBefore(x, h.nextSibling); }
      var on = ss.querySelector('.ssn.cvon'), nm = on ? on.getAttribute('data-an') : '';
      if (x.getAttribute('data-n') !== nm) { x.setAttribute('data-n', nm); x.querySelector('.cvxn').textContent = nm; var hk = x.querySelector('.cvxh'); hk.textContent = '';
        if (on && window.pkArtist && window.pkArtist.hook) (function (x, hk, nm, sl) { window.pkArtist.hook(sl).then(function (t) { if (x.getAttribute('data-n') === nm) hk.textContent = t || ''; }, function () {}); })(x, hk, nm, on.getAttribute('data-art')); }
    }
  }
  /* the cover is drawn inside the page's own root (.lx-host), so the rules go there; written once per root, nothing is written again at rest */
  function put(R) { if (!R || (R.getElementById && R.getElementById('pk-cover-template-css'))) return; var st = document.createElement('style'); st.id = 'pk-cover-template-css'; st.textContent = CSS; (R.head || R).appendChild(st); }
  function pass() { put(document); var hs = document.querySelectorAll('.lx-host'); for (var i = 0; i < hs.length; i++) if (hs[i].shadowRoot) { put(hs[i].shadowRoot); try { draw(hs[i].shadowRoot); } catch (e) {} } }
  pass(); setInterval(pass, 700);
})();
