/* lineup-bingo: guess the 2027 lineup on a 3 by 3 card with a free center (Zale, Dec 25 2026). Anyone can play and share with no sign-up; entering the card asks for an email, so we know who played and can send the score. A card can change until the lineup is out. Shows in the 'bingo' stage of 0966. The card stays on this device; 0965 sends an entered one once that is switched on. No prize is named here: the prize and the rules are Zale's call. */
(function () {
  var KEY = 'pk-bingo-2027',
    LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]],
    TEST = null, /* sample: {on, lineup} */
    EDIT = -1,
    ERR = '';
  /* the page's own look: a photo behind the title and the board; on a computer the words and the ticket line sit left, the board right */
  var LOOK = window.__pkBingoPicture; /* its colors, so the page and the picture can't drift apart */
  var R4 = '#root#root#root#root :is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) ';
  var css =
    '#pk-bingo:empty{display:none}#pk-bingo{position:relative;margin:0 0 32px}#pk-friend,#pk-lead{position:relative}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-ph{position:absolute;z-index:0;left:-16px;right:-16px;top:-64px;height:420px;background:center 30%/cover no-repeat;pointer-events:none}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-ph:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(43,38,40,.12),rgba(43,38,40,.38) 24%,rgba(43,38,40,.66) 45%,var(--ds-bg) 96%)}' +
    '#pk-bingo .gone{min-height:340px;align-content:start}@media (min-width:1200px){#pk-bingo .gone{min-height:600px}}' + /* the photo is taller than two lines of words */
    ':is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-in{position:relative;z-index:1;display:grid;gap:14px;padding-top:52px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-g,:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-a,:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-tk{width:100%;max-width:520px;box-sizing:border-box}' +
    R4 + '.bi-h{margin:0;color:var(--ds-text);text-transform:uppercase;font-family:var(--ds-font-display)!important;font-weight:400;font-size:38px;line-height:1.05;letter-spacing:.02em;text-shadow:0 2px 14px rgba(20,17,15,.8)}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-s{margin:6px 0 0;font-size:17px;line-height:1.35;color:var(--ds-text);text-shadow:0 1px 8px rgba(20,17,15,.9)}' +
    ':is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
    R4 + '.bi-c{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;min-width:0;height:auto;aspect-ratio:1;margin:0;padding:4px 3px;border-radius:var(--ds-r-media);border:0;container-type:inline-size;background:var(--ds-text)!important;color:' + LOOK.plum + '!important;font:inherit;font-weight:800;font-size:16px;line-height:1.12;letter-spacing:0;text-transform:uppercase;text-align:center;overflow-wrap:anywhere;cursor:pointer}' +
    R4 + '.bi-c.po,' + R4 + '.bi-c.po span{font-family:var(--ds-font-display)!important;font-weight:400}' +
    R4 + '.bi-c.f span{display:block;max-width:100%;overflow:hidden;font-family:var(--ds-font-display)!important;font-size:14px;line-height:1.1;white-space:nowrap}' + R4 + '.bi-c.f span.ln{font-family:inherit!important;font-weight:800;font-size:14px;letter-spacing:-.03em;text-transform:none}' + R4 + '.bi-c.e{background:rgba(31,27,28,.86)!important;border:2px dashed var(--ds-line-strong);font-size:28px;font-weight:500;color:var(--ds-text-2)!important}' +
    R4 + '.bi-c.f{flex-direction:column;gap:2px;cursor:default;background:var(--ds-gold)!important;color:' + LOOK.plum + '!important;font-family:var(--ds-font-display)!important;font-weight:400;text-transform:uppercase}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-c.f img{display:block;width:62%;height:auto}' +
    R4 + '.bi-c.hit{background:var(--ds-gold)!important}' +
    R4 + '.bi-c.miss{background:' + LOOK.wrong[0] + '!important;color:' + LOOK.wrong[1] + '!important}' +
    R4 + '.bi-c.sel{outline:3px solid var(--ds-gold);outline-offset:2px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-c[disabled]{cursor:default;opacity:1}' +
    ':is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) form{display:grid;gap:10px;margin:0}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-r{display:flex;gap:8px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) label{display:grid;gap:4px;font-size:15px;font-weight:700;color:var(--ds-text)}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) input:not([type=checkbox]){flex:1;width:100%;min-width:0;height:52px;box-sizing:border-box;padding:0 14px;border-radius:var(--ds-r-chip);border:2px solid var(--ds-line-strong);background:var(--ds-bg-deep);color:var(--ds-text);font:inherit;font-size:17px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) label.bi-ck{display:flex;gap:10px;align-items:flex-start;min-height:44px;padding-top:8px;box-sizing:border-box;font-weight:400;line-height:1.4}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-ck input{flex:none;width:24px;height:24px;margin:0;accent-color:var(--ds-gold)}' +
    ':is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-who{grid-template-columns:repeat(2,minmax(0,1fr))}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-ru{font-size:15px;line-height:1.45;color:var(--ds-text-2)}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-ru summary{display:flex;align-items:center;min-height:44px;font-weight:800;color:var(--ds-text);cursor:pointer}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-ru p{margin:0;font-size:15px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-id{display:flex;flex-wrap:wrap;gap:8px}' + R4 + '.bi-id button{width:auto;min-height:44px;margin:0;padding:0 14px;border-radius:var(--ds-r-chip);border:1px solid var(--ds-line-strong);background:var(--ds-bg-deep);color:var(--ds-text);font:inherit;font-size:15px;font-weight:700;letter-spacing:0;text-transform:none;cursor:pointer}' +
    R4 + '.bi-b{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin:0;padding:0 24px;border-radius:999px;border:2px solid var(--ds-gold);background:var(--ds-gold);color:var(--ds-text-on-gold);box-shadow:none;font:inherit;font-size:16px;font-weight:800;letter-spacing:0;text-transform:none;cursor:pointer}' + R4 + '.bi-l{width:auto;min-height:44px;margin:0;padding:0;border:0;background:transparent;color:var(--ds-text);font:inherit;font-size:16px;font-weight:800;letter-spacing:0;text-transform:none;cursor:pointer}' + R4 + '.bi-r .bi-b{flex:none;width:auto}' + R4 + '.bi-b.o{border-color:var(--ds-cream-edge);background:transparent;color:var(--ds-text)}' +
    ':is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-a{display:grid;gap:10px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-m{margin:0;font-size:15px;line-height:1.4;color:var(--ds-text-2)}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-m.er{color:var(--ds-text);font-weight:800}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-m b{color:var(--ds-text)}' +
    ':is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-tk{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:16px;border-radius:var(--ds-r-box);background:var(--ds-bg-deep);border:1px solid var(--ds-line)}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-tk b{font-size:17px;line-height:1.25;color:var(--ds-text)}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-tk p{margin:0;font-size:15px;line-height:1.35;color:var(--ds-text-2)}' + R4 + '.bi-tk .bi-b{grid-column:2;grid-row:1/3;width:auto;min-height:44px;padding:0 16px;font-size:15px}' +
    '@media (min-width:601px) and (max-width:1199px){:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-ph{left:calc(50% - 50vw);right:calc(50% - 50vw)}}' +
    '@media (min-width:1200px){:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-ph{left:calc(50% - 50vw);right:calc(50% - 50vw);top:-160px;height:760px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-ph:after{background:linear-gradient(90deg,rgba(43,38,40,.92),rgba(43,38,40,.35) 60%,rgba(43,38,40,.6)),linear-gradient(transparent 55%,var(--ds-bg))}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-in{grid-template-columns:minmax(0,5fr) minmax(0,6fr);grid-template-rows:auto auto auto 1fr;column-gap:64px;row-gap:22px;padding-top:0}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-g{grid-column:2;grid-row:1/5;max-width:600px;justify-self:end;gap:12px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-t,:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-a,:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-tk{grid-column:1}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-a{max-width:460px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-tk{max-width:460px;align-self:start}' + R4 + '.bi-h{font-size:56px}:is(#pk-bingo,#pk-friend,#pk-lead,#pk-pal) .bi-s{font-size:20px;max-width:440px}' + R4 + '.bi-c.f span{font-size:20px}}';
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return '&#' + c.charCodeAt(0) + ';';
    });
  }
  /* a name down to its letters, in any alphabet: no accents, no "the", no "and" or "&" */
  function norm(s) {
    return words(s).join('');
  }
  function words(s) {
    var L = String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f'’.]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .split(' ')
      .filter(Boolean);
    var K = L.filter(function (w, i) {
      return w !== 'and' && !(w === 'the' && i === 0);
    });
    return K.length ? K : L;
  }
  /* people type these: a letter or two wrong still counts, more only in a longer name, never in a very short one */
  function same(a, b) {
    var A = words(a),
      Z = words(b);
    a = A.join('');
    b = Z.join('');
    if (!a || !b) return false;
    if (a === b) return true;
    /* the start of a long name is enough: King Gizzard */
    if (A.length > 1 && Z.length > A.length + 1 && b.indexOf(a) === 0) return true;
    var n = Math.min(a.length, b.length),
      most = n < 6 ? 0 : n < 10 ? 1 : 2;
    if (Math.abs(a.length - b.length) > most) return false;
    var row = [];
    for (var j = 0; j <= b.length; j++) row[j] = j;
    for (var i = 1; i <= a.length; i++) {
      var prev = row[0];
      row[0] = i;
      for (j = 1; j <= b.length; j++) {
        var was = row[j];
        row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = was;
      }
    }
    return row[b.length] <= most;
  }
  /* the sale's name comes from the ticket settings (0130), so it is never out of date */
  function passes() {
    var T = {};
    try {
      T = window.pkTix() || {};
    } catch (e) {}
    return T.cur ? T.cur.name + ' passes are on sale' : 'See 2027 passes';
  }
  /* entering waits until the ticket system can store a card (platform-31); until then the card is simply played, shared and scored on this phone. The preview shows the whole thing. */
  function entry() {
    return !!(window.__pkMode && window.__pkMode.bingoEntry);
  }
  function prize() {
    return !!(window.__pkMode && window.__pkMode.bingoPrize);
  }
  function first(v) {
    return String(v || '').replace(/[^\p{L}\p{N} .'’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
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
    return { c: out, wt: first(o && o.wt), lock: !!(o && o.lock), chg: !!(o && o.lock && o.chg && !lineup()), em: String((o && o.em) || '').slice(0, 80), news: !!(o && o.news), tk: (o && o.tk) || '', at: (o && o.at) || '' };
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
    var hit = card.map(function (n, i) {
      return (
        i === 4 ||
        (lineup || []).some(function (m) {
          return same(n, m);
        })
      );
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
  /* the nine squares, one scheme for all: cream with plum letters, gold for YOU and for a right guess; used here and on a friend's page (0962) */
  /* which photo sits behind the title, phone then computer: the crowd, the Paddock lanterns on lineup day, the Courtyard for the weekend */
  var PHOTO = {
    crowd: ['m/hero-paddock-2024-crowd.jpg', 'i/r3-home-hero.jpg'],
    lanterns: ['m/hero-paddock-2025-lanterns.jpg', 'i/318.jpg'],
    courtyard: ['m/hero-courtyard-2026-lotus.jpg', 'i/hr07-courtyard-farm-2026.jpg'],
  };
  function cover(k) {
    return '<div class="bi-ph" style="background-image:url(' + PHOTO[k][window.innerWidth > 899 ? 1 : 0] + ')"></div>';
  }
  /* letters as large as the longest word allows, from the poster letters' own widths (hundredths of the type size, A to Z then 0 to 9), so a name fills its square and never breaks */
  var WIDE = '70 60 67 62 58 57 69 67 31 54 65 61 73 63 70 61 72 60 57 60 69 53 77 70 51 66 70 28 57 54 62 59 61 53 47 58'.split(' ').map(Number);
  function size(t, poster) {
    var L = t.toUpperCase().split(' '),
      wide = Math.max.apply(
        null,
        L.map(function (w) {
          return w.split('').reduce(function (n, ch) {
            var i = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.indexOf(ch);
            return n + (poster ? (i < 0 ? 40 : WIDE[i]) : 72);
          }, 0);
        })
      );
    return Math.min(21, 9500 / Math.max(wide, 1), 84 / (L.length * 1.12)).toFixed(1);
  }
  function board(c, q) {
    var P = window.__pkBingoPicture,
      R = q.R,
      h = '<div class="bi-g">';
    c.forEach(function (t, i) {
      if (i === 4) {
        h +=
          '<div class="bi-c f"><img src="logo27-bat-only.png" alt="">' +
          (q.me || q.wt ? [q.me, q.wt].filter(Boolean).map(function (t, k) { return '<span' + (t.length > 7 ? ' class="ln"' : '') + '>' + (k ? '+ ' : '') + esc(t) + '</span>'; }).join('') : 'You') +
          '</div>';
        return;
      }
      var hit = R && R.hit[i],
        tag = q.view ? 'div' : 'button',
        po = t && P && P.plain(t);
      h +=
        '<' + tag + ' class="bi-c' +
        (t ? (po ? ' po' : '') : ' e') +
        (R ? (hit ? ' hit' : ' miss') : '') +
        (q.edit === i ? ' sel' : '') +
        '"' +
        (q.view ? '' : ' type="button" data-bi="' + i + '"' + (q.lock ? ' disabled' : '') + ' aria-label="' + (t ? esc(t) + (R ? (hit ? ', playing' : ', not playing') : q.lock ? '' : ', change') : 'Add a band, square ' + (i + 1)) + '"') +
        '>' +
        '<span' + (t ? ' style="font-size:' + size(t, po) + 'cqw"' : '') + '>' +
        (t ? esc(t) : '+') +
        '</span></' + tag + '>';
    });
    return h + '</div>';
  }
  /* two first names for the center square: the prize is two passes, so the second is who they'd bring. Both optional. */
  function names(o) {
    return (
      '<form data-bi-f="who" class="bi-who"><label>Your first name<input name="m" maxlength="12" autocomplete="given-name" placeholder="Optional" value="' +
      esc(first(saved('pk-myname'))) +
      '"></label><label>' + (prize() ? 'If I win, I’m bringing' : 'Playing with') + '<input name="w" maxlength="12" autocomplete="off" placeholder="A friend’s name" value="' +
      esc(o.wt || '') +
      '"></label></form>'
    );
  }
  /* DRAFT, not legal wording until Pickathon's lawyer has read it; dates and the sponsor's address are still to come */
  var RULES =
    '<details class="bi-ru"><summary>The rules, draft 1</summary><p>No purchase necessary to enter or win. A ticket doesn’t improve your chances. One free entry a person. Open to US residents 18 and older; void where prohibited. Not open to Pickathon staff, anyone booked for or working on the 2027 lineup, or their households. You can change your card until entries close. After the lineup is out, one winner is drawn at random from every card with three in a row; if no card has a row, from the cards with the most right. The odds depend on how many cards qualify. The prize is two 2027 4-day passes. Instagram, Facebook and TikTok don’t sponsor or run this.</p></details>';
  /* from the email's "Not you? Remove it": only the question, no game and nothing for sale */
  function gone() {
    var done = GONE === 'done';
    return (
      cover('crowd') +
      '<div class="bi-in gone"><div class="bi-t"><div class="bi-h" role="heading" aria-level="2">' +
      (done ? 'It’s removed' : 'Not your card?') +
      '</div><p class="bi-s">' +
      (done ? 'We won’t email you about it.' : 'Someone entered a bingo card with your email address.') +
      '</p></div><div class="bi-a">' +
      (ERR ? '<p class="bi-m er" role="alert">' + esc(ERR) + '</p>' : '') +
      (done
        ? '<button type="button" class="bi-l" data-bi="keep">Play lineup bingo →</button>'
        : '<button type="button" class="bi-b" data-bi="gone">Remove it</button><button type="button" class="bi-l" data-bi="keep">Keep it</button>') +
      '</div></div>'
    );
  }
  function html(me) {
    if (GONE) return gone();
    var o = load(),
      n = o.c.filter(Boolean).length,
      LU = n === 8 ? lineup() : null, /* lineup day scores any full card */
      R = LU ? score(o.c, LU) : null;
    var h =
      cover(R ? 'lanterns' : 'crowd') +
      '<div class="bi-in"><div class="bi-t"><div class="bi-h" role="heading" aria-level="2">' +
      (R ? (R.bingo ? 'Bingo!' : 'You called ' + R.n + ' of 8') : o.lock && !o.chg ? 'You’re in' : 'Lineup bingo') +
      '</div><p class="bi-s">' +
      (R
        ? R.bingo
          ? 'Three in a row. You called ' + R.n + ' of 8.'
          : 'The lineup is out. The gold squares are yours.'
        : o.lock && !o.chg
          ? prize() ? 'Good luck' + (o.wt ? ' to you and ' + esc(o.wt) : '') + '. Now see who else can call it.' : 'Your card is entered. Now see who else can call it.'
          : 'Guess 8 bands for 2027 before the lineup is out.' + (prize() ? ' <b>Win two 4-day passes.</b>' : '')) +
      '</p></div>' +
      board(o.c, { lock: (o.lock && !o.chg) || !!R, R: R, edit: EDIT, me: first(saved('pk-myname')), wt: o.wt });
    h += '<div class="bi-a">';
    var er = ERR ? '<p class="bi-m er" role="alert">' + esc(ERR) + '</p>' : '';
    var share = '<button type="button" class="bi-b' + (o.lock || R || !entry() ? '' : ' o') + '" data-bi="share">Share my card</button>';
    if ((o.lock && !o.chg) || R)
      h +=
        share +
        (R
          ? '<button type="button" class="bi-b o" data-bi="five">Pick my 2027 five</button>'
          : '<p class="bi-m">' +
            (o.em ? 'We’ll email <b>' + esc(o.em) + '</b> your score when the lineup is out. ' : '') +
            /* once cards are really stored, only the emailed link can change one */
            (stored() && !o.tk ? 'Check your email for the link to your card. Use it to change your picks.' : '<button type="button" class="bi-l" data-bi="change">Change my card →</button>') +
            '</p>');
    else if (EDIT >= 0)
      h +=
        '<form data-bi-f="band"><div class="bi-r"><input name="b" maxlength="40" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next" aria-label="Band name" placeholder="Any band you like" value="' +
        esc(o.c[EDIT]) +
        '"><button type="submit" class="bi-b">' + (o.c[EDIT] ? 'Save' : 'Add') + '</button></div><p class="bi-m">' + (EDIT >= 0 && !o.c[EDIT] ? 'Type any band, or start with one who played here:' : 'Played here before:') + '</p><div class="bi-id">' +
        chips(o.c[EDIT], o) +
        '</div></form>' +
        er +
        '<button type="button" class="bi-l" data-bi="stop">' + (n === 8 ? 'Keep it as it was' : 'Stop for now') + '</button>';
    else if (o.lock && n < 8) h += '<button type="button" class="bi-b" data-bi="add">Fill the empty square</button><p class="bi-m">You’re still entered with your last full card until you save this one.</p>';
    else if (n < 8)
      h += er + '<button type="button" class="bi-b" data-bi="add">' + (n ? 'Add another band' : 'Pick my first band') + '</button><p class="bi-m">' + (n ? 8 - n + (n === 7 ? ' square' : ' squares') + ' to go. ' : '') + 'Type any band. No sign-up to play.</p>';
    else if (MAIL)
      h +=
        '<form data-bi-f="mail" novalidate><label>Email<input type="email" name="e" autocomplete="email" inputmode="email" value="' +
        esc(DRAFT.e || '') +
        '"></label>' +
        (prize()
          ? '<label class="bi-ck"><input type="checkbox" name="ok"' + (DRAFT.ok ? ' checked' : '') + '><span>I’m 18 or older, I live in the US, and I agree to the rules.</span></label>'
          : '') +
        '<label class="bi-ck"><input type="checkbox" name="news"' +
        (DRAFT.n ? ' checked' : '') +
        '><span>Send me Pickathon news and ticket dates</span></label>' +
        er +
        '<button type="submit" class="bi-b"' + (BUSY ? ' disabled' : '') + '>' + (BUSY ? 'Sending…' : 'Enter my card') + '</button><p class="bi-m">One card a person. Change it any time until the lineup is out.' + (stored() ? '' : ' Test only: nothing is sent yet.') + '</p></form><button type="button" class="bi-l" data-bi="back">← Back to my card</button>' + (prize() ? RULES : '');
    else if (o.lock) h += er + '<button type="button" class="bi-b" data-bi="done">Save my changes</button><p class="bi-m">Tap a square to change it.</p>';
    else
      h +=
        names(o) +
        (!entry() ? share + '<p class="bi-m">Saved on this device. Come back when the lineup is out and we’ll score it.</p>' : '<button type="button" class="bi-b" data-bi="lock">' + (prize() ? 'Enter to win' : 'Enter my card') + '</button>' + share + '<p class="bi-m">' + (prize() ? '<b>Three in a row puts you in the drawing.</b> ' : '') + 'Entering takes an email, so we can send your score. Sharing doesn’t.</p>');
    h += '</div>';
    if (!TIX && EDIT < 0 && !MAIL && !(o.lock && o.chg))
      h +=
        '<div class="bi-tk"><b>' +
        (R ? 'Now come see them' : passes()) +
        '</b><p>' +
        (R ? 'August 5 to 8, 2027, on the farm.' : o.lock && !o.chg ? 'Sure of your picks? Get in before the names are out.' : 'Get in before the lineup is out. Camping included.') +
        '</p><button type="button" class="bi-b o" data-bi="tix">Get tickets</button></div>';
    return h + '</div>';
  }
  function stored() {
    return !!(window.__pkBingoSave && window.__pkBingoSave.on());
  }
  var GONE = ''; /* the emailed "Not you? Remove it": the card's token while we ask, then 'done' */
  var BUSY = false;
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
    if (box.__pkHtml === h && (!h || box.firstChild)) return;
    box.__pkHtml = h;
    box.innerHTML = h;
  }
  function field(name) {
    var f = document.querySelector('#pk-bingo [name=' + name + ']');
    if (f) f.focus({ preventScroll: true });
    if (f && f.form) f.form.scrollIntoView({ block: 'nearest' });
    /* once the phone's keyboard is up, bring the box back into what is left of the screen */
    if (f && window.visualViewport)
      setTimeout(function () {
        var r = f.getBoundingClientRect(),
          V = window.visualViewport;
        if (document.activeElement === f && (r.bottom > V.offsetTop + V.height - 60 || r.top < V.offsetTop + 60)) f.scrollIntoView({ block: 'center' });
      }, 350);
  }
  function put(v) {
    var o = load();
    v = String(v || '').replace(/\s+/g, ' ').trim();
    if ((o.lock && !o.chg) || EDIT < 0 || (lineup() && o.c.filter(Boolean).length === 8) || (v && !norm(v) && ((ERR = 'Type a band’s name.'), paint(), field('b'), true))) return;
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
    else {
      var go = document.querySelector('#pk-bingo .bi-a>.bi-b');
      if (go) go.focus({ preventScroll: true });
    }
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
    if (k === 'five') return window.__pkApp && window.__pkApp.go('lineup');
    if (k === 'tix') return window.__pkApp && window.__pkApp.go('tickets');
    if (k === 'change' && o.lock && !lineup()) {
      o.chg = true;
      save(o);
      paint();
      return window.__pkFriend.top();
    }
    if (o.lock && !o.chg) return;
    ERR = '';
    if (k === 'stop' || k === 'back') {
      EDIT = -1;
      MAIL = false;
      return paint();
    }
    /* a name typed but not added yet is kept when they move to another square */
    if (/^\d$/.test(k) && EDIT >= 0 && +k !== EDIT) {
      var half = document.querySelector('#pk-bingo [name=b]'),
        v = half && half.value.trim();
      if (v && norm(v) && !o.c.some(function (t, i) { return i !== EDIT && t && norm(t) === norm(v); })) {
        o.c[EDIT] = v.slice(0, 40);
        save(o);
      }
    }
    if (k === 'keep') {
      GONE = ERR = '';
      return paint();
    }
    if (k === 'gone')
      return window.__pkBingoSave.remove(GONE).then(
        function () {
          GONE = 'done';
          ERR = '';
          paint();
        },
        function (say) {
          ERR = say;
          paint();
        }
      );
    if (k === 'done') {
      if (o.c.filter(Boolean).length !== 8) return;
      if (!stored()) return lock(o.em, o.news);
      return window.__pkBingoSave.change(o.tk, o).then(
        function () {
          lock(o.em, o.news);
        },
        function (say) {
          ERR = say;
          paint();
        }
      );
    }
    if (k === 'lock') {
      if (o.c.filter(Boolean).length !== 8) return;
      if (ME && !prize()) return lock('', false); /* signed in: we already know who it is */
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
    else if (f.dataset.biF === 'who') {
      var o = load(),
        sq = document.querySelector('#pk-bingo .bi-c.f');
      o.wt = first(f.elements.w.value);
      save(o);
      try {
        localStorage.setItem('pk-myname', first(f.elements.m.value));
      } catch (x) {}
      if (sq) {
        var d = document.createElement('div');
        d.innerHTML = board(o.c, { me: first(f.elements.m.value), wt: o.wt });
        sq.innerHTML = d.querySelector('.bi-c.f').innerHTML; /* only the center changes, so typing is never interrupted */
      }
    } else DRAFT = { e: f.elements.e.value, n: f.elements.news.checked, ok: !!(f.elements.ok && f.elements.ok.checked) };
    /* the page is already showing this, so the next redraw leaves the box they are typing in alone */
    if (f.dataset.biF !== 'band') document.getElementById('pk-bingo').__pkHtml = html(ME);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('#pk-bingo form');
    if (!f) return;
    e.preventDefault();
    if (f.dataset.biF === 'band') return put(f.elements.b.value);
    if (f.dataset.biF === 'who') return document.activeElement && document.activeElement.blur();
    var em = f.elements.e.value.trim();
    DRAFT = { e: em, n: f.elements.news.checked, ok: !!(f.elements.ok && f.elements.ok.checked) };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em)) {
      ERR = 'That doesn’t look like a full email address.';
      paint();
      return field('e');
    }
    if (prize() && !DRAFT.ok) {
      ERR = 'Check the box to enter the drawing. You can still share your card without it.';
      return paint();
    }
    ERR = '';
    if (!stored()) return lock(em, DRAFT.n);
    if (BUSY) return;
    var o = load();
    BUSY = true;
    paint();
    window.__pkBingoSave
      .enter({ c: o.c, wt: o.wt, me: first(saved('pk-myname')), em: em, news: DRAFT.n, ok: DRAFT.ok })
      .then(
        function () {
          BUSY = false;
          lock(em, DRAFT.n);
        },
        function (say) {
          BUSY = false;
          ERR = say;
          paint();
        }
      );
  });
  /* opened from the link in the entry email: that card replaces whatever this device had */
  function fromLink() {
    if (!stored()) return;
    window.__pkBingoSave.fromLink().then(
      function (c) {
        if (!c) return;
        if (c.remove) {
          GONE = c.tk;
          return paint();
        }
        save({ c: c.c, wt: c.wt, tk: c.tk, lock: true });
        if (c.me)
          try {
            localStorage.setItem('pk-myname', first(c.me));
          } catch (e) {}
        paint();
      },
      function (say) {
        ERR = say;
        paint();
      }
    );
  }
  window.addEventListener('hashchange', fromLink);
  fromLink();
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
    mine: function (c, wt) {
      save({ c: c, wt: first(wt), lock: false });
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
    same: same,
    prize: prize,
    /* where the card can be played: the festival's own address once the site is on it, otherwise wherever this copy is, so a picture never prints an address that doesn't open */
    address: function () {
      var own = /(^|\.)pickathon\.com$/.test(location.hostname) || entry();
      return own ? 'pickathon.com/bingo' : location.host + location.pathname.replace(/[^/]*$/, '') + 'bingo';
    },
    passes: passes,
    first: first,
  };
})();
