/* body.pk-pv-scrolled once the page has scrolled, so the preview controls step out of the way. */
(function () {
  function chk() {
    var t = document.getElementById('pk-scroll-phone'),
      d = document.getElementById('pk-scroll-desk');
    var y = Math.max(window.scrollY || 0, t ? t.scrollTop : 0, d ? d.scrollTop : 0);
    document.body.classList.toggle('pk-pv-scrolled', y > 4);
  }
  document.addEventListener('scroll', chk, true);
  window.addEventListener('resize', chk);
})();
