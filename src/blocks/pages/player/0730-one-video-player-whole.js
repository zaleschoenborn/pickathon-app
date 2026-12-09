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
    fr = null,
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
    epEl = null,
    engs = {},
    idleT = 0,
    dur = 0,
    lastT = 0,
    ended = false,
    guard = 0,
    ready = 0,
    soundOn = false,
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
      '.pk-vo:focus{outline:none}.pk-vo{position:fixed;inset:0;z-index:2147483000;background:#080A07;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;scrollbar-width:none;padding:16px 16px 16px;box-sizing:border-box;overscroll-behavior:contain;color:#F2EDE3;font-family:system-ui,-apple-system,sans-serif}' +
      '.pk-vo-col{position:relative;width:min(960px,100%,calc((100vh - 372px)*16/9));width:min(960px,100%,calc((100dvh - 372px)*16/9));margin:auto 0}' +
      '.pk-vo-fr{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden;box-shadow:0 18px 60px rgba(0,0,0,.55)}.pk-vo-fr.pk-sp{aspect-ratio:auto;height:352px;max-height:70vh;background:#121212}.pk-vo-fr iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}.pk-vo-snd{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;display:inline-flex;align-items:center;gap:10px;min-height:56px;padding:0 26px;border-radius:999px;border:0;background:#F2CF62;color:#2B2628;font:700 17px "Bricolage Grotesque",system-ui,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.4)}.pk-vo-snd[hidden]{display:none}' +
      '.pk-vo-g{position:absolute;left:0;right:0;top:0;height:58px;z-index:2;background:transparent}' +
      '.pk-vo-x{position:fixed;right:14px;top:14px;z-index:3;width:40px;height:40px;padding:0;border-radius:999px;border:1px solid rgba(242,237,227,.35);background:rgba(242,237,227,.06);color:#F2EDE3;font:400 17px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer}.pk-vo-x:hover{background:rgba(242,237,227,.16)}.pk-vo-x:focus-visible,.pk-vo-nav button:focus-visible{outline:2px solid #F2B33D;outline-offset:2px}' +
      '.pk-vo-kick span i{display:block;font-style:normal}.pk-vo-kick span i+i{color:#B9B3A6;margin-top:3px;font-size:11px}' +
      '.pk-vo-low{position:static;margin-top:12px;display:flex;flex-direction:column;gap:8px;text-align:left}' +
      '.pk-vo-sh{margin:0 0 6px}.pk-vo-sht{font-family:"Pickathon 2014",sans-serif;font-weight:400;font-size:clamp(30px,6vw,44px);line-height:.98;color:#F2EDE3;margin:0 0 10px;overflow-wrap:anywhere}.pk-vo-shl{margin:0 0 16px;font:500 15px/1.45 "Bricolage Grotesque",system-ui,sans-serif;color:rgba(242,237,227,.78)}.pk-vo-sea{position:relative;margin:0 0 12px}.pk-vo-seab{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 16px;border-radius:6px;border:1.5px solid rgba(242,237,227,.4);background:rgba(242,237,227,.06);color:#F2EDE3;font:800 15px system-ui,sans-serif;cursor:pointer}.pk-vo-seab i{font-style:normal;font-size:12px;opacity:.8}.pk-vo-sea1{cursor:default}.pk-vo-seab:focus-visible,.pk-vo-seam button:focus-visible,.pk-vo-eps button:focus-visible,.pk-vo-more:focus-visible{outline:2px solid #F2B33D;outline-offset:2px}.pk-vo-seam{position:absolute;z-index:5;left:0;top:calc(100% + 6px);min-width:180px;max-height:300px;overflow-y:auto;background:#1B1F18;border:1px solid rgba(242,237,227,.18);border-radius:8px;padding:6px;box-shadow:0 16px 40px rgba(0,0,0,.6)}.pk-vo-seam[hidden]{display:none}.pk-vo-seam button{display:block;width:100%;min-height:44px;padding:0 14px;border:0;border-radius:6px;background:transparent;color:#F2EDE3;font:700 15px system-ui,sans-serif;text-align:left;cursor:pointer}.pk-vo-seam button:hover{background:rgba(242,237,227,.08)}.pk-vo-seam button[aria-current=true]{color:#F2CF62}.pk-vo-seat{margin:0;font:500 15px/1.45 "Bricolage Grotesque",system-ui,sans-serif;color:#E8E2D6;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}.pk-vo-seat.open{-webkit-line-clamp:unset;display:block}.pk-vo-seat b{font-weight:800;color:#F2EDE3}.pk-vo-more{margin:4px 0 0;min-height:36px;padding:0;border:0;background:transparent;color:#F2CF62;font:800 12px system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}.pk-vo-more[hidden]{display:none}.pk-vo-shm .pk-vo-sh{padding-bottom:18px;margin-bottom:16px;border-bottom:1px solid rgba(242,237,227,.14)}.pk-vo-ep{font:800 11.5px/1.3 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6;margin:0 0 6px}.pk-vo-ep[hidden]{display:none}.pk-vo-shm .pk-vo-upl{font:800 12px/1.3 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6;margin:6px 0 10px}.pk-vo-up.pk-vo-eps{display:flex!important;flex-direction:column;gap:4px;overflow:visible}.pk-vo-eps button{display:grid!important;grid-template-columns:28px 168px 1fr;align-items:center;gap:14px;width:100%!important;padding:10px 12px 10px 4px!important;border-radius:8px;background:transparent;border:0;color:#F2EDE3;text-align:left;cursor:pointer;font:inherit}.pk-vo-eps button:hover{background:rgba(242,237,227,.06)}.pk-vo-eps button[aria-current=true]{background:rgba(242,237,227,.10)}.pk-vo-eps .en{font:800 20px/1 system-ui,sans-serif;color:#B9B3A6;text-align:center}.pk-vo-eps button[aria-current=true] .en{color:#F2CF62}.pk-vo-eps .tb{position:relative;display:block;width:168px!important;height:94px!important;border-radius:6px;overflow:hidden;background:#1A2017}.pk-vo-eps .tb img{display:block;width:100%!important;height:100%!important;object-fit:cover;transform:none!important}.pk-vo-eps .now{position:absolute;left:6px;bottom:6px;padding:3px 7px;border-radius:4px;background:rgba(14,13,11,.82);font:800 10.5px system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#F2CF62}.pk-vo-eps .et{min-width:0;display:block}.pk-vo-eps .et b{display:block;margin:0;font:800 16px/1.2 system-ui,sans-serif;white-space:normal}.pk-vo-eps .et em{display:block;margin-top:2px;font:600 14px/1.25 system-ui,sans-serif;font-style:normal;color:#DCD6C9;white-space:normal}.pk-vo-eps .es{display:flex;align-items:center;gap:6px;margin-top:4px;font:700 12.5px/1.2 system-ui,sans-serif;color:#B9B3A6}.pk-vo-eps .es img{width:18px;height:18px;object-fit:contain}.pk-vo-eps .et small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:6px;font:500 13.5px/1.4 "Bricolage Grotesque",system-ui,sans-serif;color:#B9B3A6}@media (max-width:599px){.pk-vo-eps button{grid-template-columns:22px 120px 1fr;gap:10px}.pk-vo-eps .tb{width:120px!important;height:68px!important}.pk-vo-eps .et b{font-size:15px}.pk-vo-eps .et small{-webkit-line-clamp:2;font-size:13px}.pk-vo-eps .en{font-size:16px}}.pk-vo-pl{font:800 11.5px/1.3 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6}.pk-vo-pl:empty{display:none}' +
      '.pk-vo-idle{display:none!important}.pk-vo-bl{margin:0 0 8px;font-size:15px;line-height:1.4;color:#F3EEE2;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.pk-vo-bl:empty{display:none}.pk-vo-ctx{margin:0 0 10px;font-size:15px;line-height:1.4;color:rgba(255,255,255,.78);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.pk-vo-fr iframe.pk-vo-park{visibility:hidden!important;pointer-events:none!important;opacity:0!important;clip-path:inset(50%)!important;z-index:-1}.pk-vo-yrs{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 0}.pk-vo-yrs::-webkit-scrollbar{display:none}.pk-vo-yrs button{flex:none;min-height:44px;min-width:56px;padding:0 14px;border-radius:22px;border:1.5px solid rgba(242,237,227,.4);background:transparent;color:#F2EDE3;font:700 15px system-ui,sans-serif;cursor:pointer}.pk-vo-yrs button[aria-pressed=true]{background:#F2EDE3;border-color:#F2EDE3;color:#12160F}.pk-vo-yrs button:focus-visible{outline:2px solid #F2B33D;outline-offset:2px}@media (orientation:landscape) and (max-height:520px){.pk-vo-yrs{flex-wrap:wrap}}' +
      '@media (orientation:landscape) and (max-height:520px){.pk-vo{align-items:center;padding:12px max(64px,calc(env(safe-area-inset-right,0px) + 24px)) 12px max(28px,calc(env(safe-area-inset-left,0px) + 12px))}.pk-vo-x{right:max(14px,env(safe-area-inset-right,0px))}.pk-vo-nav button{padding:0 12px;min-height:40px}.pk-vo-row{gap:8px}.pk-vo-col{width:100%;max-width:1100px;display:grid;grid-template-columns:minmax(0,1fr) minmax(210px,34%);gap:16px;align-items:start;margin:0 auto}.pk-vo-low{margin-top:0;padding-top:34px;max-height:calc(100dvh - 24px);overflow-y:auto;scrollbar-width:none}.pk-vo-low::-webkit-scrollbar{display:none}.pk-vo-name{font-size:clamp(20px,3.4vw,28px)}.pk-vo-upl,.pk-vo-up{display:none}.pk-vo-fr.pk-sp{height:300px}}' +
      '.pk-vo-kick{display:flex;align-items:center;gap:10px;min-width:0}.pk-vo-kick img{height:34px;width:auto;flex:none}.pk-vo-kick span{font:800 12px/1.2 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#D6B54A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.pk-vo-name{font-family:"Pickathon 2014",sans-serif;font-size:clamp(24px,4.4vw,36px);line-height:1.02;color:#F2EDE3;margin:0;font-weight:400;overflow-wrap:anywhere}.pk-vo-song{font:700 clamp(16px,2.6vw,20px)/1.25 "Bricolage Grotesque",system-ui,sans-serif;color:#DCD6C9;margin:0}.pk-vo-name:empty,.pk-vo-song:empty,.pk-vo-cap:empty{display:none}.pk-vo-cap{font:600 13px/1.35 system-ui,sans-serif;color:#CFC9BC}' +
      '.pk-vo-ticks{display:flex;gap:3px;height:4px}.pk-vo-ticks{pointer-events:none}.pk-vo-ticks i{flex:1;border-radius:2px;background:rgba(242,237,227,.22)}.pk-vo-ticks i.d{background:rgba(242,237,227,.5)}.pk-vo-ticks i.on{background:#D6B54A}' +
      '.pk-vo-row{display:flex;align-items:center;justify-content:space-between;gap:12px}.pk-vo-cnt{font:700 12px system-ui,sans-serif;color:#B9B3A6;letter-spacing:.04em}' +
      '.pk-vo-nav{display:flex;gap:8px}.pk-vo-nav[hidden]{display:none}.pk-vo-nav button{min-height:44px;padding:0 18px;border-radius:6px;border:2px solid #727D6B;background:transparent;color:#F2EDE3;font:800 12px system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}.pk-vo-nav button.nx{background:#F2EDE3;border-color:#F2EDE3;color:#12160F}.pk-vo-nav button:focus-visible{outline:2px solid #F2B33D;outline-offset:2px}' +
      '.pk-vo-upl{font:800 11px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#B9B3A6;margin-top:4px}.pk-vo-up{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none}.pk-vo-up::-webkit-scrollbar{display:none}.pk-vo-up button{flex:none;width:112px;padding:0;border:0;background:transparent;color:#F2EDE3;text-align:left;cursor:pointer;font:inherit}.pk-vo-up .tb{display:block;width:112px;height:63px;overflow:hidden;border-radius:8px;background:#1A2017}.pk-vo-up .tb img{display:block;width:100%!important;height:100%!important;max-width:none!important;object-fit:cover;transform:scale(1.2)}.pk-vo-up b{display:block;margin-top:5px;font:800 12px/1.2 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pk-vo-up em{display:block;font:600 11.5px/1.2 system-ui,sans-serif;color:#B9B3A6;font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
    s.textContent +=
      '.pk-vo-upw{display:flex;flex-direction:column;gap:8px;margin-top:12px;min-width:0}.pk-vo-who{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 14px}.pk-vo-cls{font:800 12px/1.2 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#F2CF62}.pk-vo-cls:empty{display:none}.pk-vo-kick[hidden]{display:none}@media (min-width:900px) and (min-height:521px){.pk-vo-col{width:100%;max-width:1280px;display:grid;grid-template-columns:min(calc((100dvh - 190px)*1.7778),calc(100% - 396px)) 360px;grid-template-areas:"fr low" "up low";justify-content:center;gap:14px 36px;align-items:start;margin:auto}.pk-vo-fr{grid-area:fr}.pk-vo-low{grid-area:low;margin-top:0;max-height:calc(100dvh - 48px);overflow-y:auto;scrollbar-width:none}.pk-vo-low::-webkit-scrollbar{display:none}.pk-vo-upw{grid-area:up;margin-top:0}.pk-vo-yrs{flex-wrap:wrap;overflow:visible}}';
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
    var yp =
      'autoplay=1&rel=0&playsinline=1&controls=1&fs=1&disablekb=0&cc_load_policy=0&iv_load_policy=3&modestbranding=1&enablejsapi=1&origin=' +
      encodeURIComponent(location.origin);
    if (pl) return { y: 1, s: 'https://www.youtube-nocookie.com/embed/videoseries?list=' + pl[1] + '&' + yp };
    if (m)
      return {
        y: 1,
        id: m[1],
        st: st,
        s: 'https://www.youtube-nocookie.com/embed/' + m[1] + '?' + yp + (st ? '&start=' + st : ''),
      };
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
          '?autoplay=1&title=0&byline=0&portrait=0&dnt=1&texttrack=false&vimeo_logo=0' +
          (h ? '&h=' + h : '') +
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
      k: t.k || (CLS && a && y && CLS[nzd(a) + '|' + y]) || '',
      a: a,
      y: String(y || ''),
      vn: String(vn).replace(/\s*Sessions?$/i, ' Sessions'),
      song: songOf(t.s || (V && V.s) || '', a, vn),
      th: th,
    };
  }

  function onMsg(e) {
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
    if (d.event === 'infoDelivery' && d.info && typeof d.info.muted === 'boolean') rmu = d.info.muted;
    else if (d.method === 'getMuted' && typeof d.value === 'boolean') rmu = d.value;
    if (rmu === true && !muted && Date.now() > mg) {
      muted = true;
      sessMuted = true;
      soundOn = false;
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
    if (inf && Q.length > 1 && String(e.origin).indexOf('youtube') >= 0) {
      if (inf.duration > 0) dur = inf.duration;
      var tt = typeof inf.currentTime === 'number' ? inf.currentTime : null,
        done = false;
      if (Date.now() > guard && !ended) {
        if (inf.playerState === 0) done = true;
        else if (tt !== null && dur > 5 && (tt >= dur - 1.2 || (lastT > dur - 4 && tt < lastT - 3))) done = true;
      }
      if (tt !== null) lastT = tt;
      if (done) {
        ended = true;
        step(1);
        return;
      }
    }
    if (
      (d.event === 'onStateChange' && d.info === 1) ||
      d.event === 'play' ||
      (d.method === 'getPaused' && d.value === false) ||
      (d.event === 'infoDelivery' && d.info && d.info.playerState === 1)
    ) {
      started = true;
      er = 0;
    }
    if (Q.length < 2) return;
    if (d.event === 'onStateChange' && d.info === 0) step(1);
    else if (d.event === 'onError') {
      if (++er >= 4) {
        if (capEl) capEl.textContent = 'These clips would not load. Try again in a moment.';
        return;
      }
      step(1);
    } else if (d.event === 'finish') step(1);
    else if (d.event === 'ready' && String(e.origin).indexOf('vimeo') >= 0) {
      try {
        fr.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'finish' }), '*');
        fr.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'play' }), '*');
      } catch (x) {}
    }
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
  function step(d) {
    if (!o || !Q.length) return;
    if (d < 0 && i === 0) return;
    i = (i + d + Q.length) % Q.length;
    play();
  }
  function play(mu) {
    if (castOn()) {
      castGo();
      return;
    }
    /* Dec 7 (Zale, iPhone): Safari never lets sound start inside the video host's frame from our tap, so on iPhone and iPad start muted AT ONCE with one clear Tap for sound, instead of waiting 4 s and restarting */ if (
      IOS &&
      !soundOn
    )
      mu = true;
    if (mu) sessMuted = true;
    else if (sessMuted)
      mu = true; /* once this browser has blocked sound, later songs start muted at once instead of waiting 4 s each time (review r1 B1) */
    var t = Q[i],
      S = src(t.u);
    if (!S) {
      if (Q.length > 1) step(1);
      return;
    }
    /* one player for the whole run (Zale, Nov 15): the next song loads into the player that is already playing, so it keeps its sound and starts by itself */ var kk =
        S.sp ? '' : S.y ? 'y' : 'v',
      eg = kk ? engs[kk] : null;
    if ((!mu || muted) && eg && eg.isConnected && eg._k === kk && ((S.y && S.id) || (!S.y && S.vid))) {
      if (fr && fr !== eg) park(fr);
      eg.classList.remove('pk-vo-park');
      fr = eg;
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
        if (S.y) {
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
          w0.postMessage(JSON.stringify({ method: 'loadVideo', value: S.vh ? { id: +S.vid, h: S.vh } : +S.vid }), '*');
          [700, 1500, 2600].forEach(function (ms) {
            setTimeout(function () {
              if (fr !== cur) return;
              try {
                cur.contentWindow.postMessage(JSON.stringify({ method: 'play' }), '*');
                if (S.st) cur.contentWindow.postMessage(JSON.stringify({ method: 'setCurrentTime', value: S.st }), '*');
                cur.contentWindow.postMessage(JSON.stringify({ method: 'disableTextTrack' }), '*');
              } catch (x) {}
            }, ms);
          });
        }
      } catch (x) {}
      stT = setTimeout(function () {
        if (fr === cur && !started) {
          cur._k = '';
          play();
        }
      }, 6500);
      mg = Date.now() + 1800;
      chkSnd(cur);
      fill(t);
      return;
    }
    Object.keys(engs).forEach(function (q) {
      if (q === kk || S.sp) {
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
      box.style.backgroundImage = pid ? 'url(https://i.ytimg.com/vi/' + pid + '/hqdefault.jpg)' : '';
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
            muted = true;
            sessMuted = true;
            soundOn = false;
            if (sndEl) sndEl.hidden = false;
          }
        }, 500);
      }, ms);
    });
  }
  function unmute() {
    if (!fr) return;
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
      epEl.textContent = shm ? 'Episode ' + (i + 1) + (Q.length > 1 ? ' of ' + Q.length : '') : '';
    }
    Array.prototype.forEach.call(ticksEl.children, function (e, n) {
      e.className = n < i ? 'd' : n === i ? 'on' : '';
    });
    if (shm) {
      epList();
      return;
    }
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
  /* Dec 9 (Zale: "think of this like a Netflix show"): when Watch passes a show, the panel reads like a show page: the show's name and what it is, a Season picker and that season's story, then the episode playing, and the whole season as a numbered episode list (picture, band, song and the act's line for that year). */
  function showHead(c, yr) {
    var w = document.createElement('div');
    w.className = 'pk-vo-sh';
    var t = document.createElement('h2');
    t.className = 'pk-vo-sht';
    t.textContent = c.show;
    w.appendChild(t);
    if (c.line) {
      var l = document.createElement('p');
      l.className = 'pk-vo-shl';
      l.textContent = c.line;
      w.appendChild(l);
    }
    var sr = document.createElement('div');
    sr.className = 'pk-vo-sea';
    var ys = (yr && yr.ys) || [];
    if (ys.length > 1) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pk-vo-seab';
      b.setAttribute('aria-haspopup', 'true');
      b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<span></span><i aria-hidden="true">▾</i>';
      b.firstChild.textContent = 'Season ' + c.y;
      var m = document.createElement('div');
      m.className = 'pk-vo-seam';
      m.hidden = true;
      m.setAttribute('role', 'menu');
      ys.forEach(function (y) {
        var o2 = document.createElement('button');
        o2.type = 'button';
        o2.setAttribute('role', 'menuitem');
        o2.textContent = 'Season ' + y;
        if (String(y) === String(yr.cur)) o2.setAttribute('aria-current', 'true');
        o2.onclick = function () {
          m.hidden = true;
          b.setAttribute('aria-expanded', 'false');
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
        m.appendChild(o2);
      });
      b.onclick = function () {
        m.hidden = !m.hidden;
        b.setAttribute('aria-expanded', String(!m.hidden));
      };
      sr.appendChild(b);
      sr.appendChild(m);
    } else if (c.y) {
      var sl = document.createElement('div');
      sl.className = 'pk-vo-seab pk-vo-sea1';
      sl.textContent = 'Season ' + c.y;
      sr.appendChild(sl);
    }
    w.appendChild(sr);
    if (c.h || c.r) {
      var d = document.createElement('p');
      d.className = 'pk-vo-seat';
      if (c.h) {
        var hb = document.createElement('b');
        hb.textContent = c.h;
        d.appendChild(hb);
      }
      if (c.r) d.appendChild(document.createTextNode((c.h ? ' ' : '') + c.r));
      w.appendChild(d);
      var mo = document.createElement('button');
      mo.type = 'button';
      mo.className = 'pk-vo-more';
      mo.textContent = 'More';
      mo.hidden = true;
      mo.onclick = function () {
        var op = d.classList.toggle('open');
        mo.textContent = op ? 'Less' : 'More';
      };
      w.appendChild(mo);
      setTimeout(function () {
        mo.hidden = !(d.scrollHeight > d.clientHeight + 2);
      }, 60);
    }
    return w;
  }
  function epList() {
    upEl.textContent = '';
    upLab.hidden = upEl.hidden = Q.length < 1;
    var cur = null;
    Q.forEach(function (q, idx) {
      var m = meta(q),
        b = document.createElement('button');
      b.type = 'button';
      if (idx === i) {
        b.setAttribute('aria-current', 'true');
        cur = b;
      }
      b.setAttribute('aria-label', 'Episode ' + (idx + 1) + ': ' + (m.a || '') + (m.song ? ', ' + m.song : ''));
      var n = document.createElement('span');
      n.className = 'en';
      n.textContent = idx + 1;
      b.appendChild(n);
      var pic = document.createElement('span');
      pic.className = 'tb';
      if (m.th) {
        var pi = document.createElement('img');
        pi.src = m.th;
        pi.alt = '';
        pi.loading = 'lazy';
        pic.appendChild(pi);
      }
      if (idx === i) {
        var nw = document.createElement('span');
        nw.className = 'now';
        nw.textContent = 'Playing';
        pic.appendChild(nw);
      }
      b.appendChild(pic);
      var tx = document.createElement('span');
      tx.className = 'et';
      var bb = document.createElement('b');
      bb.textContent = m.a || String(q.c || '');
      var em = document.createElement('em');
      em.textContent = m.song || '';
      tx.appendChild(bb);
      if (m.song) tx.appendChild(em);
      if (shm && shm.chan && m.vn) {
        var es = document.createElement('span');
        es.className = 'es';
        var lk = nz(String(m.vn).replace(/\s*(stage|sessions?|barn|series)\s*$/i, '')),
          LG = {
            slab: 'slab',
            pumphouse: 'pumphouse',
            galaxy: 'galaxy',
            lucky: 'lucky',
            woods: 'woods',
            windmill: 'windmill',
            grove: 'grove',
            paddock: 'paddock',
            cherryhill: 'cherry_hill',
            courtyard: 'courtyard',
            curation: 'curation',
          };
        if (LG[lk]) {
          var li = document.createElement('img');
          li.src = 'nb-logos/pt-icon-' + LG[lk] + '.png';
          li.alt = '';
          li.setAttribute('aria-hidden', 'true');
          es.appendChild(li);
        }
        es.appendChild(document.createTextNode(m.vn + (m.y ? ' · Pickathon ' + m.y : '')));
        tx.appendChild(es);
      }
      var bl = (BL && m.a && m.y && BL[nzd(m.a) + '|' + m.y]) || '';
      if (bl) {
        var sm = document.createElement('small');
        sm.textContent = bl;
        tx.appendChild(sm);
      }
      b.appendChild(tx);
      b.onclick = function () {
        if (idx === i) return;
        sessMuted = false;
        i = idx;
        play();
      };
      upEl.appendChild(b);
    });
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
      '.pk-vo-cst{position:fixed;right:64px;top:14px;z-index:3;width:40px;height:40px;box-sizing:border-box;padding:9px;border-radius:999px;border:1px solid rgba(242,237,227,.35);background:rgba(242,237,227,.06);cursor:pointer;--disconnected-color:#F2EDE3;--connected-color:#E3B23C}.pk-vo-tv{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0E0D0B;color:#F2EDE3;font:700 16px/1.3 system-ui,sans-serif;text-align:center;padding:16px}.pk-vo-tv b{font:800 11.5px system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B9B3A6}.pk-vo-tv button{min-height:44px;padding:0 22px;border-radius:6px;border:2px solid #727D6B;background:transparent;color:#F2EDE3;font:800 12px system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}';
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
  function close() {
    if (!o || o.classList.contains('pk-vo-idle')) return;
    try {
      if (document.fullscreenElement && o.contains(document.fullscreenElement)) document.exitFullscreen();
    } catch (x) {}
    clearTimeout(stT);
    Object.keys(engs).forEach(function (k) {
      park(engs[k]);
    });
    o.classList.remove('pk-vo');
    o.classList.add('pk-vo-idle');
    fr = null;
    Q = [];
    window.removeEventListener('message', onMsg);
    document.removeEventListener('keydown', key, true);
    unlock();
    try {
      if (lastF && lastF.focus && document.contains(lastF)) lastF.focus({ preventScroll: true });
    } catch (x) {}
    lastF = null;
    clearTimeout(idleT);
    idleT = setTimeout(drop, 900000);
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
  function show(list, label, nm, yr, ctx) {
    curLab = label || '';
    warm();
    if (!list || !list.length) return false;
    var s0 = String((list[0] && list[0].u) || '');
    if (/open\.spotify\.com\/(?:intl-[a-z]+\/)?track\//.test(s0)) {
      openSp(s0);
      return true;
    }
    css();
    blLoad();
    var live = !!o && o.isConnected,
      keep = live && !o.classList.contains('pk-vo-idle');
    clearTimeout(idleT);
    Q = list.slice();
    if (Q.length === 1 && !nm) Q = Q.concat(more(Q[0]));
    i = 0;
    er = 0;
    if (!keep) {
      lastF = document.activeElement;
      lock();
    }
    if (live) {
      o.classList.remove('pk-vo-idle');
      o.classList.add('pk-vo');
      Array.prototype.slice.call(col.children).forEach(function (n) {
        if (n !== box) n.remove();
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
      sndEl = document.createElement('button');
      sndEl.type = 'button';
      sndEl.className = 'pk-vo-snd';
      sndEl.innerHTML =
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>Tap for sound';
      sndEl.hidden = true;
      sndEl.onclick = unmute;
      box.appendChild(sndEl);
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
    var plEl = document.createElement('div');
    plEl.className = 'pk-vo-pl';
    plEl.textContent = shm ? '' : label || '';
    low.appendChild(plEl);
    if (shm) {
      low.appendChild(showHead(shm, yr));
    } else {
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
    upLab.textContent = shm ? 'Episodes' + (shm.y ? ' · Season ' + shm.y : '') : 'Up next';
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
    col.appendChild(x);
    if (castOK()) {
      castLoad();
      var cl = document.createElement('google-cast-launcher');
      cl.className = 'pk-vo-cst';
      cl.setAttribute('aria-label', 'Play on TV');
      col.appendChild(cl);
    }
    col.appendChild(box);
    col.appendChild(low);
    col.appendChild(uw);
    if (!live) {
      o.appendChild(col);
      o.addEventListener('click', function (e) {
        if (e.target === o) close();
      });
      document.body.appendChild(o);
    }
    window.addEventListener('message', onMsg);
    document.addEventListener('keydown', key, true);
    o.tabIndex = -1;
    try {
      o.focus({ preventScroll: true });
    } catch (e) {}
    play();
    return true;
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
  window.__pkRadio = function (list, label, nm, yr, ctx) {
    if (!list || !list.length) return;
    show(list, label || '', nm, yr, ctx);
  };
  window.__pkVideo = show;
  /* used by the first-screen stand-in (app/0729) for a link tapped before this file arrived */
  window.__pkVideoLink = function (a) {
    var h = a.getAttribute('href') || '';
    if (src(h)) show([{ u: h, c: linkCap(a) }], '');
    else window.open(h, '_blank', 'noopener');
  };
  window.__pkVideoReady = 1;
})();
