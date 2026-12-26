/*pk-sg: Schedule grid r2 (Design My Pickathon, Nov 24; Zale "Build as drawn"). Desktop: a column per place, time runs down. Phone: places down the side, the day slides sideways. Gold = in your plan, or matches a thing to do you starred on Tickets (window.__pkXS). Data: window.__pkSG, set by the app each render.*/
(function () {
  var ORD = [
    'woods',
    'paddock',
    'galaxy',
    'cherryhill',
    'windmill',
    'grove',
    'lucky',
    'farmhouse',
    'coyote',
    'refuge',
    'curation',
  ];
  var CAT = {
    wellness: 'wellness',
    family: 'family',
    comedy: 'comedy',
    literary: 'literary',
    djs: 'djs',
    music: 'music',
    food: 'curation',
    drinks: 'curation',
    curation: 'curation',
  };
  var STOP = { before: 1, music: 1, school: 1, under: 1, night: 1, after: 1, morning: 1, classes: 1, curation: 1 };
  var SV = function (on) {
    return (
      '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><g data-pki="follow" fill="' + (on ? '#F2CF62' : 'none') + '" stroke="' + (on ? '#F2CF62' : 'rgba(245,239,226,.6)') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 3.7l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.8l-5.2 2.9L8 13.8l-4.4-4 5.9-.7z"/></g></svg>'
    );
  };
  var esc = function (t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  var css =
    '#pk-sg{position:relative;margin:0 0 36px}#pk-sg .sg-sc{overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}#pk-sg .sg-sc::-webkit-scrollbar{display:none}' +
    '#pk-sg .sg-in{position:relative}#pk-sg .sg-b{position:absolute;border-radius:6px;background:#3d3638;border-left:3px solid rgba(245,239,226,.28);overflow:hidden}' +
    '#pk-sg .sg-b.wellness,#pk-sg .sg-b.family{background:#343a39}#pk-sg .sg-b.djs{background:#3a3440}#pk-sg .sg-b.curation{background:#3f3a31}#pk-sg .sg-b.comedy,#pk-sg .sg-b.literary{background:#3a3634}' +
    '#pk-sg .sg-b.on{border-left-color:#F2CF62;background:#4a3f2c}#pk-sg .sg-b.auto{border-left-color:#F2CF62;border-left-style:dashed}' +
    '#pk-sg .sg-o{position:absolute;inset:0;width:100%;height:100%;padding:5px 30px 4px 8px;border:0;background:transparent;color:#F5EFE2;font:inherit;text-align:left;cursor:pointer;line-height:1.15;display:block}' +
    '#pk-sg .sg-o b{display:block;font-size:13.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#pk-sg .sg-o i{display:block;font-style:normal;color:#B9B3A6;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#pk-sg .sg-o i.tg{color:#F2CF62;font-weight:800}' +
    '#pk-sg .sg-s{position:absolute;right:0;top:0;width:34px;height:40px;padding:6px 0 0;border:0;background:transparent;cursor:pointer;display:flex;justify-content:center;align-items:flex-start}' +
    /* Dec 12 (design_studio-168): the star's tap area is 44x44 without changing its look */
    '#pk-sg .sg-s::after{content:"";position:absolute;left:-10px;top:-2px;width:44px;height:44px}' +
    '#pk-sg .sg-hr{position:absolute;border-color:rgba(245,239,226,.09);border-style:solid;border-width:0}#pk-sg .sg-hr span{position:absolute;font-size:12px;font-weight:800;color:#F2CF62;white-space:nowrap}' +
    '#pk-sg .sg-now{position:absolute;z-index:2;background:#F2CF62;pointer-events:none}#pk-sg .sg-now span{position:absolute;background:#F2CF62;color:#2B2628;font-size:10px;font-weight:900;padding:2px 5px;border-radius:3px}' +
    '#pk-sg .sg-hd{border:0;background:transparent;color:#F5EFE2;font:inherit;font-size:13px;font-weight:800;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;padding:0 2px;min-height:44px;line-height:1.1;text-align:center}#pk-sg .sg-hd img{width:42px;height:42px}' +
    '#pk-sg .sg-heads{display:flex;position:sticky;top:0;z-index:4;background:#2B2628;padding:8px 0;border-bottom:1px solid rgba(245,239,226,.12)}' +
    '#pk-sg .sg-ad{display:flex;gap:10px;align-items:flex-start;margin:10px 0 12px;padding:0 0 10px;border-bottom:1px solid rgba(245,239,226,.12)}#pk-sg .sg-adk{flex:none;width:40px;margin:8px 0 0;font-size:12px;font-weight:800;color:#F2CF62;line-height:1.1}#pk-sg .sg-ad>div{display:flex;flex-wrap:wrap;gap:6px}#pk-sg .sg-ad button{display:flex;align-items:center;gap:8px;max-width:340px;min-height:44px;padding:4px 10px 4px 6px;border:0;border-left:3px solid rgba(245,239,226,.28);border-radius:5px;background:#343a39;color:#B9B3A6;font:inherit;font-size:12px;line-height:1.2;text-align:left;cursor:pointer}#pk-sg .sg-ad button img{width:26px;height:26px;flex:none}#pk-sg .sg-ad button.on{border-left-color:#F2CF62;background:#4a3f2c}#pk-sg .sg-ad b{display:block;color:#F5EFE2;font-weight:800;font-size:13px}' +
    '#pk-sg .sg-lc{position:sticky;left:0;z-index:3;width:76px;background:#2B2628;box-shadow:6px 0 10px rgba(0,0,0,.4)}#pk-sg .sg-rl{position:absolute;left:0;width:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:0;background:transparent;color:#F5EFE2;font:inherit;font-size:14px;font-weight:800;text-align:center;line-height:1;padding:0 4px;cursor:pointer;overflow-wrap:anywhere;hyphens:auto}#pk-sg .sg-rl{overflow-wrap:normal;word-break:normal;hyphens:none;padding-left:0;padding-right:0;font-size:12px}#pk-sg .sg-rl img{width:26px;height:26px}' +
    '#pk-sg .sg-rr{position:absolute;left:0;right:0;border-top:1px solid rgba(245,239,226,.08)}#pk-sg .sg-ft{margin:8px 0 0;color:#B9B3A6;font-size:13px}#pk-sg .sg-em{padding:20px;border:1px solid rgba(242,237,227,.14);border-radius:14px;color:#B9B3A6}' +
    '.pk-sg-mode{max-width:300px}#pk-sg.dk .sg-o{padding:5px 6px 4px 7px}#pk-sg.dk .sg-o b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:13px;line-height:1.12;margin-bottom:2px}#pk-sg.dk .sg-s{top:auto;bottom:0;width:34px;height:34px;padding:0;align-items:center}#pk-sg.dk .sg-o i{padding-right:24px}#pk-sg.dk .sg-o i.tg{display:none}';
  var mem = {},
    RAF = 0,
    ACT = {};
  function mins(iso, day) {
    return Math.round((Date.parse(iso.replace(' ', 'T') + ':00Z') - Date.parse(day + 'T00:00:00Z')) / 6e4);
  }
  function t12(m) {
    var H = Math.floor(m / 60) % 24,
      M = m % 60;
    return ((H + 11) % 12) + 1 + (M ? ':' + (M < 10 ? '0' : '') + M : '') + (H < 12 ? 'a' : 'p');
  }
  function flags(sets) {
    var F = {},
      X = [];
    try {
      X = (window.__pkXS && window.__pkXS.all && window.__pkXS.all()) || [];
    } catch (e) {}
    try {
      var SSm = JSON.parse(localStorage.getItem('pk-sstars-2027') || 'null') || {};
      Object.keys(SSm).forEach(function (k) {
        F[k] = SSm[k].t || 'this';
      });
    } catch (e) {}
    X.forEach(function (r) {
      var c = CAT[r.e] || r.e,
        pool = sets.filter(function (s) {
          return s.hk === r.hk && s.l === c;
        });
      if (!pool.length) return;
      var kw = String(r.t || '')
        .toLowerCase()
        .split(/[^a-z]+/)
        .filter(function (w) {
          return w.length >= 5 && !STOP[w];
        });
      var hit = pool.filter(function (s) {
        var n = s.n.toLowerCase();
        return kw.some(function (w) {
          return n.indexOf(w.slice(0, 5)) >= 0;
        });
      });
      (hit.length ? hit : pool).forEach(function (s) {
        if (!F[s.id]) F[s.id] = r.t;
      });
    });
    return F;
  }
  /* min = the fewest minutes a tile takes up on screen: a 15-minute set is drawn wider than its time, so the next set takes the row below
     instead of lying over it (Site QA -19, Jokey Jokes under Fyutch) */
  function lanes(list, min) {
    var L = [];
    list
      .sort(function (a, b) {
        return a.a - b.a;
      })
      .forEach(function (x) {
        var i = 0;
        while (i < L.length && L[i] > x.a) i++;
        L[i] = Math.max(x.b, x.a + (min || 0));
        x.ln = i;
      });
    return Math.max(1, L.length);
  }
  function blk(x, F, style, meta) {
    var s = x.s0,
      fl = F[s.id],
      on = s.w === 'mine' || !!fl;
    ACT[s.id] = s;
    return (
      '<div class="sg-b ' +
      esc(s.l) +
      (on ? ' on' : s.w === 'auto' ? ' auto' : '') +
      '" style="' +
      style +
      '"><button type="button" class="sg-o" data-sg="o" data-i="' +
      esc(s.id) +
      '"' +
      (fl ? ' title="You starred ' + esc(fl) + '"' : '') +
      '><b>' +
      esc(s.n) +
      '</b><i>' +
      meta +
      '</i>' +
      (fl ? '<i class="tg">★ You starred ' + esc(fl) + '</i>' : '') +
      '</button><button type="button" class="sg-s" data-sg="s" data-i="' +
      esc(s.id) +
      '" aria-pressed="' +
      (s.w === 'mine' ? 'true' : s.w === 'auto' ? 'mixed' : 'false') +
      '" aria-label="' +
      esc(s.label) +
      '">' +
      SV(s.w !== 'off' || !!fl) +
      '</button></div>'
    );
  }
  function paint() {
    var host = document.getElementById('pk-sg'),
      G = window.__pkSG;
    if (!host || !G) return;
    var sig =
      G.v +
      '|' +
      (function () {
        try {
          return JSON.stringify((window.__pkXS && window.__pkXS.all()) || []).length;
        } catch (e) {
          return 0;
        }
      })();
    if (host.getAttribute('data-v') === sig && host.firstChild) return;
    var old = host.querySelector('.sg-sc');
    if (old && host.getAttribute('data-day'))
      mem[host.getAttribute('data-day') + (G.phone ? 'p' : 'd')] = old.scrollLeft;
    host.setAttribute('data-v', sig);
    host.setAttribute('data-day', G.day);
    host.className = G.phone ? 'ph' : 'dk';
    ACT = {};
    if (!document.getElementById('pk-sg-css')) {
      var st = document.createElement('style');
      st.id = 'pk-sg-css';
      st.textContent = css;
      document.head.appendChild(st);
    }
    if (G.empty) {
      host.innerHTML = '<p class="sg-em">Nothing matches this filter on this day.</p>';
      return;
    }
    var F = flags(G.sets),
      X = G.sets
        .map(function (s) {
          return { s0: s, a: mins(s.s, G.day), b: mins(s.e, G.day) };
        })
        .filter(function (x) {
          return x.b > x.a;
        });
    var T0 =
        Math.floor(
          Math.min.apply(
            null,
            X.map(function (x) {
              return x.a;
            })
          ) / 60
        ) * 60,
      T1 =
        Math.ceil(
          Math.max.apply(
            null,
            X.map(function (x) {
              return x.b;
            })
          ) / 60
        ) * 60;
    var by = {};
    X.forEach(function (x) {
      (by[x.s0.hk] = by[x.s0.hk] || []).push(x);
    });
    var cols = ORD.filter(function (k) {
      return by[k];
    }).concat(
      Object.keys(by).filter(function (k) {
        return ORD.indexOf(k) < 0;
      })
    );
    var nowM = G.fest && G.nowMs ? Math.round((G.nowMs - Date.parse(G.day + 'T00:00:00Z')) / 6e4) : -1,
      h = '',
      hr,
      k;
    var lab = function (k) {
      return esc(G.hoods[k] || k);
    };
    if (G.phone) {
      var PX = 2.6,
        SHORT = 96,
        LW = 76,
        top = 30,
        rows = '',
        lc = '',
        blocks = '',
        y = top;
      cols.forEach(function (k) {
        var n = lanes(by[k], (SHORT + 4) / PX),
          lh = 52,
          ht = n * lh + 8;
        lc +=
          '<button type="button" class="sg-rl" data-sg="h" data-k="' +
          k +
          '" style="top:' +
          y +
          'px;height:' +
          ht +
          'px"><img src="ic2/' +
          k +
          '.png" alt="">' +
          lab(k) +
          '</button>';
        rows += '<div class="sg-rr" style="top:' + y + 'px;height:' + ht + 'px"></div>';
        by[k].forEach(function (x) {
          blocks += blk(
            x,
            F,
            'left:' +
              (LW + (x.a - T0) * PX + 2) +
              'px;top:' +
              (y + 4 + x.ln * lh) +
              'px;width:' +
              Math.max((x.b - x.a) * PX - 4, SHORT) +
              'px;height:' +
              (lh - 6) +
              'px',
            t12(x.a) + '–' + t12(x.b)
          );
        });
        y += ht;
      });
      var W = LW + (T1 - T0) * PX;
      hr = '';
      for (k = T0; k < T1; k += 60)
        hr +=
          '<div class="sg-hr" style="left:' +
          (LW + (k - T0) * PX) +
          'px;top:0;bottom:0;border-left-width:1px"><span style="top:6px;left:5px">' +
          t12(k) +
          '</span></div>';
      if (nowM >= T0 && nowM < T1)
        hr +=
          '<div class="sg-now" style="left:' +
          (LW + (nowM - T0) * PX) +
          'px;top:0;bottom:0;width:2px"><span style="top:4px;left:-16px">NOW</span></div>';
      h =
        '<div class="sg-sc"><div class="sg-in" style="width:' +
        W +
        'px;height:' +
        (y + 6) +
        'px"><div class="sg-lc" style="height:' +
        (y + 6) +
        'px">' +
        lc +
        '</div>' +
        hr +
        rows +
        blocks +
        '</div></div><p class="sg-ft">Place names stay put; slide the day sideways. Tap a set to open it, ☆ to add it to your plan.</p>';
      host.innerHTML = h;
      var sc = host.querySelector('.sg-sc'),
        key = G.day + 'p';
      if (mem[key] != null) sc.scrollLeft = mem[key];
      else {
        var first =
          nowM >= T0
            ? nowM - 30
            : (function () {
                var m = X.filter(function (x) {
                  return x.s0.l === 'music';
                }).map(function (x) {
                  return x.a;
                });
                return m.length ? Math.min.apply(null, m) - 15 : T0;
              })();
        sc.scrollLeft = Math.max(0, (first - T0) * PX);
      }
    } else {
      host.style.marginLeft = host.style.marginRight = '';
      host.style.width = '';
      var pw = host.clientWidth || 1100,
        want = Math.min(window.innerWidth - 48, 1560);
      if (want > pw + 40) {
        var ml = Math.round((pw - want) / 2);
        host.style.width = want + 'px';
        host.style.marginLeft = ml + 'px';
      }
      var DP = 1.3,
        TW = 48,
        hostW = host.clientWidth || 1200,
        LN = {},
        units = 0;
      cols.forEach(function (k) {
        LN[k] = lanes(
          by[k]
            .filter(function (x) {
              return x.b - x.a < 180;
            })
            .map(function (x) {
              return x;
            })
        );
        units += LN[k] > 1 ? 1.7 : 1;
      });
      var unit = Math.max(88, Math.floor((hostW - TW) / units)),
        CW = {},
        CX = {},
        cx = TW;
      cols.forEach(function (k) {
        CW[k] = Math.floor(unit * (LN[k] > 1 ? 1.7 : 1));
        CX[k] = cx;
        cx += CW[k];
      });
      var H = (T1 - T0) * DP,
        heads = '',
        g = '',
        ad = '',
        over = cx > hostW + 2;
      cols.forEach(function (k, ci) {
        var all = by[k],
          longs = all.filter(function (x) {
            return x.b - x.a >= 180;
          }),
          rest = all.filter(function (x) {
            return x.b - x.a < 180;
          }),
          n = lanes(rest),
          w = (CW[k] - 6) / n;
        heads +=
          '<div style="width:' +
          CW[k] +
          'px;flex:none"><button type="button" class="sg-hd" data-sg="h" data-k="' +
          k +
          '" style="width:100%"><img src="ic2/' +
          k +
          '.png" alt="">' +
          lab(k) +
          '</button>' +
          '</div>';
        longs.forEach(function (x) {
          var s = x.s0,
            fl = F[s.id];
          ACT[s.id] = s;
          ad +=
            '<button type="button" data-sg="o" data-i="' +
            esc(s.id) +
            '" class="' +
            (s.w === 'mine' || fl ? 'on' : '') +
            '"><img src="ic2/' +
            k +
            '.png" alt=""><span><b>' +
            esc(s.n) +
            '</b>' +
            lab(k) +
            ' · ' +
            t12(x.a) +
            '–' +
            t12(x.b) +
            (fl ? ' · ★ You starred ' + esc(fl) : '') +
            '</span></button>';
        });
        rest.forEach(function (x) {
          var tall = (x.b - x.a) * DP;
          g += blk(
            x,
            F,
            'left:' +
              (CX[k] + 3 + x.ln * w) +
              'px;top:' +
              ((x.a - T0) * DP + 2) +
              'px;width:' +
              (w - 4) +
              'px;height:' +
              Math.max(tall - 4, 26) +
              'px',
            n === 1 ? t12(x.a) + '–' + t12(x.b) : t12(x.a)
          );
        });
      });
      hr = '';
      for (k = T0; k < T1; k += 60)
        hr +=
          '<div class="sg-hr" style="left:0;right:0;top:' +
          (k - T0) * DP +
          'px;border-top-width:1px"><span style="left:4px;top:4px">' +
          t12(k) +
          '</span></div>';
      if (nowM >= T0 && nowM < T1)
        hr +=
          '<div class="sg-now" style="left:' +
          TW +
          'px;right:0;top:' +
          (nowM - T0) * DP +
          'px;height:2px"><span style="left:-' +
          (TW - 6) +
          'px;top:-8px">NOW</span></div>';
      var inner =
        '<div class="sg-heads" style="padding-left:' +
        TW +
        'px;width:' +
        cx +
        'px;box-sizing:border-box">' +
        heads +
        '</div>' +
        (ad ? '<div class="sg-ad"><span class="sg-adk">All day</span><div>' + ad + '</div></div>' : '') +
        '<div class="sg-in" style="height:' +
        H +
        'px;width:' +
        cx +
        'px">' +
        hr +
        g +
        '</div>';
      host.innerHTML = over ? '<div class="sg-sc">' + inner + '</div>' : inner;
      try {
        var sb = document.querySelector('.pk-schbar'),
          hd = host.querySelector('.sg-heads');
        if (sb && hd && !over && getComputedStyle(sb).position === 'sticky')
          hd.style.top = (parseFloat(getComputedStyle(sb).top) || 0) + sb.offsetHeight + 'px';
      } catch (e) {}
      var sc2 = host.querySelector('.sg-sc');
      if (sc2 && mem[G.day + 'd'] != null) sc2.scrollLeft = mem[G.day + 'd'];
    }
  }
  function later() {
    if (RAF) return;
    RAF = requestAnimationFrame(function () {
      RAF = 0;
      paint();
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#pk-sg [data-sg]');
    if (!b) return;
    var G = window.__pkSG || {},
      t = b.getAttribute('data-sg');
    if (t === 'h') {
      if (G.openH) G.openH(b.getAttribute('data-k'));
      return;
    }
    var s = ACT[b.getAttribute('data-i')];
    if (!s) return;
    if (t === 's') {
      var sc = document.querySelector('#pk-sg .sg-sc');
      if (sc) mem[G.day + (G.phone ? 'p' : 'd')] = sc.scrollLeft;
      s.tog();
    } else s.open();
  });
  window.addEventListener('pkxs', later);
  window.addEventListener('resize', function () {
    var h = document.getElementById('pk-sg');
    if (h) {
      h.removeAttribute('data-v');
      later();
    }
  });
  new MutationObserver(function () {
    if (document.getElementById('pk-sg')) later();
  }).observe(document.body, { childList: true, subtree: true });
  window.__pkSGlater = later;
  window.__pkSGpaint = function () {
    var h = document.getElementById('pk-sg');
    if (h) h.removeAttribute('data-v');
    paint();
  };
})();
