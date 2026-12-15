/* Time machine bar on year, artist and neighborhood pages: which year you are looking at and the way back to today. */
(function () {
  var el = null,
    key = '';

  /* Nov 24 (Zale, Lineup chat): on desktop the nav's own LINEUP item becomes the year picker on every Lineup page: "LINEUP 2018 v", always in the sticky top nav, opens the year wall. No bar under the nav. */
  function syncHdr(on, yr) {
    var H = document.querySelector('#root .pkp > header'),
      d = H && H.querySelector(':scope > div:first-child'),
      b = d && d.querySelector('button.pk-lnh-b');
    document.documentElement.classList.toggle('pk-lnh', !!(on && d));
    if (!on || !d) {
      if (b) b.remove();
      var yb0 = d && d.querySelector('button.pk-lnh-y');
      if (yb0) yb0.remove();
      return;
    }
    /* design_lineup_artist-80 (Zale Nov 29-30): no year dropdown. On a year or artist page the header keeps the year's colors and reads "< Archive 2019": one tap back */
    /* Dec 2 22:17 (Zale: tapping the year didn't take me to the year): two targets. "< Archive" goes back; the year opens that year's
       page at the top (on the year page itself it scrolls to the top). */
    var yb = d.querySelector('button.pk-lnh-y');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'pk-lnh-b pk-lnh-bk';
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        try {
          var A2 = window.__pkApp,
            s2 = (A2 && A2.state.stack) || [];
          if (s2.length > 1) history.back();
          else if (window.__pkGo) window.__pkGo('lineup', {}); /* Dec 13 (Zale): year pages live under Lineup */
        } catch (x) {}
      });
      d.appendChild(b);
    }
    if (!yb) {
      yb = document.createElement('button');
      yb.type = 'button';
      yb.className = 'pk-lnh-b pk-lnh-y';
      yb.addEventListener('click', function (e) {
        e.stopPropagation();
        try {
          var y0 = this.getAttribute('data-y'),
            T0 = window.__pkTM || {},
            A3 = window.__pkApp,
            cur = A3 && A3.state.stack && A3.state.stack[A3.state.stack.length - 1];
          var top = function () {
            var m = document.getElementById('pk-scroll-phone') || document.scrollingElement;
            if (m) m.scrollTop = 0;
            window.scrollTo(0, 0);
          };
          if (cur && cur.r === 'past' && String(cur.y) === y0) top();
          else if (window.__pkGo) {
            window.__pkGo('past', { y: y0 });
            setTimeout(top, 60);
          }
        } catch (x) {}
      });
      d.appendChild(yb);
    }
    if (b.getAttribute('data-y') !== yr) {
      b.setAttribute('data-y', yr);
      b.setAttribute('aria-label', 'Back to the Lineup');
      var hb = H && H.querySelector('button[aria-label="Back"]'),
        twoBk = !!(hb && hb.offsetParent); /* the installed app has its own back arrow: show one, not two */
      b.innerHTML =
        (twoBk
          ? ''
          : '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>') +
        '<span class="pk-lnb-k">Lineup</span>'; /* Dec 13 (Zale): year pages live under Lineup, so the back reads Lineup, not Archive */
      yb.setAttribute('data-y', yr);
      yb.setAttribute('aria-label', 'Go to Pickathon ' + yr);
      yb.innerHTML = '<b class="pk-lnb-y pkp-head">' + yr + '</b>';
    }
    /* Dec 4: an artist page opened from the Archive has no year in its route; an empty year button left a stray gold underline, so it stays hidden until there is a year */
    yb.style.display = yr ? '' : 'none';
  }
  function syncNav(on, yr) {
    var nb = document.querySelectorAll('header nav[aria-label="Main"] button[data-nav]'),
      i,
      b;
    for (i = 0; i < nb.length; i++) {
      b = nb[i];
      if (
        !b.hasAttribute('data-pk-lny') &&
        !b.hasAttribute('data-pk-lnx') &&
        (b.textContent || '').trim().toLowerCase() !== 'lineup'
      )
        continue;
      if (on) {
        if (b.hasAttribute('data-pk-lnx')) {
          b.removeAttribute('data-pk-lnx');
          b.innerHTML = 'Lineup';
        }
        if (b.getAttribute('data-pk-lny') !== yr) {
          if (!b.hasAttribute('data-pk-lny')) b.setAttribute('data-pk-lno', b.innerHTML);
          b.setAttribute('data-pk-lny', yr);
          b.classList.add('pk-lnb');
          b.innerHTML =
            '<span class="pk-lnb-k">Lineup</span><b class="pk-lnb-y pkp-head">' +
            yr +
            '</b><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          b.setAttribute('aria-haspopup', 'dialog');
          b.setAttribute('aria-label', 'Lineup ' + yr + '. Choose another year');
        }
        if (!b.__pkLn) {
          b.__pkLn = 1;
          b.addEventListener(
            'click',
            function (e) {
              if (!this.hasAttribute('data-pk-lny') || !window.pkYearWall) return;
              e.stopImmediatePropagation();
              e.preventDefault();
              window.pkYearWall.open(this);
            },
            true
          );
        }
      } else if (b.hasAttribute('data-pk-lny')) {
        b.innerHTML = b.getAttribute('data-pk-lno') || 'Lineup';
        b.removeAttribute('data-pk-lny');
        b.removeAttribute('data-pk-lno');
        b.removeAttribute('aria-haspopup');
        b.removeAttribute('aria-label');
        b.classList.remove('pk-lnb');
      }
    }
  }
  function syncNavAny(on) {
    var nb = document.querySelectorAll('header nav[aria-label="Main"] button[data-nav]'),
      i,
      b;
    for (i = 0; i < nb.length; i++) {
      b = nb[i];
      if (b.hasAttribute('data-pk-lny')) continue;
      if (!b.hasAttribute('data-pk-lnx') && (b.textContent || '').trim().toLowerCase() !== 'lineup') continue;
      if (on) {
        if (!b.hasAttribute('data-pk-lnx')) {
          b.setAttribute('data-pk-lnx', '1');
          b.innerHTML = 'Lineup <span aria-hidden="true" style="font-size:.8em">\u25BE</span>';
          b.setAttribute('aria-haspopup', 'dialog');
          b.setAttribute('aria-label', 'Lineup. Choose a year');
        }
        if (!b.__pkLx) {
          b.__pkLx = 1;
          b.addEventListener(
            'click',
            function (e) {
              if (!this.hasAttribute('data-pk-lnx') || !window.pkYearWall) return;
              e.stopImmediatePropagation();
              e.preventDefault();
              window.pkYearWall.open(this);
            },
            true
          );
        }
      } else if (b.hasAttribute('data-pk-lnx')) {
        b.innerHTML = 'Lineup';
        b.removeAttribute('data-pk-lnx');
        b.removeAttribute('aria-haspopup');
        b.removeAttribute('aria-label');
      }
    }
  }
  /* Dec 13 (Zale: "we lose the header and the footer"): a year page or an artist page is a full page, like the Watch show on a phone:
     no site header, no footer, no sale bar; one round back arrow on the page's top left goes back where you came from (Lineup if the
     page was opened directly). Back and forth through year and artist pages works with that arrow and the system back. */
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
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
      }
    }
    if (on && !fpBtn) {
      fpBtn = document.createElement('button');
      fpBtn.type = 'button';
      fpBtn.className = 'pk-fpbk';
      fpBtn.setAttribute('aria-label', 'Back');
      fpBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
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
            var r0 = (window.__pkTM || {}).r;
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
  setInterval(function () {
    var T = window.__pkTM || {},
      y = T.y || (T.r === 'lineup' ? '2027' : ''),
      AP = window.__pkApp,
      cs = AP && AP.state && AP.state.stack && AP.state.stack[AP.state.stack.length - 1],
      show =
        !!y &&
        ['hood', 'mine'].indexOf(T.r) >= 0 && /* Dec 13: year and artist pages are full pages with their own back arrow, no year bar */
        (!cs || cs.r === T.r) &&
        !(window.innerWidth >= 1200 && ['past', 'act', 'lineup'].indexOf(T.r) >= 0),
      root = document.getElementById('root');
    if (!root) return;
    /* design_lineup_artist-80 (Zale Nov 29): the Lineup control loses its year dropdown and reads just "Lineup"; past years live in the Archive */
    try {
      /* Zale Dec 14 (jerky pages): the address decides, the same rule start block 0008 uses before paint. The app's own route and
         stack lag the address while a page boots, and reading them here turned the header off, on and off again (Watch shifted twice). */
      var ar = routeOf(location.hash),
        tabFull = ['lineup', 'archive', 'watch'].indexOf(ar) >= 0; /* design_lineup_watch-151 (Zale Dec 13 17:30): Lineup and Watch go full screen on phones too */
      fullPage(
        window.innerWidth < 900 && /* Dec 13 (Zale): desktop keeps its header and footer; phones and tablets (browser and app) go full screen */
          (['past', 'act'].indexOf(ar) >= 0 || tabFull),
        (tabFull && !isApp()) /* Lineup and Watch in a phone browser: no back arrow, the browser has its own */ ||
          !!document.querySelector('.pk-vo:not(.pk-vo-idle)') /* Zale Dec 14 (jerky): a playing video keeps the page full screen (no header coming back behind it); only the arrow steps aside */
      );
    } catch (e) {}
    try {
      syncHdr(false, y); /* Dec 13: the year bar in the header ("< Archive 2024") is retired; the full page has its own back arrow */
    } catch (e) {}
    try {
      syncNav(false, y);
    } catch (e) {}
    try {
      syncNavAny(
        false &&
          window.innerWidth >= 1200 &&
          ['past', 'act', 'lineup', 'hood'].indexOf(T.r) < 0 &&
          (!AP ||
            !AP.state ||
            !AP.state.stack ||
            AP.state.stack.length < 1 ||
            ['past', 'act', 'lineup', 'hood'].indexOf(cs && cs.r) < 0)
      );
    } catch (e) {} /* Nov 25 (Zale): on desktop the Lineup menu item opens the year picker on every page except neighborhoods */
    if (!show) {
      if (el) {
        el.remove();
        el = null;
        key = '';
      }
      document.documentElement.classList.remove('pk-tmon');
      return;
    }
    var B = (window.__pkYB || {})[y] || {},
      k = y + '|' + T.r;
    if (!el || !document.body.contains(el)) {
      el = document.createElement('div');
      el.className = 'pk-tm';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
      key = '';
    }
    var H = root.querySelector('header');
    if (H) {
      var hb = Math.round(H.getBoundingClientRect().bottom);
      if (hb >= 0 && hb < 200) el.style.setProperty('--tmtop', hb + 'px');
    }
    document.documentElement.classList.add('pk-tmon');
    /* Round 3 B1: one bar. Below 1200 px the strip moves into the site header (which wears the year's band and stripe) and the sale line and
       the page's own back row step aside, so a year or artist page has one bar and one back control (the header's). The year is the seal
       (that year's logo on its paper) and the year in display type: on a year page it opens the year chooser, inside the year it leads up
       to that year's page. Desktop keeps the strip under the nav, drawn the same way. */
    var nar = window.innerWidth < 1200;
    document.documentElement.classList.toggle('pk-tmbar', nar);
    if (nar && H) {
      var hr = H.getBoundingClientRect(),
        bk = H.querySelector('button[aria-label="Back"]'),
        sr = H.querySelector('button[aria-label="Search the site"]'),
        vw = document.documentElement.clientWidth;
      el.style.setProperty('--r3t', Math.round(hr.top) + 'px');
      el.style.setProperty('--r3h', Math.round(hr.height) + 'px');
      el.style.setProperty('--r3l', Math.round(bk ? bk.getBoundingClientRect().right + 2 : 52) + 'px');
      el.style.setProperty('--r3r', Math.round(sr ? vw - sr.getBoundingClientRect().left + 2 : 52) + 'px');
    }
    if (key !== k) {
      key = k;
      var ST = B.stripe || [];
      document.documentElement.style.setProperty('--tmb', B.band || '#2B2628');
      document.documentElement.style.setProperty('--tmp', B.paper || '#F2EDE3');
      document.documentElement.style.setProperty('--tms', (window.pkStripeGrad && window.pkStripeGrad(B)) || 'none');
      el.style.setProperty('--tmb', B.band || '#2B2628');
      var LG = (window.__pkYL || {})[y] || '',
        here = T.r === 'past';
      var seal = '<i class="pk-tm-seal" aria-hidden="true">' + (LG ? '<img src="' + LG + '" alt="">' : '') + '</i>';
      /* Nov 24 (Zale, Lineup chat): on every Lineup page (2027, past years, artists) the header picker reads "Lineup 2018 ˅", words only, no seal; hood and mine pages keep the seal */
      if (T.r === 'past' || T.r === 'act' || T.r === 'lineup') seal = '<span class="pk-tm-sub">Lineup</span>';
      /* Round 3.5 opener spec: one opener on every page inside a past year: seal + "2019 ▾" (no "LINEUP"), arrow cursor, 44 px target */
      el.innerHTML =
        '<button type="button" class="pk-tm-yr pk-tm-pick" aria-haspopup="dialog" aria-expanded="false" aria-label="Pickathon ' +
        y +
        '. ' +
        (here ? 'Jump to another year' : 'Another year') +
        '">' +
        seal +
        '<b class="pk-tm-y pkp-head">' +
        y +
        '</b><svg class="pk-tm-dn" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
      var yb = el.querySelector('.pk-tm-yr');
      yb.onclick = function () {
        try {
          if (window.pkYearWall) {
            window.pkYearWall.open(yb);
            return;
          }
          var pk = here && document.querySelector('.pk-yhp');
          if (pk) pk.click();
          else if (window.pkOpenYear) window.pkOpenYear(y);
        } catch (e) {}
      };
    } /* B8: the year opens the year wall on year, artist and place pages */
  }, 250);
})();
