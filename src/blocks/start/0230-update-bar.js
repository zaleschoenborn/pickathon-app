/* Service worker updates: shows "New version" when a build lands and reloads only when it is safe (never under a reader). */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var bar = null,
    dip = null;
  function say(t, btn, fn) {
    try {
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'pk-toast';
        bar.setAttribute('role', 'status');
        bar.style.cssText =
          'position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:250;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:14px;background:#F2EDE3;color:#12160F;font:700 14px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.4)';
        document.body.appendChild(bar);
      }
      bar.innerHTML = '';
      var s = document.createElement('span');
      s.textContent = t;
      bar.appendChild(s);
      if (btn) {
        var b = document.createElement('button');
        b.textContent = btn;
        b.style.cssText =
          'min-height:44px;padding:0 16px;border-radius:999px;border:0;background:#12160F;color:#F2EDE3;font:inherit;cursor:pointer';
        b.onclick = fn;
        bar.appendChild(b);
      }
      var x = document.createElement('button');
      x.textContent = '\u2715';
      x.setAttribute('aria-label', 'Dismiss');
      x.style.cssText =
        'border:0;background:transparent;font:inherit;font-size:18px;cursor:pointer;min-width:44px;min-height:44px;color:#12160F';
      x.onclick = function () {
        bar.remove();
        bar = null;
      };
      bar.appendChild(x);
    } catch (e) {}
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    dip = e;
    window.__pkBip = e;
    try {
      window.dispatchEvent(new Event('pk-bip'));
    } catch (x) {}
    if (window.__pkBanOwn) return;
    say(
      /android|iphone|ipad|mobile/i.test(navigator.userAgent)
        ? 'Install Pickathon on your phone'
        : 'Install Pickathon on this computer',
      'Install',
      function () {
        dip.prompt();
        bar && bar.remove();
        bar = null;
      }
    );
  });
  var ios =
    /iphone|ipad/i.test(navigator.userAgent) &&
    !navigator.standalone &&
    !window.matchMedia('(display-mode: standalone)').matches;
  /* Gate 1 fix 9 (D8): the iPhone tip shows only from the 2nd visit, after the cookie choice, and never while a call to action sits in the bottom 140px; its key is saved only when it actually shows. (My Pickathon also carries it as an inline row, pk-g1-js.) */
  function ctaLow() {
    try {
      var H = innerHeight;
      return [].slice.call(document.querySelectorAll('a,button,[role=button]')).some(function (e) {
        if (e.closest('nav,#pk-toast')) return false;
        if (!e.checkVisibility || !e.checkVisibility()) return false;
        var r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.height <= 80 && r.bottom > H - 140 && r.top < H;
      });
    } catch (e) {
      return true;
    }
  }
  function iosOk() {
    try {
      return (
        !localStorage.getItem('pk-ios-tip') &&
        Number(localStorage.getItem('pk-visits') || '0') >= 2 &&
        !!localStorage.getItem('pk-ck') &&
        !document.querySelector('[aria-label="Cookie choices"]')
      );
    } catch (e) {
      return false;
    }
  }
  if (ios && !window.__pkBanOwn) {
    var iosN = 0,
      iosT = setInterval(function () {
        if (++iosN > 40) {
          clearInterval(iosT);
          return;
        }
        if (!iosOk() || bar || ctaLow()) return;
        clearInterval(iosT);
        try {
          localStorage.setItem('pk-ios-tip', '1');
        } catch (e) {}
        say('Add to Home Screen: tap Share, then Add to Home Screen');
        setTimeout(function () {
          if (bar && /Add to Home/.test(bar.textContent)) {
            bar.remove();
            bar = null;
          }
        }, 12000);
      }, 1500);
  }
  setInterval(function () {
    if (bar)
      bar.style.display = document.querySelector(
        '[aria-modal=true],nav[aria-label=More],#pk-player,[aria-label="Cookie choices"],#tk-bar:not([hidden]),#pk-co'
      )
        ? 'none'
        : 'flex';
  }, 700);
  navigator.serviceWorker
    .register('sw.js')
    .then(function (reg) {
      function watch(w) {
        w.addEventListener('statechange', function () {
          if (w.state === 'installed' && navigator.serviceWorker.controller) {
            w.postMessage('skip');
          }
        });
      }
      if (reg.waiting && navigator.serviceWorker.controller) reg.waiting.postMessage('skip');
      reg.addEventListener('updatefound', function () {
        watch(reg.installing);
      });
      setInterval(
        function () {
          reg.update().catch(function () {});
        },
        5 * 60 * 1000
      );
      reg.update().catch(function () {});
      try {
        navigator.storage && navigator.storage.persist && navigator.storage.persist();
      } catch (e) {}
      navigator.serviceWorker.ready
        .then(function (r) {
          r.active && r.active.postMessage('pack');
        })
        .catch(function () {});
      window.__pkReg = reg;
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) reg.update().catch(function () {});
      });
    })
    .catch(function () {});
  window.__pkBuild = '20261221-5819';
  /* New builds reach returning visitors (QC Round 3.5, Nov 11). tools/stamp_build.py writes the build into __pkBuild, sw.js and version.json.
   On load and on every return to the page, version.json (no-store) and the service worker say whether a newer build is waiting or active;
   if so the page reloads on that return. Touching the page never blocks it; only an order in progress does: the checkout open, a ticket
   hold still running, a ticket tap in the last 2 minutes, or a cart with items worked on in the last 30 minutes. The hash route survives the reload. */
  (function () {
    var B = window.__pkBuild,
      num = function (v) {
        var m = /(\d{4,6})$/.exec(String(v || ''));
        return m ? +m[1] : 0;
      },
      me = num(B),
      last = 0,
      lastR = null,
      going = false;
    function tap(e) {
      var t = e.target;
      if (t && t.closest && t.closest('#tk2,#pk-co')) window.__pkTixTap = Date.now();
    }
    addEventListener('pointerdown', tap, { capture: true, passive: true });
    addEventListener('keydown', tap, { capture: true, passive: true });
    function js(k) {
      try {
        return JSON.parse(localStorage.getItem(k) || 'null');
      } catch (e) {
        return null;
      }
    }
    function busy() {
      if (document.getElementById('pk-co')) return true;
      if (window.__pkTixTap && Date.now() - window.__pkTixTap < 120000) return true;
      var c = js('pk27co');
      if (c && c.open && c.exp && c.exp > Date.now()) return true;
      var o = js('pk27order');
      return !!(o && o.pass && (o.adult | 0) + (o.teen | 0) > 0 && o.at && Date.now() - o.at < 30 * 60000);
    }
    function ask(w) {
      return new Promise(function (res) {
        if (!w || !window.MessageChannel) return res('');
        var ch = new MessageChannel(),
          t = setTimeout(function () {
            res('');
          }, 800);
        ch.port1.onmessage = function (e) {
          clearTimeout(t);
          res(String(e.data || ''));
        };
        try {
          w.postMessage('ver', [ch.port2]);
        } catch (e) {
          clearTimeout(t);
          res('');
        }
      });
    }
    function server() {
      return fetch('version.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (v) {
          return v && v.stamp ? String(v.stamp) : '';
        })
        .catch(function () {
          return '';
        });
    }
    /* resolves true when a newer build is on the server, waiting in the service worker, or already active */
    function stale(fresh) {
      if (!fresh && lastR !== null && Date.now() - last < 30000) return Promise.resolve(lastR);
      var reg = window.__pkReg,
        sw = navigator.serviceWorker;
      return Promise.all([server(), ask(reg && reg.waiting), ask(sw && sw.controller)]).then(function (a) {
        var on = a[0];
        /* Nov 14: builds 5212-5220 went out with sw.js and version.json at 5220 but this page still stamped 5211, so every open and every
      return to the app (after the 2-minute guard) reloaded it: the "whole screen resets". If we already reloaded for exactly these
      versions and came back on the same page build, reloading again can't fix it: stay put. */
        var sig = [on, a[1], a[2]].join(',') + '|' + B;
        lastOn = sig;
        var seen = '';
        try {
          seen = localStorage.getItem('pk-rl-seen') || '';
        } catch (e) {}
        var newer = ((on && on !== B) || num(a[1]) > me || num(a[2]) > me) && seen !== sig;
        last = Date.now();
        lastR = newer;
        return newer;
      });
    }
    var lastOn = '';
    function reload() {
      if (going) return;
      try {
        if (lastOn) localStorage.setItem('pk-rl-seen', lastOn);
      } catch (e) {}
      var g = null;
      try {
        g = JSON.parse(sessionStorage.getItem('pk-rl') || 'null');
      } catch (e) {}
      if (!g || g.b !== B || Date.now() - g.t > 120000) g = { b: B, n: 0 };
      if (g.n >= 3) return;
      g.n++;
      g.t = Date.now();
      try {
        sessionStorage.setItem('pk-rl', JSON.stringify(g));
      } catch (e) {}
      going = true;
      var reg = window.__pkReg,
        sw = navigator.serviceWorker;
      /* if the new build's service worker is still installing or waiting, let it take over first (up to 3 s): a reload in the middle of its
     takeover restarts the old worker and leaves the new one stuck waiting */
      var upd = reg
        ? Promise.race([
            reg.update().catch(function () {}),
            new Promise(function (r) {
              setTimeout(r, 2000);
            }),
          ])
        : Promise.resolve();
      var settle = upd.then(function () {
        return new Promise(function (res) {
          var nw = reg && (reg.waiting || reg.installing);
          if (!nw || !sw) return res();
          var t = setTimeout(res, 3000),
            done = function () {
              clearTimeout(t);
              res();
            };
          sw.addEventListener('controllerchange', done, { once: true });
          var kick = function () {
            try {
              reg.waiting && reg.waiting.postMessage('skip');
            } catch (e) {}
          };
          kick();
          try {
            nw.addEventListener('statechange', function () {
              if (nw.state === 'installed') kick();
              if (nw.state === 'activated' || nw.state === 'redundant') done();
            });
          } catch (e) {}
        });
      });
      /* a second try for the same build clears this site's saved pages first, so a bad saved copy can't loop */
      settle
        .then(function () {
          return g.n >= 2 && window.caches
            ? caches
                .keys()
                .then(function (k) {
                  return Promise.all(
                    k
                      .filter(function (n) {
                        return n.indexOf('pk-') === 0;
                      })
                      .map(function (n) {
                        return caches.delete(n);
                      })
                  );
                })
                .catch(function () {})
            : 0;
        })
        .then(function () {
          location.reload();
        });
    }
    /* Site Build Dec 6 (Zale: "the app resets itself"): a new build used to reload the page on every open and every return to the tab, even while someone was reading. Now it reloads only when nobody can see it: before the page has drawn anything, or when the visitor comes back after a minute or more away (15 minutes until Dec 9). Otherwise it waits (the service worker already has the new build saved; the next open gets it). */ var hiddenAt = 0;
    document.addEventListener(
      'visibilitychange',
      function () {
        if (document.hidden) hiddenAt = Date.now();
      },
      true
    );
    function unseen() {
      var r = document.getElementById('root');
      if (!r || !(r.innerText || '').trim()) return true;
      return hiddenAt && Date.now() - hiddenAt >= 60000; /* Dec 9: away a minute or more (was 15) */
    }
    /* Dec 9 (Zale: "I can't be stuck with an old copy"): someone looking at the page never gets reloaded under them (Dec 6), but they are
       told. When a newer build is found while the page is in view, a small bar offers Refresh; it stays until they tap it or leave. */
    var bar = null;
    function offer() {
      if (bar || going) return;
      bar = document.createElement('div');
      bar.id = 'pk-upd';
      bar.setAttribute('role', 'status');
      bar.innerHTML =
        '<span>A new version of the site is ready.</span>' +
        '<button type="button" class="go" data-upd="go">Refresh</button>' +
        '<button type="button" class="later" data-upd="later">Later</button>';
      var st = document.createElement('style');
      st.textContent =
        '#pk-upd{position:fixed;left:12px;right:12px;margin:0 auto;width:fit-content;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:2147483000;' +
        'display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;box-sizing:border-box;' +
        'padding:10px 12px 10px 16px;border-radius:10px;background:#1A2017;border:1px solid #3A4331;color:#F2EDE3;font:600 15px/1.3 system-ui,sans-serif;' +
        'box-shadow:0 6px 24px rgba(0,0,0,.45)}#pk-upd button{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;padding:0 16px;' +
        'display:inline-flex;align-items:center;border-radius:6px;font:800 14px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase}' +
        '#pk-upd .go{background:rgba(214,181,74,.18);color:#F2CF62;border:2px solid #D6B54A}#pk-upd .later{color:#B9B3A6;padding:0 8px}' +
        '@media (max-width:600px){#pk-upd{bottom:calc(76px + env(safe-area-inset-bottom,0px))}}';
      bar.appendChild(st);
      bar.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-upd]');
        if (!b) return;
        if (b.getAttribute('data-upd') === 'go') reload();
        else {
          bar.remove();
          bar = null;
          later = Date.now();
        }
      });
      document.body.appendChild(bar);
    }
    var later = 0;
    function check(fresh) {
      if (going || document.hidden) return Promise.resolve(false);
      var away = unseen(); /* decided now, on return; a later check while they read never counts as away */
      hiddenAt = 0;
      return stale(fresh).then(function (n) {
        if (!n || busy() || document.hidden) return false;
        if (away) {
          reload();
          return true;
        }
        if (Date.now() - later > 30 * 60000) offer(); /* "Later" quiets it for half an hour */
        return false;
      });
    }
    /* while the page stays open and in view, look for a new build every 5 minutes (a 100-byte request) */
    setInterval(function () {
      if (!document.hidden) check(true);
    }, 5 * 60000);
    window.pkBuildCheck = check;
    window.pkBuildStale = stale;
    window.pkOrderBusy = busy;
    /* Dec 18 (Zale picked B): the loading screen waits for this first check (0001), so a returning visitor never sees the old build's
       page for a moment before the reload onto the new one. Resolves true only when it is reloading. */
    window.__pkVerOk = check(true);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) check(true);
    });
    addEventListener('pageshow', function (e) {
      if (e.persisted) check(true);
    });
    /* a new build that takes over while someone is looking loads on their next return, never under them */
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      lastR = null;
    });
  })();
})();
