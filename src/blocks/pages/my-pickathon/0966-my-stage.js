/* my-stage: what leads My Pickathon through the year, one stage at a time (Zale, Dec 25 2026): bingo, then the 2027 five, then the weekend five, and past summers. Under each, "You and Sam" shows where you and the friend whose link you opened overlap. OFF unless window.__pkMode.mineStage names a stage. A preview with a made-up fan opens at ?mine=preview#/mine and never touches the visitor's own stars. */
(function () {
  var F = window.__pkFriend,
    B = window.__pkBingo,
    esc = F.esc,
    STAGES = ['bingo', 'lineup', 'schedule', 'past'];
  var css =
    '@media(min-width:601px) and (max-width:1199px){.pk-mine>#pk-lead,.pk-mine>#pk-bingo,.pk-mine>#pk-pal,.pk-mine>#pk-prev,.pk-mine>#pk-friend{max-width:660px;margin-left:auto!important;margin-right:auto!important}}' + /* the page's own column on a tablet (design_studio-1232) */
    '#pk-prev:empty,#pk-lead:empty,#pk-pal:empty{display:none}html[data-pkst] .pk-minesub{display:none}html[data-pkst=lineup] #pk-stars2 .mf,html[data-pkst=schedule] #pk-stars2 .mf{display:none}html[data-pkst] .pk-mineh1{margin-bottom:14px}' +
    'html:is([data-pkst=bingo],[data-pkst=lineup],[data-pkst=schedule],[data-pkst=past]) .pk-mineh1{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}#pk-lead,#pk-pal{margin:0 0 32px}#pk-lead h2,#pk-pal h2{margin:0}#pk-lead .le-s,#pk-pal .le-s{margin:6px 0 14px;font-size:16px;color:var(--ds-text-2)}#root#root#root#root #pk-pal .bi-b,#root#root#root#root #pk-lead>.bi-b{max-width:520px;margin:18px 0 0}#pk-pal{position:relative;z-index:1}#pk-lead .bi-x{min-width:0}@media (max-width:899px){#pk-lead .bi-x .ff-g .ff-c:first-child:nth-last-child(odd){aspect-ratio:4/3}}#root#root#root#root #pk-lead .le-g{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:56px;margin:14px 0 0;padding:0 16px;border:1px solid var(--ds-line);border-radius:var(--ds-r-box);background:var(--ds-bg-deep);color:var(--ds-text);font:inherit;font-size:16px;letter-spacing:0;text-transform:none;cursor:pointer}#pk-lead .bi-x .ff-r li:first-child{border-top:0}@media (min-width:1200px){#pk-lead:has(.bi-in){min-height:600px}#pk-pal .pa-in:not(:has(.pa-m)) .pa-w{display:contents}#pk-pal .pa-in:not(:has(.pa-m)) :is(h2,.le-s,.pa-l){grid-column:1}#root#root#root#root #pk-pal .pa-in:not(:has(.pa-m)) .bi-b{grid-column:2;grid-row:2;justify-self:end;margin:0}#pk-pal .pa-in:not(:has(.pa-m)) .pa-s{grid-column:2;grid-row:3;justify-self:end;width:100%;max-width:520px;text-align:center}#pk-lead .bi-x{grid-column:2;grid-row:1/5;width:100%;max-width:640px;justify-self:end}#pk-lead .bi-x .ff-g[data-c="5"]{grid-template-columns:repeat(2,minmax(0,1fr))}#pk-lead .bi-x .ff-g[data-c="5"] .ff-c:first-child{grid-column:1/-1;grid-row:auto;aspect-ratio:2/1}#pk-lead .bi-x .ff-y{grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:20px 12px;padding:28px 24px;border-radius:var(--ds-r-box);background:rgba(31,27,28,.82);font-size:18px}#pk-lead .bi-x .ff-y img{width:92px;height:92px}#pk-lead .bi-x .ff-r{padding:4px 24px;border-radius:var(--ds-r-box);background:rgba(31,27,28,.82)}#root .pk-mine>#pk-pal{max-width:none;padding:26px 32px}#pk-pal>.pa-in{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);column-gap:64px;align-items:start}#pk-pal .pa-m{grid-column:2;grid-row:1}#pk-pal .pa-n{display:none}#pk-pal .pa-m{display:block!important}#pk-pal .pa-m .ff-g,#pk-pal .pa-m .ff-r,#pk-pal .pa-m .ff-y{margin-top:0}}' +
    '.ff-c .pk-star1{position:absolute!important;top:2px;right:2px;z-index:2;background:transparent!important;filter:drop-shadow(0 0 1px rgba(20,17,15,.9)) drop-shadow(0 1px 4px rgba(20,17,15,.75))}#pk-lead .le-six{margin-top:16px}@media (min-width:700px){.ff-g[data-c="6"]{grid-template-columns:repeat(3,minmax(0,1fr));max-width:900px}}' +
    '#pk-lead .le-e{margin:0 0 4px;padding:18px 16px;max-width:760px;border:1px dashed var(--ds-line);border-radius:var(--ds-r-media);color:var(--ds-text-2);font-size:16px}' +
    '#pk-pal .pa-m{display:none}#pk-pal .pa-s{margin:12px 0 0}#pk-pal .ac-link{display:inline-flex;align-items:center;min-height:44px;width:auto;margin:0;padding:0;border:0;background:transparent;color:var(--ds-text);font:inherit;font-size:16px;font-weight:800;text-transform:none;letter-spacing:0;cursor:pointer}#pk-pal .le-s{font-size:15px!important}#pk-pal .pa-l{font-size:20px!important}#pk-pal{box-sizing:border-box;max-width:760px;padding:18px 16px 20px;border-radius:var(--ds-r-box);background:var(--ds-bg-deep);border:1px solid var(--ds-line)}#pk-pal .pa-l{margin:8px 0 0;font-size:18px;line-height:1.35;font-weight:800;color:var(--ds-text)}#pk-pal .ff-g,#pk-pal .ff-r,#pk-pal .ff-y{margin-top:14px}#pk-pal .ff-g[data-c="1"]{max-width:420px}' +
    '#pk-prev{margin:0 0 20px}#pk-prev p{margin:0 0 8px;font-size:14px;color:var(--ds-text-2)}#pk-prev .pv{display:flex;flex-wrap:wrap;gap:6px}#root#root#root#root #pk-prev .pv button{width:auto;min-height:44px;margin:0;padding:0 14px;border-radius:var(--ds-r-chip);border:2px solid var(--ds-line-strong);background:transparent;color:var(--ds-text);font:inherit;font-size:15px;font-weight:700;cursor:pointer}#root#root#root#root #pk-prev .pv button[aria-current=true]{border-color:var(--ds-gold);color:var(--ds-gold)}';
  function app() {
    return window.__pkApp || null;
  }
  function data() {
    var a = app();
    return (a && a.state && a.state.data) || {};
  }
  function J(k, d) {
    try {
      return JSON.parse(localStorage.getItem(k) || 'null') || d;
    } catch (e) {
      return d;
    }
  }

  /* ---------- the preview: a made-up fan and a made-up friend, held in memory ---------- */
  var P = null;
  var ME5 = ['44354', '44372', '44353', '44389', '44367'],
    SAM5 = ['44354', '44371', '44370', '44367', '44352'],
    MYBG = ['Big Thief', 'Khruangbin', 'Black Pumas', 'Tyler Childers', '', 'Billy Strings', 'Sierra Ferrell', 'Kevin Morby', 'Alela Diane'],
    SAMBG = ['Khruangbin', 'Billy Strings', 'Geese', 'Courtney Barnett', 'Ty Segall', 'Big Thief', 'Quasi', 'Fruit Bats'],
    STEPS = [['bingo', 'Bingo'], ['reveal', 'Lineup day'], ['lineup', '2027 five'], ['schedule', 'Weekend'], ['past', 'Past summers']];
  function names(ids) {
    return ids
      .map(F.setInfo)
      .filter(Boolean)
      .map(function (z) {
        return z.n;
      });
  }
  function sam(step) {
    var q = { who: 'Sam' };
    if (step === 'bingo' || step === 'reveal') q.bg = SAMBG;
    else if (step === 'schedule') q.sets = SAM5;
    else if (step === 'past') q.yrs = ['2011', '2014', '2018', '2019', '2023'];
    else
      q.top3 = names(SAM5).map(function (n) {
        return [n, '2027'];
      });
    return q;
  }
  (function () {
    var m = /[?&]mine=(\w+)/.exec(location.search || '');
    if (!m) return;
    var s = m[1];
    if (window.__pkMode) window.__pkMode.bingoPrize = window.__pkMode.bingoEntry = true; /* the prize shows in the preview only, until the lawyer has read the rules */
    P = {
      step: STEPS.some(function (x) {
        return x[0] === s;
      })
        ? s
        : 'bingo',
      fr: false,
    };
  })();
  function step(s) {
    P.step = s;
    P.fr = false;
    F.show(null);
    if (s === 'bingo') B.test(null, { c: MYBG.slice(), lock: false });
    else if (s === 'reveal') B.test(['Khruangbin', 'Sierra Ferrell', 'Kevin Morby'], { c: MYBG.slice(), lock: true });
    else B.test(null, null, true);
    window.__pkStage.paint();
    F.top();
  }

  /* ---------- what this person has ---------- */
  function stage() {
    if (P) return P.step === 'reveal' ? 'bingo' : P.step;
    /* a stage named in the site mode wins; with none named it follows the season, so the build that goes out before the lineup opens on bingo ('' turns it off) */
    var M = window.__pkMode || {},
      s = M.mineStage === undefined ? { off: 'bingo', lineup: 'lineup', sched: 'schedule', fest: 'schedule' }[M.season] : M.mineStage;
    return STAGES.indexOf(s) >= 0 ? s : '';
  }
  function pile(kind) {
    return (window.__pkStar && window.__pkStar.all ? window.__pkStar.all() : []).filter(function (z) {
      return z.kind === kind;
    });
  }
  /* the bands of the 2027 five: starred bands, then the bands of starred sets; their own order from Edit my five wins */
  function acts() {
    if (P) return names(ME5);
    var pick = (window.__pkFive && window.__pkFive.chosen ? window.__pkFive.chosen() : []).filter(function (z) {
      return z.kind === 'act';
    });
    var L = pick.concat(pile('act')).map(function (z) {
        return z.n;
      }),
      S = pile('set')
        .map(function (z) {
          return F.setInfo(z.id);
        })
        .filter(Boolean)
        .map(function (z) {
          return z.n;
        });
    return L.concat(S)
      .filter(function (n, i, a) {
        return n && a.indexOf(n) === i;
      })
      .slice(0, 5);
  }
  function sets() {
    if (P) return ME5;
    return pile('set')
      .map(function (z) {
        return F.setInfo(z.id);
      })
      .filter(Boolean)
      .slice(0, 5)
      .map(function (z) {
        return z.id;
      });
  }
  function years() {
    if (P) return ['2014', '2016', '2018', '2022', '2024'];
    var a = app();
    return ((a && a.state.myYears) || [])
      .map(String)
      .filter(function (y) {
        return /^\d{4}$/.test(y);
      })
      .sort();
  }
  function guesses() {
    var c = B.card().c;
    return c.slice(0, 4).concat(c.slice(5)).filter(Boolean);
  }
  /* a saved friend, back in the shape a link has */
  function raw(q) {
    return {
      who: q.who,
      top3:
        q.top3 ||
        (q.acts || []).map(function (z) {
          return [z.n, z.y];
        }),
      yrs: q.yrs,
      bg: q.bg,
      sets: q.sets,
    };
  }
  function pal() {
    var q = P ? sam(P.step) : J('pk-pal', null);
    return q ? F.read(raw(q)) : null;
  }

  /* ---------- a first thing to do: six bands to star, right here (user_testing-49) ---------- */
  var FIRST = [['Khruangbin', '2019'], ['Billy Strings', '2017'], ['Geese', '2024'], ['Black Pumas', '2018'], ['Tyler Childers', '2019'], ['Dinosaur Jr.', '2017']],
    SIX = null;
  function starTiles(kind) {
    var L, AR;
    if (kind === 'past')
      L = FIRST.map(function (z) {
        return { n: z[0], y: z[1], id: z[0], x: { y: z[1] } };
      });
    else {
      if (!SIX) {
        AR = data().artists || {};
        SIX = Object.keys(AR)
          .filter(function (k) {
            return AR[k].l === 'music' && AR[k].i && !/:/.test(AR[k].n) && !(window.__pkStar && window.__pkStar.has('act', k));
          })
          .slice(0, 6);
        if (!SIX.length) SIX = null;
      }
      AR = data().artists || {};
      L = (SIX || []).map(function (k) {
        return { n: AR[k].n, y: '2027', id: k };
      });
    }
    return F.tiles(
      L.map(function (z) {
        return { n: z.n, y: z.y, star: window.__pkStar ? window.__pkStar.button(kind, z.id, z.n, z.x) : '' };
      })
    );
  }
  function starter() {
    var n = window.__pkStar && window.__pkStar.all ? window.__pkStar.all().length : 0;
    if (n >= 5 || TIX) return ''; /* someone with tickets sees their tickets first, always (Zale, Dec 6) */
    return '<h2 class="pw-t">Start your five</h2><p class="le-s">' + (n ? 5 - n + ' more and you have a card to share.' : 'Star the bands you love. Five make a card to share.') + '</p>' + starTiles('past') + cta('go-more', 'More bands');
  }

  /* ---------- the lead of the page ---------- */
  function cta(k, t, sec) {
    return '<button type="button" class="ds-btn bi-b' + (sec ? ' ds-btn-secondary' : '') + '" data-le="' + k + '">' + t + '</button>';
  }
  function left(n, one, many) {
    return 5 - n + ' more ' + (5 - n === 1 ? one : many);
  }
  /* every season opens the same way as bingo: photo, title, the fan's picks, one gold button; on a computer the words sit left and the picks right */
  function open(photo, t, sub, picks, act) {
    return B.cover(photo) + '<div class="bi-in"><div class="bi-t"><div class="bi-h" role="heading" aria-level="2">' + t + '</div><p class="bi-s">' + sub + '</p></div><div class="bi-x">' + picks + '</div><div class="bi-a">' + act + '</div></div>';
  }
  /* a pass still in the fan's hands, one tap from giving it (the Dec 25 board) */
  function togive() {
    var n = window.__pkAcct && window.__pkAcct.giveable ? window.__pkAcct.giveable() : 0;
    return n ? '<button type="button" class="le-g" data-le="go-give"><b>' + n + (n === 1 ? ' ticket' : ' tickets') + ' to give</b><b>Give ' + (n === 1 ? 'it' : 'one') + ' →</b></button>' : '';
  }
  function lead(s) {
    var L;
    if (s === 'lineup') {
      L = acts();
      return open(
        'crowd',
        'Your 2027 five',
        L.length === 5 ? 'The bands you’d drive all night for.' : L.length ? 'Star ' + left(L.length, 'band', 'bands') + ' to fill it.' : 'Five bands you can’t miss.',
        (L.length
          ? F.tiles(
              L.map(function (n) {
                return { n: n, y: '2027' };
              })
            )
          : '') + (L.length < 5 ? '<div class="le-six">' + starTiles('act') + '</div>' : ''),
        (L.length ? cta('lineup', 'Share my five') : '') + (L.length < 5 ? cta('go-lineup', 'See the whole lineup', L.length > 0) : '')
      );
    }
    if (s === 'schedule') {
      L = sets();
      return open(
        'courtyard',
        'Your weekend five',
        L.length === 5 ? 'Five sets, one weekend.' : L.length ? 'Star ' + left(L.length, 'set', 'sets') + ' to fill it.' : 'Five sets you’ll be at the front for.',
        (L.length ? F.rows(L) : '') + togive(),
        (L.length ? cta('schedule', 'Share my weekend') : '') + (L.length < 5 ? cta('go-schedule', 'Star sets in the schedule', L.length > 0) : '')
      );
    }
    if (s === 'past') {
      L = years();
      return open(
        'crowd',
        'Your summers',
        L.length ? L.length + (L.length === 1 ? ' summer, ' + L[0] : ' summers since ' + L[0]) + '.' : 'Which summers were you here?',
        L.length ? F.badges(L) : '',
        L.length ? cta('past', 'Share my summers') : cta('go-past', 'Pick my summers')
      );
    }
    return '';
  }

  /* ---------- you and your friend: the one clever thing. Both lists are already on this phone; nothing is sent anywhere. ---------- */
  function andList(a) {
    return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }
  function common(a, b) {
    return a.filter(function (n) {
      return b.some(function (m) {
        return B.same(n, m);
      });
    });
  }
  function together(s) {
    var q = pal();
    if (!q) return '';
    var who = q.who || 'your friend',
      Who = q.who || 'Your friend',
      C,
      line = '',
      body = '';
    if (q.bg.length && guesses().length === 8 && B.lineup() && (s === 'bingo' || s === 'lineup')) {
      var hits = function (L) {
        return common(L, B.lineup()).length;
      };
      var me = hits(guesses()),
        them = hits(q.bg);
      line = 'You called ' + me + '. ' + Who + ' called ' + them + '.' + (me === them ? ' A tie.' : '');
    } else if (s === 'bingo' && q.bg.length) {
      if (!guesses().length) return '';
      C = common(guesses(), q.bg);
      line = C.length ? 'You both guessed ' + andList(C) + '.' : 'Not one guess in common so far.';
    } else if (s === 'lineup' && q.acts.length) {
      if (!acts().length) return '';
      C = common(
        acts(),
        q.acts.map(function (z) {
          return z.n;
        })
      );
      line = C.length ? 'You both picked ' + andList(C) + '.' : 'Five different bands each. Trade a few.';
      if (!C.length && (acts().length < 5 || q.acts.length < 5)) line = 'No bands in common so far.';
      if (C.length)
        body = F.tiles(
          C.map(function (n) {
            return { n: n, y: '2027' };
          })
        );
    } else if (s === 'schedule' && q.sets.length) {
      if (!sets().length) return '';
      C = sets().filter(function (x) {
        return q.sets.indexOf(x) >= 0;
      });
      line = C.length ? 'Meet ' + who + ' at ' + (C.length === 1 ? 'this set.' : 'these ' + C.length + ' sets.') : 'No sets in common so far.';
      if (C.length) body = F.rows(C);
    } else if (s === 'past' && q.yrs.length) {
      if (!years().length) return '';
      C = years().filter(function (y) {
        return q.yrs.indexOf(y) >= 0;
      });
      line = C.length ? 'You were both here in ' + andList(C) + '. Did you meet?' : 'You two have never been here the same summer. 2027?';
      if (C.length) body = F.badges(C);
    } else return '';
    return '<div class="pa-in"><div class="pa-w"><h2 class="pw-t">You and ' + esc(who) + '</h2><p class="le-s">' + (q.who ? esc(q.who) + ' sent you a link. Here’s where you two match.' : 'A friend sent you a link. Here’s where you two match.') + '</p><p class="pa-l">' + esc(line) + (body ? '</p><div class="pa-n">' + body + '</div>' : '</p>') + (s === 'bingo' && guesses().length < 8 ? '' : '<button type="button" class="ds-btn ds-btn-secondary bi-b" data-le="' + s + '">Send ' + (q.who ? esc(q.who) + ' yours' : 'yours back') + '</button>') + '<p class="pa-s"><button type="button" class="ac-link" data-le="pal">See ' + (q.who ? esc(q.who) + '’s' : 'your friend’s') + ' picks →</button></p></div>' + (body ? '<div class="pa-m">' + body + '</div>' : '') + '</div>';
  }

  /* ---------- share: one picture and one link per stage ---------- */
  function link(s) {
    return s === 'bingo' ? F.bingoLink(guesses()) : s === 'schedule' ? F.setsLink(sets()) : s === 'past' ? F.yearsLink(years()) : F.fiveLink(
      acts().map(function (n) {
        return { n: n, kind: 'act' };
      })
    );
  }
  function share(s) {
    var V = window.__pkFive,
      L,
      go = function () {
        return link(s);
      };
    if (s === 'bingo') {
      L = guesses();
      var LU = B.lineup(),
        won = LU ? common(L, LU) : null; /* lineup day: the picture shows which guesses were right */
      var pic = function (shape) {
        return window.__pkBingoPicture.draw({ names: L, won: won, bingo: !!LU && B.score(B.card().c, LU).bingo, shape: shape, me: B.first(F.myName()), with: B.card().wt, prize: B.prize(), address: B.address() });
      };
      return pic('story').then(function (c) {
        V.view(c, 'mix', [], { shapes: pic, title: 'My Pickathon lineup guesses', to: B.card().wt, say: B.card().wt ? 'If I win, you’re coming with me. Make your card:' : 'My 2027 Pickathon guesses. What are yours?', link: go, file: 'bingo', text: B.lineup() ? 'I called ' + common(L, B.lineup()).length + ' of 8 in Pickathon lineup bingo. How did you do?' : 'My guesses for the 2027 Pickathon lineup. Who’s on yours?', alt: 'My lineup bingo card: ' + L.join(', ') });
      });
    }
    if (s === 'past') {
      L = years();
      var a = app();
      if (!P && document.querySelector('#pk-past [data-pp="yrs"]')) return document.querySelector('#pk-past [data-pp="yrs"]').click();
      return V.draw(
        'mix',
        L.slice(-5).map(function (y) {
          return { n: 'Summer ' + y, sub: '', im: ['i/y' + y.slice(2) + '-poster-s.webp', 'i/yb/y' + y.slice(2) + '.webp'] };
        }),
        { title: L.length + (L.length === 1 ? ' summer' : ' summers'), kick: 'MY PICKATHON', foot: 'How many for you?' }
      ).then(function (c) {
        V.view(c, 'mix', [], { link: go, file: 'summers', text: 'My Pickathon summers. How many have you been to?', alt: 'My Pickathon summers: ' + L.join(', ') });
      });
    }
    var AR = data().artists || {},
      pic = {};
    Object.keys(AR).forEach(function (k) {
      if (AR[k].i && !pic[AR[k].n]) pic[AR[k].n] = AR[k].i;
    });
    L =
      s === 'schedule'
        ? sets()
            .map(F.setInfo)
            .filter(Boolean)
            .sort(function (x, y) {
              return x.at < y.at ? -1 : 1;
            })
            .map(function (z) {
              return { n: z.n, sub: z.when + (z.pl ? ' · ' + z.pl : ''), im: z.im ? [z.im] : null };
            })
        : acts().map(function (n) {
            return { n: n, sub: '', im: pic[n] ? [pic[n]] : null };
          });
    return V.draw('mix', L, { title: s === 'schedule' ? 'My weekend' : 'My 2027 five', kick: 'MY PICKATHON', foot: s === 'schedule' ? 'Where will you be?' : 'What are yours?' }).then(function (c) {
      V.view(c, 'mix', L, {
        link: go,
        file: s === 'schedule' ? 'weekend' : '2027-five',
        text: s === 'schedule' ? 'My Pickathon weekend. Where will you be?' : 'My 2027 Pickathon five. What are yours?',
      });
    });
  }

  /* ---------- paint ---------- */
  function put(id, h) {
    var el = document.getElementById(id);
    if (!el) return null;
    if (el.__pkHtml !== h || (h && !el.firstChild)) {
      el.__pkHtml = h;
      el.innerHTML = h;
    }
    return el;
  }
  function bar() {
    if (P.fr) return '<div class="pv"><button type="button" data-pv="back">Preview: back to the fan’s page</button></div>';
    return (
      '<p>Preview with a made-up fan and a made-up friend, Sam. These bands have already played here; no 2027 band has been announced.</p><div class="pv">' +
      STEPS.map(function (x) {
        return '<button type="button" data-pv="' + x[0] + '"' + (P.step === x[0] ? ' aria-current="true"' : '') + '>' + x[1] + '</button>';
      }).join('') +
      '<button type="button" data-pv="friend">What a friend sees</button></div>'
    );
  }
  var started = false,
    TIX = false;
  function paint(tix) {
    if (tix !== undefined) TIX = !!tix;
    if (!document.getElementById('pk-lead')) return;
    if (P && !started) {
      if (!(data().sets || []).length || !window.__pkAcct) return;
      started = true;
      window.__pkAcct.sample('six');
      step(P.step);
      return;
    }
    var s = stage();
    var begin = s ? '' : starter();
    if (s || begin) document.documentElement.setAttribute('data-pkst', s || 'start');
    else document.documentElement.removeAttribute('data-pkst');
    var pv = put('pk-prev', P ? bar() : '');
    if (pv) pv.classList.toggle('keep', !!(P && P.fr));
    var a = put('pk-lead', s ? lead(s) : begin),
      b = put('pk-pal', s ? together(s) : '');
    if (a) F.photos(a);
    if (b) F.photos(b);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-le],[data-pv]');
    if (!t) return;
    var a = app(),
      k = t.dataset.le;
    if (t.dataset.pv) {
      if (!P) return;
      if (t.dataset.pv === 'friend') {
        P.fr = true;
        var q = sam(P.step);
        F.show(q);
        paint();
        F.top();
      } else if (t.dataset.pv === 'back') step(P.step);
      else step(t.dataset.pv);
      return;
    }
    if (k === 'pal') {
      if (P) P.fr = true;
      F.show(P ? sam(P.step) : raw(J('pk-pal', {})));
      paint();
      F.top();
    } else if (k === 'go-lineup' || k === 'go-more') a.go('lineup');
    else if (k === 'go-schedule') a.go('schedule');
    else if (k === 'go-give') window.__pkAcct.give();
    else if (k === 'go-past') {
      var el = document.getElementById('pk-past');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else share(k);
  });
  /* in the preview, a friend's "Make mine" comes back to the fan's page */
  document.addEventListener('click', function (e) {
    if (P && P.fr && e.target.closest && e.target.closest('#pk-friend [data-ff]')) {
      P.fr = false;
      setTimeout(paint, 60);
    }
  });
  var st = document.createElement('style');
  st.id = 'pk-stage-css';
  st.textContent = css;
  document.head.appendChild(st);
  window.__pkStage = { stage: stage, paint: paint, share: share, link: link };
})();
