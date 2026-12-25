/* my-stage: what leads My Pickathon through the year, one stage at a time (Zale, Dec 25 2026): bingo, then the 2027 five, then the weekend five, and past summers. Under each, "You and Sam" shows where you and the friend whose link you opened overlap. OFF unless window.__pkMode.mineStage names a stage. A preview with a made-up fan opens at ?mine=preview#/mine and never touches the visitor's own stars. */
(function () {
  var F = window.__pkFriend,
    B = window.__pkBingo,
    esc = F.esc,
    STAGES = ['bingo', 'lineup', 'schedule', 'past'];
  var css =
    '@media(min-width:601px) and (max-width:1199px){.pk-mine>#pk-lead,.pk-mine>#pk-bingo,.pk-mine>#pk-pal,.pk-mine>#pk-prev,.pk-mine>#pk-friend{max-width:660px;margin-left:auto!important;margin-right:auto!important}}' + /* the page's own column on a tablet (design_studio-1232) */
    '#pk-prev:empty,#pk-lead:empty,#pk-pal:empty{display:none}html[data-pkst] .pk-minesub{display:none}html[data-pkst=lineup] #pk-stars2 .mf,html[data-pkst=schedule] #pk-stars2 .mf{display:none}html[data-pkst] .pk-mineh1{margin-bottom:14px}' +
    '#pk-lead:not(:empty),html[data-pkst] #pk-bingo{padding-top:12px}#pk-lead,#pk-pal{margin:0 0 32px}#pk-lead h2,#pk-pal h2{margin:0}#pk-lead .le-s,#pk-pal .le-s{margin:6px 0 14px;font-size:16px;color:var(--ds-text-2)}#pk-lead .pk-cta,#pk-pal .pk-cta,#pk-bingo>.pk-cta{width:100%;max-width:420px;margin:16px 0 0}' +
    '.ff-c .pk-star1{position:absolute!important;top:2px;right:2px;z-index:2;background:transparent!important;filter:drop-shadow(0 0 1px rgba(20,17,15,.9)) drop-shadow(0 1px 4px rgba(20,17,15,.75))}#pk-lead .le-six{margin-top:16px}@media (min-width:700px){.ff-g[data-c="6"]{grid-template-columns:repeat(3,minmax(0,1fr));max-width:900px}}' +
    '#pk-lead .le-e{margin:0 0 4px;padding:18px 16px;max-width:760px;border:1px dashed var(--ds-line);border-radius:var(--ds-r-media);color:var(--ds-text-2);font-size:16px}' +
    '#pk-pal .pa-s{margin:12px 0 0}#pk-pal .ac-link{display:inline-flex;align-items:center;min-height:44px;width:auto;margin:0;padding:0;border:0;background:transparent;color:var(--ds-text);font:inherit;font-size:16px;font-weight:800;text-transform:none;letter-spacing:0;cursor:pointer}#pk-pal .le-s{font-size:15px!important}#pk-pal .pa-l{font-size:20px!important}#pk-pal{box-sizing:border-box;max-width:760px;padding:18px 16px 20px;border-radius:var(--ds-r-box);background:var(--ds-bg-deep);border:1px solid var(--ds-line)}#pk-pal .pa-l{margin:8px 0 0;font-size:18px;line-height:1.35;font-weight:800;color:var(--ds-text)}#pk-pal .ff-g,#pk-pal .ff-r,#pk-pal .ff-y{margin-top:14px}#pk-pal .ff-g[data-c="1"]{max-width:420px}' +
    '#pk-prev{margin:0 0 20px}#pk-prev p{margin:0 0 8px;font-size:14px;color:var(--ds-text-2)}#pk-prev .pv{display:flex;flex-wrap:wrap;gap:6px}#root#root#root#root #pk-prev .pv button{width:auto;min-height:44px;margin:0;padding:0 14px;border-radius:var(--ds-r-chip);border:2px solid #6A6163;background:transparent;color:var(--ds-text);font:inherit;font-size:15px;font-weight:700;cursor:pointer}#root#root#root#root #pk-prev .pv button[aria-current=true]{border-color:var(--ds-gold);color:var(--ds-gold)}';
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
    var s = (window.__pkMode && window.__pkMode.mineStage) || '';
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
    return '<button type="button" class="pk-cta pri' + (sec ? ' sec' : '') + '" data-le="' + k + '">' + t + '</button>';
  }
  function left(n, one, many) {
    return 5 - n + ' more ' + (5 - n === 1 ? one : many);
  }
  function lead(s) {
    var L, h;
    if (s === 'lineup') {
      L = acts();
      h = '<h2 class="pw-t">Your 2027 five</h2><p class="le-s">' + (L.length === 5 ? 'The bands you’d drive all night for.' : L.length ? 'Star ' + left(L.length, 'band', 'bands') + ' to fill it.' : 'Five bands you can’t miss.') + '</p>';
      if (L.length)
        h += F.tiles(
          L.map(function (n) {
            return { n: n, y: '2027' };
          })
        );
      return h + (L.length ? cta('lineup', 'Share my five') : '') + (L.length < 5 ? '<div class="le-six">' + starTiles('act') + '</div>' + cta('go-lineup', 'See the whole lineup', true) : '');
    }
    if (s === 'schedule') {
      L = sets();
      h = '<h2 class="pw-t">Your weekend five</h2><p class="le-s">' + (L.length === 5 ? 'Five sets, one weekend.' : L.length ? 'Star ' + left(L.length, 'set', 'sets') + ' to fill it.' : 'Five sets you’ll be at the front for.') + '</p>';
      return h + (L.length ? F.rows(L) + cta('schedule', 'Share my weekend') : '') + (L.length < 5 ? cta('go-schedule', 'Star sets in the schedule', L.length) : '');
    }
    if (s === 'past') {
      L = years();
      h = '<h2 class="pw-t">Your summers</h2><p class="le-s">' + (L.length ? L.length + (L.length === 1 ? ' summer, ' + L[0] : ' summers since ' + L[0]) + '.' : 'Which summers were you here?') + '</p>';
      return h + (L.length ? F.badges(L) + cta('past', 'Share my summers') : cta('go-past', 'Pick my summers'));
    }
    return '';
  }

  /* ---------- you and your friend: the one clever thing. Both lists are already on this phone; nothing is sent anywhere. ---------- */
  function andList(a) {
    return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }
  function common(a, b) {
    var N = b.map(B.norm);
    return a.filter(function (n) {
      return N.indexOf(B.norm(n)) >= 0;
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
    if (q.bg.length && B.card().lock && B.lineup() && (s === 'bingo' || s === 'lineup')) {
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
    return '<h2 class="pw-t">You and ' + esc(who) + '</h2><p class="le-s">' + (q.who ? esc(q.who) + ' sent you a link. Here’s where you two match.' : 'A friend sent you a link. Here’s where you two match.') + '</p><p class="pa-l">' + esc(line) + '</p>' + body + (s === 'bingo' && guesses().length < 8 ? '' : '<button type="button" class="pk-cta pri sec" data-le="' + s + '">Send ' + (q.who ? esc(q.who) + ' yours' : 'yours back') + '</button>') + '<p class="pa-s"><button type="button" class="ac-link" data-le="pal">See ' + (q.who ? esc(q.who) + '’s' : 'your friend’s') + ' picks →</button></p>';
  }

  /* ---------- share: one picture and one link per stage ---------- */
  function bingoArt(names) {
    var W = 1080,
      H = 1920,
      c = document.createElement('canvas'),
      g = c.getContext('2d'),
      logo = new Image();
    c.width = W;
    c.height = H;
    var ready = [
      new Promise(function (ok) {
        logo.onload = logo.onerror = ok;
        logo.src = 'logo27-gold.png';
      }),
    ];
    if (document.fonts && document.fonts.load) ready.push(document.fonts.load('120px "Pickathon 2014"').catch(function () {}), document.fonts.load('800 44px "Bricolage Grotesque"').catch(function () {}));
    return Promise.all(ready).then(function () {
      g.fillStyle = '#2B2628';
      g.fillRect(0, 0, W, H);
      g.textAlign = 'center';
      if (logo.width) g.drawImage(logo, (W - (logo.width * 150) / logo.height) / 2, 130, (logo.width * 150) / logo.height, 150);
      g.fillStyle = '#F2EDE3';
      g.font = '112px "Pickathon 2014"';
      g.fillText('LINEUP BINGO', W / 2, 450);
      g.font = '600 40px "Bricolage Grotesque", sans-serif';
      var LU = B.lineup(),
        won = LU ? common(names, LU) : []; /* lineup day: the picture shows which guesses were right */
      g.fillText(LU ? 'I called ' + won.length + ' of 8.' : 'My guesses. The 2027 lineup isn’t out yet.', W / 2, 520);
      var S = 296,
        G = 18,
        X = (W - S * 3 - G * 2) / 2,
        Y = 590;
      names
        .slice(0, 4)
        .concat(null, names.slice(4, 8))
        .forEach(function (n, i) {
          var x = X + (i % 3) * (S + G),
            y = Y + Math.floor(i / 3) * (S + G);
          var hit = won.indexOf(n) >= 0;
          g.fillStyle = hit || (n === null && !LU) ? '#F2CF62' : '#1C191A';
          g.beginPath();
          if (g.roundRect) g.roundRect(x, y, S, S, 24);
          else g.rect(x, y, S, S);
          g.fill();
          g.fillStyle = hit || (n === null && !LU) ? '#2B2628' : n === null ? '#F2CF62' : LU ? '#B7AFA8' : '#F2EDE3';
          if (n === null) {
            g.font = '64px "Pickathon 2014"';
            g.fillText('FREE', x + S / 2, y + S / 2 + 22);
            return;
          }
          var px = 46,
            L;
          do {
            g.font = '800 ' + px + 'px "Bricolage Grotesque", sans-serif';
            L = [''];
            n.split(' ').forEach(function (w) {
              var t = (L[L.length - 1] + ' ' + w).trim();
              if (g.measureText(t).width > S - 32 && L[L.length - 1]) L.push(w);
              else L[L.length - 1] = t;
            });
            px -= 2;
          } while (
            px > 24 &&
            (L.length > 4 ||
              L.some(function (t) {
                return g.measureText(t).width > S - 32;
              }))
          );
          px += 2;
          L.forEach(function (t, j) {
            g.fillText(t, x + S / 2, y + S / 2 + px * 0.35 + (j - (L.length - 1) / 2) * px * 1.12, S - 24);
          });
        });
      g.fillStyle = '#F2CF62';
      g.font = '64px "Pickathon 2014"';
      g.fillText(LU ? 'HOW DID YOU DO?' : 'WHO’S ON YOURS?', W / 2, 1650);
      g.fillStyle = '#F2EDE3';
      g.font = '600 34px "Bricolage Grotesque", sans-serif';
      g.fillText('Aug 5 to 8, 2027 · Pendarvis Farm, Oregon', W / 2, 1722);
      return c;
    });
  }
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
      return bingoArt(L).then(function (c) {
        V.view(c, 'mix', [], { link: go, file: 'bingo', text: B.lineup() ? 'I called ' + common(L, B.lineup()).length + ' of 8 in Pickathon lineup bingo. How did you do?' : 'My guesses for the 2027 Pickathon lineup. Who’s on yours?', alt: 'My lineup bingo card: ' + L.join(', ') });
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
    if (el.__h !== h || (h && !el.firstChild)) {
      el.__h = h;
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
