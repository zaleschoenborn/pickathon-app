/* Nov 29 (Zale, design_home): the app banner for phone and tablet browsers. Android/Chrome: Install (one tap). iPhone and iPad: How (three steps).
   Never inside the installed app, never over a sheet, the ticket flow or checkout; dismissed = away 30 days; folds away once the page scrolls. */
(function () {
  var H = document.documentElement;
  if (!window.__pkBanOwn || !H.classList.contains('pk-brw')) return;
  var ua = navigator.userAgent || '',
    ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var KEY = 'pk-appban-x',
    ban = null,
    top0 = true;
  function away() {
    try {
      var t = +localStorage.getItem(KEY) || 0;
      return Date.now() - t < 30 * 864e5;
    } catch (e) {
      return false;
    }
  }
  function blocked() {
    return (
      !document.querySelector('#root nav[aria-label="App"]') ||
      document.body.classList.contains('pkpl-hood') ||
      !!document.querySelector('.tk-gscrim,#pk-co,#pk-howsc,[aria-modal="true"],[aria-label="Cookie choices"]')
    );
  }
  function place() {
    if (!ban) return;
    var m = document.querySelector('#root main');
    if (m) top0 = m.scrollTop <= 8;
    var on = top0 && !blocked();
    ban.classList.toggle('off', !on);
    H.classList.toggle('pk-banon', true);
    H.style.setProperty('--pk-ban', on ? ban.offsetHeight + 'px' : '0px');
  }
  function how() {
    var sc = document.createElement('div');
    sc.id = 'pk-howsc';
    var st = function (n, t, x) {
      return '<li><b>' + n + '</b><span><b>' + t + '</b><span>' + x + '</span></span></li>';
    };
    sc.innerHTML =
      '<div class="hw" role="dialog" aria-modal="true" aria-labelledby="pk-hw-h"><div class="hw-top"><h2 id="pk-hw-h">Put Pickathon on your phone</h2><button type="button" class="hw-x" aria-label="Close">✕</button></div>' +
      '<p>It opens full screen like an app, with your stars and the farm map one tap away.</p><ol>' +
      st(1, 'Tap Share', 'In Safari, tap ••• next to the address first.') +
      st(2, 'Tap Add to Home Screen', 'Scroll down the list if you don’t see it.') +
      st(3, 'Keep “Open as Web App” on, then tap Add', 'Pickathon appears on your Home Screen.') +
      '</ol></div>';
    function close() {
      sc.remove();
      place();
    }
    sc.addEventListener('click', function (e) {
      if (e.target === sc || e.target.closest('.hw-x')) close();
    });
    document.addEventListener('keydown', function k(e) {
      if (e.key === 'Escape' && document.contains(sc)) {
        close();
        document.removeEventListener('keydown', k);
      }
    });
    document.body.appendChild(sc);
    place();
    var hw = sc.querySelector('.hw');
    hw.setAttribute('tabindex', '-1');
    hw.style.outline = 'none';
    try {
      hw.focus({ preventScroll: true });
    } catch (e) {}
  }
  function show(kind) {
    if (ban || away()) return;
    ban = document.createElement('div');
    ban.id = 'pk-appban';
    ban.setAttribute('role', 'region');
    ban.setAttribute('aria-label', 'Get the Pickathon app');
    ban.innerHTML =
      '<button type="button" class="ab-x" aria-label="Not now">✕</button><img src="icon-192.png" alt=""><div class="ab-t"><b>Pickathon</b><span>Tickets, lineup and your stars, one tap away</span></div><button type="button" class="ab-go">' +
      (kind === 'ios' ? 'How' : 'Install') +
      '</button>';
    ban.querySelector('.ab-x').addEventListener('click', function () {
      try {
        localStorage.setItem(KEY, String(Date.now()));
      } catch (e) {}
      ban.remove();
      ban = null;
      H.classList.remove('pk-banon');
      H.style.removeProperty('--pk-ban');
    });
    ban.querySelector('.ab-go').addEventListener('click', function () {
      if (kind === 'ios') {
        how();
        return;
      }
      var e = window.__pkBip;
      if (!e) return;
      e.prompt();
      (e.userChoice || Promise.resolve()).then(function (r) {
        if (r && r.outcome === 'accepted' && ban) {
          ban.remove();
          ban = null;
          H.classList.remove('pk-banon');
          H.style.removeProperty('--pk-ban');
        }
      });
    });
    document.body.appendChild(ban);
    place();
  }
  document.addEventListener(
    'scroll',
    function (e) {
      var t = e.target;
      if (!t || t.tagName !== 'MAIN') return;
      var v = t.scrollTop <= 8;
      if (v !== top0) {
        top0 = v;
        place();
      }
    },
    true
  );
  try {
    new MutationObserver(function () {
      if (ban) place();
    }).observe(document.body, { childList: true });
  } catch (e) {}
  setInterval(function () {
    if (ban) place();
  }, 900); /* the route changes the page under the banner; keep it honest */
  window.addEventListener('appinstalled', function () {
    if (ban) {
      ban.remove();
      ban = null;
      H.classList.remove('pk-banon');
      H.style.removeProperty('--pk-ban');
    }
  });
  function start() {
    if (ios) {
      show('ios');
      return;
    }
    if (window.__pkBip) show('install');
    else
      window.addEventListener(
        'pk-bip',
        function () {
          show('install');
        },
        { once: true }
      );
  }
  if (document.readyState === 'complete') setTimeout(start, 600);
  else
    window.addEventListener('load', function () {
      setTimeout(start, 600);
    });
})();
