/* Phone copies of every other oversized site photo (Site Build; the list at the end is written by tools/phone_copies_all.py).
   On a phone (shorter screen side under 600 px) each listed photo, in an <img> or an inline background-image, loads its WebP copy
   sized to 2.5x the largest box a phone shows it in (sharp on every current phone); a copy that fails to load falls back to the original. Tablets and desktops keep
   the originals. Code that writes a photo's address itself should ask window.__pkPhonePhoto(address) for it: the swap below comes after
   the page is drawn, and by then a phone may have asked for the big photo too. The i/ JPGs with their own copies (0060 m/ list, 0705 pf/ list) are not repeated here. */
(function (M) {
  window.__pkPhonePhoto = function (u) {
    return u;
  };
  try {
    if (!(Math.min(screen.width, screen.height) < 600)) return;
  } catch (e) {
    return;
  }
  function rel(u) {
    var a = String(u || '').replace(location.origin + location.pathname.replace(/[^\/]*$/, ''), '');
    var m = a.split(/[?#]/)[0];
    return M[m] ? m : '';
  }
  window.__pkPhonePhoto = function (u) {
    return M[rel(u)] || u;
  };
  function img(im) {
    if (im.dataset.ppo) return;
    var s = im.getAttribute('src'),
      r = s && rel(s);
    if (!r) return;
    im.dataset.ppo = s;
    im.setAttribute('src', M[r]);
  }
  function bg(el) {
    var st = el.getAttribute('style');
    if (!st || st.indexOf('url(') < 0) return;
    var n = st.replace(/url\((['"]?)([^'")]+)\1\)/g, function (all, q, u) {
      var r = rel(u);
      return r ? 'url(' + q + M[r] + q + ')' : all;
    });
    if (n !== st) el.setAttribute('style', n);
  }
  function scan(n) {
    if (n.nodeType !== 1) return;
    if (n.tagName === 'IMG') img(n);
    else if (n.hasAttribute('style')) bg(n);
    if (n.querySelectorAll) {
      n.querySelectorAll('img[src]').forEach(img);
      n.querySelectorAll('[style*="url("]').forEach(bg);
    }
  }
  new MutationObserver(function (rs) {
    rs.forEach(function (r) {
      if (r.type === 'attributes') {
        if (r.attributeName === 'src' && r.target.tagName === 'IMG') {
          if (r.target.dataset.ppo && r.target.getAttribute('src') !== M[rel(r.target.dataset.ppo)])
            delete r.target.dataset.ppo;
          img(r.target);
        } else if (r.attributeName === 'style') bg(r.target);
      } else r.addedNodes.forEach(scan);
    });
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'style'] });
  scan(document.documentElement);
  document.addEventListener(
    'error',
    function (e) {
      var t = e.target;
      if (t && t.tagName === 'IMG' && t.dataset.ppo && /\/pp\//.test(t.src)) {
        var o = t.dataset.ppo;
        t.dataset.ppo = 'x';
        t.setAttribute('src', o);
      }
    },
    true
  );
})({
  'i/68.jpg': 'pp/i/68.webp',
  'i/78.jpg': 'pp/i/78.webp',
  'i/93.jpg': 'pp/i/93.webp',
  'i/farm27/pho-0032753.webp': 'pp/i/farm27/pho-0032753.webp',
  'i/farm27/pho-0041190.webp': 'pp/i/farm27/pho-0041190.webp',
  'i/farm27/pho-0041194.webp': 'pp/i/farm27/pho-0041194.webp',
  'i/farm27/pho-0041331.webp': 'pp/i/farm27/pho-0041331.webp',
  'i/farm27/pho-0041383.webp': 'pp/i/farm27/pho-0041383.webp',
  'i/gp/pho-0041055.webp': 'pp/i/gp/pho-0041055.webp',
  'i/gp/pho-0041185.webp': 'pp/i/gp/pho-0041185.webp',
  'i/gp/pho-0041199.webp': 'pp/i/gp/pho-0041199.webp',
  'i/gp/pho-0041243.webp': 'pp/i/gp/pho-0041243.webp',
  'i/gp/pho-0041381.webp': 'pp/i/gp/pho-0041381.webp',
  'i/gp/pho-0041474.webp': 'pp/i/gp/pho-0041474.webp',
  'i/gp/pho-0041497.webp': 'pp/i/gp/pho-0041497.webp',
  'i/gp/pho-0041541.webp': 'pp/i/gp/pho-0041541.webp',
  'i/gp/pho-0041547.webp': 'pp/i/gp/pho-0041547.webp',
  'i/gp/pho-0041555.webp': 'pp/i/gp/pho-0041555.webp',
  'i/gp/pho-0041586.webp': 'pp/i/gp/pho-0041586.webp',
  'i/gp/pho-0041596.webp': 'pp/i/gp/pho-0041596.webp',
  'i/gp/pho-0042078.webp': 'pp/i/gp/pho-0042078.webp',
  'i/gp/pho-0042274.webp': 'pp/i/gp/pho-0042274.webp',
  'i/gp/pho-0042424.webp': 'pp/i/gp/pho-0042424.webp',
  'i/gp/pho-0042453.webp': 'pp/i/gp/pho-0042453.webp',
  'i/gp/pho-0042481.webp': 'pp/i/gp/pho-0042481.webp',
  'i/gp/pho-0042488.webp': 'pp/i/gp/pho-0042488.webp',
  'i/gp/pho-0042576.webp': 'pp/i/gp/pho-0042576.webp',
  'i/gp/pho-0042596.webp': 'pp/i/gp/pho-0042596.webp',
  'i/gp/pho-0042602.webp': 'pp/i/gp/pho-0042602.webp',
  'i/gp/pho-0042662.webp': 'pp/i/gp/pho-0042662.webp',
  'i/gp/pho-0042672.webp': 'pp/i/gp/pho-0042672.webp',
  'i/gp/pho-0042680.webp': 'pp/i/gp/pho-0042680.webp',
  'i/gp/pho-0042698.webp': 'pp/i/gp/pho-0042698.webp',
  'i/gp/pho-0042711.webp': 'pp/i/gp/pho-0042711.webp',
  'i/gp/pho-0042734.webp': 'pp/i/gp/pho-0042734.webp',
  'i/gp/pho-0042737.webp': 'pp/i/gp/pho-0042737.webp',
  'i/gp/pho-0043024.webp': 'pp/i/gp/pho-0043024.webp',
  'i/gp/pho-0043042.webp': 'pp/i/gp/pho-0043042.webp',
  'i/gp/pho-0043056.webp': 'pp/i/gp/pho-0043056.webp',
  'i/gp/pho-0043081.webp': 'pp/i/gp/pho-0043081.webp',
  'i/gp/pho-0043124.webp': 'pp/i/gp/pho-0043124.webp',
  'i/gp/pho-0043267.webp': 'pp/i/gp/pho-0043267.webp',
  'i/gp/pho-0043602.webp': 'pp/i/gp/pho-0043602.webp',
  'i/gp/pho-0043607.webp': 'pp/i/gp/pho-0043607.webp',
  'i/gp/pho-0043641.webp': 'pp/i/gp/pho-0043641.webp',
  'i/gp/pho-0043645.webp': 'pp/i/gp/pho-0043645.webp',
  'i/gp/pho-0043648.webp': 'pp/i/gp/pho-0043648.webp',
  'i/gp/pho-0043728.webp': 'pp/i/gp/pho-0043728.webp',
  'i/gp/pho-0043937.webp': 'pp/i/gp/pho-0043937.webp',
  'i/gp/pho-0044120.webp': 'pp/i/gp/pho-0044120.webp',
  'i/gp/pho-0044494.webp': 'pp/i/gp/pho-0044494.webp',
  'i/gp/pho-0044539.webp': 'pp/i/gp/pho-0044539.webp',
  'i/gp/pho-0044638.webp': 'pp/i/gp/pho-0044638.webp',
  'i/gp/pho-0044688.webp': 'pp/i/gp/pho-0044688.webp',
  'i/gp/pho-0044760.webp': 'pp/i/gp/pho-0044760.webp',
  'i/gp/pho-0044772.webp': 'pp/i/gp/pho-0044772.webp',
  'i/gp/pho-0044776.webp': 'pp/i/gp/pho-0044776.webp',
  'i/gp/pho-0045504.webp': 'pp/i/gp/pho-0045504.webp',
  'i/gp/pho-0045698.webp': 'pp/i/gp/pho-0045698.webp',
  'i/gp/pho-0045717.webp': 'pp/i/gp/pho-0045717.webp',
  'i/gp/pho-0045846.webp': 'pp/i/gp/pho-0045846.webp',
  'i/gp/pho-0045848.webp': 'pp/i/gp/pho-0045848.webp',
  'i/gp/pho-0045850.webp': 'pp/i/gp/pho-0045850.webp',
  'i/gp/pho-0045852.webp': 'pp/i/gp/pho-0045852.webp',
  'i/gp/pho-0046428.webp': 'pp/i/gp/pho-0046428.webp',
  'i/gp/pho-0046591.webp': 'pp/i/gp/pho-0046591.webp',
  'i/gp/pho-0046956.webp': 'pp/i/gp/pho-0046956.webp',
  'i/gp/pho-0047166.webp': 'pp/i/gp/pho-0047166.webp',
  'i/gp/pho-0047188.webp': 'pp/i/gp/pho-0047188.webp',
  'i/gp/pho-0047334.webp': 'pp/i/gp/pho-0047334.webp',
  'i/gp/pho-0047466.webp': 'pp/i/gp/pho-0047466.webp',
  'i/gp/pho-0047604.webp': 'pp/i/gp/pho-0047604.webp',
  'i/gp/pho-0047679.webp': 'pp/i/gp/pho-0047679.webp',
  'i/gp/pho-0047718.webp': 'pp/i/gp/pho-0047718.webp',
  'i/gp/pho-0048042.webp': 'pp/i/gp/pho-0048042.webp',
  'i/gp/pho-0048055.webp': 'pp/i/gp/pho-0048055.webp',
  'i/gp/pho-0048084.webp': 'pp/i/gp/pho-0048084.webp',
  'i/gp/pho-0048137.webp': 'pp/i/gp/pho-0048137.webp',
  'i/gp/pho-0048279.webp': 'pp/i/gp/pho-0048279.webp',
  'i/gp/pho-0048336.webp': 'pp/i/gp/pho-0048336.webp',
  'i/gp/pho-0048622.webp': 'pp/i/gp/pho-0048622.webp',
  'i/gp/pho-0048654.webp': 'pp/i/gp/pho-0048654.webp',
  'i/gp/pho-0048723.webp': 'pp/i/gp/pho-0048723.webp',
  'i/gp/pho-0048737.webp': 'pp/i/gp/pho-0048737.webp',
  'i/gp/pho-0048847.webp': 'pp/i/gp/pho-0048847.webp',
  'i/gp/pho-0048848.webp': 'pp/i/gp/pho-0048848.webp',
  'i/gp/pho-0049053.webp': 'pp/i/gp/pho-0049053.webp',
  'i/gp/pho-0049147.webp': 'pp/i/gp/pho-0049147.webp',
  'i/gp/pho-0049156.webp': 'pp/i/gp/pho-0049156.webp',
  'i/gp/pho-0049157.webp': 'pp/i/gp/pho-0049157.webp',
  'i/lg-3fe6fddfd0.png': 'pp/i/lg-3fe6fddfd0.webp',
  'i/lg-729d83eee4.png': 'pp/i/lg-729d83eee4.webp',
  'i/lg-8a861c61f4.png': 'pp/i/lg-8a861c61f4.webp',
  'i/lg-9c0ab32f3c.png': 'pp/i/lg-9c0ab32f3c.webp',
  'i/lg-a527b047cc.png': 'pp/i/lg-a527b047cc.webp',
  'i/lg-b8de8d2fd4.png': 'pp/i/lg-b8de8d2fd4.webp',
  'i/lg-cee2a7f07a.png': 'pp/i/lg-cee2a7f07a.webp',
  'i/lg-ec0a9d1431.png': 'pp/i/lg-ec0a9d1431.webp',
  'i/lg-ee24f24cae.png': 'pp/i/lg-ee24f24cae.webp',
  'i/p502.jpg': 'pp/i/p502.webp',
  'i/p9509.jpg': 'pp/i/p9509.webp',
  'i/ppl/tk-day-sat.jpg': 'pp/i/ppl/tk-day-sat.webp',
  'i/ppl/tk-j1-cherryhill.jpg': 'pp/i/ppl/tk-j1-cherryhill.webp',
  'i/ppl/tk-j4-frontgate.jpg': 'pp/i/ppl/tk-j4-frontgate.webp',
  'i/ppl/tk-j5-curation.jpg': 'pp/i/ppl/tk-j5-curation.webp',
  'i/ppl/tk-j6-paddock-dusk.jpg': 'pp/i/ppl/tk-j6-paddock-dusk.webp',
  'i/ppl/tk-j7-market.jpg': 'pp/i/ppl/tk-j7-market.webp',
  'i/ppl/tk8-adults.jpg': 'pp/i/ppl/tk8-adults.webp',
  'i/ppl/tk8-bike.jpg': 'pp/i/ppl/tk8-bike.webp',
  'i/ppl/tk8-day-fri.jpg': 'pp/i/ppl/tk8-day-fri.webp',
  'i/ppl/tk8-day-thu.jpg': 'pp/i/ppl/tk8-day-thu.webp',
  'i/ppl/tk8-day-wed.jpg': 'pp/i/ppl/tk8-day-wed.webp',
  'i/ppl/tk8-drive.jpg': 'pp/i/ppl/tk8-drive.webp',
  'i/ppl/tk8-give.jpg': 'pp/i/ppl/tk8-give.webp',
  'i/ppl/tk8-near.jpg': 'pp/i/ppl/tk8-near.webp',
  'i/ppl/tk8-shuttle.jpg': 'pp/i/ppl/tk8-shuttle.webp',
  'i/ppl/tk8-teens.jpg': 'pp/i/ppl/tk8-teens.webp',
  'i/ppl/tk8-vehicle.jpg': 'pp/i/ppl/tk8-vehicle.webp',
  'i/pv-angelaautumn-2025.jpg': 'pp/i/pv-angelaautumn-2025.webp',
  'i/pv-beingdead-2025.jpg': 'pp/i/pv-beingdead-2025.webp',
  'i/pv-benseretan-2025.jpg': 'pp/i/pv-benseretan-2025.webp',
  'i/pv-chrisacker-2025.jpg': 'pp/i/pv-chrisacker-2025.webp',
  'i/pv-deryayldrm-2025.jpg': 'pp/i/pv-deryayldrm-2025.webp',
  'i/pv-fruitbats-2025.jpg': 'pp/i/pv-fruitbats-2025.webp',
  'i/pv-hannahcohen-2025.jpg': 'pp/i/pv-hannahcohen-2025.webp',
  'i/pv-humbird-2025.jpg': 'pp/i/pv-humbird-2025.webp',
  'i/pv-improvementmovement-2025.jpg': 'pp/i/pv-improvementmovement-2025.webp',
  'i/pv-jakevaadeland-2025.jpg': 'pp/i/pv-jakevaadeland-2025.webp',
  'i/pv-joshjohnson-2025.jpg': 'pp/i/pv-joshjohnson-2025.webp',
  'i/pv-revivalseason-2025.jpg': 'pp/i/pv-revivalseason-2025.webp',
  'i/pv-rosali-2025.jpg': 'pp/i/pv-rosali-2025.webp',
  'i/pv-sml-2025.jpg': 'pp/i/pv-sml-2025.webp',
  'i/r3-home-lushcamp.jpg': 'pp/i/r3-home-lushcamp.webp',
  'i/r35-refuge-3.jpg': 'pp/i/r35-refuge-3.webp',
  'i/vp/pho-0002722.webp': 'pp/i/vp/pho-0002722.webp',
  'i/vp/pho-0008876.webp': 'pp/i/vp/pho-0008876.webp',
  'i/vp/pho-0012283.webp': 'pp/i/vp/pho-0012283.webp',
  'i/vp/pho-0013307.webp': 'pp/i/vp/pho-0013307.webp',
  'i/vp/pho-0013624.webp': 'pp/i/vp/pho-0013624.webp',
  'i/vp/pho-0014050.webp': 'pp/i/vp/pho-0014050.webp',
  'i/vp/pho-0014650.webp': 'pp/i/vp/pho-0014650.webp',
  'i/vp/pho-0016734.webp': 'pp/i/vp/pho-0016734.webp',
  'i/vp/pho-0019029.webp': 'pp/i/vp/pho-0019029.webp',
  'i/vp/pho-0022472.webp': 'pp/i/vp/pho-0022472.webp',
  'i/vp/pho-0024041.webp': 'pp/i/vp/pho-0024041.webp',
  'i/vp/pho-0025150.webp': 'pp/i/vp/pho-0025150.webp',
  'i/vp/pho-0029798.webp': 'pp/i/vp/pho-0029798.webp',
  'i/vp/pho-0035419.webp': 'pp/i/vp/pho-0035419.webp',
  'i/xw/cherryhill-2026.webp': 'pp/i/xw/cherryhill-2026.webp',
  'i/xw/courtyard-2026.webp': 'pp/i/xw/courtyard-2026.webp',
  'i/xw/coyote-2026.webp': 'pp/i/xw/coyote-2026.webp',
  'i/xw/market-2026.webp': 'pp/i/xw/market-2026.webp',
  'i/xw/paddock-2026.webp': 'pp/i/xw/paddock-2026.webp',
  'i/xw/windmill-2026.webp': 'pp/i/xw/windmill-2026.webp',
  'i/y24h-thebarbaras.jpg': 'pp/i/y24h-thebarbaras.webp',
  'i/y26-logo.webp': 'pp/i/y26-logo.webp',
});
