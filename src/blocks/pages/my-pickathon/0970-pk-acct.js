/*pk-acct: My Pickathon account (sample data only until the FMS account service is live) and Past Pickathons (stars and years saved in this browser). Hooks: __pkAcct.sample('ready'|'pending'|'late'|'paid'|'none'|'out'), __pkAcct.signIn(), __pkAcct.signOut()*/
(function () {
  var ME = null,
    sheet = null,
    S = { step: 'email', email: '', err: '', cool: 0, ban: '', y: '', sel: [] },
    T = null,
    QI = 0,
    prevF = null,
    RAF = 0,
    OPEN = false;
  var css = document.createElement('style');
  var B =
    'display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:50px;margin-top:12px;padding:0 16px;border-radius:6px;font:inherit;font-size:14px;font-weight:800;letter-spacing:1px;text-transform:uppercase;text-decoration:none;cursor:pointer;';
  var PRI = 'border:2px solid var(--ds-gold);background:rgba(214,181,74,.18);color:#F2CF62;',
    SEC = 'border:2px solid rgba(242,237,227,.88);background:rgba(18,22,15,.26);color:#F2EDE3;';
  css.textContent =
    '#pk-acct .ac-line{margin:-4px 0 16px;font-size:14px;color:var(--ds-text-3);display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}#pk-acct .ac-link{padding:0;border:0;background:transparent;color:var(--ds-text);font:inherit;font-weight:700;cursor:pointer;min-height:44px}' +
    '.pk-mine .ac-sm{min-height:44px;padding:0 14px;border-radius:3px;border:2px solid rgba(242,237,227,.88);background:rgba(18,22,15,.26);color:#F2EDE3;font:inherit;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}' +
    '#pk-acct .ac-card,.pk-wp,#pk-past .pp{margin:0 0 18px;padding:18px;border-radius:var(--ds-r-box);background:var(--ds-bg-raised);border:2px solid var(--ds-line);max-width:660px;box-sizing:border-box}#pk-acct .ac-card.late{border-color:#D9684B}' +
    '#pk-acct .ac-k,.pk-mk{margin:0 0 2px;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--ds-gold)}' +
    '#pk-acct h2,.pk-wp h2,#pk-past h2{margin:0 0 6px;font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:24px;line-height:1.1;text-transform:uppercase;color:#F2EDE3}' +
    '#pk-acct .ac-o{margin:0 0 12px;font-size:14px;color:var(--ds-text-2)}#pk-acct .ac-t{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--ds-line-soft)}#pk-acct .ac-t.x{opacity:.55;text-decoration:line-through}' +
    '#pk-acct .ac-tag{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:3px 8px;border-radius:3px;border:1px solid var(--ds-line-strong);color:var(--ds-text-3);white-space:nowrap}#pk-acct .ac-tag.g{border-color:var(--ds-gold);color:var(--ds-gold)}#pk-acct .ac-tag.r{border-color:#D9684B;color:#F0A487}' +
    '#pk-acct .ac-note,.pk-mx,#pk-past .pp-x{margin:10px 0 0;font-size:14px;line-height:1.45;color:var(--ds-text-2)}#pk-acct .ac-qr{margin:12px 0 0;padding:14px;background:#F2EDE3;border-radius:var(--ds-r-media);color:var(--ds-bg-deep);text-align:center}#pk-acct .ac-qr div{width:180px;height:180px;margin:0 auto 8px;background:repeating-conic-gradient(var(--ds-bg-deep) 0 25%,#F2EDE3 0 50%) 0 0/20px 20px}' +
    '#pk-acct .ac-qs{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#pk-acct .ac-qs button{min-height:44px;padding:0 14px;border-radius:var(--ds-r-chip);border:2px solid #6A6163;background:transparent;color:#F2EDE3;font:inherit;font-size:14px;font-weight:700;cursor:default}#pk-acct .ac-qs button[aria-pressed=true]{background:var(--ds-gold);border-color:var(--ds-gold);color:#2B2628}' +
    '#pk-acct .ac-bar{height:10px;border-radius:3px;background:var(--ds-line-soft);overflow:hidden;margin:10px 0}#pk-acct .ac-bar i{display:block;height:100%;background:var(--ds-gold)}#pk-acct .ac-bar i.r{background:#D9684B}' +
    '#pk-acct .ac-pri,.pk-mb,#pk-past .pp-b{' +
    B +
    PRI +
    '}#pk-acct .ac-pri.sec,.pk-mb.s,#pk-past .pp-b.s{' +
    SEC +
    '}' +
    '#pk-acct .ac-plan{display:block}#pk-acct .ac-sch{margin:10px 0 0;padding:0;list-style:none;font-size:14px}#pk-acct .ac-sch li{display:flex;justify-content:space-between;padding:6px 0;border-top:1px solid var(--ds-line-soft)}' +
    '#pk-past .pp-ch{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}#pk-past .pp-ch button{min-width:56px;min-height:44px;padding:0 10px;border-radius:var(--ds-r-chip);border:2px solid var(--ds-gold);background:var(--ds-gold);color:#2B2628;font:inherit;font-size:14px;font-weight:800;cursor:pointer}' +
    '#pk-past .pp-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 0;padding-top:12px;border-top:1px solid var(--ds-line-soft)}#pk-past .pp-row b{font-size:14px;letter-spacing:.06em;text-transform:uppercase}#pk-past ol{margin:6px 0 0;padding:0 0 0 22px;font-size:15px;line-height:1.5;color:#F2EDE3}#pk-past .pp-n{font-size:14px;color:var(--ds-text-3);margin:4px 0 0}' +
    '#pk-past .pp-ch button.pp-e{min-width:0;padding:0 14px;border-radius:3px;border:2px solid rgba(242,237,227,.88);background:rgba(18,22,15,.26);color:#F2EDE3;font-size:14px;letter-spacing:.08em;text-transform:uppercase;cursor:default}#pk-past .pp-l{padding:0;border:0;background:transparent;color:#F2CF62;font:inherit;font-size:14px;font-weight:700;cursor:pointer;min-height:44px}#pk-past .pp-l[data-pp=pick],#pk-past .pp-b,.pk-mine .ac-sm{cursor:default}' +
    '#pk-sheet{position:fixed;inset:0;z-index:2000;background:rgba(18,14,16,.62);display:flex;align-items:flex-end;justify-content:center}#pk-sheet .sh{position:relative;width:100%;max-width:480px;max-height:92vh;overflow:auto;scrollbar-width:none;background:var(--ds-bg-raised);border:1px solid var(--ds-line);border-bottom:0;border-radius:var(--ds-r-drawer) var(--ds-r-drawer) 0 0;box-shadow:0 -14px 36px rgba(0,0,0,.65);padding:30px 20px calc(24px + env(safe-area-inset-bottom,0px));color:#F2EDE3;font-family:inherit;box-sizing:border-box}#pk-sheet .sh::-webkit-scrollbar{display:none}@media(min-width:700px){#pk-sheet{align-items:center}#pk-sheet .sh{border-radius:var(--ds-r-drawer);border-bottom:1px solid var(--ds-line);box-shadow:0 24px 60px rgba(0,0,0,.65)}#pk-sheet .sh:not(.yr)::before{display:none}}#pk-sheet .sh:not(.yr)::before{content:"";position:absolute;top:10px;left:50%;width:56px;height:5px;margin-left:-28px;border-radius:3px;background:var(--ds-line-strong)}' +
    '#pk-sheet h2{margin:0 0 8px;padding-right:40px;font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:24px;text-transform:uppercase}#pk-sheet p{margin:0 0 12px;color:var(--ds-text-2);line-height:1.45}#pk-sheet .x{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:50%;border:0;background:transparent;color:var(--ds-text-2);font-size:22px;line-height:1;cursor:pointer}' +
    '#pk-sheet input{width:100%;min-height:50px;padding:0 12px;border-radius:var(--ds-r-chip);border:2px solid var(--ds-line);background:var(--ds-bg-deep);color:#F2EDE3;font:inherit;font-size:16px;box-sizing:border-box}#pk-sheet .er{color:#F0A487;font-size:14px;margin:6px 0 0}#pk-sheet .bn{margin:0 0 12px;padding:10px 12px;border-radius:var(--ds-r-box);background:var(--ds-bg-raised);border:1px solid var(--ds-line-strong);font-size:14px}' +
    '#pk-sheet .pri{' +
    B +
    PRI +
    '}#pk-sheet .pri[disabled]{background:var(--ds-bg-raised);color:#8E897E;border-color:var(--ds-line-soft);cursor:default}#pk-sheet .pri.sec{' +
    SEC +
    '}#pk-sheet .lk{margin-top:10px;padding:0;border:0;background:transparent;color:var(--ds-gold);font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;min-height:44px}' +
    '#pk-sheet .yg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}#pk-sheet .yg button,#pk-sheet .pk button{min-height:44px;border-radius:var(--ds-r-chip);border:2px solid #6A6163;background:transparent;color:#F2EDE3;font:inherit;font-size:15px;font-weight:800;cursor:default}#pk-sheet .yg button[aria-pressed=true],#pk-sheet .pk button[aria-pressed=true]{background:var(--ds-gold);border-color:var(--ds-gold);color:#2B2628}' +
    '#pk-sheet .pk{display:grid;gap:6px}#pk-sheet .pk button{display:flex;align-items:center;gap:10px;padding:0 12px;text-align:left;font-size:15px;font-weight:700}#pk-sheet .pk button i{font-style:normal;width:22px;flex:none;text-align:center}#pk-sheet .pk button span{flex:1}#pk-sheet .pk button small{font-size:12px;font-weight:700;opacity:.75}#pk-sheet .pk button[aria-disabled=true]{opacity:.45}' +
    '#root#root#root#root#root#root#root#root .pk-mine button.pk-cta,#root#root#root#root#root#root#root#root #pk-past button.pk-cta,#root#root#root#root#root#root#root#root #pk-acct button.pk-cta{min-height:50px!important;height:auto!important}@media(min-width:1200px){#root#root#root#root#root#root#root#root .pk-mine button.pk-cta,#root#root#root#root#root#root#root#root #pk-past button.pk-cta,#root#root#root#root#root#root#root#root #pk-acct button.pk-cta{min-height:56px!important}}' +
    '@media(min-width:601px) and (max-width:1199px){.pk-mine #pk-acct,.pk-mine>.pk-wp,.pk-mine>#pk-stars2,.pk-mine #pk-past,.pk-mine>h1,.pk-mine>p{max-width:660px;margin-left:auto!important;margin-right:auto!important}#pk-acct .ac-plan{display:grid;grid-template-columns:1fr 1fr;gap:0 20px;align-items:start}#pk-acct .ac-plan .ac-sch{margin-top:10px}}' +
    '@media(min-width:1200px){.pk-mine{position:relative;display:grid;grid-template-columns:7fr 5fr;column-gap:32px;align-items:start;max-width:1200px;box-sizing:border-box}.pk-mine>*{grid-column:2}.pk-mine>h1,.pk-mine>p{grid-column:1/-1}.pk-mine>#pk-acct{grid-column:1;grid-row:3/span 30}.pk-mine #pk-acct .ac-card{max-width:none}.pk-mine #pk-acct .ac-line{position:absolute;top:0;right:0;margin:0;min-height:72px;align-items:flex-end}' +
    '.pk-mine:not(:has(#pk-acct .ac-card))>.pk-wp{grid-column:1}.pk-mine:not(:has(#pk-acct .ac-card))>#pk-past{grid-column:2;grid-row:3/span 30}.pk-wp,#pk-past .pp{max-width:none}}';
  css.textContent +=
    'html body #root#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root #pk-past .pw button,html body #root#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root #pk-past .pw button[aria-pressed]{background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;aspect-ratio:auto!important;padding:2px 0 0!important}html body #root#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root #pk-past .pw button{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;height:auto!important;min-height:0!important}html body #root#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root #pk-past .pw button img{position:static!important;inset:auto!important;padding:0!important;box-sizing:border-box!important;width:60px!important;height:60px!important;max-width:60px!important;object-fit:contain!important;transform:none!important;margin:0 auto!important}html body #root#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root #pk-past .pw button s{position:static!important;inset:auto!important;display:block!important;opacity:1!important;visibility:visible!important;margin:4px 0 6px!important;padding:0!important;font:800 14px \"Bricolage Grotesque\",sans-serif!important;color:var(--ds-text-3)!important;background:none!important;text-decoration:none!important;transform:none!important}html body #root#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root #pk-past .pw button[aria-pressed=\"true\"] s{color:#F2CF62!important}' +
    '#pk-stars2 .ac-link{display:inline-flex!important;align-items:center;min-height:44px!important;width:auto!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;color:var(--ds-text)!important;font:inherit!important;font-weight:800!important;font-size:15px!important;letter-spacing:0!important;text-transform:none!important;cursor:pointer}.pk-mine .pk-wq{display:none!important}#pk-past .pw button{border:0!important;box-shadow:none!important}' +
    '#pk-stars2 .ms{margin:0 0 22px;max-width:660px}#pk-stars2.ms-top .ms{padding:16px;border:1px solid rgba(242,207,98,.45);border-radius:var(--ds-r-box);background:rgba(242,207,98,.06)}#pk-stars2 .ms-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px}#pk-stars2 .ms-h .ac-link{min-height:44px}' +
    '#pk-stars2 .ms-x{margin:6px 0 0;font-size:15px;line-height:1.45;color:var(--ds-text-2)}#pk-stars2 .ms-x b{color:#F2EDE3}#pk-stars2 .ms-g{margin:16px 0 8px;font-size:14px;font-weight:800;color:var(--ds-text-2)}#pk-stars2 .ms-n{margin:12px 0 0;font-size:14px;color:var(--ds-text-3)}' +
    '#pk-stars2 .ms-r{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;margin:0 -2px;padding:0 2px}#pk-stars2 .ms-r::-webkit-scrollbar{display:none}' +
    '#pk-stars2 .ms-c{position:relative;flex:0 0 150px;height:200px;border-radius:var(--ds-r-media);overflow:hidden;background:#111;border:0;padding:0;color:#F2EDE3;text-align:left;font:inherit}#pk-stars2 .ms-c>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#pk-stars2 .ms-c:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.5),transparent 32%,transparent 45%,rgba(0,0,0,.85));pointer-events:none}' +
    '#pk-stars2 .ms-w{position:absolute;left:8px;top:9px;z-index:2;display:flex;align-items:center;gap:5px;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}#pk-stars2 .ms-w img{width:18px;height:18px}' +
    '#pk-stars2 .ms-s{position:absolute;right:0;top:0;z-index:3;width:44px;height:44px;display:grid;place-items:center;border:0;background:transparent;cursor:pointer}#pk-stars2 .ms-s path{fill:#F2CF62;stroke:#F2CF62}' +
    '#pk-stars2 .ms-set,#pk-stars2 .ms-gd{background:#2B2628}#pk-stars2 .ms-d{display:block;margin-top:3px;font:700 12px/1.2 inherit;letter-spacing:.02em;color:var(--ds-text-2)}#pk-stars2 .ms-gb{position:absolute;inset:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;padding:0;cursor:pointer}#pk-stars2 .ms-t{position:absolute;left:9px;right:9px;bottom:9px;z-index:2;font:400 17px/1.05 "Pickathon 2014","Bricolage Grotesque",sans-serif;letter-spacing:.03em;text-transform:uppercase}' +
    '#pk-acct .ac-none{font-size:15px}#pk-acct .ac-fold{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 18px;padding:12px 16px;border:1px solid var(--ds-line);border-radius:var(--ds-r-box);max-width:660px;font-size:15px}#pk-acct .ac-fold .ac-k{display:block}#pk-acct .ac-fold .ac-link{min-height:44px}' +
    '#pk-past .pw button{aspect-ratio:auto!important;flex-direction:column;background:transparent!important;padding:4px 0 0!important;overflow:visible!important}#pk-past .pw button img{position:static!important;width:64px!important;height:64px!important;max-width:64px;object-fit:contain!important;border-radius:50%;filter:grayscale(.85);opacity:.42;margin:0 auto}#pk-past .pw button[aria-pressed="true"] img{filter:none;opacity:1}' +
    '#pk-past .pw button s{position:static!important;display:block;text-decoration:none;margin:5px 0 0;font:800 14px "Bricolage Grotesque",sans-serif;color:var(--ds-text-3);background:none!important}#pk-past .pw button[aria-pressed="true"] s{color:#F2CF62}#pk-past .pw{grid-template-columns:repeat(5,minmax(0,1fr))!important}' +
    '@media(min-width:1200px){.pk-mine>#pk-stars2{grid-column:1;grid-row:3/span 30}.pk-mine>#pk-past{grid-column:2!important;grid-row:auto!important}.pk-mine>#pk-acct{grid-column:2!important;grid-row:auto!important}#pk-stars2 .ms{max-width:none}#pk-stars2 .ms-c{flex-basis:200px;height:260px}#pk-stars2 .ms-t{font-size:21px}}';
  css.textContent +=
    '#pk-acct .ac-hero{position:relative;overflow:hidden;border-radius:6px;padding:20px 18px 18px;margin-bottom:0}#pk-acct .ac-bat{position:absolute;right:-18px;top:-10px;width:150px;height:auto;opacity:.16;pointer-events:none}' +
    '#pk-acct p.ac-big{position:relative;margin:8px 0 6px!important;font:400 64px/.92 "Pickathon 2014","Bricolage Grotesque",sans-serif!important;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}#pk-acct .ac-hx{position:relative;margin:0;font-size:17px;line-height:1.4;color:#E4DED2}#pk-acct .ac-hx b{color:#F2EDE3}' +
    '#root#root#root#root#root#root#root#root #pk-acct .ac-hero .pk-cta{display:flex!important;align-items:center;justify-content:center;width:100%!important;margin:16px 0 0!important;box-sizing:border-box;border-radius:6px!important;border:2px solid #F2EDE3!important;background:#F2EDE3!important;color:#1A1618!important;font-size:14px!important;font-weight:800!important;letter-spacing:.06em!important;text-transform:uppercase;cursor:default}#pk-acct .ac-hero a.pk-cta{cursor:pointer;text-decoration:none}' +
    '#pk-acct .ac-q,.pk-mine>.pk-wq{display:flex;justify-content:space-between;align-items:center;gap:14px;margin:0;padding:6px 2px;min-height:50px;border:0;border-bottom:1px solid #4F4749;border-radius:0;background:transparent;font-size:14px;line-height:1.4;color:var(--ds-text-2);max-width:660px;box-sizing:border-box}' +
    '#pk-acct .ac-q b.g{color:var(--ds-gold)}#pk-acct .ac-q b.r{color:#F0A487}#pk-acct .ac-link,.pk-wl{flex:none;padding:0;border:0;background:transparent;color:var(--ds-text);font:inherit;font-size:14px;font-weight:700;white-space:nowrap;min-height:44px;cursor:default}.pk-wl{cursor:pointer}.pk-wq .pk-mx{margin:0}.pk-wq .pk-mx b{color:#F2EDE3}' +
    '#pk-acct .ac-d{margin:12px 0 0}#pk-acct .ac-line{margin:10px 0 0}' +
    '#pk-past .pp{background:transparent;border:0;padding:0;margin-top:22px}#pk-past .pw-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 0 4px}#pk-past h2.pw-t{margin:0;font:400 31px/.95 "Pickathon 2014","Bricolage Grotesque",sans-serif;letter-spacing:.02em;white-space:nowrap}' +
    '#pk-past .pw{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0 0}@media(min-width:601px){#pk-past .pw{grid-template-columns:repeat(6,minmax(0,1fr))}}@media(min-width:1200px){#pk-past .pw{grid-template-columns:repeat(5,minmax(0,1fr))}}' +
    '#pk-past .pw button{border:0!important;position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:3/4;min-width:0;padding:0;border:0;border-radius:4px;overflow:hidden;background:#3A3436;color:#2B2628;font:400 26px "Pickathon 2014","Bricolage Grotesque",sans-serif;cursor:default}' +
    '#pk-past .pw img{display:block;width:100%;height:100%;object-fit:contain;padding:5px 5px 23px;box-sizing:border-box}#pk-past .pw .f img{object-fit:cover;padding:0}' +
    '#pk-past .pw .yy{color:#2B2628!important;padding-bottom:18px}#pk-past .pw s{position:absolute;left:0;right:0;bottom:0;padding:3px 0;font:800 11px/1.3 "Bricolage Grotesque",sans-serif;letter-spacing:.08em;text-decoration:none;text-align:center;background:#221E20;color:#F2EDE3}' +
    '#pk-past .pw button[aria-pressed=false] img{filter:grayscale(1) brightness(.85);opacity:.7}#pk-past .pw button[aria-pressed=false]{background:#4A4446!important}#pk-past .pw button.ty[aria-pressed=false]{background:#A39E93!important}' +
    '#pk-past .pw button[aria-pressed=true]{box-shadow:0 0 0 2px var(--ds-gold),0 0 14px rgba(214,181,74,.35)}#pk-past .pw button[aria-pressed=true] s{background:var(--ds-gold);color:#1A1618!important}#pk-past .pw button[aria-pressed=false] s{color:#F2EDE3!important}' +
    '#pk-sheet .sh.yr{background:var(--p);color:var(--k);border-color:var(--k);padding-top:30px}#pk-sheet .sh.yr .st{position:absolute;left:0;right:0;top:0;height:10px;display:flex}#pk-sheet .sh.yr .st i{flex:1}' +
    '#pk-sheet .sh.yr h2{margin:0;padding:0;font:400 36px/.95 "Pickathon 2014","Bricolage Grotesque",sans-serif;letter-spacing:.02em;color:var(--k)}#pk-sheet .sh.yr p{color:var(--k)}#pk-sheet .sh.yr .x{border-color:var(--k);color:var(--k)}' +
    '#pk-sheet .yr .yh{display:flex;gap:14px;align-items:center;padding-right:36px}#pk-sheet .yr .yh img{width:104px;height:132px;object-fit:contain;flex:none}#pk-sheet .yr .yk{margin:0 0 4px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--b)}#pk-sheet .yr .yd{margin:6px 0 0;font-size:14px}' +
    '#pk-sheet .yr ol{list-style:none;margin:12px 0 16px;padding:0}#pk-sheet .yr li{display:flex;gap:12px;align-items:baseline;padding:8px 0;border-bottom:1px solid var(--r);font-size:20px;font-weight:700}#pk-sheet .yr li b{flex:none;width:20px;font:400 22px "Pickathon 2014","Bricolage Grotesque",sans-serif;color:var(--b)}' +
    '#pk-sheet .yr .two{display:flex;gap:10px}#pk-sheet .yr .two button{flex:1;margin-top:0;padding:0 8px}#pk-sheet .sh.yr .pri{border:2px solid var(--b);background:var(--b);color:var(--p)}#pk-sheet .sh.yr .pri.sec{background:transparent;color:var(--b)}' +
    '#pk-sheet .yr .ylk{display:flex;justify-content:space-between;gap:12px;margin-top:6px}#pk-sheet .sh.yr .lk{color:var(--b);text-decoration:none}';
  /* design_studio-144 and design_home-48 (Zale Dec 6, buttons.md): ACTIONS are round pills in sentence case, weight 700; choices stay square.
     Errors use the sitewide error box (#352F31 fill, 1.5px error border and icon, cream words). Nothing under 14px. Last in the file so it wins. */
  css.textContent +=
    '#pk-acct .ac-sm,#pk-acct .tx-a .ac-sm,.pk-mine .ac-sm,#pk-past .pp-ch button.pp-e,#pk-acct .ac-pri,.pk-mb,#pk-past .pp-b,#pk-sheet .pri,#pk-sheet .sh.yr .pri,#pk-stars2 .ms-inb{border-radius:999px;min-height:48px;text-transform:none;letter-spacing:0;font-weight:700;font-size:16px}' +
    '#pk-acct .tx .tx-a .ac-sm{padding:0 14px;font-size:16px;letter-spacing:0}#pk-acct .ac-line .ac-sm{min-height:44px;padding:0 18px}' +
        /* 0270-pk-btn-nov14.css forces square uppercase .pk-cta with a 13x #root chain plus an id inside :not(); this outranks it only inside My Pickathon until design_studio retires 0270 */
    '#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root .pk-mine .pk-cta,#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root #pk-acct .pk-cta,#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root #pk-past .pk-cta,#root#root#root#root#root#root#root#root#root#root#root#root#root#root#root #pk-stars2 .pk-cta{border-radius:999px!important;text-transform:none!important;letter-spacing:0!important;font-weight:700!important;font-size:16px!important}' +
    '#pk-sheet .er{position:relative;margin:10px 0 0;padding:12px 14px 12px 44px;border:1.5px solid var(--ds-error,#E58A6E);border-radius:var(--ds-r-box);background:var(--ds-bg-raised,#352F31);color:var(--ds-text,#F2EDE3);font-size:16px;line-height:1.4}' +
    '#pk-sheet .er::before{content:"!";position:absolute;left:14px;top:12px;width:20px;height:20px;display:grid;place-items:center;box-sizing:border-box;border-radius:50%;border:1.5px solid var(--ds-error,#E58A6E);color:var(--ds-error,#E58A6E);font-size:14px;font-weight:800;line-height:1}' +
    '#pk-acct .ac-card.late{position:relative;padding-left:44px;border:1.5px solid var(--ds-error,#E58A6E);background:var(--ds-bg-raised,#352F31)}#pk-acct .ac-card.late .ac-note{color:var(--ds-text,#F2EDE3);font-size:16px}' +
    '#pk-acct .ac-card.late::before{content:"!";position:absolute;left:14px;top:18px;width:20px;height:20px;display:grid;place-items:center;box-sizing:border-box;border-radius:50%;border:1.5px solid var(--ds-error,#E58A6E);color:var(--ds-error,#E58A6E);font-size:14px;font-weight:800;line-height:1}' +
    '#pk-sheet .pk button small,#pk-acct .ac-k,.pk-mk,#pk-acct .ac-tag{font-size:14px}#pk-acct .tx-rt b{line-height:1.08}' +
    /* Dec 12 (Zale: 'looks different'): match Home. Titles and ticket names in the display face like Home's card titles; the sitewide body-font rule (shell.html) only spares h1/h2 and is !important, so these need !important; an id outranks its classes */
    '#pk-acct .tx-rt b,#pk-sheet .gx-r b{font-family:var(--ds-font-display)!important;font-weight:400!important}' +
    '#pk-sheet .sh>h2{font-family:var(--ds-font-display);font-weight:400;font-size:28px;line-height:1;letter-spacing:.02em;text-transform:uppercase}#pk-acct .ac-tag.g{border-color:var(--ds-gold)!important;color:var(--ds-gold)!important}#pk-acct .ac-tag.y{border-color:var(--ds-cream-edge)!important;color:var(--ds-text)!important}' +
    '#pk-sheet .gx-l{display:grid;gap:8px;margin:14px 0 0;padding:0;border:0;min-width:0}#pk-sheet .gx-l legend{padding:0;margin:0 0 6px;font-size:16px;font-weight:700;color:var(--ds-text)}' +
    '#pk-sheet label.gx-r{display:flex;align-items:center;gap:12px;margin:0;min-height:56px;padding:8px 14px;border:2px solid var(--ds-line-strong);border-radius:var(--ds-r-box,6px);font-weight:400;cursor:pointer;box-sizing:border-box}#pk-sheet .gx-r input{flex:none;width:22px;height:22px;min-height:22px;margin:0;padding:0;accent-color:var(--ds-bg)}' +
    '#pk-sheet .gx-r span{display:flex;flex-direction:column;gap:3px;min-width:0}#pk-sheet .gx-r b{font-size:20px;line-height:1.05;letter-spacing:.02em;text-transform:uppercase}#pk-sheet .gx-r small{font-size:14px;color:var(--ds-text-2)}' +
    '#pk-sheet label.gx-r:has(input:checked){background:var(--ds-gold);border-color:var(--ds-gold);color:var(--ds-text-on-gold)}#pk-sheet .gx-r:has(input:checked) small{color:var(--ds-text-on-gold)}#pk-sheet label.gx-r.no{border-style:dashed;cursor:default}#pk-sheet .gx-r.no b,#pk-sheet .gx-r.no small{color:var(--ds-text-3)}' +
    '/* the shared date strip (design_studio-257): the sitewide selected-fill rule (3 #root, !important) would paint it gold; keep the strip own look */ #root#root#root#root .pk-mine .ds-day,#root#root#root#root .pk-mine .ds-day[aria-pressed]{background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:rgba(242,237,227,.5)!important;min-height:58px}#root#root#root#root .pk-mine .ds-day[aria-pressed="true"]{color:var(--ds-text)!important}#root#root#root#root .pk-mine .ds-day[aria-pressed="true"] .ds-day-wk{color:var(--ds-gold)!important}' +
    '/* one text-link style (design_studio-262, Zale Dec 15): links that go somewhere are cream with an arrow; gold only for the one action, as a button */ #root#root#root#root #pk-acct .ac-q .ac-go{flex:none;min-height:48px;padding:0 20px;border:0!important;border-radius:999px;background:var(--ds-gold)!important;color:var(--ds-text-on-gold)!important;font:inherit;font-size:16px!important;font-weight:800;letter-spacing:0;text-transform:none;cursor:pointer}' +
    '#pk-acct .wk{margin:28px 0 8px;max-width:660px}#pk-acct .wk-l{margin:4px 0 14px;color:var(--ds-text-2)}#pk-acct .wk-b{display:flex;gap:16px;align-items:flex-start;padding:16px 0;border-top:1px solid var(--ds-line)}#pk-acct .wk-i{flex:none;width:96px;height:96px;object-fit:cover;border-radius:var(--ds-r-media);background:var(--ds-bg-deep)}#pk-acct .wk-t{min-width:0}#pk-acct .wk-t h3{margin:0 0 6px;font-size:var(--ds-fs-card);line-height:1.15;font-weight:800}#pk-acct .wk-t ul{margin:0;padding:0;list-style:none}#pk-acct .wk-t li{margin:0 0 6px;color:var(--ds-text-2);line-height:1.45}@media(min-width:1200px){#pk-acct .wk-i{width:120px;height:120px}}' +
    '#pk-acct .tx-end{display:block}#pk-acct .tx-end .tx-gt{padding:0}#pk-acct .tx-gin .pk-mk{font-size:14px!important}@media(min-width:601px){#pk-acct .tx-gin .pk-mk{font-size:15px!important}}@media(min-width:1200px){#pk-acct .tx-gin .pk-mk{font-size:16px!important}}';
  document.head.appendChild(css);
  (function () {
    if (document.getElementById('mp6-css')) return;
    var st = document.createElement('style');
    st.id = 'mp6-css'; /* Dec 6: tickets first; give, gift and the five (Zale) */
    st.textContent =
      '#pk-acct .tx{margin:0 0 30px}#pk-acct .tx .pw-h,#pk-stars2 .pw-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 0 6px}#pk-acct .tx h2.pw-t,#pk-stars2 h2.pw-t,#pk-acct .tx-gin h2.pw-t{margin:0;font:400 31px/.95 "Pickathon 2014","Bricolage Grotesque",sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}' +
      '#pk-acct .tx-in{margin:0 0 14px;font-size:17px;line-height:1.4;color:#E4DED2}#pk-acct .tx-in b{color:#F2EDE3}#pk-acct .tx .ac-q,#pk-acct .tx .ac-link{font-size:16px}html body #root #pk-acct .tx .ac-q{max-width:none!important}' +
      '#pk-acct .tx-g{display:grid;gap:10px;margin:0 0 10px}@media(min-width:601px){#pk-acct .tx-g{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:1200px){#pk-acct .tx-g{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
      '#pk-acct .tx-c{padding:16px;border-radius:var(--ds-r-box);background:var(--ds-bg-raised);border:2px solid var(--ds-line);min-width:0}#pk-acct .tx-c.out{border-color:var(--ds-gold)}#pk-acct .tx-c.gone{background:transparent;border-style:dashed}#pk-acct .tx-c.gone .tx-h b,#pk-acct .tx-c.gone .tx-n{color:#A39E93}' +
      '#pk-acct .tx-h{display:flex;justify-content:space-between;align-items:center;gap:10px}#pk-acct .tx-h b{font:400 24px/1 "Pickathon 2014","Bricolage Grotesque",sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}' +
      '#pk-acct .ac-tag{font-size:14px;letter-spacing:1px;padding:4px 8px}#pk-acct .ac-tag.y{border-color:var(--ds-gold);color:#F2CF62}#pk-acct .tx-n{margin:6px 0 0;font-size:16px;color:var(--ds-text-2)}' +
      /* ticket status is a dot and a word, not a box (Zale, mock of Dec 21): gold = ready, cream = waiting */
      '#root#root#root #pk-acct .tx-c .ac-tag{display:inline-flex;align-items:center;gap:7px;padding:0;border:0!important;letter-spacing:0;text-transform:none;font-size:15px;font-weight:800}#pk-acct .tx-c .ac-tag:before{content:"";flex:none;width:8px;height:8px;border-radius:50%;background:currentColor}#pk-acct .tx-c.out{border-color:var(--ds-line)}' +
      '#pk-acct .tx-st{list-style:none;display:flex;gap:6px;margin:14px 0 0;padding:0}#pk-acct .tx-st li{flex:1;padding-top:8px;border-top:4px solid var(--ds-line);font-size:14px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#8E897E}#pk-acct .tx-st li.on{border-top-color:var(--ds-gold);color:#F2CF62}' +
      '#pk-acct .tx-w{margin:10px 0 0;font-size:16px;line-height:1.45;color:var(--ds-text-2)}#pk-acct .tx-a{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}#pk-acct .tx-a{flex-wrap:wrap}#pk-acct .tx-a .ac-sm{flex:1 1 90px;min-width:0;padding:0 8px;white-space:nowrap;font-size:14px;letter-spacing:1px}#pk-acct .tx-a .ac-sm.g{border-color:var(--ds-gold);color:#F2CF62}' +
      '#pk-acct .tx-l{display:inline-flex;align-items:center;min-height:44px;margin:6px 0 0;padding:0;border:0;background:transparent;color:#F2CF62;font:inherit;font-size:16px;font-weight:700;cursor:pointer}' +
      '#pk-acct .tx-gin{display:flex;gap:16px;align-items:flex-start;margin:0 0 26px;padding:16px;border-radius:var(--ds-r-box);border:1px solid rgba(242,207,98,.5);background:rgba(242,207,98,.06)}#pk-acct .tx-gin img{flex:0 0 38%;max-width:280px;aspect-ratio:9/16;border-radius:var(--ds-r-media);background:#2B2628;object-fit:cover;display:block}#pk-acct .tx-gt{flex:1;min-width:0}' +
      '#pk-acct .tx-gin h2.pw-t{font-size:26px;margin:4px 0 0}#pk-acct .tx-q{margin:10px 0 0;font-size:17px;line-height:1.4;color:#E4DED2}#pk-acct .tx-s,#pk-acct .tx-ok,#pk-acct .tx-p{margin:10px 0 0;font-size:16px;line-height:1.45;color:var(--ds-text-2)}#pk-acct .tx-p{color:#A39E93}#pk-acct .tx-p a{color:#F2CF62}#pk-acct .tx-pl{margin:4px 0 14px;padding:16px;border-radius:var(--ds-r-box);background:var(--ds-bg-raised);border:2px solid var(--ds-line);max-width:560px}#pk-acct .tx-pl.late{border-color:#D9684B}#pk-acct .tx-plh{display:flex;justify-content:space-between;align-items:center;gap:10px}#pk-acct .tx-plh b{font:400 22px/1 "Pickathon 2014","Bricolage Grotesque",sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3}#pk-acct .tx-plp{margin:12px 0 0;font-size:16px;color:var(--ds-text-2)}#pk-acct .tx-plp b{color:#F2EDE3}#pk-acct .tx-w b{color:#F2EDE3}#pk-acct .tx-sc{list-style:none;margin:4px 0 0;padding:0;font-size:16px}#pk-acct .tx-sc li{display:grid;grid-template-columns:1fr auto 90px;gap:10px;padding:8px 0;border-top:1px solid var(--ds-line-soft)}#pk-acct .tx-sc li span:last-child{text-align:right;font-weight:700}#pk-acct .tx-sc .g{color:var(--ds-gold)}#pk-acct .tx-sc .r{color:#F0A487}#pk-acct .tx-pl a.ac-sm{display:inline-flex;align-items:center;justify-content:center;text-decoration:none;flex:0 1 auto;padding:0 16px}#pk-acct .tx-from{color:var(--ds-text-2)}#pk-acct .tx .pw-h{margin-top:22px}#pk-acct .tx .pk-mk,#pk-stars2 .pk-mk{font-size:14px}#pk-acct .tx-sum{margin:-6px 0 12px;font-size:16px;color:var(--ds-text-2)}#pk-acct .tx-h2{margin:8px 0 0;font-size:16px;line-height:1.4;color:var(--ds-text-3)}#pk-acct .tx-c{padding:0}#pk-acct .tx-r{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:12px 16px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}#pk-acct .tx-r[disabled]{cursor:default}#pk-acct .tx-rt{flex:1;min-width:0}#pk-acct .tx-rt b{display:block;font:400 22px/1 "Pickathon 2014","Bricolage Grotesque",sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#F2EDE3;overflow-wrap:anywhere}#pk-acct .tx-rt .tx-n{display:block;margin:4px 0 0}#pk-acct .tx-cv{flex:none;width:10px;height:10px;border-right:2px solid var(--ds-text-2);border-bottom:2px solid var(--ds-text-2);transform:rotate(45deg);margin:-4px 4px 0}#pk-acct .tx-c.open .tx-cv{transform:rotate(-135deg);margin-top:4px}#pk-acct .tx-b{padding:0 16px 16px}#pk-acct .tx-c.gone .tx-rt b,#pk-acct .tx-c.gone .tx-n{color:#A39E93}#pk-acct .nw{white-space:nowrap}#pk-acct .tx-more{margin:0 0 10px}#pk-acct .tx-ok b{color:var(--ds-gold)}#pk-acct .tx-gin .pk-cta{margin-top:12px}' +
      '@media(max-width:600px){#pk-acct .tx-gin{flex-direction:column}#pk-acct .tx-gin img{flex:none;width:62%;align-self:center}}' +
      '#pk-stars2 .mf{margin:0 0 30px}#pk-stars2 .mf-w{display:flex;gap:16px;align-items:flex-start;margin-top:8px}#pk-stars2 .mf-w{justify-content:center}#pk-stars2 .mf-i{flex:0 0 64%;max-width:340px;aspect-ratio:9/16;padding:0;border:0;border-radius:var(--ds-r-media);overflow:hidden;background:#2B2628;cursor:pointer}#pk-stars2 .mf-i img{display:block;width:100%;height:100%;object-fit:cover}' +
      '#pk-stars2 .mf-s{flex:1;min-width:0}#pk-stars2 .mf-t{margin:0 0 6px;font:400 22px/1 "Pickathon 2014","Bricolage Grotesque",sans-serif;letter-spacing:.02em;text-transform:uppercase;color:#F2CF62;overflow-wrap:anywhere}#pk-stars2 .mf-l{margin:0;padding:0;list-style:none}#pk-stars2 .mf-l li{display:flex;gap:10px;align-items:baseline;padding:8px 0;border-bottom:1px solid #3A3436;font-size:16px;font-weight:700;line-height:1.25;color:#F2EDE3}#pk-stars2 .mf-l li i{flex:none;width:16px;font:400 20px "Pickathon 2014","Bricolage Grotesque",sans-serif;font-style:normal;color:var(--ds-gold)}#pk-stars2 .mf-l li span{min-width:0;overflow-wrap:anywhere}' +
      '#pk-stars2 .mf-n{margin:10px 0 0;font-size:16px;color:var(--ds-text-2)}#pk-stars2 .mf-b{display:flex;gap:10px;margin-top:14px;max-width:560px}#pk-stars2 .mf-b .pk-cta{flex:1;margin:0}' +
      '#pk-stars2 .mx-h{margin:18px 0 10px;font:800 14px "Bricolage Grotesque",sans-serif;letter-spacing:1px;text-transform:uppercase;color:var(--ds-text-2)}#pk-stars2 .mx-h span{color:var(--ds-gold)}#pk-stars2 .ms-h+.mx-h{margin-top:8px}' +
      '@media(max-width:600px){#pk-stars2 .mf-w{flex-direction:column;align-items:center}#pk-stars2 .mf-s{text-align:center}#pk-stars2 .mf-b{max-width:none}}@media(min-width:601px){#pk-stars2 .mf-w{justify-content:flex-start;align-items:center}#pk-stars2 .mf-i{flex:0 0 300px}}@media(min-width:1200px){html body #root .pk-mine{display:block;max-width:1100px}html body #root .pk-mine>#pk-acct,html body #root .pk-mine>#pk-stars2,html body #root .pk-mine>#pk-past{max-width:none}#pk-stars2 .ms,#pk-stars2 .mf{max-width:none}#pk-stars2 .ms .mx-g{grid-template-columns:repeat(5,minmax(0,1fr))}#pk-stars2 .mf-i{flex-basis:260px}}' +
      '#pk-sheet label{display:block;margin:14px 0 6px;font-size:16px;font-weight:700;color:#F2EDE3}#pk-sheet textarea,#pk-sheet select{width:100%;min-height:50px;padding:12px;border-radius:var(--ds-r-chip);border:2px solid var(--ds-line);background:var(--ds-bg-deep);color:#F2EDE3;font:inherit;font-size:16px;box-sizing:border-box}#pk-sheet textarea{resize:vertical;line-height:1.4}' +
      '#pk-sheet label.ck{display:flex;gap:12px;align-items:flex-start;font-weight:400;line-height:1.4;cursor:pointer}#pk-sheet label.ck input{flex:none;width:24px;height:24px;min-height:24px;margin:0;padding:0;accent-color:var(--ds-gold)}#pk-sheet .sh-tk{margin:4px 0 0;font-size:16px}' +
      '#pk-sheet .gcard{display:block;width:56%;max-width:230px;aspect-ratio:9/16;margin:4px auto 14px;border-radius:var(--ds-r-media);background:var(--ds-bg-deep);object-fit:cover}#pk-sheet .opt{display:block;width:100%;text-align:left;margin:10px 0 0;padding:14px 16px;border-radius:var(--ds-r-box);border:2px solid var(--ds-line);background:transparent;color:#F2EDE3;font:inherit;cursor:pointer}#pk-sheet .opt b{display:block;font-size:17px}#pk-sheet .opt span{display:block;margin-top:4px;font-size:16px;line-height:1.4;color:var(--ds-text-2)}#pk-sheet .ok{margin:12px 0 0;color:var(--ds-gold);font-size:16px}#pk-sheet .bn{margin-right:44px}#pk-sheet a.lk{display:inline-flex;align-items:center}';
    document.head.appendChild(st);
  })();
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function usd(n) {
    return '$' + (n / 100).toFixed(2).replace(/\.00$/, '');
  }
  function A() {
    return window.__pkApp || null;
  }
  function ST() {
    var a = A();
    return (a && a.state) || {};
  }

  /* ---------- tickets ---------- */
  function days() {
    return Math.ceil((new Date(2027, 7, 5) - new Date()) / 864e5);
  }

  /* Stars on things to do (Zale, Nov 24 09:10): one activity at one neighborhood, saved on this device under pk-xstars-2027 until the account store lands. */
  /* stars on things to do: window.__pkXS lives in 0135-pk-shared.js (Dec 8 code split; Home stars them before this code loads) */
  function xsAll() {
    return window.__pkXS.all();
  }
  window.addEventListener('pkxs', function () {
    try {
      later();
    } catch (e) {}
  });
  window.addEventListener('hashchange', function () {
    try {
      GIN.st = '';
      later();
    } catch (e) {}
  });
  var STAR =
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g data-pki="follow" stroke-width="2" stroke-linecap="round" stroke-linejoin="miter"><path d="M12 3.7l2.5 5.4 5.9.7-4.4 4 1.2 5.9L12 16.8l-5.2 2.9L8 13.8l-4.4-4 5.9-.7z"/></g></svg>';
  (function () {
    if (document.getElementById('mx-css')) return;
    var st = document.createElement('style');
    st.id = 'mx-css'; /* Dec 3: Your stars as one photo pile (Zale) */
    st.textContent =
      '#pk-stars2 .mx-cta{margin:6px 0 16px}#pk-stars2 .mx-cta .mx-go{width:100%;max-width:420px}#pk-stars2 .mx-cta p{margin:8px 0 0;font-size:16px;color:var(--ds-text-2)}@media(min-width:768px){#pk-stars2 .mx-cta p{font-size:17px}#pk-stars2 .mx-t small{font-size:15px}}@media(min-width:1200px){#pk-stars2 .mx-cta p{font-size:18px}#pk-stars2 .mx-t small{font-size:16px}}#pk-stars2 .mx-t small i{font-style:normal;color:var(--ds-gold)}' +
      '#pk-stars2 .mx-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 18px}@media(min-width:601px){#pk-stars2 .mx-g{grid-template-columns:repeat(3,minmax(0,1fr))}}' +
      '#pk-stars2 .mx-c{position:relative;aspect-ratio:4/5;border-radius:var(--ds-r-media);overflow:hidden;background:#2B2628}#pk-stars2 .mx-c img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}#pk-stars2 .mx-c.fb img{object-fit:contain;padding:18% 18% 38%;box-sizing:border-box;opacity:.9}' +
      '#pk-stars2 .mx-c::after{content:"";position:absolute;left:0;right:0;bottom:0;height:62%;background:linear-gradient(to top,rgba(21,17,15,.94),rgba(21,17,15,.6) 45%,rgba(21,17,15,0));pointer-events:none}' +
      '#pk-stars2 .mx-t{position:absolute;left:10px;right:10px;bottom:10px;z-index:2;color:#F2EDE3}#pk-stars2 .mx-t b{display:block;font:400 21px/1.02 "Pickathon 2014","Bricolage Grotesque",sans-serif;letter-spacing:.03em;text-transform:uppercase;overflow-wrap:anywhere}#pk-stars2 .mx-t small{display:block;margin-top:5px;font:800 14px/1.25 "Bricolage Grotesque",sans-serif;letter-spacing:1px;text-transform:uppercase;color:#F2CF62}' +
      '#pk-stars2 .mx-s{position:absolute;right:4px;top:4px;z-index:3;width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:50%;background:rgba(21,17,15,.55);cursor:pointer;padding:0}#pk-stars2 .mx-s path{fill:#F2CF62;stroke:#F2CF62}' +
      '#pk-stars2 .mx-e{font-size:17px;line-height:1.45}#pk-stars2 .mx-l{display:flex;gap:22px;margin:4px 0 18px}';
    document.head.appendChild(st);
  })();
  /* ---------- Dec 6 (Zale): tickets first, then your five, then everything you starred (grouped, artists first), then your years ---------- */
  var XF = {},
    GIN = { st: '' },
    CC =
      {}; /* XF = sample transfers by ticket id {to, em, note, pk, gift, st: sent|opened|accepted, re}; a ticket moves only after the person accepts (Zale, Dec 6 picker) */
  function first(n) {
    return String(n || '')
      .trim()
      .split(' ')[0];
  }
  function andList(a) {
    return a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }
  function pack(o) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(o))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
  function unpack(s) {
    if (!s) return null;
    try {
      s = decodeURIComponent(s).replace(/-/g, '+').replace(/_/g, '/');
      while (s.length % 4) s += '=';
      return JSON.parse(decodeURIComponent(escape(atob(s))));
    } catch (e) {
      return null;
    }
  }
  var HQ0 =
    window.__pkHQ0 ||
    location.hash + '&' + location.search; /* the router drops ?query from #/mine, so keep what the link carried */
  window.addEventListener(
    'hashchange',
    function (e) {
      if (/[?&](gift|join)=/.test(e.newURL || '')) HQ0 = (e.newURL || '').split('#')[1] || '';
    },
    true
  );
  /* design_home-48 (Dec 12): #/mine/send opens Give for the buyer's first ready pass (the sheet's Which ticket list is the picker when there are several) */
  var SEND = /#\/mine\/send\b/.test(location.hash + ' ' + (window.__pkHQ0 || '')),
    SENDIN = false;
  window.addEventListener(
    'hashchange',
    function (e) {
      if (/#\/mine\/send\b/.test(e.newURL || '')) SEND = true;
    },
    true
  );
  function sendNow() {
    if (!SEND || sheet || !document.getElementById('pk-acct')) return;
    if (!ME) {
      if (!SENDIN) {
        SENDIN = true;
        openSheet('email');
      }
      return;
    }
    SEND = false;
    try {
      if (/#\/mine\/send\b/.test(location.hash)) history.replaceState(history.state, '', location.pathname + location.search + '#/mine');
    } catch (e) {}
    var ops = giftable();
    if (ops.length) openSheet('give', { mode: 'give', i: ops[0], sel: [ops[0]], chg: '', f: { pk: true } });
  }
  function hq(k) {
    var m = new RegExp('[?&]' + k + '=([^&#]+)').exec(location.hash + '&' + location.search + '&' + HQ0);
    return m ? m[1] : '';
  }
  function draft() {
    try {
      var o = window.__pkTk2 && window.__pkTk2.order && window.__pkTk2.order();
      return o && o.ready && o.items && o.items.length
        ? o.items
            .map(function (i) {
              return (i.qty > 1 ? i.qty + ' × ' : '') + i.name;
            })
            .join(', ')
        : '';
    } catch (e) {
      return '';
    }
  }
  function pile() {
    return window.__pkStar && window.__pkStar.all ? window.__pkStar.all() : [];
  }
  function myFive() {
    return window.__pkFive && window.__pkFive.chosen ? window.__pkFive.chosen() : pile().slice(0, 5);
  }
  function slim(z) {
    return { n: z.n, s: z.sub || '', i: (z.im && z.im[0]) || z.fb || '', d: z.kind, id: z.id, y: z.y || '' };
  }
  function fat(q) {
    return { n: q.n, sub: q.s, im: q.i ? [q.i] : [], kind: q.d, id: q.id, y: q.y, k: q.d + '|' + q.id };
  }
  function owner() {
    return ME && ME.order && ME.order.tickets[0] ? first(ME.order.tickets[0].holder) : '';
  }
  /* Zale Dec 12 (transfer_corner_cases_dec12_draft1.md): give any combination of your tickets in one send; kid and teen passes go with an
     adult pass in the same send, and an order that keeps kid or teen passes keeps an adult pass; some ticket types can't be given (FMS type setting). */
  function kindOf(t) {
    var n = String(t.type || '');
    if (t.kind === 'kid' || /^(kid|child)\b/i.test(n)) return 'kid';
    if (t.kind === 'teen' || /^teen\b|, teen$/i.test(n)) return 'teen';
    if (t.kind === 'add' || /parking|camping/i.test(n)) return 'add';
    return 'adult';
  }
  function minor(t) {
    var k = kindOf(t);
    return k === 'kid' || k === 'teen';
  }
  function live(t) {
    var x = XF[t.id];
    return t.status !== 'cancelled' && t.status !== 'transferred' && !(x && x.st === 'accepted');
  }
  function gk(t) {
    var x = XF[t.id];
    return x ? x.g || t.id : '';
  }
  function grp(i) {
    var TK = ME.order.tickets,
      k = gk(TK[i]),
      o = [];
    TK.forEach(function (t, j) {
      if (k && gk(t) === k) o.push(j);
    });
    return o.length ? o : [i];
  }
  function why(t) {
    /* why a ticket can't be picked right now ('' = it can) */
    if (t.xfer === false) return 'Can’t be given';
    if (t.status !== 'ready') return 'Once it’s paid in full';
    if (XF[t.id] && gk(t) !== S.chg) return 'Already sent';
    return '';
  }
  function giftable() {
    var o = [];
    if (ME && ME.order)
      ME.order.tickets.forEach(function (t, i) {
        if (live(t) && t.status === 'ready' && t.xfer !== false && !XF[t.id]) o.push(i);
      });
    return o;
  }
  function ruleErr(sel) {
    var TK = ME.order.tickets,
      pk = sel.map(function (i) {
        return TK[i];
      });
    if (!pk.length) return 'Pick at least one ticket.';
    var adult = function (t) {
      return kindOf(t) === 'adult';
    };
    if (pk.some(minor) && !pk.some(adult)) return 'Kid and teen passes go with an adult pass. Add an adult pass to this send.';
    var stay = TK.filter(function (t, i) {
      return live(t) && sel.indexOf(i) < 0 && !(XF[t.id] && gk(t) !== S.chg);
    });
    if (stay.some(minor) && !stay.some(adult)) return 'Your order keeps kid or teen passes, so one adult pass stays with you.';
    return '';
  }
  function tSum(sel) {
    /* "4-Day Pass (2), Kid pass and Weekend parking" */
    var TK = ME.order.tickets,
      c = {},
      ord = [];
    sel.forEach(function (i) {
      var n = tName(TK[i]);
      if (!c[n]) ord.push(n);
      c[n] = (c[n] || 0) + 1;
    });
    return andList(
      ord.map(function (n) {
        return c[n] > 1 ? n + ' (' + c[n] + ')' : n;
      })
    );
  }
  function closeDay() {
    /* an offer closes after 30 days or the night before gates open, whichever comes first */
    var d = new Date(Date.now() + 30 * 864e5),
      g = new Date(2027, 7, 4);
    if (g < d) d = g;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  function giftObj(withEm) {
    var f = S.f || {},
      g = {
        f: owner(),
        to: first(f.to),
        p: tSum(S.sel && S.sel.length ? S.sel : [S.i]),
        note: S.mode === 'gift' ? f.note || '' : '',
        k: S.mode === 'gift' && f.pk ? myFive().map(slim) : [],
      };
    if (withEm) g.em = f.em;
    return g;
  }

  function cardHtml(z) {
    var src = (z.im && z.im[0]) || z.fb,
      alt = (z.im || []).slice(1).concat(z.fb).join('|');
    return (
      '<div class="mx-c' +
      (z.im && z.im.length ? '' : ' fb') +
      '"><img src="' +
      esc(src) +
      '" alt="" loading="lazy" decoding="async" data-alt="' +
      esc(alt) +
      '" onerror="var q=(this.dataset.alt||\'\').split(\'|\').filter(Boolean);if(q.length){this.dataset.alt=q.slice(1).join(\'|\');this.src=q[0];if(!q.slice(1).length)this.parentNode.classList.add(\'fb\')}"><button type="button" class="mx-s" data-ms="un" data-k="' +
      esc(z.k) +
      '" aria-pressed="true" aria-label="Unstar ' +
      esc(z.n) +
      '">' +
      STAR +
      '</button><span class="mx-t"><b>' +
      esc(z.n) +
      '</b><small>' +
      ((z.kind === 'past' || z.kind === 'act') && z.y
        ? '<i>' +
          esc(z.y) +
          '</i>' +
          (z.sub.indexOf(' · ') > 0 ? ' · ' + esc(z.sub.split(' · ').slice(1).join(' · ')) : '')
        : esc(z.sub || '')) +
      '</small></span></div>'
    );
  }
  var GRP = [
    ['Artists', { act: 1, past: 1 }],
    ['Neighborhoods', { place: 1 }],
    ['Guides', { guide: 1 }],
    ['Sessions', { set: 1 }],
    ['Things to do', { todo: 1 }],
  ];
  function fiveHtml() {
    var P = pile(),
      n = P.length;
    if (!n) return '';
    var L = myFive(),
      T = window.__pkFive && window.__pkFive.title ? window.__pkFive.title() : '';
    var h =
      '<section class="mf" aria-label="Your five"><div class="pw-h"><h2 class="pw-t">Your five</h2></div><div class="mf-w"><button type="button" class="mf-i" data-ms="post" aria-label="Open your five card"><img alt="Your five card" data-five="1"></button><div class="mf-s">' +
      '<p class="mf-n">' +
      (n < 5
        ? 'Star ' + (5 - n) + ' more to fill it.'
        : 'Your stars make this card. Pick the five, put them in order, give it a title.') +
      '</p></div></div>';
    return (
      h +
      '<div class="mf-b"><button type="button" class="pk-cta pri" data-ms="fshare">Share my five</button><button type="button" class="pk-cta pri sec" data-ms="edit">Edit my five</button></div></section>'
    );
  }
  function starsHtml() {
    var a = A();
    if (!a) return '';
    var P = pile(),
      n = P.length,
      h =
        fiveHtml() +
        '<section class="ms" aria-label="Your stars"><div class="ms-h"><h2 class="pw-t">Your stars</h2>' +
        (n ? '<span class="pk-mk">' + n + (n === 1 ? ' star' : ' stars') + '</span>' : '') +
        '</div>';
    if (n) {
      var used = {};
      GRP.forEach(function (g) {
        var L = P.filter(function (z) {
          return g[1][z.kind];
        });
        L.forEach(function (z) {
          used[z.k] = 1;
        });
        if (L.length)
          h +=
            '<h3 class="mx-h">' +
            g[0] +
            ' <span>' +
            L.length +
            '</span></h3><div class="mx-g">' +
            L.map(cardHtml).join('') +
            '</div>';
      });
      var R = P.filter(function (z) {
        return !used[z.k];
      });
      if (R.length)
        h +=
          '<h3 class="mx-h">More <span>' +
          R.length +
          '</span></h3><div class="mx-g">' +
          R.map(cardHtml).join('') +
          '</div>';
    } else {
      h +=
        '<p class="ms-x mx-e">Star anything you love: a band from a year you went, a stage or a session on the Farm, a guide. <b>Five stars make a card to share.</b></p><p class="mx-l"><button type="button" class="ac-link" data-ms="farm">The Farm →</button><button type="button" class="ac-link" data-ms="lineup">Past lineups →</button></p>';
    }
    if (!ME)
      h +=
        '<p class="ms-x">Saved on this phone. Sign in above to keep your stars on every device.</p>' /* user_testing-49: one Sign in button on the page */;
    return h + '</section>';
  }

  /* a ticket or a five sent to you (test mode: the link carries it; the real one is a signed token from FMS) */
  function inHtml() {
    var g = unpack(hq('gift')),
      j = !g && unpack(hq('join'));
    if (g && g.x)
      return (
        '<section class="tx-gin tx-end" aria-label="Ticket not available"><div class="tx-gt"><p class="pk-mk">From ' +
        esc(g.f || 'a friend') +
        '</p><h2 class="pw-t">This ticket isn’t available anymore</h2><p class="tx-p">Ask ' +
        esc(g.f || 'the person who sent it') +
        ' about it. They can send you another one from My Pickathon.</p><p class="tx-p">Questions? <a href="mailto:info@pickathon.com">info@pickathon.com</a></p><p class="tx-p">Preview: a sample ended offer.</p></div></section>'
      );
    if (g) {
      var h =
        '<section class="tx-gin" aria-label="A ticket for you"><img alt="Your gift card from ' +
        esc(g.f || 'a friend') +
        '" data-gift="1"><div class="tx-gt"><p class="pk-mk">' +
        (g.note || (g.k && g.k.length) ? 'A gift for you' : 'A ticket for you') +
        '</p><h2 class="pw-t">' +
        esc(g.f || 'A friend') +
        ' sent you a <span class="nw">' +
        esc(g.p || 'ticket') +
        '</span></h2>' +
        (g.note ? '<p class="tx-q">“' + esc(g.note) + '”</p>' : '') +
        '<p class="tx-p tx-from">From ' +
        esc(g.f || 'a friend') +
        ' · sent to ' +
        esc(g.em || 'your email') +
        ' · ' +
        esc(g.p || 'a pass') +
        ' for Pickathon 2027, Aug 5–8 at Pendarvis Farm.</p>';
      if (GIN.st === 'ok')
        h +=
          '<p class="tx-ok"><b>It’s yours.</b> Your ' +
          esc(g.p || 'ticket') +
          ' is in Your tickets whenever you sign in.</p>' +
          (g.k && g.k.length
            ? '<button type="button" class="pk-cta pri sec" data-ac="joinstar">Star ' +
              esc(g.f ? g.f + '’s' : 'their') +
              ' picks</button>'
            : '');
      else
        h +=
          '<button type="button" class="pk-cta pri" data-ac="accept">Accept your ticket</button><p class="tx-s">Use the email it was sent to. You’ll sign in, or make your account if you’re new. No password.</p>';
      return (
        h +
        '<p class="tx-p">Questions? <a href="mailto:info@pickathon.com">info@pickathon.com</a></p><p class="tx-p">Preview: a sample gift. Nothing was sent.</p></div></section>'
      );
    }
    if (j) {
      return (
        '<section class="tx-gin" aria-label="A friend’s five"><img alt="' +
        esc(j.f || 'A friend') +
        '’s five card" data-join="1"><div class="tx-gt"><p class="pk-mk">Join me</p><h2 class="pw-t">' +
        esc(j.f ? j.f + '’s five' : 'A friend’s five') +
        '</h2><p class="tx-q">' +
        esc(
          andList(
            (j.k || []).map(function (q) {
              return q.n;
            })
          )
        ) +
        '</p><button type="button" class="pk-cta pri" data-ac="joinstar">' +
        (GIN.st === 'starred' ? 'Starred ✓' : 'Star these too') +
        '</button><button type="button" class="pk-cta pri sec" data-ac="buy">Get tickets</button></div></section>'
      );
    }
    return '';
  }
  var STEPS = ['sent', 'opened', 'accepted'],
    STW = { sent: 'Sent', opened: 'Opened', accepted: 'Accepted' };
  /* Your weekend (Zale Dec 12, design_home-113): the five beats Tickets builds for the order (window.pkWeekend, Copy Review's words), saved with the
     order and shown here, one photo per beat and a link to the page that goes deeper. Photos are Plan your trip's chapter photos (design_trip_info). */
  function wkHtml(o) {
    var B = (o && o.weekend) || [];
    if (!B.length) return '';
    var sch = window.__pkMode && window.__pkMode.season === 'sched',
      PH = {
        Pack: ['i/pk-coyote-15.jpg', 'Kids watching a band from the wooden fort at Coyote', '#/plan/pack', 'See the whole list'],
        'Getting there': ['i/pk-welcomelot-13.jpg', 'Campers arriving with packs at the front gate', '#/plan/travel', 'See the ways here'],
        'Settling in': ['i/pk-lushcamp-05.jpg', 'Tents among ferns and tall trees in Lush Camp', '#/plan/stay', 'See places to sleep'],
        'The weekend': ['i/pk-market-05.jpg', 'Food stalls and people in the sun at the Market', sch ? 'schedule' : 'lineup', sch ? 'Schedule' : 'Lineup'],
        'Going home': ['i/pk-welcomelot-10.jpg', 'People boarding the yellow shuttle bus at the Welcome Lot', '#/plan/home', 'See going home'],
      };
    return (
      '<section class="wk" aria-label="Your weekend"><div class="pw-h"><h2 class="pw-t">Your weekend</h2></div><p class="wk-l">Made for your order.</p>' +
      B.map(function (b) {
        var p = PH[b.beat] || PH['The weekend'];
        return (
          '<article class="wk-b"><img class="wk-i" src="' +
          p[0] +
          '" alt="' +
          esc(p[1]) +
          '" loading="lazy" width="96" height="96"><div class="wk-t"><h3>' +
          esc(b.beat) +
          '</h3><ul>' +
          (b.lines || [])
            .map(function (x) {
              return '<li>' + esc(x) + '</li>';
            })
            .join('') +
          '</ul><button type="button" class="ac-link" data-ac="wk" data-go="' +
          p[2] +
          '">' +
          p[3] +
          ' →</button></div></article>'
        );
      }).join('') +
      '</section>'
    );
  }
  function tixHead(n) {
    return (
      '<div class="pw-h"><h2 class="pw-t">Your tickets</h2>' +
      (n ? '<span class="pk-mk">' + n + (n === 1 ? ' ticket' : ' tickets') + '</span>' : '') +
      '</div>'
    );
  }
  var EXP = {},
    SCH = false; /* which ticket rows are open (panel Dec 6: every ticket a short row with its status; open one to act) */
  /* design_home-44 (Dec 12): a ticket's title is its short name; the long order line ("Weekend parking, in and out all weekend") stays in the order */
  function tName(t) {
    var n = String(t.type || '');
    if (kindOf(t) === 'kid') return 'Kid pass';
    return n.split(', ')[0];
  }
  function tkCard(t, i, open) {
    var x = XF[t.id],
      gone = t.status === 'transferred' || (x && x.st === 'accepted'),
      out = x && !gone,
      tag,
      sub;
    if (gone) {
      tag = '<span class="ac-tag">Given</span>';
      sub = 'To ' + esc(x ? x.to : 'someone') + ' · accepted';
    } else if (out) {
      tag = '<span class="ac-tag y">Waiting</span>';
      sub =
        (x.gift ? 'Gift to ' : 'To ') +
        esc(x.to) +
        ' · ' +
        (x.st === 'opened' ? 'opened, not accepted yet' : 'sent, not opened yet');
    } else {
      tag = t.status === 'ready' ? '<span class="ac-tag g">Ready</span>' : '<span class="ac-tag">Paying</span>';
      sub = kindOf(t) === 'kid' ? (t.holder ? esc(t.holder) + ' · free, 12 and under' : 'Free, 12 and under') : esc(t.holder);
    }
    var h =
      '<article class="tx-c' +
      (gone ? ' gone' : '') +
      (out ? ' out' : '') +
      (open ? ' open' : '') +
      '"><button type="button" class="tx-r" data-ac="row" data-i="' +
      i +
      '" aria-expanded="' +
      !!open +
      '"' +
      (gone ? ' disabled' : '') +
      '><span class="tx-rt"><b>' +
      esc(tName(t)) +
      '</b><span class="tx-n">' +
      sub +
      '</span></span>' +
      tag +
      (gone ? '' : '<i class="tx-cv" aria-hidden="true"></i>') +
      '</button>';
    if (!open || gone) return h + '</article>';
    h += '<div class="tx-b">';
    if (out) {
      var at = STEPS.indexOf(x.st);
      h +=
        '<ol class="tx-st" aria-label="Where it is">' +
        STEPS.map(function (s, j) {
          return (
            '<li' + (j <= at ? ' class="on"' : '') + (j === at ? ' aria-current="step"' : '') + '>' + STW[s] + '</li>'
          );
        }).join('') +
        '</ol>';
      h +=
        '<p class="tx-w">' +
        (x.st === 'opened'
          ? esc(first(x.to)) + ' opened it. Waiting for them to accept.'
          : 'Waiting for ' + esc(first(x.to)) + ' to open the email at ' + esc(x.em) + '.') +
        (x.re ? ' Sent again just now.' : '') +
        ' It stays yours until they accept' +
        (x.until ? ', and the offer is open until ' + esc(x.until) : '') +
        '.</p>';
      var gg = grp(i);
      if (gg.length > 1) h += '<p class="tx-w">Sent together: ' + esc(tSum(gg)) + '. Resend, Change and Take back cover all of them.</p>';
      h +=
        '<div class="tx-a"><button type="button" class="ac-sm" data-ac="resend" data-i="' +
        i +
        '">Resend</button><button type="button" class="ac-sm" data-ac="change" data-i="' +
        i +
        '">Change</button><button type="button" class="ac-sm" data-ac="take" data-i="' +
        i +
        '">Take back</button></div>';
    } else {
      if (t.status === 'ready')
        h +=
          '<p class="tx-w">Your gate code shows here on the day you arrive. Phone dead or can’t get into your email? The ticket desk at the gate can look you up.</p>'; /* Zale Dec 6: no gate code ahead of time (piracy); released on arrival day to the signed-in holder. Dec 12: the ticket desk looks people up in the FMS */
      if (minor(t)) h += '<p class="tx-w">Kid and teen passes go with an adult pass, so give them together.</p>';
      if (t.xfer === false) h += '<p class="tx-w">This ticket can’t be given.</p>';
      else if (t.status !== 'ready') h += '<p class="tx-w">You can give or gift it once it’s paid in full.</p>';
      else
        h +=
          '<div class="tx-a"><button type="button" class="ac-sm" data-ac="give" data-i="' +
          i +
          '">Give</button><button type="button" class="ac-sm g" data-ac="gift" data-i="' +
          i +
          '">Gift</button></div><p class="tx-h2">Give sends the ticket. Gift adds a card with your note.</p>';
    }
    return h + '</div></article>';
  }
  function acctHtml() {
    var line = ME
        ? '<p class="ac-line">Signed in as ' +
          esc(ME.email) +
          ' <button type="button" class="ac-sm" data-ac="out">Sign out</button></p>'
        : '',
      dr = draft(),
      h = inHtml() + '<section class="tx" aria-label="Your tickets">';
    if (!ME || !ME.order) {
      h += tixHead(0);
      h += dr
        ? '<p class="ac-q"><span>You started an order: <b>' +
          esc(dr) +
          '</b></span><button type="button" class="ac-link" data-ac="buy">Finish your order →</button></p>'
        : '<p class="ac-q ac-none"><span>No 2027 tickets yet</span><button type="button" class="ac-link" data-ac="buy">Get tickets →</button></p>';
      h += ME
        ? '<p class="ac-q"><span>Bought with a different email? Sign out and use that one.</span></p>' + line
        : '<p class="ac-q"><span>Already bought?</span><button type="button" class="ac-go" data-ac="in">Sign in</button></p>';
      return h + '</section>';
    }
    var o = ME.order,
      /* Zale Dec 13 (planning_hub-355): PAYMENT PLAN is its own flag under TICKETS; off = no plan card or plan wording anywhere */
      pp = window.__pkMode && window.__pkMode.payPlan === false ? null : o.plan,
      late = pp && pp.status === 'late',
      d = days(),
      mine = o.tickets.filter(function (t) {
        var x = XF[t.id];
        return t.status !== 'cancelled' && t.status !== 'transferred' && !(x && x.st === 'accepted');
      });
    var cnt = { w: 0, g: 0, r: 0, p: 0 }; /* design_home-44: the count line names the same badges the cards show */
    o.tickets.forEach(function (t) {
      var x = XF[t.id];
      if (t.status === 'cancelled') return;
      if (t.status === 'transferred' || (x && x.st === 'accepted')) cnt.g++;
      else if (x) cnt.w++;
      else if (t.status === 'ready') cnt.r++;
      else cnt.p++;
    });
    var sum = [
      cnt.r ? cnt.r + ' ready' : '',
      cnt.p ? cnt.p + ' paying' : '',
      cnt.w ? cnt.w + ' waiting' : '',
      cnt.g ? cnt.g + ' given' : '',
    ]
      .filter(Boolean)
      .join(' · ');
    h +=
      tixHead(0) +
      '<p class="tx-in"><b>You’re in.</b>' +
      (d > 0 ? ' ' + d + ' days to the farm.' : '') +
      '</p><p class="tx-sum">' +
      o.tickets.length +
      (o.tickets.length === 1 ? ' ticket' : ' tickets') +
      (o.tickets.length > 1 ? ': ' + sum : '') +
      '</p>';
    if (late)
      h +=
        '<div class="ac-card late"><p class="ac-note" style="margin:0">Your ' +
        esc(pp.lateDate) +
        ' payment of ' +
        usd(pp.lateAmt) +
        ' didn’t go through. We’ll try your card again automatically. To pay now or use a different card, open your order. Your tickets stay yours.</p><a class="pk-cta pri" href="#" data-ac="manage">Pay or update card ↗</a></div>';
    var rank = function (t) {
        var x = XF[t.id];
        return x && x.st !== 'accepted' ? 0 : t.status === 'transferred' || (x && x.st === 'accepted') ? 2 : 1;
      },
      idx = o.tickets
        .map(function (t, i) {
          return i;
        })
        .sort(function (p, q) {
          return rank(o.tickets[p]) - rank(o.tickets[q]) || p - q;
        }),
      few = o.tickets.length <= 2; /* waiting on someone first, given last */
    h +=
      '<div class="tx-g">' +
      idx
        .map(function (i) {
          var t = o.tickets[i];
          return tkCard(t, i, few || EXP[t.id]);
        })
        .join('') +
      '</div>';
    if (pp) {
      /* Payment plans (Zale Dec 6: likely on from January): where you stand, what's next, every payment, pay early or change card */
      var pct = pp.total ? Math.min(100, Math.round((pp.paid / pp.total) * 100)) : 0,
        st = late ? ['r', 'Late'] : pp.status === 'paid' ? ['g', 'Paid in full'] : ['g', 'On track'];
      h +=
        '<section class="tx-pl' +
        (late ? ' late' : '') +
        '" aria-label="Payment plan"><div class="tx-plh"><b>Payment plan</b><span class="ac-tag ' +
        st[0] +
        '">' +
        st[1] +
        '</span></div><p class="tx-plp"><b>' +
        usd(pp.paid) +
        '</b> of ' +
        usd(pp.total) +
        ' paid</p><div class="ac-bar" role="progressbar" aria-valuenow="' +
        pct +
        '" aria-valuemin="0" aria-valuemax="100" aria-label="Paid so far"><i class="' +
        (late ? 'r' : '') +
        '" style="width:' +
        pct +
        '%"></i></div>';
      h +=
        '<p class="tx-w">' +
        (pp.status === 'paid'
          ? 'Paid in full. Your gate code shows here on the day you arrive.'
          : late
            ? 'We’ll try your card again automatically. Your tickets are set once it’s paid in full.'
            : 'Next: <b>' +
              usd(pp.nextAmt) +
              ' on ' +
              esc(pp.next) +
              '</b>, charged to your card automatically. Your tickets are set once it’s paid in full.') +
        '</p>';
      if (pp.sched && pp.sched.length) {
        h +=
          '<button type="button" class="tx-l" data-ac="sched" aria-expanded="' +
          SCH +
          '">' +
          (SCH ? 'Hide payments' : 'See every payment') +
          '</button>';
        if (SCH)
          h +=
            '<ul class="tx-sc">' +
            pp.sched
              .map(function (r) {
                return (
                  '<li><span>' +
                  esc(r[0]) +
                  '</span><span>' +
                  usd(r[1]) +
                  '</span><span class="' +
                  (r[2] === 'Late' ? 'r' : r[2] === 'Paid' ? 'g' : '') +
                  '">' +
                  esc(r[2]) +
                  '</span></li>'
                );
              })
              .join('') +
            '</ul>';
      }
      if (pp.status !== 'paid' && !late)
        h += '<div class="tx-a"><a class="ac-sm" href="#" data-ac="manage">Pay early or change card ↗</a></div>';
      h += '</section>';
    }
    h += wkHtml(o);
    h +=
      '<p class="ac-q"><span>' +
      (dr ? 'You started another order: <b>' + esc(dr) + '</b>' : 'Need another pass, camping or parking?') +
      '</span><button type="button" class="ac-link" data-ac="buy">' +
      (dr ? 'Finish your order →' : 'Add to your order →') +
      '</button></p>';
    return h + line + '</section>';
  }
  /* card pictures are drawn in the browser; cache by what is on them */
  function fillCards() {
    var F = window.__pkFive;
    if (!F || !F.draw) return;
    document.querySelectorAll('img[data-five],img[data-gift],img[data-join],img[data-gcard]').forEach(function (im) {
      var sig, job;
      if (im.hasAttribute('data-five')) {
        var L = myFive(),
          t = F.title();
        sig =
          'f|' +
          t +
          '|' +
          L.map(function (z) {
            return z.k;
          }).join(',');
        job = function () {
          return F.draw(F.oneYear(L) || 'mix', L, { title: t });
        };
      } else if (im.hasAttribute('data-gift')) {
        var g = unpack(hq('gift'));
        sig = 'g|' + hq('gift');
        job = function () {
          return F.drawGift(Object.assign({}, g, { k: (g.k || []).map(fat) }));
        };
      } else if (im.hasAttribute('data-join')) {
        var j = unpack(hq('join')) || {};
        sig = 'j|' + hq('join');
        job = function () {
          return F.draw('mix', (j.k || []).map(fat), { title: j.t || '' });
        };
      } else {
        var go = giftObj();
        sig = 'c|' + JSON.stringify(go);
        job = function () {
          return F.drawGift(Object.assign({}, go, { k: go.k.map(fat) }));
        };
      }
      if (im.dataset.sig === sig) return;
      im.dataset.sig = sig;
      if (CC[sig]) {
        im.src = CC[sig];
        return;
      }
      job()
        .then(function (c) {
          CC[sig] = c.toDataURL('image/jpeg', 0.86);
          if (im.dataset.sig === sig) im.src = CC[sig];
        })
        .catch(function () {
          im.classList.add('er');
        });
    });
  }
  function starList(L) {
    var st = window.__pkStar;
    if (!st) return;
    (L || []).forEach(function (q) {
      try {
        if (q.kind === 'act' && !st.has('act', q.id)) st.toggle('act', q.id);
        else if (q.kind === 'past' && !st.has('past', q.id, { y: q.y })) st.toggle('past', q.id, { y: q.y });
        else if (q.kind === 'set' && !st.has('set', q.id)) st.toggle('set', q.id, { t: q.n });
        else if (q.kind === 'guide' && !st.has('guide', q.id)) st.toggle('guide', q.id, { t: q.n });
      } catch (e) {}
    });
  }

  /* ---------- past Pickathons (browser-only until the account store lands) ---------- */
  function myYears() {
    return (ST().myYears || [])
      .map(String)
      .filter(function (y) {
        return /^\d{4}$/.test(y);
      })
      .sort();
  }
  function stars() {
    return ST().pstars || [];
  }
  function starYears() {
    var ys = [];
    stars().forEach(function (z) {
      if (ys.indexOf(z.y) < 0) ys.push(z.y);
    });
    return ys.sort(function (a, b) {
      return b < a ? -1 : 1;
    });
  }
  function nIn(y) {
    return stars().filter(function (z) {
      return z.y === y;
    }).length;
  }

  function pastKey(y) {
    var a = A(),
      P = a && a.state.data && a.state.data.past ? a.state.data.past.years || [] : [],
      n = +y,
      hit = null;
    P.forEach(function (q) {
      var m = String(q.y).match(/^(\d{4})(?:–(\d{4}))?$/);
      if (m && n >= +m[1] && n <= +(m[2] || m[1])) hit = q.y;
    });
    return hit;
  }
  function YRS() {
    var all = [];
    for (var y = 2026; y >= 1999; y--) if (y !== 2020 && y !== 2021) all.push(String(y));
    return all;
  }
  function brand(y) {
    var D = (A() && A().state.data) || {},
      b = (D.yearBrand || {})[y] || {};
    return {
      p: b.paper || '#F2EDE3',
      k: b.ink || '#2B2628',
      b: b.btnInk || b.ink || '#2B2628',
      st: (b.stripe || []).filter(function (c) {
        return String(c).toLowerCase() !== String(b.paper || '').toLowerCase();
      }),
      dates: b.dates || '',
    };
  }
  function poster(y, small) {
    return +y >= 1999 ? 'i/y' + String(y).slice(2) + '-poster' + (small ? '-s' : '') + '.webp' : '';
  }
  function hexA(h, al) {
    var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h || '');
    return m
      ? 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + al + ')'
      : 'rgba(0,0,0,' + al + ')';
  }
  function pastHtml() {
    var a = A();
    if (!a || !a.pPicks) return '';
    var my = myYears(),
      ys = starYears(),
      h =
        '<section class="pp" aria-label="Your Pickathons"><div class="pw-h"><h2 class="pw-t">Your Pickathons</h2>' +
        (my.length ? '<span class="pk-mk">' + my.length + (my.length === 1 ? ' year' : ' years') + '</span>' : '') +
        '</div>';
    h +=
      '<p class="pp-x" style="margin:0">' +
      (my.length ? 'Tap every year you were there.' : 'Were you there? Tap every year you came.') +
      '</p>';
    h +=
      '<div class="pw" role="group" aria-label="Pickathon years">' +
      YRS()
        .map(function (y) {
          var on = my.indexOf(y) >= 0,
            src = 'i/yb/y' + String(y).slice(2) + '.webp',
            lab = 'Pickathon ' + y + (on ? ', you were there. Open your top five' : ', tap if you were there');
          return (
            '<button type="button" data-pp="tile" data-y="' +
            y +
            '" aria-pressed="' +
            on +
            '" aria-label="' +
            lab +
            '" class="' +
            (src ? (+y < 2007 ? 'f' : '') : 'ty') +
            '">' +
            (src
              ? '<img src="' + src + '" alt="" loading="lazy" decoding="async">'
              : '<span class="yy">' + y + '</span>') +
            '<s>' +
            y +
            '</s></button>'
          );
        })
        .join('') +
      '</div>';
    h += '<p class="pp-x" style="font-size:14px;color:var(--ds-text-3)">No festival in 2020 or 2021 (COVID).</p>';
    h +=
      '<p class="pp-x" style="font-size:14px;color:var(--ds-text-3)">' +
      (ME ? 'Saved to your account.' : 'Saved on this phone.') +
      '</p>';
    h += my.length ? '<button type="button" class="pk-cta pri sec pp-b" data-pp="yrs">Share my years</button>' : '';
    return h + '</section>';
  }
  function setYears(list) {
    var a = A();
    if (!a) return;
    list = list.slice().sort();
    a.setState({ myYears: list });
    try {
      var o = JSON.parse(localStorage.getItem('pk-share-2027') || 'null') || {};
      o.myYears = list;
      if (!o.top3) o.top3 = a.state.top3 || [];
      localStorage.setItem('pk-share-2027', JSON.stringify(o));
    } catch (e) {}
  }
  function yearsCard() {
    var a = A(),
      my = myYears();
    if (!a || !my.length) return;
    var all = [];
    for (var yy = 1999; yy <= 2026; yy++) if (yy !== 2020 && yy !== 2021) all.push(String(yy));
    var n2 = my.length,
      tier = n2 >= 10 ? 'Lifer' : n2 >= 5 ? 'Regular' : n2 >= 2 ? 'Coming back' : 'First of many',
      LG = {},
      BY = {},
      BADGE = '';
    try {
      BADGE = a.state.data.past.badge || '';
      (a.state.data.past.years || []).forEach(function (q) {
        if (q.logo) LG[q.y] = q.logo;
      });
    } catch (e) {}
    if (BADGE)
      my.forEach(function (q) {
        if (!LG[q]) {
          LG[q] = BADGE;
          BY[q] = 1;
        }
      });
    var ks = my.slice(-11).filter(function (q) {
      return LG[q];
    });
    a.shareCard({
      kind: 'years',
      imgs: ks.map(function (q) {
        return LG[q];
      }),
      lgKeys: ks,
      badgeYears: ks.map(function (q) {
        return BY[q] ? q : '';
      }),
      title: ['My Pickathon', 'years'],
      count: n2,
      tier: tier,
      mine: my,
      all: all,
      first: my[0],
      hook: 'How many have you been to?',
      text: 'I’ve been to ' + n2 + ' Pickathon' + (n2 === 1 ? '' : 's') + ', since ' + my[0] + '.',
      link: window.__pkFriend.yearsLink(my),
    });
  }

  function sizeBtns() {
    var big = window.matchMedia && window.matchMedia('(min-width:1200px)').matches,
      hh = big ? '56px' : '50px';
    document
      .querySelectorAll('.pk-mine button.pk-cta, #pk-past button.pk-cta, #pk-acct button.pk-cta')
      .forEach(function (b) {
        b.style.setProperty('min-height', hh, 'important');
        b.style.setProperty('height', 'auto', 'important');
      });
    document.querySelectorAll('#pk-acct .ac-hero .pk-cta').forEach(function (b) {
      b.style.setProperty('background', '#F2EDE3', 'important');
      b.style.setProperty('color', '#1A1618', 'important');
      b.style.setProperty('border-color', '#F2EDE3', 'important');
    });
  }
  function paint() {
    try {
      if (localStorage.getItem('pk-stars-proto') && window.__pkStar && window.__pkStar.migrate)
        window.__pkStar.migrate();
    } catch (e) {} /* Dec 3: Farm stars made before the shared store move in even if the Farm never reopens */

    var el = document.getElementById('pk-acct');
    if (el) {
      var h = acctHtml();
      if (el.__pkHtml !== h || el.innerHTML === '') {
        el.__pkHtml = h;
        el.innerHTML = h;
      }
    }
    if (el && SEND) setTimeout(sendNow, 0);
    var sx = document.getElementById('pk-stars2'); /* in shell.html, so a redraw never drops it and the page never hops */
    if (sx) {
      var h3 = starsHtml();
      if (sx.__pkHtml !== h3) {
        sx.__pkHtml = h3;
        sx.innerHTML = h3;
      }
    }
    var pe = document.getElementById('pk-past');
    if (pe) {
      var h2 = pastHtml();
      if (pe.__pkHtml !== h2 || (h2 && pe.innerHTML === '')) {
        pe.__pkHtml = h2;
        pe.innerHTML = h2;
      }
    }
    if (window.__pkFriend) window.__pkFriend.paint();
    if (window.__pkBingo) window.__pkBingo.paint(!!ME, !!(ME && ME.order));
    if (window.__pkStage) window.__pkStage.paint(!!(ME && ME.order));
    sizeBtns();
    fillCards();
  }
  function later() {
    if (RAF) return;
    RAF = requestAnimationFrame(function () {
      RAF = 0;
      paint();
    });
  }

  /* ---------- sheets ---------- */
  function sheetHtml() {
    var h =
        '<div class="sh" role="document"><button type="button" class="x" data-sh="close" aria-label="Close">×</button>',
      a = A();
    if (S.step === 'email') {
      h +=
        '<p class="bn">Preview: no email is sent yet, and the tickets shown are made-up samples.</p><h2>See your tickets</h2><p>Enter the email you bought tickets with. We’ll send you a link to sign in. No password.</p>';
      if (S.ban) h += '<p class="bn" role="alert">' + esc(S.ban) + '</p>';
      h +=
        '<form data-sh="send" novalidate><input type="email" name="e" autocomplete="email" inputmode="email" aria-label="Email" value="' +
        esc(S.email) +
        '">' +
        (S.err ? '<p class="er" role="alert">' + esc(S.err) + '</p>' : '') +
        '<button class="pri" type="submit">Email me a link</button></form>';
    } else if (S.step === 'check') {
      h +=
        '<p class="bn">Preview: no email is sent yet, and the tickets shown are made-up samples.</p><h2>Check your email</h2><p>If ' +
        esc(S.email) +
        ' has Pickathon tickets, a sign-in link is on its way. It works once, for 15 minutes.</p><p>Nothing after a few minutes? Check spam, or try the email you bought with.</p><button class="pri sec" type="button" data-sh="again"' +
        (S.cool > 0 ? ' disabled' : '') +
        '>' +
        (S.cool > 0 ? 'Send again in ' + S.cool + 's' : 'Send again') +
        '</button><button class="lk" type="button" data-sh="diff">Use a different email</button>';
    } else if (S.step === 'out') {
      h +=
        '<h2>Sign out?</h2><p>Your tickets leave this device until you sign in again. Your marked years and starred sets stay.</p><button class="pri" type="button" data-sh="doout">Sign out</button><button class="pri sec" type="button" data-sh="close">Cancel</button>';
    } else if (S.step === 'years') {
      var all = [];
      for (var y = 2026; y >= 1999; y--) if (y !== 2020 && y !== 2021) all.push(String(y));
      h +=
        '<h2>Years you came</h2><p>Tap every Pickathon you went to. ' +
        S.sel.length +
        ' so far.</p><div class="yg" role="group" aria-label="Years">' +
        all
          .map(function (y) {
            return (
              '<button type="button" data-sh="ty" data-y="' +
              y +
              '" aria-pressed="' +
              (S.sel.indexOf(y) >= 0) +
              '">' +
              y +
              '</button>'
            );
          })
          .join('') +
        '</div><button class="pri" type="button" data-sh="ydone">Done</button>';
    } else if (S.step === 'pick') {
      var isAll = S.y === 'all',
        opts = isAll
          ? stars().reduce(function (o, z) {
              if (
                !o.some(function (q) {
                  return q.n === z.n;
                })
              )
                o.push(z);
              return o;
            }, [])
          : stars().filter(function (z) {
              return z.y === S.y;
            });
      h +=
        '<h2>' +
        (isAll ? 'Your all-time five' : 'Your ' + esc(S.y) + ' five') +
        '</h2><p>' +
        S.sel.length +
        ' of 5 chosen. ' +
        (S.sel.length >= 5 ? 'Uncheck one to swap.' : 'Pick the ones that go on your card.') +
        '</p><div class="pk" role="group" aria-label="Your stars">' +
        opts
          .map(function (z) {
            var on = S.sel.indexOf(z.n) >= 0,
              off = !on && S.sel.length >= 5;
            return (
              '<button type="button" data-sh="tp" data-n="' +
              esc(z.n) +
              '" aria-pressed="' +
              on +
              '"' +
              (off ? ' aria-disabled="true"' : '') +
              '><i>' +
              (on ? '✓' : '') +
              '</i><span>' +
              esc(z.n) +
              '</span>' +
              (isAll ? '<small>' + esc(z.y) + '</small>' : '') +
              '</button>'
            );
          })
          .join('') +
        '</div><button class="pri" type="button" data-sh="pdone">Done</button>';
    } else if (S.step === 'year') {
      var B = brand(S.y),
        five = a && a.pPicks ? a.pPicks(S.y) : [],
        n = nIn(S.y),
        pk = pastKey(S.y),
        src = poster(S.y, 0);
      h =
        '<div class="sh yr" role="document" style="--p:' +
        B.p +
        ';--k:' +
        B.k +
        ';--b:' +
        B.b +
        ';--r:' +
        hexA(B.k, 0.25) +
        '"><div class="st" aria-hidden="true">' +
        (B.st.length ? B.st : [B.k])
          .map(function (c) {
            return '<i style="background:' + c + '"></i>';
          })
          .join('') +
        '</div><button type="button" class="x" data-sh="close" aria-label="Close">×</button>';
      h +=
        '<div class="yh">' +
        (src ? '<img src="' + src + '" alt="">' : '') +
        '<div><p class="yk">I was there</p><h2>Pickathon ' +
        esc(S.y) +
        '</h2>' +
        (B.dates ? '<p class="yd">' + esc(B.dates) + '</p>' : '') +
        '</div></div>';
      h +=
        '<p style="margin:16px 0">' +
        (n ? 'You starred ' + n + (n === 1 ? ' act' : ' acts') + ' from ' + esc(S.y) + '. ' : '') +
        'Star anything from ' +
        esc(S.y) +
        ' and it joins your stars.</p>' +
        (pk ? '<button class="pri" type="button" data-sh="ygo">Relive ' + esc(S.y) + '</button>' : '');
      h +=
        '<div class="ylk"><span></span><button class="lk" type="button" data-sh="ynot">I wasn’t there</button></div>';
    } else if (S.step === 'story') {
      var my = myYears(),
        ys = starYears();
      h += '<h2>Make my story image</h2><p>A story-size image for Instagram, texts or anywhere. Pick one.</p>';
      if (my.length)
        h +=
          '<button class="pri" type="button" data-sh="mk" data-k="years">My ' +
          my.length +
          (my.length === 1 ? ' year' : ' years') +
          ' at Pickathon</button>';
      if (ys.length > 1)
        h += '<button class="pri sec" type="button" data-sh="mk" data-k="all">My all-time top five</button>';
      ys.forEach(function (y) {
        h +=
          '<button class="pri sec" type="button" data-sh="mk" data-k="' +
          esc(y) +
          '">My ' +
          esc(y) +
          ' top five</button>';
      });
    } else if (S.step === 'give' && ME && ME.order) {
      var gift = S.mode === 'gift',
        TK = ME.order.tickets,
        f = S.f || {},
        L5 = myFive(),
        SEL = S.sel || [];
      h +=
        '<p class="bn">Preview: nothing is sent, and the tickets are made-up samples.</p><h2>' +
        (gift ? 'Gift tickets' : 'Give tickets') +
        '</h2><p>' +
        (gift ? 'They get a card from you with the tickets. ' : '') +
        'They accept from the email we send. Until they do, the tickets stay yours and you can take them back.</p>';
      h += '<form data-sh="gnext" novalidate>';
      h += '<fieldset class="gx-l"><legend>Which tickets</legend>';
      TK.forEach(function (t, i) {
        if (!live(t)) return;
        var w = why(t),
          on = SEL.indexOf(i) >= 0 && !w;
        h +=
          '<label class="gx-r' +
          (w ? ' no' : '') +
          '"><input type="checkbox" name="t" value="' +
          i +
          '"' +
          (on ? ' checked' : '') +
          (w ? ' disabled' : '') +
          '><span><b>' +
          esc(tName(t)) +
          '</b><small>' +
          esc(w || (kindOf(t) === 'kid' ? 'Free, 12 and under' : t.holder || '')) +
          '</small></span></label>';
      });
      h += '</fieldset>';
      h +=
        '<label for="gx-n">Their name</label><input id="gx-n" name="to" autocomplete="off" value="' +
        esc(f.to || '') +
        '"><label for="gx-e">Their email</label><input id="gx-e" name="em" type="email" inputmode="email" autocomplete="off" value="' +
        esc(f.em || '') +
        '">';
      if (gift) {
        h +=
          '<label for="gx-m">Your note</label><textarea id="gx-m" name="note" rows="4" maxlength="240" placeholder="Can’t wait to see you out there.">' +
          esc(f.note || '') +
          '</textarea>';
        if (L5.length)
          h +=
            '<label class="ck"><input type="checkbox" name="pk"' +
            (f.pk === false ? '' : ' checked') +
            '><span>Add my five: <b>' +
            esc(
              andList(
                L5.map(function (z) {
                  return z.n;
                })
              )
            ) +
            '</b></span></label>';
      }
      h +=
        (S.err ? '<p class="er" role="alert">' + esc(S.err) + '</p>' : '') +
        '<button class="pri" type="submit">Next</button></form>';
    } else if (S.step === 'confirm' && ME && ME.order) {
      var f2 = S.f || {},
        many = S.sel.length > 1;
      h +=
        '<p class="bn">Preview: nothing is sent.</p><h2>' +
        (S.mode === 'gift' ? 'Send your gift?' : many ? 'Send these tickets?' : 'Send this ticket?') +
        '</h2>';
      if (S.mode === 'gift') h += '<img class="gcard" alt="The card ' + esc(first(f2.to)) + ' gets" data-gcard="1">';
      h +=
        '<p>Your <b>' +
        esc(tSum(S.sel)) +
        '</b> ' +
        (many ? 'go' : 'goes') +
        ' to <b>' +
        esc(f2.to) +
        '</b> at ' +
        esc(f2.em) +
        '. ' +
        (many ? 'They stay yours' : 'It stays yours') +
        ' until ' +
        esc(first(f2.to)) +
        ' accepts, and you can take ' +
        (many ? 'them' : 'it') +
        ' back until then. The offer is open until ' +
        esc(closeDay()) +
        '.</p><button class="pri" type="button" data-sh="gsend">Send it</button><button class="pri sec" type="button" data-sh="gback">Back</button>';
    } else if (S.step === 'sent' && ME && ME.order) {
      var x3 = XF[ME.order.tickets[S.i].id] || {},
        lk = location.pathname + '#/mine?gift=' + pack(Object.assign(giftObj(true)));
      h +=
        '<h2>Sent to ' +
        esc(first(x3.to)) +
        '</h2><p>You’ll see here when they open it and when they accept. Until then you can resend it, change who gets it, or take it back.</p><button class="pri" type="button" data-sh="close">Done</button><a class="lk" href="' +
        esc(lk) +
        '" target="_blank" rel="noopener">See what ' +
        esc(first(x3.to)) +
        ' gets ↗</a>';
    } else if (S.step === 'back' && ME && ME.order) {
      var x4 = XF[ME.order.tickets[S.i].id] || {};
      h +=
        '<h2>Take it back?</h2><p>The link in ' +
        esc(first(x4.to)) +
        '’s email stops working, and ' +
        (grp(S.i).length > 1 ? 'the tickets stay' : 'the ticket stays') +
        ' with you.</p><button class="pri" type="button" data-sh="dotake">Take it back</button><button class="pri sec" type="button" data-sh="close">Keep it sent</button>';
    } else if (S.step === 'fshare') {
      var gv = giftable().length;
      h +=
        '<h2>Share my five</h2><p>The same card, three ways.</p><button class="opt" type="button" data-sh="post"><b>Post it</b><span>Save or share the picture: a story, a post, a text.</span></button><button class="opt" type="button" data-sh="send"><b>Send to a friend</b><span>A link that says join me. Your five open starred for them.</span></button>' +
        (gv
          ? '<button class="opt" type="button" data-sh="fgift"><b>Add it to a gift</b><span>Gift one of your tickets with your five on the card.</span></button>'
          : '') +
        (S.msg ? '<p class="ok" role="status">' + esc(S.msg) + '</p>' : '');
    } else if (S.step === 'accept') {
      var g5 = unpack(hq('gift')) || {};
      h +=
        '<p class="bn">Preview: no email is sent.</p><h2>Accept your ticket</h2><p>Use the email ' +
        esc(g5.f || 'they') +
        ' sent it to. We’ll email you a link to sign in, or to make your account if you’re new. No password.</p><form data-sh="acc" novalidate><input type="email" name="e" autocomplete="email" inputmode="email" aria-label="Email" value="' +
        esc(S.email || g5.em || '') +
        '"><label class="ck"><input type="checkbox" name="ok" required' +
        (S.okT ? ' checked' : '') +
        '><span>I agree to the <a href="https://pickathon.com/terms/" target="_blank" rel="noopener">ticket terms</a>. <b>All sales are final.</b></span></label>' +
        (S.err ? '<p class="er" role="alert">' + esc(S.err) + '</p>' : '') +
        '<button class="pri" type="submit">Accept</button></form>';
    }
    return h + '</div>';
  }
  function openSheet(step, extra) {
    prevF = document.activeElement;
    S.step = step;
    S.err = '';
    S.ban = '';
    if (step === 'email') {
      S.cool = 0;
      clearInterval(T);
      T = null;
    }
    if (extra) for (var k in extra) S[k] = extra[k];
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'pk-sheet';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      document.body.appendChild(sheet);
      sheet.addEventListener('click', shClick);
      sheet.addEventListener('submit', shSub);
      document.addEventListener('keydown', onKey, true);
      var r = document.getElementById('root');
      if (r) {
        r.setAttribute('inert', '');
        r.setAttribute('aria-hidden', 'true');
      }
    }
    drawSheet(true);
  }
  var LBL = {
    year: 'Your Pickathon year',
    out: 'Sign out',
    years: 'Years you came',
    pick: 'Choose five',
    story: 'Make my story image',
    give: 'Give or gift a ticket',
    confirm: 'Send it',
    sent: 'Sent',
    back: 'Take it back',
    fshare: 'Share my five',
    accept: 'Accept your ticket',
  };
  function drawSheet(focus) {
    if (!sheet) return;
    var sc = sheet.querySelector('.sh'),
      top = sc ? sc.scrollTop : 0;
    sheet.setAttribute('aria-label', LBL[S.step] || 'Sign in');
    sheet.innerHTML = sheetHtml();
    sc = sheet.querySelector('.sh');
    if (sc) sc.scrollTop = focus ? 0 : top;
    if (focus) {
      var f = sheet.querySelector('input,select,button.pri,button.opt,.x');
      if (f)
        try {
          f.focus({ preventScroll: true });
        } catch (e) {}
    }
    fillCards();
  }
  function closeSheet() {
    if (!sheet) return;
    clearInterval(T);
    T = null;
    sheet.remove();
    sheet = null;
    document.removeEventListener('keydown', onKey, true);
    var r = document.getElementById('root');
    if (r) {
      r.removeAttribute('inert');
      r.removeAttribute('aria-hidden');
    }
    if (prevF && prevF.focus && document.contains(prevF))
      try {
        prevF.focus({ preventScroll: true });
      } catch (e) {}
  }
  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSheet();
    }
  }
  function cool() {
    S.cool = 60;
    clearInterval(T);
    T = setInterval(function () {
      S.cool--;
      if (S.cool <= 0) {
        S.cool = 0;
        clearInterval(T);
        T = null;
      }
      var b = sheet && S.step === 'check' && sheet.querySelector('[data-sh=again]');
      if (b) {
        b.disabled = S.cool > 0;
        b.textContent = S.cool > 0 ? 'Send again in ' + S.cool + 's' : 'Send again';
      }
    }, 1000);
  }
  function shClick(e) {
    if (e.target === sheet) {
      closeSheet();
      return;
    }
    var b = e.target.closest('[data-sh]');
    if (!b) return;
    var k = b.dataset.sh,
      a = A();
    if (k === 'close') closeSheet();
    if (k === 'diff') {
      S.step = 'email';
      S.cool = 0;
      clearInterval(T);
      T = null;
      drawSheet(true);
    }
    if (k === 'again' && S.cool <= 0) {
      cool();
      drawSheet();
    }
    if (k === 'doout') {
      ME = null;
      QI = 0;
      closeSheet();
      paint();
    }
    if (k === 'ty') {
      var y = b.dataset.y,
        i = S.sel.indexOf(y);
      if (i >= 0) S.sel.splice(i, 1);
      else S.sel.push(y);
      drawSheet();
    }
    if (k === 'ydone') {
      setYears(S.sel);
      closeSheet();
      later();
    }
    if (k === 'tp') {
      var n = b.dataset.n,
        j = S.sel.indexOf(n);
      if (j >= 0) S.sel.splice(j, 1);
      else if (S.sel.length < 5) S.sel.push(n);
      drawSheet();
    }
    if (k === 'pdone' && a) {
      if (S.y === 'all') a.pSetAll(S.sel);
      else {
        var o = Object.assign(
          {},
          a.state.pick ||
            (function () {
              try {
                return JSON.parse(localStorage.getItem('pk-pick-2027') || 'null') || {};
              } catch (er) {
                return {};
              }
            })()
        );
        o[S.y] = S.sel.slice(0, 5);
        try {
          localStorage.setItem('pk-pick-2027', JSON.stringify(o));
        } catch (er) {}
        a.setState({ pick: o });
      }
      closeSheet();
      later();
    }
    if (k === 'ynot') {
      setYears(
        myYears().filter(function (q) {
          return q !== S.y;
        })
      );
      closeSheet();
      later();
    }
    if (k === 'ygo' && a) {
      var pk2 = pastKey(S.y);
      closeSheet();
      if (pk2) a.go('past', { y: pk2 });
    }
    if (k === 'ypick' && a) {
      S.sel = a.pPicks(S.y).slice();
      S.step = 'pick';
      drawSheet(true);
    }
    if (k === 'yshare' && a) {
      var sy = S.y;
      closeSheet();
      if (window.__pkFive) window.__pkFive.share(sy, a.pPicks(sy));
      else a.pTop(sy, false);
    }
    if (k === 'mk' && a) {
      var w = b.dataset.k;
      closeSheet();
      if (w === 'years') yearsCard();
      else if (w === 'all') a.pTop(null, true);
      else a.pTop(w, false);
    }
    if (k === 'gback') {
      S.step = 'give';
      drawSheet(true);
    }
    if (k === 'gsend' && ME && ME.order) {
      var TG = ME.order.tickets,
        gid = 'g' + Date.now(),
        un = closeDay();
      if (S.chg)
        TG.forEach(function (t) {
          if (gk(t) === S.chg) delete XF[t.id];
        });
      S.sel.forEach(function (i) {
        XF[TG[i].id] = {
          to: S.f.to,
          em: S.f.em,
          note: S.mode === 'gift' ? S.f.note : '',
          pk: S.f.pk,
          gift: S.mode === 'gift',
          st: 'sent',
          g: gid,
          until: un,
        };
      });
      S.i = S.sel[0];
      EXP[TG[S.i].id] = true;
      S.step = 'sent';
      drawSheet(true);
      paint();
    }
    if (k === 'dotake' && ME && ME.order) {
      grp(S.i).forEach(function (j) {
        delete XF[ME.order.tickets[j].id];
      });
      closeSheet();
      paint();
    }
    if (k === 'post') {
      closeSheet();
      if (window.__pkFive) window.__pkFive.shareAny();
    }
    if (k === 'send') {
      var L5 = myFive(),
        u =
          location.origin +
          location.pathname +
          '#/mine?join=' +
          pack({ f: owner(), t: window.__pkFive ? window.__pkFive.title() : '', k: L5.map(slim) }),
        tx = 'Join me at Pickathon 2027. Here’s my five.';
      var ok = function () {
        S.msg = 'Link copied. Paste it to your friend.';
        drawSheet();
      };
      try {
        if (navigator.share) navigator.share({ title: 'My Pickathon five', text: tx, url: u }).catch(function () {});
        else navigator.clipboard.writeText(tx + ' ' + u).then(ok, ok);
      } catch (x) {
        ok();
      }
    }
    if (k === 'fgift') {
      var gl = giftable();
      if (gl.length) {
        S.mode = 'gift';
        S.chg = '';
        S.i = gl[0];
        S.sel = [gl[0]];
        S.f = { pk: true };
        S.err = '';
        S.step = 'give';
        drawSheet(true);
      }
    }
  }
  function shSub(e) {
    e.preventDefault();
    var fm = e.target,
      fk = fm.getAttribute('data-sh');
    if (fk === 'gnext') {
      S.sel = [].slice.call(fm.querySelectorAll('[name=t]:checked')).map(function (q) {
        return +q.value;
      });
      var v = function (n) {
        var q = fm.querySelector('[name=' + n + ']');
        return q ? (q.type === 'checkbox' ? q.checked : String(q.value || '').trim()) : '';
      };
      S.f = Object.assign({}, S.f, {
        to: v('to'),
        em: v('em'),
        note: v('note'),
        pk: fm.querySelector('[name=pk]') ? v('pk') : false,
      });
      S.err =
        ruleErr(S.sel) ||
        (!S.f.to
          ? 'Add their name, so we know who it’s for.'
          : !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(S.f.em)
            ? 'That doesn’t look like a full email address.'
            : '');
      if (S.err) {
        drawSheet();
        var eq = sheet.querySelector('.er');
        if (eq) eq.scrollIntoView({ block: 'nearest' });
        return;
      }
      S.step = 'confirm';
      drawSheet(true);
      return;
    }
    if (fk === 'acc') {
      var ae = (fm.querySelector('input').value || '').trim();
      S.email = ae;
      S.err = '';
      if (fm.elements.ok && fm.elements.ok.checked) S.okT = S.okT || new Date().toISOString();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(ae)) {
        S.err = 'That doesn’t look like a full email address.';
        drawSheet(true);
        return;
      }
      /* everyone who gets a ticket agrees to the terms first, never ticked for them (Zale, Dec 25); termsAcceptedAt goes with the real accept call */
      S.okT = fm.elements.ok.checked ? S.okT || new Date().toISOString() : '';
      if (!S.okT) {
        S.err = 'Check the box to get your ticket.';
        drawSheet(true);
        return;
      }
      GIN.termsAcceptedAt = S.okT;
      GIN.st = 'ok';
      closeSheet();
      paint();
      return;
    }
    var em = (sheet.querySelector('input').value || '').trim();
    S.email = em;
    S.ban = '';
    S.err = '';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em)) {
      S.err = 'That doesn’t look like a full email address.';
      drawSheet(true);
      return;
    }
    if (!navigator.onLine) {
      S.ban = 'Can’t reach Pickathon right now. Check your connection and try again.';
      drawSheet(true);
      return;
    }
    S.step = 'check';
    cool();
    drawSheet(
      true
    ); /* sample mode: the real call is POST login-link; the wording is the same whether or not orders exist */
  }
  document.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('#pk-stars2 [data-ms]');
    if (m) {
      e.preventDefault();
      var mk = m.dataset.ms,
        ap = A();
      if (mk === 'un') {
        window.__pkStar.unstar(m.dataset.k);
        try {
          later();
        } catch (e) {}
      } else if (mk === 'card' || mk === 'post') {
        if (window.__pkFive && window.__pkFive.shareAny) window.__pkFive.shareAny();
      } else if (mk === 'fshare') openSheet('fshare', { msg: '' });
      else if (mk === 'edit') {
        if (window.__pkFive && window.__pkFive.swap)
          window.__pkFive.swap(function () {
            later();
          });
      } else if (mk === 'farm' && ap) ap.go('hoods');
      else if (mk === 'unset') {
        window.__pkStar.toggle('set', m.dataset.k);
        try {
          later();
        } catch (e) {}
      } else if (mk === 'ungd') {
        window.__pkStar.toggle('guide', m.dataset.n);
        try {
          later();
        } catch (e) {}
      } else if (mk === 'guide' && ap) {
        window.__pkMapXP = m.dataset.n;
        ap.go('hoods');
      } else if (mk === 'unstar') {
        var hit = xsAll().filter(function (r) {
          return r.k === m.dataset.k;
        })[0];
        if (hit) window.__pkXS.toggle(hit);
      } else if (mk === 'lineup' && ap) ap.go('lineup');
      else if (mk === 'todo' && ap) ap.go('tickets');
      else if (mk === 'act' && ap) ap.go('act', { n: m.dataset.n });
      else if (mk === 'share') {
        var u =
            location.origin +
            location.pathname +
            '#/mine?xs=' +
            encodeURIComponent(
              xsAll()
                .map(function (r) {
                  return r.k;
                })
                .join('~')
            ),
          done = function () {
            m.textContent = 'Link copied';
            setTimeout(function () {
              m.textContent = 'Share ↗';
            }, 2200);
          };
        try {
          if (navigator.share) navigator.share({ title: 'My Pickathon 2027', url: u }).catch(function () {});
          else navigator.clipboard.writeText(u).then(done, done);
        } catch (x) {}
      }
      return;
    }
    var b = e.target.closest && e.target.closest('[data-ac],[data-pp]');
    if (!b) return;
    if (!b.closest('#pk-acct,#pk-past,#pk-stars2')) return;
    var k = b.dataset.ac || b.dataset.pp,
      a = A();
    e.preventDefault();
    if (k === 'in') openSheet('email');
    else if (k === 'out') openSheet('out');
    else if (k === 'qr') {
      var qi = +b.dataset.i + 1;
      QI = QI === qi ? 0 : qi;
      paint();
    } else if (k === 'sched') {
      SCH = !SCH;
      paint();
    } else if (k === 'row' && ME) {
      var rt = ME.order.tickets[+b.dataset.i];
      if (rt) {
        EXP[rt.id] = !EXP[rt.id];
        paint();
        var nb = document.querySelector('#pk-acct [data-ac=row][data-i="' + b.dataset.i + '"]');
        if (nb)
          try {
            nb.focus({ preventScroll: true });
          } catch (er) {}
      }
    } else if ((k === 'give' || k === 'gift') && ME)
      openSheet('give', { mode: k, i: +b.dataset.i, sel: [+b.dataset.i], chg: '', f: { pk: true } });
    else if (k === 'change' && ME) {
      var xc = XF[ME.order.tickets[+b.dataset.i].id] || {};
      openSheet('give', {
        mode: xc.gift ? 'gift' : 'give',
        i: +b.dataset.i,
        sel: grp(+b.dataset.i),
        chg: gk(ME.order.tickets[+b.dataset.i]),
        f: { to: xc.to, em: xc.em, note: xc.note, pk: xc.pk },
      });
    } else if (k === 'take' && ME) openSheet('back', { i: +b.dataset.i });
    else if (k === 'resend' && ME) {
      grp(+b.dataset.i).forEach(function (j) {
        var xr = XF[ME.order.tickets[j].id];
        if (xr) xr.re = 1;
      });
      paint();
    } else if (k === 'accept') openSheet('accept', { email: '', okT: '' });
    else if (k === 'joinstar') {
      var gj = unpack(hq('gift')) || unpack(hq('join')) || {};
      starList((gj.k || []).map(fat));
      GIN.st = GIN.st === 'ok' ? 'ok' : 'starred';
      later();
    } else if (k === 'show') {
      OPEN = !OPEN;
      paint();
    } else if (k === 'tile') {
      var ty = b.dataset.y,
        mine = myYears();
      if (mine.indexOf(ty) >= 0) openSheet('year', { y: ty });
      else {
        setYears(mine.concat(ty));
        later();
      }
    } else if (k === 'buy') {
      if (a) a.go('tickets');
    } else if (k === 'wk') {
      if (b.dataset.go[0] === '#') location.hash = b.dataset.go; /* its own page on Plan */
      else if (a) a.go(b.dataset.go);
    } else if (k === 'manage') {
      /* sample mode: opens the fan's FMS order page in a new tab once the account service is live */
    } else if (k === 'years') openSheet('years', { sel: myYears() });
    else if (k === 'go') {
      var pk = pastKey(b.dataset.y);
      if (a && pk) a.go('past', { y: pk });
    } else if (k === 'pick') {
      var y = b.dataset.y;
      openSheet('pick', { y: y, sel: a ? (y === 'all' ? a.pAllPicks() : a.pPicks(y)).slice() : [] });
    } else if (k === 'yrs') {
      if (myYears().length) yearsCard();
    } else if (k === 'story') {
      if (myYears().length || starYears().length) openSheet('story');
    }
  });
  var SAMPLE = {
    ready: {
      tickets: [
        ['3-Day Pass', 'Fern Holloway', 'ready', 1],
        ['3-Day Pass', 'Jules Holloway', 'ready', 1],
        ['Child Pass', 'Wren Holloway', 'transferred', 0],
      ],
      plan: null,
    },
    pending: {
      tickets: [['4-Day Pass', 'Fern Holloway', 'pending', 0]],
      plan: {
        status: 'ok',
        total: 55500,
        paid: 18500,
        next: 'Dec 19',
        nextAmt: 18500,
        sched: [
          ['Nov 19', 18500, 'Paid'],
          ['Dec 19', 18500, 'Upcoming'],
          ['Jan 19', 18500, 'Upcoming'],
        ],
      },
    },
    late: {
      tickets: [['4-Day Pass', 'Fern Holloway', 'pending', 0]],
      plan: {
        status: 'late',
        total: 55500,
        paid: 18500,
        lateDate: 'Dec 19',
        lateAmt: 18500,
        next: 'Dec 19',
        nextAmt: 18500,
        sched: [
          ['Nov 19', 18500, 'Paid'],
          ['Dec 19', 18500, 'Late'],
          ['Jan 19', 18500, 'Upcoming'],
        ],
      },
    },
    paid: {
      tickets: [['4-Day Pass', 'Fern Holloway', 'ready', 1]],
      plan: {
        status: 'paid',
        total: 55500,
        paid: 55500,
        sched: [
          ['Nov 19', 18500, 'Paid'],
          ['Dec 19', 18500, 'Paid'],
          ['Jan 19', 18500, 'Paid'],
        ],
      },
    },
    mix: {
      tickets: [
        ['4-Day Pass', 'Fern Holloway', 'ready', 1],
        ['4-Day Pass', 'Jules Holloway', 'ready', 1],
        ['Teen Pass', 'Ivy Holloway', 'ready', 1, 'teen'],
        ['Kid Pass', 'Wren Holloway', 'ready', 1, 'kid'],
        ['Staff Pass, half price', 'Fern Holloway', 'ready', 1, 'staff'],
        ['Weekend Parking', 'On your order', 'ready', 1, 'add'],
        ['Car Camping', 'On your order', 'ready', 1, 'add'],
      ],
      plan: null,
      weekend: [
        { beat: 'Pack', lines: ['Pack everything before you park. Once you’re in, you stay until Monday.'] },
        { beat: 'Getting there', lines: ['Vehicle campers park at their camp site.'] },
        { beat: 'Settling in', lines: ['South Camp is steps from the gate. Willow has room to spread out, with a power add-on.'] },
        {
          beat: 'The weekend',
          lines: ['Food and drink are on the farm all weekend. The Farm guide and the schedule show you where.', 'Coyote is the kids’ neighborhood. Kids 12 and under get in free.'],
        },
      ],
    },
    fam: {
      tickets: [
        ['4-Day Pass', 'Fern Holloway', 'ready', 1],
        ['Kid Pass', 'Wren Holloway', 'ready', 1, 'kid'],
      ],
      plan: null,
    },
    six: {
      tickets: [
        ['3-Day Pass', 'Fern Holloway', 'ready', 1],
        ['3-Day Pass', 'Fern Holloway', 'ready', 1],
        ['3-Day Pass', 'Fern Holloway', 'ready', 1],
        ['3-Day Pass', 'Fern Holloway', 'ready', 1],
        ['3-Day Pass', 'Fern Holloway', 'ready', 1],
        ['Child Pass', 'Wren Holloway', 'ready', 1],
      ],
      plan: null,
      xf: {
        t1: { to: 'Sam Ortiz', em: 'sam@example.com', st: 'sent' },
        t2: {
          to: 'Priya Natarajan',
          em: 'priya@example.com',
          note: 'Your first Pickathon. You’re going to love the Woods.',
          gift: true,
          pk: true,
          st: 'opened',
        },
        t3: { to: 'Dev Brooks', em: 'dev@example.com', st: 'accepted' },
      },
    },
    none: null,
  };
  window.__pkAcct = {
    /* how many passes the fan could give now, and the sheet that gives one; read by the weekend five (0966) */
    giveable: function () {
      return giftable().length;
    },
    give: function () {
      var i = giftable()[0];
      if (i !== undefined) openSheet('give', { mode: 'give', i: i, sel: [i], chg: '', f: { pk: true } });
    },
    sample: function (k) {
      if (k === 'out') {
        ME = null;
        QI = 0;
        OPEN = false;
        XF = {};
        paint();
        return;
      }
      if (k === 'ended') {
        location.hash = '#/mine?gift=' + pack({ f: 'Fern', to: 'Jules', em: 'jules@example.com', p: '4-Day Pass', x: 1 });
        GIN.st = '';
        later();
        return;
      }
      if (k === 'gift') {
        location.hash =
          '#/mine?gift=' +
          pack({
            f: 'Fern',
            to: 'Jules',
            em: 'jules@example.com',
            p: '3-Day Pass',
            note: 'Happy birthday. Third year in a row, and this time you’re camping with us.',
            k: myFive().map(slim),
          });
        GIN.st = '';
        later();
        return;
      }
      OPEN = false;
      var s = k === 'test' && window.pkTestAcct ? window.pkTestAcct() : SAMPLE[k];
      /* Test mode (design_home-123, Dec 6): passes bought in the pretend checkout */ XF =
        s && s.xf ? JSON.parse(JSON.stringify(s.xf)) : {};
      ME = {
        email: 'fern@example.com',
        order: s
          ? {
              num: 'PKT-1001',
              date: 'Nov 19',
              plan: s.plan,
              weekend: k === 'test' && window.pkWeekend ? window.pkWeekend() : s.weekend || null,
              tickets: s.tickets.map(function (t, i) {
                return {
                  id: 't' + i,
                  type: t[0],
                  holder: t[1],
                  status: t[2],
                  qr: t[3] ? 'sample' : null,
                  kind: t[4] === 'staff' ? '' : t[4] || '',
                  xfer: t[4] === 'staff' ? false : undefined,
                };
              }),
            }
          : null,
      };
      QI = 0;
      paint();
    },
    signIn: function () {
      openSheet('email');
    },
    signOut: function () {
      openSheet('out');
    },
    repaint: paint,
    xfer: function (i, st) {
      var t = ME && ME.order && ME.order.tickets[i];
      if (t && XF[t.id]) {
        grp(i).forEach(function (j) {
          XF[ME.order.tickets[j].id].st = st;
        });
        paint();
      }
    } /* test: move a sent ticket to 'opened' or 'accepted' */,
  };
  /* a star or a year changes the app's state, not always its markup, so repaint after every app render too (the same hook 1990 uses) */
  var r0 = window.__render;
  if (typeof r0 === 'function')
    window.__render = function () {
      var o = r0.apply(this, arguments);
      if (document.getElementById('pk-acct')) later();
      return o;
    };
  /* the app re-renders its own markup and can empty these mounts; repaint whenever anything changes (cheap: a string compare) */
  new MutationObserver(function () {
    if (document.getElementById('pk-acct') || document.getElementById('pk-past')) later();
  }).observe(document.body, { childList: true, subtree: true });
  later(); /* site_qa-49: this file can arrive after the page is already drawn (coming from Watch or Lineup); nothing else may change then, so paint once now */
})();
