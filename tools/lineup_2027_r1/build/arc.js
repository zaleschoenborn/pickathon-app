/* Archive entry page (design_lineup_artist, Zale Nov 29-30). Runs inside the Lineup shadow root: root = the shadow root, go = the app's go(). */
var A = __ARC__;
var el = root.getElementById('arc'); if (!el) return;
var $ = function (s, p) { return (p || el).querySelector(s); }, $$ = function (s, p) { return [].slice.call((p || el).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function fold(s) { try { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); } catch (e) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); } }
var STAR = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g data-pki="follow" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 3.7l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.8l-5.2 2.9L8 13.8l-4.4-4 5.9-.7z"/></g></svg>';
var RING = '<span class="ring"><svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg></span>';
function card(c) {
  var pz = c.c ? '<span class="pz" data-clip="' + esc(c.c) + '"' + (c.q ? ' data-q="' + esc(c.q) + '"' : '') + ' role="button" tabindex="0" aria-label="Play a song by ' + esc(c.n) + '">' + RING + '</span>' : '';
  return '<a class="ov' + (c.img ? '' : ' nop') + '" data-art="' + esc(c.a) + '" data-an="' + esc(c.n) + '" href="#">' + (c.img ? '<img loading="lazy" alt="" src="' + esc(c.img) + '" style="object-position:' + esc(c.pos.split(' ')[0]) + ' 30%">' : '') +

    '<button type="button" class="pk-star1 cstar" data-pkstar="past" data-id="' + esc(c.n) + '" data-x=\'{"y":"' + c.y + '"}\' aria-pressed="false" aria-label="Star ' + esc(c.n) + ', Pickathon ' + c.y + '">' + STAR + '</button>' + pz +
    '<span class="ov-b"><span class="ov-k">' + (c.k ? '<span class="k ' + c.kc + '">' + esc(c.k) + '</span>' : '') + '</span><span class="ov-n">' + esc(c.n) + '</span><span class="ov-l">' + esc(c.l || '') + '</span></span></a>';
}
function fit(box) { return; /* names take one size per card type and up to two lines (panel round 1) */ $$('.ov-n:not([data-f])', box).forEach(function (n) { n.setAttribute('data-f', 1); var w = n.clientWidth; if (!w) { n.removeAttribute('data-f'); return; } var s = parseFloat(getComputedStyle(n).fontSize), lo = Math.max(16, Math.round(s * .7)); while (n.scrollWidth > w && s > lo) { s--; n.style.fontSize = s + 'px'; } if (n.scrollWidth > w) n.classList.add('two'); }); }   /* long names shrink a little, then take two lines; never cut */

/* state: lineup group (''=everything) and a tag under it */
var BSTASH = null; var SLU = ''; var SY = {}; var LU = '', TAGS = [], VIEW = '', YRS = [], ACT = '', TAB = (window.__arcTab || 'acts');   // Dec 2 (Zale): picked summers, a searched act, Acts | Series
function inY(c) { return !YRS.length || (c.ys || [c.y]).some(function (y) { return YRS.indexOf(String(y)) > -1; }); }
function th(c) { return !TAGS.length || TAGS.some(function (t) { return (c.g || []).indexOf(t) >= 0; }); }
var CLS = [['disc', 'Before they were big'], ['leg', 'Legends'], ['deep', 'Deep cuts']];
function mix(L) {   // Dec 4 (Zale): biggest first, lightly mixed: never the same genre or the same year twice in a row (look at most 3 ahead)
  L = L.slice();
  for (var i = 1; i < L.length; i++) { var p = L[i - 1], g = function (c) { return (c.g || [])[0] || ''; };
    if (g(L[i]) !== g(p) && L[i].y !== p.y) continue;
    for (var j = i + 1; j < Math.min(L.length, i + 4); j++) if (g(L[j]) !== g(p) && L[j].y !== p.y) { L.splice(i, 0, L.splice(j, 1)[0]); break; } }
  return L;
}
function list(k) { var L = (A.rows[k] || []).filter(inY); return mix(TAGS.length && LU === 'music' ? L.filter(th) : L); }
function olist(g) { var L = g.items.filter(inY); return TAGS.length && LU === g.id ? L.filter(th) : L; }

function chips() {
  if (!$('.ar-chips')) return;
  var h = '';
  if (!LU) h = A.groups.map(function (g) { return '<button type="button" class="ar-chip" data-lu="' + g.id + '" aria-pressed="false">' + esc(g.label) + '</button>'; }).join('');
  else {
    var g = A.groups.filter(function (x) { return x.id === LU; })[0] || {};
    h = '<button type="button" class="ar-chip x" data-lu="" aria-label="Clear ' + esc(g.label) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="close" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg></button>' +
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
    '<span class="ar-arr"><button type="button" data-arr="-1" aria-label="Back along ' + esc(title) + '"><svg viewBox="0 0 24 24"><g data-pki="back" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg></button><button type="button" data-arr="1" aria-label="On along ' + esc(title) + '"><svg viewBox="0 0 24 24"><g data-pki="forward" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5l7 7-7 7"/></g></svg></button></span></div>';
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
  /* Dec 6 (Zale): on a phone the years are bigger, in two rows: the five newest, then the middle years (2019 to 2014),
     and an "All N years" tile that opens the rest; desktop keeps every year in two rows */
  if (!lit) { var _yr = $('.ar-yrs'), _bs = [].slice.call(_yr.querySelectorAll('.yb')), _top = [], _mid = [], _rest = [];
    _bs.forEach(function (b, i) { b.style.setProperty('--o', i); var v = +b.getAttribute('data-ypick'); if (b.classList.contains('off')) _rest.push(b); else if (v >= 2022 && _top.length < 5) _top.push(b); else if (v <= 2019 && v >= 2014) _mid.push(b); else _rest.push(b); });
    _yr.innerHTML = ''; _top.forEach(function (b) { _yr.appendChild(b); });
    var _al = document.createElement('button'); _al.type = 'button'; _al.className = 'yb yb-all'; _al.setAttribute('aria-expanded', String(!!window.__arcYall));
    _al.innerHTML = '<span class="yb-n">' + (window.__arcYall ? 'Fewer' : 'All ' + A.years.filter(function (y) { return !y.off; }).length) + '</span><b>' + (window.__arcYall ? 'years' : 'years') + '</b>';
    _yr.appendChild(_al); _mid.forEach(function (b) { _yr.appendChild(b); }); _rest.forEach(function (b) { b.classList.add('yx'); _yr.appendChild(b); });
    _yr.classList.toggle('yall', !!window.__arcYall); }
  var sh = $('.ar-show');
  if (ACT) { sh.hidden = true; }
  else if (YRS.length) { var ys = YRS.slice().sort(); sh.hidden = false;
    sh.innerHTML = 'Showing ' + esc(ys.length === 1 ? ys[0] : ys.slice(0, -1).join(', ') + ' and ' + ys[ys.length - 1]) +
      (ys.length === 1 ? ' · <a href="#" data-yr="' + ys[0] + '">Open the ' + ys[0] + ' page</a>' : '') + ' · <button type="button" class="ar-clr" data-clr="y">Clear</button>'; }
  else sh.hidden = true;
}
var SW = false;
function serLoad() { if (A.series || SW) return; SW = true; try { fetch('lx/arc_series.json').then(function (r) { return r.json(); }).then(function (j) { A.series = j; if (TAB === 'series' || VIEW) home(); }).catch(function () { A.series = []; }); } catch (e) { A.series = []; } }
var SLUS = []; function srs() { return (A.series || []).filter(function (s) { return SLUS.length ? (SLUS.indexOf(s.lu) > -1 && s.id !== 's-most-watched') : (!SLU ? true : s.lu === SLU); }).map(function (s) {
  return { id: s.id, title: s.title, lu: s.lu, items: s.items.filter(function (o) { return !YRS.length || YRS.indexOf(String(o.y)) > -1; }) }; }).filter(function (s) { return s.items.length; }); }
function clean(o) {   /* Dec 5 panel: a song line, never a raw video title */
  var s = String(o.s || '').replace(/\s*[\(\[][^\)\]]*(live|kexp|pickathon|session|@)[^\)\]]*[\)\]]?\s*/ig, ' ').replace(/@\s*pickathon.*$/i, '').trim();
  var n = String(o.n || ''); if (n && s.toLowerCase().indexOf(n.toLowerCase()) === 0) s = s.slice(n.length).replace(/^[\s\-\u2013\u2014:|]+/, '');
  if (/^full (performance|set)$/i.test(s)) return 'Full set'; if (/^(live|session)$/i.test(s) || s.length > 48) return '';
  return s;
}
function rc(o, i, sid) {
  return '<button type="button" class="rc" data-rs="' + sid + '" data-ri="' + i + '" aria-label="Play ' + esc(o.n) + (o.s ? ', ' + esc(o.s) : '') + ', Pickathon ' + o.y + '"><span class="rc-t">' +
    (o.p ? '<img loading="lazy" alt="" src="' + esc(o.p) + '" style="object-position:' + esc((o.po || '50% 40%').split(' ')[0]) + ' 35%">' : o.t ? (/ytimg/.test(o.t) ? '<img loading="lazy" alt="" src="' + esc(o.t.replace('/mqdefault.jpg', '/maxresdefault.jpg')) + '" onload="if(this.naturalWidth<200)this.src=this.dataset.f" data-f="' + esc(o.t) + '" onerror="if(this.src===this.dataset.f){this.remove()}else{this.src=this.dataset.f}">' : '<img loading="lazy" alt="" src="' + esc(o.t) + '" onerror="this.remove()">') : '') + RING + '<span class="rc-y">' + o.y + '</span><span class="rc-b"><b>' + esc(o.n) + '</b>' + ((o.ln || clean(o)) ? '<i>' + esc(o.ln || clean(o)) + '</i>' : '') + '</span></span></button>';   // Dec 2 (Zale): words on the video, one fixed card size
}
/* Dec 4: placeholder descriptions for Copy Review to replace (shelf taglines are theirs) */
var SDESC = { 's-a-concert-a-day': 'Whole sets from the stages, start to finish, filmed at the festival. In 2020 we cut more of them into Flickathon.', 's-slab-sessions': 'Songs filmed at the Slab during the festival.', 's-pumphouse-sessions': 'Songs filmed at the Pumphouse during the festival.', 's-edge-sessions': 'Songs filmed at the Edge during the festival.', 's-luna-sessions': 'Songs filmed at Luna during the festival.', 's-kexp-at-pickathon': 'KEXP sessions recorded at Pickathon.' };
var SKIND = { music: 'Music', comedy: 'Comedy', words: 'Words', life: 'Family' };
function scards(L) {   /* Dec 4 (Zale): a series card shows a still from one of its videos (the biggest act's), never a stage photo */
  var used = {};
  return '<div class="ar-sgrid">' + L.map(function (s) {
    var C = s.items.filter(function (o) { return s.id === 's-a-concert-a-day' ? o.p : o.t; }).sort(function (a, b) { return (b.m || 0) - (a.m || 0); }), it = C.filter(function (o) { return !used[o.t]; })[0] || C[0] || s.items[0] || {}, src = (s.id === 's-a-concert-a-day' ? it.p : it.t) || it.p || ''; used[src] = 1;
    var big = /ytimg/.test(src) ? src.replace('/mqdefault.jpg', '/maxresdefault.jpg') : src;
    var ys = s.items.map(function (o) { return +o.y; }).sort(function (a, b) { return a - b; }), yr = ys[0] === ys[ys.length - 1] ? '' + ys[0] : ys[0] + '\u2013' + ys[ys.length - 1];
    return '<a class="ar-sc" href="#" data-view="' + s.id + '"><img loading="lazy" alt="" src="' + esc(big) + '" onerror="if(this.src!==\'' + esc(src) + '\')this.src=\'' + esc(src) + '\'"><span class="ar-sc-g"></span><span class="ar-sc-k">' + esc(SKIND[s.lu] || '') + '</span><span class="ar-sc-p" role="button" tabindex="0" data-playser="' + s.id + '" aria-label="Play ' + esc(s.title) + '">' + RING + '</span><b>' + esc(s.title) + '</b><i>' + yr + ' \u00b7 ' + (function () { var u = {}; s.items.forEach(function (o) { u[o.y + '|' + o.n] = 1; }); var n = Object.keys(u).length; return n + (n === 1 ? ' set' : ' sets'); })() + '</i></a>'; }).join('') + '</div>';
}
function schips() {
  var box = $('.ar-sk'); if (!box) return; var K = [['', 'All'], ['music', 'Music'], ['comedy', 'Comedy'], ['words', 'Words']];
  box.innerHTML = K.map(function (k) { return '<button type="button" class="ar-sc-c" data-slu="' + k[0] + '" aria-pressed="' + (SLU === k[0]) + '">' + k[1] + '</button>'; }).join('');
}
function srow(s) {
  var N = 18;
  return '<section class="ar-row" data-row="' + s.id + '" aria-label="' + esc(s.title) + '"><div class="ar-rh"><div class="ar-rt"><h2>' + esc(s.title) + '</h2></div>' +
    '<button type="button" class="ar-play" data-playser="' + s.id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg>Play all</button>' +
    (s.items.length > 6 ? '<a class="ar-all" href="#" data-view="' + s.id + '">See all ' + s.items.length + '</a>' : '') + '</div><div class="ar-track rcs">' + s.items.slice(0, N).map(function (o, i) { return rc(o, i, s.id); }).join('') + '</div></section>';
}
var TL = null, TLL = {}, TLW = false;
function tlLoad() { if (TL || TLW) return; TLW = true; try { fetch('lx/arc_tl.json').then(function (r) { return r.json(); }).then(function (j) { TL = j.p || j; TLL = j.l || {}; if (ACT) home(); }).catch(function () { TL = {}; }); } catch (e) { TL = {}; } }
var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function dfmt(d) { var m = /^(\d{4})(?:-(\d{2}))?/.exec(d || ''); return m ? (m[2] ? MON[+m[2] - 1] + ' ' : '') + m[1] : d; }
/* Dec 2 19:06-19:14 (Zale): the act timeline. Dates big on the left of the line, facts on the right; each visit is that year's badge
   on the line with its 4:5 card beside it; dates always between photos; the career starts at the first record or the first real step.
   Wide screens: two columns that read as one path, joined by a faint dotted arc. The line itself tells the growth: one score from the
   first visit (grey before, then the class of that booking, Discovery once they grow past it, Legend when that signal fires), and its
   width follows the six-month size. No number is ever shown. */
var TLC = { n: '#6E6668', d: '#7FD3EA', s: '#A9D38C', l: '#F2CF62' }, TLW_ = { d: 'Deep cut', s: 'Discovery', l: 'Legend' };
var TIER = ['clubs', 'halls', 'theaters', 'amphitheaters', 'arenas'], TIW = [2.5, 4.5, 7, 10, 14];   // Zale Dec 2 19:45: size in words and in clear steps, never a number
function km(k) { var m = /^(\d{4})(?:-(\d{2}))?/.exec(k || ''); return m ? (+m[1]) * 12 + (m[2] ? +m[2] - 1 : 6) : 0; }
function badge(y) { var b = (A.years || []).filter(function (o) { return String(o.y) === String(y); })[0]; return b ? b.img : ''; }
function tlItem(e, x, last) {
  var m = /^(\d{4})(?:-(\d{2}))?/.exec(e.p ? e.p[0] : e.k) || [], yr = m[1] || '', mo = m[2] ? MON[+m[2] - 1] : '';
  var show = yr !== last.y; last.y = yr;
  var d = '<div class="tl-d">' + (mo ? '<small>' + mo + '</small>' : '') + (show || mo ? '<b' + (show ? '' : ' class="rep"') + '>' + yr + '</b>' : '') + '</div>';
  if (e.v) {
    var v = e.v; if (v[1] && v[1].indexOf('img/') === 0) v[1] = 'tools/lineup_2027_r1/' + v[1];
    var bi = badge(v[0]); last.y = v[0];
    return '<li class="tl-i tl-vis" data-k="' + v[0] + '-08"><div class="tl-d"><b>' + v[0] + '</b></div>' +
      '<div class="tl-m"><a class="tl-bd" href="#" data-art="' + esc(ACT) + '" data-an="' + esc(x[0]) + '" data-ay="' + v[0] + '" aria-label="' + esc(x[0]) + ', Pickathon ' + v[0] + '">' + (bi ? '<img alt="" src="' + esc(bi) + '">' : '<span>' + String(v[0]).slice(2) + '</span>') + '</a></div>' +
      '<div class="tl-t"><a class="ov tl-c' + (v[1] ? '' : ' nop') + '" data-art="' + esc(ACT) + '" data-an="' + esc(x[0]) + '" data-ay="' + v[0] + '" href="#">' +
      (v[1] ? '<img loading="lazy" alt="" src="' + esc(v[1]) + '" style="object-position:' + esc(v[2].split(' ')[0]) + ' 30%">' : '') +
      (v[5] ? '<span class="pz" data-q="' + esc(tlQ(v[5])) + '" data-clip="' + esc(v[5].split('|')[0]) + '" role="button" tabindex="0" aria-label="Play ' + esc(x[0]) + ', Pickathon ' + v[0] + '">' + RING + '</span>' : '') +
      '<span class="ov-b">' + (v[3] && v[3] !== 'Neither' ? '<span class="ov-k"><span class="k ' + esc(v[4]) + '">' + esc(v[3]) + '</span></span>' : '') + '<span class="tl-py">Pickathon ' + v[0] + '</span><span class="ov-n">' + esc(x[0]) + '</span></span></a></div></li>';
  }
  if (e.r != null) return '<li class="tl-i tl-rm" data-k="' + e.k + '">' + d + '<div class="tl-m"><b></b></div><div class="tl-t"><span>' + (e.first ? 'Playing ' : 'Now playing ') + TIER[e.r] + '</span></div></li>';
  if (e.c) return '<li class="tl-i tl-cl" data-k="' + e.k + '" data-c="' + e.c + '">' + d + '<div class="tl-m"><i style="background:' + TLC[e.c] + '"></i></div><div class="tl-t"><span style="color:' + TLC[e.c] + '">' + TLW_[e.c] + '</span></div></li>';
  var ic = tlIcon(e.p), t = esc(e.p[2]), cls = '';
  var rm = /^Released (.+?)(?: on (.+))?$/.exec(e.p[2]);
  if (rm) { t = '<em>' + esc(rm[1]) + '</em>' + (rm[2] ? '<small> \u00b7 ' + esc(rm[2]) + '</small>' : ''); cls = ' tl-rec'; }
  return '<li class="tl-i' + cls + '" data-k="' + e.k + '">' + d + '<div class="tl-m">' + ic + '</div><div class="tl-t">' + t + '</div></li>';
}

/* Dec 2 20:01 (Zale: records and awards as icons; go deep): five marks on the line, our own line icons, cream; gold only for a win */
var ICO = {
  rec: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="10" cy="10" r="2.1" fill="currentColor"/></svg>',
  win: '<svg viewBox="0 0 20 20"><circle cx="10" cy="8" r="4.8" fill="currentColor"/><path d="M7.2 11.6 5.6 18l4.4-2.2 4.4 2.2-1.6-6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  nom: '<svg viewBox="0 0 20 20"><circle cx="10" cy="8" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.2 11.6 5.6 18l4.4-2.2 4.4 2.2-1.6-6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  rank: '<svg viewBox="0 0 20 20"><path d="M4 16V12M10 16V8M16 16V4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
  tv: '<svg viewBox="0 0 20 20"><rect x="2.8" y="4" width="14.4" height="9.6" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M7 17h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
};
function tlKind(p) {
  var k = p[4] || '', t = p[2] || '';
  if (k === 'album' || /^Released /.test(t)) return 'rec';
  if (k === 'award_won' || /^Won\b|\bwon (the )?(best|album of the year|song of the year|artist of the year|emerging|a grammy)/i.test(t)) return 'win';
  if (k === 'award_nom' || /^Nominated\b|\bnominat/i.test(t)) return 'nom';
  if (k === 'chart' || k === 'list' || /billboard|\bno\. ?\d|#\d|riaa|gold|platinum|year-end|best albums/i.test(t)) return 'rank';
  if (k === 'fest' || k === 'festival') return '';
  if (k === 'tv' || /tiny desk|tonight show|late night|late show|colbert|fallon|conan|kimmel|saturday night live|jools|austin city limits/i.test(t)) return 'tv';
  if (k === 'record' || k === 'origin') return 'rec';
  return '';
}
function tlIcon(p) { var k = tlKind(p); return k ? '<span class="tl-ic tl-' + k + '">' + ICO[k] + '</span>' : '<i></i>'; }
// two TV or session spots in one year read as one row
function tvGroup(P) {
  var out = [], by = {};
  P.forEach(function (p) {
    if (tlKind(p) !== 'tv' || p[4] === 'liner') { out.push(p); return; }
    var y = p[0].slice(0, 4);
    if (by[y]) { var g = by[y]; g.parts.push(p[2]); g.p[3] = Math.min(g.p[3], p[3]); if (p[1] < g.p[1]) { g.p[1] = p[1]; g.p[0] = p[0]; } }
    else { by[y] = { p: [p[0], p[1], p[2], p[3], 'tv'], parts: [p[2]] }; out.push(by[y].p); }
  });
  Object.keys(by).forEach(function (y) {
    var g = by[y]; if (g.parts.length < 2) return;
    var names = g.parts.map(function (s) {
      s = s.replace(/^(On|Played an?|Played|Taped)\s+/i, '').replace(/\s+for PBS$/i, '').replace(/\s+concert$/i, '').replace(/\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}$/, '').trim();
      return /^NPR Tiny Desk/i.test(s) ? 'an NPR Tiny Desk' : s;
    }).filter(function (s, i, A_) { return s && A_.indexOf(s) === i; });
    g.p[2] = 'On ' + (names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]);
    g.p[0] = y;
  });
  return out;
}
var TIER_SING = ['clubs', 'halls', 'theaters', 'amphitheaters', 'arenas'];
// the one-line payoff above the timeline (Zale Dec 2: "booked in theaters, 2019; playing arenas by 2024"); shown only when they grew
function tlSummary(V, L) {
  if (!V.length || !L.length) return '';
  var fy = +V[0][0], f0 = fy * 12 + 7, at = null, i;
  for (i = 0; i < L.length; i++) { if (km(L[i][0]) <= f0) at = L[i]; else break; }
  if (!at) at = L[0];
  var t0 = at[3], top = t0, ty = 0, ds = 0, ls = 0;
  L.forEach(function (w) { var m = km(w[0]); if (m > f0 && w[3] > top) { top = w[3]; ty = Math.floor(m / 12); } if (!ds && w[2] === 's') ds = Math.floor(m / 12); if (!ls && w[2] === 'l') ls = Math.floor(m / 12); });
  var a = t0 >= 0 ? 'Booked in ' + TIER_SING[t0] + ', ' + fy + '.' : 'First played Pickathon in ' + fy + '.';
  if (top > t0 && t0 >= 0) return a + ' Playing ' + TIER_SING[top] + ' by ' + ty + '.';
  if (ls) return a + ' A Legend by ' + ls + '.';
  if (ds) return a + ' A Discovery by ' + ds + '.';
  return '';
}
function tlQ(one) {   // Dec 3 (Zale): tapping any of an act's videos plays all of them, starting with that one
  var all = ((A.visits || {})[ACT] || []).map(function (v) { return v[5]; }).filter(Boolean), i = all.indexOf(one);
  return i < 0 ? one : all.slice(i).concat(all.slice(0, i)).join(';;');
}
function actView() {
  var x = A.names.filter(function (n) { return n[1] === ACT; })[0]; if (!x) { ACT = ''; return ''; }
  tlLoad();
  var V = (A.visits || {})[ACT] || [], allq = V.map(function (v) { return v[5]; }).filter(Boolean).join(';;');
  var key = String(x[0]).toLowerCase().replace(/[^a-z0-9]/g, ''), P = tvGroup((TL && (TL[key] || TL[ACT])) || []), L = TLL[key] || TLL[ACT] || [];
  // the best few career points in each stretch (before the first visit, between visits, after the last), in date order
  var vk = V.map(function (v) { return v[0] + '-08'; }), seg = {}, keep = [];
  P.forEach(function (p) { var i = 0; while (i < vk.length && p[1] >= vk[i]) i++; (seg[i] = seg[i] || []).push(p); });
  Object.keys(seg).forEach(function (i) {
    var cap = +i === 0 ? 4 : 6;
    seg[i].map(function (p, j) { return [p, j]; }).sort(function (a, b) { return ((a[0][3] || 3) - (b[0][3] || 3)) || (+i === 0 ? a[1] - b[1] : a[1] - b[1]); })
      .slice(0, cap).forEach(function (x) { keep.push(x[0]); });
  });
  var ev = V.map(function (v) { return { k: v[0] + '-08', v: v }; }).concat(keep.map(function (p) { return { k: p[1], p: p }; }));
  var prev = 'n'; L.forEach(function (w) { if (w[2] !== prev && w[2] !== 'n') ev.push({ k: w[0], c: w[2] }); prev = w[2]; });   // where the line changes color
  var pt = -1; L.forEach(function (w) { var t = w[3] == null ? -1 : w[3]; if (t > pt && t >= 0) ev.push({ k: w[0], r: t, first: pt < 0 }); if (t > pt) pt = t; });   // where they step up a room size
  ev.sort(function (a, b) { var d = km(a.k) - km(b.k); return d || ((a.v ? 0 : a.c ? 1 : a.r != null ? 2 : 3) - (b.v ? 0 : b.c ? 1 : b.r != null ? 2 : 3)); });
  // two columns of about the same height, split at an item boundary, never right next to a photo when it can be helped
  var wt = ev.map(function (e) { return e.v ? 6.6 : (e.c || e.r != null) ? 0.8 : 1 + Math.floor((e.p[2] || '').length / 60) * 0.45; });
  var tot = wt.reduce(function (s, w) { return s + w; }, 0), cut = ev.length, best = 1e9, run = 0;
  if (tot >= 12 && ev.length >= 4) for (var i = 1; i < ev.length; i++) {
    run += wt[i - 1];
    var sc = Math.abs(run - (tot - run)) + (ev[i].v ? 1.6 : 0) + (ev[i - 1].v ? 1.6 : 0);
    if (sc < best) { best = sc; cut = i; }
  }
  var c1 = ev.slice(0, cut), c2 = ev.slice(cut), l1 = { y: '' }, l2 = { y: '' };
  var sum = tlSummary(V, L);
  var lit = x[2] || [], yi = A.years.filter(function (y) { return lit.indexOf(String(y.y)) > -1; }).map(function (y) {   // Dec 3 (Zale): the act's year icons sit beside its name; each opens that year
    return '<a class="ar-ayi" href="#" data-yr="' + y.y + '" aria-label="Pickathon ' + y.y + '"><img alt="" src="' + esc(y.img) + '"><b>' + y.y + '</b></a>'; }).join('');
  var h = '<section class="ar-act"><div class="ar-acth"><h2>' + esc(x[0]) + '</h2><div class="ar-ayis">' + yi + '</div></div>' +
    (sum ? '<p class="tl-sum">' + esc(sum) + '</p>' : '') +
    '<div class="tlw' + (c2.length ? ' two' : '') + '"><svg class="tl-svg" aria-hidden="true"></svg><ol class="tl">' + c1.map(function (e) { return tlItem(e, x, l1); }).join('') + '</ol>' +
    (c2.length ? '<ol class="tl">' + c2.map(function (e) { return tlItem(e, x, l2); }).join('') + '</ol>' : '') + '</div></section>';
  return h;
}
function tlDraw() {
  var w = $('.tlw'); if (!w) return;
  var svg = w.querySelector('.tl-svg'), W = w.getBoundingClientRect(), x = A.names.filter(function (n) { return n[1] === ACT; })[0]; if (!x) return;
  var key = String(x[0]).toLowerCase().replace(/[^a-z0-9]/g, ''), L = TLL[key] || TLL[ACT] || [];
  svg.setAttribute('width', W.width); svg.setAttribute('height', W.height); svg.setAttribute('viewBox', '0 0 ' + W.width + ' ' + W.height);
  var cols = [].slice.call(w.querySelectorAll('.tl')).map(function (ol) {
    var an = [].slice.call(ol.querySelectorAll('.tl-i')).map(function (li) {
      var mk = li.querySelector('.tl-m'), r = mk.getBoundingClientRect(), dot = li.querySelector('.tl-m i, .tl-bd');
      var y = dot ? dot.getBoundingClientRect().top + dot.getBoundingClientRect().height / 2 - W.top : r.top + 14 - W.top;
      return { t: km(li.getAttribute('data-k')), y: y, x: r.left + r.width / 2 - W.left };
    });
    return an;
  }).filter(function (a) { return a.length; });
  if (!cols.length) { svg.innerHTML = ''; return; }
  var stacked = cols.length > 1 && Math.abs(cols[0][0].x - cols[1][0].x) < 2;
  if (stacked) cols = [cols[0].concat(cols[1])];
  function at(t) { var s = null; for (var i = 0; i < L.length; i++) { if (km(L[i][0]) <= t) s = L[i]; else break; } return s; }
  var out = '', ols = w.querySelectorAll('.tl'), foot = (ols[0].getBoundingClientRect().bottom - W.top) + 10;
  var ph = window.innerWidth < 900 ? 0.75 : 1;
  function wAt(t) { var s = at(t); return s && s[3] != null && s[3] >= 0 ? TIW[s[3]] * ph : 2; }   // width steps with the room tier
  cols.forEach(function (an, ci) {
    var X = an[0].x, br = an.map(function (a) { return a.t; }), last = an[an.length - 1];
    var tail = !stacked && cols.length > 1 && ci === 0;   // the left column's line runs on to its foot, where the arc leaves
    L.forEach(function (w_) { var t = km(w_[0]); if (t > an[0].t && t < last.t) br.push(t); });
    for (var k = an[0].t; k < last.t; k += 2) br.push(k);
    br.sort(function (a, b) { return a - b; });
    function yAt(t) { for (var i = 1; i < an.length; i++) if (t <= an[i].t) { var a0 = an[i - 1], a1 = an[i], f = a1.t === a0.t ? 0 : (t - a0.t) / (a1.t - a0.t); return a0.y + (a1.y - a0.y) * f; } return last.y; }
    var P = [];
    br.forEach(function (t) { if (!P.length || P[P.length - 1].t !== t) P.push({ t: t, y: yAt(t) }); });
    if (tail) P.push({ t: last.t, y: foot });
    for (var i = 1; i < P.length; i++) {
      if (P[i].y <= P[i - 1].y) continue;
      var s0 = at(P[i - 1].t), c = s0 ? TLC[s0[2]] : '#4A4345', w0 = s0 ? wAt(P[i - 1].t) / 2 : 1, w1 = s0 ? wAt(P[i].t) / 2 : 1, y0 = P[i - 1].y - 0.4, y1 = P[i].y + 0.4;
      out += '<polygon points="' + [X - w0, y0, X + w0, y0, X + w1, y1, X - w1, y1].map(function (n) { return n.toFixed(1); }).join(' ') + '" fill="' + c + '"/>';
    }
  });
  if (!stacked && cols.length > 1) {   // the faint dotted arc from the foot of the left column up and over to the head of the right one
    var R1 = ols[0].getBoundingClientRect(), R2 = ols[1].getBoundingClientRect();
    var a = { x: cols[0][0].x, y: foot - 8 }, b = cols[1][0], r = 22, g = (R1.right + R2.left) / 2 - W.left, yb = foot + 26, yt = b.y - 46;
    out += '<path d="M' + a.x + ' ' + (a.y + 8) + ' V' + (yb - r) + ' Q' + a.x + ' ' + yb + ' ' + (a.x + r) + ' ' + yb + ' H' + (g - r) + ' Q' + g + ' ' + yb + ' ' + g + ' ' + (yb - r) +
      ' V' + (yt + r) + ' Q' + g + ' ' + yt + ' ' + (g + r) + ' ' + yt + ' H' + (b.x - r) + ' Q' + b.x + ' ' + yt + ' ' + b.x + ' ' + (yt + r) + ' V' + (b.y - 16) +
      '" fill="none" stroke="#6E6668" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/>' +
      '<path d="M' + (b.x - 5) + ' ' + (b.y - 21) + ' L' + b.x + ' ' + (b.y - 14) + ' L' + (b.x + 5) + ' ' + (b.y - 21) + '" fill="none" stroke="#6E6668" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  svg.innerHTML = out;
}
var TLR = 0;
window.addEventListener('resize', function () { clearTimeout(TLR); TLR = setTimeout(function () { if (ACT) tlDraw(); }, 120); });
function home() {
  var h = '', T = A.titles;
  yearRow();
  var _tb = $('.ar-tabs'); if (_tb) _tb.hidden = !!ACT; $('.ar-yrs').hidden = !!ACT; var _yl = $('.ar-yl'); if (_yl) _yl.hidden = !!ACT; $$('.ar-pickrow').forEach(function (r) { r.hidden = !!ACT; }); $$('.ar-pick').forEach(function (r) { r.hidden = !!ACT; });
  el.setAttribute('data-atab', TAB); $$('.ar-tabs [data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === TAB)); });
  /* Dec 4 (Zale): the picker says what it filters and that it can be changed; the label above the switch shows with the tabs */
  var _qq = $('.ar-pick:not(.ar-pick-s) .pk-q'); if (_qq) _qq.textContent = 'What do you want to see?';   /* Dec 6 (Zale): one picker, no Show me switch */
  var _bx = $('.ar-pick:not(.ar-pick-s) .pk'), _wd = $('.ar-pick:not(.ar-pick-s) .pk-a b');
  if (_bx) _bx.setAttribute('data-all', 'Everything'); if (_wd && !(_bx && _bx.classList.contains('set'))) _wd.textContent = TAB === 'series' ? 'Series we filmed' : 'Everything';
  var _q2 = $('.ar-pick-s .pk-q'); if (_q2) _q2.textContent = 'What kind of series?';
  var _b2 = $('.ar-pick-s .pk'), _w2 = $('.ar-pick-s .pk-a b'); if (_b2) _b2.setAttribute('data-all', 'Every series'); if (_w2 && /^(Everything|Every series)$/.test(_w2.textContent)) _w2.textContent = 'Every series';
  var _ct = $('.ar-ctl'); if (_ct) _ct.hidden = !!ACT;
  $$('.ar-pick').forEach(function (pp) { var _pc = pp.querySelector('.pk-c'); if (_pc && !pp.querySelector('.pk-chg')) { var _ch = document.createElement('span'); _ch.className = 'pk-chg'; _ch.textContent = 'Change'; _pc.parentNode.insertBefore(_ch, _pc); } });
    var _lb = $('.ar-lbl'); if (_lb) _lb.hidden = !!ACT;
  var _in = $('.ar-intro'); if (_in) _in.textContent = TAB === 'series' ? 'We have filmed Pickathon for years: whole sets from the stages, sessions at the Slab, the Pumphouse, the Edge and Luna, KEXP recordings at the farm, and comedy and spoken word. Most run year after year. Pick one to see every summer it ran.' : '';   /* Dec 5 panel: the Archive lede already says this */   /* Dec 4 (Zale): the orienting line follows the tab; working words for Copy Review */
  /* Dec 6 (speed): keep the built Bands rows when you leave for Series and put them back on return if nothing was filtered (1.1 s redraw on a phone) */
  var _hm = $('.ar-home'), _nk = (!ACT && TAB !== 'series') ? JSON.stringify([LU, TAGS, YRS, SY]) : '', _f0 = _hm && _hm.firstElementChild;
  if (_f0 && _f0.classList.contains('ar-bands') && _f0.getAttribute('data-k') !== _nk) { BSTASH = { k: _f0.getAttribute('data-k'), n: _f0 }; _hm.removeChild(_f0); }
  if (_nk && BSTASH && BSTASH.k === _nk) { _hm.textContent = ''; _hm.appendChild(BSTASH.n); BSTASH = null; arrows(); return; }
  if (ACT) { h = actView(); }
  else if (TAB === 'series') { if (!A.series) { serLoad(); h = '<p class="ar-none">Loading the series\u2026</p>'; } else { var _L0 = srs().filter(function (s) { return s.id !== 's-most-watched' || SLU === ''; }); var _M = _L0.filter(function (s) { return s.lu === 'music'; }), _N = _L0.filter(function (s) { return s.lu !== 'music'; }), _L = []; if (SLU) _L = _L0; else { var _i = 0; while (_M.length || _N.length) { _i++; if (_N.length && (_i % 3 === 0 || !_M.length)) _L.push(_N.shift()); else _L.push(_M.shift()); } }   /* Dec 4 (Zale): music and non-music mixed, one non-music card in every third place */
    h = _L.length ? scards(_L) : '<p class="ar-none">No series for this pick.</p>'; } }
  else {
    if (!LU || LU === 'music') { CLS.forEach(function (c) { var L = list(c[0]); if (!L.length) return; h += row(c[0], T[c[0]] || c[1], '', L, { play: true, all: true }); }); if (!h) h += '<p class="ar-none">Nothing for this pick yet.</p>'; }
    A.other.forEach(function (g) { if (LU && LU !== g.id) return; var L = olist(g); if (L.length) h += row(g.id, g.label, '', L, { play: true, all: true }); });
  }
  if (_nk) h = '<div class="ar-bands" data-k="' + esc(_nk) + '">' + h + '</div>';
  $('.ar-home').innerHTML = h; fit($('.ar-home')); arrows();
  if (ACT) { tlDraw(); setTimeout(tlDraw, 60); setTimeout(tlDraw, 600); }
}
var SHOWN = 0, CUR = [];
function one(id) {
  pickHome();   /* lift the picker out before the view is redrawn */
  if (id === 'years') { $('.ar-one').innerHTML = '<a class="ar-back" href="#" data-view=""><svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="back" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>Archive</a><section class="ar-row"><div class="ar-rh"><div class="ar-rt"><h2>' + esc(A.titles.years) + ' <span class="ar-count">· ' + A.years.length + '</span></h2></div></div><div class="ar-ywall" role="list">' + years() + '</div></section>'; return; }   /* panel round 2: the year wall on phones too */
  if (/^s-/.test(id)) { var S0 = srs().filter(function (s) { return s.id === id; })[0] || { title: '', items: [] };   // Dec 4 (Zale): a series page = year chips, then each summer with its badge, biggest act first
    var sy = []; S0.items.forEach(function (o) { if (sy.indexOf(String(o.y)) < 0) sy.push(String(o.y)); }); sy.sort().reverse();
    if (id !== 's-most-watched') S0.items.forEach(function (o) { var w = S0.title.toLowerCase(); if (String(o.s || '').trim().toLowerCase() === w) o.s = ''; o.ln = (o.pl && o.pl !== 'Unknown' && w.indexOf(o.pl.toLowerCase()) < 0 ? o.pl : ''); });   /* Dec 5 panel: the series name is the page title, not every card */
    var NSET = (function () { var u = {}; S0.items.forEach(function (o) { u[o.y + '|' + o.n] = 1; }); return Object.keys(u).length; })();
    var pick = SY[id] || '', idx = {}; S0.items.forEach(function (o, i) { idx[o.u] = i; });
    var secs = sy.filter(function (y) { return !pick || pick === y; }).map(function (y) {
      var seenA = {}, it = S0.items.filter(function (o) { if (String(o.y) !== y || seenA[o.n]) return false; seenA[o.n] = 1; return true; }).sort(function (p, q) { return (q.m || 0) - (p.m || 0); });   // one card per act; its tap plays on through the series
      return '<section class="ar-sy' + (it.length > 10 ? ' cap' : '') + '"><h3 class="ar-syh"><img alt="" src="' + esc(badge(y)) + '"><b>' + y + '</b><span>' + it.length + (it.length === 1 ? ' set' : ' sets') + '</span></h3><div class="ar-grid rcs">' + it.map(function (o) { return rc(o, idx[o.u], id); }).join('') + '</div>' + (it.length > 10 ? '<button type="button" class="ar-all" data-all="1">See all ' + y + ' \u00b7 ' + it.length + '</button>' : '') + '</section>'; }).join('');
    var CH = (false && sy.length > 1 ? '<div class="ar-sychips" role="group" aria-label="Pick a summer"><button type="button" class="ar-syc' + (pick ? '' : ' on') + '" data-sy="" data-sid="' + id + '" aria-pressed="' + !pick + '">Every year</button>' + sy.map(function (y) { return '<button type="button" class="ar-syc' + (pick === y ? ' on' : '') + '" data-sy="' + y + '" data-sid="' + id + '" aria-pressed="' + (pick === y) + '"><img alt="" src="' + esc(badge(y)) + '">' + y + '</button>'; }).join('') + '</div>' : '');
    $('.ar-one').innerHTML = '<div class="ar-sb ar-sb-s"><a class="ar-sb-back" href="#" data-view="" aria-label="Back to all series"><svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="back" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>All series</a>' + CH + '</div>' +
      '<section class="ar-row"><div class="ar-rh"><div class="ar-rt"><h2>' + esc(S0.title) + '</h2>' + (SDESC[id] ? '<p class="ar-sd">' + esc(SDESC[id]) + '</p>' : '') + (sy.length ? '<p class="ar-sm">' + NSET + ' sets \u00b7 ' + S0.items.length + ' videos \u00b7 ' + (sy.length > 1 ? sy[sy.length - 1] + ' to ' + sy[0] : sy[0]) + '</p>' : '') + '</div><button type="button" class="ar-play" data-playser="' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg>Play all</button></div></section>' + secs; return; }
  var g = A.other.filter(function (x) { return x.id === id; })[0];
  CUR = g ? olist(g) : list(id); SHOWN = 0;
  var title = g ? g.label : (A.titles[id] || id);
  $('.ar-one').innerHTML = '<a class="ar-back" href="#" data-view=""><svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="back" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>Archive</a>' +
    '<section class="ar-row"><div class="ar-rh"><div class="ar-rt"><h2>' + esc(title) + ' <span class="ar-count">· ' + CUR.length + '</span></h2>' + (TAGS.length ? '<p>' + esc(TAGS.join(' + ')) + '</p>' : '') + '</div>' +
    (CUR.some(function (c) { return c.c; }) ? '<button type="button" class="ar-play" data-playrow="' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8v8l6-4z" fill="currentColor"/></svg>Play all</button>' : '') +
    '</div><div class="ar-sb"><a class="ar-sb-back" href="#" data-view="" aria-label="Back to the Archive"><svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="back" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>Archive</a><div class="ar-sb-pk"></div><div class="ar-sb-p"><span class="ar-sb-n"><b class="ar-seen">0</b> of <i>' + CUR.length + '</i> ' + (LU && LU !== 'music' ? 'acts' : 'bands') + '</span><span class="ar-sb-t"><i class="ar-prog"></i></span></div></div><div class="ar-grid"></div><div class="ar-more" hidden><button type="button">Show more</button></div></section>';
  var pk = $('.ar-pick'); if (pk) $('.ar-sb-pk').appendChild(pk);   // Dec 4 (Zale): See all keeps the picker and a progress count, like the 2027 page
  more(); seen();
}
function pickHome() { var pk = $('.ar-pick'), pr = $('.ar-pickrow'); if (pk && pr && pk.parentNode !== pr) pr.insertBefore(pk, pr.firstChild); }
var SEEN = 0;
function seen() {
  var g = $('.ar-grid'), b = $('.ar-seen'); if (!g || !b || !VIEW || /^s-|^years$/.test(VIEW)) return;
  var cs = $$('.ov', g), h = window.innerHeight || 800, n = 0;
  for (var i = 0; i < cs.length; i++) { if (cs[i].getBoundingClientRect().top < h - 40) n = i + 1; else break; }
  SEEN = Math.max(n, 0); b.textContent = SEEN; var p = $('.ar-prog'); if (p) p.style.width = (CUR.length ? Math.min(100, 100 * SEEN / CUR.length) : 0) + '%';
  if (SEEN >= SHOWN - 4 && SHOWN < CUR.length) more();
}
(function () { var tk = 0; var on = function () { if (tk) return; tk = requestAnimationFrame(function () { tk = 0; seen(); }); };
  window.addEventListener('scroll', on, { passive: true }); try { var sp = document.getElementById('pk-scroll-phone'); if (sp) sp.addEventListener('scroll', on, { passive: true }); } catch (e) {} })();
function more() { var add = CUR.slice(SHOWN, SHOWN + 24); $('.ar-grid').insertAdjacentHTML('beforeend', add.map(card).join('')); SHOWN += add.length; $('.ar-more').hidden = SHOWN >= CUR.length; fit($('.ar-grid')); }
function setView(v, push) {
  VIEW = v || ''; if (VIEW) { el.setAttribute('data-view', VIEW); one(VIEW); } else { el.removeAttribute('data-view'); pickHome(); }
  if (push && VIEW !== 'years' && !/^s-/.test(VIEW)) { try { go('lineup', { keepArch: true, arch: { disc: 'disc', leg: 'leg', deep: 'deep' }[VIEW] || 'all' }); } catch (e) {} }
  try { var s = document.getElementById('pk-scroll-phone') || document.scrollingElement; if (s) s.scrollTop = 0; window.scrollTo(0, 0); } catch (e) {}
}
function fromHash() { var m = /^#\/archive\/(discoveries|legends|deep-cuts)/.exec(location.hash); var v = m ? { discoveries: 'disc', legends: 'leg', 'deep-cuts': 'deep' }[m[1]] : ''; if (v !== VIEW) setView(v, false); }
function arrows() { $$('.ar-row').forEach(function (r) { var t = $('.ar-track', r), b = $$('.ar-arr button', r); if (!t || b.length < 2) return; b[0].disabled = t.scrollLeft < 8; b[1].disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 8; }); }

/* search: bands only (Dec 5, Zale: no year search) */
var IN = $('.ar-sch input'), RES = $('.ar-res'), LIVE = $('.ar-sr');
function yrs(L) { L = L || []; return L.length <= 3 ? L.join(', ') : L[0] + ' – ' + L[L.length - 1] + ' · ' + L.length + ' summers'; }
function words(n) { return String(n || '').split(/[\s&,/+\-]+/).map(fold).filter(Boolean); }
function search() {
  RES.classList.remove('ar-hint'); IN.removeAttribute('aria-describedby'); var q = IN.value.trim(), f = fold(q); if (!f && ACT) { ACT = ''; home(); }
  if (ACT && q === (((A.names.filter(function (n) { return n[1] === ACT; })[0] || [])[0]) || '')) return;
  if (!f) { RES.hidden = true; RES.innerHTML = ''; IN.setAttribute('aria-expanded', 'false'); if (LIVE) LIVE.textContent = ''; return; }
  var out = [];
  // Dec 2 (Zale: search by artist or year): digits find a year ("2014", "14", "201"), 
  if (/^\d{2,4}$/.test(q)) { RES.innerHTML = '<p id="ar-hint">Search is for bands. To see a summer, tap its year below.</p>'; RES.classList.add('ar-hint'); RES.hidden = false; IN.setAttribute('aria-expanded', 'false'); IN.setAttribute('aria-describedby', 'ar-hint'); if (LIVE) LIVE.textContent = 'Search is for bands. To see a summer, tap its year below.'; return; }   // Dec 3 (Zale): a year filter only repeats the year page's Begin here
  var hit = [], pre = [];
  A.names.forEach(function (x) { var k = fold(x[0]), k2 = k.replace(/^the/, ''); if (k.indexOf(f) === 0 || k2.indexOf(f) === 0) pre.push(x); else if (words(x[0]).some(function (w) { return w.indexOf(f) === 0; })) hit.push(x); });   /* names and word starts only (panel: 'sha' found Aldous Harding) */
  pre.concat(hit).slice(0, 8).forEach(function (x) { out.push('<a href="#" data-act="' + esc(x[1]) + '"><span>' + esc(x[0]) + '</span><i>' + esc(yrs(x[2])) + '</i></a>'); });
  RES.innerHTML = out.length ? out.join('') : '<p>' + 'No band by that name in the Archive.' + '</p>'; RES.hidden = false; IN.setAttribute('aria-expanded', 'true'); if (LIVE) LIVE.textContent = out.length ? out.length + (out.length === 1 ? ' match' : ' matches') : 'No matches';
}
IN.addEventListener('input', search);
IN.addEventListener('keydown', function (e) { if (e.key === 'Escape') { RES.hidden = true; IN.setAttribute('aria-expanded', 'false'); return; } var L = $$('a', RES); if (!L.length) return; var i = L.indexOf(root.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); (L[i + 1] || L[0]).focus(); } if (e.key === 'Enter' && i < 0) { e.preventDefault(); L[0].click(); } });
RES.addEventListener('keydown', function (e) { var L = $$('a', RES), i = L.indexOf(root.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); (L[i + 1] || L[i]).focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); (L[i - 1] || IN).focus(); } if (e.key === 'Escape') { RES.hidden = true; IN.focus(); } });
docOn('click', function (e) { var p = e.composedPath ? e.composedPath() : []; if (p.indexOf($('.ar-sch')) < 0) RES.hidden = true; }, true);

el.addEventListener('click', function (e) {
  var t = e.target, b;
  if ((b = t.closest('[data-act]'))) { e.preventDefault(); e.stopPropagation(); ACT = b.getAttribute('data-act'); YRS = []; RES.hidden = true; IN.value = ((A.names.filter(function (n) { return n[1] === ACT; })[0] || [])[0]) || ''; if (VIEW) setView('', true); home(); return; }
  if ((b = t.closest('[data-clr]'))) { e.preventDefault(); if (b.getAttribute('data-clr') === 'a') ACT = ''; else YRS = []; home(); if (VIEW) one(VIEW); return; }
  if ((b = t.closest('[data-tab]'))) { e.preventDefault(); TAB = window.__arcTab = b.getAttribute('data-tab'); if (VIEW) setView('', !/^s-/.test(VIEW)); home(); return; }   /* Dec 6 (speed): a series page never changed the address, so leaving it needs no full re-render */
  if ((b = t.closest('.yb-all'))) { e.preventDefault(); e.stopPropagation(); window.__arcYall = !window.__arcYall; yearRow(); return; }
  if ((b = t.closest('[data-ypick]'))) { e.preventDefault(); e.stopPropagation(); var yv = b.getAttribute('data-ypick');
    try { go('past', { y: yv }); } catch (x) {} return; }   // Dec 2 22:17 (Zale): a year icon always opens that year's page
  if ((b = t.closest('[data-pq]'))) { e.preventDefault(); var pq = b.getAttribute('data-pq').split(';;').map(function (s) { var p = s.split('|'); return { u: p[0], c: p[1] || '' }; }); try { window.__pkRadio(pq, b.getAttribute('data-pqt') || ''); } catch (x) {} return; }
  if ((b = t.closest('.ar-sy [data-all]'))) { e.preventDefault(); var sc = b.closest('.ar-sy'); sc.classList.remove('cap'); b.remove(); return; }
  if ((b = t.closest('[data-sy]'))) { e.preventDefault(); SY[b.getAttribute('data-sid')] = b.getAttribute('data-sy'); one(b.getAttribute('data-sid')); return; }
  if ((b = t.closest('[data-playser],[data-rs]'))) { e.preventDefault(); e.stopPropagation(); var sid = b.getAttribute('data-playser') || b.getAttribute('data-rs'), st = +(b.getAttribute('data-ri') || 0);
    var S1 = srs().filter(function (s) { return s.id === sid; })[0]; if (!S1) return; var L1 = S1.items.slice(st).concat(S1.items.slice(0, st));
    try { window.__pkRadio(L1.map(function (o) { return { u: o.u, c: o.n + (o.s ? ' · ' + o.s : '') + ' · Pickathon ' + o.y }; }), S1.title); } catch (x) {} return; }
  if ((b = t.closest('[data-lu]'))) { e.preventDefault(); var v = b.getAttribute('data-lu'); LU = LU === v ? '' : v; TAGS = []; chips(); if (VIEW) setView('', true); home(); return; }
  if ((b = t.closest('[data-tag]'))) { e.preventDefault(); var tg = b.getAttribute('data-tag'); TAGS = TAGS[0] === tg ? [] : [tg]; chips(); home(); if (VIEW) one(VIEW); return; }
  if ((b = t.closest('a[data-view]'))) { e.preventDefault(); e.stopPropagation(); var _nv = b.getAttribute('data-view'); setView(_nv, !(/^s-/.test(VIEW) && !_nv)); if (!_nv && TAB === 'series') home(); return; }   /* Dec 6 (speed): back from a series page to the series list redraws only the list */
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
(function () { var b2 = $('.ar-pick-s .pk'); var _pi = b2 && b2.querySelector('.pk-in'); if (_pi) _pi.setAttribute('aria-label', 'What kind of series?'); if (b2 && typeof pkPick === 'function') pkPick(b2, { flat: true, q: 'What kind of series?', one: 'series', many: 'series', count: function (lu) { return (A.series || []).filter(function (s) { return !lu ? true : (s.lu === lu && s.id !== 's-most-watched'); }).length; }, apply: function (lu) { SLU = lu; if (VIEW) setView('', true); home(); } }); })();
(function () { var bx = $('.ar-pick:not(.ar-pick-s) .pk'); if (!bx || typeof pkPick !== 'function') return;
  pkPick(bx, {
    count: function (lu, p) { var n = 0, f = function (c) { return !p.length || p.some(function (t) { return (c.g || []).indexOf(t) >= 0; }); };
      if (lu === 'series') { if (!A.series) { serLoad(); return 18; } var _k = p.map(function (x) { return x.toLowerCase(); }); return A.series.filter(function (s) { return _k.length ? (_k.indexOf(s.lu) > -1 && s.id !== 's-most-watched') : true; }).length; }
      if (!lu || lu === 'music') CLS.forEach(function (k) { n += (A.rows[k[0]] || []).filter(lu === 'music' ? f : function () { return true; }).length; });
      A.other.forEach(function (g) { if (!lu || lu === g.id) n += g.items.filter(lu === g.id ? f : function () { return true; }).length; });
      return n; },
    apply: function (lu, p) { if (lu === 'series') { TAB = window.__arcTab = 'series'; SLUS = p.map(function (x) { return x.toLowerCase(); }); SLU = ''; LU = ''; TAGS = []; if (VIEW) setView('', !/^s-/.test(VIEW)); serLoad(); home(); return; }
      if (TAB === 'series') { TAB = window.__arcTab = 'acts'; if (VIEW && /^s-/.test(VIEW)) setView('', false); }
      LU = lu; TAGS = p.slice(); var stay = VIEW && ((/^(disc|leg|deep)$/.test(VIEW) && (!LU || LU === 'music')) || A.other.some(function (g) { return g.id === VIEW && g.id === LU; })); if (stay) { home(); one(VIEW); return; } if (VIEW) setView('', true); home(); }   // Dec 4: picking in See all refilters in place
  });
})();
home(); fromHash();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { $$('.ov-n').forEach(function (n) { n.removeAttribute('data-f'); n.style.fontSize = ''; n.classList.remove('two'); }); fit(el); });
