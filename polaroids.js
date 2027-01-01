/* The Gallery's polaroids: they hang from a string of lights and swing when something brushes past them.
   The pictures and the string are plain HTML and CSS; this only adds the bulbs and the swinging, and it rests whenever nothing is moving. */
(function(){
"use strict";
var wall=document.getElementById("wall");if(!wall)return;
var calm=matchMedia("(prefers-reduced-motion: reduce)"),hung=[].map.call(wall.children,function(li,i){
  for(var k=0;k<6;k++){var t=(k+.5)/6,b=document.createElement("i");b.className="bulb";b.style.left=t*100+"%";b.style.setProperty("--t",4*t*(1-t));b.style.setProperty("--d",-((i*6+k)*1.7%5)+"s");b.style.setProperty("--r",(t-.5)*-46+"deg");li.append(b);}
  return {el:li.querySelector(".swing"),li:li,a:0,v:0,k:17+i*1.7%5};}),raf=0,last=0,held=null;
function step(now){var dt=Math.min(.032,(now-last)/1000||.016),moving=false;last=now;
  hung.forEach(function(h){if(h===held){moving=true;h.a+=(h.to-h.a)*Math.min(1,dt*14);h.v=(h.to-h.a)*6;}
    else if(h.a||h.v){h.v+=(-h.k*h.a-1.15*h.v)*dt;h.a+=h.v*dt;if(Math.abs(h.a)<.04&&Math.abs(h.v)<.15)h.a=h.v=0;else moving=true;}
    h.el.style.transform="rotate("+h.a.toFixed(3)+"deg)";});
  raf=moving?requestAnimationFrame(step):0;}
function go(){if(!raf&&!calm.matches){last=performance.now();raf=requestAnimationFrame(step);}}
function push(h,v){h.v=Math.max(-75,Math.min(75,h.v+v));go();}
hung.forEach(function(h){
  h.el.addEventListener("pointermove",function(e){if(e.pointerType==="mouse"&&!held)push(h,-e.movementX*1.1);});
  h.el.addEventListener("pointerdown",function(e){if(e.button)return;held=h;h.to=h.a;h.x=e.clientX;h.from=h.a;h.far=0;go();});});
addEventListener("pointermove",function(e){if(!held)return;var d=e.clientX-held.x;held.far=Math.max(held.far,Math.abs(d));held.to=Math.max(-32,Math.min(32,held.from-d*.14));});
function drop(e){var h=held;if(!h)return;held=null;if(h.far<5&&e.type==="pointerup"){var r=h.li.getBoundingClientRect();push(h,e.clientX<r.left+r.width/2?-46:46);}go();}
addEventListener("pointerup",drop);addEventListener("pointercancel",drop);
/* scrolling past stirs them a little */
var was=scrollY;addEventListener("scroll",function(){var d=scrollY-was;was=scrollY;if(document.body.dataset.tab!=="gallery"||Math.abs(d)>400)return;
  hung.forEach(function(h,i){if(Math.abs(h.v)<14){h.v+=(i%2?1:-1)*Math.min(5,Math.abs(d)*.16);}});go();},{passive:true});
})();
