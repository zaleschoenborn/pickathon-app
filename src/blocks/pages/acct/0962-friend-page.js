/* friend-page: what a friend sees when they open a shared five or shared years link (#top3=, #yrs=): the sharer's picks first, then two actions. Zale, Dec 25 2026. */
(function () {
  var css =
    /* the title sits beside the round Back button, never under it (same fix as the Schedule, design_lineup_watch-552) */
    'html.pk-apptop:not(.ds-base) #root .pk-mineh1{display:flex;align-items:center;min-height:44px!important;margin-top:-12px!important;padding:0 100px 0 54px!important;box-sizing:border-box}@media (max-width:480px){html.pk-apptop:not(.ds-base) #root .pk-mineh1{font-size:27px!important}}' +
    'html.pk-friend .pk-mine>*:not(#pk-friend){display:none!important}#pk-friend:empty{display:none}' +
    '#pk-friend{padding-bottom:120px}' + /* room to scroll the two buttons above the cookie bar */
    '#pk-friend .ff-h{margin:0;font-family:var(--ds-font-display);font-weight:400;font-size:34px;line-height:1.08;letter-spacing:.02em;color:var(--ds-text)}' +
    'html.pk-apptop:not(.ds-base) #pk-friend .ff-h{padding:52px 0 0}' +
    '#pk-friend .ff-s{margin:8px 0 16px;font-size:17px;color:var(--ds-text-2)}' +
    '#pk-friend .ff-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:760px}' +
    '#pk-friend .ff-c{position:relative;overflow:hidden;aspect-ratio:3/2;border-radius:var(--ds-r-media);background:var(--ds-bg-raised)}#pk-friend .ff-c:first-child:nth-last-child(odd){grid-column:1/-1;aspect-ratio:2/1}@media (min-width:900px){#pk-friend .ff-g{max-width:1080px}#pk-friend .ff-g[data-c="5"]{grid-template-columns:2fr 1fr 1fr}#pk-friend .ff-g[data-c="5"] .ff-c:first-child{grid-column:1;grid-row:1/3;aspect-ratio:auto}}' +
    '#pk-friend .ff-c img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}#pk-friend .ff-c:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 40%,rgba(20,17,15,.9))}' +
    '#pk-friend .ff-c span{position:absolute;left:12px;right:12px;bottom:10px;z-index:1;font-weight:800;font-size:17px;line-height:1.15;color:var(--ds-text)}#pk-friend .ff-c small{display:block;margin-top:2px;font-size:14px;font-weight:700;color:var(--ds-text-2)}' +
    '#pk-friend .ff-y{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:12px;max-width:760px;margin:0;padding:0;list-style:none;text-align:center;font-weight:800;font-size:14px;color:var(--ds-text)}#pk-friend .ff-y img{display:block;width:64px;height:64px;margin:0 auto 4px;object-fit:contain}' +
    '#pk-friend .ff-b{display:grid;gap:10px;max-width:420px;margin:20px 0 0}#pk-friend .ff-b button{width:100%}';
  function app() {
    return window.__pkApp || null;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return '&#' + c.charCodeAt(0) + ';';
    });
  }
  function slug(n) {
    return String(n)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }
  function year(y) {
    return /^(1999|20[0-4]\d)$/.test(String(y)) ? String(y) : '';
  }
  /* a link is typed by anyone: keep names short, five at most, real years only */
  function read(q) {
    var who = String(q.who || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 24);
    var acts = (q.top3 || [])
      .map(function (x) {
        return { n: String(x[0] || '').slice(0, 60), y: year(x[1]) };
      })
      .filter(function (z) {
        return z.n;
      })
      .slice(0, 5);
    var yrs = (q.yrs || [])
      .map(year)
      .filter(function (y, i, a) {
        return y && y !== '2020' && y !== '2021' && +y < 2027 && a.indexOf(y) === i;
      })
      .sort();
    return { who: who, acts: acts, yrs: yrs };
  }
  function html(q) {
    var own = q.who ? esc(q.who) + '’s' : 'A friend’s',
      h = '';
    if (q.acts.length) {
      h =
        '<h1 class="ff-h">' +
        own +
        ' Pickathon ' +
        (q.acts.length === 5 ? 'five' : 'picks') +
        '</h1><p class="ff-s">What are yours?</p><div class="ff-g" data-c="' +
        q.acts.length +
        '">' +
        q.acts
          .map(function (z) {
            return (
              '<div class="ff-c" data-n="' +
              esc(z.n) +
              '" data-y="' +
              z.y +
              '"><span>' +
              esc(z.n) +
              (z.y ? '<small>' + z.y + '</small>' : '') +
              '</span></div>'
            );
          })
          .join('') +
        '</div>';
    } else {
      h =
        '<h1 class="ff-h">' +
        own +
        ' Pickathon years</h1><p class="ff-s">' +
        q.yrs.length +
        (q.yrs.length === 1 ? ' summer, ' + q.yrs[0] : ' summers since ' + q.yrs[0]) +
        '. How many have you been to?</p><ul class="ff-y">' +
        q.yrs
          .map(function (y) {
            return '<li><img src="i/yb/y' + y.slice(2) + '.webp" alt="">' + y + '</li>';
          })
          .join('') +
        '</ul>';
    }
    return (
      h +
      '<div class="ff-b"><button type="button" class="pk-cta pri" data-ff="tix">See 2027 tickets</button><button type="button" class="pk-cta pri sec" data-ff="mine">Make mine</button></div>'
    );
  }
  /* the act's own photo from that year; no photo leaves a plain card, never a broken picture */
  function photos(el) {
    var a = app(),
      PO = (a && a.state.data && a.state.data.photoOf) || {};
    el.querySelectorAll('.ff-c:not([data-p])').forEach(function (c) {
      c.setAttribute('data-p', '1');
      var y = c.dataset.y.slice(2),
        s = slug(c.dataset.n),
        L = (y ? ['b-', 'n-', '-'] : [])
          .map(function (k) {
            return 'i/y' + y + k + s + '.jpg';
          })
          .concat(PO[c.dataset.n] || []);
      (function next() {
        var u = L.shift();
        if (!u) return;
        var i = new Image();
        i.alt = '';
        i.onload = function () {
          c.insertBefore(i, c.firstChild);
        };
        i.onerror = next;
        i.src = u;
      })();
    });
  }
  function leave(to) {
    var a = app();
    document.documentElement.classList.remove('pk-friend');
    if (a) a.setState({ incoming: null });
    /* the same door every ticket button uses */
    if (to === 'tickets' && a) a.go('tickets');
    else location.hash = '#/mine';
    window.scrollTo(0, 0);
  }
  function paint() {
    var a = app(),
      box = document.getElementById('pk-friend');
    if (!a || !box) {
      document.documentElement.classList.remove('pk-friend');
      return;
    }
    var q = a.state.incoming ? read(a.state.incoming) : null,
      on = !!(q && (q.acts.length || q.yrs.length)),
      h = on ? html(q) : '';
    document.documentElement.classList.toggle('pk-friend', on);
    if (box.__h !== h || (h && !box.firstChild)) {
      box.__h = h;
      box.innerHTML = h;
    }
    if (on) photos(box);
  }
  /* moving to any page, their own My Pickathon included, ends the friend's view */
  window.addEventListener('hashchange', function () {
    var a = app();
    if (a && a.state.incoming && /^#\//.test(location.hash)) a.setState({ incoming: null });
    paint();
  });
  var st = document.createElement('style');
  st.id = 'pk-friend-css';
  st.textContent = css;
  document.head.appendChild(st);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#pk-friend [data-ff]');
    if (b) leave(b.dataset.ff === 'tix' ? 'tickets' : 'mine');
  });
  /* the link a share carries: picks and first name only, on whatever address the site is served from */
  function base() {
    return location.origin + location.pathname.replace(/[^/]*$/, '');
  }
  function who() {
    try {
      var n = String(localStorage.getItem('pk-myname') || '').trim();
      return n ? '&who=' + encodeURIComponent(n.split(/\s+/)[0].slice(0, 24)) : '';
    } catch (e) {
      return '';
    }
  }
  window.__pkFriend = {
    paint: paint,
    read: read,
    yearsLink: function (ys) {
      return base() + '#yrs=' + ys.join(',') + who();
    },
    fiveLink: function (L) {
      return (
        base() +
        '#top3=' +
        encodeURIComponent(
          L.slice(0, 5)
            .map(function (z) {
              return String(z.n).replace(/[|;&]/g, ' ') + '|' + (z.y || (z.kind === 'act' || z.kind === 'set' ? '2027' : ''));
            })
            .join(';')
        ) +
        who()
      );
    },
  };
})();
