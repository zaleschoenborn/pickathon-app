/* Archive cards: the corner already shows the first year, so the pill just says Watch; it adds a year only when the clip is from a different year. */
(function () {
  var q = 0;
  function fix() {
    q = 0;
    try {
      document.querySelectorAll('.pk-arch-c .pk-bnd-p.cp i').forEach(function (el) {
        var m = /Watch from Pickathon (\d{4})/.exec(el.textContent || '');
        if (!m) return;
        var c = el.closest('.pk-arch-c'),
          ai = c && c.querySelector('.pk-ai[data-y]'),
          fy = ai && ai.getAttribute('data-y');
        if (!fy) return;
        el.textContent = String(fy) === m[1] ? 'Watch' : 'Watch ' + m[1];
      });
    } catch (e) {}
  }
  function sch() {
    if (!q) {
      q = 1;
      requestAnimationFrame(fix);
    }
  }
  try {
    new MutationObserver(sch).observe(document.body, { childList: true, subtree: true, characterData: true });
  } catch (e) {}
  sch();
})();
