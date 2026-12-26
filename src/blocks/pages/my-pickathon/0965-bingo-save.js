/* bingo-save: sends an entered bingo card (0964) to the ticket system and opens it again from the link in the player's email.
   Off while __pkMode.bingoApi (0002) is empty: nothing is sent. The service: platform-31, POST {api}, GET, PUT and DELETE {api}/{token}.
   The emailed links are #/mine?bingo=<token>, and with &remove=1 for "Not you? Remove it." That one only shows a question: mail scanners open links, so opening never deletes (platform-35). */
(function () {
  var SAY = {
    email: 'That doesn’t look like a full email address.',
    squares: 'Fill all eight squares first.',
    rulesAgreed: 'Check the box to enter.',
    closed: 'Entries are closed. You can still share your card.',
    lost: 'That link doesn’t open a card. Check your email for the newest one.',
    down: 'We couldn’t reach Pickathon. Your card is safe here. Try again in a minute.',
  };
  var seen = ''; /* a link is opened once, so later page changes don't undo an edit */
  function api() {
    return (window.__pkMode && window.__pkMode.bingoApi) || '';
  }
  function squares(c) {
    return c
      .filter(function (n, i) {
        return i !== 4;
      })
      .map(function (n) {
        return { name: n, art: '' }; /* names stay as typed; the ticket system matches them */
      });
  }
  /* resolves with the answer, or rejects with words to show */
  function call(method, path, body) {
    return fetch(api() + path, {
      method: method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    }).then(
      function (r) {
        if (r.status === 409) throw SAY.closed;
        return r
          .json()
          .catch(function () {
            return {};
          })
          .then(function (j) {
            if (r.ok) return j;
            throw SAY[j.field] || (r.status === 404 ? SAY.lost : SAY.down);
          });
      },
      function () {
        throw SAY.down;
      }
    );
  }
  window.__pkBingoSave = {
    on: function () {
      return !!api();
    },
    /* o: {c, wt, me, em, news, ok} */
    enter: function (o) {
      return call('POST', '', { firstName: o.me, email: o.em, friendFirstName: o.wt, squares: squares(o.c), news: o.news, rulesAgreed: o.ok });
    },
    change: function (token, o) {
      return call('PUT', '/' + encodeURIComponent(token), { friendFirstName: o.wt, squares: squares(o.c) });
    },
    remove: function (token) {
      return call('DELETE', '/' + encodeURIComponent(token));
    },
    /* the emailed link: resolves with {c, wt, me, tk}, or {tk, remove: true}, or null when this page wasn't opened from one */
    fromLink: function () {
      var m = /[?&]bingo=([\w-]{8,})/.exec(window.__pkHQ0 || ''); /* 0135 keeps it: the router drops the ?query */
      if (!m || !api() || m[1] === seen) return Promise.resolve(null);
      seen = m[1];
      if (/[?&]remove=1/.test(window.__pkHQ0)) return Promise.resolve({ tk: m[1], remove: true });
      return call('GET', '/' + m[1]).then(function (j) {
        var n = (j.squares || []).map(function (s) {
          return s.name || '';
        });
        return { c: n.slice(0, 4).concat('', n.slice(4, 8)), wt: j.friendFirstName || '', me: j.firstName || '', tk: m[1] };
      });
    },
  };
})();
