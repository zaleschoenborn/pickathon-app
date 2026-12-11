/* Nov 29 (Zale): a phone or tablet BROWSER (not the installed app) gets a menu button and a top app banner instead of the bottom tabs */
(function () {
  try {
    var sa = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    if (!sa) {
      document.documentElement.classList.add('pk-brw');
      if (window.matchMedia && matchMedia('(pointer: coarse)').matches) window.__pkBanOwn = 1;
    }
  } catch (e) {}
})();
