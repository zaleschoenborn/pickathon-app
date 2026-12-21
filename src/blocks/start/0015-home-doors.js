/* Home doors (Zale, Dec 20 18:12-18:20, design_studio; R022): every card on Home looks like the page it opens.
   - Before they were big: one button, "Watch all N discoveries" (the Discoveries series); the 2027 lineup button leaves this section.
   - Summer camp for your soul: each experience card carries its Farm guide's glass lockup (cream icon tile, THE FARM · 2027, the guide
     name), so tapping it reads as opening into that guide. Home's own markup is untouched; this layer only adds and restyles. */
(function () {
  var CSS =
    '#pkh2 .h2-s5 [data-h2="alldisc"]{display:none!important}' +
    /* the experience card's foot: the guide lockup */
    '#pkh2 .h2-xcb2 .h2-xlo{display:flex!important;flex-direction:column;gap:8px}' +
    '#pkh2 .h2-xcb2 .ds-dl{display:flex;align-items:center;gap:12px;margin:0}' +
    '#pkh2 .h2-xcb2 .ds-dl .ds-dtile{flex:0 0 auto;width:44px;height:44px;border-radius:12px;background:#F2EDE3;display:grid;place-items:center;color:#2B2628}' +
    '#pkh2 .h2-xcb2 .ds-dl .ds-dtile svg{width:26px!important;height:26px!important;color:#2B2628!important;stroke:currentColor}' +
    'html body #pkh2 .h2-xcb2 .ds-dl .ds-dk:not(#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d){display:block;font:700 12px/1.1 "Bricolage Grotesque",sans-serif!important;letter-spacing:.14em;text-transform:uppercase;color:#F2CF62}' +
    'html body #pkh2 .h2-xcb2 .ds-dl .ds-dn:not(#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d){display:block;margin-top:3px;font:400 24px/1 "Pickathon 2014",sans-serif!important;text-transform:uppercase;letter-spacing:.02em;color:#F2EDE3}' +
    'html body #pkh2 .h2-xcb2.ds-door .h2-xt:not(#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d#d){display:none!important}' +
    '#pkh2 .h2-xcb2 .h2-xb2{font-size:16px!important;line-height:1.4!important}';
  function tick() {
    var root = document.getElementById('pkh2'); if (!root) return;
    if (!document.getElementById('ds-doors-css')) { var s = document.createElement('style'); s.id = 'ds-doors-css'; s.textContent = CSS; document.head.appendChild(s); }
    /* Discoveries: name the series and its size on the one button */
    var wd = root.querySelectorAll('.h2-s5 [data-h2="watchdisc"]'), W = window.__pkDiscList;
    try { if (typeof W === 'function') W = W(); } catch (e) { W = null; }
    var n = W && W.length ? W.filter(function (v) { return v && v.u; }).length : 0;
    [].forEach.call(wd, function (b) { var t = n ? 'Watch all ' + n + ' discoveries' : 'Watch all discoveries'; if (b.textContent !== t) b.textContent = t; });
    /* experience cards: the Farm guide lockup */
    [].forEach.call(root.querySelectorAll('.h2-xcb2'), function (b) {
      if (b.querySelector('.ds-dl')) return;
      var lo = b.querySelector('.h2-xlo'), t = b.querySelector('.h2-xt'); if (!lo || !t) return;
      var nm = (t.textContent || '').trim(); if (!nm) return;
      var ic = t.querySelector('svg');
      var dl = document.createElement('span'); dl.className = 'ds-dl';
      var tile = document.createElement('span'); tile.className = 'ds-dtile'; if (ic) tile.appendChild(ic.cloneNode(true));
      var tx = document.createElement('span'); tx.innerHTML = '<span class="ds-dk">' + (/see it all/i.test(nm) ? 'Pendarvis Farm' : 'The Farm \u00b7 2027') + '</span><span class="ds-dn"></span>';
      tx.querySelector('.ds-dn').textContent = nm;
      dl.appendChild(tile); dl.appendChild(tx); lo.insertBefore(dl, lo.firstChild); b.classList.add('ds-door');
    });
  }
  setInterval(tick, 500);
})();
