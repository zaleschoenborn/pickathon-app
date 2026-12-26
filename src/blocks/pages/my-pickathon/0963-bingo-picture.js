/* bingo-picture: the lineup bingo card as a picture to post (Zale, Dec 26 2026). Each guess shows the band's own Pickathon photo when it has played here; the address to play is printed large, because a picture on Instagram can't carry a link. */
(function () {
  var W = 1080,
    INK = '#2B2628',
    CREAM = '#F2EDE3',
    GOLD = '#F2CF62',
    BACK = '#482538',
    FLAT = ['#94607A', '#8A6D14', '#6A3F55'], /* the 2027 plum and gold, for a band with no photo here */
    MAP = null;
  function slug(n) {
    return String(n || '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }
  /* the newest photo we hold of a band, or of one summer: {src, y, x} */
  function photo(n, y) {
    if (!MAP) {
      MAP = {};
      (window.__pkActPhotos || '').split('|').forEach(function (r) {
        var p = r.split(':');
        if (p[1])
          MAP[p[0]] = p[1].split(',').map(function (t) {
            var m = /^(\d\d)([a-z])(\d*)$/.exec(t),
              s = p[0],
              yy = m[1],
              full = (yy === '99' ? '19' : '20') + yy;
            return { y: full, x: m[3] === '' ? 50 : +m[3], src: 'i/' + (m[2] === 'p' ? 'pv-' + s + '-' + full : m[2] === 'r' ? 'r3-yr' + yy + '-' + s : 'y' + yy + (m[2] === 'y' ? '' : m[2]) + '-' + s) + '.jpg' };
          });
      });
    }
    var s = slug(n),
      L = MAP[s] || MAP['the' + s] || MAP[s.replace(/^the/, '')] || [];
    return (
      L.filter(function (z) {
        return !y || z.y === String(y);
      })[0] || null
    );
  }
  function load(src) {
    return new Promise(function (ok) {
      var i = new Image();
      i.onload = function () {
        ok(i);
      };
      i.onerror = function () {
        ok(null);
      };
      i.src = src;
    });
  }
  function box(g, x, y, w, h, r) {
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, r);
    else g.rect(x, y, w, h);
  }
  /* break a name into lines that fit, as large as they can be */
  function fit(g, n, w, max, lines, min) {
    for (var px = max; px >= min; px -= 2) {
      g.font = '800 ' + px + 'px "Bricolage Grotesque", sans-serif';
      var L = [''];
      n.split(' ').forEach(function (t) {
        var j = (L[L.length - 1] + ' ' + t).trim();
        if (L[L.length - 1] && g.measureText(j).width > w) L.push(t);
        else L[L.length - 1] = j;
      });
      if (
        L.length <= lines &&
        !L.some(function (t) {
          return g.measureText(t).width > w;
        })
      )
        break;
    }
    return { px: Math.max(px, min), L: L };
  }
  /* o: {names: 8 guesses, won: names that were right (lineup day) or null, shape: 'story' | 'post'} */
  function draw(o) {
    var post = o.shape === 'post',
      H = post ? 1350 : 1920,
      c = document.createElement('canvas'),
      g = c.getContext('2d'),
      L = o.names.slice(0, 4).concat(null, o.names.slice(4, 8)),
      won = o.won,
      F = document.fonts;
    c.width = W;
    c.height = H;
    return Promise.all([
      Promise.all(
        L.map(function (n) {
          var p = n && photo(n);
          return p
            ? load(p.src).then(function (i) {
                return i && { i: i, x: p.x, y: p.y };
              })
            : null;
        })
      ),
      load('logo27-gold.png'),
      load('logo27-bat-only.png'),
      F && F.load ? F.load('120px "Pickathon 2014"').catch(function () {}) : 0,
      F && F.load ? F.load('800 44px "Bricolage Grotesque"').catch(function () {}) : 0,
    ]).then(function (r) {
      var pics = r[0],
        logo = r[1],
        bat = r[2],
        S = post ? 280 : 316,
        G = 12,
        X = (W - S * 3 - G * 2) / 2,
        Y = post ? 292 : 560;
      g.fillStyle = BACK;
      g.fillRect(0, 0, W, H);
      g.textAlign = 'center';
      if (logo) {
        var lh = post ? 96 : 130,
          lw = (logo.width * lh) / logo.height;
        g.drawImage(logo, (W - lw) / 2, post ? 40 : 236, lw, lh);
      }
      g.fillStyle = GOLD;
      g.font = (post ? 92 : 112) + 'px "Pickathon 2014"';
      g.fillText(won ? (o.bingo ? 'BINGO!' : won.length + ' OF 8') : 'I’M CALLING IT', W / 2, post ? 236 : 484);
      L.forEach(function (n, i) {
        var x = X + (i % 3) * (S + G),
          y = Y + Math.floor(i / 3) * (S + G),
          p = pics[i],
          hit = won && won.indexOf(n) >= 0,
          miss = won && n !== null && !hit;
        g.save();
        box(g, x, y, S, S, 20);
        g.clip();
        if (n === null) {
          g.fillStyle = GOLD;
          g.fillRect(x, y, S, S);
          if (bat) {
            var bw = S * 0.62,
              bh = (bat.height * bw) / bat.width;
            g.drawImage(bat, x + (S - bw) / 2, y + S * 0.08, bw, bh);
          }
          g.fillStyle = INK;
          g.font = Math.round(S * 0.17) + 'px "Pickathon 2014"';
          g.fillText('YOU', x + S / 2, y + S * 0.92);
          g.restore();
          return;
        }
        if (p) {
          var w = p.i.naturalWidth,
            h = p.i.naturalHeight,
            q = Math.min(w, h);
          if (miss) g.filter = 'grayscale(1) brightness(.55)';
          g.drawImage(p.i, ((w - q) * p.x) / 100, (h - q) * 0.2, q, q, x, y, S, S);
          g.filter = 'none';
          var sh = g.createLinearGradient(0, y + S * 0.35, 0, y + S);
          sh.addColorStop(0, 'rgba(20,17,15,0)');
          sh.addColorStop(1, 'rgba(20,17,15,.92)');
          g.fillStyle = sh;
          g.fillRect(x, y, S, S);
        } else {
          g.fillStyle = miss ? '#4A3F45' : FLAT[i % 3];
          g.fillRect(x, y, S, S);
        }
        g.fillStyle = miss ? '#B7AFA8' : CREAM;
        var t = fit(g, n, S - 36, p ? 42 : 54, p ? 2 : 4, 22);
        g.font = '800 ' + t.px + 'px "Bricolage Grotesque", sans-serif';
        var base = p ? y + S - 24 - (t.L.length - 1) * t.px * 1.05 : y + S / 2 + t.px * 0.35 - ((t.L.length - 1) / 2) * t.px * 1.05;
        t.L.forEach(function (s, k) {
          g.fillText(s, x + S / 2, base + k * t.px * 1.05, S - 28);
        });
        g.restore();
        if (hit) {
          g.lineWidth = 12;
          g.strokeStyle = GOLD;
          box(g, x + 6, y + 6, S - 12, S - 12, 16);
          g.stroke();
        }
      });
      var b = Y + S * 3 + G * 2;
      g.fillStyle = CREAM;
      g.font = '700 ' + (post ? 34 : 38) + 'px "Bricolage Grotesque", sans-serif';
      g.fillText(won ? 'I called ' + won.length + ' of 8. How did you do?' : 'My guesses, not the lineup. Who’s on yours?', W / 2, b + (post ? 52 : 66));
      g.fillStyle = GOLD;
      g.font = '800 ' + (post ? 52 : 60) + 'px "Bricolage Grotesque", sans-serif';
      g.fillText(o.address || 'pickathon.com/bingo', W / 2, b + (post ? 112 : 142));
      if (!won && !post) {
        g.fillStyle = CREAM;
        g.font = '700 34px "Bricolage Grotesque", sans-serif';
        g.fillText('Pickathon 2027 lineup bingo · @pickathon', W / 2, b + 200);
      }
      return c;
    });
  }
  window.__pkBingoPicture = { draw: draw, photo: photo };
})();
