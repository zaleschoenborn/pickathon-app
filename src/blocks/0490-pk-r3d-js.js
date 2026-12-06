
(function () {
  function A() { return window.__pkApp; }
  function home(r) { var a = A(); if (!a) return; try { a.state.tmY = ''; } catch (e) {} a.go(r); }
  setInterval(function () {
    var m = document.querySelector('.pk-yp-mount[data-y]'), art = m && m.parentElement, y = m && m.getAttribute('data-y');
    if (!art || art.offsetParent === null) return;
    /* B3: on wide screens the photo reel comes straight under the masthead and the breakout panel follows it, so a photo is in the first screen */
    var tn = art.querySelector(':scope>.pk-tn'), rl = art.querySelector(':scope>#pk-yh-reel'), wide = window.innerWidth >= 1000;
    if (tn && rl) { var after = !!(rl.compareDocumentPosition(tn) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (!after) art.insertBefore(tn, rl.nextSibling); }   /* Years A: photo first on phone too */
    /* B4: the badge goes to the top corner on the far side of the photo's subject (its focus point) */
    if (rl && window.innerWidth >= 1200 || document.querySelector('#pk-yh-reel.pk-yfull')) [].forEach.call(document.querySelectorAll('#pk-yh-reel .pk-rs'), function (f) {
      if (f.__tlk) return; var im = f.querySelector('img:not(.pk-tl):not(.pk-rhi)'); if (!im || !im.complete) return;
      var x = parseFloat((getComputedStyle(im).objectPosition || '50%').split(' ')[0]); f.classList.toggle('pk-tl-l', x > 55); f.__tlk = 1; });
    /* B6: years before 2020 end with a quiet way forward to today's neighborhoods and 2027 */
    var nw = art.querySelector(':scope>.pk-now');
    if (+y >= 2020) { if (nw) nw.remove(); return; }
    if (!nw) { nw = document.createElement('section'); nw.className = 'pk-now'; nw.setAttribute('aria-label', 'Pickathon now');
      nw.innerHTML = '<p class="pk-now-k">Pickathon now</p><h2 class="pk-now-h">Today it’s a city of neighborhoods</h2><p class="pk-now-p">Since 2022, Pendarvis Farm fills with twenty neighborhoods built by hand for one weekend. Pickathon 2027 is Aug 5–8, with gates open Wednesday, Aug 4.</p><div class="pk-now-b"><button type="button" class="pk-now-go pk-now-hd">Explore the neighborhoods</button><button type="button" class="pk-now-go pk-now-27">See Pickathon 2027 →</button></div>';
      nw.querySelector('.pk-now-hd').onclick = function () { home('hoods'); }; nw.querySelector('.pk-now-27').onclick = function () { home('lineup'); }; }
    if (art.lastElementChild !== nw) art.appendChild(nw);
  }, 400);
})();
