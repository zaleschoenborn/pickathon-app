/* COVER TEMPLATE, stage 1 (Zale Dec 23 12:15 to 13:42; checklist work/design_studio/cover_build_checklist_dec23_draft1.md; owned by Design: Sitewide Rules).
   One cover for the 2027 Lineup, past summers, series and artists. This file layers the Dec 23 decisions on ONE LOCK (0015 phone, 0017 computer).
   A4: nothing dark lies over the cover photo. The photo stays crisp; letters carry their own tight shadow. The panel's dim (.s1dim) is not a wash:
       it is 0 at rest and only rises while the sheet is pulled up, so it stays. */
(function () {
  if (!window.__S1) return;
  var TS = '0 1px 2px rgba(0,0,0,.95),0 0 5px rgba(0,0,0,.8),0 0 11px rgba(0,0,0,.55)';
  var CSS =
    /* phone and computer: the cover's own washes are off */
    '.s1op.cv .ss-fd:not(#z#z#z),.s1op.cv .sx-glfd:not(#z#z#z),.s1op.cv .gl-scrim:not(#z#z#z),.s1op.cv .sx-glsc:not(#z#z#z),' +
    '.d1op.cv .ss-fd:not(#z#z#z),.d1op.cv .sx-glfd:not(#z#z#z),.d1op.cv .gl-scrim:not(#z#z#z),.d1op.cv .sx-glsc:not(#z#z#z){background:none!important;display:none!important}' +
    /* every word on the cover photo reads on its own */
    '.s1op.cv .ss-r .ssn:not(#z#z),.d1op.cv .ss-r .ssn:not(#z#z),.s1op.cv .gl-on:not(#z#z),.d1op.cv .gl-on:not(#z#z),.s1op.cv .sx-glon:not(#z#z),.d1op.cv .sx-glon:not(#z#z){text-shadow:' + TS + '!important}' +
    '.s1c.cv>.cvk:not(#z#z),.s1c.cv>.cvh:not(#z#z),.d1c.cv .cvk:not(#z#z),.d1c.cv .cvh:not(#z#z){text-shadow:' + TS + '!important}';
  /* the cover is drawn inside the page's own root (.lx-host), so the rules go there; written once per root, nothing is written again at rest */
  function put(R) { if (!R || (R.getElementById && R.getElementById('pk-cover-template-css'))) return; var st = document.createElement('style'); st.id = 'pk-cover-template-css'; st.textContent = CSS; (R.head || R).appendChild(st); }
  function pass() { put(document); var hs = document.querySelectorAll('.lx-host'); for (var i = 0; i < hs.length; i++) if (hs[i].shadowRoot) put(hs[i].shadowRoot); }
  pass(); setInterval(pass, 700);
})();
