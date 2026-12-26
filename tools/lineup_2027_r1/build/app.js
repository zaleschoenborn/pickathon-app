(function () {
  var bar = document.querySelector('.mockbar'); var hist = [];
  function show(id) {
    hist.length = 0;
    document.querySelectorAll('.screen').forEach(function (s) { s.hidden = s.id !== id; });
    bar.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === id); }); var ys = document.getElementById('ysel'); if (ys) ys.value = /^y/.test(id) ? id : '';
    window.scrollTo(0, 0);
  }
  bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) show(b.dataset.s); });
  document.addEventListener('change', function (e) { var t = e.target; if ((t.id === 'ysel' || t.classList.contains('ysel2')) && t.value) { show(t.value); if (t.classList.contains('ysel2')) { var o = t.querySelector('option[selected]'); if (o) t.value = o.value; } } });
  function openArt(slug, an, yr) {  // every name, tile and card opens its artist page (Nov 20: Zale said yes)
    // r79 (Zale, Nov 22 23:08): one artist page per year played; the year comes from the card, else the page it sits on
    var el = (yr && (document.getElementById('a-' + slug + '-y' + yr) || document.getElementById('a-' + slug.replace(/^the/, '') + '-y' + yr))) || document.getElementById('a-' + slug) || document.getElementById('a-' + slug.replace(/^the/, ''));
    if (!el) return false;
    // r89c (Zale, Nov 24 09:10): another year of the same act swaps in place, so Back always returns to where you came from
    var cur = document.querySelector('.screen:not([hidden])'), base = function (id) { return (id || '').replace(/-y\d{4}$/, ''); };
    if (cur && cur !== el && !(/^a-/.test(cur.id) && base(cur.id) === base(el.id))) hist.push(cur.id);
    document.querySelectorAll('.screen').forEach(function (m) { m.hidden = m !== el; });
    if (an) el.querySelectorAll('.hd-t:not(.hd-yr) b, .hero-tx h1').forEach(function (x) { x.textContent = an; });  // the page carries the name the poster printed
    window.scrollTo(0, 0); return true;
  }

  /* Dec 4 (Zale): every lineup listing has its own page: picture, name, kind, where it was, the bio and a link out */
  function nmPage(a, yr) {
    var sc = a.closest('main, .screen') || document.body, old = sc.querySelector('.nmp'); if (old) old.remove();
    var im = a.querySelector('img'), lg = a.classList.contains('lg'), d = a.dataset;
    var esc = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var p = document.createElement('section'); p.className = 'nmp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', d.an || '');
    p.innerHTML = '<div class="nmp-in"><button type="button" class="nmp-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="close" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg></button>' +
      '<div class="nmp-pic' + (lg ? ' lg' : '') + '">' + (im ? '<img alt="" src="' + esc(im.getAttribute('src')) + '" style="' + esc(im.getAttribute('style') || '') + '">' : '<span class="nmp-n">' + esc(d.an) + '</span>') + '</div>' +
      '<div class="nmp-tx"><p class="nmp-k">' + esc(d.nml) + ' \u00b7 Pickathon ' + esc(yr) + '</p><h2>' + esc(d.an) + '</h2>' + (d.nmk && d.nmk !== d.nml ? '<p class="nmp-kind">' + esc(d.nmk) + '</p>' : '') +
      (d.nmp ? '<p class="nmp-at"><b>Pouring at</b> ' + esc(d.nmp) + '</p>' : '') + (d.nmb ? '<p class="nmp-b">' + esc(d.nmb) + '</p>' : '') +
      (d.nmw ? '<a class="nmp-w" href="' + esc(d.nmw) + '" target="_blank" rel="noopener">Visit their site</a>' : '') + '</div></div>';
    sc.appendChild(p);
    var close = function () { p.remove(); document.removeEventListener('keydown', key); }, key = function (e) { if (e.key === 'Escape') close(); };
    p.addEventListener('click', function (e) { if (e.target === p || e.target.closest('.nmp-x')) close(); });
    document.addEventListener('keydown', key); try { p.querySelector('.nmp-x').focus(); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-clip]')) return;  // r36: on a card with a song the photo plays it; the name and 'Their story' open the artist page
    var a = e.target.closest('[data-art]');
    if (a) { var yr = a.dataset.ay || ''; if (!yr) { var mm = (a.closest('main') || {}).id || ''; var r = /^y(\d{4})$/.exec(mm); if (r) yr = r[1]; }
      if (!yr) { var cy = (a.closest('.card, .vcard, [data-y]') || a).querySelector('.cyr, .yt-y'); if (cy) { var r2 = /(\d{4})/.exec(cy.textContent); if (r2) yr = r2[1]; } }
      if (openArt(a.dataset.art, a.dataset.an, yr)) { e.preventDefault(); return; }
      if (a.hasAttribute('data-nml')) { e.preventDefault(); nmPage(a, yr); return; } }
    var b = e.target.closest('.hd button[aria-label="Back"]'); if (b && hist.length) { var id = hist.pop(); show(id); e.preventDefault(); }
  });
  // r90c: a CD track opens in the visitor's chosen music service; the mock opens Spotify (Site Build routes it through the Listen setting)
  document.addEventListener('click', function (e) { var c = e.target.closest('[data-sp]'); if (c) { e.preventDefault(); e.stopPropagation(); if (window.__pkListen) window.__pkListen(c.dataset.sp); else window.open(c.dataset.sp, '_blank', 'noopener'); } }, true);
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-go]'); if (a) { e.preventDefault(); show(a.dataset.go); } });
  var m = (location.hash || '').match(/^#(s[136]|y\d{4})$/); if (m && document.getElementById(m[1])) show(m[1]);


  // r59 (Zale, Nov 22 20:20): the gold year button opens the wall of year logos; a logo goes to that year (data-go), the X, Escape or a tap outside closes
  document.addEventListener('click', function (e) {
    var path = e.composedPath ? e.composedPath() : [e.target], t = path[0] && path[0].closest ? path[0] : e.target;
    var op = t.closest && t.closest('.ywopen'), wall;
    if (op) { var sc = op.closest('main, .screen') || document; wall = sc.querySelector('.ywall') || document.querySelector('.ywall-g'); if (wall && wall.classList.contains('ywall-g')) { wall.querySelectorAll('[data-y]').forEach(function (b) { if (b.dataset.y === op.dataset.y) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); } if (wall) { wall.hidden = !wall.hidden; op.setAttribute('aria-expanded', String(!wall.hidden)); } return; }
    wall = t.closest && t.closest('.ywall');
    if (wall && (t.closest('.yw-x') || t === wall || t.closest('[data-go]'))) { wall.hidden = true; document.querySelectorAll('.ywopen').forEach(function (o) { o.setAttribute('aria-expanded', 'false'); }); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.querySelectorAll('.ywall').forEach(function (w) { w.hidden = true; }); });
  // r45 (Zale, Nov 22): the year reel (port.py starts the page widgets at this line; keep it)
  // Dec 2 22:17 (Zale: "hold, crossfade, smooth; protect the beauty"): the year reel and the artist reel hold each photo 5 s, then the
  // next photo (already loaded underneath) fades in over 1.2 s while the words fade across; never a hard cut, never a half-loaded frame.
  document.querySelectorAll('.hero.reel, .hero.areel').forEach(function (hero) {
    var S; try { S = JSON.parse(hero.dataset.slides); } catch (e) { return; }
    if (!S || S.length < 2) return;
    var HOLD = 5000, FADE = 1200, i = 0, timer = 0, busy = false, ph = hero.querySelector(':scope > img'), segs = hero.querySelectorAll('.segs [data-slide]');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // r58: the app serves these pages from another folder; take the folder from the first photo so every frame finds its picture
    var base = (ph.getAttribute('src') || '').replace(/img\/[^\/]*$/, '');
    var ready = {};
    S.forEach(function (f, x) { if (/^img\//.test(f.i)) f.i = base + f.i; var im = new Image(); im.onload = function () { ready[x] = 1; }; im.src = f.i; });
    ready[0] = 1;
    var top = ph.cloneNode(false); top.className = 'hero-x'; top.removeAttribute('data-clip'); top.setAttribute('aria-hidden', 'true'); top.style.opacity = '0';
    ph.parentNode.insertBefore(top, ph.nextSibling);
    var tx = hero.querySelector('.hero-tx');
    var KC = { Discovery: 'disc', Legend: 'leg', 'Deep cut': 'deep' };
    function words(f) {
      var k = hero.querySelector('.krow .k'), g = hero.querySelector('.krow .g'), h1 = hero.querySelector('h1'), sub = hero.querySelector('.hero-sub'), ring = hero.querySelector('.ring');
      if (k) { k.textContent = f.k; k.className = 'k k-' + (KC[f.k] || 'none'); } if (g && f.g != null) g.textContent = f.g;
      if (h1) { h1.textContent = f.n; h1.classList.toggle('sm', f.n.length > 12); }
      if (sub) { sub.textContent = f.l; sub.hidden = !f.l; }
      if (ring) { if (f.clip) { ring.dataset.clip = f.clip; ring.hidden = false; } else ring.hidden = true; }
    }
    function bars() { segs.forEach(function (s, x) { s.classList.remove('on'); s.classList.toggle('done', x < i); }); void hero.offsetWidth; if (segs[i]) segs[i].classList.add('on'); }
    function go(n, now) {
      if (busy) return;
      var j = (n + S.length) % S.length, f = S[j];
      if (!ready[j] && !now) return;   // wait for the picture rather than show it half-loaded
      i = j; bars();
      var multi = tx && S.some(function (o) { return o.n !== S[0].n; });   // the year reel changes the words; one act's reel keeps them
      if (reduce || now) {
        ph.src = f.i; if (f.pos) ph.style.objectPosition = f.pos;
        if (f.clip) ph.setAttribute('data-clip', f.clip); else ph.removeAttribute('data-clip');
        words(f); return;
      }
      busy = true;
      top.src = f.i; top.style.objectPosition = f.pos || ph.style.objectPosition;
      top.style.transition = 'none'; top.style.opacity = '0'; void top.offsetWidth;
      top.style.transition = 'opacity ' + FADE + 'ms ease'; top.style.opacity = '1';
      if (multi) { tx.style.transition = 'opacity ' + (FADE / 2) + 'ms ease'; tx.style.opacity = '0'; setTimeout(function () { words(f); tx.style.opacity = '1'; }, FADE / 2); }
      else words(f);
      setTimeout(function () {
        ph.src = f.i; if (f.pos) ph.style.objectPosition = f.pos;
        if (f.clip) ph.setAttribute('data-clip', f.clip); else ph.removeAttribute('data-clip');
        var done = function () { top.style.transition = 'none'; top.style.opacity = '0'; busy = false; };
        if (ph.complete) done(); else ph.onload = done;
      }, FADE + 30);
    }
    function live() { return !!hero.getClientRects().length && !document.hidden && !document.querySelector('.pkvid'); }  // r53: offsetParent is null inside the app's fixed shell
    function restart() { clearInterval(timer); timer = setInterval(function () { if (live()) go(i + 1); }, HOLD + FADE); }
    var sg = hero.querySelector('.segs'); if (sg) sg.addEventListener('click', function (e) { var s = e.target.closest('[data-slide]'); if (!s) return; e.stopPropagation(); busy = false; go(+s.dataset.slide, true); restart(); });
    bars(); restart();
  });

  // r51 (Zale, Nov 22): the sitewide player takes a list. Year reel: the year's ten songs in reel order, from the frame you tapped.
  // Archive card: that act's songs across the years (data-q). Artist page video cards: the page's videos in order from the one tapped.
  // Only inside the live app (window.__pkVideo); the standalone mockup plays the single clip.
  // Dec 13 (Zale, lineup player): a card on the 2027 lineup is an episode. Tapping it opens the shared player on the lineup season at that
  // act, with its liner notes straight up (no read-more). Acts without a promo video keep opening their notes page for now.
  // Dec 15 (Zale "Yes, one shelf for all", design_studio-247): every act on the lineup is an episode. An act with a promo plays it; an act
  // without one sits in the list as a still (its photo in the window, no play ring) with the same pull-down shelf and notes.
  function luIt(x) {
    var im = x.querySelector('img'), an = x.dataset.an, kk = window.__lu27Kick ? window.__lu27Kick(an) : '', sets = x.closest('.ss-lu27') && window.__lu27Sets ? window.__lu27Sets(an) : [], hk = ((x.querySelector('.ss-cx span') || {}).textContent || '').trim();   /* Dec 19 (ds-723): the tile's hook rides on the item as h */
    if (!x.dataset.u) return { still: true, g: (x.dataset.g || '').split('|')[0], c: an, k: null, a: an, s: '', y: x.dataset.ay || '', th: im ? im.src : x.dataset.p || '', big: im ? im.dataset.b || '' : '', po: im ? im.style.objectPosition : '', ep: 0, vn: 'The 2027 Lineup', kick: kk, sets: sets, h: hk };
    // Dec 17 00:40 (Zale): a lineup tile is not an episode and not a "Promo": it reads the act's style, the name, and the song when we hold it
    return { u: x.dataset.u, c: an, k: null, a: an, s: x.dataset.song || '', g: (x.dataset.g || '').split('|')[0], y: x.dataset.ay || '', th: im ? im.src : x.dataset.p || '', big: im ? im.dataset.b || '' : '', po: im ? im.style.objectPosition : '', ep: 0, vn: 'The 2027 Lineup', kick: kk, sets: sets, h: hk };
  }
    // Dec 19 (ds-675, Zale 10:48-11:10): a filtered summer names its filter in the player's series spot ('Pickathon 2013 · Folk & songwriters')
  window.__luFlt = function (lu) { var sl = lu && lu.querySelector('.ss-sel'); if (!sl) return ''; var dd = lu.querySelector('.ss-dd'); if (dd && dd.hidden) return '';
    var G = sl.dataset.m ? sl.dataset.m.split('|') : (sl.value ? [sl.value] : []); return G.filter(Boolean).join(' & '); };
  /* Zale Dec 24 22:02: "any of the hero buttons on the series home should start the series". A 2027 Lineup card opens on its photo and
     waits (R017), which is right for a tile or a name; a hero's play button is the visitor's play, so in the same tap the player's own play
     is pressed when it opened waiting. Runs inside the tap, so a phone lets the sound start. ctx.start says the same thing to the player. */
  /* pressed at once when the player is here (inside the tap, so a phone lets the sound start); the very first open waits for the player's
     file, so it is pressed the moment the card is up. A tap anywhere in between calls it off. */
  function heroStart() {
    var t0 = Date.now(), off = false, stop = function () { off = true; };
    function press() {
      var o = document['querySelector']('.pk-vo:not(.pk-vo-dock):not(.pk-vo-idle)'); if (!o) return false;   /* the player lives in the page; port.py points document.querySelector at the lineup's own tree */
      var cv = o.classList.contains('pk-vo-cue') && o.querySelector('.pk-vo-cv'); if (cv) { cv.click(); return true; }
      var g = o.querySelector('.pk-gbc:not([hidden])'); if (g && g.classList.contains('is-play')) return true;
      var b = g && o.classList.contains('pk-gb-card') && g.querySelector('.gplay'); if (b) { b.click(); return true; }
      return false;
    }
    try { if (press()) return; } catch (x) { return; }
    setTimeout(function () { window.addEventListener('pointerdown', stop, { capture: true, once: true }); }, 0);
    (function wait() { if (off || Date.now() - t0 > 6000) return; try { if (press()) { window.removeEventListener('pointerdown', stop, true); return; } } catch (x) { return; } setTimeout(wait, 40); })();
  }
  document.addEventListener('click', function (e) {
    if (!window.__pkRadio) return;
    var hero = Date.now() - (window.__lxHeroGo || 0) < 500; window.__lxHeroGo = 0;
    var c = e.target.closest('.ss-lu .ss-c[data-an], .ss-lu27 .ss-c[data-an]'); if (!c || e.target.closest('.pk-star1')) return;
    var lu27 = c.closest('.ss-lu27, .ss-lu'), y27 = lu27.classList.contains('ss-lu27');
    var cs = Array.prototype.slice.call(lu27.querySelectorAll('.ss-c[data-an]')).filter(function (x) { return !x.hidden; });   /* every act, film or not, can be swiped to; what plays by itself skips the ones without (design_studio-1164) */
    var i0 = cs.indexOf(c); if (i0 < 0) return;
    // Dec 16 19:45 (Zale): a past summer's lineup opens the same one player as 2027: that year's lineup as the season, its acts as the episodes
    var yy = y27 ? '2027' : (c.dataset.ay || ''), sl = y27 ? 'The 2027 Lineup' : 'Pickathon ' + yy;
    var L27 = cs.map(function (x) { var o = luIt(x); o.vn = sl; if (!y27 && o.c) o.c = o.a + (o.u ? ' \u00b7 Pickathon ' + yy : ''); if (!y27) o.s = ''; return o; });
    L27.forEach(function (o) { o.tot = L27.length; });   /* Dec 19 (ds-723): one count rule, what plays */
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    window.__pkRadio(L27, sl, true, null, { key: y27 ? 'lu27' : 'lu' + yy, show: sl, y: yy, episodes: L27.length, seasons: 1, line: '', h: '', r: '', icon: '', cover: '', chan: false, link: null, openLiner: true, start: hero, flt: window.__luFlt(lu27) }, i0);
    if (hero) heroStart();
  }, true);
  document.addEventListener('click', function (e) {
    if (!window.__pkVideo) return;
    var c = e.target.closest('[data-clip]'); if (!c) return;
    // Dec 11 (Zale): an artist's clip plays in that artist's series player
    if (c.hasAttribute('data-aplay') && window.__pkArtistPlay) { e.preventDefault(); e.stopPropagation(); window.__pkArtistPlay(c.getAttribute('data-aplay'), c.getAttribute('data-ay') || '', c.getAttribute('data-u') || c.getAttribute('data-clip'), c.getAttribute('data-sn') || ''); return; }
    // Dec 12 19:20 (Zale): the 2027 lineup plays each artist's promo video in the shared player, as a season of its own (phone: pinned video,
    // context bar, episodes, liner notes); the cards' bio photos are the episode pictures. 2026 is the stand-in until 2027 lands.
    var op27 = c.closest('.ss-27, .o27r') || (c.closest('.ss-op[data-y]') && (c.closest('main') || document).querySelector('.ss-lu') ? c.closest('.ss-op[data-y]') : null);
    if (op27 && window.__pkRadio) {
      var lu27 = (op27.parentNode && op27.parentNode.querySelector('.ss-lu27')) || (op27.closest('main') || document).querySelector('.ss-lu27, .ss-lu'), y27 = !!(lu27 && lu27.classList.contains('ss-lu27'));
      var yy = y27 ? '2027' : (op27.getAttribute('data-y') || ''), sl = y27 ? 'The 2027 Lineup' : 'Pickathon ' + yy;
      var cs = lu27 ? Array.prototype.slice.call(lu27.querySelectorAll('.ss-c[data-an]')).filter(function (x) { return !x.hidden; }) : [];
      var L27 = cs.map(function (x) { var o = luIt(x); o.vn = sl; if (!y27) { o.c = o.a + ' \u00b7 Pickathon ' + yy; o.s = ''; } return o; });
      if (L27.length) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        // Dec 13: Play on the photo starts at the act shown. Dec 15 (Zale: "played the wrong video"): read the act from the photo that is
        // showing now (the ring's data-start is not set until the first change, so the first photo started the list's first act), match
        // names loosely, and if the act on the photo is outside the picked filter, it plays first and the filtered list follows.
        var was = op27.__was && Date.now() - op27.__was.t < 600 ? op27.__was.n : '',   /* the photo turned under the finger: play the act that was still named (site_qa-89) */
          onp = op27.querySelector('.ss-ph.on'), st0 = was || (onp && onp.dataset.n) || c.getAttribute('data-start') || '', i0 = 0,
          cn = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
        if (st0) {
          i0 = -1; L27.forEach(function (x, i) { if (i0 < 0 && cn(x.a) === cn(st0)) i0 = i; });
          if (i0 < 0) {
            var hc = Array.prototype.filter.call(lu27.querySelectorAll('.ss-c[data-an]'), function (x) { return cn(x.dataset.an) === cn(st0); })[0];
            if (hc) L27.unshift(luIt(hc));
            i0 = 0;
          }
        }
        window.__pkRadio(L27, sl, true, null, { key: y27 ? 'lu27' : 'lu' + yy, show: sl, y: yy, episodes: L27.length, seasons: 1, line: '', h: '', r: '', icon: '', cover: '', chan: false, link: null, start: true, flt: lu27 ? window.__luFlt(lu27) : '' }, i0);
        heroStart();
        return;
      }
    }
    var L = [], hero = c.closest('.hero.reel'), S, i0 = 0, k;
    if (hero) {
      try { S = JSON.parse(hero.dataset.slides); } catch (x) { S = null; }
      if (S) { var u0 = c.getAttribute('data-clip'); S.forEach(function (f, x) { if (f.clip === u0) i0 = x; });
        for (k = 0; k < S.length; k++) { var f = S[(i0 + k) % S.length]; if (f.clip) L.push({ u: f.clip, c: f.n + ' · Pickathon ' + (hero.querySelector('.hyr-y') || {}).textContent }); } }
    } else if (c.dataset.q) {
      c.dataset.q.split(';;').forEach(function (p) { var a = p.split('|'); L.push({ u: a[0], c: a.slice(1).join('|') }); });
    } else if (/^a-/.test((c.closest('main') || {}).id || '')) {
      // artist page: every song on the page, in page order, starting from the one tapped (one entry per clip)
      var mn = c.closest('main'), nm0 = (mn.querySelector('.hero-tx h1, .hd-t b') || {}).textContent || '', seen = {};
      var all = Array.prototype.slice.call(mn.querySelectorAll('[data-clip]')).filter(function (x) { var u = x.getAttribute('data-clip'); if (!u || seen[u]) return false; seen[u] = 1; return true; });
      var at = Math.max(0, all.findIndex(function (x) { return x.getAttribute('data-clip') === c.getAttribute('data-clip'); }));
      for (k = 0; k < all.length; k++) { var v = all[(at + k) % all.length], b = v.querySelector('b'), s2 = v.querySelector('span:not(.vth):not(.ring)'), cy = (v.closest('[data-yr]') || {}).dataset;
        var yr0 = ((v.closest('.card') || v).querySelector('.cyr') || {}).textContent || ''; L.push({ u: v.getAttribute('data-clip'), c: b ? b.textContent + (s2 ? ' · ' + s2.textContent : '') : nm0 + (yr0 ? ' · Pickathon ' + yr0 : '') }); }
    }
    if (L.length < 2) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    // Dec 2 22:25 (Zale): the player names the playlist: the link's own title, else the reel's year, else this artist's songs
    var qt = c.getAttribute('data-qt') || (hero ? 'Pickathon ' + ((hero.querySelector('.hyr-y') || {}).textContent || '') + ' reel' : '');
    if (!qt && /^a-/.test((c.closest('main') || {}).id || '')) { var nm1 = ((c.closest('main').querySelector('.hero-tx h1') || {}).textContent || '').trim(); if (nm1) qt = nm1 + ' at Pickathon'; }
    window.__pkVideo(L, qt);
  }, true);
  // r120: "Whole career" opens the rest of the career dates on the story's rail
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.rlx'); if (!b) return; var r = b.closest('.tl-rail') || b.parentNode; r.querySelectorAll('.rl li[hidden]').forEach(function (li) { li.hidden = false; }); b.remove(); });

  /* Dec 3 (Zale: "the movers aren't a different color"): risers must differ from the names. Read the real name color; if the caption color is too close, take the year color furthest from it that still reads on the paper */
  function riseColor(p) {
    try {
      var rgb = function (c) { var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c); if (m) return [+m[1], +m[2], +m[3]]; c = c.trim().replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); };
      var lum = function (a) { a = a.map(function (x) { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; };
      var ctr = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      var dist = function (a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); };
      var n = p.querySelector('.po-names .pn:not(.rise)'); if (!n) return;
      var nc = rgb(getComputedStyle(n).color), paper = rgb(getComputedStyle(p).getPropertyValue('--paper') || '#000'), cap = rgb(getComputedStyle(p).getPropertyValue('--cap') || '#F2CF62');
      if (dist(cap, nc) > 150 && ctr(cap, paper) >= 3) return;
      var best = null, bd = -1;
      JSON.parse(p.getAttribute('data-rc') || '[]').forEach(function (c) { var v = rgb(c); if (ctr(v, paper) < 3) return; var d = dist(v, nc); if (d > bd) { bd = d; best = c; } });
      if (best) p.style.setProperty('--rise', best);
    } catch (e) {}
  }
  document.querySelectorAll('.poster').forEach(function (p) {
    riseColor(p);
    var track = p.querySelector('.po-track'), knob = p.querySelector('.po-knob'), cap = p.querySelector('.po-cap'); if (!track || !knob || !cap) return;
    var thenEl = p.querySelector('.po-names.then'), nowEl = p.querySelector('.po-names.now');
    var morph = document.createElement('div'); morph.className = 'po-names morph'; morph.hidden = true; nowEl.parentNode.insertBefore(morph, nowEl.nextSibling);
    var t = 0, items = [], h0 = 0, h1 = 0, raf = 0, busy = false;
    // r119 (Zale, Dec 1; panel rounds 4-9): poster top = year logo (desktop) or circle icon + wordmark (phone), a two-line headline that
    // swaps at the ends, one proof line with a checked fact, the highlighted acts (gold, or brick on pale paper), a timeline with fixed ends
    // (years, or months under three years), dots between names on a line. "Only up": in today's view nobody shrinks; each act shows at the
    // bigger of its booked or today size, top 14 plus every highlighted act. Highlighted acts sit small in the booked view and grow.
    (function enhance() {
      var ds = p.dataset; if (!('hi' in ds)) return; var LG = p.querySelector('.r119-logo'), CV = p.querySelector('.r119-cover'); ds.logo = LG ? LG.getAttribute('src') : ''; ds.cover = CV ? CV.getAttribute('src') : '';
      var HI = []; try { HI = JSON.parse(ds.hi || '[]'); } catch (e) {}
      var y0 = +ds.yr, early = ds.early === '1', ph = innerWidth < 1000, nm = function (e) { return e.textContent.trim(); };
      var tc = function (w) { return w.toLowerCase().replace(/(^|[\s(&-])(\S)/g, function (m, a, c) { return a + c.toUpperCase(); }); };
      var cap = p.querySelector('.po-cap'), capF = getComputedStyle(cap).fontFamily, lst = p.querySelector('.po-listen');
      var yrEl = [].slice.call(document.querySelectorAll('.hero *')).filter(function (e) { return /^\d{4}$/.test(e.textContent.trim()); })[0];
      var ff = yrEl ? getComputedStyle(yrEl).fontFamily : 'inherit';
      p.style.setProperty('--capfont', capF); p.style.setProperty('--bodyfont', lst ? getComputedStyle(lst).fontFamily : 'sans-serif');
      p.classList.add('r119');
      // highlight colour that reads on this year's paper
      var el = p, bg = ''; while (el && el.nodeType === 1) { var c = getComputedStyle(el).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) { bg = c; break; } el = el.parentElement || el.host; }
      var mm = (bg.match(/\d+(\.\d+)?/g) || [0, 0, 0]).map(Number); p.style.setProperty('--rise', (0.2126 * mm[0] + 0.7152 * mm[1] + 0.0722 * mm[2]) / 255 > 0.55 ? '#B4372A' : '#F2CF62');
      var fn = p.querySelector('.po-names.then .pn'); if (fn) p.style.setProperty('--one', getComputedStyle(fn).color);
      var ctl = p.querySelector('.po-ctl'), par = ctl.parentNode, set = new Set(HI);
      var mk = document.createElement('div'); mk.className = 'mkw';
      mk.innerHTML = ph ? (ds.cover ? '<img src="' + ds.cover + '" alt="" style="width:56px;height:56px">' : '') + '<span style="font-family:' + ff + '">PICKATHON ' + y0 + '</span>'
                        : (ds.logo ? '<img src="' + ds.logo + '" alt="Pickathon ' + y0 + '" style="max-height:190px;max-width:260px">' : (ds.cover ? '<img src="' + ds.cover + '" alt="" style="width:120px;height:120px">' : ''));
      var hd = document.createElement('h2'); hd.className = 'hd'; hd.style.fontFamily = capF;
      var T0 = 'The ' + y0 + ' lineup,<br>as we booked it.', T1 = 'The ' + y0 + ' lineup,<br>with what we know now.';
      var months = (2026 - y0) * 12 + 11, byMonth = (2026 - y0) < 3, d = document.createElement('div'); d.className = 'tlx'; d.setAttribute('aria-hidden', 'true');
      var sx = '<i class="ln"></i>', i, n = 2026 - y0;
      if (byMonth) { for (i = 0; i <= months; i++) sx += '<i class="tk' + (i % 12 ? ' m' : '') + '" style="left:' + (i / months * 100) + '%"></i>'; }
      else { for (i = 0; i <= n; i++) sx += '<i class="tk' + ((y0 + i === 2020 || y0 + i === 2021) ? ' gap' : '') + '" style="left:' + (i / n * 100) + '%"></i>'; }
      d.innerHTML = sx + '<span class="end l" style="font-family:' + ff + '">' + y0 + '</span><span class="end r" style="font-family:' + ff + '">TODAY</span><i class="kn"></i>';
      var rise = document.createElement('p'); rise.className = 'rise';
      par.insertBefore(mk, ctl); par.insertBefore(hd, ctl); par.insertBefore(rise, ctl); par.insertBefore(d, ctl);
      var top = ds.top, fact = ds.fact;
      var PL = top ? ((early ? (fact ? '<b>' + tc(top) + '</b>: ' + fact : '') : '<b>' + tc(top) + '</b>' + (fact ? ': ' + fact : ' broke out after we booked them.'))
               + (HI.length > 1 || early ? '<small class="also">Highlighted: ' + (early ? 'early risers so far.' : 'the acts that broke out after we booked them.') + '</small>' : '')) : '';
      var R0 = PL + '<small class="hint">Slide to today →</small>', R1 = PL + '<small class="hint">← Slide back to ' + y0 + '</small>';
      hd.innerHTML = T0; rise.innerHTML = R0;
      // highlighted acts: small, in their booked place, in the booked view
      var tc2 = p.querySelector('.po-names.then .pcloud:not(.rest)'), mine = [];
      HI.forEach(function (h) {
        var r = [].slice.call(p.querySelectorAll('.po-names.then .pn')).filter(function (e) { return nm(e) === h; })[0];
        if (!r || !tc2.contains(r)) { var src = r || [].slice.call(p.querySelectorAll('.po-names.now .pn')).filter(function (e) { return nm(e) === h; })[0]; if (!src) return; var c2 = src.cloneNode(true); if (r) r.remove(); r = c2; tc2.appendChild(r); }
        r.style.setProperty('--s', '0.34'); r.classList.add('up'); mine.push(r);
      });
      if (ph) [].slice.call(tc2.querySelectorAll('.pn')).filter(function (e) { return mine.indexOf(e) < 0; }).slice(8).forEach(function (e) { e.remove(); });
      // only up: today's view
      var nc = p.querySelector('.po-names.now .pcloud:not(.rest)'), S = {}, it = [];
      [].slice.call(tc2.querySelectorAll('.pn')).forEach(function (e, k) { S[nm(e)] = { s: e.classList.contains('up') ? 0 : +e.style.getPropertyValue('--s'), i: k, el: e }; });
      [].slice.call(nc.querySelectorAll('.pn')).forEach(function (e, k) { var o = S[nm(e)]; it.push({ e: e, s: Math.max(+e.style.getPropertyValue('--s'), o ? o.s : 0), i: o ? o.i : 100 + k }); });
      Object.keys(S).forEach(function (k) { if (!it.some(function (x) { return nm(x.e) === k; })) { var own = [].slice.call(p.querySelectorAll('.po-names.now .pn')).filter(function (r) { return nm(r) === k && !nc.contains(r); }); var c3 = own[0] || S[k].el.cloneNode(true); own.slice(1).forEach(function (r) { r.remove(); }); c3.classList.remove('up'); it.push({ e: c3, s: Math.max(S[k].s, +c3.style.getPropertyValue('--s') || 0), i: S[k].i }); } });
      it.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
      it.forEach(function (x, k) { if (k < 14 || set.has(nm(x.e))) { x.e.style.setProperty('--s', x.s.toFixed(3)); x.e.classList.toggle('up', set.has(nm(x.e))); nc.appendChild(x.e); } else x.e.remove(); });
      p.querySelectorAll('.po-names.now .pn').forEach(function (e) { e.classList.toggle('up', set.has(nm(e))); });
      var dots = function () { p.querySelectorAll('.pcloud').forEach(function (cl) { var pr = null; cl.querySelectorAll('.pn').forEach(function (e) { var r = e.getBoundingClientRect(); var on = !!(pr && r.width && pr.width && Math.abs(r.top - pr.top) < 4 && r.left >= pr.right - 2); e.classList.toggle('dot', on); if (r.width) pr = r; }); }); };
      var kn = d.querySelector('.kn'), last = -1;
      p._r119 = function (t) {
        kn.style.left = (t * 100) + '%'; var sv = t >= 0.98 ? 1 : 0;
        if (sv !== last) { last = sv; hd.style.opacity = 0; rise.style.opacity = 0; setTimeout(function () { hd.innerHTML = sv ? T1 : T0; rise.innerHTML = sv ? R1 : R0; hd.style.opacity = 1; rise.style.opacity = 1; }, 150); }
        p.querySelectorAll('.pm').forEach(function (e) { e.classList.toggle('up', set.has(nm(e))); }); dots();
      };
      setTimeout(dots, 300); if (window.ResizeObserver) new ResizeObserver(dots).observe(p);
    })();
    function rel(el, box) { var r = el.getBoundingClientRect(), o = box.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, fs: parseFloat(getComputedStyle(el).fontSize), c: getComputedStyle(el).color }; }
    function measure() {
      var th = thenEl.hidden, nh = nowEl.hidden; thenEl.hidden = false; nowEl.hidden = false;
      if (typeof fitPoster === 'function') fitPoster(root);   // r114: both lineups fitted (two lines, one shared scale) before the move is measured
      var A = {}, B = {};
      thenEl.querySelectorAll(':scope > .pcloud > .pn').forEach(function (s) { A[s.textContent] = rel(s, thenEl); });
      nowEl.querySelectorAll(':scope > .pcloud > .pn').forEach(function (s) { B[s.textContent] = rel(s, nowEl); B[s.textContent].rise = s.classList.contains('rise'); });
      var hh0 = 0, hh1 = 0; hh0 = thenEl.querySelector(':scope > .pcloud').getBoundingClientRect().height;
      hh1 = nowEl.querySelector(':scope > .pcloud').getBoundingClientRect().height;
      thenEl.hidden = th; nowEl.hidden = nh; h0 = hh0; h1 = hh1;
      morph.textContent = ''; items = [];
      var keys = Object.keys(A).concat(Object.keys(B).filter(function (k) { return !(k in A); }));
      keys.forEach(function (k) { var s = document.createElement('span'); s.className = 'pm'; s.textContent = k; morph.appendChild(s); items.push({ el: s, a: A[k], b: B[k] }); });
    }
    var yrEl = knob.querySelector('.po-yr'), Y0 = parseInt(p.dataset.yr, 10) || 0, Y1 = 2026;
    function mix(u, v, k) { return u + (v - u) * k; }
    var firstRun = false;   // Dec 2 (Zale): the years count across the pill only on the first, automatic run; after that it is 2019 or Today
    function yearLabel(k) { if (!yrEl) return; yrEl.textContent = k >= 0.995 ? 'Today' : (firstRun ? String(Math.round(Y0 + (Y1 - Y0) * k)) : (k > 0.5 ? 'Today' : String(Y0))); }
    function render() {
      items.forEach(function (it) {
        var a = it.a || it.b, b = it.b || it.a, s = it.el.style;
        s.left = mix(a.x, b.x, t) + 'px'; s.top = mix(a.y, b.y, t) + 'px'; s.fontSize = mix(a.fs, b.fs, t) + 'px'; s.width = Math.ceil(mix(a.w, b.w, t)) + 2 + 'px';
        s.color = t < 0.5 ? a.c : b.c; it.el.classList.toggle('rise', !!(it.b && it.b.rise && t > 0.35)); s.opacity = it.a && it.b ? (it.el.classList.contains('up') ? 1 : 1 - 0.65 * Math.sin(Math.PI * t)) : (it.a ? Math.max(0, 1 - t / 0.15) : Math.max(0, (t - 0.85) / 0.15));   // r118 (panel Dec 1): only names on both bills travel; leavers go at the start, arrivals come at the end, so the slide never piles up
      });
      morph.style.height = Math.max(h0, h1) + 'px';   /* Dec 3 (Zale): never shrink or grow during the move; the poster holds its tallest height */ yearLabel(t); knob.style.transition = 'none'; knob.style.left = 'calc(3px + ' + t + ' * 50%)'; if (p._r119) p._r119(t);
      cap.textContent = t > 0.5 ? cap.dataset.now : cap.dataset.then; cap.style.opacity = Math.min(1, Math.abs(t - 0.5) * 2.4); knob.setAttribute('aria-valuenow', t > 0.5 ? 1 : 0);
    }
    // Dec 2 (Zale): the poster keeps one height (the taller of its two views) so the photo beside it never jumps
    function hold() { try { measure(); var m = Math.max(h0, h1); if (m > 0) { thenEl.style.minHeight = m + 'px'; nowEl.style.minHeight = m + 'px'; } } catch (x) {} }
    setTimeout(hold, 600); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(hold, 50); });
    function flags(now) { p.classList.toggle('is-now', now); p.querySelectorAll('.po-b').forEach(function (x) { x.classList.toggle('on', (x.dataset.m === 'now') === now); }); }
    function settle(now) {
      firstRun = false; p.classList.remove('po-moving'); p.classList.add('po-ran'); t = now ? 1 : 0; yearLabel(t); knob.style.left = ''; knob.style.transition = ''; if (p._r119) p._r119(t); busy = false; morph.hidden = true; thenEl.hidden = now; nowEl.hidden = !now; flags(now);
      cap.textContent = now ? cap.dataset.now : cap.dataset.then; cap.style.opacity = 1; knob.setAttribute('aria-valuenow', now ? 1 : 0);
    }
    function begin() { p.classList.add('po-moving'); measure(); busy = true; thenEl.hidden = true; nowEl.hidden = true; morph.hidden = false; }
    function go(now, slow) {
      if (p.classList.contains('all')) { settle(now); return; }
      cancelAnimationFrame(raf); if (!busy) begin(); flags(now);
      var from = t, to = now ? 1 : 0, t0 = performance.now(), dur = slow || (250 + 750 * Math.abs(to - from));   // Dec 2: a tap glides as smoothly as the first run
      (function step(n) { var k = Math.min(1, (n - t0) / dur); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; t = from + (to - from) * k; render(); if (n - t0 < dur) raf = requestAnimationFrame(step); else settle(now); })(t0);
    }
    p.addEventListener('click', function (e) {
      var b = e.target.closest('.po-b'); if (b) { go(b.dataset.m === 'now'); return; }
      var a = e.target.closest('.po-all'); if (a) {
        var open = !p.classList.contains('all'); p.classList.toggle('all', open);
        p.querySelectorAll('.po-rest').forEach(function (r) { r.hidden = !open; });
        a.textContent = open ? a.dataset.open : a.dataset.shut;
      }
    });
    function frac(e) { var r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }
    function drag(e) { var f = frac(e); yearLabel(f); knob.style.left = 'calc(3px + ' + f + ' * 50%)'; p.classList.add('po-moving'); if (p.classList.contains('all')) { flags(f > 0.5); thenEl.hidden = f > 0.5; nowEl.hidden = f <= 0.5; return; } cancelAnimationFrame(raf); if (!busy) begin(); t = f; render(); }
    track.addEventListener('pointerdown', function (e) { track.setPointerCapture(e.pointerId); track.classList.add('drag'); drag(e); });
    track.addEventListener('pointermove', function (e) { if (track.classList.contains('drag')) drag(e); });
    function up(e) { if (!track.classList.contains('drag')) return; track.classList.remove('drag'); var now = frac(e) > 0.5; knob.style.left = ''; if (p.classList.contains('all')) settle(now); else go(now); }
    track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
    knob.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(true); if (e.key === 'ArrowLeft') go(false); });
    // r50 (Zale, Nov 22): the first time the poster is nearly in full view it plays once on its own: the booking lineup holds long
    // enough to read (3 s), then slides slowly to today (2.4 s, the year counting over the knob) and stays there. Any tap first cancels it.
    // r53: only a real choice cancels it (a lineup button, the track or the knob), never a finger scrolling across the poster
    var touched = false; p.querySelectorAll('.po-b, .po-track, .po-all').forEach(function (x) { x.addEventListener('pointerdown', function () { touched = true; }); }); knob.addEventListener('keydown', function () { touched = true; });
    function shown(el) { return !!(el && el.getClientRects().length); }
    if (!window.IntersectionObserver || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) p.classList.add('po-ran');
    if (window.IntersectionObserver && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting || touched) return;   // Dec 2 (Zale): start once the names are in view, not after scrolling far
          io.disconnect();
          setTimeout(function () { if (!touched && t === 0 && !p.classList.contains('all') && shown(p)) { firstRun = true; go(true, 2800); } }, 2200);
        });
      }, { threshold: [0.35] });
      io.observe(p.querySelector('.po-names.then') || p);
    }
  });
  document.querySelectorAll('.gp').forEach(function (gp) {
    // r29 (Zale, Nov 21): pick as many kinds of music as you like. "Everything" clears; the gold button closes the list.
    var btn = gp.querySelector('.gp-b'), list = gp.querySelector('.gp-list'), word = gp.querySelector('.gp-a b'), none = gp.querySelector('.gp-none'), done = gp.querySelector('.gp-done');
    var all = gp.dataset.all, picks = [];
    function shut() { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    function apply() {
      var shown = 0;
      list.querySelectorAll('.gp-o').forEach(function (x) {
        var on = x.dataset.g === all ? !picks.length : picks.indexOf(x.dataset.g) > -1;
        x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on));
      });
      document.querySelectorAll(gp.dataset.target).forEach(function (c) {
        var cg = c.dataset.g || '';
        var ct = cg.split('|'); var hit = !picks.length || picks.some(function (g) { return ct.indexOf(g) > -1; });
        c.classList.toggle('gone', !hit); if (hit && !c.closest('[hidden]')) shown++;
      });
      word.textContent = !picks.length ? all : picks.length < 3 ? picks.join(' + ') : picks[0] + ' + ' + (picks.length - 1) + ' more';
      gp.classList.toggle('set', picks.length > 0);
      none.hidden = shown > 0 || !picks.length;
      gp.dispatchEvent(new CustomEvent('lxfilter', { bubbles: true }));
      if (done) done.textContent = 'Show ' + shown + (shown === 1 ? ' act' : ' acts');
    }
    btn.addEventListener('click', function () { list.hidden = !list.hidden; btn.setAttribute('aria-expanded', String(!list.hidden)); if (!list.hidden) apply(); });
    list.addEventListener('click', function (e) {
      if (e.target.closest('.gp-done')) { shut(); return; }
      var o = e.target.closest('.gp-o'); if (!o) return; var g = o.dataset.g, k = picks.indexOf(g);
      if (g === all) picks = []; else if (k > -1) picks.splice(k, 1); else picks.push(g);
      apply();
    });
    document.addEventListener('click', function (e) { var path = e.composedPath ? e.composedPath() : []; if (!list.hidden && path.indexOf(gp) < 0 && !gp.contains(e.target)) shut(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !list.hidden) { shut(); btn.focus(); } });
  });
  // Dec 2 (Zale, shape A): the shared picker on year pages: what you love, then the kind of music
  document.querySelectorAll('.ypick .pk, .yp-pick .pk').forEach(function (box) {
    var main_ = box.closest('main') || document;
    function items() { return main_.querySelectorAll('.topten .card, .rest .mini, .rest .row'); }
    function hit(c, lu, p) {
      var cl = c.getAttribute('data-lu') || 'music';
      if (lu && cl !== lu) return false;
      if (!p.length) return true;
      var ct = (c.getAttribute('data-g') || '').split('|');
      return p.some(function (g) { return ct.indexOf(g) > -1; });
    }
    if (typeof pkPick !== 'function') return;
    pkPick(box, {
      count: function (lu, p) { var n = 0; items().forEach(function (c) { if (hit(c, lu, p)) n++; }); return n; },
      apply: function (lu, p) {
        items().forEach(function (c) { c.classList.toggle('gone', !hit(c, lu, p)); });
        main_.querySelectorAll('.topten, section.rest').forEach(function (s) { s.hidden = !s.querySelector('.card:not(.gone), .mini:not(.gone), .row:not(.gone)'); });
        main_.querySelectorAll('section.rest .minis').forEach(function (m) { m.classList.toggle('filt', !!(lu || p.length)); });
        var yh = main_.querySelector('.yp-h');   // Dec 3 (Zale): "Explore the DJ lineup" when you pick one
        if (yh) yh.textContent = 'Explore the ' + ({ music: 'music ', dj: 'DJ ', comedy: 'comedy ', literary: 'stories ', podcasts: 'podcast ', family: 'family ', wellness: 'wellness ', craft: 'craft ', art: 'art ', food: 'food ', curation: 'Curation ', drinks: 'drinks ' }[lu] || '') + 'lineup';
        box.dispatchEvent(new CustomEvent('lxfilter', { bubbles: true }));
      }
    });
  });
  document.querySelectorAll('.bk').forEach(function (bk) {
    bk.addEventListener('click', function (e) {
      var b = e.target.closest('.bkb'); if (!b) return;
      bk.querySelectorAll('.bkb').forEach(function (x) { x.classList.toggle('on', x === b); });
      bk.closest('.arch').querySelectorAll('.bl').forEach(function (g) { g.hidden = g.dataset.b !== b.dataset.b; });
    });
  });
  // r30 (Nov 21): the archive draws every act; 30 show first and "Keep going" brings 30 more. The count stays true to the cards.
  document.querySelectorAll('.arch').forEach(function (arch) {
    var more = arch.querySelector('.more'); if (!more) return; var STEP = 30;
    function page() {
      var left = 0;
      arch.querySelectorAll('.bl').forEach(function (bl) {
        var n = bl._n || STEP, i = 0, rest = 0;
        bl.querySelectorAll('.card').forEach(function (c) { if (c.classList.contains('gone')) { c.classList.remove('late'); return; } var late = i >= n; c.classList.toggle('late', late); if (late) rest++; i++; });
        if (!bl.hidden) left = rest;
      });
      more.hidden = left === 0; more.textContent = 'Keep going · ' + left + ' more';
    }
    more.addEventListener('click', function () { var bl = arch.querySelector('.bl:not([hidden])'); if (bl) { bl._n = (bl._n || STEP) + STEP; page(); } });
    arch.addEventListener('lxfilter', page);
    arch.querySelectorAll('.bkb').forEach(function (b) { b.addEventListener('click', function () { setTimeout(page, 0); }); });
    page();
  });
  // r30: "See everyone" opens the rest of the year's acts; picking a kind of music shows every match
  document.querySelectorAll('section.rest').forEach(function (rest) {
    var main_ = rest.closest('main') || document, minis = rest.querySelector('.minis'), evy = rest.querySelector('.evy'), gp = main_.querySelector('.ypick .pk') || main_.querySelector('.ypick .gp') || rest.querySelector('.gp'); if (!minis) return;
    function sync() { var f = !!(gp && gp.classList.contains('set')); minis.classList.toggle('filt', f); if (evy) evy.hidden = f || minis.classList.contains('open'); }
    if (evy) evy.addEventListener('click', function () { minis.classList.add('open'); sync(); });
    main_.addEventListener('lxfilter', sync);
  });
  // r31: inside the live app the ring must win over the card's own link (the app plays it with its own player)
  document.querySelectorAll('a [data-clip]').forEach(function (r) {
    r.addEventListener('click', function (e) { if (!window.__pkPlayVid) return; e.preventDefault(); e.stopPropagation(); window.__pkPlayVid(r.getAttribute('data-clip'), ''); });
  });
  // r30: the year story opens in place
  document.querySelectorAll('.stog').forEach(function (b) {
    b.addEventListener('click', function () {
      var body = b.parentNode.querySelector('.body'), open = body.hidden; body.hidden = !open;
      b.setAttribute('aria-expanded', String(open)); b.classList.toggle('open', open); b.querySelector('span').textContent = open ? b.dataset.shut : b.dataset.open;
    });
  });
    // Dec 11 (Zale 16:18): past summers as seasons: reel crossfade, then-and-now slider, pinned style picker with progress
  document.querySelectorAll('.ss-op').forEach(function (op) {
    var ph = op.querySelectorAll('.ss-ph'), c = 0, iv;
    /* Site QA -22 (Dec 24): the first screen needs one photo, not all six (about 700 KB). The others are asked for once the first is on
       screen, one after the other and well before the first turn (4 s); a finger on the opening asks for them at once. */
    var rest = [].filter.call(ph, function (im) { return im.dataset.src; }), restOn = false;
    function restNext(all) { do { var im = rest.shift(); if (!im) return; if (!all) { im.addEventListener('load', function () { restNext(); }, { once: true }); im.addEventListener('error', function () { restNext(); }, { once: true }); } im.src = im.dataset.src; im.removeAttribute('data-src'); } while (all); }
    function restGo() { if (restOn) return; restOn = true; setTimeout(restNext, 250); }
    if (rest.length) { if (ph[0].complete && ph[0].naturalWidth) restGo(); else { ph[0].addEventListener('load', restGo, { once: true }); ph[0].addEventListener('error', restGo, { once: true }); setTimeout(restGo, 6000); }
      op.addEventListener('pointerdown', function () { restOn = true; restNext(true); }, { once: true, passive: true }); }
    // Dec 13 (Zale 16:43): never put the words on the face. Each photo is framed so the face sits clear of the headliner stack; when the
    // photo has no room to slide, the stack moves to the other side. Face points come from focus-tall.json (data-f = "x y" percent).
    function frame() {
      // Dec 13 17:08 (Zale): the face always sits in the clear. The words stay put (stack top-left, name bottom-left, Play bottom-right);
      // each photo is slid so its face point lands where none of them are. The keep-out boxes are read from the page, so a longer name or a
      // taller stack moves the clear area with it.
      if (!op.classList.contains('o27') || !op.isConnected) return;
      var v = op.querySelector('.o27v'); if (!v) return;
      var w = v.clientWidth, h = v.clientHeight, vr = v.getBoundingClientRect(), K = [], narrow = w < 700;
      // Dec 13 17:20 (Zale): Play back in the middle; the face goes high and clear of it. Phone: headliners top-right (the back arrow takes
      // the top-left), so the face aims upper-left of centre; desktop (no stack on the photo): upper-right.
      var TX = narrow ? .45 : .66, TY = narrow ? .26 : .3;
      if (narrow) K.push([0, 0, .2, .12]);   // the back arrow
      ['.o27hl.ph-only', '.o27cap', '.o27v .ss-ring'].forEach(function (q) {
        var el = op.querySelector(q); if (!el || !el.offsetWidth) return; var r = el.getBoundingClientRect();
        K.push([(r.left - vr.left) / w - (q === '.o27v .ss-ring' ? .14 : .06), (r.top - vr.top) / h - (q === '.o27cap' ? .12 : q === '.o27v .ss-ring' ? .1 : .06), (r.right - vr.left) / w + .06, (r.bottom - vr.top) / h + .04]);
      });
      // Dec 13 17:23 (Zale: "crop the images to make it work"): when a photo has no room to slide, it is cropped in a little (at most 1.35x)
      // so the face clears Play and the words. The photo is sized and placed in pixels; the smallest crop that clears everything wins.
      [].forEach.call(ph, function (im) {
        var f = (im.dataset.f || '50 35').split(' ').map(Number), fx = f[0] / 100, fy = f[1] / 100, nw = im.naturalWidth, nh = im.naturalHeight;
        if (!nw || !nh) return;
        var sc = Math.max(w / nw, h / nh), best = null;
        [1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6].forEach(function (z) {
          var SW = nw * sc * z, SH = nh * sc * z;
          for (var tx = .2; tx <= .82; tx += .03) for (var ty = .12; ty <= .62; ty += .03) {
            var L = Math.max(w - SW, Math.min(0, tx * w - fx * SW)), T = Math.max(h - SH, Math.min(0, ty * h - fy * SH));
            var ax = (L + fx * SW) / w, ay = (T + fy * SH) / h, pen = 0;
            K.forEach(function (k) { if (ax > k[0] && ax < k[2] && ay > k[1] && ay < k[3]) pen += 10; });
            if (ax < .1 || ax > .92 || ay < .07) pen += 3;
            var sco = pen + Math.abs(ax - TX) * .8 + Math.abs(ay - TY) * 1.2 + (z - 1) * .5;
            if (!best || sco < best[0]) best = [sco, SW, SH, L, T];
          }
        });
        // Dec 14 (Zale, jerky pages): the box never moves; the photo is placed with a transform, which is not a layout shift.
        // The box fills the frame (fill), then is scaled to the chosen size and slid into place from its top-left corner.
        im.style.objectFit = 'fill'; im.style.objectPosition = '0 0';
        im.style.left = '0'; im.style.top = '0'; im.style.width = '100%'; im.style.height = '100%'; im.style.right = 'auto'; im.style.bottom = 'auto';
        im.style.transformOrigin = '0 0';
        im.style.transform = 'translate(' + best[3].toFixed(0) + 'px,' + best[4].toFixed(0) + 'px) scale(' + (best[1] / w).toFixed(4) + ',' + (best[2] / h).toFixed(4) + ')';
      });
    }
    [].forEach.call(ph, function (im) { im.addEventListener('load', frame); });
    frame(); addEventListener('resize', frame);
    /* Dec 21 (design_studio-988, Zale 11:11 and 08:49): each hero photo carries its lead's face point (data-fc, placed by eye by Design
       Studio). The photo slides so the face lands about a third in from the left and a third down, left of the names; a tall frame whose
       face would still sit under the names zooms in from the right edge, at most 1.45x. Same rule as Studio's 0014 layer, now built in. */
    function heroFace() {
      [].forEach.call(op.querySelectorAll('img.ss-ph[data-fc]'), function (im) {
        if (!im.naturalWidth || !im.clientWidth) return;
        var fp = im.dataset.fc.split(',').map(Number), fw = im.clientWidth, fh = im.clientHeight;
        var sc = Math.max(fw / im.naturalWidth, fh / im.naturalHeight), W = im.naturalWidth * sc, H = im.naturalHeight * sc;
        var px = W - fw > 1 ? Math.max(0, Math.min(1, (fp[0] * W - fw * 0.3) / (W - fw))) : 0.5, py = H - fh > 1 ? Math.max(0, Math.min(1, (fp[1] * H - fh * 0.3) / (H - fh))) : 0.5;
        im.style.objectPosition = Math.round(px * 100) + '% ' + Math.round(py * 100) + '%';
        var fx2 = fp[0] * W - px * (W - fw), fy2 = fp[1] * H - py * (H - fh), z = 1;
        if (fw / fh < 0.9 && fx2 > 0.36 * fw && fy2 < 0.5 * fh) z = Math.min(1.45, 0.64 * fw / Math.max(1, fw - fx2));
        im.style.transform = z > 1.01 ? 'scale(' + z.toFixed(3) + ')' : ''; im.style.transformOrigin = z > 1.01 ? '100% ' + Math.round(fy2) + 'px' : '';
      });
    }
    [].forEach.call(op.querySelectorAll('img.ss-ph[data-fc]'), function (im) { im.addEventListener('load', heroFace); });
    heroFace(); addEventListener('resize', heroFace); setTimeout(heroFace, 400);
    try { new ResizeObserver(heroFace).observe(op); } catch (x) {}   /* a page built hidden places its photos when it first shows */
    // Dec 16 20:40 (Zale, approved 2018 mock): lower left under the year lockup, the act on the photo: style, name, its one-line story
    function fillNow(pc) { var nw = op.querySelector('.ss-now'); if (!nw || !pc) return; var nm = pc.dataset.n || '', cn = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
      var cd = Array.prototype.filter.call((op.closest('main') || document).querySelectorAll('.ss-q .ss-c[data-an]'), function (x) { return cn(x.dataset.an) === cn(nm); })[0];
      var st = cd ? cd.querySelector('.ss-cx > span') : null;
      nw.classList.add('sw'); setTimeout(function () { nw.querySelector('small').textContent = cd ? (cd.dataset.g || '').split('|')[0] : ''; nw.querySelector('strong').textContent = nm.toUpperCase(); nw.querySelector('p').textContent = st ? st.textContent : ''; nw.classList.remove('sw'); }, nw._on ? 700 : 0); nw._on = 1; }
    fillNow(ph[c]);
    /* Dec 21 (ds-924, Zale 00:57): the hero swipes; Studio's 0014 drags the photo and calls op.__go(+1 | -1), which steps once and restarts the clock */
    var per = op.classList.contains('o27') ? 4000 : 7000, still = !(ph.length > 1) || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function tick() { if (!op.isConnected) { clearInterval(iv); return; } if (!op.getClientRects().length || document.hidden || window.__lxHeroHold) return;   /* Dec 24 (ds-1216): __lxHeroHold = a finger is down on the opening page; the photo waits */   /* Dec 20 22:06 (ds-885): a hidden or prebuilt page never advances, so the first photo seen is the first slide */
      if (!ph[(c + 1) % ph.length].naturalWidth) return;   /* the next photo is still on its way: this one stays up */
      op.__was = { n: ph[c].dataset.n || '', t: Date.now() }; step(1); }
    op.__go = function (d) { if (ph.length < 2) return; step(d < 0 ? -1 : 1); clearInterval(iv); if (!still) iv = setInterval(tick, per); };
    if (!still) iv = setInterval(tick, per);
    /* Dec 21 00:00 (Zale via ds-915): a name in the hero list opens the same card a grid tile opens, never the old artist page */
    op.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a.ssn'); if (!a) return; e.preventDefault(); e.stopPropagation();
      var cn = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }, k = cn(a.dataset.an);
      var cd = Array.prototype.filter.call((op.closest('main') || document).querySelectorAll('.ss-q .ss-c[data-an], .ss-lu .ss-c[data-an]'), function (x) { return cn(x.dataset.an) === k; })[0];
      if (cd) { var hd = cd.hidden; cd.hidden = false; cd.click(); cd.hidden = hd; } }, true);
    function step(d) {
        ph[c].classList.remove('on'); c = (c + d + ph.length) % ph.length; ph[c].classList.add('on'); fillNow(ph[c]); var rg0 = op.querySelector('.ss-ring'); if (rg0) rg0.setAttribute('data-start', ph[c].dataset.n || '');
        // Dec 13 (Zale): the 2027 opening names whoever is on the photo (style and name), every 4 s, and Play starts the lineup at that act
        if (op.classList.contains('o27')) { var cp = op.querySelector('.o27cap'), rg = op.querySelector('.o27v .ss-ring'), ds = op.querySelectorAll('.o27dots i');
          if (cp) { var pc = ph[c]; cp.classList.add('sw');   // the name lands with its photo (the photo fades over 1.6 s)
            setTimeout(function () { cp.querySelector('small').textContent = pc.dataset.g || ''; cp.querySelector('b').textContent = (pc.dataset.n || '').toUpperCase();
              var ln = cp.querySelector('.o27ln'); if (ln) ln.textContent = pc.dataset.c || ''; cp.classList.remove('sw'); }, 700); }
          if (rg) rg.setAttribute('data-start', ph[c].dataset.n || '');
          [].forEach.call(ds, function (d, i) { d.classList.toggle('on', i === c); });
          }
    }
    var r = op.querySelector('.ss-r'), trk = op.querySelector('.trk');
    if (!r || !trk) return;
    function set(now) { r.classList.toggle('now', !!now); trk.setAttribute('aria-valuenow', now ? '1' : '0'); }
    op.querySelectorAll('.ssl b').forEach(function (b) { b.addEventListener('click', function () { set(b.dataset.s === '1'); }); });
    trk.addEventListener('click', function (e) { var x = trk.getBoundingClientRect(); set(e.clientX > x.left + x.width / 2); });
    trk.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') set(true); if (e.key === 'ArrowLeft') set(false); });
    var done = false;
    function go2() { if (done) return; done = true; setTimeout(function () { set(true); }, 1400); }
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { go2(); io.disconnect(); } }, { threshold: .5 }); io.observe(op); } else go2();
  });
  document.querySelectorAll('.ss-lu').forEach(function (lu) {
    var cards = Array.prototype.slice.call(lu.querySelectorAll('.ss-c')), sel = lu.querySelector('.ss-sel'), b = lu.querySelector('.ss-pg b'), tot = lu.querySelector('.ss-pg i'), fl = lu.querySelector('.ss-tr i');
    var op = lu.parentNode && lu.parentNode.querySelector('.ss-op'), ring = op && op.querySelector('.ss-ring'), y = lu.dataset.y;
    function vis() { return cards.filter(function (x) { return !x.hidden; }); }
    function prog() { if (!lu.isConnected) return; var v = vis(), k = 0, lim = innerHeight * .55; v.forEach(function (x, i) { if (x.getBoundingClientRect().top < lim) k = i + 1; }); k = Math.max(1, Math.min(k, v.length)); /* write only what changed: this runs on every frame of a scroll, and the bar repaints when these move (Dec 26) */ var kv = k + '/' + v.length; if (prog._k === kv) return; prog._k = kv; b.textContent = k; tot.textContent = v.length; fl.style.width = (v.length ? k / v.length * 100 : 0) + '%'; }
    var chips = Array.prototype.slice.call(lu.querySelectorAll('.lu27')), dd = lu.querySelector('.ss-dd');
    /* Dec 26 (page card, planning_hub-604): the 2027 wall carries one ticket card inside it, after the first 12 acts on a phone or tablet and 24 on wider
       screens, so the way to tickets shows up while people are still looking. Only where the page has its ticket close (tickets on sale), and not
       in a short filtered list, where that close is already near. */
    function wallTk() {
      var end = lu.querySelector('.lu27tk'), q = lu.querySelector('.ss-q'); if (!end || !q) return;
      var n = innerWidth < 1024 ? 12 : 24, v = vis().filter(function (x) { return !x.classList.contains('ss-dup'); }), w = q.querySelector('.lu27tkw');
      if (v.length < n + 8) { if (w) w.remove(); return; }
      if (!w) { w = document.createElement('div'); w.className = 'lu27tkw'; w.innerHTML = '<div><b>Pickathon 2027</b><p>Four days at Pendarvis Farm, August 5&ndash;8</p></div>'; var a = end.querySelector('a').cloneNode(true); w.appendChild(a); }
      if (v[n - 1].nextSibling !== w) q.insertBefore(w, v[n - 1].nextSibling);
    }
    function apply() {
      // Dec 11 (2027 prototype): one lineup at a time (chips, Music first); the style picker only filters Music
      var on = chips.filter(function (c) { return c.classList.contains('on'); })[0], L = on ? on.dataset.lu : '', g = sel && (!L || L === 'music') ? sel.value : '', G = sel && (!L || L === 'music') ? (sel.dataset.m ? sel.dataset.m.split('|') : (g ? [g] : [])) : [];
      if (dd) dd.hidden = !!L && L !== 'music';
      cards.forEach(function (x) { x.hidden = (!!L && x.dataset.lu !== L) || (G.length > 0 && !G.some(function (g1) { return (x.dataset.g || '').split('|').indexOf(g1) >= 0; })); });
      wallTk();
      if (ring) { var v = vis().filter(function (x) { return x.dataset.u; }); if (v.length) { ring.setAttribute('data-q', v.map(function (x) { return x.dataset.u + '|' + x.dataset.an + ' · Pickathon ' + (L ? '2027' : y); }).join(';;')); ring.setAttribute('data-clip', v[0].dataset.u); } }
      prog();
    }
    if (sel) sel.addEventListener('change', function () { apply(); if (V === 'sch') drawSch(); });
    wallTk();
    // Dec 12 (Zale's OK 19:28; spec lineup_2027_after_reveal_dec11 item 6): the Schedule view is the Farm's music grid (design_farm -96,
    // gsRows/gsHTML in tools/places_r1/places.js), ported across lineups: day tabs, places down the left (96px), 132px an hour, 118px rows,
    // empty rows dimmed, after midnight counts as the same night, set cards with photo, name and star (star = the set id, shared with the Farm).
    // The chip row becomes the lineup switches: the chip picked above starts on, more can be switched on. A tap on the grid only opens the pop-up.
    var vw = lu.querySelector('.lu27v'), sch = lu.querySelector('.lu27sch'), sgb = lu.querySelector('.ss-bar .sgb'), q27 = lu.querySelector('.ss-q'), V = 'lu', SD = '', SON = [], SHL = '', PH27 = {};
    try { PH27 = JSON.parse((lu.querySelector('.lu27ph') || {}).textContent || '{}'); Object.keys(PH27).forEach(function (k) { PH27[k] = String(PH27[k]).replace(/^img\//, 'tools/lineup_2027_r1/img/'); }); } catch (x) {}   // build.py writes img/...; the page is served from the site root (port.py moves card src the same way)
    var LUC = { music: '#D9B53A', djs: '#86B4D8', comedy: '#E39A78', literary: '#B3A4E0', family: '#97C893', wellness: '#79C7BC', curation: '#DDA6BF' };
    var SPOT = { 'coyote-crafts': 'coyote', 'coyote-workshop': 'coyote', 'coyote-stage': 'coyote', 'cedarwood': 'coyote', 'feeding-nest': 'coyote', 'trackers': 'coyote', 'refuge': 'refuge' };
    // Dec 15 (design_studio-247 #3): the gold "Fri 11 am · Cherry Hill" kicker over an act's name in its shelf (first set of the weekend)
    window.__lu27Kick = function (nm) { try { var D = D27(); if (!D) return ''; var ak = ''; Object.keys(D.artists || {}).forEach(function (k) { if (!ak && D.artists[k].n === nm) ak = k; });
      var z = (D.sets || []).filter(function (x) { return x.a === ak; }).sort(function (a, b) { return a.s < b.s ? -1 : 1; })[0]; if (!z) return '';
      var st = (D.stages || []).filter(function (x) { return x.id === z.st; })[0] || {}, hd = D.hoods && st.h && D.hoods[st.h];
      return [dnL(z.d, 1) + ' ' + t12((z.s || '').split(' ')[1]).toLowerCase(), hd ? hd.n : (st.n || '')].filter(Boolean).join(' \u00b7 '); } catch (x) { return ''; } };
    function D27() { var a = window.__pkApp, st = (a && a.state) || window.__pkSt || {}; return st.data || null; }
    // Dec 19 (phone_player_model_dec19, ds-677): every set an act plays, in weekend order, for the tile's on-photo line ('FRI 9:15 · Woods', '+1')
    // and for Schedule with all their sets lit. Fields: id (the set id the stars use), d (date), day ('FRI'), t ('9:15 PM'), pl (neighborhood, else stage), lab.
    window.__lu27Sets = function (nm) { try { var D = D27(); if (!D) return []; var ak = ''; Object.keys(D.artists || {}).forEach(function (k) { if (!ak && D.artists[k].n === nm) ak = k; });
      if (!ak) return []; return (D.sets || []).filter(function (x) { return x.a === ak; }).sort(function (a, b) { return mn(a.s) + (a.d < b.d ? -1e5 : a.d > b.d ? 1e5 : 0) - mn(b.s); }).map(function (z) {
        var st = (D.stages || []).filter(function (x) { return x.id === z.st; })[0] || {}, hd = D.hoods && st.h && D.hoods[st.h], dy = String(dnL(z.d, 1)).toUpperCase(), t = t12((z.s || '').split(' ')[1]), pl = hd ? hd.n : (st.n || '');
        return { id: z.id, d: z.d, day: dy, t: t, pl: pl, lab: [dy + ' ' + t.replace(/ [AP]M$/, ''), pl].filter(Boolean).join(' \u00b7 ') }; }); } catch (x) { return []; } };

    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function mn(t) { var m = /(\d\d):(\d\d)/.exec(t || ''); if (!m) return 0; var h = +m[1]; return (h < 6 ? h + 24 : h) * 60 + +m[2]; }
    // Dec 15 (Zale, filter bar draft 4): the day strip shows the date. While 2026 stands in for 2027, the 2027 dates show (Aug 5-8, Thu-Sun)
    function dnD(d) { try { var t = new Date(d + 'T12:00:00'), si = (window.__pkMode || {}).standin; if (si) { var k = [4, 5, 6, 0].indexOf(t.getDay()); if (k >= 0) return { n: 5 + k, m: 'Aug' }; }
      return { n: t.getDate(), m: t.toLocaleDateString('en-US', { month: 'short' }) }; } catch (x) { return { n: '', m: '' }; } }
    function dnL(d, n) { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: n ? 'short' : 'long' }); } catch (x) { return d; } }
    function t12(t) { var m = /(\d\d):(\d\d)/.exec(t || ''); if (!m) return ''; var h = +m[1]; return (h % 12 || 12) + (m[2] === '00' ? '' : ':' + m[2]) + (h < 12 ? ' AM' : ' PM'); }
    // "12-1 pm", "12:30-2 pm", "11 am-12:30 pm": every set shows its own time on the tile (design_studio-250)
    function rng(s0, e0) { var f = function (t) { var m = /(\d\d):(\d\d)/.exec(t || ''); if (!m) return null; var h = +m[1]; return { h: (h % 12 || 12) + (m[2] === '00' ? '' : ':' + m[2]), ap: h < 12 ? 'am' : 'pm' }; }, a = f((s0 || '').split(' ')[1] || s0), b = f((e0 || '').split(' ')[1] || e0);
      if (!a) return ''; if (!b) return a.h + ' ' + a.ap; return a.ap === b.ap ? a.h + '\u2013' + b.h + ' ' + b.ap : a.h + ' ' + a.ap + '\u2013' + b.h + ' ' + b.ap; }
    function hoodOf(D, z) { var h = ''; (D.stages || []).forEach(function (x) { if (x.id === z.st) h = x.h; }); h = h || SPOT[z.st] || ''; return h && D.hoods && D.hoods[h] ? h : ''; }
    function rows27() { var D = D27(); if (!D) return []; return (D.sets || []).filter(function (z) { return z && z.s && z.d; }).map(function (z) { return { z: z, h: hoodOf(D, z) }; }).filter(function (q) { return q.h; }); }
    function swOn() { return chips.filter(function (c) { return c.classList.contains('on'); }).map(function (c) { return c.dataset.sl; }); }
    var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="follow" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 3.7l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.8l-5.2 2.9L8 13.8l-4.4-4 5.9-.7z"/></g></svg>';
    function starB(D, q, nm) { var z = q.z; var x = { t: nm, d: dnL(z.d, 1) + ' ' + t12((z.s || '').split(' ')[1]), hk: q.h, p: D.hoods[q.h].n, l: z.l, a: z.a }; return '<button type="button" class="pkpl-star" data-pkstar="set" data-id="' + esc(z.id) + '" data-x="' + esc(JSON.stringify(x)) + '" aria-pressed="false" aria-label="Star ' + esc(nm) + '">' + STAR + '</button>'; }
    function drawSch() {
      var D = D27(), R = rows27(); if (!D || !sch) { if (sch) sch.innerHTML = '<p class="lu27n">The schedule is loading.</p>'; return; }
      var days = []; R.forEach(function (q) { if (days.indexOf(q.z.d) < 0) days.push(q.z.d); }); days.sort();
      if (days.indexOf(SD) < 0) SD = days[0] || '';
      // the switches: only lineups with something on the grid that day, counts are that day's sets
      chips.forEach(function (c) { var n = R.filter(function (q) { return q.z.l === c.dataset.sl; }).length;   /* Dec 15: one timeline for the weekend, so counts are the weekend's */ c.hidden = !n; var i = c.querySelector('i'); if (i) i.textContent = n; if (!n) c.classList.remove('on'); c.setAttribute('aria-pressed', c.classList.contains('on') ? 'true' : 'false'); });
      var on = swOn(); if (!on.length) { var f = chips.filter(function (c) { return !c.hidden; })[0]; if (f) { f.classList.add('on'); f.setAttribute('aria-pressed', 'true'); on = swOn(); } }
      // Dec 15 (Zale: "you lost the style picker on the schedule"): the style chip filters the schedule's music sets too
      var stv = sel && sel.value, GA = {};
      if (stv) cards.forEach(function (x) { GA[x.dataset.an] = (x.dataset.g || '').split('|'); });
      var R2 = R.filter(function (q) { if (on.indexOf(q.z.l) < 0) return false; if (!stv || q.z.l !== 'music') return true; var A0 = (D.artists || {})[q.z.a]; return !!A0 && (GA[A0.n] || []).indexOf(stv) >= 0; });
      /* Dec 15 03:16 (Zale: "it would stop at the end of Thursday ... it should just scroll right through"): ONE sideways timeline for the
         whole weekend. Each day keeps its real hours (first set to last); the empty night between two days shrinks to a thin divider that
         carries the next day's name (Zale picked the thin divider). The ruler's left cell names the day you are in as you scroll, the day
         strip lights that day, and tapping a day slides the timeline to it. */
      var hh = Object.keys(D.hoods).filter(function (k) { return R2.some(function (q) { return q.h === k; }); });   // the Farm's place order
      /* Dec 19 17:00-17:27 (Zale, ds-708, mock schedule_mock_dec19): about 124px an hour and 86px stages on a phone; the empty night between days
         is gone (NW 0): midnight is a 2px gold line with the new day ('FRI 6') in the time row, and the day corner flips when it passes. */
      var PHN = innerWidth < 700, PH = PHN ? 124 : 132, SW = PHN ? 86 : 96, NW = 0, OFF = {}, SPAN = {}, x0 = 0, hl12 = function (h) { h = h % 24; return (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); };
      days.forEach(function (d, di) {
        var dd = R2.filter(function (q) { return q.z.d === d; });
        if (!dd.length) return;
        var a0 = Math.floor(Math.min.apply(null, dd.map(function (q) { return mn(q.z.s); })) / 60), a1 = Math.ceil(Math.max.apply(null, dd.map(function (q) { return mn(q.z.e || q.z.s) || mn(q.z.s) + 60; }).concat([a0 * 60 + 60])) / 60);
        if (x0) x0 += NW;
        OFF[d] = x0; SPAN[d] = [a0, a1]; x0 += (a1 - a0) * PH;
      });
      var vd = days.filter(function (d) { return d in OFF; }), GW = x0 || PH, multi = on.length > 1;
      var MIDX = {}; vd.forEach(function (d, i) { if (!i) { MIDX[d] = 0; return; } var p = vd[i - 1], sp = SPAN[p]; MIDX[d] = sp[1] > 24 ? OFF[p] + (24 - sp[0]) * PH : OFF[d]; });
      if (vd.indexOf(SD) < 0) SD = vd[0] || SD;
      var px = function (q, t) { return OFF[q.z.d] + Math.round((mn(t) - SPAN[q.z.d][0] * 60) / 60 * PH); };
      var dayTag = function (d) { return dnL(d, 1) + ' ' + dnD(d).n; };
      var dayCal = function (d) { return '<small>' + esc(dnL(d, 1)) + '</small><b>' + esc(String(dnD(d).n)) + '</b><i aria-hidden="true">\u25BE</i>'; };
      var ruler = vd.map(function (d) {
        var h = '', sp = SPAN[d];
        var nx = vd[vd.indexOf(d) + 1];
        var ex = '';
        for (var hx = sp[0]; hx < sp[1]; hx++) { var lx = OFF[d] + (hx - sp[0]) * PH; if (nx && lx === MIDX[nx]) continue; if (vd.indexOf(d) > 0 && lx === MIDX[d]) { ex = ' \u00b7 ' + hl12(hx); continue; } h += '<span style="left:' + lx + 'px">' + hl12(hx) + '</span>'; }
        if (vd.indexOf(d) > 0) h += '<span class="pkpl-sgmd" style="left:' + MIDX[d] + 'px">' + esc(dnL(d, 1) + ' ' + dnD(d).n + ex) + '</span>';
        return h;
      }).join('');
      var nights = vd.filter(function (d, i) { return i > 0; }).map(function (d) { return '<i class="pkpl-sgmn" style="left:' + MIDX[d] + 'px" aria-hidden="true"></i>'; }).join('');
      sgb.innerHTML = '<div class="pkpl-gsbd" role="tablist" aria-label="Day">' + vd.map(function (d) { return '<button type="button" role="tab" class="pkpl-gsbj' + (d === SD ? ' on' : '') + '" data-gd="' + d + '" aria-selected="' + (d === SD) + '" aria-label="' + esc(dnL(d) + ' ' + dnD(d).m + ' ' + dnD(d).n) + '"><small>' + esc(dnL(d, 1)) + '</small><b>' + esc(String(dnD(d).n)) + '</b></button>'; }).join('') + '</div>' +
        '<div class="pkpl-sgrw" style="--sw:' + SW + 'px"><b class="pkpl-sgd" role="button" tabindex="0" aria-haspopup="true" aria-label="Jump to a day">' + dayCal(SD) + '</b>' +
        '<div class="pkpl-sgdm" hidden>' + vd.map(function (d) { return '<button type="button" data-gd="' + d + '"><small>' + esc(dnL(d, 1)) + '</small><b>' + esc(String(dnD(d).n)) + '</b></button>'; }).join('') + '</div>' +
        '<div class="pkpl-sgr" aria-hidden="true"><div class="pkpl-sgri" style="width:' + GW + 'px">' + ruler + '</div></div></div>';
      sch.innerHTML = '<div class="pkpl-sgg" style="--sw:' + SW + 'px;--ph:' + PH + 'px"><div class="pkpl-sgi" style="width:' + (SW + GW) + 'px">' + hh.map(function (k) {
        var rs = R2.filter(function (q) { return q.h === k && q.z.d in OFF; }).sort(function (a, b) { return a.z.d === b.z.d ? mn(a.z.s) - mn(b.z.s) : a.z.d < b.z.d ? -1 : 1; });
        return '<div class="pkpl-sgw' + (rs.length ? '' : ' off') + '"><span class="pkpl-sgs"><i class="pkpl-sge" style="--em:url(i/embl/' + k + '-line.svg)" aria-hidden="true"></i><b>' + esc(D.hoods[k].n) + '</b></span><div class="pkpl-sgl" style="width:' + GW + 'px">' + nights + rs.map(function (q) {
          var A = (D.artists || {})[q.z.a] || {}, nm = A.n || q.z.a, x = px(q, q.z.s), w = Math.max(64, (q.z.e ? px(q, q.z.e) : x + PH) - x - 4), pc = cards.filter(function (y) { return y.dataset.an === nm; })[0], pim = pc && pc.querySelector('img'), ph = (pim && (pim.getAttribute('src') || pim.getAttribute('data-lzs'))) || A.i || PH27[q.z.a] || '', pp = (pim && pim.style.objectPosition) || '';   /* Dec 20 00:08 (Zale via ds-790/791): every set shows the act's lineup photo and crop point, replacing the Dec 16 text-only lock */   /* Dec 16 16:00 LOCKED (Zale): Schedule cards are text only, the star top right; photos were unreadable */
          return '<div class="pkpl-sgc' + (String(q.z.id) === SHL ? ' hl' : '') + (w < 100 ? ' sm' : '') + (ph ? ' ph' : '') + (multi ? ' lc' : '') + '" data-sid="' + esc(q.z.id) + '" data-d="' + esc(q.z.d) + '" style="left:' + x + 'px;width:' + w + 'px;--lc:' + (LUC[q.z.l] || '#D9B53A') + '">' + (ph ? '<img class="pkpl-sgp" src="' + esc(ph) + '" alt="" loading="lazy" decoding="async"' + (pp ? ' style="object-position:' + esc(pp) + '"' : '') + '>' : '') + '<span class="pkpl-sgnm">' + (A.i ? '<img class="pkpl-sgf" src="' + esc(A.i) + '" alt="" loading="lazy" decoding="async">' : '') + '<button type="button" class="pkpl-gsa' + (nm.length > 26 ? ' xl' : nm.length > 16 ? ' lg' : '') + '" data-l27p="' + esc(q.z.a) + '">' + esc(nm) + '</button></span><span class="pkpl-sgt">' + esc(rng(q.z.s, q.z.e)) + '</span>' + starB(D, q, nm) + '</div>';
        }).join('') + '</div></div>';
      }).join('') + '</div></div>' + (R2.length ? '' : '<p class="lu27n">Nothing on these lineups.</p>');
      var gg = sch.querySelector('.pkpl-sgg'), ri = sgb.querySelector('.pkpl-sgri'), dl = sgb.querySelector('.pkpl-sgd'), sgbL = sgb;   /* the player draws into its own bar: keep it */
      /* Dec 19 21:06 (Zale, ds-730/731/732): the time row lines up with the grid wherever the row lives (page bar, console, player): its left
         edge is set from the grid's own left edge at run time, so the day corner sits exactly over the stage column and every hour label
         sits on its column line. Then the set that is playing gets a gold outline and 'playing'. */
      var rw = sgb.querySelector('.pkpl-sgrw');
      var align = function () { if (!gg || !rw || !gg.isConnected) return; rw.style.marginLeft = '0px'; rw.style.width = '';
        var g = gg.getBoundingClientRect(), r = rw.getBoundingClientRect(); if (!g.width) return; rw.style.marginLeft = Math.round(g.left - r.left) + 'px'; rw.style.width = Math.round(g.width) + 'px'; };
      align(); requestAnimationFrame(align); setTimeout(align, 400);
      if (!sgb._pkAl) { sgb._pkAl = 1; window.addEventListener('resize', function () { if (sgb._pkA) sgb._pkA(); }, { passive: true }); }
      sgb._pkA = align;
      var dm = sgb.querySelector('.pkpl-sgdm');
      if (dl && dm) { var dmo = function (o) { dm.hidden = !o; dl.setAttribute('aria-expanded', o ? 'true' : 'false'); };
        dl.addEventListener('click', function (e) { e.stopPropagation(); dmo(dm.hidden); });
        dl.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dmo(dm.hidden); } });
        dm.addEventListener('click', function (e) { var b = e.target.closest('button[data-gd]'); if (!b) return; e.stopPropagation(); dmo(false); if (sgb._pkGo) sgb._pkGo(b.dataset.gd); });
        document.addEventListener('click', function () { if (!dm.hidden) dmo(false); }); }
      var nowIds = function () { try { var n = window.__pkNow && window.__pkNow(); if (!n || !n.open || !n.q) return []; var q = n.q;
        var st = q.sets && q.sets.length ? q.sets : (window.__lu27Sets && q.a ? window.__lu27Sets(q.a) : []); return st.map(function (z) { return String(z.id); }); } catch (x) { return []; } };
      var markNow = function (ids) { if (!sch.isConnected) return; [].forEach.call(sch.querySelectorAll('.pkpl-sgc'), function (c) { var o = ids.indexOf(c.dataset.sid) >= 0, t = c.querySelector('.pkpl-sgt'), i = t && t.querySelector('.pkpl-sgnw');
        c.classList.toggle('now', o); if (o && t && !i) t.insertAdjacentHTML('beforeend', '<i class="pkpl-sgnw"> <span class="pkpl-eq" aria-hidden="true"><i></i><i></i><i></i></span>playing</i>'); if (!o && i) i.remove(); }); };
      markNow(nowIds());
      if (!sch._pkNw) { sch._pkNw = 1; window.addEventListener('pk-vo-now', function () { markNow(nowIds()); }); window.addEventListener('pk-vo-close', function () { markNow([]); }); }
      var dayAt = function (sx) { var cur = vd[0]; vd.forEach(function (d) { if (MIDX[d] <= sx + 1) cur = d; }); return cur; };
      var mark = function () {
        var d = dayAt(gg.scrollLeft + 24);
        if (d === SD && dl.textContent) return;
        SD = d; dl.innerHTML = dayCal(d);
        [].forEach.call(sgbL.querySelectorAll('.pkpl-gsbj'), function (b) { var o = b.dataset.gd === d; b.classList.toggle('on', o); b.setAttribute('aria-selected', o ? 'true' : 'false'); });
      };
      /* Dec 19 (ds-708/709): the bar's right side on Schedule says where you are in the weekend: 'Thursday evening' */
      var when = function () { if (!gg) return; var x = gg.scrollLeft + 24, d = dayAt(x), sp = SPAN[d]; if (!sp) return; var hr = sp[0] + Math.max(0, x - OFF[d]) / PH, h = hr % 24;
        var part = hr >= 24 ? 'late night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night', w = dnL(d) + ' ' + part;
        if (lu.dataset.when !== w) { lu.dataset.when = w; try { lu.dispatchEvent(new Event('lx-when')); } catch (x2) {} } };
      if (gg && ri) gg.addEventListener('scroll', function () { ri.style.transform = 'translateX(' + (-gg.scrollLeft) + 'px)'; mark(); when(); }, { passive: true });
      setTimeout(when, 0);
      /* tapping a day slides there; the strip's own listeners (page and player) see the scroll, not a redraw */
      sgb._pkGo = function (d) { if (gg && d in OFF) gg.scrollTo({ left: Math.max(0, OFF[d]), behavior: 'smooth' }); };
      var hc = sch.querySelector('.pkpl-sgc.hl');
      if (gg) gg.scrollLeft = hc ? Math.max(0, hc.offsetLeft - 40) : Math.max(0, (OFF[SD] || 0) - (OFF[SD] ? 8 : 0));
      if (gg && dl) { SD = ''; mark(); }
      try { var r0 = lu.getRootNode(); if (window.__pkStar && r0 && r0.querySelectorAll) [].forEach.call(sch.querySelectorAll('[data-pkstar]'), function (b) { var o = window.__pkStar.has('set', b.getAttribute('data-id')); b.setAttribute('aria-pressed', o ? 'true' : 'false'); }); } catch (x) {}
    }
    function setView(v) {
      V = v; vw.querySelectorAll('button').forEach(function (b) { var o = b.dataset.v === v; b.classList.toggle('on', o); b.setAttribute('aria-selected', o ? 'true' : 'false'); });
      lu.classList.toggle('sch', v === 'sch'); q27.hidden = v === 'sch'; sch.hidden = v !== 'sch'; sgb.hidden = v !== 'sch';
      lu.classList.toggle('v-sch', v === 'sch');
      if (v === 'sch') { if (dd) dd.hidden = true; drawSch(); }
      else { var on1 = chips.filter(function (c) { return c.classList.contains('on') && c.dataset.lu && !c.classList.contains('sx'); }), f = on1.length === 1 ? on1[0] : on1.length > 1 ? null : chips[0];   /* Dec 14: Everything carries over between the views */ chips.forEach(function (c) { var i = c.querySelector('i'); c.hidden = c.classList.contains('sx'); c.classList.toggle('on', c === f); c.setAttribute('aria-selected', c === f ? 'true' : 'false'); c.removeAttribute('aria-pressed'); if (i) i.textContent = cards.filter(function (x) { return x.dataset.lu === c.dataset.lu; }).length; }); apply(); }
    }
    // Dec 15 00:07 (Zale: the player's Schedule showed the Farm list, "not the right schedule"): the player draws THIS page's grid, the same
    // day strip, hour ruler and places with their icons down the left, through one call. __lu27Grid(host, {act, go(name, el)}) draws into a
    // light-DOM host; the CSS is copied once from this page's own sheet (every pkpl-sg*/pkpl-gsb* rule, rescoped under .pk-vo-lug), so the
    // two never drift. The playing act's set is lit and scrolled to; a tap calls go with the act's name.
    if (lu.classList.contains('ss-lu27') && sch && sgb) window.__lu27Grid = function (host, o) {
      o = o || {};
      try { if (!document.getElementById('pk-lug-css')) {
        var r0 = lu.getRootNode(), shs = [].slice.call((r0 && r0.styleSheets) || []).concat([].slice.call((r0 && r0.adoptedStyleSheets) || [])), out = [];
        var resc = function (sel) { return sel.split(',').filter(function (s) { return /pkpl-(sg|gsb)/.test(s); }).map(function (s) { return '.pk-vo-lug ' + s.replace(/\.ss-lu27(\.sb)?\s+/g, '').replace(/^\s*\.sgb\s+/, '').trim(); }).join(','); };
        var walk = function (rules, acc) { [].forEach.call(rules, function (r) { if (r.selectorText) { var s = resc(r.selectorText); if (s) acc.push(s + '{' + r.style.cssText + '}'); } else if (r.media && r.cssRules) { var a2 = []; walk(r.cssRules, a2); if (a2.length) acc.push('@media ' + r.media.mediaText + '{' + a2.join('') + '}'); } }); };
        shs.forEach(function (sh) { try { walk(sh.cssRules, out); } catch (x) {} });
        var st = document.createElement('style'); st.id = 'pk-lug-css';
        st.textContent = out.join('\n') + '\n.pk-vo-lug>.sgb{position:sticky;top:0;z-index:9;background:#1F1B1C}.pk-vo-lug{display:block;width:100%;color:#F2EDE3}.pk-vo-lug .pkpl-gsbd{display:grid!important;grid-template-columns:repeat(4,1fr);gap:0;padding:0 16px!important}.pk-vo-lug .pkpl-sgc{cursor:pointer}';
        document.head.appendChild(st);
      } } catch (x) {}
      var D = D27(), nm0 = o.act || '';
      if (D && nm0) rows27().some(function (q) { var A = (D.artists || {})[q.z.a] || {}; if ((A.n || q.z.a) === nm0) { SD = q.z.d; SHL = String(q.z.id); return true; } return false; });
      // Dec 15 08:13 (Zale: no redraws): the same picked lineup keeps its grid; only the gold ring moves to the act now playing, and the
      // grid slides to it if it is off screen. The whole grid (137 tiles, their photos) is drawn once per lineup choice.
      var gsig = JSON.stringify(window.__lu27Sentence ? window.__lu27Sentence() : '') + '|' + swOn().join(',');
      var ex = host.querySelector('.pk-vo-lug');
      if (ex && ex._sig === gsig) {
        [].forEach.call(ex.querySelectorAll('.pkpl-sgc.hl'), function (x) { x.classList.remove('hl'); });
        var hc = SHL && ex.querySelector('.pkpl-sgc[data-sid="' + SHL + '"]');
        if (hc) { hc.classList.add('hl'); var sc = hc.closest('.pkpl-sgg') || hc.parentNode; while (sc && sc !== ex && sc.scrollWidth <= sc.clientWidth + 2) sc = sc.parentNode;
          if (sc && sc !== ex) { var cr = hc.getBoundingClientRect(), gr0 = sc.getBoundingClientRect(); if (cr.left < gr0.left + 60 || cr.right > gr0.right) sc.scrollTo({ left: sc.scrollLeft + cr.left - gr0.left - 80, behavior: 'smooth' }); } }
        return;
      }
      host.textContent = '';
      var w = document.createElement('div'), bar = document.createElement('div'), gr = document.createElement('div');
      w.className = 'pk-vo-lug'; w._sig = gsig; bar.className = 'sgb'; w.appendChild(bar); w.appendChild(gr); host.appendChild(w);
      var s0 = sch, b0 = sgb; sch = gr; sgb = bar;
      try { drawSch(); } finally { sch = s0; sgb = b0; }
      bar.addEventListener('click', function (e) { var b = e.target.closest('[data-gd]'); if (!b) return; if (bar._pkGo) bar._pkGo(b.dataset.gd); });
      gr.addEventListener('click', function (e) { if (e.target.closest('.pkpl-star')) return; var c = e.target.closest('.pkpl-sgc'), b = c && c.querySelector('[data-l27p]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (schedOpen(b)) return; if (o.go) o.go(b.textContent, b); });
    };
    // Dec 20 01:07 (Zale via ds-806): a set tapped on the schedule opens the whole lineup as the playlist, in schedule order, at that act
    // ("N of 85 · The 2027 Lineup"); next and back walk the schedule from there. One entry per act, at its first set.
    function schedOpen(b) {
      if (!window.__pkRadio || !b) return false;
      var D = D27(); if (!D) return false;
      var A0 = (D.artists || {})[b.dataset.l27p], nm0 = A0 && A0.n; if (!nm0) return false;
      var rs = rows27().slice().sort(function (p, q) { return (p.z.s || '').localeCompare(q.z.s || '') || String(p.z.st).localeCompare(String(q.z.st)); });
      var c0 = cards.filter(function (x) { return x.dataset.an === nm0; })[0], mus = !!(c0 && c0.dataset.lu === 'music');   /* music sets walk the music lineup (85); a DJ or other set walks everything */
      var seen = {}, L = [], i0 = -1;
      rs.forEach(function (q) { var A = (D.artists || {})[q.z.a] || {}, nm = A.n; if (!nm || seen[nm]) return; var cd = cards.filter(function (x) { return x.dataset.an === nm; })[0]; if (!cd || (mus && cd.dataset.lu !== 'music')) return; seen[nm] = 1;
        var o = luIt(cd); o.vn = 'The 2027 Lineup'; if (nm === nm0) i0 = L.length; L.push(o); });
      if (i0 < 0) return false;
      if (mus) cards.forEach(function (x) { if (x.dataset.lu === 'music' && x.dataset.an && !seen[x.dataset.an]) { seen[x.dataset.an] = 1; var o = luIt(x); o.vn = 'The 2027 Lineup'; L.push(o); } });   /* acts not yet on the schedule close the playlist, so it is the whole lineup */
      L.forEach(function (o) { o.tot = L.length; });
      window.__pkRadio(L, 'The 2027 Lineup', true, null, { key: 'lu27', show: 'The 2027 Lineup', y: '2027', episodes: L.length, seasons: 1, line: '', h: '', r: '', icon: '', cover: '', chan: false, link: null, openLiner: true, flt: '', order: 'schedule' }, i0);
      return true;
    }
    window.__lu27SchedOpen = function (an) { var D = D27(); if (!D) return false; var k = Object.keys(D.artists || {}).filter(function (k) { return D.artists[k].n === an; })[0]; return k ? schedOpen({ dataset: { l27p: k } }) : false; };
    if (vw && sch && sgb) {
      vw.addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (b && b.dataset.v !== V) setView(b.dataset.v); });
      sgb.addEventListener('click', function (e) { var b = e.target.closest('[data-gd]'); if (!b) return; if (sgb._pkGo) sgb._pkGo(b.dataset.gd); });
      // Dec 15 (Zale: "I can only click on the name, not anywhere on the tile"): the whole tile opens the act; only the star does its own thing
      sch.addEventListener('click', function (e) { if (e.target.closest('.pkpl-star')) return; var b = e.target.closest('[data-l27p]'), tl = !b && e.target.closest('.pkpl-sgc'); if (tl) b = tl.querySelector('[data-l27p]'); if (!b) return; e.preventDefault(); e.stopPropagation();
        // Dec 13 (Zale): a set on the schedule is an act like a card: with a promo video it opens the lineup player there; else the pop-up
        if (schedOpen(b)) return;
        var D = D27(), A = D && (D.artists || {})[b.dataset.l27p], nm = A && A.n, cd = nm && cards.filter(function (x) { return x.dataset.an === nm; })[0];
        if (cd && window.__pkRadio) { var wasH = cd.hidden; cd.hidden = false; cd.click(); cd.hidden = wasH; return; }
        // Dec 14 12:40 (Zale): a schedule row opens the act exactly as the Lineup list does; no video = its photo full screen and the same
        // liner notes (the place view's still, 0731), whatever plays keeps playing
        var z = (D.sets || []).filter(function (x) { return String(x.id) === String((b.closest('[data-sid]') || {}).dataset && b.closest('[data-sid]').dataset.sid); })[0];
        var st0 = z && ((D.stages || []).filter(function (x) { return x.id === z.st; })[0] || {});
        var so = nm && { n: nm, i: (A.i || PH27[b.dataset.l27p] || ''), ak: b.dataset.l27p,
          kick: [z ? dnL(z.d, 1) + ' ' + t12((z.s || '').split(' ')[1]) : '', st0 && D.hoods && D.hoods[st0.h] ? D.hoods[st0.h].n : ''].filter(Boolean).join(' \u00b7 '),
          jump: function (day, start, stage) { if (window.__lu27Jump) window.__lu27Jump(day, start, stage); } };
        if (so && window.__pkActStill) { window.__pkActStill(so); return; }
        // Dec 15: the still lives in the player's code, which loads on first use; load it rather than fall back to the old pop-up
        if (so && window.__pkPagesLoad) { window.__pkPagesLoad('player', function () { if (window.__pkActStill) window.__pkActStill(so); else pop27(b.dataset.l27p); }); return; }
        pop27(b.dataset.l27p); });
    }
    chips.forEach(function (c) { c.addEventListener('click', function () {
      if (V === 'sch') { c.classList.toggle('on'); if (!swOn().length) c.classList.add('on'); drawSch(); return; }   // schedule: switches, more than one can be on
      chips.forEach(function (o) { o.classList.toggle('on', o === c); o.setAttribute('aria-selected', o === c ? 'true' : 'false'); }); apply(); }); });
    // Dec 13 (Zale, lineup player spec): ONE sentence bar replaces the Lineup/Schedule tabs, the lineup chips, the style box and the day tabs.
    // "I want to explore [Music] in [every style]" + a toggle that names the view (person = Lineup, clock = Schedule). In Schedule the day takes
    // the style's place: "I want to see [Music] on [Friday]". The old controls stay in the page, hidden, and do the work underneath.
    if (lu.classList.contains('ss-lu27') && vw && sch && sgb) (function () {
      var bar = lu.querySelector('.ss-bar'), SB = document.createElement('div'); SB.className = 'lu27sb'; bar.insertBefore(SB, bar.firstChild); lu.classList.add('sb');
      var IP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/></svg>', IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="schedule" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="12" cy="12" r="8.7"/><path d="M12 7v5.3l3.6 2"/></g></svg>';
      var menu = null;
      function onC() { return chips.filter(function (c) { return c.classList.contains('on') && !c.hidden; }); }
      function cName(c) { return (c.firstChild && c.firstChild.textContent || c.textContent).trim(); }
      function luL() { var o = onC(); if (!o.length) return 'Music'; return o.length > 2 ? o.length + ' lineups' : o.map(cName).join(' + '); }
      function dayL() { var b = sgb.querySelector('.pkpl-gsbj.on'); return b ? dnL(b.dataset.gd) : ''; }
      function pick(k, t) { return '<button type="button" class="lu27pk" data-pk="' + k + '" aria-haspopup="listbox">' + esc(t) + '<i aria-hidden="true">▾</i></button>'; }
      function paint() {
        var sc = V === 'sch', oc = onC(), one = oc.length === 1 ? oc[0] : null, mus = !!one && one.dataset.lu === 'music';
        // Dec 14 12:40 (Zale, journey spec "One lineup selector everywhere"): the bar stays Lineup | Schedule; under it ONE pinned row: the yellow
        // lineup chip (opens on "Music ▾"; its label always shows the state; ✕ returns to Music), then "All styles ▾" only when the picked
        // lineup has styles. On Schedule the days keep their own row under it. Replaces the Dec 13 sentence bar.
        var cr = '<div class="lu27cr"><button type="button" class="lu27ch" data-pk="lu" aria-haspopup="listbox" aria-label="Lineup: ' + esc(one ? cName(one) : 'Everything') + '. Choose a lineup">' + esc(one ? cName(one) : 'Everything') + '<i aria-hidden="true">▾</i></button>' +
          (mus ? '' : '<button type="button" class="lu27cx" data-cx="1" aria-label="Back to Music">✕</button>') +
          (mus && sel ? '<span class="lu27in" aria-hidden="true">in</span><button type="button" class="lu27ch st" data-pk="st" aria-haspopup="listbox" aria-label="Style: ' + esc(sel.value || 'all styles') + '. Choose a style">' + esc(sel.value || 'All styles') + '<i aria-hidden="true">▾</i></button>' : '') + '</div>';
        // Dec 13 20:24-20:46 (Zale, one bar): on a phone the bar pins flush to the top and carries the bat and "The 2027 Lineup"
        SB.innerHTML = '<button type="button" class="lu27bk" data-bk="1" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg></button>' +
          '<img class="lu27bat" src="logo27-bat-h.webp" alt="Pickathon 2027"><div class="lu27mid"><span class="lu27k">The 2027 Lineup</span></div>' +
          '<div class="lu27tg" role="tablist" aria-label="View"><button type="button" role="tab" data-tv="lu" class="' + (sc ? '' : 'on') + '" aria-selected="' + !sc + '">' + IP + '<span>Lineup</span></button>' +
          '<button type="button" role="tab" data-tv="sch" class="' + (sc ? 'on' : '') + '" aria-selected="' + sc + '">' + IC + '<span>Schedule</span></button></div>' + cr;
      }
      // one pick (or Everything) on both views; Schedule no longer switches several lineups on one by one
      function pickLu(c) {
        if (V === 'sch') { chips.forEach(function (o) { o.classList.toggle('on', !c ? !o.hidden : o === c); o.setAttribute('aria-pressed', o.classList.contains('on') ? 'true' : 'false'); }); drawSch(); return; }
        chips.forEach(function (o) { o.classList.toggle('on', o === c); o.setAttribute('aria-selected', o === c ? 'true' : 'false'); }); apply();
      }
      function close() { if (menu) { menu.remove(); menu = null; } }
      function open(k, at) {
        close(); var opts = [];
        if (k === 'lu') {
          var oc1 = onC();
          opts.push({ t: 'Everything', on: oc1.length !== 1, go: function () { pickLu(null); } });
          chips.filter(function (c) { return !c.hidden && !c.classList.contains('sx'); }).forEach(function (c) { opts.push({ t: cName(c), on: oc1.length === 1 && oc1[0] === c, go: function () { pickLu(c); } }); });
        }
        if (k === 'st' && sel) {   // Dec 13 (Zale: there are more styles than that): every style at once, most acts first, with the count
          var mus = cards.filter(function (x) { return x.dataset.lu === 'music'; }), cnt = function (g) { return mus.filter(function (x) { return (x.dataset.g || '').split('|').indexOf(g) >= 0; }).length; };
          opts.push({ t: 'All styles', n: mus.length, on: !sel.value, go: function () { sel.value = ''; sel.dispatchEvent(new Event('change')); } });
          [].filter.call(sel.options, function (o) { return o.value; }).map(function (o) { return { o: o, n: cnt(o.value) }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; }).forEach(function (x) {
            opts.push({ t: x.o.textContent, n: x.n, on: sel.value === x.o.value, go: function () { sel.value = x.o.value; sel.dispatchEvent(new Event('change')); } }); });
        }
        if (k === 'day') [].forEach.call(sgb.querySelectorAll('.pkpl-gsbj'), function (b) { opts.push({ t: dnL(b.dataset.gd), on: b.classList.contains('on'), go: function () { b.click(); } }); });
        menu = document.createElement('div'); menu.className = 'lu27mn'; menu.setAttribute('role', 'listbox');
        menu.innerHTML = opts.map(function (o, i) { return '<button type="button" role="option" data-i="' + i + '" class="' + (o.on ? 'on' : '') + '" aria-selected="' + o.on + '">' + esc(o.t) + (o.n ? '<i>' + o.n + '</i>' : '') + '</button>'; }).join('');
        menu.classList.toggle('two', opts.length > 8);
        menu.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; opts[+b.dataset.i].go(); paint(); close(); });
        SB.appendChild(menu); var r = at.getBoundingClientRect(), r0 = SB.getBoundingClientRect(); menu.style.left = Math.max(0, r.left - r0.left) + 'px'; menu.style.top = (r.bottom - r0.top + 6) + 'px';
      }
      SB.addEventListener('click', function (e) {
        if (e.target.closest('[data-bk]')) { var fb = document.querySelector('.pk-fpbk'); if (fb) fb.click(); else history.back(); return; }   /* the bar's own back arrow = the page's */
        var t = e.target.closest('[data-tv]'); if (t) { close(); if (t.dataset.tv !== V) setView(t.dataset.tv); paint(); return; }
        if (e.target.closest('[data-cx]')) { close(); pickLu(chips.filter(function (c) { return c.dataset.lu === 'music'; })[0] || chips[0]); paint(); return; }
        var p = e.target.closest('[data-pk]'); if (p) { if (menu && menu.dataset.k === p.dataset.pk) { close(); return; } open(p.dataset.pk, p); if (menu) menu.dataset.k = p.dataset.pk; }
      });
      lu.getRootNode().addEventListener('click', function (e) { if (menu && !SB.contains(e.target)) close(); });
      document.addEventListener('click', function (e) { if (menu && !(e.composedPath && e.composedPath().indexOf(SB) >= 0)) close(); }, true);
      var HOLD = 0; window.addEventListener('scroll', function () { if (Date.now() < HOLD) return; close(); }, { passive: true, capture: true });   /* the list never rides along over the cards */
      sgb.addEventListener('click', function () { setTimeout(paint, 0); });
      // "When and where" in the liner notes: open the schedule on that day with the set lit
      // Dec 13 (Zale 20:46-20:47): the player's picker bar under the video is this same sentence; it reads the picks here, and a tap on a
      // pick (or on Lineup / Schedule) docks the video and opens this bar's own menu or view
      // Dec 13 22:44 (Zale: two bats): the bar's bat and "The 2027 Lineup" show only once the bar is pinned at the top and the opening's
      // lockup has scrolled away
      window.addEventListener('hashchange', function () { document.documentElement.classList.remove('pk-lu27pin'); });
      try {
        var hv = lu.parentNode && (lu.parentNode.querySelector('.o27v') || lu.parentNode.querySelector('.ss-op'));
        if (hv && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (x) { SB.classList.toggle('pin', !x.isIntersecting); document.documentElement.classList.toggle('pk-lu27pin', !x.isIntersecting && SB.isConnected); }); }, { threshold: 0 }).observe(hv);
      } catch (e) {}
      window.__lu27Sentence = function () { return { lu: luL(), st: (sel && sel.value) || 'All styles', v: V }; };
      window.__lu27Pick = function (k) {
        if (k === 'sch' || k === 'lu') { if (k === 'sch' || V === 'sch') { setView(k); paint(); } }
        if (k === 'sch') return;
        var b = SB.querySelector('[data-pk="' + (k === 'lu' ? 'lu' : 'st') + '"]') || SB.querySelector('[data-pk]');
        /* Dec 18 (design_studio-492 item 3): the player docking and the scroll below fire scroll events that closed the menu the moment it opened.
           Hold the scroll-close for a moment, let the dock settle, then open under the button where it really is. */
        if (b) { HOLD = Date.now() + 1400; b.scrollIntoView({ block: 'nearest' }); setTimeout(function () { HOLD = Date.now() + 900; open(b.dataset.pk, b); if (menu) menu.dataset.k = b.dataset.pk; }, 220); }
      };
      window.__lu27Jump = function (day, start, stage) {
        var D = D27(); if (!D) return false;
        if (V !== 'sch') setView('sch');
        var R = rows27(), hit = R.filter(function (q) { return dnL(q.z.d, 1) === day && (q.z.s || '').indexOf(start) >= 0 && (!stage || (((D.stages || []).filter(function (x) { return x.id === q.z.st; })[0] || {}).n || '').toLowerCase() === String(stage).toLowerCase()); })[0];
        if (!hit) hit = R.filter(function (q) { return dnL(q.z.d, 1) === day; })[0];
        if (hit) { SD = hit.z.d; SHL = String(hit.z.id); }
        drawSch(); paint(); try { lu.scrollIntoView({ block: 'start' }); } catch (x) {}
        return true;
      };
      paint();
    })();
    // The artist pop-up (spec item 7, first cut: no liner-note story yet). Desktop: a side panel; phone: a sheet. On the grid it only opens;
    // the player keeps what it was playing. A place or a day and time in it jumps to that spot on this schedule, never the Farm map.
    var pp = null;
    function pop27(a) {
      var D = D27(); if (!D) return; var A = (D.artists || {})[a] || {}, R = rows27().filter(function (q) { return q.z.a === a; }).sort(function (x, y) { return (x.z.d < y.z.d ? -1 : x.z.d > y.z.d ? 1 : 0) || mn(x.z.s) - mn(y.z.s); });
      var L = ((D.lineups || []).filter(function (x) { return x.id === (A.l || (R[0] && R[0].z.l)); })[0] || {}).n || '', nm = A.n || a, bf = A.bf; if (typeof bf === 'string') { try { bf = JSON.parse(bf.replace(/'/g, '"')); } catch (x) { bf = [bf]; } } bf = (bf && bf.length ? bf : (A.b ? [A.b] : [])).slice(0, 3);
      var v = (A.v || [])[0];
      if (!pp) { pp = document.createElement('div'); pp.className = 'lu27pp'; pp.setAttribute('role', 'dialog'); pp.setAttribute('aria-modal', 'false'); lu.appendChild(pp);
        pp.addEventListener('click', function (e) {
          if (e.target === pp || e.target.closest('[data-ppx]')) { pp.classList.remove('on'); return; }
          var j = e.target.closest('[data-pjump]'); if (j) { var f = j.dataset.pjump.split('|'); pp.classList.remove('on'); SD = f[0]; SHL = f[1]; var z = rows27().filter(function (q) { return String(q.z.id) === f[1]; })[0]; if (z && swOn().indexOf(z.z.l) < 0) { chips.forEach(function (c) { if (c.dataset.sl === z.z.l) c.classList.add('on'); }); } if (V !== 'sch') setView('sch'); else drawSch(); try { var c9 = sch.querySelector('.pkpl-sgc.hl'); if (c9) c9.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (x) {} return; }
        });
        lu.getRootNode().addEventListener('keydown', function (e) { if (e.key === 'Escape' && pp.classList.contains('on')) pp.classList.remove('on'); });
      }
      pp.setAttribute('aria-label', nm);
      pp.innerHTML = '<div class="lu27pb"><div class="lu27ph"><small>' + esc(L.toUpperCase()) + ' &middot; 2027</small><b>' + esc(nm) + '</b><button type="button" class="lu27px" data-ppx="1" aria-label="Close">&times;</button></div>' +
        (A.ol ? '<p class="lu27po">' + esc(A.ol) + '</p>' : '') +
        (A.sp ? '<a class="btn line lu27sp" href="https://open.spotify.com/artist/' + esc(A.sp) + '" target="_blank" rel="noopener">Listen on Spotify</a>' : '') +
        (R.length ? '<h3 class="lu27pk">When and where</h3><ol class="lu27pw">' + R.map(function (q) { var z = q.z, k = z.d + '|' + z.id; return '<li><button type="button" class="lu27pt" data-pjump="' + esc(k) + '">' + esc(dnL(z.d, 1) + ' ' + t12((z.s || '').split(' ')[1])) + '</button><img src="i/y27sv/' + q.h + '.svg" alt=""><span><button type="button" class="lu27pn" data-pjump="' + esc(k) + '">' + esc(D.hoods[q.h].n) + '</button><small>See the ' + esc(dnL(z.d)) + ' schedule there</small></span>' + starB(D, q, nm) + '</li>'; }).join('') + '</ol>' : '') +
        (bf.length ? '<div class="lu27pbio">' + bf.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' : '') +
        (v ? '<h3 class="lu27pk">Coming to Pickathon 2027</h3><a class="lu27pv" href="#" data-clip="https://www.youtube.com/watch?v=' + esc(v) + '"><img src="https://i.ytimg.com/vi/' + esc(v) + '/hqdefault.jpg" alt="" loading="lazy"><span class="ring"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg></span></a>' : '') + '</div>';
      try { if (window.__pkStar) [].forEach.call(pp.querySelectorAll('[data-pkstar]'), function (b) { b.setAttribute('aria-pressed', window.__pkStar.has('set', b.getAttribute('data-id')) ? 'true' : 'false'); }); } catch (x) {}
      pp.classList.add('on'); var px0 = pp.querySelector('.lu27px'); if (px0) px0.focus({ preventScroll: true });
    }

    // Dec 16 20:45 (Zale: build the LOCKED pinned bar and filter, spec year_page_fixes_dec16 "LOCKED 15:35" and "CHANGED 16:05"; mocks
    // lineup_bar_breathing_dec16_draft1 and music_two_styles_dec16_draft1). One bar for 2027 and past years. Row 1: year mark, the Lineup |
    // Schedule switch (2027 only), the round filter button with its count badge. Row 2: what is on, "N of M"; the progress line under it.
    // The old controls stay in the page, hidden, and do the work underneath (chips, the style select, the view tabs).
    (function () {
      var y27 = lu.classList.contains('ss-lu27'), yr = y27 ? '2027' : (lu.dataset.y || ''), bdg = op && op.querySelector('.ss-bdg');
      var IF = '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="filter" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 8h8M17 8h3.5M3.5 16H7M12.5 16h8"/><circle cx="14.2" cy="8" r="2.6"/><circle cx="9.8" cy="16" r="2.6"/></g></svg>', IP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/></svg>', IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="schedule" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="12" cy="12" r="8.7"/><path d="M12 7v5.3l3.6 2"/></g></svg>';
      var B = document.createElement('div'); B.className = 'lub' + (y27 ? ' y27' : '');
      B.innerHTML = '<div class="lub1"><span class="lub-y">' + (bdg ? '<img loading="lazy" src="' + bdg.getAttribute('src') + '" alt="">' : '') + '<b>' + yr + '</b></span>' +
        (y27 && vw ? '<div class="lub-sw" role="tablist" aria-label="View"><i class="lub-pl"></i><button type="button" role="tab" data-v="lu" aria-selected="true">' + IP + '<span>Lineup</span></button><button type="button" role="tab" data-v="sch" aria-selected="false">' + IC + '<span>Schedule</span></button></div>' : '') +
        '<button type="button" class="lub-f" aria-expanded="false" aria-label="Filter">' + IF + '<i class="lub-n"></i></button></div>' +
        '<div class="lub2"><div class="lub-tw"><small class="lub-k"></small><span class="lub-nm" hidden></span><span class="lub-tl"><button type="button" class="lub-t"></button><i class="lub-m"></i></span></div><span class="lub-c"></span></div><div class="lub-pr"><i></i></div>' +
        '<div class="lub-dd" hidden><p class="lub-h lub-hl"></p><div class="lub-g lub-l"></div><p class="lub-h lub-hs">Music styles &middot; pick any <button type="button" class="lub-clr">Clear</button></p><div class="lub-g lub-s"></div><button type="button" class="lub-go"></button></div>';
      lu.insertBefore(B, lu.firstChild); lu.classList.add('lubon');
      if (sgb) B.insertBefore(sgb, B.querySelector('.lub-dd'));   // Schedule's day line lives in the bar
      var dd = B.querySelector('.lub-dd'), fb = B.querySelector('.lub-f'), GL = B.querySelector('.lub-l'), GS = B.querySelector('.lub-s'), go = B.querySelector('.lub-go'), tx = B.querySelector('.lub-t'), cnt = B.querySelector('.lub-c'), pr = B.querySelector('.lub-pr i');
      var STY = sel ? Array.prototype.slice.call(sel.options).map(function (o) { return o.value; }).filter(Boolean) : [];
      var PL = '', PS = [];   // picks inside the open panel
      function curV() { return y27 && lu.classList.contains('sch') ? 'sch' : 'lu'; }
      function curL() { var c = chips.filter(function (c) { return c.classList.contains('on'); })[0]; return c ? c.dataset.lu : 'music'; }
      function curS() { return sel && sel.dataset.m ? sel.dataset.m.split('|') : []; }
      function nm(c) { return (c.firstChild && c.firstChild.textContent || c.textContent).trim(); }
      function luCards(L) { return cards.filter(function (x) { return !y27 || (x.dataset.lu || 'music') === L; }); }
      function nOf(L, S) { return luCards(L).filter(function (x) { return !S.length || S.some(function (g) { return (x.dataset.g || '').split('|').indexOf(g) >= 0; }); }).length; }
      function paint() {
        var v = curV(), L = curL(), S = curS(), on = chips.filter(function (c) { return c.classList.contains('on') && !c.hidden; });
        var ln = y27 ? (chips.filter(function (c) { return c.dataset.lu === L; }).map(nm)[0] || 'Music') : 'Music';
        if (v === 'sch') { tx.textContent = on.length === chips.filter(function (c) { return !c.hidden; }).length ? 'Everything' : (on.length > 2 ? on.length + ' lineups' : on.map(nm).join(', ')); }
        else tx.textContent = ln + ' \u00b7 ' + (L === 'music' && S.length ? (S.length > 2 ? S.length + ' styles' : S.map(function (g) { return g.split(/[ ,&]/)[0]; }).join(', ')) : 'All styles');
        var nb = v === 'sch' ? (on.length < chips.filter(function (c) { return !c.hidden; }).length ? on.length : 0) : 1 + (L === 'music' ? S.length : 0);
        var n = B.querySelector('.lub-n'); n.textContent = nb || ''; fb.classList.toggle('lit', !!nb);
        B.querySelectorAll('.lub-sw button').forEach(function (b) { var o = b.dataset.v === v; b.classList.toggle('on', o); b.setAttribute('aria-selected', o ? 'true' : 'false'); });
        var sw = B.querySelector('.lub-sw'); if (sw) sw.classList.toggle('r', v === 'sch');
        var vb = lu.querySelector('.ss-pg b'), vt = lu.querySelector('.ss-pg i');
        cnt.textContent = v === 'sch' ? '' : (vb ? vb.textContent : '1') + ' of ' + (vt ? vt.textContent : '');
        pr.style.width = v === 'sch' ? '0' : (fl ? fl.style.width : '0');
      }
      function panel() {
        var v = curV(), hs = B.querySelector('.lub-hs');
        B.querySelector('.lub-hl').textContent = v === 'sch' ? 'Lineups to show' : 'Pick a lineup';
        GL.innerHTML = y27 ? chips.filter(function (c) { return !c.hidden; }).map(function (c) { var o = v === 'sch' ? c.classList.contains('on') : c.dataset.lu === PL; return '<button type="button" class="lub-ch' + (o ? ' on' : '') + (v === 'sch' ? ' ck' : '') + '" data-l="' + c.dataset.lu + '"><span>' + nm(c) + '</span><i>' + luCards(c.dataset.lu).length + '</i></button>'; }).join('') : '<button type="button" class="lub-ch on" data-l="music"><span>Music</span><i>' + cards.length + '</i></button>';
        var showS = v !== 'sch' && PL === 'music' && STY.length; hs.hidden = GS.hidden = !showS;
        GS.innerHTML = showS ? '<button type="button" class="lub-ch' + (PS.length ? '' : ' on') + '" data-s=""><span>All styles</span><i>' + luCards('music').length + '</i></button>' + STY.map(function (g) { return '<button type="button" class="lub-ch' + (PS.indexOf(g) >= 0 ? ' on' : '') + '" data-s="' + g.replace(/"/g, '&quot;') + '"><span>' + g + '</span><i>' + nOf('music', [g]) + '</i></button>'; }).join('') : '';
        go.textContent = v === 'sch' ? 'Show the schedule' : 'Show ' + nOf(PL, PL === 'music' ? PS : []) + ' artists';
      }
      function open(o) { dd.hidden = !o; fb.setAttribute('aria-expanded', o ? 'true' : 'false'); B.classList.toggle('dd', o); lu.classList.toggle('lubdim', o); if (o) { PL = curL(); PS = curS(); panel(); } }
      fb.addEventListener('click', function () { open(dd.hidden); });
      tx.addEventListener('click', function () { open(true); });
      GL.addEventListener('click', function (e) { var b = e.target.closest('.lub-ch'); if (!b) return;
        if (curV() === 'sch') { var c = chips.filter(function (c) { return c.dataset.lu === b.dataset.l; })[0]; if (c) c.click(); panel(); paint(); return; }
        PL = b.dataset.l; if (PL !== 'music') PS = []; panel(); });
      GS.addEventListener('click', function (e) { var b = e.target.closest('.lub-ch'); if (!b) return; var g = b.dataset.s;
        if (!g) PS = []; else { var k = PS.indexOf(g); if (k >= 0) PS.splice(k, 1); else PS.push(g); } panel(); });
      B.querySelector('.lub-clr').addEventListener('click', function () { PS = []; panel(); });
      go.addEventListener('click', function () {
        if (curV() !== 'sch') { if (y27) chips.forEach(function (c) { var o = c.dataset.lu === PL; c.classList.toggle('on', o); c.setAttribute('aria-selected', o ? 'true' : 'false'); });
          if (sel) { sel.dataset.m = PL === 'music' ? PS.join('|') : ''; sel.value = ''; sel.dispatchEvent(new Event('change')); } else apply(); }
        open(false); paint(); var t = lu.getBoundingClientRect().top + scrollY - 140; if (scrollY > t) scrollTo({ top: t });
      });
      B.querySelectorAll('.lub-sw button').forEach(function (b) { b.addEventListener('click', function () { var t = vw && vw.querySelector('[data-v="' + b.dataset.v + '"]'); if (t) t.click(); setTimeout(paint, 0); }); });
      document.addEventListener('click', function (e) { if (!dd.hidden && (e.composedPath ? e.composedPath().indexOf(B) < 0 : !B.contains(e.target))) open(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dd.hidden) open(false); });
      var pg = lu.querySelector('.ss-pg'); if (pg && window.MutationObserver) new MutationObserver(function () { paint(); }).observe(pg, { subtree: true, childList: true, characterData: true, attributes: true });
      paint();
      /* Dec 19 (ds-728, Zale 20:44 console): Design Studio's console reads this page's bar through one API instead of reaching into it.
         window.__lxConsole: title() {kicker, title, more}, count() {text, i, n}, view() 'lu'|'sch', canSwitch(), setView(v), openFilter(),
         filterCount(), progress() 0-1, days() [{d, day, n, on}], goDay(d). Fires 'lx-console' on window whenever any of them change. */
      var REG = window.__lxReg = window.__lxReg || [];
      var me = { lu: lu, B: B, y27: y27, yr: yr };
      me.title = function () {
        var v = curV(), L = curL(), S = curS(), on = chips.filter(function (c) { return c.classList.contains('on') && !c.hidden; }), all = chips.filter(function (c) { return !c.hidden; });
        var sh = function (g) { return g.split(/[ ,&]/)[0]; }, ln = y27 ? (chips.filter(function (c) { return c.dataset.lu === L; }).map(nm)[0] || 'Music') : 'Music', t = '', more = '';
        if (v === 'sch') { if (!y27 || on.length === all.length) t = 'Everything'; else { t = on.length ? nm(on[0]) : 'Music'; if (on.length > 1) more = '+ ' + (on.length - 1) + ' more'; } }
        else if (L === 'music' && S.length) { t = S[0];   /* Dec 20 (ds-801 #2): the whole style name, never cut to its first word */ if (S.length > 1) more = '+ ' + (S.length - 1) + ' more'; }
        else t = L === 'music' ? 'All music' : ln;
        /* Dec 21 (R031/R039 note 9, ds-964): the title names the filter, in words, ending in lineup: "2027 music lineup",
           "2027 folk & songwriters lineup", "2024 music lineup"; the schedule is "2027 schedule" */
        var base = v === 'sch' ? '' : (t === 'All music' || t === 'Music' ? 'music' : String(t).toLowerCase()), name = (y27 ? '2027' : yr) + (v === 'sch' ? ' schedule' : ' ' + base + ' lineup');
        return { kicker: y27 ? (v === 'sch' ? '2027 Schedule' : '2027 Lineup') : 'Pickathon ' + yr, title: t, more: more, name: name };
      };
      me.count = function () {
        if (curV() === 'sch') { var w = lu.dataset.when || ''; return { text: w, i: 0, n: 0 }; }
        var vb = lu.querySelector('.ss-pg b'), vt = lu.querySelector('.ss-pg i'), i = +(vb ? vb.textContent : 1) || 1, n = +(vt ? vt.textContent : 0) || 0;
        return { text: i + ' of ' + n, i: i, n: n };
      };
      me.view = function () { return curV(); };
      me.canSwitch = function () { return !!(y27 && vw); };
      me.setView = function (v) { var t = vw && vw.querySelector('[data-v="' + v + '"]'); if (t) t.click(); setTimeout(paint, 0); };
      me.openFilter = function () { open(true); };
      me.filterCount = function () { return +(B.querySelector('.lub-n').textContent || 0) || 0; };
      me.progress = function () { return curV() === 'sch' ? 0 : (parseFloat(fl ? fl.style.width : 0) || 0) / 100; };
      me.days = function () { return Array.prototype.map.call(lu.querySelectorAll('.sgb .pkpl-gsbj'), function (b) { return { d: b.dataset.gd, day: (b.querySelector('small') || {}).textContent || '', n: (b.querySelector('b') || {}).textContent || '', on: b.classList.contains('on') }; }); };
      me.goDay = function (d) { var b = lu.querySelector('.sgb .pkpl-gsbj[data-gd="' + d + '"]'); if (b) b.click(); };
      if (REG.indexOf(me) < 0) REG.push(me);
      var fire = function () { try { window.dispatchEvent(new CustomEvent('lx-console', { detail: { key: y27 ? 'lu27' : 'lu' + yr } })); } catch (x) {} };
      /* Dec 19 (ds-709, Zale picked B): row 2 is a small gold kicker over a big title, '+ 2 more' smaller, and the count or the place in the weekend on the right */
      var kEl = B.querySelector('.lub-k'), mEl = B.querySelector('.lub-m');
      var paint0 = paint; paint = function () { paint0(); var T = me.title(); if (lu.getAttribute('data-lname') !== T.name) lu.setAttribute('data-lname', T.name); var nmEl = (kEl.closest('.lub2') || kEl.parentNode).querySelector('.lub-nm'); if (nmEl && nmEl.textContent !== T.name) nmEl.textContent = T.name; if (kEl.textContent !== T.kicker) kEl.textContent = T.kicker; if (tx.textContent !== T.title) tx.textContent = T.title; if (mEl.textContent !== T.more) mEl.textContent = T.more;
        var C = me.count(); if (cnt.textContent !== C.text) cnt.textContent = C.text; fire(); };
      paint();
      lu.addEventListener('lx-when', function () { paint(); });
      new MutationObserver(function () { fire(); }).observe(B, { subtree: true, attributes: true, attributeFilter: ['class', 'aria-selected'] });
      if (!window.__lxConsole) window.__lxConsole = (function () {
        var act = function () { var R = window.__lxReg.filter(function (m) { return m.lu.isConnected && m.lu.getClientRects().length; }); return R[R.length - 1] || null; };
        var call = function (k, dflt) { return function (a) { var m = act(); return m ? m[k](a) : dflt; }; };
        return { title: call('title', null), count: call('count', null), view: call('view', null), canSwitch: call('canSwitch', false), setView: call('setView'), openFilter: call('openFilter'),
          filterCount: call('filterCount', 0), progress: call('progress', 0), days: call('days', []), goDay: call('goDay'), key: function () { var m = act(); return m ? (m.y27 ? 'lu27' : 'lu' + m.yr) : ''; } };
      })();
      fire();
    })();
    document.addEventListener('scroll', prog, { passive: true, capture: true }); prog();
  });
  // Dec 19 (ds-723): the series liner notes for Design Studio's bottom bar: { title, kicker, hook, mark, beats:[{y,t,d,now}] }, read from the
  // page's own <script class="lxser"> (season_page.py _ser_json: the eras for 2027, the era and that summer for a past year).
  (function () { var C = window.__lxSer = window.__lxSer || {};
    document.querySelectorAll('script.lxser').forEach(function (s) { try { var D = JSON.parse(s.textContent); var m = document.querySelector('.ss-bdg'); if (m && !D.mark) D.mark = m.getAttribute('src'); C[s.dataset.k] = D; } catch (x) {} });
    if (!window.__pkSeriesData) window.__pkSeriesData = function (k) { var D = window.__lxSer[k]; return D ? JSON.parse(JSON.stringify(D)) : null; };
  })();
  // Dec 19 22:3x (Zale, FINAL layout D; ds-760/-762; spec glass_pattern_dec19_draft1). Phone only. The 2027 Lineup and a past summer open on the
  // band that plays first: its silent preview clip (per-clip crop point) or its photo. NOTHING on the picture but the back and share circles,
  // the dots and, on past summers, then-and-now. ONE compact glass card (Design Studio's .ds-gcard): row 1 a 48px cream logo tile, the kicker,
  // the lineup name big and the gold play disc; row 2 the performer in the picture + a small detail (style for 2027, "· <year>" for a past
  // summer); row 3 that performer's own line (lx/blurbs.json "<slug>|<year>", else the tile hook), up to two lines; last row LINER NOTES ^ and
  // the count. The switch, style filter and days are not on the card: they live in Design Studio's bottom console once you scroll. Rows 2-3
  // follow the band in the picture. Scrolling fades the card away; it never slides off the top. .ds-g* rules are copied into the shadow root.
  (function () {
    if (!window.matchMedia || (!matchMedia('(max-width: 899px)').matches && !window.__S1)) return;   /* Dec 22: the computer opens with the same panel (0017) */
    var IF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><g data-pki="filter" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 8h8M17 8h3.5M3.5 16H7M12.5 16h8"/><circle cx="14.2" cy="8" r="2.6"/><circle cx="9.8" cy="16" r="2.6"/></g></svg>';
    var IPL = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>';
    var IUP = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="up" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 15l7-7 7 7"/></g></svg>';
    var IDN = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="down" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 9l7 7 7-7"/></g></svg>';
    var esc2 = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var cn2 = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
    function dsCss(R) {
      if (!R || R === document || (R.getElementById ? R.getElementById('lx-ds-glass') : R.querySelector('#lx-ds-glass'))) return;
      var out = [];
      [].forEach.call(document.styleSheets, function (sh) { var rs; try { rs = sh.cssRules; } catch (x) { return; } [].forEach.call(rs || [], function (r) { if (r.cssText && /\.ds-g[a-z]|\.ds-glass/.test(r.cssText)) out.push(r.cssText); }); });
      var st = document.createElement('style'); st.id = 'lx-ds-glass'; st.textContent = out.join('\n'); R.appendChild(st);
    }
    var BL = null;
    var AFTER = window.__lxAfterHero || function (f) { f(); };   /* Site QA -22: the tiles' lines and clip list (25 KB) come after the first photo */
    function blLoad() { if (!BL) BL = new Promise(AFTER).then(function () { return fetch('lx/blurbs.json'); }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); BL.then(function (d) { BL._d = d || {}; }); return BL; }
    var PV = null;
    function pvLoad() { if (!PV) PV = new Promise(AFTER).then(function () { return fetch('lx/pv_clips.json'); }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); return PV; }
    function pvKey(u) { u = String(u || ''); var m = u.match(/(?:youtu\.be\/|[?&]v=|youtube\.com\/embed\/)([\w-]{11})/); if (m) return 'Y' + m[1]; m = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/); return m ? 'V' + m[1] + (m[2] ? '/' + m[2] : '') : ''; }
    document.querySelectorAll('.ss-op').forEach(function (op) {
      if (op.classList.contains('gl')) return;
      var lu = op.parentNode && op.parentNode.querySelector('.ss-lu27, .ss-lu'); if (!lu) return;
      var y27 = op.classList.contains('ss-27'), yr = y27 ? '2027' : (op.dataset.y || ''), key = y27 ? 'lu27' : 'lu' + yr;
      dsCss(op.getRootNode());
      op.classList.add('gl');
      var ph = op.querySelectorAll('.ss-ph');
      var D = (window.__pkSeriesData && window.__pkSeriesData(key)) || {};
      var nPlay = lu.querySelectorAll('.ss-c[data-an]' + (y27 ? '[data-lu="music"]' : '')).length;
      var scrim = document.createElement('i'); scrim.className = 'gl-scrim'; scrim.setAttribute('aria-hidden', 'true');
      var dots = document.createElement('div'); dots.className = 'gl-dots'; dots.setAttribute('aria-hidden', 'true');
      dots.innerHTML = [].map.call(ph, function () { return '<i></i>'; }).join('');
      var vid = document.createElement('video'); vid.className = 'gl-pv'; vid.muted = true; vid.loop = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.setAttribute('muted', ''); vid.hidden = true;
      var C = document.createElement('div'); C.className = 'ds-glass ds-gcard gl-card';
      var SH = y27 ? 'Curated legends and discovery: the bands you know, and the ones you will.' : (D.hook || '');
      var bdg = op.querySelector('.ss-bdg');
      C.innerHTML = '<div class="ds-grow"><span class="ds-glogo gl-logo' + (y27 ? '' : ' is-full') + '">' + (y27 ? '<img class="gl-lt" src="i/y27-player-tile.png" alt="">' : '<img src="i/ytile/y' + esc2(yr) + '.png" alt=""' + (bdg ? ' onerror="this.onerror=null;this.src=\'' + esc2(bdg.getAttribute('src')) + '\'"' : '') + '>')   /* Dec 19 (ds-770): Artwork's past-summer player tiles (artwork-61) */ + '</span>' +
        '<span class="ds-gttl"><p class="ds-gt gl-t">Pickathon ' + esc2(yr) + '</p></span></div>' +
        '<p class="gl-pl gl-sh">' + esc2(SH) + '</p>' +
        '<div class="gl-lr"><button type="button" class="gl-ln"><span class="gl-lk">Liner notes ' + IUP + '</span><span class="gl-lc">' + nPlay + ' acts</span></button><button type="button" class="gl-sh2" aria-label="Share ' + (y27 ? 'the 2027 Lineup' : 'Pickathon ' + esc2(yr)) + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="share" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g></svg></button></div>';   /* R002 (Zale Dec 20 00:40): share sits in the glass card's last row */
      /* Dec 20 (Zale 00:10 via ds-796/801, entry_mock_v2): the performer in the picture sits ON the photo (name, style, gold play disc beside),
         the card is the lineup's: "Pickathon 2027", no kicker, its one line, LINER NOTES and the count. The 2027 opening also lists the
         first 12 names top right under the lineup or style name. */
      var ON = document.createElement('div'); ON.className = 'gl-on';
      ON.innerHTML = '<p class="gl-pf"><b></b><small></small></p><button type="button" class="ds-gplay gl-p" aria-label="Play">' + IPL + '</button>';
      var NM = document.createElement('div'); NM.className = 'gl-nm'; NM.setAttribute('aria-hidden', 'true'); NM.hidden = !y27;
      op.appendChild(scrim); op.appendChild(dots); op.appendChild(vid); op.appendChild(NM); op.appendChild(ON); op.appendChild(C);
      ON.addEventListener('click', function (e) { var b = e.target.closest('.gl-p'); if (!b) return; e.stopPropagation(); play(); });
      function api() { var R = window.__lxReg || []; return R.filter(function (m) { return m.lu === lu; })[0] || null; }
      function cardOf(n) { return [].filter.call(lu.querySelectorAll('.ss-c[data-an]'), function (x) { return cn2(x.dataset.an) === cn2(n); })[0] || null; }
      var cur = '';
      function line(n) { var c = cardOf(n); if (!y27) return yr; var g = c ? (c.dataset.g || '').split('|')[0] : ''; return g || ''; }
      function blurb(n) { var c = cardOf(n); if (!c) return ''; var b = BL && BL._d ? BL._d[(c.dataset.art || '') + '|' + (c.dataset.ay || yr)] : ''; return b || ((c.querySelector('.ss-cx span') || {}).textContent || '').trim(); }
      function sync() {
        var on = op.querySelector('.ss-ph.on'), k = [].indexOf.call(ph, on);
        [].forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === k); });
        var n = !vid.hidden && vid._n ? vid._n : (on ? on.dataset.n || '' : '');
        if (n !== cur || !C._bl && BL && BL._d) { cur = n; C._bl = !!(BL && BL._d); var pf = ON.querySelector('.gl-pf'); pf.querySelector('b').textContent = n; pf.querySelector('small').textContent = n ? line(n) : ''; pf.hidden = !n; try { if (window.__cvLit) window.__cvLit(); } catch (x) {}
          var pb = ON.querySelector('.gl-p'); pb.hidden = !n || !cardOf(n); pb.setAttribute('aria-label', 'Play ' + n); }
        var m = api(); if (m) { var T = m.title(), f = T.title !== 'All music' && T.title !== 'Everything' ? T.title + (T.more ? ' ' + T.more : '') : '', vis = [].filter.call(lu.querySelectorAll('.ss-c[data-an]' + (y27 ? '[data-lu="music"]' : '')), function (x) { return !x.hidden; }),
            lc = (f ? f + ' \u00b7 ' + vis.length : vis.length + ' acts'), le = C.querySelector('.gl-lc'); if (le.textContent !== lc) le.textContent = lc;
          if (y27) { var nh = '<p class="gl-nk">' + esc2(f || 'The 2027 Lineup') + '</p>' + vis.slice(0, 24).map(function (x) { return '<b>' + esc2(x.dataset.an) + '</b>'; }).join(''); if (NM._h !== nh) { NM._h = nh; NM.innerHTML = nh; } } }
        if (C.offsetHeight) op.style.setProperty('--gl-ch', C.offsetHeight + 'px');
        C.querySelector('.gl-sh').hidden = !SH;
      }
      function play() { var w = op.__was, c = cardOf(w && w.n && Date.now() - w.t < 600 ? w.n : cur);   /* the photo turned under the finger: play the act that was named when it came down (site_qa-89) */
        if (c) { window.__lxHeroGo = Date.now(); c.click(); } }   /* Zale Dec 24 22:02: a hero's play button starts the series; it never opens a page that waits for a second play */
      function toList(then) { try { lu.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { lu.scrollIntoView(true); } if (then) setTimeout(then, 500); }   /* the app scrolls a container, not the window */
      C.addEventListener('click', function (e) {
        var sb = e.target.closest('.gl-sh2'); if (sb) { e.stopPropagation(); var su = location.href, st = y27 ? 'The 2027 Lineup \u00b7 Pickathon' : 'Pickathon ' + yr;
          if (navigator.share) navigator.share({ title: st, url: su }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(su); return; }
        var b = e.target.closest('button'); if (!b) return; e.stopPropagation();
        if (b.classList.contains('gl-p')) { play(); return; }
        if (b.classList.contains('gl-ln')) { if (window.__pkSeriesNotes) window.__pkSeriesNotes(true); }
      });
      /* the band that plays first opens on its silent preview clip when Video Catalog has one */
      var c0 = ph[0] && cardOf(ph[0].dataset.n);
      if (c0 && c0.dataset.u) pvLoad().then(function (d) { var v0 = d && d[pvKey(c0.dataset.u)]; if (!v0) return;
        /* Dec 19 (ds-757/-758): a 16:9 clip on a phone shows about a quarter of its width, so it uses the clip's own crop point (set by eye on
           the performer's face) when Video Catalog gives one: { n, pos } in pv_clips.json; a plain name stays centered until then. */
        var nm = typeof v0 === 'object' ? (v0.n || v0.name || '') : v0, pos = typeof v0 === 'object' ? (v0.pos || v0.crop || '') : ''; if (!nm) return; if (pos) vid.style.objectPosition = /%|px/.test(pos) ? pos : pos + '% 50%';
        vid.src = 'tools/lineup_2027_r1/previews/' + nm + '.mp4'; vid._n = c0.dataset.an; vid.hidden = false; op.classList.add('gl-hasv');
        var pr = vid.play(); if (pr && pr.catch) pr.catch(function () { vid.hidden = true; op.classList.remove('gl-hasv'); sync(); }); sync(); });
      [].forEach.call(ph, function (im) { new MutationObserver(sync).observe(im, { attributes: true, attributeFilter: ['class'] }); });
      window.addEventListener('lx-console', sync);
      /* scrolling: the card and the play row fade into the bottom console instead of riding up and off the top */
      try { new IntersectionObserver(function (es) { es.forEach(function (x) { var g = x.intersectionRatio < .72; C.classList.toggle('gl-gone', g); ON.classList.toggle('gl-gone', g); NM.classList.toggle('gl-gone', g); if (g) { try { vid.pause(); } catch (y) {} } else if (!vid.hidden) { try { vid.play(); } catch (y) {} } }); }, { threshold: [0, .5, .6, .72, .8, 1] }).observe(op); } catch (x) {}
      blLoad().then(sync); sync(); setTimeout(sync, 300);
    });
  })();
  // Dec 19 (ds-654/662): the Lineup list never repeats the act the hero is showing. Marked at run time from the photo that is on now
// (data-n), moved when the hero moves on. display:none keeps the card in the playlist and the count; the big first tile goes to the
// first card that is still showing.
(function () {
  function cn(x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function sync(lu) {
    var op = lu.parentNode && lu.parentNode.querySelector('.ss-27'); if (!op) return;
    /* Dec 20 23:24 (Zale via ds-905, R032 steadiness): the grid never moves on a timer. The act to keep out of the list is read once,
       from the hero's first photo, and the big first tile is picked once per filter; a hero slide change no longer reflows the grid. */
    if (lu._n0 == null) { var on0 = op.querySelector('.ss-ph.on') || op.querySelector('.ss-ph'); lu._n0 = cn(on0 && on0.dataset.n); }
    var n = lu._n0, first = null;
    lu.querySelectorAll('.ss-c[data-an]').forEach(function (c) {
      var dup = !!n && cn(c.dataset.an) === n; c.classList.toggle('ss-dup', dup); c.classList.remove('ss-c1');
      if (!first && !dup && !c.hidden && c.dataset.lu === 'music') first = c;
    });
    if (first) first.classList.add('ss-c1');
  }
  function init() {
    document.querySelectorAll('.ss-lu27').forEach(function (lu) {
      var op = lu.parentNode && lu.parentNode.querySelector('.ss-27'); if (!op) return;
      sync(lu);
      var sk = function () { var k = [].map.call(lu.querySelectorAll('.ss-c[data-an]'), function (c) { return c.hidden ? 0 : 1; }).join(''); if (k !== lu._k) { lu._k = k; sync(lu); } };
      try { new MutationObserver(sk).observe(lu, { subtree: true, attributes: true, attributeFilter: ['hidden'] }); } catch (e) {}   /* re-picks only when the filter changes */
    });
  }
  init();
})();
(function () {
    var bar = document.querySelector('.bkw'); if (!bar) return;
    function tick() {
      var top = bar.getBoundingClientRect().top; bar.classList.toggle('stuck', top <= 1);
      // r46 (Zale, Nov 22: "the progress bar did not move ... stuck too low"): progress = cards you've seen out of every card in that
      // class under the current music pick (loaded or not), so it never resets when Keep going adds more
      var on = bar.querySelector('.bkb.on'), g = bar.parentNode.querySelector('.bl:not([hidden])'); if (!on || !g) return;
      var cs = g.querySelectorAll('.card:not(.gone)'), seen = 0, vb = window.innerHeight;
      for (var k = 0; k < cs.length; k++) { if (cs[k].classList.contains('late')) break; var rr = cs[k].getBoundingClientRect(); if (rr.height && rr.bottom <= vb) seen = k + 1; }
      var p = cs.length ? seen / cs.length : 0;
      bar.querySelectorAll('.bkb').forEach(function (x) { x.style.setProperty('--p', x === on ? (p * 100).toFixed(1) + '%' : '0%'); }); bar.style.setProperty('--p', (p * 100).toFixed(1) + '%'); var bc = bar.querySelector('.bkc'); if (bc) { bc.querySelector('b').textContent = Math.min(cs.length, Math.max(seen, 1)); bc.querySelector('i').textContent = cs.length; }  // r54 (Zale): '23 of 459' in the sticky bar
    }
    // capture: the live app scrolls inside its own container, not the window
    document.addEventListener('scroll', tick, { passive: true, capture: true }); window.addEventListener('resize', tick);
    bar.addEventListener('click', function () { setTimeout(tick, 30); }); bar.parentNode.addEventListener('lxfilter', function () { setTimeout(tick, 30); });
    var mo = bar.parentNode.querySelector('.more'); if (mo) mo.addEventListener('click', function () { setTimeout(tick, 30); }); tick();
  })();
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href="#"]'); if (a) e.preventDefault(); });
})();
/* r83: shrink the reel's class-and-genre line one step if it would overflow */
(function(){function fitK(){document.querySelectorAll('.hero .krow,.ahero .krow').forEach(function(k){k.classList.remove('tight');if(k.scrollWidth>k.clientWidth+1)k.classList.add('tight')})}
window.addEventListener('load',fitK);window.addEventListener('resize',fitK);document.addEventListener('click',function(){setTimeout(fitK,60)});setInterval(fitK,1500)
  // r98 (Zale, Nov 24 11:17): poster type follows rank. Each name starts at its magnitude size; going down the ranked list a name is never
  // bigger than the one above it, and a name too long for the column steps down (and so does everyone below it). No name wraps.
  function pkFitPoster(pn) {
    var W = pn.clientWidth; if (!W) return;
    pn.querySelectorAll('.pcloud:not(.rest)').forEach(function (pc) {
      var prev = 1e9;
      pc.querySelectorAll('.pn').forEach(function (e) {
        e.style.fontSize = '';
        var base = parseFloat(getComputedStyle(e).fontSize), w = e.scrollWidth;
        var s = Math.min(base, w > W ? base * W / w * 0.97 : base, prev);
        e.style.setProperty('font-size', s.toFixed(1) + 'px', 'important'); prev = s;
      });
    });
  }
  if (window.ResizeObserver) { var pkRO = new ResizeObserver(function (es) { es.forEach(function (x) { pkFitPoster(x.target); }); });
    document.querySelectorAll('.po-names').forEach(function (n) { pkRO.observe(n); }); }
  document.querySelectorAll('.po-names').forEach(pkFitPoster);
})();

/* r101 (Zale, Nov 24 12:53): Vimeo session cards load their own still from Vimeo's oEmbed when they scroll into view (cached per browser) */
(function () {
  var cache = {}; try { cache = JSON.parse(localStorage.getItem('pkvt') || '{}'); } catch (e) {}
  function save() { try { localStorage.setItem('pkvt', JSON.stringify(cache)); } catch (e) {} }
  function put(card, src) { var v = card.querySelector('.vth'); if (!v || v.querySelector('img:not(.wk-ic)')) return; var i = document.createElement('img'); i.alt = ''; i.src = src; i.onload = function () { var n = v.querySelector('.wk-n'); if (n) n.remove(); v.insertBefore(i, v.firstChild); }; }
  function load(card) {
    var u = card.getAttribute('data-clip') || ''; if (u.indexOf('vimeo.com') < 0 || card.__vt) return; card.__vt = 1;
    if (cache[u]) { put(card, cache[u]); return; }
    fetch('https://vimeo.com/api/oembed.json?width=640&url=' + encodeURIComponent(u)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.thumbnail_url) { cache[u] = j.thumbnail_url; save(); put(card, j.thumbnail_url); }
    }).catch(function () {});
  }
  function init() {
    var cards = document.querySelectorAll('.wk.vid[data-clip*="vimeo.com"]'); if (!cards.length) return;
    if (!('IntersectionObserver' in window)) { cards.forEach(load); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }); }, { rootMargin: '300px' });
    cards.forEach(function (c) { if (!c.querySelector('.vth img:not(.wk-ic)')) io.observe(c); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
