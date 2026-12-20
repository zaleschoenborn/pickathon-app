/* Home core (Dec 19, site_build-276; Zale OK): the small sitewide part of Home's script. It stays in index.html so every page has it;
   the rest of Home (1140, panels, reels, Summer camp, hero, tickets section) loads as the "home" page group: at once when a visit
   starts on Home, after the first screen otherwise. What other pages need from Home lives here:
   - the desktop header Tickets pill (#pk-tb2), drawn from window.__pkTix() (0009) after every render, and its click;
   - --pk-hd-top, the header's top edge, read by page styles;
   - window.__pkHomeReady for 0710's instant first screen when the visit does not start on Home (Home sets it itself when it starts there).
   Once 1140 has loaded (window.__pkHome2), it draws all of this itself and this core steps aside. */
(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function site() {
    var a = window.comp || window.__pkApp || null;
    return (a && a.state) || window.__pkSt || {};
  }
  function route() {
    var s = site().stack || [];
    return (s[s.length - 1] || {}).r || '';
  }
  function startsHome() {
    return /^#?\/?(home|why)?(\?.*)?$/.test(location.hash || '');
  }
  var TIXG =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="transform:rotate(-18deg)"><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.4a2.6 2.6 0 0 0 0 5.2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.4a2.6 2.6 0 0 0 0-5.2z"/><path d="M15 6.5v1.6M15 11.2v1.6M15 15.9v1.6" stroke-linecap="round"/></svg>';
  function pill() {
    var tb = document.getElementById('pk-tb2'),
      TX = null;
    if (!tb) return;
    try {
      TX = window.__pkTix ? window.__pkTix() : null;
    } catch (e) {}
    if (!TX) return;
    var hide = route() === 'tickets' || !!document.getElementById('pk-co');
    tb.classList.add('pk-tb2w');
    tb.classList.remove('is-tucked');
    if (hide) tb.setAttribute('data-off', '');
    else tb.removeAttribute('data-off');
    var hx = hide
      ? ''
      : '<button type="button" class="pk-tb2 pk-tb2x is-' + TX.state + '" data-h2tix="1">' + TIXG + '<span>' + esc(TX.label) + '</span></button>';
    if (tb._h !== hx) {
      tb.innerHTML = hx;
      tb._h = hx;
    }
  }
  function hdTop() {
    var h = document.querySelector('#root header'),
      t = h ? Math.max(0, Math.round(h.getBoundingClientRect().top)) : 0;
    if (t !== hdTop._t) {
      hdTop._t = t;
      document.documentElement.style.setProperty('--pk-hd-top', t + 'px');
    }
  }
  function sync() {
    if (window.__pkHome2) return; /* Home's own script has loaded and draws all of this */
    try {
      pill();
    } catch (e) {}
    if (!hdTop._q)
      hdTop._q = requestAnimationFrame(function () {
        hdTop._q = 0;
        try {
          hdTop();
        } catch (e) {}
      });
  }
  window.__pkHomeCore = { sync: sync, pill: pill, hdTop: hdTop };
  var render0 = window.__render;
  if (typeof render0 === 'function')
    window.__render = function () {
      var r = render0.apply(this, arguments);
      sync();
      return r;
    };
  /* a visit that starts anywhere but Home doesn't wait for Home's script to draw its first screen */
  if (!startsHome()) window.__pkHomeReady = true;
  ['pk-tkst', 'storage', 'resize'].forEach(function (ev) {
    window.addEventListener(ev, sync);
  });
  document.addEventListener('click', function (e) {
    if (window.__pkHome2) return;
    var b = e.target.closest ? e.target.closest('[data-h2tix]') : null;
    if (!b) return;
    e.preventDefault();
    try {
      location.hash = (window.__pkTix && window.__pkTix().href) || (window.__pkTkSt && window.__pkTkSt.href) || '#/tickets/days';
    } catch (x) {
      location.hash = '#/tickets/days';
    }
  });
  sync();
})();
