/* Artist pages, timelines and hooks: window.pkArtist loads one small file per artist, lx/artist/<slug>.json ({p: page html, t: timeline}).
   The source keeps them together by first letter (lx/artists, lx/timelines; tools/lineup_2027_r1/build/pack_artists.py); the release step
   cuts them apart (tools/publish/split_artists.py). On your own computer there are only letter files, so those are read instead. Every screen that shows an artist page or timeline asks here; nothing fetches lx/a or lx/tl. */
(function () {
  var files = {};   // each bundle file is fetched once and shared

  function load(url) {
    if (!files[url]) {
      files[url] = fetch(url)
        .then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); })
        .catch(function () { delete files[url]; return {}; });   // offline or missing: answer empty now, try again next time
    }
    return files[url];
  }

  var LOCAL = /^(localhost|127\.)/.test(location.hostname);
  // what: 'p' the page, 't' the timeline
  function one(slug, what) {
    if (LOCAL)
      return load('lx/' + (what === 'p' ? 'artists' : 'timelines') + '/' + letter(slug) + '.json').then(function (b) { return b[slug]; });
    return load('lx/artist/' + encodeURIComponent(slug) + '.json').then(function (b) { return b[what]; });
  }

  // a key's bundle is its first letter; digits share 0.json (pack_artists.py uses the same rule)
  function letter(key) { var c = key.charAt(0); return c >= 'a' && c <= 'z' ? c : '0'; }

  // 'a/shakeygraves' and 'shakeygraves' name the same page
  function slugOf(key) { return String(key || '').replace(/^a\//, '').toLowerCase(); }

  window.pkArtist = {
    // the artist's page as html, or '' when there is none; also takes artist-year pages ('avettbrothers-y2007')
    page: function (key) {
      var slug = slugOf(key);
      if (!slug) return Promise.resolve('');
      if (slug.indexOf('farm-') === 0) {   // the Farm's own listing pages are still one file each (tools/places_r1/make_listing_pages.py)
        return fetch('lx/a/' + slug + '.html').then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; });
      }
      return one(slug, 'p').then(function (p) {
        p = p || '';
        // a short value with no tag is a pointer: another spelling of the act holds the real slug ('thewarondrugs' -> 'warondrugs')
        if (p && p.length < 120 && p.charAt(0) !== '<' && p !== slug) return window.pkArtist.page(p);
        return p;
      });
    },
    // the artist's timeline (every beat, room step and Pickathon visit), or null
    timeline: function (key) {
      var slug = slugOf(key);
      if (!slug) return Promise.resolve(null);
      return new Promise(window.__lxAfterHero || function (f) { f(); }).then(function () { return one(slug, 't'); }).then(function (t) {
        if (typeof t === 'string' && t !== slug) return window.pkArtist.timeline(t);   // a second page of the same act points at the first
        return t && typeof t === 'object' ? t : null;
      });
    },
    // the one line under the artist's name, or ''; takes a page slug or a squeezed name ('thebrotherscomatose')
    hook: function (key) {
      var slug = slugOf(key);
      return load('lx/artist_hooks.json').then(function (h) { return h[slug] || h[slug.replace(/^the/, '')] || ''; });   // pages drop a leading The
    },
  };
})();
