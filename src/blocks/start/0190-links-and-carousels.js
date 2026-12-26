/* Music links open the Spotify or Apple Music app on phones, and the arrow buttons of sideways card rows turn on and off at the ends. */
(function () {
  var framed = false;
  try {
    framed = window.top !== window;
  } catch (e) {
    framed = true;
  }
  var touch =
    (!framed && /iphone|ipad|ipod|android/i.test(navigator.userAgent || '')) ||
    (!framed && /Macintosh/.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1);
  function toApp(u) {
    u = u || '';
    var am = /^https:\/\/music\.apple\.com\/(.*)$/.exec(u);
    if (am) return 'music://music.apple.com/' + am[1];
    var m = /open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|artist|album|track|user|show|episode)\/([\w.-]+)/.exec(u);
    if (!m) return null;
    return 'spotify:' + m[1] + ':' + m[2];
  }
  (function () {
    var q = function () {
      try {
        document.querySelectorAll('.pk-bcw').forEach(function (w) {
          var sc = w.querySelector('.pk-bc,.pk-act-vg');
          var bs = w.querySelectorAll('.pk-bcnav button');
          if (!sc || bs.length < 2) return;
          var l = sc.scrollLeft,
            m = sc.scrollWidth - sc.clientWidth;
          var set = function (b, off) {
            if (b.__off === off) return;
            b.__off = off;
            b.disabled = off;
            b.setAttribute('aria-disabled', off ? 'true' : 'false');
            b.style.opacity = off ? '.25' : '';
            b.style.pointerEvents = off ? 'none' : '';
          };
          set(bs[0], l <= 2);
          set(bs[bs.length - 1], l >= m - 2 || m <= 2);
        });
      } catch (x) {}
    };
    document.addEventListener('scroll', q, true);
    setInterval(q, 400);
    window.addEventListener('resize', q);
  })();
  window.__pkWithSvc = function (cb) {
    var v = null;
    try {
      v = localStorage.getItem('pk-svc');
    } catch (x) {}
    if (v) {
      cb(v);
      return;
    }
    var o = document.createElement('div');
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-label', 'Choose your music player');
    o.style.cssText =
      'position:fixed;inset:0;z-index:2147483000;background:rgba(18,14,16,.62);display:flex;align-items:flex-end;justify-content:center';
    var b = document.createElement('div');
    b.style.cssText =
      'width:min(460px,100%);box-sizing:border-box;padding:28px 20px calc(20px + env(safe-area-inset-bottom,0px));background:#352F31;border:1px solid #5A5254;border-bottom:0;border-radius:24px 24px 0 0;box-shadow:0 -14px 36px rgba(0,0,0,.65);color:#F2EDE3;font-family:inherit';
    b.innerHTML =
      '<div aria-hidden="true" style="position:absolute;top:10px;left:50%;width:56px;height:5px;margin-left:-28px;border-radius:3px;background:#8A8082"></div><p style="margin:0 0 4px;font-size:14px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62">Listen</p><p style="margin:0 0 14px;font-size:22px;font-weight:800;line-height:1.15">What do you listen on?</p>';
    var cl = function () {
      if (o.parentNode) o.parentNode.removeChild(o);
    };
    b.style.position = 'relative';
    var xb = document.createElement('button');
    xb.type = 'button';
    xb.setAttribute('aria-label', 'Close');
    xb.textContent = '\u2715';
    xb.style.cssText =
      'position:absolute;top:10px;right:10px;width:44px;height:44px;padding:0;border-radius:999px;border:0;background:transparent;color:#CFC7B8;font:inherit;font-size:18px;cursor:pointer';
    xb.onclick = cl;
    b.appendChild(xb);
    o.addEventListener('click', function (e) {
      if (e.target === o) cl();
    });
    [
      ['sp', 'Spotify'],
      ['am', 'Apple Music'],
      ['yt', 'YouTube Music'],
      ['az', 'Amazon Music'],
      ['td', 'Tidal'],
    ].forEach(function (p) {
      var bt = document.createElement('button');
      bt.type = 'button';
      bt.textContent = p[1];
      bt.className = 'pk-svb pk-sv-' + p[0];
      bt.style.cssText =
        'display:flex;align-items:center;gap:12px;width:100%;min-height:48px;margin:0 0 8px;padding:0 16px;border-radius:999px;border:1.5px solid #F2CF62;background:transparent;color:#F2EDE3;font:inherit;font-size:15px;font-weight:700;cursor:pointer';
      bt.onclick = function () {
        cl();
        try {
          window.__pkSetSvc && window.__pkSetSvc(p[0]);
        } catch (x) {}
        cb(p[0]);
      };
      b.appendChild(bt);
    });
    o.appendChild(b);
    o.addEventListener('click', function (e) {
      if (e.target === o) cl();
    });
    document.addEventListener('keydown', function k(e) {
      if (e.key === 'Escape') {
        cl();
        document.removeEventListener('keydown', k);
      }
    });
    document.body.appendChild(o);
  };
  window.__pkPlStart = {
    '2iqNDTsV9VGbD6noEukbLx': '04mSBVupKahCIb89Y8L3Cy',
    '3rIQmioZKQ2B4k2Lego8T9': '0FTpFi1BlqoBVELlh7jK50',
    '6q3oSwtSWaMMCzCHeIpKSZ': '1IK1V5rMqUqd1PqdqnzoU2',
    '7Kw0rnMqs1fS6t1bmGuZJv': '2TFB0VzwtpTHouC0TpBrGm',
    '6d9NFlyMffXmh3t9coomBT': '5BtycrW5Xobx9hl1nrnUTe',
    '7KmMTieC9vXXGzCC6RYJ93': '2Fa9ea7JFK1gyYFs9sFrtM',
    '5fMkP8t8nLEdUa6YAvYMzG': '3lNXj5FX51jm3jqqWVUpXM',
    '257VY2z90VF29j6tveXvqC': '5BRRLeygYy55Si9uAUACXv',
    '3GcSmiD0EDL4zktUh65i6P': '6jQSM7eCIcYrmegNjlGZ0h',
    '5TGPGkdlpgfiv196cQodfy': '3EwTIu5qka2l5ZekB0b6QC',
    '4UjoY9tubesSmOUUMr7a6Y': '1MheNNJZYdcOTKwZyM8alC',
    '6jpc2AkQ33oJwnReWg1nia': '4ZXNMQ1V2Rogc4uYN4bnHi',
    '1TLhRtci5c6sQjtpYfHW5e': '00Xi8wvHwBCqxy5lcOowg6',
    '1Q3NrTCwDCiBjhVdOss4FM': '12hzr4sfrM45vcXqv0B1df',
    '0jkAcykYfuCUmaUtRHwH0f': '2HfFURzM34tAOFHxEXrtQs',
    '7oueIC1W9FzPclD9E9n1zC': '41izuhaRLt8ckhjWJps2iJ',
    '03BeyIJvz9N8AgTmUKVYzi': '2viJsmrJtV2eQWHquDRAKP',
    '1uZwbDZWstmR800fB363CN': '4SRa9YyzFm4hVUbsfMlM8z',
    '4zEahwQHS69c9pIhwZyHQj': '72x6DSlubmchN6nbh8HHbx',
    '2JQtugk3o0KaiIoZsKbi65': '1W75lgUxBn5OPA8sl9RO7C',
    '6bEMZ3X6Ta3uhinv3ZfJSb': '3BbcusiMV9JE0D6Cu3aILO',
    '12DrB1u8pUOwkQtmr8kwQR': '4Smrn7aQiXoZYBU5M1NwXH',
    '2Frw6KjC2jFg4RPZbVjLRu': '04NqnlnaCCvU8CNxWH73fp',
    '4E4ida1TqMlVNpXvFSZPTw': '3HlMfDE43zuYsNeuMooI7l',
    '7GYOAgcp71OJ3rRyeFNN0M': '5xs6zutZE2siSjSgj44MtC',
    '4GMWgt5Tj2kjJYn7p0g5kK': '7EgERYgFNfnF69N5zjvqrT',
    '5FCZe6W0Rd8gd2BJfNmDuZ': '4t1DH1yshExSyvzT1eS39T',
    '6sFQXxbP6t1ptZEkYGqIvK': '4uIHPormmUH31qyjP7CU4d',
    '1gdZgPCtJg9ckReHgRdPla': '099ABOy7ZU59El4nmFwMlU',
    '4Qi6N0BTIiIYRKwG74Njjn': '2Fa9ea7JFK1gyYFs9sFrtM',
    '0flvXvj6zCqTTnWl3sqzEy': '0eZafM6zGjrTfGgvmSw7v3',
    '2cQq1b3bSOH5pXL4AxfgHm': '2wY7q4M4kywevsDSauQeDi',
    '122uA96jKAJyfv1GerdBEB': '6gxZLe2tUdy1U51aql0mfR',
    '6m8htXwwBzNsgAIQo6yJnB': '0wK0LcQy7Np2CyriYzPQ52',
    '3RZrJABO0beokx7DQOVdpD': '26lrazZREdWHi6JPpJnVeW',
    '55mr6j0TWNoj5Fgz0whjrW': '7uoQRNx100em2FLLxnqym0',
    '5HEDNp6yxp6yiHOf6zTm7r': '55GI6NCOCdBuJ1cb8G6s88',
    '1Qqc42SwlHg3EiW6OCmVNI': '1KVdGIfXjx0AfFqyVIMXAX',
  };
  window.__pkStartUrl = function (u) {
    var m = /open\.spotify\.com\/playlist\/([\w]+)/.exec(u || '');
    if (!m) return u;
    var t = (window.__pkPlStart || {})[m[1]];
    return t ? 'https://open.spotify.com/track/' + t + '?context=spotify:playlist:' + m[1] : u;
  };
  window.__pkOpenMusic = function (u) {
    u = window.__pkStartUrl(u);
    var a = null;
    try {
      a = toApp(u);
    } catch (x) {}
    if (!a) {
      window.open(u, '_blank', 'noopener');
      return;
    }
    try {
      window.location.href = a;
    } catch (x) {}
    var old = document.getElementById('pk-web-alt');
    if (old) old.remove();
    var t = document.createElement('div');
    t.id = 'pk-web-alt';
    t.setAttribute('role', 'status');
    var nb = document.querySelector('nav[aria-label="App"]'),
      nr = nb && nb.getBoundingClientRect(),
      bt = nr && nr.height > 0 && nr.top > innerHeight / 2 ? Math.round(innerHeight - nr.top) + 6 : 24;
    /* Gate 1 (panel P2): sits right on top of the tab bar, gone after 5 s or on any move away */ t.style.cssText =
      'position:fixed;left:50%;bottom:' +
      bt +
      'px;max-width:calc(100% - 24px);box-sizing:border-box;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;border-radius:999px;background:#1A2017;border:1px solid #2A3125;color:#E6E0D3;font:600 14px/1.2 inherit,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.4)';
    var msg = document.createElement('span');
    msg.textContent = "Didn't open?";
    msg.style.whiteSpace = 'nowrap';
    var go = document.createElement('a');
    go.href = u;
    go.target = '_blank';
    go.rel = 'noopener';
    go.textContent = 'Open in web player ↗';
    go.style.cssText =
      'display:inline-flex;align-items:center;min-height:44px;color:#D6B54A;font-weight:800;text-decoration:none;white-space:nowrap';
    var x = document.createElement('button');
    x.type = 'button';
    x.textContent = '×';
    x.setAttribute('aria-label', 'Dismiss');
    x.style.cssText =
      'border:0;background:transparent;color:#B9B3A6;font-size:18px;cursor:pointer;padding:0;min-width:44px;min-height:44px;margin:-8px -6px -8px 0';
    var y0 = null,
      sc = function (e) {
        var el = e.target && e.target.scrollTop != null ? e.target : document.scrollingElement;
        var y = el ? el.scrollTop : 0;
        if (y0 === null) {
          y0 = y;
          return;
        }
        if (Math.abs(y - y0) > 120) rm();
      };
    var rm = function () {
      if (t.parentNode) t.parentNode.removeChild(t);
      window.removeEventListener('hashchange', rm);
      window.removeEventListener('scroll', sc, true);
    };
    x.onclick = rm;
    go.onclick = rm;
    t.appendChild(msg);
    t.appendChild(go);
    t.appendChild(x);
    document.body.appendChild(t);
    try {
      var tr = t.getBoundingClientRect(),
        hit = [].some.call(document.querySelectorAll('main button,main a,[role=main] button'), function (e) {
          if (t.contains(e) || !e.checkVisibility || !e.checkVisibility()) return false;
          var q = e.getBoundingClientRect();
          return q.width > 0 && q.top < tr.bottom && q.bottom > tr.top && q.left < tr.right && q.right > tr.left;
        });
      if (hit) {
        var hd = [].slice
            .call(document.querySelectorAll('header'))
            .map(function (h) {
              return h.getBoundingClientRect();
            })
            .filter(function (r) {
              return r.height > 0 && r.top <= 1;
            })[0],
          tl = document.getElementById('pk-tl2'),
          tq = tl && tl.getBoundingClientRect(),
          top = Math.max(hd ? hd.bottom : 0, tq && tq.height > 0 && tq.top < 200 ? tq.bottom : 0) + 8;
        t.style.bottom = 'auto';
        t.style.top = top + 'px';
      }
    } catch (e) {}
    window.addEventListener('hashchange', rm);
    window.addEventListener('scroll', sc, { capture: true, passive: true });
    setTimeout(rm, 5000);
  };
  (function () {
    var lastScroll = 0,
      sx = 0,
      sy = 0,
      st = 0,
      moved = false,
      stopTap = false,
      tdn = 0,
      pin = null /* Dec 26 (site_qa-90): what the finger landed on, when it is pinned to the screen */,
      lastScrollT = null;   /* Dec 22: this was read below but never declared, so a tap right after a scroll threw an error instead of being checked */
    var lastY = new WeakMap();
    window.addEventListener(
      'scroll',
      function (e) {
        var t = e.target === document ? document.scrollingElement : e.target,
          q = t ? [t.scrollTop || 0, t.scrollLeft || 0] : [0, 0],
          pq = (t && lastY.get(t)) || q;
        if (t) lastY.set(t, q);
        var dy = Math.abs(q[0] - pq[0]),
          dx = Math.abs(q[1] - pq[1]);
        /* Years (Nov 12): a few-pixel vertical scroll-anchoring nudge from a late layout change, with no finger down, is not the reader scrolling; it no longer swallows the next tap */ if (
          !st &&
          dx === 0 &&
          dy > 0 &&
          dy <= 12
        )
          return;
        lastScroll = Date.now();
        lastScrollT = t;
        if (st && !pin) moved = true;
      },
      { capture: true, passive: true }
    );
    document.addEventListener(
      'touchstart',
      function (e) {
        var t = e.touches[0];
        sx = t.clientX;
        sy = t.clientY;
        st = Date.now();
        moved = false;
        /* Dec 25 20:07 (Zale: the first tap on a Home video does nothing, the second works): a moving surface sends a scroll every frame, so a
           row that has been quiet for an eighth of a second when the finger lands has stopped, and the tap is meant. A tap that stops a
           flying page is dropped by the browser itself. */
        stopTap = Date.now() - lastScroll < 125 && (!lastScrollT || lastScrollT === document.scrollingElement || (lastScrollT.contains && lastScrollT.contains(e.target)));
        /* Dec 26 (site_qa-90): on a cover, the drawer is still springing back 0.2 to 0.4 s after a small scroll, and that ate the tap on the
           cover's own play ring, which never moved. Something pinned (sticky or fixed) inside the thing that scrolls doesn't move with it, so
           its tap counts; the click below checks that it really stood still. */
        pin = null;
        if (Date.now() - lastScroll < 1200)
          try {
            for (var pe = e.composedPath(), k = 0; k < pe.length && pe[k] !== lastScrollT && pe[k].nodeType === 1; k++)
              if (/^(sticky|fixed)$/.test(getComputedStyle(pe[k]).position)) {
                pin = { el: pe[0], y: pe[0].getBoundingClientRect().top };
                stopTap = false;
                break;
              }
          } catch (x) {}
        /* Dec 26: caught in the pause before a drawer springs on, the page is still for a moment and the touch opened an act */
        if (!pin && window.__s1Mid && window.__s1Mid()) stopTap = true;
        tdn = Date.now();
      },
      { capture: true, passive: true }
    );
    document.addEventListener(
      'touchmove',
      function (e) {
        var t = e.touches[0];
        if (Math.abs(t.clientX - sx) > 6 || Math.abs(t.clientY - sy) > 6) moved = true;
      },
      { capture: true, passive: true }
    );
    document.addEventListener(
      'click',
      function (e) {
        if (!st || Date.now() - st > 1200) {
          st = 0;
          return;
        }
        /* Dec 26: and the tap must still be on it. A drawer sliding under a finger on the cover handed the tap to whichever act arrived there, and opened it */
        var bad = moved || stopTap || !!(pin && (Math.abs(pin.el.getBoundingClientRect().top - pin.y) > 4 || e.composedPath().indexOf(pin.el) < 0));
        pin = null;
        var pv =
          e.target && e.target.closest
            ? e.target.closest(
                ':is(button,a,[role=button])[aria-label*="Play" i],:is(button,a,[role=button])[aria-label*="Watch" i],[class*="pk-vt"],[class*="pk-play"],[class*="pk-wp"]'
              )
            : null;
        /* R3.5: only real play controls; the year page's 'Who played 2013' section matched "Play" and swallowed every tap in the lineup */ if (
          pv &&
          !bad &&
          Date.now() - tdn < 20 /* no finger is that quick; whether the page was still moving is settled when the finger lands (stopTap) */
        )
          bad = true;
        st = 0;
        moved = false;
        stopTap = false;
        if (!bad) return;
        /* Zale Dec 22 00:40 ("nothing I did stopped it"): the open player's own controls never scroll, so a tap on them is never a
           scroll that ended on a button. Pause, sound, next, close and the bar always get their tap. */
        if (e.target && e.target.closest && e.target.closest('.pk-vo .ds-vc,.pk-vo .pk-gbm,.pk-vo .gsl,.pk-vo .gdk,.pk-vo .ctl,.pk-vo .gc,.pk-vo .gplay,.pk-vo .pk-vo-snd,.pk-vo .pk-bar,.pk-dkb')) return;
        var el = e.target && e.target.closest ? e.target.closest('input,select,textarea,label') : null;
        if (el) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
      },
      true
    );
  })();
  document.addEventListener(
    'click',
    function (e) {
      if (!touch) return;
      var el = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!el) return;
      var h = el.getAttribute('href') || '';
      if (toApp(h)) {
        e.preventDefault();
        e.stopPropagation();
        window.__pkOpenMusic(h);
      }
    },
    true
  );
})();
