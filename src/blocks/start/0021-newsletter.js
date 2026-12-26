/* NEWSLETTER SIGN-UP: one form for the whole site, in the Info Sheet (Zale, Dec 25 2026; owned by Design: Sitewide Rules).
   Any button with data-news opens it: data-news="" plain, data-news="join" for people waiting on volunteering or vending.
   It is in the More menu, at the end of Stories, and on Get involved. Not on Home or Tickets. Old links to pickathon.com/subscribe open it too.
   The address goes to the Mailchimp list named in PK_SIGNUP (0710). Mailchimp does not answer a web page, so we can tell that it was sent,
   not that it was accepted. */
(function () {
  var W = {
    '': { title: 'Get the news first', lead: 'New lineups, ticket dates and stories from the farm, by email.', button: 'Sign me up' },
    join: { title: 'Hear when it opens', lead: 'Volunteering and vending open in 2027. We’ll announce it in the newsletter.', button: 'Sign me up' }
  };
  var ID = 'ds-news-email', busy = false;
  function form(v, err) {
    return '<form class="ds-news" novalidate><label for="' + ID + '">Your email</label><input id="' + ID + '" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="done"' +
      (err ? ' aria-invalid="true"' : '') + ' aria-describedby="ds-news-help" value="' + String(v || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"><p id="ds-news-help" role="' + (err ? 'alert' : 'note') + '"' + (err ? ' class="err"' : '') + '>' + (err || 'Unsubscribe any time.') + ' <a href="https://pickathon.com/privacy/" target="_blank" rel="noopener">Privacy</a></p></form>';
  }
  function show(k, v, err) {
    var w = W[k] || W[''];
    window.pkInfoSheet.open({ title: w.title, lead: w.lead, html: form(v, err), button: w.button, onButton: function () { send(k); return false; } });
    var f = document.querySelector('.ds-info .ds-news'); if (!f) return;
    f.addEventListener('submit', function (e) { e.preventDefault(); send(k); });
    if (err) f.email.focus();
  }
  function done() { window.pkInfoSheet.open({ title: 'Thanks. You’re signed up.', lead: 'Watch for an email from Pickathon.', button: 'Done' }); }
  function send(k) {
    var f = document.querySelector('.ds-info .ds-news'), v = f ? f.email.value.trim() : '', to = (window.PK_SIGNUP || {}).mailchimpAction;
    if (busy || !f) return;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { show(k, v, 'Enter an email address, like you@example.com.'); return; }
    var fail = function () { busy = false; if (document.querySelector('.ds-info .ds-news')) show(k, v, 'That didn’t send. Check your connection and try again.'); };
    if (!to) { fail(); return; }
    busy = true;
    var d = new URLSearchParams(), q = /[?&]u=([^&]+).*[?&]id=([^&]+)/.exec(to); d.append('EMAIL', v); if (q) d.append('b_' + q[1] + '_' + q[2], '');
    fetch(to, { method: 'POST', mode: 'no-cors', body: d }).then(function () { busy = false; if (document.querySelector('.ds-info .ds-news')) done(); }, fail);
  }
  window.pkNewsletter = { open: function (k) { show(k || ''); } };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-news],a[href*="pickathon.com/subscribe"],[data-v*="pickathon.com/subscribe"]'); if (!b || !window.pkInfoSheet) return;
    e.preventDefault(); e.stopPropagation(); show(b.hasAttribute('data-news') ? b.getAttribute('data-news') : 'join');
  }, true);
})();
