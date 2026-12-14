/* A missing large YouTube thumbnail falls back to the smaller one; window.PKFULL tells full sets from single songs. */
(function () {
  document.addEventListener(
    'error',
    function (e) {
      var im = e.target;
      if (im && im.tagName === 'IMG' && /i\.ytimg\.com\/vi\/[\w-]{11}\/hq720\.jpg/.test(im.src)) {
        e.stopImmediatePropagation();
        im.src = im.src.replace('/hq720.jpg', '/hqdefault.jpg');
      }
    },
    true
  );
  var PKIX = new WeakMap();
  window.PKFULL = function (d, x) {
    var mm = x && (x.m || x.v),
      u = mm && mm.u;
    if (!u) return false;
    if (/full set|whole set|live set/i.test(mm.t || '')) return true;
    var y = /(?:v=|youtu\.be\/)([\w-]{11})/.exec(u),
      vm = /vimeo\.com\/(\d+)/.exec(u);
    if (!y && !vm) return false;
    var FR =
      /[-\u2013]\s*(?:Lucky[ _]Barn|Galaxy[ _]Barn|Woods|Grove|Windmill|Paddock|Treeline|Cherry Hill|Mountain|Starlight|Courtyard|Orchard|Refuge|Farmhouse|Fir Meadow)(?: Stage)?\s*[-\u2013]\s*(?:19|20)\d\d\b|full set|\bpt ?\d\b|rough .*cut|-RAW/i;
    var V = (d && d.videos) || [],
      ix = PKIX.get(V);
    /* speed (Site Build, Dec 7): the video list is indexed once instead of scanned for every card on every render; same answers */ if (
      !ix ||
      ix.n !== V.length
    ) {
      ix = { n: V.length, y: {}, v: {} };
      for (var i = 0; i < V.length; i++) {
        var v = V[i];
        if (v.cad) continue;
        var hit = !!(v.f || FR.test(String(v.s || '')));
        if (v.id) ix.y[v.id] = ix.y[v.id] || hit;
        if (v.vm) ix.v[v.vm] = ix.v[v.vm] || hit;
      }
      PKIX.set(V, ix);
    }
    return !!((y && ix.y[y[1]]) || (vm && ix.v[vm[1]]));
  };
  document.addEventListener(
    'load',
    function (e) {
      var im = e.target;
      if (
        im &&
        im.tagName === 'IMG' &&
        im.naturalWidth === 120 &&
        /i\.ytimg\.com\/vi\/[\w-]{11}\/hq720\.jpg/.test(im.src)
      ) {
        im.src = im.src.replace('/hq720.jpg', '/hqdefault.jpg');
      }
    },
    true
  );
})();
