/* Year-tour photos: wide copies (i/tfw) on desktop, narrow (i/tf) elsewhere. */
(function () {
  var mq = window.matchMedia('(min-width:1200px)');
  function sw(im) {
    var s = im.getAttribute('src') || '';
    var m = s.match(/(^|\/)i\/tfw?(\d\d-[^\/?#]+\.jpg)/);
    if (!m) return;
    var w = mq.matches,
      want = (w ? 'i/tfw' : 'i/tf') + m[2];
    if (s.indexOf(want) < 0) im.setAttribute('src', s.replace(/i\/tfw?\d\d-[^\/?#]+\.jpg/, want));
  }
  new MutationObserver(function (rs) {
    rs.forEach(function (r) {
      if (r.type === 'attributes') sw(r.target);
      else
        r.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.tagName === 'IMG') sw(n);
          else if (n.querySelectorAll) n.querySelectorAll('img').forEach(sw);
        });
    });
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  mq.addEventListener &&
    mq.addEventListener('change', function () {
      document.querySelectorAll('img').forEach(sw);
    });
})();
