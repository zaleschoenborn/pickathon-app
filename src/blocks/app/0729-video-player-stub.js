/* Video player stand-in (Site Build, Dec 9). The player itself (pages/player/0730) is not on the first screen: it loads in
   idle time, or on the first touch, key press or video request, whichever comes first. Until it arrives, these stand-ins
   take the same calls, wait for it, then pass them on, so no tap is lost. Spotify links open at once (no player needed). */
(function () {
  if (/[?&]embed=1/.test(location.search)) return;
  var VID = /youtube\.com\/(?:watch|playlist\?|embed\/)|youtu\.be\/|vimeo\.com\/(?:video\/)?\d+|player\.vimeo\.com/;
  var SPOT = /open\.spotify\.com\/(?:intl-[a-z]+\/)?track\//;
  var waiting = [];
  function ready() {
    return !!window.__pkVideoReady;
  }
  function fetchPlayer() {
    if (window.__pkPagesLoad) window.__pkPagesLoad('player', flush);
  }
  function flush() {
    waiting.splice(0).forEach(function (f) {
      try {
        f();
      } catch (e) {}
    });
  }
  function later(f) {
    waiting.push(f);
    fetchPlayer();
  }
  /* start fetching on the first tap or key press, so a tap on a video usually finds the player already here. A finger that turns out to be
     scrolling waits until the page is still again: loading the player held the first swipe up by a quarter second on a slow phone
     (Dec 25, site_qa-79). A video request itself never waits (later() above). */
  try {
    var armed = true,
      x0 = 0,
      y0 = 0,
      scrolling = false,
      rest = 0,
      opt = { capture: true, passive: true };
    var start = function () {
      if (!armed) return;
      armed = false;
      clearTimeout(rest);
      EV.forEach(function (q) {
        window.removeEventListener(q[0], q[1], true);
      });
      fetchPlayer();
    };
    var whenStill = function () {
      clearTimeout(rest);
      rest = setTimeout(start, 600);
    };
    var EV = [
      ['keydown', start],
      [
        'pointerdown',
        function (e) {
          if (e.pointerType === 'mouse') start();
        },
      ],
      [
        'touchstart',
        function (e) {
          var t = e.touches[0];
          clearTimeout(rest);
          scrolling = false;
          x0 = t.clientX;
          y0 = t.clientY;
        },
      ],
      [
        'touchmove',
        function (e) {
          var t = e.touches[0];
          if (Math.abs(t.clientX - x0) > 8 || Math.abs(t.clientY - y0) > 8) scrolling = true;
        },
      ],
      [
        'touchend',
        function () {
          if (scrolling) whenStill();
          else start();
        },
      ],
      ['touchcancel', whenStill],
      [
        'scroll',
        function () {
          if (rest) whenStill();
        },
      ],
    ];
    EV.forEach(function (q) {
      window.addEventListener(q[0], q[1], opt);
    });
  } catch (x) {}

  window.__pkPlayVid = function (u, cap) {
    u = String(u || '');
    if (SPOT.test(u)) {
      try {
        window.__pkOpenMusic(u);
      } catch (x) {
        window.open(u, '_blank', 'noopener');
      }
      return true;
    }
    if (!VID.test(u)) return false;
    later(function () {
      window.__pkPlayVid(u, cap);
    });
    return true;
  };
  window.__pkRadio = function (list, label, nm, yr, ctx, i0) {
    if (!list || !list.length) return;
    later(function () {
      window.__pkRadio(list, label, nm, yr, ctx, i0);   /* Dec 12: pass the start index too (the artist player's first tap started at video 1) */
    });
  };
  /* Dec 14: a place's page (Schedule | Art) lives with the player (pages/player/0731); calls wait for it the same way */
  window.__pkPlace = function (id, o) {
    later(function () {
      if (window.__pkPlace && !window.__pkPlace._stub) window.__pkPlace(id, o);
    });
  };
  window.__pkPlace._stub = 1;
  window.__pkVideo = function () {
    var a = arguments;
    later(function () {
      window.__pkVideo.apply(null, a);
    });
  };
  /* a YouTube or Vimeo link anywhere on the page opens in the player (the player's own listener takes over once it is here) */
  window.addEventListener(
    'click',
    function (e) {
      if (ready()) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.closest('[data-nolb]')) return;
      var h = a.getAttribute('href') || '';
      if (!/youtube\.com\/(?:watch|playlist\?)|youtu\.be\/|vimeo\.com\/\d+/.test(h) || /music\.youtube\.com/.test(h)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      later(function () {
        window.__pkVideoLink(a);
      });
    },
    true
  );
  /* the Farm map asks for a video by message */
  window.addEventListener('message', function (e) {
    var m = e.data;
    if (ready() || !m || m.pkMap !== 'vid' || typeof m.u !== 'string' || e.origin !== location.origin) return;
    later(function () {
      window.__pkPlayVid(m.u, typeof m.c === 'string' ? m.c : '');
    });
  });
})();
