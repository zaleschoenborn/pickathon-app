/* Dec 6 design_studio-128: page tint classes on body instead of body:has() (speed). Sets body.pg-pkn / pg-pkf / pg-pk27 while that page is on screen. */ (function () {
  var C = ['pkn', 'pkf', 'pk27'],
    q = 0;
  function sync() {
    q = 0;
    var b = document.body;
    if (!b) return;
    for (var i = 0; i < C.length; i++) {
      var on = !!document.querySelector('.' + C[i]);
      if (b.classList.contains('pg-' + C[i]) !== on) b.classList.toggle('pg-' + C[i], on);
    }
  }
  function soon() {
    if (!q) {
      q = 1;
      requestAnimationFrame(sync);
    }
  }
  function start() {
    sync();
    try {
      new MutationObserver(soon).observe(document.getElementById('root') || document.body, {
        childList: true,
        subtree: true,
      });
    } catch (e) {}
    addEventListener('hashchange', soon);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
