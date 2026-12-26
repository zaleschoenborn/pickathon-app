/* Early files (Site Build, Dec 26 2026). A visit that starts on Lineup, a past summer, Watch, a series or an artist asks for that page's own
   files while index.html is still being read. Before this they came one after another: the data, then lx.js, then its styles, then the page
   (the styles started 2 to 3 seconds in on a slow phone).
   These are only hints: the page still loads them itself (lx/lx.js fetchText, src/blocks/lineup/0728-artist-bundles.js) and gets the copy that
   is already on its way. An address here must match the one asked for there exactly, or the file comes down twice. */
(function () {
  'use strict';
  var h = location.hash.replace(/^#\/?/, ''), local = /^(localhost$|127\.)/.test(location.hostname), m, page = '';
  if (/^lineup(\/[a-z-]*)?$/.test(h)) page = 'lx/s27';
  else if ((m = /^(\d{4})(\/[a-z-]*)?$/.exec(h))) page = 'lx/y' + m[1];
  else if (/^watch\b/.test(h)) page = 'lx/arc_first.json';
  else if ((m = /^artist\/([a-z0-9_-]+)$/.exec(h)) && !local) page = 'lx/artist/' + m[1] + '.json';
  else if (!/^(artist|series)\//.test(h)) return;
  if (local && page && !/json$/.test(page)) page += '.html';
  [page, 'lx/lx.css', 'lx/index.json'].forEach(function (u) {
    if (!u) return;
    var l = document.createElement('link');
    l.rel = 'preload';
    l.as = 'fetch';
    l.crossOrigin = 'anonymous';
    l.href = u;
    document.head.appendChild(l);
  });
})();
