/*pk-hr-js*/ (function () {
  function ph() {
    return matchMedia('(max-width:600px) and (orientation:portrait)').matches;
  }
  document.addEventListener(
    'click',
    function (e) {
      try {
        if (!ph()) return;
        var sec = document.querySelector('section[aria-label="Welcome"]');
        var inp = document.getElementById('pk-hero-em');
        if (!sec || !inp) return;
        var panel = inp.closest('div[style*="max-width: 560px"]');
        if (panel && panel.contains(e.target)) return;
        var bs = sec.querySelectorAll('h1 ~ div > button');
        for (var i = 0; i < bs.length; i++) {
          if (bs[i].contains(e.target)) return;
        }
        for (var j = 0; j < bs.length; j++) {
          if (/^\s*close\s*$/i.test(bs[j].textContent)) {
            bs[j].click();
            break;
          }
        }
      } catch (x) {}
    },
    true
  );
  function r0(sec) {
    var r = sec.getBoundingClientRect();
    return r.bottom > window.innerHeight - 90 && r.top < window.innerHeight - 200;
  }
  function dock() {
    try {
      var d = document.querySelector('div[style*="position: fixed"][style*="z-index: 45"]');
      if (!d) return;
      var sec = document.querySelector('section[aria-label="Welcome"]');
      var up = false;
      if (sec && ph()) {
        var r = sec.getBoundingClientRect();
        up = r.bottom > window.innerHeight - 90 && r.top < window.innerHeight - 200;
      }
      document.documentElement.classList.toggle('pk-hero-gone', !(sec && r0(sec)));
      var fo = !!document.getElementById('pk-hero-em') && ph();
      if (fo) {
        d.style.setProperty('display', 'none', 'important');
        return;
      } else if (d.style.display === 'none') {
        d.style.removeProperty('display');
      }
      if (d.style.getPropertyPriority('bottom') === 'important') {
        d.style.removeProperty('bottom');
      }
    } catch (x) {}
  }
  setInterval(dock, 300);
  dock();
  var mn = document.querySelector('main');
  if (mn) mn.addEventListener('scroll', dock, { passive: true });
})();
