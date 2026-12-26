/* rv-account: the values the Account template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('account', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['account'] = function (C) {
  'use strict';
  var SEA = C.SEA,
    out = C.out,
    self = C.self,
    st = C.st,
    stars = C.stars;
  var U = st.user,
    nSaved = Object.keys(stars).length;
  var TIX = U
    ? [
        ['4-Day Pass', (U ? U.name : '') + ' (you)', false],
        [
          '4-Day Pass',
          st.xfer ? 'Sent to ' + st.xfer + ' · waiting for them to accept' : 'Guest · not named yet',
          true,
        ],
        ['Weekend Parking', 'One vehicle · Welcome Lot', false],
      ]
    : [];
  out.acct = {
    showPass: !!U && SEA === 'fest',
    isOut: !U,
    isIn: !!U,
    ask: !U && !st.acctSent,
    sent: !U && !!st.acctSent,
    email: (U && U.email) || st.acctEmail || '',
    name: U ? U.name : '',
    nSaved:
      SEA === 'sched' || SEA === 'fest'
        ? nSaved
        : Object.keys(stars).filter(function (k) {
            return k.indexOf('a:') === 0;
          }).length,
    onEmail: function (e) {
      self.setState({ acctEmail: e && e.target ? e.target.value : '' });
    },
    send: function () {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((self.state.acctEmail || '').trim())) {
        self.setState({ acctErr: 'Please enter a valid email address.' });
        return;
      }
      self.setState({ acctSent: true, acctErr: '' });
    },
    err: st.acctErr || '',
    hasErr: !!st.acctErr,
    quick: function () {
      var em = st.acctEmail || 'you@example.com';
      var nm = em.split('@')[0];
      self.setState({ user: { email: em, name: nm.charAt(0).toUpperCase() + nm.slice(1) }, acctSent: false });
    },
    signOut: function () {
      self.setState({ user: null, xfer: '', acctMsg: '' });
    },
    addons: function () {
      self.setState({ tixPath: 'weekend', tixExtras: true });
      self.go('tickets');
    },
    morePasses: function () {
      self.setState({ tixPath: 'weekend', tixExtras: false });
      self.go('tickets');
    },
    msg: st.acctMsg || '',
    hasMsg: !!st.acctMsg,
    tix: TIX.map(function (t) {
      return {
        n: t[0],
        who: t[1],
        canTransfer: t[2],
        tLabel: st.xfer ? 'Take it back' : 'Send or gift',
        transfer: function () {
          if (st.xfer) {
            self.setState({
              xfer: '',
              acctMsg: 'Taken back. The pass is in your account again, and their link no longer works.',
            });
            return;
          }
          if (window.pkGift) {
            window.pkGift.transfer(
              [{ n: t[0], sub: 'Thu–Sun, Aug 5–8, 2027 · camping in the forest included' }],
              function (g) {
                self.setState({
                  xfer: g.to.first + ' (' + g.to.email + ')',
                  acctMsg:
                    (g.gift ? 'Gift sent. ' : 'Sent. ') +
                    g.to.first +
                    ' accepts with a My Pickathon account. Until then you can take it back here.',
                });
              }
            );
            return;
          }
          self.setState({
            xfer: 'sam@example.com',
            acctMsg:
              'Prototype: in the real flow you type a name and email. They get a link, accept, and the pass moves to their account with a new code.',
          });
        },
      };
    }),
  };
};
