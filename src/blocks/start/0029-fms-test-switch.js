/* TEST TICKET SYSTEM SWITCH (Zale, Dec 10 2026: "build it, behind a test switch").
   ?fms=test turns it on for this browser; ?fms=0 turns it off. While on, the Tickets page reads its prices and sold-out
   states from the test copy of the ticket system (FMS) on Railway, and Checkout holds and pays there for real, with Stripe
   in test mode: only Stripe's test cards work and no money moves. Never on for the public: nothing turns it on but the address.
   Sets window.pkFms = { base } (read by 0030-ticket-feed-map.js and 1115-pk-orders-fms.js), or null when off. */
(function () {
  var BASE = 'https://pickathon-fms-production.up.railway.app/api/public';
  var m = (location.search + location.hash).match(/[?&]fms=(test|0)\b/),
    on = false;
  try {
    if (m) {
      if (m[1] === 'test') {
        localStorage.setItem('pk27fms', 'test');
        localStorage.removeItem('pk27test'); // the pretend checkout (?test=1) and the real test one never run together
      } else localStorage.removeItem('pk27fms');
    }
    on = localStorage.getItem('pk27fms') === 'test';
  } catch (e) {}
  window.pkFms = on ? { base: BASE } : null;
  if (!on) return;
  function strip() {
    if (document.getElementById('pk-fms-strip')) return;
    var d = document.createElement('div');
    d.id = 'pk-fms-strip';
    d.setAttribute('role', 'status');
    d.style.cssText =
      'position:fixed;left:0;right:0;top:0;z-index:2147483000;background:#E8C547;color:#2B2628;font:800 11px/1 "Bricolage Grotesque",sans-serif;letter-spacing:.08em;padding:4px 10px;text-align:center';
    d.innerHTML = 'TEST TICKET SYSTEM · STRIPE TEST CARDS ONLY · <a href="?fms=0" style="color:#2B2628">TURN OFF</a>';
    document.body.appendChild(d);
  }
  if (document.body) strip();
  else document.addEventListener('DOMContentLoaded', strip);
})();
