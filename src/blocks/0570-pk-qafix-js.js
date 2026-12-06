/*pk-qafix (site_qa-2): keep every city-map spot label inside the map card (labels at the edges could poke out a few px at 1024 and 1180 landscape)*/
(function () {
  function fit() {
    document.querySelectorAll('.pk-cy-m').forEach(function (m) {
      var M = m.getBoundingClientRect(); if (!M.width) return;
      m.querySelectorAll('.pk-cy-s b').forEach(function (b) {
        var s = b.getAttribute('data-fx') || '0,0', o = s.split(',').map(Number), r = b.getBoundingClientRect(); if (!r.width) return;
        var dx = o[0], dy = o[1], P = 4;
        if (r.right > M.right - P) dx -= r.right - (M.right - P); else if (r.left < M.left + P) dx += (M.left + P) - r.left;
        if (r.bottom > M.bottom - P) dy -= r.bottom - (M.bottom - P);
        if (dx !== o[0] || dy !== o[1]) { b.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px'; b.setAttribute('data-fx', dx + ',' + dy); }
      });
    });
  }
  setInterval(fit, 700); window.addEventListener('resize', function () { document.querySelectorAll('.pk-cy-s b[data-fx]').forEach(function (b) { b.style.translate = ''; b.removeAttribute('data-fx'); }); fit(); });
})();
