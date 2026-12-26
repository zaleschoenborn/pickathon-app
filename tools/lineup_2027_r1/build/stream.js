/* Streaming home (design/streaming-home-dec7; Zale approved the mockups Dec 7 2026). Replaces the Archive screen (#arc).
   A series is a show, a festival year a season, a song an episode. Runs inside the Lineup shadow root: root, docOn, go.
   Data: stream.py (short keys; see its docstring). The old Archive code (arc.js) stays in the build behind STREAM_HOME. */
var D = __STREAM__;
var el = root.getElementById('arc'); if (!el) return;
var $ = function (s, p) { return (p || el).querySelector(s); }, $$ = function (s, p) { return [].slice.call((p || el).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function fold(s) { try { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); } catch (e) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); } }
var CW = { D: 'Discovery', L: 'Legend', C: 'Deep cut' }, E = D.e, SH = D.sh, AR = D.ar;
/* Dec 25 (Zale 15:17: "everything on the Watch page should have that kind of preview"): the films with a page clip, by video. build/reel_clips.py writes this
   line from the files in previews/; reel_<VID>.mp4 is wide, reel_<VID>-tall.mp4 upright, each with its own first frame as .webp */
var RC = {"0w5Y-ivIp8c":"VID-000965","1257565418":"VID-007776","1257567318":"VID-007796","1257573477":"VID-007842","1257581996":"VID-007889","1257583035":"VID-007893","1257583827":"VID-007896","1257585512":"VID-007904","1257593177":"VID-007931","1257593979":"VID-007934","1257596946":"VID-007955","1257598068":"VID-007960","1257598470":"VID-007963","1257603975":"VID-007996","1257608397":"VID-008029","1257610062":"VID-008056","1257614268":"VID-008114","1257614693":"VID-008115","1257617099":"VID-008144","146729307":"VID-005978","162892294":"VID-005907","168410911":"VID-005892","174066296":"VID-005872","195068501":"VID-005560","238163851":"VID-005088","242153877":"VID-005069","259738590":"VID-004991","262475561":"VID-004977","265086639":"VID-004965","266935637":"VID-004954","273380257":"VID-004932","295473954":"VID-004476","318089516":"VID-004384","320851482":"VID-004380","338328238":"VID-004305","365095784":"VID-003905","381219573":"VID-003859","762797311":"VID-001539","845154760":"VID-001730","87837426":"VID-000481"};
var RCV = {}; for (var rk in RC) RCV[RC[rk]] = 1;
function rcOf(u) { return RC[String(u || '').split('/')[0].slice(1)] || ''; }
function rcTall() { return innerWidth / innerHeight < .72; }
/* Dec 18 (Zale 03:29: enough previews): Video Catalog's stage-show tile clips (video_catalog-177, watch_previews_dec18) and the Viagra Boys
   hero clip (video_catalog-176, it existed under the YouTube twin id). Lineup & Watch carries these into stream data at its next build. */
var SHPV = { 'Woods Stage': { v: 'VID-001604', u: 'Y5TuoDz3fLPo', c: 'Goth Babe · Encinitas · Pickathon 2022' },
  'Paddock': { v: 'VID-001875', u: 'Y5QAwB6BnWmA', c: 'Being Dead · Van Goes · Pickathon 2025' },
  'Grove': { v: 'VID-001567', u: 'YUQCR9p7qFRc', c: 'Deeper · Lake Song · Pickathon 2022' },
  'Cherry Hill': { v: 'VID-002252', u: 'YAUc4VD8Z6RQ', c: 'S.G. Goodman · All My Love Is Coming Back To Me · Pickathon 2022' },
  'Galaxy Barn': { v: 'VID-003905', u: 'V365095784', c: 'Viagra Boys · Down in the Basement · Pickathon 2019' },
  'Lucky Barn': { v: 'VID-000965', u: 'Y0w5Y-ivIp8c', c: 'Billy Strings · Pickathon 2015' },
  'Windmill': { v: 'VID-001730', u: 'V845154760/53a3d39231', c: 'Yasmin Williams · Guitka · Pickathon 2022' },
  'Treeline Stage': { v: 'VID-002441', u: 'YjTjc9Z0SzDU', c: 'Big Thief · Real Love · Pickathon 2017' },
  'Starlight Stage': { v: 'VID-002397', u: 'Ye6ljiAT1FmY', c: 'Ty Segall · Caesar · Pickathon 2017' },
  'Mt Hood Stage': { v: 'VID-001245', u: 'YkD1gH_fnQzk', c: 'Dinosaur Jr. · Goin Down · Pickathon 2017' },
  /* Dec 25 (design_studio-1266): these two had no clip on the tile, and On The Farm's tile was a Woods Stage photo */
  'On The Farm Sessions': { v: 'VID-001620', u: 'V750090823/b506cb2993', c: 'Hurray For The Riff Raff · Pickathon 2022' } };
/* The four series with no clip open on a still of the tile's act. The tile's own picture is 480 to 640 px, too soft for a full screen, so this is the sharp one, keyed by the episode: a new tile act falls back to its own picture. */
var OPENPIC = { 'Ypvd8D3AHwJY': ['y:pvd8D3AHwJY/maxres2', '42% 40%'], 'V1257610062/0b9ae82abb': ['tools/lineup_2027_r1/img/reels/VID-008056.jpg', '50% 40%'],
  'V1257608397/475d4ed3b7': ['y:J7d0WdJx9nw/maxres2', '47% 26%'], 'V266935637/91aa96d886': ['tools/lineup_2027_r1/img/reels/VID-004954.jpg', '50% 40%'] };
/* Dec 25 (Zale 20:00: "Why are you not using pictures for thumbnails? That's the rule, we have photo catalog photos for almost all. We already had them picked"):
   a series tile and its opening screen show Photo Catalog's ranked photo of that act at that place that summer; the silent clip plays over it. A video frame
   shows only where the catalog has no photo of the act there (Bunny Glade, Laugh, Spoken, Imagine, Curation, Seriously?, My Pickathon).
   p = where the subject sits in an upright cut. v, u, c = the clip's film, the episode and its words. This replaces the Dec 18 line that put the clip's own frame over the photo. */
var OPENPHO = {
  'Galaxy Barn': { f: 'PHO-0010341', p: '88% 40%' }, 'Woods Stage': { f: 'PHO-0016504', p: '54% 40%' }, 'Lucky Barn': { f: 'PHO-0001869', p: '24% 40%' }, 'Paddock': { f: 'PHO-0032997', p: '76% 40%' },
  'Cherry Hill': { f: 'PHO-0016518', p: '71% 40%' }, 'Grove': { f: 'PHO-0016764', p: '50% 22%' }, 'Treeline Stage': { f: 'PHO-0005125', p: '50% 40%' }, 'Mt Hood Stage': { f: 'PHO-0055540', p: '54% 60%' },
  'Windmill': { f: 'PHO-0016792', p: '60% 40%' }, 'On The Farm Sessions': { f: 'PHO-0013190', p: '56% 40%' }, 'Edge Sessions': { f: 'PHO-0013028', p: '84% 50%' },
  'Starlight Stage': { f: 'PHO-0007882', p: '50% 22%', v: 'VID-004380', u: 'V320851482/e58071a88a', c: 'Rising Appalachia · St. James Infirmary · Pickathon 2018' },
  'Slab Sessions': { f: 'PHO-0005053', p: '55% 60%', v: 'VID-004991', u: 'V259738590/fd64f32d54', c: 'Ty Segall · Warm Hands · Pickathon 2017' },
  'Pumphouse Sessions': { f: 'PHO-0007431', p: '0% 40%', v: 'VID-004384', u: 'V318089516/fa31b3d9f7', c: 'Hailu Mergia · Yene Mircha · Pickathon 2018' },
  'Old Growth Sessions': { f: 'PHO-0012635', p: '33% 40%', v: '', u: 'YAEAvcJ6u-I0', c: 'The Marías · Loverboy · Pickathon 2019' },
  'Luna Sessions': { f: 'PHO-0007753', p: '50% 40%', v: '', u: 'V313073984/0bb983e95a', c: 'Overcoats · Pickathon 2018' } };
SH.forEach(function (s) { var o = OPENPHO[s.t]; if (!s.pv && SHPV[s.t]) s.pv = SHPV[s.t]; if (o && o.u) s.pv = { v: o.v, u: o.u, c: o.c };
  if (o) { s.im = 'tools/lineup_2027_r1/img/open/' + o.f + '.jpg'; s.po = o.p; } else if (s.pv && s.pv.v && (!s.im || s.im.slice(0, 2) === 'y:' || s.t === 'My Pickathon')) { s.im = 'tools/lineup_2027_r1/previews/' + (RCV[s.pv.v] ? 'reel_' + s.pv.v + '.webp' : 'preview_' + s.pv.v + '.jpg'); s.po = '50% 40%'; } });
E.forEach(function (e) { if (/^(full performance|song\?)$/i.test(e[2] || '')) e[2] = ''; });   /* Dec 25 (design_studio-1277, video_catalog-239): placeholders, not songs */
(D.h || []).forEach(function (h) { if (!h.pv && h.n === 'Viagra Boys') h.pv = 'hero_VID-002307'; });
var NONMUSIC = function (sh) { return SH[sh].k === 'orig' || SH[sh].k === 'more'; };
function vurl(u) { return u.charAt(0) === 'Y' ? 'https://www.youtube.com/watch?v=' + u.slice(1) : u.charAt(0) === 'V' ? 'https://vimeo.com/' + u.slice(1) : u; }
/* round 15 (Zale Dec 7 17:25): a video's picture comes from its own listing. A YouTube thumbnail is often the uploader's photo from
   another stage, so YouTube episodes show frame 2, taken from the middle of the video itself (maxres2, else mq2). */
function iurl(im) { return !im ? '' : im.slice(0, 2) === 'y:' ? 'https://i.ytimg.com/vi/' + im.slice(2) + (im.indexOf('/') > 0 ? '.jpg' : '/maxres2.jpg') : im.indexOf('/') >= 0 ? im : 'tools/lineup_2027_r1/img/' + im; }
function band(e) { var t = e[1] || (e[8] >= 0 ? AR[e[8]][0] : ''); return t && t.normalize ? t.normalize('NFC') : t; }   /* Dec 20 (ds-801 #8): 'The Mari\u0301as' stored as I + combining accent drew a broken accent in the display face */
function yl(y) { return 'Pickathon ' + y; }
function cap(e) { return [band(e), e[2], yl(e[3])].filter(Boolean).join(' · '); }
function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
var RING = '<span class="sx-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9.2 6.6v10.8l8.6-5.4z" fill="#fff"/></svg></span>';
var ICON = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><g data-pki="search" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="10.7" cy="10.7" r="6.4"/><path d="M15.5 15.5 20.5 20.5"/></g></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="back" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>',
  filt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><g data-pki="filter" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 8h8M17 8h3.5M3.5 16H7M12.5 16h8"/><circle cx="14.2" cy="8" r="2.6"/><circle cx="9.8" cy="16" r="2.6"/></g></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>',
  shuf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="shuffle" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 7h3.6l8.8 10h4.8M3 17h3.6l2.5-2.8M12.9 9.8 15.4 7h4.8"/><path d="M17.8 4.4 20.4 7l-2.6 2.6M17.8 14.4l2.6 2.6-2.6 2.6"/></g></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};
/* lists that a tap can play from: id -> [episode index, ...] */
var LISTS = {}, LN = 0;
function list(ix) { var id = 'l' + (++LN); LISTS[id] = ix; return id; }
/* Dec 9 (Zale: the player should read like a Netflix show): the player gets the show's name and line, the season and its story */
/* Dec 10 (Zale: one forward link per video, system back only): a series video links to its artist's page when that page exists; the player steps out through __pkRadioLeave so Back returns to it */
function seaLink(M) {
  var t = M; if (!t || !t.a || !window.__pkHasAct || !window.__pkOpenAct || !window.__pkHasAct(t.a)) return null;
  return { t: t.a + ' at Pickathon', s: 'Artist', key: 'act:' + fold(t.a), go: function () { window.__pkRadioLeave(function () { window.__pkOpenAct('', t.a, t.y); }); } };
}
/* Dec 10: the artist player asks for a series season by series name and year ("More from Slab Sessions 2018"); null when this build has no such season */
window.__pkSeason = function (vn, y) {
  var n = fold(String(vn || '').replace(/\s*Sessions?$/i, '')), sh = -1;
  SH.forEach(function (s, i) { if (sh < 0 && fold(String(s.t || '').replace(/\s*Sessions?$/i, '')) === n) sh = i; });
  if (sh < 0 || !y) return null;
  var ix = showEps(sh, String(y)); if (!ix.length) return null;
  var keep = [CUR, VIEW]; CUR = { sh: sh, y: String(y) }; VIEW = 'show';
  var r = { list: toL(ix), label: SH[sh].t + ' \u00b7 ' + yl(y), yr: seasonYr(), ctx: seaCtx() };
  CUR = keep[0]; VIEW = keep[1];
  return r;
};
function seaCtx() {
  var chan = VIEW === 'chan', c = chan ? chanOf(CHC.id) : (CUR && SH[CUR.sh]) || null; if (!c) return null;
  var y = chan ? CHC.y : CUR.y, sea = chan ? (c.hk || {})[y] : (c.sea || {})[y];
  var nEp = 0; if (!chan) years(CUR.sh).forEach(function (yy) { nEp += showEps(CUR.sh, yy).length; }); else chanYears(CHC.id).forEach(function (yy) { nEp += chanEps(CHC.id, yy).length; });
  var yy = String(y || '').slice(-2), cov = (D.yrs || []).some(function (r) { return r[0] === String(y); }) ? 'tools/lineup_2027_r1/img/summers/y' + yy + '-summer-cover-600.webp' : '';
  return { cue: CUE, hero: chan ? '' : ((c.hi || c.im) ? iurl(c.hi || c.im) : ''), heroPo: chan ? '' : (c.ph || c.po || ''), heroA: chan || c.he == null ? '' : band(E[c.he]), heroS: chan || c.he == null ? '' : (E[c.he][2] || ''), heroY: chan || c.he == null ? '' : (E[c.he][3] || ''),   /* the series' own photo (Zale 22:08: never an act on another stage) */ kick: chan ? '' : kicker(c), key: 'ser:' + c.t + '|' + y, cr: chan ? '' : credit(CUR.sh, y), link: seaLink, cover: cov, chan: chan, icon: chan ? '' : (SERMARK[c.t] ? 'tools/lineup_2027_r1/img/series_svg/gold/' + SERMARK[c.t] + '.svg' : ''), seasons: chan ? chanYears(CHC.id).length : years(CUR.sh).length, episodes: nEp, show: c.t, line: chan ? (c.sub || '').trim() : (c.ln || c.sub || ''), y: y, h: sea && sea.h || '', r: sea && sea.r || '', desc: sea && sea.h ? sea.h + (sea.r ? ' ' + sea.r : '') : '' };
}
/* Dec 9 (Zale: blank "Next" tiles under the player): every song carries its band, song, year and Watch picture, so Up Next never depends on the site's video list knowing the clip */
/* Dec 9 (Zale): one episode format everywhere: class above the band, the band, the song, then the series it came from with the series logo (neighborhood icons for now; Artwork is gathering the series logos) */
/* Travis's 2015 channel marks (Artwork, work/artwork/series_logos_dec09): img/series/<key>-icon.png and -lockup.png, cream for dark backgrounds */
var SERMARK = { 'Slab Sessions': 'slab', 'Edge Sessions': 'edge', 'Pumphouse Sessions': 'pumphouse', 'On The Farm Sessions': 'on_the_farm', 'Seriously?': 'seriously', 'Spoken': 'spoken', 'Logging Road Sessions': 'logging_road', 'My Pickathon': 'my_pickathon', 'Woods Stage': 'woods_stage', 'Mt Hood Stage': 'mountain_stage', 'Lucky Barn': 'lucky_barn', 'Galaxy Barn': 'galaxy_barn', 'Treeline Stage': 'treeline_stage', 'Starlight Stage': 'starlight_stage', 'Bunny Glade': 'bunny_glade', 'A Concert A Day': 'a_concert_a_day', 'Curation': 'curation', 'Laugh': 'laugh', 'Imagine': 'imagine', 'Old Growth': 'old_growth', 'Luna': 'luna' };
function serLockup(t) { var k = SERMARK[t]; return k ? 'tools/lineup_2027_r1/img/series/' + k + '-lockup.png' : ''; }
var SERLOGO = { slab: 'slab', pumphouse: 'pumphouse', galaxy: 'galaxy', lucky: 'lucky', woods: 'woods', windmill: 'windmill', grove: 'grove', paddock: 'paddock', cherryhill: 'cherry_hill', courtyard: 'courtyard', curation: 'curation', orchard: 'orchard', coyote: 'coyote', refuge: 'refuge' };
function serLogo(n, alt) { if (SERMARK[n]) return '<img class="sx-sl" loading="lazy" alt="" aria-hidden="true" src="tools/lineup_2027_r1/img/series_svg/gold/' + SERMARK[n] + '.svg">'; if (alt && SERMARK[alt]) n = alt; var k = String(n || '').toLowerCase().replace(/\s*(sessions?|stage|barn|series)\s*$/, '').replace(/[^a-z]/g, ''); var f = SERLOGO[k] || (window.__pkSerLogo || {})[n]; return f ? '<img class="sx-sl" loading="lazy" alt="" aria-hidden="true" src="' + (f.indexOf('/') >= 0 ? f : 'nb-logos/pt-icon-' + f + '.png') + '">' : ''; }
function toL(ix) { return ix.map(function (i) { var e = E[i]; return { u: vurl(e[0]), c: cap(e), k: null, a: band(e), s: e[2] || '', y: e[3] || '', th: e[5] ? iurl(e[5]) : '', po: e[6] || '', ep: 0, vn: e[9] && e[9] !== '_' ? e[9] : ((SH[e[7]] || {}).t || '').replace(/^_$/, ''), si: (function () { var t = (SH[e[7]] || {}).t, k = SERMARK[t] || SERMARK[e[9]]; return k ? 'tools/lineup_2027_r1/img/series_svg/gold/' + k + '.svg' : ''; })() }; }); }
/* round 17 (Zale Dec 7 22:20): while a season plays, the player carries a season strip (years of this show or channel) so a viewer can move to another season without closing */
function seasonYr() {
  var chan = VIEW === 'chan', ys = chan ? chanYears(CHC.id) : (CUR && (VIEW === 'show' || POP()) ? years(CUR.sh) : []);
  if (ys.length < 2) return null;
  /* Dec 12 (Zale, phone season cards): peek at a season without switching to it: episode count, hook and a picture from its own episodes */
  var pkC = chan ? CHC.id : null, pkS = chan ? null : CUR.sh;
  var peek = function (y) {
    var ix = chan ? chanEps(pkC, y) : showEps(pkS, y), c = chan ? chanOf(pkC) : SH[pkS], sea = chan ? (c.hk || {})[y] : (c.sea || {})[y], L = toL(ix), t = null;
    if (sea && sea.p) t = { th: iurl(sea.p[0]), po: sea.p[1] };   /* Dec 12: the season's own picture, chosen at build time by the picture rule */
    L.forEach(function (q) { if (!t && q.th && q.th.indexOf('ytimg') < 0) t = q; }); t = t || L[0] || {};
    return { n: ix.length, h: (sea && sea.h) || '', th: t.th || '', po: t.po || '' };
  };
  return { ys: ys, cur: chan ? CHC.y : CUR.y, peek: peek, pick: function (y) {
    var ix, lab;
    if (chan) { CHC.y = y; ix = chanEps(CHC.id, y); lab = CHC.t + ' · ' + yl(y); drawChan(); }
    else { if (!CUR || CUR.sh !== pkS) CUR = { sh: pkS, y: y };   /* Dec 12: a season opened from the artist player has no Watch show open */
      CUR.y = y; var gp = $('.sx-gl'); if (gp) gp._pick = 1; ix = showEps(CUR.sh, y); lab = SH[CUR.sh].t + ' · ' + yl(y); try { drawSeason(); } catch (e) {} }
    window.__sxQ = { sh: lab, y: y, ix: ix };
    return { list: toL(ix), label: lab, yr: seasonYr(), ctx: seaCtx() };
  } };
}
function play(ix, label, yrOK, at) {
  var L = toL(ix);
  if (!L.length) return;
  if (NOW) stopPv(NOW);
  try { if (window.__pkRadio) window.__pkRadio(L, label || '', true, yrOK ? seasonYr() : null, yrOK ? seaCtx() : null, at || 0);   /* nm: a Watch list plays exactly its songs, never other years' */ else if (window.__pkPlayVid) { var q0 = L[at || 0] || L[0]; window.__pkPlayVid(q0.u, q0.c); } } catch (x) {}
}
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/* Dec 18 (Zale 03:21: faces not centered in many crops): tile crops checked by face detection plus an eye on each one (Design Studio,
   work/design_studio/face_crops_dec18). Only crops that hid or cut the lead's face are here; Video Catalog / Photo Catalog take these
   into their poster crops at the next build (design_studio-525) and this map then goes. */
var POFIX = { 'y:ZU_OAC9pOZo': '5% 50%', 'y:Q-NxgP_vDwE': '0% 40%', 'y:kjLYlRMBu70': '95% 30%', 'y:9rpgQBctLP4': '26% 40%', 'y:iHjl2ncwx04': '12% 55%',
  'y:ca4gedDhgPM': '88% 43%', 'f1983f5549c7.jpg': '76% 40%', '09f556ae10d8.jpg': '50% 16%', '6ef2d0da1087.jpg': '50% 13%' };
function pofix(im, po) { if (!im) return po; var k = im.slice(0, 2) === 'y:' ? im.split('/')[0] : im.split('/').pop(); return POFIX[k] || po; }
/* Dec 26 (site_build-564): the front page's photos have lighter copies in img/w/, the same whole frame at the size a tile needs (build/tile_small.py) */
var WBS = '039733ad0806 03eebb1a5896 050b2ef020af 08e97fb37bb6 09f556ae10d8 0a0c94f6455a 0ce972f3e62b 0e8fe6840ab2 11b224a89ccd 1e061ead8e4b 212df3c15bb4 22717b1c1020 34e6ca349533 3b176bde716e 3e4f00ba7222 416bf5d62a1f 428a9895950c 4352da9cf159 482b2f03dda1 487ba9a18dd4 4974c1a8d313 4d27ff1c044e 5d30ecaa3bbe 6331500687ce 642b730d2f08 6b43c8324512 6c256730afbe 6d8a84d3979c 6e449197bd90 7433c0fb8882 7863e18f5a34 7feb5431a646 8004a0ffe1ca 8004d1687767 82b82e9307ff 83a383e21d72 85e67ee284c3 8602fafdbc3d 879e9ef9b5c3 89d3d9f9d7dd 8a8ffbed6c44 8b7867433ac3 8ccfafac2162 900de0c9a326 92760a2bfc09 935fd2a3053f 94790ebcd9cf 95569e00358b 9b87b85685e4 9e387fb325b1 a26c8e28ff26 a2bee40480e4 b0b573b587e4 b2d2cb844c54 b7543963bb7e c0ed6d0972d4 c1ffe45fa3e8 c623278efc0b c8df08ed2ee7 ca9052c5adf7 cccd27aec67f ce06ad3f3d65 d0b5fdf2531a d1de617791c5 d69f2344c684 da756f938a8d da7859bbe354 dc296795f6a5 e225778bd402 e5ccb6ec5f4d ea8b4c0a2dd7 ec512827d0c7 ec526c3d293d effbf82a69ec f2f27014417f fad50422a40f fd709bb76295 fe8e8133f180 PHO-0001869 PHO-0005053 PHO-0005125 PHO-0007431 PHO-0007753 PHO-0007882 PHO-0010341 PHO-0012635 PHO-0013028 PHO-0013190 PHO-0016504 PHO-0016518 PHO-0016764 PHO-0016792 PHO-0032997 PHO-0055540 PHO-0022149';
function wb(im) { var k = im && im.slice(0, 2) !== 'y:' && im.slice(-4) === '.jpg' ? im.split('/').pop().slice(0, -4) : ''; return k && (' ' + WBS + ' ').indexOf(' ' + k + ' ') >= 0 ? 'tools/lineup_2027_r1/img/w/' + k + '.webp' : iurl(im); }
function pic(im, po, lazy, cls) {
  po = pofix(im, po);
  var yt = im && im.slice(0, 2) === 'y:';   /* YouTube stills are 4:3 with the video letterboxed: the yt class zooms the bars away */
  return im ? '<img' + (lazy === false ? ' fetchpriority="high"' : ' loading="lazy"') + ' alt="" src="' + esc(lazy === false ? iurl(im) : wb(im)) + '"' + (yt ? ' data-fb="https://i.ytimg.com/vi/' + esc(im.slice(2).split('/')[0]) + '/mq2.jpg"' : '') + (po ? ' style="object-position:' + esc(po) + '"' : '') + ((cls || yt) ? ' class="' + ((cls || '') + (yt ? ' yt' : '')).trim() + '"' : '') + '>' : '';
}
/* the episode picture: photo, else a designed tile with the show's name */
/* Dec 9 (Zale, copy_review-24): content partners get a credit on the card, where the class word used to sit; words are Copy Review's */
function credit(sh, y) { var t = SH[sh] ? SH[sh].t : '', n = +y;
  if (t === 'Bunny Glade' || (t === 'Old Growth Sessions' && n === 2015)) return 'With KEXP';
  if ((t === 'Pumphouse Sessions' && n >= 2010 && n <= 2015) || (t === 'Edge Sessions' && n === 2015)) return 'With Live and Breathing';
  if (t === 'On The Farm Sessions' && n >= 2011 && n <= 2013) return 'With Natural Beardy';
  return ''; }
function thumb(e, lab) {
  var im = e[5];   /* lab (show and channel pages, round 11): the act's name lower left, the year upper right, in the display face like the Archive cards */
  /* Dec 9 later (Zale): Discovery, Legend and Deep cut name only the three collections (row titles, their pages, the player header); never on a tile, the hero or a season. Dec 9 (Zale): every episode tile carries its words on the picture, the same way everywhere: class, band, song, then the series with its logo; no year (the viewer picked it) */
  var ser = e[9] && e[9] !== '_' ? e[9] : SH[e[7]].t;
  if (!ser || /^[\s_\-\u2013\u2014]*$/.test(ser)) ser = 'Pickathon ' + e[3];   /* Dec 18 (Zale 03:21): every tile names where it came from; with no series it names the summer */
  return '<span class="sx-ph' + (im ? '' : ' sx-tt') + (lab ? ' sx-lab2' : '') + '">' + (im ? pic(im, e[6]) : '') + (lab && e[3] ? '<span class="sx-yb">' + esc(e[3]) + '</span>' : '') /* Dec 18 23:38 (Zale): the summer, small, top left on the photo */ + (lab ? ''   /* Dec 18 (Zale 03:21): no partner words on a video; the season line credits KEXP and the others */ + '<span class="sx-ov"><span class="sx-tn">' + esc(band(e)) + '</span>' + (e[2] ? '<span class="sx-os">' + esc(e[2]) + '</span>' : '') + '<span class="sx-oser">' + serLogo(SH[e[7]].t, ser) + esc(ser) + '</span></span>' : '<span class="sx-wm">' + esc(SH[e[7]].t) + '</span>') + RING + '</span>';
}
/* a style filter (Styles sheet): channels and the style row use it */
var STY = '';
function styled(ai) { return !STY || (ai >= 0 && AR[ai][8].indexOf(STY) >= 0); }

/* ---------------- SILENT PREVIEWS (Video Catalog clips, Dec 7) ----------------
   One clip plays at a time, muted and looping. The home hero (and a show page's hero) plays while it is in view; a show tile plays when
   it sits in the middle of the screen after scrolling stops (phone) or under the pointer (desktop). Nothing loads until it is needed
   (preload none, src set on first play). No clips with reduced motion or Save-Data: posters only. */
var PVD = 'tools/lineup_2027_r1/previews/preview_';
var NOPV = (function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData); } catch (x) { return false; } })();
var HOVER0 = (function () { try { return matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (x) { return false; } })();
var HOVER = HOVER0, TILEPV = HOVER0 && !NOPV;   /* tile previews only with a hover pointer */
var NOW = null, HOV = null, hT = null, focT = null;
function ensureVid(box) {
  var m = box.classList.contains('sx-media') ? box : box.querySelector('.sx-media'), v = m.querySelector('video.sx-pv');
  if (v) return v;
  v = document.createElement('video'); v.className = 'sx-pv'; v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true; v.setAttribute('playsinline', '');
  v.loop = true; v.preload = 'none'; v.setAttribute('preload', 'none'); v.setAttribute('aria-hidden', 'true'); v.setAttribute('disablepictureinpicture', ''); v.setAttribute('tabindex', '-1');
  v.addEventListener('playing', function () { v.classList.add('on'); });
  var ph = m.querySelector('img'); if (ph) { try { v.style.objectPosition = getComputedStyle(ph).objectPosition; } catch (x) {} }   /* the clip crops like the poster under it, so the subject stays put */
  var sh = m.querySelector('.sx-shade'); (sh ? sh.parentNode : m).insertBefore(v, sh || null);   /* the show hero's shade sits inside its play button */
  return v;
}
function startPv(box) {
  if (NOPV || !box || !box.isConnected) return;
  if (NOW && NOW !== box) stopPv(NOW);
  var v = ensureVid(box);
  if (!v.getAttribute('src')) { var k = box.getAttribute('data-pv'); v.src = (/^(hero|reel)_/.test(k) ? 'tools/lineup_2027_r1/previews/' + k : PVD + k) + '.mp4'; }   /* hero_<VID>: the graded hero clips (Dec 7 round 9) */
  v.muted = true; NOW = box; box.classList.add('is-pv');
  try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (x) {}
}
function stopPv(box) {
  if (!box) return; var v = box.querySelector('video.sx-pv');
  if (v) { try { v.pause(); } catch (x) {} if (box.classList.contains('sx-tile')) v.classList.remove('on'); }
  box.classList.remove('is-pv'); if (NOW === box) NOW = null;
}
function heroBox() { return VIEW === 'show' ? $('.sx-view .sx-sh-hero.sx-pvbox') : VIEW ? null : $('.sx-home .sx-hero.sx-pvbox'); }
function resumeHero() { var h = heroBox(); if (h && h._vis && (!NOW || NOW === h)) startPv(h); }
var IO = window.IntersectionObserver ? new IntersectionObserver(function (es) {
  es.forEach(function (en) { var b = en.target; b._vis = en.isIntersecting && en.intersectionRatio >= .5; if (b._vis) { if (b === heroBox() && (!NOW || NOW === b)) startPv(b); } else if (NOW === b) stopPv(b); });
}, { threshold: [0, .5, 1] }) : null;
function watchHero() { var h = heroBox(); if (h && IO && !NOPV) { ensureVid(h); setTimeout(function () { if (h.isConnected) IO.observe(h); }, 350); } }   /* a moment's wait: a screen drawn twice on arrival loads one clip, not two */
function centered(b) { var r = b.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  if (b.classList.contains('sx-erw')) return Math.abs(r.top + r.height / 2 - H / 2) < H * .3 && r.bottom > 60;
  return Math.abs(r.left + r.width / 2 - W / 2) < r.width * .6 && r.bottom > 60 && r.top < H - 40; }
/* Zale Dec 7 (streaming-service standard): on phones and touch screens only the hero may play (an approved clip);
   tiles never preview there. With a hover pointer a tile previews after the pointer rests on it about 0.8 s. */
function pickFocus() { if (NOPV) return; resumeHero(); }
function onScroll() {
  if (NOPV) return;
  if (NOW && NOW.classList.contains('sx-tile') && !HOVER && !centered(NOW)) { stopPv(NOW); }
  clearTimeout(focT); focT = setTimeout(pickFocus, 600);
}

/* ---------------- HOME ---------------- */
/* one hero per visit, in turn (Geese and Big Thief first); a redraw in the same visit keeps it */
var HERO = (function () {
  if (window.__sxHero != null && D.h[window.__sxHero]) return D.h[window.__sxHero];
  var i = 0; try { var k = localStorage.getItem('pk-sx-hero'); i = k == null ? 0 : (+k + 1) % D.h.length; localStorage.setItem('pk-sx-hero', i); } catch (x) { i = 0; }
  window.__sxHero = i; return D.h[i] || D.h[0];
})();
/* the hero photo with its poster crops: tall crop on phones, wide from 700 px; a YouTube still loads at full size */
function serIcon(t) { return SERMARK[t] ? '<img class="sx-hi" alt="" aria-hidden="true" src="tools/lineup_2027_r1/img/series_svg/gold/' + SERMARK[t] + '.svg">' : ''; }
function shIx(t) { for (var i = 0; i < SH.length; i++) if (SH[i].t === t) return i; return -1; }
var PLAYI = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>';
function heroPic(h) {
  /* Zale Dec 7 12:08: never zoom. A 16:9 video's 1280 still has no bars; a 4:3 video (pb) uses its 640x480 still, which fills the frame */
  var yt = h.im.slice(0, 2) === 'y:', src = yt ? 'https://i.ytimg.com/vi/' + h.im.slice(2) + (h.pb ? '/sd2.jpg' : '/maxres2.jpg') : iurl(h.im);
  return '<img class="sx-hpic' + (yt ? ' yt' : '') + (h.pb ? ' pb' : '') + '" fetchpriority="high" alt="" src="' + esc(src) + '"' + (yt ? ' data-fb="https://i.ytimg.com/vi/' + esc(h.im.slice(2)) + (h.pb ? '/hq2.jpg"' : '/mq2.jpg"') : '') + ' style="--pt:' + esc(h.pt) + ';--pw:' + esc(h.po) + '">';
}
function hHero() {
  var h = HERO; if (!h) return '';
  var pv = h.pv && !NOPV && !(h.pvd && !HOVER0);   /* pvd: this hero's clip plays only with a hover pointer (desktop); phones show the picture */
  return '<section class="sx-hero' + (pv ? ' sx-pvbox' : '') + '"' + (pv ? ' data-pv="' + h.pv + '"' : '') + '><button type="button" class="sx-hero-b sx-media" data-hero aria-label="Play ' + esc(h.n + (h.s ? ', ' + h.s : '') + ', ' + yl(h.y)) + '">' + (!h.st && h.pt ? heroPic(h) : h.st ? '<picture class="sx-still" style="--pw:' + h.st.wp + ';--pb:' + h.st.bp + ';--pt:' + h.st.tp + '"><source media="(max-width: 699px)" srcset="' + iurl(h.st.t) + '"><img fetchpriority="high" alt="" src="' + iurl(h.st.w) + '"></picture>' : pv ? pic(PVD + h.pv + '.jpg', '50% 50%', false) : pic(h.im, h.po, false)) + '<span class="sx-shade"></span>' + RING + (pv ? '<span class="sx-pg"><i></i></span>' : '') + '</button>' + (pv ? sndBtn('hero', 0, h.n) : '')
    + '<div class="sx-hero-t" data-hero style="cursor:pointer"><p class="sx-kick sx-hk">' + serIcon(h.p) + '<span>' + esc(h.p) + '</span>' + (h.y && shIx(h.p) >= 0 ? '<i>Season ' + esc(h.y) + '</i>' : '') + '</p>' + '<h2 class="sx-d sx-hero-n">' + esc(h.n) + '</h2>'
    + (h.s ? '<p class="sx-hero-s"><b>\u201c' + esc(h.s) + '\u201d</b></p>' : '')   /* songs in quotes, as in the player */
    + (h.l ? '<p class="sx-hero-l">' + esc(h.l) + '</p>' : '')
    + '</div></section>';   /* Dec 13 22:30 (Zale): no Play or More buttons; the ring on the photo (or a tap anywhere on the opening) plays it in its series */
}
function hChannels() {
  return '<section class="sx-sec sx-wait"><h2 class="sx-d sx-h1">Wait, they all played here?</h2><p class="sx-lede">' + esc(D.w.join(', ')) + '. All of them played the farm first.</p>'
    + '<div class="sx-chs">' + D.ch.map(function (c) {
      return '<button type="button" class="sx-ch" data-ch="' + c.id + '" aria-label="Play ' + esc(c.t) + ': ' + esc(c.sub) + '"><span class="sx-ph">' + pic(c.im, c.po) + RING + '</span><span class="sx-ch-t"><span class="sx-d sx-ch-n">' + esc(c.t) + '</span><span class="sx-ch-s">' + esc(c.sub) + '</span></span></button>';
    }).join('') + '</div><div class="sx-styrow"></div></section>';
}
var SND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="muted" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 9.5v5H7l5 4.2V5.3L7 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></g></svg>';
function sndBtn(kind, i, label) { return '<button type="button" class="sx-snd" data-snd="' + kind + '" data-i="' + i + '" aria-label="Play with sound: ' + esc(label) + '">' + SND + '</button>'; }
/* a show tile: the photo; a show with a clip previews it silently when it is in focus (phone) or under the pointer (desktop) */
function tileWrap(cls, i, inner, under) {
  var s = SH[i];
  var tp = s.pv && s.pv.v && TILEPV;
  return '<div class="' + cls + ' sx-tile' + (tp ? ' sx-pvbox' : '') + '"' + (tp ? ' data-pv="' + (RCV[s.pv.v] ? 'reel_' : '') + s.pv.v + '"' : '') + ' data-show="' + i + '"><button type="button" class="sx-tb" aria-label="' + esc(s.t) + '">' + inner + '</button>'
    + (tp ? sndBtn('sh', i, s.pv.c) : '') + (under ? '<span class="sx-show-u">' + esc(under) + '</span>' : '') + '</div>';
}
function showTile(i, sub, under) {
  var s = SH[i];
  return tileWrap('sx-show', i, '<span class="sx-ph sx-media">' + pic(s.im, s.po) + '<span class="sx-shade"></span><span class="sx-show-t">' + serIcon(s.t) + '<span class="sx-d sx-show-n">' + esc(s.t) + '</span>' + (under ? '' : '<span class="sx-show-s">' + esc(sub) + '</span>') + '</span>' + (s.pv && s.pv.v && TILEPV ? '<span class="sx-pg"><i></i></span>' : '') + '</span>', under ? sub : '');   /* Dec 24 (Zale 02:50): a series tile opens its page, so it carries no play ring */
}
function rowHead(t, sub, right) { return '<div class="sx-rh"><div><h2 class="sx-d sx-h2">' + esc(t) + '</h2>' + (sub ? '<p class="sx-sub">' + esc(sub) + '</p>' : '') + '</div>' + (right || '') + '</div>'; }
function rail(items) { return '<div class="sx-rail">' + items.join('') + '</div>'; }
function idx(kind) { var o = []; SH.forEach(function (s, i) { if (s.k === kind) o.push(i); }); return o; }
function seasonsTxt(s) { return plural(s.n, 'season'); }
/* a landscape episode card: class word, band big, song small, place and year */
function epCard(i, lid, p) {
  var e = E[i], nm = NONMUSIC(e[7]);
  return '<button type="button" class="sx-ec" data-ep="' + i + '" aria-label="Play ' + esc(cap(e)) + '">' + thumb(e)
    + '<span class="sx-ec-t">' + '<span class="sx-ec-a">' + esc(band(e)) + '</span>' + (e[2] ? '<span class="sx-ec-s">' + esc(e[2]) + '</span>' : '')
    + '<span class="sx-ec-m">' + esc((SH[e[7]].k === 'none' ? '' : SH[e[7]].t + ' · ') + yl(e[3])) + '</span></span></button>';
}
/* Zale Dec 9 (front page draft 2, approved outline): music carries the page. Discoveries, then Stages and Summers (years and stages
   must stand tall), Sessions, A Concert A Day, Legends, the Curation film, Deep cuts, then the other series in a small row */
function epTile(i) { var e = E[i]; return '<button type="button" class="sx-et" data-ep="' + i + '" aria-label="Play ' + esc(cap(e)) + '">' + thumb(e, 1) + '</button>'; }
/* Dec 13 22:41 (Zale): the front-page rows never repeat the act in the opening (Geese twice), and they are sudoku-ordered so series and
   styles mix (it was a lot of Slab): the best-ranked candidate whose series differs from the last two tiles and whose main style differs
   from the last one goes next; if none fits, the best-ranked one goes. */
function chanPick(id, n, keepHero) {
  var pool = [], seen = {}, hk = !keepHero && HERO && HERO.ei != null && E[HERO.ei] ? E[HERO.ei][8] : null;
  if (hk != null && hk >= 0) seen[hk] = 1;
  var c0 = chanOf(id), src = c0.top ? c0.top.filter(function (i) { return styled(E[i][8]); }) : [];   // biggest first, every season (Dec 13 23:14)
  if (!src.length) chanYears(id).forEach(function (y) { src = src.concat(chanEps(id, y).slice(0, 3)); });
  src.forEach(function (i) { var k = E[i][8] >= 0 ? E[i][8] : 'x' + i; if (!seen[k] && E[i][5] && pool.length < n * 3) { seen[k] = 1; pool.push(i); } });
  function sty(i) { var a = E[i][8]; return a >= 0 && AR[a] && AR[a][8] ? AR[a][8][0] || '' : ''; }
  var o = [];
  while (o.length < n && pool.length) {
    var p1 = o[o.length - 1], p2 = o[o.length - 2], pick = 0;
    for (var j = 0; j < Math.min(pool.length, 4); j++) {
      var c = pool[j], sh = E[c][7];
      if ((p1 == null || (E[p1][7] !== sh && sty(p1) !== sty(c))) && (p2 == null || E[p2][7] !== sh)) { pick = j; break; }
    }
    o.push(pool.splice(pick, 1)[0]);
  }
  return o;
}
/* Dec 14 (design_home-140): Home's Before they were big plays into Discoveries. The Discoveries order (biggest first, series and styles
   mixed, the opening's act kept) is published for other pages: window.__pkDiscList here, and lx/discoveries_list.json written at build */
/* Zale Dec 21 (10:27): Discoveries lists the whole channel, not the first 40 */
function discAll() { var c = chanOf('disc'); return (c && c.top && c.top.length) || 40; }
function discList(n) { var ix = chanPick('disc', n || discAll(), true); return toL(ix).map(function (q, k) { q.ep = 0; q.vid = E[ix[k]][11] || ''; return q; }); }
try { window.__pkDiscList = function () { return discList(discAll()); }; } catch (x) {}
function chanRow(id) { var c = chanOf(id), ix = chanPick(id, 14); if (!ix.length) return '';
  return '<section class="sx-sec" data-chrow="' + id + '">' + rowHead(c.t, c.sub ? c.sub.split(/[:.]/)[0] : '', '<button type="button" class="sx-btn sx-all" data-ch="' + id + '">See all</button>') + rail(ix.map(epTile)) + '</section>'; }
function firstLine(t) { var m = String(t || '').match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : String(t || ''); }
function stageTile(i) { var s = SH[i];
  return tileWrap('sx-stg', i, '<span class="sx-ph sx-media">' + pic(s.im, s.po) + '<span class="sx-shade"></span><span class="sx-stg-t">' + serIcon(s.t) + '<span class="sx-d sx-stg-n">' + esc(s.t) + '</span><span class="sx-stg-k">' + esc(seasonsTxt(s)) + '</span>' + (s.ln ? '<span class="sx-stg-l">' + esc(firstLine(s.ln)) + '</span>' : '') + '</span></span>'); }
function summers() { var Y = D.yrs || []; if (!Y.length) return '';
  return '<section class="sx-sec">' + rowHead('Summers', 'Every Pickathon since 1999, one summer at a time') + rail(Y.map(function (r) {
    return '<a class="sx-yr" href="' + (r[3] || '#/' + r[0]) + '" aria-label="Pickathon ' + r[0] + (r[2] ? ', ' + esc(r[2]) : '') + '"><span class="sx-yr-p"><img loading="lazy" alt="" src="' + esc(r[1]) + '">' + '</span><span class="sx-yr-t"><b class="sx-d">Summer ' + r[0] + '</b>' + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + '</span></a>'; })) + '</section>'; }
var ACADLEAD = ['Tyler Childers', 'Charles Bradley & His Extraordinaires', 'Nathaniel Rateliff & The Night Sweats', 'Jeff Tweedy', 'Dinosaur Jr.', 'Andrew Bird', 'Viagra Boys', 'Phil Lesh & The Terrapin Family Band', 'Shakey Graves', 'Drive-By Truckers', 'Thee Oh Sees', 'Phosphorescent', 'The War and Treaty', 'Tank and the Bangas', 'Warpaint'];
function acadList() { return (D.acad || []).slice().sort(function (a, b) { var x = ACADLEAD.indexOf(a[1]), y = ACADLEAD.indexOf(b[1]); x = x < 0 ? 99 : x; y = y < 0 ? 99 : y; return x - y || b[2] - a[2]; }); }   /* Zale Dec 9: the big names lead, then newest first */
/* Dec 18 (Zale 03:21): a full set names the stage it was filmed on, read from Video Catalog's index (place that year, by YouTube id,
   work/video_catalog/video_find_index.csv, 59 of 62 matched Dec 18 11:45Z). Never guessed: a set the index can't place says A Concert A Day.
   Lineup & Watch: please move this into the stream data (acad row) at your next build (design_studio-523). */
var ACPLACE = {"wNRndwGm9Xo":"Woods Stage","hDr9rLIlU9E":"Mountain View","qUvuWi3GSKk":"Workshop Barn","ne7mrqm6nOU":"Woods Stage","SItkG4LKcuo":"Woods Stage","wdLwhhX_6fE":"Woods Stage","wjPTM4lQzFw":"Woods Stage","Pin57NBk87E":"Galaxy Barn","KY5E-166Lh4":"Woods Stage","IBaOjTGREeU":"Galaxy Barn","G7jk_rBI8aM":"Treeline Stage","Qe1Airkjd58":"Mountain View","ZRFgyys4FQI":"Woods Stage","vLNtsyO3D7E":"Lucky Barn","SFBYwP_dD5U":"Galaxy Barn","qwD52F19sAg":"Lucky Barn","n8XXpg6UyBg":"Woods Stage","ZtCaqWXX04I":"Treeline Stage","lfuhPfinS7Y":"Lucky Barn","7FhHvJMZGEU":"Treeline Stage","fXhnEf7sZKc":"Galaxy Barn","Xe-sTQEioi0":"Galaxy Barn","e_qf3RUmuio":"Woods Stage","VEoUuFkZOlo":"Galaxy Barn","OweqgJ0iduQ":"Galaxy Barn","18YXapBOEwE":"Mt Hood Stage","w0RHUi5_UHk":"Lucky Barn","uY-vjskNr2o":"Treeline Stage","zux5Hdab7iQ":"Mt Hood Stage","OjQ3wiF66vk":"Mt Hood Stage","6s3rvxYGkrc":"Mt Hood Stage","vQrLTsCcARc":"Woods Stage","HW4wAGe2rtk":"Woods Stage","Bmrk8c-33JE":"Starlight Stage","zb-EZyHb98I":"Treeline Stage","WCBqeHjDByk":"Starlight Stage","s8qoBc6l1qk":"Galaxy Barn","TkOu3uvZdIk":"Woods Stage","DCK4sY9__-s":"Woods Stage","HNFwsrnXqDI":"Woods Stage","n8gi1Vq_-r4":"Starlight Stage","QInl7lvnOSc":"Woods Stage","FfoAVd_fPV8":"Lucky Barn","dJwLtOQeK6c":"Starlight Stage","0onWLT1Z8nc":"Woods Stage","YQROIqDhRGg":"Woods Stage","p37gpSlX5TY":"Treeline Stage","awWJCNfxizQ":"Galaxy Barn","ybAf-3Bh6zg":"Galaxy Barn","B783QCy8DM4":"Treeline Stage","gPAZpUXMrV4":"Woods Stage","ToQ2JvIOxkg":"Woods Stage","RntPwd14uV8":"Lucky Barn","j9uEa1tU3_o":"Woods Stage","uXewGimw90I":"Galaxy Barn","RJ9L3OHXMC8":"Woods Stage","JmZBEsfbOF8":"Galaxy Barn","yZXdywDvzB8":"Woods Stage","h3zWnuBNp3U":"Woods Stage"};
function acadSer(r) { var id = String(r[0] || '').split('v=').pop(); return ACPLACE[id] || ''; }
function acadRow() { var A = acadList(); if (!A.length) return '';
  return '<section class="sx-sec">' + rowHead('A Concert A Day', A.length + ' full sets from the archive') + rail(A.map(function (r, p) {
    return '<button type="button" class="sx-ac" data-acad="' + p + '" aria-label="Play the full set: ' + esc(r[1]) + ', ' + r[2] + '"><span class="sx-ph sx-media">' + pic(r[3], r[4]) + '<span class="sx-shade"></span><span class="sx-ac-t"><span class="sx-oser sx-acser">' + serLogo(acadSer(r) || 'A Concert A Day') + esc(acadSer(r) || 'A Concert A Day') + '</span><span class="sx-ok">Full set · ' + r[2] + '</span><span class="sx-d sx-ac-n">' + esc(r[1]) + '</span></span>' + RING + '</span></button>'; })) + '</section>'; }
function curation() { var i = shIx('Curation Series'); if (i < 0) return ''; var s = SH[i];
  return '<section class="sx-sec sx-feat"><button type="button" class="sx-feat-b" data-show="' + i + '" aria-label="Curation Series"><span class="sx-ph sx-media">' + pic('6c256730afbe.jpg', '37% 18%') + '<span class="sx-shade"></span></span><span class="sx-feat-t"><span class="sx-ok">The long-form film</span><span class="sx-d sx-feat-n">Curation Series</span><span class="sx-feat-l">' + esc(firstLine(s.ln || s.sub) || 'Portland chefs and the musicians they cook for, at a table on the farm.') + '</span></span></button></section>'; }
/* Dec 14 12:40 (Zale, journey spec "One lineup selector everywhere"): Watch has the same yellow lineup chip as the Lineup page and the place
   view. It opens on Music (the music rows: Discoveries, Stages, Summers, Sessions, A Concert A Day, Legends, Curation, Deep cuts); its list holds
   Everything and the other lineups Watch has shows for; picking one shows only that lineup's shows; ✕ goes back to Music. */
var WLU = 'all',   /* Dec 15 02:13 (Zale): no lineup chip on the Watch home; every shelf shows, by category */ WLUN = { all: 'Everything', music: 'Music', comedy: 'Comedy', literary: 'Readings', curation: 'Curation', people: 'People' };
var SHLU = { 'Seriously?': 'comedy', 'Laugh': 'comedy', 'Spoken': 'literary', 'Imagine': 'literary', 'My Pickathon': 'people', 'Curation Series': 'curation' };
function wluRow() { return '<div class="sx-lurow"></div>'; }
function wluPaint() {
  var r = $('.sx-lurow'); if (!r) return;
  r.innerHTML = '<button type="button" class="sx-luch" data-wlu="1" aria-haspopup="listbox" aria-label="Lineup: ' + WLUN[WLU] + '. Choose a lineup">' + WLUN[WLU] + '<i aria-hidden="true">▾</i></button>' +
    (WLU === 'music' ? '' : '<button type="button" class="sx-lux" data-wlux="1" aria-label="Back to Music">✕</button>');
  $$('.sx-home .sx-sec').forEach(function (sec) {
    var lu = sec.getAttribute('data-lu') || (sec.classList.contains('sx-feat') ? 'music curation' : 'music');
    if (lu === 'more') {
      var any = 0;
      $$('[data-show]', sec).forEach(function (t) { var k = SHLU[(SH[+t.getAttribute('data-show')] || {}).t] || 'other', on = WLU === 'all' || k === WLU; t.hidden = !on; if (on) any = 1; });
      sec.hidden = WLU === 'music' || !any;
    } else sec.hidden = !(WLU === 'all' || lu.split(' ').indexOf(WLU) >= 0);
  });
  bleed();
}
function wluMenu(at) {
  var old = $('.sx-lumn'); if (old) { old.remove(); return; }
  var have = { all: 1, music: 1 };
  idx('more').concat(idx('orig')).forEach(function (i) { var k = SHLU[SH[i].t]; if (k) have[k] = 1; });
  var m = document.createElement('div'); m.className = 'sx-lumn'; m.setAttribute('role', 'listbox');
  m.innerHTML = Object.keys(WLUN).filter(function (k) { return have[k]; }).map(function (k) { return '<button type="button" role="option" data-wluk="' + k + '" aria-selected="' + (k === WLU) + '"' + (k === WLU ? ' class="on"' : '') + '>' + WLUN[k] + '</button>'; }).join('');
  at.parentNode.appendChild(m);
}
/* Dec 15 02:13 (Zale: shelves by category, like Netflix): after the music shelves, one smaller shelf per lineup (Comedy, Readings, People; lines from copy_review-117),
   each holding only its own shows; a lineup with no shows has no shelf */
function catRows(tile) {
  var mor = idx('more').concat(idx('orig').filter(function (i) { return SH[i].t !== 'Curation Series'; })), out = '';
  [['comedy', 'Comedy', 'Stand-up from the Lucky Barn'], ['literary', 'Readings', 'Authors, poets and storytellers on Sunday morning'], ['people', 'People', 'The people who make the weekend']].forEach(function (c) {
    var L = mor.filter(function (i) { return SHLU[SH[i].t] === c[0]; });
    if (L.length) out += '<section class="sx-sec sx-small" data-lu="' + c[0] + '">' + rowHead(c[1], c[2]) + rail(L.map(tile)) + '</section>';
  });
  var rest = mor.filter(function (i) { return !SHLU[SH[i].t]; });
  if (rest.length) out += '<section class="sx-sec sx-small" data-lu="more">' + rowHead('More from the farm', 'Words, laughs and stories') + rail(rest.map(tile)) + '</section>';
  return out;
}
function hHome() {
  var ses = idx('ses'), stg = idx('stage'), mor = idx('more').concat(idx('orig').filter(function (i) { return SH[i].t !== 'Curation Series'; }));
  return hHero()
    /* the page's own title (Zale Dec 16 14:00: it looks naked without one; back Dec 26, planning_hub-604) */
    + '<h2 class="sx-d sx-wtt">Wait, they all played here?</h2>'
    + chanRow('disc')
    + '<section class="sx-sec">' + rowHead('Stages', 'Every stage on the farm, every summer it stood') + rail(stg.map(stageTile)) + '</section>'
    + summers()
    + '<section class="sx-sec">' + rowHead('Sessions', 'Built for one song, filmed where no stage stands') + rail(ses.map(function (i) { return showTile(i, seasonsTxt(SH[i])); })) + '</section>'
    + acadRow()
    + chanRow('leg')
    + curation()
    + chanRow('deep')
    + catRows(function (i) { var s = SH[i]; return tileWrap('sx-mini', i, '<span class="sx-ph sx-media">' + pic(s.im, s.po) + '<span class="sx-shade"></span><span class="sx-mini-t">' + serIcon(s.t) + '<span class="sx-mini-w"><span class="sx-d sx-mini-n">' + esc(s.t) + '</span><span class="sx-mini-s">' + esc(seasonsTxt(s)) + '</span></span></span></span>'); })   /* Dec 18: the same mark, name and season count as Sessions and Stages */
    + '<div class="sx-styrow"></div><div class="sx-end"></div>';
}
function channelList(id) {
  var code = id === 'disc' ? 'D' : id === 'leg' ? 'L' : 'C', by = {};
  E.forEach(function (e, i) { if (e[4] === code && !NONMUSIC(e[7]) && styled(e[8])) (by[e[8] >= 0 ? e[8] : 'x' + i] = by[e[8] >= 0 ? e[8] : 'x' + i] || []).push(i); });
  return shuffle(Object.keys(by).map(function (k) { var L = by[k]; return L[Math.floor(Math.random() * L.length)]; })).slice(0, 60);   /* one song per act, mixed shows and years */
}
function styleRow() {
  var box = $('.sx-styrow'); if (!box) return;
  if (!STY) { box.innerHTML = ''; return; }
  var by = {};
  E.forEach(function (e, i) { if (e[8] >= 0 && !NONMUSIC(e[7]) && e[5] && styled(e[8]) && !by[e[8]]) by[e[8]] = i; });
  var ix = shuffle(Object.keys(by).map(function (k) { return by[k]; })).slice(0, 24), lid = list(ix);
  box.innerHTML = '<div class="sx-rh sx-rh-in"><div><h2 class="sx-d sx-h2">' + esc(STY) + '</h2><p class="sx-sub">The channels above play only ' + esc(STY.toLowerCase()) + ' now.</p></div><button type="button" class="sx-btn sx-sty-x">Show all styles</button></div>'
    + rail(ix.map(function (i, p) { return epCard(i, lid, p); }));
  bleed();
}

/* ---------------- SHOW PAGE ---------------- */
var CUR = null;   /* {sh, y} */
function showEps(sh, y) { var o = []; E.forEach(function (e, i) { if (e[7] === sh && (!y || e[3] === y)) o.push(i); });
  // Dec 13 23:14 (Zale): biggest acts first in every season, then a light sudoku so two of the same style don't sit side by side
  /* Dec 18 (ds-540, L&W 057baf06): the season order (biggest first, then the style mix) is computed once at build time as D.en, the
     episode number in its season; the Watch page, the player, shared links and the Farm all number from it */
  if (D.en && D.en.length === E.length) { o.sort(function (a, b) { return (D.en[a] || 9999) - (D.en[b] || 9999); }); return o; }
  if (D.eo && o.length > 2) { var R = epRank(); o.sort(function (a, b) { return R[a] - R[b]; }); o = sudokuStyle(o); }
  return o; }
var _epR = null;
function epRank() { if (!_epR) { _epR = {}; D.eo.forEach(function (i, r) { _epR[i] = r; }); } return _epR; }
function sudokuStyle(L) { var pool = L.slice(), o = [];
  function sty(i) { var a = E[i][8]; return a >= 0 && AR[a] && AR[a][8] ? AR[a][8][0] || '' : ''; }
  while (pool.length) { var p = o[o.length - 1], pick = 0;
    for (var j = 0; j < Math.min(pool.length, 3); j++) if (p == null || sty(pool[j]) !== sty(p)) { pick = j; break; }
    o.push(pool.splice(pick, 1)[0]); }
  return o; }
function years(sh) { var s = {}; E.forEach(function (e) { if (e[7] === sh) s[e[3]] = 1; }); return Object.keys(s).sort().reverse(); }
function kicker(s) { var n = seasonsTxt(s); return s.k === 'ses' ? 'Session · ' + n : s.k === 'stage' ? 'Stage · ' + n : 'Pickathon original · ' + n; }   /* panel Dec 7: sessions read Session, as in the home row */
function backLab() { var s = STACK[STACK.length - 1]; return !s || !s.kind ? 'Watch' : s.kind === 'show' ? SH[s.sh].t : s.kind === 'chan' ? chanOf(s.ch).t : s.kind === 'artist' ? AR[s.ai][0] : 'Search'; }
function backBar(lab) { return '<div class="sx-bk"><button type="button" class="sx-btn sx-back" aria-label="Back to ' + esc(lab) + '">' + ICON.back + '<span>' + esc(lab) + '</span></button></div>'; }
/* Dec 22 (Zale 00:23, design_studio-1055): the episode a show's cover picture stands for: the preview clip's video when the cover is
   that clip's frame, else the show's cover episode (he). null when neither is in the show. */
function coverEp(sh) {
  var s = SH[sh]; if (!s) return null;
  if (s.pv && s.pv.u) { for (var i = 0; i < E.length; i++) if (E[i][7] === sh && E[i][0] === s.pv.u) return i;
    var c = String(s.pv.c || '').split(' \u00b7 '), yy = (/Pickathon (\d{4})/.exec(s.pv.c || '') || [])[1], k = -1;   /* the clip was cut from another upload of the same song: find it by act, year and song */
    for (i = 0; i < E.length; i++) if (E[i][7] === sh && String(E[i][3]) === yy && fold(band(E[i])) === fold(c[0])) { if (fold(E[i][2]) === fold(c[1])) return i; if (k < 0) k = i; }
    if (k >= 0) return k; }
  return s.he != null && E[s.he] && E[s.he][7] === sh ? s.he : null;
}
function vShow(sh, y) {
  /* Dec 24 (Zale 13:00, after the desktop look: Slab Sessions opened on 2025 with two episodes): with no season asked for, a series
     page opens on its fullest season (most episodes; the newer one on a tie), not simply the newest */
  var s = SH[sh], ys = years(sh), yf = ys.slice().sort(function (p, q) { return showEps(sh, q).length - showEps(sh, p).length || q - p; })[0];
  y = y && ys.indexOf(y) >= 0 ? y : (yf || ys[0]); CUR = { sh: sh, y: y };
  /* round 11 (A): the hero is the act on the show's front-page cover; it names the act, the year and the song, and its play opens that
     episode's season and plays on through it. Its silent clip plays (phones too) only when Zale has passed it (SHOW_CLIP_OK -> hok). */
  var pv = s.hv && s.hok && !NOPV, he = s.he != null ? E[s.he] : null;
  var hl = he ? '<p class="sx-sh-a"><b>' + esc(band(he)) + '</b><span>' + esc([yl(he[3]), he[2]].filter(Boolean).join(' · ')) + '</span></p>' : '';
  if (GLH()) return glHero(sh, y) + '<div class="sx-body"><div class="sx-chips" role="tablist" aria-label="Seasons">' + ys.map(function (x) { return '<button type="button" role="tab" class="sx-chip" data-y="' + x + '" aria-selected="' + (x === y) + '" aria-label="' + yl(x) + '">' + (x === y ? yl(x) : x) + '</button>'; }).join('') + '</div><div class="sx-season"></div></div>';
  return backBar(backLab()) + '<section class="sx-sh-hero sx-media' + (pv ? ' sx-pvbox' : '') + '"' + (pv ? ' data-pv="' + s.hv + '"' : '') + '>' + (he ? '<button type="button" class="sx-sh-b" data-she="' + s.he + '" aria-label="Play ' + esc(cap(he)) + '">' : '') + (s.im ? pic(s.hi || s.im, s.ph || s.po, false) : '') + '<span class="sx-shade"></span>' + (he ? RING + '</button>' : '') + '<div class="sx-sh-t"><p class="sx-kick sx-ls">' + esc(kicker(s)) + '</p><h1 class="sx-d sx-sh-n">' + (SERMARK[s.t] ? '<img class="sx-shi" alt="" aria-hidden="true" src="tools/lineup_2027_r1/img/series_svg/gold/' + SERMARK[s.t] + '.svg">' : '') + esc(s.t) + '</h1>' + hl + '</div></section>'
    + '<div class="sx-body">' + (s.ln ? '<p class="sx-line">' + esc(s.ln) + '</p>' : '')
    + '<div class="sx-acts"><button type="button" class="sx-btn sx-pri sx-play">' + ICON.play + '<span>Play</span></button><button type="button" class="sx-btn sx-shuf">' + ICON.shuf + '<span>Shuffle</span></button></div>'
    + '<div class="sx-chips" role="tablist" aria-label="Seasons">' + ys.map(function (x) { return '<button type="button" role="tab" class="sx-chip" data-y="' + x + '" aria-selected="' + (x === y) + '" aria-label="' + yl(x) + '">' + (x === y ? yl(x) : x) + '</button>'; }).join('') + '</div>'
    + '<div class="sx-season"></div></div>';
}
function drawSeason() {
  var sh = CUR.sh, y = CUR.y, s = SH[sh], ix = showEps(sh, y), lid = list(ix), nm = NONMUSIC(sh), box = $('.sx-season');
  $$('.sx-chip').forEach(function (b) { var on = b.getAttribute('data-y') === y; b.setAttribute('aria-selected', on); b.textContent = on ? yl(b.getAttribute('data-y')) : b.getAttribute('data-y'); });
  var sea = (s.sea || {})[y], dix = nm ? [] : ix.filter(function (i) { return E[i][4] === 'D'; });
  /* round 11 (E): Copy Review's season hook (one sentence, 120 characters or fewer) under the chips, Read more opens the rest in a panel;
     else the season line; else nothing. (B: the Discoveries pill is gone.) */
  var hook = hookHtml(sea), cr = credit(sh, y);
  box.innerHTML = (cr ? '<p class="sx-ok sx-scr">' + cr + '</p>' : '') + hook + '<ol class="sx-eps">' + ix.map(function (i, p) {
    var e = E[i];
    var pv = (D.pe || {})[i] && TILEPV;
    return '<li' + (pv ? ' class="sx-erw sx-tile sx-pvbox" data-pv="' + D.pe[i] + '"' : ' class="sx-erw"') + '><button type="button" class="sx-er" data-li="' + lid + '" data-p="' + p + '" aria-label="Play ' + esc(cap(e)) + '">' + (pv ? thumb(e, 1).replace('class="sx-ph', 'class="sx-ph sx-media').replace(RING + '</span>', RING + '<span class="sx-pg"><i></i></span></span>') : thumb(e, 1)) + '<span class="sx-er-t">' + '<span class="sx-er-a">' + esc(band(e)) + '</span>'
      + (e[2] ? '<span class="sx-er-s">' + esc(e[2]) + '</span>' : '') + '<span class="sx-er-m">' + (VIEW === 'chan' && e[9] && e[9] !== '_' ? serLogo(SH[e[7]].t, e[9]) + esc(e[9]) + ' · ' + yl(y) : 'Episode ' + (p + 1) + ' · ' + yl(y)) + '</span></span></button>' + (pv ? '<button type="button" class="sx-snd" data-snd="ep" data-li="' + lid + '" data-p="' + p + '" aria-label="Play with sound: ' + esc(cap(e)) + '">' + SND + '</button>' : '') + '</li>';
  }).join('') + '</ol>';
  box.setAttribute('data-n', ix.length); hookFit(); swapHero(ix);
  /* Dec 20 (ds-801 #8, pickathon-watch-tile-labels): inside one series the header already names it, so a tile's top line is "Episode N",
     the meta line reads "S2019 · E1", the song is in curly quotes, and there is no year badge on the photo */
  [].forEach.call(box.querySelectorAll('.sx-erw'), function (li, p) { var yb = li.querySelector('.sx-yb'); if (yb) yb.remove();
    var os = li.querySelector('.sx-oser'); if (os) os.textContent = 'Episode ' + (p + 1);
    [].forEach.call(li.querySelectorAll('.sx-os,.sx-er-s'), function (q) { var t = q.textContent.trim(); if (/^(pt \d|full set|title tbd)/i.test(t)) q.remove(); else if (t && t.charAt(0) !== '\u201c') q.textContent = '\u201c' + t + '\u201d'; });
    var m = li.querySelector('.sx-er-m'); if (m && VIEW !== 'chan') m.textContent = 'S' + y + ' \u00b7 E' + (p + 1); });
  if (GLH()) glSync();
}
/* round 16 (Zale Dec 7 22:20): each season has its own headliner. The hero swaps to that season's top act with a picture (the show's cover act
   when it played that year) and plays that act's silent clip when it has one. Same photo-and-name look as before. */
function swapHero(ix) {
  var box = $('.sx-sh-hero'); if (!box || VIEW !== 'show' || !CUR) return;
  var s = SH[CUR.sh], pick = -1, b = box.querySelector('.sx-sh-b');
  if (s.he != null && E[s.he][3] === CUR.y) pick = s.he;
  else for (var k = 0; k < ix.length; k++) if (E[ix[k]][5]) { pick = ix[k]; break; }
  if (pick < 0 || !b || +b.getAttribute('data-she') === pick) return;
  var e = E[pick], pe = (D.pe || {})[pick];
  stopPv(box); box.querySelectorAll('video.sx-pv').forEach(function (v) { v.parentNode.removeChild(v); });
  b.setAttribute('data-she', pick); b.setAttribute('aria-label', 'Play ' + cap(e));
  var im = b.querySelector('img'); if (im) { var d = document.createElement('div'); d.innerHTML = pic(e[5], e[6], false); im.parentNode.replaceChild(d.firstChild, im); }
  var a = box.querySelector('.sx-sh-a'); if (a) a.innerHTML = '<b>' + esc(band(e)) + '</b><span>' + esc(e[2] || '') + '</span>';   /* Dec 9 (Zale): no "Pickathon YEAR" on Watch */
  if (pe && !NOPV) { box.classList.add('sx-pvbox'); box.setAttribute('data-pv', pe); startPv(box); if (IO) IO.observe(box); }
  else { box.classList.remove('sx-pvbox'); box.removeAttribute('data-pv'); }
}

/* ---------------- CHANNEL PAGE (round 11, C) ----------------
   Discoveries, Legends and Deep cuts read like a show: seasons are festival years (newest first), episodes are that year's acts of the
   class, one song each, biggest first (stream.py). Play plays the season on screen. A tap opens the episode's own show and season. */
var CHC = null;   /* {id, t, y} */
function chanOf(id) { return D.ch.filter(function (c) { return c.id === id; })[0] || D.ch[0]; }
function chanEps(id, y) { return ((chanOf(id).sea || {})[y] || []).filter(function (i) { return styled(E[i][8]); }); }
function chanYears(id) { return Object.keys(chanOf(id).sea || {}).filter(function (y) { return chanEps(id, y).length; }).sort().reverse(); }
function vChan(id, y) {
  var c = chanOf(id), ys = chanYears(id); y = y && ys.indexOf(y) >= 0 ? y : ys[0]; CHC = { id: id, t: c.t, y: y };
  /* round 12: like a show hero, the channel names its hero act, the year and the song; its play opens that episode's own show and season */
  if (GLH()) { CHC.st = ''; return chHero(id); }   /* Dec 22 (Zale 00:21, 12:58, 16:26): Discoveries, Legends and Deep cuts are series like any other: photos, glass panel, one long list, a style filter, no years */
  var he = c.he != null ? E[c.he] : null;
  var hl = he ? '<p class="sx-sh-a"><b>' + esc(band(he)) + '</b><span>' + esc([yl(he[3]), he[2]].filter(Boolean).join(' · ')) + '</span></p>' : '';
  return backBar(backLab()) + '<section class="sx-sh-hero sx-media sx-chh">' + (he ? '<button type="button" class="sx-sh-b" data-she="' + c.he + '" aria-label="Play ' + esc(cap(he)) + '">' + pic(c.him || c.im, c.hpo || c.po, false) + '<span class="sx-shade"></span>' + RING + '</button>' : pic(c.im, c.po, false) + '<span class="sx-shade"></span>') + '<div class="sx-sh-t"><p class="sx-kick sx-ls">Channel · ' + plural(ys.length, 'season') + (STY ? ' · ' + esc(STY) : '') + '</p><h1 class="sx-d sx-sh-n">' + esc(c.t) + '</h1>' + hl + '</div></section>'
    + '<div class="sx-body"><p class="sx-line">' + esc(c.sub) + '</p>'
    + '<div class="sx-acts"><button type="button" class="sx-btn sx-pri sx-play">' + ICON.play + '<span>Play</span></button><button type="button" class="sx-btn sx-shuf">' + ICON.shuf + '<span>Shuffle</span></button></div>'
    + '<div class="sx-chips" role="tablist" aria-label="Seasons">' + ys.map(function (x) { return '<button type="button" role="tab" class="sx-chip" data-y="' + x + '" aria-selected="' + (x === y) + '" aria-label="' + yl(x) + '">' + (x === y ? yl(x) : x) + '</button>'; }).join('') + '</div>'
    + '<div class="sx-season"></div></div>';
}
function chAll() { return chanPick(CHC.id, 999, true); }   /* biggest first, series and styles mixed */
function chList() { return chAll().filter(function (i) { var a = E[i][8]; return !CHC.st || (a >= 0 && AR[a] && (AR[a][8] || []).indexOf(CHC.st) >= 0); }); }
function chChips() {
  var A = chAll(), n = {}; A.forEach(function (i) { var a = E[i][8]; if (a >= 0 && AR[a]) (AR[a][8] || []).forEach(function (t) { n[t] = (n[t] || 0) + 1; }); });
  return [''].concat(D.sty.filter(function (t) { return n[t]; }).sort(function (p, q) { return n[q] - n[p]; })).map(function (t) { return '<button type="button" role="tab" class="sx-chip" data-y="' + esc(t) + '" aria-selected="' + (t === CHC.st) + '">' + esc(t || 'All') + ' ' + (t ? n[t] : A.length) + '</button>'; }).join('');
}
function chHero(id) {
  glCss(); var c = chanOf(id);
  var UP = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="up" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 15l7-7 7 7"/></g></svg>', PL = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>';
  return '<section class="sx-gl sx-glch" data-chn="' + id + '"><button type="button" class="sx-glx" aria-label="Back to ' + esc(backLab()) + '"></button><img class="sx-glp" alt=""><video class="sx-glv" muted playsinline hidden></video><i class="sx-glfd"></i><i class="sx-glsc"></i>' +
    '<div class="sx-glon"><p class="sx-glpf"><b></b><small></small></p><button type="button" class="ds-gplay sx-glgo" aria-label="Play ' + esc(c.t) + '">' + PL + '</button></div>' +
    '<div class="ds-glass ds-gcard"><div class="ds-grow"><span class="sx-gllogo"><img src="i/y27-player-tile.png" alt="" style="width:82%;height:82%;object-fit:contain"></span><span class="ds-gttl"><p class="ds-gt">' + esc(c.t) + '</p></span></div>' +
    '<p class="sx-glpl">' + esc(c.sub) + '</p>' +
    '<div class="sx-gllr"><span class="sx-glln" style="cursor:default"><span class="sx-gllk">Every summer</span><span class="sx-gllc"></span></span>' +
    '<button type="button" class="sx-glsh2" aria-label="Share ' + esc(c.t) + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="share" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g></svg></button></div></div></section>' +
    '<div class="sx-body"><div class="sx-chips" role="tablist" aria-label="Styles">' + chChips() + '</div><div class="sx-season"></div></div>';
}
function chPlay(at) { var c = chanOf(CHC.id); play(chList(), c.t, true, at || 0); }
/* the photos turn on every series page (Zale 12:58): the first six with a picture, each with its own name and its own play */
function glTurn(g, ix, text) {
  var L = ix.map(function (i, k) { return [i, k]; }).filter(function (p) { return E[p[0]][5]; }).slice(0, 6); g._at = L.length ? L[0][1] : 0;
  glSpin(g, L.map(function (p) { var e = E[p[0]], rv = NOPV || SLOW ? '' : rcOf(e[0]); if (rv) rv = 'tools/lineup_2027_r1/previews/reel_' + rv + (rcTall() ? '-tall' : ''); return { src: iurl(e[5]), po: pofix(e[5], e[6] || '') || '50% 40%', clip: rv ? rv + '.mp4' : '', w: function () { g._at = p[1]; glWords(g, band(e), text(e, p[1])); } }; }));
}
/* Dec 25 (design_studio-1277): the strip under the picture names the season of the act on screen, and leaving the picture opens that season, unless the visitor has picked one */
function glSea(g, y) { if (g._pick || VIEW !== 'show' || !CUR) return; g._sy = String(y); var n = showEps(CUR.sh, g._sy).length, l = g.querySelector('.sx-gllc'), t = 'Season ' + y + ' \u00b7 ' + n + (n === 1 ? ' episode' : ' episodes'); if (l && n && l.textContent !== t) l.textContent = t; }
function glLeave(g) { if (g._pick || !g._sy || VIEW !== 'show' || !CUR || CUR.y === g._sy || years(CUR.sh).indexOf(g._sy) < 0) return; CUR.y = g._sy; drawSeason(); }
function glWords(g, b, t) { var pf = g.querySelector('.sx-glpf'); pf.querySelector('b').textContent = b; pf.querySelector('small').textContent = t; try { if (window.__cvPass) window.__cvPass(); } catch (x) {} }
/* One engine for every series page (Dec 25, Zale 10:32: "multiple episodes that you could swipe"): the set turns by itself every 6.5 s and turns under a
   finger, left or right, with the same feel as the Lineup's hero (0014 heroSwipe); the dots say how many there are. Until today only the Lineup and past
   summers could be swiped. L = [{src, po, w}], w writes that slide's words. */
function glSpin(g, L) {
  clearInterval(g._rt); g._L = L; g._n = 0;
  var d = g.querySelector('.gl-dots'); if (!d) { d = document.createElement('div'); d.className = 'gl-dots'; d.setAttribute('aria-hidden', 'true'); g.appendChild(d); }
  d.innerHTML = L.length > 1 ? L.map(function (q, k) { return '<i' + (k ? '' : ' class="on"') + '></i>'; }).join('') : '';
  if (L.length) L[0].w(); glClip(g); if (L.length < 2) return;
  glNear(g); glTick(g); glDrag(g);
}
/* Dec 25 (Zale 12:06: "the episode that you click on should match the cover of what you clicked in from"): the opening slide is the tile's act, and its
   silent clip plays there once, over its own first frame, then the set turns on. No clip on a slow line, with data saver or reduced motion: the still stays. */
var SLOW = (function () { try { return /(^|-)(2g|3g)$/.test((navigator.connection || {}).effectiveType || ''); } catch (x) { return false; } })();
function glClip(g) {
  var q = g._L && g._L[g._n], v = g.querySelector('.sx-glv'); if (!q || !q.clip || !v || NOPV || SLOW) return;
  if (!v.hidden && v.getAttribute('src') === q.clip) return;
  var im = g.querySelector('img.sx-glp'), start = function () {
    if (!g.isConnected || g._L[g._n].clip !== q.clip || g._dr || document.querySelector('.pk-vo:not(.pk-vo-dock):not(.pk-vo-idle)')) { if (g._L[g._n].clip === q.clip) g._cl = 0; return; }
    v.loop = false; v.muted = true; v.style.transition = v.style.transform = ''; v.style.objectPosition = q.po;
    if (v.getAttribute('src') !== q.clip) v.src = q.clip; else try { v.currentTime = 0; } catch (x) {}
    v.style.opacity = '0'; v.hidden = false; g._cl = g._cs = Date.now();
    v.onplaying = function () { v.style.transition = 'opacity .7s ease'; v.style.opacity = '1'; };   /* the photo melts into the film */    /* shown only once a frame is there, so nothing blinks */
    v.onended = function () { if (Date.now() - g._cs < 5500) { v.currentTime = 0; v.play(); return; }   /* a very short clip goes round once more */ g._cl = 0; if (g._next) g._next(); };
    v.onerror = function () { g._cl = 0; v.hidden = true; };
    var p = v.play(); if (p && p.catch) p.catch(function () { g._cl = 0; v.hidden = true; });
  };
  g._cl = Date.now(); var hold = function () { g._cl = Date.now(); setTimeout(start, 2800); };   /* the photo is the picture: it holds almost three seconds before the film melts in (Zale Dec 25 20:00) */
  if (im && !im.complete) im.addEventListener('load', hold, { once: true }); else hold();
}
function glClipOff(g, fade) {
  var v = g.querySelector('.sx-glv'); g._cl = 0; if (!v || v.hidden) return; v.onplaying = v.onended = null;
  var off = function () { v.hidden = true; try { v.pause(); } catch (x) {} v.style.transition = v.style.transform = ''; v.style.opacity = ''; };
  if (!fade) { off(); return; } v.style.transition = 'opacity .9s ease'; v.style.opacity = '0'; v._off = setTimeout(off, 920);
}
function glNear(g) { var L = g._L; setTimeout(function () { if (g.isConnected && g._L === L) { var q = L[(g._n + 1) % L.length]; if (!q.im) { q.im = new Image(); q.im.src = q.src; } } }, 1500); }   /* the next picture is ready before it is asked for */
function glImg(q) { var im = document.createElement('img'); im.className = 'sx-glp'; im.alt = ''; im.style.objectPosition = q.po; glAr(im, q); im.src = q.src; return im; }
/* the picture's own shape, never narrower than 2:3 nor wider than 4:5 */
function glAr(im, q) { var f = function () { if (q && q.clip) im.style.setProperty('--ar', '.8'); else if (im.naturalWidth) im.style.setProperty('--ar', Math.max(.667, Math.min(.8, im.naturalWidth / im.naturalHeight)).toFixed(3)); }; im.addEventListener('load', f); f(); }
function glPut(g, im) { g.insertBefore(im, g.querySelector('.sx-glv') || g.querySelector('.sx-glfd')); }
function glSet(g, k, w) { g._n = k; g._L[k].w(); [].forEach.call(g.querySelectorAll('.gl-dots i'), function (e, j) { e.classList.toggle('on', j === k); }); glNear(g); }
function glTick(g) {
  clearInterval(g._rt); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var turn = g._next = function () {
    if (!g.isConnected) { clearInterval(g._rt); return; }
    if (g._cl && Date.now() - g._cl < 14000) return;   /* the opening clip plays through first */
    if (g._dr || document.hidden || window.__lxHeroHold || g.getBoundingClientRect().top < -30 || document.querySelector('.pk-vo:not(.pk-vo-dock):not(.pk-vo-idle)')) return;
    var L = g._L, k = (g._n + 1) % L.length, im = document.createElement('img'); im.className = 'sx-glp'; im.alt = ''; im.style.cssText = 'opacity:0;transition:opacity .9s ease'; im.style.objectPosition = L[k].po; glAr(im, L[k]);
    im.onload = function () { if (!g.isConnected || g._dr || g._L !== L) return; var old = [].slice.call(g.querySelectorAll('img.sx-glp')); glPut(g, im);
      var v = g.querySelector('.sx-glv'); if (v && !v.hidden) { im.style.transition = 'none'; im.style.opacity = '1'; glClipOff(g, 1); } else { void im.offsetWidth; im.style.opacity = '1'; }
      g._pe = g._ep; g._pt = Date.now(); glSet(g, k); if (L[k].clip) setTimeout(function () { glClip(g); }, 950); setTimeout(function () { old.forEach(function (o) { if (o.parentNode) o.remove(); }); }, 950); };
    im.onerror = function () { if (g._L === L && !g._dr) g._n = k; };
    im.src = L[k].src;
  };
  g._rt = setInterval(turn, 6500);
}
function glDrag(g) {
  if (g._sw) return; g._sw = 1; var sx = 0, sy = 0, dx = 0, lk = -1, t0 = 0, on = null, nx = null, nk = 0, dir = 0, vd = null, EZ = 'transform .32s cubic-bezier(.2,.8,.2,1)';
  g.addEventListener('touchstart', function (e) { if (g._dr === 2 || e.touches.length !== 1 || (e.target.closest && e.target.closest('button,a'))) { lk = -1; return; } var p = e.touches[0]; sx = p.clientX; sy = p.clientY; dx = 0; lk = 0; t0 = Date.now(); nx = null; dir = 0; }, { passive: true });
  g.addEventListener('touchmove', function (e) {
    if (lk < 0 || !g._L || g._L.length < 2) return; var p = e.touches[0], x = p.clientX - sx, y = p.clientY - sy;
    if (!lk) { if (Math.abs(x) > 10 && Math.abs(x) > Math.abs(y) * 1.2) { lk = 1; g._dr = 1; var all = g.querySelectorAll('img.sx-glp'); on = all[all.length - 1]; for (var a = 0; a < all.length - 1; a++) all[a].remove(); on.style.transition = 'none'; on.style.opacity = '1'; vd = g.querySelector('.sx-glv'); if (vd && vd.hidden) vd = null; if (vd) { vd.style.transition = 'none'; g._cl = 0; } } else if (Math.abs(y) > 10) { lk = -1; return; } else return; }
    if (e.cancelable) e.preventDefault(); dx = x; var d = dx < 0 ? 1 : -1, W = g.clientWidth, m = dx * .55;
    if (d !== dir) { if (nx) nx.remove(); dir = d; nk = (g._n + d + g._L.length) % g._L.length; nx = glImg(g._L[nk]); nx.style.transition = 'none'; glPut(g, nx); }
    on.style.transform = 'translate3d(' + m.toFixed(1) + 'px,0,0)'; if (vd) vd.style.transform = on.style.transform; nx.style.transform = 'translate3d(' + ((dir > 0 ? W : -W) + m).toFixed(1) + 'px,0,0)';
  }, { passive: false });
  var end = function () {
    if (lk !== 1 || !nx) { if (lk === 1) g._dr = 0; lk = -1; return; } lk = -1; g._dr = 2;
    var W = g.clientWidth, v = Math.abs(dx) / Math.max(1, Date.now() - t0), go = Math.abs(dx) > 90 || (v > .5 && Math.abs(dx) > 30), a = on, b = nx, d = dir, k = nk;
    a.style.transition = b.style.transition = EZ; a.style.transform = go ? 'translate3d(' + (d > 0 ? -W : W) + 'px,0,0)' : ''; if (vd) { vd.style.transition = EZ; vd.style.transform = a.style.transform; } b.style.transform = go ? 'translate3d(0,0,0)' : 'translate3d(' + (d > 0 ? W : -W) + 'px,0,0)';
    if (go) glSet(g, k);   /* the words change as the picture lands under the finger, not after */
    setTimeout(function () { (go ? a : b).remove(); var s = go ? b : a; s.style.transition = s.style.transform = ''; g._dr = 0; if (vd) { if (go) glClipOff(g); else { vd.style.transition = vd.style.transform = ''; g._cl = Date.now(); } } vd = null; if (go) glClip(g); glTick(g); }, 340);
  };
  g.addEventListener('touchend', end); g.addEventListener('touchcancel', end);
}
/* Dec 24 (Zale 10:29: "we need to build the series photo reels"): a series page's hero turns through that series' top eight, each
   with its own name, season and episode; the gold play starts that episode in its season. The eight and their pictures come from
   lx/series_reels.json (series_reels.py). A series with no reel keeps turning through the season on screen (glTurn). */
var REEL = null, REELP = null;
function reelFor(t) { var r = REEL && REEL.series && REEL.series[t]; if (!r) return null; if (!r._L) { var by = {}; E.forEach(function (e, i) { if (!(e[0] in by)) by[e[0]] = i; });
  r._L = r.slides.map(function (x) { return { i: by[x.u], im: x.img, po: x.pos, x: x }; }).filter(function (q) { return q.i != null && q.im; }); } return r._L.length > 1 ? r._L : null; }
function reelLoad(cb) { if (!REELP) REELP = fetch('lx/series_reels.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (j) { REEL = j || {}; }); REELP.then(cb); }
/* The slide a series page opens on: the act on its Watch tile, read from the tile itself so the two cannot drift apart. x is the reel's own slide of that act, if it has one. */
function epTxt(e, n) { return 'S' + e[3] + (n ? ' \u00b7 E' + n : '') + (e[2] && !/^(pt \d|full set|title tbd)/i.test(e[2]) ? ' \u00b7 \u201c' + e[2] + '\u201d' : ''); }
function openSlide(sh) {
  var i = coverEp(sh), s = SH[sh]; if (i == null) return null; var e = E[i], n = showEps(sh, e[3]).indexOf(i) + 1, c = s.pv && s.pv.v, D0 = 'tools/lineup_2027_r1/previews/open_' + c + (innerWidth / innerHeight < .72 ? '-tall' : ''),   /* the tall cut follows the performer; both are made by build/open_clips.py */
     P = OPENPIC[e[0]] || [s.im, pofix(s.im, s.po || '') || '50% 40%'];
  var o = OPENPHO[s.t], rv = rcOf(e[0]) || (c && RCV[c] ? c : ''), R0 = rv && 'tools/lineup_2027_r1/previews/reel_' + rv + (rcTall() ? '-tall' : ''); if (o) return { i: i, n: n, src: s.im, po: s.po, clip: R0 ? R0 + '.mp4' : '' }; if (R0) return { i: i, n: n, src: R0 + '.webp', po: '50% 50%', clip: R0 + '.mp4' };
  return { i: i, n: n, src: c ? D0 + '.jpg' : iurl(P[0]), po: c ? '50% 50%' : P[1], clip: c ? D0 + '.mp4' : '' };
}
function glSlide(g, i, n, src, po, clip) { var e = E[i], rv = clip || NOPV || SLOW ? '' : rcOf(e[0]); if (rv) { rv = 'tools/lineup_2027_r1/previews/reel_' + rv + (rcTall() ? '-tall' : ''); clip = rv + '.mp4'; }   /* the photo stays the still */ return { src: src, po: po || '50% 40%', clip: clip || '', w: function () { g._ep = i; glSea(g, e[3]);
  var go = g.querySelector('.sx-glgo'); if (go) go.setAttribute('aria-label', 'Play ' + band(e) + ', ' + e[3]);   /* Dec 24 (Site QA -8): the play button names the act it will start, not the season on screen */
  glWords(g, band(e), epTxt(e, n)); } }; }
function glReel(g, L, o) {
  if (o) L = L.filter(function (q) { return q.i !== o.i && fold(band(E[q.i])) !== fold(band(E[o.i])); }).slice(0, 7);
  var S = L.map(function (q) { return glSlide(g, q.i, q.x.episode, iurl(q.im), q.po); }); if (o) S.unshift(glSlide(g, o.i, o.n, o.src, o.po, o.clip)); if (!S.length) return;
  var im0 = g.querySelector('img.sx-glp'); if (!im0) { im0 = glImg(S[0]); glPut(g, im0); } glAr(im0, S[0]); if (im0.getAttribute('src') !== S[0].src) im0.src = S[0].src; im0.style.objectPosition = S[0].po;
  glSpin(g, S);
}
function chSync() {
  var g = $('.sx-gl'); if (!g) return; var ix = chList(), e0 = ix.length ? E[ix[0]] : null, im = g.querySelector('.sx-glp');
  if (e0 && im) { im.src = iurl(e0[5]); im.style.objectPosition = pofix(e0[5], e0[6] || '') || '50% 40%'; }
  g.querySelector('.sx-gllc').textContent = ix.length + (ix.length === 1 ? ' act' : ' acts');
  var C = g.querySelector('.ds-gcard'); if (C && C.offsetHeight) g.style.setProperty('--sx-ch', C.offsetHeight + 'px');
  glTurn(g, ix, function (e) { return [e[2] && !/^(pt \d|full set|title tbd)/i.test(e[2]) ? '\u201c' + e[2] + '\u201d' : '', e[3]].filter(Boolean).join(' \u00b7 '); });
  if (!g._w) { g._w = 1; g.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    if (b.classList.contains('sx-glgo')) { chPlay(g._at); return; }
    if (b.classList.contains('sx-glsh2')) { var su = location.href.split('#')[0] + '#/watch?c=' + CHC.id; if (navigator.share) navigator.share({ title: chanOf(CHC.id).t + ' \u00b7 Pickathon', url: su }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(su); return; }
    }); }
}
function drawChan() {
  if (CHC.st != null && $('.sx-glch')) {
    var L0 = chList(), bx = $('.sx-season');
    $$('.sx-chips:not(.ds-wch) .sx-chip').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-y') === CHC.st); });
    bx.innerHTML = '<ol class="sx-eps">' + L0.map(function (i) { var e = E[i], st = e[9] || (SH[e[7]].k === 'none' ? '' : SH[e[7]].t);
      return '<li class="sx-erw"><button type="button" class="sx-er" data-ep="' + i + '" aria-label="Play ' + esc(cap(e)) + '">' + thumb(e, 1) + '<span class="sx-er-t"><span class="sx-er-a">' + esc(band(e)) + '</span>' + (e[2] ? '<span class="sx-er-s">' + esc(e[2]) + '</span>' : '') + '<span class="sx-er-m">' + (st ? serLogo(SH[e[7]].t, st) : '') + esc((st ? st + ' · ' : '') + yl(e[3])) + '</span></span></button></li>'; }).join('') + '</ol>';
    bx.setAttribute('data-n', L0.length); chSync(); return;
  }
  var ix = chanEps(CHC.id, CHC.y), box = $('.sx-season'), sea = (chanOf(CHC.id).hk || {})[CHC.y];
  $$('.sx-chip').forEach(function (b) { var on = b.getAttribute('data-y') === CHC.y; b.setAttribute('aria-selected', on); b.textContent = on ? yl(b.getAttribute('data-y')) : b.getAttribute('data-y'); });
  box.innerHTML = hookHtml(sea) + '<ol class="sx-eps">' + ix.map(function (i) {
    var e = E[i], st = e[9] || (SH[e[7]].k === 'none' ? '' : SH[e[7]].t);   /* a stage episode names its own place-year (round 14) */
    return '<li class="sx-erw"><button type="button" class="sx-er" data-ep="' + i + '" aria-label="Play ' + esc(cap(e)) + '">' + thumb(e, 1) + '<span class="sx-er-t">' + '<span class="sx-er-a">' + esc(band(e)) + '</span>'
      + (e[2] ? '<span class="sx-er-s">' + esc(e[2]) + '</span>' : '') + '<span class="sx-er-m">' + (st ? serLogo(SH[e[7]].t, st) : '') + esc((st ? st + ' · ' : '') + yl(e[3])) + '</span></span></button></li>';   /* Dec 9 (Zale): channel episodes name the series they came from, with its logo */
  }).join('') + '</ol>';
  box.setAttribute('data-n', ix.length); hookFit();
}

/* ---------------- ONE RULE FOR EVERY TAP (round 11) ----------------
   An episode tapped anywhere on Watch opens its own show at its season, starts it and plays on through the rest of that season, then
   stops. Back returns to where the tap came from. A song with no listed place has no show page: it plays where it is. */
var STACK = [];
/* Dec 12 19:15 (Zale: "show = player page"): on a phone the player is the show page. A show or episode tap opens the player with its
   season context and leaves Watch where it was, so back (or the dock) returns to where the tap came from, never to the old show page. */
var CUE = 0;   /* Dec 12 20:15: a series tile on a phone opens cued (year-page opening), not playing */
function GLH() { try { return PHONE() || (!!window.__S1 && matchMedia('(min-width:900px)').matches); } catch (x) { return false; } }   /* Dec 22: series open the same way on a computer */
function PHONE() { try { return matchMedia('(max-width:899px) and (min-height:521px)').matches; } catch (x) { return false; } }
/* Dec 18 (Zale 03:21): the desktop player is now the series card (shows, seasons, episodes, back and X), so on every screen a show or an
   episode opens straight in the player; the old in-page show page under it made Back land on a stale Galaxy Barn page */
function POP() { return PHONE() || !!window.__pkRadio; }
function snap() { return !VIEW ? { kind: '', top: getY() } : { kind: VIEW, sh: CUR && CUR.sh, y: CUR && CUR.y, ch: CHC && CHC.id, cy: CHC && CHC.y, ai: ARTI, q: inp.value, top: getY() }; }
function back() {
  var s = STACK.pop();
  if (!s || !s.kind) { home(); if (s) toY(s.top); return; }
  if (s.kind === 'show') open('show', vShow(s.sh, s.y), drawSeason);
  else if (s.kind === 'chan') open('chan', vChan(s.ch, s.cy), drawChan);
  else if (s.kind === 'artist') open('artist', vArtist(s.ai), tlAfter);
  else { open('search', vSearch()); inp.value = s.q || ''; $('.sx-cancel').hidden = false; drawSearch(inp.value); }
  setTimeout(function () { toY(s.top); }, 0);
}
function goEp(i) {
  var e = E[i]; if (!e) return;
  var sh = e[7], y = e[3];
  if (SH[sh].k === 'none') { play([i], ''); return; }
  /* Dec 18: the season plays in its own order from the tapped episode, so Episode 7 is Episode 7 whichever tile opened it */
  if (POP() && window.__pkRadio) { CUR = { sh: sh, y: y }; var ix0 = showEps(sh, y), p0 = Math.max(0, ix0.indexOf(i)); play(ix0, SH[sh].t + ' · ' + yl(y), true, p0); return; }
  if (VIEW === 'show' && CUR && CUR.sh === sh) { if (CUR.y !== y) { CUR.y = y; drawSeason(); } }
  else { STACK.push(snap()); open('show', vShow(sh, y), drawSeason); }
  var ix = showEps(sh, y), p = ix.indexOf(i);
  $$('.sx-erw.is-now').forEach(function (r) { r.classList.remove('is-now'); });
  var row = $('.sx-season .sx-er[data-p="' + p + '"]'); if (row) row.parentNode.classList.add('is-now');
  /* Dec 24 (design_studio-1199 note 1): the season plays in its own order from the tapped episode on the computer too, so the card
     reads the same episode number as the tile (the queue used to be turned so the tapped one read "Episode 1") */
  window.__sxQ = { sh: SH[sh].t, y: y, ix: ix, at: Math.max(0, p) };   /* tests read the queue */
  play(ix, SH[sh].t + ' · ' + yl(y), true, Math.max(0, p));
}

/* round 15 (Zale Dec 7 17:34): a season's words read as one short paragraph, up to four lines with no click; "More" shows only when
   the text runs past four lines (hookFit, after drawing). */
function hookHtml(sea) { return sea ? '<div class="sx-hook"><p class="sx-hk">' + esc(sea.h) + (sea.r ? ' ' + esc(sea.r) : '') + '</p><button type="button" class="sx-more" aria-expanded="false" hidden>More</button></div>' : ''; }
function hookFit() { var p = $('.sx-hk'), b = $('.sx-hook .sx-more'); if (p && b) b.hidden = p.scrollHeight <= p.clientHeight + 2; }
/* ---------------- ARTIST: EVERY EPISODE ---------------- */
function artEps(ai) { var o = []; E.forEach(function (e, i) { if (e[8] === ai && !NONMUSIC(e[7])) o.push(i); }); return o; }
/* round 11 (Zale 14:16, "Bring back timeline"): the artist screen is the Archive's act timeline (arc.js, Dec 2 design: dates big left of
   the line, facts right, each visit = that year's badge with its 4:5 card, the growth line colored by class and widened by room size, the
   payoff line above). The timeline code is arc.js's own, copied in at build time (TLV below); the Watch hero stays on top. A visit's card
   plays that act's songs from that year in their own show and season. */
var ARTI = -1;
function vArtist(ai) {
  var a = AR[ai], ix = artEps(ai); ARTI = ai;
  var sl = a[1], tl = TLV ? TLV.view(sl) : '';
  return backBar(backLab()) + '<section class="sx-sh-hero sx-ar-hero">' + pic(a[3], a[4], false) + '<span class="sx-shade"></span><div class="sx-sh-t">'
    + (a[5] ? '<p class="sx-kick sx-ls">' + esc(a[5]) + ' · ' + yl(a[6]) + '</p>' : '') + '<h1 class="sx-d sx-sh-n">' + esc(a[0]) + '</h1></div></section>'
    + '<div class="sx-body">' + (a[2] ? '<p class="sx-line">' + esc(a[2]) + '</p>' : '')
    + (a[7] ? '<p class="sx-about"><a href="#" class="sx-link" data-act="' + ai + '">More about ' + esc(a[0]) + ICON.arrow + '</a></p>' : '')
    + '<p class="sx-sub sx-tlsub">' + plural(ix.length, 'song') + ' filmed. Tap a summer to play it.</p>'
    + '<div class="sx-tlv" data-ai="' + ai + '">' + tl + '</div></div>';
}
function tlAfter() { if (!TLV) return; TLV.draw(); setTimeout(TLV.draw, 60); setTimeout(TLV.draw, 600); }
window.__sxTlRedraw = function () { if (VIEW !== 'artist' || ARTI < 0 || !TLV) return; var b = $('.sx-tlv'); if (b) { b.innerHTML = TLV.view(AR[ARTI][1]); tlAfter(); } };
/* Zale 14:21: on the artist screen a tap stays here and plays the act's own mini archive: every Watch episode of the act in time order
   (oldest year first; within a year by show, then episode), starting at the tapped one and wrapping round to end just before it */
function actQueue(ai) { return artEps(ai).slice().sort(function (p, q) { return E[p][3] - E[q][3] || E[p][7] - E[q][7] || p - q; }); }
function tlPlay(ai, y) {
  var all = actQueue(ai), k = -1;
  for (var j = 0; j < all.length; j++) if (E[all[j]][3] === String(y)) { k = j; break; }
  if (k < 0) return;
  var q = all.slice(k).concat(all.slice(0, k));
  window.__sxQ = { act: AR[ai][0], ix: q };
  play(q, AR[ai][0]);
}
/*__ARCTL__*/

/* ---------------- SEARCH ---------------- */
function vSearch() { return '<div class="sx-body sx-res" aria-live="polite"></div>'; }
function drawSearch(q) {
  var box = $('.sx-res'); if (!box) return;
  var f = fold(q);
  if (!f) { box.innerHTML = '<p class="sx-sub sx-hint">Type an artist’s name. Every song we filmed of them opens in one tap.</p>'; return; }
  var hit = [];
  AR.forEach(function (a, i) { var n = fold(a[0]), w = (' ' + a[0].toLowerCase()).indexOf(' ' + q.toLowerCase().trim()); var at = n.indexOf(f); if (at < 0 && fold(a[0].replace(/^the\s+/i, '')).indexOf(f) < 0) return; hit.push([at === 0 ? 0 : w >= 0 ? 1 : 2, a[0].length, i]); });
  hit.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  hit = hit.slice(0, 8);
  if (!hit.length) { box.innerHTML = '<p class="sx-sub sx-hint">No artist by that name in the films yet.</p>'; return; }
  var top = hit[0][2], tix = artEps(top).slice().sort(function (a, b) { return E[b][3] - E[a][3]; }), lid = list(tix);
  function mark(n) { var k = n.toLowerCase().indexOf(q.toLowerCase().trim()); return k < 0 ? esc(n) : esc(n.slice(0, k)) + '<mark>' + esc(n.slice(k, k + q.trim().length)) + '</mark>' + esc(n.slice(k + q.trim().length)); }
  box.innerHTML = '<h2 class="sx-lab">Artists</h2><ul class="sx-rows">' + hit.map(function (h) {
    var a = AR[h[2]], n = artEps(h[2]), sh = {}; n.forEach(function (i) { if (SH[E[i][7]].k !== 'none') sh[E[i][7]] = 1; });
    return '<li><button type="button" class="sx-ar" data-a="' + h[2] + '"><span class="sx-av">' + pic(a[3], a[4]) + '</span><span class="sx-ar-t"><span class="sx-ar-n">' + mark(a[0]) + '</span>'
      + (a[5] ? '<span class="sx-ar-m">' + esc(a[5]) + ' · ' + yl(a[6]) + '</span>' : '') + '<span class="sx-ar-m">' + plural(n.length, 'episode') + (Object.keys(sh).length ? ' in ' + plural(Object.keys(sh).length, 'show') : '') + '</span></span>' + ICON.arrow + '</button></li>';
  }).join('') + '</ul><h2 class="sx-lab">Episodes</h2><ul class="sx-rows">' + tix.slice(0, 6).map(function (i, p) {
    var e = E[i], st = SH[e[7]].k === 'none' ? '' : SH[e[7]].t;
    return '<li><button type="button" class="sx-rw" data-ep="' + i + '" aria-label="Play ' + esc(cap(e)) + '">' + RING.replace('sx-ring', 'sx-ring sx-ring-o') + '<span class="sx-rw-t"><span class="sx-rw-a">' + esc(e[2] || band(e)) + '</span><span class="sx-rw-m">' + esc((st ? st + ' · ' : '') + yl(e[3])) + '</span></span></button></li>';
  }).join('') + '</ul>';
}

/* ---------------- STYLES SHEET ---------------- */
function openStyles() {
  var o = document.createElement('div'); o.className = 'sx-sheet'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Styles');
  o.innerHTML = '<div class="sx-sheet-in"><div class="sx-rh sx-rh-in"><h2 class="sx-d sx-h2">Styles</h2><button type="button" class="sx-btn sx-sheet-x" aria-label="Close styles">Close</button></div><p class="sx-sub">Pick a style. The three channels play only that style, and a row of its songs opens under them.</p><div class="sx-stys">'
    + ['All styles'].concat(D.sty).map(function (t, i) { var on = i ? STY === t : !STY; return '<button type="button" class="sx-styt" data-sty="' + (i ? esc(t) : '') + '" aria-pressed="' + on + '">' + esc(t) + '</button>'; }).join('') + '</div></div>';
  el.appendChild(o); var f = o.querySelector('[aria-pressed=true]') || o.querySelector('.sx-styt'); try { f.focus(); } catch (x) {}
}
function closeStyles() { var o = $('.sx-sheet'); if (o) o.remove(); var b = $('.sx-sty-b'); if (b) try { b.focus(); } catch (x) {} }
function setStyle(t) {
  STY = t || ''; closeStyles(); styleRow();
  var b = $('.sx-sty-b span'); if (b) b.textContent = STY || 'Styles';
  if (STY) { var r = $('.sx-styrow'); if (r) r.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
}

/* ---------------- frame, views, taps ---------------- */
/* Site QA -22 (Dec 24): lx_runtime.js may already show this page's first screen (lx/arc_first.json, drawn by hHero and chanRow above, see
   arc_first.js). Its hero and first row stay as they are, pictures and scroll included; the rest of the page is added around them. */
var _old = el.querySelector('.sx'), _keep = _old && _old.hasAttribute('data-first') ? { h: _old.querySelector('.sx-hero'), r: _old.querySelector('[data-chrow]') } : null; if (_old) _old.remove();
el.insertAdjacentHTML('beforeend', '<div class="sx"><div class="sx-top" role="search"><label class="sx-sf">' + ICON.search + '<input type="search" placeholder="Find an artist" aria-label="Find an artist" autocomplete="off" enterkeyhint="search"></label><button type="button" class="sx-btn sx-cancel" hidden>Cancel</button></div>'
  + '<div class="sx-home">' + hHome() + '</div><div class="sx-view" hidden></div></div>');
if (_keep) [[_keep.h, '.sx-home .sx-hero'], [_keep.r, '.sx-home [data-chrow]']].forEach(function (k) { var n = $(k[1]); if (!n || !k[0]) return; var rl = k[0].querySelector('.sx-rail'), x = rl ? rl.scrollLeft : 0; n.parentNode.replaceChild(k[0], n); if (rl && x) rl.scrollLeft = x;
  [].forEach.call(k[0].querySelectorAll('img[data-fb]'), function (t) { if (t.complete && t.naturalWidth === 120) { t.src = t.getAttribute('data-fb'); t.removeAttribute('data-fb'); } }); });
wluPaint();
var HOMEY = 0, VIEW = '';
function scroller() { var e = root.host; while (e && e !== document.body) { var o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 4) return e; e = e.parentElement; } return null; }
function getY() { var s = scroller(); return s ? s.scrollTop : (window.pageYOffset || 0); }
function toY(y) { try { var s = scroller(); if (s) s.scrollTop = y; else window.scrollTo(0, y); } catch (x) {} }
function open(kind, html, after) {
  if (!VIEW) HOMEY = getY();
  if (NOW) stopPv(NOW);
  VIEW = kind; var v = $('.sx-view'); v.innerHTML = html; v.hidden = false; $('.sx-home').hidden = true; el.setAttribute('data-view', kind);
  if (after) after();
  if (kind !== 'search') toY(0);
  watchHero(); bleed();
}
var FROMTILE = 0;
window.addEventListener('pk-vo-close', function () { if (FROMTILE) { FROMTILE = 0; home(); } });
function home() {
  if (NOW) stopPv(NOW);
  var sh0 = $('.sx-view .sx-sh-hero'); if (sh0 && IO) IO.unobserve(sh0);
  VIEW = ''; var v = $('.sx-view'); v.hidden = true; v.innerHTML = ''; $('.sx-home').hidden = false; el.removeAttribute('data-view'); CUR = null; CHC = null; ARTI = -1; STACK = [];
  var i = $('.sx-sf input'); i.value = ''; $('.sx-cancel').hidden = true; toY(HOMEY); bleed();
}
var inp = $('.sx-sf input');
inp.addEventListener('focus', function () { $('.sx-cancel').hidden = false; if (VIEW !== 'search') { open('search', vSearch()); drawSearch(inp.value); } });
inp.addEventListener('input', function () { if (VIEW !== 'search') open('search', vSearch()); drawSearch(inp.value); });
inp.addEventListener('keydown', function (e) { if (e.key === 'Escape') { inp.blur(); home(); } if (e.key === 'Enter') { var b = $('.sx-res .sx-ar'); if (b) b.click(); } });
el.addEventListener('click', function (e) {
  var t = e.target, b;
  if (t.closest('.sx-glch .sx-glx')) { e.preventDefault(); back(); return; }   /* Dec 25: the header's Back presses this one; Discoveries, Legends and Deep cuts had none, so a phone had no way back to Watch */
  if ((b = t.closest('[data-wlu]'))) { e.preventDefault(); wluMenu(b); return; }
  if ((b = t.closest('[data-wluk]'))) { e.preventDefault(); WLU = b.getAttribute('data-wluk'); var m0 = $('.sx-lumn'); if (m0) m0.remove(); wluPaint(); return; }
  if ((b = t.closest('[data-wlux]'))) { e.preventDefault(); WLU = 'music'; wluPaint(); return; }
  if ((b = t.closest('.sx-cancel'))) { e.preventDefault(); inp.blur(); home(); return; }
  if ((b = t.closest('.sx-back'))) { e.preventDefault(); back(); return; }
  if ((b = t.closest('[data-snd]')) && b.getAttribute('data-snd') !== 'ep') { e.preventDefault(); e.stopPropagation(); if (NOW) stopPv(NOW);
    if (b.getAttribute('data-snd') === 'hero' && HERO.ei != null) { goEp(HERO.ei); return; }
    var L1 = b.getAttribute('data-snd') === 'hero' ? { u: HERO.u, c: [HERO.n, HERO.s, yl(HERO.y)].filter(Boolean).join(' \u00b7 ') } : { u: vurl(SH[+b.getAttribute('data-i')].pv.u), c: SH[+b.getAttribute('data-i')].pv.c };
    try { window.__pkRadio([L1], b.getAttribute('data-snd') === 'hero' ? '' : SH[+b.getAttribute('data-i')].t); } catch (x) {} return; }
  if ((b = t.closest('[data-acad]'))) { e.preventDefault(); if (NOW) stopPv(NOW); var A = acadList(), p0 = +b.getAttribute('data-acad'), L = A.slice(p0).concat(A.slice(0, p0)).map(function (r) { return { u: vurl(r[0]), c: r[1] + ' \u00b7 Full set', k: null, a: r[1], s: 'Full set', y: r[2], th: iurl(r[3]), po: r[4] }; });
    try { window.__pkRadio(L, 'A Concert A Day'); } catch (x) {} return; }
  if ((b = t.closest('[data-hero]'))) { e.preventDefault(); var h = HERO; if (NOW) stopPv(NOW); if (h.ei != null) { goEp(h.ei); return; } try { window.__pkRadio([{ u: h.u, c: [h.n, h.s, yl(h.y)].filter(Boolean).join(' · ') }], ''); } catch (x) {} return; }
  if ((b = t.closest('[data-ep]')) && VIEW === 'chan' && $('.sx-glch')) { e.preventDefault(); chPlay(chList().indexOf(+b.getAttribute('data-ep'))); return; }   /* Discoveries, Legends, Deep cuts: the act plays inside its own list */
  if (!VIEW && (b = t.closest('[data-chrow]')) && t.closest('[data-ep]')) { e.preventDefault(); var ce = +t.closest('[data-ep]').getAttribute('data-ep'); STACK.push(snap()); open('chan', vChan(b.getAttribute('data-chrow')), drawChan); chPlay(Math.max(0, chList().indexOf(ce))); return; }   /* Dec 25 (Zale 20:13: a play symbol starts that film at once): the act on the tile plays inside Discoveries, and Discoveries is the page behind it. Was: Dec 24, ds-1188, opened the page only */
  if ((b = t.closest('[data-ep]'))) { e.preventDefault(); goEp(+b.getAttribute('data-ep')); return; }   /* round 11: any episode opens its own show at its season and plays on through that season */
  if ((b = t.closest('[data-she]'))) { e.preventDefault(); goEp(+b.getAttribute('data-she')); return; }
  if ((b = t.closest('.sx-tlv [data-ay]'))) { e.preventDefault(); e.stopPropagation(); tlPlay(+b.closest('[data-ai]').getAttribute('data-ai'), b.getAttribute('data-ay')); return; }
  if ((b = t.closest('[data-ch]'))) { e.preventDefault(); STACK.push(snap()); open('chan', vChan(b.getAttribute('data-ch')), drawChan); return; }
  /* Dec 24 (Zale 02:36 and 02:50, design_studio-1188): a series tile on Watch opens the series page (big hero, the top eight turning) at
     every size. It never jumps into the player; an episode on that page does. Back from the page returns to Watch (STACK). */
  if ((b = t.closest('[data-show]'))) { e.preventDefault(); STACK.push(snap()); open('show', vShow(+b.getAttribute('data-show')), drawSeason); try { el.scrollIntoView({ block: 'start' }); } catch (x) {} return; }
  if ((b = t.closest('.sx-chip'))) { e.preventDefault(); if (NOW && NOW.classList.contains('sx-erw')) stopPv(NOW); if (VIEW === 'chan') { if ($('.sx-glch')) CHC.st = b.getAttribute('data-y'); else CHC.y = b.getAttribute('data-y'); drawChan(); } else { CUR.y = b.getAttribute('data-y'); var gp = $('.sx-gl'); if (gp) gp._pick = 1; drawSeason(); } return; }
  if ((b = t.closest('.sx-play'))) { e.preventDefault(); if (VIEW === 'chan') play(chanEps(CHC.id, CHC.y), CHC.t + ' · ' + yl(CHC.y), true); else play(showEps(CUR.sh, CUR.y), SH[CUR.sh].t + ' · ' + yl(CUR.y), true); return; }
  if ((b = t.closest('.sx-shuf'))) { e.preventDefault(); if (VIEW === 'chan') play(shuffle(chanEps(CHC.id, CHC.y)), CHC.t + ' · ' + yl(CHC.y)); else play(shuffle(showEps(CUR.sh)), SH[CUR.sh].t); return; }
  if ((b = t.closest('.sx-more'))) { e.preventDefault(); var r = $('.sx-hk'); if (r) { var op = r.classList.toggle('is-open'); b.setAttribute('aria-expanded', op); b.textContent = op ? 'Less' : 'More'; } return; }
  if ((b = t.closest('[data-li]'))) { e.preventDefault(); var L = LISTS[b.getAttribute('data-li')] || [], p = +b.getAttribute('data-p') || 0;
    /* Dec 24 (design_studio-1199 note 1; found again in my own test: tile 3 opened as "Episode 1"): the list plays in its own order from
       the tapped row, so the card's episode number is the tile's; it used to be turned so the tapped row came first */
    play(L, b.getAttribute('data-lab') || (CUR ? SH[CUR.sh].t + ' · ' + yl(CUR.y) : ''), !!b.closest('.sx-season'), p); return; }
  if ((b = t.closest('.sx-ar[data-a]'))) { e.preventDefault(); inp.blur(); $('.sx-cancel').hidden = true; STACK.push(snap()); open('artist', vArtist(+b.getAttribute('data-a')), tlAfter); return; }
  if ((b = t.closest('[data-act]'))) { e.preventDefault(); e.stopPropagation(); var a = AR[+b.getAttribute('data-act')]; try { go('act', { n: a[0], y: a[6] || '' }); } catch (x) {} return; }
  if ((b = t.closest('.sx-sty-b'))) { e.preventDefault(); openStyles(); return; }
  if ((b = t.closest('.sx-styt'))) { e.preventDefault(); setStyle(b.getAttribute('data-sty')); return; }
  if ((b = t.closest('.sx-sty-x'))) { e.preventDefault(); setStyle(''); return; }
  if ((b = t.closest('.sx-sheet-x')) || t.classList.contains('sx-sheet')) { e.preventDefault(); closeStyles(); return; }
});
docOn('keydown', function (e) { if (e.key === 'Escape' && $('.sx-sheet')) closeStyles(); });
el.addEventListener('scroll', onScroll, true); docOn('scroll', onScroll, true);
el.addEventListener('timeupdate', function (e) { var v = e.target; if (!v.classList || !v.classList.contains('sx-pv') || !v.duration) return; var g = v.parentNode.querySelector('.sx-pg i'); if (g) g.style.width = (v.currentTime / v.duration * 100).toFixed(1) + '%'; }, true);
el.addEventListener('mouseover', function (e) { if (!HOVER || NOPV) return; var b = e.target.closest && e.target.closest('.sx-tile.sx-pvbox'); if (!b || b === HOV) return; HOV = b; clearTimeout(hT); hT = setTimeout(function () { if (HOV === b) startPv(b); }, 800); });
/* Dec 18 23:44-23:51 (Zale approved the mock, dropped the extra button): hovering a Summer poster for half a second grows a card over it,
   Netflix-style: that summer's lead video plays silently on top with a thin gold progress line and a sound-off mark, then one gold play
   button (plays that video and on through its season), "SUMMER YEAR", the summer's line, and "N VIDEOS · top places". A click anywhere
   else on the card opens the summer. Leaving the card shrinks it back to the poster. */
var HC = null, hcT = 0;
function hcPick(y, line) { var best = -1, img = -1, lf = fold(line || ''); for (var k0 = 0; k0 < E.length; k0++) { var b0 = fold(band(E[k0])); if (String(E[k0][3]) === String(y) && b0.length > 2 && lf.indexOf(b0) >= 0 && E[k0][5]) return k0; }   /* the act the summer's own line names leads */
  for (var k = 0; k < E.length; k++) { if (String(E[k][3]) !== String(y)) continue; if ((D.pe || {})[k]) { best = k; break; } if (img < 0 && E[k][5]) img = k; } return best >= 0 ? best : img; }
function hcOff() { clearTimeout(hcT); if (HC) { var c = HC; HC = null; c.classList.remove('on'); setTimeout(function () { c.remove(); }, 180); } }
function hcOn(a) {
  var y = (a.getAttribute('aria-label') || '').replace(/^Pickathon (\d{4}).*$/, '$1'); if (!/^\d{4}$/.test(y)) return;
  var r = (D.yrs || []).filter(function (x) { return String(x[0]) === y; })[0] || [y, '', ''];
  var k = hcPick(y, r[2]); var e = k >= 0 ? E[k] : null, n = 0, cnt = {};
  for (var j = 0; j < E.length; j++) if (String(E[j][3]) === y) { n++; var t0 = (SH[E[j][7]] || {}).t; if (t0 && t0 !== '_') cnt[t0] = (cnt[t0] || 0) + 1; }
  var top = Object.keys(cnt).sort(function (p, q) { return cnt[q] - cnt[p]; }).slice(0, 2);
  var pv = k >= 0 ? (D.pe || {})[k] : '', im = e && e[5] ? iurl(e[5]) : '';
  var ser = e ? ((e[9] && e[9] !== '_') ? e[9] : (SH[e[7]] || {}).t || '') : '';
  var cap = e ? esc(band(e)) + (e[2] ? ' \u00b7 \u201c' + esc(e[2]) + '\u201d' : '') + (ser && ser !== '_' ? ' \u00b7 ' + esc(ser) : '') : '';
  var c = document.createElement('div'); c.className = 'sx-hc'; c.setAttribute('data-y', y);
  c.innerHTML = '<div class="m">' + (im ? '<img alt="" src="' + esc(im) + '"' + (e[6] ? ' style="object-position:' + esc(e[6]) + '"' : '') + '>' : '') + (pv ? '<video muted playsinline loop preload="auto" src="' + esc((pv.indexOf('hero_') === 0 ? 'tools/lineup_2027_r1/previews/' + pv : PVD + pv) + '.mp4') + '"></video>' : '') + '<span class="g"><i></i></span><span class="mu" aria-hidden="true">' + SND + '</span>' + (cap ? '<span class="cp">' + cap + '</span>' : '') + '</div>' +
    '<div class="b"><button type="button" class="pl" aria-label="Play Summer ' + y + '" title="Play Summer ' + y + '"' + (k >= 0 ? ' data-ep="' + k + '"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg></button>' +
    '<b class="sx-d" title="Open Summer ' + y + '">Summer ' + y + '</b>' + (r[2] ? '<p>' + esc(r[2]) + '</p>' : '') + '<em>' + n + (n === 1 ? ' video' : ' videos') + (top.length ? ' \u00b7 ' + top.map(esc).join(' \u00b7 ') : '') + '</em></div>';
  var R0 = a.getBoundingClientRect(), W = 400, L = Math.max(16, Math.min(innerWidth - W - 16, R0.left + R0.width / 2 - W / 2)), T = Math.max(76, R0.top + R0.height / 2 - 215);
  c.style.left = Math.round(L) + 'px'; c.style.top = Math.round(T) + 'px';
  /* Dec 18 23:59 (Zale): a click on the card starts the video with sound; only the summer's name opens the summer */
  c.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); var nm = ev.target.closest('.sx-d'); hcOff(); if (nm) { var h = a.getAttribute('href'); if (h) location.hash = h.replace(/^#/, ''); return; } if (k >= 0) goEp(k); });
  c.addEventListener('mouseleave', function (ev) { if (ev.relatedTarget && a.contains(ev.relatedTarget)) return; hcOff(); });
  (el.shadowRoot || el).appendChild ? el.appendChild(c) : document.body.appendChild(c);
  HC = c; requestAnimationFrame(function () { c.classList.add('on'); });
  var v = c.querySelector('video'); if (v) { v.addEventListener('playing', function () { v.classList.add('on'); });
    /* once the visitor has clicked anything on the site (entering Watch counts), the browser lets the clip play with sound */
    var act = false; try { act = !!(navigator.userActivation && navigator.userActivation.hasBeenActive); } catch (x) {}
    if (act) { v.muted = false; c.classList.add('snd'); } v.addEventListener('timeupdate', function () { if (v.duration) c.querySelector('.g i').style.width = (v.currentTime / v.duration * 100).toFixed(1) + '%'; }); try { var p0 = v.play(); if (p0 && p0.catch) p0.catch(function () { v.muted = true; c.classList.remove('snd'); try { v.play(); } catch (x) {} }); } catch (x) {} }
}
el.addEventListener('mouseover', function (e) { if (!HOVER) return; var a = e.target.closest && e.target.closest('a.sx-yr'); if (!a) return; if (HC && HC._a === a) return; clearTimeout(hcT); hcT = setTimeout(function () { hcOff(); hcOn(a); if (HC) HC._a = a; }, 500); });
el.addEventListener('mouseout', function (e) { var a = e.target.closest && e.target.closest('a.sx-yr'); if (!a) return; var to = e.relatedTarget; if (to && (a.contains(to) || (HC && HC.contains(to)))) return; clearTimeout(hcT); if (HC && HC._a === a) hcOff(); });
docOn('scroll', function () { if (HC) hcOff(); }, true);
el.addEventListener('mouseout', function (e) { if (!HOVER || !HOV) return; var to = e.relatedTarget; if (to && HOV.contains(to)) return; var b = HOV; HOV = null; clearTimeout(hT); stopPv(b); resumeHero(); });

/* Dec 19 22:3x (Zale, FINAL layout D for band pages, design_studio-760/-770/-772/-776; spec glass_pattern_dec19_draft1). Built here by
   Lineup & Watch at Design Studio's request (-776), in this one block. On a phone a Watch series opens on its up-first episode: the
   episode's silent preview clip (per-clip crop point when Video Catalog gives one) or the season's picture, with nothing on it. One compact
   glass card (Design Studio's .ds-gcard): row 1 a cream tile with the series mark in dark #2B2628 at 82%, "WATCH · <season>", the series
   name big and the gold play; row 2 the performer + "· Episode 1 of N"; row 3 their own line (lx/blurbs.json "<slug>|<year>", else the
   season's hook, else the series line), two lines; last row LINER NOTES ^ + "N episodes · M seasons". The season chips and episodes follow
   below as today. Play plays the season from episode 1 (the player gives sound on the second tap). */
var GLPV = null, GLBL = null;
['Paddock|paddock', 'Cherry Hill|cherry_hill', 'Grove|grove', 'Windmill|windmill'].forEach(function (p) { p = p.split('|'); if (!SERMARK[p[0]]) SERMARK[p[0]] = p[1]; });   /* Artwork's Dec 19 marks (artwork-47) */
function glLoad(u, cb) { if (!GLPV) GLPV = fetch('lx/pv_clips.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); GLPV.then(cb); }
function glBlurbs(cb) { if (!GLBL) GLBL = fetch('lx/blurbs.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); GLBL.then(cb); }
function glCss() {
  var R = el.getRootNode ? el.getRootNode() : document; if (!R) return; var has = R.getElementById ? R.getElementById('sx-gl-css') : R.querySelector('#sx-gl-css'); if (has) return;
  var out = [];
  if (R !== document) [].forEach.call(document.styleSheets, function (sh) { var rs; try { rs = sh.cssRules; } catch (x) { return; } [].forEach.call(rs || [], function (r) { if (r.cssText && /\.ds-g[a-z]|\.ds-glass/.test(r.cssText)) out.push(r.cssText); }); });
  out.push('.sx-gl{position:relative;height:100svh;min-height:560px;overflow:hidden;background:#000}',
    '.sx-gl>img.sx-glp,.sx-gl>video.sx-glv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
    '.sx-gl>video[hidden]{display:none}',
    /* Dec 25 (Zale 19:23: "Do not zoom in ... You need to zoom out"): on an upright phone the picture is as wide as the screen and only as tall as its own shape allows
       (4:5 for a wide photo or film, its whole self for a tall one), and it melts into the page above the words. Filling the whole screen showed under a third of a wide shot */
    '@media (max-width:899px) and (orientation:portrait){.sx-gl{background:#1C1718}.sx-gl>img.sx-glp,.sx-gl>video.sx-glv{inset:0 0 auto 0;height:auto;aspect-ratio:var(--ar,.8);-webkit-mask-image:linear-gradient(#000 74%,rgba(0,0,0,.55) 88%,transparent);mask-image:linear-gradient(#000 74%,rgba(0,0,0,.55) 88%,transparent)}}',
    '.sx-gl .sx-glsc{position:absolute;left:0;right:0;top:0;height:110px;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0));pointer-events:none}',
    '.sx-gl .sx-glfd{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 50%,rgba(0,0,0,.55) 100%);pointer-events:none}',
    '.sx-gl .ds-gcard{padding:14px 14px 10px;transition:opacity .25s,transform .25s}',
    '.sx-gl .gl-gone{opacity:0;transform:translateY(14px) scale(.97);pointer-events:none}',
    '.sx-gl .sx-gllogo{width:44px;height:44px;border-radius:12px;background:#F2EDE3;display:grid;place-items:center;flex:none}',
    '.sx-gl .sx-gllogo i{display:block;width:82%;height:82%;background:#2B2628;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}',
    '.sx-gl .ds-gttl{min-width:0;flex:1}.sx-gl .ds-gt{font-size:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.sx-gl .ds-gplay.sx-glgo{width:48px!important;height:48px!important;margin-left:8px;display:grid!important;place-items:center;flex:none;border:0!important;border-radius:50%!important;background:#F2CF62!important;color:#2B2628!important;padding:0!important}',
    '.sx-gl .sx-glpf{margin:14px 2px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.sx-gl .sx-glpf b{font:400 19px/1.1 "Pickathon 2014",sans-serif;text-transform:uppercase;letter-spacing:.02em;color:#F2EDE3}',
    '.sx-gl .sx-glpf small{font:600 13px/1 "Bricolage Grotesque",system-ui,sans-serif;color:rgba(242,237,227,.72)}',
    '.sx-gl .sx-glpl{margin:6px 2px 0;font:500 15px/1.35 "Bricolage Grotesque",system-ui,sans-serif;color:rgba(242,237,227,.92);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}',
    '.sx-gl .sx-glpl:empty{display:none}',
    '.sx-gl .gl-dots{position:absolute;left:0;right:0;top:calc(14px + env(safe-area-inset-top,0px));z-index:4;display:flex;justify-content:center;gap:6px;pointer-events:none}.sx-gl .gl-dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.4)}.sx-gl .gl-dots i.on{background:#fff}@media (min-width:900px){.sx-gl .gl-dots{display:none}}',
    '.sx-gl .sx-glln{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:44px;margin-top:12px;padding:10px 2px 0;border:0;border-top:1px solid rgba(255,255,255,.12);background:none;color:inherit;cursor:pointer}',
    '.sx-gl .sx-gllk{display:inline-flex;align-items:center;gap:6px;font:800 12px/1 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#F2CF62}',
    '.sx-gl .sx-gllc{font:600 14px/1 "Bricolage Grotesque",system-ui,sans-serif;color:rgba(242,237,227,.72)}',
    '.sx-gl .ds-gcard{position:absolute;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:5}',
    '.sx-gl .sx-glln{min-height:44px}',
    '.sx-gl .sx-gllr{display:flex;align-items:stretch;gap:6px;margin-top:12px;border-top:1px solid rgba(255,255,255,.12)}',
    '.sx-gl .sx-gllr .sx-glln{flex:1;margin:0!important;border-top:0!important;gap:12px}',
    '.sx-gl .sx-glsh2{flex:none;width:44px;height:44px;align-self:flex-end;display:grid;place-items:center;padding:0;border:0;background:none;color:#F2EDE3;cursor:pointer}',
    '#arc .sx .sx-ov .sx-oser:not(#pkz){font-size:12px!important;letter-spacing:.08em}',
    '#arc .sx .sx-ph .sx-yb:not(#pkz){font-size:14px!important}',
    '#arc .sx .ut .mt:not(#pkz),#arc .ut .mt:not(#pkz){font-size:12px!important;letter-spacing:.06em}',
    '.sx-gl .sx-glpl:not(#pkz){display:block;-webkit-line-clamp:unset;overflow:visible;margin-top:10px}',
    '.sx-gl .sx-glon{position:absolute;left:18px;right:18px;bottom:calc(var(--sx-ch,170px) + 28px);z-index:5;display:flex;align-items:center;gap:12px;transition:opacity .25s,transform .25s}',
    '.sx-gl .sx-glon .sx-glpf{flex:1;min-width:0;margin:0;white-space:normal;display:flex;flex-direction:column;gap:4px;text-shadow:0 1px 10px rgba(0,0,0,.55)}',
    '.sx-gl .sx-glon .sx-glpf b{font-size:24px;line-height:1.02;overflow-wrap:anywhere}',
    '.sx-gl .sx-glon .sx-glpf small{font-size:14px;line-height:1.25;color:rgba(242,237,227,.92)}',
    '.sx-gl .sx-glon .ds-gplay.sx-glgo{width:52px!important;height:52px!important;margin:0}',
    '.sx-gl .sx-glx,.sx-gl .sx-glsh{position:absolute;top:14px;z-index:6;width:44px;height:44px;display:grid;place-items:center;padding:0;border:.5px solid rgba(255,255,255,.2);border-radius:50%;background:rgba(20,17,18,.42);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#F2EDE3;cursor:pointer}',
    '.sx-gl .sx-glx{left:14px}.sx-gl .sx-glsh{right:14px}',
    /* the Watch bar above already carries back, search and share over the picture: the page adds no second pair */
    '.sx-gl .sx-glx,.sx-gl .sx-glsh{display:none!important}',
    '.sx-gl .sx-glon{z-index:6}',
    /* ds-801 #9: while the player is docked, its mini is the one panel: the series card steps aside */
    '.sx-season .sx-hook .sx-hk:not(#pkz){font:500 15px/1.45 "Bricolage Grotesque",system-ui,sans-serif!important;text-transform:none!important;letter-spacing:0!important;display:block!important;-webkit-line-clamp:unset!important;max-height:none!important;overflow:visible!important;color:rgba(242,237,227,.9)}',
    '.sx-season .sx-hook .sx-more{display:none!important}',
    'html.pk-conon .sx-gl .ds-gcard,html.pk-conon .sx-gl .sx-glon,.sx-gl.sx-dock .ds-gcard,.sx-gl.sx-dock .sx-glon{opacity:0!important;pointer-events:none!important;transition:opacity .25s}');
  var st = document.createElement('style'); st.id = 'sx-gl-css'; st.textContent = out.join('\n'); (R === document ? document.head : R).appendChild(st);
}
function glPvKey(u) { u = String(u || ''); var m = u.match(/(?:youtu\.be\/|[?&]v=|youtube\.com\/embed\/)([\w-]{11})/); if (m) return 'Y' + m[1]; m = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/); return m ? 'V' + m[1] + (m[2] ? '/' + m[2] : '') : ''; }
function glHero(sh, y) {
  glCss();
  var s = SH[sh], ix = showEps(sh, y), e0 = ix.length ? E[ix[0]] : null, sea = (s.sea || {})[y], nS = years(sh).length, nE = 0;
  years(sh).forEach(function (yy) { nE += showEps(sh, yy).length; });
  var pic0 = e0 && e0[5] ? iurl(e0[5]) : (sea && sea.p ? iurl(sea.p[0]) : (s.hi || s.im ? iurl(s.hi || s.im) : '')), po = e0 && e0[5] ? (typeof pofix === 'function' ? pofix(e0[5], e0[6] || '') : e0[6] || '') : (sea && sea.p ? sea.p[1] || '' : '');
  var o0 = openSlide(sh); if (o0) { pic0 = o0.src; po = o0.po; }   /* the first paint is already the tile's act */
  var mk = SERMARK[s.t] ? 'tools/lineup_2027_r1/img/series_svg/' + SERMARK[s.t] + '.svg' : (s.si ? String(s.si).replace('/gold/', '/') : '');
  var PL = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>', UP = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="up" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 15l7-7 7 7"/></g></svg>';
  return '<section class="sx-gl" data-k="' + esc(kicker(s)) + '" data-sh="' + sh + '" data-y="' + esc(y) + '">' + (pic0 ? '<img class="sx-glp" src="' + esc(pic0) + '" alt="" style="object-position:' + esc(po || '50% 40%') + '">' : '') +
    '<video class="sx-glv" muted loop playsinline hidden></video><i class="sx-glfd"></i><i class="sx-glsc"></i>' +
    /* Dec 20 (Zale 00:10 via ds-796/801 #7, entry_mock_v2): back and share circles on the photo (no back bar over the app's own header);
       the episode in the picture rides on the photo with the gold play disc; the card is the series: mark, name (no kicker), its hook whole,
       LINER NOTES and "Season 2015 · 6 episodes" */
    '<button type="button" class="sx-glx" aria-label="Back to ' + esc(backLab()) + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg></button>' +
    '<button type="button" class="sx-glsh" aria-label="Share ' + esc(s.t) + '"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="share" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g></svg></button>' +
    '<div class="sx-glon"><p class="sx-glpf"><b></b><small></small></p><button type="button" class="ds-gplay sx-glgo" aria-label="Play ' + esc(s.t + ' ' + y) + '">' + PL + '</button></div>' +
    '<div class="ds-glass ds-gcard"><div class="ds-grow"><span class="sx-gllogo">' + (mk ? '<i style="--m:url(' + mk + ')"></i>' : '') + '</span>' +
    '<span class="ds-gttl"><p class="ds-gt">' + esc(s.t) + '</p></span></div>' +
    '<p class="sx-glpl"></p>' +
    '<div class="sx-gllr"><button type="button" class="sx-glln"><span class="sx-gllk">Liner notes ' + UP + '</span><span class="sx-gllc">Season ' + esc(y) + ' \u00b7 ' + ix.length + (ix.length === 1 ? ' episode' : ' episodes') + '</span></button>' +
    '<button type="button" class="sx-glsh2" aria-label="Share ' + esc(s.t) + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="share" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g></svg></button></div></div></section>';   /* R002: share in the card's last row */
}
function glSync() {
  var g = $('.sx-gl'); if (!g || !CUR) return; var sh = CUR.sh, y = CUR.y, s = SH[sh], ix = showEps(sh, y), e0 = ix.length ? E[ix[0]] : null, sea = (s.sea || {})[y];
  if (!REEL) reelLoad(function () { if (g.isConnected && CUR && CUR.sh === sh) glSync(); });
  var RL = reelFor(s.t);
  var OP = RL || !REEL ? openSlide(sh) : null;
  if (RL || OP) { var rk = s.t + (RL ? '' : '?'); if (g._rl !== rk) { g._rl = rk; glReel(g, RL || [], OP); } var lcR = g.querySelector('.sx-gllc'); if (lcR && (g._pick || !g._sy)) lcR.textContent = 'Season ' + y + ' \u00b7 ' + ix.length + (ix.length === 1 ? ' episode' : ' episodes'); }
  else { g._ep = null;
  var pf = g.querySelector('.sx-glpf'); pf.querySelector('b').textContent = e0 ? band(e0) : ''; pf.querySelector('small').textContent = e0 ? 'Episode 1 \u00b7 ' + y + (e0[2] && !/^(pt \d|full set|title tbd)/i.test(e0[2]) ? ' \u00b7 \u201c' + e0[2] + '\u201d' : '') : '';
  glTurn(g, ix, function (e, k) { return 'Episode ' + (k + 1) + ' \u00b7 ' + y + (e[2] && !/^(pt \d|full set|title tbd)/i.test(e[2]) ? ' \u00b7 \u201c' + e[2] + '\u201d' : ''); });
  var lc = g.querySelector('.sx-gllc'); if (lc) lc.textContent = 'Season ' + y + ' \u00b7 ' + ix.length + (ix.length === 1 ? ' episode' : ' episodes');
  var pic0 = e0 && e0[5] ? iurl(e0[5]) : (sea && sea.p ? iurl(sea.p[0]) : ''), im = g.querySelector('.sx-glp'); if (im && pic0 && im.getAttribute('src') !== pic0) { im.src = pic0; im.style.objectPosition = e0 && e0[5] ? (pofix(e0[5], e0[6] || '') || '50% 40%') : (sea && sea.p ? sea.p[1] || '50% 40%' : '50% 40%'); }
  }
  var gc0 = g.querySelector('.ds-gcard'), chs = function () { if (gc0 && gc0.offsetHeight) g.style.setProperty('--sx-ch', gc0.offsetHeight + 'px'); }; chs(); requestAnimationFrame(chs);
  if (gc0 && !g._ro && window.ResizeObserver) { g._ro = new ResizeObserver(chs); g._ro.observe(gc0); }
  if (!g._dk) { g._dk = 1; var dk = function () { var p = document.querySelector('.pk-vo'); g.classList.toggle('sx-dock', !!(p && p.classList.contains('pk-gb') && p.classList.contains('pk-vo-dock'))); }; var dt = setInterval(function () { if (!g.isConnected) { clearInterval(dt); return; } dk(); }, 400); dk(); }
  var gt = g.getBoundingClientRect().top; if (gt > 0 && gt < innerHeight / 2) g.style.height = Math.round(innerHeight - gt) + 'px';   /* the picture fills what is left under the Watch bar */
  var ar = e0 && e0[8] >= 0 ? AR[e0[8]] : null, pl = g.querySelector('.sx-glpl');
  glBlurbs(function (B) { var t = s.ln || (sea && sea.h) || (ar && B && B[ar[1] + '|' + y]) || '';   /* the series' own line: the photos turn, so a line about the first band sat under someone else's picture */ if (pl.textContent !== t) pl.textContent = t; });
  var v = g.querySelector('.sx-glv'), u = e0 ? vurl(e0[0]) : '';   /* a reel shows its own pictures, not the season's silent clip */
  if (!RL && !OP) glLoad(u, function (d) { var c = d && d[glPvKey(u)]; if (!c) { v.hidden = true; try { v.pause(); } catch (x) {} return; }
    var nm = typeof c === 'object' ? (c.n || c.name || '') : c, pos = typeof c === 'object' ? (c.pos || c.crop || '') : ''; if (!nm) return;
    var src = 'tools/lineup_2027_r1/previews/' + nm + '.mp4'; if (v.getAttribute('src') !== src) { v.src = src; v.muted = true; }
    v.style.objectPosition = pos ? (/%|px/.test(pos) ? pos : pos + '% 50%') : '50% 50%'; v.hidden = false; var p = v.play(); if (p && p.catch) p.catch(function () { v.hidden = true; }); });
  if (!g._w) { g._w = 1;
    g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation();
      if (b.classList.contains('sx-glx')) { try { v.pause(); } catch (x) {} back(); return; }
      if (b.classList.contains('sx-glsh') || b.classList.contains('sx-glsh2')) { var su = location.href.split('#')[0] + '#/watch?s=' + encodeURIComponent(SH[CUR.sh].t) + '&y=' + encodeURIComponent(CUR.y);
        if (navigator.share) navigator.share({ title: SH[CUR.sh].t + ' \u00b7 Pickathon ' + CUR.y, url: su }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(su); return; }
      if (b.classList.contains('sx-glgo') && g._ep != null) { try { v.pause(); } catch (x) {} goEp(g._pe != null && Date.now() - g._pt < 500 ? g._pe : g._ep); return; }   /* a tap in the half second after the picture turned was meant for the one before (site_qa-89) */   /* the reel's play starts the act in the picture, in its own season */
      if (b.classList.contains('sx-glgo')) { try { v.pause(); } catch (x) {} play(showEps(CUR.sh, CUR.y), SH[CUR.sh].t + ' \u00b7 ' + yl(CUR.y), true, g._at || 0); return; }
      if (b.classList.contains('sx-glln')) { var nm9 = SH[CUR.sh].t, go9 = function (k) { if (window.__pkSeriesNotes) window.__pkSeriesNotes(true, nm9); else if (k < 40) setTimeout(function () { go9(k + 1); }, 150); }; if (!window.__pkSeriesNotes && window.__pkPagesLoad) window.__pkPagesLoad('player'); go9(0); } });
    try { var ch = $('.sx-season'); if (ch) new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting && g.isConnected) glLeave(g); }, { rootMargin: '0px 0px -140px 0px' }).observe(ch); } catch (x) {}   /* the episodes come up from under the picture (the chips are lifted into the bar, so they can't be watched) */
    try { var C = g.querySelector('.ds-gcard'), O = g.querySelector('.sx-glon'); new IntersectionObserver(function (es) { es.forEach(function (x) { var o = x.intersectionRatio < .72; C.classList.toggle('gl-gone', o); O.classList.toggle('gl-gone', o); if (o) { try { v.pause(); } catch (y2) {} } else if (!v.hidden) { try { v.play(); } catch (y2) {} } }); }, { threshold: [0, .5, .72, 1] }).observe(g); } catch (x) {} }
}
watchHero();
/* Dec 19 (Zale 10:48): the player's series "Read more" opens that series' page here */
/* Dec 24 (design_studio-1199 ask b, Zale's Watch flow): a shared #/watch?s=<Series>&y=<year>[&u=<episode>] link opens that series page
   (at that season) under whatever the player does with it, so closing or minimizing the player leaves the visitor on the series,
   with Back returning to Watch. Runs once, shortly after the page is drawn; does nothing when a series view is already open. */
function sxFromLink() {
  try {
    /* the app's router clears the ?s=&y=&u= part of the address before this file loads, so whoever reads the link first leaves it in
       window.__pkWatchLink = {s, y, u} (asked of Site Build and Design Studio, Dec 24); the address itself is read when it is still there */
    var m = String(location.hash || '').match(/^#\/watch\?(.*)$/), q = window.__pkWatchLink || {}; if (VIEW || (!m && !q.s)) return;
    if (m) { q = {}; m[1].split('&').forEach(function (kv) { var p = kv.split('='); q[p[0]] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); }); }
    if (q.s && window.__sxOpenShow) window.__sxOpenShow(q.s, q.y || undefined);
  } catch (x) {}
}
setTimeout(sxFromLink, 900);
try { window.__sxFromLink = sxFromLink; } catch (x) {}
window.__sxOpenShow = function (t, y) { var cx = D.ch.filter(function (c) { return c.t === t; })[0]; if (cx) { STACK.push(snap()); open('chan', vChan(cx.id), drawChan); try { el.scrollIntoView({ block: 'start' }); } catch (x) {} return true; } var sh = -1; for (var k in SH) { if (SH[k] && SH[k].t === t) { sh = +k; break; } } if (sh < 0) return false;
  var ys = years(sh); y = String(y || ''); if (ys.indexOf(y) < 0) y = ys[0]; CUR = { sh: sh, y: y }; STACK.push(snap()); open('show', vShow(sh, y), drawSeason); try { el.scrollIntoView({ block: 'start' }); } catch (x) {} return true; };
/* desktop: rows run on past the page column to the screen's right edge (Zale Dec 7 01:05); the first tile stays on the content edge */
/* Dec 18 (Zale 03:21: "a really awesome tight watch page"): on a desktop Watch runs the full width of the window, no charcoal panel at
   the sides; the hero spans edge to edge and every row starts on one left edge and runs off the right edge of the window */
function fullW() { var w = document.documentElement.clientWidth, ph = el.parentElement;
  if (w < 1024 || !ph) { el.style.removeProperty('margin-left'); el.style.removeProperty('width'); el.style.removeProperty('max-width'); return; }
  el.style.setProperty('margin-left', '0px', 'important'); var l = el.getBoundingClientRect().left;
  el.style.setProperty('margin-left', (-Math.round(l)) + 'px', 'important'); el.style.setProperty('width', w + 'px', 'important'); el.style.setProperty('max-width', 'none', 'important'); }
function bleed() { var w = document.documentElement.clientWidth; fullW(); $$('.sx-rail').forEach(function (rl) { var p = rl.parentElement; if (!p || !p.offsetWidth) return; rl.style.setProperty('--bleed', (w >= 1024 ? Math.max(0, Math.floor(w - p.getBoundingClientRect().right)) : 0) + 'px'); }); }
bleed(); docOn('resize', function () { bleed(); }); window.addEventListener('resize', bleed); setTimeout(bleed, 300);
/* a YouTube still that has no 640 version falls back to the 480 one */
/* a picture that fails: a YouTube still tries its 480 version once; anything else (or a second failure) becomes the designed tile */
function dropPic(t) { if (t.classList && (t.classList.contains('sx-sl') || t.classList.contains('sx-hi'))) { t.remove(); return; } /* a mark that fails just goes; it never turns its label into a grey box */ var ph = t.parentNode; if (ph && ph.tagName === 'PICTURE') { var pp = ph.parentNode; ph.remove(); ph = pp; } else t.remove(); if (ph && ph.classList) ph.classList.add('sx-tt'); }
el.addEventListener('error', function (e) { var t = e.target; if (!t || t.tagName !== 'IMG') return; if (t.getAttribute('data-fb') && t.src !== t.getAttribute('data-fb')) { t.src = t.getAttribute('data-fb'); t.removeAttribute('data-fb'); return; } dropPic(t); }, true);
/* YouTube answers a missing 1280 still with a 120x90 grey placeholder: treat it as a failure and take the bar-free 320 still */
el.addEventListener('load', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.naturalWidth === 120 && t.getAttribute('data-fb')) { t.src = t.getAttribute('data-fb'); t.removeAttribute('data-fb'); } }, true);
function sweepPics() { $$('img').forEach(function (t) { if (t.complete && t.naturalWidth === 0 && t.getAttribute('src') && !t.getAttribute('data-fb')) dropPic(t); }); }   /* pictures that failed before the listener saw them */
setTimeout(sweepPics, 1500);
/* Dec 21 (Zale 17:52, design_studio-1041): the episode playing now is marked on every Watch tile that shows it: sx-now on its picture,
   aria-current on its button. The look (thin cream outline; the gold bars while music plays) comes from the sitewide layer. */
(function () {
  function key(u) { u = String(u || '').split(/[&#?]t=/)[0]; var m = u.match(/[?&]v=([^&]+)/); if (m) return 'Y' + m[1]; m = u.match(/vimeo\.com\/(.+)$/); return m ? 'V' + m[1] : u; }
  var BYU = null;
  function mark(u) {
    if (!el.isConnected) return;
    if (!BYU) { BYU = {}; E.forEach(function (e, i) { (BYU[e[0]] = BYU[e[0]] || []).push(i); }); }
    $$('.sx-ph.sx-now').forEach(function (p) { p.classList.remove('sx-now'); });
    $$('[data-ep][aria-current]').forEach(function (b) { b.removeAttribute('aria-current'); });
    (BYU[key(u)] || []).forEach(function (i) { $$('[data-ep="' + i + '"]').forEach(function (b) { b.setAttribute('aria-current', 'true'); var p = b.querySelector('.sx-ph'); if (p) p.classList.add('sx-now'); }); });
  }
  window.addEventListener('pk-vo-now', function (ev) { var q = ev && ev.detail && ev.detail.q; if (q && q.u) mark(q.u); });
})();
