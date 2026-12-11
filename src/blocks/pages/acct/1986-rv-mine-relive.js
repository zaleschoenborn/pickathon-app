/* rv-mineRelive: the values the My Pickathon relive template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('mineRelive', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['mineRelive'] = function (C) {
  'use strict';
  var d = C.d,
    out = C.out,
    phone = C.phone,
    self = C.self,
    st = C.st,
    vInYear = C.vInYear,
    vRange = C.vRange;
  out.mine.relive = (function () {
    if (!d.past) return { chips: [], mine: [] };
    var my = (st.myYears || []).map(String);
    var PY = d.past.years;
    var keyOf = function (yy) {
      var n = parseInt(yy, 10);
      var hit = PY.filter(function (x) {
        var r = vRange(x.y);
        return n >= r[0] && n <= r[1];
      })[0];
      return hit ? hit.y : '';
    };
    var seen = {},
      mineL = [];
    my.slice()
      .sort(function (a, b) {
        return b - a;
      })
      .forEach(function (yy) {
        var k = keyOf(yy);
        if (!k || seen[k]) return;
        seen[k] = 1;
        var Y =
          PY.filter(function (x) {
            return x.y === k;
          })[0] || {};
        var vv = vInYear(k);
        mineL.push({
          y: k === '1999–2009' ? yy : k,
          img: Y.img || (vv[0] ? 'https://i.ytimg.com/vi/' + vv[0].id + '/mqdefault.jpg' : ''),
          hasImg: !!(Y.img || vv[0]),
          go: function () {
            self.go('past', { y: k });
          },
        });
      });
    return {
      mine: mineL,
      hasMine: mineL.length > 0,
      noMine: !mineL.length,
      chips: PY.map(function (x) {
        var on = !!seen[x.y];
        return {
          t: x.y === '2020–2021' ? '2020–21' : x.y,
          style:
            'flex: none; min-height: 40px; padding: 0 14px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; ' +
            (on
              ? 'background: #F2EDE3; color: #12160F; border: 1px solid #F2EDE3'
              : 'background: transparent; color: #F2EDE3; border: 1px solid #4A5544'),
          go: function () {
            self.go('past', { y: x.y });
          },
        };
      }),
      row:
        'display: flex; gap: 6px; ' +
        (phone
          ? 'flex-wrap: nowrap; overflow-x: auto; padding-bottom: 6px; scrollbar-width: none; margin-right: -16px'
          : 'flex-wrap: wrap'),
      cards:
        'display: grid; gap: 10px; margin-bottom: 14px; grid-template-columns: ' +
        (phone ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fill, minmax(180px, 1fr))'),
      goMark: function () {
        self.setState({ shType: 'years' });
        setTimeout(function () {
          try {
            var el = document.getElementById('pk-share-hub');
            if (el) el.scrollIntoView({ block: 'start' });
          } catch (e) {}
        }, 60);
      },
    };
  })();
};
