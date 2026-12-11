/* Neighborhood page: the small farm map with this neighborhood lit (pan, zoom, labels). */
(function () {
  var MW = 2041,
    MH = 3810,
    NAME = {};
  var V = null,
    VS = {},
    PT = {},
    G = null,
    dragT = 0;
  function hoods() {
    try {
      return (window.__pkSt.data || {}).hoods || {};
    } catch (e) {
      return {};
    }
  }
  function top() {
    try {
      var s = window.__pkSt.stack;
      return s[s.length - 1] || {};
    } catch (e) {
      return {};
    }
  }
  function nm(id) {
    var h = hoods()[id] || {};
    return h.name || h.n || h.title || NAME[id] || id;
  }
  function go(id) {
    try {
      sessionStorage.setItem('pkmap.focus', id);
    } catch (e) {}
    if (window.__pkGo) window.__pkGo('hood', { h: id });
  }
  function clampV() {
    var cw = MW * V.s * V.z,
      ch = MH * V.s * V.z;
    V.tx = cw <= V.vw ? (V.vw - cw) / 2 : Math.max(V.vw - cw, Math.min(0, V.tx));
    V.ty = ch <= V.vh ? (V.vh - ch) / 2 : Math.max(V.vh - ch, Math.min(0, V.ty));
  }
  function apply(anim) {
    var w = document.querySelector('#root .pk-hm');
    if (!w || !V) return;
    clampV();
    w.classList.toggle('anim', !!anim);
    if (anim) {
      clearTimeout(V.at);
      V.at = setTimeout(function () {
        w.classList.remove('anim');
      }, 550);
    }
    var l = w.querySelector('.pk-hm-l'),
      k = V.s * V.z;
    w.classList.toggle('own', k >= 0.55);
    /* the map's own printed names are readable: don't double them */ l.style.width = MW * V.s + 'px';
    l.style.height = MH * V.s + 'px';
    l.style.transform = 'translate(' + V.tx.toFixed(1) + 'px,' + V.ty.toFixed(1) + 'px) scale(' + V.z.toFixed(3) + ')';
    w.querySelectorAll('.pk-hm-s').forEach(function (b) {
      var p = V.P[b.getAttribute('data-h')];
      var x = p[0] * k + V.tx,
        y = p[1] * k + V.ty;
      b.style.left = x.toFixed(1) + 'px';
      b.style.top = y.toFixed(1) + 'px';
      b.style.visibility = x < 6 || y < 6 || x > V.vw - 6 || y > V.vh - 6 ? 'hidden' : '';
      b.classList.toggle('nz', x > V.vw - 110 && y < 70 && !b.classList.contains('here'));
    });
    // names that would overlap another name or icon step back, nearest to here first (review r2)
    var here = w.querySelector('.pk-hm-s.here'),
      hp = here ? V.P[here.getAttribute('data-h')] : [0, 0],
      boxes = [];
    if (here) {
      var hr = here.getBoundingClientRect();
      boxes.push(hr);
      var hb = here.querySelector('b');
      if (hb) boxes.push(hb.getBoundingClientRect());
    }
    [].slice
      .call(w.querySelectorAll('.pk-hm-s:not(.here)'))
      .filter(function (b) {
        return b.style.visibility !== 'hidden';
      })
      .sort(function (a, b) {
        var pa = V.P[a.getAttribute('data-h')],
          pb = V.P[b.getAttribute('data-h')];
        return Math.hypot(pa[0] - hp[0], pa[1] - hp[1]) - Math.hypot(pb[0] - hp[0], pb[1] - hp[1]);
      })
      .forEach(function (b) {
        b.classList.remove('lh');
        var lb = b.querySelector('b'),
          ib = b.querySelector('i').getBoundingClientRect(),
          r = lb.getBoundingClientRect();
        var hit =
          boxes.some(function (q) {
            return !(r.right < q.left || r.left > q.right || r.bottom < q.top || r.top > q.bottom);
          }) || b.classList.contains('nz');
        if (hit) b.classList.add('lh');
        else boxes.push(r);
        boxes.push(ib);
      });
    var zb = w.querySelectorAll('.pk-hm-zm button');
    zb[0].disabled = V.z >= 2.4;
    zb[1].disabled = V.z <= V.zmin + 0.01;
  }
  function zoomAt(nz, cx, cy, anim) {
    nz = Math.max(V.zmin, Math.min(2.4, nz));
    V.tx = cx - ((cx - V.tx) * nz) / V.z;
    V.ty = cy - ((cy - V.ty) * nz) / V.z;
    V.z = nz;
    apply(anim);
  }
  function build(host, id) {
    var P = window.__pkCyP;
    if (!P || !P[id]) return null;
    var w = document.createElement('section');
    w.className = 'pk-hm';
    w.setAttribute('data-h', id);
    w.setAttribute('aria-label', 'Where ' + nm(id) + ' is on the farm');
    var h =
      '<div class="pk-hm-h"><p>Where it is<span>' +
      (window.matchMedia && matchMedia('(pointer:fine)').matches
        ? 'Click the map to open it full size. Click a neighbor to go there.'
        : 'Tap the map to open it full size. Tap a neighbor to go there.') +
      '</span></p></div><div class="pk-hm-m" role="group" aria-label="The farm map around ' +
      nm(id) +
      '"><div class="pk-hm-l"></div>';
    Object.keys(P).forEach(function (k) {
      var here = k === id;
      h +=
        '<button type="button" class="pk-hm-s' +
        (here ? ' here' : '') +
        '" data-h="' +
        k +
        '" aria-label="' +
        (here ? nm(k) + ', you are here' : 'Go to ' + nm(k)) +
        '"' +
        (here ? ' aria-current="page"' : '') +
        '><i style="background-image:url(ic2/' +
        k +
        '.png)"></i><b>' +
        nm(k) +
        '</b></button>';
    });
    h +=
      '<div class="pk-hm-zm"><button type="button" data-z="1" aria-label="Zoom in"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg></button><button type="button" data-z="-1" aria-label="Zoom out"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10"/></svg></button></div></div>';
    w.innerHTML = h;
    host.parentNode.insertBefore(w, host.nextSibling);
    var LO = (window.__pkCyLO || {})[id],
      m0 = w.querySelector('.pk-hm-m'),
      s0 = Math.min(m0.clientWidth || 340, 480) / 760;
    if (LO) {
      var im = document.createElement('img');
      im.className = 'pk-hm-lit';
      im.alt = '';
      im.src = 'farmmap/l/' + id + '.webp?v=33';
      im.style.cssText =
        'left:' +
        (LO[0] * s0).toFixed(1) +
        'px;top:' +
        (LO[1] * s0).toFixed(1) +
        'px;width:' +
        (LO[2] * s0).toFixed(1) +
        'px;height:' +
        (LO[3] * s0).toFixed(1) +
        'px';
      w.querySelector('.pk-hm-l').appendChild(im);
    }
    var m = w.querySelector('.pk-hm-m'),
      vw = m.clientWidth || 340,
      vh = m.clientHeight || 230,
      s = Math.min(vw, 480) / 760; /* never blown up past the art's own size */
    if (VS[id] && VS[id].vw === vw) V = VS[id];
    else {
      // frame this neighborhood with its nearest neighbors (2, or 1 when the 2nd is far), centered on the group, never smaller than ~0.3 of the art's own size
      var near = Object.keys(P)
        .filter(function (k) {
          return k !== id;
        })
        .map(function (k) {
          return [k, Math.hypot(P[k][0] - P[id][0], P[k][1] - P[id][1])];
        })
        .sort(function (a, b) {
          return a[1] - b[1];
        });
      var zmin = Math.min(1, vw / (MW * s), vh / (MH * s)),
        floor = 0.3 / s;
      var frameFor = function (n) {
        var pts = [P[id]].concat(
            near.slice(0, n).map(function (q) {
              return P[q[0]];
            })
          ),
          x0 = Math.min.apply(
            null,
            pts.map(function (p) {
              return p[0];
            })
          ),
          x1 = Math.max.apply(
            null,
            pts.map(function (p) {
              return p[0];
            })
          ),
          y0 = Math.min.apply(
            null,
            pts.map(function (p) {
              return p[1];
            })
          ),
          y1 = Math.max.apply(
            null,
            pts.map(function (p) {
              return p[1];
            })
          );
        var z = Math.min(2.4, (vw - 120) / Math.max(1, (x1 - x0) * s), (vh - 84) / Math.max(1, (y1 - y0) * s));
        return { z: z, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
      };
      var F = frameFor(2);
      if (F.z < floor) F = frameFor(1);
      var z = Math.max(zmin, F.z);
      V = VS[id] = {
        h: id,
        P: P,
        s: s,
        z: z,
        zmin: zmin,
        vw: vw,
        vh: vh,
        tx: vw / 2 - F.cx * s * z,
        ty: vh / 2 - F.cy * s * z,
      };
      var hx = P[id][0] * s * z + V.tx,
        hy = P[id][1] * s * z + V.ty;
      if (hx < 70) V.tx += 70 - hx;
      if (hx > vw - 70) V.tx -= hx - (vw - 70);
      if (hy < 50) V.ty += 50 - hy;
      if (hy > vh - 60) V.ty -= hy - (vh - 60); /* this neighborhood always sits well inside the frame */
    }
    apply();
    return w;
  }
  document.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('#root .pk-hm');
    if (!w) return;
    var z = e.target.closest('.pk-hm-zm button');
    if (z) {
      zoomAt(V.z * (+z.getAttribute('data-z') > 0 ? 1.5 : 1 / 1.5), V.vw / 2, V.vh / 2, true);
      return;
    }
    var pinB = e.target.closest('.pk-hm-s');
    if (
      e.target.closest('.pk-hm-full') ||
      (!(pinB && !pinB.classList.contains('here')) && e.target.closest('.pk-hm-m') && Date.now() - dragT > 300)
    ) {
      var id = w.getAttribute('data-h');
      try {
        sessionStorage.setItem('pkmap.focus', id);
        sessionStorage.setItem('pkmap.force', '1');
      } catch (er) {}
      var lk = [].filter.call(document.querySelectorAll('.pk-hd-links button'), function (b) {
        return /on the map/i.test(b.textContent);
      })[0];
      if (lk) lk.click();
      else if (window.__pkGo) window.__pkGo('hoods');
      return;
    }
    var b = e.target.closest('.pk-hm-s');
    if (b && Date.now() - dragT > 300 && !b.classList.contains('here')) go(b.getAttribute('data-h'));
  });
  document.addEventListener('pointerdown', function (e) {
    var m = e.target.closest && e.target.closest('#root .pk-hm-m');
    if (!m || !V || e.target.closest('.pk-hm-zm') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    PT[e.pointerId] = { x: e.clientX, y: e.clientY };
    var p = Object.keys(PT).map(function (k) {
        return PT[k];
      }),
      r = m.getBoundingClientRect();
    G =
      p.length === 1
        ? { k: 1, x: e.clientX, y: e.clientY, tx: V.tx, ty: V.ty, moved: false }
        : {
            k: 2,
            d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1,
            z: V.z,
            cx: (p[0].x + p[1].x) / 2 - r.left,
            cy: (p[0].y + p[1].y) / 2 - r.top,
            tx: V.tx,
            ty: V.ty,
            moved: true,
            r: r,
          };
  });
  window.addEventListener('pointermove', function (e) {
    if (!G || !PT[e.pointerId]) return;
    PT[e.pointerId] = { x: e.clientX, y: e.clientY };
    var p = Object.keys(PT).map(function (k) {
        return PT[k];
      }),
      m = document.querySelector('#root .pk-hm-m');
    if (G.k === 1 && p.length === 1) {
      var dx = e.clientX - G.x,
        dy = e.clientY - G.y;
      if (!G.moved && Math.hypot(dx, dy) < 7) return;
      G.moved = true;
      if (m) m.classList.add('drag');
      V.tx = G.tx + dx;
      V.ty = G.ty + dy;
      apply();
    } else if (G.k === 2 && p.length === 2) {
      var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y),
        nz = Math.max(V.zmin, Math.min(2.4, (G.z * d) / G.d)),
        cx = (p[0].x + p[1].x) / 2 - G.r.left,
        cy = (p[0].y + p[1].y) / 2 - G.r.top;
      V.z = nz;
      V.tx = cx - ((G.cx - G.tx) * nz) / G.z;
      V.ty = cy - ((G.cy - G.ty) * nz) / G.z;
      apply();
    }
  });
  function up(e) {
    if (!PT[e.pointerId]) return;
    delete PT[e.pointerId];
    var m = document.querySelector('#root .pk-hm-m');
    if (m) m.classList.remove('drag');
    if (G && G.moved) dragT = Date.now();
    var p = Object.keys(PT).map(function (k) {
      return PT[k];
    });
    G = p.length === 1 ? { k: 1, x: p[0].x, y: p[0].y, tx: V.tx, ty: V.ty, moved: true } : null;
  }
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  setInterval(function () {
    var t = top(),
      wide = window.innerWidth >= 1000,
      host = wide
        ? document.querySelector('#root section.pk-hd-w .pk-hd-cols')
        : document.querySelector('#root section.pk-hd-w .pk-hd-desc'),
      old = document.querySelector('#root .pk-hm');
    if (t.r !== 'hood' || !host) return;
    if (old && old.getAttribute('data-h') === t.h) return;
    if (old) old.remove();
    build(host, t.h);
  }, 400);
})();
