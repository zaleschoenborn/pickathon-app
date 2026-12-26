/* Installed phone app top buttons (Zale, Dec 20 00:40, ruling R001 in work/design_studio/rulings_feed.csv; Design: Sitewide Rules owns it).
   In the installed app on a phone there is no site header: the bottom tabs already carry Home. Every page gets two round glass buttons
   top right instead, search then tickets; on Home the tickets button is wide and says "Tickets" with the icon. Top left is a back button
   on pages that have no back of their own (none on Home). Desktop keeps the header; a phone browser gets the app's top too (Dec 23).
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
  /* Dec 20 (R010, design_home-286/287/291): one round glass disc sitewide. .ds-round is the look for every floating round control
     (back, X Leave, Questions); the ticket path's back disc gets it too, and steps aside on the pay page, which has its own Exit bar. */
  (function () {
    if (document.getElementById('ds-round-css')) return;
    var s = document.createElement('style'); s.id = 'ds-round-css';
    s.textContent =
      '.ds-round,.pk-tkbk{width:44px!important;height:44px!important;min-width:44px;border-radius:50%!important;border:0!important;padding:0!important;display:grid;place-items:center;' +
        'background:rgba(30,26,27,.5)!important;color:#F2EDE3!important;-webkit-backdrop-filter:blur(14px) saturate(1.4)!important;backdrop-filter:blur(14px) saturate(1.4)!important;' +
        'box-shadow:inset 0 0 0 1.5px rgba(242,237,227,.5),0 4px 14px rgba(0,0,0,.35)!important;cursor:pointer;font-size:20px;line-height:1}' +
      /* Zale 01:05 (back arrow weak on dark): every round control carries a light ring and a firmer stroke, sitewide */
      '.ds-round svg path,.pk-tkbk svg path{stroke-width:2.6!important}' +
      '.ds-round svg,.pk-tkbk svg{width:22px!important;height:22px!important}' +
      '.ds-round:focus-visible,.pk-tkbk:focus-visible{outline:2px solid #F2CF62!important;outline-offset:2px}' +
      '@media (hover:hover){.ds-round:hover,.pk-tkbk:hover{background:rgba(30,26,27,.68)!important}}' +
      /* the pay page (#pk-co) has its own top bar with Exit: the floating back disc steps aside there */
      'html[data-has~="coopen"]:not(#pkz) .pk-tkbk,:where(html[data-has~="coopen"]) body:not(#pkz):not(.pkz) .pk-fpbk{display:none!important}' +
      /* in the ticket path the header offers no door to where you already are (Zale 13:50, design_home-284); hidden, not removed, so the header holds still */
      'html.pk-tkframe .pk-tb2.is-buy{visibility:hidden!important;pointer-events:none!important}' +
      /* laptop ticket steps: the step tabs and X Leave move you, so the header's back disc steps aside and the logo never shifts between steps */
      '@media (min-width:1024px){html.pk-tkframe .pk-dbk{display:none!important}}' +
      /* Zale 01:10 (design_home-307, R011): on a phone the ticket frame is a clean app screen: no bottom tabs and no top Search or
         Tickets buttons while html.pk-tkframe is set; they come back as soon as the visitor scrolls up out of the frame */
      /* Zale Dec 22 12:33 ("it needs to sink down ... rising"): the tabs and the now-playing bar sink as one piece and rise as one piece,
         and the top buttons fade. The tabs leave the page's layout while they move (fixed over it), so the page never jumps; pk-tkback
         keeps them there until the rise is done. */
      '@media (max-width:899px){html.pk-tkframe{--pk-navh:0px!important}' +
        '#root nav[aria-label="App"]{transition:translate .38s cubic-bezier(.32,.72,.2,1),visibility 0s!important}' +
        'html.pk-tkframe #root nav[aria-label="App"],html.pk-tkback #root nav[aria-label="App"]{position:fixed!important;left:0;right:0;bottom:0;z-index:60}' +
        'html.pk-tkframe #root nav[aria-label="App"]{translate:0 calc(100% + var(--ds-dkb,0px));visibility:hidden;pointer-events:none!important;transition:translate .38s cubic-bezier(.4,0,.7,.4),visibility 0s .38s!important}' +
        '#pk-apptop{transition:opacity .28s ease,translate .38s cubic-bezier(.32,.72,.2,1)!important}' +
        'html.pk-tkframe #pk-apptop{opacity:0!important;translate:0 -10px;pointer-events:none!important}}' +
      '@media (max-width:899px) and (prefers-reduced-motion:reduce){#root nav[aria-label="App"],#pk-apptop{transition:none!important}}' +
      /* Zale 09:24 (Tickets looked broken): with an order showing, Home's step one has less room and its photo shrinks to 160px, so the
         two-line headline rode up into the "Days · 1 of 5" label. A short photo now sets the headline on one smaller line. */
      '#pkh2 .h2-s6-t8 #tk7.t7-hm .t8-hero{container-type:size}' +
      '@container (max-height:236px){#tk7 .t8-cap h1{font-size:26px!important;white-space:nowrap}#tk7 .t8-cap{bottom:14px!important}}' +
      /* Dec 21 header rules (Zale 09:09): the page Back disc is solid enough to read on any photo, and full pages get a soft shade
         behind the header so its discs and the words scrolling under them stay readable */
      'html.ds-base body .pk-fpbk:not(#ds-fpsr):not(#ds-fptk){display:none!important}' +
      'html body .pk-fpbk{background:rgba(30,26,28,.93)!important;box-shadow:0 4px 14px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(242,237,227,.5)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
      /* Dec 25: the shade stays behind the round buttons, the clock and the battery and is clear in the middle, where it was graying out the cover's dots */
      '@media (max-width:899px){html.pk-fullpg body::after{content:"";position:fixed;left:0;right:0;top:0;height:calc(env(safe-area-inset-top,0px) + 84px);z-index:59;pointer-events:none;background:linear-gradient(rgba(20,16,17,.78),rgba(20,16,17,0));-webkit-mask-image:linear-gradient(90deg,#000 16%,transparent 36%,transparent 64%,#000 84%);mask-image:linear-gradient(90deg,#000 16%,transparent 36%,transparent 64%,#000 84%)}' +
        'html.pk-apptop-off body::after,html.ds-pinbar body::after,html[data-has~="vo"]:not(.pkz.pkz) body::after{display:none}}';
    (document.head || document.documentElement).appendChild(s);
  })();
  /* The five tab words with the phone's text set very large (site_qa-96): at twice the size they ran into each other and off the screen. When the longest
     word outgrows its fifth of the bar, all five shrink together to the biggest size that fits. At normal text nothing changes. */
  function tabWords() {
    var W = document.querySelectorAll('#root nav[aria-label="App"] .ds-navtab>span:last-child'), z = 1;
    if (!W.length || !W[0].getClientRects().length) return;
    var was = parseFloat(getComputedStyle(H).getPropertyValue('--ds-navz')) || 1;
    [].forEach.call(W, function (e) { var room = e.parentNode.clientWidth - 4, need = e.getBoundingClientRect().width / was; if (need > room) z = Math.min(z, room / need); });
    z = Math.floor(z * 100) / 100; if (z !== was) { if (z < 1) H.style.setProperty('--ds-navz', z); else H.style.removeProperty('--ds-navz'); }
  }
  addEventListener('resize', tabWords); addEventListener('load', tabWords); setTimeout(tabWords, 1500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(tabWords);
  /* the rise: keep the tabs over the page until they are back in place, then hand their room back to the layout */
  (function () {
    var H = document.documentElement, was = H.classList.contains('pk-tkframe'), t = 0;
    if (!window.MutationObserver) return;
    new MutationObserver(function () {
      var on = H.classList.contains('pk-tkframe');
      if (on === was) return;
      was = on;
      clearTimeout(t);
      H.classList.toggle('pk-tkback', !on);
      try { if (window.__dsDkTab) window.__dsDkTab(); } catch (x) {}   /* the now-playing bar moves in the same frame */
      if (on) return;
      t = setTimeout(function () { H.classList.remove('pk-tkback'); }, 420);
    }).observe(H, { attributes: true, attributeFilter: ['class'] });
  })();
  /* Back always goes one step (Zale 09:09): inside Watch or the Lineup a view has its own history (channel, series, artist, search),
     so the page Back steps back through that first and only then leaves the page */
  function lxBack() {
    var hs = document.querySelectorAll('.lx-host');
    for (var k = 0; k < hs.length; k++) {
      var r = hs[k].shadowRoot, a = r && r.querySelector('#arc[data-view] .sx-back,#arc[data-view] .sx-glx');   /* Dec 24: a series page (view "show") has no .sx-back, its Back is the hidden .sx-glx; without it a phone had no way back to Watch */
      if (a && hs[k].getClientRects().length) return a;
    }
    return null;
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('.pk-fpbk:not(#ds-fpsr),#pk-apptop .bk');
    if (!t) return;
    var a = lxBack();
    if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation();
    a.click();
  }, true);
  /* in a browser tab too: one Back (the page disc), and no play ring on a card's words */
  var V = '#arc[data-view]:not([data-view=search])';
  var SHB = '@media (max-width:899px){' + V + ' .sx-bk{display:none!important}' +
    V + ' .sx-top{display:none!important}' +
    '}#arc .sx-tb .sx-ring{top:36%!important}';
  setInterval(function () {
    [].forEach.call(document.querySelectorAll('.lx-host'), function (h) {
      var r = h.shadowRoot;
      if (!r || r.getElementById('ds-hdr-sh')) return;
      var st = document.createElement('style'); st.id = 'ds-hdr-sh'; st.textContent = SHB; r.appendChild(st);
    });
    /* a browser tab has no app header: inside a view, search is a solid disc top right that opens the site search */
    /* the header shade never lies over a pinned bar (the Lineup or series title bar): it greyed the pinned title */
    var pin = false; [].forEach.call(document.querySelectorAll('.lx-host'), function (h) { var r = h.shadowRoot; if (r && r.querySelector('.ds-stuck,.lub.ds-fold-on.ds-stuck')) pin = true; });
    __dsT(H, 'ds-pinbar', pin || H.classList.contains('pk-lu27pin'));
    var inView = !!lxBack() && window.innerWidth < 900;
    __dsT(H, 'ds-lxview', inView);
    try { __dsT(H, 'ds-base', window.innerWidth < 900 && isBase()); } catch (x) {}   /* a Lineup or Watch view opens without a hash change */
    if (inView && !document.getElementById('ds-fpsr') && document.body) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'ds-fpsr'; b.className = 'pk-fpbk'; b.setAttribute('aria-label', 'Search the site');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><g data-pki="search" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="10.7" cy="10.7" r="6.4"/><path d="M15.5 15.5 20.5 20.5"/></g></svg>';
      b.onclick = function () { var h = document.querySelector('#root header button[aria-label="Search the site"]'); if (h) h.click(); else location.hash = '#/search'; };
      document.body.appendChild(b);
      var c = document.createElement('style'); c.textContent = '#ds-fpsr{left:auto!important;right:calc(64px + env(safe-area-inset-right,0px));display:none!important}html.ds-lxview:not(.pk-apptop):not(.ds-pinbar) #ds-fpsr{display:grid!important}';
      document.head.appendChild(c);
    }
    /* Zale Dec 21 12:36 (picked "Ticket right + one extra"): in a browser tab the ticket is always the rightmost top button on every
       full page; it hides only in the ticket steps and the full-size player. If the page already draws its own ticket there, ours stays away. */
    var tkr = /^#\/(tickets|checkout)/.test(location.hash || ''), full = H.classList.contains('pk-fullpg') || inView || H.classList.contains('pkgl-on');
    var vo = document.querySelector('.pk-vo:not(.pk-vo-dock):not([hidden])');
    /* the page's own ticket counts only if it is really on top in that spot (the Farm's sits under its full page) */
    var own = false; try { var hs = document.elementsFromPoint(innerWidth - 34, 34); for (var hi = 0; hi < hs.length; hi++) { var hn = hs[hi]; if (hn.id === 'ds-fptk' || (hn.closest && hn.closest('#ds-fptk'))) continue; own = !!(hn.closest && hn.closest('.pkpl-tixd,[aria-label="Tickets"]')); break; } } catch (x) {}
    var ft = document.getElementById('ds-fptk');
    if (!ft && document.body) {
      ft = document.createElement('button'); ft.type = 'button'; ft.id = 'ds-fptk'; ft.className = 'pk-fpbk'; ft.setAttribute('aria-label', 'Tickets');
      ft.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="tickets" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 8.5 5.5 6h13L21 8.5v1.7a2 2 0 0 0 0 3.6v1.7L18.5 18h-13L3 15.5v-1.7a2 2 0 0 0 0-3.6z"/><path d="M14.5 9.4v.8M14.5 13.8v.8"/></g></svg>';   /* the app's own ticket mark, same look */
      ft.onclick = function () { location.hash = (window.__pkTkSt && window.__pkTkSt.href) || '#/tickets'; };
      document.body.appendChild(ft);
      var c2 = document.createElement('style'); c2.textContent = '#ds-fptk{position:fixed!important;top:calc(12px + env(safe-area-inset-top,0px))!important;left:auto!important;right:calc(12px + env(safe-area-inset-right,0px))!important;bottom:auto!important;width:44px!important;height:44px!important;padding:0!important;border:0!important;border-radius:50%!important;place-items:center;color:#F2EDE3!important;background:rgba(30,26,28,.93)!important;box-shadow:0 4px 14px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(242,237,227,.5)!important;z-index:60;cursor:pointer;display:none!important}#ds-fptk svg{width:20px;height:20px}' +
        /* Zale Dec 21 (picked "Dark disc, gold mark"): one ticket disc sitewide, dark like Back, its mark gold; the Farm's own too */
        '#ds-fptk svg,#pk-apptop .tk svg{color:#F2CF62!important;stroke:#F2CF62!important}html.ds-fptk-on:not(.pk-apptop) #ds-fptk{display:grid!important}html.pkgl-on #ds-fptk{z-index:2147482000!important}' +
        /* the Farm's own share disc moves left of the ticket (one extra, never in the ticket's spot) */
        '#pkgl .pkgl-top .pkgl-sh{margin-right:52px}' +
        /* Dec 21 09:09: the top discs are solid everywhere, the Farm's too, so Back, share and the ticket read as one set */
        '#pkgl .pkgl-top .ds-gicon:not(#pkz){background:rgba(30,26,28,.93)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:0 4px 14px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(242,237,227,.5)!important}' +
        /* the app's right-hand buttons sit on the same line as the full page's Back (12px), so the pinned row reads as one row */
        'html.pk-apptop.pk-fullpg #pk-apptop .g:last-child{transform:translateY(4px)}';
      document.head.appendChild(c2);
    }
    /* the Farm draws its own ticket disc with very strong rules; inline !important brings it to the one sitewide look (dark, gold mark) */
    [].forEach.call(document.querySelectorAll('.pkpl-tixd'), function (e) {
      /* phone, glass Farm up: ours is the one ticket. The map's own stood beside it (Site QA -15). Inline, because the map's rules outrank any sheet */
      var dbl = window.innerWidth < 900 && H.classList.contains('pkgl-on'); if (e._dsDbl !== dbl) { e._dsDbl = dbl; if (dbl) e.style.setProperty('display', 'none', 'important'); else e.style.removeProperty('display'); }
      if (e._dsTk) return; e._dsTk = 1;
      [['background', 'rgba(30,26,28,.93)'], ['color', '#F2CF62'], ['box-shadow', '0 4px 14px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(242,237,227,.5)'], ['-webkit-backdrop-filter', 'none'], ['backdrop-filter', 'none'], ['width', '44px'], ['height', '44px']].forEach(function (p) { e.style.setProperty(p[0], p[1], 'important'); }); });
    __dsT(H, 'ds-fptk-on', full && !tkr && (window.__S1 || !vo) && !own && window.innerWidth < 900);
  }, 700);
  /* Zale 01:32 (design_home-310): when a player opens over a page, everything playing behind it stops (preview loops on Home,
     Lineup, the Farm and Watch, in the page or inside a page's shadow root) and starts again when the player closes or docks */
  function bgVids() {
    var out = [].slice.call(document.querySelectorAll('video'));
    [].forEach.call(document.querySelectorAll('.lx-host,[data-shadow]'), function (h) { if (h.shadowRoot) out = out.concat([].slice.call(h.shadowRoot.querySelectorAll('video'))); });
    return out.filter(function (v) { return !(v.closest && v.closest('.pk-vo')); });
  }
  function bgSync() {
    var vo = document.querySelector('.pk-vo:not(.pk-vo-dock):not([hidden])'), open = !!(vo && vo.getClientRects().length && getComputedStyle(vo).visibility !== 'hidden');
    bgVids().forEach(function (v) {
      if (open) { if (!v.paused) { v._dsBg = 1; try { v.pause(); } catch (x) {} } }
      else if (v._dsBg) { v._dsBg = 0; try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (x) {} }
    });
  }
  setInterval(bgSync, 500);
  /* Dec 23 (Zale 14:26 through design_home-357: "That header is not supposed to exist"): a phone BROWSER gets the same top as the installed app,
     the round buttons over the photo and no full-width header. Decided once at load by width, like the rest of this file (under 900). */
  function phoneTab() { try { return window.innerWidth < 900; } catch (e) { return false; } }
  if (!isApp() && !phoneTab()) return;
  var SV = {
    s: '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="search" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="10.7" cy="10.7" r="6.4"/><path d="M15.5 15.5 20.5 20.5"/></g></svg>',
    t: '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="tickets" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 8.5 5.5 6h13L21 8.5v1.7a2 2 0 0 0 0 3.6v1.7L18.5 18h-13L3 15.5v-1.7a2 2 0 0 0 0-3.6z"/><path d="M14.5 9.4v.8M14.5 13.8v.8"/></g></svg>',
    b: '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>'
  };
  var css =
    'html.pk-apptop body #root .pkp>header,html.pk-apptop body #root header:has(button[aria-label="Search the site"]){display:none!important}' +
    'html.pk-apptop body #root .pkp{padding-top:0!important}' +
    /* Dec 25 (User Testing -53: "ARTNERS", "Y PICKATHON"): a page that opens on its title, with no photo, starts the title below the round
       buttons. Every such page is a section with its h1 first (Partners, Schedule, My Pickathon, Search, Our story, the account pages). */
    'html.pk-apptop:not(.pk-fullpg):not(.ds-base) #root #pk-scroll-phone>section>h1:first-child,html.pk-apptop:not(.pk-fullpg):not(.ds-base) #root #pk-scroll-phone>section>div:first-child>h1:first-child,html.pk-apptop:not(.pk-fullpg):not(.ds-base) #root #pk-scroll-phone .pk-mineh1{' +
    'margin-top:calc(env(safe-area-inset-top,0px) + 44px)!important;padding-left:0!important;padding-right:0!important}' +
    '#pk-apptop{position:fixed;left:0;right:0;top:0;z-index:60;pointer-events:none;display:flex;justify-content:space-between;align-items:flex-start;' +
    'padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 0}' +
    '#pk-apptop .g{display:flex;gap:8px;pointer-events:auto}' +
    '#pk-apptop button{pointer-events:auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:44px;height:44px;padding:0;border:0;border-radius:999px;' +
    'background:rgba(35,30,32,.62);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);' +
    'box-shadow:0 4px 14px rgba(0,0,0,.35),inset 0 0 0 1.5px rgba(242,237,227,.5);color:#F2EDE3;cursor:pointer}' +
    '#pk-apptop svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}' +
    '#pk-apptop .tk.w{padding:0 16px 0 13px;font:700 15px/1 var(--ds-font,"Bricolage Grotesque",system-ui,sans-serif)}' +
    '#pk-apptop .tk.w svg{color:#F2CF62}' +
    '#pk-apptop button[hidden]{display:none!important}' +
    /* Dec 21 header rules: every header disc is solid enough to read on any photo, and a soft shade sits behind the header on full pages */
    '#pk-apptop button{background:rgba(30,26,28,.93)!important;box-shadow:0 4px 14px rgba(0,0,0,.4),inset 0 0 0 1.5px rgba(242,237,227,.5)!important}' +
    'html.pk-apptop.pk-apptop-off #pk-apptop{display:none}' +
    /* Farm (Dec 20 05:15, Zale: "fix it if they can't"): the map's own Tickets goes; its Listen stays, just left of the shared pair */
    'html.pk-apptop .pkpl-fbb[aria-label="Tickets"]{display:none!important}' +
    'html.pk-apptop .pkpl-fbr{margin-right:104px!important}';
  /* Watch draws in a shadow root: its search field is the search, so it ends short of the shared tickets button */
  var SH = '#arc:not([data-view=search]) .sx-top .sx-sf{margin-right:52px!important}#arc[data-view=search] .sx-top .sx-sf{flex:1 1 0;min-width:0}#arc[data-view=search] .sx-top .sx-cancel{margin-right:44px;flex:none}' +
    /* Zale Dec 21 09:09 (header rules, "build all four"): on a page inside Watch or the Lineup (a series, channel, artist or search
       view) the picture runs up under the header. The view's own grey search band and its "Home" back bar go: the one solid Back disc
       (top left) steps back inside the view, and search is the disc on the right. The full search bar stays only on Watch's front page. */
    '@media (max-width:899px){#arc[data-view]:not([data-view=search]) .sx-top,#arc[data-view]:not([data-view=search]) .sx-bk{display:none!important}}' +
    /* a play ring never sits on a card's words: on stage and series cards it rides above them */
    '#arc .sx-tb .sx-ring{top:36%!important}';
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
      else { var rt = route(); location.hash = /^(lineup|watch|neighborhoods|more)$/.test(rt) && !isBase() ? '#/' + rt : '#/'; }   /* no history: up to the section's base */
    };
  }
  /* Dec 23 17:14 (Zale, back_button_rule_dec23): the five base pages (Home, the 2027 Lineup cover, The Farm's opening card, Watch's
     front, More) are reached from the tabs, so they carry no Back. Back shows one level in. Phone and tablet; the computer header
     keeps its reserved slot (0008). */
  function isBase() {
    var h = String(location.hash || '').replace(/^#\/?/, '').replace(/[\/?]+$/, '');
    if (h === '' || h === 'home' || h === 'more') return true;
    if (h === 'lineup' || h === 'watch') return !lxBack();
    if (h === 'neighborhoods') return H.classList.contains('pkgl-front');
    return false;
  }
  function sync() {
    var on = window.innerWidth < 900;
    __dsT(H, 'ds-base', on && isBase());
    __dsT(H, 'pk-apptop', on);
    if (!on) return;
    build();
    if (!bar) return;
    shadowFix();
    var r = route(),
      home = r === 'home',
      tix = r === 'tickets' || r === 'checkout',
      ownBack = H.classList.contains('pk-fullpg');
    var tk = bar.querySelector('.tk'), word = tk.querySelector('span'), label = home ? 'Tickets' : '';
    __dsT(tk, 'w', home);
    if (word.textContent !== label) word.textContent = label;
    var off = { bk: home || ownBack || isBase(), sr: H.classList.contains('pkgl-on'), tk: tix };   /* the Farm's top right is the ticket alone (opening pages, Zale Dec 24 14:34); search stood hidden under it, its rim showing */
      /* what the page itself says is off; the rest is checked for a control already in the spot */
    var spots = r + '|' + home + '|' + tix + '|' + window.innerWidth;
    if (bar._spots !== spots) { bar._spots = spots; 
      /* a new page: first put every button the page allows back in the row, then measure. A button still hidden from the last page would let its neighbor
         slide over, and the neighbor would be measured in the wrong spot (Site QA -21: Search on Watch's search field, after the Farm) */
      [].forEach.call(bar.querySelectorAll('button'), function (x) { var h = !!off[x.classList[0]]; if (x.hidden !== h) x.hidden = h; x._at = null; });
      [].forEach.call(bar.querySelectorAll('button'), function (x) { if (x.hidden) return; var b = x.getBoundingClientRect(); if (b.width) x._at = { left: b.left, top: b.top, width: b.width, height: b.height }; });
    }
    /* Yield: where the page still draws its own control in the same spot (Farm's Back, Tickets and Listen; Watch's search field),
       ours steps aside so nothing doubles or covers it. The owner moves theirs to R001; then ours shows. */
    [].forEach.call(bar.querySelectorAll('button'), function (x) {
      var k = x.classList[0];
      if (off[k]) { if (!x.hidden) x.hidden = true; return; }
      /* where the button stands: measured once per page and width, while it shows. (Dec 24, Site QA -15: this used to unhide, hide and measure every
         button on each run, which made the browser restyle the whole page several times a second and froze phones on the Farm's place pages.) */
      if (!x._at) { bar._spots = ''; if (x.hidden) x.hidden = false; var b0 = x.getBoundingClientRect(); if (b0.width) x._at = { left: b0.left, top: b0.top, width: b0.width, height: b0.height }; }
      var r = x._at, own = null;
      if (!r) return;
      try {
        own = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).filter(function (n) {
          return !bar.contains(n) && n.closest && !n.closest('.cp') && n.closest('button,a[href],[role=button],input');   /* a Cover Page (0023) keeps this row for these buttons: what scrolls under its header is covered */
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
            var cov = false;   /* a pinned bar covers what scrolls under it: a tile's star below the bar is not a control in our spot */
            hits.forEach(function (m) {
              if (cov || own || bar.contains(m) || !m.closest) return;
              own = m.closest('button,a[href],[role=button],input,label,form');
              /* a control that is folded away (opacity 0, e.g. the season chips waiting in a pinned title row) is not in our spot */
              for (var q = own; own && q && q.nodeType === 1; q = q.parentElement || (q.getRootNode && q.getRootNode().host)) { var qs = getComputedStyle(q); if (qs.visibility === 'hidden' || +qs.opacity === 0) { own = null; break; } }
              if (!own && m.closest('.ds-stuck')) cov = true;
            });
          });
        }
      } catch (e) {}
      /* a whole photo or card that is tappable is not a control in our spot */
      if (own) { var ob = own.getBoundingClientRect(); if (ob.width > 160 && ob.height > 160) own = null; }
      if (x.hidden !== !!own) x.hidden = !!own;
    });
    /* the player is a layer: chevron and share only */
    var vo = document.querySelector('.pk-vo.pk-gb:not(.pk-vo-dock),.pk-vo:not(.pk-vo-dock)[aria-hidden="false"]');
    __dsT(H, 'pk-apptop-off', !!vo);
  }
  window.addEventListener('hashchange', function () { setTimeout(sync, 0); setTimeout(sync, 700); setTimeout(sync, 2200); });
  window.addEventListener('load', function () { setTimeout(sync, 1500); });
  window.addEventListener('resize', sync);
  document.addEventListener('DOMContentLoaded', sync);
  /* Page scripts rewrite the html class several times a second without changing it (classList.remove of a class that is not there still counts as a
     write). Only a real change runs sync, once per frame; a tap or a finished touch looks again, since a page can swap its controls without a class. */
  try {
    var seen = H.className, due = 0;
    var soon = function () { if (due) return; due = requestAnimationFrame(function () { due = 0; seen = H.className; sync(); seen = H.className; }); };
    new MutationObserver(function () { if (H.className !== seen) soon(); }).observe(H, { attributes: true, attributeFilter: ['class'] });
    setInterval(function () { if (!document.hidden) soon(); }, 2000);   /* a page can draw its own control late, with no class change and no tap */
    ['click', 'touchend'].forEach(function (k) { document.addEventListener(k, function () { setTimeout(soon, 80); setTimeout(soon, 600); }, { capture: true, passive: true }); });
  } catch (e) {}
  if (document.readyState !== 'loading') sync();
})();
/* Zale Dec 21 11:52 ("let's make that a smooth transition between pages"): moving to another page fades the new page in quickly
   (about 220ms, no slide, no zoom). A change inside the same page (a filter, a season, a query) does not fade. Reduced motion: none. */
(function () {
  var H = document.documentElement;
  var st = document.createElement('style');
  st.textContent = '@keyframes dsXf{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:no-preference){html.ds-xf #root{animation:dsXf .22s ease-out both}}';
  (document.head || H).appendChild(st);
  var seg = function () { return (String(location.hash).replace(/^#\/?/, '').split(/[\/?&]/)[0] || 'home').toLowerCase(); };
  var s0 = seg(), tm = 0;
  addEventListener('hashchange', function () {
    var s1 = seg(); if (s1 === s0) return; s0 = s1;
    H.classList.remove('ds-xf'); void H.offsetWidth; H.classList.add('ds-xf');
    clearTimeout(tm); tm = setTimeout(function () { H.classList.remove('ds-xf'); }, 320);
  });
})();

/* Dec 21 15:50 (Zale picked "Ring bottom-right everywhere"): one play look on every video. The see-through Watch ring (white 2px ring,
   dark see-through disc, no blur) sits bottom-right, level with the words, never over a face: 52px on big frames (heroes, the player
   photo, Home's preview), 36px on tiles (episodes, season posters, If you like, timeline videos). The tile that is playing drops its ring. */
(function () {
  var RING = 'border:2px solid rgba(255,255,255,.92)!important;border-radius:50%!important;background:rgba(21,17,15,.35)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;';
  var T36 = 'position:absolute!important;left:auto!important;top:auto!important;right:9px!important;bottom:9px!important;margin:0!important;width:36px!important;height:36px!important;transform:none!important;' + RING;
  /* Zale 15:58 (picked "Centered, smaller, a bit higher"): small 4:5 tiles keep the words full width with a smaller centered ring set a
     little high; wide cards (stages, sessions) and big frames keep the ring beside the words */
  /* Zale 17:25: a ring above the words looks odd off center; small tiles take it dead center (the whole tile plays anyway) */
  var C36 = 'position:absolute!important;left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;margin:-18px 0 0 -18px!important;width:36px!important;height:36px!important;transform:none!important;' + RING;
  /* Dec 26 (design_studio-1292): on the Watch tiles with words on the picture (.sx-lab2, .sx-ac) the ring keeps this size but sits in the middle of the
     picture above the words; stream.css lays those tiles out in two rows */
  var LX = '.sx-lab2 > .sx-ring:not(#pkz#pkz#pkz),.sx-ac .sx-ph > .sx-ring:not(#pkz#pkz#pkz){position:relative!important;inset:auto!important;margin:0!important;grid-area:1/1;place-self:center}' +
    '.sx-ph > .sx-ring:not(#pkz#pkz){' + C36 + '}.sx-ph > .sx-ring:not(#pkz#pkz) svg{width:16px!important;height:16px!important;margin-left:1px!important}' +
    '.sx-tb .sx-ph > .sx-ring:not(#pkz#pkz#pkz){' + T36 + '}' +
    '.sx-ph.sx-now > .sx-ring:not(#pkz#pkz),.sx-ph[aria-current] > .sx-ring:not(#pkz#pkz){display:none!important}' +
    '.sx-hero-b > .sx-ring:not(#pkz#pkz){position:absolute!important;left:auto!important;right:16px!important;bottom:auto!important;top:var(--ds-hry,auto)!important;margin:0!important;width:52px!important;height:52px!important;transform:none!important;' + RING + '}' +
    '.sx-hero-b > .sx-ring:not(#pkz#pkz) svg{width:22px!important;height:22px!important}' +
    '.sx-hero .sx-hero-t > .sx-hero-n:not(#pkz),.sx-hero .sx-hero-t > .sx-hero-s:not(#pkz),.sx-hero .sx-hero-t > .sx-hero-l:not(#pkz){padding-right:64px!important;box-sizing:border-box}' +
    '.sx-tb .sx-ph:has(> .sx-ring) > .sx-stg-t:not(#pkz){padding-right:52px!important;box-sizing:border-box}';
  var DOC = '.shelf.yl a.card.v45 .rg:not(#pkz#pkz),.pk-mk .tl .rg:not(#pkz#pkz){' + C36 + '}';
  /* Zale 15:55 (mock draft 2): the tile that is playing swaps its ring for three small gold bars in the corner; they move while the music
     plays and stand still when it is paused */
  var EQ = '.ds-eq{position:absolute;right:10px;bottom:10px;z-index:4;display:flex;align-items:flex-end;gap:3px;width:20px;height:18px;pointer-events:none}' +
    '.ds-eq>i{flex:1;background:#F2CF62;border-radius:1px;height:40%}.ds-eq>i:nth-child(2){height:90%}.ds-eq>i:nth-child(3){height:60%}' +
    '.ds-eq.on>i{animation:dsEq .9s ease-in-out infinite alternate}.ds-eq.on>i:nth-child(2){animation-duration:.7s;animation-delay:-.3s}.ds-eq.on>i:nth-child(3){animation-duration:1.1s;animation-delay:-.6s}' +
    '.ggr>button.on .gtx{right:40px!important}@keyframes dsEq{0%{height:25%}100%{height:100%}}@media (prefers-reduced-motion:reduce){.ds-eq.on>i{animation:none}}';
  LX += EQ; DOC += EQ;
  function eqs(root, sel) {
    var live = !!document.querySelector('.pk-gbc.is-play,.pk-vo.pk-vo-snding:not(.pk-vo-idle)');
    [].forEach.call(root.querySelectorAll('.ds-eq'), function (e) { if (!e.parentNode.matches(sel)) e.remove(); });
    [].forEach.call(root.querySelectorAll(sel), function (t) {
      var e = t.querySelector(':scope > .ds-eq'); if (!e) { e = document.createElement('span'); e.className = 'ds-eq'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i></i><i></i><i></i>'; t.appendChild(e); }
      if (e.classList.contains('on') !== live) e.classList.toggle('on', live);
    });
  }
  function put(root, id, css) { if (root.getElementById ? root.getElementById(id) : root.querySelector('#' + id)) return; var s = document.createElement('style'); s.id = id; s.textContent = css; (root.head || root).appendChild(s); }
  setInterval(function () {
    try {
      put(document, 'ds-ring1', DOC);
      try { var gn = document.querySelector('.pk-gbc .gbn'), GR = gn && gn.shadowRoot; if (GR) { put(GR, 'ds-ring1', EQ); eqs(GR, '.ggr > button.on'); } } catch (x) {}
      document.querySelectorAll('.lx-host').forEach(function (h) { var R = h.shadowRoot; if (!R) return; put(R, 'ds-ring1', LX); eqs(R, '.sx-ph.sx-now, .sx-ph[aria-current]');
        /* the hero ring sits level with the featured band's name */
        [].forEach.call(R.querySelectorAll('.sx-hero'), function (hero) {
          var b = hero.querySelector('.sx-hero-b'), t = hero.querySelector('.sx-hero-t'); if (!b || !t) return;
          var big = null, fs = 0; [].forEach.call(t.querySelectorAll('*'), function (e) { if (e.children.length || !e.textContent.trim()) return; var f = parseFloat(getComputedStyle(e).fontSize) || 0; if (f > fs) { fs = f; big = e; } });
          if (!big) return; var br = b.getBoundingClientRect(), nr = big.getBoundingClientRect(); if (!br.height) return;
          var y = Math.round(nr.top + nr.height / 2 - br.top - 26); y = Math.max(12, Math.min(br.height - 64, y)); if (b._hry !== y) { b._hry = y; b.style.setProperty('--ds-hry', y + 'px'); }
        });
      });
    } catch (x) {}
  }, 800);
})();
