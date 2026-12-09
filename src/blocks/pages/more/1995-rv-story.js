/* rv-story: the values the One story template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('story', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['story'] = function (C) {
  'use strict';
  var blockRows = C.blockRows,
    cur = C.cur,
    d = C.d,
    openA = C.openA,
    openH = C.openH,
    out = C.out,
    sCard = C.sCard,
    sDate = C.sDate,
    self = C.self,
    stories = C.stories;
  var S1 =
    stories.filter(function (s) {
      return s.id === cur.s;
    })[0] || stories[0];
  var links = S1.h
    .map(function (h) {
      return { label: '◎ ' + d.hoods[h].n, go: openH(h) };
    })
    .concat(
      S1.a.map(function (a) {
        return { label: '♪ ' + d.artists[a].n, go: openA(a) };
      })
    );
  var idx = stories.indexOf(S1);
  var rel = stories
    .filter(function (o) {
      return o !== S1;
    })
    .map(function (o) {
      var sc = 0;
      o.h.forEach(function (h) {
        if (S1.h.indexOf(h) >= 0) sc += 3;
      });
      o.a.forEach(function (a) {
        if (S1.a.indexOf(a) >= 0) sc += 2;
      });
      if (o.ty === S1.ty) sc += 1;
      if (o.cn && S1.cn) sc += 1;
      return [sc, o];
    })
    .filter(function (x) {
      return x[0] > 1;
    })
    .sort(function (a, b) {
      return b[0] - a[0];
    })
    .slice(0, 4)
    .map(function (x) {
      return sCard(x[1]);
    });
  var scr = [];
  if ((S1.h || []).length)
    scr.push({
      l: S1.h.length > 1 ? 'Neighborhoods' : 'Neighborhood',
      v: S1.h
        .map(function (k) {
          return d.hoods[k] && d.hoods[k].n;
        })
        .filter(Boolean)
        .join(' · '),
    });
  if ((S1.a || []).length)
    scr.push({
      l: S1.a.length > 1 ? 'Artists' : 'Artist',
      v:
        S1.a
          .slice(0, 3)
          .map(function (k) {
            return d.artists[k] && d.artists[k].n;
          })
          .filter(Boolean)
          .join(' · ') + (S1.a.length > 3 ? ' + ' + (S1.a.length - 3) + ' more' : ''),
    });
  scr.push({ l: 'Posted', v: sDate(S1.d) });
  out.story = {
    creds: scr,
    heroStyle: S1.i ? 'background-image: url(' + S1.i + ')' : '',
    back: function () {
      self.go('stories');
    },
    cn: !!S1.cn,
    isTix: S1.ty === 'Tickets & merch' && /ticket|presale|pass/i.test(S1.t),
    t: S1.t,
    i: S1.i,
    u: S1.u,
    meta: S1.ty + (S1.cn ? ' · Creative Neighborhoods' : '') + ' · ' + sDate(S1.d),
    read: Math.max(1, Math.round((S1.w || 200) / 230)) + ' min read · ' + (S1.w || 0) + ' words',
    blocks: blockRows(S1.f && S1.f.length ? S1.f : [['p', S1.x]], S1.lk),
    links: links,
    hasLinks: links.length > 0,
    related: rel,
    hasRelated: rel.length > 0,
    hasPrev: idx > 0,
    hasNext: idx < stories.length - 1,
    prev: function () {
      if (idx > 0) self.go('story', { s: stories[idx - 1].id }, true);
    },
    next: function () {
      if (idx < stories.length - 1) self.go('story', { s: stories[idx + 1].id }, true);
    },
  };
};
