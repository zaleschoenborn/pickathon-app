/* One sheet motion for every pull-up shelf on the phone (Zale, Dec 20 12:07 and 12:11; rulings R009 and R010; owned by Design: Sitewide Rules).
   Moves like Apple Maps and Spotify: the sheet follows the finger 1:1, gives with resistance past its top stop, and on release snaps to
   the stop the flick is heading for (about 0.2 s of travel projected). When the sheet is at its tallest and its own content is scrolled,
   a drag inside it is a scroll. Layout stays with each sheet's own classes: the motion only moves it, then lets the class take over
   (it measures where each stop sits, applies the chosen stop and glides from the finger to it).

   window.__pkSheetDrag(el, {
     grips: [elements a drag may start on],
     body: the sheet's scrolling part (optional),
     stops: [function () {apply tallest}, function () {apply next}, ...],   the last stop may be 'close'
     at: function () { return index of the stop showing now, or -1 when closed },
     open: function () { show the sheet at its first open stop },            used when a drag starts on a closed sheet's grip
     close: function () { hide the sheet at once }                           called after the slide out
     skip: function (event) { return true to ignore a drag that starts on a control }
   }) */
(function () {
  var D = 120;
  function rub(x) { return (1 - 1 / (x * 0.55 / D + 1)) * D; }
  function sheetDrag(el, O) {
    var on = false, got = false, y0 = 0, nat = 0, base = 0, cur = 0, last = [], tops = [];
    var N = O.stops.length;
    function measure() {
      var keep = O.at(), tr = el.style.transition, tf = el.style.transform;
      el.style.transition = 'none';
      el.style.transform = 'none';
      /* a stop may place the sheet by a transform class, so each stop is measured with the inline transform cleared (Zale 22:23: the
         queue snapped instead of gliding because every stop measured the same) */
      tops = O.stops.map(function (f) {
        if (f === 'close') return innerHeight;
        f();
        el.style.transform = '';
        return Math.round(el.getBoundingClientRect().top);
      });
      if (keep >= 0 && O.stops[keep] !== 'close') O.stops[keep]();
      el.style.transform = tf;
      el.style.transition = tr;
    }
    function start(y, e) {
      on = false;
      if (O.skip && O.skip(e)) return;
      on = true; got = false; y0 = y; last = [[y, Date.now()]];
    }
    function move(y, e) {
      if (!on) return;
      var dy = y - y0;
      if (!got) {
        if (Math.abs(dy) < 10) return;
        var shut = O.at() < 0;
        if (shut && dy > 0) { on = false; return; }
        if (!shut && O.body && O.body.contains(e.target) && O.at() === 0 && (O.body.scrollTop > 0 || dy < 0)) { on = false; return; }
        got = true;
        if (shut) { el.style.transition = 'none'; O.open(); }
        el.style.transition = 'none';
        el.style.transform = 'none';
        measure();
        nat = Math.round(el.getBoundingClientRect().top);
        base = shut ? innerHeight : nat;
      }
      var t = base + dy, lo = tops[0];
      if (t < lo) t = lo - rub(lo - t);
      cur = t;
      el.style.transform = 'translateY(' + (t - nat) + 'px)';
      last.push([y, Date.now()]);
      if (last.length > 6) last.shift();
      if (e.cancelable) e.preventDefault();
    }
    function end() {
      if (!on) return;
      on = false;
      if (!got) return;
      var a = last[0], z = last[last.length - 1], v = (z[0] - a[0]) / Math.max(16, z[1] - a[1]);
      /* Zale Dec 21 00:23 (phone: "super touchy, it just flies up"): the sheet has weight. A light touch or a short drag settles back where it
         was; it moves on one stop only after a real pull (more than a third of the way to the next stop) or a firm flick, and never
         skips a stop in one go */
      var from = O.at(), k = 0, bd = 1e9;
      if (from < 0) from = tops.length - 1;
      tops.forEach(function (tp, i) { var d = Math.abs(tp - cur); if (d < bd) { bd = d; k = i; } });
      var dir = cur < tops[from] ? -1 : 1, nb = from + (dir < 0 ? -1 : 1);
      if (from >= 0 && from < tops.length && nb >= 0 && nb < tops.length) {
        var gap = Math.abs(tops[nb] - tops[from]) || 1, went = Math.abs(cur - tops[from]) / gap, firm = Math.abs(v) > 0.9 && Math.sign(v) === dir;
        if (went < 0.34 && !firm) k = from;
        else if (Math.abs(k - from) > 1 && !(went > 1.2)) k = nb;
        else if (k === from && (went >= 0.34 || firm)) k = nb;
      }
      var ease = 'transform .42s cubic-bezier(.22,.9,.3,1)';
      if (O.stops[k] === 'close') {
        el.style.transition = ease;
        el.style.transform = 'translateY(' + (innerHeight - nat) + 'px)';
        setTimeout(function () { el.style.transition = 'none'; O.close(); el.style.transform = ''; setTimeout(function () { el.style.transition = ''; }, 30); }, 340);
        return;
      }
      /* glide to the stop from where the finger left it, then hand over to the stop's own class with no jump */
      el.style.transition = ease;
      el.style.transform = 'translateY(' + (tops[k] - nat) + 'px)';
      setTimeout(function () { el.style.transition = 'none'; O.stops[k](); el.style.transform = ''; void el.offsetWidth; setTimeout(function () { el.style.transition = ''; }, 30); }, 430);
    }
    (O.grips || []).concat(O.body ? [O.body] : []).forEach(function (g) {
      if (!g || g._pkSD) return;
      g._pkSD = 1;
      g.addEventListener('touchstart', function (e) { if (e.touches.length === 1) start(e.touches[0].clientY, e); else on = false; }, { passive: true });
      g.addEventListener('touchmove', function (e) { move(e.touches[0].clientY, e); }, { passive: false });
      g.addEventListener('touchend', end, { passive: true });
      g.addEventListener('touchcancel', end, { passive: true });
    });
  }
  window.__pkSheetDrag = sheetDrag;
})();
