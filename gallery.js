/* The Gallery tab: the scene at the top of the page becomes a red-curtained picture house showing the photo-booth strips as little films.
   scene.js calls S.house before it draws the shell, with a mirror ball hanging in place of the shell, throwing specks of light round the room. */
(function(){
"use strict";
var S=window.shell;if(!S||!S.gl)return;
var gl=S.gl,stage=document.querySelector(".stage"),spot=document.getElementById("spot"),REEL=[9,4,8,10,2,6,7],N=REEL.length,CUT={7:1},EACH=.85;     /* Lily's booth strips in playing order, the ring first: strip n is photos/reel/4n to 4n+3. CUT: how many to leave off the top of a strip. EACH is how long a picture stays up, in seconds */
var FS=`#version 300 es
precision highp float;out vec4 o;uniform vec2 R,Fc;uniform float T,K,Z,Ar;uniform vec4 B;uniform vec3 Bl;uniform sampler2D I;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=(gl_FragCoord.xy*2.-R)/R.y;float asp=R.x/R.y;vec2 b=B.zw,q=p-B.xy+(vec2(vn(vec2(T*9.,1.)),vn(vec2(T*8.,5.)))-.5)*.006,t=q/b;
  /* the picture, toned like an old print */
  vec2 k=Z>Ar?vec2(1.,Ar/Z):vec2(Z/Ar,1.),st=t*vec2(.5,-.5)*k+clamp(Fc,k*.5,1.-k*.5);vec3 ph=texture(I,st).rgb;
  ph=mix(ph,mix(vec3(.08,.015,.03),vec3(1.,.93,.86),smoothstep(.02,.95,dot(ph,vec3(.33,.55,.12)))),.62);
  ph*=.88+.16*vn(vec2(T*14.,2.));ph+=smoothstep(.0025,.0,abs(q.x-(h21(vec2(floor(T*7.),1.))-.5)*b.x*2.))*.22*step(.55,h21(vec2(floor(T*7.),2.)));ph*=1.-.21*dot(t,t);ph+=(h21(gl_FragCoord.xy+floor(T*18.)*7.)-.5)*.10;
  /* the curtain, closing in from both sides as the tab opens */
  float x=p.x+sin(p.y*2.2+T*.25)*.006,ff=.5+.5*sin(x*28.9+.4*sin(p.y*3.));float ed=length(max(abs(q)-b,0.));
  vec3 rm=mix(vec3(.05,.002,.014),vec3(.34,.014,.045),pow(ff,1.6))*(.34+.9*exp(-ed*3.2));rm*=1.-.45*smoothstep(-.55,-1.,p.y);
  rm+=vec3(1.,.72,.45)*smoothstep(.012,.0,abs(ed-.022))*.35;
  /* light off the mirror ball, going round the room */
  vec2 d=p-Bl.xy;float dl=length(d);vec2 g=vec2(d.x*6.2+T*.22,0.);g.y=d.y*6.2+.5*sin(floor(g.x)*2.4);vec2 id=floor(g),f=fract(g)-.5-.35*(vec2(h21(id),h21(id+5.))-.5);
  rm+=mix(vec3(1.,.90,.80),vec3(.55,.85,.90),step(.72,h21(id+9.)))*smoothstep(.15,.06,length(f*vec2(1.,1.25)))*step(.42,h21(id+3.))*(.20+.22*h21(id+2.))*smoothstep(Bl.z,Bl.z*1.6,dl);
  rm+=vec3(.9,.45,.45)*.10*exp(-dl*3.5);
  /* the cord it hangs by */
  rm=mix(rm,vec3(.62,.56,.52),smoothstep(.0032,.0014,abs(d.x))*step(Bl.z*.9,d.y)*(R.x>R.y*.8?1.:step(d.y,Bl.z*1.3)));
  float inb=max(abs(t.x)-1.,abs(t.y)-1.);vec3 c=mix(rm,ph*smoothstep(.55,1.,K),smoothstep(.004,-.004,inb));
  float a=smoothstep(0.,.10,abs(p.x)/asp-1.+K*1.12);o=vec4(c*a,a);}`;
var pr=null,u={},va,bad=false,k=0,last=0,at=0,n=0,m=0,mt=-9,shows=[],was=null,shape=0,down=null,T=0;
function here(){return document.body.dataset.tab==="gallery";}
function make(){pr=gl.createProgram();[[gl.VERTEX_SHADER,"#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}"],[gl.FRAGMENT_SHADER,FS]].forEach(function(s){var h=gl.createShader(s[0]);gl.shaderSource(h,s[1]);gl.compileShader(h);gl.attachShader(pr,h);});
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){bad=true;return;}["R","Fc","T","K","Z","Ar","B","Bl","I"].forEach(function(x){u[x]=gl.getUniformLocation(pr,x);});va=gl.createVertexArray();}
/* a film is fetched when it is about to be shown */
function film(i){i=(i%N+N)%N;var f=shows[i];if(f)return f;var c0=CUT[REEL[i]]||0;f=shows[i]={tx:[],ar:[],n:0,of:4-c0};for(var j=0;j<f.of;j++)(function(j){var im=new Image();im.decoding="async";
  im.onload=function(){var tx=f.tx[j]=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    [["WRAP_S","CLAMP_TO_EDGE"],["WRAP_T","CLAMP_TO_EDGE"],["MIN_FILTER","LINEAR_MIPMAP_LINEAR"],["MAG_FILTER","LINEAR"]].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,gl["TEXTURE_"+p[0]],gl[p[1]]);});gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);f.ar[j]=im.width/im.height;f.n++;S.redraw=true;S.wake();};
  im.src="photos/reel/"+(REEL[i]*4+c0+j)+".jpg";})(j);return f;}
function show(i){n=(i%N+N)%N;at=T;m=0;mt=-9;film(n);film(n+1);S.redraw=true;S.wake();}
/* draws the picture house: a dark room, and the curtain closing in round the screen */
S.house=function(now,W,H){
  var dt=Math.min(.05,(now-last)/1000);last=now;var calm=S.calm.matches,to=here()&&!S.on?1:0;if(!to)return false;if(bad)return false;if(!pr){make();if(bad)return false;}
  if(to&&!k){T=0;show(n);}T+=dt;k=calm?to:Math.max(0,Math.min(1,k+dt/.9));if(!k)return false;
  /* one picture after another, strip after strip, without a break. If the next strip has not arrived yet the last picture simply stays up */
  var f=film(n),j;
  if(f.n<f.of){at=T;f=was;j=f?f.of-1:0;}
  else if(T-mt<1.4||down&&down.far>8){j=((Math.floor(m)%f.of)+f.of)%f.of;at=T-j*EACH;}
  else{j=calm?0:Math.min(f.of-1,Math.floor((T-at)/EACH));if(!calm&&T-at>=EACH*f.of&&film(n+1).n===film(n+1).of){show(n+1);f=film(n);j=0;}}
  if(f)was=f;
  var ar=f?f.ar[j]:1.5,to1=Math.max(.95,Math.min(1.45,ar)),asp=W/H;shape=shape&&!calm&&k===1?shape+(to1-shape)*Math.min(1,dt*9):to1;
  var Z=shape,hh=Math.min(asp<.8?.62:.66,asp*.92/Z),cy=asp<.8?-.13:.0,sb=spot.getBoundingClientRect(),st1=stage.getBoundingClientRect();if(asp<.8)hh=Math.min(hh,.60);
  return {draw:function(){gl.useProgram(pr);gl.uniform2f(u.R,W,H);gl.uniform1f(u.T,calm?3:T);gl.uniform1f(u.K,k*k*(3-2*k));gl.uniform1f(u.Z,Z);gl.uniform1f(u.Ar,ar);gl.uniform2f(u.Fc,.5,ar<1?.36:.5);gl.uniform4f(u.B,0,cy,hh*Z,hh);gl.uniform3f(u.Bl,((sb.left+sb.width/2-st1.left)/st1.width*2-1)*asp,1-(sb.top+sb.height/2-st1.top)/st1.height*2,sb.width/st1.height*.95);
    gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,f?f.tx[j]:null);gl.uniform1i(u.I,6);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(va);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);}};
};
/* touch the picture for the next film, or drag to wind this one by hand */
stage.addEventListener("pointerdown",function(e){if(!here()||S.on||e.target.closest("button"))return;down={x:e.clientX,far:0};});
addEventListener("pointermove",function(e){if(!down)return;var d=e.clientX-down.x;down.x=e.clientX;down.far+=Math.abs(d);m-=d/42;if(down.far>8){mt=T;S.redraw=true;S.wake();}});
addEventListener("pointerup",function(){if(!down)return;var tap=down.far<=8;down=null;if(tap&&here()&&!S.on)show(n+1);});addEventListener("pointercancel",function(){down=null;});
addEventListener("keydown",function(e){if(!here()||S.on||e.altKey||e.metaKey||e.ctrlKey)return;if(e.key==="ArrowRight")show(n+1);else if(e.key==="ArrowLeft")show(n-1);});
document.querySelectorAll('a[href="#gallery"]').forEach(function(a){a.addEventListener("pointerenter",function(){film(n);});});
/* the first opening is made ready in a quiet moment */
addEventListener("load",function(){setTimeout(function early(){if(pr||bad)return;if(S.on||S.busy())return setTimeout(early,400);make();if(!bad)film(0);},2600);});
new MutationObserver(function(){if(!here())k=0;S.redraw=true;S.wake();}).observe(document.body,{attributes:true,attributeFilter:["data-tab"]});
})();
