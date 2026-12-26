/* pk-checkout: Checkout, round 2 design (Nov 11 2026). Written here; the old tools/tickets_r2 copy is retired.
   A full page laid over the site (no tabs, no banners). The order comes from the Tickets page (window.__pkTk2.order()).
   PREVIEW ENDING, KEPT ON PURPOSE: nothing is charged and nothing typed here is sent anywhere. There is no card form and no payment key on this page.
   Stripe's own elements mount in the two labeled blocks: #pk-stripe-express (Express Checkout Element: Apple Pay, Google Pay, Link) and
   #pk-stripe-payment (Payment Element, card only, with postal code).
   What is stored in the browser (localStorage "pk27co"): that checkout is open, the order id, the hold end time, email, first and last name,
   the pay-over-time choice. Never card data. */

/* THE ONE ORDER MODULE: window.pkOrders. Every order call the site makes goes through these four functions and nowhere else.
   The browser cannot call the ticket system (FMS) itself, so in production each one calls a WordPress route that does. HERE EACH ONE ENDS IN THE PREVIEW:
   nothing leaves the browser, nothing is held, nothing is charged. Replace the four bodies; keep the names and shapes. Each returns a Promise.

   start(request)        -> order      hold the passes
     request  { round: 'holiday', items: [{ code: 'WT', id: 'p3', qty: 2 }, ...], recoveredOrderId: null }      code = ticket-system code, id = the site's own id
     order    { id: '<uuid>', status: 'held', expiresAt: '2026-11-19T18:15:00Z',                                 the hold ends at expiresAt (the event's own hold length)
                lines: [{ name: '3-Day Pass', quantity: 2, price: 92000 }], fee: 5125, total: 107625 }          optional, in cents; when present the page prints these, not its own
   get(id)               -> order      after a reload or a sleeping phone; status 'held' | 'expired' | 'completed' | 'gone'
   recover(id)           -> order      the hold ended: a new order made from the old one (recoveredOrderId = id), with a fresh expiresAt
   complete(id, request) -> result     pay (request also carries termsAcceptedAt and paymentPlanTermsAcceptedAt, ISO times; the plan one is null when paying in full)
     request  { buyer: { email, first, last, address }, paymentMethodId: null, plan: false, subscribe: false }   paymentMethodId comes from Stripe (elements.submit, then createPaymentMethod);
              first, last and address { line1, line2, city, state, postal_code, country } come from Stripe's Address Element (#pk-stripe-address)
     result   on a wallet whose address is incomplete: { ok: false, address: true }; a sold-out pass while holding: start() resolves { soldOut: true }
     result   { ok: true, orderNumber: 'PK27-48213' }  or  { ok: false, declined: true }                         a failed payment charges nothing and keeps the hold
   A rejected Promise means the call itself failed (network, server); the page says so and offers to try again.
   There is no call to add time to a hold: the ticket system has none. */
if (!window.pkOrders)
  window.pkOrders = (function () {
    var KEY = 'pk27preview';
    function mins() {
      return Math.max(1, +(window.PK_TICKETS || {}).holdMinutes || 10);
    }
    function rd() {
      try {
        return JSON.parse(window.localStorage.getItem(KEY) || 'null');
      } catch (e) {
        return null;
      }
    }
    function wr(o) {
      try {
        if (o) window.localStorage.setItem(KEY, JSON.stringify(o));
        else window.localStorage.removeItem(KEY);
      } catch (e) {}
    }
    function later(v, ms) {
      return new Promise(function (res) {
        setTimeout(function () {
          res(v);
        }, ms || 0);
      });
    }
    function held(from) {
      var o = {
        id: 'preview-' + Date.now().toString(36),
        status: 'held',
        expiresAt: new Date(Date.now() + mins() * 60e3).toISOString(),
        preview: true,
      };
      if (from) o.recoveredOrderId = from;
      wr(o);
      return o;
    }
    return {
      preview: true,
      start: function (request) {
        return later(held(request && request.recoveredOrderId), 120);
      },
      get: function (id) {
        var o = rd();
        if (!o || o.id !== id) return later({ id: id, status: 'gone', preview: true });
        if (o.status === 'held' && Date.parse(o.expiresAt) <= Date.now()) o.status = 'expired';
        return later(o);
      },
      recover: function (id) {
        return later(held(id), 120);
      },
      complete: function (id, request) {
        return later({ ok: true, preview: true }, 900).then(function (r) {
          wr(null);
          return r;
        });
      },
    };
  })();

/* TEST MODE (Zale, Dec 6 18:20: "go all the way through our order... and pretend we have tickets in My Pickathon").
   pickathon.app/?test=1 turns it on for this browser; ?test=0 turns it off. While on: Checkout opens these screens instead of the
   WordPress pay page, nothing is held, charged or sent, a strip says TEST MODE on every page, and "paying" puts the passes in
   My Pickathon on this device only (localStorage pk27mine, the same record gifts use). Never on for the public. */
(function () {
  var m = (location.search + location.hash).match(/[?&]test=([01])/);
  try {
    if (m) {
      if (m[1] === '1') localStorage.setItem('pk27test', '1');
      else localStorage.removeItem('pk27test');
    }
  } catch (e) {}
  var on = false;
  try {
    on = localStorage.getItem('pk27test') === '1';
  } catch (e) {}
  window.pkTestMode = on;
  if (!on) return;
  window.PK_TICKETS = window.PK_TICKETS || {};
  window.PK_TICKETS.checkoutPreview = true;
  function strip() {
    if (document.getElementById('pk-test-strip')) return;
    var d = document.createElement('div');
    d.id = 'pk-test-strip';
    d.setAttribute('role', 'status');
    d.style.cssText =
      'position:fixed;left:0;right:0;top:0;z-index:2147483000;background:#F2EDE3;color:#2B2628;font:800 11px/1 "Bricolage Grotesque",sans-serif;letter-spacing:.08em;padding:4px 10px;text-align:center;pointer-events:auto'; /* a thin strip at the very top, so it never covers the order bar or Next */
    d.innerHTML = 'TEST MODE · NOTHING IS CHARGED · <a href="?test=0" style="color:#2B2628">TURN OFF</a>';
    document.body.appendChild(d);
  }
  if (document.body) strip();
  else document.addEventListener('DOMContentLoaded', strip);
  // My Pickathon shows what test mode bought: one ticket per pass, ready to give or gift (design_my_pickathon's __pkAcct.sample('test'))
  window.pkTestAcct = function () {
    var m = [];
    try {
      m = JSON.parse(localStorage.getItem('pk27mine') || '[]');
    } catch (e) {}
    var t = [],
      g = 0; /* design_home-44 (Dec 12): one You across the order, then Guest 1, 2...; kids listed (free, linked to an adult); add-ons say whose order */
    m.forEach(function (x) {
      var kid = /^kid\b/i.test(x.name),
        teen = /, teen$/i.test(x.name) || /^teen\b/i.test(x.name) /* design_my_pickathon-75: teens keep their kind */,
        person = kid || /, (adult|teen|13 and up)$/i.test(x.name) || /^(patron|teen)\b/i.test(x.name);
      for (var i = 0; i < (x.qty || 1); i++)
        t.push([
          x.name.replace(/, (adult|teen|13 and up)$/i, ''),
          kid ? '' : person ? (g++ ? 'Guest ' + (g - 1) : 'You') : 'On your order',
          'ready',
          1,
          kid ? 'kid' : teen ? 'teen' : person ? '' : 'add',
        ]);
    });
    return t.length ? { tickets: t, plan: null } : null;
  };
  var shown = false;
  function mine() {
    if (shown || !/^#\/mine/.test(location.hash) || !window.__pkAcct || !window.pkTestAcct()) return;
    shown = true;
    try {
      window.__pkAcct.sample('test');
    } catch (e) {}
  }
  window.addEventListener('hashchange', function () {
    shown = false;
    setTimeout(mine, 300);
  });
  window.addEventListener('load', function () {
    setTimeout(mine, 800);
  });
})();

(function () {
  'use strict';
  var K = window.__pkTk2;
  if (!K) return;
  var LSC = 'pk27co',
    LATE = 120;
  var O = null,
    S = null,
    root = null,
    timer = null,
    prevFocus = null,
    prevTitle = '',
    pushed = false,
    saidLate = false;
  var esc = K.esc,
    ic = K.ic;
  var TERMS =
    /* Dec 26 (Zale: no refunds is the policy): says what pickathon.com/terms says, nothing softer */
    'All sales are final, and passes can’t be refunded. Pickathon happens rain or shine. There are no refunds if severe weather, a public health issue or anything else beyond our control cancels or shortens the festival, or if an act cancels.\n\nSend a pass to a friend from My Pickathon. On a payment plan, you can send it once it’s paid off.';
  var PLANTERMS =
    'A Pickathon Payment Plan splits your total into a first payment today and monthly payments after that, charged to the card you enter here. Your passes are issued when the plan is complete. Missed payments can cancel the order, and payments already made aren’t refunded, except where the law requires it.';
  /* Dec 26 (Zale: buyers must agree to the terms before they pay). Two required boxes, never ticked for the buyer and never kept
     between visits: the ticket terms (every order, free ones too) and, on Pay over time, the payment plan. S.ok holds the time each was
     ticked; pay sends both to the ticket system. The words "ticket terms" open the full text in a sheet: X, Escape, a tap outside and Back
     close it, and "I agree" there ticks the box. The ticket system's own terms are shown when it sends them (terms, planTerms). */
  var FULLTERMS = 'https://pickathon.com/terms/';
  function needs() {
    var m = [];
    if (O.hasPlan && S.plan === '1' && !S.ok.plan) m.push('plan');
    if (!S.ok.terms) m.push('terms');
    return m;
  }
  function planWords() {
    var p = planSched();
    return p
      ? ': <b>' + p.first + ' today</b>, then ' + p.rows.length + ' monthly payment' + (p.rows.length > 1 ? 's' : '') + ' charged to the same card.'
      : ': the first payment today, the rest charged monthly to the same card.';
  }
  function agreeBox(k) {
    var plan = k === 'plan';
    return (
      '<div class="co-agree" id="co-ag-' +
      k +
      '"' +
      (plan && S.plan !== '1' ? ' hidden' : '') +
      '><label class="co-ag"><input type="checkbox" id="co-ok-' +
      k +
      '" name="ok-' +
      k +
      '" required aria-required="true" aria-describedby="co-age-' +
      k +
      '"' +
      (S.ok[k] ? ' checked' : '') +
      '><span>I agree to the <button type="button" class="tk-tlink" data-a="read-' +
      k +
      '" aria-haspopup="dialog">' +
      (plan ? 'payment plan' : 'ticket terms') +
      '</button>' +
      (plan
        ? '<span id="co-planw">' + planWords() + '</span><small>Missed payments can cancel the order, and payments already made aren’t refunded.</small>'
        : '. <b>All sales are final.</b>') +
      '</span></label><p class="co-ag-e" id="co-age-' +
      k +
      '" role="alert" hidden></p></div>'
    );
  }
  function setOk(k, on) {
    S.ok[k] = on ? new Date().toISOString() : '';
    var i = $('#co-ok-' + k);
    if (i) {
      i.checked = !!on;
      i.setAttribute('aria-invalid', 'false');
    }
    if (on) agreeErr(k, false);
  }
  function agreeErr(k, on) {
    var d = $('#co-ag-' + k),
      e = $('#co-age-' + k),
      i = $('#co-ok-' + k);
    if (!d) return;
    d.classList.toggle('is-err', on);
    e.hidden = !on;
    e.textContent = on ? (k === 'plan' ? 'Check this box to pay over time.' : O.free ? 'Check the box to get your passes.' : 'Check the box to pay.') : '';
    i.setAttribute('aria-invalid', on ? 'true' : 'false');
  }
  /* true when every box is ticked; otherwise marks each one missing and takes the buyer to the first */
  function agreed(quiet) {
    if (!S || !root) return false;
    var m = needs();
    ['plan', 'terms'].forEach(function (k) {
      agreeErr(k, m.indexOf(k) > -1);
    });
    if (m.length && !quiet) {
      try {
        $('#co-ag-' + m[0]).scrollIntoView({ block: 'center' });
        $('#co-ok-' + m[0]).focus({ preventScroll: true });
      } catch (e) {}
    }
    return !m.length;
  }
  var reading = false;
  function readTerms(k) {
    var plan = k === 'plan',
      own = plan ? S.planTerms : S.terms,
      t = plan ? 'Payment plan' : 'Ticket terms',
      p = plan ? planSched() : null,
      h =
        '<div class="tk-sheet-top"><h2 class="tk-d tk-d-card" tabindex="-1" data-focus>' +
        t +
        '</h2><button type="button" class="tk-sheet-x" data-close aria-label="Close">' +
        ic('x') +
        '</button></div><div class="co-read">';
    if (p)
      h +=
        '<p><b>' + p.first + '</b> today, then ' +
        p.rows
          .map(function (r) {
            return '<b>' + r.amt + '</b> on ' + r.d;
          })
          .join(', ') +
        '.</p>';
    h += String(own || (plan ? PLANTERMS : TERMS))
      .split(/\n\s*\n/)
      .map(function (x) {
        return '<p>' + esc(x.trim()).replace(/\n/g, '<br>') + '</p>';
      })
      .join('');
    if (!plan) h += '<p><a href="' + FULLTERMS + '" target="_blank" rel="noopener">Read the full terms on pickathon.com</a></p>';
    h +=
      '</div><button type="button" class="tk-pill tk-pill-cream tk-sheet-go" data-close' +
      (S.ok[k] ? '>Done' : ' data-agree>I agree') +
      '</button>';
    var sh = K.sheet(h, t);
    reading = true;
    sh.addEventListener('click', function (e) {
      if (S && e.target.closest && e.target.closest('[data-agree]')) setOk(k, true);
    });
  }
  function app() {
    return window.comp || window.__pkApp || null;
  }
  function $(s) {
    return root ? root.querySelector(s) : null;
  }
  function stored() {
    try {
      return JSON.parse(window.localStorage.getItem(LSC) || 'null') || {};
    } catch (e) {
      return {};
    }
  }
  function keep() {
    if (!S) return;
    try {
      window.localStorage.setItem(
        LSC,
        JSON.stringify({ open: S.stage !== 'done', orderId: S.orderId || '', exp: S.exp || 0, v: S.v, plan: S.plan })
      );
    } catch (e) {}
  }
  function forget(all) {
    try {
      if (all) window.localStorage.removeItem(LSC);
      else {
        var k = stored();
        k.open = false;
        delete k.exp;
        delete k.orderId;
        window.localStorage.setItem(LSC, JSON.stringify(k));
      }
    } catch (e) {}
  }
  function norm(o) {
    // the old builder (festival season, ?old=tickets) hands over { lines: [{ q, n, t }], fee, total }
    o = Object.assign({}, o || {});
    if (o.linesIn && o.linesIn.length) o.lines = o.linesIn; // fee-in prices, same as the steps
    o.feeIn = !!(o.linesIn && o.linesIn.length);
    o.lines = (o.lines || []).map(function (l) {
      return { label: l.label || l.q + ' × ' + l.n, price: l.price || l.t || '' };
    });
    o.feeS = o.feeS || o.fee || '';
    o.totalS = o.totalS || o.total || '';
    o.feeRate = o.feeRate || (window.pkFeeRate ? window.pkFeeRate() : 0.05);
    if (window.PK_PAY_LATER === false) o.hasPlan = false;
    o.free = typeof o.totalNum === 'number' ? o.totalNum === 0 : /^\$?0(\.00)?$/.test(String(o.totalS).trim()); // kids-only and comp orders: no card, no address
    if (o.free) o.hasPlan = false;
    return o;
  }
  function linesHTML() {
    return (
      O.lines
        .map(function (l) {
          var pr = /^\$0(\.00)?$/.test(String(l.price)) ? (/tent|camp/i.test(l.label) ? 'Included' : 'Free') : l.price;
          return '<li><span>' + esc(l.label) + '</span><span class="tk-num">' + esc(pr) + '</span></li>';
        })
        .join('') +
      (O.code
        ? '<li class="co-disc"><span>Code ' +
          esc(O.code.code) +
          ' <button type="button" class="tk-tlink" data-a="uncode" aria-label="Remove code ' +
          esc(O.code.code) +
          '">Remove</button></span><span class="tk-num">\u2212' +
          cents(O.discount) +
          '</span></li>'
        : '') +
      (O.unadded ? '<li class="fee"><span>Parking or shuttle: not added</span><span></span></li>' : '') +
      (O.feeIn
        ? '<li class="fee"><span>Prices include the ' + window.pkFeeWords() + ', ' +
          esc(O.feeS) +
          '</span><span></span></li>'
        : '<li class="fee"><span>' + (window.pkFeeUp() ? 'Fee, 5% rounded up' : 'Fee, ' + O.feeRate * 100 + '%') + '</span><span class="tk-num">' +
          esc(O.feeS) +
          '</span></li>')
    );
  }
  function field(id, label, small, ac, type, msg, wide) {
    return (
      '<div class="co-f' +
      (wide ? ' co-f-w' : '') +
      '" id="co-f-' +
      id +
      '"><label for="co-' +
      id +
      '">' +
      label +
      (small ? ' <small>' + small + '</small>' : '') +
      '</label><input id="co-' +
      id +
      '" name="' +
      id +
      '" type="' +
      (type || 'text') +
      '" autocomplete="' +
      ac +
      '"' +
      (type === 'email' ? ' inputmode="email" autocapitalize="off" spellcheck="false"' : '') +
      ' required aria-required="true" aria-describedby="co-e-' +
      id +
      '" value="' +
      esc(S.v[id] || '') +
      '"><p class="co-f-e" id="co-e-' +
      id +
      '" hidden>' +
      ic('info', 'tk-ic-sm') +
      '<span>' +
      msg +
      '</span></p></div>'
    );
  }
  var FIELDS = [['email', 'Enter your email so we can send your passes', /^[^@\s]+@[^@\s]+\.[^@\s]+$/]]; // name and billing address come from Stripe's Address Element
  function header(done) {
    return (
      '<header class="co-hdr">' +
      (done
        ? '<span></span>'
        : '<button type="button" class="co-back co-exit" data-a="back"><span aria-hidden="true">\u00d7</span> Exit</button>') +
      '<img src="logo27-gold.png" alt="Pickathon 2027" width="84" height="44"><p class="co-sec">' +
      (done ? '' : ic('lock', 'tk-ic-sm') + '<span>Secure</span>') +
      '</p></header>'
    );
  }
  function schedHTML() {
    var ps = planSched();
    if (!ps) return '';
    return (
      '<div class="co-sched-t" role="table" aria-label="Your payments"><div class="co-sched-r is-now" role="row"><span role="cell">Today</span><b role="cell">' +
      ps.first +
      '</b></div>' +
      ps.rows
        .map(function (r) {
          return '<div class="co-sched-r" role="row"><span role="cell">' + r.d + '</span><b role="cell">' + r.amt + '</b></div>';
        })
        .join('') +
      '</div>'
    );
  }
  function payHTML() {
    var h = header(false);
    h +=
      '<div class="co-hold" id="co-hold">' +
      ic('clock') +
      '<span><span id="co-hl">Passes held for </span><b id="co-t" role="timer" aria-live="off"></b></span></div>';
    h +=
      '<div class="co-alert co-holdfail" id="co-holdfail" hidden role="alert" tabindex="-1"><b>We could not hold your passes. Nothing was charged.</b>Check your connection, then try again. <button type="button" class="tk-pill tk-pill-sm" data-a="retry" style="margin-top:8px">Try again</button></div>';
    h += '<p class="tk-vh" role="status" aria-live="polite" id="co-live"></p>';
    h += '<div class="co-main" role="main"><h1 class="tk-vh" id="co-h1" tabindex="-1">Checkout</h1>';
    h += '<div class="co-alert co-errsum" id="co-errsum" hidden role="alert" tabindex="-1"></div>';
    h +=
      '<section class="co-order" aria-labelledby="co-h-o"><div class="co-recv co-recv-dark"><div class="co-recv-top"><h2 class="tk-d tk-d-card" id="co-h-o">Your order</h2><button type="button" class="tk-pill tk-pill-sm" data-a="back">Change</button></div><hr class="tk-rule2" style="margin:8px 0 2px"><ul class="tk-olines">' +
      linesHTML() +
      '</ul><p class="tk-otot"><span>Total <small class="tk-dim">fee included</small></span><b class="tk-num">' +
      esc(O.totalS) +
      '</b></p></div>' +
      '<div class="co-code"><button type="button" class="tk-tlink" data-a="code" aria-expanded="' +
      (S.codeOpen ? 'true' : 'false') +
      '" aria-controls="co-codebox">Have a code?</button><div class="co-codebox" id="co-codebox"' +
      (S.codeOpen ? '' : ' hidden') +
      '><div class="co-f"><label for="co-code">Discount code</label><div class="co-coderow"><input id="co-code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" class="tk-pill" data-a="apply">Apply</button></div><p class="co-codemsg" id="co-codemsg" role="status"></p></div></div></div>' +
      '</section>';
    h += '<form class="co-form" id="co-form" novalidate>';
    if (O.hasPlan)
      h +=
        '<section id="co-when" aria-labelledby="co-h-w" style="margin-top:22px"><h2 class="tk-d tk-d-label co-h2" id="co-h-w">When to pay</h2><div class="co-plan" role="radiogroup" aria-labelledby="co-h-w"><label class="co-opt"><input type="radio" name="plan" value="0"' +
        (S.plan !== '1' ? ' checked' : '') +
        '><span><b>Pay in full today</b><span id="co-fullw">' +
        esc(O.totalS) +
        ' now</span></span></label><label class="co-opt"><input type="radio" name="plan" value="1"' +
        (S.plan === '1' ? ' checked' : '') +
        '><span><b>Pay over time</b><span id="co-overw">' +
        esc(O.plan) +
        '</span></span></label></div></section>';
    if (O.hasPlan)
      h +=
        '<div class="co-sched" id="co-sched"' +
        (S.plan === '1' ? '' : ' hidden') +
        '><b>Your payments</b><div id="co-schedt">' +
        schedHTML() +
        '</div>' +
        'The first payment is today on the card below; the rest come out of the same card on the 21st of each month, with an email reminder before each. Pay off the rest early any time.</div>' +
        agreeBox('plan');
    h += agreeBox('terms');
    h +=
      '<section aria-labelledby="co-h-p" style="margin-top:22px"><h2 class="tk-d tk-d-label co-h2" id="co-h-p">' +
      (O.free ? 'Nothing to pay' : 'Fastest: Apple Pay or Google Pay') +
      '</h2>';
    h +=
      '<div class="co-alert" id="co-declined" hidden role="alert" tabindex="-1" style="margin-bottom:12px"><b>That payment did not go through. Nothing was charged.</b>Your passes are still held. Try another card or a wallet.</div>';
    h +=
      '<p class="co-prev">' +
      (window.pkTestMode
        ? 'Test mode: the card and address below are filled with test details. Nothing is charged; your passes go to My Pickathon on this device.'
        : 'Preview checkout. Nothing is charged and nothing you type here is sent anywhere.') +
      '</p>';
    if (O.free)
      h +=
        '<p class="co-free">Your order comes to $0, so there\u2019s no card to enter. Confirm and your passes go to My Pickathon.</p>';
    else if (window.pkTestMode)
      h +=
        '<div class="co-tw" id="pk-stripe-express"><button type="button" class="co-twb" data-a="testwallet"><b>Apple</b> Pay</button><button type="button" class="co-twb" data-a="testwallet"><b>Google</b> Pay</button></div>'; // test mode stand-ins for Stripe's wallet buttons
    else
      h +=
        '<div class="co-stripe co-stripe-wallet" id="pk-stripe-express" data-stripe="express-checkout"><span><b>Apple Pay · Google Pay</b>Stripe’s own wallet buttons load here, only the ones this device supports.</span></div>';
    if (!O.free) h += '<p class="co-or" id="co-or">or pay by card</p>';
    h += '</section>';
    h +=
      '<section aria-labelledby="co-h-d" style="margin-top:22px"><h2 class="tk-d tk-d-label co-h2" id="co-h-d">Your email</h2><div class="co-fields">' +
      field('email', 'Email', 'for your passes and receipt', 'email', 'email', FIELDS[0][1], true) +
      '</div>' +
      '<label class="co-check"><input type="checkbox" name="subscribe" value="1"' +
      (S.v.subscribe ? ' checked' : '') +
      '><span>Email me Pickathon news</span></label></section>';
    if (!O.free)
      h +=
        '<section aria-labelledby="co-h-a" style="margin-top:22px"><h2 class="tk-d tk-d-label co-h2" id="co-h-a">Billing address <i>As your bank has it</i></h2>' +
        '<div class="co-alert" id="co-walletaddr" hidden role="alert" tabindex="-1" style="margin-bottom:12px"><b>Your wallet didn\u2019t share a full billing address.</b>Nothing was charged. Finish it below, then tap Pay: your wallet stays your payment.</div>' +
        (window.pkTestMode
          ? '<div class="co-tf"><input aria-label="Full name" value="Pat Picker"><input aria-label="Street address" value="16581 SE Hagen Rd"><span class="co-tf3"><input aria-label="City" value="Happy Valley"><input aria-label="State" value="OR"><input aria-label="ZIP" value="97086"></span></div>'
          : '') +
        '<div class="co-stripe co-stripe-addr" id="pk-stripe-address" data-stripe="address-element"' +
        (window.pkTestMode ? ' hidden' : '') +
        '><span><b>Stripe address form</b>Name, then start typing your street and pick it from the list.<br>Apartment or suite, city, state and ZIP fill in.</span></div></section>';
    if (!O.free)
      h +=
        '<section aria-labelledby="co-h-c" style="margin-top:22px"><h2 class="tk-d tk-d-label co-h2" id="co-h-c">Card</h2>' +
        (window.pkTestMode
          ? '<div class="co-tf"><input aria-label="Card number" value="4242 4242 4242 4242" inputmode="numeric"><span class="co-tf3"><input aria-label="Expiry" value="12 / 30"><input aria-label="Security code" value="123"><input aria-label="ZIP" value="97086"></span></div>'
          : '') +
        '<div class="co-stripe co-stripe-card" id="pk-stripe-payment" data-stripe="payment-element"' +
        (window.pkTestMode ? ' hidden' : '') +
        '><span><b>Stripe card field</b>Card number, expiry and security code.<br>Loaded from Stripe. Card details never touch pickathon.com.<br>Stripe shows its own errors inside this field.</span></div></section>';
    h += '<button class="tk-pill tk-pill-gold co-pay" type="submit" id="co-pay"></button>';
    h +=
      '<p class="tk-fine">Send a pass to a friend from My Pickathon. On a payment plan, you can send it once it’s paid off.</p>';
    h += '</form></div>';
    return h;
  }
  function doneHTML() {
    var days = K.days,
      on = O.strip || [],
      h = header(true);
    h +=
      '<div class="co-done" role="main"><div class="tk-paper co-done-p">' +
      (window.pkTkLogo
        ? window.pkTkLogo()
        : '<img src="logo27-gold.png" alt="Pickathon 2027" width="600" height="314">') +
      '<h1 class="tk-d tk-d-hero" id="co-h1" tabindex="-1">You’re in.</h1>';
    if (O.dates) h += '<p class="tk-d tk-d-card co-done-d">' + esc(O.dates) + '</p>';
    h += '<p class="co-done-k" style="margin-top:2px">Pendarvis Farm, Happy Valley, Oregon</p>';
    if (on.length)
      h +=
        '<span class="tk-days" aria-hidden="true">' +
        days
          .map(function (d, i) {
            return '<i class="' + (i ? '' : 'w ') + (on[i] ? 'on' : '') + '">' + d[1] + '</i>';
          })
          .join('') +
        '</span>';
    h +=
      '<ul class="tk-olines">' +
      linesHTML() +
      '</ul><p class="tk-otot"><span>' +
      (S.plan === '1' && O.hasPlan ? 'Total' : 'Paid') +
      '</span><b class="tk-num">' +
      esc(O.totalS) +
      '</b></p>';
    if (S.plan === '1' && O.hasPlan) h += '<p class="co-done-k" style="margin-top:4px">' + esc(O.plan) + '</p>';
    h +=
      '<p class="co-done-k">' +
      (S.num
        ? 'Order ' + esc(S.num) + ' · Receipt sent to ' + esc(S.v.email || '')
        : 'Preview checkout. Nothing was charged and no email was sent.') +
      '</p></div>';
    h += '<p class="co-done-s"><b>Your passes are in My Pickathon.</b> Nothing to print. Bring ID in August.</p>';
    h +=
      '<div class="co-done-n"><button type="button" class="tk-pill tk-pill-cream" data-a="trip">Plan your trip</button><button type="button" class="tk-pill" data-a="mine">My passes</button><button type="button" class="tk-pill" data-a="mine">Send a pass to a friend</button></div></div>';
    return h;
  }
  /* Dec 20 (Zale): the plan pays the first part today and the rest on the 21st of each month, the last on July 21. Order before the
     21st and that month's 21st counts as a month ahead; the last chance to split is June 21 (today + July 21). Same count as the site's
     plan line (0130 PLN), so the dates and the line always agree. */
  function planSched() {
    var P = (window.PK_TICKETS || {}).plans || {},
      lp = String(P.lastPayment || '').split('-').map(Number);
    var td = String((window.__pkMode || {}).today || '') || window.pkDay(),
      a = td.slice(0, 10).split('-').map(Number);
    if (lp.length < 3 || a.length < 3) return null;
    var n = P.payments || Math.max(1, (lp[0] - a[0]) * 12 + (lp[1] - a[1]) - (a[2] > lp[2] ? 1 : 0) + 1),
      ln = /then (\d+) monthly/.exec(String(O.plan || ''));
    if (ln) n = +ln[1] + 1; /* the order's own plan line wins, so the dates match what Tickets already said */
    if (n < 2) return null;
    var c =
      typeof O.totalNum === 'number' ? Math.round(O.totalNum * 100) : Math.round(parseFloat(String(O.totalS).replace(/[^0-9.]/g, '')) * 100);
    if (!(c > 0)) return null;
    var d0 = Math.ceil(c / (n * 100)) * 100,
      rest = c - d0,
      k = n - 1,
      p1 = Math.ceil(rest / k),
      pl = rest - p1 * (k - 1),
      MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      rows = [],
      y = lp[0],
      m = lp[1];
    for (var i = k; i >= 1; i--) {
      rows.unshift({ d: MN[m - 1] + ' ' + lp[2], amt: i === k ? pl : p1 });
      m--;
      if (m < 1) {
        m = 12;
        y--;
      }
    }
    var $f = function (x) {
      return '$' + (x / 100).toFixed(2).replace(/\.00$/, '');
    };
    return {
      first: $f(d0),
      rows: rows.map(function (r) {
        return { d: r.d, amt: $f(r.amt) };
      }),
    };
  }
  function payLabel() {
    return S.busy
      ? O.free
        ? 'Confirming\u2026'
        : 'Paying\u2026'
      : O.free
        ? 'Confirm my passes'
        : S.plan === '1' && O.hasPlan
          ? planSched()
            ? 'Pay ' + planSched().first + ' today'
            : 'Start my payment plan'
          : 'Pay ' + O.totalS;
  }
  function title(t) {
    try {
      document.title = t;
    } catch (e) {}
  }
  function render() {
    /* Dec 20 (Zale): the pay page keeps the Review photo; You're in gets its own celebration photo */
    try {
      var im2 = window.__pkTkImg || {},
        ph2 = S.stage === 'done' ? im2.done || im2.ckout : im2.ckout;
      if (ph2) root.style.setProperty('--co-ph', 'url("' + new URL(ph2, document.baseURI).href + '")');
    } catch (x) {}
    root.innerHTML = S.stage === 'done' ? doneHTML() : payHTML();
    K.guard(root);
    if (S.stage === 'done') {
      title('You’re in · Pickathon 2027');
      return;
    }
    title('Checkout · Pickathon 2027');
    $('#co-pay').textContent = payLabel();
    if (window.pkStripe && typeof window.pkStripe.mount === 'function') window.pkStripe.mount(root); // ?fms=test: Stripe's real fields (1115-pk-orders-fms.js)
    saidLate = false;
    tick();
  }
  function left() {
    return Math.max(0, Math.round((S.exp - Date.now()) / 1000));
  }
  function tick() {
    if (!S || !root || S.stage !== 'pay') return;
    var hold = $('#co-hold');
    if (!hold) return;
    if (!S.exp) {
      $('#co-hl').textContent = S.failed ? 'Your passes are not held yet' : 'Holding your passes\u2026';
      $('#co-t').textContent = '';
      hold.classList.remove('is-late');
      return;
    }
    var s = left(),
      late = s <= LATE;
    $('#co-t').textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
    hold.classList.toggle('is-late', late);
    $('#co-hl').textContent = late ? 'Held for ' : 'Passes held for ';
    if (late && s > 0 && !saidLate) {
      saidLate = true;
      $('#co-live').textContent = 'Two minutes left on your hold.';
    }
    if (!late) saidLate = false;
    if (s <= 0 && !S.expired && !S.busy && !S.taken) expired();
  }
  /* the hold: started, read back after a reload, or made again after it ended. Always through window.pkOrders. */
  function request(from) {
    return {
      round: O.round || '',
      items: (O.items || []).map(function (i) {
        return { code: i.code || '', id: i.id, qty: i.qty };
      }),
      recoveredOrderId: from || null,
    };
  }
  function cents(n) {
    return K.money(n / 100);
  }
  function setHold(r, say) {
    if (!S || !root || S.stage !== 'pay') return;
    if (r && r.soldOut) {
      holdFailed(true);
      return;
    }
    if (!r || !r.id || !r.expiresAt) {
      holdFailed();
      return;
    }
    if (r.terms) S.terms = r.terms;
    if (r.planTerms) S.planTerms = r.planTerms;
    var was = O.totalS;
    S.orderId = r.id;
    S.exp = Date.parse(r.expiresAt);
    S.failed = false;
    S.expired = false;
    $('#co-holdfail').hidden = true;
    if (r.lines && r.lines.length) {
      // the ticket system's own lines and total win over the page's
      O.lines = r.lines.map(function (l) {
        return {
          label: (l.quantity > 1 || /Pass|Ticket|Parking/.test(l.name) ? l.quantity + ' \u00d7 ' : '') + l.name,
          price: cents(l.price),
        };
      });
      O.unadded = false;
      O.feeIn = false; // these lines are before the fee, so the fee gets its own amount and the list adds up to the total
      O.discount = r.discount || 0;
      O.code = O.discount && r.discountCode ? r.discountCode : null;
      if (typeof r.fee === 'number') O.feeS = cents(r.fee);
      if (typeof r.total === 'number') {
        O.totalS = cents(r.total);
        O.totalNum = r.total / 100;
      }
      var ul = root.querySelector('.co-recv .tk-olines');
      if (ul) {
        ul.innerHTML = linesHTML();
        root.querySelector('.co-recv .tk-otot b').textContent = O.totalS;
        K.guard(root);
      }
      if (O.totalS !== was && moneyMoved(r)) return;
      $('#co-pay').textContent = payLabel();
    }
    keep();
    tick();
    if (say && left() > 0)
      $('#co-live').textContent = 'Your passes are held again for ' + Math.round(left() / 60) + ' minutes.';
    if (left() <= 0) expired();
  }
  /* the total changed (a code, or the ticket system's own sum): every amount on the page follows, without redrawing Stripe's fields, so a
     card already typed stays. The payment plan is for orders over its minimum before the fee, after any code: under it the choice goes away.
     -> true when the whole page had to be drawn again (an order that became free, or stopped being free) */
  function moneyMoved(r) {
    var sub = r.lines.reduce(function (a, l) {
        return a + l.price;
      }, 0) - (O.discount || 0),
      free = O.totalNum === 0,
      had = O.hasPlan;
    if (O.planCan == null) O.planCan = had; // the round offers a plan and the order qualified when Checkout opened
    O.hasPlan = !!(O.planCan && !free && sub > (O.planMin || 0) * 100);
    if (O.hasPlan && K.planLine) O.plan = K.planLine(O.totalNum);
    if (!O.hasPlan && S.plan === '1') {
      S.plan = '0';
      S.planGone = true;
    }
    setOk('plan', false); // the buyer agreed to other amounts: ask again
    if (free !== !!O.free || (O.hasPlan && !$('#co-when'))) {
      O.free = free;
      S.exp = Date.parse(r.expiresAt);
      read();
      render();
      keep();
      return true;
    }
    if (!$('#co-when')) return false;
    $('#co-when').hidden = !O.hasPlan;
    $('#co-fullw').textContent = O.totalS + ' now';
    $('#co-overw').textContent = O.plan;
    $('#co-schedt').innerHTML = schedHTML();
    $('#co-planw').innerHTML = planWords();
    var i = root.querySelector('input[name=plan][value="' + S.plan + '"]');
    if (i) i.checked = true;
    $('#co-sched').hidden = $('#co-ag-plan').hidden = S.plan !== '1';
    K.guard(root);
    return false;
  }
  /* Have a code? One code per order; Apply asks the ticket system and the hold it sends back sets every amount */
  function codeTyped() {
    return String(($('#co-code') || {}).value || '')
      .replace(/\s+/g, '')
      .toUpperCase();
  }
  function codeSay(t, bad) {
    var m = $('#co-codemsg');
    if (!m) return;
    m.textContent = t;
    m.classList.toggle('is-err', !!bad);
    var i = $('#co-code');
    if (i) i.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }
  function useCode(c) {
    if (S.busy || S.codeBusy) return;
    if (!window.pkOrders.discount) {
      codeSay('Preview: the ticket system checks codes when checkout goes live. Your total updates here if it applies.');
      return;
    }
    if (!S.orderId || !S.exp) {
      codeSay('Your passes aren’t held yet. Try the code again in a moment.', true);
      return;
    }
    S.codeBusy = true;
    codeSay(c ? 'Checking your code\u2026' : 'Taking the code off\u2026');
    window.pkOrders.discount(S.orderId, c).then(
      function (r) {
        if (!S || !root) return;
        S.codeBusy = false;
        if (r.expired) {
          codeSay('');
          expired();
          return;
        }
        if (r.taken) {
          codeSay('');
          declined(r);
          return;
        }
        if (r.codeError) {
          codeSay(r.codeError, true);
          return;
        }
        S.planGone = false;
        setHold(r, false);
        if (!root) return;
        var gone = S.planGone ? ' Payment plans are for orders over ' + O.planMinS + ', so this one is paid in full.' : '';
        S.codeOpen = true;
        $('#co-codebox').hidden = false;
        if ($('#co-code')) $('#co-code').value = c ? (O.code || {}).code || c : '';
        codeSay(O.code ? O.code.code + ' takes ' + cents(O.discount) + ' off. Your total is now ' + O.totalS + '.' + gone : 'The code is off. Your total is ' + O.totalS + '.');
      },
      function () {
        if (!S || !root) return;
        S.codeBusy = false;
        codeSay('We couldn’t check that code. Your order hasn’t changed. Try again.', true);
      }
    );
  }
  /* a code typed but not applied: put it on before any payment, and let the buyer see the new total first */
  function codeWaiting() {
    var c = codeTyped();
    if (!c || !window.pkOrders.discount || c === ((O.code || {}).code || '').toUpperCase()) return false;
    S.codeOpen = true;
    $('#co-codebox').hidden = false;
    useCode(c);
    try {
      $('#co-code').scrollIntoView({ block: 'center' });
    } catch (e) {}
    return true;
  }
  function holdFailed(soldOut) {
    if (!S || !root || S.stage !== 'pay') return;
    S.failed = true;
    S.exp = 0;
    tick();
    var f = $('#co-holdfail');
    if (soldOut === true)
      f.innerHTML =
        '<b>Part of your order just sold out. Nothing was charged.</b>Change your order to see what\u2019s still open. <button type="button" class="tk-pill tk-pill-sm" data-a="back" style="margin-top:8px">Change my order</button>';
    f.hidden = false;
    try {
      f.focus();
    } catch (e) {}
  }
  function startHold(from, say) {
    S.failed = false;
    S.exp = 0;
    tick();
    var p;
    try {
      p = from ? window.pkOrders.recover(from) : window.pkOrders.start(request(null));
    } catch (e) {
      p = Promise.reject(e);
    }
    Promise.resolve(p).then(function (r) {
      setHold(r, say);
    }, holdFailed);
  }
  function expired() {
    // nothing typed is cleared
    S.expired = true;
    keep();
    var sh = K.sheet(
      '<div class="tk-sheet-top"><h2 class="tk-d tk-d-card">Your hold ended</h2></div><p>Nothing was charged. Your order and what you typed are saved.</p><button type="button" class="tk-pill tk-pill-cream tk-sheet-go" data-close data-focus>Hold my passes again</button>',
      'Your hold ended',
      { modal: true }
    );
    sh.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-close]') && S) startHold(S.orderId || '', true);
    });
  }
  function read() {
    if (!S || !root) return;
    FIELDS.forEach(function (r) {
      var e = $('#co-' + r[0]);
      if (e) S.v[r[0]] = e.value;
    });
    keep();
  }
  function check() {
    var bad = [];
    FIELDS.forEach(function (r) {
      var ok = r[2].test(String(S.v[r[0]] || '').trim());
      $('#co-f-' + r[0]).classList.toggle('is-err', !ok);
      $('#co-e-' + r[0]).hidden = ok;
      $('#co-' + r[0]).setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) bad.push(r);
    });
    if (!agreed(bad.length > 0)) {
      if (!bad.length) {
        $('#co-errsum').hidden = true;
        return false;
      }
      needs().forEach(function (k) {
        bad.push(['ok-' + k, k === 'plan' ? 'Agree to the payment plan' : 'Agree to the ticket terms']);
      });
    }
    var e = $('#co-errsum');
    e.hidden = !bad.length;
    if (bad.length) {
      title(bad.length + ' to fix · Checkout');
      e.innerHTML =
        '<b>' +
        bad.length +
        (bad.length > 1 ? ' things' : ' thing') +
        ' to fix before you pay</b>' +
        bad
          .map(function (r) {
            return '<a href="#co-' + r[0] + '" data-f="' + r[0] + '">' + r[1] + '</a>';
          })
          .join('');
      K.guard(e);
      try {
        root.scrollTop = 0;
        e.focus();
      } catch (x) {}
    } else title('Checkout · Pickathon 2027');
    return !bad.length;
  }
  /* Dec 21 (Zale: "bang on the errors in the credit card"): each failure says what happened and what to do, in plain words.
     A decline names the bank's reason (Stripe's own sentence, e.g. "Your card has insufficient funds."). A lost connection never
     says "nothing was charged": the page asks the ticket system whether the order went through before it says anything. */
  var DECL = {
    h: 'That payment did not go through. Nothing was charged.',
    b: 'Your passes are still held. Try another card or a wallet.',
  };
  function why(e) {
    var m = String(e || '')
      .replace(/^The card was declined:\s*/i, '')
      .replace(/\s*Use a different payment method to complete this purchase\.?/i, '')
      .replace(/\s+/g, ' ')
      .trim();
    // system wording the buyer can't act on gets the plain message alone (seen on the test FMS, Dec 21)
    if (!m || /^(http|server|state|Failed to fetch|NetworkError|Load failed|Invalid payment data|Payment was not completed)/i.test(m) || m.length > 160)
      return '';
    return m;
  }
  function declined(r) {
    r = r || {};
    S.busy = false;
    var p = $('#co-pay');
    p.removeAttribute('aria-busy');
    p.textContent = payLabel();
    p.disabled = false;
    var d = $('#co-declined'),
      w = why(r.error),
      h = DECL.h,
      b = (w ? w + ' ' : '') + DECL.b;
    if (r.auth) {
      h = 'Your bank didn\u2019t confirm this payment. Nothing was charged.';
      b = 'Your passes are still held. Try again and finish your bank\u2019s check, or use another card.';
    } else if (r.invalid) {
      h = 'Check your details. Nothing was charged.';
      b = (w || 'Something in the form needs a fix.') + ' Your passes are still held.';
    } else if (r.taken) {
      /* Dec 26 (platform-54): Stripe already took a payment for this order, so this never says "nothing was charged" and Pay stays off */
      S.taken = true;
      h = 'A payment for this order already went through.';
      b = 'Please don\u2019t pay again. Check your email or My Pickathon for your passes. Not there? Write to <a href="mailto:info@pickathon.com">info@pickathon.com</a> and we\u2019ll sort it out.';
      p.disabled = true;
    } else if (r.unsure) {
      h = 'We couldn\u2019t confirm your payment.';
      b =
        'The connection dropped before the ticket office answered. Don\u2019t pay again yet: check your email or My Pickathon in a few minutes. <button type="button" class="tk-pill tk-pill-sm" data-a="paycheck" style="margin-top:8px">Check again</button>';
      p.disabled = true;
    }
    d.innerHTML = '<b>' + h + '</b>' + (r.unsure || r.taken ? b : K.esc ? K.esc(b) : b);
    d.hidden = false;
    title(r.taken ? 'Already paid · Checkout' : 'Payment not taken · Checkout');
    try {
      d.scrollIntoView({ block: 'center' });
      d.focus();
    } catch (e) {}
  }
  function ready() {
    S.busy = false;
    var p = $('#co-pay');
    p.removeAttribute('aria-busy');
    p.textContent = payLabel();
    $('#co-live').textContent = '';
  }
  function walletAddr() {
    S.busy = false;
    var p = $('#co-pay');
    p.removeAttribute('aria-busy');
    p.textContent = payLabel();
    var d = $('#co-walletaddr');
    d.hidden = false;
    title('Finish your address · Checkout');
    try {
      d.scrollIntoView({ block: 'center' });
      d.focus();
    } catch (e) {}
  }
  function done(num) {
    S.busy = false;
    S.stage = 'done';
    S.num = num || '';
    clearInterval(timer);
    timer = null;
    forget(true);
    if (window.pkTestMode)
      try {
        // test mode: the passes land in My Pickathon on this device
        var mine = JSON.parse(localStorage.getItem('pk27mine') || '[]');
        (O.items || []).forEach(function (it) {
          if (it.qty && (it.unit !== 0 || it.id === 'child') && !/^(cup|plate|coozie|tools|student)$/.test(it.id))
            mine.push({ name: it.name, qty: it.qty, test: true });
        });
        localStorage.setItem('pk27mine', JSON.stringify(mine));
      } catch (e) {}
    render();
    root.scrollTop = 0;
    try {
      $('#co-h1').focus();
    } catch (e) {}
    try {
      if (K.clear && O.record) K.clear();
    } catch (e) {}
    var a = app();
    try {
      if (a) a.setState({ paid: true });
    } catch (e) {}
  }
  function submit(e) {
    e.preventDefault();
    if (!S || S.busy || S.stage !== 'pay') return;
    read();
    $('#co-declined').hidden = true;
    if (!check()) return;
    if (!S.orderId || !S.exp) {
      holdFailed();
      return;
    }
    if (left() <= 0) {
      expired();
      return;
    }
    if (S.codeBusy || codeWaiting()) return;
    S.busy = true;
    S.checked = false;
    var p = $('#co-pay');
    p.setAttribute('aria-busy', 'true');
    p.textContent = payLabel();
    $('#co-live').textContent = 'Paying. Do not close this page.';
    var req = {
      buyer: { email: String(S.v.email).trim(), first: '', last: '', address: null },
      paymentMethodId: null,
      plan: S.plan === '1' && !!O.hasPlan,
      subscribe: !!S.v.subscribe,
      termsAcceptedAt: S.ok.terms,
      paymentPlanTermsAcceptedAt: O.hasPlan && S.plan === '1' ? S.ok.plan : null,
    };
    var pr;
    try {
      pr = window.pkOrders.complete(S.orderId, req);
    } catch (x) {
      pr = Promise.reject(x);
    }
    Promise.resolve(pr).then(
      function (r) {
        if (!S || !root) return;
        if (r && r.ok) done(r.orderNumber);
        else if (r && r.incomplete) ready(); // Stripe shows what to fix inside its own fields
        else if (r && r.address) walletAddr();
        else if (r && r.expired) {
          ready();
          expired();
        } else if (r && r.soldOut) {
          ready();
          holdFailed(true);
        } else declined(r);
      },
      function () {
        if (S && root) payCheck();
      }
    );
  }
  /* the call failed (network, server): ask the ticket system what happened to this order before saying anything */
  function payCheck() {
    if (!S || !root) return;
    var g;
    try {
      g = window.pkOrders.get(S.orderId);
    } catch (e) {
      g = Promise.reject(e);
    }
    Promise.resolve(g).then(
      function (r) {
        if (!S || !root) return;
        if (r && r.status === 'completed') done(r.orderNumber || '');
        else if (r && r.status === 'held' && S.checked)
          // second look, still not paid: the first try did not go through
          declined({ error: 'The ticket office didn\u2019t finish your order.' });
        else if (r && r.status === 'held') {
          S.checked = true;
          declined({ unsure: true });
        }
        else if (r && r.status === 'expired') {
          ready();
          expired();
        } else declined({ unsure: true });
      },
      function () {
        if (S && root) declined({ unsure: true });
      }
    );
  }
  function close(restore, viaPop) {
    if (!root) return;
    if (S && S.stage === 'pay') {
      read();
      forget(false);
    }
    clearInterval(timer);
    timer = null;
    K.closeSheet(true);
    root.remove();
    root = null;
    S = null;
    O = null;
    var r = document.getElementById('root');
    if (r) {
      r.removeAttribute('inert');
      r.removeAttribute('aria-hidden');
    }
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('popstate', onPop);
    if (prevTitle) title(prevTitle);
    if (pushed && !viaPop) {
      pushed = false;
      var a = app();
      try {
        if (a) a._skipPop = 1;
        history.back();
      } catch (e) {}
    }
    pushed = false;
    K.where('tickets');
    if (restore && prevFocus && prevFocus.focus && document.contains(prevFocus)) {
      try {
        prevFocus.focus();
      } catch (e) {}
    }
  }
  function onPop() {
    if (reading && document.querySelector('.tk-scrim .co-read')) {
      // Back while reading the terms closes them, not Checkout
      reading = false;
      K.closeSheet();
      try {
        history.pushState({ pk: (history.state && history.state.pk) || 1, co: 1 }, '');
      } catch (e) {}
      return;
    }
    close(true, true);
  }
  function onKey(e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'co-code') {
      e.preventDefault();
      if (codeTyped()) useCode(codeTyped());
      return;
    }
    if (e.key === 'Tab' && root && !root.contains(document.activeElement) && !document.querySelector('.tk-scrim')) {
      e.preventDefault();
      var f = root.querySelector('button,input,a');
      if (f) f.focus();
    }
  }
  function click(e) {
    var b = e.target.closest ? e.target.closest('[data-a],[data-f]') : null;
    if (!b || !S) return;
    var f = b.getAttribute('data-f');
    if (f) {
      e.preventDefault();
      var t = $('#co-' + f);
      if (t) {
        t.scrollIntoView({ block: 'center' });
        t.focus();
      }
      return;
    }
    var a = b.getAttribute('data-a');
    if (a === 'back') {
      if (!S.busy) close(true);
      return;
    }
    if (a === 'testwallet') {
      if (!agreed()) return;
      var em = $('#co-email');
      if (em && !em.value) em.value = 'you@example.com';
      var fm = root.querySelector('form');
      if (fm) {
        if (fm.requestSubmit) fm.requestSubmit();
        else submit({ preventDefault: function () {} });
      }
      return;
    } // test mode: a wallet pays at once
    if (a === 'paycheck') {
      var pc = $('#co-declined');
      if (pc) pc.hidden = true;
      payCheck();
      return;
    }
    if (a === 'retry') {
      startHold('', false);
      return;
    }
    if (a === 'code') {
      S.codeOpen = !S.codeOpen;
      $('#co-codebox').hidden = !S.codeOpen;
      b.setAttribute('aria-expanded', S.codeOpen ? 'true' : 'false');
      if (S.codeOpen)
        try {
          $('#co-code').focus();
        } catch (x) {}
      return;
    }
    if (a === 'apply') {
      if (codeTyped()) useCode(codeTyped());
      else codeSay('Enter a code first.', true);
      return;
    }
    if (a === 'uncode') {
      useCode('');
      return;
    }
    if (a === 'read-terms' || a === 'read-plan') {
      e.preventDefault(); // inside the box's label: reading never ticks it
      readTerms(a.slice(5));
      return;
    }
    if (a === 'mine' || a === 'trip') {
      var ap = app();
      close(false, true);
      if (ap) {
        try {
          if (a === 'trip') ap.go('info');
          else ap.reset('mine');
        } catch (x) {}
      }
    }
  }
  function change(e) {
    if (!S) return;
    if (e.target.name === 'subscribe') {
      S.v.subscribe = e.target.checked;
      keep();
      return;
    }
    if (/^ok-/.test(e.target.name)) {
      setOk(e.target.name.slice(3), e.target.checked);
      return;
    }
    if (e.target.name === 'plan') {
      S.plan = e.target.value;
      keep();
      $('#co-pay').textContent = payLabel();
      var l = $('#co-ag-plan');
      if (l) l.hidden = S.plan !== '1';
      var sc = $('#co-sched');
      if (sc) sc.hidden = S.plan !== '1';
    }
  }
  function input(e) {
    if (S && e.target && e.target.name && S.stage === 'pay') {
      read();
      var f = $('#co-f-' + e.target.name);
      if (f && f.classList.contains('is-err')) {
        var r = FIELDS.filter(function (x) {
          return x[0] === e.target.name;
        })[0];
        if (r && r[2].test(e.target.value.trim())) {
          f.classList.remove('is-err');
          $('#co-e-' + r[0]).hidden = true;
          e.target.setAttribute('aria-invalid', 'false');
        }
      }
    }
  }
  function open(order, resume) {
    if (K.gate && K.gate()) {
      if (K.refresh) K.refresh();
      return false;
    } // no checkout on prices the ticket system did not send
    if (root) close(false);
    O = norm(order);
    var k = stored();
    prevFocus = document.activeElement;
    prevTitle = document.title;
    S = {
      stage: 'pay',
      v: Object.assign({}, k.v || {}),
      plan: O.hasPlan && k.plan === '1' ? '1' : '0',
      busy: false,
      expired: false,
      failed: false,
      orderId: '',
      exp: 0,
      ok: { terms: '', plan: '' },
    };
    root = document.createElement('div');
    root.id = 'pk-co';
    root.className = 'tk2';
    root.setAttribute('aria-label', 'Checkout');
    /* Dec 20 (Zale): on laptops the pay page is the last step of the ticket path: the Review step's photo on the left behind the order */
    try {
      var ph = (window.__pkTkImg || {}).ckout;
      if (ph) root.style.setProperty('--co-ph', 'url("' + new URL(ph, document.baseURI).href + '")');
    } catch (x) {}
    document.body.appendChild(root);
    var r = document.getElementById('root');
    if (r) {
      r.setAttribute('inert', '');
      r.setAttribute('aria-hidden', 'true');
    }
    document.documentElement.style.overflow = 'hidden';
    root.addEventListener('click', click);
    root.addEventListener('change', change);
    root.addEventListener('input', input);
    root.addEventListener('submit', submit);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('popstate', onPop);
    try {
      history.pushState({ pk: (history.state && history.state.pk) || 1, co: 1 }, '');
      pushed = true;
    } catch (e) {
      pushed = false;
    }
    render();
    K.where('checkout');
    if (resume && k.orderId) {
      // same order, same clock: ask for it again
      S.orderId = k.orderId;
      S.exp = k.exp || 0;
      keep();
      tick();
      var g;
      try {
        g = window.pkOrders.get(k.orderId);
      } catch (e) {
        g = Promise.reject(e);
      }
      Promise.resolve(g).then(
        function (r) {
          if (!S || !root) return;
          if (r && r.status === 'completed') done(r.orderNumber || '');
          else if (r && (r.status === 'held' || r.status === 'expired') && r.expiresAt) setHold(r, false);
          else startHold('', false);
        },
        function () {
          if (S && root && !S.exp) holdFailed();
        }
      );
    } else {
      keep();
      startHold('', false);
    }
    timer = setInterval(tick, 1000);
    try {
      $('#co-h1').focus({ preventScroll: true });
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) tick();
  });
  window.addEventListener('pageshow', function () {
    tick();
  });
  window.__pkCheckout = {
    agreed: function () {
      return !!S && !S.codeBusy && !codeWaiting() && agreed();
    }, // the wallet buttons ask before they open Apple Pay or Google Pay
    open: function (order) {
      open(order, false);
    },
    resume: function () {
      var k = stored();
      if (!k.open || root) return false;
      var o = K.order();
      if (!o.ready) {
        forget(false);
        return false;
      }
      open(o, true);
      return true;
    }, // after a reload: same order, same details, the same clock
    show: function (stage) {
      // staff and test hook: 'error' (declined), 'late' (two minutes left), 'expired', 'done'
      if (!S || !root) return;
      if (stage === 'error') {
        declined();
        return;
      }
      if (stage === 'wallet') {
        walletAddr();
        return;
      }
      if (stage === 'soldout') {
        holdFailed(true);
        return;
      }
      if (stage === 'plan' && O.hasPlan) {
        var pi = root.querySelector('input[name=plan][value="1"]');
        if (pi) {
          pi.checked = true;
          change({ target: pi });
        }
        return;
      }
      if (stage === 'free') {
        O.free = true;
        O.hasPlan = false;
        O.totalS = K.money(0);
        O.totalNum = 0;
        render();
        return;
      }
      if (stage === 'code') {
        S.codeOpen = true;
        render();
        return;
      }
      if (stage === 'late') {
        S.exp = Date.now() + (LATE - 2) * 1000;
        tick();
        return;
      }
      if (stage === 'expired') {
        S.exp = Date.now() - 1000;
        tick();
        return;
      }
      if (stage === 'done') {
        read();
        if (!S.v.email) S.v.email = 'you@example.com';
        done('');
      }
    },
    close: function () {
      close(true);
    },
  };
})();
