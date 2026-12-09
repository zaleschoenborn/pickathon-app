/* Removes a video card whose thumbnail is missing or a placeholder. */
(function () {
  function bad(im) {
    var t = im.closest && im.closest('[data-pkt]');
    if (t) t.remove();
  }
  document.addEventListener(
    'error',
    function (e) {
      var im = e.target;
      if (im && im.tagName === 'IMG' && im.closest && im.closest('[data-pkt]')) bad(im);
    },
    true
  );
  document.addEventListener(
    'load',
    function (e) {
      var im = e.target;
      if (im && im.tagName === 'IMG' && im.closest && im.closest('[data-pkt]') && im.naturalWidth <= 130) bad(im);
    },
    true
  );
})();
