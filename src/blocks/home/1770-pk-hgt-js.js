/* Phone and tablet browsers: sizes Home's first photo to the screen under the app banner. */
(function () {
  function tick() {
    try {
      var de = document.documentElement,
        home = document.getElementById('pkh2'),
        mast = document.querySelector('.pk-mast'),
        hero = home && home.querySelector('.h2-s0');
      var on = false;
      if (
        de.classList.contains('pk-brw') &&
        home &&
        hero &&
        mast &&
        innerWidth < 1200 &&
        !document.getElementById('tk-hcart') &&
        !de.classList.contains('tk-lock')
      ) {
        var hb = (mast.closest('header') || mast.parentElement).getBoundingClientRect().bottom,
          r = hero.getBoundingClientRect(),
          s3 = document.getElementById('h2-h4'),
          s3s = s3 && (s3.closest('.h2-bt') || s3.closest('section') || s3),
          s3r = s3s && s3s.getBoundingClientRect();
        on = r.bottom < hb + 8 && !(s3r && s3r.top < innerHeight * 0.6 && s3r.bottom > hb);
      }
      if (on && mast && !(mast.nextElementSibling && mast.nextElementSibling.classList.contains('pk-hgt-b'))) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pk-hgt-b';
        b.textContent = 'Tickets'; /* design_home-152 (Zale Dec 14): phones and tablets say Tickets, clear of the star */
        b.addEventListener('click', function () {
          try {
            if (window.__pkToStep3) window.__pkToStep3();
          } catch (e) {}
        });
        mast.parentElement.insertBefore(b, mast.nextSibling);
      }
      de.classList.toggle('pk-hgt', on);
    } catch (e) {}
  }
  addEventListener('scroll', tick, { passive: true, capture: true });
  addEventListener('resize', tick);
  setInterval(tick, 700);
})();
