/* pick.js (Dec 2, Zale picked shape A): ONE picker for Lineup, Archive and every year page.
   A box says what you're looking at; tapping it opens a sheet: step 1 "What do you love?" (only when the page has more
   than one lineup), step 2 "What kind of music do you love?" as a two-across grid, pick one or more, "Show N".
   Markup comes from build.py pick_html(); each page passes count(lu, picks) and apply(lu, picks). */
function pkPick(box, opt) {
  var G = JSON.parse(box.getAttribute('data-groups') || '[]');
  var one = G.length === 1;
  var lu = one ? G[0].id : '', picks = [], step = one ? 2 : 1, tlu = lu, tpicks = [];
  var btn = box.querySelector('.pk-b'), word = box.querySelector('.pk-a b'), q = box.querySelector('.pk-q');
  var sh = box.querySelector('.pk-sh'), body = box.querySelector('.pk-body'), go = box.querySelector('.pk-go');
  function e(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function grp(id) { for (var i = 0; i < G.length; i++) if (G[i].id === id) return G[i]; return null; }
  function label(l, p) {
    if (!l) return 'Everything';
    var g = grp(l) || {}; var nm = g.label || l;
    if (!p.length) return one ? (g.all || 'Every kind') : nm;
    var k = p.length < 3 ? p.join(' + ') : p[0] + ' + ' + (p.length - 1) + ' more';
    return one ? k : nm + ' · ' + k;
  }
  function draw() {
    var h = '';
    if (step === 1) {
      h += '<p class="pk-h">What do you love?</p><p class="pk-s">Pick one. You can change it any time.</p><div class="pk-g">';
      h += '<button type="button" class="pk-t pk-w' + (!tlu ? ' on' : '') + '" data-pl="">Everything</button>';
      G.forEach(function (g) {
        h += '<button type="button" class="pk-t' + (tlu === g.id ? ' on' : '') + '" data-pl="' + e(g.id) + '">' + e(g.label) + ((g.kinds || []).length ? ' ›' : '') +
          (g.sub ? '<small>' + e(g.sub) + '</small>' : '') + '</button>';
      });
      h += '</div>';
    } else {
      var g = grp(tlu) || G[0];
      if (!one) h += '<button type="button" class="pk-back">‹ What do you love? · ' + e(g.label) + '</button>';
      h += '<p class="pk-h">' + e(g.q || 'What kind of music do you love?') + '</p><p class="pk-s">Pick one or more.</p><div class="pk-g">';
      h += '<button type="button" class="pk-t pk-w' + (!tpicks.length ? ' on' : '') + '" data-pk="">' + e(g.all || 'Every kind') + '</button>';
      (g.kinds || []).forEach(function (k) {
        h += '<button type="button" class="pk-t' + (tpicks.indexOf(k) > -1 ? ' on' : '') + '" data-pk="' + e(k) + '">' + e(k) + '</button>';
      });
      h += '</div>';
    }
    body.innerHTML = h;
    var n = opt.count(tlu, tpicks);
    go.textContent = 'Show ' + n + (n === 1 ? ' act' : ' acts');
    go.disabled = !n;
  }
  function open() { tlu = lu; tpicks = picks.slice(); step = one ? 2 : (lu && (grp(lu) || {}).kinds && grp(lu).kinds.length ? 2 : 1); sh.hidden = false; btn.setAttribute('aria-expanded', 'true'); draw();
    // inside a transformed screen, fixed acts like absolute: pin the sheet to the visible window
    sh.style.transform = ''; sh.style.height = ''; var r = sh.getBoundingClientRect();
    if (Math.abs(r.top) > 1 || Math.abs(r.height - innerHeight) > 1) { sh.style.transform = 'translate(' + (-r.left) + 'px,' + (-r.top) + 'px)'; sh.style.width = innerWidth + 'px'; sh.style.height = innerHeight + 'px'; sh.style.right = 'auto'; sh.style.bottom = 'auto'; } }
  function shut() { sh.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  function commit() { lu = tlu; picks = tpicks.slice(); word.textContent = label(lu, picks); box.classList.toggle('set', !!(lu && !one) || picks.length > 0); opt.apply(lu, picks); shut(); }
  btn.addEventListener('click', open);
  sh.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t.classList.contains('pk-dim')) { shut(); return; }
    if (t.closest('.pk-go')) { commit(); return; }
    if (t.closest('.pk-x')) { shut(); return; }
    if (t.closest('.pk-back')) { step = 1; draw(); return; }
    var b = t.closest('.pk-t'); if (!b) return;
    if (step === 1) {
      tlu = b.getAttribute('data-pl'); tpicks = [];
      var g = grp(tlu);
      if (g && g.kinds && g.kinds.length) { step = 2; draw(); } else commit();
    } else {
      var k = b.getAttribute('data-pk'), i = tpicks.indexOf(k);
      if (!k) tpicks = []; else if (i > -1) tpicks.splice(i, 1); else tpicks.push(k);
      draw();
    }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !sh.hidden) shut(); });
  word.textContent = label(lu, picks);
  return { set: function (l, p) { lu = l; picks = p || []; word.textContent = label(lu, picks); box.classList.toggle('set', !!(lu && !one) || picks.length > 0); opt.apply(lu, picks); } };
}
