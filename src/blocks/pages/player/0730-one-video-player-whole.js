/* One video player for the whole site (its own group since Dec 9; app/0729 stands in until it loads): every clip (links, cards, radio, year films, the farm map) opens here, embedded, over the page. */
(function () {
  if (/[?&]embed=1/.test(location.search)) return;
  var o = null,
    blEl = null,
    clsEl = null,
    whoEl = null,
    BL = null,
    blP = 0,
    CLS = null,
    clP = 0,
    curLab = '',
    col = null,
    box = null,
    covEl = null,
    covT = 0,
    fr = null,
    scrEl = null,
    capEl = null,
    navEl = null,
    kickEl = null,
    nameEl = null,
    songEl = null,
    ticksEl = null,
    cntEl = null,
    upEl = null,
    upLab = null,
    Q = [],
    i = 0,
    er = 0,
    lastF = null,
    sv = null,
    started = false,
    muted = false,
    stT = 0,
    sndEl = null,
    sessMuted = false,
    rmu = null,
    mg = 0,
    shm = null,
    stripEl = null,
    NOHP = 0,
    curYr = null,
    VS = [],
    VD = 0,
    POPT = 0,
    LEFT = null,
    epEl = null,
    engs = {},
    idleT = 0,
    dur = 0,
    lastT = 0,
    ended = false,
    guard = 0,
    ready = 0,
    soundOn = false,
    sndK = {} /* Dec 11 (Zale: tap for sound on every new playlist): on iPhone, sound is remembered per engine (YouTube, Vimeo), which now stays alive for the whole visit */,
    IOS =
      /iP(hone|ad|od)/.test(navigator.userAgent) ||
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  /* Dec 7 (Zale): faster start. Warm the connections to the video hosts once, so the first tap doesn't wait on them. */ /* Dec 8: moved from page load to first touch, because five connections opened during Home's own load took bandwidth from the page on a slow phone, and browsers drop idle warm connections within about ten seconds anyway, so they were gone by the first tap. */ var warmed = false;
  function warm() {
    if (warmed) return;
    warmed = true;
    try {
      [
        'https://www.youtube-nocookie.com',
        'https://i.ytimg.com',
        'https://player.vimeo.com',
        'https://i.vimeocdn.com',
      ].forEach(function (h) {
        var l = document.createElement('link');
        l.rel = 'preconnect';
        l.href = h;
        l.crossOrigin = '';
        document.head.appendChild(l);
      });
    } catch (x) {}
  }
  try {
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
      window.addEventListener(
        ev,
        function f() {
          window.removeEventListener(ev, f, true);
          warm();
        },
        { capture: true, passive: true }
      );
    });
  } catch (x) {}
  function css() {
    if (document.getElementById('pk-vo-css')) return;
    var s = document.createElement('style');
    s.id = 'pk-vo-css';
    s.textContent =
      '.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]{display:block!important;position:relative!important;height:auto!important;aspect-ratio:auto!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;overflow:visible!important;text-align:left!important;color:#F2EDE3!important;opacity:1!important}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.tb{position:relative!important;display:block!important;inset:auto!important;width:100%!important;height:auto!important;aspect-ratio:4/5!important;border-radius:10px!important;overflow:hidden!important;background:#000!important}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.tb>img:not(.bdg){position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;opacity:1!important;filter:none!important}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.tb::after,.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]::after,.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]::before{display:none!important}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.tb>.bdg{position:absolute!important;left:8px!important;top:8px!important;width:26px!important;height:26px!important;border-radius:6px!important;background:#000!important;z-index:2}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.tb>.pk-vo-epr{position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%) scale(.9)!important;margin:0!important;z-index:2}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ov,.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.now{display:none!important}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix][aria-current]>.tb{border:2px solid rgba(242,207,98,.9)!important;box-sizing:border-box!important}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut{display:block!important;padding:10px 2px 0!important;min-width:0}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>b{display:block!important;font:400 17px/1.05 "Pickathon 2014",sans-serif!important;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>.sg{display:block!important;margin-top:4px;font:500 14px/1.3 "Bricolage Grotesque",system-ui,sans-serif!important;color:#E8E2D6!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>.mt{display:block!important;margin-top:3px;font:700 11.5px/1.3 Bricolage Grotesque,system-ui,sans-serif!important;color:#B9B3A6!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>.mt.on{color:#F2CF62!important}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>b{white-space:normal!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>.sr{display:flex!important;align-items:center;gap:8px;margin:0 0 7px;min-width:0}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>.sr[hidden]{display:none!important}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>.sr>img{width:28px!important;height:28px!important;flex:none;border-radius:6px;background:#000;object-fit:contain}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>.sr>img[hidden]{display:none!important}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.ut>.sr>i{font:800 12px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;font-style:normal!important;letter-spacing:.12em;text-transform:uppercase;color:#E9C75A!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo .pk-vo-up.pk-vo-vt:not(#pkz#pkz#pkz#pkz#pkz) button[data-ix]>.tb>.bdg{display:none!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz){display:block!important;height:auto!important;padding:10px 16px 0!important;text-align:left!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz)>.lg,.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz)>.q,.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz)>.tg,.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz)>.av{display:none!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .r1{display:flex!important;align-items:center;gap:6px}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .yb{display:flex!important;align-items:center;gap:6px;flex:none}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .yb img{display:block!important;position:static!important;width:34px!important;height:34px!important;border-radius:50%!important;background:#F2EDE3;object-fit:cover}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .yb b{font:400 20px/1 "Pickathon 2014",sans-serif!important;color:#F2EDE3!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .sw{position:relative;display:flex!important;flex:none;padding:3px;border-radius:999px;box-shadow:inset 0 0 0 1.5px #5A5254;margin-left:6px}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .sw .tb{display:flex!important;align-items:center;justify-content:center;gap:6px;height:42px;min-width:42px;padding:0 12px;border-radius:999px;color:rgba(242,237,227,.6)!important;font-style:normal!important;background:none!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .sw .tb span{display:none!important;font:400 14px/1 "Pickathon 2014",sans-serif!important;text-transform:uppercase}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .sw .tb.on{background:#F2CF62!important;color:#1C191A!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .sw .tb.on span{display:inline!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .fb{margin-left:auto;width:44px;height:44px;flex:none;display:grid!important;place-items:center;border-radius:50%;border:1.5px solid #5A5254;color:#F2EDE3!important;font-style:normal!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .r2{display:flex!important;flex-wrap:wrap;align-items:baseline;margin-top:8px}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .r2 .tx{flex:1;min-width:0}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .r2 .cs{display:contents!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .r2 .cs .ct{order:2;flex:none;font:600 14px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;color:rgba(242,237,227,.7)!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .r2 .cs u{order:3;flex:0 0 100%;margin:8px 0 10px!important}.pk-vo .pk-vo-cb.lu.nb:not(#pkz#pkz#pkz#pkz#pkz) .r2 .tx{display:block!important;font:600 14px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;font-style:normal!important;color:#F2EDE3!important;text-decoration:none!important;border:0!important;padding:0!important}.pk-vo-cd{position:absolute;right:20px;bottom:76px;z-index:25;display:none;align-items:center;gap:12px;padding:10px 12px 10px 10px;border-radius:14px;background:rgba(21,17,15,.92);box-shadow:0 0 0 1px rgba(242,237,227,.18),0 10px 30px rgba(0,0,0,.5);color:#F2EDE3}.pk-vo-cd.on{display:flex}.pk-vo-cd img{width:96px;height:54px;object-fit:cover;border-radius:8px}.pk-vo-cd .t{display:flex;flex-direction:column;gap:3px;min-width:0}.pk-vo-cd u{text-decoration:none;font:800 10.5px/1 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6}.pk-vo-cd b{font:400 17px/1 "Pickathon 2014",sans-serif;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px}.pk-vo-cd i{font:700 13px/1 Bricolage Grotesque,system-ui,sans-serif;font-style:normal;color:#F2CF62}.pk-vo-cd button{height:40px;padding:0 14px;border-radius:999px;border:1.5px solid rgba(242,237,227,.4);background:none;color:#F2EDE3;font:700 13px/1 Bricolage Grotesque,system-ui,sans-serif;cursor:pointer}.pk-vo-cd .go{background:#F2CF62;border-color:#F2CF62;color:#14110E}.pk-vo.pk-vo-ph:not(.pk-vo-dsk) .pk-vo-cd{left:12px;right:12px;bottom:12px}.pk-vo-spn{display:none}.pk-vo img[src*="series_svg/"]{background:none!important;border-radius:0!important;box-shadow:none!important;object-fit:contain!important;padding:0!important}.pk-eq{display:inline-flex;align-items:flex-end;gap:2px;width:13px;height:11px;margin-right:6px;vertical-align:-1px}.pk-eq>i{display:block;width:3px;height:30%;background:currentColor;border-radius:1px}.pk-vo.pk-vo-snding .pk-eq>i{animation:pkEq .9s ease-in-out infinite alternate}.pk-vo.pk-vo-snding .pk-eq>i:nth-child(2){animation-duration:.7s;animation-delay:-.3s}.pk-vo.pk-vo-snding .pk-eq>i:nth-child(3){animation-duration:1.1s;animation-delay:-.6s}@keyframes pkEq{0%{height:25%}100%{height:100%}}@media (prefers-reduced-motion:reduce){.pk-vo.pk-vo-snding .pk-eq>i{animation:none;height:70%}}.pk-vo .pk-vo-cb .sub .epn{font-weight:700;color:#F2CF62}.pk-vo:not(.pk-vo-dc) .pk-vo-cb .sub .sy{display:none!important}.pk-vo .pk-vo-lnh.mast{align-items:flex-start!important;padding-top:14px!important;padding-bottom:14px!important}.pk-vo .pk-vo-lnh.mast>img{width:64px!important;height:80px!important;border-radius:10px!important;object-fit:cover}.pk-vo .pk-vo-lnh.mast .t .k{display:none!important}.pk-vo .pk-vo-lnh.mast .t b{font-size:24px!important;line-height:1!important;white-space:normal!important}.pk-vo .pk-vo-lnh.mast .t .mh{display:block;margin-top:6px;font:500 14px/1.3 "Bricolage Grotesque",system-ui,sans-serif;font-style:normal;color:#E8E2D6}.pk-vo .pk-vo-lnh.mast .t .mh:empty,.pk-vo .pk-vo-lnh.mast .t .mm:empty{display:none}.pk-vo .pk-vo-lnh.mast .t .mm{display:block;margin-top:4px;font:700 12px/1.3 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.04em;color:#F2CF62}.pk-vo .pk-vo-lnh.mast .t .wa{display:inline-flex;align-items:center;gap:7px;margin-top:10px;padding:8px 14px;border:1.5px solid rgba(242,237,227,.55);border-radius:999px;background:none;color:#F2EDE3;font:700 13px/1 "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer}.pk-vo .pk-vo-lnh.mast .t .wa[hidden]{display:none}.pk-vo .pk-bar{position:fixed;left:0;right:0;z-index:40;height:72px;display:flex;align-items:center;gap:12px;padding:12px 14px 6px 18px;box-sizing:border-box;color:#F2EDE3;cursor:pointer;touch-action:none;background:rgba(40,35,37,.58);-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);border-radius:24px 24px 0 0;box-shadow:inset 0 1px 0 rgba(242,237,227,.16),0 -10px 30px rgba(0,0,0,.45)}.pk-vo .pk-bar[hidden]{display:none}.pk-vo .pk-bar.up{border-radius:0}.pk-vo .pk-bar>.g{position:absolute;left:50%;top:6px;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}.pk-vo .pk-bar>.mk{width:26px;height:26px;flex:none;background:#F2CF62;-webkit-mask:center/contain no-repeat;mask:center/contain no-repeat}.pk-vo .pk-bar>.mk[hidden]{display:none}.pk-vo .pk-bar .tx{flex:1;min-width:0}.pk-vo .pk-bar .tx b:not(#pkz){display:block;font:400 22px/1 "Pickathon 2014",sans-serif!important;letter-spacing:.03em;text-transform:uppercase;color:#F2EDE3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo .pk-bar .tx small:not(#pkz){display:block;margin-top:4px;font:600 13px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;color:#CFC7B8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo .pk-bar .tx em{font-style:normal;color:#F2CF62}.pk-vo .pk-bar:not(.up) .tx{display:flex;flex-direction:column-reverse}.pk-vo .pk-bar:not(.up) .tx small:not(#pkz){margin:0 0 5px;color:#F2CF62;font:800 12.5px/1 "Bricolage Grotesque",system-ui,sans-serif!important;letter-spacing:.16em;text-transform:uppercase}.pk-vo .pk-bar:not(.up) .tx u{display:none}.pk-vo .pk-bar .tx u{text-decoration:none}.pk-vo .pk-bar>.av{width:34px;height:34px;flex:none;border-radius:50%;object-fit:cover;object-position:50% 25%;box-shadow:0 0 0 1.5px rgba(242,237,227,.35)}.pk-vo .pk-bar>.av[hidden]{display:none}.pk-vo .pk-bar>.mk,.pk-vo .pk-bar>.av,.pk-vo .pk-bar .tx{transition:opacity .2s}.pk-vo .pk-bar.up{box-shadow:inset 0 1px 0 rgba(242,237,227,.16)!important}.pk-vo .pk-bar.up:after{content:"";position:absolute;left:0;right:0;top:100%;height:22px;pointer-events:none;background:linear-gradient(rgba(12,10,11,.55),rgba(12,10,11,0))}.pk-vo .pk-eq{display:none!important}.pk-vo .pk-bar .pp{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;border-radius:50%;border:2px solid #F2CF62;background:none;color:#F2CF62;cursor:pointer}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-vo-hd,.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-vo-lnh{display:none!important}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln{padding-top:72px!important}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-col{padding-bottom:84px!important}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-shf{display:none!important}.pk-vo .pk-bar.lu.up .tx{display:flex;flex-direction:column-reverse}.pk-vo .pk-bar.lu.up .tx small:not(#pkz){margin:0 0 6px!important;font:800 11.5px/1 \"Bricolage Grotesque\",system-ui,sans-serif!important;letter-spacing:.14em;text-transform:uppercase;color:#F2EDE3!important}.pk-vo .pk-bar.lu.up .tx small:not(#pkz#pkz){font-size:0!important;letter-spacing:0!important}.pk-vo .pk-bar.lu.up .tx small em{letter-spacing:.14em}.pk-vo .pk-bar.lu.up .tx small em .pl{color:#F2EDE3}.pk-vo.pk-lu .pk-vo-fr>.pk-vo-pc{display:none!important}.pk-vo .pk-bar.lu.up .tx small em{font-size:11.5px}.pk-vo .pk-bar.lu.up>.av{border-radius:0!important;box-shadow:none!important;object-fit:contain!important;width:30px!important;height:30px!important}.pk-vo .pk-unx{position:fixed;left:10px;right:10px;bottom:14px;z-index:41;height:66px;border-radius:18px;display:flex;align-items:center;gap:12px;padding:0 6px 0 10px;cursor:pointer;color:#F2EDE3;background:rgba(40,35,37,.78);-webkit-backdrop-filter:blur(26px) saturate(1.8);backdrop-filter:blur(26px) saturate(1.8);box-shadow:inset 0 1px 0 rgba(242,237,227,.14),0 -10px 30px rgba(0,0,0,.5)}.pk-vo .pk-unx[hidden]{display:none}.pk-vo .pk-unx img{width:46px;height:46px;border-radius:10px;object-fit:cover;flex:none;background:#3a3032}.pk-vo .pk-unx .t{flex:1;min-width:0}.pk-vo .pk-unx small{display:block;font:800 11px/1 \"Bricolage Grotesque\",system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#F2CF62}.pk-vo .pk-unx b:not(#pkz){display:block;margin-top:6px;font:400 18px/1 \"Pickathon 2014\",sans-serif!important;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo .pk-unx .w{flex:1;min-width:0;display:block;cursor:pointer;padding-left:6px}.pk-vo .pk-unx .w small{display:block;font:800 10.5px/1 \"Bricolage Grotesque\",system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#A89F92}.pk-vo .pk-unx .w b:not(#pkz){display:block;margin-top:4px;font:700 14px/1.2 \"Bricolage Grotesque\",system-ui,sans-serif!important;text-transform:none;letter-spacing:0;color:#E8E2D6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo .pk-unx .qi{width:42px;height:44px;border:0;background:none;color:#F2EDE3;display:grid;place-items:center;cursor:pointer}.pk-vo .pk-dc-bk{display:none!important}.pk-vo .pk-dc-nxe{display:none!important}.pk-vo .pk-cast[hidden]{display:none!important}.pk-vo .pk-dc-x:not(.pk-dc-bk){left:16px!important;right:auto!important}.pk-vo .pk-unx .pv{width:40px;height:44px;border:0;background:none;color:#F2EDE3;display:grid;place-items:center;cursor:pointer}.pk-vo .pk-unx .pp{width:48px;height:48px;flex:none;border-radius:50%;border:2.5px solid #F2CF62;background:none;color:#F2CF62;display:grid;place-items:center;cursor:pointer}.pk-vo .pk-unx .pp svg{margin-left:1px}.pk-vo .pk-bar.lu.up .pp{display:none!important}.pk-vo .pk-unx .nx{width:44px;height:44px;border:0;background:none;color:#F2EDE3;display:grid;place-items:center;cursor:pointer}/* Dec 19 13:19 (Zale): one bottom bar, a handle you can see: warm light glass, a gold top line, a bright grab bar; back, play and forward sit in the same place whether the notes are up or down */.pk-vo .pk-bar:not(#pkz#pkz){left:8px;right:8px;height:72px;border-radius:22px 22px 0 0;background:#3A3332;border:1px solid rgba(242,237,227,.2);box-shadow:inset 0 2px 0 rgba(242,207,98,.6),0 14px 40px rgba(0,0,0,.6);-webkit-backdrop-filter:none;backdrop-filter:none;padding:10px 4px 4px 12px;gap:4px}.pk-vo .pk-bar.up:not(#pkz#pkz){border-radius:22px 22px 0 0;box-shadow:inset 0 2px 0 rgba(242,207,98,.6)!important;border-bottom:0}.pk-vo .pk-bar.up:after{display:none!important}.pk-vo .pk-bar.tr .pv,.pk-vo .pk-bar.tr .nx,.pk-vo .pk-bar.tr.lu.up .pp:not(#pkz){display:grid!important}.pk-vo .pk-bar .pp:not(#pkz){width:48px;height:48px;border-width:2.5px;display:grid}.pk-vo .pk-bar.up>.g{display:block;background:rgba(242,237,227,.85);width:44px;margin-left:-22px;top:5px}.pk-vo .pk-bar>.av:not(#pkz){width:30px!important;height:30px!important;border-radius:50%!important;object-fit:cover!important;margin-right:4px}.pk-vo .pk-bar .tx b:not(#pkz){font-size:19px;text-overflow:clip}.pk-vo:not(.pk-vo-dc) .pk-vo-ln.open:not(#pkz){background:rgba(38,33,35,.58)!important;-webkit-backdrop-filter:blur(28px) saturate(1.5);backdrop-filter:blur(28px) saturate(1.5);left:8px;right:8px}.pk-vo .pk-vo-unx,.pk-vo .pk-unx{display:none!important}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln:not(#pkz#pkz){padding-top:0!important;padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))!important;border-radius:22px 22px 0 0;z-index:39}.pk-vo .pk-lnt{display:none}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-lnt{display:flex;position:sticky;top:0;z-index:30;align-items:baseline;gap:10px;height:50px;box-sizing:border-box;padding:18px 18px 0;margin:0 0 6px;cursor:grab;touch-action:none;border-radius:22px 22px 0 0;background:rgba(98,88,84,.74);-webkit-backdrop-filter:blur(26px) saturate(1.8);backdrop-filter:blur(26px) saturate(1.8);border:1px solid rgba(242,237,227,.26);border-bottom:1px solid rgba(242,237,227,.14);box-shadow:inset 0 2px 0 rgba(242,207,98,.6),0 10px 24px rgba(0,0,0,.35)}.pk-vo .pk-lnt>.g{position:absolute;left:50%;top:6px;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}.pk-vo .pk-lnt small{font:800 12px/1 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#F2CF62}.pk-vo .pk-lnt b{font:700 14px/1 Bricolage Grotesque,system-ui,sans-serif;color:#E8E2D6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.pk-vo .pk-bar.lnop>.g{display:none!important}/* Dec 19 15:45 (Zale, after Apple Stocks): clean glass. Mostly see-through, heavy blur, a faint light edge, no gold line, floating with big corners. */.pk-vo .pk-bar:not(#pkz#pkz#pkz#pkz#pkz){left:10px;right:10px;border-radius:30px;background:rgba(40,35,37,.38);-webkit-backdrop-filter:blur(30px) saturate(1.7);backdrop-filter:blur(30px) saturate(1.7);border:.5px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 12px 34px rgba(0,0,0,.4)!important}.pk-vo .pk-bar:not(.up):not(#pkz#pkz#pkz#pkz#pkz){height:72px;padding:8px 6px 0 12px;margin-bottom:calc(10px + env(safe-area-inset-bottom,0px))}.pk-vo .pk-bar>.g:not(#pkz){background:rgba(255,255,255,.32)!important;width:40px;margin-left:-20px;top:6px}.pk-vo .pk-bar .tx small:not(#pkz#pkz#pkz){display:none!important}.pk-vo .pk-bar .tx b:not(#pkz#pkz){font-size:19px}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln.open:not(#pkz#pkz){left:10px;right:10px;border-radius:30px 30px 0 0;background:rgba(40,35,37,.42)!important;-webkit-backdrop-filter:blur(34px) saturate(1.7);backdrop-filter:blur(34px) saturate(1.7);box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-lnt:not(#pkz#pkz#pkz){background:transparent;border:0;box-shadow:none;border-radius:30px 30px 0 0;z-index:200}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-lnt:after{display:none}.pk-vo .pk-lnt>.g:not(#pkz){background:rgba(255,255,255,.32);width:40px;margin-left:-20px}.pk-vo .pk-lnt .dn:not(#pkz){border:0;background:rgba(255,255,255,.1);color:#F2EDE3;width:40px;height:40px;margin-right:-6px}.pk-vo .pk-lnt .sc:not(#pkz){box-shadow:none;background:rgba(0,0,0,.35)}.pk-vo .pk-bar.lnop:not(#pkz#pkz#pkz#pkz#pkz#pkz){background:rgba(14,12,13,.82);border-color:rgba(255,255,255,.1)}/* the playing tile: moving bars in a small glass circle, centred on the photo */.pk-vo .pk-vo-up .pk-eqon .nw,.pk-vo .pk-vo-up .pk-eqon .mt.on,.pk-vo .pk-vo-up .pk-eqon .now,.pk-vo .pk-vo-up .pk-eqon .pk-vo-epr{display:none!important}.pk-vo .pk-eq3{position:absolute;left:50%;top:50%;z-index:6;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;display:flex;align-items:center;justify-content:center;gap:4px;background:rgba(20,17,18,.42);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:.5px solid rgba(255,255,255,.22);pointer-events:none}.pk-vo .pk-eq3 b{display:block;width:4px;height:22px;border-radius:2px;background:#F2CF62;transform-origin:50% 100%;animation:pkeq3 .9s ease-in-out infinite}.pk-vo .pk-eq3 b:nth-child(2){animation-delay:-.3s}.pk-vo .pk-eq3 b:nth-child(3){animation-delay:-.6s}.pk-vo .pk-eq3 b:nth-child(4){animation-delay:-.15s}.pk-vo .pk-eqpz .pk-eq3 b{animation-play-state:paused}@keyframes pkeq3{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}@media (prefers-reduced-motion:reduce){.pk-vo .pk-eq3 b{animation:none;transform:scaleY(.6)}}/* Dec 19 15:54 (Zale): down = Stocks sheet edge, flush to the bottom; up = the same glass header rides to the top; the player left behind floats */.pk-vo .pk-bar:not(.lnop):not(#pkz#pkz#pkz#pkz#pkz#pkz){left:8px;right:8px;border-radius:30px 30px 0 0;margin-bottom:0;height:calc(76px + env(safe-area-inset-bottom,0px));padding:12px 6px calc(4px + env(safe-area-inset-bottom,0px)) 12px;border-bottom:0}.pk-vo .pk-bar:not(.lnop) .tx small:not(#pkz#pkz#pkz#pkz){display:block!important;margin:0 0 5px;color:#F2CF62;font:800 12px/1 Bricolage Grotesque,system-ui,sans-serif!important;letter-spacing:.16em;text-transform:uppercase}.pk-vo .pk-bar:not(.lnop) .tx small em,.pk-vo .pk-bar:not(.lnop) .tx small u{display:none}.pk-vo .pk-bar:not(.lnop) .tx small .lk:after{content:" \\2303";letter-spacing:0}.pk-vo .pk-bar:not(.lnop) .tx:not(#pkz){display:flex;flex-direction:column-reverse}.pk-vo .pk-bar.lnop:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz){height:64px;padding:0 6px 0 12px;align-items:center;margin-bottom:calc(10px + env(safe-area-inset-bottom,0px));border-radius:32px}.pk-vo .pk-bar.lnop .tx:not(#pkz){display:flex;flex-direction:column;justify-content:center}/* Dec 19 16:18 (Zale, Spotify-like): one bar, one row: photo, Liner notes over the band, star, play/pause; it rides up with the notes as their header */.pk-vo .pk-bar .pv:not(#pkz#pkz),.pk-vo .pk-bar .nx:not(#pkz#pkz){display:none!important}.pk-vo .pk-bar .st{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;border:0;background:none;cursor:pointer}.pk-vo .pk-bar .st svg{fill:none;stroke:#F2EDE3}.pk-vo .pk-bar .st[aria-pressed=true] svg{fill:#F2CF62;stroke:#F2CF62}.pk-vo .pk-bar.lnop:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz){left:10px;right:10px;width:auto;margin:0;height:76px;padding:12px 6px 4px 12px;gap:4px;justify-content:flex-start;border-radius:30px 30px 0 0;background:rgba(40,35,37,.42);border:.5px solid rgba(255,255,255,.16);border-bottom:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.1)!important;cursor:grab}.pk-vo .pk-bar.lnop>.av:not(#pkz#pkz#pkz),.pk-vo .pk-bar.lnop .tx:not(#pkz#pkz#pkz){display:flex!important}.pk-vo .pk-bar.lnop .tx:not(#pkz#pkz#pkz){flex-direction:column-reverse}.pk-vo .pk-bar.lnop>.av:not(#pkz#pkz#pkz){display:block!important}.pk-vo .pk-bar.lnop .tx small:not(#pkz#pkz#pkz#pkz#pkz){display:block!important;margin:0 0 5px;color:#F2CF62;font:800 12px/1 Bricolage Grotesque,system-ui,sans-serif!important;letter-spacing:.16em;text-transform:uppercase}.pk-vo .pk-bar.lnop .tx small em,.pk-vo .pk-bar.lnop .tx small u{display:none}.pk-vo .pk-bar.lnop .tx small .lk:after{content:" \\2304";letter-spacing:0}.pk-vo .pk-bar.lnop>.g:not(#pkz#pkz){display:block!important}.pk-vo .pk-bar.lnop:before{display:none!important}.pk-vo.pk-lnop:not(.pk-vo-dc) .pk-vo-fr>.pk-ph-pr:not(#pkz#pkz){display:block!important}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-lnt:not(#pkz#pkz#pkz#pkz#pkz){display:none!important}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln:not(#pkz#pkz#pkz){padding-top:76px!important;padding-bottom:calc(24px + env(safe-area-inset-bottom,0px))!important}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln.open:not(#pkz#pkz#pkz#pkz){background:linear-gradient(to bottom,rgba(40,35,37,.42) 0,rgba(40,35,37,.42) 76px,rgba(26,22,24,.9) 200px,rgba(26,22,24,.94) 100%)!important}/* Dec 19 16:02 (Zale): notes up, the player stays put and is controls only; the glass header names the band */.pk-vo .pk-bar.lnop>.av:not(#pkz#pkz),.pk-vo .pk-bar.lnop .tx:not(#pkz#pkz){display:none!important}.pk-vo .pk-bar.lnop:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz){justify-content:center;gap:28px;padding:0 0 4px;left:50%;right:auto;width:220px;margin-left:-110px}.pk-vo .pk-bar.lnop:before{bottom:5px!important;left:30px!important;right:30px!important}/* the travelling header: same glass, same height, same layout as the bottom handle */.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-lnt:not(#pkz#pkz#pkz#pkz){height:76px;padding:12px 10px 4px 12px;background:rgba(40,35,37,.42);-webkit-backdrop-filter:blur(30px) saturate(1.7);backdrop-filter:blur(30px) saturate(1.7);border-radius:30px 30px 0 0}.pk-vo .pk-lnt .sc:not(#pkz#pkz){width:34px;height:34px;background:none;box-shadow:0 0 0 1.5px rgba(242,237,227,.35)}.pk-vo .pk-lnt .sc>.av:not(#pkz){width:34px;height:34px;border-radius:50%;object-fit:cover;object-position:50% 25%}.pk-vo .pk-lnt .tt em:not(#pkz#pkz){font-size:12px!important}.pk-vo .pk-lnt .dn:not(#pkz#pkz){width:44px;height:44px;margin-right:0}/* the sheet: glass at the top, settling into a near-solid body so photos do not float on raw glass */.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln.open:not(#pkz#pkz#pkz){background:linear-gradient(to bottom,rgba(40,35,37,.42) 0,rgba(40,35,37,.42) 76px,rgba(26,22,24,.9) 200px,rgba(26,22,24,.94) 100%)!important}.pk-vo .pk-vo-up .pk-eqon .tb{position:relative}.pk-vo .pk-lnt .sc{width:30px;height:30px;flex:none;border-radius:50%;background:#1C1819;display:grid;place-items:center;box-shadow:0 0 0 1.5px rgba(242,237,227,.35)}.pk-vo .pk-lnt .sc>.mk:not(#pkz){width:20px;height:20px;display:block;background:#F2CF62;-webkit-mask-position:center;mask-position:center;-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}.pk-vo .pk-lnt .sc>[hidden]{display:none!important}.pk-vo .pk-lnt .sc>.av{width:20px;height:20px}.pk-vo .pk-lnt .tt{flex:1;min-width:0;display:flex;flex-direction:column}.pk-vo .pk-lnt .tt em:not(#pkz){order:0;margin:0 0 5px;font:800 12.5px/1 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em}.pk-vo .pk-lnt .tt b:not(#pkz#pkz){order:1;flex:none;font-size:19px!important}.pk-vo .pk-lnt .dn{width:48px;height:48px;flex:none;margin-right:-12px;border-radius:50%;border:2.5px solid #F2CF62;color:#F2CF62;display:grid;place-items:center;box-sizing:border-box}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-lnt:not(#pkz#pkz){padding:10px 16px 4px 12px;border-bottom:0;z-index:200}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-lnt:after{content:"";position:absolute;left:0;right:0;top:100%;height:36px;pointer-events:none;background:linear-gradient(rgba(98,88,84,.7),rgba(98,88,84,0));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);-webkit-mask-image:linear-gradient(#000,transparent);mask-image:linear-gradient(#000,transparent)}.pk-vo.pk-lnop:not(.pk-vo-dc) .pk-vo-fr>.pk-ph-pr:not(#pkz){display:none!important}.pk-vo .pk-bar.lnop:before{content:"";position:absolute;left:22px;right:22px;bottom:7px;height:2px;border-radius:2px;background:linear-gradient(90deg,#F2CF62 calc(var(--pkp,0) * 100%),rgba(242,237,227,.18) 0)}@media (max-width:1023px){.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-covn:not(#pkz){display:none!important}.pk-vo.pk-lnop:not(.pk-vo-dc) .pk-vo-fr>.pk-vo-dh:not(#pkz#pkz#pkz#pkz#pkz){opacity:0!important;pointer-events:none!important}}.pk-vo .pk-bar.lnop:not(#pkz#pkz#pkz#pkz){background:#141112;border:1px solid rgba(242,237,227,.14);border-radius:22px;height:72px;padding-bottom:4px;margin-bottom:calc(8px + env(safe-area-inset-bottom,0px));box-shadow:0 12px 30px rgba(0,0,0,.6)!important;cursor:default;transition:border-radius .2s,margin .2s,background .2s}.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-ln .pk-lnt:not(#pkz){height:72px;align-items:center;padding:10px 16px 4px 12px;gap:10px;margin:0}.pk-vo .pk-lnt>.mk{width:30px;height:30px;flex:none;background:#F2CF62;-webkit-mask:center/contain no-repeat;mask:center/contain no-repeat}.pk-vo .pk-lnt>.mk[hidden],.pk-vo .pk-lnt>.av[hidden]{display:none}.pk-vo .pk-lnt>.av{width:30px;height:30px;flex:none;object-fit:contain}.pk-vo .pk-lnt b:not(#pkz){flex:1;font:400 19px/1.05 "Pickathon 2014",sans-serif!important;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3;white-space:nowrap;overflow:hidden;text-overflow:clip}.pk-vo .pk-lnt em{flex:none;font:800 13px/1 Bricolage Grotesque,system-ui,sans-serif;font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:#F2CF62}.pk-vo .pk-bar .tx small .lk{letter-spacing:inherit}@media (max-width:1023px){.pk-vo.pk-baron:not(.pk-vo-dc) .pk-vo-pc:not(#pkz){display:none!important}}.pk-vo .pk-bar:not(.up):not(#pkz#pkz#pkz){margin-bottom:0;height:calc(72px + env(safe-area-inset-bottom,0px));padding-bottom:calc(4px + env(safe-area-inset-bottom,0px));border-bottom:0;box-shadow:inset 0 2px 0 rgba(242,207,98,.6),0 -10px 30px rgba(0,0,0,.5);padding:10px 4px 4px 12px;gap:4px}.pk-vo .pk-unx:not(#pkz){bottom:calc(8px + env(safe-area-inset-bottom,0px))}.pk-vo .pk-bar:not(.up)>.g{background:rgba(242,237,227,.85);width:44px;margin-left:-22px;top:5px}.pk-vo .pk-bar .pv,.pk-vo .pk-bar .nx{display:none;width:34px;height:44px;flex:none;padding:0;border:0;background:none;color:#F2EDE3;place-items:center;cursor:pointer}.pk-vo .pk-bar.tr:not(.up) .pv,.pk-vo .pk-bar.tr:not(.up) .nx{display:grid}.pk-vo .pk-bar:not(.up) .pp{width:48px;height:48px;border-width:2.5px}.pk-vo .pk-bar:not(.up) .tx b:not(#pkz){font-size:16px;text-overflow:clip}.pk-vo{--sans:"Bricolage Grotesque",system-ui,sans-serif}.pk-vo .pk-bar:not(.up)>.av{width:30px;height:30px;margin-right:4px}@media (max-width:1023px){.pk-vo .pk-vo-fr>.pk-vo-snd:not(#pkz#pkz#pkz){position:absolute!important;left:50%!important;right:auto!important;top:24px!important;bottom:auto!important;transform:translateX(-50%)!important;margin:0!important;width:auto!important;height:38px!important;min-height:0!important;padding:0 14px 0 10px!important;gap:6px!important;display:flex!important;align-items:center!important;border-radius:999px!important;background:rgba(40,35,37,.55)!important;-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);border:1px solid rgba(242,237,227,.3)!important;box-shadow:0 4px 14px rgba(0,0,0,.35)!important;color:#F2EDE3!important;font:700 14px/1 "Bricolage Grotesque",system-ui,sans-serif!important;z-index:24!important}.pk-vo .pk-vo-fr>.pk-vo-snd[hidden]:not(#pkz#pkz#pkz){display:none!important}.pk-vo .pk-vo-fr>.pk-vo-snd:not(#pkz#pkz#pkz) svg{width:18px;height:18px}}.pk-vo:not(.pk-vo-dc) .pk-vo-ln:not(.pk-vo-lnsm) .pk-vo-lnh.mast.pk-lnk{display:none!important}.pk-vo-ln .pk-vo-lnh.lu.mast>img:not(#pkz){display:block!important;flex:none;width:64px!important;height:80px!important;border-radius:10px!important;object-fit:cover}.pk-vo-ln .pk-vo-lnh.lu.mast .t .wa:not(#pkz){text-transform:none!important;letter-spacing:0!important;color:#F2EDE3!important;font:700 14px/1 "Bricolage Grotesque",system-ui,sans-serif!important}.pk-vo-ln .pk-vo-lnh.lu.mast .t .mm:not(#pkz){color:#F2CF62!important;white-space:normal!important;font:700 12.5px/1.3 "Bricolage Grotesque",system-ui,sans-serif!important}.pk-vo-ln .pk-vo-lnh.lu.mast .t .mh:not(#pkz){white-space:normal!important}.pk-vo-ln .pk-vo-lnh.lu.mast .ctl .c:not(#pkz){width:44px;height:44px}.pk-vo-ln .pk-vo-lnh.lu.mast .t .wa>u{text-decoration:none}.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh.mast .t .wa,.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh.mast .t .mm,.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh.mast .t .mh,.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh.lu.mast>img:not(#pkz#pkz){display:none!important}.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh.mast:not(#pkz){align-items:center!important}.pk-vo .pk-ph-pr{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(242,237,227,.18);z-index:22;pointer-events:none}.pk-vo .pk-ph-pr[hidden]{display:none}.pk-vo .pk-ph-pr i{display:block;height:100%;width:0;background:#F2CF62;transition:width .5s linear}.pk-vo-fr.pk-vo-ld>.pk-vo-spn{display:flex;position:absolute;left:50%;top:50%;z-index:7;width:72px;height:72px;margin:-36px 0 0 -36px;align-items:center;justify-content:center;border-radius:50%;background:rgba(14,12,11,.45);color:#F2EDE3;pointer-events:none}.pk-vo-fr.pk-vo-ld>.pk-vo-spn:before{content:"";position:absolute;inset:-3px;border-radius:50%;border:3px solid rgba(242,237,227,.22);border-top-color:#F2CF62;border-right-color:#F2CF62;animation:pkvospn .8s linear infinite}.pk-vo-fr.pk-vo-ld>.pk-vo-spn svg{margin-left:3px}.pk-vo-fr.pk-vo-ld .pk-vo-covp,.pk-vo-fr.pk-vo-ld .ds-card-play{opacity:0!important}@keyframes pkvospn{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.pk-vo-fr.pk-vo-ld>.pk-vo-spn:before{animation-duration:2.4s}}.pk-vo:focus{outline:none}.pk-vo{position:fixed;inset:0;z-index:2147483000;background:#080A07;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;scrollbar-width:none;padding:16px 16px 16px;box-sizing:border-box;overscroll-behavior:contain;color:#F2EDE3;font-family:Bricolage Grotesque,system-ui,-apple-system,sans-serif}' +
      '.pk-vo-col{position:relative;width:min(960px,100%,calc((100vh - 372px)*16/9));width:min(960px,100%,calc((100dvh - 372px)*16/9));margin:auto 0}' +
      '.pk-vo-mt{display:none}@media (min-width:900px) and (hover:hover){.pk-vo.pk-vo-snding .pk-vo-fr>.pk-vo-mt{display:grid!important;place-items:center;position:absolute;right:14px;bottom:14px;z-index:41;width:40px;height:40px;border-radius:50%;border:2px solid rgba(255,255,255,.92);background:rgba(18,22,15,.35);color:#fff;cursor:pointer;padding:0;transition:opacity .35s}.pk-vo.pk-dc-idle .pk-vo-fr>.pk-vo-mt{opacity:0}}' +
      '.pk-vo-fr{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden;box-shadow:0 18px 60px rgba(0,0,0,.55)}.pk-vo-fr.pk-sp{aspect-ratio:auto;height:352px;max-height:70vh;background:#121212}.pk-vo-fr iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}.pk-vo-snd{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;display:inline-flex;align-items:center;gap:10px;min-height:56px;padding:0 26px;border-radius:999px;border:0;background:#F2CF62;color:#2B2628;font:700 17px "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.4)}.pk-vo-snd[hidden]{display:none}' +
      '.pk-vo-g{position:absolute;left:0;right:0;top:0;height:58px;z-index:2;background:transparent}' +
      '.pk-vo-x{position:fixed;right:14px;top:14px;z-index:3;width:40px;height:40px;padding:0;border-radius:999px;border:1px solid rgba(242,237,227,.35);background:rgba(242,237,227,.06);color:#F2EDE3;font:400 17px/1 Bricolage Grotesque,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer}.pk-vo-x:hover{background:rgba(242,237,227,.16)}.pk-vo-x:focus-visible,.pk-vo-nav button:focus-visible{outline:2px solid #F2B33D;outline-offset:2px}' +
      '.pk-vo-kick span i{display:block;font-style:normal}.pk-vo-kick span i+i{color:#B9B3A6;margin-top:3px;font-size:11px}' +
      '.pk-vo-low{position:static;margin-top:12px;display:flex;flex-direction:column;gap:8px;text-align:left}' +
      '.pk-vo-sh{margin:0 0 6px}.pk-vo-sht{font-family:"Pickathon 2014",sans-serif;font-weight:400;font-size:clamp(30px,6vw,44px);line-height:.98;color:#F2EDE3;margin:0 0 10px;overflow-wrap:anywhere}.pk-vo-shlg{display:block;width:min(100%,300px);height:auto}.pk-vo-shl{margin:0 0 16px;font:500 15px/1.45 "Bricolage Grotesque",system-ui,sans-serif;color:rgba(242,237,227,.78)}.pk-vo-sea{position:relative;margin:0 0 12px}.pk-vo-seab{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 16px;border-radius:6px;border:1.5px solid rgba(242,237,227,.4);background:rgba(242,237,227,.06);color:#F2EDE3;font:800 15px Bricolage Grotesque,system-ui,sans-serif;cursor:pointer}.pk-vo-seab i{font-style:normal;font-size:12px;opacity:.8}.pk-vo-sea1{cursor:default}.pk-vo-seab:focus-visible,.pk-vo-seam button:focus-visible,.pk-vo-eps button:focus-visible,.pk-vo-more:focus-visible{outline:2px solid #F2B33D;outline-offset:2px}.pk-vo-seam{position:absolute;z-index:5;left:0;top:calc(100% + 6px);min-width:180px;max-height:300px;overflow-y:auto;background:#1B1F18;border:1px solid rgba(242,237,227,.18);border-radius:8px;padding:6px;box-shadow:0 16px 40px rgba(0,0,0,.6)}.pk-vo-seam[hidden]{display:none}.pk-vo-seam button{display:block;width:100%;min-height:44px;padding:0 14px;border:0;border-radius:6px;background:transparent;color:#F2EDE3;font:700 15px Bricolage Grotesque,system-ui,sans-serif;text-align:left;cursor:pointer}.pk-vo-seam button:hover{background:rgba(242,237,227,.08)}.pk-vo-seam button[aria-current=true]{color:#F2CF62}.pk-vo-seat{margin:0;font:500 15px/1.45 "Bricolage Grotesque",system-ui,sans-serif;color:#E8E2D6;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}.pk-vo-seat.open{-webkit-line-clamp:unset;display:block}.pk-vo-seat b{font-weight:800;color:#F2EDE3}.pk-vo-more{margin:4px 0 0;min-height:36px;padding:0;border:0;background:transparent;color:#F2CF62;font:800 12px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}.pk-vo-more[hidden]{display:none}.pk-vo-shm .pk-vo-sh{padding-bottom:18px;margin-bottom:16px;border-bottom:1px solid rgba(242,237,227,.14)}.pk-vo-ep{font:800 11.5px/1.3 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6;margin:0 0 6px}.pk-vo-ep[hidden]{display:none}.pk-vo-shm .pk-vo-upl{font:800 12px/1.3 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6;margin:6px 0 10px}.pk-vo-up.pk-vo-eps{display:flex!important;flex-direction:column;gap:4px;overflow:visible}.pk-vo-eps button{display:grid!important;grid-template-columns:28px 168px 1fr;align-items:center;gap:14px;width:100%!important;padding:10px 12px 10px 4px!important;border-radius:8px;background:transparent;border:0;color:#F2EDE3;text-align:left;cursor:pointer;font:inherit}.pk-vo-eps button:hover{background:rgba(242,237,227,.06)}.pk-vo-eps button[aria-current=true]{background:rgba(242,237,227,.10)}.pk-vo-eps .en{font:800 20px/1 Bricolage Grotesque,system-ui,sans-serif;color:#B9B3A6;text-align:center}.pk-vo-eps button[aria-current=true] .en{color:#F2CF62}.pk-vo-eps .tb{position:relative;display:block;width:168px!important;height:94px!important;border-radius:6px;overflow:hidden;background:#1A2017}.pk-vo-eps .tb img{display:block;width:100%!important;height:100%!important;object-fit:cover;transform:none!important}.pk-vo-eps .now{position:absolute;left:6px;bottom:6px;padding:3px 7px;border-radius:4px;background:rgba(14,13,11,.82);font:800 10.5px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#F2CF62}.pk-vo-eps .et{min-width:0;display:block}.pk-vo-eps .et b{display:block;margin:0;font:800 16px/1.2 Bricolage Grotesque,system-ui,sans-serif;white-space:normal}.pk-vo-eps .et em{display:block;margin-top:2px;font:600 14px/1.25 Bricolage Grotesque,system-ui,sans-serif;font-style:normal;color:#DCD6C9;white-space:normal}.pk-vo-eps .es{display:flex;align-items:center;gap:6px;margin-top:4px;font:700 12.5px/1.2 Bricolage Grotesque,system-ui,sans-serif;color:#B9B3A6}.pk-vo-eps .es img{width:18px;height:18px;object-fit:contain}.pk-vo-eps .et small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:6px;font:500 13.5px/1.4 "Bricolage Grotesque",system-ui,sans-serif;color:#B9B3A6}@media (max-width:599px){.pk-vo-eps button{grid-template-columns:22px 120px 1fr;gap:10px}.pk-vo-eps .tb{width:120px!important;height:68px!important}.pk-vo-eps .et b{font-size:15px}.pk-vo-eps .et small{-webkit-line-clamp:2;font-size:13px}.pk-vo-eps .en{font-size:16px}}.pk-vo-shm .pk-vo-sh{border:0;padding:0;margin:0 0 4px}.pk-vo-lock{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:12px}.pk-vo-lock img{width:64px;height:64px;margin:-6px -6px -6px -10px}.pk-vo-sht{font-family:"Pickathon 2014",sans-serif;font-weight:400;font-size:34px;line-height:.9;letter-spacing:.02em;color:#F2EDE3;margin:0;text-transform:uppercase}.pk-vo-meta{display:flex;align-items:center;gap:10px;margin:12px 0 10px;font:800 11px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#F2CF62}.pk-vo-meta:before{content:"";width:22px;height:1px;background:#F2CF62}.pk-vo-shl{margin:0;font:500 14px/1.45 "Bricolage Grotesque",system-ui,sans-serif;color:#B9B3A6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.pk-vo-shl.open,.pk-vo-seat.open{display:block;-webkit-line-clamp:unset}.pk-vo-shm .pk-vo-yrs{display:flex;flex-wrap:nowrap!important;gap:6px;overflow-x:auto;margin:16px 0 16px;padding:2px 0}.pk-vo-shm .pk-vo-yrs button{min-height:36px;min-width:0;padding:0 11px;border-radius:18px;border:1px solid rgba(242,237,227,.32);font:700 13px Bricolage Grotesque,system-ui,sans-serif}.pk-vo-stl{font:800 11px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#F2CF62;margin:0 0 6px}.pk-vo-shm .pk-vo-seat{font:500 14px/1.45 "Bricolage Grotesque",system-ui,sans-serif;color:#E8E2D6;-webkit-line-clamp:4}.pk-vo-shm .pk-vo-seat b{font-weight:500}.pk-vo-shm .pk-vo-more{margin:2px 0 0;min-height:32px;font-size:11px}.pk-vo-shm .pk-vo-ep{border-top:1px solid rgba(242,237,227,.12);padding-top:14px;margin-top:14px;font-size:10.5px}.pk-vo-shm .pk-vo-name{font-size:26px}.pk-vo-shm .pk-vo-ticks{display:none}.pk-vo-shm .pk-vo-cnt{display:none}.pk-vo-shm .pk-vo-up.pk-vo-eps{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px;overflow:visible}.pk-vo-shm .pk-vo-eps button{position:relative;display:block!important;width:auto!important;padding:0!important;aspect-ratio:4/5;border-radius:10px;overflow:hidden;background:#1A2017;border:0;color:#F2EDE3;text-align:left;cursor:pointer}.pk-vo-shm .pk-vo-eps button:hover{filter:brightness(1.08)}.pk-vo-shm .pk-vo-eps button[aria-current=true]{outline:2px solid #F2CF62;outline-offset:-2px;background:#1A2017}.pk-vo-shm .pk-vo-eps .tb{position:absolute!important;inset:0;width:100%!important;height:100%!important;border-radius:0}.pk-vo-shm .pk-vo-eps .tb img{width:100%!important;height:100%!important;object-fit:cover;transform:none!important}.pk-vo-shm .pk-vo-eps button:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,12,11,0) 38%,rgba(14,12,11,.6) 66%,rgba(14,12,11,.93) 100%);pointer-events:none}.pk-vo-shm .pk-vo-eps .now{position:absolute;top:8px;left:8px;bottom:auto;right:auto;height:auto;width:auto;z-index:2;font:800 10px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;background:#F2CF62;color:#14110e;padding:3px 6px;border-radius:4px}.pk-vo-shm .pk-vo-eps .ov{position:absolute;left:10px;right:10px;bottom:10px;z-index:2;text-shadow:0 1px 3px rgba(0,0,0,.7);display:flex;flex-direction:column;gap:2px}.pk-vo-shm .pk-vo-eps .ov u{text-decoration:none;font:800 10px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#A39C90;margin-bottom:2px}.pk-vo-shm .pk-vo-eps .ov i{font:800 10.5px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62;font-style:normal}.pk-vo-shm .pk-vo-eps .ov b:not(#pkz#pkz){display:block;margin:0;font:400 17px/1 "Pickathon 2014",sans-serif!important;text-transform:uppercase;white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.pk-vo-shm .pk-vo-eps .ov s{text-decoration:none;font:700 12.5px/1.25 Bricolage Grotesque,system-ui,sans-serif;color:#F2EDE3}.pk-vo-shm .pk-vo-eps .ov em{font:700 11px Bricolage Grotesque,system-ui,sans-serif;font-style:normal;color:#B9B3A6}@media (min-width:900px) and (min-height:521px){.pk-vo-shm .pk-vo-col{grid-template-areas:"fr low" "up low"}.pk-vo-shm .pk-vo-low{grid-row:1/3}}@media (max-width:899px){.pk-vo-shm .pk-vo-up.pk-vo-eps{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.pk-vo-shm .pk-vo-fr{position:sticky;top:0;z-index:4}}@media (min-width:600px) and (max-width:899px){.pk-vo-shm .pk-vo-up.pk-vo-eps{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (orientation:landscape) and (max-height:520px){.pk-vo-shm .pk-vo-low,.pk-vo-shm .pk-vo-upw{display:none!important}.pk-vo-shm .pk-vo-fr{height:100dvh;width:auto;aspect-ratio:16/9;max-width:100vw;margin:0 auto;border-radius:0}}@media (min-width:900px) and (min-height:521px){.pk-vo-shm .pk-vo-up.pk-vo-eps.pk-vo-ymr{display:flex!important;gap:16px}.pk-vo-shm .pk-vo-up.pk-vo-eps.pk-vo-ymr>button{flex:0 0 calc((100% - 120px)/5)}.pk-vo-shm .pk-vo-up.pk-vo-eps.pk-vo-ymr>.pk-vo-ym{flex:none;align-self:stretch;display:flex;align-items:flex-end;padding:0 2px 12px;border-left:2px solid rgba(242,207,98,.35);font:400 20px/1 "Pickathon 2014",sans-serif;letter-spacing:.03em;color:#F2CF62;writing-mode:vertical-rl;transform:rotate(180deg)}.pk-vo-shm .pk-vo-up.pk-vo-eps{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:calc((100% - 64px)/5);overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;padding:4px 2px 6px;cursor:grab}.pk-vo-shm .pk-vo-up.pk-vo-eps::-webkit-scrollbar{display:none}.pk-vo-shm .pk-vo-up.pk-vo-eps.drag{cursor:grabbing;scroll-snap-type:none}.pk-vo-shm .pk-vo-up.pk-vo-eps.drag button{pointer-events:none}.pk-vo-shm .pk-vo-eps button{scroll-snap-align:start}.pk-vo-shm .pk-vo-eps img{-webkit-user-drag:none}.pk-vo-shm .pk-vo-epw{position:relative}.pk-vo-shm .pk-vo-arr{position:absolute;top:calc(50% + 12px);transform:translateY(-50%);z-index:5;width:44px;height:44px;border-radius:50%;border:1px solid rgba(242,237,227,.35);background:rgba(14,12,11,.78);color:#F2EDE3;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}.pk-vo-shm .pk-vo-arr.l{left:-22px}.pk-vo-shm .pk-vo-arr.r{right:-22px}.pk-vo-shm .pk-vo-arr[hidden]{display:none}.pk-vo-shm .pk-vo-arr:hover{background:#F2EDE3;color:#14110e}}.pk-vo-arr{display:none}@media (min-width:900px) and (min-height:521px){.pk-vo-shm .pk-vo-arr{display:flex}}.pk-vo-shm .pk-vo-eps .ov .ser{display:flex;align-items:center;gap:6px;margin:0 0 6px;padding-bottom:6px;border-bottom:1px solid rgba(242,237,227,.22);font:800 10.5px/1.15 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#F2EDE3}.pk-vo-shm .pk-vo-eps .ov .ser img{width:22px;height:22px;flex:none;object-fit:contain}.pk-vo-shm .pk-vo-eps button.chn:after{background:linear-gradient(180deg,rgba(14,12,11,0) 22%,rgba(14,12,11,.7) 50%,rgba(14,12,11,.95) 100%)}.pk-vo-shm .pk-vo-lock{column-gap:16px}.pk-vo-shm .pk-vo-lock img{width:84px;height:84px;margin:-8px}.pk-vo-shm .pk-vo-sht{font-size:44px;line-height:.9}.pk-vo-shm .pk-vo-meta{margin:16px 0 12px}.pk-vo-shm .pk-vo-shl{font:500 19px/1.4 "Bricolage Grotesque",system-ui,sans-serif;color:#E8E2D6;display:block;-webkit-line-clamp:unset;margin:0}.pk-vo-shm .pk-vo-more{display:inline-block;margin:8px 0 0;min-height:32px;font-size:11px;letter-spacing:.14em;color:#F2CF62}.pk-vo-rule{height:1px;background:rgba(242,207,98,.45);margin:24px 0 22px}.pk-vo-scard{display:grid;grid-template-columns:96px 1fr;gap:18px;align-items:start}.pk-vo-scard.nocov{grid-template-columns:1fr}.pk-vo-scard>img{width:96px;aspect-ratio:2/3;object-fit:cover;border-radius:6px;display:block}.pk-vo-shm .pk-vo-stl{margin:0}.pk-vo-syr:not(#pkz#pkz){font:400 40px/1 "Pickathon 2014",sans-serif!important;color:#F2EDE3;margin:4px 0 8px}.pk-vo-shm .pk-vo-seat{display:block;-webkit-line-clamp:unset;font:500 16px/1.4 "Bricolage Grotesque",system-ui,sans-serif;color:#E8E2D6;margin:0}.pk-vo-shm .pk-vo-yrs{margin:22px 0 8px}.pk-vo-shm .pk-vo-ep,.pk-vo-shm .pk-vo-cls,.pk-vo-shm .pk-vo-who,.pk-vo-shm .pk-vo-bl,.pk-vo-shm .pk-vo-row,.pk-vo-shm .pk-vo-kick{display:none!important}.pk-vo-capov{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:80px 28px 24px;background:linear-gradient(0deg,rgba(14,12,11,.9),rgba(14,12,11,.55) 55%,rgba(14,12,11,0));pointer-events:none;opacity:0;transition:opacity .6s ease}.pk-vo-capov.on{opacity:1}.pk-vo-capov u{display:block;text-decoration:none;font:800 11px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#D8D2C6}.pk-vo-capov b:not(#pkz#pkz){display:block;font:400 clamp(28px,4vw,54px)/.95 "Pickathon 2014",sans-serif!important;text-transform:uppercase;color:#F2EDE3;margin:6px 0 4px}.pk-vo-capov u{display:flex!important;align-items:center;gap:10px}.pk-vo-capov u:before{content:"";width:22px;height:1px;background:#F2CF62}.pk-vo-capov u em{font-style:normal;color:#F2CF62}.pk-vo-capov u em:after{content:"·";margin-left:10px;color:#D8D2C6}.pk-vo-shm .pk-vo-upl{color:#F2CF62!important}.pk-vo-capov p{margin:8px 0 0;max-width:620px;font:500 clamp(14px,1.3vw,17px)/1.4 "Bricolage Grotesque",system-ui,sans-serif;color:#E8E2D6;text-shadow:0 1px 3px rgba(0,0,0,.6)}.pk-vo-capov s{text-decoration:none;font:600 clamp(15px,1.5vw,20px) "Bricolage Grotesque",system-ui,sans-serif;color:#F2EDE3}@media (max-width:599px){.pk-vo-capov{padding:40px 14px 12px}.pk-vo-shm .pk-vo-sht{font-size:34px}.pk-vo-shm .pk-vo-lock img{width:64px;height:64px}.pk-vo-shm .pk-vo-shl{font-size:16px}.pk-vo-syr:not(#pkz#pkz){font-size:32px!important}.pk-vo-scard{grid-template-columns:76px 1fr;gap:14px}.pk-vo-scard>img{width:76px}}@media (prefers-reduced-motion:reduce){.pk-vo-capov{transition:none}}@media (min-width:900px) and (min-height:521px){.pk-vo-shm.pk-vo-wide .pk-vo-col{grid-template-areas:"fr low" "up up"}.pk-vo-shm.pk-vo-wide .pk-vo-low{grid-row:auto}.pk-vo-shm.pk-vo-wide .pk-vo-up.pk-vo-eps{grid-auto-columns:calc((100% - 112px)/8)}}@media (max-width:899px){.pk-vo-shm .pk-vo-fr{box-shadow:0 -40px 0 0 #080A07,0 12px 24px -8px #080A07!important}.pk-vo-shm .pk-vo-x{z-index:6;top:20px;right:20px;width:44px;height:44px;background:rgba(14,12,11,.72);border-color:rgba(242,237,227,.5)}.pk-vo-capov{padding:34px 14px 10px;background:linear-gradient(0deg,rgba(14,12,11,.92),rgba(14,12,11,.6) 60%,rgba(14,12,11,0))}.pk-vo-capov u{font-size:9.5px!important;gap:8px!important}.pk-vo-capov u:before{width:14px!important}.pk-vo-capov u em:after{margin-left:8px!important}.pk-vo-capov b:not(#pkz#pkz){font-size:24px!important;margin:4px 0 2px}.pk-vo-capov s{font-size:14px}.pk-vo-capov p{margin-top:4px;font-size:12.5px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.pk-vo-shm .pk-vo-lock img{width:56px;height:56px;margin:-6px}.pk-vo-shm .pk-vo-sht{font-size:32px}.pk-vo-shm .pk-vo-low{padding-top:18px}.pk-vo-rule{margin:20px 0 18px}.pk-vo-shm .pk-vo-yrs{margin:18px 0 6px}}.pk-vo-pl{font:800 11.5px/1.3 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6}.pk-vo-pl:empty{display:none}.pk-vo-shm .pk-vo-eps .pk-vo-ym{grid-column:1/-1;display:flex;align-items:center;gap:10px;margin:6px 0 -4px;font:400 20px/1 "Pickathon 2014",sans-serif;letter-spacing:.03em;color:#F2CF62}.pk-vo-shm .pk-vo-eps .pk-vo-ym::after{content:"";flex:1;height:2px;background:rgba(242,207,98,.35)}@media (min-width:900px) and (min-height:521px){.pk-vo-shm .pk-vo-up.pk-vo-eps.pk-vo-ymr>.pk-vo-ym::after{display:none}}' +
      '.pk-vo-capov u.pk-vo-lk{display:flex!important;align-items:center;gap:14px!important;margin:0 0 8px}.pk-vo-capov u.pk-vo-lk:before{display:none!important}.pk-vo-capov u.pk-vo-lk img{width:56px;height:44px;object-fit:contain;flex:none}.pk-vo-capov u.pk-vo-lk span:not(#pkz#pkz){font:400 clamp(20px,2.2vw,30px)/1 "Pickathon 2014",sans-serif!important;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}.pk-vo-capov u.pk-vo-lk em{font:800 13px Bricolage Grotesque,system-ui,sans-serif;font-style:normal;letter-spacing:.16em;color:#F2CF62}.pk-vo-capov u.pk-vo-lk em:after{display:none!important}.pk-vo-go{position:absolute;right:76px;top:20px;pointer-events:auto;display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;border:2px solid rgba(242,237,227,.88);background:rgba(21,17,15,.55);color:#F2EDE3;font:700 15px "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer}.pk-vo-go:hover{background:rgba(242,237,227,.14)}.pk-vo-go:focus-visible,.pk-vo-sgo:focus-visible{outline:2px solid #F2EDE3;outline-offset:2px}.pk-vo-strip{display:none}@media (max-width:899px){.pk-vo-shm .pk-vo-capov{display:none!important}.pk-vo-shm .pk-vo-strip:not([hidden]){display:flex;align-items:center;gap:10px;position:sticky;top:var(--pk-vo-fh,56vw);z-index:4;margin:0;padding:10px 12px;background:#080A07;border-bottom:1px solid rgba(242,237,227,.14)}.pk-vo-strip img{width:40px!important;height:32px!important;min-width:40px;object-fit:contain;flex:none}.pk-vo-strip .t{display:flex;flex-direction:column;min-width:0;flex:1}.pk-vo-strip .t span{font:400 17px/1.05 "Pickathon 2014",sans-serif;text-transform:uppercase;color:#F2EDE3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo-strip .t b{font:700 13px/1.3 "Bricolage Grotesque",system-ui,sans-serif;color:#D8D2C6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo-sgo{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:999px;border:2px solid rgba(242,237,227,.88);background:transparent;color:#F2EDE3;font:700 13px "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer}}' +
      '.pk-vo-idle{display:none!important}.pk-vo-bl{margin:0 0 8px;font-size:15px;line-height:1.4;color:#F3EEE2;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.pk-vo-bl:empty{display:none}.pk-vo-ctx{margin:0 0 10px;font-size:15px;line-height:1.4;color:rgba(255,255,255,.78);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.pk-vo-fr iframe.pk-vo-park{visibility:hidden!important;pointer-events:none!important;opacity:0!important;clip-path:inset(50%)!important;z-index:-1}.pk-vo-yrs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 0}.pk-vo-yrs::-webkit-scrollbar{display:none}.pk-vo-yrs button{flex:none;min-height:44px;min-width:56px;padding:0 14px;border-radius:22px;border:1.5px solid rgba(242,237,227,.4);background:transparent;color:#F2EDE3;font:700 15px Bricolage Grotesque,system-ui,sans-serif;cursor:pointer}.pk-vo-yrs button[aria-pressed=true]{background:#F2EDE3;border-color:#F2EDE3;color:#12160F}.pk-vo-yrs button:focus-visible{outline:2px solid #F2B33D;outline-offset:2px}@media (orientation:landscape) and (max-height:520px){.pk-vo-yrs{flex-wrap:wrap}}' +
      '@media (orientation:landscape) and (max-height:520px){.pk-vo{align-items:center;padding:12px max(64px,calc(env(safe-area-inset-right,0px) + 24px)) 12px max(28px,calc(env(safe-area-inset-left,0px) + 12px))}.pk-vo-x{right:max(14px,env(safe-area-inset-right,0px))}.pk-vo-nav button{padding:0 12px;min-height:40px}.pk-vo-row{gap:8px}.pk-vo-col{width:100%;max-width:1100px;display:grid;grid-template-columns:minmax(0,1fr) minmax(210px,34%);gap:16px;align-items:start;margin:0 auto}.pk-vo-low{margin-top:0;padding-top:34px;max-height:calc(100dvh - 24px);overflow-y:auto;scrollbar-width:none}.pk-vo-low::-webkit-scrollbar{display:none}.pk-vo-name{font-size:clamp(20px,3.4vw,28px)}.pk-vo-upl,.pk-vo-up{display:none}.pk-vo-fr.pk-sp{height:300px}.pk-vo-strip:not([hidden]),.pk-vo-shm .pk-vo-strip:not([hidden]){display:none!important}}' +
      /* Dec 11 (Zale, installed app on a Watch show page: the video slid over the X and there was no way out): on a phone held upright the video stops below its own bar for the X, so nothing can cover it */
      '@media (max-width:899px) and (orientation:portrait){.pk-vo{padding-top:calc(72px + env(safe-area-inset-top,0px))}.pk-vo-x{top:calc(12px + env(safe-area-inset-top,0px))!important;right:12px!important;width:48px!important;height:48px!important;z-index:2147483600!important;transform:translateZ(0)}.pk-vo-fr{box-shadow:0 0 0 16px #080A07,-40px 0 0 16px #080A07,40px 0 0 16px #080A07,0 12px 24px -8px #080A07!important;border-radius:0!important}.pk-vo:before{content:"";position:fixed;left:0;right:0;top:0;height:calc(72px + env(safe-area-inset-top,0px));background:#080A07;z-index:5;pointer-events:none}.pk-vo.pk-vo-dock:before{display:none}}' +
      /* Dec 14 01:32 (Zale, iPhone turned sideways: the video sat in a corner beside an empty column): a phone on its side is a TV (unless the video is minimized: then it stays minimized). The
         video fills the screen edge to edge (as big as 16:9 fits), everything else hides, only the X stays; turn it back upright and
         the bar, shelf and liner notes return. */
      '@media (orientation:landscape) and (max-height:520px){html .pk-vo:not(.pk-vo-dock){padding:0!important;background:#000!important;display:flex!important;align-items:center!important;justify-content:center!important;overflow:hidden!important}html .pk-vo:not(.pk-vo-dock) .pk-vo-col{display:block!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important}html .pk-vo:not(.pk-vo-dock) .pk-vo-fr{width:min(100vw,calc(100dvh * 16 / 9))!important;height:auto!important;max-height:100dvh!important;aspect-ratio:16/9!important;margin:0 auto!important;border-radius:0!important;box-shadow:none!important;position:relative!important;top:auto!important}html .pk-vo:not(.pk-vo-dock) .pk-vo-low,html .pk-vo:not(.pk-vo-dock) .pk-vo-upw,html .pk-vo:not(.pk-vo-dock) .pk-vo-up,html .pk-vo:not(.pk-vo-dock) .pk-vo-upl,html .pk-vo:not(.pk-vo-dock) .pk-vo-strip,html .pk-vo:not(.pk-vo-dock) .pk-vo-cb,html .pk-vo:not(.pk-vo-dock) .pk-vo-shf,html .pk-vo:not(.pk-vo-dock) .pk-vo-ln,html .pk-vo:not(.pk-vo-dock) .pk-vo-ss,html .pk-vo:not(.pk-vo-dock) .pk-vo-pc,html .pk-vo:not(.pk-vo-dock) .pk-vo-capov,html .pk-vo:not(.pk-vo-dock) .pk-vo-eh,html .pk-vo:not(.pk-vo-dock) .pk-vo-dkr,html .pk-vo:not(.pk-vo-dock) .pk-vo-dkb{display:none!important}html .pk-vo:not(.pk-vo-dock) .pk-vo-x{position:fixed!important;top:max(10px,env(safe-area-inset-top,0px))!important;right:max(10px,env(safe-area-inset-right,0px))!important;width:40px!important;height:40px!important;background:rgba(0,0,0,.45)!important;border-color:rgba(242,237,227,.35)!important;z-index:2147483600!important;opacity:.85}html.pk-vo-lock-body,html .pk-vo:not(.pk-vo-dock){overscroll-behavior:none}html .pk-vo:not(.pk-vo-dock) .pk-vo-fs{display:flex!important}}' +
      '.pk-vo-fr video.pk-vo-nv{position:absolute;inset:0;width:100%;height:100%;background:#000;object-fit:contain;border:0;display:block}.pk-vo-fr video.pk-vo-nv.pk-vo-park{display:none}' +
      '.pk-vo-fs{display:none;position:fixed;top:max(10px,env(safe-area-inset-top,0px));right:calc(max(10px,env(safe-area-inset-right,0px)) + 50px);z-index:2147483600;width:40px;height:40px;align-items:center;justify-content:center;padding:0;border-radius:999px;border:1px solid rgba(242,237,227,.35);background:rgba(0,0,0,.45);color:#F2EDE3;cursor:pointer;opacity:.85}.pk-vo-fr:fullscreen{width:100vw!important;height:100vh!important;max-height:none!important;background:#000}' +
      '.pk-vo-kick{display:flex;align-items:center;gap:10px;min-width:0}.pk-vo-kick img{height:34px;width:auto;flex:none}.pk-vo-kick span{font:800 12px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#D6B54A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.pk-vo-name{font-family:"Pickathon 2014",sans-serif;font-size:clamp(24px,4.4vw,36px);line-height:1.02;color:#F2EDE3;margin:0;font-weight:400;overflow-wrap:anywhere}.pk-vo-song{font:700 clamp(16px,2.6vw,20px)/1.25 "Bricolage Grotesque",system-ui,sans-serif;color:#DCD6C9;margin:0}.pk-vo-name:empty,.pk-vo-song:empty,.pk-vo-cap:empty{display:none}.pk-vo-cap{font:600 13px/1.35 Bricolage Grotesque,system-ui,sans-serif;color:#CFC9BC}' +
      '.pk-vo-ticks{display:flex;gap:3px;height:4px}.pk-vo-ticks{pointer-events:none}.pk-vo-ticks i{flex:1;border-radius:2px;background:rgba(242,237,227,.22)}.pk-vo-ticks i.d{background:rgba(242,237,227,.5)}.pk-vo-ticks i.on{background:#D6B54A}' +
      '.pk-vo-row{display:flex;align-items:center;justify-content:space-between;gap:12px}.pk-vo-cnt{font:700 12px Bricolage Grotesque,system-ui,sans-serif;color:#B9B3A6;letter-spacing:.04em}' +
      '.pk-vo-nav{display:flex;gap:8px}.pk-vo-nav[hidden]{display:none}.pk-vo-nav button{min-height:44px;padding:0 20px;border-radius:999px;border:2px solid var(--ds-line,#5A5254);background:rgba(21,17,15,.55);color:var(--ds-text,#F2EDE3);font:700 15px/1 var(--ds-font,"Bricolage Grotesque",system-ui,sans-serif);letter-spacing:0;text-transform:none;cursor:pointer}.pk-vo-nav button:hover{border-color:var(--ds-text-2,#CFC7B8)}.pk-vo-nav button.nx{background:transparent;border-color:var(--ds-gold,#F2CF62);color:var(--ds-gold,#F2CF62)}.pk-vo-nav button:focus-visible{outline:2px solid var(--ds-gold,#F2CF62);outline-offset:2px}' +
      '.pk-vo-upl{font:800 11px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#B9B3A6;margin-top:4px}.pk-vo-up{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none}.pk-vo-up::-webkit-scrollbar{display:none}.pk-vo-up button{flex:none;width:112px;padding:0;border:0;background:transparent;color:#F2EDE3;text-align:left;cursor:pointer;font:inherit}.pk-vo-up .tb{display:block;width:112px;height:63px;overflow:hidden;border-radius:8px;background:#1A2017}.pk-vo-up .tb img{display:block;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover;transform:scale(1.2)}.pk-vo-up b{display:block;margin-top:5px;font:800 12px/1.2 Bricolage Grotesque,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo-up em{display:block;font:600 11.5px/1.2 Bricolage Grotesque,system-ui,sans-serif;color:#B9B3A6;font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
    s.textContent +=
      '.pk-vo-upw{display:flex;flex-direction:column;gap:8px;margin-top:12px;min-width:0}.pk-vo-who{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 14px}.pk-vo-cls{font:800 12px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62}.pk-vo-cls:empty{display:none}.pk-vo-kick[hidden]{display:none}@media (min-width:900px) and (min-height:521px){.pk-vo-col{width:100%;max-width:1280px;display:grid;grid-template-columns:min(calc((100dvh - 190px)*1.7778),calc(100% - 396px)) 360px;grid-template-areas:"fr low" "up low";justify-content:center;gap:14px 36px;align-items:start;margin:auto}.pk-vo-fr{grid-area:fr}.pk-vo-low{grid-area:low;margin-top:0;max-height:calc(100dvh - 48px);overflow-y:auto;scrollbar-width:none}.pk-vo-low::-webkit-scrollbar{display:none}.pk-vo-upw{grid-area:up;margin-top:0}.pk-vo-yrs{flex-wrap:wrap;overflow:visible}}' +
      /* Dec 13: the desktop liner card (dkSync) */
      '.pk-vo-dk{display:none}@media (min-width:900px) and (min-height:521px){' +
      '.pk-vo-shm:not(.pk-vo-ph) .pk-vo-low{align-self:stretch;max-height:none;overflow:visible;position:relative}' +
      '.pk-vo-shm:not(.pk-vo-ph) .pk-vo-lock img{width:52px!important;height:52px!important}.pk-vo-shm:not(.pk-vo-ph) .pk-vo-sht{font-size:34px!important;margin:0!important}.pk-vo-shm:not(.pk-vo-ph) .pk-vo-lock{column-gap:14px!important;margin-bottom:10px!important}.pk-vo-shm:not(.pk-vo-ph) .pk-vo-lock img{margin:-4px!important}' +
      '.pk-vo-shm:not(.pk-vo-ph) .pk-vo-dk:not([hidden]){display:flex;flex-direction:column;position:absolute;left:0;right:0;top:var(--dkTop,55%);bottom:0;background:#2B2628;border-radius:14px;overflow:hidden;box-shadow:0 -10px 30px rgba(0,0,0,.45);transition:top .35s cubic-bezier(.2,.8,.2,1);cursor:pointer;z-index:3;color:#F2EDE3}' +
      '.pk-vo-shm:not(.pk-vo-ph) .pk-vo-dk.open{top:0!important;cursor:default}' +
      '.pk-vo-dk .pk-vo-stp{display:flex;height:4px;flex:none}.pk-vo-dk .pk-vo-stp i{flex:1}' +
      '.pk-vo-dkhd{display:block;margin:4px auto 0;width:96px;height:26px;background:none;border:0;padding:0;cursor:grab;touch-action:none;flex:none}.pk-vo-dkhd i{display:block;margin:10px auto;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}.pk-vo-dkhd:focus-visible{outline:2px solid #F2CF62;outline-offset:2px}' +
      '.pk-vo-dkx{position:absolute;right:8px;top:8px;width:44px;height:44px;border-radius:4px;border:0;background:none;color:#D8D2C6;display:none;place-items:center;cursor:pointer;z-index:2}.pk-vo-dk.open .pk-vo-dkx{display:grid}' +
      '.pk-vo-dkh{display:flex;gap:12px;align-items:center;padding:0 20px;flex:none}.pk-vo-dkh img{width:48px;height:48px;object-fit:cover;border-radius:4px;flex:none}.pk-vo-dkh .t{display:flex;flex-direction:column;min-width:110px;flex:1 1 auto}.pk-vo-dkh .so{display:flex;gap:4px;flex:none;margin-right:-6px}.pk-vo-dkh .so a{width:44px;height:44px;border-radius:4px;display:grid;place-items:center;color:#F2EDE3;border:1px solid transparent}.pk-vo-dkh .so a:hover{border-color:#5b564d}.pk-vo-dkh .so svg{width:20px;height:20px;fill:currentColor}.pk-vo-dkif{display:block;width:100%;border:0;height:600px;background:#2B2628}' +
      '.pk-vo-dkh .t span{font:800 11px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#F2CF62}.pk-vo-dkh .t b{font-family:"Pickathon 2014",sans-serif!important;font-weight:400!important;font-size:22px!important;line-height:1!important;margin-top:4px;color:#F2EDE3;overflow-wrap:anywhere;text-transform:uppercase}' +
      '.pk-vo-dkr{display:flex;align-items:center;gap:8px 10px;padding:10px 20px 0;flex:none}.pk-vo-dkr .e{font:600 14px/1.3 Bricolage Grotesque,system-ui,sans-serif;color:#D8D2C6;min-width:0}.pk-vo-dkr .e b{font:800 11px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62;margin-right:8px}' +
      '.pk-vo-dkr .so{display:flex;gap:6px}.pk-vo-dkr .so a{width:44px;height:44px;border-radius:4px;border:1px solid #5b564d;display:grid;place-items:center;color:#F2EDE3}.pk-vo-dkr .so a:hover{border-color:#F2EDE3}.pk-vo-dkr .so svg{width:18px;height:18px;fill:currentColor}' +
      '.pk-vo-dkb{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;margin-top:14px;scrollbar-width:thin;scrollbar-color:#5b564d transparent}.pk-vo-dk.open .pk-vo-dkb{overflow-y:auto;overscroll-behavior:contain}' +
      '.pk-vo-dkb .hk{margin:0 20px 6px;font:500 16px/1.42 Bricolage Grotesque,system-ui,sans-serif;color:#F2EDE3}' +
      '.pk-vo-dkfull{display:none;margin:18px 20px 22px;height:50px;width:calc(100% - 40px);border:1px solid #F2EDE3;border-radius:6px;background:none;color:#F2EDE3;font:700 15px Bricolage Grotesque,system-ui,sans-serif;cursor:pointer}.pk-vo-dk.open .pk-vo-dkfull{display:block}' +
      '.pk-vo-dkf{position:absolute;left:0;right:0;bottom:0;height:128px;background:linear-gradient(180deg,rgba(43,38,40,0),#2B2628 66%);pointer-events:none}.pk-vo-dk.open .pk-vo-dkf{display:none}' +
      '.pk-vo-dkc{position:absolute;left:0;right:0;bottom:6px;height:44px;background:none;border:0;color:#F2CF62;font:800 12px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}.pk-vo-dk.open .pk-vo-dkc{display:none}' +
      '}';
    document.head.appendChild(s);
  }
  function src(u) {
    u = String(u || '');
    var sp = u.match(/open\.spotify\.com\/track\/(\w+)/);
    if (sp)
      return { y: 0, sp: 1, s: 'https://open.spotify.com/embed/track/' + sp[1] + '?utm_source=generator&theme=0' };
    var pl = u.match(/youtube\.com\/playlist\?(?:.*&)?list=([\w-]+)/),
      m =
        u.match(/[?&]v=([\w-]{11})/) ||
        u.match(/youtu\.be\/([\w-]{11})/) ||
        u.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/),
      vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([0-9a-z]+))?/),
      tm = u.match(/[?&#](?:t|start)=(\d+)s?/),
      st = tm ? +tm[1] : 0;
    /* songs that start part-way in, wherever they are played from (Video Catalog's start_seconds; video_catalog-244): Geese, Tomorrow's Crusade */
    if (!st && vm && vm[1] === '1257593979') st = 15;
    var yp =
      'autoplay=1&rel=0&playsinline=1&controls=' + (window.__S1 && matchMedia('(min-width:900px)').matches ? 0 : 1) + '&fs=1&disablekb=0&cc_load_policy=0&iv_load_policy=3&modestbranding=1&enablejsapi=1&origin=' +
      encodeURIComponent(location.origin);
    if (pl) return { y: 1, s: 'https://www.youtube-nocookie.com/embed/videoseries?list=' + pl[1] + '&' + yp };
    if (m)
      return {
        y: 1,
        id: m[1],
        st: st,
        s: 'https://www.youtube-nocookie.com/embed/' + m[1] + '?' + yp + (st ? '&start=' + st : ''),
      };
    /* Dec 14 (Zale: "we have a pro account"): Pickathon's own Vimeo videos with a direct play link (Vimeo Pro, HLS) play in our own
       video element where the browser plays HLS itself (iPhone, iPad, Safari, Android Chrome): one sound tap for the visit, iPhone's own
       full screen, lock-screen controls and AirPlay. Links live in lx/hls.json; anything without one keeps the Vimeo window. */
    if (vm && HLS[vm[1]] && nvOK()) return { y: 0, nv: 1, vid: vm[1], st: st, s: HLS[vm[1]] };
    /* Dec 23 19:18 (Zale: "normal cast, AirPlay with our video player, not registered"): every Vimeo film with a direct link
       (lx/vimeo_direct.json, Lineup & Watch: [stream, file, height]) plays in our own player, so the browser's own picker can send it to a
       TV or speaker: AirPlay in Safari (the stream), Cast in Chrome (the file). No Cast app, no receiver page. */
    var dl = vm && DIR[vm[1]], apl = nvApl(), ds = dl && (apl ? dl[0] || dl[1] : dl[1] || (nvOK() ? dl[0] : '')); if (ds) return { y: 0, nv: 1, vid: vm[1], st: st, s: ds };   /* Apple devices take the stream (AirPlay); the rest take the file, which Chrome can cast */
    if (vm) {
      var h = vm[2] || (u.match(/[?&]h=([0-9a-z]+)/) || [])[1];
      if (!h) {
        try {
          (window.__pkVids || []).some(function (x) {
            if (x.vm === vm[1] && x.vh) {
              h = x.vh;
              return true;
            }
            return false;
          });
        } catch (e) {}
      }
      return {
        y: 0,
        vid: vm[1],
        vh: h || '',
        st: st,
        s:
          'https://player.vimeo.com/video/' +
          vm[1] +
          '?autoplay=1&title=0&byline=0&portrait=0&dnt=1&texttrack=false&vimeo_logo=0&unmute_button=0&controls=0&transparent=0' +   /* Dec 21: black side bars on 4:3 films, never white */    /* Dec 15 (video rules, Zale OK 20:00): our bar drives our own Vimeo videos (Pro plan) */
          (h ? '&h=' + h : '') +
          /* Dec 26 (Zale's test, iPhone to Apple TV: sound but no picture): on Apple devices Vimeo's player feeds the film in pieces, which
             AirPlay cannot pass on. prefer_mms=0 is Vimeo's own documented switch to one normal stream (vimeo/player.js README, Dev Options). */
          (nvApl() ? '&prefer_mms=0' : '') +
          (st ? '#t=' + st + 's' : ''),
      };
    }
    return null;
  }
  function nz(x) {
    return String(x || '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }
  function songOf(raw, a, vn) {
    var s = String(raw || '').replace(/_/g, ' ');
    if (!/ /.test(String(raw || '').replace(/_/g, ''))) s = s.replace(/-/g, ' ');
    s = s.trim();
    if (a) {
      var ra = new RegExp('^' + String(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[-:|]?\\s*', 'i');
      s = s.replace(ra, '');
    }
    var tl = /\s+[-|@]\s+(.*)$/.exec(s);
    if (tl && /pickathon|stage|session|20\d\d|live|barn|paddock|woods|grove|slab|pumphouse|windmill/i.test(tl[1]))
      s = s.slice(0, tl.index);
    var tail =
        /\s*\b(on the farm|pumphouse|slab|edge|luna|woods|galaxy barn|lucky barn|cherry hill|grove|windmill|paddock|courtyard|sessions?|pickathon|live|s\d\de\d\d|(?:19|20)\d\d)\s*$/i,
      p;
    do {
      p = s;
      s = s.replace(tail, '');
    } while (s !== p);
    if (vn) {
      var rv = new RegExp('\\s*' + String(vn).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$', 'i');
      s = s.replace(rv, '');
    }
    s = s.replace(/^[\s\-:|\u00b7\u2022.,]+|[\s\-:|\u00b7\u2022.,]+$/g, '');
    if (s.length < 2 || nz(s) === nz(a)) return '';
    return s.slice(0, 70);
  }
  function meta(t) {
    var V = null,
      u = String(t.u || ''),
      id = null;
    try {
      var m = u.match(/[?&]v=([\w-]{11})/) || u.match(/youtu\.be\/([\w-]{11})/) || u.match(/\/embed\/([\w-]{11})/);
      id = m && m[1];
      var vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
      (window.__pkVids || []).some(function (x) {
        if ((id && x.id === id) || (vm && x.vm === vm[1])) {
          V = x;
          return true;
        }
        return false;
      });
    } catch (e) {}
    var a = t.a || (V && V.a) || '',
      y = t.y || (V && V.y) || '',
      vn = t.vn || (V && V.vn) || '';
    if (!a && t.c) {
      var cm = String(t.c).match(/^(.+?)\s+\u00b7\s+Pickathon\s+(\d{4})$/);
      if (cm) {
        a = cm[1];
        y = y || cm[2];
      }
    }
    /* Dec 9 (Zale: the shared player on Home and in the neighborhoods too): a clip that only has a caption "Name · Pickathon YYYY" (the Farm's lists) gets its act and year from it, so the class line and blurb show */ var th =
      t.th || (V && V.th) || (id ? 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg' : '');
    return {
      k: t.k === null ? '' : t.k || (CLS && a && y && CLS[nzd(a) + '|' + y]) || '',
      a: a,
      y: String(y || ''),
      vn: String(vn).replace(/\s*Sessions?$/i, ' Sessions'),
      song: songOf(t.s || (V && V.s) || '', a, vn),
      th: th,
      si: phSvg(String(t.si || ''), vn),
    };
  }

  function covShow(th) {
    if (!covEl) return;
    clearTimeout(covT);
    covEl._lift = 0; covEl._t = null; covEl._t0 = Date.now();
    if (th) covPic(th);
    covEl.classList.remove('pz', 'off');
    covEl.style.transition = 'none';
    covEl.classList.add('on');
    void covEl.offsetWidth; covEl.style.transition = '';
    covT = setTimeout(covWait, 3000);
  }
  /* Zale Dec 22 12:29 (iPhone, Khruangbin: black window while loading, then a play ring with Pause in the bar below): the picture is
     never one address only. The band's photo sits on top of the video's own still, so if one is slow or missing the other shows. */
  function covPic(th) {
    var id = '', L = [th];
    try { var S0 = Q[i] && src(Q[i].u); if (S0 && S0.y) id = S0.id; } catch (x) {}
    if (id && String(th).indexOf('ytimg') < 0) L.push('https://i.ytimg.com/vi/' + id + '/hqdefault.jpg');
    /* Zale Dec 22 12:41 (tapped Sturgill Simpson, still saw Sharon Van Etten): a picture that is swapped keeps showing the old band until
       the new one has downloaded, so every video gets a new, empty picture; the old band is gone the moment you tap */
    var old = covEl.querySelector('.cvi'); if (old) old.remove();
    covEl.style.backgroundImage = 'none';
    var im = document.createElement('img'), n = 0;
    im.className = 'cvi'; im.alt = ''; im.decoding = 'async'; im.setAttribute('fetchpriority', 'high');
    try { if (Q[i] && Q[i].po) im.style.objectPosition = Q[i].po; } catch (x) {}
    im.onload = function () { im.style.opacity = 1; };
    im.onerror = function () { n++; if (L[n]) im.src = L[n]; else im.remove(); };
    /* a slow photo doesn't hold the window empty: after 2.5 s the video's own still is tried instead */
    setTimeout(function () { if (im.isConnected && !im.naturalWidth && n === 0 && L[1]) { n = 1; im.src = L[1]; } }, 2500);
    im.src = L[0];
    if (im.complete && im.naturalWidth) { im.style.transition = 'none'; im.style.opacity = 1; }   /* already here (loaded ahead): no dip through black */
    covEl.insertBefore(im, covEl.firstChild);
  }
  /* Nothing playing yet. Still loading: keep the picture and the spinner. The host has answered but didn't start (iPhone in Low Power
     Mode refuses to start any video by itself), or nothing came in 12 s: say so everywhere at once, play ring above and Play below. */
  function covWait() {
    if (!covEl || started || !covEl.classList.contains('on') || !fr) return;
    var age = Date.now() - (covEl._t0 || 0);
    if ((!ready || Date.now() - ready < 2200 || fr._st === 3) && age < 12000) { covT = setTimeout(covWait, 500); return; }
    covEl.classList.add('pz');
    ldOff();
    PH.paused = true;
    phPPsync(); gbSync();
  }
  function stalled() { return !!(covEl && !started && covEl.classList.contains('on') && covEl.classList.contains('pz')); }
  /* the one tap that starts a video that hasn't started: a dead frame is made again inside the tap; a live one is told to play, and if it
     still refuses, the picture lifts so the video's own play button is under the finger */
  function covKick() {
    if (!fr) return;
    if (!ready) { fr._k = ''; play(); gbSync(); return; }
    covResume();
    gbSync();
  }
  function gbSync() { try { if (GB.el && GB.st === 'play') gbIcons(!PH.paused); } catch (x) {} }
  /* Zale 00:51 (iPhone, after swipes the Womack Sisters photo never came off): a swiped-in video reuses the engine, which stays in
     "playing" and so never reports playing again; its clock moving forward is proof enough that the picture can go */
  function covClock(d) {
    if (!(d.event === 'infoDelivery' && d.info && typeof d.info.currentTime === 'number')) return false;
    if (!covEl || !covEl.classList.contains('on') || (typeof PH !== 'undefined' && PH.paused) || Date.now() - (covEl._t0 || 0) < 700) return false;
    var t = d.info.currentTime, p = covEl._t;
    covEl._t = t;
    return p != null && t > p + 0.2 && t < p + 5;
  }
  /* captions stay off by default (site rule); a reused frame turns them back on with a new video, so say it each time one starts */
  function capOff(f) {
    if (!f || !f.contentWindow || f._cc) return;
    try {
      if (f._k === 'y') { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'setOption', args: ['captions', 'track', {}] }), '*'); f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'unloadModule', args: ['captions'] }), '*'); }
      else f.contentWindow.postMessage(JSON.stringify({ method: 'disableTextTrack' }), '*');
    } catch (x) {}
  }
  function covOff() {
    if (!covEl || !covEl.classList.contains('on') || (box && box.classList.contains('pk-vo-still'))) return;
    if (covEl._lift) return;   /* a lift is already on its way: the host's repeated "playing" reports must not keep pushing it back */
    covEl._lift = 1;
    clearTimeout(covT);
    /* a beat after "playing", so the first real frame is on screen before the picture fades (video rules Dec 15: ~400 ms, then a .3 s fade) */
    covT = setTimeout(function () {
      covEl._lift = 0;
      covEl.classList.remove('on', 'pz');
    }, 400);
  }
  var ldT = 0, ldV = 0;
  /* Zale Dec 21 01:47: moving to the next video crossfades into its picture. Dec 22 15:27 (newest): photo and title stay up with the
     circling play ring until the video really plays, then the photo fades into it; a warm video is there before the ring needs to show */
  function ldOn() {
    if (!box) return;
    box.classList.add('pk-vo-ld');
    box.classList.remove('pk-vo-ldv');
    clearTimeout(ldT); clearTimeout(ldV);
    var b0 = box; ldV = setTimeout(function () { if (b0.classList.contains('pk-vo-ld')) b0.classList.add('pk-vo-ldv'); }, 350);
    ldT = setTimeout(ldOff, 15000);   /* never spin forever */
  }
  function ldOff() {
    clearTimeout(ldT); clearTimeout(ldV);
    if (box) box.classList.remove('pk-vo-ld', 'pk-vo-ldv');
  }
  function covPause() {
    if (!covEl || !fr) return;
    clearTimeout(covT);
    covEl._lift = 0;
    /* our own player never showed the photo on the way in, so the paused photo is set here (it was a ring on black) */
    try { if (fr.tagName === 'VIDEO') { var th9 = (Q[i] || {}).big || (Q[i] || {}).th || fr.poster || ''; covEl.style.backgroundImage = th9 ? 'url("' + String(th9).replace(/"/g, '%22') + '")' : ''; covEl.style.backgroundPosition = (Q[i] || {}).po || ''; covEl.classList.toggle('none', !th9); } } catch (x) {}
    covEl.classList.add('on', 'pz');
    /* Dec 16 (Zale 17:59): every pause brings the episode intro back (Episode N, band, song) */
    try {
      var old = covEl.querySelector('.pk-vo-cvt');
      if (old) old.remove();
      /* Dec 23 (Zale, video controls rule 1): no title on the photo; the band and song are right below it */
    } catch (x) {}
  }
  /* Dec 23 (Zale, video controls rules 2 and 6): a paused YouTube looks like a paused Vimeo: our photo and ring. YouTube allows nothing
     drawn over its player, so the player itself fades out and is taken off screen (not covered); play brings it back at the same second. */
  function yPause() {
    if (!fr || fr._k !== 'y' || !box || !covEl || !started) return;
    box.classList.add('pk-yz'); covPause();
    var f0 = fr; setTimeout(function () { if (fr === f0 && box.classList.contains('pk-yz')) box.classList.add('pk-yz2'); }, 520);
  }
  function yBack() { if (box) box.classList.remove('pk-yz', 'pk-yz2'); }
  function covResume() {
    yBack();
    if (fr && fr.tagName === 'VIDEO') { try { var pv9 = fr.play(); if (pv9 && pv9.catch) pv9.catch(function () {}); } catch (x) {} if (covEl) covEl.classList.remove('on', 'pz'); PH.paused = false; phPPsync(); return; }
    if (!fr || !fr.contentWindow) return;
    try {
      fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
      fr.contentWindow.postMessage(JSON.stringify({ method: 'play' }), '*');
    } catch (x) {}
    covEl.classList.remove('pz');
    clearTimeout(covT);
    covEl._lift = 0;
    PH.paused = false;
    phPPsync();
    started = false;
    var f0 = fr;
    covT = setTimeout(function () {
      if (started || fr !== f0) return;
      if (f0._k === 'y' && f0._st !== 3) covEl.classList.remove('on', 'pz'); else covEl.classList.add('pz');
      PH.paused = true;
      phPPsync(); gbSync();
    }, 2000);
  }

  /* Dec 15 00:42 (Zale: paused a video, moved to another playlist, hit play, and the old one played too, on top): a parked engine
     must never play. The player keeps at most one YouTube frame, one Vimeo frame and one native video (each reused, so ten videos
     never mean ten frames); the parked ones stay only so sound keeps its permission. If a parked one reports playing anyway, it is
     paused and muted at once (the reuse path unmutes it when it is the one we want again). */
  function parkedSaysPlaying(e) {
    var pk = null;
    Object.keys(engs).forEach(function (k) {
      var x = engs[k];
      if (!pk && x && x !== fr && x.contentWindow && x.contentWindow === e.source) pk = x;
    });
    if (!pk && box) [].forEach.call(box.querySelectorAll('iframe'), function (x) { if (!pk && x !== fr && x.contentWindow === e.source) pk = x; });
    if (!pk) return;
    var d = e.data;
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch (x) { return; } }
    if (!d) return;
    var on = (d.event === 'onStateChange' && d.info === 1) || d.event === 'play' || d.event === 'playProgress' || d.event === 'timeupdate' ||
      (d.event === 'infoDelivery' && d.info && d.info.playerState === 1);
    if (pk._k === 'y' && WM && WM.f === pk && !WM.ready && (d.event === 'onReady' || d.event === 'initialDelivery' || d.event === 'infoDelivery')) WM.ready = Date.now();   /* YouTube: loaded and waiting */
    if (!on) return;
    try { setTimeout(function () { wmSeen(pk); }, 60); } catch (x) {}
    try {
      var w = pk.contentWindow;
      w.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*');
      w.postMessage(JSON.stringify({ event: 'command', func: 'mute', args: [] }), '*');
      w.postMessage(JSON.stringify({ method: 'pause' }), '*');
      w.postMessage(JSON.stringify({ method: 'setMuted', value: true }), '*');
    } catch (x) {}
    pk.classList.add('pk-vo-park');
  }
  function onMsg(e) {
    if (fr && e.source !== fr.contentWindow) { parkedSaysPlaying(e); return; }
    if (!fr || e.source !== fr.contentWindow) return;
    var d = e.data;
    if (typeof d === 'string') {
      try {
        d = JSON.parse(d);
      } catch (x) {
        return;
      }
    }
    if (!d) return;
    /* Dec 12 (Zale: tapped Adi Oasis and X, got Viagra Boys): remember which video the frame says it holds, so a reused frame
       that ignored the switch is caught (YouTube: videoData.video_id or videoUrl; Vimeo: the loaded event's id) */
    try {
      var inf0 = d.event === 'infoDelivery' || d.event === 'initialDelivery' ? d.info : null;
      if (inf0 && inf0.videoData && inf0.videoData.video_id) fr._has = String(inf0.videoData.video_id);
      else if (inf0 && inf0.videoUrl) { var mv = String(inf0.videoUrl).match(/[?&]v=([A-Za-z0-9_-]{11})/); if (mv) fr._has = mv[1]; }
      if (d.event === 'loaded' && d.data && d.data.id) fr._has = String(d.data.id);
    } catch (x) {}
    if (d.event === 'infoDelivery' && d.info && typeof d.info.muted === 'boolean') rmu = d.info.muted;
    else if (d.method === 'getMuted' && typeof d.value === 'boolean') rmu = d.value;
    var had0 = false;
    try { had0 = sessionStorage.getItem('pkSnd') === '1'; } catch (x) {}
    if (rmu === true && !muted && Date.now() > mg && had0 && fr && fr.contentWindow && !fr._retry) {
      fr._retry = 1;   /* sound was on this visit: ask the window to unmute itself once before showing the button (Dec 14) */
      try {
        fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
        fr.contentWindow.postMessage(JSON.stringify({ method: 'setMuted', value: false }), '*');
      } catch (x) {}
      rmu = null;
      mg = Date.now() + 900;
    } else if (rmu === true && !muted && Date.now() > mg) {
      muted = true;
      sessMuted = true;
      soundOn = false;
      if (fr && fr._k) sndK[fr._k] = false;
      if (sndEl) sndEl.hidden = false;
    }
    if (
      !ready &&
      (d.event === 'initialDelivery' ||
        d.event === 'onReady' ||
        d.event === 'ready' ||
        (d.event === 'infoDelivery' && d.info && typeof d.info === 'object'))
    )
      ready = Date.now();
    /* Dec 5: YouTube's embed no longer sends onStateChange here, only infoDelivery, so the end of a clip was never seen and the run stopped. Advance on playerState 0, or when the clock reaches the end (or wraps back to the start from the end). Ignored for 2.5 s after a clip loads so stale messages from the old clip cannot skip one. */ var inf =
      d.event === 'infoDelivery' && d.info && typeof d.info === 'object' ? d.info : null;
    if (inf && fr && typeof inf.playerState === 'number') fr._st = inf.playerState;
    if (inf && String(e.origin).indexOf('youtube') >= 0) {
      if (inf.duration > 0) dur = inf.duration;
      if (typeof inf.currentTime === 'number' && Q.length < 2) lastT = inf.currentTime;
    }
    if (inf && Q.length > 1 && String(e.origin).indexOf('youtube') >= 0) {
      var tt = typeof inf.currentTime === 'number' ? inf.currentTime : null,
        done = false;
      if (Date.now() > guard && !ended) {
        if (inf.playerState === 0) done = true;
        else if (tt !== null && dur > 5 && (tt >= dur - 1.2 || (lastT > dur - 4 && tt < lastT - 3))) done = true;
      }
      if (tt !== null) lastT = tt;
      if (done) {
        ended = true;
        endNext();
        return;
      }
    }
    if (
      (d.event === 'onStateChange' && d.info === 1) ||
      d.event === 'play' ||
      (d.method === 'getPaused' && d.value === false) ||
      (d.event === 'infoDelivery' && d.info && d.info.playerState === 1) ||
      covClock(d)
    ) {
      var late = !started;
      started = true;
      er = 0;
      ldOff();
      covOff();
      if (late) { capOff(fr); setTimeout(function () { capOff(fr); }, 1500); if (PH.paused && !(PH.uz && Date.now() < PH.uz)) { PH.paused = false; phPPsync(); } setTimeout(gbSync, 0); }
      if (RS && Q[i] && Q[i].u === RS.u) { var rt = RS.t; RS = null; setTimeout(function () { seekTo(rt); }, 300); }
      /* Dec 18 (Zale 21:27-21:48, iPhone: the second tap was needed): a switch that iOS refused with sound was started muted; now that
         it is playing, its sound comes back without another tap */
      if (fr && fr._unmute) {
        var uf = fr;
        uf._unmute = false;
        try {
          if (uf._k === 'y') uf.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
          else uf.contentWindow.postMessage(JSON.stringify({ method: 'setMuted', value: false }), '*');
        } catch (x) {}
        setTimeout(function () { try { chkSnd(uf); } catch (x) {} }, 900);
      }
    }
    if (
      (d.event === 'onStateChange' && (d.info === 2 || (d.info === 0 && Q.length < 2))) ||
      d.event === 'pause' ||
      (d.event === 'ended' && Q.length < 2)
    ) {
      /* Dec 15 (video rules): YouTube's own controls and links stay visible while it is paused or ended (its embed terms); only our own
         Vimeo videos get the cover and our play ring back */
      if (Date.now() > guard && !(fr && fr._k === 'y')) {
        /* a host's own hiccup (pause and play again within a moment, as when the sound comes on) must not flash the photo back */
        if (Date.now() - (covEl && covEl._t0 || 0) < 6000) { var fp = fr; setTimeout(function () { if (fr === fp && PH.paused) covPause(); }, 450); }
        else covPause();
      }
      if (Date.now() > guard) ldOff();
      PH.paused = true;
      phPPsync();
    }
    var plNow = (d.event === 'onStateChange' && d.info === 1) || d.event === 'play' || (d.event === 'infoDelivery' && d.info && d.info.playerState === 1);
    if (plNow && PH.uz && Date.now() < PH.uz && fr && !dskMQ()) {
      try { var wz = fr.contentWindow; if (fr._k === 'y') wz.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*'); else wz.postMessage(JSON.stringify({ method: 'pause' }), '*'); } catch (x) {}
      PH.paused = true; phPPsync();
      return;
    }
    if ((d.event === 'onStateChange' && d.info === 1) || d.event === 'play') { PH.paused = false; yBack(); phPPsync(); }
    /* Dec 19 00:13 (Zale, iPhone: the video "wouldn't pause, resilient to pausing"): YouTube now reports its state only through
       infoDelivery, so the player still thought a playing video was paused and the pause button sent "play". Follow the real state. */
    if (d.event === 'infoDelivery' && d.info && (d.info.playerState === 1 || d.info.playerState === 2)) {
      var pz1 = d.info.playerState === 2;
      if (PH.paused !== pz1 && Date.now() > (PH.ppT || 0)) { PH.paused = pz1; phPPsync(); }
      if (!pz1) { if (box && box.classList.contains('pk-yz')) { yBack(); if (covEl) covEl.classList.remove('pz'); } }
      else if (fr && fr._k === 'y' && Date.now() > guard && box && !box.classList.contains('pk-yz') && !fr._yzT) { var fy = fr; fr._yzT = setTimeout(function () { fy._yzT = 0; if (fr === fy && fy._st === 2) yPause(); }, 450); }
    }
    if (d.event === 'playProgress' && PH.paused && Date.now() > (PH.ppT || 0)) { PH.paused = false; phPPsync(); }
    /* our scrubber follows Vimeo's clock */
    if ((d.event === 'timeupdate' || d.event === 'playProgress') && d.data && scrEl) {
      var dd = +d.data.duration || 0, ss = +d.data.seconds || 0;
      if (dd > 0) { scrEl._d = dd; if (!scrEl._drag) scrEl.style.setProperty('--p', String(Math.min(1, ss / dd))); }
    }
    if (d.event === 'ready' && String(e.origin).indexOf('vimeo') >= 0) {
      try {
        ['finish', 'play', 'pause', 'timeupdate'].forEach(function (v) {
          fr.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: v }), '*');
        });
      } catch (x) {}
    }
    if (Q.length < 2) return;
    if (d.event === 'onStateChange' && d.info === 0) endNext();
    else if (d.event === 'onError') {
      if (++er >= 4) {
        if (capEl) capEl.textContent = 'These clips would not load. Try again in a moment.';
        return;
      }
      step(1, 1);
    } else if (d.event === 'finish') endNext();
  }
  var RS = null, cdT = 0, cdN = 0;
  function seekTo(sec) {
    try {
      sec = Math.max(0, sec);
      if (nvEl && nvEl.isConnected && !nvEl.paused && nvEl.duration) { nvEl.currentTime = sec; return; }
      if (fr && fr.contentWindow) {
        if (fr._k === 'y') fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'seekTo', args: [sec, true] }), '*');
        else fr.contentWindow.postMessage(JSON.stringify({ method: 'setCurrentTime', value: sec }), '*');
      }
    } catch (x) {}
  }
  function nowT() { try { if (nvEl && nvEl.isConnected && nvEl.duration) return nvEl.currentTime; } catch (x) {} return lastT || 0; }
  /* save your place every few seconds (any series player) */
  setInterval(function () {
    try {
      if (!o || !o.isConnected || !shm || !shm.key || /^lu/.test(shm.key) || !started || PH.paused) return;
      var q = Q[i]; if (!q || !q.u) return;
      var t = nowT(), d0 = dur || (nvEl && nvEl.duration) || 0;
      var u = q.u;
      if (d0 && t > d0 - 15 && Q[i + 1]) { u = Q[i + 1].u; t = 0; }
      localStorage.setItem('pk-res-' + shm.key, JSON.stringify({ u: u, t: Math.round(t), at: Date.now() }));
    } catch (x) {}
  }, 4000);
  /* Zale Dec 22 00:49 and 11:40 (no stall, "a constant break in the songs"): the next video is kept warm. Once this one has played
     for a few seconds, a spare frame loads the next one silently and stops on its first picture; at the end, or on a tap, the two
     frames trade places, so the change takes the same short time every time. The frame just left stays as the previous one. At most
     one next and one previous are kept.
     iPhone and iPad keep one frame: there the sound belongs to the frame the visitor tapped, and a swapped-in frame would come up
     silent. ?warm=1 turns it on there for a test on a real phone; ?warm=0 turns it off. */
  var WM = null, BK = null, wmTry = '', wmF = null, wmI = -1, wmAt = 0;
  var wmFlag = (location.href.match(/[?&]warm=([01])/) || [])[1];
  function wmOK() {
    try { if (navigator.connection && navigator.connection.saveData) return false; } catch (x) {}
    return wmFlag ? wmFlag === '1' : !IOS;
  }
  function wmId(S) { return S && !S.sp && !S.nv ? String((S.y ? S.id : S.vid) || '') : ''; }
  function wmSay(f, a, v) {
    try {
      var y = f._k === 'y', w = f.contentWindow, m = y
        ? { event: 'command', func: { play: 'playVideo', pause: 'pauseVideo', mute: 'mute', unmute: 'unMute', seek: 'seekTo', vol: 'setVolume' }[a], args: a === 'seek' ? [v, true] : a === 'vol' ? [v] : [] }
        : a === 'seek' ? { method: 'setCurrentTime', value: v } : a === 'vol' ? { method: 'setVolume', value: v / 100 } : a === 'mute' || a === 'unmute' ? { method: 'setMuted', value: a === 'mute' } : { method: a };
      w.postMessage(JSON.stringify(m), '*');
    } catch (x) {}
  }
  function wmDrop(z) { if (z && z.f && z.f !== fr && engs[z.f._k] !== z.f) { try { z.f.remove(); } catch (x) {} } }
  function wmClear() { wmDrop(WM); wmDrop(BK); WM = BK = null; wmTry = ''; }
  /* the next band's photo is fetched ahead everywhere (it is what the visitor sees while the video starts) */
  var nxPic = '', nxIm = null;
  function nxNext() { var j = (i + 1) % Q.length, g0 = 0; while (Q[j] && Q[j].still && g0++ < Q.length) j = (j + 1) % Q.length; return j === i ? null : Q[j]; }
  function nxTick() {
    if (!o || !started || Q.length < 2 || o.classList.contains('pk-vo-idle')) return;
    var t = nxNext(); if (!t) return;
    var S = src(t.u), th = t.th || (S && S.y && S.id ? 'https://i.ytimg.com/vi/' + S.id + '/hqdefault.jpg' : '');
    if (th && th !== nxPic) { nxPic = th; nxIm = new Image(); nxIm.src = th; }
    /* iPhone: one frame per host holds the visitor's sound. When the next video lives on the other host, that waiting frame gets it now */
    if (IOS && S && !S.sp && !S.nv && fr && !PH.paused) {
      var kk = S.y ? 'y' : 'v', e2 = engs[kk], id = wmId(S);
      if (e2 && e2 !== fr && e2.isConnected && id && e2._cue !== id) {
        e2._cue = id; e2._cueT = Date.now();
        try { e2.contentWindow.postMessage(JSON.stringify(S.y ? { event: 'command', func: 'cueVideoById', args: [{ videoId: S.id, startSeconds: S.st || 0 }] } : { method: 'loadVideo', value: S.vh ? { id: +S.vid, h: S.vh } : +S.vid }), '*'); } catch (x) {}
      }
    }
  }
  setInterval(function () { try { nxTick(); } catch (x) {} }, 1500);
  function wmTick() {
    if (!o || !box || !fr || !started || PH.paused || document.hidden || Q.length < 2 || !wmOK() || castOn()) return;
    if (wmF !== fr || wmI !== i) { wmF = fr; wmI = i; wmAt = Date.now(); return; }
    if (Date.now() - wmAt < 5000) return;
    if (o.classList.contains('pk-vo-idle')) return;
    var j = (i + 1) % Q.length, g0 = 0;
    while (Q[j] && Q[j].still && g0++ < Q.length) j = (j + 1) % Q.length;
    var S = Q[j] && !Q[j].still ? src(Q[j].u) : null, id = wmId(S);
    if (!id || j === i || (WM && WM.id === id && WM.f.isConnected) || (BK && BK.id === id && BK.f.isConnected) || wmTry === i + '|' + id) return;
    wmTry = i + '|' + id;
    wmDrop(WM);
    var f = document.createElement('iframe');
    /* our own video runs silently to its first picture and stops. YouTube does not allow playing out of sight, so its player only
       loads and waits; it starts when it is on the screen */
    f.src = S.y ? S.s.replace('autoplay=1', 'autoplay=0') : S.s.replace('autoplay=1', 'autoplay=1&muted=1');
    f.title = 'Next video';
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f._k = S.y ? 'y' : 'v';
    f._has = f._y0 = id;
    f.classList.add('pk-vo-park');
    WM = { f: f, id: id, st: S.st || 0, ready: 0 };
    f.addEventListener('load', function () {
      [300, 1200, 2500].forEach(function (ms) {
        setTimeout(function () {
          try {
            var P = function (x) { f.contentWindow.postMessage(JSON.stringify(x), '*'); };
            if (f._k === 'y') { P({ event: 'listening', id: 1, channel: 'widget' }); P({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }); }
            else { ['finish', 'play', 'pause', 'timeupdate'].forEach(function (v) { P({ method: 'addEventListener', value: v }); }); P({ method: 'disableTextTrack' }); }
          } catch (x) {}
        }, ms);
      });
    });
    box.appendChild(f);
  }
  setInterval(function () { try { wmTick(); } catch (x) {} }, 1000);
  /* the spare has its first picture: parkedSaysPlaying has just paused it; put it back on its first second */
  function wmSeen(f) {
    if (!WM || WM.f !== f || WM.ready) return;
    WM.ready = Date.now();
    wmSay(f, 'seek', WM.st);
  }
  /* trade places; true when a warm frame took over */
  function wmSwap(S, t, mu) {
    var id = wmId(S), z = WM && WM.id === id && WM.ready ? WM : BK && BK.id === id ? BK : null;
    if (!z || !z.f.isConnected || z.f === fr || !wmOK() || (IOS && !sndK[S.y ? 'y' : 'v'] && !mu)) return false;
    var old = fr, f = z.f, had = i;
    if (z === WM) WM = null; else BK = null;
    if (old && old.tagName === 'IFRAME' && old._has && started) {
      park(old);
      wmSay(old, 'mute');
      wmSay(old, 'seek', 0);
      wmDrop(BK);
      BK = { f: old, id: String(old._has), st: 0, ready: 1 };
    } else if (old) park(old);
    fr = f;
    engs[f._k] = f;
    f.classList.remove('pk-vo-park');
    f.removeAttribute('aria-hidden');
    f.tabIndex = 0;
    f.title = 'Video player';
    f._want = f._has = id;
    f._retry = 0;
    box.classList.remove('pk-sp');
    clearTimeout(stT);
    started = false; ended = false; ready = Date.now(); dur = 0; lastT = 0; yBack();
    guard = Date.now() + 2500;
    rmu = null;
    mg = Date.now() + 2200;
    covShow(t.big || t.th || (S.y && S.id ? 'https://i.ytimg.com/vi/' + S.id + '/hqdefault.jpg' : ''));   /* the next band's photo, until its video moves (Zale 15:27) */
    muted = !!mu;
    if (sndEl) sndEl.hidden = !mu;
    /* the sound comes up over half a second, so the change is soft and never a click */
    if (!mu) {
      wmSay(f, 'vol', 0); wmSay(f, 'unmute');
      [120, 240, 360, 480, 700, 1500].forEach(function (ms, n) { setTimeout(function () { if (fr === f && !muted) { wmSay(f, 'vol', Math.min(100, 25 * (n + 1))); if (n > 3) wmSay(f, 'unmute'); } }, ms); });
      sndK[f._k] = true;
    }
    if (S.st) wmSay(f, 'seek', S.st);
    wmSay(f, 'play');
    PH.paused = false;
    try { phPPsync(); } catch (x) {}
    /* a spare that won't start is thrown away and the song loads the usual way */
    var wt0 = Date.now();
    stT = setTimeout(function late() {
      if (fr !== f || started) return;
      if (f._st === 3 && Date.now() - wt0 < 10000) { stT = setTimeout(late, 500); return; }   /* it has started loading: starting over would only take longer */
      wmClear();
      f._k0 = f._k; delete engs[f._k]; f._k = '';
      play(mu);
    }, 3000);
    chkSnd(f);
    fill(t);
    return true;
  }
  /* Dec 18 (Zale): at the end of an episode, "Next episode in 5" with Play now and Cancel, then it plays on */
  function endNext() {
    if (!o || !Q[i + 1] || Q.length < 2) return step(1, 1);
    /* Zale Dec 22 (newest word wins over the Dec 18 countdown): songs follow each other with one short, steady break, like a CD.
       The "Next episode in 5" card stays only for full sets, where the next one is another hour */
    /* Zale Dec 23 18:43 ("all the behavior the same no matter what's coming up"): full sets advance like songs, no "Next episode in 5" card */
    if (cdT) return; cdT = setTimeout(function () { cdT = 0; if (o) step(1, 1); }, 350); return;
    if (cdT) return;
    var nx = Q[i + 1], cd = box.querySelector('.pk-vo-cd');
    if (!cd) {
      cd = phEl('div', 'pk-vo-cd');
      cd.innerHTML = '<img alt=""><span class="t"><u>Next episode</u><b></b><i></i></span><button type="button" class="go">Play now</button><button type="button" class="no">Cancel</button>';
      cd.addEventListener('click', function (e) { e.stopPropagation(); });
      cd.querySelector('.go').onclick = function () { cdStop(); step(1, 1); };
      cd.querySelector('.no').onclick = function () { cdStop(); };
      box.appendChild(cd);
    }
    var im = cd.querySelector('img'); if (nx.th) { im.src = nx.th; im.hidden = false; } else im.hidden = true;
    cd.querySelector('b').textContent = nx.a || nx.c || '';
    cdN = 5;
    cd.querySelector('i').textContent = 'in ' + cdN;
    cd.classList.add('on');
    cdT = setInterval(function () {
      cdN--;
      if (cdN <= 0) { cdStop(); step(1, 1); return; }
      cd.querySelector('i').textContent = 'in ' + cdN;
    }, 1000);
  }
  function cdStop() { clearInterval(cdT); clearTimeout(cdT); cdT = 0; var cd = box && box.querySelector('.pk-vo-cd'); if (cd) cd.classList.remove('on'); }
  var HLS = {}, nvEl = null;
  var DIR = {};
  function nvApl() { try { return !!document.createElement('video').webkitShowPlaybackTargetPicker; } catch (x) { return false; } }
  try {
    fetch('lx/vimeo_direct.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
      DIR = j || {};
      try { var S2 = o && Q[i] ? src(Q[i].u) : null; if (S2 && S2.nv && (!fr || fr.tagName !== 'VIDEO') && !started) play(); } catch (x) {}
    }).catch(function () {});
  } catch (x) {}
  try {
    fetch('lx/hls.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
      HLS = j || {};
      /* the player can open before the list arrives: switch the clip that is playing now onto our own player if it has a link */
      try {
        var S1 = o && Q[i] ? src(Q[i].u) : null;
        if (S1 && S1.nv && (!fr || fr.tagName !== 'VIDEO')) play();
      } catch (x) {}
    }).catch(function () {});
  } catch (x) {}
  /* sideways on an iPhone: our own video goes into iPhone's own full screen (no Safari bars); upright again, it comes back */
  try {
    window.addEventListener('orientationchange', function () {
      setTimeout(function () {
        if (!o || !fr || fr.tagName !== 'VIDEO' || o.classList.contains('pk-vo-dock')) return;
        var land = window.innerWidth > window.innerHeight;
        try {
          if (land && !fr.webkitDisplayingFullscreen && fr.webkitEnterFullscreen) fr.webkitEnterFullscreen();
          else if (!land && fr.webkitDisplayingFullscreen && fr.webkitExitFullscreen) fr.webkitExitFullscreen();
        } catch (x) {}
      }, 250);
    });
  } catch (x) {}
  function nvOK() {
    try { return !!document.createElement('video').canPlayType('application/vnd.apple.mpegurl'); } catch (x) { return false; }
  }
  /* our own video element: ONE for the whole visit, so the sound the visitor turned on stays on from song to song */
  /* Dec 15 (Zale "Yes, one shelf for all", design_studio-247): an act with no video opens the same player and the same pull-down shelf.
     Its photo stands in the window with no play ring (no photo: charcoal with the year glow); whatever was playing stops. */
  function stillPlay(t) {
    Object.keys(engs).forEach(function (q) { park(engs[q]); });
    if (fr) park(fr);
    clearTimeout(stT);
    clearTimeout(covT);
    if (covEl) covEl._lift = 0;
    started = false;
    ended = true;
    ldOff();   /* nothing is loading: an act with no film showed the circling ring for 15 seconds */
    if (box) box.classList.add('pk-vo-still');
    if (covEl) {
      var ci0 = covEl.querySelector('.cvi'); if (ci0) ci0.remove();
      covEl.style.backgroundImage = t.th ? 'url("' + String(t.big || t.th).replace(/"/g, '%22') + '")' : '';
      covEl.style.backgroundPosition = t.po || '';
      covEl.classList.toggle('none', !t.th);
      covEl.classList.remove('pz', 'off');
      covEl.classList.add('on');
    }
    if (sndEl) sndEl.hidden = true;
    PH.paused = true;
    fill(t);
  }
  /* Dec 24 (Zale 02:03: "that first Home click is the thing that turns on the sound and then you have to maintain it"): an iPhone lets a
     video element play with sound only after a tap has started it once. So the FIRST tap anywhere on the site starts our one video
     element on a silent half-second clip. From then on a film that follows a Vimeo or YouTube film with no tap (Khruangbin after
     Nathaniel) may start, with sound. YouTube's and Vimeo's own windows cannot be given leave this way; they keep Tap for sound. */
  var NVTINY = 'data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAWObW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAAZAAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAld0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAAZAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAGQAAAAAAABAAAAAAHPbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAEABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABem1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAATpzdGJsAAAAtnN0c2QAAAAAAAAAAQAAAKZhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAALGF2Y0MBQsAK/+EAFWdCwAraewEQAAADABAAAAMAoPEiagEABGjOPIAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAAz9AAAM/QAAAAYc3R0cwAAAAAAAAABAAAAAgAACAAAAAAUc3RzcwAAAAAAAAABAAAAAQAAABxzdHNjAAAAAAAAAAEAAAABAAAAAQAAAAEAAAAcc3RzegAAAAAAAAAAAAAAAgAAApAAAAAJAAAAGHN0Y28AAAAAAAAAAgAABdMAAAhrAAACYXRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAIAAAAAAAABkAAAAAAAAAAAAAAAAQEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAACRlZHRzAAAAHGVsc3QAAAAAAAAAAQAAAZAAAAQAAAEAAAAAAdltZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAAB9AAAAQgFXEAAAAAAAtaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAFNvdW5kSGFuZGxlcgAAAAGEbWluZgAAABBzbWhkAAAAAAAAAAAAAAAkZGluZgAAABxkcmVmAAAAAAAAAAEAAAAMdXJsIAAAAAEAAAFIc3RibAAAAH5zdHNkAAAAAAAAAAEAAABubXA0YQAAAAAAAAABAAAAAAAAAAAAAQAQAAAAAB9AAAAAAAA2ZXNkcwAAAAADgICAJQACAASAgIAXQBUAAAAAAB9AAAACMAWAgIAFFYhW5QAGgICAAQIAAAAUYnRydAAAAAAAAB9AAAACMAAAACBzdHRzAAAAAAAAAAIAAAAEAAAEAAAAAAEAAACAAAAAKHN0c2MAAAAAAAAAAgAAAAEAAAABAAAAAQAAAAIAAAACAAAAAQAAAChzdHN6AAAAAAAAAAAAAAAFAAAAFQAAAAQAAAAEAAAABAAAAAQAAAAcc3RjbwAAAAAAAAADAAAFvgAACGMAAAh0AAAAGnNncGQBAAAAcm9sbAAAAAIAAAAB//8AAAAcc2JncAAAAAByb2xsAAAAAQAAAAUAAAABAAAAYnVkdGEAAABabWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAtaWxzdAAAACWpdG9vAAAAHWRhdGEAAAABAAAAAExhdmY2MC4xNi4xMDAAAAAIZnJlZQAAAsZtZGF03gIATGF2YzYwLjMxLjEwMgACMEAOAAACegYF//923EXpvebZSLeWLNgg2SPu73gyNjQgLSBjb3JlIDE2NCByMzEwOCAzMWUxOWY5IC0gSC4yNjQvTVBFRy00IEFWQyBjb2RlYyAtIENvcHlsZWZ0IDIwMDMtMjAyMyAtIGh0dHA6Ly93d3cudmlkZW9sYW4ub3JnL3gyNjQuaHRtbCAtIG9wdGlvbnM6IGNhYmFjPTAgcmVmPTEgZGVibG9jaz0xOjA6MCBhbmFseXNlPTB4MToweDEgbWU9aGV4IHN1Ym1lPTIgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MCBtZV9yYW5nZT0xNiBjaHJvbWFfbWU9MSB0cmVsbGlzPTAgOHg4ZGN0PTAgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9MCB0aHJlYWRzPTEgbG9va2FoZWFkX3RocmVhZHM9MSBzbGljZWRfdGhyZWFkcz0wIG5yPTAgZGVjaW1hdGU9MSBpbnRlcmxhY2VkPTAgYmx1cmF5X2NvbXBhdD0wIHN0aXRjaGFibGU9MSBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MCB3ZWlnaHRwPTAga2V5aW50PTI1MCBrZXlpbnRfbWluPTUgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD0xMCByYz1jcmYgbWJ0cmVlPTEgY3JmPTIzLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAAOZYiEBP///w9FAAEmv4ABGCAHARggBwAAAAVBmiAS9QEYIAcBGCAH';
  function nvMake() {
    if (!nvEl) {
      nvEl = document.createElement('video');
      nvEl.className = 'pk-vo-nv';
      nvEl.setAttribute('playsinline', '');
      nvEl.setAttribute('webkit-playsinline', '');
      nvEl.setAttribute('x-webkit-airplay', 'allow');
      nvEl.controls = true;
      nvEl.preload = 'auto';
      nvEl._k = 'nv';
      nvEl.addEventListener('playing', function () { if (fr !== nvEl || nvEl._prime) return; started = true; er = 0; PH.paused = false; ldOff(); });
      nvEl.addEventListener('ended', function () { if (fr !== nvEl || nvEl._prime) return; if (Q.length > 1) endNext(); });
      /* Dec 23: our own player follows the same pause rule as the rest: the bar's button flips, and our photo and ring come up */
      nvEl.addEventListener('pause', function () { if (fr !== nvEl || nvEl.ended || nvEl.seeking) return;
        /* Dec 24 (Zale 01:51, iPhone: Khruangbin after Nathaniel sat on its photo): a pause inside the first moments of a start nobody
           tapped is the phone refusing sound, not the visitor. Start again muted, once; the Tap for sound button shows. */
        if (Date.now() < guard && !nvEl._again && nvEl.paused && Date.now() - (PH._up || 0) > 900) { nvEl._again = 1; nvEl.muted = true; muted = true; sessMuted = true; if (sndEl) sndEl.hidden = false; try { var p9 = nvEl.play(); if (p9 && p9.catch) p9.catch(function () {}); } catch (x) {} return; }
        PH.paused = true; try { phPPsync(); } catch (x) {} try { gbSync(); } catch (x) {} if (Date.now() > guard) setTimeout(function () { if (fr === nvEl && nvEl.paused && !nvEl.ended && !nvEl.seeking) covPause(); }, 450); });
      nvEl.addEventListener('play', function () { if (fr !== nvEl) return; PH.paused = false; try { phPPsync(); } catch (x) {} try { gbSync(); } catch (x) {} if (covEl) covEl.classList.remove('on', 'pz'); });
      nvEl.addEventListener('error', function () { if (fr !== nvEl || nvEl._prime) return; if (++er < 4 && Q.length > 1) step(1, 1); });
      nvEl.addEventListener('volumechange', function () {
        if (!nvEl.muted && muted) { muted = false; sessMuted = false; soundOn = true; sndK.nv = true; if (sndEl) sndEl.hidden = true; }
      });
    }
  }
  function nvPrime() {
    if (!IOS || nvEl) return;
    try {
      nvMake(); nvEl._prime = 1;
      nvEl.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
      document.body.appendChild(nvEl);
      nvEl.muted = false; nvEl.src = NVTINY;
      var pp0 = nvEl.play();
      var off0 = function () { if (!nvEl._prime) return; try { nvEl.pause(); } catch (x) {} try { if (nvEl.parentNode === document.body) nvEl.remove(); } catch (x) {} };
      if (pp0 && pp0.then) pp0.then(function () { if (nvEl._prime) sndK.nv = true; off0(); }).catch(off0);
      setTimeout(off0, 1500);
    } catch (x) {}
  }
  try { window.addEventListener('click', function f1() { window.removeEventListener('click', f1, true); nvPrime(); }, true); } catch (x) {}
  function playNv(S, t, mu) {
    Object.keys(engs).forEach(function (q) { if (q !== 'nv') park(engs[q]); });
    box.querySelectorAll('iframe').forEach(function (n) { if (!n._k) n.remove(); });
    box.classList.remove('pk-sp');
    clearTimeout(stT);
    nvMake();
    /* ONE element for the whole visit: the first tap on the site gave it leave to play with sound (nvPrime), so it is moved into the
       player, never made again */
    nvEl._prime = 0;
    if (nvEl.parentNode !== box) { nvEl.removeAttribute('style'); box.insertBefore(nvEl, box.firstChild); }
    engs.nv = nvEl;
    nvEl.classList.remove('pk-vo-park');
    fr = nvEl;
    started = false; ended = false; dur = 0; lastT = 0; yBack();
    guard = Date.now() + 2500; nvEl._again = 0;
    if (nvEl.getAttribute('src') !== S.s) {
      nvEl.src = S.s;
      if (S.st) nvEl.addEventListener('loadedmetadata', function f0() { nvEl.removeEventListener('loadedmetadata', f0); try { nvEl.currentTime = S.st; } catch (x) {} });
    }
    try { nvEl.poster = t.big || t.th || ''; } catch (x) {}
    var wantSnd = !mu && (soundOn || sndK.nv || !IOS);
    nvEl.muted = !wantSnd;
    muted = !wantSnd;
    if (sndEl) sndEl.hidden = wantSnd;
    var pr = nvEl.play();
    if (pr && pr.catch) pr.catch(function () {
      nvEl.muted = true; muted = true; sessMuted = true;
      if (sndEl) sndEl.hidden = false;
      try { var p2 = nvEl.play(); if (p2 && p2.catch) p2.catch(function () {}); } catch (x) {}
    });
    try {
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: t.s || t.a || '', artist: (t.a || '') + ' at Pickathon', album: (shm && shm.show) || 'Pickathon', artwork: t.th ? [{ src: t.th, sizes: '512x512' }] : [] });
        navigator.mediaSession.setActionHandler('nexttrack', function () { step(1); });
        navigator.mediaSession.setActionHandler('previoustrack', function () { step(-1); });
      }
    } catch (x) {}
    fill(t);
  }
  function key(e) {
    if (!o) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (Q.length > 1 && e.key === 'ArrowRight') {
      e.stopPropagation();
      step(1);
    } else if (Q.length > 1 && e.key === 'ArrowLeft') {
      e.stopPropagation();
      step(-1);
    }
  }
  function step(d, auto) {
    if (!o || !Q.length) return;
    if (d < 0 && i === 0) return;
    /* Dec 10 (Zale: play goes year by year): the last video of an artist's year moves on to their next Pickathon */
    if (d > 0 && i === Q.length - 1 && shm && typeof shm.after === 'function') {
      var nx = null;
      try {
        nx = shm.after();
      } catch (e) {}
      if (nx && nx.list && nx.list.length) {
        show(nx.list, nx.label || '', true, nx.yr, nx.ctx);
        return;
      }
    }
    i = (i + d + Q.length) % Q.length;
    /* Dec 24 (Zale 12:35): while a TV or speaker is connected, playing on by itself passes films that cannot go to it (YouTube, or the other player) */
    if (auto && d > 0) { try { var ck9 = castKind(); if (ck9) { for (var g9 = 0; g9 < Q.length; g9++) { if (castFits(src(Q[i].u), ck9)) break; i = (i + 1) % Q.length; } } } catch (x) {} }
    /* Dec 15 (design_studio-247): an act with nothing to play sits in the list as a still; playing on by itself passes it */
    /* the page is down and the next one is a YouTube video: it waits in the bar, paused, in its own place in the run (Zale 14:25: no
       skipping ahead). YouTube only lets its videos play in view, so Play brings its page up */
    if (s1On() && o.classList.contains('pk-vo-dock')) {
      var S9 = Q[i] && src(Q[i].u);
      if (S9 && S9.y) {
        cdStop(); clearTimeout(cdT); cdT = 0;
        if (fr) { try { var w9 = fr.contentWindow; if (fr._k === 'y') w9.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*'); else w9.postMessage(JSON.stringify({ method: 'pause' }), '*'); } catch (x) {} }
        PH.paused = true; PH.uz = Date.now() + 3000; GB.loaded = -1; GB.ri = -1; gbPaint(); phPPsync(); gbIcons(false);
        return;
      }
    }
    if (S1 && dskMQ() && sdDwn() && sdYT(i)) { sdWait(); return; }   /* the same on a computer */
    if (auto) { var g0 = 0; while (Q[i] && Q[i].still && g0++ < Q.length) i = (i + 1) % Q.length; if (Q[i] && Q[i].still) return; }
    play();
  }
  function sndOK() {
    var S0 = Q[i] ? src(Q[i].u) : null,
      k0 = S0 && !S0.sp ? (S0.y ? 'y' : 'v') : '';
    return !!(k0 && sndK[k0] && engs[k0] && engs[k0].isConnected);
  }
  function play(mu) {
    PH.uz = 0;
    if (o && o.classList.contains('pk-vo-pg')) setTimeout(pgTitle, 0);
    if (o && o.classList.contains('pk-vo-cue')) phUncue();
    try { ldOn(); cdStop(); } catch (x) {}
    if (castOn()) {
      castGo();
      return;
    }
    /* Dec 7 (Zale, iPhone): Safari never lets sound start inside the video host's frame from our tap, so on iPhone and iPad start muted AT ONCE with one clear Tap for sound, instead of waiting 4 s and restarting */ if (
      IOS &&
      !sndOK()
    )
      mu = true;
    if (mu) sessMuted = true;
    else if (sessMuted && !(IOS && sndOK()))
      mu = true; /* once this browser has blocked sound, later songs start muted at once instead of waiting 4 s each time (review r1 B1) */
    var t = Q[i],
      S = src(t.u);
    if (t && t.still) {
      stillPlay(t);
      return;
    }
    if (box) box.classList.remove('pk-vo-still');
    if (!S) {
      if (Q.length > 1) step(1);
      return;
    }
    if (box) {
      box.classList.toggle('pk-vo-yt', !!S.y && !S.nv);
      box.classList.toggle('pk-vo-vm', !S.y && !S.sp && !S.nv);
      if (scrEl) scrEl.style.setProperty('--p', '0');
    }
    if (S.nv) {
      if (covEl) covEl.classList.remove('on', 'pz');
      playNv(S, t, mu);
      return;
    }
    if (nvEl) park(nvEl);
    if (wmSwap(S, t, !!mu)) return;
    /* Spotify has no playing signal to wait for, so it never gets the cover */
    if (S.sp) { if (covEl) covEl.classList.remove('on', 'pz'); } else covShow(t.big || t.th || (S.y && S.id ? 'https://i.ytimg.com/vi/' + S.id + '/hqdefault.jpg' : ''));
    /* one player for the whole run (Zale, Nov 15): the next song loads into the player that is already playing, so it keeps its sound and starts by itself */ var kk =
        S.sp ? '' : S.y ? 'y' : 'v',
      eg = kk ? engs[kk] : null;
    if ((!mu || muted) && eg && eg.isConnected && eg._k === kk && ((S.y && S.id) || (!S.y && S.vid))) {
      if (fr && fr !== eg) park(fr);
      eg.classList.remove('pk-vo-park');
      fr = eg;
      fr._retry = 0;
      box.classList.remove('pk-sp');
      clearTimeout(stT);
      started = false;
      ended = false;
      dur = 0;
      lastT = 0;
      guard = Date.now() + 2500;
      var w0 = fr.contentWindow,
        cur = fr;
      try {
        var cued = cur._cue === String(S.y ? S.id : S.vid) && Date.now() - (cur._cueT || 0) > 1500;
        cur._cue = '';
        if (cued) cur._has = String(S.y ? S.id : S.vid);
        /* the last band stops first, so it can never keep playing under the new one */
        if (S.y && cur._has && cur._has !== String(S.id)) w0.postMessage(JSON.stringify({ event: 'command', func: 'stopVideo', args: [] }), '*');
        if (S.y && cued) {
          w0.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
          if (!muted) w0.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
        } else if (S.y) {
          w0.postMessage(
            JSON.stringify({
              event: 'command',
              func: 'loadVideoById',
              args: [{ videoId: S.id, startSeconds: S.st || 0 }],
            }),
            '*'
          );
          if (!muted) {
            w0.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
          }
        } else {
          if (cued) w0.postMessage(JSON.stringify({ method: 'play' }), '*');
          else w0.postMessage(JSON.stringify({ method: 'loadVideo', value: S.vh ? { id: +S.vid, h: S.vh } : +S.vid }), '*');
          if (!muted) w0.postMessage(JSON.stringify({ method: 'setMuted', value: false }), '*');   /* a stray-muted engine gets its sound back */
          [700, 1500, 2600].forEach(function (ms) {
            setTimeout(function () {
              if (fr !== cur) return;
              if (cur._has && want && cur._has !== want) return;   /* never press play while the frame still holds the last band (Zale Dec 22 00:17) */
              try {
                cur.contentWindow.postMessage(JSON.stringify({ method: 'play' }), '*');
                if (S.st) cur.contentWindow.postMessage(JSON.stringify({ method: 'setCurrentTime', value: S.st }), '*');
                cur.contentWindow.postMessage(JSON.stringify({ method: 'disableTextTrack' }), '*');
              } catch (x) {}
            }, ms);
          });
        }
      } catch (x) {}
      var want = String(S.y ? S.id : S.vid);
      cur._want = want;
      /* Dec 15 (Zale: "See all videos" flickered and asked Tap for sound again although sound was on): a fresh frame loses the sound
         permission on iPhone and iPad and redraws the picture. There, a slow switch first gets the load command again; a fresh frame is
         the last resort (12 s). Elsewhere the old timings stay. */
      var resend = function () {
        try {
          if (S.y) cur.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'loadVideoById', args: [{ videoId: S.id, startSeconds: S.st || 0 }] }), '*');
          else cur.contentWindow.postMessage(JSON.stringify({ method: 'loadVideo', value: S.vh ? { id: +S.vid, h: S.vh } : +S.vid }), '*');
        } catch (x) {}
      };
      if (cued) setTimeout(function () { if (fr === cur && !started && cur._want === want) resend(); }, 3200);   /* loaded ahead but didn't start: load it the usual way */
      stT = setTimeout(function () {
        if (fr === cur && !started) {
          cur._k = '';
          play();
        }
      }, IOS ? 12000 : 6500);
      /* the reused frame still reports the old video after the switch: build a fresh one with the new video (iPhone: ask again first) */
      /* Zale Dec 20 20:17 (iPhone): Next showed the next band but the old frame kept the last band (Shakey Graves) and its photo never
         cleared. The right video beats a kept sound permission: on iPhone, a frame that still reports the old video after 1.2 s is
         rebuilt with the new one (one resend first at 0.6 s) */
      /* Dec 21 16:01 (Zale: Sierra Hull asked to unmute again): on iPhone the sound lives inside the frame, so a frame the visitor already
         turned sound on in is never thrown away for being slow. It gets the load command again, and is rebuilt only if it still shows
         the old video after 7 s */
      var keepSnd = IOS && cur._k && sndK[cur._k] === true;
      (keepSnd ? [600, 1500, 3000, 7000] : IOS ? [600, 1200, 4200] : [2600, 4200, 7000]).forEach(function (ms, n) {
        setTimeout(function () {
          if (fr !== cur || cur._want !== want || !cur._has || cur._has === want) return;
          if (keepSnd && n < 3) return resend();
          if (IOS && !keepSnd && n < 1) return resend();
          if (!IOS && n > 1) return;
          cur._k = '';
          cur._has = '';
          play();
        }, ms);
      });
      /* Dec 18 (Zale: the tap that opened the player is the consent; the next tap must play at once): iPhone and iPad won't start a
         reused frame with sound from our message, so if it hasn't started in 1.2 s it starts muted (always allowed) and gets its
         sound back as soon as it plays */
      if (IOS) setTimeout(function () {
        if (fr !== cur || started || cur._want !== want) return;
        /* Zale Dec 22 00:17 (Andy Shauf kept playing after a swipe): "play" on a frame that still holds the last band starts the last
           band again. Only press play once the frame reports the new video; until then stop the old one and send the load again */
        if (cur._has && cur._has !== want) {
          try { if (S.y) cur.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'stopVideo', args: [] }), '*'); else cur.contentWindow.postMessage(JSON.stringify({ method: 'pause' }), '*'); } catch (x) {}
          resend();
          return;
        }
        try {
          if (S.y) {
            cur.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'mute', args: [] }), '*');
            cur.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
          } else {
            cur.contentWindow.postMessage(JSON.stringify({ method: 'setMuted', value: true }), '*');
            cur.contentWindow.postMessage(JSON.stringify({ method: 'play' }), '*');
          }
          cur._unmute = !muted;
        } catch (x) {}
      }, 1200);
      mg = Date.now() + 1800;
      chkSnd(cur);
      fill(t);
      return;
    }
    /* Dec 16 20:00 (Zale: "I hear another video behind it if I've gone through several unplayed"): a frame that never started may not
       hear the pause (YouTube drops commands before it is ready) and starts later behind the new video, so it is removed, not parked */
    Object.keys(engs).forEach(function (q) {
      if (q === kk || S.sp || (engs[q] === fr && !started && !(IOS && sndK[q] === true))) {   /* Dec 21 16:01: a frame with sound turned on is parked, not removed */
        engs[q].remove();
        delete engs[q];
      } else park(engs[q]);
    });
    box.querySelectorAll('iframe').forEach(function (n) {
      if (!n._k || n._k === kk) n.remove();
    });
    clearTimeout(stT);
    started = false;
    ready = 0;
    ended = false;
    dur = 0;
    lastT = 0;
    guard = Date.now() + 2500;
    muted = !!mu;
    rmu = null;
    mg = Date.now() + 1800;
    if (sndEl) sndEl.hidden = !mu;
    try {
      var pid = S.y && S.id ? S.id : '';
      /* Dec 15 (flicker): the episode's own picture (set by phSync) stays; the host's still is only a fallback */
      if (!(t && t.th && box.style.backgroundImage)) box.style.backgroundImage = pid ? 'url(https://i.ytimg.com/vi/' + pid + '/hqdefault.jpg)' : '';
      box.style.backgroundSize = 'cover';
      box.style.backgroundPosition = 'center';
    } catch (x) {}
    fr = document.createElement('iframe');
    fr.src =
      mu && !S.sp
        ? S.y
          ? S.s.replace('autoplay=1', 'autoplay=1&mute=1')
          : S.s.replace('autoplay=1', 'autoplay=1&muted=1')
        : S.s;
    fr.title = S.sp ? 'Spotify player' : 'Video player';
    box.classList.toggle('pk-sp', !!S.sp);
    fr.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    fr.setAttribute('allowfullscreen', '');
    fr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    fr._k = kk;
    if (kk) engs[kk] = fr;
    box.insertBefore(fr, box.firstChild);
    if (kk) chkSnd(fr);
    var f = fr;
    f.addEventListener('load', function () {
      var go = function () {
        try {
          if (S.y) {
            var P = function (x) {
              f.contentWindow.postMessage(JSON.stringify(x), '*');
            };
            P({ event: 'listening', id: 1, channel: 'widget' });
            P({ event: 'command', func: 'addEventListener', args: ['onStateChange'] });
            P({ event: 'command', func: 'loadModule', args: ['captions'] });
            P({ event: 'command', func: 'setOption', args: ['captions', 'track', {}] });
          } else {
            f.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'finish' }), '*');
            f.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'play' }), '*');
            f.contentWindow.postMessage(JSON.stringify({ method: 'disableTextTrack' }), '*');
          }
        } catch (x) {}
      };
      [300, 1200, 2500, 4500].forEach(function (ms) {
        setTimeout(go, ms);
      });
    });
    if (!S.sp && !mu) {
      var me = f,
        t0 = Date.now();
      var chk = function () {
        if (fr !== me || started) return;
        /* Dec 7: a slow load is not a sound block. Only when the host's player has said it is ready and still isn't playing 1.5 s later do we restart muted; while it is still loading we keep waiting (up to 20 s). */ if (
          ready &&
          Date.now() - ready > 1500
        ) {
          try {
            me.contentWindow.postMessage(JSON.stringify({ method: 'getPaused' }), '*');
          } catch (x) {}
          stT = setTimeout(function () {
            if (fr === me && !started) play(true);
          }, 700);
          return;
        }
        if (Date.now() - t0 < 20000) stT = setTimeout(chk, 500);
      };
      stT = setTimeout(chk, 1500);
    }
    fill(t);
  }
  /* Dec 8 (Zale): the page used to ASSUME sound was on after one tap, so a new player (another host, or Safari starting a frame muted) played silently with no button, or asked again and again. Now the host's own report decides: ask it, and if it says muted, the Tap for sound button comes back and the next songs start muted at once instead of pretending. */
  function chkSnd(cur) {
    [1400, 3600].forEach(function (ms) {
      setTimeout(function () {
        if (!o || fr !== cur || muted) return;
        try {
          if (cur._k === 'v') cur.contentWindow.postMessage(JSON.stringify({ method: 'getMuted' }), '*');
        } catch (x) {}
        setTimeout(function () {
          if (!o || fr !== cur || muted) return;
          if (rmu === true) {
            /* Dec 14 07:50 (Zale: Tap for sound comes back on every new list): when the visitor already turned sound on this visit,
               first ask the window to unmute itself; the button comes back only if it is still muted a moment later */
            var had = false;
            try { had = sessionStorage.getItem('pkSnd') === '1'; } catch (x) {}
            if (had && !cur._retry) {
              cur._retry = 1;
              try {
                var w = cur.contentWindow;
                w.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
                w.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [100] }), '*');
                w.postMessage(JSON.stringify({ method: 'setMuted', value: false }), '*');
                w.postMessage(JSON.stringify({ method: 'setVolume', value: 1 }), '*');
              } catch (x) {}
              rmu = null;
              mg = Date.now() + 900;
              chkSnd(cur);
              return;
            }
            muted = true;
            sessMuted = true;
            soundOn = false;
            if (sndEl) sndEl.hidden = false;
          }
        }, 500);
      }, ms);
    });
  }
  function muteAll() {
    var all = [fr]; Object.keys(engs).forEach(function (k) { all.push(engs[k]); });
    try { if (o) [].forEach.call(o.querySelectorAll('iframe,video'), function (f) { if (all.indexOf(f) < 0) all.push(f); }); } catch (x) {}
    all.forEach(function (e2) {
      if (!e2 || !e2.isConnected) return;
      if (e2.tagName === 'VIDEO') { e2.muted = true; return; }
      try { var w = e2.contentWindow; w.postMessage(JSON.stringify({ event: 'command', func: 'mute', args: [] }), '*'); w.postMessage(JSON.stringify({ method: 'setMuted', value: true }), '*'); } catch (x) {}
    });
    muted = true; sessMuted = true; soundOn = false; sndK = {};
    if (sndEl) sndEl.hidden = false;
  }
  function unmute() {
    if (!fr) return;
    if (fr.tagName === 'VIDEO') {
      fr.muted = false;
      try { fr.volume = 1; var p3 = fr.play(); if (p3 && p3.catch) p3.catch(function () {}); } catch (x) {}
    }
    try {
      var w = fr.contentWindow;
      w.postMessage(JSON.stringify({ method: 'setMuted', value: false }), '*');
      w.postMessage(JSON.stringify({ method: 'setVolume', value: 1 }), '*');
      w.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
      w.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [100] }), '*');
      w.postMessage(JSON.stringify({ method: 'play' }), '*');
      w.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
    } catch (x) {}
    muted = false;
    sessMuted = false;
    soundOn = true;
    if (fr && fr._k) sndK[fr._k] = true;
    /* Dec 20 (Zale phone test, Farm and Watch): a video that was still loading drops the sound message, so it asked Tap for sound
       again. Say it again while it gets ready; the host keeps the first one that lands */
    var cu = fr;
    [600, 1500, 3000].forEach(function (ms) {
      setTimeout(function () {
        if (fr !== cu || muted || !cu || !cu.contentWindow) return;
        try {
          var w2 = cu.contentWindow;
          w2.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
          w2.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [100] }), '*');
          w2.postMessage(JSON.stringify({ method: 'setMuted', value: false }), '*');
          w2.postMessage(JSON.stringify({ method: 'setVolume', value: 1 }), '*');
        } catch (x) {}
      }, ms);
    });
    /* Dec 13 20:20 (Zale: tapping for sound on every new playlist is friction): one tap turns sound on for the whole visit. The same tap
       also unmutes every other video engine the page holds (YouTube and Vimeo each have their own), so moving from a Watch season to the
       lineup promos, or back, keeps the sound. An engine first made after the tap still starts with sound where the browser allows it;
       if it refuses, the button comes back once for that engine. */
    Object.keys(engs).forEach(function (k) {
      var e2 = engs[k];
      if (!e2 || e2 === fr || !e2.isConnected) return;
      try {
        var w2 = e2.contentWindow;
        w2.postMessage(JSON.stringify({ method: 'setMuted', value: false }), '*');
        w2.postMessage(JSON.stringify({ method: 'setVolume', value: 1 }), '*');
        w2.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
        w2.postMessage(JSON.stringify({ event: 'command', func: 'setVolume', args: [100] }), '*');
        sndK[k] = true;
      } catch (x) {}
    });
    try { sessionStorage.setItem('pkSnd', '1'); } catch (x) {}
    rmu = null;
    mg = Date.now() + 1800;
    if (sndEl) sndEl.hidden = true;
    chkSnd(fr);
  }
  /* a single video keeps going: the next songs are other single-song clips, same year first (Zale, Nov 11: never stop after one) */
  function more(t) {
    var V = window.__pkVids || [],
      u = String(t.u || ''),
      vm = (u.match(/vimeo\.com\/(?:video\/)?(\d+)/) || [])[1],
      yt = (u.match(/[?&]v=([\w-]{11})/) || u.match(/youtu\.be\/([\w-]{11})/) || [])[1],
      y0 = null;
    V.some(function (v) {
      if ((vm && v.vm === vm) || (yt && v.id === yt)) {
        y0 = v.y;
        return true;
      }
      return false;
    });
    var ok = V.filter(function (v) {
        return v.f !== 1 && !v.cad && +v.y < 2026 && !((vm && v.vm === vm) || (yt && v.id === yt));
      }),
      sh = function (a) {
        for (var k = a.length - 1; k > 0; k--) {
          var j = Math.floor(Math.random() * (k + 1)),
            z = a[k];
          a[k] = a[j];
          a[j] = z;
        }
        return a;
      };
    var a = sh(
        ok.filter(function (v) {
          return y0 && v.y === y0;
        })
      ),
      b = sh(
        ok.filter(function (v) {
          return !(y0 && v.y === y0);
        })
      );
    return a
      .concat(b)
      .slice(0, 30)
      .map(function (v) {
        return {
          u: v.vm ? 'https://vimeo.com/' + v.vm + (v.vh ? '/' + v.vh : '') : 'https://www.youtube.com/watch?v=' + v.id,
        };
      });
  }
  function nzd(x) {
    return String(x || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }
  function clLoad() {
    if (CLS || clP) return;
    clP = 1;
    try {
      fetch('lx/classes.json')
        .then(function (r) {
          return r.json();
        })
        .then(function (j) {
          CLS = j;
          try {
            if (o && Q[i]) fill(Q[i]);
          } catch (e) {}
        })
        .catch(function () {
          clP = 0;
        });
    } catch (e) {
      clP = 0;
    }
  }
  function blLoad() {
    if (BL || blP) return;
    blP = 1;
    clLoad();
    try {
      fetch('lx/blurbs.json')
        .then(function (r) {
          return r.json();
        })
        .then(function (j) {
          BL = j;
          try {
            if (o && Q[i]) fill(Q[i]);
          } catch (e) {}
        })
        .catch(function () {
          blP = 0;
        });
    } catch (e) {
      blP = 0;
    }
  }
  function fill(t) {
    var M = meta(t);
    if (blEl) blEl.textContent = (BL && M.a && M.y && BL[nzd(M.a) + '|' + M.y]) || '';
    capEl.textContent = !M.a && t.c ? String(t.c) : '';
    nameEl.textContent = M.a || '';
    songEl.textContent = M.song || '';
    clsEl.textContent = M.k || '';
    kickEl.textContent = '';
    var lg = M.y && window.__pkYL && window.__pkYL[M.y];
    try {
      var vk = nz(String(M.vn || '').replace(/\s*(stage|sessions?|barn)\s*$/i, '')),
        NB = {
          slab: 'slab',
          pumphouse: 'pumphouse',
          woods: 'woods',
          paddock: 'paddock',
          galaxy: 'galaxy',
          grove: 'grove',
          windmill: 'windmill',
          lucky: 'lucky',
          cherryhill: 'cherry_hill',
          courtyard: 'courtyard',
          coyote: 'coyote',
          refuge: 'refuge',
          orchard: 'orchard',
          market: 'market',
          curation: 'curation',
        };
      if (NB[vk]) lg = 'nb-logos/pt-icon-' + NB[vk] + '.png';
    } catch (x) {}
    if (lg) {
      var im = document.createElement('img');
      im.src = lg;
      im.alt = '';
      im.setAttribute('aria-hidden', 'true');
      kickEl.appendChild(im);
    }
    var tx = ['Pickathon' + (M.y ? ' ' + M.y : '')];
    if (M.vn) tx.push(M.vn);
    var sp = document.createElement('span');
    tx.forEach(function (t) {
      var ii = document.createElement('i');
      ii.textContent = t;
      sp.appendChild(ii);
    });
    kickEl.appendChild(sp);
    var plx = o && o.querySelector('.pk-vo-pl'),
      hasL = !!(plx && plx.textContent);
    cntEl.textContent = shm ? '' : Q.length > 1 ? (hasL ? 'Episode ' : '') + (i + 1) + ' of ' + Q.length : '';
    kickEl.hidden = hasL || !!shm;
    if (epEl) {
      epEl.hidden = !shm;
      epEl.textContent = shm ? 'Now playing · Episode ' + (i + 1) + (Q.length > 1 ? ' of ' + Q.length : '') : '';
    }
    Array.prototype.forEach.call(ticksEl.children, function (e, n) {
      e.className = n < i ? 'd' : n === i ? 'on' : '';
    });
    if (shm) {
      try {
        capShow(M);
      } catch (x) {}
      try {
        dkSync(M);
      } catch (x) {}
      epList();
      try {
        phSync(M);
      } catch (x) {}
      return;
    }
    upEl._sig = '';
    upEl.textContent = '';
    var n2 = Math.min(Q.length - 1, 10);
    upLab.hidden = upEl.hidden = n2 < 1;
    for (var k = 1; k <= n2; k++) {
      (function (idx) {
        var q = Q[idx],
          m = meta(q),
          b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Play ' + (m.a || 'next song') + (m.song ? ', ' + m.song : ''));
        var pic = document.createElement('span');
        pic.className = 'tb';
        if (m.th) {
          var pi = document.createElement('img');
          pi.src = m.th;
          pi.alt = '';
          pi.loading = 'lazy';
          pic.appendChild(pi);
        }
        b.appendChild(pic);
        var bb = document.createElement('b');
        bb.textContent = m.a || 'Next';
        var em = document.createElement('em');
        em.textContent = m.song || m.vn || '';
        b.appendChild(bb);
        b.appendChild(em);
        b.onclick = function () {
          sessMuted = false;
          i = idx;
          play();
        };
        upEl.appendChild(b);
      })((i + k) % Q.length);
    }
  }
  /* Dec 13 (Zale, desktop draft 2 approved "make it happen"): the phone's liner card comes to desktop. It sits closed in the right
     column under the season card and year pills (year stripe, handle, photo, "Liner notes" and the name, the episode and song, the act's
     own links, then the year's archive line as the hook and the start of the story fading out). Pulled up (handle, tap, or drag up) it
     covers the right column while the video keeps playing: the full liner notes (story, dated points, the Pickathon year card),
     "If you like", and a button to the artist's page. Pull down, the X or Escape closes it. Phone keeps its own liner (phLiner). */
  var DK = { el: null, k: '', M: null, soc: null, socL: 0, open: false };
  var DKI = {
    spotify: '<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm4.6 14.4a.6.6 0 01-.9.2c-2.4-1.5-5.4-1.8-9-1a.6.6 0 11-.3-1.2c3.9-.9 7.3-.5 10 1.1.3.2.4.6.2.9zm1.2-2.7a.8.8 0 01-1.1.3c-2.7-1.7-6.9-2.2-10.2-1.2a.8.8 0 01-.5-1.5c3.7-1.1 8.3-.6 11.4 1.3.4.3.5.8.4 1.1zm.1-2.8C14.7 9 9.4 8.8 6.3 9.7a.9.9 0 11-.5-1.8c3.5-1.1 9.3-.9 13 1.3a.9.9 0 01-.9 1.7z"/>',
    instagram: '<path d="M12 7.2A4.8 4.8 0 1012 16.8 4.8 4.8 0 0012 7.2zm0 7.9a3.1 3.1 0 110-6.2 3.1 3.1 0 010 6.2zM17.1 5.8a1.1 1.1 0 100 2.2 1.1 1.1 0 000-2.2zM12 3.6c2.7 0 3 0 4.1.1 2.7.1 4 1.4 4.1 4.1.1 1.1.1 1.4.1 4.1s0 3-.1 4.1c-.1 2.7-1.4 4-4.1 4.1-1.1.1-1.4.1-4.1.1s-3 0-4.1-.1c-2.7-.1-4-1.4-4.1-4.1C3.7 15 3.6 14.7 3.6 12s0-3 .1-4.1C3.8 5.2 5.1 3.9 7.9 3.8 9 3.7 9.3 3.6 12 3.6zM12 2c-2.7 0-3.1 0-4.1.1-3.7.2-5.6 2.2-5.8 5.8C2 8.9 2 9.3 2 12s0 3.1.1 4.1c.2 3.6 2.2 5.6 5.8 5.8 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c-.2-3.6-2.2-5.6-5.8-5.8C15.1 2 14.7 2 12 2z"/>',
    facebook: '<path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.2-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1z"/>',
    website: '<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm6.9 6h-2.9a15.7 15.7 0 00-1.4-3.6A8 8 0 0118.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4zM4.3 14a8.2 8.2 0 010-4h3.4a16.5 16.5 0 000 4H4.3zm.8 2h2.9c.3 1.3.8 2.5 1.4 3.6A8 8 0 015.1 16zM8 8H5.1a8 8 0 014.3-3.6C8.8 5.5 8.4 6.7 8 8zm4 12c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14.7 14.7 0 010-4h4.6a14.7 14.7 0 010 4zm.3 5.6c.6-1.1 1.1-2.3 1.4-3.6h2.9a8 8 0 01-4.3 3.6zM16.3 14a16.5 16.5 0 000-4h3.4a8.2 8.2 0 010 4h-3.4z"/>',
    bandcamp: '<path d="M2 18.5L8.4 5.5H22l-6.4 13H2z"/>',
    youtube_channel: '<path d="M21.6 7.2a2.5 2.5 0 00-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 002.4 7.2 26 26 0 002 12a26 26 0 00.4 4.8 2.5 2.5 0 001.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 001.8-1.8A26 26 0 0022 12a26 26 0 00-.4-4.8zM10 15V9l5.2 3L10 15z"/>',
    tiktok: '<path d="M16.6 5.8a4.3 4.3 0 01-1-2.8h-3.1v12.4a2.6 2.6 0 11-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 105 5.7V9.1a7.3 7.3 0 004.3 1.4V7.4a4.3 4.3 0 01-3.4-1.6z"/>',
    soundcloud: '<path d="M2 15.5a1.5 1.5 0 003 0v-3a1.5 1.5 0 00-3 0zm4 1h1V10H6zm2.5 0h1V8.5h-1zm2.5 0h1V7h-1zm2.5 0H19a3 3 0 000-6 3 3 0 00-.7.1A5.5 5.5 0 0013.5 6z"/>',
    mixcloud: '<path d="M3 16V8l4 5 4-5v8h-1.8v-4.4L7 14.4l-2.2-2.8V16zm13.5-6.5a3.2 3.2 0 012.2 5.6l-1-1.2a1.7 1.7 0 00-1.2-2.9 1.7 1.7 0 00-1.2 2.9l-1 1.2a3.2 3.2 0 012.2-5.6z"/>',
    x_twitter: '<path d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.9 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/>',
  };
  var DKN = { spotify: 'Spotify', instagram: 'Instagram', facebook: 'Facebook', website: 'Website', bandcamp: 'Bandcamp', youtube_channel: 'YouTube', tiktok: 'TikTok', soundcloud: 'SoundCloud', mixcloud: 'Mixcloud', x_twitter: 'X' };
  function dkFold(x) {
    return String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  function dkSoc(cb) {
    if (DK.soc) return cb();
    (DK.socQ = DK.socQ || []).push(cb);
    if (DK.socL) return;
    DK.socL = 1;
    var run = function () {
      var q = DK.socQ || [];
      DK.socQ = [];
      q.forEach(function (f) {
        try {
          f();
        } catch (e) {}
      });
    };
    fetch('lx/social.json')
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        DK.soc = j || {};
        run();
      })
      .catch(function () {
        DK.soc = {};
        run();
      });
  }
  function dkOn() {
    return !!DK.el && !!shm && !phOn() && window.innerWidth >= 900 && window.innerHeight >= 521;
  }
  function dkMake() {
    var d = document.createElement('div');
    d.className = 'pk-vo-dk';
    d.setAttribute('role', 'region');
    d.setAttribute('aria-label', 'Liner notes');
    d.hidden = true;
    DK.el = d;
    DK.k = '';
    DK.open = false;
    return d;
  }
  function dkPlace() {
    if (!DK.el || !DK.el.parentNode) return;
    var low = DK.el.parentNode,
      sh = low.querySelector('.pk-vo-sh');
    var top = 0;
    try {
      if (sh) top = sh.offsetTop + sh.offsetHeight + 18;
      var lh = low.getBoundingClientRect().height;
      if (lh && lh - top < 170) top = Math.max(0, lh - 170);   /* a short window: the card keeps its header and the pull-up line */
    } catch (e) {}
    low.style.setProperty('--dkTop', top + 'px');
  }
  function dkOpen(op) {
    if (!DK.el) return;
    DK.open = !!op;
    DK.el.classList.toggle('open', DK.open);
    var hd = DK.el.querySelector('.pk-vo-dkhd');
    if (hd) {
      hd.setAttribute('aria-expanded', String(DK.open));
      hd.setAttribute('aria-label', DK.open ? 'Close the liner notes' : 'Open the liner notes');
    }
    var b = DK.el.querySelector('.pk-vo-dkb');
    if (b && !DK.open) b.scrollTop = 0;
    if (DK.open && DK.k) dkBody();
  }
  /* the liner sits in a 360px frame of its own, so the artist page lays out exactly as on a phone (its CSS keys on the window width) */
  function dkPaint(host, html) {
    host.textContent = '';
    var f = document.createElement('iframe');
    f.className = 'pk-vo-dkif';
    f.setAttribute('title', 'Liner notes');
    f.setAttribute('scrolling', 'no');
    var fc = '';
    try {
      Array.prototype.forEach.call(document.styleSheets, function (sh) {
        try {
          Array.prototype.forEach.call(sh.cssRules, function (r) {
            if (r.type === 5 && /Pickathon 2014/.test(r.cssText)) fc += r.cssText;
          });
        } catch (e) {}
      });
    } catch (e) {}
    var vars = '';   /* the liner's CSS reads the site's custom properties (fonts, cream, gold); carry their values into the frame */
    try {
      var cs = getComputedStyle(host),
        seen = {};
      (LNC.match(/var\(--[\w-]+/g) || []).forEach(function (m) {
        var v = m.slice(4);
        if (seen[v]) return;
        seen[v] = 1;
        var x = cs.getPropertyValue(v);
        if (x && x.trim()) vars += v + ':' + x.trim() + ';';
      });
    } catch (e) {}
    f.srcdoc =
      '<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="lx/fonts.css"><style>' +
      fc +
      ':root{--sans:"Bricolage Grotesque",system-ui,sans-serif;' + vars.replace(/([:,\s])system-ui\b/g, '$1"Bricolage Grotesque",system-ui') + '}' +
      /* Dec 19 13:20 (Zale: one shelf standard): the shelf reads in Bricolage everywhere; system-ui stays only as the fallback */
      LNC.replace(/:host\b/g, ':root').replace(/([:,\s])system-ui\b/g, '$1"Bricolage Grotesque",system-ui') +
      '\nhtml,body{margin:0;background:transparent;overflow:hidden;color:#F2EDE3;font-family:"Bricolage Grotesque",system-ui,sans-serif}.phone{max-width:none;margin:0;padding:0;min-height:0;background:transparent}.screen{display:block;background:transparent}' +
      '.ap2-hero,.ap2-next,.ap2:not(.ap2f) .ap2-kick,.shelf.yl .sub,.shelf.yl .seeall,.cstar,.lx-bk,.ap2-yt i{display:none!important}.ap2-yt{pointer-events:none}' +
      '.ap2{padding-top:2px!important}.shelf{margin-top:18px!important}' +
      /* Dec 15 (design_studio-247 #2, #4): no circle back to the page you came from, and Share only on the video corner */
      '.ap2-pr small{display:none!important}.ap2-pr{pointer-events:none;cursor:default}.ap2-shr,.ap2-share{display:none!important}</style></head><body><div class="phone' + (shm && shm.key === 'lu27' ? ' lu27' : '') + '">' +
      html.replace(/<script[\s\S]*?<\/script>/g, '') +
      '</div></body></html>';
    var fit = function () {
      try {
        var d = f.contentDocument;
        if (d && d.body) f.style.height = Math.ceil(d.body.scrollHeight) + 'px';
      } catch (e) {}
    };
    f.onload = function () {
      var d = null;
      try {
        d = f.contentDocument;
      } catch (e) {}
      if (!d) return;
      fit();
      [200, 600, 1500, 3000].forEach(function (ms) {
        setTimeout(fit, ms);
      });
      try {
        new ResizeObserver(fit).observe(d.body);
      } catch (e) {}
      Array.prototype.forEach.call(d.images, function (im) {
        im.addEventListener('load', fit);
      });
      d.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        var shb = t.closest('[data-ashare]');
        if (shb) {
          e.preventDefault();
          e.stopPropagation();
          lnShare(shb);
          return;
        }
        var jr = t.closest('.ap2-pr[data-sday]');
        if (jr) {
          e.preventDefault();
          e.stopPropagation();
          lnJump(jr);
          return;
        }
        var ap = t.closest('[data-aplay]');
        if (ap && window.__pkArtistPlay) {
          e.preventDefault();
          e.stopPropagation();
          sessMuted = false;
          dkOpen(false);
          window.__pkArtistPlay(ap.getAttribute('data-aplay'), ap.getAttribute('data-ay') || '', ap.getAttribute('data-u') || '', ap.getAttribute('data-sn') || '');
          return;
        }
        var cd = t.closest('[data-an]');
        if (cd && window.__pkRadioLeave && window.__pkGo) {
          e.preventDefault();
          e.stopPropagation();
          var an = cd.getAttribute('data-an'),
            ay = cd.getAttribute('data-ay') || '';
          window.__pkRadioLeave(function () {
            window.__pkGo('act', { n: an, y: ay });
          });
          return;
        }
        var a = t.closest('a[href],[data-go]');
        if (a && !/^https?:/.test(a.getAttribute('href') || '')) e.preventDefault();
        else if (a) {
          e.preventDefault();
          window.open(a.href, '_blank', 'noopener');
        }
        if (!DK.open) dkOpen(true);
      });
      d.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') dkOpen(false);
      });
    };
    host.appendChild(f);
  }
  function dkBody() {
    var k = DK.k,
      host = DK.el && DK.el.querySelector('.pk-vo-dkln');
    if (!k || !host || host.getAttribute('data-k') === k) return;
    host.setAttribute('data-k', k);
    phLnLoad(k)
      .then(function (html) {
        if (DK.k !== k || !host.isConnected) return;
        dkPaint(host, html);
      })
      .catch(function () {});
  }
  function dkSync(M) {
    if (!DK.el) return;
    if (!dkOn()) {
      DK.el.hidden = true;
      return;
    }
    DK.M = M;
    var k = phAct(M.a, M.y);
    if (k === 'wait') {
      setTimeout(function () {
        if (DK.M === M) dkSync(M);
      }, 700);
      k = '';
    }
    var d = DK.el,
      q = Q[i] || {},
      art = !!shm.artist;
    d.hidden = !M.a;
    if (!M.a) return;
    var sameAct = k && k === DK.k;
    DK.k = k;
    d.textContent = '';
    d.appendChild(phEl('i', 'pk-vo-nostp'));   /* Dec 13 (Zale): no color band on a drawer; the year's colors live on the year cards */
    var hd = phEl('button', 'pk-vo-dkhd');
    hd.type = 'button';
    hd.appendChild(phEl('i'));
    hd.onclick = function (e) {
      e.stopPropagation();
      if (!hd._dr) dkOpen(!DK.open);
    };
    phDrag(
      hd,
      function (dy) {
        return 0;
      },
      function (dy) {
        if (dy < -40) dkOpen(true);
        else if (dy > 40) dkOpen(false);
      },
      d
    );
    d.appendChild(hd);
    var x = phEl('button', 'pk-vo-dkx');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close the liner notes');
    x.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg>';
    x.onclick = function (e) {
      e.stopPropagation();
      dkOpen(false);
    };
    d.appendChild(x);
    var h = phEl('div', 'pk-vo-dkh'),
      im = phEl('img');
    im.src = (PH.shfImg && k && PH.shfImg[k]) || q.th || '';
    im.alt = '';
    if (q.po && !(PH.shfImg && PH.shfImg[k])) im.style.objectPosition = q.po;
    h.appendChild(im);
    var t = phEl('span', 't');
    t.appendChild(phEl('span', '', 'Liner notes'));
    t.appendChild(phEl('b', 'pkp-head', M.a || ''));
    h.appendChild(t);
    var so = phEl('span', 'so');
    h.appendChild(so);
    d.appendChild(h);
    var r = phEl('div', 'pk-vo-dkr'),
      e1 = phEl('span', 'e');
    if (!art && Q.length) e1.appendChild(phEl('b', '', 'Episode ' + (i + 1) + (Q.length > 1 ? ' of ' + Q.length : '')));
    if (M.song) e1.appendChild(phEl('span', '', M.song));
    r.appendChild(e1);
    d.appendChild(r);
    if (!(shm && shm.key === 'lu27')) dkSoc(function () {   /* Dec 13: in the lineup player the notes carry the links with their handles */
      if (DK.M !== M) return;
      so.textContent = '';
      ((DK.soc || {})[dkFold(M.a)] || []).slice(0, 3).forEach(function (L) {   /* three at most beside the name: Spotify, Instagram, website first */
        if (!DKI[L[0]]) return;
        var a = phEl('a');
        a.href = L[1];
        a.target = '_blank';
        a.rel = 'noopener';
        a.setAttribute('aria-label', M.a + ' on ' + (DKN[L[0]] || L[0]));
        a.title = DKN[L[0]] || L[0];
        a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + DKI[L[0]] + '</svg>';
        a.onclick = function (ev) {
          ev.stopPropagation();
        };
        so.appendChild(a);
      });
    });
    var b = phEl('div', 'pk-vo-dkb');
    var hk = (BL && M.y && BL[nzd(M.a) + '|' + M.y]) || '';   /* Zale Dec 13: the archive line is the hook; the liner notes are the story */
    if (hk) b.appendChild(phEl('p', 'hk', hk));
    var ln = phEl('div', 'pk-vo-dkln');
    b.appendChild(ln);
    if (k) {
      var fb = phEl('button', 'pk-vo-dkfull');
      fb.type = 'button';
      fb.textContent = M.a + '’s artist page ›';
      fb.onclick = function (ev) {
        ev.stopPropagation();
        if (!window.__pkRadioLeave || !window.__pkGo) return;
        var an = M.a,
          ay = M.y;
        window.__pkRadioLeave(function () {
          window.__pkGo('act', { n: an, y: ay });
        });
      };
      b.appendChild(fb);
    }
    d.appendChild(b);
    d.appendChild(phEl('div', 'pk-vo-dkf'));
    var cue = phEl('button', 'pk-vo-dkc');
    cue.type = 'button';
    cue.innerHTML = 'Pull up for the liner notes <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="up" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 15l7-7 7 7"/></g></svg>';
    cue.onclick = function (ev) {
      ev.stopPropagation();
      dkOpen(true);
    };
    d.appendChild(cue);
    d.onclick = function () {
      if (!DK.open) dkOpen(true);
    };
    if (k) {
      phLnLoad(k)
        .then(function (html) {
          if (DK.k !== k || !ln.isConnected) return;
          ln.setAttribute('data-k', k);
          dkPaint(ln, html);
          if (PH.shfImg && PH.shfImg[k]) {
            im.src = PH.shfImg[k];
            im.style.objectPosition = '';
          }
        })
        .catch(function () {});
    }
    d.classList.toggle('open', DK.open && sameAct);
    if (!sameAct) DK.open = false;
    dkPlace();
    setTimeout(dkPlace, 120);
  }
  window.addEventListener('resize', function () {
    clearTimeout(DK.rt);
    DK.rt = setTimeout(function () {
      if (DK.el && DK.M && shm) dkSync(DK.M);
    }, 150);
  });
  window.addEventListener(
    'keydown',
    function (e) {
      if (e.key === 'Escape' && DK.open && dkOn()) {
        e.stopPropagation();
        dkOpen(false);
      }
    },
    true
  );
  /* Dec 9 (Zale: "think of this like a Netflix show"): when Watch passes a show, the panel reads like a show page: the show's name and what it is, a Season picker and that season's story, then the episode playing, and the whole season as a numbered episode list (picture, band, song and the act's line for that year). */
  /* Dec 9 (Zale, player side draft 1 "gorgeous"): series lockup (big icon + name), seasons and episodes, a one-line hook with the
     full story one tap away; a gold rule; the season as a card with that year's Summer poster, the year and its hook; then the year pills.
     Now playing sits on the video (see capOv), not in this column. */
  function showHead(c, yr) {
    var w = document.createElement('div');
    w.className = 'pk-vo-sh';
    var lk = document.createElement('div');
    lk.className = 'pk-vo-lock';
    if (c.icon) {
      var ic = document.createElement('img');
      ic.src = c.icon;
      ic.alt = '';
      ic.setAttribute('aria-hidden', 'true');
      lk.appendChild(ic);
    }
    var t = document.createElement('h2');
    t.className = 'pk-vo-sht';
    var nm = String(c.show || ''),
      sp = nm.lastIndexOf(' ');
    if (sp > 0) {
      t.appendChild(document.createTextNode(nm.slice(0, sp)));
      t.appendChild(document.createElement('br'));
      t.appendChild(document.createTextNode(nm.slice(sp + 1)));
    } else t.textContent = nm;
    lk.appendChild(t);
    w.appendChild(lk);
    var mt = document.createElement('div');
    mt.className = 'pk-vo-meta';
    mt.textContent = [
      c.artist
        ? c.seasons + (c.seasons === 1 ? ' Pickathon' : ' Pickathons')
        : c.seasons ? c.seasons + (c.seasons === 1 ? ' season' : ' seasons') : '',
      c.episodes ? c.episodes + (c.artist ? (c.episodes === 1 ? ' video' : ' videos') : c.episodes === 1 ? ' episode' : ' episodes') : '',
    ]
      .filter(Boolean)
      .join(' · ');
    if (mt.textContent) w.appendChild(mt);
    function first(x) {
      var m = String(x || '').match(/^.*?[.!?](\s|$)/);
      return m ? m[0].trim() : String(x || '');
    }
    function more(host, el, shortT, longT, lab) {
      el.textContent = shortT;
      host.appendChild(el);
      if (longT && longT.length > shortT.length + 2) {
        var mo = document.createElement('button');
        mo.type = 'button';
        mo.className = 'pk-vo-more';
        mo.textContent = lab;
        mo.setAttribute('aria-expanded', 'false');
        mo.onclick = function () {
          var op = mo.getAttribute('aria-expanded') !== 'true';
          mo.setAttribute('aria-expanded', String(op));
          el.textContent = op ? longT : shortT;
          mo.textContent = op ? 'Less' : lab;
        };
        host.appendChild(mo);
      }
    }
    if (c.line) more(w, Object.assign(document.createElement('p'), { className: 'pk-vo-shl' }), first(c.line), c.line, c.artist ? 'Read the liner notes' : 'About the series');
    if (c.y) {
      var rl = document.createElement('div');
      rl.className = 'pk-vo-rule';
      w.appendChild(rl);
      var sc = document.createElement('div');
      sc.className = 'pk-vo-scard' + (c.cover ? '' : ' nocov');
      if (c.cover) {
        var cv = document.createElement('img');
        cv.src = c.cover;
        cv.alt = 'Pickathon ' + c.y;
        sc.appendChild(cv);
      }
      var tx = document.createElement('div');
      var k = document.createElement('div');
      k.className = 'pk-vo-stl';
      k.textContent = 'Season';
      tx.appendChild(k);
      var yh = document.createElement('div');
      yh.className = 'pk-vo-syr';
      yh.textContent = c.y;
      tx.appendChild(yh);
      var hk = c.h || first(c.r);
      if (hk) more(tx, Object.assign(document.createElement('p'), { className: 'pk-vo-seat' }), hk, [c.h, c.r].filter(Boolean).join(' '), 'Read the season');
      sc.appendChild(tx);
      w.appendChild(sc);
    }
    var ys = (yr && yr.ys) || [];
    if (ys.length > 1) {
      var yb = document.createElement('div');
      yb.className = 'pk-vo-yrs';
      yb.setAttribute('role', 'group');
      yb.setAttribute('aria-label', 'Seasons');
      var onB = null;
      ys.forEach(function (y) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = y;
        var on = String(y) === String(yr.cur);
        b.setAttribute('aria-pressed', String(on));
        if (on) onB = b;
        b.onclick = function () {
          if (String(y) === String(yr.cur)) return;
          var r = null;
          try {
            r = yr.pick(y);
          } catch (e) {}
          if (r && r.list && r.list.length) {
            sessMuted = false;
            show(r.list, r.label, true, r.yr, r.ctx);
          }
        };
        yb.appendChild(b);
      });
      w.appendChild(yb);
      var ctr = function () {
        try {
          if (onB) {
            var r1 = yb.getBoundingClientRect(),
              r2 = onB.getBoundingClientRect();
            yb.scrollLeft += r2.left + r2.width / 2 - (r1.left + r1.width / 2);
          }
        } catch (e) {}
      };
      setTimeout(ctr, 60);
      setTimeout(ctr, 400);
    }
    return w;
  }
  /* now playing on the video: episode line, band, song; fades after a few seconds, back while the pointer is over the video */
  var capOv = null,
    capT = 0;
  /* Dec 10 (Zale): one forward link per video, from the caller (artist <-> series); never back to where the viewer just came from */
  function fwd(M) {
    if (!shm || typeof shm.link !== 'function') return null;
    var r = null;
    try {
      r = shm.link(M);
    } catch (e) {}
    if (!r || !r.t || typeof r.go !== 'function') return null;
    if (r.key && VS.length && VS[VS.length - 1].key === r.key) return null;
    return r;
  }
  function goBtn(r, cls) {
    var a = document.createElement('button');
    a.type = 'button';
    a.className = cls;
    a.textContent = r.t + ' \u203a';
    a.onclick = function (e) {
      e.stopPropagation();
      sessMuted = false;
      r.go(M0());
    };
    return a;
  }
  function M0() {
    return { list: Q.slice(), label: curLab, nm: true, yr: curYr, ctx: shm, i: i, key: shm && shm.key };
  }
  /* phone: one slim strip pinned under the video with the series, the song and the one link (the caption stays off the picture) */
  function stripFill(M, art, lk) {
    if (!stripEl) return;
    stripEl.textContent = '';
    stripEl.hidden = !M.vn && !lk;
    try {
      stripEl.style.top = box.getBoundingClientRect().height + 'px';
    } catch (e) {}
    if (M.si) {
      var im = document.createElement('img');
      im.src = phSvg(M.si, M.vn);
      im.alt = '';
      im.setAttribute('aria-hidden', 'true');
      stripEl.appendChild(im);
    }
    var t = document.createElement('div');
    t.className = 't';
    var a = document.createElement('span');
    a.textContent = [M.vn, M.y].filter(Boolean).join(' ');
    var c = document.createElement('b');
    c.textContent = art ? M.song || '' : [M.a, M.song].filter(Boolean).join(' \u00b7 ');
    t.appendChild(a);
    t.appendChild(c);
    stripEl.appendChild(t);
    if (lk) stripEl.appendChild(goBtn({ t: lk.s || lk.t, go: lk.go }, 'pk-vo-sgo'));
  }
  function capShow(M) {
    if (!shm || !box) return;
    if (!capOv || capOv.parentNode !== box) {
      capOv = document.createElement('div');
      capOv.className = 'pk-vo-capov';
      capOv.setAttribute('aria-live', 'polite');
      box.appendChild(capOv);
      box.addEventListener('mouseenter', function () {
        if (capOv) capOv.classList.add('on');
      });
      box.addEventListener('mouseleave', function () {
        capFade();
      });
      box.addEventListener('touchstart', function () {
        if (capOv) {
          capOv.classList.add('on');
          capFade();
        }
      }, { passive: true });
    }
    capOv.textContent = '';
    var u = document.createElement('u');
    /* Dec 10 (Zale): the series is as present as the subject: its icon and name above the title, in place of "Season · Episode" */
    if (M.vn) {
      u.className = 'pk-vo-lk';
      if (M.si) {
        var li = document.createElement('img');
        li.src = phSvg(M.si, M.vn);
        li.alt = '';
        li.setAttribute('aria-hidden', 'true');
        u.appendChild(li);
      }
      var ln = document.createElement('span');
      ln.textContent = M.vn;
      u.appendChild(ln);
      if (M.y) {
        var ly = document.createElement('em');
        ly.textContent = M.y;
        u.appendChild(ly);
      }
    } else {
      /* Zale Dec 9: tie the caption to the season card: the same gold "Season YYYY" label, then the episode */
      if (shm && shm.y) {
        var sg = document.createElement('em');
        sg.textContent = 'Season ' + shm.y;
        u.appendChild(sg);
      }
      u.appendChild(document.createTextNode('Episode ' + (i + 1) + (Q.length > 1 ? ' of ' + Q.length : '')));
    }
    var art = !!(shm && shm.artist);
    var b = document.createElement('b');
    b.textContent = art ? M.song || (M.s === 'Full set' ? 'Full set' : '') : M.a || ''; /* Dec 11 review: on an artist's own player the artist's name is never the title again; a clip with no song shows only its series lockup */
    b.hidden = !b.textContent;
    var s2 = document.createElement('s');
    s2.textContent = M.song || '';
    capOv.appendChild(u);
    capOv.appendChild(b);
    if (M.song && !art) capOv.appendChild(s2);
    /* Dec 10 (Zale): an artist's own player never repeats the year's archive line on each video; the season card carries it */
    var dk = dkOn();   /* Dec 13 (Zale): on desktop the archive line and the artist link live in the liner card, not on the video */
    var bl = art || dk ? '' : (BL && M.a && M.y && BL[nzd(M.a) + '|' + M.y]) || '';   /* Zale Dec 9: the band's archive line for that year sits under band and song */
    if (bl) {
      var pb = document.createElement('p');
      pb.textContent = bl;
      capOv.appendChild(pb);
    }
    var lk = fwd(M);
    if (lk && !dk) capOv.appendChild(goBtn(lk, 'pk-vo-go'));
    stripFill(M, art, lk);
    capOv.classList.add('on');
    capFade();
  }
  function capFade() {
    clearTimeout(capT);
    capT = setTimeout(function () {
      if (capOv) capOv.classList.remove('on');
    }, 10000);
  }
  /* Dec 15 08:13 (Zale: "is anything redrawn or jerky?"): a change of episode used to wipe and rebuild every tile (35 tiles, 37 images,
     twice on open), so the row blinked and lost its place. Now the same list keeps its tiles and only the playing marks move. */
  function epSig() {
    return [(shm && shm.key) || '', Q.length, phOn() ? 1 : 0, shm && shm.artist && PH.k && PH.tm[PH.k] ? 1 : 0, Q.map(function (q) { return q.u || q.a || ''; }).join('\n')].join('|');
  }
  function epMark() {
    var PHT = phOn(), art = !!(shm && shm.artist);
    [].forEach.call(upEl.querySelectorAll('button[data-ix]'), function (b) {
      var idx = +b.getAttribute('data-ix'), on = idx === i, ov = b.querySelector('.ov');
      if (on) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
      var nw = b.querySelector(':scope > .now');
      if (on && !nw) {
        nw = document.createElement('span');
        nw.className = 'now';
        nw.textContent = 'Playing';
        b.insertBefore(nw, ov);
      } else if (!on && nw) nw.remove();
      /* Dec 17 14:01 (Zale; the Dec 15 rule: a play ring dead center on every tile that plays): every episode but the playing one */
      var rg = b.querySelector(':scope > .pk-vo-epr');
      if (!on && !rg && !b.querySelector('.ds-card-play,.pk-dc-ring')) {
        rg = document.createElement('span');
        rg.className = 'ds-card-play pk-vo-epr';
        rg.setAttribute('aria-hidden', 'true');
        b.insertBefore(rg, ov);
      } else if (on && rg) rg.remove();
      if (vtOn()) { var tbx = b.querySelector(':scope > .tb'); if (rg && tbx && rg.parentNode !== tbx) tbx.appendChild(rg); vtFill(b, Q[idx] || {}, idx, on); }
      /* Dec 16 (Zale 17:44-18:04, one player): the playing tile dims and carries Liner notes; there is no pull-up shelf */
      var lb = b.querySelector(':scope > .pk-vo-lnb');
      if (on && PH.k && !lb) {
        lb = document.createElement('span');
        lb.className = 'pk-vo-lnb';
        lb.setAttribute('role', 'button');
        lb.setAttribute('tabindex', '0');
        lb.textContent = 'Liner notes';
        var lgo = function (e) {
          e.preventDefault();
          e.stopPropagation();
          phLiner(true, 1);
        };
        lb.addEventListener('click', lgo);
        lb.addEventListener('pointerup', function (e) { e.stopPropagation(); });
        lb.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') lgo(e); });
        b.appendChild(lb);
      } else if ((!on || !PH.k) && lb) lb.remove();
      if (!ov) return;
      var u = ov.querySelector(':scope > u');
      if (!art) {
        if (u) {
          var ut = PHT && on ? 'Now playing' : luTag(Q[idx], idx), uc = PHT && on ? 'nw' : '';   /* only what changed: every swipe used to rewrite all the rows of a hidden list */
          if (u.textContent !== ut) u.textContent = ut;
          if (u.hidden !== !ut) u.hidden = !ut;
          if (u.className !== uc) u.className = uc;
        }
      } else if (PHT && on && !u) {
        u = document.createElement('u');
        u.className = 'nw';
        u.textContent = 'Now playing';
        ov.insertBefore(u, ov.firstChild);
      } else if (u && !on) u.remove();
    });
    if (typeof dcRow === 'function') setTimeout(dcRow, 60);
  }
  /* Dec 18 (Zale 02:08-02:13, sitewide rule): every list of videos uses ONE tile: a clean 4:5 photo (series badge, play ring dead center)
     and three lines under it: band / song (else place · year) / series · S2025 E2. Lineup act walls stay posters. */
  function vtOn() { return !!(shm && !/^lu/.test(shm.key || '')); }
  function vtMeta(q, idx, on) {
    var m = meta(q), nm = String(m.vn || (shm && shm.show) || '').replace(/\s+(Sessions|Series|Stage)$/i, ''), y = String(q.y || '');
    var se = shm && !shm.artist && !shm.chan && y ? 'S' + y + ' \u00b7 E' + (idx + 1) : y ? (shm && shm.artist ? '' : '') + y : '';
    if (shm && (shm.artist || shm.chan)) se = y && m.vn ? 'Pickathon ' + y : '';   /* with no series the top line already names the summer */
    var parts = [se];   /* Dec 18: the series is named on the tile's top line now */
    return (on ? 'Now playing \u00b7 ' : '') + parts.filter(Boolean).join(' \u00b7 ');
  }
  function vtFill(b, q, idx, on) {
    var m = meta(q), ut = b.querySelector(':scope > .ut');
    /* Dec 18 (Zale 03:21, one tile standard everywhere): the series first, its mark big enough to read and its name, then the band in
       title type, then the song, then season and episode; the photo carries no badge */
    if (!ut || !ut.querySelector(':scope > .sr')) { if (ut) ut.remove(); ut = phEl('span', 'ut'); ut.appendChild(phEl('b')); ut.appendChild(phEl('span', 'sg')); ut.appendChild(phEl('span', 'mt'));
      var sr0 = phEl('span', 'sr'); sr0.appendChild(phEl('img')); sr0.appendChild(phEl('i')); ut.insertBefore(sr0, ut.firstChild); b.appendChild(ut); }
    var srE = ut.querySelector(':scope > .sr'), srN = String(m.vn || (shm && !shm.artist && !shm.chan && shm.show) || (q.y ? 'Pickathon ' + q.y : '')).replace(/\s+(Sessions|Series|Stage)$/i, '');   /* a channel (Discoveries) never names itself as the series: the stage where filmed, else the summer */
    /* inside one series the header already names it: the top line is the episode number instead (Netflix-style); lists that mix
       series (an artist's videos, channels, Keep exploring) keep the series mark and name */
    var one = shm && !shm.artist && !shm.chan && !/^lu/.test(shm.key || '');
    if (one) srN = 'Episode ' + (idx + 1);
    srE.hidden = !srN; srE.children[1].textContent = srN;
    var siI = srE.children[0]; if (!one && (q.si || m.si)) { siI.src = phSvg(q.si || m.si, (shm && shm.show) || q.vn); siI.hidden = false; } else siI.hidden = true;
    b.classList.toggle('one', !!one);
    var bd0 = b.querySelector('.tb > .bdg'); if (bd0) bd0.remove();
    ut = { children: [ut.querySelector(':scope > b'), ut.querySelector(':scope > .sg'), ut.querySelector(':scope > .mt')] };
    ut.children[0].textContent = m.a || String(q.c || '');
    var song = m.song && !/^pt\.? ?\d+$/i.test(m.song) ? '\u201c' + m.song + '\u201d' : '';
    /* no song held: a series tile leaves the line blank (line 3 already says the place); other lists show place and year */
    ut.children[1].textContent = song || '\u00a0';   /* Dec 18 12:16: no song stays blank, never the year (the year is on the meta line) */
    ut.children[2].textContent = one ? (on ? 'Now playing' : '') : vtMeta(q, idx, on);
    if (on) ut.children[2].insertAdjacentHTML('afterbegin', '<i class="pk-eq" aria-hidden="true"><i></i><i></i><i></i></i>');
    ut.children[2].classList.toggle('on', !!on);
  }
  /* Dec 17 00:40 (Zale): on a lineup the tiles are acts, not episodes: the small line is the act's style, never "Episode N" */
  function luTag(q, idx) {
    if (shm && /^lu/.test(shm.key || '')) return (q && q.g) || '';
    return 'Episode ' + (idx + 1);
  }
  function epList() {
    var plain = !(shm && shm.key === 'lu27' && PH.v === 'sch') && !(shm && shm.place && shm.place.list) && !(shm && shm.episodes_view === 'list');
    if (plain && upEl._sig && upEl._sig === epSig() && upEl.querySelector('button[data-ix]')) {
      epMark();
      return;
    }
    upEl._sig = '';
    /* the lineup's schedule grid relights in place (no wipe) when the act changes; __lu27Grid decides whether it must redraw */
    if (!(shm && shm.key === 'lu27' && PH.v === 'sch' && upEl.querySelector('.pk-vo-lug'))) upEl.textContent = '';
    if (shm && shm.key === 'lu27' && PH.v === 'sch' && window.__pkLuSched) {
      upLab.hidden = true;
      upEl.hidden = false;
      var sq0 = window.__lu27Sentence ? window.__lu27Sentence() : { lu: 'Music' };
      var P0 = { Q: Q, i: i, lu: sq0.lu === 'Everything' ? '' : sq0.lu, go: function (idx) { if (idx === i) return; sessMuted = false; i = idx; play(); },
        add: function (q) { Q.splice(i + 1, 0, q); sessMuted = false; i = i + 1; play(); } };
      /* Dec 15 00:07 (Zale): the same grid as the Lineup page (places with icons down the left, hours across), not the Farm list */
      if (window.__lu27Grid && window.__pkLuTap) {
        upEl.classList.remove('pk-vo-eps', 'pkpv-in');
        window.__lu27Grid(upEl, { act: (Q[i] || {}).a || '', go: function (nm) { window.__pkLuTap(nm, P0); } });
        return;
      }
      window.__pkLuSched(upEl, { Q: Q, i: i, lu: sq0.lu === 'Everything' ? '' : sq0.lu, go: function (idx) { if (idx === i) return; sessMuted = false; i = idx; play(); },
        /* an act outside the picked style joins the lineup's list right after the one playing, and plays */
        add: function (q) { Q.splice(i + 1, 0, q); sessMuted = false; i = i + 1; play(); } });
      return;
    }
    upEl.classList.remove('pkpv-in');
    if (!upEl.classList.contains('pk-vo-el')) upEl.classList.add('pk-vo-eps');
    /* Dec 14 (Zale, journey spec): a place is a season whose episodes are its schedule; the place view draws the list (0731) */
    if (shm && shm.place && shm.place.list) {
      upLab.hidden = true;
      upEl.hidden = false;
      try {
        shm.place.list(upEl, { i: i, Q: Q, go: function (idx) { if (idx === i) return; sessMuted = false; i = idx; play(); } });
      } catch (e) {}
      return;
    }
    upLab.hidden = upEl.hidden = Q.length < 1;
    /* Dec 14 (design_farm-159): ctx.episodes_view 'list' draws the episodes as a list with words (a guide has few episodes): the stage
       photo, "LUCKY BARN · 2015" (q.k), act and song, and the episode's short place line (q.pl.line) */
    if (shm && shm.episodes_view === 'list') {
      upEl.classList.add('pk-vo-el');
      upEl.classList.remove('pk-vo-eps');   /* the episode grid rules would make two columns */
      Q.forEach(function (q, idx) {
        var m = meta(q),
          b = document.createElement('button');
        b.type = 'button';
        b.className = 'pk-vo-elr' + (idx === i ? ' on' : '');
        if (idx === i) b.setAttribute('aria-current', 'true');
        b.setAttribute('aria-label', (m.k || q.k || '') + ': ' + (m.a || '') + (m.song ? ', ' + m.song : ''));
        var ph = phEl('span', 'p');
        if (m.th || q.th) ph.style.backgroundImage = 'url("' + (m.th || q.th) + '")';
        if (idx === i) ph.appendChild(phEl('u', '', 'Playing'));
        b.appendChild(ph);
        var tx = phEl('span', 'tx');
        if (m.k || q.k) tx.appendChild(phEl('i', '', m.k || q.k));
        tx.appendChild(phEl('b', '', m.a || String(q.c || '')));
        if (m.song) tx.appendChild(phEl('s', '', m.song));
        if (q.pl && q.pl.line) tx.appendChild(phEl('small', '', q.pl.line));
        b.appendChild(tx);
        b.onclick = function (e) {
          if (upEl._drag) return e.preventDefault();
          if (idx === i) return;
          sessMuted = false;
          i = idx;
          play();
        };
        upEl.appendChild(b);
      });
      return;
    }
    if (upEl.classList.contains('pk-vo-el')) {
      upEl.classList.remove('pk-vo-el');
      if (shm) upEl.classList.add('pk-vo-eps');
    }
    upEl.classList.toggle('pk-vo-ymr', !!(shm && shm.artist && shm.ym));
    upEl.classList.toggle('pk-vo-vt', vtOn());
    Q.forEach(function (q, idx) {
      var m = meta(q),
        b = document.createElement('button');
      /* Dec 15 (design_studio-245): an artist's run is one list; a small gold year mark stands where the summer changes */
      if (shm && shm.artist && shm.ym && q.ym && (idx === 0 || (Q[idx - 1] || {}).ym !== q.ym)) upEl.appendChild(phEl('span', 'ds-yearmark pk-vo-ym', q.ym));
      b.type = 'button';
      b.setAttribute('data-ix', idx);
      if (idx === i) b.setAttribute('aria-current', 'true');
      b.setAttribute('aria-label', 'Episode ' + (idx + 1) + ': ' + (m.a || '') + (m.song ? ', ' + m.song : ''));
      var pic = document.createElement('span');
      pic.className = 'tb';
      if (m.th) {
        var pi = document.createElement('img');
        pi.src = m.th;
        pi.alt = '';
        pi.loading = 'lazy';
        if (q.po) pi.style.objectPosition = q.po;
        pic.appendChild(pi);
      }
      b.appendChild(pic);
      if (idx === i) {
        var nw = document.createElement('span');
        nw.className = 'now';
        nw.textContent = 'Playing';
        b.appendChild(nw);
      }
      var ov = document.createElement('span');
      ov.className = 'ov';
      if (shm && shm.chan) b.classList.add('chn');
      if (shm && (shm.chan || shm.artist) && m.vn) {   /* Dec 10: an artist's tiles keep the series icon and name; the artist's name is never repeated */
        var sr = document.createElement('span');
        sr.className = 'ser';
        if (q.si) {
          var si = document.createElement('img');
          si.src = phSvg(q.si, q.vn);
          si.alt = '';
          sr.appendChild(si);
        }
        var sn = document.createElement('span');
        sn.textContent = m.vn;
        sr.appendChild(sn);
        ov.appendChild(sr);
      }
      var PHT = phOn();   /* Dec 12 phone: "E3", and NOW PLAYING in the number spot */
      if (!(shm && shm.artist)) {
        var u = document.createElement('u');
        u.textContent = PHT && idx === i ? 'Now playing' : luTag(q, idx);
        if (!u.textContent) u.hidden = true;
        if (PHT && idx === i) u.className = 'nw';
        ov.appendChild(u);
      } else if (PHT && idx === i) {
        var u2 = document.createElement('u');
        u2.className = 'nw';
        u2.textContent = 'Now playing';
        ov.insertBefore(u2, ov.firstChild);
      }
      if (m.k) {
        var k2 = document.createElement('i');
        k2.textContent = m.k;
        ov.appendChild(k2);
      }
      var bb = document.createElement('b');
      var tmK = PHT && shm && shm.artist && PH.tm[PH.k] && (PH.tm[PH.k][q.u] || PH.tm[PH.k][q.fu]);   /* Dec 12 phone: an artist's tile reads "GALAXY BARN / Sat 1 am" */
      bb.textContent = tmK ? tmK : shm && shm.artist ? m.song || (m.s === 'Full set' ? 'Full set' : '') || (m.vn ? '' : 'Pickathon ' + (q.y || '')) : m.a || String(q.c || '');
      ov.appendChild(bb);
      if (m.song && !(shm && shm.artist)) {
        var sg = document.createElement('s');
        sg.textContent = m.song;
        ov.appendChild(sg);
      }
      b.appendChild(ov);
      if (vtOn()) {
        if (q.si) { var bdg = document.createElement('img'); bdg.className = 'bdg'; bdg.src = phSvg(q.si, q.vn); bdg.alt = ''; pic.appendChild(bdg); }
        vtFill(b, q, idx, idx === i);
      }
      b.onclick = function (e) {
        if (upEl._drag) {
          e.preventDefault();
          return;
        }
        if (idx === i) return;
        sessMuted = false;
        i = idx;
        play();
      };
      upEl.appendChild(b);
    });
    if (vtOn()) { try { epMark(); } catch (x) {} }
    upEl._sig = epSig();
    epRow();
  }
  function epRow() {
    var w = upEl.parentNode;
    if (!w) return;
    if (!w._arr) {
      w._arr = 1;
      w.classList.add('pk-vo-epw');
      ['l', 'r'].forEach(function (d) {
        var k = document.createElement('button');
        k.type = 'button';
        k.className = 'pk-vo-arr ' + d;
        k.setAttribute('aria-label', d === 'l' ? 'Earlier episodes' : 'More episodes');
        k.innerHTML =
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
          (d === 'l' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') +
          '"/></svg>';
        k.onclick = function () {
          upEl.scrollBy({ left: (d === 'l' ? -1 : 1) * upEl.clientWidth * 0.85, behavior: 'smooth' });
        };
        w.appendChild(k);
      });
      var upd = function () {
        var L = w.querySelector('.pk-vo-arr.l'),
          R = w.querySelector('.pk-vo-arr.r');
        L.hidden = upEl.scrollLeft < 4;
        R.hidden = upEl.scrollLeft + upEl.clientWidth >= upEl.scrollWidth - 4;
      };
      upEl.addEventListener('scroll', upd, { passive: true });
      window.addEventListener('resize', upd);
      w._upd = upd;
      var x0 = 0,
        s0 = 0,
        dn = false;
      upEl.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse') return;
        dn = true;
        upEl._drag = false;
        x0 = e.clientX;
        s0 = upEl.scrollLeft;
      });
      window.addEventListener('pointermove', function (e) {
        if (!dn) return;
        var dx = e.clientX - x0;
        if (Math.abs(dx) > 6) {
          upEl._drag = true;
          upEl.classList.add('drag');
          upEl.scrollLeft = s0 - dx;
        }
      });
      window.addEventListener('pointerup', function () {
        if (!dn) return;
        dn = false;
        upEl.classList.remove('drag');
        setTimeout(function () {
          upEl._drag = false;
        }, 0);
      });
      upEl.addEventListener('dragstart', function (e) {
        e.preventDefault();
      });
    }
    setTimeout(function () {
      try {
        var c = upEl.querySelector('[aria-current=true]');
        if (c && upEl.scrollWidth > upEl.clientWidth)
          upEl.scrollLeft = Math.max(0, c.offsetLeft - upEl.clientWidth / 2 + c.offsetWidth / 2);
        w._upd();
      } catch (e) {}
    }, 60);
  }

  function lock() {
    var de = document.documentElement,
      b = document.body;
    sv = { x: window.scrollX, y: window.scrollY, ho: de.style.overflow, bo: b.style.overflow };
    de.style.overflow = 'hidden';
    b.style.overflow = 'hidden';
  }
  function unlock() {
    if (!sv) return;
    var de = document.documentElement,
      b = document.body,
      s = sv;
    sv = null;
    de.style.overflow = s.ho;
    b.style.overflow = s.bo;
    if (window.scrollX !== s.x || window.scrollY !== s.y) window.scrollTo(s.x, s.y);
  }
  /* Dec 8 (one shell, two engines; Zale): the YouTube and the Vimeo engine each stay alive for as long as the player is open (and 15 minutes after), so a song that changes service switches engines instead of building a new iframe, which a browser blocks sound on. */
  function park(f) {
    if (!f) return;
    if (f.tagName === 'VIDEO') {
      try { f.pause(); } catch (x) {}
      f.classList.add('pk-vo-park');
      return;
    }
    try {
      var w = f.contentWindow;
      if (f._k === 'y') w.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*');
      else w.postMessage(JSON.stringify({ method: 'pause' }), '*');
    } catch (x) {}
    f.classList.add('pk-vo-park');
  }
  function drop() {
    clearTimeout(idleT);
    if (o && o.classList.contains('pk-vo-idle')) {
      o.remove();
      o = null;
      col = null;
      box = null;
      fr = null;
      engs = {};
    }
  }
  /* Dec 8 (Zale: "make it work from the player"): cast to a Chromecast or Google TV. The TV runs our own screen, tv/cast.html (a registered Custom Receiver), which plays this list in order with YouTube's and Vimeo's players; this page becomes the remote (Back, Next, Up Next and the Pause button all drive the TV). The button shows only when a Cast app id is set (window.__pkCastApp, or once per browser by opening the site with ?castapp=XXXXXXXX) and only in Chrome off Apple devices: Apple lets no web page talk to a Chromecast. */
  var CNS = 'urn:x-cast:com.pickathon.player',
    CAPP = (function () {
      var a = '';
      try {
        var m = location.search.match(/[?&]castapp=([0-9A-Fa-f]{8})/);
        if (m) localStorage.setItem('pkCastApp', m[1].toUpperCase());
        a = localStorage.getItem('pkCastApp') || '';
      } catch (e) {}
      return window.__pkCastApp || a;
    })(),
    cst = { ld: 0, on: false, q: null, st: 'playing' };
  function castOK() {
    return !!CAPP && !!window.chrome && !/iPhone|iPad|iPod/.test(navigator.userAgent);
  }
  function castLoad() {
    if (cst.ld || !castOK()) return;
    cst.ld = 1;
    var c = document.createElement('style');
    c.textContent =
      '.pk-vo-cst{display:none!important;position:fixed;right:64px;top:14px;z-index:3;width:40px;height:40px;box-sizing:border-box;padding:9px;border-radius:999px;border:1px solid rgba(242,237,227,.35);background:rgba(242,237,227,.06);cursor:pointer;--disconnected-color:#F2EDE3;--connected-color:#E3B23C}.pk-vo-tv{position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0E0D0B;color:#F2EDE3;font:700 16px/1.3 Bricolage Grotesque,system-ui,sans-serif;text-align:center;padding:16px}.pk-vo-tv b{font:800 11.5px Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6}.pk-vo-tv button{min-height:44px;padding:0 22px;border-radius:999px;border:2px solid var(--ds-line,#5A5254);background:rgba(21,17,15,.55);color:var(--ds-text,#F2EDE3);font:700 15px/1 var(--ds-font,"Bricolage Grotesque",system-ui,sans-serif);letter-spacing:0;text-transform:none;cursor:pointer}';
    document.head.appendChild(c);
    window.__onGCastApiAvailable = function (ok) {
      if (!ok) return;
      try {
        var x = cast.framework.CastContext.getInstance();
        x.setOptions({ receiverApplicationId: CAPP, autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED });
        x.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED, castSes);
      } catch (e) {}
    };
    var s = document.createElement('script');
    s.src = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
    s.async = true;
    document.head.appendChild(s);
  }
  function castS() {
    try {
      return cast.framework.CastContext.getInstance().getCurrentSession();
    } catch (e) {
      return null;
    }
  }
  function castOn() {
    return cst.on && !!castS();
  }
  function castMsg(m) {
    var s = castS();
    if (s)
      try {
        s.sendMessage(CNS, m);
      } catch (e) {}
  }
  function castItem(t) {
    var S = src(t.u);
    if (!S || S.sp || (S.y && !S.id)) return null;
    var M = meta(t);
    return {
      y: S.y ? 1 : 0,
      id: S.id || '',
      vid: S.vid || '',
      vh: S.vh || '',
      st: S.st || 0,
      a: M.a,
      s: M.song,
      yr: M.y,
      k: M.k,
      vn: M.vn,
      c: M.a ? '' : String(t.c || ''),
    };
  }
  function castView() {
    if (!box) return;
    clearTimeout(stT);
    Object.keys(engs).forEach(function (k) {
      park(engs[k]);
    });
    var v = box.querySelector('.pk-vo-tv');
    if (!v) {
      v = document.createElement('div');
      v.className = 'pk-vo-tv';
      var s = castS(),
        nm = '';
      try {
        nm = s.getCastDevice().friendlyName;
      } catch (e) {}
      v.innerHTML = '<b></b><span></span><button type="button"></button>';
      v.querySelector('b').textContent = 'Playing on TV';
      v.querySelector('span').textContent = nm || 'Your TV';
      var bt = v.querySelector('button');
      bt.onclick = function () {
        castMsg({ t: cst.st === 'paused' ? 'play' : 'pause' });
      };
      box.appendChild(v);
    }
    v.querySelector('button').textContent = cst.st === 'paused' ? 'Play' : 'Pause';
  }
  function castGo() {
    if (!Q.length) return;
    if (cst.q !== Q) {
      cst.q = Q;
      castMsg({ t: 'load', lab: curLab, i: i, q: Q.slice(0, 200).map(castItem) });
    } else castMsg({ t: 'go', i: i });
    fill(Q[i]);
    castView();
  }
  function castIn(ns, msg) {
    var d = msg;
    if (typeof d === 'string') {
      try {
        d = JSON.parse(d);
      } catch (e) {
        return;
      }
    }
    if (!d || d.t !== 'st') return;
    cst.st = d.state || 'playing';
    if (Q.length && cst.q === Q && typeof d.i === 'number' && Q[d.i] && d.i !== i) {
      i = d.i;
      fill(Q[i]);
    }
    if (o && !o.classList.contains('pk-vo-idle')) castView();
  }
  function castSes(e) {
    var S = cast.framework.SessionState,
      s = castS();
    if (e.sessionState === S.SESSION_STARTED || e.sessionState === S.SESSION_RESUMED) {
      cst.on = true;
      cst.q = null;
      cst.st = 'playing';
      try {
        s.addMessageListener(CNS, castIn);
      } catch (x) {}
      if (o && Q.length && !o.classList.contains('pk-vo-idle')) castGo();
    } else if (e.sessionState === S.SESSION_ENDED) {
      cst.on = false;
      cst.q = null;
      var v = box && box.querySelector('.pk-vo-tv');
      if (v) v.remove();
      if (o && Q.length && !o.classList.contains('pk-vo-idle')) {
        Object.keys(engs).forEach(function (k) {
          if (engs[k]) engs[k]._k = '';
        });
        play();
      }
    }
  }

  function dbSeg() { return (String(location.hash).replace(/^#\/?/, '').split(/[\/?&]/)[0] || 'home').toLowerCase(); }
  /* only a visitor's own close (the card's X, a click behind it, Escape) turns into the bar; closes the code makes itself do not */
  try {
    document.addEventListener('click', function (e) { if (!o || !dskMQ()) return; if ((e.target.closest && e.target.closest('.pk-dc-x:not(.pk-dc-bk),.pk-vo-x')) || e.target === o) { PH._dbarUser = 1; setTimeout(function () { PH._dbarUser = 0; }, 0); } }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && o && dskMQ()) { PH._dbarUser = 1; setTimeout(function () { PH._dbarUser = 0; }, 0); } }, true);
  } catch (x) {}
  function dbCss() {
    if (document.getElementById('ds-dbar-css')) return;
    var B = '.pk-vo.pk-vo-dc.ds-dbar:not(#pkz#pkz#pkz#pkz#pkz#pkz)', st = document.createElement('style'); st.id = 'ds-dbar-css';
    st.textContent = B + '{inset:auto 0 18px 0!important;height:76px!important;background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;pointer-events:none!important;overflow:visible!important;padding:0!important}' +
      B + ' .pk-vo-col{position:fixed!important;left:calc(50% - 410px)!important;bottom:18px!important;top:auto!important;width:820px!important;max-width:calc(100vw - 32px)!important;height:76px!important;margin:0!important;padding:0!important;overflow:hidden!important;border-radius:20px!important;pointer-events:auto!important;background:rgba(36,31,33,.72)!important;-webkit-backdrop-filter:blur(28px) saturate(1.7);backdrop-filter:blur(28px) saturate(1.7);box-shadow:0 14px 40px rgba(0,0,0,.55),inset 0 0 0 1px rgba(242,237,227,.14)!important;transform:none!important}' +
      B + ' .pk-vo-col>*:not(.pk-vo-fr):not(.ds-dbc):not(.ds-dbth){display:none!important}' +
      B + ' .pk-vo-fr{position:absolute!important;left:10px!important;top:10px!important;width:100px!important;height:56px!important;min-height:0!important;margin:0!important;border-radius:10px!important;overflow:hidden!important;box-shadow:none!important;aspect-ratio:auto!important}' +
      B + ' .pk-vo-fr>*:not(iframe):not(video){display:none!important}' + B + ' .pk-vo-fr iframe,' + B + ' .pk-vo-fr video{pointer-events:none!important;width:100%!important;height:100%!important}' +
      '.ds-dbth{display:none}' + B + ' .ds-dbth{display:block!important;position:absolute;left:10px;top:10px;width:100px;height:56px;border-radius:10px;background:#1E1A1C center 30%/cover no-repeat;pointer-events:none;z-index:40}' + B + ' .ds-dbth:not([style*=url]){display:none!important}' +
      '.ds-dbc{display:none}' + B + ' .ds-dbc{display:flex!important;position:absolute;left:122px;right:12px;top:0;bottom:0;align-items:center;gap:6px;color:#F2EDE3}' +
      '.ds-dbc .t{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:3px;cursor:pointer;background:none;border:0;padding:0;text-align:left;color:inherit}' +
      '.ds-dbc .k{font:800 11px/1.1 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#F2CF62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ds-dbc .k span{color:#C9C2B5;letter-spacing:0;text-transform:none;font-weight:600;margin-left:6px}' +
      '.ds-dbc .n{font:400 18px/1.05 var(--ds-font-display,"Pickathon 2014"),sans-serif!important;text-transform:uppercase;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.ds-dbc .s{font:500 14px/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#C9C2B5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.ds-dbc button.b{flex:none;width:44px;height:44px;display:grid;place-items:center;padding:0;border:0;background:none;color:#F2EDE3;cursor:pointer;border-radius:50%}.ds-dbc button.b:hover{background:rgba(242,237,227,.1)}.ds-dbc button.b svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
      '.ds-dbc button.pp{width:50px;height:50px;box-shadow:inset 0 0 0 2px #F2EDE3}.ds-dbc button.b[aria-pressed=true]{color:#F2CF62}.ds-dbc i.sep{width:1px;height:32px;background:rgba(242,237,227,.18);margin:0 4px}' +
      B + ' .ds-dbc .n{font-family:"Pickathon 2014","Bricolage Grotesque",Impact,sans-serif!important;font-size:19px!important}' +
      '.ds-dbc .pr{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(242,237,227,.12)}.ds-dbc .pr u{position:absolute;left:0;top:0;bottom:0;background:#F2CF62}';
    document.head.appendChild(st);
  }
  var DBI = { sh: '<g data-pki="shuffle" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 7h3.6l8.8 10h4.8M3 17h3.6l2.5-2.8M12.9 9.8 15.4 7h4.8"/><path d="M17.8 4.4 20.4 7l-2.6 2.6M17.8 14.4l2.6 2.6-2.6 2.6"/></g>', pv: '<g data-pki="previous" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g>', nx: '<g data-pki="next" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g>', pa: '<g data-pki="pause" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5v14M15.5 5v14" stroke-width="4" stroke-linecap="butt"/></g>', pl: '<g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g>', q: '<path d="M4 6h12M4 12h12M4 18h8M19 15v6M16 18h6"/>', up: '<g data-pki="up" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 15l7-7 7 7"/></g>', x: '<g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g>' };
  function dbB(k, lab, cls) { return '<button type="button" class="b ' + (cls || k) + '" aria-label="' + lab + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + DBI[k] + '</svg></button>'; }
  function dbarOn() {
    if (S1) { sdDown(); return; }   /* one shelf, computer: the card goes down behind the bar */
    dbCss();
    var col = o.querySelector('.pk-vo-col'); if (!col) return;
    var bc = col.querySelector('.ds-dbc');
    if (!bc) {
      bc = document.createElement('div'); bc.className = 'ds-dbc';
      bc.innerHTML = '<button type="button" class="t" aria-label="Open the player"><span class="k"></span><span class="n"></span><span class="s"></span></button>' +
        dbB('sh', 'Shuffle', 'sh') + dbB('pv', 'Back', 'pv') + dbB('pa', 'Pause', 'pp') + dbB('nx', 'Next', 'nx') + dbB('q', 'Up next', 'q') + '<i class="sep"></i>' + dbB('up', 'Open the player', 'up') + dbB('x', 'Stop and close', 'x') + '<i class="pr"><u></u></i>';
      col.appendChild(bc); var thb = document.createElement('i'); thb.className = 'ds-dbth'; col.appendChild(thb);
      var open = function () { dbarOff(); };
      bc.querySelector('.t').onclick = open; bc.querySelector('.up').onclick = open;
      bc.querySelector('.q').onclick = function () { dbarOff(); setTimeout(function () { try { var ep = o.querySelector('.pk-dc-eps'); if (ep) ep.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) {} }, 400); };
      bc.querySelector('.sh').onclick = function () { GB.shuf = !GB.shuf; this.setAttribute('aria-pressed', GB.shuf ? 'true' : 'false'); };
      bc.querySelector('.pv').onclick = function () { step(-1); };
      bc.querySelector('.nx').onclick = function () { if (GB.shuf && Q.length > 2) { var j = i; while (j === i) j = Math.floor(Math.random() * Q.length); i = j; play(); } else step(1); };
      bc.querySelector('.pp').onclick = function () { try { phPP(); } catch (x) {} };
      bc.querySelector('.x').onclick = function () { PH._dbarX = 1; try { close(true); } catch (x) {} PH._dbarX = 0; };
    }
    try { col.scrollTop = 0; } catch (x) {}
    o.classList.add('ds-dbar');
    try { document.documentElement.classList.remove('pk-dcblur'); document.documentElement.classList.add('ds-dbar-on'); } catch (x) {}
    dbPaint();
  }
  function dbarOff() {
    if (!o) return;
    if (S1 && o.classList.contains('ds-dbar') && dskMQ()) { sdUp(); return; }
    o.classList.remove('ds-dbar');
    try { document.documentElement.classList.add('pk-dcblur'); document.documentElement.classList.remove('ds-dbar-on'); } catch (x) {}
  }
  /* the bar's first line is the list exactly as the page names it: on the Lineup the filtered title ("Country & Americana", count),
     on Watch the series and episode, on the Farm the place's list */
  function dbPaint() {
    if (S1) { sdPaint(); return; }
    var bc = o && o.querySelector('.ds-dbc'); if (!bc || !o.classList.contains('ds-dbar')) { try { document.documentElement.classList.remove('ds-dbar-on'); } catch (x) {} return; }
    var t = Q[i] || {}, rt = dbSeg(), k = '', cnt = (i + 1) + ' of ' + Q.length;
    if (rt === 'lineup') { try { var R = document.querySelector('.lx-host').shadowRoot, lt = R && R.querySelector('.lub .lub-t'); k = lt ? lt.textContent.trim() : ''; } catch (x) {} }
    if (!k) k = (shm && shm.show) || curLab || 'Now playing';
    if (/^ser:/.test((shm && shm.key) || '') && shm.y) cnt = 'S' + shm.y + ' \u00b7 E' + (i + 1);
    var kk = bc.querySelector('.k'); var kt = k + '|' + cnt; if (kk._t !== kt) { kk._t = kt; kk.textContent = k; var sp = document.createElement('span'); sp.textContent = cnt; kk.appendChild(sp); }
    var nm = t.a || t.artist || ''; if (bc.querySelector('.n').textContent !== nm) bc.querySelector('.n').textContent = nm;
    var M = {}; try { M = meta(t) || {}; } catch (x) {}
    /* a 2027 act's line is its set ("Fri 10 pm · Paddock"), plain; a filmed song is in quotes */
    var so = String(M.song || t.s || t.kick || '').replace(/^["\u201c]|["\u201d]$/g, '').trim();
    if (so && !/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*\b/i.test(so)) so = '\u201c' + so + '\u201d';
    if (bc.querySelector('.s').textContent !== so) bc.querySelector('.s').textContent = so;
    /* the small picture is our photo of the band, not the video host's frame */
    var th = t.img || t.ph || M.th || '', tb = o.querySelector('.ds-dbth'); if (tb && tb._u !== th) { tb._u = th; tb.style.backgroundImage = th ? 'url("' + String(th).replace(/"/g, '%22') + '")' : ''; tb.style.backgroundPosition = t.po || ''; }
    var pz = !!PH.paused, pb = bc.querySelector('.pp'); if (pb._pz !== pz) { pb._pz = pz; pb.querySelector('svg').innerHTML = pz ? DBI.pl : DBI.pa; pb.setAttribute('aria-label', pz ? 'Play' : 'Pause'); }
    try { var T = nowT(), D0 = (nvEl && nvEl.duration) || dur || 0; bc.querySelector('.pr u').style.width = D0 > 0 ? Math.min(100, T / D0 * 100).toFixed(2) + '%' : '0'; } catch (x) {}
  }
  setInterval(function () { try { if (o && o.classList.contains('ds-dbar')) { if (!dskMQ()) dbarOff(); else dbPaint(); } } catch (x) {} }, 500);
  function close(viaPop) {
    if (!o || o.classList.contains('pk-vo-idle')) return;
    /* Zale Dec 21 11:20-11:52 (desktop bar, mock draft 2): on Watch, the Lineup and the Farm, closing the card while it plays keeps the
       music going in a bar at the bottom of the page; the bar's X (or leaving the page) stops it */
    if (S1 && PH._dbarUser && !PH._dbarX && dskMQ() && dcOn()) { PH._dbarUser = 0; sdPut(); return; }
    if (PH._dbarUser && !PH._dbarX && dskMQ() && dcOn() && !PH.paused && /^(watch|lineup|neighborhoods|farm|places)$/.test(dbSeg())) { PH._dbarUser = 0; dbarOn(); return; }
    PH._dbarUser = 0;
    try { o.classList.remove('ds-dbar'); } catch (x) {}
    PH.dcStk = [];
    try { document.documentElement.classList.remove('pk-dcblur'); o.classList.remove('pk-vo-xonly'); } catch (x) {}
    try { (PH.bgv || []).forEach(function (v0) { if (v0.isConnected) { var p0 = v0.play(); if (p0 && p0.catch) p0.catch(function () {}); } }); PH.bgv = null; } catch (x) {}
    if (viaPop !== true && VD > 0) {
      skipApp();
      try {
        history.go(-VD);
      } catch (e) {}
    }
    VD = 0;
    VS = [];
    PH.from = null;
    try {
      if (document.fullscreenElement && o.contains(document.fullscreenElement)) document.exitFullscreen();
    } catch (x) {}
    clearTimeout(stT);
    Object.keys(engs).forEach(function (k) {
      park(engs[k]);
    });
    o.classList.remove('pk-vo', 'pk-vo-dock');
    o.setAttribute('aria-modal', 'true');
    o.classList.add('pk-vo-idle');
    fr = null;
    Q = [];
    try {
      window.dispatchEvent(new Event('pk-vo-close'));
    } catch (x) {}
    window.removeEventListener('message', onMsg);
    document.removeEventListener('keydown', key, true);
    unlock();
    try {
      if (lastF && lastF.focus && document.contains(lastF)) lastF.focus({ preventScroll: true });
    } catch (x) {}
    lastF = null;
    clearTimeout(idleT);
    idleT = setTimeout(drop, 14400000); /* Dec 11: the engines (and the sound the visitor turned on) last the whole visit, not 15 minutes */
  }
  function openSp(u) {
    try {
      window.__pkOpenMusic(u);
    } catch (x) {
      try {
        window.open(u, '_blank', 'noopener');
      } catch (y) {}
    }
  }
  /* Dec 8 (Zale): every playlist can carry a context card under its name: a short line saying what the list is. A page passes ctx={desc} (Watch passes the season text); else a list whose label matches a known kind gets one fixed line (DRAFT wording, Zale to approve). */
  var KINDS = [
    [/before they were big|seen here first/i, 'Acts we booked before they grew, as they sounded at Pickathon.'],
    [/legend/i, 'Artists whose influence and long careers shaped the music we book.'],
    [/deep cut/i, 'Acts with a real following in their own scene, loved by the people who know them.'],
  ];
  function ctxOf(label, ctx) {
    if (ctx && ctx.desc) return String(ctx.desc);
    var l = String(label || '');
    for (var k = 0; k < KINDS.length; k++) if (KINDS[k][0].test(l)) return KINDS[k][1];
    return '';
  }
  function show(list, label, nm, yr, ctx, i0) {
    /* Zale Dec 21 01:37-01:45: every card has a Back arrow that returns to the card you came from (the episode you were on), so
       remember the card that is open before another one replaces it */
    try {
      if (!PH._dcBackGo && (dcOn() || (o && o.classList.contains('pk-gb') && GB.el && !GB.el.hidden)) && o && o.isConnected && !o.classList.contains('pk-vo-idle') && !o.classList.contains('pk-vo-dock') && Q && Q.length && Q[i] && list && list.length && !(list.length === Q.length && list[0] && Q[0] && list[0].u === Q[0].u && String(label || '') === String(curLab || ''))) {
        PH.dcStk = (PH.dcStk || []).slice(-7); PH.dcStk.push({ Q: Q.slice(), i: i, lab: curLab, yr: curYr, ctx: shm });
      }
    } catch (x) {}
    /* Dec 16 19:45 (Zale: "it brings up the old player that's not even used anymore"): every play opens the one player. A list with no
       series of its own (A Concert A Day, a reel, a single clip) becomes a one-season series named by its label */
    /* Zale Dec 21 15:35: a video that belongs to a series opens as that episode, in its series and season, wherever it is tapped (Home,
       the Lineup, the Farm). Only Watch search and a timeline tap open an act's own page (those pass the act's context). Lineup & Watch
       answers which series a video is in (window.__lxSerFor); until it does, the old behavior stays */
    /* Zale Dec 22 00:10: Discoveries is a series like any other. Home's flat "Discoveries" channel list is replaced by the act's own
       Discoveries episode, opened in its season (the year) and highlighted, with the liner notes first */
    var homeDisc = ctx && ctx.chan && ctx.show === 'Discoveries' && typeof window.__lxSerFor === 'function';
    if (homeDisc) {
      var hd = null; try { var h0 = list[i0 || 0]; hd = h0 && window.__lxSerFor(h0.u, 'home', h0.a || h0.c || ''); } catch (x) { hd = null; }
      /* Dec 24 (Zale 01:36 and 02:25, iPhone: a Home card "just took me to the watch page or galaxy barn"): a Home card opens Discoveries or nothing
         else. When the Discoveries list has not arrived, __lxSerFor answers with the song's own series; that answer is refused here and
         Home's own long list (ctx.chan) plays, starting at the act tapped. */
      if (hd && hd.list && hd.list.length && hd.ctx && hd.ctx.epic) return show(hd.list, hd.label, nm, hd.yr || null, hd.ctx, hd.i0 || 0);
    }
    if (!ctx && !PH._dcBackGo && list && list.length && typeof window.__lxSerFor === 'function') {
      /* Zale 17:14: Home's band is the Discoveries series, so a tap on Home opens Discoveries at that video; elsewhere, the song's own series */
      var onHome = (String(location.hash).replace(/^#\/?/, '').split(/[\/?&]/)[0] || 'home').toLowerCase() === 'home';
      var sr = null; try { var t0 = list[i0 || 0]; sr = t0 && (onHome ? window.__lxSerFor(t0.u, 'home', t0.a || '') : window.__lxSerFor(t0.u)); } catch (x) { sr = null; }
      if (sr && sr.list && sr.list.length && sr.ctx && (!onHome || sr.ctx.epic)) return show(sr.list, sr.label, nm, sr.yr || null, sr.ctx, sr.i0 || 0);
    }
    if (!ctx && list && list.length) {
      var ay = String(yr || '').match(/\d{4}/) || String(label || '').match(/(?:19|20)\d\d/) || String((list[0] && list[0].y) || '').match(/\d{4}/);
      ctx = { key: 'q:' + (label || (list[0] && list[0].u) || ''), show: label || (list[0] && list[0].a) || 'Pickathon', y: ay ? ay[0] : '', episodes: list.length, seasons: 1, line: '', h: '', r: '', icon: '', cover: '', chan: false, link: null, auto: 1 };
    }
    if (ctx && !ctx.key) ctx.key = (ctx.chan ? 'ch:' : 'q:') + (ctx.show || label || '');   /* a list passed without a key (Home's Discoveries) still gets one, so it joins the one bar */
    curLab = label || '';
    curYr = yr || null;
    warm();
    if (!list || !list.length) return false;
    var s0 = String((list[0] && list[0].u) || '');
    if (/open\.spotify\.com\/(?:intl-[a-z]+\/)?track\//.test(s0)) {
      openSp(s0);
      return true;
    }
    css();
    blLoad();
    var wasVis = !!o && o.isConnected && o.getBoundingClientRect().height > 120 && !o.classList.contains('pk-vo-dock') && getComputedStyle(o).display !== 'none';
    /* the card that opened the player, read before the player takes focus (for the phone grow-in) */
    try { var ae0 = document.activeElement, ar0 = ae0 && ae0 !== document.body && !(o && o.contains(ae0)) ? ae0.getBoundingClientRect() : null;
      window.__pkFocusR = ar0 && ar0.width > 40 && ar0.height > 30 && ar0.width * ar0.height < innerWidth * innerHeight * 0.6 ? { top: ar0.top, left: ar0.left, right: ar0.right, bottom: ar0.bottom } : null; } catch (x) {}
    /* Zale Dec 21 00:03: on a wide screen a closed player is never reused for the next open (it kept the last band's cover and header) */
    try { if (!(o && o.isConnected && !o.classList.contains('pk-vo-idle'))) { PH.M = null; DC.k = ''; if (o) { o.classList.remove('pk-vo-cue'); [].forEach.call(o.querySelectorAll('.pk-vo-cv'), function (n) { n.remove(); }); } } } catch (x) {}   /* a fresh open never paints the last band's name or notes */
    var live = !!o && o.isConnected,
      keep = live && !o.classList.contains('pk-vo-idle');
    clearTimeout(idleT);
    Q = list.slice();
    if (Q.length === 1 && !nm) Q = Q.concat(more(Q[0]));
    i = i0 > 0 && i0 < Q.length ? i0 : 0; PH._pick = i0 != null;
    /* Dec 18 (Zale): resume where you left off. Opening the same series again (no episode picked) starts at the episode and second you
       stopped at; a finished episode starts the next one */
    RS = null;
    try {
      if (i0 == null && ctx && ctx.key && !/^lu/.test(ctx.key)) {
        var rs0 = JSON.parse(localStorage.getItem('pk-res-' + ctx.key) || 'null');
        if (rs0 && rs0.u && Date.now() - (rs0.at || 0) < 1000 * 60 * 60 * 24 * 60) {
          for (var r0 = 0; r0 < Q.length; r0++) if (Q[r0] && Q[r0].u === rs0.u) { i = r0; if (rs0.t > 20) RS = { u: rs0.u, t: rs0.t }; break; }
        }
      }
    } catch (x) {}
    er = 0;
    if (!keep) {
      lastF = document.activeElement;
      lock();
      if (!NOHP) hpush();   /* Dec 10 (Zale: system back only): opening the player is a history step, so Back closes it */
    }
    if (live) {
      o.classList.remove('pk-vo-idle');
      o.classList.add('pk-vo');
      Array.prototype.slice.call(col.children).forEach(function (n) {
        if (n !== box && !(S1 && dskMQ() && /pk-dc-(tb|pb)/.test(n.className))) n.remove();   /* the card's corner buttons and its slim header stay for the next act (they were built once and lost on the second open) */
      });
    } else {
      o = document.createElement('div');
      o.className = 'pk-vo';
      o.setAttribute('role', 'dialog');
      o.setAttribute('aria-modal', 'true');
      col = document.createElement('div');
      col.className = 'pk-vo-col';
      box = document.createElement('div');
      box.className = 'pk-vo-fr';
      var g = document.createElement('div');
      g.className = 'pk-vo-g';
      g.setAttribute('aria-hidden', 'true');
      box.appendChild(g);
      /* Dec 15 00:08 (Zale: "it needs to look like a continuous movie player ... not glitchy"): one cover over the frame. Switching videos
         it shows the next video's picture at once and fades away only when the host says the video is really playing, so you never see
         the old frame jump, a black box or the host's loading screen. Paused or ended, it covers the host's "more videos" strip with
         our own play ring (YouTube has no way to turn that strip off). */
      /* Dec 17 22:30 (Zale: "make it feel kinetic"): from the tap until the video really plays, one turning ring around the play mark,
         so nobody thinks it froze and taps again */
      var spn = document.createElement('i');
      spn.className = 'pk-vo-spn';
      spn.setAttribute('aria-hidden', 'true');
      spn.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>';
      box.appendChild(spn);
      covEl = document.createElement('div');
      covEl.className = 'pk-vo-cov';
      covEl.setAttribute('aria-hidden', 'true');
      covEl.innerHTML = '<i class="pk-vo-covp"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg></i>';
      /* Dec 16 (Zale 17:59-18:04, one player): paused or not yet started, our intro sits on the frame with previous · play · next */
      ['prev', 'next'].forEach(function (d) {
        var nb = document.createElement('button');
        nb.type = 'button';
        nb.className = 'pk-vo-covn ' + d;
        nb.setAttribute('aria-label', d === 'prev' ? 'Previous' : 'Next');
        nb.innerHTML = d === 'prev' ? '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><g data-pki="previous" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g></svg>' : '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><g data-pki="next" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g></svg>';
        nb.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          step(d === 'prev' ? -1 : 1);
        });
        covEl.appendChild(nb);
      });
      covEl.addEventListener('click', function (e) {
        if (!covEl.classList.contains('pz')) return;
        e.preventDefault();
        e.stopPropagation();
        if (stalled()) covKick(); else { covResume(); gbSync(); }
      });
      box.appendChild(covEl);
      scrMake();
      sndEl = document.createElement('button');
      sndEl.type = 'button';
      sndEl.className = 'pk-vo-snd';
      sndEl.innerHTML =
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><g data-pki="sound" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 9.5v5H7l5 4.2V5.3L7 9.5z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.3 6.5a7.8 7.8 0 0 1 0 11"/></g></svg>Tap for sound';
      sndEl.hidden = true;
      sndEl.onclick = unmute;
      box.appendChild(sndEl);
      /* Zale 23:17 (laptop): once sound was on there was no way to turn it off. On a wide screen a small speaker button sits in the frame
         while sound plays; it mutes every engine for the visit, and Tap for sound brings it back */
      var mtEl = document.createElement('button');
      mtEl.type = 'button'; mtEl.className = 'pk-vo-mt'; mtEl.setAttribute('aria-label', 'Mute');
      mtEl.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><g data-pki="sound" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 9.5v5H7l5 4.2V5.3L7 9.5z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.3 6.5a7.8 7.8 0 0 1 0 11"/></g></svg>';
      mtEl.onclick = function (e) { e.stopPropagation(); muteAll(); };
      box.appendChild(mtEl);
    }
    o.setAttribute('aria-label', label ? 'Pickathon Radio · ' + label : 'Video');
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'pk-vo-x';
    x.textContent = '✕';
    x.setAttribute('aria-label', 'Close video');
    x.onclick = close;
    var low = document.createElement('div');
    low.className = 'pk-vo-low';
    shm = ctx && ctx.show ? ctx : null;
    if (o) o.classList.toggle('pk-vo-shm', !!shm);
    if (o) o.classList.toggle('pk-vo-wide', !!shm && list && list.length > 5);   /* Zale Dec 9: a season with more than 5 episodes runs its row the full width */
    var plEl = document.createElement('div');
    plEl.className = 'pk-vo-pl';
    plEl.textContent = shm ? '' : label || '';
    low.appendChild(plEl);
    if (shm) {
      low.appendChild(showHead(shm, yr));
      low.appendChild(dkMake());   /* Dec 13: the desktop liner card */
    } else {
      DK.el = null;
      var cx = ctxOf(label, ctx);
      if (cx) {
        var cp = document.createElement('p');
        cp.className = 'pk-vo-ctx';
        cp.textContent = cx;
        low.appendChild(cp);
      }
    } /* Dec 2 22:25 (Zale): the player says what this playlist is */
    /* Dec 8 (Zale): Watch seasons pass yr={ys:[years],cur,pick(y)->{list,label,yr}}; a year strip lets a viewer move to another season without closing. A tap on it is permission for sound. */ if (
      !shm &&
      yr &&
      yr.ys &&
      yr.ys.length > 1
    ) {
      var yb = document.createElement('div');
      yb.className = 'pk-vo-yrs';
      yb.setAttribute('role', 'group');
      yb.setAttribute('aria-label', 'Seasons');
      yr.ys.forEach(function (y) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = y;
        b.setAttribute('aria-pressed', String(y === yr.cur));
        b.onclick = function () {
          if (y === yr.cur) return;
          var r = null;
          try {
            r = yr.pick(y);
          } catch (e) {}
          if (r && r.list && r.list.length) {
            sessMuted = false;
            show(r.list, r.label, true, r.yr, r.ctx);
          }
        };
        yb.appendChild(b);
      });
      low.appendChild(yb);
    }
    kickEl = document.createElement('div');
    kickEl.className = 'pk-vo-kick';
    epEl = document.createElement('div');
    epEl.className = 'pk-vo-ep';
    epEl.hidden = !shm;
    nameEl = document.createElement('h2');
    nameEl.className = 'pk-vo-name';
    songEl = document.createElement('p');
    songEl.className = 'pk-vo-song';
    blEl = document.createElement('p');
    blEl.className = 'pk-vo-bl';
    capEl = document.createElement('div');
    capEl.className = 'pk-vo-cap';
    ticksEl = document.createElement('div');
    ticksEl.className = 'pk-vo-ticks';
    ticksEl.hidden = Q.length < 2;
    for (var ti = 0; ti < Q.length && ti < 80; ti++) {
      (function (n) {
        var e = document.createElement('i');
        ticksEl.appendChild(e);
      })(ti);
    }
    var rowEl = document.createElement('div');
    rowEl.className = 'pk-vo-row';
    cntEl = document.createElement('span');
    cntEl.className = 'pk-vo-cnt';
    navEl = document.createElement('div');
    navEl.className = 'pk-vo-nav';
    navEl.hidden = Q.length < 2;
    var pv = document.createElement('button');
    pv.type = 'button';
    pv.textContent = 'Back';
    pv.onclick = function () {
      sessMuted = false;
      step(-1);
    };
    var nx = document.createElement('button');
    nx.type = 'button';
    nx.className = 'nx';
    nx.textContent = 'Next song';
    nx.onclick = function () {
      sessMuted = false;
      step(1);
    }; /* Dec 2 (Zale): a tap is permission for sound, so the song it starts plays with sound */
    navEl.appendChild(pv);
    navEl.appendChild(nx);
    rowEl.appendChild(cntEl);
    rowEl.appendChild(navEl);
    upLab = document.createElement('div');
    upLab.className = 'pk-vo-upl';
    upLab.textContent = shm
      ? (shm.run ? shm.run : (shm.artist ? 'Pickathon ' : 'Season ') + (shm.y || '')) + ' · ' + Q.length + (shm.artist ? (Q.length === 1 ? ' video' : ' videos') : Q.length === 1 ? ' episode' : ' episodes') + (shm.cr ? ' · ' + shm.cr : '')
      : 'Up next';
    upEl = document.createElement('div');
    upEl.className = 'pk-vo-up' + (shm ? ' pk-vo-eps' : '');
    clsEl = document.createElement('div');
    clsEl.className = 'pk-vo-cls';
    whoEl = document.createElement('div');
    whoEl.className = 'pk-vo-who';
    whoEl.appendChild(nameEl);
    whoEl.appendChild(songEl);
    low.appendChild(kickEl);
    low.appendChild(epEl);
    low.appendChild(clsEl);
    low.appendChild(whoEl);
    low.appendChild(blEl);
    low.appendChild(capEl);
    low.appendChild(ticksEl);
    low.appendChild(rowEl);
    var uw = document.createElement('div');
    uw.className = 'pk-vo-upw';
    uw.appendChild(upLab);
    uw.appendChild(upEl);
    (box.parentNode === col ? col.insertBefore(x, box) : col.appendChild(x));
    /* Dec 14 01:49 (Zale: "can you do both?"): sideways, a Full screen button beside the X where the browser allows a page to go full
       screen (Android, iPad, computers). iPhone Safari does not let a page do it; there the video's own full-screen button does, and
       the installed app has no Safari bar at all. */
    var fsOK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(box.requestFullscreen || box.webkitRequestFullscreen);
    if (fsOK) {
      var fsb = document.createElement('button');
      fsb.type = 'button';
      fsb.className = 'pk-vo-fs';
      fsb.setAttribute('aria-label', 'Full screen');
      fsb.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><g data-pki="full_screen" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M4 9V6.5L6.5 4H9M15 4h2.5L20 6.5V9M20 15v2.5L17.5 20H15M9 20H6.5L4 17.5V15"/></g></svg>';
      fsb.onclick = function () {
        try {
          if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
          else (box.requestFullscreen || box.webkitRequestFullscreen).call(box);
        } catch (e) {}
      };
      (box.parentNode === col ? col.insertBefore(fsb, box) : col.appendChild(fsb));
    }
    if (castOK()) {
      castLoad();
      var cl = document.createElement('google-cast-launcher');
      cl.className = 'pk-vo-cst';
      cl.setAttribute('aria-label', 'Play on TV');
      (box.parentNode === col ? col.insertBefore(cl, box) : col.appendChild(cl));
    }
    /* Dec 15 (smoothness pass, Zale: "switched seasons and it didn't play"): the video box stays where it is when a new list opens.
       Re-appending it moved it in the page, and moving a frame reloads it: the video restarted from its old address, the switch
       command was lost, and 2.6 s later a fresh frame was built (a black blink, then the cover again). */
    if (box.parentNode !== col) col.appendChild(box);
    stripEl = document.createElement('div');
    stripEl.className = 'pk-vo-strip';
    stripEl.hidden = true;
    col.appendChild(stripEl);
    col.appendChild(low);
    col.appendChild(uw);
    if (!live) {
      o.appendChild(col);
      o.addEventListener('click', function (e) {
        if (e.target === o && !o.classList.contains('pk-vo-dock')) close();
      });
      document.body.appendChild(o);
    }
    window.addEventListener('message', onMsg);
    document.addEventListener('keydown', key, true);
    o.tabIndex = -1;
    try {
      phBuild();
    } catch (e) {}
    if (!wasVis) { if (s1On()) s1Rise(); else phGrow(); }
    try {
      o.focus({ preventScroll: true });
    } catch (e) {}
    /* Dec 12 20:15 (Zale: a series opens like a year page): on a phone a series can arrive cued: its cover photo fills a taller opening
       with the play ring, the episodes peek below, nothing plays until the ring or an episode is tapped */
    /* Dec 17 14:01 (Zale picked "silent loop, then you tap"): a series opened fresh from Watch (phone or desktop) opens cued: the season's silent clip (or its picture) under one Play; the first tap plays with sound. A season picked inside an
       open player, or a chosen video, plays at once. */
    var cueD = !live && !(i0 > 0) && ctx && /^ser:/.test(ctx.key || '');
    /* Dec 18 23:02-23:40 (Zale, desktop Farm): a place opens the desktop card on the place itself: its photos rotate slowly where the
       video goes, each captioned with who played and the year; nothing plays until a set (or the ring) is picked. Everything behind the
       card blurs and dims so the card is the only sharp thing, and the card carries only an X (back arrow leaves, X closes a layer). */
    __dsT(document.documentElement, 'pk-dcblur', !!(ctx && ctx.blur && !phMob()));
    /* Dec 18 23:32 (Zale: Geese kept animating behind the Goth Babe card): the page's silent clips stop while the card is up, and go on
       when it closes */
    try {
      if (!PH.bgvT) PH.bgvT = setInterval(function () {
        if (!o || o.classList.contains('pk-vo-idle') || phOn()) return;
        var R1 = [document], lh1 = document.getElementById('lx-host') || document.querySelector('.lx-host');
        if (lh1 && lh1.shadowRoot) R1.push(lh1.shadowRoot);
        R1.forEach(function (r1) { r1.querySelectorAll('video').forEach(function (v1) { if (!o.contains(v1) && !v1.paused) { try { v1.pause(); (PH.bgv = PH.bgv || []).push(v1); } catch (x) {} } }); });
      }, 400);
      if (!PH.bgv) {
        PH.bgv = [];
        var R0 = [document], lh0 = document.getElementById('lx-host') || document.querySelector('.lx-host');
        if (lh0 && lh0.shadowRoot) R0.push(lh0.shadowRoot);
        R0.forEach(function (r0) { r0.querySelectorAll('video').forEach(function (v0) { if (!o.contains(v0) && !v0.paused) { try { v0.pause(); PH.bgv.push(v0); } catch (x) {} } }); });
      }
    } catch (x) {}
    o.classList.toggle('pk-vo-xonly', !!(ctx && ctx.xonly));
    /* Dec 19 (Zale): on the 2027 Lineup the band's page opens straight away under the video (no pull-up step) */
    if (ctx && (ctx.key === 'lu27' || /^lu\d{4}$/.test(ctx.key || '')) && phOn() && !dcOn() && !gbOn()) setTimeout(function () { try { if (PH.ln && !PH.ln.classList.contains('open') && PH.k) { phLiner(true); phBar(); } } catch (x) {} }, 600);
    /* Zale 01:21 (Woods 2022 opened on the summer's poster): only a place's photo set is a cover; a series' one poster never stands in
       for the episode, which opens on its own picture */
    if (ctx && Array.isArray(ctx.cover) && ctx.cover.length && !phMob() && (!(i0 > 0) || ctx.xonly)) phCover(ctx);
    /* Dec 20 audit: on a phone a Watch series already had its glass card (Lineup & Watch's series page), so its play goes straight to the
       glass band card, playing, never the old cued player (the series' play disc is the visitor's tap) */
    /* Dec 20 11:53 (Zale: "you clicked on the series to watch it and that's the first tap"): a Watch series episode works like the
       Lineup: the tap opens the glass band card and quietly loads the video; the card's play is the second tap and starts it with sound */
    /* Dec 20 15:16-15:20 (Zale, R017): Watch and past summers are archive: you came to watch, so the tile's tap opens the band and
       starts the video right away (pause brings back the full photo to read). The 2027 Lineup and the Farm are what's ahead: the tap
       opens the band on its photo, nothing plays, no player bar; play is on the photo. */
    /* Dec 23 12:22 (Zale, cover click rule A5): "a name goes to that act's page in the series and does not play. Only the photo or the
       play ring plays." ctx.noplay opens the act the way the 2027 Lineup does (on its photo, nothing playing), in any series. A tile,
       the photo and the ring keep R017. The caller sets it through window.__pkQuietNext() just before it opens the act. */
    else if (ctx && ctx.noplay && gbOn()) gbOpen();
    else if (ctx && ctx.noplay && S1 && dskMQ() && i0 != null && !PH._rest && !(Q[i] || {}).still) phCue(ctx);
    else if (ctx && ctx.noplay && phOn()) phCue(ctx);
    else if (ctx && ctx.key !== 'lu27' && !/^(plc|place|placeyr):/.test(ctx.key || '') && gbOn()) { gbOpen(); if (!PH._rest) gbPlayGo(); }   /* archive plays on tap (R017): every list but the 2027 Lineup and the Farm */
    /* one shelf, computer: the same rule as the phone (R017): an archive video plays on the tap; the 2027 Lineup and the Farm open on their photo */
    else if (S1 && dskMQ() && ctx && i0 != null && !PH._rest && (ctx.key === 'lu27' || /^(plc|place|placeyr):/.test(ctx.key || '')) && !(Q[i] || {}).still) phCue(ctx);
    else if (S1 && dskMQ() && ctx && i0 != null && !PH._rest && ctx.key !== 'lu27' && !/^(plc|place|placeyr):/.test(ctx.key || '') && !(Q[i] || {}).still) { if (GB.el) gbOff(); play(); }
    else if (ctx && (ctx.cue || cueD) && phOn()) phCue(ctx);
    /* Dec 19 (glass pattern): a band from a lineup opens on its glass card; nothing plays until the card's play is tapped */
    else if (gbOn()) gbOpen();
    else { if (GB.el) gbOff(); play(); }
    return true;
  }
  /* Dec 16 (Zale): the intro on the picture, Episode N, the band, the song; the series name is already in the bar under the video.
     It opens a series (cue) and comes back over our own Vimeo video when it is paused (YouTube's embed terms keep its own controls
     visible, so a YouTube video is never covered). */
  function phIntro(ix) {
    var E = meta(Q[ix] || {}),
      t = phEl('div', 'pk-vo-cvt');
    t.appendChild(phEl('span', 'k', 'Episode ' + (ix + 1)));
    var w = phEl('span', 'w');
    if (E.a) w.appendChild(phEl('i', '', E.a));
    if (E.song && !/^pt\.? ?\d+$/i.test(E.song)) w.appendChild(phEl('em', '', '\u201c' + E.song + '\u201d'));   /* songs in quotes everywhere */
    t.appendChild(w);
    return t;
  }
  /* the silent preview clips (Video Catalog), by video: lx/pv_clips.json from tools/desk_card/pv_index.py */
  var PVC = null;
  function pvLoad() {
    if (!PVC) { PVC = fetch('lx/pv_clips.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); PVC.then(function (d) { PVC._d = d || {}; }); }
    return PVC;
  }
  function pvKey(u) {
    u = String(u || '');
    var m = u.match(/(?:youtu\.be\/|[?&]v=|youtube\.com\/embed\/)([\w-]{11})/);
    if (m) return 'Y' + m[1];
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
    return m ? 'V' + m[1] + (m[2] ? '/' + m[2] : '') : '';
  }
  try { pvLoad(); } catch (x) {}
  /* where the last tap landed, for the player's grow-in on phones */
  if (!window.__pkTapRec) {
    window.__pkTapRec = 1;
    document.addEventListener('pointerdown', function (e) {
      try {
        var el = e.target && e.target.closest ? e.target.closest('button,a,[role=button],[data-pv],li,article,figure') || e.target : e.target;
        var r = el.getBoundingClientRect();
        if (r.width > 40 && r.height > 30 && r.width * r.height < innerWidth * innerHeight * 0.6) window.__pkLastTap = { t: Date.now(), r: { top: r.top, left: r.left, right: r.right, bottom: r.bottom } };
      } catch (x) {}
    }, true);
  }
  /* loops the clip on the cued opening: muted, no controls, over the episode's own picture (same song, Zale Dec 7 17:30) */
  function phCueClip(cv, nm) {
    if (!nm || !cv.isConnected) return;
    try { if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return; } catch (x) {}
    var v = document.createElement('video');
    v.className = 'pk-vo-cvv';
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true; v.setAttribute('playsinline', '');
    v.loop = true; v.setAttribute('aria-hidden', 'true'); v.setAttribute('disablepictureinpicture', ''); v.tabIndex = -1;
    var im = cv.querySelector('img');
    if (im && im.style.objectPosition) v.style.objectPosition = im.style.objectPosition;
    v.addEventListener('playing', function () { v.classList.add('on'); });
    v.src = 'tools/lineup_2027_r1/previews/' + nm + '.mp4';
    cv.insertBefore(v, im ? im.nextSibling : cv.firstChild);
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (x) {}
  }
  function phCue(c) {
    o.classList.add('pk-vo-cue');
    var cv = phEl('div', 'pk-vo-cv');
    /* the opening sits on an episode that has a clip, when the season has one (the picture, intro and clip are the same song) */
    var cl = null;
    if (PVC && PVC._d) {
      var D0 = PVC._d, k0 = D0[pvKey((Q[i] || {}).u)];
      if (k0) cl = k0;
      else if (PH._pick) cl = null;   /* Dec 22: a tapped episode opens on itself, never on a neighbor that has a clip (Discoveries' first tile opened Leon Bridges) */
      else for (var qq = 0; qq < Q.length; qq++) { var kq = D0[pvKey(Q[qq].u)]; if (kq) { i = qq; cl = kq; break; } }
    }
    /* Dec 16 (Zale: "make sure you have the right episodes in the right season in the right series 100%"): the thumbnail and the intro
       come from the episode that will play (Q[i]), never from the series' cover photo, so the picture, the band, the song and the
       Episode number always match the "Now playing" tile. */
    var E = meta(Q[i] || {}),
      po = (Q[i] || {}).po;
    if (E.th) {
      var im = document.createElement('img');
      im.alt = '';
      im.src = (Q[i] || {}).big || E.th;
      if (po) im.style.objectPosition = po;
      cv.appendChild(im);
    }
    var t = phIntro(i);
    phSync(Q[i]);
    cv.appendChild(t);
    var r = phEl('button', 'pk-vo-cvr');
    r.type = 'button';
    r.setAttribute('aria-label', 'Play ' + (c.show || ''));
    r.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5v11l9-5.5z" fill="#fff"/></svg>';
    r.onclick = function (e) {
      e.preventDefault();
      play();
    };
    cv.appendChild(r);
    if (Q.length > 1) ['prev', 'next'].forEach(function (d) {
      var nb = phEl('button', 'pk-vo-covn ' + d);
      nb.type = 'button';
      nb.setAttribute('aria-label', d === 'prev' ? 'Previous' : 'Next');
      nb.innerHTML = d === 'prev' ? '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><g data-pki="previous" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g></svg>' : '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><g data-pki="next" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g></svg>';
      nb.onclick = function (e) {
        e.preventDefault();
        e.stopPropagation();
        phUncue();
        step(d === 'prev' ? -1 : 1);
      };
      cv.appendChild(nb);
    });
    box.appendChild(cv);
    PH.paused = true;
    var ix0 = i, pp0 = box.querySelector('[data-dc="pp"]');
    if (pp0) { pp0._pz = true; pp0.setAttribute('aria-label', 'Play'); pp0.innerHTML = dcSvg('pl'); }
    if (cl) phCueClip(cv, cl);
    else if (!(PVC && PVC._d)) pvLoad().then(function (d) {
      /* the clips arrived after the opening was drawn: draw it again on the episode that has one (same song, same picture) */
      if (!cv.isConnected || i !== ix0 || !o.classList.contains('pk-vo-cue')) return;
      d = d || {}; PVC._d = d;
      if (!Q.some(function (q) { return d[pvKey(q.u)]; })) return;
      cv.remove();
      phCue(c);
      try { if (upEl) epMark(); } catch (x) {}
    });
  }
  function phCover(c) {
    o.classList.add('pk-vo-cue');
    /* Zale Dec 21 00:03: a series cover given as one picture (a string) threw here and left the last band's card on screen */
    var CVL = Array.isArray(c.cover) ? c.cover : (c.cover ? [{ src: String(c.cover) }] : []);
    var cv = phEl('div', 'pk-vo-cv pk-vo-pcv'), L = CVL.slice(0, 12), k = 0, ims = [];
    L.forEach(function (p, n) {
      var im = document.createElement('img');
      im.alt = '';
      im.decoding = 'async';
      if (n > 1) im.loading = 'lazy';
      im.src = p.src;
      if (p.po) im.style.objectPosition = p.po;
      if (!n) im.className = 'on';
      cv.appendChild(im);
      ims.push(im);
    });
    var cap = phEl('span', 'cap', (L[0] && L[0].cap) || '');
    cv.appendChild(cap);
    /* Dec 18 23:25 (Zale): no play ring on the place's photos: they are past summers, and the place doesn't play old video as its
       2027 channel; a video starts only when a 2027 set is clicked in the schedule. */
    box.appendChild(cv);
    PH.paused = true;
    if (L.length > 1) {
      var tm = setInterval(function () {
        if (!cv.isConnected) { clearInterval(tm); return; }
        ims[k].classList.remove('on');
        k = (k + 1) % ims.length;
        ims[k].classList.add('on');
        cap.textContent = L[k].cap || '';
      }, 5200);
    }
    if (!document.getElementById('pk-pcv-css')) {
      var st = document.createElement('style');
      st.id = 'pk-pcv-css';
      var P = '.pk-vo:not(#pkz#pkz)';
      st.textContent = [
        P + ' .pk-vo-pcv{position:absolute!important;inset:0!important;z-index:6!important;background:#15110F!important;overflow:hidden!important;display:block!important}',
        P + ' .pk-vo-pcv>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.4s ease;transform:none}',
        P + ' .pk-vo-pcv>img.on{opacity:1}',
        P + ' .pk-vo-pcv:after{content:"";position:absolute;inset:auto 0 0 0;height:38%;background:linear-gradient(transparent,rgba(12,10,11,.62));pointer-events:none}',
        P + ' .pk-vo-pcv>.cap{position:absolute;left:28px;bottom:22px;z-index:2;font:600 15px/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#F2EDE3;text-shadow:0 1px 8px rgba(0,0,0,.5)}',
        P + ' .pk-vo-pcv>.pk-vo-cvr{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:2.5px solid #F2CF62;background:rgba(21,17,15,.35);color:#F2CF62;display:grid;place-items:center;z-index:2;cursor:pointer;padding:0}',
        P + ' .pk-vo-pcv>.pk-vo-cvr svg{width:28px;height:28px;margin-left:3px}',
        'html.pk-dcblur body>*:not(.pk-vo):not(script):not(style):not(link){filter:blur(14px) brightness(.4) saturate(.8)!important;transition:filter .3s ease}',
        'html.pk-dcblur .pk-vo.pk-vo-dc::before{background:transparent!important}',
        'html.pk-dcblur .pk-vo.pk-vo-dc{background:transparent!important}',
        'html.pk-dcblur .pk-vo:not(.pk-vo-dc){background:rgba(12,10,11,.35)!important}',
        '.pk-vo.pk-vo-xonly .pk-vo-bk{display:none!important}',
        '.pk-vo.pk-vo-xonly:not(#pkz#pkz#pkz) .pk-vo-x{left:16px!important;right:auto!important;top:16px!important}'
      ].join('');
      document.head.appendChild(st);
    }
  }
  function phUncue() {
    o.classList.remove('pk-vo-cue');
    var cv = box && box.querySelector('.pk-vo-cv');
    if (cv) {
      cv.style.transition = 'opacity .3s';
      cv.style.opacity = '0';
      cv.style.pointerEvents = 'none';
      setTimeout(function () { if (cv.parentNode) cv.remove(); }, 320);
    }
    try {
      o.scrollTop = 0;
      window.scrollTo(0, 0);
    } catch (e) {}
    requestAnimationFrame(phVH);
    setTimeout(phVH, 300);
    try {
      phSync(Q[i]);
    } catch (e) {}
  }
  /* Dec 12 (Zale, Dec 11 22:14-23:48): the phone player. One pattern for Watch, the artist player and the 2027 Lineup page.
     Pinned at the top: the video (band and song only, the site's back arrow top left, a handle to pull it down into the dock) and the
     context bar under it (series lockup, "Episode 2 of 20", the square season button, that summer's four stripe colors on its edge).
     The WHOLE bar is the switcher: it opens the series view with one picture card per season and "Also playing this".
     Episodes scroll beneath, 2 across. The liner-notes shelf waits at the bottom and pulls up into the artist's liner notes;
     a set tapped there plays and the bar becomes the artist's playlist. Desktop keeps the Dec 9 two-column player. */
  var PH = { cb: null, ss: null, shf: null, ln: null, lnH: null, cap: null, capT: 0, k: '', M: null, tm: {}, from: null },
    LNC = null,
    LNF = {};
  function phMQ() {
    try {
      return window.matchMedia('(max-width:899px) and (min-height:521px)').matches;
    } catch (e) {
      return false;
    }
  }
  /* Dec 15 20:00 (Zale OK, design_studio-314): desktop and tablet landscape use the same pieces as the phone, laid out side by side:
     video large on the left with the now-playing row and Up next under it, the liner notes as a 440px column on the right that
     scrolls on its own. Nothing drawers up. Tablet portrait keeps the phone layout. */
  function dskMQ() {
    try {
      return window.innerWidth >= 900 && window.innerHeight >= 521 && window.innerWidth > window.innerHeight;
    } catch (e) {
      return false;
    }
  }
  function phAny() {
    return phMQ() || (window.innerHeight >= 521 && window.innerWidth > 899 && window.innerWidth <= 1100 && window.innerHeight > window.innerWidth) || dskMQ();
  }
  /* Dec 19 (Zale 10:48): a summer's lineup is about the band, like the 2027 Lineup: same now-playing look, its own playlist name */
  function luNP() { return !!(shm && (shm.key === 'lu27' || /^lu\d{4}$/.test(shm.key || ''))); }
  function phMob() {
    return phAny() && !dskMQ();
  }
  function dskOn() {
    return !!o && o.classList.contains('pk-vo-dsk');
  }
  function phOn() {
    return !!o && o.classList.contains('pk-vo-ph');
  }
  function phEl(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  }
  var PHV = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="down" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 9l7 7 7-7"/></g></svg>';
  (function () {
    var s0 = document.createElement('style');
    s0.textContent = '.pk-vo:not(.pk-vo-dsk) .pk-vo-shf .pk-vo-nxd{display:none!important}.pk-vo:not(.pk-vo-dsk) .pk-vo-cb>img.lg{display:none!important}';
    (document.head || document.documentElement).appendChild(s0);
  })();
  /* Dec 16 (Zale 17:44-18:08): ONE PLAYER EVERYWHERE (spec: work/design_studio/year_page_fixes_dec16_draft1.md, "ONE PLAYER EVERYWHERE").
     Phone: video on top, the bar, the tiles; no pull-up shelf; the playing tile carries Liner notes, which open under the video and
     close with an X. Desktop: the list column on the LEFT (500px: bar, tiles), the video fills the right; Liner notes cover the list
     column. Our intro with previous · play · next sits on the video before it starts and whenever it is paused. */
  function oneCss() {
    if (document.getElementById('pk-vo-one-css')) return;
    var s = document.createElement('style'),
      A = '.pk-vo.pk-vo-ph.pk-one',
      M = '.pk-vo.pk-vo-ph.pk-one:not(.pk-vo-dsk)',
      P = '.pk-vo.pk-vo-ph.pk-vo-dsk.pk-one',
      D = '"Pickathon 2014",sans-serif';
    s.id = 'pk-vo-one-css';
    s.textContent = [
      /* both: no shelf, no drag handle on the notes, no controls in the notes header (they live on the video) */
      /* Dec 16 20:35 (Zale): the phone keeps its pull-up shelf with the controls in it; only desktop drops the shelf */
      P + ' .pk-vo-shf{display:none!important}',
      P + ' .pk-vo-ln .pk-vo-hd,' + P + ' .pk-vo-lnh .ctl{display:none!important}',
      M + ' .pk-vo-lnb,' + M + ' .pk-vo-lnc{display:none!important}',
      M + ' .pk-vo-cb{position:relative!important;top:auto!important}',
      P + ' .pk-vo-lnh{position:sticky;top:0;z-index:3;display:flex!important;align-items:center;gap:12px;padding:12px 4px 12px 16px!important;background:#2B2628}',
      P + ' .pk-vo-lnc{flex:none;order:-1;width:48px;height:48px;margin:0 -8px 0 -10px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:none;color:#F2EDE3;cursor:pointer}',
      A + ' .pk-vo-lnc:focus-visible{outline:2px solid #F2CF62;outline-offset:-4px}',
      /* the playing tile: dimmed, Now playing, and the Liner notes button where the ring would be */
      A + ' .pk-vo-eps>button[aria-current=true]::after{border:2px solid rgba(242,207,98,.55)!important}',
      A + ' .pk-vo-eps>button[aria-current=true] img{filter:brightness(.5)}',
      A + ' .pk-vo-lnb{position:absolute;left:50%;top:42%;z-index:6;transform:translate(-50%,-50%);display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border:1px solid #F2CF62;border-radius:999px;background:rgba(21,17,15,.72);color:#F2CF62;font:700 15px/1 Bricolage Grotesque,system-ui,sans-serif;white-space:nowrap;cursor:pointer}',
      A + ' .pk-vo-lnb:focus-visible{outline:2px solid #F2CF62;outline-offset:3px}',
      /* our controls on the video: previous and next either side of the ring, only while paused or before the start */
      '.pk-vo-covn{position:absolute;top:50%;z-index:3;width:48px;height:48px;margin-top:-24px;display:none;place-items:center;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.28);color:#fff;cursor:pointer;pointer-events:auto}',
      '.pk-vo-covn.prev{left:calc(50% - 104px)}.pk-vo-covn.next{left:calc(50% + 56px)}',
      '.pk-vo-cov.pz .pk-vo-covn,.pk-vo-cv .pk-vo-covn{display:grid}',
      '.pk-vo-cov .pk-vo-cvt{position:absolute;left:16px;right:16px;bottom:12px;z-index:2;display:flex;flex-direction:column;gap:4px;opacity:0;transition:opacity .2s}',
      '.pk-vo-cov.pz .pk-vo-cvt{opacity:1}',
      '.pk-vo-cov .pk-vo-cvt .k{font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#F2CF62}',
      '.pk-vo-cov .pk-vo-cvt .w i{display:block;font:400 28px/1 ' + D + ';font-style:normal;letter-spacing:.02em;text-transform:uppercase;color:#F4EFE6}',
      '.pk-vo-cov .pk-vo-cvt .w em{display:block;font:500 16px/1.3 Bricolage Grotesque,system-ui,sans-serif;font-style:normal;color:#E6DFD3}',
      '.pk-vo-cov.pz:before{background:linear-gradient(0deg,rgba(8,10,7,.85) 0,rgba(8,10,7,.2) 55%,rgba(8,10,7,.2) 100%)!important}',
      M + ' .pk-vo-eps{padding-bottom:calc(120px + env(safe-area-inset-bottom,0px))!important}',
      /* Dec 16 20:10 (Zale: "it doesn't scroll"): the phone player is a page; the video stays pinned on top while the tiles scroll under it */
      M + ':not(.pk-vo-dock){overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
      /* desktop: list column left, video right */
      P + '{--pkLW:500px}',
      P + ' .pk-vo-col{padding:var(--pkG) var(--pkG) var(--pkG) calc(var(--pkLW) + var(--pkG) * 2)!important;justify-content:flex-start!important}',
      P + ' .pk-vo-col::after{right:auto!important;left:calc(var(--pkLW) + var(--pkG) * 1.5)!important}',
      P + ' .pk-vo-fr{width:min(100%,calc((100vh - var(--pkG) * 2) * 16 / 9))!important}',
      P + ' .pk-vo-eh,' + P + ' .pk-vo-arr,' + P + ' .pk-vo-upw::after{display:none!important}',
      P + ' .pk-vo-cb{left:var(--pkG)!important;right:auto!important}',
      P + ' .pk-vo-upw{position:fixed!important;left:var(--pkG)!important;top:calc(var(--pkG) + 104px)!important;bottom:0!important;width:var(--pkLW)!important;flex:none!important;z-index:5}',
      P + ':has(.pk-vo-cb.l2) .pk-vo-upw,' + P + ':has(.pk-vo-cb.l2) .pk-vo-ln{top:calc(var(--pkG) + 214px)!important}',
      P + ' .pk-vo-up.pk-vo-eps:not(#pkz#pkz#pkz){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-auto-flow:row!important;grid-auto-columns:auto!important;grid-template-rows:none!important;grid-auto-rows:max-content!important;align-items:start!important;align-content:start!important;gap:12px!important;height:100%!important;overflow-x:hidden!important;overflow-y:auto!important;padding:0 0 var(--pkG)!important;scroll-snap-type:none!important}',
      P + ' .pk-vo-up.pk-vo-eps>button:not(#pkz#pkz#pkz){width:100%!important;height:auto!important;max-height:none!important;aspect-ratio:4/5!important}',
      P + ' .pk-vo-up.pk-vo-eps>.pk-vo-ym{grid-column:1/-1;align-self:start!important;padding:8px 0 0!important}',
      P + ' .pk-vo-ln{left:var(--pkG)!important;right:auto!important;top:calc(var(--pkG) + 104px)!important;width:var(--pkLW)!important;z-index:9!important;background:#2B2628!important;border-radius:8px 8px 0 0!important}',
      P + ' .pk-vo-ln .pk-vo-sb{padding:0!important}',
      P + ' .pk-vo-ln .pk-vo-lnx{padding:0 20px!important}',
      P + ' .pk-vo-ln .pk-vo-lnh:not(#pkz#pkz#pkz){display:flex!important}',
      '.pk-vo.pk-vo-dsk.pk-one .pk-vo-sh2.pk-vo-ss{left:var(--pkG)!important;right:auto!important;width:var(--pkLW)!important}'
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }
  function dskCss() {
    if (document.getElementById('pk-vo-dsk-css')) return;
    var s = document.createElement('style'), P = '.pk-vo.pk-vo-ph.pk-vo-dsk';
    s.id = 'pk-vo-dsk-css';
    /* Dec 16 (Zale 06:56, Design Studio draft 11): the phone player laid out wide. Left: the video 16:9 and this season's
       episodes as one row of 4:5 tiles under it. Right: no card, the page's own black behind a hairline; fixed series bar
       (logo, two-line title, quiet Season / year), the now-playing row with controls, then the playing artist's liner notes
       open and scrolling with a fade. The season picker is the phone's: it covers the right side under the series bar and
       the Season slot becomes its x. Tablet portrait keeps the phone layout. */
    var D = '"Pickathon 2014",sans-serif', C = P + ' .pk-vo-col', CBH = '104px', SHH = '88px';
    s.textContent = [
      P + '{--pkLW:420px;--pkG:clamp(20px,2.4vw,40px);--pkRX:calc(var(--pkLW) + var(--pkG) * 2);background:#080A07!important}',
      C + '{display:flex!important;flex-direction:column!important;box-sizing:border-box!important;height:100vh!important;height:100dvh!important;overflow:hidden!important;padding:var(--pkG) var(--pkRX) var(--pkG) var(--pkG)!important;max-width:none!important;gap:16px}',
      C + '::after{content:"";position:fixed;top:var(--pkG);bottom:var(--pkG);right:calc(var(--pkLW) + var(--pkG) * 1.5);width:1px;background:#2E2A27;pointer-events:none}',
      P + ' .pk-vo-dh,' + P + ' .pk-vo-pc,' + P + ' .pk-vo-hd,' + P + ' .pk-vo-shf>i,' + P + ' .pk-vo-strip,' + P + ' .pk-vo-low,' + P + ' .pk-vo-x,' + P + ' .pk-vo-shf .pk-vo-lnw,' + P + ' .pk-vo-shf .pk-vo-nxp,' + P + ' .pk-vo-shf::before,' + P + ' .pk-vo-shf::after,' + P + ' .pk-vo-ln .pk-vo-lnh,' + P + ' .pk-vo-arr.l{display:none!important}',
      /* left: video, then the episode row */
      P + ' .pk-vo-fr{order:1;flex:none!important;position:relative!important;top:auto!important;width:min(100%,calc((100vh - var(--pkG) * 2 - 256px) * 16 / 9))!important;height:auto!important;aspect-ratio:16/9!important;border-radius:8px!important;margin:0!important;box-shadow:none!important}',
      P + ' .pk-vo-upw{order:2;position:relative;flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important;width:100%!important;max-width:none!important;padding:0!important;box-sizing:border-box!important}',
      P + ' .pk-vo-eh{flex:none;display:flex;align-items:baseline;gap:12px;margin:0 0 10px!important;min-width:0}',
      P + ' .pk-vo-eh span{flex:none;font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif!important;letter-spacing:.14em!important;color:#F2CF62!important}',
      P + ' .pk-vo-eh p{flex:1;min-width:0;margin:0!important;font:500 15px/1.3 Bricolage Grotesque,system-ui,sans-serif!important;color:#CFC7B8!important}',
      P + ' .pk-vo-up.pk-vo-eps,' + P + ' .pk-vo-up.pk-vo-eps.pk-vo-ymr{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-flow:row nowrap!important;gap:12px!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;scroll-snap-type:x proximity!important;padding:0 72px 0 0!important;width:100%!important;max-width:none!important;box-sizing:border-box!important}',
      P + ' .pk-vo-up.pk-vo-eps::-webkit-scrollbar{display:none}',
      P + ' .pk-vo-up.pk-vo-eps>button{flex:none!important;height:100%!important;width:auto!important;min-height:0!important;max-height:340px;aspect-ratio:4/5!important;border-radius:8px!important;scroll-snap-align:start}',
      P + ' .pk-vo-up.pk-vo-eps>.pk-vo-ym{flex:none;writing-mode:horizontal-tb!important;transform:none!important;align-self:flex-end!important;padding:0 4px 12px!important;margin:0!important}',
      P + ' .pk-vo-up.pk-vo-eps>.pk-vo-ym::after{display:none}',
      P + ' .pk-vo-up.pk-vo-eps>button{position:relative!important}',
      P + ' .pk-vo-up.pk-vo-eps>button[aria-current=true]::after{content:"";position:absolute;inset:0;z-index:4;border:2px solid #F2EDE3;border-radius:8px;pointer-events:none;background:none!important;opacity:1!important}',
      P + ' .pk-vo-eps .ov u,' + P + ' .pk-vo-eps .ov s{font-size:14px!important}',
      P + ' .pk-vo-eps .ov u{letter-spacing:.08em;text-transform:uppercase;font-weight:800}',
      P + ' .pk-vo-eps .ov b:not(#pkz#pkz#pkz),' + P + ' .pk-vo-eps .ov s:not(#pkz#pkz#pkz),' + P + ' .pk-vo-eps .ov u:not(#pkz#pkz#pkz){display:block!important;-webkit-line-clamp:unset!important;overflow:visible!important;text-overflow:clip!important;white-space:normal!important;overflow-wrap:anywhere}',
      P + ' .pk-vo-eps .ov b:not(#pkz#pkz#pkz){font-size:18px!important;line-height:1.05!important}',
      P + ' .pk-vo-upw::after{content:"";position:absolute;right:0;bottom:0;top:34px;width:96px;pointer-events:none;background:linear-gradient(90deg,rgba(8,10,7,0),#080A07 80%)}',
      P + ' .pk-vo-arr.r{display:flex!important;position:absolute!important;right:4px!important;left:auto!important;top:calc(34px + (100% - 34px) / 2)!important;z-index:2;width:44px!important;height:44px!important;margin:-22px 0 0!important;border-radius:50%!important;border:1px solid #5A5254!important;background:#080A07!important;color:#F2EDE3!important;align-items:center;justify-content:center;padding:0!important}',
      /* right: fixed stack on the page black */
      P + ' .pk-vo-cb{position:fixed!important;top:var(--pkG)!important;right:var(--pkG)!important;left:auto!important;width:var(--pkLW)!important;height:' + CBH + '!important;min-height:0!important;z-index:8!important;display:flex!important;align-items:center!important;gap:16px!important;margin:0!important;padding:0 0 16px!important;border:0!important;border-bottom:1px solid #2E2A27!important;border-radius:0!important;background:#080A07!important;box-sizing:border-box!important}',
      P + ' .pk-vo-cb>img{width:56px!important;height:56px!important;flex:none;object-fit:contain}',
      P + ' .pk-vo-cb.lu.sr .q:not(#pkz#pkz#pkz){display:block!important;flex:1;min-width:0;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}',
      P + ' .pk-vo-cb.lu.sr .q i.nm:not(#pkz#pkz#pkz){display:block!important;font:400 36px/.98 ' + D + '!important;font-style:normal!important;letter-spacing:.03em!important;text-transform:uppercase!important;color:#FFFEF2!important}',
      P + ' .pk-vo-cb.lu.sr .sp:not(#pkz#pkz#pkz){flex:none;display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:2px!important;min-width:88px;min-height:0!important;height:auto!important;margin:0!important;padding:4px 0 4px 16px!important;border:0!important;border-left:1px solid #5A5254!important;border-radius:0!important;background:none!important;font:500 14px/1.2 Bricolage Grotesque,system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#CFC7B8!important}',
      P + ' .pk-vo-cb.lu.sr .sp::before{content:"Season"}',
      P + ' .pk-vo-cb.lu.sr .sp::after{content:none!important;display:none!important}',
      P + ' .pk-vo-cb.lu.sr .sp b:not(#pkz#pkz#pkz){position:relative;font:400 26px/1.1 ' + D + '!important;color:#F2CF62!important;border-bottom:2px solid #F2CF62;padding-right:20px}',
      P + ' .pk-vo-cb.lu.sr .sp b::after{content:"";position:absolute;right:2px;top:50%;margin-top:-3px;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid #F2CF62}',
      P + ' .pk-vo-cb.lu.sr .sp em{display:none!important}',
      P + ':has(.pk-vo-ss.open) .pk-vo-cb .sp{visibility:hidden}',
      P + ' .pk-vo-shf{position:fixed!important;top:calc(var(--pkG) + ' + CBH + ')!important;right:var(--pkG)!important;left:auto!important;bottom:auto!important;transform:none!important;width:var(--pkLW)!important;max-width:none!important;height:' + SHH + '!important;min-height:0!important;z-index:7!important;margin:0!important;padding:0!important;border:0!important;border-bottom:1px solid #2E2A27!important;border-radius:0!important;background:#080A07!important;box-shadow:none!important;cursor:default;display:flex!important;align-items:center;gap:12px!important;box-sizing:border-box!important}',
      P + ' .pk-vo-shf[hidden]{display:none!important}',
      P + ' .pk-vo-shf>img{width:52px!important;height:52px!important;border-radius:8px!important}',
      P + ' .pk-vo-shf .t{flex:1;min-width:0}',
      P + ' .pk-vo-shf .t b:not(#pkz#pkz){font-size:22px!important;white-space:normal!important}',
      P + ' .pk-vo-shf .pk-vo-nxd{display:block!important;font:500 14px/1.3 Bricolage Grotesque,system-ui,sans-serif!important;color:#CFC7B8!important;white-space:normal!important}',
      P + ' .pk-vo-ln{position:fixed!important;top:calc(var(--pkG) + ' + CBH + ' + ' + SHH + ')!important;right:var(--pkG)!important;bottom:0!important;left:auto!important;width:var(--pkLW)!important;max-width:none!important;height:auto!important;max-height:none!important;transform:none!important;transition:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#080A07!important;overflow:auto!important;overscroll-behavior:contain;scrollbar-width:none;visibility:visible!important;opacity:1!important;-webkit-mask-image:linear-gradient(#000 calc(100% - 80px),transparent);mask-image:linear-gradient(#000 calc(100% - 80px),transparent);padding-bottom:64px!important;box-sizing:border-box!important}',
      P + ' .pk-vo-ln::-webkit-scrollbar{display:none}',
      P + ' .pk-vo-ln:not(.open){display:none!important}',
      P + ' .pk-vo-ln .pk-vo-sb,' + P + ' .pk-vo-ln .pk-vo-lnx{background:none!important;padding:16px 0 0!important}',
      /* the 2027 Lineup on desktop: its series bar is the 2027 lockup with the Lineup's own picker under it (the sentence and the
         Lineup / Schedule switch), the same place the Season control sits for a series; then now playing and the notes */
      P + ':has(.pk-vo-cb.l2) .pk-vo-cb.l2:not(#pkz#pkz#pkz){height:214px!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:0!important;padding:0 0 12px!important}',
      P + ' .pk-vo-cb.l2>img.lg{display:block!important;width:auto!important;height:72px!important;max-width:100%;object-fit:contain;object-position:left center;margin:0 0 8px;flex:none}',
      P + ' .pk-vo-cb.l2 .q:not(#pkz#pkz#pkz){margin-top:0!important;white-space:normal!important;overflow:visible!important;height:auto!important;line-height:1.6!important}',
      P + ':has(.pk-vo-cb.l2) .pk-vo-eh{display:none!important}',
      P + ':has(.pk-vo-cb.l2) .pk-vo-shf{top:calc(var(--pkG) + 214px)!important}',
      P + ':has(.pk-vo-cb.l2) .pk-vo-ln{top:calc(var(--pkG) + 214px + ' + SHH + ')!important}',
      /* an artist's own list has no series bar: the stack moves up */
      /* Dec 16 20:00 (Zale): an artist's series keeps its series title top left like every other series */
      P + '.pk-vo-art .pk-vo-shf{top:var(--pkG)!important}',
      P + '.pk-vo-art .pk-vo-ln{top:calc(var(--pkG) + ' + SHH + ')!important}',
      /* the season picker: the phone's tiles, over the right side under the series bar; Season becomes its x */
      '.pk-vo.pk-vo-dsk .pk-vo-sh2.pk-vo-ss{position:fixed!important;top:calc(var(--pkG) + ' + CBH + ')!important;right:var(--pkG)!important;left:auto!important;bottom:0!important;width:var(--pkLW)!important;z-index:9!important;background:#080A07!important;border:0!important;border-radius:0!important;box-shadow:none!important}',
      '.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-sb{padding:18px 0 64px!important;-webkit-mask-image:linear-gradient(#000 calc(100% - 80px),transparent);mask-image:linear-gradient(#000 calc(100% - 80px),transparent)}',
      '.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-sb::before{content:"Pick a season";display:block;margin:0 0 12px;font:400 22px/1 ' + D + ';letter-spacing:.06em;text-transform:uppercase;color:#F2CF62}',
      '.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-ssh,.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-ssl,.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-stp{display:none!important}',
      '.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-sg{grid-template-columns:repeat(2,minmax(0,1fr))!important}',
      '.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-sc{border-radius:8px!important}',
      '.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-sc .bd{border-radius:50%;box-shadow:0 0 0 2px #CFC7B8}',
      '.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-sc b.y:not(#pkz#pkz){font-size:32px!important;color:#F2CF62!important;padding:2px 0 5px;border-bottom:1px solid rgba(242,207,98,.6);margin-bottom:5px}',
      '.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-sc .ct,.pk-vo.pk-vo-dsk .pk-vo-ss .pk-vo-sc .ct.w{margin:0!important;letter-spacing:0!important;text-transform:none!important;font:500 14px/1.25 Bricolage Grotesque,system-ui,sans-serif!important}',
      '.pk-vo.pk-vo-dsk .pk-vo-ssx{position:fixed!important;top:calc(var(--pkG) + 15px)!important;right:calc(var(--pkG) + 4px)!important;width:84px!important;height:58px!important;border-radius:0!important;border:0!important;border-left:1px solid #5A5254!important;display:flex!important;justify-content:flex-start!important;align-items:flex-end!important;padding:0 0 4px 14px!important;background:#080A07!important;color:#F2EDE3!important;z-index:10!important}',
      '.pk-vo.pk-vo-dsk .pk-vo-ssx svg{width:26px;height:26px}',
      '.pk-vo.pk-vo-dsk .pk-vo-ssx::before{content:"Season";position:absolute;left:16px;top:4px;font:500 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;color:#CFC7B8}',
      '.pk-vo.pk-vo-dsk .pk-vo-ss:not(.open){display:none!important}'
    ].join('');
    document.head.appendChild(s);
  }
  function phCss() {
    if (document.getElementById('pk-vo-ph-css')) return;
    var s = document.createElement('style');
    s.id = 'pk-vo-ph-css';
    var D = '"Pickathon 2014",sans-serif',
      P = '.pk-vo.pk-vo-ph';
    s.textContent = [
      '.pk-vo:not(.pk-vo-ph) .pk-vo-cb,.pk-vo:not(.pk-vo-ph) .pk-vo-sh2,.pk-vo:not(.pk-vo-ph) .pk-vo-shf,.pk-vo:not(.pk-vo-ph) .pk-vo-bk,.pk-vo:not(.pk-vo-ph) .pk-vo-dh,.pk-vo:not(.pk-vo-ph) .pk-vo-pc,.pk-vo:not(.pk-vo-ph) .pk-vo-eh{display:none!important}',
      P + '{padding:0!important;display:block;background:#080A07}',
      P + ' .pk-vo-col{display:block!important;width:100%!important;max-width:none!important;margin:0!important;padding:0 0 calc(112px + env(safe-area-inset-bottom,0px))}',
      P + ' .pk-vo-x,' + P + ' .pk-vo-low,' + P + ' .pk-vo-strip,' + P + ' .pk-vo-upl,' + P + ' .pk-vo-arr,' + P + ' .pk-vo-cst,' + P + ' .pk-vo-capov{display:none!important}',
      /* a cued series: a taller opening like a year page (the episodes peek below), no sticky, the cover photo with the play ring */
      P + '.pk-vo-cue .pk-vo-dh,' + P + '.pk-vo-cue .pk-vo-pc,' + P + '.pk-vo-cue .pk-vo-shf{display:none!important}',
      P + ' .pk-vo-cv{position:absolute;inset:0;z-index:4;background:#0e0c0c}',
      P + ' .pk-vo-cv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
      P + ' .pk-vo-cv video.pk-vo-cvv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .4s}',
      P + ' .pk-vo-cv video.pk-vo-cvv.on{opacity:1}',
      '.pk-vo .pk-vo-eps button>.pk-vo-epr:not(#pkz){top:40%;z-index:3;transform:scale(.82)}',
      /* desktop card: its own overlay already names the episode and carries the controls, so the cue keeps only the center Play */
      '.pk-vo.pk-vo-dc .pk-vo-cvt,.pk-vo.pk-vo-dc .pk-vo-covn{display:none!important}',
      '.pk-vo.pk-vo-dc .pk-vo-cvr:not(#pkz){top:46%;width:88px;height:88px;margin:-44px 0 0 -44px;border-width:2.5px;background:rgba(8,10,7,.3)}',
      '.pk-vo.pk-vo-dc .pk-vo-cvr:not(#pkz) svg{width:38px;height:38px}',
      '.pk-vo.pk-vo-dc .pk-vo-cv::after{background:linear-gradient(0deg,rgba(8,10,7,.85) 0,rgba(8,10,7,.2) 40%,rgba(8,10,7,0) 70%)}',
      P + ' .pk-vo-cv::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,10,7,.92) 0,rgba(8,10,7,.25) 45%,rgba(8,10,7,.15) 70%,rgba(8,10,7,.5) 100%)}',
      P + ' .pk-vo-cvt{position:absolute;left:16px;right:16px;bottom:12px;z-index:2;display:flex;flex-direction:column;gap:6px}',
      P + ' .pk-vo-cvt .k{font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#F2CF62}',
      P + ' .pk-vo-cvt b{font:400 40px/1 ' + D + ';letter-spacing:.02em;text-transform:uppercase;color:#F4EFE6;text-shadow:0 2px 14px rgba(0,0,0,.45)}',
      P + ' .pk-vo-cvt b:not(#pkz#pkz){display:block;font:400 44px/.98 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:#F4EFE6;text-shadow:0 2px 14px rgba(0,0,0,.5)}',
      P + ' .pk-vo-cvt .w{display:flex;flex-direction:column;gap:2px;margin-top:2px}',
      P + ' .pk-vo-cvt .w i:not(#pkz#pkz){font-size:22px!important}',
      P + ' .pk-vo-cvt .w i:not(#pkz#pkz){font:400 22px/1.05 ' + D + '!important;font-style:normal!important;letter-spacing:.03em;text-transform:uppercase;color:#F4EFE6}',
      P + ' .pk-vo-cvt .w em{font:500 16px/1.3 Bricolage Grotesque,system-ui,sans-serif;font-style:normal;color:#D8D2C6}',
      P + ' .pk-vo-cvr{position:absolute;left:50%;top:40%;z-index:2;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:3px solid #fff;background:rgba(8,10,7,.25);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
      P + ' .pk-vo-cvr svg{width:30px;height:30px;margin-left:4px}',
      P + ' .pk-vo-fr{position:sticky!important;top:env(safe-area-inset-top,0px)!important;z-index:6;width:100%!important;margin:0!important;border-radius:0!important;box-shadow:0 -80px 0 0 #000,0 12px 16px -10px rgba(0,0,0,.75)!important;background:#000 center/cover no-repeat}',
      /* the site's back arrow: white on a dark disc, 52px tap */
      P + ' .pk-vo-bk{position:absolute;left:6px;top:6px;z-index:5;width:52px;height:52px;padding:0;border:0;background:none;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#fff}',
      P + ' .pk-vo-bk i{width:44px;height:44px;box-sizing:border-box;border:1.5px solid rgba(242,237,227,.6);box-shadow:0 2px 12px rgba(0,0,0,.5);border-radius:50%;background:rgba(21,17,15,.8);display:flex;align-items:center;justify-content:center}',
      P + ' .pk-vo-shr{left:auto;right:6px}',
      '.pk-vo:not(.pk-vo-ph) .pk-vo-shr{display:none!important}',
      P + ' .pk-vo-bk svg{width:22px;height:22px;stroke-width:2.2}',
      P + ' .pk-vo-bk:focus-visible i,' + P + ' .pk-vo-dh:focus-visible i{outline:2px solid #F2CF62;outline-offset:2px}',
      /* band and song on the video, nothing else; shows with each new video, back on a touch */
      P + ' .pk-vo-pc{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:44px 16px 14px;background:linear-gradient(180deg,rgba(8,10,7,0),rgba(8,10,7,.78));pointer-events:none;opacity:0;transition:opacity .5s}',
      P + ' .pk-vo-pc.on{opacity:1}',
      P + ' .pk-vo-pc i.k{display:block;margin:0 0 6px;font:800 12px/1.2 Bricolage Grotesque,system-ui,sans-serif;font-style:normal;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62;text-shadow:0 1px 4px rgba(0,0,0,.7)}',
      P + ' .pk-vo-pc b:not(#pkz#pkz){display:block;font:400 30px/1 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3;text-shadow:0 2px 6px rgba(0,0,0,.6)}',
      P + ' .pk-vo-pc s{display:block;margin-top:4px;text-decoration:none;font:600 16px/1.25 Bricolage Grotesque,system-ui,sans-serif;color:#F2EDE3;text-shadow:0 1px 4px rgba(0,0,0,.7)}',
      /* the handle that pulls the video down into the dock */
      P + ' .pk-vo-dh{position:absolute;left:76px;right:76px;top:0;z-index:5;transform:none;width:auto;height:64px;padding:0;border:0;background:none;display:flex;align-items:flex-start;justify-content:center;padding-top:9px;cursor:grab;touch-action:none}',
      P + ' .pk-vo-dh i{display:block;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72));box-shadow:0 1px 4px rgba(0,0,0,.6)}',
      /* the context bar: pinned with the video; the whole bar opens the series view */
      P + ' .pk-vo-cb{position:sticky;top:var(--pkVH,56vw);z-index:5;display:flex;align-items:center;gap:14px;width:100%;min-height:88px;margin:0;padding:12px 16px 16px;border:0;border-radius:0;background:#0F0D0B;color:#F2EDE3;text-align:left;cursor:pointer;box-sizing:border-box}',
      P + ' .pk-vo-cb:focus-visible{outline:2px solid #F2CF62;outline-offset:-4px}',
      P + ' .pk-vo-cb>img{width:56px;height:56px;flex:none;object-fit:contain}',
      P + ' .pk-vo-cb>img.av{border-radius:50%;object-fit:cover;width:52px;height:52px}',
      P + ' .pk-vo-cb .t{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}',
      P + ' .pk-vo-cb .t b:not(#pkz#pkz){font:400 22px/1.02 ' + D + '!important;letter-spacing:.04em;text-transform:uppercase;color:#F2EDE3;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}',
      P + ' .pk-vo-cb .t span{font:600 15px/1.2 Bricolage Grotesque,system-ui,sans-serif;color:#B9B3A6}',
      P + ' .pk-vo-cb .yr{flex:none;display:flex;align-items:center;gap:6px;min-width:80px;height:52px;padding:0 12px 0 14px;border-radius:8px;background:#26221E;font:800 19px/1 Bricolage Grotesque,system-ui,sans-serif;color:#F2EDE3;box-sizing:border-box}',
      P + ' .pk-vo-cb .yr svg{color:#F2CF62}',
      P + ' .pk-vo-stp{position:absolute;left:0;right:0;bottom:0;height:5px;display:flex}',
      P + ' .pk-vo-stp i{flex:1}',
      /* episodes: 2 across, 4:5 */
      P + ' .pk-vo-upw{padding:16px 16px 0}',
      P + ' .pk-vo-eps button[aria-current=true]{outline:0!important;box-shadow:inset 0 0 0 1.5px rgba(242,207,98,.6)}',
      /* year marks in an artist's one list: a full-width gold line on the phone's two-across grid */
      P + ' .pk-vo-eps .pk-vo-ym{grid-column:1/-1;display:flex;align-items:center;gap:10px;margin:6px 0 -4px;font:400 20px/1 "Pickathon 2014",sans-serif;letter-spacing:.03em;color:#F2CF62}',
      P + ' .pk-vo-eps .pk-vo-ym::after{content:"";flex:1;height:2px;background:rgba(242,207,98,.35)}',
      P + ' .pk-vo-eps .now{display:none!important}',
      P + ' .pk-vo-eps .ov u{font-size:14px!important;color:#C9C2B5!important}',
      P + ' .pk-vo-eps .ov u.nw{color:#F2CF62!important}',
      P + ' .pk-vo-eps .ov b:not(#pkz#pkz){font-size:19px!important}',
      P + ' .pk-vo-eps .ov s{font-size:14px!important}',
      P + ' .pk-vo-eps .ov .ser{border:0!important;padding:0!important;margin:0 0 2px!important;font-size:14px!important;color:#F2CF62!important}',
      P + ' .pk-vo-eps .ov .ser img{display:none}',
      /* sheets: they open under the pinned video */
      /* Dec 12 10:38 (Zale: the pull-ups read dark on dark): warm charcoal cards that float off the black player, 24px round tops, one thin border, a soft shadow */
      '.pk-vo-sh2{position:fixed;left:0;right:0;bottom:0;top:var(--pkVH,56vw);z-index:7;display:flex;flex-direction:column;background:#2B2628;border:1px solid #5A5254;border-bottom:0;border-radius:24px 24px 0 0;box-shadow:0 -14px 36px rgba(0,0,0,.65);overflow:hidden;transform:translateY(105%);transition:transform .32s cubic-bezier(.2,.8,.2,1);visibility:hidden}',
      '.pk-vo-sh2.open{transform:none;visibility:visible}',
      '.pk-vo-sh2.pk-vo-ss{top:var(--pkVH,56vw);background:#080A07;border:0;border-radius:0;box-shadow:none;transform:none;opacity:0;transition:opacity .2s}',
      '.pk-vo-sh2.pk-vo-ss.open{opacity:1}',
      '.pk-vo-ssx{position:absolute;left:6px;top:6px;z-index:2;width:52px;height:52px;padding:0;border:0;border-radius:50%;background:none;color:#F2EDE3;display:flex;align-items:center;justify-content:center;cursor:pointer}',
      '.pk-vo-ssx:focus-visible{outline:2px solid #F2CF62;outline-offset:-4px}',
      '.pk-vo-ss .pk-vo-sb{padding-top:14px}',
      '.pk-vo-ss .pk-vo-ssh{padding-right:48px}',
      '.pk-vo-ss .pk-vo-ssh em{display:none}',
      '.pk-vo-sh2.drag{transition:none}',
      '.pk-vo-hd{flex:none;display:block;width:100%;height:30px;padding:0;border:0;background:none;cursor:grab;touch-action:none}',
      '.pk-vo-hd i{display:block;margin:12px auto 0;width:56px;height:5px;border-radius:3px;background:#8A8178}',
      '.pk-vo-hd:focus-visible i{outline:2px solid #F2CF62;outline-offset:3px}',
      '.pk-vo-sb{flex:1;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:6px 16px calc(28px + env(safe-area-inset-bottom,0px))}',
      '.pk-vo-sb::-webkit-scrollbar{display:none}',
      '.pk-vo-ssh{display:flex;align-items:center;gap:14px;margin:4px 0 8px}',
      '.pk-vo-ssh img{width:64px;height:64px;flex:none;object-fit:contain}',
      '.pk-vo-ssh img.av{border-radius:50%;object-fit:cover;width:56px;height:56px}',
      '.pk-vo-ssh .t{flex:1;min-width:0}',
      '.pk-vo-ssh .t span{display:block;font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#A39C90}',
      '.pk-vo-ssh .t b:not(#pkz#pkz){display:block;margin-top:4px;font:400 26px/1 ' + D + '!important;letter-spacing:.04em;text-transform:uppercase;color:#F2EDE3}',
      '.pk-vo-ssh em{flex:none;align-self:flex-start;margin-top:8px;font:600 15px Bricolage Grotesque,system-ui,sans-serif;font-style:normal;color:#B9B3A6}',
      '.pk-vo-ssl{margin:0 0 18px;font:500 16px/1.4 Bricolage Grotesque,system-ui,sans-serif;color:#D8D2C6}',
      '.pk-vo-sc{position:relative;display:block;width:100%;min-height:148px;margin:0 0 14px;padding:16px 16px 22px;border:0;border-radius:12px;overflow:hidden;background:#1E1A17;color:#F2EDE3;text-align:left;cursor:pointer;box-sizing:border-box}',
      '.pk-vo-sc>img.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.5}',
      '.pk-vo-sc:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(14,12,11,.82),rgba(14,12,11,.35));pointer-events:none}',
      '.pk-vo-sc>*{position:relative;z-index:1}',
      '.pk-vo-sc>img.bg{z-index:0}',
      '.pk-vo-sc.cur{box-shadow:inset 0 0 0 2px #F2EDE3}',
      '.pk-vo-sc:focus-visible{outline:2px solid #F2CF62;outline-offset:2px}',
      '.pk-vo-sc .yh{display:flex;align-items:center;gap:12px;padding-right:96px}',
      '.pk-vo-sc .yh img{width:44px;height:44px;flex:none}',
      '.pk-vo-sc .yh b:not(#pkz#pkz){font:400 40px/1 ' + D + '!important;color:#F2EDE3}',
      '.pk-vo-sc .yh b.sm:not(#pkz#pkz){font-size:24px!important;letter-spacing:.04em;text-transform:uppercase;line-height:1.05!important}',
      '.pk-vo-sc p{margin:12px 0 0;max-width:30em;font:500 16px/1.4 Bricolage Grotesque,system-ui,sans-serif;color:#F2EDE3;text-shadow:0 1px 3px rgba(0,0,0,.6)}',
      '.pk-vo-sc .ct{position:absolute;right:14px;top:16px;font:800 14px/1 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#F2EDE3}',
      '.pk-vo-sc .ct.w{padding:6px 9px;border-radius:5px;background:#F2CF62;color:#14110E}',
      '.pk-vo-sc .pk-vo-stp{z-index:1}',
      /* Dec 12 09:27 (Zale): seasons as 4:5 tiles, 2 across, like a streaming shelf; the season's line shows once, over its episodes */
      '.pk-vo-sg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
      '@media (min-width:600px){.pk-vo-sg{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '.pk-vo-sg .pk-vo-sc{aspect-ratio:4/5;min-height:0;margin:0;padding:12px;display:flex;flex-direction:column;justify-content:flex-end}',
      '.pk-vo-sg .pk-vo-sc>img.bg{opacity:1}',
      '.pk-vo-sg .pk-vo-sc:after{background:linear-gradient(180deg,rgba(14,12,11,.35) 0,rgba(14,12,11,0) 30%,rgba(14,12,11,0) 45%,rgba(14,12,11,.92) 100%)}',
      '.pk-vo-sg .pk-vo-sc .bd{position:absolute;left:10px;top:10px;width:40px;height:40px}',
      '.pk-vo-sg .pk-vo-sc b.y:not(#pkz#pkz){display:block;font:400 36px/1 ' + D + '!important;color:#F2EDE3;text-shadow:0 2px 6px rgba(0,0,0,.6)}',
      '.pk-vo-sg .pk-vo-sc b.y.sm:not(#pkz#pkz){font-size:20px!important;letter-spacing:.04em;text-transform:uppercase;line-height:1.05!important}',
      '.pk-vo-sg .pk-vo-sc .ct{position:static;margin:6px 0 8px;font-size:14px;letter-spacing:.08em;line-height:1.25}',
      '.pk-vo-sg .pk-vo-sc .ct.n2{color:#F2EDE3}',
      '.pk-vo-sg .pk-vo-sc .ct.w{padding:0;border-radius:0;background:none;color:#F2CF62}',
      '.pk-vo-sg .pk-vo-sc .sk{display:block;margin-bottom:2px;font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#E4DDD0;text-shadow:0 1px 3px rgba(0,0,0,.7)}',
      '.pk-vo-sg .pk-vo-sc .si{width:30px;height:30px;margin-bottom:6px;object-fit:contain}',
      P + ' .pk-vo-eh{margin:0 0 14px}',
      P + ' .pk-vo-eh span{display:block;font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#F2CF62}',
      P + ' .pk-vo-eh span.cr{margin-top:6px;color:#D8D2C6}',
      P + ' .pk-vo-eh p{margin:6px 0 0;font:500 16px/1.4 Bricolage Grotesque,system-ui,sans-serif;color:#D8D2C6}',
      '.pk-vo-ak{margin:24px 0 12px;font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#F2CF62}',
      /* the liner-notes shelf */
      '.pk-vo-shf{position:fixed;left:0;right:0;bottom:0;z-index:6;display:flex;align-items:center;gap:14px;width:100%;min-height:92px;margin:0;padding:22px 16px calc(14px + env(safe-area-inset-bottom,0px));border:1px solid #5A5254;border-bottom:0;border-radius:24px 24px 0 0;overflow:hidden;background:#2B2628;color:#F2EDE3;text-align:left;cursor:pointer;touch-action:none;box-sizing:border-box;box-shadow:0 -14px 36px rgba(0,0,0,.65)}',
      '.pk-vo-shf:before{content:"";position:absolute;left:50%;top:12px;width:56px;height:5px;margin-left:-28px;border-radius:3px;background:#8A8178}',
      P + ' .pk-vo-shf .pk-vo-stp,' + P + ' .pk-vo-sh2>.pk-vo-stp{top:0;bottom:auto;height:4px}',
      '.pk-vo-sh2 .pk-vo-hd{margin-top:4px}',
      '.pk-vo-sc{background:#15110F}',
      '.pk-vo-shf:focus-visible{outline:2px solid #F2CF62;outline-offset:-4px}',
      '.pk-vo-shf img{width:48px;height:48px;flex:none;border-radius:6px;object-fit:cover;background:#1A1714}',
      '.pk-vo-shf .t span,.pk-vo-lnh .t span{display:block;font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#F2CF62}',
      '.pk-vo-shf .t b:not(#pkz#pkz),.pk-vo-lnh .t b:not(#pkz#pkz){display:block;margin-top:4px;font:400 22px/1 ' + D + '!important;letter-spacing:.04em;text-transform:uppercase;color:#F2EDE3}',
      '.pk-vo-lnh{display:flex;align-items:center;gap:14px;padding:0 16px 10px}',
      '.pk-vo-lnh .t{flex:1;min-width:0}',
      '.pk-vo-lnh .ctl{flex:none;display:flex;align-items:center;gap:2px}',
      '.pk-vo-lnh .ctl .c{width:44px;height:44px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:none;color:#E6DFD3;cursor:pointer}',
      '.pk-vo-lnh .ctl .c.pp{width:44px;height:44px;border:1.5px solid #F2CF62;color:#F2CF62}',
      /* Dec 14 (design_farm-159): a guide's place block and its episodes as a list with words */
      '.pk-vo-plb{display:flex;align-items:center;gap:12px;margin:0 0 6px;padding:14px 16px;background:#2B2628 center/cover;border-bottom:1px solid #3F383A}',
      '.pk-vo-plb img{width:40px;height:40px;flex:none;object-fit:contain}',
      '.pk-vo-plb .t b{display:block;font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62}',
      '.pk-vo-plb .t em{display:block;margin-top:5px;font:500 15px/1.4 Bricolage Grotesque,system-ui,sans-serif;font-style:normal;color:#E8E2D5}',
      '.pk-vo-up.pk-vo-el{display:block!important;overflow:visible!important}.pk-vo-up.pk-vo-el>button.pk-vo-elr{width:100%!important;flex:none}',
      '.pk-vo-up .pk-vo-elr{display:flex;gap:12px;width:100%;padding:12px 0;border:0;border-bottom:1px solid #3F383A;background:transparent;color:#F4EFE6;text-align:left;cursor:pointer;font:inherit}',
      '.pk-vo-up .pk-vo-elr.on{background:#352F31;box-shadow:-16px 0 0 #352F31,16px 0 0 #352F31}',
      '.pk-vo-elr .p{flex:none;width:104px;height:78px;border-radius:10px;background:#1E1A1B center/cover;position:relative;overflow:hidden}',
      '.pk-vo-elr.on .p{box-shadow:inset 0 0 0 2px #F2EDE3}',
      '.pk-vo-elr .p u{position:absolute;left:6px;top:6px;text-decoration:none;font:800 12px/1 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#1A1617;background:#F2CF62;padding:4px 5px;border-radius:4px}',
      '.pk-vo-elr .tx{flex:1;min-width:0}.pk-vo-elr .tx i{display:block;font:800 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:#F2CF62}',
      '.pk-vo-elr .tx b{display:block;margin-top:4px;font:750 17px/1.2 Bricolage Grotesque,system-ui,sans-serif}',
      '.pk-vo-elr .tx s{display:block;margin-top:3px;text-decoration:none;font:500 14px/1.3 Bricolage Grotesque,system-ui,sans-serif;color:#CFC9BC}',
      '.pk-vo-elr .tx small{display:block;margin-top:5px;font:500 14px/1.35 Bricolage Grotesque,system-ui,sans-serif;color:#E8E2D5}',
      '.pk-vo-lnh img{width:48px;height:48px;flex:none;border-radius:6px;object-fit:cover}',
      '.pk-vo-ln .pk-vo-sb{padding:0 0 calc(28px + env(safe-area-inset-bottom,0px))}',
      '.pk-vo-ln.open~.pk-vo-shf,.pk-vo-ss.open~.pk-vo-shf{display:none}',
      /* Dec 15 00:08: the cover over the frame (see covShow). Fades out .45s; appears fast (.18s) so a switch reads as one cut */
      /* Zale Dec 21 00:36: one band to the next is a crossfade, not a cut: the next band's picture dissolves in over the last frame, then
         dissolves away into the new video */
      '.pk-vo-cov{position:absolute;inset:0;z-index:2;background:#000 center/cover no-repeat;opacity:0;pointer-events:none;transition:opacity .9s ease}',
      '.pk-vo-cov .cvi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;opacity:0;transition:opacity .2s;pointer-events:none}',
      '.pk-vo-cov.on{opacity:1;transition:opacity .7s ease}',
      '.pk-vo-vtap,.pk-vo-scr{display:none}.pk-vo-vm .pk-vo-vtap{display:block;position:absolute;inset:0 0 22px;z-index:1}',
      '.pk-vo-vm .pk-vo-scr{display:block;position:absolute;left:0;right:0;bottom:0;height:22px;z-index:3;cursor:pointer;touch-action:none;outline:0}',
      '.pk-vo-scr:before,.pk-vo-scr i{content:"";position:absolute;left:0;bottom:0;height:3px;transition:height .15s}.pk-vo-scr:before{right:0;background:rgba(242,237,227,.22)}',
      '.pk-vo-scr i{width:calc(var(--p,0) * 100%);background:#F2CF62}.pk-vo-scr:hover:before,.pk-vo-scr:hover i,.pk-vo-scr:focus-visible:before,.pk-vo-scr:focus-visible i{height:6px}',
      '.pk-vo-dock .pk-vo-scr{pointer-events:none}',
      /* YouTube's own title and control bar stay clear: our caption shows over a YouTube frame only while our cover is up */
      '.pk-vo-yt .pk-vo-pc{opacity:0!important;pointer-events:none!important;transition:opacity .2s}.pk-vo-yt .pk-vo-cov.on~.pk-vo-pc{opacity:1!important}',
      '.pk-vo-still .pk-vo-cov.on{transition:none}.pk-vo-still .pk-vo-cov.none{background:radial-gradient(120% 90% at 50% 40%,var(--ds-tile-glow,rgba(104,132,160,.38)) 0,rgba(38,33,34,0) 70%),#262122!important}',
      '.pk-vo-still iframe,.pk-vo-still video{visibility:hidden}',
      '.pk-vo-cov.pz{pointer-events:auto;cursor:pointer}',
      '.pk-vo-fr.pk-yz>iframe{opacity:0!important;pointer-events:none!important;transition:opacity .5s ease}.pk-vo-fr.pk-yz2>iframe{visibility:hidden!important;transform:translateX(-300vw)!important}',
      '.pk-vo-covp{position:absolute;left:50%;top:50%;width:76px;height:76px;margin:-38px 0 0 -38px;display:flex;align-items:center;justify-content:center;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:rgba(0,0,0,.28);color:#fff;font-style:normal;opacity:0;transition:opacity .2s}',
      '.pk-vo-cov.pz .pk-vo-covp{opacity:1}',
      '.pk-vo-cov.pz:before{content:"";position:absolute;inset:0;background:rgba(0,0,0,.25)}',
      /* Dec 13 (Zale): the lineup's picker bar under the video and the now-playing shelf */
      /* Dec 13 20:53 (Zale: the combined bar looked messy): one clean line flush under the video, no box. The sentence on the left,
         a small Lineup / Schedule switch on the right (the chosen one shows its word), and a thin gold line along the bottom edge for your
         place in the lineup. Same switch as the page's own bar. */
      P + ' .pk-vo-cb.lu{position:sticky;display:flex;align-items:center;gap:12px;min-height:56px;margin:0;padding:0 12px 0 16px;border:0;border-radius:0;background:#0F0D0B;text-align:left;overflow:visible}',
      P + ' .pk-vo-cb.lu .q{flex:1;min-width:0;font:600 13px/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#A9A196;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      P + ' .pk-vo-cb.lu .q i:not(#pkz#pkz){font-style:normal;font:400 16px/1 ' + D + '!important;letter-spacing:.03em;text-transform:uppercase;color:#F2CF62}',
      P + ' .pk-vo-cb.lu .q i:after{content:"\\25BE";font:700 9px/1 Bricolage Grotesque,system-ui;color:#BF9D27;margin:0 1px 0 3px;vertical-align:3px}',
      P + ' .pk-vo-cb.lu .tg{flex:none;display:flex;padding:3px;border-radius:999px;background:rgba(244,239,230,.08)}',
      P + ' .pk-vo-cb.lu .tg .tb{font-style:normal;display:flex;align-items:center;gap:5px;height:30px;padding:0 8px;border-radius:999px;color:#A9A196;font:800 10px/1 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase}',
      P + ' .pk-vo-cb.lu .tg .tb span{display:none}',
      P + ' .pk-vo-cb.lu .tg .tb.on{background:#F2CF62;color:#1D1A1B}',
      P + ' .pk-vo-cb.lu .tg .tb.on span{display:inline}',
      /* Dec 15 21:04 (Zale: "the sentence everywhere"): the line under the video speaks like the page. Picks are gold display words with an
         underline; "in" is quiet; the Lineup / Schedule switch is two named words with icons and a gold underline under the one you're on */
      P + ' .pk-vo-cb.lu:not(.sr) .q:not(#pkz#pkz){font:400 17px/1 ' + D + '!important;letter-spacing:.03em;text-transform:uppercase;color:rgba(242,237,227,.55)}',
      P + ' .pk-vo-cb.lu:not(.sr) .q i:not(#pkz#pkz){font-size:17px!important;border-bottom:2px solid rgba(242,207,98,.5);padding-bottom:3px}',
      P + ' .pk-vo-cb.lu .q i:after{color:rgba(242,207,98,.85)}',
      P + ' .pk-vo-cb.lu .tg:not(#pkz#pkz){padding:0;background:none;border-radius:0;gap:14px}',
      P + ' .pk-vo-cb.lu .tg .tb:not(#pkz#pkz){height:44px;padding:0;border-radius:0;background:none;color:rgba(242,237,227,.6);font:400 13px/1 ' + D + ';letter-spacing:.06em;position:relative}',
      P + ' .pk-vo-cb.lu .tg .tb span{display:inline!important}',
      P + ' .pk-vo-cb.lu .tg .tb.on:not(#pkz#pkz){background:none;color:#F2EDE3}',
      P + ' .pk-vo-cb.lu .tg .tb.on svg{stroke:#F2CF62}',
      P + ' .pk-vo-cb.lu .tg .tb.on:after{content:"";position:absolute;left:0;right:0;bottom:8px;height:2px;background:#F2CF62}',
      P + ' .pk-vo-cb.lu .pr{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(244,239,230,.1)}',
      P + ' .pk-vo-cb.lu .pr i{display:block;height:2px;background:#F2CF62}',
      P + ' .pk-vo-cb.lu.sr img{width:48px;height:48px;object-fit:contain;flex:none;border-radius:0}',
      P + ' .pk-vo-cb.lu.sr img.av{border-radius:50%;object-fit:cover}',
      P + ' .pk-vo-cb.lu.sr .q{display:block;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      P + ' .pk-vo-cb.lu.sr .q i:not(#pkz#pkz){display:inline;position:static;width:auto;height:auto;min-width:0;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none}',
      P + ' .pk-vo-cb.lu.sr .q i.nm:not(#pkz#pkz){color:#F4EFE6;font:400 var(--nmfs,24px)/1 ' + D + '!important;letter-spacing:.03em}',
      P + ' .pk-vo-cb.lu.sr .q i.yr:not(#pkz#pkz){color:#F2CF62}',
      P + ' .pk-vo-cb.lu.sr .q i:after{content:none}',
      P + ' .pk-vo-cb.lu.sr .q i.pk:after{content:"\\25BE"}',
      P + ' .pk-vo-cb.lu.sr{cursor:pointer}',
      /* Dec 14 23:42 (Zale approved design_studio-231): the Lineup bar under the video is two lines on a 16px left edge. Line 1 the sentence
         (44px, a long style ends in an ellipsis, never wraps). Line 2 LINEUP | SCHEDULE as one full-width two-position switch (two equal
         halves, 1.5px outline, the side you're on filled cream). Lineup view only: a 28px strip "Act N of M" whose gold line fills as
         you scroll the list (it tracks scroll, not the playing act). No title, no bat: the video says where you are. */
      P + ' .pk-vo-cb.lu.l2:not(#pkz#pkz){flex-direction:column;align-items:stretch;gap:0;min-height:0;padding:0 16px 8px}',
      P + ' .pk-vo-cb.lu.l2 .q:not(#pkz#pkz){flex:none;display:block;height:44px;line-height:44px!important;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      P + ' .pk-vo-cb.lu.l2 .q i:not(#pkz#pkz){padding-bottom:2px}',
      P + ' .pk-vo-cb.lu.l2 .tg:not(#pkz#pkz){display:flex;width:100%;margin-top:6px;height:44px;padding:3px;gap:0;box-sizing:border-box;border:1.5px solid rgba(242,237,227,.32);border-radius:999px;background:rgba(242,237,227,.03)}',
      P + ' .pk-vo-cb.lu.l2 .tg .tb:not(#pkz#pkz){flex:1 1 0;justify-content:center;gap:8px;height:100%;padding:0 10px;border-radius:999px;color:rgba(242,237,227,.72);font:400 15px/1 ' + D + ';letter-spacing:.06em}',
      P + ' .pk-vo-cb.lu.l2 .tg .tb.on:not(#pkz#pkz){background:#F2EDE3;color:#1D1A1B}',
      P + ' .pk-vo-cb.lu.l2 .tg .tb.on svg{stroke:#1D1A1B}',
      P + ' .pk-vo-cb.lu.l2 .tg .tb:after{content:none!important}',
      P + ' .pk-vo-cb.lu.l2 .cs{display:flex;flex-direction:column;justify-content:center;gap:6px;height:28px;margin-top:6px;font:600 14px/1 "Bricolage Grotesque",system-ui,sans-serif;color:rgba(242,237,227,.72)}',
      P + ' .pk-vo-cb.lu.l2 .cs b{color:#F2CF62;font-weight:700}',
      P + ' .pk-vo-cb.lu.l2 .cs u{display:block;height:3px;border-radius:2px;background:rgba(242,237,227,.12);text-decoration:none;overflow:hidden}',
      P + ' .pk-vo-cb.lu.l2 .cs u i{display:block;height:100%;width:0;background:#F2CF62;transition:width .15s linear}',
      P + ' .pk-vo-cb.lu.l2 .pr{display:none}',
      P + ' .pk-vo-upw:has(.pk-vo-lug) .pk-vo-eh{display:none}',   /* the schedule grid needs no "Season · N episodes" header */
      P + ' .pk-vo-all{display:flex;flex-direction:column;align-items:flex-start;gap:4px;width:calc(100% - 32px);margin:4px 16px 14px;padding:12px 44px 12px 16px;border-radius:16px;border:1px solid #5A5254;background:rgba(242,207,98,.06);color:#F4EFE6;text-align:left;cursor:pointer;position:relative}',
      P + ' .pk-vo-hd:focus:not(:focus-visible){outline:none!important;box-shadow:none!important}',
      P + ' .pk-vo-ln.pk-vo-hasall .pk-vo-all{display:none}',   /* Dec 15 (combo test): the final shelf has its own Play all; never two rows with different counts */
      P + ' .pk-vo-all b{font:800 16px/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#F4EFE6}',
      P + ' .pk-vo-all span{font:600 14px/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#F2CF62;letter-spacing:.02em}',
      P + ' .pk-vo-all:after{content:"";position:absolute;right:18px;top:50%;width:9px;height:9px;margin-top:-5px;border-top:2.5px solid #F2CF62;border-right:2.5px solid #F2CF62;transform:rotate(45deg)}',
      P + ' .pk-vo-cb.lu.sr{min-height:64px}',
      P + ' .pk-vo-cb.lu.sr .q:not(#pkz#pkz){font:400 var(--nmfs,24px)/1 ' + D + '!important;letter-spacing:.03em;text-transform:uppercase}',
      P + ' .pk-vo-cb.lu.sr .q{white-space:normal;overflow:visible;text-overflow:clip}',
      P + ' .pk-vo-cb.lu.sr .q .sub:not(#pkz#pkz){display:block;margin-top:2px;font:600 14px/1.2 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.04em;text-transform:none;color:rgba(244,239,230,.65)}',
      P + ' .pk-vo-cb.lu.sr .sp{flex:none;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;margin-left:12px;min-height:44px;padding:0 0 0 14px;border:0;border-left:1px solid rgba(244,239,230,.18);background:none;color:#F4EFE6}',
      P + ' .pk-vo-cb.lu.sr .sp em{font:600 14px/1.1 "Bricolage Grotesque",system-ui,sans-serif;font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:rgba(244,239,230,.65)}',
      P + ' .pk-vo-cb.lu.sr .sp b:not(#pkz#pkz){font:400 20px/1.1 ' + D + '!important;letter-spacing:.02em;color:#F2CF62;border-bottom:2px solid #F2CF62;padding-bottom:1px}',
      P + ' .pk-vo-cb.lu.sr .sp b:after{content:"\\25BE";font-size:11px;margin-left:6px}',
      '.pk-vo-shf.lu{gap:12px;padding-right:10px}',
      '.pk-vo-shf.lu .t{flex:1;min-width:0}',
      '.pk-vo-shf.lu .t .k{display:flex;align-items:center;gap:7px;white-space:nowrap;font-size:11px!important}',
      '.pk-vo-shf.lu .t .k em{font-style:normal;background:#F2CF62;color:#1D1A1B;border-radius:4px;padding:3px 5px;letter-spacing:.14em}',
      '.pk-vo-shf.lu .t b:not(#pkz#pkz){font-size:19px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pk-vo-shf.lu .t small{display:block;margin-top:4px;font:600 12.5px/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#8F887E;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pk-vo-shf.lu .ctl{flex:none;display:flex;align-items:center;gap:2px}',
      '.pk-vo-shf.lu .ctl .c{width:40px;height:40px;display:grid;place-items:center;border-radius:50%;color:#E6DFD3;cursor:pointer}',
      '.pk-vo-shf.lu .ctl .c.pp{width:38px;height:38px;border:1.5px solid #F2CF62;color:#F2CF62}',
      /* the dock: the video keeps playing small above the tab bar */
      '.pk-vo.pk-vo-ph.pk-vo-dock{inset:auto 0 var(--pkTab,0px) 0!important;height:76px;overflow:hidden!important;background:#1E1A17!important;box-shadow:0 -6px 20px rgba(0,0,0,.45)}',
      '.pk-vo.pk-vo-ph.pk-vo-dock .pk-vo-col{padding:0!important}',
      '.pk-vo.pk-vo-ph.pk-vo-dock .pk-vo-col>*:not(.pk-vo-fr):not(.pk-vo-mini){display:none!important}',
      '.pk-vo.pk-vo-ph.pk-vo-dock .pk-vo-fr{position:absolute!important;left:8px;top:8px!important;width:107px!important;height:60px;border-radius:6px!important;box-shadow:none!important}',
      '.pk-vo.pk-vo-ph.pk-vo-dock .pk-vo-fr>*:not(iframe):not(.pk-vo-cov){display:none!important}.pk-vo.pk-vo-ph.pk-vo-dock .pk-vo-cov .pk-vo-covp{display:flex!important;opacity:1!important;width:34px!important;height:34px!important;margin:-17px 0 0 -17px!important}.pk-vo.pk-vo-ph.pk-vo-dock .pk-vo-cov .pk-vo-covp svg{width:16px;height:16px}',
      '.pk-vo.pk-vo-ph.pk-vo-dock .pk-vo-fr iframe{pointer-events:none}',
      '.pk-vo.pk-vo-ph.pk-vo-pulling{overflow:hidden!important;box-shadow:0 -10px 40px rgba(0,0,0,.5)}',
      '.pk-vo.pk-vo-ph .pk-vo-col>*:not(.pk-vo-fr){transition:opacity .25s}',
      '.pk-vo.pk-vo-ph.pk-vo-gliding .pk-vo-col>*:not(.pk-vo-fr){opacity:0}',
      '.pk-vo-mini{display:none}',
      '.pk-vo.pk-vo-ph.pk-vo-dock .pk-vo-mini{display:flex;align-items:center;height:76px;padding-left:124px}',
      '.pk-vo-mini .up{flex:1;min-width:0;height:76px;padding:0 8px 0 0;border:0;background:none;color:#F2EDE3;text-align:left;cursor:pointer;display:flex;flex-direction:column;justify-content:center;gap:3px}',
      '.pk-vo-mini .up b:not(#pkz#pkz){font:400 18px/1.05 ' + D + '!important;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pk-vo-mini .up span{font:600 14px/1.2 Bricolage Grotesque,system-ui,sans-serif;color:#B9B3A6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pk-vo-mini .x{flex:none;width:52px;height:52px;margin-right:6px;padding:0;border:0;background:none;color:#F2EDE3;display:flex;align-items:center;justify-content:center;cursor:pointer}',
      '.pk-vo-mini button:focus-visible{outline:2px solid #F2CF62;outline-offset:-3px}',
      /* Dec 17 14:02-14:04 (Zale): the now-playing bar is smoked glass over the tiles (deep charcoal, about 75%, strong blur) with a
         cream hairline on top; pulled up, the notes firm up to solid charcoal so the words read. Thumb-sized controls. */
      '.pk-vo-shf:not(#pkz){background:rgba(43,38,40,.30);-webkit-backdrop-filter:blur(26px) saturate(1.4);backdrop-filter:blur(26px) saturate(1.4);border:0;box-shadow:inset 0 1px 0 rgba(242,237,227,.18),0 -10px 30px rgba(0,0,0,.35);transition:opacity .12s}',
      '.pk-vo-shf:not(#pkz):before{top:8px;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}',
      '.pk-vo-shf.pk-vo-lift:not(#pkz){opacity:0}',
      '.pk-vo-shf.lu .ctl:not(#pkz){gap:6px}',
      '.pk-vo-shf.lu .ctl .c:not(#pkz){width:52px;height:52px}',
      '.pk-vo-shf.lu .ctl .c.pp:not(#pkz){width:52px;height:52px;border:0;background:radial-gradient(circle,transparent 19px,#F2CF62 19.5px,#F2CF62 21px,transparent 21.5px)}',
      '.pk-vo-shf.lu .ctl .c svg{width:20px;height:20px}',
      '.pk-vo-sh2.pk-vo-ln:not(#pkz){background:rgba(43,38,40,calc(.30 + .04 * var(--pkF,1)));transition:transform .32s cubic-bezier(.2,.8,.2,1),border-radius .25s;-webkit-backdrop-filter:blur(30px) saturate(1.4);backdrop-filter:blur(30px) saturate(1.4);border:0;box-shadow:inset 0 1px 0 rgba(242,237,227,.18),0 -14px 36px rgba(0,0,0,.55)}',
      /* Dec 17 16:20 (Zale picked B): glass where the big type and buttons are, solid where the paragraphs start */
      '.pk-vo-sh2.pk-vo-ln.open:not(#pkz){background:linear-gradient(rgba(43,38,40,.34) 0,rgba(43,38,40,.34) 96px,rgba(43,38,40,.94) 190px);border-radius:0;box-shadow:none}',
      '.pk-vo-ln .pk-vo-lnh.lu:not(#pkz){gap:12px;padding:0 10px 12px 16px!important}',
      /* the video right above already shows the picture; without the thumbnail the whole name fits on one line, in the bar and up top alike */
      '.pk-vo-ln .pk-vo-lnh.lu img,.pk-vo.pk-vo-ph:not(.pk-vo-dsk) .pk-vo-shf.lu>img{display:none!important}',
      '.pk-vo-ln .pk-vo-lnh.lu .t .k{display:flex;align-items:center;gap:7px;white-space:nowrap;font-size:11px!important}',
      '.pk-vo-ln .pk-vo-lnh.lu .t .k em{font-style:normal;background:#F2CF62;color:#1D1A1B;border-radius:4px;padding:3px 5px;letter-spacing:.14em}',
      '.pk-vo-ln .pk-vo-lnh.lu .t b:not(#pkz#pkz){font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pk-vo-ln .pk-vo-lnh.lu .t b:not(#pkz#pkz),.pk-vo.pk-vo-ph:not(.pk-vo-dsk) .pk-vo-shf.lu .t b:not(#pkz#pkz){letter-spacing:.015em!important}',
      '.pk-vo-ln .pk-vo-lnh.lu .t small{display:block;margin-top:4px;font:600 12.5px/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#8F887E;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pk-vo-ln .pk-vo-lnh.lu .t small:empty{display:none}',
      '.pk-vo-ln .pk-vo-lnh.lu .ctl{gap:6px}',
      '.pk-vo-ln .pk-vo-lnh.lu .ctl .c{width:52px;height:52px}',
      '.pk-vo-ln .pk-vo-lnh.lu .ctl .c.pp{border:0;background:radial-gradient(circle,transparent 19px,#F2CF62 19.5px,#F2CF62 21px,transparent 21.5px)}',
      '.pk-vo-ln .pk-vo-lnh.lu .ctl .c svg{width:20px;height:20px}',
      '.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh .t .k,.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh .t small{display:none!important}',
      /* the glass top should show soft color, not ghost words: the series bar under it fades out while the notes are up */
      '.pk-vo.pk-vo-ph:not(.pk-vo-dsk):has(.pk-vo-ln.open) .pk-vo-cb{opacity:0;transition:opacity .2s}',
      /* Dec 17 15:34 (Zale: "what about when it's all the way up?"): docked under the video the sheet squares its corners (the gold line
         under the video is its top edge); reading down, the header slims to one line with a hairline and a soft shadow, the same edge
         as anything that slides under a fixed bar */
      '.pk-vo-ln .pk-vo-lnx:not(#pkz){background:none}',
      '.pk-vo-ln .pk-vo-lnh{position:relative;z-index:2;transition:padding .2s}',
      '.pk-vo-ln .pk-vo-lnh img{transition:width .2s,height .2s}',
      '.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh{box-shadow:0 1px 0 rgba(242,237,227,.12),0 10px 14px -10px rgba(0,0,0,.7);padding-top:2px!important;padding-bottom:10px!important}',
      /* Dec 17 15:47 (Zale: the slim header's name was cut and sat off center): the picture goes (the video above already shows it), so the whole name fits; the title font sits high, so it gets a little optical lift */
      '.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh img{display:none!important}',
      '.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh .t span{display:none!important}',
      '.pk-vo-ln.pk-vo-lnsm .pk-vo-lnh .t b:not(#pkz#pkz){margin:0!important;padding-top:3px;line-height:1!important}',
      /* Dec 17 15:42 (Zale: the handle sits lower once it's up): one grabber, 36x5, 8px from the top edge, closed, pulling, docked and reading; it never moves */
      '.pk-vo-ln .pk-vo-hd:not(#pkz){margin-top:0;height:auto;padding:0 0 11px;display:block}',
      '.pk-vo-ln .pk-vo-hd:not(#pkz) i{width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin:8px auto 0;background:var(--ds-grip,rgba(242,237,227,.72))}',
      /* Dec 17 14:01 (Zale): a thin gold line along the bottom of every video (YouTube too), which is also the clean edge the tiles slide under */
      '.pk-vo-prl{position:absolute;left:0;right:0;bottom:0;height:3px;z-index:4;background:rgba(242,237,227,.2);pointer-events:none}',
      '.pk-vo-prl i{display:block;height:100%;width:0;background:#F2CF62;transition:width .5s linear}',
      '.pk-vo-vm .pk-vo-prl,.pk-vo-dc .pk-vo-prl,.pk-vo-dock .pk-vo-prl{display:none}',
      '@media (prefers-reduced-motion:reduce){.pk-vo-sh2,.pk-vo-pc{transition:none}}',
    ].join('');
    document.head.appendChild(s);
  }
  /* a click on the page around a sheet closes the sheet, never the player */
  function phStripe(y) {
    var w = phEl('div', 'pk-vo-stp'),
      c = ((window.__pkYB || {})[String(y)] || {}).stripe || [];
    w.setAttribute('aria-hidden', 'true');
    c.forEach(function (x) {
      var e = phEl('i');
      e.style.background = x;
      w.appendChild(e);
    });
    return w;
  }
  function phVH() {
    if (!phOn() || !box) return;
    try {
      var r = box.getBoundingClientRect();
      o.style.setProperty('--pkVH', Math.round(r.bottom) + 'px');
    } catch (e) {}
  }
  /* Dec 15 19:26 (Zale: "got stuck here with no back"): Back steps history, but when the step it expects never comes (another page
     part replaced the history state, or the player's steps were used up), nothing happened. Now, if no step of ours arrives within
     0.45 s, Back closes the player itself. */
  function phBack() {
    sessMuted = false;
    if (VD > 0) {
      var t0 = POPT;
      try {
        history.back();
        setTimeout(function () {
          if (POPT === t0 && o && !o.classList.contains('pk-vo-idle')) {
            VD = 0;
            VS = [];
            close(true);
          }
        }, 450);
        return;
      } catch (e) {}
    }
    close();
  }
  /* the act's page key (lx/a/<slug>), or '' when the act has no page; 'wait' while the index loads */
  function phAct(a, y) {
    if (!a || !window.__lxKey) return '';
    var k = '';
    try {
      k = window.__lxKey('act', { n: a, y: shm && (shm.key === 'lu27' || shm.place) ? '' : y || '' }) || '';   /* Dec 13 (Zale): in the lineup player the notes are the act's whole-career liner notes */
    } catch (e) {}
    return k === 'wait' ? k : k.replace(/-y\d{4}$/, '');   /* Dec 22: one page per act, whatever year it was opened from */
  }
  function phSlug(k) {
    return String(k || '')
      .replace(/^a\//, '')
      .replace(/-y\d{4}$/, '');
  }
  function pgCss() {
    if (document.getElementById('pk-pg-css')) return;
    var R = '.pk-vo.pk-vo-dsk.pk-vo-pg:not(#pkz#pkz#pkz#pkz)', W = 400, st = document.createElement('style');
    st.id = 'pk-pg-css';
    st.textContent = [
      R + '{top:var(--pk-hdrh,72px)!important;bottom:0!important;height:auto!important;background:#2B2628!important}',
      R + ' .pk-vo-col{display:block!important;position:relative!important;height:100%!important;max-height:none!important;overflow-y:auto!important;overflow-x:hidden!important;padding:0 40px 80px!important;box-sizing:border-box!important;max-width:1440px!important;margin:0 auto!important;width:100%!important}',
      R + ' .pk-vo-fr{position:relative!important;left:auto!important;right:auto!important;top:auto!important;transform:none!important;width:var(--pgV,960px)!important;max-width:none!important;height:var(--pgH,540px)!important;aspect-ratio:auto!important;margin:24px 0 0 var(--pgL,0px)!important;border-radius:0!important;box-shadow:none!important;transition:margin-left .35s ease;z-index:2}',
      R + ' .pk-vo-col::before{content:"";position:absolute;top:24px;left:40px;right:40px;height:var(--pgH,540px);background:#15110F;border-radius:14px;z-index:0}',
      R + ' .pk-vo-ln{position:absolute!important;top:24px!important;left:calc(40px + var(--pgLo,0px) + var(--pgV,960px))!important;right:auto!important;bottom:auto!important;transform:none!important;width:var(--pgN,400px)!important;height:var(--pgH,540px)!important;max-height:none!important;display:none!important;overflow:hidden auto!important;border-radius:0 14px 14px 0!important;border:0!important;background:#1C191A!important;box-shadow:none!important;z-index:3}',
      R + ' .pk-vo-lnc,' + R + ' .pk-vo-lnb{display:none!important}',
      R + ' .pk-vo-ln .pk-vo-lnh{display:none!important}',
      R + ' .pk-vo-col::after{content:none!important}',
      R + ' .pk-vo-ln>*{border:0!important;box-shadow:none!important;border-radius:0!important;margin:0!important;background:transparent!important}',
      /* Dec 17 01:50 (Zale): the notes are a mode, not always on. Closed: the video runs full width. "Liner notes" on the video's
         top-right slides them in and the video scoots left; the choice is remembered from act to act. */
      R + '.pk-vo-pgln .pk-vo-fr{margin-left:var(--pgLo,0px)!important}',
      R + '.pk-vo-pgln .pk-vo-ln{display:block!important;visibility:visible!important;opacity:1!important}',
      R + ' .pk-vo-pgti{position:relative;z-index:2;display:flex;align-items:flex-end;gap:16px;margin:14px 0 0;min-height:56px}',
      R + ' .pk-vo-pgti .t{flex:1;min-width:0}',
      R + ' .pk-vo-pgti .s{display:block;font:700 15px/1.2 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#D6B54A;margin:0 0 4px}',
      R + ' .pk-vo-pgti .n{display:block;font:800 34px/1.1 "Bricolage Grotesque",system-ui,sans-serif;color:#F2EDE3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      R + ' .pk-vo-pgti .pv,' + R + ' .pk-vo-pgti .nx{flex:none;width:48px;height:48px;border:1.5px solid rgba(242,237,227,.4);border-radius:50%;background:transparent;color:#F2EDE3;display:grid;place-items:center;cursor:pointer}',
      R + ' .pk-vo-pgti svg{width:20px;height:20px}',
      R + ' .pk-vo-pgnb{flex:none;height:48px;padding:0 20px;border:1.5px solid rgba(242,237,227,.55);border-radius:6px;background:rgba(21,17,15,.55);color:#F2EDE3;font:700 15px/1 inherit;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}',
      R + '.pk-vo-pgln .pk-vo-pgnb{border-color:#D6B54A;color:#F2CF62;background:rgba(214,181,74,.16)}',
      
      R + ' .pk-vo-cb{position:sticky!important;top:0!important;left:auto!important;right:auto!important;transform:none!important;width:100%!important;height:auto!important;min-height:0!important;margin:10px 0 0!important;z-index:60!important;display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;gap:18px!important;padding:10px 0 8px!important;background:#2B2628!important;border:0!important;border-radius:0!important;box-shadow:0 1px 0 rgba(242,237,227,.08)!important;isolation:isolate}',
      R + ' .pk-vo-cb>img.lg{order:1;width:auto!important;height:48px!important;flex:none}',
      R + ' .pk-vo-cb .tg{order:2;flex:0 0 280px!important;width:280px!important;height:48px!important;margin:0 auto 0 8px!important}',
      R + ' .pk-vo-cb .tg .tb{font-size:15px!important}',
      R + ' .pk-vo-cb .q{order:3;flex:0 0 auto!important;display:flex!important;align-items:center;height:48px!important;line-height:1!important;margin:0!important;padding:0 22px!important;border:1.5px solid rgba(242,237,227,.4)!important;border-radius:999px!important;font-size:0!important;white-space:nowrap!important;color:#F2EDE3!important}',
      R + ' .pk-vo-cb .q i{font:700 15px/1 "Bricolage Grotesque",system-ui,sans-serif!important;letter-spacing:.08em!important;text-transform:uppercase!important;font-style:normal!important;color:#F2EDE3!important;text-decoration:none!important;border:0!important;padding:0!important;background:none!important}',
      R + ' .pk-vo-cb .q i+i::before{content:"·";margin:0 10px;color:#D6B54A}',
      R + ' .pk-vo-cb .q i::after{display:none!important}',
      R + ' .pk-vo-cb .q::after{content:"";width:9px;height:9px;margin:-4px 0 0 12px;border:solid #F2EDE3;border-width:0 2px 2px 0;transform:rotate(45deg)}',
      R + ' .pk-vo-cb .cs{order:4;flex:1 0 100%!important;margin:2px 0 0!important}',
      R + ' .pk-vo-upw{position:static!important;left:auto!important;top:auto!important;right:auto!important;transform:none!important;width:100%!important;height:auto!important;max-height:none!important;overflow:visible!important;margin:16px 0 0!important;padding:0!important;display:block!important}',
      R + ' .pk-vo-upw::after{content:none!important}',
      R + ' .pk-vo-up{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:14px!important;overflow:visible!important;height:auto!important;max-height:none!important;padding:0!important;grid-auto-rows:auto!important;grid-template-rows:none!important}',
      R + ' .pk-vo-up>button{width:auto!important;height:auto!important;aspect-ratio:4/5!important;margin:0!important}',
      R + ' .pk-vo-pgar{position:absolute;top:50%;z-index:7;width:48px;height:48px;margin-top:-24px;border:0;border-radius:50%;background:rgba(21,17,15,.55);color:#F2EDE3;display:grid;place-items:center;cursor:pointer;opacity:0;transition:opacity .2s}',
      R + ' .pk-vo-fr:hover .pk-vo-pgar,' + R + ' .pk-vo-pgar:focus-visible{opacity:1}',
      R + ' .pk-vo-pgov{position:absolute;left:0;right:0;bottom:0;z-index:6;padding:48px 28px 22px;background:linear-gradient(transparent,rgba(21,17,15,.8));font:800 28px/1.1 "Bricolage Grotesque",system-ui,sans-serif;color:#F2EDE3;opacity:0;transition:opacity .25s;pointer-events:none}',
      R + ' .pk-vo-fr:hover .pk-vo-pgov{opacity:1}' + R + '.pk-vo-pgmini .pk-vo-pgov{display:none}',
      R + ' .pk-vo-pgar.l{left:16px}' + R + ' .pk-vo-pgar.r{right:16px}' + R + ' .pk-vo-pgar svg{width:22px;height:22px}',
      /* scrolled: the video tucks into the bar's left corner and keeps playing; the lockup steps aside */
      R + '.pk-vo-pgmini .pk-vo-fr{position:fixed!important;top:calc(var(--pgT,88px) + 18px)!important;left:max(40px,calc((100vw - 1440px) / 2 + 40px))!important;width:176px!important;height:99px!important;aspect-ratio:auto!important;margin:0!important;border-radius:8px!important;z-index:70!important}',
      R + '.pk-vo-pgmini .pk-vo-fr .pk-vo-pgar,' + R + '.pk-vo-pgmini .pk-vo-fr .pk-vo-snd,' + R + '.pk-vo-pgmini .pk-vo-fr .pk-vo-bk{display:none!important}',
      R + '.pk-vo-pgmini .pk-vo-cb{padding-left:196px!important}',
      R + '.pk-vo-pgmini .pk-vo-cb>img.lg{display:none!important}'
    ].join('\n');
    document.head.appendChild(st);
  }
  function pgSetup() {
    if (!o || !o.classList.contains('pk-vo-pg')) return;
    var col = o.querySelector('.pk-vo-col'), fr = o.querySelector('.pk-vo-fr');
    if (!col || !fr) return;
    /* Dec 17 02:10 (Zale: YouTube theater band): one dark band the width of the page; the video keeps its size, centered when the
       notes are closed and slid to the band's left edge when open, the notes filling the rest. Nothing shrinks or jumps. */
    var hset = function () {
      if (o.classList.contains('pk-vo-pgmini')) return;
      var wc = col.clientWidth - 80, top = col.getBoundingClientRect().top,
        hb = Math.max(300, window.innerHeight - top - 24 - 70 - 210),
        v = Math.round(Math.min(wc - 360, hb * 16 / 9)), h = Math.round(v * 9 / 16), n = Math.min(520, wc - v),
        lo = Math.round((wc - v - n) / 2);
      o.style.setProperty('--pgV', v + 'px'); o.style.setProperty('--pgH', h + 'px'); o.style.setProperty('--pgN', n + 'px');
      o.style.setProperty('--pgL', Math.round((wc - v) / 2) + 'px'); o.style.setProperty('--pgLo', lo + 'px');
    };
    hset();
    if (!o._pgRz) { o._pgRz = 1; window.addEventListener('resize', hset, { passive: true }); }
    o.style.setProperty('--pgT', Math.round(col.getBoundingClientRect().top) + 'px');
    if (0) [['l', -1, 'M15 5l-7 7 7 7', 'Previous act'], ['r', 1, 'M9 5l7 7-7 7', 'Next act']].forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pk-vo-pgar ' + a[0]; b.setAttribute('aria-label', a[3]);
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + a[2] + '"/></svg>';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); step(a[1]); });
      fr.appendChild(b);
    });
    if (!col._pgScroll) {
      col._pgScroll = 1;
      var sp = document.createElement('div');
      sp.className = 'pk-vo-pgsp';
      fr.parentNode.insertBefore(sp, fr);
      col.addEventListener('scroll', function () {
        var h = parseFloat(o.style.getPropertyValue('--pgH')) || 450, mini = col.scrollTop > h - 40;
        if (mini === o.classList.contains('pk-vo-pgmini')) return;
        o.style.setProperty('--pgT', Math.round(col.getBoundingClientRect().top) + 'px');
        o.classList.toggle('pk-vo-pgmini', mini);
        sp.style.height = mini ? h + 'px' : '0';
      }, { passive: true });
    }
    if (!col.querySelector('.pk-vo-pgti')) {
      var ti = document.createElement('div');
      ti.className = 'pk-vo-pgti';
      ti.innerHTML = '<div class="t"><span class="s"></span><span class="n"></span></div>' +
        '<button type="button" class="pv" aria-label="Previous act"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg></button>' +
        '<button type="button" class="nx" aria-label="Next act"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="forward" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5l7 7-7 7"/></g></svg></button>' +
        '<button type="button" class="pk-vo-pgnb" aria-pressed="false">Liner notes</button>';
      ti.querySelector('.pv').addEventListener('click', function () { step(-1); });
      ti.querySelector('.nx').addEventListener('click', function () { step(1); });
      ti.querySelector('.pk-vo-pgnb').addEventListener('click', function () { pgNotes(!o.classList.contains('pk-vo-pgln'), 1); });
      fr.parentNode.insertBefore(ti, fr.nextSibling);
    }
    pgTitle();
    var on = false;
    try { on = localStorage.getItem('pk-pg-notes') === '1'; } catch (e) {}
    pgNotes(on, 0);
  }
  function pgTitle() {
    if (!o || !o.classList.contains('pk-vo-pg')) return;
    var q = Q[i] || {}, nm = q.c || '', ti = o.querySelector('.pk-vo-pgti'), ov = o.querySelector('.pk-vo-pgov');
    if (ti) { ti.querySelector('.s').textContent = q.g || ''; ti.querySelector('.n').textContent = nm; }
    if (ov) ov.textContent = nm;
  }
  function pgNotes(on, save) {
    o.classList.toggle('pk-vo-pgln', !!on);
    var nb = o.querySelector('.pk-vo-pgnb');
    if (nb) nb.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (save) { try { localStorage.setItem('pk-pg-notes', on ? '1' : '0'); } catch (e) {} }
    try { if (on && !o.querySelector('.pk-vo-ln.open')) phLiner(true, 1); } catch (e) {}
    if (on) [0, 300, 1200].forEach(function (t) { setTimeout(pgFlat, t); });
  }
  /* the notes render in their own shadow page drawn as a phone card; on the desktop band they sit flat in the panel */
  function pgFlat() {
    var x = o && o.querySelector('.pk-vo-lnx'), r = x && x.shadowRoot;
    if (!r || r.getElementById('pk-pg-flat')) return;
    var st = document.createElement('style');
    st.id = 'pk-pg-flat';
    st.textContent = '.phone{border:0!important;border-radius:0!important;box-shadow:none!important;width:auto!important;max-width:none!important;margin:0!important}';
    r.appendChild(st);
  }
  /* ===== Dec 17 (Zale, drafts 10-22; built by Design: Sitewide Rules): the desktop player card. A Netflix-style card over the dimmed
     page you came from. Top: the video full card width, style + name + round controls fading in on mouse move, a gold progress line.
     Middle (stays while episodes change): hook, story, facts, follow icons; "Read the liner notes" opens the timeline in place.
     Below: this context's episodes (2027 Lineup / Schedule, an artist's set, a place's seasons), then Keep exploring.
     Everything in the middle reads the act's shelf feed (lx/a/<act>.html) and Watch's lines (lx/watch_eps.json); nothing is typed here.
     Phone is untouched: this runs only when the player is in its desktop mode. ===== */
  var DC = { k: '', open: false, feed: {}, tick: 0, hov: 0 };
  var DCI = {
    sh: '<g data-pki="share" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g>',
    l: '<g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g>', r: '<g data-pki="forward" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5l7 7-7 7"/></g>', x: '<g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g>',
    pz: '<g data-pki="pause_solid" fill="currentColor" stroke="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></g>', pl: '<g data-pki="play_solid" fill="currentColor" stroke="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g>',
    snd: '<g data-pki="sound" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 9.5v5H7l5 4.2V5.3L7 9.5z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.3 6.5a7.8 7.8 0 0 1 0 11"/></g>', mu: '<g data-pki="muted" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 9.5v5H7l5 4.2V5.3L7 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></g>',
    fs: '<g data-pki="full_screen" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M4 9V6.5L6.5 4H9M15 4h2.5L20 6.5V9M20 15v2.5L17.5 20H15M9 20H6.5L4 17.5V15"/></g>', up: '<g data-pki="up" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 15l7-7 7 7"/></g>', dn: '<g data-pki="down" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 9l7 7 7-7"/></g>',
    pin: '<path d="M12 21s-6-5.7-6-10a6 6 0 0112 0c0 4.3-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
    rec: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 6.5a5.5 5.5 0 015.5 5.5"/>',
    star: '<g data-pki="follow" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 3.7l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.8l-5.2 2.9L8 13.8l-4.4-4 5.9-.7z"/></g>',
    tro: '<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M9 20h6M10 17h4"/>',
    bld: '<path d="M3 20h18M5 20V10l7-5 7 5v10M9 20v-5h6v5"/>', cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 20h8"/>',
    fest: '<path d="M5 21V4M5 4h12l-3 4 3 4H5"/>', tour: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a4 4 0 000-8h-4a4 4 0 010-8h6"/>',
    ig: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor"/>',
    sp: '<circle cx="12" cy="12" r="9"/><path d="M7.5 9.5c3-1 6.5-.7 9 .8M8 12.6c2.5-.7 5.2-.4 7.3.8M8.6 15.4c2-.5 4-.3 5.6.6"/>',
    yt: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18"/>',
    bc: '<path d="M3 17l5-10h13l-5 10z"/>', fb: '<path d="M14 8h3V4h-3a4 4 0 00-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>'
  };
  /* Dec 18 (Zale 03:04 picks: Share this episode; Site Build -206: #/watch?s=&y=&u=, read here on load): a series episode shares a link
     that opens Watch with that series, season and episode playing; anything else keeps the artist link */
  function epLink() {
    var q = Q[i] || {};
    if (shm && !shm.artist && !shm.chan && shm.show && shm.key !== 'lu27' && q.u) return location.origin + location.pathname + '#/watch?s=' + encodeURIComponent(shm.show) + '&y=' + encodeURIComponent(q.y || shm.y || '') + '&u=' + encodeURIComponent(q.u);
    return '';
  }
  function shareNow(title, u) {
    try { if (navigator.share) { navigator.share({ title: title, url: u }).catch(function () {}); return; } } catch (x) {}
    try { navigator.clipboard.writeText(u); } catch (x) {}
    try { var t = document.createElement('div'); t.className = 'pk-vo-toast'; t.textContent = 'Link copied'; t.style.cssText = 'position:fixed;left:50%;bottom:32px;transform:translateX(-50%);z-index:2147483647;padding:10px 18px;border-radius:999px;background:#F2EDE3;color:#15110F;font:700 14px/1 Bricolage Grotesque,system-ui,sans-serif'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1800); } catch (x) {}
  }
  (function () {
    function fromHash() {
      /* the router tidies #/watch?… to #/watch at once; the early shell keeps the address it replaced in __pkPrevHash */
      var h0 = location.hash || '', pv = window.__pkPrevHash ? '#' + String(window.__pkPrevHash).replace(/^#?/, '') : '';
      if (!/^#\/watch\?/.test(h0) && /^#\/watch\?/.test(pv) && Date.now() - (window.__pkPrevAt || 0) < 15000 && !fromHash.done) h0 = pv;
      var m = /^#\/watch\?(.*)$/.exec(h0); if (!m) return;
      if (fromHash.done === h0) return; fromHash.done = h0;
      var p; try { p = new URLSearchParams(m[1]); } catch (x) { return; }
      var sN = p.get('s'); if (!sN) return;
      var y = p.get('y') || '', u = p.get('u') || '', n = 0;
      (function go() {
        if (window.__pkWatchShowPlay) window.__pkWatchShowPlay(sN, y, u).then(function (ok) { if (!ok && u) window.__pkWatchShowPlay(sN, y, ''); });
        else if (++n < 60) setTimeout(go, 250);
      })();
    }
    setTimeout(fromHash, 400);
    addEventListener('hashchange', fromHash);
  })();
  function dcSvg(k, c) { return '<svg class="' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (DCI[k] || '') + '</svg>'; }
  function dcOn() { return !!o && o.classList.contains('pk-vo-dc'); }
  function dcEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dcU(du) { du = String(du || '').replace(/&amp;/g, '&'); return du.charAt(0) === 'Y' ? 'https://www.youtube.com/watch?v=' + du.slice(1) : du.charAt(0) === 'V' ? 'https://vimeo.com/' + du.slice(1) : du; }
  var DCT = { clubs: 1, club: 1, halls: 2, theaters: 3, theatres: 3, amphitheaters: 4, amphitheatres: 4, arenas: 5, stadiums: 5 };
  var DCC = ['rgba(242,237,227,.45)', '#8E7A4E', '#B39A58', '#D1B04C', '#E7C356', '#F6D466'], DCW = [2, 4, 6, 8, 10, 12];
  function dcCss() {
    if (document.getElementById('pk-dc-css')) return;
    var R = '.pk-vo.pk-vo-dc:not(#pkz#pkz#pkz#pkz)', B = '"Bricolage Grotesque",system-ui,sans-serif', D = '"Pickathon 2014",sans-serif', s = document.createElement('style');
    s.id = 'pk-dc-css';
    s.textContent = [
      R + '{--dcCard:#1C191A;--dcGold:#D6B54A;--dcGt:#F2CF62;--dcCr:#F2EDE3;--dcMut:rgba(242,237,227,.62);--dcLine:rgba(242,237,227,.1);background:rgba(12,10,10,.74)!important;inset:0!important;top:0!important;padding:0!important;margin:0!important;transform:none!important;translate:none!important;height:auto!important;max-height:none!important;border-radius:0!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain;scrollbar-width:none}',
      R + '::-webkit-scrollbar{display:none}',
      R + ' .pk-vo-col{position:relative!important;display:block!important;box-sizing:border-box!important;width:min(1120px,calc(100vw - 96px))!important;max-width:none!important;height:auto!important;min-height:0!important;margin:32px auto 64px!important;padding:0!important;background:var(--dcCard)!important;border-radius:16px!important;overflow:clip!important;box-shadow:0 30px 80px rgba(0,0,0,.6)!important;transform:none!important;top:auto!important;left:auto!important}',
      R + ' .pk-vo-col::after,' + R + ' .pk-vo-col::before{display:none!important}',
      /* Dec 18 (Zale Dec 17 22:03-22:08, approved): as you scroll, the video shrinks in place and the whole card narrows with it (the reading
         width is always the video's width); the video and the series bar stay pinned at the top and everything scrolls under them */
      R + ' .pk-vo-col{width:var(--dcW,min(1120px,calc(100vw - 96px)))!important;overflow:visible!important;transition:width .32s cubic-bezier(.2,.8,.2,1)!important}',
      '@media (prefers-reduced-motion:reduce){' + R + ' .pk-vo-col{transition:none!important}}',
      R + ' .pk-vo-col>.pk-vo-fr.pk-vo-fr{position:relative!important;top:auto!important;z-index:30!important}',   /* Dec 18 11:48: the video scrolls away (one-width card) */
      R + ' .pk-vo-col>.pk-dc-tb{z-index:40!important}',
      R + ' .pk-vo-col>.pk-dc-pb.pk-dc-pb{display:block!important;position:sticky!important}',
      /* one-width card: once the video has gone, the slim bar IS the top band (back and X sit on it, left and right) */
      R + '.pk-dc-nar .pk-dc-tb:before{display:none!important}' + R + '.pk-dc-nar .pk-dc-pb{z-index:31!important;top:0!important;padding-left:76px!important;padding-right:76px!important}' + '.pk-vo.pk-vo-dc.pk-dc-nar .pk-dc-tb{z-index:32!important}',
      R + ' .pk-dc-pb{position:sticky;top:var(--dcVH,0px);z-index:29;padding:10px var(--dcPX,48px);background:var(--dcCard);box-shadow:0 1px 0 rgba(242,237,227,.12),0 12px 16px -10px rgba(0,0,0,.75)}',
      R + ' .pk-dc-pb .hd{padding:12px 0 6px}' + R + '.pk-dc-nar .pk-dc-pb .hd{display:none}' + R + ':not(.pk-dc-nar) .pk-dc-pb .r1{display:none!important}',
      R + ' .pk-dc-pb .hk{display:flex;align-items:center;gap:10px}' + R + ' .pk-dc-pb .hk img{width:34px;height:34px;border-radius:7px;background:#000}' + R + ' .pk-dc-pb .hk b{font:400 20px/1 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:var(--dcCr)}' + R + ' .pk-dc-pb .hk i{font:700 13px/1 ' + B + ';font-style:normal;letter-spacing:.04em;text-transform:uppercase;color:var(--dcGt)}',
      R + ' .pk-dc-pb .hb{margin-top:14px;font:400 46px/1 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:var(--dcCr);overflow-wrap:anywhere}',
      R + ' .pk-dc-pb .hd{position:relative}' + R + ' .pk-dc-pb .pk-dc-shr{position:absolute;right:0;top:0;margin:0;gap:8px}' + R + ' .pk-dc-pb .pk-dc-shr svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' + R + '.pk-dc-one .pk-dc-pb .pk-dc-shr span,' + R + ' .pk-dc-pb .pk-dc-shr[hidden]{display:none}',
      R + ' .pk-dc-pb .hs{margin-top:8px;display:flex;gap:10px;align-items:baseline}' + R + ' .pk-dc-pb .hs u:empty{display:none}' + R + ' .pk-dc-pb .hs u{text-decoration:none;font:800 12px/1 ' + B + ';letter-spacing:.14em;text-transform:uppercase;color:var(--dcGt)}' + R + ' .pk-dc-pb .hs em{font:500 15px/1.2 ' + B + ';font-style:normal;color:rgba(242,237,227,.75)}',
      R + ':not(.pk-dc-nar) .pk-dc-pb{position:relative!important;box-shadow:none;border-bottom:1px solid rgba(242,237,227,.12)}',
      R + ' .pk-dc-nxe{display:inline-flex!important;flex-direction:row!important;align-items:center!important;width:auto!important;padding:0 14px 0 5px!important;gap:8px;border-radius:999px!important}' + R + ' .pk-dc-nxe img{width:44px;height:32px;object-fit:cover;border-radius:6px}' + R + ' .pk-dc-nxe span{font:700 13px/1 ' + B + ';white-space:nowrap}' + R + ' .pk-dc-nxe[hidden]{display:none!important}',
      R + ' .pk-dc-pb .r1{display:flex;align-items:center;gap:10px;min-width:0;height:44px}',
      R + ' .pk-dc-pb .r1>img{width:34px;height:34px;border-radius:7px;flex:none;background:#000}',
      R + ' .pk-dc-pb .r1>b{flex:none;font:400 22px/1 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;color:var(--dcCr)}',
      R + ' .pk-dc-pb .se{flex:none;font:700 13px/1 ' + B + ';font-style:normal;color:var(--dcGt);white-space:nowrap}',
      R + ' .pk-dc-pb .wh{flex:1;min-width:0;font:600 14px/1.2 ' + B + ';color:rgba(242,237,227,.88);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      R + ' .pk-dc-pb .wh b{font:400 22px/1 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:var(--dcCr);margin-left:6px}' + R + ' .pk-dc-pb .wh em{font:500 14px/1 ' + B + ';font-style:normal;color:rgba(242,237,227,.75);margin-left:10px}',
      /* Dec 18 02:36 (Zale: "all below, in the bar"): the video never carries the band name or series; only its controls, on hover */
      R + ' .pk-vo-col:has(>.pk-dc-pb) .pk-dc-ov .k,' + R + ' .pk-vo-col:has(>.pk-dc-pb) .pk-dc-ov .n{display:none!important}',
      R + ' .pk-vo-col:has(>.pk-dc-pb) .pk-dc-ov::before{height:30%!important}',
      R + ' .pk-dc-pb .nx{flex:none;display:flex;align-items:center;gap:8px;padding:0 0 0 12px;border:0;border-left:1px solid rgba(242,237,227,.12);background:none;color:var(--dcCr);cursor:pointer;text-align:left;max-width:200px}',
      R + ' .pk-dc-pb .nx img{width:56px;height:34px;object-fit:cover;border-radius:5px;flex:none}',
      R + ' .pk-dc-pb .nx u{display:block;text-decoration:none;font:800 9.5px/1.2 ' + B + ';letter-spacing:.14em;text-transform:uppercase;color:var(--dcMut)}',
      R + ' .pk-dc-pb .nx span b{display:block;font:800 13px/1.2 ' + B + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      R + ' .pk-dc-eps.has-bt>.pk-vo-cb{display:none!important}',
      R + ' .pk-vo-col:has(>.pk-dc-pb) .pk-dc-ov .now{display:none!important}',   /* the series line is said once, in the bar under the video */   /* Zale 01:55: the season covers row is the season picker; no second series bar */
      R + '.pk-dc-one .pk-dc-pb .nx span{display:none}' + R + '.pk-dc-one .pk-dc-pb .r1>b{font-size:19px!important}',
      /* once the card has narrowed, the words and controls live in the pinned bar, so the video itself stays clean */
      R + ':not(.pk-dc-nar):not(.pk-dc-mid):not(.pk-dc-one)' + ' .pk-dc-pb{display:none!important}' + R + ':not(.pk-dc-nar):not(.pk-dc-mid):not(.pk-dc-one)' + ' .pk-dc-ov{z-index:21}' + R + ':not(.pk-dc-nar):not(.pk-dc-mid):not(.pk-dc-one)' + ' .pk-vo-col .pk-dc-ov .k{display:flex!important;align-items:center;gap:10px;flex-wrap:wrap}' + R + ':not(.pk-dc-nar):not(.pk-dc-mid):not(.pk-dc-one)' + ' .pk-vo-col .pk-dc-ov .n{display:block!important}',
      /* one pattern (Zale Dec 21 01:41): the series says itself once (its story, then one season picker); episode tiles carry their words on the photo over a soft gradient */
      R + ' .pk-dc-1p > .pk-dc-eps:not(.pk-dc-s1) .pk-vo-cb,' + R + ' .pk-dc-1p > .pk-dc-eps:not(.pk-dc-s1) .th,' + R + ' .pk-dc-1p .pk-dc-s1 .pk-dcsl{display:none!important}',
      R + ' .pk-dc-1p .pk-dc-s1 .pk-vo-up button.one .ov:not(#pkz){display:flex!important;flex-direction:column;justify-content:flex-end;position:absolute;inset:0;padding:12px;background:linear-gradient(transparent 45%,rgba(12,10,11,.72) 78%,rgba(12,10,11,.9));pointer-events:none}' + R + ' .pk-dc-1p .pk-dc-s1 .pk-vo-up button.one .ut:not(#pkz){display:none!important}' + R + ' .pk-dc-1p .pk-dc-s1 .pk-vo-up button.one .tb{position:relative}',
      R + ' .pk-dc-1p .pk-dc-s1 button.one .pk-vo-epr:not(#pkz),' + R + ' .pk-dc-ke .ds-card-play:not(#pkz){display:none!important}',   /* R033: no play rings on grid tiles */
      '.pk-vo .pk-vo-fr.pk-vo-ld:not(.pk-vo-ldv)>.pk-vo-spn:not(#pkz#pkz){opacity:0!important;transition:opacity .3s}',
      R + ' .pk-dc-ov .gn{display:none}' + R + ':not(.pk-dc-nar):not(.pk-dc-mid):not(.pk-dc-one) .pk-dc-ov .gn:not(:empty){display:block;margin:14px 0 -8px;font:800 14px/1.2 ' + B + ';letter-spacing:.16em;text-transform:uppercase;color:var(--dcGt)}',
      R + ' .pk-dc-ov .k.pk-hk img{width:42px;height:42px;border-radius:8px;background:#000}' + R + ' .pk-dc-ov .k.pk-hk img[hidden]{display:none}' + R + ' .pk-dc-ov .k.pk-hk b{font:400 30px/1 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:var(--dcCr)}' + R + ' .pk-dc-ov .k.pk-hk i{font:800 14px/1 ' + B + ';font-style:normal;letter-spacing:.06em;color:var(--dcGt)}' + R + ' .pk-dc-ov .k.pk-hk u{text-decoration:none;font:600 13px/1 ' + B + ';letter-spacing:0;text-transform:none;color:rgba(242,237,227,.7)}' + R + ' .pk-dc-ov .k.pk-hk u[hidden]{display:none}',
      R + ' .pk-dc-ovs{display:none!important}' + R + ':not(.pk-dc-nar):not(.pk-dc-mid):not(.pk-dc-one)' + ' .pk-dc-ovs:not([hidden]){display:grid!important;position:absolute;top:22px;right:22px;pointer-events:auto}' + R + '.pk-dc-idle .pk-dc-ovs{pointer-events:none!important}',
      R + '.pk-dc-mid .pk-dc-ov .k,' + R + '.pk-dc-mid .pk-dc-ov .n,' + R + '.pk-dc-one .pk-dc-ov .k,' + R + '.pk-dc-one .pk-dc-ov .n,' + R + '.pk-dc-mid .pk-dc-ov .now,' + R + '.pk-dc-one .pk-dc-ov .now{display:none!important}',
      R + '.pk-dc-mid .pk-dc-ov::before,' + R + '.pk-dc-one .pk-dc-ov::before{height:34%!important}' + R + '.pk-dc-mid .pk-dc-ov .in,' + R + '.pk-dc-one .pk-dc-ov .in{left:20px;right:20px;bottom:18px}' + R + '.pk-dc-mid .pk-vo-fr.pk-vo-yt .pk-dc-ov .in,' + R + '.pk-dc-one .pk-vo-fr.pk-vo-yt .pk-dc-ov .in{bottom:58px}',
      R + '.pk-dc-mid .pk-dc-mid,' + R + '.pk-dc-one .pk-dc-mid{grid-template-columns:minmax(0,1fr)!important;gap:24px!important;padding:28px var(--dcPX,48px) 24px!important}',
      R + '.pk-dc-one .pk-dc-tl .cols{grid-template-columns:1fr!important;gap:0!important}',
      R + '.pk-dc-mid .pk-dc-eps .pk-vo-up.pk-vo-eps{grid-template-columns:repeat(3,minmax(0,1fr))!important}',
      R + '.pk-dc-one .pk-dc-eps .pk-vo-up.pk-vo-eps,' + R + '.pk-dc-one .pk-dc-ke .row{grid-template-columns:repeat(2,minmax(0,1fr))!important}',
      R + '.pk-dc-mid .pk-dc-ke .row{grid-template-columns:repeat(3,minmax(0,1fr))!important}',
      R + ' .pk-vo-col>.pk-dc{transition:opacity .18s ease}' + R + '.pk-dc-swap .pk-vo-col>.pk-dc{opacity:0}',
      R + ' .pk-vo-col>:not(.pk-vo-fr):not(.pk-dc):not(.pk-dc-tb):not(.pk-dc-pb){display:none!important}',
      R + ' .pk-vo-fr{position:relative!important;inset:auto!important;top:auto!important;left:auto!important;width:100%!important;max-width:none!important;height:auto!important;aspect-ratio:16/9!important;margin:0!important;border-radius:0!important;transform:none!important;background-color:#000!important}',
      R + ' .pk-vo-fr>.pk-vo-bk,' + R + ' .pk-vo-fr>.pk-vo-dh,' + R + ' .pk-vo-fr>.pk-vo-pc,' + R + ' .pk-vo-fr>.pk-vo-shb,' + R + ' .pk-vo-fr>button:not(.pk-dc-c):not(.pk-dc-x):not(.pk-vo-snd):not([class*="cov"]){display:none!important}',
      R + ' .pk-vo-cov .pk-vo-covn,' + R + ' .pk-dc-eps .pk-vo-lnb,' + R + ' .pk-vo-fr>.pk-vo-snd,' + R + ' .pk-vo-fr>.pk-vo-capov,' + R + ' .pk-vo-fr>.pk-vo-pc{display:none!important}',
      /* the overlay on the video */
      R + ' .pk-dc-ov{position:absolute;inset:0;z-index:20;pointer-events:none;opacity:1;transition:opacity .35s}',
      R + '.pk-dc-idle .pk-dc-ov{opacity:0}',
      R + ' .pk-dc-ov :focus:not(:focus-visible),' + R + ' .pk-vo-fr:focus:not(:focus-visible),' + R + ' .pk-vo-fr :focus:not(:focus-visible){outline:none!important;box-shadow:none}',
      R + ' .pk-dc-ov::before{content:"";position:absolute;left:0;right:0;bottom:0;height:58%;background:linear-gradient(transparent,rgba(12,10,11,.7) 45%,rgba(12,10,11,.96))}',
      R + ' .pk-dc-ov .in{position:absolute;left:36px;right:36px;bottom:30px;display:flex;align-items:flex-end;gap:12px}',
      R + ' .pk-dc-ov .tt{flex:1;min-width:0}',
      R + ' .pk-dc-ov .k{display:block;font:700 14px/1.2 ' + B + ';letter-spacing:.14em;text-transform:uppercase;color:var(--dcGt)}',
      R + ' .pk-dc-ov .n{display:block;font:400 60px/1 ' + D + ';letter-spacing:.02em;color:var(--dcCr);margin:6px 0 16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-transform:uppercase}',
      R + ' .pk-dc-ov .n{font-family:' + D + '!important}',
      R + ' .pk-dc-ov .row{display:flex;gap:10px;align-items:center}',
      R + ' .pk-dc-ov .now{margin-left:8px;font:600 15px/1.3 ' + B + ';color:rgba(242,237,227,.85)}',
      R + ' .pk-dc-ov .now b{color:var(--dcGt)}',
      /* Dec 18: YouTube keeps its own bar at the bottom (embed terms; its full screen stays reachable), so ours sits just above it, and
         our gold line steps aside for YouTube's red one; our full-screen button stays */
      R + ' .pk-vo-fr.pk-vo-yt:not(.pk-vo-ld) .pk-dc-ov .in{bottom:66px}',
      R + ' .pk-vo-fr.pk-vo-yt .pk-dc-ov::before{height:62%}',
      /* Zale Dec 21 00:35: a gold progress line along the bottom edge of the video at all times (YouTube too), and a soft dark band
         that comes down over the top of the video with the controls, so the title space reads and YouTube's own top buttons (which
         we don't use) sit under it out of reach */
      R + ' .pk-dc-pr:not(#pkz){opacity:1!important;height:4px!important}',
      R + ' .pk-dc-tg{position:absolute;left:0;right:0;top:0;height:190px;z-index:20;background:linear-gradient(rgba(10,8,9,.92),rgba(10,8,9,.6) 50%,rgba(10,8,9,0));transition:opacity .35s;pointer-events:auto}',
      R + '.pk-dc-idle .pk-dc-tg{opacity:0;pointer-events:none}',   /* Zale 03:21: when the controls hide, a thin line inside the bottom of the frame says how far along (YouTube's own red bar shows while hovering) */
      R + ' .pk-dc-pr{transition:opacity .35s,height .35s}' + R + '.pk-dc-idle .pk-dc-pr{height:3px}',   /* our full screen stays on YouTube too (Zale 01:45): it takes our bar along */
      R + ' .pk-dc-ov .now{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;min-width:0;white-space:nowrap}',
      R + ' .pk-dc-ov .now .si{width:26px;height:26px;border-radius:5px;flex:none}',
      R + ' .pk-dc-ov .now .sn{font:400 19px/1 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:var(--dcCr)}',
      R + ' .pk-dc-ov .now .se{font:700 14px/1 ' + B + ';font-style:normal;color:var(--dcGt)}',
      R + ' .pk-dc-ov .now em{font:500 15px/1 ' + B + ';font-style:normal;color:rgba(242,237,227,.85);overflow:hidden;text-overflow:ellipsis}',
      R + ' .pk-dc-c{pointer-events:auto;flex:none;width:48px;height:48px;padding:0;border-radius:50%;background:rgba(21,17,15,.5);border:1.5px solid rgba(242,237,227,.5);display:grid;place-items:center;color:var(--dcCr);cursor:pointer}',
      R + ' .pk-dc-c:hover{border-color:var(--dcCr);background:rgba(21,17,15,.75)}',
      R + ' .pk-dc-c:focus-visible{outline:2px solid var(--dcGt);outline-offset:2px}',
      R + ' .pk-dc svg,' + R + ' .pk-dc-ov svg,' + R + ' .pk-dc-x svg{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
      R + ' .pk-dc-c svg{width:20px;height:20px}',
      R + ' .pk-dc-pr{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(242,237,227,.18);z-index:21;pointer-events:none}',
      R + ' .pk-dc-pr i{display:block;width:0;height:100%;background:var(--dcGold);transition:width .5s linear}',
      R + ' .pk-dc-x{position:absolute;top:18px;right:18px;z-index:22;width:44px;height:44px;padding:0;border:1.5px solid rgba(242,237,227,.6);box-shadow:0 2px 12px rgba(0,0,0,.5);border-radius:50%;background:rgba(21,17,15,.8);display:grid;place-items:center;color:var(--dcCr);cursor:pointer}',
      R + ' .pk-dc-x svg{width:20px;height:20px}' + R + ' .pk-dc-bk{right:auto;left:18px}' + '.pk-vo.pk-vo-dc .pk-dc-tb{position:sticky;top:0;height:0;z-index:30}' + '.pk-vo.pk-vo-dc .pk-dc-tb:before{content:"";position:absolute;left:0;right:0;top:0;height:80px;background:linear-gradient(#1C191A 55%,rgba(28,25,26,0));opacity:0;transition:opacity .2s;pointer-events:none}.pk-vo.pk-vo-dc.pk-dc-pin .pk-dc-tb:before{opacity:1}' + R + ' .pk-dc-x svg{width:22px;height:22px}',
      /* the middle */
      R + ' .pk-dc{display:block;color:var(--dcCr);font:400 16px/1.45 ' + B + '}',
      R + ' .pk-dc-mid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:64px;padding:40px 48px 34px}',
      R + ' .pk-dc-mid .hook{margin:0 0 18px;font:800 30px/1.2 ' + B + ';letter-spacing:-.01em;color:var(--dcCr)}',
      R + ' .pk-dc-mid .hook em{font-style:normal;color:var(--dcGt)}',
      R + ' .pk-dc-mid .lead p:not(.hook){margin:0 0 14px;font-size:18px;line-height:1.62;color:rgba(242,237,227,.88);max-width:36em}',
      R + ' .pk-dc-facts{border-top:2px solid var(--dcGold);padding-top:4px;align-self:start}',
      R + ' .pk-dc-facts>div{padding:12px 0;border-bottom:1px solid var(--dcLine)}',
      R + ' .pk-dc-facts b{display:block;font:700 12px/1.3 ' + B + ';letter-spacing:.14em;text-transform:uppercase;color:var(--dcMut);margin-bottom:3px}',
      R + ' .pk-dc-facts span{font-size:16px;color:var(--dcCr)}',
      R + ' .pk-dc-facts .fol{display:flex;flex-wrap:wrap;gap:10px;padding-top:16px}',
      R + ' .pk-dc-facts .fol a{width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(242,237,227,.35);display:grid;place-items:center;color:var(--dcCr)}',
      R + ' .pk-dc-facts .fol a:hover{border-color:var(--dcGt);color:var(--dcGt)}',
      R + ' .pk-dc-facts .fol svg{width:20px;height:20px}',
      R + ' .pk-dc-btn{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 22px;border-radius:999px;border:1.5px solid var(--dcGold);background:rgba(214,181,74,.14);color:var(--dcGt);font:700 14px/1 ' + B + ';letter-spacing:.08em;text-transform:uppercase;cursor:pointer}',
      /* Dec 18 (Zale Dec 17 21:46: "really terrible buttons"): Build the next one is a quiet outline link, not a gold pill */
      R + ' .pk-dc-btn.bw{height:40px;padding:0 18px;border-color:rgba(242,237,227,.35);background:transparent;color:#F2EDE3;font-size:13px;margin-top:6px}' + R + ' .pk-dc-btn.bw:hover{border-color:#F2EDE3}',
      '.pk-vo:not(.pk-vo-dc) .pk-vo-cb .sub .sy{display:none}',
      R + ' .pk-dc-btn:hover{background:rgba(214,181,74,.26)}',
      R + ' .pk-dc-btn svg{width:16px;height:16px}',
      R + ' .pk-dc-tog{display:flex;justify-content:center;padding:0 48px 34px}',
      /* the timeline */
      R + ' .pk-dc-tl{position:relative;border-top:1px solid var(--dcLine);padding:34px 48px 0}',
      R + ' .pk-dc-tl[hidden]{display:none}',
      R + ' .pk-dc-tl .tlh{display:flex;align-items:baseline;gap:16px;margin:0 0 30px}',
      R + ' .pk-dc-tl .tlh b{font:700 14px/1 ' + B + ';letter-spacing:.16em;color:var(--dcGt);text-transform:uppercase}',
      R + ' .pk-dc-tl .tlh span{color:var(--dcMut);font-size:17px}',
      R + ' .pk-dc-tl .cols{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:0 96px}',
      R + ' .pk-dc-tl ul{list-style:none;margin:0;padding:0 0 0 64px;position:relative;z-index:2}',
      R + ' .pk-dc-tl li{position:relative;padding:0 0 34px;font-size:18px;line-height:1.45;color:rgba(242,237,227,.88)}',
      R + ' .pk-dc-tl li>b{display:block;font:800 22px/1.1 ' + B + ';color:var(--dcCr);margin-bottom:6px}',
      R + ' .pk-dc-tl li>i{display:block;font-style:normal}',
      R + ' .pk-dc-tl li.w>i{color:var(--dcGt);font-weight:700}',
      R + ' .pk-dc-tl li.fut>b{color:var(--dcGt)}',
      R + ' .pk-dc-tl .nd{position:absolute;left:-64px;top:-6px;width:40px;height:40px;box-sizing:border-box;border-radius:50%;background:var(--dcCard);border:3px solid var(--tc);display:grid;place-items:center;color:var(--tc);z-index:3}',
      R + ' .pk-dc-tl .nd svg{width:20px;height:20px}',
      R + ' .pk-dc-tl .tier{display:inline-flex;align-items:center;gap:7px;margin-top:12px;padding:6px 14px 6px 10px;border-radius:999px;background:var(--tc);color:#1C191A;font:800 12px/1 ' + B + ';letter-spacing:.14em;text-transform:uppercase}',
      R + ' .pk-dc-tl .tier svg{width:16px;height:16px}',
      R + ' .pk-dc-tl .tier.fut{background:transparent;color:var(--dcGt);border:1.5px dashed var(--dcGt)}',
      R + ' .pk-dc-tl li[data-t="0"]{--tc:rgba(242,237,227,.45)}' + R + ' .pk-dc-tl li[data-t="1"]{--tc:#8E7A4E}' + R + ' .pk-dc-tl li[data-t="2"]{--tc:#B39A58}' +
        R + ' .pk-dc-tl li[data-t="3"]{--tc:#D1B04C}' + R + ' .pk-dc-tl li[data-t="4"]{--tc:#E7C356}' + R + ' .pk-dc-tl li[data-t="5"]{--tc:#F6D466}',
      R + ' .pk-dc-tl li.pk{display:flex;align-items:center;gap:20px;padding-bottom:30px}',
      R + ' .pk-dc-tl li.pk .nd{left:-70px;top:47px;width:52px;height:52px;border:0;padding:0;box-shadow:0 0 0 5px var(--dcCard);z-index:4}',
      R + ' .pk-dc-tl li.pk .nd img{width:52px;height:52px;object-fit:contain;border-radius:50%}',
      R + ' .pk-dc-tl .im{position:relative;display:block;flex:none;width:260px;margin:0 0 0 -24px;height:146px;padding:0;border:0;border-radius:12px;overflow:hidden;z-index:2;background:#000;box-shadow:0 0 0 1.5px rgba(214,181,74,.75),0 14px 34px rgba(0,0,0,.45);cursor:pointer;text-align:left;color:var(--dcCr)}',
      R + ' .pk-dc-tl div.im{cursor:default}',
      R + ' .pk-dc-tl .im>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
      R + ' .pk-dc-tl .im::after{content:"";position:absolute;inset:0;background:rgba(21,17,15,.15)}',
      R + ' .pk-dc-tl .lw{display:block;flex:1;min-width:0}',
      R + ' .pk-dc-tl .lw .wmk{display:block;width:89px;height:35px;background:no-repeat right center/auto 35px;filter:drop-shadow(0 2px 8px rgba(0,0,0,.6))}',
      R + ' .pk-dc-tl .lw .wm{display:block;font:400 30px/1 ' + D + ';letter-spacing:.04em;color:#FFFEF2;text-shadow:0 2px 8px rgba(0,0,0,.6)}',
      R + ' .pk-dc-tl .lw span{display:block;margin-top:6px;font:500 17px/1.4 ' + B + ';color:rgba(242,237,227,.88)}',
      R + ' .pk-dc-tl .im .dts{position:absolute;left:0;right:0;justify-content:center;bottom:10px;z-index:3;display:flex;gap:6px}',
      R + ' .pk-dc-tl .im .dts i{width:7px;height:7px;border-radius:50%;background:rgba(242,237,227,.35)}',
      R + ' .pk-dc-tl .im .dts i:first-child{background:var(--dcGold)}',
      R + ' .ds-card-play.pk-dc-ring{position:absolute;left:50%;top:50%;z-index:3;margin:0;transform:translate(-50%,-50%)}' + R + ' .pk-dc-tl .im .pk-dc-ring{width:48px;height:48px;border-width:2.5px}' + R + ' .pk-dc-tl .im .pk-dc-ring::after{left:17px;top:12px;border-left-width:17px;border-top-width:10px;border-bottom-width:10px}',
      R + ' .pk-dc-ring{width:68px;height:68px;border-radius:50%;border:3px solid rgba(255,255,255,.95);background:rgba(21,17,15,.35);box-sizing:border-box}',
      R + ' .pk-dc-ring::after{content:"";position:absolute;left:24px;top:17px;border-left:24px solid rgba(255,255,255,.95);border-top:14px solid transparent;border-bottom:14px solid transparent}',
      R + ' .pk-dc-ring.sm{width:50px;height:50px;border-width:2.5px}' + R + ' .pk-dc-ring.sm::after{left:18px;top:12.5px;border-left-width:17px;border-top-width:10px;border-bottom-width:10px}',
      R + ' .pk-dc-tl svg.cn{position:absolute;left:0;top:0;z-index:1;pointer-events:none;overflow:visible}',
      R + ' .pk-dc-tl .end{display:flex;justify-content:center;margin-top:28px;padding:28px 0 34px;border-top:1px solid rgba(242,237,227,.12)}',
      /* episodes */
      R + ' .pk-dc-eps{border-top:1px solid var(--dcLine);padding:26px 48px 40px}',
      R + ' .pk-dc-eps.pk-dc-s1{padding:24px var(--dcPX,48px) 8px;border-top:0}' + R + ' .pk-dc-s2{padding:0 var(--dcPX,48px) 26px}' + R + ' .pk-dc-s2 .pk-dc-bt{margin-top:10px}',
      R + ' .pk-dc-ah{border-top:1px solid var(--dcLine);padding:30px var(--dcPX,48px) 0;font:800 12px/1 ' + B + ';letter-spacing:.16em;text-transform:uppercase;color:var(--dcGt)}',
      R + ' .pk-dc-ah+.pk-dc-mid{padding-top:16px!important}' + R + ' .pk-dc-rm .bw{margin-top:18px}',
      R + ' .pk-dc-eps .ah{display:flex;align-items:center;gap:16px;margin:0 0 16px}',
      R + ' .pk-dc-eps .ah .lbl{font:700 13px/1 ' + B + ';letter-spacing:.16em;color:var(--dcGt);text-transform:uppercase}',
      R + ' .pk-dc-eps .ah .cnt{margin-left:auto;color:var(--dcMut);font:600 15px/1 ' + B + '}',
      R + ' .pk-dc-back{display:inline-flex;align-items:center;gap:6px;height:44px;padding:0 18px 0 12px;border-radius:999px;border:1.5px solid rgba(242,237,227,.4);background:none;color:var(--dcCr);font:700 13px/1 ' + B + ';letter-spacing:.08em;text-transform:uppercase;cursor:pointer}',
      R + ' .pk-dc-back:hover{border-color:var(--dcCr)}' + R + ' .pk-dc-back svg{width:16px;height:16px}',
      /* the player's own bar and episode list, moved in: laid flat inside the card */
      R + ' .pk-dc-eps .pk-vo-cb{position:static!important;inset:auto!important;width:auto!important;max-width:none!important;height:auto!important;min-height:0!important;margin:0 0 14px!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;transform:none!important;z-index:auto!important}',
      R + ' .pk-dc-eps .pk-vo-cb.l2{width:100%!important;box-sizing:border-box!important;display:flex!important;flex-direction:row!important;align-items:center!important;flex-wrap:wrap!important;gap:10px 16px!important;cursor:default!important;text-align:left!important}',
      R + ' .pk-dc-eps .pk-vo-cb.l2>img.lg{order:1}',
      R + ' .pk-dc-eps .pk-vo-cb .tg{order:2;display:flex!important;width:auto!important;height:auto!important;margin:0!important;padding:3px!important;border:1.5px solid rgba(242,237,227,.4)!important;border-radius:999px!important;background:none!important;gap:0!important}',
      R + ' .pk-dc-eps .pk-vo-cb .tg .tb{display:flex!important;align-items:center!important;gap:6px!important;flex:none!important;width:auto!important;height:auto!important;padding:10px 20px!important;margin:0!important;border:0!important;border-radius:999px!important;background:none!important;font:700 14px/1 ' + B + '!important;letter-spacing:.08em!important;text-transform:uppercase!important;font-style:normal!important;color:var(--dcMut)!important;cursor:pointer}',
      R + ' .pk-dc-eps .pk-vo-cb .tg .tb::after,' + R + ' .pk-dc-eps .pk-vo-cb .tg .tb::before{display:none!important}',
      R + ' .pk-dc-eps .pk-vo-cb .tg .tb.on{background:var(--dcCr)!important;color:#2B2628!important}',
      R + ' .pk-dc-eps .pk-vo-cb .tg .tb svg{display:none!important}',
      R + ' .pk-dc-eps .pk-vo-cb .q:not(#pkz){order:3;margin:0 0 0 auto!important;display:flex!important;align-items:center!important;gap:8px!important;height:48px!important;padding:0 22px!important;border:1.5px solid rgba(242,237,227,.4)!important;border-radius:999px!important;font:700 14px/1 ' + B + '!important;letter-spacing:.08em!important;text-transform:uppercase!important;color:var(--dcMut)!important;white-space:nowrap!important;line-height:1!important}',
      R + ' .pk-dc-eps .pk-vo-cb .q i{font-style:normal!important;color:var(--dcCr)!important;border:0!important;text-decoration:none!important;cursor:pointer;font:inherit!important;letter-spacing:inherit!important}',
      R + ' .pk-dc-eps .pk-vo-cb .q i[data-pk=st]{color:var(--dcGt)!important}',
      R + ' .pk-dc-eps .pk-vo-cb .q i::after{display:none!important}',
      R + ' .pk-dc-eps .pk-vo-cb .q::after{content:"";width:8px;height:8px;margin:-4px 0 0 2px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg)}',
      R + ' .pk-dc-eps .pk-vo-cb .cs{order:4;flex:0 0 100%!important;display:block!important;width:100%!important;margin:4px 0 0!important;position:static!important}',
      R + ' .pk-dc-eps .pk-vo-cb .cs .ct{display:block!important;font:600 14px/1.2 ' + B + '!important;color:var(--dcMut)!important;letter-spacing:0!important;text-transform:none!important}',
      R + ' .pk-dc-eps .pk-vo-cb .cs .ct b{color:var(--dcCr)!important}',
      R + ' .pk-dc-eps .pk-vo-cb .cs u{display:block!important;position:static!important;width:100%!important;height:3px!important;margin:8px 0 0!important;background:rgba(242,237,227,.14)!important;text-decoration:none!important}',
      R + ' .pk-dc-eps .pk-vo-cb .cs u i{display:block!important;height:100%!important;background:var(--dcGold)!important}',
      R + ' .pk-dc-eps .pk-vo-cb.l2>img.lg{height:44px!important;width:auto!important;margin:0!important}',
      R + ' .pk-dc-eps .pk-vo-upw{position:relative!important;inset:auto!important;display:block!important;width:auto!important;height:auto!important;max-height:none!important;min-height:0!important;padding:0!important;margin:0!important;transform:none!important;overflow:visible!important}',
      R + ' .pk-dc-eps .pk-vo-upw::after,' + R + ' .pk-dc-eps .pk-vo-arr,' + R + ' .pk-dc-eps .pk-vo-eh{display:none!important}',
      R + ' .pk-dc-eps .pk-vo-up.pk-vo-eps{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:14px!important;overflow:visible!important;height:auto!important;max-height:none!important;padding:0!important;margin:0!important;flex-flow:unset!important}',
      R + ' .pk-dc-eps .pk-vo-up.pk-vo-eps>button{width:auto!important;height:auto!important;max-height:none!important;aspect-ratio:4/5!important;border-radius:10px!important;margin:0!important}',
      R + ' .pk-dc-eps .pk-vo-up.pk-vo-eps>.pk-vo-ym{display:none!important}',
      /* Dec 23 (Zale 01:08, desktop): the episodes are ONE row that slides sideways, headed Up next, never a grid three or four rows deep;
         the playing tile carries the moving bars; the liner notes and timeline are simply open (no Read / Close button) */
      R + ' .pk-dc-eps .pk-vo-up.pk-vo-eps:not(#pkz){display:flex!important;flex-flow:row nowrap!important;grid-template-columns:none!important;gap:14px!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none!important;scroll-snap-type:x proximity;scroll-behavior:smooth;position:relative!important}',
      R + ' .pk-dc-eps .pk-vo-up.pk-vo-eps::-webkit-scrollbar{display:none}',
      R + ' .pk-dc-eps .pk-vo-up.pk-vo-eps>button:not(#pkz){flex:0 0 calc((100% - 56px)/5)!important;scroll-snap-align:start}',
      R + '.pk-dc-mid .pk-dc-eps .pk-vo-up.pk-vo-eps>button:not(#pkz){flex-basis:calc((100% - 28px)/3)!important}',
      R + '.pk-dc-one .pk-dc-eps .pk-vo-up.pk-vo-eps>button:not(#pkz){flex-basis:calc((100% - 14px)/2)!important}',
      R + ' .pk-dc-unh{display:flex;align-items:center;gap:10px;margin:0 0 16px}',
      R + ' .pk-dc-unh .lbl{margin-right:auto;font:700 13px/1 ' + B + ';letter-spacing:.16em;color:var(--dcGt);text-transform:uppercase}',
      R + ' .pk-dc-unh button{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;border-radius:50%;border:1.5px solid rgba(242,237,227,.4);background:none;color:var(--dcCr);cursor:pointer}',
      R + ' .pk-dc-unh button:disabled{opacity:.3;cursor:default}',
      R + ' .pk-dc-unh button:not(:disabled):hover{border-color:var(--dcGold);color:var(--dcGold)}',
      R + ' .pk-dc-eps .pk-vo-eps>button[aria-current=true] u.nw::before{content:"";display:inline-block;width:14px;height:12px;margin-right:7px;vertical-align:-1px;background:linear-gradient(currentColor,currentColor) 0 100%/3px 40% no-repeat,linear-gradient(currentColor,currentColor) 5.5px 100%/3px 90% no-repeat,linear-gradient(currentColor,currentColor) 11px 100%/3px 60% no-repeat;animation:pkNpq 1.1s ease-in-out infinite alternate}',
      '@keyframes pkNpq{0%{background-size:3px 30%,3px 90%,3px 50%}50%{background-size:3px 90%,3px 40%,3px 100%}100%{background-size:3px 50%,3px 70%,3px 30%}}',
      '@media (prefers-reduced-motion:reduce){' + R + ' .pk-dc-eps .pk-vo-eps>button[aria-current=true] u.nw::before{animation:none}}',
      R + ' .pk-dc-tog,' + R + ' .pk-dc-tl .end{display:none!important}',
      /* Zale Dec 21 01:45: an artist's own series (Lake Street Dive at Pickathon) uses the same episode tiles as every other series */
      R + ' .pk-dc-rm{margin:0 0 22px}',
      R + ' .pk-dc-rm .k{display:block;font:700 13px/1 ' + B + ';letter-spacing:.16em;color:var(--dcGt);text-transform:uppercase}',
      R + ' .pk-dc-rm b{display:block;margin:8px 0 10px;font:400 40px/1 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:var(--dcCr)}',
      R + ' .pk-dc-rm p{max-width:46em;margin:0 0 8px;font-size:17px;line-height:1.55;color:rgba(242,237,227,.85)}',
      R + ' .pk-dc-rm p.th{color:var(--dcCr);font-weight:600}',
      R + ' .pk-dc-rm p.th span{color:var(--dcGt);margin-right:10px;font-weight:800}',
      R + ' .pk-dc-eps button.pk-dc-off{display:none!important}',
      R + ' .pk-dc-eps:has(.pk-dc-sea) .pk-dc-yr{display:none!important}',
      R + ' .pk-dc-sea{position:relative;display:flex;flex-direction:column;gap:2px;padding:0 20px 0 18px;border-left:1px solid rgba(242,237,227,.25);cursor:pointer}',
      R + ' .pk-dc-sea .l{font:500 14px/1.2 ' + B + ';color:var(--dcMut)}',
      R + ' .pk-dc-sea b{position:relative;font:400 26px/1.1 ' + D + '!important;color:var(--dcGt);border-bottom:2px solid var(--dcGt);padding-right:22px}',
      R + ' .pk-dc-sea b::after{content:"";position:absolute;right:2px;top:50%;margin-top:-3px;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid var(--dcGt)}',
      R + ' .pk-dc-sea select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}',
      R + ' .pk-dc-sea:focus-within b{outline:2px solid var(--dcGt);outline-offset:3px}',
      R + ' .pk-dc-bt{margin:22px 0 6px}',
      R + ' .pk-dc-bt>.k{display:block;margin:0 0 12px;font:700 13px/1 ' + B + ';letter-spacing:.16em;color:var(--dcGt);text-transform:uppercase}',
      R + ' .pk-dc-bt .row{position:relative;display:flex;align-items:flex-start;gap:14px;overflow-x:auto;padding:5px 5px 14px;scrollbar-width:thin;scrollbar-color:rgba(242,237,227,.25) transparent}',

      R + ' .pk-dc-bt .bd{position:relative;flex:0 0 280px;display:block;padding:0;border:0;background:none;text-align:left;color:var(--dcCr);cursor:pointer}',
      R + ' .pk-dc-bt .bd .ph{position:relative;z-index:1;display:block;height:168px;border-radius:10px;overflow:hidden;background:linear-gradient(135deg,#2a2527,#1f1b1c);box-shadow:0 0 0 1.5px rgba(214,181,74,.35)}',
      R + ' .pk-dc-bt .bd .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
      R + ' .pk-dc-bt .bd.on .ph{box-shadow:0 0 0 3px var(--dcGt)}',
      R + ' .pk-dc-bt div.bd{cursor:default}' + R + ' .pk-dc-bt .bd.nf .ph{opacity:.7}' + R + ' .pk-dc-bt .bd .nfl{font-style:italic}',
      R + ' .pk-dc-bt button.bd:hover .ph{box-shadow:0 0 0 2px var(--dcCr)}',


      R + ' .pk-dc-bt .bd .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 38%,rgba(21,17,15,.9))}',
      R + ' .pk-dc-bt .bd .ov{position:absolute;left:14px;right:12px;bottom:12px;z-index:3;color:var(--dcCr)}',
      R + ' .pk-dc-bt .bd .ov i{display:block;font:700 12px/1.2 ' + B + ';font-style:normal;letter-spacing:.14em;text-transform:uppercase;color:var(--dcGt)}',
      R + ' .pk-dc-bt .bd .ov b{display:block;margin-top:4px;font:400 22px/1.05 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:var(--dcCr)}',
      R + ' .pk-dc-bt .bd .ov i{display:flex;align-items:center;gap:7px;color:var(--dcCr);letter-spacing:.12em}' + R + ' .pk-dc-bt .bd .ov i .si{width:22px;height:22px;flex:none;border-radius:4px}',
      R + ' .pk-dc-bt .bd .ov em{display:block;margin-top:3px;font:700 12px/1.2 ' + B + ';font-style:normal;letter-spacing:.14em;text-transform:uppercase;color:var(--dcGt)}',
      R + ' .pk-dc-bt .bd .np{position:absolute;left:10px;top:10px;z-index:3;padding:4px 9px;border-radius:999px;background:var(--dcGold);color:#15110F;font:800 11px/1.2 ' + B + ';letter-spacing:.1em;text-transform:uppercase}',
      R + ' .pk-dc-bt .bd .ov small{display:block;margin-top:4px;font:500 13px/1.3 ' + B + ';font-style:italic;color:var(--dcMut)}',
      R + ' .pk-dc-bt .bd .pk-dc-ring{position:absolute;left:50%;top:34%;z-index:3;margin:0;transform:translate(-50%,-50%)}',
      R + ' .pk-dc-bt .ms{position:relative;flex:0 0 150px;padding:80px 4px 0 0;font:500 14px/1.35 ' + B + ';color:rgba(242,237,227,.8)}',
      R + ' .pk-dc-bt .ms i{position:absolute;z-index:1;left:0;top:54px;width:17px;height:17px;border-radius:50%;background:var(--dcCard);border:3px solid var(--dcGold);box-sizing:border-box}',
      R + ' .pk-dc-bt .ms b{display:block;font:400 20px/1 ' + D + '!important;color:var(--dcCr);margin-bottom:4px}',
      R + ' .pk-dc-bt .bw{margin-top:10px;text-decoration:none}',
      R + ' .pk-dc-eps.has-bt .pk-vo-cb .sp{display:none!important}',
      R + ' .pk-dc-bt{position:relative}' + R + ' .pk-dc-bt::after{content:"";position:absolute;right:0;top:28px;width:60px;height:200px;background:linear-gradient(90deg,transparent,var(--dcCard));pointer-events:none}',
      R + ' .pk-dc-pl .pk-vo-upw,' + R + ' .pk-dc-pl .pk-vo-cb .pkpv-pegs,' + R + ' .pk-dc-pl .pk-vo-cb .pkpv-days{display:none!important}',
      R + ' .pk-dc-days{display:grid;grid-template-columns:repeat(var(--dn,4),minmax(0,1fr));gap:20px;margin-top:4px}',
      R + ' .pk-dc-days .col{display:flex;flex-direction:column;gap:18px;min-width:0}',
      R + ' .pk-dc-days .dh{display:flex;align-items:baseline;gap:8px;padding:0 0 10px;border-bottom:2px solid var(--dcGold)}',
      R + ' .pk-dc-days .dh b{font:700 15px/1 ' + B + ';letter-spacing:.16em;text-transform:uppercase;color:var(--dcGt)}',
      R + ' .pk-dc-days .dh span{font:400 26px/1 ' + D + '!important;color:var(--dcCr)}',
      R + ' .pk-dc-days .dh i{margin-left:auto;font:600 13px/1 ' + B + ';font-style:normal;color:var(--dcMut)}',
      R + ' .pk-dc-days .st{display:block;padding:0;border:0;background:none;text-align:left;color:var(--dcCr);cursor:pointer}',
      R + ' .pk-dc-days .st .ph{position:relative;display:block;aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:#2a2527;box-shadow:0 0 0 1.5px rgba(242,237,227,.08)}',
      R + ' .pk-dc-days .st .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}',
      R + ' .pk-dc-days .st .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 55%,rgba(21,17,15,.85))}',
      R + ' .pk-dc-days .st .ph em{position:absolute;left:12px;bottom:10px;z-index:2;font:400 24px/1 ' + D + '!important;font-style:normal;color:#FFFEF2}',
      R + ' .pk-dc-days .st .ph u{display:none;position:absolute;left:10px;top:10px;z-index:2;padding:5px 9px;border-radius:5px;background:var(--dcGt);color:#1C191A;font:800 12px/1 ' + B + ';letter-spacing:.12em;text-decoration:none}',
      R + ' .pk-dc-days .st.on .ph{box-shadow:0 0 0 3px var(--dcGt)}' + R + ' .pk-dc-days .st.on .ph u{display:block}' + R + ' .pk-dc-days .st.on .pk-dc-ring{display:none}',
      R + ' .pk-dc-days .st:hover .ph{box-shadow:0 0 0 2px var(--dcCr)}',
      R + ' .pk-dc-days .st .pk-dc-ring{position:absolute;left:50%;top:44%;z-index:2;margin:0;transform:translate(-50%,-50%)}',
      R + ' .pk-dc-days .st>b{display:block;margin:10px 0 3px;font:800 18px/1.2 ' + B + ';color:var(--dcCr)}',
      R + ' .pk-dc-days .st>i{display:block;font:700 14px/1.3 ' + B + ';font-style:normal;color:var(--dcGt)}',
      R + ' .pk-dc-days .st>small{display:block;margin-top:3px;font:500 14px/1.4 ' + B + ';color:var(--dcMut)}',
      R + ' .pk-dc-yr{position:absolute;right:12px;top:10px;z-index:5;font:700 12px/1 ' + B + ';letter-spacing:.1em;color:var(--dcCr);background:rgba(21,17,15,.7);padding:5px 8px;border-radius:5px}',
      R + ' .pk-dc-eps .pk-vo-up .lnb,' + R + ' .pk-dc-eps .pk-vo-up [class*="liner"]{display:none!important}',
      R + ' .pk-dc-eps.fold .pk-vo-up.pk-vo-eps{max-height:780px!important;overflow:hidden!important;-webkit-mask-image:linear-gradient(#000 calc(100% - 150px),transparent);mask-image:linear-gradient(#000 calc(100% - 150px),transparent)}',
      R + ' .pk-dc-eps .more{display:flex;justify-content:center;padding:18px 0 0}',
      R + ' .pk-dc-eps .pk-vo-lug{max-height:none!important}',
      R + ' .pk-dc-eps:has(.pk-vo-lug) .more{display:none!important}',
      /* keep exploring */
      R + ' .pk-dc-ke{border-top:1px solid var(--dcLine);padding:34px 48px 44px}',
      R + ' .pk-dc-ke h4{margin:0 0 16px;font:700 13px/1 ' + B + ';letter-spacing:.16em;color:var(--dcGt);text-transform:uppercase}',
      R + ' .pk-dc-ke .row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}',
      R + ' .pk-dc-v{position:relative;display:block;aspect-ratio:16/11;padding:0;border:0;border-radius:10px;overflow:hidden;background:#000;cursor:pointer;text-align:left;color:var(--dcCr)}',
      R + ' .pk-dc-v>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
      R + ' .pk-dc-v::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 50%,rgba(21,17,15,.92))}',
      R + ' .pk-dc-v .o{position:absolute;left:14px;right:12px;bottom:12px;z-index:2;font:600 15px/1.25 ' + B + '}',
      R + ' .pk-dc-v .o b{display:block;font:700 12px/1.3 ' + B + ';letter-spacing:.12em;color:var(--dcGt);text-transform:uppercase}',
      R + ' .pk-dc-v .pk-dc-ring{position:absolute;left:50%;top:44%;z-index:2;transform:translate(-50%,-50%)}',
      R + ' .pk-dc-v:hover>img{transform:scale(1.03);transition:transform .3s}',
      R + ' .pk-dc-pb .hk u.cr{margin-left:4px;font:600 13px/1 ' + B + ';text-decoration:none;color:var(--dcMut)}' + R + ' .pk-dc-pb .hk u.cr[hidden]{display:none}',
      R + ' .pk-dc-bt .bd .ov b{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:normal;word-break:normal;line-height:1.02}',
      /* Keep exploring shelf: 4:5 tiles, words under, series line first (the one tile standard) */
      R + ' .pk-dc-ke .row.sh{display:flex!important;gap:14px;overflow-x:auto;scroll-snap-type:x proximity;padding:4px 2px 12px;scrollbar-width:thin;scrollbar-color:rgba(242,237,227,.25) transparent}',
      R + ' .pk-dc-ke .pk-dc-v.kt{flex:0 0 180px;align-self:flex-start;display:flex!important;flex-direction:column;justify-content:flex-start;aspect-ratio:auto;background:none;border-radius:0;overflow:visible;scroll-snap-align:start}' + R + ' .pk-dc-ke .pk-dc-v.kt::after{display:none}',
      R + ' .pk-dc-v.kt .ph{position:relative;display:block;aspect-ratio:4/5;border-radius:10px;overflow:hidden;background:#000}' + R + ' .pk-dc-v.kt .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
      R + ' .pk-dc-v.kt .ut{display:block;padding:10px 2px 0}' + R + ' .pk-dc-v.kt .ut i{display:block;margin-bottom:6px;font:800 12px/1.2 ' + B + ';font-style:normal;letter-spacing:.12em;text-transform:uppercase;color:#E9C75A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      R + ' .pk-dc-v.kt .ut b{display:block;font:400 17px/1.05 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:var(--dcCr)}',
      R + ' .pk-dc-v.kt .ut em{display:block;margin-top:4px;font:500 14px/1.3 ' + B + ';font-style:normal;color:#E8E2D6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' + R + ' .pk-dc-v.kt .ut small{display:block;margin-top:3px;font:700 11.5px/1.3 ' + B + ';color:#B9B3A6}',
      R + ' .pk-dc-v.kt:hover .ph img{transform:scale(1.03);transition:transform .3s}'
    ].join('');
    document.head.appendChild(s);
  }
  /* reads the act's shelf feed into the pieces the card shows */
  function dcParse(html) {
    var d = new DOMParser().parseFromString(html, 'text/html'), F = { beats: [], years: [], stages: [], like: [], sets: {} };
    var tx = function (e) { return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
    F.kick = tx(d.querySelector('.ap2f-k')).split(' \u00b7 ')[0];
    F.hook = tx(d.querySelector('.ap2f-hook'));
    F.story = [].map.call(d.querySelectorAll('.ap2f-story p'), tx).filter(Boolean);
    /* a food stand, a class, a build, a DJ: a short page with its own few words */
    if (!F.story.length) F.story = [].map.call(d.querySelectorAll('.pv-bio,.ap2-bio,.ap2-b p'), tx).filter(Boolean);
    if (!F.kick) F.kick = tx(d.querySelector('.pv-ol')) || tx(d.querySelector('.ap2-kick'));
    var PLS = d.querySelector('.ap2-pls'); F.pl = PLS ? { y: (tx(PLS.querySelector('.ap2-plk')).match(/\b(?:19|20)\d\d\b/g) || []), s: [].map.call(PLS.querySelectorAll('.ap2-pr'), function (a) { return a.getAttribute('data-sstage') || tx(a.querySelector('.ap2-pw b')); }).filter(function (n, k, A) { return n && A.indexOf(n) === k; }) } : null;
    var t = 0, pend = null;
    [].forEach.call(d.querySelectorAll('ol.ap2-line-l>li'), function (li) {
      var c = li.className || '';
      if (/\bap2-d\b/.test(c)) {
        var w = tx(li).toLowerCase();
        if (DCT[w]) { if (pend) F.beats.push({ kind: 'tier', t: pend.t, tier: pend.w }); t = DCT[w]; pend = { t: t, w: tx(li) }; }
        return;
      }
      if (/\bap2-s\b/.test(c)) {
        var y = li.getAttribute('data-sy') || '', ic = li.querySelector('img.ap2-ic'), st = li.getAttribute('style') || '', wm = /--yic:url\(([^)]+)\)/.exec(st);
        var ph = [].map.call(li.querySelectorAll('.ap2-th img'), function (im) { return { s: im.getAttribute('src'), p: (/object-position:([^;"]+)/.exec(im.getAttribute('style') || '') || [])[1] || '' }; });
        var pl = li.querySelector('button.ap2-t.hv[data-u]');
        F.years.push(y);
        F.sets[y] = [];
        [].forEach.call(li.querySelectorAll('.ap2-t'), function (tt) {
          var b = tx(tt.querySelector('.ap2-tx b')), em = tt.querySelector('.ap2-tx em'), when = em ? String(em.firstChild && em.firstChild.nodeType === 3 ? em.firstChild.nodeValue : tx(em)).trim() : '';
          var im = tt.querySelector('.ap2-th img');
          if (/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/.test(when)) {
            if (F.stages.indexOf(b) < 0) F.stages.push(b);
            F.sets[y].push({ st: b, when: when, img: im ? im.getAttribute('src') : '' });
          }
        });
        F.beats.push({ kind: 'pk', t: t, y: y, logo: ic ? ic.getAttribute('src') : '', wm: wm ? wm[1] : '', cap: tx(li.querySelector('.ap2-vl')), ph: ph, u: pl ? dcU(pl.getAttribute('data-u')) : '', tier: pend ? pend.w : '' });
        pend = null;
        return;
      }
      if (/\bap2-m\b/.test(c)) {
        var mk = li.querySelector('.ap2-mk'), k = mk ? ((/mk-([a-z]+)/.exec(mk.className.baseVal || mk.className) || [])[1] || 'pin') : 'pin';
        F.beats.push({ kind: k, t: t, y: tx(li.querySelector('.ap2-md b')), tx: tx(li.querySelector('p')), tier: pend ? pend.w : '' });
        pend = null;
      }
    });
    if (pend) F.beats.push({ kind: 'tier', t: pend.t, tier: pend.w });
    [].forEach.call(d.querySelectorAll('.shelf.yl a.card'), function (a) {
      var im = a.querySelector('img');
      F.like.push({ n: a.getAttribute('data-an') || '', y: a.getAttribute('data-ay') || '', img: im ? im.getAttribute('src') : '', po: (/object-position:([^;"]+)/.exec(im ? im.getAttribute('style') || '' : '') || [])[1] || '' });
    });
    return F;
  }
  /* Dec 17 (Zale 10:12, -462/-464): the uncut timeline (lx/tl/<ART>.json, design_lineup_watch's tl_feed) and the card does the choosing.
     Rule v1: repeats out; every Pickathon visit, the origin, every first step up in room size, every award; other beats keep the best
     two by rank in each year (Copy's wording first). The line thickens only on a first rise. */
  var DCK = { origin: 'pin', album: 'rec', record: 'rec', chart: 'rank', list: 'rank', tv: 'tv', award_won: 'win', award_nom: 'nom', award: 'win' };
  var DCM = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  /* Zale Dec 17 12:01: the icon says what the beat is (a record, an award, a chart, TV, a festival, a headline room, a tour) */
  function dcKindOf(b) {
    var x = (b.copy_text || b.text || ''), k = b.kind;
    if (/^award/.test(k) || /\b(grammy|award|nominat|won best|emerging artist|americana music association)\b/i.test(x)) return /nominat/i.test(x) || k === 'award_nom' ? 'nom' : 'win';
    if (k === 'list' && /\b(comes out|released?|out on)\b/i.test(x)) return 'rec';   /* a release that sits on a list row is still a record */
    if (k === 'chart' || k === 'list' || /\b(billboard|no\. ?\d|#\d|chart|riaa|gold|platinum|year-end|best of)\b/i.test(x)) return 'rank';
    if (k === 'tv' || /\b(tiny desk|late night|tonight show|conan|colbert|fallon|kimmel|letterman|jools|austin city limits tv|on [A-Z][a-z]+ with)\b/i.test(x)) return 'tv';
    if (k === 'album' || k === 'record' || /\b(released|album|ep\b|lp\b|single|debut record|self-released)\b/i.test(x)) return 'rec';
    if (k === 'fest' || /\bfestival\b/i.test(x)) return 'fest';
    if (/\btour\b/i.test(x)) return 'tour';
    if (/\b(headlin|sold out|sold-out)\b/i.test(x)) return 'hl';
    return 'pin';
  }
  /* Zale Dec 17 12:01: support slots and ordinary tours are noise for an act with plenty of data; co-headline and headline tours stay,
     an "announced" line goes when the release itself is on the line within a year */
  function dcSkip(b, all) {
    var x = (b.copy_text || b.text || '');
    /* Dec 17 16:15 (Zale: "make a judgment call"): support slots and ordinary tours drop only for an act with plenty else to tell
       (ten or more other beats, like Shakey Graves); for a thinner story a tour can be the main thing, so it stays */
    var tourish = function (o) { var t = o.copy_text || o.text || ''; return /\btour\b|\bsupport(ing|ed)?\b|opening for|opened for/i.test(t) && !/^released\b/i.test(t); };
    var rich = all.filter(function (o) { return o.kind !== 'pickathon' && !tourish(o); }).length >= 10;
    if (!rich) return false;
    if (/\b(support(ing|ed)? (slot|act|tour)|supporting|opening for|opened for|as (the )?support)\b/i.test(x) && !/co-?headlin/i.test(x)) return true;
    if (/\btour\b/i.test(x) && !/^released\b/i.test(x) && !/\b(co-?headlin|headlin|arena|stadium|amphitheat)/i.test(x)) return true;
    if (/^announced\b/i.test(x)) {
      var y = +String(b.date || b.y).slice(0, 4);
      if (all.some(function (o) { return o !== b && /^released\b/i.test(o.copy_text || o.text || '') && Math.abs(+String(o.date || o.y).slice(0, 4) - y) <= 1; })) return true;
    }
    return false;
  }
  /* Dec 23: timelines come from the letter bundles through pkArtist (0728-artist-bundles.js); lx/tl/_index.json is retired */
  function dcTLLoad(sl) {
    return window.pkArtist.timeline(sl);
  }
  /* Dec 21 (L&W template draft 1): beat text with the feed's bold words and italic titles */
  function dcRich(b) {
    var E = function (x) { return String(x || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var h = E(b.tx), it = (b.it || []).map(E), bo = (b.bo || []).map(E);
    bo.concat(it).sort(function (a, c) { return c.length - a.length; }).forEach(function (w) {
      if (!w || h.indexOf(w) < 0 || h.indexOf('>' + w + '<') >= 0) return;
      var x = w; if (it.indexOf(w) >= 0) x = '<em>' + x + '</em>'; if (bo.indexOf(w) >= 0) x = '<b>' + x + '</b>';
      h = h.replace(w, x);
    });
    return h;
  }
  function dcFromTL(T, F) {
    var rooms = (T.rooms || []).filter(function (r) { return r.first; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var tierAt = function (d) { var t = 0; rooms.forEach(function (r) { if (r.date.slice(0, 7) <= String(d).slice(0, 7)) t = Math.max(t, (+r.tier || 0) + 1); }); return t; };
    var all = [], per = {};
    var B0 = (T.beats || []).filter(function (b) { return !b.dup_of && b.printable !== false && b.printable !== 'no' && b.show !== false; });   /* Dec 21: tl_feed v3 says what prints (show) */   /* unconfirmed dates wait for Artist Classification (design_lineup_watch-278) */
    B0.forEach(function (b) {
      if (b.kind !== 'pickathon' && dcSkip(b, B0)) return;
      var y = String(b.y || String(b.date || '').slice(0, 4));
      if (b.kind === 'pickathon') {
        var fb = F.beats.filter(function (x) { return x.kind === 'pk' && x.y === y; })[0] || { ph: [] };
        var ph = b.photo ? [{ s: b.photo, p: '' }].concat(fb.ph.filter(function (x) { return x.s !== b.photo; })) : fb.ph;
        all.push({ d: y + '-08', o: 0, b: { kind: 'pk',   /* the festival is in early August: a year-only visit sorts there (Zale 12:18) */ y: y, logo: (fb.logo && !/-lockup\./.test(fb.logo)) ? fb.logo : 'i/ytile/y' + y + '.png',   /* Zale 01:41 (Pickathon icons broken): the visit ring carries that year's square tile, never the wide lockup squeezed into a circle */ wm: '', cap: b.copy_text || b.text || fb.cap, ph: ph, u: b.play ? dcU(b.play) : fb.u } });
        return;
      }
      var kk = dcKindOf(b), keep = b.kind === 'origin' || /^(rec|win|nom|rank)$/.test(kk);   /* records, awards and charts always stay (Zale 12:01) */
      var it = { d: b.date || y, o: 1, r: +b.rank || 9, keep: keep, cp: !!b.copy_text, b: { kind: kk, y: b.m ? DCM[b.m - 1] + ' ' + y : y, tx: b.line || b.copy_text || b.text, bo: b.bold || [], it: b.ital || [], fut: !!b.future } };
      (per[y] = per[y] || []).push(it);
      all.push(it);
    });
    Object.keys(per).forEach(function (y) {
      per[y].filter(function (x) { return !x.keep; }).sort(function (a, b) { return (b.cp - a.cp) || (a.r - b.r); }).slice(2).forEach(function (x) { x.cut = 1; });
    });
    rooms.forEach(function (r) {
      if (r.baseline) return;   /* the first tier is where the line starts: no step (template draft 1) */
      all.push({ d: r.date, o: 2, b: { kind: 'tier', tier: r.word, label: r.label || ('Now playing ' + String(r.word || '').toLowerCase()), y: r.date.slice(0, 4) } });
    });
    all = all.filter(function (x) { return !x.cut; }).sort(function (a, b) { var da = String(a.d).slice(0, 7), db = String(b.d).slice(0, 7); return da < db ? -1 : da > db ? 1 : a.o - b.o; });
    return all.map(function (x) { x.b.t = tierAt(x.d); return x.b; });
  }
  function dcFeed(k) {
    if (DC.feed[k]) return Promise.resolve(DC.feed[k]);
    return phLnLoad(k).then(function (html) { DC.feed[k] = dcParse(html); return DC.feed[k]; });
  }
  /* the card's frame: overlay on the video, the close button, the sections */
  function dcBuild() {
    dcCss();
    if (!(shm && shm.artist)) PH.dcPrev = null;
    if (!box.querySelector('.pk-dc-ov')) {
      var ov = phEl('div', 'pk-dc-ov');
      ov.innerHTML = '<div class="in"><div class="tt"><span class="k"></span><span class="n"></span><div class="row">' +
        '<button type="button" class="pk-dc-c" data-dc="prev" aria-label="Previous">' + dcSvg('l') + '</button>' +
        '<button type="button" class="pk-dc-c" data-dc="pp" aria-label="Pause">' + dcSvg('pz') + '</button>' +
        '<button type="button" class="pk-dc-c" data-dc="next" aria-label="Next">' + dcSvg('r') + '</button><span class="now"></span></div></div>' +
        '<button type="button" class="pk-dc-c pk-dc-nxe" data-dc="next" aria-label="Next episode"><img alt=""><span>Next episode</span></button>' +
        '<button type="button" class="pk-dc-c" data-dc="snd" aria-label="Sound">' + dcSvg('snd') + '</button>' +
        '<button type="button" class="pk-dc-c pk-cast" data-dc="cast" aria-label="Play on TV (AirPlay or Cast)" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="cast" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 8.5v-2L4.5 5h15L21 6.5v11L19.5 19H14"/><path d="M3 12a7 7 0 0 1 7 7"/><path d="M3.8 18.2h0" stroke-width="2.7"/></g></svg></button>' +
        '<button type="button" class="pk-dc-c" data-dc="fs" aria-label="Full screen">' + dcSvg('fs') + '</button></div>' +
        '<button type="button" class="pk-dc-c pk-dc-ovs" data-dc="share" aria-label="Share this episode" hidden>' + dcSvg('sh') + '</button>';
      PH.dcAct = function (e) {
        var b = e.target.closest && e.target.closest('[data-dc]');
        /* Dec 18 23:33 (Zale: "this whole video is not clickable"): a click anywhere on the picture plays it, and on the playing video
           pauses or plays it, like every video player; only the other controls and links keep their own job */
        if (!b) {
          if (e.target.closest && e.target.closest('button,a,input,[role=button]')) return;
          e.stopPropagation();
          if (o.classList.contains('pk-vo-cue')) { phUncue(); PH.paused = false; play(); dcWake(); return; }
          var pp1 = box.querySelector('[data-dc="pp"]');
          if (pp1) phPP(pp1);
          dcWake();
          return;
        }
        e.stopPropagation();
        var w = b.getAttribute('data-dc');
        /* a cued opening (silent loop): play, previous and next all leave the loop and start the real video with sound */
        var cued = o.classList.contains('pk-vo-cue');
        if (cued && (w === 'pp' || w === 'prev' || w === 'next')) { phUncue(); PH.paused = false; if (w === 'pp') play(); else step(w === 'prev' ? -1 : 1); dcWake(); return; }
        if (w === 'prev') step(-1);
        else if (w === 'next') step(1);
        else if (w === 'pp') phPP(b);
        else if (w === 'snd') { if (muted) unmute(); }
        else if (w === 'share') { var lk = epLink(), q9 = Q[i] || {}; if (lk) shareNow((q9.a || 'Pickathon') + (shm && shm.show ? ' \u00b7 ' + shm.show : ''), lk); }
        else if (w === 'cast') phCast();
        else if (w === 'fs') { try { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen(); } catch (x) {} }
        dcWake();
      };
      ov.addEventListener('click', PH.dcAct);
      try { phDcCss(); } catch (x) {}
      /* hover names every control (Zale 23:33: "it should have some label") */
      ov.addEventListener('mouseover', function (e) { var c = e.target.closest && e.target.closest('button[aria-label]'); if (c) c.title = c.getAttribute('aria-label'); });
      box.addEventListener('click', function (e) { if (dcOn() && o.classList.contains('pk-vo-cue') && e.target.closest && e.target.closest('.pk-vo-cv') && !e.target.closest('button')) { e.stopPropagation(); phUncue(); PH.paused = false; play(); } });
      box.appendChild(ov);
      box.addEventListener('mouseenter', function () { DC.in = true; dcWake(); });
      box.addEventListener('mouseleave', function () {
        DC.in = false;
        clearTimeout(DC.hov);
        DC.hov = setTimeout(function () { if (o && !PH.paused && !DC.in) o.classList.add('pk-dc-idle'); }, 2500);
      });
      if (!box.querySelector('.pk-dc-tg')) box.appendChild(phEl('div', 'pk-dc-tg'));
      var pr = phEl('div', 'pk-dc-pr');
      pr.appendChild(phEl('i'));
      box.appendChild(pr);
      var x = phEl('button', 'pk-dc-x');
      x.type = 'button';
      x.setAttribute('aria-label', 'Close');
      x.innerHTML = dcSvg('x');
      x.onclick = function (e) { e.stopPropagation(); close(); };   /* the X drops every stacked player at once (Zale Dec 17 13:49) */
      box.appendChild(x);
      var bk0 = phEl('button', 'pk-dc-x pk-dc-bk');
      bk0.type = 'button';
      bk0.setAttribute('aria-label', 'Back');
      bk0.innerHTML = dcSvg('l');
      bk0.onclick = function (e) {
        e.stopPropagation();
        /* back goes one step: to the player this one came from (an artist's set back to the series), else the page underneath */
        var st = PH.dcStk || [];
        if (st.length) { var p = st.pop(); PH._dcBackGo = 1; try { show(p.Q, p.lab, true, p.yr, p.ctx, p.i); dcTop(); } finally { PH._dcBackGo = 0; } return; }
        var pb = PH.dc && PH.dc.querySelector('.pk-dc-back');
        if (PH.dcPrev && pb) pb.click(); else close();
      };
      box.insertBefore(bk0, x);
      /* Dec 17 20:25 (Zale, sitewide: back and close always there, not just at the top): they sit in a zero-height strip that sticks
         to the top of the card, so they ride over the video at the top and stay in the card's top corners when it scrolls */
      var tb0 = col.querySelector(':scope > .pk-dc-tb') || phEl('div', 'pk-dc-tb');
      tb0.appendChild(bk0); tb0.appendChild(x);
      col.insertBefore(tb0, col.firstChild);
      /* the pinned series bar under the video (Zale Dec 17 22:08: logo and big series name, Season, Now playing band and song, the
         phone's controls, Next up) */
      var pb = col.querySelector(':scope > .pk-dc-pb') || phEl('div', 'pk-dc-pb');
      /* Dec 18 01:55 (Zale): ONE slim bar, no second row, no season pill (seasons live below), no big play button (the controls are on
         the video): series logo and name, season and episode, band and song, then Next up */
      /* Dec 18 02:56 (Zale): at the top a real episode header (which show and episode, then the band big, then style and song); once the
         card narrows it folds into the one slim line. Next episode lives on the video's controls. */
      pb.innerHTML = '<div class="hd"><button type="button" class="pk-dc-btn bw pk-dc-shr" data-dc="share">' + dcSvg('sh') + 'Share this episode</button><div class="hk"><img alt=""><b></b><i></i></div><div class="hb"></div><div class="hs"><u></u><em></em></div></div>' +
        '<div class="r1"><img alt=""><b></b><i class="se"></i><span class="wh"></span></div>';
      pb.addEventListener('click', function (e) {
        PH.dcAct(e);
      });
      col.insertBefore(pb, box.nextSibling);
      if (!o._dcShr) {
        o._dcShr = 1;
        var shQ = 0, shM = '';
        var shrink = function () {
          shQ = 0;
          if (!dcOn() || !o.isConnected) return;
          var vw = innerWidth, vh = innerHeight;
          var wmax = Math.min(1120, vw - (S1 && dskMQ() ? 148 : 96), S1 && dskMQ() ? Math.max(780, Math.round((vh - 270) * 16 / 9)) : 9999),   /* a short window gets a smaller video, so the band's name shows under it */
            wmin = Math.min(560, wmax, Math.round(vh * 0.36 * 16 / 9));
          /* Dec 18 03:0x (Zale: one smooth step, not pixel by pixel): past the episode header the card narrows in one 0.32 s move; back near
             the top it widens again (a gap between the two points so it never flickers); text never rewraps while you read */
          /* Dec 18 11:48 (Zale "Go" on the outside review's top note: the card narrowing and the episodes reflowing read as the card
             folding on itself): the card keeps ONE width for its whole life, like a Netflix card. The video scrolls away with the page;
             once it has gone, the episode header folds into the slim bar pinned at the top (series, season and episode, band, song). */
          var st0 = o.scrollTop, was1 = o.classList.contains('pk-dc-nar');
          var FR0 = o.querySelector('.pk-vo-col > .pk-vo-fr'), th = (FR0 ? FR0.offsetHeight : 400) + 90;
          if (S1 && dskMQ() && FR0) { th = FR0.offsetHeight - 64 + (was1 ? 50 : 0); }   /* the slim header takes over the moment the video has left, so the corner buttons are only ever on the video */
          var t = was1 ? (st0 < th - 70 ? 0 : 1) : (st0 > th ? 1 : 0);
          o.classList.toggle('pk-dc-nar', t === 1);
          var w = wmax, C = o.querySelector('.pk-vo-col');
          if (!C) return;
          var PB = C.querySelector(':scope > .pk-dc-pb'), FR = C.querySelector(':scope > .pk-vo-fr');
          if (PB && FR && FR.nextElementSibling !== PB) C.insertBefore(PB, FR.nextSibling);   /* the bar always sits right under the video */
          o.classList.toggle('sd-nar', w < 1000); C.style.setProperty('--dcW', w + 'px');
          C.style.setProperty('--dcVH', '0px');   /* the slim bar pins to the top edge; the video no longer stays */
          C.style.setProperty('--dcPX', (w < 700 ? 20 : w < 900 ? 32 : 48) + 'px');
                    var m = w >= 900 || (S1 && dskMQ()) ? '' : w >= 700 ? 'pk-dc-mid' : 'pk-dc-one';
          if (m !== shM) {
            var was = shM; shM = m;
            var set = function () { o.classList.remove('pk-dc-mid', 'pk-dc-one'); if (m) o.classList.add(m); o.classList.remove('pk-dc-swap'); };
            set();
          }
          /* Dec 18 (Zale 03:27): the timeline's line is drawn for the card's width; redraw it once the card has finished narrowing or widening */
          if (t !== (was1 ? 1 : 0) || o._dcLnM !== m) { o._dcLnM = m; clearTimeout(DC.lnT); DC.lnT = setTimeout(function () { try { dcLine(); } catch (x4) {} }, 380); }
        };
        o.addEventListener('scroll', function () { if (!shQ) { shQ = 1; requestAnimationFrame(shrink); } }, { passive: true });
        addEventListener('resize', function () { requestAnimationFrame(shrink); });
        PH.dcShrink = shrink;
      }
      try { PH.dcShrink(); } catch (x) {}
      /* once the video has scrolled away, a soft band of the card's own color sits behind them, so they never sit on top of words */
      if (!o._dcPin) {
        o._dcPin = 1;
        o.addEventListener('scroll', function () {
          try { var on = box.getBoundingClientRect().bottom < 90; if (o.classList.contains('pk-dc-pin') !== on) o.classList.toggle('pk-dc-pin', on); } catch (x3) {}
        }, { passive: true });
      }
    }
    var uw = col.querySelector('.pk-vo-upw'), old = col.querySelector('.pk-dc');
    if (uw) col.appendChild(uw);
    if (PH.cb) col.appendChild(PH.cb);   /* hidden in the card by the col child rule; the pinned bar replaces it */
    if (old) old.remove();
    var W = phEl('div', 'pk-dc');
    W.innerHTML = '<div class="pk-dc-mid"><div class="lead"></div><div class="pk-dc-facts"></div></div>' +
      '<div class="pk-dc-tog"><button type="button" class="pk-dc-btn" data-dc="ln">Read the liner notes ' + dcSvg('dn') + '</button></div>' +
      '<div class="pk-dc-tl" hidden></div><div class="pk-dc-eps"></div><div class="pk-dc-ke" hidden></div>';
    col.insertBefore(W, box.nextSibling);
    PH.dc = W;
    W.querySelector('[data-dc="ln"]').onclick = function () { dcNotes(true); };
    /* the context's episodes: the player's own bar (2027 Lineup / Schedule + filter, or a series with its Season picker) and its list */
    var E = W.querySelector('.pk-dc-eps'), lu0 = luNP();
    if (shm && shm.artist) {
      var ah = phEl('div', 'ah');
      if (PH.dcPrev) {
        var bk = phEl('button', 'pk-dc-back');
        bk.type = 'button';
        bk.innerHTML = dcSvg('l') + dcEsc(PH.dcPrev.name || 'Back');
        bk.onclick = function () { var p = PH.dcPrev; PH.dcPrev = null; if (p) { show(p.Q, p.lab, true, p.yr, p.ctx, p.i); dcTop(); } };
        ah.appendChild(bk);
      }
      /* Dec 17 09:40 (Zale): an artist with 10 or more videos in any one year gets a Season picker, next to the title like a series */
      var YC = {}, YS = [];
      Q.forEach(function (x) { var y = String((x && x.y) || ''); if (!y) return; if (!YC[y]) { YC[y] = 0; YS.push(y); } YC[y]++; });
      YS.sort();
      var big = YS.some(function (y) { return YC[y] >= 10; }), cnt = phEl('span', 'cnt');
      DC.sea = '';
      if (big && YS.length > 1) {
        var sp = phEl('label', 'pk-dc-sea'), sb = phEl('b'), sel = document.createElement('select');
        sp.appendChild(phEl('span', 'l', 'Season'));
        sp.appendChild(sb);
        sel.setAttribute('aria-label', 'Season');
        YS.forEach(function (y) { var op = document.createElement('option'); op.value = y; op.textContent = y + ' \u00b7 ' + YC[y] + (YC[y] === 1 ? ' video' : ' videos'); sel.appendChild(op); });
        sp.appendChild(sel);
        PH.dcSea = function (y) {
          y = String(y || '');
          if (!YC[y]) y = YS[YS.length - 1];
          DC.sea = y;
          sel.value = y;
          sb.textContent = y;
          cnt.textContent = YC[y] + (YC[y] === 1 ? ' video' : ' videos');
          dcSeaApply();
        };
        sel.onchange = function () { PH.dcSea(sel.value); };
        ah.appendChild(sp);
      } else PH.dcSea = null;
      ah.appendChild(phEl('span', 'lbl', 'All their Pickathon videos'));
      cnt.textContent = Q.length + (Q.length === 1 ? ' video' : ' videos');
      ah.appendChild(cnt);
      E.appendChild(ah);
    } else if (PH.cb) {
      /* a place series (Galaxy Barn and every stage the same): its read-me and this season's theme above the Season picker */
      if (shm && shm.show && !lu0) {
        var rm = phEl('div', 'pk-dc-rm');
        E.appendChild(rm);
        wep().then(function (D) {
          var S = ((D && D.sh) || []).filter(function (x) { return x.t === shm.show; })[0];
          if (!S) { rm.remove(); return; }
          var se = (S.sea || {})[String(shm.y || '')] || {};
          rm.innerHTML = '<span class="k">Series</span><b>' + dcEsc(S.t) + '</b>' + (S.ln ? '<p>' + dcEsc(S.ln) + '</p>' : '') +
            (se.h ? '<p class="th"><span>' + dcEsc(String(shm.y)) + '</span>' + dcEsc(se.h) + '</p>' : '');
          dcBuilds(rm, S, D);
        });
      }
      E.appendChild(PH.cb);
    }
    if (uw) E.appendChild(uw);
    /* an artist's set: each 16:9 tile carries its year, top right */
    if (uw && shm && shm.artist) {
      var yrs = function () {
        [].forEach.call(uw.querySelectorAll('button[data-ix]'), function (b) {
          var q2 = Q[+b.getAttribute('data-ix')] || {};
          if (q2.y && !b.querySelector('.pk-dc-yr')) b.appendChild(phEl('span', 'pk-dc-yr', String(q2.y)));
        });
        dcSeaApply();
      };
      if (PH.dcSea) PH.dcSea((Q[i] || {}).y);
      yrs();
      if (DC.mo) DC.mo.disconnect();
      DC.mo = new MutationObserver(yrs);
      DC.mo.observe(uw, { childList: true, subtree: true });
    }
    var lu = luNP();
    if (shm && shm.place && /^(place|plc):/.test(shm.key || '') && window.__pkPlaceRows) dcDays(E, shm.key.replace(/^(place|plc):/, ''));
    if ((lu && Q.length > 15) || (shm && shm.artist && Q.length > 9 && !DC.sea)) {
      E.classList.add('fold');
      var mb = phEl('div', 'more'), m2 = phEl('button', 'pk-dc-btn');
      m2.type = 'button';
      m2.innerHTML = 'All ' + Q.length + (lu ? ' acts ' : ' videos ') + dcSvg('dn');
      m2.onclick = function () { E.classList.remove('fold'); mb.remove(); };
      mb.appendChild(m2);
      E.appendChild(mb);
    }
    if (DC.open) dcNotes(true, 1);
    if (!DC.mv) {
      DC.mv = 1;
      document.addEventListener('mousemove', function () { if (dcOn()) dcWake(); }, { passive: true });
    }
    /* Dec 18 (Zale): keyboard on desktop. Space or K play/pause, left/right 10 s, N next, P previous, F full screen, M mute, Esc close */
    if (!DC.kb) {
      DC.kb = 1;
      document.addEventListener('keydown', function (e) {
        if (!dcOn() || !o.isConnected || e.metaKey || e.ctrlKey || e.altKey) return;
        var tg = e.target, tn = tg && tg.tagName;
        if (tn === 'INPUT' || tn === 'TEXTAREA' || tn === 'SELECT' || (tg && tg.isContentEditable)) return;
        var k = e.key, hit = true;
        if (k === ' ' || k === 'k' || k === 'K') { var pb0 = box.querySelector('[data-dc="pp"]'); if (pb0) pb0.click(); }
        else if (k === 'ArrowRight') seekTo(nowT() + 10);
        else if (k === 'ArrowLeft') seekTo(nowT() - 10);
        else if (k === 'n' || k === 'N') step(1);
        else if (k === 'p' || k === 'P') step(-1);
        else if (k === 'f' || k === 'F') { try { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen(); } catch (x) {} }
        else if (k === 'm' || k === 'M') { var sn0 = box.querySelector('[data-dc="snd"]'); if (sn0) sn0.click(); }
        else if (k === 'Escape') { if (document.fullscreenElement) hit = false; else close(); }
        else hit = false;
        if (hit) { e.preventDefault(); dcWake(); }
      });
    }
    if (!DC.tick) DC.tick = setInterval(dcTick, 500);
    dcWake();
    DC.k = '';
    if (S1) try { sdRise(); sdBody(); } catch (x) { try { console.warn('sd', x); } catch (y) {} }
  }
  /* Zale Dec 17 11:56: a place series' timeline is its builds, one per season (concept name, photo, makers), with its milestones on the
     same line; picking a build picks that season's episodes. Data: watch_eps sh[].sea[y].build and sh[].beats (Pickathon History). */
  function dcBuilds(rm, S, D) {
    var ys = Object.keys(S.sea || {}).sort();
    if (ys.length < 2) return;
    var si = (D.sh || []).indexOf(S), cur = String(shm.y || ''), TH = {};
    (D.e || []).forEach(function (e) { if (e[3] === si && e[5] && !TH[e[2]]) TH[e[2]] = [e[5], e[6] || '']; });
    var src = function (f) { return f.slice(0, 2) === 'y:' ? 'https://i.ytimg.com/vi/' + f.slice(2) + '/maxres2.jpg' : f.indexOf('/') >= 0 ? f : 'tools/lineup_2027_r1/img/' + f; };
    /* Zale Dec 17 13:25: a row of season covers, every season with a strong photo (the build photo, else the season's cover pick, else a
       film still); a season with no picture at all stays out of the row. Milestones live in the description, not on the row. */
    /* Dec 18 (Zale Dec 17 22:19-22:21): the Watch page's season photo is the season cover everywhere; build photos stay with the build story */
    var cov = function (y) { var s = S.sea[y] || {}, b = s.build || {}; return s.p ? [src(s.p[0]), s.p[1] || '50% 40%'] : s.cover ? [src(s.cover[0]), s.cover[1] || '50% 40%'] : b.photo ? [src(b.photo[0]), b.photo[1] || '50% 40%'] : TH[y] ? [src(TH[y][0]), TH[y][1]] : null; };
    var items = ys.filter(function (y) { return cov(y); }).map(function (y) { return { y: y, b: S.sea[y].build }; });
    if (!items.some(function (it) { return it.b; }) || items.length < 2) return;
    var sic = shm.icon || (function () { var im = o.querySelector('.pk-dc-pb .r1 img'); return im && !im.hidden ? im.getAttribute('src') : ''; })() || '';
    var h = '<div class="pk-dc-bt"><span class="k">Seasons</span><div class="row">';
    items.forEach(function (it) {
      var b = it.b || {}, ph = cov(it.y);
      var ep = !!TH[it.y], tg = ep ? 'button type="button"' : 'div';   /* a build year with no films shows, but picks nothing */
      h += '<' + tg + ' class="bd' + (it.y === cur ? ' on' : '') + (ep ? '' : ' nf') + '" data-y="' + dcEsc(it.y) + '"' + (it.y === cur ? ' aria-current="true"' : '') + '>' +
        '<span class="ph">' + (ph ? '<img src="' + dcEsc(ph[0]) + '" alt="" loading="lazy" style="object-position:' + dcEsc(ph[1]) + '">' : '') +
        (ep ? '<span class="pk-dc-ring sm ds-card-play" aria-hidden="true"></span>' : '') +
        /* Dec 18 (Zale 03:27): every season card names its series, then the season: "Galaxy Barn" with its mark, the season's own name
           big (Wall of Sound) with "Season 2022" under it; a season with no name says "Season 2019" big. Now playing is a tag on the photo. */
        (it.y === cur ? '<span class="np">Now playing</span>' : '') +
        '<span class="ov"><i>' + (sic ? '<img class="si" src="' + dcEsc(sic) + '" alt="">' : '') + dcEsc(S.t || shm.show || '') + '</i>' +
        (b.concept_name ? '<b>' + dcEsc(b.concept_name) + '</b><em>Season ' + dcEsc(it.y) + '</em>' : '<b>Season ' + dcEsc(it.y) + '</b>') + (ep ? '' : '<small>No films this year</small>') + '</span></span>' +
        '</' + tg.split(' ')[0] + '>';
    });
    h += '</div><a class="pk-dc-btn bw" href="#/build">Build the next one</a></div>';
    rm.insertAdjacentHTML('beforeend', h);
    var EP = rm.closest('.pk-dc-eps');
    if (EP) EP.classList.add('has-bt');   /* the builds pick the season: the old Season picker steps aside (Zale 11:56) */
    var row = rm.querySelector('.pk-dc-bt .row'), on = row.querySelector('.bd.on');
    if (on) setTimeout(function () { row.scrollLeft = Math.max(0, on.offsetLeft - 40); }, 30);
    [].forEach.call(row.querySelectorAll('button.bd'), function (bt) {
      bt.onclick = function () {
        var y = bt.getAttribute('data-y');
        if (y === String(shm.y || '')) return;
        var keep = o.scrollTop;
        if (window.__pkWatchShowPlay) window.__pkWatchShowPlay(S.t, y, '');
        setTimeout(function () { if (o) o.scrollTop = keep; }, 60);
      };
    });
    var bw = rm.querySelector('.bw');
    if (bw) bw.onclick = function () { close(); };
  }
  /* Zale Dec 17 13:54: a place's schedule on desktop reads like a printed schedule: Thu to Sun as four columns side by side, each day's
     sets down in time order; a real photo with the time on it, then the act, its style in gold and one line. The playing set is outlined.
     Rows come from the place card's own data (__pkPlaceRows, design_farm), so the Farm and the card never disagree. */
  function dcDays(E, pid) {
    E.classList.add('pk-dc-pl');
    var G = phEl('div', 'pk-dc-days');
    E.appendChild(G);
    var nm = function () { return (Q[i] || {}).a || ''; };
    window.__pkPlaceRows(pid, {}).then(function (info) {
      if (!info || !info.days || !info.days.length) { E.classList.remove('pk-dc-pl'); G.remove(); return; }
      return Promise.all(info.days.map(function (d) { return window.__pkPlaceRows(pid, { day: d.id }); })).then(function (all) {
        G.style.setProperty('--dn', info.days.length);
        info.days.forEach(function (d, k) {
          var rows = (all[k] && all[k].rows) || [], col = phEl('div', 'col'), f = d.f || d.id;
          var m = /^(\w{3})\w*,?\s+\w+\s+(\d+)/.exec(f);
          col.innerHTML = '<div class="dh"><b>' + dcEsc(f.split(',')[0]) + '</b><i>' + rows.length + (rows.length === 1 ? ' set' : ' sets') + '</i></div>';
          rows.forEach(function (r) {
            var b = phEl('button', 'st' + (r.n === nm() ? ' on' : ''));
            b.type = 'button';
            b.setAttribute('data-n', r.n);
            b.setAttribute('aria-label', r.n + ', ' + (m ? m[1] : '') + ' ' + r.t + (r.u ? ', play' : ''));
            b.innerHTML = '<span class="ph">' + (r.i ? '<img src="' + dcEsc(r.i) + '" alt="" loading="lazy">' : '') +
              '<u>Playing</u>' + (r.u ? '<span class="pk-dc-ring sm ds-card-play" aria-hidden="true"></span>' : '') + '<em>' + dcEsc(r.t) + '</em></span>' +
              '<b>' + dcEsc(r.n) + '</b>' + (r.g ? '<i>' + dcEsc(r.g) + '</i>' : '') + (r.ol ? '<small>' + dcEsc(r.ol) + '</small>' : '');
            b.onclick = function () {
              var k2 = -1;
              Q.forEach(function (q, x) { if (k2 < 0 && (q._k === r.key || q.a === r.n)) k2 = x; });
              if (k2 >= 0) { if (k2 !== i) { sessMuted = false; i = k2; play(); } return; }
              var q = r.u ? { u: r.u, a: r.n, c: r.n, s: '', y: '', th: r.i, po: '', ep: 0, vn: shm.show || '', _k: r.key }
                : { still: true, a: r.n, c: r.n, s: '', y: '', th: r.i, po: '', ep: 0, vn: shm.show || '', _k: r.key, kick: (m ? m[1] + ' ' : '') + r.t };
              Q.splice(i + 1, 0, q); sessMuted = false; i = i + 1; play();
            };
            col.appendChild(b);
          });
          G.appendChild(col);
        });
      });
    }).catch(function () {});
  }
  function dcDaysMark() {
    var n = (Q[i] || {}).a || '';
    [].forEach.call(document.querySelectorAll('.pk-dc-days .st'), function (b) { b.classList.toggle('on', b.getAttribute('data-n') === n); });
  }
  function dcSeaApply() {
    var uw = PH.dc && PH.dc.querySelector('.pk-vo-upw');
    if (!uw) return;
    [].forEach.call(uw.querySelectorAll('button[data-ix]'), function (b) {
      var y = String((Q[+b.getAttribute('data-ix')] || {}).y || '');
      b.classList.toggle('pk-dc-off', !!DC.sea && y !== DC.sea);
    });
  }
  function dcTop() { try { o.scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { o.scrollTop = 0; } }
  /* Dec 18 (Zale 01:38-01:41): one steady rule. The video frame keeps the mouse to itself, so moves over it never reach us (that was the
     random on/off). The controls show the whole time the mouse is over the video, fade 1 s after it leaves, and stay up while paused;
     elsewhere a mouse move wakes them for 3 s. */
  function dcWake() {
    if (!o) return;
    o.classList.remove('pk-dc-idle');
    clearTimeout(DC.hov);
    /* Zale Dec 21 00:32: the title and controls fade while the video plays even with the mouse resting on the video (the frame keeps
       its moves, so we can't see them); a hover on our own controls keeps them up; moving out and back over the video wakes them */
    DC.hov = setTimeout(function () { var hc = box && box.querySelector('.pk-dc-c:hover,.pk-dc-ov .row:hover,.pk-dc-pr:hover'); if (o && !PH.paused && !hc) o.classList.add('pk-dc-idle'); else if (hc) dcWake(); }, 5000);   /* Zale 01:41: the words stay a couple of seconds longer before they fade */
  }
  /* the gold line follows the clock; the pause button and the sound button follow the video */
  /* Dec 18 12:16 (Zale, iPhone: "I don't see the progress bar on the bottom edge"): the phone player gets the same thin gold line
     along the bottom of the video as the desktop card, always there, so you can see how far into the song you are */
  function phTick() {
    try {
      if (!o || !o.isConnected || !box || !box.isConnected || dcOn() || !phOn()) return;
      var ln = box.querySelector(':scope > .pk-ph-pr');
      if (!ln) { ln = phEl('div', 'pk-ph-pr'); ln.appendChild(phEl('i')); box.appendChild(ln); }
      var p = 0;
      if (nvEl && nvEl.isConnected && nvEl.duration > 0) p = nvEl.currentTime / nvEl.duration;
      else if (scrEl && scrEl.isConnected && scrEl.style.getPropertyValue('--p')) p = +scrEl.style.getPropertyValue('--p') || 0;
      else if (dur > 0) p = lastT / dur;
      ln.hidden = !(p > 0);
      ln.firstChild.style.width = Math.max(0, Math.min(100, p * 100)).toFixed(2) + '%';
      if (PH.bar) PH.bar.style.setProperty('--pkp', Math.max(0, Math.min(1, p)).toFixed(4));
    } catch (x) {}
  }
  /* the sound meter beside Now moves only while a video is playing with sound; paused or muted it rests flat */
  setInterval(function () { try { if (o && o.isConnected) o.classList.toggle('pk-vo-snding', !PH.paused && !muted && !!started); } catch (x) {} }, 400);
  /* Dec 22: YouTube says how long a video is only once, in its first message, often while the frame is still warming up behind the scenes.
     Keep it on the frame, so the gold line knows how far along the song is on YouTube too */
  addEventListener('message', function (e) {
    if (String(e.origin).indexOf('youtube') < 0) return;
    try {
      var d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data, n = d && d.info && d.info.duration; if (!(n > 0)) return;
      [].forEach.call(document.querySelectorAll('iframe'), function (f) { if (f.contentWindow === e.source) f._du = n; });
    } catch (x) {}
  });
  function ytDur() { if (!(dur > 0) && fr && fr._k === 'y' && fr._du > 0) dur = fr._du; }
  setInterval(function () { try { ytDur(); } catch (x) {} }, 400);
  setInterval(phTick, 500);
  function dcTick() {
    if (!dcOn() || o.classList.contains('pk-vo-idle')) return;
    var p = 0;
    try {
      if (nvEl && nvEl.isConnected && nvEl.duration > 0) p = nvEl.currentTime / nvEl.duration;
      else if (scrEl && scrEl.isConnected && scrEl.style.getPropertyValue('--p')) p = +scrEl.style.getPropertyValue('--p') || 0;
      if (!p && dur > 0) p = lastT / dur;   /* the phone's own scrubber keeps no time on a computer when the video is YouTube's */
    } catch (x) {}
    var bar = box.querySelector('.pk-dc-pr i');
    if (bar) bar.style.width = Math.max(0, Math.min(100, p * 100)).toFixed(2) + '%';
    var pp = box.querySelector('[data-dc="pp"]');
    if (pp && pp._pz !== !!PH.paused) {
      pp._pz = !!PH.paused;
      pp.setAttribute('aria-label', PH.paused ? 'Play' : 'Pause');
      pp.innerHTML = dcSvg(PH.paused ? 'pl' : 'pz');
      if (PH.paused) dcWake();
    }
    var sn = box.querySelector('[data-dc="snd"]');
    if (sn && sn._mu !== !!muted) {
      sn._mu = !!muted;
      sn.setAttribute('aria-label', muted ? 'Turn the sound on' : 'Sound on');
      sn.innerHTML = dcSvg(muted ? 'mu' : 'snd');
    }
  }
  /* each episode: the overlay's words, then the act's middle and timeline when the act changes */
  function dcSync() {
    if (!dcOn() || !PH.dc) return;
    try { if (PH.dcShrink) PH.dcShrink(); } catch (x) {}
    var q = Q[i] || {}, M = PH.M || {}, ov = box.querySelector('.pk-dc-ov');
    if (M.u && q.u && M.u !== q.u) M = {};   /* Zale Dec 21 00:03: a stale meta from the last player (Ben Chapman) never names this episode */
    var nm = M.a || q.a || q.c || '';
    if (ov) {
      ov.querySelector('.k').textContent = q.g || (DC.feed[PH.k] && DC.feed[PH.k].kick) || '';
      ov.querySelector('.n').textContent = nm;
      var now = ov.querySelector('.now'), lu = luNP();
      now.innerHTML = '';
      var nq = Q.filter(function (x) { return x && !x.still; }), ni = Q.slice(0, i + 1).filter(function (x) { return x && !x.still; }).length;
      if (nq.length > 1 && !q.still) now.innerHTML = (lu ? 'Act ' : 'Video ') + '<b>' + ni + '</b> of ' + nq.length;
      var bits = [];
      if (lu) { if (q.kick) bits.push(q.kick); }
      else {
        if (q.y) bits.push(String(q.y));
        if (q.vn || q.s) bits.push(q.vn || q.s);
      }
      if (bits.length) now.innerHTML += (now.innerHTML ? ' \u00b7 ' : '') + dcEsc(bits.join(' \u00b7 '));
      /* Dec 18 (Zale 01:29-01:41, Netflix-style): in a series the bar says which show and which episode, like Netflix's
         "Show  S2 · E3": series logo, series name, season and episode; the band is the big name above */
      if (!lu && shm && !shm.artist && (M.vn || shm.show) && q.y && !q.still) {
        /* Dec 18 23:32 (Zale: the WOODS lockup sat misplaced by the controls, under a genre word): one standard, the series lockup ABOVE
           the band (mark, full series name, "Season 2022 · Episode 1" in gold), the band big, the song in quotes under it */
        var snm = String(M.vn || shm.show || '');
        var kE = ov.querySelector('.k');
        kE.innerHTML = (M.si ? '<img class="si" src="' + dcEsc(phSvg(M.si, M.vn)) + '" alt="">' : '') + '<b class="sn">' + dcEsc(snm) + '</b><i class="se">Season ' + dcEsc(String(q.y)) + (nq.length > 1 ? ' \u00b7 Episode ' + ni : '') + '</i>';
        kE.classList.add('pk-lk');
        phDcCss();
        now.innerHTML = q.s && !/^pt\.? ?\d+$/i.test(q.s) ? '<em>\u201c' + dcEsc(q.s) + '\u201d</em>' : '';
      } else {
        var kE2 = ov.querySelector('.k'); if (kE2) kE2.classList.remove('pk-lk');
      }
      /* the band's name fits on one line: 60px down to 30px, never cut off */
      try {
        var nE = ov.querySelector('.n'), fz = 60;
        nE.style.fontSize = '';
        while (fz > 30 && nE.scrollWidth > nE.clientWidth + 1) { fz -= 4; nE.style.setProperty('font-size', fz + 'px', 'important'); }
      } catch (x) {}
    }
    try {
      var pb = o.querySelector('.pk-dc-pb');
      if (pb) {
        var ser = shm && !shm.artist && !luNP();
        var snm2 = ser ? String(M.vn || shm.show || '') : (shm && shm.artist ? (shm.show || nm) + ' at Pickathon' : (shm && shm.show) || nm);
        var li2 = pb.querySelector('.r1 img');
        if (M.si) { li2.src = phSvg(M.si, M.vn); li2.hidden = false; } else li2.hidden = true;
        pb.querySelector('.r1 b').textContent = snm2;
        var nq2 = Q.filter(function (x) { return x && !x.still; }), ni2 = Q.slice(0, i + 1).filter(function (x) { return x && !x.still; }).length;
        pb.querySelector('.r1 .se').textContent = ser && q.y ? 'S' + q.y + ' \u00b7 E' + ni2 : q.y ? String(q.y) : '';
        var whE = pb.querySelector('.r1 .wh'), sgT = q.s && !/^pt\.? ?\d+$/i.test(q.s) ? '\u201c' + q.s + '\u201d' : '';
        var plG = '';
        if (shm && shm.place && (q.day || q.tm)) { sgT = [q.day, q.tm].filter(Boolean).join(' \u00b7 '); plG = q.sty || ''; }   /* a 2027 set: its day and time, plain, not a song; the place is named once above */
        whE.innerHTML = '<b>' + dcEsc(nm) + '</b>' + (sgT ? '<em>' + dcEsc(sgT) + '</em>' : '');
        var hk = pb.querySelector('.hk');
        if (M.si) { hk.querySelector('img').src = phSvg(M.si, M.vn); hk.querySelector('img').hidden = false; } else hk.querySelector('img').hidden = true;
        hk.querySelector('b').textContent = snm2;
        hk.querySelector('i').textContent = ser && q.y ? 'Season ' + q.y + (nq2.length > 1 ? ' \u00b7 Episode ' + ni2 : '') : q.y ? 'Pickathon ' + q.y : '';
        if (luNP()) {   /* a summer or the 2027 Lineup: the playlist (with the visitor's filter) and the place in it, gold, like the phone bar */
          var lt2 = ''; try { var tx2 = o.querySelector('.pk-vo-bar .tx em'); lt2 = tx2 ? tx2.textContent : ''; } catch (x) {}
          /* Dec 19: one count everywhere: the desktop card counts the same Lineup list the phone bar and the page do ("3 of 85", not 3 of 45 films) */
          var dN = nq2.length, dI = ni2;
          try { var dR = o.querySelector('.pk-vo-up'), dA = String(q.a || '').toLowerCase(); if (dR && dR.children.length && dA) for (var dk = 0; dk < dR.children.length; dk++) { if (dR.children[dk].textContent.toLowerCase().indexOf(dA) >= 0) { dI = dk + 1; dN = dR.children.length; break; } } } catch (x) {}
          hk.querySelector('i').textContent = /\d+ of \d+/.test(lt2) ? (lt2.match(/\d+ of \d+/) || [''])[0] : (dN > 1 ? dI + ' of ' + dN : '');
          if (lt2 && /\u00b7/.test(lt2)) hk.querySelector('b').textContent = lt2.replace(/\s*\u00b7\s*\d+ of \d+\s*$/, '');
        }
        /* partner credit (KEXP, Live and Breathing, Natural Beardy) sits quietly after the season, never on a tile (Zale 03:21) */
        var shr0 = pb.querySelector('.pk-dc-shr'); if (shr0) shr0.hidden = !epLink();
        var ovs = box.querySelector('.pk-dc-ovs'); if (ovs) ovs.hidden = !epLink();
        /* Zale Dec 21 01:00 (picked "back on the video"): on the full-size card the name sits on the video, low and big, with the series line
           (Pickathon 2024 · 18 of 28) above it and Share on the video; it all fades while playing. The header under the video folds away. */
        try { var kE3 = ov && ov.querySelector('.k'); if (kE3) { kE3.innerHTML = hk.innerHTML; kE3.classList.remove('pk-lk'); kE3.classList.add('pk-hk'); } } catch (x) {}
        /* Zale 01:41: the style sits above the band's name on the video (series line, style, then the name) */
        try { var gE = ov && (ov.querySelector('.gn') || (function () { var e = phEl('span', 'gn'); var n0 = ov.querySelector('.n'); n0.parentNode.insertBefore(e, n0); return e; })()); if (gE) gE.textContent = plG || q.g || ''; } catch (x) {}
        var crE = hk.querySelector('u.cr') || hk.appendChild(phEl('u', 'cr')); crE.textContent = ser && shm.cr ? shm.cr : ''; crE.hidden = !crE.textContent;
        pb.querySelector('.hb').textContent = nm;
        pb.querySelector('.hs u').textContent = plG || q.g || '';
        pb.querySelector('.hs em').textContent = sgT || '';
        pb.querySelector('.hs').hidden = !(plG || q.g || sgT);
        /* Next episode on the video's controls */
        var nx = Q[i + 1], nxe = box.querySelector('.pk-dc-nxe');
        if (nxe) {
          if (nx && !nx.still) { nxe.hidden = false; var nim = nxe.querySelector('img'); if (nx.th) { nim.src = nx.th; nim.hidden = false; } else nim.hidden = true; nxe.setAttribute('aria-label', 'Next episode: ' + (nx.a || nx.c || '')); }
          else nxe.hidden = true;
        }
      }
    } catch (x) {}
    /* Dec 18 03:0x (Zale: episodes right under the header): this season's episodes, then the season covers, then About the band (the
       liner notes), then the series story with Build the next one, then Keep exploring */
    try {
      var DD = PH.dc, up1 = DD.querySelector('.pk-vo-upw'), bt1 = DD.querySelector('.pk-dc-bt'), ep1 = DD.querySelector(':scope > .pk-dc-eps:not(.pk-dc-s1)'), mid1 = DD.querySelector('.pk-dc-mid'), ke1 = DD.querySelector('.pk-dc-ke');
      if (ep1 && ep1.classList.contains('pk-dc-pl')) {   /* Zale Dec 18 23:58 (-359): on a place, the playing act's notes sit right under the video; the place's days follow */
        if (up1) up1.style.display = 'none';
        var ahp = DD.querySelector(':scope > .pk-dc-ah') || phEl('div', 'pk-dc-ah');
        ahp.textContent = 'About ' + nm;
        if (mid1) DD.insertBefore(ahp, mid1);
      } else if (up1 && ep1) {
        var s1 = DD.querySelector(':scope > .pk-dc-s1') || phEl('div', 'pk-dc-eps pk-dc-s1');
        if (up1.parentNode !== s1) s1.appendChild(up1);
        DD.insertBefore(s1, DD.firstChild);
        if (bt1) {
          var s2 = DD.querySelector(':scope > .pk-dc-s2') || phEl('div', 'pk-dc-s2');
          if (bt1.parentNode !== s2) s2.appendChild(bt1);
          DD.insertBefore(s2, s1.nextSibling);
          var bw1 = s2.querySelector('.bw'), rm1 = ep1.querySelector('.pk-dc-rm');
          if (bw1 && rm1) rm1.appendChild(bw1);
        }
        var ah = DD.querySelector(':scope > .pk-dc-ah') || phEl('div', 'pk-dc-ah');
        ah.textContent = 'About ' + nm;
        if (mid1) DD.insertBefore(ah, mid1);
        if (ke1) DD.insertBefore(ep1, ke1);
        /* Dec 19 (Zale 10:48): a summer or the 2027 Lineup is about the band: its notes come right under the video, the lineup after them.
           A Watch series stays Netflix-like (episodes first). */
        /* Zale Dec 21 01:41 ("one pattern, over and over"): every card is the same: the video, the episode's or band's liner notes
           (story, Read more, timeline), then the series (its story and season picker), then its episodes, then Keep exploring. A Watch
           series no longer puts episodes first. */
        if (mid1) {
          var tg1 = DD.querySelector(':scope > .pk-dc-tog'), aft = (tg1 && tg1.offsetParent !== null) ? tg1 : mid1;
          DD.insertBefore(ah, DD.firstChild); DD.insertBefore(mid1, ah.nextSibling); if (tg1) DD.insertBefore(tg1, mid1.nextSibling);
          var tlx = DD.querySelector(':scope > .pk-dc-tl'); if (tlx && tg1) DD.insertBefore(tlx, tg1.nextSibling);
          if (!luNP() && ep1) DD.insertBefore(ep1, ((tlx && tg1) ? tlx : (tg1 || mid1)).nextSibling);
          DD.classList.add('pk-dc-1p');
          DD.insertBefore(s1, ((!luNP() && ep1) || (tlx && tg1 ? tlx : null) || tg1 || mid1).nextSibling);
          var s2b = DD.querySelector(':scope > .pk-dc-s2'); if (s2b) DD.insertBefore(s2b, s1.nextSibling);
        }
      }
    } catch (x) {}
    if (PH.dcSea && DC.sea && q.y && String(q.y) !== DC.sea) PH.dcSea(q.y);
    dcDaysMark();
    if (S1) try { sdBody(); } catch (x) { try { console.warn('sd', x); } catch (y) {} }
    var k = PH.k;
    if (k === DC.k) return;
    DC.k = k;
    var lead = PH.dc.querySelector('.lead'), facts = PH.dc.querySelector('.pk-dc-facts'), tog = PH.dc.querySelector('.pk-dc-tog');
    if (!k) { lead.textContent = ''; facts.textContent = ''; tog.hidden = true; PH.dc.querySelector('.pk-dc-tl').hidden = true; return; }
    var sl0 = k.replace(/^a\//, '').replace(/-y\d{4}$/, '');
    Promise.all([dcFeed(k), wep(), dcTLLoad(sl0)]).then(function (v) {
      if (PH.k !== k || !PH.dc) return;
      var F = v[0], WD = v[1] || {}, sl = sl0;
      if (v[2] && v[2].beats && v[2].beats.length && !F.tl) { F.tl = 1; F.beats = dcFromTL(v[2], F); }
      if (ov && !q.g && F.kick) ov.querySelector('.k').textContent = F.kick;
      /* the hook: Watch's line for the act (first sentence cream, the turn in gold), else the shelf's own hook */
      var hk = (WD.line && WD.line[sl]) || F.hook || '', m0 = DC.hk = hk, m = /^(.+?[.!?])\s+(.+)$/.exec(hk), h = '';
      if (hk) h = '<p class="hook">' + (m ? dcEsc(m[1]) + ' <em>' + dcEsc(m[2]) + '</em>' : dcEsc(hk)) + '</p>';
      lead.innerHTML = h + F.story.map(function (p) { return '<p>' + dcEsc(p) + '</p>'; }).join('');
      var fh = '';
      if (F.years.length) fh += '<div><b>At Pickathon</b><span>' + dcEsc(F.years.join(' \u00b7 ')) + '</span></div>';
      if (F.stages.length) fh += '<div><b>Stages</b><span>' + dcEsc(F.stages.map(function (s) { return s.replace(/ Stage$/, ''); }).join(', ')) + '</span></div>';
      facts.innerHTML = fh + '<div class="fol" hidden></div>';
      dkSoc(function () {
        var L = (DK.soc || {})[sl] || [], fo = facts.querySelector('.fol');
        if (!fo || !L.length) return;
        var IC = { instagram: 'ig', spotify: 'sp', youtube: 'yt', website: 'web', web: 'web', bandcamp: 'bc', facebook: 'fb' };
        fo.innerHTML = L.slice(0, 5).map(function (s) {
          return '<a href="' + dcEsc(s[1]) + '" target="_blank" rel="noopener" aria-label="' + dcEsc(nm + ' on ' + s[0]) + '">' + dcSvg(IC[s[0]] || 'web') + '</a>';
        }).join('');
        fo.hidden = false;
      });
      tog.hidden = !F.beats.length;
      dcTL(F, nm);
      if (S1 && dskMQ()) sdFacts(F, nm, WD, k); else dcMore(F, nm, WD);
      /* Zale Dec 21 01:41: the band's timeline stands open under its story on every card (R036) */
      if (F.beats.length) { try { var tl0 = PH.dc.querySelector('.pk-dc-tl'), tg0 = PH.dc.querySelector(':scope > .pk-dc-tog'); if (tl0 && tg0 && tg0.parentNode) tg0.parentNode.insertBefore(tl0, tg0.nextSibling); dcNotes(true, true); } catch (x) {} }
    }).catch(function (e) { try { console.warn('pk-dc', e); } catch (x) {} });
  }
  /* Dec 23 (Zale 01:08): Up next on the computer card is one row that slides right; the playing tile sits near the left with the one before
     it peeking, so a look back is one nudge away */
  function dcRow() {
    try {
      if (!PH.dc || !o || !o.classList.contains('pk-vo-dc')) return;
      var E = PH.dc.querySelector('.pk-dc-eps'), up = E && E.querySelector('.pk-vo-up.pk-vo-eps'), w = up && up.parentElement;
      if (!up || !w) return;
      var h = w.querySelector(':scope > .pk-dc-unh');
      if (!h) {
        h = phEl('div', 'pk-dc-unh');
        h.appendChild(phEl('span', 'lbl', 'Up next'));
        [['l', 'Earlier', -1], ['r', 'More', 1]].forEach(function (a) {
          var b = phEl('button'); b.type = 'button'; b.setAttribute('aria-label', a[1]); b.innerHTML = dcSvg(a[0]);
          b.onclick = function () { up.scrollBy({ left: a[2] * Math.max(240, up.clientWidth - 120), behavior: 'smooth' }); };
          h.appendChild(b);
        });
        w.insertBefore(h, up);
        var ends = function () { var bs = h.querySelectorAll('button'); bs[0].disabled = up.scrollLeft < 8; bs[1].disabled = up.scrollLeft + up.clientWidth > up.scrollWidth - 8; };
        up.addEventListener('scroll', ends, { passive: true });
        h._ends = ends;
      }
      var lb = h.querySelector('.lbl'); if (lb) lb.hidden = !!E.querySelector(':scope > .ah');   /* an artist's set already says what the row holds */
      var cur = up.querySelector('button[aria-current=true]');
      if (cur) { var x = cur.offsetLeft - Math.round(cur.offsetWidth * 0.42); if (Math.abs(up.scrollLeft - x) > 4) up.scrollTo({ left: Math.max(0, x), behavior: up._rowed ? 'smooth' : 'auto' }); up._rowed = 1; }
      setTimeout(h._ends, 350);
    } catch (x0) {}
  }
  function dcNotes(on, quiet) {
    if (!PH.dc) return;
    on = true;   /* Dec 23 (Zale 01:15): the timeline stays open on the computer; nothing to close */
    DC.open = !!on;
    var tl = PH.dc.querySelector('.pk-dc-tl'), tog = PH.dc.querySelector('.pk-dc-tog');
    tl.hidden = !on;
    tog.style.display = on ? 'none' : '';
    if (on) {
      dcLine();
      if (!quiet) try { tl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) {}
    } else if (!quiet) try { PH.dc.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) {}
  }
  /* the timeline: one continuous line that thickens and brightens with the rooms, two columns balanced, wrapping bottom-left to top-right */
  function dcTL(F, nm) {
    var tl = PH.dc.querySelector('.pk-dc-tl'), IK = { pin: 'pin', rec: 'rec', r: 'rec', rank: 'star', nom: 'tro', win: 'tro', tv: 'tv', tier: 'bld', hl: 'bld', fest: 'fest', tour: 'tour' };
    var nowY = new Date().getFullYear(), html = '', bf = 0;
    F.beats.forEach(function (b) {
      if (b.kind === 'pk') {
        var ph = b.ph[0] || {}, cap = b.cap, sets = F.sets[b.y] || [];
        if (sets.length) cap = sets.length === 1 ? sets[0].st + ' \u00b7 ' + sets[0].when : sets.length + ' sets \u00b7 ' + sets.map(function (s) { return s.st.replace(/ Stage$/, ''); }).join(', ');
        var tag = b.u ? 'button type="button" data-u="' + dcEsc(b.u) + '" aria-label="' + dcEsc('Play ' + nm + ', Pickathon ' + b.y) + '"' : 'div';
        html += '<li class="pk" data-sy="' + dcEsc(b.y || '') + '" data-t="' + b.t + '"><span class="nd">' + (b.logo ? '<img src="' + dcEsc(b.logo) + '" alt="">' : '') + '</span>' +
          '<' + tag + ' class="im">' + (ph.s ? '<img src="' + dcEsc(ph.s) + '" alt="" loading="lazy" style="object-position:' + dcEsc(ph.p || '50% 35%') + '">' : '') +
          (b.u ? '<span class="pk-dc-ring ds-card-play" aria-hidden="true"></span>' : '') +
          (b.ph.length > 1 ? '<span class="dts">' + b.ph.slice(0, 5).map(function () { return '<i></i>'; }).join('') + '</span>' : '') +
          '</' + tag.split(' ')[0] + '><span class="lw">' + (+b.y >= 2006 ? '<i class="wmk" role="img" aria-label="Pickathon ' + dcEsc(b.y) + '" style="background-image:url(i/y' + dcEsc(String(b.y).slice(2)) + '-lockup.webp)"></i>' : '<span class="wm">Pickathon ' + dcEsc(b.y) + '</span>') +
          '<span>' + dcEsc(b.cap ? b.cap : cap) + '</span></span></li>';
        return;
      }
      var fut = b.fut || (/^\d{4}$/.test(b.y) && +b.y > nowY), ic = fut ? 'cal' : IK[b.kind] || 'pin';
      if (b.kind === 'tier') {
        html += '<li data-t="' + b.t + '">' + '<span class="nd">' + dcSvg('bld') + '</span>' + (b.y ? '<b>' + dcEsc(b.y) + '</b>' : '') +
          '<i>' + (b.venue ? dcEsc(b.venue) : 'First ' + dcEsc(b.tier.toLowerCase())) + '</i><span class="tier">' + dcSvg('bld') + dcEsc(b.tier) + '</span></li>';
        return;
      }
      html += '<li data-t="' + b.t + '" class="' + (b.kind === 'win' || b.kind === 'nom' ? 'w' : '') + (fut ? ' fut' : '') + '"><span class="nd">' + dcSvg(ic) + '</span>' +
        (b.y || !bf++ ? '<b>' + dcEsc(b.y || 'Before') + '</b>' : '') + '<i>' + dcEsc(b.tx) + '</i>' +
        (fut ? '<span class="tier fut">' + dcSvg('cal') + 'Coming</span>' : b.tier ? '<span class="tier">' + dcSvg('bld') + dcEsc(b.tier) + '</span>' : '') + '</li>';
    });
    tl.innerHTML = '<div class="tlh"><b>The road so far</b>' + (F.hook && F.hook !== DC.hk ? '<span>' + dcEsc(F.hook) + '</span>' : '') + '</div>' +
      '<div class="cols"><div class="lc"><ul></ul></div><div class="rc"><ul>' + html + '</ul></div></div>' +
      '<div class="end"><button type="button" class="pk-dc-btn" data-dc="lnx">Close liner notes ' + dcSvg('up') + '</button></div>';
    tl.querySelector('[data-dc="lnx"]').onclick = function () { dcNotes(false); };
    [].forEach.call(tl.querySelectorAll('button.im[data-u]'), function (bt) {
      bt.onclick = function () { dcArtist(nm, bt.getAttribute('data-u')); };
    });
    [].forEach.call(tl.querySelectorAll('img'), function (im) { if (!im.complete) im.addEventListener('load', function () { if (!tl.hidden) dcLine(); }, { once: true }); });
    if (!tl.hidden) dcLine();
  }
  function dcLine() {
    var tl = PH.dc && PH.dc.querySelector('.pk-dc-tl');
    if (!tl || tl.hidden) return;
    var cols = tl.querySelector('.cols'), L = tl.querySelector('.lc ul'), R = tl.querySelector('.rc ul');
    if (!cols || !L || !R) return;
    while (L.firstElementChild) R.insertBefore(L.lastElementChild, R.firstElementChild);
    /* Dec 18 (Zale 03:27, Viagra Boys: the line looped out sideways at 2022): a narrow card stacks the two columns, so it gets one
       column and one straight line; the two-column split and its crossing curve are only for a wide card */
    var one = (getComputedStyle(cols).gridTemplateColumns || '').trim().split(/\s+/).length < 2;
    if (one) while (R.firstElementChild) L.appendChild(R.firstElementChild);
    for (var n = 0; !one && n < 60; n++) {
      var f = R.firstElementChild;
      if (!f) break;
      var a = L.offsetHeight, c = R.offsetHeight, h = f.offsetHeight;
      if (Math.abs((a + h) - (c - h)) >= Math.abs(a - c)) break;
      L.appendChild(f);
    }
    var old = cols.querySelector('svg.cn');
    if (old) old.remove();
    var wb = cols.getBoundingClientRect(), lc = tl.querySelector('.lc').getBoundingClientRect(), rc = tl.querySelector('.rc').getBoundingClientRect();
    var nodes = [].map.call(tl.querySelectorAll('.cols li'), function (li) {
      var nd = li.querySelector('.nd').getBoundingClientRect(), inL = L.contains(li), cl = (inL ? L : R).getBoundingClientRect();
      return { x: cl.left + 20 - wb.left, y: nd.top + nd.height / 2 - wb.top, t: +li.getAttribute('data-t') || 0, fut: li.classList.contains('fut'), col: inL ? 0 : 1 };
    });
    var NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('class', 'cn');
    sv.setAttribute('width', wb.width);
    sv.setAttribute('height', wb.height);
    var seg = function (d, t, dot) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', DCC[t]);
      p.setAttribute('stroke-width', DCW[t]);
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      if (dot) p.setAttribute('stroke-dasharray', '0.1 ' + (DCW[t] + 6));
      sv.appendChild(p);
    };
    var mx = (lc.right + rc.left) / 2 - wb.left, yb = L.getBoundingClientRect().bottom - wb.top + 10, r = 28;
    for (var k = 0; k < nodes.length - 1; k++) {
      var A = nodes[k], Bn = nodes[k + 1], t = Bn.t;
      if (A.col === Bn.col) seg('M' + A.x + ' ' + A.y + ' L' + Bn.x + ' ' + Bn.y, t, A.t === 0 || Bn.fut);
      else seg('M' + A.x + ' ' + A.y + ' L' + A.x + ' ' + (yb - r) + ' Q' + A.x + ' ' + yb + ' ' + (A.x + r) + ' ' + yb + ' L' + (mx - r) + ' ' + yb + ' Q' + mx + ' ' + yb + ' ' + mx + ' ' + (yb - r) +
        ' L' + mx + ' ' + (Bn.y + r) + ' Q' + mx + ' ' + Bn.y + ' ' + (mx + r) + ' ' + Bn.y + ' L' + Bn.x + ' ' + Bn.y, t, false);
    }
    cols.appendChild(sv);
  }
  /* into an artist's own set from the notes; Back returns to where you were (the 2027 Lineup, a series) */
  function dcArtist(name, u) {
    wep().then(function (D) {
      if (!D) return;
      var L = artList(D, name);
      if (!L.length) return;
      var i0 = 0;
      L.forEach(function (x, k) { if (x.u === u) i0 = k; });
      var prev = shm && !shm.artist ? { Q: Q.slice(), i: i, lab: curLab, yr: curYr, ctx: shm, name: shm.show || 'Back' } : PH.dcPrev;
      show(L, name, true, null, { show: name, artist: name, y: '', seasons: 1, chan: true }, i0);
      PH.dcPrev = prev;
      if (dcOn()) dcBuild();
      dcTop();
    });
  }
  /* Keep exploring: the stages they played as Watch series, and acts with the same sound. Not under the plain 2027 Lineup. */
  function dcMore(F, nm, WD) {
    var ke = PH.dc.querySelector('.pk-dc-ke');
    if (!ke) return;
    if (luNP()) { ke.hidden = true; return; }
    var T = [], SH = {};
    (WD.sh || []).forEach(function (s) { SH[s.t] = s; });
    F.years.forEach(function (y) {
      (F.sets[y] || []).forEach(function (s) {
        var im = s.img || ((F.beats.filter(function (b) { return b.kind === 'pk' && b.y === y; })[0] || { ph: [] }).ph[0] || {}).s;
        if (SH[s.st] && im && !T.some(function (x) { return x.show === s.st || x.img === im; }) && T.length < 2) T.push({ k: 'Series', t: s.st, show: s.st, img: im });
      });
    });
    /* Dec 18 (Zale Dec 17 22:40 + 03:21): Keep exploring is a sideways shelf of up to 20, in the one tile standard (series, band, song),
       reshuffled each visit: the stages this act played, acts with the same sound, then other episodes from those series */
    var src0 = function (f) { return !f ? '' : f.slice(0, 2) === 'y:' ? 'https://i.ytimg.com/vi/' + f.slice(2).split('/')[0] + '/' + (f.indexOf('/') > 0 ? f.split('/')[1] : 'maxres2') + '.jpg' : f.indexOf('/') >= 0 ? f : 'tools/lineup_2027_r1/img/' + f; };
    var vu0 = function (v) { v = String(v || ''); return v.charAt(0) === 'Y' ? 'https://www.youtube.com/watch?v=' + v.slice(1) : v.charAt(0) === 'V' ? 'https://vimeo.com/' + v.slice(1) : v; };
    var mix = function (a) { a = a.slice(); for (var q = a.length - 1; q > 0; q--) { var r = Math.floor(Math.random() * (q + 1)), t = a[q]; a[q] = a[r]; a[r] = t; } return a; };
    /* seasons = summers with films in that series (the Watch page counts the same way) */
    T.forEach(function (x) { var si = (WD.sh || []).indexOf(SH[x.show]), ys = {}; (WD.e || []).forEach(function (e) { if (e[3] === si) ys[e[2]] = 1; }); var n = Object.keys(ys).length; x.k = 'Series'; x.sub = n ? n + (n === 1 ? ' season' : ' seasons') : ''; });
    mix(F.like).forEach(function (a) { if (T.length < 10 && a.n && !T.some(function (x) { return x.t === a.n; })) T.push({ k: 'Pickathon ' + a.y, t: a.n, art: a.n, img: a.img, po: a.po }); });
    var shows = T.filter(function (x) { return x.show; }).map(function (x) { return x.show; });
    var me = String(nm || '').toLowerCase(), pool = [];
    (WD.e || []).forEach(function (e) {
      var S1 = (WD.sh || [])[e[3]], A1 = (WD.ar || [])[e[4]];
      if (!S1 || !A1 || !e[5] || String(A1[0]).toLowerCase() === me) return;
      if (shows.length ? shows.indexOf(S1.t) >= 0 : true) pool.push({ k: S1.t, t: A1[0], s: e[1] || '', y: e[2], ep: S1.t, u: vu0(e[0]), img: src0(e[5]), po: e[6] || '' });
    });
    var seenA = {}; T.forEach(function (x) { seenA[x.t] = 1; });
    mix(pool).forEach(function (x) { if (T.length < 20 && !seenA[x.t]) { seenA[x.t] = 1; T.push(x); } });
    if (!T.length) { ke.hidden = true; return; }
    ke.innerHTML = '<h4>Keep exploring Pickathon</h4><div class="row sh">' + T.map(function (x, j) {
      var song = x.s && !/^pt\.? ?\d+$/i.test(x.s) ? '\u201c' + x.s + '\u201d' : '';
      var top = x.show ? 'Series' : x.ep ? x.ep : x.k, big = x.t, sm = x.show ? (x.sub || '') : x.ep ? song : '';
      return '<button type="button" class="pk-dc-v kt" data-j="' + j + '"><span class="ph">' + (x.img ? '<img src="' + dcEsc(x.img) + '" alt="" loading="lazy" style="object-position:' + dcEsc(x.po || '50% 35%') + '">' : '') +
        '<span class="pk-dc-ring sm ds-card-play" aria-hidden="true"></span></span><span class="ut"><i>' + dcEsc(top) + '</i><b>' + dcEsc(big) + '</b>' +
        (sm ? '<em>' + dcEsc(sm) + '</em>' : '') + (x.ep && x.y ? '<small>Pickathon ' + dcEsc(x.y) + '</small>' : '') + '</span></button>';
    }).join('') + '</div>';
    [].forEach.call(ke.querySelectorAll('.pk-dc-v'), function (b) {
      b.onclick = function () {
        var x = T[+b.getAttribute('data-j')];
        if (x.show && window.__pkWatchShowPlay) { window.__pkWatchShowPlay(x.show, '', ''); dcTop(); }
        else if (x.ep && window.__pkWatchShowPlay) { window.__pkWatchShowPlay(x.ep, x.y, x.u); dcTop(); }
        else if (x.art) dcArtist(x.art, '');
      };
    });
    ke.hidden = false;
  }
  /* ONE SHELF, COMPUTER (Zale Dec 22 18:38 "Yes" to computer_4_dec22_draft1.png; standard section 6). The artist card is the phone's artist
     page made wide: gold progress line on the video's lower edge; series line, band, song and style; headline and story with the facts beside
     them; the road so far; Up next with Shuffle; If you like, last. No season picker. It rises from behind the bar and goes back down behind
     it. The bar is there from the first play on, on every page and on the next visit. */
  var SD = { up: false, bar: null, P: null, k: '', n: 6 };
  var SDI = { l: '<g data-pki="previous" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g>', r: '<g data-pki="next" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g>', pl: '<g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g>', pa: '<g data-pki="pause" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5v14M15.5 5v14" stroke-width="4" stroke-linecap="butt"/></g>', snd: '<g data-pki="sound" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 9.5v5H7l5 4.2V5.3L7 9.5z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.3 6.5a7.8 7.8 0 0 1 0 11"/></g>', mu: '<g data-pki="muted" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 9.5v5H7l5 4.2V5.3L7 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></g>', fs: '<g data-pki="full_screen" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M4 9V6.5L6.5 4H9M15 4h2.5L20 6.5V9M20 15v2.5L17.5 20H15M9 20H6.5L4 17.5V15"/></g>', q: '<g data-pki="queue" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 6h17M3.5 11.5h8.5M3.5 17h8.5"/><path d="M16 12.3v7.4l5-3.7z" fill="currentColor" stroke-width="1.4"/></g>', x: '<g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g>', dn: '<g data-pki="down" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 9l7 7 7-7"/></g>', sh: '<g data-pki="share" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g>' };
  function sdV(k, n) { return '<svg width="' + (n || 22) + '" height="' + (n || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SDI[k] + '</svg>'; }
  function sdOn() { return S1 && dskMQ(); }
  function sdLive() { return !!o && o.isConnected && !o.classList.contains('pk-vo-idle') && dcOn() && Q.length > 0; }
  function sdDwn() { return sdLive() && o.classList.contains('ds-dbar'); }
  function sdCss() {
    if (document.getElementById('s1-desk')) return;
    var X = ':not(#pkz#pkz#pkz#pkz#pkz#pkz)', R = 'html.s1 .pk-vo.pk-vo-dc.pk-vo-dsk' + X, C = R + ' .pk-dc', B = '"Bricolage Grotesque",system-ui,sans-serif', D = '"Pickathon 2014","Bricolage Grotesque",sans-serif', E = 'cubic-bezier(.32,.72,.2,1)', b = '#s1dbar', st = document.createElement('style'); st.id = 's1-desk';
    st.textContent = '@media (max-width:1099px){#s1dbar .b10,#s1dbar .f10{display:none!important}}#s1dbar .dv[hidden]{display:none!important}#s1dbar .dv.on,.pk-gbm .dv.on:not(#pkz#pkz){color:#F2CF62!important}@media (min-width:900px){' +
      /* the card: behind the bar, and down behind it */
      R + '{transition:background-color .36s ease,-webkit-backdrop-filter .36s ease,backdrop-filter .36s ease!important}' +
      R + ' .pk-vo-col{margin:24px auto calc(var(--d1b,92px) + 20px)!important;border-radius:22px!important;transition:translate .42s ' + E + '!important;translate:0 0}' +
      R + ' .pk-vo-col>.pk-vo-fr' + X + '{border-radius:22px 22px 0 0!important;overflow:hidden!important}' +
      R + '.ds-dbar{background:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;pointer-events:none!important;overflow:hidden!important}' + R + '.ds-dbar .pk-vo-col{translate:0 110vh!important;pointer-events:none!important}' + R + '.ds-dbar.sd-rest .pk-vo-col{visibility:hidden!important}' +
      /* nothing written on the video; the way down and Share in its top corners, resting while it plays */
      R + ' .pk-dc-ov .in,' + R + ' .pk-dc-ov::before,' + R + ' .pk-dc-tg,' + R + ' .pk-dc-ovs{display:none!important}' + R + ' .pk-dc-pr{height:4px!important;opacity:1!important}' +
      R + ' .pk-dc-tb .pk-dc-x' + X + '{display:grid!important;top:16px!important;width:44px!important;height:44px!important;border:0!important;background:rgba(20,17,18,.8)!important;box-shadow:0 0 0 1px rgba(242,237,227,.22)!important}' + R + ' .pk-dc-tb .pk-dc-x:not(.pk-dc-bk):not(.sdsh):not(.sdfs)' + X + '{left:16px!important;right:auto!important}' +
      R + ' .pk-dc-tb .pk-dc-bk' + X + '{display:none!important}' + R + ' .pk-dc-tb .sdsh' + X + '{left:auto!important;right:16px!important}' + R + ' .pk-dc-tb .sdfs' + X + '{left:auto!important;right:70px!important}' + R + ' .pk-dc-tb .sdsh[hidden]' + X + '+.sdfs' + X + '{right:16px!important}' + R + ' .pk-dc-tb .pk-dc-x[hidden]' + X + '{display:none!important}' +
      R + '.sd-yt:not(.pk-dc-nar) .pk-dc-tb .pk-dc-x:not(.pk-dc-bk):not(.sdsh):not(.sdfs)' + X + '{left:auto!important;right:124px!important}' +   /* YouTube writes its own title in the top left corner, and nothing of ours may cover it */
      /* they rest while it plays (computer_4 picture); in the slim header the arrow sits in the line and the other two go */
      R + ' .pk-dc-tb .pk-dc-x' + X + '{transition:opacity .35s!important}' + R + '.pk-dc-idle:not(.pk-dc-nar) .pk-dc-tb:not(:focus-within) .pk-dc-x:not(:hover)' + X + '{opacity:0!important}' +
      R + '.pk-dc-nar .pk-dc-tb .sdsh' + X + ',' + R + '.pk-dc-nar .pk-dc-tb .sdfs' + X + '{display:none!important}' + R + '.pk-dc-nar .pk-dc-tb .pk-dc-x:not(.sdsh):not(.sdfs)' + X + '{top:10px!important;background:none!important;box-shadow:none!important}' +
      /* the gold line is the video's own progress bar: click it to move in the song */
      R + ' .pk-dc-pr' + X + '{pointer-events:auto!important;cursor:pointer;overflow:visible!important;transition:height .16s!important}' + R + ' .pk-dc-pr' + X + '::before{content:"";position:absolute;left:0;right:0;bottom:0;height:22px}' + R + ' .pk-dc-pr:hover' + X + '{height:8px!important}' + '' + R + ' .pk-dc-tb' + X + '::before{display:none!important}' +
      R + '.pk-dc-nar .pk-dc-pb{border-radius:0!important;padding-left:72px!important;padding-right:44px!important}' +
      R + ' .pk-dc-pb .r1>img' + X + '{width:30px!important;height:30px!important;border-radius:8px!important;background:#F2EDE3!important;object-fit:contain;cursor:pointer}' + R + ' .pk-dc-pb .r1>img[src*="/gold/"]' + X + '{background:none!important}' + R + ' .pk-dc-pb .r1>img[hidden]' + X + '{display:none!important}' + R + ' .pk-dc-pb .r1>b' + X + '{font:800 14px/1.2 ' + B + '!important;letter-spacing:.12em!important;color:#F2CF62!important;cursor:pointer}' + R + ' .pk-dc-pb .r1 .se' + X + '{font:600 15px/1.2 ' + B + '!important;color:#C9C2B5!important;cursor:pointer}' + R + ' .pk-dc-pb .r1 .se:not(:empty)' + X + '::after{content:"\\00a0\\203A"}' + R + ' .pk-dc-pb .wh b' + X + '{margin-left:14px!important}' + R + ' .pk-dc-pb .wh em' + X + '{display:none!important}' +
      R + '.sd-still .pk-vo-spn' + X + ',' + R + '.sd-still .pk-vo-covp' + X + ',' + R + '.sd-still .pk-vo-cvr' + X + ',' + R + '.sd-still .pk-dc-pr' + X + '{display:none!important}' +
      /* the body, in the phone's order */
      C + '>.pk-dc-ah,' + C + '>.pk-dc-tog,' + C + '>.pk-dc-eps,' + C + '>.pk-dc-s1,' + C + '>.pk-dc-s2,' + C + ' .pk-dc-tl .end{display:none!important}' +
      C + ' .pk-dc-mid{position:relative;grid-template-columns:minmax(0,1fr) 320px!important;gap:0 64px!important;padding:26px 44px 34px!important}' +
      C + ' .pk-dc-mid>.sdh{grid-column:1;grid-row:1}' + C + ' .pk-dc-mid>.lead{grid-column:1;grid-row:2;margin-top:22px}' + C + ' .pk-dc-mid>.lead:empty{display:none}' + C + ' .pk-dc-mid>.pk-dc-facts{grid-column:2;grid-row:1 / span 2;border-top:0!important;padding-top:2px!important}' +
      C + ' .sdw{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;-webkit-mask:linear-gradient(#000,transparent 88%);mask:linear-gradient(#000,transparent 88%)}' + C + ' .sdw i{position:absolute;inset:-60px;background:center/cover no-repeat;filter:blur(56px) saturate(1.5) brightness(.55);opacity:.6}' + C + ' .pk-dc-mid>*:not(.sdw){position:relative;z-index:1}' +
      C + ' .sdser{display:inline-flex;align-items:center;gap:10px;min-height:44px;margin:0 0 0 -2px;padding:0 4px 0 0;border:0;background:none;color:#C9C2B5;font:600 15px/1.2 ' + B + ';cursor:pointer;text-align:left}' + C + ' .sdser img{width:30px;height:30px;border-radius:8px;background:#F2EDE3;object-fit:contain}' + C + ' .sdser img[src*="/gold/"]{background:none}' + C + ' .sdser[hidden]{display:none}' + C + ' .sdser b{font:800 14px/1.2 ' + B + ';letter-spacing:.12em;text-transform:uppercase;color:#F2CF62}' + C + ' .sdser svg{margin-left:-6px}' + C + ' .sdser:hover b{text-decoration:underline;text-underline-offset:4px}' +
      C + ' .sdn{margin:6px 0 0;font:400 clamp(30px,3.4vw,44px)/1.04 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3;overflow-wrap:anywhere}' + C + ' .sds{margin:10px 0 0;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;font:500 17px/1.3 ' + B + ';color:#F2EDE3}' + C + ' .sds u{text-decoration:none;font:800 13px/1.3 ' + B + ';letter-spacing:.12em;text-transform:uppercase;color:#C9C2B5}' +
      C + ' .pk-dc-mid .hook{font-size:26px!important;line-height:1.2!important;margin:0 0 12px!important}' + C + ' .pk-dc-mid .hook em{color:inherit!important}' + C + ' .pk-dc-mid .lead p:not(.hook){font-size:17px!important;line-height:1.6!important}' +
      C + ' .pk-dc-facts>.sdf{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:15px 0!important;border-bottom:1px solid rgba(242,237,227,.14)}' + C + ' .sdf b{margin:0!important;font:700 13px/1.3 ' + B + '!important;letter-spacing:.12em;color:#C9C2B5!important}' + C + ' .sdf span{text-align:right;font-weight:700}' + C + ' .sdf i{font-style:normal;display:inline-flex;align-items:center;gap:7px;margin-left:12px}' + C + ' .sdf i img{width:20px;height:20px;object-fit:contain}' +
      C + ' .sdb{display:flex;gap:10px;margin:20px 0 0;border:0!important;padding:0!important}' + C + ' .sdb:empty{display:none}' + C + ' .sdb button,' + C + ' .sdb a{flex:1;min-height:50px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 18px;border-radius:25px;font:700 16px/1 ' + B + ';cursor:pointer;text-decoration:none;border:1.5px solid rgba(242,237,227,.4);background:none;color:#F2EDE3}' + C + ' .sdb .all{background:#F2CF62;border-color:#F2CF62;color:#2B2628}' + C + ' .sdb span{font:inherit!important;color:inherit!important;text-align:center}' +
      C + ' .pk-dc-facts .fol{border:0!important;padding-top:18px!important}' +
      C + ' .pk-dc-tl{padding:34px 44px 10px!important}' +
      /* Up next, then If you like */
      C + ' .sdsec{border-top:1px solid rgba(242,237,227,.12);padding:32px 44px 34px}' + C + ' .sdsec h3{margin:0;font:400 24px/1.1 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}' + C + ' .sdsec .hd{display:flex;align-items:center;justify-content:space-between;min-height:44px;margin:0 0 10px}' +
      C + ' .sdshf{display:flex;align-items:center;gap:12px;min-height:44px;padding:0;border:0;background:none;color:#F2EDE3;font:600 15px/1 ' + B + ';cursor:pointer}' + C + ' .sdshf i{position:relative;width:48px;height:28px;border-radius:14px;background:rgba(242,237,227,.22);transition:background .2s}' + C + ' .sdshf i::after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#F2EDE3;transition:translate .2s}' + C + ' .sdshf[aria-pressed=true] i{background:#F2CF62}' + C + ' .sdshf[aria-pressed=true] i::after{translate:20px 0;background:#2B2628}' +
      /* Dec 23 (Zale 01:08): Up next is ONE shelf that slides right, the same picture card as If you like; the playing one sits first with its
         moving bars and the one or two before it are a nudge back. No Show more: the shelf keeps going as you slide. */
      C + ' .sdun .hd{gap:10px}' + C + ' .sdun .hd h3{margin-right:auto}' +
      C + ' .sdun .ar{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;border-radius:50%;border:1.5px solid rgba(242,237,227,.35);background:none;color:#F2EDE3;cursor:pointer}' + C + ' .sdun .ar:disabled{opacity:.3;cursor:default}' + C + ' .sdun .ar:not(:disabled):hover{border-color:#F2CF62;color:#F2CF62}' +
      C + ' .sdq{display:flex;gap:14px;margin:6px -44px 0;padding:0 44px;scroll-padding-left:44px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;scroll-snap-type:x proximity;scroll-behavior:smooth;position:relative}' + C + ' .sdq::-webkit-scrollbar{display:none}' +
      C + ' .sdq button{position:relative;flex:0 0 calc((100% - 70px)/6);aspect-ratio:4/5;padding:0;border:0;border-radius:14px;overflow:hidden;background:#3a3436;color:#F2EDE3;text-align:left;cursor:pointer;scroll-snap-align:start}' +
      C + ' .sdq .im{position:absolute;inset:0;background:#3a3436 center/cover no-repeat}' + C + ' .sdq button::after{content:"";position:absolute;inset:35% 0 0;background:linear-gradient(transparent,rgba(10,8,9,.88))}' +
      C + ' .sdq .tx{position:absolute;left:12px;right:10px;bottom:12px;z-index:1}' + C + ' .sdq .tx i{display:block;margin-bottom:5px;font:800 14px/1.15 ' + B + ';letter-spacing:.04em;text-transform:uppercase;font-style:normal;color:var(--ds-gold);text-shadow:0 1px 3px rgba(0,0,0,.9),0 0 12px rgba(0,0,0,.7)}' + C + ' .sdq .tx i:empty{display:none}' +
      C + ' .sdq .tx b{display:block;font:400 18px/1.08 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;overflow-wrap:anywhere}' + C + ' .sdq .tx small{display:block;margin-top:5px;font:500 14px/1.25 ' + B + ';color:var(--ds-text-2)}' +
      C + ' .sdq button.was .im{filter:brightness(.62) saturate(.7)}' + C + ' .sdq button.now::before{content:"";position:absolute;inset:0;z-index:2;border-radius:14px;box-shadow:inset 0 0 0 2px var(--ds-gold);pointer-events:none}' + C + ' .sdq button:hover .tx b{color:#F2CF62}' +
      C + ' .sdq .now .tx i::before{content:"";display:inline-block;width:14px;height:11px;margin-right:6px;vertical-align:-1px;background:linear-gradient(currentColor,currentColor) 0 100%/3px 60% no-repeat,linear-gradient(currentColor,currentColor) 5.5px 100%/3px 100% no-repeat,linear-gradient(currentColor,currentColor) 11px 100%/3px 45% no-repeat}' +
      '.sdq .now .tx i::before{filter:drop-shadow(0 1px 2px rgba(0,0,0,.8))}html.sd-pl .pk-vo .sdq .now .tx i::before{animation:pkSdq 1.1s ease-in-out infinite alternate}' + '@keyframes pkSdq{0%{background-size:3px 30%,3px 90%,3px 50%}50%{background-size:3px 90%,3px 40%,3px 100%}100%{background-size:3px 50%,3px 70%,3px 30%}}' + '@media (prefers-reduced-motion:reduce){html.sd-pl .pk-vo .sdq .now .tx i::before{animation:none}}' +
      C + ' .sdmore{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:14px;border:1.5px solid rgba(242,237,227,.3);border-radius:25px;background:none;color:#F2EDE3;font:700 15px/1 ' + B + ';cursor:pointer}' +
      C + ' .sdy{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px;margin-top:16px}' + C + ' .sdy button{position:relative;aspect-ratio:4/5;padding:0;border:0;border-radius:14px;overflow:hidden;background:#3a3436;color:#F2EDE3;text-align:left;cursor:pointer}' + C + ' .sdy img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' + C + ' .sdy button::after{content:"";position:absolute;inset:35% 0 0;background:linear-gradient(transparent,rgba(10,8,9,.88))}' + C + ' .sdy span{position:absolute;left:12px;right:10px;bottom:12px;z-index:1}' + C + ' .sdy span i{display:block;font:800 14px/1.15 ' + B + ';letter-spacing:.04em;text-transform:uppercase;font-style:normal;color:var(--ds-gold);text-shadow:0 1px 3px rgba(0,0,0,.9),0 0 12px rgba(0,0,0,.7)}' + C + ' .sdy span b{display:block;margin-top:5px;font:400 18px/1.08 ' + D + '!important;letter-spacing:.02em;text-transform:uppercase;overflow-wrap:anywhere}' +
      R + '.sd-nar .pk-dc .pk-dc-mid{grid-template-columns:minmax(0,1fr) 260px!important;gap:0 36px!important}' + R + '.sd-nar .pk-dc .sdq button{flex-basis:calc((100% - 42px)/4)}' + R + '.sd-nar .pk-dc .sdy{grid-template-columns:repeat(4,minmax(0,1fr))}' + R + '.sd-nar .pk-dc .sdy button:nth-child(n+5){display:none}' +
      'html.s1.pk-dcblur .pk-dbk:not(#pkz#pkz){visibility:hidden!important}' +
      /* the bar */
      b + '{position:fixed;left:24px;right:24px;bottom:16px;height:76px;z-index:2147483645;box-sizing:border-box;padding:0 20px 0 12px;display:flex;align-items:center;justify-content:space-between;border-radius:24px;color:#F2EDE3;background:rgba(43,34,36,.78);-webkit-backdrop-filter:blur(26px) saturate(1.4);backdrop-filter:blur(26px) saturate(1.4);box-shadow:0 0 0 1px rgba(242,237,227,.16),0 16px 44px rgba(0,0,0,.5);transition:translate .42s ' + E + '}' +
      b + '.new{translate:0 130px}' + 'html.pk-tkframe ' + b + ',html.ds-dk-tk ' + b + ',html.sd-tk ' + b + '{translate:0 130px}' + 'html:fullscreen ' + b + '{display:none}' +
      /* while the card is up, its words fade out just above the bar instead of showing under it */
      b + '::before{content:"";position:absolute;left:-24px;right:-24px;top:-34px;bottom:-16px;z-index:-2;background:linear-gradient(rgba(17,14,15,0),rgba(17,14,15,.96) 44px);opacity:0;transition:opacity .3s;pointer-events:none}' + b + '.up::before{opacity:1}' +
      b + ' .w{position:absolute;inset:0;border-radius:inherit;overflow:hidden;z-index:-1;opacity:0;transition:opacity .42s ease}' + b + ' .w i{position:absolute;inset:-40px;background:center/cover no-repeat;filter:blur(30px) saturate(1.7) brightness(.7)}' + b + '.up .w{opacity:.5}' +
      b + ' .t{flex:0 1 34%;min-width:0;display:flex;align-items:center;gap:14px;height:100%;padding:0;border:0;background:none;color:inherit;text-align:left;cursor:pointer}' + b + ' .t img{flex:none;width:92px;height:54px;border-radius:12px;object-fit:cover;background:#3a3436}' + b + ' .t span{min-width:0}' + b + ' .t b{display:block;font:700 17px/1.2 ' + B + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' + b + ' .t small{display:block;margin-top:3px;font:500 15px/1.2 ' + B + ';color:#C9C2B5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' + b + ' .t small:empty{display:none}' +
      b + ' .c{position:absolute;left:50%;top:50%;translate:-50% -50%;display:flex;align-items:center;gap:16px}' + b + ' .r{display:flex;align-items:center;gap:6px}' + b + ' .c button,' + b + ' .r button{width:44px;height:44px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer}' + b + ' .c button:hover,' + b + ' .r button:hover{background:rgba(242,237,227,.1)}' + b + ' .c .pp{width:52px;height:52px;box-shadow:inset 0 0 0 2px #F2EDE3}' + b + ' button[disabled]{opacity:.35;cursor:default}' + b + ' button[hidden]{display:none!important}' + b + ' :focus-visible{outline:2px solid #F2CF62;outline-offset:2px}' +
      '@media (max-width:1100px){' + b + ' .c{gap:6px}' + b + ' .t{flex-basis:30%}}' +
      /* room for it at the foot of every page */
      'html.sd-bar #pk-scroll-desk{padding-bottom:92px!important}html.sd-bar .pk-ckbar:not(#pkz#pkz#pkz){margin-bottom:92px!important}' +
      '@media (prefers-reduced-motion:reduce){' + b + ',' + R + ' .pk-vo-col{transition:none!important}}' +
    '}@media (max-width:899px){#s1dbar{display:none}}';
    document.head.appendChild(st);
  }
  function sdBar() {
    if (SD.bar && SD.bar.isConnected) return SD.bar;
    sdCss(); var d = SD.bar = document.createElement('div'); d.id = 's1dbar'; d.className = 'new'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Player');
    var pre = document.getElementById('s1pre'); if (pre) { d.className = ''; }
    d.innerHTML = '<div class="w"><i></i></div><button type="button" class="t" aria-label="Open the artist card"><img alt=""><span><b></b><small></small></span></button>' +
      '<div class="c"><button type="button" class="pv" aria-label="Previous">' + sdV('l') + '</button><button type="button" class="b10" aria-label="Back 10 seconds"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7M4 3.5v3.6h3.6"/><text x="12" y="16" text-anchor="middle" font-size="7.5" font-weight="700" font-family="system-ui,sans-serif" fill="currentColor" stroke="none">10</text></svg></button><button type="button" class="pp" aria-label="Play">' + sdV('pl') + '</button><button type="button" class="f10" aria-label="Forward 10 seconds"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.6-5.7M20 3.5v3.6h-3.6"/><text x="12" y="16" text-anchor="middle" font-size="7.5" font-weight="700" font-family="system-ui,sans-serif" fill="currentColor" stroke="none">10</text></svg></button><button type="button" class="nx" aria-label="Next">' + sdV('r') + '</button></div>' +
      '<div class="r"><button type="button" class="dv" aria-label="Play on a TV or speaker" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="cast" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 8.5v-2L4.5 5h15L21 6.5v11L19.5 19H14"/><path d="M3 12a7 7 0 0 1 7 7"/><path d="M3.8 18.2h0" stroke-width="2.7"/></g></svg></button><button type="button" class="sn" aria-label="Mute">' + sdV('snd') + '</button><button type="button" class="qu" aria-label="Up next">' + sdV('q') + '</button><button type="button" class="x" aria-label="Clear the player" hidden>' + sdV('x', 20) + '</button></div>';
    d.addEventListener('click', function (e) {
      var B = e.target.closest('button'), k = B ? B.className : ''; e.stopPropagation(); if (!B) return;
      if (k === 'x') { SD.P = null; try { localStorage.removeItem('pk-last'); } catch (x) {} if (sdLive()) { PH._dbarX = 1; try { close(true); } catch (x) {} PH._dbarX = 0; } sdGone(); return; }
      if (!sdLive()) { if (SD.P) sdWake(k); return; }
      if (k === 't') { if (sdDwn()) sdUp(); else sdDown(); }
      else if (k === 'pp') sdPP();
      else if (k === 'pv') { if (sdDwn() && sdYT(i - 1)) { i--; sdWait(); } else step(-1); }
      else if (k === 'nx') sdNext();
      else if (/\bdv\b/.test(k)) devGo();
      else if (k === 'b10' || k === 'f10') { try { seekTo(Math.max(0, nowT() + (k === 'b10' ? -10 : 10))); } catch (x) {} }   /* Dec 23 (Zale, video controls rule 13): both pairs on the computer bar; the 10-second pair drops first when the bar is narrow */
      else if (k === 'sn') { if (muted) unmute(); else muteAll(); }
      else if (k === 'qu') { var at = function () { var u = PH.dc && PH.dc.querySelector('.sdun'); if (u) o.scrollTo({ top: o.scrollTop + u.getBoundingClientRect().top - 90, behavior: 'smooth' }); }; if (sdDwn()) { sdUp(); setTimeout(at, 460); } else at(); }
      sdPaint();
    });
    document.body.appendChild(d); if (pre) { pre.remove(); var wk = window.__s1Want; window.__s1Want = ''; if (wk) setTimeout(function () { var wb = d.querySelector('.' + wk); if (wb) wb.click(); }, 30); }
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.remove('new'); }); });
    document.documentElement.classList.add('sd-bar'); document.documentElement.style.setProperty('--d1b', '92px'); window.dispatchEvent(new Event('resize'));
    return d;
  }
  function sdGone() { if (SD.bar) { SD.bar.remove(); SD.bar = null; } document.documentElement.classList.remove('sd-bar'); document.documentElement.style.removeProperty('--d1b'); window.dispatchEvent(new Event('resize')); }
  function sdYT(n) { var q = Q[n], S = q && !q.still && src(q.u); return !!(S && S.y); }
  /* the card is down and the next one is on YouTube, which only plays in view: it waits in the bar, paused; Play brings its card up */
  function sdWait() { cdStop(); clearTimeout(cdT); cdT = 0; sdHush(); PH.paused = true; PH.uz = Date.now() + 3000; SD.wait = Q[i]; sdPaint(); }
  function sdHush() { if (fr && fr.tagName !== 'VIDEO') { try { var w = fr.contentWindow; if (fr._k === 'y') w.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*'); else w.postMessage(JSON.stringify({ method: 'pause' }), '*'); } catch (x) {} } else if (fr) try { fr.pause(); } catch (x) {} }
  function sdNext() {
    var n = i + 1; if (GB.shuf && Q.length > 2) { n = i; while (n === i) n = Math.floor(Math.random() * Q.length); }
    if (n >= Q.length) { step(1); return; }
    if (sdDwn() && sdYT(n)) { i = n; sdWait(); return; }
    if (GB.shuf) { i = n; play(); } else step(1);
  }
  function sdPP() {
    if (SD.wait && SD.wait === Q[i]) { SD.wait = null; PH.paused = false; if (sdDwn()) sdUp(1); play(); return; }
    if (o.classList.contains('pk-vo-cue')) { phUncue(); PH.paused = false; if (sdDwn() && sdYT(i)) sdUp(1); play(); return; }
    if (sdDwn() && PH.paused && sdYT(i)) { sdUp(); if (PH.paused) phPP(); return; }
    phPP();
  }
  function sdUp(noResume) {
    if (!o) return; o.classList.remove('sd-rest'); void o.offsetWidth; o.classList.remove('ds-dbar'); SD.up = true;
    try { document.documentElement.classList.add('pk-dcblur'); document.documentElement.classList.remove('ds-dbar-on'); } catch (x) {}
    o.setAttribute('aria-modal', 'true'); if (SD.yt && !noResume) { SD.yt = false; if (PH.paused) { if (fr) phPP(); else { PH.paused = false; play(); } } } SD.yt = false; dcWake(); sdPaint();
    if (!VD) { hpush(); }
  }
  function sdDown(popped) {
    if (!o || o.classList.contains('ds-dbar')) return;
    if (document.fullscreenElement) try { document.exitFullscreen(); } catch (x) {}
    if (VD > 0 && !popped) { skipApp(); PH._sdpop = 1; try { history.go(-VD); } catch (x) {} setTimeout(function () { PH._sdpop = 0; }, 700); }
    VD = 0; VS = []; PH.dcStk = []; SD.up = false;
    SD.yt = sdYT(i) && !PH.paused && !o.classList.contains('pk-vo-cue'); if (SD.yt) { phPP(); if (!PH.paused) { sdHush(); PH.paused = true; PH.uz = Date.now() + 3000; } }
    o.classList.add('ds-dbar'); o.setAttribute('aria-modal', 'false'); try { document.documentElement.classList.remove('pk-dcblur'); document.documentElement.classList.add('ds-dbar-on'); unlock(); } catch (x) {}
    var o0 = o; clearTimeout(SD.rt); SD.rt = setTimeout(function () { if (o === o0 && o.classList.contains('ds-dbar')) { o.classList.add('sd-rest'); o.scrollTop = 0; } }, 460);
    sdPaint();
  }
  /* a new card: it comes up from behind the bar */
  function sdRise() {
    if (!sdOn() || !dcOn()) return; sdCss(); sdBar(); if (PH._rest) return;
    if (o.classList.contains('ds-dbar')) { o.classList.remove('ds-dbar', 'sd-rest'); SD.up = false; try { document.documentElement.classList.remove('ds-dbar-on'); } catch (x) {} }
    SD.wait = null; SD.yt = false;
    if (SD.up) return; SD.up = true; var c = o.querySelector('.pk-vo-col');
    if (c && c.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) { o.scrollTop = 0; c.animate([{ translate: '0 105vh' }, { translate: '0 0' }], { duration: 440, easing: 'cubic-bezier(.32,.72,.2,1)' }); }
  }
  function sdWho() {   /* what the bar says: the live player, or what was played last time */
    if (!sdLive()) return SD.P ? { n: SD.P.nm, s: SD.P.sg, im: SD.P.im, po: SD.P.po, pz: true } : null;
    var t = Q[i] || {}, M = {}; try { M = meta(t) || {}; } catch (x) {}
    var so = String(M.song || t.s || '').replace(/^["\u201c]|["\u201d]$/g, '').trim(); if (/^(pt\.? ?\d|part \d|full set|title tbd|tbd)/i.test(so)) so = '';
    if (so && !/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*\b/i.test(so) && !/\b\d{1,2}(:\d\d)?\s?(am|pm)\b/i.test(so)) so = '\u201c' + so + '\u201d';
    return { n: t.a || t.artist || M.a || t.c || '', s: so || t.kick || '', im: t.img || t.ph || t.th || M.th || '', po: t.po || '', pz: !!PH.paused || o.classList.contains('pk-vo-cue') || !!SD.wait, still: !!t.still };
  }
  function sdPaint() {
    if (!sdOn()) { if (SD.bar) SD.bar.hidden = true; return; }
    var w = sdWho(); if (!w || (w.still && !SD.bar)) { if (SD.bar && !w) sdGone(); return; }
    var d = sdBar(); d.hidden = false; var q = function (s) { return d.querySelector(s); };
    if (q('.t b').textContent !== w.n) q('.t b').textContent = w.n; if (q('.t small').textContent !== w.s) q('.t small').textContent = w.s;
    if (d._im !== w.im) { d._im = w.im; if (w.im) q('.t img').src = w.im; else q('.t img').removeAttribute('src'); q('.w i').style.backgroundImage = w.im ? 'url("' + String(w.im).replace(/"/g, '%22') + '")' : ''; } q('.t img').style.objectPosition = w.po || '50% 35%';
    document.documentElement.classList.toggle('sd-pl', !w.pz && sdLive());
    if (d._pz !== w.pz) { d._pz = w.pz; q('.pp').innerHTML = sdV(w.pz ? 'pl' : 'pa', 24); q('.pp').setAttribute('aria-label', w.pz ? 'Play' : 'Pause'); }
    var mu = sdLive() && !!muted; if (d._mu !== mu) { d._mu = mu; q('.sn').innerHTML = sdV(mu ? 'mu' : 'snd'); q('.sn').setAttribute('aria-label', mu ? 'Turn the sound on' : 'Mute'); }
    q('.pp').disabled = !!w.still; q('.pp').style.visibility = w.still ? 'hidden' : ''; q('.pv').disabled = sdLive() ? i === 0 : !(SD.P && SD.P.i > 0); var up = sdLive() && !sdDwn(); d.classList.toggle('up', up); q('.t').setAttribute('aria-label', up ? 'Put the artist card away' : 'Open the artist card');
    q('.x').hidden = up || !w.pz;
    document.documentElement.classList.toggle('sd-tk', /^#\/(tickets|checkout|buy)/.test(location.hash));
    if (sdLive() && !w.still && !o.classList.contains('pk-vo-cue')) { var now = Date.now(); if (now - (SD.sv || 0) > 4000) { SD.sv = now; try { var a = Math.max(0, i - 3), c = {}; Object.keys(shm || {}).forEach(function (k) { var v = shm[k]; if (v == null || /^(string|number|boolean)$/.test(typeof v)) c[k] = v; }); SD.P = { Q: Q.slice(a, a + 40), i: i - a, lab: curLab, yr: typeof curYr === 'object' ? null : curYr, nm: w.n, sg: w.s, im: w.im, po: w.po, ctx: c, t: Math.round(nowT() || 0) }; localStorage.setItem('pk-last', JSON.stringify(SD.P)); } catch (x) {} } }
  }
  /* the remembered player: its first press brings the real one back */
  function sdWake(k) {
    var P = SD.P; if (!P) return; var n = Math.max(0, Math.min(P.Q.length - 1, (P.i || 0) + (k === 'nx' ? 1 : k === 'pv' ? -1 : 0)));
    SD.P = null; try { show(P.Q, P.lab || '', undefined, P.yr, P.ctx || {}, n); if (P.t > 3 && n === P.i && Q[i]) RS = { u: Q[i].u, t: P.t }; if (o.classList.contains('pk-vo-cue')) { phUncue(); PH.paused = false; play(); } } catch (x) {}
    if (k === 'qu') setTimeout(function () { var b = SD.bar && SD.bar.querySelector('.qu'); if (b) b.click(); }, 700);
  }
  function sdQ() {   /* Up next: one shelf that slides right (Zale Dec 23 01:08) */
    var u = PH.dc && PH.dc.querySelector('.sdun'); if (!u) return;
    var g = u.querySelector('.sdq'), hd = u.querySelector('.hd'), back = Math.min(2, Math.max(0, Q.length - 3));   /* the list goes round, as on the phone */
    var sig = i + '|' + Q.length + '|' + ((Q[i] || {}).u || (Q[i] || {}).a) + '|' + !!GB.shuf; if (u._s === sig) return; u._s = sig;
    u.hidden = Q.length < 2; u.querySelector('.sdshf').setAttribute('aria-pressed', GB.shuf ? 'true' : 'false'); var m = u.querySelector('.sdmore'); if (m) m.remove();
    if (!hd.querySelector('.ar')) {
      [['l', 'Earlier', -1], ['r', 'More', 1]].forEach(function (a) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ar'; b.setAttribute('aria-label', a[1]); b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (a[2] < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>'; b.onclick = function () { g.scrollBy({ left: a[2] * Math.max(240, g.clientWidth - 200), behavior: 'smooth' }); }; hd.appendChild(b); });
      g.addEventListener('scroll', function () { sdQEnds(g, hd); if (g._to < Q.length && g.scrollLeft + g.clientWidth > g.scrollWidth - 600) sdQAdd(g, g._to, Math.min(Q.length, g._to + 18)); }, { passive: true });
    }
    g.textContent = ''; g._bk = back; g._to = 0; sdQAdd(g, 0, Math.min(Q.length, back + 19));
    var cur = g.querySelector('.now'), pv = cur && cur.previousElementSibling;   /* one whole act from before, and a third of the one before that, so you can see what is behind (Zale Dec 23 10:34) */
    if (cur) g.scrollTo({ left: Math.max(0, (pv || cur).offsetLeft - 44 - (pv ? Math.round(pv.offsetWidth * 0.34) : 0)), behavior: 'instant' });
    setTimeout(function () { sdQEnds(g, hd); }, 60);
  }
  function sdQEnds(g, hd) { var bs = hd.querySelectorAll('.ar'); if (bs.length < 2) return; bs[0].disabled = g.scrollLeft < 8; bs[1].disabled = g._to >= Q.length && g.scrollLeft + g.clientWidth > g.scrollWidth - 8; }
  function sdQAdd(g, a, z) {
    for (var c = a; c < z; c++) (function (c) {
      var n = (i - g._bk + c + Q.length) % Q.length, t = Q[n] || {}, b = document.createElement('button');
      b.type = 'button'; b.className = c < g._bk ? 'was' : n === i ? 'now' : ''; if (n === i) b.setAttribute('aria-current', 'true');
      b.innerHTML = '<span class="im"></span><span class="tx"><i></i><b></b><small></small></span>';
      var im = gbPhotos(t)[0] || t.img || t.ph || t.th || ''; if (im) b.querySelector('.im').style.cssText = 'background-image:url("' + String(im).replace(/"/g, '%22') + '");background-position:' + (t.po || '50% 35%');
      b.querySelector('i').textContent = n === i ? 'Now playing' : '';
      b.querySelector('b').textContent = t.a || t.c || ''; b.querySelector('small').textContent = peSub(t);
      b.onclick = function () { if (n === i) { dcTop(); return; } i = n; play(); dcTop(); setTimeout(sdPaint, 60); };
      g.appendChild(b);
    })(c);
    g._to = z;
  }
  function sdBody() {   /* each episode: the words under the video, in the phone's order */
    var W = PH.dc; if (!W || !sdOn()) return; var mid = W.querySelector('.pk-dc-mid'); if (!mid) return;
    var tb = o.querySelector('.pk-dc-tb'), x = tb && tb.querySelector('.pk-dc-x:not(.pk-dc-bk):not(.sdsh)');
    if (x && !x._sd) { x._sd = 1; x.innerHTML = sdV('dn', 24); x.setAttribute('aria-label', 'Put the artist card away'); x.onclick = function (e) { e.stopPropagation(); sdPut(); }; }
    if (tb && !tb.querySelector('.sdsh')) { var s = document.createElement('button'); s.type = 'button'; s.className = 'pk-dc-x sdsh'; s.setAttribute('aria-label', 'Share'); s.innerHTML = sdV('sh', 20); s.onclick = function (e) { e.stopPropagation(); var lk = epLink(), q9 = Q[i] || {}; if (lk) shareNow((q9.a || 'Pickathon') + (shm && shm.show ? ' \u00b7 ' + shm.show : ''), lk); }; tb.appendChild(s); }
    if (tb && !tb.querySelector('.sdfs')) { var fs9 = document.createElement('button'); fs9.type = 'button'; fs9.className = 'pk-dc-x sdfs'; fs9.setAttribute('aria-label', 'Full screen'); fs9.innerHTML = sdV('fs', 20); fs9.onclick = function (e) { e.stopPropagation(); try { if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen(); } catch (x) {} }; tb.querySelector('.sdsh').after(fs9); }
    if (tb) { tb.querySelector('.sdsh').hidden = !epLink(); tb.querySelector('.sdfs').hidden = !!(Q[i] || {}).still; }
    var pr9 = box && box.querySelector('.pk-dc-pr'); if (pr9 && !pr9._sd) { pr9._sd = 1; pr9.addEventListener('click', function (e) { e.stopPropagation(); var r = pr9.getBoundingClientRect(), d = nvEl && nvEl.isConnected && nvEl.duration ? nvEl.duration : scrEl && scrEl.isConnected && scrEl._d ? scrEl._d : dur; if (d > 0 && r.width) seekTo(d * Math.max(0, Math.min(.995, (e.clientX - r.left) / r.width))); }); }
    var h = mid.querySelector('.sdh');
    if (!h) { h = document.createElement('div'); h.className = 'sdh'; h.innerHTML = '<button type="button" class="sdser"><img alt=""><b></b><span></span>' + sdV('r', 0).replace(/<svg.*<\/svg>/, '') + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><g data-pki="forward" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5l7 7-7 7"/></g></svg></button><h2 class="sdn"></h2><p class="sds"><em style="font-style:normal"></em><u></u></p>'; mid.insertBefore(h, mid.firstChild); var wz = document.createElement('div'); wz.className = 'sdw'; wz.innerHTML = '<i></i>'; mid.insertBefore(wz, h); h.querySelector('.sdser').onclick = sdSeries; }
    var pb = o.querySelector('.pk-dc-pb'), hk = pb && pb.querySelector('.hk'), q = Q[i] || {}, w = sdWho() || {}, im = h.querySelector('.sdser img'), i0 = hk && hk.querySelector('img');
    var nm0 = w.n || '';
    if (i0 && !i0.hidden && i0.getAttribute('src')) { im.src = i0.getAttribute('src'); im.hidden = false; } else im.hidden = true;
    var ln = hk ? hk.querySelector('b').textContent : '', ct = hk ? hk.querySelector('i').textContent : '', lk = /^lu(\d{4})$/.exec((shm && shm.key) || '');
    /* Discoveries, Legends, Deep cuts: the series that is playing and its own count, never the stage the song was filmed on with this list's number */
    var tot = 0; if (/^lu/.test((shm && shm.key) || '')) try { var LP = window.__s1DeskL && window.__s1DeskL().filter(function (f) { return f.op.isConnected; }).slice(-1)[0], LT = LP ? [].slice.call(LP.lu.querySelectorAll('.ss-c[data-an]:not([hidden])')) : [], at = LT.findIndex(function (c) { return dkFold(c.getAttribute('data-an')) === dkFold(q.a || nm0); }); if (at >= 0) { tot = LT.length; ct = (at + 1) + ' of ' + tot; } } catch (x) {}
    if (shm && shm.show && !shm.epic && !shm.artist && !tot && !/^lu/.test(shm.key || '') && !/^(plc|place|placeyr):/.test(shm.key || '')) ln = shm.show;
    if (shm && (shm.epic || /^(Discoveries|Legends|Deep cuts)$/.test(shm.show || ''))) { ln = shm.show; ct = 'Episode ' + (i + 1) + ' of ' + Q.length; im.src = 'i/y27-player-tile.png'; im.hidden = false; if (pb) { pb.querySelector('.r1 b').textContent = ln; pb.querySelector('.r1 .se').textContent = (i + 1) + ' of ' + Q.length; pb.querySelector('.r1 img').hidden = true; } }
    if (!ln && lk) { ln = 'Pickathon ' + lk[1]; im.src = 'i/ytile/y' + lk[1] + '.png'; im.hidden = false; } if (!ln) ln = curLab || ''; if (!ct && Q.length > 1) ct = (i + 1) + ' of ' + Q.length;
    o.classList.toggle('sd-still', !!q.still); o.classList.toggle('sd-yt', sdYT(i));
    if (pb) { var r1 = pb.querySelector('.r1'), i1 = r1.querySelector('img'); if (!im.hidden) { i1.src = im.getAttribute('src'); } i1.hidden = im.hidden; r1.querySelector('b').textContent = ln; r1.querySelector('.se').textContent = ct;   /* the slim header says the same series line as the one under the video */
      if (!r1._sd) { r1._sd = 1; r1.addEventListener('click', function (e) { if (e.target.closest('.wh')) return; e.stopPropagation(); sdSeries(); }); } }
    h.querySelector('.sdser b').textContent = ln; h.querySelector('.sdser span').textContent = ct; h.querySelector('.sdser').hidden = !ln;
    var nm = pb ? pb.querySelector('.hb').textContent : w.n; h.querySelector('.sdn').textContent = nm || w.n || ''; h.querySelector('.sds em').textContent = w.s || ''; h.querySelector('.sds u').textContent = q.g || (pb && pb.querySelector('.hs u').textContent) || (DC.feed[PH.k] || {}).kick || ''; var uu = h.querySelector('.sds u'); if (uu.textContent && String(w.s || '').toLowerCase().indexOf(uu.textContent.toLowerCase()) >= 0) uu.textContent = '';
    mid.querySelector('.sdw i').style.backgroundImage = w.im ? 'url("' + String(w.im).replace(/"/g, '%22') + '")' : '';
    var ke = W.querySelector('.pk-dc-ke');
    if (!W.querySelector('.sdun')) { var u = document.createElement('section'); u.className = 'sdsec sdun'; u.innerHTML = '<div class="hd"><h3>Up next</h3><button type="button" class="sdshf" aria-pressed="false">Shuffle<i></i></button></div><div class="sdq"></div><button type="button" class="sdmore" hidden></button>'; u.querySelector('.sdshf').onclick = function () { GB.shuf = !GB.shuf; sdQ(); }; u.querySelector('.sdmore').onclick = function () { SD.n += 12; sdQ(); }; W.insertBefore(u, ke || null); SD.n = 6; }
    sdQ(); sdPaint();
  }
  /* PICKATHON STAMPS (Zale Dec 24 22:07 "make it graphic", 22:27 "let's do it"; mocks stamps_idea_phone and stamps_long_runs_phone, Lineup &
     Watch): each summer they were here is that year's own art in a gold ring, in place of the At Pickathon and Played rows. One summer: a big
     stamp with the stage beside it. Two to four: one row, stages under the years. Five or more (PSU, GuildWorks): "13 summers since 2008" over
     even rows of smaller stamps, no stages (the timeline below tells them). A stamp glides down to that summer on the timeline. */
  var STAMP_CSS = '.stp:not(#pkz){display:block;margin:20px 0 0}.stp .sth:not(#pkz){margin:0 0 16px!important;font:400 27px/1.05 "Pickathon 2014","Bricolage Grotesque",sans-serif!important;letter-spacing:.02em!important;text-transform:uppercase!important;color:#F2CF62!important}.stp .sth i:not(#pkz#pkz){display:inline;margin:0;font:inherit!important;letter-spacing:inherit;color:#F2EDE3!important}' +
    '.stp .stg0{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:16px 6px;align-items:start}.stp .st1:not(#pkz#pkz){display:block;min-width:0;width:auto;height:auto;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:inherit;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.stp .st1 img.b:not(#pkz#pkz){display:block;width:var(--s)!important;height:var(--s)!important;max-width:none;margin:0 auto;border-radius:50%;object-fit:cover;background:#F2EDE3;box-shadow:0 0 0 1.5px #1E1A1C,0 0 0 3.5px #F2CF62}.stp .st1:focus-visible{outline:2px solid #F2CF62;outline-offset:6px;border-radius:12px!important}' +
    '.stp .st1 .y:not(#pkz#pkz){display:block;margin-top:10px;text-align:inherit;font-family:"Pickathon 2014","Bricolage Grotesque",sans-serif!important;font-weight:400!important;font-size:14px;line-height:1;letter-spacing:.02em;text-transform:uppercase;color:#F2CF62!important}.stp .st1 .p:not(#pkz#pkz){display:block;margin-top:6px;text-align:inherit;font:600 13px/1.3 "Bricolage Grotesque",system-ui,sans-serif;color:#D9D2C7}.stp .st1 .p span:not(#pkz#pkz){font:inherit;text-align:inherit}' +
    '.stp.few .st1 .y:not(#pkz#pkz#pkz){font-size:21px;margin-top:12px}.stp.few .stg0{gap:10px}.stp.one .st1:not(#pkz#pkz){display:grid;grid-template-columns:92px minmax(0,1fr);column-gap:18px;align-items:center;text-align:left;width:100%}.stp.one .st1 img.b:not(#pkz#pkz){grid-row:1/3;margin:0 0 0 4px}.stp.one .st1 .y:not(#pkz#pkz#pkz){align-self:end;margin:0;font-size:30px;line-height:1.02}.stp.one .st1 .p:not(#pkz#pkz#pkz){align-self:start;display:flex;align-items:center;gap:8px;margin-top:7px;font-size:16px;color:#F2EDE3}.stp.one .st1 .p img{width:24px;height:24px;object-fit:contain}' +
    '.pk-dc-facts .stp:not(.few):not(.one):not(#pkz){--s:38px!important}.pk-dc-facts .stp .sth:not(#pkz){font-size:23px!important}.pk-dc-facts .sdb button span:not(#pkz){white-space:nowrap}' +
    '.ds-ab-fo.stf:not(#pkz){justify-content:center;gap:10px;padding:12px 0 0}.ds-ab-fo.stf a.ap2-sc:not(#pkz#pkz){width:44px!important;height:44px!important;box-shadow:none!important;color:#D9D2C7!important}.ds-ab-fo.stf a.ap2-sc:not(#pkz) svg{width:21px!important;height:21px!important}.ds-ab-f.stf0:not(#pkz){border-top:0;margin-top:0}.ds-ab-b:not(#pkz#pkz){margin:24px 0 0!important}.ap2f-tk.ds-ab-rd:not(#pkz#pkz#pkz){border-top:0!important;padding-top:4px!important}';
  function stampHtml(years, sets, stages) {
    var Y = years.filter(function (y, k) { return /^(19|20)\d\d$/.test(y) && years.indexOf(y) === k; }).sort(), n = Y.length; if (!n) return '';
    var nm = function (s) { return String(s).replace(/^The\s+/, '').replace(/ Stage$/, ''); }, c = n <= 6 ? n : n <= 14 ? Math.ceil(n / 2) : 6, one = n === 1, few = n < 5;
    if (few && !one) c = 4;
    var pl = function (y) { var L = []; ((sets || {})[y] || []).forEach(function (x) { var a = nm(x.st); if (a && L.indexOf(a) < 0) L.push(a); }); if (!L.length && one) L = (stages || []).map(nm); return L; };
    return '<div class="stp' + (one ? ' one' : few ? ' few' : '') + '" style="--c:' + (one ? 1 : c) + ';--s:' + (one ? 88 : few ? 64 : c >= 7 ? 40 : 46) + 'px">' + (few ? '' : '<p class="sth"><i>' + n + ' summers</i> since ' + Y[0] + '</p>') + '<div class="stg0">' + Y.map(function (y) {
      var P = few ? pl(y) : [], k = String(P[0] || '').toLowerCase(), sl = ABS[k] || ABS[k + ' stage'] || k.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), m = one ? 3 : P.length > 1 && (P[0] + P[1]).length <= 17 ? 2 : 1, more = P.length - m, t = P.slice(0, m).join(', ') + (more > 0 ? ' +' + more : '');   /* two stages when they are short, else the first and a count */
      return '<button type="button" class="st1" data-sty="' + y + '" aria-label="Pickathon ' + y + (P.length ? ', ' + dcEsc(P.join(', ')) : '') + '"><img class="b" src="' + (y === '2027' ? 'i/y27-player-tile.png' : 'i/ytile/y' + y + '.png') + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'"><span class="y">' + (one ? 'Pickathon ' : '') + y + '</span>' + (P.length ? '<span class="p">' + (one ? '<img src="tools/lineup_2027_r1/img/series_svg/gold/' + dcEsc(sl) + '.svg" alt="" onerror="this.remove()">' : '') + '<span>' + dcEsc(t) + '</span></span>' : '') + '</button>';
    }).join('') + '</div></div>';
  }
  /* a stamp takes you to that summer on the timeline; with no timeline it is only a picture */
  function stampWire(box, find) {
    [].forEach.call(box.querySelectorAll('.st1'), function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var t = find(b.getAttribute('data-sty')); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); });
    });
  }
  /* the facts beside the story: At Pickathon, Played, Watch all and Listen, Follow */
  function sdFacts(F, nm, WD, k) {
    var f = PH.dc && PH.dc.querySelector('.pk-dc-facts'); if (!f) return; var fo = f.querySelector('.fol'); [].slice.call(f.children).forEach(function (c) { if (c !== fo) c.remove(); }); var h = ''; if (F.pl) { if (!F.years.length) F.years = F.pl.y; if (!F.stages.length) F.stages = F.pl.s; }
    var kd = (DC.feed[k] || {}).kick || '', su = PH.dc.querySelector('.sdh .sds u'); if (su && !su.textContent && kd && String((sdWho() || {}).s || '').toLowerCase().indexOf(kd.toLowerCase()) < 0) su.textContent = kd;
    if (!document.getElementById('pk-stamp-css')) { var stc = document.createElement('style'); stc.id = 'pk-stamp-css'; stc.textContent = STAMP_CSS; document.head.appendChild(stc); }
    h = stampHtml(F.years, F.sets, F.stages);
    var t = document.createElement('div'); t.innerHTML = h + '<div class="sdb"></div>'; var bx = t.querySelector('.sdb'), L = []; try { L = artList(WD, nm); } catch (x) {}
    if (L.length > 1 && !(shm && shm.artist === nm)) { var a = document.createElement('button'); a.type = 'button'; a.className = 'all'; a.innerHTML = sdV('pl', 20) + '<span>Watch all ' + L.length + '</span>'; a.onclick = function () { dcArtist(nm, ''); }; bx.appendChild(a); }
    stampWire(t, function (y) { var tl = PH.dc && PH.dc.querySelector('.pk-dc-tl'); return tl && tl.querySelector('[data-sy="' + y + '"]'); });
    while (t.firstChild) f.insertBefore(t.firstChild, fo);
    phLnLoad(k).then(function (html) { try { if (PH.k !== k || bx.querySelector('.ap2f-ls')) return; var ls = new DOMParser().parseFromString(html, 'text/html').querySelector('.ap2f-ls'); if (!ls) return; ls = document.importNode(ls, true); bx.appendChild(ls); lsWire(ls, F.years); } catch (x) {} }, function () {});
    /* If you like, last */
    var ke = PH.dc.querySelector('.pk-dc-ke'), Y = (F.like || []).filter(function (a, n, A) { return a.n && a.img && a.n !== nm && A.findIndex(function (b) { return b.n === a.n; }) === n; }).slice(0, 6); if (!ke) return; ke.hidden = !Y.length; ke.className = 'pk-dc-ke sdsec'; if (!Y.length) return;
    ke.innerHTML = '<h3></h3><div class="sdy">' + Y.map(function (a) { return '<button type="button"><img alt="" loading="lazy" src="' + dcEsc(a.img) + '" style="object-position:' + dcEsc(a.po || '50% 35%') + '"><span><i>' + (a.y ? 'Pickathon ' + dcEsc(a.y) : '') + '</i><b>' + dcEsc(a.n) + '</b></span></button>'; }).join('') + '</div>'; ke.querySelector('h3').textContent = 'If you like ' + nm; [].forEach.call(ke.querySelectorAll('button'), function (b, n) { b.onclick = function () { dcArtist(Y[n].n, ''); }; });
  }
  /* the way down: a card opened from another card goes back to that one first */
  function sdPut() { PH.dcPrev = null; if ((Q[i] || {}).still) {   /* nothing to play here: the card closes and the bar goes back to what was played last */ PH._dbarX = 1; try { close(); } finally { PH._dbarX = 0; } SD.up = false; sdPaint(); return; } sdDown(); }
  /* the gold line: the card goes down and the page is that series, at its top; the music plays on in the bar */
  function sdSeries() {
    PH.dcPrev = null; var k = (shm && shm.key) || '', s = shm && shm.show, y = shm && shm.y; sdDown();
    setTimeout(function () { try {
      var m = /^lu(\d{4}|27)$/.exec(k); if (m) { location.hash = m[1] === '27' || m[1] === '2027' ? '#/lineup' : '#/' + m[1]; window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (shm && shm.place) return;   /* the Farm is already under the card */
      if (!s || shm.artist) return; if (!/^#\/watch/.test(location.hash)) location.hash = '#/watch'; var n = 0, t = setInterval(function () { if (window.__sxOpenShow) { clearInterval(t); try { window.__sxOpenShow(s, y); } catch (x) {} window.scrollTo(0, 0); } else if (++n > 40) clearInterval(t); }, 150);
    } catch (x) {} }, 120);
  }
  if (window.__S1) {   /* S1 itself is set further down this file */
    setInterval(function () { try { if (!sdLive()) SD.up = false; else if (sdDwn() && !PH.paused && sdYT(i)) { SD.yt = true; sdHush(); PH.paused = true; PH.uz = Date.now() + 3000; } sdPaint(); } catch (x) {} }, 400);
    addEventListener('hashchange', function () { try { sdPaint(); } catch (x) {} }, true);
    setTimeout(function () { try { if (!dskMQ() || sdLive()) return; var P = JSON.parse(localStorage.getItem('pk-last') || 'null'); if (P && P.Q && P.Q.length && P.nm) { SD.P = P; sdPaint(); } } catch (x) {} }, 0);
  }
  function phBuild() {
    if (!o) return;
    phDock(false);
    PH.k = '';
    PH.cb = null;
    o.classList.toggle('pk-vo-ph', !!shm && phAny());
    o.classList.toggle('pk-vo-dsk', !!shm && dskMQ());
    o.classList.toggle('pk-vo-art', !!shm && !!shm.artist);
    if (dskOn()) dskCss();
    o.classList.toggle('pk-vo-dc', dskOn());   /* Dec 17 (Zale): desktop is the player card */
    o.classList.toggle('pk-one', !!shm && phAny());
    if (shm && phAny()) oneCss();
    /* Dec 17 01:45 (Zale, drafts 6-9 approved, "2027 Lineup first"): on desktop the 2027 Lineup player IS the page: the video and the
       liner notes as one piece at one height, the Lineup bar pinned under them (lockup, stretched Lineup | Schedule, filter), the acts
       full width below; the video tucks into the bar's corner when scrolled away. Past summers and Watch series follow in this frame. */
    o.classList.toggle('pk-vo-pg', false && !!shm && dskMQ() && shm.key === 'lu27');   /* off until the Netflix-style card (Zale's drafts 10-22, Dec 17) replaces it */
    if (o.classList.contains('pk-vo-pg')) { pgCss(); setTimeout(pgSetup, 60); setTimeout(pgSetup, 700); }
    if (!shm) return;
    if (phOn()) o.scrollTop = 0;
    phCss();
    if (!box.querySelector('.pk-vo-bk')) {
      var bk = phEl('button', 'pk-vo-bk');
      bk.type = 'button';
      /* Dec 19 00:49 (Zale, sitewide): the player is a layer you close, so its top-left corner is an X, in the spot where a page's back
         arrow sits; the top-left always gets you out, never both an arrow and an X */
      bk.setAttribute('aria-label', 'Close');
      bk.title = 'Close';
      bk.innerHTML = '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg></i>';
      bk.onclick = function (e) {
        e.stopPropagation();
        phBack();
      };
      box.appendChild(bk);
      /* Dec 15 (design_studio-245 #2, -247 #4): share lives on the video's top right corner, once; the notes no longer carry their own */
      var shb = phEl('button', 'pk-vo-bk pk-vo-shr');
      shb.type = 'button';
      shb.setAttribute('aria-label', 'Share');
      shb.innerHTML = '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="share" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g></svg></i>';
      shb.onclick = function (e) {
        e.stopPropagation();
        var a = (meta(Q[i] || {}).a || (Q[i] || {}).a || '').toString(), el0 = epLink();
        if (el0) return shareNow(a ? a + ' at Pickathon' : 'Pickathon', el0);
        var u = location.origin + location.pathname + (a ? '#/artist/' + a.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : location.hash);
        try { if (navigator.share) return navigator.share({ title: a ? a + ' at Pickathon' : 'Pickathon', url: u }).catch(function () {}); } catch (x) {}
        try { navigator.clipboard.writeText(u); } catch (x) {}
      };
      box.appendChild(shb);
      var dh = phEl('button', 'pk-vo-dh');
      dh.type = 'button';
      dh.setAttribute('aria-label', 'Pull the video down to keep it playing while you look around');
      dh.appendChild(phEl('i'));
      dh.onclick = function (e) {
        e.stopPropagation();
        if (dh._dr) return;
        phDock(true);
      };
      /* Dec 15 19:38 (Zale: no jumping): pulling the video down moves the whole player with the finger, like a sheet (before, only the
         video moved over the list, the title bar vanished and the player then snapped into the dock). Let go past 90px and it glides
         the rest of the way down and lands in the dock; short of that it glides back. */
      /* Dec 17 04:11 (Zale: the pull-down "doesn't really do it"): the whole player follows the finger, easing smaller and rounding its
         corners as it goes, like Apple Music; a pull past 90px or a quick flick glides it the rest of the way to the bottom, where the
         small player takes over in the same spot. Short of that it glides back. The grip is the whole top strip of the video. */
      (function (h) {
        var y0 = 0, t0 = 0, dn = false, dy = 0, H = 1;
        var put = function (d, anim) {
          var p = Math.min(1, d / (H * 0.6));
          o.style.transition = anim ? 'transform .28s cubic-bezier(.2,.7,.3,1), border-radius .28s' : 'none';
          o.style.transformOrigin = '50% 0';
          o.style.transform = d ? 'translateY(' + d + 'px) scale(' + (1 - 0.08 * p).toFixed(3) + ')' : '';
          o.style.borderRadius = d ? Math.round(18 * Math.min(1, p * 3)) + 'px' : '';
          o.classList.toggle('pk-vo-pulling', d > 0);
        };
        h.addEventListener('pointerdown', function (e) {
          dn = true; dy = 0; h._dr = false; y0 = e.clientY; t0 = Date.now(); H = window.innerHeight;
          try { h.setPointerCapture(e.pointerId); } catch (x) {}
        });
        h.addEventListener('pointermove', function (e) {
          if (!dn) return;
          dy = Math.max(0, e.clientY - y0);
          if (dy > 6) h._dr = true;
          if (h._dr) put(dy);
        });
        var up = function () {
          if (!dn) return;
          dn = false;
          if (!h._dr) return;
          var v = dy / Math.max(1, Date.now() - t0);
          if (dy > 90 || (dy > 24 && v > 0.55)) {
            var tb = parseFloat(getComputedStyle(o).getPropertyValue('--pkTab')) || 0;
            o.classList.add('pk-vo-gliding');
            /* Dec 17 13:49 (Zale): a swipe down on the phone player closes the whole stack of players and lands on the page under it */
            put(H, true);
            setTimeout(function () {
              o.style.transition = 'none';
              close();
              o.classList.remove('pk-vo-gliding', 'pk-vo-pulling');
              o.style.transform = ''; o.style.borderRadius = '';
              requestAnimationFrame(function () { o.style.transition = ''; });
            }, 290);
          } else {
            put(0, true);
            setTimeout(function () { o.style.transition = ''; o.classList.remove('pk-vo-pulling'); }, 300);
          }
          setTimeout(function () { h._dr = false; }, 0);
        };
        h.addEventListener('pointerup', up);
        h.addEventListener('pointercancel', up);
      })(dh);
      box.appendChild(dh);
      PH.cap = phEl('div', 'pk-vo-pc');
      PH.cap.setAttribute('aria-live', 'polite');
      box.appendChild(PH.cap);
      box.addEventListener(
        'touchstart',
        function () {
          if (phOn() && PH.cap) {
            PH.cap.classList.add('on');
            clearTimeout(PH.capT);
            PH.capT = setTimeout(function () {
              if (PH.cap) PH.cap.classList.remove('on');
            }, 4000);
          }
        },
        { passive: true }
      );
    }
    PH.cb = phEl('button', 'pk-vo-cb');
    PH.cb.type = 'button';
    PH.cb.onclick = function (e) {
      if (shm && shm.place) return;
      /* Dec 18 23:30 (Zale: clicking it 'just froze'): on the desktop card the phone season sheet never shows; open the season menu
         that sits above the episodes instead */
      if (dcOn() && !shm.artist && phDcMenu(true)) return;
      if (shm && shm.key === 'lu27' && window.__lu27Pick) {
        var t = e && e.target && e.target.closest ? e.target.closest('[data-pk]') : null;
        var pk = t ? t.getAttribute('data-pk') : 'st';
        /* Dec 15 (Zale): Lineup / Schedule switch the page under the video and stay in the player (no dock, no trip to the Lineup page) */
        if (pk === 'view-lu' || pk === 'sch') {
          var nv = pk === 'sch' ? 'sch' : 'lu';
          if (PH.v !== nv) {
            PH.v = nv;
            if (PH.M) phSync(PH.M);
            epList();
          }
          return;
        }
        phDock(true);
        setTimeout(function () {
          /* Dec 17 19:34 (Zale: the picker "took me back to the homepage"): the page's lineup bar and its open picker land at the top of
             the screen, above the docked player, so the choice is in front of you */
          try {
            var lh = document.getElementById('lx-host'), rt = lh && (lh.shadowRoot || lh), sb = rt && rt.querySelector('.lub');
            if (sb) sb.scrollIntoView({ block: 'start' });
          } catch (x) {}
          setTimeout(function () { window.__lu27Pick(pk); }, 60);
        }, 280);
        return;
      }
      if (shm && shm.artist) return;
      phSheet(true);
    };
    col.insertBefore(PH.cb, box.nextSibling);
    PH.ss = phEl('div', 'pk-vo-sh2 pk-vo-ss');
    PH.ss.setAttribute('role', 'dialog');
    PH.ss.setAttribute('aria-label', shm.artist ? shm.show + ' at Pickathon' : 'Seasons of ' + shm.show);
    col.appendChild(PH.ss);
    PH.ln = phEl('div', 'pk-vo-sh2 pk-vo-ln');
    PH.ln.setAttribute('role', 'dialog');
    PH.ln.setAttribute('aria-label', 'Liner notes');
    col.appendChild(PH.ln);
    PH.shf = phEl('button', 'pk-vo-shf');
    PH.shf.type = 'button';
    PH.shf.hidden = true;
    PH.shf.onclick = function (e) {
      if (PH.shf._dr) return;
      if (Date.now() - (PH.shf._ctlT || 0) < 700) return;   /* already handled on pointerup */
      var c = (e && e.target && e.target.closest ? e.target.closest('[data-ctl]') : null) || PH.shf._ctl;
      PH.shf._ctl = null;
      if (c) {
        var w = c.getAttribute('data-ctl');
        if (w === 'prev') step(-1);
        else if (w === 'next') step(1);
        else phPP(c);
        return;
      }
      /* Dec 17 14:04 (Zale: "it's very sharp and sudden"): a plain tap on the bar does nothing; only the handle, the words
         "Liner notes" or the keyboard open the notes; pulling is the way up */
      var tg = e && e.target && e.target.closest ? e.target : null, hz = false;
      try { var rb = PH.shf.getBoundingClientRect(); hz = !!(e && e.clientY && e.clientY - rb.top < 26); } catch (x) {}
      if (e && e.detail === 0) return phLiner(true);
      /* Dec 17 (User Testing): the thumb room around the controls starts 18px left of them and covered the right half of the
         words "Liner notes", so a tap on the words often did nothing; a tap on the words or the handle always opens */
      if (hz || (tg && tg.closest('.pk-vo-lnw,.pk-vo-hdl'))) return phLiner(true);
      if (PH.shf._near) return;
    };
    /* Dec 13 20:07 (Zale): pulling the shelf up brings the liner notes up with the finger, the real notes already in it, and lets go
       smoothly into place (or back down if the pull was short) */
    (function (h) {
      var y0 = 0, dn = false, dy = 0, H = 0, B = 0, ln = PH.ln, vy = 0, lt = 0, ly = 0;
      h.style.touchAction = 'none';
      h.addEventListener('pointerdown', function (e) {
        /* Dec 17 14:04 (Zale): thumb room around previous / play / next; a press near them never starts a pull or opens the notes */
        h._near = false;
        try { var cr = h.querySelector('.ctl').getBoundingClientRect(); h._near = e.clientX > cr.left - 18; } catch (x) {}
        /* Dec 15 23:56 (Zale: "the play button doesn't work"): the pointer capture below turned every click into a click on the shelf
           itself, so previous / play-pause / next never reached their buttons. A press on a control is remembered and never starts a pull. */
        h._ctl = e.target && e.target.closest ? e.target.closest('[data-ctl]') : null;
        if (h._ctl || h._near || dskOn()) { dn = false; return; }
        dn = true; dy = 0; h._dr = false; y0 = e.clientY; vy = 0; lt = e.timeStamp; ly = e.clientY;
        try { h.setPointerCapture(e.pointerId); } catch (x) {}
      });
      h.addEventListener('pointermove', function (e) {
        if (!dn) return;
        dy = e.clientY - y0;
        var dt = e.timeStamp - lt;
        if (dt > 0) { vy = .7 * vy + .3 * ((e.clientY - ly) / dt); lt = e.timeStamp; ly = e.clientY; }
        if (!h._dr && dy < -10) {
          h._dr = true;
          phSheet(false); phVH(); phLnBuild();
          H = ln.getBoundingClientRect().height || innerHeight * .7;
          B = h.getBoundingClientRect().height || 92;
          ln.classList.add('drag'); ln.style.visibility = 'visible';
          h.classList.add('pk-vo-lift');
          phFitAll();
        }
        /* the notes' top edge starts where the bar's top edge is and follows the finger one to one */
        if (h._dr) {
          var tY = Math.max(0, H - B + Math.min(0, dy));
          ln.style.transform = 'translateY(' + tY + 'px)';
          ln.style.setProperty('--pkF', String(Math.min(1, Math.max(0, 1 - tY / Math.max(1, H - B)))));
        }
      });
      var up = function () {
        if (!dn) return;
        dn = false;
        if (h._dr) {
          ln.classList.remove('drag');
          void ln.offsetWidth;
          /* let go past a third of the way, or with a flick up, and it glides open; otherwise it eases back into the bar */
          var go = dy < -(H - B) / 3 || (vy < -.45 && dy < -24);
          if (go) { ln.style.transform = ''; ln.style.visibility = ''; ln.style.removeProperty('--pkF'); phLiner(true); h.classList.remove('pk-vo-lift'); }
          else {
            ln.style.transition = 'transform .24s cubic-bezier(.2,.8,.2,1)';
            ln.style.transform = 'translateY(' + (H - B) + 'px)';
            setTimeout(function () {
              h.classList.remove('pk-vo-lift');
              ln.style.transition = 'none'; ln.style.transform = ''; ln.style.visibility = ''; ln.style.removeProperty('--pkF');
              requestAnimationFrame(function () { ln.style.transition = ''; });
            }, 240);
          }
        }
        setTimeout(function () { h._dr = false; }, 0);
      };
      h.addEventListener('pointerup', up);
      h.addEventListener('pointercancel', up);
      /* Dec 17 19:31 (Zale: "all of a sudden the shelf disappeared"): if the phone takes the finger away mid-pull (a scroll, a system
         gesture), the pull still ends and the bar comes back */
      h.addEventListener('lostpointercapture', up);
      /* the controls act on pointerup: on phones a second tap on the same button sometimes gets no click at all */
      h.addEventListener('pointerup', function (e) {
        var c = h._ctl;
        h._ctl = null;
        if (!c) return;
        var u = document.elementFromPoint(e.clientX, e.clientY);
        if (!u || !c.contains(u)) return;
        h._ctlT = Date.now();
        var w = c.getAttribute('data-ctl');
        if (w === 'prev') step(-1);
        else if (w === 'next') step(1);
        else phPP(c);
      });
    })(PH.shf);
    col.appendChild(PH.shf);
    var mi = phEl('div', 'pk-vo-mini');
    var up = phEl('button', 'up');
    up.type = 'button';
    up.setAttribute('aria-label', 'Open the player');
    var mOpen = function () {
      phDock(false);
      try { o.animate([{ transform: 'translateY(55%)', borderRadius: '18px' }, { transform: 'none', borderRadius: '0' }], { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' }); } catch (x) {}
    };
    up.onclick = function () { if (up._dr) return; mOpen(); };
    (function () {
      var y0 = 0, dn = false;
      up.addEventListener('pointerdown', function (e) { dn = true; up._dr = false; y0 = e.clientY; try { up.setPointerCapture(e.pointerId); } catch (x) {} });
      up.addEventListener('pointermove', function (e) { if (dn && y0 - e.clientY > 8) up._dr = true; });
      up.addEventListener('pointerup', function (e) { if (dn && y0 - e.clientY > 30) mOpen(); dn = false; setTimeout(function () { up._dr = false; }, 0); });
      up.addEventListener('pointercancel', function () { dn = false; });
    })();
    var mx = phEl('button', 'x');
    mx.type = 'button';
    mx.setAttribute('aria-label', 'Close video');
    mx.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg>';
    mx.onclick = function (e) {
      e.stopPropagation();
      close();
    };
    mi.appendChild(up);
    mi.appendChild(mx);
    col.appendChild(mi);
    setTimeout(phVH, 0);
    setTimeout(phVH, 300);
    if (!PH.vhR) { PH.vhR = 1; window.addEventListener('resize', function () { requestAnimationFrame(phVH); }, { passive: true }); }   /* rotation and the phone's toolbar: the shelf stays flush with the video */
    if (dcOn()) dcBuild();
    phProg();
  }
  function phProg() {
    if (!box || box.querySelector(':scope > .pk-vo-prl')) return;
    var pl = phEl('div', 'pk-vo-prl');
    pl.appendChild(phEl('i'));
    box.appendChild(pl);
    clearInterval(PH.prT);
    PH.prT = setInterval(function () {
      if (!o || !pl.isConnected) { clearInterval(PH.prT); return; }
      var p = 0;
      try {
        if (nvEl && nvEl.isConnected && nvEl.duration > 0) p = nvEl.currentTime / nvEl.duration;
        else if (scrEl && scrEl.isConnected && scrEl.style.getPropertyValue('--p')) p = +scrEl.style.getPropertyValue('--p') || 0;
        else if (dur > 0) p = lastT / dur;
      } catch (x) {}
      pl.firstChild.style.width = Math.max(0, Math.min(100, p * 100)).toFixed(2) + '%';
    }, 500);
  }
  /* keeps the now-playing bar's pause / play button true to what the video is doing (Vimeo has no controls of its own now) */
  /* Dec 19 00:51-00:53 (Zale): a video that streams through our own player (Vimeo's stream link, lx/hls.json) can go to a TV: AirPlay on
     Apple devices, Cast in Chrome (the browser's Remote Playback). A YouTube or Vimeo embed keeps its own player, so the button stays hidden. */
  function phCastOk() { return !!(fr && fr.tagName === 'VIDEO' && (fr.webkitShowPlaybackTargetPicker || (fr.remote && fr.remote.prompt))); }
  function phCast() {
    if (!phCastOk()) return;
    try { if (fr.webkitShowPlaybackTargetPicker) { fr.webkitShowPlaybackTargetPicker(); return; } } catch (x) {}
    try { var p = fr.remote.prompt(); if (p && p.catch) p.catch(function () {}); } catch (x) {}
  }
  /* Dec 23 (Zale 16:58 "I want to have universal", 18:46 "the cast ... all the way through"; video controls rules 9 and 14): ONE device
     button. Zale 19:18: no registered Cast app; the browser's own picker only (AirPlay in Safari, Cast in Chrome), for a video
     that plays in our own player. Gold while connected. It lives in the bottom bar (phone .pk-gbm, computer #s1dbar) and on our own pictures. */
  /* Dec 24 (Zale 11:50 "security first, cast through Vimeo's own player"; 12:18 "see what we can do with a real Vimeo player"; 12:35 "build it
     in"): a film in Vimeo's embedded player gets the same device button. Vimeo's player answers remotePlaybackPrompt (its own AirPlay / Cast
     picker), asked for inside the tap. Vimeo may refuse a tap that did not land on its own frame; then the film is reloaded at the same second
     WITH Vimeo's own controls, whose TV button does the job, and a short note says so. Never tried on a real phone or TV before shipping:
     Vimeo cannot be loaded in the test machine, so this was wired against a stand-in frame only. */
  var VC = { f: null, id: '', avail: null, conn: false, t: 0, wait: 0, ok: 0, no: '' };
  function vmFr() { try { return fr && fr.tagName === 'IFRAME' && fr._k !== 'y' && /player\.vimeo\.com\/video\//.test(fr.src || '') ? fr : null; } catch (x) { return null; } }
  function vmPost(m) { try { var f = vmFr(); if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify(m), '*'); } catch (x) {} }
  function vmWatch() {
    var f = vmFr();
    try { if (box) __dsT(box, 'pk-vm-own', !!(f && f._own)); } catch (x) {}   /* Vimeo's own controls are showing: our layers over the picture stand aside so its buttons take the taps */
    if (!f) { if (VC.f) { VC.f = null; VC.conn = false; VC.avail = null; } return; }
    if (!document.getElementById('pk-vmown-css')) { try { var c9 = document.createElement('style'); c9.id = 'pk-vmown-css'; var Z9 = ':not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz)';
      c9.textContent = '.pk-vo:not(.pk-vo-dock) .pk-vo-fr.pk-vm-own' + Z9 + ' iframe{pointer-events:auto!important;visibility:visible!important;opacity:1!important}.pk-vo:not(.pk-vo-dock) .pk-vo-fr.pk-vm-own' + Z9 + '>*:not(iframe){display:none!important}.pk-vo:not(.pk-vo-dock) .pk-vo-fr.pk-vm-own' + Z9 + '::before,.pk-vo:not(.pk-vo-dock) .pk-vo-fr.pk-vm-own' + Z9 + '::after{pointer-events:none!important}';
      document.head.appendChild(c9); } catch (x) {} }
    var id = String(f._has || f.src);
    if (VC.f === f && VC.id === id) return;
    if (VC.f !== f) VC.conn = false;
    VC.f = f; VC.id = id; VC.avail = null;
    ['remoteplaybackavailabilitychange', 'remoteplaybackconnecting', 'remoteplaybackconnect', 'remoteplaybackdisconnect', 'timeupdate'].forEach(function (v) { vmPost({ method: 'addEventListener', value: v }); });
    vmPost({ method: 'getRemotePlaybackAvailability' }); vmPost({ method: 'getRemotePlaybackState' });
  }
  function vmNote(t) {
    try {
      var n = document.getElementById('pk-vmnote'); if (!t) { if (n) n.remove(); return; }
      if (!n) { n = document.createElement('div'); n.id = 'pk-vmnote'; n.setAttribute('role', 'status'); document.body.appendChild(n);
        n.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(104px + var(--pkTab,0px) + env(safe-area-inset-bottom,0px));z-index:2147483600;max-width:min(340px,calc(100vw - 32px));padding:12px 16px;border-radius:16px;background:rgba(30,26,28,.96);color:#F2EDE3;font:600 15px/1.35 Bricolage Grotesque,system-ui,sans-serif;text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.5),inset 0 .5px 0 rgba(255,255,255,.22)'; }
      n.textContent = t; clearTimeout(vmNote._t); vmNote._t = setTimeout(function () { try { n.remove(); } catch (x) {} }, 7000);
    } catch (x) {}
  }
  /* Vimeo said no to our tap: bring the film back with Vimeo's own controls (its TV button is in them), at the same second */
  function vmOwn(why) {
    var f = vmFr(); VC.no = String(why || 'refused'); VC.wait = 0;
    if (!f || f._own) { vmNote('Tap the video, then the TV icon on it.'); return; }
    f._own = 1;
    try {
      var u = String(f.src).replace(/#t=[^#]*$/, '').replace('controls=0', 'controls=1'), t = Math.max(0, Math.floor(VC.t || 0));
      try { if (o && o.classList.contains('pk-vo-dock')) { if (typeof s1On === 'function' && s1On()) s1Up(); else phDock(false); } } catch (x) {}
      f.src = u + (t ? '#t=' + t + 's' : ''); VC.id = '';
      try { if (box) box.classList.add('pk-vm-own'); } catch (x) {}
    } catch (x) {}
    vmNote('Tap the video, then the TV icon on it.');
  }
  addEventListener('message', function (e) {
    var f = vmFr(); if (!f || e.source !== f.contentWindow) return;
    var d = e.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (x) { return; } } if (!d) return;
    try {
      if (d.event === 'timeupdate' && d.data && typeof d.data.seconds === 'number') { VC.t = d.data.seconds; return; }
      if (d.event === 'remoteplaybackavailabilitychange') { vmPost({ method: 'getRemotePlaybackAvailability' }); return; }
      if (d.event === 'remoteplaybackconnecting') { VC.wait = 0; VC.ok = 1; return; }
      if (d.event === 'remoteplaybackconnect') { VC.wait = 0; VC.ok = 1; VC.conn = true; vmNote(''); return; }
      if (d.event === 'remoteplaybackdisconnect') { VC.conn = false; return; }
      if (d.method === 'getRemotePlaybackAvailability') { VC.avail = d.value === true || d.value === 'available'; return; }
      if (d.method === 'getRemotePlaybackState') { VC.conn = d.value === true || d.value === 'connected'; return; }
      if (d.method === 'remotePlaybackPrompt') { VC.wait = 0; VC.ok = 1; return; }   /* Vimeo took the tap: its picker is up */
      if (d.event === 'error' && d.data && d.data.method === 'remotePlaybackPrompt') {
        /* no device in reach is not a refusal: say so and leave the film alone */
        if (/NotFound|NotSupported/i.test(String(d.data.name || ''))) { VC.wait = 0; vmNote('No TV or speaker found on this Wi-Fi.'); return; }
        vmOwn(d.data.name || d.data.message);
      }
    } catch (x) {}
  });
  function devOk() { try { return phCastOk() || !!vmFr(); } catch (x) { return false; } }
  function devName() {
    try { if (fr && fr.tagName === 'VIDEO' && ((fr.remote && fr.remote.state === 'connected') || fr.webkitCurrentPlaybackTargetIsWireless)) return 'a TV or speaker'; } catch (x) {}
    try { if (vmFr() && VC.conn) return 'a TV or speaker'; } catch (x) {}
    return '';
  }
  function devGo() {
    if (phCastOk()) { phCast(); return; }
    if (!vmFr()) return;
    VC.wait = Date.now(); VC.no = '';
    vmPost({ method: 'remotePlaybackPrompt' });   /* inside the tap, as Vimeo asks */
  }
  /* which films can follow while a TV is connected: the same kind of player only (Zale 12:35: a film that cannot cast is passed over) */
  function castKind() { try { if (fr && fr.tagName === 'VIDEO' && devName()) return 'nv'; if (vmFr() && VC.conn) return 'vm'; } catch (x) {} return ''; }
  function castFits(S9, k) { return !!S9 && !S9.sp && (k === 'nv' ? !!S9.nv : !S9.y && !S9.nv && !!S9.vid); }
  window.__pkVC = VC;
  window.__pkDev = { ok: devOk, name: devName, go: devGo };
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('.pk-gbc .gdk .ctl .dv'); if (b) { e.preventDefault(); e.stopPropagation(); devGo(); } }, true);
  setInterval(function () {
    try {
      vmWatch();
      var ok9 = devOk(), nm9 = devName(), own9 = phCastOk(), cb = box && box.querySelector('.pk-cast:not(.dv)'); if (cb) cb.hidden = !own9;
      [].forEach.call(document.querySelectorAll('.pk-gbm .dv,#s1dbar .dv,.pk-gbc .gdk .ctl .dv'), function (b) {
        if (b.hidden !== !ok9) b.hidden = !ok9;
        if (b.classList.contains('on') !== !!nm9) b.classList.toggle('on', !!nm9);
        var lb = nm9 ? 'Playing on ' + nm9 + '. Change' : 'Play on a TV or speaker'; if (b.getAttribute('aria-label') !== lb) { b.setAttribute('aria-label', lb); b.title = nm9 ? 'Playing on ' + nm9 : ''; }
      });
    } catch (x) {}
  }, 1000);
  function phPPsync() {
    if (!o) return;
    __dsT(o, 'ds-mp', !!PH.paused);   /* a paused mini player can be put away: its X shows in the list button's place */
    [].forEach.call(o.querySelectorAll('.pk-vo-shf [data-ctl="pp"], .pk-vo-lnh [data-ctl="pp"]'), function (b) {
      var pz = !!PH.paused;
      if (b._pz === pz) return;
      b._pz = pz;
      b.setAttribute('aria-label', pz ? 'Play' : 'Pause');
      b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (pz ? '<g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g>' : '<g data-pki="pause_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></g>') + '</svg>';
    });
  }
  /* Dec 15 (video rules, Zale OK 20:00): our own Vimeo videos play with Vimeo's controls off, so the video carries our scrubber along its
     bottom edge and a tap on the picture pauses. YouTube keeps its own controls and gets neither. */
  function scrMake() {
    if (scrEl || !box) return;
    scrEl = document.createElement('div');
    scrEl.className = 'pk-vo-scr';
    scrEl.setAttribute('role', 'slider');
    scrEl.setAttribute('aria-label', 'Seek');
    scrEl.tabIndex = 0;
    scrEl.innerHTML = '<i></i>';
    var seek = function (x) {
      var r = scrEl.getBoundingClientRect(), f = Math.max(0, Math.min(1, (x - r.left) / (r.width || 1)));
      scrEl.style.setProperty('--p', String(f));
      return f;
    };
    var go = function (f) {
      if (!fr || fr._k !== 'v' || !scrEl._d) return;
      try { fr.contentWindow.postMessage(JSON.stringify({ method: 'setCurrentTime', value: f * scrEl._d }), '*'); } catch (x) {}
    };
    scrEl.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      scrEl._drag = true;
      try { scrEl.setPointerCapture(e.pointerId); } catch (x) {}
      seek(e.clientX);
    });
    scrEl.addEventListener('pointermove', function (e) { if (scrEl._drag) seek(e.clientX); });
    var up = function (e) {
      if (!scrEl._drag) return;
      scrEl._drag = false;
      go(seek(e.clientX));
    };
    scrEl.addEventListener('pointerup', up);
    scrEl.addEventListener('pointercancel', function () { scrEl._drag = false; });
    scrEl.addEventListener('keydown', function (e) {
      if (!scrEl._d || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      var f = (+scrEl.style.getPropertyValue('--p') || 0) + (e.key === 'ArrowRight' ? 10 : -10) / scrEl._d;
      f = Math.max(0, Math.min(1, f));
      scrEl.style.setProperty('--p', String(f));
      go(f);
    });
    scrEl.addEventListener('click', function (e) { e.stopPropagation(); });
    box.appendChild(scrEl);
    var tap = document.createElement('div');
    tap.className = 'pk-vo-vtap';
    tap.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!fr || fr._k !== 'v' || PH.paused) return;
      phPP(o.querySelector('.pk-vo-shf [data-ctl="pp"]'));
    });
    box.appendChild(tap);
  }
  /* Dec 13 (Zale): pause / play from the now-playing shelf */
  /* Zale Dec 22 00:40 (iPhone: "once I started playing the video nothing I did stopped it"): pause reaches every video frame the player
     holds, not only the one it believes is playing, so a frame left over from the last band or the last page can never keep sounding */
  function pauseEvery() {
    var all = [];
    try { if (o) [].forEach.call(o.querySelectorAll('iframe,video'), function (f) { all.push(f); }); } catch (x) {}
    Object.keys(engs).forEach(function (k) { if (engs[k] && all.indexOf(engs[k]) < 0) all.push(engs[k]); });
    all.forEach(function (f) {
      if (!f || f === fr || !f.isConnected) return;
      if (f.tagName === 'VIDEO') { try { f.pause(); } catch (x) {} return; }
      try { var w = f.contentWindow; w.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*'); w.postMessage(JSON.stringify({ method: 'pause' }), '*'); } catch (x) {}
    });
  }
  function phPP(btn) {
    PH._up = Date.now();   /* the visitor's own tap: the start guard in playNv leaves this pause alone */
    if (!fr) { pauseEvery(); return; }
    PH.paused = !PH.paused;
    PH.ppT = Date.now() + 1200;   /* the host's late reports don't undo a tap */
    /* for three seconds after the visitor's own pause, a video that reports "playing" (a late start, a retry) is paused again */
    PH.uz = PH.paused ? Date.now() + 3000 : 0;
    if (PH.paused) pauseEvery();
    if (fr.tagName === 'VIDEO') {
      try { if (PH.paused) fr.pause(); else { var p4 = fr.play(); if (p4 && p4.catch) p4.catch(function () {}); } } catch (x) {}
    } else try {
      var w = fr.contentWindow;
      if (fr._k === 'y') w.postMessage(JSON.stringify({ event: 'command', func: PH.paused ? 'pauseVideo' : 'playVideo', args: [] }), '*');
      else w.postMessage(JSON.stringify({ method: PH.paused ? 'pause' : 'play' }), '*');
    } catch (x) {}
    if (!PH.paused && covEl && covEl.classList.contains('pz')) covEl.classList.remove('on', 'pz');
    /* the icon changes only through phPPsync, which keeps the button's own state, so a later "playing" or "paused" report from the
       host never swaps the icon under a finger that is pressing it (a swapped node loses the tap's click) */
    phPPsync();
  }
  /* a drag on a handle: mv(dy) says how far the panel follows, end(dy) decides; a tap stays a tap */
  function phDrag(h, mv, end, tgt) {
    var y0 = 0,
      dn = false,
      dy = 0;
    h.addEventListener('pointerdown', function (e) {
      dn = true;
      dy = 0;
      h._dr = false;
      y0 = e.clientY;
      try {
        h.setPointerCapture(e.pointerId);
      } catch (x) {}
    });
    h.addEventListener('pointermove', function (e) {
      if (!dn) return;
      dy = e.clientY - y0;
      if (Math.abs(dy) > 8) h._dr = true;
      var t = tgt || h,
        v = mv(dy);
      t.style.transform = v ? 'translateY(' + v + 'px)' : '';
    });
    var up = function () {
      if (!dn) return;
      dn = false;
      var t0 = tgt || h;
      /* an end() that returns true finishes the motion itself (no snap back first) */
      if (!(h._dr && end(dy, t0) === true)) t0.style.transform = '';
      else return setTimeout(function () { h._dr = false; }, 0);
      if (false) end(dy);
      setTimeout(function () {
        h._dr = false;
      }, 0);
    };
    h.addEventListener('pointerup', up);
    h.addEventListener('pointercancel', up);
  }
  /* Dec 12 12:23 (Zale): an open pull-up shrinks when pulled down anywhere on its body, once the body is scrolled to the top */
  /* Dec 13 20:07 (Zale): it must work from anything on the sheet (text, header, links), not only the handle. The listeners sit on the
     whole sheet; a few pixels of upward jitter at the start no longer cancels the pull (on a phone the first move is often -1 or -2px),
     and the scroller doesn't rubber-band at the top. */
  function phPullDown(sc, sheet, close) {
    var y0 = 0,
      on = false,
      inSc = true,
      dy = 0,
      vy = 0,
      lt = 0,
      ly = 0,
      tgt = sheet;
    sc.style.overscrollBehaviorY = 'contain';
    tgt.addEventListener(
      'touchstart',
      function (e) {
        /* Dec 15 (smoothness pass): a pull that starts on the sheet's header (outside the scroller) always pulls the sheet, even when the
           notes are scrolled down; before, a scrolled sheet ignored a pull on its header, so it felt stuck */
        inSc = sc.contains(e.target) || (e.composedPath && e.composedPath().indexOf(sc) >= 0);
        on = (!inSc || sc.scrollTop <= 0) && !(e.target && e.target.closest && e.target.closest('.pk-vo-hd'));
        y0 = e.touches[0].clientY;
        dy = 0;
        vy = 0;
        ly = y0;
        lt = e.timeStamp;
      },
      { passive: true }
    );
    tgt.addEventListener(
      'touchmove',
      function (e) {
        if (!on) return;
        dy = e.touches[0].clientY - y0;
        var dt = e.timeStamp - lt;
        if (dt > 0) { vy = .7 * vy + .3 * ((e.touches[0].clientY - ly) / dt); lt = e.timeStamp; ly = e.touches[0].clientY; }
        if (dy <= 0 || (inSc && sc.scrollTop > 0)) {
          sheet.style.transform = '';
          if (dy < -8 || (inSc && sc.scrollTop > 0)) on = false;
          return;
        }
        e.preventDefault();
        sheet.classList.add('drag');
        sheet.style.transform = 'translateY(' + dy + 'px)';
      },
      { passive: false }
    );
    var end = function () {
      if (!on) return;
      on = false;
      sheet.classList.remove('drag');
      if (dy > 80 || (vy > .45 && dy > 24)) {
        /* glide on down from the finger, then close (no snap back up first); Dec 17 14:04: the liner notes settle back into the
           now-playing bar (their top edge lands where the bar's top is), a flick down counts too */
        var bar = sheet === PH.ln && PH.shf && !PH.shf.hidden ? PH.shf.getBoundingClientRect().height : 0;
        sheet.style.transition = 'transform .22s cubic-bezier(.2,.7,.3,1)';
        sheet.style.transform = bar ? 'translateY(' + Math.max(0, sheet.getBoundingClientRect().height - bar) + 'px)' : 'translateY(100%)';
        if (bar) PH.shf.classList.add('pk-vo-lift');
        setTimeout(function () {
          if (bar) PH.shf.classList.remove('pk-vo-lift');
          sheet.style.transition = 'none';
          close();
          sheet.style.transform = '';
          requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.style.transition = ''; }); });
        }, 210);
        return;
      }
      sheet.style.transition = 'transform .18s ease-out';
      sheet.style.transform = '';
      setTimeout(function () { sheet.style.transition = ''; }, 200);
    };
    tgt.addEventListener('touchend', end);
    tgt.addEventListener('touchcancel', end);
  }
  /* called for every new video: the caption on the video, the bar, the shelf */
  function phSync(M) {
    if (dcOn()) setTimeout(dcSync, 0);
    try { window.dispatchEvent(new CustomEvent('pk-vo-now', { detail: { q: Q[i], i: i, key: shm ? shm.key : '' } })); } catch (e) {}
    if (!shm || !PH.cb) return;
    PH.M = M;
    var art = !!shm.artist,
      q = Q[i] || {};
    if (q.th) {
      var bg1 = 'url("' + String(q.th).replace(/"/g, '%22') + '")';
      if (box.style.backgroundImage !== bg1) box.style.backgroundImage = bg1;   /* Dec 15: set once per episode, never again (flicker) */
    }
    PH.cap.textContent = '';
    /* Dec 15 (design_studio-247 #3): the gold "Fri 11 am · Cherry Hill" kicker over the name for lineup acts; a still keeps its caption */
    if (q.kick) PH.cap.appendChild(phEl('i', 'k', q.kick));
    PH.cap.appendChild(phEl('b', '', M.a || ''));
    if (M.song) PH.cap.appendChild(phEl('s', '', M.song));
    PH.cap.classList.add('on');
    clearTimeout(PH.capT);
    if (!q.still) PH.capT = setTimeout(function () {
      if (PH.cap) PH.cap.classList.remove('on');
    }, 6000);
    var cb = PH.cb;
    cb.textContent = '';
    /* Dec 14 (design_home-140): a channel list across years (Discoveries from Home) names no year: the year sits on each tile */
    /* Dec 14 (design_farm-161): a guide series (one season, no year of its own, e.g. the Farm's Music guide) shows no season year; each
       episode names its own place and year */
    var y = (shm.chan || !shm.artist) && !shm.y && (shm.seasons || 0) <= 1 ? '' : String(shm.y || M.y || '');
    if (art) {
      if (q.th) {
        var av = phEl('img', 'av');
        av.src = q.th;
        av.alt = '';
        if (q.po) av.style.objectPosition = q.po;
        cb.appendChild(av);
      }
    } else if (shm.icon) {
      var ic = phEl('img');
      ic.src = shm.icon;
      ic.alt = '';
      cb.appendChild(ic);
    }
    var n = Q.length;
    if (shm.place && shm.place.bar) {
      cb.classList.add('lu', 'pl');
      try { shm.place.bar(cb, Q[i]); } catch (e) {}
    } else if (shm.key === 'lu27') {
      /* Dec 13 20:46 (Zale): under the video sits only the lineup's picker bar (the same sentence as the page), with your place in the
         lineup; the name lives on the video (fading title) and on the now-playing shelf */
      cb.classList.add('lu');
      /* Dec 16 (Zale 07:31): on desktop the 2027 lockup heads the right side, like a series' logo and name; hidden on the phone */
      var lg = phEl('img', 'lg'); lg.src = 'tools/lineup_2027_r1/img/87f9c75c69d1.png'; lg.alt = shm.show || 'Pickathon 2027'; cb.appendChild(lg);
      var sq = window.__lu27Sentence ? window.__lu27Sentence() : { lu: 'Music', st: 'every style' };
      var STS = { 'Country & Americana': 'Country', 'Rock, punk & psych': 'Rock', 'Pop & electronic': 'Pop', 'Folk & songwriters': 'Folk', 'Jazz & global': 'Jazz/Global', 'Soul, blues & hip-hop': 'Soul', 'Bluegrass & string band': 'Bluegrass' };
      /* Dec 18 02:32 (Zale: "this is not the new header"): the player's lineup bar is the page's LOCKED Dec 16 bar. Row 1: the bat on a
         cream badge with 2027, the Lineup | Schedule switch (the active one shows icon and word), the filter button on the right. Row 2:
         the current choice and your place (Act N of M) with its gold line. */
      cb.classList.add('nb');
      var bsrc = '';
      try { var lh0 = document.getElementById('lx-host'), rt0 = lh0 && (lh0.shadowRoot || lh0), bi = rt0 && rt0.querySelector('.lub-y img'); if (bi) bsrc = bi.getAttribute('src'); } catch (x) {}
      var r1 = phEl('span', 'r1'), yb = phEl('span', 'yb');
      if (bsrc) { var byi = phEl('img'); byi.src = bsrc; byi.alt = ''; yb.appendChild(byi); }
      yb.appendChild(phEl('b', '', String(shm.y || '2027')));
      r1.appendChild(yb);
      var tg = phEl('span', 'sw' + ((PH.v || 'lu') === 'sch' ? ' r' : ''));
      [['lu', 'Lineup', '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/>'], ['sch', 'Schedule', '<g data-pki="schedule" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><circle cx="12" cy="12" r="8.7"/><path d="M12 7v5.3l3.6 2"/></g>']].forEach(function (x) {
        var b = phEl('i', 'tb' + (x[0] === (PH.v || 'lu') ? ' on' : ''));
        b.setAttribute('data-pk', x[0] === 'lu' ? 'view-lu' : 'sch');
        b.setAttribute('aria-label', x[1]);
        b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' + x[2] + '</svg><span>' + x[1] + '</span>';
        tg.appendChild(b);
      });
      r1.appendChild(tg);
      var fb = phEl('i', 'fb');
      fb.setAttribute('data-pk', 'lu');
      fb.setAttribute('aria-label', 'Filter: ' + sq.lu + ', ' + sq.st);
      fb.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><g data-pki="filter" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 8h8M17 8h3.5M3.5 16H7M12.5 16h8"/><circle cx="14.2" cy="8" r="2.6"/><circle cx="9.8" cy="16" r="2.6"/></g></svg>';
      r1.appendChild(fb);
      cb.appendChild(r1);
      var r2 = phEl('span', 'r2');
      var tx = phEl('i', 'tx', sq.lu + ' \u00b7 ' + (/^(every|all)/i.test(sq.st) ? 'All styles' : STS[sq.st] || sq.st));
      tx.setAttribute('data-pk', 'st');
      r2.appendChild(tx);
      cb.appendChild(r2);
      /* Dec 14 23:42 (design_studio-231): two lines, and on the Lineup view an "Act N of M" strip that follows the list as you scroll */
      cb.classList.add('l2');
      /* Dec 17 00:40 (Zale, LOCKED Dec 16 rule "row 2 never changes between views"): the strip stays in both views. Lineup: Act N of M,
         the gold line fills as the list scrolls. Schedule: the day you are looking at, the gold line is where you are in the weekend. */
      {
        var cs = phEl('span', 'cs'),
          ct = phEl('span', 'ct'),
          cu = document.createElement('u'),
          ci = document.createElement('i');
        ct.innerHTML = '<b>1</b> of ' + Q.length;
        cu.appendChild(ci);
        cs.appendChild(ct);
        cs.appendChild(cu);
        (cb.querySelector('.r2') || cb).appendChild(cs);
        var sc2 = cb.closest('.pk-vo');
        if (sc2) {
          var csUpd = function () {
            var bar = sc2.querySelector('.pk-vo-cb.lu.l2'),
              lst = sc2.querySelector('.pk-vo-up'),
              tb = bar && bar.querySelector('.cs');
            if (!bar || !lst || !tb) return;
            if ((PH.v || 'lu') === 'sch') {
              var gg = sc2.querySelector('.pk-vo-lug .pkpl-sgg'), dl = sc2.querySelector('.pk-vo-lug .pkpl-sgd');
              tb.querySelector('.ct').textContent = dl && dl.textContent ? dl.textContent : 'The weekend';
              tb.querySelector('i').style.width = gg && gg.scrollWidth > gg.clientWidth ? Math.round(Math.min(1, gg.scrollLeft / (gg.scrollWidth - gg.clientWidth)) * 100) + '%' : '0%';
              return;
            }
            var ts = lst.children,
              top = bar.getBoundingClientRect().bottom + 4,
              bot = sc2.getBoundingClientRect().bottom,
              first = -1,
              seen = 0;
            for (var j = 0; j < ts.length; j++) {
              var r = ts[j].getBoundingClientRect();
              if (first < 0 && r.bottom > top) first = j;
              if (r.top < bot) seen = j + 1;
            }
            var M2 = ts.length || 1;
            tb.querySelector('.ct').innerHTML = '<b>' + Math.max(1, first + 1) + '</b> of ' + M2;
            tb.querySelector('i').style.width = Math.min(100, Math.round((seen / M2) * 100)) + '%';
          };
          if (!sc2._pkCs) {
            sc2._pkCs = csUpd;
            /* capture: the list (desktop left column) and the schedule grid scroll inside the player, and scroll does not bubble */
            sc2.addEventListener('scroll', function () { if (sc2._pkRaf) return; sc2._pkRaf = requestAnimationFrame(function () { sc2._pkRaf = 0; sc2._pkCs(); }); }, { passive: true, capture: true });
          }
          sc2._pkCs = csUpd;
          setTimeout(csUpd, 60);
          setTimeout(csUpd, 600);
        }
      }
      cb.setAttribute('aria-label', 'Explore ' + sq.lu + ' in ' + sq.st + ', ' + (i + 1) + ' of ' + Q.length + '. Change what plays');
    } else {
      /* Dec 13 22:30-22:35 (Zale): every player gets the lineup's one quiet line under the video. A series reads SERIES · YEAR, and the
         year opens the season list; an artist reads NAME AT PICKATHON with nothing to pick (each tile carries its year). The thin gold line
         is your place in the season or the artist's run. */
      cb.classList.add('lu', 'sr');
      var p1 = phEl('span', 'q');
      if (art) {
        p1.appendChild(phEl('i', 'nm', (shm.show || M.a || '') + ' at Pickathon'));
      } else {
        /* Dec 14 07:52 (Zale): the series by its own name, like the Farm (On The Farm, Slab, Pumphouse), bigger; the season pill is the call to action */
        /* Dec 16 (design_studio, Zale's approved Dec 15 02:03 mock; -338 #1): the series name in display type on up to two lines, never cut */
        var nmT = String(shm.show || '').replace(/\s+(Sessions|Series|Stage)$/i, ''),
          nmI = phEl('i', 'nm');
        nmI.textContent = nmT;
        /* 30px when it fits beside the season control, else 24px, else two lines at 22px */
        nmI.style.setProperty('--nmfs', nmT.length <= 9 ? '30px' : nmT.length <= 13 ? '24px' : '22px');
        p1.appendChild(nmI);
        /* Dec 16 (Zale): "5 episodes" sits under the series name; the year is already the season control on the right, so it is not repeated */
        var sbE = phEl('span', 'sub');
        /* Dec 18 (Zale Dec 17 21:46, desktop card: "4 episodes" read as "from this year"): the desktop card names the season it shows */
        if (y) sbE.appendChild(phEl('span', 'sy', 'Season ' + y + ' \u00b7 '));
        /* Dec 18 12:16 (Zale: "DISCOVERIES / 14 episodes" felt unfinished; "how many are in this playlist", "which one is this"): the line
           under the name says where you are, Episode 3 of 14, in gold, and follows the list as it plays */
        if (n > 1) { var ep0 = phEl('b', 'epn'); ep0.textContent = 'Episode ' + (i + 1) + ' of ' + n; sbE.appendChild(ep0); }
        else sbE.appendChild(document.createTextNode('1 episode'));
        /* Dec 18 (Zale 03:21): partners (KEXP, Live and Breathing, Natural Beardy) are credited in the season line, never on a video tile */
        p1.appendChild(sbE);
        /* Dec 13 23:50 (Zale: "an obvious call to action to change the season", the tiny arrow wasn't it): with more than one season the
           year moves into a pill at the right, YEAR · N SEASONS, in the Lineup switch's look; one season keeps the year in the line */
        if (y && (shm.seasons || 0) <= 1) {
          p1.appendChild(document.createTextNode(' \u00b7 '));
          p1.appendChild(phEl('i', 'yr', y));
        }
      }
      cb.appendChild(p1);
      if (!art && y && (shm.seasons || 0) > 1) {
        /* Dec 16 (-338 #3): the season control is quiet, a small "Season" over the gold year with a thin underline and caret,
           behind a hairline divider; no count, no pill (sitewide .ds-sbar-season look) */
        var sp = phEl('span', 'sp');
        sp.appendChild(phEl('em', '', 'Season'));
        sp.appendChild(phEl('b', '', y));
        cb.appendChild(sp);
      }
      /* Dec 14 08:08 (Zale): the gold line under the bar only showed which episode of the list was playing and read as a stuck
         progress bar; it is gone (here and on the Lineup) */
      cb.setAttribute('aria-label', art ? (shm.show || '') + ' at Pickathon, ' + (i + 1) + ' of ' + n : (shm.show || '') + ', ' + y + ', ' + (i + 1) + ' of ' + n + '. Show all seasons');
    }
    if (PH.ss.classList.contains('open')) phSeasons();
    var uw = upEl && upEl.parentNode;
    try { phDcSea(uw); } catch (x) {}
    /* Dec 14 (design_farm-159/-161, Zale chose "series + list"): a guide episode shows off a place. Its place block (q.pl: name, year,
       line, icon, bg) sits under the video, above the episodes; the artist's liner notes stay one pull up in the shelf */
    if (uw) {
      var pb0 = uw.querySelector('.pk-vo-plb'),
        pl = (Q[i] || {}).pl;
      if (pb0 && (!pl || pb0._q !== Q[i])) pb0.remove();
      if (pl && (!pb0 || pb0._q !== Q[i])) {
        var pb = phEl('div', 'pk-vo-plb');
        pb._q = Q[i];
        if (pl.bg) pb.style.backgroundImage = 'linear-gradient(90deg,rgba(21,17,15,.92),rgba(21,17,15,.72)),url("' + pl.bg + '")';
        if (pl.icon) {
          var pic = phEl('img');
          pic.alt = '';
          pic.src = pl.icon;
          pb.appendChild(pic);
        }
        var pt = phEl('span', 't');
        pt.appendChild(phEl('b', '', [pl.name, pl.year].filter(Boolean).join(' \u00b7 ')));
        if (pl.line) pt.appendChild(phEl('em', '', pl.line));
        pb.appendChild(pt);
        uw.insertBefore(pb, uw.firstChild);
      }
    }
    if (uw && !uw.querySelector('.pk-vo-eh') && !shm.place) {
      var eh = phEl('div', 'pk-vo-eh');
      /* Dec 16 (Zale): a series drops the "Season 2024 · 5 episodes" heading and the blurb (the count moved under the name; the blurb lives
         in the season list); only the partner credit stays */
      if (art || shm.place) eh.appendChild(phEl('span', '', (art && shm.run ? shm.run : y ? (art ? 'Pickathon ' : 'Season ') + y : shm.show || '') + ' \u00b7 ' + n + (art || !y ? (n === 1 ? ' video' : ' videos') : n === 1 ? ' episode' : ' episodes')));
      if (shm.cr) eh.appendChild(phEl('span', 'cr', shm.cr));   /* Dec 12: partner credit (copy_review-24), Watch passes it in the season context */
      if (shm.h && art) eh.appendChild(phEl('p', '', shm.h));
      if (eh.firstChild) uw.insertBefore(eh, uw.firstChild);
    }
    /* the liner-notes shelf follows the act on screen */
    var k = phAct(M.a, M.y);
    if (k === 'wait') {
      setTimeout(function () {
        if (PH.M === M) phSync(M);
      }, 700);
      k = '';
    }
    if (k !== PH.k) {
      var lnWas = PH.ln.classList.contains('open');
      PH.k = k;
      phLiner(false, 1);
      PH.ln.textContent = '';
      PH.lnH = null;
      /* Dec 16 (Zale 17:44-18:04, one player): the notes open only from the playing tile's Liner notes; if they are open when the
         act changes, they stay open on the new act */
      if (k && lnWas) setTimeout(function () { if (PH.k === k) phLiner(true); }, 0);
      try { if (upEl) epMark(); } catch (e) {}
      if (art && PH.tm[k] && phOn()) epList();   /* set times known from an earlier visit to these liner notes */
    }
    PH.shf.hidden = !k;
    if (k) {
      /* keep the same picture element when the picture is the same (no blink in the shelf header on every episode) */
      var im0 = PH.shf.querySelector(':scope > img'), src1 = PH.shfImg && PH.shfImg[k] ? PH.shfImg[k] : q.th || '';
      PH.shf.textContent = '';
      var im = im0 && im0.getAttribute('src') === src1 ? im0 : phEl('img');
      if (im !== im0) im.src = src1;
      im.alt = '';
      if (q.po && !(PH.shfImg && PH.shfImg[k])) im.style.objectPosition = q.po;
      PH.shf.appendChild(im);
      var st = phEl('span', 't');
      var lu = true;   /* Dec 13 22:35 (Zale): every player's shelf is the now-playing bar */
      PH.shf.classList.toggle('lu', lu);
      if (lu) {
        /* Dec 13 20:42-20:46 (Zale): on the lineup the shelf is the now-playing bar: who's on, who's next, previous / pause / next;
           pull it up (or tap the name) for the liner notes */
        var kk = phEl('span', 'k');
        kk.appendChild((function () { var e0 = phEl('em', '', 'Now'); e0.insertAdjacentHTML('afterbegin', '<i class="pk-eq" aria-hidden="true"><i></i><i></i><i></i></i>'); return e0; })());
        kk.appendChild(phEl('span', 'pk-vo-lnw', 'Liner notes'));
        st.appendChild(kk);
        st.appendChild(phEl('b', '', M.a || ''));
        var nx = Q.length > 1 ? Q[(i + 1) % Q.length] || {} : null;
        if (nx && nx.a) st.appendChild(phEl('small', 'pk-vo-nxp', 'Next \u00b7 ' + nx.a));
        try { var lnx2 = PH.ln && PH.ln.querySelector('.pk-vo-lnh .pk-vo-nxp'); if (lnx2) lnx2.textContent = nx && nx.a ? 'Next \u00b7 ' + nx.a : ''; } catch (x) {}
        /* desktop now-playing line (design_studio-314): place · year · Next: the next video's name */
        var dl = [q.vn, q.y].filter(Boolean).join(' \u00b7 '), nn = nx ? (nx.a && nx.a !== M.a ? nx.a : nx.s || nx.a || '') : '';
        if (dl || nn) st.appendChild(phEl('small', 'pk-vo-nxd', dl + (dl && nn ? ' \u00b7 ' : '') + (nn ? 'Next: ' + nn : '')));
        PH.shf.appendChild(st);
        var ctl = phEl('span', 'ctl');
        [['prev', 'Previous', '<g data-pki="previous" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g>'], ['pp', 'Pause', '<g data-pki="pause" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5v14M15.5 5v14" stroke-width="4" stroke-linecap="butt"/></g>'], ['next', 'Next', '<g data-pki="next" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g>']].forEach(function (c) {
          var b = phEl('span', 'c ' + c[0]);
          b.setAttribute('data-ctl', c[0]);
          b.setAttribute('role', 'button');
          b.setAttribute('aria-label', c[1]);
          b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + c[2] + '</svg>';
          ctl.appendChild(b);
        });
        PH.shf.appendChild(ctl);
        PH.paused = !!(o && o.classList.contains('pk-vo-cue'));   /* a cued opening is waiting for Play */
        if (PH.shf && !(PH.ln && (PH.ln.classList.contains('open') || PH.ln.classList.contains('drag')))) PH.shf.classList.remove('pk-vo-lift');
      } else {
      st.appendChild(phEl('span', '', 'Liner notes'));
      st.appendChild(phEl('b', '', M.a || ''));
      PH.shf.appendChild(st);
      }
      PH.shf.appendChild(phEl('i', 'pk-vo-nostp'));   /* Dec 13 (Zale): no color band on a drawer; the year's colors live on the year cards */
      PH.shf.setAttribute('aria-label', 'Liner notes: ' + (M.a || ''));
      requestAnimationFrame(phFitAll);
      phLnLoad(k);
    }
  }
  /* the series view: series lockup and line, one picture card per season, then "Also playing this" */
  /* Dec 18 23:27-23:30 (Zale): on the desktop card the season choice sits right above the episodes: "Season 2024 ▾" with the season's
     headline and episode count beside it; the button opens a menu of every season (year, headline, episodes). */
  /* Zale 08:40 (Dec 21): the season picker is posters, the same as the Watch front page's season cards: 4:5, a photo from that season,
     the series mark and name, then the season's own name big (or "Season 2019" big) with "Season 2019" in gold under it, and the count */
  /* Zale Dec 21 17:52: the episode or season you are on gets a thin cream outline; gold stays for Now playing and the bars */
  function seaDress(items) {
    var show = (shm && shm.show) || '';
    var sic = (shm && shm.icon) || '';
    var paint = function (D) {
      var S = ((D && D.sh) || []).filter(function (x) { return x.t === show; })[0] || { sea: {} };
      var si = (D && D.sh || []).indexOf(S), TH = {};
      ((D && D.e) || []).forEach(function (e) { if (e[3] === si && e[5] && !TH[e[2]]) TH[e[2]] = [e[5], e[6] || '']; });
      var src = function (f) { return f.slice(0, 2) === 'y:' ? 'https://i.ytimg.com/vi/' + f.slice(2) + '/maxres2.jpg' : f.indexOf('/') >= 0 ? f : 'tools/lineup_2027_r1/img/' + f; };
      items.forEach(function (it) {
        var se = (S.sea || {})[it.y] || {}, b = se.build || {};
        var c = se.p ? [src(se.p[0]), se.p[1] || '50% 40%'] : se.cover ? [src(se.cover[0]), se.cover[1] || '50% 40%'] : b.photo ? [src(b.photo[0]), b.photo[1] || '50% 40%'] : TH[it.y] ? [src(TH[it.y][0]), TH[it.y][1] || '50% 40%'] : null;
        var el = it.el; el.innerHTML = ''; el.classList.add('sp');
        var ph = phEl('span', 'ph'); if (c) { var im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.style.objectPosition = c[1];
          /* a film still YouTube never made at full size comes back as its gray 120px placeholder: step down to the sizes it does make */
          var alt = /i\.ytimg\.com\/vi\/([^/]+)\//.exec(c[0]), tries = alt ? ['hq720.jpg', 'sddefault.jpg', 'hqdefault.jpg'] : [];
          im.onload = function () { if (im.naturalWidth <= 120 && tries.length) im.src = 'https://i.ytimg.com/vi/' + alt[1] + '/' + tries.shift(); };
          im.onerror = function () { if (tries.length) im.src = 'https://i.ytimg.com/vi/' + alt[1] + '/' + tries.shift(); };
          im.src = c[0]; ph.appendChild(im); }
        el.appendChild(ph);
        if (it.cur) el.appendChild(phEl('span', 'np', 'Now playing'));
        var ov = phEl('span', 'ov'), k = phEl('i');
        if (sic) { var mk = document.createElement('img'); mk.className = 'si'; mk.alt = ''; mk.src = sic; k.appendChild(mk); }
        k.appendChild(document.createTextNode(show)); ov.appendChild(k);
        var nm = b.concept_name || se.n || '';
        ov.appendChild(phEl('b', '', nm || 'Season ' + it.y));
        if (nm) ov.appendChild(phEl('em', '', 'Season ' + it.y));
        if (it.n) ov.appendChild(phEl('small', '', it.n + (it.n === 1 ? ' episode' : ' episodes')));
        el.appendChild(ov);
        el.setAttribute('aria-label', show + ', ' + (nm ? nm + ', ' : '') + 'Season ' + it.y + (it.cur ? ', now playing' : ''));
      });
    };
    try { wep().then(paint, function () { paint(null); }); } catch (x) { paint(null); }
    if (!document.getElementById('ds-sea-poster')) {
      var st = document.createElement('style'); st.id = 'ds-sea-poster';
      var T = ':is(.pk-dcsm,#ds-gsea .gr)>button.sp:not(#pkz#pkz)';
      st.textContent = T + '{position:relative!important;display:block!important;aspect-ratio:4/5!important;min-height:0!important;padding:0!important;border:0!important;border-radius:16px!important;overflow:hidden!important;background:#2a2527!important;box-shadow:none!important;text-align:left!important;color:#F2EDE3!important}' +
        T + ' .ph{position:absolute;inset:0}' + T + ' .ph img{width:100%;height:100%;object-fit:cover;display:block}' +
        T + '::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(transparent 30%,rgba(12,10,11,.55) 55%,rgba(12,10,11,.96))}' +
        T + '::before{content:"";position:absolute;inset:0;z-index:3;border-radius:16px;pointer-events:none}' + T + '.on::before{box-shadow:inset 0 0 0 2px #F2EDE3}' +
        T + ' .ov{position:absolute;left:12px;right:12px;bottom:12px;z-index:2;display:flex;flex-direction:column;gap:5px}' +
        T + ' .ov i{display:flex;align-items:center;gap:6px;font:800 11px/1 "Bricolage Grotesque",system-ui,sans-serif!important;font-style:normal!important;letter-spacing:.14em;text-transform:uppercase;color:#F2CF62!important}' +
        T + ' .ov i .si{width:20px;height:20px;border-radius:5px;background:#1E1A1C;padding:2px;box-sizing:border-box}' +
        T + ' .ov b{font:400 22px/1.02 "Pickathon 2014",sans-serif!important;text-transform:uppercase;color:#F2EDE3!important;margin:0!important}' +
        T + ' .ov em{font:800 12px/1 "Bricolage Grotesque",system-ui,sans-serif!important;font-style:normal!important;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62!important}' +
        T + ' .ov small{font:600 14px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;color:#D9D2C6!important;margin:0!important}' +
        T + ' .np{position:absolute;left:10px;top:10px;z-index:2;font:800 11px/1 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#F2CF62;background:rgba(20,17,18,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:inset 0 0 0 1px rgba(242,207,98,.55);padding:6px 9px;border-radius:999px}' +
        '.pk-dcsm:not(#pkz#pkz){grid-template-columns:repeat(4,minmax(0,1fr))!important;width:min(760px,92vw)!important;max-height:min(560px,70vh)!important}';
      document.head.appendChild(st);
    }
  }
  function phDcSea(uw) {
    var old = uw && uw.querySelector('.pk-dcsr');
    if (!uw || !dcOn() || !shm || shm.artist || shm.place || !curYr || !curYr.ys || curYr.ys.length < 2) { if (old) old.remove(); return; }
    var y = String(shm.y || '');
    if (old && old._k === shm.show + '|' + y + '|' + Q.length) return;
    if (old) old.remove();
    var r = phEl('div', 'pk-dcsr');
    r._k = shm.show + '|' + y + '|' + Q.length;
    var b = phEl('button', 'pk-dcsb');
    b.type = 'button';
    b.setAttribute('aria-haspopup', 'true');
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = 'Season ' + y + ' <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="down" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 9l7 7 7-7"/></g></svg>';
    b.onclick = function (e) { e.stopPropagation(); phDcMenu(); };
    r.appendChild(b);
    r.appendChild(phEl('span', 'h', Q.length + (Q.length === 1 ? ' episode' : ' episodes') + (shm.h ? ' \u00b7 ' + shm.h : '')));
    uw.insertBefore(r, uw.firstChild);
    /* Dec 19 (Zale 10:48): a Watch series leads, Netflix-like, with the series itself: its line and Read more (opens the series page),
       then the season picker, then the episodes */
    var oldL = uw.querySelector('.pk-dcsl'); if (oldL) oldL.remove();
    if (/^ser:/.test(shm.key || '') && shm.line) {
      var sl = phEl('p', 'pk-dcsl');
      sl.appendChild(document.createTextNode(String(shm.line).trim() + ' '));
      var rm = phEl('button', 'rm', 'Read more');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Read more about ' + shm.show);
      rm.onclick = function (e) { e.stopPropagation(); var t0 = shm.show; try { close(); } catch (x) {} setTimeout(function () { if (!(window.__sxOpenShow && window.__sxOpenShow(t0, y))) location.hash = '/watch'; }, 420); };
      sl.appendChild(rm);
      uw.insertBefore(sl, r);
      if (!document.getElementById('pk-dcsl-css')) { var st = document.createElement('style'); st.id = 'pk-dcsl-css';
        st.textContent = '.pk-vo .pk-dcsl{margin:0 0 16px;max-width:760px;font:400 16px/1.5 "Bricolage Grotesque",system-ui,sans-serif;color:#CFC7B8}' +
          '.pk-vo .pk-dcsl .rm{margin-left:4px;padding:0;border:0;background:none;color:#F2CF62;font:700 16px/1.5 "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:3px}';
        document.head.appendChild(st); }
    }
    phDcCss();
  }
  function phDcMenu(force) {
    var uw = upEl && upEl.parentNode, r = uw && uw.querySelector('.pk-dcsr');
    if (!r) return false;
    var m = r.querySelector('.pk-dcsm'), b = r.querySelector('.pk-dcsb');
    if (m) { m.remove(); b.setAttribute('aria-expanded', 'false'); if (!force) return true; }
    if (force) { try { r.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} }
    m = phEl('div', 'pk-dcsm');
    m.setAttribute('role', 'menu');
    curYr.ys.map(String).slice().sort(function (a, c) { return +c - +a; }).forEach(function (y) {
      var pk = null;
      try { pk = curYr.peek ? curYr.peek(y) : null; } catch (x) {}
      var cur = y === String(shm.y), it = phEl('button', 'it' + (cur ? ' on' : ''));
      it.type = 'button';
      it.setAttribute('role', 'menuitem');
      it.appendChild(phEl('b', '', y));
      var n = cur ? Q.length : pk && pk.n;
      var hl = (cur ? shm.h : pk && pk.h) || '';
      it.appendChild(phEl('small', '', [n ? n + (n === 1 ? ' episode' : ' episodes') : '', hl].filter(Boolean).join(' \u00b7 ')));
      (m._it || (m._it = [])).push({ el: it, y: y, cur: cur, n: n });
      it.onclick = function (e) {
        e.stopPropagation();
        m.remove();
        if (cur) return;
        var rr = null;
        try { rr = curYr.pick(y); } catch (x) {}
        if (rr && rr.list && rr.list.length) { sessMuted = false; show(rr.list, rr.label, true, rr.yr, rr.ctx); }
      };
      m.appendChild(it);
    });
    r.appendChild(m);
    seaDress(m._it || []);
    b.setAttribute('aria-expanded', 'true');
    setTimeout(function () {
      document.addEventListener('click', function cl(ev) { if (!m.contains(ev.target)) { m.remove(); b.setAttribute('aria-expanded', 'false'); } document.removeEventListener('click', cl, true); }, true);
    }, 0);
    return true;
  }
  function phDcCss() {
    if (document.getElementById('pk-dcs-css')) return;
    var st = document.createElement('style');
    st.id = 'pk-dcs-css';
    var P = '.pk-vo.pk-vo-dc:not(#pkz#pkz)';
    st.textContent = [
      P + ' .pk-dcsr{position:relative;display:flex;align-items:center;gap:18px;margin:6px 0 18px;flex-wrap:wrap}',
      P + ' .pk-dcsb{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:22px;border:1.5px solid rgba(242,237,227,.4);background:rgba(20,17,18,.4);color:#F2EDE3;font:700 16px/1 "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer;white-space:nowrap}',
      P + ' .pk-dcsb svg{color:#F2CF62}',
      P + ' .pk-dcsr>.h{font:600 15px/1.35 "Bricolage Grotesque",system-ui,sans-serif;color:#CFC7B8;flex:1;min-width:240px}',
      /* Zale 01:21 + R034: the season choice is a glass pop-up of tiles (shaped like the day chips), not a list */
      P + ' .pk-dcsm{position:absolute;left:0;top:54px;z-index:20;width:min(680px,92vw);max-height:460px;overflow:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:14px;border-radius:24px;background:rgba(36,31,33,.66);-webkit-backdrop-filter:blur(26px) saturate(1.5);backdrop-filter:blur(26px) saturate(1.5);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),inset 0 1px 0 rgba(255,255,255,.28),0 30px 80px rgba(0,0,0,.55)}',
      P + ' .pk-dcsm .it:not(#pkz){border:0!important;margin:0!important;display:flex;flex-direction:column;justify-content:flex-start;min-height:104px;padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1.5px rgba(242,237,227,.18)}',
      P + ' .pk-dcsm .it.on:not(#pkz){background:rgba(242,237,227,.08);box-shadow:inset 0 0 0 2px #F2EDE3}',
      P + ' .pk-dcsm .it b:not(#pkz){font:400 26px/1 "Pickathon 2014",sans-serif!important;letter-spacing:.01em}',
      P + ' .pk-dcsm .it small:not(#pkz){display:block;margin-top:6px;font-size:14px!important;line-height:1.4!important}', P + ' .pk-dcsm{align-items:start}', P + ' .pk-dcsr>.h:not(#pkz){min-width:0!important;max-width:100%;white-space:normal!important;overflow-wrap:anywhere}',
      P + ' .pk-dcsm .it{display:block;width:100%;text-align:left;padding:11px 20px;background:none;border:0;color:#F2EDE3;cursor:pointer}',
      P + ' .pk-dcsm .it:hover{background:rgba(242,237,227,.06)}',
      P + ' .pk-dcsm .it b{display:block;font:700 16px/1.2 "Bricolage Grotesque",system-ui,sans-serif}',
      P + ' .pk-dcsm .it.on b{color:#F2CF62}',
      '.pk-vo:not(#pkz#pkz#pkz#pkz#pkz) .pk-dc-nxe{display:none!important}','.pk-vo:not(#pkz#pkz#pkz#pkz#pkz) .pk-cast[hidden]{display:none!important}','.pk-vo:not(#pkz#pkz#pkz#pkz#pkz) .pk-dc-x:not(.pk-dc-bk){display:none!important}','.pk-vo:not(#pkz#pkz#pkz#pkz#pkz) .pk-dc-bk{display:grid!important;left:16px!important;right:auto!important}',   /* Zale Dec 21 01:45: a Back arrow on every pop-up instead of an X: it steps back one card, and from the first card back to the page */
      '.pk-vo.pk-vo-cue:not(#pkz#pkz) .pk-vo-spn{display:none!important}',
      /* label standard: the song on an episode tile is in curly quotes, as on the phone */
      P + ' .pk-dc-eps .ov s:not(:empty)::before{content:"\\201C"}', P + ' .pk-dc-eps .ov s:not(:empty)::after{content:"\\201D"}',
      /* review A11/A12 (one tile per card): Keep exploring tiles carry their words on the photo, like the episodes */
      P + ' .pk-dc-ke .kt{position:relative!important}', P + ' .pk-dc-ke .kt .ph{position:relative!important;display:block!important;overflow:hidden}',
      P + ' .pk-dc-ke .kt .ph::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 34%,rgba(12,10,11,.55) 58%,rgba(12,10,11,.95));pointer-events:none}',
      P + ' .pk-dc-ke .kt .ut{position:absolute!important;left:12px;right:12px;bottom:12px;z-index:2;margin:0!important}',
      '.pk-vo.pk-vo-dc:not(#pkz#pkz) .pk-vo-cv{cursor:pointer}',
      '.pk-vo:not(#pkz#pkz) .k.pk-lk{display:flex!important;align-items:center;gap:10px;text-transform:none!important;letter-spacing:0!important;margin-bottom:8px}',
      '.pk-vo:not(#pkz#pkz) .k.pk-lk .si{width:26px;height:26px;object-fit:contain;background:#15110F;border-radius:7px;padding:4px;box-sizing:content-box}',
      '.pk-vo:not(#pkz#pkz) .k.pk-lk .sn{font:400 19px/1 "Pickathon 2014",sans-serif;color:#F2EDE3;letter-spacing:.01em}',
      '.pk-vo:not(#pkz#pkz) .k.pk-lk .se{font:800 13px/1 "Bricolage Grotesque",system-ui,sans-serif;font-style:normal;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62}',
      P + ' .pk-dcsm .it small{display:block;margin-top:3px;font:500 13px/1.35 "Bricolage Grotesque",system-ui,sans-serif;color:#A89F92}'
    ].join('');
    document.head.appendChild(st);
  }
  function phSeasons() {
    var ss = PH.ss,
      art = !!shm.artist,
      M = PH.M || {},
      sc0 = ss.querySelector('.pk-vo-sb'),
      keep = sc0 ? sc0.scrollTop : 0;
    ss.textContent = '';
    /* Dec 12 12:23 (Zale): the season list is a choice, not a pull-up; it sits on the player's black and closes with an X */
    var hd = phEl('button', 'pk-vo-ssx');
    hd.type = 'button';
    hd.setAttribute('aria-label', 'Back');
    /* Dec 17 13:29-13:49 (Zale, sitewide): no X on cards; back goes one step (here: the season list back to the player) */
    hd.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>';
    hd.onclick = function () {
      phSheet(false);
    };
    ss.appendChild(hd);
    var sb = phEl('div', 'pk-vo-sb');
    var h = phEl('div', 'pk-vo-ssh');
    var q0 = Q[i] || {};
    if (art && q0.th) {
      var av = phEl('img', 'av');
      av.src = (PH.shfImg && PH.shfImg[PH.k]) || q0.th;
      av.alt = '';
      h.appendChild(av);
    } else if (shm.icon) {
      var ic = phEl('img');
      ic.src = shm.icon;
      ic.alt = '';
      h.appendChild(ic);
    }
    var tt = phEl('div', 't');
    tt.appendChild(phEl('span', '', art ? 'Pick a summer' : 'Pick a season'));
    tt.appendChild(phEl('b', '', shm.show || ''));
    h.appendChild(tt);
    var ys = (curYr && curYr.ys && curYr.ys.length ? curYr.ys : [String(shm.y || '')]).map(String);
    h.appendChild(phEl('em', '', ys.length + (art ? (ys.length === 1 ? ' summer' : ' summers') : ys.length === 1 ? ' season' : ' seasons')));
    sb.appendChild(h);
    if (shm.line) sb.appendChild(phEl('p', 'pk-vo-ssl', shm.line));
    var sg = phEl('div', 'pk-vo-sg');
    ys.forEach(function (y) {
      var cur = String(y) === String(shm.y),
        pk = null;
      try {
        pk = curYr && curYr.peek ? curYr.peek(y) : null;
      } catch (e) {}
      if (!pk && cur) pk = { n: Q.length, h: shm.h || '', th: (Q[0] || {}).th || '', po: (Q[0] || {}).po || '' };
      pk = pk || { n: 0, h: '', th: '', po: '' };
      var c = phEl('button', 'pk-vo-sc' + (cur ? ' cur' : ''));
      c.type = 'button';
      if (cur) c.setAttribute('aria-current', 'true');
      c.setAttribute('aria-label', (art ? 'Pickathon ' : 'Season ') + y + (pk.n ? ', ' + pk.n + (art ? ' videos' : ' episodes') : '') + (cur ? ', watching' : ''));
      if (pk.th) {
        var bg = phEl('img', 'bg');
        bg.src = pk.th;
        bg.alt = '';
        bg.loading = 'lazy';
        if (pk.po) bg.style.objectPosition = pk.po;
        c.appendChild(bg);
      }
      if (+y >= 2006 && y !== '2021') {
        var bd = phEl('img', 'bd');
        bd.src = 'i/y' + String(y).slice(-2) + '-circle.webp';
        bd.alt = '';
        bd.onerror = function () {
          bd.remove();
        };
        c.appendChild(bd);
      }
      c.appendChild(phEl('span', 'sk', art ? 'Pickathon' : 'Season'));
      c.appendChild(phEl('b', 'y', y));
      if (cur) c.appendChild(phEl('span', 'ct w', 'Watching \u00b7 ' + (art ? '' : 'Episode ') + (i + 1) + ' of ' + Q.length));
      else c.appendChild(phEl('span', 'ct n2', pk.n ? pk.n + (art ? (pk.n === 1 ? ' video' : ' videos') : pk.n === 1 ? ' episode' : ' episodes') : ''));
      c.appendChild(phStripe(y));
      c.onclick = function () {
        if (cur) {
          phSheet(false);
          return;
        }
        var r = null;
        try {
          r = curYr.pick(y);
        } catch (e) {}
        if (r && r.list && r.list.length) {
          sessMuted = false;
          show(r.list, r.label, true, r.yr, r.ctx);
        }
      };
      sg.appendChild(c);
    });
    sb.appendChild(sg);
    /* Also playing this: the act's own videos from a series season; the series season from an artist's player */
    var al = phAlso(M);
    if (al) {
      sb.appendChild(phEl('p', 'pk-vo-ak', 'Also playing this'));
      var g2 = phEl('div', 'pk-vo-sg'),
        c2 = phEl('button', 'pk-vo-sc');
      c2.type = 'button';
      c2.setAttribute('aria-label', al.t);
      if (al.th || q0.th) {
        var b2 = phEl('img', 'bg');
        b2.src = al.th || q0.th;
        b2.alt = '';
        if (!al.th && q0.po) b2.style.objectPosition = q0.po;
        c2.appendChild(b2);
      }
      if (al.ic) {
        var i2 = phEl('img', 'si');
        i2.src = al.ic;
        i2.alt = '';
        c2.appendChild(i2);
      }
      c2.appendChild(phEl('b', 'y sm', al.t));
      c2.appendChild(phStripe(M.y));
      c2.onclick = function () {
        phSheet(false);
        sessMuted = false;
        al.go();
      };
      g2.appendChild(c2);
      sb.appendChild(g2);
    }
    ss.appendChild(sb);
    if (keep) sb.scrollTop = keep;
  }
  function phAlso(M) {
    if (!M || !M.a) return null;
    if (shm.artist) {
      var r = null;
      try {
        r = typeof shm.link === 'function' ? shm.link(Object.assign({ u: (Q[i] || {}).u }, M)) : null;
      } catch (e) {}
      if (r && typeof r.go === 'function') return { t: M.vn ? M.vn + ' ' + M.y : r.t, ic: (Q[i] || {}).si || '', go: function () { r.go(M0()); } };
      var F = PH.from;   /* the series season this artist's videos were opened from */
      if (F && F.ctx && F.a === M.a) return { t: F.t, ic: F.ic, th: F.th, go: function () { PH.from = null; show(F.list, F.label, true, F.yr, F.ctx, F.i); } };
      return null;
    }
    var k = PH.k;
    if (!k || !window.__pkArtistPlay) return null;
    var sl = phSlug(k),
      u = (Q[i] || {}).u || '';
    return { t: M.a + ' at Pickathon', ic: '', go: function () { phFrom(); window.__pkArtistPlay(sl, M.y, u, M.vn || ''); } };
  }
  function phFrom() {
    if (!shm || shm.artist) return;
    var M = PH.M || {};
    PH.from = { a: M.a, t: (shm.show || '') + ' ' + (shm.y || ''), ic: shm.icon || '', th: (Q[i] || {}).th || '', list: Q.slice(), label: curLab, yr: curYr, ctx: shm, i: i };
  }
  function phSheet(op) {
    if (!PH.ss) return;
    if (op) {
      phLiner(false);
      phVH();
      phSeasons();
    }
    PH.ss.classList.toggle('open', !!op);
    if (op)
      setTimeout(function () {
        try {
          var c = PH.ss.querySelector('.pk-vo-ssx');
          if (c) c.focus({ preventScroll: true });
        } catch (e) {}
      }, 60);
    else if (PH.cb && o && o.contains(document.activeElement) && PH.ss.contains(document.activeElement)) PH.cb.focus({ preventScroll: true });
  }
  /* the liner notes: the artist page's own notes (story, dated points, room markers, the Pickathon year card with its sets), in place */
  function phLnLoad(k) {
    k = String(k || '').replace(/-y\d{4}$/, '');   /* Dec 22: one page per act. The pages for a single year still wear the first liner notes design */
    if (LNF[k] && LNC) return Promise.resolve(LNF[k]);
    var get = function (u) {
      return fetch(u).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      });
    };
    return Promise.all([LNF[k] ? LNF[k] : window.pkArtist.page(k).then(function (h) { if (!h) throw new Error('no page ' + k); return h; }), LNC ? LNC : get('lx/lx.css')]).then(function (v) {
      LNF[k] = v[0];
      LNC = v[1];
      if (!PH.tm[k]) {
        var tm = {},
          re = /<button class="ap2-t[^"]*"[^>]*?data-u="([^"]+)"[^>]*>[\s\S]*?<b>([^<]*)<\/b><em>([^<]*)</g,
          mm;
        while ((mm = re.exec(v[0]))) {
          var du = mm[1].replace(/&amp;/g, '&');
          du = du.charAt(0) === 'Y' ? 'https://www.youtube.com/watch?v=' + du.slice(1) : du.charAt(0) === 'V' ? 'https://vimeo.com/' + du.slice(1) : du;
          tm[du] = mm[3].replace(/,\s*late$/, '').trim();
        }
        PH.tm[k] = tm;
        if (PH.k === k && shm && shm.artist && phOn()) epList();
      }
      var m = /class="ap2-hp"[^>]*?src="([^"]+)"|src="([^"]+)"[^>]*class="ap2-hp"/.exec(v[0]);
      PH.shfImg = PH.shfImg || {};
      if (m && !PH.shfImg[k]) {
        PH.shfImg[k] = m[1] || m[2];
        if (PH.k === k && PH.shf) {
          var im = PH.shf.querySelector('img');
          if (im) {
            im.src = PH.shfImg[k];
            im.style.objectPosition = '';
          }
        }
      }
      return v[0];
    });
  }
  /* Dec 18 15:45 (Zale: "love it"): ONE BAR for the liner notes, the same piece minimized and pinned. Minimized it rides the bottom of
     the screen over the playlist; with the notes up it locks under the video. 72px dark glass (Apple Maps weight), the handle on its top
     edge, the series mark and name, the act and "Liner notes" under it, one play/pause on the right for the thumb. Tap or pull it to
     open or close the notes. The notes' own handle and header give way to it. */
  function phBar() {
    try {
      var on = !!o && o.isConnected && phOn() && !dcOn() && !dskOn() && !!PH.k && !!PH.ln;
      if (o) o.classList.toggle('pk-baron', on);
      if (!on) { if (PH.bar) PH.bar.hidden = true; return; }
      var b = PH.bar;
      if (!b || !b.isConnected) {
        b = PH.bar = phEl('div', 'pk-bar');
        b.setAttribute('role', 'button');
        b.setAttribute('tabindex', '0');
        b.innerHTML = '<i class="g" aria-hidden="true"></i><i class="mk" aria-hidden="true"></i><img class="av" alt=""><span class="tx"><b></b><small><em></em><u> \u00b7 </u><span class="lk">Liner notes</span></small></span><button type="button" class="pv" aria-label="Previous" title="Previous"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><g data-pki="previous" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g></svg></button><button type="button" class="st pk-star1" data-pkstar="act" data-id="" aria-pressed="false" aria-label="Star"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g data-pki="follow" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 3.7l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.8l-5.2 2.9L8 13.8l-4.4-4 5.9-.7z"/></g></svg></button><button type="button" class="pp" aria-label="Pause"></button><button type="button" class="nx" aria-label="Next" title="Next"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><g data-pki="next" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g></svg></button>';
        o.appendChild(b);
        var y0 = null, moved = false;
        var tog = function () { if (PH.ln.classList.contains('open')) phLiner(false, 1); else phLiner(true); setTimeout(phBar, 30); };
        b.addEventListener('pointerdown', function (e) { if (e.target.closest('.pp,.pv,.nx,.st')) return; y0 = e.clientY; b._x0 = e.clientX; moved = false; });
        b.addEventListener('pointermove', function (e) { if (y0 != null && Math.abs(e.clientY - y0) > 8) moved = true; });
        b.addEventListener('pointerup', function (e) {
          if (y0 == null) return;
          var dy = e.clientY - y0, up = PH.ln.classList.contains('open');
          y0 = null;
          /* Dec 19 16:18 (Zale, like Spotify): a sideways swipe on the bar skips to the next or previous band */
          var dx = e.clientX - (b._x0 || e.clientX);
          if (Math.abs(dx) > 60 && Math.abs(dy) < 40 && Q.length > 1) { step(dx < 0 ? 1 : -1); setTimeout(phBar, 60); return; }
          if (INL && !moved) { var nT = Date.now(); if (nT - (b._t1 || 0) < 320) { b._t1 = 0; tog(); } else b._t1 = nT; return; }
          if (!moved || (up && dy > 30) || (!up && dy < -30)) tog();
        });
        b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
        b.querySelector('.pp').onclick = function (e) { e.stopPropagation(); phPP(this); setTimeout(phBar, 60); };
        /* Dec 19 13:19 (Zale): back on the Lineup or Schedule with a band playing, the bar keeps back and forward where they were */
        b.querySelector('.pv').onclick = function (e) { e.stopPropagation(); step(-1); setTimeout(phBar, 60); };
        b.querySelector('.nx').onclick = function (e) { e.stopPropagation(); step(1); setTimeout(phBar, 60); };
      }
      /* Dec 19 14:06 (Zale): the solid rounded player never moves. Dragging it up raises the glass notes sheet from behind it; the sheet's
         thin glass title (grab bar, Liner notes) is what you drag back down. So the bar always draws in its bottom form. */
      var lnOpen = PH.ln.classList.contains('open'), up = false;
      b.classList.remove('up');
      b.classList.toggle('lnop', lnOpen);
      if (o) o.classList.toggle('pk-lnop', lnOpen);
      /* Dec 19 15:45 (Zale): the playing tile shows moving bars in the middle of its photo (not a "Now playing" line low on it) */
      try {
        var eqN = o.querySelector('.pk-vo-up .nw, .pk-vo-up .mt.on'), eqB = eqN && eqN.closest('button');
        if (PH.eqB !== eqB) {
          if (PH.eqB) { PH.eqB.classList.remove('pk-eqon'); var oq = PH.eqB.querySelector('.pk-eq3'); if (oq) oq.remove(); }
          PH.eqB = eqB;
          if (eqB) { eqB.classList.add('pk-eqon'); var eqT = eqB.querySelector('.tb') || eqB; var eqI = document.createElement('i'); eqI.className = 'pk-eq3'; eqI.setAttribute('aria-hidden', 'true'); eqI.innerHTML = '<b></b><b></b><b></b><b></b>'; eqT.appendChild(eqI); }
        }
        if (eqB) eqB.classList.toggle('pk-eqpz', !!PH.paused);
      } catch (x) {}
      var lt0 = PH.lnT;
      if (!lt0 || !lt0.isConnected) {
        lt0 = PH.lnT = phEl('div', 'pk-lnt');
        lt0.setAttribute('role', 'button'); lt0.setAttribute('tabindex', '0'); lt0.setAttribute('aria-label', 'Close liner notes');
        lt0.innerHTML = '<i class="g" aria-hidden="true"></i><span class="sc"><i class="mk" aria-hidden="true"></i><img class="av" alt=""></span><span class="tt"><em></em><b></b></span><span class="dn" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g data-pki="down" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 9l7 7 7-7"/></g></svg></span>';
        PH.ln.insertBefore(lt0, PH.ln.firstChild);
        var ly0 = null;
        lt0.addEventListener('pointerdown', function (e) { ly0 = e.clientY; });
        lt0.addEventListener('pointerup', function (e) { if (ly0 == null) return; var d = e.clientY - ly0; ly0 = null; if (d > 30 || Math.abs(d) < 8) { phLiner(false, 1); setTimeout(phBar, 30); } });
        lt0.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); phLiner(false, 1); setTimeout(phBar, 30); } });
      }

      /* Dec 19 13:42 (Zale): the rounded player IS the handle. Solid, never see-through; at the bottom while playing, it pulls up like the
         Stocks sheet and locks under the video as the same rounded player with the same controls; pull down and it snaps back. The notes under it read on glass. */
      phUpNext(false);
      b.classList.toggle('tr', Q.length > 1);
      if (lnOpen && box) { b.style.top = Math.round(box.getBoundingClientRect().bottom) + 'px'; b.style.bottom = 'auto'; }
      else { b.style.top = 'auto'; b.style.bottom = '0px'; }
      var nb = PH.cb && (PH.cb.querySelector('.nm') || PH.cb.querySelector('b')), im = PH.cb && PH.cb.querySelector('img');
      var nm = INL && INL.lab ? INL.lab : nb ? nb.textContent.trim() : ((PH.M && PH.M.vn) || '');
      var k = phSvgSlug(im ? im.getAttribute('src') : '', nm), mk = b.querySelector('.mk');
      var mu = k ? 'url(tools/lineup_2027_r1/img/series_svg/' + k + '.svg)' : '';
      if (mk._u !== mu) { mk._u = mu; mk.style.webkitMaskImage = mu; mk.style.maskImage = mu; }
      mk.hidden = !mu;
      /* Dec 18 15:55 (Zale): minimized, the bar is the call to open his notes: his photo, his name, "Liner notes" in gold; up, it takes
         over the series bar it covers: the series mark and name, then "<act> \u00b7 Liner notes" */
      var tb = b.querySelector('.tx b'), te = b.querySelector('.tx em'), an = (PH.M && PH.M.a) || '';
      var t1 = up ? nm : an, t2 = up ? an : '';
      if (tb.textContent !== t1) { tb.textContent = t1; tb.style.fontSize = ''; }
      if (te.textContent !== t2) te.textContent = t2;
      /* a long name shrinks to fit the bar (never cut off), down to 13px */
      /* Dec 19 00:15-00:20 (Zale): on the 2027 Lineup the bar is the season lockup: the 2027 mark, the playlist (your style filter, or
         Pickathon 2027) with your place in it in gold, then the band big; up next rides the bottom; a swipe on the video changes band */
      var lu = luNP(), lu27 = !!(shm && shm.key === 'lu27');
      b.classList.toggle('lu', lu);
      if (o) o.classList.toggle('pk-lu', lu && up);
      if (lu) {
        var ftx = ((PH.cb && PH.cb.querySelector('.r2 .tx')) || {}).textContent || '';
        var yl0 = lu27 ? 'Pickathon 2027' : (shm.show || ('Pickathon ' + (shm.y || '')));
        if (!lu27 && shm.flt) ftx = shm.flt;   /* the summer page's own filter, when the page passes it */
        var pl = /all styles/i.test(ftx) || !/\u00b7/.test(ftx) ? yl0 : (lu27 ? '' : yl0 + ' \u00b7 ') + ftx.split('\u00b7').pop().trim();
        var nq = Q.filter(function (x) { return x && !x.still; }).length || Q.length, ni = i + 1;
        /* Dec 19 (user_testing-29, L&W -336): one count on screen. The header counts the same list the Lineup bar does (every act in the
           picked lineup, films or not), so "1 of 85" never sits over "1 of 45". Falls back to the playing list when the list isn't built. */
        try {
          var luRows = o.querySelector('.pk-vo-up'), luA = String((Q[i] || {}).a || '').toLowerCase();
          if (luRows && luRows.children.length && luA) {
            for (var lk = 0; lk < luRows.children.length; lk++) { if (luRows.children[lk].textContent.toLowerCase().indexOf(luA) >= 0) { ni = lk + 1; nq = luRows.children.length; break; } }
          }
        } catch (x) {}
        var lt = pl + ' \u00b7 ' + ni + ' of ' + nq;
        if (up) { if (tb.textContent !== an) tb.textContent = an; if (te.textContent !== lt) te.innerHTML = '<span class="pl">' + pl.replace(/[&<>]/g, '') + ' \u00b7 </span>' + ni + ' of ' + nq; }
        var luAv = b.querySelector('.av');
        if (up && lu27) { if (luAv.getAttribute('src') !== 'i/y27-bat.webp') luAv.setAttribute('src', 'i/y27-bat.webp'); }
      }
      var av = b.querySelector('.av'), li = PH.ln.querySelector('.pk-vo-lnh img'), avs = (li && li.getAttribute('src')) || (PH.shfImg && PH.k && PH.shfImg[PH.k]) || (PH.M && PH.M.th) || '';
      if (av.getAttribute('src') !== avs && avs && !(up && luNP())) av.setAttribute('src', avs);
      av.hidden = (up && !(shm && shm.key === 'lu27')) || !avs;
      if (up && shm && shm.key === 'lu27') { av.hidden = false; mk.hidden = true; }
      if (up && luNP() && shm.key !== 'lu27') { av.hidden = true; mk.hidden = true; }
      if (!up) mk.hidden = true;
      var pp = b.querySelector('.pp'), pz = !!PH.paused;
      if (pp._pz !== pz) { pp._pz = pz; pp.setAttribute('aria-label', pz ? 'Play' : 'Pause'); pp.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (pz ? '<g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g>' : '<g data-pki="pause_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></g>') + '</svg>'; }
      b.hidden = false;
      /* Dec 19 14:47 (Zale): the bar pinned under the video is the series only (mark, name, place in it); the band and controls stay in
         the player at the bottom, whose gold line is the set ("Thu 8 pm \u00b7 Paddock") instead of repeating Liner notes. */
      try {
        /* Dec 19 15:54 (Zale): the header that rides up with the notes is the same handle: his photo, "Liner notes", his name, a down arrow */
        var lb2 = lt0.querySelector('b'), le2 = lt0.querySelector('em'), lm2 = lt0.querySelector('.mk'), la2 = lt0.querySelector('.av');
        if (lb2.textContent !== an) lb2.textContent = an;
        if (le2.textContent !== 'Liner notes') le2.textContent = 'Liner notes';
        var avS = av.getAttribute('src') || '';
        if (avS && la2.getAttribute('src') !== avS) la2.setAttribute('src', avS);
        la2.hidden = !avS; lm2.hidden = true;
        var stB = b.querySelector('.st'), stK = lu27 ? 'act' : 'past', stX = lu27 ? null : { y: String((Q[i] && Q[i].y) || (shm && shm.y) || '') };
        if (stB && an && (stB.getAttribute('data-id') !== an || stB.getAttribute('data-pkstar') !== stK)) {
          stB.setAttribute('data-pkstar', stK); stB.setAttribute('data-id', an);
          if (stX) stB.setAttribute('data-x', JSON.stringify(stX)); else stB.removeAttribute('data-x');
        }
        if (stB && window.__pkStar) { var stOn = !!window.__pkStar.has(stK, an, stX); stB.setAttribute('aria-pressed', stOn ? 'true' : 'false'); stB.setAttribute('aria-label', (stOn ? 'Unstar ' : 'Star ') + an); }
        var lk2 = b.querySelector('.lk'), kq = 'Liner notes';
        if (lk2 && lk2.textContent !== kq) lk2.textContent = kq;
      } catch (x) {}
      if (b._up !== up + tb.textContent) { b._up = up + tb.textContent; tb.style.fontSize = ''; }
      if (tb.clientWidth) { var fz = parseFloat(getComputedStyle(tb).fontSize) || 16; var twd = Math.min(tb.clientWidth, tb.parentNode.clientWidth); while (tb.scrollWidth > twd + 1 && fz > 13) { fz -= 0.5; tb.style.setProperty('font-size', fz + 'px', 'important'); } }
      b.setAttribute('aria-label', (lnOpen ? 'Close' : 'Open') + ' liner notes: ' + an);
    } catch (x) {}
  }
  /* the 2027 Lineup's "Up next" strip: the next band in your playlist, a Queue button (back to the list) and skip */
  function phUpNext(on) {
    var u = PH.unx;
    if (!on || !phOn() || dcOn()) { if (u) u.hidden = true; return; }
    if (!u) {
      u = PH.unx = phEl('div', 'pk-unx');
      /* Dec 19 00:39 (Zale: "make it like Spotify, bring the play button down"): the bottom bar is the thumb's player: who's next on the
         left (a tap opens the queue), then previous, the gold play/pause and next */
      /* Zale 00:49 picked: a small "Next: <band>" peek, then previous, play/pause, next and the queue icon (what people know from Spotify) */
      u.innerHTML = '<span class="w" role="button" tabindex="0" aria-label="Open the queue"><small>Next</small><b></b></span>' +
        '<button type="button" class="pv" aria-label="Previous band" title="Previous band"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><g data-pki="previous" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g></svg></button>' +
        '<button type="button" class="pp" aria-label="Pause" title="Pause"></button>' +
        '<button type="button" class="nx" aria-label="Next band" title="Next band"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><g data-pki="next" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g></svg></button>' +
        '<button type="button" class="qi" aria-label="Queue" title="Queue"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><g data-pki="queue" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 6h17M3.5 11.5h8.5M3.5 17h8.5"/><path d="M16 12.3v7.4l5-3.7z" fill="currentColor" stroke-width="1.4"/></g></svg></button>';
      u.querySelector('.nx').onclick = function (e) { e.stopPropagation(); step(1); };
      u.querySelector('.pv').onclick = function (e) { e.stopPropagation(); step(-1); };
      u.querySelector('.pp').onclick = function (e) { e.stopPropagation(); phPP(this); setTimeout(phBar, 60); };
      u.querySelector('.w').onclick = function (e) { e.stopPropagation(); phLiner(false, 1); setTimeout(phBar, 30); };
      u.querySelector('.qi').onclick = function (e) { e.stopPropagation(); phLiner(false, 1); setTimeout(phBar, 30); };
      o.appendChild(u);
      /* a swipe across the video moves through the playlist */
      var sx = null, sy = 0;
      box.addEventListener('touchstart', function (e) { if (!luNP()) return; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
      box.addEventListener('touchend', function (e) { if (sx == null) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) > 60 && Math.abs(dy) < 50) step(dx < 0 ? 1 : -1); }, { passive: true });
    }
    var n = Q.length, j = (i + 1) % n, k0 = 0;
    while (Q[j] && Q[j].still && k0++ < n) j = (j + 1) % n;
    var q = Q[j] || {};
    var upp = u.querySelector('.pp'), pz2 = !!PH.paused;
    if (upp._pz !== pz2) { upp._pz = pz2; upp.setAttribute('aria-label', pz2 ? 'Play' : 'Pause'); upp.title = pz2 ? 'Play' : 'Pause'; upp.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (pz2 ? '<g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g>' : '<g data-pki="pause_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></g>') + '</svg>'; }
    var nb = u.querySelector('b'), an = q.a || '';
    if (nb.textContent !== an) nb.textContent = an;
    u.hidden = !an;
  }
  setInterval(phBar, 250);
  function phLiner(op, force) {
    var ln = PH.ln;
    if (!ln) return;
    if (!op) {
      if (ln.classList.contains('open')) {
        ln.classList.remove('open');
        if (ln.contains(document.activeElement) && PH.shf && !PH.shf.hidden) PH.shf.focus({ preventScroll: true });
      }
      if (PH.shf) setTimeout(function () { if (!ln.classList.contains('open') && !ln.classList.contains('drag')) PH.shf.classList.remove('pk-vo-lift'); }, 260);
      return;
    }
    if (!PH.k) return;
    phSheet(false);
    phVH();
    phLnBuild();
    ln.classList.add('open');
    requestAnimationFrame(phFitAll);
    if (dskOn()) return;
    setTimeout(function () {
      try {
        ln.querySelector('.pk-vo-hd').focus({ preventScroll: true });
      } catch (e) {}
    }, 60);
  }
  /* builds the liner notes sheet (once per act) without opening it, so a pull-up can carry the real notes under the finger */
  var WEP = null;
  function wep() {
    if (!WEP) WEP = fetch('lx/watch_eps.json').then(function (r) { return r.json(); }).catch(function () { return null; });
    return WEP;
  }
  function artList(D, name) {
    var ai = -1;
    (D.ar || []).some(function (a, k) { if (a && a[0] === name) { ai = k; return true; } return false; });
    if (ai < 0) return [];
    var L = [];
    (D.e || []).forEach(function (e) {
      if (e[4] !== ai) return;
      var u = e[0], im = e[5] || '';
      L.push({
        u: u.charAt(0) === 'Y' ? 'https://www.youtube.com/watch?v=' + u.slice(1) : u.charAt(0) === 'V' ? 'https://vimeo.com/' + u.slice(1) : u,
        a: name, s: e[1] || '', y: e[2] || '', c: name + ' \u00b7 ' + (e[1] || ''),
        th: !im ? '' : im.slice(0, 2) === 'y:' ? 'https://i.ytimg.com/vi/' + im.slice(2) + (im.indexOf('/') > 0 ? '.jpg' : '/maxres2.jpg') : im.indexOf('/') >= 0 ? im : 'tools/lineup_2027_r1/img/' + im,
        po: e[6] || '', vn: ((D.sh || [])[e[3]] || {}).t || ''
      });
    });
    L.sort(function (a, b) { return String(a.y).localeCompare(String(b.y)); });
    return L;
  }
  function artLine(ln, name) {
    if (!name) return;
    wep().then(function (D) {
      if (!D || !PH.ln || PH.ln !== ln) return;
      if (ln.classList.contains('pk-vo-hasall')) return;
      var L = artList(D, name);
      if (L.length < 2) return;
      var ys = [];
      L.forEach(function (x) { if (ys.indexOf(x.y) < 0) ys.push(x.y); });
      var b = phEl('button', 'pk-vo-all');
      b.type = 'button';
      b.appendChild(phEl('b', '', 'All ' + L.length + ' of their Pickathon videos'));
      b.appendChild(phEl('span', '', (ys.length > 1 ? ys[0] + '\u2013' + ys[ys.length - 1] + ' \u00b7 ' + ys.length + ' Pickathons' : 'Pickathon ' + ys[0])));
      b.onclick = function () {
        var cu = (Q[i] || {}).u, i0 = 0;
        L.forEach(function (x, k) { if (x.u === cu) i0 = k; });
        phLiner(false);
        show(L, name, true, null, { show: name, artist: name, y: '', seasons: 1, chan: true }, i0);
      };
      var hh = ln.querySelector('.pk-vo-lnh');
      if (hh && hh.parentNode) hh.parentNode.insertBefore(b, hh.nextSibling);
    });
  }
  function phLnBuild() {
    var ln = PH.ln;
    if (!ln || !PH.k) return;
    var k = PH.k,
      M = PH.M || {};
    if (!PH.lnH) {
      ln.textContent = '';
      var hd = phEl('button', 'pk-vo-hd');
      hd.type = 'button';
      hd.setAttribute('aria-label', 'Close the liner notes');
      hd.appendChild(phEl('i'));
      hd.onclick = function (e) {
        /* Dec 17 14:04 (Zale: a tap at the top snapped it shut): only a tap on the handle itself closes it; the band around it is for pulling */
        if (hd._dr) return;
        try { var r0 = hd.getBoundingClientRect(); if (e && e.detail !== 0 && Math.abs(e.clientX - (r0.left + r0.width / 2)) > 60) return; } catch (x) {}
        phLiner(false);
      };
      phDrag(hd, function (dy) {
        return dy > 0 ? dy : 0;
      }, function (dy, t) {
        /* glide on from where the finger let go (no snap back up before closing) */
        var sh0 = dy > 60, bar = sh0 && PH.shf && !PH.shf.hidden ? PH.shf.getBoundingClientRect().height : 0;
        t.style.transition = 'transform .2s cubic-bezier(.2,.7,.3,1)';
        t.style.transform = sh0 ? (bar ? 'translateY(' + Math.max(0, t.getBoundingClientRect().height - bar) + 'px)' : 'translateY(100%)') : '';
        if (bar) PH.shf.classList.add('pk-vo-lift');
        setTimeout(function () {
          if (bar) PH.shf.classList.remove('pk-vo-lift');
          t.style.transition = 'none';
          if (sh0) phLiner(false);
          t.style.transform = '';
          requestAnimationFrame(function () { requestAnimationFrame(function () { t.style.transition = ''; }); });
        }, 210);
        return true;
      }, ln);
      ln.appendChild(phEl('i', 'pk-vo-nostp'));   /* Dec 13 (Zale): no color band on a drawer; the year's colors live on the year cards */
      ln.appendChild(hd);
      var h = phEl('div', 'pk-vo-lnh'),
        im = phEl('img');
      im.src = (PH.shfImg && PH.shfImg[k]) || (Q[i] || {}).th || '';
      im.alt = '';
      h.appendChild(im);
      var t = phEl('span', 't');
      /* Dec 17 16:20 (Zale: the bar and the pulled-up header should match): the same row as the now-playing bar, so pulling it up
         changes nothing in the row itself: Now and Liner notes, the name on one line, who's next, the controls */
      var kk2 = phEl('span', 'k');
      kk2.appendChild((function () { var e0 = phEl('em', '', 'Now'); e0.insertAdjacentHTML('afterbegin', '<i class="pk-eq" aria-hidden="true"><i></i><i></i><i></i></i>'); return e0; })());
      kk2.appendChild(phEl('span', 'pk-vo-lnw', 'Liner notes'));
      t.appendChild(kk2);
      t.appendChild(phEl('b', '', M.a || ''));
      /* Dec 18 12:27 (Zale picked "Band masthead"): pulled up, the notes' header says who they are, not a second remote: the photo, the
         name, the notes' own one line (the hook), the Pickathon line (2 Pickathons · 2015-2017) in gold, and Watch all as a clear pill;
         playback shrinks to one play/pause. The words are read from the notes page when it paints. */
      t.appendChild(phEl('em', 'mh', ''));
      t.appendChild(phEl('small', 'mm', ''));
      var wa = phEl('button', 'wa');
      wa.type = 'button';
      wa.hidden = true;
      wa.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg><u></u>';
      wa.onclick = function (e) { e.stopPropagation(); try { var all = null; [].some.call(ln.querySelectorAll('*'), function (x) { if (x.shadowRoot) { all = x.shadowRoot.querySelector('.ap2f-all,[data-aplay]'); return !!all; } return false; }); if (all) all.click(); } catch (x2) {} };
      t.appendChild(wa);
      h.appendChild(t);
      h.classList.add('lu', 'mast');
      /* Dec 16 (Zale): pulled up, the liner notes hid the shelf and its controls; the same previous / play-pause / next now sit in this
         header, so play is in two places (here or on the shelf) and the video always has its controls */
      if (Q.length > 1 || (PH.shf && PH.shf.querySelector('.ctl'))) {
        var lc = phEl('span', 'ctl');
        [['prev', 'Previous', '<g data-pki="previous" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g>'], ['pp', PH.paused ? 'Play' : 'Pause', PH.paused ? '<g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g>' : '<g data-pki="pause" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5v14M15.5 5v14" stroke-width="4" stroke-linecap="butt"/></g>'], ['next', 'Next', '<g data-pki="next" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g>']].filter(function (c) { return c[0] === 'pp'; }).forEach(function (c) {
          var cb2 = phEl('button', 'c ' + c[0]);
          cb2.type = 'button';
          cb2.setAttribute('data-ctl', c[0]);
          cb2.setAttribute('aria-label', c[1]);
          cb2.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + c[2] + '</svg>';
          cb2.onclick = function (e) {
            e.stopPropagation();
            if (c[0] === 'prev') step(-1);
            else if (c[0] === 'next') step(1);
            else phPP(cb2);
          };
          lc.appendChild(cb2);
        });
        h.appendChild(lc);
      }
      var lx = phEl('button', 'pk-vo-lnc');
      lx.type = 'button';
      lx.setAttribute('aria-label', 'Back');
      lx.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>';
      lx.onclick = function (e) {
        e.stopPropagation();
        phLiner(false, 1);
      };
      h.insertBefore(lx, h.firstChild);
      setTimeout(phFitAll, 0);   /* back on the left, one step: the notes back to the player (Dec 17 sitewide rule) */
      ln.appendChild(h);
      /* Dec 14 08:21 (Zale: how do they click into an artist's past Pickathon performances from Watch?): one line under the name plays
         every video of theirs, year by year (session series included), in this same player */
      if (!(shm && shm.artist)) artLine(ln, M.a || '');
      var sb = phEl('div', 'pk-vo-sb');
      sb.addEventListener('scroll', function () { var on = sb.scrollTop > 48; if (ln.classList.contains('pk-vo-lnsm') !== on) ln.classList.toggle('pk-vo-lnsm', on); }, { passive: true });
      phPullDown(sb, ln, function () {
        phLiner(false);
      });
      PH.lnH = phEl('div', 'pk-vo-lnx');
      sb.appendChild(PH.lnH);
      ln.appendChild(sb);
      phLnLoad(k)
        .then(function (html) {
          if (PH.k !== k || !PH.lnH) return;
          phLnPaint(PH.lnH, html);
        })
        .catch(function () {});
    }
  }
  /* Dec 13 (Zale): the share button in the liner notes shares the act */
  function lnShare(b) {
    var n = b.getAttribute('data-an') || '',
      u = location.origin + location.pathname + '#/artist/' + n.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    try {
      if (navigator.share) navigator.share({ title: n + ' at Pickathon', url: u }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(u);
    } catch (x) {}
  }
  /* Dec 13 (Zale): a "When and where" row opens the lineup's schedule on that day with the set lit. Phone: the video docks small and keeps
     playing above the schedule. Desktop has no dock yet, so the player closes there. */
  function lnJump(r) {
    if (!window.__lu27Jump) return false;
    var ok = window.__lu27Jump(r.getAttribute('data-sday') || '', r.getAttribute('data-sstart') || '', r.getAttribute('data-sstage') || '');
    if (!ok) return false;
    if (phOn() && !dskOn()) phDock(true);
    else close();
    return true;
  }
  /* Dec 17 15:48 (Zale: the phone timeline "doesn't have a finish, right to today"): the phone notes' line came from the shelf feed,
     which trims the story after the festival. On the phone it now uses the same uncut timeline as the desktop card (lx/tl, the same
     choosing rule: records, awards and charts always; two other beats a year; first reach of each room size), keeps the feed's own
     Pickathon year cards in place, and ends with a finish mark at Today. */
  var TLMK = {
    rec: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="10" cy="10" r="2.1" fill="currentColor"/></svg>',
    win: '<svg viewBox="0 0 20 20"><circle cx="10" cy="8" r="4.8" fill="currentColor"/><path d="M7.2 11.6 5.6 18l4.4-2.2 4.4 2.2-1.6-6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    nom: '<svg viewBox="0 0 20 20"><circle cx="10" cy="8" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.2 11.6 5.6 18l4.4-2.2 4.4 2.2-1.6-6.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    rank: '<svg viewBox="0 0 20 20"><path d="M4 16V12M10 16V8M16 16V4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
    tv: '<svg viewBox="0 0 20 20"><rect x="2.8" y="4" width="14.4" height="9.6" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M7 17h6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    pin: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="3" fill="currentColor"/></svg>'
  };
      /* Dec 17 20:33 (Zale: going from the Farm's Music guide into the full-page player "feels like a jerk"): on a phone the player
         grows out of the card or tile you tapped (its rectangle opens to the full screen), so the change of view has intention */
  function phGrow() {
      try {
        if (dskMQ() || !o.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var tp = window.__pkLastTap, r0 = tp && Date.now() - tp.t < 1500 ? tp.r : null;
        /* first open: the player code loads after the tap, so fall back to the focused card, then to a soft rise */
        if (!r0) r0 = window.__pkFocusR || null;
        if (!r0) {
          o.animate([{ transform: 'translateY(24px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
          return;
        }
        {
          var W0 = innerWidth, H0 = innerHeight;
          var ins = function (t, r, b, l, rad) { return 'inset(' + t + 'px ' + r + 'px ' + b + 'px ' + l + 'px round ' + rad + 'px)'; };
          o.animate(
            [
              { clipPath: ins(Math.max(0, r0.top), Math.max(0, W0 - r0.right), Math.max(0, H0 - r0.bottom), Math.max(0, r0.left), 14), opacity: 0.85 },
              { clipPath: ins(0, 0, 0, 0, 0), opacity: 1 }
            ],
            { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }
          );
        }
      } catch (x) {}
  }
  /* one line for the act's name in the bar and the open header: shrink from 19px to 14px before it would cut off (Dec 17 16:20) */
  function phFit(b) {
    if (!b || !b.isConnected) return;
    b.style.fontSize = '';
    var f = 19;
    while (f > 13 && b.scrollWidth > b.clientWidth + 1) { f -= 0.5; b.style.setProperty('font-size', f + 'px', 'important'); }
  }
  function phFitAll() {
    try { [].forEach.call(o.querySelectorAll('.pk-vo-shf.lu .t b, .pk-vo-ln .pk-vo-lnh.lu .t b'), phFit); } catch (x) {}
  }
  function phTLMerge(root, k, html) {
    if (dskOn() || dskMQ()) return;
    dcTLLoad(String(k || '').replace(/^a\//, '')).then(function (T) {
      var ol = root.querySelector('ol.ap2-line-l');
      if (!ol || ol._tl) return;
      /* Zale Dec 22 12:36: "Read the rest of the timeline" opened one point, out of order, under Today. That drawer belonged to the short
         feed; the timeline here is whole, so the drawer goes and any later Pickathon year it held takes its place by date. */
      var old = ol.querySelectorAll(':scope > li.ap2-m').length, rst = root.querySelector('details.ap2f-rest');
      if (rst) { [].forEach.call(rst.querySelectorAll('ol>li'), function (li) { ol.appendChild(li); }); rst.remove(); }
      /* Dec 22: an act without its own timeline file wears the same line, rings and room steps, from the beats its page holds */
      var it = T ? dcFromTL(T, { beats: [] }) : [].concat.apply([], dcParse(html || '').beats.map(function (b) { var tl = { kind: 'tier', t: b.t, tier: b.tier, label: 'Now playing ' + String(b.tier || '').toLowerCase() }; return b.kind === 'tier' ? [tl] : b.tier ? [tl, b] : [b]; }));
      if (!it || !it.length) return;
      var pk = {};
      [].forEach.call(ol.querySelectorAll(':scope > li.ap2-s'), function (li) { pk[li.getAttribute('data-sy')] = li; });
      var pys = Object.keys(pk).sort(), first = pys[0] || '9999';
      var add = it.filter(function (b) { return b.kind !== 'pk' && b.kind !== 'tier'; }).length;
      if (add < old) return;   /* never show less than the feed did */
      var E = function (x) { return String(x || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
      var sty = function (b) { var y = String(b.y || '').slice(-4); return '--w:' + (2 + 0.5 * (b.t || 0)) + ';--lc:' + (y >= first ? '#4f8a4a' : '#6b655e'); };
      var out = [], used = {}, last = null, seenRec = {};
      /* one record line per release month (an "album" row and a "record" row can describe the same release) */
      /* a "their debut" or album line that repeats a record line within a year goes (Signal, Street Worms) */
      var recs = it.filter(function (b) { return b.kind === 'rec'; });
      var toks = function (t) { return (String(t).match(/\b[A-Z][\w'’]{3,}\b/g) || []).filter(function (w) { return !/^(Their|Debut|Released|Album|Record|Records|The|This|That|With|From|Came)$/.test(w); }); };
      it = it.filter(function (b) {
        if (b.kind === 'rec' || b.kind === 'pk' || b.kind === 'tier' || !/\b(debut|album|record|\bEP\b|their)\b/i.test(b.tx || '')) return true;
        var yb = +String(b.y).slice(-4), tb = toks(b.tx);
        return !recs.some(function (r) { var yr = +String(r.y).slice(-4); if (Math.abs(yr - yb) > 1) return false; var tr = toks(r.tx); return tb.some(function (w) { return tr.indexOf(w) >= 0; }); });
      });
      it = it.filter(function (b) { if (b.kind !== 'rec') return true; var key = b.y; if (seenRec[key]) { if (String(b.tx).length > String(seenRec[key].tx).length) seenRec[key].tx = b.tx; return false; } seenRec[key] = b; return true; });
      /* the rooms only ever grow, and steps in a row are one step: the biggest (Zale Dec 22 12:41) */
      var tm9 = 0; it = it.filter(function (b, n) { if (b.kind !== 'tier') return true; for (var q = n + 1; q < it.length && it[q].kind === 'tier'; q++) if ((it[q].t || 0) >= (b.t || 0)) return false; for (q = n - 1; q >= 0 && it[q].kind === 'tier'; q--) if ((it[q].t || 0) > (b.t || 0)) return false; if ((b.t || 0) <= tm9) return false; tm9 = b.t || 0; return true; });
      it.forEach(function (b) {
        if (b.kind === 'pk') {
          var li = pk[b.y];
          if (li && !used[b.y]) { used[b.y] = 1; out.push(li.outerHTML); }
          return;
        }
        /* Dec 17 16:14 (Zale: "those icons don't look like the polished ones you made for Lake Street Dive"): the phone uses the desktop
           card's own nodes: a ring colored by the room size reached, the site icon set inside, rooms as a gold pill */
        var parts = String(b.y || '').split(' '), yr = parts.pop(), mo = parts.join(' ');
        var md = '<span class="ap2-md">' + (mo ? '<small>' + E(mo) + '</small>' : '') + '<b>' + E(yr) + '</b></span>';
        if (b.kind === 'tier') {
          out.push('<li class="ap2-m pk-tl pk-step" data-t="' + (b.t || 0) + '" style="' + sty(b) + '"><i class="ap2-mk pk-nd" aria-hidden="true"></i>' + md +
            '<span class="pk-tier">' + E(b.label || b.tier) + '</span></li>');
          return;
        }
        var IK = { pin: 'pin', rec: 'rec', rank: 'star', nom: 'tro', win: 'tro', tv: 'tv', hl: 'bld', fest: 'fest', tour: 'tour' };
        var ic = b.fut ? 'cal' : IK[b.kind] || 'pin';
        out.push('<li class="ap2-m pk-tl' + (b.kind === 'win' || b.kind === 'nom' ? ' w' : '') + (b.fut ? ' fut' : '') + '" data-t="' + (b.t || 0) + '" style="' + sty(b) + '"><i class="ap2-mk pk-nd" aria-hidden="true">' + dcSvg(ic) + '</i>' +
          md + '<p>' + dcRich(b) + '</p></li>');
        last = b;
      });
      Object.keys(pk).forEach(function (y) { if (!used[y]) out.push(pk[y].outerHTML); });
      /* the finish: the line ends on a gold mark at Today */
      var lw = it.length ? it[it.length - 1] : null;
      out.push('<li class="ap2-m ap2-end" style="--w:' + (2 + 0.5 * ((lw && lw.t) || 0)) + ';--lc:#4f8a4a"><i class="ap2-mk mk-end" aria-hidden="true"></i><span class="ap2-md"><b>Today</b></span></li>');
      ol.innerHTML = out.join('');
      /* Zale Dec 22 12:41 ("the timeline obviously can't get smaller"): the Pickathon rows came with the old feed's thicker line. One scale
         now, and the line only ever holds or grows from top to bottom */
      var wmx = 0, tmx = 0;
      [].forEach.call(ol.children, function (li) {
        var tt = li.getAttribute('data-t'); if (tt != null) tmx = Math.max(tmx, +tt || 0);
        wmx = Math.max(wmx, 2 + 0.5 * tmx); li.style.setProperty('--w', wmx);
      });
      ol._tl = 1;
      if (!root.querySelector('#pk-tl-end')) {
        var st = document.createElement('style');
        st.id = 'pk-tl-end';
        st.textContent = '.ap2-line-l>li.ap2-end{padding-bottom:6px;min-height:28px}.ap2-line-l>li.ap2-end:before{bottom:auto;height:10px}' +
          '.ap2-line-l>li.ap2-end .ap2-mk.mk-end:not(#pkz){width:16px!important;height:16px!important;margin-left:-8px!important;top:8px!important;left:-26px!important;border-radius:50%;background:#F2CF62!important;box-shadow:0 0 0 4px rgba(242,207,98,.18)!important}' +
          '.ap2-line-l>li.ap2-end>.ap2-md:not(#pkz):not(#pkz){top:8px}.ap2-line-l>li.ap2-end .ap2-md b{font-size:16px!important;letter-spacing:.04em}' +
          '.ap2-line-l>li.fut p{color:#CFC7B8!important}' +
          /* the desktop card's nodes, on the phone */
          '.ap2-line-l>li.pk-tl[data-t="0"]{--tc:rgba(242,237,227,.45)}.ap2-line-l>li.pk-tl[data-t="1"]{--tc:#8E7A4E}.ap2-line-l>li.pk-tl[data-t="2"]{--tc:#B39A58}.ap2-line-l>li.pk-tl[data-t="3"]{--tc:#D1B04C}.ap2-line-l>li.pk-tl[data-t="4"]{--tc:#E7C356}.ap2-line-l>li.pk-tl[data-t="5"]{--tc:#F6D466}' +
          '.ap2-line-l>li.pk-tl .ap2-mk.pk-nd:not(#pkz){width:36px!important;height:36px!important;margin-left:-18px!important;top:-6px!important;box-sizing:border-box;border-radius:50%;background:#2B2628!important;border:2.5px solid var(--tc);box-shadow:none!important;display:grid;place-items:center;color:var(--tc)}' +
          '.ap2-line-l>li.pk-tl .pk-nd svg,.ap2-line-l>li.pk-tl .pk-tier svg{display:block!important;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
          '.ap2-line-l>li.pk-tl p:not(#pkz){font:400 16px/1.42 var(--sans,Bricolage Grotesque,system-ui,sans-serif)!important;color:rgba(242,237,227,.9)!important}' +
          '.ap2-line-l>li.pk-tl.w p:not(#pkz){color:#F2CF62!important;font-weight:700!important}' +
          '.ap2-line-l>li.pk-tl .pk-tier{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:5px 12px 5px 8px;border-radius:999px;background:var(--tc);color:#1C191A;font:800 11.5px/1 var(--sans,Bricolage Grotesque,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase}' +
          '.ap2-line-l>li.pk-tl .pk-tier svg{width:14px;height:14px}' +
          /* Dec 20 (L&W -375, shelf rule): a room step is a 12px dot on the line plus its label, then the line changes color; no pill, no icon */
          /* Dec 21 (L&W, Zale 08:52 phone shot, template draft 1): the step rules apply to the room step row only; every other beat keeps its icon */
          '.ap2-line-l>li.pk-tl.pk-step{min-height:0!important;padding-top:2px!important;padding-bottom:18px!important}' +
          '.ap2-line-l>li.pk-tl.pk-step .ap2-md{visibility:hidden}' +
          '.ap2-line-l>li.pk-tl.pk-step .pk-tier:not(#pkz){display:block;margin-top:0;padding:0;background:none;border-radius:0;color:var(--tc);font:800 var(--ds-fs-caps,12px)/1.3 var(--ds-font,system-ui);letter-spacing:.12em;text-transform:uppercase}' +
          '.ap2-line-l>li.pk-tl.pk-step .pk-tier svg:not(#pkz){display:none!important}' +
          '.ap2-line-l>li.pk-tl.pk-step .pk-nd:not(#pkz){width:12px!important;height:12px!important;min-width:12px;margin-left:-6px!important;top:3px!important;padding:0;border:0!important;border-radius:50%;background:var(--tc)!important}' +
          '.ap2-line-l>li.pk-tl.pk-step .pk-nd svg:not(#pkz){display:none!important}' +
          '.ap2-line-l>li.pk-tl p b{font-weight:800;color:#F2EDE3}.ap2-line-l>li.pk-tl p em{font-style:italic}';
        root.appendChild(st);
      }
    });
  }
  /* Dec 18 13:58 (Zale: the marks must be super crisp, not "a black stamp"): a place or series mark is drawn only from a vector file,
     colored gold by CSS, no box; PH_MK lists the marks Artwork has delivered as SVG (design_studio-555) */
  var PH_MK = {};
  function phMark(png) {
    var k = phSvgSlug(png, '');
    return k ? 'tools/lineup_2027_r1/img/series_svg/' + k + '.svg' : '';
  }
  /* Dec 18 15:00 (Zale: the logos are made, make them whatever color you need): every series or stage mark is Artwork's vector file
     (artwork/series_marks_svg, copied to img/series_svg), drawn in our gold; the old 96px PNG icons map to them by name, and shows
     that never had an icon map by title */
  function phSvgNames() { return ['a_concert_a_day', 'bunny_glade', 'curation', 'edge', 'experience', 'galaxy_barn', 'imagine', 'ingredients', 'interviews', 'laugh', 'logging_road', 'lucky_barn', 'luna', 'mountain_stage', 'my_pickathon', 'old_growth', 'on_the_farm', 'pumphouse', 'seriously', 'slab', 'spoken', 'starlight_stage', 'treeline_stage', 'woods_stage']; }
  function phSvgTitles() { return { 'bunny glade': 'bunny_glade', 'luna sessions': 'luna', 'curation series': 'curation', 'curation': 'curation', 'laugh': 'laugh', 'imagine': 'imagine', 'a concert a day': 'a_concert_a_day', 'old growth sessions': 'old_growth', 'interviews': 'interviews', 'ingredients': 'ingredients', 'mt hood stage': 'mountain_stage', 'mt hood': 'mountain_stage' }; }
  function phSvgSlug(si, title) {
    var m = /series\/([a-z_]+)-icon\.png/.exec(si || '');
    if (m && phSvgNames().indexOf(m[1]) >= 0) return m[1];
    if (/series_svg\//.test(si || '')) return (/([a-z_]+)\.svg/.exec(si) || [])[1] || '';
    return phSvgTitles()[String(title || '').toLowerCase().trim()] || '';
  }
  function phSvg(si, title) { var k = phSvgSlug(si, title); return k ? 'tools/lineup_2027_r1/img/series_svg/gold/' + k + '.svg' : (si || ''); }
  function phLnShelf(root, mh) {
    var ph = root.querySelector('.phone') || root.firstElementChild;
    if (!ph || root.querySelector('.pk-mk')) return;
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var T = [].map.call(root.querySelectorAll('.ap2-t'), function (t) {
      var li = t.closest('[data-sy]'), im = t.querySelector('img'), tx = t.querySelector('.ap2-tx'), se = t.querySelector('.ap2-ser');
      var parts = tx ? [].map.call(tx.children, function (c) { return c.tagName === 'I' ? '' : c.textContent.trim(); }).filter(Boolean) : [];
      var u = t.getAttribute('data-u') || '', src = im ? im.getAttribute('src') : '';
      /* Photo Catalog's pick for the listing comes first (Zale Dec 18 15:17); a video frame only when there is no photo */
      if (!src && /^Y/.test(u)) src = 'https://i.ytimg.com/vi/' + u.slice(1) + '/maxres1.jpg';
      var mi = '';
      if (se) { var m = /url\(["']?([^"')]+)/.exec(se.getAttribute('style') || ''); mi = m ? m[1] : ''; }
      return { el: t, y: li ? li.getAttribute('data-sy') : '', u: u, src: src, pos: im ? im.style.objectPosition : '', mi: mi, a: parts[0] || '', b: (parts[1] || '').replace(/\s*\u00b7\s*\d+ videos?$/, '') };
    });
    var seen = {}, L = T.filter(function (x) { var k = x.y + '|' + x.a; if (!x.a || seen[k]) return false; seen[k] = 1; return true; });
    L.sort(function (p, q) { return (+p.y || 0) - (+q.y || 0); });
    /* no two tiles share a picture: a repeated video frame moves to the next frame of that video */
    var used = {}, hp = root.querySelector('.ap2-hp'), hsrc = hp ? hp.getAttribute('src') : '';
    used[hsrc] = 1;
    L.forEach(function (x) { if (used[x.src] && /^Y/.test(x.u) && !/ytimg/.test(x.src)) x.src = 'https://i.ytimg.com/vi/' + x.u.slice(1) + '/maxres1.jpg'; var k = 0; while (used[x.src] && /maxres\d/.test(x.src) && k < 3) { x.src = x.src.replace(/maxres(\d)/, function (m, n) { return 'maxres' + (n % 3 + 1); }); k++; } used[x.src] = 1; });
    var yrs = []; L.forEach(function (x) { if (x.y && yrs.indexOf(x.y) < 0) yrs.push(x.y); });
    var kEl = root.querySelector('.ap2f-k'), sty = kEl ? kEl.textContent.split(' \u00b7 ').pop().trim() : '';
    var nm = (mh.querySelector('b') || {}).textContent || '', hk = (mh.querySelector('.mh') || {}).textContent || '';
    var yl = yrs.length ? 'Pickathon ' + (yrs.length > 2 ? yrs.slice(0, -1).join(', ') + ' & ' + yrs[yrs.length - 1] : yrs.join(' & ')) : ((mh.querySelector('.mm') || {}).textContent || '');
    var nv = ((root.querySelector('.ap2f-all span') || {}).textContent || '').replace(/\D/g, '');
    var d = document.createElement('div');
    d.className = 'pk-mk';
    var h = '<div class="hero">' + (hsrc ? '<img src="' + esc(hsrc) + '" alt="">' : '') + '<div class="t">' + (sty ? '<small>' + esc(sty) + '</small>' : '') + '<b>' + esc(nm) + '</b>' + (hk ? '<p>' + esc(hk) + '</p>' : '') + (yl ? '<u>' + esc(yl) + '</u>' : '') + '</div></div>';
    if (L.length) {
      h += '<div class="lh"><b>Their Pickathon</b><small>' + (nv ? nv + ' episode' + (nv === '1' ? '' : 's') : '') + '</small></div><div class="row">';
      L.forEach(function (x, i) {
        var song = '';
        if (/session/i.test(x.a) && x.b) song = x.b.split(' / ')[0];
        h += '<button type="button" class="tl' + (i && L[i - 1].y !== x.y ? ' ny' : '') + '" data-i="' + i + '" data-u="' + esc(x.u) + '"><span class="p">' + (x.src ? '<img src="' + esc(x.src) + '" alt="" loading="lazy" style="object-position:' + esc(x.pos || '50% 40%') + '">' : '') + (x.u ? '<span class="rg"></span>' : '') + (x.y ? '<span class="yr">' + esc(x.y) + '</span>' : '') + '</span><span class="sr">' + (phMark(x.mi) ? '<i class="mk" style="--i:url(' + esc(phMark(x.mi)) + ')"></i>' : '') + '<span>' + esc(x.a) + '</span></span><em class="sg" data-s="' + esc(song) + '">' + (song ? '\u201c' + esc(song) + '\u201d' : '') + '</em></button>';
      });
      h += '</div>';
    }
    d.innerHTML = h;
    /* Dec 19 00:15-00:25 (Zale): on the 2027 Lineup the bar under the video names the band, so the notes open on one sentence, not a
       second photo and a second name: the hook big in two colors (cream, then gold after its last comma), one quiet line (style, then
       their Pickathon summers or "First Pickathon"), then their Pickathon (or, for a first-timer, straight to the story) */
    if (luNP()) {
      d.classList.add('lu');
      var hkE = d.querySelector('.hero .t p') || d.querySelector('.hero p');
      var hk2 = hk || (hkE ? hkE.textContent : '');
      var cut = hk2.lastIndexOf(',');
      var big = document.createElement('div');
      big.className = 'lhk';
      big.innerHTML = cut > 0 ? esc(hk2.slice(0, cut + 1)) + ' <em>' + esc(hk2.slice(cut + 1).trim()) + '</em>' : esc(hk2);
      var ml = document.createElement('div');
      ml.className = 'lml';
      ml.innerHTML = (sty ? '<b>' + esc(sty) + '</b> \u00b7 ' : '') + esc(yrs.length ? yl : 'First Pickathon');
      /* Zale 00:25 picked B: the sentence sits on a big Pickathon photo (the notes' own hero, never the video's still or a tile's),
         darkening to the bottom; with no Pickathon photo (a first-timer) it sits on plain dark */
      var lph = document.createElement('div');
      lph.className = 'lph' + (hsrc && yrs.length ? ' on' : '');
      if (hsrc && yrs.length) lph.style.backgroundImage = 'url("' + hsrc.replace(/"/g, '') + '")';
      if (hk2) lph.appendChild(big);
      lph.appendChild(ml);
      d.insertBefore(lph, d.firstChild);
      if (!root.querySelector('#pk-lu-css')) {
        var st = document.createElement('style');
        st.id = 'pk-lu-css';
        st.textContent = '.pk-mk.lu{background:none!important;padding-top:0!important}.pk-mk.lu .hero{display:none!important}' +
          '.pk-mk.lu .lhk{padding:30px 22px 0;font:400 34px/1.06 "Pickathon 2014",sans-serif;letter-spacing:.005em;text-transform:uppercase;color:#F2EDE3}' +
          '.pk-mk.lu .lhk em{font-style:normal;color:#F2CF62}' +
          '.pk-mk.lu .lph{position:relative}.pk-mk.lu .lph.on{min-height:330px;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:18px;background:#211C1D center 40%/cover no-repeat}' +
          '.pk-mk.lu .lph.on:before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(33,28,29,.55),rgba(33,28,29,.15) 35%,rgba(33,28,29,.85) 78%,#211C1D)}' +
          '.pk-mk.lu .lph>*{position:relative}.pk-mk.lu .lph.on .lhk{padding-top:0}' +
          '.pk-mk.lu .lml{padding:14px 22px 6px;font:600 14px/1.4 "Bricolage Grotesque",system-ui,sans-serif;color:#A89F92}.pk-mk.lu .lml b{color:#CFC7B8;font-weight:700}';
        root.appendChild(st);
      }
    }
    [].forEach.call(d.querySelectorAll('.tl'), function (b) {
      b.onclick = function (e) { e.stopPropagation(); var x = L[+b.getAttribute('data-i')]; if (x && x.el && x.el.click) x.el.click(); };
    });
    /* songs for stage videos come from the Watch episodes file */
    if (!WEP) WEP = fetch('lx/watch_eps.json').then(function (r) { return r.json(); }).catch(function () { return null; });
    WEP.then(function (w) {
      if (!w || !w.e) return;
      var SG = {};
      w.e.forEach(function (e) { if (e[1]) SG[e[0]] = e[1]; });
      [].forEach.call(d.querySelectorAll('.tl'), function (b) {
        var em = b.querySelector('.sg'), s2 = SG[b.getAttribute('data-u')];
        if (em && s2) em.textContent = '\u201c' + s2 + '\u201d';
      });
    });
    ph.insertBefore(d, ph.firstChild);
    /* Dec 18 15:40 (Zale: "you lost your story big headline, the hook, and we need this"): the hook leads the story again */
    try {
      var hkE = root.querySelector('.ap2f-hook'), stE = root.querySelector('.ap2f-story');
      if (hkE && stE && stE.parentNode) { hkE.classList.add('pk-hk'); stE.parentNode.insertBefore(hkE, stE); }
      /* Dec 18 16:32 (Zale + design ruling): the story shows its opening paragraph, then "Read more" opens the middle and the ending */
      var sps = stE ? stE.querySelectorAll(':scope > p') : [];
      if (sps.length > 1 && !stE.querySelector('.pk-rm')) {
        stE.classList.add('pk-cl');
        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'pk-rm';
        rm.textContent = 'Read more';
        rm.onclick = function (e) { e.stopPropagation(); stE.classList.remove('pk-cl'); rm.remove(); };
        sps[0].insertAdjacentElement('afterend', rm);
      }
      var slA = (root.querySelector('[data-aplay]') || { getAttribute: function () { return ''; } }).getAttribute('data-aplay');
      if (hkE) wep().then(function (w) {
        var hk2 = (w && w.line && slA && w.line[slA]) || hkE.textContent.trim(), m2 = /^(.+?[.!?])\s+(.+)$/.exec(hk2);
        hkE.innerHTML = m2 ? esc(m2[1]) + ' <em>' + esc(m2[2]) + '</em>' : esc(hk2);
      });
    } catch (e) {}
    /* each Pickathon year in the timeline: one gold line that plays that year */
    [].forEach.call(root.querySelectorAll('li.ap2-s'), function (li) {
      var y = li.getAttribute('data-sy'), xs = L.filter(function (x) { return x.y === y; });
      var st = xs.filter(function (x) { return !/session/i.test(x.a); }).map(function (x) { return x.a; }), ss = xs.length - st.length;
      var c = document.createElement('button');
      c.type = 'button';
      c.className = 'pk-yl';
      c.innerHTML = 'Pickathon ' + esc(y) + ' <u>\u00b7 Play</u><span>' + esc(st.join(', ') + (ss ? (st.length ? ' and ' : '') + ss + ' session' + (ss > 1 ? 's' : '') : '')) + '</span>';
      c.onclick = function (e) { e.stopPropagation(); if (xs[0] && xs[0].el && xs[0].el.click) xs[0].el.click(); };
      li.appendChild(c);
    });
    /* the timeline opens closed, through their first Pickathon */
    var tl = root.querySelector('.ap2-line-l');
    if (tl && tl.querySelector('li.ap2-s')) {
      /* the timeline feed fills in after this, so the cut is a style: every row after their first Pickathon hides */
      var firstS = tl.querySelector('li.ap2-s'), hid = firstS && firstS.nextElementSibling ? 1 : 0;
      if (hid) {
        tl.classList.add('pk-tlc');
        var sb = document.createElement('button');
        sb.type = 'button';
        sb.className = 'pk-tlall';
        sb.textContent = 'See the whole timeline';
        sb.onclick = function (e) { e.stopPropagation(); tl.classList.remove('pk-tlc'); sb.remove(); };
        tl.parentNode.insertBefore(sb, tl.nextSibling);
      }
    }
    if (root.host && !root.host.classList.contains('pk-lnk')) root.host.classList.add('pk-lnk');
    if (!mh.classList.contains('pk-lnk')) mh.classList.add('pk-lnk');
  }

  /* Dec 21 15:30-15:47 (Zale: the artist page "doesn't have the same polish"; mock artist_page_phone_dec21_draft1): on the phone the
     act's notes read like the desktop card. "About <act>", the one-line headline over the story, then the facts: the Pickathon years,
     the places they played with each place's mark (two lines at most, however many summers), Follow in the one round style, and Watch
     all beside Listen as one row. The timeline and If you like follow as before. */
  var ABS = { 'mt hood stage': 'mountain_stage', 'mt. hood stage': 'mountain_stage', 'mountain stage': 'mountain_stage', 'mountain view stage': 'mountain_stage', 'mountain view': 'mountain_stage', 'mt hood': 'mountain_stage', 'starlight': 'starlight_stage', 'treeline': 'treeline_stage', 'woods': 'woods_stage', 'lucky': 'lucky_barn', 'the slab': 'slab', 'the edge': 'edge', 'on the farm': 'on_the_farm', 'on the farm sessions': 'on_the_farm' };
  /* Zale Dec 21 15:36: Listen remembers the visitor's music app. The first tap asks once (the sitewide chooser), every tap after opens
     the act's Pickathon year playlist in that app, and the button carries that app's mark. With no year playlist the act's own link opens */
  var LSV = { sp: 'Spotify', am: 'Apple Music', yt: 'YouTube Music', az: 'Amazon Music', td: 'Tidal' };
  var LSI = {
    sp: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">' + DKI.spotify + '</svg>',
    am: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M17 3.2v11.3a3 3 0 1 1-1.6-2.7V7.4L9.6 8.6v7.9a3 3 0 1 1-1.6-2.7V5.6z"/></svg>',
    yt: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 8.3v7.4l6-3.7z" fill="currentColor"/></svg>',
    az: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
    td: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 6l3 3-3 3-3-3zM6 6l3 3-3 3-3-3zM18 6l3 3-3 3-3-3zM12 12l3 3-3 3-3-3z"/></svg>'
  };
  var lsPL = null;
  function lsData() { if (!lsPL) lsPL = fetch('data.json').then(function (r) { return r.json(); }).then(function (d) { return (d && d.playlists) || {}; }).catch(function () { return {}; }); return lsPL; }
  function lsSvc() { try { return localStorage.getItem('pk-svc') || ''; } catch (x) { return ''; } }
  function lsYearPl(PL, yrs) {
    var by = {}; if (PL.main) { var my = (/(\d{4})/.exec(PL.main.n || '') || [])[1]; if (my) by[my] = PL.main; }
    (PL.past || []).forEach(function (q) { var y = String(q.y || ''); if (y && !by[y] && /lineup|artists/i.test(q.n || '')) by[y] = q; });
    var ys = (yrs || []).map(String).filter(function (y) { return by[y]; }).sort();
    return ys.length ? by[ys[ys.length - 1]] : null;
  }
  function lsPaint(ls) {
    var v = lsSvc(), ic = LSI[v], sv = ls.querySelector('svg');
    if (ic && sv) { var t = document.createElement('i'); t.innerHTML = ic; sv.replaceWith(t.firstChild); }
    if (v) ls.setAttribute('aria-label', 'Listen on ' + LSV[v]);
  }
  function lsWire(ls, yrs) {
    if (ls._dsLs) return; ls._dsLs = 1; lsPaint(ls);
    ls.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var own = ls.getAttribute('href') || '';
      var go = function (v) {
        lsPaint(ls);
        lsData().then(function (PL) {
          var P = lsYearPl(PL, yrs), u = (P && (P[v] || P.sp)) || own;
          if (!u) return;
          if (window.__pkOpenMusic) window.__pkOpenMusic(u); else window.open(u, '_blank', 'noopener');
        });
      };
      if (window.__pkWithSvc) window.__pkWithSvc(go); else go('sp');
    }, true);
  }
  /* Zale Dec 22 00:17: the band's style words sit on the title card under the name and song, as on desktop; the liner notes don't repeat them */
  /* the title's height follows what it holds, so the notes always start right under it */
  function gbFit() { var g = GB.el, c = g && g.querySelector('.ds-gcard'); if (c && c.offsetHeight) g.style.setProperty('--gb-h', (c.offsetHeight + 24) + 'px'); }
  function gbStyle(root) {
    try {
      var g = GB.el; if (!g) return;
      var el = g.querySelector('.ds-gsty');
      var k = root && root.querySelector('.ap2f-k'), tx = k ? (k.textContent || '').trim() : '';
      if (el) { el.textContent = tx; gbFit(); }
      if (k) k.style.display = 'none';
    } catch (x) {}
  }
  /* ONE ARTIST BODY (Zale Dec 22 16:57; drawn Dec 21, "artist page phone" and picture 4). Whatever feed an act has, the notes always read:
     headline, story and Read more, At Pickathon, Played, Follow, Watch all and Listen, The road so far, timeline, If you like.
     A part with nothing to say is not there; nothing ever changes place. One headline heads the story; a second, different one heads the road. */
  function phAbout(root, html, host) {
    try { gbStyle(root); } catch (x) {}
    var S = root.querySelector('section.ap2'), top = root.querySelector('.ap2-top');
    if (!S || !top || root.querySelector('.ds-ab')) return;
    var F = dcParse(html), E = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var nm = ((root.querySelector('.ap2-htx h1') || {}).textContent || '').trim();
    var st = document.createElement('style'); st.textContent =
      '.ds-ab-h:not(#pkz#pkz){margin:6px 0 10px!important;font:800 22px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;color:#F2EDE3!important;letter-spacing:-.005em!important;text-transform:none!important}' +
      '.ds-ab-f{margin:16px 0 0;border-top:1px solid #5A5254}' +
      '.ds-ab-r{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;padding:13px 0;border-bottom:1px solid #5A5254}' +
      '.ds-ab-r>b{flex:none;padding-top:3px;font:800 12px/1.2 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#9E968C}' +
      '.ds-ab-r>span{text-align:right;font:600 15px/1.35 "Bricolage Grotesque",system-ui,sans-serif;color:#F2EDE3}' +
      '.ds-ab-pl{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:7px 14px;max-width:74%}' +
      '.ds-ab-pl i{display:inline-flex;align-items:center;gap:6px;font-style:normal;white-space:nowrap}.ds-ab-pl img{width:22px;height:22px;object-fit:contain}' +
      '.ds-ab-fo{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;padding:13px 0 0}.ds-ab-fo>b{flex:1 0 auto;font:800 12px/1.2 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#9E968C}' +
      '.ds-ab-fo a.ap2-sc:not(#pkz){width:40px!important;height:40px!important;min-width:40px;border-radius:50%!important;box-shadow:inset 0 0 0 1px #5A5254!important;border:0!important;background:transparent!important;display:grid!important;place-items:center!important;color:#F2EDE3!important;margin:0!important;padding:0!important}' +
      '.ds-ab-fo a.ap2-sc svg{width:18px!important;height:18px!important}' +
      '.ds-ab-b{display:flex;gap:10px;margin:20px 0 30px}'+'.ap2f-tk.ds-ab-rd{padding-top:22px;border-top:1px solid #5A5254}' + '.ds-ab-b{display:flex}.ds-ab-b>*:not(#pkz){flex:1 1 0!important;min-width:0!important;height:50px!important;margin:0!important;border-radius:25px!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;font:700 15px/1 "Bricolage Grotesque",system-ui,sans-serif!important;text-transform:none!important;letter-spacing:0!important;padding:0 12px!important;white-space:nowrap}' +
      '.ds-ab-b .ap2f-all:not(#pkz){background:#F2CF62!important;color:#1E1A1C!important;border:0!important}.ds-ab-b .ap2f-all svg{fill:#1E1A1C!important}' +
      '.ds-ab-b .ap2f-ls:not(#pkz){background:transparent!important;color:#F2EDE3!important;border:0!important;box-shadow:inset 0 0 0 1.5px #F2EDE3!important}' +
      '.ap2f-fol.ds-ab-moved,.ap2f-act.ds-ab-moved{display:none!important}' +
      '.ds-ab{display:block;padding:2px 0 0}.ds-ab-h:not(#pkz#pkz){margin:6px 0 10px!important}.ds-ab .ap2f-story{margin:0!important;padding:0!important}.ds-ab .ap2f-story:empty{display:none}' +
      '.ds-ab>.ds-ab-f:first-child{margin-top:4px;border-top:0}.ds-ab-f:empty{display:none}.ds-ab-old:not(#pkz#pkz#pkz#pkz){display:none!important}' +
      '.ds-ab-rh:not(#pkz#pkz){margin:6px 0 24px!important;font:800 22px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;color:#F2EDE3!important;letter-spacing:-.005em!important;text-transform:none!important}.ap2f-tk.ds-ab-rd:not(#pkz#pkz){display:block!important;margin:30px 0 6px!important;padding:24px 0 0!important}.ds-ab-b:not(#pkz){margin:20px 0 0!important}.ds-ab .ap2f-more>p{margin:12px 0 0}.ap2f-tk.ds-ab-rd.solo:not(#pkz#pkz){margin-bottom:22px!important}';
    root.appendChild(st);
    var B = document.createElement('div'); B.className = 'ds-ab'; top.parentNode.insertBefore(B, top);
    /* 1 and 2: headline and story */
    var story = root.querySelector('.ap2f-story');
    if (!story) {   /* a DJ, a class or a dinner carries its words as a short bio */
      story = document.createElement('div'); story.className = 'ap2f-story';
      var bio = [].slice.call(S.querySelectorAll('.pv-bio')), rest = [];
      bio.forEach(function (p, k) { p.className = ''; if (k) rest.push(p); else story.appendChild(p); });
      /* the first timelines carried the story as paragraphs on the line: it belongs up here */
      if (!bio.length) [].forEach.call(S.querySelectorAll('ol.ap2-line-l>li.ap2-b'), function (li, k) { [].slice.call(li.querySelectorAll('p')).forEach(function (p) { if (story.firstChild) rest.push(p); else story.appendChild(p); }); li.remove(); });
      if (rest.length) { var dt = document.createElement('details'); dt.className = 'ap2f-more'; dt.innerHTML = '<summary><span class="o">Read more</span><span class="c">Show less</span></summary>'; rest.forEach(function (p) { dt.appendChild(p); }); story.appendChild(dt); }
      var ol0 = S.querySelector('.pv-ol'); if (ol0) { var sy = GB.el && GB.el.querySelector('.ds-gsty'); if (sy && !(sy.textContent || '').trim()) { sy.textContent = ol0.textContent.trim(); gbFit(); } ol0.classList.add('ds-ab-old'); }
    }
    B.appendChild(story);
    /* 3: the facts */
    var f = document.createElement('div'); f.className = 'ds-ab-f'; var h = '';
    var yrs = F.years.filter(function (y, k) { return y && F.years.indexOf(y) === k; }), stg = F.stages.slice();
    var pls = S.querySelector('.ap2-pls');
    if (pls) {   /* an older feed names its years and places only in its set list */
      if (!yrs.length) { yrs = ((pls.querySelector('.ap2-plk') || {}).textContent || '').match(/\b(?:19|20)\d\d\b/g) || []; if (!yrs.length) { var sy2 = PH.k && /-y(\d{4})$/.exec(PH.k); if (sy2) yrs = [sy2[1]]; } }
      if (!stg.length) [].forEach.call(pls.querySelectorAll('.ap2-pr[data-sstage]'), function (r) { var n = r.getAttribute('data-sstage'); if (n && stg.indexOf(n) < 0) stg.push(n); });
    }
    h = stampHtml(yrs, F.sets, stg);
    if (h) { var stc = document.createElement('style'); stc.textContent = STAMP_CSS; root.appendChild(stc); f.classList.add('stf0'); }
    f.innerHTML = h; stampWire(f, function (y) { return S.querySelector('li.ap2-s[data-sy="' + y + '"]'); });
    var soc = root.querySelectorAll('.ap2f-fol .ap2-sc,.ap2-soc a.ap2-sc');
    if (soc.length) { var fo = document.createElement('div'); fo.className = 'ds-ab-fo stf'; fo.setAttribute('role', 'group'); fo.setAttribute('aria-label', 'Follow'); [].forEach.call(soc, function (a) { var t = a.querySelector('span'); if (t) { a.setAttribute('aria-label', a.getAttribute('aria-label') || t.textContent); t.remove(); } fo.appendChild(a); }); }
    B.appendChild(f);
    /* 4: Watch all and Listen */
    var all = root.querySelector('.ap2f-all'), ls = root.querySelector('.ap2f-ls');
    if (!all) { var pb = root.querySelector('.ap2-hero .ap2-play[data-aplay]'), pn = pb && +((/(\d+)/.exec(pb.textContent) || [])[1] || 0); if (pn > 1) { all = pb; all.className = 'ap2f-all'; all.querySelector('span').textContent = 'Watch all ' + pn; } }
    if (all && +((/(\d+)/.exec(all.textContent) || [])[1] || 2) < 2) { all.classList.add('ds-ab-old'); all = null; }   /* one video: it is the one playing */
    if (all || ls) {
      var b = document.createElement('div'); b.className = 'ds-ab-b';
      if (all) { var sp = all.querySelector('span'); if (sp) sp.textContent = sp.textContent.replace(/\s*videos?$/i, ''); b.appendChild(all); }
      if (ls) { b.appendChild(ls); try { lsWire(ls, yrs); } catch (x) {} }
      B.appendChild(b);
    }
    if (fo) B.appendChild(fo);   /* Watch all and Listen first, then the follow icons, which need no label */
    ['.ap2f-fol', '.ap2f-act', '.ap2-soc', '.ap2-pls'].forEach(function (q) { [].forEach.call(S.querySelectorAll(q), function (e) { e.classList.add('ds-ab-old'); }); });
    /* 5: the road. The label is always there when a timeline is */
    var line = S.querySelector('ol.ap2-line-l'), tk = S.querySelector('.ap2-kick'), hk = S.querySelector('.ap2f-hook'), hx = hk ? (hk.textContent || '').trim() : '';
    if (hk) hk.classList.add('ds-ab-old');
    if (tk) { if (line) { tk.textContent = 'The road so far'; tk.className = 'ap2-kick ap2f-tk ds-ab-rd solo'; } else tk.classList.add('ds-ab-old'); }
    S.classList.add('ap2f');
    try { var lk = host.closest('.nts') || (host.parentNode && host.parentNode.closest && host.parentNode.closest('.nts')); var kp = lk && lk.querySelector(':scope > p.k'); if (kp && nm) kp.textContent = 'About ' + nm; } catch (x) {}
    var heads = function (ti) {
      if (!B.isConnected || B.querySelector('.ds-ab-h')) return;
      var gh = GB.el && GB.el.querySelector('.ds-gcard .ds-ghook'), g1 = gh && (gh.textContent || '').trim(); if (gh) gh.classList.add('s1no');   /* one headline: the card's own line steps in only when the notes have none */
      if (!ti && !hx && g1) hx = g1;
      var t1 = ti || hx; if (t1 && story.firstChild) { var hh = document.createElement('h2'); hh.className = 'ds-ab-h'; hh.textContent = t1; B.insertBefore(hh, B.firstChild); }
      var t2 = ti || !story.firstChild ? hx : ''; if (t2 && t2 !== ti && tk && line) { var h2 = document.createElement('h2'); h2.className = 'ds-ab-rh'; h2.textContent = t2; tk.classList.remove('solo'); tk.parentNode.insertBefore(h2, tk.nextSibling); }
    };
    var sl0 = String(PH.k || '').replace(/^a\//, '').replace(/-y\d{4}$/, '');
    dcTLLoad(sl0).then(function (T) { heads(T && T.story && T.story.title); }, function () { heads(''); });
  }
  function phLnPaint(host, html) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    try { var lnh = host.closest && host.closest('.pk-vo-ln'); if (lnh) lnh.classList.toggle('pk-vo-hasall', String(html).indexOf('ap2f-all') >= 0); } catch (e) {}
    root.innerHTML =
      '<style>' +
      /* Dec 16 (draft 11): on desktop the notes sit on the page black, not a card, so the notes' charcoal follows */
      ((dskOn() || dskMQ()) ? String(LNC).replace(/#2b2829/gi, '#080a07').replace(/43,\s*40,\s*41/g, '8,10,7') + '\n.phone:not(.lu27) section.ap2:not(#pkz),.phone:not(.lu27) .screen>.ap2:not(#pkz){padding-left:0!important;padding-right:0!important}' : LNC) +
      '\n.phone{max-width:none;margin:0;padding:0;min-height:0;background:transparent}.screen{display:block;background:transparent}' +
      '.ap2-hero,.shelf:not(.yl),.shelf.yl .sub,.shelf.yl .seeall,.ap2-next,.ap2:not(.ap2f) .ap2-kick,.cstar,.lx-bk,.ap2-yt i{display:none!important}.ap2-yt{pointer-events:none}' +
      /* Dec 16 (Zale): If you like sits at the foot like Follow: a quiet label, then a row of 4:5 tiles */
      '.shelf.yl{margin:8px 16px 48px!important;padding:24px 0 0!important;border-top:1px solid #3A3436}.shelf.yl .sh-h{padding:0!important;margin:0 0 12px!important}.shelf.yl .kick{display:none!important}.shelf.yl h2{margin:0!important;font:700 14px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;letter-spacing:.14em!important;text-transform:uppercase!important;color:#A39C90!important}.shelf.yl .swipe{padding:0!important;gap:10px!important}.shelf.yl .swipe>.card.tt{width:132px!important;height:165px!important}.shelf.yl .card .cwhen{font:700 12px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;letter-spacing:.08em!important}.shelf.yl .card .cname{font-size:15px!important;line-height:1.1!important}' +
      '.shelf.yl .swipe{gap:14px!important}.shelf.yl a.card.v45:not(#pkz){flex:0 0 160px!important;width:160px!important;height:auto!important;aspect-ratio:auto!important;background:none!important;border-radius:0!important;overflow:visible!important;box-shadow:none!important;display:flex!important;flex-direction:column;justify-content:flex-start}' +'.shelf.yl a.card.v45 .cbody,.shelf.yl a.card.v45 .cstar{display:none!important}.shelf.yl a.card.v45::before,.shelf.yl a.card.v45::after{display:none!important}' +'.shelf.yl a.card.v45 .ph{position:relative;display:block;aspect-ratio:4/5;border-radius:10px;overflow:hidden;background:#15110F}.shelf.yl a.card.v45 .ph img:not(#pkz){position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +'.shelf.yl a.card.v45 .rg{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border:2px solid rgba(242,237,227,.92);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#F2EDE3;background:rgba(0,0,0,.25)}' +'.shelf.yl a.card.v45 .ut{display:block;padding:10px 2px 0;text-align:left}.shelf.yl a.card.v45 .ut i{display:block;margin-bottom:6px;font:800 12px/1.2 "Bricolage Grotesque",system-ui,sans-serif;font-style:normal;letter-spacing:.12em;text-transform:uppercase;color:#E9C75A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +'.shelf.yl a.card.v45 .ut b{display:block;font:400 17px/1.05 "Pickathon 2014",sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}.shelf.yl a.card.v45 .ut em{display:block;margin-top:4px;font:500 14px/1.3 "Bricolage Grotesque",system-ui,sans-serif;font-style:normal;color:#E8E2D6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.shelf.yl a.card.v45 .ut small{display:block;margin-top:3px;font:700 12px/1.3 "Bricolage Grotesque",system-ui,sans-serif;color:#B9B3A6}' +
      '.ap2{padding-top:4px!important}' +
      ':host(.pk-lnm) .ap2f-act{display:none!important}' +
      ':host(.pk-lnk) .ap2f-hook.pk-hk em{font-style:normal;color:#F2CF62}:host(.pk-lnk) .ap2f-story.pk-cl>p~p{display:none!important}:host(.pk-lnk) .pk-rm{display:inline-block;margin:2px 0 6px;padding:0;border:0;background:none;color:#F2CF62;font:700 15px/1.4 "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer}:host(.pk-lnk) .ap2-top{padding-top:0!important;margin-top:0!important}:host(.pk-lnk) .ap2f{padding-top:8px!important}:host(.pk-lnk) .ap2f-hook.pk-hk{display:block!important;margin:0 0 12px!important;font:400 22px/1.12 "Pickathon 2014",sans-serif!important;letter-spacing:.02em!important;text-transform:uppercase!important;color:#F2EDE3!important}' +
      ':host(.pk-lnk) .ap2f-k,:host(.pk-lnk) .ap2-s .ap2-c{display:none!important}.pk-mk{position:relative;margin:0 0 clamp(16px,4.5vw,22px);padding-bottom:clamp(16px,4.5vw,22px);background:linear-gradient(#211C1D 0,#211C1D 400px,#2B2628 820px)}:host(.pk-lnk) .ap2,:host(.pk-lnk) .ap2f,:host(.pk-lnk) .ap2-top{border-top:0!important;box-shadow:none!important}.pk-mk .hero{position:relative;aspect-ratio:1/1.05;overflow:hidden;background:#000}.pk-mk .hero>img{width:100%;height:100%;object-fit:cover;object-position:50% 30%;display:block}.pk-mk .hero:after{content:\"\";position:absolute;inset:0;background:linear-gradient(rgba(14,12,13,.35),transparent 20%,transparent 45%,rgba(33,28,29,.75) 75%,#211C1D)}.pk-mk .hero .t{position:absolute;z-index:2;left:18px;right:18px;bottom:18px}.pk-mk .hero small{display:block;margin:0 0 8px;font:800 13px/1.2 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2EDE3}.pk-mk .hero b{display:block;font:400 40px/.95 "Pickathon 2014",sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}.pk-mk .hero p{margin:10px 0 0;font:500 16px/1.35 "Bricolage Grotesque",system-ui,sans-serif;color:#F2EDE3}.pk-mk .hero u{display:block;margin-top:6px;text-decoration:none;font:700 13px "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.04em;color:#F2CF62}.pk-mk .lh{position:relative;display:flex;justify-content:space-between;align-items:baseline;margin:clamp(16px,4.5vw,22px) 16px 12px;padding-top:clamp(16px,4.5vw,22px);border-top:1px solid rgba(242,237,227,.14)}.pk-mk .lh b{font:700 17px/1.2 \"Bricolage Grotesque\",system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#F2EDE3}.pk-mk .lh small{font:600 14px/1.2 \"Bricolage Grotesque\",system-ui,sans-serif;color:#A89F92}.pk-mk:after{content:\"\";position:absolute;left:16px;right:16px;bottom:0;height:1px;background:rgba(242,237,227,.14)}.pk-mk .row{border:0!important;margin:0!important;display:flex;align-items:flex-start;gap:12px;overflow-x:auto;scrollbar-width:none;padding:0 16px}.pk-mk .row::-webkit-scrollbar{display:none}.pk-mk .tl{flex:0 0 150px;width:150px;min-width:0;padding:0;margin:0;border:0;background:none;text-align:left;color:inherit;cursor:pointer}.pk-mk .tl.ny{margin-left:22px}.pk-mk .tl .p{position:relative;display:block;aspect-ratio:4/5;border-radius:10px;overflow:hidden;background:#000}.pk-mk .tl .p img{width:100%;height:100%;object-fit:cover;display:block}.pk-mk .tl .rg{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;box-sizing:border-box;border-radius:50%;border:2.5px solid rgba(255,255,255,.95);background:rgba(21,17,15,.35)}.pk-mk .tl .rg:after{content:\"\";position:absolute;left:15px;top:10.5px;border-left:13.5px solid rgba(255,255,255,.95);border-top:8.5px solid transparent;border-bottom:8.5px solid transparent}.pk-mk .tl .sr{display:flex;align-items:center;gap:8px;margin-top:10px}.pk-mk .tl .sr .mk{width:24px;height:24px;flex:none;background:#F2CF62;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}:host(.pk-lnk) .ap2-ser{display:none!important}.pk-mk .tl .sr span{flex:1 1 0;min-width:0;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font:800 12px/1.2 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#E9C75A}.pk-mk .tl .sg{display:block;margin-top:6px;font:500 14px/1.3 "Bricolage Grotesque",system-ui,sans-serif;font-style:normal;color:#F2EDE3}.pk-mk .tl .sg:empty{display:none}.pk-mk .tl small{display:block;margin-top:4px;font:700 12px "Bricolage Grotesque",system-ui,sans-serif;color:#A89F92}.pk-mk .tl .p:before{content:"";position:absolute;z-index:1;left:0;right:0;top:0;height:44px;background:linear-gradient(rgba(0,0,0,.45),transparent);pointer-events:none}.pk-mk .tl .p .yr:not(#pkz){border:0!important;background:none!important;box-shadow:none!important;padding:0!important;margin:0!important;width:auto!important;height:auto!important;border-radius:0!important;display:block!important;position:absolute;z-index:2;left:10px;top:9px;font:700 13px \"Bricolage Grotesque\",system-ui,sans-serif;letter-spacing:.04em;color:#F2EDE3;text-shadow:0 1px 3px rgba(0,0,0,.5)}.pk-yl{display:block;width:100%;padding:9px 0 22px 4px;min-height:44px;border:0;background:none;text-align:left;cursor:pointer;font:700 15px/1.35 "Bricolage Grotesque",system-ui,sans-serif;color:#F2CF62}.pk-yl u{text-decoration:none;font-weight:800}.pk-yl span{display:block;margin-top:3px;font:500 14px/1.35 "Bricolage Grotesque",system-ui,sans-serif;color:#CFC7B8}.ap2-line-l.pk-tlc>li.ap2-s~li{display:none!important}.ap2-line-l.pk-tlc{-webkit-mask-image:linear-gradient(#000 75%,transparent);mask-image:linear-gradient(#000 75%,transparent)}.pk-tlall{display:block;margin:4px 0 8px;padding:12px 18px;border:1.5px solid rgba(242,237,227,.55);border-radius:999px;background:none;color:#F2EDE3;font:700 14px "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer}' +
      /* Dec 17 16:37 (Zale: "those icons are not centered on the timeline"): every marker (events, rooms, the year badges, Today) sits
         dead center on the line, in every story; the feed's own rules had the markers 7px left of it */
      '.ap2-line-l>li>.ap2-mk:not(#pkz),.ap2-line-l>li>.ap2-ic:not(#pkz),.ap2-line-l>li>.ap2-dm:not(#pkz),.ap2-line-l>li>.ap2-awi:not(#pkz){left:-26px!important}' +
      /* and the date beside each marker is centered on it: a year alone, or month over year */
      '.ap2-line-l>li.ap2-m>.ap2-md:not(#pkz){top:3px}.ap2-line-l>li.ap2-m>.ap2-md:has(small):not(#pkz){top:-5px}' +
      /* Dec 15 (design_studio-247 #2, #4): no circle back to the page you came from, and Share only on the video corner */
      '.ap2-pr small{display:none!important}.ap2-pr{pointer-events:none;cursor:default}.ap2-shr,.ap2-share{display:none!important}</style><div class="phone' + (shm && shm.key === 'lu27' ? ' lu27' : '') + '">' +   /* Dec 13: the 2027 lineup holds back hidden-stage sets */
      html.replace(/<script[\s\S]*?<\/script>/g, '') +
      '</div>';
    try { phTLMerge(root, PH.k, html); } catch (e) {}
    try {
      var lnh0 = host.closest && host.closest('.pk-vo-ln'), mh = lnh0 && lnh0.querySelector('.pk-vo-lnh.mast');
      if (mh) {
        var hk0 = root.querySelector('.ap2f-hook'), me0 = root.querySelector('.ap2-meta'), al0 = root.querySelector('.ap2f-all span');
        mh.querySelector('.mh').textContent = hk0 ? hk0.textContent.trim() : '';
        mh.querySelector('.mm').textContent = me0 ? me0.textContent.replace(/\s*\u00b7\s*\d+ videos?$/i, '').trim() : '';
        var wa0 = mh.querySelector('.wa'), n0 = al0 ? (/(\d+)/.exec(al0.textContent) || [])[1] : '';
        if (wa0) { wa0.hidden = !n0; wa0.querySelector('u').textContent = n0 ? 'Watch all ' + n0 + ' videos' : ''; }
        if (root.host) root.host.classList.add('pk-lnm');
      }
    } catch (e) {}
    /* Dec 18 13:44 (Zale, liner notes draft 5 "Build it"): on the phone the notes open on one big photo that carries the header (style,
       name, one line, the Pickathon years); under it "Their Pickathon", one tile per listing, oldest first, each the place or series
       mark and name, the song in quotes, the year (no times, no badges; a gap where the year changes; no two tiles share a picture);
       the timeline opens closed through their first Pickathon, each Pickathon year one gold line that plays it */
    try { if (!dcOn() && mh) phLnShelf(root, mh); } catch (e) {}
    try { if (!dcOn()) phAbout(root, html, host); } catch (e) {}
    /* Dec 18 12:16 (Zale: the If you like videos "don't follow any of your style guides"): each one becomes the site's one video tile,
       4:5 photo clean, then under it the series where they were filmed, the band, their song in quotes, the summer */
    try {
      var ylc = root.querySelectorAll('.shelf.yl a.card');
      if ([].some.call(ylc, function (c) { return !c.querySelector('.ggt'); })) {
        if (!WEP) WEP = fetch('lx/watch_eps.json').then(function (r) { return r.json(); }).catch(function () { return null; });
        WEP.then(function (W) {
          var AI = {};
          if (W && W.ar) W.ar.forEach(function (a, k) { var nk = String(a[0] || '').toLowerCase(); if (!(nk in AI)) AI[nk] = k; });
          [].forEach.call(ylc, function (c) {
            if (c.classList.contains('v45') || c.querySelector('.ggt')) return;   /* Dec 25 22:42 (Zale): the band and year showed twice; the words stay on the photo, as on the computer */
            var an = c.getAttribute('data-an') || '', ay = c.getAttribute('data-ay') || '', ser = '', song = '';
            var ai = AI[an.toLowerCase()];
            if (W && ai != null) {
              var best = null;
              W.e.forEach(function (e) {
                if (e[4] !== ai) return;
                var sc = (String(e[2]) === ay ? 4 : 0) + (/Stage|Barn|Windmill|Paddock|Grove|Cherry/i.test((W.sh[e[3]] || {}).t || '') ? 2 : 0) + (e[1] ? 1 : 0);
                if (!best || sc > best.sc) best = { sc: sc, e: e };
              });
              if (best) { ser = ((W.sh[best.e[3]] || {}).t || '').replace(/\s+(Sessions|Series)$/i, ''); if (/^[\s_\-]*$/.test(ser)) ser = ''; song = best.e[1] && !/^pt\.? ?\d+$/i.test(best.e[1]) ? best.e[1] : ''; if (!ay) ay = String(best.e[2] || ''); }
            }
            /* Dec 21 15:30 (Zale: the If you like tiles showed black boxes): a card that already carries its photo frame keeps it; only
               a bare photo gets a frame, so no tile ever shows an empty one */
            var img = c.querySelector(':scope > img'), ph0 = c.querySelector(':scope > .ph'), ph = ph0 || document.createElement('span');
            ph.className = 'ph';
            if (img && !ph0) ph.appendChild(img);
            [].forEach.call(c.querySelectorAll(':scope > .ph'), function (x) { if (x !== ph && !x.querySelector('img')) x.remove(); });
            if (!ph.querySelector('.rg')) ph.insertAdjacentHTML('beforeend', '<span class="rg" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><g data-pki="play_solid" fill="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg></span>');
            if (!ph0) c.insertBefore(ph, c.firstChild);
            var ut = document.createElement('span'), e2 = function (t, cl, x) { var z = document.createElement(t); if (cl) z.className = cl; z.textContent = x; return z; };
            ut.className = 'ut';
            ut.appendChild(e2('i', '', ser || (ay ? 'Pickathon ' + ay : '')));
            ut.appendChild(e2('b', '', an));
            ut.appendChild(e2('em', '', song ? '\u201c' + song + '\u201d' : '\u00a0'));
            if (ser && ay) ut.appendChild(e2('small', '', 'Pickathon ' + ay));
            c.appendChild(ut);
            c.classList.add('v45');
          });
        });
      }
    } catch (e) {}
    if (!document.querySelector('link[href="lx/fonts.css"]')) {
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = 'lx/fonts.css';
      document.head.appendChild(l);
    }
    root.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      var shb = t.closest('[data-ashare]');
      if (shb) {
        e.preventDefault();
        e.stopPropagation();
        lnShare(shb);
        return;
      }
      var jr = t.closest('.ap2-pr[data-sday]');
      if (jr) {
        e.preventDefault();
        e.stopPropagation();
        if (host._onSet) {
          var cb = host._onSet;
          lsClose(true);
          cb(jr.getAttribute('data-sday') || '', jr.getAttribute('data-sstart') || '', jr.getAttribute('data-sstage') || '');
          return;
        }
        if (LS.on && LS.host === host) lsClose(true);
        lnJump(jr);
        return;
      }
      var ap = t.closest('[data-aplay]');
      if (ap && window.__pkArtistPlay) {
        e.preventDefault();
        e.stopPropagation();
        sessMuted = false;
        if (LS.on && LS.host === host) lsClose(true);
        phLiner(false);
        phFrom();
        window.__pkArtistPlay(ap.getAttribute('data-aplay'), ap.getAttribute('data-ay') || '', ap.getAttribute('data-u') || '', ap.getAttribute('data-sn') || '');
        return;
      }
      /* Dec 16 (Zale): "If you like" at the foot of the notes: tapping an act plays that act's series */
      var yc = t.closest('.shelf.yl .card[data-art]');
      if (yc && window.__pkArtistPlay) {
        e.preventDefault();
        e.stopPropagation();
        phLiner(false);
        phFrom();
        window.__pkArtistPlay(yc.getAttribute('data-art'), yc.getAttribute('data-ay') || '', '', '');
        return;
      }
      var a = t.closest('a[href="#"],[data-go]');
      if (a) e.preventDefault();
    });
  }
  /* swipe the video down: it docks small above the tab bar and keeps playing; tap it to come back */
  /* Zale Dec 21 16:24 (design_home-339): the small player never covers the tab bar. It sits right above it on every page and follows
     it as pages change; each page gets room at its end so nothing hides behind it. On Tickets it is hidden and the music plays on
     (our own Vimeo films; YouTube is already paused while small, its rule). */
  function dkTabH() {
    var tb = 0, H = window.innerHeight;
    try {
      [].forEach.call(document.querySelectorAll('nav[aria-label="App"]'), function (n) {
        var r = n.getBoundingClientRect(), cs = getComputedStyle(n);
        if (r.height > 0 && r.top > H / 2 && cs.visibility !== 'hidden' && +cs.opacity > 0.05) tb = Math.max(tb, H - r.top);
      });
      if (!tb && document.elementsFromPoint) {
        var L = document.elementsFromPoint(window.innerWidth / 2, H - 3);
        for (var k = 0; k < L.length; k++) {
          var el = L[k]; if (o && (el === o || o.contains(el))) continue;
          var f = el; while (f && f !== document.body && getComputedStyle(f).position !== 'fixed') f = f.parentElement;
          if (f && f !== document.body && !(o && o.contains(f))) { var rr = f.getBoundingClientRect(); if (rr.top > H / 2) tb = Math.max(0, H - rr.top); }
          break;
        }
      }
    } catch (e) {}
    return Math.min(tb, 140);
  }
  var dkT = 0;
  function dkTab() {
    if (!o) return;
    var on = o.classList.contains('pk-vo-dock') && !o.classList.contains('pk-vo-idle') && !dskMQ();
    var HT = document.documentElement;
    var tk = /^#\/tickets/.test(location.hash || '') || HT.classList.contains('pk-tkframe');   /* the Tickets steps, or Home's ticket frame */
    __dsT(HT, 'ds-dk', on && !tk); __dsT(HT, 'ds-dk-tk', on && tk);
    if (!on) { clearInterval(dkT); dkT = 0; return; }
    /* while the tabs are sunk or still rising, the bar keeps the place it had above them, so both land together */
    var tb = tk || HT.classList.contains('pk-tkback') ? parseFloat(o.style.getPropertyValue('--pkTab')) || 0 : dkTabH();
    if (o.style.getPropertyValue('--pkTab') !== tb + 'px') o.style.setProperty('--pkTab', tb + 'px');
    HT.style.setProperty('--ds-dkb', (s1On() ? 82 : o.getBoundingClientRect().height + 16) + 'px');   /* one shelf: the player fills the screen, only its bar (66 + 16) takes room */
    if (!dkT) dkT = setInterval(dkTab, 600);
  }
  window.__dsDkTab = dkTab;
  window.addEventListener('hashchange', function () { setTimeout(dkTab, 60); setTimeout(dkTab, 500); });
  (function () {
    if (document.getElementById('ds-dk-css')) return;
    var st = document.createElement('style'); st.id = 'ds-dk-css';
    st.textContent = 'html.ds-dk #root main::after{content:"";display:block;height:var(--ds-dkb,100px);pointer-events:none}' +
'@media (max-width:899px){.pk-vo.pk-vo-dock:not(#pkz#pkz#pkz){transition:translate .38s cubic-bezier(.32,.72,.2,1),visibility 0s!important}}' +
      'html.ds-dk-tk .pk-vo.pk-vo-dock:not(#pkz#pkz#pkz),html.pk-tkframe .pk-vo.pk-vo-dock:not(#pkz#pkz#pkz){visibility:hidden!important;pointer-events:none!important}' +
      '@media (max-width:899px){html.ds-dk-tk .pk-vo.pk-vo-dock:not(#pkz#pkz#pkz),html.pk-tkframe .pk-vo.pk-vo-dock:not(#pkz#pkz#pkz){translate:0 calc(100% + var(--pkTab,0px) + 16px);transition:translate .38s cubic-bezier(.4,0,.7,.4),visibility 0s .38s!important}}' +
      '@media (prefers-reduced-motion:reduce){.pk-vo.pk-vo-dock:not(#pkz#pkz#pkz){transition:none!important}}';
    document.head.appendChild(st);
  })();
  function phDock(on) {
    if (!o) return;
    var was = o.classList.contains('pk-vo-dock');
    if (on === was) return;
    if (on) {
      phSheet(false);
      phLiner(false);
      var mi = o.querySelector('.pk-vo-mini .up');
      if (mi && PH.M) {
        mi.textContent = '';
        mi.appendChild(phEl('b', '', PH.M.a || ''));
        mi.appendChild(phEl('span', '', PH.M.song || (shm && shm.show) || ''));
      }
      o.classList.add('pk-vo-dock');
      dkTab();
      o.setAttribute('aria-modal', 'false');
      unlock();
      /* Dec 15 (video rules, Zale OK 20:00): YouTube may not play smaller than 200 x 200, so the small player pauses it and shows our
         still; opening the player again plays on. Our own Vimeo videos keep playing small. */
      PH.dkYT = false;
      if (fr && fr._k === 'y' && fr.contentWindow) {
        try { fr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*'); } catch (x) {}
        PH.dkYT = !PH.paused;
        PH.paused = true;
        if (covEl) { clearTimeout(covT); covEl._lift = 0; covEl.classList.add('on'); covEl.classList.remove('pz'); }
        phPPsync();
        if (mi) { var sp0 = mi.querySelector('span'); if (sp0) sp0.textContent = 'Paused \u00b7 tap to play'; }
      }
      if (S1) { try { o.style.setProperty('--sy', s1H() + 'px'); s1Fit(); setTimeout(s1Fit, 60); } catch (x) {} }
      if (S1 && fr && fr._k === 'y') { gbIcons(false); setTimeout(function () { if (o && o.classList.contains('pk-vo-dock') && PH.paused) gbIcons(false); }, 400); }   /* paused on the way down: the bar shows Play */
    } else {
      o.classList.remove('pk-vo-dock');
      setTimeout(dkTab, 0);
      o.setAttribute('aria-modal', 'true');
      if (PH.dkYT) { PH.dkYT = false; covResume(); }
      else if (fr && fr._k === 'y' && covEl && covEl.classList.contains('on') && !covEl.classList.contains('pz')) covEl.classList.add('pz');
      if (!sv && !o.classList.contains('pk-vo-idle')) lock();
      setTimeout(phVH, 50);
    }
  }
  window.addEventListener(
    'keydown',
    function (e) {
      if (!phOn() || e.key !== 'Escape') return;
      if (PH.ss && PH.ss.classList.contains('open')) phSheet(false);
      else if (PH.ln && PH.ln.classList.contains('open')) phLiner(false);
      else if (o.classList.contains('pk-vo-dock')) return;
      else return;
      e.preventDefault();
      e.stopPropagation();
    },
    true
  );
  window.addEventListener('resize', function () {
    if (!o || o.classList.contains('pk-vo-idle') || !shm) return;
    /* Dec 24 (Zale 01:52, iPhone: "a flash of a gallery ... several jerks"): a phone turned sideways keeps the card it had. The film
       covers the screen (pk-vo-land) and nothing is rebuilt, so it does not restart; upright again, the cover comes off. */
    var land = window.innerHeight <= 520 && window.innerWidth > window.innerHeight && !o.classList.contains('pk-vo-dock') && (phOn() || o.classList.contains('pk-vo-land'));
    if (land) { if (!o.classList.contains('pk-vo-land')) { landCss(); o.classList.add('pk-vo-land'); document.documentElement.classList.add('pk-vo-landing'); } return; }
    if (o.classList.contains('pk-vo-land')) { o.classList.remove('pk-vo-land'); document.documentElement.classList.remove('pk-vo-landing'); }
    var want = phAny(), dw = want && dskMQ();
    if (dw !== dskOn()) {
      o.classList.toggle('pk-vo-dsk', dw);
      if (dw) dskCss();
      if (dw) { phDock(false); phSheet(false); if (PH.k) phLiner(true); }
      else phLiner(false, 1);
    }
    /* Dec 14 01:52 (Zale): a minimized video stays minimized when the phone turns sideways (no jump to full screen) */
    if (!want && o.classList.contains('pk-vo-dock') && window.innerHeight <= 520) return;
    if (want !== phOn()) {
      if (!want) {
        phDock(false);
        phSheet(false);
        phLiner(false);
      }
      o.classList.toggle('pk-vo-ph', want);
      epList();
    }
    phVH();
  });
  function landCss() {
    if (document.getElementById('pk-vo-land-css')) return;
    var st = document.createElement('style'); st.id = 'pk-vo-land-css';
    st.textContent = '.pk-vo.pk-vo-land .pk-vo-fr{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;border-radius:0!important;transform:none!important;aspect-ratio:auto!important;z-index:2147483000!important;background:#000!important}' +
      '.pk-vo.pk-vo-land .pk-vo-fr>video,.pk-vo.pk-vo-land .pk-vo-fr>iframe{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;object-fit:contain!important}' +
      'html.pk-vo-landing .pk-gbm,html.pk-vo-landing .pk-gbc{visibility:hidden!important}';
    document.head.appendChild(st);
  }
  function linkCap(a) {
    var l = a.getAttribute('data-cap') || '';
    if (l) return l;
    var raw = a.getAttribute('aria-label') || a.getAttribute('title') || '',
      tx = (a.textContent || '') + ' ' + raw,
      y = (tx.match(/Pickathon\s+((?:19|20)\d\d)/) || tx.match(/\b((?:19|20)\d\d)\b/) || [])[1];
    l = raw
      .replace(/\s*\(opens[^)]*\)\s*$/i, '')
      .replace(/^\s*(?:Watch\s+)?from\s+Pickathon\s+(?:19|20)\d\d\s*:\s*/i, '')
      .replace(/^\s*(?:Watch|Play|Hear)\s+(?:the\s+full\s+set,?\s*)?/i, '')
      .replace(/\s+on\s+(?:YouTube|Vimeo)\s*$/i, '')
      .replace(/,?\s*(?:at\s+)?Pickathon\s+(?:19|20)\d\d\s*$/i, '')
      .replace(/\s+[—–-]\s+/g, ' · ')
      .trim();
    l = l
      .replace(/\s+(?:[A-Z][\w']*\s+){0,2}(?:19|20)\d\d$/, '')
      .replace(/(?:\s*·\s*)+$/, '')
      .replace(/(?:\s*·\s*){2,}/g, ' · ')
      .trim();
    var pp = l.split(/,\s*/);
    if (
      pp.length === 2 &&
      pp[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() ===
        pp[1].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    )
      l = pp[0];
    if (/[^\s]-[^\s]+-(?:19|20)\d\d|^(?:them|it|this|video|clip)?$|Pickathon on|^Watch/i.test(l) || l.length > 90)
      l = '';
    return [l, y ? 'Pickathon ' + y : ''].filter(Boolean).join(' · ');
  }
  window.addEventListener(
    'click',
    function (e) {
      var t = e.target;
      var a = t && t.closest ? t.closest('a[href]') : null;
      if (!a || a.closest('[data-nolb]')) return;
      var h = a.getAttribute('href') || '';
      if (!/youtube\.com\/(?:watch|playlist\?)|youtu\.be\/|vimeo\.com\/\d+/.test(h) || /music\.youtube\.com/.test(h))
        return;
      if (!src(h)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      show([{ u: h, c: linkCap(a) }], '');
    },
    true
  );
  window.addEventListener('message', function (e) {
    var m = e.data;
    if (!m || m.pkMap !== 'vid' || typeof m.u !== 'string' || e.origin !== location.origin) return;
    if (src(m.u)) show([{ u: m.u, c: typeof m.c === 'string' ? m.c : '' }], '');
  });
  window.__pkPlayVid = function (u, cap) {
    if (/open\.spotify\.com\/(?:intl-[a-z]+\/)?track\//.test(String(u || ''))) {
      openSp(u);
      return true;
    }
    if (!src(u)) return false;
    return show([{ u: u, c: cap == null ? '' : String(cap) }], '');
  };
  function skipApp() {
    var h = window.__pkApp || window.comp;
    if (h) h._skipPop = 1;
  }
  /* inside a popstate the app may already have had its turn: a skip it did not use must not swallow the visitor's next page change */
  function skipNow() {
    skipApp();
    setTimeout(function () { var h = window.__pkApp || window.comp; if (h && h._skipPop) h._skipPop = 0; }, 0);
  }
  function hpush() {
    try {
      var st = Object.assign({}, history.state || {});
      st.pkvo = ++VD;
      history.pushState(st, '');
      PH.vHash = location.hash || '';
    } catch (e) {}
  }
  /* Dec 10 (Zale: system back only): Back undoes a swap, then closes the player; after the viewer left for a page, Back reopens it */
  window.addEventListener(
    'popstate',
    function (ev) {
      var d = (ev.state && ev.state.pkvo) || 0,
        open = !!o && !o.classList.contains('pk-vo-idle');
      /* Zale Dec 21 16:24: a move to another page (the tab bar, a link) is not Back. On the phone the music plays on in the small bar */
      if (open && d < VD && !dskMQ() && PH.vHash !== undefined && (location.hash || '') !== PH.vHash) {
        VD = 0; VS = []; PH.vHash = location.hash || '';
        try { if (!o.classList.contains('pk-vo-dock')) { if (s1On()) s1Down(0, 1); else phDock(true); } } catch (x) {}
        setTimeout(dkTab, 80);
        return;
      }
      /* one shelf (Zale Dec 22 14:08): the browser's own Back puts the artist page down; the music stays in the bar */
      if (open && s1On() && d < VD && d === 0) {
        POPT++; skipNow(); VD = 0; VS = [];
        if (PH._s1pop) { PH._s1pop = 0; return; }
        if (!o.classList.contains('pk-vo-dock')) s1Down(0, 1);
        return;
      }
      if (open && S1 && dskMQ() && PH._sdpop) { PH._sdpop = 0; POPT++; skipNow(); return; }
      /* one shelf, computer: the browser's Back puts the card down; the music stays in the bar */
      if (open && S1 && dskMQ() && d < VD && d === 0) { POPT++; skipNow(); VD = 0; VS = []; if (!o.classList.contains('ds-dbar')) sdDown(true); return; }
      if (open && d < VD) {
        POPT++;
        skipNow();
        VD = d;
        if (d > 0 && VS.length) {
          var p = VS.pop();
          show(p.list, p.label, p.nm, p.yr, p.ctx, p.i);
        } else {
          VS = [];
          close(true);
        }
        return;
      }
      if (!open && d > 0 && LEFT) {
        var q = LEFT;
        LEFT = null;
        VD = d;
        setTimeout(function () {
          NOHP = 1;
          show(q.list, q.label, q.nm, q.yr, q.ctx, q.i);
          NOHP = 0;
          VD = d;
        }, 120);
      }
    },
    true
  );
  /* a swap inside the open player (artist -> series): one history step, Back returns */
  window.__pkRadioPush = function (list, label, nm, yr, ctx, i0) {
    if (!list || !list.length) return;
    if (o && !o.classList.contains('pk-vo-idle')) {
      VS.push(M0());
      hpush();
    }
    show(list, label || '', nm, yr, ctx, i0);
  };
  /* leaving the player for a page (series -> artist page): the player's step stays in history so Back brings the viewer back to it */
  window.__pkRadioLeave = function (fn) {
    /* Zale Dec 21 16:24: on the phone a link out of the player keeps the music: the player shrinks to the small bar and the page changes */
    if (!dskMQ() && o && o.isConnected && !o.classList.contains('pk-vo-idle') && o.classList.contains('pk-vo') && Q && Q.length) {
      VD = 0; VS = [];
      try { if (!o.classList.contains('pk-vo-dock')) { if (s1On()) s1Down(); else phDock(true); } } catch (x) {}
      try { fn(); } catch (e) {}
      setTimeout(dkTab, 80);
      return;
    }
    LEFT = M0();
    var keepVD = VD;
    VD = 0;
    VS = [];
    close(true);
    VD = 0;
    try {
      fn();
    } catch (e) {}
    void keepVD;
  };
  /* GLASS BAND CARD (Dec 19 evening, Zale approved 19:46; spec photo-catalog/design_specs/glass_pattern_dec19_draft1.md, mocks
     band_card_handle_dec19 + play_rise_and_market_dec19). Phone, the 2027 Lineup and past summers. A band is the same pattern as every
     series page: the band's photo full height and one floating glass card (.ds-glass, 0006) with "N of M · <Series> ›", the name, the
     star, the hook, and shuffle, back, play, forward, queue.
       - one handle, at the top; scrolling anywhere goes down into the band's liner notes
       - swipe sideways = next or previous band; the photo and the tint change together and nothing plays
       - play: the video fades in full width at the top over the blurred photo, the card rises under it with the progress line, the notes
         follow; pause: the card slides back down and the photo returns (the only animation)
       - pull down while playing = the glass mini player at the bottom (the dock); pull down while not playing = close, the series bar
         comes back
     Nothing starts on the tap of a tile: the first play is the visitor's own tap on the card, so sound comes with it. */
  var S1 = !!window.__S1;
  var GB = { el: null, ri: -1, loaded: -1, st: 'card', shuf: false, t: 0, hk: {}, bg: '' };
  /* lineups (2027, past summers) and, since Dec 19 21:48 (design_farm-379), a place's sets on the Farm (key plc:<id>) */
  /* Dec 20 18:01 (Zale: "make sure all of them match up"): every way into the player on phone gets the one bar (lineups, Watch series, Discoveries and other channels, artist pages, reels, single clips, the Farm) */
  function gbOn() { return !!o && !!shm && phOn() && !dcOn() && !!(shm.key || shm.chan); }
  var GBI = {
    dn: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="down" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 9l7 7 7-7"/></g></svg>',
    sh: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="share" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 14.5V3.5M8 7.3l4-3.8 4 3.8"/><path d="M8 11H5v7.5L6.5 20h11l1.5-1.5V11h-3"/></g></svg>',
    st: '<svg viewBox="0 0 24 24" width="26" height="26" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><g data-pki="follow" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 3.7l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.8l-5.2 2.9L8 13.8l-4.4-4 5.9-.7z"/></g></svg>',
    sf: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="shuffle" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 7h3.6l8.8 10h4.8M3 17h3.6l2.5-2.8M12.9 9.8 15.4 7h4.8"/><path d="M17.8 4.4 20.4 7l-2.6 2.6M17.8 14.4l2.6 2.6-2.6 2.6"/></g></svg>',
    pv: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="previous" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g></svg>',
    nx: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="next" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g></svg>',
    pl: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>',
    pz: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><g data-pki="pause_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></g></svg>',
    q: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><g data-pki="queue" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 6h17M3.5 11.5h8.5M3.5 17h8.5"/><path d="M16 12.3v7.4l5-3.7z" fill="currentColor" stroke-width="1.4"/></g></svg>',
    up: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="up" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 15l7-7 7 7"/></g></svg>'
  };
  function gbCss() {
    /* the mini's rules live with the console's styles; the console no longer comes up under the mini (switch on top), so load them here */
    try { sbCss(); } catch (x) {}
    if (document.getElementById('pk-gb-css')) return;
    var s = document.createElement('style');
    s.id = 'pk-gb-css';
    s.textContent = [
      /* the old phone layers stay alive underneath (the video engines live there); the card covers them except the video when playing */
      '.pk-vo.pk-gb:not(.pk-vo-dock){overflow:hidden!important}',
      /* Dec 20 (Zale: Tap for sound went to YouTube, white page with an X, then two videos): on the glass band card a clear shield sits
         over the video so no tap ever reaches the host's own page; Tap for sound sits above the shield */
      '.pk-vo.pk-gb .pk-vo-fr::after{content:"";position:absolute;inset:0;z-index:20;background:transparent}',
      '.pk-vo.pk-gb .pk-vo-snd:not(#pkz#pkz#pkz#pkz){z-index:40!important;pointer-events:auto!important}',
      '.pk-vo.pk-gb:not(.pk-vo-dock) .pk-bar,.pk-vo.pk-gb:not(.pk-vo-dock) .pk-vo-ln,.pk-vo.pk-gb .pk-vo-shr{display:none!important}' +
      /* Dec 20 18:01: with the one card on, the older lockup (series name, season picker) and episode strip under the video never show through (Watch series) */
      '.pk-vo.pk-gb:not(.pk-vo-dock) .pk-vo-cb:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz),.pk-vo.pk-gb:not(.pk-vo-dock) .pk-vo-upw:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz){display:none!important}',
      '.pk-vo.pk-gb.pk-gb-card:not(.pk-vo-dock) .pk-vo-bk{visibility:hidden}',
      '.pk-gbc{position:absolute;inset:0;z-index:300;overflow:hidden;background:#141112;color:var(--ds-text);font-family:var(--ds-font);touch-action:pan-y;overscroll-behavior:contain}',
      '.pk-vo-dock .pk-gbc,.pk-vo-idle .pk-gbc,.pk-gbc[hidden]{display:none!important}',
      /* the picture layers: the sharp photo (paused), the blurred photo (always under) */
      '.pk-gbc .bgb,.pk-gbc .bgs{position:absolute;inset:0;pointer-events:none}.pk-gbc .bgb{overflow:hidden}'   /* Zale 19:16: the blend stays inside its own frame in every state (it washed over the video after a swipe to the next band) */,
      '.pk-gbc .bgb img{position:absolute;inset:-40px;width:calc(100% + 80px);height:calc(100% + 80px);object-fit:cover;filter:blur(34px) saturate(1.4) brightness(.62);transform:scale(1.1)}',
      '.pk-gbc .bgs{transition:opacity .45s ease}',
      '.pk-gbc .bgs img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .45s ease}',
      '.pk-gbc .bgs:after{content:"";position:absolute;inset:auto 0 0;height:46%;background:linear-gradient(rgba(14,12,13,0),rgba(14,12,13,.55))}',
      '.pk-gbc.is-play .bgs{opacity:0}',
      /* while playing, the top (the video) is the player underneath, seen through */
      '.pk-gbc.is-play{background:none}',
      '.pk-gbc.is-play .bgb{top:var(--gb-vh,220px);overflow:hidden}'   /* Zale 19:08 (Lyrics Born): while playing, the blend starts at the video's bottom edge and never washes over the video */,
      '.pk-gbc .sc{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;overscroll-behavior:contain}',
      '.pk-gbc .sc::-webkit-scrollbar{display:none}',
      '.pk-gbc.is-play .sc{top:var(--gb-vh,220px)}',
      '.pk-gbc .stg{position:relative;height:var(--gb-h,100svh);transition:height .42s cubic-bezier(.2,.7,.3,1)}',
      /* top: the one handle, close (down), the photo count, share */
      '.pk-gbc .top{position:absolute;left:0;right:0;top:0;z-index:4;height:calc(70px + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px);pointer-events:none}',
      '.pk-gbc.is-play .top .dots{display:none}.pk-gbc .top .hdl{display:none}.pk-gbc.is-play .top:not(#pkz){position:fixed;top:0;left:0;right:0;z-index:30}.pk-vo.pk-gb:not(.pk-vo-dock) .pk-vo-bk:not(#pkz#pkz){visibility:hidden!important}',
      '.pk-gbc .hdl{position:absolute;left:50%;top:calc(8px + env(safe-area-inset-top,0px));width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}',
      '.pk-gbc .gc{position:absolute;top:calc(22px + env(safe-area-inset-top,0px));width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:50%;color:var(--ds-text);cursor:pointer;pointer-events:auto}',
      '.pk-gbc .gc.l{left:14px}.pk-gbc .gc.r{right:14px}',
      '.pk-gbc .dots{position:absolute;left:50%;top:calc(40px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;gap:5px}',
      '.pk-gbc .dots i{width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.45);transition:width .3s}',
      '.pk-gbc .dots i.on{width:18px;background:#fff}',
      /* the card */
      '.pk-gbc .ds-gcard{transition:transform .42s cubic-bezier(.2,.7,.3,1)}',
      /* Zale 23:09: label it like the series cards (Starlight): a 48px cream logo tile left of the kicker and the big name */
      '.pk-gbc .kk:not(#pkz){position:static;margin:0 0 4px 60px;min-height:16px}',
      '.pk-gbc .kk img:not(#pkz){position:absolute;left:var(--ds-s4,16px);top:var(--ds-s4,16px);width:48px;height:48px;border-radius:12px;background:#F2EDE3;padding:5px}',
      '.pk-gbc .kk img[src*="y27-player-tile"]:not(#pkz){padding:0;background:none}',
      '.pk-gbc .nm{margin-left:60px;min-height:30px}',
      '.pk-gbc .nm .ds-gt:not(#pkz){white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;text-overflow:clip}',
      '.pk-gbc .ds-gcard.up{top:10px;bottom:auto}',
      /* Dec 20 (Zale phone test: the video sat too high with a black gap under it): playing, the video starts below the phone's status
         area, and the card meets the video's bottom edge with no dark band between them */
      'html body .pk-vo.pk-vo-ph.pk-gb:not(.pk-vo-dock) .pk-vo-fr:not(#pkz#pkz#pkz#pkz){margin-top:env(safe-area-inset-top,0px)!important}',
      /* Zale 01:02 (the thin black strip above the video): the year hero's old .pk-one card style (10px top margin, rounded top) also
         matched the player, which carries pk-one; the open player starts right at the top, edge to edge */
      'html body .pk-vo.pk-one:not(.pk-vo-dock):not(#pkz#pkz#pkz){margin-top:0!important;border-radius:0!important;border-top-width:0!important}',
      /* Zale 01:05 (iPhone turned sideways): full screen runs edge to edge, no strip of the page above the video */
      '@media (orientation:landscape) and (max-height:520px){html body .pk-vo:not(.pk-vo-dock) .pk-gbc:not(#pkz#pkz#pkz),html body .pk-gbm:not(#pkz#pkz#pkz),html body .pk-gbq:not(#pkz#pkz#pkz){display:none!important}}',
      '@media (orientation:landscape) and (max-height:520px){html body .pk-vo.pk-vo-ph:not(.pk-vo-dock):not(#pkz#pkz#pkz#pkz#pkz){inset:0!important;top:0!important;margin:0!important;transform:none!important;border-radius:0!important}html body .pk-vo.pk-vo-ph:not(.pk-vo-dock) .pk-vo-fr:not(#pkz#pkz#pkz#pkz#pkz){margin-top:0!important}}',
      '.pk-gbc.is-play .ds-gcard.up:not(#pkz){top:0;border-top-left-radius:0;border-top-right-radius:0}',
      '.pk-gbc .kk{display:flex;align-items:center;gap:8px;min-height:24px;margin:0 0 10px;padding:0;border:0;background:none;color:var(--ds-text);font:800 var(--ds-fs-caps)/1 var(--ds-font);letter-spacing:.14em;text-transform:uppercase;cursor:pointer;max-width:100%}',
      '.pk-gbc .kk img{width:30px;height:30px;flex:none;border-radius:6px;background:var(--ds-text);object-fit:contain;padding:2px;box-sizing:border-box}',
      '.pk-gbc .kk img[src*="y27-player-tile"]{padding:0;background:none}',
      '.pk-gbc .kk span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.9}',
      '.pk-gbc .nm{display:flex;align-items:center;gap:8px}',
      '.pk-gbc .nm .ds-gt{flex:1;min-width:0}',
      '.pk-gbc .stb{width:44px;height:44px;flex:none;display:grid;place-items:center;margin:-8px -8px -8px 0;padding:0;border:0;background:none;cursor:pointer}',
      '.pk-gbc .stb svg{fill:none;stroke:var(--ds-text)}',
      '.pk-gbc .stb[aria-pressed=true] svg{fill:var(--ds-gold);stroke:var(--ds-gold)}',
      '.pk-gbc .ds-ghook{min-height:40px;margin-top:10px}',
      '.pk-gbc .ds-ghook:empty{display:none}',
      '.pk-gbc .pr{height:3px;margin:14px 2px 0;border-radius:2px;background:rgba(255,255,255,.22);overflow:hidden;display:none}',
      '.pk-gbc .pr i{display:block;height:100%;width:0;background:var(--ds-text);border-radius:2px}',
      '.pk-gbc.is-play .pr{display:block}',
      '.pk-gbc .ctl{display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding:0 2px}',
      '.pk-gbc .ctl button{width:44px;height:44px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:none;color:var(--ds-text);cursor:pointer}',
      '.pk-gbc .ctl .sf[aria-pressed=true]{color:var(--ds-gold)}',
      '.pk-gbc .ctl .pp{width:64px;height:64px;border:2px solid rgba(255,255,255,.92)!important;background:rgba(18,22,15,.35)!important;color:#fff!important}',   /* the one transparent play ring (Zale 20:11) */
      /* R014 dock */
      '.pk-gbc .gdk{position:absolute;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:14;padding:8px 14px 10px;border-radius:24px;pointer-events:auto;animation:pkRise var(--ds-dur,.26s) var(--ds-ease,ease-out)}',
      '.pk-gbc .gdk:not(#pkz){background:rgba(30,26,28,.95)!important;-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);box-shadow:0 12px 34px rgba(0,0,0,.45),inset 0 .5px 0 rgba(255,255,255,.22)}',
      /* Dec 20 14:44 (Zale picked "Flush to the bottom"): the bar runs to the bottom edge, rounded top corners only; on the band page it
         is solid and one step lighter than the notes, with a fine top line, so it never blends into them */
      '.pk-gbc .gdk:not(#pkz#pkz){left:0;right:0;bottom:0;border-radius:22px 22px 0 0;display:flex;align-items:center;gap:10px;min-height:84px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px)) 16px;box-sizing:border-box;background:#362F31!important;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 -10px 30px rgba(0,0,0,.45)!important}',
      '.pk-gbc .gdk .tb{flex:none;width:88px;height:50px;border-radius:10px;object-fit:cover;background:#3a3436}',
      '.pk-gbc .gdk .dn:not(#pkz){flex:1;min-width:0;max-height:none;opacity:1;margin:0;overflow:visible}',
      '.pk-gbc .gdk .dn b:not(#pkz#pkz){display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.pk-gbc .gdk .ctl:not(#pkz){flex:none;margin:0;padding:0;gap:2px;justify-content:flex-end}',
      '.pk-gbc .gdk .ctl .sf,.pk-gbc .gdk .ctl .pv{display:none!important}',
      /* Dec 23 (Zale, video controls rules 8 and 9): the phone bar has no Next (swipe) and carries the one device button */
      '@media (max-width:899px){.pk-gbc .gdk .ctl .nx:not(#pkz#pkz#pkz){display:none!important}}.pk-gbc .gdk .ctl .dv[hidden]:not(#pkz#pkz){display:none!important}.pk-gbc .gdk .ctl .dv.on:not(#pkz#pkz){color:#F2CF62!important}.pk-gbc .gdk .ctl .dv:not(#pkz){width:40px;height:44px;flex:none;display:grid;place-items:center;padding:0;border:0;background:none;color:var(--ds-text,#F2EDE3);cursor:pointer}',
      '.pk-gbc .gdk .ctl .pp:not(#pkz){width:44px;height:44px;margin-right:4px}.pk-gbc .gdk .ctl .pp svg{transform:scale(.8)}',
      '.pk-gbc .gdk .pr:not(#pkz){position:absolute;left:22px;right:22px;top:0;height:2px;margin:0;border-radius:2px;overflow:hidden}',
      '.pk-gbc .gdk .hdl{display:none!important}',
      /* Dec 20 15:26 (Zale): on a band's page the player bar is there from the start, pinned at the bottom with that band, just not
         playing yet; only the entry pages (Lineup, Watch, a summer, the Farm) have no bar until something plays */
      /* play sits on the photo before anything plays */
      '.pk-gbc .gplay{position:absolute;left:50%;top:40%;z-index:12;width:76px;height:76px;margin:-38px 0 0 -38px;border:0;border-radius:50%;background:var(--ds-text,#F2EDE3);color:#1E1A1C;display:grid;place-items:center;box-shadow:0 8px 24px rgba(0,0,0,.4);cursor:pointer;transition:opacity var(--ds-dur,.26s) var(--ds-ease,ease-out)}',
      '.pk-gbc .gplay::after{content:"";position:absolute;inset:-10px}',
      /* Zale 20:11: play lives in the bar below; the photo shows no button but stays tappable to play (on iPhone the tap that starts sound) */
      /* R026 (Zale Dec 20 20:33, "come in short"): every band opens on the video frame. The photo is the video's thumbnail in the
         same rectangle, with the band, its style and its set on it; play starts the picture in place, nothing grows or shrinks */
      '.pk-gbc:not(.is-play) .bgs:not(#pkz){top:env(safe-area-inset-top,0px);bottom:auto;height:calc(var(--gb-vh,220px) - env(safe-area-inset-top,0px))}',
      '.pk-gbc:not(.is-play) .bgb:not(#pkz){top:var(--gb-vh,220px)}',
      '.pk-gbc:not(.is-play) .sc:not(#pkz){top:var(--gb-vh,220px)}',
      '.pk-gbc:not(.is-play){background:#141112}',
      '.pk-gbc .bgs .gth{position:absolute;left:16px;right:16px;bottom:12px;z-index:2;margin:0;color:#fff;text-shadow:0 1px 10px rgba(0,0,0,.6)}',
      '.pk-gbc .bgs .gth b:not(#pkz#pkz){display:block;font-family:var(--ds-font-display)!important;font-size:24px;line-height:1.05;font-weight:400;text-transform:uppercase;letter-spacing:.02em}',
      '.pk-gbc .bgs .gth span{display:block;margin-top:5px;font:600 14px/1.25 var(--ds-font)}',
      '.pk-gbc .bgs .gth em{display:block;margin-top:4px;font:800 12px/1.2 var(--ds-font);font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:var(--ds-gold)}',
      '.pk-gbc .bgs .gth em:empty{display:none}',
      '.pk-gbc > .gplay:not(#pkz#pkz){position:absolute;left:0;top:0;width:100%;height:var(--gb-vh,220px);margin:0;z-index:3;border-radius:0;background:transparent!important;box-shadow:none!important}',
      '.pk-gbc .top .dots{display:none}',
      /* Zale 22:11: the down arrow and share always show over the video's top corners, playing or not, and a handle sits in the strip
         above the video so it is clear the player pulls down */
      '.pk-gbc .top:not(#pkz){position:fixed;top:0;left:0;right:0;z-index:30}',
      '.pk-gbc.is-play .top .hdl:not(#pkz#pkz){display:none}',
      '.pk-gbc.ds-nov .gplay:not(#pkz#pkz),.pk-gbc.ds-nov .gdk .pp:not(#pkz#pkz),.pk-gbc.ds-nov .gsl .pp:not(#pkz#pkz),.pk-gbc.ds-nov .gpin .pp:not(#pkz#pkz),.pk-gbm.ds-nov .pp:not(#pkz#pkz){visibility:hidden!important;pointer-events:none!important}',
      '.pk-gbc.is-play.ds-tch .top .hdl:not(#pkz#pkz#pkz),.pk-gbc.is-play.ds-pz .top .hdl:not(#pkz#pkz#pkz){display:block}',
      /* Zale 01:00: a play button on the video's picture too (not only the one in the bar); either one plays */
      /* Dec 21 14:52 (Zale): the poster's play ring sits at the right of the band name, like the Lineup and series openers, so it never covers a face;
         the same ring as Watch (white ring, see-through dark disc, no frosted blur). The whole photo still plays on a tap. */
      /* Dec 22 22:35 (Zale: "now that we put the video title lower, the right side play button doesn't make any sense. Go back to the very center of the video") */
      '.pk-gbc:not(.is-play) .gplay:not(#pkz#pkz) svg{display:block!important;position:absolute;left:50%;top:50%;right:auto;bottom:auto;width:68px;height:68px;margin:-34px 0 0 -34px;padding:20px 17px 20px 23px;box-sizing:border-box;border:2px solid rgba(255,255,255,.92);border-radius:50%;background:rgba(21,17,15,.35);color:#fff;fill:#fff;-webkit-backdrop-filter:none;backdrop-filter:none}',
      
      '.pk-gbc .top .hdl:not(#pkz){display:block;top:calc(env(safe-area-inset-top,0px) + 8px);width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);background:var(--ds-grip,rgba(242,237,227,.72));box-shadow:0 1px 4px rgba(0,0,0,.45)}',   /* Zale 01:02: the handle sits on the picture itself (the universal pull-down mark), not in a strip above it */
      '.pk-gbc .top .gc:not(#pkz){top:calc(env(safe-area-inset-top,0px) + 12px);box-shadow:inset 0 0 0 1.5px rgba(242,237,227,.5),0 4px 14px rgba(0,0,0,.35);background:rgba(20,17,18,.55);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}',
      'html body .pk-vo.pk-vo-ph.pk-gb.pk-vo-dock .pk-vo-cov .pk-vo-covp:not(#pkz#pkz#pkz){display:none!important}',
      '.pk-vo .pk-vo-fr.pk-vo-ld:not(.pk-vo-ldv)>.pk-vo-spn:not(#pkz#pkz){opacity:0!important;transition:opacity .3s}',   /* Zale 22:06: one play button in the mini (the ring beside the name), none on its picture */
      '.pk-gbc .gpin:not(#pkz){top:calc(var(--gb-vh,220px) + 6px)}',   /* R026: scrolled past the card, the band's row locks right under the video, never over it */
      '.pk-gbc:not(.is-play) .ds-gcard.up:not(#pkz){top:0;border-top-left-radius:0;border-top-right-radius:0}',
      '.pk-gbc .ctl button.pp:not(#pkz#pkz#pkz),.pk-gbc .gsl button.pp:not(#pkz#pkz#pkz),.pk-gbm button.pp:not(#pkz#pkz#pkz){border:2px solid rgba(255,255,255,.92)!important;background:rgba(18,22,15,.35)!important;color:#fff!important;box-shadow:none!important}',
      '.pk-gbc .gplay:not(#pkz){left:0;top:110px;width:100%;height:42%;margin:0;border-radius:0;background:transparent!important;box-shadow:none!important;color:transparent}.pk-gbc .gplay svg{display:none}',
      '.pk-gbc.is-play .gplay{opacity:0;pointer-events:none}',
      /* the band card pins at the top as a slim glass strip once you scroll past it (before playing), so you always know the band */
      '.pk-gbc .gpin{position:absolute;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));z-index:13;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;border-radius:20px;background:var(--ds-glass-bg);-webkit-backdrop-filter:var(--ds-glass-filter);backdrop-filter:var(--ds-glass-filter);box-shadow:var(--ds-glass-edge),0 10px 30px rgba(0,0,0,.4);opacity:0;transform:translateY(-12px);pointer-events:none;transition:opacity var(--ds-dur,.26s) var(--ds-ease,ease-out),transform var(--ds-dur,.26s) var(--ds-ease,ease-out)}',
      '.pk-gbc .gpin.on{opacity:1;transform:none;pointer-events:auto}',
      '.pk-gbc.is-play .gpin{display:none}',
      '.pk-gbc .gpin img{width:44px;height:44px;border-radius:10px;flex:none}',
      '.pk-gbc .gpin .t{flex:1;min-width:0}',
      '.pk-gbc .gpin small{display:block;font:800 12px/1 var(--ds-font);letter-spacing:.1em;text-transform:uppercase;color:var(--ds-text-2);white-space:nowrap;overflow:hidden;margin-bottom:4px}',
      '.pk-gbc .gpin b:not(#pkz#pkz){display:block;font-family:var(--ds-font-display)!important;font-size:20px;line-height:1.05;font-weight:400;text-transform:uppercase;letter-spacing:.02em;color:var(--ds-text)}',
      '.pk-gbc .gpin button{flex:none;width:44px;height:44px;border:2px solid rgba(255,255,255,.92);border-radius:50%;background:rgba(18,22,15,.35);color:#fff;display:grid;place-items:center;cursor:pointer}',
      '.pk-gbc .gdk .pr{margin:4px 2px 0}',
      /* Dec 20 13:56 (Zale): the dock and the mini are one object, so the dock always carries the mini's line (kicker over the band)
         above its controls; minimizing just drops the control row */
      '.pk-gbc .gdk .dn{display:block;margin:0 4px;max-height:0;opacity:0;overflow:hidden;transition:max-height var(--ds-dur,.26s) var(--ds-ease,ease-out),opacity var(--ds-dur,.26s) var(--ds-ease,ease-out),margin var(--ds-dur,.26s) var(--ds-ease,ease-out)}',
      '.pk-gbc .gdk.named .dn{max-height:44px;opacity:1;margin:6px 4px 2px}',
      '.pk-gbc .gdk .hdl{display:block;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin:0 auto 2px;border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}',
      '.pk-gbc .gdk .dn .dk{display:block;margin-bottom:3px;font:800 var(--ds-fs-caps,12px)/1 var(--ds-font);letter-spacing:.08em;text-transform:uppercase;color:var(--ds-gold)}',
      '.pk-gbc .gdk .dn b{display:block;font:400 16px/1.1 var(--ds-font-display);color:var(--ds-text)}',
      /* the dock's band line is set exactly like the mini's: same display type, so minimizing changes nothing but the controls */
      '.pk-gbc .gdk .dn b:not(#pkz){font-family:var(--ds-font-display)!important;font-size:16px;line-height:1.1;text-transform:uppercase;letter-spacing:.02em}',
      '.pk-gbc .gsl{display:none!important}',
      '.pk-gbc .sc .nts{padding-bottom:calc(150px + env(safe-area-inset-bottom,0px))}',
      '.pk-gbc:not(.is-play) .stg:not(#pkz){height:var(--gb-h,240px)}'   /* R026: the card state is short too; the story starts right under the card */,
      '.pk-vo.pk-vo-dock .pk-gbc .gdk{display:none}',
      /* Dec 20 13:01 (Zale phone test): controls answer the first tap (no double-tap zoom wait, a larger hit area), the song shows,
         the band under the video is dark (no colored band between video and controls), and taps over the playing video reach the
         video layer (Tap for sound and the pull-down) instead of the card */
      '.pk-gbc .ctl button{position:relative;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.pk-gbc .ctl button::after{content:"";position:absolute;inset:-10px}',
      '.pk-gbc .ctl .pp::after{inset:-8px}',
      '.pk-gbc .sg{margin:4px 0 0;font:500 16px/1.35 var(--ds-font);color:var(--ds-text-2)}.pk-gbc .sg:empty{display:none}',
      /* Dec 20 14:48 (Zale sent the live look): the blend is restored exactly as live had it (no dark backing, the blurred color
         may bleed up behind the bottom of the video); only the 13:01 flat band is removed */
      '.pk-gbc.is-play{pointer-events:none}.pk-gbc.is-play .sc,.pk-gbc.is-play .top .gc,.pk-gbc.is-play .gsl{pointer-events:auto}',
      /* Dec 24 (Zale 13:07, iPhone: "I hit pause and the screen froze. I couldn't scroll down anymore"): the one-sheet player (html.s1) lets
         touches through the overlay and gives them back to the card's parts, but only while the card says is-play. Pause drops is-play, so
         the notes, the top buttons and the ring on the photo all stopped taking touches and the page underneath scrolled instead. A card
         that is up and not playing takes its own touches. */
      /* Dec 24 16:50 (Site QA -8, live 5836: after pause with the notes scrolled, pulling down from the video went dead): the card itself and the
         ring over the picture must NOT take touches; the picture underneath owns the pull and passes a tap on to the ring, as it does while playing.
         Only the scrolling notes and the top buttons get their touches back. */
      'html.s1 body .pk-vo.pk-gb:not(.pk-vo-dock) .pk-gbc:not(.is-play) .sc:not(#pkz#pkz),html.s1 body .pk-vo.pk-gb:not(.pk-vo-dock) .pk-gbc:not(.is-play) .top .gc:not(#pkz#pkz){pointer-events:auto!important}',
      /* his "my Tickets popped through the bottom where the navigation was" is the same fault: his swipes reached Home underneath, which scrolled to its ticket panel */
      '.pk-gbc .ctl .pp svg{margin-left:2px}.pk-gbc.is-play .ctl .pp svg{margin-left:0}',
      '.pk-gbc button:focus-visible{outline:2px solid var(--ds-gold);outline-offset:2px}',
      /* Zale Dec 19 20:44 (B): playing and scrolled into the notes, the card slims to one row pinned under the video */
      '.pk-gbc .gsl{position:absolute;left:12px;right:12px;top:calc(var(--gb-vh,220px) + 6px);z-index:8;display:none;padding:10px 10px 8px 14px;border-radius:20px}',
      '.pk-gbc:not(.is-play) .gsl{top:calc(66px + env(safe-area-inset-top,0px))}',
      '.pk-gbc:not(.is-play) .ds-gcard{opacity:clamp(0,calc(1 - var(--sp,0) * 2.2),1)}',
      '.pk-gbc:not(.is-play).is-slim .gsl{pointer-events:auto}',
      '.pk-gbc .gsl{display:block;opacity:clamp(0,calc((var(--sp,0) - .45) / .55),1);transform:translateY(calc((1 - var(--sp,0)) * -10px));pointer-events:none;will-change:opacity,transform}',
      '.pk-gbc.is-play.is-slim .gsl{pointer-events:auto}',
      /* R013: as the card slides up under the video it softens into the slim row (both follow the scroll, no jump), and the
         scroll area fades at its top edge so the card passes under the video instead of being cut by a hard line */
      '.pk-gbc.is-play .ds-gcard.up{opacity:clamp(0,calc(1 - var(--sp,0) * 2.2),1)}',
      '.pk-gbc.is-play .sc{-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 18px);mask-image:linear-gradient(180deg,transparent 0,#000 18px)}',
      /* arrivals: the band card, the mini player and the console rise in rather than pop */
      '.pk-gbc:not([hidden]) .ds-gcard{animation:pkRise var(--ds-dur,.26s) var(--ds-ease,ease-out)}',
      '.pk-gbm:not([hidden]),.pk-sbar:not([hidden]){animation:pkRise var(--ds-dur,.26s) var(--ds-ease,ease-out)}',
      '.pk-gbc .gsl:not(#pkz){background:rgba(35,30,32,.9)!important;box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 .5px 0 rgba(255,255,255,.22)}',
      '.pk-gbc .gsl .r{display:flex;align-items:center;gap:2px}',
      '.pk-gbc .gsl .w{flex:1;min-width:0;padding:0;border:0;background:none;color:var(--ds-text);text-align:left;cursor:pointer}',
      '.pk-gbc .gsl .ds-gk{margin:0 0 4px;font-size:var(--ds-fs-caps,12px)}',
      /* Dec 20 03:10 audit kit: 44px targets on the slim row, the series link and the mini */
      '.pk-gbc .gsl .w,.pk-gbm .w{min-height:44px}',
      '.pk-gbc .kk{position:relative}.pk-gbc .kk::after{content:"";position:absolute;left:-6px;right:-6px;top:50%;height:44px;transform:translateY(-50%)}',
      '.pk-gbc .gsl .ds-gt:not(#pkz){font-size:20px;font-family:var(--ds-font-display)!important}',
      '.pk-gbc .gsl button.c{width:44px;height:44px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:none;color:var(--ds-text);cursor:pointer}',
      '.pk-gbc .gsl button.pp{border:2px solid rgba(255,255,255,.92);background:rgba(18,22,15,.35);color:#fff}',
      '.pk-gbc .gsl .pr{display:block;margin:6px 2px 0}',
      /* the band\'s liner notes, below the card */
      '.pk-gbc .nts{position:relative;min-height:70vh;padding:4px 0 calc(40px + env(safe-area-inset-bottom,0px));border-radius:26px 26px 0 0;background:linear-gradient(rgba(36,31,33,.5),rgba(36,31,33,.5) 56px,#231E20 150px);-webkit-backdrop-filter:blur(28px) saturate(1.5);backdrop-filter:blur(28px) saturate(1.5);box-shadow:inset 0 .5px 0 rgba(255,255,255,.22)}',
      '.pk-gbc .gbn{display:block;background:none}',
      '.pk-gbc .nts>.k{margin:18px 20px 4px;font:800 var(--ds-fs-caps)/1 var(--ds-font);letter-spacing:.15em;text-transform:uppercase;color:var(--ds-gold)}',
      /* the mini player (the dock) in the same glass: small video, Now playing ^, the band, the star, pause */
      '.pk-vo.pk-vo-ph.pk-gb.pk-vo-dock:not(#pkz){left:10px!important;right:10px!important;width:auto!important;max-width:none!important;bottom:calc(10px + var(--pkTab,0px) + var(--pkConB,0px) + env(safe-area-inset-bottom,0px))!important;height:76px;border-radius:22px!important;background:var(--ds-glass-bg)!important;-webkit-backdrop-filter:var(--ds-glass-filter);backdrop-filter:var(--ds-glass-filter);box-shadow:var(--ds-glass-edge),var(--ds-glass-lift)!important;border:0!important}',
      '.pk-vo.pk-gb.pk-vo-dock .pk-vo-col:not(#pkz){background:none!important;border:0!important}',
      '.pk-vo.pk-gb.pk-vo-dock .pk-vo-cb:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz),.pk-vo.pk-gb.pk-vo-dock .pk-bar:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz),.pk-vo.pk-gb.pk-vo-dock .pk-vo-mini:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz),.pk-vo.pk-gb.pk-vo-dock .pk-vo-bk:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz),.pk-vo.pk-gb.pk-vo-dock .pk-vo-snd:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz),.pk-vo.pk-gb.pk-vo-dock .pk-vo-ln:not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz){display:none!important}',
      '.pk-vo.pk-gb.pk-vo-dock .pk-vo-fr:not(#pkz){border-radius:12px!important;overflow:hidden}',
      '.pk-gbm{display:none}',
      '.pk-vo.pk-gb.pk-vo-dock .pk-gbm{position:absolute;inset:0 0 0 124px;z-index:5;display:flex;align-items:center;gap:2px;padding-right:10px;cursor:pointer;color:var(--ds-text)}',
      '.pk-gbm .w{flex:1;min-width:0;padding:0;border:0;background:none;color:inherit;text-align:left;cursor:pointer}',
      '.pk-gbm .ds-gk{display:flex;align-items:center;gap:5px;margin:0 0 6px}',
      '.pk-gbm .ds-gt{font-size:19px}',
      /* Dec 20 audit: the mini looks the same with or without a console (Watch has none): display face, whole kicker, no star (Zale Dec 20 00:10) */
      '.pk-gbm .ds-gt:not(#pkz){font-family:var(--ds-font-display)!important}.pk-gbm .ds-gk .mk{white-space:nowrap;letter-spacing:.08em}.pk-gbm .pp{margin-left:10px}.pk-gbm .stb:not(#pkz){display:none!important}',
      '.pk-vo .pk-gbc .kk img[src*="series_svg/"]:not(#pkz#pkz){background:#F2EDE3!important;border-radius:12px!important;padding:7px!important;box-sizing:border-box}',
      '.pk-gbm .stb{width:44px;height:44px;display:grid;place-items:center;padding:0;border:0;background:none;cursor:pointer}',
      '.pk-gbm .stb svg{fill:none;stroke:var(--ds-text)}.pk-gbm .stb[aria-pressed=true] svg{fill:var(--ds-gold);stroke:var(--ds-gold)}',
      '.pk-gbm .pp{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;border:2px solid rgba(255,255,255,.92);background:rgba(18,22,15,.35);color:#fff;border-radius:50%;cursor:pointer}',
      '@media (prefers-reduced-motion:reduce){.pk-gbc .ds-gcard,.pk-gbc .stg,.pk-gbc .bgs,.pk-gbc .bgs img{transition:none}}'
    ].join('');
    document.head.appendChild(s);
  }
  /* the hook: the tile's own line on the Lineup (Copy Review's words), else the item's */
  function gbHook(t) {
    var a = (t && t.a) || '';
    if (t && t.h) return t.h;
    if (GB.hk[a] != null) return GB.hk[a];
    var h = '';
    try {
      var lh = document.querySelector('.lx-host'), R = lh && lh.shadowRoot;
      if (R) R.querySelectorAll('.ss-c[data-an]').forEach(function (c) {
        if (h || c.dataset.an !== a) return;
        var sp = c.querySelector('.ss-cx span');
        if (sp) h = sp.textContent.trim();
      });
    } catch (x) {}
    if (h) GB.hk[a] = h;
    return h;
  }
  /* the series mark: the page's own year mark (the Lineup bar's), else the 2027 bat */
  function gbMark() {
    if (shm && shm.mark) return shm.mark;   /* a place passes its emblem (ctx.mark) */
    if (shm && /^ser:/.test(shm.key || '') && shm.icon) return String(shm.icon).replace('/series_svg/gold/', '/series_svg/');   /* a Watch series: its own mark, dark on the cream tile (Dec 20 audit) */
    var u = '';
    try { var lh0 = document.getElementById('lx-host') || document.querySelector('.lx-host'), rt0 = lh0 && (lh0.shadowRoot || lh0), bi = rt0 && rt0.querySelector('.lub-y img'); if (bi) u = bi.getAttribute('src') || ''; } catch (x) {}
    if (shm && shm.key === 'lu27') return 'i/y27-player-tile.png';   /* Artwork's official 2027 player mark (artwork-60, Dec 19) */
    return u || 'i/y27-player-tile.png';
  }
  /* an item may carry a second, larger picture for the player's own window (big, from sharp27.py); lists and small cards keep th */
  function gbPhotos(t) {
    var L = [];
    if (t && t.th) L.push(t.big || t.th);
    try { (t && t.ph || []).forEach(function (u) { if (u && L.indexOf(u) < 0) L.push(u); }); } catch (x) {}
    return L;
  }
  function gbMake() {
    gbCss();
    var g = GB.el;
    if (g && g.isConnected) return g;
    g = GB.el = phEl('div', 'pk-gbc');
    g.innerHTML =
      '<div class="bgb"><img alt=""></div><div class="bgs"></div>' +
      '<div class="sc"><div class="stg">' +
      '<div class="top"><i class="hdl" aria-hidden="true"></i><button type="button" class="gc l ds-glass" aria-label="Close">' + GBI.dn + '</button><div class="dots" aria-hidden="true"></div><button type="button" class="gc r ds-glass" aria-label="Share">' + GBI.sh + '</button></div>' +
      '<div class="ds-glass ds-gcard"><button type="button" class="kk"><img alt=""><span></span><svg class="kc" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="forward" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5l7 7-7 7"/></g></svg></button>' +
      '<div class="nm"><h2 class="ds-gt"></h2><button type="button" class="stb" aria-pressed="false">' + GBI.st + '</button></div><p class="sg"></p><p class="ds-gsty"></p>' +
      '<p class="ds-ghook"></p><div class="pr" aria-hidden="true"><i></i></div>' +
      '<div class="ctl"><button type="button" class="sf" aria-pressed="false" aria-label="Shuffle">' + GBI.sf + '</button><button type="button" class="pv" aria-label="Previous band">' + GBI.pv + '</button><button type="button" class="dv" aria-label="Play on a TV or speaker" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="cast" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 8.5v-2L4.5 5h15L21 6.5v11L19.5 19H14"/><path d="M3 12a7 7 0 0 1 7 7"/><path d="M3.8 18.2h0" stroke-width="2.7"/></g></svg></button><button type="button" class="pp" aria-label="Play">' + GBI.pl + '</button><button type="button" class="nx" aria-label="Next band">' + GBI.nx + '</button><button type="button" class="qu" aria-label="Back to the list">' + GBI.q + '</button></div></div>' +
      '</div><div class="nts"><p class="k">Liner notes</p><div class="gbn"></div></div></div>' +
      '<div class="gsl ds-glass"><div class="r"><button type="button" class="w" aria-label="Back to the top of the band"><p class="ds-gk"></p><p class="ds-gt"></p></button><button type="button" class="c pv" aria-label="Previous band">' + GBI.pv + '</button><button type="button" class="c pp" aria-label="Pause">' + GBI.pz + '</button><button type="button" class="c nx" aria-label="Next band">' + GBI.nx + '</button></div><div class="pr" aria-hidden="true"><i></i></div></div>';
    o.appendChild(g);
    /* Dec 20 13:32 (Zale, R014): one fixed control dock at the bottom of the screen, the same before and while playing. The card's
       controls and progress line move into it; the name, story and timeline scroll behind it; nothing collapses or re-forms.
       Dragging the video down shrinks it in place into the mini player at the same spot. */
    var dk = document.createElement('div');
    dk.className = 'gdk ds-glass';
    /* Dec 20 14:33 (Zale): one bar everywhere. The band page's bar is the minimized bar: a small picture of what's playing, the
       count over the band, play/pause, next and Up next. No handle and solid here; it turns to glass with a bigger handle once
       minimized. Back is a sideways swipe or a pick in Up next. */
    dk.innerHTML = '<img class="tb" alt="" aria-hidden="true"><p class="dn"><span class="dk"></span><b></b></p>';
    var c0 = g.querySelector('.ds-gcard');
    var pr0 = c0.querySelector('.pr'), ct0 = c0.querySelector('.ctl');
    if (pr0) dk.appendChild(pr0);
    if (ct0) dk.appendChild(ct0);
    g.insertBefore(dk, g.querySelector('.gsl'));
    var gp = document.createElement('button'); gp.type = 'button'; gp.className = 'gplay'; gp.setAttribute('aria-label', 'Play'); gp.innerHTML = GBI.pl;
    gp.onclick = function (e) { e.stopPropagation(); if ((g.classList.contains('is-play') || (GB.st === 'play' && fr && !PH.paused)) && o && o._dsVc && !dskMQ()) { var sE = o.querySelector('.pk-vo-snd'); if (sE && !sE.hidden) { try { unmute(); } catch (x) {} return; } o._dsVc(); return; } gbPP(); };   /* Dec 21 15:33: while it plays, a tap on the video brings up our controls (pause is one of them) */
    g.insertBefore(gp, g.querySelector('.sc'));
    var tp0 = g.querySelector('.stg > .top'); if (tp0) g.appendChild(tp0);   /* Zale 22:11: the down arrow, share and handle live on the player itself, above the video, never inside the scrolling story */   /* R026: the tap area is the video's thumbnail, which no longer scrolls */
    gbSwipe(gp); gbSwipe(g.querySelector('.sc'));
    /* Zale 01:00: pull the band page down from anywhere on it (photo, name, card, story at its top) and the WHOLE player moves as one
       piece, with real weight: it follows at about half the finger, a light touch eases back, and only a real pull or a firm flick takes
       it down. While touched or paused, the handle shows on the picture. */
    (function () {
      var y0 = 0, x0 = 0, d = 0, t0 = 0, st = 0, tT = 0;
      var tch = function () { g.classList.add('ds-tch'); clearTimeout(tT); tT = setTimeout(function () { g.classList.remove('ds-tch'); }, 2500); };
      g.addEventListener('touchstart', function (e) {
        tch();
        st = 0; d = 0;
        if (e.touches.length !== 1) return;
        var t = e.target; if (t.closest && t.closest('.pk-gq,.gq,input,textarea,.hsc')) return;
        var sc = g.querySelector('.sc'); if (sc && sc.scrollTop > 0) return;
        if (o.classList.contains('pk-vo-dock')) return;
        st = 1; y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; t0 = Date.now();
      }, { passive: true, capture: true });
      g.addEventListener('touchmove', function (e) {
        if (!st) return;
        var dy = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
        if (st === 1) {
          /* Dec 24 (Zale 10:24 and his yes to "one direction per touch"): the first small move decides. A touch the sideways swipe
             or the video's own pull already owns is left alone; once this pull owns it (o._gy), sideways is off until the finger lifts. */
          if (o._gx || o._gy === 'C') { st = 0; return; }
          if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { st = 0; return; }
          if (dy < -6) { st = 0; return; }
          if (dy < 10) return;
          var sc = g.querySelector('.sc'); if (sc && sc.scrollTop > 0) { st = 0; return; }
          st = 2; o._gy = 'A'; y0 = e.touches[0].clientY; t0 = Date.now();
          dy = 0;
        }
        d = Math.max(0, dy);
        var m = d * 0.5 + Math.min(d, 40) * 0.1;   /* half the finger, a touch firmer at first */
        if (s1On()) s1Y(d); else { o.style.transition = 'none'; o.style.transform = 'translate3d(0,' + m.toFixed(1) + 'px,0)'; }
        if (e.cancelable) e.preventDefault();
      }, { passive: false, capture: true });
      var end = function (ev) {
        if (st !== 2) { st = 0; return; }
        st = 0; gp._pkSwT = Date.now(); if (o._gy === 'A') o._gy = 0;
        /* a touch the phone takes away (a call, the system edge) is not a decision: the sheet goes back up */
        if (ev && ev.type === 'touchcancel') { if (s1On()) s1Y(0, true); else { o.style.transition = ''; o.style.transform = ''; } d = 0; return; }
        var v = d / Math.max(1, Date.now() - t0);
        if (s1On()) { if (d > s1Far() || (v > 0.5 && d > 40)) s1Down(v); else s1Y(0, true); d = 0; return; }
        if (d > 170 || (v > 0.8 && d > 60)) {
          o.style.transition = 'transform .24s cubic-bezier(.4,0,.9,.6)'; o.style.transform = 'translate3d(0,' + innerHeight + 'px,0)';
          setTimeout(function () { gbDown(); requestAnimationFrame(function () { o.style.transition = 'none'; o.style.transform = ''; setTimeout(function () { o.style.transition = ''; }, 50); }); }, 240);
        } else {
          o.style.transition = 'transform .42s cubic-bezier(.2,.8,.2,1)'; o.style.transform = '';
          setTimeout(function () { o.style.transition = ''; }, 440);
        }
        d = 0;
      };
      g.addEventListener('touchend', end, { passive: true, capture: true }); g.addEventListener('touchcancel', end, { passive: true, capture: true });
      setInterval(function () { if (g.isConnected) g.classList.toggle('ds-pz', !!PH.paused); }, 500);
    })();
    var pin = document.createElement('div'); pin.className = 'gpin';
    pin.innerHTML = '<img alt="" aria-hidden="true"><div class="t"><small></small><b></b></div><button type="button" aria-label="Play">' + GBI.pl + '</button>';
    pin.querySelector('button').onclick = function (e) { e.stopPropagation(); gbPP(); };
    pin.querySelector('.t').onclick = function () { var sc1 = g.querySelector('.sc'); if (sc1) sc1.scrollTo({ top: 0, behavior: 'smooth' }); };
    g.appendChild(pin);
    /* the mini player (pull down while playing): the small video stays where the dock puts it; beside it Now playing, the band, star, pause */
    var m = GB.mini = phEl('div', 'pk-gbm');
    m.innerHTML = '<i class="mh" aria-hidden="true"></i><button type="button" class="w" aria-label="Open the player"><p class="ds-gk"><span class="mk">Now playing</span> ' + GBI.up + '</p><p class="ds-gt"></p></button><button type="button" class="stb" aria-pressed="false">' + GBI.st.replace('26', '24').replace('26', '24') + '</button><button type="button" class="qu pk-cast dv" aria-label="Play on a TV or speaker" hidden><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="cast" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3 8.5v-2L4.5 5h15L21 6.5v11L19.5 19H14"/><path d="M3 12a7 7 0 0 1 7 7"/><path d="M3.8 18.2h0" stroke-width="2.7"/></g></svg></button><button type="button" class="pp" aria-label="Pause">' + GBI.pz + '</button><button type="button" class="nx" aria-label="Next band">' + GBI.nx + '</button><button type="button" class="qu" aria-label="Up next">' + GBI.q + '</button><div class="pr" aria-hidden="true"><i></i></div>';
    o.appendChild(m);
    /* Dec 23 (Zale, video_controls_spec rules 8 and 9): the phone bar carries one device button (shown only when this video can go to a
       TV or speaker) and no Next; the next band is a sideways swipe */
    m.querySelector('.dv').onclick = function (e) { e.stopPropagation(); devGo(); };
    m.querySelector('.nx').onclick = function (e) { e.stopPropagation(); gbGo(1); };
    /* the X that clears a kept player (shown only when you came back to it paused); pressing play keeps it and the X goes away */
    var px = document.createElement('button'); px.type = 'button'; px.className = 'ds-px'; px.setAttribute('aria-label', 'Clear the player');
    px.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg>';
    px.onclick = function (e) { e.stopPropagation(); PH.park = null; PH.live = null; try { close(true); } catch (x) {} PH.live = null; };
    m.appendChild(px);
    m.querySelector('.qu').onclick = function (e) { e.stopPropagation(); gbQ(true); };
    /* Dec 20 13:56 (Zale): the mini has a handle, so it can be pulled up, not only tapped: it follows the finger and, past 40px or a
       flick, rises into the full player */
    var my0 = null, mt0 = 0, mdy = 0;
    if (!o._pkUp) { o._pkUp = 1; o.addEventListener('touchstart', function (e) { if (!o.classList.contains('pk-vo-dock') || !GB.el || e.target.closest('.pp,.nx,button.pk-vo-x')) { my0 = null; return; } my0 = e.touches[0].clientY; mt0 = Date.now(); mdy = 0; }, { passive: true });
    o.addEventListener('touchmove', function (e) {
      if (my0 == null) return;
      mdy = Math.min(0, e.touches[0].clientY - my0);
      if (mdy > -6) return;
      /* Zale Dec 20 22:06: pulling the mini up brings the whole player up under the finger (not just the bar): the player opens at
         once, sits where the mini was, and rides the finger up */
      if (!o._pkPull) { var r0 = o.getBoundingClientRect(); o._pkPull = r0.top; phDock(false); gbState(PH.paused ? 'card' : 'play', false); }
      o.style.transition = 'none';
      o.style.transform = 'translateY(' + Math.max(0, Math.round(o._pkPull + mdy)) + 'px)';
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    o.addEventListener('touchend', function () {
      if (my0 == null) return;
      my0 = null;
      var fast = mdy < -20 && -mdy / Math.max(1, Date.now() - mt0) > 0.4, top0 = o._pkPull; o._pkPull = 0;
      if (top0 == null || top0 === 0) { if (mdy < -40 || fast) gbFlip(function () { o.style.transform = ''; phDock(false); gbState(PH.paused ? 'card' : 'play', false); }); return; }
      o.style.transition = 'transform .3s cubic-bezier(.2,.8,.25,1)';
      if (mdy < -80 || fast) { o.style.transform = ''; setTimeout(function () { o.style.transition = ''; }, 320); }
      else { o.style.transform = 'translateY(' + Math.round(top0) + 'px)'; setTimeout(function () { o.style.transition = 'none'; o.style.transform = ''; phDock(true); setTimeout(function () { o.style.transition = ''; }, 40); }, 300); }
    }, { passive: true }); }
    m.querySelector('.w').onclick = function (e) { e.stopPropagation(); gbFlip(function () { phDock(false); gbState(PH.paused ? 'card' : 'play', false); }); };
    m.querySelector('.pp').onclick = function (e) { e.stopPropagation(); if (fr) phPP(); };
    var $ = function (s) { return g.querySelector(s); };
    var sl = $('.gsl');
    sl.querySelector('.w').onclick = function (e) { e.stopPropagation(); $('.sc').scrollTo({ top: 0, behavior: 'smooth' }); };
    sl.querySelector('.pp').onclick = function (e) { e.stopPropagation(); gbPP(); };
    sl.querySelector('.pv').onclick = function (e) { e.stopPropagation(); gbGo(-1); };
    sl.querySelector('.nx').onclick = function (e) { e.stopPropagation(); gbGo(1); };
    $('.sc').addEventListener('scroll', function () {
      var cdp = $('.ds-gcard'), pn = $('.gpin'); if (cdp && pn) pn.classList.toggle('on', GB.st !== 'play' && cdp.getBoundingClientRect().bottom < 70);
      var nm1 = $('.ds-gcard .ds-gt'), dkk = $('.gdk'), topLine = GB.st === 'play' ? gbVH() : 80;
      if (nm1 && dkk) dkk.classList.toggle('named', nm1.getBoundingClientRect().bottom < topLine + 8);
      var c = $('.ds-gcard'), ctl = $('.gdk .ctl'), gs = $('.gsl');
      /* the slim row follows the scroll in both states (playing or not): it fades in once the card's own controls have passed
         under where the slim row sits, so play is always on screen and the two never overlap (Zale Dec 20 13:26) */
      var pin = gs.getBoundingClientRect().bottom, cb = ctl.getBoundingClientRect().bottom;
      var sp = 0;   /* R014: the fixed dock replaces the slim row */   /* starts once the card's control row reaches the slim row, so the two never overlap */
      g.style.setProperty('--sp', sp.toFixed(3));
      var on = sp > 0.5;
      if (g.classList.contains('is-slim') !== on) g.classList.toggle('is-slim', on);
    }, { passive: true });
    $('.gc.l').onclick = function (e) { e.stopPropagation(); if (s1On()) s1Down(); else gbDown(); };
    $('.gc.r').onclick = function (e) { e.stopPropagation(); var b = o.querySelector('.pk-vo-shr'); if (b) b.onclick(e); };
    $('.kk').onclick = function (e) { e.stopPropagation(); if (s1On()) { s1Series(); return; } if (gbToSer()) return; if (window.__pkSeriesNotes) window.__pkSeriesNotes(true); };
    $('.pp').onclick = function (e) { e.stopPropagation(); gbPP(); };
    $('.pv').onclick = function (e) { e.stopPropagation(); gbGo(-1); };
    $('.nx').onclick = function (e) { e.stopPropagation(); gbGo(1); };
    $('.sf').onclick = function (e) { e.stopPropagation(); GB.shuf = !GB.shuf; this.setAttribute('aria-pressed', GB.shuf ? 'true' : 'false'); };
    $('.qu').onclick = function (e) { e.stopPropagation(); if (!s1On() && gbToSer()) return; gbQ(!(s1On() && s1QOn())); };   /* on a phone a second tap puts the list away */
    if (S1) s1Bar(g);
    /* gestures on the picture: sideways = next or previous band; down at the top = mini player (playing) or close (not playing) */
    var sc = $('.sc'), x0 = 0, y0 = 0, on = false, ax = '', dy = 0;
    sc.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || e.target.closest('.ctl,.kk,.stb,.gc,.nts')) { on = false; return; }
      on = true; ax = ''; dy = 0; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    sc.addEventListener('touchmove', function (e) {
      if (!on) return;
      var dx = e.touches[0].clientX - x0, d = e.touches[0].clientY - y0;
      if (!ax) { if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(d)) { ax = 'x'; on = false; return; } else if (d > 12 && sc.scrollTop <= 0) ax = 'y'; else if (Math.abs(d) > 12) { on = false; return; } }
      if (s1On()) return;
      if (ax === 'y') { dy = Math.max(0, d); g.style.transition = 'none'; g.style.transform = 'translateY(' + Math.round(dy * 0.85) + 'px)'; if (e.cancelable) e.preventDefault(); }
    }, { passive: false });
    /* Dec 20 13:01 (Zale: "I can't drag the window down and minimize it"): while playing, a drag down on the video itself takes the
       whole player down with the finger and, past 110px or a quick flick, docks it to the mini player at the bottom (Spotify, Apple Music) */
    var vb = o.querySelector('.pk-vo-fr');
    gbSwipe(vb);
    if (vb && !vb._s1tap) { vb._s1tap = 1; vb.addEventListener('click', function (e) {   /* one shelf: the sheet lies over the picture's own play button, so the picture passes the tap on (Zale Dec 22 22:35: "anywhere I click on the video should play") */
      if (!s1On() || o.classList.contains('pk-vo-dock') || g.classList.contains('is-play') || (e.target.closest && e.target.closest('button,a,.pk-vo-snd'))) return;
      if (Date.now() - (gp._pkSwT || 0) < 350) return; e.stopPropagation(); gp.click(); }); }
    try { vcSetup(vb); } catch (x) {}
    if (vb && !vb._pkDn) {
      vb._pkDn = 1;
      var vy0 = 0, vx0 = 0, vt0 = 0, vd = 0, von = false, vlock = false;
      vb.addEventListener('touchstart', function (e) {
        von = (GB.st === 'play' || s1On()) && !o.classList.contains('pk-vo-dock') && e.touches.length === 1 && !(e.target.closest && e.target.closest('.pk-vo-snd'));
        if (!von) return;
        vy0 = e.touches[0].clientY; vx0 = e.touches[0].clientX; vt0 = Date.now(); vd = 0; vlock = false;
      }, { passive: true });
      vb.addEventListener('touchmove', function (e) {
        if (!von) return;
        if (!vlock) {
          /* one direction per touch: sideways belongs to the swipe, and a pull the card already owns is not done twice */
          var vdx = Math.abs(e.touches[0].clientX - vx0), vdy = e.touches[0].clientY - vy0;
          if (o._gx || o._gy === 'A' || (vdx > 10 && vdx > Math.abs(vdy))) { von = false; return; }
          if (vdy < 10) return;
          vlock = true; o._gy = 'C'; vy0 = e.touches[0].clientY; vt0 = Date.now();
        }
        vd = Math.max(0, e.touches[0].clientY - vy0);
        if (s1On()) s1Y(vd); else {
        o.style.transition = 'none';
        o.style.transform = 'translateY(' + Math.round(vd) + 'px)'; }
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      var vend = function (ev) {
        if (!von) return;
        von = false; if (o._gy === 'C') o._gy = 0;
        if (!vlock) return;
        vlock = false;
        var fast = vd > 40 && vd / Math.max(1, Date.now() - vt0) > 0.5;
        if (ev && ev.type === 'touchcancel') { if (s1On()) s1Y(0, true); else { o.style.transform = ''; } return; }
        if (s1On()) { if (vd > s1Far() || fast) s1Down(); else s1Y(0, true); return; }
        o.style.transition = 'transform .3s cubic-bezier(.2,.8,.25,1)';
        if (vd > 110 || fast) { gbFlip(function () { o.style.transform = ''; gbDown(); }); }
        else { o.style.transform = ''; setTimeout(function () { o.style.transition = ''; }, 320); }
      };
      vb.addEventListener('touchend', vend, { passive: true }); vb.addEventListener('touchcancel', vend, { passive: true });
    }
    /* Zale Dec 21 09:50 ("full-size at the bottom of the screen"): iOS can cancel a touch instead of ending it (the video frame takes the
       finger, or a scroll was still moving), and a drag that never ends left the whole player parked part way down. Any touch that ends
       or is cancelled now settles the player: after the normal settle time, a player still pushed down goes back to the top. */
    if (!o._pkSettle) {
      o._pkSettle = 1;
      var stl = function () {
        clearTimeout(o._pkStl);
        o._pkStl = setTimeout(function () {
          if (o._pkPull) return;
          [o, GB.el].forEach(function (n) { if (n && /translateY\((?!0px)/.test(n.style.transform || '')) { n.style.transition = 'transform .25s ease'; n.style.transform = ''; setTimeout(function () { n.style.transition = ''; }, 260); } });
        }, 700);
      };
      document.addEventListener('touchend', stl, { passive: true, capture: true });
      document.addEventListener('touchcancel', function (e) { if (vb) vb.dispatchEvent(new Event('touchend')); stl(e); }, { passive: true, capture: true });
    }
    sc.addEventListener('touchend', function (e) {
      if (!on) return;
      on = false;
      var t = e.changedTouches[0], dx = t.clientX - x0;
      if (ax === 'y') {
        g.style.transition = 'transform .28s cubic-bezier(.2,.7,.3,1)';
        if (dy > 110) { g.style.transform = ''; gbDown(); }
        else g.style.transform = '';
      }
    });
    return g;
  }
  function gbVH() {
    /* Dec 22: before play the photo takes the video's own 16:9 height, so nothing under it moves when it starts */
    if (GB.st !== 'play') return Math.round(innerWidth * 9 / 16);
    var f = o && o.querySelector('.pk-vo-fr');
    var r = f ? f.getBoundingClientRect() : null;
    /* one shelf: measured at rest only; while the page is moving or down, the video keeps the height it had */
    if (S1 && s1On()) {
      if (r && r.height > 80 && !o.classList.contains('pk-vo-dock') && !o.classList.contains('s1-go') && !(parseFloat(o.style.getPropertyValue('--sy')) > 0)) o._s1vh = Math.round(r.bottom - o.getBoundingClientRect().top);
      return o._s1vh && Math.abs(o._s1vh - innerWidth * 9 / 16) < 90 ? o._s1vh : Math.round(innerWidth * 9 / 16);
    }
    return r && r.height > 40 ? Math.round(r.bottom) : Math.round(innerWidth * 9 / 16);
  }
  /* paint the card for band i (no playing) */
  /* Zale Dec 22 11:36: one sheet and one lockup (see gbPaint). The title and the notes share one surface, so the video's color runs
     from the picture into the notes; the photo stays clean; the bar names the band and song in plain type */
  /* a song goes in curly quotes; the Farm's rows carry a place and set time there ("Paddock \u00b7 Thu 6 PM"), which is not a song */
  function gbSong(x) { return !x ? '' : /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b.*\d\s*[AP]M\b/i.test(x) ? x : '\u201c' + x + '\u201d'; }
  function gbOneCss() {
    if (document.getElementById('ds-one')) return;
    var st = document.createElement('style'); st.id = 'ds-one';
    st.textContent = 'html.s1 .pk-gbc .ds-gcard .ds-ghook.s1no:not(#pkz#pkz#pkz#pkz#pkz){display:none!important}.pk-gbc .ds-gsty:empty:not(#pkz#pkz#pkz#pkz#pkz){display:none!important}html body .pk-vo .pk-gbc .ds-gcard:not(#pkz#pkz#pkz#pkz){left:0;right:0;padding:16px 18px 0;background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;border:0!important;border-radius:0!important}html body .pk-vo .pk-gbc .ds-gcard::before,html body .pk-vo .pk-gbc .ds-gcard::after{display:none!important}html body .pk-vo .pk-gbc .sc:not(#pkz#pkz#pkz#pkz){background:linear-gradient(to bottom,rgba(20,17,18,.22) 0,rgba(20,17,18,.6) 170px,rgba(20,17,18,.9) 370px,rgba(20,17,18,.94) 100%)!important}html body .pk-vo .pk-gbc .nts:not(#pkz#pkz#pkz#pkz){padding-top:0;border:0!important;border-radius:0!important;background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important}html body .pk-vo .pk-gbc .nts>.k:not(#pkz#pkz#pkz#pkz){display:none!important}html body .pk-vo .pk-gbc .kk:not(#pkz#pkz#pkz#pkz){position:relative;display:flex;align-items:center;gap:8px;width:100%;min-height:24px;margin:0 0 9px!important;padding:0;text-align:left;text-transform:none;letter-spacing:0}html body .pk-vo .pk-gbc .kk img:not(#pkz#pkz#pkz#pkz){position:static;width:24px!important;height:24px!important;flex:none;padding:0!important;border-radius:0!important;background:none!important;object-fit:contain}html body .pk-vo .pk-gbc .kk img[src*="-line.svg"]:not(#pkz#pkz#pkz#pkz){filter:brightness(0) invert(84%) sepia(35%) saturate(900%) hue-rotate(347deg)}html body .pk-vo .pk-gbc .kk span:not(#pkz#pkz#pkz#pkz){flex:1;min-width:0;opacity:1;white-space:nowrap;overflow:hidden;text-overflow:clip;color:var(--ds-gold,#F2CF62);font:700 13px/1.25 var(--ds-font)!important;letter-spacing:0}html body .pk-vo .pk-gbc .kk span b:not(#pkz#pkz#pkz#pkz){font:700 13px/1.25 var(--ds-font)!important;letter-spacing:.09em!important;text-transform:uppercase!important;color:var(--ds-gold,#F2CF62)!important}html body .pk-vo .pk-gbc .kk span em:not(#pkz#pkz#pkz#pkz){margin-left:4px;font:500 13px/1.25 var(--ds-font)!important;font-style:normal!important;letter-spacing:0!important;text-transform:none!important;color:#CFC8BD!important}html body .pk-vo .pk-gbc .kk .kc:not(#pkz#pkz#pkz#pkz){flex:none;color:#CFC8BD}html body .pk-vo .pk-gbc .nm:not(#pkz#pkz#pkz#pkz){margin:0;min-height:44px}html body .pk-vo .pk-gbc .nm .ds-gt:not(#pkz#pkz#pkz#pkz){font-size:36px;line-height:1.02;margin:0;padding:0}html body .pk-vo .pk-gbc .nm .stb:not(#pkz#pkz#pkz#pkz){margin-right:-10px}html body .pk-vo .pk-gbc .sg:not(#pkz#pkz#pkz#pkz){margin:2px 0 0;font:500 18px/1.3 var(--ds-font);color:var(--ds-text,#F2EDE3)}html body .pk-vo .pk-gbc .ds-gsty:not(#pkz#pkz#pkz#pkz){min-height:16px;margin:9px 0 0!important;font:700 12px/1.35 var(--ds-font)!important;letter-spacing:.12em!important;text-transform:uppercase!important;color:#B9B1A5!important}html body .pk-vo .pk-gbc .ds-ghook:not(#pkz#pkz#pkz#pkz){margin:20px 0 0!important;padding:0!important;max-width:none!important;font:800 22px/1.2 var(--ds-font)!important;color:#F2EDE3!important;opacity:1}html body .pk-vo .pk-gbc .ds-ghook:empty:not(#pkz#pkz#pkz#pkz){display:none!important}html body .pk-vo .pk-gbc .bgs .gth b:not(#pkz#pkz#pkz#pkz),html body .pk-vo .pk-gbc .bgs .gth span:not(#pkz#pkz#pkz#pkz){display:none!important}html body .pk-vo .pk-gbc .gdk .tb:not(#pkz#pkz#pkz#pkz){width:64px;height:44px}html body .pk-vo .pk-gbc .gdk .dn:not(#pkz#pkz#pkz#pkz){display:flex;flex-direction:column;justify-content:center}html body .pk-vo .pk-gbc .gdk .dn b:not(#pkz#pkz#pkz#pkz){order:0;font:700 15px/1.2 var(--ds-font)!important;letter-spacing:0!important;text-transform:none!important}html body .pk-vo .pk-gbc .gdk .dn .dk:not(#pkz#pkz#pkz#pkz){order:1;margin:2px 0 0;font:500 14px/1.25 var(--ds-font)!important;letter-spacing:0!important;text-transform:none!important;color:#CFC8BD!important;white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}';
    document.head.appendChild(st);
  }
  function gbPaint() {
    gbOneCss();
    var g = GB.el;
    if (!g) return;
    var t = Q[i] || {}, E = meta(t), a = E.a || t.a || '', n = Q.length;
    GB.ri = i;
    /* Zale 01:02 (Acid King "won't play"): a band with no video on file shows no play button anywhere on its page or bar */
    var nov = !!t.still || !(t.u || t.id || t.v); g.classList.toggle('ds-nov', nov); if (GB.mini) GB.mini.classList.toggle('ds-nov', nov);
    var lab = (shm && (shm.show || shm.label)) || '';
    if (shm && /^ser:/.test(shm.key || '') && shm.y && lab.indexOf(String(shm.y)) < 0) lab += ' ' + shm.y;
    /* Dec 20 14:55 (Zale: ripple the bar to every page that plays): the bar's top line is always one short line, the same shape
       everywhere: a lineup or past summer '3 of 85 · 2027', a Watch series 'S2019 · E1' (label standard), a place or guide '1 of 24' */
    var barY = String((shm && shm.y) || ''), isSer = !!(shm && /^ser:/.test(shm.key || ''));
    var labY = (lab.match(/\b(19|20)\d{2}\b/) || [''])[0];
    var barK = isSer ? ((barY ? 'S' + barY + ' \u00b7 ' : '') + 'E' + (i + 1)) : (i + 1) + ' of ' + n + (labY && /lineup|pickathon \d{4}/i.test(lab) ? ' \u00b7 ' + labY : '');
    var mlab = (shm && /^ser:/.test(shm.key || '') && shm.show) ? shm.show : lab.replace(/^The (\d{4}) Lineup$/i, 'Pickathon $1');   /* the mini is narrow: a series drops its year */   /* Zale Dec 20 00:10: the mini says Pickathon 2027 */
    g.querySelector('.kk img').src = gbMark();
    /* Zale Dec 22 11:36 (draft 3, option 1: the band is the title): one lockup on every episode, in the Watch tiles' order: the
       series on one small line (its mark in gold, its name, then the year and where you are in it), the band big, the song, the
       style words. Only the band gets the display lettering. An artist's own series is named by what it is, never the band again. */
    var kn = shm && shm.artist ? 'At Pickathon' : isSer ? (shm.show || lab) : (mlab || 'Pickathon').replace(/\s*\u00b7\s*$/, ''), kc = (i + 1) + ' of ' + n;
    var km = isSer ? (barY ? barY + ' \u00b7 ' : '') + 'Episode ' + kc : shm && shm.artist ? 'Video ' + kc : kc;
    var ks = g.querySelector('.kk span'); ks.textContent = ''; ks.appendChild(phEl('b', '', kn)); ks.appendChild(document.createTextNode(' ')); ks.appendChild(phEl('em', '', km));
    var ki = g.querySelector('.kk img'); ki.src = String(gbMark()).replace(/\/series_svg\/(?!gold\/)/, '/series_svg/gold/');
    g.querySelector('.kk').setAttribute('aria-label', (i + 1) + ' of ' + n + ', ' + lab + ': open the series liner notes');
    var gt0 = g.querySelector('.nm .ds-gt') || g.querySelector('.ds-gt'); gt0.textContent = a; gt0.style.fontSize = '';
    /* long names step the type down to fit two lines, never an ellipsis (Dec 20 audit: 'TAYLOR KINGMAN AND...') */
    requestAnimationFrame(function () { try { var fs = parseFloat(getComputedStyle(gt0).fontSize) || 30; while (gt0.scrollHeight > gt0.clientHeight + 1 && fs > 18) { fs -= 1; gt0.style.fontSize = fs + 'px'; } } catch (x) {} });
    g.querySelector('.gsl .ds-gk').textContent = (i + 1) + ' of ' + n + (lab ? ' \u00b7 ' + lab : '');
    g.querySelector('.gsl .ds-gt').textContent = a;
    var pn0 = g.querySelector('.gpin'); if (pn0) { var mk0 = g.querySelector('.kk img'); pn0.querySelector('img').src = (mk0 && gbMark()) || ''; pn0.querySelector('small').textContent = (i + 1) + ' of ' + n + (lab ? ' \u00b7 ' + lab : ''); pn0.querySelector('b').textContent = a; }
    var tb = g.querySelector('.gdk .tb'); if (tb) { var P1 = gbPhotos(t), yv = (String(t.u || '').match(/[?&]v=([\w-]{11})/) || String(t.u || '').match(/youtu\.be\/([\w-]{11})/) || String(t.u || '').match(/\/embed\/([\w-]{11})/) || [])[1], src1 = P1[0] || (yv ? 'https://i.ytimg.com/vi/' + yv + '/mqdefault.jpg' : '');   /* no photo: the video's own frame (Watch episodes) */
      if (!tb._dsErr) { tb._dsErr = 1; tb.addEventListener('error', function () { var u2 = tb._yv; if (u2 && tb.getAttribute('src') !== u2) { tb.src = u2; return; } tb.style.visibility = 'hidden'; }); tb.addEventListener('load', function () { tb.style.visibility = ''; }); }
      tb._yv = yv ? 'https://i.ytimg.com/vi/' + yv + '/mqdefault.jpg' : '';
      if (tb._s1 !== src1) { tb._s1 = src1; tb.style.visibility = 'hidden'; tb.src = src1; } if (t.po) tb.style.objectPosition = t.po; }
    var dn = g.querySelector('.gdk .dn'); if (dn) { var bs1 = String(E.song || '').trim(); if (/^(pt\.? ?\d|part \d|full set|title tbd|tbd)$/i.test(bs1)) bs1 = ''; dn.querySelector('.dk').textContent = gbSong(bs1) || barK; dn.querySelector('b').textContent = a; }
    /* long names step the type down so they fit two lines, never an ellipsis (label standard) */
    function barFit(el) { if (!el) return; el.style.fontSize = ''; requestAnimationFrame(function () { try { var fs = parseFloat(getComputedStyle(el).fontSize) || 16; el.style.setProperty('-webkit-line-clamp', 'unset'); el.style.display = 'block'; var lh = fs * 1.1, rows = 2; while (el.scrollHeight > lh * rows + 2 && fs > 13) { if (fs <= 14 && rows === 2) { rows = 3; continue; } fs -= 1; lh = fs * 1.1; el.style.setProperty('font-size', fs + 'px', 'important'); }   /* two lines down to 14px, then a third line, floor 13px (text floor) */ } catch (x) {} }); }
    barFit(dn && dn.querySelector('b'));
    /* one headline: past acts have the story's own in the notes, so the short hook is the headline only on the 2027 lineup */
    g.querySelector('.ds-ghook').textContent = shm && shm.key === 'lu27' ? gbHook(t) : '';
    try { g.querySelector('.ds-ghook').classList.toggle('s1no', !!(S1 && !dskMQ() && phAct(t.a || '', ''))); } catch (x) {}
    /* Dec 20 13:01 (Zale: "what video is playing?"): the song, in curly quotes, under the name (label standard); placeholders never show */
    var sg0 = String(E.song || '').trim(); if (/^(pt\.? ?\d|part \d|full set|title tbd|tbd)$/i.test(sg0)) sg0 = '';
    g.querySelector('.sg').textContent = gbSong(sg0);
    var gs0 = g.querySelector('.ds-gsty'); if (gs0) gs0.textContent = '';   /* the new band's style words arrive with its notes */
    var sb = g.querySelector('.stb'), k = shm && shm.key === 'lu27' ? 'act' : 'past', X = k === 'act' ? null : { y: String(t.y || (shm && shm.y) || '') };
    sb.setAttribute('data-pkstar', k); sb.setAttribute('data-id', a);
    if (X) sb.setAttribute('data-x', JSON.stringify(X)); else sb.removeAttribute('data-x');
    try { var son = !!(window.__pkStar && window.__pkStar.has(k, a, X)); sb.setAttribute('aria-pressed', son ? 'true' : 'false'); sb.setAttribute('aria-label', (son ? 'Unstar ' : 'Star ') + a); } catch (x) {}
    if (GB.mini) {
      GB.mini.querySelector('.ds-gt').textContent = a;
      /* Zale Dec 21 12:14-12:26 (Farm one glass unit): on the Farm the row inside the place card names the list it plays,
         "PADDOCK MUSIC 3 of 15", so it reads right after the visitor moves on to another neighborhood */
      var mk = GB.mini.querySelector('.ds-gk .mk'); if (mk) { mk.textContent = barK; var ul = GB.mini.querySelector('.ds-gk .ds-ul'); if (!ul) { ul = document.createElement('b'); ul.className = 'ds-ul'; mk.parentNode.insertBefore(ul, mk); } ul.textContent = document.documentElement.classList.contains('pkgl-on') ? (lab || mlab || '').replace(/^The (\d{4}) Lineup$/i, 'Pickathon $1') : ''; } barFit(GB.mini.querySelector('.ds-gt'));   /* mini is narrow: a lineup reads '3 of 85 · 2027' (bare year rule, Dec 14) */   /* mock v2 (Zale 23:46): the lineup's name is back on the mini; the star lives on the band card */   /* Zale 23:05: the series name and its ^ don't belong on the band; the console under it says which lineup */
      var ms = GB.mini.querySelector('.stb');
      ['data-pkstar', 'data-id', 'data-x', 'aria-pressed', 'aria-label'].forEach(function (k0) { var v0 = sb.getAttribute(k0); if (v0 == null) ms.removeAttribute(k0); else ms.setAttribute(k0, v0); });
    }
    /* photos: the band's own, changing on their own; the blurred copy is the card's tint */
    var P = gbPhotos(t), bs = g.querySelector('.bgs');
    if (bs._k !== P.join('|')) {
      bs._k = P.join('|'); bs.textContent = '';
      P.forEach(function (u, j) { var im = document.createElement('img'); im.alt = ''; im.src = u; if (t.po) im.style.objectPosition = t.po; im.style.opacity = j ? 0 : 1; bs.appendChild(im); });
      g.querySelector('.bgb img').src = P[0] || '';
      var dt = g.querySelector('.dots'); dt.textContent = '';
      if (P.length > 1) P.forEach(function (u, j) { dt.appendChild(phEl('i', j ? '' : 'on')); });
      GB.pi = 0;
    }
    /* R026: the thumbnail carries the band, its style and its 2027 set (day, time, stage) */
    var th = bs.querySelector('.gth') || bs.appendChild(phEl('p', 'gth'));
    th.innerHTML = ''; th.appendChild(phEl('b', '', a)); if (t.g) th.appendChild(phEl('span', '', t.g)); th.appendChild(phEl('em', '', t.kick || ''));
    if (GB.st !== 'play') { g.style.setProperty('--gb-vh', gbVH() + 'px'); var cu = g.querySelector('.ds-gcard'); cu.classList.add('up'); requestAnimationFrame(function () { g.style.setProperty('--gb-h', (cu.offsetHeight + 24) + 'px'); }); }
    /* the band's liner notes */
    var lh = g.querySelector('.gbn');
    g.querySelector('.nts .k').textContent = a ? 'The story of ' + a : 'Liner notes';
    if (lh._a !== a) {
      lh._a = a;
      if (lh.shadowRoot) lh.shadowRoot.innerHTML = '';
      try {
        if (window.__pkLiner) window.__pkLiner(a, lh).then(function (ok) {
          if (ok === 'wait') return setTimeout(function () { if (lh._a === a) { lh._a = ''; gbPaint(); } }, 800);
          /* one sheet: the notes sit straight on the sheet, not in a second card inside it */
          try { phEndLike(g); } catch (x) {}
          try { var st = document.createElement('style'); st.textContent = '.phone,.screen,.ap2,.ap2f{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;margin-top:0!important}'; lh.shadowRoot.appendChild(st); } catch (x) {}
        });
      } catch (x) {}
    }
    /* a repaint of the same band on the same card (the notes arriving late, a tick) keeps where the visitor scrolled */
    var pk0 = ((Q[i] || {}).u || '') + '|' + ((shm && shm.key) || '') + '|' + Q.length;
    if (GB.pk !== pk0) { GB.pk = pk0; g.querySelector('.sc').scrollTop = 0; }
    gbSer(g); phEnd(g); nbSoon();
    g.classList.toggle('ds-hasbk', !S1 && !!(PH.dcStk && PH.dcStk.length));
  }
  /* Zale 01:21-01:45 and 03:24 (R032 one pattern): on the phone a series (Watch, a stage series, an artist series like
     'Lake Street Dive at Pickathon') carries the same parts as the desktop card after the band's notes: the series and this
     season's theme, then the season's episodes as 4:5 tiles with the words on the photo (Episode N, band, song), tap to play */
  function gbSeaSheet() {
    var old = document.getElementById('ds-gsea'); if (old) old.remove();
    if (!curYr || !curYr.ys) return;
    var ov = phEl('div'); ov.id = 'ds-gsea';
    var sh = phEl('div', 'sh'); ov.appendChild(sh);
    /* Zale 08:58 ("it won't close"): the sheet always shows its way out: a Back button top left, the handle and the dimmed area close it,
       and so does a pull down on the sheet */
    var kill = function () { ov.remove(); document.removeEventListener('keydown', esc, true); }, esc = function (e) { if (e.key === 'Escape') kill(); };
    document.addEventListener('keydown', esc, true);
    var hd0 = phEl('i', 'hd'); hd0.onclick = function (e) { e.stopPropagation(); kill(); }; sh.appendChild(hd0);
    var tp = phEl('div', 'tp'), bk = phEl('button', 'bk'); bk.type = 'button'; bk.setAttribute('aria-label', 'Back');
    bk.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>';
    bk.onclick = function (e) { e.stopPropagation(); kill(); };
    tp.appendChild(bk); tp.appendChild(phEl('p', 'k', 'Seasons')); sh.appendChild(tp);
    var ty0 = null; sh.addEventListener('touchstart', function (e) { ty0 = sh.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    sh.addEventListener('touchmove', function (e) { if (ty0 !== null && e.touches[0].clientY - ty0 > 70) { ty0 = null; kill(); } }, { passive: true });
    var gr = phEl('div', 'gr'); sh.appendChild(gr);
    curYr.ys.map(String).slice().sort(function (a, c) { return +c - +a; }).forEach(function (y) {
      var pk = null; try { pk = curYr.peek ? curYr.peek(y) : null; } catch (x) {}
      var cur = y === String(shm && shm.y), it = phEl('button', 'it' + (cur ? ' on' : '')); it.type = 'button';
      it.appendChild(phEl('b', '', y));
      var n = cur ? Q.length : pk && pk.n, hl = (cur ? shm.h : pk && pk.h) || '';
      it.appendChild(phEl('small', '', n ? n + (n === 1 ? ' episode' : ' episodes') : ''));
      if (hl) it.appendChild(phEl('em', '', hl));
      it.onclick = function (e) { e.stopPropagation(); kill(); if (cur) return; var rr = null; try { rr = curYr.pick(y); } catch (x) {} if (rr && rr.list && rr.list.length) show(rr.list, rr.label, true, rr.yr, rr.ctx); };
      gr.appendChild(it); (gr._it || (gr._it = [])).push({ el: it, y: y, cur: cur, n: n });
    });
    seaDress(gr._it || []);
    ov.onclick = function (e) { if (e.target === ov) kill(); };
    if (!document.getElementById('ds-gsea-css')) {
      var st = document.createElement('style'); st.id = 'ds-gsea-css';
      st.textContent = '#ds-gsea{position:fixed;inset:0;z-index:2147483640;background:rgba(10,8,9,.45);display:flex;align-items:flex-end}' +
        '#ds-gsea .sh{width:100%;max-height:82svh;overflow:auto;padding:12px 16px calc(24px + env(safe-area-inset-bottom,0px));border-radius:28px 28px 0 0;background:rgba(36,31,33,.72);-webkit-backdrop-filter:blur(26px) saturate(1.5);backdrop-filter:blur(26px) saturate(1.5);box-shadow:inset 0 .5px 0 rgba(255,255,255,.3)}' +
        '#ds-gsea .hd{display:block;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72));margin:0 auto 14px}' +
        '#ds-gsea .tp{display:flex;align-items:center;gap:12px;margin:0 0 12px}#ds-gsea .bk{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:rgba(20,17,18,.45);box-shadow:inset 0 0 0 1.5px rgba(242,237,227,.5);color:#F2EDE3;display:grid;place-items:center;cursor:pointer}#ds-gsea .hd{cursor:pointer;padding:6px 0}#ds-gsea .k{margin:0;font:800 13px/1 "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#C9C2B5}' +
        '#ds-gsea .gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start}' +
        '#ds-gsea .it{display:flex;flex-direction:column;align-items:flex-start;gap:5px;min-height:96px;padding:12px 14px;border:0;border-radius:18px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1.5px rgba(242,237,227,.18);color:#F2EDE3;text-align:left;cursor:pointer}' +
        '#ds-gsea .it.on{background:rgba(242,237,227,.08);box-shadow:inset 0 0 0 2px #F2EDE3}#ds-gsea .it.on b{color:#F2CF62}' +
        '#ds-gsea .it b{font:400 24px/1 "Pickathon 2014",sans-serif!important}#ds-gsea .it small{font:700 13px/1.2 "Bricolage Grotesque",system-ui,sans-serif;color:#C9C2B5}' +
        '#ds-gsea .it em{font:500 13px/1.35 "Bricolage Grotesque",system-ui,sans-serif;font-style:normal;color:#A89F92}';
      document.head.appendChild(st);
    }
    document.body.appendChild(ov);
  }
  function gbSerCss(P) {
    var Q0 = function (x) { return P + x; };
    return Q0('.gser{padding:26px 20px 34px;border-top:1px solid rgba(255,255,255,.1);border-bottom:1px solid rgba(255,255,255,.1);margin-bottom:18px}') +
      Q0('.gsh{display:flex;align-items:center;gap:12px}') + Q0('.gsh img{flex:none;width:44px!important;height:44px!important;border-radius:10px!important;background:#F2EDE3!important;padding:5px!important;object-fit:contain!important;box-sizing:border-box!important}') +
      Q0('.gsn{display:flex;flex-direction:column;gap:5px;min-width:0}') +
      Q0('.gsn b{font:400 22px/1.02 "Pickathon 2014",sans-serif!important;text-transform:uppercase!important;color:#F2EDE3!important;letter-spacing:0!important}') +
      Q0('.gsn em{font:800 12px/1 "Bricolage Grotesque",system-ui,sans-serif!important;font-style:normal!important;letter-spacing:.14em!important;text-transform:uppercase!important;color:#F2CF62!important}') +
      Q0('.grd .th{margin:14px 0 0!important;font:700 17px/1.35 "Bricolage Grotesque",system-ui,sans-serif!important;color:#F2EDE3!important}') +
      Q0('.grd .ln{margin:8px 0 0!important;font:500 15px/1.45 "Bricolage Grotesque",system-ui,sans-serif!important;color:#C9C2B5!important}') +
      Q0('.ggr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:18px}') +
      Q0('.ggr>button{position:relative;aspect-ratio:4/5;border:0;padding:0;border-radius:14px;overflow:hidden;background:#2a2527;cursor:pointer;text-align:left;color:#F2EDE3}') +
      Q0('.ggr>button img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}') +
      Q0('.ggr>button::after{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(transparent 28%,rgba(12,10,11,.55) 52%,rgba(12,10,11,.96))}') +
      Q0('.ggr>button::before{content:"";position:absolute;inset:0;z-index:3;border-radius:14px;pointer-events:none}') +
      Q0('.ggr>button.on::before{box-shadow:inset 0 0 0 2px #F2EDE3}') +
      Q0('.ggr .gtx{position:absolute;left:10px;right:10px;bottom:10px;z-index:2;display:flex;flex-direction:column;gap:4px}') +
      Q0('.ggr .gtx small{display:flex!important;align-items:center;gap:6px}') + Q0('.ggr .gtx small img.gsi{position:static!important;inset:auto!important;flex:none;width:16px!important;height:16px!important;object-fit:contain!important}') +
      Q0('.ggr .gtx small{font:800 10.5px/1 "Bricolage Grotesque",system-ui,sans-serif!important;letter-spacing:.14em!important;text-transform:uppercase!important;color:#F2CF62!important}') +
      Q0('.ggr .gtx b{font:400 16px/1.02 "Pickathon 2014",sans-serif!important;text-transform:uppercase!important;color:#F2EDE3!important;letter-spacing:0!important}') +
      Q0('.ggr .gtx em{font:600 12.5px/1.25 "Bricolage Grotesque",system-ui,sans-serif!important;font-style:normal!important;color:#D9D2C6!important}') +
      Q0('.ggr .gnp{display:none;position:absolute;left:10px;top:10px;z-index:2;font:800 10.5px/1 "Bricolage Grotesque",system-ui,sans-serif!important;font-style:normal!important;letter-spacing:.1em!important;text-transform:uppercase!important;color:#F2CF62!important;background:rgba(20,17,18,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:inset 0 0 0 1px rgba(242,207,98,.55);padding:6px 9px;border-radius:999px}') +
      Q0('.ggr>button.on .gnp{display:block}') +
      Q0('.gyl{display:flex;flex-direction:column;gap:10px;margin:14px 0 4px}') + Q0('.gy{display:flex;align-items:center;gap:12px}') +
      Q0('.gy img{flex:none;width:44px!important;height:44px!important;border-radius:10px!important;object-fit:contain!important;background:#F2EDE3!important;padding:3px!important;box-sizing:border-box}') +
      Q0('.gyt{display:flex;flex-direction:column;gap:3px;min-width:0}') + Q0('.gyt b{font:800 14px/1 "Bricolage Grotesque",system-ui,sans-serif!important;letter-spacing:.12em!important;color:#F2CF62!important}') +
      Q0('.gyt em{font:600 14px/1.3 "Bricolage Grotesque",system-ui,sans-serif!important;font-style:normal!important;color:#D9D2C6!important}') +
            Q0('.gsea{display:flex;align-items:center;gap:12px;width:100%;margin:18px 0 0;padding:8px 14px 8px 8px;border-radius:16px;border:1px solid rgba(242,237,227,.18);background:rgba(36,31,33,.55);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#F2EDE3;text-align:left;cursor:pointer;min-height:64px;box-sizing:border-box}') +
            Q0('.gpt{flex:none;width:48px;height:60px;border-radius:9px;overflow:hidden;background:#2a2527}') + Q0('.gpt img{width:100%!important;height:100%!important;object-fit:cover!important;display:block}') +
            Q0('.gst{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}') + Q0('.gst b{font:800 16px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;color:#F2EDE3!important}') +
            Q0('.gst small{font:700 12px/1.2 "Bricolage Grotesque",system-ui,sans-serif!important;letter-spacing:.08em;text-transform:uppercase;color:#F2CF62!important}') + Q0('.gcv{flex:none;display:flex;color:#C9C2B5}') +
            Q0('.grm{display:inline-flex;align-items:center;gap:4px;min-height:44px;margin:2px 0 -6px;padding:0;border:0;background:none;color:#F2CF62;font:700 15px/1 "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer}') + Q0('.grm.on svg{transform:rotate(180deg)}');
  }
  /* Zale Dec 22 01:08 (no queue button on a series): the queue button and the series line both go to this page's series section,
     which is the list of episodes */
  function gbToSer() {
    var g = GB.el; if (!g || !g.classList.contains('ds-ser1')) return false;
    var sc = g.querySelector('.sc'), L = g.querySelector('.gbn'), w = sc && (sc.querySelector(':scope > .gser') || (L && L.shadowRoot && L.shadowRoot.querySelector('.gser')));
    if (!w) return false;
    var top = sc.scrollTop + w.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8;
    try { sc.scrollTo({ top: top, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } catch (x) { sc.scrollTop = top; }
    return true;
  }
  function gbSer(g) {
    var sc = g.querySelector('.sc'); if (!sc) return;
    if (S1 && !dskMQ()) { var w9 = sc.querySelector(':scope > .gser'); if (w9) w9.remove(); g.classList.remove('ds-ser1'); if (o) o.classList.remove('ds-ser1'); return; }   /* the player is for watching; the series lives on its own page (Zale 14:03) */
    var isS = !!(shm && /^ser:/.test(shm.key || '')), isA = !!(shm && shm.artist);
    var L0 = g.querySelector('.gbn'), w = sc.querySelector(':scope > .gser') || (L0 && L0.shadowRoot && L0.shadowRoot.querySelector('.gser'));
    var on1 = (isS || isA) && Q.length >= 2; g.classList.toggle('ds-ser1', on1); if (o) o.classList.toggle('ds-ser1', on1);
    if (!on1) { if (w) w.remove(); return; }
    var key = (shm.key || '') + '|' + (shm.y || '') + '|' + Q.length;
    if (!w || w._k !== key) {
      if (w) w.remove();
      w = phEl('div', 'gser'); w._k = key; sc.appendChild(w);
      var nm = isS ? (shm.show || '') : ((Q[0] && (Q[0].a || meta(Q[0]).a)) || shm.label || '') + ' at Pickathon';
      var hd = phEl('div', 'gsh'), mk = document.createElement('img'); mk.alt = ''; mk.src = gbMark();
      var tx = phEl('span', 'gsn'); tx.appendChild(phEl('b', '', nm));
      tx.appendChild(phEl('em', '', isS ? (shm.y ? 'Season ' + shm.y : '') : Q.length + ' videos'));
      hd.appendChild(mk); hd.appendChild(tx); w.appendChild(hd);
      /* Zale Dec 21 15:47, one pattern: series mark and name, the series story (more under Read more), then the glass season picker
         (a poster of the season playing, tap for every season's poster), then the episodes */
      var rd = phEl('div', 'grd'); w.appendChild(rd);
      var sb0 = null;
      if (isS && curYr && curYr.ys && curYr.ys.length > 1) {
        sb0 = phEl('button', 'gsea'); sb0.type = 'button'; sb0.setAttribute('aria-haspopup', 'true');
        var sp0 = phEl('span', 'gpt'), pi0 = document.createElement('img'); pi0.alt = ''; pi0.loading = 'lazy';
        var P0 = Q[0] ? gbPhotos(Q[0]) : []; if (P0[0]) pi0.src = P0[0]; sp0.appendChild(pi0); sb0.appendChild(sp0);
        var st0 = phEl('span', 'gst'); st0.appendChild(phEl('b', '', 'Season ' + (shm.y || '')));
        st0.appendChild(phEl('small', '', Q.length + ' episodes · ' + curYr.ys.length + ' seasons'));
        sb0.appendChild(st0);
        var cv0 = phEl('i', 'gcv'); cv0.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="down" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 9l7 7 7-7"/></g></svg>';
        sb0.appendChild(cv0);
        sb0.onclick = function (e) { e.stopPropagation(); gbSeaSheet(); };
        w.appendChild(sb0);
      }
      if (isS) try { wep().then(function (D) {
        var S = ((D && D.sh) || []).filter(function (x) { return x.t === shm.show; })[0]; if (!S) return;
        var se = (S.sea || {})[String(shm.y || '')] || {}, b = se.build || {};
        if (se.h) rd.appendChild(phEl('p', 'th', se.h));
        if (S.ln) rd.appendChild(phEl('p', 'ln', S.ln));
        /* Zale 15:47: the series' own short story (Copy's series_story, joined by Lineup & Watch as S.st) and this season's text sit under Read more */
        var more = [S.st, se.r].filter(Boolean);
        if (more.length) {
          var rr = phEl('div', 'gmo'); rr.hidden = true; more.forEach(function (x) { rr.appendChild(phEl('p', 'ln', x)); }); rd.appendChild(rr);
          var rm = phEl('button', 'grm'); rm.type = 'button'; rm.innerHTML = 'Read more <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="down" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5 9l7 7 7-7"/></g></svg>';
          rm.onclick = function (e) { e.stopPropagation(); rr.hidden = !rr.hidden; rm.classList.toggle('on', !rr.hidden); rm.firstChild.nodeValue = rr.hidden ? 'Read more ' : 'Less '; };
          rd.appendChild(rm);
        }
        if (sb0) {
          var nm = b.concept_name || se.n || ''; if (nm) { sb0.querySelector('.gst b').textContent = nm; sb0.querySelector('.gst small').textContent = 'Season ' + shm.y + ' · ' + Q.length + ' episodes'; }
          var sf = function (f) { return f.slice(0, 2) === 'y:' ? 'https://i.ytimg.com/vi/' + f.slice(2) + '/hqdefault.jpg' : f.indexOf('/') >= 0 ? f : 'tools/lineup_2027_r1/img/' + f; };
          var c = se.p || se.cover || b.photo; if (c) { pi0.src = sf(c[0]); pi0.style.objectPosition = c[1] || '50% 40%'; }
        }
      }); } catch (x) {}
      /* Zale Dec 21 11:20: an artist's own series has its own short notes, factual: their Pickathon summers as the year marks, each
         with the stages they played that year, and how many sets over how many summers (from the timeline feed, never typed by hand) */
      if (isA) try {
        var an = (Q[0] && (Q[0].a || meta(Q[0]).a)) || shm.artist || '';
        wep().then(function (D) {
          var row = ((D && D.ar) || []).filter(function (x) { return x[0] === an; })[0], sl = row && row[1];
          return sl ? dcTLLoad(sl) : null;
        }).then(function (T) {
          if (!T || !rd.isConnected) return;
          var vis = (T.beats || []).filter(function (b) { return b.kind === 'pickathon'; }), ns = 0, ys = [];
          vis.forEach(function (b) { var y = String(b.y || b.date || '').slice(0, 4); if (y && ys.indexOf(y) < 0) ys.push(y); ns += (b.sets || []).length || 1; });
          if (!ys.length) (T.pickathon || []).forEach(function (y) { ys.push(String(y)); });
          if (!ys.length) return;
          ys.sort();
          var lg = phEl('div', 'gyl');
          ys.forEach(function (y) {
            var b = vis.filter(function (v) { return String(v.y || v.date || '').slice(0, 4) === y; })[0], it = phEl('span', 'gy');
            var im = document.createElement('img'); im.alt = 'Pickathon ' + y; im.src = 'i/yb/y' + y.slice(2) + '.webp'; it.appendChild(im);
            var tx2 = phEl('span', 'gyt'); tx2.appendChild(phEl('b', '', y));
            var st = ((b && b.sets) || []).map(function (z) { return /session/i.test(z.stage) ? z.stage.replace(/\s*Sessions?$/i, ' session') : z.stage; }).filter(Boolean);
            if (st.length) tx2.appendChild(phEl('em', '', st.join(', ')));
            it.appendChild(tx2); lg.appendChild(it);
          });
          rd.appendChild(phEl('p', 'ln', ns + (ns === 1 ? ' set' : ' sets') + ' over ' + ys.length + (ys.length === 1 ? ' summer' : ' summers')));
          rd.appendChild(lg);
        }).catch(function () {});
      } catch (x) {}
      var gr = phEl('div', 'ggr'); w.appendChild(gr);
      Q.forEach(function (t, j) {
        var E = meta(t), b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-j', j);
        var P = gbPhotos(t), im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.src = P[0] || ''; if (t.po) im.style.objectPosition = t.po;
        b.appendChild(im);
        var sp = phEl('span', 'gtx');
        sp.appendChild(phEl('small', '', isS ? 'Episode ' + (j + 1) : (t.y ? 'Pickathon ' + t.y : '')));
        sp.appendChild(phEl('b', '', t.a || E.a || ''));
        var sg = String(E.song || '').trim(); if (sg && !/^(pt\.? ?\d|part \d|full set|title tbd|tbd)$/i.test(sg)) sp.appendChild(phEl('em', '', '\u201c' + sg + '\u201d'));
        b.appendChild(sp); b.appendChild(phEl('i', 'gnp', 'Now playing'));
        b.onclick = function () { if (j === i) { sc.scrollTop = 0; return; } i = j; gbPaint(); GB.wt = 0; GB.loaded = -1; gbPlayGo(); sc.scrollTop = 0; };
        gr.appendChild(b);
      });
    }
    /* Zale 08:54 + label standard: an artist's own series mixes series, so every tile's top line is that video's series (mark and
       name: Galaxy Barn, Slab Sessions...), and each tile shows that video's own still, never the band photo twice */
    if (isA && !w._sr) { w._sr = 1; try { wep().then(function (D) {
      var M = {}, src = function (f) { return f.slice(0, 2) === 'y:' ? 'https://i.ytimg.com/vi/' + f.slice(2) + (f.indexOf('/', 2) > 0 ? '.jpg' : '/maxresdefault.jpg') : f.indexOf('/') >= 0 ? f : 'tools/lineup_2027_r1/img/' + f; };
      ((D && D.e) || []).forEach(function (x) { var S = (D.sh || [])[x[3]]; M[x[0]] = { t: S && S.t, si: S && S.si, im: x[5] ? src(x[5]) : '', po: x[6] || '' }; });
      [].forEach.call(w.querySelectorAll('.ggr>button'), function (b) {
        var t = Q[+b.getAttribute('data-j')] || {}, u = String(t.u || ''), m = u.match(/[?&]v=([\w-]{11})/) || u.match(/youtu\.be\/([\w-]{11})/) || u.match(/\/embed\/([\w-]{11})/), vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
        var k = m ? 'Y' + m[1] : vm ? 'V' + vm[1] + (vm[2] ? '/' + vm[2] : '') : '', r = M[k] || (vm && Object.keys(M).filter(function (z) { return z.indexOf('V' + vm[1]) === 0; }).map(function (z) { return M[z]; })[0]);
        var sm = b.querySelector('.gtx small'); if (!sm) return;
        var nm = (r && r.t) || meta(t).vn || '';
        if (nm) { sm.textContent = ''; if (r && r.si) { var mk = document.createElement('img'); mk.alt = ''; mk.src = r.si; mk.className = 'gsi'; sm.appendChild(mk); } sm.appendChild(document.createTextNode(nm)); }
        /* Zale Dec 21 10:50: a full set (A Concert A Day) is marked as one: its top line names the stage it was filmed on (Video
           Catalog's index, D.fsv), its song line says Full set, and it shows a set photo from the photo library (D.f), never the
           ACAD thumbnail and never a picture another tile already uses */
        var fs = D && D.fsv && D.fsv[u], ff = fs && (D.f || []).filter(function (z) { return z[0] === u; })[0];
        if (fs) {
          sm.textContent = ''; if (fs[1]) { var fmk = document.createElement('img'); fmk.alt = ''; fmk.src = fs[1]; fmk.className = 'gsi'; sm.appendChild(fmk); } sm.appendChild(document.createTextNode(fs[0] || 'A Concert A Day'));
          var fe = b.querySelector('.gtx em'); if (!fe) { fe = document.createElement('em'); b.querySelector('.gtx').appendChild(fe); } fe.textContent = 'Full set';
          var fp = ff && ff[3] ? src(ff[3]) : '', used = [].map.call(w.querySelectorAll('.ggr>button img:not(.gsi)'), function (z) { return z !== b.querySelector('img:not(.gsi)') ? String(z.src) : ''; });
          var fim = b.querySelector('img:not(.gsi)');
          if (fp && fim && used.every(function (z) { return z.indexOf(fp.split('/').pop()) < 0; })) { fim.src = fp; fim.style.objectPosition = ff[4] || '50% 35%'; return; }
          if (fp && fim) { b.setAttribute('data-dupphoto', fp.split('/').pop()); }
        }
        var still = (r && r.im) || (m ? 'https://i.ytimg.com/vi/' + m[1] + '/maxresdefault.jpg' : '');
        var im = b.querySelector('img:not(.gsi)'); if (still && im) { if (m && !(r && r.im)) im.onload = function () { if (im.naturalWidth <= 120) im.src = 'https://i.ytimg.com/vi/' + m[1] + '/sddefault.jpg'; }; im.src = still; if (r && r.po) im.style.objectPosition = r.po; }
      });
    }); } catch (x) {} }
    [].forEach.call(w.querySelectorAll('.ggr>button'), function (b) { b.classList.toggle('on', +b.getAttribute('data-j') === i); });
    /* one card order (rubric A1): the series section sits after the band's notes and timeline and before If you like, which lives in
       the liner's shadow root, so the section moves in there (with its own copy of the styles) once the liner has drawn */
    (function place(n) {
      /* Zale Dec 21 11:20 (supersedes 10:41 and 10:48): every card, an artist's own series too, keeps the one template: the episode
         (band, liner notes), then the series notes, then the episodes. Coming from a timeline, the card scrolls down to them instead. */
      var L = g.querySelector('.gbn'), R = L && L.shadowRoot, yl = R && R.querySelector('section.shelf.yl');

      if (yl) {
        if (!R.getElementById('ds-gser-s')) { var s2 = document.createElement('style'); s2.id = 'ds-gser-s'; s2.textContent = gbSerCss('') + '.shelf.yl em,.shelf.yl .ut em{white-space:normal!important;text-overflow:clip!important;overflow:visible!important;display:block!important}'; R.appendChild(s2); }
        if (w.nextSibling !== yl) yl.parentNode.insertBefore(w, yl);
        return;
      }
      if (w.parentNode !== sc && !(R && R.contains(w))) sc.appendChild(w);
      if (n < 20) setTimeout(function () { if (GB.el === g && sc.contains(w) || (R && R.contains(w))) place(n + 1); }, 500);
    })(0);
    if (!document.getElementById('ds-gbbk')) { var sb = document.createElement('style'); sb.id = 'ds-gbbk';
      sb.textContent = 'html body .pk-gbc.ds-hasbk .gc.l svg:not(#pkz){transform:rotate(90deg);transition:transform .2s}' +
        'html body .ds-ser1 .pk-gbq:not(#pkz){display:none!important}';
      document.head.appendChild(sb); }
    if (!document.getElementById('ds-gser')) { var st = document.createElement('style'); st.id = 'ds-gser'; st.textContent = gbSerCss('html body .pk-gbc .sc:not(#pkz):not(#pky) '); document.head.appendChild(st); }
  }
  /* THE END OF A BAND'S PAGE ON THE PHONE (Zale Dec 25 22:42: "this is not how we built the coming up, right now playing ... and if you like").
     The same two rows as the computer card (Zale Dec 23 01:08): Up next, with Now playing first and the band before it a nudge back, then
     If you like. One 4:5 card for both, words on the photo once, rows running to both screen edges. */
  var PE_CSS = '.pkend{display:block;margin:28px 0 0;color:var(--ds-text)}.pkend .ps{padding:26px 0 0;border-top:1px solid var(--ds-line);margin:0 0 30px}.pkend .ps[hidden]{display:none}' +
    '.pkend .ph{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:0 16px;margin:0 0 10px}.pkend .ph h3{margin:0;font:400 22px/1.1 var(--ds-font-display);letter-spacing:.02em;text-transform:uppercase;color:var(--ds-text);overflow-wrap:anywhere}' +
    '.pkend .sf{flex:none;display:flex;align-items:center;gap:10px;min-height:44px;padding:0;border:0;background:none;color:var(--ds-text);font:600 15px/1 var(--ds-font);cursor:pointer}.pkend .sf i{position:relative;width:44px;height:26px;border-radius:13px;background:var(--ds-line-strong)}.pkend .sf i::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:var(--ds-text);transition:transform .2s}.pkend .sf[aria-pressed=true] i{background:var(--ds-gold)}.pkend .sf[aria-pressed=true] i::after{transform:translateX(18px)}' +
    '.pkend .rw{position:relative;display:flex;gap:14px;padding:0 16px;scroll-padding-left:16px;overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;scrollbar-width:none;scroll-snap-type:x proximity}.pkend .rw::-webkit-scrollbar{display:none}' +
    '.pkend .un h3{margin-right:auto}.pkend .ar{flex:none;width:44px;height:44px;display:grid;place-items:center;padding:0;border-radius:50%;border:1.5px solid var(--ds-line-strong);background:none;color:var(--ds-text);cursor:pointer}.pkend .ar:disabled{opacity:.3}.pkend .un .rw{scroll-padding-left:var(--pe,16px)}';
  /* the small line on an Up next card, one place for the phone and the computer (Zale Dec 25 23:35) */
  function peSub(t) {
    var so = String(meta(t).song || t.s || '').trim(); if (/^(pt\.? ?\d|part \d|full set|title tbd|tbd)|@|\bstage\s*$/i.test(so)) so = '';
    return t.kick || (so ? gbSong(so.replace(/^["\u201c]|["\u201d]$/g, '')) : t.y ? 'Pickathon ' + t.y : '');
  }
  function peCard(im, po, k, n, sub) { return window.pkVideoCard({ img: im, po: po, top: k, name: n, sub: sub }); }   /* the shared card, start/0022 */
  function phEnd(g) {
    var nts = g.querySelector('.nts'); if (!nts) return;
    var E = nts.querySelector('.pkend');
    if (dskMQ()) { if (E) E.remove(); return; }
    if (!document.getElementById('pkend-css')) { var st = document.createElement('style'); st.id = 'pkend-css'; st.textContent = PE_CSS; document.head.appendChild(st); }
    if (!E) {
      E = phEl('div', 'pkend');
      E.innerHTML = '<section class="ps un" hidden><div class="ph"><h3 class="pkp-head">Up next</h3><button type="button" class="sf" aria-pressed="false">Shuffle<i></i></button><button type="button" class="ar" aria-label="Earlier"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg></button><button type="button" class="ar" aria-label="More"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="forward" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8.5 5l7 7-7 7"/></g></svg></button></div><div class="rw"></div></section><section class="ps yl" hidden><div class="ph"><h3 class="pkp-head"></h3></div><div class="rw"></div></section>';
      E.querySelector('.sf').onclick = function (e) { e.stopPropagation(); GB.shuf = !GB.shuf; phEndOn(); var x = g.querySelector('.ctl .sf'); if (x) x.setAttribute('aria-pressed', GB.shuf ? 'true' : 'false'); };
      E.querySelector('.un .rw').addEventListener('scroll', function () { if (this.scrollLeft + this.clientWidth > this.scrollWidth - 500) peMore(this); peEnds(E); }, { passive: true });
      [].forEach.call(E.querySelectorAll('.ar'), function (b, n) { b.onclick = function (e) { e.stopPropagation(); var q = E.querySelector('.un .rw'), c = q.firstChild; q.scrollBy({ left: (n ? 1 : -1) * 2 * ((c ? c.offsetWidth : 160) + 14), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }; });
      nts.appendChild(E);
    }
    var un = E.querySelector('.un'), rw = un.querySelector('.rw'), sig = i + '|' + Q.length + '|' + ((shm && shm.key) || '') + '|' + ((Q[i] || {}).u || (Q[i] || {}).a);
    if (E._s !== sig) {
      E._s = sig; un.hidden = Q.length < 2; rw.textContent = ''; rw._n = 0;
      E._b = Q.length > 2 ? 1 : 0;
      if (!un.hidden) { peMore(rw); var now = rw.querySelector('.now'); if (now) { var pk = E._b ? Math.round(now.offsetWidth * .34) + 14 : 16; rw.style.setProperty('--pe', pk + 'px'); rw.scrollLeft = Math.max(0, now.offsetLeft - pk); } peEnds(E); }   /* a third of the band before shows, as on the computer */
      phEndLike(g);
    }
    phEndOn();
  }
  function peEnds(E) { var q = E.querySelector('.un .rw'), b = E.querySelectorAll('.ar'); b[0].disabled = q.scrollLeft < 8; b[1].disabled = q._n >= Q.length && q.scrollLeft + q.clientWidth > q.scrollWidth - 8; }
  /* the list goes round, as playing does: the band before, the one on now, then the rest in order, 14 at a time */
  function peMore(rw) {
    var E = rw.closest('.pkend'), n = Q.length, z = Math.min(n, rw._n + 14);
    for (; rw._n < z; rw._n++) (function (j) {
      var t = Q[j] || {}, b = peCard(gbPhotos(t)[0], t.po, '', t.a || meta(t).a || '', peSub(t));
      if (j === i) { b.classList.add('now'); b.setAttribute('aria-current', 'true'); } else if (E._b && j === (i - 1 + n) % n) b.classList.add('was');
      b.onclick = function (e) {
        e.stopPropagation(); var sc = g0().querySelector('.sc');
        if (j !== i) { i = j; gbPaint(); GB.wt = 0; GB.loaded = -1; gbPlayGo(); }
        if (sc) sc.scrollTop = 0;
      };
      rw.appendChild(b);
    })((i - E._b + rw._n + n) % n);
    function g0() { return GB.el || document; }
  }
  /* If you like: read from the band's notes once they arrive, drawn in the same card; the notes' own row steps aside */
  function phEndLike(g) {
    var E = g.querySelector('.pkend'), L = g.querySelector('.gbn'), R = L && L.shadowRoot; if (!E || dskMQ()) return;
    var y = E.querySelector('.yl'), src0 = R && R.querySelector('section.shelf.yl'), C = src0 ? src0.querySelectorAll('.card[data-art]') : [], rw = y.querySelector('.rw');
    y.hidden = !C.length; rw.textContent = ''; if (!C.length) return;
    src0.style.setProperty('display', 'none', 'important');
    y.querySelector('h3').textContent = 'If you like ' + (L._a || '');
    [].forEach.call(C, function (c) {
      var im = c.querySelector('img'), ay = c.getAttribute('data-ay') || '';
      var b = peCard(im && im.getAttribute('src'), im && im.style.objectPosition, ay ? 'Pickathon ' + ay : '', c.getAttribute('data-an') || '', '');
      b.onclick = function (e) { e.stopPropagation(); if (window.__pkArtistPlay) { phFrom(); window.__pkArtistPlay(c.getAttribute('data-art'), ay, '', ''); } };
      rw.appendChild(b);
    });
    rw.scrollLeft = 0;
  }
  function phEndOn(pl) {
    var E = GB.el && GB.el.querySelector('.pkend'); if (!E) return;
    if (pl === undefined) pl = GB.st === 'play' && fr && !PH.paused;
    var k = E.querySelector('.now .tx i'); if (k) { k.textContent = 'Now playing'; k.closest('.now').classList.toggle('on', !!pl); }
    E.querySelector('.sf').setAttribute('aria-pressed', GB.shuf ? 'true' : 'false');
  }
  /* both play buttons (the card's and the slim row's) always show the same thing */
  function gbIcons(pl) {
    var g = GB.el;
    if (!g) return;
    g.querySelectorAll('.ctl .pp,.gsl .pp').forEach(function (b) { b.innerHTML = pl ? GBI.pz : GBI.pl; b.setAttribute('aria-label', pl ? 'Pause' : 'Play'); });
    phEndOn(pl);
  }
  /* Dec 20 13:26 (Zale): reading deep in the notes, play and pause never move the page; only near the top does the card glide to the video */
  function gbDeep() { var sc = GB.el && GB.el.querySelector('.sc'); return !!(sc && sc.scrollTop > 60); }
  function gbState(st, anim) {
    var g = GB.el;
    if (!g) return;
    var c = g.querySelector('.ds-gcard'), stg = g.querySelector('.stg');
    var b0 = anim ? c.getBoundingClientRect().top : 0;
    GB.st = st;
    var pl = st === 'play';
    if (!pl) g.classList.remove('is-slim');
    o.classList.toggle('pk-gb-card', !pl);
    g.classList.toggle('is-play', pl);
    if (pl) {
      var vh = gbVH();
      g.style.setProperty('--gb-vh', vh + 'px');
      c.classList.add('up');
      g.style.setProperty('--gb-h', (c.offsetHeight + 24) + 'px');
    } else {
      /* R026: the card state keeps the same short shape: the frame on top, the card right under it */
      g.style.setProperty('--gb-vh', gbVH() + 'px');
      c.classList.add('up');
      g.style.setProperty('--gb-h', (c.offsetHeight + 24) + 'px');
    }
    gbIcons(pl);
    if (anim) {
      var b1 = c.getBoundingClientRect().top;
      c.style.transition = 'none';
      c.style.transform = 'translateY(' + (b0 - b1) + 'px)';
      void c.offsetWidth;
      c.style.transition = '';
      c.style.transform = '';
    }
  }
  /* Dec 20 13:01 (Zale: the next band asked Tap for sound again): when a run mixes YouTube and Vimeo, the other host's player is made
     (silent, parked) inside the visitor's own play tap, so the sound tap reaches it too and the next band starts with sound */
  function preEng() {
    if (!box || !Q.length) return;
    var cur = Q[i] && src(Q[i].u), ck = cur ? (cur.y ? 'y' : 'v') : '';
    for (var j = 1; j < Math.min(Q.length, 12); j++) {
      var t = Q[(i + j) % Q.length], S = t && src(t.u);
      if (!S || S.sp || S.nv) continue;
      var kk = S.y ? 'y' : 'v';
      if (kk === ck || (engs[kk] && engs[kk].isConnected)) continue;
      try {
        var f2 = document.createElement('iframe');
        f2.src = S.y ? S.s.replace('autoplay=1', 'autoplay=0&mute=1') : S.s.replace('autoplay=1', 'autoplay=0&muted=1');
        f2.title = 'Video player';
        f2.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
        f2.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        f2._k = kk;
        f2.classList.add('pk-vo-park');
        engs[kk] = f2;
        box.appendChild(f2);
        f2.addEventListener('load', function () { try { var w = this.contentWindow; if (this._k === 'y') w.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch (x) {} });
      } catch (x) {}
      return;
    }
  }
  function gbPP() {
    if (s1On() && o.classList.contains('pk-vo-dock')) return s1PP();
    if (GB.st === 'play') {
      if (stalled()) { covKick(); return; }
      if (fr && PH.paused && !started) { phPP(); gbSync(); return; }
      if (gbDeep()) { if (fr) phPP(); PH.ppT = Date.now(); gbIcons(!PH.paused); setTimeout(function () { gbIcons(!PH.paused); }, 250); return; }
      if (fr && !PH.paused) phPP();
      gbState('card', true);
      return;
    }
    if (gbDeep()) {
      /* keep the reading position: the notes stay under the finger while the video comes up top */
      var sc = GB.el.querySelector('.sc'), an = GB.el.querySelector('.nts'), stg = GB.el.querySelector('.stg'), a0 = an ? an.getBoundingClientRect().top : 0;
      stg.style.transition = 'none';
      gbPlayGo();
      if (an) sc.scrollTop += an.getBoundingClientRect().top - a0;
      setTimeout(function () { stg.style.transition = ''; }, 60);
      return;
    }
    gbPlayGo();
  }
  function gbPlayGo() {
    /* one shelf: a tap (Next, Up next, Play) on a YouTube video while the page is down brings the page up, since YouTube only plays in view */
    if (s1On() && o.classList.contains('pk-vo-dock')) { var Sy = Q[i] && src(Q[i].u); if (Sy && Sy.y) { PH.dkYT = false; s1Up(); } }
    var hadEng = !!(fr && fr.isConnected);
    if (GB.loaded === i && fr && GB.lu === (Q[i] || {}).u) {
      if (GB.wt) { GB.wt = 0; try { seekTo(0); } catch (x) {} }
      if (PH.paused) phPP();
    } else { GB.loaded = i; GB.lu = (Q[i] || {}).u; play(); }
    /* Zale Dec 19 20:58 ("by the time you click the video, that's the second time; you shouldn't need a tap for sound"): the play tap
       is the visitor's own tap, so on iPhone the sound goes on in that same tap; the engine was already warmed by the tile tap */
    if (IOS && hadEng && !soundOn) { try { unmute(); } catch (x) {} }
    if (IOS) { try { preEng(); } catch (x) {} }
    gbState('play', true);
    if (GB.el) GB.el.classList.add('has-played');
  }
  /* the tile tap (the first tap) warms the video engine on iPhone: the band's video loads silently under the card and waits, so the
     play tap (the second tap) can start it with sound; once sound is on for the visit nothing is warmed any more */
  function gbWarm() {
    if (!IOS || soundOn || !Q[i] || Q[i].still) return;
    var S = src(Q[i].u);
    if (!S || S.sp) return;
    GB.loaded = i; GB.lu = Q[i].u; GB.wt = Date.now();
    try { play(true); } catch (x) {}
  }
  /* R013/R014: the player and its mini are one object. Going down, the player keeps moving from where the finger left it into the
     bar at the bottom; coming back, it rises from the bar. One glide, no jump (measure, change, then slide from the old spot). */
  /* ---------- ONE SHELF, step 1 (Zale Dec 22 13:25 to 14:08; behind html.s1) ----------
     The bar is one real thing that never moves: it floats just above the tabs, on every page. The artist page is a sheet BEHIND it:
     it follows the finger up from the bottom and goes back down the same way. --sy is how far the sheet is pushed down. */
  function s1On() { return S1 && !dskMQ() && gbOn(); }
  function s1QOn() { return !!(GB.el && GB.el.querySelector('.pk-gbq.on')); }
  function s1H() { return (o && o.clientHeight) || innerHeight; }
  /* how far a pull must go to put the page down: about a quarter of the way (a flick does it sooner; it was a seventh, which put it down by accident) */
  function s1Far() { return Math.min(190, Math.round(s1H() * 0.25)); }
  /* Dec 24 (Zale 02:33 "it just stopped responding", 10:24): the sheet has two resting places only, up or in the bar. Whatever a touch
     did, when the last finger lifts and the sheet is left part way with nothing moving it, it goes back up. Also clears the touch owner. */
  if (!window._pkS1Net) { window._pkS1Net = 1;
    var s1Net = function (e) {
      if (e.touches && e.touches.length) return;
      setTimeout(function () {
        if (!o) return; o._gx = 0; o._gy = 0;
        s1Settle();
      }, 700);
    };
    /* Dec 25 (Zale 08:51: shrunk, still playing, and "I couldn't pull it up or tap it"): pulled right to the bottom edge, the iPhone can take the
       touch away without telling the page. The sheet then sat all the way down while the player still counted as open, so the bar's tap and pull did
       nothing. Now a sheet that is resting anywhere but its two places is put in the nearer one, also when no last touch ever arrives. */
    var s1Settle = function () {
      if (!o || !s1On() || o.classList.contains('pk-vo-dock') || o.classList.contains('s1-go') || o.classList.contains('pk-vo-idle')) return;
      var y = parseFloat(o.style.getPropertyValue('--sy')) || 0; if (y <= 0) return;
      if (y > s1H() * .6) s1Down(0); else s1Y(0, true);
    };
    var s1Tch = 0, s1Seen = function (e) { s1Tch = e.touches && e.touches.length ? Date.now() : 0; }, s1Was = null;
    ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (n) { window.addEventListener(n, s1Seen, { passive: true, capture: true }); });
    setInterval(function () { try {   /* twice the same resting place between the two, and no finger moving for a while */
      var y = o && !o.classList.contains('pk-vo-dock') && !o.classList.contains('s1-go') ? parseFloat(o.style.getPropertyValue('--sy')) || 0 : 0;
      if (y > 0 && y === s1Was && Date.now() - s1Tch > 1500) { s1Was = null; s1Settle(); } else s1Was = y;
    } catch (x) {} }, 600);
    try { window.addEventListener('touchend', s1Net, { passive: true, capture: true }); window.addEventListener('touchcancel', s1Net, { passive: true, capture: true }); } catch (x) {}
  }
  function s1Y(px, anim, ms) {
    if (!o) return;
    clearTimeout(o._s1T);
    if (anim) {
      o.style.setProperty('--s1ms', (ms || 420) + 'ms');
      o.classList.add('s1-go'); void o.offsetWidth;
      o._s1T = setTimeout(function () { o.classList.remove('s1-go'); }, (ms || 420) + 40);
    } else o.classList.remove('s1-go');
    var y9 = Math.max(0, Math.round(px)), u9 = Math.max(0, Math.min(1, 1 - y9 / Math.max(1, s1H())));
    o.style.setProperty('--sy', y9 + 'px'); __dsT(o, 's1-mv', y9 > 0);
    /* picture 4: the page behind dims as this one comes up, its top corners are round until it fills the screen, and the bar takes on the
       artist's color. All three are the same number as the finger's, so they reverse exactly */
    o.style.setProperty('--su', u9.toFixed(3)); o.style.setProperty('--sr', Math.min(22, y9 / 1.5).toFixed(1) + 'px');
    if (!o.querySelector(':scope>.s1dm')) { var dm = document.createElement('i'); dm.className = 's1dm'; dm.setAttribute('aria-hidden', 'true'); o.insertBefore(dm, o.firstChild); }
    s1Wash();
  }
  function s1Wash() {
    var k = GB.el && GB.el.querySelector('.gdk'), t = k && k.querySelector('.tb'); if (!t) return;
    var w = k.querySelector('.s1w'); if (!w) { w = document.createElement('i'); w.className = 's1w'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = '<i></i>'; k.insertBefore(w, k.firstChild); new MutationObserver(s1Wash).observe(t, { attributes: true, attributeFilter: ['src'] }); }
    var u = t.getAttribute('src') || ''; if (w._u !== u) { w._u = u; w.firstChild.style.backgroundImage = u ? 'url("' + u.replace(/"/g, '%22') + '")' : 'none'; }
  }
  function s1Up() {
    if (!o) return;
    clearTimeout(o._s1D);   /* a tap while it is still sliding down wins: the way down no longer finishes afterwards */
    var dk = o.classList.contains('pk-vo-dock');
    if (dk) { s1Y(s1H()); phDock(false); gbState(PH.paused ? 'card' : 'play', false); s1Fit(); }
    void o.offsetWidth;
    s1Y(0, true);
    if (dk && !VD) hpush();   /* so Back puts it down again */
  }
  function s1Down(v, popped) {
    if (!o || o.classList.contains('pk-vo-dock')) return;
    /* a card opened from inside another goes back to that one first */
    PH.dcStk = [];   /* Dec 22 22:35 (Zale: X opened from If you like, shrunk, and Viagra Boys came back): down always minimizes what is playing; it never returns to an earlier band */
    var ms = v > 1 ? 280 : 400, o0 = o;
    if (!popped && VD > 0) { PH._s1pop = 1; try { history.go(-VD); } catch (x) { PH._s1pop = 0; } setTimeout(function () { PH._s1pop = 0; }, 700); }
    s1Y(s1H(), true, ms);
    clearTimeout(o._s1D);
    o._s1D = setTimeout(function () { if (o !== o0) return; o.classList.remove('s1-go'); try { gbDown(); } catch (x) {} s1Fit(); o0.style.setProperty('--sy', o0.classList.contains('pk-vo-dock') ? s1H() + 'px' : '0px'); }, ms + 10);
  }
  function s1Rise() { s1Y(s1H()); requestAnimationFrame(function () { requestAnimationFrame(function () { s1Y(0, true); }); }); }
  /* while the page is down, our own video keeps playing inside the bar's little picture */
  function s1Fit() {
    try { if (window.__s1Bar) window.__s1Bar(); } catch (x) {}
    var g = GB.el, t = g && g.querySelector('.gdk .tb'); if (!t || !o) return;
    var a = t.getBoundingClientRect(), b = o.getBoundingClientRect(); if (!a.width) return;
    o.style.setProperty('--tx', (a.left - b.left) + 'px'); o.style.setProperty('--ty', (a.top - b.top) + 'px');
    o.style.setProperty('--tw', a.width + 'px'); o.style.setProperty('--th', a.height + 'px');
    __dsT(o, 's1-yt', !(fr && fr._k !== 'y'));
  }
  function s1PP() {
    /* YouTube may not play this small: Play brings its page up and starts there */
    if (fr && fr._k === 'y' && PH.paused) { PH.dkYT = true; s1Up(); return; }
    if (!fr || GB.loaded !== i || GB.lu !== (Q[i] || {}).u) {
      var S0 = Q[i] && src(Q[i].u);
      if (S0 && S0.y) { s1Up(); gbPlayGo(); return; }
      gbPlayGo(); s1Fit(); return;
    }
    phPP(); GB.st = PH.paused ? GB.st : 'play'; gbIcons(!PH.paused);
  }
  /* the gold line above the band: the page goes down (the music stays in the bar) and you land at the top of that series */
  function s1Series() {
    var k = (shm && shm.key) || '', y = String((shm && shm.y) || ''), sh = (shm && shm.show) || '';
    VD = 0; VS = [];
    s1Down(0, 1);
    var top = function () { try { var sc = document.getElementById('pk-scroll-phone'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) {} };
    var go = function (h) { if ((location.hash || '#/') !== h) location.hash = h; else top(); };
    if (k === 'lu27') return go('#/lineup');
    if (/^plc:/.test(k)) return go('#/places');
    if (/^lu/.test(k) && y) return go('#/' + y);
    go('#/watch');
    var n = 0, t = setInterval(function () { if (++n > 24 || (window.__sxOpenShow && window.__sxOpenShow(sh, y))) clearInterval(t); }, 250);
  }
  /* the bar's own touch: tap or flick up opens the artist page, which follows the finger from behind the bar. No handle (Zale 13:44) */
  function s1Bar(g) {
    var dk = g.querySelector('.gdk'); if (!dk || dk._s1) return; dk._s1 = 1;
    var x = document.createElement('button'); x.type = 'button'; x.className = 's1x'; x.setAttribute('aria-label', 'Put the player away');
    x.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><g data-pki="close" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6 6l12 12M18 6 6 18"/></g></svg>';
    x.onclick = function (e) { if (e) e.stopPropagation(); try { localStorage.removeItem('pk-last'); } catch (y) {} PH.park = null; PH.live = null; try { close(true); } catch (y) {} PH.live = null; };
    var ct = dk.querySelector('.ctl'); if (ct) ct.appendChild(x);
    var pr = document.createElement('div'); pr.className = 'pr s1pr'; pr.setAttribute('aria-hidden', 'true'); pr.innerHTML = '<i></i>'; g.appendChild(pr);
    var y0 = 0, t0 = 0, d = 0, st = 0;
    dk.addEventListener('touchstart', function (e) {
      if (!s1On()) return; st = 0; if (e.touches.length !== 1 || (e.target.closest && e.target.closest('button'))) return;
      st = 1; y0 = e.touches[0].clientY; t0 = Date.now(); d = 0; e.stopPropagation();
    }, { passive: true });
    dk.addEventListener('touchmove', function (e) {
      if (!st) return; e.stopPropagation();
      d = e.touches[0].clientY - y0;
      if (st === 1) {
        if (Math.abs(d) < 6) return;
        var dn = o.classList.contains('pk-vo-dock');
        if (dn && d > 0) { st = 4; o.classList.remove('s1-bdgo'); }
        else if ((dn || (parseFloat(o.style.getPropertyValue('--sy')) || 0) > s1H() * .6) && d < 0) { st = 2; s1Y(s1H()); phDock(false); gbState(PH.paused ? 'card' : 'play', false); }
        else if (!dn && d > 0) st = 3; else { st = 0; return; }
      }
      if (st === 2) s1Y(s1H() + Math.min(0, d) * 1.15); else if (st === 3) s1Y(Math.max(0, d)); else if (st === 4) o.style.setProperty('--bd', Math.max(0, d) + 'px');
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    /* the bar, pulled down: past about half its height, or with a flick, it goes on down behind the tabs and the player closes; short of that it comes back */
    var away = function (go) {
      var o0 = o; o0.classList.add('s1-bdgo'); void o0.offsetWidth; o0.style.setProperty('--bd', go ? '90px' : '0px');
      setTimeout(function () { o0.classList.remove('s1-bdgo'); if (go && o === o0 && o0.classList.contains('pk-vo-dock')) x.onclick(); o0.style.removeProperty('--bd'); }, 250);
    };
    var end = function (e) {
      if (!st) return; var s0 = st, v = Math.abs(d) / Math.max(1, Date.now() - t0); st = 0;
      if (s0 === 4 && s1QOn()) { away(false); if (e.type !== 'touchcancel') gbQ(false); }   /* the list is up: a pull down closes the list, not the player */
      else if (s0 === 4) away(e.type !== 'touchcancel' && (d > 38 || (v > 0.35 && d > 16)));
      if (s0 === 2) { if (d < -70 || (v > 0.35 && d < -16)) { s1Y(0, true); if (!VD) hpush(); } else s1Down(0, 1); }
      else if (s0 === 3) { if (d > 110 || (v > 0.5 && d > 30)) s1Down(v); else s1Y(0, true); }
      if (s0 > 1) dk._s1t = Date.now();
    };
    dk.addEventListener('touchend', end, { passive: true }); dk.addEventListener('touchcancel', end, { passive: true });
    dk.addEventListener('click', function (e) {
      if (!s1On() || (e.target.closest && e.target.closest('button')) || Date.now() - (dk._s1t || 0) < 400) return;
      e.stopPropagation(); if (o.classList.contains('pk-vo-dock') || (parseFloat(o.style.getPropertyValue('--sy')) || 0) > s1H() * .6) s1Up();
    });
    addEventListener('resize', function () { if (s1On()) s1Fit(); });
    s1Css();
  }
  function s1Css() {
    if (document.getElementById('s1-pl')) return;
    var K = ':not(#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz#pkz)', B = 'html.s1 body .pk-vo.pk-gb' + K, D = 'html.s1 body .pk-vo.pk-gb.pk-vo-dock' + K, E = 'cubic-bezier(.32,.72,.2,1)';
    var st = document.createElement('style'); st.id = 's1-pl';
    st.textContent = '@media (max-width:899px) and (orientation:portrait){' +
      B + ',' + D + '{position:fixed!important;inset:0 0 var(--s1tab,0px) 0!important;left:0!important;right:0!important;width:auto!important;height:auto!important;max-width:none!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;transform:none!important;overflow:hidden!important;pointer-events:none!important}' +
      /* the sheet: a dark floor, the video and the card move together; the bar does not */
      B + '::before{content:"";position:absolute;inset:0;background:#141112;translate:0 var(--sy,0px);pointer-events:auto;z-index:0;border-radius:var(--sr,0px) var(--sr,0px) 0 0}' +
      B + '>.s1dm' + K + '{position:absolute!important;inset:0!important;z-index:-1!important;translate:none!important;background:#0b0909!important;opacity:calc(var(--su,1)*.62)!important;pointer-events:none!important}' + D + '>.s1dm' + K + '{opacity:0!important}' +
      B + '.s1-go>.s1dm' + K + '{transition:opacity var(--s1ms,420ms) ' + E + '!important}' +
      B + ':not(.pk-vo-dock) .pk-vo-fr' + K + ',' + B + ':not(.pk-vo-dock)>.pk-vo-col' + K + '{border-radius:var(--sr,0px) var(--sr,0px) 0 0!important}' +
      B + '.s1-mv:not(.pk-vo-dock) .pk-vo-fr' + K + '{overflow:hidden!important;-webkit-mask-image:-webkit-radial-gradient(white,black);mask-image:radial-gradient(white,black)}' +
      B + '.s1-mv:not(.pk-vo-dock)::before{box-shadow:0 -14px 34px rgba(0,0,0,.42)}' + B + '.s1-go .pk-vo-fr' + K + '{transition:border-radius var(--s1ms,420ms) ' + E + '!important}' +
      B + ' .gdk .s1w' + K + '{position:absolute!important;inset:0!important;z-index:-1;border-radius:inherit;overflow:hidden;opacity:calc(var(--su,1)*.5);pointer-events:none;width:auto!important;height:auto!important;margin:0!important;display:block!important}' + D + ' .gdk .s1w' + K + '{opacity:0}' + B + '.s1-go .gdk .s1w' + K + '{transition:opacity var(--s1ms,420ms) ' + E + '}' +
      B + ' .gdk .s1w>i{position:absolute;inset:-40px;background:center/cover no-repeat;filter:blur(30px) saturate(1.7) brightness(.75);display:block}' +
      B + '>*:not(.pk-gbc):not(.pk-gbm),' + B + ' .pk-gbc>*:not(.gdk):not(.gsl):not(.gpin):not(.s1q){translate:0 var(--sy,0px)}' +
      B + '.s1-go::before,' + B + '.s1-go>*:not(.pk-gbc),' + B + '.s1-go .pk-gbc>*:not(.gdk):not(.s1q){transition:translate var(--s1ms,420ms) ' + E + '!important}' +
      B + '>.pk-vo-col{pointer-events:auto}' + B + ' .pk-gbc>.top' + K + '{position:absolute!important}' +
      B + ' .pk-gbc' + K + '{display:block!important;visibility:visible!important;background:none!important}' +
      B + ' .pk-gbm' + K + '{display:none!important}' +
      /* down: nothing but the bar. Its picture is the band's photo for every video (Zale 14:26); our own video plays on right behind it */
      D + '::before{display:none}' +
      D + ' .pk-gbc>*:not(.gdk):not(.s1q)' + K + '{visibility:hidden!important;pointer-events:none!important}' +
      D + '>.pk-vo-col' + K + '{position:absolute!important;inset:0!important;display:block!important;transform:none!important;translate:none!important;width:auto!important;height:auto!important;max-width:none!important;padding:0!important;margin:0!important;background:none!important;pointer-events:none!important;z-index:1!important;overflow:visible!important}' +
      D + ' .pk-vo-fr' + K + '{position:absolute!important;left:var(--tx,20px)!important;top:var(--ty,0px)!important;width:var(--tw,76px)!important;height:var(--th,44px)!important;min-height:0!important;margin:0!important;translate:none!important;transform:none!important;border:0!important;border-radius:10px!important;overflow:hidden!important;box-shadow:none!important;pointer-events:none!important}' +
      D + '.s1-yt .pk-vo-fr' + K + '{visibility:hidden!important}' +
      D + ' .pk-vo-fr>*:not(iframe):not(video)' + K + '{display:none!important}' +
      /* the ticket path: the bar and the tabs sink and rise together, the same distance at the same speed (Zale 12:33, 14:49) */
      'html.s1.pk-tkframe body .pk-vo.pk-gb.pk-vo-dock' + K + ',html.s1.ds-dk-tk body .pk-vo.pk-gb.pk-vo-dock' + K + '{translate:0 calc(var(--pkTab,0px) + var(--ds-dkb,82px))!important}' +
      B + ' .pk-vo-fr' + K + '{box-shadow:none!important}' +
      B + ' .pk-gbc>.pk-gbq.s1q' + K + '{position:absolute!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;height:calc(100% - 64px)!important;z-index:16!important;pointer-events:auto;transition:transform .42s ' + E + '!important}' +
      B + ' .pk-gbc>.pk-gbq.s1q:not(.on)' + K + '{transform:translateY(100%)!important;pointer-events:none!important}' + B + ' .pk-gbc>.pk-gbq.s1q.on:not(.full)' + K + '{transform:translateY(38%)}' +
      B + ' .pk-gbc>.s1q:not(.pk-gbq)' + K + '{position:absolute!important;inset:0!important;z-index:15!important}' +
      B + ' .pk-gbq.s1q .ql' + K + '{padding-bottom:90px!important}' + B + ' .pk-gbq.s1q.on:not(.full) .ql' + K + '{padding-bottom:calc(38vh + 90px)!important}' +
      /* the bar: one look, everywhere, up or down */
      B + ' .gdk' + K + '{display:flex!important;visibility:visible!important;position:absolute!important;left:8px!important;right:8px!important;bottom:6px!important;top:auto!important;translate:none!important;transform:none!important;animation:none!important;min-height:0!important;height:66px!important;padding:0 6px 0 12px!important;gap:10px!important;align-items:center!important;border:0!important;border-radius:22px!important;background:rgba(43,34,36,.74)!important;-webkit-backdrop-filter:blur(26px) saturate(1.4)!important;backdrop-filter:blur(26px) saturate(1.4)!important;box-shadow:0 0 0 1px rgba(242,237,227,.16),0 10px 28px rgba(0,0,0,.42)!important;pointer-events:auto!important;opacity:1!important;z-index:20!important;touch-action:none}' +
      B + ' .gdk .tb' + K + '{width:76px!important;height:44px!important;border-radius:10px!important}' +
      B + ' .gdk .dn' + K + '{margin:0!important}' +
      B + ' .gdk .dn .dk' + K + '{display:block!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}' +
      B + ' .gdk .dn b' + K + '{display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important;overflow:hidden!important;font-size:15px!important;line-height:1.12!important}@media (max-width:379px){' + B + ' .gdk .dn b' + K + '{font-size:14px!important}' + B + ' .gdk .tb' + K + '{width:62px!important}}' +   /* the band whole (two lines at most), the song on one line: the bar keeps one height */
      B + ' .gdk>.pr' + K + '{display:none!important}' +
      /* loading: the circling ring sits where the play ring sits; with the page down it circles the bar's own button (Zale 15:27) */
      B + ' .pk-vo-fr.pk-vo-ld>.pk-vo-spn' + K + '{left:50%;top:50%;right:auto;bottom:auto;width:68px;height:68px;margin:-34px 0 0 -34px}' +
      B + ' .pk-vo-fr.pk-vo-ld .pk-vo-snd' + K + '{opacity:0!important;pointer-events:none!important}' +
      B + ' .gdk .ctl .pp' + K + '{position:relative}' +
      D + ':has(.pk-vo-fr.pk-vo-ldv) .gdk .ctl .pp::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:3px solid transparent;border-top-color:#F2CF62;border-right-color:#F2CF62;animation:pkvospn 1s linear infinite;pointer-events:none}' +
      /* Dec 25 (Zale 00:24, his pick of Dec 24 11:45): the bar carries the queue, cast (only when the film can cast) and play, playing or paused, and no X.
         A swipe down puts it away; the faint handle says so. The X stays for a screen reader and a keyboard, unseen. */
      B + ' .gdk .ctl .qu' + K + '{order:1;display:grid!important}' + B + ' .gdk .ctl .dv' + K + '{order:2}' + B + ' .gdk .ctl .pp' + K + '{order:3;margin-left:6px!important}' +
      /* Dec 25 (Zale 08:51: "an X here" in the shrunk bar): shrunk, the X stands where the queue was. Open, the bar keeps queue, cast and play. */
      B + ' .gdk .s1x' + K + '{order:1;width:44px;height:44px;padding:0;border:0;background:none;color:#F2EDE3;display:grid!important;place-items:center;flex:none}' + B + ':not(.pk-vo-dock) .gdk .s1x' + K + '{display:none!important}' + D + ' .gdk .ctl .qu' + K + '{display:none!important}' +
      D + ' .gdk::after{content:"";position:absolute;left:50%;top:5px;width:32px;height:3px;margin-left:-16px;border-radius:2px;background:rgba(242,237,227,.34);pointer-events:none}' +
      D + ' .gdk' + K + ',' + D + ' .pk-vo-fr' + K + '{translate:0 var(--bd,0px)!important}' + D + '.s1-bdgo .gdk' + K + ',' + D + '.s1-bdgo .pk-vo-fr' + K + '{transition:translate .24s ' + E + '!important}' +
      /* the progress line sits on the video's bottom edge, always (Zale 13:25). Our own videos carry the scrubber there already; YouTube
         gets the line just under its frame, never over it */
      B + ' .pk-gbc>.s1pr{position:absolute;left:0;right:0;top:calc(var(--gb-vh,220px) + env(safe-area-inset-top,0px));height:3px;margin:0;border-radius:0;background:rgba(242,237,227,.22);z-index:9;display:none}' +
      B + ':has(.pk-vo-yt) .pk-gbc.is-play>.s1pr{display:block}' + B + ' .pk-gbc>.s1pr i{background:var(--ds-gold,#F2CF62);border-radius:0}' +
      B + ' .pk-gbc .sc .nts' + K + '{padding-bottom:104px!important}' +
      '}@media (prefers-reduced-motion:reduce){html.s1 body .pk-vo.pk-gb{--s1ms:1ms!important}}';
    document.head.appendChild(st);
  }
  /* what was playing is kept for the next visit */
  if (S1) {
    /* a tab always takes you there: the artist page goes down as the tab is tapped, also on the tab you are already on */
    var s1Leave = function () { if (s1On() && o.isConnected && !o.classList.contains('pk-vo-idle') && !o.classList.contains('pk-vo-dock')) { VD = 0; VS = []; PH.dcStk = []; s1Down(0, 1); } };
    document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('nav[aria-label="App"] button,nav[aria-label="App"] a'); if (b && !/^more$/i.test((b.textContent || '').trim())) s1Leave(); }, true);
    ['pushState', 'replaceState'].forEach(function (k) { try { var f = history[k]; history[k] = function () { var h0 = location.hash, r = f.apply(this, arguments); if (k === 'pushState' && location.hash !== h0) { try { s1Leave(); PH.vHash = location.hash; } catch (x) {} } return r; }; } catch (x) {} });
    setInterval(function () {
      try {
        if (!s1On() || o.classList.contains('pk-vo-idle') || !Q.length || PH._parking || !GB.el || !GB.el.classList.contains('has-played')) return;
        var a = Math.max(0, i - 3), L = Q.slice(a, a + 40), c = {}; Object.keys(shm || {}).forEach(function (k) { var v = shm[k]; if (v == null || /^(string|number|boolean)$/.test(typeof v)) c[k] = v; });
        localStorage.setItem('pk-last', JSON.stringify({ Q: L, i: i - a, lab: curLab, yr: typeof curYr === 'object' ? null : curYr, nm: ((GB.el.querySelector('.gdk .dn b') || {}).textContent || '').trim(), sg: ((GB.el.querySelector('.gdk .dn .dk') || {}).textContent || '').trim(), im: (GB.el.querySelector('.gdk .tb') || {}).src || '', ctx: c, t: Math.round(nowT() || (scrEl && scrEl._d ? scrEl._d * (parseFloat(scrEl.style.getPropertyValue('--p')) || 0) : 0)) }));
      } catch (x) {}
    }, 4000);
    window.__s1Restore = function (P) {
      if ((o && o.isConnected && !o.classList.contains('pk-vo-idle')) || dskMQ()) return;
      PH._parking = 1; PH._rest = 1;
      try {
        NOHP = 1; show(P.Q, P.lab || '', undefined, P.yr, P.ctx || {}, P.i || 0); NOHP = 0;
        s1Y(s1H()); PH.paused = true; if (GB.el) GB.el.classList.add('has-played'); phDock(true); PH.dkYT = false; PH.paused = true; phPPsync(); gbIcons(false);
        if (P.t > 3 && Q[i]) RS = { u: Q[i].u, t: P.t };
        requestAnimationFrame(function () { requestAnimationFrame(function () { if (window.__s1Real) window.__s1Real(); }); });
        setTimeout(function () { s1Fit(); PH._parking = 0; PH._rest = 0; }, 400);
      } catch (x) { PH._parking = 0; PH._rest = 0; }
    };
  }
  function gbFlip(change) {
    if (s1On()) { change(); return; }
    var t0 = o.getBoundingClientRect().top;
    o.style.transition = 'none';
    change();
    o.style.transform = 'none';
    var t1 = o.getBoundingClientRect().top;
    o.style.transform = 'translateY(' + Math.round(t0 - t1) + 'px)';
    void o.offsetWidth;
    o.style.transition = 'transform .34s cubic-bezier(.2,.8,.25,1)';
    o.style.transform = '';
    setTimeout(function () { o.style.transition = ''; }, 360);
  }
  /* Zale Dec 20 22:06: swipe sideways anywhere on the player (the picture, the card, the story, the video) to the next or previous band.
     The player follows the finger with some give, so you feel which way it can go; past a quarter of the screen or a flick it slides
     out and the next band slides in, playing. A short or mostly vertical move springs back. */
  /* Zale Dec 24 22:04 ("when I drag left or right I see part of the text; the body has to come in later"): the bands on either side are
     made ready while this one plays: their notes file is already here and their style, headline and first paragraph are known, so the
     panel that rides in under the finger carries the same words the page will show. */
  var NB = {}, NBt = 0;
  function nbKey(t) { try { var a = (t && t.a) || meta(t || {}).a, k = a && window.__lxKey ? window.__lxKey('act', { n: a, y: '' }) || '' : ''; return k === 'wait' ? '' : k; } catch (x) { return ''; } }
  function nbLoad() {
    if (!o || Q.length < 2) return;
    [1, -1].forEach(function (d) {
      var k = nbKey(Q[(i + d + Q.length) % Q.length]); if (!k || NB[k]) return;
      var r = NB[k] = {};
      phLnLoad(k).then(function (h) { var m = /class="[^"]*\bap2f-k\b[^"]*"[^>]*>([^<]*)</.exec(h); if (m) { var e = document.createElement('textarea'); e.innerHTML = m[1]; r.sty = e.value.trim(); } }).catch(function () { delete NB[k]; });
      dcTLLoad(k.replace(/^a\//, '').replace(/-y\d{4}$/, '')).then(function (T) { var S = T && T.story; if (S) { r.ti = S.title || ''; r.p = S.closed || ''; } }).catch(function () {});
    });
  }
  function nbSoon() { clearTimeout(NBt); NBt = setTimeout(function () { (window.requestIdleCallback || function (f) { f(); })(nbLoad, { timeout: 2000 }); }, 900); }
  function gbSwipe(el) {
    if (!el || el._pkSw) return; el._pkSw = 1;
    var x0 = 0, y0 = 0, t0 = 0, dx = 0, ax = '', on = false;
    /* the player's layers slide; the player's own dark floor stays put, so the page underneath never shows */
    var L = function () { return [GB.el, o.querySelector('.pk-vo-fr')].filter(Boolean); };
    var mv = function (tx, op, tr) { L().forEach(function (k) { k.style.transition = tr || 'none'; k.style.transform = tx ? 'translate3d(' + tx + 'px,0,0)' : ''; k.style.opacity = op == null ? '' : String(op); }); };
    /* Dec 24 (Zale 01:53: "when I swipe left or right, I should be able to see what's the next episode"): the next (or previous)
       episode rides in beside the card as it is dragged: its photo where the video is, then its place in the list, its name and song.
       One panel, built on the first sideways move, moved with the finger, gone when the drag ends. */
    var G = null, gd = 0;
    var ghostOff = function () { if (G) { try { G.remove(); } catch (x) {} } G = null; gd = 0; };
    var ghost = function (dir) {
      if (Q.length < 2) return;
      if (G && gd === dir) return;
      ghostOff(); gd = dir;
      var j = (i + dir + Q.length) % Q.length, t = Q[j] || {}, M = {};
      try { M = meta(t) || {}; } catch (x) {}
      var frb = o.querySelector('.pk-vo-fr'), fh = frb ? Math.round(frb.getBoundingClientRect().height) : Math.round(innerWidth * 0.5625);
      var h2 = o.querySelector('h2.ds-gt'), cs = h2 ? getComputedStyle(h2) : null;
      G = phEl('div', 'pk-gb-peek');
      G.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:3;pointer-events:none;background:#141112;will-change:transform;overflow:hidden';
      var ph = phEl('div', '');
      ph.style.cssText = 'height:' + fh + 'px;background:#2a2527 center/cover no-repeat;' + (t.th ? 'background-image:url("' + String(t.big || t.th).replace(/"/g, '%22') + '");' : '') + (t.po ? 'background-position:' + t.po + ';' : '');
      var bx = phEl('div', ''); bx.style.cssText = 'padding:21px 18px 0';
/* Dec 25 (design_studio-1234): the line on top, the name's size and the band's color are the ones the page lands on */
      var kk = o.querySelector('.pk-gbc .kk'), kb = kk && kk.querySelector('b'), ke = kk && kk.querySelector('em'), ki = kk && kk.querySelector('img'), F0 = '"Bricolage Grotesque",system-ui,sans-serif';
      var k1 = phEl('div', ''); k1.style.cssText = 'display:flex;align-items:center;height:24px;margin-top:-5px;white-space:nowrap';
      if (ki && ki.getAttribute('src')) { var k2 = document.createElement('img'); k2.alt = ''; k2.src = ki.src; k2.style.cssText = 'width:24px;height:24px;object-fit:contain;margin-right:8px'; k1.appendChild(k2); }
      if (kb && kb.textContent) { var k3 = phEl('b', '', kb.textContent); k3.style.cssText = 'font:700 13px/1.25 ' + F0 + ';letter-spacing:.09em;text-transform:uppercase;color:#F2CF62;margin-right:8px'; k1.appendChild(k3); }
      var k4 = phEl('span', '', ke && ke.textContent.indexOf(String(i + 1)) >= 0 ? ke.textContent.replace(String(i + 1), String(j + 1)) : (j + 1) + ' of ' + Q.length); k4.style.cssText = 'font:500 13px/1.25 ' + F0 + ';color:#CFC8BD'; k1.appendChild(k4);
      var nm = phEl('div', '', t.a || M.a || ''); nm.style.cssText = 'color:#F2EDE3;' + (cs ? 'max-width:' + h2.clientWidth + 'px;font-family:' + cs.fontFamily + ';font-size:36px;font-weight:' + cs.fontWeight + ';line-height:1.02' + ';letter-spacing:' + cs.letterSpacing + ';text-transform:' + cs.textTransform : 'font:800 28px/1.1 "Bricolage Grotesque",system-ui,sans-serif');
      if (cs) { try { nm.style.setProperty('font-family', cs.fontFamily, 'important'); nm.style.setProperty('font-weight', cs.fontWeight, 'important'); } catch (x) {} }
      var gs1 = String(M.song || t.s || '').trim(); if (/^(pt\.? ?\d|part \d|full set|title tbd|tbd)$/i.test(gs1)) gs1 = '';   /* the song as gbPaint names it */
      var sg = phEl('div', '', gbSong(gs1)); sg.style.cssText = 'margin-top:2px;font:500 18px/1.3 "Bricolage Grotesque",system-ui,sans-serif;color:#F2EDE3';
      var nw = phEl('div', ''); nw.style.cssText = 'display:flex;align-items:center;min-height:44px;margin-top:9px'; nw.appendChild(nm);
      bx.appendChild(k1); bx.appendChild(nw); if (sg.textContent) bx.appendChild(sg);
      var W = NB[nbKey(t)] || {}, F1 = '"Bricolage Grotesque",system-ui,sans-serif';
      if (W.sty) { var s1 = phEl('div', '', W.sty); s1.style.cssText = 'margin-top:9px;font:700 12px/1.35 ' + F1 + ';letter-spacing:.1em;text-transform:uppercase;color:#B9B1A5'; bx.appendChild(s1); }
      if (W.ti) { var h1 = phEl('div', '', W.ti); h1.style.cssText = 'margin:37px 2px 0 -2px;font:800 22px/1.2 ' + F1 + ';letter-spacing:-.005em;color:#F2EDE3'; bx.appendChild(h1); G._ti = h1; }
      if (W.p) { var p1 = phEl('div', '', W.p); p1.style.cssText = 'margin:10px 2px 0 -2px;font:400 16px/1.45 ' + F1 + ';color:#E6DFD3'; bx.appendChild(p1); }
      G._ph = ph; G._fh = fh; G._tx = !!(W.ti || W.p);
      /* the band's own color under the words: the page's blurred photo, blurred at a quarter of the size and scaled up (a sixteenth of the work) */
      var sc = o.querySelector('.pk-gbc .sc'), sr = sc && sc.getBoundingClientRect(), pu = t.th || '';
      if (sr && sr.height && pu) {
        var tw = phEl('div', ''), ti = phEl('div', ''), tg0 = phEl('div', ''); tw.style.cssText = 'position:absolute;left:0;right:0;top:' + fh + 'px;height:' + Math.round(sr.height) + 'px;overflow:hidden';
        ti.style.cssText = 'position:absolute;left:-40px;top:-40px;width:calc(25% + 20px);height:calc(25% + 20px);transform-origin:0 0;transform:scale(4);filter:blur(8.5px) saturate(1.4) brightness(.62);background:center/cover no-repeat url("' + String(pu).replace(/"/g, '%22') + '")';
        tg0.style.cssText = 'position:absolute;inset:0;background-image:' + getComputedStyle(sc).backgroundImage; tw.appendChild(ti); tw.appendChild(tg0); G.appendChild(tw); bx.style.position = 'relative';
      }
      G.appendChild(ph); G.appendChild(bx);
      o.appendChild(G);
      if (cs) { var fs = 36; while (fs > 18 && nm.offsetHeight > Math.ceil(fs * 2.04) + 1) { fs -= 1; nm.style.fontSize = fs + 'px'; } if (fs < 36 && G._ti) G._ti.style.marginTop = 37 + Math.round((36 - fs) * 2.04) - 1 + 'px'; }   /* two lines at most, as gbPaint fits the page's own name */
    };
    var gmv = function (x, tr) { if (!G) return; G.style.transition = tr || 'none'; G.style.transform = 'translate3d(' + Math.round(x) + 'px,0,0)'; };
    /* listen in the capture phase (the liner notes stop their own touches) and leave sideways card rows to scroll themselves */
    var sideRow = function (e) { var P = e.composedPath ? e.composedPath() : []; for (var k = 0; k < P.length && P[k] !== el; k++) { var n = P[k]; if (!n || n.nodeType !== 1) continue; var cs = getComputedStyle(n); if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && n.scrollWidth > n.clientWidth + 4) return true; } return false; };
    el.addEventListener('touchstart', function (e) {
      on = e.touches.length === 1 && !!o && !o.classList.contains('pk-vo-dock') && !(e.target.closest && e.target.closest('.ctl,.gc,.pk-vo-snd,.stb,input,.ds-wch,.sx-chips')) && !sideRow(e);
      if (!on) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); dx = 0; ax = ''; ghostOff(); if (o._g0) { try { o._g0.remove(); } catch (x) {} o._g0 = null; }
    }, { passive: true, capture: true });
    el.addEventListener('touchcancel', function () { if (!on) return; on = false; o._gx = 0; mv(0, null, ''); o.style.background = ''; ghostOff(); }, { passive: true, capture: true });
    el.addEventListener('touchmove', function (e) {
      if (!on) return;
      var mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
      if (!ax) { if (o._gy) { on = false; return; } if (Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my) * 1.2) ax = 'x'; else if (Math.abs(my) > 10) { on = false; return; } else return; }
      dx = mx;
      var give = Q.length > 1 ? 0.85 : 0.25;
      o.style.background = '#141112';
      mv(Math.round(dx * give), Q.length > 1 ? null : Math.max(0.55, 1 - Math.abs(dx) / (innerWidth * 1.6)));
      o._gx = 1;
      if (dx) { var gdir = dx < 0 ? 1 : -1; ghost(gdir); gmv(gdir * innerWidth + dx * give); }
      if (e.cancelable) e.preventDefault();
    }, { passive: false, capture: true });
    el.addEventListener('touchend', function () {
      if (!on) return; on = false; o._gx = 0;
      if (ax !== 'x') return;
      var w = innerWidth, fast = Math.abs(dx) > 30 && Math.abs(dx) / Math.max(1, Date.now() - t0) > 0.5;
      el._pkSwT = Date.now();
      if (Q.length > 1 && (Math.abs(dx) > w * 0.25 || fast)) {
        var dir = dx < 0 ? 1 : -1;
        var hadG0 = !!G && gd === dir;
        mv(dir > 0 ? -w : w, hadG0 ? null : 0.3, 'transform .18s ease-in, opacity .18s ease-in');
        var hadG = !!G && gd === dir;
        if (hadG) gmv(0, 'transform .18s ease-in');
        setTimeout(function () {
          gbGo(dir);
          if (hadG) {
            /* the panel that rode in is already where the new card goes: the card takes its place under it, then the panel lifts */
            mv(0, null, '');
            var g0 = G; G = null; gd = 0;
            if (g0) {
              /* the photo gives way to the video at once; the words stay until the page's own words are painted under them (1.6 s at most) */
              g0.style.transition = 'opacity .2s ease-out'; o._g0 = g0;
              var tg = Date.now(), up = function () { if (o._g0 === g0) o._g0 = null; g0.style.opacity = '0'; setTimeout(function () { try { g0.remove(); } catch (x) {} o.style.background = ''; }, 230); };
              if (!g0._tx) { setTimeout(up, 90); return; }
              setTimeout(function () { if (g0._ph) { g0._ph.style.transition = 'opacity .2s ease-out'; g0._ph.style.opacity = '0'; } g0.style.background = 'linear-gradient(transparent ' + g0._fh + 'px,#141112 ' + g0._fh + 'px)'; }, 90);
              var ck = function () { if (o._g0 !== g0) return; var nh = GB.el && GB.el.querySelector('.gbn'), R0 = nh && nh.shadowRoot; if ((R0 && R0.querySelector('.ds-ab-h')) || Date.now() - tg > 1600) up(); else setTimeout(ck, 60); };
              setTimeout(ck, 120);
            }
            return;
          }
          mv(dir > 0 ? w * 0.35 : -w * 0.35, 0.3);
          void o.offsetWidth;
          mv(0, null, 'transform .26s cubic-bezier(.2,.8,.25,1), opacity .26s ease-out');
          setTimeout(function () { mv(0, null, ''); o.style.background = ''; }, 300);
        }, 180);
      } else {
        mv(0, null, 'transform .26s cubic-bezier(.2,.8,.25,1), opacity .26s ease-out');
        if (G) gmv(gd * w, 'transform .26s cubic-bezier(.2,.8,.25,1)');
        setTimeout(function () { mv(0, null, ''); o.style.background = ''; ghostOff(); }, 300);
      }
    }, { passive: true, capture: true });
    /* a swipe is not a tap: the thumbnail must not also start playing */
    el.addEventListener('click', function (e) { if (el._pkSwT && Date.now() - el._pkSwT < 400) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }
  function gbGo(d) {
    if (!Q.length) return;
    /* Dec 20 13:47 (Zale, R014): next and back while something plays keep playing, like any music player; when nothing plays they
       just move the card */
    var was = GB.st === 'play' && fr && !PH.paused;
    if (!was && fr && !PH.paused) phPP();
    if (GB.shuf && Q.length > 2) { var j = i; while (j === i) j = Math.floor(Math.random() * Q.length); i = j; }
    else i = (i + d + Q.length) % Q.length;
    gbPaint();
    GB.wt = 0;
    /* Zale Dec 20 20:17 (replaces R014's "just move the card"): Next and back are play controls: the next band plays at once */
    GB.loaded = -1; gbPlayGo();
  }
  /* Dec 20 14:10 (Zale picked "Pull the dock up"): Up next. The dock's handle (or its list button) pulls up one sheet with the band
     on now and the ones after it, photo, name and style line each; tap one to jump there (it keeps playing if something plays);
     swipe down to close. Same sheet motion as every shelf (0013). */
  var GQ = null;
  function gbQRow(t, j) {
    var r = document.createElement('button'); r.type = 'button'; r.className = 'qr' + (j === i ? ' on' : '');
    var P = gbPhotos(t), im = document.createElement('img'); im.alt = ''; im.loading = 'lazy'; im.src = P[0] || ''; if (t.po) im.style.objectPosition = t.po;
    var tx = document.createElement('span'); tx.className = 'qt';
    var k = document.createElement('small'); k.textContent = j === i ? (GB.st === 'play' && fr && !PH.paused ? 'Now playing' : 'Now showing') : (j + 1) + ' of ' + Q.length; if (k.textContent === 'Now playing') k.className = 'pl';   /* moving bars beside Now playing, as on the computer card (Zale Dec 23 03:10) */
    var b = document.createElement('b'); b.textContent = (t && t.a) || meta(t).a || '';
    var h = document.createElement('em'); h.textContent = gbHook(t) || '';
    tx.appendChild(k); tx.appendChild(b); if (h.textContent) tx.appendChild(h);
    r.appendChild(im); r.appendChild(tx);
    r.onclick = function () {
      gbQ(false);
      if (j === i) return;
      /* Zale 22:23: picking a band in Up next plays that band (it stayed on the one before) */
      i = j; gbPaint(); GB.wt = 0;
      GB.loaded = -1; gbPlayGo();
      var sc0 = GB.el && GB.el.querySelector('.sc'); if (sc0) sc0.scrollTop = 0;
    };
    return r;
  }
  function gbQFill() {
    var L = GQ.querySelector('.ql'); L.textContent = '';
    var n = Q.length;
    /* Dec 20 14:44 (Zale): back lives here; the band before this one leads the list, then Now playing and what comes next */
    if (n > 1) { var pj = (i - 1 + n) % n, pr = gbQRow(Q[pj] || {}, pj); pr.querySelector('small').textContent = 'Back \u00b7 ' + (pj + 1) + ' of ' + n; L.appendChild(pr); }
    for (var s0 = 0; s0 < n - (n > 1 ? 1 : 0); s0++) { var j = (i + s0) % n; L.appendChild(gbQRow(Q[j] || {}, j)); }
    var qs = GQ.querySelector('.qs'); qs.setAttribute('aria-pressed', GB.shuf ? 'true' : 'false');
    L.scrollTop = 0;
    var lab = (shm && (shm.show || shm.label)) || '';
    GQ.querySelector('.qh small').textContent = n + (n === 1 ? ' band' : ' bands') + (lab ? ' \u00b7 ' + lab : '');
  }
  function gbQMake() {
    if (GQ) return GQ;
    var st = document.createElement('style'); st.id = 'pk-gbq-css';
    st.textContent = [
      '.pk-gbq{position:fixed;left:0;right:0;bottom:0;z-index:2147483600;height:calc(100svh - 64px);transform:translateY(100%);',
      /* Dec 20 14:33 (Zale): the Up next shelf uses the sitewide glass sheet, the same surface, corners, handle and header as the
         liner-notes sheet and the Farm's shelves */
      'background:var(--ds-glass-bg);-webkit-backdrop-filter:var(--ds-glass-filter);backdrop-filter:var(--ds-glass-filter);',
      'border-radius:28px 28px 0 0;box-shadow:var(--ds-glass-edge),0 -14px 36px rgba(0,0,0,.5);display:flex;flex-direction:column;color:var(--ds-text,#F6EFE4);',
      'transition:transform var(--ds-dur,.26s) var(--ds-ease,ease-out)}',
      '.pk-gbq.on{transform:translateY(45svh)}.pk-gbq.on.full{transform:none}',
      '.pk-gbq .hd{flex:none;position:relative;padding:28px 20px 12px;touch-action:none;cursor:grab}',
      '.pk-gbq .hd i{position:absolute;left:50%;top:12px;width:56px;height:5px;margin-left:-28px;border-radius:3px;background:var(--ds-line-strong,rgba(255,255,255,.35))}',
      '.pk-gbq .qh{display:flex;align-items:baseline;justify-content:space-between;gap:12px}',
      '.pk-gbq .qh b{font:800 var(--ds-fs-caps,12px)/1 var(--ds-font);letter-spacing:.16em;text-transform:uppercase;color:var(--ds-text-2)}',
      '.pk-gbq .qs{flex:none;width:44px;height:44px;margin:-12px -10px -12px 0;display:grid;place-items:center;border:0;border-radius:50%;background:none;color:var(--ds-text-2);cursor:pointer}.pk-gbq .qs[aria-pressed=true]{color:var(--ds-gold)}',
      '.pk-gbq .qh{align-items:center!important}.pk-gbq .qh small{margin-left:auto;font:800 12px/1 var(--ds-font);letter-spacing:.08em;text-transform:uppercase;color:var(--ds-gold,#F2CF62);text-align:right}',
      '.pk-gbq .ql{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:0 12px calc(24px + env(safe-area-inset-bottom));scrollbar-width:none}',
      '.pk-gbq .ql::-webkit-scrollbar{display:none}',
      '.pk-gbq .qr{display:flex;align-items:center;gap:14px;width:100%;min-height:72px;padding:8px;border:0;border-radius:14px;background:none;color:inherit;text-align:left;font:inherit;cursor:pointer}',
      '.pk-gbq .qr.on{background:rgba(255,255,255,.08)}',
      '.pk-gbq .qr .qt small.pl::before{content:"";display:inline-block;width:13px;height:11px;margin-right:6px;vertical-align:-1px;background:linear-gradient(currentColor,currentColor) 0 100%/3px 30% no-repeat,linear-gradient(currentColor,currentColor) 5px 100%/3px 90% no-repeat,linear-gradient(currentColor,currentColor) 10px 100%/3px 50% no-repeat;animation:pkGbqB 1.1s ease-in-out infinite alternate}',
      '@keyframes pkGbqB{0%{background-size:3px 30%,3px 90%,3px 50%}50%{background-size:3px 90%,3px 40%,3px 100%}100%{background-size:3px 50%,3px 70%,3px 30%}}',
      '@media (prefers-reduced-motion:reduce){.pk-gbq .qr .qt small.pl::before{animation:none}}',
      '.pk-gbq .qr img{flex:none;width:56px;height:56px;border-radius:10px;object-fit:cover;background:#3a3436}',
      '.pk-gbq .qt{display:flex;flex-direction:column;gap:3px;min-width:0}',
      '.pk-gbq .qt small{font:800 12px/1 var(--ds-font);letter-spacing:.08em;text-transform:uppercase;color:rgba(246,239,228,.62)}',
      '.pk-gbq .qr.on .qt small{color:var(--ds-gold,#F2CF62)}',
      '.pk-gbq .qt b{font:400 17px/1.15 var(--ds-font-display)}',
      '.pk-gbq .qt em{font:400 14px/1.3 var(--ds-font);font-style:normal;color:rgba(246,239,228,.72);overflow:hidden;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical}',
      '.pk-gbq-dim{position:fixed;inset:0;z-index:2147483599;background:rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity var(--ds-dur,.26s) var(--ds-ease,ease-out)}',
      '.pk-gbq-dim.on{opacity:1;pointer-events:auto}'
    ].join('');
    document.head.appendChild(st);
    var dim = document.createElement('div'); dim.className = 'pk-gbq-dim';
    GQ = document.createElement('section'); GQ.className = 'pk-gbq'; GQ.hidden = true; GQ.setAttribute('aria-label', 'Up next');
    GQ.innerHTML = '<div class="hd"><i aria-hidden="true"></i><div class="qh"><b>Up next</b><small></small><button type="button" class="qs" aria-pressed="false" aria-label="Shuffle">' + GBI.sf + '</button></div></div><div class="ql"></div>';
    if (S1 && GB.el) { GB.el.appendChild(dim); GB.el.appendChild(GQ); GQ.classList.add('s1q'); dim.classList.add('s1q'); }   /* one shelf: Up next rises from behind the bar too */
    else { document.body.appendChild(dim); document.body.appendChild(GQ); }
    GQ._dim = dim;
    dim.onclick = function () { gbQ(false); };
    GQ.querySelector('.qs').onclick = function (e) { e.stopPropagation(); GB.shuf = !GB.shuf; this.setAttribute('aria-pressed', GB.shuf ? 'true' : 'false'); var sf = GB.el && GB.el.querySelector('.ctl .sf'); if (sf) sf.setAttribute('aria-pressed', GB.shuf ? 'true' : 'false'); };
    var dk = GB.el && GB.el.querySelector('.gdk');
    if (window.__pkSheetDrag) window.__pkSheetDrag(GQ, {
      grips: [GQ.querySelector('.hd')].concat(dk && !S1 ? [dk.querySelector('.tb'), dk.querySelector('.dn')] : []),
      body: GQ.querySelector('.ql'),
      stops: [function () { GQ.hidden = false; GQ.classList.add('on', 'full'); }, function () { GQ.hidden = false; GQ.classList.add('on'); GQ.classList.remove('full'); }, 'close'],
      at: function () { return GQ.hidden || !GQ.classList.contains('on') ? -1 : GQ.classList.contains('full') ? 0 : 1; },
      open: function () { gbQFill(); GQ.hidden = false; dim.classList.add('on'); GQ.classList.add('on'); GQ.classList.remove('full'); },
      close: function () { gbQ(false, true); }
    });
    return GQ;
  }
  function gbQ(show, now) {
    var q = gbQMake();
    if (show) {
      gbQFill(); q.hidden = false; void q.offsetWidth;
      q._dim.classList.add('on'); q.classList.add('on'); q.classList.remove('full');
      return;
    }
    q._dim.classList.remove('on'); q.classList.remove('on', 'full');
    if (now) { q.hidden = true; return; }
    setTimeout(function () { if (!q.classList.contains('on')) q.hidden = true; }, 300);
  }
  /* pull down / close: playing -> the mini player at the bottom; not playing -> back to the page, the series bar returns */
  function gbDown() {
    if (GQ && !GQ.hidden) gbQ(false, true);
    /* Zale 09:01: a card opened from inside another (an artist's own series from the Galaxy Barn timeline) goes back to that card
       first: the top-left button turns into Back and a pull down returns there, before it ever minimizes */
    var st = PH.dcStk || [];
    if (st.length) { var p = st.pop(); PH._dcBackGo = 1; try { show(p.Q, p.lab, true, p.yr, p.ctx, p.i); } finally { PH._dcBackGo = 0; } return; }
    /* Zale Dec 22 12:41 ("this time there was no mini player"): once a video has been started, shrinking always leaves the mini player,
       playing, paused or still loading; only a card nobody pressed play on goes away */
    if (fr && (GB.st === 'play' || (GB.loaded === i && GB.el && GB.el.classList.contains('has-played')))) { phDock(true); return; }
    phBack();
  }
  function gbOpen() {
    var g = gbMake();
    g.hidden = false;
    g.style.transform = '';
    o.classList.add('pk-gb');
    /* Zale Dec 21 11:20: from a band's timeline into their own series ("Viagra Boys at Pickathon"), the video that is playing keeps
       playing (no reload, no restart) and the card scrolls down to the series' episodes; the page keeps the one template above it */
    var keep = !!(shm && shm.artist && fr && !PH.paused && GB.lu && Q[i] && Q[i].u === GB.lu);
    if (!keep && fr && !PH.paused) { try { phPP(); } catch (x) {} }
    if (keep) { GB.loaded = i; GB.wt = 0; } else GB.loaded = -1;
    gbPaint();
    if (keep) [1200, 2200].forEach(function (dl) { setTimeout(function () { try { var sc = g.querySelector('.sc'), w = sc && (sc.querySelector('.gser') || (g.querySelector('.gbn') && g.querySelector('.gbn').shadowRoot && g.querySelector('.gbn').shadowRoot.querySelector('.gser'))); if (sc && w) sc.scrollTo({ top: sc.scrollTop + w.getBoundingClientRect().top - sc.getBoundingClientRect().top - 12 }); } catch (x) {} }, dl); });
    gbState('card', false);
    if (!PH._rest) gbWarm();
    gbQMake();
    clearInterval(GB.t);
    GB.t = setInterval(gbTick, 250);
  }
  function gbOff() {
    if (GB.el) GB.el.classList.remove('has-played');
    if (GQ && !GQ.hidden) gbQ(false, true);
    clearInterval(GB.t); GB.t = 0;
    if (o) o.classList.remove('pk-gb', 'pk-gb-card');
    if (GB.el) GB.el.hidden = true;
  }
  /* keeps the card true to the player: auto-advance to the next band, the host's own pause, the progress line, the photos turning */
  function gbTick() {
    /* Zale 02:00 (turned the phone sideways and back: the band page came back mangled): sideways full screen is not a reason to drop
       the band page; it waits under the video and is there again when the phone turns back */
    if (o && !o.classList.contains('pk-vo-idle') && !dcOn() && matchMedia('(orientation:landscape) and (max-height:520px)').matches) return;
    if (!o || o.classList.contains('pk-vo-idle') || !gbOn()) {
      gbOff();
      return;
    }
    if (GB.ri !== i) { gbPaint(); if (GB.st === 'play') { GB.loaded = i; GB.lu = (Q[i] || {}).u; } }
    if (GB.wt && GB.st === 'card' && fr && !PH.paused && (nowT() > 0.3 || Date.now() - GB.wt > 4000)) { try { phPP(); } catch (x) {} }
    var g = GB.el;
    if (GB.mini && o.classList.contains('pk-vo-dock')) {
      var mp = GB.mini.querySelector('.pp'), pz = !!PH.paused;
      if (mp._pz !== pz) { mp._pz = pz; mp.innerHTML = pz ? GBI.pl : GBI.pz; mp.setAttribute('aria-label', pz ? 'Play' : 'Pause'); }
    }
    if (GB.st === 'play' && !o.classList.contains('pk-vo-dock')) {
      var vh = gbVH();
      if (Math.abs(vh - (parseFloat(g.style.getPropertyValue('--gb-vh')) || 0)) > 2) g.style.setProperty('--gb-vh', vh + 'px');
      try { var T = nowT(), D = dur || 0; var pw = D > 0 ? Math.min(100, (T / D) * 100).toFixed(2) + '%' : '0'; g.querySelectorAll('.pr i').forEach(function (e) { e.style.width = pw; }); if (GB.mini) GB.mini.querySelectorAll('.pr i').forEach(function (e) { e.style.width = pw; }); } catch (x) {}
      if (PH.paused && started && Date.now() > (PH.ppT || 0) + 600 && ready && !gbDeep()) gbState('card', true);
      else if (gbDeep()) gbIcons(!PH.paused);
    }
    GB.n = (GB.n || 0) + 1;
    if (GB.n % 24 === 0 && GB.st === 'card') {
      var bs = g.querySelectorAll('.bgs img'), dt = g.querySelectorAll('.dots i');
      if (bs.length > 1) { var p = GB.pi || 0, q = (p + 1) % bs.length; bs[p].style.opacity = 0; bs[q].style.opacity = 1; if (dt[p]) dt[p].classList.remove('on'); if (dt[q]) dt[q].classList.add('on'); GB.pi = q; g.querySelector('.bgb img').src = bs[q].src; }
    }
  }
  /* SERIES BAR + SERIES LINER NOTES (glass pattern, Dec 19): before anything plays, a glass bar on the bottom edge peeks with
     "Liner notes ^" and the series name. Pulling it up opens the series liner notes as a glass sheet over the page, the bands blurred
     through it: the series mark, kicker, title, hook, shuffle / play / list, then the series story as a timeline (for a lineup year, the
     story of Pickathon). Phone only. Lineup & Watch owns the data: window.__pkSeriesData(key) may return { title, kicker, hook, mark,
     beats: [{ y, t, d }] }; until it does, the beats below are the mock's draft (Copy Review writes the final ones, design_studio-715). */
  var SB = { el: null, sh: null, key: '', on: false };
  /* Copy Review (copy_review-334..336): the story beats print only once Zale confirms them; until then no timeline shows */
  var SB_DRAFT = [];
  function sbRoot() { var h = document.getElementById('lx-host') || document.querySelector('.lx-host'); return h && h.shadowRoot; }
  function sbTiles() {
    var R = sbRoot(); if (!R) return [];
    var L = R.querySelector('.ss-lu27') || R.querySelector('.ss-lu');
    return L ? Array.prototype.slice.call(L.querySelectorAll('.ss-c[data-an]')).filter(function (x) { return !x.hidden && x.offsetParent !== null; }) : [];
  }
  function sbKey() {
    var hs = location.hash || '';
    if (/^#\/lineup/.test(hs)) return 'lu27';
    var m = /^#\/(\d{4})(\/|$)/.exec(hs);
    return m ? 'lu' + m[1] : '';
  }
  function sbData(k) {
    if (k === 'ser' && SB.ser) return SB.ser;
    var D = null;
    try { if (window.__pkSeriesData) D = window.__pkSeriesData(k); } catch (x) {}
    D = D || {};
    var y = k === 'lu27' ? '2027' : k.slice(2), T = sbTiles();
    var mk = '';
    try { var bi = sbRoot().querySelector('.lub-y img'); if (bi) mk = bi.getAttribute('src') || ''; } catch (x) {}
    return {
      title: (k === 'lu27' ? 'Pickathon 2027' : (D.title || 'Pickathon ' + y)),   /* Zale 23:55: every year reads Pickathon YEAR; the menu keeps 'The 2027 Lineup' */
      kicker: D.kicker || ('Music \u00b7 ' + (T.length || '') + ' acts'),
      hook: D.hook != null ? D.hook : (k === 'lu27' ? 'Curated legends and discovery: the bands you know, and the ones you will.' : ''),
      mark: D.mark || (k === 'lu27' ? 'i/y27-player-tile.png' : mk) || 'i/y27-player-tile.png',
      beats: D.beats || (k === 'lu27' ? SB_DRAFT : []),
      tiles: T
    };
  }
  function sbCss() {
    if (document.getElementById('pk-sb-css')) return;
    var s = document.createElement('style');
    s.id = 'pk-sb-css';
    s.textContent = [
      '.pk-sbar{cursor:pointer;touch-action:none;min-height:72px;padding-top:16px}',
      '.pk-sbar[hidden],.pk-ssh[hidden]{display:none!important}',
      '.pk-sbar:not(#pkz){touch-action:none}.pk-sbar .r2,.pk-sbar .dys{touch-action:manipulation}',
      '.pk-sbar .hdl,.pk-ssh .hdl{position:absolute;left:50%;top:6px;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}',
      '.pk-sbar .ds-glogo{background:var(--ds-text)}',
      '.pk-sbar .ds-glogo img[src*="y27-player-tile"],.pk-ssh .ds-glogo img[src*="y27-player-tile"]{width:100%;height:100%;object-fit:cover}',
      '.pk-sbar .ds-gk{display:flex;align-items:center;gap:6px;margin-bottom:5px}',
      '.pk-sbar .ds-gt{font-size:20px}',
      'html.pk-sbon .pk-ck,html.pk-sbon [class*="cookie"]{bottom:84px}',
      '.pk-sbar .ds-gt:not(#pkz),.pk-ssh .ds-gt:not(#pkz),.pk-gbm .ds-gt:not(#pkz),.pk-ssh li .y:not(#pkz),.pk-ssh li .t:not(#pkz){font-family:var(--ds-font-display)!important}',
      'html.pk-sshon .pk-sbar{visibility:hidden}',
      /* Zale Dec 19 20:44: scrolled into the list, the bar is the console: what's showing, the count, the switch and filter, the days */
      '.ds-gseries.pk-sbar{flex-direction:column;align-items:stretch;gap:0;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));border-radius:24px;padding:16px 14px 12px;min-height:0}',
      '.pk-sbar .r1{display:flex;align-items:center;gap:12px}',
      '.pk-sbar .r1 .ds-gttl{flex:1;min-width:0}',
      '.pk-sbar .ds-gcount{align-self:flex-end;padding-bottom:3px}',
      '.pk-sbar .r2{display:none;align-items:center;gap:10px;margin-top:10px}',
      '.pk-sbar.con .r2{display:flex}',
      '.pk-sbar .r2 .ds-gchips.is-switch{flex:1}',
      '.pk-sbar .r2 .ds-gchip:not(#pkz){min-height:44px;font:400 14px/1 var(--ds-font-display)!important;text-transform:uppercase;position:relative}',
      /* hard rules (sitewide_rules 1-2): labels 14px, every target 44px; the slim look stays, the hit area grows */
      '.pk-sbar .r2 .ds-gchip:after{content:"";position:absolute;left:0;right:0;top:-5px;bottom:-5px}.pk-sbar .ds-gicon.fl:after{content:"";position:absolute;inset:-2px;border-radius:50%}.pk-sbar .dys button{min-height:44px;position:relative}',
      '.pk-sbar .ds-gicon.fl{width:40px;height:40px;position:relative}.pk-sbar .r1 .ds-gttl{flex:1;min-width:0}.pk-sbar .r1 .ds-gcount{flex:none;margin-left:12px}.pk-sbar .r1 .fl{margin-left:10px}',
      '.pk-sbar .ds-gicon.fl i{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--ds-gold);color:var(--ds-text-on-gold);font:800 11px/18px var(--ds-font);font-style:normal}',
      '.pk-sbar .ds-gicon.fl i:empty{display:none}.pk-sbar.ddo{display:none!important}',
      '.pk-sbar .dys{display:none;justify-content:space-between;margin-top:10px;padding:0 6px}',
      '.pk-sbar .dys button{min-width:44px;height:36px;padding:0 6px;border:0;background:none;color:var(--ds-text-2);font:400 17px/1 var(--ds-font-display);text-transform:uppercase;cursor:pointer}',
      '.pk-sbar .dys button.on{color:var(--ds-gold)}',
      '.pk-sbar .dys button:not(#pkz){height:44px}.pk-sbar .dys button *:not(#pkz){font-size:var(--ds-fs-caps,12px)!important}',
      /* Zale 00:10: on the schedule the day lives in the console (the grid's corner is the back button) */
      '.pk-sbar.con.sch:not(.np) .dys{display:flex}',
      '.pk-sbar .dys button{display:flex;flex-direction:column;align-items:center;gap:5px;height:auto;padding:2px 6px 6px;font:800 var(--ds-fs-caps)/1 var(--ds-font)!important;letter-spacing:.12em;border-bottom:3px solid transparent}',
      '.pk-sbar .dys button b:not(#pkz):not(#pkz){font:400 19px/1 var(--ds-font-display)!important;font-family:var(--ds-font-display)!important;letter-spacing:0;color:var(--ds-text)}',
      /* mock order (schedule_glass_mock_dec20): headline, days, then the switch */
      '.pk-sbar .r1{order:1}.pk-sbar .dys{order:2;margin:12px 0 2px!important}.pk-sbar .r2{order:3}.pk-sbar .pg{order:4}',
      '.pk-sbar .dys button.on{border-bottom-color:var(--ds-gold)}.pk-sbar .dys button.on b:not(#pkz):not(#pkz){color:var(--ds-gold)}',
      '.pk-sbar .pg{display:none!important}',
      '.pk-sbar .pg i{display:block;height:100%;background:var(--ds-gold);border-radius:1px}',
      /* something playing and minimized: the mini player rides in the top of the console, one panel */
      '.ds-gseries.pk-sbar.np{padding-top:88px}',
      '.pk-sbar .r1 .ds-gk:not(#pkz){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      /* Zale Dec 19 22:45 (glass): playing, the panel is two rows, not three: the mini (count · series, the band) and the switch and filter */
      '.pk-sbar.np:not(.nosch) .r1{display:none}',
      '.pk-sbar.np:not(.nosch) .r2{margin-top:12px}',
      '.pk-gbm .ds-gk .mk{white-space:nowrap;letter-spacing:.08em}.pk-gbm .w{flex:1;min-width:0}.pk-gbm .pp{margin-left:10px}',
      '.pk-gbm .stb{display:none!important}',
      /* R014: the mini is the dock, compact: same glass, same cream play, a next button, the progress line along its top edge */
      '.pk-gbm .ds-gt:not(#pkz){font-size:16px;line-height:1.1;white-space:normal;overflow:visible;text-overflow:clip;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.pk-gbm .ds-gk{margin-bottom:3px}.pk-gbm .ds-gk .mk:not(#pkz){letter-spacing:.06em;overflow:visible;text-overflow:clip}',
      '.pk-vo.pk-gb.pk-vo-dock .pk-vo-x:not(#pkz#pkz){display:none!important}',
      /* Dec 20 14:33 (Zale): minimized, the bar turns to glass and shows a bigger handle */
      '@media (max-width:899px){.pk-gbm .nx:not(#pkz#pkz#pkz){display:none!important}}.pk-gbm .dv[hidden]:not(#pkz){display:none!important}',
      '.pk-gbm .qu{width:40px;height:44px;flex:none;display:grid;place-items:center;padding:0;border:0;background:none;color:var(--ds-text);cursor:pointer}',
      '.pk-gbm .ds-px{display:none;width:40px;height:44px;flex:none;place-items:center;padding:0;border:0;background:none;color:var(--ds-text);cursor:pointer}.pk-gbm .ds-px svg{width:22px;height:22px}',
      '.pk-vo.ds-mp .pk-gbm .ds-px:not(#pkz#pkz){display:grid!important}.pk-vo.ds-mp .pk-gbm .qu:not(#pkz#pkz){display:none!important}' +
      '.pk-vo.ds-parked .pk-gbm .ds-px{display:grid}.pk-vo.ds-parked .pk-gbm .qu:not(#pkz#pkz){display:none!important}',
      '.pk-vo.pk-vo-ph.pk-gb.pk-vo-dock:not(#pkz#pkz#pkz){background:rgba(44,38,40,.86)!important;-webkit-backdrop-filter:blur(24px) saturate(1.4)!important;backdrop-filter:blur(24px) saturate(1.4)!important;box-shadow:inset 0 .5px 0 rgba(255,255,255,.25),0 12px 34px rgba(0,0,0,.45)!important}',
      '.pk-gbm .ds-gk:not(#pkz),.pk-gbc .gdk .dn .dk{white-space:nowrap;overflow:hidden}',
      '.pk-gbm .mh{position:absolute;top:6px;left:50%;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72));pointer-events:none}',
      /* the mini matches the band page's bar: 84 tall, picture 88x50 at the left, the same type, plain icon buttons */
      '.pk-vo.pk-vo-ph.pk-gb.pk-vo-dock:not(#pkz#pkz#pkz){left:0!important;right:0!important;bottom:var(--pkTab,0px)!important;height:calc(84px + max(0px, env(safe-area-inset-bottom,0px) - var(--pkTab,0px)))!important;border-radius:22px 22px 0 0!important}',
      '.pk-vo.pk-gb.pk-vo-dock .pk-gbm:not(#pkz#pkz){bottom:max(0px, env(safe-area-inset-bottom,0px) - var(--pkTab,0px))!important;padding-left:114px}',
      '.pk-vo.pk-vo-ph.pk-gb.pk-vo-dock .pk-vo-fr:not(#pkz#pkz#pkz){left:16px!important}',
      '.pk-vo.pk-vo-ph.pk-gb.pk-vo-dock .pk-vo-fr:not(#pkz#pkz){left:10px!important;top:17px!important;width:88px!important;height:50px!important;border-radius:10px!important}',
      '.pk-vo.pk-gb.pk-vo-dock .pk-gbm:not(#pkz){inset:0!important;padding:0 6px 0 108px;gap:2px}',
      '.pk-gbm .nx:not(#pkz),.pk-gbm .qu:not(#pkz){background:none!important;border:0!important;box-shadow:none!important;border-radius:50%!important;width:40px!important;height:44px!important}',
      '.pk-gbm .ds-gt:not(#pkz#pkz){white-space:normal!important;text-overflow:clip!important;overflow:hidden!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:16px!important;line-height:1.1!important;text-transform:uppercase}',
      '.pk-gbm .nx{width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0;border:0;background:none;color:var(--ds-text);cursor:pointer;margin-left:2px}',
      '.pk-gbm .pr{position:absolute;left:14px;right:14px;top:0;height:2px;border-radius:2px;background:rgba(255,255,255,.16);overflow:hidden}.pk-gbm .pr i{display:block;height:100%;width:0;background:var(--ds-gold)}',
      /* past summers have no schedule (Zale): no switch; the filter sits in the title row */
      '.pk-sbar.nosch .r2{display:none!important}.pk-sbar.nosch .r1 .ds-gcount{display:none}',
      '.pk-sbar .r1 .fl{flex:none}',
      '.pk-sbar.np.nosch .r1 .ds-glogo,.pk-sbar.np.nosch .r1 .ds-gk{display:none}',
      '.pk-sbar.np.nosch .r1{margin-top:12px}',
      '.pk-sbar.np:before{content:"";position:absolute;left:14px;right:14px;top:84px;height:1px;background:rgba(255,255,255,.12)}',
      'html.pk-conon .pk-vo.pk-vo-ph.pk-gb.pk-vo-dock:not(#pkz#pkz){background:none!important;box-shadow:none!important;-webkit-backdrop-filter:none;backdrop-filter:none}',
      /* Dec 20 14:20 (Zale picked "One glass block"): with the mini in it, the console is one solid piece of glass, dense enough that
         the lineup behind never reads through it, so the mini and the Lineup/Schedule bar read as one object */
      'html.pk-conon .ds-gseries.pk-sbar.np:not(#pkz){background:rgba(30,26,28,.97)!important;-webkit-backdrop-filter:blur(28px) saturate(1.4);backdrop-filter:blur(28px) saturate(1.4)}',
      '.pk-ssh{position:fixed;left:0;right:0;bottom:0;top:34svh;z-index:61;display:flex;flex-direction:column;border-radius:28px 28px 0 0;transform:translateY(100%);transition:transform .38s cubic-bezier(.2,.7,.3,1);font-family:var(--ds-font)}',
      '.pk-ssh.on{transform:none}',
      '.pk-ssh{transition:transform .38s cubic-bezier(.2,.7,.3,1),top .38s cubic-bezier(.2,.7,.3,1)}',
      '.pk-ssh.full{top:calc(64px + env(safe-area-inset-top,0px))}',
      '.pk-ssh.ovp{z-index:2147483600;top:calc(40px + env(safe-area-inset-top,0px))}',
      '.pk-ssh .hd{position:relative;flex:none;display:flex;align-items:center;gap:12px;height:56px;padding:12px 14px 0;cursor:grab;touch-action:none}',
      '.pk-ssh .hd button{width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:50%;background:none;color:var(--ds-text);cursor:pointer}',
      '.pk-ssh .hd b{font:800 var(--ds-fs-caps)/1 var(--ds-font);letter-spacing:.16em;text-transform:uppercase;color:var(--ds-text-2)}',
      '.pk-ssh .bd{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:8px 20px calc(40px + env(safe-area-inset-bottom,0px));scrollbar-width:none}',
      '.pk-ssh .bd::-webkit-scrollbar{display:none}',
      '.pk-ssh .ds-glogo{width:64px;height:64px;border-radius:16px}',
      '.pk-ssh .ds-gt{font-size:31px;white-space:normal}',
      '.pk-ssh .ds-ghook{font-size:17px;margin-top:14px}',
      '.pk-ssh .ctl{display:flex;align-items:center;justify-content:center;gap:40px;margin:22px 0 8px}',
      '.pk-ssh .ctl button:not(.ds-gplay){width:48px;height:48px;display:grid;place-items:center;border:0;border-radius:50%;background:none;color:var(--ds-text);cursor:pointer}',
      '.pk-ssh .ctl .ds-gplay{width:64px;height:64px}',
      '.pk-ssh h3{margin:30px 0 14px;font:800 var(--ds-fs-caps)/1 var(--ds-font);letter-spacing:.16em;text-transform:uppercase;color:var(--ds-gold)}',
      '.pk-ssh ol{position:relative;margin:0;padding:0 0 0 0;list-style:none}',
      '.pk-ssh ol:before{content:"";position:absolute;left:6px;top:10px;bottom:10px;width:2px;background:rgba(242,207,98,.55)}',
      '.pk-ssh li{position:relative;display:grid;grid-template-columns:78px 1fr;gap:0 10px;padding:0 0 26px 24px}',
      '.pk-ssh li:before{content:"";position:absolute;left:0;top:5px;width:10px;height:10px;border-radius:50%;border:2.5px solid var(--ds-gold);background:#2B2628}',
      '.pk-ssh li.now:before{background:var(--ds-gold)}',
      '.pk-ssh li .y{font:400 24px/1 var(--ds-font-display);color:var(--ds-gold)}',
      '.pk-ssh li .t{margin:0;font:400 18px/1.15 var(--ds-font-display);text-transform:uppercase;letter-spacing:.03em;color:var(--ds-text)}',
      '.pk-ssh li .d{margin:6px 0 0;font:500 15px/1.4 var(--ds-font);color:var(--ds-text-2)}',
      '.pk-ssh li .th{display:flex;gap:8px;margin-top:12px}',
      '.pk-ssh li .th img{width:56px;height:56px;border-radius:10px;object-fit:cover}',
      '@media (prefers-reduced-motion:reduce){.pk-ssh{transition:none}}'
    ].join('');
    document.head.appendChild(s);
  }
  function sbMake() {
    sbCss();
    if (SB.el && SB.el.isConnected) return;
    var b = SB.el = phEl('div', 'ds-glass ds-gseries pk-sbar');
    b.setAttribute('role', 'button');
    b.setAttribute('tabindex', '0');
    b.innerHTML = '<i class="hdl" aria-hidden="true"></i><div class="r1"><span class="ds-glogo"><img alt=""></span><span class="ds-gttl"><p class="ds-gk"><span class="kt">Liner notes</span> ' + GBI.up + '</p><p class="ds-gt"></p></span><span class="ds-gcount"></span></div>' +
      '<div class="r2"><div class="ds-gchips is-switch" role="tablist"><button type="button" class="ds-gchip" data-v="lu" aria-pressed="true">Lineup</button><button type="button" class="ds-gchip" data-v="sch" aria-pressed="false">Schedule</button></div><button type="button" class="ds-gicon fl" aria-label="Filter"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><g data-pki="filter" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 8h8M17 8h3.5M3.5 16H7M12.5 16h8"/><circle cx="14.2" cy="8" r="2.6"/><circle cx="9.8" cy="16" r="2.6"/></g></svg><i></i></button></div><div class="dys"></div><div class="pg"><i></i></div>';
    document.body.appendChild(b);
    /* the console's controls are the page's own (Lineup & Watch): until they hand us an API, a tap passes to their button */
    b.querySelectorAll('.r2 [data-v]').forEach(function (x) { x.addEventListener('click', function (e) { e.stopPropagation(); var L = conLub(); var t = L && L.querySelector('.lub-sw [data-v="' + x.getAttribute('data-v') + '"]'); if (t) t.click(); setTimeout(conSync, 80); }); });
    b.querySelector('.r2 .fl').addEventListener('click', function (e) { e.stopPropagation(); var L = conLub(); var t = L && L.querySelector('.lub-f'); if (t) { t.click(); setTimeout(conSync, 60); } });
    b.querySelector('.dys').addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; e.stopPropagation(); var R2 = sbRoot(), d = R2 && R2.querySelectorAll('.pkpl-gsbd .pkpl-gsbj'); if (d && d[+x.getAttribute('data-i')]) d[+x.getAttribute('data-i')].click(); setTimeout(conSync, 80); });
    var y0 = null;
    b.addEventListener('pointerdown', function (e) { if (e.target.closest('.r2,.dys')) { y0 = null; return; } y0 = e.clientY; });
    b.addEventListener('pointerup', function (e) { if (y0 == null) return; var dy = e.clientY - y0; y0 = null; if (Math.abs(dy) < 10) sbSheet(true); });
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sbSheet(true); } });
    [].forEach.call(document.querySelectorAll('.pk-ssh'), function (e) { e.remove(); });
    var s = SB.sh = phEl('div', 'ds-glass pk-ssh');
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-label', 'Series liner notes');
    s.hidden = true;
    s.innerHTML = '<div class="hd"><i class="hdl" aria-hidden="true"></i><button type="button" class="dn" aria-label="Close the liner notes">' + GBI.dn + '</button><b>Liner notes</b></div><div class="bd"></div>';
    document.body.appendChild(s);
    s.querySelector('.dn').onclick = function () { sbSheet(false); };
    /* scrolling the notes grows the sheet toward the top, like the mock's second frame */
    s.querySelector('.bd').addEventListener('scroll', function () { s.classList.toggle('full', this.scrollTop > 8 || s.classList.contains('ovp')); }, { passive: true });
    /* Dec 20 12:07 (Zale: shelves should move like Apple Maps and Spotify, with natural resistance and snapping): the sheet follows the
       finger, rubber-bands past its top, and on release snaps to the nearest stop the flick is heading for (full, half or closed) */
    if (window.__pkSheetDrag) window.__pkSheetDrag(s, {
      grips: [s.querySelector('.hd'), b],
      body: s.querySelector('.bd'),
      stops: [function () { s.hidden = false; s.classList.add('on', 'full'); }, function () { s.hidden = false; s.classList.add('on'); s.classList.remove('full'); }, 'close'],
      at: function () { return s.hidden || !s.classList.contains('on') ? -1 : s.classList.contains('full') ? 0 : 1; },
      open: function () { sbSheet(true); },
      close: function () { sbSheet(false, true); },
      skip: function (e) { return !!(e.target.closest && e.target.closest('.pk-sbar .r2,.pk-sbar .dys,.pk-ssh .hd button')); }
    });
  }

  function sbPaintBar() {
    var D = sbData(SB.key), im = SB.el.querySelector('.ds-glogo img');
    if (im.getAttribute('src') !== D.mark) im.src = D.mark;
    SB.el.setAttribute('aria-label', 'Open the liner notes: ' + D.title);
    return D;
  }
  function sbPaint() {
    var D = sbPaintBar();
    var bd = SB.sh.querySelector('.bd');
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var th = D.tiles.slice(0, 4).map(function (c) { var im = c.querySelector('img'); return im ? '<img alt="" src="' + esc(im.src) + '">' : ''; }).join('');
    var first = D.tiles[0] && D.tiles[0].dataset.an, second = D.tiles[2] && D.tiles[2].dataset.an;
    bd.innerHTML =
      '<div class="ds-grow"><span class="ds-glogo"><img alt="" src="' + esc(D.mark) + '"></span><span class="ds-gttl"><p class="ds-gk">' + esc(D.kicker) + '</p><h2 class="ds-gt">' + esc(D.title) + '</h2></span></div>' +
      (D.hook ? '<p class="ds-ghook">' + esc(D.hook) + '</p>' : '') +
      '<div class="ctl"' + (D.tiles.length ? '' : ' hidden style="display:none!important"') + '><button type="button" class="sf" aria-label="Shuffle">' + GBI.sf + '</button><button type="button" class="ds-gplay" aria-label="Play">' + GBI.pl + '</button><button type="button" class="qu" aria-label="Back to the list">' + GBI.q + '</button></div>' +
      (D.beats.length ? '<h3>' + (/^lu/.test(SB.key) ? 'The story of Pickathon' : 'The story') + '</h3><ol>' + D.beats.map(function (x, j) {
        var d = x.d || (x.now && first ? D.tiles.length + ' acts, from ' + first + (second ? ' to ' + second : '') + '.' : '');
        return '<li' + (x.now ? ' class="now"' : '') + '><span class="y">' + esc(x.y) + '</span><span>' + (x.t ? '<p class="t">' + esc(x.t) + '</p>' : '') + (x.im ? '<img alt="" loading="lazy" src="' + esc(x.im) + '" style="display:block;width:100%;max-width:420px;aspect-ratio:16/9;object-fit:cover;object-position:' + esc(x.po || '50% 35%') + ';border-radius:14px;margin:0 0 4px">' : '') + (d ? '<p class="d">' + esc(d) + '</p>' : '') + (x.now && th ? '<span class="th">' + th + '</span>' : '') + '</span></li>';
      }).join('') + '</ol>' : '');
    bd.querySelector('.ds-gplay').onclick = function () { sbPlay(0); };
    bd.querySelector('.sf').onclick = function () { var n = sbTiles().length; sbPlay(n ? Math.floor(Math.random() * n) : 0); };
    bd.querySelector('.qu').onclick = function () { sbSheet(false); };
  }
  /* play from the series: opens the band card on that tile and plays it, inside the same tap so sound comes with it */
  function sbPlay(n) {
    var T = sbTiles();
    if (!T[n]) return;
    sbSheet(false, true);
    T[n].click();
    try { if (GB.el && !GB.el.hidden && GB.st !== 'play') gbPP(); } catch (x) {}
  }
  function sbSheet(op, quick) {
    if (!SB.sh) return;
    if (op) {
      sbPaint();
      SB.sh.hidden = false;
      void SB.sh.offsetWidth;
      SB.sh.classList.add('on');
      SB.sh.querySelector('.bd').scrollTop = 0;
      SB.sh.classList.toggle('full', SB.sh.classList.contains('ovp'));
      document.documentElement.classList.add('pk-sshon');
    } else {
      document.documentElement.classList.remove('pk-sshon');
      SB.sh.classList.remove('on');
      if (quick) SB.sh.hidden = true;
      else setTimeout(function () { if (!SB.sh.classList.contains('on')) SB.sh.hidden = true; }, 400);
    }
  }
  /* shown on a lineup page (2027 or a past summer) on a phone whenever the player is closed */
  /* the page's own Lineup bar (Lineup & Watch): the console mirrors it while it is the console */
  function conLub() { var R = sbRoot(); return R && (R.querySelector('.ss-lu27 .lub') || R.querySelector('.ss-lu .lub')); }
  function conHide(on) {
    var R = sbRoot(); if (!R) return;
    var st = R.getElementById ? R.getElementById('pk-con-hide') : R.querySelector('#pk-con-hide');
    if (!st) { st = document.createElement('style'); st.id = 'pk-con-hide'; R.appendChild(st); }
    var css = on ? '.lub .lub1,.lub .lub2,.lub .lub-pr{display:none!important}.lub{background:none!important;box-shadow:none!important;border:0!important;min-height:0!important;padding:0!important}' : '';
    /* playing and docked at the top of the page: the opening card would sit under the mini, so it steps aside (the photo stays) */
    if (on && document.documentElement.classList.contains('pk-conon')) css += '.gl-card{opacity:0!important;pointer-events:none!important}';
    if (st.textContent !== css) st.textContent = css;
  }
  function conSync() {
    var b = SB.el; if (!b || b.hidden) return;
    var L = conLub(), con = !!L;
    b.classList.toggle('con', con);
    var dd = L && L.querySelector('.lub-dd');
    var ddo = !!(dd && !dd.hidden); conHide(con); b.classList.toggle('ddo', ddo);
    var kt = b.querySelector('.kt'), t = b.querySelector('.ds-gt'), c = b.querySelector('.ds-gcount'), D = sbData(SB.key);
    var tt = con ? ((L.querySelector('.lub-t') || {}).textContent || '').replace(/\s*\u00b7\s*All styles$/i, '').trim() : '';
    /* Zale Dec 19 23:17: the headline is what you came into (The 2027 Lineup, Pickathon 2024), never "All music"; the filter rides in the kicker */
    var title = D.title;
    var kick = con ? (/^music$/i.test(tt) ? 'Music \u00b7 All styles' : tt || 'Music') : 'Liner notes';
    if (kt.textContent !== kick) kt.textContent = kick;
    if (t.textContent !== title) t.textContent = title;
    var ct = con ? ((L.querySelector('.lub-c') || {}).textContent || '').trim() : '';
    if (!/\d+\s+of\s+\d+/.test(ct)) ct = '';   /* schedule view: the page says 'Thursday afternoon' there; the grid's corner already shows the day, so the console keeps the headline whole */
    var ch = ct ? ct.replace(/^(\d+)/, '<b>$1</b>') : '';
    if (c.innerHTML !== ch) c.innerHTML = ch;
    var ns = SB.key !== 'lu27'; b.classList.toggle('nosch', ns);
    /* past summers: the count rides in the kicker so the headline stays whole (Dec 20 audit: 'PICKATHON 2...') */
    if (ns && ct) { var kk2 = kick + ' \u00b7 ' + ct; if (kt.textContent !== kk2) kt.textContent = kk2; }
    var fl = b.querySelector('.fl'), hm = ns ? b.querySelector('.r1') : b.querySelector('.r2');
    if (fl && hm && fl.parentNode !== hm) hm.appendChild(fl);
    if (!con) { b.classList.remove('sch'); return; }
    var v = (L.querySelector('.lub-sw .on') || {}).getAttribute ? L.querySelector('.lub-sw .on').getAttribute('data-v') : 'lu';
    b.classList.toggle('sch', v === 'sch');
    b.querySelectorAll('.r2 [data-v]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === v ? 'true' : 'false'); });
    var n = (L.querySelector('.lub-n') || {}).textContent || '', ni = b.querySelector('.fl i');
    if (/^(all\s+)?music$/i.test(tt) || !tt) n = '';   /* Music + All styles is not a filter: no badge */
    if (ni.textContent !== n) ni.textContent = n;
    var pw = (L.querySelector('.lub-pr i') || { style: {} }).style.width || '0';
    b.querySelector('.pg i').style.width = pw;
    var dy = b.querySelector('.dys'), D2 = (sbRoot() || L).querySelectorAll('.pkpl-gsbd .pkpl-gsbj'), k2 = Array.prototype.map.call(D2, function (x) { return x.textContent.trim() + (x.classList.contains('on') || x.getAttribute('aria-selected') === 'true' ? '*' : ''); }).join('|');
    if (dy._k !== k2) { dy._k = k2; dy.innerHTML = Array.prototype.map.call(D2, function (x, j) { var on2 = x.classList.contains('on') || x.getAttribute('aria-selected') === 'true'; return '<button type="button" data-i="' + j + '"' + (on2 ? ' class="on"' : '') + '>' + (function (t) { var m = t.match(/^([A-Za-z]{3})[A-Za-z]*\s*(\d+)?/); return m ? m[1].toUpperCase() + (m[2] ? '<b>' + m[2] + '</b>' : '') : t; })(x.textContent.trim().replace(/\s+/g, ' ')) + '</button>'; }).join(''); }
  }
  function sbSync() {
    if (S1 && !dskMQ()) { if (SB.el) { SB.el.remove(); SB.el = null; } document.documentElement.classList.remove('pk-conon'); return; }   /* one shelf: the old bottom console is gone; the locked panel holds the controls */
    var k = sbKey(), pOpen = !!o && !o.classList.contains('pk-vo-idle') && o.classList.contains('pk-vo'), dock = pOpen && o.classList.contains('pk-vo-dock') && o.classList.contains('pk-gb');
    /* Zale 23:05: never two panels at the bottom: while the page's own opening card (Lineup & Watch's .gl-card) is on screen, it is the panel;
       the console takes over once that card has faded (gl-gone), or while something plays docked */
    var gc = null; try { var hh = document.querySelector('.lx-host'); gc = hh && hh.shadowRoot && hh.shadowRoot.querySelector('.gl-card'); } catch (x) {}
    var opv = !!(gc && gc.isConnected && !gc.classList.contains('gl-gone') && gc.getClientRects().length);
    var fop = !!(gc && gc.closest && gc.closest('.ds-fold-op'));   /* Zale 20:11: with the entry fold, Lineup/Schedule live only in the pinned top bar; no bottom console */
    var on = !!k && phMQ() && !dskMQ() && !pOpen && SB.off !== true && !opv && !fop;   /* Dec 20 14:24 (Zale): Lineup/Schedule lives at the top; the bottom is only the player */
    if (on) { sbMake(); SB.key = k; sbPaintBar(); }
    if (SB.el) { SB.el.hidden = !on; SB.el.classList.toggle('np', on && dock); }
    /* the mini player sits in the top of the console, so the two read as one panel */
    __dsT(document.documentElement, 'pk-conon', on && dock);
    if (on) conSync(); else conHide(false);
    if (o) { if (on && dock) o.style.setProperty('--pkConB', Math.max(0, SB.el.offsetHeight - 84) + 'px'); else o.style.removeProperty('--pkConB'); }
    if (!on && SB.sh && SB.sh.classList.contains('on') && pOpen && !dock) sbSheet(false, true);
    __dsT(document.documentElement, 'pk-sbon', on);
  }
  window.__pkSeriesBar = function (x) { SB.off = x === false; sbSync(); };
  /* from the band card's "N of M · <Series> ›": the same sheet, over the player */
  window.__pkSeriesNotes = function (op, name) {
    /* Dec 22: "Read more" on a Watch series tells that series' own story (it opened the 2027 Lineup's): its line, then every season's line, oldest first */
    if (op && name) { wep().then(function (D) { var S = ((D && D.sh) || []).filter(function (x) { return x.t === name; })[0]; if (!S) return; var ys = Object.keys(S.sea || {}).filter(function (y) { return (S.sea[y] || {}).h; }).sort();
        SB.ser = { title: S.t, kicker: ys.length + (ys.length === 1 ? ' season' : ' seasons'), hook: S.ln || '', mark: S.si ? String(S.si).replace('/gold/', '/') : 'i/y27-player-tile.png', tiles: [], beats: ys.map(function (y, n) { var a = S.sea[y]; return { y: y, t: '', d: a.h, now: n === ys.length - 1 ? 1 : 0, im: a.p ? 'tools/lineup_2027_r1/img/' + a.p[0] : '', po: a.p ? a.p[1] : '' }; }) };
        sbMake(); SB.key = 'ser'; SB.sh.classList.remove('ovp'); sbSheet(true); }); return; }
    SB.ser = null; var up9 = !!o && !o.classList.contains('pk-vo-idle') && !o.classList.contains('pk-vo-dock') && !o.classList.contains('ds-dbar');
    sbMake(); SB.key = (!up9 && sbKey()) || (shm && shm.key) || sbKey() || 'lu27'; SB.sh.classList.toggle('ovp', !!o && !o.classList.contains('pk-vo-idle')); sbSheet(!!op); };
  try {
    window.addEventListener('hashchange', function () { setTimeout(sbSync, 60); });
    /* Zale Dec 21 00:23 (phone): the band page stayed up after leaving the Lineup. Going to another page closes it */
    /* only a move to another page counts (#/lineup to #/watch); the player's own address steps, the router tidying the address and a
       return to the app never close it (Zale 00:53: coming back to the app reset the band page) */
    var seg = function () { return (String(location.hash).replace(/^#\/?/, '').split(/[\/?&]/)[0] || 'home').toLowerCase(); };
    var rt0 = seg();
    window.addEventListener('hashchange', function () {
      var rt = seg(); if (rt === rt0) return; var rtOld = rt0; rt0 = rt;
      if (document.visibilityState === 'hidden') return;
      try {
        /* Zale 00:31: a mini player on other pages would cover their buttons, so leaving the page stops the music and closes the player
           (a small now-playing mark in the header comes later) */
        if (S1 && dskMQ()) { if (sdLive() && !sdDwn() && !PH._sdpop) { if ((Q[i] || {}).still) { VD = 0; sdPut(); } else sdDown(true); } return; }   /* the music plays on in the bar, on every page */
        if (dskMQ() && o && o.classList.contains('ds-dbar')) { PH._dbarX = 1; try { close(true); } catch (x) {} PH._dbarX = 0; return; }
        if (!o || !o.isConnected || o.classList.contains('pk-vo-idle') || dskMQ()) { if (!dskMQ() && PH.live && PH.live.rt === rtOld && Date.now() - PH.live.at < 2500) PH.park = PH.live; parkBack(rt); return; }
        /* Zale Dec 21 16:24 (newer than 11:20 below): on the phone the music keeps playing as you move around the site. The player
           shrinks to the small bar above the tab bar and follows you; on Tickets it hides and plays on */
        if (!dskMQ()) { try { if (!o.classList.contains('pk-vo-dock')) { if (s1On()) s1Down(); else phDock(true); } } catch (x) {} setTimeout(dkTab, 60); return; }
        /* Zale Dec 21 11:20-11:52: leaving a page stops the music, but what you were playing is kept for that page; coming back puts
           it back where you were, paused, as the mini bar with an X to clear it. Same on every page. */
        try { if (Q && Q.length) PH.park = { rt: rtOld, Q: Q.slice(), i: i, lab: curLab, yr: curYr, ctx: shm, t: nowT() }; } catch (x) {}
        close(true);
      } catch (x) {}
      parkBack(rt);
    });
    /* what is playing right now, kept fresh, so a page change that closes the player anywhere still knows what to keep */
    setInterval(function () { try { if (o && o.isConnected && !o.classList.contains('pk-vo-idle') && Q && Q.length && !PH._parking) PH.live = { rt: seg(), Q: Q, i: i, lab: curLab, yr: curYr, ctx: shm, t: nowT(), at: Date.now() }; } catch (x) {} }, 500);
    setInterval(function () { try { if (o && o.classList.contains('ds-parked') && (!o.classList.contains('pk-vo-dock') || (GB.el && GB.el.classList.contains('is-play')))) o.classList.remove('ds-parked'); } catch (x) {} }, 400);
    function parkBack(rt) {
      var P = PH.park; if (!P || P.rt !== rt || dskMQ()) return;
      setTimeout(function () {
        if (PH.park !== P || seg() !== rt || (o && o.isConnected && !o.classList.contains('pk-vo-idle'))) return;
        PH.park = null;
        try {
          PH._parking = 1; show(P.Q, P.lab, undefined, P.yr, P.ctx, P.i);
          setTimeout(function () {
            try { if (!PH.paused) phPP(); } catch (x) {}
            try { phDock(true); } catch (x) {}
            try { if (P.t > 3) seekTo(P.t); } catch (x) {}
            try { if (o) o.classList.add('ds-parked'); } catch (x) {}
            PH._parking = 0;
          }, 700);
        } catch (x) { PH._parking = 0; }
      }, 900);
    }
    window.addEventListener('pk-vo-close', function () { SB.off = false; setTimeout(sbSync, 60); });
    window.addEventListener('scroll', function () { if (SB.el && !SB.el.hidden && !SB.rq) { SB.rq = 1; requestAnimationFrame(function () { SB.rq = 0; conSync(); }); } }, { passive: true });
    setInterval(function () { if (!document.hidden) sbSync(); }, 700);
    setTimeout(sbSync, 800);
  } catch (x) {}
  /* open without playing (cover click rule A5): call window.__pkQuietNext() right before the click or __pkRadio call that opens an act
     from its NAME; the next open within half a second gets ctx.noplay and nothing starts. One use, then it is spent. */
  var QN = 0;
  window.__pkQuietNext = function () { QN = Date.now(); };
  window.__pkRadio = function (list, label, nm, yr, ctx, i0) {
    if (!list || !list.length) return;
    if (QN) { var qn = Date.now() - QN < 500; QN = 0; if (qn) { var c2 = {}, kq; for (kq in (ctx || {})) c2[kq] = ctx[kq]; c2.noplay = true; ctx = c2; } }
    /* Zale Dec 21 00:03 (laptop): after a 2027 Lineup card, a Watch episode (Billy Strings) opened with Ben Chapman's card still painted.
       On a wide screen a new series starts the card fresh: the old one closes first, then the new one opens */
    try { if (o && o.isConnected && !o.classList.contains('pk-vo-idle') && shm && ctx && ctx.key && shm.key !== ctx.key && dskMQ() && !S1) close(true); } catch (x) {}
    if (!ctx || ctx.key !== 'lu27') PH.v = '';   /* the lineup player's Lineup / Schedule page choice lasts while that player plays */
    try { show(list, label || '', nm, yr, ctx, i0); } catch (e) { try { console.warn('pk-show', e && e.stack ? e.stack.slice(0, 600) : e); } catch (y) {} }
    /* Zale Dec 21 00:03: the wide card always names the episode it opened on, even when an earlier player left its words behind */
    [60, 400, 1400].forEach(function (ms) { setTimeout(function () { if (!dcOn() || !Q[i]) return; try { dcSync(); } catch (x) {} try { phSync(meta(Q[i])); } catch (x) { try { console.warn('pk-dc sync', x); } catch (y) {} } }, ms); });
    /* Dec 13 (Zale, lineup player): tapping an act brings its liner notes straight up; auto-advance never does */
    /* Dec 18 (Zale Dec 17 21:42, replaces the Dec 13 phone half): on phone the shelf stays low when a video starts; people open it when
       they want it. Desktop keeps its notes panel. */
    if (ctx && ctx.openLiner)
      setTimeout(function () {
        try {
          if (dkOn()) dkOpen(true);
        } catch (x) {}
      }, 900);
  };
  /* Dec 21 15:39 (Zale, lock screen): the phone's lock screen and Control Center name what plays our way: the song, the band, the
     series and summer, our photo; its skip buttons walk our list. A YouTube frame may still show its own title where iOS lets it. */
  (function () {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    var MK = '';
    try {
      navigator.mediaSession.setActionHandler('nexttrack', function () { try { if (Q && Q.length > 1) step(1); } catch (x) {} });
      navigator.mediaSession.setActionHandler('previoustrack', function () { try { if (Q && Q.length > 1) step(-1); } catch (x) {} });
    } catch (x) {}
    setInterval(function () {
      try {
        if (!o || !o.isConnected || o.classList.contains('pk-vo-idle') || !Q || !Q[i]) return;
        var t = Q[i], M = meta(t) || {}, a = M.a || t.a || '', sg = M.song || t.s || '', y = M.y || t.y || curYr || '';
        var ser = (shm && shm.show) || curLab || '', al = [ser, y && String(ser).indexOf(String(y)) < 0 ? 'Pickathon ' + y : ''].filter(Boolean).join(' \u00b7 ');
        var img = t.img || t.ph || M.th || '';
        var k = [a, sg, al, img].join('|'); if (k === MK) return; MK = k;
        var art = img ? [{ src: new URL(img, location.href).href, sizes: '512x512', type: /\.png/i.test(img) ? 'image/png' : 'image/jpeg' }] : [];
        navigator.mediaSession.metadata = new MediaMetadata({ title: sg || a, artist: sg ? a : 'Pickathon', album: al || 'Pickathon', artwork: art });
      } catch (x) {}
    }, 1500);
  })();
  /* Dec 21 15:33 (Zale: "if I click the video, it should bring up the controls like on desktop"): on the phone a tap on the playing
     video darkens its top and bottom and shows our controls (back, play or pause, next, a scrubber with times, sound, full screen where
     the phone allows it); they fade after 3 s without a touch, and the next tap brings them back. The host's own controls stay hidden. */
  var VCI = {
    bk: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><g data-pki="previous" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M18.5 5.5v13L9 12z" fill="currentColor" stroke-width="1.4"/><path d="M5.5 5.5v13"/></g></svg>',
    nx: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><g data-pki="next" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M5.5 5.5v13L15 12z" fill="currentColor" stroke-width="1.4"/><path d="M18.5 5.5v13"/></g></svg>',
    pl: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><g data-pki="play_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M8 5.2v13.6L19 12z"/></g></svg>',
    pa: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><g data-pki="pause_solid" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></g></svg>',
    on: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><g data-pki="sound" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 9.5v5H7l5 4.2V5.3L7 9.5z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.3 6.5a7.8 7.8 0 0 1 0 11"/></g></svg>',
    off: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><g data-pki="muted" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M3.5 9.5v5H7l5 4.2V5.3L7 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></g></svg>',
    fs: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><g data-pki="full_screen" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M4 9V6.5L6.5 4H9M15 4h2.5L20 6.5V9M20 15v2.5L17.5 20H15M9 20H6.5L4 17.5V15"/></g></svg>'
  };
  function vcFmt(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
  function vcCss() {
    if (document.getElementById('ds-vc-css')) return;
    var st = document.createElement('style'); st.id = 'ds-vc-css';
    var D = '.pk-vo.pk-gb .pk-vo-fr > .ds-vc';
    var SN = '.pk-vo.pk-gb .pk-vo-snd:not(#pkz#pkz#pkz#pkz)';
    st.textContent = SN + '{left:auto!important;right:14px!important;top:auto!important;bottom:14px!important;transform:none!important;width:40px!important;height:40px!important;padding:0!important;gap:0!important;justify-content:center!important;border-radius:50%!important;border:2px solid rgba(255,255,255,.92)!important;background:rgba(21,17,15,.35)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:none!important;font-size:0!important;z-index:31!important}' +
      SN + ' svg{width:20px!important;height:20px!important}' + '.pk-vo.pk-gb .pk-vo-fr.ds-vc-on .pk-vo-snd:not(#pkz#pkz#pkz#pkz){opacity:0!important;pointer-events:none!important}' + D + '{position:absolute;inset:0;z-index:30;opacity:0;pointer-events:none;transition:opacity .2s ease;color:#F2EDE3;font-family:var(--ds-font,"Bricolage Grotesque",sans-serif)}' +
      '.pk-vo.pk-gb .pk-vo-fr.ds-vc-on > .ds-vc{opacity:1;pointer-events:auto}' +
      D + '::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.62),rgba(0,0,0,.12) 38%,rgba(0,0,0,.12) 55%,rgba(0,0,0,.72));pointer-events:none}' +
      D + ' .t{position:absolute;left:68px;right:68px;top:calc(14px + env(safe-area-inset-top,0px));text-align:center;line-height:1.2;pointer-events:none}' +
      D + ' .t i{display:block;font:800 11px/1.2 var(--ds-font,"Bricolage Grotesque");font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:#F2CF62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      D + ' .t b:not(#pkz#pkz){display:block;margin-top:4px;font:400 16px/1.1 "Pickathon 2014",sans-serif!important;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      D + ' .t em{display:block;font:600 13px/1.3 var(--ds-font,"Bricolage Grotesque");font-style:normal;color:#E6E0D6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      D + ' .m{position:absolute;left:0;right:0;top:50%;margin-top:-28px;display:flex;justify-content:center;align-items:center;gap:30px}' +
      D + ' button{display:grid;place-items:center;border:0;padding:0;cursor:pointer;color:#F2EDE3;border-radius:50%;background:rgba(20,17,18,.55);box-shadow:inset 0 0 0 1.5px rgba(242,237,227,.5);-webkit-tap-highlight-color:transparent}' +
      D + ' .m button{width:44px;height:44px}' + D + ' .m .pp{width:56px;height:56px;background:rgba(21,17,15,.35);box-shadow:none;border:2px solid rgba(255,255,255,.92)}' +
      D + ' .b{position:absolute;left:14px;right:14px;bottom:10px;display:flex;align-items:center;gap:10px}' +
      D + ' .b span{font:600 12px/1 var(--ds-font,"Bricolage Grotesque");min-width:32px;text-align:center;font-variant-numeric:tabular-nums}' +
      D + ' .sk{position:relative;flex:1;height:28px;display:flex;align-items:center;cursor:pointer}' +
      D + ' .sk s{display:block;width:100%;height:4px;border-radius:2px;background:rgba(242,237,227,.3);text-decoration:none;position:relative}' +
      D + ' .sk s u{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:#F2CF62;text-decoration:none}' +
      D + ' .sk s u::after{content:"";position:absolute;right:-7px;top:-5px;width:14px;height:14px;border-radius:50%;background:#F2CF62}' +
      D + ' .b button{width:36px;height:36px;flex:none}' +
      /* the finger always holds the button, never its icon, so an icon that does change (pause to play, muted) can't end a pull */
      '.pk-vo button svg,.pk-vo button svg *{pointer-events:none}' +
      D + '.ds-vc-nod .sk,' + D + '.ds-vc-nod .b span{visibility:hidden}' + D + '.ds-vc-nofs .fs{display:none}';
    document.head.appendChild(st);
  }
  function vcSetup(vb) {
    if (!vb || vb._dsVc || dskMQ()) return;
    vb._dsVc = 1; vcCss();
    var V = document.createElement('div'); V.className = 'ds-vc';
    V.innerHTML = '<div class="t"><i></i><b></b><em></em></div><div class="m"><button type="button" class="bk" aria-label="Back">' + VCI.bk + '</button><button type="button" class="pp" aria-label="Pause">' + VCI.pa + '</button><button type="button" class="nx" aria-label="Next">' + VCI.nx + '</button></div>' +
      '<div class="b"><span class="c">0:00</span><div class="sk" role="slider" aria-label="Seek"><s><u></u></s></div><span class="d"></span><button type="button" class="mu" aria-label="Sound">' + VCI.on + '</button><button type="button" class="fs" aria-label="Full screen">' + VCI.fs + '</button></div>';
    vb.appendChild(V);
    /* Zale Dec 21 15:33 + 16:01: no "Tap for sound" pill on the phone. While a video plays without sound, one small muted-speaker disc sits
       in the corner of the video, and a tap anywhere on the video turns the sound on (the same tap the pill took) */
    try { var sE = o.querySelector('.pk-vo-snd'); if (sE) { sE.setAttribute('aria-label', 'Turn sound on'); sE.innerHTML = VCI.off; } } catch (x) {}
    var hideT = 0, tick = 0;
    var live = function () { return o && o.isConnected && o.classList.contains('pk-gb') && !o.classList.contains('pk-vo-dock') && !o.classList.contains('pk-vo-idle') && GB.st === 'play' && !dskMQ(); };
    var paint = function () {
      try {
        var t = Q[i] || {}, M = meta(t) || {};
        V.querySelector('.t i').textContent = [(shm && shm.show) || curLab || '', M.y || t.y || ''].filter(Boolean).join(' \u00b7 ');
        V.querySelector('.t b').textContent = M.a || t.a || '';
        V.querySelector('.t em').textContent = M.song ? '\u201c' + M.song + '\u201d' : '';
        var c = nowT(), d = dur || 0;
        V.classList.toggle('ds-vc-nod', !(d > 0));
        V.querySelector('.c').textContent = vcFmt(c); V.querySelector('.d').textContent = d > 0 ? vcFmt(d) : '';
        V.querySelector('.sk u').style.width = d > 0 ? Math.min(100, c / d * 100).toFixed(2) + '%' : '0%';
        var gc = o.querySelector('.pk-gbc'), isP = gc ? gc.classList.contains('is-play') : !PH.paused;
        /* Dec 25 (Site QA -65): an icon is redrawn only when it changes. Redrawn every half second, it took the icon out from under a finger resting on it, and the pull died */
        var pB = V.querySelector('.pp'), mB = V.querySelector('.mu'), mN = !!muted;
        if (pB._on !== isP) { pB._on = isP; pB.innerHTML = isP ? VCI.pa : VCI.pl; pB.setAttribute('aria-label', isP ? 'Pause' : 'Play'); }
        if (mB._on !== mN) { mB._on = mN; mB.innerHTML = mN ? VCI.off : VCI.on; }
        var canFs = !!(vb.requestFullscreen || vb.webkitRequestFullscreen) && !/iPhone/.test(navigator.userAgent);
        V.classList.toggle('ds-vc-nofs', !canFs);
        V.querySelector('.bk').style.visibility = Q.length > 1 ? '' : 'hidden'; V.querySelector('.nx').style.visibility = Q.length > 1 ? '' : 'hidden';
      } catch (x) {}
    };
    var shownAt = 0;
    var show = function () { if (!live()) return; shownAt = Date.now(); paint(); vb.classList.add('ds-vc-on'); clearInterval(tick); tick = setInterval(paint, 500); clearTimeout(hideT); hideT = setTimeout(hide, 3000); };
    var hide = function () { vb.classList.remove('ds-vc-on'); clearInterval(tick); clearTimeout(hideT); };
    var keep = function () { clearTimeout(hideT); hideT = setTimeout(hide, 3000); };
    /* the video's tap area (the card's play layer) toggles the controls while playing */
    var lastTg = 0;
    o._dsVc = function () { if (Date.now() - lastTg < 450) return; lastTg = Date.now(); if (vb.classList.contains('ds-vc-on')) hide(); else show(); };
    var sx = 0, sy = 0, st0 = 0;
    vb.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st0 = Date.now(); }, { passive: true, capture: true });
    vb.addEventListener('touchend', function (e) {
      var t = e.changedTouches && e.changedTouches[0]; /* Dec 24 (Site QA -8): a cancelled touch is passed on as a bare touchend with no finger list */ if (!t || Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10 || Date.now() - st0 > 500) return;
      if (e.target.closest && e.target.closest('.ds-vc button,.ds-vc .sk,.pk-vo-snd')) return;
      var sE = o.querySelector('.pk-vo-snd'); if (sE && !sE.hidden && live()) { lastTg = Date.now(); try { unmute(); } catch (x) {} return; }
      if (live()) o._dsVc();
    }, { passive: true });
    V.addEventListener('click', function (e) { if (Date.now() - shownAt < 450) { e.stopPropagation(); return; } if (e.target === V || e.target.closest('.t')) { e.stopPropagation(); hide(); } });
    /* the tap that brings the controls up must not also press the button that appears under the finger */
    var on = function (sel, fn) { V.querySelector(sel).addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (Date.now() - shownAt < 450) return; try { fn(); } catch (x) {} keep(); paint(); }); };
    on('.bk', function () { step(-1); });
    on('.nx', function () { var n = o.querySelector('.pk-gbm .nx'); if (n) n.click(); else step(1); });
    on('.pp', function () { var b = [].filter.call(o.querySelectorAll('.pk-gbc .ctl .pp,.pk-gbc .gdk .pp,.pk-gbm .pp'), function (x) { return x.offsetParent; })[0]; if (b) b.click(); else phPP(); });   /* the bar's own button, so the card and bar stay in step */
    on('.mu', function () { if (muted) unmute(); else muteAll(); });
    on('.fs', function () { var f = vb.requestFullscreen || vb.webkitRequestFullscreen; if (f) f.call(vb); });
    V.querySelector('.sk').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (Date.now() - shownAt < 450) return; var r = this.getBoundingClientRect(), d = dur || 0; if (d > 0) seekTo(d * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); keep(); setTimeout(paint, 300); });
    /* a fresh episode starts with its controls tucked away */
    window.addEventListener('pk-vo-close', hide);
  }
  window.__pkVideo = show;
  /* Dec 18 17:09-17:25 (Zale, design_farm -350/-351): the Farm place card BECOMES the player. Inline mode: the one player plays inside a
     host element the page owns (the photo spot of the place card). The video frame follows the host's box every frame (the frame is never
     moved in the page, so the video never reloads); nothing else of the player shows except the liner-notes shelf, whose bar rides the
     bottom (act + Liner notes) and is pulled up with the thumb or double-tapped open (no single tap), pinned under the video. No page
     change, no history step, no scroll lock. The page keeps its own bar, sheet heights and episode list, and drives play/pause and the
     episode through the returned controls; hk.onState({i, q, paused}) tells it what plays so it can light its row.
     When the host is hidden (sheet pulled to bar only) the frame keeps its last size, invisible, so the music keeps going. */
  var INL = null;
  function inlTick() {
    if (!INL) return;
    if (!o || !o.isConnected || o.classList.contains('pk-vo-idle')) { inlOff(true); return; }
    var h = INL.host, r = h && h.isConnected ? h.getBoundingClientRect() : null, vis = !!r && r.height > 40 && r.width > 40 && r.bottom > 0 && r.top < innerHeight;
    if (vis) {
      var k = [r.left, r.top, r.width, r.height].map(Math.round).join(',');
      if (k !== INL.k) {
        INL.k = k;
        o.style.setProperty('--iL', Math.round(r.left) + 'px');
        o.style.setProperty('--iT', Math.round(r.top) + 'px');
        o.style.setProperty('--iW', Math.round(r.width) + 'px');
        o.style.setProperty('--iH', Math.round(r.height) + 'px');
        o.style.setProperty('--iB', Math.round(r.bottom) + 'px');
        try { o.style.setProperty('--iR', getComputedStyle(h).borderRadius || '0px'); } catch (x) {}
      }
    }
    if (box) box.classList.toggle('pk-inh', !vis);
    if (PH.bar) {
      PH.bar.style.setProperty('--iBar', (INL.bo || 0) + 'px');
      PH.bar.classList.toggle('pk-inoff', !!INL.nobar);
    }
    var q = Q[i] || null, st = i + '|' + (PH.paused ? 1 : 0) + '|' + (q ? q.u : '');
    if (st !== INL.st) {
      INL.st = st;
      try { if (INL.hk && INL.hk.onState) INL.hk.onState({ i: i, q: q, paused: !!PH.paused }); } catch (x) {}
    }
    INL.raf = requestAnimationFrame(inlTick);
  }
  function inlOff(gone) {
    if (!INL) return;
    var hk = INL.hk;
    cancelAnimationFrame(INL.raf);
    INL = null;
    if (o) { o.classList.remove('pk-vo-inl'); ['--iL', '--iT', '--iW', '--iH', '--iB', '--iR'].forEach(function (v) { o.style.removeProperty(v); }); }
    if (box) box.classList.remove('pk-inh');
    if (PH.bar) PH.bar.classList.remove('pk-inoff');
    try { if (hk && hk.onState) hk.onState(null); } catch (x) {}
    if (!gone) try { close(true); } catch (x) {}
  }
  function inlCss() {
    if (document.getElementById('pk-inl-css')) return;
    var st = document.createElement('style');
    st.id = 'pk-inl-css';
    var P = '.pk-vo.pk-vo-inl:not(#pkz#pkz#pkz)';
    st.textContent = [
      P + '{background:transparent!important;pointer-events:none!important;overflow:visible!important;padding:0!important}',
      P + '::before,' + P + '::after{display:none!important}',
      P + '>:not(.pk-vo-col):not(.pk-bar){display:none!important}',
      P + ' .pk-vo-col{display:block!important;padding:0!important;background:none!important;pointer-events:none!important}',
      P + ' .pk-vo-col>:not(.pk-vo-fr):not(.pk-vo-ln){display:none!important}',
      P + ' .pk-vo-fr{position:fixed!important;left:var(--iL,0)!important;top:var(--iT,0)!important;width:var(--iW,100vw)!important;height:var(--iH,56vw)!important;max-width:none!important;max-height:none!important;margin:0!important;aspect-ratio:auto!important;border-radius:var(--iR,0)!important;overflow:hidden!important;transform:none!important;box-shadow:none!important;pointer-events:auto!important;z-index:30!important}',
      P + ' .pk-vo-fr.pk-inh{opacity:0!important;pointer-events:none!important}',
      P + ' .pk-vo-fr>.pk-vo-bk,' + P + ' .pk-vo-fr>.pk-vo-dh,' + P + ' .pk-vo-fr>.pk-vo-pc,' + P + ' .pk-vo-fr>.pk-vo-prl{display:none!important}',
      P + ' .pk-vo-ln{top:var(--iB,56vw)!important;pointer-events:auto!important}',
      P + ' .pk-bar{pointer-events:auto!important}',
      P + ' .pk-bar:not(.up){bottom:var(--iBar,0px)!important}',
      P + ' .pk-bar.pk-inoff:not(.up){display:none!important}'
    ].join('');
    document.head.appendChild(st);
  }
  window.__pkRadioInline = function (host, list, label, nm, yr, ctx, i0, hk) {
    if (!host || !list || !list.length) return null;
    inlCss();
    var re = !!INL;
    if (INL) cancelAnimationFrame(INL.raf);
    INL = { host: host, hk: hk || {}, lab: String(label || '').split(' \u00b7 ')[0], k: '', st: '', bo: (hk && hk.barBottom) || 0, nobar: false, raf: 0 };
    var n0 = NOHP;
    NOHP = 1;
    try { show(list, label || '', nm, yr, ctx, i0); } finally { NOHP = n0; }
    if (!o) { INL = null; return null; }
    o.classList.add('pk-vo-inl');
    o.setAttribute('aria-modal', 'false');
    if (!re) try { unlock(); } catch (x) {}
    INL.raf = requestAnimationFrame(inlTick);
    return window.__pkInline;
  };
  window.__pkInline = {
    on: function () { return !!INL; },
    pp: function () { try { phPP(PH.bar && PH.bar.querySelector('.pp')); } catch (x) {} return !!PH.paused; },
    go: function (k) { if (!INL || !(k >= 0) || !Q[k]) return false; i = k; try { play(); } catch (x) {} return true; },
    liner: function (on) { try { phLiner(!!on, 1); setTimeout(phBar, 30); } catch (x) {} },
    bar: function (bottomPx, hide) { if (!INL) return; INL.bo = bottomPx || 0; INL.nobar = !!hide; },
    host: function (el) { if (INL && el) { INL.host = el; INL.k = ''; } },
    stop: function () { inlOff(false); }
  };
  /* Dec 14 (place view, 0731): what plays now, minimize/open, and swap the playlist without restarting the video */
  window.__pkNow = function () {
    var on = !!o && o.isConnected && !o.classList.contains('pk-vo-idle');
    return { open: on, dock: on && o.classList.contains('pk-vo-dock'), q: on ? Q[i] : null, i: i, key: on && shm ? shm.key : '', paused: !!PH.paused, ctx: on ? shm : null };
  };
  window.__pkDock = function (on) { try { phDock(!!on); } catch (e) {} };
  window.__pkRequeue = function (list, i0, ctx) {
    if (!o || !list || !list.length) return false;
    Q = list.slice();
    i = i0 > 0 && i0 < Q.length ? i0 : 0;
    if (ctx) { shm = ctx; curLab = ctx.show || curLab; }
    try { epList(); } catch (e) {}
    try { phSync(meta(Q[i])); } catch (e) {}
    return true;
  };
  /* Dec 14 13:20 (Zale, place view correction C): tapping any act brings its liner notes up. __pkLinerOpen pulls up the notes of what is on
     screen; __pkLiner paints an act's notes (the same page and style as here) into another host, for an act with nothing to play, while
     whatever plays keeps playing in the dock */
  window.__pkLinerOpen = function () {
    try {
      if (dkOn()) dkOpen(true);   /* phone: stays low (Zale Dec 17 21:42) */
    } catch (x) {}
  };
  /* Dec 15 21:22 (Zale: "Liner-notes pop-up: design_lineup_watch's version for the Farm and desktop"): one liner-notes pop-up for the whole
     site, the same drawer the player uses. window.__pkShelf(name, opts) opens it over whatever page you are on: on a phone (and tablet
     portrait) a drawer pulled up from the bottom, handle and Back close it; on desktop and tablet landscape the 440px notes column slides
     in from the right, X, Esc or a click outside close it. Whatever plays keeps playing; you land back on the same card, same scroll.
     opts.onSet(day, start, stage): the page decides where a "When and where" row takes you. Resolves true, or false when the act has no
     notes (the page keeps its own fallback). */
  var LS = { on: false, el: null, host: null, k: '', from: null, hs: 0 };
  function lsCss() {
    if (document.getElementById('pk-ls-css')) return;
    var st = document.createElement('style');
    st.id = 'pk-ls-css';
    var D = '"Pickathon 2014",sans-serif';
    st.textContent = [
      '.pk-ls{position:fixed;inset:0;z-index:2147482990;pointer-events:none}',
      '.pk-ls-sc{position:absolute;inset:0;background:rgba(8,10,7,.55);opacity:0;transition:opacity .22s ease}',
      '.pk-ls.on{pointer-events:auto}.pk-ls.on .pk-ls-sc{opacity:1}',
      '.pk-ls-p{position:absolute;left:0;right:0;bottom:0;top:calc(52px + env(safe-area-inset-top,0px));display:flex;flex-direction:column;background:#2B2628;color:#F2EDE3;border-radius:16px 16px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.5);transform:translateY(102%);transition:transform .28s cubic-bezier(.2,.7,.3,1);overflow:hidden}',
      '.pk-ls.on .pk-ls-p{transform:none}.pk-ls-p.drag{transition:none}',
      '.pk-ls-hd{display:block;flex:none;width:100%;height:28px;margin:0;padding:0;border:0;background:none;cursor:grab;touch-action:none;position:relative}',
      '.pk-ls-hd i{position:absolute;left:50%;top:10px;width:var(--ds-grip-w,44px);height:var(--ds-grip-h,5px);margin-left:calc(var(--ds-grip-w,44px)/-2);border-radius:3px;background:var(--ds-grip,rgba(242,237,227,.72))}',
      '.pk-ls-h{display:flex;align-items:center;gap:12px;flex:none;padding:0 16px 10px}',
      '.pk-ls-h img{width:48px;height:48px;border-radius:6px;object-fit:cover;flex:none;background:#1c1a1b}.pk-ls-h img[src=""]{display:none}',
      '.pk-ls-h span{display:flex;flex-direction:column;min-width:0}',
      '.pk-ls-h small{font:800 12px/1.2 Bricolage Grotesque,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62}',
      '.pk-ls-h b:not(#pkz#pkz){font:400 22px/1.05 ' + D + '!important;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pk-ls-x{display:none;position:absolute;top:10px;left:10px;width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(242,237,227,.6);background:rgba(21,17,15,.8);box-shadow:0 2px 12px rgba(0,0,0,.5);color:#F2EDE3;place-items:center;cursor:pointer;z-index:2}',
      '.pk-ls.dk .pk-ls-b{padding-bottom:calc(110px + env(safe-area-inset-bottom,0px))}',
      '.pk-ls-b{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:0 0 calc(24px + env(safe-area-inset-bottom,0px))}',
      '.pk-ls button:focus-visible{outline:2px solid #F2CF62;outline-offset:-2px}.pk-ls-p:focus{outline:0}',
      /* desktop and tablet landscape: the 440px column, as in the player */
      '.pk-ls.dsk .pk-ls-p{left:auto;top:24px;right:24px;bottom:24px;width:440px;border-radius:12px;transform:translateX(calc(100% + 32px))}',
      '.pk-ls.dsk.on .pk-ls-p{transform:none}',
      '.pk-ls.dsk .pk-ls-hd{display:none}.pk-ls.dsk .pk-ls-x{display:grid}.pk-ls.dsk .pk-ls-h{padding:18px 20px 12px 64px}',
      '@media (prefers-reduced-motion:reduce){.pk-ls-p,.pk-ls-sc{transition:none!important}}'
    ].join('');
    document.head.appendChild(st);
  }
  function lsMake() {
    if (LS.el) return LS.el;
    lsCss();
    var w = phEl('div', 'pk-ls');
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    w.setAttribute('aria-label', 'Liner notes');
    w.hidden = true;
    var sc = phEl('div', 'pk-ls-sc');
    sc.onclick = function () { lsClose(); };
    var pn = phEl('div', 'pk-ls-p');
    pn.tabIndex = -1;
    var hd = phEl('button', 'pk-ls-hd');
    hd.type = 'button';
    hd.setAttribute('aria-label', 'Close the liner notes');
    hd.appendChild(phEl('i'));
    hd.onclick = function () { if (!hd._dr) lsClose(); };
    phDrag(hd, function (dy) { return dy > 0 ? dy : 0; }, function (dy, t) {
      var sh0 = dy > 60;
      t.style.transition = 'transform .2s cubic-bezier(.2,.7,.3,1)';
      t.style.transform = sh0 ? 'translateY(102%)' : '';
      setTimeout(function () {
        t.style.transition = '';
        t.style.transform = '';
        if (sh0) lsClose(false, true);
      }, 210);
      return true;
    }, pn);
    var x = phEl('button', 'pk-ls-x');
    x.type = 'button';
    x.setAttribute('aria-label', 'Back');
    x.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g data-pki="back" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M15.5 5l-7 7 7 7"/></g></svg>';
    x.onclick = function () { lsClose(); };
    var h = phEl('div', 'pk-ls-h'), im = phEl('img'), tt = phEl('span');
    im.alt = '';
    tt.appendChild(phEl('small', '', 'Liner notes'));
    tt.appendChild(phEl('b'));
    h.appendChild(im);
    h.appendChild(tt);
    var b = phEl('div', 'pk-ls-b');
    pn.appendChild(hd);
    pn.appendChild(x);
    pn.appendChild(h);
    pn.appendChild(b);
    w.appendChild(sc);
    w.appendChild(pn);
    phPullDown(b, pn, function () { lsClose(false, true); });
    document.body.appendChild(w);
    LS.el = w;
    return w;
  }
  function lsClose(quiet, now) {
    if (!LS.on || !LS.el) return;
    var w = LS.el, pn = w.querySelector('.pk-ls-p');
    LS.on = false;
    w.classList.remove('on');
    if (LS.lock) { document.documentElement.style.overflow = LS.lock[0]; document.body.style.overflow = LS.lock[1]; LS.lock = null; }
    if (now && pn) { pn.style.transition = 'none'; }
    setTimeout(function () {
      if (!LS.on) { w.hidden = true; if (pn) pn.style.transition = ''; }
    }, now ? 0 : 300);
    if (LS.host) LS.host._onSet = null;
    try { if (LS.from && LS.from.isConnected) LS.from.focus({ preventScroll: true }); } catch (x) {}
    LS.from = null;
    /* our history step goes too (Back already took it when Back closed us) */
    if (LS.hs && history.state && history.state.pkls === LS.hs) {
      if (!quiet) { LS.skip = LS.hs; try { history.back(); } catch (x) {} }
      /* closed to go somewhere (a set plays, a schedule row): the next page pushes its own step right away, so ours is only unmarked */
      else try { var s1 = Object.assign({}, history.state); delete s1.pkls; history.replaceState(s1, ''); } catch (x) {}
    }
    LS.hs = 0;
  }
  window.addEventListener('popstate', function (e) {
    var st = e.state || {};
    if (LS.skip && st.pkls !== LS.skip) { LS.skip = 0; return; }
    if (LS.on && st.pkls !== LS.hs) { LS.hs = 0; lsClose(true); }
  });
  window.addEventListener('keydown', function (e) {
    if (LS.on && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); lsClose(); }
  }, true);
  window.addEventListener('resize', function () {
    if (LS.el) LS.el.classList.toggle('dsk', dskMQ());
  });
  window.__pkShelf = function (name, opts) {
    opts = opts || {};
    var k = '';
    try { k = window.__lxKey ? window.__lxKey('act', { n: name, y: opts.y || '' }) || '' : ''; } catch (x) {}
    if (k === 'wait') return Promise.resolve('wait');
    if (!k) return Promise.resolve(false);
    var w = lsMake(), pn = w.querySelector('.pk-ls-p'), b = w.querySelector('.pk-ls-b');
    w.classList.toggle('dsk', dskMQ());
    try { w.classList.toggle('dk', !!(window.__pkNow && window.__pkNow().dock)); } catch (x) {}
    w.querySelector('.pk-ls-h b').textContent = name;
    var im = w.querySelector('.pk-ls-h img');
    im.src = (PH.shfImg && PH.shfImg[k]) || opts.img || '';
    if (LS.k !== k || !LS.host) {
      b.textContent = '';
      LS.host = phEl('div', 'pk-ls-x2');
      b.appendChild(LS.host);
      LS.k = k;
    }
    LS.host._onSet = typeof opts.onSet === 'function' ? opts.onSet : null;
    b.scrollTop = 0;
    if (!LS.on) {
      LS.from = document.activeElement;
      w.hidden = false;
      void pn.offsetWidth;
      LS.on = true;
      requestAnimationFrame(function () { w.classList.add('on'); });
      if (!w.classList.contains('dsk')) {
        LS.lock = [document.documentElement.style.overflow, document.body.style.overflow];
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
      }
      try {
        LS.hs = Date.now();
        history.pushState(Object.assign({}, history.state || {}, { pkls: LS.hs }), '');
      } catch (x) { LS.hs = 0; }
      setTimeout(function () { try { pn.focus({ preventScroll: true }); } catch (x) {} }, 320);
    }
    var host = LS.host;
    return phLnLoad(k).then(function (html) {
      if (LS.host !== host) return true;
      phLnPaint(host, html);
      if (PH.shfImg && PH.shfImg[k]) im.src = PH.shfImg[k];
      return true;
    }, function () { lsClose(true); return false; });
  };
  window.__pkShelfClose = function () { lsClose(); };
  window.__pkLiner = function (name, host) {
    var k = '';
    try {
      k = window.__lxKey ? window.__lxKey('act', { n: name, y: '' }) || '' : '';
    } catch (x) {}
    if (!k || k === 'wait' || !host) return Promise.resolve(k === 'wait' ? 'wait' : false);
    return phLnLoad(k).then(function (html) {
      phLnPaint(host, html);
      return true;
    });
  };
  /* used by the first-screen stand-in (app/0729) for a link tapped before this file arrived */
  window.__pkVideoLink = function (a) {
    var h = a.getAttribute('href') || '';
    if (src(h)) show([{ u: h, c: linkCap(a) }], '');
    else window.open(h, '_blank', 'noopener');
  };
  window.__pkVideoReady = 1;
})();
