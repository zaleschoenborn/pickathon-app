/* VIDEO TILE: the one tile for a video or an act inside the player (Zale's label standard, Dec 18; made a shared part Dec 25 after "If you
   like" showed every name twice). Owned by Design: Sitewide Rules. A clean 4:5 photo with NOTHING written on it; under it, in this order:
   the gold top line (series, stage or place in the list), the name, the song in quotes or the style, the small line.
     pkVideoTile.row(title, tiles, {more: fn})   a titled row that slides sideways; tiles = array of tile options
     pkVideoTile.fill(el, options)               draws one tile inside an element that already exists (a link the page made)
     options: {img, po, top, name, sub, meta, now, on: function () {}}   now: this one is playing
     pkVideoTile.css                             add once to a shadow root; the page itself gets it from here */
(function () {
  var CSS = '.ds-vrow{margin:0;padding:24px 0 0}.ds-vrow>h2{margin:0 16px 14px;font:700 14px/1.2 var(--ds-font,"Bricolage Grotesque",sans-serif);letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6}' +
    '.ds-vrow>div{display:flex;align-items:flex-start;gap:14px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;scroll-snap-type:x proximity;scroll-padding-left:16px;padding:0 16px 4px;-webkit-overflow-scrolling:touch}.ds-vrow>div::-webkit-scrollbar{display:none}' +
    '.ds-vt.ds-vt.ds-vt{position:relative;box-sizing:border-box;display:block;flex:0 0 160px;width:160px;height:auto;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;overflow:visible;aspect-ratio:auto;color:#F2EDE3;font:inherit;text-align:left;text-decoration:none;scroll-snap-align:start;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.ds-vt.ds-vt.ds-vt::before,.ds-vt.ds-vt.ds-vt::after{content:none}' +
    '.ds-vt .vp{position:relative;display:block;width:100%;aspect-ratio:4/5;border-radius:10px;overflow:hidden;background:#15110F}.ds-vt .vp img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover}.ds-vt.now .vp{box-shadow:0 0 0 2px #F2CF62}' +
    '.ds-vt .vk,.ds-vt .vn,.ds-vt .vs,.ds-vt .vm{display:block;margin:0;white-space:normal;overflow-wrap:anywhere;text-shadow:none}' +
    '.ds-vt .vk{margin-top:10px;font:700 14px/1.2 var(--ds-font,"Bricolage Grotesque",sans-serif);letter-spacing:.06em;text-transform:uppercase;color:#F2CF62}' +
    '.ds-vt .vn{margin-top:4px;font:400 17px/1.12 var(--ds-font-display,"Pickathon 2014"),sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}' +
    '.ds-vt .vs{margin-top:4px;font:500 15px/1.3 var(--ds-font,"Bricolage Grotesque",sans-serif);color:#E4DDD0}.ds-vt .vm{margin-top:3px;font:500 14px/1.3 var(--ds-font,"Bricolage Grotesque",sans-serif);color:#B9B3A6}' +
    '.ds-vt:focus-visible{outline:2px solid #F2EDE3;outline-offset:4px;border-radius:10px}';
  function line(c, t) { if (!t) return null; var s = document.createElement('span'); s.className = c; s.textContent = t; return s; }
  function fill(el, o) {
    el.textContent = ''; el.className = 'ds-vt' + (o.now ? ' now' : '') + (o.cls ? ' ' + o.cls : '');
    var p = document.createElement('span'); p.className = 'vp';
    if (o.img) { var m = document.createElement('img'); m.alt = ''; m.loading = 'lazy'; m.decoding = 'async'; m.style.objectPosition = o.po || '50% 35%'; m.src = o.img; p.appendChild(m); }
    el.appendChild(p);
    [line('vk', o.now ? 'Now playing' : o.top), line('vn', o.name), line('vs', o.sub), line('vm', o.meta)].forEach(function (x) { if (x) el.appendChild(x); });
    if (o.now) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
    return el;
  }
  function make(o) { var b = document.createElement('button'); b.type = 'button'; fill(b, o); if (o.on) b.onclick = function (e) { e.stopPropagation(); o.on(e); }; return b; }
  function row(title, tiles, x) {
    var s = document.createElement('section'), h = document.createElement('h2'), d = document.createElement('div'); s.className = 'ds-vrow'; h.textContent = title; s.appendChild(h); s.appendChild(d); s.setAttribute('aria-label', title);
    tiles.forEach(function (o) { d.appendChild(make(o)); });
    if (x && x.more) d.addEventListener('scroll', function () { if (d.scrollLeft + d.clientWidth > d.scrollWidth - 500) x.more().forEach(function (o) { d.appendChild(make(o)); }); }, { passive: true });
    return s;
  }
  function into(root) { if (root.getElementById && root.getElementById('ds-vt-css')) return; var c = document.createElement('style'); c.id = 'ds-vt-css'; c.textContent = CSS; (root.head || root).appendChild(c); }
  window.pkVideoTile = { css: CSS, fill: fill, make: make, row: row, into: into };
})();
