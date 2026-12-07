(function(){var mq=window.matchMedia?matchMedia('(min-width: 601px)'):null,rm=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null,hold=new WeakMap(),pos=new WeakMap(),hov=new WeakMap(),last=0;
function pause(b,ms){hold.set(b,performance.now()+ms)}
function rowOf(t){var w=t&&t.closest&&t.closest('.pk-bcw');return w?w.querySelector('.pk-bc'):null}
document.addEventListener('pointerdown',function(e){var b=rowOf(e.target);if(b)pause(b,8000)},true);
document.addEventListener('scroll',function(e){var b=e.target;if(b&&b.classList&&b.classList.contains('pk-bc'))b.__sa=performance.now()},{capture:true,passive:true});
document.addEventListener('touchstart',function(e){var b=rowOf(e.target);if(b)b.__tt=1},{capture:true,passive:true});
document.addEventListener('touchend',function(e){var b=rowOf(e.target);if(b){b.__tt=0;b.__sa=performance.now()}},{capture:true,passive:true});
document.addEventListener('touchcancel',function(e){var b=rowOf(e.target);if(b)b.__tt=0},{capture:true,passive:true});
document.addEventListener('wheel',function(e){var b=rowOf(e.target);if(b)pause(b,8000)},{capture:true,passive:true});
document.addEventListener('mousemove',function(e){var b=rowOf(e.target);if(b){var r=b.getBoundingClientRect();hov.set(b,(e.clientX-r.left)/Math.max(1,r.width))}},{capture:true,passive:true});
document.addEventListener('mouseout',function(e){var b=rowOf(e.target);if(!b)return;var n=e.relatedTarget,w=e.target.closest('.pk-bcw');if(!(n&&n.closest&&n.closest('.pk-bcw')===w))hov.delete(b)},{capture:true,passive:true});
document.addEventListener('click',function(e){var btn=e.target.closest&&e.target.closest('.pk-bcnav button');if(!btn)return;var b=rowOf(btn);if(!b)return;e.stopPropagation();e.preventDefault();var half=b.scrollWidth/2,c=b.firstElementChild,step=c?c.getBoundingClientRect().width+12:b.clientWidth*.8,dir=btn.matches(':first-of-type')?-1:1;if(dir<0&&b.scrollLeft<step+2){b.scrollLeft+=half}b.scrollBy({left:dir*step,behavior:'smooth'});pause(b,6000);pos.delete(b)},true);
/* Site Build Dec 6 (speed, Zale: "a responsive app"): this used to run every frame on every page, phones included, measuring every band row.
   Now: phones (where rows don't drift) have no frame loop: the endless wrap happens when a swipe settles. On desktop only rows on screen
   drift (an IntersectionObserver says which), and the loop stops when none is on screen. What you see is unchanged. */
function wrap(b){if(!b.isConnected||b.__tt)return;var half=b.scrollWidth/2;if(half>b.clientWidth&&b.scrollLeft>=half){b.scrollLeft-=half;pos.delete(b)}}
var wt=new WeakMap();
function settle(b){clearTimeout(wt.get(b));wt.set(b,setTimeout(function(){if(!(rm&&rm.matches))wrap(b)},200))}
document.addEventListener('scroll',function(e){var b=e.target;if(b&&b.classList&&b.classList.contains('pk-bc'))settle(b)},{capture:true,passive:true});
document.addEventListener('touchend',function(e){var b=rowOf(e.target);if(b)settle(b)},{capture:true,passive:true});
var vis=new Set(),seen=new WeakSet(),run=false,io=window.IntersectionObserver?new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting)vis.add(x.target);else vis.delete(x.target)});start()}):null;
function find(){if(!io)return;document.querySelectorAll('.pk-bc').forEach(function(b){if(!seen.has(b)){seen.add(b);io.observe(b)}});vis.forEach(function(b){if(!b.isConnected)vis.delete(b)})}
function start(){if(!run&&vis.size&&mq&&mq.matches&&!(rm&&rm.matches)){run=true;last=0;requestAnimationFrame(tick)}}
function tick(t){var dt=last?Math.min(64,t-last):16;last=t;
if(!vis.size||!(mq&&mq.matches)||(rm&&rm.matches)){run=false;return}
vis.forEach(function(b){if(!b.isConnected){vis.delete(b);return}var half=b.scrollWidth/2;if(half<=b.clientWidth)return;if(b.scrollLeft>=half&&t-(b.__sa||0)>180&&!b.__tt)b.scrollLeft-=half;if((hold.get(b)||0)>t){pos.delete(b);return}var p=pos.has(b)?pos.get(b):b.scrollLeft;var f=hov.get(b),v=0.03;if(f!=null){var d=f-0.5,a=Math.abs(d),z=1/6;if(a<=z){v=0}else{var q=Math.min(1,(a-z)/(0.5-z));v=(d<0?-1:1)*(0.05+Math.pow(q,1.6)*0.7)}}p+=dt*v;if(p>=half)p-=half;if(p<0)p+=half;pos.set(b,p);b.scrollLeft=p});
requestAnimationFrame(tick)}
find();setInterval(find,1000);if(mq&&mq.addEventListener)mq.addEventListener('change',start);})();