/* Map first-load softening: keep the iframe invisible (dark+thumb placeholder shows) until it has loaded */
(function(){try{var st=document.createElement('style');st.textContent='#pk-farmmap{background-color:#12160F}#pk-farmmap>iframe{transition:opacity .15s ease;background:#12160F}#pk-farmmap>iframe:not(.pk-ld){opacity:0}';document.head.appendChild(st);
function mark(f){if(f&&f.classList)f.classList.add('pk-ld')}
/* Nov 15 (speed): the map says when it is drawn; show the frame then (the load event waits for every icon and photo inside it) */
addEventListener('message',function(e){var m=e.data;if(!m||m.pkMap!=='ready')return;var f=document.querySelector('#pk-farmmap>iframe');if(f&&e.source===f.contentWindow)mark(f)});
document.addEventListener('load',function(e){var t=e.target;if(t&&t.tagName==='IFRAME'&&t.closest&&t.closest('#pk-farmmap'))setTimeout(function(){mark(t)},120)},true);
setInterval(function(){var f=document.querySelector('#pk-farmmap>iframe');if(!f||f.classList.contains('pk-ld'))return;if(!f.__t)f.__t=Date.now();if(Date.now()-f.__t>3500)mark(f)},500);
}catch(x){}})();
