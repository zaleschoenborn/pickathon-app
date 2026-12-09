/* speed (Site Build, Dec 7): one cached name key for the whole app (lower case, no leading 'the', letters and digits only); 21 copies were recomputing it per card per render */
window.__pkNK = (function () {
  var c = new Map();
  return function (x) {
    var q = String(x || ''),
      v = c.get(q);
    if (v === undefined) {
      v = q
        .toLowerCase()
        .replace(/^the\s+/, '')
        .replace(/[^a-z0-9]/g, '');
      if (c.size > 20000) c.clear();
      c.set(q, v);
    }
    return v;
  };
})();

/* Years package D (Nov 12): what stood on a neighborhood's ground in a past year. null = today (or no year); {gone:true} = nothing there that summer (keep today's page with a one-line note) */
window.pkPY = function (d, y, h) {
  y = String(y || '');
  if (!d || !/^\d{4}$/.test(y) || y === String(d.year || '') || +y >= 2027) return null;
  var pl = null;
  try {
    pl =
      (window.__pkWay ? window.__pkWay.places(d, y) : []).filter(function (p) {
        return p.h === h;
      })[0] || null;
  } catch (e) {}
  if (!pl) {
    var c = {},
      n = 0;
    ((d.pastSched || {})[y] || []).forEach(function (r) {
      if (r[3] !== h) return;
      n++;
      if (r[2]) c[r[2]] = (c[r[2]] || 0) + 1;
    });
    if (n) {
      var b = Object.keys(c).sort(function (a, q) {
        return c[q] - c[a];
      })[0];
      pl = { h: h, n: b || ((d.hoods || {})[h] || {}).n || h, sets: n };
    }
  }
  var nk = function (x) {
      return String(x || '')
        .toLowerCase()
        .replace(/^the\s+/, '')
        .replace(/\s+(stage|barn)$/, '')
        .replace(/[^a-z0-9]/g, '');
    },
    names = {};
  ((d.pastSched || {})[y] || []).forEach(function (r) {
    if (r[3] === h && r[2]) names[nk(r[2])] = 1;
  });
  return { y: y, pl: pl, gone: !pl, today: ((d.hoods || {})[h] || {}).n || h, stageKeys: names, nk: nk };
};
/* Gate 2 design 4 (Nov 12): a year's stripe drawn on its own paper drops any color too close to the paper (under 1.3:1; most kits repeat the paper in stripe[3]), and what's left spreads across the full width */
window.pkStripe = function (B) {
  B = B || {};
  var P = B.paper || '#F2EDE3',
    L = function (h) {
      h = String(h || '').replace('#', '');
      if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
      var c = [0, 2, 4].map(function (i) {
        var v = parseInt(h.substr(i, 2), 16) / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    },
    cr = function (a, b) {
      var x = L(a),
        y = L(b);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };
  return (B.stripe || []).filter(function (c) {
    return c && cr(c, P) >= 1.3;
  });
};
window.pkStripeGrad = function (B) {
  var S = window.pkStripe(B),
    n = S.length;
  if (!n) return '';
  return (
    'linear-gradient(90deg,' +
    S.map(function (c, i) {
      return c + ' ' + ((i * 100) / n).toFixed(3) + '% ' + (((i + 1) * 100) / n).toFixed(3) + '%';
    }).join(',') +
    ')'
  );
};
class DCLogic {
  constructor(p) {
    this.props = p || {};
    this.state = {};
  }
  setState(u) {
    const ps = Object.assign({}, this.state);
    Object.assign(this.state, typeof u === 'function' ? u(this.state) : u);
    if (this.componentDidUpdate) this.componentDidUpdate(this.props, ps);
    window.__render();
  }
}

class Component extends DCLogic {
  constructor(props) {
    // Sign-up connections. Fill these in to go live:
    //  mailchimpAction: the form action URL from Mailchimp > Audience > Signup forms > Embedded form (https://<dc>.list-manage.com/subscribe/post?u=...&id=...)
    //  layloEndpoint: a server route on the Pickathon site that calls Laylo's subscribeToUser GraphQL mutation with the secret API key. Never put the Laylo key in this page.
    if (typeof window !== 'undefined' && !window.PK_SIGNUP)
      window.PK_SIGNUP = {
        mailchimpAction:
          'https://pickathon.us3.list-manage.com/subscribe/post?u=29c6a9fab7217f390ebe0a8f9&id=68c5bda2a2&f_id=0078e5e3f0',
        layloEndpoint: '',
      };
    super(props);
    var stars = null;
    try {
      stars = JSON.parse(window.localStorage.getItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026') || 'null');
    } catch (e) {
      stars = null;
    }
    this.state = {
      data: null,
      stack: [{ r: 'home' }],
      day: '2026-08-01',
      lineup: 'music',
      schedF: 'all',
      mapHood: 'paddock',
      mapHour: 20,
      mapView: 'venue',
      sheet: false,
      season: 'off',
      look: 'poster',
      me: null,
      geoMsg: '',
      geoDemo: false,
      meFocus: false,
      mineDay: '2026-08-01',
      faq: -1,
      cart: {},
      tixPath: null,
      tixSleep: null,
      ckChoice: (function () {
        try {
          return window.localStorage.getItem('pk-ck') || '';
        } catch (e) {
          return '';
        }
      })(),
      q: '',
      sType: 'all',
      sYear: 'all',
      gq: '',
      more: {},
      menu: false,
      stars: stars,
      seeded: !!stars,
    };
    if (props && props.start) {
      var sa = {};
      try {
        sa = props.startArg ? JSON.parse(props.startArg) : {};
      } catch (e) {
        sa = {};
      }
      this.state.stack = [Object.assign({ r: props.start }, sa)];
    }
    var MODE = window.__pkMode || {};
    if (MODE.season) this.state.season = MODE.season;
    if (MODE.today) this.state.today = MODE.today; /* the static mode this file was built as (block 0002) */
    if (props && props.season) this.state.season = props.season;
    if (props && props.today) this.state.today = props.today;
    this.state.look = 'poster';
  }
  componentDidMount() {
    var self = this;
    try {
      window.pkFeedLoad(function () {
        try {
          self.setState({ feedAt: Date.now() });
        } catch (e) {}
      });
    } catch (e) {}
    // The map page never scrolls: whatever restores a scroll position (Back, closing a viewer) is put straight back to the top.
    // The farm map is its own page inside a frame; tapping a neighborhood there opens the site's real neighborhood page here, and Back returns to the map.
    try {
      var sw0 = null;
      document.addEventListener(
        'touchstart',
        function (e) {
          sw0 =
            e.touches.length === 1
              ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), el: e.target }
              : null;
        },
        { passive: true }
      );
      document.addEventListener(
        'touchend',
        function (e) {
          var s0 = sw0;
          sw0 = null;
          if (!s0) return;
          var top = self.state.stack[self.state.stack.length - 1];
          if (!top || top.r !== 'hood' || document.querySelector('[aria-label="Farm slideshow"]')) return;
          var t = e.changedTouches[0],
            dx = t.clientX - s0.x,
            dy = t.clientY - s0.y;
          if (Math.abs(dx) < 70 || Math.abs(dx) < 1.8 * Math.abs(dy) || Date.now() - s0.t > 700) return;
          for (var n = s0.el; n && n !== document.body; n = n.parentElement) {
            if (/^(INPUT|SELECT|TEXTAREA|IFRAME|VIDEO|AUDIO)$/.test(n.tagName)) return;
            try {
              if (n.scrollWidth > n.clientWidth + 4 && /(auto|scroll)/.test(getComputedStyle(n).overflowX)) return;
            } catch (x) {}
          }
          self.hoodStep(dx < 0 ? 1 : -1);
        },
        { passive: true }
      );
      document.addEventListener('click', function (e) {
        try {
          if (self.state.pfOP && !(e.target.closest && e.target.closest('[data-pfbar]'))) self.setState({ pfOP: '' });
        } catch (x) {}
      });
      document.addEventListener('keydown', function (e) {
        var top = self.state.stack[self.state.stack.length - 1];
        if (!top || top.r !== 'hood' || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) return;
        if (e.key === 'ArrowRight') self.hoodStep(1);
        else if (e.key === 'ArrowLeft') self.hoodStep(-1);
      });
    } catch (x) {}
    try {
      setInterval(function () {
        var ch = false;
        [].slice
          .call(document.querySelectorAll('[aria-label="Festival map"] button[aria-label]'))
          .forEach(function (b) {
            var nm = (b.textContent || '').trim();
            if (!nm || !/^[A-Z]/.test(nm)) return;
            var w = Math.ceil(b.getBoundingClientRect().width);
            if (!w) return;
            var key = (window.innerWidth < 1200 ? 'p' : 'd') + nm;
            self._lw = self._lw || {};
            if (self._lw[key] !== w) {
              self._lw[key] = w;
              ch = true;
            }
          });
        if (ch && self.state.stack && /hoods|hood/.test((self.state.stack[self.state.stack.length - 1] || {}).r))
          self.setState({ mapTick: Date.now() });
      }, 700);
    } catch (e) {}
    // Touch devices: phone browsers block sign-in inside embedded players (30-second previews), so every Play opens the visitor's own app instead.
    try {
      document.addEventListener(
        'click',
        function (e) {
          if (!self.state.deskMore) return;
          var w = e.target && e.target.closest ? e.target.closest('[data-more-wrap]') : null;
          if (!w) self.setState({ deskMore: false });
        },
        true
      );
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && self.state.deskMore) self.setState({ deskMore: false });
      });
      document.addEventListener('mouseover', function (e) {
        if (!self.state.deskMore) return;
        var w = e.target && e.target.closest ? e.target.closest('[data-more-wrap]') : null;
        clearTimeout(self._moreT);
        if (!w)
          self._moreT = setTimeout(function () {
            if (self.state.deskMore) self.setState({ deskMore: false });
          }, 600);
      });
    } catch (e) {}
    try {
      self._noEmbed = (function () {
        try {
          if (window.top === window) return false;
          var pp = document.permissionsPolicy || document.featurePolicy;
          if (pp && pp.allowsFeature) return !pp.allowsFeature('encrypted-media');
          return false;
        } catch (x) {
          return true;
        }
      })();
    } catch (e) {}
    try {
      var appMode = function () {
        try {
          var ua = navigator.userAgent || '';
          return true;
        } catch (x) {
          return true;
        }
      };
      self._appMode = appMode();
      var unEmb = function (u) {
        u = u || '';
        var m;
        if ((m = u.match(/open\.spotify\.com\/embed\/(\w+)\/([\w]+)/)))
          return 'https://open.spotify.com/' + m[1] + '/' + m[2];
        if (/embed\.music\.apple\.com/.test(u)) return u.replace('embed.music.apple.com', 'music.apple.com');
        if ((m = u.match(/youtube\.com\/embed\/videoseries\?list=([\w-]+)/)))
          return 'https://music.youtube.com/playlist?list=' + m[1];
        if ((m = u.match(/youtube\.com\/embed\/([\w-]+)/))) return 'https://www.youtube.com/watch?v=' + m[1];
        if ((m = u.match(/embed\.tidal\.com\/playlists\/([\w-]+)/))) return 'https://tidal.com/browse/playlist/' + m[1];
        return u;
      };
      var ss0 = self.setState.bind(self);
      self.setState = function (u, cb) {
        if ((self._appMode || self._noEmbed) && u && typeof u === 'object' && u.lbSrc) {
          var src = unEmb(u.lbSrc);
          try {
            (
              window.__pkOpenMusic ||
              function (x) {
                window.open(x, '_blank', 'noopener');
              }
            )(src);
          } catch (x) {}
          u = Object.assign({}, u);
          delete u.lbSrc;
          delete u.lbH;
          delete u.lbWhat;
          u.lbOpen = false;
        }
        return ss0(u, cb);
      };
    } catch (e) {}
    // Carousels ([data-car]): step one card every N ms; pause on hover, focus or the Pause button; stop for good after a manual swipe; still under reduced motion.
    try {
      self._carP = self._carP || {};
      self._carU = {};
      self._carT = {};
      var carStep = function (el, dir) {
        var it = el.firstElementChild;
        if (!it) return;
        var w = it.getBoundingClientRect().width + 12,
          mx = el.scrollWidth - el.clientWidth,
          x = el.scrollLeft + dir * w;
        if (x > mx + 4) x = 0;
        if (x < -4) x = mx;
        el.scrollTo({ left: x, behavior: 'smooth' });
      };
      setInterval(function () {
        if (document.hidden) return;
        var rm = false;
        try {
          rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (x) {}
        [].slice.call(document.querySelectorAll('[data-car]')).forEach(function (el) {
          var id = el.id,
            ms = +el.getAttribute('data-car') || 6000,
            now = Date.now();
          if (!self._carT[id]) {
            self._carT[id] = now;
            return;
          }
          if (rm || self._carP[id] || self._carU[id]) return;
          try {
            if (el.matches(':hover') || el.contains(document.activeElement)) {
              self._carT[id] = now;
              return;
            }
          } catch (x) {}
          var r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > window.innerHeight) return;
          if (now - self._carT[id] < ms) return;
          self._carT[id] = now;
          carStep(el, 1);
        });
      }, 500);
      ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) {
        document.addEventListener(
          ev,
          function (e) {
            var el = e.target && e.target.closest ? e.target.closest('[data-car]') : null;
            if (el && (ev !== 'pointerdown' || e.pointerType !== 'mouse')) self._carU[el.id] = true;
          },
          { passive: true, capture: true }
        );
      });
      document.addEventListener(
        'click',
        function (e) {
          var b = e.target && e.target.closest ? e.target.closest('[data-car-btn]') : null;
          if (!b) return;
          var id = b.getAttribute('data-car-btn'),
            el = document.getElementById(id),
            act = b.getAttribute('data-act');
          if (!el) return;
          if (act === 'pause') {
            self._carP[id] = !self._carP[id];
            self.setState({ carTick: Date.now() });
          } else {
            self._carU[id] = true;
            carStep(el, act === 'prev' ? -1 : 1);
          }
        },
        true
      );
    } catch (e) {}
    // Every music link on the site plays in the one shared player when it can be embedded; anything else (Amazon, searches, follow links) opens as before.
    try {
      window.addEventListener(
        'click',
        function (e) {
          var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
          if (!a || !self._playUrl || self._appMode || self._noEmbed) return;
          if (a.closest('.pk-lsn')) return;
          var h = a.getAttribute('href') || '';
          if (!/open\.spotify\.com|music\.apple\.com|music\.youtube\.com\/playlist|tidal\.com/.test(h)) return;
          if (/\/(user|profile|profiles)\//.test(h)) return;
          var sv0 = self.state.svc || 'sp';
          if (/open\.spotify\.com\/artist\//.test(h) && sv0 !== 'sp') {
            var nm0 = ((a.getAttribute('aria-label') || a.textContent || '').match(
              /by (.+?)(?: on [A-Z][a-zA-Z ]+)?$/
            ) || [])[1];
            if (nm0) {
              var q0 = encodeURIComponent(nm0.trim());
              var su = {
                am: 'https://music.apple.com/us/search?term=' + q0,
                yt: 'https://music.youtube.com/search?q=' + q0,
                az: 'https://music.amazon.com/search/' + q0,
                td: 'https://listen.tidal.com/search?q=' + q0,
              }[sv0];
              if (su) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                try {
                  (
                    window.__pkOpenMusic ||
                    function (u) {
                      window.open(u, '_blank', 'noopener');
                    }
                  )(su);
                } catch (x) {}
                return;
              }
            }
          }
          var w = (a.textContent || '')
            .replace(/[▶︎▶♫↗]/g, '')
            .replace(/\s+on (Spotify|Apple Music|YouTube Music|YouTube|Tidal|Amazon Music)\s*$/i, '')
            .replace(/^\s*(Play|Hear|Listen to)\s+/i, '')
            .trim()
            .slice(0, 60);
          if (self._playUrl(h, w)) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
          }
        },
        true
      );
    } catch (e) {}
    setTimeout(function () {
      self.setState({ reelOK: true });
    }, 3500);
    // Player: once an embed is up and the listener has had time to press play, scrolling tucks the panel back into the icon (music keeps going).
    try {
      document.addEventListener(
        'scroll',
        function (e) {
          var t = e && e.target;
          var y = t && t.scrollTop != null ? t.scrollTop : window.scrollY || 0;
          if (t && t !== document && t.tagName !== 'MAIN') return;
          var bar = document.querySelector('[aria-label="Preview controls"]');
          if (!bar) return;
          var hide = y > 60;
          if (window.innerWidth <= 820 && (bar.style.display === 'none') !== hide)
            bar.style.display = hide ? 'none' : '';
        },
        { capture: true, passive: true }
      );
    } catch (e) {}
    try {
      var lbY = null,
        lbAcc = 0;
      document.addEventListener(
        'scroll',
        function (e) {
          var st0 = self.state;
          if (!st0.lbOpen || !st0.lbSrc) {
            lbY = null;
            lbAcc = 0;
            return;
          }
          if (self._lbAt && Date.now() - self._lbAt < 8000) return;
          var t = e && e.target;
          var y = t && t.scrollTop != null ? t.scrollTop : window.scrollY || 0;
          if (lbY === null) {
            lbY = y;
            return;
          }
          lbAcc += Math.abs(y - lbY);
          lbY = y;
          if (lbAcc > 90) {
            lbAcc = 0;
            lbY = null;
            self.setState({ lbOpen: false });
          }
        },
        true
      );
    } catch (e) {}
    try {
      var vN = Number(window.localStorage.getItem('pk-visits') || '0') || 0;
      self._visit = vN;
      window.localStorage.setItem('pk-visits', String(vN + 1));
      self._gpref = JSON.parse(window.localStorage.getItem('pk-gpref') || '[]');
      self._pfLast = JSON.parse(window.localStorage.getItem('pk-pf-last') || '[]');
    } catch (e) {
      self._visit = 0;
      self._gpref = [];
      self._pfLast = [];
    }
    try {
      document.addEventListener(
        'keydown',
        function (e) {
          var s = self.state || {};
          if (e.key === 'Escape') {
            if (s.pyOpen || s.lyOpen) {
              self.setState({ pyOpen: false, lyOpen: false });
              e.preventDefault();
              return;
            }
            if (s.pfSheet) {
              self.setState({ pfSheet: false });
              e.preventDefault();
              return;
            }
            if (s.tallyOpen) {
              self.setState({ tallyOpen: false });
              e.preventDefault();
              return;
            }
            if (s.lbOpen && !s.lfO && !s.amenMore && !s.cardOpen && !s.ss) {
              self.setState({ lbOpen: false });
              e.preventDefault();
              return;
            }
            if (s.lfO) {
              self.setState({ lfO: false });
              e.preventDefault();
              setTimeout(function () {
                try {
                  var b = document.querySelector('button[aria-haspopup=dialog]') || self._lfOpener;
                  if (b) b.focus();
                } catch (x) {}
              }, 30);
              return;
            }
            if (s.amenMore) {
              self.setState({ amenMore: false });
              return;
            }
            if (s.shareOpen) {
              self.setState({ shareOpen: false });
              return;
            }
            if (s.ssMusic) {
              self.setState({ ssMusic: false });
              e.stopImmediatePropagation();
              return;
            }
          }
          if (e.key === 'Tab') {
            var dl = [].slice.call(document.querySelectorAll('[role=dialog][aria-modal=true]')).filter(function (x) {
              return x.offsetParent !== null || x.getClientRects().length;
            });
            var dlg = dl[dl.length - 1];
            if (!dlg) return;
            var f = [].slice
              .call(dlg.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
              .filter(function (x) {
                return !x.disabled && x.getClientRects().length;
              });
            if (!f.length) return;
            var first = f[0],
              last = f[f.length - 1];
            if (!dlg.contains(document.activeElement)) {
              first.focus();
              e.preventDefault();
              return;
            }
            if (e.shiftKey && document.activeElement === first) {
              last.focus();
              e.preventDefault();
            } else if (!e.shiftKey && document.activeElement === last) {
              first.focus();
              e.preventDefault();
            }
          }
        },
        true
      );
    } catch (e) {}
    try {
      window.localStorage.setItem('pk-look-v2', 'poster');
    } catch (e) {}
    try {
      if (window.localStorage.getItem('pk-music-used')) self.setState({ musicUsed: true });
    } catch (e) {}
    try {
      document.addEventListener(
        'click',
        function (e) {
          if (e.isTrusted && Date.now() - (self._navT || 0) < 350) {
            var tg = e.target;
            if (tg && tg.closest && tg.closest('.pk-star,.pk-ah-star,nav[aria-label="App"],header nav')) return;
            /* tab and nav taps are never swallowed by the after-navigation shield (map test r2 #5) */ e.stopPropagation();
            e.preventDefault();
          }
        },
        true
      );
    } catch (e) {}
    try {
      var sv0 = window.localStorage.getItem('pk-svc');
      if (sv0) self.setState({ svc: sv0 });
    } catch (e) {}
    window.__pkSetSvc = function (x) {
      try {
        window.localStorage.setItem('pk-svc', x);
      } catch (e) {}
      self.setState({ svc: x });
    };
    try {
      var dv = JSON.parse(localStorage.getItem('pk-disc-2027') || 'null');
      if (dv) self.setState({ disc: dv });
    } catch (e) {}
    try {
      var sv = JSON.parse(localStorage.getItem('pk-share-2027') || 'null');
      if (sv) self.setState({ top3: sv.top3 || [], myYears: sv.myYears || [] });
    } catch (e) {}
    try {
      var ps = JSON.parse(localStorage.getItem('pk-pstars-2027') || 'null');
      if (ps && ps.length) self.setState({ pstars: ps });
    } catch (e) {}
    try {
      var qy = new URLSearchParams(window.location.search || '').get('y');
      if (qy && /^(19|20)\d\d/.test(qy)) self.setState({ pastY: qy.slice(0, 9), stack: [{ r: 'past' }] });
    } catch (e) {}
    try {
      var hs = decodeURIComponent(window.location.hash || '');
      var m3 = hs.match(/top3=([^&]+)/),
        my = hs.match(/yrs=([\d,]+)/),
        mw = hs.match(/who=([^&]+)/);
      if (m3 || my)
        self.setState({
          incoming: {
            top3: m3
              ? m3[1]
                  .split(';')
                  .map(function (x) {
                    return x.split('|');
                  })
                  .filter(function (x) {
                    return x[0];
                  })
                  .slice(0, 5)
              : null,
            yrs: my ? my[1].split(',').filter(Boolean) : null,
            who: mw ? mw[1].slice(0, 30) : '',
          },
          shType: m3 ? 'top3' : 'years',
          stack: [{ r: 'mine' }],
        });
    } catch (e) {}
    try {
      var hm = (window.location.hash || '').match(/picks=([\w,-]+)/),
        hw = decodeURIComponent(window.location.hash || '').match(/[&#]who=([^&]+)/);
      if (hm) {
        self.setState({
          friendPicks: hm[1].split(',').filter(Boolean),
          friendWho: hw ? hw[1].slice(0, 30) : '',
          stack: [{ r: /[&#]on=grid/.test(window.location.hash || '') ? 'schedule' : 'mine' }],
        });
      }
    } catch (e) {}
    try {
      var hh = decodeURIComponent(window.location.hash || ''),
        ma = hh.match(/[#&](at|meet)=([a-z0-9-]+)/),
        mt = hh.match(/[&]t=(\d{4})/),
        mwh = hh.match(/[&]who=([^&]+)/);
      if (ma && mt)
        self.setState({
          meetIn: { kind: ma[1], h: ma[2], t: mt[1], who: mwh ? mwh[1].slice(0, 30) : '' },
          mapHood: ma[2],
          stack: [{ r: 'home' }],
        });
      var msv = JSON.parse(window.localStorage.getItem('pk-meets') || 'null');
      if (msv) self.setState({ meets: msv });
    } catch (e) {}
    try {
      var fsv = JSON.parse(window.localStorage.getItem('pk-friends') || 'null');
      if (fsv) self.setState({ friends: fsv });
      var mn = window.localStorage.getItem('pk-myname');
      if (mn) self.setState({ myName: mn });
    } catch (e) {}
    try {
      var ancQ = 'h1,h2,h3,section,article,figure,.pk-st-p,.pk-pf',
        ancT = null;
      var ancKey = function (e) {
        return (
          e.tagName +
          '|' +
          (e.className && e.className.baseVal === undefined ? String(e.className).slice(0, 40) : '') +
          '|' +
          String(e.textContent || '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 48)
        );
      };
      var ancTake = function () {
        try {
          var host = self.scrollEl(),
            root = host || document.body,
            top = host ? host.getBoundingClientRect().top : 0,
            best = null,
            list = root.querySelectorAll(ancQ);
          for (var i = 0; i < list.length; i++) {
            var r = list[i].getBoundingClientRect();
            if (r.height > 4 && r.bottom > top + 8) {
              best = {
                k: ancKey(list[i]),
                off: r.top - top,
                n: i,
                y: self.getY(),
                h: (host || document.documentElement).scrollHeight,
              };
              break;
            }
          }
          if (best && !(self._ancFz && Date.now() - self._ancFz < 3000)) {
            best.t = Date.now();
            self._ancH = (self._ancH || []).concat([best]).slice(-4);
            self._anc = best;
          }
        } catch (e) {}
      };
      var ancSched = function () {
        clearTimeout(ancT);
        ancT = setTimeout(ancTake, 120);
      };
      document.addEventListener('scroll', ancSched, true);
      setTimeout(ancTake, 600);
      var fz = function () {
        if (self._ancFz && Date.now() - self._ancFz < 3000) return;
        self._ancFz = Date.now();
        var H = self._ancH || [],
          pick = null;
        for (var i = H.length - 1; i >= 0; i--) {
          if (Date.now() - H[i].t > 350) {
            pick = H[i];
            break;
          }
        }
        if (pick) self._anc = pick;
      };
      window.addEventListener('resize', fz, true);
      window.addEventListener('orientationchange', fz, true);
      self._ancRestore = function () {
        try {
          var A = self._anc;
          if (!A) return;
          var tries = 0,
            go = function () {
              try {
                var host = self.scrollEl(),
                  root = host || document.body,
                  top = host ? host.getBoundingClientRect().top : 0,
                  list = root.querySelectorAll(ancQ),
                  hit = null;
                for (var i = 0; i < list.length; i++) {
                  if (ancKey(list[i]) === A.k) {
                    hit = list[i];
                    break;
                  }
                }
                if (hit) {
                  var r = hit.getBoundingClientRect();
                  self.toTop(Math.max(0, self.getY() + (r.top - top) - A.off));
                } else if (A.h) {
                  self.toTop(Math.round((A.y / A.h) * (host || document.documentElement).scrollHeight));
                }
              } catch (e) {}
              if (++tries < 4) setTimeout(go, 220);
              else ancTake();
            };
          go();
        } catch (e) {}
      };
    } catch (e) {}
    try {
      var rt = null;
      window.addEventListener('resize', function () {
        clearTimeout(rt);
        rt = setTimeout(function () {
          if (Math.abs((self.state.vw || 0) - window.innerWidth) > 40) {
            self.setState({ vw: window.innerWidth });
            setTimeout(function () {
              if (self._ancRestore) self._ancRestore();
            }, 60);
          }
        }, 150);
      });
    } catch (e) {}
    try {
      if (!window.__pkArrows && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        window.__pkArrows = true;
        (function () {
          var cur = null,
            mk = function (dir) {
              var b = document.createElement('button');
              b.type = 'button';
              b.className = 'pk-arw';
              b.setAttribute('aria-label', dir < 0 ? 'Scroll left' : 'Scroll right');
              b.textContent = dir < 0 ? '‹' : '›';
              b.addEventListener('click', function () {
                if (cur) cur.scrollBy({ left: dir * Math.max(200, cur.clientWidth * 0.8), behavior: 'smooth' });
              });
              document.body.appendChild(b);
              return b;
            };
          var L = mk(-1),
            R = mk(1);
          var place = function () {
            if (!cur || !document.body.contains(cur)) {
              L.style.display = R.style.display = 'none';
              return;
            }
            var r = cur.getBoundingClientRect(),
              mid = r.top + Math.min(r.height, 240) / 2,
              can = cur.scrollWidth > cur.clientWidth + 4;
            L.style.top = R.style.top = mid + 'px';
            L.style.left = r.left + 8 + 'px';
            R.style.left = r.right - 52 + 'px';
            L.style.display = can && cur.scrollLeft > 4 ? 'flex' : 'none';
            R.style.display = can && cur.scrollLeft + cur.clientWidth < cur.scrollWidth - 4 ? 'flex' : 'none';
          };
          document.addEventListener('mouseover', function (e) {
            if (e.target.closest && e.target.closest('.pk-arw')) return;
            var el = e.target.closest ? e.target.closest('[style*="overflow-x: auto"]') : null;
            if (el !== cur) {
              cur = el;
              place();
            }
          });
          document.addEventListener(
            'scroll',
            function () {
              place();
            },
            true
          );
          window.addEventListener('resize', place);
        })();
      }
    } catch (e) {}
    try {
      window.addEventListener('storage', function (e) {
        if (e.key === (window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026')) {
          try {
            self.setState({ stars: JSON.parse(e.newValue || '{}') });
          } catch (x) {}
        }
      });
    } catch (e) {}
    /* Site Build Dec 6 (Zale: "the app sometimes just turns blank"): the site data used to load once with no error handling, so a slow or
       failed request left an empty screen forever. Now: a quiet loading card after 1.2 s, and on any failure (offline, server error, bad
       file) a "Couldn't load" card that retries by itself (2, 4, 8 ... 30 s, and the moment the phone is back online) with a Try again button.
       The card lives outside #root (window.__pkBoot), so the app's own render never has to know about it. */
    var boot = (window.__pkBoot = (function () {
      var el = null,
        tm = null;
      function card(msg, btn) {
        if (!el) {
          el = document.createElement('div');
          el.id = 'pk-boot';
          el.setAttribute('role', 'status');
          el.setAttribute('aria-live', 'polite');
          el.style.cssText =
            'position:fixed;inset:0;z-index:400;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;background:#2B2628;color:#F2EDE3;font:500 17px/1.4 "Bricolage Grotesque",system-ui,sans-serif;text-align:center';
          document.body.appendChild(el);
        }
        el.innerHTML =
          '<img src="logo27-gold-h2.webp" alt="Pickathon" width="150" style="height:auto"><p style="margin:0;max-width:320px"></p>';
        el.querySelector('p').textContent = msg;
        if (btn) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'pk-cta sec';
          b.textContent = btn;
          b.style.cssText =
            'min-height:50px;padding:0 22px;border-radius:6px;border:1px solid #F2EDE3;background:transparent;color:#F2EDE3;font:800 14px system-ui,sans-serif;text-transform:uppercase;cursor:pointer';
          b.onclick = function () {
            load(0, true);
          };
          el.appendChild(b);
        }
      }
      return {
        slow: function () {
          if (document.getElementById('pk-splash')) return;
          /* the loading screen (block 0001) already shows */ tm = setTimeout(function () {
            card('Loading Pickathon…');
          }, 1200);
        },
        fail: function (n) {
          clearTimeout(tm);
          if (window.__pkSplashOff) window.__pkSplashOff(true);
          card(
            navigator.onLine === false
              ? 'You’re offline. Pickathon will load when you’re back online.'
              : 'Couldn’t load Pickathon. Trying again…',
            'Try again'
          );
        },
        done: function () {
          clearTimeout(tm);
          if (el) {
            el.remove();
            el = null;
          }
        },
      };
    })());
    var tries = 0,
      retryT = null;
    function getData(url) {
      /* one data file; on phones, listed photos are swapped for their phone copies (block 0705) */
      return fetch(url).then(function (r) {
        if (!r.ok) throw new Error('data ' + r.status);
        var F = window.__pkPF;
        if (!F) return r.json();
        return r.text().then(function (t) {
          return JSON.parse(
            t.replace(/"(i\/[^"]+?\.jpe?g)"/g, function (m, u) {
              return F[u] ? '"' + F[u] + '"' : m;
            })
          );
        });
      });
    }
    function load(n, now) {
      clearTimeout(retryT);
      if (!n) boot.slow();
      /* Speed, refactor stage one (Site Build, Dec 7): the site data comes in two files (tools/data_runtime.py). data.rt.json has what Home
         draws; data.rt2.json (stories, the full video list, the archive table) comes right after Home has drawn. A visit that starts on any
         other page waits for both before its first draw, so no page ever draws without its data. */
      /* Merge data.rt2.json into the data: a NEW data object (so caches keyed on it rebuild), and the long artist bios
         (artistBios, artist key -> bf paragraphs) folded back into new artist objects. Shape after the merge = data.json. */
      var pkMore = function (D, d2) {
        var o = Object.assign({}, D, d2),
          B = o.artistBios;
        delete o.artistBios;
        if (o.pastYears) {
          o.past = Object.assign({}, o.past, { years: o.pastYears });
          delete o.pastYears;
        }
        if (B && o.artists) {
          var A = {};
          Object.keys(o.artists).forEach(function (k) {
            A[k] = B[k] ? Object.assign({}, o.artists[k], { bf: B[k] }) : o.artists[k];
          });
          o.artists = A;
        }
        return o;
      };
      var onHome = !/^#\/?[^\/?#]/.test(location.hash || '');
      var core = getData('data.rt.json' /*PK_DATA*/),
        more = onHome ? null : getData('data.rt2.json');
      Promise.all([core, more])
        .then(function (r) {
          var d = r[0];
          if (!d || typeof d !== 'object') throw new Error('data empty');
          if (r[1]) d = pkMore(d, r[1]);
          else {
            var LZ = d._later || { stories: 'a', videos: 'a', archCT: 'a' };
            Object.keys(LZ).forEach(function (k) {
              if (!(k in d)) d[k] = LZ[k] === 'a' ? [] : {};
            });
          }
          /* empty until data.rt2.json arrives (shapes as in data.json; tools/data_runtime.py lists them in _later) */ if (
            window.__pkLoad
          )
            window.__pkLoad(80);
          boot.done();
          got(d);
          if (window.__pkSplashOff) window.__pkSplashOff();
          if (!r[1])
            (function () {
              var asked = 0,
                more2 = function () {
                  if (asked) return;
                  asked = 1;
                  getData('data.rt2.json')
                    .then(function (d2) {
                      var D = self.state.data;
                      if (!D || !d2) return;
                      /* a new data object, so every cache keyed on the data (archive pool, Home's cards, video index) rebuilds with the late keys */ self.setState(
                        { data: pkMore(D, d2), dataMore: true }
                      );
                    })
                    .catch(function (e) {
                      if (window.console) console.error('pk-data-2', e);
                    });
                };
              /* Dec 8 (build 5656): the second file waits until the page has finished loading, so its 300 KB never competes with the rest of the page on a slow phone; a tap to another page first asks for it at once */ if (
                document.readyState === 'complete'
              )
                setTimeout(more2, 0);
              else
                window.addEventListener('load', function () {
                  setTimeout(more2, 0);
                });
              window.addEventListener('hashchange', function () {
                if (/^#\/?[^\/?#]/.test(location.hash || '')) more2();
              });
            })();
        })
        .catch(function (e) {
          if (window.console) console.error('pk-data', e);
          tries++;
          boot.fail(tries);
          retryT = setTimeout(
            function () {
              load(tries);
            },
            Math.min(30000, 2000 * Math.pow(2, Math.min(tries - 1, 4)))
          );
        });
    }
    window.addEventListener('online', function () {
      if (!self.state.data) load(tries, true);
    });
    load(0);
    function got(d) {
      var upd = { data: d };
      if (false) {
        var seed = [
          ['widowspeak', '2026-08-01'],
          ['sa-roc', '2026-08-01'],
          ['dylan-earl', '2026-08-01'],
          ['el-khat', '2026-08-01'],
          ['marcos-valle', '2026-08-01'],
          ['steve-earle', '2026-08-01'],
          ['shakey-graves-2', '2026-08-01'],
          ['mary-halvorson', '2026-07-31'],
          ['clinton-fearon', '2026-07-31'],
          ['the-travelin-mccourys', '2026-08-02'],
        ];
        var st = {};
        d.sets.forEach(function (s) {
          seed.forEach(function (p) {
            if (s.a === p[0] && s.d === p[1]) st[s.id] = true;
          });
        });
        upd.stars = st;
        upd.seeded = true;
      }
      self.setState(upd);
      try {
        window.__pkApp = self;
        if (window.pkRoute && !window.pkRoute.boot(self, d)) window.pkRoute.sync(self);
      } catch (e) {} // C1: a link or a reload lands on its page
    }
  }
  scrollEl() {
    try {
      return document.getElementById(this.props.phone ? 'pk-scroll-phone' : 'pk-scroll-desk');
    } catch (e) {
      return null;
    }
  }
  getY() {
    try {
      if (this.props.phone) {
        var el = this.scrollEl();
        return el ? el.scrollTop : 0;
      }
      return window.scrollY || (document.scrollingElement ? document.scrollingElement.scrollTop : 0) || 0;
    } catch (e) {
      return 0;
    }
  }
  toTop(y) {
    var self = this,
      phone = !!this.props.phone,
      target = y || 0;
    var run = function () {
      try {
        var el = self.scrollEl();
        if (phone) {
          if (el) el.scrollTop = target;
          return;
        }
        var n = el ? el.parentElement : null;
        while (n) {
          if (n.scrollTop && n.scrollTop !== target) n.scrollTop = target;
          n = n.parentElement;
        }
        if (document.scrollingElement) document.scrollingElement.scrollTop = target;
        window.scrollTo(0, target);
        if (!target) {
          try {
            var rt = document.getElementById('root');
            if (rt && rt.getBoundingClientRect().top < 0) rt.scrollIntoView({ block: 'start' });
          } catch (e2) {}
        }
      } catch (e) {}
    };
    run();
    try {
      window.requestAnimationFrame(run);
      window.setTimeout(run, 60);
    } catch (e) {}
    // Late layout (lazy shelf images, injected cards) can shift the page after the first restore: retry a little longer, unless the visitor has already touched or scrolled.
    if (target > 0) {
      try {
        var moved = false,
          mv = function () {
            moved = true;
          };
        ['touchstart', 'wheel', 'keydown'].forEach(function (k) {
          window.addEventListener(k, mv, { once: true, passive: true, capture: true });
        });
        [160, 320, 600, 900].forEach(function (ms) {
          window.setTimeout(function () {
            if (!moved) run();
          }, ms);
        });
      } catch (e3) {}
    }
  }
  go(r, extra, replace, noHist) {
    this._navT = Date.now();
    if (r === 'page' && extra && window.pkTripRedirect && extra.p in window.pkTripRedirect) {
      var rdP = window.pkTripRedirect[extra.p].split(':');
      if (rdP[0] === 'tickets') {
        r = 'tickets';
        extra = undefined;
      } else {
        r = 'info';
        extra = rdP[0] ? (rdP[1] ? { step: rdP[0], c: rdP[1] } : { step: rdP[0] }) : undefined;
      }
    } // Plan your trip in time order: old info pages open their step
    if (r === 'lineup' && extra && extra.arch) {
      this.state.luArch = true;
      this.state.luYear = extra.arch;
      this.state.lineup = 'music';
      extra = Object.assign({}, extra, { keepArch: true });
    } // C1: #/archive/<group> lands on the archive
    // Why Pickathon is retired (home_flow.md "Off Home"; Zale, Nov 9): its route lands on Home at the bands
    if (r === 'why') {
      r = 'home';
      extra = undefined;
      setTimeout(function () {
        try {
          var b = document.getElementById('pk-nh-bands');
          if (b) b.scrollIntoView({ block: 'start' });
        } catch (e) {}
      }, 450);
    }
    if (r !== 'why') {
      this.state.whyLu = false;
    }
    /* Home + Tickets merge (Zale Nov 28): every Get tickets lands on Home step 3 (the day picker) for a visitor with no order in progress.
       Stays on Tickets: a started order, Next on step 3 (window.__pkTixKeep), the expert deep links #/tickets/<x>, and a passed extra. */
    if (r === 'tickets' && extra && extra.step) {
      /* Dec 5: one address per ticket page. Old names map onto the five steps; an empty order starts at the days, except Travel and Extras, which info-seekers can read first */
      var TSM = {
          days: 'days',
          passes: 'days',
          who: 'who',
          travel: 'travel',
          camping: 'travel',
          parking: 'travel',
          extras: 'extras',
          meals: 'extras',
          addons: 'extras',
          plan: 'plan',
          order: 'plan',
        },
        tst = TSM[extra.step] || 'days';
      try {
        var tor = JSON.parse(window.localStorage.getItem('pk27order') || 'null');
        if ((tst === 'who' || tst === 'plan') && !(tor && tor.pass)) tst = 'days';
      } catch (e) {}
      if (tst !== extra.step) extra = Object.assign({}, extra, { step: tst });
    }
    if (
      r === 'tickets' &&
      !(extra && extra.step) &&
      (!extra || this._routing || !Object.keys(extra).length) &&
      !window.__pkTixKeep &&
      (this.state.season || 'off') !== 'fest'
    ) {
      /* a named step (#/tickets/who) is a real page (Dec 5) */
      var ord0 = '';
      try {
        ord0 = window.localStorage.getItem('pk27order') || '';
      } catch (e) {}
      r = 'home';
      window.__pkWantStep3 = Date.now(); /* a started order is picked up by step 3's Welcome back */
    }

    if (r === 'why' || r === 'home' || r === 'map') this._seed = 0;
    if (r !== 'lineup') {
      this._pickLead = null;
      if (r !== 'home') this._featLead = null;
    }
    if (r === 'hoods') {
      try {
        sessionStorage.removeItem('pkmap.view');
        sessionStorage.removeItem('pkmap.frame');
      } catch (e) {}
    }
    if (r === 'map') r = 'home';
    if (r === 'past') {
      if (extra && extra.y) this.state.pastY = String(extra.y);
    } else if (r === 'lineup' && !(extra && extra.keepArch)) {
      if ((this.state.season || 'off') === 'off') {
        this.state.luArch = false;
        this.state.luYear = '';
      } else {
        this.state.luArch = false;
        this.state.luYear = '';
      }
    }
    // The Time Machine (time_machine.md; Zale, Nov 8-9): the year follows the visitor's taps across the year, artist and neighborhood pages
    var tmPrev = this.state.tmY || '';
    try {
      window.__pkApp = this;
      var tY = extra && /^\d{4}$/.test(String(extra.y || '')) ? String(extra.y) : '';
      if (tY && +tY >= 2027) tY = '';
      if (r === 'past')
        this.state.tmY =
          extra && extra.y && /^\d{4}$/.test(String(extra.y))
            ? String(extra.y)
            : /^\d{4}$/.test(String(this.state.pastY || ''))
              ? String(this.state.pastY)
              : '';
      else if (r === 'act') {
        if (tY) this.state.tmY = tY;
        else if (extra && extra.tm0) this.state.tmY = '';
      } /* neighborhoods never set the year (design_neighborhoods-40) */
      else if (r === 'mine' && tY)
        this.state.tmY = tY; /* Round 3.5: My Pickathon keeps its year (#/2019/mine) and the year bar */
      else if (['home', 'tickets', 'lineup', 'schedule', 'mine', 'plan', 'trip'].indexOf(r) >= 0) this.state.tmY = '';
      window.__pkTM = { y: this.state.tmY || '', r: r, ex: extra || {} };
    } catch (e) {}
    if (r === 'mine' && extra && /^\d{4}$/.test(String(extra.y || ''))) {
      this.state.shType = 'disc';
      this.state.dy = String(extra.y);
      var tries = 0,
        toHub = function () {
          var h = document.getElementById('pk-share-hub');
          if (h) h.scrollIntoView({ block: 'start' });
          else if (++tries < 15) setTimeout(toHub, 120);
        };
      setTimeout(toHub, 200);
    } // B8: My Pickathon in a year opens that year's discoveries
    if (r === 'hood') {
      this.state.hoodBMore = false;
      this.state.hoodYear = '';
      this.state.hoodSets = false;
      this.state.hscY = '';
      this.state.hoodMore = false;
    }
    var stack = this.state.stack.slice(),
      y = this.getY();
    stack[stack.length - 1] = Object.assign({}, stack[stack.length - 1], { sy: y, tm: tmPrev });
    var entry = Object.assign({ r: r }, extra || {});
    // C1 (Round 3): each entry carries what its web address needs (the year page's year, the archive group, the Time Machine year)
    if (r === 'past') entry.y = String(this.state.pastY || entry.y || '');
    if (r === 'lineup') {
      delete entry.arch;
      if (this.state.luArch) entry.arch = /^(disc|leg|deep)$/.test(this.state.luYear || '') ? this.state.luYear : 'all';
    }
    if (r === 'act') entry._tm = this.state.tmY || '';
    if (replace) stack[stack.length - 1] = entry;
    else stack.push(entry);
    var upd = { stack: stack, menu: false };
    if (!noHist && window.pkRoute) window.pkRoute.push(this, stack, replace);
    if (r === 'stories' && !replace) {
      upd.q = '';
      upd.sType = 'all';
      upd.sYear = 'all';
    }
    if (r === 'search') upd.gq = '';
    this.setState(upd);
    this.toTop(0);
    this.announce();
    if (!noHist && !window.pkRoute) {
      try {
        var hs = { pk: stack.length };
        if (replace) history.replaceState(hs, '');
        else history.pushState(hs, '');
      } catch (e) {}
    } // browser Back walks the app's own stack (design_studio-51); with pk-route the address goes in before the render
  }
  hoodStep(dir) {
    var top = this.state.stack[this.state.stack.length - 1],
      ORD = [
        'willowcamp',
        'welcomelot',
        'southcamp',
        'curation',
        'farmhouse',
        'orchard',
        'courtyard',
        'lucky',
        'galaxy',
        'paddock',
        'windmill',
        'grove',
        'market',
        'cherryhill',
        'coyote',
        'refuge',
        'quailtrail',
        'woods',
        'lushcamp',
        'wildcamp',
      ];
    if (!top || top.r !== 'hood') return;
    var i = ORD.indexOf(top.h);
    if (i < 0) return;
    var nx = ORD[(i + dir + ORD.length) % ORD.length];
    try {
      sessionStorage.setItem('pkmap.focus', nx);
      sessionStorage.setItem('pkmap.force', '1');
    } catch (e) {}
    this.go('hood', { h: nx }, true);
    try {
      requestAnimationFrame(function () {
        var m =
          document.getElementById('pk-scroll-phone') || document.getElementById('pk-scroll-desk') || document.body;
        if (m && m.animate)
          m.animate(
            [
              { opacity: 0, transform: 'translateX(' + (dir > 0 ? 36 : -36) + 'px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 260, easing: 'ease-out' }
          );
      });
    } catch (e) {}
  }
  announce() {
    var self = this;
    setTimeout(function () {
      try {
        var h = document.querySelector('#root h1, main h1');
        var t = h ? (h.textContent || '').trim() : '';
        document.title = (t ? t.slice(0, 60) + ' · ' : '') + 'Pickathon';
        if (h) {
          if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
          h.focus({ preventScroll: true });
        }
      } catch (e) {}
    }, 80);
  }
  back(fromPop) {
    this._navT = Date.now();
    try {
      if (!fromPop && history.state && history.state.pk > 1) {
        this._skipPop = 1;
        history.back();
      }
    } catch (e) {}
    var s = this.state.stack.slice(0, -1);
    if (!s.length) {
      var e0 = this.state.stack[this.state.stack.length - 1] || {},
        ey = String(e0.y || e0._tm || this.state.tmY || '').slice(
          0,
          4
        ); /* Round 3.5: a page opened from a shared link has a header ‹ that goes up one level */
      s = [
        e0.r === 'act'
          ? /^\d{4}$/.test(ey) && +ey < 2027
            ? { r: 'past', y: ey, tm: ey }
            : { r: 'lineup' }
          : e0.r === 'artist' || e0.r === 'past'
            ? { r: 'lineup' }
            : e0.r === 'hood'
              ? { r: 'hoods' }
              : e0.r === 'mine' && e0.y
                ? { r: 'mine' }
                : e0.r === 'story'
                  ? { r: 'stories' }
                  : { r: 'home' },
      ];
    }
    var y = s[s.length - 1].sy || 0;
    var pe = s[s.length - 1],
      tm = pe.tm || '';
    this.state.tmY = tm;
    if (pe.r === 'past' && pe.y) this.state.pastY = pe.y;
    if (pe.r === 'lineup') {
      this.state.luArch = !!pe.arch;
      this.state.luYear = pe.arch || '';
    }
    /* C1: Back lands on the same year page and archive group */ if (pe.r === 'hood') this.state.hoodYear = '';
    try {
      window.__pkTM = { y: tm, r: pe.r, ex: pe };
    } catch (e) {}
    if (!fromPop && window.pkRoute && !this._skipPop) window.pkRoute.push(this, s, true);
    this.setState({ stack: s });
    this.toTop(y);
    this.announce();
    try {
      var wb = window.__pkWallBack;
      if (wb && s.length === wb.n && s[s.length - 1].r === wb.r) {
        window.__pkWallBack = null;
        window.__pkWallUse = true;
        setTimeout(function () {
          try {
            if (window.pkYearWall && !window.pkYearWall.isOpen()) window.pkYearWall.open();
          } catch (e) {}
        }, 380);
      }
    } catch (e) {}
  }
  reset(r) {
    if (r === 'tickets' && !window.__pkTixKeep && (this.state.season || 'off') !== 'fest') {
      var ord1 = '';
      try {
        ord1 = window.localStorage.getItem('pk27order') || '';
      } catch (e) {}
      r = 'home';
      window.__pkWantStep3 = Date.now();
    } /* Home + Tickets merge (Nov 28): the Tickets tab lands on Home step 3 until an order is started */
    try {
      window.__pkApp = this;
      if (r !== 'past') {
        this.state.tmY = '';
        window.__pkTM = { y: '', r: r, ex: {} };
      }
    } catch (e) {}
    /* Nov 25 (Zale): a tab tap sets the page context too, or the header year picker never appeared after tapping Lineup */ if (
      r !== 'why'
    ) {
      this.state.whyLu = false;
    }
    if (r === 'why' || r === 'home' || r === 'map') this._seed = 0;
    try {
      sessionStorage.removeItem('pkmap.view');
      sessionStorage.removeItem('pkmap.focus');
      sessionStorage.removeItem('pkmap.frame');
    } catch (e) {}
    if (r === 'past') {
    } else if (r === 'lineup') {
      this.state.luArch = false;
      this.state.luYear = '';
    }
    var upd = { stack: [{ r: r }], menu: false };
    if (r === 'lineup') upd.genre = '';
    if (window.pkRoute) window.pkRoute.push(this, upd.stack, false);
    /* C1: a tab is a page with its own address */ if (r === 'stories') {
      upd.q = '';
      upd.sType = 'all';
      upd.sYear = 'all';
    }
    if (r === 'search') upd.gq = '';
    this.setState(upd);
    this.toTop(0);
    this.announce();
  }
  geoFix(lat, lon, acc, label) {
    var G = {
      x: [11611.81532332261, 462.9174741056556, 1401385.7107008402],
      y: [203.07351227143127, -12880.842630820463, 610258.8797750177],
    };
    var x = G.x[0] * lon + G.x[1] * lat + G.x[2],
      y = G.y[0] * lon + G.y[1] * lat + G.y[2];
    var inside = x > 12 && x < 74 && y > 3 && y < 97 && !(x > 53 && y > 89.5);
    if (inside) {
      this.setState({
        me: { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, acc: acc || 15, demo: label || '' },
        geoMsg: '',
        geoFar: false,
        mapView: 'venue',
        meFocus: true,
      });
    } else {
      var R = 6371,
        dLat = ((lat - 45.43936) * Math.PI) / 180,
        dLon = ((lon + 122.49383) * Math.PI) / 180,
        a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos((lat * Math.PI) / 180) *
            Math.cos((45.43936 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
      var km = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      this.setState({
        me: null,
        geoMsg:
          'You’re about ' +
          (km * 0.621).toFixed(1) +
          ' miles from the farm' +
          (label ? ' (demo: ' + label + ')' : '') +
          '. Your dot appears once you’re on site.',
        geoFar: true,
      });
    }
  }
  findMe() {
    var self = this;
    try {
      if (!navigator.geolocation) throw new Error('none');
      self.setState({ geoMsg: 'Finding you…' });
      navigator.geolocation.getCurrentPosition(
        function (p) {
          self.geoFix(p.coords.latitude, p.coords.longitude, p.coords.accuracy, '');
        },
        function () {
          self.setState({ geoMsg: 'Location isn’t available in this preview. Try a demo spot.', geoDemo: true });
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
      );
    } catch (e) {
      self.setState({ geoMsg: 'Location isn’t available in this preview. Try a demo spot.', geoDemo: true });
    }
  }
  toggle(id) {
    var s = {};
    try {
      s =
        JSON.parse(window.localStorage.getItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026') || 'null') ||
        Object.assign({}, this.state.stars || {});
    } catch (e) {
      s = Object.assign({}, this.state.stars || {});
    }
    if (s[id]) delete s[id];
    else s[id] = true;
    try {
      window.localStorage.setItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026', JSON.stringify(s));
    } catch (e) {}
    this.setState({ stars: s });
  }
  wasThere(nm, ys, line, img) {
    var self = this,
      Y = (ys || []).map(String),
      yl = Y.length > 2 ? Y[0] + '–' + Y[Y.length - 1] : Y.join(' and ');
    var l2 = String(line || '')
      .replace(/^(Played|First played) (Pickathon )?(in )?\d{4}[^;.]*[;.]\s*/i, '')
      .split(/\. |; /)[0]
      .replace(/^(a year later|then|now|today),?\s*/i, '')
      .trim();
    if (l2) l2 = l2.charAt(0).toUpperCase() + l2.slice(1);
    self.shareCard({
      kind: 'year',
      eyebrow: 'I WAS THERE',
      title: [nm, 'Pickathon ' + yl],
      list: [],
      blurb: l2 ? l2.replace(/\.?$/, '.') : '',
      more: '',
      imgs: img ? [img] : [],
      hook: 'Who did you see first?',
      text: 'I saw ' + nm + ' at Pickathon ' + yl + '.' + (l2 ? ' ' + l2 + '.' : ''),
    });
  }
  shareCard(spec) {
    var self = this;
    var W = 1080,
      H = 1920,
      c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var g = c.getContext('2d');
    var F = function (w, px) {
      return w + ' ' + px + 'px "Bricolage Grotesque", "Work Sans", Inter, sans-serif';
    };
    var lines2 = function (t, w, px, min, wt) {
      g.font = F(wt || 800, px);
      if (g.measureText(t).width <= w) return [px, [t]];
      while (px > min) {
        px -= 2;
        g.font = F(wt || 800, px);
        if (g.measureText(t).width <= w) return [px, [t]];
      }
      var words = t.split(' '),
        a = '',
        out = [];
      words.forEach(function (wd) {
        var tr = a ? a + ' ' + wd : wd;
        if (g.measureText(tr).width > w && a) {
          out.push(a);
          a = wd;
        } else a = tr;
      });
      out.push(a);
      if (out.length > 2) {
        var rest = out.slice(1).join(' ');
        while (g.measureText(rest + '…').width > w && rest.length > 1) rest = rest.slice(0, -1);
        out = [out[0], rest + '…'];
      }
      return [px, out];
    };
    var yl = function (y) {
      return /–/.test(String(y)) ? 'the early years' : y;
    };
    var imgs = (spec.imgs || []).slice(0, spec.kind === 'years' || spec.look === 'alltime' ? 12 : 3),
      logo = spec.logo || '',
      loaded = [],
      logoIm = null;
    var SAFE = 260,
      CTAY = H - 330;
    var PINK = { 2017: '#716849', 2019: '#47475F', 2024: '#405C70' },
      pKey =
        spec.look === 'alltime'
          ? 'alltime'
          : spec.look === 'yeartop' && PINK[String(spec.yearLabel)]
            ? String(spec.yearLabel)
            : '',
      plateIm = null,
      ornIm = null,
      postIm = null;
    var draw = function () {
      var HF = function (px) {
        return '400 ' + px + 'px "Pickathon 2014", "Bricolage Grotesque", sans-serif';
      };
      var rgba = function (h, al) {
        var n = parseInt(String(h).replace('#', ''), 16);
        return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + al + ')';
      };
      var fitIm = function (im, x, y, w, h) {
        var k = Math.min(w / im.naturalWidth, h / im.naturalHeight),
          dw = im.naturalWidth * k,
          dh = im.naturalHeight * k;
        g.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      };
      var zig = function (col) {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(0, H);
        for (var t = 0; t <= W; t += 60) g.lineTo(t, H - 150 - ((t / 60) % 2) * 60);
        g.lineTo(W, H);
        g.fill();
      };
      var rows = function (L, x0, y, ink, numCol, rule, first, step, nmW) {
        L.forEach(function (nm, i) {
          var sz = i === 0 ? first : first - 16,
            r = lines2(String(nm), nmW, sz, 40),
            ln = r[1][0];
          if (r[1].length > 1) {
            g.font = F(800, r[0]);
            while (g.measureText(ln + '…').width > nmW && ln.length > 2) ln = ln.slice(0, -1);
            ln = ln + '…';
          }
          var rh = i === 0 ? step + 18 : step;
          g.fillStyle = numCol;
          g.font = F(800, i === 0 ? 52 : 44);
          g.fillText(String(i + 1), x0, y + rh * 0.62);
          g.fillStyle = ink;
          g.font = F(800, r[0]);
          g.fillText(ln, x0 + 84, y + rh * 0.62);
          if (i < L.length - 1) {
            g.fillStyle = rule;
            g.fillRect(x0, y + rh - 4, W - 2 * x0, 2);
          }
          y += rh;
        });
        return y;
      };
      var lookYear = function () {
        var B = spec.brand,
          ink = B.ink,
          ink2 = B.ink2,
          band = B.band || B.ink;
        if (plateIm && plateIm.naturalWidth) {
          /* Artwork's share-card plate (artwork-27): poster thumbnail at x390-690 y290-754, text inside x200-880 y800-1590, ornament layer on top */
          ink = PINK[pKey];
          g.fillStyle = B.paper || '#FFFEF2';
          g.fillRect(0, 0, W, H);
          g.drawImage(plateIm, 0, 0, W, H);
          var pim = postIm && postIm.naturalWidth ? postIm : loaded[0];
          if (pim && pim.naturalWidth) fitIm(pim, 390, 290, 300, 464);
          g.fillStyle = ink;
          g.font = F(800, 34);
          g.fillText('MY TOP FIVE', 212, 850);
          g.font = HF(132);
          g.fillText(String(spec.yearLabel), 206, 975);
          if (B.dates) {
            g.font = F(600, 30);
            g.fillText(B.dates, 212, 1026);
          }
          rows((spec.list || []).slice(0, 5), 212, 1060, ink, ink, rgba(ink, 0.25), 72, 84, 560);
          if (ornIm && ornIm.naturalWidth) g.drawImage(ornIm, 0, 0, W, H);
          g.fillStyle = ink;
          g.font = F(800, 58);
          g.fillText(spec.hook || 'Were you there?', 90, CTAY + 70);
          g.font = F(700, 40);
          g.fillText('Make yours at pickathon.com/my', 90, CTAY + 128);
          g.font = F(600, 34);
          g.fillText((spec.footer || 'Aug 5–8, 2027') + ' · Pendarvis Farm, Oregon', 90, CTAY + 178);
          return;
        }
        g.fillStyle = B.paper || '#FFFEF2';
        g.fillRect(0, 0, W, H);
        var st = (B.stripe || []).filter(function (c) {
            return String(c).toLowerCase() !== String(B.paper).toLowerCase();
          }),
          sw = W / Math.max(1, st.length);
        st.forEach(function (c, i) {
          g.fillStyle = c;
          g.fillRect(i * sw, 0, sw + 1, 40);
        });
        var nL = (spec.list || []).length,
          hh = Math.min(720, 470 + Math.max(0, 5 - nL) * 90),
          im = loaded[0],
          dh = 0;
        if (im && im.naturalWidth) dh = im.naturalHeight * Math.min((W - 320) / im.naturalWidth, hh / im.naturalHeight);
        var rowsH = nL ? 110 + (nL - 1) * 92 : 0,
          y0 = SAFE - 40;
        y0 += Math.max(0, Math.min(150, (CTAY - 60 - y0 - (dh + 70 + 250 + rowsH)) / 2));
        if (dh) {
          g.globalCompositeOperation = 'multiply';
          fitIm(im, 160, y0, W - 320, dh);
          g.globalCompositeOperation = 'source-over';
        }
        var y = y0 + dh + 70;
        g.fillStyle = ink2;
        g.font = F(800, 38);
        g.fillText('MY TOP FIVE', 90, y);
        g.fillStyle = ink;
        g.font = HF(160);
        g.fillText(String(spec.yearLabel), 84, y + 150);
        if (B.dates) {
          g.fillStyle = ink2;
          g.font = F(600, 34);
          g.fillText(B.dates, 90, y + 205);
        }
        rows((spec.list || []).slice(0, 5), 90, y + 250, ink, ink2, rgba(ink, 0.22), 84, 92, W - 330);
        g.fillStyle = ink;
        g.font = F(800, 58);
        g.fillText(spec.hook || 'Were you there?', 90, CTAY);
        g.font = F(700, 40);
        g.fillText('Make yours at pickathon.com/my', 90, CTAY + 58);
        g.fillStyle = ink2;
        g.font = F(600, 34);
        g.fillText((spec.footer || 'Aug 5–8, 2027') + ' · Pendarvis Farm, Oregon', 90, CTAY + 108);
        zig(band);
      };
      var lookAll = function () {
        var bg2 = g.createLinearGradient(0, 0, 0, H);
        bg2.addColorStop(0, '#24301F');
        bg2.addColorStop(0.55, '#12160F');
        bg2.addColorStop(1, '#0B0E09');
        g.fillStyle = bg2;
        g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(242,179,61,0.10)';
        for (var i2 = 0; i2 < 70; i2++) {
          g.beginPath();
          g.arc((i2 * 397) % W, (i2 * 613) % 900, (i2 % 3) + 1.5, 0, 6.3);
          g.fill();
        }
        if (plateIm && plateIm.naturalWidth) {
          g.drawImage(plateIm, 0, 0, W, H);
          if (ornIm && ornIm.naturalWidth) g.drawImage(ornIm, 0, 0, W, H);
        } else zig('#1A2017');
        var y = SAFE - 10;
        if (logoIm && logoIm.naturalWidth) {
          var lw = 300,
            lh = (lw * logoIm.naturalHeight) / logoIm.naturalWidth;
          g.drawImage(logoIm, 90, y, lw, lh);
          y += lh + 40;
        } else y += 40;
        g.fillStyle = '#F2EDE3';
        g.font = HF(112);
        g.fillText('My all-time', 86, y + 100);
        g.fillStyle = '#F2B33D';
        g.fillText('top five', 86, y + 214);
        y += 280;
        var keys = spec.lgKeys || [],
          n = Math.min(6, keys.length);
        if (n) {
          var gp = 18,
            tw = (W - 180 - gp * (n - 1)) / n,
            th = 170,
            off = keys.length - n;
          for (var k = 0; k < n; k++) {
            var x = 90 + k * (tw + gp),
              im = loaded[off + k];
            g.fillStyle = 'rgba(242,237,227,0.07)';
            if (g.roundRect) {
              g.beginPath();
              g.roundRect(x, y, tw, th, 22);
              g.fill();
            } else g.fillRect(x, y, tw, th);
            if (im && im.naturalWidth) fitIm(im, x + 10, y + 10, tw - 20, th - 62);
            g.fillStyle = '#F2B33D';
            g.font = F(800, 32);
            var lt = g.measureText(keys[off + k]).width;
            g.fillText(keys[off + k], x + (tw - lt) / 2, y + th - 18);
          }
          y += th + 50;
        } else y += 10;
        rows((spec.list || []).slice(0, 5), 90, y, '#F2EDE3', '#9FCB8A', 'rgba(242,237,227,0.16)', 92, 96, W - 330);
        g.fillStyle = '#F2B33D';
        g.font = F(800, 58);
        g.fillText(spec.hook || 'What are yours?', 90, CTAY);
        g.fillStyle = '#F2EDE3';
        g.font = F(700, 40);
        g.fillText('Make yours at pickathon.com/my', 90, CTAY + 58);
        g.fillStyle = '#B9B3A6';
        g.font = F(600, 34);
        g.fillText((spec.footer || 'Aug 5–8, 2027') + ' · Pendarvis Farm, Oregon', 90, CTAY + 108);
      };
      var LK = spec.look === 'yeartop' && spec.brand ? lookYear : spec.look === 'alltime' ? lookAll : null;
      if (LK) {
        LK();
      } else {
        var mkB = function (im, yr) {
          var cv = document.createElement('canvas');
          cv.width = im.naturalWidth;
          cv.height = im.naturalHeight;
          var x = cv.getContext('2d');
          x.drawImage(im, 0, 0);
          var Wb = cv.width,
            Hb = cv.height,
            t = String(yr).replace(/20(\d\d)/g, '$1');
          t = /–/.test(String(yr)) ? t : String(yr);
          x.save();
          x.translate(Wb * 0.742, Hb * 0.33);
          x.rotate((-9 * Math.PI) / 180);
          x.scale(0.62, 1);
          x.fillStyle = '#72AD43';
          x.font = '800 ' + Math.round(Hb * 0.135) + 'px "Bricolage Grotesque", sans-serif';
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(t, 0, 0);
          x.restore();
          cv.naturalWidth = Wb;
          cv.naturalHeight = Hb;
          return cv;
        };
        (spec.badgeYears || []).forEach(function (yr, i) {
          if (yr && loaded[i] && loaded[i].naturalWidth) loaded[i] = mkB(loaded[i], yr);
        });
        var bg = g.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#24301F');
        bg.addColorStop(0.55, '#12160F');
        bg.addColorStop(1, '#0B0E09');
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(242,179,61,0.10)';
        for (var i = 0; i < 70; i++) {
          g.beginPath();
          g.arc((i * 397) % W, (i * 613) % 900, (i % 3) + 1.5, 0, 6.3);
          g.fill();
        }
        g.fillStyle = '#1A2017';
        g.beginPath();
        g.moveTo(0, H);
        for (var t = 0; t <= W; t += 60) g.lineTo(t, H - 150 - ((t / 60) % 2) * 60);
        g.lineTo(W, H);
        g.fill();
        var top = SAFE + 20;
        if (spec.kind === 'year' && spec.fit === 'tile' && loaded[0] && loaded[0].naturalWidth) {
          var tl = loaded[0],
            tw0 = 900,
            th0 = (tl.naturalHeight * tw0) / tl.naturalWidth;
          var capH = (spec.list || []).length <= 3 ? 700 : 520;
          if (th0 > capH) {
            tw0 = (tw0 * capH) / th0;
            th0 = capH;
          }
          var tx = (W - tw0) / 2,
            ty = SAFE + 20;
          g.save();
          g.beginPath();
          if (g.roundRect) g.roundRect(tx, ty, tw0, th0, 36);
          else g.rect(tx, ty, tw0, th0);
          g.clip();
          g.drawImage(tl, tx, ty, tw0, th0);
          g.restore();
          top = ty + th0 + 64;
        }
        if (spec.kind === 'year' && spec.fit !== 'tile' && loaded[0] && loaded[0].naturalWidth) {
          var im = loaded[0],
            hI = (spec.list || []).length || spec.blurb ? 760 : 1120,
            sc = Math.max(W / im.naturalWidth, hI / im.naturalHeight),
            sw = W / sc,
            sh = hI / sc;
          g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, 0, 0, W, hI);
          var fade = g.createLinearGradient(0, hI - 320, 0, hI);
          fade.addColorStop(0, 'rgba(18,22,15,0)');
          fade.addColorStop(1, '#12160F');
          g.fillStyle = fade;
          g.fillRect(0, hI - 320, W, 320);
          top = hI - 60;
        }
        if (logoIm && logoIm.naturalWidth) {
          var lw = 300,
            lh = (lw * logoIm.naturalHeight) / logoIm.naturalWidth;
          g.drawImage(logoIm, 84, top - 70, lw, lh);
          top += lh - 20;
        } else {
          g.fillStyle = '#F2B33D';
          g.font = F(800, 40);
          g.fillText(spec.eyebrow || 'PICKATHON', 90, top);
        }
        var y = top + 120;
        if (spec.title) {
          g.fillStyle = '#F2EDE3';
          var r1 = lines2(spec.title[0], W - 180, 104, 64);
          g.font = F(800, r1[0]);
          g.fillText(r1[1][0], 84, y);
          if (spec.title[1]) {
            g.fillStyle = '#F2B33D';
            var r2 = lines2(String(spec.title[1]), W - 180, 104, 64);
            g.font = F(800, r2[0]);
            g.fillText(r2[1][0], 84, y + 112);
            y += 112;
          }
          y += 110;
        }
        if (spec.kind === 'top3') {
          var L = (spec.list || []).slice(0, 5),
            ims = loaded.filter(function (im) {
              return im && im.naturalWidth;
            }),
            gapY = L.length === 1 ? 60 : 30;
          L.forEach(function (it, ix) {
            var base = [110, 88, 80, 72, 72][ix],
              r = lines2(it[0], W - 290, base, 56);
            g.fillStyle = '#9FCB8A';
            g.font = F(800, 44);
            g.fillText('#' + (ix + 1), 90, y + r[0] * 0.8);
            g.fillStyle = '#F2EDE3';
            g.font = F(800, r[0]);
            r[1].forEach(function (ln, k) {
              g.fillText(ln, 200, y + r[0] * 0.8 + k * r[0] * 1.02);
            });
            var hh = r[0] * 1.02 * r[1].length;
            if (it[1]) {
              g.fillStyle = '#B9B3A6';
              g.font = F(600, 38);
              g.fillText(/–/.test(String(it[1])) ? 'Pickathon’s early years' : 'Pickathon ' + it[1], 200, y + hh + 30);
            }
            y += hh + (L.length > 3 ? 70 : 90) + (L.length > 3 ? 8 : gapY);
          });
          var hI = Math.min(460, CTAY - 70 - y);
          if (hI > 220 && ims.length) {
            ims.forEach(function (im, ix) {
              var n = ims.length,
                gap = 24,
                w = (W - 180 - gap * (n - 1)) / n,
                x = 90 + ix * (w + gap),
                sc2 = Math.max(w / im.naturalWidth, hI / im.naturalHeight),
                sw2 = w / sc2,
                sh2 = hI / sc2;
              g.save();
              g.beginPath();
              if (g.roundRect) g.roundRect(x, y, w, hI, 28);
              else g.rect(x, y, w, hI);
              g.clip();
              g.drawImage(im, (im.naturalWidth - sw2) / 2, (im.naturalHeight - sh2) / 3, sw2, sh2, x, y, w, hI);
              g.restore();
            });
          }
        } else if (spec.kind === 'years') {
          g.fillStyle = '#F2B33D';
          g.font = F(800, 220);
          g.fillText(String(spec.count), 80, y + 150);
          var cw0 = g.measureText(String(spec.count)).width;
          g.fillStyle = '#F2EDE3';
          g.font = F(800, 64);
          g.fillText(spec.count === 1 ? 'Pickathon' : 'Pickathons', 120 + cw0, y + 70);
          g.fillStyle = '#B9B3A6';
          g.font = F(600, 40);
          g.fillText((spec.tier ? spec.tier + ' · ' : '') + 'since ' + spec.first, 122 + cw0, y + 138);
          y += 230;
          var LGm = spec.lgMap || {},
            ix0 = 0,
            byY = {};
          (spec.lgKeys || []).forEach(function (k) {
            var im = loaded[ix0++];
            if (im && im.naturalWidth) byY[k] = im;
          });
          var my = (spec.mine || []).slice(),
            more = 0;
          if (my.length > 12) {
            more = my.length - 11;
            my = my.slice(-11);
          }
          var n = my.length + (more ? 1 : 0),
            cols = n <= 4 ? 2 : n <= 9 ? 3 : 4,
            gp = 22,
            tw = (W - 180 - gp * (cols - 1)) / cols,
            rows = Math.ceil(n / cols),
            room = CTAY - 110 - y,
            th = Math.min(tw * 0.9, (room - gp * (rows - 1)) / rows);
          var tile = function (k, x, yy) {
            g.fillStyle = 'rgba(242,237,227,0.07)';
            if (g.roundRect) {
              g.beginPath();
              g.roundRect(x, yy, tw, th, 26);
              g.fill();
            } else g.fillRect(x, yy, tw, th);
          };
          my.forEach(function (yr, ix) {
            var x = 90 + (ix % cols) * (tw + gp),
              yy = y + Math.floor(ix / cols) * (th + gp);
            tile(yr, x, yy);
            var im = byY[yr];
            if (im) {
              var lab = Math.max(30, Math.round(th * 0.16)),
                sc3 = Math.min((tw - 36) / im.naturalWidth, (th - lab - 44) / im.naturalHeight),
                dw = im.naturalWidth * sc3,
                dh = im.naturalHeight * sc3;
              g.drawImage(im, x + (tw - dw) / 2, yy + 16 + (th - lab - 44 - dh) / 2, dw, dh);
              g.fillStyle = '#F2B33D';
              g.font = F(800, lab);
              var t2 = g.measureText(yr).width;
              g.fillText(yr, x + (tw - t2) / 2, yy + th - 18);
            } else {
              var fs = Math.min(th * 0.42, tw * 0.3);
              g.fillStyle = '#F2B33D';
              g.font = F(800, fs);
              var t3 = g.measureText(yr).width;
              g.fillText(yr, x + (tw - t3) / 2, yy + th / 2 + fs * 0.36);
            }
          });
          if (more) {
            var mx = 90 + (my.length % cols) * (tw + gp),
              myy = y + Math.floor(my.length / cols) * (th + gp);
            tile('', mx, myy);
            g.fillStyle = '#F2EDE3';
            g.font = F(800, Math.min(th * 0.36, 90));
            var t4 = g.measureText('+' + more).width;
            g.fillText('+' + more, mx + (tw - t4) / 2, myy + th / 2 + 24);
          }
        } else {
          var list = (spec.list || []).slice(0, 10),
            room = CTAY - 60 - y - (spec.more ? 56 : 0) - (spec.kind === 'year' ? 0 : 280),
            base = Math.max(40, Math.min(list.length <= 3 ? 92 : 68, Math.floor(room / Math.max(1, list.length)) - 26));
          var uni = base;
          list.forEach(function (nm) {
            var r = lines2(nm, W - (spec.numbered ? 260 : 180), base, 40);
            if (r[1].length === 1) uni = Math.min(uni, r[0]);
          });
          var step = uni + 26;
          list.forEach(function (nm, ix) {
            var r = lines2(nm, W - (spec.numbered ? 260 : 180), uni, uni),
              ln =
                r[1].length > 1
                  ? (function () {
                      var s2 = nm;
                      g.font = F(800, uni);
                      while (g.measureText(s2 + '…').width > W - (spec.numbered ? 260 : 180) && s2.length > 2)
                        s2 = s2.slice(0, -1);
                      return s2 + '…';
                    })()
                  : r[1][0];
            if (spec.numbered) {
              g.fillStyle = '#9FCB8A';
              g.font = F(700, 34);
              g.fillText(String(ix + 1).padStart(2, '0'), 90, y + ix * step);
            }
            g.fillStyle = '#F2EDE3';
            g.font = F(800, uni);
            g.fillText(ln, spec.numbered ? 170 : 90, y + ix * step);
          });
          y += list.length * step + 10;
          if (spec.blurb) {
            g.fillStyle = '#E6E0D3';
            g.font = F(600, 46);
            var bw = W - 180,
              wds = String(spec.blurb).split(' '),
              ln = '',
              lns = [];
            wds.forEach(function (wd) {
              var tr = ln ? ln + ' ' + wd : wd;
              if (g.measureText(tr).width > bw && ln) {
                lns.push(ln);
                ln = wd;
              } else ln = tr;
            });
            if (ln) lns.push(ln);
            lns.slice(0, 5).forEach(function (t, i) {
              g.fillText(i === 4 && lns.length > 5 ? t + '…' : t, 90, y + 10 + i * 58);
            });
            y += Math.min(5, lns.length) * 58 + 24;
          }
          if (spec.more) {
            g.fillStyle = '#B9B3A6';
            g.font = F(600, 38);
            g.fillText(spec.more, spec.numbered ? 170 : 90, y);
            y += 40;
          }
          var hI2 = Math.min(460, CTAY - 70 - y);
          if (spec.kind !== 'year' && hI2 > 200) {
            var ims2 = loaded.filter(function (im) {
              return im && im.naturalWidth;
            });
            ims2.forEach(function (im, ix) {
              var n = ims2.length,
                gap = 24,
                w = (W - 180 - gap * (n - 1)) / n,
                x = 90 + ix * (w + gap),
                sc3 = Math.max(w / im.naturalWidth, hI2 / im.naturalHeight),
                sw3 = w / sc3,
                sh3 = hI2 / sc3;
              g.save();
              g.beginPath();
              if (g.roundRect) g.roundRect(x, y + 20, w, hI2, 28);
              else g.rect(x, y + 20, w, hI2);
              g.clip();
              g.drawImage(im, (im.naturalWidth - sw3) / 2, (im.naturalHeight - sh3) / 3, sw3, sh3, x, y + 20, w, hI2);
              g.restore();
            });
          }
        }
        g.fillStyle = '#F2B33D';
        g.font = F(800, 58);
        g.fillText(spec.hook || 'What’s yours?', 90, CTAY);
        g.fillStyle = '#F2EDE3';
        g.font = F(700, 40);
        g.fillText('Make yours at pickathon.com/my', 90, CTAY + 58);
        g.fillStyle = '#B9B3A6';
        g.font = F(600, 34);
        g.fillText((spec.footer || 'Aug 5–8, 2027') + ' · Pendarvis Farm, Oregon', 90, CTAY + 108);
      }
      self._cardCanvas = c;
      self._cardFile = null;
      try {
        c.toBlob(function (bl) {
          try {
            self._cardFile = new File([bl], 'my-pickathon.png', { type: 'image/png' });
          } catch (e) {}
        });
      } catch (e) {}
      self._cardFrom = self._cardFrom || document.activeElement;
      if (!self._cardKey) {
        self._cardKey = function (e) {
          if (!self.state.cardOpen) return;
          if (e.key === 'Escape') {
            self.closeCard();
          } else if (e.key === 'Tab') {
            try {
              var dlg = document.querySelector('[aria-label="Your share card"]');
              var fs = dlg ? [].slice.call(dlg.querySelectorAll('button, a[href]')) : [];
              if (fs.length) {
                var i0 = fs.indexOf(document.activeElement);
                if (i0 < 0 || (e.shiftKey && i0 === 0) || (!e.shiftKey && i0 === fs.length - 1)) {
                  e.preventDefault();
                  (e.shiftKey ? fs[fs.length - 1] : fs[0]).focus();
                }
              }
            } catch (x) {}
          }
        };
        document.addEventListener('keydown', self._cardKey);
      }
      self.lockScroll(true);
      self.setState({
        cardOpen: true,
        cardImg: c.toDataURL('image/png'),
        cardHint: false,
        cardText: spec.text || 'My Pickathon',
        cardHook: spec.hook || 'What’s yours?',
        cardLink: spec.link || 'https://pickathon.com/my',
        copied2: false,
      });
      setTimeout(function () {
        try {
          var b = document.getElementById('pk-share-go');
          if (b) b.focus();
        } catch (e) {}
      }, 60);
    };
    var pend = 1,
      done = function () {
        if (--pend === 0) {
          try {
            draw();
          } catch (e) {}
        }
      };
    imgs.forEach(function (u) {
      pend++;
      var im = new Image();
      im.onload = done;
      im.onerror = done;
      im.src = u;
      loaded.push(im);
    });
    if (pKey) {
      pend += 2;
      plateIm = new Image();
      plateIm.onload = done;
      plateIm.onerror = done;
      plateIm.src = 'i/sc-' + pKey + '-plate.png';
      ornIm = new Image();
      ornIm.onload = done;
      ornIm.onerror = done;
      ornIm.src = 'i/sc-' + pKey + '-ornament.png';
      if (pKey !== 'alltime') {
        pend++;
        postIm = new Image();
        postIm.onload = done;
        postIm.onerror = done;
        postIm.src = 'i/y' + pKey.slice(2) + '-poster.webp';
      }
    }
    if (logo) {
      pend++;
      logoIm = new Image();
      logoIm.onload = done;
      logoIm.onerror = done;
      logoIm.src = logo;
    }
    try {
      if (document.fonts && document.fonts.load) {
        Promise.all([
          document.fonts.load('800 80px "Bricolage Grotesque"'),
          document.fonts.load('600 40px "Bricolage Grotesque"'),
          document.fonts.load('400 80px "Pickathon 2014"'),
        ]).then(done, done);
        return;
      }
    } catch (e) {}
    done();
  }
  lockScroll(on) {
    try {
      [].slice.call(document.querySelectorAll('main')).forEach(function (m) {
        m.style.overflow = on ? 'hidden' : '';
      });
      document.body.style.overflow = on ? 'hidden' : '';
    } catch (e) {}
  }
  iwFor(y) {
    var self = this,
      st = this.state;
    var W0 = st.iwt && st.iwt.y === y.y ? st.iwt : { picks: [], q: '' },
      picks = W0.picks || [],
      full = picks.length >= 5,
      q = String(W0.q || '')
        .toLowerCase()
        .trim();
    var setW = function (o) {
      var nt = Object.assign({}, self.state.iwt, o);
      var up = { iwt: nt };
      if (o && o.picks && nt.y) {
        var dm = Object.assign({}, self.state.disc || {});
        dm[nt.y] = o.picks.slice();
        up.disc = dm;
        try {
          window.localStorage.setItem('pk-disc-2027', JSON.stringify(dm));
        } catch (e) {}
      }
      self.setState(up);
    };
    var pool =
      q.length >= 2
        ? (y.all && y.all.length ? y.all : y.names).filter(function (n) {
            return n.toLowerCase().indexOf(q) >= 0;
          })
        : y.names;
    pool = pool
      .filter(function (n, i, a) {
        return a.indexOf(n) === i && picks.indexOf(n) < 0;
      })
      .slice(0, 10);
    var BADGE = ((st.data || {}).past || {}).badge || '';
    var bgOpts = [];
    if (y.logo || BADGE) bgOpts.push(['logo', 'Logo']);
    if (y.img) bgOpts.push(['photo', 'Photo']);
    bgOpts.push(['plain', 'Plain']);
    var bgCur =
      W0.bg &&
      bgOpts.some(function (o) {
        return o[0] === W0.bg;
      })
        ? W0.bg
        : bgOpts[0][0];
    return {
      bgs: bgOpts.map(function (o) {
        var on = o[0] === bgCur;
        return {
          t: o[1],
          on: on ? 'true' : 'false',
          style:
            'min-height: 38px; padding: 0 14px; border-radius: 999px; font: inherit; font-weight: 700; cursor: pointer; ' +
            (on
              ? 'border: 0; background: #F2EDE3; color: #12160F'
              : 'border: 1px solid #727D6B; background: transparent; color: #F2EDE3'),
          pick: function () {
            setW({ bg: o[0] });
          },
        };
      }),
      hasBgs: bgOpts.length > 1,
      q: W0.q || '',
      onQ: function (e) {
        setW({ q: e && e.target ? e.target.value : '' });
      },
      full: full,
      notFull: !full,
      chips: pool.map(function (n) {
        return {
          t: n,
          pick: function () {
            if ((self.state.iwt.picks || []).length < 5)
              setW({ picks: (self.state.iwt.picks || []).concat([n]), q: '' });
          },
        };
      }),
      none: q.length >= 2 && !pool.length,
      picked: picks.map(function (n) {
        return {
          t: n,
          rm: function () {
            setW({
              picks: (self.state.iwt.picks || []).filter(function (x) {
                return x !== n;
              }),
            });
          },
        };
      }),
      hasPicked: picks.length > 0,
      count: picks.length ? picks.length + ' of 5' : 'Pick 1 to 5',
      make: function () {
        var P3 = (self.state.iwt && self.state.iwt.picks) || [];
        if (!P3.length) return;
        var o = Object.assign({}, self.state.disc || {});
        o[y.y] = P3;
        self.setState({ disc: o });
        try {
          localStorage.setItem('pk-disc-2027', JSON.stringify(o));
        } catch (er) {}
        self.discCard(y.y, P3, bgCur);
      },
      makeL: picks.length ? 'Make my card' : 'Pick at least one first',
      canMake: picks.length > 0,
      mkStyle:
        'margin-top: 14px; min-height: 46px; padding: 0 20px; border-radius: 999px; font: inherit; font-weight: 800; ' +
        (picks.length
          ? 'border: 0; background: #F2B33D; color: #12160F; cursor: pointer'
          : 'border: 1px dashed #727D6B; background: transparent; color: #B9B3A6; cursor: default'),
    };
  }
  pStar(n, y) {
    var self = this,
      L = (this.state.pstars || []).slice(),
      i = -1;
    L.forEach(function (z, j) {
      if (z.n === n && z.y === y) i = j;
    });
    if (i >= 0) L.splice(i, 1);
    else L.push({ n: n, y: y });
    try {
      window.localStorage.setItem('pk-pstars-2027', JSON.stringify(L));
    } catch (e) {}
    var c = L.filter(function (z) {
      return z.y === y;
    }).length;
    var up = { pstars: L, starAsk: null };
    this.setState(up);
  } /* Zale Dec 3: the per-year fifth-star ask is replaced by one any-five offer (pk-five offerAny) */
  pPicks(y) {
    var o = this.state.pick;
    if (!o) {
      try {
        o = JSON.parse(window.localStorage.getItem('pk-pick-2027') || 'null') || {};
      } catch (e) {
        o = {};
      }
    }
    var have = (this.state.pstars || [])
      .filter(function (z) {
        return z.y === y;
      })
      .map(function (z) {
        return z.n;
      });
    var saved = (o[y] || []).filter(function (n) {
      return have.indexOf(n) >= 0;
    });
    return (saved.length ? saved : have).slice(0, 5);
  }
  pTogPick(y, n) {
    var cur = this.pPicks(y),
      o = Object.assign(
        {},
        this.state.pick ||
          (function () {
            try {
              return JSON.parse(window.localStorage.getItem('pk-pick-2027') || 'null') || {};
            } catch (e) {
              return {};
            }
          })()
      ),
      next = cur.slice(),
      i = next.indexOf(n);
    if (i >= 0) next.splice(i, 1);
    else if (next.length < 5) next.push(n);
    else return;
    o[y] = next;
    try {
      window.localStorage.setItem('pk-pick-2027', JSON.stringify(o));
    } catch (e) {}
    this.setState({ pick: o });
  }
  pAllPicks() {
    var self = this,
      seen = [],
      o = this.state.pick;
    if (!o) {
      try {
        o = JSON.parse(window.localStorage.getItem('pk-pick-2027') || 'null') || {};
      } catch (e) {
        o = {};
      }
    }
    var have = (this.state.pstars || []).map(function (z) {
        return z.n;
      }),
      saved = (o.all || []).filter(function (n) {
        return have.indexOf(n) >= 0;
      });
    if (saved.length) return saved.slice(0, 5);
    (this.state.pstars || []).forEach(function (z) {
      if (self.pPicks(z.y).indexOf(z.n) >= 0 && seen.indexOf(z.n) < 0) seen.push(z.n);
    });
    return seen.slice(0, 5);
  }
  pSetAll(list) {
    var o = Object.assign(
      {},
      this.state.pick ||
        (function () {
          try {
            return JSON.parse(window.localStorage.getItem('pk-pick-2027') || 'null') || {};
          } catch (e) {
            return {};
          }
        })()
    );
    o.all = list.slice(0, 5);
    try {
      window.localStorage.setItem('pk-pick-2027', JSON.stringify(o));
    } catch (e) {}
    this.setState({ pick: o });
  }
  pTop(y, all) {
    var five = all ? this.pAllPicks() : this.pPicks(y);
    if (!all) {
      var o = Object.assign({}, this.state.disc || {});
      o[y] = five;
      this.setState({ disc: o, starAsk: null });
      try {
        window.localStorage.setItem('pk-disc-2027', JSON.stringify(o));
      } catch (e) {}
      this.discCard(y, five, null);
      return;
    }
    this.setState({ starAsk: null });
    var LGa = {},
      myA = (this.state.myYears || []).slice().sort();
    try {
      (this.state.data.past.years || []).forEach(function (q) {
        if (q.logo) LGa[q.y] = q.logo;
      });
    } catch (e) {}
    var ksA = myA
      .filter(function (q) {
        return LGa[q];
      })
      .slice(-6);
    this.shareCard({
      kind: 'year',
      look: 'alltime',
      logo: 'logo27-gold.png',
      hook: 'What are yours?',
      eyebrow: 'MY TOP FIVE · EVERY PICKATHON',
      title: ['My Pickathon', 'top five'],
      list: five,
      more: '',
      imgs: ksA.map(function (q) {
        return LGa[q];
      }),
      lgKeys: ksA,
      badgeYears: [],
      fit: '',
      text: 'My top five from every Pickathon I have been to: ' + five.join(', ') + '.',
    });
  }
  discCard(yy, nm, bg) {
    var self = this,
      d = this.state.data,
      yr = null;
    try {
      (d.past.years || []).forEach(function (q) {
        if (q.y === yy) yr = q;
      });
    } catch (e) {}
    var yimg = yr && yr.img,
      ylogo = (yr && yr.logo) || (d.past || {}).badge || '',
      mode = bg || (ylogo ? 'logo' : yimg ? 'photo' : 'plain');
    if (mode === 'logo' && !ylogo) mode = yimg ? 'photo' : 'plain';
    if (mode === 'photo' && !yimg) mode = 'plain';
    var tile = mode === 'logo',
      YB = null;
    try {
      YB = (d.yearBrand || {})[yy] || null;
    } catch (e) {}
    self.shareCard({
      kind: 'year',
      look: tile && YB ? 'yeartop' : '',
      brand: YB,
      yearLabel: yy,
      hook: 'Were you there?',
      eyebrow: tile ? 'MY TOP FIVE · ' + (/–/.test(yy) ? 'THE EARLY YEARS' : yy) : 'I WAS THERE',
      title: tile ? null : ['My top five', /–/.test(yy) ? 'the early years' : yy],
      list: nm,
      more: '',
      imgs: tile ? [ylogo] : mode === 'photo' ? [yimg] : [],
      badgeYears: tile && !(yr && yr.logo) ? [yy] : [],
      fit: tile ? 'tile' : '',
      text: 'I was at Pickathon ' + yy + (nm.length ? ' for ' + nm.join(', ') : '') + '.',
    });
  }
  closeCard() {
    var self = this;
    this.lockScroll(false);
    this.setState({ cardOpen: false });
    var f = self._cardFrom;
    self._cardFrom = null;
    setTimeout(function () {
      try {
        if (f && f.focus) f.focus();
      } catch (e) {}
    }, 60);
  }
  loadPool() {
    var self = this;
    if (self._ssPoolTry) return;
    self._ssPoolTry = 1;
    try {
      fetch('https://zaleschoenborn.github.io/pickathon-photos/pool.json')
        .then(function (r) {
          return r.json();
        })
        .then(function (j) {
          var B = [
            '',
            'https://zaleschoenborn.github.io/pickathon-photos/',
            'https://zaleschoenborn.github.io/pickathon-photos-2/',
          ];
          self._ssPool = (j.items || []).map(function (x, i) {
            return {
              k: 'bp' + i,
              u: B[x[0]] + x[1],
              y: x[2],
              h: x[3],
              by: x[4] || '',
              night: !!x[5],
              band: x[6] || '',
            };
          });
          self._ssOrd = null;
          self.setState({ ssPoolN: self._ssPool.length });
        })
        .catch(function () {});
    } catch (e) {}
  }
  ssOpen(F) {
    try {
      var tm = document.querySelector('meta[name=theme-color]');
      if (tm) {
        this._tc = this._tc || tm.getAttribute('content');
        tm.setAttribute('content', '#000000');
      }
    } catch (e) {}
    var self = this,
      SSP = ['ssindex-b6158b1d.json']; /*SS_PACKS*/
    self.loadPool();
    try {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } catch (e) {}
    self._ssSeed = Math.floor(Math.random() * 233280);
    self._ssOrd = null;
    setTimeout(function () {
      self.syncPlayer();
    }, 60);
    self.setState({
      ssFO: false,
      ssF: typeof F === 'string' ? F : 'best',
      ss: true,
      ssI: 0,
      ssPrevK: '',
      ssT0: Date.now(),
      ssUi: true,
      ssPause: false,
      ssLoaded: self._ssLoaded || 0,
    });
    try {
      if (document.documentElement.requestFullscreen)
        document.documentElement.requestFullscreen().catch(function () {});
    } catch (e) {}
    try {
      if (navigator.wakeLock)
        navigator.wakeLock
          .request('screen')
          .then(function (w) {
            self._ssLock = w;
          })
          .catch(function () {});
    } catch (e) {}
    try {
      if (!self._ssKey) {
        self._ssKey = function (e) {
          if (!self.state.ss) return;
          self.ssWake();
          if (e.key === 'Tab') {
            try {
              var dlg = document.querySelector('[aria-label="Farm slideshow"]');
              if (dlg) {
                var fs = [].slice.call(dlg.querySelectorAll('button, select, a[href], input'));
                if (fs.length) {
                  var i0 = fs.indexOf(document.activeElement);
                  if (i0 < 0 || (e.shiftKey && i0 === 0) || (!e.shiftKey && i0 === fs.length - 1)) {
                    e.preventDefault();
                    (e.shiftKey ? fs[fs.length - 1] : fs[0]).focus();
                  }
                }
              }
            } catch (x) {}
            return;
          }
          if (e.key === 'Escape') self.ssClose();
          else if (e.key === 'ArrowRight') self.ssStep(1);
          else if (e.key === 'ArrowLeft') self.ssStep(-1);
          else if (e.key === ' ') {
            e.preventDefault();
            self.setState({ ssPause: !self.state.ssPause });
            self.ssTick();
          }
        };
        document.addEventListener('keydown', self._ssKey);
      }
    } catch (e) {}
    if (!self._ssd) {
      self._ssd = {};
      self._ssLoaded = 0;
      var next = function (k) {
        if (k >= SSP.length || typeof fetch !== 'function') return;
        fetch(SSP[k])
          .then(function (r) {
            return r.json();
          })
          .then(function (p) {
            Object.assign(self._ssd, p);
            self._ssLoaded = k + 1;
            self.setState({ ssLoaded: k + 1 });
            next(k + 1);
          })
          .catch(function () {
            self._ssLoaded = k + 1;
            self.setState({ ssLoaded: k + 1 });
            next(k + 1);
          });
      };
      next(0);
    }
    self._ssFrom = document.activeElement;
    self.ssTick();
    self.ssWake();
    setTimeout(function () {
      try {
        var b = document.getElementById('pk-ss-close');
        if (b) b.focus();
      } catch (e) {}
    }, 80);
  }
  syncPlayer() {
    var self = this,
      st = self.state,
      EM = self._emb || '',
      on = !!st.ssPlay && !!st.ssInline && !!EM,
      box = document.getElementById('pk-player');
    if (!on) {
      if (box && box.parentNode) box.parentNode.removeChild(box);
      return;
    }
    var phone = !!self.props.phone,
      sp = /spotify/.test(EM),
      h0 = /youtube/.test(EM) ? '200' : /apple/.test(EM) ? '175' : '152';
    if (!box) {
      box = document.createElement('div');
      box.id = 'pk-player';
      var f = document.createElement('iframe');
      f.title = 'Soundtrack player';
      f.setAttribute('frameborder', '0');
      f.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
      f.style.cssText = 'display:block;border:0;border-radius:12px;background:#000;width:100%';
      box.appendChild(f);
      var row = document.createElement('div');
      row.style.cssText =
        'display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;font:700 13px Inter,system-ui,sans-serif;color:#E6E0D3;text-shadow:0 1px 3px rgba(0,0,0,.8)';
      var sb = document.createElement('button');
      sb.type = 'button';
      sb.textContent = '\u25A0 Stop music';
      sb.style.cssText =
        'min-height:36px;padding:0 14px;border-radius:999px;border:1px solid rgba(242,237,227,.6);background:rgba(12,10,11,.85);color:#F2EDE3;font:inherit;font-weight:800;cursor:pointer';
      sb.onclick = function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        try {
          if (self._musicWin && !self._musicWin.closed) self._musicWin.close();
        } catch (x) {}
        self._musicWin = null;
        self.setState({ ssPlay: false, ssMusic: false, ssInline: false, lbSrc: '', lbWhat: '' });
        setTimeout(function () {
          self.syncPlayer();
        }, 0);
      };
      var a = document.createElement('a');
      a.target = '_blank';
      a.rel = 'noopener';
      a.style.cssText = 'color:#E6E0D3';
      row.appendChild(sb);
      row.appendChild(a);
      box.appendChild(row);
      document.body.appendChild(box);
    }
    var ifr = box.querySelector('iframe');
    if (ifr.getAttribute('src') !== EM) ifr.setAttribute('src', EM);
    ifr.setAttribute('height', st.ss ? h0 : sp ? '80' : h0);
    var a2 = box.querySelector('a');
    a2.href = self._embU || EM;
    a2.textContent = 'Not playing? Open in ' + (self._embN || 'your app') + ' \u2197';
    box.style.cssText = st.ss
      ? 'position:fixed;right:18px;bottom:calc(74px + env(safe-area-inset-bottom,0px) - var(--pk-gap,0px));z-index:310;width:min(380px,calc(100% - 36px))'
      : 'position:fixed;left:12px;right:12px;bottom:calc(' +
        (phone ? '72px' : '16px') +
        ' + env(safe-area-inset-bottom,0px) - var(--pk-gap,0px));z-index:55;max-width:420px;margin:0 auto';
  }
  ssClose() {
    try {
      var tm = document.querySelector('meta[name=theme-color]');
      if (tm && this._tc) tm.setAttribute('content', this._tc);
    } catch (e) {}
    var self = this;
    clearTimeout(self._ssT);
    clearTimeout(self._ssUiT);
    self.setState({ ss: false, ssMusic: false, ssFO: false });
    setTimeout(function () {
      self.syncPlayer();
    }, 0);
    try {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    } catch (e) {}
    try {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    } catch (e) {}
    try {
      if (self._ssLock) {
        self._ssLock.release();
        self._ssLock = null;
      }
    } catch (e) {}
    try {
      if (self._ssFrom && self._ssFrom.focus)
        setTimeout(function () {
          try {
            self._ssFrom.focus();
          } catch (e) {}
        }, 60);
    } catch (e) {}
  }
  ssStep(step) {
    var st = this.state,
      L = (st.data && st.data.screensaver) || [],
      M = this._ssd || {},
      ord = this._ssOrd || [],
      F = st.ssF || 'all';
    var BK = (st.data && st.data.tourBest) || [];
    if (F === 'best' && !BK.length) F = 'all';
    var list = (
      F === 'best'
        ? BK.map(function (k) {
            return L.filter(function (x) {
              return x.k === k;
            })[0];
          })
        : ord.map(function (i) {
            return L[i];
          })
    ).filter(function (x) {
      return (
        x &&
        (M[x.k] || x.u) &&
        (F === 'all' ||
          F === 'best' ||
          (F === 'night' ? x.night : F === 'day' ? !x.night : F === 'builds' ? x.b : x.h === F))
      );
    });
    var n = list.length;
    if (!n) return;
    var i = (((st.ssI || 0) % n) + n) % n;
    this.setState({ ssPrevK: list[i].k, ssI: i + step, ssT0: Date.now() });
    this.ssTick();
  }
  ssTick() {
    var self = this;
    clearTimeout(self._ssT);
    if (!self.state.ss || self.state.ssPause) return;
    if (self.state.ssMusic || self.state.ssFO) {
      self._ssT = setTimeout(function () {
        self.ssTick();
      }, 1000);
      return;
    }
    self._ssT = setTimeout(function () {
      self.ssStep(1);
    }, 8000);
  }
  ssWake() {
    var self = this;
    if (!self.state.ssUi) self.setState({ ssUi: true });
    clearTimeout(self._ssUiT);
    self._ssUiT = setTimeout(function () {
      if (self.state.ss) self.setState({ ssUi: false });
    }, 3200);
  }
  renderVals() {
    try {
      if (!window.__pkPopBound) {
        window.__pkPopBound = 1;
        try {
          if (!window.pkRoute) history.replaceState({ pk: 1 }, '');
        } catch (e) {}
        window.addEventListener('popstate', function (ev) {
          try {
            var __hm = window.__pkApp || window.comp;
            if (!__hm) return;
            if (__hm._skipPop) {
              __hm._skipPop = 0;
              return;
            }
            if (window.pkRoute) {
              window.pkRoute.onPop(__hm, ev);
              return;
            }
            var tg = (ev.state && ev.state.pk) || 1;
            var n = 0;
            while (__hm.state.stack.length > tg && n++ < 20) __hm.back(true);
          } catch (e) {}
        });
      }
    } catch (e) {}
    try {
      if (window.pkRoute) window.pkRoute.sync(this);
    } catch (e) {} // C1: the address follows what the page shows
    try {
      var __me = this;
      window.__pkGo = function (r, x, rep) {
        return __me.go(r, x, rep);
      };
      window.__pkSet = function (o) {
        return __me.setState(o);
      };
      window.__pkSt = this.state;
    } catch (e) {}
    var self = this,
      st = this.state,
      d = st.data,
      stars = st.stars || {},
      phone = !!this.props.phone;
    try {
      if (d && d.days && d.days[0]) {
        var pkSY = String(d.days[0].id).slice(0, 4);
        if ((window.__pkSY || '2026') !== pkSY || !window.__pkSY) {
          var pkSame = (window.__pkSY || '2026') === pkSY;
          window.__pkSY = pkSY;
          if (!pkSame) {
            var pkS2 = null;
            try {
              pkS2 = JSON.parse(localStorage.getItem(window.__pkSK()) || 'null');
            } catch (e) {}
            stars = pkS2 || {};
            setTimeout(function () {
              self.setState({ stars: stars });
            }, 0);
          }
        }
      }
    } catch (e) {} /* stars are saved per schedule year (stars.md) */
    if (
      d &&
      !st.vip &&
      Object.keys(d.hoods).some(function (k) {
        return d.hoods[k].vip;
      })
    ) {
      if (!this._pubD || this._pubSrc !== d) {
        var hv = {};
        Object.keys(d.hoods).forEach(function (k) {
          if (!d.hoods[k].vip) hv[k] = d.hoods[k];
        });
        this._pubD = Object.assign({}, d, { hoods: hv });
        this._pubSrc = d;
      }
      d = this._pubD;
    }
    var cur = st.stack[st.stack.length - 1],
      R = cur.r;
    var LXK = '';
    try {
      LXK = window.__lxKey ? window.__lxKey(R, cur, st) : '';
    } catch (e) {}
    // design_studio-24 (Nov 8): the old Home, Why and Watch menu stay reachable at ?old=home, ?old=why, ?old=watch (restore point pre-merge-2026-11-08)
    var OLDQ = (typeof location !== 'undefined' && (location.search.match(/[?&]old=([a-z0-9,]+)/) || [])[1]) || '',
      OLD = { places: /\bplaces\b/.test(OLDQ), tickets: /\btickets\b/.test(OLDQ), plan: /\bplan\b/.test(OLDQ) };
    if (R === 'why') {
      R = 'home';
      if (self._nhJ !== cur) {
        self._nhJ = cur;
        setTimeout(function () {
          try {
            var el = document.getElementById('pk-nh-bands');
            if (el) el.scrollIntoView({ block: 'start' });
          } catch (x) {}
        }, 160);
      }
    }
    if (R !== this._lastR) {
      try {
        sessionStorage.setItem('pkmap.from', this._lastR === 'hood' ? 'hood' : 'other');
      } catch (e) {}
      this._lastR = R;
    } // the farm map shows its title screen unless the visitor is coming back from a neighborhood page
    var secNav = function (spec) {
      var p = String(spec).split('#');
      return function () {
        self.go(p[0]);
        if (p[1])
          setTimeout(function () {
            try {
              var el = document.getElementById(p[1]);
              if (el) el.scrollIntoView({ block: 'start' });
            } catch (e) {}
          }, 260);
      };
    };
    var nav = function (r, x) {
      return function () {
        self.go(r, x);
      };
    };
    var chip = function (on) {
      return (
        'flex: none; min-height: 38px; padding: 0 16px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; ' +
        (on
          ? 'background: #F2EDE3; color: #12160F; border: 1px solid #F2EDE3'
          : 'background: transparent; color: #F2EDE3; border: 1px solid #727D6B')
      );
    };
    var ALI = {
      'Mavis Staples':
        'https://i.vimeocdn.com/video/278418459-0701d15994456695d244148b9e69f6424ac556fd12aeae47832fb30ece4991fe-d_640',
      'Lee Fields':
        'https://i.vimeocdn.com/video/191872215-b2107dcfbde7be5bc70d4ea7273c42a1bfa78c89b3020af945dead766ac3ffbf-d_640',
      Geese: 'alum/geese.jpg',
      'Thee Sacred Souls': 'alum/thee-sacred-souls.jpg',
      'The Marías': 'alum/the-mar-as.jpg',
      'Billy Strings': 'alum/billy-strings.jpg',
      'Tyler Childers': 'alum/tyler-childers.jpg',
      'Leon Bridges': 'alum/leon-bridges.jpg',
      'Black Pumas': 'alum/black-pumas.jpg',
      'Gregory Alan Isakov': 'alum/gregory-alan-isakov.jpg',
      Khruangbin: 'alum/khruangbin.jpg',
      'Turnpike Troubadours': 'alum/turnpike-troubadours.jpg',
      Caamp: 'alum/caamp.jpg',
      'Mac DeMarco': 'alum/mac-demarco.jpg',
      'Lake Street Dive': 'alum/lake-street-dive.jpg',
      'Faye Webster': 'alum/faye-webster.jpg',
      'Big Thief': 'alum/big-thief.jpg',
      'Shakey Graves': 'alum/shakey-graves.jpg',
      'Courtney Barnett': 'alum/courtney-barnett.jpg',
      'Kamasi Washington': 'alum/kamasi-washington.jpg',
      Thundercat: 'alum/thundercat.jpg',
      'Margo Price': 'alum/margo-price.jpg',
      'Charley Crockett': 'alum/charley-crockett.jpg',
      'Colter Wall': 'alum/colter-wall.jpg',
      'The War and Treaty': 'alum/the-war-and-treaty.jpg',
      'Viagra Boys': 'alum/viagra-boys.jpg',
      'Tank and the Bangas': 'alum/tank-and-the-bangas.jpg',
      'Cedric Burnside': 'alum/cedric-burnside.jpg',
      'Bonny Light Horseman': 'alum/bonny-light-horseman.jpg',
      'Hiss Golden Messenger': 'alum/hiss-golden-messenger.jpg',
      'Valerie June': 'alum/valerie-june.jpg',
      Watchhouse: 'alum/watchhouse.jpg',
      'Punch Brothers': 'alum/punch-brothers.jpg',
      'The Wood Brothers': 'alum/the-wood-brothers.jpg',
      'The War on Drugs': 'alum/the-war-on-drugs.jpg',
      'Sturgill Simpson': 'alum/sturgill-simpson.jpg',
      'Trampled by Turtles': 'alum/trampled-by-turtles.jpg',
      'Altın Gün': 'alum/alt-n-g-n.jpg',
      'Sharon Van Etten': 'alum/sharon-van-etten.jpg',
      'Shovels & Rope': 'alum/shovels-rope.jpg',
      'Charles Bradley': 'alum/charles-bradley.jpg',
      'Preservation Hall Jazz Band': 'alum/preservation-hall-jazz-band.jpg',
      'Ray Wylie Hubbard': 'alum/ray-wylie-hubbard.jpg',
      'Ernest Ranglin': 'alum/ernest-ranglin.jpg',
      Tinariwen: 'alum/tinariwen.jpg',
      'King Sunny Adé': 'alum/king-sunny-ad.jpg',
      'Robyn Hitchcock': 'alum/robyn-hitchcock.jpg',
      'Built to Spill': 'alum/built-to-spill.jpg',
      'Blind Boys of Alabama': 'alum/blind-boys-of-alabama.jpg',
      'Hailu Mergia': 'alum/hailu-mergia.jpg',
      'Phil Lesh & The Terrapin Family Band': 'alum/phil-lesh-the-terrapin-family-band.jpg',
      'Bonnie “Prince” Billy': 'alum/bonnie-prince-billy.jpg',
      'Wet Leg': 'alum/wet-leg.jpg',
      'The Avett Brothers': 'alum/the-avett-brothers.jpg',
      'Lucy Dacus': 'alum/lucy-dacus.jpg',
      'Future Islands': 'alum/future-islands.jpg',
      Alvvays: 'alum/alvvays.jpg',
      'MJ Lenderman': 'alum/mj-lenderman.jpg',
      Wednesday: 'alum/wednesday.jpg',
      'Madison Cunningham': 'alum/madison-cunningham.jpg',
      "I'm With Her": 'alum/i-m-with-her.jpg',
      'Kurt Vile': 'alum/kurt-vile.jpg',
      'Portlandia (Fred Armisen & Carrie Brownstein)': 'alum/portlandia-fred-armisen-carrie-brownstein.jpg',
      'Chapo Trap House': 'alum/chapo-trap-house.jpg',
      'Kyle Kinane': 'alum/kyle-kinane.jpg',
      'Ian Karmel': 'alum/ian-karmel.jpg',
      'Willy Vlautin': 'alum/willy-vlautin.jpg',
      'Jon Raymond': 'alum/jon-raymond.jpg',
      'Ferris Jabr': 'alum/ferris-jabr.jpg',
      'Shayla Lawson': 'alum/shayla-lawson.jpg',
      'Anis Mojgani': 'alum/anis-mojgani.jpg',
      'Chelsea Bieker': 'alum/chelsea-bieker.jpg',
      'Olufunke Grace Bankole': 'alum/olufunke-grace-bankole.jpg',
      'Irene Tu': 'alum/irene-tu.jpg',
      'Mohanad Elshieky': 'alum/mohanad-elshieky.jpg',
      'David Gborie': 'alum/david-gborie.jpg',
      'Amy Miller': 'alum/amy-miller.jpg',
      'Erica Berry': 'alum/erica-berry.jpg',
      'Holly Brickley': 'alum/holly-brickley.jpg',
      'Arthur Bradford': 'alum/arthur-bradford.jpg',
      'Leah Sottile': 'alum/leah-sottile.jpg',
      v: {
        'Charles Bradley': { u: 'https://www.youtube.com/watch?v=JBxgUFB-2hM', y: 2017 },
        'Preservation Hall Jazz Band': { u: 'https://www.youtube.com/watch?v=bn6ZVxAaHJQ', y: 2019 },
        'Ray Wylie Hubbard': { u: 'https://www.youtube.com/watch?v=_9jxtUFXWxI', y: 2011 },
        'Ernest Ranglin': { u: 'https://www.youtube.com/watch?v=9Rwqs9Npy70', y: 2015 },
        Tinariwen: { u: 'https://www.youtube.com/watch?v=dj8WN-cYhLc', y: 2015 },
        'King Sunny Adé': { u: 'https://www.youtube.com/watch?v=T5kcOPDbkCs', y: 2016 },
        'Robyn Hitchcock': { u: 'https://www.youtube.com/watch?v=9DHl_oDrUwI', y: 2017 },
        'Built to Spill': { u: 'https://www.youtube.com/watch?v=QE2m5rJ1JCk', y: 2018 },
        'Blind Boys of Alabama': { u: 'https://www.youtube.com/watch?v=eDQNKr-U-OI', y: 2018 },
        'Hailu Mergia': { u: 'https://www.youtube.com/watch?v=HDRp8B_a7RM', y: 2018 },
        'Phil Lesh & The Terrapin Family Band': { u: 'https://www.youtube.com/watch?v=tdemLIiwpAo', y: 2019 },
        'Bonnie “Prince” Billy': { u: 'https://www.youtube.com/watch?v=IjqqqtQdwKA', y: 2024 },
      },
      l: {
        'Mavis Staples': 'Staple Singers lead voice since the 1950s; Rock and Roll Hall of Fame.',
        'Yo La Tengo': 'Hoboken indie-rock trio together since 1984, forty years of restless albums.',
        'Taj Mahal': 'Grammy-winning blues master recording since the 1960s; Blues Hall of Fame.',
        'Steve Earle': 'Outlaw-country songwriter behind “Copperhead Road”; three Grammys.',
        'Iris DeMent': 'Folk songwriter whose “Our Town” and “Let the Mystery Be” are modern standards.',
        'Jonathan Richman': 'Modern Lovers founder; the proto-punk behind “Roadrunner.”',
        GZA: 'Wu-Tang Clan founder; “Liquid Swords” is a hip-hop landmark.',
        'Lee Fields': 'Soul singer recording since 1969, nicknamed “Little JB.”',
        'Marcos Valle': 'Brazilian bossa nova and MPB legend, writing hits since 1963.',
        'Holy Modal Rounders': 'Psychedelic folk pioneers from 1963; played the very first Pickathon.',
        'Charles Bradley': '“Screaming Eagle of Soul,” discovered at 62; one of his final shows.',
        'Preservation Hall Jazz Band': 'New Orleans jazz institution carrying the city’s tradition since 1961.',
        'Ray Wylie Hubbard': 'Texas outlaw-country elder who wrote “Up Against the Wall Redneck Mother.”',
        'Ernest Ranglin': 'Jamaican guitarist who helped invent ska; Order of Jamaica honoree.',
        Tinariwen: 'Grammy-winning Tuareg desert-blues band from Mali, formed in 1979.',
        'King Sunny Adé': 'Nigerian juju music king; first African artist nominated for a Grammy.',
        'Robyn Hitchcock': 'Soft Boys founder and surrealist English songwriter, 40-plus years of records.',
        'Built to Spill': 'Boise indie-rock guitar heroes since 1992, led by Doug Martsch.',
        'Blind Boys of Alabama': 'Gospel group formed in 1939; five Grammys and a Lifetime Achievement Award.',
        'Hailu Mergia': 'Ethiopian jazz keyboardist, rediscovered after decades driving a cab.',
        'Phil Lesh & The Terrapin Family Band': 'Grateful Dead founding bassist; Rock and Roll Hall of Fame.',
        'Bonnie “Prince” Billy': 'Will Oldham’s alias; “I See a Darkness” defined 1990s indie folk.',
      },
    };
    var LEGV = {
      'Mavis Staples': { u: 'https://vimeo.com/40300385', y: 2011 },
      'Yo La Tengo': { u: 'https://vimeo.com/182121580', y: 2016 },
      'Lee Fields': { u: 'https://vimeo.com/28728311/d03dcfd97a', y: 2011 },
      'Charles Bradley': { u: 'https://www.youtube.com/watch?v=JBxgUFB-2hM', y: 2017 },
      'Preservation Hall Jazz Band': { u: 'https://www.youtube.com/watch?v=bn6ZVxAaHJQ', y: 2019 },
      'Ernest Ranglin': { u: 'https://www.youtube.com/watch?v=9Rwqs9Npy70', y: 2015 },
      Tinariwen: { u: 'https://www.youtube.com/watch?v=dj8WN-cYhLc', y: 2015 },
      'King Sunny Adé': { u: 'https://www.youtube.com/watch?v=T5kcOPDbkCs', y: 2016 },
      'Robyn Hitchcock': { u: 'https://www.youtube.com/watch?v=9DHl_oDrUwI', y: 2017 },
      'Built to Spill': { u: 'https://www.youtube.com/watch?v=QE2m5rJ1JCk', y: 2018 },
      'Blind Boys of Alabama': { u: 'https://www.youtube.com/watch?v=eDQNKr-U-OI', y: 2018 },
      'Hailu Mergia': { u: 'https://www.youtube.com/watch?v=HDRp8B_a7RM', y: 2018 },
      'Phil Lesh & The Terrapin Family Band': { u: 'https://www.youtube.com/watch?v=tdemLIiwpAo', y: 2019 },
      'Bonnie “Prince” Billy': { u: 'https://www.youtube.com/watch?v=IjqqqtQdwKA', y: 2024 },
      'Ray Wylie Hubbard': { u: 'https://www.youtube.com/watch?v=_9jxtUFXWxI', y: 2011 },
    };
    var LEGL = {
      'Mavis Staples': 'Staple Singers lead voice since the 1950s; Rock and Roll Hall of Fame.',
      'Yo La Tengo': 'Hoboken indie-rock trio together since 1984, forty years of restless albums.',
      'Taj Mahal': 'Grammy-winning blues master recording since the 1960s; Blues Hall of Fame.',
      'Steve Earle': 'Outlaw-country songwriter behind “Copperhead Road”; three Grammys.',
      'Iris DeMent': 'Folk songwriter whose “Our Town” and “Let the Mystery Be” are modern standards.',
      'Jonathan Richman': 'Modern Lovers founder; the proto-punk behind “Roadrunner.”',
      GZA: 'Wu-Tang Clan founder; “Liquid Swords” is a hip-hop landmark.',
      'Lee Fields': 'Soul singer recording since 1969, nicknamed “Little JB.”',
      'Marcos Valle': 'Brazilian bossa nova and MPB legend, writing hits since 1963.',
      'Holy Modal Rounders': 'Psychedelic folk pioneers from 1963; played the very first Pickathon.',
      'Charles Bradley': '“Screaming Eagle of Soul,” discovered at 62; one of his final shows.',
      'Preservation Hall Jazz Band': 'New Orleans jazz institution carrying the city’s tradition since 1961.',
      'Ray Wylie Hubbard': 'Texas outlaw-country elder who wrote “Up Against the Wall Redneck Mother.”',
      'Ernest Ranglin': 'Jamaican guitarist who helped invent ska; Order of Jamaica honoree.',
      Tinariwen: 'Grammy-winning Tuareg desert-blues band from Mali, formed in 1979.',
      'King Sunny Adé': 'Nigerian juju music king; first African artist nominated for a Grammy.',
      'Robyn Hitchcock': 'Soft Boys founder and surrealist English songwriter, 40-plus years of records.',
      'Built to Spill': 'Boise indie-rock guitar heroes since 1992, led by Doug Martsch.',
      'Blind Boys of Alabama': 'Gospel group formed in 1939; five Grammys and a Lifetime Achievement Award.',
      'Hailu Mergia': 'Ethiopian jazz keyboardist, rediscovered after decades driving a cab.',
      'Phil Lesh & The Terrapin Family Band': 'Grateful Dead founding bassist; Rock and Roll Hall of Fame.',
      'Bonnie “Prince” Billy': 'Will Oldham’s alias; “I See a Darkness” defined 1990s indie folk.',
    };
    var MAPIMG = st.vip && d && d.vipMap ? d.vipMap : 'i/p1439.jpg';
    var dayS = function (on) {
      return (
        'min-height: 40px; padding: 0 ' +
        (phone ? '12' : '18') +
        'px; border-radius: 10px; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; ' +
        (on
          ? 'background: #F2EDE3; color: #12160F; border: 0'
          : 'background: #1A2017; color: #F2EDE3; border: 1px solid #2A3125')
      );
    };
    var starB = function (on, small) {
      var z = small ? 28 : 44;
      return (
        'flex: none; width: ' +
        z +
        'px; height: ' +
        z +
        'px; border-radius: 999px; cursor: pointer; font-size: ' +
        (small ? 13 : 18) +
        'px; display: flex; align-items: center; justify-content: center; ' +
        (on
          ? 'background: #E86F51; color: #12160F; border: 0'
          : 'background: transparent; color: inherit; border: 1px solid ' + (small ? 'rgba(0,0,0,0.55)' : '#727D6B'))
      );
    };
    var pad = phone ? '16px' : '24px';
    var shufS = function (A, salt) {
      A = (A || []).slice();
      if (!self._seed) self._seed = Math.floor(Math.random() * 1e9) + 1;
      var h = self._seed;
      String(salt || '')
        .split('')
        .forEach(function (c) {
          h = (h * 31 + c.charCodeAt(0)) >>> 0;
        });
      var rnd = function () {
        h = (h + 0x6d2b79f5) >>> 0;
        var t = h;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      for (var i = A.length - 1; i > 0; i--) {
        var j = Math.floor(rnd() * (i + 1));
        var x = A[i];
        A[i] = A[j];
        A[j] = x;
      }
      return A;
    };
    var SEA = st.season || 'off',
      noSched = SEA === 'lineup';
    var H2 = R === 'home'; // pk-home2 (Home round 2, tools/home_r2) draws the Home in every season; the older schedule-out Home lives on branch proto/schedule-out-2026 (Dec 8)
    var LUWHEN =
      (st.today ||
        (function () {
          try {
            return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
          } catch (e) {
            return new Date(Date.now() - 8 * 3600e3).toISOString().slice(0, 10);
          }
        })()) < '2027-01-27'
        ? 'January'
        : 'soon';
    var TODAY =
      st.today ||
      (function () {
        try {
          return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
        } catch (e) {
          return new Date(Date.now() - 8 * 3600e3).toISOString().slice(0, 10);
        }
      })();
    // Ticket rounds: dates, names, prices and plans all come from the one settings block (script pk-ticket-settings in the head).
    var TIX = window.pkTix(st.today, SEA),
      RH = TIX.by.holiday,
      RE = TIX.by.early;
    var inHoliday = !!(TIX.cur && TIX.cur.id === 'holiday');
    var saleOpen = SEA !== 'off' || TIX.open,
      saleBefore = !saleOpen && !!(TIX.next && TIX.next.id === 'holiday'),
      saleGap = !saleOpen && !saleBefore;
    var tierName = TIX.show.name;
    var planLine = function (total) {
      var N = Math.max(2, TIX.planN),
        T = Math.round(total * 100),
        d0 = Math.ceil(T / (N * 100)) * 100,
        rest = T - d0,
        k = N - 1,
        p1 = Math.ceil(rest / k),
        pl = rest - p1 * (k - 1),
        mm = function (n) {
          return (
            '$' +
            n
              .toFixed(2)
              .replace(/\.00$/, '')
              .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
          );
        };
      return (
        mm(d0 / 100) +
        ' today, then ' +
        (p1 === pl
          ? k + ' monthly payments of ' + mm(p1 / 100)
          : k === 2
            ? 'monthly payments of ' + mm(p1 / 100) + ' and ' + mm(pl / 100)
            : k - 1 + ' monthly payments of ' + mm(p1 / 100) + ' and one of ' + mm(pl / 100))
      );
    };
    // 2027 price tiers from 2027_Pickathon_Ticket_Prices.xlsx. Columns: Holiday, Early Bird, Line up, Fan, Summer, Discovery, Festival.
    var planFaq = (function () {
      var fp = TIX.rounds.filter(function (r) {
          return r.plans;
        })[0],
        np = TIX.show,
        mm = function (n) {
          return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        };
      return (
        (TIX.plans
          ? 'Yes. '
          : 'Not during the ' + np.name + (fp ? '. Payment plans open with ' + fp.name + ' pricing. ' : '. ')) +
        'Orders over ' +
        mm(TIX.planMin) +
        ' can be split into monthly payments: the first today, the last by ' +
        new Date(TIX.planLast + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) +
        (TIX.planN > 1 ? '. Ordering today, that is ' + TIX.planN + ' payments' : '') +
        '. Your passes are issued when the plan is paid.'
      );
    })(); // the one description of payment plans (Tickets FAQ and Info FAQ)
    // Reminders (on-sale fix 1): there is no text service behind this site yet (PK_SIGNUP.layloEndpoint is blank), so the site only promises what it can do:
    // an email sign-up (sent to the Mailchimp list) and a calendar file the visitor's own phone or computer reminds them with. Set layloEndpoint and the text wording comes back.
    var SMSON = !!((typeof window !== 'undefined' && window.PK_SIGNUP) || {}).layloEndpoint,
      askVia = SMSON ? 'a text or email' : 'an email',
      askVerb = SMSON ? 'text or email' : 'email';
    var pkCal = (function () {
      var N = TIX.next;
      if (!N || SEA !== 'off' || saleOpen) return { show: false, href: '', file: '', label: '' };
      var z = function (n) {
          return (n < 10 ? '0' : '') + n;
        },
        u = function (ms) {
          var D = new Date(ms);
          return (
            D.getUTCFullYear() +
            z(D.getUTCMonth() + 1) +
            z(D.getUTCDate()) +
            'T' +
            z(D.getUTCHours()) +
            z(D.getUTCMinutes()) +
            z(D.getUTCSeconds()) +
            'Z'
          );
        };
      var timed = !!N.time,
        dd = N.day.replace(/-/g, ''),
        nd = new Date(Date.parse(N.day + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10).replace(/-/g, '');
      var what = 'Pickathon 2027 tickets: the ' + N.name + ' opens' + (timed ? ' at ' + N.time : '');
      var L = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Pickathon//Ticket reminder//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:pickathon-2027-' + N.id + '-' + dd + '@pickathon.com',
        'DTSTAMP:' + u(Date.now()),
        timed ? 'DTSTART:' + u(N.at) : 'DTSTART;VALUE=DATE:' + dd,
        timed ? 'DTEND:' + u(N.at + 30 * 60e3) : 'DTEND;VALUE=DATE:' + nd,
        'SUMMARY:' + what,
        'DESCRIPTION:Pickathon 2027\\, Aug 5-8 (gates open Wed\\, Aug 4). Buy at https://pickathon.com',
        'URL:https://pickathon.com',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + what,
        timed ? 'TRIGGER:-PT15M' : 'TRIGGER:PT9H',
        'END:VALARM',
      ]
        .concat(timed ? ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + what, 'TRIGGER:PT0M', 'END:VALARM'] : [])
        .concat(['END:VEVENT', 'END:VCALENDAR']);
      return {
        show: true,
        href: 'data:text/calendar;charset=utf-8,' + encodeURIComponent(L.join('\r\n') + '\r\n'),
        file: 'pickathon-' + N.id + '-sale.ics',
        label: 'Add ' + N.whenS + ' to my calendar →',
      };
    })();
    var TIX2 = R === 'tickets' && !OLD.tickets && SEA !== 'fest' && !st.tixList;
    var PLAN2 = R === 'info' && !OLD.plan && SEA !== 'fest'; // Plan your trip round 2 (script pk-plan2 draws it; tools/plan_r2). The old page stays at ?old=plan and in festival season.   // Tickets round 2 (script pk-tk2 draws it). The old builder stays at ?old=tickets, in festival season, and for the full price list.
    var PR27 = TIX.prices; // prices live in the one settings block (pk-ticket-settings)
    var PCOL = TIX.col;
    var fe27 = function (n) {
        return window.pkWithFee ? window.pkWithFee(n) : n;
      },
      pr27f = function (k) {
        return fe27(pr27(k));
      }; /* A12: displayed prices include the fee */
    var pr27 = function (k) {
        var f = window.pkFeedItem && window.pkFeedItem(k);
        if (f && f.price && typeof f.price.amount === 'number') return f.price.amount / 100;
        var r = PR27[k];
        return r ? Math.ceil(r[PCOL]) : 0;
      },
      /* the site's one price rule (tk2.js P): the live feed if it answered, else the settings block */ m27 = function (
        n
      ) {
        return (
          '$' +
          n
            .toFixed(2)
            .replace(/\.00$/, '')
            .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
        );
      };
    var NBHM = {
      cherryhill: [
        'i/pk-cherryhill-s2.jpg',
        'i/pk-cherryhill-n5.jpg',
        'i/pk-cherryhill-s3.jpg',
        'i/pk-cherryhill-s5.jpg',
        'i/pk-cherryhill-s1.jpg',
        'i/pk-cherryhill-s4.jpg',
      ],
      courtyard: [
        'i/p558.jpg',
        'i/pk-courtyard-20.jpg',
        'i/pk-courtyard-22.jpg',
        'i/pk-pb-courtyard-2025-1.jpg',
        'i/p492.jpg',
      ],
      windmill: [
        'i/r3-home-windmill.jpg',
        'i/pk-windmill-n6.jpg',
        'i/pk-windmill-h1.jpg',
        'i/pk-windmill-n5.jpg',
        'i/pk-windmill-n7.jpg',
        'i/pk-windmill-08.jpg',
      ],
      paddock: [
        'i/r3-home-paddock.jpg',
        'i/pk-pb-paddock-2025-1.jpg',
        'i/pk-paddock-c11.jpg',
        'i/pk-pb-paddock-2025-3.jpg',
        'i/pk-paddock-c7.jpg',
        'i/pk-paddock-c10.jpg',
      ],
      grove: [
        'i/r3-home-grove.jpg',
        'i/p715.jpg',
        'i/pk-grove-n2.jpg',
        'i/pk-pb-grove-2025-1.jpg',
        'i/pk-grove-n4.jpg',
        'i/pk-pb-grove-2025-2.jpg',
      ],
      lucky: [
        'i/r3-home-lucky.jpg',
        'i/pk-lucky-15.jpg',
        'i/pk-lucky-08.jpg',
        'i/pk-lucky-shoulders23.jpg',
        'i/pk-lucky-town16.jpg',
        'i/pk-lucky-04.jpg',
      ],
      market: [
        'i/pk-market-09.jpg',
        'i/p684.jpg',
        'i/pk-market-08.jpg',
        'i/p459.jpg',
        'i/pk-market-22.jpg',
        'i/pk-market-20.jpg',
      ],
      refuge: [
        'i/pk-refuge-15.jpg',
        'i/p665.jpg',
        'i/pk-refuge-14.jpg',
        'i/pk-refuge-06.jpg',
        'i/pk-refuge-01.jpg',
        'i/pk-refuge-12.jpg',
      ],
      orchard: [
        'i/pk-orchard-05.jpg',
        'i/pk-orchard-07.jpg',
        'i/pk-orchard-20.jpg',
        'i/pk-orchard-21.jpg',
        'i/pk-orchard-04.jpg',
      ],
      woods: [
        'i/r3-home-woods.jpg',
        'i/pk-pb-woods-2024-3.jpg',
        'i/pk-woods-12.jpg',
        'i/pk-woods-13.jpg',
        'i/p642.jpg',
        'i/pk-woods-05.jpg',
      ],
      galaxy: [
        'i/pk-galaxy-gel1.jpg',
        'i/pk-galaxy-m2.jpg',
        'i/pk-go-53.jpg',
        'i/pk-galaxy-m8.jpg',
        'i/pk-galaxy-09.jpg',
        'i/pk-galaxy-m6.jpg',
      ],
      farmhouse: [
        'i/pk-farmhouse-24.jpg',
        'i/pk-farmhouse-01.jpg',
        'i/pk-farmhouse-25.jpg',
        'i/pk-farmhouse-13.jpg',
        'i/pk-farmhouse-07.jpg',
      ],
      coyote: [
        'i/pk-coyote-06.jpg',
        'i/pk-coyote-04.jpg',
        'i/pk-coyote-18.jpg',
        'i/pk-coyote-15.jpg',
        'i/pk-coyote-16.jpg',
        'i/pk-coyote-19.jpg',
      ],
      lushcamp: [
        'i/r3-home-lushcamp.jpg',
        'i/pk-lushcamp-04.jpg',
        'i/pk-lushcamp-07.jpg',
        'i/pk-lushcamp-08.jpg',
        'i/pk-lushcamp-01.jpg',
      ],
      wildcamp: [
        'i/pk-wildcamp-09.jpg',
        'i/pk-wildcamp-10.jpg',
        'i/p446.jpg',
        'i/pk-wildcamp-02.jpg',
        'i/pk-wildcamp-08.jpg',
        'i/pk-wildcamp-03.jpg',
      ],
    };
    try {
      window.__pkNBHM = NBHM;
    } catch (e) {}
    var NBI = function (k, first) {
      if (NBHM[k] && NBHM[k].length > 1) return NBHM[k].slice(0, 6);
      var H = d.hoods[k] || {},
        L = [first];
      (H.g || []).forEach(function (g) {
        if (g.i && L.indexOf(g.i) < 0 && L.length < 5 && !(k === 'lucky' && g.i === 'i/pk-lucky-x-2.jpg')) L.push(g.i);
      });
      if (L.length < 5 && H.i && L.indexOf(H.i) < 0) L.push(H.i);
      return L;
    };
    window.pkNBHM = NBHM; // pk-home2 (Home round 2) reads each neighborhood's curated Home photo from here
    var NBR = function (L, off) {
      var n = L.length;
      /* Zale, Nov 19: one crossfade controller (pk-xfade) runs every photo set; the style never changes between renders, so nothing restarts or jumps */ return L.slice(
        1
      ).map(function (im, q) {
        return { i: im, st: n > 1 ? '' : 'display: none' };
      });
    };
    var NBPG = function (k) {
      NBPG._c = NBPG._c || {};
      if (NBPG._c[k] !== undefined) return NBPG._c[k];
      var Y = ((d.days || [])[0] && String(d.days[0].id).slice(0, 4)) || '',
        hs = {},
        K = {};
      (d.stages || []).forEach(function (x) {
        hs[x.id] = x.h;
      });
      (d.sets || []).forEach(function (x) {
        if (hs[x.st] === k && (!Y || String(x.d || x.s || '').slice(0, 4) === Y) && x.l) K[x.l] = (K[x.l] || 0) + 1;
      });
      var ar = d.artists || {};
      Object.keys(ar).forEach(function (id) {
        var A = ar[id];
        if (A && (A.l === 'food' || A.l === 'craft') && k === 'market' && !K[A.l]) K[A.l] = A.l === 'food' ? 0.6 : 0.5;
      });
      if ((k === 'courtyard' || k === 'market') && !K.djs) K.djs = 0.7;
      var LBL = {
        music: 'Music',
        djs: 'DJs',
        family: 'Family',
        wellness: 'Wellness',
        comedy: 'Comedy',
        literary: 'Literary',
        curation: 'Curation',
        food: 'Food',
        craft: 'Craft',
      };
      return (NBPG._c[k] = Object.keys(K)
        .filter(function (x) {
          return LBL[x];
        })
        .sort(function (x, y) {
          return K[y] - K[x];
        })
        .map(function (x) {
          return LBL[x];
        })
        .join(' · '));
    };
    window.__pkNbpg = NBPG; /* Home's neighborhood cards read the same programming line */
    var NBKD = function (k) {
      var t = (d.hoods[k] || {}).k;
      return t === 'stage' ? 'Stage neighborhood' : t === 'camp' ? 'Camping neighborhood' : 'Gathering neighborhood';
    };
    var out = {
      isPhone: phone,
      isDesk: !phone,
      loading: !d,
      canBack:
        (st.stack.length > 1 ||
          ['past', 'act', 'artist', 'hood', 'story', 'page'].indexOf(R) >= 0 ||
          (R === 'mine' && !!st.tmY)) &&
        R !== 'home',
      mineH1: R === 'mine' && /^\d{4}$/.test(String(st.tmY || '')) ? 'Your Pickathon ' + st.tmY : 'My Pickathon',
      menuOpen: st.menu ? 'true' : 'false',
      showMenu: phone && st.menu,
      scrollId: phone ? 'pk-scroll-phone' : 'pk-scroll-desk',
      mainLabel: (function () {
        var c = st.stack[st.stack.length - 1] || {};
        return 'Page ' + st.stack.length + ' ' + (c.r || '') + (c.a || c.h || c.s || c.p || '');
      })(),
      themeCls:
        ({ poster2: 'pkp pkq ', poster: 'pkp pkq ', night: 'pkn ', field: 'pkf ' }[st.look] || '') +
        (st.look === 'field' || st.look === 'green' ? 'pk26' : 'pk27'),
      logoSrc: (function () {
        var L = 'logo27-bat-h.webp';
        /* FULL state (Dec 8): the bat header logo, always */ /* header copies at 360 px wide (shown at most 118 px), Dec 8: 89 KB -> 32 KB on every first visit */ try {
          sessionStorage.setItem('pk.bat', L.indexOf('bat') >= 0 ? '1' : '');
        } catch (e) {}
        return L;
      })(),
      postReveal: true,
      logoAlt: st.look !== 'green' ? 'Pickathon 2027' : 'Pickathon',
      rootStyle: phone
        ? 'position: fixed; top: 0; left: 0; right: 0; bottom: 0; display: flex; flex-direction: column; overflow: hidden; background: #12160F; color: #F2EDE3; font-family: Inter, system-ui, sans-serif; font-size: 15px; line-height: 1.5'
        : 'min-height: 100vh; background: #12160F; color: #F2EDE3; font-family: Inter, system-ui, sans-serif; font-size: 16px; line-height: 1.55',
      mainStyle: phone
        ? 'flex: 1; overflow-x: hidden; overflow-y: ' + (st.cardOpen || st.menu ? 'hidden' : 'auto')
        : '',
      wrapSp: 'max-width: 1280px; margin: 0 auto; padding: 0 ' + pad + '; box-sizing: border-box',
      wrap: 'max-width: 1280px; margin: 0 auto; padding: 0 ' + pad + '; box-sizing: border-box',
      wrapTop:
        'max-width: 1280px; margin: 0 auto; padding: ' +
        (phone ? '20px' : '48px') +
        ' ' +
        pad +
        ' 0; box-sizing: border-box',
      h1Page:
        "margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: " +
        (phone ? '34px' : '60px') +
        '; line-height: 1.02',
      h2:
        "margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: " +
        (phone ? '24px' : '36px') +
        '; line-height: 1.1',
      secHead:
        'display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 8px 16px; margin: ' +
        (phone ? '36px' : '64px') +
        ' 0 16px',
      linkBtn:
        'min-height: 40px; padding: 0; border: 0; background: transparent; color: #9FCB8A; font: inherit; font-weight: 700; cursor: pointer',
      grid4:
        'display: grid; grid-template-columns: repeat(' +
        (phone ? 2 : 4) +
        ', minmax(0, 1fr)); gap: ' +
        (phone ? '10px' : '18px'),
      grid3:
        'display: grid; grid-template-columns: repeat(' +
        (phone ? 1 : 3) +
        ', minmax(0, 1fr)); gap: ' +
        (phone ? '12px' : '20px'),
      gridArtists:
        'display: grid; grid-template-columns: repeat(' +
        (phone ? 2 : 5) +
        ', minmax(0, 1fr)); gap: ' +
        (phone ? '10px' : '16px') +
        '; margin-bottom: 48px',
      gridTix: 'display: grid; grid-template-columns: repeat(' + (phone ? 1 : 2) + ', minmax(0, 1fr)); gap: 12px',
      homeMapBox:
        'margin-top: ' +
        (phone ? '36px' : '64px') +
        '; display: flex; flex-wrap: wrap; background: #1A2017; border: 1px solid #2A3125; border-radius: 20px; overflow: hidden',
      homeMapImg:
        'display: block; ' +
        (phone ? 'width: 100%; height: 260px;' : 'width: 46%; height: 440px;') +
        ' object-fit: cover; object-position: center 60%; background: #E6EBD9',
      goHome: function () {
        self.reset('home');
      },
      shareLink: function (e) {
        try {
          if (window.pkShare) window.pkShare(e);
        } catch (x) {}
      },
      goBack: function () {
        var t = self.state.stack[self.state.stack.length - 1];
        if (t && t.r === 'hood') {
          self.setState({ mapHood: t.h, mapView: 'venue', sheet: true });
          if (typeof SEA !== 'undefined' && SEA === 'fest') {
            self.go('home');
            return;
          }
          if (self.state.stack.length > 1) {
            self.back();
            return;
          }
          /* back goes where you came from, with the same pick and view (Zale, Nov 9 08:32) */ self.go('hoods');
          return;
        }
        self.back();
      },
      goSearch: function () {
        if (R !== 'search') self.go('search');
      },
      searchId2: phone ? 'pk-gq-phone' : 'pk-gq-desk',
      deskBack:
        !phone &&
        (st.stack.length > 1 || R === 'past') &&
        R !== 'home' &&
        R !== 'past' &&
        R !== 'artist' &&
        R !== 'act' &&
        !(R === 'lineup' && st.luArch) &&
        !TIX2 &&
        !PLAN2 /* the Archive carries its own back link */,
      backLabel: (function () {
        var p = st.stack[st.stack.length - 2];
        if (!p) return R === 'past' ? 'home' : '';
        return (
          {
            home: 'home',
            lineup: 'lineup',
            artist: 'artist',
            schedule: 'schedule',
            map: 'map',
            hoods: 'neighborhoods',
            hood: 'neighborhood',
            info: (st.season || 'off') === 'fest' ? 'info' : 'Plan your trip',
            tickets: 'tickets',
            mine: 'My Pickathon',
            stories: 'stories',
            story: 'story',
            page: (st.season || 'off') === 'fest' ? 'info' : 'Plan your trip',
            search: 'search',
          }[p.r] || 'previous page'
        );
      })(),
      goLineup: nav('lineup'),
      goLineupAll: function () {
        self.setState({ lineup: 'music', genre: '', luYear: '2026', luArch: true });
        self.go('lineup', { keepArch: true });
      },
      goMap: function () {
        self.reset('home');
      },
      goHoods: nav('hoods'),
      goTickets: nav('tickets'),
      goMine: nav('mine'),
      goStories: nav('stories'),
      goPast: nav('past'),
      goDisc: function () {
        self.setState({
          archLead: self._pickLead || self._featLead || null,
          luYear: 'disc',
          luArch: true,
          lineup: 'music',
          archT: null,
          archC: null,
          archY: '',
        });
        self.go('lineup', { keepArch: true });
      },
      goWhy: nav('why'),
      bdEye: ((d && d.buildCopy) || {}).eye || '',
      bdNote: ((d && d.buildCopy) || {}).note || '',
      bdShort: ((d && d.buildCopy) || {}).short || '',
      ck: {
        show:
          !st.ckChoice &&
          !TIX2 &&
          R !== 'hoods' &&
          R !== 'hood' /* Zale, Nov 19: no cookie bar over the map or a neighborhood */,
        bottom: phone
          ? R === 'tickets'
            ? 'calc(150px + env(safe-area-inset-bottom, 0px))'
            : 'calc(84px + env(safe-area-inset-bottom, 0px) - var(--pk-gap, 0px))'
          : '0px',
        yes: function () {
          self.setState({ ckChoice: 'yes' });
          try {
            window.localStorage.setItem('pk-ck', 'yes');
          } catch (e) {}
        },
        no: function () {
          self.setState({ ckChoice: 'no' });
          try {
            window.localStorage.setItem('pk-ck', 'no');
          } catch (e) {}
        },
      },
      pv: { show: false },
      ckReset: function () {
        self.setState({ ckChoice: '' });
        try {
          window.localStorage.removeItem('pk-ck');
        } catch (e) {}
      },
      sv: (function () {
        var S = d && d.survey;
        var T =
          st.today ||
          (function () {
            try {
              return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
            } catch (e) {
              return new Date(Date.now() - 8 * 3600e3).toISOString().slice(0, 10);
            }
          })();
        var on = !!(
          S &&
          S.u &&
          !/your-2026-survey/.test(S.u) &&
          (st.stack[st.stack.length - 1] || {}).r === 'home' &&
          (st.season || 'off') === 'off' &&
          T >= S.start &&
          T <= S.end
        );
        return {
          show: on && R === 'home',
          t: on ? S.t : '',
          x: on ? S.x : '',
          u: on ? S.u : '',
          closes: on ? S.closes : '',
        };
      })(),
      ann: (function () {
        var L = (d && d.announce) || [];
        var T =
          st.today ||
          (function () {
            try {
              return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
            } catch (e) {
              return new Date(Date.now() - 8 * 3600e3).toISOString().slice(0, 10);
            }
          })();
        var A = L.filter(function (x) {
          var inD =
            x.id === 'presale-soon'
              ? T >= x.start && saleBefore
              : x.id === 'presale'
                ? inHoliday
                : x.id === 'earlybird'
                  ? !!(TIX.cur && TIX.cur.id === 'early' && T <= x.end)
                  : T >= x.start && T <= x.end;
          return (x.season || []).indexOf(st.season || 'off') >= 0 && inD;
        })
          .map(function (x) {
            if (x.id !== 'presale-soon' && x.id !== 'presale' && x.id !== 'earlybird') return x;
            var y = Object.assign({}, x),
              p3 = m27(pr27f('p3')),
              rg = m27(fe27(Math.ceil(PR27.p3[TIX.regularCol])));
            if (x.id === 'presale-soon') y.t = RH.name + ' opens ' + RH.whenS;
            if (x.id === 'presale') y.t = 'The ' + RH.name + ' is on';
            if (x.id === 'earlybird') {
              y.t = RE.name + ' pricing is on';
              y.sub = TIX.plans ? 'Payment plans are open' : '';
            } else
              y.sub = String(x.sub || '')
                .replace(/\$[\d,.]+, regular \$[\d,.]+/, p3 + ', regular ' + rg)
                .replace(/\$[\d,.]+/, p3);
            return y;
          })
          .sort(function (x, y) {
            return (x.pri || 9) - (y.pri || 9);
          })[0];
        var on = !!(A && (st.stack[st.stack.length - 1] || {}).r === 'home');
        return {
          show: on && R === 'home',
          feature: !!(A && A.feature),
          t: on ? A.t.replace('{left}', A.left || '') : '',
          cta: on ? A.cta : '',
          sub: on ? A.sub || '' : '',
          line: on ? A.short || A.t.replace('{left}', A.left || '') : '',
          hasSub: !!(on && A.sub),
          isUrl: !!(on && A.url),
          isGo: !!(on && !A.url),
          url: on && A.url ? A.url : '',
          go:
            on && A.story
              ? function () {
                  self.go('story', { s: A.story });
                }
              : on && A.page
                ? function () {
                    self.go('page', { p: A.page });
                  }
                : on && A.route
                  ? A.route === 'build'
                    ? function () {
                        self.go('build');
                      }
                    : nav(A.route)
                  : nav('tickets'),
        };
      })(),
      schedEmptyText:
        (st.season || 'off') === 'off'
          ? (LUWHEN === 'January' ? 'The lineup drops early 2027' : 'The 2027 music lineup is coming soon') +
            ', and set times follow in early summer.'
          : 'Set times come out in early summer. Star artists in the lineup now and they’ll drop into My Pickathon with their times when the schedule lands.',
      nl: {
        ph: SMSON ? 'Email or mobile number' : 'Email address',
        ph2: SMSON ? 'you@email.com or 555 123 4567' : 'you@email.com',
        tixAsk: 'Get ' + askVia + ' the moment tickets are on.',
        luAsk: 'Hear the lineup first. We’ll ' + askVerb + ' you the moment it drops, plus the presale link.',
        calShow: pkCal.show,
        calHref: pkCal.href,
        calFile: pkCal.file,
        calLabel: pkCal.label,
        open: !st.nlDone,
        done: !!st.nlDone,
        doneMsg:
          'You’re on the list. We’ll ' +
          (st.nlSms ? 'text' : 'email') +
          ' you ' +
          (SEA === 'off' && !saleOpen
            ? 'when tickets go on sale, and again when the lineup drops.'
            : 'the moment the lineup drops, with the presale link.'),
        genres: ((d && d.genres) || []).map(function (g) {
          var on = (st.nlG || (R === 'lineup' && st.genre ? [st.genre] : [])).indexOf(g.id) >= 0;
          return {
            label: g.n,
            on: on ? 'true' : 'false',
            style:
              'min-height: 40px; padding: 0 12px; border-radius: 999px; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; ' +
              (on
                ? 'background: #12160F; color: #F2EDE3; border: 1px solid #12160F'
                : 'background: transparent; color: #12160F; border: 1px solid #8C947C'),
            pick: function () {
              var a = (self.state.nlG || (R === 'lineup' && self.state.genre ? [self.state.genre] : [])).slice(),
                i = a.indexOf(g.id);
              if (i >= 0) a.splice(i, 1);
              else if (a.length < 3) a.push(g.id);
              self.setState({ nlG: a });
            },
          };
        }),
        email: st.nlEmail || '',
        inv: st.nlErr ? 'true' : 'false',
        err: st.nlErr || '',
        hasErr: !!st.nlErr,
        onEmail: function (e) {
          self.setState({ nlEmail: e && e.target ? e.target.value : '' });
        },
        submit: function () {
          var v = (self.state.nlEmail || '').trim();
          var isPh = /^[+()\d\s.-]{10,}$/.test(v) && v.replace(/\D/g, '').length >= 10;
          if (isPh && !SMSON) {
            self.setState({
              nlErr:
                'We can’t send texts yet. Enter an email address' +
                (pkCal.show ? ', or add the sale to your calendar.' : '.'),
            });
            return;
          }
          if (!isPh && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) {
            self.setState({ nlErr: SMSON ? 'Enter an email address or a mobile number.' : 'Enter an email address.' });
            return;
          }
          if (isPh) {
            try {
              var fds = new URLSearchParams();
              fds.append('PHONE', v);
              fetch(window.PK_SIGNUP.layloEndpoint, { method: 'POST', mode: 'no-cors', body: fds }).catch(
                function () {}
              );
            } catch (e) {}
            self.setState({ nlDone: true, nlErr: '', nlSms: true });
            return;
          }
          var MC = (window.PK_SIGNUP || {}).mailchimpAction;
          if (MC) {
            try {
              var fdm = new URLSearchParams();
              fdm.append('EMAIL', v);
              fdm.append(
                'GENRES',
                (self.state.nlG || (R === 'lineup' && self.state.genre ? [self.state.genre] : [])).join(', ')
              );
              fdm.append('b_29c6a9fab7217f390ebe0a8f9_68c5bda2a2', '');
              fetch(MC, { method: 'POST', mode: 'no-cors', body: fdm }).catch(function () {});
            } catch (e) {}
          }
          self.setState({ nlDone: true, nlErr: '' });
        },
      },
      goBuild: function () {
        self.go('build');
      },
      goVolunteer: function () {
        self.go('page', { p: 'volunteer' });
      },
      goPress: nav('press'),
      goAbout: nav('about'),
      goAccount: nav('account'),
      acctLabel: st.user ? 'Your account' : 'Sign in',
      luH2: LUWHEN === 'January' ? 'The lineup drops early 2027!' : 'The 2027 music lineup is coming soon',
      luHead: LUWHEN === 'January' ? 'The lineup drops early 2027!' : 'The 2027 music lineup is coming soon.',
      lineupTixLink: saleOpen
        ? 'The ' + tierName.replace(/ sale$/i, '') + ' Sale is on now →'
        : saleBefore
          ? 'The ' + RH.name + ' opens ' + RH.whenL + ': remind me →'
          : RE.name + ' pricing opens ' + RE.whenS + ': remind me →',
      pr: (function () {
        if (!st.printing || !d) return { show: false };
        var mine = d.sets.filter(function (x) {
          return stars[x.id];
        });
        return {
          show: true,
          year: d.year || '2026',
          sub: mine.length + ' sets · ' + 'Pendarvis Farm',
          days: d.days
            .map(function (dy) {
              return {
                t: dy.f || dy.n,
                rows: mine
                  .filter(function (x) {
                    return x.d === dy.id;
                  })
                  .sort(function (a, b) {
                    return a.s < b.s ? -1 : 1;
                  })
                  .map(function (x) {
                    var stg = (d.stages || []).filter(function (q) {
                      return q.id === x.st;
                    })[0];
                    var h12 = function (t) {
                      var H = +t.slice(11, 13),
                        M = t.slice(14, 16);
                      return (H % 12 || 12) + (M !== '00' ? ':' + M : '') + (H < 12 ? ' AM' : ' PM');
                    };
                    return { t: h12(x.s) + '–' + h12(x.e), n: d.artists[x.a].n, w: stg ? stg.n : x.st };
                  }),
              };
            })
            .filter(function (g) {
              return g.rows.length;
            }),
        };
      })(),
      mapImg: MAPIMG,
      whenLine: 'Aug 5–8, 2027',
      mastLine: 'Aug 5–8 · Happy Valley, OR',
      whereLine: 'Happy Valley, Oregon',
      whereShort: 'Happy Valley',
      lineupBack: (st.season || 'off') === 'off',
      lineupBackNC:
        (st.season || 'off') === 'off' && !!st.luArch && ['food', 'beverages', 'craft'].indexOf(st.lineup) < 0,
      lineupH1:
        (st.luArch
          ? st.luYear === 'disc' || st.luYear === 'leg' || st.luYear === 'deep'
            ? 'Wait, they played here?'
            : st.luYear
              ? 'Who played in ' + (st.luYear === '1999–2009' ? 'the early years, 1999–2009' : st.luYear)
              : 'The Pickathon Archive'
          : (st.season || 'off') === 'off' && ['food', 'beverages', 'craft'].indexOf(st.lineup) < 0
            ? 'The 2027 lineup'
            : null) ||
        (st.luYear && st.luYear !== 'disc' && st.luYear !== 'leg'
          ? 'Who played in ' + (st.luYear === '1999–2009' ? 'the early years, 1999–2009' : st.luYear)
          : null) ||
        (
          {
            food: {
              h: 'Meet Your Next Festival Craving',
              x: 'Come hungry. Pickathon’s food lineup is bringing smoky barbecue, fresh seafood, bold vegan dishes, and sweet treats to the farm. With returning favorites and newcomers joining the mix, your next great discovery might be between stages.',
              imgs: ['food/4.jpg', 'food/5.jpg', 'food/2.jpg', 'food/1.jpg', 'food/3.jpg'],
            },
            beverages: {
              h: 'Great Music. Good Company. Better Drinks.',
              x: 'With more than 50 beverage partners, Pickathon’s drink lineup pours plenty of Pacific Northwest flavor into your festival weekend. Discover a new favorite and raise a glass to the farm.',
              imgs: ['bev/1.jpg', 'bev/5.jpg', 'bev/3.jpg', 'bev/6.jpg', 'bev/2.jpg', 'bev/4.jpg', 'bev/7.jpg'],
            },
            craft: {
              h: 'Find Your Next Treasure Between Sets',
              x: 'Explore Pickathon’s Craft Marketplace for handmade jewelry, wearable art, vintage finds, and unexpected treasures. Stop by the new Craft Tent near Market Row for makers, artists, community organizations, and hands-on experiences under one roof.',
              imgs: ['craft/2.jpg', 'craft/1.jpg', 'craft/3.jpg'],
            },
          }[st.lineup] || {}
        ).h ||
        ((st.season || 'off') === 'off'
          ? { food: 'Who served in 2026', beverages: 'Who poured in 2026', craft: 'Who made things in 2026' }[
              st.lineup
            ] || 'Who played in 2026'
          : '2027 Lineup'),
      lcat: (function () {
        var c = {
          food: {
            h: 'Meet Your Next Festival Craving',
            x: 'Come hungry. Pickathon’s food lineup is bringing smoky barbecue, fresh seafood, bold vegan dishes, and sweet treats to the farm. With returning favorites and newcomers joining the mix, your next great discovery might be between stages.',
            imgs: ['food/4.jpg', 'food/5.jpg', 'food/2.jpg', 'food/1.jpg', 'food/3.jpg'],
          },
          beverages: {
            h: 'Great Music. Good Company. Better Drinks.',
            x: 'With more than 50 beverage partners, Pickathon’s drink lineup pours plenty of Pacific Northwest flavor into your festival weekend. Discover a new favorite and raise a glass to the farm.',
            imgs: ['bev/1.jpg', 'bev/5.jpg', 'bev/3.jpg', 'bev/6.jpg', 'bev/2.jpg', 'bev/4.jpg', 'bev/7.jpg'],
          },
          craft: {
            h: 'Find Your Next Treasure Between Sets',
            x: 'Explore Pickathon’s Craft Marketplace for handmade jewelry, wearable art, vintage finds, and unexpected treasures. Stop by the new Craft Tent near Market Row for makers, artists, community organizations, and hands-on experiences under one roof.',
            imgs: ['craft/2.jpg', 'craft/1.jpg', 'craft/3.jpg'],
          },
        }[st.lineup];
        if (!c) return { show: false, isFood: false, cls: 'pk-lhero', x: '', first: '', imgs: [] };
        if (st.luYear) return { show: false, isFood: false, cls: 'pk-lhero', x: '', first: '', imgs: [] };
        var cim = shufS(c.imgs, 'lc' + st.lineup);
        return {
          show: true,
          isFood: st.lineup === 'food' || st.lineup === 'beverages',
          cls: 'pk-lhero n' + cim.length,
          x: c.x,
          first: cim[0],
          imgs: cim.slice(1).map(function (u, i) {
            return { u: u, st: 'animation-delay: ' + (i * 5 + 4) + 's' };
          }),
        };
      })(),
      lxKey: LXK,
      lxRetry: function () {
        try {
          location.reload();
        } catch (e) {}
      },
      goPartners: nav('partners'),
      social: ((d && d.social) || []).map(function (x) {
        var k = String(x[0]).toLowerCase();
        var f = {
          isIg: k === 'instagram',
          isTt: k === 'tiktok',
          isFb: k === 'facebook',
          isYt: k === 'youtube',
          isSp: k === 'spotify',
          isAm: k === 'apple music',
          isYm: k === 'youtube music',
          isAz: k === 'amazon music',
          isTd: k === 'tidal',
          isX: k === 'x' || k === 'twitter',
        };
        f.n = x[0];
        f.u = x[1];
        f.noIc = !(f.isIg || f.isTt || f.isFb || f.isYt || f.isSp || f.isAm || f.isYm || f.isAz || f.isTd || f.isX);
        return f;
      }),
      vidW: phone ? '72%' : '280px',
      searchId: phone ? 'pk-q-phone' : 'pk-q-desk',
      toggleMenu: function () {
        self.setState({ menu: !st.menu });
      },
      r: {
        pl: (R === 'hoods' || R === 'hood') && !(R === 'hood' && st.tmY && +st.tmY < 2026),
        tix2: TIX2,
        tix1: R === 'tickets' && !TIX2,
        home2: H2,
        homeOld: R === 'home' && !H2,
        home: R === 'home',
        lx: !!LXK,
        lxfail: (R === 'lineup' || R === 'past' || R === 'act') && !LXK,
        artist: R === 'artist',
        schedule: R === 'schedule',
        map: R === 'map',
        hoods: R === 'hoods',
        hood: R === 'hood',
        info: R === 'info' && !PLAN2,
        plan2: PLAN2,
        tickets: R === 'tickets',
        mine: R === 'mine',
        stories: R === 'stories',
        story: R === 'story',
        page: R === 'page',
        search: R === 'search',
        watch: R === 'watch',
        partners: R === 'partners',
        account: R === 'account',
        build: R === 'build',
        buildstory: R === 'buildstory',
        press: R === 'press',
        about: R === 'about',
        aboutus: R === 'aboutus',
        getinv: R === 'getinv',
        presents: R === 'presents',
      },
    };
    var RVX = function (k, C) {
      var f = window.__pkRV && window.__pkRV[k];
      if (!f) {
        out.rvWait = k;
        return;
      }
      C.out = out;
      f(C);
    }; /* page sections live in 19NN-rv-<page>.js and load with their page (code split, Dec 8) */
    out.clash = { list: [], has: false, more: '' };
    if (R === 'mine' && (SEA === 'sched' || SEA === 'fest') && stars)
      RVX('mineSched', { d: d, out: out, self: self, stars: stars });

    out.bmw = (function () {
      if (!(SEA === 'sched' || SEA === 'fest') || !d || !d.sets || !stars) return { show: false };
      var ovl2 = function (p, q) {
        return p.s < q.e && q.s < p.e;
      };
      var setsOf = function (k) {
        return d.sets.filter(function (x) {
          return x.a === k;
        });
      };
      var AK = {};
      Object.keys(stars).forEach(function (k) {
        if (k.indexOf('a:') === 0 && d.artists[k.slice(2)]) AK[k.slice(2)] = 1;
      });
      d.sets.forEach(function (s) {
        if (stars[s.id]) AK[s.a] = 1;
      });
      var arts = Object.keys(AK).filter(function (k) {
        return setsOf(k).some(function (x) {
          return x.s && x.e;
        });
      });
      if (arts.length < 2) return { show: false };
      var run = function () {
        var opts = arts
          .map(function (k) {
            return {
              k: k,
              c: setsOf(k).filter(function (x) {
                return x.s && x.e;
              }),
            };
          })
          .sort(function (p, q) {
            return p.c.length - q.c.length;
          });
        var chosen = [],
          miss = [];
        opts.forEach(function (o) {
          var pref = o.c.slice().sort(function (p, q) {
            return (stars[q.id] ? 1 : 0) - (stars[p.id] ? 1 : 0) || (p.s < q.s ? -1 : 1);
          });
          var pick = pref.filter(function (x) {
            return !chosen.some(function (z) {
              return ovl2(x, z);
            });
          })[0];
          if (pick) chosen.push(pick);
          else {
            miss.push(o.k);
            chosen.push(pref[0]);
          }
        });
        var s2 = {};
        try {
          s2 =
            JSON.parse(window.localStorage.getItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026') || 'null') ||
            Object.assign({}, self.state.stars || {});
        } catch (e) {
          s2 = Object.assign({}, self.state.stars || {});
        }
        arts.forEach(function (k) {
          setsOf(k).forEach(function (x) {
            delete s2[x.id];
          });
          s2['a:' + k] = true;
        });
        chosen.forEach(function (x) {
          s2[x.id] = true;
        });
        try {
          window.localStorage.setItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026', JSON.stringify(s2));
        } catch (e) {}
        self.setState({
          stars: s2,
          bmwMsg:
            'Done: one set for each of your ' +
            arts.length +
            ' artists' +
            (miss.length
              ? '. ' +
                miss.length +
                ' couldn’t fit without an overlap: ' +
                miss
                  .map(function (k) {
                    return d.artists[k].n;
                  })
                  .join(', ') +
                '.'
              : ', with no overlaps.'),
        });
      };
      return {
        show: true,
        go: run,
        label: '✦ Build my weekend',
        sub:
          'Picks a time for each of your ' +
          arts.length +
          ' artists so nothing overlaps, using another of their sets when two clash.',
        msg: st.bmwMsg || '',
        hasMsg: !!st.bmwMsg,
      };
    })();

    out.share = {
      open: !!st.cardOpen && !!st.cardImg,
      img: st.cardImg || '',
      hint: !!st.cardHint,
      close: function () {
        self.closeCard();
      },
      back: function (e) {
        if (e && e.target === e.currentTarget) self.closeCard();
      },
      keys: function () {},
      go: function () {
        var file = self._cardFile;
        if (!file) {
          try {
            var u0 = self.state.cardImg || '';
            if (u0.indexOf('data:') === 0) {
              var b0 = atob(u0.split(',')[1]),
                n0 = b0.length,
                a0 = new Uint8Array(n0);
              while (n0--) a0[n0] = b0.charCodeAt(n0);
              file = new File([a0], 'my-pickathon.png', { type: 'image/png' });
              self._cardFile = file;
            }
          } catch (e) {}
        }
        var txt =
          (self.state.cardText || 'My Pickathon') +
          ' ' +
          (self.state.cardHook || 'What’s yours?') +
          ' ' +
          (self.state.cardLink || 'https://pickathon.com/my');
        try {
          if (navigator.clipboard && navigator.clipboard.writeText)
            navigator.clipboard.writeText(txt).catch(function () {});
        } catch (e) {}
        try {
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file] }).catch(function (er) {
              if (!er || er.name !== 'AbortError') self.setState({ cardHint: true });
            });
            return;
          }
        } catch (e) {}
        self.setState({ cardHint: true });
      },
      copy: function () {
        var txt =
          (self.state.cardText || 'My Pickathon') +
          ' ' +
          (self.state.cardHook || 'What’s yours?') +
          ' ' +
          (self.state.cardLink || 'https://pickathon.com/my');
        try {
          navigator.clipboard.writeText(txt);
        } catch (e) {}
        self.setState({ copied2: true });
      },
      copyL: st.copied2 ? 'Copied ✓' : 'Copy link + caption',
      tip: 'For Instagram, add the “Add Yours” sticker so friends can share theirs.',
    };
    var nStars = Object.keys(stars).filter(function (k) {
      return k.indexOf('a:') !== 0;
    }).length;
    out.tixCta = saleOpen ? 'Get tickets' : 'Remind me'; /* M9: the same words as Home and the Tickets button */
    var NAV5 = [
      ['home', 'Tickets'],
      ['lineup', 'Lineup'],
      ['hoods', 'Neighborhoods'],
      ['archive', 'Watch'],
      ['more', 'More'],
    ]; /* Zale Nov 28 21:55: same order as the phone tabs */ /* Zale Nov 24 18:20, header_bottom_bar_stars: the same five places on phone and desktop; desktop shows The Farm and Lineup, Tickets is the gold button, Home is the logo, the rest is More */
    var TABSD = {
      off: NAV5,
      lineup: NAV5,
      sched: NAV5,
      fest: [
        ['home', 'Map'],
        ['schedule', 'Schedule'],
        ['mine', 'My Pickathon'],
        ['info', 'Info'],
        ['more', 'More'],
      ],
    }[SEA];
    var deskItems = TABSD.filter(function (t) {
      return (
        t[0] !== 'more' &&
        t[0] !== 'tickets' &&
        !(t[0] === 'home' && SEA !== 'fest') &&
        !(
          t[0] === 'home' &&
          t[1] === 'Home' &&
          (st.vw || (typeof window !== 'undefined' ? window.innerWidth : 1300)) < 1360
        )
      );
    }).map(function (t) {
      return [
        t[0],
        t[0] === 'mine'
          ? '★ My Pickathon' /* no count: a growing count pushed Tickets off the desktop nav at 1280 (Schedule, Nov 13) */
          : t[1],
      ];
    });
    var EXTRA =
      SEA === 'fest'
        ? [
            ['lineup', 'Lineup'],
            ['stories', 'Stories'],
          ]
        : []; /* nothing else in the top bar: Plan, Stories and My Pickathon live under More and the star */
    var VWd = st.vw || (typeof window !== 'undefined' ? window.innerWidth : 1300);
    var nEx = VWd >= 1680 ? 4 : VWd >= 1440 ? 3 : VWd >= 1280 ? 2 : VWd >= 1120 ? 1 : 0;
    if (SEA === 'lineup' || SEA === 'sched') nEx = Math.max(0, nEx - (SEA === 'sched' ? 2 : 1));
    var curEx = EXTRA.filter(function (n, i) {
      return (
        i >= nEx &&
        (R === n[0] ||
          (n[0] === 'hoods' && R === 'hood') ||
          (n[0] === 'stories' && R === 'story') ||
          (n[0] === 'build' && R === 'buildstory') ||
          (n[0] === 'info' && R === 'page') ||
          (n[0] === 'lineup' && (R === 'artist' || R === 'past')))
      );
    });
    var mineIx = deskItems
      .map(function (n) {
        return n[0];
      })
      .indexOf('mine');
    var exAdd = nEx ? EXTRA.slice(0, Math.max(0, nEx - curEx.length)).concat(curEx) : [];
    deskItems =
      mineIx >= 0 ? deskItems.slice(0, mineIx).concat(exAdd, deskItems.slice(mineIx)) : deskItems.concat(exAdd);
    if (SEA !== 'fest') {
      var aIx = deskItems
        .map(function (n) {
          return n[0];
        })
        .indexOf('archive');
      if (aIx >= 0) deskItems.splice(aIx + 1, 0, ['build', 'Build with us']);
    } /* Zale Dec 3 22:00 and Dec 6 09:29: "Build with us" in the desktop menu right after Archive (design_studio-127, design_other_pages-19) */
    var inDesk = {};
    deskItems.forEach(function (n) {
      inDesk[n[0]] = 1;
    });
    out.deskTix = SEA !== 'fest';
    var MG = [
      ['Festival', ['lineup', 'schedule', 'hoods', '@archive', ' watch', 'info', 'stories', 'tickets', 'mine']],
      ['Year-round', ['presents', 'about', 'build', 'partners', ':neighbors', 'press']],
      ['', ['tour']],
    ];
    MG[0][1].splice(
      4,
      1
    ); /* Dec 7 (Zale): Watch is the streaming home (the archive route); the old Watch page leaves the menu */
    var MLAB = {};
    MLAB.lineup = MLAB.lineup || 'Lineup';
    MLAB.schedule = MLAB.schedule || 'Schedule';
    MLAB.hoods = MLAB.hoods || 'All neighborhoods';
    MLAB.info = MLAB.info || (SEA === 'fest' ? 'Info & FAQ' : 'Plan your trip');
    MLAB.tickets = 'Tickets';
    MLAB.mine = 'My Pickathon';
    MLAB.tour = 'Take the tour';
    MLAB.watch = 'Watch';
    MLAB.why = 'Why Pickathon';
    MLAB.about = 'Our story';
    MLAB.build = 'Build with Pickathon';
    MLAB.partners = 'Partners';
    MLAB.press = 'Press';
    MLAB.stories = 'Stories';
    MLAB.past = 'Past years';
    MLAB['@archive'] = 'Watch';
    MLAB[':neighbors'] = 'Neighbors & community';
    MLAB.presents = 'Pickathon Presents';
    var mItems = [],
      moreKeys = {};
    MG.forEach(function (g) {
      var ks = g[1].filter(function (k) {
        if (inDesk[k]) return false;
        if (k === 'schedule' && (SEA === 'off' || SEA === 'lineup')) return false;
        if (k === 'tickets' && out.deskTix) return false;
        return true;
      });
      if (!ks.length) return;
      if (g[0]) mItems.push({ isHead: true, isItem: false, label: g[0] });
      ks.forEach(function (k) {
        moreKeys[k] = 1;
        mItems.push({
          isHead: false,
          isItem: true,
          label: MLAB[k] || k,
          cur:
            R === k ||
            (k === 'hoods' && R === 'hood') ||
            (k === 'stories' && R === 'story') ||
            (k === 'build' && R === 'buildstory') ||
            (k === 'info' && R === 'page') ||
            (k === 'lineup' && (R === 'artist' || R === 'past'))
              ? 'page'
              : 'false',
          go: function () {
            self.setState({ deskMore: false });
            if (k === '@archive') {
              self.setState({ luYear: 'disc', luArch: true, lineup: 'music' });
              self.go('lineup', { keepArch: true });
              return;
            }
            if (k.charAt(0) === ':') {
              self.go('page', { p: k.slice(1) });
              return;
            }
            if (k === 'tour') {
              self.ssOpen();
              return;
            }
            self.reset(k);
          },
        });
      });
    });
    mItems.push({
      isHead: false,
      isItem: true,
      label: st.user ? 'Your account & tickets' : 'Sign in',
      cur: R === 'account' ? 'page' : 'false',
      go: function () {
        self.setState({ deskMore: false });
        self.reset('account');
      },
    }); /* sign-in lives in More and at the top of My Pickathon (Zale Nov 24) */
    var moreOn = Object.keys(moreKeys).some(function (k) {
      return (
        R === k ||
        (k === 'hoods' && R === 'hood') ||
        (k === 'stories' && R === 'story') ||
        (k === 'build' && R === 'buildstory') ||
        (k === 'info' && R === 'page') ||
        (k === 'lineup' && (R === 'artist' || R === 'past'))
      );
    });
    var navSt = function (on) {
      return (
        'min-height: 44px; padding: 0 ' +
        (VWd < 1280 ? '8px' : VWd < 1440 ? '12px' : '18px') +
        '; border: 0; border-top: 3px solid transparent; border-bottom: 3px solid ' +
        (on ? '#D6B54A' : 'transparent') +
        '; border-radius: 0; background: transparent; color: #1E2A1B; font: inherit; font-size: 15px; font-weight: 700; white-space: nowrap; cursor: pointer; opacity: ' +
        (on ? '1' : '0.86')
      );
    };
    out.star = (function () {
      var n = 0;
      try {
        n += Object.keys(stars || {}).length;
      } catch (e) {}
      try {
        n += (st.pstars || []).length;
      } catch (e) {}
      try {
        var xs = JSON.parse(window.localStorage.getItem('pk-xstars-2027') || 'null');
        if (xs) n += Array.isArray(xs) ? xs.length : Object.keys(xs).length;
      } catch (e) {}
      try {
        if (window.__pkStar && window.__pkStar.all) n = window.__pkStar.all().length;
      } catch (e) {}
      return {
        n: n,
        has: n > 0,
        nT: n > 99 ? '99+' : String(n),
        cls: (n > 0 ? 'is-on' : '') + (R === 'mine' ? ' is-here' : ''),
        cur: R === 'mine' ? 'page' : 'false',
        label: n > 0 ? 'My Pickathon, ' + n + (n === 1 ? ' star' : ' stars') : 'My Pickathon',
        go: function () {
          try {
            if (R === 'mine') {
              var ph = window.__pkPreMine;
              if (!ph || /^#\/mine/.test(ph)) ph = '#/';
              window.location.hash = ph;
              return;
            }
            window.__pkPreMine = window.location.hash || '#/';
          } catch (e) {}
          self.reset('mine');
        },
      };
    })(); /* Nov 25 (Zale): tapping the star again closes My Pickathon and returns */
    out.deskAcct = false;
    out.deskBuild = false;
    out.deskBuildCur = 'false';
    out.deskBuildStyle = '';
    out.deskSurveyU = (d && d.survey && d.survey.u) || '';
    out.deskSurvey = !!(out.deskSurveyU && !/your-2026-survey/.test(out.deskSurveyU) && SEA === 'off' && saleBefore);
    out.deskSurveyStyle =
      'display: inline-flex; align-items: center; box-sizing: border-box; min-height: 44px; padding: 0 12px; border-top: 3px solid transparent; border-bottom: 3px solid transparent; color: #1E2A1B; font-size: 15px; font-weight: 700; white-space: nowrap; text-decoration: none; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.86';
    out.deskMore = {
      show: mItems.length > 0,
      isOpen: !!st.deskMore,
      open: st.deskMore ? 'true' : 'false',
      toggle: function () {
        self.setState({ deskMore: !self.state.deskMore });
      },
      style: navSt(moreOn),
      items: mItems,
    };
    var inArchD =
      (R === 'lineup' && !!st.luArch) ||
      R === 'past' ||
      R === 'artist' ||
      R === 'act'; /* Zale Nov 29: past years and artists live in the Archive */
    out.deskNav = deskItems.map(function (n) {
      var on =
        (R === n[0] && !(n[0] === 'lineup' && st.luArch)) ||
        (n[0] === 'hoods' && R === 'hood') ||
        (n[0] === 'archive' && inArchD) ||
        (n[0] === 'stories' && R === 'story') ||
        (n[0] === 'build' && (R === 'build' || R === 'buildstory')) ||
        (n[0] === 'info' && R === 'page') ||
        (n[0] === 'home' && R === 'home');
      return {
        label:
          n[0] === 'hoods'
            ? 'The Farm'
            : n[0] === 'info'
              ? 'Plan'
              : n[1] /* spec 5 and 12 (Zale, Nov 23 23:40): desktop menu names, and the room Listen needs at 1280 */,
        cur: on ? 'page' : 'false',
        go:
          n[0] === 'home'
            ? out.goHome
            : n[0] === 'archive'
              ? function () {
                  openArch();
                }
              : function () {
                  self.reset(n[0]);
                },
        style: navSt(on),
      };
    });
    var TABS = {
      off: [
        ['home', 'Tickets'],
        ['lineup', 'Lineup'],
        ['hoods', 'The Farm'],
        ['archive', 'Watch'],
        ['more', 'More'],
      ],
      lineup: [
        ['home', 'Tickets'],
        ['lineup', 'Lineup'],
        ['hoods', 'The Farm'],
        ['archive', 'Watch'],
        ['more', 'More'],
      ],
      sched: [
        ['home', 'Tickets'],
        ['lineup', 'Lineup'],
        ['hoods', 'The Farm'],
        ['archive', 'Watch'],
        ['more', 'More'],
      ],
      /* Zale Nov 28 21:55: Home and Tickets are one page called Tickets, first tab; then Lineup, The Farm, Archive, More */ fest: [
        ['home', 'Map'],
        ['schedule', 'Schedule'],
        ['mine', 'My Pickathon'],
        ['info', 'Info'],
        ['more', 'More'],
      ],
    }[SEA];
    var inTabs = {};
    TABS.forEach(function (t) {
      inTabs[t[0]] = true;
    });
    var MENU = [
      ['home', 'Home'],
      ['lineup', 'Lineup'],
      ['schedule', 'Schedule'],
      ['hoods', 'All neighborhoods'],
      ['info', SEA === 'fest' ? 'Info & FAQ' : 'Plan your trip'],
      ['stories', 'Stories'],
      ['tickets', 'Tickets'],
      ['mine', SEA === 'off' ? '★ My Pickathon' : 'My Pickathon'],
      ['about', 'Our story'],
      ['build', 'Build with Pickathon'],
      ['partners', 'Partners'],
      ['press', 'Press'],
      ['presents', 'Pickathon Presents'],
      ['account', st.user ? 'Your account & tickets' : 'Sign in'],
      ['tour', 'Take the tour'],
      ['watch', 'Watch'],
      ['search', 'Search'],
    ].filter(function (n) {
      if (n[0] === 'schedule' && (SEA === 'off' || SEA === 'lineup')) return false;
      return !inTabs[n[0]];
    });
    var fP = function (slug) {
      return function () {
        self.go('page', { p: slug });
      };
    };
    out.footContact = function () {
      self.go('page', { p: 'contact-pickathon' });
    };
    out.fnl = (function () {
      var v = st.fnlVal || '';
      var kind = (function () {
        var t = v.trim();
        if (!t) return '';
        if (/[a-zA-Z@]/.test(t)) return 'email';
        return t.replace(/\D/g, '').length >= 3 ? 'phone' : '';
      })();
      var okEmail = /^[^@\s]+@[^@\s.]+\.[^@\s]{2,}$/.test(v.trim());
      var dg = v.replace(/\D/g, '');
      var okPhone = dg.length === 10 || (dg.length === 11 && dg.charAt(0) === '1');
      var valid = kind === 'email' ? okEmail : kind === 'phone' ? okPhone : false;
      var err = st.fnlErr || '';
      var help = err
        ? err
        : kind === 'email'
          ? okEmail
            ? 'Goes to our email list: lineup news and sale alerts, a few a month.'
            : 'That is not a complete email address yet.'
          : kind === 'phone'
            ? !SMSON
              ? 'We can’t send texts yet. Use an email address.'
              : okPhone
                ? 'Goes to the Pickathon text club: lineup drops and sale alerts. Reply STOP any time.'
                : 'A mobile number needs 10 digits.'
            : SMSON
              ? 'Email address or mobile number, either one. We will work out which.'
              : 'Lineup news and sale alerts by email, a few a month.';
      return {
        open: !st.fnlDone,
        done: !!st.fnlDone,
        val: v,
        inv: err || (v && kind && !valid) ? 'true' : 'false',
        border: err ? '#C2703A' : v && kind && valid ? '#9FCB8A' : '#4A5544',
        helpColor: err ? '#F0B66A' : v && kind && valid ? '#9FCB8A' : '#8E887C',
        help: help,
        cta: kind === 'phone' && SMSON ? 'Text me' : 'Sign up',
        doneMsg:
          st.fnlKind === 'phone'
            ? 'You are on the text list. Watch for a welcome text from Pickathon.'
            : 'You are on the email list. We will write when the lineup drops.',
        blurb: 'Lineups, tickets, and other festival updates.',
        onInput: function (e) {
          self.setState({ fnlVal: e && e.target ? e.target.value : '', fnlErr: '' });
        },
        submit: function () {
          var t = (self.state.fnlVal || '').trim();
          if (!t) {
            self.setState({ fnlErr: 'Enter an email address or a mobile number.' });
            return;
          }
          var isEm = /[a-zA-Z@]/.test(t),
            d2 = t.replace(/\D/g, '');
          if (isEm && !/^[^@\s]+@[^@\s.]+\.[^@\s]{2,}$/.test(t)) {
            self.setState({ fnlErr: 'That email address is not complete.' });
            return;
          }
          if (!isEm && !(d2.length === 10 || (d2.length === 11 && d2.charAt(0) === '1'))) {
            self.setState({ fnlErr: 'A US mobile number needs 10 digits.' });
            return;
          }
          if (!isEm && !SMSON) {
            self.setState({ fnlErr: 'We can’t send texts yet. Use an email address.' });
            return;
          }
          try {
            var SG = window.PK_SIGNUP || {},
              fdf = new URLSearchParams();
            if (isEm && SG.mailchimpAction) {
              fdf.append('EMAIL', t);
              fdf.append('b_29c6a9fab7217f390ebe0a8f9_68c5bda2a2', '');
              fetch(SG.mailchimpAction, { method: 'POST', mode: 'no-cors', body: fdf }).catch(function () {});
            } else if (!isEm && SG.layloEndpoint) {
              fdf.append('PHONE', t);
              fetch(SG.layloEndpoint, { method: 'POST', mode: 'no-cors', body: fdf }).catch(function () {});
            }
          } catch (e) {}
          self.setState({ fnlDone: true, fnlKind: isEm ? 'email' : 'phone', fnlErr: '' });
        },
      };
    })();

    var SVC = [
        ['sp', 'Spotify'],
        ['am', 'Apple Music'],
        ['yt', 'YouTube Music'],
        ['az', 'Amazon Music'],
        ['td', 'Tidal'],
      ],
      svc = st.svc || 'sp';
    if (
      !SVC.some(function (x) {
        return x[0] === svc;
      })
    )
      svc = 'sp';
    var svcN = SVC.filter(function (x) {
      return x[0] === svc;
    })[0][1];
    var tagsFor = function (lid) {
        return lid === 'music' ? (d && d.genres) || [] : ((d && d.tags) || {})[lid] || [];
      },
      tagsOf = function (a) {
        var A0 = d.artists[a] || {};
        return (A0.l === 'music' ? A0.gn : A0.gt) || A0.gn || A0.gt || [];
      };
    var topSongs = function (a) {
      var A0 = d.artists[a] || {};
      var q = encodeURIComponent(A0.n || '');
      if (svc === 'sp')
        return A0.sp ? 'https://open.spotify.com/artist/' + A0.sp : 'https://open.spotify.com/search/' + q;
      if (svc === 'am') return 'https://music.apple.com/us/search?term=' + q;
      if (svc === 'yt') return 'https://music.youtube.com/search?q=' + q;
      if (svc === 'td') return 'https://tidal.com/search?q=' + q;
      return 'https://music.amazon.com/search/' + q;
    };
    out.lsn = (function () {
      var PL = (d && d.playlists) || {};
      var all = (PL.main ? [Object.assign({ main: true }, PL.main)] : []).concat(PL.more || []).concat(
        (PL.past || []).map(function (x) {
          return Object.assign({ past: true }, x);
        })
      );
      var li = Math.min(st.plI || 0, Math.max(0, all.length - 1));
      if (all[li] && !all[li][svc] && !all[li].main) li = 0;
      var P0 = all[li] || {};
      var has = !!P0[svc];
      var qn = /pickathon/i.test(P0.n || '') ? P0.n || '' : 'Pickathon ' + (P0.n || ''),
        qe = encodeURIComponent(qn);
      var u = has
        ? P0[svc]
        : {
            sp: P0.sp || '',
            td: 'https://tidal.com/search?q=' + qe,
            am: 'https://music.apple.com/us/search?term=' + qe,
            yt: 'https://music.youtube.com/search?q=' + qe,
            az: 'https://music.amazon.com/search/' + qe,
          }[svc] ||
          P0.sp ||
          '';
      return {
        lists: all
          .map(function (p, k) {
            return {
              i: String(k),
              n: p.main
                ? SEA === 'off'
                  ? 'The 2026 lineup'
                  : 'Last summer’s lineup (2026)'
                : p.past
                  ? 'Past summers · ' + p.n
                  : p.n || 'Playlist',
              sel: k === li,
              ok: !!p[svc] || !!p.main,
            };
          })
          .filter(function (x) {
            return x.ok;
          }),
        allRaw: all,
        follow: (PL.follow || {})[svc] || '',
        onlySp: all.filter(function (p) {
          return !p.main && !p[svc];
        }).length,
        svcs: SVC.map(function (x) {
          return { id: x[0], label: x[1], sel: x[0] === svc };
        }),
        onList: function (e) {
          var pi = +(e && e.target ? e.target.value : 0);
          if (!self._appMode && !self._noEmbed && self.state.lbSrc) {
            self.playList(pi);
          } else {
            self.setState({ plI: pi });
          }
          setTimeout(function () {
            self.syncPlayer();
          }, 80);
        },
        onSvc: function (e) {
          var v = e && e.target ? e.target.value : 'sp';
          if (['sp', 'am', 'yt', 'az', 'td'].indexOf(v) < 0) v = 'sp';
          self.setState({ svc: v });
          setTimeout(function () {
            self.syncPlayer();
          }, 80);
          if (!self._appMode && !self._noEmbed && self.state.lbSrc) {
            setTimeout(function () {
              self.playList(self.state.plI || 0);
            }, 140);
          }
          try {
            window.localStorage.setItem('pk-svc', v);
          } catch (x) {}
        },
        u: u,
        plName: P0.main ? 'The 2026 lineup' : P0.n || 'Playlist',
        svcName: (SVC.filter(function (x) {
          return x[0] === svc;
        })[0] || ['', 'Spotify'])[1],
        note: has || !P0.sp ? P0.d || '' : svc === 'td' ? 'Searches Tidal for it' : 'This one is on Spotify for now',
      };
    })();
    out.ss = (function () {
      var ssUiOn = !!st.ssUi || !!st.ssPause || !!st.ssMusic || !!st.ssFO;
      var L = ((d && d.screensaver) || []).concat(self._ssPool || []),
        M = self._ssd || {};
      if (!self._ssOrd || self._ssOrd.length !== L.length) {
        var o = L.map(function (x, i) {
          return i;
        });
        for (var i = o.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = o[i];
          o[i] = o[j];
          o[j] = t;
        }
        self._ssOrd = o;
      }
      var F = st.ssF || 'all',
        BK = (d && d.tourBest) || [];
      if (F === 'best' && !BK.length)
        F = 'all'; /* Zale, Nov 15: the tour opens on the curated best set, hero shots first */
      var list = (
        F === 'best'
          ? BK.map(function (k) {
              return L.filter(function (x) {
                return x.k === k;
              })[0];
            })
          : self._ssOrd.map(function (i) {
              return L[i];
            })
      ).filter(function (x) {
        return (
          x &&
          (M[x.k] || x.u) &&
          (F === 'all' ||
            F === 'best' ||
            (F === 'night' ? x.night : F === 'day' ? !x.night : F === 'builds' ? x.b : x.h === F))
        );
      });
      var n = list.length,
        i = n ? (((st.ssI || 0) % n) + n) % n : 0,
        it = list[i],
        UK = function (k) {
          if (M[k]) return M[k];
          var o = L.filter(function (x) {
            return x.k === k;
          })[0];
          return o && o.u ? o.u : '';
        },
        pv = st.ssPrevK && UK(st.ssPrevK) && (!it || st.ssPrevK !== it.k) ? UK(st.ssPrevK) : '';
      var hn = function (h) {
        return h && d.hoods[h] ? d.hoods[h].n : 'Pendarvis Farm';
      };
      var bP = function (it) {
        var H = d.hoods[it.h] || {};
        if ((it.y || '2026') === '2026')
          return {
            b: H.b || '',
            de:
              (H.crl || [])
                .filter(function (c) {
                  return /Design|Architect/i.test(c[0]);
                })
                .map(function (c) {
                  return c[1];
                })[0] ||
              H.de ||
              '',
            bu:
              (H.crl || [])
                .filter(function (c) {
                  return /Build/i.test(c[0]);
                })
                .map(function (c) {
                  return c[1];
                })[0] ||
              H.bu ||
              '',
            nx: H.nx || '',
          };
        var p =
          (H.pb || []).filter(function (x) {
            return x.y === it.y;
          })[0] || {};
        return { b: p.b || '', de: p.de || '', bu: p.bu || '', nx: p.pt || '' };
      };
      var bT = function (it) {
        var p = bP(it);
        return (it.y || '2026') + (p.b ? ': ' + p.b : '');
      };
      var bR = function (it) {
        var p = bP(it),
          w = [];
        if (p.de) w.push({ k: 'Design', v: p.de });
        if (p.bu && p.bu !== p.de) w.push({ k: 'Built by', v: p.bu });
        w.push({
          k: 'Where it went',
          v: p.nx ? (/^Stays/.test(p.nx) ? 'Stays on the farm' : p.nx) : 'Materials donated downstream',
        });
        return w;
      };
      var bW = function (it) {
        return bR(it)
          .map(function (r) {
            return r.k + ': ' + r.v;
          })
          .join(' · ');
      };
      var cnt = {};
      L.forEach(function (x) {
        if (x.h) cnt[x.h] = (cnt[x.h] || 0) + 1;
      });
      var fl = (BK.length ? [['best', 'The best']] : []).concat(
        [
          ['all', 'Everything'],
          ['builds', 'The builds'],
          ['night', 'Night'],
          ['day', 'Day'],
        ].concat(
          Object.keys(cnt)
            .filter(function (h) {
              return cnt[h] >= 8 && d.hoods[h];
            })
            .sort(function (a, b) {
              return cnt[b] - cnt[a];
            })
            .map(function (h) {
              return [h, d.hoods[h].n];
            })
        )
      );
      var go = function (step) {
        return function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          self.ssStep(step);
        };
      };
      var embedH0 = '152';
      var EMB = (function () {
        var u = (out.lsn && out.lsn.u) || '';
        if (/open\.spotify\.com\/playlist\//.test(u))
          return (
            u.replace('open.spotify.com/playlist/', 'open.spotify.com/embed/playlist/').split('?')[0] +
            '?utm_source=generator&theme=0'
          );
        var tm = u.match(/tidal\.com\/(?:browse\/)?playlist\/([\w-]+)/);
        if (tm) return 'https://embed.tidal.com/playlists/' + tm[1];
        if (/music\.apple\.com\/.*playlist/.test(u)) return u.replace('music.apple.com', 'embed.music.apple.com');
        var m = u.match(/[?&]list=([\w-]+)/);
        if (/youtube\.com/.test(u) && m) return 'https://www.youtube.com/embed/videoseries?list=' + m[1];
        return '';
      })();
      self._emb = EMB;
      self._embU = (out.lsn && out.lsn.u) || '';
      self._embN = (out.lsn && out.lsn.svcName) || 'your app';
      embedH0 = /youtube/.test(EMB) ? '200' : /apple/.test(EMB) ? '175' : '152';
      return {
        show: !!st.ss,
        hasCur: !!it,
        cur: it ? M[it.k] || it.u || '' : '',
        alt: it ? hn(it.h) + ', photo by ' + it.by : '',
        where: it
          ? (it.y || '2026') === '2026'
            ? hn(it.h) + (it.b && F === 'builds' ? ' · ' + bT(it) : '')
            : (it.nm ? it.nm + ' · ' + (it.y || '') : hn(it.h) + (it.b && F === 'builds' ? ' · ' + bT(it) : '')) +
              (it.band ? ' · ' + it.band : '')
          : '' /* design_studio-23 (2): 2026 frames name the place only, never a 2026 act */,
        teamRows:
          it && it.b && F === 'builds'
            ? it.tr
              ? it.tr.map(function (r) {
                  return { k: r[0], v: r[1] };
                })
              : it.t
                ? [{ k: 'Private build', v: it.t.replace(/^Private build · /, '') }]
                : bR(it)
            : [],
        team: it && it.b && F === 'builds' ? it.t || bW(it) : '',
        hasTeam: !!(it && it.b && F === 'builds' && (it.t || bW(it))),
        by: it
          ? /^(temp|infrastructure|\d{4}$)/i.test(it.by || '') || /-.*-/.test(it.by || '')
            ? ''
            : it.by || ''
          : '',
        credit: it
          ? /^(temp|infrastructure|\d{4}$)/i.test(it.by || '') || /-.*-/.test(it.by || '') || !it.by
            ? ''
            : 'Photo: ' + it.by
          : '',
        /* Zale Nov 19 00:19: the band on top, then the neighborhood's emblem with "Cherry Hill 2019" (no "Pickathon") */
        act: it && F !== 'builds' ? it.band || it.nm || '' : '',
        hasAct: !!(it && F !== 'builds' && (it.band || it.nm)),
        noAct: !(it && F !== 'builds' && (it.band || it.nm)),
        place: it ? hn(it.h) + (it.y ? ' ' + it.y : '') : '',
        ic: it && d.hoods[it.h] ? d.hoods[it.h].icw || 'ic2/' + it.h + '.png' : '',
        hasIc: !!(it && d.hoods[it.h]),
        yr: it ? it.y || '' : '',
        hasPrev: !!pv,
        prev: pv,
        delay: '-' + Math.min(9, Math.max(0, (Date.now() - (st.ssT0 || Date.now())) / 1000)).toFixed(2) + 's',
        playing: !!st.lbSrc,
        playingWhat: st.lbWhat || (out.lsn ? out.lsn.plName : ''),
        inline: false,
        popup: false,
        spNote: /spotify/.test(EMB),
        embed: EMB,
        embedH: embedH0,
        panelTop: phone ? 'calc(130px + env(safe-area-inset-top, 0px))' : '74px',
        keepInline: !!st.ssPlay && !!EMB && !!st.ssInline,
        playerH: st.ss ? embedH0 : /spotify/.test(EMB) ? '80' : embedH0,
        playerBox: st.ss
          ? 'position: fixed; right: 18px; bottom: calc(74px + env(safe-area-inset-bottom, 0px)); z-index: 310; width: min(380px, calc(100% - 36px))'
          : 'position: fixed; left: 12px; right: 12px; bottom: calc(' +
            (phone ? '72px' : '16px') +
            ' + env(safe-area-inset-bottom, 0px)); z-index: 55; max-width: 420px; margin: 0 auto',
        playNote: EMB
          ? 'Plays in the site’s own player and keeps going after the slideshow. One player for the whole site.'
          : 'Opens ' +
            (out.lsn ? out.lsn.plName : 'the playlist') +
            ' in ' +
            (out.lsn ? out.lsn.svcName : 'your app') +
            '. Come back here and the photos keep running.',
        playLabel:
          EMB && !self._appMode
            ? st.lbSrc === EMB
              ? '▶︎ Playing here'
              : '▶︎ Play here'
            : '▶︎ Play in ' + (out.lsn ? out.lsn.svcName : 'your music app') + ' ↗',
        canEmbed: !!EMB,
        canPlay: !!(out.lsn && out.lsn.u),
        stopMusic: function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          try {
            if (self._musicWin && !self._musicWin.closed) self._musicWin.close();
          } catch (x) {}
          self._musicWin = null;
          self.setState({ ssPlay: false, ssMusic: false, ssInline: false, lbSrc: '', lbWhat: '' });
          setTimeout(function () {
            self.syncPlayer();
          }, 0);
        },
        svcName: out.lsn ? out.lsn.svcName : '',
        openLabel: EMB
          ? 'Open in ' + (out.lsn ? out.lsn.svcName : 'your app') + ' instead'
          : '▶︎ Play in ' + (out.lsn ? out.lsn.svcName : 'your app'),
        musicOpen: !!st.ssMusic,
        musicOpenA: st.ssMusic ? 'true' : 'false',
        musicLabel: st.lbSrc ? 'Music on' : 'Music',
        musicBg: st.lbSrc ? '#D6B54A' : '#F2EDE3',
        musicToggle: function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          self.setState({ ssMusic: !self.state.ssMusic, ssFO: false });
        },
        musicMain: function (e) {
          out.ss.musicToggle(e);
        },
        showPick: false,
        filtToggle: function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          self.setState({ ssFO: !self.state.ssFO, ssMusic: false });
        },
        filtOpen: !!st.ssFO,
        filtOpenA: st.ssFO ? 'true' : 'false',
        curFilter: (function () {
          var f0 = fl.filter(function (f) {
            return f[0] === F;
          })[0];
          var t = f0 ? f0[1] : 'Everything';
          return t === 'Everything' ? 'The whole farm' : t;
        })(),
        play: function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          if (true) {
            try {
              window.localStorage.setItem('pk-music-used', '1');
            } catch (x) {}
            self.setState({ musicUsed: true });
            var mu = (out.lsn && out.lsn.u) || EMB;
            if (EMB) {
              self.setState({
                lbSrc: EMB,
                lbH: /spotify/.test(EMB) ? 80 : /apple/.test(EMB) ? 175 : 200,
                lbWhat: out.lsn ? out.lsn.plName : '',
                lbOpen: false,
                ssMusic: false,
              });
              return;
            }
            try {
              if (window.__pkOpenMusic) window.__pkOpenMusic(mu);
              else window.open(mu, '_blank');
            } catch (x) {}
            self.setState({ ssMusic: false });
            return;
          }
          var w = null;
          try {
            if (self._musicWin && !self._musicWin.closed) self._musicWin.close();
            var sa = false;
            try {
              sa =
                !!(window.navigator && window.navigator.standalone) ||
                (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
            } catch (x2) {}
            if (phone || sa) throw 0;
            var sw = (window.screen && window.screen.availWidth) || 1200;
            w = window.open(
              EMB,
              'pkMusic',
              'popup=yes,width=420,height=' +
                (/youtube/.test(EMB) ? '300' : '560') +
                ',left=' +
                Math.max(0, sw - 460) +
                ',top=60'
            );
          } catch (x) {
            w = null;
          }
          self._musicWin = w;
          self.setState({ ssPlay: true, ssMusic: false, ssInline: !w });
          setTimeout(function () {
            self.syncPlayer();
          }, 60);
        },
        stop: function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
        },
        onFilter: function (e) {
          var v = e && e.target ? e.target.value : 'all';
          self.setState({ ssF: v, ssI: 0, ssPrevK: '', ssT0: Date.now() });
          self.ssTick();
        },
        backHide: phone ? 'display: none; ' : '',
        capRow:
          'position: absolute; left: ' +
          (phone ? '16px' : '24px') +
          '; right: ' +
          (phone ? '16px' : '24px') +
          '; bottom: calc(' +
          (ssUiOn ? '86px' : phone ? '16px' : '20px') +
          ' + env(safe-area-inset-bottom, 0px)); transition: bottom .25s; display: flex; flex-direction: ' +
          (phone ? 'column' : 'row') +
          '; justify-content: space-between; align-items: ' +
          (phone ? 'flex-start' : 'flex-end') +
          '; gap: ' +
          (phone ? '6px' : '16px') +
          '; color: #F2EDE3; text-shadow: 0 1px 3px rgba(0,0,0,0.7)',
        capGrid:
          'display: grid; grid-template-columns: ' +
          (phone ? '1fr' : 'auto 1fr') +
          '; gap: ' +
          (phone ? '0 0' : '2px 12px') +
          '; max-width: 760px; margin: 6px 0 4px; font-size: ' +
          (phone ? '14px' : '15px'),
        gradH: phone ? '62%' : F === 'builds' ? '45%' : '160px',
        ctlGroup:
          'display: flex; flex-wrap: nowrap; align-items: center; justify-content: center; gap: 14px; min-width: 0' +
          (phone ? '; flex: 1 1 auto; order: 1' : ''),
        closeSt: phone ? 'order: 2; ' : '',
        closePad: phone ? '0' : '18px',
        closeLabel: phone ? '✕' : '✕ Close',
        panelBot: 'calc(' + (phone ? '80px' : '84px') + ' + env(safe-area-inset-bottom, 0px))',
        showLab:
          'display: inline-flex; align-items: center; gap: 8px; color: #E6E0D3; font-size: 14px; font-weight: 700' +
          (phone ? '; flex: 1; min-width: 0' : ''),
        showTxt: phone ? 'position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)' : '',
        embedVis: st.ssUi || st.ssPause ? 'opacity: 1' : 'opacity: 0.4',
        loading: !n,
        count: '',
        ui: !!st.ssUi || !!st.ssPause || !!st.ssMusic || !!st.ssFO,
        cursor: st.ssUi ? 'default' : 'none',
        open: function () {
          self.ssOpen();
        },
        close: function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          self.ssClose();
        },
        back: go(-1),
        fwd: go(1),
        toggle: function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          self.setState({ ssPause: !self.state.ssPause });
          self.ssTick();
        },
        toggleLabel: st.ssPause ? 'Play' : 'Pause',
        toggleIcon: st.ssPause ? '▶︎' : 'II',
        wake: function () {
          self.ssWake();
        },
        skip: function () {
          var c = (self._ssSkipN = (self._ssSkipN || 0) + 1);
          if (c < 30)
            setTimeout(function () {
              self.ssStep(1);
            }, 50);
        },
        filters: fl.map(function (f) {
          var on = F === f[0];
          return {
            id: f[0],
            sel: on,
            label: f[1],
            on: on ? 'true' : 'false',
            style:
              'min-height: 36px; padding: 0 12px; border-radius: 999px; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; ' +
              (on
                ? 'background: #F2EDE3; color: #12160F; border: 0'
                : 'background: rgba(0,0,0,0.4); color: #F2EDE3; border: 1px solid rgba(242,237,227,0.5)'),
            pick: function (e) {
              if (e && e.stopPropagation) e.stopPropagation();
              self.setState({ ssF: f[0], ssI: 0, ssPrevK: '', ssT0: Date.now(), ssFO: false });
              self.ssTick();
            },
          };
        }),
      };
    })();
    out.foot = [
      [
        'Plan',
        [
          ['Tickets and prices', nav('tickets')],
          ['Getting here', fP('traveling-to-pickathon')],
          ['Camping', fP('camping')],
          ['What to pack', fP('what-to-bring-to-pickathon')],
          ['Accessibility', fP('ada-info')],
        ],
      ],
      [
        'Pickathon',
        [
          ['Neighbors & community', fP('neighbors')],
          ['Our story', nav('about')],
          ['Pickathon Presents', nav('presents')],
          ['The Pickathon Archive', nav('past')],
          ['Neighborhoods', nav('hoods')],
          ['Stories', nav('stories')],
        ],
      ],
      [
        'Work with us',
        [
          ['Build with Pickathon', nav('build')],
          ['Partners', nav('partners')],
          ['Work trade', fP('volunteer')],
          [
            'Vendors',
            function () {
              self.go('story', { s: 44005 });
            },
          ],
          [
            'Contact us',
            function () {
              self.go('page', { p: 'contact-pickathon' });
            },
          ],
        ],
      ],
    ].map(function (c) {
      return {
        t: c[0],
        links: c[1].map(function (l) {
          return { t: l[0], go: l[1] };
        }),
      };
    });
    out.phoneMenu = (function () {
      var have = {};
      MENU.forEach(function (n) {
        have[n[0]] = n[1];
      });
      var pg = function (slug, lab) {
        return [':' + slug, lab];
      };
      var G = [
        ['Festival', ['home', 'lineup', 'schedule', 'hoods', ['@archive', 'Watch'], 'info', 'stories']],
        ['Year-round', ['presents', 'about', 'build', 'partners', pg('neighbors', 'Neighbors & community'), 'press']],
        ['You', ['tickets', 'mine', 'account', 'search', 'tour']],
      ];
      var out0 = [];
      G.forEach(function (g) {
        var items = g[1]
          .map(function (k) {
            return typeof k === 'string' ? (have[k] ? [k, have[k]] : null) : k;
          })
          .filter(Boolean);
        if (!items.length) return;
        out0.push({ isHead: true, isItem: false, label: g[0] });
        items.forEach(function (n) {
          out0.push({
            isHead: false,
            isItem: true,
            label: n[1],
            go: function () {
              if (n[0] === '@archive') {
                self.setState({ menu: false, luYear: 'disc', luArch: true, lineup: 'music' });
                self.go('lineup', { keepArch: true });
                return;
              }
              if (n[0] === 'tour') {
                self.setState({ menu: false });
                self.ssOpen();
                return;
              }
              if (n[0].charAt(0) === ':') {
                self.setState({ menu: false });
                self.go('page', { p: n[0].slice(1) });
                return;
              }
              self.reset(n[0]);
            },
          });
        });
      });
      return out0;
    })();
    var inArch =
      (R === 'lineup' && !!st.luArch) ||
      R === 'past' ||
      R === 'artist' ||
      R === 'act'; /* Zale Nov 29: every past year and artist lives in the Archive */
    var openArch = (window.__pkOpenArch = function () {
      self.setState({ menu: false, luArch: true, luYear: 'all', lineup: 'music', archLead: null });
      self.go('lineup', { keepArch: true, arch: 'all' });
    }); /* Zale Nov 29: the Archive is its own page (lx screen arc) */
    out.tabs = TABS.map(function (t) {
      var k = t[0];
      var on =
        k === 'more'
          ? !!st.menu
          : !st.menu &&
            ((R === k && !(k === 'lineup' && inArch)) ||
              (k === 'archive' && inArch) ||
              (k === 'home' && (R === 'hood' || R === 'hoods') && SEA === 'fest') ||
              (k === 'hoods' && R === 'hood') ||
              (k === 'stories' && R === 'story') ||
              (k === 'build' && R === 'buildstory') ||
              (k === 'info' && R === 'page'));
      if (on) self._curTab = k;
      return {
        iMap: k === 'home' && SEA === 'fest',
        iHome: false,
        iArch: k === 'archive',
        iLineup: k === 'lineup',
        iSched: k === 'schedule',
        iTix: k === 'tickets' || (k === 'home' && SEA !== 'fest'),
        iMine: k === 'mine',
        iStories: k === 'stories',
        iHoods: k === 'hoods',
        iInfo: k === 'info',
        iMore: k === 'more',
        label: t[1],
        cur: on ? 'page' : 'false',
        go: function () {
          if (k === 'more') {
            self.setState({ menu: !self.state.menu });
            return;
          }
          if (k === 'archive') {
            openArch();
            return;
          }
          if (self.state.archTab) self.setState({ archTab: false });
          var cur = self._curTab;
          if (k === 'home' && SEA !== 'fest') {
            self.reset(k);
            setTimeout(function () {
              if (window.__pkToStep3) window.__pkToStep3();
            }, 120);
            return;
          } /* the Tickets tab lands on step 3 (testing review) */
          if (cur === k) {
            self.reset(k);
            return;
          }
          /* Zale Nov 15: Home is always the Home page, never a remembered inner page like About */ var mn =
            document.querySelector('main');
          self._tabMem = self._tabMem || {};
          if (cur) self._tabMem[cur] = { stack: (self.state.stack || []).slice(), top: mn ? mn.scrollTop : 0 };
          var mm = self._tabMem[k];
          if (mm && mm.stack && mm.stack.length) {
            self.setState({ stack: mm.stack, menu: false });
            self.announce();
            setTimeout(function () {
              var m2 = document.querySelector('main');
              if (m2) m2.scrollTop = mm.top || 0;
            }, 60);
          } else self.reset(k);
        },
        style:
          'min-height: 52px; min-width: 0; padding: 0 2px; border: 0; border-radius: 0; margin-top: -4px; padding-top: 4px; background: ' +
          (on ? 'linear-gradient(#D6B54A,#D6B54A) top center / 26px 3px no-repeat' : 'transparent') +
          '; font: inherit; font-size: 11.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: -0.01em; font-weight: 700; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: ' +
          (on ? '#F2EDE3' : '#9C9788') +
          '',
      };
    });
    var curT = st.stack[st.stack.length - 1];
    out.showWord =
      R === 'home' ||
      (st.stack.length <= 1 &&
        ['past', 'act', 'artist', 'hood', 'story', 'page'].indexOf(R) < 0 &&
        !(
          R === 'mine' && !!st.tmY
        )); /* Gate 1 fix 3 (QC Q2): a cold-loaded deep link (#/hood/woods) has a back arrow + title, so it must not also draw the home wordmark (doubled logo, clipped header) */
    out.phoneTitle0 =
      {
        lineup: 'Lineup',
        artist: 'Artist',
        schedule: 'Schedule',
        map: 'Map',
        hoods: 'Neighborhoods',
        hood: 'Neighborhood',
        info: SEA === 'fest' ? 'Info' : 'Plan your trip',
        tickets: 'Tickets',
        mine: 'My Pickathon',
        stories: 'Stories',
        story: 'Story',
        page: SEA === 'fest' ? 'Info' : 'Plan your trip',
        search: 'Search',
        home: 'Home',
        past: 'Lineup',
        watch: 'Watch',
        partners: 'Partners',
        account: 'Your Pickathon',
        build: 'Build with Pickathon',
        press: 'Press',
        about: 'Our story',
        aboutus: 'About Pickathon',
        getinv: 'Get involved',
        why: 'Why Pickathon',
        act: 'Artist',
        presents: 'Pickathon Presents',
      }[curT.r] || '';
    out.phoneTitle = out.phoneTitle0;
    if (R === 'lineup' && st.luArch)
      out.phoneTitle = 'Watch'; /* Dec 7 (Zale): the streaming home is called Watch; same route */ // design_studio-23 (4)
    out.dayRowS =
      'display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0 10px' +
      (R === 'schedule' && (noSched || SEA === 'off')
        ? '; position: sticky; top: ' +
          (phone ? '60px' : '84px') +
          '; z-index: 3; background: #12160F; padding: 8px 0; box-shadow: 0 8px 12px -8px rgba(0,0,0,0.5)'
        : '');
    if (R === 'schedule') RVX('schedule', { d: d, out: out, self: self });
    if (!d) {
      Object.keys(out.r).forEach(function (k) {
        out.r[k] = false;
      });
      return out;
    }
    var nameOf = function (e) {
      if (!e) return '';
      if (e.r === 'artist' && d.artists[e.a]) return d.artists[e.a].n;
      if (e.r === 'hood' && d.hoods[e.h]) return d.hoods[e.h].n;
      if (e.r === 'page' && d.pages && d.pages[e.p]) return d.pages[e.p].t;
      if (e.r === 'story') {
        var so = (d.stories || []).filter(function (x) {
          return x.id === e.s;
        })[0];
        return so ? 'story' : 'story';
      }
      return '';
    };
    if (nameOf(curT) && curT.r !== 'story') out.phoneTitle = nameOf(curT);
    var prevE = st.stack[st.stack.length - 2];
    if (prevE && nameOf(prevE)) out.backLabel = nameOf(prevE);
    if (R === 'hood' && prevE && (prevE.r === 'map' || prevE.r === 'hoods')) out.backLabel = 'map';

    var LP = {
        curation: [21.6, 93.2],
        willowcamp: [58.0, 93.2],
        welcomelot: [66.4, 93.2],
        woods: [62, 36],
        quailtrail: [63.5, 44.5],
        refuge: [65.5, 54.5],
        coyote: [47, 55.2],
        cherryhill: [50, 60.4],
        market: [56.2, 64.5],
        grove: [45.5, 66.2],
        windmill: [31.5, 68.4],
        paddock: [38.5, 74.5],
        galaxy: [37.5, 80.8],
        courtyard: [42.5, 83.6],
        orchard: [34.5, 89.3],
        lucky: [30.8, 84.2],
        farmhouse: [48.5, 87.2],
        southcamp: [40, 93.5],
        wildcamp: [26, 22],
        lushcamp: [40.6, 36.6],
      },
      BAN = {
        woods: [71.0, 31.9],
        refuge: [71.3, 50.7],
        coyote: [38.5, 53.3],
        cherryhill: [62.0, 61.8],
        grove: [56.8, 72.1],
        windmill: [50.5, 74.5],
        paddock: [49.2, 78.4],
        galaxy: [26.4, 79.4],
        lucky: [26.1, 83.5],
      };
    Object.keys(BAN).forEach(function (k) {
      LP[k] = BAN[k];
    });
    var ZONES = {
      woods: [
        [66.1, 36.0],
        [65.3, 35.81],
        [64.85, 35.21],
        [63.9, 35.13],
        [63.45, 34.46],
        [62.7, 34.27],
        [62.1, 33.9],
        [61.3, 34.2],
        [60.6, 34.05],
        [60.0, 34.35],
        [59.05, 34.31],
        [58.6, 34.61],
        [58.55, 34.98],
        [58.15, 35.36],
        [58.25, 35.58],
        [59.05, 35.7],
        [59.4, 36.07],
        [59.3, 36.52],
        [58.55, 36.9],
        [58.6, 37.12],
        [59.55, 37.42],
        [59.85, 37.68],
        [59.95, 38.06],
        [60.2, 38.17],
        [60.75, 37.72],
        [61.2, 37.61],
        [62.05, 37.95],
        [63.2, 37.95],
        [63.3, 37.31],
        [63.85, 36.9],
        [64.45, 36.9],
        [65.2, 37.31],
        [65.5, 37.31],
        [66.05, 36.41],
      ],
      quailtrail: [
        [64.0, 38.92],
        [62.0, 39.48],
        [62.15, 40.19],
        [62.65, 40.38],
        [63.05, 40.79],
        [63.15, 41.88],
        [62.8, 42.41],
        [63.1, 43.23],
        [63.1, 44.96],
        [62.7, 46.79],
        [62.25, 47.69],
        [61.05, 48.59],
        [60.9, 49.31],
        [60.15, 49.68],
        [60.15, 51.59],
        [60.4, 51.71],
        [60.8, 51.59],
        [60.65, 50.99],
        [61.0, 50.62],
        [61.55, 50.51],
        [64.3, 48.37],
        [64.75, 48.26],
        [65.7, 48.37],
        [66.0, 47.58],
        [66.5, 47.28],
        [66.5, 47.06],
        [65.6, 46.61],
        [65.25, 46.23],
        [65.35, 44.21],
        [64.5, 40.79],
        [64.3, 39.15],
      ],
      refuge: [
        [67.1, 51.59],
        [65.6, 51.14],
        [64.7, 51.11],
        [64.05, 50.92],
        [62.85, 51.07],
        [62.25, 50.96],
        [61.6, 51.11],
        [61.05, 51.89],
        [61.2, 55.34],
        [60.8, 56.92],
        [61.35, 57.56],
        [63.1, 57.56],
        [63.25, 56.77],
        [63.6, 56.47],
        [67.35, 55.64],
        [67.55, 53.43],
        [67.4, 52.01],
      ],
      coyote: [
        [42.65, 54.89],
        [43.05, 55.61],
        [46.75, 58.72],
        [47.45, 58.31],
        [47.5, 58.01],
        [47.8, 57.74],
        [49.0, 57.44],
        [52.15, 57.52],
        [52.65, 56.88],
        [53.4, 56.73],
        [53.85, 56.47],
        [54.5, 55.38],
        [54.0, 54.37],
        [53.25, 54.33],
        [52.55, 54.07],
        [51.75, 54.11],
        [50.95, 53.66],
        [50.25, 53.62],
        [49.55, 53.84],
        [48.65, 53.47],
        [47.4, 53.36],
        [46.75, 53.54],
        [45.95, 53.24],
        [44.8, 53.54],
        [44.25, 53.39],
        [43.95, 53.47],
        [43.9, 54.33],
        [43.45, 54.67],
      ],
      cherryhill: [
        [48.95, 57.52],
        [48.4, 57.74],
        [48.3, 58.16],
        [48.0, 58.42],
        [47.2, 58.53],
        [46.9, 58.76],
        [46.9, 58.98],
        [47.5, 59.66],
        [47.7, 61.15],
        [47.35, 61.68],
        [47.45, 62.8],
        [47.7, 62.92],
        [48.5, 62.62],
        [49.4, 62.69],
        [49.9, 63.03],
        [50.0, 63.67],
        [51.25, 63.63],
        [51.85, 63.37],
        [51.85, 63.18],
        [51.4, 62.8],
        [51.35, 62.47],
        [51.9, 61.83],
        [52.1, 60.07],
        [51.5, 59.54],
        [51.45, 59.21],
        [52.05, 58.68],
        [52.9, 58.53],
        [53.0, 58.27],
        [51.85, 57.59],
      ],
      market: [
        [59.1, 54.18],
        [55.75, 54.33],
        [54.9, 54.52],
        [54.1, 54.26],
        [53.8, 54.41],
        [54.25, 55.42],
        [53.75, 56.47],
        [54.8, 56.88],
        [55.05, 57.71],
        [56.0, 58.12],
        [56.1, 58.61],
        [55.7, 59.02],
        [55.0, 59.09],
        [54.5, 58.79],
        [54.25, 58.31],
        [53.75, 58.23],
        [53.05, 57.86],
        [52.8, 57.97],
        [52.7, 58.61],
        [53.5, 58.98],
        [53.6, 59.51],
        [53.4, 59.84],
        [52.8, 60.18],
        [52.9, 61.23],
        [52.1, 61.68],
        [51.85, 62.24],
        [51.85, 62.99],
        [52.25, 64.12],
        [52.1, 66.37],
        [52.4, 66.85],
        [52.6, 68.47],
        [53.7, 69.07],
        [54.45, 68.43],
        [54.9, 68.32],
        [56.0, 68.73],
        [57.0, 68.47],
        [57.8, 68.84],
        [58.2, 68.77],
        [58.1, 66.67],
        [57.85, 66.55],
        [57.05, 66.85],
        [56.2, 66.52],
        [55.2, 66.59],
        [54.75, 66.33],
        [54.65, 65.92],
        [55.0, 65.54],
        [56.2, 65.39],
        [56.6, 65.05],
        [56.2, 64.49],
        [56.35, 63.7],
        [56.1, 62.95],
        [56.1, 62.17],
        [55.85, 61.64],
        [56.65, 60.93],
        [56.25, 60.33],
        [56.35, 59.77],
        [57.05, 59.47],
        [57.85, 59.73],
        [58.15, 59.54],
        [58.15, 59.28],
        [57.5, 58.87],
        [57.45, 58.46],
        [57.8, 58.08],
        [58.75, 57.82],
        [59.0, 57.26],
        [58.55, 56.77],
        [58.5, 56.43],
        [58.65, 55.98],
        [59.3, 55.57],
        [59.2, 54.71],
        [59.35, 54.29],
      ],
      grove: [
        [41.7, 65.02],
        [41.6, 65.47],
        [41.9, 66.14],
        [41.9, 66.63],
        [41.55, 67.0],
        [41.05, 67.19],
        [41.35, 67.57],
        [42.35, 67.34],
        [42.95, 66.93],
        [43.85, 66.67],
        [44.4, 66.67],
        [45.15, 67.27],
        [46.3, 67.68],
        [47.0, 68.35],
        [48.6, 69.37],
        [49.75, 68.5],
        [49.8, 68.13],
        [50.25, 67.72],
        [51.5, 67.53],
        [51.6, 66.74],
        [51.05, 66.37],
        [51.0, 65.8],
        [51.4, 65.39],
        [51.95, 65.17],
        [51.8, 63.89],
        [51.4, 63.89],
        [50.65, 64.19],
        [49.95, 64.04],
        [49.0, 64.08],
        [48.3, 63.82],
        [47.4, 63.7],
        [46.9, 63.18],
        [46.15, 62.95],
        [44.7, 63.52],
        [44.75, 64.45],
        [44.4, 64.83],
        [43.65, 64.9],
        [42.9, 64.57],
      ],
      windmill: [
        [40.6, 66.78],
        [38.1, 65.99],
        [37.4, 66.22],
        [36.8, 66.14],
        [36.6, 66.85],
        [36.15, 67.12],
        [35.65, 67.12],
        [35.2, 66.85],
        [35.1, 66.22],
        [34.55, 65.88],
        [34.2, 65.17],
        [33.45, 64.94],
        [32.85, 64.42],
        [30.2, 65.09],
        [29.15, 65.09],
        [28.35, 64.75],
        [27.85, 64.75],
        [27.75, 64.98],
        [28.4, 65.77],
        [28.5, 66.29],
        [28.75, 66.4],
        [29.4, 66.22],
        [30.0, 66.33],
        [30.35, 66.7],
        [30.25, 67.3],
        [30.9, 67.83],
        [30.85, 68.24],
        [30.5, 68.54],
        [30.05, 68.65],
        [29.3, 68.58],
        [28.9, 69.22],
        [29.85, 71.05],
        [29.85, 71.54],
        [29.3, 72.78],
        [29.35, 73.15],
        [30.3, 73.79],
        [32.3, 73.72],
        [33.45, 72.03],
        [34.2, 71.47],
        [35.7, 70.75],
        [36.8, 69.82],
        [36.7, 69.55],
        [36.05, 69.4],
        [35.6, 68.92],
        [35.7, 68.35],
        [37.7, 67.38],
        [38.15, 67.49],
        [38.6, 68.02],
        [38.9, 68.02],
        [40.1, 67.38],
      ],
      paddock: [
        [45.45, 69.74],
        [44.55, 69.18],
        [43.3, 68.88],
        [43.0, 68.92],
        [42.35, 69.44],
        [41.65, 69.37],
        [41.3, 68.99],
        [41.4, 67.87],
        [40.75, 67.45],
        [38.65, 68.47],
        [37.9, 68.99],
        [36.6, 70.49],
        [35.4, 71.32],
        [34.5, 71.69],
        [33.45, 72.59],
        [32.65, 74.02],
        [32.15, 75.85],
        [31.7, 76.23],
        [31.9, 77.43],
        [32.45, 77.69],
        [34.5, 77.62],
        [34.7, 76.87],
        [35.0, 76.6],
        [35.95, 76.49],
        [36.4, 76.12],
        [37.2, 75.89],
        [37.8, 75.29],
        [38.7, 75.14],
        [40.15, 73.94],
        [40.7, 73.72],
        [40.8, 73.23],
        [41.25, 72.89],
        [41.35, 72.14],
        [41.65, 71.88],
        [41.6, 71.17],
        [42.0, 70.83],
        [42.65, 70.72],
        [43.95, 70.94],
        [44.2, 70.27],
        [44.65, 70.0],
        [45.35, 69.97],
      ],
      galaxy: [
        [35.0, 81.1],
        [35.0, 81.81],
        [35.65, 82.04],
        [36.05, 82.56],
        [36.45, 82.71],
        [37.05, 82.64],
        [37.85, 82.26],
        [38.45, 82.3],
        [39.35, 82.75],
        [40.8, 82.71],
        [41.1, 82.53],
        [41.05, 81.21],
        [40.7, 80.99],
        [39.55, 81.44],
        [38.6, 80.99],
        [37.75, 81.29],
        [35.95, 81.18],
        [35.4, 80.91],
      ],
      courtyard: [
        [35.4, 83.16],
        [35.45, 84.4],
        [36.2, 84.63],
        [36.75, 85.15],
        [37.1, 85.15],
        [37.75, 84.66],
        [38.2, 84.55],
        [38.65, 84.66],
        [39.5, 85.3],
        [41.4, 85.56],
        [42.2, 86.2],
        [42.8, 86.13],
        [43.3, 85.71],
        [43.3, 85.41],
        [41.45, 84.1],
        [40.5, 84.1],
        [39.95, 83.8],
        [39.85, 82.9],
        [39.15, 82.83],
        [38.5, 82.49],
        [37.65, 82.83],
        [37.15, 82.71],
        [36.3, 82.79],
      ],
      orchard: [
        [35.15, 86.24],
        [35.05, 86.91],
        [35.75, 87.14],
        [36.35, 87.59],
        [41.0, 87.7],
        [41.5, 87.25],
        [41.05, 86.5],
        [41.35, 85.79],
        [39.55, 85.56],
        [38.5, 85.0],
        [37.8, 85.08],
        [36.35, 85.94],
        [35.45, 86.05],
      ],
      lucky: [
        [34.7, 81.21],
        [33.3, 81.06],
        [33.0, 80.8],
        [32.95, 80.28],
        [32.4, 80.09],
        [32.15, 80.2],
        [32.45, 80.69],
        [32.4, 81.06],
        [32.1, 81.33],
        [32.4, 81.85],
        [32.35, 82.23],
        [32.1, 82.45],
        [32.45, 83.13],
        [32.35, 83.58],
        [30.4, 84.48],
        [27.65, 84.59],
        [27.5, 84.7],
        [27.6, 85.08],
        [28.75, 85.04],
        [29.3, 85.49],
        [29.2, 86.13],
        [28.75, 86.39],
        [27.65, 86.39],
        [27.55, 86.73],
        [27.7, 86.84],
        [29.5, 86.88],
        [30.5, 86.39],
        [31.05, 86.5],
        [31.6, 86.91],
        [34.35, 86.95],
        [34.8, 86.8],
        [35.0, 85.83],
        [34.65, 85.38],
        [34.4, 85.26],
        [32.95, 85.3],
        [32.5, 85.04],
        [32.3, 84.63],
        [32.4, 84.21],
        [32.85, 83.95],
        [34.2, 83.88],
        [34.95, 84.14],
        [35.2, 84.03],
        [35.15, 83.13],
        [35.35, 82.86],
        [35.35, 82.11],
        [34.95, 81.85],
      ],
      farmhouse: [
        [43.15, 84.78],
        [43.05, 85.0],
        [43.45, 85.34],
        [43.45, 85.83],
        [42.85, 86.31],
        [41.95, 86.5],
        [41.85, 87.44],
        [42.6, 87.59],
        [44.35, 87.55],
        [44.45, 87.33],
        [44.05, 87.06],
        [43.95, 86.61],
        [44.3, 86.24],
        [44.75, 86.13],
        [45.2, 86.24],
        [45.55, 86.61],
        [45.5, 86.99],
        [45.05, 87.48],
        [45.3, 87.59],
        [46.0, 87.55],
        [46.25, 87.25],
        [46.1, 84.89],
        [45.55, 84.78],
        [44.8, 85.04],
        [44.0, 84.74],
      ],
      southcamp: [
        [28.15, 89.09],
        [28.0, 94.38],
        [28.15, 95.88],
        [28.95, 95.99],
        [50.15, 96.21],
        [51.2, 96.06],
        [51.4, 90.03],
        [51.25, 89.73],
        [50.6, 89.8],
        [50.15, 89.69],
        [49.7, 89.2],
        [47.95, 89.09],
        [47.4, 89.5],
        [46.8, 89.61],
        [46.15, 89.43],
        [45.05, 89.54],
        [44.45, 89.13],
        [43.6, 89.09],
        [43.4, 89.58],
        [43.4, 91.45],
        [43.05, 91.83],
        [42.6, 91.94],
        [40.65, 91.75],
        [34.5, 91.79],
        [33.95, 91.34],
        [34.0, 89.46],
        [33.8, 89.05],
        [28.5, 88.94],
      ],
      wildcamp: [
        [26.4, 64.4],
        [26.3, 63.5],
        [25.8, 62],
        [25.5, 60],
        [26, 58.5],
        [26.8, 57.25],
        [28, 56],
        [29, 55],
        [29.7, 54],
        [30.2, 53],
        [30.3, 51.5],
        [30.2, 50],
        [29.9, 49],
        [29.7, 47.5],
        [29.6, 44.5],
        [29.5, 43],
        [29.5, 41.5],
        [29.4, 40],
        [29.4, 38.4],
        [30.0, 36.5],
        [31, 35.25],
        [32.25, 34],
        [33.7, 33.1],
        [35.0, 32.4],
        [36.1, 31.5],
        [36.7, 30.25],
        [37.0, 29],
        [37.4, 27.75],
        [38.0, 26.3],
        [38.6, 25.3],
        [39.5, 24.4],
        [40.6, 23.6],
        [42, 22.9],
        [43.5, 22.4],
        [45.2, 22.0],
        [46.8, 21.5],
        [48.7, 21.0],
        [50.2, 20.4],
        [51.8, 19.5],
        [52.2, 19.1],
        [53.7, 17.3],
        [55.0, 15.75],
        [56.4, 14.2],
        [57.5, 12.3],
        [58.5, 11.1],
        [59.2, 10.2],
        [58.73, 9.45],
        [58.8, 5.35],
        [57.5, 4.08],
        [54.27, 3.7],
        [51.5, 4.92],
        [49.37, 4.85],
        [47.7, 5.32],
        [44.33, 5.55],
        [42.63, 4.18],
        [39.13, 3.6],
        [34.9, 3.92],
        [35.83, 9.4],
        [34.9, 10.62],
        [32.87, 12.12],
        [30.37, 13.25],
        [23.83, 15.05],
        [21.13, 15.05],
        [16.27, 14.1],
        [15.77, 14.42],
        [15.93, 15.38],
        [16.93, 16.15],
        [16.7, 17.38],
        [17.37, 18.45],
        [18.77, 19.35],
        [20.7, 19.78],
        [21.03, 20.38],
        [20.77, 21.18],
        [18.8, 22.78],
        [17.6, 24.6],
        [15.87, 25.62],
        [14.73, 25.65],
        [14.0, 26.17],
        [14.13, 27.3],
        [15.63, 29.02],
        [13.73, 29.65],
        [13.03, 30.45],
        [13.9, 33.55],
        [13.73, 37.97],
        [15.2, 41.58],
        [16.47, 41.95],
        [17.57, 43.38],
        [21.37, 46.18],
        [22.73, 48.92],
        [23.97, 49.78],
        [24.7, 50.9],
        [24.3, 52.25],
        [23.4, 52.58],
        [21.8, 52.45],
        [21.4, 53.02],
        [23.33, 54.4],
        [23.97, 55.5],
      ],
      curation: [
        [18.400000000000002, 91.0],
        [24.9, 91.0],
        [25.5, 91.6],
        [25.5, 95.0],
        [24.9, 95.6],
        [18.400000000000002, 95.6],
        [17.8, 95.0],
        [17.8, 91.6],
      ],
      willowcamp: [
        [54.800000000000004, 91.0],
        [61.199999999999996, 91.0],
        [61.8, 91.6],
        [61.8, 95.0],
        [61.199999999999996, 95.6],
        [54.800000000000004, 95.6],
        [54.2, 95.0],
        [54.2, 91.6],
      ],
      welcomelot: [
        [63.2, 91.0],
        [69.60000000000001, 91.0],
        [70.2, 91.6],
        [70.2, 95.0],
        [69.60000000000001, 95.6],
        [63.2, 95.6],
        [62.6, 95.0],
        [62.6, 91.6],
      ],
      lushcamp: [
        [26.4, 64.4],
        [26.3, 63.5],
        [25.8, 62],
        [25.5, 60],
        [26, 58.5],
        [26.8, 57.25],
        [28, 56],
        [29, 55],
        [29.7, 54],
        [30.2, 53],
        [30.3, 51.5],
        [30.2, 50],
        [29.9, 49],
        [29.7, 47.5],
        [29.6, 44.5],
        [29.5, 43],
        [29.5, 41.5],
        [29.4, 40],
        [29.4, 38.4],
        [30.0, 36.5],
        [31, 35.25],
        [32.25, 34],
        [33.7, 33.1],
        [35.0, 32.4],
        [36.1, 31.5],
        [36.7, 30.25],
        [37.0, 29],
        [37.4, 27.75],
        [38.0, 26.3],
        [38.6, 25.3],
        [39.5, 24.4],
        [40.6, 23.6],
        [42, 22.9],
        [43.5, 22.4],
        [45.2, 22.0],
        [46.8, 21.5],
        [48.7, 21.0],
        [50.2, 20.4],
        [51.8, 19.5],
        [52.2, 19.1],
        [53.7, 17.3],
        [55.0, 15.75],
        [56.4, 14.2],
        [57.5, 12.3],
        [58.5, 11.1],
        [59.2, 10.2],
        [59.75, 11.4],
        [60.2, 12.6],
        [59.75, 13.9],
        [58.5, 15.1],
        [56, 16],
        [55.6, 17],
        [56.2, 18],
        [58.1, 18.6],
        [59.75, 19.5],
        [60.6, 20.75],
        [60.4, 22],
        [59.75, 22.6],
        [61, 23.25],
        [62.25, 24.2],
        [63.3, 25.4],
        [63.5, 27],
        [63.5, 28.6],
        [63.8, 31],
        [64.3, 33.4],
        [63.45, 34.46],
        [62.7, 34.27],
        [62.1, 33.9],
        [61.3, 34.2],
        [60.6, 34.05],
        [60.0, 34.35],
        [59.05, 34.31],
        [58.6, 34.61],
        [58.55, 34.98],
        [58.15, 35.36],
        [58.25, 35.58],
        [59.05, 35.7],
        [59.4, 36.07],
        [59.3, 36.52],
        [58.55, 36.9],
        [58.6, 37.12],
        [59.55, 37.42],
        [59.85, 37.68],
        [59.95, 38.06],
        [60.2, 38.17],
        [62.0, 39.48],
        [62.15, 40.19],
        [62.65, 40.38],
        [63.05, 40.79],
        [63.15, 41.88],
        [62.8, 42.41],
        [63.1, 43.23],
        [63.1, 44.96],
        [62.7, 46.79],
        [62.25, 47.69],
        [61.05, 48.59],
        [60.9, 49.31],
        [60.15, 49.68],
        [60.15, 51.59],
        [59.6, 52.0],
        [59.1, 54.18],
        [55.75, 54.33],
        [54.9, 54.52],
        [54.1, 54.26],
        [53.25, 54.33],
        [52.55, 54.07],
        [51.75, 54.11],
        [50.95, 53.66],
        [50.25, 53.62],
        [49.55, 53.84],
        [48.65, 53.47],
        [47.4, 53.36],
        [46.75, 53.54],
        [45.95, 53.24],
        [44.8, 53.54],
        [44.25, 53.39],
        [43.95, 53.47],
        [43.9, 54.33],
        [43.45, 54.67],
        [42.65, 54.89],
        [43.05, 55.61],
        [46.75, 58.72],
        [46.9, 58.98],
        [47.5, 59.66],
        [47.7, 61.15],
        [47.35, 61.68],
        [47.45, 62.8],
        [46.9, 63.18],
        [46.15, 62.95],
        [44.7, 63.52],
        [44.75, 64.45],
        [44.4, 64.83],
        [43.65, 64.9],
        [42.9, 64.57],
        [41.7, 65.02],
        [41.6, 65.47],
        [41.9, 66.14],
        [41.9, 66.63],
        [41.55, 67.0],
        [41.05, 67.19],
        [40.75, 67.45],
        [40.6, 66.78],
        [38.1, 65.99],
        [37.4, 66.22],
        [36.8, 66.14],
        [36.6, 66.85],
        [36.15, 67.12],
        [35.65, 67.12],
        [35.2, 66.85],
        [35.1, 66.22],
        [34.55, 65.88],
        [34.2, 65.17],
        [33.45, 64.94],
        [32.85, 64.42],
        [30.2, 65.09],
        [29.15, 65.09],
        [28.35, 64.75],
        [27.85, 64.75],
      ],
    };
    if (!d._zp) {
      Object.keys(ZONES).forEach(function (k) {
        var z = ZONES[k],
          sx = 0,
          sy = 0;
        z.forEach(function (q) {
          sx += q[0];
          sy += q[1];
        });
        if (d.hoods[k]) d.hoods[k].p = [Math.round((sx / z.length) * 10) / 10, Math.round((sy / z.length) * 10) / 10];
      });
      if (d.hoods.lushcamp) d.hoods.lushcamp.p = [40.5, 40.7];
      if (d.hoods.wildcamp) d.hoods.wildcamp.p = [22, 31];
      if (d.hoods.meadow) d.hoods.meadow.p = [30.2, 76.5];
      d._zp = true;
    }
    out.noSchedOut = noSched || SEA === 'off';
    out.schedPrev = out.noSchedOut;
    out.schedPrevLu = out.noSchedOut && SEA === 'lineup';
    out.schedOut = true;
    out.schedLive = !out.noSchedOut;
    out.schedWait = false;
    var HB = {
      woods: { b: [1635, 1229, 1881, 1439], o: [1587, 1181, 343, 307] },
      paddock: { b: [842, 2564, 1304, 3004], o: [794, 2516, 559, 537] },
      cherryhill: { b: [1295, 2179, 1486, 2433], o: [1247, 2131, 288, 351] },
      grove: { b: [1107, 2397, 1455, 2664], o: [1059, 2349, 445, 364] },
      windmill: { b: [723, 2452, 1115, 2913], o: [675, 2404, 489, 558] },
      galaxy: { b: [932, 3052, 1130, 3205], o: [884, 3004, 295, 250] },
      lucky: { b: [717, 2988, 1026, 3375], o: [669, 2940, 406, 484] },
      farmhouse: { b: [917, 3272, 1410, 3555], o: [869, 3224, 590, 380] },
      curation: { b: [427, 3529, 667, 3740], o: [379, 3481, 337, 308] },
      refuge: { b: [1716, 1918, 1922, 2188], o: [1668, 1870, 303, 367] },
      coyote: { b: [1165, 2005, 1532, 2237], o: [1117, 1957, 464, 329] },
      market: { b: [1438, 2040, 1695, 2656], o: [1390, 1992, 354, 713] },
      orchard: { b: [927, 3279, 1149, 3390], o: [879, 3231, 319, 208] },
      welcomelot: { b: [1777, 3507, 2017, 3719], o: [1729, 3459, 312, 309] },
      quailtrail: { b: [1655, 1429, 1893, 2151], o: [1607, 1381, 335, 819] },
      southcamp: { b: [733, 3439, 1434, 3728], o: [685, 3391, 798, 386] },
      willowcamp: { b: [1519, 3507, 1759, 3719], o: [1471, 3459, 337, 309] },
      courtyard: { b: [952, 3176, 1199, 3340], o: [904, 3128, 344, 261] },
      wildcamp: { b: [283, 26, 1667, 2230], o: [235, 0, 1481, 2279] },
      lushcamp: { b: [651, 316, 1808, 2558], o: [603, 268, 1254, 2339] },
    };
    var OFFMAP = {
      curation: 'A short walk from the farm',
      willowcamp: 'Half-mile walk or bike, or the free shuttle',
      welcomelot: 'About a mile; free shuttle to the gate',
    };
    var stage = {};
    d.stages.forEach(function (s) {
      stage[s.id] = s;
    });
    var hoodIdOf = function (s) {
      return stage[s.st] ? stage[s.st].h : 'coyote';
    };
    var dayN = {};
    d.days.forEach(function (x) {
      dayN[x.id] = x.n;
    });
    var t12 = function (iso) {
      var h = Number(iso.slice(11, 13)),
        m = iso.slice(14, 16);
      var hh = h % 12 === 0 ? 12 : h % 12;
      return hh + (m === '00' ? '' : ':' + m) + ' ' + (h >= 12 ? 'PM' : 'AM');
    };
    var whenOf = function (s) {
      return dayN[s.d] + (Number(s.s.slice(11, 13)) < 6 ? ' night ' : ' ') + t12(s.s);
    };
    var ms = function (iso) {
      return Date.parse(iso.replace(' ', 'T') + ':00');
    };
    var nowIso = (function () {
        var h = st.mapHour,
          day = st.day;
        if (h >= 24) {
          day = new Date(Date.parse(day + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);
          h -= 24;
        }
        return day + ' ' + (h < 10 ? '0' : '') + h + ':00';
      })(),
      nowMs = ms(nowIso);
    var byArtist = {};
    d.sets.forEach(function (s) {
      (byArtist[s.a] = byArtist[s.a] || []).push(s);
    });
    var setById = {};
    d.sets.forEach(function (s) {
      setById[s.id] = s;
    });
    var setsOf = function (k) {
      var a = d.artists[k];
      if (byArtist[k]) return byArtist[k];
      return ((a && a.ev) || [])
        .map(function (id) {
          return setById[id];
        })
        .filter(Boolean);
    };
    var kindOf = function (k) {
      var a = d.artists[k] || {};
      return (
        a.k ||
        {
          food: 'In the Market · all weekend',
          craft: 'In the Market · all weekend',
          beverages: 'Bars across the farm',
          literary: 'LIT Sunday reader',
          wellness: 'At the Refuge · all weekend',
        }[a.l] ||
        'Times not posted'
      );
    };
    var luName = {};
    d.lineups.forEach(function (l) {
      luName[l.id] = l.n;
    });
    var openA = function (slug) {
      return function () {
        self.go('artist', { a: slug });
      };
    };
    var nmKg = window.__pkNK;
    var hyOf = function (name) {
      if (!self._hy) {
        var M = {};
        ((d.past && d.past.years) || []).forEach(function (y) {
          (y.all || []).concat(y.names || []).forEach(function (n) {
            var k = nmKg(n);
            M[k] = M[k] || [];
            if (M[k].indexOf(y.y) < 0) M[k].push(y.y);
          });
        });
        self._hy = M;
      }
      return (self._hy[nmKg(name)] || []).slice().sort();
    };
    var ordG = ['First', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
    var VKIND = function (line) {
      var p = (line || '').split(' · ')[0];
      if (/^(Literary|Comedy|TV|Podcast|Film)$/.test(p))
        return p + (/·\s*Already a name/.test(line || '') ? ' legend' : ' discovery');
      return 'Music discovery';
    };
    var VTEXT = function (line) {
      return (line || '')
        .replace(/^(Literary|Comedy|TV|Podcast|Film) · /, '')
        .replace(/^(Here early|Already a name)\.\s*/, '');
    };
    var GFXC = function (n) {
      var h = 21;
      String(n || '')
        .split('')
        .forEach(function (c) {
          h = (Math.imul(h, 33) + c.charCodeAt(0)) >>> 0;
        });
      h = (h ^ (h >>> 15)) >>> 0;
      h = Math.imul(h, 0x2c1b3c6d) >>> 0;
      h = (h ^ (h >>> 12)) >>> 0;
      h = Math.imul(h, 0x297a2d39) >>> 0;
      h = (h ^ (h >>> 15)) >>> 0;
      return h % 6;
    };
    var GFXY = function (ys) {
      var a = (ys || [])
        .map(Number)
        .filter(function (y) {
          return y && y < 2025;
        })
        .sort(function (p, q) {
          return p - q;
        });
      return a.length ? String(a[0]) : '';
    };
    var GFX = function (n, ys) {
      var y = GFXY(ys);
      return {
        gc: 'pk-gfx g' + GFXC(n) + (y ? '' : ' ny'),
        gy: y,
        hasGy: !!y,
        noGy: !y,
        gl: y ? n + ', Pickathon ' + y : n + ' at Pickathon',
      };
    };
    var VMTH = function (u) {
      var m = /vimeo\.com\/(?:video\/)?(\d+)/.exec(u || '');
      if (!m) return '';
      var v = (d.videos || []).filter(function (q) {
        return String(q.vm) === m[1] && q.th;
      })[0];
      return v ? v.th : '';
    };
    var YTTH = function (u) {
      var m = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/.exec(u || '');
      return m ? 'https://i.ytimg.com/vi/' + m[1] + (window.pkNo720[m[1]] ? '/hqdefault.jpg' : '/hq720.jpg') : '';
    };
    var FY1 = function (ys, alt) {
      var all = (ys || []).map(Number).filter(Boolean),
        a = all.filter(function (y) {
          return y < 2025;
        });
      a = a.length ? a : all;
      var r = a.length
        ? String(Math.min.apply(null, a))
        : String(alt || '')
            .replace(/\D/g, '')
            .slice(0, 4);
      return +r >= 2025 ? '' : r;
    };
    var MULTIY = function (t) {
      return /,|times/.test(t || '');
    };
    var PYRS = function (ys, kind) {
      var a = (ys || [])
        .map(Number)
        .filter(function (y) {
          return y && y < 2025;
        })
        .sort(function (p, q) {
          return p - q;
        })
        .filter(function (y, i, r) {
          return !i || y !== r[i - 1];
        });
      if (!a.length) return '';
      var p = String(kind || '').split(' · ')[0];
      var verb = /^(Literary|lit)$/.test(p)
        ? 'Spoke at'
        : /^(Comedy|comedy)$/.test(p)
          ? 'Performed at'
          : /^(TV|Podcast|Film|screen)$/.test(p)
            ? 'Appeared at'
            : 'Played';
      return (
        verb + ' Pickathon ' + (a.length > 4 ? a.length + ' times, ' + a[0] + '–' + a[a.length - 1] : a.join(', '))
      );
    };
    var PILL = function (mt, y, full) {
      var m = /Pickathon\s+((?:19|20)\d\d)/i.exec(mt || ''),
        yy = (m && m[1]) || (y ? String(y) : ''),
        f = full || /full set|whole set/i.test(mt || '');
      return yy
        ? (f ? 'Watch the full set, Pickathon ' : 'Watch from Pickathon ') + yy
        : f
          ? 'Watch the full set'
          : 'Watch';
    };
    var CTK = null;
    var TAGOF = function (n) {
      var nk = nmKg(n);
      if (!CTK) {
        CTK = {};
        (d.archCT || []).forEach(function (c) {
          CTK[nmKg(c.n)] = c.k;
        });
      }
      if (CTK[nk]) return CTK[nk] === 'leg' ? '\u265B Legend' : CTK[nk] === 'disc' ? '\u2605 Discovery' : '';
      var D = (d.past && d.past.deep) || [];
      var hit = D.filter(function (x) {
        return nmKg(x.n) === nk;
      })[0];
      if (hit && hit.t === 'x') return /legend$/.test(VKIND(hit.l)) ? '♛ Legend' : '★ Discovery';
      if (hit && (LEGL[hit.n] || LEGV[hit.n] || hit.lg)) return '♛ Legend';
      if (hit && (hit.t === 'h' || hit.t === 'b' || hit.t === 'r')) return '★ Discovery';
      if (LEGL[n] || LEGV[n]) return '♛ Legend';
      return '';
    };
    var hereOf = function (k) {
      var a = d.artists[k];
      if (!a || (a.l !== 'music' && a.l !== 'djs')) return '';
      var prior = hyOf(a.n).filter(function (y) {
        return y.indexOf('2026') < 0;
      });
      if (!prior.length) return '';
      return (
        '↺ ' +
        (ordG[prior.length] || prior.length + 1 + 'th') +
        ' time here · first ' +
        (prior[0] === '1999–2009' ? 'pre-2010' : prior[0] === '2020–2021' ? '2021' : prior[0])
      );
    };
    var VIDS = ((d && d.videos) || []).filter(function (v) {
        return !v.un;
      }),
      __pkv0 = (function () {
        try {
          window.__pkVids = VIDS;
        } catch (e) {}
        return 0;
      })();
    var vSong = function (t) {
      t = String(t || '').trim();
      var P = t.split(/\s+[-–|]\s+/),
        K = [];
      for (var i = 0; i < P.length; i++) {
        if (i > 0 && /pickathon|session|stage|S\d\dE\d\d|live at|full set/i.test(P[i])) break;
        K.push(P[i]);
      }
      var c = K.join(' - ')
        .replace(/\s*@\s*Pickathon.*$/i, '')
        .replace(/\s+S\d\dE\d\d\s*$/i, '')
        .replace(/\s*[\(\[](live|official)[^\)\]]*[\)\]]\s*$/i, '')
        .trim();
      return c || t;
    };
    var fmtV = function (n) {
      n = +n || 0;
      return n >= 1e6
        ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'
        : n >= 1e3
          ? Math.round(n / 1e3) + 'K'
          : String(n);
    };
    var vYT = function (v) {
      return {
        u: v.vm
          ? 'https://vimeo.com/' + v.vm + (v.vh ? '/' + v.vh : '') + (v.t ? '#t=' + v.t + 's' : '')
          : 'https://www.youtube.com/watch?v=' + v.id + (v.t ? '&t=' + v.t + 's' : ''),
        th: v.vm ? v.th : 'https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg',
        thBig: v.vm
          ? v.th
          : 'https://i.ytimg.com/vi/' + v.id + (window.pkNo720[v.id] ? '/hqdefault.jpg' : '/hq720.jpg'),
        vw: v.v ? fmtV(v.v) + ' views' : '',
        meta: (v.v ? fmtV(v.v) + ' views · ' : '') + (v.y ? 'Pickathon ' + v.y : '') + (v.vm ? ' · Vimeo' : ''),
        a: v.a || '',
        s: vSong(v.s),
        y: v.y ? String(v.y) : '',
        hasY: !!v.y,
        yl: v.y ? 'Pickathon ' + v.y : '',
        pl: PILL('', v.y, !!v.f),
        plc: v.y ? 'Watch ' + v.y : 'Watch',
        cad: !!v.cad,
        vn: v.vn || '',
        hasVn: !!v.vn,
        vnC: v.k === 1 ? '#9FCB8A' : '#D6B54A',
        label: 'Watch ' + (v.a || '') + (v.s ? ', ' + vSong(v.s) : '') + ' on YouTube',
      };
    };
    var vRange = function (key) {
      key = String(key || '');
      if (key.indexOf('–') > 0) return [parseInt(key.slice(0, 4), 10), parseInt(key.slice(-4), 10)];
      var n = parseInt(key, 10);
      return [n, n];
    };
    var FILMQ = function (pk) {
      var nk = window.__pkNK;
      var none = { has: false, q: [], ch: [] };
      if (pk === '2020–2021') return none;
      var r = vRange(pk),
        seen = {},
        list = [];
      (typeof VIDS !== 'undefined' ? VIDS : [])
        .filter(function (v) {
          return (
            !v.cad &&
            !v.f &&
            !v.un &&
            !v.nonact &&
            !v.cur &&
            v.a &&
            !/^&|^pickathon$/i.test(v.a) &&
            v.y >= r[0] &&
            v.y <= r[1] &&
            v.y < 2025 &&
            !v.t &&
            (v.vm ? v.th : true)
          );
        })
        .sort(function (a, b) {
          return (b.v || 0) - (a.v || 0);
        })
        .forEach(function (v) {
          var k = nk(v.a);
          if (k && !seen[k]) {
            seen[k] = 1;
            list.push({ k: k, v: v });
          }
        });
      if (list.length < 6) return none;
      var AM = {};
      try {
        archAll().forEach(function (a) {
          AM[nk(a.n)] = a;
        });
      } catch (e) {}
      var AMA = { sundayvalley: 'sturgillsimpson' };
      Object.keys(AMA).forEach(function (k) {
        if (!AM[k] && AM[AMA[k]]) AM[k] = AM[AMA[k]];
      });
      var AMK = Object.keys(AM);
      list.forEach(function (x) {
        if (AM[x.k] || x.k.length < 5) return;
        var hit = AMK.filter(function (k) {
          return k.indexOf(x.k) === 0 || x.k.indexOf(k) === 0;
        });
        if (hit.length === 1) AM[x.k] = AM[hit[0]];
      });
      var FYL = {};
      try {
        ((d.past && d.past.years) || []).forEach(function (yo) {
          if (!/^(19|20)\d\d$/.test(String(yo.y))) return;
          (yo.all || []).concat(yo.names || []).forEach(function (n) {
            var k = nk(n);
            FYL[k] = Math.min(FYL[k] || 9999, +yo.y);
          });
        });
      } catch (e) {}
      var mk = function (x) {
        var o = vYT(x.v);
        var ar = AM[x.k],
          fy = ar && ar.years && ar.years.length ? Math.min.apply(null, ar.years) : x.v.y;
        if (FYL[x.k] && FYL[x.k] < fy) fy = FYL[x.k];
        return {
          u: o.u,
          a: x.v.a,
          y: Math.min(fy, x.v.y),
          vy: x.v.y,
          vn: x.v.vn || '',
          s: o.s,
          img: o.thBig || o.th || '',
          k: x.k,
        };
      };
      var open = mk(list[0]);
      var rest = list.slice(1);
      var G = [
        [
          'Heard here first',
          'Their first year at the farm.',
          function (a) {
            return a && !a.leg && !a.dc && a.years && a.years.length && Math.min.apply(null, a.years) >= r[0];
          },
        ],
        [
          'On the way up',
          'Already building a following.',
          function (a) {
            return a && !a.leg && !a.dc;
          },
        ],
        [
          'The ones who stayed',
          'Legends, then and now.',
          function (a) {
            return a && a.leg;
          },
        ],
        [
          'Deep cuts',
          '',
          function (a) {
            return a && a.dc && !a.leg;
          },
        ],
        [
          'The rest of the set list',
          '',
          function (a) {
            return !a;
          },
        ],
      ];
      var used = {};
      var ch = G.map(function (g) {
        var L = rest
          .filter(function (x) {
            return !used[x.k] && g[2](AM[x.k]);
          })
          .slice(0, 8);
        L.forEach(function (x) {
          used[x.k] = 1;
        });
        return { title: g[0], cap: g[1], clips: L.map(mk) };
      }).filter(function (c) {
        return c.clips.length >= 4 || (c.clips.length >= 2 && c.title !== 'The rest of the set list');
      });
      var q = [open];
      ch.forEach(function (c) {
        c.clips.forEach(function (z) {
          q.push(z);
        });
      });
      return { has: q.length >= 6, q: q, ch: ch, open: open };
    };
    var FILMQ0 = FILMQ;
    FILMQ = function (pk) {
      var r = FILMQ0(pk);
      try {
        var TD = (d.yearTour || {})[pk];
        if (!TD || !r.has) return r;
        var nz = window.__pkNK,
          Q = [],
          M = {};
        TD.forEach(function (q) {
          if (!q.v) return;
          var k = nz(q.n);
          if (M[k]) return;
          var z = r.q.filter(function (w) {
            return w.k === k;
          })[0];
          if (!z) {
            var vv =
              VIDS.filter(function (w) {
                return nz(w.a) === k && w.y && vYT(w).u === q.v;
              })[0] || {};
            z = { u: q.v, k: k, a: q.n, y: pk, vy: vv.y || pk, vn: vv.vn || '', s: q.sg || '', img: '' };
          } else {
            z = Object.assign({}, z, { u: q.v, s: q.sg || z.s });
          }
          M[k] = 1;
          Q.push(z);
        });
        if (Q.length < 3) return r;
        return { has: true, q: Q, ch: [{ title: 'The tour', cap: '', clips: Q }], open: Q[0] };
      } catch (e) {
        return r;
      }
    };
    var FILMPLAY = function (q, lbl, at) {
      return function (e) {
        try {
          if (e && e.preventDefault) e.preventDefault();
        } catch (er) {}
        var L = q.map(function (z, j) {
          return Object.assign({}, z, { o: j + 1, of: q.length });
        });
        if (at) {
          var ix = -1;
          L.forEach(function (z, j) {
            if (z.u === at) ix = j;
          });
          if (ix > 0) L = L.slice(ix).concat(L.slice(0, ix));
        }
        if (window.__pkRadio)
          window.__pkRadio(
            L.map(function (z) {
              return { u: z.u, a: z.a, y: z.vy || z.y, s: z.s, vn: z.vn || '', o: z.o, of: z.of };
            }),
            lbl
          );
      };
    };
    try {
      window.__pkYL = d.yearLogo || {};
    } catch (e) {}
    var vidFor = function (name, yrs) {
      try {
        var nkv = function (x) {
            var q = String(x || ''),
              c = window.__nkc || (window.__nkc = {});
            return c[q] !== undefined
              ? c[q]
              : (c[q] = q
                  .toLowerCase()
                  .replace(/^the\s+/, '')
                  .replace(/[^a-z0-9]/g, ''));
          },
          k = nkv(name),
          ys = (yrs || []).map(Number);
        var L = (typeof VIDS !== 'undefined' ? VIDS : []).filter(function (v) {
          return (
            v &&
            v.a &&
            nkv(v.a) === k &&
            !v.cad &&
            !v.nonact &&
            !v.cur &&
            !v.un &&
            !v.f &&
            !v.t &&
            v.y &&
            ys.indexOf(+v.y) >= 0
          );
        });
        if (!L.length) return null;
        L.sort(function (p, q) {
          return (p.f ? 1 : 0) - (q.f ? 1 : 0) || (q.v || 0) - (p.v || 0);
        });
        var o = vYT(L[0]);
        return { u: o.u, t: PILL('', L[0].y, !!L[0].f), img: o.thBig || o.th || '' };
      } catch (e) {
        return null;
      }
    };
    /* the tour plays its own picked frames only, never the whole year's film queue (Zale, Nov 9) */
    var vInYear = function (key) {
      var r = vRange(key);
      return VIDS.filter(function (v) {
        return !v.nonact && !v.cad && v.y && v.y >= r[0] && v.y <= r[1];
      });
    };
    var goWatch = function (y, cad) {
      return function () {
        self.setState({ watchY: y || (cad ? '2020' : ''), watchV: '', watchN: 24, watchNF: 8, watchSh: '' });
        self.go('watch');
      };
    };
    var pastKey = function (v) {
      var Ys0 = (d && d.past && d.past.years) || [];
      v = String(v || '');
      var hit = Ys0.filter(function (x) {
        return x.y === v;
      })[0];
      if (hit) return hit.y;
      var n = parseInt(v.slice(0, 4), 10);
      if (n) {
        var rg = Ys0.filter(function (x) {
          return x.y.indexOf('–') > 0 && n >= parseInt(x.y.slice(0, 4), 10) && n <= parseInt(x.y.slice(-4), 10);
        })[0];
        if (rg) return rg.y;
        var ex = Ys0.filter(function (x) {
          return x.y === String(n);
        })[0];
        if (ex) return ex.y;
      }
      return Ys0.length
        ? (
            Ys0.filter(function (x) {
              return x.y < '2025';
            })[0] || Ys0[0]
          ).y
        : '';
    };
    try {
      if (d && d.climb) {
        window.pkClimb = window.pkClimbLive ? window.pkClimbLive(d) : d.climb;
      }
      window.pkOpenYear = function (y) {
        openYear(+y)();
      };
      window.pkGo = function (r) {
        self.go(r);
        self.toTop && self.toTop(0);
      };
      window.pkGoAct = function (n, y) {
        self.go('act', { n: n, y: y });
      };
    } catch (e) {}
    var openYear = function (y) {
      return function () {
        self.setState({ pastY: pastKey(y) });
        self.go('past');
      };
    };
    var goPastY = function (y0) {
      return function () {
        self.setState({ pastY: String(y0 || '') });
        self.reset('past');
      };
    };
    var canStarA = SEA !== 'off';
    var aOn = function (k) {
      return (
        !!stars['a:' + k] ||
        ((SEA === 'sched' || SEA === 'fest') &&
          setsOf(k).some(function (s) {
            return stars[s.id];
          }))
      );
    };
    var aStar = function (k, big) {
      var on = aOn(k);
      return {
        canStar: canStarA,
        on: on ? 'true' : 'false',
        icon: on ? '★' : '☆',
        label: (on ? 'Saved: ' : 'Save ') + ((d.artists[k] || {}).n || ''),
        toggle: function () {
          var s2 = {};
          try {
            s2 =
              JSON.parse(
                window.localStorage.getItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026') || 'null'
              ) || Object.assign({}, self.state.stars || {});
          } catch (e) {
            s2 = Object.assign({}, self.state.stars || {});
          }
          if (aOn(k)) {
            delete s2['a:' + k];
            setsOf(k).forEach(function (x) {
              delete s2[x.id];
            });
          } else s2['a:' + k] = true;
          try {
            window.localStorage.setItem(window.__pkSK ? window.__pkSK() : 'pk-site-mine-2026', JSON.stringify(s2));
          } catch (e) {}
          self.setState({ stars: s2 });
        },
        starStyle:
          'position: absolute; top: 6px; right: 6px; width: 44px; height: 44px; border-radius: 999px; font-size: 20px; cursor: pointer; display: flex; align-items: center; justify-content: center; ' +
          (on
            ? 'background: #E86F51; color: #12160F; border: 0'
            : 'background: rgba(18,22,15,0.75); color: #F2EDE3; border: 1px solid rgba(242,237,227,0.5)'),
      };
    };
    var openH = function (id) {
      return function () {
        self.go('hood', { h: id });
      };
    };
    // Neighborhood cards and carousels land on the map with that neighborhood picked, so people see where it sits on the farm; the preview's Explore button goes deeper.
    var goFarm = function () {
      try {
        sessionStorage.removeItem('pkmap.view');
        sessionStorage.removeItem('pkmap.focus');
        sessionStorage.removeItem('pkmap.force');
        sessionStorage.removeItem('pkmap.frame');
      } catch (e) {}
      self.reset('hoods');
    };
    var mapH = function (id) {
      return function () {
        try {
          sessionStorage.setItem('pkmap.focus', id);
          sessionStorage.setItem('pkmap.force', '1');
        } catch (e) {}
        var i = -1;
        self.state.stack.forEach(function (e, k) {
          if (e.r === 'hoods') i = k;
        });
        self.setState({ mapHood: id, sheet: false, mapHover: null });
        if (i >= 0) {
          self.setState({ stack: self.state.stack.slice(0, i + 1) });
          self.toTop(self.state.stack[i].y || 0);
          self.announce();
        } else {
          self.go('hoods');
        }
      };
    };
    window.__pkMapH = mapH;
    window.__pkGoFarm = goFarm; // pk-home2: the Home neighborhood tile opens the map on that neighborhood, Explore all opens it on its title screen
    var setRow = function (s, small) {
      var on = !!stars[s.id];
      return {
        on: on ? 'true' : 'false',
        icon: on ? '★' : '☆',
        label:
          (on ? 'Remove ' : 'Add ') +
          ((d.artists[s.a] || {}).n || '') +
          ', ' +
          (dayN[s.d] || '') +
          ' ' +
          t12(s.s) +
          ' at ' +
          ((stage[s.st] || {}).n || '') +
          (on ? ' from' : ' to') +
          ' My Pickathon',
        btn: SEA === 'sched' || SEA === 'fest' ? starB(on, small) : 'display: none',
        toggle: function () {
          self.toggle(s.id);
        },
      };
    };
    if (SEA === 'fest' && !st.dayPicked) {
      var tdy = (function () {
        var n = new Date();
        n = new Date(n.getTime() - (n.getHours() < 5 ? 864e5 : 0));
        return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
      })();
      if (
        d.days.some(function (x) {
          return x.id === tdy;
        }) &&
        st.day !== tdy
      ) {
        st.day = tdy;
      }
    } /* Zale Nov 24: live, it opens on today and the NOW line; sets after midnight count as the night before until 5am. Opening on where you are on the farm is later. */
    out.dayTabs = d.days.map(function (x) {
      return {
        aria: x.f,
        label: phone
          ? x.n
          : x.f.split(',')[0] + ' ' + x.f.split(', ')[1].replace('July ', 'Jul ').replace('August ', 'Aug '),
        on: x.id === st.day ? 'true' : 'false',
        style: dayS(x.id === st.day),
        pick: function () {
          self.setState({ day: x.id, dayPicked: true });
        },
      };
    });
    var distance = function (a, b) {
      var A = d.hoods[a] && d.hoods[a].p,
        B = d.hoods[b] && d.hoods[b].p;
      if (!A || !B) return 9999;
      var dx = A[0] - B[0],
        dy = (A[1] - B[1]) * 1.3335;
      return Math.sqrt(dx * dx + dy * dy);
    };
    var walkMin = function (a, b) {
      return Math.max(1, Math.round(distance(a, b) * 0.13));
    };
    var sameNm = function (a, b) {
      return a.replace(/^The /, '').replace(/ Barn$/, '') === b.replace(/^The /, '').replace(/ Barn$/, '');
    };
    var galOf = function (H, n) {
      var G0 = H.g && H.g.length ? H.g : H.i ? [{ i: H.i, c: '' }] : [];
      G0 = G0.slice(0, 1).concat(shufS(G0.slice(1), 'g' + (H.n || '')));
      return G0.slice(0, n || 12).map(function (g, j) {
        return { i: g.i, c: g.c, hasC: !!g.c, alt: H.n + ' photo ' + (j + 1) };
      });
    };
    var kindName = {
      stage: 'Stage neighborhood',
      around: 'Gathering neighborhood',
      wellness: 'Gathering neighborhood',
      family: 'Gathering neighborhood',
      camp: 'Camping neighborhood',
    };
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var sDate = function (x) {
      return MON.at(Number(x.slice(5, 7)) - 1) + ' ' + Number(x.slice(8, 10)) + ', ' + x.slice(0, 4);
    };
    var openS = function (id) {
      return function () {
        self.go('story', { s: id });
      };
    };
    var sCard = function (s) {
      var xx = s.x || '';
      if (xx.length > 150) xx = xx.slice(0, 150).replace(/\s+\S*$/, '') + '…';
      return {
        t: s.t,
        x: xx,
        i: s.i,
        meta: s.ty + ' · ' + sDate(s.d),
        open: openS(s.id),
        tags: s.h
          .map(function (h) {
            return d.hoods[h] ? d.hoods[h].n : '';
          })
          .concat(
            s.a.slice(0, 3).map(function (a) {
              return d.artists[a] ? d.artists[a].n : '';
            })
          )
          .filter(Boolean)
          .join(' · '),
      };
    };
    var stories = d.stories || [];
    var moreKey = R + ':' + (cur.a || cur.h || cur.s || cur.p || '');
    var isMore = !!st.more[moreKey];
    var toggleMore = function () {
      var m = Object.assign({}, self.state.more);
      m[moreKey] = !isMore;
      self.setState({ more: m });
    };
    var linkGo = function (u) {
      u = u || '';
      var loc = /^\//.test(u) || /pickathon\.com/i.test(u);
      if (!loc) return null;
      var pm = /pickathon\.com\/(20\d\d\/\d\d\/[^\/?#]+)/.exec(u);
      if (pm) {
        var sx = (d.stories || []).filter(function (x) {
          return (x.u || '').indexOf(pm[1]) >= 0;
        })[0];
        return sx ? openS(sx.id) : null;
      }
      var m = /\/info\/([\w-]+)/.exec(u);
      var hsh = (u.split('#')[1] || '').toLowerCase();
      if (m && d.pages && d.pages[m[1]]) {
        if (cur.r === 'page' && cur.p === m[1])
          return function () {
            try {
              var hs3 = [].slice.call(document.querySelectorAll('h2[id^=pk-h-]'));
              var w = hsh.replace(/[-_]/g, ' ');
              var t = hs3.filter(function (h) {
                var x = h.textContent.toLowerCase();
                return (
                  w &&
                  (x.indexOf(w) >= 0 ||
                    w.split(' ').some(function (q) {
                      return q.length > 3 && x.indexOf(q) >= 0;
                    }))
                );
              })[0];
              (t || hs3[0] || document.body).scrollIntoView({ behavior: 'smooth', block: 'start' });
            } catch (e) {}
          };
        return openP(m[1]);
      }
      var am = /\/artists?\/([\w-]+)/.exec(u);
      if (am && d.artists[am[1]]) return openA(am[1]);
      var hm2 = /\/neighborhoods?\/([\w-]+)/.exec(u);
      if (hm2 && d.hoods[hm2[1]]) return openH(hm2[1]);
      if (/curation/i.test(u) && d.hoods.curation) return openH('curation');
      var plm = /\/plan\/([\w-]+)(?:\/([\w-]+))?/.exec(u);
      if (plm)
        return function () {
          self.go('info', plm[2] ? { step: plm[1], c: plm[2] } : { step: plm[1] });
        };
      if (/\/tickets/i.test(u)) return nav('tickets');
      if (/\/map\b|#neighborhoods|\/neighborhoods/i.test(u))
        return function () {
          if (SEA === 'fest') self.reset('home');
          else self.go('hoods');
        };
      if (/\/lineup/i.test(u)) return nav('lineup');
      if (/\/schedule/i.test(u)) return nav('schedule');
      if (/\/blog\/?$|\/stories/i.test(u)) return nav('stories');
      if (/\/partners/i.test(u)) return nav('partners');
      return null;
    };
    var autoL = function (segs) {
      var r = [];
      segs.forEach(function (g) {
        if (!g.isT) {
          r.push(g);
          return;
        }
        var re = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|(\(?\b\d{3}\)?[-. ]\d{3}[-.]\d{4}\b)/g,
          last = 0,
          m;
        while ((m = re.exec(g.t))) {
          if (m.index > last) r.push({ t: g.t.slice(last, m.index), isT: true });
          r.push({ t: m[0], isA: true, tg: '_self', u: m[1] ? 'mailto:' + m[1] : 'tel:' + m[0].replace(/[^\d]/g, '') });
          last = m.index + m[0].length;
        }
        if (last < g.t.length) r.push({ t: g.t.slice(last), isT: true });
      });
      return r;
    };
    var segsOf = function (t, LK) {
      t = String(t == null ? '' : t);
      LK = (LK || []).filter(function (l) {
        var m = /pickathon\.com\/info\/([\w-]+)/.exec(l[1]);
        return !m || (d.pages && d.pages[m[1]]);
      });
      var out2 = [],
        used = {};
      if (!LK.length) return autoL([{ t: t, isT: true }]);
      var rest = t;
      while (rest) {
        var best = -1,
          bl = null;
        LK.forEach(function (l, li) {
          if (used[li]) return;
          var i = rest.indexOf(l[0]);
          if (i >= 0 && (best < 0 || i < best)) {
            best = i;
            bl = [l, li];
          }
        });
        if (best < 0) {
          out2.push({ t: rest, isT: true });
          break;
        }
        if (best > 0) out2.push({ t: rest.slice(0, best), isT: true });
        used[bl[1]] = true;
        var g = linkGo(bl[0][1]);
        out2.push(
          g
            ? { t: bl[0][0], isB: true, go: g }
            : { t: bl[0][0], isA: true, u: bl[0][1], tg: /^(mailto|tel):/.test(bl[0][1]) ? '_self' : '_blank' }
        );
        rest = rest.slice(best + bl[0][0].length);
      }
      return autoL(out2);
    };
    var blockRows = function (bl, LK) {
      var hi = 0;
      return (bl || []).map(function (b) {
        return {
          hid: b[0] === 'h' ? 'pk-h-' + hi++ : '',
          isH: b[0] === 'h',
          isP: b[0] === 'p',
          isQ: b[0] === 'q',
          isC: b[0] === 'c',
          isL: b[0] === 'l',
          text: b[0] === 'l' ? '' : b[1],
          segs: b[0] === 'p' ? segsOf(b[1], LK) : [],
          items:
            b[0] === 'l'
              ? b[1].map(function (t) {
                  return { text: t, segs: segsOf(t, LK) };
                })
              : [],
        };
      });
    };
    var openP = function (slug) {
      return function () {
        self.go('page', { p: slug });
      };
    };
    var infoGo = function (it) {
      var k = it[1],
        v = it[2];
      if (k === 'plan')
        return function () {
          var pv = String(v).split(':');
          self.go('info', pv[1] ? { step: pv[0], c: pv[1] } : { step: pv[0] });
        };
      if (k === 'page') return openP(v);
      if (k === 'story') return openS(v);
      if (k === 'hood') return openH(v);
      if (k === 'lineup')
        return function () {
          self.go('lineup');
          self.setState({ lineup: v });
        };
      if (v === 'map' || v === 'home') return out.goHome;
      return nav(v);
    };
    var linkLabel = function (u) {
      var m = u.match(/instagram|facebook|bandcamp|spotify|youtube|soundcloud|tiktok|twitter|\/\/(?:www\.)?x\.com/i);
      if (m && /x\.com/i.test(m[0])) m = ['x.com'];
      var NM = {
        instagram: 'Instagram',
        facebook: 'Facebook',
        bandcamp: 'Bandcamp',
        spotify: 'Spotify',
        youtube: 'YouTube',
        soundcloud: 'SoundCloud',
        tiktok: 'TikTok',
        twitter: 'X',
        'x.com': 'X',
      };
      return m ? NM[m[0].toLowerCase()] : 'Website';
    };

    if (R === 'lineup')
      RVX('lineup', {
        SEA: SEA,
        TAGOF: TAGOF,
        aStar: aStar,
        byArtist: byArtist,
        chip: chip,
        d: d,
        dayN: dayN,
        hereOf: hereOf,
        kindOf: kindOf,
        luName: luName,
        noSched: noSched,
        openA: openA,
        out: out,
        phone: phone,
        self: self,
        setsOf: setsOf,
        st: st,
        stage: stage,
        svc: svc,
        svcN: svcN,
        tagsFor: tagsFor,
        tagsOf: tagsOf,
        topSongs: topSongs,
        whenOf: whenOf,
      });
    if (R === 'artist')
      RVX('artist', {
        SEA: SEA,
        aStar: aStar,
        byArtist: byArtist,
        cur: cur,
        d: d,
        goPastY: goPastY,
        hoodIdOf: hoodIdOf,
        isMore: isMore,
        kindOf: kindOf,
        linkLabel: linkLabel,
        luName: luName,
        noSched: noSched,
        openA: openA,
        openH: openH,
        out: out,
        phone: phone,
        sCard: sCard,
        self: self,
        setRow: setRow,
        setsOf: setsOf,
        st: st,
        stage: stage,
        stories: stories,
        svc: svc,
        t12: t12,
        tagsFor: tagsFor,
        tagsOf: tagsOf,
        toggleMore: toggleMore,
        topSongs: topSongs,
        whenOf: whenOf,
      });
    if (R === 'schedule')
      RVX('schedule2', {
        SEA: SEA,
        chip: chip,
        d: d,
        hoodIdOf: hoodIdOf,
        ms: ms,
        nowMs: nowMs,
        openA: openA,
        openH: openH,
        out: out,
        phone: phone,
        sameNm: sameNm,
        self: self,
        st: st,
        stage: stage,
        stars: stars,
        t12: t12,
      });
    if (R === 'hoods')
      RVX('hoods', {
        OFFMAP: OFFMAP,
        d: d,
        hoodIdOf: hoodIdOf,
        openH: openH,
        out: out,
        phone: phone,
        self: self,
        st: st,
      });
    /* hood: moved to 19NN-rv-hood.js, runs at the last guard */
    if (d && d.partners) {
      var lsz = function (q, A, mh) {
        var a = q.la || 2.5,
          w = Math.sqrt(A * a),
          h = w / a;
        if (h > mh) {
          h = mh;
          w = h * a;
        }
        return (
          'display: block; width: ' +
          Math.round(w) +
          'px; height: ' +
          Math.round(h) +
          'px; max-width: 100%; object-fit: contain; opacity: 0.88'
        );
      };
      var pq = function (q) {
        return {
          n: q.n,
          u: q.u || 'https://pickathon.com/partners/',
          l: q.lc || q.l,
          ls: lsz(q, 2600, 52),
          lb: lsz(q, 7000, 96),
          r: q.r,
          hasR: !!q.r,
        };
      };
      var flatOpts = function (pre, arr, n, f) {
        var o = {};
        for (var q = 0; q < n; q++) {
          var it = arr[q],
            r = it ? f(it) : { v: '', t: '', s: false };
          o[pre + q + 'v'] = r.v;
          o[pre + q + 't'] = r.t;
          o[pre + q + 's'] = !!r.s;
          o[pre + q + 'h'] = !it;
        }
        return o;
      };
      if (out.sched && out.sched.stages) {
        out.sched.hasStages = out.sched.stages.length > 0;
        out.sched.noneHere = !out.sched.hasStages;
        out.sched.noneText = 'Nothing starred on this day yet. Switch to All and tap ☆ on any set to add it.';
      }
      if (out.lsn && out.lsn.lists) {
        Object.assign(
          out.lsn,
          flatOpts('p', out.lsn.lists, 12, function (x) {
            return { v: x.i, t: x.n, s: x.sel };
          }),
          flatOpts('s', out.lsn.svcs, 5, function (x) {
            return { v: x.id, t: x.label, s: x.sel };
          })
        );
      }
      if (out.hm && out.hm.dayOpts)
        Object.assign(
          out.hm,
          flatOpts('d', out.hm.dayOpts, 5, function (x) {
            return { v: x.v, t: x.l, s: x.sel };
          })
        );
      if (R === 'hood')
        RVX('hood', {
          HB: HB,
          NBHM: NBHM,
          NBKD: NBKD,
          NBPG: NBPG,
          NBR: NBR,
          OFFMAP: OFFMAP,
          PILL: PILL,
          R: R,
          SEA: SEA,
          VIDS: VIDS,
          ZONES: ZONES,
          byArtist: byArtist,
          cur: cur,
          d: d,
          distance: distance,
          galOf: galOf,
          hoodIdOf: hoodIdOf,
          isMore: isMore,
          kindName: kindName,
          luName: luName,
          nav: nav,
          nmKg: nmKg,
          openA: openA,
          openH: openH,
          openP: openP,
          out: out,
          pad: pad,
          phone: phone,
          sCard: sCard,
          saleOpen: saleOpen,
          self: self,
          setRow: setRow,
          shufS: shufS,
          st: st,
          stage: stage,
          stories: stories,
          t12: t12,
          toggleMore: toggleMore,
          vYT: vYT,
          walkMin: walkMin,
          whenOf: whenOf,
        });
      out.pq =
        self._pq ||
        (self._pq = (function () {
          var Q = [
            ['The New York Times, 2026', 'One of eight festivals to see this summer.'],
            ['Rolling Stone', 'This is what all music festivals should be like.'],
            ['The New York Times', 'Sharp and idiosyncratic.'],
            ['NPR', 'Playing at Pickathon can be a career-defining moment.'],
            ['Billboard', 'A festival that points the way.'],
            ['Vice', 'Pickathon has seriously challenged all notions of what a festival can and should be.'],
            ['Paste Magazine', 'The Best Indie Festival in the Country.'],
            ['Pitchfork', 'The Most Unique Festival of 2018.'],
            ['The Guardian', 'The best US summer festival lineups.'],
            ['USA Today', 'You need to know about Pickathon.'],
            ['Forbes', 'An exceptional experience.'],
            ['The Independent', 'A fantasy wonderland, a hopeful little utopia.'],
            ['Spin', 'Most ecologically friendly music festival.'],
            [
              'The A.V. Club',
              'Pickathon succeeds because of its enchanting, woodland-fairy-like location and killer lineup.',
            ],
            ['Stereogum', 'Impressively all-over-the-map lineup.'],
            ['Consequence of Sound', 'The best festival experience.'],
            ['Time', 'Best Music Festivals.'],
            ['The Recording Academy / GRAMMYs', 'An ‘experiential’ music wonderland.'],
            ['Vice', 'America’s Wild Festival Paradise.'],
            ['Noisey', 'It’s what other music festivals claim to be — an experience.'],
            ['The Seattle Times', 'Beloved ‘fantasy island’ music festival.'],
            [
              'KEXP',
              'The culture of Pickathon dominates, winning over those who don’t regularly participate in festivals.',
            ],
            ['BrooklynVegan', 'Known for its unique atmosphere that combines music with a sense of community.'],
            ['FLOOD Magazine', 'This is what Woodstock was supposed to be.'],
            ['Sunset', 'Legendary celebration.'],
            ['The Austin Chronicle', 'As much a vacation as a music festival.'],
            ['No Depression', 'One of the most cutting-edge roots music festivals in the US.'],
            ['The Oregonian', 'A beloved tradition for music lovers.'],
            ['The Stranger', 'An alternate reality festival utopia.'],
            ['Willamette Week', 'It works because it’s hopeful and it means it.'],
            ['Relix', 'Continually setting new standards and practices.'],
            ['Aquarium Drunkard', 'Once again, fantastic.'],
            ['Portland Monthly', 'Among the country’s most beloved festivals.'],
            ['Red Bull', 'There’s no place quite like Pickathon.'],
            ['Gigwise', 'Insanely well-curated.'],
            ['Folk Alley', 'Pickathon sets a standard for music festivals everywhere.'],
            ['JamBase', 'An immersive experience that blends nature with music.'],
            ['Live For Live Music', 'One of the greenest, eclectic, enjoyable festivals in the country.'],
            ['Travel Portland', 'An enchanted forest, where magic emerges around every corner.'],
            [
              'Portland Monthly',
              'Pickathon continues to innovate, offering unique experiences that set it apart from other festivals.',
            ],
            ['The AU Review', 'It’s truly a vibe like no other.'],
            ['MXDWN', 'A must-attend event.'],
          ];
          var top = Q.slice(0, self._visit ? 15 : 5),
            f = Math.floor(Math.random() * top.length),
            first = top[f],
            rest = Q.filter(function (x, i) {
              return i !== f;
            });
          for (var i = rest.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1)),
              t = rest[i];
            rest[i] = rest[j];
            rest[j] = t;
          }
          return [first].concat(rest).map(function (x, i) {
            return { s: x[0], t: x[1], st: 'animation-delay: ' + i * 7 + 's' };
          });
        })());
      out.whyReel = !st.reelOK
        ? []
        : shufS(
            [
              'i/p574.jpg',
              'i/p656.jpg',
              'i/p563.jpg',
              'i/p775.jpg',
              'i/p632.jpg',
              'i/p750.jpg',
              'i/p729.jpg',
              'i/p536.jpg',
              'i/p592.jpg',
              'i/p479.jpg',
              'i/p640.jpg',
              'i/p629.jpg',
              'i/p652.jpg',
              'i/p766.jpg',
              'i/p439.jpg',
              'i/p659.jpg',
              'i/p476.jpg',
              'i/p746.jpg',
              'i/p747.jpg',
              'i/p595.jpg',
            ],
            'why'
          ).map(function (i, k) {
            return { i: i, st: 'animation-delay: ' + (k + 1) * 5 + 's' };
          });
      out.nlc = (function () {
        if (SEA !== 'off') return { show: false, whyShow: false };
        var gN = '';
        if (R === 'lineup' && st.genre) {
          var G0 = ((d && d.genres) || []).filter(function (g) {
            return g.id === st.genre;
          })[0];
          gN = G0 ? G0.n : '';
        }
        var h =
          R === 'lineup'
            ? gN
              ? 'Liked 2026’s ' + gN + '? Hear the 2027 names first'
              : 'Who’s next? Hear the 2027 lineup first'
            : R === 'past'
              ? 'The next ones play Aug 5–8, 2027'
              : 'Hear who plays in 2027 first';
        return {
          show: R === 'lineup' || R === 'past' || R === 'artist',
          whyShow: R === 'why' && !!st.whyLu,
          wh: 'The 2027 lineup isn’t out yet',
          h: h,
          sub: 'We’ll ' + askVerb + ' you the moment the 2027 lineup drops, with the presale link.',
        };
      })();
      out.fnlShow = !st.nlDone && R !== 'tickets';
      out.spons = {
        grid:
          'display: grid; gap: 10px; margin-top: 16px; grid-template-columns: ' +
          (phone ? '1fr' : 'repeat(3, minmax(0, 1fr))'),
        facts: [
          ['10,000', 'people on the farm on the peak day, with most of them camping all weekend'],
          [
            'NYT · Paste',
            'One of eight festivals to see in summer 2026 (The New York Times). Best independent music festival (Paste).',
          ],
          [
            '2 AIA awards',
            'for the Treeline Stage and the Cherry Hill neighborhood. Architecture awards, for a music festival.',
          ],
        ].map(function (f) {
          return { n: f[0], t: f[1] };
        }),
      };
      out.close = (function () {
        var skip = {
          tickets: 1,
          account: 1,
          build: 1,
          search: 1,
          why: 1,
          hood: 1,
          hoods: 1,
          past: 1,
          partners: 1,
          press: 1,
          about: 1,
        };
        if (skip[R]) return { show: false };
        var nSv = Object.keys(stars).filter(function (k) {
            return k.indexOf('a:') === 0 && d.artists[k.slice(2)];
          }).length,
          c = null;
        if (SEA === 'off' && saleOpen && R === 'home') return { show: false };
        if (SEA === 'off' && saleOpen)
          c = {
            eye: tierName + ' · on now',
            head:
              '3-day pass with camping ' +
              m27(pr27f('p3')) +
              ' (regular ' +
              m27(fe27(Math.ceil(PR27.p3[TIX.regularCol]))) +
              ') · 4-day ' +
              m27(pr27f('p4')) +
              ' (regular ' +
              m27(fe27(Math.ceil(PR27.p4[TIX.regularCol]))) +
              ')' +
              '.',
            sub: 'Camping included.' + (TIX.planNote ? ' ' + TIX.planNote : ''),
            /* Round 3 A13 */ cta: 'Get passes',
            go: nav('tickets'),
          }; /* Round 3 A4: no 'next tier without notice' (the sale says when it ends); A3: when plans open */
        else if (SEA === 'off') {
          if (
            R === 'home' ||
            R === 'partners' ||
            R === 'info' ||
            R === 'lineup' ||
            R === 'past' ||
            R === 'act' ||
            R === 'mine' ||
            R === 'schedule' ||
            R === 'watch'
          )
            return { show: false };
          /* QA M3/M10, Round 3 A9: the build pitch stays on Build and the neighborhood pages, not Home, Plan, Lineup, artist pages, My Pickathon or Schedule */ c =
            {
              eye: 'Need something built?',
              head: 'Pickathon builds it, then gives it away.',
              sub: 'A stage, a patio, a classroom. Built for the festival, then yours for good.',
              cta: 'Start a project',
              go: nav('build'),
            };
        } else if (SEA === 'lineup')
          c = {
            eye: '2027 passes',
            head: nSv
              ? 'You’ve starred ' + nSv + (nSv === 1 ? ' band. ' : ' bands. ') + 'Get your pass.'
              : 'The lineup is out. Passes are on sale.',
            sub: 'Most bands play twice, so you’ll catch them all. Camping included.',
            cta: 'Get 2027 tickets',
            go: nav('tickets'),
          };
        else if (SEA === 'sched')
          c =
            R === 'schedule' || R === 'mine'
              ? {
                  eye: 'Coming for a day?',
                  head: 'Pick the day your bands play.',
                  sub: 'Day tickets for Thursday through Sunday, no camping.',
                  cta: 'Day tickets',
                  go: nav('tickets'),
                }
              : {
                  eye: 'Set times are out',
                  head: 'Build my weekend',
                  sub: 'Star what you want. We fit the rest around it, using second sets when two clash.',
                  cta: 'Plan my weekend',
                  go: nav('schedule'),
                };
        else if (SEA === 'fest') {
          if (R === 'home' || R === 'hoods' || R === 'schedule') return { show: false };
          c = {
            eye: 'On the farm',
            head: 'What’s on right now',
            sub: 'Every stage, by time, with your starred sets first.',
            cta: 'See the schedule',
            go: nav('schedule'),
          };
        }
        if (!c) return { show: false };
        c.show = true;
        c.wrap = 'max-width: 1280px; margin: 0 auto; padding: ' + (phone ? '4px 16px 24px' : '8px 24px 32px');
        return c;
      })();
      var embOf = function (u) {
        u = u || '';
        var sm = u.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|artist|episode)\/([\w]+)/);
        if (sm)
          return [
            'https://open.spotify.com/embed/' + sm[1] + '/' + sm[2] + '?utm_source=generator&theme=0',
            sm[1] === 'track' || sm[1] === 'episode' ? 80 : 152,
          ];
        var am0 = /music\.apple\.com\/[a-z]{2}\/(album|song)\//.test(u);
        if (am0) return [u.replace('music.apple.com', 'embed.music.apple.com'), /[?&]i=|\/song\//.test(u) ? 175 : 175];
        if (/open\.spotify\.com\/playlist\//.test(u))
          return [
            u.replace('open.spotify.com/playlist/', 'open.spotify.com/embed/playlist/').split('?')[0] +
              '?utm_source=generator&theme=0',
            80,
          ];
        var tm = u.match(/tidal\.com\/(?:browse\/)?playlist\/([\w-]+)/);
        if (tm) return ['https://embed.tidal.com/playlists/' + tm[1], 200];
        if (/music\.apple\.com\/.*playlist/.test(u))
          return [u.replace('music.apple.com', 'embed.music.apple.com'), 175];
        var ym = u.match(/[?&]list=([\w-]+)/);
        if (/youtube\.com/.test(u) && ym) return ['https://www.youtube.com/embed/videoseries?list=' + ym[1], 200];
        return ['', 0];
      };
      self._playUrl = function (u, what) {
        var e = embOf(u);
        if (!e[0]) return false;
        self._lbAt = Date.now();
        self.setState({ lbSrc: e[0], lbH: e[1], lbOpen: true, lbWhat: what || 'Now playing' });
        return true;
      };
      self.playList = function (idx) {
        var P = ((out.lsn && out.lsn.allRaw) || [])[idx];
        if (!P) return;
        var u = P[svc] || P.sp || '',
          e = embOf(u);
        if (e[0]) {
          self._lbAt = Date.now();
          self.setState({ plI: idx, lbSrc: e[0], lbH: e[1], lbOpen: true, lbWhat: P.main ? 'The 2026 lineup' : P.n });
        } else {
          self.setState({ plI: idx, lbOpen: true });
          try {
            window.open(u, '_blank', 'noopener');
          } catch (x) {}
        }
      };
      /* listen: moved to 19NN-rv-listen.js, runs at the last guard */
      RVX('listen', { R: R, d: d, phone: phone, self: self, st: st, svc: svc });
      (function () {
        var PL = (d && d.playlists) || {},
          SV = [
            ['sp', 'Spotify'],
            ['am', 'Apple Music'],
            ['yt', 'YouTube Music'],
            ['az', 'Amazon Music'],
            ['td', 'Tidal'],
          ];
        var by = {},
          put = function (y, p) {
            (by[y] = by[y] || []).push(p);
          };
        if (PL.main) put('2026', Object.assign({}, PL.main, { label: 'Full lineup' }));
        (PL.more || []).forEach(function (p) {
          put('2026', Object.assign({}, p, { label: p.n }));
        });
        (PL.past || []).forEach(function (p) {
          var l = String(p.n || '').replace(/^\d{4}\s+/, '');
          l = /^lineup$/i.test(l) ? 'Full lineup' : l.charAt(0).toUpperCase() + l.slice(1);
          put(String(p.y), Object.assign({}, p, { label: l }));
        });
        var ys = Object.keys(by).sort().reverse(),
          latest = ys[0] || '2026';
        var pgY =
            R === 'past' && st.pastY && by[st.pastY]
              ? st.pastY
              : R === 'act' && st.tmY && by[st.tmY] && st.tmY < '2026'
                ? st.tmY
                : '',
          atK = R === 'past' ? String(st.pastY || '') : '',
          cxY = R === 'past' ? String(st.pastY || '') : R === 'act' || R === 'hood' ? String(st.tmY || '') : '',
          noPl = !!(cxY && cxY < '2026' && !by[cxY]),
          Y = by[st.lsY] && (st.lsYAt || '') === atK ? st.lsY : pgY || latest,
          list = by[Y] || [],
          pi = Math.min(st.lsI || 0, Math.max(0, list.length - 1)),
          P = list[pi] || {};
        var avail = SV.filter(function (x) {
            return !!P[x[0]];
          }),
          sv = P[svc] ? svc : avail[0] ? avail[0][0] : 'sp',
          svN = (SV.filter(function (x) {
            return x[0] === sv;
          })[0] || ['', 'Spotify'])[1];
        var u = P[sv] || '',
          lo = st.lsOpen || '';
        var opt = function (label, on, fn) {
          return { label: label, on: on, mark: on ? '✓' : '', color: on ? '#D6B54A' : '#F2EDE3', pick: fn };
        };
        var tg = function (k) {
          return function () {
            self.setState({ lsOpen: lo === k ? '' : k });
          };
        };
        Object.assign(out.lb, {
          show: out.lb.show && !noPl,
          yVal: 'Pickathon ' + Y,
          yOpen: lo === 'y',
          yOpenA: lo === 'y' ? 'true' : 'false',
          yChev: lo === 'y' ? '▴' : '▾',
          yToggle: tg('y'),
          yOpts: ys.map(function (y) {
            return opt('Pickathon ' + y, y === Y, function () {
              self.setState({ lsY: y, lsYAt: atK, lsI: 0, lsOpen: '' });
            });
          }),
          pVal: P.label || 'Full lineup',
          pOpen: lo === 'p',
          pOpenA: lo === 'p' ? 'true' : 'false',
          pChev: lo === 'p' ? '▴' : '▾',
          pToggle: tg('p'),
          pOpts: list.map(function (p, k) {
            return opt(p.label, k === pi, function () {
              self.setState({ lsI: k, lsOpen: '' });
            });
          }),
          sVal: svN,
          sOpen: lo === 's',
          sOpenA: lo === 's' ? 'true' : 'false',
          sChev: lo === 's' ? '▴' : '▾',
          sToggle: tg('s'),
          sOpts: avail.map(function (x) {
            return opt(x[1], x[0] === sv, function () {
              try {
                window.localStorage.setItem('pk-svc', x[0]);
              } catch (e) {}
              self.setState({ svc: x[0], lsOpen: '' });
            });
          }),
          svcCls: 'pk-sv-' + sv,
          playLabel: 'Listen on ' + svN + ' ↗',
          note:
            'Opens ' + (P.label ? 'Pickathon ' + Y + ' · ' + P.label : 'the playlist') + ' in your ' + svN + ' app.',
          hasFollow: !!(PL.follow && PL.follow[sv]),
          follow: (PL.follow && PL.follow[sv]) || '',
          svcN: svN,
          play: function () {
            if (!u) return;
            try {
              (
                window.__pkOpenMusic ||
                function (x) {
                  window.open(x, '_blank', 'noopener');
                }
              )(u);
            } catch (e) {}
          },
          toggle: function () {
            self.setState({ lbOpen: !st.lbOpen, lsOpen: '' });
          },
          started: false,
          iconText: 'Listen',
          iconLabel:
            'Listen to Pickathon' /* Round 3.5 (Zale): the word on every size; style and place in tools/home_r2/home2.css */,
        });
        if (!self._lbOut) {
          self._lbOut = 1;
          var away = function () {
            if (self.state.lbOpen) self.setState({ lbOpen: false, lsOpen: '' });
          };
          document.addEventListener(
            'pointerdown',
            function (e) {
              if (!self.state.lbOpen) return;
              var t = e.target;
              if (t && t.closest && t.closest('.pk-lsn')) return;
              away();
            },
            true
          );
          document.addEventListener(
            'keydown',
            function (e) {
              if (e.key === 'Escape') away();
            },
            true
          );
          self._lbT = Date.now();
          var bump = function (e) {
            var t = e.target;
            if (t && t.closest && t.closest('.pk-lsn')) self._lbT = Date.now();
          };
          ['pointerdown', 'pointermove', 'keydown', 'focusin', 'scroll'].forEach(function (n) {
            document.addEventListener(n, bump, true);
          });
          setInterval(function () {
            var S = self.state;
            if (!S.lbOpen) {
              self._lbT = Date.now();
              return;
            }
            if (S.lsOpen) {
              self._lbT = Date.now();
              return;
            }
            if (Date.now() - self._lbT > 25000) away();
          }, 2000);
        }
      })();
      /* lineupArch: moved to 19NN-rv-lineupArch.js, runs at the last guard */
      var archAll = function () {
        var PKV = function (vm) {
          return !!(vm && vm.u && /from Pickathon|Pickathon documentary/i.test(vm.t || ''));
        };
        var all = [];
        ((d.past && d.past.deep) || []).forEach(function (x) {
          var k = VKIND(x.l);
          var isX = x.t === 'x';
          var leg = isX ? /legend$/.test(k) : !!(LEGL[x.n] || LEGV[x.n] || x.lg);
          var vm = PKV(x.v) ? x.v : PKV(x.m) ? x.m : null;
          var ext = !vm && (isX || x.mx) && x.m && x.m.u ? x.m : null;
          var my = vm && vm.t && vm.t.match(/(19|20)\d\d/);
          var yr = x.pyr || (my ? my[0] : (x.y || [])[0]);
          var cat = !isX ? 'music' : /^Comedy/.test(k) ? 'comedy' : /^Literary/.test(k) ? 'lit' : 'screen';
          all.push({
            n: x.n,
            kind: isX
              ? k
              : leg
                ? 'Music legend'
                : 'Discovery' +
                  (x.g
                    ? ' · ' +
                      String(x.g).replace(/^./, function (c) {
                        return c.toUpperCase();
                      })
                    : ''),
            leg: leg,
            cat: cat,
            g: x.g || '',
            rank: { h: 0, b: 1, r: 3, x: leg ? 2 : 4 }[x.t] || 3,
            years: x.y || [],
            yr: String(yr || ''),
            line: VTEXT(x.l),
            sp: x.sp || '',
            img: x.pi || (d.photoOf || {})[x.n] || ALI[x.n] || '',
            ext: !!ext,
            vu: vm ? vm.u : ext ? ext.u : '',
            vt: vm ? PILL('', my ? my[0] : yr) : ext ? String(ext.t || 'Watch').replace(/^▶\s*/, '') : '',
          });
        });
        [
          ['Mavis Staples', 2011],
          ['Yo La Tengo', 2016],
          ['Charles Bradley', 2017],
          ['Preservation Hall Jazz Band', 2019],
          ['Taj Mahal', 2025],
          ['Steve Earle', 2026],
          ['Holy Modal Rounders', 1999],
          ['Iris DeMent', 2006],
          ['Ray Wylie Hubbard', 2011],
          ['Jonathan Richman', 2014],
          ['Ernest Ranglin', 2015],
          ['Tinariwen', 2015],
          ['King Sunny Adé', 2016],
          ['Robyn Hitchcock', 2017],
          ['Built to Spill', 2018],
          ['Blind Boys of Alabama', 2018],
          ['Hailu Mergia', 2018],
          ['Phil Lesh & The Terrapin Family Band', 2019],
          ['GZA', 2022],
          ['Lee Fields', 2023],
          ['Bonnie “Prince” Billy', 2024],
          ['Marcos Valle', 2026],
        ].forEach(function (gg, q) {
          var n = gg[0];
          if (
            all.some(function (a) {
              return a.n === n || a.n.indexOf(n) === 0 || n.indexOf(a.n) === 0;
            })
          )
            return;
          var lv = LEGV[n];
          var P = (d.legpi || {})[n] || {};
          all.push({
            n: n,
            kind: 'Music legend',
            leg: true,
            cat: 'music',
            g: '',
            rank: q < 6 ? 0.5 : 2,
            years: (d.legy || {})[n] || [gg[1]],
            yr: String(P.y || gg[1]),
            line: LEGL[n] || (d.legacc || {})[n] || 'Played the farm in ' + gg[1] + '.',
            img: P.i || (d.photoOf || {})[n] || ALI[n] || '',
            vu: lv ? lv.u : '',
            vt: lv ? 'Watch from Pickathon ' + lv.y : '',
          });
        });
        ((d && d.deepcuts) || []).forEach(function (x) {
          if (
            !x ||
            !x.n ||
            all.some(function (a) {
              return a.n === x.n;
            })
          )
            return;
          var ys = (x.y || []).map(Number).filter(Boolean);
          all.push({
            n: x.n,
            kind: 'Deep cut',
            leg: false,
            dc: true,
            cat: 'music',
            g: x.g || '',
            rank: 5,
            years: ys,
            yr: String(ys[0] || ''),
            line: x.line || '',
            sp: x.sp || '',
            src: x.src || '',
            img: x.pi || x.i || '',
            vu: (x.m && x.m.u) || '',
            vt: x.m && x.m.u ? PILL(x.m.t, ys[0]) : '',
          });
        });
        try {
          var CT = d.archCT || [],
            nkA = function (x) {
              return String(x || '')
                .normalize('NFKD')
                .replace(/[̀-ͯ]/g, '')
                .toLowerCase()
                .replace(/^the\s+/, '')
                .replace(/[^a-z0-9]/g, '');
            },
            byK = {};
          all.forEach(function (a) {
            if (a.cat === 'music') byK[nkA(a.n)] = a;
          });
          var findA = function (k) {
            if (byK[k]) return byK[k];
            var hit = null;
            Object.keys(byK).some(function (k2) {
              if (Math.min(k.length, k2.length) >= 6 && (k.indexOf(k2) === 0 || k2.indexOf(k) === 0)) {
                hit = byK[k2];
                return true;
              }
              return false;
            });
            return hit;
          };
          var GLc = function (g) {
            var GN = { hiphop: 'Hip-hop', global: 'Global', electronic: 'Electronic', experimental: 'Experimental' };
            return g
              ? ' · ' +
                  (GN[g] ||
                    String(g).replace(/^./, function (c) {
                      return c.toUpperCase();
                    }))
              : '';
          };
          CT.forEach(function (c) {
            var k = nkA(c.n),
              a = findA(k);
            var kind = c.k === 'leg' ? 'Music legend' : c.k === 'deep' ? 'Deep cut' : 'Discovery' + GLc(c.g);
            if (a && a.__ct) return;
            if (a) {
              a.__ct = 1;
              a.m = c.m;
              a.cf = c.c || '';
              a.ctk = c.k;
              a.ks = c.ks || null;
              if (c.l && c.l.length <= 120) {
                a.line = c.l;
                a.ctl = c.l;
              }
              /* Nov 22 06:14: only short card lines (Copy Review's are <= 93); old long stories never replace card text */ /* copy_review-32: Copy Review's archCT line wins over older text */ if (
                c.k === 'disc'
              )
                a.yr = String(c.y);
              var cur = a.dc ? 'deep' : a.leg ? 'leg' : 'disc';
              if (cur !== c.k) {
                a.leg = c.k === 'leg';
                a.dc = c.k === 'deep';
                a.kind = c.k === 'disc' ? 'Discovery' + GLc(a.g || c.g) : kind;
                a.rank = c.k === 'deep' ? 5 : c.m >= 8 ? 1 : 3;
                a.yr = String(c.y);
              }
              if (!a.g && c.g) a.g = c.g;
              return;
            }
            var ys = (c.ys || [c.y]).filter(function (y) {
              return y < 2025 || c.y >= 2025;
            });
            var PH = ((d.yearPhotos || {})[String(c.y)] || {})[c.n];
            var na = {
              n: c.n,
              kind: kind,
              leg: c.k === 'leg',
              dc: c.k === 'deep',
              cat: 'music',
              g: c.g || '',
              rank: c.k === 'deep' ? 5 : c.m >= 8 ? 1 : 3,
              years: ys,
              yr: String(c.y),
              line: c.l || '',
              ctl: c.l && c.l.length <= 120 ? c.l : '',
              sp: '',
              img: (PH && PH.i) || (d.photoOf || {})[c.n] || ALI[c.n] || '',
              vu: '',
              vt: '',
              ct: 1,
              m: c.m,
              cf: c.c || '',
              ctk: c.k,
              ks: c.ks || null,
            };
            all.push(na);
            byK[k] = na;
          });
          var MRG = { sundayvalley: 'sturgillsimpson', leefields: 'leefieldstheexpressions' };
          /* Lee Fields 2023 = Lee Fields & The Expressions 2011 (Artist Classification, Nov 9): one card, first year 2011 */ Object.keys(
            MRG
          ).forEach(function (fk) {
            var A1 = all.filter(function (a) {
                return nkA(a.n) === fk;
              })[0],
              B1 = all.filter(function (a) {
                return nkA(a.n) === MRG[fk];
              })[0];
            if (!A1 || !B1) return;
            B1.years = (B1.years || [])
              .concat(A1.years || [])
              .map(Number)
              .filter(function (y, i, Z) {
                return y && Z.indexOf(y) === i;
              })
              .sort();
            all.splice(all.indexOf(A1), 1);
          }); /* a band name an act played under first (Sunday Valley = Sturgill Simpson, 2011) */
        } catch (e) {}
        try {
          all.forEach(function (a) {
            if (a.vu || a.cat !== 'music') return;
            var o = vidFor(a.n, a.years);
            if (!o) return;
            a.vu = o.u;
            a.vt = o.t;
            if (!a.img) a.img = o.img;
          });
        } catch (e) {}
        (d.cdmap || {}) &&
          all.forEach(function (a) {
            var c = (d.cdmap || {})[a.n];
            if (!c || a.vu) return;
            a.img = a.img || c.img;
            a.vu = 'https://open.spotify.com/track/' + c.id;
            a.vt = 'Listen to Pickathon ' + c.y;
          }); // acts from the 2000-2008 Pickathon CDs with nothing to watch: the CD cover, and Listen plays their track
        return all;
      };
      /* D3 (Round 3): a music Discovery is a class-table Discovery at its first year (archCT k = disc), one card per artist; a music card the table doesn't call a Discovery is not one */
      var isDiscA = function (a) {
        return !a.dc && !a.leg && (a.cat !== 'music' || a.ctk === 'disc');
      };
      var archAll0 = archAll;
      archAll = function () {
        if (self._apD !== d || !self._ap) {
          self._apD = d;
          self._ap = archAll0();
        }
        return self._ap;
      }; /* Dec 6 (design_home, Zale: make it load fast): the Archive pool was rebuilt on every render of every page, 9 times over (~4 s at start-up on a mid-range phone); it depends only on the data, so build it once per data load */
      window.__pkArchPool = archAll; // Home's "Before they were big" reads the same pool, ranked by pkRankCmp
      var archCard = function (a, Y, plain) {
        var hv = !!a.vu,
          yy = String(Y || (a.years && a.years[0]) || a.yr);
        var G = GFX(a.n, a.years),
          im = a.img || (hv ? YTTH(a.vu) || VMTH(a.vu) : '');
        var y1 = String(
            Math.min.apply(
              null,
              (a.years || [])
                .map(Number)
                .filter(Boolean)
                .concat([+a.yr || 9999])
            )
          ),
          BR1 = (d.yearBrand || {})[y1] || {};
        if (!G.gy && y1 !== '9999') {
          G.gy = y1;
          G.hasGy = true;
          G.noGy = false;
        }
        return {
          phB: BR1.card || '',
          hasPhB: !!BR1.card,
          phSt: BR1.paper ? 'background: ' + BR1.paper + '; color: ' + (BR1.ink || '#2B2628') : '',
          gc: G.gc,
          gy: G.gy,
          hasGy: G.hasGy,
          noGy: G.noGy,
          gl: G.gl,
          n: a.n,
          kind: a.kind,
          kc: a.dc ? '#7FD3E6' : a.leg ? '#D6B54A' : '#9FCB8A',
          t: a.line,
          img: im,
          hasImg: !!im,
          noImg: !im,
          fy: FY1(a.years, a.yr || yy),
          hasSp: !!a.sp && !hv,
          cap: a.ext
            ? a.n +
              ' · ' +
              String(a.vt || '')
                .replace(/^Watch an? /, '')
                .replace(/^./, function (c) {
                  return c.toUpperCase();
                })
            : a.n,
          spu: a.sp ? 'https://open.spotify.com/artist/' + a.sp : '',
          hasVid: hv && !!im,
          vidNoImg: hv && !im,
          noVid: !hv,
          mu: a.vu,
          mt: a.vt,
          lab: (function () {
            var fy = (a.years || []).map(Number).filter(Boolean);
            var y1 = fy.length ? Math.min.apply(null, fy) : a.yr || yy;
            var verb =
              a.cat === 'lit'
                ? 'Spoke at'
                : a.cat === 'comedy'
                  ? 'Performed at'
                  : a.cat === 'screen'
                    ? 'Appeared at'
                    : 'Played';
            var yl0 = PYRS(a.years, a.cat);
            var m = /\b(?:on|in|at) the ((?:[A-Z][\w’']+ )+(?:Stage|Barn|Courtyard|Tent|Lounge|Theater|Theatre))/.exec(
              a.line || ''
            );
            if (yl0) return yl0 + (!/,|times/.test(yl0) && m ? ' · ' + m[1] : '');
            return verb + ' Pickathon ' + y1 + (m ? ' · ' + m[1] : '');
          })(),
          yl: hv ? PYRS(a.years, a.cat) : '',
          hasYl: hv && MULTIY(PYRS(a.years, a.cat)),
          hasLab:
            !hv &&
            (function () {
              var l = PYRS(a.years, a.cat);
              var m =
                /\b(?:on|in|at) the ((?:[A-Z][\w’']+ )+(?:Stage|Barn|Courtyard|Tent|Lounge|Theater|Theatre))/.exec(
                  a.line || ''
                );
              return MULTIY(l) || !!m;
            })(),
          played: 'Played Pickathon ' + yy,
          goY: plain ? function () {} : openYear(yy),
          yrL: 'Pickathon ' + yy + ' →',
          cls: 'pk-arch-c' + (hv ? ' pk-arch-v' : ''),
          play: (function () {
            var pv = hv
              ? function (e) {
                  try {
                    if (e && e.preventDefault) e.preventDefault();
                  } catch (er) {}
                  var ym = String(a.vt || '').match(/(19|20)\d\d/);
                  if (window.__pkRadio) window.__pkRadio([{ u: a.vu, a: a.n, y: a.ext ? '' : ym ? ym[0] : yy }], '');
                }
              : function () {};
            if (plain) return pv;
            return function (e) {
              var t = e && e.target,
                onMedia = t && t.closest && t.closest('.pk-ai,.pk-bnd-p,.pk-arph');
              if (onMedia) return pv(e);
              try {
                if (e && e.preventDefault) e.preventDefault();
              } catch (er) {}
              self.go('act', { n: a.n, y: y1 !== '9999' ? y1 : yy });
            };
          })(),
        };
      };
      /* lineupArch: moved to 19NN-rv-lineupArch.js, runs at the last guard */
      try {
        window.__pkYB = d.yearBrand || {};
        window.__pkYL = d.yearLogo || {};
        window.__pkYR = d.yearRatings || {};
        window.__pkYGa = '';
      } catch (e) {} /* year art globals other blocks read on every page */
      /* act: moved to 19NN-rv-act.js, runs at the last guard */
      if (R === 'act')
        RVX('act', {
          GFXC: GFXC,
          R: R,
          VIDS: VIDS,
          archAll: archAll,
          cur: cur,
          d: d,
          out: out,
          phone: phone,
          self: self,
          st: st,
          vYT: vYT,
        });
      if (R === 'lineup')
        RVX('lineupArch', {
          FY1: FY1,
          R: R,
          SEA: SEA,
          VMTH: VMTH,
          YTTH: YTTH,
          archAll: archAll,
          d: d,
          goPastY: goPastY,
          hyOf: hyOf,
          isDiscA: isDiscA,
          nav: nav,
          nmKg: nmKg,
          openA: openA,
          openYear: openYear,
          out: out,
          phone: phone,
          self: self,
          shufS: shufS,
          st: st,
        });
      /* var yrProof = ... moved to 19NN-rv-past.js */
      if (R === 'hoods')
        setTimeout(function () {
          try {
            var mm = document.getElementById('pk-scroll-phone');
            if (mm) mm.scrollTop = 0;
            if (document.getElementById('pk-scroll-desk')) window.scrollTo(0, 0);
          } catch (e) {}
        }, 0);
      var annMap =
        R === 'hoods' ||
        R === 'hood' ||
        R === 'map'; /* Zale Nov 22 18:14: the announcement bar never shows on the map or neighborhood pages */
      out.annTop = !!(out.ann && out.ann.show) && !phone && !annMap;
      out.annLow = !!(out.ann && out.ann.show) && phone && !annMap;
      out.hoodsIntro = R !== 'hoods';
      out.hoodsH1 = R === 'hoods' && SEA === 'fest' ? 'On the farm now' : 'Neighborhoods';
      out.onNow = (function () {
        if (SEA !== 'fest' || !d || !d.sets) return { show: false };
        var now = d.sets.filter(function (s) {
          return ms(s.s) <= nowMs && nowMs < ms(s.e);
        });
        var nxt = d.sets
          .filter(function (s) {
            var t0 = ms(s.s);
            return t0 > nowMs && t0 <= nowMs + 60 * 60000;
          })
          .sort(function (p, q) {
            return p.s < q.s ? -1 : 1;
          });
        var row = function (s, isNow) {
          var hk = hoodIdOf(s);
          return {
            tag: isNow ? 'NOW' : t12(s.s),
            tagC: isNow ? '#FF6B4A' : '#D6B54A',
            a: (d.artists[s.a] || {}).n || '',
            w: ((stage[s.st] || {}).n || '') + (isNow ? ' · until ' + t12(s.e) : ''),
            go: function () {
              self.setState({ mapHood: hk, sheet: true });
            },
          };
        };
        var mineN = d.sets
          .filter(function (s) {
            return stars[s.id] && ms(s.e) > nowMs && ms(s.s) <= nowMs + 4 * 3600e3;
          })
          .sort(function (p, q) {
            return p.s < q.s ? -1 : 1;
          })
          .slice(0, 2);
        var mineIds = mineN.map(function (s) {
          return s.id;
        });
        now = now.filter(function (s) {
          return mineIds.indexOf(s.id) < 0;
        });
        nxt = nxt.filter(function (s) {
          return mineIds.indexOf(s.id) < 0;
        });
        var capN = phone ? 4 : 6;
        var rows = mineN
          .map(function (s) {
            var r0 = row(s, ms(s.s) <= nowMs);
            r0.tag = '★ ' + (ms(s.s) <= nowMs ? 'YOURS' : t12(s.s));
            r0.tagC = '#F2B33D';
            r0.w = ((stage[s.st] || {}).n || '') + (ms(s.s) <= nowMs ? ' · on now' : ' · your next');
            return r0;
          })
          .concat(
            now.slice(0, capN).map(function (s) {
              return row(s, true);
            })
          );
        if (now.length > capN)
          rows.push({
            tag: '+' + (now.length - capN),
            tagC: '#FF6B4A',
            a: now.length - capN + ' more on now',
            w: 'See everything on the schedule',
            go: function () {
              self.reset('schedule');
            },
          });
        rows = rows.concat(
          nxt.slice(0, phone ? 2 : Math.max(2, 8 - Math.min(now.length, 6))).map(function (s) {
            return row(s, false);
          })
        );
        return {
          show: rows.length > 0,
          rows: rows,
          head: now.length ? now.length + ' on now' : 'Up next',
          when: (dayN[st.day] || '') + ' ' + t12(nowIso),
          cols: phone ? '1fr' : 'repeat(2, minmax(0, 1fr))',
          wrap: phone ? 'margin: 8px 12px 12px' : 'margin: 0 0 14px',
        };
      })();
      out.pfirst = (function () {
        var gp = [];
        if (st.genre) gp.push(st.genre);
        (st.nlG || []).forEach(function (g) {
          if (gp.indexOf(g) < 0) gp.push(g);
        });
        (self._gpref || []).forEach(function (g) {
          if (gp.indexOf(g) < 0) gp.push(g);
        });
        if (gp.length && JSON.stringify(gp.slice(0, 4)) !== JSON.stringify((self._gpref || []).slice(0, 4))) {
          self._gpref = gp.slice(0, 4);
          try {
            window.localStorage.setItem('pk-gpref', JSON.stringify(self._gpref));
          } catch (e) {}
        }
        var firstV = !self._visit;
        var MU = ((d.past && d.past.deep) || []).filter(function (x) {
          var vm = x.v || x.m;
          return (
            !x.lg &&
            !LEGL[x.n] &&
            !LEGV[x.n] &&
            x.g &&
            vm &&
            !(
              window.PKFULL ||
              function () {
                return false;
              }
            )(d, x) &&
            /youtube\.com\/watch|youtu\.be\/|vimeo\.com\//.test(vm.u) &&
            (x.t === 'h' || x.t === 'b')
          );
        });
        var base = shufS(MU, 'pf');
        var byG = {},
          gOrd = [];
        base.forEach(function (x) {
          if (!byG[x.g]) {
            byG[x.g] = [];
            gOrd.push(x.g);
          }
          byG[x.g].push(x);
        });
        var mix = [];
        while (mix.length < base.length) {
          gOrd.forEach(function (g) {
            if (byG[g].length) mix.push(byG[g].shift());
          });
        }
        if (firstV)
          mix = mix
            .filter(function (x) {
              return x.t === 'h';
            })
            .concat(
              mix.filter(function (x) {
                return x.t !== 'h';
              })
            );
        if (gp.length) {
          var Pm = mix.filter(function (x) {
              return gp.indexOf(x.g) >= 0;
            }),
            Om = mix.filter(function (x) {
              return gp.indexOf(x.g) < 0;
            });
          mix = [];
          while (Pm.length || Om.length) {
            if (Pm.length) mix.push(Pm.shift());
            if (Pm.length) mix.push(Pm.shift());
            if (Om.length) mix.push(Om.shift());
          }
        }
        if (!firstV && (self._pfLast || []).length) {
          var LL = self._pfLast;
          mix = mix
            .filter(function (x) {
              return LL.indexOf(x.n) < 0;
            })
            .concat(
              mix.filter(function (x) {
                return LL.indexOf(x.n) >= 0;
              })
            );
        }
        if (!self._pfSaved) {
          self._pfSaved = true;
          try {
            window.localStorage.setItem(
              'pk-pf-last',
              JSON.stringify(
                mix.slice(0, 3).map(function (x) {
                  return x.n;
                })
              )
            );
          } catch (e) {}
        }
        var L = mix.slice(0, 12);
        var N = L.length;
        var allN = MU.length;
        var off = ((st.pfN || 0) * 3) % Math.max(1, mix.length);
        var T3 = mix.slice(off, off + 3);
        if (T3.length < 3) T3 = T3.concat(mix.slice(0, 3 - T3.length));
        var yrOf = function (x) {
          return x.y && x.y.length ? String(x.y[0]) : '';
        };
        var POOL = shufS(
          ((d.past && d.past.deep) || []).filter(function (x) {
            return (
              x.t !== 'x' &&
              x.pi &&
              !/ytimg\.com|vimeocdn\.com/.test(x.pi) &&
              !x.lg &&
              !LEGL[x.n] &&
              !LEGV[x.n] &&
              (x.t === 'h' || x.t === 'b')
            );
          }),
          'pf2'
        );
        if (firstV)
          POOL = POOL.filter(function (x) {
            return x.t === 'h';
          }).concat(
            POOL.filter(function (x) {
              return x.t !== 'h';
            })
          );
        if (!POOL.length) POOL = mix.slice(0, 1);
        var one = (function () {
          var x = POOL[(st.pfN || 0) % POOL.length] || {};
          var ST0 = (function () {
            var vm1 = x.v || x.m;
            if (!vm1 || !vm1.u) return { n: '', i: '' };
            var wv = (typeof VIDS !== 'undefined' ? VIDS : []).filter(function (w) {
              return (w.id && vm1.u.indexOf(w.id) >= 0) || (w.vm && vm1.u.indexOf(w.vm) >= 0);
            })[0];
            var vn =
              wv && wv.vn && (!wv.y || +wv.y === +(x.pyr || yrOf(x))) ? String(wv.vn).replace(/ Stage$/, '') : '';
            var MP = {
              Woods: ['Woods stage', 'ic2/woods.png'],
              Paddock: ['Paddock stage', 'ic2/paddock.png'],
              'Cherry Hill': ['Cherry Hill stage', 'ic2/cherryhill.png'],
              Grove: ['Grove stage', 'ic2/grove.png'],
              Windmill: ['Windmill stage', 'ic2/windmill.png'],
              'Galaxy Barn': ['Galaxy Barn', 'ic2/galaxy.png'],
              'Lucky Barn': ['Lucky Barn', 'ic2/lucky.png'],
              Treeline: ['Treeline stage', ''],
              Starlight: ['Starlight stage', ''],
              'Mountain View': ['Mountain View stage', ''],
              'Mt. Hood': ['Mt. Hood stage', ''],
              'Fir Meadows': ['Fir Meadows stage', ''],
              'Old Growth': ['Old Growth stage', ''],
            };
            var m = MP[vn];
            return m ? { n: m[0], i: m[1] } : { n: '', i: '' };
          })();
          self._featLead = x.n || null;
          var vm0 = x.v || x.m,
            vm =
              vm0 &&
              /from Pickathon/i.test(vm0.t) &&
              !(
                window.PKFULL ||
                function () {
                  return false;
                }
              )(d, x) &&
              /youtube\.com\/watch|youtu\.be\/|vimeo\.com\//.test(vm0.u)
                ? vm0
                : null,
            yv = vm ? (vm.t.match(/(19|20)\d\d/) || [yrOf(x)])[0] : yrOf(x);
          return {
            go: function () {
              self.setState({
                luYear: 'disc',
                archLead: (self._pickLead = x.n),
                luArch: true,
                lineup: 'music',
                archT: null,
                archC: null,
                archY: '',
              });
              self.go('lineup', { keepArch: true });
            },
            hasVid: !!vm && !!x.pi,
            noV2: !vm && !!x.pi,
            nfs: (function () {
              var iw = window.innerWidth || 390;
              if (iw > 820) return '';
              var len = String(x.n || '').length || 1,
                fs = Math.max(17, Math.min(34, Math.floor((iw - 72) / (len * 0.72))));
              return '--pk-name:' + fs + 'px;white-space:nowrap';
            })(),
            hasAud: !vm && !!x.pi && !!(d.cdmap || {})[x.n],
            audU: (d.cdmap || {})[x.n] ? 'https://open.spotify.com/track/' + (d.cdmap || {})[x.n].id : '',
            audL: (d.cdmap || {})[x.n] ? 'Listen to Pickathon ' + (d.cdmap || {})[x.n].y : '',
            noVid: !vm && !!x.pi && !(d.cdmap || {})[x.n],
            yr1: x.pyr || yrOf(x),
            fy: FY1(x.y),
            yl: PYRS(x.y, x.l),
            hasYl: !!PYRS(x.y, x.l) && (!vm || (String(PYRS(x.y, x.l)).match(/\d{4}/g) || []).length > 1),
            n: x.n || '',
            line: VTEXT(x.l || ''),
            kind: (function () {
              var k0 = VKIND(x.l);
              if (k0 !== 'Music discovery') return k0;
              var g0 = String(x.g || '').replace(/^./, function (c) {
                return c.toUpperCase();
              });
              return 'Discovery' + (g0 ? ' · ' + g0 : '');
            })(),
            hasSt: !!ST0.n,
            st: ST0.n,
            stI: ST0.i,
            hasStI: !!ST0.i,
            kc: '#9FCB8A',
            yr: x.y && x.y.length > 1 ? x.y[0] + ' & ' + x.y[x.y.length - 1] : yrOf(x),
            img: x.pi || ALI[x.n] || '',
            hasImg: !!ALI[x.n] && !!vm,
            mu: vm ? vm.u : '',
            watch: PILL(vm ? vm.t : '', yv),
            label: vm ? vm.t.replace(/^▶\s*/, '') + ': ' + (x.n || '') : '',
            play: function (e) {
              try {
                if (e && e.preventDefault) e.preventDefault();
                if (e && e.stopPropagation) e.stopPropagation();
              } catch (er) {}
              if (vm && x.pi && window.__pkRadio)
                window.__pkRadio([{ u: vm.u, a: x.n, y: yv }], yv ? 'Pickathon ' + yv : '');
            },
            arch: function (e) {
              var tg = e && e.target && e.target.closest ? e.target : null;
              if (tg && tg.closest('.pk-nx,[data-keep],.pk-bnd-p')) return;
              if (vm && x.pi)
                self.setState({
                  archLead: (self._pickLead = x.n),
                  luYear: 'disc',
                  luArch: true,
                  lineup: 'music',
                  archT: null,
                  archC: null,
                  archY: '',
                });
              else
                self.setState({
                  luYear: 'disc',
                  archLead: (self._pickLead = x.n),
                  luArch: true,
                  lineup: 'music',
                  archT: null,
                  archC: null,
                  archY: '',
                });
              self.go('lineup', { keepArch: true });
            },
            tap: function (e) {
              var tg = e && e.target && e.target.closest ? e.target : null;
              if (vm && x.pi) {
                if (tg && tg.closest('.pk-nx,[data-keep]')) return;
                try {
                  if (e && e.preventDefault) e.preventDefault();
                } catch (er) {}
                if (window.__pkRadio) window.__pkRadio([{ u: vm.u, a: x.n, y: yv }], yv ? 'Pickathon ' + yv : '');
              } else {
                if (tg && tg.closest('.pk-nx,[data-keep]')) return;
                self.setState({
                  luYear: 'disc',
                  archLead: (self._pickLead = x.n),
                  luArch: true,
                  lineup: 'music',
                  archT: null,
                  archC: null,
                  archY: '',
                });
                self.go('lineup', { keepArch: true });
              }
            },
          };
        })();
        var mk = function (A) {
          var M = A.length;
          return A.map(function (x, i) {
            return {
              n: x.n,
              t: x.l,
              hasM: !!x.m,
              mu: x.m ? x.m.u : '',
              mt: x.m ? x.m.t.replace('▶ ', '▶︎ ') : '',
              st: 'animation-name: pkr' + M + '; animation-duration: ' + M * 8 + 's; animation-delay: ' + i * 8 + 's',
            };
          });
        };
        var LW = mix
          .filter(function (x) {
            return ['Geese', 'Thee Sacred Souls', 'The Marías', 'Billy Strings'].indexOf(x.n) < 0;
          })
          .slice(0, 12);
        return {
          show: N > 1,
          one: one,
          count: allN,
          discN: (function () {
            try {
              return archAll().filter(function (a) {
                return a.vu && isDiscA(a);
              }).length;
            } catch (e) {
              return 0;
            }
          })(),
          lead: 'Look back at any Pickathon and you won’t believe they all played one farm. Come this year, and you’ll be saying you were there.',
          more: function (ev) {
            try {
              ev.stopPropagation();
            } catch (x) {}
            self.setState({ pfN: (self.state.pfN || 0) + 1 });
          },
          items: mk(L),
          showW: LW.length > 1,
          itemsW: mk(LW),
          pcls: st.pfPause ? 'pkr-paused' : '',
          pauseIcon: st.pfPause ? '▶︎ Play' : 'Ⅱ Pause',
          pauseLabel: st.pfPause ? 'Play the rotating stories' : 'Pause the rotating stories',
          togglePause: function () {
            self.setState({ pfPause: !self.state.pfPause });
          },
        };
      })();
      out.nlives = (function () {
        var L = Object.keys(d.hoods)
          .map(function (k) {
            return [k, d.hoods[k]];
          })
          .filter(function (p) {
            var x = p[1].nx || '';
            return x && !/^Stays on the farm|^No physical/.test(x);
          });
        var N = Math.min(L.length, 20);
        L = L.slice(0, N);
        return {
          show: N > 1,
          pcls: st.nlPause ? 'pkr-paused' : '',
          pauseIcon: st.nlPause ? '▶︎ Play' : 'Ⅱ Pause',
          pauseL: st.nlPause ? 'Play the next-life stories' : 'Pause the next-life stories',
          toggle: function () {
            self.setState({ nlPause: !self.state.nlPause });
          },
          cols: phone ? '96px 1fr' : '200px 1fr',
          items: L.map(function (p, i) {
            var H = p[1],
              g0 = (H.g && H.g[0]) || { i: H.i };
            return {
              n: H.n + ' → its next life',
              t: H.nx,
              img: g0.i || H.i,
              go: openH(p[0]),
              st: 'animation-name: pkr' + N + '; animation-duration: ' + N * 8 + 's; animation-delay: ' + i * 8 + 's',
            };
          }),
        };
      })();
      out.pband = { show: R === 'hoods' || R === 'hood', h: d.partners[0].p.map(pq), more: 'Thanks to all partners →' };
      if (R === 'partners')
        out.partnersPage = {
          nbp: (d.nbp || []).slice(1),
          hampton: true,
          hCols: phone ? '1fr 1fr' : 'repeat(3, minmax(0, 1fr))',
          tiers: d.partners.map(function (t, i) {
            return {
              t: t.t + ' partners',
              big: i === 0,
              small: i > 0,
              h: i === 1 ? '80px' : '60px',
              cols: phone
                ? i === 1
                  ? '1fr 1fr'
                  : '1fr 1fr 1fr'
                : i === 1
                  ? 'repeat(5, minmax(0, 1fr))'
                  : 'repeat(7, minmax(0, 1fr))',
              p: t.p.map(pq),
            };
          }),
        };
      if (out.partnersPage) {
        out.partnersPage.tiersA = out.partnersPage.tiers.slice(0, 2);
        out.partnersPage.tiersB = out.partnersPage.tiers.slice(2);
      }
    } else {
      out.pband = { show: false, h: [], more: '' };
    }
    if (!self._dkTimer)
      self._dkTimer = setInterval(function () {
        try {
          if (document.hidden || !self._dkCur) return;
          if (!document.querySelector('section[aria-label="That summer"]')) return;
          if (self._dkLast && Date.now() - self._dkLast < 7500) return;
          self._dkLast = Date.now();
          self.setState({ pastCardK: self._dkCur.pk, pastCard: self._dkCur.ci + 1 });
        } catch (e) {}
      }, 8000);
    out.nx = (function () {
      var P = ['#F2B33D', '#9FCB8A', '#7FD3E6', '#E58FB0', '#C9A0F0'];
      var b = function (n) {
        n = n || 0;
        return 'display: inline-flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 14px; border-radius: 999px; border: 1px solid #4A5544; background: rgba(18,22,15,0.6); color: #F2EDE3; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; transition: border-color 0.2s ease';
      };
      var ic = function (n) {
        return (
          'display: inline-block; font-size: 15px; line-height: 1; transition: transform 0.55s cubic-bezier(0.2, 0.9, 0.3, 1.3); transform: rotate(' +
          (n || 0) * 360 +
          'deg)'
        );
      };
      var fa = function (n) {
        return 'animation: ' + ((n || 0) % 2 ? 'pkfa' : 'pkfb') + ' 0.45s ease-out';
      };
      return {
        nbF: fa(st.homeNB),
        yrF: fa(st.homeYr),
        pf: b(st.pfN),
        pfI: ic(st.pfN),
        nb: b(st.homeNB),
        nbI: ic(st.homeNB),
        yr: b(st.homeYr),
        yrI: ic(st.homeYr),
      };
    })();
    var vidOf = function (v) {
      return {
        u: 'https://www.youtube.com/watch?v=' + v.id + (v.t ? '&t=' + v.t + 's' : ''),
        th: v.th,
        a: v.a,
        s: v.s,
        meta:
          (v.views ? v.views + ' views · ' : '') +
          'Pickathon ' +
          (v.py || v.y) +
          (v.py && v.y && v.py !== v.y ? ' · released ' + v.y : ''),
      };
    };

    if (d && R === 'watch')
      RVX('watch', { VIDS: VIDS, archAll: archAll, out: out, self: self, st: st, vRange: vRange, vYT: vYT });
    if (d && d.past && R === 'past')
      RVX('past', {
        ALI: ALI,
        FILMPLAY: FILMPLAY,
        FILMQ: FILMQ,
        NBR: NBR,
        SEA: SEA,
        VIDS: VIDS,
        archAll: archAll,
        archCard: archCard,
        d: d,
        goWatch: goWatch,
        nmKg: nmKg,
        openA: openA,
        out: out,
        pastKey: pastKey,
        phone: phone,
        self: self,
        st: st,
        vInYear: vInYear,
        vRange: vRange,
        vYT: vYT,
        vidFor: vidFor,
        vidOf: vidOf,
      });

    if (R === 'about') RVX('about', { d: d, out: out, phone: phone, secNav: secNav });

    if (R === 'presents') RVX('presents', { TODAY: TODAY, d: d, out: out, self: self, st: st });
    if (R === 'press') RVX('press', { nav: nav, out: out, phone: phone, secNav: secNav });
    if (R === 'build') RVX('build', { d: d, openH: openH, openP: openP, out: out, phone: phone, self: self, st: st });
    if (R === 'account') RVX('account', { SEA: SEA, out: out, self: self, st: st, stars: stars });
    if (R === 'stories')
      RVX('stories', { chip: chip, d: d, out: out, sCard: sCard, self: self, st: st, stories: stories });
    if (R === 'buildstory' || R === 'build') RVX('buildstory', { R: R, cur: cur, d: d, out: out, self: self });
    if (R === 'story')
      RVX('story', {
        blockRows: blockRows,
        cur: cur,
        d: d,
        openA: openA,
        openH: openH,
        out: out,
        sCard: sCard,
        sDate: sDate,
        self: self,
        stories: stories,
      });
    if (R === 'page')
      RVX('page', {
        SEA: SEA,
        blockRows: blockRows,
        cur: cur,
        d: d,
        fe27: fe27,
        infoGo: infoGo,
        linkGo: linkGo,
        m27: m27,
        out: out,
        pr27: pr27,
        st: st,
      });
    if (R === 'search')
      RVX('search', {
        d: d,
        kindOf: kindOf,
        luName: luName,
        nav: nav,
        openA: openA,
        openH: openH,
        openP: openP,
        openS: openS,
        out: out,
        sDate: sDate,
        self: self,
        setsOf: setsOf,
        st: st,
        stage: stage,
        stories: stories,
        whenOf: whenOf,
      });
    if (R === 'info')
      RVX('info', {
        SEA: SEA,
        d: d,
        infoGo: infoGo,
        m27: m27,
        nav: nav,
        openH: openH,
        out: out,
        planFaq: planFaq,
        pr27: pr27,
        pr27f: pr27f,
        self: self,
        st: st,
      });
    if (R === 'tickets')
      RVX('tickets', {
        PR27: PR27,
        RH: RH,
        SEA: SEA,
        TIX: TIX,
        d: d,
        fe27: fe27,
        inHoliday: inHoliday,
        m27: m27,
        nav: nav,
        openP: openP,
        out: out,
        phone: phone,
        planFaq: planFaq,
        planLine: planLine,
        pr27: pr27,
        pr27f: pr27f,
        saleBefore: saleBefore,
        saleOpen: saleOpen,
        self: self,
        shufS: shufS,
        st: st,
        tierName: tierName,
      });
    if (R === 'mine')
      RVX('mine', {
        SEA: SEA,
        byArtist: byArtist,
        chip: chip,
        d: d,
        dayS: dayS,
        hoodIdOf: hoodIdOf,
        ms: ms,
        nStars: nStars,
        nav: nav,
        nowIso: nowIso,
        nowMs: nowMs,
        openA: openA,
        out: out,
        sameNm: sameNm,
        self: self,
        setsOf: setsOf,
        st: st,
        stage: stage,
        stars: stars,
        t12: t12,
        walkMin: walkMin,
        whenOf: whenOf,
      });
    (function () {
      if (!d) return;
      var hid = st.mapHood,
        H0 = hid && d.hoods[hid] ? d.hoods[hid] : null;
      var base =
        typeof window !== 'undefined' && /github\.io|localhost/.test(window.location.host)
          ? window.location.origin + window.location.pathname
          : 'https://pickathon.com/my/';
      var nowHM = function () {
        if (typeof st.mapHour === 'number') {
          var h0 = st.mapHour % 24;
          return ('0' + h0).slice(-2) + '00';
        }
        var t = new Date();
        return ('0' + t.getHours()).slice(-2) + ('0' + t.getMinutes()).slice(-2);
      };
      var fmt = function (hm) {
        var h = Number(hm.slice(0, 2)),
          m = hm.slice(2);
        return (h % 12 || 12) + ':' + m + (h < 12 ? ' AM' : ' PM');
      };
      var send = function (kind, hm) {
        if (!H0) return;
        var who = st.myName || '';
        var txt =
          kind === 'at'
            ? (who ? who + ' is' : 'I’m') + ' at ' + H0.n + ' · ' + fmt(hm)
            : 'Meet ' + (who ? who : 'me') + ' at ' + H0.n + ' · ' + fmt(hm);
        var url = base + '#' + kind + '=' + hid + '&t=' + hm + (who ? '&who=' + encodeURIComponent(who) : '');
        var ok = 'Sent. Your friends will see where you are when they open the link.';
        try {
          if (navigator.share) {
            navigator.share({ text: txt, url: url }).catch(function () {});
          } else if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt + ' ' + url).catch(function () {});
            ok = 'Link copied. Paste it in your group text.';
          } else {
            window.location.href = 'sms:?&body=' + encodeURIComponent(txt + ' ' + url);
          }
        } catch (e) {}
        self.setState({ meetOpen: false, meetToast: ok });
        clearTimeout(self._mtT);
        self._mtT = setTimeout(function () {
          self.setState({ meetToast: '' });
        }, 4000);
      };
      var slots = [];
      var t0 = new Date();
      if (typeof st.mapHour === 'number') {
        t0.setHours(st.mapHour % 24, 0, 0, 0);
      } else {
        var mm = t0.getMinutes() < 30 ? 30 : 60;
        t0.setMinutes(mm, 0, 0);
      }
      for (var k = 0; k < 6; k++) {
        var tt = new Date(t0.getTime() + k * 30 * 60000);
        slots.push(('0' + tt.getHours()).slice(-2) + ('0' + tt.getMinutes()).slice(-2));
      }
      if (out.hm) {
        out.hm.canMeet = SEA === 'fest' && !!H0;
        out.hm.meetToast = st.meetToast || '';
        out.hm.hasToast = !!st.meetToast;
        out.hm.meetOpen = !!st.meetOpen;
        out.hm.imHere = function () {
          send('at', nowHM());
        };
        out.hm.meetToggle = function () {
          self.setState({ meetOpen: !self.state.meetOpen });
        };
        out.hm.meetSlots = slots.map(function (hm) {
          return {
            label: fmt(hm),
            pick: function () {
              send('meet', hm);
            },
          };
        });
      }
      var mi = st.meetIn;
      var MH = mi && d.hoods[mi.h] ? d.hoods[mi.h] : null;
      out.meetIn = {
        show: !!MH,
        text: MH
          ? mi.kind === 'at'
            ? (mi.who || 'Your friend') + ' is at ' + MH.n + ' · ' + fmt(mi.t)
            : 'Meet ' + (mi.who || 'your friend') + ' at ' + MH.n + ' · ' + fmt(mi.t)
          : '',
        show2: function () {
          self.setState({ mapHood: mi.h, sheet: true });
        },
        save: function () {
          var L = (self.state.meets || []).concat([mi]);
          try {
            window.localStorage.setItem('pk-meets', JSON.stringify(L));
          } catch (e) {}
          self.setState({ meets: L, meetIn: null });
        },
        close: function () {
          self.setState({ meetIn: null });
        },
        canSave: !!MH && mi.kind === 'meet',
      };
      out.meets = {
        has: (st.meets || []).length > 0,
        list: (st.meets || [])
          .filter(function (x) {
            return d.hoods[x.h];
          })
          .map(function (x, i) {
            return {
              text: (x.who ? x.who + ' · ' : '') + d.hoods[x.h].n + ' · ' + fmt(x.t),
              show: function () {
                self.setState({ mapHood: x.h, sheet: true, stack: [{ r: 'home' }] });
              },
              remove: function () {
                var L = (self.state.meets || []).slice();
                L.splice(i, 1);
                try {
                  window.localStorage.setItem('pk-meets', JSON.stringify(L));
                } catch (e) {}
                self.setState({ meets: L });
              },
            };
          }),
      };
    })();
    if (d && R === 'mine' && out.mine)
      RVX('mineRelive', { d: d, out: out, phone: phone, self: self, st: st, vInYear: vInYear, vRange: vRange });
    try {
      var PYo = R === 'past' && !!st.pyOpen,
        LYo = R === 'lineup' && !!st.lyOpen;
      out.yp = {
        open: PYo || LYo,
        close: function () {
          self.setState({ pyOpen: false, lyOpen: false });
        },
        chips: PYo ? (out.past && out.past.chips) || [] : (out.ly && out.ly.chips) || [],
      };
      if (out.past && out.past.curLab != null) {
        var hl = String(out.past.curLab);
        out.past.hdTitle = /^\d{4}$/.test(hl) ? 'Pickathon ' + hl : hl;
        var plg = (out.past.ch && out.past.ch.pf && out.past.ch.pf.logo) || '';
        out.past.hdLogo = plg;
        out.past.hdHasLogo = !!plg;
      }
    } catch (e) {
      out.yp = { open: false, close: function () {}, chips: [] };
    }
    return out;
  }
}

const isPhone = () => window.innerWidth < 1200;
const comp = new Component({ phone: isPhone() });
window.comp = comp;
document.addEventListener(
  'error',
  function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.getAttribute('data-fb') && t.src.indexOf(t.getAttribute('data-fb')) < 0) {
      t.src = t.getAttribute('data-fb');
    } else if (t && t.tagName === 'IMG' && t.hasAttribute('data-hide')) {
      t.style.display = 'none';
    }
  },
  true
);
window.PACK = {};
window.PACKED = {};
const PK = (v) =>
  typeof v === 'string' && (v.indexOf('i/') >= 0 || v.indexOf('alum/') >= 0)
    ? v.replace(
        /(?:i\/p?\d+|alum\/[\w-]+)\.(?:jpg|png|svg)/g,
        (m) => window.PACK[m] || (window.PACKED && window.PACKED[m] ? 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' : m)
      )
    : v;
function get(sc, p) {
  p = p.trim();
  if (p === 'true') return true;
  if (p === 'false') return false;
  const ks = p.split('.');
  let v = sc;
  for (const k of ks) {
    if (v == null) return undefined;
    v = v[k];
  }
  return PK(v);
}
function interp(s, sc) {
  const m = s.match(/^\{\{([^}]+)\}\}$/);
  if (m) return get(sc, m[1]);
  return s.replace(/\{\{([^}]+)\}\}/g, (_, p) => {
    const v = get(sc, p);
    return v == null ? '' : v;
  });
}
function build(node, sc, out) {
  if (node.nodeType === 3) {
    out.appendChild(document.createTextNode(interp(node.nodeValue, sc)));
    return;
  }
  if (node.nodeType !== 1) return;
  const tag = node.tagName.toLowerCase();
  if (tag === 'sc-if') {
    if (interp(node.getAttribute('value'), sc)) for (const c of node.childNodes) build(c, sc, out);
    return;
  }
  if (tag === 'sc-for') {
    const l = interp(node.getAttribute('list'), sc) || [];
    const as = node.getAttribute('as');
    l.forEach((it) => {
      const s2 = Object.create(sc);
      s2[as] = it;
      for (const c of node.childNodes) build(c, s2, out);
    });
    return;
  }
  if (tag === 'dc-import') return;
  const el =
    node.namespaceURI === 'http://www.w3.org/2000/svg'
      ? document.createElementNS(node.namespaceURI, tag)
      : document.createElement(tag);
  for (const a of node.attributes) {
    const n = a.name;
    if (/^on/i.test(n)) {
      const f = interp(a.value, sc);
      if (typeof f === 'function') {
        let ev = n.slice(2).toLowerCase();
        if (ev === 'change' && (tag === 'input' || tag === 'textarea')) ev = 'input';
        (el.__h || (el.__h = {}))[ev] = f;
      }
      continue;
    }
    if (n.startsWith('hint-')) continue;
    const v = PK(interp(a.value, sc));
    if (v === false || v == null) continue;
    if (n === 'value') {
      el.value = v;
      el.setAttribute('value', v);
      continue;
    }
    el.setAttribute(n, v === true ? '' : v);
  }
  for (const c of tag === 'template' ? node.content.childNodes : node.childNodes) build(c, sc, el);
  if (tag === 'textarea') {
    el.value = el.textContent;
  }
  if (tag === 'img' && !el.hasAttribute('loading')) {
    el.setAttribute('loading', 'lazy');
    el.setAttribute('decoding', 'async');
  }
  if (el.__h) bindH(el, el);
  out.appendChild(el);
}
function bindH(target, src) {
  target.__h = src.__h || {};
  target.__reg = target.__reg || {};
  for (const ev in target.__h) {
    if (!target.__reg[ev]) {
      target.__reg[ev] = 1;
      target.addEventListener(ev, function (e) {
        const f = target.__h && target.__h[ev];
        if (f) return f.call(this, e);
      });
    }
  }
}
function sameNode(o, n) {
  if (o.nodeType !== n.nodeType) return false;
  if (o.nodeType !== 1) return true;
  if (o.tagName !== n.tagName) return false;
  const t = o.tagName;
  if (t === 'IFRAME' || t === 'IMG' || t === 'VIDEO' || t === 'AUDIO') {
    if (t === 'IFRAME' && o.getAttribute('src') !== n.getAttribute('src')) return false;
  }
  if (t === 'INPUT' && o.type !== n.type) return false;
  return true;
}
function nkey(n) {
  return n.nodeType === 1
    ? n.tagName + '|' + (n.id || '') + '|' + (n.getAttribute('aria-label') || '') + '|' + (n.getAttribute('role') || '')
    : '#' + n.nodeType;
}
function labeled(k) {
  return k.charAt(0) !== '#' && !/\|\|\|$/.test(k);
}
/* Years (Nov 12): also keep the year page's 'Pickathon now' block and the gold Watch pills that scripts add after a render; re-adding them on every reel tick shifted the page (365px and 6px), and the scroll anchoring that followed made the phone tap guard drop taps */
function morphKids(op, np) {
  const kept = [...op.childNodes]
    .filter(
      (c) =>
        c.nodeType === 1 &&
        (c.classList.contains('pk-tn') || c.classList.contains('pk-now') || c.classList.contains('pk-g1-pill'))
    )
    .map((c) => ({ c, nx: c.nextSibling }));
  kept.forEach((k) => op.removeChild(k.c));
  try {
    morphKids0(op, np);
  } finally {
    kept.forEach((k) => {
      if (k.nx && k.nx.parentNode === op) op.insertBefore(k.c, k.nx);
      else op.appendChild(k.c);
    });
  }
}
function morphKids0(op, np) {
  const nk = [...np.childNodes];
  const want = {};
  nk.forEach((n) => {
    const k = nkey(n);
    if (labeled(k)) want[k] = (want[k] || 0) + 1;
  });
  let i = 0;
  for (const nc of nk) {
    const k = nkey(nc);
    if (want[k]) want[k]--;
    const oc = op.childNodes[i];
    if (!oc) {
      op.appendChild(nc);
      i++;
      continue;
    }
    const okk = nkey(oc);
    if (okk === k && sameNode(oc, nc)) {
      patchNode(oc, nc);
      i++;
      continue;
    }
    if (labeled(okk) && want[okk] && !labeled(k)) {
      op.insertBefore(nc, oc);
      i++;
      continue;
    }
    let f = null;
    for (let j = i + 1; j < op.childNodes.length && j <= i + 8; j++) {
      const c = op.childNodes[j];
      const ck = nkey(c);
      if (ck === k && sameNode(c, nc)) {
        f = c;
        break;
      }
      if (labeled(ck) && want[ck]) break;
    }
    if (f) {
      while (op.childNodes[i] !== f) op.removeChild(op.childNodes[i]);
      patchNode(f, nc);
      i++;
      continue;
    }
    if (labeled(okk) && want[okk]) {
      op.insertBefore(nc, oc);
      i++;
      continue;
    }
    if (sameNode(oc, nc) && !labeled(okk) && !labeled(k)) {
      patchNode(oc, nc);
      i++;
      continue;
    }
    op.replaceChild(nc, oc);
    i++;
  }
  while (op.childNodes.length > i) op.removeChild(op.lastChild);
}
function patchNode(o, n) {
  if (o.nodeType === 3 || o.nodeType === 8) {
    if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue;
    return;
  }
  const t = o.tagName;
  const oa = o.attributes,
    na = n.attributes;
  const kp = o.classList.contains('pk-tn-off');
  for (let i = oa.length - 1; i >= 0; i--) {
    const a = oa[i].name;
    if (!n.hasAttribute(a)) {
      if (t === 'DETAILS' && a === 'open') continue;
      o.removeAttribute(a);
    }
  }
  for (let i = 0; i < na.length; i++) {
    const a = na[i];
    if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
  }
  if (kp) o.classList.add('pk-tn-off');
  if (n.__h || o.__h) {
    o.__h = {};
    bindH(o, n);
  }
  const foc = document.activeElement === o;
  if (t === 'TEXTAREA') {
    if (!foc && o.value !== n.value) o.value = n.value;
    return;
  }
  if (o.hasAttribute('data-pk-own'))
    return; /* a self-drawn island (Tickets round 2): the renderer never touches its inside */
  morphKids(o, n);
  if ((t === 'INPUT' || t === 'SELECT') && !foc) {
    if (o.value !== n.value) o.value = n.value;
    if (t === 'INPUT' && o.checked !== n.checked) o.checked = n.checked;
  }
}
function pathOf(el, root) {
  const p = [];
  while (el && el !== root) {
    const par = el.parentNode;
    if (!par) return null;
    p.unshift([...par.children].indexOf(el));
    el = par;
  }
  return el === root ? p : null;
}
function atPath(root, p) {
  let n = root;
  for (const i of p) {
    if (!n || !n.children[i]) return null;
    n = n.children[i];
  }
  return n;
}
let pending = false;
window.__render = function () {
  const root = document.getElementById('root');
  const ae = document.activeElement;
  let fp = null,
    sel = null;
  if (ae && root.contains(ae) && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) {
    fp = pathOf(ae, root);
    try {
      sel = [ae.selectionStart, ae.selectionEnd];
    } catch (e) {}
  }
  const y = window.scrollY;
  const sy = [...root.querySelectorAll('main,[id^=pk-scroll]')].map((m) => [m.id, m.scrollTop]);
  const hx = [...root.querySelectorAll('[style*="overflow-x: auto"],[style*="overflow-x:auto"]')]
    .filter((e) => e.scrollLeft > 0)
    .map((e) => [pathOf(e, root), e.scrollLeft]);
  const sm = [...root.querySelectorAll('main')]
    .filter((m) => !m.id && m.scrollTop > 0)
    .map((m) => [pathOf(m, root), m.scrollTop]);
  const vals = comp.renderVals();
  const frag = document.createDocumentFragment();
  for (const c of document.getElementById('tpl').content.childNodes) build(c, vals, frag);
  if (root.firstChild) {
    const wrap = document.createElement('div');
    wrap.appendChild(frag);
    morphKids(root, wrap);
  } else root.replaceChildren(frag);
  const navNow = comp._navT && Date.now() - comp._navT < 500;
  if (!navNow)
    sy.forEach(([id, t]) => {
      if (!id) return;
      const m = document.getElementById(id);
      if (m && t) m.scrollTop = t;
    });
  hx.forEach(([pp, l]) => {
    const n = atPath(root, pp);
    if (n) n.scrollLeft = l;
  });
  if (!navNow)
    sm.forEach(([pp, t]) => {
      const n = atPath(root, pp);
      if (n) n.scrollTop = t;
    });
  if (!navNow) window.scrollTo(0, y);
  try {
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      const lab = [...root.querySelectorAll('span')].find((x) =>
        /^(Prototype · site state|Site state:)/.test(x.textContent)
      );
      if (lab && !lab.parentNode.querySelector('.pk-fs')) {
        const b = document.createElement('button');
        b.className = 'pk-fs';
        b.type = 'button';
        b.textContent = '⛶ Full screen';
        b.style.cssText =
          'flex:none;min-height:30px;padding:0 10px;border-radius:999px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;background:#F2B33D;color:#12160F;border:0';
        b.onclick = () => {
          document.documentElement.requestFullscreen().catch(() => {
            b.textContent = 'Full screen not available here';
          });
        };
        lab.parentNode.appendChild(b);
      }
    }
  } catch (e) {}
  if (fp) {
    const n = atPath(root, fp);
    if (n && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA')) {
      n.focus({ preventScroll: true });
      try {
        if (sel) n.setSelectionRange(sel[0], sel[1]);
      } catch (e) {}
    }
  }
};
document.addEventListener('focusout', (e) => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || ''))
    setTimeout(() => {
      if (window.scrollY) window.scrollTo(0, 0);
    }, 60);
});
window.addEventListener('resize', () => {
  const p = isPhone();
  if (p !== !!comp.props.phone) {
    comp.props.phone = p;
    window.__render();
  }
});
window.__render();
if (comp.componentDidMount) comp.componentDidMount();
[].forEach((u) =>
  fetch(u)
    .then((r) => r.json())
    .then((p) => {
      window.PACK = Object.assign({}, window.PACK, p);
      window.__render();
    })
    .catch(() => {})
);
