/* Inside the shell: the engine. scenes.js holds the places it can take you.
   One troupe of cards (photos that can bend, flutter, fold, or turn into pearls, fish, wings and shells) moves through every scene.
   Behind it runs a "world": the sea, deep water, space, a tunnel, a kaleidoscope, and so on. */
(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var kiss=$("kiss");kiss.addEventListener("click",function(){kiss.setAttribute("aria-pressed",kiss.getAttribute("aria-pressed")!=="true");});
var S=window.shell,root=document.documentElement,spot=$("spot");
if(!S||!S.gl){spot.disabled=true;return;}
var gl=S.gl,stage=document.querySelector(".stage"),ui=$("trip"),flashEl=$("flash");
function calm(){return S.calm.matches;}

/* ---- the library: [shape, where the faces are]. 0-43 photo-booth frames (strips of four), 44-85 everything else ---- */
var INFO=window.PHOTOS.info,CAST=window.PHOTOS.cast;
var NP=INFO.length,BOOTH=window.PHOTOS.booth,PER=28,got=new Uint8Array(NP),ready=0,loading=false,small=null,bigT=null,BIG=6,BS=innerWidth<700?640:1024,bigOf={},bigUse=[],V="?v=3";
function arr(unit,size,n){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.floor(Math.log2(size))+1,gl.RGBA8,size,size,n);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  var af=gl.getExtension("EXT_texture_filter_anisotropic");if(af)gl.texParameterf(gl.TEXTURE_2D_ARRAY,af.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.activeTexture(gl.TEXTURE0);return t;}
function put3(unit,layer,size,src){gl.activeTexture(gl.TEXTURE0+unit);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,layer,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.activeTexture(gl.TEXTURE0);}
function mips(unit){gl.activeTexture(gl.TEXTURE0+unit);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.activeTexture(gl.TEXTURE0);}
function load(){if(loading)return;loading=true;build();load3();var c=innerWidth<700?256:384;small=arr(1,c,NP);bigT=arr(2,BS,BIG);paintSprites();
  var cv=document.createElement("canvas"),x=cv.getContext("2d",{willReadFrequently:true});cv.width=cv.height=c;
  (function sheet(n){if((n-1)*PER>=NP)return;var im=new Image();im.onerror=function(){sheet(n+1);};im.onload=function(){var k=(n-1)*PER,from=k,end=Math.min(NP,n*PER);
    (function some(){for(var j=0;j<3&&k<end;j++,k++){var q=k-from;x.drawImage(im,q%7*512,(q/7|0)*512,512,512,0,0,c,c);put3(1,k,c,cv);}
      if(k<end)return setTimeout(some,8);
      mips(1);for(j=from;j<end;j++)got[j]=1;ready=1;sheet(n+1);})();};im.src="photos/all-"+n+".jpg"+V;})(1);}
/* a sharper copy of a photo, fetched only when it is about to be shown large */
var bigWait={},bigCv=null;
function sharp(i){if(i in bigOf){bigUse[bigOf[i]]=T;return bigOf[i];}if(bigWait[i]||!bigT)return -1;bigWait[i]=1;
  var im=new Image();im.onload=function(){delete bigWait[i];var s=-1,k,old=1e9;for(k=0;k<BIG;k++){if(bigUse[k]===undefined){s=k;break;}if(bigUse[k]<old){old=bigUse[k];s=k;}}
    for(k in bigOf)if(bigOf[k]===s)delete bigOf[k];if(!bigCv){bigCv=document.createElement("canvas");bigCv.width=bigCv.height=BS;}var x=bigCv.getContext("2d");x.drawImage(im,0,0,BS,BS);put3(2,s,BS,bigCv);mips(2);bigOf[i]=s;bigUse[s]=T;};
  im.onerror=function(){delete bigWait[i];};im.src="photos/big/"+i+".jpg"+V;return -1;}
function pool(kind){var a=[],i;if(CAST[kind]){a=CAST[kind].filter(function(i){return got[i];});if(a.length)return a;}for(i=0;i<NP;i++)if(got[i]&&(kind==="booth"?i<BOOTH:kind==="other"?i>=BOOTH:true))a.push(i);if(!a.length)for(i=0;i<NP;i++)if(got[i]||!ready)a.push(i);return a;}
function shuffle(a){for(var i=a.length;i>1;){var j=Math.random()*i--|0,t=a[i];a[i]=a[j];a[j]=t;}return a;}
var bag=[],bagKind="";
function draw1(kind){kind=kind||"all";if(!bag.length||bagKind!==kind){bag=shuffle(pool(kind));bagKind=kind;}return bag.pop();}

/* ---- the shaders are big, so they are compiled quietly in the background and picked up when they are done ---- */
var progs=[],built=false,building=false,want=false,KP=gl.getExtension("KHR_parallel_shader_compile");
function mk(v,f){var o={u:{},v:v,f:f};progs.push(o);return o;}
function build(){if(building)return;building=true;progs.forEach(function(o){function sh(ty,s){var x=gl.createShader(ty);gl.shaderSource(x,"#version 300 es\nprecision highp float;\n"+s);gl.compileShader(x);gl.attachShader(o.p,x);return x;}o.p=gl.createProgram();o.s=[sh(gl.VERTEX_SHADER,o.v),sh(gl.FRAGMENT_SHADER,o.f)];gl.bindAttribLocation(o.p,0,"a");gl.linkProgram(o.p);});
  (function wait(){if(KP&&!progs.every(function(o){return gl.getProgramParameter(o.p,KP.COMPLETION_STATUS_KHR);}))return setTimeout(wait,60);
    progs.forEach(function(o){if(!gl.getProgramParameter(o.p,gl.LINK_STATUS))throw Error((gl.getShaderInfoLog(o.s[1])||"")+gl.getProgramInfoLog(o.p));for(var n=gl.getProgramParameter(o.p,gl.ACTIVE_UNIFORMS),i=0;i<n;i++){var a=gl.getActiveUniform(o.p,i);o.u[a.name]=gl.getUniformLocation(o.p,a.name);}});
    [pc,pw,pm].forEach(function(p){gl.useProgram(p.p);gl.uniform3fv(p.u["I[0]"],infoF);gl.uniform1i(p.u.A,1);gl.uniform1i(p.u.G,2);});gl.uniform1i(pw.u.U,3);gl.useProgram(pc.p);gl.uniform1i(pc.u.J,4);built=true;S.redraw=true;S.wake();if(want){want=false;start();}})();}

/* ---- cards ---- */
var pc=mk(`in vec2 a;layout(location=1)in vec4 i0;layout(location=2)in vec4 q;layout(location=3)in vec4 i2;layout(location=4)in vec4 i3;layout(location=5)in vec4 i4;layout(location=6)in vec4 i5;layout(location=7)in vec4 i6;
uniform vec2 V;uniform float K;uniform vec4 Cq;uniform vec3 Ct;out vec2 u;out vec3 n,P;flat out vec4 g,h,s,x;flat out float L,df;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){u=a;vec2 hs=i2.xy*.5;vec3 l=vec3(a*hs,0.);float ph=i5.z;
  if(i6.w!=0.){float r=min(1.,dot(a,a));l.z+=i6.w*hs.x*sqrt(1.-r*.96);l.xy*=1.-.18*abs(i6.w)*(1.-r);}
  if(i6.y!=0.){l.z+=i6.y*hs.x*(sin(a.x*2.6-ph)*(.35+.65*(.5-.5*a.x))+.35*sin(a.y*2.1+ph*.7+a.x));}
  if(i6.z!=0.){float s1=sign(a.x);l.x=a.x*hs.x*cos(i6.z);l.z+=abs(a.x)*hs.x*sin(i6.z);}
  if(i6.x!=0.){float R=i2.y/i6.x,an=l.y/R;l=vec3(l.x,sin(an)*(R-l.z),R-cos(an)*(R-l.z));}
  vec3 p=rot(Cq,i0.xyz+rot(q,l))+Ct;n=rot(Cq,rot(q,vec3(0,0,1)));P=vec3(p.xy,p.z-K);L=i0.w;g=i2;h=i3;s=i4;x=i5;df=abs(i6.x)+abs(i6.y)+abs(i6.z)+abs(i6.w);
  float cw=max((K-p.z)/K,.02);gl_Position=vec4(p.xy*2./V,(cw*8.02-.32)/7.98,cw);}`,S.REF+`
precision highp sampler2DArray;uniform sampler2DArray A,G;uniform float Y;uniform vec3 I[${NP}];in vec2 u;in vec3 n,P;flat in vec4 g,h,s,x;flat in float L,df;out vec4 o;uniform sampler2DArray J;uniform float Tm;
vec3 pic(float ly,float big,vec2 t,float ca){vec3 f=I[int(ly+.5)];vec2 k=ca>f.x?vec2(1.,f.x/ca):vec2(ca/f.x,1.);vec2 st=t*vec2(.5,-.5)*k+clamp(f.yz,k*.5,1.-k*.5);
  return big>=0.?texture(G,vec3(st,big)).rgb:texture(A,vec3(st,ly)).rgb;}
float shape(vec2 w,float m){ /* below 0 is inside */
  if(m<1.5)return length(w)-1.;
  if(m<2.5){vec2 b=(w-vec2(.22,0.))/vec2(.76,.60);float body=length(b)-1.;vec2 t=w-vec2(-.42,0.);float tail=max(abs(t.y)-(.06-t.x*1.35),max(-t.x-.56+.20*cos(t.y*2.4),t.x));return min(body*.6,tail*.6);}
  if(m<3.5){vec2 q=vec2(abs(w.x),w.y);float up=length((q-vec2(.50,.36))*mat2(.86,.5,-.5,.86)/vec2(.60,.46))-1.,lo=length((q-vec2(.38,-.46))*mat2(.8,-.6,.6,.8)/vec2(.46,.36))-1.;return min(up,lo)*.45;}
  if(m<4.5){vec2 q=w-vec2(0.,-.94);float a=atan(q.x,q.y),r=length(q);return max(r-(1.62+.075*abs(cos(a*5.2)))*pow(max(cos(a*.86),.0),.42),abs(a)-1.32)*.6;}
  vec2 q=w;q.y+=.0;float t=abs(q.x)/max(.0001,.78*pow(max(0.,(q.y+1.)*.5),.55)*pow(max(0.,1.-pow((q.y+1.)*.5,3.)),.5));return (t-1.)*.35;}
vec3 glit(vec3 N,vec2 c,vec3 v){float a=h21(c),b=h21(c+7.3);vec3 m=world(reflect(v,normalize(N+vec3(a-.5,b-.5,0.)*.38)));return m*vec3(.98,.95,.95)+.03+vec3(1.,.93,.88)*smoothstep(.93,1.,.5+.5*sin(Tm*(.8+a)+b*40.))*.55;}
float cap(vec2 p,vec2 a,vec2 b,float r1,float r2){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t)-mix(r1,r2,t);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 dr(float a){return vec2(sin(a),cos(a));}
float man(vec2 p,float a,float st,out float gown){ /* someone dancing */
  float f=step(.45,fract(st*7.13)),up=fract(st*3.7),b=abs(sin(a));vec2 hip=vec2(.055*sin(a),-.05+.025*b),ch=hip+vec2(.05*sin(a+.7),.33),hd=ch+vec2(.035*sin(a+1.2),.245);
  float d=sm(cap(p,hip,ch,mix(.105,.075,f),mix(.135,.10,f)),cap(p,ch+vec2(0.,.07),hd,.045,.04),.05);
  d=sm(d,length((p-hd)*vec2(1.16,1.))-.080,.03);if(f>.5){d=sm(d,length(p-hd-vec2(-.045+.03*sin(a),.02))-.092,.03);if(fract(st*11.)>.5)d=sm(d,cap(p,hd+vec2(-.05,0.),hd+vec2(-.10-.06*sin(a+.5),-.22),.07,.03),.05);}
  float s1=mix(1.3,.35,step(.35,up))+.35*sin(a+st*9.),s2=mix(2.3,.75,step(.55,up))+.45*sin(a*1.+st*5.+1.5);
  vec2 A=ch+vec2(.105,.06),B=ch+vec2(-.105,.06),e=A+.20*dr(s1+.35),g=B+.20*dr(-s2-.35);d=sm(d,cap(p,A,e,.042,.032),.05);d=sm(d,cap(p,e,e+.20*dr(s1-.75+.4*sin(a*2.)),.032,.022),.02);d=sm(d,cap(p,B,g,.042,.032),.05);d=sm(d,cap(p,g,g+.20*dr(-s2+.9+.35*sin(a+2.)),.032,.022),.02);
  vec2 k1=hip+vec2(.10+.05*sin(a),-.40+.03*b),k2=hip+vec2(-.09+.05*sin(a),-.41+.03*(1.-b));float lg=min(cap(p,hip+vec2(.05,0.),k1,.075,.05),cap(p,k1,vec2(.13+.03*sin(a*.5),-.93+.05*max(0.,sin(a))),.05,.028));lg=min(lg,min(cap(p,hip-vec2(.05,0.),k2,.075,.05),cap(p,k2,vec2(-.13+.03*sin(a*.5),-.93+.05*max(0.,-sin(a))),.05,.028)));d=sm(d,lg,.05);
  gown=0.;if(f>.5){float y=(hip.y+.10-p.y)/.80,cx=hip.x-.10*sin(a-.8)*y*y;float hw=.085+mix(.10,.34,step(.5,fract(st*5.1)))*pow(clamp(y,0.,1.),1.5)+.012*sin(p.x*40.+a)*y;float gd=max(max(abs(p.x-cx)-hw,-y*.8),(y-1.-.03*sin(p.x*18.+a))*.8);gown=1.-smoothstep(-.01,.01,min(gd,cap(p,hip,ch,.075,.10)));d=sm(d,gd,.03);}
  return d;}
void prop(vec2 w,float m,vec3 v,float al){float aa,sd,a=0.;vec3 c=vec3(0.);float r=length(w),an=atan(w.y,w.x);
  if(m<20.5){ /* a crab's back, in mirror */
    sd=pow(abs(w.x),1.55)+pow(abs(w.y+.12*(1.-w.x*w.x)),1.9)*1.06+.05*abs(sin(w.x*15.))*step(0.,w.y)-1.;float z=sqrt(max(0.,-sd));vec3 N=normalize(vec3(w*vec2(.75,.95),z*.9+.08));vec2 q=w*vec2(7.,4.6)*(1.+.12*r*r);vec2 f=abs(fract(q)-.5);c=glit(N,floor(q),v)*mix(vec3(1.),x.w>.5?vec3(1.05,.52,.55):vec3(.72,.95,1.05),.72);c*=mix(.45,1.,smoothstep(.50,.42,max(f.x,f.y)));c*=.55+.6*z;c+=vec3(1.,.6,.5)*.25*smoothstep(-.16,0.,sd);}
  else if(m<21.5){ /* a leg */
    float hw=mix(.95,.42,w.x*.5+.5)*sqrt(max(0.,1.-pow(abs(w.x),7.)));sd=abs(w.y)-hw;float yy=w.y/max(hw,.01);vec3 N=normalize(vec3(0.,yy*.9,sqrt(max(0.,1.-yy*yy))+.05));vec2 q=vec2(w.x*s.x,yy*1.5);c=glit(N,floor(q)+s.x,v)*mix(vec3(1.),x.w>.5?vec3(1.05,.50,.53):vec3(.72,.95,1.05),.7);c*=mix(.5,1.,smoothstep(.5,.40,abs(fract(q.x)-.5)));}
  else if(m<22.5){ /* a claw: x.z is how far open */
    vec2 q=w;q.y+=.22*q.x*q.x-.1;float op=.10+x.z,bd=length(q/vec2(1.,.66))-1.;float wd=(q.x+.22)*op-abs(q.y-.04)+.035*sin(q.x*26.)*step(-.1,q.x);sd=max(bd,q.x>-.22?wd*.8:-1.);float z=sqrt(max(0.,1.-dot(q,q)));vec3 N=(normalize(vec3(q*.9,z+.1)));vec2 k=w*vec2(5.,4.);c=glit(N,floor(k)+3.,v)*mix(vec3(1.),q.x>.15?vec3(1.15,.32,.36):x.w>.5?vec3(1.05,.50,.53):vec3(.72,.95,1.05),.78);vec2 f=abs(fract(k)-.5);c*=mix(.5,1.,smoothstep(.5,.42,max(f.x,f.y)));}
  else if(m<23.5){ /* a dancer */
    float g;vec2 q=vec2(w.x*.78,w.y);sd=man(q,x.z,s.w+.137,g);float hu=mod(floor(s.w*17.),5.);vec3 dc=hu<1.?vec3(.62,.03,.12):hu<2.?vec3(.90,.72,.48):hu<3.?vec3(.05,.42,.42):hu<4.?vec3(.88,.50,.52):vec3(.90,.88,.85);
    vec3 bs=mix(vec3(.030,.010,.022),dc*mix(.10,.30,smoothstep(-.9,.3,q.y)),g);float sq=h21(floor(q*70.)+s.w*9.);bs+=dc*g*smoothstep(.78,1.,sq*(.6+.4*sin(Tm*3.+sq*60.)))*2.2;vec2 gd=vec2(dFdx(sd),dFdy(sd));gd/=length(gd)+1e-6;float rm=smoothstep(-.075,-.004,sd)*smoothstep(-.1,.95,dot(gd,normalize(vec2(-q.x*.6,1.))))*(.45+.55*smoothstep(-.9,.7,q.y));vec3 rl=h.z<.5?vec3(1.,.42,.36):h.z<1.5?vec3(.25,.85,.82):vec3(1.,.76,.52);c=mix(bs,bs+rl*.85,rm*h.y);if(s.x>0.){a=(1.-smoothstep(-s.x,s.x,sd))*al;if(a<.004)discard;o=vec4(c*h.x*a,a);return;}sd*=1.6;}
  else if(m<24.5){ /* a parasol from above */
    float n=16.,sg=an/6.28318*n,k=floor(sg),f=abs(fract(sg)-.5);sd=r-(.92+.07*sqrt(1.-4.*f*f));vec3 A=h.z<.5?vec3(.95,.47,.47):h.z<1.5?vec3(.62,.05,.12):h.z<2.5?vec3(.10,.48,.48):vec3(.97,.72,.36),B=vec3(1.,.95,.89);c=mix(A,B,step(.5,fract(k*.5)));if(fract(s.w*3.3)>.6)c=mix(A,B,step(.5,fract(r*3.4)));
    float la=dot(vec2(cos(an+s.x),sin(an+s.x)),normalize(vec2(-.5,.7)));c*=.80+.24*la*(.4+.6*r)+.05*cos(f*6.28318);c*=mix(.80,1.,smoothstep(.0,.035*2.,abs(f-.5)));c=mix(c,mix(B,A,step(.5,fract(k*.5))),smoothstep(.835,.85,r)*.9);c*=1.-.22*smoothstep(.835,.85,r)*(1.-smoothstep(.85,.88,r));c=mix(c,vec3(1.,.90,.70)*(1.1-.8*r/.055),1.-smoothstep(.045,.055,r));}
  else if(m<25.5){ /* a champagne coupe: h.y how full */
    float ax=abs(w.x),yb=.12+.62*pow(ax/.92,2.6),lv=mix(.30,.72,h.y)+.012*sin(w.x*9.+Tm*2.+x.z);float ins=step(yb,w.y)*step(ax,.92)*step(w.y,.80);float ed=smoothstep(.055,.0,abs(w.y-yb)*(1.-.62*ax))*step(ax,.93)*step(w.y,.81);ed=max(ed,smoothstep(.022,.0,abs(w.y-.80+.02*(1.-ax*ax)))*step(ax,.92));
    float st=(.028+.05*pow(max(0.,-w.y-.62)/.3,3.)+.05*pow(max(0.,w.y+.02)/.14,2.));float sd1=max(ax-st,max(w.y-.13,-.92-w.y));float stm=1.-smoothstep(0.,.02,sd1);float ft=1.-smoothstep(.9,1.05,length(vec2(w.x/.52,(w.y+.93)/.055)));
    a=max(max(ins*.10,ed*.85),max(stm*.55,ft*.5));c=vec3(1.,.95,.92)*(.55+.45*smoothstep(-.5,.5,-w.x+w.y))*a;float lq=ins*step(w.y,lv);vec3 lc=mix(vec3(.93,.52,.20),vec3(1.,.84,.52),smoothstep(.1,.8,w.y))*(1.+.9*smoothstep(.03,.0,lv-w.y));vec2 bb=vec2(w.x*13.,w.y*9.-Tm*(.8+h21(vec2(floor(w.x*13.),s.w))));vec2 bf=fract(bb)-.5;lc+=vec3(1.,.95,.8)*smoothstep(.16,.08,length(bf))*step(.72,h21(floor(bb)));
    c=mix(c,lc*.62,lq*.62);a=mix(a,.62,lq*.62)+0.;c+=vec3(1.)*smoothstep(.05,.0,abs(w.x+.55-.25*(w.y-.5)))*ins*.45;c+=vec3(1.,.95,.9)*stm*smoothstep(.012,.0,abs(w.x+.008))*.5;o=vec4(c*h.x*al,a*al);return;}
  else if(m<26.5){ /* the moon, tiled */
    sd=max(r-1.,.80-length(w-vec2(.40,.20)));float z=sqrt(max(0.,1.-r*r));vec3 N=normalize(vec3(w,z+.12));float la=asin(clamp(w.y,-1.,1.))*9.,lo=atan(w.x,z)*9.*max(.25,cos(asin(clamp(w.y,-1.,1.))));vec2 q=vec2(lo,la),f=abs(fract(q)-.5);c=glit(N,floor(q),v)*vec3(1.05,.98,.90)+vec3(1.,.86,.70)*(.30+.35*h21(floor(q)+2.));c*=mix(.42,1.,smoothstep(.5,.43,max(f.x,f.y)));}
  else if(m<28.5){ /* an oyster: 27 the pearly inside, 28 the rough outside */
    float a2=an+.0,ed=.80+.13*vn(vec2(cos(a2),sin(a2))*2.2+s.w*31.)+.018*sin(a2*13.+5.*vn(vec2(a2*3.,s.w)))-.10*sin(a2);sd=r-ed;float k=r/ed;
    if(m<27.5){float n=fbm(w*1.7+s.w*7.)*3.2+k*2.4;vec3 ir=.5+.5*cos(n*2.6+vec3(0.,1.4,2.2)+Tm*.15);c=mix(vec3(.93,.88,.86),mix(vec3(.96,.66,.68),vec3(.50,.80,.78),ir.y),.30+.38*ir.x);c*=.50+.62*smoothstep(1.,.2,length(w-vec2(-.15,.25)));c+=.20*pow(max(0.,sin(n*3.+w.x*3.)),10.);c=mix(c,vec3(.34,.24,.30)*(.6+.7*h21(floor(vec2(an*22.,r*30.)))),smoothstep(.86,.93,k));c+=vec3(1.,.93,.88)*.35*smoothstep(.10,.0,abs(k-.86))*.6;}
    else{vec2 hq=w-vec2(.05,.74);float hr=length(hq),ha=atan(hq.x,-hq.y),n=fbm(vec2(ha*2.6,hr*2.4)+s.w*9.),ly=fract(hr*4.6+n*1.5+.10*sin(ha*13.));c=mix(vec3(.17,.13,.17),vec3(.66,.57,.57),pow(ly,1.6));c*=.78+.30*sin(ha*17.+n*7.)*smoothstep(.2,1.4,hr);c=mix(c,vec3(.28,.40,.42),.35*vn(w*5.+s.w));c*=.55+.6*smoothstep(-.8,.9,w.y-w.x*.4);c+=vec3(1.,.85,.8)*.14*smoothstep(.85,1.,ly);}}
  else if(m<29.5){float f=smoothstep(1.,.25,r);o=vec4(vec3(.10,.015,.03)*0.,f*f*.55*al);return;}
  else if(m<30.5){float f=pow(max(0.,1.-r),2.2);vec3 gc=h.z<.5?vec3(1.,.42,.36):h.z<1.5?vec3(.25,.85,.82):vec3(1.,.80,.58);o=vec4(gc*f*h.x*al,0.);return;}
  else if(m>34.5){ /* a cue: butt at the left, tip at the right */
    float th=mix(1.,.42,smoothstep(-1.,1.,w.x)),k=w.y/th,X1=w.x;sd=max(abs(w.y)-th,abs(w.x)-1.);float hl=pow(max(0.,1.-abs(k-.35)*1.5),3.);
    c=X1<-.30?mix(vec3(.22,.012,.05),vec3(.45,.03,.10),vn(vec2(w.x*60.,w.y*3.))):mix(vec3(.80,.58,.34),vec3(.95,.76,.50),vn(vec2(w.x*26.,w.y*5.)));
    if(abs(X1+.30)<.008||abs(X1+.62)<.006||abs(X1+.97)<.012)c=vec3(.92,.74,.42);if(X1<-.66&&X1>-.94)c=mix(vec3(.05,.20,.21),vec3(.09,.32,.32),step(.5,fract(w.x*90.+w.y*.6)));if(X1>.965)c=vec3(.96,.94,.88);if(X1>.987)c=vec3(.10,.42,.46);
    c*=.42+.75*sqrt(max(0.,1.-k*k));c+=hl*.35;}
  else if(m>31.5){sd=r-1.;float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(w,z);float l=dot(n,normalize(vec3(-.45,.65,.62)));c=mix(vec3(.50,.26,.31),vec3(1.,.95,.915),smoothstep(-.55,.75,l));c+=vec3(.05,.12,.12)*smoothstep(.2,1.,1.-z)*step(w.y,0.);c+=smoothstep(.955,.99,l)*.6;}
  else{vec4 t=texture(J,vec3(w*vec2(.5,-.5)+.5,h.z));if(t.a<.004)discard;o=vec4(t.rgb*t.a*h.x*al,t.a*al);return;}
  aa=fwidth(sd)+.0001;a=(1.-smoothstep(-aa,aa*.3,sd))*al;if(a<.004)discard;c*=h.x;o=vec4(c*a,a);}
vec3 duo(float i,float l){vec3 a,b;i=mod(i,6.);
  if(i<1.){a=vec3(.35,.02,.10);b=vec3(1.,.72,.66);}else if(i<2.){a=vec3(.01,.20,.22);b=vec3(1.,.90,.80);}else if(i<3.){a=vec3(.60,.05,.12);b=vec3(.60,.92,.88);}
  else if(i<4.){a=vec3(.20,.02,.16);b=vec3(1.,.80,.45);}else if(i<5.){a=vec3(.02,.28,.30);b=vec3(1.,.62,.62);}else{a=vec3(.45,.03,.20);b=vec3(1.,.93,.86);}
  return mix(a,b,smoothstep(.04,.92,l));}
vec3 pal(float i){return i<.5?vec3(1.,.16,.20):i<1.5?vec3(.05,.86,.80):i<2.5?vec3(1.,.80,.10):i<3.5?vec3(1.,.40,.78):i<4.5?vec3(.20,.50,1.):i<5.5?vec3(1.,.50,.08):i<6.5?vec3(.50,.92,.22):vec3(.68,.42,1.);}
void main(){
  vec3 v=normalize(P);bool front=gl_FrontFacing;vec3 N3=df>0.?normalize(cross(dFdx(P),dFdy(P))):normalize(n);if(dot(N3,v)>0.)N3=-N3;
  vec2 w=u;float m=g.w,al=s.y;if(L<-.5){float r=L<-1.5?1.:0.;o=vec4(mix(vec3(.93,.74,.70),vec3(1.,.95,.90),r)*h.x*al,al);return;}
  if(!front&&m<.5)w.x=-w.x;
  float mir=max(h.w,1.-Y);if(!front&&m<.5&&h.w>-.5)mir=1.;
  vec2 hs=g.xy*.5;vec2 e=(1.-abs(w))*hs;float bd=m>.5?0.:s.x;vec2 t=w*hs/max(hs-bd,1.);float ca=(hs.x-bd)/max(hs.y-bd,1.);vec3 c;
  if(m>19.5){prop(u,m,v,al);return;}
  if(m>6.5&&m<7.5){ /* a glass globe */
    float r=length(w),aa=fwidth(r);if(r>1.)discard;float z=sqrt(max(0.,1.-r*r)),f=pow(1.-z,2.6);vec3 sn=vec3(w,z);
    float a=clamp(f*.95+.05+.9*smoothstep(.975,.995,dot(sn,normalize(vec3(-.5,.62,.6))))+.30*smoothstep(.93,.97,dot(sn,normalize(vec3(.55,-.62,.55)))),0.,1.)*(1.-smoothstep(1.-aa*1.5,1.,r))*al;
    o=vec4(mix(vec3(.66,.90,.88),vec3(1.,.93,.90),z)*a,a);return;}
  if(m>.5&&m<6.5){float sd=shape(w,m),aa=fwidth(sd);al*=1.-smoothstep(-aa,aa*.2,sd);if(al<.004)discard;}
  bool ball=m>.5&&m<1.5;float r=length(w);
  if(m>7.5){float aa=fwidth(r),lf=asin(clamp(w.x,-1.,1.))/1.5708;vec3 c;
    if(m<8.5){ /* a paper lantern, lit from inside by a photo */
      float hw=.36+.64*sqrt(max(0.,1.-pow(abs(w.y)/.97,2.3)));float sd=max(abs(w.x)-hw,abs(w.y)-.94),e2=fwidth(sd);float x2=clamp(w.x/hw,-1.,1.);vec3 p2=pic(L,x.y,vec2(asin(x2)/1.5708*.96,w.y*.96),hs.x/hs.y);float rib=.5+.5*cos(w.y*62.);
      c=p2*1.02+vec3(1.,.42,.22)*(.10+.22*(1.-abs(w.y)));c*=mix(.62,1.08,sqrt(max(0.,1.-x2*x2)))*(.86+.16*rib);c=mix(c,vec3(.32,.03,.08),smoothstep(.86,.875,abs(w.y)));float a=(1.-smoothstep(-e2,e2*.3,sd))*al;o=vec4(c*h.x*a,a);return;}
    if(m<9.5){ /* floating in a striped ring */
      float a=(1.-smoothstep(1.-aa*1.5,1.,r))*al;vec3 p2=pic(L,x.y,w/.66,1.);float k=(r-.80)/.20,z=sqrt(max(0.,1.-k*k));vec2 d=r>.001?w/r:vec2(0.);vec3 N=vec3(d*k,z);float st=step(.5,fract(atan(w.y,w.x)/6.28318*9.+.25));vec3 A=h.z<.5?vec3(.80,.07,.14):h.z<1.5?vec3(.07,.46,.47):vec3(.98,.60,.55);c=mix(A,vec3(1.,.95,.90),st)*(.58+.5*clamp(dot(N,normalize(vec3(-.4,.6,.7))),0.,1.))+vec3(1.)*smoothstep(.95,.99,dot(N,normalize(vec3(-.35,.5,.8))))*.7;
      p2*=mix(.55,1.,smoothstep(.62,.50,r));c=mix(p2,c,smoothstep(.60-aa,.60+aa,r));o=vec4(c*h.x*a,a);return;}
    /* a record, with them on the label */
    float a=(1.-smoothstep(1.-aa*1.5,1.,r))*al,ang=atan(w.y,w.x);vec3 p2=pic(L,x.y,w/.47,1.);c=vec3(.035,.012,.022)+vec3(.05)*(.5+.5*sin(r*150.))*step(.46,r);float gl2=pow(abs(cos(ang+n.x*3.+.8)),26.)+.6*pow(abs(cos(ang+n.y*3.-.5)),40.);c+=mix(vec3(1.,.55,.52),vec3(.35,.85,.82),.5+.5*sin(r*9.))*gl2*.55*smoothstep(.46,.50,r)*(.55+.45*sin(r*70.));c=mix(p2,c,smoothstep(.455-aa,.455+aa,r));c=mix(c,vec3(.02),1.-smoothstep(.022,.028,r));o=vec4(c*h.x*a,a);return;}
  if(ball){t=w*(.80+.30*r*r);ca=g.x/g.y;}
  t=clamp(t,-1.,1.);
  vec3 ph=pic(L,x.y,t,ca);if(x.x<1.)ph=mix(pic(s.w,-1.,t,ca),ph,smoothstep(0.,1.,x.x));
  if(x.w>.5)ph=duo(x.w-1.,dot(ph,vec3(.3,.58,.12)));
  ph=mix(vec3(.90,.76,.74),ph,Y);
  if(ball){float z=sqrt(max(0.,1.-r*r));vec3 sn=vec3(w,z);float f=pow(1.-z,2.2);vec3 pearl=mix(vec3(1.,.86,.82),mix(vec3(.62,.86,.84),vec3(1.,.78,.80),.5+.5*sin(w.x*3.+w.y*4.+L)),.75);
    float hl=dot(sn,normalize(vec3(-.45,.60,.66)));c=mix(ph,pearl,clamp(f*1.25,0.,1.));c+=vec3(1.,.96,.92)*(smoothstep(.985,.999,hl)*.95+.22*smoothstep(.80,.99,hl));c*=.80+.25*smoothstep(-1.,.6,w.y);c*=h.x*(1.+h.y*.5);o=vec4(c*al,al);return;}
  vec3 hue=h.z<.5?vec3(1.,.44,.47):h.z<1.5?vec3(.20,.80,.76):h.z<2.5?vec3(1.,.78,.55):pal(h.z-3.)*.92;
  vec3 paper=mix(vec3(.945,.945,.925),hue*1.15,h.y);
  c=m>.5?ph*(1.+.25*h.y):mix(paper,ph*(1.+.12*h.y),bd<.5?1.:smoothstep(-.5,.5,min(e.x,e.y)-bd));
  float li=abs(dot(N3,v));c*=df>0.?mix(.50,1.08,pow(clamp(dot(N3,normalize(vec3(-.35,.55,.76))),0.,1.),.7)):.86+.14*li;
  c+=vec3(1.,.93,.88)*.22*smoothstep(.90,1.,dot(reflect(v,N3),normalize(vec3(-.35,.55,.76))));
  if(m>.5)c+=vec3(1.,.85,.80)*.16*smoothstep(-.09,0.,shape(w,m));
  if(mir>.001){vec3 mm=world(reflect(v,normalize(N3+vec3(w*.05,0.))))*vec3(.95,.93,.94)+.02;mm*=m>.5?1.:mix(.6,1.,smoothstep(0.,2.5,min(e.x,e.y)));c=mix(c,mm,mir);}
  c*=h.x;o=vec4(c*al,al);}`);
var MAX=520,F=28,buf=new Float32Array(MAX*F),vao=gl.createVertexArray(),ib=gl.createBuffer(),GR=12,idx=0;
(function(){var p=[],e=[],i,j;for(j=0;j<=GR;j++)for(i=0;i<=GR;i++)p.push(i/GR*2-1,j/GR*2-1);for(j=0;j<GR;j++)for(i=0;i<GR;i++){var a=j*(GR+1)+i,b=a+1,c=a+GR+1,d=c+1;e.push(a,b,d,a,d,c);}idx=e.length;
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(p),gl.STATIC_DRAW);var la=0;gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(e),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);for(i=0;i<7;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,F*4,i*16);gl.vertexAttribDivisor(i+1,1);}gl.bindVertexArray(null);})();

/* ---- worlds: everything that fills the window behind the cards ---- */
var pw=mk(`in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`,S.REF+`
precision highp sampler2DArray;uniform sampler2DArray A,G;uniform sampler2D U;uniform vec3 I[${NP}];uniform vec2 R,M;uniform float T,X,Z,Q,NL;uniform int W,Y,V;uniform float O;uniform vec4 Cm;uniform vec4 E,L;uniform vec3 C[6];out vec4 o;
float asp(){return R.x/R.y;}
vec3 lay(float ly,float big,vec2 t,float ca,float px){ /* t: -1..1 across a box of shape ca that is px pixels tall */
  vec3 f=I[int(ly+.5)];vec2 k=ca>f.x?vec2(1.,f.x/ca):vec2(ca/f.x,1.);vec2 st=t*vec2(.5,-.5)*k+clamp(f.yz,k*.5,1.-k*.5);
  if(big>=0.)return textureLod(G,vec3(st,big),max(0.,log2(float(textureSize(G,0).x)*k.y/px))).rgb;return textureLod(A,vec3(st,ly),max(0.,log2(float(textureSize(A,0).x)*k.y/px))).rgb;}
vec3 A0(vec2 p,float px){return lay(L.x,L.y,p/vec2(asp(),1.),asp(),px);}
vec3 A1(vec2 p,float px){return lay(L.z,L.w,p/vec2(asp(),1.),asp(),px);}
vec2 mr(vec2 p){vec2 b=vec2(asp(),1.);p=p/b*.5+.5;p=1.-abs(fract(p*.5)*2.-1.);return (p*2.-1.)*b;}
vec3 AW(float l,float b,vec2 p){float a=clamp(I[int(l+.5)].x,.7,1.55);vec2 t=p/vec2(a,1.)/clamp(asp()/a*1.3,.5,1.);t=t*.5+.5;t=1.-abs(fract(t*.5)*2.-1.);return lay(l,b,t*2.-1.,a,R.y);}
vec3 W0(vec2 p){return AW(L.x,L.y,p);}vec3 W1(vec2 p){return AW(L.z,L.w,p);}
float who(vec2 id){return floor(h21(id+E.x)*NL*.9999);}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float waves(vec2 p,out vec2 g){g=vec2(0.);float s=0.;for(int i=0;i<6;i++){if(C[i].z<0.||C[i].z>5.)continue;vec2 d=p-C[i].xy;float r=length(d)+.001,b=r-C[i].z*.95,e=exp(-b*b*22.)*exp(-C[i].z*.75);float w=sin(b*34.)*e;s+=w;g+=d/r*cos(b*34.)*e;}return s;}
vec3 stars(vec2 p,float n){vec3 c=vec3(0.);for(int i=0;i<3;i++){vec2 g=p*(7.+float(i)*8.),id=floor(g);float h=h21(id+float(i)*17.+E.y);vec2 f=fract(g)-.5-.35*(vec2(h21(id+3.),h21(id+5.))-.5);float s=smoothstep(.10,.0,length(f))*step(1.-n,h);c+=mix(vec3(1.,.80,.76),vec3(.75,1.,.97),h21(id+9.))*s*(.55+.45*sin(T*(1.+3.*h)+h*40.));}return c;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/(.5*R.y),p0=p;float sl=0.;
  /* what a hand-over does to the picture itself: V is the place being left, Y the place arriving */
  if(V==5)p/=1.+O*O*7.;else if(V==6){float l=length(p);p=rt(-O*O*6./(.35+l))*p*(1.+O*O*1.6);}else if(V==9){p.y-=-2.12*O*O*(3.-2.*O);}else if(V==11)p*=1.+.25*O;else if(V==14)p.x+=.25*O*O;
  if(Y==5)p*=1.+1.4*(1.-X)*(1.-X);else if(Y==6){float l=length(p),u=1.-X;p=rt(u*u*5./(.4+l))*p;}else if(Y==9){float e=X*X*(3.-2.*X);sl=2.12*(1.-e);p.y-=sl;}else if(Y==12)p=rt((1.-X)*(1.-X)*1.6)*p*(1.+.5*(1.-X));else if(Y==11)p*=1.+.3*(1.-X);
  if(W!=26&&W!=23&&W!=22){p=rt(-Cm.z)*p;p+=vec2(Cm.x,Cm.y)*Cm.w;}
  float r=length(p),an=atan(p.y,p.x);vec3 c=vec3(0.);
  if(W==1){ /* under the sea; Z is how deep */
    float y=p.y*.5+.5;c=mix(vec3(.004,.085,.115),vec3(.055,.42,.44),pow(max(y,0.),1.4));c=mix(c,vec3(.98,.60,.54),pow(max(y,0.),7.)*.5*(1.-Z));
    float s=p.x*.9+(1.-y)*(.55+p.x*.3);float ray=pow(vn(vec2(s*3.2+T*.05,T*.13)),2.)*.8+pow(vn(vec2(s*8.-T*.07,T*.2+4.)),3.);c+=vec3(.75,.98,.90)*ray*pow(max(y,0.),1.6)*.42*(1.-Z*.8);
    vec2 q=p*3.+vec2(sin(T*.2),-T*.25);vec2 id=floor(q*3.);vec2 f=fract(q*3.)-.5;c+=vec3(.9,1.,.95)*smoothstep(.10,.0,length(f-.3*(vec2(h21(id),h21(id+2.))-.5)))*step(.78,h21(id+7.))*.30;
    c*=mix(1.,.45,Z);c=mix(c,c*vec3(.6,.7,1.)+vec3(.03,.0,.03),Z*.5);if(E.w>.5){float bd=-.40+.06*sin(p.x*2.1+E.x)+.03*sin(p.x*5.);if(p.y<bd){float d=bd-p.y;vec3 sa=mix(vec3(.16,.36,.36),vec3(.50,.55,.48),smoothstep(0.,.7,d))*(.74+.30*vn(vec2(p.x*5.,(d+.05)*26.+3.*vn(p*3.)))+.12*vn(p*90.));sa+=vec3(.8,1.,.9)*pow(1.-abs(vn(vec2(p.x*7.,d*22.)+T*.3)*2.-1.),4.)*pow(1.-abs(vn(vec2(p.x*5.,d*15.)-T*.25)*2.-1.),3.)*.45;c=mix(c,sa,smoothstep(0.,.10,d));}}}
  else if(W==2){ /* the deep, where things glow */
    c=mix(vec3(.004,.016,.034),vec3(.012,.070,.090),smoothstep(-1.2,1.2,p.y+.4*sin(p.x*1.4+T*.1)));vec2 q=p+.35*vec2(vn(p*1.6+T*.09),vn(p*1.6+9.-T*.07));
    c+=vec3(.05,.42,.42)*pow(vn(q*2.2+vec2(T*.05,E.y)),3.)*.75+vec3(.62,.10,.22)*pow(vn(q*1.7+vec2(5.,-T*.04)),4.)*.8;c+=stars(q+vec2(0.,T*.02),.16)*.8*vec3(.55,1.,.92);}
  else if(W==3){ /* space, in rose and lagoon */
    vec2 q=p+M*.05;float n=fbm(q*1.5+E.yz*9.),k=fbm(q*2.6+n*2.2+3.);c=vec3(.022,.006,.024)+vec3(.55,.085,.17)*pow(n,2.4)*k*1.6+vec3(.02,.26,.28)*pow(k,3.)*1.3;c+=stars(q*1.1,.20)+vec3(1.,.72,.55)*.06/(r*r+.12);}
  else if(W==4){ /* kaleidoscope */
    float sg=floor(6.+E.w*4.99)*2.,st=6.28318/sg,a=an+T*.05+Z*.4;a=abs(mod(a,st)-st*.5);vec2 q=vec2(cos(a),sin(a))*r;q=rt(T*.07+Z)*q*(.95+.25*sin(T*.21))+vec2(sin(T*.13)*.5+M.x*.25,cos(T*.17)*.35+M.y*.2);
    vec3 x0=W0(q*.85),x1=W1(q*.95+.1);c=mix(x0,x1,smoothstep(Q*1.6-.35,Q*1.6-.6,r*.55));c*=1.05-.18*r;c+=vec3(1.,.9,.85)*smoothstep(.012,.0,abs(a-st*.5)*r)*.18;c+=vec3(1.,.86,.80)*smoothstep(.05,0.,abs(r*.55-Q*1.6+.45))*step(.001,Q)*step(Q,.999)*.6;}
  else if(W==5){ /* a tunnel walled with photos */
    vec2 q=p-vec2(sin(T*.31)*.26,cos(T*.23)*.18)*(1.-smoothstep(.0,1.6,r))-M*.12*(1.-smoothstep(0.,1.5,r));float rr=length(q),aa=atan(q.y,q.x)+.45*sin(T*.17)+.25/rr*sin(T*.2+E.y*6.);
    float n=floor(8.+E.z*4.),d=.62/rr+Z;vec2 g=vec2(aa/6.28318*n+floor(d*1.5)*.5,d*1.5);vec2 id=floor(g),f=fract(g)*2.-1.;id.x=mod(id.x,n);
    float sz=6.28318*rr/n*R.y*.5;vec3 ph=lay(who(id),-1.,f*vec2(1.,1.),1.,max(sz,1.));vec2 ed=1.-abs(f);float bd=smoothstep(.05,.075,min(ed.x,ed.y));
    c=mix(mix(vec3(.94,.86,.82),vec3(.20,.62,.60),step(.7,h21(id+3.))),ph,bd);float fog=smoothstep(.05,.62,rr);c=mix(vec3(1.,.74,.66),c,fog);c=mix(c,vec3(.30,.03,.10),.45*(1.-smoothstep(.15,.9,rr))*fog);c*=.80+.35*smoothstep(0.,1.4,rr);}
  else if(W==6){ /* a photo made of photos; each one is made of photos */
    float N=22.,s=pow(N,Q);vec2 b=vec2(asp(),1.),F0=(floor(E.yz)+.5)/N*2.-1.;vec2 t=p/b;t=F0*(1.-1./s)*(N/(N-1.)) + t/s;t=mix(t,F0+p/b/N,smoothstep(.9,1.,Q));
    vec2 g=(t*.5+.5)*N,id=floor(g),f=fract(g)*2.-1.;float me=step(length(id-floor(E.yz)),.1);float ly=mix(who(id),L.z,me);vec3 av=textureLod(A,vec3(0.),0.).rgb;
    vec3 tg=lay(L.x,-1.,(id+.5)/N*2.-1.,asp(),N*1.0);vec3 tl=lay(ly,me*(L.w+1.)-1.,f,asp(),R.y/N*s);float lu=dot(tl,vec3(.33));
    vec3 mo=tg*(.42+1.15*lu)+.12*(tl-.5);float k=(1.-smoothstep(.35,1.,Q)*me)*(1.-smoothstep(.75,1.,Q)*(1.-me)*.0);c=mix(tl,mo,.90*k);c*=mix(1.,smoothstep(-.02,.06,min(1.-abs(f.x),1.-abs(f.y))),k*.35);
    c=mix(A0(p,R.y),c,smoothstep(0.,1.,Z));}
  else if(W==7){ /* a desert of photos under a ceiling of photos */
    vec2 q=rt(sin(T*.11)*.16-M.x*.06)*(p-vec2(0.,M.y*.12));float z=.55/(abs(q.y)+.012);vec2 g=vec2(q.x*z*1.6+sin(T*.16)*1.4,z*1.6+Z*(q.y>0.?1.:1.25));vec2 id=floor(g)+step(0.,q.y)*37.,f=fract(g)*2.-1.;
    float sz=R.y*.5/(z*1.6)*2.;vec3 ph=lay(who(id),-1.,f*vec2(1.,q.y>0.?-1.:1.),1.,max(1.,sz*.6));vec2 ed=1.-abs(f);c=mix(vec3(.96,.90,.86),ph,smoothstep(.05,.05+.02*z*.4+.02,min(ed.x,ed.y)));
    float gl=pow(.5+.5*sin(T*2.2-id.x*1.3-id.y*.9),8.);c+=mix(vec3(1.,.3,.35),vec3(.1,.8,.75),step(.5,h21(id+2.)))*gl*.35;vec3 hz=mix(vec3(1.,.72,.62),vec3(.62,.10,.18),smoothstep(0.,.5,abs(q.y)));c=mix(c,hz,smoothstep(1.4,7.,z));}
  else if(W==8){ /* in the clouds */
    vec2 q=p*.8+vec2(T*.03,0.);float n=fbm(q*1.6+E.yz*5.+.6*fbm(q*2.+T*.02));float y=p.y*.5+.5;c=mix(vec3(1.,.83,.68),vec3(.86,.50,.55),smoothstep(0.,1.1,y));c=mix(c,vec3(1.,.94,.90),smoothstep(.42,.80,n)*.85);c=mix(c,vec3(.70,.36,.46),smoothstep(.52,.25,n)*.32);}
  else if(W==9){ /* mother of pearl */
    vec2 q=p*.9;for(int i=0;i<4;i++){q+=.42*vec2(sin(q.y*2.1+T*.17+E.y*6.),cos(q.x*1.9-T*.13));q=rt(.7)*q;}float n=q.x+q.y;vec3 a1=.5+.5*cos(n*1.7+vec3(0.,1.15,1.75)+T*.12);c=mix(vec3(.96,.86,.83),mix(vec3(.98,.60,.60),vec3(.42,.76,.74),a1.y),.34+.40*a1.x);c*=.70+.34*smoothstep(-1.,1.,sin(n*3.1));c+=.16*pow(max(0.,sin(n*3.1+.9)),14.);c*=.86;}
  else if(W==10){ /* old Miami: a big low sun */
    float y=p.y;c=mix(vec3(1.,.70,.50),vec3(.50,.09,.20),smoothstep(-.35,1.,y));c=mix(c,vec3(.13,.02,.10),smoothstep(.55,1.5,y));vec2 q=p-vec2(0.,.10);float sr=length(q),sun=smoothstep(.565,.555,sr);float bar=step(.5+.44*smoothstep(.45,-.42,q.y),fract(q.y*9.+T*.12)+step(.12,q.y));
    c=mix(c,mix(vec3(1.,.36,.34),vec3(1.,.88,.62),smoothstep(-.4,.5,q.y)),sun*bar);c+=vec3(1.,.5,.35)*.22*exp(-max(0.,sr-.55)*4.);
    if(y<-.42){float d=-.42-y;float z=.3/(d+.01);float n=vn(vec2(p.x*z*2.,z*9.+T*1.6));c=mix(vec3(.03,.18,.20),vec3(.35,.08,.15),exp(-d*3.));c+=vec3(1.,.62,.45)*smoothstep(.52,.75,n)*exp(-pow(abs(p.x)/(.30+d*.7),2.))*.95;c+=vec3(.1,.35,.35)*smoothstep(.6,.9,n)*.35;}}
  else if(W==11){ /* a photo at the bottom of a pool */
    vec2 g;float w=waves(p,g);vec2 am=vec2(vn(p*2.6+T*.45),vn(p*2.6+7.-T*.4))-.5;vec2 q=p+g*.035+am*.05;float fr=0.;fr=C[0].z<0.?0.:1.-smoothstep(C[0].z*.95-.05,C[0].z*.95+.05,length(p-C[0].xy));
    c=mix(A0(q*.97,R.y),A1(q*.97,R.y),fr*step(.5,E.w));float ca=pow(1.-abs(vn(p*4.5+am*3.+T*.3)*2.-1.),5.);c=c*mix(vec3(1.),vec3(.80,1.02,1.),.55)+vec3(.85,1.,.95)*ca*.13+vec3(1.,.97,.92)*clamp(w,0.,1.)*.30;}
  else if(W==12){ /* lava lamp */
    float f=0.;vec2 gr=vec2(0.);for(int i=0;i<8;i++){float k=float(i),s1=h21(vec2(k,E.x)),s2=h21(vec2(E.x,k+3.));vec2 b=vec2((s1-.5)*asp()*1.5+.22*sin(T*(.21+.2*s2)+k*2.),1.45*sin(T*(.13+.13*s1)+k*2.4+E.y*6.));if(i==7)b=M*vec2(1.);float rd=.19+.20*s2;vec2 d=p-b;float v=rd*rd/(dot(d,d)+.002);f+=v;gr+=-2.*d*v/(dot(d,d)+.01);}
    for(int i=0;i<6;i++){if(C[i].z<0.||C[i].z>6.)continue;vec2 d=p-C[i].xy-vec2(0.,C[i].z*.16);float rd=.34*smoothstep(0.,.35,C[i].z)*(1.-smoothstep(3.,6.,C[i].z)),v=rd*rd/(dot(d,d)+.002);f+=v;gr+=-2.*d*v/(dot(d,d)+.01);}
    float in1=smoothstep(.97,1.03,f);vec3 bk=A0(p,R.y);float l=dot(bk,vec3(.3,.58,.12));bk=mix(vec3(.12,.01,.05),vec3(.80,.16,.20),smoothstep(0.,.9,l));vec2 rf=-normalize(gr+.0001)*(1./max(f,1.))*.16;vec3 im=A1(p*.92+rf*smoothstep(3.,1.,f),R.y);
    float ed=smoothstep(1.55,1.,f)*in1;im=mix(im,vec3(1.,.72,.56),ed*.62);im+=vec3(1.,.95,.88)*smoothstep(.72,.98,dot(normalize(gr+.0001),normalize(vec2(.6,-.8))))*ed*.7;c=mix(bk,im,in1);c+=vec3(1.,.35,.25)*.20*smoothstep(.35,1.,f)*(1.-in1);}
  else if(W==13){ /* a broken mirror */
    vec2 g=p*(1.6+E.y*1.2);vec2 id=floor(g);float d1=9.,d2=9.;vec2 bi=vec2(0.),bp=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 n=id+vec2(i,j);vec2 q=n+.5+.42*(vec2(h21(n+E.x),h21(n+E.x+4.))*2.-1.);float d=length(g-q);if(d<d1){d2=d1;d1=d;bi=n;bp=q;}else if(d<d2)d2=d;}
    float rn=h21(bi+E.x+8.),lp=clamp(Q*1.7-.7*clamp(length(bp/(1.6+E.y*1.2)-C[0].xy)*.45,0.,1.),0.,1.),tw=sin(lp*3.14159);vec2 q=p-bp/(1.6+E.y*1.2);q=rt((rn-.5)*(.16+tw*3.))*q*(1.+tw*(.5+rn));vec2 sm=bp/(1.6+E.y*1.2)+q+(vec2(rn,h21(bi+2.))-.5)*(.12+tw*.7);
    c=mix(W0(sm),W1(sm),step(.5,lp));float ed=d2-d1;c*=.86+.30*rn;c+=vec3(1.,.93,.88)*smoothstep(.030,.0,ed)*.60;c+=vec3(1.)*pow(max(0.,sin(dot(q,vec2(3.,5.))+rn*20.+T*.6+M.x*3.)),24.)*.30;c*=1.-.35*tw;}
  else if(W==14){ /* a portrait in pearls */
    float n=mix(40.,58.,E.y)*exp(Z);vec2 g=p*n*.5;g.y*=1.1547;g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g)-.5;f.y/=1.1547;vec2 cc=id+.5;cc.x-=.5*mod(id.y,2.);cc.y/=1.1547;cc=cc/(n*.5);
    vec2 gg;float w=waves(cc,gg);float d=length(cc-C[0].xy),fr=C[0].z<0.?0.:1.-smoothstep(C[0].z*1.1-.12,C[0].z*1.1+.02,d);vec3 ph=mix(A0(cc,n),A1(cc,n),fr*step(.5,E.w));ph=pow(ph,vec3(.62));float l=dot(ph,vec3(.33));
    float rd=.17+.34*smoothstep(.10,.85,l)+w*.12;rd*=1.+.25*exp(-dot(cc-M,cc-M)*14.);float rr=length(f)/max(rd,.01);float z=sqrt(max(0.,1.-rr*rr));vec3 nn=vec3(f/max(rd,.01),z);float li=dot(nn,normalize(vec3(-.45,.6,.66)));
    vec3 bead=ph*1.18*(.55+.55*smoothstep(-.4,.9,li))+vec3(1.,.95,.92)*smoothstep(.95,.99,li)*.75+vec3(.9,.7,.7)*pow(1.-z,3.)*.25;float aa=n/R.y*1.4/max(rd,.05);c=mix(vec3(.13,.015,.055),bead,1.-smoothstep(1.-aa,1.,rr));}
  else if(W==15){ /* the picture within the picture, forever */
    float k=2.65,z=fract(Z),lv=floor(Z);vec2 q=p*pow(k,-z);q=rt(-z*.42*(E.y-.5)*2.)*q;q*=1.;float a=1.38,n=0.;float px=R.y*pow(k,z);vec2 bx=vec2(a,1.)*max(1.,asp()/a*1.02)*1.0;
    for(int i=0;i<7;i++){vec2 b=bx/k;if(max(abs(q.x)/b.x,abs(q.y)/b.y)<1.){q*=k;q=rt(.42*(E.y-.5)*2.)*q;n+=1.;px/=k;}else break;}
    vec2 e=bx-abs(q);vec2 inner=abs(q)-bx/k;float ed=min(e.x,e.y);float ly=who(vec2(mod(n+lv,64.),3.));c=lay(ly,-1.,q/bx,a,px*bx.y);float fd=max(inner.x,inner.y);c=mix(vec3(.95,.94,.92),c,smoothstep(.028,.034,ed));c*=mix(.45,1.,smoothstep(0.,.10,fd));}
  else if(W==16){ /* sequins: brush them over */
    float n=mix(26.,44.,E.y);vec2 best=vec2(0.);float hit=0.;vec2 f=vec2(0.),cc=vec2(0.);for(int j=1;j>=-1;j--){vec2 g=p*n*.5;g.y*=1.7;float row=floor(g.y)+float(j);float xx=g.x+.5*mod(row,2.);vec2 ff=vec2(fract(xx)-.5,(g.y-row)/1.7-.42);if(length(ff)<.64){f=ff;cc=vec2(floor(xx)+.5-.5*mod(row,2.),(row+.5)/1.7)/(n*.5);hit=1.;}}
    float fl=texture(U,cc/vec2(asp(),1.)*.5+.5).r,h=h21(floor(cc*n)+E.x),fa=smoothstep(h*.45,h*.45+.55,fl),tt=sin(fa*3.14159);vec3 ph=mix(A0(cc,n),A0(p,R.y),.55);
    float gv=vn(cc*3.+vec2(T*.25+M.x,M.y))+(h-.5)*.55;vec3 mi=mix(vec3(.30,.03,.10),vec3(.98,.66,.62),smoothstep(.25,.75,gv));mi=mix(mi,vec3(.20,.62,.60),step(.80,h)*.8);mi+=vec3(1.,.95,.9)*smoothstep(.80,.94,gv+.12*sin(T*2.+h*30.))*.9;
    c=mix(mi,ph*1.06,step(.5,fa));c*=1.-.55*tt;c*=.72+.42*smoothstep(-.5,.45,-f.y+f.x*.3);c+=.22*smoothstep(.56,.62,length(f))*step(f.y,.1);c*=mix(.35,1.,hit);}
  else if(W==17){ /* the club: velvet, globe lamps, beams. Z is where the floor starts */
    float fl=Z;vec2 q=p;float below=step(p.y,fl);if(below>.5){q.y=2.*fl-p.y;q.x+=.02*sin(p.y*60.+T);}
    float fx=q.x*4.2+.16*sin(q.x*5.+q.y*.8),f=.5+.5*sin(fx*6.2832),f2=.5+.5*sin(fx*2.3+1.);c=mix(vec3(.075,.004,.022),vec3(.56,.028,.075),pow(f,1.6)*.8+.2*f2);c+=vec3(.5,.10,.10)*pow(f,10.)*.5;c*=.24+1.0*exp(-pow((q.y-fl-.25)*1.35,2.));
    float s=fract(q.x*.95+.5)-.5,sy=.60+.62*s*s+.03;float in1=smoothstep(sy-.01,sy+.01,q.y);float pl=.5+.5*sin((q.y-sy)*34./(1.+1.8*abs(s)));c=mix(c,mix(vec3(.10,.005,.03),vec3(.60,.04,.09),pl)*(.40+.5*(1.-abs(s)*1.4)),in1);c+=vec3(1.,.72,.45)*smoothstep(.022,.0,abs(q.y-sy))*(.35+.65*step(.4,fract(q.x*46.)))*.55;
    for(int i=0;i<11;i++){float k=float(i);vec2 g=vec2((h21(vec2(k,E.x))-.5)*max(asp()*2.1,2.4),.42+.50*h21(vec2(E.x,k)));float R0=.035+.055*h21(vec2(k,3.));vec2 d=q-g;float l=length(d);c+=vec3(1.,.50,.32)*.012/(l*l+.012)*.55;if(l<R0){float z=sqrt(1.-l*l/R0/R0);vec3 gc=mix(vec3(1.,.62,.42),vec3(1.,.93,.80),z)*(.62+.45*z);gc+=smoothstep(.93,.98,dot(vec3(d/R0,z),normalize(vec3(-.5,.6,.6))));c=mix(c,gc,.88*smoothstep(R0,R0*.95,l));}else c+=vec3(.5,.3,.2)*smoothstep(.004,.0,abs(d.x))*step(0.,d.y)*.35;}
    for(int i=0;i<5;i++){float k=float(i);vec2 o1=vec2((k-2.)*asp()*.42,1.15);vec2 d=q-o1;float a0=.55*sin(T*(.5+.13*k)+k*1.9),a1=atan(d.x,-d.y)-a0;float b=exp(-a1*a1*190.)*(.6+.4*vn(q*5.+T*.4));vec3 bc=i==0||i==3?vec3(.10,.75,.72):i==1?vec3(1.,.30,.34):vec3(1.,.72,.50);c+=bc*b*.42*smoothstep(-.6,1.1,q.y);}
    vec2 ds=vec2(q.x*7.+T*.35,q.y*7.);vec2 di=floor(ds),df=fract(ds)-.5;c+=vec3(1.,.88,.82)*smoothstep(.20,.06,length(df*vec2(1.,1.3)))*step(.62,h21(di+E.x))*.20;
    if(below>.5)c*=.42*exp(-(fl-p.y)*1.1)+.05;}
  else if(W==18){ /* going up: Z is how high, Q how far the clouds have gone by. E.w 1 puts the sea underneath */
    float y=p.y*.5+.5,h1=clamp(Z,0.,1.);vec3 lo=mix(vec3(.80,.16,.17),vec3(.98,.58,.50),y),mid=mix(vec3(1.,.70,.58),vec3(.72,.34,.46),y),hi=mix(vec3(.10,.24,.29),vec3(.022,.035,.085),y);c=mix(mix(lo,mid,smoothstep(0.,.45,h1)),hi,smoothstep(.45,1.,h1));
    c+=stars(p+vec2(0.,Q*.12),.22)*smoothstep(.5,1.,h1);
    vec2 q=vec2(p.x*.75+E.y*7.,p.y*1.25+Q);float n=fbm(q*1.5+.5*fbm(q*2.4+T*.02));float cl=smoothstep(.50,.78,n)*mix(1.,.34,smoothstep(.5,1.,h1));vec3 cc=mix(vec3(1.,.90,.84),vec3(.28,.40,.47),smoothstep(.45,1.,h1));cc*=.72+.45*smoothstep(.4,.9,fbm(q*1.5+vec2(.0,.10)));c=mix(c,cc,cl*.9);
    if(E.w>.5){float hz=-.52;if(p.y<hz){float d=hz-p.y,z=.22/(d+.012);float n2=vn(vec2(p.x*z*2.4,z*7.+T*1.2));c=mix(vec3(.03,.13,.17),vec3(.02,.05,.09),smoothstep(0.,.5,d));c+=vec3(1.,.86,.70)*smoothstep(.50,.78,n2)*exp(-pow((p.x+.12)/(.10+d*.8),2.))*1.1+vec3(.12,.40,.42)*smoothstep(.62,.9,n2)*.35;}else c+=vec3(.10,.25,.27)*exp(-(p.y-hz)*6.)*.6;}}
  else if(W==19){ /* the beach from high up; Z walks along it */
    vec2 q=vec2(p.x+Z,p.y);float su=.045*sin(T*.55)+.02*sin(T*.9+q.x*2.);float sl=.26+.10*sin(q.x*1.25+E.x)+.045*sin(q.x*3.1)+su,d=q.y-sl,ws=.26+.10*sin(q.x*1.25+E.x)+.045*sin(q.x*3.1)-.12;
    float g=vn(q*160.)*.5+vn(q*70.)*.5,du=fbm(q*2.4);vec3 sa=mix(vec3(.80,.62,.50),vec3(.96,.83,.70),du*.7+.25)*(.93+.12*g);sa=mix(sa,sa*vec3(.70,.64,.62),smoothstep(ws-.02,ws+.05,q.y));
    vec2 am=vec2(vn(q*3.+T*.22),vn(q*3.+9.-T*.2));vec3 wa=mix(vec3(.58,.84,.78),vec3(.10,.47,.52),smoothstep(0.,.42,d));wa=mix(wa,vec3(.03,.25,.33),smoothstep(.4,1.1,d));wa+=vec3(.9,1.,.95)*pow(1.-abs(vn(q*11.+am*3.)*2.-1.),4.)*pow(1.-abs(vn(q*8.-am*3.+3.)*2.-1.),3.)*.42*(1.-smoothstep(.2,1.,d)*.6);wa+=smoothstep(.955,.99,vn(q*42.+T*.8))*vec3(1.,.95,.85)*.9;
    c=mix(sa,mix(sa*vec3(.72,.86,.82),wa,smoothstep(0.,.16,d)),smoothstep(-.004,.004,d));float ln=vn(vec2(q.x*9.,q.y*5.-T*.2))*.06;float fo=smoothstep(.034,.0,abs(d-.012+ln*.5))*.9+smoothstep(.028,.0,abs(d-.17-.03*sin(T*.4+q.x*2.)+ln))*.65*smoothstep(.35,.6,vn(q*14.+T*.2))+smoothstep(.02,.0,abs(d-.34+ln*1.4))*.35*smoothstep(.45,.7,vn(q*11.));c=mix(c,vec3(1.,.985,.95),clamp(fo,0.,1.));}
  else if(W==20){ /* standing on the sand. Q brings the night in */
    float hz=.10,y=p.y;vec3 dk=mix(mix(vec3(1.,.72,.50),vec3(.90,.27,.25),smoothstep(0.,.42,y-hz)),vec3(.30,.035,.12),smoothstep(.30,1.,y-hz)),nt=mix(vec3(.24,.10,.18),vec3(.020,.030,.070),smoothstep(0.,.75,y-hz));
    vec2 sp=vec2(-.10,hz+.10-Q*.35);float b=fbm(vec2(p.x*1.1+T*.01,y*5.)+E.x);c=mix(dk,nt,Q);c=mix(c,mix(vec3(1.,.55,.42),vec3(.13,.09,.16),Q),smoothstep(.52,.75,b)*.40*smoothstep(hz,.6,y));c+=stars(p,.18)*Q*smoothstep(.2,.7,y);float sd=length(p-sp);c=mix(c,vec3(1.,.93,.70),smoothstep(.115,.108,sd)*(1.-Q));c+=vec3(1.,.50,.28)*.30*exp(-sd*3.2)*(1.-Q);
    float sh=-.30-.035*sin(p.x*2.+T*.35)-.02*sin(T*.7);if(y<hz){float d=hz-y,z=.20/(d+.015),n=vn(vec2(p.x*z*2.2,z*8.+T*1.1));vec3 wc=mix(mix(vec3(.74,.25,.24),vec3(.10,.26,.29),smoothstep(0.,.34,d)),mix(vec3(.10,.09,.14),vec3(.03,.10,.13),smoothstep(0.,.3,d)),Q);wc+=mix(vec3(1.,.72,.45),vec3(1.,.86,.72)*.7,Q)*smoothstep(.50,.75,n)*exp(-pow((p.x+.10)/(.10+d*1.),2.));wc+=vec3(.9,.5,.45)*smoothstep(.62,.9,n)*.20*(1.-Q*.6);float br=smoothstep(.02,.0,abs(y-sh-.085-.02*sin(p.x*3.+T*.5)))*vn(vec2(p.x*20.,T*.5));wc=mix(wc,vec3(1.,.86,.80)*(1.-.5*Q),br*.7);c=wc;}
    if(y<sh){float d=sh-y;vec3 rf=mix(vec3(.86,.38,.32),vec3(.14,.08,.13),Q);vec3 sa=mix(vec3(.50,.27,.24),vec3(.115,.060,.085),Q)*(.80+.34*fbm(vec2(p.x*3.,y*14.))+.10*vn(p*vec2(120.,220.)));c=mix(mix(rf,sa,.35),sa,smoothstep(0.,.20,d));c+=mix(vec3(1.,.6,.4),vec3(.9,.6,.45)*.4,Q)*exp(-pow((p.x+.10)/.45,2.))*exp(-d*7.)*.40;c=mix(c,vec3(1.,.90,.85)*(1.-.45*Q),smoothstep(.014,.0,d)*.85);}
    for(int i=0;i<2;i++){float k=float(i),sw=asp()*.72,xx=p.x+k*sw*.6,cx=mod(xx+sw,sw*2.)-sw,cy=.52+.20*k+.30*pow(cx/sw,2.)+.008*sin(T+k);c=mix(c,c*.35,smoothstep(.0035,.001,abs(y-cy)));float id=floor(xx*9.),bx=(id+.5)/9.-k*sw*.6,cb=mod(bx+k*sw*.6+sw,sw*2.)-sw;vec2 bp=vec2(bx,.52+.20*k+.30*pow(cb/sw,2.)+.008*sin(T+k)-.022);float l=length(p-bp),tw=.75+.25*sin(T*1.5+id*2.);c+=vec3(1.,.70,.40)*(.00055/(l*l+.0004))*tw*(.40+.9*Q)*.32;c=mix(c,vec3(1.,.95,.80),smoothstep(.014,.009,l)*(.55+.45*Q));}}
  else if(W==21){ /* glass blocks */
    float n=mix(2.3,3.1,E.y)*(asp()<1.?1.7:1.);vec2 g=p*n+vec2(0.,.0),id=floor(g),f=fract(g)*2.-1.;float rn=h21(id+E.x),kd=floor(rn*3.99);vec2 dl=kd<1.?vec2(sin(f.y*7.+rn*9.),0.)*.10:kd<2.?f*(dot(f,f)-.6)*.34:kd<3.?vec2(sin((f.x+f.y)*6.+rn*5.),cos((f.x-f.y)*6.))*.075:vec2(vn(f*2.4+rn*20.)-.5,vn(f*2.4+rn*31.)-.5)*.55;
    vec2 ct=(id+.5)/n;float lp=clamp(Q*2.1-.55*length(ct-C[0].xy)-.10*rn,0.,1.),tw=sin(lp*3.14159);vec2 q=ct+(f*.5*(1.+tw)+dl*.42)/n+M*.03;c=mix(W0(q),W1(q),step(.5,lp));float th=h21(id+4.4+E.x);vec3 ti=th<.30?vec3(1.,.62,.60):th<.52?vec3(.55,.90,.88):th<.70?vec3(1.,.82,.55):vec3(1.);c*=mix(vec3(1.),ti,.38)*1.12;c+=ti*tw*.9;
    vec2 e=1.-abs(f);float ed=min(e.x,e.y);c*=mix(.50,1.,smoothstep(.0,.26,ed));c+=ti*smoothstep(.055,.0,abs(ed-.17))*.24*(.6+.6*f.y);c+=smoothstep(.90,1.,sin((f.x*(.4+rn)+f.y)*2.1+rn*50.+M.x*2.+T*.3))*.16*step(.45,h21(id+8.))*smoothstep(.1,.3,ed);c=mix(vec3(.13,.03,.055)+.05*f.y,c,smoothstep(.045,.075,ed));}
  else if(W==22){ /* the pictures: Z the shape of the frame, Q the leader counting in */
    vec2 b=vec2(Z*.76,.76);float mw=asp()*.93/b.x;b*=min(1.,mw);vec2 q=p-vec2(0.,.12)+vec2(vn(vec2(T*9.,1.))-.5,vn(vec2(T*8.,5.))-.5)*.006;vec2 t=q/b;float inb=max(abs(t.x)-1.+.0*t.y,abs(t.y)-1.);
    vec3 ph=lay(L.x,L.y,t,Z,R.y*b.y);float l=dot(ph,vec3(.33,.55,.12));ph=mix(ph,mix(vec3(.08,.015,.03),vec3(1.,.93,.86),smoothstep(.02,.95,l)),.62);
    float rr=length(q/b.y),sw=fract(Q*3.),aa=fract(atan(q.x,q.y)/6.28318+1.);vec3 ld=mix(vec3(.80,.72,.68),vec3(.62,.54,.52),step(aa,sw));ld*=1.-.75*(smoothstep(.012,.004,abs(rr-.80))+smoothstep(.012,.004,abs(rr-.68))+smoothstep(.008,.002,abs(q.x))+smoothstep(.008,.002,abs(q.y)));vec2 hq=vec2(abs(q.x),q.y+.14)/(b.y*.44);float hh=hq.x+hq.y>1.?length(hq-vec2(.25,.75))-.35355:sqrt(min(dot(hq-vec2(0.,1.),hq-vec2(0.,1.)),dot(hq-.5*max(hq.x+hq.y,0.),hq-.5*max(hq.x+hq.y,0.))))*sign(hq.x-hq.y);ld=mix(ld,vec3(.36,.02,.07),smoothstep(.01,.0,hh));ph=mix(ld,ph,step(.999,Q));
    ph*=.88+.16*vn(vec2(T*14.,2.));ph+=smoothstep(.0025,.0,abs(q.x-(h21(vec2(floor(T*7.),1.))-.5)*b.x*2.))*.22*step(.55,h21(vec2(floor(T*7.),2.)));ph*=1.-.35*dot(t,t)*.6;ph+=(h21(gl_FragCoord.xy+floor(T*18.)*7.)-.5)*.10;
    float fx=p.x*4.6,ff=.5+.5*sin(fx*6.2832+.4*sin(p.y*3.));vec3 rm=mix(vec3(.05,.002,.014),vec3(.34,.014,.045),pow(ff,1.6))*(.30+.9*exp(-max(0.,length(max(abs(q)-b,0.)))*4.));rm+=vec3(1.,.72,.45)*smoothstep(.012,.0,abs(length(max(abs(q)-b,0.))-.022))*.35;c=mix(rm,ph,smoothstep(.004,-.004,inb));
    float cr=9.,hx=p.x*2.6,hi=floor(hx),hr=h21(vec2(hi,3.));vec2 hc=vec2((hi+.5+(hr-.5)*.35)/2.6,-.79-.05*hr);if(hi==-1.||hi==0.)hc=vec2(hi<0.?-.095:.095,-.77);vec2 hd=(p-hc)*vec2(1.18,1.);float hb=length(hd)-.115;if(hi==-1.||hi==0.){hd=(p-vec2(-.080,-.765))*vec2(1.18,1.);vec2 h2=(p-vec2(.075,-.80))*vec2(1.18,1.);hb=min(length(hd)-.112,min(length(h2)-.105,length(h2-vec2(.03,.09))-.05));}hb=min(hb,length((p-vec2(hc.x,-1.12))*vec2(.72,1.))-.22);c=mix(c,vec3(.016,.003,.010)+vec3(.55,.35,.32)*smoothstep(-.012,0.,hb)*.35,smoothstep(.003,-.003,hb));}
  else if(W==23){ /* baize. E.w 0 a red pool table, 1 the dark round tray the dice live on */
    float g=vn(gl_FragCoord.xy*.55)*.5+vn(gl_FragCoord.xy*.23)*.5;if(E.w<.5){vec2 b=vec2(asp()*.90,.80);vec2 q=abs(p)-b;float d=max(q.x,q.y);c=mix(vec3(.80,.035,.075),vec3(.34,.008,.035),smoothstep(.1,1.25,length(p/vec2(max(1.,asp()*.8),1.))))*(.90+.16*g);c*=mix(.60,1.,smoothstep(0.,-.07,d));vec3 wd=mix(vec3(.17,.045,.030),vec3(.36,.12,.07),fbm(vec2(p.x*2.,p.y*16.)*(q.x>q.y?vec2(8.,.12):vec2(1.))));wd*=.7+.5*smoothstep(.0,.05,d);c=mix(c,vec3(.45,.012,.045),smoothstep(-.03,-.026,d));c=mix(c,wd,smoothstep(.0,.004,d));
      vec2 ap=abs(p),lg=asp()>1.?vec2(0.,b.y+.012):vec2(b.x+.012,0.);float pk=min(length(ap-b),length(ap-lg));c=mix(c,vec3(.012,.004,.008),smoothstep(.088,.080,pk));c+=vec3(1.,.72,.45)*smoothstep(.010,.0,abs(pk-.090))*.35;}
    else{float r2=length(p);float R1=.90*min(1.,asp());c=mix(vec3(.040,.115,.110),vec3(.010,.032,.036),smoothstep(0.,R1,r2))*(.8+.4*g);c+=vec3(.5,.75,.7)*smoothstep(.02,.0,abs(r2-R1*.93))*.10;float rm=(r2-R1)/.07;vec3 mt=vec3(.06,.05,.055)+vec3(1.,.75,.65)*pow(abs(cos(an*1.5+.6)),10.)*.55;c=mix(c,mt*(1.2-abs(rm-.5)),smoothstep(0.,.05,rm));vec3 tb=mix(vec3(.10,.012,.03),vec3(.26,.03,.06),fbm(p*vec2(1.5,9.)));c=mix(c,tb*exp(-max(0.,r2-R1)*.8),smoothstep(1.,1.05,rm));}}
  else if(W==24){ /* the funhouse mirror */
    float am=.55+.45*sin(T*.31+E.x);vec2 q=p;q.x*=1.+.17*am*sin(p.y*2.4+T*.55+M.y*2.);q.y+=.055*sin(p.y*2.6-T*.45+M.x*2.)+.025*sin(q.x*3.+T*.7);float sw=sin(Q*3.14159);q=rt(sw*3.4*exp(-r*1.1))*q*(1.+sw*1.4*sin(r*7.-T*3.)*.35);q*=1.04;c=mix(W0(q),W1(q),smoothstep(.4,.6,Q));float bd=sin(p.y*3.2+T*.55+M.y*2.);c*=.90+.15*bd;c+=vec3(1.,.93,.90)*pow(max(0.,sin(p.x*1.6+p.y*.8+bd*.9)),36.)*.30;
    vec2 b=vec2(asp(),1.)-.0;float ed=min(b.x-abs(p.x),b.y-abs(p.y));float bs=.052;vec2 bq=vec2(abs(p.x)>b.x-bs*2.?p.y:p.x,0.);float bi=floor(bq.x/.13);float on=.45+.55*step(.5,fract(bi*.5+floor(T*3.)*.5));float bl=length(vec2(fract(bq.x/.13)*.13-.065,ed-bs));c=mix(c,vec3(.36,.012,.05),smoothstep(bs*2.+.004,bs*2.,ed));c+=vec3(1.,.68,.40)*on*(.0011/(bl*bl+.0009))*.55*step(ed,.2);c=mix(c,vec3(1.,.94,.80),smoothstep(.030,.024,bl)*on);}
  else if(W==25){ /* inside the glass */
    float y=p.y*.5+.5;c=mix(vec3(.45,.13,.075),vec3(1.,.72,.40),pow(max(y,0.),1.2));c=mix(c,vec3(1.,.90,.72),smoothstep(.75,1.1,y)*.6);c+=vec3(1.,.80,.5)*.18*pow(vn(vec2(p.x*2.+p.y*.4,T*.15)),2.);for(int i=0;i<4;i++){float k=float(i),sc=3.+k*3.2;vec2 q=vec2(p.x*sc+.18*sin(T*1.3+p.y*4.+k),p.y*sc-T*(1.7+k*.5));float cx=floor(q.x),h1=h21(vec2(cx,k+E.x));q.y+=h1*9.;vec2 id=floor(q),f=fract(q)-.5;f.x+=(h21(id)-.5)*.4;float rd=.10+.16*h21(id+2.),l=length(f)/rd;float on=step(.62,h21(id+5.));c+=vec3(1.,.95,.85)*on*(smoothstep(1.,.86,l)*smoothstep(.62,.95,l)*.40+smoothstep(.28,.10,length(f/rd-vec2(-.35,.4)))*.7);}}
  else if(W==26){ /* looking down into the pool */
    vec2 g;float w=waves(p,g);vec2 am=vec2(vn(p*2.2+T*.35),vn(p*2.2+7.-T*.3))-.5;vec2 q=p+g*.03+am*.11;vec2 tq=q*9.,tf=abs(fract(tq)-.5);float th=h21(floor(tq));c=mix(vec3(.10,.50,.54),vec3(.30,.73,.72),.45+.25*th);c=mix(c,vec3(.78,.93,.90),smoothstep(.46,.49,max(tf.x,tf.y))*.55);vec2 bq=abs(q)-vec2(asp()*.72,.66);float bd=max(bq.x,bq.y);c=mix(c,mix(vec3(.55,.03,.10),vec3(.98,.93,.87),step(.5,h21(floor(tq)+3.))),step(abs(bd),.055)*step(max(tf.x,tf.y),.47)*.75);
    float ca=pow(1.-abs(vn(p*4.2+am*3.4+T*.32)*2.-1.),5.)+.7*pow(1.-abs(vn(p*6.6-am*3.+4.-T*.25)*2.-1.),7.);c+=vec3(.95,1.,.94)*ca*.24+vec3(1.)*clamp(w,-.3,1.)*.25;c*=1.-.18*dot(p,p)/3.;}
  float mk=X;if(Y==1){ /* the waterline climbs */
    float e=p.y*.5+.5-(X*1.35-.12)-.022*sin(p.x*5.+T*3.)-.014*sin(p.x*11.-T*4.)-.10*(1.-X)*sin(p.x*1.7+T);mk=smoothstep(.004,-.004,e);float fz=vn(p*24.+vec2(T,T*3.));c=mix(c,vec3(.93,1.,.97),smoothstep(.0,-.05,-abs(e)-.05+.05)*0.+smoothstep(.030,.0,abs(e))*(.45+.55*fz)*step(X,.995));}
  else if(Y==2){ /* the surf runs down the window and leaves somewhere new behind it */
    float e=(1.-(p.y*.5+.5))-(X*1.5-.2)-.035*sin(p.x*3.+T*1.5)-.025*sin(p.x*8.-T*2.)-.05*vn(p*6.+T);mk=smoothstep(.004,-.004,e);float bz=vn(p*18.+T*2.)*.6+vn(p*43.-T*3.)*.4;float k=smoothstep(-.32,0.,e)*step(X,.995);c=mix(c,vec3(.97,1.,.98),clamp(k*k*smoothstep(.62-k*.6,.70-k*.35,bz),0.,1.));}
  else if(Y==3){ /* a scallop shell opens */
    vec2 q=p-vec2(0.,-.55);float a1=atan(q.x,q.y),rr=length(q),ed=X*X*3.6*(1.+.045*abs(cos(a1*5.2)))*mix(pow(max(cos(a1*.5),.0),.55),1.,X*X);float e=rr-ed;mk=smoothstep(.004,-.004,e);c=mix(c,vec3(1.,.88,.80),smoothstep(.030,.0,abs(e))*step(X,.995));}
  else if(Y==4){float n=fbm(p*1.6+E.y*8.+vec2(0.,X*.8));mk=smoothstep(n*.75-.06,n*.75+.14,X*1.05-.10);c=mix(c,vec3(1.,.93,.90),(1.-mk)*mk*2.2*step(X,.995));}
  else if(Y>4){vec2 b=vec2(asp(),1.);float l=length(p0),a0=atan(p0.y,p0.x),px=2./R.y,D=length(b);
    if(Y==5){ /* through the hole in the middle */
      float e=l-(pow(X,2.4)*(D+.25)+.012);mk=smoothstep(px,-px,e);c*=mix(1.,.25,smoothstep(-.16*X-.02,0.,e)*step(X,.98));}
    else if(Y==6){ /* down the plughole: spiral blades close over it */
      float v=fract(a0/6.28318*4.+log(l+.12)*1.15-X*1.6),k=X*X*(3.-2.*X)*1.02;mk=smoothstep(k,k-.012,v);if(X>.99)mk=1.;c*=mix(1.,.55,smoothstep(k-.16,k,v)*step(X,.97));}
    else if(Y==7){ /* tiles turn over, one after another */
      float n=b.x>1.?5.:6.;vec2 g=p0*n*.5+.5*vec2(0.),id=floor(g),f=fract(g)*2.-1.;float dl=((id.x+b.x*n*.5)+(n*.5-id.y))/(b.x*n+n);float k=clamp(X*2.3-dl*1.15-.12*h21(id),0.,1.);k=k*k*(3.-2.*k);mk=step(abs(f.x),k)*step(.001,k);c=mix(c,vec3(1.,.96,.92),.75*(1.-k)*mk);if(X>.99)mk=1.;}
    else if(Y==8){ /* the glass breaks */
      vec2 g=p0*3.1+E.yz*7.;vec2 id=floor(g);float d1=9.,d2=9.;vec2 w1=vec2(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 q=id+vec2(i,j),z=q+.1+.8*vec2(h21(q),h21(q+11.));float d=length(g-z);if(d<d1){d2=d1;d1=d;w1=q;}else if(d<d2)d2=d;}
      float k=clamp(X*2.4-length((w1-E.yz*7.)/3.1)*.55-.5*h21(w1+3.),0.,1.);float e=(d2-d1)*.9-k*k*1.5;mk=smoothstep(.012,-.012,e)*step(.001,k);c=mix(c,vec3(.95,1.,1.),smoothstep(.10,.0,abs(e))*step(.001,k)*step(X,.98)*.8);if(X>.99)mk=1.;}
    else if(Y==9){ /* the film slips a frame */
      float e=1.06-(p0.y-sl+1.06)-1.;e=p.y+1.;mk=step(0.,e);c=mix(c,vec3(.02,.008,.010),step(1.,abs(p.y))*step(X,.995));if(p.y>-1.12&&p.y<-1.){mk=1.;}if(X>.995)mk=1.;}
    else if(Y==10||Y==13){ /* bubbles climb and join; or sequins, on the slant */
      float n=Y==10?5.:15.;vec2 g=p0*n;g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g)-.5;vec2 q=(id+.5)/n;float w=Y==10?q.y*.5+.5:(q.x/b.x*.5+.5+.5-q.y*.5)*.5;float k=clamp((X*1.7-w-.10*h21(id)*(Y==10?2.:1.))*(Y==10?1.7:3.2),0.,1.);float rd=k*.78,e=length(f)-rd;mk=smoothstep(px*n,-px*n,e);
      if(Y==10)c=mix(c,vec3(1.,.93,.78),smoothstep(-.09,0.,e)*step(k,.999)*.85);else c=mix(c,vec3(1.),smoothstep(.2,.9,sin(k*3.14159))*(.25+.5*step(.6,h21(id))));if(X>.99)mk=1.;}
    else if(Y==11){ /* a parasol goes up in your face */
      float R1=pow(X,1.7)*(D*1.35),e=l-R1*(1.+.035*abs(cos(a0*7.)));mk=smoothstep(px,-px,e);float bw=.46*(1.-X*.4);float in1=smoothstep(-px,px,e+bw);float st=step(.5,fract((a0+X*2.4)/6.28318*7.));vec3 sc=mix(vec3(.985,.93,.86),vec3(.79,.06,.13),st)*(.80+.2*smoothstep(-bw,0.,e));c=mix(c,sc,in1*step(X,.985));}
    else if(Y==12){ /* a flower opens */
      float pt=.52+.48*pow(abs(cos(a0*3.+X*1.7)),.7),e=l-pow(X,1.6)*(D*2.1)*pt;mk=smoothstep(px,-px,e);c=mix(c,vec3(.93,.42,.44),smoothstep(-.10,-.0,e)*.7*step(X,.98));if(X>.985)mk=1.;}
    else if(Y==14){ /* a ball rolls right across */
      float rb=1.16,cx=-b.x-rb*1.05+X*(2.*b.x+rb*2.1)*1.02;vec2 q=p0-vec2(cx,0.);float d=length(q)/rb;mk=step(p0.x,cx);if(d<1.){float z=sqrt(1.-d*d);vec3 n=vec3(q/rb,z);float ro=-cx/rb;float yy=n.x*cos(ro)+n.z*sin(ro),zz=-n.x*sin(ro)+n.z*cos(ro);float lt=.45+.6*max(0.,dot(n,normalize(vec3(-.4,.6,.6))));vec3 bc=mix(vec3(.97,.92,.84),vec3(.62,.03,.09),step(abs(yy),.50));bc=mix(bc,vec3(.97,.92,.84),step(length(vec2(yy,n.y)),.27)*step(0.,zz));c=bc*lt+smoothstep(.975,.99,dot(n,normalize(vec3(-.35,.55,.75))));mk=1.;}if(X>.99)mk=1.;}
    else if(Y==15){ /* mirrored panels swing round */
      float n=b.x>1.?5.:4.,g=(p0.x/b.x*.5+.5)*n,id=floor(g),f=fract(g)*2.-1.;float k=clamp(X*1.9-id/n*.8,0.,1.);k=k*k*(3.-2.*k);mk=step(abs(f),k)*step(.001,k);c=mix(c,vec3(.86,.95,.95)*(.7+.3*sin(p0.y*2.+f*3.)),(1.-k)*.9);if(X>.99)mk=1.;}
  }
  c+=(h21(gl_FragCoord.xy+fract(T)*61.)-.5)*.016;o=vec4(c*mk,mk);}`);
/* ---- solid things: models made in Blender (redesign/models/build.py), lit by the same room the mirrors see ---- */
var MESH={"oyster":[0,6014,120280,33984],"lid":[188248,6014,308528,33984],"coupe":[376496,4446,465416,25200],"wine":[515816,1323,542276,7344],"disc":[556964,294,562844,1296],"parasol":[565436,3166,628756,15648],"ring":[660052,2231,704672,12672],"lantern":[730016,5428,838576,30762],"crab":[900100,1891,937920,10800],"limb":[959520,285,965220,1428],"claw":[968076,1235,992776,6696],"palm":[1006168,11593,1238028,30900],"orchid":[1299828,1593,1331688,8184],"star":[1348056,2541,1398876,14040],"slab":[1426956,20,1427356,30],"shark":[1427416,3817,1503756,18876]},MN={},mvao={},mbuf={},m3=false,
pm=mk(`layout(location=0)in vec4 a;layout(location=1)in vec4 an;layout(location=2)in vec2 auv;layout(location=3)in vec4 am;layout(location=4)in vec4 i0;layout(location=5)in vec4 q;layout(location=6)in vec4 i2;layout(location=7)in vec4 i3;layout(location=8)in vec4 i4;layout(location=9)in vec4 i5;layout(location=10)in vec4 i6;
uniform vec2 V;uniform float K;uniform vec4 Cq;uniform vec3 Ct;uniform float Mi;out vec3 n,P,ob;out vec2 u;flat out vec4 g,h,s,x;out float ao;flat out float mt;flat out float L,dm;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 l=a.xyz*1.6,N=an.xyz;ob=l;vec3 hs=vec3(i2.x,i2.y,i2.x)*.5;
  if(Mi==4.){float lv=mix(.17,.72,i3.y),R=.92*pow((lv-.15)/.63,.42);l=vec3(l.x*R,lv+.010*sin(l.x*7.+i5.z)*i3.y,l.z*R);N=vec3(0.,1.,0.);}
  else if(Mi==10.){float pt=floor(am.z*255.+.5);if(pt>.5){float an1=(pt<1.5?1.:-1.)*i5.z*.85;vec2 pv=vec2(-.22,0.);float c=cos(an1),s1=sin(an1);l.xy=pv+mat2(c,s1,-s1,c)*(l.xy-pv);N.xy=mat2(c,s1,-s1,c)*N.xy;}}
  else if(Mi==14.){hs.z=i6.w;}
  else if(Mi==11.){float b=(l.y+1.)*.5;l.x+=b*b*.02*sin(i5.z*.6)+.012*sin(i5.z*1.7+l.x*5.+l.z*4.)*smoothstep(.1,.6,length(l.xz));l.y+=.016*sin(i5.z*1.3+l.x*6.+l.z*3.)*smoothstep(.1,.7,length(l.xz));}
  else if(Mi==15.){hs=vec3(i2.x*.5);if(am.z>.002){float an1=-i3.y*.62;vec2 pv=vec2(.50,-.075);float c=cos(an1),s1=sin(an1);l.xy=pv+mat2(c,s1,-s1,c)*(l.xy-pv);}
    float b=clamp((.45-l.x)/1.6,0.,1.),wg=sin(i5.z-b*2.6)*b*b*.42;l.z+=wg;N.xz+=vec2(cos(i5.z-b*2.6)*b*.5*N.z,0.);}
  vec3 p=rot(Cq,i0.xyz+rot(q,l*hs))+Ct;n=rot(Cq,rot(q,N/max(hs/hs.x,.001)));P=vec3(p.xy,p.z-K);u=auv;ao=am.x;mt=floor(am.y*255.+.5);L=i0.w;g=i2;h=i3;s=i4;x=i5;dm=i6.w;
  float cw=max((K-p.z)/K,.02);gl_Position=vec4(p.xy*2./V,(cw*8.02-.32)/7.98,cw);}`,S.REF+`
precision highp sampler2DArray;uniform sampler2DArray A,G;uniform float Tm,Mi;uniform vec3 I[${NP}],Am,Ke;in vec3 n,P,ob;in vec2 u;flat in vec4 g,h,s,x;in float ao;flat in float mt;flat in float L,dm;out vec4 o;
vec3 pic(float ly,float big,vec2 t,float ca){vec3 f=I[int(ly+.5)];vec2 k=ca>f.x?vec2(1.,f.x/ca):vec2(ca/f.x,1.);vec2 st=t*vec2(.5,-.5)*k+clamp(f.yz,k*.5,1.-k*.5);return big>=0.?texture(G,vec3(st,big)).rgb:texture(A,vec3(st,ly)).rgb;}
const vec3 Ld=vec3(-.46,.66,.60);
vec3 pal(float i){return i<.5?vec3(1.,.16,.20):i<1.5?vec3(.05,.86,.80):i<2.5?vec3(1.,.80,.10):i<3.5?vec3(1.,.40,.78):i<4.5?vec3(.20,.50,1.):i<5.5?vec3(1.,.50,.08):i<6.5?vec3(.50,.92,.22):vec3(.68,.42,1.);}
void main(){vec3 v=normalize(P),N=normalize(n);if(dot(N,v)>0.)N=-N;vec3 l=normalize(Ld),H=normalize(l-v);float nl=dot(N,l),df=smoothstep(-.35,1.,nl),nv=clamp(-dot(N,v),0.,1.),fr=pow(1.-nv,4.),al=s.y,sp=pow(max(dot(N,H),0.),60.);float occ=mix(.22,1.,ao*ao);
  vec3 lt=(Am*(.62+.38*N.y)+Ke*df*1.05)*occ,R=reflect(v,N),c=vec3(0.);float a=al;
  if(mt<.5){ /* mother of pearl */
    float w=fbm(ob.xy*2.1+s.w*7.),t=nv*2.2+w*2.6+length(ob.xy)*1.3;vec3 ir=.5+.5*cos(t*3.6+vec3(0.,1.3,2.5));c=mix(vec3(.95,.89,.86),mix(vec3(.98,.62,.68),vec3(.48,.84,.82),ir.y),.24+.42*ir.x)*lt;c=mix(c,c*vec3(1.16,.96,.98),.8);c+=world(R)*(.10+.4*fr)*occ+vec3(1.,.96,.92)*(sp*.8+.16*pow(max(0.,sin(t*5.+ob.x*4.)),12.)*df);float sc=length((ob.xy-vec2(.05,.16))/vec2(.15,.12));c*=mix(vec3(.55,.42,.52),vec3(1.),smoothstep(.75,1.15,sc+.2*w));c=mix(c,vec3(.32,.22,.29)*lt,smoothstep(.93,.985,u.y));}
  else if(mt<1.5){float w=fbm(ob.xy*6.+s.w*3.);c=mix(vec3(.30,.24,.28),vec3(.80,.70,.67),w)*mix(vec3(1.),vec3(.62,.80,.78),smoothstep(.45,.7,vn(ob.xy*4.+9.))*.6)*lt*1.05+sp*.12;}
  else if(mt<2.5){c=world(R)*(.10+.95*fr)+vec3(1.,.97,.92)*(pow(max(dot(N,H),0.),140.)*1.6+.10*pow(1.-nv,2.));a=(.045+.62*pow(1.-nv,2.2))*al;o=vec4(c*h.x*al,a);return;}
  else if(mt<4.5){float lv=mix(.17,.72,h.y);if(h.y<.02||(mt<3.5&&ob.y>lv))discard;vec2 b=vec2((mt<3.5?atan(ob.z,ob.x)*3.:ob.x*9.),(mt<3.5?ob.y*11.-Tm*(.7+.8*h21(vec2(floor(atan(ob.z,ob.x)*3.),s.w))):ob.z*9.));vec2 f=fract(b)-.5;float bb=smoothstep(.17,.08,length(f))*step(.62,h21(floor(b)+s.w));vec3 am=mix(vec3(.88,.40,.16),vec3(1.,.74,.42),clamp((ob.y-.1)*1.5+.3*nv,0.,1.));c=am*(Am*.7+Ke*.75)+am*.25+vec3(1.,.93,.78)*bb*.55+world(R)*(.05+.35*fr);if(mt>3.5)c=am*.80+world(R)*vec3(1.,.85,.7)*(.14+.4*fr)+vec3(1.,.95,.82)*(smoothstep(.93,1.,length(ob.xz))*.55+bb*.5);a=.80*al;}
  else if(mt<5.5||(mt>7.5&&mt<8.5)){ /* striped canvas */
    float k=floor(u.x*16.),f=abs(fract(u.x*16.)-.5);vec3 A1=h.z<.5?vec3(.93,.42,.42):h.z<1.5?vec3(.60,.03,.10):h.z<2.5?vec3(.06,.42,.43):vec3(.95,.66,.26),B=vec3(.97,.91,.83);float on=step(.5,fract(k*.5));if(fract(s.w*3.3)>.6&&mt<6.)on=step(.5,fract(u.y*3.4));if(mt>6.)on=1.-on;c=mix(A1,B,on);
    vec2 wv=ob.xy*g.x*.8;c*=.93+.07*sin(wv.x)*sin(wv.y);c*=mix(.72,1.,smoothstep(.0,.05,abs(f-.5)));c*=lt*1.12;c+=c*.16*max(0.,-nl);}
  else if(mt<6.5)c=world(R)*vec3(1.05,.76,.44)*1.1*occ+vec3(1.,.85,.6)*sp;
  else if(mt<7.5)c=vec3(.42,.24,.15)*lt;
  else if(mt<9.5){float st=step(.5,fract(u.x*9.+.25)),e=smoothstep(.02,.0,abs(fract(u.x*18.+.5)-.5)*.5);vec3 A1=h.z<.5?vec3(.78,.05,.11):h.z<1.5?vec3(.05,.42,.43):vec3(.96,.52,.48);c=mix(A1,vec3(.98,.93,.87),st)*lt*1.05;c+=world(R)*(.05+.40*fr)+vec3(1.)*(sp*.55+smoothstep(.985,.995,dot(N,H))*.35);c*=1.-.25*e*step(.5,1.-st);}
  else if(mt<10.5){ /* paper, with the light inside */
    float an=atan(ob.x,abs(ob.z))/1.5708;if(ob.z<0.&&false)an=-an;vec3 p2=pic(L,x.y,vec2(an*.96,ob.y/.94*.96),g.x/g.y);float e=1.-abs(ob.y);c=p2*(.62+.62*nv)+vec3(1.,.40,.18)*(.13+.20*e)*(.4+.6*nv)+p2*Ke*max(0.,nl)*.25;c*=mix(.70,1.,ao)*(.93+.07*sin(ob.y*400.));}
  else if(mt<11.5)c=vec3(.52,.03,.09)*lt*(.7+.5*sin(u.x*90.));
  else if(mt<13.5){ /* mirror mosaic */
    vec2 gr=Mi==8.?vec2(40.,18.):Mi==9.?vec2(9.,6.):vec2(16.,9.);vec2 qv=u*gr,id=floor(qv),f=abs(fract(qv)-.5);float r1=h21(id+x.x),r2=h21(id+7.3);vec3 M1=normalize(N+(vec3(r1,r2,.5)-.5)*.42),W=world(reflect(v,M1));vec3 ti=mt>12.5?vec3(1.12,.30,.33):x.w>.5?vec3(1.08,.56,.58):vec3(.70,.96,1.04);
    c=W*mix(vec3(1.),ti,.72)*(.45+.65*occ)+ti*lt*.16;c+=vec3(1.,.95,.9)*smoothstep(.965,1.,dot(M1,H))*1.1;c*=mix(.30,1.,smoothstep(.5,.42,max(f.x,f.y)));}
  else if(mt<14.5)c=vec3(.23,.15,.13)*lt*(.8+.2*sin(u.y*160.))+Ke*.25*pow(1.-nv,3.);
  else if(mt<15.5){c=mix(vec3(.025,.070,.065),vec3(.06,.17,.13),h21(floor(ob.xy*40.)))*lt*1.5*ao+Ke*vec3(1.,.55,.4)*.20*pow(1.-nv,2.);}
  else if(mt<16.5){float vv=smoothstep(.35,.0,abs(fract(u.x*9.)-.5))*.0+.5+.5*sin(u.x*44.+u.y*3.);c=mix(vec3(.50,.015,.17),vec3(.90,.30,.44),smoothstep(.0,.9,u.y))*(.88+.12*vv);c=mix(c,vec3(1.,.82,.80),smoothstep(.86,1.,u.y)*.5+.35*smoothstep(.40,.5,abs(u.x-.5)));c=c*lt*1.1+c*.18*max(0.,-nl)+sp*.10;}
  else if(mt<17.5)c=mix(vec3(.42,.0,.10),vec3(.98,.72,.28),smoothstep(.55,.0,u.y))*lt*1.15+sp*.25;
  else if(mt<18.5){float w=vn(ob.xy*34.);c=mix(vec3(.80,.27,.17),vec3(1.,.66,.48),smoothstep(.55,.8,w)*.6+.3*ao)*lt*1.35+sp*.10;}
  else if(mt>19.5){if(mt<20.5){float n1=vn(ob.xy*7.+ob.z*3.),ln=smoothstep(-.10,.03,ob.y+.045*(n1-.5)+.05*smoothstep(.3,1.,ob.x));vec3 bk=mix(vec3(.17,.29,.34),vec3(.27,.42,.47),n1*.6+.4*vn(ob.xy*31.));c=mix(vec3(.90,.92,.90),bk,ln);
      float gl=(ob.x-.30)*22.+ob.y*3.;if(gl>0.&&gl<5.&&abs(ob.y+.02)<.10)c*=mix(1.,.45,smoothstep(.20,.05,abs(fract(gl)-.5)));
      vec2 cq=P.xy*.016;float ca=pow(max(0.,1.-abs(sin(cq.x+sin(cq.y*1.3+Tm*1.1)*1.4)+cos(cq.y*.9+sin(cq.x*1.1-Tm*.9)*1.3))*.8),5.);c=c*lt*1.25+vec3(.75,1.,.96)*ca*.30*max(0.,N.y)+world(R)*(.05+.25*fr)+sp*.35;}
    else if(mt<21.5)c=vec3(1.,.98,.93)*lt*1.35+sp*.4;else if(mt<22.5)c=vec3(.62,.13,.17)*lt*mix(.5,1.2,ao);else c=vec3(.012)+vec3(1.)*pow(max(dot(N,H),0.),24.)*.9;}
  else{c=vec3(.93,.87,.82)*lt;vec3 gc=h.z<.5?vec3(1.,.35,.32):h.z<1.5?vec3(.2,.8,.78):h.z<2.5?vec3(1.,.76,.5):pal(h.z-3.);c=mix(c*.75,gc*1.2,h.y*.8);c+=world(R)*.22*fr;}
  c*=h.x;if(a<.004)discard;o=vec4(c*a,a);}`);
/* what stands in for which flat drawing */
function solid(p){var r=p[11];if(r<8)return 0;if(r===8)return ["lantern"];if(r===9)return ["ring"];if(r===20)return ["crab"];if(r===21)return ["limb"];if(r===22)return ["claw"];if(r===24)return ["parasol"];if(r===25)return p[13]>.02?["wine","disc","coupe"]:["coupe"];if(r===27)return [p[27]>0?"lid":"oyster"];if(r===31)return [p[14]>.5?"orchid":"palm"];if(r===33)return ["star"];if(r===34)return ["slab"];if(r===36)return ["shark"];return 0;}
function load3(){fetch("models.bin?v=5d8bd6e8").then(function(r){return r.arrayBuffer();}).then(function(b){var vb3=gl.createBuffer(),eb=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,vb3);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b,gl.STATIC_DRAW);
  Object.keys(MESH).forEach(function(k,i){var m=MESH[k],o=m[0],va=mvao[k]=gl.createVertexArray();MN[k]=i;gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);[[4,gl.SHORT,true,0],[4,gl.BYTE,true,8],[2,gl.UNSIGNED_SHORT,true,12],[4,gl.UNSIGNED_BYTE,true,16]].forEach(function(d,j){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,d[0],d[1],d[2],20,o+d[3]);});
    mbuf[k]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mbuf[k]);gl.bufferData(gl.ARRAY_BUFFER,F*4*8,gl.DYNAMIC_DRAW);for(j=0;j<7;j++){gl.enableVertexAttribArray(4+j);gl.vertexAttribPointer(4+j,4,gl.FLOAT,false,F*4,j*16);gl.vertexAttribDivisor(4+j,1);}var j;});gl.bindVertexArray(null);m3=true;}).catch(function(){});}
/* the light in each place: what is all around, and the lamp */
var LIGHT={1:[.30,.38,.42,.82,.80,.74],2:[.10,.26,.32,.40,.70,.72],18:[.52,.34,.38,.85,.58,.50],19:[.50,.50,.52,.92,.84,.72],20:[.34,.16,.17,1.05,.56,.38],26:[.44,.52,.54,.92,.90,.84],25:[.50,.32,.20,1.05,.80,.52],17:[.36,.13,.14,.95,.62,.50],9:[.56,.50,.50,.80,.74,.70],8:[.56,.46,.46,.85,.70,.62],23:[.34,.24,.22,.95,.80,.66]},L0=[.42,.32,.32,.88,.72,.64];
function meshes(list){var by={},k;list.forEach(function(p){solid(p).forEach(function(k){(by[k]=by[k]||[]).push(p);});});var li=wNow&&LIGHT[wNow.k]||L0;gl.useProgram(pm.p);var u=pm.u;gl.uniform2f(u.V,W,H);gl.uniform1f(u.K,K);gl.uniform1f(u.Tm,calm()?20:T);gl.uniform4fv(u.Cq,cam.q);gl.uniform3fv(u.Ct,cam.t);gl.uniform3f(u.Am,li[0],li[1],li[2]);gl.uniform3f(u.Ke,li[3],li[4],li[5]);
  ["slab","shark","star","palm","orchid","oyster","lid","crab","limb","claw","parasol","ring","lantern","wine","disc","coupe"].forEach(function(k){var a=by[k];if(!a)return;var n=Math.min(a.length,MAX);for(var i=0;i<n;i++)buf.set(a[i],i*F);gl.bindBuffer(gl.ARRAY_BUFFER,mbuf[k]);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,n*F),gl.DYNAMIC_DRAW);gl.uniform1f(u.Mi,MN[k]);gl.bindVertexArray(mvao[k]);
    var g=k==="coupe";gl.depthMask(!g);if(g){gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);}gl.drawElementsInstanced(gl.TRIANGLES,MESH[k][3],gl.UNSIGNED_SHORT,MESH[k][2],n);if(g){gl.cullFace(gl.BACK);gl.drawElementsInstanced(gl.TRIANGLES,MESH[k][3],gl.UNSIGNED_SHORT,MESH[k][2],n);gl.disable(gl.CULL_FACE);}gl.depthMask(true);});gl.bindVertexArray(null);}
/* back to front; anything solid gets real depth */
function batch(list){if(!m3)return quads(list);var run=[],kind=-1;
  if(cur&&cur.deep&&!leaving){var a=[],b=[],z=[];list.forEach(function(p){var r=p[11];if(r===29)z.push(p);else if(solid(p))a.push(p);else b.push(p);});quads(z);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);if(a.length)meshes(a);quads(b);gl.disable(gl.DEPTH_TEST);return;}
  function flush(){if(!run.length)return;if(kind){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clear(gl.DEPTH_BUFFER_BIT);meshes(run);gl.disable(gl.DEPTH_TEST);}else quads(run);run=[];}
  list.forEach(function(p){var s=solid(p)?1:0;if(p[11]===9){if(kind!==0){flush();kind=0;}run.push(p);flush();kind=1;run.push(p);return;}if(s!==kind){flush();kind=s;}run.push(p);});flush();}
/* the booth's red curtain */
var pv=mk(`in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`,`uniform vec2 R;uniform float O,T;out vec4 o;
void main(){vec2 p=gl_FragCoord.xy/R;float side=p.x<.5?p.x:1.-p.x,edge=.5*(1.-O)+.012*sin(p.y*7.+T*1.3)*(1.-p.y);if(side>edge+.002)discard;
  float n=side/max(edge,.02);float x=n*11.*max(.55,R.x/R.y*.72)+.30*sin(p.y*3.1+n*7.)*(1.-p.y)+sin(T*.6+n*5.)*.05;
  float f=.5+.5*sin(x*6.2832);float f2=.5+.5*sin(x*2.1+1.);
  vec3 c=mix(vec3(.13,.004,.030),vec3(.66,.030,.070),pow(f,1.4)*.85+.15*f2);c+=vec3(.42,.10,.10)*pow(f,9.)*.6;
  float l=length((p-vec2(.5,.56))*vec2(R.x/R.y*.72,1.));c*=mix(1.12,.34,smoothstep(.10,.95,l));c*=mix(.55,1.,smoothstep(0.,.05,edge-side+.004));o=vec4(c,1.);}`);
var vb=gl.createVertexArray();gl.bindVertexArray(vb);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
var infoF=new Float32Array(NP*3);INFO.forEach(function(v,i){infoF.set(v,i*3);});
/* two things painted by hand, stroke by stroke: a palm and an orchid */
var SP=512;function paintSprites(){var t=arr(4,SP,2);function cv(f){var c=document.createElement("canvas");c.width=c.height=SP;var x=c.getContext("2d");x.lineCap="round";f(x);put3(4,cv.n++,SP,c);}cv.n=0;function r(a,b){return a+Math.random()*(b-a);}
  cv(function(x){var i,k;for(i=0;i<60;i++){x.strokeStyle=i%4?"#12060b":"#3a1a1e";x.lineWidth=i%4?5:1.4;var o=r(-6,6);x.beginPath();x.moveTo(196+o*1.5,512);x.quadraticCurveTo(208+o,330,262+o*.7,170);x.stroke();}
    var fr=[[-1.45,190,.9],[-1.05,205,.7],[-.62,200,.5],[-.15,185,.42],[.35,195,.45],[.8,215,.6],[1.2,215,.8],[1.6,190,1],[-1.9,150,1.1],[2.0,150,1.15],[.1,150,.7]];fr.forEach(function(f){var a=f[0],L=f[1],dx=Math.sin(a)*L,dy=-Math.cos(a)*L*.62,ex=262+dx,ey=170+dy+L*f[2]*.55,cx=262+dx*.55,cy=170+dy*1.25;for(k=0;k<190;k++){var u=k/190,m=1-u,px=m*m*262+2*m*u*cx+u*u*ex,py=m*m*170+2*m*u*cy+u*u*ey,tx=2*m*(cx-262)+2*u*(ex-cx),ty=2*m*(cy-170)+2*u*(ey-cy),l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;var s=k%2?1:-1,ln=Math.sin(Math.min(1,u*1.05+.10)*3.0)*r(26,46)+4;if(k%4===3)continue;x.strokeStyle=k%9===0?"#5a2b2a":k%3?"#13070c":"#24100f";x.lineWidth=r(.7,1.6);x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+tx*ln*.5-ty*s*ln*.5,py+ty*ln*.5+tx*s*ln*.5,px+tx*ln*.95-ty*s*ln*.42,py+ty*ln*.9+tx*s*ln*.42+ln*.75);x.stroke();}});});
  cv(function(x){function petal(a,L,w,c1,c2,n){x.save();x.translate(256,262);x.rotate(a);for(var i=0;i<n;i++){var u=r(-1,1),e=Math.sqrt(1-u*u*.85),g=x.createLinearGradient(0,0,0,-L);g.addColorStop(0,c1[0]);g.addColorStop(.55,c1[1]);g.addColorStop(1,c2[i%c2.length]);x.strokeStyle=g;x.globalAlpha=r(.35,.95);x.lineWidth=r(1.5,5);x.beginPath();x.moveTo(u*6,0);x.bezierCurveTo(u*w*.9,-L*.25,u*w*1.25,-L*.62,u*w*.55+r(-2,2),-L*e*r(.93,1));x.stroke();}x.restore();}
    var d=["#1d020c","#5d0a26"],l=["#a01f45","#8b1237","#c04560","#74102f"];[2.25,-2.25,0].forEach(function(a){petal(a,215,62,d,l,420);});[1.28,-1.28].forEach(function(a){petal(a,228,104,["#2a0412","#7c1034"],["#b32c50","#98183f","#d0607a","#84143a"],620);});petal(Math.PI,105,50,["#f0c27a","#b01c3c"],["#e9808a","#c2304f","#f3b3a4"],240);x.globalAlpha=1;for(var i=0;i<90;i++){x.fillStyle=i%3?"#f5d29a":"#fff1da";x.beginPath();x.arc(256+r(-13,13),258+r(-15,13),r(1,3.6),0,7);x.fill();}});mips(4);}
/* sequins remember where you brushed them */
var SQ=72,sq=new Float32Array(SQ*SQ),sqB=new Uint8Array(SQ*SQ);(function(){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.R8,SQ,SQ);[["MIN_FILTER","LINEAR"],["MAG_FILTER","LINEAR"],["WRAP_S","CLAMP_TO_EDGE"],["WRAP_T","CLAMP_TO_EDGE"]].forEach(function(a){gl.texParameteri(gl.TEXTURE_2D,gl["TEXTURE_"+a[0]],gl[a[1]]);});gl.activeTexture(gl.TEXTURE0);})();
function sqUp(){for(var i=0;i<sq.length;i++)sqB[i]=sq[i]*255;gl.activeTexture(gl.TEXTURE3);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,SQ,SQ,gl.RED,gl.UNSIGNED_BYTE,sqB);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.activeTexture(gl.TEXTURE0);}

/* ---- small maths ---- */
function mul(a,b){return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
function ax(x,y,z,a){var s=Math.sin(a/2);return [x*s,y*s,z*s,Math.cos(a/2)];}
function qx(a){return ax(1,0,0,a);}function qy(a){return ax(0,1,0,a);}function qz(a){return ax(0,0,1,a);}
function turn(q,v){var x=q[0],y=q[1],z=q[2],w=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return [v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a];}
function look(n){ /* a turn that faces a card along n, keeping its head up */
  var l=Math.hypot(n[0],n[1],n[2])||1;return mul(qy(Math.atan2(n[0],n[2])),qx(-Math.asin(clamp(n[1]/l,-1,1))));}
function clamp(x,a,b){return x<a?a:x>b?b:x;}
function ease(x){x=clamp(x,0,1);return x*x*(3-2*x);}
function rnd(i,k){var x=Math.sin(i*127.1+(k||0)*311.7+13.7)*43758.5453;return x-Math.floor(x);}
function mixn(a,b,t){return a+(b-a)*t;}

/* ---- state ---- */
var NC=innerWidth<700?96:136,cards=[],bits=[],on=false,leaving=false,cur=null,count=0,since=0,T=0,last=0,began=0,W=1,H=1,K=1000,m=600,ptr={x:1e5,y:1e5,vx:0,vy:0,down:false,moved:0};
var night=0,curtain=0,back=null,spinQ=[0,0,0,1],sv=[0,.25],mine=[],shocks=[],touched=0,over=null,parts=[],prevShell=null,leftAt=0,burst0=1,wNow=null,wOld=null,clicks=[],par=[0,0];
function card(i){return {i:i,img:i%NP,prev:0,mx:1,p:[0,0,0],v:[0,0,0],q:[0,0,0,1],w:0,h:0,t:{},round:0,dim:1,lit:0,b:0,al:1,delay:0,curl:0,wave:0,fold:0,dome:0,tint:0,ph:rnd(i,9)*6.28,up:false};}
function img(c,i){if(c.img===i)return;if(c.mx>.5)c.prev=c.img;c.img=i;c.mx=c.w<3?1:0;}
function asp(c){return INFO[c.img][0];}
function fit(t,i,s){var a=INFO[i][0];if(a>1){t.w=s;t.h=s/a;}else{t.h=s;t.w=s*a;}}   /* s: the long side */
function area(t,i,s){var a=Math.sqrt(INFO[i][0]);t.w=s*a;t.h=s/a;}                   /* s: about the same size whatever the shape */
function cover(t){t.p=[0,0,0];t.q=qx(0);t.w=W*1.01;t.h=H*1.01;t.b=0;}
function age(){return T-since;}
function deal(kind,n,fill){var p=shuffle(pool(kind)),j=0;if(fill)p=p.concat(shuffle(pool(fill).filter(function(i){return p.indexOf(i)<0;})));cards.forEach(function(c,i){if(i>=(n||NC))return;if(mine.indexOf(c.img)>=0&&c.lead)return;img(c,p[j++%p.length]);});}
/* the photos you chose travel with you: cards 0-2 carry them */
function leads(){mine.forEach(function(i,k){cards[k].lead=true;img(cards[k],i);});}
function keep(i){var k=mine.indexOf(i);if(k>=0)mine.splice(k,1);mine.unshift(i);mine.length=Math.min(mine.length,3);}
function world(k,o){var w={k:k,x:0,z:0,q:0,e:[Math.random()*90,Math.random(),Math.random(),Math.random()],a:-1,b:-1};for(var n in o)w[n]=o[n];return w;}
function ring(x,y){clicks.unshift({x:x/(H/2),y:y/(H/2),t:T});clicks.length=Math.min(clicks.length,6);}
function shock(x,y,f){shocks.push({x:x,y:y,t:T,f:f||1});if(shocks.length>4)shocks.shift();}

/* ---- each frame ---- */
function put(p,q,w,h,layer,o){o=o||{};var a=[p[0],p[1],p[2],layer,q[0],q[1],q[2],q[3],w,h,1,o.round||0,o.dim===undefined?1:o.dim,o.lit||0,o.hue||0,o.mir||0,o.b||0,o.al===undefined?1:o.al,0,o.prev||0,o.mx===undefined?1:o.mx,o.big===undefined?-1:o.big,o.ph||0,o.tint||0,o.curl||0,o.wave||0,o.fold||0,o.dome||0];a.up=o.up;parts.push(a);return a;}
function step(now){
  if(!on)return;W=stage.clientWidth;H=innerHeight;m=Math.min(W*1.12,H);K=Math.max(W,H)*1.35;
  var dt=clamp((now-last)/1000,.001,.034);last=now;T+=dt;ptr.vx*=Math.exp(-dt*7);ptr.vy*=Math.exp(-dt*7);
  var el=(now-began)/1000,quick=calm(),shell=cur&&cur.shell;
  if(!leaving){S.burst=quick?1:clamp((el-.30)/1.15,0,1);S.spin=quick?0:Math.pow(clamp(el/1.3,0,1),2)*9;if(shell)S.burst=Math.min(S.burst,1-ease((T-born-.4)/1));else if(prevShell)S.burst=Math.min(S.burst,ease((T-born)/.7));}
  else{var o=(now-leftAt)/1000;S.burst=quick?0:Math.min(burst0,1-ease((o-.25)/.85));S.spin=quick?0:-Math.pow(1-clamp(o/1.3,0,1),2)*5;}
  night+=((leaving?0:1)-night)*(quick?1:1-Math.exp(-dt*(leaving?4:2.6)));S.night=night<.004?0:night;
  S.mix=(S.mix||0)+((leaving?0:1)-(S.mix||0))*(quick?1:1-Math.exp(-dt*3));
  if(cur){var hz=cur.hor===undefined?.14:typeof cur.hor==="function"?cur.hor():cur.hor;S.hor=(S.hor==null?hz:S.hor)+(hz-(S.hor==null?hz:S.hor))*(1-Math.exp(-dt*(cur.rush||3)));}
  S.at=!leaving&&cur&&(shell||(prevShell&&S.burst<1))?(shell?cur.shell():prevShell()):null;if(S.at)S.mix=1;
  curtain+=((cur&&cur.curtain&&!leaving?1:0)-curtain)*(quick?1:1-Math.exp(-dt*5));
  var px=Math.abs(ptr.x)>5e4?0:ptr.x/(H/2),py=Math.abs(ptr.y)>5e4?0:ptr.y/(H/2);par[0]+=(px-par[0])*(1-Math.exp(-dt*4));par[1]+=(py-par[1])*(1-Math.exp(-dt*4));
  camera(dt);
  if(wNow)wNow.x=leaving?Math.max(0,wNow.x-dt*2.4):Math.min(1,wNow.x+dt*(quick?99:wNow.fade||(wNow.wipe>4?.95:1.7)));
  if(wOld){if(!wNow||leaving)wOld.x-=dt*(leaving?2.4:1.5);if(wOld.x<=0||(wNow&&wNow.x>=1&&!leaving))wOld=null;}
  S.skip=!!((wNow&&wNow.x>=1)||(wOld&&wOld.x>=1&&!(wNow&&false)));
  if(going&&T-going>2.8)next();
  if(cur&&!leaving){sv[0]*=Math.exp(-dt*1.5);sv[1]+=((quick?0:cur.spin===undefined?.2:cur.spin)-sv[1])*(1-Math.exp(-dt*1.4));spinQ=mul(mul(qx(sv[0]*dt),qy(sv[1]*dt)),spinQ);
    var tk=cur;if(tk.tick)tk.tick(dt);
}
}
/* one camera for the whole journey. It leans with your hand, drifts, and swings into each new place the way you came */
var cam={q:[0,0,0,1],t:[0,0,0],r:[0,0,0],v:[0,0,0],x:[0,0,0],xv:[0,0,0]};
var WAY={0:[.0,.0,.0,0,0,-260],1:[.42,0,0,0,-.35,-200],2:[-.45,0,0,0,.30,-160],3:[0,0,0,0,0,-700],4:[.22,-.20,0,0,-.45,-150],5:[0,0,.5,0,0,-1500],6:[0,0,1.9,0,0,-500],7:[0,.55,0,.15,0,-200],8:[0,-.20,-.12,0,0,420],9:[.7,0,0,0,.5,0],10:[.30,0,0,0,-.4,-100],11:[-.55,0,.5,0,0,-500],12:[0,0,-1.2,0,0,-400],13:[0,.45,.12,-.2,0,0],14:[0,-.60,0,-.35,0,-150],15:[0,.70,0,.2,0,-100]};
function arrive(sc,first){var w=sc.world&&sc.world.wipe||0,a=WAY[w]||WAY[0],k=first||calm()?0:count<6?.0:1;cam.r=[a[0]*k,a[1]*k,a[2]*k];cam.x=[a[3]*W*k,a[4]*H*k,a[5]*k];cam.v=[0,0,0];cam.xv=[0,0,0];}
function camera(dt){var i,k=leaving?60:7.5,d=2*Math.sqrt(k)*.86;for(i=0;i<3;i++){cam.v[i]+=(-cam.r[i]*k-cam.v[i]*d)*dt;cam.r[i]+=cam.v[i]*dt;cam.xv[i]+=(-cam.x[i]*k-cam.xv[i]*d)*dt;cam.x[i]+=cam.xv[i]*dt;}
  var fl=!cur||cur.full||cur.flat||cur.curtain||(wNow&&[19,23,26,22].indexOf(wNow.k)>=0),to=calm()||fl||leaving?0:count<=5?.45:1;cam.a=(cam.a||0)+(to-(cam.a||0))*(1-Math.exp(-dt*2));
  var yaw=cam.r[1]+cam.a*(par[0]*.085+.030*Math.sin(T*.23)),pit=cam.r[0]+cam.a*(-par[1]*.075+.020*Math.sin(T*.31+1)),rol=cam.r[2]+cam.a*.010*Math.sin(T*.19);cam.e=[yaw,pit,rol];cam.q=mul(mul(qz(rol),qx(pit)),qy(yaw));cam.t=[cam.x[0],cam.x[1],cam.x[2]];}
function paint(w,cw,ch){if(!w||w.x<=0)return;var a=w.a<0?0:w.a,b=w.b<0?a:w.b;gl.useProgram(pw.p);var u=pw.u;gl.uniform2f(u.R,cw,ch);gl.uniform2f(u.M,par[0],par[1]);gl.uniform1f(u.T,calm()?20:T+w.e[0]);gl.uniform1f(u.X,w.wipe?w.x:ease(w.x));gl.uniform1f(u.Z,w.z);gl.uniform1f(u.Q,w.q);
  var n=0;while(n<NP&&got[n])n++;gl.uniform1f(u.NL,Math.max(1,n));gl.uniform1i(u.W,w.k);gl.uniform1i(u.Y,w.x<1&&!leaving&&!calm()&&w===wNow?w.wipe||0:0);var ot=w===wOld&&wNow&&wNow.x<1&&!leaving&&!calm();var ce=cam.e||[0,0,0],on1=w===wNow&&!leaving;gl.uniform4f(u.Cm,on1?ce[0]:0,on1?-ce[1]:0,on1?ce[2]*.5:0,cur&&cur.full?.5:1.5);gl.uniform1i(u.V,ot?wNow.wipe||0:0);gl.uniform1f(u.O,ot?wNow.x:0);gl.uniform4f(u.E,w.e[0],w.e[1],w.e[2],w.e[3]);gl.uniform4f(u.L,a,w.a<0?-1:sharp(a),b,w.b<0?-1:sharp(b));
  var f=[];for(var i=0;i<6;i++){var c=clicks[i];f.push(c?c.x:0,c?c.y:0,c?T-c.t:-1);}gl.uniform3fv(u["C[0]"],f);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(vb);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);}
function behind(now,cw,ch){if(!on||!ready)return;if(wOld)paint(wOld,cw,ch);if(wNow)paint(wNow,cw,ch);}
function shellHome(){var r=spot.getBoundingClientRect();return [r.left+r.width/2-W/2,H/2-(r.top+r.height/2),0,Math.min(r.width,r.height)/2];}
function render(now,cw,ch){
  if(!on)return;var dt=clamp((now-(render.t||now))/1000,.001,.034),home=shellHome(),a=age(),quick=calm();render.t=now;parts.length=0;
  shocks=shocks.filter(function(s){return T-s.t<2.2;});
  if(cur)cards.forEach(function(c){
    var t=c.t;t.p=[0,0,-600];t.q=qx(0);t.w=t.h=0;t.b=3;t.round=0;t.lit=0;t.hue=0;t.dim=1;t.al=1;t.jump=false;t.stiff=300;t.curl=t.wave=t.fold=t.dome=0;t.tint=0;t.up=false;t.two=false;t.slab=0;
    var late=quick?1:clamp((a-c.delay)/.9,0,1),wait=!quick&&a<c.delay,i;
    if(leaving){var o=(now-leftAt)/1000;t.p=[home[0]+(rnd(c.i,1)-.5)*home[3],home[1]+(rnd(c.i,2)-.5)*home[3],-40];t.q=mul(qy(o*7+c.i),qx(o*5));t.w=t.h=o>.2?0:c.w;t.round=c.round;t.stiff=90;late=1;wait=false;}
    else{cur.place(c,t,c.i);
      if(!t.still)shocks.forEach(function(s){var dx=t.p[0]-s.x,dy=t.p[1]-s.y,d=Math.hypot(dx,dy)+1,ag=T-s.t,wv=Math.sin(clamp(ag*5-d/H*4,0,Math.PI))*Math.exp(-ag*.8)*s.f;t.p[0]+=dx/d*wv*H*.16;t.p[1]+=dy/d*wv*H*.16;t.p[2]+=wv*H*.22;});}
    if(wait)t.stiff=0;
    var s=t.stiff*(.10+.90*Math.pow(late,2.2));
    if(quick||t.jump){c.p=t.p.slice();c.v=[0,0,0];c.q=t.q.slice();c.w=t.w;c.h=t.h;if(t.jump)c.round=t.round;}
    else if(!wait){var d=2*Math.sqrt(s)*(late<1?.80:1),n=3,h=dt/n;for(var kk=0;kk<n;kk++)for(i=0;i<3;i++){c.v[i]+=((t.p[i]-c.p[i])*s-c.v[i]*d)*h;c.p[i]+=c.v[i]*h;}
      var f=1-Math.exp(-dt*Math.sqrt(s)*.62),dot=c.q[0]*t.q[0]+c.q[1]*t.q[1]+c.q[2]*t.q[2]+c.q[3]*t.q[3],g=dot<0?-1:1,l=0;for(i=0;i<4;i++){c.q[i]+=(t.q[i]*g-c.q[i])*f;l+=c.q[i]*c.q[i];}l=Math.sqrt(l)||1;for(i=0;i<4;i++)c.q[i]/=l;
      if(c.w<2&&t.w>2){c.h=c.w*t.h/t.w;}c.w+=(t.w-c.w)*f;c.h+=(t.h-c.h)*f;}
    var e=quick?1:1-Math.exp(-dt*9);["b","dim","al","curl","wave","fold","dome"].forEach(function(k){c[k]+=(t[k]-c[k])*(k==="fold"?1:e);});c.lit+=(t.lit-c.lit)*(1-Math.exp(-dt*16));if(c.round!==t.round&&(late>.12||quick||c.w<3))c.round=t.round;c.hue=t.hue;c.tint=t.tint;c.mx=Math.min(1,c.mx+dt*2.6);c.up=t.up;
    if(c.w>1&&c.h>1&&c.al>.01){var big=Math.max(c.w,c.h)*K/Math.max(K-c.p[2],50)>W*.30&&Math.max(c.w,c.h)>300?sharp(c.img):-1;
      put(c.p,c.q,c.w,c.h,got[c.img]?c.img:c.prev&&got[c.prev]?c.prev:0,{round:c.round,dim:c.dim,lit:c.lit,hue:c.hue,mir:leaving?1:got[c.img]?(t.two?-1:0):1,b:c.b,al:c.al,prev:c.prev,mx:c.mx,big:big,ph:t.ph===undefined?c.ph+T*3:t.ph,tint:c.tint,curl:c.curl,wave:c.wave,fold:c.fold,dome:c.dome,up:c.up});}
  });
  if(cur&&cur.deep&&m3&&!leaving)cards.forEach(function(c){if(c.w>4&&c.al>.3&&c.t.slab)put(c.p,c.q,c.w,c.h,0,{round:34,dome:c.t.slab,lit:c.lit,hue:c.hue,dim:c.dim});});
  if(cur&&cur.extra&&!leaving)cur.extra(dt);
  for(var b=bits.length;b--;){var o=bits[b];o.l-=dt;if(o.l<=0){bits.splice(b,1);continue;}o.v[1]-=700*dt*(o.g===undefined?1:o.g);for(var x=0;x<3;x++){o.v[x]*=Math.exp(-dt*1.1);o.p[x]+=o.v[x]*dt;}if(o.glow)put(o.p,qx(0),o.s,o.s,0,{round:30,hue:2,dim:1.5*Math.min(1,o.l*1.3)});else put(o.p,mul(qy(T*o.r),qx(T*o.r*.7+o.r)),o.s,o.s,0,{mir:1,dim:1.15,al:Math.min(1,o.l*3),up:true});}
  parts.sort(function(p,q){return p[2]-q[2];});
  var lo=parts.filter(function(p){return !p.up;}),hi=parts.filter(function(p){return p.up;});
  gl.viewport(0,0,cw,ch);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);batch(lo);
  if(curtain>.004){gl.disable(gl.BLEND);gl.useProgram(pv.p);gl.uniform2f(pv.u.R,cw,ch);gl.uniform1f(pv.u.O,1-curtain*1.03);gl.uniform1f(pv.u.T,quick?0:T);gl.bindVertexArray(vb);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);}
  batch(hi);if(leaving&&now-leftAt>(quick?60:1350))finish();
}
function quads(list){var n=Math.min(list.length,MAX);if(!n)return;for(var i=0;i<n;i++)buf.set(list[i],i*F);
  gl.useProgram(pc.p);gl.uniform2f(pc.u.V,W,H);gl.uniform4fv(pc.u.Cq,cam.q);gl.uniform3fv(pc.u.Ct,cam.t);gl.uniform1f(pc.u.K,K);gl.uniform1f(pc.u.Y,ready);gl.uniform1f(pc.u.Tm,calm()?20:T);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,buf,0,n*F);gl.bindVertexArray(vao);gl.drawElementsInstanced(gl.TRIANGLES,idx,gl.UNSIGNED_SHORT,0,n);gl.bindVertexArray(null);}

/* ---- moving through it ---- */
function flash(){if(calm())return;flashEl.animate([{opacity:.92},{opacity:0}],{duration:520,easing:"ease-out"});}
function sprinkle(p,n,g){if(calm()||(count>5&&!(cur&&cur.mirrors)))return;for(var i=0;i<n&&bits.length<150;i++){var a=Math.random()*6.283,s=180+Math.random()*620;bits.push({p:[p[0],p[1],p[2]+30],v:[Math.cos(a)*s,g===0?Math.sin(a)*s:Math.abs(Math.sin(a))*s+160,Math.random()*300],s:5+Math.random()*11,r:3+Math.random()*7,l:1.1+Math.random()*1.1,g:g});}}
function embers(p,n,s){if(calm())return;for(var i=0;i<n&&bits.length<230;i++){var a=Math.random()*6.283,v=s*(.6+Math.random()*4.2);bits.push({p:[p[0]+Math.cos(a)*s*.2,p[1]+Math.sin(a)*s*.2,p[2]+20],v:[Math.cos(a)*v,Math.sin(a)*v+s*.8,(Math.random()-.3)*s*3],s:s*(.10+Math.random()*.20),r:1,l:.5+Math.random()*1.3,g:.22,glow:1});}}
function cls(c){root.classList.remove("grab","point","none");if(c)root.classList.add(c);}
function go(sc){
  prevShell=cur&&cur.shell?cur.shell:null;going=0;tapping=null;born=T;sc.fresh0=Object.assign({},sc);var first=!cur,full=cur&&cur.full,old=wNow;cur=sc;since=T;over=null;shocks=[];clicks=[];
  cards.forEach(function(c,i){c.lead=false;c.delay=first?.36+rnd(i,7)*.5:rnd(i,count)*.36;});leads();
  if(old&&old.x>0){if(!wOld||old.x>=wOld.x)wOld=old;}wNow=null;
  if(full&&old&&old.a>=0&&!(sc.world&&sc.world.wipe)){var c=cards[0];keep(old.a);img(c,old.a);c.mx=1;c.p=[0,0,0];c.v=[0,0,0];c.q=qx(0);c.w=W;c.h=H;c.b=0;c.al=1;c.dim=1;c.round=0;c.lead=true;c.delay=0;if(wOld)wOld.x=Math.min(wOld.x,.6);}
  sc.enter();arrive(sc,first);if(sc.world)wNow=sc.world;if(wNow&&wOld&&wOld!==wNow&&wNow.k===wOld.k&&sc.sameWorld){wNow=wOld;wOld=null;}
  cls(sc.cls||"point");count++;bars(wNow?BARS[wNow.k]||"#2a0f14":"#3b0a18");}
var BARS={1:"#04222b",2:"#02090f",3:"#0a030a",4:"#2a0a12",5:"#3a0a16",6:"#2a0f14",7:"#5a1220",8:"#d98f92",9:"#c99a92",10:"#4b1020",12:"#3a0713",15:"#2a0f14",17:"#2b0509",18:"#7e3f5a",19:"#c79a77",20:"#8c3036",21:"#1a0509",22:"#2b0509",23:"#5d0a14",25:"#9a4f25",26:"#1f8286"},meta=document.querySelector("meta[name=theme-color]"),bar0=meta.content;
function bars(c){meta.content=c||bar0;document.body.style.background=root.style.background=c||"";}
var going=0,tapping=null,born=0;
function next(){if(leaving||!on)return;touched=T;go(window.tripScenes.next(count));}
/* the arrow: let the scene make its exit, then follow it. Twice means now */
function onward(){if(leaving||!on)return;touched=T;if(!going&&cur&&cur.leave&&!calm()&&age()>.6){going=T;cur.leave();}else next();}
/* a scene says it is done: play it again, for as long as anyone likes */
function round(){if(leaving||!on||!cur)return;if(going||cur.door)return next();var c=cur;if(c.again)return c.again();
  if(tapping){var p=tapping;tapping=null;c.k=0;return c.click(p[0],p[1],p[2]);}
  var o=c.fresh0;for(var k in c)if(!(k in o))delete c[k];for(k in o)if(typeof o[k]!=="object")c[k]=o[k];c.fresh0=o;since=T;cards.forEach(function(d,i){d.lead=false;d.delay=rnd(i,count+3)*.3;});c.enter();}
/* the song, set in config.js: either an audio file, which plays unseen, or a YouTube link, which plays in YouTube's own small player.
   A file has to start inside the click itself, or phones keep it silent */
var tube=(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(window.SONG||"")||[])[1],song=window.SONG&&!tube?new Audio():null,box=null,fade=0;
if(song){song.preload="none";song.loop=true;song.src=window.SONG;}
function sing(){if(tube||!song)return;clearInterval(fade);song.volume=1;song.currentTime=0;var p=song.play();if(p)p.catch(function(){});}
function show(){if(!tube||box)return;box=document.createElement("iframe");box.id="song";box.title="Music";box.allow="autoplay; encrypted-media";box.referrerPolicy="strict-origin-when-cross-origin";
  box.src="https://www.youtube-nocookie.com/embed/"+tube+"?autoplay=1&playsinline=1&rel=0&loop=1&playlist="+tube;ui.appendChild(box);}
function boxed(){if(!box)return null;var q=box.getBoundingClientRect();return [q.left-W/2,H/2-q.bottom,q.right-W/2,H/2-q.top];}
function hush(){if(box){box.remove();box=null;}if(!song)return;var n=0;clearInterval(fade);fade=setInterval(function(){song.volume=Math.max(0,song.volume-.08);if(song.volume<.05||n++>16){clearInterval(fade);song.pause();}},50);}
document.addEventListener("visibilitychange",function(){if(!song||!on||leaving)return;if(document.hidden)song.pause();else{var p=song.play();if(p)p.catch(function(){});}});
function start(){
  if(on||S.dragged)return;load();if(!built){want=true;S.swell=1;return;}NC=innerWidth<700?96:136;on=true;leaving=false;S.on=true;S.mix=0;S.hor=null;S.swell=0;night=0;curtain=0;bits=[];spinQ=qx(.12);sv=[0,2.6];T=0;touched=0;render.t=0;mine=[];count=0;cur=null;wNow=wOld=null;bigUse=bigUse.map(function(){return 0;});
  back=document.activeElement;document.body.style.paddingTop=stage.offsetHeight+"px";root.classList.add("tripping");ui.hidden=false;
  $("bar").inert=document.querySelector("main").inert=document.querySelector("footer").inert=spot.inert=true;
  W=stage.clientWidth;H=innerHeight;m=Math.min(W*1.12,H);K=Math.max(W,H)*1.35;last=began=performance.now();window.tripScenes.reset();
  var h=shellHome();cards=[];for(var i=0;i<NC;i++){var c=card(i),x=(rnd(i,1)-.5)*1.5,y=(rnd(i,2)-.4)*1.5;c.p=[h[0]+x*h[3],h[1]+y*h[3],0];c.v=[x*900,y*900+200,rnd(i,3)*500];c.q=mul(qy(3.14+rnd(i,4)*4),qx(rnd(i,5)*4));cards.push(c);}
  history.pushState({tab:document.body.dataset.tab,trip:1},"");$("on").focus({preventScroll:true});show();
  S.before=step;S.after=render;S.behind=behind;go(window.tripScenes.next(0));S.wake();}
function close(){if(on&&!leaving)history.back();}
function leave(){if(!on||leaving)return;leaving=true;hush();leftAt=performance.now();burst0=S.burst;cls("");bars();ui.hidden=true;S.wake();}
function finish(){on=leaving=false;S.on=false;S.skip=false;S.before=S.after=S.behind=null;S.burst=S.night=S.spin=S.mix=0;S.at=S.hor=null;cur=null;wNow=wOld=null;root.classList.remove("tripping");document.body.style.paddingTop="";
  $("bar").inert=document.querySelector("main").inert=document.querySelector("footer").inert=spot.inert=false;if(keyed&&back&&back.focus)back.focus({preventScroll:true});else if(document.activeElement)document.activeElement.blur();S.redraw=true;S.wake();}
addEventListener("popstate",function(){leave();});

/* ---- hands ---- */
function at(e){return [e.clientX-W/2,H/2-e.clientY];}
function pick(x,y){var best=null,bz=-1e9;cards.forEach(function(c){if(c.w<6||c.al<.3||(curtain>.5&&!c.up))return;var pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(function(s){var p=turn(c.q,[s[0]*c.w/2,s[1]*c.h/2,0]);p=turn(cam.q,[c.p[0]+p[0],c.p[1]+p[1],c.p[2]+p[2]]);var k=K/Math.max(K-p[2]-cam.t[2],20);return [(p[0]+cam.t[0])*k,(p[1]+cam.t[1])*k];}),ar=0,inside=true,i,a,b;
    for(i=0;i<4;i++){a=pts[i];b=pts[(i+1)%4];ar+=a[0]*b[1]-b[0]*a[1];}for(i=0;i<4;i++){a=pts[i];b=pts[(i+1)%4];if(((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))*(ar<0?-1:1)<0)inside=false;}
    if(inside&&c.p[2]>bz){bz=c.p[2];best=c;}});
  if(!best&&cur){bz=46;cards.forEach(function(c){if(c.w<6||(curtain>.5&&!c.up))return;var k=K/Math.max(K-c.p[2],20),d=Math.hypot(c.p[0]*k-x,c.p[1]*k-y);if(d<bz){bz=d;best=c;}});} /* a near miss still counts */
  return best;}
function tap(x,y,c){if(!cur||leaving)return;if(going)return;ring(x,y);tapping=[x,y,c];cur.click(x,y,c);tapping=null;}
var lastMove=0,keyed=false;addEventListener("keydown",function(){keyed=true;},true);addEventListener("pointerdown",function(){keyed=false;},true);
stage.addEventListener("pointerdown",function(e){if(!on||e.target.closest("button"))return;touched=T;var p=at(e);ptr.down=true;ptr.x=p[0];ptr.y=p[1];ptr.moved=0;ptr.vx=ptr.vy=0;lastMove=e.timeStamp;try{stage.setPointerCapture(e.pointerId);}catch(_){}});
stage.addEventListener("pointermove",function(e){if(!on)return;touched=T;var p=at(e),dx=p[0]-ptr.x,dy=p[1]-ptr.y,dt=Math.max((e.timeStamp-lastMove)/1000,.004);lastMove=e.timeStamp;if(Math.abs(ptr.x)>5e4)dx=dy=0;ptr.x=p[0];ptr.y=p[1];ptr.vx=ptr.vx*.5+dx/dt*.5;ptr.vy=ptr.vy*.5+dy/dt*.5;
  if(cur&&cur.move)cur.move(dx,dy,dt);
  if(ptr.down){ptr.moved+=Math.abs(dx)+Math.abs(dy);if(cur&&ptr.moved>4){if(cur.drag)cur.drag(dx,dy,dt);else{var R=m*.385;sv[1]=sv[1]*.5+dx/Math.max(dt,.008)/R*.5;sv[0]=sv[0]*.5-dy/Math.max(dt,.008)/R*.5;}}}
  else if(e.pointerType!=="touch")over=pick(p[0],p[1]);});
stage.addEventListener("pointerup",function(e){if(!on||!ptr.down)return;ptr.down=false;var ok=ptr.moved<9,p=at(e);if(e.pointerType==="touch")setTimeout(function(){if(!ptr.down)ptr.x=ptr.y=1e5;},60);if(!ok&&!leaving&&cur&&cur.drop)cur.drop(ptr.vx,ptr.vy,p[0],p[1]);if(!ok||leaving||age()<(count>1?.35:1.2))return;tap(p[0],p[1],pick(p[0],p[1]));});
stage.addEventListener("touchmove",function(e){if(on)e.preventDefault();},{passive:false});
stage.addEventListener("wheel",function(e){if(!on)return;e.preventDefault();if(leaving||!cur||age()<.5)return;touched=T;var p=at(e),k=e.deltaMode===1?18:1,d=clamp((Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*k,-160,160);ptr.x=p[0];ptr.y=p[1];if(cur.scroll)cur.scroll(d);else if(cur.drag)cur.drag(-d,-d,.03);else sv[1]=clamp(sv[1]-d*.02,-9,9);},{passive:false});
stage.addEventListener("pointercancel",function(){ptr.down=false;ptr.x=ptr.y=1e5;});stage.addEventListener("pointerleave",function(){if(!ptr.down)ptr.x=ptr.y=1e5;});
document.addEventListener("keydown",function(e){if(!on||leaving)return;if(e.key==="Escape")close();else if(e.key==="ArrowRight")onward();
  else if(e.key==="Tab"){var a=[$("on"),$("out")],i=a.indexOf(document.activeElement);e.preventDefault();a[(i+(e.shiftKey?-1:1)+a.length)%a.length].focus();}});
$("on").addEventListener("click",onward);$("out").addEventListener("click",close);
spot.addEventListener("click",function(){if(!on&&!S.dragged&&!want)sing();start();});spot.addEventListener("pointerenter",function(){S.swell=1;load();});spot.addEventListener("pointerleave",function(){S.swell=0;});spot.addEventListener("focus",load);

addEventListener("load",function(){setTimeout(function(){(window.requestIdleCallback||setTimeout)(build);},1200);});

window.trip={get built(){return built;},INFO:INFO,CAST:CAST,ax:ax,home:shellHome,NP:NP,BOOTH:BOOTH,calm:calm,pool:pool,shuffle:shuffle,draw1:draw1,mul:mul,qx:qx,qy:qy,qz:qz,turn:turn,look:look,clamp:clamp,ease:ease,rnd:rnd,mix:mixn,img:img,asp:asp,fit:fit,area:area,cover:cover,age:age,deal:deal,keep:keep,world:world,shock:shock,ring:ring,put:put,flash:flash,sprinkle:sprinkle,embers:embers,boxed:boxed,next:round,skip:next,onward:onward,go:go,start:start,sq:sq,SQ:SQ,sqUp:sqUp,ptr:ptr,par:par,
  get W(){return W;},get H(){return H;},get K(){return K;},get m(){return m;},get T(){return T;},get N(){return NC;},get cards(){return cards;},get mine(){return mine;},get spinQ(){return spinQ;},get over(){return over;},get cur(){return cur;},get on(){return on;},get ready(){return got.reduce(function(a,b){return a+b;},0);}};
})();
