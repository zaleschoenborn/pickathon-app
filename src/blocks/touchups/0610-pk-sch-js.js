/* F2: the Schedule day/kind bar sticks just under whatever top chrome is showing (header, ticket bar), measured, never hand-set */ (function () {
  var q = 0;
  function chromeBottom(bar) {
    var y = 0,
      x = Math.round(innerWidth / 2),
      guard = 0;
    while (guard++ < 6) {
      var e = document.elementFromPoint(x, y + 1);
      var hit = null;
      while (e && e !== document.body) {
        if (e === bar || bar.contains(e)) return y;
        var cs = getComputedStyle(e);
        if (cs.position === 'fixed' || cs.position === 'sticky') {
          hit = e;
        }
        e = e.parentElement;
      }
      if (!hit) return y;
      var r = hit.getBoundingClientRect();
      if (r.bottom <= y + 1 || r.top > y + 2 || r.height > innerHeight * 0.35) return y;
      y = Math.round(r.bottom);
    }
    return y;
  }
  function tick() {
    q = 0;
    var bar = document.querySelector('.pk-schbar');
    if (!bar) return;
    var y = chromeBottom(bar);
    var v = y + 'px';
    if (bar.style.getPropertyValue('--pk-schtop') !== v) bar.style.setProperty('--pk-schtop', v);
  }
  function sch() {
    if (!q) q = requestAnimationFrame(tick);
  }
  addEventListener('scroll', sch, { passive: true, capture: true });
  addEventListener('resize', sch);
  setInterval(sch, 1200);
})();
