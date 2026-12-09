/* rv-listen: the values the Listen bar and year tally template reads, computed only while that page is open (Site Build, Dec 8 2026, code split step 3).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('listen', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
(window.__pkRV = window.__pkRV || {})['listen'] = function (C) {
  'use strict';
  var R = C.R,
    d = C.d,
    out = C.out,
    phone = C.phone,
    self = C.self,
    st = C.st,
    svc = C.svc;
  out.tally = (function () {
    var k = st.pastY,
      PS = (st.pstars || []).filter(function (z) {
        return z.y === k;
      }),
      n = PS.length,
      PK = self.pPicks(k);
    return {
      show: R === 'past' && !!k && !st.lbOpen,
      open: !!st.tallyOpen,
      openA: st.tallyOpen ? 'true' : 'false',
      aria: 'Your ' + k + ' stars: ' + Math.min(n, 5) + ' of 5',
      n: Math.min(n, 5) + '/5',
      cls: n >= 5 ? 'pk-sqb fill' : 'pk-sqb gold',
      tog: function () {
        self.setState({ tallyOpen: !self.state.tallyOpen });
      },
      names: PS.map(function (z) {
        var on = PK.indexOf(z.n) >= 0;
        return {
          n: z.n,
          rm: function () {
            self.pStar(z.n, k);
          },
          pk: function () {
            self.pTogPick(k, z.n);
          },
          on: on ? 'true' : 'false',
          cl: on ? 'pk-pk on' : 'pk-pk',
          ck: on ? '\u2713' : '',
        };
      }),
      big: n > 5,
      small: n <= 5,
      has: n > 0,
      none: n === 0,
      some: n > 0 && n < 5,
      hasFive: n >= 5 && PK.length >= 5,
      wantPick: n > 5 && PK.length < 5,
      intro:
        n === 0
          ? 'Tap the star on any artist to build your ' + k + ' top five. Five makes a card you can share.'
          : n < 5
            ? 'Pick ' + (5 - n) + ' more to make your ' + k + ' top five card.'
            : n === 5
              ? 'That is five. Make your card.'
              : 'You starred ' + n + '. Tick the five that go on your card (' + PK.length + ' of 5).',
      hdL: '\u2605 ' + (n === 0 ? 'Pick my top 5' : n < 5 ? 'My top 5 \u00b7 ' + n + ' of 5' : 'Make my top 5 card'),
      lab: n === 0 ? 'Top five' : n < 5 ? n + ' of 5' : n === 5 || PK.length >= 5 ? 'Make card' : 'Pick five',
      cls2: 'pk-tly' + (phone ? '' : ' w') + (n >= 5 ? ' go' : n === 0 ? ' z' : ''),
      y: k,
      iwOn: (st.myYears || []).indexOf(k) >= 0 ? 'true' : 'false',
      iwL: (st.myYears || []).indexOf(k) >= 0 ? '\u2713 I was there in ' + k : 'I was there in ' + k,
      iwC: (st.myYears || []).indexOf(k) >= 0 ? 'pk-sqb gold' : 'pk-sqb out',
      iwTog: function () {
        var MY = (self.state.myYears || []).slice(),
          i = MY.indexOf(k);
        if (i >= 0) MY.splice(i, 1);
        else MY.push(k);
        self.setState({ myYears: MY });
        try {
          localStorage.setItem('pk-share-2027', JSON.stringify({ top3: self.state.top3 || [], myYears: MY }));
        } catch (e) {}
      },
      mk: function () {
        self.setState({ tallyOpen: false });
        self.pTop(k, false);
      },
      wrap:
        'position: fixed; z-index: 44; right: ' +
        (phone ? '10px' : '16px') +
        '; bottom: ' +
        (phone ? 'calc(' + (st.ss ? 92 : 72) + 'px + env(safe-area-inset-bottom, 0px))' : '16px'),
    };
  })();
  out.lb = (function () {
    var u = (out.lsn && out.lsn.u) || '',
      emb = '',
      h = 80;
    if (/open\.spotify\.com\/playlist\//.test(u)) {
      emb =
        u.replace('open.spotify.com/playlist/', 'open.spotify.com/embed/playlist/').split('?')[0] +
        '?utm_source=generator&theme=0';
      h = 80;
    } else {
      var tm = u.match(/tidal\.com\/(?:browse\/)?playlist\/([\w-]+)/);
      if (tm) {
        emb = 'https://embed.tidal.com/playlists/' + tm[1];
        h = 200;
      } else if (/music\.apple\.com\/.*playlist/.test(u)) {
        emb = u.replace('music.apple.com', 'embed.music.apple.com');
        h = 175;
      } else {
        var ym = u.match(/[?&]list=([\w-]+)/);
        if (/youtube\.com/.test(u) && ym) {
          emb = 'https://www.youtube.com/embed/videoseries?list=' + ym[1];
          h = 200;
        }
      }
    }
    var started = !!st.lbSrc,
      open = !!st.lbOpen,
      hideHere = phone && !st.ss && (R === 'tickets' || R === 'search'),
      svcN = out.lsn ? out.lsn.svcName : '',
      plN = out.lsn ? out.lsn.plName : '';
    var artistSrc = function (k) {
      var a = d.artists[k];
      return a && a.sp && svc === 'sp'
        ? 'https://open.spotify.com/embed/artist/' + a.sp + '?utm_source=generator&theme=0'
        : '';
    };
    return {
      show: !(R === 'mine' && !!st.tmY),
      open: open,
      /* Round 3.5: not over the year bar on My Pickathon in a year */ openA: open ? 'true' : 'false',
      canEmbed: !!emb && !self._appMode && !self._noEmbed,
      noEmbed: !emb && !self._appMode && !self._noEmbed,
      canPlay: self._appMode || self._noEmbed ? !!u : !!emb && st.lbSrc !== emb,
      playLabel:
        self._appMode || self._noEmbed
          ? '▶︎ Play in ' + ((out.lsn && out.lsn.svcName) || 'your app') + ' ↗'
          : '▶︎ Play here',
      isPlaying: !self._appMode && !self._noEmbed && !!emb && st.lbSrc === emb,
      hasFewer: !!(out.lsn && out.lsn.onlySp),
      fewer: 'Fewer playlists on ' + svcN + ' so far; the rest are on Spotify.',
      started: started,
      src: st.lbSrc || '',
      playL: started && st.lbSrc === emb ? 'Loaded' : '▶︎ Play here',
      play: function () {
        if (true) {
          try {
            (
              window.__pkOpenMusic ||
              function (x) {
                window.open(x, '_blank', 'noopener');
              }
            )(u);
          } catch (x) {}
          self.setState({ lbOpen: false });
          return;
        }
        self._lbAt = Date.now();
        self.setState({ lbSrc: emb, lbH: h, lbOpen: true, lbWhat: plN });
      },
      stop: function () {
        self.setState({ lbSrc: '', lbOpen: false, lbWhat: '' });
      },
      toggle: function () {
        if (!open && !started && emb && !self._appMode && !self._noEmbed) {
          self._lbAt = Date.now();
          self.setState({ lbSrc: emb, lbH: h, lbOpen: true, lbWhat: plN });
          return;
        }
        self.setState({ lbOpen: !open });
      },
      artistSrc: artistSrc,
      playArtist: function (k) {
        return function () {
          var sx = artistSrc(k);
          if (sx) {
            self._lbAt = Date.now();
            self.setState({ lbSrc: sx, lbH: 152, lbOpen: true, lbWhat: d.artists[k].n });
          }
        };
      },
      frame:
        'display: block; width: 100%; height: ' +
        (st.lbH || 80) +
        'px; border: 0; border-radius: 12px; background: #12160F',
      frameWrap:
        open && started
          ? 'order: 2; padding: 6px 10px 10px'
          : 'position: fixed; left: -9999px; top: 0; width: 400px; height: ' +
            ((st.lbH || 80) + 16) +
            'px; overflow: hidden; opacity: 0; pointer-events: none',
      note: started
        ? ''
        : self._appMode
          ? 'Opens in your ' + svcN + ' app, so you get whole songs.'
          : self._noEmbed
            ? 'This preview can’t run the in-page player; it opens ' +
              svcN +
              ' instead. The real site plays right here.'
            : emb
              ? svc === 'sp'
                ? 'No Spotify account in this browser? You’ll get 30-second clips. Sign in to Spotify for whole songs.'
                : svc === 'am'
                  ? 'Apple Music plays clips here unless you’re signed in.'
                  : 'Plays right here while you browse.'
              : svcN + ' doesn’t play inside other sites, so this opens the playlist in your app.',
      noteS: started ? 'display: none' : '',
      hasFollow: !!(out.lsn && out.lsn.follow),
      follow: (out.lsn && out.lsn.follow) || '',
      svcN: svcN,
      pill: started ? st.lbWhat || plN : 'Listen while you browse',
      closed: !open,
      closedA: open ? 'false' : 'true',
      iconLabel: started ? 'Music player, playing ' + (st.lbWhat || plN) : 'Listen while you browse',
      iconText: phone ? '' : started ? 'Playing' : 'Listen',
      pillS:
        'display: flex; align-items: center; gap: 8px; width: 100%; min-height: 40px; padding: 0 14px; border: 0; background: transparent; color: #F2EDE3; font: inherit; font-weight: 800; font-size: 14px; cursor: pointer; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis',
      wrap: '',
    };
  })();
};
