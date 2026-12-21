/* CHECKOUT ON THE TEST TICKET SYSTEM (Site Build, Dec 10 2026). Runs only when ?fms=test is on (window.pkFms, set by
   start/0029-fms-test-switch.js); otherwise this block does nothing and Checkout keeps its preview ending.

   Two parts, both used by 1120-pk-checkout.js:
   1. window.pkOrders: the four order calls (start, get, recover, complete), here sent to the test FMS's public routes
      (PublicCheckoutController in the FMS repo, railway-test branch). Same names and shapes as the preview in 1120.
   2. window.pkStripe: Stripe's own Address and card fields, mounted in the two labeled blocks Checkout already draws
      (#pk-stripe-address, #pk-stripe-payment), and turned into a payment method when the buyer pays. Card details go
      straight from the buyer's browser to Stripe; neither this site nor the FMS ever sees them.
   The Stripe key is the test publishable key the FMS sends with each hold (never a secret key).
   Not in this pass: discount codes. Payment plans (Dec 21, design_home): the plan choice goes to the FMS as plan: true and the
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
    complete: function (id, request) {
      var url = '/orders/' + encodeURIComponent(id) + '/complete';
      return Promise.resolve(window.pkStripe.collect())
        .then(function (c) {
          if (c.incomplete) return { ok: false, incomplete: true };
          var body = {
            buyer: { email: request.buyer.email, first: c.first, last: c.last, address: c.address },
            paymentMethodId: c.paymentMethodId || null,
            subscribe: !!request.subscribe,
            plan: !!request.plan,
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
          if (r.incomplete || r.auth) return r;
          if (r.ok) return { ok: true, orderNumber: r.orderNumber };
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
  var stripe = null,
    elements = null,
    address = null,
    card = null,
    amount = 0,
    wallet = false,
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
    if (elements && cents > 0)
      try {
        elements.update({ amount: cents });
      } catch (e) {}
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
  window.pkStripe = {
    mount: function (root) {
      var a = root.querySelector('#pk-stripe-address'),
        p = root.querySelector('#pk-stripe-payment');
      ['#pk-stripe-express', '#co-or'].forEach(function (s) {
        var e = root.querySelector(s);
        if (e) e.hidden = true;
      });
      var h = root.querySelector('#co-h-p');
      if (h && !/Nothing/.test(h.textContent)) h.hidden = true;
      var n = root.querySelector('.co-prev');
      if (n)
        n.textContent =
          'Test ticket system: this order is real there, paid in Stripe test mode. Use the test card 4242 4242 4242 4242, any future date, any security code. No money moves.';
      if (!a || !p) return;
      plain(a);
      plain(p);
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
            paymentMethodTypes: ['card'],
            appearance: LOOK,
          });
          wallet = false;
          address = elements.create('address', { mode: 'billing', allowedCountries: ['US', 'CA'] });
          /* Dec 12 (Zale): Apple Pay and Google Pay on (they show where the device has them and the domain is registered with Stripe); Link off, so the form is card and wallets only, no Bank or Klarna tabs */
          card = elements.create('payment', { layout: 'tabs', wallets: { applePay: 'auto', googlePay: 'auto', link: 'never' } });
          a.textContent = p.textContent = '';
          address.mount(a);
          card.mount(p);
          /* Dec 12 (Zale): Apple Pay and Google Pay already hold the billing address, so picking one hides and drops our address form */
          var aSec = a.closest('section') || a;
          card.on('change', function (e) {
            var w = !!(e && e.value && /^(apple_pay|google_pay)$/.test(e.value.type));
            if (w === wallet) return;
            wallet = w;
            aSec.hidden = w;
            if (w) address.unmount();
            else address.mount(a);
          });
        },
        function () {
          a.textContent = p.textContent = 'Stripe didn’t load. Check your connection and reload.';
        }
      );
    },
    /* -> { paymentMethodId, first, last, address } or { incomplete: true } (Stripe shows what to fix in its own fields) */
    collect: function () {
      if (!amount) return { paymentMethodId: null, first: '', last: '', address: null }; // a $0 order: nothing to pay
      if (!elements) return { incomplete: true };
      return elements.submit().then(function (s) {
        if (s.error) return { incomplete: true };
        if (wallet)
          return stripe.createPaymentMethod({ elements: elements }).then(function (pm) {
            if (pm.error) return { incomplete: true };
            var bd = pm.paymentMethod.billing_details || {},
              ad = bd.address || {},
              nm = String(bd.name || '').trim().split(/\s+/);
            return {
              paymentMethodId: pm.paymentMethod.id,
              first: nm[0] || '',
              last: nm.slice(1).join(' ') || nm[0] || '',
              address: {
                line1: ad.line1 || '',
                line2: ad.line2 || '',
                city: ad.city || '',
                state: ad.state || '',
                postal_code: ad.postal_code || '',
                country: ad.country || 'US',
              },
            };
          });
        return address.getValue().then(function (v) {
          var nm = String((v.value || {}).name || '').trim().split(/\s+/),
            ad = (v.value || {}).address || {};
          return stripe.createPaymentMethod({ elements: elements }).then(function (pm) {
            if (pm.error) return { incomplete: true };
            return {
              paymentMethodId: pm.paymentMethod.id,
              first: nm[0] || '',
              last: nm.slice(1).join(' ') || nm[0] || '',
              address: {
                line1: ad.line1 || '',
                line2: ad.line2 || '',
                city: ad.city || '',
                state: ad.state || '',
                postal_code: ad.postal_code || '',
                country: ad.country || 'US',
              },
            };
          });
        });
      });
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
})();
