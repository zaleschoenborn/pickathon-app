/* lineup-bingo: guess the 2027 lineup on a 3 by 3 card with a free center (Zale, Dec 25 2026). Anyone can play and share with no sign-up; entering the card asks for an email, so we know who played and can send the score. A card can change until the lineup is out. Shows in the 'bingo' stage of 0966. Test only: the card and the email stay on this phone. No prize is named here: the prize and the rules are Zale's call. */
(function () {
  var KEY = 'pk-bingo-2027',
    LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]],
    TEST = null, /* sample: {on, lineup} */
    EDIT = -1,
    ERR = '';
  /* the page's own look: a photo behind the title and the board; on a computer the words and the ticket line sit left, the board right */
  var R4 = '#root#root#root#root :is(#pk-bingo,#pk-friend) ';
  var css =
    '#pk-bingo:empty{display:none}#pk-bingo{position:relative;margin:0 0 32px}#pk-friend{position:relative}:is(#pk-bingo,#pk-friend) .bi-ph{position:absolute;z-index:0;left:-16px;right:-16px;top:-64px;height:420px;background:center 30%/cover no-repeat;pointer-events:none}:is(#pk-bingo,#pk-friend) .bi-ph:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(43,38,40,.35),rgba(43,38,40,.6) 24%,rgba(43,38,40,.72) 45%,var(--ds-bg) 96%)}' +
    ':is(#pk-bingo,#pk-friend) .bi-in{position:relative;z-index:1;display:grid;gap:14px;padding-top:52px}:is(#pk-bingo,#pk-friend) .bi-g,:is(#pk-bingo,#pk-friend) .bi-a,:is(#pk-bingo,#pk-friend) .bi-tk{width:100%;max-width:520px;box-sizing:border-box}' +
    R4 + '.bi-h{margin:0;color:var(--ds-text);text-transform:uppercase;font-family:var(--ds-font-display)!important;font-weight:400;font-size:38px;line-height:1.05;letter-spacing:.02em;text-shadow:0 2px 14px rgba(20,17,15,.8)}:is(#pk-bingo,#pk-friend) .bi-s{margin:6px 0 0;font-size:17px;line-height:1.35;color:var(--ds-text);text-shadow:0 1px 8px rgba(20,17,15,.9)}' +
    ':is(#pk-bingo,#pk-friend) .bi-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
    R4 + '.bi-c{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;min-width:0;height:auto;aspect-ratio:1;margin:0;padding:8px;border-radius:var(--ds-r-media);border:0;background:var(--ds-class-spare)!important;color:var(--ds-text)!important;font:inherit;font-weight:800;font-size:16px;line-height:1.12;letter-spacing:0;text-transform:none;text-align:center;overflow-wrap:anywhere;cursor:pointer}' +
    R4 + '.bi-c.p{align-items:flex-end;padding-bottom:10px}:is(#pk-bingo,#pk-friend) .bi-c i{position:absolute;inset:0;background-size:cover}:is(#pk-bingo,#pk-friend) .bi-c i:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(20,17,15,.92))}:is(#pk-bingo,#pk-friend) .bi-c span{position:relative}' +
    R4 + '.bi-c.e{background:rgba(31,27,28,.86)!important;border:2px dashed var(--ds-line-strong);font-size:28px;font-weight:500;color:var(--ds-text-2)!important}' +
    R4 + '.bi-c.f{flex-direction:column;gap:2px;cursor:default;background:var(--ds-gold)!important;color:var(--ds-text-on-gold)!important;font-family:var(--ds-font-display)!important;font-weight:400;text-transform:uppercase}:is(#pk-bingo,#pk-friend) .bi-c.f img{display:block;width:62%;height:auto}' +
    R4 + '.bi-c.hit{box-shadow:inset 0 0 0 4px var(--ds-gold)}:is(#pk-bingo,#pk-friend) .bi-c.hit i{inset:4px;border-radius:calc(var(--ds-r-media) - 4px);overflow:hidden}:is(#pk-bingo,#pk-friend) .bi-c.miss i{filter:grayscale(1) brightness(.6)}' + R4 + '.bi-c.miss{color:var(--ds-text-2)!important}' +
    R4 + '.bi-c.sel{outline:3px solid var(--ds-gold);outline-offset:2px}:is(#pk-bingo,#pk-friend) .bi-c[disabled]{cursor:default;opacity:1}' +
    ':is(#pk-bingo,#pk-friend) form{display:grid;gap:10px;margin:0}:is(#pk-bingo,#pk-friend) .bi-r{display:flex;gap:8px}:is(#pk-bingo,#pk-friend) label{display:grid;gap:4px;font-size:15px;font-weight:700;color:var(--ds-text)}:is(#pk-bingo,#pk-friend) input:not([type=checkbox]){flex:1;width:100%;min-width:0;height:52px;box-sizing:border-box;padding:0 14px;border-radius:var(--ds-r-chip);border:2px solid var(--ds-line-strong);background:var(--ds-bg-deep);color:var(--ds-text);font:inherit;font-size:17px}:is(#pk-bingo,#pk-friend) label.bi-ck{display:flex;gap:10px;align-items:flex-start;font-weight:400;line-height:1.4}:is(#pk-bingo,#pk-friend) .bi-ck input{flex:none;width:24px;height:24px;margin:0;accent-color:var(--ds-gold)}' +
    ':is(#pk-bingo,#pk-friend) .bi-id{display:flex;flex-wrap:wrap;gap:8px}' + R4 + '.bi-id button{width:auto;min-height:44px;margin:0;padding:0 14px;border-radius:var(--ds-r-chip);border:1px solid var(--ds-line-strong);background:var(--ds-bg-deep);color:var(--ds-text);font:inherit;font-size:15px;font-weight:700;letter-spacing:0;text-transform:none;cursor:pointer}' +
    R4 + '.bi-b{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin:0;padding:0 24px;border-radius:999px;border:2px solid var(--ds-gold);background:var(--ds-gold);color:var(--ds-text-on-gold);box-shadow:none;font:inherit;font-size:16px;font-weight:800;letter-spacing:0;text-transform:none;cursor:pointer}' + R4 + '.bi-l{width:auto;min-height:44px;margin:0;padding:0;border:0;background:transparent;color:var(--ds-text);font:inherit;font-size:16px;font-weight:800;letter-spacing:0;text-transform:none;cursor:pointer}' + R4 + '.bi-r .bi-b{flex:none;width:auto}' + R4 + '.bi-b.o{border-color:var(--ds-cream-edge);background:transparent;color:var(--ds-text)}' +
    ':is(#pk-bingo,#pk-friend) .bi-a{display:grid;gap:10px}:is(#pk-bingo,#pk-friend) .bi-m{margin:0;font-size:15px;line-height:1.4;color:var(--ds-text-2)}:is(#pk-bingo,#pk-friend) .bi-m.er{color:var(--ds-text);font-weight:800}:is(#pk-bingo,#pk-friend) .bi-m b{color:var(--ds-text)}' +
    ':is(#pk-bingo,#pk-friend) .bi-tk{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:16px;border-radius:var(--ds-r-box);background:var(--ds-bg-deep);border:1px solid var(--ds-line)}:is(#pk-bingo,#pk-friend) .bi-tk b{font-size:17px;line-height:1.25;color:var(--ds-text)}:is(#pk-bingo,#pk-friend) .bi-tk p{margin:0;font-size:15px;line-height:1.35;color:var(--ds-text-2)}' + R4 + '.bi-tk .bi-b{grid-column:2;grid-row:1/3;width:auto;min-height:44px;padding:0 16px;font-size:15px}' +
    '@media (min-width:601px) and (max-width:1199px){:is(#pk-bingo,#pk-friend) .bi-ph{left:calc(50% - 50vw);right:calc(50% - 50vw)}}' +
    '@media (min-width:1200px){:is(#pk-bingo,#pk-friend) .bi-ph{left:calc(50% - 50vw);right:calc(50% - 50vw);top:-160px;height:760px}:is(#pk-bingo,#pk-friend) .bi-ph:after{background:linear-gradient(90deg,rgba(43,38,40,.92),rgba(43,38,40,.35) 60%,rgba(43,38,40,.6)),linear-gradient(transparent 55%,var(--ds-bg))}:is(#pk-bingo,#pk-friend) .bi-in{grid-template-columns:minmax(0,5fr) minmax(0,6fr);grid-template-rows:auto auto auto 1fr;column-gap:64px;row-gap:22px;padding-top:0}:is(#pk-bingo,#pk-friend) .bi-g{grid-column:2;grid-row:1/5;max-width:600px;justify-self:end;gap:12px}:is(#pk-bingo,#pk-friend) .bi-t,:is(#pk-bingo,#pk-friend) .bi-a,:is(#pk-bingo,#pk-friend) .bi-tk{grid-column:1}:is(#pk-bingo,#pk-friend) .bi-a{max-width:460px}:is(#pk-bingo,#pk-friend) .bi-tk{max-width:460px;align-self:start}' + R4 + '.bi-h{font-size:56px}:is(#pk-bingo,#pk-friend) .bi-s{font-size:20px;max-width:440px}' + R4 + '.bi-c{font-size:20px}}';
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
    return { c: out, lock: !!(o && o.lock), chg: !!(o && o.lock && o.chg && !lineup()), em: String((o && o.em) || '').slice(0, 80), news: !!(o && o.news), at: (o && o.at) || '' };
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
  function next(o, from) {
    for (var k = 0; k < 9; k++) {
      var i = (from + k) % 9;
      if (i !== 4 && !o.c[i]) return i;
    }
    return -1;
  }
  /* what to tap while typing: names that match, or a few ideas when the box is empty */
  var IDEAS = ['Khruangbin', 'Big Thief', 'Geese', 'Tyler Childers', 'Mdou Moctar', 'Black Pumas', 'Kevin Morby', 'Courtney Barnett', 'Billy Strings', 'Leon Bridges', 'Ty Segall', 'Fruit Bats', 'Feist', 'Alela Diane'];
  function ideas(v, o) {
    var q = norm(v),
      used = o.c.map(norm),
      free = function (n) {
        return used.indexOf(norm(n)) < 0;
      };
    if (!q) return IDEAS.filter(free).slice(0, 5);
    var A = [],
      B2 = [];
    known()
      .filter(free)
      .forEach(function (n) {
        var k = norm(n).indexOf(q);
        if (k === 0) A.push(n);
        else if (k > 0 && q.length > 2) B2.push(n);
      });
    return A.concat(B2).slice(0, 5);
  }
  function chips(v, o) {
    return ideas(v, o)
      .map(function (n) {
        return '<button type="button" data-bi-n="' + esc(n) + '">' + esc(n) + '</button>';
      })
      .join('');
  }
  function saved(k) {
    try {
      return localStorage.getItem(k) || '';
    } catch (e) {
      return '';
    }
  }
  /* the nine squares: a photo when the band has played here, plum when it hasn't; used here and on a friend's page (0962) */
  function cover(out) {
    var big = window.innerWidth > 899;
    return '<div class="bi-ph" style="background-image:url(' + (out ? (big ? 'i/318.jpg' : 'm/hero-paddock-2025-lanterns.jpg') : big ? 'i/r3-home-hero.jpg' : 'm/hero-paddock-2024-crowd.jpg') + ')"></div>';
  }
  function board(c, q) {
    var P = window.__pkBingoPicture,
      R = q.R,
      h = '<div class="bi-g">';
    c.forEach(function (t, i) {
      if (i === 4) {
        h += '<div class="bi-c f"><img src="logo27-bat-only.png" alt="">You</div>';
        return;
      }
      var p = t && P ? P.photo(t) : null,
        hit = R && R.hit[i],
        tag = q.view ? 'div' : 'button';
      h +=
        '<' + tag + ' class="bi-c' +
        (t ? '' : ' e') +
        (p ? ' p' : '') +
        (R ? (hit ? ' hit' : ' miss') : '') +
        (q.edit === i ? ' sel' : '') +
        '"' +
        (q.view ? '' : ' type="button" data-bi="' + i + '"' + (q.lock ? ' disabled' : '') + ' aria-label="' + (t ? esc(t) + (R ? (hit ? ', playing' : ', not playing') : q.lock ? '' : ', change') : 'Add a band, square ' + (i + 1)) + '"') +
        '>' +
        (p ? '<i style="background-image:url(' + p.src + ');background-position:' + p.x + '% 20%"></i>' : '') +
        '<span>' +
        (t ? esc(t) : '+') +
        '</span></' + tag + '>';
    });
    return h + '</div>';
  }
  function html(me) {
    var o = load(),
      n = o.c.filter(Boolean).length,
      LU = o.lock ? lineup() : null,
      R = LU ? score(o.c, LU) : null;
    var h =
      cover(!!R) +
      '<div class="bi-in"><div class="bi-t"><div class="bi-h" role="heading" aria-level="2">' +
      (R ? (R.bingo ? 'Bingo!' : 'You called ' + R.n + ' of 8') : o.lock && !o.chg ? 'You’re in' : 'Lineup bingo') +
      '</div><p class="bi-s">' +
      (R
        ? R.bingo
          ? 'Three in a row. You called ' + R.n + ' of 8.'
          : 'The lineup is out. The gold squares are yours.'
        : o.lock && !o.chg
          ? 'Your card is entered. Now see who else can call it.'
          : 'Guess 8 bands for 2027 before the lineup is out.') +
      '</p></div>' +
      board(o.c, { lock: o.lock && !o.chg, R: R, edit: EDIT });
    h += '<div class="bi-a">';
    var er = ERR ? '<p class="bi-m er" role="alert">' + esc(ERR) + '</p>' : '';
    var share = '<button type="button" class="bi-b' + (o.lock ? '' : ' o') + '" data-bi="share">Share my card</button>';
    if (o.lock && !o.chg)
      h +=
        share +
        (R
          ? ''
          : '<p class="bi-m">' +
            (o.em ? 'We’ll email <b>' + esc(o.em) + '</b> your score when the lineup is out. ' : '') +
            '<button type="button" class="bi-l" data-bi="change">Change my card →</button></p>');
    else if (EDIT >= 0)
      h +=
        '<form data-bi-f="band"><div class="bi-r"><input name="b" maxlength="40" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" aria-label="Band name" placeholder="Any band you like" value="' +
        esc(o.c[EDIT]) +
        '"><button type="submit" class="bi-b">Add</button></div><div class="bi-id" aria-label="Ideas">' +
        chips(o.c[EDIT], o) +
        '</div></form>' +
        er;
    else if (n < 8)
      h += '<button type="button" class="bi-b" data-bi="add">' + (n ? 'Add another band' : 'Pick my first band') + '</button><p class="bi-m">' + (n ? 8 - n + (n === 7 ? ' square' : ' squares') + ' to go. ' : '') + 'No sign-up to play.</p>';
    else if (MAIL)
      h +=
        '<form data-bi-f="mail" novalidate><label>Email<input type="email" name="e" autocomplete="email" inputmode="email" value="' +
        esc(DRAFT.e || '') +
        '"></label><label>First name<input name="f" maxlength="24" autocomplete="given-name" value="' +
        esc(DRAFT.f || saved('pk-myname')) +
        '"></label><label class="bi-ck"><input type="checkbox" name="news"' +
        (DRAFT.n ? ' checked' : '') +
        '><span>Send me Pickathon news and ticket dates</span></label>' +
        er +
        '<button type="submit" class="bi-b">Enter my card</button><p class="bi-m">One card a person. Change it any time until the lineup is out. Test only: nothing is sent yet.</p></form>';
    else if (o.lock) h += '<button type="button" class="bi-b" data-bi="done">Save my changes</button><p class="bi-m">Tap a square to change it.</p>';
    else h += '<button type="button" class="bi-b" data-bi="lock">Enter my card</button>' + share + '<p class="bi-m">Enter it and we’ll score it for you when the lineup is out.</p>';
    h += '</div>';
    if (!TIX && EDIT < 0 && !MAIL && !(o.lock && o.chg))
      h +=
        '<div class="bi-tk"><b>' +
        (R ? 'Now come see them' : 'Early Bird passes') +
        '</b><p>' +
        (R ? 'August 5 to 8, 2027, on the farm.' : o.lock && !o.chg ? 'Sure of your picks? Get in before the names are out.' : 'On sale before the lineup is out. Camping included.') +
        '</p><button type="button" class="bi-b o" data-bi="tix">Get tickets</button></div>';
    return h + '</div>';
  }
  var MAIL = false,
    DRAFT = {},
    TIX = false;
  var ME = false;
  function paint(me, tix) {
    if (me !== undefined) ME = !!me;
    if (tix !== undefined) TIX = !!tix; /* someone with tickets is never sold one here */
    var box = document.getElementById('pk-bingo');
    if (!box) return;
    var h = on() ? html(ME) : '';
    if (box.__h === h && (!h || box.firstChild)) return;
    box.__h = h;
    box.innerHTML = h;
  }
  function field(name) {
    var f = document.querySelector('#pk-bingo [name=' + name + ']');
    if (f) f.focus({ preventScroll: true });
    if (f && f.form) f.form.scrollIntoView({ block: 'nearest' });
  }
  function put(v) {
    var o = load();
    v = String(v || '').replace(/\s+/g, ' ').trim();
    if ((o.lock && !o.chg) || EDIT < 0 || (v && !norm(v))) return;
    ERR = v && o.c.some(function (t, i) {
      return i !== EDIT && t && norm(t) === norm(v);
    }) ? 'That band is already on your card.' : '';
    if (!ERR) {
      var was = EDIT;
      o.c[EDIT] = v;
      save(o);
      EDIT = v ? next(o, was) : -1; /* straight on to the next empty square, so eight bands take eight taps */
    }
    paint();
    if (EDIT >= 0) field('b');
  }
  function lock(em, news) {
    var o = load();
    o.lock = true;
    o.chg = false;
    o.em = em || '';
    o.news = !!news;
    o.at = new Date().toISOString();
    save(o);
    MAIL = false;
    paint();
    window.__pkFriend.top();
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('#pk-bingo [data-bi-n]');
    if (c) return put(c.dataset.biN);
    var b = e.target.closest && e.target.closest('#pk-bingo [data-bi]');
    if (!b) return;
    var o = load(),
      k = b.dataset.bi;
    if (k === 'share') return window.__pkStage && window.__pkStage.share('bingo');
    if (k === 'tix') return window.__pkApp && window.__pkApp.go('tickets');
    if (k === 'change' && o.lock && !lineup()) {
      o.chg = true;
      save(o);
      paint();
      return window.__pkFriend.top();
    }
    if (o.lock && !o.chg) return;
    ERR = '';
    if (k === 'done') return o.c.filter(Boolean).length === 8 && lock(o.em, o.news);
    if (k === 'lock') {
      if (o.c.filter(Boolean).length !== 8) return;
      if (ME) return lock('', false); /* signed in: we already know who it is */
      MAIL = true;
      paint();
      return field('e');
    }
    MAIL = false;
    EDIT = k === 'add' ? next(o, 0) : +k;
    paint();
    field('b');
  });
  document.addEventListener('input', function (e) {
    var f = e.target.closest && e.target.closest('#pk-bingo form');
    if (!f) return;
    if (f.dataset.biF === 'band') f.querySelector('.bi-id').innerHTML = chips(e.target.value, load());
    else DRAFT = { e: f.elements.e.value, f: f.elements.f.value, n: f.elements.news.checked };
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('#pk-bingo form');
    if (!f) return;
    e.preventDefault();
    if (f.dataset.biF === 'band') return put(f.elements.b.value);
    var em = f.elements.e.value.trim(),
      fn = f.elements.f.value.trim();
    DRAFT = { e: em, f: fn, n: f.elements.news.checked };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em)) {
      ERR = 'That doesn’t look like a full email address.';
      paint();
      return field('e');
    }
    ERR = '';
    try {
      localStorage.setItem('pk-myname', fn);
    } catch (x) {}
    lock(em, f.elements.news.checked);
  });
  var st = document.createElement('style');
  st.id = 'pk-bingo-css';
  st.textContent = css;
  document.head.appendChild(st);
  window.__pkBingo = {
    paint: paint,
    score: score,
    board: board,
    cover: cover,
    /* a card opened from its own link, on another phone or out of Instagram's browser */
    mine: function (c) {
      save({ c: c, lock: false });
      paint();
    },
    empty: function () {
      return !load().c.some(Boolean);
    },
    /* test only: turn it on, and pass a made-up lineup to see the reveal */
    test: function (lineup, card, off) {
      TEST = off ? null : { lineup: lineup || null, card: card || null };
      EDIT = -1;
      ERR = '';
      MAIL = false;
      paint();
    },
    card: load,
    lineup: lineup,
    norm: norm,
  };
})();
