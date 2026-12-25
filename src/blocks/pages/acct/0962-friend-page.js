/* friend-page: what a friend sees when they open a shared link: a five (#top3=), a bingo card (&bg=), a weekend (&st= set ids) or years (#yrs=). The sharer's picks first, then two actions; "Make mine" remembers the friend so My Pickathon can show where the two overlap (0966). Zale, Dec 25 2026. */
(function () {
  var css =
    'html.pk-friend .pk-mine>*:not(#pk-friend):not(.keep){display:none!important}#pk-friend:empty{display:none}' +
    '#pk-friend{padding-bottom:120px}' + /* room to scroll the two buttons above the cookie bar */
    '#pk-friend .ff-h{margin:0;font-family:var(--ds-font-display);font-weight:400;font-size:34px;line-height:1.08;letter-spacing:.02em;color:var(--ds-text)}' +
    '#pk-friend .ff-s{margin:8px 0 16px;font-size:17px;color:var(--ds-text-2)}' +
    '.ff-bi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:460px}.ff-bi div{display:flex;align-items:center;justify-content:center;aspect-ratio:1;min-width:0;padding:6px;border-radius:var(--ds-r-media);border:1px solid var(--ds-line);background:var(--ds-bg-raised);color:var(--ds-text);font-weight:800;font-size:16px;line-height:1.15;text-align:center;overflow-wrap:anywhere}.ff-bi .f{border-color:var(--ds-gold);color:var(--ds-gold);font-family:var(--ds-font-display);font-weight:400}' +
    '#root#root#root#root #pk-friend .ff-bi .f{text-transform:uppercase;font-family:var(--ds-font-display)!important}.ff-im{position:absolute;inset:0;background-size:cover;background-position:50% 22%}' +
    '.ff-r{list-style:none;margin:0;padding:0;max-width:760px}.ff-r li{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--ds-line)}.ff-r .ff-c{flex:none;width:64px;height:64px;aspect-ratio:auto}.ff-r .ff-c:after{display:none}.ff-r b{display:block;font-size:17px;font-weight:800;line-height:1.2;color:var(--ds-text)}.ff-r i{display:block;margin-top:2px;font-style:normal;font-size:15px;color:var(--ds-text-2)}' +
    '.ff-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:760px}' +
    '.ff-c{position:relative;overflow:hidden;aspect-ratio:3/2;border-radius:var(--ds-r-media);background:var(--ds-bg-raised)}.ff-c:first-child:nth-last-child(odd){grid-column:1/-1;aspect-ratio:2/1}@media (min-width:900px){.ff-g{max-width:1080px}.ff-g[data-c="5"]{grid-template-columns:2fr 1fr 1fr}.ff-g[data-c="5"] .ff-c:first-child{grid-column:1;grid-row:1/3;aspect-ratio:auto}}' +
    '.ff-c img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}.ff-c:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 40%,rgba(20,17,15,.9))}' +
    '.ff-c span{position:absolute;left:12px;right:12px;bottom:10px;z-index:1;font-weight:800;font-size:17px;line-height:1.15;color:var(--ds-text)}.ff-c small{display:block;margin-top:2px;font-size:14px;font-weight:700;color:var(--ds-text-2)}' +
    '.ff-y{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:12px;max-width:760px;margin:0;padding:0;list-style:none;text-align:center;font-weight:800;font-size:14px;color:var(--ds-text)}.ff-y img{display:block;width:64px;height:64px;margin:0 auto 4px;object-fit:contain}' +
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
    var bg = (q.bg || [])
        .map(function (n) {
          return String(n).slice(0, 40);
        })
        .filter(Boolean)
        .slice(0, 8),
      sets = (q.sets || [])
        .filter(function (x) {
          return /^\d{1,9}$/.test(String(x));
        })
        .slice(0, 5)
        .map(String);
    return { who: who, acts: acts, yrs: yrs, bg: bg, sets: sets, kind: bg.length ? 'bingo' : sets.length ? 'schedule' : yrs.length && !acts.length ? 'past' : 'lineup' };
  }
  /* a set's name, day, time and place, from the schedule the site is showing */
  function setInfo(id) {
    var a = app(),
      D = (a && a.state.data) || {},
      z = (D.sets || []).filter(function (x) {
        return String(x.id) === String(id);
      })[0];
    if (!z) return null;
    var act = (D.artists || {})[z.a] || {},
      pl = (D.stages || []).filter(function (x) {
        return x.id === z.st;
      })[0],
      dy = (D.days || []).filter(function (x) {
        return x.id === z.d;
      })[0],
      t = String(z.s).slice(11, 16).split(':'),
      h = +t[0];
    return {
      id: String(z.id),
      n: act.n || '',
      im: act.i || '',
      at: String(z.s),
      when: (dy ? dy.n + ' ' : '') + (h % 12 || 12) + (t[1] === '00' ? '' : ':' + t[1]) + (h < 12 ? ' am' : ' pm'),
      pl: pl ? pl.n : '',
    };
  }
  function tiles(L) {
    return (
      '<div class="ff-g" data-c="' +
      L.length +
      '">' +
      L.map(function (z) {
        return '<div class="ff-c" data-n="' + esc(z.n) + '" data-y="' + esc(z.y || '') + '">' + (z.star || '') + '<span>' + esc(z.n) + (z.y && z.y !== '2027' ? '<small>' + esc(z.y) + '</small>' : '') + '</span></div>';
      }).join('') +
      '</div>'
    );
  }
  function rows(ids) {
    return (
      '<ul class="ff-r">' +
      ids
        .map(setInfo)
        .filter(Boolean)
        .sort(function (x, y) {
          return x.at < y.at ? -1 : 1;
        })
        .map(function (z) {
          return '<li><div class="ff-c" data-n="' + esc(z.n) + '" data-y="2027"></div><div><b>' + esc(z.n) + '</b><i>' + esc(z.when + (z.pl ? ', ' + z.pl : '')) + '</i></div></li>';
        })
        .join('') +
      '</ul>'
    );
  }
  function badges(ys) {
    return (
      '<ul class="ff-y">' +
      ys
        .map(function (y) {
          return '<li><img src="i/yb/y' + y.slice(2) + '.webp" alt="">' + y + '</li>';
        })
        .join('') +
      '</ul>'
    );
  }
  function square(c) {
    var L = c.slice(0, 4).concat(null, c.slice(4, 8));
    return (
      '<div class="ff-bi">' +
      L.map(function (n) {
        return n === null ? '<div class="f">Free</div>' : '<div>' + esc(n) + '</div>';
      }).join('') +
      '</div>'
    );
  }
  function html(q) {
    var own = q.who ? esc(q.who) + '’s' : 'A friend’s',
      all27 = q.acts.every(function (z) {
        return z.y === '2027';
      }),
      T,
      S,
      B;
    if (q.kind === 'bingo') {
      T = 'lineup bingo';
      S = window.__pkBingo && window.__pkBingo.lineup() ? 'Guesses made before the lineup came out.' : 'Guesses only: the 2027 lineup isn’t out yet. What are yours?';
      B = square(q.bg);
    } else if (q.kind === 'schedule') {
      T = 'Pickathon weekend';
      S = 'The sets not to miss. What are yours?';
      B = rows(q.sets);
    } else if (q.kind === 'past') {
      T = 'Pickathon years';
      S = q.yrs.length + (q.yrs.length === 1 ? ' summer, ' + q.yrs[0] : ' summers since ' + q.yrs[0]) + '. How many have you been to?';
      B = badges(q.yrs);
    } else {
      T = (all27 ? '2027 ' : 'Pickathon ') + (q.acts.length === 5 ? 'five' : 'picks');
      S = 'What are yours?';
      B = tiles(q.acts);
    }
    var h = '<h1 class="ff-h">' + own + ' ' + T + '</h1><p class="ff-s">' + S + '</p>' + B;
    return (
      h +
      '<div class="ff-b"><button type="button" class="pk-cta pri" data-ff="mine">Make mine</button><button type="button" class="pk-cta pri sec" data-ff="tix">See 2027 tickets</button></div>' /* user_testing-56: people reached for Make mine first */
    );
  }
  /* the act's own photo from that year; no photo leaves a plain card, never a broken picture */
  function photos(el) {
    var a = app(),
      PO = (a && a.state.data && a.state.data.photoOf) || {};
    el.querySelectorAll('.ff-c:not([data-p])').forEach(function (c) {
      c.setAttribute('data-p', '1');
      var y = c.dataset.y === '2027' ? '' : c.dataset.y.slice(2),
        s = slug(c.dataset.n),
        AR = (a && a.state.data && a.state.data.artists) || {},
        own = Object.keys(AR)
          .filter(function (k) {
            return AR[k].n === c.dataset.n && AR[k].i;
          })
          .slice(0, 1)
          .map(function (k) {
            return AR[k].i;
          }),
        L = (y ? ['b-', 'n-', '-'] : [])
          .map(function (k) {
            return 'i/y' + y + k + s + '.jpg';
          })
          .concat(y ? [] : own, PO[c.dataset.n] || [], own);
/* ask for every likely file at once and keep the best that exists: one wait, not three in a row (site_qa-49) */
      var got = L.map(function () {
          return 0;
        }),
        done = false;
      function settle() {
        if (done) return;
        for (var k = 0; k < L.length; k++) {
          if (got[k] === 0) return;
          if (got[k]) return use(got[k], L[k]);
        }
      }
      function use(i, u) {
        done = true;
        var el = i;
        if (i.naturalHeight > i.naturalWidth) {
          el = document.createElement('div'); /* a tall press photo in a wide card: keep the face (the sitewide crop list is made for tall cards) */
          el.className = 'ff-im';
          el.style.backgroundImage = 'url("' + u + '")';
        }
        c.insertBefore(el, c.firstChild);
      }
      L.forEach(function (u, k) {
        var i = new Image();
        i.alt = '';
        i.onload = function () {
          got[k] = i;
          settle();
        };
        i.onerror = function () {
          got[k] = null;
          settle();
        };
        i.src = u;
      });
    });
  }
  /* on a phone the app scrolls inside its own frame, not the window */
  function top() {
    var e = document.querySelector('.pk-mine');
    window.scrollTo(0, 0);
    for (; e; e = e.parentElement) if (e.scrollTop) e.scrollTop = 0;
  }
  function leave(to) {
    var a = app(),
      q = now();
    if (to === 'mine' && q) {
      if (SHOW) SHOW = null;
      else
        try {
          localStorage.setItem('pk-pal', JSON.stringify(q)); /* this phone only: whose link it was, so the page can show the overlap */
        } catch (e) {}
    }
    document.documentElement.classList.remove('pk-friend');
    if (a) a.setState({ incoming: null });
    /* the same door every ticket button uses */
    if (to === 'tickets' && a) a.go('tickets');
    else location.hash = '#/mine';
    top();
  }
  /* the link also carries what the app's own reader doesn't know (a full bingo card, set ids); read it once, before the address changes */
  var RAW = {},
    SHOW = null; /* preview only: show this friend without a link */
  function grab() {
    var h = '';
    try {
      h = decodeURIComponent(location.hash || '');
    } catch (e) {}
    if (!/^#(top3|yrs)=/.test(h)) return;
    var bg = h.match(/&bg=([^&]+)/),
      sets = h.match(/&st=([\d.]+)/);
    RAW = { bg: bg ? bg[1].split('|') : [], sets: sets ? sets[1].split('.') : [] };
  }
  grab();
  function now() {
    var a = app();
    if (SHOW) return SHOW;
    if (!a || !a.state.incoming) return null;
    var q = read(Object.assign({}, a.state.incoming, RAW));
    return q.acts.length || q.yrs.length || q.bg.length || q.sets.length ? q : null;
  }
  function paint() {
    var a = app(),
      box = document.getElementById('pk-friend');
    if (!a || !box) {
      document.documentElement.classList.remove('pk-friend');
      return;
    }
    var q = now(),
      on = !!q,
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
    /* the phone's Back can return to a friend's link while the app is open: read it again */
    if (a && !a.state.incoming && /^#(top3|yrs)=/.test(location.hash)) {
      var h = '';
      try {
        h = decodeURIComponent(location.hash);
      } catch (e) {}
      var t = h.match(/top3=([^&]+)/),
        y = h.match(/yrs=([\d,]+)/),
        w = h.match(/who=([^&]+)/);
      SHOW = null;
      grab();
      if (t || y)
        a.setState({
          incoming: {
            top3: t
              ? t[1].split(';').map(function (x) {
                  return x.split('|');
                })
              : null,
            yrs: y ? y[1].split(',') : null,
            who: w ? w[1] : '',
          },
          stack: [{ r: 'mine' }],
        });
      top();
    }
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
  function myName() {
    try {
      return String(localStorage.getItem('pk-myname') || '')
        .trim()
        .split(/\s+/)[0]
        .slice(0, 24);
    } catch (e) {
      return '';
    }
  }
  function who() {
    var n = myName();
    return n ? '&who=' + encodeURIComponent(n) : '';
  }
  function safe(n) {
    return String(n).replace(/[|;&=]/g, ' ');
  }
  function five(L) {
    return (
      base() +
      '#top3=' +
      encodeURIComponent(
        L.slice(0, 5)
          .map(function (z) {
            return safe(z.n) + '|' + (z.kind === 'act' || z.kind === 'set' ? '2027' : z.y || '');
          })
          .join(';')
      )
    );
  }
  window.__pkFriend = {
    paint: paint,
    read: read,
    yearsLink: function (ys) {
      return base() + '#yrs=' + ys.join(',') + who();
    },
    fiveLink: function (L) {
      return five(L) + who();
    },
    bingoLink: function (names) {
      return five([{ n: names[0], y: '2027' }]) + '&bg=' + encodeURIComponent(names.map(safe).join('|')) + who();
    },
    setsLink: function (ids) {
      var z = setInfo(ids[0]);
      return five([{ n: z ? z.n : 'Pickathon', y: '2027' }]) + '&st=' + ids.join('.') + who();
    },
    show: function (q) {
      SHOW = q ? read(q) : null;
      paint();
    },
    top: top,
    showing: function () {
      return !!now();
    },
    myName: myName,
    setInfo: setInfo,
    tiles: tiles,
    rows: rows,
    badges: badges,
    photos: photos,
    esc: esc,
  };
})();
