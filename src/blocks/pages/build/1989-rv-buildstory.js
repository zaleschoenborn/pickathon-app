/* rv-buildstory: the values the Build stories template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('buildstory', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['buildstory'] = function (C) {
  'use strict';
  var R = C.R,
    cur = C.cur,
    d = C.d,
    out = C.out,
    self = C.self;
  var BS = window.pkBuildStories ? window.pkBuildStories(d) : [];
  var openBS = function (id) {
    return function () {
      self.go('buildstory', { b: id });
    };
  };
  var bsCard = function (b) {
    return {
      id: b.id,
      img: b.img,
      kick: b.y + ' · ' + b.hood,
      name: b.name,
      hasNext: !!b.next,
      next: 'Next: ' + b.next,
      open: openBS(b.id),
    };
  };
  if (R === 'buildstory') {
    var B0 = BS.filter(function (b) {
      return b.id === cur.b;
    })[0] ||
      (cur.b ? BS[0] : null) ||
      BS[0] || { id: '', y: '', hood: '', name: '', img: '', parts: null, d: '' };
    var KINDS = { stage: 'Stage', gathering: 'Gathering', camping: 'Camping' };
    var crd = [
      ['Designed by', B0.de],
      ['With', B0.w],
      ['Built by', B0.bu],
      ['Next', B0.next],
    ]
      .filter(function (c) {
        return c[1];
      })
      .map(function (c) {
        return { l: c[0], v: c[1] };
      });
    var prts = B0.parts || (B0.d ? [['The build', B0.d]] : []);
    out.bs = {
      isList: !cur.b,
      isOne: !!cur.b,
      list26: BS.filter(function (b) {
        return b.y === '2026';
      }).map(bsCard),
      list25: BS.filter(function (b) {
        return b.y === '2025';
      }).map(bsCard),
      img: B0.img,
      heroStyle: 'background-image: url(' + B0.img + ')',
      kick: B0.y + ' · ' + B0.hood + (KINDS[B0.kind] ? ' · ' + KINDS[B0.kind] + ' neighborhood' : ''),
      t: B0.title || B0.name,
      hasCreds: crd.length > 0,
      creds: crd,
      parts: prts.map(function (x) {
        return { h: x[0], p: x[1] };
      }),
      hasParts: prts.length > 0,
      note: B0.parts
        ? 'A photo of it in its new home and a line from the people who use it, once it has moved.'
        : 'The story of this build is still being written: what it looked like, who built it, and where it went next.',
      moreH: 'More ' + B0.y + ' builds',
      more: BS.filter(function (x) {
        return x.id !== B0.id && x.y === B0.y;
      })
        .slice(0, 8)
        .map(bsCard),
      back: function () {
        if (cur.b) self.go('buildstory', { b: '' });
        else self.go('build');
      },
      cta: function () {
        if (window.pkBuildStart) window.pkBuildStart('', { stage: 'stage', gathering: 'gather' }[B0.kind] || '');
        else self.go('build');
      },
      crumb: '\u2039 All builds \u00b7 ' + (B0.name || B0.title || ''),
    };
  }
};
