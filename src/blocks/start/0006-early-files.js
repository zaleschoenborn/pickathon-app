/* Early files (Site Build, Dec 26 2026). A visit that starts on a page asks for that page's own files while index.html is still being read.
   Before this they came one after another: the data, then the code, then its styles, then the page (the styles started 2 to 3 seconds in on
   a slow phone).
   These are only hints: the page still loads the files itself and gets the copy that is already on its way. An address here must match the
   one asked for there exactly, or the file comes down twice. Who asks for what:
     lx pages (Lineup, summers, Watch, series, artists)   lx/lx.js fetchText, src/blocks/lineup/0728-artist-bundles.js
     Tickets (drawn as part of Home), Plan, About, Join us  src/blocks/app/1990-pk-pages-loader.js
   The Farm is left out on purpose: tried Dec 26, and it came up 0.3 s later. Its first screen already fills a slow phone's connection, and
   its early files held up index.html itself. Time any page you add here, three runs before and after. */
(function () {
  'use strict';
  var hash = location.hash.replace(/^#\/?/, ''),
    local = /^(localhost$|127\.)/.test(location.hostname), // a plain local server needs the .html that the live site drops
    build = document.querySelector('meta[name="pk-build"]'),
    v = build ? '?v=' + build.content : '';

  function early(address, kind) {
    var l = document.createElement('link');
    l.rel = 'preload';
    l.as = kind;
    if (kind === 'fetch') l.crossOrigin = 'anonymous';
    l.href = address;
    document.head.appendChild(l);
  }
  function lxPage(name) {
    if (name) early(name + (local && !/json$/.test(name) ? '.html' : ''), 'fetch');
    early('lx/lx.css', 'fetch');
    early('lx/index.json', 'fetch');
  }

  var m;
  if (/^lineup(\/[a-z-]*)?$/.test(hash)) lxPage('lx/s27');
  else if ((m = /^(\d{4})(\/[a-z-]*)?$/.exec(hash))) lxPage('lx/y' + m[1]);
  else if (/^watch\b/.test(hash)) lxPage('lx/arc_first.json');
  else if ((m = /^artist\/([a-z0-9_-]+)$/.exec(hash))) lxPage(local ? '' : 'lx/artist/' + m[1] + '.json');
  else if (/^series\//.test(hash)) lxPage('');
  else if (/^tickets$/.test(hash)) {
    early('pages/tickets-home.css' + v, 'style');
    early('pages/tickets.js' + v, 'script');
  } else if (/^tickets\//.test(hash)) {
    // a step of the order (days, travel...): the full styles, the code, and on the first step its photo (IMG.hero in 1080-pk-tk7.js)
    early('pages/tickets.css' + v, 'style');
    early('pages/tickets.js' + v, 'script');
    if (/^tickets\/days$/.test(hash) && Math.min(screen.width, screen.height) < 600) early('pp/i/ppl/tk-j1-cherryhill.webp', 'image');
  } else if ((m = /^(plan|about-us|get-involved|partners|build)(\/|$)/.exec(hash))) {
    var group = { plan: 'plan', 'about-us': 'about' }[m[1]] || 'getinv'; // Plan, About, Join us: the shared cover page and the page's own code
    early('pages/cover.css' + v, 'style');
    early('pages/cover.js' + v, 'script');
    early('pages/' + group + '.js' + v, 'script');
  }
})();
