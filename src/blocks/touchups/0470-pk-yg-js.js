/* Year pages: picks readable text and button colors from each year's palette (contrast check). */
(function () {
  function lum(h) {
    h = String(h || '').replace('#', '');
    if (h.length !== 6) return 0;
    var c = [0, 2, 4].map(function (i) {
      var v = parseInt(h.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function dark(h, k) {
    h = h.replace('#', '');
    return (
      '#' +
      [0, 2, 4]
        .map(function (i) {
          var v = Math.round(parseInt(h.substr(i, 2), 16) * k);
          return ('0' + v.toString(16)).slice(-2);
        })
        .join('')
    );
  }
  function ground(band) {
    var g = band || '#2B2628',
      n = 0;
    while (((1.05 / (lum(g) + 0.05)) * (lum('#F2EDE3') + 0.05)) / 1.05 < 9 && n++ < 30) g = dark(g, 0.9);
    return g;
  } // cream text at 9:1 or better
  var last = '';
  setInterval(function () {
    var y = '',
      m = document.querySelector('.pk-yp-mount[data-y]'),
      yb = document.querySelector('.pk-yb'),
      act = document.querySelector('section.pk-act');
    if (act && act.offsetParent !== null) y = String(window.__pkYGa || '');
    else if (m && ((yb && yb.offsetParent !== null) || (m.parentElement && m.parentElement.offsetParent !== null)))
      y =
        m.getAttribute('data-y') ||
        ''; /* Round 3 B2: early years with the type hero (no .pk-yb masthead) wear their paper too */
    var B =
        (window.__pkYB || {})[y] ||
        (y === '1999' ? { paper: '#F2EDE3', ink: '#2B2628', ink2: '#2B2628', band: '#2B2628' } : null),
      root = document.documentElement; /* 1999 has no art or colors: plain paper, one ink (Round 3 B2) */
    var onPaper = !!B && !(act && act.offsetParent !== null),
      ink = document.getElementById('pk-ypp-ink'); /* 0481: this page's ink, off on every other page */
    root.classList.toggle('pk-ypp', onPaper);
    if (ink && ink.media !== (onPaper ? 'all' : 'not all')) ink.media = onPaper ? 'all' : 'not all'; /* Round 3 B2: the year page itself sits on the year's paper */
    if (!B) {
      if (last) {
        root.classList.remove('pk-yg');
        root.style.removeProperty('--yg');
        last = '';
      }
      return;
    }
    var g = ground(B.band);
    if (last !== y + g) {
      var P = B.paper || '#F2EDE3',
        I = B.ink || B.band || '#2B2628',
        hx = I.replace('#', '');
      root.style.setProperty('--yg', g);
      root.style.setProperty('--yp', P);
      root.style.setProperty('--yi', I);
      root.style.setProperty('--yi2', B.ink2 || I);
      root.style.setProperty(
        '--yih',
        'rgba(' +
          parseInt(hx.substr(0, 2), 16) +
          ',' +
          parseInt(hx.substr(2, 2), 16) +
          ',' +
          parseInt(hx.substr(4, 2), 16) +
          ',.10)'
      );
      root.classList.add('pk-yg');
      last = y + g;
    }
    if (act) {
      var hero = act.querySelector('.pk-ah'),
        yl = hero && hero.querySelector('.pk-ah-y');
      if (hero && yl && !hero.querySelector('.pk-yg-badge')) {
        var im = document.createElement('img');
        im.className = 'pk-yg-badge';
        im.src = B.badge;
        im.alt = '';
        im.setAttribute('aria-hidden', 'true');
        yl.insertBefore(im, yl.firstChild);
      }
    }
  }, 250);
})();
