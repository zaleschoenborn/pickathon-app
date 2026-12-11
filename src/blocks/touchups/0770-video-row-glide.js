(function () {
  /* Video rows: point at the left or right edge and the row glides that way; the middle holds still. Same feel as the Legends row. */
  if (/[?&]embed=1/.test(location.search)) return;
  var mq = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)'),
    rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var row = null,
    f = 0.5,
    raf = 0,
    last = 0,
    snap = '';
  function rowOf(t) {
    var r = t && t.closest ? t.closest('[style*="overflow-x: auto"]') : null;
    if (!r || r.closest('.pk-bcw')) return null;
    if (r.scrollWidth <= r.clientWidth + 4) return null;
    return r.querySelector('a[href*="youtube.com/watch"],a[href*="youtu.be"],a[href*="vimeo.com/"]') ? r : null;
  }
  function stop() {
    if (row) {
      row.style.scrollSnapType = snap;
    }
    row = null;
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }
  function tick(t) {
    if (!row) {
      raf = 0;
      return;
    }
    var dt = last ? Math.min(64, t - last) : 16;
    last = t;
    var d = f - 0.5,
      a = Math.abs(d),
      z = 1 / 6,
      v = 0;
    if (a > z) {
      var q = Math.min(1, (a - z) / (0.5 - z));
      v = (d < 0 ? -1 : 1) * (0.05 + Math.pow(q, 1.6) * 0.7);
    }
    if (v) row.scrollLeft += dt * v;
    raf = requestAnimationFrame(tick);
  }
  document.addEventListener(
    'mousemove',
    function (e) {
      if (!mq || !mq.matches || (rm && rm.matches)) return;
      var r = rowOf(e.target);
      if (!r) {
        var els = document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY) : [];
        for (var i = 0; i < els.length && !r; i++) r = rowOf(els[i]);
      }
      if (!r) {
        if (row) stop();
        return;
      }
      if (r !== row) {
        stop();
        row = r;
        snap = r.style.scrollSnapType;
        r.style.scrollSnapType = 'none';
      }
      var b = r.getBoundingClientRect();
      f = (e.clientX - b.left) / Math.max(1, b.width);
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    },
    { passive: true }
  );
  document.addEventListener('mouseleave', stop, true);
  window.addEventListener('blur', stop);
  document.addEventListener('scroll', function () {}, { passive: true });
})();
