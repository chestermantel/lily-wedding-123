/* The Gallery tab: the scene at the top of the page becomes a red-curtained picture house showing the photo-booth strips as little films.
   scene.js calls S.house before it draws the shell, so the shell goes on floating in front of the screen (and still opens the journey). */
(function(){
"use strict";
var S=window.shell;if(!S||!S.gl)return;
var gl=S.gl,stage=document.querySelector(".stage"),FILMS=[4,5,0,7,2,6,8,3,9,10],P=window.PHOTOS;     /* four photos to a film: film n is photos/big/4n to 4n+3 */
var FS=`#version 300 es
precision highp float;out vec4 o;uniform vec2 R,Fc;uniform float T,K,Q,Z,Ar;uniform vec4 B;uniform sampler2D I;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=(gl_FragCoord.xy*2.-R)/R.y;float asp=R.x/R.y;vec2 b=B.zw,q=p-B.xy+(vec2(vn(vec2(T*9.,1.)),vn(vec2(T*8.,5.)))-.5)*.006,t=q/b;
  /* the picture, toned like an old print; Q is the leader counting in */
  vec2 k=Z>Ar?vec2(1.,Ar/Z):vec2(Z/Ar,1.),st=t*vec2(.5,-.5)*k+clamp(Fc,k*.5,1.-k*.5);vec3 ph=texture(I,st).rgb;
  ph=mix(ph,mix(vec3(.08,.015,.03),vec3(1.,.93,.86),smoothstep(.02,.95,dot(ph,vec3(.33,.55,.12)))),.62);
  float rr=length(q/b.y),sw=fract(Q*3.),aa=fract(atan(q.x,q.y)/6.28318+1.);vec3 ld=mix(vec3(.80,.72,.68),vec3(.62,.54,.52),step(aa,sw));
  ld*=1.-.75*min(1.,smoothstep(.012,.004,abs(rr-.80))+smoothstep(.012,.004,abs(rr-.68))+smoothstep(.008,.002,abs(q.x))+smoothstep(.008,.002,abs(q.y)));
  vec2 h=vec2(abs(q.x),q.y+.14)/(b.y*.44);float hh=h.x+h.y>1.?length(h-vec2(.25,.75))-.35355:sqrt(min(dot(h-vec2(0.,1.),h-vec2(0.,1.)),dot(h-.5*max(h.x+h.y,0.),h-.5*max(h.x+h.y,0.))))*sign(h.x-h.y);
  ld=mix(ld,vec3(.36,.02,.07),smoothstep(.01,.0,hh));ph=mix(ld,ph,step(.999,Q));
  ph*=.88+.16*vn(vec2(T*14.,2.));ph+=smoothstep(.0025,.0,abs(q.x-(h21(vec2(floor(T*7.),1.))-.5)*b.x*2.))*.22*step(.55,h21(vec2(floor(T*7.),2.)));ph*=1.-.21*dot(t,t);ph+=(h21(gl_FragCoord.xy+floor(T*18.)*7.)-.5)*.10;
  /* the curtain, closing in from both sides as the tab opens */
  float x=p.x+sin(p.y*2.2+T*.25)*.006,ff=.5+.5*sin(x*28.9+.4*sin(p.y*3.));float ed=length(max(abs(q)-b,0.));
  vec3 rm=mix(vec3(.05,.002,.014),vec3(.34,.014,.045),pow(ff,1.6))*(.34+.9*exp(-ed*3.2));rm*=1.-.45*smoothstep(-.55,-1.,p.y);
  rm+=vec3(1.,.72,.45)*smoothstep(.012,.0,abs(ed-.022))*.35;
  float inb=max(abs(t.x)-1.,abs(t.y)-1.);vec3 c=mix(rm,ph*smoothstep(.55,1.,K),smoothstep(.004,-.004,inb));
  float a=smoothstep(0.,.10,abs(p.x)/asp-1.+K*1.12);o=vec4(c*a,a);}`;
var pr=null,u={},va,bad=false,k=0,last=0,at=0,n=0,m=0,mt=-9,shows=[],down=null,T=0;
function here(){return document.body.dataset.tab==="gallery";}
function make(){pr=gl.createProgram();[[gl.VERTEX_SHADER,"#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}"],[gl.FRAGMENT_SHADER,FS]].forEach(function(s){var h=gl.createShader(s[0]);gl.shaderSource(h,s[1]);gl.compileShader(h);gl.attachShader(pr,h);});
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){bad=true;return;}["R","Fc","T","K","Q","Z","Ar","B","I"].forEach(function(x){u[x]=gl.getUniformLocation(pr,x);});va=gl.createVertexArray();}
/* a film is fetched when it is about to be shown */
function film(i){i=(i%FILMS.length+FILMS.length)%FILMS.length;var f=shows[i];if(f)return f;f=shows[i]={tx:[],n:0};for(var j=0;j<4;j++)(function(j){var im=new Image();im.decoding="async";
  im.onload=function(){var tx=f.tx[j]=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    [["WRAP_S","CLAMP_TO_EDGE"],["WRAP_T","CLAMP_TO_EDGE"],["MIN_FILTER","LINEAR_MIPMAP_LINEAR"],["MAG_FILTER","LINEAR"]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,gl["TEXTURE_"+p[0]],gl[p[1]]);});gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);f.n++;S.redraw=true;S.wake();};
  im.src="photos/big/"+(FILMS[i]*4+j)+".jpg";})(j);return f;}
function show(i){n=(i%FILMS.length+FILMS.length)%FILMS.length;at=T;m=0;mt=-9;film(n);film(n+1);S.redraw=true;S.wake();}
/* true while the curtain covers the whole view, so the sky behind it need not be drawn */
S.house=function(now,W,H){
  var dt=Math.min(.05,(now-last)/1000);last=now;var calm=S.calm.matches,to=here()&&!S.on?1:0;if(!to&&k<=0)return false;if(bad)return false;if(!pr){make();if(bad)return false;}
  if(to&&!k){T=0;show(n);}T+=dt;k=calm?to:Math.max(0,Math.min(1,k+(to?dt/1.0:-dt/.45)));if(!k)return false;
  var f=film(n),a=T-at-(k<1?9:0)*0-(n===0&&T<3?.8:0),Q,j;
  if(f.n<4){Q=Math.min(.99,Math.max(0,a/1.5));at=Math.max(at,T-1.5);j=0;}
  else{Q=calm?1:a<1.5?Math.max(0,a/1.5)*.998:1;j=a<1.5?0:[0,1,2,3,3,2,1][Math.floor((a-1.5)*3.1)%7];if(calm)j=0;if(T-mt<1.4||down&&down.far>8){Q=1;j=((Math.floor(m)%4)+4)%4;at=T-1.5;}else if(a>8.5&&!calm&&!S.held)show(n+1);}
  var I=P.info[FILMS[n]*4+j],asp=W/H,ar=I[0],Z=Math.max(.95,Math.min(1.45,ar)),hh=Math.min(asp<.8?.62:.66,asp*.92/Z),cy=asp<.8?.10:.05;
  return {over:k>=.95,draw:function(){gl.useProgram(pr);gl.uniform2f(u.R,W,H);gl.uniform1f(u.T,calm?3:T);gl.uniform1f(u.K,k*k*(3-2*k));gl.uniform1f(u.Q,Q);gl.uniform1f(u.Z,Z);gl.uniform1f(u.Ar,ar);gl.uniform2f(u.Fc,I[1],I[2]);gl.uniform4f(u.B,0,cy,hh*Z,hh);
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,f.tx[j]||null);gl.uniform1i(u.I,6);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(va);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);}};
};
/* touch the picture for the next film, or drag to wind this one by hand */
stage.addEventListener("pointerdown",function(e){if(!here()||S.on||e.target.closest("button"))return;down={x:e.clientX,far:0};});
addEventListener("pointermove",function(e){if(!down)return;var d=e.clientX-down.x;down.x=e.clientX;down.far+=Math.abs(d);m-=d/42;if(down.far>8){mt=T;S.redraw=true;S.wake();}});
addEventListener("pointerup",function(){if(!down)return;var tap=down.far<=8;down=null;if(tap&&here()&&!S.on)show(n+1);});addEventListener("pointercancel",function(){down=null;});
document.getElementById("reelBack").addEventListener("click",function(){show(n-1);});document.getElementById("reelNext").addEventListener("click",function(){show(n+1);});
addEventListener("keydown",function(e){if(!here()||S.on||e.altKey||e.metaKey||e.ctrlKey)return;if(e.key==="ArrowRight")show(n+1);else if(e.key==="ArrowLeft")show(n-1);});
document.querySelectorAll('a[href="#gallery"]').forEach(function(a){a.addEventListener("pointerenter",function(){film(n);});});
new MutationObserver(function(){S.redraw=true;S.wake();}).observe(document.body,{attributes:true,attributeFilter:["data-tab"]});
})();
