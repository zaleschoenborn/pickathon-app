/* Installed phone app top buttons (Zale, Dec 20 00:40, ruling R001 in work/design_studio/rulings_feed.csv; Design: Sitewide Rules owns it).
   In the installed app on a phone there is no site header: the bottom tabs already carry Home. Every page gets two round glass buttons
   top right instead, search then tickets; on Home the tickets button is wide and says "Tickets" with the icon. Top left is a back button
   on pages that have no back of their own (none on Home). A browser tab and desktop keep the header as before.
   Search opens the header's own search; tickets goes where the ticket buttons go. Hidden while the player is open (it is a layer). */
(function () {
  var H = document.documentElement;
  function isApp() {
    try {
      return navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    } catch (e) {
      return false;
    }
  }
  if (!isApp()) return;
  var SV = {
    s: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
    t: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/></svg>',
    b: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
  };
  var css =
    'html.pk-apptop body #root .pkp>header,html.pk-apptop body #root header:has(button[aria-label="Search the site"]){display:none!important}' +
    'html.pk-apptop body #root .pkp{padding-top:0!important}' +
    '#pk-apptop{position:fixed;left:0;right:0;top:0;z-index:60;pointer-events:none;display:flex;justify-content:space-between;align-items:flex-start;' +
    'padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 0}' +
    '#pk-apptop .g{display:flex;gap:8px;pointer-events:auto}' +
    '#pk-apptop button{pointer-events:auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:44px;height:44px;padding:0;border:0;border-radius:999px;' +
    'background:rgba(35,30,32,.62);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);' +
    'box-shadow:0 4px 14px rgba(0,0,0,.3),inset 0 .5px 0 rgba(255,255,255,.22);color:#F2EDE3;cursor:pointer}' +
    '#pk-apptop svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '#pk-apptop .tk.w{padding:0 16px 0 13px;font:700 15px/1 var(--ds-font,"Bricolage Grotesque",system-ui,sans-serif)}' +
    '#pk-apptop .tk.w svg{color:#F2CF62}' +
    '#pk-apptop button[hidden]{display:none!important}' +
    'html.pk-apptop.pk-apptop-off #pk-apptop{display:none}' +
    /* Farm (Dec 20 05:15, Zale: "fix it if they can't"): the map's own Tickets goes; its Listen stays, just left of the shared pair */
    'html.pk-apptop .pkpl-fbb[aria-label="Tickets"]{display:none!important}' +
    'html.pk-apptop .pkpl-fbr{margin-right:104px!important}';
  /* Watch draws in a shadow root: its search field is the search, so it ends short of the shared tickets button */
  var SH = '.sx-top .sx-sf{margin-right:52px!important}';
  function shadowFix() {
    [].forEach.call(document.querySelectorAll('.lx-host'), function (h) {
      var r = h.shadowRoot;
      if (!r || r.getElementById('pk-apptop-sh')) return;
      var st = document.createElement('style');
      st.id = 'pk-apptop-sh';
      st.textContent = SH;
      r.appendChild(st);
    });
  }
  function route() {
    var h = String(location.hash || '').replace(/^#\/?/, '');
    return h.split(/[\/?]/)[0] || 'home';
  }
  function hdrBtn(lab) {
    return document.querySelector('#root header button[aria-label="' + lab + '"]');
  }
  var bar;
  function build() {
    if (bar || !document.body) return;
    var st = document.createElement('style');
    st.id = 'pk-apptop-css';
    st.textContent = css;
    document.head.appendChild(st);
    bar = document.createElement('div');
    bar.id = 'pk-apptop';
    bar.innerHTML =
      '<div class="g"><button type="button" class="bk" aria-label="Back">' + SV.b + '</button></div>' +
      '<div class="g"><button type="button" class="sr" aria-label="Search the site">' + SV.s + '</button>' +
      '<button type="button" class="tk" aria-label="Tickets">' + SV.t + '<span></span></button></div>';
    document.body.appendChild(bar);
    bar.querySelector('.sr').onclick = function () {
      var b = hdrBtn('Search the site');
      if (b) b.click();
      else location.hash = '#/search';
    };
    bar.querySelector('.tk').onclick = function () {
      location.hash = (window.__pkTkSt && window.__pkTkSt.href) || '#/tickets';
    };
    bar.querySelector('.bk').onclick = function () {
      var b = hdrBtn('Back');
      if (b) b.click();
      else if (history.length > 1) history.back();
      else location.hash = '#/';
    };
  }
  function sync() {
    var on = window.innerWidth < 900;
    H.classList.toggle('pk-apptop', on);
    if (!on) return;
    build();
    if (!bar) return;
    shadowFix();
    var r = route(),
      home = r === 'home',
      tix = r === 'tickets' || r === 'checkout',
      ownBack = H.classList.contains('pk-fullpg');
    var tk = bar.querySelector('.tk');
    tk.classList.toggle('w', home);
    tk.querySelector('span').textContent = home ? 'Tickets' : '';
    tk.hidden = tix;
    bar.querySelector('.bk').hidden = home || ownBack;
    bar.querySelector('.sr').hidden = false;
    /* Yield: where the page still draws its own control in the same spot (Farm's Back, Tickets and Listen; Watch's search field),
       ours steps aside so nothing doubles or covers it. The owner moves theirs to R001; then ours shows. */
    [].forEach.call(bar.querySelectorAll('button'), function (x) {
      if (x.hidden) return;
      x.style.visibility = 'hidden';
      var r = x.getBoundingClientRect(), own = null;
      try {
        own = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).filter(function (n) {
          return !bar.contains(n) && n.closest && n.closest('button,a[href],[role=button],input');
        })[0];
        /* Lineup & Watch pages draw inside a shadow root (and some pages in a frame): look inside those too */
        if (!own) {
          var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          document.elementsFromPoint(cx, cy).forEach(function (n) {
            if (own || bar.contains(n)) return;
            var hits = [];
            if (n.shadowRoot && n.shadowRoot.elementsFromPoint) hits = n.shadowRoot.elementsFromPoint(cx, cy);
            else if (n.tagName === 'IFRAME' && n.contentDocument) {
              var fb = n.getBoundingClientRect();
              hits = n.contentDocument.elementsFromPoint(cx - fb.left, cy - fb.top);
            }
            hits.forEach(function (m) {
              if (!own && !bar.contains(m) && m.closest) own = m.closest('button,a[href],[role=button],input,label,form');
            });
          });
        }
      } catch (e) {}
      x.style.visibility = '';
      /* a whole photo or card that is tappable is not a control in our spot */
      if (own) { var ob = own.getBoundingClientRect(); if (ob.width > 160 && ob.height > 160) own = null; }
      if (own) x.hidden = true;
    });
    /* the player is a layer: chevron and share only */
    var vo = document.querySelector('.pk-vo.pk-gb:not(.pk-vo-dock),.pk-vo:not(.pk-vo-dock)[aria-hidden="false"]');
    H.classList.toggle('pk-apptop-off', !!vo);
  }
  window.addEventListener('hashchange', function () { setTimeout(sync, 0); setTimeout(sync, 700); setTimeout(sync, 2200); });
  window.addEventListener('load', function () { setTimeout(sync, 1500); });
  window.addEventListener('resize', sync);
  document.addEventListener('DOMContentLoaded', sync);
  try {
    new MutationObserver(function () { sync(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  } catch (e) {}
  if (document.readyState !== 'loading') sync();
})();
