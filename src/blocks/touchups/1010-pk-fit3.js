/*pk-fit3*/ (function () {
  var mem = {};
  function sel() {
    return [
      ['nb', '.pk-nb', '--pk-ch'],
      ['bk', '.pk-bsec .pk-one', '--pk-ch'],
    ];
  }
  function sync() {
    try {
      sel().forEach(function (a) {
        var e = document.querySelector(a[1]);
        if (!e) return;
        var v = e.style.getPropertyValue(a[2]);
        if (v) {
          mem[a[0]] = v;
        } else if (mem[a[0]] && window.matchMedia('(min-width:1200px)').matches) {
          e.style.setProperty(a[2], mem[a[0]]);
        }
      });
    } catch (x) {}
  }
  new MutationObserver(sync).observe(document.body, { childList: true, subtree: true });
  setInterval(sync, 300);
})();
