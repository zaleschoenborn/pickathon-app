/* lineup-bingo: guess the 2027 lineup on a 3 by 3 card with a free center (Zale, Dec 25 2026). Shows in the 'bingo' stage of 0966 (off by default); saves on this phone only. No prize is named here: the prize and the rules are Zale's call. */
(function () {
  var KEY = 'pk-bingo-2027',
    LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]],
    TEST = null, /* sample: {on, lineup} */
    EDIT = -1,
    ERR = '';
  var css =
    '#pk-bingo:empty{display:none}#pk-bingo{margin:0 0 32px}#pk-bingo .bi-g,#pk-bingo form,#pk-bingo .bi-s,#pk-bingo .bi-m{max-width:460px}#pk-bingo h2{margin:0}#pk-bingo .bi-s{margin:6px 0 14px;font-size:16px;color:var(--ds-text-2)}' +
    '#pk-bingo .bi-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
    '#root#root#root#root #pk-bingo .bi-c{display:flex;align-items:center;justify-content:center;min-width:0;height:auto;aspect-ratio:1;padding:6px;border-radius:var(--ds-r-media);border:1px solid var(--ds-line);background:var(--ds-bg-raised)!important;color:var(--ds-text)!important;font:inherit;font-weight:800;font-size:16px;line-height:1.15;text-align:center;overflow-wrap:anywhere;cursor:pointer}' +
    '#root#root#root#root #pk-bingo .bi-c.e{border-style:dashed;font-size:26px;font-weight:500;color:var(--ds-text-3)!important}#root#root#root#root #pk-bingo .bi-c.f{cursor:default;border-color:var(--ds-gold);color:var(--ds-gold)!important;font-family:var(--ds-font-display)!important;font-weight:400}' +
    '#root#root#root#root #pk-bingo .bi-c.hit{background:var(--ds-gold)!important;border-color:var(--ds-gold);color:#2B2628!important}#root#root#root#root #pk-bingo .bi-c.sel{outline:2px solid var(--ds-gold);outline-offset:2px}#pk-bingo .bi-c[disabled]{cursor:default;opacity:1}' +
    '#pk-bingo form{display:flex;gap:8px;margin:14px 0 0}#pk-bingo input{flex:1;min-width:0;height:48px;padding:0 12px;border-radius:var(--ds-r-chip);border:2px solid #6A6163;background:transparent;color:var(--ds-text);font:inherit;font-size:16px}#root#root#root#root #pk-bingo form .pk-cta{flex:none;width:auto!important;margin:0}' +
    '#pk-bingo .bi-m{margin:12px 0;font-size:15px;color:var(--ds-text-2)}#pk-bingo .bi-m.er{color:var(--ds-text);font-weight:800}';
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return '&#' + c.charCodeAt(0) + ';';
    });
  }
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/&/g, 'and')
      .replace(/^the\s+/, '')
      .replace(/[^a-z0-9]/g, '');
  }
  function load() {
    if (TEST && TEST.card) return TEST.card;
    var o = null;
    try {
      o = JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch (e) {}
    var c = (o && Array.isArray(o.c) && o.c) || [],
      out = [];
    for (var i = 0; i < 9; i++) out.push(i === 4 ? '' : String(c[i] || '').slice(0, 40));
    return { c: out, lock: !!(o && o.lock) };
  }
  function save(o) {
    if (TEST && TEST.card) {
      TEST.card = o;
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
  }
  /* pure: which squares hit, and whether any row, column or diagonal is full. The center is always in. */
  function score(card, lineup) {
    var L = {};
    (lineup || []).forEach(function (n) {
      if (norm(n)) L[norm(n)] = 1;
    });
    var hit = card.map(function (n, i) {
      return i === 4 || !!L[norm(n)];
    });
    return {
      hit: hit,
      n: hit.filter(Boolean).length - 1,
      bingo: LINES.some(function (l) {
        return hit[l[0]] && hit[l[1]] && hit[l[2]];
      }),
    };
  }
  /* the real lineup, known only once the site's own data is the 2027 festival; until then nothing here can hint at it */
  function lineup() {
    if (TEST) return TEST.lineup;
    var a = window.__pkApp,
      D = (a && a.state && a.state.data) || {},
      AR = D.artists || {};
    if (+D.year !== 2027) return null;
    var L = Object.keys(AR)
      .filter(function (k) {
        return (AR[k].l || 'music') === 'music';
      })
      .map(function (k) {
        return AR[k].n;
      });
    return L.length ? L : null;
  }
  /* spelling help while typing: bands from past summers only, so it can never hint at the coming lineup */
  var KN = null;
  function known() {
    if (KN) return KN;
    var a = window.__pkApp,
      Y = (a && a.state && a.state.data && a.state.data.past && a.state.data.past.years) || [],
      S = {};
    Y.forEach(function (y) {
      if (parseInt(y.y, 10) >= 2027) return;
      (y.all || y.names || []).forEach(function (n) {
        S[n] = 1;
      });
    });
    var L = Object.keys(S).sort();
    if (L.length) KN = L;
    return L;
  }
  function on() {
    var s = window.__pkStage && window.__pkStage.stage();
    if (!TEST && s === 'lineup') return load().lock && !!lineup(); /* lineup day: a locked card shows its result above the 2027 five */
    return !!(TEST || (window.__pkStage && window.__pkStage.stage() === 'bingo'));
  }
  function html(me) {
    var o = load(),
      n = o.c.filter(Boolean).length,
      LU = o.lock ? lineup() : null,
      R = LU ? score(o.c, LU) : null;
    var h =
      '<h2 class="pw-t">' +
      (R && R.bingo ? 'Bingo!' : 'Lineup bingo') +
      '</h2><p class="bi-s">' +
      (R
        ? 'You called ' + R.n + ' of 8.'
        : o.lock
          ? 'Your card is locked. Come back when the lineup is out.'
          : 'Guess 8 bands for 2027. The lineup isn’t out yet, so it’s anyone’s call.') +
      '</p><div class="bi-g">';
    o.c.forEach(function (t, i) {
      if (i === 4) h += '<div class="bi-c f">Free</div>';
      else
        h +=
          '<button type="button" class="bi-c' +
          (t ? '' : ' e') +
          (R && R.hit[i] ? ' hit' : '') +
          (EDIT === i ? ' sel' : '') +
          '" data-bi="' +
          i +
          '"' +
          (o.lock ? ' disabled' : '') +
          ' aria-label="' +
          (t ? esc(t) + (R ? (R.hit[i] ? ', playing' : ', not playing') : o.lock ? '' : ', change') : 'Add a band, square ' + (i + 1)) +
          '">' +
          (t ? esc(t) : '+') +
          '</button>';
    });
    h += '</div>';
    if (!o.lock && EDIT >= 0)
      h +=
        '<form data-bi-f="1"><input name="b" maxlength="40" list="pk-bi-l" autocomplete="off" enterkeyhint="done" aria-label="Band name" placeholder="Band name" value="' +
        esc(o.c[EDIT]) +
        '"><button type="submit" class="pk-cta pri">Add</button></form><datalist id="pk-bi-l">' +
        known()
          .map(function (n) {
            return '<option value="' + esc(n) + '">';
          })
          .join('') +
        '</datalist>';
    if (ERR) h += '<p class="bi-m er" role="alert">' + esc(ERR) + '</p>';
    else if (!o.lock)
      h += '<p class="bi-m">' + (n < 8 ? 8 - n + (n === 7 ? ' square' : ' squares') + ' to go.' + (me ? '' : ' Saved on this phone.') : 'Card full. Once it’s locked, it can’t change.') + '</p>';
    if (o.lock) h += '<button type="button" class="pk-cta pri" data-bi="share">Share my card</button>';
    if (!o.lock && n === 8 && EDIT < 0)
      h += me
        ? '<button type="button" class="pk-cta pri" data-bi="lock">Lock my card</button>'
        : '<button type="button" class="pk-cta pri" data-ac="in">Sign in to lock it</button>';
    if (!o.lock && n === 8 && EDIT < 0) h += '<button type="button" class="pk-cta pri sec" data-bi="share">Share my card</button>'; /* user_testing-56: a full card can be shared before it is locked */
    return h;
  }
  var ME = false;
  function paint(me) {
    if (me !== undefined) ME = !!me;
    var box = document.getElementById('pk-bingo');
    if (!box) return;
    var h = on() ? html(ME) : '';
    if (box.__h === h && (!h || box.firstChild)) return;
    box.__h = h;
    box.innerHTML = h;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#pk-bingo [data-bi]');
    if (!b) return;
    var o = load();
    if (b.dataset.bi === 'share') {
      if (window.__pkStage) window.__pkStage.share('bingo');
      return;
    }
    if (o.lock) return;
    ERR = '';
    if (b.dataset.bi === 'lock') {
      if (!ME || o.c.filter(Boolean).length !== 8) return;
      o.lock = true;
      save(o);
      paint();
      return;
    }
    EDIT = +b.dataset.bi;
    paint();
    var f = document.querySelector('#pk-bingo input');
    if (f) f.focus();
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('#pk-bingo form');
    if (!f) return;
    e.preventDefault();
    var o = load(),
      v = f.elements.b.value.replace(/\s+/g, ' ').trim();
    if (o.lock || EDIT < 0) return;
    if (v && !norm(v)) return;
    if (
      v &&
      o.c.some(function (t, i) {
        return i !== EDIT && t && norm(t) === norm(v);
      })
    ) {
      ERR = 'That band is already on your card.';
      paint();
      return;
    }
    ERR = '';
    o.c[EDIT] = v;
    save(o);
    EDIT = -1;
    paint();
  });
  var st = document.createElement('style');
  st.id = 'pk-bingo-css';
  st.textContent = css;
  document.head.appendChild(st);
  window.__pkBingo = {
    paint: paint,
    score: score,
    /* test only: turn it on, and pass a made-up lineup to see the reveal */
    test: function (lineup, card, off) {
      TEST = off ? null : { lineup: lineup || null, card: card || null };
      EDIT = -1;
      ERR = '';
      paint();
    },
    card: load,
    lineup: lineup,
    norm: norm,
  };
})();
