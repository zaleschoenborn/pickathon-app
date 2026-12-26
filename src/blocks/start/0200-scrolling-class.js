/* Phones and tablets: html.pk-scrolling while the page scrolls down, so the top bar can tuck away. */
(function () {
  var root = document.documentElement,
    last = new WeakMap(),
    lastDoc = 0,
    t = 0,
    TOP = 80;
  /* write the class only when it changes: adding a class that is already there still counts as a change to every script that watches
     <html>, and here that happened on every frame of a scroll (Dec 25, site_qa-79) */
  function show() {
    if (root.classList.contains('pk-scrolling')) root.classList.remove('pk-scrolling');
  }
  function onScroll(e) {
    if (!window.matchMedia || !window.matchMedia('(max-width:1199px)').matches) return;
    var tg = e.target,
      isDoc = !tg || tg === document || tg === document.documentElement || tg === document.body,
      y = isDoc ? window.pageYOffset || 0 : tg.scrollTop || 0,
      p = isDoc ? lastDoc : last.get(tg) || 0;
    if (isDoc) lastDoc = y;
    else last.set(tg, y);
    var d = y - p;
    if (!isDoc && !d) return;
    if (y < TOP || d < -6) {
      show();
      clearTimeout(t);
      return;
    }
    if (d > 6) {
      if (!root.classList.contains('pk-scrolling')) root.classList.add('pk-scrolling');
      clearTimeout(t);
      t = setTimeout(show, 900);
    }
  }
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
})();
