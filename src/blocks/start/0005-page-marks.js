/* Page marks (Farm for Studio, Dec 25; Zale: "do speed up idea"). One attribute on <html>, data-has="...", says which big things are on the page now.
   Why: a CSS rule like html:has(.x) makes the browser recheck the WHOLE page after every small change anywhere. Fourteen such rules together tripled the style
   work when a Farm place opens. So: never write :has() on html, body or #root. Add a mark here and write html[data-has~="mark"] instead.
   The marks are set right after the change, before the browser paints, so nothing flashes. An attribute, not a class: other scripts watch the class. */
(function () {
  var H = document.documentElement;
  function one(c) { return document.getElementsByClassName(c)[0]; }
  function any(c, ok) { for (var l = document.getElementsByClassName(c), i = 0; i < l.length; i++) if (ok(l[i])) return true; return false; }
  function shown(e) { return !e.hasAttribute('hidden'); }
  var MARKS = {
    load: function () { return one('pk-loading'); },                                   /* the "Loading the festival" stand-in */
    tabs: function () { return document.querySelector('#root nav[aria-label="App"]'); },   /* the tab row at the bottom */
    top: function () { return one('pg-home-toprow'); },                                /* Home's own top row */
    ck: function () { return one('pk-ckbar'); },                                       /* cookie choices */
    dbk: function () { return one('pk-dbk'); },                                        /* the computer header's Back */
    co: function () { return document.getElementById('pk-co'); },                      /* checkout, */
    coopen: function () { var c = document.getElementById('pk-co'); return c && shown(c); },   /* and showing */
    vo: function () { return any('pk-vo', function (e) { return !e.classList.contains('pk-vo-dock') && shown(e); }); },   /* the player, full size */
    pv: function () { return any('pkpv', shown); },                                    /* the older place view */
    farm: function () { return document.body && document.body.classList.contains('pkpl-on'); }   /* the Farm map is up */
  };
  var was = null;
  function sync() {
    var o = []; for (var k in MARKS) if (MARKS[k]()) o.push(k);
    var s = o.join(' '); if (s !== was) { was = s; H.setAttribute('data-has', s); }
  }
  window.__pkMarks = sync;   /* for a script that must measure right after its own change */
  sync();
  if (window.MutationObserver) new MutationObserver(sync).observe(H, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'id'] });
})();
