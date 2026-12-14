/* Finds black bars in video thumbnails and zooms the picture just enough to hide them. */
(function () {
  var B = [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8],
    VC = {},
    st = null;
  function det(im) {
    try {
      var c = document.createElement('canvas');
      c.width = 160;
      c.height = 90;
      var x = c.getContext('2d');
      x.drawImage(im, 0, 0, 160, 90);
      var d = x.getImageData(0, 0, 160, 90).data,
        col = [],
        row = [],
        i,
        j;
      for (i = 0; i < 160; i++) {
        var a = [];
        for (j = 0; j < 90; j++) {
          var p = (j * 160 + i) * 4;
          a.push(d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11);
        }
        a.sort(function (u, v) {
          return u - v;
        });
        col.push(a[87]);
      }
      for (j = 0; j < 90; j++) {
        var b = [];
        for (i = 0; i < 160; i++) {
          var q = (j * 160 + i) * 4;
          b.push(d[q] * 0.3 + d[q + 1] * 0.59 + d[q + 2] * 0.11);
        }
        b.sort(function (u, v) {
          return u - v;
        });
        row.push(b[155]);
      }
      function run(v) {
        var n = 0;
        for (var k = 0; k < v.length; k++) {
          if (v[k] <= 22) n++;
          else break;
        }
        return n;
      }
      var l = run(col) / 160,
        r = run(col.slice().reverse()) / 160,
        t = run(row) / 90,
        b = run(row.slice().reverse()) / 90,
        p = 0,
        e = 0;
      if (Math.abs(l - r) <= 0.03 && Math.min(l, r) > 0.03) p = Math.min(l, r);
      if (Math.abs(t - b) <= 0.03 && Math.min(t, b) > 0.04) e = Math.min(t, b);
      if (p > 0.3 || e > 0.2 || !(p || e)) return 0;
      var s = Math.max(p ? 1 / (1 - 2 * p) : 1, e ? 1 / (1 - 2 * e) : 1) + 0.01;
      for (var n = 0; n < B.length; n++) if (s <= B[n] + 0.001) return B[n];
      return B[B.length - 1];
    } catch (err) {
      return 0;
    }
  }
  function vz(u) {
    if (u in VC) return;
    VC[u] = 0;
    var im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = function () {
      var s = det(im);
      if (!s) return;
      VC[u] = s;
      if (!st) {
        st = document.createElement('style');
        document.head.appendChild(st);
      }
      st.appendChild(document.createTextNode('img[src="' + u.replace(/"/g, '%22') + '"]{scale:' + s + '}'));
    };
    im.src = u;
  }
  function sweep(n) {
    if (n.nodeType !== 1) return;
    var l = n.tagName === 'IMG' ? [n] : n.querySelectorAll ? n.querySelectorAll('img[src*="vimeocdn.com"]') : [];
    for (var i = 0; i < l.length; i++) if (/\/\/i\.vimeocdn\.com\//.test(l[i].src)) vz(l[i].src);
  }
  window.__pkDet = function (u, cb) {
    var im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = function () {
      cb(det(im));
    };
    im.onerror = function () {
      cb(-1);
    };
    im.src = u;
  };
  try {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'attributes') sweep(m.target);
        else for (var i = 0; i < m.addedNodes.length; i++) sweep(m.addedNodes[i]);
      });
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src'],
    });
    sweep(document.documentElement);
  } catch (e) {}
})();
