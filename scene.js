/* The mirror shell: a scallop tiled like a disco ball, hanging over the sea at dusk.
   Drawn live in WebGL2 with no libraries. If WebGL is missing, the page shows sea.jpg instead. */
(function(){
"use strict";
var stage=document.querySelector(".stage"),cv=document.getElementById("scene"),spot=document.getElementById("spot"),bar=document.getElementById("bar");
var gl=cv.getContext("webgl2",{antialias:true,alpha:false,powerPreference:"high-performance"});
if(!gl){stage.classList.add("still");return;}
var calm=matchMedia("(prefers-reduced-motion: reduce)");
/* Hooks for trip.js: night 0-1, burst 0-1 (mirrors fly off), spin (extra turn), at (shell position), hor (horizon) */
var S=window.shell={on:false,night:0,burst:0,spin:0,at:null,hor:null,before:null,behind:null,after:null,ang:.16,av:0,turn:0,tv:0,twirl:performance.now()+4200,skip:false};

var ENV=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/* Noise comes from a small lookup table (one read per sample; its four channels are a cell's four corners). */
uniform sampler2D N;
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 c=texelFetch(N,ivec2(i)&255,0);return mix(mix(c.x,c.y,f.x),mix(c.z,c.w,f.x),f.y);}
vec3 vnd(vec2 p){vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f),d=6.*f*(1.-f);vec4 c=texelFetch(N,ivec2(i)&255,0);
  float k=c.x-c.y-c.z+c.w;return vec3(c.x+(c.y-c.x)*u.x+(c.z-c.x)*u.y+k*u.x*u.y,d*(vec2(c.y-c.x,c.z-c.x)+k*u.yx));}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 sky(float t){ /* t: 0 horizon, 1 zenith */
  vec3 a=vec3(.995,.835,.70),b=vec3(.965,.705,.655),c=vec3(.845,.545,.565);
  return mix(mix(a,b,smoothstep(0.,.42,t)),c,smoothstep(.4,1.15,t));}
`;
function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,"#version 300 es\nprecision highp float;\n"+src);gl.compileShader(s);
  return s;}
function prog(v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);built.push(p);made.push(function(){
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  var n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}});var u={};return {p:p,u:u};}
/* the programs are all started first and only then waited for, so the browser can build them side by side */
var made=[],built=[];

var noise=(function(){var n=256,d=new Uint8Array(n*n*4),fr=function(x){return x-Math.floor(x);},h=function(x,y){x=fr((x&255)*123.34);y=fr((y&255)*456.21);var k=x*(x+45.32)+y*(y+45.32);return fr((x+k)*(y+k))*255;};
  for(var y=0;y<n;y++)for(var x=0;x<n;x++){var o=(y*n+x)*4;d[o]=h(x,y);d[o+1]=h(x+1,y);d[o+2]=h(x,y+1);d[o+3]=h(x+1,y+1);}
  var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,d);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return t;})();
/* ---- sky and sea ---- */
var bg=prog(`in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`,ENV+`
uniform vec2 R;uniform float T,H,D;uniform vec3 S;out vec4 o;
/* sharp-crested waves; fine ones fade out with distance so nothing shimmers */
vec3 wave(vec2 p,float z){vec2 g=vec2(0);float ht=0.,a=1.,f=1.,tot=0.;vec2 q=p;mat2 m=mat2(.76,.65,-.65,.76);
  for(int i=0;i<8;i++){float k=1./(1.+pow(z*f*.030,2.2));if(k<.03)break;
    vec2 w=q*f*vec2(.72,1.)+vec2(T*.10,T*.34)*(1.+float(i)*.22)+float(i)*17.3;vec3 n=vnd(w);
    float m1=n.x*2.-1.,b=1.-abs(m1),r0=b*b;
    g+=k*(-4.*b*clamp(m1*9.,-1.,1.))*n.yz*.36;ht+=a*k*r0;tot+=a;q=m*q;f*=1.72;a*=.62;}
  return vec3(g,ht/tot);}
uniform vec3 Vw;void main(){
  vec2 px=(gl_FragCoord.xy-.5*R-Vw.xy)/Vw.z+.5*R;float y=px.y/R.y,asp=R.x/R.y,x=(px.x/R.x-.5)*asp;vec3 c;
  float sx=(S.x/R.x-.5)*asp;
  if(y>H){
    float t=(y-H)/max(1.-H,.55);c=sky(t);
    vec2 q=vec2(x*1.1+T*.004,(y-H)*4.6);
    float cl=smoothstep(.46,.82,fbm(q*vec2(1.,1.5)+3.7));
    c=mix(c,vec3(1.,.885,.80),cl*.42*smoothstep(0.,.16,t)*(1.-smoothstep(.55,1.05,t)));
    c+=vec3(.10,.085,.07)*exp(-2.4*length(vec2(x-sx,(px.y-S.y)/R.y)));
  }else{
    float d=(H-y);float z=.30/(d+.004);vec2 p=vec2(x*z*3.6,z*3.6+x*.4);
    vec3 v=wave(p,z);vec2 g=v.xy;
    float graze=1./(1.+d*9.);
    float fr=clamp(.05+.50*graze*graze+.30*clamp(-g.y*.34,-.4,1.)*(1.-graze*.6),0.,.80);
    vec3 deep=mix(vec3(.008,.135,.150),vec3(.040,.355,.350),clamp(v.z*1.5+g.x*.10,0.,1.));
    vec3 refl=sky(clamp(.12+d*.8,0.,1.));
    c=mix(deep,refl,fr);
    c+=vec3(.03,.13,.12)*smoothstep(.40,.75,v.z)*(1.-graze);                 /* light through the crests */
    /* the shell and the low sun scatter a path of sparks toward us */
    float w=.030+d*.42;float band=exp(-pow(abs(x-sx+g.x*.018)/w,1.7));
    float tilt=clamp(-g.y*.42+abs(g.x)*.05,0.,1.);
    vec2 cell=vec2(x*z*30.,log(d+.012)*74.);cell.x+=h21(vec2(floor(cell.y),3.))*9.;
    vec2 id=floor(cell),fq=fract(cell)-.5;float rn=h21(id);
    float tw=pow(.5+.5*sin(T*(1.2+2.4*rn)+rn*40.),3.);
    float dash=smoothstep(.5,.05,abs(fq.x))*smoothstep(.5,.1,abs(fq.y));
    float spark=dash*tw*step(.52,rn)*(.35+tilt);
    c+=vec3(1.,.84,.68)*band*(.16+tilt*.50+spark*1.7);
    c+=vec3(1.,.86,.74)*dash*tw*step(.93,rn)*tilt*1.1;
    c=mix(c,sky(.02),exp(-d*60.)*.50);
  }
  if(D>0.){ /* night falls: the same dusk, in oxblood and deep lagoon, with mirror-ball light crossing it */
    float l=dot(c,vec3(.3,.5,.2));vec3 n=y>H?mix(vec3(.115,.022,.070),vec3(.62,.165,.190),smoothstep(.55,.98,l)*(1.-smoothstep(0.,.8,y-H)*.75)):c*vec3(.36,.40,.46)+vec3(.02,.0,.012);
    vec2 e=(px-S.xy)/R.y;float ra=length(e)+.0001,an=atan(e.y,e.x);
    vec2 g=vec2(an*5.09296+T*.10,log(ra+.12)*5.2-T*.03),gi=floor(g),gf=fract(g)-.5;gi.x=mod(gi.x,32.);gf+=.24*(vec2(h21(gi),h21(gi+9.))-.5);
    float dot1=smoothstep(.20,.10,length(gf*vec2(1.,1.35)))*step(.42,h21(gi+4.));
    n+=vec3(1.,.62,.52)*dot1*(.05+.09*h21(gi+2.))*smoothstep(.10,.5,ra);
    c=mix(c,n,D);}
  c+=(h21(px+fract(T)*61.)-.5)*.022;
  o=vec4(c,1.);}`);
var tri=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,tri);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
var vaoBg=gl.createVertexArray();gl.bindVertexArray(vaoBg);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);

/* ---- shell geometry: ribs fan out from the hinge at the bottom ---- */
var RIBS=13,A=1.22;
function P(u,v,side){ /* u -1..1 across the fan, v 0..1 from hinge to rim */
  var th=u*A,rib=Math.abs(Math.cos(u*RIBS*Math.PI/2));      /* 1 on a rib's crest, 0 in the groove */
  var flute=Math.pow(rib,.62);
  var L=1.95*Math.pow(Math.cos(th*.90),.52)*(1+.052*(flute-.5)*v);
  var r=v*L,x=r*Math.sin(th),y=-1+r*Math.cos(th);
  var dome=.60*Math.pow(Math.sin(Math.PI*Math.pow(v,.60)*.985),.80)*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.6)),.55);
  var z=dome+.105*(flute-.35)*Math.pow(v,.8)*(1-.25*v)+.012;
  return [x,y,side*z];}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function nrm(a){var l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
var seed=11;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
var body=[],tiles=[];
function quad(arr,a,b,c,d,n,extra){[[a,0,0],[b,1,0],[c,1,1],[a,0,0],[c,1,1],[d,0,1]].forEach(function(q){arr.push(q[0][0],q[0][1],q[0][2],n[0],n[1],n[2],q[1],q[2],extra[0],extra[1],extra[2],extra[3]);});}
[1,-1].forEach(function(side){
  var i,j,N=RIBS*10,M=44;
  for(i=0;i<N;i++)for(j=0;j<M;j++){var u0=-1+2*i/N,u1=-1+2*(i+1)/N,v0=j/M,v1=(j+1)/M;
    var a=P(u0,v0,side),b=P(u1,v0,side),c=P(u1,v1,side),d=P(u0,v1,side),n=nrm(cross(sub(c,a),sub(d,b)));if(n[2]*side<0)n=[-n[0],-n[1],-n[2]];
    quad(body,a,b,c,d,n,[0,0,0,0]);}
  /* mirror tiles: rows climb each rib; the count across a rib grows as the rib widens */
  var S=.0560,rows=33;
  for(var k=0;k<RIBS;k++){
    var uc0=-1+2*k/RIBS,uc1=-1+2*(k+1)/RIBS;
    for(j=1;j<rows;j++){
      var va=.05+.95*j/rows,vb=.05+.95*(j+1)/rows,vm=(va+vb)/2;
      var m1=P(uc0+.02/RIBS,vm,1),m2=P((uc0+uc1)/2,vm,1),m3=P(uc1-.02/RIBS,vm,1);
      var wid=Math.hypot.apply(0,sub(m1,m2))+Math.hypot.apply(0,sub(m2,m3)),cnt=Math.max(1,Math.round(wid/S));
      for(i=0;i<cnt;i++){
        var g=.055,ua=uc0+(uc1-uc0)*(i+g)/cnt,ub=uc0+(uc1-uc0)*(i+1-g)/cnt,gv=(vb-va)*g;
        a=P(ua,va+gv,side);b=P(ub,va+gv,side);c=P(ub,vb-gv,side);d=P(ua,vb-gv,side);
        n=nrm(cross(sub(c,a),sub(d,b)));if(n[2]*side<0)n=[-n[0],-n[1],-n[2]];
        n=nrm([n[0]+(rnd()-.5)*.085,n[1]+(rnd()-.5)*.085,n[2]]);
        var lift=.012,q=[a,b,c,d].map(function(p){return [p[0]+n[0]*lift,p[1]+n[1]*lift,p[2]+n[2]*lift];});
        var mid=[(q[0][0]+q[2][0])/2,(q[0][1]+q[2][1])/2,(q[0][2]+q[2][2])/2];
        quad(tiles,q[0],q[1],q[2],q[3],n,[mid[0],mid[1],mid[2],rnd()]);
      }}}
});
/* the mirror ball that hangs in the Gallery: the same mirrors, in rows round a globe */
var ballB=[],ballT=[];(function(){var i,j,N=28,M=18,RW=26;function at(r,la,lo){return [r*Math.cos(la)*Math.sin(lo),r*Math.sin(la),r*Math.cos(la)*Math.cos(lo)];}
  for(j=0;j<M;j++)for(i=0;i<N;i++){var a0=(j/M-.5)*Math.PI,a1=((j+1)/M-.5)*Math.PI,o0=i/N*6.28319,o1=(i+1)/N*6.28319;quad(ballB,at(.985,a0,o0),at(.985,a0,o1),at(.985,a1,o1),at(.985,a1,o0),at(1,(a0+a1)/2,(o0+o1)/2),[0,0,0,0]);}
  for(j=0;j<RW;j++){var b0=(j/RW-.5)*Math.PI,b1=((j+1)/RW-.5)*Math.PI,bm=(b0+b1)/2,cnt=Math.max(4,Math.round(Math.cos(bm)*2*RW)),g=.05*(b1-b0);
    for(i=0;i<cnt;i++){var l0=(i+.05)/cnt*6.28319,l1=(i+.95)/cnt*6.28319,n=at(1,bm,(l0+l1)/2);n=nrm([n[0]+(rnd()-.5)*.10,n[1]+(rnd()-.5)*.10,n[2]+(rnd()-.5)*.10]);var m=at(1,bm,(l0+l1)/2);
      quad(ballT,at(1,b0+g,l0),at(1,b0+g,l1),at(1,b1-g,l1),at(1,b1-g,l0),n,[m[0],m[1],m[2],rnd()]);}}})();
function mesh(arr){var v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);
  [[0,3,0],[1,3,12],[2,2,24],[3,4,32]].forEach(function(q){gl.enableVertexAttribArray(q[0]);gl.vertexAttribPointer(q[0],q[1],gl.FLOAT,false,48,q[2]);});return {v:v,n:arr.length/12};}
var mBody=mesh(body),mTiles=mesh(tiles),mBallB=mesh(ballB),mBallT=mesh(ballT);

var VS=`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 uv;layout(location=3)in vec4 m;
uniform vec4 C;uniform vec2 R;uniform mat3 M;uniform float B,Q;out vec3 vN,vP;out vec2 vU;out float vR;out vec3 vL;
void main(){vec3 l=p,nn=n;
  if(B>0.){if(m.w==0.)l=p*(1.-smoothstep(0.,.22,B));
    else{float b=max(0.,B*1.25-.25*fract(m.w*7.3)),a=b*(6.+16.*m.w),ca=cos(a),sa=sin(a);vec3 d=p-m.xyz;
      d=vec3(d.x*ca-d.z*sa,d.y,d.x*sa+d.z*ca);nn=vec3(n.x*ca-n.z*sa,n.y,n.x*sa+n.z*ca);
      vec3 out3=normalize(vec3(m.xy-vec2(0.,-.35),m.z*.5)+.001)*vec3(1.,1.,.3);
      l=m.xyz+d*(1.-smoothstep(.55,1.05,b))*(1.+b)+out3*b*(1.6+4.6*m.w)-vec3(0.,b*b*1.1,0.);}}
  if(Q!=0.){float cq=cos(Q),sq=sin(Q);l=vec3(l.x,-1.+(l.y+1.)*cq-l.z*sq,(l.y+1.)*sq+l.z*cq);nn=vec3(nn.x,nn.y*cq-nn.z*sq,nn.y*sq+nn.z*cq);}
  vec3 w=M*l;w.z=min(w.z,4.);float k=7./(7.-w.z);vec2 s=C.xy+w.xy*C.z*k;gl_Position=vec4(s/R*2.-1.,-w.z*.2,1.);vN=M*nn;vP=w;vU=uv;vR=m.w;vL=p;}`;
var pBody=prog(VS,ENV+`uniform float In;in vec3 vN,vP,vL;in vec2 vU;in float vR;out vec4 o;
void main(){vec3 n=normalize(vN);
  if(In>0.){vec3 v=normalize(vP-vec3(0.,0.,7.));if(dot(n,v)>0.){ /* the inside, mother of pearl, blushing toward the hinge */
    n=-n;float r=length(vL.xy+vec2(0.,1.))/1.95,an=atan(vL.x,vL.y+1.),df=.5+.5*dot(n,normalize(vec3(-.35,.75,.55))),fr=pow(1.-max(dot(n,-v),0.),2.);
    vec3 ir=.5+.5*cos((r*2.3+fr*1.6+vn(vL.xy*2.3)*.7)*3.4+vec3(0.,1.4,2.7));vec3 c=mix(vec3(1.,.90,.86),mix(vec3(1.,.66,.70),vec3(.62,.90,.88),ir.y),.20+.30*ir.x);
    c=mix(vec3(.62,.10,.20),c,smoothstep(.10,.62,r));c*=.94+.06*cos(an*33.5);c*=.42+.72*df;c+=vec3(1.,.95,.9)*pow(max(dot(reflect(v,n),normalize(vec3(-.3,.7,.65))),0.),22.)*.45;
    c=mix(c,vec3(1.,.93,.88),smoothstep(.90,.985,r)*.35);o=vec4(c*mix(.35,1.,smoothstep(0.,.45,In)),1.);return;}}
  float l=.5+.5*dot(n,normalize(vec3(-.4,.7,.6)));o=vec4(mix(vec3(.20,.12,.14),vec3(.70,.55,.53),l*l),1.);}`);
/* What the mirrors see: dusk sky behind and above, sea below, a warm lamplit party behind the viewer */
var REF=ENV+`
vec3 world(vec3 d){
  float a=atan(d.x,abs(d.z)+.001);
  vec3 s=sky(clamp(d.y*1.05,0.,1.));
  vec3 sea=mix(vec3(.05,.33,.33),vec3(.015,.145,.16),clamp(-d.y*1.5,0.,1.));
  sea+=vec3(1.,.82,.66)*smoothstep(.62,.95,vn(vec2(a*16.,d.y*46.)))*.75*smoothstep(-.55,-.05,d.y);
  vec3 far=mix(sea,s,smoothstep(-.015,.015,d.y));
  vec3 rm=mix(vec3(.26,.045,.095),vec3(.055,.10,.115),smoothstep(-.35,.75,d.y+.25*sin(a*3.)));
  rm=mix(rm,vec3(.97,.86,.82),smoothstep(.40,.56,vn(vec2(a*2.2+4.,d.y*2.4+1.)))*.92);          /* satin drapes */
  rm=mix(rm,vec3(.42,.66,.65),smoothstep(.54,.66,vn(vec2(a*3.1+9.,d.y*3.3+6.)))*.9);         /* lagoon */
  vec2 g=vec2(a*5.5,d.y*6.5);vec2 id=floor(g);float b=length(fract(g)-.5-.28*(vec2(h21(id),h21(id+7.))-.5));
  rm+=vec3(1.,.83,.60)*smoothstep(.21,.06,b)*step(.46,h21(id+3.))*1.65;                         /* bulbs */
  rm+=vec3(1.,.95,.90)*smoothstep(.24,.12,abs(d.x+.42))*smoothstep(.34,.16,abs(d.y-.44))*1.35;  /* key light */
  return mix(far,rm,smoothstep(-.10,.22,d.z));}
`;
var pTile=prog(VS,REF+`uniform float T;in vec3 vN,vP,vL;in vec2 vU;in float vR;out vec4 o;
void main(){vec3 n=normalize(vN),v=normalize(vP-vec3(0,0,7.));if(dot(n,v)>.12)discard;
  vec2 e=min(vU,1.-vU);float edge=min(e.x,e.y);
  n=normalize(n+vec3((vU-.5)*.055,0.));                      /* each mirror is very slightly pillowed */
  vec3 r=reflect(v,n);vec3 c=world(r);
  c=c*vec3(.955,.965,.97)*(.90+.18*vR)+.012;
  float f=pow(1.-max(dot(-v,n),0.),4.);c=mix(c,vec3(1.,.90,.84),f*.35);
  c*=mix(.55,1.,smoothstep(0.,.075,edge));
  c+=vec3(1.,.93,.87)*.32*smoothstep(.12,.05,e.y)*step(.5,vU.y)*smoothstep(0.,.03,edge);  /* bevel catches the light */
  /* soft depth in the grooves between ribs */
  o=vec4(c,1.);}`);
/* starburst glints on the few mirrors that face the light */
var pGlint=prog(`layout(location=1)in vec3 n;layout(location=2)in vec2 uv;layout(location=3)in vec4 m;
uniform vec4 C;uniform vec2 R;uniform mat3 M;uniform float T,B,Q;out vec2 q;out float I;
void main(){vec3 l=m.xyz,nn=n;if(Q!=0.){float cq=cos(Q),sq=sin(Q);l=vec3(l.x,-1.+(l.y+1.)*cq-l.z*sq,(l.y+1.)*sq+l.z*cq);nn=vec3(nn.x,nn.y*cq-nn.z*sq,nn.y*sq+nn.z*cq);}vec3 w=M*l,N=normalize(M*nn);vec3 v=normalize(w-vec3(0,0,7.));vec3 r=reflect(v,N);
  float s=max(dot(r,normalize(vec3(-.42,.44,.80))),max(dot(r,normalize(vec3(.62,-.10,.78))),dot(r,normalize(vec3(.1,.86,.45)))));
  I=smoothstep(.9955,.9998,s)*step(.05,N.z)*step(.45,m.w)*max(0.,1.-B*4.);q=uv*2.-1.;float k=7./(7.-w.z);
  vec2 p=C.xy+w.xy*C.z*k+q*C.z*(.10+.30*I)*step(.001,I);gl_Position=vec4(p/R*2.-1.,-w.z*.2-.05,1.);}`,
 `in vec2 q;in float I;out vec4 o;void main(){vec2 a=abs(q);float s=exp(-a.x*26.)*exp(-a.y*4.2)+exp(-a.y*26.)*exp(-a.x*4.2)+.55*exp(-dot(q,q)*38.);
  o=vec4(vec3(1.,.95,.88)*s*I*max(0.,1.-dot(q,q)),0.);}`);
var ready=false,KP=gl.getExtension("KHR_parallel_shader_compile");
var W=0,H=0,dpr=1,t0=performance.now(),raf=0,seen=true,tx=0,ty=0,mx=0,my=0;
/* The canvas is always as tall as the view on Home. Making a new drawing surface is slow, so when the stage grows or shrinks between tabs the same one just
   slides: its bottom edge stays on the stage's, the stage hides the rest, and only the bottom H rows are drawn. It is only remade for a new window size. */
var q=1,last=0,tall=0,wide=0,vh=0,slid=null;
function fit(){dpr=Math.min(devicePixelRatio||1,innerWidth<700?1.75:1.5)*q;var w=Math.min(stage.clientWidth,innerWidth);vh=Math.round(Math.min(stage.clientHeight,innerHeight*1.5));
  var need=Math.max(vh,innerHeight);if(w!==wide||need>tall||need<tall*.8){wide=w;tall=need;cv.style.height=tall+"px";}
  W=Math.round(w*dpr);H=Math.round(vh*dpr);var h=Math.round(tall*dpr);if(cv.width!==W||cv.height!==h){cv.width=W;cv.height=h;}
  if(slid!==vh-tall){slid=vh-tall;cv.style.transform="translateY("+slid+"px)";}}
/* If a device can't keep up, draw at a lower resolution, a little at a time, and go back up once it copes again. If drawing less does not make it
   any faster (a phone saving its battery holds every page to 30 a second), the picture gets its sharpness back. If it is hopeless, hold a still frame. */
var gaps=[],was=0,from=1,easy=0,stuck=false,worst=0,where=false;
function pace(now){var dt=now-last;last=now;if(dt>400){gaps=[];return true;}gaps.push(dt);if(gaps.length<40)return true;
  var lim=S.on?24:42,good=S.on?21:36;if(S.on!==where){where=S.on;gaps=[];was=0;return true;}
  gaps.sort(function(a,b){return a-b;});var mid=gaps[20];gaps=[];
  if(was){var better=mid<was*.9;was=0;if(!better){q=from;stuck=true;}}
  if(mid<good){easy++;if(q<1&&easy>=8&&worst<3){easy=0;q=Math.min(1,q/.84);}return true;}
  if(mid>lim&&!stuck&&q>.45){if(q<1||easy)worst++;easy=0;was=mid;from=q;q*=mid>42?.72:.84;return true;}
  easy=0;return mid<90;}
var pv=[0,0,0],pw=0;
/* Home has no stage, so there is nothing to draw there. The view is drawn once out of sight (the first drawing is the slow one), and the journey's getting-ready work goes on */
var primed=false,chores=false;
function draw(now){
  fit();if(!W)return;if(!H){chores=false;if(primed){gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);if(S.prep)chores=S.prep(W,cv.height);return;}H=cv.height;chores=true;}primed=true;
  var t=calm.matches?6:(now-t0)/1000+6;if(S.before)S.before(now);var c=stage.getBoundingClientRect(),s=spot.getBoundingClientRect();
  mx+=(tx-mx)*.045;my+=(ty-my)*.045;
  var dt=Math.min(.05,Math.max(.001,(now-(S.t0||now))/1000));S.t0=now;
  if(!calm.matches&&!S.on){ /* it floats: rocks a little, and every so often rolls over by itself */
    if(now>S.twirl){S.twirl=now+5000+Math.random()*4000;S.tv+=(Math.random()<.5?-1:1)*7.6;S.av+=(Math.random()-.5)*.5;}
    S.av+=(-S.ang*5-S.av*.7+Math.sin(t*.8)*.22)*dt;S.ang+=S.av*dt;S.ang=Math.max(-.6,Math.min(.6,S.ang));
    S.tv*=Math.exp(-dt*1.15);var home2=Math.round(S.turn/6.28318)*6.28318;if(Math.abs(S.tv)<2.5)S.tv+=(home2-S.turn)*dt*5;S.turn+=S.tv*dt;
  }else{S.ang*=.9;S.av=0;}
  var mo=S.mouth,gap=0,face=1;
  /* in the solar system you go round the shell, so it turns as you do. Afterwards it comes back round to the front, but never while its mouth is open */
  if(S.pov){pv[0]=S.pov.yaw;pv[1]=S.pov.tip;pv[2]=S.pov.roll;pw+=(1-pw)*Math.min(1,dt*6);}else if(!mo&&pw){pv[0]-=Math.round(pv[0]/6.28318)*6.28318;pw*=Math.exp(-dt*5);if(pw<.002)pw=0;}
  var own=1-.8*pw,yaw=S.spin+S.turn+(calm.matches?.30:.50*Math.sin(t*.31)+mx*.45)*own+pv[0]*pw,pit=(-.04+my*.14)*own+pv[1]*pw,rl=pv[2]*pw;
  if(mo){gap=mo.o;var half=Math.round(yaw/Math.PI),k1=Math.min(1,gap*2.5);k1=k1*k1*(3-2*k1);face=half%2?-1:1;yaw+=(half*Math.PI+mo.yaw-yaw)*k1;pit+=(.10-pit)*k1;rl*=1-k1;}
  var ball=!S.on&&document.body.dataset.tab==="gallery",mB=ball?mBallB:mBody,mT=ball?mBallT:mTiles;if(ball){yaw=calm.matches?.3:t*.32;pit=.16;rl=0;}
  var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
  var M=[cy,sp*sy,-cp*sy, 0,cp,sp, sy,-sp*cy,cp*cy];
  if(rl){var c0=Math.cos(rl),s0=Math.sin(rl);for(var i0=0;i0<9;i0+=3){var a0=M[i0],b0=M[i0+1];M[i0]=c0*a0-s0*b0;M[i0+1]=s0*a0+c0*b0;}}
  if(mo){var cr=Math.cos(mo.roll),sr=Math.sin(mo.roll);for(var i1=0;i1<9;i1+=3){var a1=M[i1],b1=M[i1+1];M[i1]=(cr*a1-sr*b1)*mo.sx;M[i1+1]=(sr*a1+cr*b1)*mo.sy;}}
  /* the half that faces us drops like a jaw, the other leans back a little */
  function halves(u,n,only){if(gap<.001){gl.uniform1f(u.Q,0);gl.drawArrays(gl.TRIANGLES,0,n);return;}for(var e=0;e<2;e++){var fore=(e?-1:1)===face;if(only&&!fore)continue;gl.uniform1f(u.Q,face*(fore?1.16:-.26)*gap);gl.drawArrays(gl.TRIANGLES,e*n/2,n/2);}}
  var rad=Math.min(s.width,s.height)/2*dpr*.95,X=(s.left+s.width/2-c.left)*dpr,Y=H-(s.top+s.height/2-c.top)*dpr;
  var hor=1-parseFloat(getComputedStyle(stage).getPropertyValue("--horizon"));if(S.hor!=null)hor+=(S.hor-hor)*S.mix;
  if(S.at){X+=(S.at[0]*dpr-X)*S.mix;Y+=(H-S.at[1]*dpr-Y)*S.mix;rad+=(S.at[2]*dpr-rad)*S.mix;}
  var ca=Math.cos(S.ang),sa=Math.sin(S.ang);S.fl=(S.fl===undefined?1:S.fl)+((S.on||calm.matches?0:1)-(S.fl===undefined?1:S.fl))*Math.min(1,dt*2.5);
  if(!ball){X+=S.fl*rad*.035*Math.sin(t*.47);Y+=S.fl*rad*(.065*Math.sin(t*1.05)+.02*Math.sin(t*1.9+1.));}
  if(!S.at&&!S.on&&!ball)for(var i=0;i<9;i+=3){var mxx=M[i],myy=M[i+1];M[i]=ca*mxx-sa*myy;M[i+1]=sa*mxx+ca*myy;}
  gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
  if(S.prep)S.prep(W,H);
  var house=S.house&&S.house(now,W,H);
  if(house){gl.clearColor(.067,.063,.063,1);gl.clear(gl.COLOR_BUFFER_BIT);}else if(!S.skip){gl.useProgram(bg.p);gl.uniform2f(bg.u.R,W,H);gl.uniform1f(bg.u.T,t);gl.uniform1f(bg.u.H,hor);var vw=S.view||[0,0,1];gl.uniform3f(bg.u.Vw,vw[0]*dpr,vw[1]*dpr,vw[2]);gl.uniform1f(bg.u.D,S.night);gl.uniform3f(bg.u.S,X,Y,rad);gl.bindVertexArray(vaoBg);gl.drawArrays(gl.TRIANGLES,0,3);}if(house)house.draw();if(S.behind)S.behind(now,W,H,dpr);
  if(S.view){X=W/2+(X-W/2)*S.view[2]+S.view[0]*dpr;Y=H/2+(Y-H/2)*S.view[2]+S.view[1]*dpr;rad*=S.view[2];}
  function half1(q,only){var p=q[0];gl.useProgram(p.p);gl.uniform4f(p.u.C,X,Y,rad,0);gl.uniform2f(p.u.R,W,H);gl.uniformMatrix3fv(p.u.M,false,M);gl.uniform1f(p.u.B,S.burst);if(p.u.T)gl.uniform1f(p.u.T,t);if(p.u.In)gl.uniform1f(p.u.In,gap<.001?0:gap);gl.bindVertexArray(q[1].v);halves(p.u,q[1].n,only);}
  S.fresh=S.burst>=1;
  if(S.burst<1){
  gl.enable(gl.DEPTH_TEST);
  [[pBody,mB],[pTile,mT]].forEach(function(q){half1(q);});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);
  gl.useProgram(pGlint.p);gl.uniform4f(pGlint.u.C,X,Y,rad,0);gl.uniform2f(pGlint.u.R,W,H);gl.uniformMatrix3fv(pGlint.u.M,false,M);gl.uniform1f(pGlint.u.B,S.burst);gl.bindVertexArray(mT.v);halves(pGlint.u,mT.n);}
  if(S.after)S.after(now,W,H,dpr);
  /* whatever it is eating goes in behind the lower jaw */
  if(gap>.001&&S.burst<1&&S.lip){gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);half1([pBody,mBody],true);half1([pTile,mTiles],true);gl.disable(gl.DEPTH_TEST);}
}
S.noise=noise;S.gl=gl;S.prog=prog;S.REF=REF;S.calm=calm;S.wake=wake;
var shown=0,ok=true,moving=0;
document.addEventListener("click",function(e){if(e.target.closest('a[href^="#"]'))moving=performance.now()+1100;});
/* Getting the journey ready is heavy. It waits while a tab is changing or the menu is in use, so it never lands in the middle of a move. */
var quiet=0;function hush(){quiet=performance.now()+900;}["pointerover","pointermove","pointerdown","focusin"].forEach(function(n){bar.addEventListener(n,hush,{passive:true});});
addEventListener("popstate",function(){if(!S.on)moving=performance.now()+1100;});
S.busy=function(){var n=performance.now();return !S.on&&(n<moving||n<quiet);};
function loop(now){raf=0;if(S.on||S.redraw||now-shown>30||now<moving){S.redraw=false;if(now<moving&&!S.on){gaps=[];last=now;ok=true;}else ok=pace(now);draw(now);shown=now;}if((chores||(ok||S.on)&&(seen||S.on)&&(!calm.matches||S.on))&&!document.hidden&&!raf)raf=requestAnimationFrame(loop);}
function wake(){ok=true;if(ready&&!raf)raf=requestAnimationFrame(loop);}
addEventListener("pointermove",function(e){if(e.pointerType==="touch")return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;},{passive:true});
addEventListener("resize",wake);document.addEventListener("visibilitychange",wake);calm.addEventListener("change",wake);
new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)wake();}).observe(cv);
new ResizeObserver(wake).observe(stage);
cv.addEventListener("webglcontextlost",function(){stage.classList.add("still");});
/* the page is up and usable while the graphics chip gets ready; the scene appears the moment it is */
cv.style.visibility="hidden";
(function wait(){if(KP&&!built.every(function(p){return gl.getProgramParameter(p,KP.COMPLETION_STATUS_KHR);}))return setTimeout(wait,16);made.forEach(function(f){f();});ready=true;cv.style.visibility="";t0=performance.now();S.twirl=t0+4200;wake();})();
})();
