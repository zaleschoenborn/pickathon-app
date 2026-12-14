/* Taps on the instant first screen (Site Build, Dec 9; design_home-38: "Queue the tap and act on it once the app is ready. Don't let a
   tap do nothing. While a tap waits, show it was felt: the tapped button dims slightly, with no spinner.")
   Until Home's live page has drawn, a tap on a link or button in the still copy is held: the button dims, and once Home has drawn
   (1140-pk-home2.js calls window.__pkFirstLive) the same button in the live page is pressed. Only the last tap is kept. */
(function () {
  if (!window.__pkFirst) return;
  var root = document.getElementById('root'),
    q = null,
    live = false;
  function path(el) {
    var p = [];
    while (el && el !== root && el.parentNode) {
      p.unshift(Array.prototype.indexOf.call(el.parentNode.children, el));
      el = el.parentNode;
    }
    return p;
  }
  function at(p) {
    var n = root;
    for (var i = 0; i < p.length && n; i++) n = n.children[p[i]];
    return n;
  }
  function hold(e) {
    if (live) return;
    var t = e.target && e.target.closest && e.target.closest('a,button,[role="button"]');
    if (!t || !root.contains(t)) return;
    e.preventDefault();
    e.stopPropagation();
    if (q && q.el) q.el.style.opacity = '';
    q = { p: path(t), el: t };
    t.style.opacity = '0.6';
  }
  document.addEventListener('click', hold, true);
  window.__pkFirstLive = function () {
    if (live) return;
    live = true;
    document.removeEventListener('click', hold, true);
    if (!q) return;
    if (q.el) q.el.style.opacity = '';
    var p = q.p,
      tag = q.el ? q.el.tagName : '',
      tries = 0;
    q = null;
    (function press() {
      var n = at(p); /* the live button can arrive a moment after the page (the hero's ticket button fills in): look again for up to 2 s */
      if (n && n.tagName === tag && n.click) return n.click();
      if (++tries < 20) setTimeout(press, 100);
    })();
  };
  setTimeout(function () {
    if (window.__pkFirstLive) window.__pkFirstLive();
  }, 20000); /* never hold a tap forever */
})();
