/* bingo-picture: the lineup bingo card as a picture to post (Zale, Dec 26 2026). Each guess shows the band's own Pickathon photo when it has played here; the address to play is printed large, because a picture on Instagram can't carry a link. */
(function () {
  var W = 1080,
    INK = '#2B2628',
    CREAM = '#F2EDE3',
    GOLD = '#F2CF62',
    BACK = '#482538',
    /* a name is lettered like a poster: [square, letters], no two neighbors alike; a photo joins in only when the band has played here */
    INKS = [['#F2EDE3', '#6A2E4C'], ['#85516A', '#F2EDE3'], ['#241A20', '#F2CF62'], ['#C9A227', '#241A20']],
    WHICH = [0, 1, 2, 3, 0, 0, 1, 2, 3],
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
  /* the poster letters hold plain A to Z and numbers; any other name keeps the site's text face, so an accent is never lost */
  function plain(n) {
    return /^[A-Za-z0-9 .,'’!?&-]+$/.test(n);
  }
  /* break a name into lines that fit, as large as they can be */
  function fit(g, n, w, max, lines, min, face) {
    for (var px = max; px >= min; px -= 2) {
      g.font = face ? px + 'px ' + face : '800 ' + px + 'px "Bricolage Grotesque", sans-serif';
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
  /* o: {names: 8 guesses, me, with: first names for the center square, prize: say what there is to win, won: names that were right (lineup day) or null, shape: 'story' | 'post'} */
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
        S = post ? 264 : 300,
        G = 12,
        X = (W - S * 3 - G * 2) / 2,
        Y = post ? 290 : 524;
      g.fillStyle = BACK;
      g.fillRect(0, 0, W, H);
      g.textAlign = 'center';
      if (logo) {
        var lh = post ? 100 : 124,
          lw = (logo.width * lh) / logo.height;
        g.drawImage(logo, (W - lw) / 2, post ? 26 : 214, lw, lh);
      }
      g.fillStyle = GOLD;
      g.font = (post ? 80 : 92) + 'px "Pickathon 2014"';
      g.fillText(won ? (o.bingo ? 'BINGO!' : won.length + ' OF 8') : 'MY 2027 GUESSES', W / 2, post ? 210 : 432);
      g.fillStyle = CREAM;
      g.font = '700 ' + (post ? 30 : 33) + 'px "Bricolage Grotesque", sans-serif';
      g.fillText('Music festival near Portland, Oregon · Aug 5–8', W / 2, post ? 262 : 488);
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
          var who = [o.me, o.with].filter(Boolean).map(function (t) {
              return t.toUpperCase();
            }),
            words = who.length ? who : ['YOU'],
            bw = S * (who.length > 1 ? 0.46 : 0.6),
            bh = bat ? (bat.height * bw) / bat.width : 0,
            f2 = who.length && !plain(who.join('')) ? '' : '"Pickathon 2014"',
            big = Math.min.apply(
              null,
              words.map(function (w, k) {
                return fit(g, (k ? '+ ' : '') + w, S - 44, 54, 1, 20, f2).px;
              })
            );
          if (bat) g.drawImage(bat, x + (S - bw) / 2, y + S * 0.07, bw, bh);
          g.fillStyle = INK;
          g.font = f2 ? big + 'px ' + f2 : '800 ' + big + 'px "Bricolage Grotesque", sans-serif';
          words.forEach(function (w, k) {
            g.fillText((k ? '+ ' : '') + w, x + S / 2, y + S * 0.92 - (words.length - 1 - k) * big * 1.1, S - 28);
          });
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
          g.fillStyle = miss ? '#3A2B33' : INKS[WHICH[i]][0];
          g.fillRect(x, y, S, S);
        }
        var face = !plain(n) ? '' : '"Pickathon 2014"';
        g.fillStyle = miss ? '#A8979F' : p ? CREAM : INKS[WHICH[i]][1];
        var name = face ? n.toUpperCase() : n,
          t = fit(g, name, S - 40, p ? 40 : 72, p ? 2 : 4, 22, face);
        g.font = face ? t.px + 'px ' + face : '800 ' + t.px + 'px "Bricolage Grotesque", sans-serif';
        var lead = face ? 1.12 : 1.05,
          base = p ? y + S - 24 - (t.L.length - 1) * t.px * lead : y + S / 2 + t.px * 0.35 - ((t.L.length - 1) / 2) * t.px * lead;
        t.L.forEach(function (s, k) {
          g.fillText(s, x + S / 2, base + k * t.px * lead, S - 24);
        });
        g.restore();
        if (hit) {
          g.lineWidth = 12;
          g.strokeStyle = GOLD;
          box(g, x + 6, y + 6, S - 12, S - 12, 16);
          g.stroke();
        }
      });
      /* under the board: whose guesses, what there is to win, and where to play */
      var b = Y + S * 3 + G * 2,
        T = function (t, px, dy, col, w) {
          g.fillStyle = col;
          g.font = (w || 800) + ' ' + px + 'px "Bricolage Grotesque", sans-serif';
          g.fillText(t, W / 2, b + dy, W - 80);
        },
        k = post ? 0.86 : 1;
      T(won ? 'How did you do?' : 'Who’s on yours?', 46 * k, 66 * k, CREAM);
      if (!won && o.prize) T('Play to win two 4-day passes', 36 * k, 120 * k, CREAM, 700);
      T(o.address || 'pickathon.com/bingo', 62 * k, (!won && o.prize ? 192 : 142) * k, GOLD);
      if (!won && o.prize) T('No purchase necessary. US, 18 and over. Rules on the page.', 25, 236 * k, CREAM, 500);
      return c;
    });
  }
  window.__pkBingoPicture = { draw: draw, photo: photo, plain: plain, inks: INKS, which: WHICH };
})();
