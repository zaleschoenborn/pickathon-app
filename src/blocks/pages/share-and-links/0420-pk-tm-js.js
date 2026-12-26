/* Full-page shell for year, artist, Lineup and Watch pages below 900 px: the round back arrow and the page's own top styles.
   Zale Dec 22: the Time Machine (the year bar on neighborhood and My Pickathon pages, the "< Archive YEAR" header, the Lineup year
   picker in the nav) is archived, to come back later for maps. Full copy: Dropbox _catalogs/archive/design_studio/time_machine_dec22/.
   Past years live on their own Lineup pages. */
(function () {
  var fpBtn = null;
  function isApp() {
    try {
      return navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    } catch (e) {
      return false;
    }
  }
  function fullPage(on, noArrow) {
    var H = document.documentElement;
    if (H.classList.contains('pk-fullpg') !== !!on) H.classList.toggle('pk-fullpg', !!on);
    if (H.classList.contains('pk-fullpg-noar') !== !!(on && noArrow)) H.classList.toggle('pk-fullpg-noar', !!(on && noArrow));
    try {
      var lh = document.getElementById('lx-host'); /* tells the page inside whether the back arrow is showing */
      if (lh && lh.classList.contains('pk-fparr') !== !!on) lh.classList.toggle('pk-fparr', !!on);   /* Dec 14: the round button shows in a browser too (as the menu) */
    } catch (e) {}
    if (!document.getElementById('pk-fullpg-css')) {
      var st = document.createElement('style');
      st.id = 'pk-fullpg-css';
      st.textContent =
        'html.pk-fullpg body #root .pkp>header,html.pk-fullpg body footer,html.pk-fullpg body .pl-foot,html.pk-fullpg body #pk-appban,html.pk-fullpg body nav[aria-label="App"]{display:none!important}' +
        '.pk-fpbk{position:fixed;z-index:60;top:calc(12px + env(safe-area-inset-top,0px));left:calc(12px + env(safe-area-inset-left,0px));width:44px;height:44px;border-radius:50%;border:0;padding:0;display:none;place-items:center;background:rgba(8,10,7,.62);color:#F2EDE3;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}' +
        '.pk-fpbk svg{width:22px;height:22px}.pk-fpbk:focus-visible{outline:2px solid #F2CF62;outline-offset:2px}html.pk-fullpg .pk-fpbk{display:grid}' +
        /* Dec 15 (filter bar draft 4): when the Lineup bar is pinned it carries its own back arrow; the floating one steps aside */
        'html.pk-lu27pin .pk-fpbk{display:none!important}' +
        '@media (min-width:900px){.pk-fpbk{top:18px;left:18px;width:48px;height:48px}}';
      document.head.appendChild(st);
    }
    if (on) {
      /* the page's own opening starts at its very top now: on phone and tablet the name stack moves down to clear the back arrow */
      try {
        var lr = document.getElementById('lx-host');
        lr = lr && lr.shadowRoot;
        if (lr && !lr.getElementById('pk-fullpg-lx')) {
          var ls = document.createElement('style');
          ls.id = 'pk-fullpg-lx';
          /* the photo runs to the top edge (no black band); a soft fade sits only behind the name stack */
          ls.textContent =
            '@media (max-width:899px){.ss-op .ss-ph{top:0!important;height:100%!important}' +
            '.ss-op .ss-fd{background:linear-gradient(180deg,rgba(14,12,12,.8) 0,rgba(14,12,12,.6) 160px,rgba(14,12,12,.18) 300px,rgba(14,12,12,0) 380px)!important}' +
            '.ss-op .ss-r{top:calc(72px + env(safe-area-inset-top,0px))!important;text-shadow:0 1px 10px rgba(0,0,0,.6)}' +
            '.ap2-hero .pk-star1{top:calc(12px + env(safe-area-inset-top,0px))!important}' +
            /* Zale Dec 13: on Watch the app's back arrow sat on the search bar; the bar moves right to clear it */
            ':host(.pk-fparr) .sx-top{padding-left:calc(68px + env(safe-area-inset-left,0px))!important}' +
            /* Zale Dec 13 19:37: Watch's photo runs to the top of the screen; the back arrow and the search sit on the photo */
            '.sx{position:relative}.sx-top{position:absolute!important;top:0;left:0;right:0;z-index:6;background:linear-gradient(180deg,rgba(14,12,12,.55),rgba(14,12,12,0))!important;padding-top:calc(12px + env(safe-area-inset-top,0px))!important;border-bottom:0!important}' +
            '.sx-top .sx-sf{background:rgba(14,12,12,.5)!important;border-color:rgba(242,237,227,.35)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}}';
          lr.appendChild(ls);
        }
      } catch (e) {}
    }
    /* Dec 14 08:06 (Zale: "I got stuck at the Watch page"): in a phone browser Lineup and Watch hide the site header and show no back
       arrow, so a visitor who opened Watch directly had no way out. There the round button is the site menu instead (Plan's More sheet). */
    if (fpBtn) {
      /* Dec 15 (Zale: "confused by the hamburger ... my intuition is that it's a back arrow"): always the back arrow. In a phone browser
         opened straight onto Lineup or Watch it goes Home, so nobody is stuck (Dec 14 08:06) */
      var mn = false;
      if (fpBtn._mn !== mn) {
        fpBtn._mn = mn;
        fpBtn.setAttribute('aria-label', mn ? 'Menu' : 'Back');
        fpBtn.innerHTML = mn
          ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>';
      }
    }
    if (on && !fpBtn) {
      fpBtn = document.createElement('button');
      fpBtn.type = 'button';
      fpBtn.className = 'pk-fpbk';
      fpBtn.setAttribute('aria-label', 'Back');
      fpBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>';
      fpBtn.addEventListener('click', function () {
        if (fpBtn._mn) {
          try {
            if (window.__pkPagesLoad)
              window.__pkPagesLoad('plan', function () {
                try { if (window.__pkPlan2) window.__pkPlan2.more(fpBtn); } catch (x) {}
              });
          } catch (x) {}
          return;
        }
        try {
          var A2 = window.__pkApp,
            s2 = (A2 && A2.state.stack) || [];
          if (s2.length > 1) history.back();
          else if (window.__pkGo) {
            var r0 = routeOf(location.hash);
            window.__pkGo(['lineup', 'archive', 'watch'].indexOf(r0) >= 0 ? 'home' : 'lineup', {});
          }
        } catch (x) {}
      });
      document.body.appendChild(fpBtn);
    }
  }
  /* Zale Dec 14 (jerky pages): decide full page from the address the moment it changes, before the new page draws,
     so the header never draws and then leaves (a 79px jump). The timer below still corrects anything this misses. */
  function routeOf(h) {
    h = String(h || '').replace(/^#\/?/, '');
    if (/^\d{4}\/artist\//.test(h)) return 'act';
    if (/^\d{4}(\/|$|\?)/.test(h)) return 'past';
    return h.split(/[\/?]/)[0] || 'home';
  }
  function earlyFull() {
    try {
      var r = routeOf(location.hash),
        tabFull = ['lineup', 'archive', 'watch'].indexOf(r) >= 0;
      fullPage(window.innerWidth < 900 && (['past', 'act'].indexOf(r) >= 0 || tabFull), tabFull && !isApp());
    } catch (e) {}
  }
  addEventListener('hashchange', earlyFull, true);
  earlyFull();
  /* a playing video keeps its page full screen and only the arrow steps aside (Zale Dec 14); written only when something changes */
  setInterval(function () {
    try {
      var ar = routeOf(location.hash),
        tabFull = ['lineup', 'archive', 'watch'].indexOf(ar) >= 0;
      fullPage(
        window.innerWidth < 900 && (['past', 'act'].indexOf(ar) >= 0 || tabFull),
        (tabFull && !isApp()) || !!document.querySelector('.pk-vo:not(.pk-vo-idle)')
      );
    } catch (e) {}
  }, 250);
})();
