/* Maps the site's pass and option names to the ticket system's product codes and reads the live price feed (window.pkFeed). */
(function () {
  var MAP = {
    p4: '4D',
    p3: '3D',
    patron: 'PATRON',
    teen: 'T4D',
    child: 'C4D',
    early: 'WED',
    d2: '2D',
    dthu: 'THU',
    dfri: 'FRI',
    dsat: 'SAT',
    dsun: 'SUN',
    pthu: 'THUP',
    pfri: 'FRIP',
    psat: 'SATP',
    psun: 'SUNP',
    wpark: 'WP',
    opark: 'WPO',
    shuttle: 'WS',
    bike: 'WB',
    wcar: 'CCO',
    scar: 'CC',
    wrv: 'RVO',
    wrvp: 'RVOP',
    wvan: 'CVO',
    wvanp: 'CVOP',
    svan: 'CV',
    srv: 'RV',
    cfri: 'FRID',
    csatb: 'SATB',
    csath: 'SATH',
    csatd: 'SATD',
    csunb: 'SUNB',
    tools: 'NP1',
    student: 'NP2',
    plate: 'PLATE',
    cup: 'CUP',
    coozie: 'COOZIE',
  };
  var URL0 = window.pkFms ? window.pkFms.base + '/on-sale' : 'https://fms.pickathon.com/api/public/on-sale'; // ?fms=test: the test copy (0029)
  window.pkFeed = { url: URL0, state: 'loading', byCode: null, at: 0 };
  window.pkFeedItem = function (id) {
    var F = window.pkFeed;
    return F && F.byCode && MAP[id] ? F.byCode[MAP[id]] || null : null;
  };
  window.pkFeedCode = function (id) {
    return MAP[id] || '';
  };
  window.pkFeedReport = function () {
    var F = window.pkFeed || {};
    if (F.state !== 'live') return { state: F.state };
    var seen = {},
      missing = [],
      extra = [];
    Object.keys(MAP).forEach(function (id) {
      seen[MAP[id]] = 1;
      if (!F.byCode[MAP[id]]) missing.push(id + ' = ' + MAP[id]);
    });
    Object.keys(F.byCode).forEach(function (c) {
      if (!seen[c]) extra.push(c);
    });
    return { state: 'live', event: F.event, missing: missing, extra: extra };
  };
  window.pkFeedLoad = function (done) {
    var q = '';
    try {
      q = new URLSearchParams(location.search).get('feed') || '';
    } catch (e) {}
    var url = q || URL0;
    window.pkFeed.url = url;
    var ctl = window.AbortController ? new AbortController() : null,
      tm = setTimeout(function () {
        if (ctl) ctl.abort();
      }, 8000);
    fetch(url, { headers: { Accept: 'application/json' }, credentials: 'omit', signal: ctl ? ctl.signal : undefined })
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      })
      .then(function (j) {
        clearTimeout(tm);
        if (!j || !j.ticketTypes || !j.ticketTypes.length) throw new Error('empty');
        var m = {};
        j.ticketTypes.forEach(function (t) {
          if (t && t.code && t.price && typeof t.price.amount === 'number') m[t.code] = t;
        });
        window.pkFeed = { url: url, state: 'live', byCode: m, at: Date.now(), event: j.event || null };
        try {
          var R = window.pkFeedReport();
          if (R.missing.length || R.extra.length) console.warn('pk-feed: site and ticket system codes differ', R);
        } catch (e) {}
        if (done) done();
      })
      .catch(function () {
        clearTimeout(tm);
        window.pkFeed = { url: url, state: 'fallback', byCode: null, at: Date.now() };
        if (done) done();
      });
  };
})();
