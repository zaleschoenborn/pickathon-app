/*pk-fit2*/ (function () {
  var mq = window.matchMedia('(max-width:600px) and (orientation:portrait)');
  function run() {
    try {
      var secs = document.querySelectorAll('.pk-bsec,.pk-nb,section[aria-label="Pickathon by year"]');
      if (!secs.length) return;
      var els = [];
      secs.forEach(function (sec) {
        var c = sec.classList.contains('pk-nb') ? sec.parentElement : sec;
        els.push([sec, c]);
      });
      var dk = window.matchMedia('(min-width:1200px)').matches;
      if (dk) {
        secs.forEach(function (sec) {
          var y = sec.querySelector('.pk-yreel-f');
          if (y) y.style.removeProperty('height');
        });
        var H0 = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        var hd0 = document.querySelector('header');
        var hb0 = hd0 ? hd0.getBoundingClientRect().bottom : 0;
        if (hb0 < 0 || hb0 > 260) hb0 = 0;
        els.forEach(function (a) {
          var sec = a[0],
            c = a[1];
          var card = sec.classList.contains('pk-nb') ? sec : sec.querySelector('.pk-one');
          var hdd = c.querySelector('.pk-sechead');
          if (!card || !hdd) return;
          var headH = card.getBoundingClientRect().top - hdd.getBoundingClientRect().top;
          var cs = getComputedStyle(card);
          var cur = parseFloat(card.style.getPropertyValue('--pk-ch')) || 0;
          var x = Math.round(H0 - hb0 - headH - 125);
          x = Math.max(380, Math.min(760, x));
          if (Math.abs(cur - x) > 1) card.style.setProperty('--pk-ch', x + 'px');
        });
        return;
      }
      secs.forEach(function (sec) {
        var cd = sec.classList.contains('pk-nb') ? sec : sec.querySelector('.pk-one');
        cd && cd.style.removeProperty('--pk-ch');
      });
      if (!mq.matches) {
        secs.forEach(function (sec) {
          sec.style.removeProperty('--pk-ph');
          var y = sec.querySelector('.pk-yreel-f');
          if (y) y.style.removeProperty('height');
        });
        return;
      }
      var H = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      var nav = document.querySelector('nav[aria-label],nav');
      var navH = nav ? nav.getBoundingClientRect().height : 0;
      var hd = document.querySelector('header');
      var hdH = hd ? hd.getBoundingClientRect().bottom : 0;
      if (hdH < 0 || hdH > 260) hdH = 0;
      els.forEach(function (a) {
        var sec = a[0],
          c = a[1];
        var yc = sec.querySelector('.pk-yreel-f');
        if (yc) {
          var capH = 0;
          sec.querySelectorAll('figure.pk-rs figcaption').forEach(function (f) {
            capH = Math.max(capH, f.offsetHeight);
          });
          var restY = sec.offsetHeight - yc.offsetHeight;
          var xy = Math.round(H - navH - hdH - restY - capH - 26);
          xy = Math.max(150, Math.min(460, xy));
          var curY = parseFloat(sec.style.getPropertyValue('--pk-ph')) || 0;
          if (Math.abs(curY - xy) > 1) {
            sec.style.setProperty('--pk-ph', xy + 'px');
            yc.style.setProperty('height', xy + capH + 'px', 'important');
          } else if (!yc.style.height) {
            yc.style.setProperty('height', xy + capH + 'px', 'important');
          }
          return;
        }
        var ph = sec.querySelector('.pk-one-i') || sec.querySelector('figure.pk-rs img:not(.pk-tl):not(.pk-rhi)');
        if (!ph) return;
        var base = sec.classList.contains('pk-nb')
          ? c.querySelector('.pk-sechead')
            ? sec.getBoundingClientRect().bottom - c.querySelector('.pk-sechead').getBoundingClientRect().top
            : sec.offsetHeight
          : sec.offsetHeight;
        var phH = ph.offsetHeight;
        try {
          if (getComputedStyle(ph).position === 'absolute') {
            var tt = sec.querySelector('.pk-one-t');
            phH = ph.offsetHeight - (tt ? tt.offsetHeight : 0) - 14;
          }
        } catch (e) {}
        var rest = base - phH;
        var x = Math.round(H - navH - hdH - rest - 12);
        x = Math.max(150, Math.min(540, x));
        var cur = parseFloat(sec.style.getPropertyValue('--pk-ph')) || 0;
        if (Math.abs(cur - x) > 1) sec.style.setProperty('--pk-ph', x + 'px');
      });
    } catch (e) {}
  }
  window.addEventListener('resize', run);
  window.addEventListener('orientationchange', run);
  setInterval(run, 700);
  setTimeout(run, 300);
})();
