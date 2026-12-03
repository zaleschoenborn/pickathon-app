/* Archive entry page (design_lineup_artist, Zale Nov 29-30). Runs inside the Lineup shadow root: root = the shadow root, go = the app's go(). */
var A = __ARC__;
var el = root.getElementById('arc'); if (!el) return;
var $ = function (s, p) { return (p || el).querySelector(s); }, $$ = function (s, p) { return [].slice.call((p || el).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function fold(s) { try { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); } catch (e) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); } }
var STAR = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2.6l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17.4l-6.1 3.4 1.5-6.7-5.1-4.6 6.8-.7z" stroke-width="1.8"/></svg>';
var RING = '<span class="ring"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg></span>';
function card(c) {
  var pz = c.c ? '<span class="pz" data-clip="' + esc(c.c) + '"' + (c.q ? ' data-q="' + esc(c.q) + '"' : '') + ' role="button" tabindex="0" aria-label="Play a song by ' + esc(c.n) + '">' + RING + '</span>' : '';
  return '<a class="ov' + (c.img ? '' : ' nop') + '" data-art="' + esc(c.a) + '" data-an="' + esc(c.n) + '" href="#">' + (c.img ? '<img loading="lazy" alt="" src="' + esc(c.img) + '" style="object-position:' + esc(c.pos.split(' ')[0]) + ' 30%">' : '') +
    '<span class="ov-y" role="link" tabindex="0" data-yr="' + c.y + '" aria-label="Pickathon ' + c.y + '">' + c.y + '</span>' +
    '<button type="button" class="pk-star1 cstar" data-pkstar="past" data-id="' + esc(c.n) + '" data-x=\'{"y":"' + c.y + '"}\' aria-pressed="false" aria-label="Star ' + esc(c.n) + ', Pickathon ' + c.y + '">' + STAR + '</button>' + pz +
    '<span class="ov-b"><span class="ov-k"><span class="k ' + c.kc + '">' + esc(c.k) + '</span><span class="ov-g">' + esc((c.g || []).filter(function (t) { return TAGS.indexOf(t) >= 0; })[0] || (c.g || [])[0] || '') + '</span></span><span class="ov-n">' + esc(c.n) + '</span><span class="ov-l">' + esc(c.l || '') + '</span></span></a>';
}
function fit(box) { return; /* names take one size per card type and up to two lines (panel round 1) */ $$('.ov-n:not([data-f])', box).forEach(function (n) { n.setAttribute('data-f', 1); var w = n.clientWidth; if (!w) { n.removeAttribute('data-f'); return; } var s = parseFloat(getComputedStyle(n).fontSize), lo = Math.max(16, Math.round(s * .7)); while (n.scrollWidth > w && s > lo) { s--; n.style.fontSize = s + 'px'; } if (n.scrollWidth > w) n.classList.add('two'); }); }   /* long names shrink a little, then take two lines; never cut */

/* state: lineup group (''=everything) and a tag under it */
var LU = '', TAGS = [], VIEW = '', YRS = [], ACT = '', TAB = 'acts';   // Dec 2 (Zale): picked summers, a searched act, Acts | Series
function inY(c) { return !YRS.length || (c.ys || [c.y]).some(function (y) { return YRS.indexOf(String(y)) > -1; }); }
function th(c) { return !TAGS.length || TAGS.some(function (t) { return (c.g || []).indexOf(t) >= 0; }); }
var CLS = [['disc', 'Before they were big'], ['leg', 'Legends'], ['deep', 'Deep cuts']];
function list(k) { var L = (A.rows[k] || []).filter(inY); return TAGS.length && LU === 'music' ? L.filter(th) : L; }
function olist(g) { var L = g.items.filter(inY); return TAGS.length && LU === g.id ? L.filter(th) : L; }

function chips() {
  if (!$('.ar-chips')) return;
  var h = '';
  if (!LU) h = A.groups.map(function (g) { return '<button type="button" class="ar-chip" data-lu="' + g.id + '" aria-pressed="false">' + esc(g.label) + '</button>'; }).join('');
  else {
    var g = A.groups.filter(function (x) { return x.id === LU; })[0] || {};
    h = '<button type="button" class="ar-chip x" data-lu="" aria-label="Clear ' + esc(g.label) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>' +
      '<button type="button" class="ar-chip" data-lu="' + g.id + '" aria-pressed="true">' + esc(g.label) + '</button>' +
      (g.tags || []).map(function (t) { return '<button type="button" class="ar-chip" data-tag="' + esc(t) + '" aria-pressed="' + (TAGS.indexOf(t) > -1) + '">' + esc(t) + '</button>'; }).join('');
  }
  $('.ar-chips').innerHTML = h;
  var q = $('#ar-q'); if (q) q.textContent = !LU ? 'What do you love?' : (LU === 'music' ? 'What kind of music do you love?' : 'What do you love?');
}
function row(id, title, sub, items, opt) {
  opt = opt || {};
  var N = opt.n || 24;
  var head = '<div class="ar-rh"><div class="ar-rt"><h2>' + esc(title) + '</h2>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
    (opt.play && items.some(function (c) { return c.c; }) ? '<button type="button" class="ar-play" data-playrow="' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg>Play all</button>' : '') +
    (opt.all && items.length > 6 ? '<a class="ar-all" href="#" data-view="' + id + '">' + esc(opt.allLabel || ('See all ' + items.length)) + '</a>' : '') +
    '<span class="ar-arr"><button type="button" data-arr="-1" aria-label="Back along ' + esc(title) + '"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" data-arr="1" aria-label="On along ' + esc(title) + '"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></span></div>';
  return '<section class="ar-row" data-row="' + id + '" aria-label="' + esc(title) + '">' + head + '<div class="ar-track"' + (opt.html ? ' role="list"' : '') + '>' + (opt.html || items.slice(0, N).map(card).join('')) + '</div></section>';
}
function years() {
  return A.years.map(function (y) {
    var inner = '<span class="yc-a"><img loading="lazy" alt="" src="' + esc(y.img) + '"></span><b>' + y.y + '</b>' + (y.sub ? '<i>' + esc(y.sub) + '</i>' : '');
    return y.off ? '<span class="yc off" role="listitem" aria-label="Pickathon ' + y.y + ', cancelled">' + inner + '</span>'
      : '<a class="yc" role="listitem" href="#" data-yr="' + y.y + '" aria-label="Pickathon ' + y.y + '">' + inner + '</a>';
  }).join('');
}
function yearRow() {
  var lit = ACT ? ((A.names.filter(function (x) { return x[1] === ACT; })[0] || [])[2] || []) : null;
  $('.ar-yrs').innerHTML = A.years.filter(function (y) { return !lit || lit.indexOf(String(y.y)) > -1; }).map(function (y) {   // Dec 2 (Zale): a searched act shows only its own years
    var on = YRS.indexOf(String(y.y)) > -1, l = lit && lit.indexOf(String(y.y)) > -1;
    return '<button type="button" class="yb' + (on ? ' on' : '') + (lit ? (l ? ' lit' : ' dim') : '') + (y.off ? ' off' : '') + '" data-ypick="' + y.y + '"' + (y.off || (lit && !l) ? ' disabled' : '') +
      ' aria-pressed="' + on + '" aria-label="Pickathon ' + y.y + '"><img loading="lazy" alt="" src="' + esc(y.img) + '"><b>' + String(y.y) + '</b></button>';
  }).join('');
  var sh = $('.ar-show');
  if (ACT) { sh.hidden = true; }
  else if (YRS.length) { var ys = YRS.slice().sort(); sh.hidden = false;
    sh.innerHTML = 'Showing ' + esc(ys.length === 1 ? ys[0] : ys.slice(0, -1).join(', ') + ' and ' + ys[ys.length - 1]) +
      (ys.length === 1 ? ' · <a href="#" data-yr="' + ys[0] + '">Open the ' + ys[0] + ' page</a>' : '') + ' · <button type="button" class="ar-clr" data-clr="y">Clear</button>'; }
  else sh.hidden = true;
}
var SW = false;
function serLoad() { if (A.series || SW) return; SW = true; try { fetch('lx/arc_series.json').then(function (r) { return r.json(); }).then(function (j) { A.series = j; if (TAB === 'series' || VIEW) home(); }).catch(function () { A.series = []; }); } catch (e) { A.series = []; } }
function srs() { return (A.series || []).filter(function (s) { return (!LU ? true : s.lu === LU); }).map(function (s) {
  return { id: s.id, title: s.title, items: s.items.filter(function (o) { return !YRS.length || YRS.indexOf(String(o.y)) > -1; }) }; }).filter(function (s) { return s.items.length; }); }
function rc(o, i, sid) {
  return '<button type="button" class="rc" data-rs="' + sid + '" data-ri="' + i + '" aria-label="Play ' + esc(o.n) + (o.s ? ', ' + esc(o.s) : '') + ', Pickathon ' + o.y + '"><span class="rc-t">' +
    (o.t ? '<img loading="lazy" alt="" src="' + esc(o.t) + '">' : '') + RING + '<span class="rc-y">' + o.y + '</span><span class="rc-b"><b>' + esc(o.n) + '</b>' + (o.s ? '<i>' + esc(o.s) + '</i>' : '') + '</span></span></button>';   // Dec 2 (Zale): words on the video, one fixed card size
}
function srow(s) {
  var N = 18;
  return '<section class="ar-row" data-row="' + s.id + '" aria-label="' + esc(s.title) + '"><div class="ar-rh"><div class="ar-rt"><h2>' + esc(s.title) + '</h2></div>' +
    '<button type="button" class="ar-play" data-playser="' + s.id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg>Play all</button>' +
    (s.items.length > 6 ? '<a class="ar-all" href="#" data-view="' + s.id + '">See all ' + s.items.length + '</a>' : '') + '</div><div class="ar-track rcs">' + s.items.slice(0, N).map(function (o, i) { return rc(o, i, s.id); }).join('') + '</div></section>';
}
var TL = null, TLW = false;
function tlLoad() { if (TL || TLW) return; TLW = true; try { fetch('lx/arc_tl.json').then(function (r) { return r.json(); }).then(function (j) { TL = j; if (ACT) home(); }).catch(function () { TL = {}; }); } catch (e) { TL = {}; } }
var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function dfmt(d) { var m = /^(\d{4})(?:-(\d{2}))?/.exec(d || ''); return m ? (m[2] ? MON[+m[2] - 1] + ' ' : '') + m[1] : d; }
function actView() {
  var x = A.names.filter(function (n) { return n[1] === ACT; })[0]; if (!x) { ACT = ''; return ''; }
  tlLoad();
  var V = (A.visits || {})[ACT] || [], allq = V.map(function (v) { return v[5]; }).filter(Boolean).join(';;');
  var key = String(x[0]).toLowerCase().replace(/[^a-z0-9]/g, ''), P = (TL && (TL[key] || TL[ACT])) || [];
  // Dec 2: the best few career points in each stretch (before the first visit, between visits, after the last), in date order
  var vk = V.map(function (v) { return v[0] + '-08'; }), seg = {}, keep = [];
  P.forEach(function (p) { var i = 0; while (i < vk.length && p[1] >= vk[i]) i++; (seg[i] = seg[i] || []).push(p); });
  Object.keys(seg).forEach(function (i) {
    var cap = +i === 0 ? 3 : 6;
    seg[i].map(function (p, j) { return [p, j]; }).sort(function (a, b) { return ((a[0][3] || 3) - (b[0][3] || 3)) || (+i === 0 ? b[1] - a[1] : a[1] - b[1]); })
      .slice(0, cap).forEach(function (x) { keep.push(x[0]); });
  });
  var ev = V.map(function (v) { return { k: v[0] + '-08', v: v }; }).concat(keep.map(function (p) { return { k: p[1], p: p }; }));
  ev.sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : (a.v ? 1 : -1); });
  var h = '<section class="ar-act"><div class="ar-acth"><h2>' + esc(x[0]) + '</h2><button type="button" class="ar-clr" data-clr="a" aria-label="Clear the search">Clear</button></div>' +
    (allq ? '<button type="button" class="ar-play ar-pall" data-pq="' + esc(allq) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg>Play everything</button>' : '') +
    '<ol class="atl">' + ev.map(function (e) {
      if (e.p) return '<li class="atl-p"><b>' + esc(dfmt(e.p[0])) + '</b><span>' + esc(e.p[2]) + '</span></li>';
      var v = e.v; if (v[1] && v[1].indexOf('img/') === 0) v[1] = 'tools/lineup_2027_r1/' + v[1];
      return '<li class="atl-v"><span class="atl-dot">' + v[0] + '</span><a class="ov atl-c' + (v[1] ? '' : ' nop') + '" data-art="' + esc(ACT) + '" data-an="' + esc(x[0]) + '" data-ay="' + v[0] + '" href="#">' +
        (v[1] ? '<img loading="lazy" alt="" src="' + esc(v[1]) + '" style="object-position:' + esc(v[2].split(' ')[0]) + ' 30%">' : '') +
        '<span class="ov-y">Pickathon ' + v[0] + '</span>' + (v[5] ? '<span class="pz" data-q="' + esc(v[5]) + '" data-clip="' + esc(v[5].split('|')[0]) + '" role="button" tabindex="0" aria-label="Play ' + esc(x[0]) + ', Pickathon ' + v[0] + '">' + RING + '</span>' : '') +
        '<span class="ov-b"><span class="ov-k"><span class="k ' + esc(v[4]) + '">' + esc(v[3] === 'Neither' ? '' : v[3]) + '</span></span><span class="ov-n">' + esc(x[0]) + '</span></span></a></li>';
    }).join('') + '</ol></section>';
  return h;
}
function home() {
  var h = '', T = A.titles;
  yearRow();
  $('.ar-tabs').hidden = !!ACT;
  $$('.ar-tabs [data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === TAB)); });
  if (ACT) { h = actView(); }
  else if (TAB === 'series') { if (!A.series) { serLoad(); h = '<p class="ar-none">Loading the series\u2026</p>'; } else { srs().forEach(function (s) { h += srow(s); }); if (!h) h = '<p class="ar-none">No series for this pick.</p>'; } }
  else {
    if (!LU || LU === 'music') { CLS.forEach(function (c) { var L = list(c[0]); if (!L.length) return; h += row(c[0], T[c[0]] || c[1], '', L, { play: true, all: true }); }); if (!h) h += '<p class="ar-none">Nothing for this pick yet.</p>'; }
    A.other.forEach(function (g) { if (LU && LU !== g.id) return; var L = olist(g); if (L.length) h += row(g.id, g.label, '', L, { play: true, all: true }); });
  }
  $('.ar-home').innerHTML = h; fit($('.ar-home')); arrows();
}
var SHOWN = 0, CUR = [];
function one(id) {
  if (id === 'years') { $('.ar-one').innerHTML = '<a class="ar-back" href="#" data-view=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Archive</a><section class="ar-row"><div class="ar-rh"><div class="ar-rt"><h2>' + esc(A.titles.years) + ' <span class="ar-count">· ' + A.years.length + '</span></h2></div></div><div class="ar-ywall" role="list">' + years() + '</div></section>'; return; }   /* panel round 2: the year wall on phones too */
  if (/^s-/.test(id)) { var S0 = srs().filter(function (s) { return s.id === id; })[0] || { title: '', items: [] };
    $('.ar-one').innerHTML = '<a class="ar-back" href="#" data-view=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Archive</a>' +
      '<section class="ar-row"><div class="ar-rh"><div class="ar-rt"><h2>' + esc(S0.title) + ' <span class="ar-count">· ' + S0.items.length + '</span></h2></div><button type="button" class="ar-play" data-playser="' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg>Play all</button></div>' +
      '<div class="ar-grid rcs">' + S0.items.map(function (o, i) { return rc(o, i, id); }).join('') + '</div></section>'; return; }
  var g = A.other.filter(function (x) { return x.id === id; })[0];
  CUR = g ? olist(g) : list(id); SHOWN = 0;
  var title = g ? g.label : (A.titles[id] || id);
  $('.ar-one').innerHTML = '<a class="ar-back" href="#" data-view=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Archive</a>' +
    '<section class="ar-row"><div class="ar-rh"><div class="ar-rt"><h2>' + esc(title) + ' <span class="ar-count">· ' + CUR.length + '</span></h2>' + (TAGS.length ? '<p>' + esc(TAGS.join(' + ')) + '</p>' : '') + '</div>' +
    (CUR.some(function (c) { return c.c; }) ? '<button type="button" class="ar-play" data-playrow="' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg>Play all</button>' : '') +
    '</div><div class="ar-grid"></div><div class="ar-more" hidden><button type="button">Show more</button></div></section>';
  more();
}
function more() { var add = CUR.slice(SHOWN, SHOWN + 24); $('.ar-grid').insertAdjacentHTML('beforeend', add.map(card).join('')); SHOWN += add.length; $('.ar-more').hidden = SHOWN >= CUR.length; fit($('.ar-grid')); }
function setView(v, push) {
  VIEW = v || ''; if (VIEW) { el.setAttribute('data-view', VIEW); one(VIEW); } else el.removeAttribute('data-view');
  if (push && VIEW !== 'years') { try { go('lineup', { keepArch: true, arch: { disc: 'disc', leg: 'leg', deep: 'deep' }[VIEW] || 'all' }); } catch (e) {} }
  try { var s = document.getElementById('pk-scroll-phone') || document.scrollingElement; if (s) s.scrollTop = 0; window.scrollTo(0, 0); } catch (e) {}
}
function fromHash() { var m = /^#\/archive\/(discoveries|legends|deep-cuts)/.exec(location.hash); var v = m ? { discoveries: 'disc', legends: 'leg', 'deep-cuts': 'deep' }[m[1]] : ''; if (v !== VIEW) setView(v, false); }
function arrows() { $$('.ar-row').forEach(function (r) { var t = $('.ar-track', r), b = $$('.ar-arr button', r); if (!t || b.length < 2) return; b[0].disabled = t.scrollLeft < 8; b[1].disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 8; }); }

/* search: bands and years */
var IN = $('.ar-sch input'), RES = $('.ar-res'), LIVE = $('.ar-sr');
function yrs(L) { L = L || []; return L.length <= 3 ? L.join(', ') : L[0] + ' – ' + L[L.length - 1] + ' · ' + L.length + ' summers'; }
function words(n) { return String(n || '').split(/[\s&,/+\-]+/).map(fold).filter(Boolean); }
function search() {
  var q = IN.value.trim(), f = fold(q); if (!f) { RES.hidden = true; RES.innerHTML = ''; IN.setAttribute('aria-expanded', 'false'); if (LIVE) LIVE.textContent = ''; return; }
  var out = [];
  if (false) A.years.forEach(function (y) { if (!y.off && String(y.y).indexOf(q.length === 2 ? '20' + q : q) === 0 || (!y.off && q.length === 2 && String(y.y).slice(2) === q)) out.push('<a href="#" data-yr="' + y.y + '"><span>Pickathon ' + y.y + '</span><i>Year</i></a>'); });
  var hit = [], pre = [];
  A.names.forEach(function (x) { var k = fold(x[0]), k2 = k.replace(/^the/, ''); if (k.indexOf(f) === 0 || k2.indexOf(f) === 0) pre.push(x); else if (words(x[0]).some(function (w) { return w.indexOf(f) === 0; })) hit.push(x); });   /* names and word starts only (panel: 'sha' found Aldous Harding) */
  pre.concat(hit).slice(0, 8).forEach(function (x) { out.push('<a href="#" data-act="' + esc(x[1]) + '"><span>' + esc(x[0]) + '</span><i>' + esc(yrs(x[2])) + '</i></a>'); });
  RES.innerHTML = out.length ? out.join('') : '<p>No band by that name in the Archive.</p>'; RES.hidden = false; IN.setAttribute('aria-expanded', 'true'); if (LIVE) LIVE.textContent = out.length ? out.length + (out.length === 1 ? ' match' : ' matches') : 'No matches';
}
IN.addEventListener('input', search);
IN.addEventListener('keydown', function (e) { if (e.key === 'Escape') { RES.hidden = true; IN.setAttribute('aria-expanded', 'false'); return; } var L = $$('a', RES); if (!L.length) return; var i = L.indexOf(root.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); (L[i + 1] || L[0]).focus(); } if (e.key === 'Enter' && i < 0) { e.preventDefault(); L[0].click(); } });
RES.addEventListener('keydown', function (e) { var L = $$('a', RES), i = L.indexOf(root.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); (L[i + 1] || L[i]).focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); (L[i - 1] || IN).focus(); } if (e.key === 'Escape') { RES.hidden = true; IN.focus(); } });
docOn('click', function (e) { var p = e.composedPath ? e.composedPath() : []; if (p.indexOf($('.ar-sch')) < 0) RES.hidden = true; }, true);

el.addEventListener('click', function (e) {
  var t = e.target, b;
  if ((b = t.closest('[data-act]'))) { e.preventDefault(); e.stopPropagation(); ACT = b.getAttribute('data-act'); YRS = []; RES.hidden = true; IN.value = ''; if (VIEW) setView('', true); home(); return; }
  if ((b = t.closest('[data-clr]'))) { e.preventDefault(); if (b.getAttribute('data-clr') === 'a') ACT = ''; else YRS = []; home(); if (VIEW) one(VIEW); return; }
  if ((b = t.closest('[data-tab]'))) { e.preventDefault(); TAB = b.getAttribute('data-tab'); if (VIEW) setView('', true); home(); return; }
  if ((b = t.closest('[data-ypick]'))) { e.preventDefault(); e.stopPropagation(); var yv = b.getAttribute('data-ypick');
    if (ACT) { try { go('past', { y: yv }); } catch (x) {} return; }
    var ix = YRS.indexOf(yv); if (ix > -1) YRS.splice(ix, 1); else YRS.push(yv); home(); if (VIEW) one(VIEW); return; }
  if ((b = t.closest('[data-pq]'))) { e.preventDefault(); var pq = b.getAttribute('data-pq').split(';;').map(function (s) { var p = s.split('|'); return { u: p[0], c: p[1] || '' }; }); try { window.__pkRadio(pq, ''); } catch (x) {} return; }
  if ((b = t.closest('[data-playser],[data-rs]'))) { e.preventDefault(); e.stopPropagation(); var sid = b.getAttribute('data-playser') || b.getAttribute('data-rs'), st = +(b.getAttribute('data-ri') || 0);
    var S1 = srs().filter(function (s) { return s.id === sid; })[0]; if (!S1) return; var L1 = S1.items.slice(st).concat(S1.items.slice(0, st));
    try { window.__pkRadio(L1.map(function (o) { return { u: o.u, c: o.n + (o.s ? ' · ' + o.s : '') + ' · Pickathon ' + o.y }; }), S1.title); } catch (x) {} return; }
  if ((b = t.closest('[data-lu]'))) { e.preventDefault(); var v = b.getAttribute('data-lu'); LU = LU === v ? '' : v; TAGS = []; chips(); if (VIEW) setView('', true); home(); return; }
  if ((b = t.closest('[data-tag]'))) { e.preventDefault(); var tg = b.getAttribute('data-tag'); TAGS = TAGS[0] === tg ? [] : [tg]; chips(); home(); if (VIEW) one(VIEW); return; }
  if ((b = t.closest('a[data-view]'))) { e.preventDefault(); e.stopPropagation(); setView(b.getAttribute('data-view'), true); return; }
  if ((b = t.closest('.ar-more button'))) { e.preventDefault(); more(); return; }
  if ((b = t.closest('[data-arr]'))) { var tr = $('.ar-track', b.closest('.ar-row')); tr.scrollBy({ left: (+b.getAttribute('data-arr')) * tr.clientWidth * .85, behavior: (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'auto' : 'smooth' }); return; }
  if ((b = t.closest('[data-playrow]'))) { e.preventDefault(); var id = b.getAttribute('data-playrow'), g = A.other.filter(function (x) { return x.id === id; })[0], L = (g ? olist(g) : list(id)).filter(function (c) { return c.c; });
    var q = L.map(function (c) { return { u: c.c, c: c.n + ' · Pickathon ' + c.y }; }); if (!q.length) return;
    try { if (window.__pkRadio) window.__pkRadio(q, b.closest('.ar-row').querySelector('h2').textContent); else if (window.__pkPlayVid) window.__pkPlayVid(q[0].u, q[0].c); } catch (x) {} return; }
  if ((b = t.closest('[data-yr]'))) { e.preventDefault(); e.stopPropagation(); RES.hidden = true; try { go('past', { y: b.getAttribute('data-yr') }); } catch (x) {} return; }
  if ((b = t.closest('.pz[data-clip]'))) { e.preventDefault(); e.stopPropagation(); var dq = b.getAttribute('data-q') || '';
    try { if (dq.indexOf(';;') > 0 && window.__pkRadio) window.__pkRadio(dq.split(';;').map(function (s) { var p = s.split('|'); return { u: p[0], c: p[1] || '' }; }), '');
      else if (window.__pkPlayVid) window.__pkPlayVid(b.getAttribute('data-clip'), (b.closest('.ov') || {}).getAttribute ? b.closest('.ov').getAttribute('data-an') : ''); } catch (x) {} return; }
}, true);
el.addEventListener('keydown', function (e) { var y = e.target.closest && e.target.closest('.ov-y[data-yr]'); if (y && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); y.click(); } }, true);
el.addEventListener('scroll', function (e) { if (e.target.classList && e.target.classList.contains('ar-track')) arrows(); }, true);
window.__arcSync = fromHash;
if (!window.__arcPop) { window.__arcPop = 1; window.addEventListener('popstate', function () { setTimeout(function () { try { window.__arcSync && window.__arcSync(); } catch (e) {} }, 60); }); }

chips();
(function () { var bx = $('.pk'); if (!bx || typeof pkPick !== 'function') return;
  pkPick(bx, {
    count: function (lu, p) { var n = 0, f = function (c) { return !p.length || p.some(function (t) { return (c.g || []).indexOf(t) >= 0; }); };
      if (!lu || lu === 'music') CLS.forEach(function (k) { n += (A.rows[k[0]] || []).filter(lu === 'music' ? f : function () { return true; }).length; });
      A.other.forEach(function (g) { if (!lu || lu === g.id) n += g.items.filter(lu === g.id ? f : function () { return true; }).length; });
      return n; },
    apply: function (lu, p) { LU = lu; TAGS = p.slice(); if (VIEW) setView('', true); home(); }
  });
})();
home(); fromHash();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { $$('.ov-n').forEach(function (n) { n.removeAttribute('data-f'); n.style.fontSize = ''; n.classList.remove('two'); }); fit(el); });
