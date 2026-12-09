/* rv-build: the values the Build with Pickathon template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('build', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['build'] = function (C) {
  'use strict';
  var d = C.d,
    openH = C.openH,
    openP = C.openP,
    out = C.out,
    phone = C.phone,
    self = C.self,
    st = C.st;
  var Y1 = +((d && d.buildCopy) || {}).year || 2027,
    Y2 = Y1 + 1;
  var BF = Object.assign({ door: 'need' }, st.bf || {}),
    chipB = function (on) {
      return (
        'min-height: 44px; padding: 0 16px; border-radius: 999px; font: inherit; font-weight: 700; cursor: pointer; ' +
        (on
          ? 'background: #12160F; color: #F2EDE3; border: 1px solid #12160F'
          : 'background: transparent; color: #12160F; border: 1px solid #8C947C')
      );
    };
  var setBF = function (k) {
    return function (e) {
      var n = Object.assign({}, self.state.bf || {});
      n[k] = e && e.target ? e.target.value : '';
      self.setState({ bf: n, bfErr: '' });
    };
  };
  var pickBF = function (k, v) {
    return function () {
      var n = Object.assign({}, self.state.bf || {});
      n[k] = v;
      self.setState({ bf: n, bfErr: '' });
    };
  };
  var opts = function (k, list) {
    return list.map(function (o) {
      return { t: o[1], on: BF[k] === o[0] ? 'true' : 'false', style: chipB(BF[k] === o[0]), pick: pickBF(k, o[0]) };
    });
  };
  var multi = function (k, list) {
    return list.map(function (o) {
      var arr = BF[k] || [],
        on = arr.indexOf(o[0]) >= 0;
      return {
        t: o[1],
        on: on ? 'true' : 'false',
        style: chipB(on),
        pick: function () {
          var n = Object.assign({}, self.state.bf || {});
          var a2 = (n[k] || []).slice();
          var ix = a2.indexOf(o[0]);
          if (ix >= 0) a2.splice(ix, 1);
          else a2.push(o[0]);
          n[k] = a2;
          self.setState({ bf: n });
        },
      };
    });
  };
  var DOORS = [
    [
      'need',
      '',
      'We need something built',
      'A business, nonprofit, school or group that wants a stage, pavilion, classroom or gathering place. It debuts at Pickathon, then moves to you.',
    ],
    [
      'help',
      '',
      'I want to help build',
      'Architects, designers, builders, fabricators, suppliers, students and volunteers.',
    ],
  ];
  var FUNDN =
    BF.kind === 'biz'
      ? 'Business builds are funded by the business.'
      : BF.fund === 'help' || BF.fund === 'partly'
        ? 'We can help nonprofits, schools and public agencies find partners to fund the build.'
        : '';
  var DMS = {
    need: {
      head: 'Tell us what you want built',
      org: 'Organization or project name (required)',
      web: 'Website (optional)',
      whatL: 'Tell us about your project (required)',
      whatH: 'What it is, who will use it, and where it will live after the festival.',
      send: 'Send your project',
      done:
        'We read every submission and choose the ' +
        Y1 +
        ' projects with our design and build partners. If yours is a fit,',
      qs: [
        [
          'kind',
          'Who are you? (required)',
          [
            ['biz', 'A business or private owner'],
            ['np', 'A nonprofit or community group'],
            ['pub', 'A school or public agency'],
          ],
        ],
        [
          'builds',
          'What do you need built? (pick any)',
          [
            ['stage', 'A stage or performance space'],
            ['gather', 'A gathering place: patio, pavilion, shade'],
            ['class', 'A classroom or learning space'],
            ['play', 'A play or kids’ space'],
            ['art', 'An art piece'],
            ['other', 'Something else'],
          ],
          1,
        ],
        [
          'when',
          'When do you need it?',
          [
            [String(Y1), 'After the ' + Y1 + ' festival'],
            [String(Y2), 'After the ' + Y2 + ' festival'],
          ],
        ],
        [
          'cost',
          'What would it cost to build on the open market? (required)',
          [
            ['u25', 'Under $25k'],
            ['25-75', '$25k–75k'],
            ['75-150', '$75k–150k'],
            ['150p', '$150k+'],
            ['unsure', 'Not sure yet'],
          ],
          0,
          'Your best estimate of what you would pay a builder to design and build it on your own.',
        ],
        [
          'fund',
          'Is the budget in place? (required)',
          [
            ['ready', 'Yes, the money is ready'],
            ['partly', 'Partly, still raising some'],
            ['help', 'Not yet: we want help finding partners'],
          ],
          0,
          FUNDN,
        ],
      ],
      req: ['org', 'kind', 'what', 'cost', 'fund'],
      names: {
        org: 'your organization',
        kind: 'who you are',
        what: 'your project',
        cost: 'the market cost',
        fund: 'whether the budget is in place',
      },
    },
    help: {
      head: 'Help us build',
      org: 'Firm, company, school or group (optional)',
      web: 'Website or portfolio (optional)',
      whatL: 'Tell us about you (required)',
      whatH: 'What you do, work you’re proud of, and how you’d like to be part of it.',
      send: 'Send',
      done:
        'Thanks for raising your hand. We line up ' +
        Y1 +
        ' design and build partners through the winter. When there’s a good fit,',
      qs: [
        [
          'role',
          'I’m a… (pick any, required)',
          [
            ['arch', 'Architect or designer'],
            ['eng', 'Engineer'],
            ['build', 'Builder or contractor'],
            ['fab', 'Fabricator or maker'],
            ['supply', 'Materials supplier'],
            ['school', 'Student or teacher'],
            ['vol', 'Volunteer'],
          ],
          1,
        ],
        [
          'how',
          'How would you like to help? (pick any)',
          [
            ['design', 'Design a neighborhood'],
            ['build', 'Build one'],
            ['days', 'Join build days at the farm'],
            ['class', 'Bring a class or studio'],
            ['mat', 'Donate materials or tools'],
            ['host', 'Host a build after the festival'],
          ],
          1,
        ],
        [
          'size',
          'Team size',
          [
            ['1', 'Just me'],
            ['2-10', '2–10'],
            ['11-50', '11–50'],
            ['50p', '50+'],
          ],
        ],
        [
          'avail',
          'When?',
          [
            [String(Y1), 'This winter and spring, for ' + Y1],
            [String(Y2), 'For ' + Y2],
            ['list', 'Put me on the list'],
          ],
        ],
      ],
      req: ['role', 'what'],
      names: { role: 'what you do', what: 'a bit about you' },
    },
  };
  var DM = DMS[BF.door] || { qs: [] };
  var WENT = [
    'lucky',
    'paddock',
    'windmill',
    'cherryhill',
    'market',
    'grove',
    'courtyard',
    'farmhouse',
    'orchard',
    'refuge',
    'welcomelot',
  ].filter(function (k) {
    return d.hoods[k] && d.hoods[k].nx;
  });
  out.bp = {
    heroStyle:
      'position: relative; min-height: ' +
      (phone ? '460px' : '560px') +
      '; display: flex; align-items: flex-end; overflow: hidden; background: #1E2A1B',
    heroInner:
      'position: relative; max-width: 1280px; width: 100%; margin: 0 auto; padding: 90px ' +
      (phone ? '16px' : '24px') +
      ' ' +
      (phone ? '26px' : '52px') +
      '; box-sizing: border-box',
    h1:
      "margin: 0; max-width: 880px; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: " +
      (phone ? '36px' : '68px') +
      '; line-height: 1.03',
    heroImg: 'i/p9004.jpg',
    reelDur: '60s',
    reel: [
      'i/p9004.jpg',
      'court-lily-night-2026-a.jpg',
      'i/p9648.jpg',
      'i/p9651.jpg',
      'i/p9001.jpg',
      'i/p9643.jpg',
      'i/p9007.jpg',
      'court-fish-night-2025-a.jpg',
      'i/p9008.jpg',
      'i/p9002.jpg',
    ].map(function (im, n) {
      return { i: im, delay: n * 6 + 's' };
    }),
    toForm: function () {
      try {
        var el = document.getElementById('pk-build-form');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) {}
    },
    steps: [
      [
        '1',
        'Built to last, for less',
        'Leading architects and builders design it for your site. It stands at Pickathon first, then moves to its permanent home as your patio, classroom, stage or shelter. We aim to come in at least 10% under the open-market price.',
      ],
      [
        '2',
        'Seen by thousands',
        'It debuts at Pickathon as a working stage, bar or gathering place, with your name on it at the festival, online and in the press that follows.',
      ],
      [
        '3',
        'The magic keeps going',
        'Your build either sustains Pickathon’s hand-built neighborhoods or powers the Creative Neighborhoods nonprofit mission. Many builds also train students and pre-apprentices in the trades. The work outlasts the weekend, and you’re part of it.',
      ],
    ].map(function (s) {
      return { n: s[0], t: s[1], x: s[2] };
    }),
    twoGrid: 'display: grid; gap: 14px; grid-template-columns: ' + (phone ? '1fr' : 'repeat(2, minmax(0, 1fr))'),
    ways: [
      [
        d.hoods.grove.g && d.hoods.grove.g[0] ? d.hoods.grove.g[0].i : d.hoods.grove.i,
        'For your business',
        'A patio, a stage, a gathering place you already need, designed with top architects and builders, debuted at Pickathon, then delivered to you. You bring the budget. We aim to deliver it for at least 10% less than the open-market price.',
        'Example shown: the 2026 Grove neighborhood.',
      ],
      [
        d.hoods.lucky.i,
        'For your community',
        'A school, a nonprofit or a public space. If you have the budget, it works the same as a business build. If you are still raising money, we can help you find partners to fund it.',
        'Example: Lucky’s 2026 neighborhood is becoming outdoor classrooms at Parrott Creek Child & Family Services.',
      ],
    ].map(function (w) {
      return {
        img: w[0],
        t: w[1],
        x: w[2],
        ex: w[3],
        go: function () {
          var n = Object.assign({}, self.state.bf || {}, { door: 'need' });
          self.setState({ bf: n });
          setTimeout(function () {
            try {
              var el = document.getElementById('pk-build-form');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } catch (e) {}
          }, 50);
        },
      };
    }),
    hasPriv: !!(d.privateBuilds && d.privateBuilds.length),
    priv: (d.privateBuilds || []).map(function (p) {
      return Object.assign({ hasU: !!p.u, hasI: !!p.i }, p);
    }),
    watchN: (d.screensaver || []).filter(function (x) {
      return x.b;
    }).length,
    watch: function () {
      self.ssOpen('builds');
    },
    wentGrid:
      'display: grid; grid-template-columns: repeat(auto-fill, minmax(' +
      (phone ? '260px' : '280px') +
      ', 1fr)); gap: 12px',
    went: WENT.map(function (k) {
      var h = d.hoods[k],
        cr = (h.crl || [])
          .filter(function (c) {
            return /Design|Architect|Build/i.test(c[0]);
          })
          .map(function (c) {
            return c[1];
          });
      if (!cr.length) {
        if (h.de) cr.push(h.de);
        if (h.bu) cr.push(h.bu);
      }
      return {
        n: h.n + ' · 2026',
        b: h.b || h.t,
        team: cr.slice(0, 2).join(' · '),
        to: h.nx,
        img: h.i,
        open: openH(k),
      };
    }),
    open: !st.bfSent,
    done: !!st.bfSent,
    f: {
      name: BF.name || '',
      org: BF.org || '',
      email: BF.email || '',
      where: BF.where || '',
      what: BF.what || '',
      why: BF.why || '',
      phone: BF.phone || '',
      web: BF.web || '',
    },
    set: {
      name: setBF('name'),
      org: setBF('org'),
      email: setBF('email'),
      where: setBF('where'),
      what: setBF('what'),
      why: setBF('why'),
      phone: setBF('phone'),
      web: setBF('web'),
    },
    inp: 'display: block; width: 100%; box-sizing: border-box; margin-top: 6px; min-height: 48px; padding: 0 14px; border-radius: 12px; border: 1px solid #8C947C; background: #FFFFFF; color: #12160F; font: inherit; font-weight: 400',
    ta: 'display: block; width: 100%; box-sizing: border-box; margin-top: 6px; padding: 12px 14px; border-radius: 12px; border: 1px solid #8C947C; background: #FFFFFF; color: #12160F; font: inherit; font-weight: 400; resize: vertical',
    door: BF.door || '',
    hasDoor: !!BF.door,
    doorGrid:
      'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 4px; border-radius: 999px; background: #E2DCCD',
    doorFs: phone ? '15px' : '17px',
    doorX: (DOORS.filter(function (o) {
      return o[0] === BF.door;
    })[0] || ['', '', '', ''])[3],
    doors: DOORS.map(function (o) {
      var on = BF.door === o[0];
      return {
        ic: o[1],
        t: o[2],
        x: o[3],
        on: on ? 'true' : 'false',
        pick: pickBF('door', o[0]),
        subS: 'display: none',
        style:
          'display: block; width: 100%; min-height: 48px; text-align: center; padding: 8px 12px; border-radius: 999px; border: 0; font: inherit; cursor: pointer; ' +
          (on
            ? 'background: #12160F; color: #F2EDE3; box-shadow: 0 1px 3px rgba(0,0,0,0.25)'
            : 'background: transparent; color: #12160F'),
      };
    }),
    dHead: DM.head,
    hasDeadline: BF.door === 'need',
    orgL: DM.org,
    hasWeb: !!DM.web,
    webL: DM.web || '',
    whatL: DM.whatL,
    whatH: DM.whatH,
    sendL: DM.send,
    doneX: DM.done,
    testNote: (d.buildForm || {}).live ? '' : 'Test version: this form doesn’t send yet.',
    hasTest: !(d.buildForm || {}).live,
    twoField: 'display: grid; gap: 12px; grid-template-columns: ' + (phone ? '1fr' : 'repeat(2, minmax(0, 1fr))'),
    qs: (DM.qs || []).map(function (q) {
      return { l: q[1], o: q[3] ? multi(q[0], q[2]) : opts(q[0], q[2]), hasN: !!q[4], n: q[4] || '' };
    }),
    kinds: opts('kind', [
      ['biz', 'A business or private owner with a budget'],
      ['npb', 'A nonprofit or community group with a budget'],
      ['npr', 'A nonprofit or community group still raising money'],
    ]),
    builds:
      (BF.builds || []) &&
      [
        ['stage', 'A stage or performance space'],
        ['gather', 'A gathering place: patio, pavilion, shade'],
        ['class', 'A classroom or learning space'],
        ['play', 'A play or kids’ space'],
        ['art', 'An art piece'],
        ['other', 'Something else'],
      ].map(function (o) {
        var arr = BF.builds || [],
          on = arr.indexOf(o[0]) >= 0;
        return {
          t: o[1],
          on: on ? 'true' : 'false',
          style: chipB(on),
          pick: function () {
            var n = Object.assign({}, self.state.bf || {});
            var a2 = (n.builds || []).slice();
            var ix = a2.indexOf(o[0]);
            if (ix >= 0) a2.splice(ix, 1);
            else a2.push(o[0]);
            n.builds = a2;
            self.setState({ bf: n });
          },
        };
      }),
    whens: opts('when', [
      [String(Y1), 'After the ' + Y1 + ' festival'],
      [String(Y2), 'After the ' + Y2 + ' festival'],
    ]),
    priced: opts('priced', [
      ['bids', 'Yes, we have bids or an estimate'],
      ['rough', 'We have a rough idea'],
      ['no', 'Not yet'],
    ]),
    costs: opts('cost', [
      ['u25', 'Under $25k'],
      ['25-75', '$25k–75k'],
      ['75-150', '$75k–150k'],
      ['150p', '$150k+'],
      ['unsure', 'Not sure yet'],
    ]),
    funds: opts('fund', [
      ['ready', 'Yes, the money is ready'],
      ['partly', 'Partly, still raising some'],
      ['help', 'Not yet: we want help finding partners'],
    ]),
    heards: opts('heard', [
      ['email', 'Pickathon email'],
      ['ig', 'Instagram'],
      ['web', 'The website'],
      ['friend', 'A friend'],
      ['other', 'Other'],
    ]),
    fundNote:
      BF.kind === 'biz'
        ? 'Business builds are funded by the business.'
        : BF.kind === 'npr' || BF.fund === 'help'
          ? 'We can help nonprofits find partners to fund the build.'
          : '',
    err: st.bfErr || '',
    hasErr: !!st.bfErr,
    submit: function () {
      var b = Object.assign({ door: 'need' }, self.state.bf || {});
      if (b.email) b.email = String(b.email).trim();
      if (b.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email)) {
        self.setState({ bfErr: 'Please check your email address.' });
        return;
      }
      var DQ = DMS[b.door];
      if (!DQ) {
        self.setState({ bfErr: 'Pick the one that fits you first.' });
        return;
      }
      var blank = function (v) {
        return !v || (Array.isArray(v) ? !v.length : !String(v).trim());
      };
      var missL = (blank(b.name) ? ['your name'] : []).concat(blank(b.email) ? ['your email'] : []).concat(
        DQ.req
          .filter(function (k) {
            return blank(b[k]);
          })
          .map(function (k) {
            return DQ.names[k];
          })
      );
      if (missL.length) {
        self.setState({ bfErr: 'Still needed: ' + missL.join(', ') + '.' });
        setTimeout(function () {
          try {
            var el = document.querySelector('#pk-build-form [role=alert], #pk-build-form .pk-err');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } catch (e) {}
        }, 80);
        return;
      }
      var G = d.buildForm || {};
      var KIND = {
          biz: 'Business or private owner',
          np: 'Nonprofit or community group',
          pub: 'School or public agency',
        },
        FUND = {
          ready: 'Money is ready',
          partly: 'Partly, still raising',
          help: 'Not yet, wants help finding partners',
        },
        PRICED = { bids: 'Has bids or an estimate', rough: 'Rough idea', no: 'Not yet' },
        COST = { u25: 'Under $25k', '25-75': '$25k–75k', '75-150': '$75k–150k', '150p': '$150k+', unsure: 'Not sure' },
        WHEN = {};
      WHEN[Y1] = 'After the ' + Y1 + ' festival';
      WHEN[Y2] = 'After the ' + Y2 + ' festival';
      var vision = b.what;
      var HEARD = { email: 'Pickathon email', ig: 'Instagram', web: 'The website', friend: 'A friend', other: 'Other' };
      var LBL = {};
      DQ.qs.forEach(function (q) {
        q[2].forEach(function (o) {
          LBL[q[0] + ':' + o[0]] = o[1];
        });
      });
      var extra =
        b.door !== 'need'
          ? ['Door: Wants to help build']
              .concat(
                DQ.qs.map(function (q) {
                  var v = b[q[0]];
                  v = Array.isArray(v) ? v : v ? [v] : [];
                  return (
                    q[1].replace(/ \(.*\)$/, '') +
                    ': ' +
                    (v
                      .map(function (x) {
                        return LBL[q[0] + ':' + x];
                      })
                      .join(', ') || 'not answered')
                  );
                }),
                ['Heard via: ' + (HEARD[b.heard] || 'not answered'), 'Source: pickathon.com Build page']
              )
              .join('\n')
          : [
              'Door: Wants something built',
              'Who: ' + (KIND[b.kind] || ''),
              'Wants built: ' +
                ((b.builds || [])
                  .map(function (x) {
                    return LBL['builds:' + x] || x;
                  })
                  .join(', ') || 'not answered'),
              'When: ' + (WHEN[b.when] || 'not answered'),
              'Market cost: ' + (COST[b.cost] || ''),
              'Budget in place: ' + (FUND[b.fund] || ''),
              'Heard via: ' + (HEARD[b.heard] || 'not answered'),
              b.why ? 'Anything else: ' + b.why : '',
              'Source: pickathon.com Build page',
            ]
              .filter(Boolean)
              .join('\n');
      var E = G.entries || {},
        fd = new URLSearchParams();
      fd.append(E.name, b.name);
      fd.append(E.org, b.org);
      fd.append(E.web, b.web || '');
      fd.append(E.email, b.email);
      fd.append(E.phone, b.phone || '');
      fd.append(E.vision, vision);
      fd.append(E.extra, extra);
      if (G.live && G.action) {
        try {
          fetch(G.action, { method: 'POST', mode: 'no-cors', body: fd });
        } catch (e) {}
      }
      self._navT = Date.now() + 200;
      self.setState({ bfSent: true, bfErr: '' });
      setTimeout(function () {
        try {
          var el = document.getElementById('pk-build-form');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (e) {}
      }, 80);
    },
    goCN: openP('community'),
  };
};
