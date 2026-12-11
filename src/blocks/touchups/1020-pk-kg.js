/*pk-kg*/ (function () {
  function a() {
    try {
      document.querySelectorAll('.pk-bk.pk-one').forEach(function (o) {
        var t = o.querySelector('.pk-one-t'),
          k = t && t.querySelector('.pk-kr'),
          n = t && t.children[1];
        if (!k || !n) return;
        var tr = t.getBoundingClientRect(),
          nr = n.getBoundingClientRect();
        if (!nr.height || !tr.height) return;
        var v = Math.round(tr.bottom - nr.top + (matchMedia('(min-width:601px)').matches ? -12 : 10)) + 'px';
        if (k.style.getPropertyValue('bottom') !== v) k.style.setProperty('bottom', v, 'important');
      });
    } catch (e) {}
  }
  setInterval(a, 600);
  addEventListener('resize', a);
  setTimeout(a, 300);
})();
