/* Desktop: shrinks the small label row on archive cards until it fits on one line. */
(function () {
  try {
    var q = 0;
    function fit() {
      q = 0;
      try {
        var on = window.innerWidth >= 1200;
        document.querySelectorAll('.pk-bk.pk-one .pk-one-t .pk-kr').forEach(function (row) {
          var kids = [].slice.call(row.children);
          if (!kids.length) return;
          var lab = kids[0];
          var set = function (px) {
            row.style.setProperty('--pkk', px + 'px');
          };
          if (!on) {
            row.style.removeProperty('--pkk');
            return;
          }
          var fs = 15;
          set(fs);
          var need = function () {
            var w = 0;
            kids.forEach(function (k) {
              w += k.getBoundingClientRect().width;
            });
            return w + (kids.length - 1) * 10;
          };
          while (
            fs > 11 &&
            (need() > row.getBoundingClientRect().width - 2 || row.getBoundingClientRect().height > 40)
          ) {
            fs -= 1;
            set(fs);
          }
        });
      } catch (e) {}
    }
    function sched() {
      if (!q) {
        q = 1;
        requestAnimationFrame(fit);
      }
    }
    new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener('resize', sched);
    document.addEventListener(
      'load',
      function (e) {
        if (e.target && e.target.tagName === 'IMG') sched();
      },
      true
    );
    sched();
  } catch (x) {}
})();
