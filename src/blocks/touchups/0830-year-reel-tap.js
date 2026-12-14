/* Year reel: a tap anywhere on the photo plays the clip that is showing. */
(function () {
  document.addEventListener(
    'click',
    function (e) {
      try {
        var t = e.target;
        if (!t || !t.closest) return;
        var f = t.closest('.pk-yreel-f');
        if (!f || t.closest('a,button')) return;
        var best = null,
          bo = 0;
        f.querySelectorAll('figure.pk-rs').forEach(function (g) {
          var cs = getComputedStyle(g);
          if (cs.visibility === 'hidden') return;
          var o = parseFloat(cs.opacity);
          if (o > bo) {
            bo = o;
            best = g;
          }
        });
        if (best && bo > 0.4) {
          var a = best.querySelector('a.pk-rv');
          if (a) a.click();
          else best.click();
        }
      } catch (x) {}
    },
    false
  );
})();
