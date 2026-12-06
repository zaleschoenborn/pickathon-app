/* Map warm-up (Nov 15, speed). Two steps so the map never queues behind Home's photos:
   1. the map page itself (small) is fetched 1.5 s after the site is built, so a tap on Places finds it saved;
   2. the big map picture waits for the load event (Home's own photos are done by then). Asking for it earlier made a tap on Places
      wait on that low-priority request: on a slow connection the map stayed blank for 20 s. */
(function(){var d=0,g=0;
function page(){if(d)return;d=1;setTimeout(function(){try{fetch('farmmap/lab-phone.html?embed=1').catch(function(){})}catch(e){}},1500)}
/* The pictures are warmed with fetch, never with an off-page Image: when the map opened while such an Image was still loading, the map's own
   picture waited on it and could stay blank until the 20 s safety timer (seen in the Safari engine). Skipped when the map is already open. */
function home(){return !location.hash.replace(/^#\/?/,'')}
var ac=null;
function pics(){if(g)return;g=1;(window.requestIdleCallback||function(f){setTimeout(f,1500)})(function(){try{if(!home())return;ac=window.AbortController?new AbortController():null;['farmmap/map.webp?v=36','farmmap/ic/atlas.webp?v=33'].forEach(function(u){fetch(u,ac?{signal:ac.signal}:undefined).then(function(r){return r.blob()}).catch(function(){})})}catch(e){}},{timeout:4000})}
/* leaving Home stops a warm-up that is still running, so the page being opened asks for its own files at full priority */
addEventListener('hashchange',function(){if(ac&&!home()){try{ac.abort()}catch(e){}ac=null}});
if(document.readyState!=='loading')page();else document.addEventListener('DOMContentLoaded',page);
/* Site Build Dec 6 (speed): the warm-up waits until the first screen has stopped downloading (no new file for 3 s, at most 20 s), so on a slow phone it never competes with Home's own photos and font; skipped in data-saver mode */function quiet(){var q=navigator.connection;if(q&&q.saveData)return;var n=-1,still=0,t0=Date.now(),tk=setInterval(function(){var c=performance.getEntriesByType('resource').length;still=c===n?still+1:0;n=c;if(still>=3||Date.now()-t0>20000){clearInterval(tk);pics()}},1000)}if(document.readyState==='complete')quiet();else addEventListener('load',quiet)})();