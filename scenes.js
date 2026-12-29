/* The places the shell can take you. It runs as one long night: the mirror ball, the club, up into the lanterns, down into the sea,
   out onto the beach, back in to the bar, the garden the morning after. Every photo is cast (cast.js) for the place it belongs in.
   When the night is over it keeps wandering between the same five places, inventing what it finds there. */
(function(){
"use strict";
var t0=window.trip;if(!t0)return;
var X=t0,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,pow=Math.pow,hyp=Math.hypot,qx=X.qx,qy=X.qy,qz=X.qz,mul=X.mul,turn=X.turn,ease=X.ease,clamp=X.clamp,rnd=X.rnd,mix=X.mix,GA=PI*(3-Math.sqrt(5));
function R(a,b){return a+Math.random()*(b-a);}
function one(a){return a[Math.random()*a.length|0];}
function wide(){return X.W>X.H*.9;}
function still(){return X.calm();}
function wob(f,p){return still()?0:sin(X.T*f+(p||0));}
function pts(draw,n){ /* n spots spread evenly over a drawn shape, in units of its height */
  var c=document.createElement("canvas"),w=c.width=480,h=c.height=240,x=c.getContext("2d",{willReadFrequently:true}),st=16,out=[];x.fillStyle="#000";x.textAlign="center";x.textBaseline="middle";draw(x,w,h);
  var d=x.getImageData(0,0,w,h).data;while(st>2){out=[];for(var j=0,r=0;j<h;j+=st*.87,r++)for(var i=(r%2)*st/2;i<w;i+=st)if(d[((j|0)*w+(i|0))*4+3]>120)out.push([(i-w/2)/h*2,-(j-h/2)/h*2]);if(out.length>=n)break;st-=.5;}
  return X.shuffle(out).slice(0,n);}
var SHAPES={
  KL:function(x,w,h){x.font="190px Sail, serif";x.fillText("K&L",w/2,h/2+8,w-10);},
  heart:function(x,w,h){x.translate(w/2,h*.56);x.beginPath();for(var a=0;a<TAU;a+=.05)x.lineTo(6.6*16*pow(sin(a),3)*1.02,-6.6*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)));x.fill();},
  shell:function(x,w,h){x.translate(w/2,h*.95);x.beginPath();x.moveTo(0,0);for(var a=-1.2;a<=1.2;a+=.02){var r=h*.92*pow(cos(a*.86),.42)*(1+.05*abs(cos(a*5.2)));x.lineTo(sin(a)*r,-cos(a)*r);}x.fill();},
  star:function(x,w,h){x.translate(w/2,h/2+8);x.beginPath();for(var i=0;i<10;i++){var r=i%2?h*.20:h*.49;x.lineTo(sin(i*PI/5)*r,-cos(i*PI/5)*r);}x.fill();},
  ring:function(x,w,h){x.lineWidth=20;x.beginPath();x.arc(w/2,h*.62,h*.30,0,TAU);x.stroke();x.beginPath();x.moveTo(w/2,h*.34);x.lineTo(w/2-34,h*.13);x.lineTo(w/2-18,h*.02);x.lineTo(w/2+18,h*.02);x.lineTo(w/2+34,h*.13);x.fill();},
  palm:function(x,w,h){x.lineWidth=15;x.lineCap="round";x.beginPath();x.moveTo(w/2-28,h);x.quadraticCurveTo(w/2+14,h*.65,w/2,h*.32);x.stroke();x.lineWidth=17;[[-105,.36],[-86,.06],[-26,-.04],[52,-.02],[104,.12],[108,.42],[-60,.56],[62,.58]].forEach(function(l){x.beginPath();x.moveTo(w/2,h*.32);x.quadraticCurveTo(w/2+l[0]*.5,h*(l[1]*.4-.02),w/2+l[0],h*l[1]+10);x.stroke();});},
  lips:function(x,w,h){x.translate(w/2,h/2);x.beginPath();x.moveTo(-150,0);x.bezierCurveTo(-90,-60,-50,-90,0,-52);x.bezierCurveTo(50,-90,90,-60,150,0);x.bezierCurveTo(90,100,-90,100,-150,0);x.fill();x.globalCompositeOperation="destination-out";x.lineWidth=13;x.beginPath();x.moveTo(-128,2);x.quadraticCurveTo(-40,-14,0,4);x.quadraticCurveTo(40,-14,128,2);x.stroke();},
  date:function(x,w,h){x.font="150px Sail, serif";x.fillText("9.18.27",w/2,h/2+8,w-10);}};


/* ---- things that are not photos ---- */
function limb(a,b,w,z,o){var dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy);var za=a[2]||0,zb=b[2]||0,l3=hyp(l,zb-za);X.put([(a[0]+b[0])/2,(a[1]+b[1])/2,z+(za+zb)/2],mul(qz(Math.atan2(dy,dx)),qy(-Math.atan2(zb-za,l))),l3+w*.55,w,0,{round:21,b:max(2,Math.round(l/w*1.1)),tint:o.tint||0,dim:o.dim});}
/* a mirrored crab, holding whatever you give it over its head */
/* the mirrored shell, where a scene has one, is the way on */
function onShell(s,x,y){var q=s.shell();return hyp(x-(q[0]-X.W/2),y-(X.H/2-q[1]))<max(46,q[2]*1.12);}
function hoverShell(s){document.documentElement.classList.toggle("point",onShell(s,X.ptr.x,X.ptr.y));}
/* a calm place has nothing to win: play as long as you like, and the shell floating in it is the way out */
function out(x,pos){var c=x.click,t=x.tick;x.door=1;x.shell=pos||function(){return [X.W/2+wob(.5)*X.W*.012,X.H*.885+wob(.9,1)*6,X.m*.085];};
  x.tick=function(dt){hoverShell(this);if(t)t.call(this,dt);};x.click=function(a,b,k){if(X.age()>.9&&onShell(this,a,b)){X.sprinkle([a,b,60],24,0);return X.next();}if(c)c.call(this,a,b,k);};return x;}
/* something was won: a beat to enjoy it, then on */
function won(o,w){if(!o.end)o.end=X.T+(w||1.2);}
function done(o){if(o.end&&X.T>o.end){o.door=1;X.next();return true;}}
function crab(c){var s=c.s,x=c.x,y=c.y,z=c.z||0,o={tint:c.tint,dim:c.dim===undefined?1:c.dim},w=c.walk||0,k,sd,bob=abs(sin(w*2))*s*.03;y+=bob;
  X.put([x,y-s*.47-bob,z-2],qx(0),s*2.1,s*.22,0,{round:29});
  for(sd=-1;sd<2;sd+=2)for(k=0;k<3;k++){var ph=w*2+k*2.1+(sd>0?PI:0),lift=max(0,sin(ph))*s*.10,st=cos(ph)*s*.07,r=[x+sd*s*(.34-k*.03),y-s*.06],kn=[x+sd*s*(.62+k*.13)+st*.5,y+s*(.13-k*.09)+lift],f=[x+sd*s*(.70+k*.17)+st,y-s*.46+lift];var lz=(1-k)*s*.30;r[2]=lz*.4;kn[2]=lz;f[2]=lz*1.35;limb(r,kn,s*.085,z-3+k*.1,o);limb(kn,f,s*.058,z-2.9+k*.1,o);}
  for(sd=-1;sd<2;sd+=2){var g=c.grip?c.grip[sd<0?0:1]:[x+sd*s*(.60+.06*sin(X.T*2+c.seed)),y+s*(.42+.06*sin(X.T*3+c.seed+sd))],e=[x+sd*s*.70,y+s*.16];limb([x+sd*s*.38,y+s*.05],e,s*.12,z+1,o);limb(e,g,s*.13,z+1.2,o);
    var a=c.grip?PI/2-sd*.25:PI/2+sd*-.35;X.put([g[0]+cos(a)*s*.13,g[1]+sin(a)*s*.13,z+(c.grip?30:3)],mul(qz(a),sd>0?qx(PI):qx(0)),s*.58,s*.36,0,{round:22,ph:c.grip?.22:.25+.35*pow(max(0,sin(X.T*5+c.seed)),4),tint:o.tint,dim:o.dim});}
  X.put([x,y,z+2],qx(.42),s,s*.62,0,{round:20,tint:o.tint,dim:o.dim});
  for(sd=-1;sd<2;sd+=2){limb([x+sd*s*.10,y+s*.18],[x+sd*s*.13,y+s*.30],s*.035,z+2.2,o);X.put([x+sd*s*.13,y+s*.32,z+2.4],qx(0),s*.075,s*.075,0,{round:20,tint:1,dim:.55});}}
function dancer(x,foot,h,seed,o){o=o||{};X.put([x,foot+h*.475,o.z||0],o.flip?qy(0):qx(0),h*.78,h,0,{round:23,ph:(still()?1:X.T*(o.bpm||3.9))+seed*1.7,prev:rnd(seed,4)*7+.01,dim:o.dim===undefined?1:o.dim,lit:o.lit===undefined?1:o.lit,b:o.soft||0,hue:o.hue===undefined?seed%3:o.hue,al:o.al});}
function crowd(n,foot,h,o){var gap=X.W*1.06/n;for(var i=0;i<n;i++){var x=(i-(n-1)/2)*gap+(rnd(i,o.k||1)-.5)*gap*.7;if(o.hole&&abs(x)<o.hole)continue;dancer(x,foot-rnd(i,6)*h*.08,h*(.88+.22*rnd(i,5)),i+(o.k||0)*13,o);}}
function palm(x,foot,h,flip,dim){if(!wide()){h*=.62;x+=(x>0?1:-1)*X.W*.10;foot+=X.H*.06;}X.put([x,foot+h/2,60],mul(flip?qy(PI):qx(0),qz(wob(.5,x)*.012)),h,h,0,{round:31,hue:0,dim:dim||1});}
function orchid(x,y,s,a,z,dim){X.put([x,y,z||0],qz(a),s,s,0,{round:31,hue:1,dim:dim||1});}
function glow(x,y,s,h,d,z){X.put([x,y,z===undefined?-300:z],qx(0),s,s,0,{round:30,hue:h,dim:d});}
function cast(kind,n,fill){X.cards.forEach(function(c){c.lead=false;});X.deal(kind,n,fill);}

/* ================= the hand-made ones ================= */
var made=[];

/* 1. mirror ball of photo-booth frames; the one you choose brings its strip with it */
made.push(function(){return {door:1,cls:"grab",hor:.10,spin:.32,
  enter:function(){X.deal("booth",51);this.at=[];var k=0,s=this;[6,12,15,12,6].forEach(function(n,r){var la=(r-2)*PI/5.35;for(var j=0;j<n;j++)s.at[k++]=[la,TAU*(j+(r%2)*.5)/n,TAU*cos(la)/n];});this.order=[];for(var i=0;i<51;i++)this.order[i]=i*20%51;},
  place:function(c,t,i){if(i>50)return;var a=this.at[this.order[i]],Ro=X.m*.385,cl=cos(a[0]),p=turn(X.spinQ,[Ro*cl*sin(a[1]),Ro*sin(a[0]),Ro*cl*cos(a[1])]);
    t.p=[p[0],p[1]+X.H*.02,p[2]];t.q=mul(X.spinQ,mul(qy(a[1]),qx(-a[0])));t.w=min(a[2]*Ro*.965,Ro*.62);t.h=Ro*.56;t.b=Ro*.014;t.stiff=520;
    if(!this.set)return;var j=this.set.indexOf(i);if(j<0){t.p=[t.p[0]*1.12,t.p[1]*1.12,t.p[2]-420];t.dim=.34;return;}
    var z=140,L=this.lay(z),o=L.at[j],w=o[2];t.p=[o[0],o[1],z];t.q=still()?qz(0):mul(qy(clamp(X.par[0],-1,1)*.16),qx(-clamp(X.par[1],-1,1)*.12));var pp=turn(t.q,[t.p[0],t.p[1],0]);t.p=[pp[0],pp[1],z+pp[2]];t.w=w;t.h=o[3];t.b=L.b;t.stiff=170;t.still=true;},
  /* four photos of any shapes, in rows that all come out the same width: nothing overlaps, nothing is left ragged */
  lay:function(z){var k=X.K/(X.K-z),bw=X.W*.88/k,bh=X.H*.80/k,s=this,best=null,A=this.set.map(function(q){return X.INFO[X.cards[q].img][0];}),strip=X.cards[this.set[0]].img<X.BOOTH;
    [[4],[2,2],[1,1,1,1],[3,1],[1,3],[1,2,1],[2,1,1],[1,1,2]].forEach(function(rows){if(strip&&rows.length===3||strip&&rows[0]===3||strip&&rows[1]===3)return;
      function make(W){var b=min(bw,bh)*.012,g=strip?0:b,at=[],y=0,n=0;rows.forEach(function(c){var su=0,e=0,q;for(q=0;q<c;q++){su+=A[n+q];e+=2*b*(1-A[n+q]);}var h=(W-g*(c-1)-e)/su,x=-W/2;for(q=0;q<c;q++){var w=A[n]*h+2*b*(1-A[n]);at.push([x+w/2,-y-h/2,w,h]);x+=w+g;n++;}y+=h+g;});y-=g;at.forEach(function(o){o[1]+=y/2;});return {at:at,H:y,b:b};}
      var W=bw,L=make(W);for(var q=0;q<6&&L.H>bh;q++){W*=bh/L.H;L=make(W);}var small=1e9;L.at.forEach(function(o){small=min(small,o[2]*o[3]);});L.s=small;if(!best||small>best.s)best=L;});return best;},
  click:function(x,y,c){if(this.set){if(c&&this.set.indexOf(c.i)>=0)return X.next();this.set=null;X.cards.forEach(function(c){c.t.still=false;});return;}
    if(!c||c.i>50){X.shock(x,y,.7);return;}var g=min((c.img>>2)*4,X.INFO.length-4),s=[],b=X.cards;s[c.img-g]=c.i;for(var k=0;k<4;k++)if(s[k]===undefined){var f=b.slice(0,51).find(function(o){return o.img===g+k&&s.indexOf(o.i)<0;})||b.slice(0,51).find(function(o){return s.indexOf(o.i)<0&&(o.img<g||o.img>g+3);});X.img(f,g+k);s[k]=f.i;}this.set=s;X.keep(c.img);X.sprinkle(c.p,14);}
};});

/* 2. every strip, hung along an endless string of pearls. Scroll along it, pluck it, pull on it and it snaps */
made.push(function(){return {door:1,cls:"grab",leave:function(){if(!this.at){this.at=X.T;this.bx=0;X.sprinkle([0,this.str(0),60],16);}},hor:.14,
  enter:function(){var cw=clamp(X.W*.104,96,190),n=min(X.N>>2,max(13,Math.ceil(X.W/cw)+3)),s=this;this.pan=this.pv=0;this.L=n*cw;this.pl=0;this.ch=[];this.u=clamp(X.W*.0105,9,15);this.d=new Float32Array(81);this.dv=new Float32Array(81);this.hang=[];var ord=[],k=0,o0=[5,0,8,1,6,2,9,3,7,10,4];while(ord.length<n)ord.push(o0[ord.length%11]);
    ord.forEach(function(g,c){var w=cw*.80,x=(c-(n-1)/2)*cw,sy=s.str(x),th=X.H*(.012+.045*rnd(c,3)),drop=X.H/2-sy+th,tot=0,i;for(i=0;i<4;i++){var a=X.INFO[g*4+i][0];tot+=a>1?w*.99/a:w*.80/a;}var sc=min(1,(X.H*.86-drop)/tot),y=sy,ns=[{x:x,y:y,px:x,py:y}],seg=[th];y=X.H/2-drop;ns.push({x:x,y:y,px:x,py:y});
      for(i=0;i<4;i++){a=X.INFO[g*4+i][0];var ww=(a>1?w:w*.80)*sc,h=ww/a*.99;y-=h;ns.push({x:x,y:y,px:x,py:y});seg.push(h);X.img(X.cards[k],g*4+i);X.cards[k].lead=false;s.hang[k]=[c,i+1,ww,h];k++;}s.ch.push({x:x,n:ns,s:seg,z:(c%2?-1:1)*46,tw:0,tv:0});});},
  str:function(x){var g=clamp(x/X.W+.5,0,1)*80,i=min(79,g|0),f=g-i,v=x/X.W*2;return X.H*(wide()?.385:.375)+X.H*.055*v*v+this.d[i]*(1-f)+this.d[i+1]*f;},
  pluck:function(x,v){var g=(x/X.W+.5)*80;for(var i=1;i<80;i++)this.dv[i]+=v*Math.exp(-pow((i-g)/5,2));},
  tick:function(dt){var P=X.ptr,s=this,d=this.d,dv=this.dv,i;for(var r=0;r<3;r++){var e=dt/3;for(i=1;i<80;i++)dv[i]+=((d[i-1]+d[i+1]-2*d[i])*2600-d[i]*26-dv[i]*1.5)*e;for(i=1;i<80;i++)d[i]=clamp(d[i]+dv[i]*e,-X.H*.07,X.H*.07);}
    if(!still()&&abs(P.x)<X.W&&abs(P.y-this.str(P.x))<34)this.pluck(P.x,clamp(P.vy,-900,900)*dt*5);if(!P.down){this.pan+=this.pv*dt;this.pv*=Math.exp(-dt*3);}var h=clamp(dt,.004,.02),da=Math.exp(-h*1.1);
    this.ch.forEach(function(c,ci){var n=c.n,k,wind=still()?0:sin(X.T*.7+ci*.55)*34,L=s.L,ax=(((c.x+s.pan+L/2)%L)+L)%L-L/2,free=s.at&&X.T-s.at>abs(ax-s.bx)/X.W*.45;if(!free){var mv=ax-n[0].x;c.j=abs(mv)>L*.5;var tk=c.j?1:.90;n.forEach(function(o){o.x+=mv*tk;o.px+=mv*tk;});n[0].x=n[0].px=ax;n[0].y=n[0].py=s.str(ax);}else if(!c.f){c.f=1;n.forEach(function(o,k){o.px-=(ax-s.bx)/X.W*9+R(-1,1)*k;o.py-=R(3,8);});c.tv+=R(-5,5);}
      for(k=free?0:1;k<n.length;k++){var o=n[k],vx=(o.x-o.px)*da,vy=(o.y-o.py)*da;o.px=o.x;o.py=o.y;o.x+=vx+wind*h*h*k;o.y+=vy-2600*h*h;var dx=o.x-P.x,d=hyp(dx,o.y-P.y);if(d<78&&!still()){var v=clamp(P.vx,-1600,1600);o.x+=v*h*.55*(1-d/78)+(dx>0?1:-1)*(1-d/78)*2.2;c.tv+=v*.0007*(1-d/78);}}
      for(var it=0;it<5;it++)for(k=1;k<n.length;k++){var a=n[k-1],b=n[k],ex=b.x-a.x,ey=b.y-a.y,l=hyp(ex,ey)||1,f=(l-c.s[k-1])/l;if(k===1&&!free){b.x-=ex*f;b.y-=ey*f;}else{a.x+=ex*f*.5;a.y+=ey*f*.5;b.x-=ex*f*.5;b.y-=ey*f*.5;}}
      c.tv+=(-c.tw*16-c.tv*1.5)*h;c.tw+=c.tv*h;});if(this.at&&X.T-this.at>1.15)X.next();},
  place:function(c,t,i){var h=this.hang[i];if(!h)return;var ch=this.ch[h[0]],k=h[1],a=ch.n[k],b=ch.n[k+1];if(ch.j)t.jump=true;t.p=[(a.x+b.x)/2,(a.y+b.y)/2,ch.z];t.q=mul(qz(Math.atan2(b.x-a.x,a.y-b.y)),qy(clamp(ch.tw,-1.1,1.1)));t.w=h[2];t.h=h[3];t.b=max(3,h[2]*.045);t.stiff=1600;},
  extra:function(){var u=this.u,w=X.W/2+u*2,o=((this.pan%u)+u)%u,in1=still()?1:ease((X.age()-.1)/.9);for(var x=-w+o;x<w;x+=u*.97){var a=this.at?max(0,X.T-this.at-abs(x-this.bx)/X.W*.45):0,j=Math.round(x/u)&63,vx=(x-(this.bx||0))/X.W*500+(rnd(j,1)-.5)*420;X.put([x+vx*a,this.str(x)+(1-in1)*X.H*.25+(120+rnd(j,2)*420)*a-1500*a*a,2+a*rnd(j,3)*300],qx(0),u,u,0,{round:32});}if(X.age()<.5||this.at)return;var al=ease((X.age()-.5)/.6);this.ch.forEach(function(c){var a=c.n[0],b=c.n[1];X.put([(a.x+b.x)/2,(a.y+b.y)/2,c.z],qz(Math.atan2(b.x-a.x,a.y-b.y)),1.6,hyp(a.x-b.x,a.y-b.y),-1,{dim:.75,al:al});});},
  scroll:function(d){if(this.at)return;this.pan-=d*.7;this.pv=clamp(this.pv-d*3,-1800,1800);},
  drag:function(dx,dy,dt){if(this.at)return;this.pan+=dx;this.pv=clamp(dx/max(dt,.008),-3200,3200);},
  click:function(x,y,c){if(this.at)return;var h=c&&this.hang[c.i];if(!h&&y>this.str(x)-20){this.pluck(x,(y<this.str(x)?-1:1)*X.H*.8);return;}this.at=X.T;this.bx=h?this.ch[h[0]].n[0].x:x;X.mine.length=0;X.sprinkle([this.bx,this.str(this.bx),60],16);}
};});

/* 3. the dance floor is a matching game. Every photo is under your feet five times over. Touch one and its border lights in a colour;
   find the other four in a row and the set stays lit. Touch a different photo first and that set goes dark again. Light every set and the floor takes off */
var FIVE=[82,83,69,71,79,62,78,81,80,56,60,73,84,76,2,21];
made.push(function(){return {deep:1,leave:function(){this.done=X.T;this.dx=this.dy=0;},cls:"grab",hor:.34,world:X.world(17,{wipe:3,z:wide()?.40:.42}),
  extra:function(){var f=X.H*(wide()?.195:.205),h=X.H*.25;crowd(wide()?17:8,f,h,{k:1,z:-420,dim:.9,lit:.8});},
  enter:function(){this.c=wide()?8:5;this.r=wide()?5:7;this.n=this.c*this.r;this.a=wide()?.90:.80;this.s=min(X.W/this.c*(wide()?.88:.93),X.H*(wide()?.66:.57)/(this.r*cos(this.a)));this.rip=[];this.j=[];this.no=[];this.on=[];this.lit=[];this.now=-1;this.got=0;this.done=this.win=0;
    var k=this.n/5,ph=X.shuffle(FIVE.slice()).slice(0,k),d=[],i;for(i=0;i<this.n;i++)d.push(i%k);X.shuffle(d);this.of=d;this.sets=k;for(i=0;i<this.n;i++){X.img(X.cards[i],ph[d[i]]);X.cards[i].lead=false;}},
  g:function(i){return [i%this.c-(this.c-1)/2,(i/this.c|0)-(this.r-1)/2];},
  tick:function(){if(this.win&&!this.done&&X.T-this.win>1.25){this.done=X.T;this.dx=this.dy=0;}if(this.done&&X.T-this.done>1.75){this.door=1;X.next();}},
  un:function(x,y){var b=null,d=1e9,n=this.n;X.cards.forEach(function(c){if(c.i>=n)return;var k=X.K/(X.K-c.p[2]),e=hyp(c.p[0]*k-x,(c.p[1]*k-y)*1.4);if(e<d){d=e;b=c;}});return d<this.s*.75?b:null;},drag:function(){},scroll:function(){},
  wave:function(i,f){var g=this.g(i);this.rip.push({x:g[0],y:g[1],t:X.T,f:f});if(this.rip.length>6)this.rip.shift();},
  place:function(c,t,i){if(i>=this.n)return;var g=this.g(i),s=this.s,a=this.a,ca=cos(a),sa=sin(a),lift=0,glow=0,off=wide()?-.09:-.075,k=this.of[i],on=this.on[i],full=this.lit[k],ju=this.j[i]?X.T-this.j[i]:9,no=this.no[i]?X.T-this.no[i]:9,sh=0;
    if(ju<.5)lift+=sin(ju/.5*PI)*s*.34;if(no<.45)sh=sin(no*52)*s*.05*(1-no/.45);
    this.rip.forEach(function(r){var ph=(X.T-r.t)*9-hyp(g[0]-r.x,g[1]-r.y)*1.1;if(ph>0&&ph<PI)lift+=sin(ph)*s*r.f;});
    if(on)lift+=s*(full?.10:.22);var fall=this.done?-pow(max(0,X.T-this.done-hyp(g[0]-this.dx,g[1]-this.dy)*.075),2)*X.H*1.9:0;
    if(on)glow=full&&!still()?.86+.14*sin(X.T*4.4-(g[0]+g[1])*1.1):1;else if(c===X.over||(X.ptr.down&&ju<.2))lift+=s*.07;
    t.p=[g[0]*s+sh,g[1]*s*ca+lift*sa+X.H*off-fall,-g[1]*s*sa+lift*ca];t.q=mul(qx(-a+fall*.004*(rnd(i,3)-.2)),qy(fall*.003*(rnd(i,4)-.5)));t.w=t.h=s*.95;t.b=s*(on?.085:.035);t.lit=glow;t.dim=this.now>=0&&!on||full&&!this.win?.80:1;if(full)t.dim=.92;t.hue=3+k;t.stiff=900;t.slab=s*.11;},
  click:function(x,y){if(this.done||this.win)return;var c=this.un(x,y);if(!c)return;var i=c.i,k=this.of[i],s=this;this.j[i]=X.T;if(this.on[i])return;
    if(this.now>=0&&k!==this.now){for(var q=0;q<this.n;q++)if(this.on[q]&&this.of[q]===this.now){this.on[q]=0;this.no[q]=X.T;}this.no[i]=X.T;this.j[i]=0;this.now=-1;this.got=0;return;}
    this.now=k;this.on[i]=1;if(++this.got<5)return;
    this.lit[k]=1;this.now=-1;this.got=0;this.wave(i,.30);X.cards.slice(0,this.n).forEach(function(o){if(s.of[o.i]===k)X.sprinkle(o.p,6);});
    if(--this.sets===0){this.win=X.T;this.wave(this.c*(this.r>>1)+(this.c>>1),.6);X.sprinkle([0,0,60],50);}}
};});

/* 4. under: pearls rise out of the shell. Stir them, scroll them up and down; tap and they all go down the plughole */
made.push(function(){return {door:1,cls:"grab",leave:function(){if(!this.dr){this.dr=X.T;this.x=0;this.y=-X.H*.42;}},rush:1.5,hor:1.45,spin:0,world:X.world(1,{fade:.62,wipe:1}),shell:function(){return [X.W/2,X.H*.95,X.m*.20];},
  enter:function(){X.deal("shore",X.N,"day");this.P=[];var u=pow(clamp(X.W*X.H/1.1e6,.3,1.5),.5),n=this.n=wide()?74:46;for(var i=0;i<n;i++)this.P.push({x:(rnd(i,1)-.5)*(X.W+80),y:-X.H*.8-(i/n)*X.H*1.55,r:(34+rnd(i,2)*36)*u,z:-340+rnd(i,5)*400,s:26+rnd(i,3)*34,ph:rnd(i,4)*TAU,ox:0,oy:0});this.lift=0;this.wh=0;},
  tick:function(dt){hoverShell(this);this.world.z=clamp((X.age()-1)/14,0,.55);var P=X.ptr,rush=X.age()<3.2?360*(1-ease((X.age()-1.2)/2)):0;this.lift*=Math.exp(-dt*1.6);this.wh*=Math.exp(-dt*.8);var s=this;if(this.dr&&X.T-this.dr>1.5)return X.next();this.P.forEach(function(p){if(!still())p.y+=(p.s+rush)*dt;p.y+=s.lift*dt*(1+p.z/900);if(s.wh){var wx=p.x+p.ox,wy=p.y+p.oy,wr=hyp(wx,wy)+60;p.ox+=-wy/wr*s.wh*dt;p.oy+=wx/wr*s.wh*dt;}var k=X.K/(X.K-p.z),dx=p.x*k-P.x,dy=p.y-P.y,d=hyp(dx,dy);if(d<130&&d>1&&d>p.r*.7){p.ox+=dx/d*(130-d)*dt*1.4;p.oy+=dy/d*(130-d)*dt*.7;}p.ox*=Math.exp(-dt*.9);p.oy*=Math.exp(-dt*.9);});},
  place:function(c,t,i){if(i>=this.n)return;var p=this.P[i],sp=X.H*1.55,a=X.age();
    if(p.y>sp/2){p.y-=sp;t.jump=true;}else if(p.y<-sp/2-20&&a>3){p.y+=sp;t.jump=true;}var low=ease((p.y+X.H*.5)/(X.H*.42));t.p=[(p.x+p.ox+wob(.6,p.ph)*14)*(.12+.88*low),p.y+p.oy,p.z];t.q=qz(wob(.5,p.ph)*.12);t.w=t.h=p.r*2*(.35+.65*low);t.round=1;t.stiff=420;
    if(this.dr){var g=max(0,X.T-this.dr-rnd(i,8)*.25),e=min(1,g/1.15),an=e*e*9,x=t.p[0]-this.x,y=t.p[1]-this.y,f=pow(1-e,1.4);t.p=[this.x+(x*cos(an)-y*sin(an))*f,this.y+(x*sin(an)+y*cos(an))*f,t.p[2]*f-e*300];t.w=t.h=t.w*(1-e*.75);t.al=1-ease((e-.85)/.15);t.stiff=1500;}},
  drag:function(dx,dy,dt){this.wh=clamp(this.wh+(X.ptr.x*dy-X.ptr.y*dx)/max(80,hyp(X.ptr.x,X.ptr.y))*7,-1100,1100);this.lift=clamp(this.lift+dy*2.5,-1400,1400);},scroll:function(d){this.lift=clamp(this.lift+d*5,-2000,2000);},
  click:function(x,y){if(this.dr)return;if(onShell(this,x,y)){X.sprinkle([x,y,60],24,0);return this.leave();}this.wh=clamp(this.wh+(x<0?-1:1)*620,-1100,1100);X.shock(x,y,1.1);}
};});

/* 5. a school of them, and you are the shark. It follows the cursor, or a finger; get its mouth to them. When the last one has gone it swims off */
made.push(function(){return {cls:"none",hor:1.45,world:X.world(1,{z:.45}),spin:0,drag:function(){},scroll:function(){},
  leave:function(){this.off=X.T;this.end=X.T+1.3;},
  enter:function(){X.deal("day",X.N,"shore");this.n=wide()?46:30;this.S=wide()?min(X.W*.25,X.H*.46):X.W*.54;this.f=[];this.bub=[];this.ate=0;this.end=this.off=0;for(var i=0;i<this.n;i++)this.f.push({x:X.W*(.05+.5*rnd(i,1)),y:X.H*(rnd(i,2)-.5)*.6,vx:-60,vy:0,z:-150+rnd(i,3)*150,s:min(X.W,X.H*1.3)*.082*(.75+rnd(i,4)*.6)});
    this.k={x:-X.W*.75,y:-X.H*.1,vx:200,vy:0,yaw:0,pt:0,jaw:0,ph:0,to:null,lun:0};this.go=X.T;},
  q:function(){return mul(qy(this.k.yaw),mul(qz(this.k.pt),qx(clamp(this.k.vy/900,-.35,.35))));},
  mouth:function(){var m=turn(this.q(),[this.S*.36,-this.S*.035,0]);return [this.k.x+m[0],this.k.y+m[1]];},
  puff:function(x,y,n,v){for(var i=0;i<n&&this.bub.length<70;i++)this.bub.push({x:x+R(-12,12),y:y+R(-10,10),vx:R(-1,1)*v,vy:R(.2,1)*v,r:R(4,13),t:X.T,l:R(.8,1.8)});},
  tick:function(dt){var k=this.k,P=X.ptr,s=this,S=this.S,W=X.W,H=X.H,a=X.age();dt=min(dt,.03);
    if(abs(P.x)<W&&(P.down||abs(P.vx)+abs(P.vy)>1||k.to))k.to=[P.x,P.y];
    var g=this.off?[(cos(k.yaw)>=0?1:-1)*W*1.6,H*.1]:k.to||[sin(a*.8-1.2)*W*.28,sin(a*1.3)*H*.16],nose=cos(k.yaw)*S*.30,dx=g[0]-k.x-nose,dy=g[1]-k.y,d=hyp(dx,dy)||1,mx=(k.lun>X.T?2.1:1)*(this.off?1.5:1)*W*(wide()?.95:1.7),sp=min(mx,d*5.2),kk=1-Math.exp(-dt*(k.lun>X.T?9:5));
    k.vx+=(dx/d*sp-k.vx)*kk;k.vy+=(dy/d*sp-k.vy)*kk;k.x+=k.vx*dt;k.y+=k.vy*dt;var v=hyp(k.vx,k.vy);
    if(d>S*.10&&abs(dx)>S*.12)k.face=dx>0?0:PI;var fy=k.face||0,w8=still()?0:sin(X.T*.6)*.18;k.yaw+=(fy+(fy?-1:1)*(.28+w8)-k.yaw)*(1-Math.exp(-dt*7));k.pt+=(clamp(Math.atan2(k.vy,abs(k.vx)+120),-.8,.8)-k.pt)*(1-Math.exp(-dt*8));k.ph+=dt*(2.4+v/W*13);
    var m=this.mouth(),near=1e9,box=X.boxed(),left=this.n-this.ate,fear=S*(left<6?.42:.62);
    this.f.forEach(function(f,i){if(f.e)return;var kz=X.K/(X.K-f.z),sx=f.x*kz,sy=f.y*kz,ex=sx-m[0],ey=sy-m[1],e=hyp(ex,ey)||1;near=min(near,e-f.s*.4);
      if(!s.off&&a>.9&&e<S*.105+f.s*.42){f.e=X.T;s.ate++;s.snap=X.T;s.puff(m[0],m[1],5,120);if(s.ate===s.n){s.off=X.T+.35;s.end=X.T+1.5;}return;}
      var lag=X.T*.42-rnd(i,4)*1.15,tx=sin(lag)*W*.32+(rnd(i,5)-.5)*W*.26,ty=sin(lag*2+.6)*H*.17+(rnd(i,6)-.5)*H*.36,ax=(tx-f.x)*1.1,ay=(ty-f.y)*1.1,bx=sx-k.x,by=sy-k.y,b=hyp(bx,by)||1;
      if(e<fear){var u=(1-e/fear);ax+=ex/e*u*W*2.6-ey/e*u*W*.9*(i%2?1:-1);ay+=ey/e*u*W*2.6+ex/e*u*W*.9*(i%2?1:-1);}else if(b<S*.5){ax+=bx/b*W*.7;ay+=by/b*W*.7;}
      if(abs(f.x)>W*.44)ax-=(f.x-(f.x>0?1:-1)*W*.44)*40;if(abs(f.y)>H*.42)ay-=(f.y-(f.y>0?1:-1)*H*.42)*40;if(box&&sx<box[2]+50&&sy>box[1]-50){ax+=W*1.6;ay-=H*1.6;}
      f.vx+=ax*dt;f.vy+=ay*dt;var dr=Math.exp(-dt*1.5);f.vx*=dr;f.vy*=dr;var fv=hyp(f.vx,f.vy),mv=W*(wide()?.34:.55);if(fv>mv){f.vx*=mv/fv;f.vy*=mv/fv;}f.x+=f.vx*dt;f.y+=f.vy*dt;});
    var bite=this.snap?X.T-this.snap:9,to=bite<.13?0:k.lun>X.T?1:clamp(1.25-near/(S*.42),0,1)*(.75+.25*sin(X.T*5));k.jaw+=(to-k.jaw)*(1-Math.exp(-dt*(bite<.13?45:12)));
    this.bub=this.bub.filter(function(b){b.x+=b.vx*dt;b.y+=b.vy*dt+70*dt;b.vx*=Math.exp(-dt*3);b.vy*=Math.exp(-dt*2);return X.T-b.t<b.l;});if(!still()&&Math.random()<dt*2.2)this.puff(m[0],m[1],1,30);
    if(this.end&&X.T>this.end){this.door=1;X.next();}},
  place:function(c,t,i){if(i>=this.n)return;var f=this.f[i],e=f.e?(X.T-f.e)/.14:0;t.round=2;t.w=f.s*1.25;t.h=f.s;t.wave=still()?0:.16;t.ph=X.T*(7+rnd(i,3)*4+hyp(f.vx,f.vy)*.01)+c.ph;t.stiff=900;t.p=[f.x,f.y,f.z];
    t.q=mul(qy(f.vx>=0?0:PI),qz(clamp(Math.atan2(f.vy,abs(f.vx)+30),-.9,.9)));if(f.e){var m=this.mouth(),u=min(1,e);t.p=[mix(f.x,m[0],u),mix(f.y,m[1],u),mix(f.z,0,u)];t.w*=1-u;t.h*=1-u;t.al=u<1?1:0;t.stiff=4000;if(u>=1)t.jump=true;}},
  extra:function(){var k=this.k,S=this.S;X.put([k.x,k.y,0],this.q(),S,S,0,{round:36,lit:k.jaw,ph:k.ph});this.bub.forEach(function(b){X.put([b.x,b.y,130],qx(0),b.r,b.r,0,{round:7,al:.8*(1-(X.T-b.t)/b.l)});});},
  click:function(){this.k.lun=X.T+.38;}
};});

/* 6. the deep: jellyfish */
made.push(function(){return {door:1,cls:"grab",shell:function(){return [X.W/2+wob(.5)*X.W*.02,X.H*.86+wob(.9,1)*8,X.m*.115];},drag:function(dx,dy){this.sl=(this.sl||0)+dx;this.J.forEach(function(j){j.up=(j.up||0)+dy/X.H*.5*(1+j.z/900);});},scroll:function(d){this.drag(0,d*.9);},tick:function(dt){hoverShell(this);this.sl=(this.sl||0)*Math.exp(-dt*1.4);},hor:1.45,world:X.world(2),spin:0,
  enter:function(){X.deal("kiss",X.N,"night");this.J=[];var n=this.n=wide()?8:5,per=this.per=1+4*3,u=min(X.W*.30,X.H*.30);for(var i=0;i<n;i++)this.J.push({x:(i+.5)/n-.5,y:rnd(i,2)-.5,z:-330+rnd(i,3)*400,r:u*(.55+.5*rnd(i,4)),ph:rnd(i,5)*TAU,k:0});this.J[0].x=0;this.J[0].z=120;this.J[0].r=u*1.15;this.hit=0;},
  place:function(c,t,i){var j=this.J[i%this.n],k=i/this.n|0;if(k>=this.per)return;var T=X.T,pulse=still()?0:pow(.5+.5*sin(T*1.9+j.ph),2),kick=j.k?Math.exp(-(T-j.k)*1.1):0,up=((T*.030*(1+j.r*.002)+j.y+1+(j.up||0))%1.0+1)%1.0-.5,x=j.x*X.W*.98+wob(.3,j.ph)*40+(this.sl||0)*(1+j.z/700)*.6,y=up*X.H*1.9+pulse*22,r=j.r;j.up=(j.up||0)+kick*.00004;
    var cy=y;if(c.jy!==undefined&&abs(cy-c.jy)>X.H)t.jump=true;c.jy=cy;t.lit=kick;t.stiff=220;t.hue=i%3;
    if(!k){t.p=[x,y,j.z];t.w=t.h=r*(1-.13*pulse);t.round=1.01;t.round=5.5;t.dome=.62+.25*pulse;t.q=mul(qz(wob(.4,j.ph)*.22),qx(-.92));t.round=4;t.b=0;t.w*=1.1;return;}
    var arm=(k-1)%4,q=((k-1)/4|0)+1,a=(arm-1.5)*.24-clamp((this.sl||0)/X.W,-.5,.5)*.35*q,s=r*(.30-.045*q),yy=y-r*(.18+q*.31+.05*pulse),xx=x+a*r*(1.15-q*.05)+(still()?0:sin(T*1.6-q*.9+arm+j.ph)*r*.075*q);t.p=[xx,yy,j.z-10-arm];X.area(t,c.img,s);t.b=max(1,s*.05);t.q=mul(qz(wob(1.6,-q*.9+arm+j.ph)*.22),qy(wob(1.1,k+j.ph)*.7));t.wave=still()?0:.14;t.dim=1-.13*q;},
  click:function(x,y,c){if(onShell(this,x,y)){X.sprinkle([x,y,60],24,0);return X.next();}X.shock(x,y,1);if(!c)return;var j=this.J[c.i%this.n];j.k=X.T;j.up=(j.up||0)+.02;}
};});

/* 7. down a tunnel walled with photos */
made.push(function(){return out({hor:1.45,world:X.world(5,{wipe:3}),cls:"grab",spin:0,
  enter:function(){this.v=.5;this.k=0;X.deal("kiss",X.N,"all");this.f=[];for(var i=0;i<26;i++)this.f.push(rnd(i,3));},
  tick:function(dt){this.v+=((still()?0:.42)-this.v)*(1-Math.exp(-dt*.9));this.world.z+=this.v*dt;var s=this;this.f=this.f.map(function(f){return f+s.v*dt*.34;});},
  place:function(c,t,i){if(i>=26)return;if(this.f[i]>1){this.f[i]-=1;t.jump=true;X.img(c,X.draw1());c.mx=1;}var f=this.f[i],a=i*GA+X.T*.12,z=-X.K*3.2*(1-f)+f*X.K*.78,r=X.m*(.20+.28*rnd(i,2));t.p=[cos(a)*r,sin(a)*r,z];X.area(t,c.img,X.m*.20);t.b=3;t.q=mul(qz(wob(.7,i)*.5),qy(wob(.9,i*2)*.6));t.al=ease(f*5)*(1-ease((f-.9)*10));t.stiff=2600;},
  drag:function(dx,dy){this.v=clamp(this.v-dy*.02,-3,6);},click:function(x,y,c){this.v=min(9,this.v+3.2);this.k++;X.sprinkle([x,y,0],8,0);}
},function(){return [X.W/2,X.H/2,X.m*.075];});});

/* 8. out the far end: your three are planets, and the shell is the sun */
made.push(function(){return {door:1,cls:"grab",drag:function(dx){this.boost=clamp(this.boost+dx*.04,-14,14);},scroll:function(d){this.boost=clamp(this.boost+d*.05,-14,14);},hor:1.45,world:X.world(3),spin:.10,shell:function(){return [X.W/2,X.H*.5,X.m*.115];},
  enter:function(){X.deal("other");while(X.mine.length<3)X.keep(X.draw1("other"));this.k=0;this.boost=0;this.th=0;},
  tick:function(dt){hoverShell(this);this.boost*=Math.exp(-dt*.7);this.th+=still()?0:dt*(1+this.boost);},
  place:function(c,t,i){var pl=5,m=X.m,T=this.th;function P(k){var r=m*(.24+k*.105)*(wide()?1.25:.86),a=T*(.62/(1+k*.45))+k*2.3;return turn(turnQ,[cos(a)*r,0,sin(a)*r]);}var turnQ=mul(qx(.42+X.par[1]*.2),qz(.16+X.par[0]*.12)),sz=[.17,.23,.14,.27,.19];
    if(i<pl){t.p=P(i);t.w=t.h=m*sz[i]*1.0;t.round=1;t.q=qz(.2);t.stiff=300;return;}
    var j=i-pl;if(j<48){var k=[1,3][j%2],c0=P(k),a=(j>>1)/24*TAU+T*.7,r=m*sz[k]*(.80+(j%4>1?.16:0)),q=mul(turnQ,mul(qx(k===1?.7:-.5),qz(.3))),o=turn(q,[cos(a)*r,0,sin(a)*r]);t.p=[c0[0]+o[0],c0[1]+o[1],c0[2]+o[2]];t.w=t.h=m*.036;t.b=1;t.q=mul(q,mul(qy(-a+PI/2),qx(-.6)));t.stiff=500;return;}
    j-=48;var n=X.N-pl-48,a2=j/n*TAU*3+T*.05,r2=m*(.80+.28*rnd(i,3))*(wide()?1.2:.9),o2=turn(turnQ,[cos(a2)*r2,(rnd(i,4)-.5)*70,sin(a2)*r2]);t.p=o2;X.area(t,c.img,m*.055);t.b=1.5;t.q=mul(qy(T*.6+i),qx(T*.4+i*2));t.stiff=300;},
  click:function(x,y,c){if(onShell(this,x,y)){X.sprinkle([x,y,60],24,0);return X.next();}this.boost=clamp(this.boost+5,-14,14);X.shock(x,y,.9);}
};});

/* full-window worlds that show one photo, and turn it into another when touched */
function w0(q){return q>.002?clamp(.5+Math.asin(clamp(q*2-1,-1,1))/PI,0,.95):0;}
function full(k,o){o=o||{};return {world:X.world(k,{wipe:o.wipe||0,e:[R(0,90),Math.random(),Math.random(),0]}),full:true,hor:1.2,cls:o.cls||(o.q?"grab":""),spin:0,k:0,
  enter:function(){var w=this.world;w.a=X.mine.length&&(!o.kind||(X.CAST[o.kind]||[]).indexOf(X.mine[0])>=0)?X.mine[0]:o.first!==undefined?o.first:X.draw1(o.kind||"other");w.b=this.pickNew();w.e[3]=o.e3?Math.random():0;this.lead=w.a;var c=X.cards[0];X.img(c,w.a);c.delay=0;if(o.enter)o.enter.call(this,w);},
  pickNew:function(){var i,n=0;do i=X.draw1(o.kind||"other");while(i===this.world.a&&n++<9);return i;},
  tick:function(dt){var w=this.world;if(this.t1!==undefined){var f=(X.T-this.t1)/(o.dur||1.5);if(f>=1){w.a=w.b;w.b=this.pickNew();w.q=0;w.e[3]=o.e3?w.e[3]:0;this.t1=undefined;}else if(o.q)w.q=o.lin?f:ease(f);}else if(this.pt&&!X.ptr.down&&X.T-this.pt>.18){var to=w.q>.42?1:0;w.q+=(to-w.q)*(1-Math.exp(-dt*5));if(to&&w.q>.996){w.a=w.b;w.b=this.pickNew();w.q=0;this.pt=0;}else if(!to&&w.q<.003){w.q=0;this.pt=0;}}if(o.tick)o.tick.call(this,dt,w);},
  place:function(c,t,i){if(i||this.world.wipe||X.age()>1.15)return;t.al=1-ease((X.age()-.55)/.5);X.cover(t);t.stiff=260;},
  click:function(x,y){if(this.t1!==undefined)return;this.pt=0;this.t1=X.T-(o.q?w0(this.world.q)*(o.dur||1.5):0);if(!o.q)this.world.e[3]=1;if(o.click)o.click.call(this,x,y);},move:o.move,drag:o.drag||(o.q?function(dx){this.pull(-dx/X.W*1.15);}:function(){}),scroll:o.drag?undefined:o.q?function(d){this.pull(d/X.W*.8);}:function(){},
  pull:function(d){if(this.t1!==undefined)return;var w=this.world;this.pt=X.T;w.q+=d;if(w.q>=1){w.a=w.b;w.b=this.pickNew();w.q-=1;}else if(w.q<0){w.b=w.a;w.a=this.pickNew();w.q+=1;}w.q=clamp(w.q,0,.999);}};}

made.push(function(){return full(4,{q:1,dur:1.5,e3:1,cls:"grab",tick:function(dt,w){w.z+=(this.sp||0)*dt;this.sp=(this.sp||0)*Math.exp(-dt*1.2);},drag:function(dx,dy,dt){this.sp=clamp((dx-dy)/max(dt,.008)*.0022,-5,5);}});});

/* 10. the photo booth: one strip, printed all over the wall in ink. Run a hand over it and each one turns to a real picture. Turn them all */
made.push(function(){return {leave:function(){this.out=X.T;X.flash();},hor:.16,curtain:1,spin:0,
  enter:function(){this.pose=4;this.sh=0;this.t=X.T;this.fl=[];this.cn=0;X.cards.forEach(function(c,i){X.img(c,i%4);});var s=this;setTimeout(function(){if(X.cur===s&&X.on)X.flash();},still()?0:650);},
  place:function(c,t,i){var po=this.pose,W=X.W,H=X.H,big=min(H*.70,W*.86/.66);t.up=true;
    if(po<4){if(i>3)return;var old=po-i;if(old<0){t.p=[0,-H*.75,-80];t.w=big*.3;t.h=big*.45;t.stiff=400;return;}if(!old){t.p=[0,0,90];t.q=qz(wob(1.1)*.012);t.h=big;t.w=big*.665;t.b=big*.022;}
      else{var sd=old%2?-1:1;t.p=wide()?[sd*(big*.42+old*big*.13),-old*big*.03,-old*60]:[sd*W*.22,H*(.07-.02*old),-old*50];t.q=qz(-sd*(.10+old*.05));t.h=big*.86;t.w=t.h*.665;t.b=big*.018;}t.stiff=240;return;}
    var co=wide()?9:4,ro=Math.ceil(min(X.N,wide()?45:32)/co),n=co*ro,cw=W/co*1.005,ch=H/ro*1.005;if(i>=n)return;var x=i%co,y=i/co|0,d=hyp(x-(co-1)/2,y-(ro-1)/2);t.p=[(x-(co-1)/2)*cw,((ro-1)/2-y)*ch,10-d];t.w=cw;t.h=ch;t.b=0;t.stiff=200;t.tint=this.fl[i]&&X.T-this.fl[i]>.16?0:1+(x+y*2)%6;var f=this.fl[i];if(this.out){var a=max(0,X.T-this.out-d*.06);t.p[2]+=a*a*900;t.p[0]*=1+a*a*2;t.p[1]*=1+a*a*2;t.q=mul(qy(a*(rnd(i,1)-.5)*9),qx(a*(rnd(i,2)-.5)*9));t.stiff=900;return;}if(still())return;t.q=qy(ease((X.T-this.t-d*.07)/.6)*TAU*(this.sh?1:0)+(f?ease((X.T-f)/.55)*TAU:0));},
  tick:function(){var co=wide()?9:4,n=co*Math.ceil(min(X.N,wide()?45:32)/co);if(!this.out&&this.cn>=n&&X.T-this.la>.9){this.out=X.T;X.flash();}if(this.out&&X.T-this.out>1.05){this.door=1;X.next();}},flip:function(c){if(!c||this.out||this.fl[c.i])return;this.fl[c.i]=this.la=X.T;this.cn++;X.img(c,(c.i*7+4)%44);},
  move:function(){var P=X.ptr,co=wide()?9:4,ro=Math.ceil(min(X.N,wide()?45:32)/co),x=clamp(Math.floor((P.x/X.W+.5)*co),0,co-1),y=clamp(Math.floor((.5-P.y/X.H)*ro),0,ro-1),k=y*co+x;if(X.age()>.8&&k!==this.lk){this.lk=k;this.flip(X.cards[k]);}},drag:function(){},scroll:function(){},
  click:function(){this.lk=-1;this.move();}
};});

/* 11. a photo at the bottom of a pool; drop something in */
made.push(function(){return full(11,{dur:1.75,n:2});});

/* 12. a flower that is really butterflies. Touch it and the ones under your hand fly away; see them all off */
made.push(function(){return {cls:"grab",drag:function(){this.off(X.ptr.x,X.ptr.y,.085);},scroll:function(){},hor:1.3,world:X.world(8,{wipe:4}),spin:.12,
  enter:function(){X.deal("garden",X.N,"day");this.n=min(X.N,110);this.fly=0;this.k=0;this.f=0;this.aw=[];this.gone=0;},
  tick:function(dt){if(this.gone>=this.n)won(this,1.5);done(this);},
  off:function(x,y,r){var s=this,left=this.n-this.gone;X.cards.slice(0,this.n).forEach(function(c,i){if(s.aw[i])return;var k=X.K/(X.K-c.p[2]),d=hyp(c.p[0]*k-x,c.p[1]*k-y);if(d<X.m*(left<9?r*1.6:r)){s.aw[i]=X.T+d/X.m*.6;s.gone++;}});},
  place:function(c,t,i){if(i>=this.n)return;var T=X.T,m=X.m,aw=this.aw[i],ag=aw?max(0,T-aw):0,f=ease(ag/.5),r=Math.sqrt((i+.5)/this.n),a=i*GA*(1+(this.sd||0)*.012)+T*.10*(still()?0:1),br=1+wob(.8)*.04,p=[cos(a)*r*m*.43*br,sin(a)*r*m*.43*br,(1-r)*m*.18],ph=c.ph,w=[sin(T*.6+ph)*X.W*.42+sin(T*1.7+ph*3)*60,cos(T*.5+ph*2)*X.H*.40+sin(T*2.3+ph)*40,sin(T*.8+ph*1.3)*220];
    if(aw){var an=rnd(i,8)*TAU,go=ag*ag*m*.34+ag*m*.10;w=[p[0]+cos(an)*go+sin(T*4+ph)*22,p[1]+sin(an)*go*.6+go*.7+sin(T*5+ph)*18,ag*140];if(ag>2.4)t.al=0;}t.p=[mix(p[0],w[0],f),mix(p[1],w[1],f),mix(p[2],w[2],f)];var s=m*(.065+.085*r)*(1+f*.25);t.w=s*1.12;t.h=s;t.round=3;t.fold=still()?.2:mix(.30+.24*sin(T*1.6+ph+r*4),1.15*sin(T*(9+rnd(i,2)*4)+ph)+.15,f);t.q=mul(mix(0,1,f)>.5?qz(sin(T*.9+ph)*.8):qz(a-PI/2),qx(mix(-.35*r,-.75,f)));t.stiff=110;},
  click:function(x,y){X.shock(x,y,.5);this.off(x,y,.15);}
};});

/* 13. dominoes. They only fall one way, so where you push matters. Put them all down */
made.push(function(){return {deep:1,hor:1.3,spin:0,world:X.world(9),
  enter:function(){X.deal("night",X.N,"vegas");this.n=wide()?64:48;this.dn=[];this.k=0;this.sp=.2;},
  q:function(u){var a=u*TAU*(wide()?1.9:1.75)+.5,r=.10+.40*u;return [cos(a)*r,sin(a)*r];},
  tick:function(){for(var i=0;i<this.n;i++)if(!this.dn[i]||X.T<this.dn[i]+.5)break;if(i===this.n)won(this,.7);done(this);},
  place:function(c,t,i){if(i>=this.n)return;var n=this.n,u=Math.sqrt((i+2)/(n+2)),p=this.q(u),p2=this.q(Math.sqrt((i+2.6)/(n+2))),S=min(X.W*(wide()?.92:1.05),X.H*1.35),tl=.86,yaw=Math.atan2(p2[0]-p[0],p2[1]-p[1]),h=S*.115,f=0;
    if(this.dn[i]){f=clamp((X.T-this.dn[i])*3.6,0,1);f=f*f*1.32;}else if(c===X.over)f=.10;
    var base=qx(PI/2-tl),q=mul(base,mul(qy(yaw+PI),qx(-f))),hc=turn(q,[0,h/2,0]),o=turn(base,[p[0]*S,0,-p[1]*S]);t.p=[o[0]+hc[0],o[1]+hc[1]+X.H*.02,o[2]+hc[2]];t.q=q;t.h=h;t.w=h*.80;t.b=2.5;t.stiff=1400;t.dim=1;t.slab=h*.15;},
  click:function(x,y,c){if(!c||c.i>=this.n||this.dn[c.i])return;for(var i=c.i,j=0;i<this.n&&!this.dn[i];i++)this.dn[i]=X.T+(j++)*.034;X.sprinkle([x,y,60],10);}
};});

/* 14. a photo made of photos; every one of them is made of photos */
function mosaic(n){return function(){return out({world:X.world(6,{z:0}),full:true,hor:1.2,spin:0,k:0,enter:function(){var w=this.world;w.a=X.mine[0]===undefined?X.draw1("other"):X.mine[0];w.b=X.draw1("other");w.e=[R(0,90),11,11,0];X.img(X.cards[0],w.a);this.in=X.T+1;},
  tick:function(dt){var w=this.world;w.z=still()?1:ease((X.T-this.in)/1.4);if(this.t1!==undefined){var f=(X.T-this.t1)/2.6;w.q=ease(f);if(f>=1){w.a=w.b;w.b=X.draw1("other");w.q=0;w.e[0]=R(0,90);this.t1=undefined;this.in=X.T+.25;w.z=0;}}},
  place:function(c,t,i){if(i||this.world.wipe||X.age()>1.15)return;t.al=1-ease((X.age()-.55)/.5);X.cover(t);},drag:function(){},
  click:function(x,y){if(this.t1!==undefined)return;this.world.z=1;this.in=-9;this.world.e[1]=clamp(Math.floor((x/X.W+.5)*22),0,21)+.01;this.world.e[2]=clamp(Math.floor((y/X.H+.5)*22),0,21)+.01;this.t1=X.T;}});};}
made.push(mosaic(3));

/* 15. a snow globe. Shake it, properly */
made.push(function(){return {hor:.20,cls:"grab",spin:0,
  enter:function(){cast("snow",X.N,"day");X.img(X.cards[0],84);this.n=min(X.N,90);this.s=[];this.k=0;for(var i=0;i<this.n;i++)this.s.push({p:[(rnd(i,1)-.5),rnd(i,2)*.8,(rnd(i,3)-.5)],v:[0,0,0]});this.a=[0,0];this.off=[0,0];this.sw=1.5;this.sk=0;},
  tick:function(dt){var s=this;if(this.sk>X.m*7){if(!this.end){X.flash();this.sw=4;this.s.forEach(function(o){o.v[1]+=R(.8,2.6);});}won(this,1.3);}if(done(this))return;this.sw*=Math.exp(-dt*.45);this.off[0]+=(-this.off[0])*(1-Math.exp(-dt*7));this.off[1]+=(-this.off[1])*(1-Math.exp(-dt*7));
    this.s.forEach(function(o,i){var p=o.p,v=o.v,T=X.T;v[1]-=.42*dt*(1-min(1,s.sw*.5));v[0]+=(-p[2]*2.6*s.sw+sin(T*1.3+i)*.10+s.a[0])*dt;v[2]+=(p[0]*2.6*s.sw+cos(T*1.1+i*2)*.10)*dt;v[1]+=(sin(T*1.7+i*3)*.7*s.sw+s.a[1])*dt;for(var k=0;k<3;k++){v[k]*=Math.exp(-dt*1.5);p[k]+=v[k]*dt;}var r=hyp(p[0],p[1],p[2]),M=.86;if(r>M){var f=M/r,d=(v[0]*p[0]+v[1]*p[1]+v[2]*p[2])/(r*r);for(k=0;k<3;k++){p[k]*=f;v[k]-=d*p[k]*1.3;}}if(p[1]<-.52-.10*rnd(i,5)){p[1]=-.52-.10*rnd(i,5);v[0]*=.92;v[2]*=.92;if(v[1]<0)v[1]=0;}});this.a[0]*=.8;this.a[1]*=.8;},
  place:function(c,t,i){if(i>=this.n)return;if(!i){var g=X.m*.40;X.area(t,84,g*.98);t.p=[this.off[0],this.off[1]-g*.16+X.H*.03,0];t.q=qy(X.par[0]*.35+wob(.4)*.2);t.b=g*.02;t.stiff=300;return;}var o=this.s[i],Ro=X.m*.40,low=o.p[1]<-.48;t.p=[o.p[0]*Ro+this.off[0],o.p[1]*Ro+this.off[1]+X.H*.03,o.p[2]*Ro];X.area(t,c.img,Ro*.17);t.b=2;t.q=low?mul(qx(-1.0),qz(i)):mul(qy(X.T*(.5+rnd(i,6))+i),mul(qx(X.T*(.4+rnd(i,7))+i),qz(i)));if(still())t.q=qz(rnd(i,3)-.5);t.stiff=420;},
  extra:function(){var Ro=X.m*.40,al=ease((X.age()-.3)/.8),x=this.off[0],y=this.off[1]+X.H*.03;X.put([x,y,Ro],qx(0),Ro*2*.80,Ro*2*.80,0,{round:7,al:al});},
  drag:function(dx,dy,dt){this.sk+=abs(dx)+abs(dy);this.off[0]=clamp(this.off[0]+dx,-X.W*.2,X.W*.2);this.off[1]=clamp(this.off[1]+dy,-X.H*.12,X.H*.12);this.a[0]-=dx*.5;this.a[1]-=dy*.5;this.sw=min(3.4,this.sw+(abs(dx)+abs(dy))*.006);},
  click:function(x,y,c){this.sk+=X.m*.7;this.sw=3.4;this.off=[R(-1,1)*60,40];this.s.forEach(function(o){o.v[1]+=R(.6,2.2);});}
};});

/* 16. a wall of sequins, with them on one side and mirrors on the other. Brush every last one over */
function sequins(){var o=full(16,{n:2,kind:"kiss",wipe:3});o.cls="grab";o.world.e[1]=wide()?Math.random():.0;var en=o.enter;o.enter=function(){en.call(this);X.sq.fill(0);X.sqUp();this.un=0;this.dir=1;};
  o.drag=function(){};o.scroll=undefined;o.move=function(dx,dy){var P=X.ptr;if(this.un<1.4)return;brush(P.x/X.W+.5,P.y/X.H+.5,.17,abs(dx)+abs(dy)>1);};
  o.tick=function(dt){var q=X.sq,w=this.world,n=X.SQ,i,x,y;if(X.age()>.7&&this.un<1.45){this.un+=dt*1.25;for(y=0;y<n;y++)for(x=0;x<n;x++)if((x+n-y)/(2*n)<this.un-.12+.10*sin(y*.4)){i=y*n+x;q[i]+=(this.dir-q[i])*(1-Math.exp(-dt*9));}if(this.un>=1.45&&this.nx!==undefined){w.a=this.nx;this.nx=undefined;this.dir=1;this.un=0;}}
    else if(this.un>=1.45){var su=0;for(i=0;i<q.length;i++)su+=q[i];if(su/q.length<.16){won(this,1.1);for(i=0;i<q.length;i++)q[i]*=Math.exp(-dt*5);}}if(done(this))return;X.sqUp();};
  function brush(u,v,r,mv){if(!mv)return;var n=X.SQ,A=X.W/X.H,j,i;for(j=max(0,(v-r)*n|0);j<min(n,(v+r)*n+1);j++)for(i=max(0,(u-r/A)*n|0);i<min(n,(u+r/A)*n+1);i++){var d=hyp((i/n-u)*A,j/n-v)/r;if(d<1)X.sq[j*n+i]=max(0,X.sq[j*n+i]-(1-d*d)*.6);}}
  o.click=function(x,y){if(this.un>=1.45)brush(x/X.W+.5,y/X.H+.5,.20,true);};return o;}
made.push(sequins);

/* 17. three reels. Each touch stops the next one, and it stays where it lands. The second and third each have an even chance of matching the first;
   when all three agree you have won. If not, touch again and they spin */
made.push(function(){return {mirrors:1,cls:"grab",hor:.13,spin:0,world:X.world(17,{wipe:3,z:-.52}),extra:function(){if(!wide())return;var h=X.H*.62,f=-X.H*.5;[-.46,-.37,.38,.47].forEach(function(x,i){dancer(x*X.W,f,h*(.9+.1*rnd(i,1)),i+3,{z:40,soft:.05,lit:.8,bpm:2.6});});},
  enter:function(){var p=X.shuffle((X.CAST.vegas.concat(X.CAST.night)).filter(function(a,i,l){return l.indexOf(a)===i;})).slice(0,12),k,j;this.g=TAU/12;for(k=0;k<3;k++){var o=X.shuffle(p.slice());for(j=0;j<12;j++)X.img(X.cards[k*12+j],o[j]);}this.r=[0,1,2];this.go();},
  go:function(){this.v=[7.5,8.6,9.7];this.to=[];this.st=0;this.lost=0;},
  pic:function(k,j){return X.cards[k*12+j].img;},
  stop:function(k){var j,g=this.g,r=this.r[k];if(!k)j=((-Math.round((r+2.6)/g))%12+12)%12;else{var want=this.pic(0,this.f0),hit=Math.random()<.5,a=[];for(var i=0;i<12;i++)if((this.pic(k,i)===want)===hit)a.push(i);j=one(a);}
    if(!k)this.f0=j;var to=-j*g;while(to<r+2.2)to+=TAU;this.to[k]=to;this.v[k]=0;this.at=X.T;},
  tick:function(dt){var s=this,rest=this.st===3;for(var k=0;k<3;k++){if(k<this.st){this.r[k]+=(this.to[k]-this.r[k])*(1-Math.exp(-dt*3));if(abs(this.to[k]-this.r[k])>.02)rest=false;}else this.r[k]+=(still()?0:this.v[k])*dt;}
    if(rest&&!this.end&&!this.lost){var a=this.front(0);if([1,2].every(function(k){return s.pic(k,s.front(k))===s.pic(0,a);})){this.win=X.T;X.flash();for(k=0;k<3;k++)X.sprinkle([(k-1)*X.m*.3,-X.H*.1,150],40);won(this,1.9);}else this.lost=X.T;}done(this);},
  front:function(k){for(var j=0,b=0,bz=-9;j<12;j++){var z=cos(j/12*TAU+this.r[k]);if(z>bz){bz=z;b=j;}}return b;},
  place:function(c,t,i){if(i>35)return;var k=i/12|0,j=i%12,a=j/12*TAU+this.r[k],s=min(X.W*.30,X.H*.40),Ro=s*.80/2/Math.tan(PI/12);t.p=[(k-1)*s*1.05,-sin(a)*Ro,cos(a)*Ro-Ro+30];t.q=qx(a);t.w=s;t.h=s*.80;t.b=s*.028;t.stiff=2600;t.dim=clamp(.25+cos(a)*.9,0,1);if(cos(a)<.1)t.al=0;t.lit=this.win&&this.front(k)===j?.6+.4*sin((X.T-this.win)*9):0;t.hue=5;},
  drag:function(dx,dy,dt){var s=min(X.W*.30,X.H*.40),k=clamp(Math.round(X.ptr.x/(s*1.05))+1,0,2),r=s*1.5;if(k<this.st)return;this.r[k]-=dy/r;this.v[k]=clamp(-dy/max(dt,.008)/r,4,16);},scroll:function(d){for(var k=this.st;k<3;k++)this.v[k]=clamp(this.v[k]+d*.05,4,18);},
  click:function(){if(this.end)return;if(this.st===3){if(this.lost)this.go();return;}this.stop(this.st++);}
};});

/* 18. lava lamp */
made.push(function(){return out(full(12,{n:2,dur:4,click:function(){this.t1=undefined;if(this.k%2===0){this.world.a=this.world.b;this.world.b=this.pickNew();}}}));});

/* ================= the endless part ================= */
/* Forms: where card i of n sits, in units of m. Each takes its own dice, so no two are the same. */
function norm(v){var l=hyp(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
function superf(a,m,n1,n2,n3){return pow(pow(abs(cos(m*a/4)),n2)+pow(abs(sin(m*a/4)),n3),-1/n1);}
var forms={
  knot:function(){var c=one([[2,3],[3,2],[2,5],[3,4],[3,5],[4,3],[5,2],[3,7],[4,5]]),p=c[0],q=c[1],d=R(.12,.2),tw=R(0,6);return {s:.105,f:function(i,n,T){function P(u){var r=.27+d*cos(q*u);return [r*cos(p*u),r*sin(p*u),d*1.5*sin(q*u)];}var u=i/n*TAU+T*.05,a=P(u),b=P(u+.02);return {p:a,q:mul(X.look(norm([a[0],a[1],a[2]*2])),qz(tw*u+T*.3)),t:b};}};},
  blossom:function(){var M=2+(Math.random()*9|0),a=[R(.3,1.4),R(.3,1.7),R(.3,1.7)],b=[R(.4,1.6),R(.5,1.7),R(.5,1.7)],M2=2+(Math.random()*6|0);return {s:.09,f:function(i,n){var y=1-2*(i+.5)/n,la=Math.asin(y),lo=i*GA,r=clamp(superf(lo%TAU,M,a[0],a[1],a[2]),.25,1.35),r2=clamp(superf(la,M2,b[0],b[1],b[2]),.3,1.35),v=[r*cos(lo)*r2*cos(la)*.38,r2*sin(la)*.38,r*sin(lo)*r2*cos(la)*.38];return {p:v,q:X.look(norm(v))};}};},
  helix:function(){var st=2+(Math.random()*3|0),tw=R(1.2,3.2),h=R(.9,1.3),w=R(.14,.26);return {s:.11,f:function(i,n,T){var k=i%st,u=(i/st|0)/(n/st),a=u*TAU*tw+k*TAU/st+T*.4,b=1+.25*sin(u*TAU+T);return {p:[cos(a)*w*b,(u-.5)*h,sin(a)*w*b],q:mul(qy(PI/2-a),qz(0))};}};},
  rose:function(){var k=one([2,3,4,5,1.5,2.5,1.6667,3.5]),lay=1+(Math.random()*3|0);return {s:.10,f:function(i,n,T){var L=i%lay,u=i/n*TAU*2,r=.44*cos(k*u+T*.15)*(1-L*.22);return {p:[r*cos(u),r*sin(u),L*.10-.1+.10*sin(k*u*2)],q:mul(qz(u),qy(.5*sin(T+i*.2)))};}};},
  galaxy:function(){var ar=2+(Math.random()*4|0),w=R(1.4,3.4),tl=R(.5,1.1);return {s:.085,f:function(i,n,T){var u=Math.sqrt((i+1)/n),a=(i%ar)*TAU/ar+u*w*2+T*.25/(u+.3),v=[cos(a)*u*.62,(rnd(i,3)-.5)*.08*(1.4-u),sin(a)*u*.62];return {p:turn(qx(tl),v),q:mul(qx(tl-1.1),qz(rnd(i,5)-.5)),k:.6+u*.7};}};},
  rings:function(){var g=3+(Math.random()*3|0),sp=[R(.2,.6),R(-.6,-.2),R(.3,.7),R(-.5,-.2),R(.2,.4)];return {s:.085,f:function(i,n,T){var k=i%g,u=(i/g|0)/(n/g)*TAU,r=.20+k*.085,q=mul(qx(T*sp[k]+k),qy(T*sp[(k+2)%5]+k*2)),v=turn(q,[cos(u)*r,sin(u)*r,0]);return {p:v,q:mul(q,qz(u-PI/2)),k:.8+k*.12};}};},
  sheet:function(){var a=R(3,9),b=R(3,9),c=R(4,12),tl=R(.7,1.15);return {s:.105,f:function(i,n,T){var co=Math.round(Math.sqrt(n*1.7)),x=(i%co)/(co-1)-.5,y=(i/co|0)/(n/co-1)-.5,z=.07*sin(x*a+T*1.3)+.06*sin(y*b-T)+.05*sin(hyp(x,y)*c*2-T*2.2),v=turn(qx(-tl),[x*1.35,y*.95,z]);return {p:v,q:mul(qx(-tl),mul(qy(-.6*cos(x*a+T*1.3)),qx(.5*cos(y*b-T))))};}};},
  vase:function(){var a=R(.05,.16),b=R(2,6),c=R(.03,.1),d=R(5,11);return {s:.095,f:function(i,n,T){var y=(i+.5)/n-.5,l=i*GA+T*.2,r=.20+a*sin(y*b+T*.6)+c*sin(y*d-T);return {p:[cos(l)*r,y*.95,sin(l)*r],q:qy(PI/2-l)};}};},
  mobius:function(){var tw=one([1,2,3]),bw=3;return {s:.105,f:function(i,n,T){var k=i%bw-1,u=(i/bw|0)/(n/bw)*TAU+T*.12,h=u*tw/2,r=.36+k*.10*cos(h);return {p:[r*cos(u),k*.10*sin(h),r*sin(u)],q:mul(qy(PI/2-u),qx(h))};}};},
  lissajous:function(){var a=1+(Math.random()*4|0),b=1+(Math.random()*5|0),c=1+(Math.random()*4|0),p=R(0,3);if(a===b)b++;return {s:.10,f:function(i,n,T){var u=i/n*TAU*.86+T*.22;return {p:[.52*sin(a*u+p)*(wide()?1.25:.9),.40*sin(b*u),.28*sin(c*u+1)],q:mul(qz(.4*cos(b*u)),qy(.7*cos(a*u+p)))};}};},
  field:function(){var g=R(.17,.22);return {s:.12,free:1,f:function(i,n,T){var co=wide()?13:6,x=(i%co)-(co-1)/2,y=(i/co|0)-(Math.ceil(n/co)-1)/2,v=[x*g*.82,y*g*.82,0],dx=X.par[0]*.5-v[0],dy=X.par[1]*.5-v[1],d=hyp(dx,dy);return {p:[v[0],v[1],.14*Math.exp(-d*d*9)],q:X.look(norm([dx,dy,.32])),k:1+.5*Math.exp(-d*d*14)};}};},
  forest:function(){var g=.42;return {s:.16,free:1,f:function(i,n,T){var z=((rnd(i,3)*4+T*.33)%4)-3.4,x=(rnd(i,1)-.5)*3.0,y=(rnd(i,2)-.5)*2.0;if(hyp(x,y)<.22)x+=.4;return {p:[x,y,z],q:mul(qy(-x*.35),qz(rnd(i,4)*.4-.2)),fade:ease((z+3.4)*1.2)*(1-ease((z-.35)*5)),wrap:1};}};},
  rain:function(){var s=R(.18,.4)*one([1,1,-1]);return {s:.10,free:1,f:function(i,n,T){var y=(((rnd(i,2)+T*s*(.5+rnd(i,6)*.7))%1)+1)%1;return {p:[(rnd(i,1)-.5)*(X.W/X.m)*1.1+.05*sin(T*1.3+i),.75-y*1.5,-.4+rnd(i,3)*.6],q:mul(qy(T*(.6+rnd(i,4))+i),qx(T*(.5+rnd(i,5))+i)),wrap:1};}};},
  shape:function(){var nm=one(["KL","heart","shell","star","ring","palm","lips","date"]),P=null;return {s:.09,free:1,f:function(i,n,T){if(!P){P=pts(SHAPES[nm],n);var w=0;P.forEach(function(p){w=max(w,abs(p[0]));});P.u=min(.42,X.W/X.m*.46/w);P.z=P.u*2.6/Math.sqrt(P.length);}var p=P[i%P.length];return {p:[p[0]*P.u,p[1]*P.u,.05*sin(T*1.4+p[0]*4)+.02*sin(T*2+i)],q:mul(qy(.35*sin(T*.7)),qz(.12*sin(T+i))),k:P.z/.09};}};},
  wheel:function(){var n1=8+(Math.random()*5|0);return {s:.13,f:function(i,n,T){var ro=3,k=i%ro,u=(i/ro|0)/(n/ro)*TAU*(k%2?1:-1)+T*.3*(k%2?1:-1),r=.17+k*.14;return {p:[cos(u)*r,sin(u)*r,-k*.09],q:qz(.15*sin(T*1.5+i)),k:.62+k*.24};}};},
  cone:function(){var tw=R(2,7);return {s:.09,f:function(i,n,T){var u=i/n,a=u*TAU*tw+T*1.1,r=.05+u*.50+.03*sin(T*2+u*9);return {p:[cos(a)*r+.08*sin(T+u*3),(u-.5)*.95,sin(a)*r],q:qy(PI/2-a),k:.5+u*.9};}};},
  cube:function(){return {s:.12,f:function(i,n,T){var s=Math.max(2,Math.round(Math.sqrt(n/6))),k=i%6,j=(i/6|0),x=(j%s)/(s-1)-.5,y=((j/s|0)%s)/(s-1)-.5,e=.52+.10*sin(T*1.1),Q=[qx(0),qy(PI/2),qy(PI),qy(-PI/2),qx(PI/2),qx(-PI/2)][k];return {p:turn(Q,[x*.46,y*.46,e*.5+.03]),q:Q,k:.46/(s-1)/.12*.92};}};}
};
var looks=[ /* what the photos turn into */
  function(t){},function(t){},function(t){},
  function(t,c){t.round=1;t.h=t.w=(t.w+t.h)/2;},
  function(t,c){t.round=2;var s=(t.w+t.h)*.52;t.w=s*1.25;t.h=s;t.wave=.16;t.ph=X.T*9+c.ph;},
  function(t,c){t.round=3;var s=(t.w+t.h)*.52;t.w=s*1.1;t.h=s;t.fold=.25+.75*sin(X.T*(3+rnd(c.i,2)*5)+c.ph);},
  function(t,c){t.round=4;t.w=t.h=(t.w+t.h)*.53;t.dome=.25;},
  function(t,c){t.round=5;t.h=(t.w+t.h)*.66;t.w=t.h*.8;t.curl=.8+.4*sin(X.T+c.ph);},
  function(t,c){t.wave=.22;},
  function(t,c){t.curl=1.4*sin(X.T*.9+c.ph);},
  function(t,c){t.tint=1+(c.i+(X.T*.7|0))%6;}
];
function form(P){P=P||places.club;var names=Object.keys(forms),nm,last=form.last=form.last||[];do nm=one(names);while(last.indexOf(nm)>=0);last.push(nm);if(last.length>7)last.shift();
  var A=forms[nm](),B=forms[one(names.filter(function(n){return n!==nm&&!forms[n].odd;}))](),lk=looks[one(P.looks)],lk2=looks[one(P.looks)],sk=one(P.skies),w=sk?X.world(sk,sk===17?{z:-.62}:sk===18?{z:R(.3,1)}:sk===20?{q:Math.random()}:sk===19?{z:R(0,30)}:sk===2||sk===1?{z:Math.random()*.6}:{}):null,hor=sk?1.3:one([.10,.14,.3,.5]),kind=one(P.cast),kin=one(P.cast),there=company(P,sk),n=0,sp=one([.15,.25,.5,-.3]),sz=R(.85,1.3),end=1+(Math.random()*1.5|0),acts=X.shuffle(["morph","drop","kick","hole"]);
  return out({cls:"grab",world:w,hor:hor,spin:sp,kind:nm,extra:there,enter:function(){X.deal(kind,X.N,kin===kind?"other":kin);n=min(X.N,wide()?R(70,136)|0:R(50,96)|0);this.k=0;this.t1=-9;this.m=0;this.mt=0;},
    tick:function(dt){this.m+=(this.mt-this.m)*(1-Math.exp(-dt*3));},
    place:function(c,t,i){if(i>=n)return;var T=still()?3:X.T,F=this.mt?B:A,L=this.mt?lk2:lk,g=F.f(i,n,T),m=X.m,p=[g.p[0]*m,g.p[1]*m,g.p[2]*m],q=g.q,narrow=wide()?1:min(1,X.W/X.m*1.12);if(!F.free){p=turn(X.spinQ,p);q=mul(X.spinQ,q);p[0]*=narrow;}
      X.area(t,c.img,F.s*m*sz*(g.k||1)*(X.mine.indexOf(c.img)>=0&&i<3?1.5:1));t.b=max(1.2,t.w*.03);t.q=q;t.p=p;t.stiff=260;t.two=i%7>0;L(t,c);if(g.fade!==undefined)t.al=g.fade;if(g.wrap){var o=c.wr;c.wr=[p[1],p[2]];if(o&&(abs(o[0]-p[1])>m*.7||abs(o[1]-p[2])>m*1.2))t.jump=X.age()>1.2;t.stiff=900;}
      var a=X.T-this.t1;if(this.act==="drop"&&a<2.4){var d=a<1.1?pow(max(0,a-rnd(i,8)*.35),2)*X.H*2.2:(1-ease((a-1.1)/1.1))*X.H*1.2;t.p[1]-=d;}else if(this.act==="hole"&&a<2.6){var h=a<1.3?ease(a/1.3):1-ease((a-1.3)/1.1),an=h*5,x=t.p[0]-this.x,y=t.p[1]-this.y,s=1-h*.985;t.p=[this.x+(x*cos(an)-y*sin(an))*s,this.y+(x*sin(an)+y*cos(an))*s,t.p[2]*s];t.w*=1-h*.8;t.h*=1-h*.8;}
      else if(this.act==="kick"&&a<2.4){var u=ease(a/2.2)*TAU*2;t.p=turn(qy(u),t.p);t.q=mul(qy(u),t.q);}},
    click:function(x,y,c){this.k++;var a=this.act=acts[this.k%acts.length];this.t1=X.T;this.x=x;this.y=y;X.shock(x,y,a==="hole"?.2:1.2);X.sprinkle([x,y,60],16,w?0:1);if(a==="morph")this.mt=this.mt?0:1;}});}
/* full-window ones that never settle into the same picture twice */
function droste(){return out({world:X.world(15,{e:[R(0,90),Math.random(),0,0]}),hor:1.2,spin:0,cls:"grab",k:0,enter:function(){this.v=.24;},tick:function(dt){this.v+=((still()?0:.24)-this.v)*(1-Math.exp(-dt*.8));this.world.z+=this.v*dt;if(this.world.z<0)this.world.z+=64;},place:function(){},drag:function(dx,dy){this.v=clamp(this.v-dy*.012,-2.5,2.5);},click:function(x,y){this.v=1.9;X.sprinkle([x,y,20],12,0);}});}
function desert(){return out({world:X.world(7,{e:[R(0,90),0,0,0]}),hor:1.2,spin:0,cls:"grab",k:0,enter:function(){X.deal("day",X.N,"garden");this.v=.9;},tick:function(dt){this.v+=((still()?0:.8)-this.v)*(1-Math.exp(-dt*.8));this.world.z+=this.v*dt;},
  place:function(c,t,i){if(i>13)return;var z=((rnd(i,3)*3+X.T*.16)%3),a=i*2.4;t.p=[cos(a)*X.W*.33,sin(a*1.7)*X.H*.10,-X.K*(3-z)*.9+X.K*.3];if(c.dz!==undefined&&t.p[2]<c.dz-200)t.jump=true;c.dz=t.p[2];X.area(t,c.img,X.m*.26);t.round=1;t.w=t.h;t.al=ease(z*2);t.stiff=800;},drag:function(dx,dy){this.v=clamp(this.v-dy*.03,-5,7);},click:function(x,y,c){this.v=6;}});}
/* a line of them that follows you anywhere */
function conga(){var lk=one(looks),sk=one([1,2,3,8,9,10]);return out({world:X.world(sk),hor:1.3,spin:0,k:0,enter:function(){X.deal("all");this.h=[];this.a=[0,0];this.gap=5;},
  tick:function(dt){var P=X.ptr,T=X.T,far=abs(P.x)>5e4||still()||T-(this.mv||-9)>1.6,to=far?[sin(T*.9)*X.W*.36,sin(T*1.43)*X.H*.32]:[P.x,P.y],a=this.a,d=hyp(to[0]-a[0],to[1]-a[1]),f=1-Math.exp(-dt*3.4);if(!far&&d<90){to=[to[0]+cos(T*2.6)*120,to[1]+sin(T*2.6)*120];}a[0]+=(to[0]-a[0])*f;a[1]+=(to[1]-a[1])*f;this.h.unshift([a[0],a[1],sin(T*1.7)*120]);if(this.h.length>X.N*4+4)this.h.pop();},
  place:function(c,t,i){var h=this.h,j=min(h.length-1,i*4);if(j<0||i*4>h.length+30)return;var a=h[j],b=h[max(0,j-3)],s=X.m*.135*(1-i/X.N*.6);t.p=[a[0],a[1],a[2]-i*3];t.q=qz(clamp((b[0]-a[0])*-.01,-.6,.6)+.12*sin(X.T*6-i*.5));X.area(t,c.img,s);t.b=max(1.5,s*.03);lk(t,c);t.stiff=700;},
  move:function(){this.mv=X.T;},click:function(x,y,c){X.shock(x,y,1.8);this.a[0]+=R(-1,1)*60;},drag:function(){}});}

/* ================= places taken from Lily's boards ================= */
/* up through the roof: paper lanterns, each lit by a photo. They were under these on the night of 50 and 86 */
function lanterns(){return {cls:"grab",leave:function(){if(!this.end)this.all(X.cards[0]);},hor:1.3,world:X.world(18,{wipe:4,z:.30}),spin:0,k:0,
  enter:function(){X.deal("lantern",X.N,"garden");X.cards.forEach(function(c){c.gone=0;c.lh=0;});this.n=wide()?46:28;this.gust=0;this.q=0;this.pop=[];this.end=0;this.sw=0;},
  tick:function(dt){this.gust*=Math.exp(-dt*.8);var v=still()?0:.05+.22*this.gust+.35*(1-ease(X.age()/3));this.q+=v*dt*3.2;this.world.q=this.q;this.world.z=clamp(this.world.z+dt*(.055+.16*this.gust),.1,1);var s=this;X.cards.slice(0,this.n).forEach(function(c,i){if(s.pop[i]&&X.T>s.pop[i]&&!c.gone){c.gone=1;X.embers(c.p,i<3||c.i===s.hit?26:10,c.h);if(X.T-s.pop[i]<.4)X.sprinkle(c.p,i<3?14:4,.35);}});if(!this.end){for(var i=0;i<this.n;i++)if(!this.pop[i]||X.T<this.pop[i])break;if(i===this.n){this.end=X.T+.8;this.gust=1.6;}}if(this.end&&X.T>this.end){this.door=1;X.next();}},
  place:function(c,t,i){if(i>=this.n)return;var big=i<3,z=big?90:-620+rnd(i,5)*640,s=big?min(X.H*.36,X.W*.34):X.m*(.13+.07*rnd(i,2)),sp=X.H*1.32*(1-z/X.K),y,x;
    if(big){var a=X.T*.22+i*TAU/3;x=cos(a)*min(X.W*.30,X.H*.52);y=X.H*(.02+.13*sin(a*1.3+i))+wob(.8,i)*10-(1-ease(X.age()/1.6))*X.H*.5;}
    else{x=(rnd(i,1)-.5)*(X.W*.96-s*.8)*(1-z/X.K)+wob(.35,c.ph)*26;y=(((rnd(i,3)+X.T*(still()?0:.016+.012*rnd(i,4))+this.q*.02*(z/900))%1+1)%1-.5)*sp;}
    if(c.ly!==undefined&&abs(y-c.ly)>sp*.6)t.jump=X.age()>1;c.ly=y;t.p=[x,y,z];t.round=8;t.h=s;t.w=s*.80;t.q=mul(qz(wob(.7,c.ph)*.09),qy(wob(.4,c.ph)*.15));t.dim=(big?1.05:.80)+.05*sin(X.T*3+c.ph);t.stiff=big?110:320;var l=this.pop[i];if(l){var a=X.T-l;if(a>0){t.al=0;t.w=t.h=0;t.jump=true;}else if(a>-.16){var g=1+ease((a+.16)/.16)*.42;t.w*=g*1.12;t.h*=g;t.dim*=1.7;t.stiff=1200;}}},
  extra:function(){var s=this;X.cards.slice(0,this.n).forEach(function(c,i){var l=s.pop[i],a=l?X.T-l:-1;if(a>.45||(!l&&c.w<8))return;var h=c.lh=a<0?c.h:c.lh||60;glow(c.p[0],c.p[1],h*(a>0?3.4+a*9:2.7),2,a>0?1.5*pow(1-a/.45,2):.30*(i<3?1.2:.8),c.p[2]-4);});},
  drag:function(dx,dy){var P=X.ptr,s=this;this.gust=min(1,this.gust+abs(dy)*.0015);X.cards.slice(0,this.n).forEach(function(o,i){if(s.pop[i])return;var k=X.K/(X.K-o.p[2]);if(hyp(o.p[0]*k-P.x,(o.p[1]*k-P.y)*.8)<o.w*k*.5+8){s.burst(i,X.T+.12);s.hit=i;}});},scroll:function(d){this.gust=clamp(this.gust+d*.004,-1.6,1.6);this.q+=d*.01;},
  all:function(b){var s=this,far=0;X.cards.slice(0,this.n).forEach(function(o,i){var d=.25+hyp(o.p[0]-b.p[0],o.p[1]-b.p[1])/X.H*1.15+rnd(i,7)*.2;far=max(far,min(d,2.4));s.burst(i,X.T+min(d,2.4));});this.end=X.T+far+.7;this.gust=1.6;},
  burst:function(i,t){if(!this.pop[i])this.pop[i]=t;},
  click:function(x,y,c){if(this.end)return;var s=this,b=null,bd=1e9;X.cards.slice(0,this.n).forEach(function(o,i){if(s.pop[i])return;var k=X.K/(X.K-o.p[2]),d=hyp(o.p[0]*k-x,o.p[1]*k-y)-o.h*.4;if(d<bd){bd=d;b=o;}});if(!b||bd>X.m*.10){X.shock(x,y,.6);return;}this.hit=b.i;this.burst(b.i,X.T+.16);this.gust=.8;this.world.z=min(1,this.world.z+.07);X.shock(b.p[0],b.p[1],.9);}
};}

/* clams on the bottom, wide open, each keeping a picture with the ring in it. Touch one and it snaps shut. Shut them all */
function oysters(){return {leave:function(){for(var i=0;i<this.n;i++)this.close(i,i*.09);},hor:1.45,world:X.world(1,{z:.35,e:[R(0,90),0,0,1]}),spin:0,k:0,cls:"point",
  enter:function(){this.n=wide()?5:4;cast("ring",this.n);this.o=[];for(var i=0;i<this.n;i++)this.o.push(0);this.s=[];this.no=[];this.bub=[];this.end=0;},
  spot:function(i){if(wide()){var u=i-2;return [u*X.W*.185,-X.H*(.17+.10*(abs(u)%2))+(abs(u)===1?-X.H*.06:0),abs(u)%2?60:0,min(X.W*.20,X.H*.34)*(1+.12*(abs(u)%2))];}return [(i%2-.5)*X.W*.46,X.H*(-.02-.21*(i>>1)-(i%2)*.06),i*20,X.W*.44];},
  tick:function(dt){var all=true;for(var i=0;i<this.n;i++){var p=this.spot(i),near=hyp(X.ptr.x-p[0],X.ptr.y-p[1]-p[3]*.12)<p[3]*.55,sh=this.s[i]&&X.T>this.s[i],to=sh?-1.40:near?.92:.62+.09*sin(X.T*.8+i*2.1);if(!sh)all=false;
      if(sh&&!this.bub[i]){this.bub[i]=X.T;X.shock(p[0],p[1],.5);}this.o[i]+=(to-this.o[i])*(1-Math.exp(-dt*(sh?20:4.5)));}
    if(all&&!this.end)this.end=X.T+1.15;if(this.end&&X.T>this.end){this.door=1;X.next();}},
  place:function(c,t,i){if(i>=this.n)return;var p=this.spot(i),s=p[3];t.p=[p[0],p[1]+s*.10,p[2]+s*.24];t.w=t.h=s*.40;t.round=1;t.q=qz(0);t.al=1;t.stiff=700;var sh=clamp((this.o[i]+1.0)/1.1,0,1);t.dim=.55+.45*sh+.12*max(0,this.o[i]-.6);t.w=t.h=t.w*sh;t.p[1]-=(1-sh)*s*.10;if(sh<.03)t.al=0;},
  extra:function(){var al=ease((X.age()-.2)/.7),dm=1;for(var i=0;i<this.n;i++){var p=this.spot(i),s=p[3],hit=this.bub[i]?X.T-this.bub[i]:9,no=this.no[i]?X.T-this.no[i]:9;if(hit<.5)p[1]+=sin(hit*TAU*2)*s*.05*(1-hit/.5);if(no<.4)p[0]+=sin(no*50)*s*.02*(1-no/.4);if(hit<1.5)for(var z=0;z<14;z++){var bu=hit*(1+rnd(z,4)),an=(rnd(z,1)-.5)*2.6;X.put([p[0]+sin(an)*s*(.42+.30*bu),p[1]+s*.05+cos(an)*s*.10+bu*s*(.25+.5*rnd(z,2)),p[2]+s*.3],qx(0),s*(.03+.05*rnd(z,3)),s*(.03+.05*rnd(z,3)),0,{round:7,al:.9*(1-hit/1.5)});}var b=qx(-.98),a=1.20+.80*this.o[i],sd=rnd(i,3)*9;X.put([p[0],p[1]-s*.12,p[2]-s*.3],qx(-1.2),s*1.5,s*.9,0,{round:29,al:al});
      X.put([p[0],p[1],p[2]],b,s,s*.96,0,{round:27,prev:sd,al:al,dim:dm*.95,dome:-.22});
      var lid=mul(b,qx(-PI+a)),hinge=turn(b,[0,s*.33,s*.02]),off=turn(lid,[0,s*.40,0]),nz=turn(lid,[0,0,1])[2];lid=mul(b,qx(-a));off=turn(lid,[0,-s*.33,0]);nz=turn(lid,[0,0,1])[2];
      X.put([p[0]+hinge[0]+off[0],p[1]+hinge[1]+off[1],p[2]+hinge[2]+off[2]],mul(lid,qy(PI)),s,s*.96,0,{round:27,prev:sd,al:al,dim:dm*.82,dome:.25});}
    for(i=0;i<(wide()?5:3);i++){var sx=(rnd(i,11)-.5)*X.W*.95,sr=X.m*(.055+.04*rnd(i,12));var ny=-X.H*(.405+.06*rnd(i,13));for(var j=0;j<this.n;j++){var op=this.spot(j);if(abs(op[0]-sx)<op[3]*.62&&op[1]-ny<op[3]*.75)sx=op[0]+(sx>op[0]?1:-1)*op[3]*.68;}X.put([sx,ny,-60],mul(qx(-.95),qz(i*2+X.T*.05)),sr*2,sr*2,0,{round:33,al:al});}
    for(i=0;i<26;i++){var u=(rnd(i,1)+X.T*(.05+.05*rnd(i,2)))%1,o=i%this.n,q=this.spot(o);X.put([q[0]+(rnd(i,3)-.5)*60+wob(1.5,i)*10,q[1]+u*X.H*.9,120],qx(0),6+rnd(i,4)*12,6+rnd(i,4)*12,0,{round:7,al:.7*(1-u)*al});}},
  close:function(i,w){if(this.s[i]){this.no[i]=X.T;return;}this.s[i]=X.T+(w||0);},drag:function(){},scroll:function(){},
  click:function(x,y){var b=-1,bd=1e9;for(var i=0;i<this.n;i++){var p=this.spot(i),d=hyp(p[0]-x,(p[1]+p[3]*.14-y)*.85);if(d<bd){bd=d;b=i;}}if(b>=0&&bd<this.spot(b)[3]*.66)this.close(b);}
};}

/* the beach from the air: scalloped parasols, and what is lying underneath them. Send every parasol off to see it all */
function parasols(){return {leave:function(){this.gust();},gust:function(){var s=this;this.st.forEach(function(o,i){if(!o.up)o.up=X.T+.1+(s.sp(i)[0]/X.W+.5)*.6;});this.end=X.T+1.6;},hor:1.3,world:X.world(19,{wipe:2,fade:1.0,z:R(0,20)}),spin:0,k:0,cls:"grab",
  enter:function(){this.n=wide()?6:5;this.f=wide()?8:5;cast("day",this.n+this.f,"shore");this.pan=0;this.pv=0;this.st=[];for(var i=0;i<this.n;i++)this.st.push({a:0,v:.1,off:0});this.z0=this.world.z;},
  sp:function(i){var n=this.n,w=wide()?max(X.H*.36,X.W/5):X.W*.30,L=n*w,x=((i*w+this.pan+L*50)%L)-L/2+w/2,r=wide()?[-.30,-.12,-.37][i%3]:[-.10,-.36,-.23][i%3];return [x,X.H*r,wide()?X.H*.37:X.W*.44];},
  tick:function(dt){if(!X.ptr.down){this.pan+=(this.pv-(still()?0:16))*dt;this.pv*=Math.exp(-dt*2.5);}this.world.z=this.z0-this.pan/(X.H/2);if(done(this))return;var s=this;this.st.forEach(function(o,i){var p=s.sp(i),near=hyp(X.ptr.x-p[0],X.ptr.y-p[1])<p[2]*.45;o.v+=((near?2.4:.10)-o.v)*(1-Math.exp(-dt*3));o.a+=o.v*dt;if(o.up)o.off=max(0,X.T-o.up);});},
  place:function(c,t,i){if(i<this.n){var p=this.sp(i);if(c.ax!==undefined&&abs(p[0]-c.ax)>X.H)t.jump=true;c.ax=p[0];X.area(t,c.img,p[2]*.52);t.p=[p[0]+p[2]*.13,p[1]-p[2]*.12,4];t.q=qz((rnd(i,2)-.5)*.7);t.b=t.w*.035;t.stiff=900;t.wave=.03;t.ph=1;return;}
    var j=i-this.n;if(j>=this.f)return;var L=X.W*1.4,x=((rnd(i,3)*L+this.pan+X.T*(still()?0:6)+L*20)%L)-L/2,y=X.H*(wide()?.26+.18*rnd(i,4):.22+.22*rnd(i,4))+wob(.8,i)*7;if(c.ax!==undefined&&abs(x-c.ax)>X.W*.7)t.jump=true;c.ax=x;t.p=[x,y,2];t.round=9;t.hue=j%3;t.w=t.h=X.m*(.115+.03*rnd(i,5));t.q=qz(wob(.3,i)*.7);t.stiff=700;},
  extra:function(){var al=ease((X.age()-.3)/.6);for(var i=0;i<this.n;i++){var p=this.sp(i),o=this.st[i],f=o.up?min(1,o.off/1.2):0,s=p[2]*.88*(1+f*1.3),y=p[1]+pow(f,2)*X.H*.9,x=p[0]+pow(f,2)*X.W*.35;if(f>=1)continue;
      X.put([p[0]+s*.13+f*200,p[1]-s*.15,3],qx(0),s*1.12,s*1.12,0,{round:29,al:al*(1-f)});X.put([x,y,40+f*300],mul(mul(qz(f*.8),qx(-.16+f*2.6)),mul(qy(.10),qz(o.a+i))),s,s,0,{round:24,hue:[0,1,0,3,2][i%5],prev:rnd(i,7),b:o.a+i,al:al});}
    for(i=0;i<4;i++){var LL=X.W*1.5,sx=(((rnd(i,21)*LL+this.pan)%LL)+LL)%LL-LL/2,sr=X.m*(.030+.02*rnd(i,22));X.put([sx+sr*.2,-X.H*(.10+.34*rnd(i,23))-sr*.3,1],qx(0),sr*2.4,sr*2.4,0,{round:29,al:al*.8});X.put([sx,-X.H*(.10+.34*rnd(i,23)),3],qz(i*2),sr*2,sr*2,0,{round:33,al:al});}
    for(i=0;i<3;i++){var L=X.W*1.5,w=X.T*(1.1+i*.2),x=((rnd(i,8)*L+this.pan+sin(X.T*.21+i)*300+L*9)%L)-L/2;crab({x:x,y:X.H*(wide()?-.02:.04)-i*X.H*.022,s:X.m*.05,z:12,walk:still()?0:w*4,seed:i,tint:i%2});}},
  drag:function(dx,dy,dt){this.pan+=dx;this.pv=dx/max(dt,.008);},
  click:function(x,y,c){if(this.end)return;var s=this,b=0,bd=1e9;for(var i=0;i<this.n;i++){var p=this.sp(i),d=hyp(p[0]-x,p[1]-y);if(!this.st[i].up&&d<bd){bd=d;b=i;}}p=this.sp(b);if(bd>p[2]*.55)return;this.st[b].up=X.T;X.sprinkle([p[0],p[1],60],12);
    if(this.st.every(function(o){return o.up;}))won(this,1.8);}
};}

/* the party on the sand, and the crabs. They come when you hold your hand out, and when you tap one it throws its picture and runs for it. Send them all home */
function party(q){return {leave:function(){var s=this;this.c.forEach(function(k,i){s.toss(i,.08*i);k.run=1;k.to=(k.x>0?1:-1)*X.W*.9;k.next=1e9;});this.end=X.T+1.35;},mirrors:1,cls:"grab",drag:function(){},scroll:function(d){this.c.forEach(function(k){k.to=clamp(k.x+d*2.2,-X.W*.46,X.W*.46);k.next=X.T+1.2;});},hor:.55,world:X.world(20,{wipe:2,q:q===undefined?0:q}),spin:0,k:0,shell:function(){return [X.W/2,X.H*.15,X.m*.085];},
  enter:function(){this.n=wide()?5:3;cast("shore",this.n,"day");this.c=[];this.s=min(X.H*.20,X.W*.27);for(var i=0;i<this.n;i++)this.c.push({x:((i+.5)/this.n-.5)*X.W*1.05,to:0,w:0,next:0,tint:i%2,seed:i*3+1});this.next=1e9;},
  row:function(i){return -X.H*(.395-(i%2)*.075);},
  tick:function(dt){var s=this;this.world.q=min(1,this.world.q+dt*.05);this.c.forEach(function(c,i){if(c.run){}else if(X.ptr.down){c.to=X.ptr.x+(i-(s.n-1)/2)*s.s*.9;c.next=X.T+.8;c.fast=1;}else c.fast=0;if(!c.run&&X.T>c.next&&!s.end){c.to=((i+.5)/s.n-.5)*X.W*.98+R(-.10,.10)*X.W;c.next=X.T+R(1.6,4);}var d=c.to-c.x,v=clamp(d*2.2,-230,230)*(c.run||c.fast?2.4:1);if(still())v=d*5;c.x+=v*dt;c.w+=abs(v)*dt/s.s*3.2;c.v=v;if(c.up){var u=(X.T-c.up)/1.15;if(u>1){c.up=0;c.sw=0;}}});if(this.c.every(function(c){return c.run&&X.T-c.run>1.5;}))won(this,.3);done(this);},
  place:function(c,t,i){if(i>=this.n)return;var k=this.c[i],s=this.s;X.area(t,c.img,s*.86);var y=this.row(i)+s*.62+t.h/2+abs(sin(k.w*2))*s*.03+(still()?0:sin(X.T*4+i)*s*.02);t.p=[k.x,y,20-(i%2)*90+15];t.q=qz(clamp(-k.v/1600,-.2,.2)+wob(2,i)*.03);t.b=t.w*.035;t.stiff=900;if(k.up){var u=clamp((X.T-k.up)/1.15,0,1),h=4*u*(1-u);t.p[1]+=h*X.H*(.50+.10*(i%3));t.p[2]+=h*120;t.q=mul(qx(ease(u)*TAU*2),qz(sin(u*PI)*.5*(i%2?1:-1)));t.stiff=2500;}},
  extra:function(){var H=X.H,W=X.W,al=1,dq=this.world.q;crowd(wide()?15:8,-H*.235,H*.20,{k:3,z:-300,dim:.8,lit:.95-.2*dq,hue:dq>.5?2:0,hole:0});crowd(wide()?9:5,-H*.275,H*.25,{k:5,z:-200,dim:.9,lit:.9});
    palm(-W*.5+H*(wide()?.10:.0),-H*.40,H*.98,false);palm(W*.5-H*(wide()?.06:-.04),-H*.42,H*1.08,true);if(wide())palm(-W*.5+H*.40,-H*.31,H*.62,true,.9);
    for(var i=0;i<this.n;i++){var k=this.c[i],s=this.s,c=X.cards[i],y=this.row(i),held=!k.up;crab({x:k.x,y:y+s*.12,s:s,z:20-(i%2)*90,walk:k.w,seed:k.seed,tint:k.tint,grip:held&&c.w>10&&X.age()>1.1?[[c.p[0]-c.w*.40,c.p[1]-c.h*.54-s*.06],[c.p[0]+c.w*.40,c.p[1]-c.h*.54-s*.06]]:null});}},
  toss:function(i,w){var k=this.c[i];if(k.up)return;k.up=X.T+(w||0);k.sw=0;},
  click:function(x,y){var s=this,b=-1,bd=1e9;if(this.end)return;if(onShell(this,x,y)){X.sprinkle([x,y,60],24,0);this.door=1;return X.next();}this.c.forEach(function(k,i){if(k.run)return;var d=hyp(k.x-x,(s.row(i)+s.s*.5-y)*.8);if(d<bd){bd=d;b=i;}});if(b<0||bd>this.s*1.1)return;var k=this.c[b];this.toss(b);k.run=X.T;k.to=(k.x>0?1:-1)*X.W*.95;X.sprinkle(X.cards[b].p,14);}
};}

/* the pool, from the diving board: everyone in a rubber ring. Push them about, throw them, and pop them one by one until the pool drains */
function floats(){return {leave:function(){this.dr=X.T;},hor:1.3,world:X.world(26,{wipe:2}),spin:0,k:0,cls:"grab",
  enter:function(){this.n=wide()?15:11;cast("day",this.n,"silly");this.b=[];for(var i=0;i<this.n;i++)this.b.push({x:(rnd(i,1)-.5)*X.W*.8,y:(rnd(i,2)-.5)*X.H*.8,vx:0,vy:0,r:X.m*(.085+.050*rnd(i,3)),a:rnd(i,4)*6,va:0});},
  tick:function(dt){var P=X.ptr,B=this.b,s=this;if(this.dr){if(X.T-this.dr>1.5){this.door=1;X.next();}return;}if(!P.down)this.g=null;else if(!this.g){B.forEach(function(b){if(!b.pop&&hyp(b.x-P.x,b.y-P.y)<b.r)s.g=b;});}if(this.g){this.g.vx+=((P.x-this.g.x)*14-this.g.vx)*.5;this.g.vy+=((P.y-this.g.y)*14-this.g.vy)*.5;}var bx=X.boxed();if(B.every(function(b){return b.pop&&X.T-b.pop>.7;}))return this.leave();B.forEach(function(b,i){if(b.pop)return;if(bx&&b.x<bx[2]+b.r*.8&&b.y>bx[1]-b.r*.8){b.vx+=X.W*1.2*dt;b.vy-=X.H*1.2*dt;}b.vx+=(sin(X.T*.4+i)*16-b.x*.05)*dt;b.vy+=(cos(X.T*.37+i*2)*16-b.y*.05)*dt;var dx=b.x-P.x,dy=b.y-P.y,d=hyp(dx,dy);if(d<b.r&&d>1&&!P.down){b.vx+=(dx/d*260+P.vx*.6)*dt*2;b.vy+=(dy/d*260+P.vy*.6)*dt*2;}
      for(var j=i+1;j<B.length;j++){var c=B[j];if(c.pop)continue;var ex=c.x-b.x,ey=c.y-b.y,l=hyp(ex,ey)||1,o=b.r+c.r-l;if(o>0){ex/=l;ey/=l;b.x-=ex*o*.3;b.y-=ey*o*.3;c.x+=ex*o*.3;c.y+=ey*o*.3;var rv=(c.vx-b.vx)*ex+(c.vy-b.vy)*ey;if(rv<0){b.vx+=ex*rv*.8;b.vy+=ey*rv*.8;c.vx-=ex*rv*.8;c.vy-=ey*rv*.8;b.va+=rv*.002;c.va-=rv*.002;}}}
      var w=X.W/2-b.r*.7,h=X.H/2-b.r*.7;if(abs(b.x)>w){b.x=clamp(b.x,-w,w);b.vx*=-.6;}if(abs(b.y)>h){b.y=clamp(b.y,-h,h);b.vy*=-.6;}var f=Math.exp(-dt*.7);b.vx*=f;b.vy*=f;b.va*=f;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=(b.va+.05)*dt;});},
  place:function(c,t,i){if(i>=this.n)return;var b=this.b[i];t.p=[b.x,b.y,6];t.round=9;t.hue=i%3;t.w=t.h=b.r*2;t.q=qz(sin(b.a)*.5);t.stiff=1200;t.still=true;var f=this.sk(b);if(f){t.p[0]=f[0];t.p[1]=f[1];t.w=t.h=b.r*2*f[2];t.q=qz(f[3]);}if(b.pop){var a=X.T-b.pop;t.w=t.h=b.r*2*(a<.09?1+a*2.2:max(0,1.2-(a-.09)*3.4));t.al=clamp(1.2-(a-.09)*3,0,1);t.q=qz(sin(b.a)*.5+a*4);t.stiff=3000;}},
  sk:function(b){if(!this.dr)return null;var e=clamp((X.T-this.dr)/1.4,0,1),an=e*e*8,f=pow(1-e,1.3);return [(b.x*cos(an)-b.y*sin(an))*f,(b.x*sin(an)+b.y*cos(an))*f,max(.02,1-e*e),an*1.5];},
  extra:function(){var s=this,al=ease((X.age()-.4)/.6);this.b.forEach(function(b,i){if(!s.dr&&!b.pop)X.put([b.x+b.r*.22,b.y-b.r*.30,1],qx(0),b.r*2.3,b.r*2.3,0,{round:29,al:al*.8});});for(var i=0;i<7;i++)orchid((rnd(i,1)-.5)*X.W*.96+wob(.3,i)*26,(rnd(i,2)-.5)*X.H*.96+wob(.24,i*2)*22,X.m*(.10+.05*rnd(i,4)),rnd(i,3)*6+wob(.2,i)*.5,8,1.1);},
  click:function(x,y,c){if(this.dr)return;var hit=null;this.b.forEach(function(b){if(!b.pop&&hyp(b.x-x,b.y-y)<b.r)hit=b;});if(hit){hit.pop=X.T;X.shock(hit.x,hit.y,.4);}X.sprinkle([x,y,30],18,0);this.b.forEach(function(b){var dx=b.x-x,dy=b.y-y,d=hyp(dx,dy)+20;b.vx+=dx/d*X.H*1.1*Math.exp(-d/X.H*2);b.vy+=dy/d*X.H*1.1*Math.exp(-d/X.H*2);b.va+=R(-3,3);});},drag:function(){},scroll:function(d){this.b.forEach(function(b){b.vy+=d*2.2*(.6+rnd(b.r|0,1));b.va+=d*.004;});}
};}

/* the red table from their pool-hall photo, played properly: the cue points where you point, pull back for power, let go to shoot
   (a tap plays an ordinary shot). The white ball is the only one without a picture. Pot all fifteen */
function billiards(){return {cls:"grab",hor:1.3,world:X.world(23,{wipe:3,e:[R(0,90),0,0,0]}),spin:0,k:0,
  enter:function(){cast("night",16,"vegas");this.rack();this.an=0;this.pw=0;this.st=null;this.dn=null;this.sh=0;this.free=0;},
  spotW:function(){return {x:wide()?-X.W*.25:0,y:wide()?0:-X.H*.25,vx:0,vy:0};},
  rack:function(){var B=this.B=[],w=wide(),r=this.r=X.m*(w?.040:.044),k=1;B.push(this.spotW());for(var a=0;a<5;a++)for(var b=0;b<=a;b++){var u=a*r*1.76,v=(b-a/2)*r*2.04;B.push({x:w?X.W*.13+u:v,y:w?v:-X.H*.04+u,vx:0,vy:0});k++;}},
  half:function(){return [X.W/2*.90-this.r,X.H/2*.80-this.r];},
  tick:function(dt){var B=this.B,r=this.r,bh2=this.half(),bw=bh2[0],bh=bh2[1],s=this,w=wide(),mv=0;for(var it=0;it<5;it++){var h=dt/5;B.forEach(function(b,i){if(b.in)return;b.x+=b.vx*h;b.y+=b.vy*h;var sp=hyp(b.vx,b.vy);mv=max(mv,sp);var f=sp>5?max(0,1-(70+sp*.46)*h/sp):0;b.vx*=f;b.vy*=f;b.ro=(b.ro||0)-(b.vx+b.vy)*h/r*.5;
        [[-1,-1],[1,-1],[1,1],[-1,1],w?[0,1]:[1,0],w?[0,-1]:[-1,0]].forEach(function(p){var px=p[0]*(bw+r*.9),py=p[1]*(bh+r*.9);if(hyp(b.x-px,b.y-py)<r*1.85){b.in=X.T;b.px=px;b.py=py;if(i)X.sprinkle([px,py,30],14);}});
        if(abs(b.x)>bw){b.x=clamp(b.x,-bw,bw);b.vx*=-.80;}if(abs(b.y)>bh){b.y=clamp(b.y,-bh,bh);b.vy*=-.80;}
        for(var j=i+1;j<B.length;j++){var c=B[j];if(c.in)continue;var ex=c.x-b.x,ey=c.y-b.y,l=hyp(ex,ey)||1,o=2*r-l;if(o>0){ex/=l;ey/=l;b.x-=ex*o/2;b.y-=ey*o/2;c.x+=ex*o/2;c.y+=ey*o/2;var rv=(c.vx-b.vx)*ex+(c.vy-b.vy)*ey;if(rv<0){rv*=.97;b.vx+=ex*rv;b.vy+=ey*rv;c.vx-=ex*rv;c.vy-=ey*rv;}}}});}
    if(B[0].in&&X.T-B[0].in>.9&&mv<6){var n=this.spotW(),tr=0;while(tr++<30&&B.some(function(b,i){return i&&!b.in&&hyp(b.x-n.x,b.y-n.y)<r*2.1;})){n.x=(Math.random()-.5)*bw;n.y=(Math.random()-.5)*bh;}B[0]=n;B[0].nu=X.T;}
    if(!this.end&&B.every(function(b,i){return !i||b.in;}))this.end=X.T+1.2;if(this.end&&X.T>this.end){this.door=1;return X.next();}
    var P=X.ptr,b=B[0];this.idle=!b.in&&mv<6&&!this.st&&!this.end&&X.age()>1;this.sh+=((this.idle||this.st?1:0)-this.sh)*(1-Math.exp(-dt*(this.idle?7:9)));
    if(this.idle){if(!P.down){this.dn=null;this.pw=0;if(abs(P.x)<X.W&&hyp(P.x-b.x,P.y-b.y)>r*1.3)this.an=Math.atan2(P.y-b.y,P.x-b.x);}
      else if(!this.dn){if(hyp(P.x-b.x,P.y-b.y)>r*1.3)this.an=Math.atan2(P.y-b.y,P.x-b.x);var L=max(X.m*.3,hyp(P.x-b.x,P.y-b.y));this.dn={x:P.x,y:P.y,a:this.an,l:L};}
      else{var q=this.dn,dx=P.x-q.x,dy=P.y-q.y,cx=cos(q.a),cy=sin(q.a);this.pw=clamp((-(dx*cx+dy*cy)-6)/(X.m*.26),0,1);this.an=q.a+Math.atan2(-dx*cy+dy*cx,q.l)*(1-.75*this.pw);}}
    if(this.st){var a=X.T-this.st.t,bk=this.st.bk;if(a>bk+.075){var v=X.m*(.55+4.9*pow(this.st.p,1.25));b.vx=cos(this.an)*v;b.vy=sin(this.an)*v;this.st=null;this.pw=0;this.dn=null;this.idle=false;}}},
  pull:function(){if(!this.st)return this.pw;var a=X.T-this.st.t,bk=this.st.bk;return a<bk?this.st.p*ease(a/bk):this.st.p*(1-(a-bk)/.075);},
  place:function(c,t,i){var b=this.B[i];if(!b)return;var r=this.r;t.round=1;t.still=true;t.jump=X.age()>1.2;t.stiff=3000;if(!i){t.p=[b.x,b.y,8];t.w=t.h=r;t.al=0;return;}if(b.in){var a=X.T-b.in,f=max(.02,1-a*4);t.p=[mix(b.px,b.x,f),mix(b.py,b.y,f),4];t.w=t.h=r*2*f;t.al=f>.05?1:0;return;}t.p=[b.x,b.y,8];t.w=t.h=r*2;t.q=qz(b.ro||0);},
  extra:function(){var s=this,r=this.r,al=ease((X.age()-.6)/.5),b=this.B[0],ca=cos(this.an),sa=sin(this.an);
    this.B.forEach(function(b){if(!b.in)X.put([b.x+r*.35,b.y-r*.55,1],qx(0),r*2.9,r*2.7,0,{round:29,al:al*1.2});});
    var f=b.in?max(0,1-(X.T-b.in)*4):b.nu?ease((X.T-b.nu)/.35):1;if(f>.02)X.put([b.in?mix(b.px,b.x,f):b.x,b.in?mix(b.py,b.y,f):b.y,9],qx(0),r*2.06*f,r*2.06*f,0,{round:32,al:al,dim:1.08});
    if(b.in||this.sh<.02)return;var o=al*this.sh,q=qz(this.an);
    if(this.idle){var best=1e9,hit=null,hf=this.half();this.B.forEach(function(c,i){if(!i||c.in)return;var dx=c.x-b.x,dy=c.y-b.y,u=dx*ca+dy*sa,p=abs(-dx*sa+dy*ca);if(u>0&&p<2*r){var d=u-Math.sqrt(4*r*r-p*p);if(d<best){best=d;hit=c;}}});
      var wx=ca?((ca>0?hf[0]:-hf[0])-b.x)/ca:1e9,wy=sa?((sa>0?hf[1]:-hf[1])-b.y)/sa:1e9,wall=min(wx,wy);if(wall<best){best=wall;hit=null;}best=max(0,best);
      for(var d=r*1.7;d<best-r*.9;d+=r*.85)X.put([b.x+ca*d,b.y+sa*d,5],qx(0),r*.22,r*.22,0,{round:32,al:o*.85});
      X.put([b.x+ca*best,b.y+sa*best,12],qx(0),r*2,r*2,0,{round:7,al:o});if(hit){var hx=hit.x-b.x-ca*best,hy=hit.y-b.y-sa*best,hl=hyp(hx,hy)||1;for(d=1;d<5;d++)X.put([hit.x+hx/hl*r*(1+d*.6),hit.y+hy/hl*r*(1+d*.6),12],qx(0),r*.20,r*.20,0,{round:32,al:o*.85*(1-d*.15)});}}
    var len=X.m*(wide()?.98:.80),g=r*1.18+this.pull()*X.m*.24+(1-this.sh)*r*3,cx=b.x-ca*(g+len/2),cy=b.y-sa*(g+len/2),th=max(9,r*.42);
    X.put([cx+r*.5,cy-r*.9,14],q,len*1.03,th*2.6,0,{round:29,al:o*1.1});X.put([cx,cy,40],q,len,th,0,{round:35,al:o});},
  fire:function(p,bk){if(this.idle&&!this.st)this.st={t:X.T,p:p,bk:bk};},drag:function(){},scroll:function(){},
  click:function(){this.fire(this.B.some(function(b,i){return b.in&&i;})||this.k++?.42:.85,.24);},
  drop:function(){if(this.pw>.05)this.fire(this.pw,0);}
};}

/* dice, as thrown on the bar tray the night they got engaged. Five of them, the same six pictures on each. Shake the tray to roll; touch the ones
   to keep and shake again. It is Yahtzee, though nothing says so: five the same and you are through */
function dice(){return {cls:"grab",hor:1.3,world:X.world(23,{wipe:3,e:[R(0,90),0,0,1]}),spin:0,k:0,
  enter:function(){var p=X.shuffle([82,69,79,71,56,73]);for(var i=0;i<30;i++){X.img(X.cards[i],p[i%6]);X.cards[i].lead=false;}this.d=[];var R0=this.R0=X.H*.45*.9*min(1,X.W/X.H);this.s=R0*.37;for(i=0;i<5;i++){var a=i/5*TAU+PI/2;this.d.push({x:cos(a)*R0*.56,y:sin(a)*R0*.56,f:0,keep:false,yaw:0});}this.sh=0;this.jig=-9;this.roll(-.7,-.7,.4);},
  roll:function(ux,uy,w){var s=this,R0=this.R0;this.sh=0;this.t=X.T+(w||0);this.busy=true;this.d.forEach(function(d,i){if(d.keep)return;d.fx=d.x-ux*R0*1.5+R(-60,60);d.fy=d.y-uy*R0*1.5+R(-60,60);d.yaw=R(-.6,.6);d.ax=[R(-1,1),R(-1,1),R(-.5,.5)];d.sp=R(9,16);d.dl=R(0,.22);d.f=Math.random()*6|0;d.t=s.t+d.dl;});},
  u:function(d){return clamp((X.T-d.t)/1.25,0,1);},
  tick:function(dt){var s=this,D=this.d;if(this.busy&&D.every(function(d){return s.u(d)>=1;})){this.busy=false;if(D.every(function(d){return d.f===D[0].f;})){this.win=X.T;D.forEach(function(d){X.sprinkle([d.x,d.y,s.s],10);});won(this,2);}}if(!X.ptr.down)this.sh*=Math.exp(-dt*1.5);done(this);},
  at:function(d,j){var u=this.u(d),e=1-pow(1-u,2.4),x=mix(d.fx,d.x,e),y=mix(d.fy,d.y,e),h=abs(cos(u*PI*2.6))*pow(1-u,1.3)*X.H*.36,sh=d.keep||u<1?0:min(1,this.sh/260),jg=X.T-this.jig;if(sh){x+=sin(X.T*47+j*2)*this.s*.13*sh;y+=sin(X.T*53+j*3)*this.s*.13*sh;h+=abs(sin(X.T*31+j))*this.s*.25*sh;}if(jg<.35&&!d.keep)h+=sin(jg/.35*PI)*this.s*.16;return [x,y,h,e,u,sh];},
  place:function(c,t,i){if(i>29)return;var j=i/6|0,f=i%6,d=this.d[j],s=this.s,A=this.at(d,j),e=A[3],l=hyp(d.ax[0],d.ax[1],d.ax[2])||1,Q=[qx(0),qy(PI/2),qy(PI),qy(-PI/2),qx(PI/2),qx(-PI/2)],inv=[qx(0),qy(-PI/2),qy(PI),qy(PI/2),qx(-PI/2),qx(PI/2)][d.f],tum=X.ax(d.ax[0]/l,d.ax[1]/l,d.ax[2]/l,(1-e)*d.sp+A[5]*.35*sin(X.T*41+j)),
      tilt=mul(qy(d.x/X.H*.35),qx(-d.y/X.H*.35)),q=mul(tilt,mul(tum,mul(qz(d.yaw),inv))),o=turn(mul(q,Q[f]),[0,0,s/2]),on=d.keep||this.win;
    t.p=[A[0]+o[0],A[1]+o[1],s/2+A[2]+o[2]];t.q=mul(q,Q[f]);t.w=t.h=s*.985;t.b=s*(on?.075:.045);t.lit=on?(this.win?.65+.35*sin((X.T-this.win)*9):1):0;t.hue=5;t.stiff=2500;t.jump=X.age()>1.6;t.still=true;t.dim=turn(t.q,[0,0,1])[2]<-.05?0:1;if(t.dim===0)t.al=0;},
  extra:function(){var s=this;this.d.forEach(function(d,j){var A=s.at(d,j);X.put([A[0]+s.s*.18,A[1]-s.s*.22,0],qx(0),s.s*1.9,s.s*1.9,0,{round:29,al:ease(X.age()*2)});});},
  drag:function(dx,dy){if(!this.busy&&!this.end)this.sh+=hyp(dx,dy);},
  drop:function(vx,vy){if(this.busy||this.end)return;if(this.sh<140||this.d.every(function(d){return d.keep;})){this.jig=X.T;return;}var v=hyp(vx,vy);if(v<80){var a=R(0,TAU);vx=cos(a);vy=sin(a);v=1;}this.roll(vx/v,vy/v);},
  scroll:function(d){if(this.busy||this.end)return;this.sh+=abs(d)*.5;if(this.sh>330&&!this.d.every(function(d){return d.keep;}))this.roll(.3,d>0?-1:1);},
  click:function(x,y){if(this.busy||this.end)return;var b=null,bd=1e9;this.d.forEach(function(d){var e=hyp(d.x-x,d.y-y);if(e<bd){bd=e;b=d;}});if(bd<this.s*.85)b.keep=!b.keep;else this.jig=X.T;}
};}

/* the strips were always little films, four frames long. Here they are at the pictures */
function cinema(){return out({hor:1.3,world:X.world(22,{wipe:3,fade:1.1}),spin:0,k:0,
  enter:function(){this.g=X.shuffle([0,2,3,4,5,6,7,8,9,10]);this.reel(0);},
  reel:function(i){this.b=this.g[i%this.g.length];this.t=X.T;this.world.a=this.b*4;this.world.b=this.b*4+1;this.world.z=clamp(X.INFO[this.b*4][0],.95,1.45);this.i=i;this.m=this.b*4;this.mt=0;},
  tick:function(){var a=X.T-this.t-(this.i?0:.7),w=this.world;w.q=still()?1:clamp(a/1.5,0,1)*.999+(a>1.5?.001:0);var n=a<1.5?0:[0,1,2,3,3,2,1][Math.floor((a-1.5)*(still()?0:3.1))%7];w.a=this.b*4+n;w.b=this.b*4+(n+1)%4;if(this.mt&&X.T-this.mt<1.4){var f=((Math.floor(this.m)%44)+44)%44;w.q=1;w.a=f;w.b=(f&~3)+((f+1)&3);w.z=clamp(X.INFO[f][0],.95,1.45);this.b=f>>2;this.t=X.T-1.5;return;}if(a>8.5)this.reel(this.i+1);},
  place:function(c,t,i){},cls:"grab",drag:function(dx){this.m+=-dx/42;this.mt=X.T;},scroll:function(d){this.m+=d/70;this.mt=X.T;},click:function(){this.reel(this.i+1);}
});}

/* records: they are the label. They lie still until you turn them: drag round to spin one, let go and it runs on and settles upright. The ones at the sides come when touched. A record you have played stays bright; play them all */
function records(){return {leave:function(){this.c=Math.round(this.c);this.go=X.T;this.v=0;},hor:.2,world:X.world(10),spin:0,k:0,cls:"grab",
  enter:function(){this.n=5;this.pl=[];cast("night",this.n,"kiss");this.c=0;this.f=0;this.v=0;this.a=0;this.gr=null;},
  tick:function(dt){var s=this;if(this.go&&X.T-this.go>.85){this.door=1;return X.next();}var at=((Math.round(this.c)%this.n)+this.n)%this.n;if(abs(this.v)>5)this.pl[at]=1;if(!this.go&&!X.ptr.down&&abs(this.v)<1&&[0,1,2,3,4].every(function(i){return s.pl[i];}))this.leave();var P=X.ptr;if(!P.down){this.gr=null;if(X.T-(this.dt||0)>.15)this.c=Math.round(this.c);}this.f+=(this.c-this.f)*(1-Math.exp(-dt*(P.down?14:5)));
    var on=Math.round(this.c);if(on!==this.was){this.was=on;this.a=this.v=0;}if(!P.down){this.a+=this.v*dt;this.v*=Math.exp(-dt*.75);if(abs(this.v)<1.1&&!this.go){this.v*=Math.exp(-dt*5);this.a+=(Math.round(this.a/TAU)*TAU-this.a)*(1-Math.exp(-dt*2.2));}}else if(X.T-(this.mv||0)>.08)this.v*=Math.exp(-dt*14);},
  place:function(c,t,i){if(i>=this.n)return;var n=this.n,d=((i-this.f)%n+n*1.5)%n-n/2,S=min(X.H*.70,X.W*.80),ad=abs(d),k=1/(1+ad*.55);if(c.rd!==undefined&&abs(d-c.rd)>n/2)t.jump=true;c.rd=d;t.p=[(d<0?-1:1)*(1-Math.exp(-ad*.75))*X.W*.56,X.H*.03,120-ad*150];t.round=10;t.w=t.h=S*k;t.q=mul(qy(clamp(-d,-1,1)*.75),qz(ad<.6?this.a:0));t.stiff=700;t.dim=(1.10-ad*.10)*(this.pl[i]?1:.72);if(this.go&&ad<.6){var e=pow((X.T-this.go)/.85,2.2);t.w=t.h=S*(k+e*5.5);t.p=[0,X.H*.03*(1-e),160];t.q=qz(this.a);t.al=1-ease((e-.6)/.4);t.still=true;t.stiff=2500;}},
  drag:function(dx,dy,dt){var P=X.ptr,S=min(X.H*.70,X.W*.80),cy=X.H*.03;if(!this.gr)this.gr=hyp(P.x-dx,P.y-dy-cy)<S*.5?"disc":"row";
    if(this.gr==="row"){this.dt=X.T;this.c-=dx/(X.W*(wide()?.16:.30));return;}var a0=Math.atan2(P.y-dy-cy,P.x-dx),a1=Math.atan2(P.y-cy,P.x),d=a1-a0;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;d=clamp(d,-.6,.6);this.a+=d;this.mv=X.T;this.v=clamp(this.v*.6+d/max(dt,.008)*.4,-22,22);},
  scroll:function(d){this.dt=X.T;this.c+=d/170;},
  click:function(x,y){if(this.go)return;if(hyp(x,y-X.H*.03)<min(X.H*.70,X.W*.80)*.5)this.v=clamp(this.v-9,-22,22);else this.c=Math.round(this.c)+(x<0?-1:1);}
};}

/* ================= the order of the evening ================= */
var kal=function(){return out(full(4,{q:1,dur:1.5,e3:1,cls:"grab",wipe:3,kind:"vivid",tick:function(dt,w){w.z+=(this.sp||0)*dt;this.sp=(this.sp||0)*Math.exp(-dt*1.2);},drag:function(dx,dy,dt){this.sp=clamp((dx-dy)/max(dt,.008)*.0022,-5,5);}}));},
  glass=function(){return out(full(21,{q:1,lin:1,dur:1.7,n:1,kind:"kiss",wipe:3}));},fun=function(){return out(full(24,{q:1,dur:1.5,n:1,kind:"silly",first:82,wipe:3}));},
  shards=function(){return out(full(13,{q:1,lin:1,dur:1.6,n:1,kind:"night"}));},beads=function(){return out(full(14,{dur:1.5,n:1,kind:"ring"}));},puddle=function(){return out(full(11,{dur:1.75,n:2,kind:"day"}));},
  lava=made[17],ball=made[0],strips=made[1],floor=made[2],pearls=made[3],school=made[4],jelly=made[5],tunnel=made[6],space=made[7],booth=made[9],moths=made[11],domino=made[12],mos=mosaic(1),globe=made[14],slots=made[16];
/* each one hands something to the next: rings on the pool become records, you go through the hole in one, out among planets, which are really pool balls... */
function by(f,w,fade){return function(){var x=f();if(x.world){x.world.wipe=w;if(fade)x.world.fade=fade;}return x;};}
var night=[ball,strips,floor,lanterns,pearls,by(oysters,0),by(school,0),by(jelly,0),by(floats,2),by(records,6),by(tunnel,5),by(space,5),by(billiards,14),by(dice,0,3),by(slots,9),by(parasols,11),by(party,2),by(moths,4),by(kal,12),by(glass,7),by(sequins,13),booth,by(cinema,9),by(domino,3),by(fun,15),by(shards,8),globe,by(mosaic(1),5),by(droste,6),by(beads,10),by(lava,4),by(desert,5),by(conga,8)];
var after={cube:7,shape:12,rings:5,wheel:6,galaxy:6,rose:12,blossom:12,helix:15,sheet:13,knot:6,vase:14,cone:6,forest:5,field:7,rain:10,mobius:15,lissajous:8};

/* afterwards: five places, joined up, with doors between the ones that touch */
var places={
  sky:{to:["sea","garden","club"],wipe:4,own:[lanterns,space,desert],skies:[18,18,3],cast:["lantern","kiss"],looks:[0,3,5,11]},
  sea:{to:["beach","sky","beach"],wipe:1,own:[pearls,oysters,school,jelly,puddle],skies:[1,1,2,9],cast:["shore","ring","day"],looks:[3,4,6,8]},
  beach:{to:["club","sea","garden"],wipe:2,own:[parasols,party,floats,function(){return party(1);}],skies:[20,20,26,19,10],cast:["day","shore"],looks:[0,6,12,9]},
  club:{to:["beach","sky","beach","sea"],wipe:3,own:[floor,records,billiards,dice,slots,booth,cinema,glass,sequins,fun,kal,lava,shards,beads,tunnel],skies:[17,17,17,25],cast:["night","kiss","vegas"],looks:[0,1,10,13,8]},
  garden:{to:["beach","sky","sea"],wipe:4,own:[moths,mos,globe,droste,domino,conga],skies:[8],cast:["garden","day","silly"],looks:[5,7,0,9]}};
looks[11]=function(t){t.round=8;var s=(t.w+t.h)*.56;t.h=s;t.w=s*.8;t.b=0;};looks[12]=function(t,c){t.round=9;t.hue=c.i%3;t.w=t.h=(t.w+t.h)*.52;};looks[13]=function(t,c){t.round=10;t.w=t.h=(t.w+t.h)*.52;};
/* and whoever happens to be there */
function company(k,w){var z=Math.random();return function(){var H=X.H,W=X.W;
  if(w===17)crowd(wide()?11:6,-H*.56,H*(.34+z*.10),{k:6,z:230,soft:.07,dim:.75,lit:.9});
  if(w===20){crowd(wide()?15:8,-H*.235,H*.20,{k:3,z:-300,dim:.8,lit:.9});palm(-W*.5+H*.08,-H*.42,H*(.9+z*.2),z>.5);palm(W*.5-H*.05,-H*.42,H*(1.1-z*.2),z<.5);for(var i=0;i<3;i++)crab({x:sin(X.T*(.22+.07*i)+i*2+z*6)*W*.42,y:-H*(.36+.04*i),s:min(H*.13,W*.17),z:230,walk:still()?0:X.T*4+i,seed:i,tint:i%2});}
  if(w===26)for(i=0;i<6;i++)orchid((rnd(i,1)-.5)*W*.9+wob(.3,i)*26,(rnd(i,2)-.5)*H*.9,X.m*.12,rnd(i,3)*6+X.T*.05,-500);
  if(w===18&&z>.4){glow(W*.32,H*.30,X.m*1.0,2,.5);X.put([W*.32,H*.30,-560],qz(-.35),X.m*.32,X.m*.32,0,{round:26});}};}
var line,recent,here,stay,last,prev;
function fresh(a){var b=a.filter(function(f){return recent.indexOf(f)<0;}),f=one(b.length?b:a);recent.push(f);if(recent.length>15)recent.shift();return f;}
window.tripScenes={reset:function(){line=night.slice();recent=[];form.last=[];here="club";stay=0;last=0;},
  next:function(n){if(line.length)return line.shift()();
    if(stay<=0){here=one(places[here].to.filter(function(p){return p!==here;}));stay=2+(Math.random()*2|0);var moved=1;}stay--;var P=places[here],s;
    last=!last;s=last?form(P):fresh(P.own)();if(s.world)s.world.wipe=moved?P.wipe:prev&&after[prev]?after[prev]:one([5,6,7,8,12,13,15]);prev=s.kind;return s;},
  made:night,places:places,form:form};
})();
