/* Nov 29 (Zale): a phone or tablet BROWSER (not the installed app) gets a menu button and a top app banner instead of the bottom tabs */
(function () {
  try {
    var sa = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    if (!sa && !(window.__S1 && window.innerWidth < 900)) {   /* one shelf (Zale Dec 22 13:51): phone browsers get the bottom tabs too */
      document.documentElement.classList.add('pk-brw');
      if (window.matchMedia && matchMedia('(pointer: coarse)').matches) window.__pkBanOwn = 1;
    }
  } catch (e) {}
})();
