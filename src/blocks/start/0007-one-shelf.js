/* ONE SHELF (Zale Dec 22 12:58 to 14:08; standard: photo-catalog/design_specs/shelf_standard_dec22_draft1.md).
   On for everyone since Dec 22 14:25 (Zale: "I wanna put this on the full live site"). ?shelf=0 turns it off for this browser, ?shelf=1 back on.
   This block runs first: it sets the switch, brings the bottom tabs to every phone page (installed app and phone browsers alike) and
   keeps --s1tab, the tabs' real height on this screen, so the player bar always rests right on top of them. */
(function () {
  var H = document.documentElement, on = true;
  try {
    var q = (location.search + location.hash).match(/[?&]shelf=([01])/);
    if (q) localStorage.setItem('pk-shelf', q[1]);
    on = localStorage.getItem('pk-shelf') !== '0';
    if (q) on = q[1] === '1';
  } catch (e) { on = !/[?&]shelf=0/.test(location.href); }
  window.__S1 = on;
  if (!on) return;
  H.classList.add('s1');
  var N = 'html.s1 body #root#root#root nav[aria-label="App"]:not(#pkz#pkz#pkz)';
  var st = document.createElement('style');
  st.id = 's1-css';
  st.textContent =
    /* Dec 22 22:35: "A new version of the site is ready" sat under the player bar with its Refresh button hidden (Zale's phone stayed on an old build). It rests above the bar */
    'html.s1 #pk-upd:not(#z),html.s1 #pk-toast:not(#z){bottom:calc(var(--s1tab,0px) + var(--s1bar,0px) + 12px)!important;z-index:2147483646!important}' +
    '@media (min-width:900px){html.s1.sd-bar #pk-upd:not(#z),html.s1.sd-bar #pk-toast:not(#z){bottom:108px!important}}' +
    '@media (max-width:899px) and (orientation:portrait){' +
      /* the tabs, on every page; the ticket path hides them (R011) */
      'html.s1:not(.pk-tkframe) body #root#root#root nav[aria-label="App"]:not(#pkz#pkz#pkz){display:grid!important}' +
      /* Zale Dec 22 17:27 ("sometimes there and then sometimes not"): the tabs used to be the last row of the page's column, so every page
         change pushed them off the screen for a moment. They are pinned to the glass now and the page ends above them */
      'html.s1:not(.pk-tkframe):not(.pk-tkback) #pk-scroll-phone#pk-scroll-phone{margin-bottom:var(--s1tab,67px)!important}' +
      N + '{position:fixed!important;left:0!important;right:0!important;bottom:0!important;width:auto!important;z-index:70;padding-bottom:max(6px,env(safe-area-inset-bottom,0px))!important}' +
      /* first visit: the cookie strip sits above the player bar, never under it */
      'html.s1 .pk-ckbar:not(#pkz#pkz#pkz){margin-bottom:var(--s1bar,0px)!important}' +
      /* the Farm is its own full screen: it ends where the tabs begin */
      'html.s1.pkgl-on body #pkgl:not(#pkz#pkz#pkz){bottom:var(--s1tab,0px)!important;height:auto!important}' +
    '}';
  document.head.appendChild(st);
  /* the tabs' height as this browser really draws them (home bar, no home bar, toolbar up or down) */
  var last = '';
  function measure() {
    var h = 0;
    try {
      if (window.innerWidth < 900 && !H.classList.contains('pk-tkframe')) {
        var n = document.querySelector('#root nav[aria-label="App"]');
        if (n) { var r = n.getBoundingClientRect(); if (r.height > 20 && r.height < 160 && getComputedStyle(n).visibility !== 'hidden') h = Math.round(r.height); }
      }
    } catch (e) {}
    if (H.classList.contains('pk-tkframe') || H.classList.contains('pk-tkback')) return;   /* sunk: the bar sinks with them and keeps its place */
    if (!h && window.innerWidth < 900 && matchMedia('(orientation:portrait)').matches) return;   /* not drawn yet: keep the last known height, never 0 */
    if (h) try { localStorage.setItem('pk-s1tab', h + '|' + innerWidth + '|' + (navigator.standalone ? 1 : 0)); } catch (e) {}
    if (last !== h + 'px') { last = h + 'px'; H.style.setProperty('--s1tab', last); }
  }
  /* very early the browser can still report a desktop width: the phone's own screen decides */
  function small() { var w = Math.min(window.innerWidth || 9999, (window.screen && screen.width) || 9999); return w < 900 && (!window.screen || screen.height >= screen.width || matchMedia('(orientation:portrait)').matches); }
  /* the first frame already knows how tall the tabs are on this phone, so nothing moves when they arrive */
  if (small()) {
    var t9 = 67; try { var r9 = (localStorage.getItem('pk-s1tab') || '').split('|'); if (+r9[0] > 40 && +r9[2] === (navigator.standalone ? 1 : 0)) t9 = +r9[0]; } catch (e) {}
    last = t9 + 'px'; H.style.setProperty('--s1tab', last);
  }
  /* --s1bar: the room the player bar takes while it is up. The opening cards (Lineup, past summers, series) end above it, never under it */
  var lb = '0px';
  function bar() {
    if (H.classList.contains('pk-tkframe') || H.classList.contains('pk-tkback')) return;
    if (PRE) return;
    var v = '0px';
    /* Zale Dec 22 17:12: the page behind never shifts while the artist page moves over it. Its room for the bar changes only when the
       artist page covers it completely, or is down */
    var up = document.querySelector('.pk-vo.pk-gb:not(.pk-vo-dock):not(.pk-vo-idle)');
    if (up && window.innerWidth < 900) {
      if (up.classList.contains('s1-go') || (parseFloat(up.style.getPropertyValue('--sy')) || 0) > 0 || !up.querySelector('.pk-gbc.has-played,.pk-gbc.is-play')) return;
      var g2 = up.querySelector('.gdk'), h2 = g2 ? g2.getBoundingClientRect().height : 0; if (!(h2 > 30 && h2 < 160)) return;
      v = Math.round(h2 + 10) + 'px';
    } else
    try { if (window.innerWidth < 900) { var g = document.querySelector('.pk-vo.pk-vo-dock:not(.pk-vo-idle) .gdk'); if (g) { var h = g.getBoundingClientRect().height; if (h > 30 && h < 160) v = Math.round(h + 10) + 'px'; } } } catch (e) {}
    if (v === lb) return;
    lb = v; H.style.setProperty('--s1bar', v); H.style.setProperty('--s1bn', v === '0px' ? '0' : '1');
    requestAnimationFrame(function () { try { dispatchEvent(new Event('resize')); } catch (e) {} });   /* the folds measure themselves again */
  }
  window.__s1Bar = bar;
  /* the remembered player is drawn with the page, not seconds later: the same bar, from what was saved. A tap is kept and done the moment
     the real player is there; the real one then takes its place in the same frame (Zale Dec 22 17:27) */
  var PRE = null, want = '';
  function preOff() { if (PRE) { PRE.remove(); PRE = null; } }
  (function () {
    var P = null; try { P = JSON.parse(localStorage.getItem('pk-last') || 'null'); } catch (e) {}
    if (P && P.Q && P.Q.length && P.nm && innerWidth >= 900 && innerHeight >= 521 && innerWidth > innerHeight) {   /* the computer's bar, drawn with the page the same way; the player (0730) puts its own in this exact place */
      H.classList.add('sd-bar'); H.style.setProperty('--d1b', '92px');
      var cd = document.createElement('style');
      cd.textContent = '#s1pre{position:fixed;left:24px;right:24px;bottom:16px;height:76px;z-index:2147483600;box-sizing:border-box;padding:0 20px 0 12px;display:flex;align-items:center;gap:14px;border-radius:24px;color:#F2EDE3;background:rgba(43,34,36,.78);-webkit-backdrop-filter:blur(26px) saturate(1.4);backdrop-filter:blur(26px) saturate(1.4);box-shadow:0 0 0 1px rgba(242,237,227,.16),0 16px 44px rgba(0,0,0,.5);font-family:"Bricolage Grotesque",system-ui,sans-serif;cursor:pointer}' +
        '#s1pre img{flex:none;width:92px;height:54px;border-radius:12px;object-fit:cover;object-position:50% 35%;background:#3a3436}#s1pre span{min-width:0;max-width:30%}#s1pre b{display:block;font-weight:700;font-size:17px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#s1pre small{display:block;margin-top:3px;font-size:15px;line-height:1.2;color:#C9C2B5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
        '#s1pre .c{position:absolute;left:50%;top:50%;translate:-50% -50%;display:flex;align-items:center;gap:16px}#s1pre button{width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:inherit;display:grid;place-items:center;cursor:pointer}#s1pre .pp{width:52px;height:52px;box-shadow:inset 0 0 0 2px #F2EDE3}html.pk-tkframe #s1pre,html.ds-dk-tk #s1pre{translate:0 130px}@media (max-width:899px){#s1pre{display:none}}';
      document.head.appendChild(cd);
      var sv = function (d, n) { return '<svg width="' + n + '" height="' + n + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
      var md = function () {
        if (document.getElementById('s1pre') || document.getElementById('s1dbar')) return;
        var d = document.createElement('div'); d.id = 's1pre'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Last played');
        d.innerHTML = '<img alt=""><span><b></b><small></small></span><div class="c"><button type="button" class="pv" aria-label="Previous">' + sv('<g data-pki="previous" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g>', 22) + '</button><button type="button" class="pp" aria-label="Play">' + sv('<g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g>', 24) + '</button><button type="button" class="nx" aria-label="Next">' + sv('<g data-pki="next" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g>', 22) + '</button></div>';
        if (P.im) d.querySelector('img').src = P.im; if (P.po) d.querySelector('img').style.objectPosition = P.po; d.querySelector('b').textContent = P.nm; d.querySelector('small').textContent = P.sg || '';
        d.addEventListener('click', function (e) { var b = e.target.closest('button'); window.__s1Want = b ? b.className : 't'; if (window.__s1Wake) window.__s1Wake(); });
        document.body.appendChild(d); setTimeout(function () { if (d.isConnected && !document.getElementById('s1dbar')) { d.remove(); H.classList.remove('sd-bar'); H.style.removeProperty('--d1b'); } }, 20000);
      };
      if (document.body) md(); else new MutationObserver(function (l, ob) { if (document.body) { ob.disconnect(); md(); } }).observe(H, { childList: true });
      return;
    }
    if (!P || !P.Q || !P.Q.length || !P.nm || !small()) return;
    lb = '76px'; H.style.setProperty('--s1bar', lb); H.style.setProperty('--s1bn', '1');
    var c = document.createElement('style');
    c.textContent = '#s1pre{position:fixed;left:8px;right:8px;bottom:calc(var(--s1tab,67px) + 6px);height:66px;box-sizing:border-box;padding:0 6px 0 12px;display:flex;align-items:center;gap:10px;z-index:2147482600;border-radius:22px;color:#F2EDE3;background:rgba(43,34,36,.74);-webkit-backdrop-filter:blur(26px) saturate(1.4);backdrop-filter:blur(26px) saturate(1.4);box-shadow:0 0 0 1px rgba(242,237,227,.16),0 10px 28px rgba(0,0,0,.42);font-family:var(--ds-font,"Bricolage Grotesque",system-ui,sans-serif);transition:translate .38s cubic-bezier(.32,.72,.2,1)}' +
      '#s1pre img{flex:none;width:76px;height:44px;border-radius:10px;object-fit:cover;background:#3a3436}#s1pre span{flex:1;min-width:0}#s1pre b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-weight:700;font-size:15px;line-height:1.12}#s1pre small{display:block;margin-top:2px;font-size:13px;line-height:1.2;color:#C9C2B5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#s1pre button{flex:none;width:44px;height:44px;padding:0;border:0;background:none;color:inherit;display:grid;place-items:center}#s1pre .pp{border-radius:50%;box-shadow:inset 0 0 0 2px #F2EDE3}@media (max-width:379px){#s1pre img{width:62px}#s1pre b{font-size:14px}}' +
      'html.pk-tkframe #s1pre,html.ds-dk-tk #s1pre{translate:0 160px}@media (min-width:900px),(orientation:landscape){#s1pre{display:none}}';
    document.head.appendChild(c);
    var mk = function () {
      if (PRE || !document.body || document.querySelector('.pk-gbc .gdk')) return;
      PRE = document.createElement('div'); PRE.id = 's1pre'; PRE.setAttribute('role', 'group'); PRE.setAttribute('aria-label', 'Last played');
      PRE.innerHTML = '<img alt=""><span><b></b><small></small></span><button type="button" class="pp" aria-label="Play"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg></button><button type="button" class="nx" aria-label="Next"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><g data-pki="next" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g></svg></button><button type="button" class="x" aria-label="Put the player away"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg></button>';
      if (P.im) PRE.querySelector('img').src = P.im; PRE.querySelector('b').textContent = P.nm; PRE.querySelector('small').textContent = P.sg || '';
      PRE.addEventListener('click', function (e) {
        var b = e.target.closest('button'), k = b ? b.className : 'open';
        if (k === 'x') { try { localStorage.removeItem('pk-last'); } catch (y) {} preOff(); bar(); return; }
        want = k; if (window.__s1Wake) window.__s1Wake();
      });
      document.body.appendChild(PRE);
    };
    if (document.body) mk(); else new MutationObserver(function (l, ob) { if (document.body) { ob.disconnect(); mk(); } }).observe(H, { childList: true });
  })();
  window.__s1Real = function () {   /* the player calls this once its own bar is on the screen */
    preOff(); bar(); var k = want; want = ''; if (!k) return;
    var g = document.querySelector('.pk-gbc .gdk'), t = g && (k === 'pp' ? g.querySelector('.pp') : k === 'nx' ? g.querySelector('.nx,[aria-label="Next"]') : g); if (t) t.click();
  };
  setInterval(function () { if (!document.hidden) bar(); }, 700);
  window.__s1Tab = measure;
  addEventListener('resize', measure);
  addEventListener('orientationchange', function () { setTimeout(measure, 300); });
  if (window.visualViewport) visualViewport.addEventListener('resize', measure);
  addEventListener('hashchange', function () { requestAnimationFrame(measure); setTimeout(measure, 400); });
  document.addEventListener('DOMContentLoaded', measure);
  setInterval(function () { if (!document.hidden) measure(); }, 700);
  /* next visit: the last thing played is waiting in the bar, paused (Zale 13:25). The player's code loads once the page is at rest. */
  var woke = false;
  addEventListener('load', function () { setTimeout(function () { window.__s1Wake(); }, 1500); });
  window.__s1Wake = function () {
    setTimeout(function () {
      if (woke) return; woke = true;
      var P = null;
      try { P = JSON.parse(localStorage.getItem('pk-last') || 'null'); } catch (e) {}
      if (!P || !P.Q || !P.Q.length) return;
      if (window.innerWidth > 899) { try { if (window.__pkPagesLoad) window.__pkPagesLoad('player'); } catch (e) {} return; }   /* on a computer the player draws its own bar (0730) */
      var go = function (k) { if (window.__s1Restore) return window.__s1Restore(P); if (k < 40) setTimeout(function () { go(k + 1); }, 250); };
      try { if (window.__pkPagesLoad) window.__pkPagesLoad('player'); } catch (e) {}
      go(0);
      setTimeout(function () { if (PRE && !document.querySelector('.pk-gbc .gdk')) { preOff(); bar(); } }, 15000);   /* the player never came: give the room back once */
    }, 0);
  };
})();
