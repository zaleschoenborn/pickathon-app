/*pk-star: ONE star hook for every page (Design My Pickathon, Nov 24; spec design_specs/stars_basics_nov24_draft1.md). Pages never write star storage themselves.
  __pkStar.has(kind, id) / __pkStar.toggle(kind, id, extra) / __pkStar.count(kind, year) / __pkStar.button(kind, id, label, extra) -> HTML
  kinds: 'act'  = a 2027 act (id = artist key; feeds the Schedule plan; pk-site-mine-2027 'a:<key>')
         'past' = a past act-year (id = act name, extra.y = year; no cap; the fifth star on a year shows the share offer once for that year; pk-pstars-2027)
         'todo' = a thing to do at a place (extra = {e, hk, p, t, img}; id = e|hk|t; window.__pkXS)
         'set'  = one session or untimed listing (Dec 2, Zale: saves it, flags the session in the Schedule, suggests it in Your weekend; id = SET id, or APP id for an untimed listing; extra = {t title, d day, hk place key, p place name, l lineup, a artist key}; pk-sstars-2027). A Music or DJs set also stars its act (a:<key>) and leaves it starred when the set is unstarred.
         'guide'= a whole guide on the Farm (id = the guide's visitor name; extra = {t}; pk-gstars-2027). Saves a card in My Pickathon that opens the guide; flags no sessions.
  __pkStar.migrate() moves the Farm's prototype stars (localStorage pk-stars-proto) once: SET id -> 'set', subj:<slug> -> 'act', guide:<Guide> -> 'guide'.
  Every change fires window event 'pkstar' {kind, id, on}. Clicks on [data-pkstar] buttons are handled here.*/
(function () {
  var SV =
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g data-pki="follow" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 3.7l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.8l-5.2 2.9L8 13.8l-4.4-4 5.9-.7z"/></g></svg>';
  var J = function (k, d) {
    try {
      return JSON.parse(localStorage.getItem(k) || 'null') || d;
    } catch (e) {
      return d;
    }
  };
  var A = function () {
    return window.__pkApp || null;
  };
  var MK = 'pk-site-mine-2027',
    SSK = 'pk-sstars-2027',
    GSK = 'pk-gstars-2027';
  function SS() {
    var o = J(SSK, {});
    return o && typeof o === 'object' ? o : {};
  }
  function GS() {
    var o = J(GSK, {});
    return o && typeof o === 'object' ? o : {};
  }
  function put(k, o) {
    try {
      localStorage.setItem(k, JSON.stringify(o));
    } catch (e) {}
  }
  var MUS = { music: 1, djs: 1 };
  function isMus(l) {
    return !!MUS[String(l || '').toLowerCase()];
  }
  var ATK = 'pk-star-at-2027',
    PLK = 'pk-place-stars'; /* when each star was made (newest first in the pile); the Farm's place stars */
  function akey(kind, id, x) {
    return kind === 'past' ? 'past|' + id + '|' + ((x && x.y) || '') : kind + '|' + id;
  }
  function stamp(kind, id, x, on) {
    var t = J(ATK, {}),
      k = akey(kind, id, x);
    if (on) t[k] = Date.now();
    else delete t[k];
    put(ATK, t);
  }
  function has(kind, id, x) {
    if (kind === 'set') return !!SS()[String(id)];
    if (kind === 'guide') return !!GS()[String(id)];
    if (kind === 'act') return !!J(MK, {})['a:' + id];
    if (kind === 'past') {
      var y = String((x && x.y) || '');
      return J('pk-pstars-2027', []).some(function (z) {
        return z.n === id && String(z.y) === y;
      });
    }
    if (kind === 'todo') return !!(window.__pkXS && window.__pkXS.has(id));
    return false;
  }
  function count(kind, y) {
    if (kind === 'past')
      return J('pk-pstars-2027', []).filter(function (z) {
        return String(z.y) === String(y);
      }).length;
    if (kind === 'act')
      return Object.keys(J(MK, {})).filter(function (k) {
        return k.indexOf('a:') === 0;
      }).length;
    if (kind === 'todo') return ((window.__pkXS && window.__pkXS.all()) || []).length;
    if (kind === 'set') return Object.keys(SS()).length;
    if (kind === 'guide') return Object.keys(GS()).length;
    return 0;
  }
  function toggle(kind, id, x) {
    if (kind === 'act') {
      var s = J(MK, {});
      if (s['a:' + id]) {
        delete s['a:' + id];
      } else s['a:' + id] = true;
      try {
        localStorage.setItem(MK, JSON.stringify(s));
      } catch (e) {}
      var a = A();
      if (a && a.setState && (window.__pkFY ? window.__pkFY() : window.__pkSY || '2026') === '2027') a.setState({ stars: s });
    } else if (kind === 'past') {
      var a2 = A(),
        y = (x && x.y) || '';
      if (a2 && a2.pStar) a2.pStar(id, y);
      else {
        var L = J('pk-pstars-2027', []),
          i = -1;
        L.forEach(function (z, j) {
          if (z.n === id && String(z.y) === String(y)) i = j;
        });
        if (i >= 0) L.splice(i, 1);
        else L.push({ n: id, y: y });
        try {
          localStorage.setItem('pk-pstars-2027', JSON.stringify(L));
        } catch (e) {}
      }
    } else if (kind === 'todo' && window.__pkXS) window.__pkXS.toggle(Object.assign({ k: id }, x || {}));
    else if (kind === 'set') {
      var q = SS(),
        sk = String(id);
      if (q[sk]) delete q[sk];
      else {
        q[sk] = Object.assign({ at: Date.now() }, x || {});
        if (x && x.a && isMus(x.l)) {
          var m2 = J(MK, {});
          m2['a:' + x.a] = true;
          put(MK, m2);
        }
        /* Dec 15 (user_testing-11): keep My Pickathon's live copy in step with the saved act star */
        try {
          var ap2 = A();
          if (ap2 && ap2.setState && x && x.a && isMus(x.l) && (window.__pkFY ? window.__pkFY() : '') === '2027') ap2.setState({ stars: J(MK, {}) });
        } catch (e) {}
      }
      put(SSK, q);
    } else if (kind === 'guide') {
      var g = GS(),
        gk = String(id);
      if (g[gk]) delete g[gk];
      else g[gk] = Object.assign({ at: Date.now() }, x || {});
      put(GSK, g);
    }
    try {
      var ap = A();
      if (ap && ap.setState) ap.setState({ starTick: (ap.state.starTick || 0) + 1, starAsk: null });
    } catch (e) {}
    var on = has(kind, id, x);
    stamp(kind, id, x, on);
    if (on && all().length === 5 && window.__pkFive && window.__pkFive.offerAny) window.__pkFive.offerAny();
    /* Zale Dec 3: any five stars make one card; offered once, at the fifth */ try {
      window.dispatchEvent(
        new CustomEvent('pkstar', {
          detail: { kind: kind, id: id, on: on, n: kind === 'past' ? count('past', (x || {}).y) : count(kind) },
        })
      );
    } catch (e) {}
    paintAll();
    return on;
  }
  function button(kind, id, label, x) {
    var on = has(kind, id, x);
    return (
      '<button type="button" class="pk-star1" data-pkstar="' +
      kind +
      '" data-id="' +
      String(id).replace(/"/g, '&quot;') +
      '"' +
      (x ? ' data-x="' + JSON.stringify(x).replace(/"/g, '&quot;') + '"' : '') +
      ' aria-pressed="' +
      on +
      '" aria-label="' +
      (on ? 'Unstar ' : 'Star ') +
      String(label || id).replace(/"/g, '&quot;') +
      '">' +
      SV +
      '</button>'
    );
  }
  function paintAll() {
    [].forEach.call(document.querySelectorAll('[data-pkstar]'), function (b) {
      var x = null;
      try {
        x = JSON.parse(b.getAttribute('data-x') || 'null');
      } catch (e) {}
      b.setAttribute(
        'aria-pressed',
        has(b.getAttribute('data-pkstar'), b.getAttribute('data-id'), x) ? 'true' : 'false'
      );
    });
  }
  document.addEventListener(
    'click',
    function (e) {
      var b = e.target.closest && e.target.closest('[data-pkstar]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      var x = null;
      try {
        x = JSON.parse(b.getAttribute('data-x') || 'null');
      } catch (er) {}
      toggle(b.getAttribute('data-pkstar'), b.getAttribute('data-id'), x);
    },
    true
  );
  window.addEventListener('pkxs', paintAll);
  window.addEventListener('storage', paintAll);
  var st = document.createElement('style');
  st.textContent =
    '.pk-star1{width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:4px;background:rgba(43,38,40,.55);cursor:pointer}.pk-star1 path{fill:none;stroke:#F5EFE2}.pk-star1[aria-pressed=true] path{fill:#F2CF62;stroke:#F2CF62}';
  document.head.appendChild(st);
  function migrate() {
    /* the Farm's prototype stars (pk-stars-proto: {id: 1}) move into the real store, once */
    var P = J('pk-stars-proto', null),
      n = 0;
    if (!P) return 0;
    var q = SS(),
      g = GS(),
      m = J(MK, {});
    Object.keys(P).forEach(function (k) {
      if (!P[k]) return;
      n++;
      if (k.indexOf('place:') === 0) {
        var pl = J(PLK, {});
        pl[k] = 1;
        put(PLK, pl);
      } else if (k.indexOf('subj:') === 0) m['a:' + k.slice(5)] = true;
      else if (k.indexOf('guide:') === 0) {
        var gn = k.slice(6);
        if (!g[gn]) g[gn] = { at: Date.now(), t: gn };
      } else if (!q[k]) q[k] = { at: Date.now() };
    });
    put(SSK, q);
    put(GSK, g);
    put(MK, m);
    try {
      localStorage.removeItem('pk-stars-proto');
    } catch (e) {}
    try {
      var ap = A();
      if (ap && ap.setState) ap.setState({ starTick: (ap.state.starTick || 0) + 1, stars: m });
    } catch (e) {}
    paintAll();
    try {
      window.dispatchEvent(new CustomEvent('pkstar', { detail: { kind: 'migrate', n: n } }));
    } catch (e) {}
    return n;
  }

  function slugN(n) {
    return String(n)
      .toLowerCase()
      .replace(/&/g, '')
      .replace(/[^a-z0-9]/g, '');
  }
  function pastImgs(y, n) {
    var yy = String(y).slice(2),
      sl = slugN(n);
    return ['i/y' + yy + 'b-' + sl + '.jpg', 'i/y' + yy + 'n-' + sl + '.jpg', 'i/y' + yy + '-' + sl + '.jpg'];
  }
  function cap1(l) {
    l = String(l || '');
    return l === 'djs' ? 'DJs' : l ? l.charAt(0).toUpperCase() + l.slice(1) : '';
  }
  /* ONE PILE (Zale Dec 3): every star anywhere, newest first. Each: k (unique key), kind, id, x, n (name), sub (small label), y (year if it has one), im (photo urls to try), fb (fallback art), at. */
  function all() {
    var D = (A() && A().state && A().state.data) || {},
      AR = D.artists || {},
      H = D.hoods || {},
      Y = String(D.year || '2026'),
      AT = J(ATK, {}),
      o = [],
      M = J(MK, {});
    J('pk-pstars-2027', []).forEach(function (z, i) {
      var y = String(z.y || ''),
        k = 'past|' + z.n + '|' + y;
      o.push({
        k: k,
        kind: 'past',
        id: z.n,
        x: { y: y },
        n: z.n,
        sub: 'Pickathon ' + y,
        y: y,
        im: pastImgs(y, z.n),
        fb: 'i/yb/y' + y.slice(2) + '.webp',
        at: AT[k] || i + 1,
      });
    });
    Object.keys(M).forEach(function (mk, i) {
      if (!M[mk] || mk.indexOf('a:') !== 0) return;
      var sl = mk.slice(2),
        r = AR[sl] || {},
        k = 'act|' + sl;
      o.push({
        k: k,
        kind: 'act',
        id: sl,
        n: r.n || sl,
        sub: 'Pickathon ' + Y + (r.l && r.l !== 'music' ? ' · ' + cap1(r.l) : ''),
        y: Y,
        im: r.i ? [r.i] : [],
        fb: 'i/yb/y' + Y.slice(2) + '.webp',
        at: AT[k] || i + 1,
      });
    });
    var Q = SS();
    Object.keys(Q).forEach(function (id) {
      var r = Q[id] || {};
      if (r.a && M['a:' + r.a]) return;
      var ar = AR[r.a] || {},
        h = H[r.hk] || {};
      o.push({
        k: 'set|' + id,
        kind: 'set',
        id: id,
        n: r.t || ar.n || 'A session on the Farm',
        sub: [cap1(r.l), r.p, r.d].filter(Boolean).join(' · '),
        y: Y,
        im: [ar.i, h.i].filter(Boolean),
        fb: 'i/yb/y' + Y.slice(2) + '.webp',
        at: r.at || 0,
      });
    });
    var G = GS();
    Object.keys(G).forEach(function (id) {
      o.push({
        k: 'guide|' + id,
        kind: 'guide',
        id: id,
        n: (G[id] && G[id].t) || id,
        sub: 'Guide on the Farm',
        y: '',
        im: [],
        fb: 'logo27-bat-only.png',
        at: (G[id] && G[id].at) || 0,
      });
    });
    ((window.__pkXS && window.__pkXS.all()) || []).forEach(function (r) {
      var k = 'todo|' + r.k;
      o.push({
        k: k,
        kind: 'todo',
        id: r.k,
        x: r,
        n: r.t || 'Something to do',
        sub: [r.e, r.p].filter(Boolean).join(' · '),
        y: '',
        im: [r.img].filter(Boolean),
        fb: 'logo27-bat-only.png',
        at: AT[k] || 0,
      });
    });
    var PL = J(PLK, {});
    Object.keys(PL).forEach(function (id) {
      if (!PL[id]) return;
      var hk = id.replace(/^place:/, ''),
        h = H[hk] || {},
        k = 'place|' + id;
      o.push({
        k: k,
        kind: 'place',
        id: id,
        n: h.n || hk,
        sub: 'Neighborhood on the Farm',
        y: '',
        im: [h.i].filter(Boolean),
        fb: 'logo27-bat-only.png',
        at: AT[k] || 0,
      });
    });
    return o.sort(function (a, b) {
      return b.at - a.at;
    });
  }
  function unstar(k) {
    var it = all().filter(function (z) {
      return z.k === k;
    })[0];
    if (!it) return;
    if (it.kind === 'place') {
      var pl = J(PLK, {});
      delete pl[it.id];
      put(PLK, pl);
      stamp('place', it.id, null, false);
      try {
        var ap = A();
        if (ap && ap.setState) ap.setState({ starTick: (ap.state.starTick || 0) + 1 });
      } catch (e) {}
      paintAll();
      return;
    }
    toggle(it.kind, it.id, it.x || null);
  }
  window.__pkStar = {
    has: has,
    toggle: toggle,
    count: count,
    button: button,
    refresh: paintAll,
    migrate: migrate,
    all: all,
    unstar: unstar,
  };
})();
