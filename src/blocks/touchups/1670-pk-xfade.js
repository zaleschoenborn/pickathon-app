/*pk-xfade: Zale, Nov 19. Photo sets (neighborhood heroes, Home neighborhood card, year heroes, map card) crossfade calmly: the next photo is loaded and decoded first, then fades in over the current one; the one underneath stays put until the fade ends, so there is never a dark dip or a jump. 6.5 s per photo. Pauses when the page is hidden, the set is off screen, or reduced motion is on.*/ (function () {
  var HOLD = 6500,
    FADE = 1600,
    S = new WeakMap();
  var RM = false;
  try {
    RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}
  function ready(im) {
    if (im.complete && im.naturalWidth) return Promise.resolve(true);
    try {
      im.loading = 'eager';
    } catch (e) {}
    return new Promise(function (r) {
      var t = setTimeout(function () {
        r(false);
      }, 8000);
      im.addEventListener(
        'load',
        function () {
          clearTimeout(t);
          r(true);
        },
        { once: true }
      );
      im.addEventListener(
        'error',
        function () {
          clearTimeout(t);
          r(false);
        },
        { once: true }
      );
    });
  }
  function dec(im) {
    return ready(im).then(function (ok) {
      if (!ok) return false;
      return (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () {
        return true;
      });
    });
  }
  function sets() {
    var P = [];
    document.querySelectorAll('#root img.pk-nbr').forEach(function (im) {
      var p = im.parentElement;
      if (p && P.indexOf(p) < 0) P.push(p);
    });
    return P;
  }
  function step(p, now) {
    var L = [].slice.call(p.querySelectorAll(':scope > img.pk-nbr')).filter(function (i) {
      return i.style.display !== 'none';
    });
    if (!L.length) return;
    var key = L.map(function (i) {
      return i.getAttribute('src');
    }).join('|');
    var st = S.get(p);
    if (!st || st.key !== key) {
      L.forEach(function (i) {
        i.classList.add('pk-xcut');
        i.classList.remove('pk-xon', 'pk-xtop');
      });
      void p.offsetWidth;
      L.forEach(function (i) {
        i.classList.remove('pk-xcut');
      });
      st = { key: key, k: 0, t: now, busy: false };
      S.set(p, st);
      if (L[0]) dec(L[0]);
      return;
    }
    if (st.busy || RM || document.hidden) return;
    var r = p.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || !r.width) {
      st.t = now;
      return;
    }
    if (now - st.t < HOLD) return;
    var n = (st.k + 1) % (L.length + 1);
    /* 0 = the base photo underneath; 1..N = the set */ st.busy = true;
    if (n === 0) {
      var top = L[st.k - 1];
      L.forEach(function (i) {
        if (i !== top) i.classList.remove('pk-xon', 'pk-xtop');
      });
      if (top) {
        top.classList.remove('pk-xon');
      }
      setTimeout(function () {
        if (top) top.classList.remove('pk-xtop');
        st.k = 0;
        st.t = Date.now();
        st.busy = false;
        if (L[0]) dec(L[0]);
      }, FADE + 50);
      return;
    }
    var nx = L[n - 1];
    dec(nx).then(function (ok) {
      if (!ok || !p.isConnected) {
        st.k = n;
        st.t = Date.now();
        st.busy = false;
        return;
      }
      var pv = st.k ? L[st.k - 1] : null;
      L.forEach(function (i) {
        i.classList.remove('pk-xtop');
      });
      if (pv) {
        pv.classList.add('pk-xon');
      }
      nx.classList.add('pk-xtop');
      requestAnimationFrame(function () {
        nx.classList.add('pk-xon');
      });
      setTimeout(function () {
        if (pv) {
          pv.classList.add('pk-xcut');
          pv.classList.remove('pk-xon');
          void pv.offsetWidth;
          pv.classList.remove('pk-xcut');
        }
        st.k = n;
        st.t = Date.now();
        st.busy = false;
        var nn = L[n % L.length];
        if (nn && n < L.length) dec(nn);
      }, FADE + 50);
    });
  }
  function near(p) {
    try {
      var r = p.getBoundingClientRect(),
        H = innerHeight || 800;
      return r.bottom > -H * 0.5 && r.top < H * 1.5 && r.width > 0;
    } catch (e) {
      return true;
    }
  }
  /* Site Build Dec 6 (speed): only photo sets on or near the screen load and turn; sets further down wait until you scroll to them (was: every set fetched every photo at once) */ function tick() {
    if (document.hidden) return;
    var now = Date.now();
    sets().forEach(function (p) {
      if (!near(p)) return;
      try {
        step(p, now);
      } catch (e) {}
    });
  }
  setInterval(tick, 250);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      sets().forEach(function (p) {
        var st = S.get(p);
        if (st) st.t = Date.now();
      });
    }
  });
})();
