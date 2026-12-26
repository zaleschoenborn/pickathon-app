/* INFO SHEET: the one info pop-up for the whole site (Zale, Dec 25 22:10 "Yes, Tickets' version everywhere"; owned by Design: Sitewide Rules).
   The cover invites, the drawer browses, the Info Sheet explains. Rules: work/design_studio/page_kinds_ruling_dec25_draft1.md. Looks: .ds-info in 0006.
   Phone: a bottom sheet. Computer (1024+): a side sheet from the right. It replaces the unused .ds-sheet. No page builds its own copy.

   pkInfoSheet.open({
     title: 'Tent camping',                              required, plain text
     lead: 'Pitch your tent in the forest...',           one sentence, plain text
     facts: [['Where', 'Lush Camp'], ...],               up to three, plain text
     photo: 'i/x.jpg', photoAlt: '', map: 'i/y.webp', mapAlt: '',
     questions: [['Where do tents go?', '<p>html</p>'], ...], openFirst: true,
     big: true,                                          a first-level card (one place, or a form) that leads with its photo, nearly full screen, with an X
     html: '...',                                        anything else, for example a form (after the photo)
     back: function () {},                                a second level (one place from a list): the X becomes a back arrow in the same spot, and Back runs
                                                         this instead of closing. It calls open() again with the list. Two levels at most. This level grows on scroll
     focus: '[data-x]',                                  on the way back: the row to scroll to and focus
     after: '...',                                       html after the questions, for one quiet link
     onClose: function () {},                            runs once when the sheet has closed
     here: true,                                         this history entry is already the sheet's own (Back came to it): add no second one
     button: 'Done', onButton: function () {}            the button closes it; onButton runs first, and returning false keeps the sheet open (a form with a mistake)
   });  pkInfoSheet.close();  pkInfoSheet.gone();  takes it down without touching history, for a link in it that opens another page
   X, the button, the dimmed page, Escape, Back and (on a phone) a pull down all close it, and focus returns to what was tapped. 
   A CARD, NOT A SHELF (Zale, Dec 26 00:41: "it looks like a shelf you wanna pull down"): it floats with a gap all round, has no handle, and
   its X and title share one line. Only the Drawer has a handle. The pull down still works for a thumb that tries it, but nothing asks for it. */
(function () {
  var sheet = null, dim = null, from = null, pushed = false, H = document.documentElement;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pic(src, alt, c) { return src ? '<img class="' + c + '" src="' + esc(src) + '" alt="' + esc(alt) + '" decoding="async">' : ''; }
  function body(o) {
    /* one place (the second level): nearly the whole screen, its photo edge to edge at the top with the name on it (Zale, Dec 26 01:05), then the words, the facts and the whole map */
    var big = (o.back || o.big) && o.photo;
    return (big ? '<div class="ds-info-hero">' + pic(o.photo, o.photoAlt, 'ds-info-photo') + '<h2 class="ds-info-title pkp-head" aria-hidden="true">' + esc(o.title) + '</h2></div>' : '') + (o.lead ? '<p class="ds-info-lead">' + esc(o.lead) + '</p>' : '') +
      (o.facts && o.facts.length ? '<div class="ds-info-facts">' + o.facts.slice(0, 3).map(function (f) { return '<div><span>' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></div>'; }).join('') + '</div>' : '') +
      ((big ? o.map : o.photo || o.map) ? '<div class="ds-info-pics' + (!big && o.photo && o.map ? '' : ' one') + '">' + (big ? '' : pic(o.photo, o.photoAlt, 'ds-info-photo')) + pic(o.map, o.mapAlt, 'ds-info-map') + '</div>' : '') + (o.html || '') +
      (o.questions && o.questions.length ? '<div class="ds-info-qs">' + o.questions.map(function (q, i) {
        var on = i === 0 && o.openFirst; return '<div class="ds-info-q' + (on ? ' open' : '') + '"><button type="button" class="ds-info-qh" aria-expanded="' + !!on + '"><span>' + esc(q[0]) + '</span><i aria-hidden="true"></i></button><div class="ds-info-qa">' + q[1] + '</div></div>'; }).join('') + '</div>' : '') + (o.after || '');
  }
  function gone() {
    if (!sheet) return;
    var s = sheet, d = dim, f = from; sheet = dim = from = null; pushed = false;
    H.classList.remove('ds-info-on'); s.classList.remove('in'); if (s._shut) { var sh = s._shut; s._shut = null; sh(); } s.style.transform = ''; d.classList.remove('in');
    setTimeout(function () { s.remove(); d.remove(); }, 240);
    if (f && f.isConnected && f.focus) try { f.focus({ preventScroll: true }); } catch (e) {}
  }
  function close() { if (!sheet) return; if (pushed && history.state && history.state.dsInfo) history.back(); else gone(); }
  function open(o) {
    /* never a sheet from a sheet: the new one takes the old one's place, and one Back still returns to the page */
    if (sheet) { var b = sheet.querySelector('.ds-info-body');
      if (o.back && !sheet._back) { sheet.style.setProperty('--ih', sheet.offsetHeight + 'px'); sheet.getBoundingClientRect(); }   /* the card grows from the size it had */
     b.innerHTML = body(o); b.scrollTop = 0; sheet.setAttribute('aria-label', o.title); sheet.querySelector('.ds-info-title').textContent = o.title; foot(o);
      var to = o.focus && b.querySelector(o.focus); if (to) to.scrollIntoView({ block: 'nearest' }); (to || sheet.querySelector('.ds-info-title')).focus({ preventScroll: true }); return; }
    from = document.activeElement;
    dim = document.createElement('div'); dim.className = 'ds-info-dim'; dim.addEventListener('click', close);
    sheet = document.createElement('div'); sheet.className = 'ds-info';
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', o.title);
    sheet.innerHTML = '<div class="ds-info-head"><button type="button" class="ds-info-x" aria-label="Close"></button><h2 class="ds-info-title" tabindex="-1">' + esc(o.title) + '</h2></div><div class="ds-info-body">' + body(o) + '</div><div class="ds-info-foot"><button type="button" class="ds-btn ds-info-go"></button></div>';
    document.body.appendChild(dim); document.body.appendChild(sheet); foot(o); H.classList.add('ds-info-on');
    sheet.addEventListener('click', function (e) {
      var t = e.target.closest('.ds-info-x,.ds-info-go,.ds-info-qh'); if (!t) return;
      if (t.classList.contains('ds-info-qh')) { var on = t.parentNode.classList.toggle('open'); t.setAttribute('aria-expanded', on); return; }
      if (t.classList.contains('ds-info-x') && sheet._back) { sheet._back(); return; }
      if (t.classList.contains('ds-info-go') && sheet._go && sheet._go(sheet) === false) return;
      close();
    });
    sheet.querySelector('.ds-info-body').addEventListener('scroll', function () { if (!sheet) return; if (sheet._back && this.scrollTop > 8) sheet.classList.add('tall'); var h = this.querySelector('.ds-info-hero'); sheet.classList.toggle('past', !!h && this.scrollTop > h.offsetHeight - 76); }, { passive: true });
    if (o.here && history.state && history.state.dsInfo) pushed = true;
    else try { history.pushState(Object.assign({}, history.state, { dsInfo: 1 }), '', location.href); pushed = true; } catch (e) {}
    if (window.__pkSheetDrag && innerWidth < 1024) window.__pkSheetDrag(sheet, { grips: [sheet.querySelector('.ds-info-head')], body: sheet.querySelector('.ds-info-body'), stops: [function () {}, 'close'], at: function () { return sheet ? 0 : -1; }, open: function () {}, close: close, skip: function (e) { return !!(e.target.closest && e.target.closest('button,input,a')); } });
    var s = sheet, d = dim; s.getBoundingClientRect(); s.classList.add('in'); d.classList.add('in');
    try { s.querySelector('.ds-info-x').focus({ preventScroll: true }); } catch (e) {}
  }
  function foot(o) { sheet.querySelector('.ds-info-go').textContent = o.button || 'Done'; sheet._go = o.onButton || null; sheet._back = o.back || null; sheet._shut = o.onClose || null;
    var x = sheet.querySelector('.ds-info-x'); x.classList.toggle('bk', !!o.back); sheet.classList.toggle('two', !!o.back); sheet.classList.toggle('hero', !!((o.back || o.big) && o.photo)); sheet.classList.remove('past'); x.setAttribute('aria-label', o.back ? 'Back' : 'Close'); if (!o.back) sheet.classList.remove('tall'); }
  /* that Back was ours alone: a page's own pop-up underneath, or the router, must not act on it too */
  function pop(e) { if (!sheet) return false;
    if (!e.state) { gone(); return false; }   /* a new address (a link to another page), not a Back: the router needs it */
    /* on the second level Back goes to the list: the entry just left is put back, so one more Back closes the sheet */
    if (sheet._back) { try { history.pushState(Object.assign({}, history.state, { dsInfo: 1 }), '', location.href); } catch (x) {} sheet._back(); return true; }
    gone(); return true; }   /* the app's Back (0710) asks this first: Chrome calls Back listeners in the order they were loaded, and this file can load late */
  window.addEventListener('hashchange', function () { if (sheet && !(history.state && history.state.dsInfo)) gone(); });   /* an entry marked dsInfo is the sheet's own: leave it open */
  document.addEventListener('keydown', function (e) {
    if (!sheet) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    var F = [].filter.call(sheet.querySelectorAll('button,a[href],input,select,textarea'), function (x) { return x.getClientRects().length; }), a = document.activeElement, i = F.indexOf(a);
    if (e.shiftKey ? i <= 0 : i === F.length - 1) { e.preventDefault(); F[e.shiftKey ? F.length - 1 : 0].focus(); }
  }, true);
  window.pkInfoSheet = { open: open, close: close, gone: gone, pop: pop };
})();
