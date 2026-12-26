/*pk-five: the share offer at the fifth star on a past year, and the year share card (Design My Pickathon, Nov 24; spec header_bottom_bar_stars_nov24_draft1.md sections 5 and 5b; Zale "Build as drawn" 20:30).
  __pkFive.offer(y)  shows the offer once per year (pk-share-offered-2027); the first ever carries the teaching line.
  __pkFive.share(y, names)  draws the 1080x1920 card from the year's kit (data.json yearBrand) with the contrast rule, then opens it to share or save.*/
(function () {
  var OFF = 'pk-share-offered-2027';
  var CAP = {
    2026: '#F2CF62',
    2025: '#221E20',
    2024: '#F2EDE3',
    2022: '#221E20',
    2019: '#F2EDE3',
    2018: '#FFFFFF',
    2017: '#FFFFFF',
    2005: '#F2EDE3',
  }; /* kit cap, from Lineup's build/cap_colors.json; every other year #F2CF62 */
  var HZ = {
    1999: 1,
    2000: 1,
    2001: 1,
    2002: 1,
    2003: 1,
    2004: 1,
    2005: 1,
    2006: 1,
    2007: 1,
    2008: 1,
    2009: 1,
    2010: 1,
    2011: 1,
    2012: 1,
    2013: 1,
    2014: 1,
    2015: 1,
    2016: 1,
    2017: 1,
    2018: 1,
    2019: 1,
    2020: 1,
    2022: 1,
    2023: 1,
    2024: 1,
    2025: 1,
    2026: 1,
  }; /* Artwork's header strips (preview, Nov 24) in i/hz/; 2000 and 2002-2006 are cut from the same pieces Lineup's year pages use for their headers (horseshoes, tonic bottles, wordmark, kit hills; Zale Nov 24 20:42 "they do have a header") */
  var A = function () {
    return window.__pkApp || null;
  };
  var esc = function (t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  function J(k, d) {
    try {
      return JSON.parse(localStorage.getItem(k) || 'null') || d;
    } catch (e) {
      return d;
    }
  }
  function rgb(h) {
    h = String(h || '#000').replace('#', '');
    if (h.length === 3)
      h = h
        .split('')
        .map(function (c) {
          return c + c;
        })
        .join('');
    return [0, 2, 4].map(function (i) {
      return parseInt(h.substr(i, 2), 16);
    });
  }
  function hx(c) {
    return (
      '#' +
      c
        .map(function (v) {
          return ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2);
        })
        .join('')
    );
  }
  function lum(h) {
    var f = function (v) {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      },
      c = rgb(h);
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function cr(a, b) {
    var x = lum(a),
      y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function mix(a, b, t) {
    var p = rgb(a),
      q = rgb(b);
    return hx(
      p.map(function (v, i) {
        return v + (q[i] - v) * t;
      })
    );
  }
  function lift(c, bg, tg) {
    for (var i = 0; i <= 100; i++) {
      var x = mix(c, '#ffffff', i / 100);
      if (cr(x, bg) >= tg) return x;
    }
    return '#ffffff';
  }
  function sat(h) {
    var c = rgb(h).map(function (v) {
      return v / 255;
    });
    return Math.max.apply(0, c) - Math.min.apply(0, c);
  }
  /* The contrast rule (spec 5b, revised Nov 24 20:15): main text 6.0:1, kicker = cap if 4.5:1, second ink = most colorful accent lifted to 4.5:1 and 1.3:1 from main, faint seal checked, band darkened in 4% steps only if needed. */
  var INK2 = {
    1999: '#5ba65f',
    2000: '#a58b8c',
    2001: '#3088dc',
    2002: '#a28975',
    2003: '#a37779',
    2004: '#a1908c',
    2005: '#ecc5b6',
    2006: '#c08570',
    2007: '#d5cc30',
    2008: '#c59d87',
    2009: '#c16e4f',
    2010: '#c77352',
    2011: '#d38374',
    2012: '#cfae67',
    2013: '#f6c08a',
    2014: '#f57778',
    2015: '#e88384',
    2016: '#c9a820',
    2017: '#eddcc7',
    2018: '#f5cbc9',
    2019: '#b9c451',
    2022: '#e2bd23',
    2023: '#d6b59c',
    2024: '#dfd190',
    2025: '#f7d1e1',
    2026: '#d68638',
  }; /* second inks from Lineup's share_card_contrast_by_year_nov24_draft1.md (source of truth, Zale approved Nov 24); the code's own pick is the fallback */
  function colors(y, K) {
    var B,
      main,
      best,
      s,
      cap = CAP[y] || '#F2CF62';
    for (s = 0; s < 30; s++) {
      B = mix(K.band, '#15110F', s * 0.04);
      main = lift(K.paper, B, 6);
      best = null;
      [K.warm, K.light, K.ink2]
        .concat(K.stripe || [])
        .filter(Boolean)
        .forEach(function (c) {
          var x = lift(c, B, 4.5);
          if (cr(x, B) >= 4.5 && cr(x, main) >= 1.3 && (!best || sat(x) > sat(best))) best = x;
        });
      if (cr(main, B) >= 6 && best) break;
    }
    var seal = 0.08;
    while (cr(main, mix(B, '#ffffff', seal)) < 4.5 && seal > 0.02) seal -= 0.01;
    var o = {
      B: B,
      main: main,
      ink: INK2[y] && cr(INK2[y], B) >= 4.5 ? INK2[y] : best || main,
      kick: cr(cap, B) >= 4.5 ? cap : main,
      seal: seal,
      dark: s,
    };
    try {
      console.log(
        '[pk-five] ' + y + ' contrast',
        JSON.stringify({
          band: B,
          main: [main, cr(main, B).toFixed(2)],
          second: [o.ink, cr(o.ink, B).toFixed(2)],
          kicker: [o.kick, cr(o.kick, B).toFixed(2)],
          seal: seal.toFixed(2),
          darkened: s * 4 + '%',
        })
      );
    } catch (e) {}
    return o;
  }
  function img(src) {
    return new Promise(function (ok) {
      if (!src) return ok(null);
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
  function slug(n) {
    return String(n)
      .toLowerCase()
      .replace(/&/g, '')
      .replace(/[^a-z0-9]/g, '');
  }
  function actImg(y, n) {
    var yy = String(y).slice(2),
      s = slug(n);
    return img('i/y' + yy + 'b-' + s + '.jpg')
      .then(function (i) {
        return i || img('i/y' + yy + 'n-' + s + '.jpg');
      })
      .then(function (i) {
        return i || img('i/y' + yy + '-' + s + '.jpg');
      });
  }
  function cover(g, im, x, y, w, h, fy) {
    var r = Math.max(w / im.width, h / im.height),
      sw = w / r,
      sh = h / r;
    g.drawImage(im, (im.width - sw) / 2, Math.max(0, (im.height - sh) * (fy == null ? 0.3 : fy)), sw, sh, x, y, w, h);
  }
  function lines(g, t, w, px, min, font) {
    var words = String(t).split(' ');
    for (; px >= min; px -= 2) {
      g.font = font(px);
      var L = [],
        cur = '';
      words.forEach(function (wd) {
        var tr = cur ? cur + ' ' + wd : wd;
        if (g.measureText(tr).width > w && cur) {
          L.push(cur);
          cur = wd;
        } else cur = tr;
      });
      L.push(cur);
      if (
        L.length <= 2 &&
        L.every(function (l) {
          return g.measureText(l).width <= w;
        })
      )
        return { px: px, L: L };
    }
    g.font = font(min);
    return { px: min, L: [t] };
  }
  function first(list) {
    list = (list || []).filter(Boolean);
    var i = 0;
    function nx() {
      if (i >= list.length) return Promise.resolve(null);
      return img(list[i++]).then(function (r) {
        return r || nx();
      });
    }
    return nx();
  }
  var MIX = {
    band: '#2B2628',
    paper: '#F5EFE2',
    warm: '#F2CF62',
    light: '#F2EDE3',
    ink2: '#D68638',
    stripe: ['#F2CF62', '#D68638', '#9FCB8A', '#E07A5F'],
    dates: 'Aug 5–8, 2027 · Pendarvis Farm',
  };
  function draw(y, names, opt) {
    var d = (A() && A().state && A().state.data) || {},
      mix = y === 'mix',
      K = mix ? MIX : (d.yearBrand || {})[y];
    if (!K) return Promise.reject('no kit');
    var items = (names || []).slice(0, 5).map(function (z) {
      return typeof z === 'string' ? { n: z, im: null } : z;
    });
    var C = colors(y, K),
      W = 1080,
      H = 1920,
      yy = String(y).slice(2),
      c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var g = c.getContext('2d');
    var P14 = function (px) {
        return px + 'px "Pickathon 2014"';
      },
      BR = function (w) {
        return function (px) {
          return w + ' ' + px + 'px "Bricolage Grotesque", sans-serif';
        };
      };
    var fonts =
      document.fonts && document.fonts.load
        ? Promise.all([
            document.fonts.load(P14(190)),
            document.fonts.load(BR(800)(58)),
            document.fonts.load(BR(600)(30)),
          ]).catch(function () {})
        : Promise.resolve();
    return fonts
      .then(function () {
        return Promise.all(
          [
            img(mix ? 'logo27-gold.png' : HZ[y] ? 'i/hz/y' + yy + '.webp' : ''),
            img(mix ? 'logo27-bat-only.png' : 'i/yb/y' + yy + '.webp'),
          ].concat(
            items.map(function (it) {
              return it.im ? first(it.im) : actImg(y, it.n);
            })
          )
        );
      })
      .then(function (I) {
        var hz = I[0],
          seal = I[1],
          ph = I.slice(2);
        g.fillStyle = C.B;
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#15110F';
        g.fillRect(0, 0, W, 132);
        if (mix && hz) {
          var lw = (hz.width * 96) / hz.height;
          g.drawImage(hz, (W - lw) / 2, 18, lw, 96);
        } else if (hz) {
          var hw = (hz.width * 132) / hz.height;
          for (var hx0 = (W - hw) / 2; hx0 > -hw; hx0 -= hw);
          for (; hx0 < W; hx0 += hw) g.drawImage(hz, hx0, 0, hw, 132);
        }
        g.fillStyle = (K.stripe && K.stripe[0]) || K.ink2 || '#F2CF62';
        g.fillRect(0, 132, W, 4);
        var TB = 136,
          TH = 330; /* top block */
        if (seal) {
          g.save();
          g.beginPath();
          g.rect(0, TB, W, TH);
          g.clip();
          g.globalAlpha = C.seal;
          g.drawImage(seal, W - 440, TB - 70, 560, 560);
          g.restore();
          g.drawImage(seal, 84, TB + 62, 190, 190);
        }
        var tx = seal ? 314 : 84;
        g.textBaseline = 'alphabetic';
        var TT = String((opt && opt.title) || '')
          .trim()
          .toUpperCase(); /* Dec 6 (Zale): their own title, in Pickathon type */
        g.fillStyle = C.kick;
        g.font = BR(800)(30);
        if ('letterSpacing' in g) g.letterSpacing = '6px';
        g.fillText(
          opt && opt.kick
            ? opt.kick
            : TT
            ? mix
              ? 'MY PICKATHON FIVE'
              : 'PICKATHON ' + y + ' · MY FIVE'
            : mix
              ? 'MY PICKATHON'
              : items.length === 5
                ? 'MY TOP FIVE'
                : 'MY FAVORITES',
          tx,
          TB + 92
        );
        if ('letterSpacing' in g) g.letterSpacing = '4px';
        g.fillStyle = C.main;
        if (TT) {
          if ('letterSpacing' in g) g.letterSpacing = '2px';
          var TW = W - tx - 84,
            px1 = 150;
          for (; px1 >= 88; px1 -= 4) {
            g.font = P14(px1);
            if (g.measureText(TT).width <= TW) break;
          }
          if (px1 >= 88) g.fillText(TT, tx, TB + 252);
          else {
            var f2 = lines(g, TT, TW, 84, 44, P14);
            g.font = P14(f2.px);
            f2.L.slice(0, 2).forEach(function (l, j, Lx) {
              g.fillText(l, tx, TB + 252 - (Lx.length - 1 - j) * f2.px * 0.95);
            });
          }
        } else {
          g.font = P14(190);
          g.fillText(mix ? (items.length === 5 ? 'FIVE' : 'PICKS') : String(y), tx, TB + 252);
        }
        if ('letterSpacing' in g) g.letterSpacing = '0px';
        g.font = BR(600)(30);
        g.fillText(K.dates || '', tx, TB + 300);
        var RY = TB + TH + 10,
          RH = 222;
        items.forEach(function (it, i) {
          var n = it.n,
            sub = mix ? it.sub || '' : '',
            y0 = RY + i * RH,
            ink = i % 2 ? C.ink : C.main;
          g.fillStyle = K.paper || '#F5EFE2';
          g.fillRect(84, y0, 242, 206);
          if (ph[i]) cover(g, ph[i], 90, y0 + 6, 230, 194);
          else {
            g.fillStyle = C.B;
            g.fillRect(90, y0 + 6, 230, 194);
            if (seal) g.drawImage(seal, 135, y0 + 33, 140, 140);
          }
          var fit = lines(g, n, 520, 58, 40, BR(800));
          g.fillStyle = ink;
          g.font = BR(800)(fit.px);
          var lh = fit.px * 1.04,
            ty = y0 + 103 - ((fit.L.length - 1) * lh) / 2 + fit.px * 0.35 - (sub ? 22 : 0);
          fit.L.forEach(function (l, j) {
            g.fillText(l, 366, ty + j * lh);
          });
          if (sub) {
            g.fillStyle = C.kick;
            g.font = BR(600)(28);
            var sf = lines(g, sub, 520, 28, 22, BR(600));
            g.font = BR(600)(sf.px);
            g.fillText(sf.L[0], 366, ty + (fit.L.length - 1) * lh + 48);
          }
          g.fillStyle = C.ink;
          g.font = P14(96);
          g.textAlign = 'right';
          g.fillText(String(i + 1), W - 84, y0 + 138);
          g.textAlign = 'left';
        });
        var AY = 1600,
          st = K.stripe && K.stripe.length ? K.stripe : [C.ink],
          n18 = 18,
          aw = W / n18;
        for (var k = 0; k < n18; k++) {
          g.fillStyle = st[k % st.length];
          g.beginPath();
          g.moveTo(k * aw, AY + 70);
          g.lineTo(k * aw, AY + 35);
          g.arc(k * aw + aw / 2, AY + 35, aw / 2, Math.PI, 0);
          g.lineTo((k + 1) * aw, AY + 70);
          g.closePath();
          g.fill();
        }
        g.fillStyle = '#15110F';
        g.fillRect(0, 1670, W, 250);
        g.textAlign = 'center';
        g.fillStyle = cr(C.ink, '#15110F') >= 4.5 ? C.ink : '#F2CF62';
        g.font = P14(64);
        if ('letterSpacing' in g) g.letterSpacing = '2px';
        g.fillText(((opt && opt.foot) || 'Were you there?').toUpperCase(), W / 2, 1770);
        if ('letterSpacing' in g) g.letterSpacing = '0px';
        g.fillStyle = '#F5EFE2';
        g.font = BR(600)(30);
        g.fillText('Make yours at pickathon.com/my', W / 2, 1822);
        g.globalAlpha = 0.85;
        g.fillText('Aug 5 to 8, 2027 · Pendarvis Farm, Oregon', W / 2, 1866);
        g.globalAlpha = 1;
        g.textAlign = 'left';
        g.strokeStyle = C.main;
        g.globalAlpha = 0.35;
        g.lineWidth = 2;
        g.strokeRect(24, 24, W - 48, H - 48);
        g.globalAlpha = 1;
        return c;
      });
  }

  /* GIFT CARD (Zale Dec 6): the 2027 art and the giver's note always; up to five of their picks if they add them ("see these with me"). G = {f, to, p, note, k:[{n, sub, im}]} */
  function wrap(g, t, w) {
    var out = [];
    String(t)
      .split(/\n/)
      .forEach(function (para) {
        var cur = '';
        para.split(' ').forEach(function (wd) {
          var tr = cur ? cur + ' ' + wd : wd;
          if (g.measureText(tr).width > w && cur) {
            out.push(cur);
            cur = wd;
          } else cur = tr;
        });
        out.push(cur);
      });
    return out;
  }
  function drawGift(G) {
    G = G || {};
    var K = MIX,
      C = colors('mix', K),
      W = 1080,
      H = 1920,
      c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var g = c.getContext('2d');
    var P14 = function (px) {
        return px + 'px "Pickathon 2014"';
      },
      BR = function (w) {
        return function (px) {
          return w + ' ' + px + 'px "Bricolage Grotesque", sans-serif';
        };
      };
    var items = (G.k || []).slice(0, 5),
      many = items.length > 0;
    var fonts =
      document.fonts && document.fonts.load
        ? Promise.all([
            document.fonts.load(P14(190)),
            document.fonts.load(BR(800)(58)),
            document.fonts.load(BR(600)(30)),
          ]).catch(function () {})
        : Promise.resolve();
    return fonts
      .then(function () {
        return Promise.all(
          [img('logo27-gold.png'), img('logo27-bat-only.png')].concat(
            items.map(function (it) {
              return it.im && it.im.length ? first(it.im) : Promise.resolve(null);
            })
          )
        );
      })
      .then(function (I) {
        var lg = I[0],
          bat = I[1],
          ph = I.slice(2),
          ls = function (v) {
            if ('letterSpacing' in g) g.letterSpacing = v;
          };
        g.fillStyle = C.B;
        g.fillRect(0, 0, W, H);
        g.fillStyle = '#15110F';
        g.fillRect(0, 0, W, 132);
        if (lg) {
          var lw = (lg.width * 96) / lg.height;
          g.drawImage(lg, (W - lw) / 2, 18, lw, 96);
        }
        g.fillStyle = K.stripe[0];
        g.fillRect(0, 132, W, 4);
        if (bat) {
          g.save();
          g.globalAlpha = 0.09;
          g.drawImage(bat, W - 560, 150, 640, 640);
          g.restore();
        }
        g.fillStyle = C.kick;
        g.font = BR(800)(30);
        ls('6px');
        g.fillText(('A ticket for ' + (G.to || 'you')).toUpperCase(), 84, 236);
        ls('3px');
        var y0;
        if (many) {
          var px = 150;
          for (; px > 80; px -= 4) {
            g.font = P14(px);
            if (g.measureText('PICKATHON 2027').width <= W - 168) break;
          }
          g.fillStyle = C.main;
          g.fillText('PICKATHON', 84, 236 + px * 0.95 + 14);
          var pw0 = g.measureText('PICKATHON ').width;
          g.fillStyle = C.ink;
          g.fillText('2027', 84 + pw0, 236 + px * 0.95 + 14);
          y0 = 236 + px * 0.95 + 14;
        } else {
          var px2 = 230;
          for (; px2 > 120; px2 -= 6) {
            g.font = P14(px2);
            if (g.measureText('PICKATHON').width <= W - 168) break;
          }
          g.fillStyle = C.main;
          g.fillText('PICKATHON', 84, 236 + px2 * 0.95 + 20);
          g.fillStyle = C.ink;
          g.fillText('2027', 84, 236 + px2 * 1.9 + 30);
          y0 = 236 + px2 * 1.9 + 30;
        }
        ls('0px');
        g.fillStyle = C.main;
        g.font = BR(600)(34);
        g.fillText('Aug 5–8, 2027 · Pendarvis Farm', 84, y0 + 62);
        g.fillStyle = C.kick;
        g.font = BR(800)(30);
        ls('4px');
        g.fillText(String(G.p || 'A Pickathon pass').toUpperCase(), 84, y0 + 112);
        ls('0px');
        y0 += 156;
        if (G.note) {
          g.font = BR(600)(44);
          var NL = wrap(g, '“' + G.note + '”', W - 168 - 64),
            mx = many ? 3 : 8;
          if (NL.length > mx) {
            NL = NL.slice(0, mx);
            NL[mx - 1] = NL[mx - 1].replace(/\s*\S*$/, '') + '…”';
          }
          var ph2 = NL.length * 58 + 118;
          g.fillStyle = K.paper;
          g.fillRect(84, y0, W - 168, ph2);
          g.fillStyle = '#2B2628';
          NL.forEach(function (l, i) {
            g.fillText(l, 116, y0 + 74 + i * 58);
          });
          if (G.f) {
            g.font = BR(800)(32);
            g.textAlign = 'right';
            g.fillText('— ' + G.f, W - 116, y0 + ph2 - 30);
            g.textAlign = 'left';
          }
          y0 += ph2 + 44;
        } else if (G.f) {
          g.fillStyle = C.main;
          g.font = BR(800)(44);
          g.fillText('From ' + G.f, 84, y0 + 40);
          y0 += 96;
        }
        if (many) {
          g.fillStyle = C.kick;
          g.font = BR(800)(30);
          ls('6px');
          g.fillText('SEE THESE WITH ME', 84, y0 + 20);
          ls('0px');
          y0 += 44;
          var RH = Math.max(96, Math.min(160, Math.floor((1580 - y0) / items.length))),
            bw = Math.round(RH * 1.15);
          items.forEach(function (it, i) {
            var r0 = y0 + i * RH,
              bh = RH - 14;
            g.fillStyle = K.paper;
            g.fillRect(84, r0, bw, bh);
            if (ph[i]) cover(g, ph[i], 90, r0 + 6, bw - 12, bh - 12);
            else {
              g.fillStyle = C.B;
              g.fillRect(90, r0 + 6, bw - 12, bh - 12);
              if (bat) g.drawImage(bat, 84 + bw / 2 - bh * 0.3, r0 + bh * 0.2, bh * 0.6, bh * 0.6);
            }
            var tx2 = 84 + bw + 30,
              fit = lines(g, it.n, W - 84 - 90 - tx2, Math.min(50, Math.round(RH * 0.34)), 30, BR(800));
            g.fillStyle = i % 2 ? C.ink : C.main;
            g.font = BR(800)(fit.px);
            var lh = fit.px * 1.04,
              ty = r0 + bh / 2 - ((fit.L.length - 1) * lh) / 2 + fit.px * 0.35 - (it.sub ? 16 : 0);
            fit.L.forEach(function (l, j) {
              g.fillText(l, tx2, ty + j * lh);
            });
            if (it.sub) {
              g.fillStyle = C.kick;
              var sf = lines(g, it.sub, W - 84 - 90 - tx2, 26, 22, BR(600));
              g.font = BR(600)(sf.px);
              g.fillText(sf.L[0], tx2, ty + (fit.L.length - 1) * lh + 40);
            }
            g.fillStyle = C.ink;
            g.font = P14(Math.round(RH * 0.5));
            g.textAlign = 'right';
            g.fillText(String(i + 1), W - 84, r0 + bh / 2 + RH * 0.18);
            g.textAlign = 'left';
          });
        }
        var AY = 1600,
          st = K.stripe,
          n18 = 18,
          aw = W / n18;
        for (var k = 0; k < n18; k++) {
          g.fillStyle = st[k % st.length];
          g.beginPath();
          g.moveTo(k * aw, AY + 70);
          g.lineTo(k * aw, AY + 35);
          g.arc(k * aw + aw / 2, AY + 35, aw / 2, Math.PI, 0);
          g.lineTo((k + 1) * aw, AY + 70);
          g.closePath();
          g.fill();
        }
        g.fillStyle = '#15110F';
        g.fillRect(0, 1670, W, 250);
        g.textAlign = 'center';
        g.fillStyle = '#F2CF62';
        g.font = P14(64);
        ls('2px');
        g.fillText('SEE YOU AT THE FARM', W / 2, 1770);
        ls('0px');
        g.fillStyle = '#F5EFE2';
        g.font = BR(600)(30);
        g.fillText('Open the email from Pickathon to accept your ticket.', W / 2, 1822);
        g.globalAlpha = 0.85;
        g.fillText('Aug 5 to 8, 2027 · Pendarvis Farm, Oregon', W / 2, 1866);
        g.globalAlpha = 1;
        g.textAlign = 'left';
        g.strokeStyle = C.main;
        g.globalAlpha = 0.35;
        g.lineWidth = 2;
        g.strokeRect(24, 24, W - 48, H - 48);
        g.globalAlpha = 1;
        return c;
      });
  }
  var css =
    '.pk5-o{position:fixed;left:10px;right:10px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:9000;max-width:440px;margin:0 auto;background:#15110F;color:#F5EFE2;border:1px solid rgba(242,207,98,.5);border-radius:var(--ds-r-drawer);padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.6);font-family:"Bricolage Grotesque",sans-serif}' +
    '@media (min-width:1025px){.pk5-o{bottom:24px}}.pk5-o .tp{display:flex;gap:12px;align-items:center}.pk5-o img{width:52px;height:52px;flex:none}.pk5-o p{margin:0;font-size:16px;line-height:1.35}' +
    '.pk5-o .bb{display:flex;gap:10px;margin-top:14px}.pk5-b{flex:1;min-height:48px;border-radius:var(--ds-r-chip);font:800 15px "Bricolage Grotesque",sans-serif;cursor:pointer;padding:0 14px;white-space:nowrap}.pk5-v .pk5-b{flex:1 1 auto;padding:0 10px}.pk5-b.y{background:transparent;color:#F2CF62;border:2px solid var(--ds-gold)}.pk5-b.n{background:transparent;color:#F5EFE2;border:2px solid #5a5254}' +
    '.pk5-t{position:fixed;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9000;max-width:440px;margin:0 auto;background:#15110F;color:#F5EFE2;border-radius:var(--ds-r-box);padding:12px 14px;font:600 15px "Bricolage Grotesque",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5)}@media (min-width:1025px){.pk5-t{bottom:24px}}' +
    '.pk5-nm{display:flex;align-items:center;gap:10px;color:#F2EDE3;font:700 15px "Bricolage Grotesque",sans-serif}.pk5-nm input{width:130px;height:44px;padding:0 10px;border-radius:8px;border:2px solid #6A6163;background:transparent;color:#F2EDE3;font:inherit;font-size:16px}' +
    '.pk5-v{position:fixed;inset:0;z-index:9500;background:rgba(10,8,8,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px}.pk5-v img{flex:0 1 auto;min-height:0;max-height:calc(100vh - 120px);max-width:100%;border-radius:var(--ds-r-media);box-shadow:0 10px 40px rgba(0,0,0,.6)}.pk5-x{min-height:44px;padding:0 18px;border:0;background:transparent;color:var(--ds-text);font:700 15px "Bricolage Grotesque",sans-serif;cursor:pointer}.pk5-tip{margin:0;max-width:420px;text-align:center;font:500 14px/1.4 "Bricolage Grotesque",sans-serif;color:var(--ds-text-2)}.pk5-sh{display:flex;gap:4px;padding:3px;border-radius:999px;background:var(--ds-bg-raised)}.pk5-sh button{min-height:44px;padding:0 16px;border:0;border-radius:999px;background:transparent;color:var(--ds-text);font:700 15px "Bricolage Grotesque",sans-serif;cursor:pointer}.pk5-sh button[aria-pressed=true]{background:var(--ds-gold);color:var(--ds-text-on-gold)}.pk5-v .bb{flex-wrap:wrap;display:flex;gap:10px;width:100%;max-width:420px}';
  function css1() {
    if (document.getElementById('pk5-css')) return;
    var s = document.createElement('style');
    s.id = 'pk5-css';
    s.textContent = css;
    document.head.appendChild(s);
  }
  function close(sel) {
    var x = document.querySelector(sel);
    if (x) x.remove();
  }
  function toast(t) {
    css1();
    close('.pk5-t');
    var d = document.createElement('div');
    d.className = 'pk5-t';
    d.setAttribute('role', 'status');
    d.textContent = t;
    document.body.appendChild(d);
    setTimeout(function () {
      d.remove();
    }, 4200);
  }
  function offer(y) {
    y = String(y);
    var L = J(OFF, []);
    if (L.indexOf(y) >= 0) return;
    var first = !L.length;
    L.push(y);
    try {
      localStorage.setItem(OFF, JSON.stringify(L));
    } catch (e) {}
    css1();
    close('.pk5-o');
    var d = document.createElement('div');
    d.className = 'pk5-o';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Share your ' + y + ' five');
    d.innerHTML =
      '<div class="tp"><img src="i/yb/y' +
      y.slice(2) +
      '.webp" alt=""><p>' +
      (first
        ? '<b>That’s your ' + y + ' five.</b> Share it with friends. You can also find it any time in My Pickathon.'
        : '<b>That’s your ' + y + ' five.</b> Share it?') +
      '</p></div><div class="bb"><button type="button" class="pk5-b y" data-p5="go">Share my five</button><button type="button" class="pk5-b n" data-p5="no">Not now</button></div>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p5]');
      if (!b) return;
      d.remove();
      if (b.dataset.p5 === 'go') {
        var a = A();
        share(y, a && a.pPicks ? a.pPicks(y) : []);
      } else toast('You can always share your picks with friends from My Pickathon, behind this star.');
    });
    document.body.appendChild(d);
    try {
      d.querySelector('.pk5-b.y').focus({ preventScroll: true });
    } catch (e) {}
  }
  function share(y, names) {
    y = String(y);
    if (!names || !names.length) {
      var a = A();
      names = a && a.pPicks ? a.pPicks(y) : [];
    }
    css1();
    return draw(y, names).then(function (c) {
      c.toBlob(function (bl) {
        var u = URL.createObjectURL(bl),
          f = null;
        try {
          f = new File([bl], 'my-pickathon-' + y + '-five.png', { type: 'image/png' });
        } catch (e) {}
        close('.pk5-v');
        var v = document.createElement('div');
        v.className = 'pk5-v';
        v.setAttribute('role', 'dialog');
        v.setAttribute('aria-label', 'Your ' + y + ' five');
        var canShare = !!(f && navigator.canShare && navigator.canShare({ files: [f] }));
        v.innerHTML =
          '<img src="' +
          u +
          '" alt="My top five, Pickathon ' +
          y +
          ': ' +
          esc(names.slice(0, 5).join(', ')) +
          '"><div class="bb">' +
          (canShare ? '<button type="button" class="pk5-b y" data-p5="sh">Share</button>' : '') +
          '<a class="pk5-b ' +
          (canShare ? 'n' : 'y') +
          '" style="display:grid;place-items:center;text-decoration:none" href="' +
          u +
          '" download="my-pickathon-' +
          y +
          '-five.png">Save image</a><button type="button" class="pk5-b n" data-p5="x">Close</button></div>';
        v.addEventListener('click', function (e) {
          var b = e.target.closest('[data-p5]');
          if ((b && b.dataset.p5 === 'x') || e.target === v) {
            v.remove();
            return;
          }
          if (b && b.dataset.p5 === 'sh')
            navigator
              .share({
                files: [f],
                title: 'My Pickathon ' + y + ' five',
                text: 'My top five from Pickathon ' + y + '. Were you there?',
              })
              .catch(function () {});
        });
        document.addEventListener('keydown', function k(e) {
          if (e.key === 'Escape') {
            v.remove();
            document.removeEventListener('keydown', k);
          }
        });
        document.body.appendChild(v);
      }, 'image/png');
    });
  }
  /* ANY FIVE (Zale Dec 3): one card for any five stars. Latest five unless you swapped (pk-five-pick-2027). All from one year = that year's top-five card; a mix = the My Pickathon five card. */
  var PICK = 'pk-five-pick-2027',
    OFA = 'pk-five-any-offered',
    TTL = 'pk-five-title-2027';
  function title() {
    try {
      return String(localStorage.getItem(TTL) || '').slice(0, 30);
    } catch (e) {
      return '';
    }
  }
  function pile() {
    return window.__pkStar && window.__pkStar.all ? window.__pkStar.all() : [];
  }
  function chosen() {
    var P = pile(),
      keys = J(PICK, []).filter(function (k) {
        return P.some(function (z) {
          return z.k === k;
        });
      }),
      o = keys.map(function (k) {
        return P.filter(function (z) {
          return z.k === k;
        })[0];
      });
    if (!o.length)
      o = P.filter(function (z) {
        return z.kind === 'act' || z.kind === 'set';
      })
        .concat(
          P.filter(function (z) {
            return z.kind !== 'act' && z.kind !== 'set';
          })
        )
        .slice(0, 5); /* Zale Dec 25: this year's bands and sets lead the five; past years fill what is left */
    return o.slice(0, 5);
  } /* your own pick wins as picked; otherwise the latest five */
  function oneYear(L) {
    var d = (A() && A().state && A().state.data) || {},
      y = L.length && L[0].y;
    return y &&
      L.every(function (z) {
        return z.y === y;
      }) &&
      (d.yearBrand || {})[y]
      ? y
      : null;
  }
  function offerAny() {
    if (J(OFA, 0)) return;
    try {
      localStorage.setItem(OFA, '1');
    } catch (e) {}
    css1();
    close('.pk5-o');
    var d = document.createElement('div');
    d.className = 'pk5-o';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Make your five card');
    d.innerHTML =
      '<div class="tp"><img src="logo27-bat-only.png" alt=""><p><b>That’s five.</b> Make your card and share it. Your stars live behind the star at the top.</p></div><div class="bb"><button type="button" class="pk5-b y" data-p5="go">Make my card</button><button type="button" class="pk5-b n" data-p5="no">Not now</button></div>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p5]');
      if (!b) return;
      d.remove();
      if (b.dataset.p5 === 'go') shareAny();
      else toast('Make your card any time from My Pickathon, behind the star.');
    });
    document.body.appendChild(d);
    try {
      d.querySelector('.pk5-b.y').focus({ preventScroll: true });
    } catch (e) {}
  }
  function shareAny() {
    var L = chosen();
    if (!L.length) return Promise.resolve();
    var y = oneYear(L) || 'mix';
    return draw(y, L, { title: title() }).then(function (c) {
      view(c, y, L);
    });
  }
  /* o (optional): {link(), text, alt, file} for a picture that isn't a five */
  /* the finished picture: share it, copy its link, save it. o: {link, alt, file, text, shapes(shape) -> a canvas for 'story' or 'post'} */
  function view(c, y, L, o) {
    css1();
    o = o || {};
    var link = o.link || function () {
        return window.__pkFriend.fiveLink(L);
      },
      nm = 'my-pickathon-' + (o.file || (y === 'mix' ? 'five' : y + '-five')) + '.png',
      f = null,
      shape = 'story';
    function blob(c, then) {
      c.toBlob(function (bl) {
        f = null;
        try {
          f = new File([bl], nm, { type: 'image/png' });
        } catch (e) {}
        then(URL.createObjectURL(bl));
      }, 'image/png');
    }
    blob(c, function (u) {
      close('.pk5-v');
      var v = document.createElement('div');
      v.className = 'pk5-v';
      v.setAttribute('role', 'dialog');
      v.setAttribute('aria-modal', 'true');
      v.setAttribute('aria-label', 'Your picture to share');
      var canShare = !!(f && navigator.canShare && navigator.canShare({ files: [f] })),
        canCopy = !!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write),
        many = !o.link && (pile().length > L.length || pile().length > 5);
      v.innerHTML =
        '<img src="' +
        u +
        '" alt="' +
        esc(
          o.alt ||
            'My Pickathon five: ' +
              L.map(function (z) {
                return z.n;
              }).join(', ')
        ) +
        '">' +
        (o.shapes
          ? '<div class="pk5-sh" role="group" aria-label="Shape"><button type="button" data-p5="story" aria-pressed="true">For a story</button><button type="button" data-p5="post" aria-pressed="false">For a post</button></div>'
          : '') +
        (o.shapes ? '' : '<label class="pk5-nm">First name on the link <input maxlength="24" autocomplete="given-name" placeholder="Optional" value="' + esc(window.__pkFriend.myName()) + '"></label>') +
        '<div class="bb">' +
        (canShare ? '<button type="button" class="pk5-b y" data-p5="sh">Post the picture</button>' : '<a class="pk5-b y" style="display:grid;place-items:center;text-decoration:none" href="' + u + '" download="' + nm + '">Save picture</a>') +
        (navigator.share ? '<button type="button" class="pk5-b n" data-p5="ln">' + (o.to ? 'Text ' + esc(o.to) : 'Text the link') + '</button>' : canCopy ? '<button type="button" class="pk5-b n" data-p5="ci">Copy picture</button>' : '') +
        (navigator.share ? '' : '<button type="button" class="pk5-b n" data-p5="cp">Copy link</button>') +
        (many ? '<button type="button" class="pk5-b n" data-p5="sw">Swap</button>' : '') +
        '</div><p class="pk5-tip" role="status">' +
        (canShare ? 'We copy your link when you post. In a story, add a Link sticker over the web address and paste.' : 'Paste the link in a post or a message. It opens this card.') +
        '</p><button type="button" class="pk5-x" data-p5="x">Close</button>';
      var tip = v.querySelector('.pk5-tip'),
        from = document.activeElement,
        pushed = false,
        gone = function () {
          window.removeEventListener('popstate', onpop);
          v.remove();
          if (from && from.isConnected) from.focus({ preventScroll: true });
        },
        /* the phone's Back takes this view down and nothing else, the way the Info Sheet does (0019) */
        onpop = function () {
          if (!v.isConnected || !(history.state && history.state.pkShare)) gone();
        },
        shut = function () {
          if (pushed && v.isConnected && history.state && history.state.pkShare) history.back();
          else gone();
        };
      try {
        history.pushState(Object.assign({}, history.state, { pkShare: 1 }), '', location.href);
        pushed = true;
      } catch (e) {}
      window.addEventListener('popstate', onpop);
      v.addEventListener('click', function (e) {
        var b = e.target.closest('[data-p5]'),
          k = b && b.dataset.p5;
        if (k === 'x' || e.target === v) return shut();
        if (k === 'sw') {
          shut();
          return setTimeout(swap, 80); /* after Back has settled */
        }
        if ((k === 'story' || k === 'post') && k !== shape) {
          shape = k;
          v.querySelectorAll('.pk5-sh button').forEach(function (x) {
            x.setAttribute('aria-pressed', String(x.dataset.p5 === k));
          });
          return o.shapes(k).then(function (c2) {
            blob(c2, function (u2) {
              v.querySelector('img').src = u2;
              var a = v.querySelector('a[download]');
              if (a) a.href = u2;
            });
          });
        }
        if (k === 'cp')
          return navigator.clipboard.writeText(link()).then(
            function () {
              b.textContent = 'Link copied';
              setTimeout(function () {
                b.textContent = 'Copy link';
              }, 2000);
            },
            function () {}
          );
        if (k === 'ci')
          return navigator.clipboard.write([new ClipboardItem({ 'image/png': f })]).then(
            function () {
              b.textContent = 'Picture copied';
            },
            function () {
              tip.textContent = 'This browser can’t copy a picture. Save it instead.';
            }
          );
        /* a link on its own: Messages, WhatsApp and the rest show its picture and it can be tapped */
        if (k === 'ln') return navigator.share({ title: o.title || 'My Pickathon', text: o.say || undefined, url: link() }).catch(function () {});
        /* the picture goes alone, because iPhones can drop a picture sent together with words; the link waits on the clipboard for a story's Link sticker */
        if (k === 'sh') {
          if (navigator.clipboard && navigator.clipboard.writeText)
            navigator.clipboard.writeText(link()).then(
              function () {
                tip.textContent = 'Link copied. In a story, add a Link sticker over the web address and paste.';
              },
              function () {
                tip.textContent = 'In a story, add a Link sticker with pickathon.com/bingo.';
              }
            );
          navigator.share({ files: [f] }).catch(function () {});
        }
      });
      document.addEventListener('keydown', function k(e) {
        if (e.key === 'Escape') {
          shut();
          document.removeEventListener('keydown', k);
        }
      });
      var nmI = v.querySelector('.pk5-nm input');
      if (nmI) nmI.addEventListener('input', function (e) {
        try {
          localStorage.setItem('pk-myname', e.target.value.trim());
        } catch (x) {}
      });
      document.body.appendChild(v);
      v.querySelector('.bb button,.bb a').focus({ preventScroll: true });
    });
  }
  function swap(after) {
    css1();
    var P = pile(),
      sel = chosen().map(function (z) {
        return z.k;
      }),
      msg = '';
    var css2 =
      '.pk5-w{position:fixed;inset:0;z-index:9500;background:rgba(10,8,8,.92);display:flex;align-items:center;justify-content:center;padding:16px}.pk5-w .in{position:relative;background:#15110F;color:#F5EFE2;border-radius:var(--ds-r-drawer);max-width:460px;width:100%;max-height:calc(100vh - 32px);display:flex;flex-direction:column;font-family:"Bricolage Grotesque",sans-serif}.pk5-w h2{margin:0;padding:18px 60px 4px 18px;font:800 22px "Bricolage Grotesque",sans-serif}.pk5-w .x5{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:6px;border:2px solid #5a5254;background:transparent;color:#F5EFE2;font-size:22px;cursor:pointer}' +
      '.pk5-w .hn{margin:0;padding:0 18px 10px;color:#CFC9BC;font-size:16px}.pk5-w .hn.w{color:#F0A487}.pk5-w .tl{display:block;padding:0 18px 12px;font-size:14px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#CFC9BC}.pk5-w .tl input{display:block;width:100%;box-sizing:border-box;margin-top:6px;min-height:48px;padding:0 12px;border-radius:var(--ds-r-chip);border:2px solid #3A3436;background:#0E0B0A;color:#F5EFE2;font:600 17px "Bricolage Grotesque",sans-serif;text-transform:none;letter-spacing:0}' +
      '.pk5-w ul{list-style:none;margin:0;padding:0 10px;overflow:auto;flex:1}.pk5-w li{display:flex;align-items:center;gap:6px}.pk5-w li .rw{display:flex;align-items:center;gap:12px;flex:1;min-width:0;min-height:60px;padding:6px 8px;border:0;border-radius:var(--ds-r-media);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}.pk5-w li .rw[aria-pressed=true]{background:rgba(242,207,98,.12)}.pk5-w li img{width:48px;height:48px;object-fit:cover;border-radius:var(--ds-r-chip);flex:none;background:#2B2628}.pk5-w li b{display:block;font-size:16px}.pk5-w li small{display:block;color:#B9B3A6;font-size:14px}' +
      '.pk5-w li u{margin-left:auto;flex:none;width:28px;height:28px;border-radius:50%;border:2px solid #6a6264;text-decoration:none;display:grid;place-items:center;color:#15110F;font-weight:800;font-size:14px}.pk5-w li .rw[aria-pressed=true] u{background:#F2CF62;border-color:#F2CF62}.pk5-w li .up{flex:none;width:44px;height:44px;border-radius:6px;border:2px solid #5a5254;background:transparent;color:#F5EFE2;font:800 18px "Bricolage Grotesque",sans-serif;cursor:pointer}.pk5-w li .up[hidden]{display:block;visibility:hidden}.pk5-w .bb{display:flex;gap:10px;padding:14px 18px 18px}';
    if (!document.getElementById('pk5-css3')) {
      var st = document.createElement('style');
      st.id = 'pk5-css3';
      st.textContent = css2;
      document.head.appendChild(st);
    }
    var w = document.createElement('div');
    w.className = 'pk5-w';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    w.setAttribute('aria-label', 'Edit your five');
    var ord = sel.slice().concat(
      P.map(function (z) {
        return z.k;
      }).filter(function (k) {
        return sel.indexOf(k) < 0;
      })
    );
    function byK(k) {
      return P.filter(function (z) {
        return z.k === k;
      })[0];
    }
    function row(k) {
      var z = byK(k),
        on = sel.indexOf(k) >= 0,
        src = (z.im && z.im[0]) || z.fb,
        p = sel.indexOf(k);
      return (
        '<li><button type="button" class="rw" data-k="' +
        esc(k) +
        '" aria-pressed="' +
        on +
        '"><img src="' +
        esc(src) +
        '" alt="" data-fb="' +
        esc(z.fb) +
        '" onerror="if(this.src.indexOf(this.dataset.fb)<0)this.src=this.dataset.fb"><span><b>' +
        esc(z.n) +
        '</b><small>' +
        esc(z.sub || '') +
        '</small></span><u>' +
        (on ? p + 1 : '') +
        '</u></button><button type="button" class="up" data-up="' +
        esc(k) +
        '" aria-label="Move ' +
        esc(z.n) +
        ' up"' +
        (on && p > 0 ? '' : ' hidden tabindex="-1"') +
        '>↑</button></li>'
      );
    }
    function list() {
      ord = sel.slice().concat(
        ord.filter(function (k) {
          return sel.indexOf(k) < 0;
        })
      );
      var u = w.querySelector('ul'),
        sc = u.scrollTop;
      u.innerHTML = ord.map(row).join('');
      u.scrollTop = sc;
      var hn = w.querySelector('.hn');
      hn.className = 'hn' + (msg ? ' w' : '');
      hn.textContent =
        msg || (sel.length ? sel.length + ' of 5 picked. ↑ moves one up; #1 goes on top.' : 'Pick at least one.');
      w.querySelector('[data-p5=ok]').disabled = !sel.length;
    }
    w.innerHTML =
      '<div class="in"><h2>Edit my five</h2><button type="button" class="x5" data-p5="x" aria-label="Close">×</button><label class="tl">Title <input type="text" maxlength="30" placeholder="My Pickathon five" value="' +
      esc(title()) +
      '"></label><p class="hn" role="status"></p><ul></ul><div class="bb"><button type="button" class="pk5-b y" data-p5="ok">Save</button><button type="button" class="pk5-b n" data-p5="x">Cancel</button></div></div>';
    w.addEventListener('click', function (e) {
      if (e.target === w) {
        w.remove();
        return;
      }
      var r = e.target.closest('[data-k]'),
        u = e.target.closest('[data-up]'),
        b = e.target.closest('[data-p5]');
      if (u) {
        var i = sel.indexOf(u.dataset.up);
        if (i > 0) {
          sel.splice(i, 1);
          sel.splice(i - 1, 0, u.dataset.up);
        }
        msg = '';
        list();
        var nb = w.querySelector('[data-up="' + u.dataset.up.replace(/"/g, '\\"') + '"]');
        if (nb && !nb.hidden) nb.focus();
        return;
      }
      if (r) {
        var k = r.dataset.k,
          j = sel.indexOf(k);
        msg = '';
        if (j >= 0) sel.splice(j, 1);
        else if (sel.length < 5) sel.push(k);
        else msg = 'Five is the most. Tap one to take it off.';
        list();
        return;
      }
      if (b && b.dataset.p5 === 'x') {
        w.remove();
        return;
      }
      if (b && b.dataset.p5 === 'ok') {
        try {
          localStorage.setItem(PICK, JSON.stringify(sel));
          localStorage.setItem(TTL, w.querySelector('.tl input').value.trim().slice(0, 30));
        } catch (er) {}
        w.remove();
        if (typeof after === 'function') after();
        else shareAny();
      }
    });
    document.addEventListener('keydown', function k(e) {
      if (e.key === 'Escape' && document.contains(w)) {
        w.remove();
        document.removeEventListener('keydown', k);
      }
    });
    document.body.appendChild(w);
    list();
    try {
      w.querySelector('.tl input').focus({ preventScroll: true });
    } catch (e) {}
  }
  window.__pkFive = {
    offer: offer,
    offerAny: offerAny,
    shareAny: shareAny,
    swap: swap,
    chosen: chosen,
    view: view,
    share: share,
    draw: draw,
    drawGift: drawGift,
    title: title,
    oneYear: oneYear,
    colors: function (y) {
      var d = (A() && A().state && A().state.data) || {};
      return colors(String(y), (d.yearBrand || {})[y]);
    },
  };
})();
