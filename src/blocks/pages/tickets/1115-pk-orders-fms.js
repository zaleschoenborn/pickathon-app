/* CHECKOUT ON THE TEST TICKET SYSTEM (Site Build, Dec 10 2026). Runs only when ?fms=test is on (window.pkFms, set by
   start/0029-fms-test-switch.js); otherwise this block does nothing and Checkout keeps its preview ending.

   Two parts, both used by 1120-pk-checkout.js:
   1. window.pkOrders: the four order calls (start, get, recover, complete), here sent to the test FMS's public routes
      (PublicCheckoutController in the FMS repo, railway-test branch). Same names and shapes as the preview in 1120.
   2. window.pkStripe: Stripe's own Address and card fields, mounted in the two labeled blocks Checkout already draws
      (#pk-stripe-address, #pk-stripe-payment), and turned into a payment method when the buyer pays. Card details go
      straight from the buyer's browser to Stripe; neither this site nor the FMS ever sees them.
   The Stripe key is the test publishable key the FMS sends with each hold (never a secret key).
   Discount codes (Dec 26, platform-48): discount(id, code) puts one code on the held order, an empty code takes it off; every hold then
   carries discount (cents) and discountCode. Payment plans (Dec 21, design_home): the plan choice goes to the FMS as plan: true and the
   FMS builds the same schedule the pay page shows (PublicCheckoutController::schedule, branch checkout-errors-dec21). */
(function () {
  'use strict';
  var F = window.pkFms;
  if (!F) return;
  window.PK_TICKETS = window.PK_TICKETS || {};
  window.PK_TICKETS.checkoutPreview = true; // open Checkout here instead of handing the order to WordPress

  /* ---------- 1. the order calls ---------- */
  function call(method, path, body) {
    return fetch(F.base + path, {
      method: method,
      headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'omit',
    }).then(function (r) {
      return r
        .json()
        .catch(function () {
          return {};
        })
        .then(function (j) {
          j = j || {};
          j._status = r.status;
          return j;
        });
    });
  }
  function hold(r) {
    // 409 with soldOut: part of the order sold out while holding; any other error rejects (the page offers to try again)
    if (r._status === 409 && r.soldOut) return { soldOut: true };
    if (r._status !== 200) throw new Error(r.error || 'http ' + r._status);
    if (r.stripeKey) key(r.stripeKey);
    if (typeof r.total === 'number') total(r.total);
    return r;
  }
  window.pkOrders = {
    live: true,
    start: function (request) {
      return call('POST', '/orders', {
        items: (request.items || []).filter(function (i) {
          return i.code && i.qty > 0;
        }),
      }).then(hold);
    },
    get: function (id) {
      return call('GET', '/orders/' + encodeURIComponent(id)).then(function (r) {
        if (r._status === 404) return { id: id, status: 'gone' };
        return hold(r);
      });
    },
    recover: function (id) {
      return call('POST', '/orders', { recoveredOrderId: id }).then(hold);
    },
    /* -> the hold with the code on it (or off it), { codeError: 'why not' } with the order left as it was, or { expired: true } */
    discount: function (id, code) {
      return call('POST', '/orders/' + encodeURIComponent(id) + '/discount', { code: code }).then(function (r) {
        if (r._status === 409 && r.expired) return { expired: true };
        if (r.paymentTaken) return { taken: true, error: r.error || '' };
        if (r.codeInvalid || r.codeNotForOrder || r.codeUsedUp) return { codeError: r.error || 'That code can’t be used on this order.' };
        return hold(r);
      });
    },
    complete: function (id, request) {
      var url = '/orders/' + encodeURIComponent(id) + '/complete';
      return Promise.resolve(window.pkStripe.collect())
        .then(function (c) {
          if (c.incomplete) return { ok: false, incomplete: true };
          if (c.needAddress) return { ok: false, address: true };
          var body = {
            buyer: { email: request.buyer.email, first: c.first, last: c.last, address: c.address },
            paymentMethodId: c.paymentMethodId || null,
            subscribe: !!request.subscribe,
            plan: !!request.plan,
            termsAcceptedAt: request.termsAcceptedAt || null,
            paymentPlanTermsAcceptedAt: request.paymentPlanTermsAcceptedAt || null,
          };
          return call('POST', url, body).then(function (r) {
            if (r._status === 402 && r.actionRequired) {
              // the bank's own check (3-D Secure) runs in Stripe's window, then the FMS finishes the same payment
              return window.pkStripe.next(r.clientSecret).then(function (n) {
                if (!n.ok) return { ok: false, declined: true, auth: true, error: n.error || '' };
                body.paymentMethodId = null;
                body.paymentIntentId = r.paymentIntentId;
                return call('POST', url, body);
              });
            }
            return r;
          });
        })
        .then(function (r) {
          /* Dec 21 (design_home): every answer the FMS gives gets its own meaning, not "declined" for all */
          if (r.incomplete || r.address) return r;
          if (r.ok) return { ok: true, orderNumber: r.orderNumber };
          if (window.pkStripe.reset) window.pkStripe.reset(); // a wallet payment method that failed is not reused
          if (r.paymentTaken) return { ok: false, taken: true, error: r.error || '' }; // Dec 26 (platform-54): the bank already paid this order for another amount
          if (r.auth) return r;
          if (r._status >= 500 || !r._status) throw new Error(r.error || 'server');
          if (r._status === 409 && r.expired) return { ok: false, expired: true };
          if (/sold out/i.test(r.error || '')) return { ok: false, soldOut: true, error: r.error };
          if (r._status === 400) return { ok: false, invalid: true, error: r.error || '' };
          if (/status: requires_action/i.test(r.error || '')) return { ok: false, declined: true, auth: true, error: '' };
          if (/not in progress/i.test(r.error || '')) throw new Error('state'); // already paid or closed: Checkout asks get() what happened
          return { ok: false, declined: true, error: r.error || '' };
        });
    },
  };

  /* ---------- 2. Stripe's fields ---------- */
  /* Dec 21 (Zale: "the address needs to always be there ... a core part of every fill out", and from Apple and Google too):
     - Card: Stripe's Address Element (billing, first and last name, street with Stripe's own address autocomplete, which is on
       because it shares one Elements group with the Payment Element). Pay waits until the address is complete.
     - Apple Pay / Google Pay: Stripe's Express Checkout Element with billingAddressRequired and emailRequired, so the wallet sheet
       hands back the full billing address. A wallet that still leaves part of it out opens the address form instead of paying.
     - Every paid order sends the FMS one full address { line1, line2, city, state, postal_code, country } plus first and last. */
  var stripe = null,
    elements = null,
    address = null,
    card = null,
    express = null,
    elementsX = null, // the wallet buttons' own group, so a wallet payment never waits on the empty card and address boxes
    amount = 0,
    W = null, // the wallet's payment method and billing details, waiting for Pay
    gotKey,
    keyP = new Promise(function (res) {
      gotKey = res;
    });
  function key(k) {
    if (gotKey) gotKey(k);
    gotKey = null;
  }
  function total(cents) {
    amount = cents;
    [elements, elementsX].forEach(function (g) {
      if (g && cents > 0)
        try {
          g.update({ amount: cents });
        } catch (e) {}
    });
  }
  var jsP = null;
  function stripeJs() {
    if (window.Stripe) return Promise.resolve();
    if (!jsP)
      jsP = new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = 'https://js.stripe.com/v3/';
        s.onload = res;
        s.onerror = rej;
        document.head.appendChild(s);
      });
    return jsP;
  }
  var LOOK = {
    theme: 'night',
    variables: {
      colorPrimary: '#F2CF62',
      colorBackground: '#221E20',
      colorText: '#F2EDE3',
      colorTextSecondary: '#CFC9BC',
      colorDanger: '#FF9C86',
      borderRadius: '8px',
      fontSizeBase: '16px',
    },
    rules: { '.Input': { border: '1.5px solid #8E8386' }, '.Label': { color: '#CFC9BC' } },
  };
  function plain(el) {
    // the dashed "Stripe loads here" box becomes a plain slot for Stripe's own fields
    el.innerHTML = '';
    el.className = 'co-stripe-live';
    el.style.cssText = 'display:block;width:100%;margin-top:10px';
  }
  /* one address shape for the FMS, from either source */
  function addr(ad) {
    ad = ad || {};
    return {
      line1: ad.line1 || '',
      line2: ad.line2 || '',
      city: ad.city || '',
      state: ad.state || '',
      postal_code: ad.postal_code || '',
      country: ad.country || 'US',
    };
  }
  /* a full billing address: street, city, postal code and country, and a state where the country has them (US, CA) */
  function full(a) {
    return !!(a && a.line1 && a.city && a.postal_code && a.country && (!/^(US|CA)$/.test(a.country) || a.state));
  }
  function names(v) {
    v = v || {};
    if (v.firstName || v.lastName) return { first: v.firstName || '', last: v.lastName || v.firstName || '' };
    var nm = String(v.name || '').trim().split(/\s+/);
    return { first: nm[0] || '', last: nm.slice(1).join(' ') || nm[0] || '' };
  }
  function addrShown(on, root) {
    var a = (root || document).querySelector('#pk-stripe-address'),
      sec = a && (a.closest('section') || a);
    if (sec) sec.hidden = !on;
  }
  window.pkStripe = {
    mount: function (root) {
      var a = root.querySelector('#pk-stripe-address'),
        p = root.querySelector('#pk-stripe-payment'),
        x = root.querySelector('#pk-stripe-express'),
        or = root.querySelector('#co-or'),
        h = root.querySelector('#co-h-p');
      W = null;
      // the wallet row and "or pay by card" show only once Stripe says this device has a wallet
      if (x) x.hidden = true;
      if (or) or.hidden = true;
      if (h && !/Nothing/.test(h.textContent)) h.hidden = true;
      var n = root.querySelector('.co-prev');
      if (n)
        n.textContent =
          'Test ticket system: this order is real there, paid in Stripe test mode. Use the test card 4242 4242 4242 4242, any future date, any security code. No money moves.';
      if (!a || !p) return;
      plain(a);
      plain(p);
      if (x) plain(x);
      a.textContent = p.textContent = 'Loading Stripe…';
      Promise.all([keyP, stripeJs()]).then(
        function (v) {
          if (!document.contains(a)) return; // Checkout redrew; the next mount takes over
          if (!stripe) stripe = window.Stripe(v[0]);
          elements = stripe.elements({
            mode: 'payment',
            amount: Math.max(amount, 50),
            currency: 'usd',
            paymentMethodCreation: 'manual',
            paymentMethodTypes: ['card'], // card only: the dashboard's Cash App, Klarna and Affirm stay off this form (seen Dec 21)
            appearance: LOOK,
          });
          address = elements.create('address', {
            mode: 'billing',
            allowedCountries: ['US', 'CA'],
            autocomplete: { mode: 'automatic' }, // Stripe's own Google address search; on because the card field shares this group
            display: { name: 'split' }, // first and last name in their own boxes
            fields: { phone: 'never' },
          });
          // the card field is card only: Apple Pay and Google Pay live on the wallet buttons, which can require the full address
          card = elements.create('payment', {
            layout: 'tabs',
            wallets: { applePay: 'never', googlePay: 'never', link: 'never' },
            fields: { billingDetails: { name: 'never', email: 'never', phone: 'never', address: 'never' } }, // the Address Element has them
          });
          a.textContent = p.textContent = '';
          address.mount(a);
          card.mount(p);
          if (x) {
            elementsX = stripe.elements({
              mode: 'payment',
              amount: Math.max(amount, 50),
              currency: 'usd',
              paymentMethodCreation: 'manual',
              paymentMethodTypes: ['card'],
              appearance: LOOK,
            });
            express = elementsX.create('expressCheckout', {
              billingAddressRequired: true,
              emailRequired: true,
              paymentMethods: { applePay: 'always', googlePay: 'always', link: 'never', paypal: 'never', amazonPay: 'never', klarna: 'never' },
              buttonType: { applePay: 'buy', googlePay: 'buy' },
              buttonHeight: 48,
              layout: { maxColumns: 2, maxRows: 1, overflow: 'auto' },
            });
            express.on('ready', function (e) {
              var any = !!(e && e.availablePaymentMethods && (e.availablePaymentMethods.applePay || e.availablePaymentMethods.googlePay));
              x.hidden = !any;
              if (or) or.hidden = !any;
              if (h && !/Nothing/.test(h.textContent)) h.hidden = !any;
            });
            express.on('click', function (e) {
              // Dec 26: no wallet sheet until the terms boxes are ticked
              if (window.__pkCheckout && !window.__pkCheckout.agreed()) {
                if (e.reject) e.reject();
                return;
              }
              e.resolve({ billingAddressRequired: true, emailRequired: true });
            });
            express.on('confirm', function (e) {
              var bd = e.billingDetails || {},
                fail = function () {
                  try {
                    e.paymentFailed({ reason: 'fail' });
                  } catch (z) {}
                };
              elementsX.submit().then(function (sub) {
                if (sub.error) return fail();
                return stripe.createPaymentMethod({ elements: elementsX, params: { billing_details: bd } }).then(function (pm) {
                  if (pm.error) return fail();
                  W = { id: pm.paymentMethod.id, bd: bd, type: e.expressPaymentType || '' };
                  // the wallet's email fills ours when it is empty, then Checkout pays as if Pay was tapped
                  var em = root.querySelector('#co-email');
                  if (em && !em.value && bd.email) {
                    em.value = bd.email;
                    em.dispatchEvent(new Event('input', { bubbles: true }));
                  }
                  var f = (em && em.form) || root.querySelector('form');
                  if (f && f.requestSubmit) f.requestSubmit();
                });
              }, fail);
            });
            express.mount(x);
          }
        },
        function () {
          a.textContent = p.textContent = 'Stripe didn’t load. Check your connection and reload.';
        }
      );
    },
    /* -> { paymentMethodId, first, last, address } or { incomplete: true } (Stripe shows what to fix in its own fields)
          or { needAddress: true } (a wallet left part of the address out: Checkout shows the address form, the wallet stays the payment) */
    collect: function () {
      if (!amount) return { paymentMethodId: null, first: '', last: '', address: null }; // a $0 order: nothing to pay
      if (!elements) return { incomplete: true };
      if (W) {
        var wa = addr(W.bd.address),
          wn = names({ name: W.bd.name });
        if (full(wa) && wn.first) return { paymentMethodId: W.id, first: wn.first, last: wn.last, address: wa, wallet: W.type };
        // the wallet's address is short: the buyer finishes it in the address form, then taps Pay
        addrShown(true);
        return address.getValue().then(function (v) {
          var fa = addr((v.value || {}).address),
            fn = names(v.value);
          if (v.complete && full(fa)) return { paymentMethodId: W.id, first: fn.first || wn.first, last: fn.last || wn.last, address: fa, wallet: W.type };
          return { needAddress: true };
        });
      }
      return elements.submit().then(function (s) {
        if (s.error) return { incomplete: true };
        return address.getValue().then(function (v) {
          var ad = addr((v.value || {}).address),
            nm = names(v.value);
          if (!v.complete || !full(ad) || !nm.first) return { incomplete: true }; // Stripe marks the empty boxes
          return stripe
            .createPaymentMethod({
              elements: elements,
              params: { billing_details: { name: (nm.first + ' ' + nm.last).trim(), address: ad } },
            })
            .then(function (pm) {
              if (pm.error) return { incomplete: true };
              return { paymentMethodId: pm.paymentMethod.id, first: nm.first, last: nm.last, address: ad };
            });
        });
      });
    },
    /* after a decline the wallet's payment method is spent: the next try starts fresh */
    reset: function () {
      W = null;
    },
    next: function (clientSecret) {
      return stripe.handleNextAction({ clientSecret: clientSecret }).then(
        function (r) {
          return { ok: !r.error, error: (r.error && r.error.message) || '' };
        },
        function () {
          return { ok: false, error: '' };
        }
      );
    },
  };
  window.pkStripe._t = { addr: addr, full: full, names: names }; // for the checkout tests
})();
