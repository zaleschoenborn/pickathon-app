/* Marks the page while a full-screen panel is open, so the page behind it stops scrolling. */
(function () {
  function chk() {
    var on = false;
    try {
      var q = document.body.querySelectorAll('div,section,aside');
      for (var i = 0; i < q.length && !on; i++) {
        var e = q[i];
        if (e.closest('.pk-lsn')) continue;
        if (e.closest('.pk-vo-dock')) continue; /* the small player bar is not a full-screen panel (design_home-410) */
        var c = getComputedStyle(e);
        if (c.position !== 'fixed') continue;
        var z = parseInt(c.zIndex, 10);
        if (!(z >= 100)) continue;
        var r = e.getBoundingClientRect();
        if (
          r.width >= innerWidth * 0.9 &&
          r.height >= innerHeight * 0.9 &&
          c.display !== 'none' &&
          c.visibility !== 'hidden' &&
          +c.opacity > 0
        )
          on = true;
      }
    } catch (x) {}
    document.documentElement.classList.toggle('pk-ovl', on);
  }
  var st = 0;
  document.addEventListener(
    'scroll',
    function () {
      st = Date.now();
    },
    { capture: true, passive: true }
  );
  setInterval(function () {
    if (document.hidden || Date.now() - st < 600) return;
    (
      window.requestIdleCallback ||
      function (f) {
        f();
      }
    )(chk);
  }, 500);
})();
