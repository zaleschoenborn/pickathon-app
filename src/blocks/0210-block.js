
(function(){if(!window.matchMedia||!window.matchMedia('(hover:hover)').matches)return;var cur=null;
function set(el,r){try{var t=el.querySelector('.pk-brl-t');if(!t||!t.getAnimations)return;t.getAnimations().forEach(function(a){a.updatePlaybackRate(r)})}catch(e){}}
function rate(x){var t=(x-0.5)*2,dz=0.14;if(Math.abs(t)<dz)return 0.35;var m=(Math.abs(t)-dz)/(1-dz);return t>0?0.35+m*1.9:0.35-m*1.9}
document.addEventListener('mousemove',function(e){var el=e.target&&e.target.closest?e.target.closest('.pk-brl'):null;
if(el){var r=el.getBoundingClientRect();set(el,rate((e.clientX-r.left)/r.width));cur=el}else if(cur){set(cur,1);cur=null}},{passive:true});
document.addEventListener('mouseleave',function(){if(cur){set(cur,1);cur=null}});})();
