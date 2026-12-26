/* VIDEO CARD: the one card for a video or an act inside the player (Studio's component list, Dec 25). Owned by Design: Sitewide Rules.
   The look is the computer card's (Zale Dec 23 01:08) and Lineup & Watch's phone ending (Zale Dec 25 22:42): a 4:5 photo, words on its lower
   part ONCE, gold line, name, small line. Used by Up next and If you like. Nobody draws a second one.
     pkVideoCard({img, po, top, name, sub, cls})  returns a button; add 'now' to its class for the one playing, 'on' too while it is really playing (its bars move), 'was' for the one before.
   Its size comes from --vc-w on the row (default 42vw, 210px at most). */
(function () {
  var CSS = '.ds-epc.ds-epc{position:relative;box-sizing:border-box;flex:0 0 var(--vc-w,min(42vw,210px));aspect-ratio:4/5;margin:0;padding:0;border:0;border-radius:14px;overflow:hidden;background:var(--ds-bg-media);color:var(--ds-text);text-align:left;cursor:pointer;scroll-snap-align:start}' +
    '.ds-epc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ds-epc::before{content:"";position:absolute;inset:35% 0 0;z-index:1;background:linear-gradient(transparent,rgba(10,8,9,.88))}' +
    '.ds-epc.now::after{content:"";position:absolute;inset:0;z-index:3;border-radius:14px;box-shadow:inset 0 0 0 2px var(--ds-gold);pointer-events:none}.ds-epc.was img{filter:brightness(.62) saturate(.7)}' +
    '.ds-epc .tx{position:absolute;left:12px;right:10px;bottom:12px;z-index:2;display:flex;flex-direction:column;gap:5px}.ds-epc .tx i{font:800 14px/1.15 var(--ds-font);font-style:normal;letter-spacing:.04em;text-transform:uppercase;color:var(--ds-gold);text-shadow:0 1px 3px rgba(0,0,0,.9),0 0 12px rgba(0,0,0,.7)}.ds-epc .tx i:empty,.ds-epc .tx small:empty{display:none}' +
    '.ds-epc .tx b{font:400 18px/1.08 var(--ds-font-display);letter-spacing:.02em;text-transform:uppercase;overflow-wrap:anywhere}.ds-epc .tx small{font:500 14px/1.25 var(--ds-font);color:var(--ds-text-2)}' +
    /* the computer card's moving bars (Zale Dec 25 23:09): they move while it plays ('on') and stand still on pause */
    '.ds-epc.now .tx i::before{content:"";display:inline-block;width:14px;height:11px;margin-right:6px;vertical-align:-1px;background:linear-gradient(currentColor,currentColor) 0 100%/3px 60% no-repeat,linear-gradient(currentColor,currentColor) 5.5px 100%/3px 100% no-repeat,linear-gradient(currentColor,currentColor) 11px 100%/3px 45% no-repeat;filter:drop-shadow(0 1px 2px rgba(0,0,0,.8))}.ds-epc.now.on .tx i::before{animation:dsEpcB 1.1s ease-in-out infinite alternate}@keyframes dsEpcB{0%{background-size:3px 30%,3px 90%,3px 50%}50%{background-size:3px 90%,3px 40%,3px 100%}100%{background-size:3px 50%,3px 70%,3px 30%}}@media (prefers-reduced-motion:reduce){.ds-epc.now.on .tx i::before{animation:none}}' +
    '.ds-epc:focus-visible{outline:2px solid var(--ds-text);outline-offset:2px}';
  function put(t, c, x) { var e = document.createElement(t); if (c) e.className = c; e.textContent = x || ''; return e; }
  window.pkVideoCard = function (o) {
    if (!document.getElementById('ds-epc-css')) { var s = document.createElement('style'); s.id = 'ds-epc-css'; s.textContent = CSS; document.head.appendChild(s); }
    var b = document.createElement('button'), t = put('span', 'tx'); b.type = 'button'; b.className = 'ds-epc' + (o.cls ? ' ' + o.cls : '');
    if (o.img) { var m = document.createElement('img'); m.alt = ''; m.loading = 'lazy'; m.decoding = 'async'; m.style.objectPosition = o.po || '50% 35%'; m.src = o.img; b.appendChild(m); }
    t.appendChild(put('i', '', o.top)); t.appendChild(put('b', 'pkp-head', o.name)); t.appendChild(put('small', '', o.sub)); b.appendChild(t);
    return b;
  };
})();
