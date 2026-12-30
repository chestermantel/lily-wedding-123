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
var PTS=[];
function pts(draw,n){ /* n spots spread evenly over a drawn shape, in units of its height. Each shape is only worked out once */
  for(var c1=0;c1<PTS.length;c1++)if(PTS[c1][0]===draw&&PTS[c1][1]===n)return X.shuffle(PTS[c1][2].slice()).slice(0,n);
  var c=document.createElement("canvas"),w=c.width=480,h=c.height=240,x=c.getContext("2d",{willReadFrequently:true}),st=16,out=[];x.fillStyle="#000";x.textAlign="center";x.textBaseline="middle";draw(x,w,h);
  var d=x.getImageData(0,0,w,h).data;while(st>2){out=[];for(var j=0,r=0;j<h;j+=st*.87,r++)for(var i=(r%2)*st/2;i<w;i+=st)if(d[((j|0)*w+(i|0))*4+3]>120)out.push([(i-w/2)/h*2,-(j-h/2)/h*2]);if(out.length>=n)break;st-=.5;}
  PTS.push([draw,n,out.slice()]);return X.shuffle(out).slice(0,n);}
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
  x.tick=function(dt){hoverShell(this);if(t)t.call(this,dt);};x.click=function(a,b,k){if(X.age()>.9&&onShell(this,a,b)){X.sprinkle([a,b,60],24,0);if(this.leave)return this.leave();return X.next();}if(c)c.call(this,a,b,k);};return x;}
/* something was won: a beat to enjoy it, then on */
function won(o,w){if(!o.end)o.end=X.T+(w||1.2);}
function done(o){if(o.end&&X.T>o.end){o.door=1;X.next();return true;}}
/* now and then, in a place with crabs, one of them has somebody on its back: Chester a third of the time, Mercer a third, on different crabs. Settled once per visit */
function worn(o,i,n){if(!o.fc){var a=Math.random()*n|0,b=(a+1+(Math.random()*(n-1)|0))%n;o.fc=[Math.random()<.33?a:-1,Math.random()<.33?b:-1,Math.random()*5|0,5+(Math.random()*5|0)];}return !X.faces?-1:i===o.fc[0]?X.NP+o.fc[2]:i===o.fc[1]?X.NP+o.fc[3]:-1;}
function crab(c){var who=c.of?worn(c.who,c.seed,c.of):-1;if(who>=0){var fw=max(c.s*.56,X.m*.058);X.put([c.x,c.y+abs(sin((c.walk||0)*2))*c.s*.03-c.s*.05+fw*.57,(c.z||0)+7],qz(.03*sin((c.walk||0)*2)),fw,fw/.88,who,{});}
  var s=c.s,x=c.x,y=c.y,z=c.z||0,o={tint:c.tint,dim:c.dim===undefined?1:c.dim},w=c.walk||0,k,sd,bob=abs(sin(w*2))*s*.03;y+=bob;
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
/* which photos each game shows: its own set, then another to fill up from. Games next to each other never share one (see deck) */
var PICS={lanterns:["dusk","park"],oysters:["river"],school:["trips","river"],jelly:["colour"],floats:["rose","river"],pinball:["red"],tunnel:["bar","dusk"],space:["trips"],
  billiards:["red","bar"],parasols:["river","trips"],party:["dusk"],glass:["dusk"],fun:["silly"],shards:["bar"],mosaic:["river"],desert:["trips"],
  domino:["mono"],conga:["colour"],cake:["rose"],rockets:["red","dusk"],hotel:["bar","dusk"],bricks:["park"],jigsaw:["rose","river"],flamingos:["trips","silly"],bowl:["bar","silly"],stars:["mono"],
  booth:["mono","colour"]};
function own(g,n){cast(PICS[g][0],n===undefined?X.N:n,PICS[g][1]);}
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
var FIVE=[82,83,69,71,79,62,78,81,80,56,60,73,84,76,88,91];
made.push(function(){return {deep:1,leave:function(){this.done=X.T;this.dx=this.dy=0;},cls:"grab",hor:.34,world:X.world(17,{wipe:3,z:wide()?.40:.42}),
  extra:function(){var f=X.H*(wide()?.195:.205),h=X.H*.25;crowd(wide()?17:8,f,h,{k:1,z:-420,dim:.9,lit:.8});},
  enter:function(){this.c=wide()?5:4;this.r=wide()?4:5;this.n=this.c*this.r;this.a=wide()?.90:.80;this.s=min(X.W/this.c*(wide()?.88:.93),X.H*(wide()?.58:.57)/(this.r*cos(this.a)));this.rip=[];this.j=[];this.no=[];this.on=[];this.lit=[];this.now=-1;this.got=0;this.done=this.win=0;
    var k=this.n/5,ph=X.fresh(FIVE).slice(0,k),d=[],i;for(i=0;i<this.n;i++)d.push(i%k);X.shuffle(d);this.of=d;this.sets=k;for(i=0;i<this.n;i++){X.img(X.cards[i],ph[d[i]]);X.cards[i].lead=false;}},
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
  enter:function(){own("school");this.n=wide()?46:30;this.S=wide()?min(X.W*.25,X.H*.46):X.W*.54;this.f=[];this.bub=[];this.ate=0;this.end=this.off=0;for(var i=0;i<this.n;i++)this.f.push({x:X.W*(.05+.5*rnd(i,1)),y:X.H*(rnd(i,2)-.5)*.6,vx:-60,vy:0,z:-150+rnd(i,3)*150,s:min(X.W,X.H*1.3)*.082*(.75+rnd(i,4)*.6)});
    this.k={x:-X.W*.75,y:-X.H*.1,vx:200,vy:0,yaw:0,pt:0,jaw:0,ph:0,to:null,lun:0};this.go=X.T;},
  q:function(){return mul(qy(this.k.yaw),mul(qz(this.k.pt),qx(clamp(this.k.vy/900,-.35,.35))));},
  mouth:function(){var m=turn(this.q(),[this.S*.36,-this.S*.035,0]);return [this.k.x+m[0],this.k.y+m[1]];},
  puff:function(x,y,n,v){for(var i=0;i<n&&this.bub.length<70;i++)this.bub.push({x:x+R(-12,12),y:y+R(-10,10),vx:R(-1,1)*v,vy:R(.2,1)*v,r:R(4,13),t:X.T,l:R(.8,1.8)});},
  tick:function(dt){var k=this.k,P=X.ptr,s=this,S=this.S,W=X.W,H=X.H,a=X.age();dt=min(dt,.03);
    if(abs(P.x)<W&&(P.down||abs(P.vx)+abs(P.vy)>1||k.to))k.to=[P.x,P.y];
    var g=this.off?[(cos(k.yaw)>=0?1:-1)*W*1.6,H*.1]:k.to||[sin(a*.8-1.2)*W*.28,sin(a*1.3)*H*.16],nose=cos(k.yaw)*S*.30,dx=g[0]-k.x-nose,dy=g[1]-k.y,d=hyp(dx,dy)||1,mx=(k.lun>X.T?2.1:1)*(this.off?1.5:1)*W*(wide()?.95:1.7),sp=min(mx,d*5.2),kk=1-Math.exp(-dt*(k.lun>X.T?9:5));
    k.vx+=(dx/d*sp-k.vx)*kk;k.vy+=(dy/d*sp-k.vy)*kk;k.x+=k.vx*dt;k.y+=k.vy*dt;var v=hyp(k.vx,k.vy);
    if(d>S*.10&&abs(dx)>S*.12)k.face=dx>0?0:PI;var fy=k.face||0,w8=still()?0:sin(X.T*.6)*.18;k.yaw+=(fy+(fy?-1:1)*(.28+w8)-k.yaw)*(1-Math.exp(-dt*7));k.pt+=(clamp(Math.atan2(k.vy,abs(k.vx)+120),-.8,.8)-k.pt)*(1-Math.exp(-dt*8));k.ph+=dt*(2.4+v/W*13);
    var m=this.mouth(),near=1e9,left=this.n-this.ate,fear=S*(left<6?.42:.62);
    this.f.forEach(function(f,i){if(f.e)return;var kz=X.K/(X.K-f.z),sx=f.x*kz,sy=f.y*kz,ex=sx-m[0],ey=sy-m[1],e=hyp(ex,ey)||1;near=min(near,e-f.s*.4);
      if(!s.off&&a>.9&&e<S*.105+f.s*.42){f.e=X.T;s.ate++;s.snap=X.T;s.puff(m[0],m[1],5,120);if(s.ate===s.n){s.off=X.T+.35;s.end=X.T+1.5;}return;}
      var lag=X.T*.42-rnd(i,4)*1.15,tx=sin(lag)*W*.32+(rnd(i,5)-.5)*W*.26,ty=sin(lag*2+.6)*H*.17+(rnd(i,6)-.5)*H*.36,ax=(tx-f.x)*1.1,ay=(ty-f.y)*1.1,bx=sx-k.x,by=sy-k.y,b=hyp(bx,by)||1;
      if(e<fear){var u=(1-e/fear);ax+=ex/e*u*W*2.6-ey/e*u*W*.9*(i%2?1:-1);ay+=ey/e*u*W*2.6+ex/e*u*W*.9*(i%2?1:-1);}else if(b<S*.5){ax+=bx/b*W*.7;ay+=by/b*W*.7;}
      if(abs(f.x)>W*.44)ax-=(f.x-(f.x>0?1:-1)*W*.44)*40;if(abs(f.y)>H*.42)ay-=(f.y-(f.y>0?1:-1)*H*.42)*40;
      f.vx+=ax*dt;f.vy+=ay*dt;var dr=Math.exp(-dt*1.5);f.vx*=dr;f.vy*=dr;var fv=hyp(f.vx,f.vy),mv=W*(wide()?.34:.55);if(fv>mv){f.vx*=mv/fv;f.vy*=mv/fv;}f.x+=f.vx*dt;f.y+=f.vy*dt;});
    var bite=this.snap?X.T-this.snap:9,to=bite<.13?0:k.lun>X.T?1:clamp(1.25-near/(S*.42),0,1)*(.75+.25*sin(X.T*5));k.jaw+=(to-k.jaw)*(1-Math.exp(-dt*(bite<.13?45:12)));
    this.bub=this.bub.filter(function(b){b.x+=b.vx*dt;b.y+=b.vy*dt+70*dt;b.vx*=Math.exp(-dt*3);b.vy*=Math.exp(-dt*2);return X.T-b.t<b.l;});if(!still()&&Math.random()<dt*2.2)this.puff(m[0],m[1],1,30);
    if(this.end&&X.T>this.end){this.door=1;X.next();}},
  place:function(c,t,i){if(i>=this.n)return;var f=this.f[i],e=f.e?(X.T-f.e)/.14:0;t.round=2;t.w=f.s*1.25;t.h=f.s;t.wave=still()?0:.16;t.ph=X.T*(7+rnd(i,3)*4+hyp(f.vx,f.vy)*.01)+c.ph;t.stiff=900;t.p=[f.x,f.y,f.z];
    t.q=mul(qy(f.vx>=0?0:PI),qz(clamp(Math.atan2(f.vy,abs(f.vx)+30),-.9,.9)));if(f.e){var m=this.mouth(),u=min(1,e);t.p=[mix(f.x,m[0],u),mix(f.y,m[1],u),mix(f.z,0,u)];t.w*=1-u;t.h*=1-u;t.al=u<1?1:0;t.stiff=4000;if(u>=1)t.jump=true;}},
  extra:function(){var k=this.k,S=this.S;X.put([k.x,k.y,0],this.q(),S,S,0,{round:36,lit:k.jaw,ph:k.ph});this.bub.forEach(function(b){X.put([b.x,b.y,130],qx(0),b.r,b.r,0,{round:7,al:.8*(1-(X.T-b.t)/b.l)});});},
  click:function(){this.k.lun=X.T+.38;}
};});

/* 6. the deep: jellyfish, and a shell with an appetite. Pick them up and feed them to it; when they are all eaten it is satisfied */
/* o: how far its mouth is open, ov: how fast that is changing, look: which way it leans, snap: when it last shut on something */
made.push(function(){return {savor:1,o:0,ov:0,look:0,snap:-9,cls:"grab",hor:1.45,world:X.world(2),spin:0,drag:function(){},
  gape:function(dt,sx,sy,r){var P=X.ptr,on=X.age()>.6,px=P.x,py=P.y,d=on&&abs(px)<X.W?hyp(px-sx,(py-sy)*.9):1e9;this.J.forEach(function(j){if(!j.e&&on)d=min(d,hyp(j.x-sx,j.y-j.r*.3-sy)*1.25);});
    var a=X.T-this.snap,near=1-ease((d-r*1.5)/(r*2.6)),to=near*(1+.035*sin(X.T*5)),k=150,c=15;if(this.full&&X.T>this.full)to=0;
    if(a>=0&&a<1.0&&!(a>.62&&near>.5&&!this.full)){k=a<.2?900:420;c=a<.2?46:30;to=a<.24?0:.62*max(0,sin((a-.24)*16.5))*(1-a*.45);}else if(to<this.o){k=90;c=17;}
    if(still()){this.o=to>.5?1:0;this.ov=0;}else for(var i=0;i<3;i++){this.ov+=((to-this.o)*k-this.ov*c)*dt/3;this.o+=this.ov*dt/3;if(this.o<0){this.o=0;this.ov*=-.25;}}
    this.look+=((abs(px)<X.W?clamp((px-sx)/(X.W*.5),-1,1):0)*(.35+.65*near)*(this.full?0:1)-this.look)*(1-Math.exp(-dt*6));},
  mouth:function(){var a=X.T-this.snap,b=a>0&&a<.9&&!still()?Math.exp(-a*6)*Math.cos(a*24):0,v=still()?0:clamp(this.ov*.018,-.07,.09),w=this.full&&!still()?.05*sin(max(0,X.T-this.full)*13)*Math.exp(-max(0,X.T-this.full)*1.6):0;return {o:this.o,sx:1+.10*b-v*.7-w,sy:1-.13*b+v+w,yaw:this.look*.34,roll:-this.look*.17};},
  scroll:function(d){this.J.forEach(function(j){if(!j.e)j.vy+=d*1.6;});},
  shell:function(){return [X.W/2+wob(.5)*X.W*.012,X.H*(.845-.045*min(1.1,this.o))+wob(.9,1)*6,X.m*(wide()?.125:.150)*(1+.035*(this.ate||0))];},
  home:function(i){var n=this.n;if(wide())return [((i+.5)/n-.5)*X.W*.90,X.H*([.20,.33,.36,.27,.36,.18][i%6])];return [(i%2?.23:-.23)*X.W,X.H*([.36,.31,.08,.04][i%4])];},
  enter:function(){own("jelly");this.J=[];this.ate=this.o=this.ov=this.look=this.full=0;this.snap=-9;var n=this.n=wide()?6:4,u=min(X.W*.30,X.H*.27);this.per=13;for(var i=0;i<n;i++){var h=this.home(i);this.J.push({x:h[0],y:h[1]-X.H*.9,z:-60+rnd(i,3)*90,r:u*(.66+.26*rnd(i,4)),ph:rnd(i,5)*TAU,vx:0,vy:0,e:0});}},
  near:function(x,y){var b=null,d=1e9;this.J.forEach(function(j){if(j.e)return;var k=X.K/(X.K-j.z),dx=abs(j.x*k-x)/(j.r*.72),dy=(y-(j.y-j.r*.38)*k)/(j.r*.98),e=hyp(dx,dy);if(e<1.12&&e<d){d=e;b=j;}});return b;},
  tick:function(dt){var P=X.ptr,s=this,q=this.shell(),sx=q[0]-X.W/2,sy=X.H/2-q[1];this.gape(dt,sx,sy,q[2]);if(!P.down)this.g=null;else if(!this.g&&!this.miss){var g=this.near(P.x,P.y);if(g){this.g=g;g.ox=g.x-P.x;g.oy=g.y-P.y;}else this.miss=1;}if(!P.down)this.miss=0;
    document.documentElement.classList.toggle("point",!P.down&&!!this.near(P.x,P.y));
    this.J.forEach(function(j,i){if(j.e)return;if(j===s.g){var tx=P.x+j.ox,ty=P.y+j.oy;j.ox*=Math.exp(-dt*3);j.oy+=(j.r*.12-j.oy)*(1-Math.exp(-dt*3));j.vx=clamp((tx-j.x)*16,-4000,4000);j.vy=clamp((ty-j.y)*16,-4000,4000);}
      else{var h=s.home(i),a=pow(.5+.5*sin(X.T*1.9+j.ph),3);j.vx+=((h[0]+wob(.31,j.ph)*X.W*.025-j.x)*1.5-j.vx*1.7)*dt;j.vy+=((h[1]+wob(.43,j.ph*2)*X.H*.03-j.y)*1.5-j.vy*1.7+(still()?0:(a-.31)*90))*dt;}
      j.x+=j.vx*dt;j.y+=j.vy*dt;if(X.age()>1&&hyp(j.x-sx,(j.y-j.r*.15)-sy)<q[2]*.95+(j===s.g?j.r*.12:0)){j.e=X.T;if(s.g===j){s.g=null;s.miss=1;}s.snap=X.T+.24;s.ate++;s.pop=0;}});
    if(!this.pop&&this.ate&&X.T>this.snap){this.pop=1;X.sprinkle([sx,sy,60],20,0);X.shock(sx,sy,.8);if(this.ate>=this.n)this.full=X.T+.75;}
    if(this.ate>=this.n)won(this,1.75);done(this);},
  extra:function(){var q=this.shell(),x=q[0]-X.W/2,y=X.H/2-q[1],r=q[2],o=clamp((this.o-.30)/.4,0,1),i;
    if(o>0){var p=r*.36*(.6+.4*o);X.put([x-this.look*r*.10,y-r*(.34-.04*sin(X.T*5)*this.o),40],qx(0),p,p,0,{round:32,al:o});}
    var a=X.T-this.snap;if(a>0&&a<1.7&&!still())for(i=0;i<16;i++){var b=a-rnd(i,6)*.55;if(b<0)continue;var z=r*(.05+.11*rnd(i,3))*min(1,b*6);X.put([x+(rnd(i,1)-.5)*r*1.5*(1+b*.4)+sin(b*7+i)*r*.05,y+r*.35+b*X.H*(.16+.20*rnd(i,2)),50],qx(0),z,z,0,{round:7,al:.9*clamp((1.15-b)/.4,0,1)});}},
  place:function(c,t,i){var j=this.J[i%this.n],k=i/this.n|0;if(k>=this.per)return;var T=X.T,pulse=still()?0:pow(.5+.5*sin(T*1.9+j.ph),2),x=j.x,y=j.y+pulse*10,r=j.r,f=1,held=j===this.g;
    if(j.e){var a=clamp((T-j.e)/.5,0,1),q=this.shell();f=1-ease(a*1.7);x=mix(q[0]-X.W/2,j.x,f);y=mix(X.H/2-q[1]-q[2]*.30,j.y,f);r*=f;if(f<.03){t.al=0;return;}}
    t.stiff=j.e?900:held?700:260;t.hue=i%3;t.lit=held?.25:0;
    if(!k){t.p=[x,y,j.z];t.w=t.h=r*(1-.13*pulse);t.dome=.62+.25*pulse;t.q=mul(qz(wob(.4,j.ph)*.22-clamp(j.vx/2600,-.5,.5)),qx(-.92));t.round=4;t.b=0;t.w*=1.1;return;}
    var arm=(k-1)%4,l=((k-1)/4|0)+1,an=(arm-1.5)*.24,s=r*(.30-.045*l),yy=y-r*(.18+l*.31+.05*pulse),xx=x+an*r*(1.15-l*.05)+(still()?0:sin(T*1.6-l*.9+arm+j.ph)*r*.075*l);t.stiff=j.e?900:held?420/l:240/l;t.p=[xx,yy,j.z-10-arm];X.area(t,c.img,s);t.b=max(1,s*.05);t.q=mul(qz(wob(1.6,-l*.9+arm+j.ph)*.22),qy(wob(1.1,k+j.ph)*.7));t.wave=still()?0:.14;t.dim=1-.13*l;},
  click:function(x,y){if(onShell(this,x,y))this.snap=X.T;X.shock(x,y,.8);var j=this.near(x,y);if(j)j.vy+=X.H*.22;}
};});

/* 7. down a tunnel walled with photos */
made.push(function(){return out({hor:1.45,world:X.world(5,{wipe:3}),cls:"grab",spin:0,
  enter:function(){this.v=.5;this.k=0;own("tunnel");this.f=[];for(var i=0;i<26;i++)this.f.push(rnd(i,3));},
  tick:function(dt){this.v+=((still()?0:.42)-this.v)*(1-Math.exp(-dt*.9));this.world.z+=this.v*dt;var s=this;this.f=this.f.map(function(f){return f+s.v*dt*.34;});},
  place:function(c,t,i){if(i>=26)return;if(this.f[i]>1){this.f[i]-=1;t.jump=true;X.img(c,X.draw1("bar"));c.mx=1;}var f=this.f[i],a=i*GA+X.T*.12,z=-X.K*3.2*(1-f)+f*X.K*.78,r=X.m*(.20+.28*rnd(i,2));t.p=[cos(a)*r,sin(a)*r,z];X.area(t,c.img,X.m*.20);t.b=3;t.q=mul(qz(wob(.7,i)*.5),qy(wob(.9,i*2)*.6));t.al=ease(f*5)*(1-ease((f-.9)*10));t.stiff=2600;},
  drag:function(dx,dy){this.v=clamp(this.v-dy*.02,-3,6);},click:function(x,y,c){this.v=min(9,this.v+3.2);this.k++;X.sprinkle([x,y,0],8,0);}
},function(){return [X.W/2,X.H/2,X.m*.075];});});

/* 8. out the far end: your three are planets, and the shell is the sun */
/* Drag the dark and the whole of it turns under your hand; take hold of a planet and it is that one you send round. Scrolling flies you in and out, towards whatever
   you are pointing at, and slides you sideways; two fingers do the same on a phone. All of it keeps going a little after you let go, so you can do both at once */
made.push(function(){return {door:1,cls:"grab",flat:true,hor:1.45,world:X.world(3),spin:.10,
  enter:function(){own("space");this.k=0;var i;this.Q=mul(qx(.42),qz(.16));this.w=[0,0];this.pan=[0,0];this.pv=[0,0];this.D=X.K*(still()?1:1.5);this.zv=0;this.to=still()?0:X.K;this.at0=[0,0];this.tw=[0,0];this.A=[];this.V=[];this.g=-1;this.dt=0;for(i=0;i<5;i++){this.A.push(i*2.3);this.V.push(0);}this.th=0;this.world.e[2]=10;this.world.e[3]=0;},
  R:function(k){return X.m*(.24+k*.105)*(wide()?1.25:.86);},
  cam:function(v){var p=turn(this.Q,v);p[0]+=this.pan[0];p[1]+=this.pan[1];p[2]+=X.K-this.D;return p;},
  pl:function(k,a){var r=this.R(k);return this.cam([cos(a)*r,0,sin(a)*r]);},
  flatp:function(p){var k=X.K/max(X.K-p[2],20);return [p[0]*k,p[1]*k,k];},
  shell:function(){var k=X.K/this.D;return [X.W/2+this.pan[0]*k,X.H/2-this.pan[1]*k,X.m*.115*k];},
  far:function(){return X.K-this.D;},sky:function(){return [this.tw[0]*.16-this.pan[0]/X.H*.25,this.tw[1]*.16-this.pan[1]/X.H*.25,0];},
  SZ:[.17,.23,.14,.27,.19],
  find:function(x,y){var b=-1,bz=-1e9;for(var k=0;k<5;k++){var p=this.pl(k,this.A[k]),f=this.flatp(p),r=X.m*this.SZ[k]*.5*f[2];if(p[2]<X.K*.8&&p[2]>bz&&hyp(f[0]-x,f[1]-y)<max(r,24)){bz=p[2];b=k;}}return b;},
  tick:function(dt){var P=X.ptr,s=this,i;hoverShell(this);this.dt=dt;
    if(!P.down){this.g=-1;this.held=0;}else if(!this.held){this.held=1;this.g=this.find(P.x,P.y);}
    /* the planet in your hand goes to the place on its ring nearest the pointer */
    if(this.g>=0&&P.moved>4){var k=this.g,b=0,bd=1e9;for(i=-30;i<=30;i++){var f=this.flatp(this.pl(k,this.A[k]+i*.02)),d=hyp(f[0]-P.x,f[1]-P.y)+abs(i)*X.m*.0006;if(d<bd){bd=d;b=i*.02;}}var st=b*(1-Math.exp(-dt*22));this.A[k]+=st;this.V[k]=mix(this.V[k],clamp(st/dt,-9,9),.35);}
    if(!P.down||this.g>=0||P.moved<5){var e=Math.exp(-dt*(P.down&&this.g<0?9:1.15));this.w[0]*=e;this.w[1]*=e;var a=this.w[0]*dt,c=this.w[1]*dt;this.turn(a,c);}
    var bs=still()?0:.62;this.th+=still()?0:dt;for(i=0;i<5;i++){if(i===this.g&&P.moved>4)continue;this.V[i]*=Math.exp(-dt*.55);this.A[i]+=dt*(bs/(1+i*.45)*.72+this.V[i]);}
    /* in and out towards the pointer, and across */
    if(this.to){var g=(this.to-this.D)*(1-Math.exp(-dt*2.2));this.D+=g;if(abs(this.to-this.D)<2)this.to=0;}
    this.zv*=Math.exp(-dt*5);this.fly(Math.exp(clamp(this.zv*dt,-.2,.2)),this.at0[0],this.at0[1]);
    for(i=0;i<2;i++){this.pv[i]*=Math.exp(-dt*5);this.pan[i]+=this.pv[i]*dt;}this.lim();
    var q=this.shell();this.world.e[2]=10+(q[0]-X.W/2)/(X.H/2);this.world.e[3]=(X.H/2-q[1])/(X.H/2);this.world.z=clamp((this.D/X.K-1)*.16,-.13,.3);},
  turn:function(a,c){this.Q=mul(mul(qy(a),qx(-c)),this.Q);var l=hyp(this.Q[0],this.Q[1],hyp(this.Q[2],this.Q[3]));this.Q=this.Q.map(function(v){return v/l;});this.tw[0]-=a;this.tw[1]-=c;},
  fly:function(f,x,y){var d=clamp(this.D*f,X.K*.30,X.K*2.4),q=(d-this.D)/X.K;this.D=d;this.pan[0]+=x*q;this.pan[1]+=y*q;},
  lim:function(){for(var i=0;i<2;i++){var m=X.m*1.15;if(abs(this.pan[i])>m){this.pan[i]=clamp(this.pan[i],-m,m);this.pv[i]=0;}}},
  drag:function(dx,dy,dt){if(this.g>=0||!this.held&&this.find(X.ptr.x,X.ptr.y)>=0)return;var r=X.m*.52,a=dx/r,c=dy/r;this.turn(a,c);this.w[0]=mix(this.w[0],clamp(a/max(dt,.008),-7,7),.4);this.w[1]=mix(this.w[1],clamp(c/max(dt,.008),-7,7),.4);},
  wheel:function(dx,dy){this.to=0;this.at0=abs(X.ptr.x)<X.W?[X.ptr.x,X.ptr.y]:[0,0];this.zv=clamp(this.zv+dy*.0105,-4.5,4.5);this.pv[0]=clamp(this.pv[0]-dx*5*this.D/X.K,-X.m*4,X.m*4);},
  pinch:function(f,dx,dy,x,y){this.to=0;this.w=[0,0];this.fly(1/f,x,y);var k=this.D/X.K;this.pan[0]+=dx*k;this.pan[1]+=dy*k;this.lim();},
  key:function(k,d){var v={ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(!v)return false;if(d){this.at0=[0,0];this.to=0;this.zv=clamp(this.zv+v[1]*1.2,-4,4);}return true;},
  place:function(c,t,i){var pl=5,m=X.m,T=this.th,z,o;t.jump=X.age()>1.3;t.still=true;
    if(i<pl){t.p=this.pl(i,this.A[i]);t.w=t.h=m*this.SZ[i]*(i===this.g?1.05:1);t.round=1;t.q=qx(0);t.stiff=300;}
    else{var j=i-pl;if(j<48){var k=[1,3][j%2],a=(j>>1)/24*TAU+T*.7,r=m*this.SZ[k]*(.80+(j%4>1?.16:0)),q=mul(qx(k===1?.7:-.5),qz(.3)),ca=this.A[k],R1=this.R(k);o=turn(q,[cos(a)*r,0,sin(a)*r]);t.p=this.cam([cos(ca)*R1+o[0],o[1],sin(ca)*R1+o[2]]);t.w=t.h=m*.036;t.b=1;t.q=mul(mul(this.Q,q),mul(qy(-a+PI/2),qx(-.6)));t.stiff=500;}
      else{j-=48;var n=X.N-pl-48,a2=j/n*TAU*3+T*.05,r2=m*(.80+.28*rnd(i,3))*(wide()?1.2:.9);t.p=this.cam([cos(a2)*r2,(rnd(i,4)-.5)*70,sin(a2)*r2]);X.area(t,c.img,m*.055);t.b=1.5;t.q=mul(this.Q,mul(qy(T*.6+i),qx(T*.4+i*2)));t.stiff=300;}}
    /* things about to pass the camera thin out rather than fill the window */
    z=(X.K-t.p[2])/X.K;t.al=clamp((z-.13)/.12,0,1);},
  click:function(x,y,c){if(onShell(this,x,y)){X.sprinkle([x,y,60],24,0);return X.next();}var k=this.find(x,y);if(k>=0)this.V[k]=clamp(this.V[k]+3.4,-9,9);else{this.w[0]=clamp(this.w[0]+(x<0?-1:1)*1.1,-7,7);}}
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
  enter:function(){own("moths");this.n=min(X.N,110);this.fly=0;this.k=0;this.f=0;this.aw=[];this.gone=0;},
  tick:function(dt){if(this.gone>=this.n)won(this,1.5);done(this);},
  off:function(x,y,r){var s=this,left=this.n-this.gone;X.cards.slice(0,this.n).forEach(function(c,i){if(s.aw[i])return;var k=X.K/(X.K-c.p[2]),d=hyp(c.p[0]*k-x,c.p[1]*k-y);if(d<X.m*(left<9?r*1.6:r)){s.aw[i]=X.T+d/X.m*.6;s.gone++;}});},
  place:function(c,t,i){if(i>=this.n)return;var T=X.T,m=X.m,aw=this.aw[i],ag=aw?max(0,T-aw):0,f=ease(ag/.5),r=Math.sqrt((i+.5)/this.n),a=i*GA*(1+(this.sd||0)*.012)+T*.10*(still()?0:1),br=1+wob(.8)*.04,p=[cos(a)*r*m*.43*br,sin(a)*r*m*.43*br,(1-r)*m*.18],ph=c.ph,w=[sin(T*.6+ph)*X.W*.42+sin(T*1.7+ph*3)*60,cos(T*.5+ph*2)*X.H*.40+sin(T*2.3+ph)*40,sin(T*.8+ph*1.3)*220];
    if(aw){var an=rnd(i,8)*TAU,go=ag*ag*m*.34+ag*m*.10;w=[p[0]+cos(an)*go+sin(T*4+ph)*22,p[1]+sin(an)*go*.6+go*.7+sin(T*5+ph)*18,ag*140];if(ag>2.4)t.al=0;}t.p=[mix(p[0],w[0],f),mix(p[1],w[1],f),mix(p[2],w[2],f)];var s=m*(.065+.085*r)*(1+f*.25);t.w=s*1.12;t.h=s;t.round=3;t.fold=still()?.2:mix(.30+.24*sin(T*1.6+ph+r*4),1.15*sin(T*(9+rnd(i,2)*4)+ph)+.15,f);t.q=mul(mix(0,1,f)>.5?qz(sin(T*.9+ph)*.8):qz(a-PI/2),qx(mix(-.35*r,-.75,f)));t.stiff=110;},
  click:function(x,y){X.shock(x,y,.5);this.off(x,y,.15);}
};});

/* 13. dominoes. They only fall one way, so where you push matters. Put them all down */
made.push(function(){return {deep:1,hor:1.3,spin:0,world:X.world(9),
  enter:function(){own("domino");this.n=wide()?64:48;this.dn=[];this.k=0;this.sp=.2;},
  q:function(u){var a=u*TAU*(wide()?1.9:1.75)+.5,r=.10+.40*u;return [cos(a)*r,sin(a)*r];},
  tick:function(){for(var i=0;i<this.n;i++)if(!this.dn[i]||X.T<this.dn[i]+.5)break;if(i===this.n)won(this,.7);done(this);},
  place:function(c,t,i){if(i>=this.n)return;var n=this.n,u=Math.sqrt((i+2)/(n+2)),p=this.q(u),p2=this.q(Math.sqrt((i+2.6)/(n+2))),S=min(X.W*(wide()?.92:1.05),X.H*1.35),tl=.86,yaw=Math.atan2(p2[0]-p[0],p2[1]-p[1]),h=S*.115,f=0;
    if(this.dn[i]){f=clamp((X.T-this.dn[i])*3.6,0,1);f=f*f*1.32;}else if(c===X.over)f=.10;
    var base=qx(PI/2-tl),q=mul(base,mul(qy(yaw+PI),qx(-f))),hc=turn(q,[0,h/2,0]),o=turn(base,[p[0]*S,0,-p[1]*S]);t.p=[o[0]+hc[0],o[1]+hc[1]+X.H*.02,o[2]+hc[2]];t.q=q;t.h=h;t.w=h*.80;t.b=2.5;t.stiff=1400;t.dim=1;t.slab=h*.15;},
  click:function(x,y,c){if(!c||c.i>=this.n||this.dn[c.i])return;for(var i=c.i,j=0;i<this.n&&!this.dn[i];i++)this.dn[i]=X.T+(j++)*.034;X.sprinkle([x,y,60],10);}
};});

/* 14. a photo made of photos; every one of them is made of photos */
function mosaic(n){return function(){return out({world:X.world(6,{z:0}),full:true,hor:1.2,spin:0,k:0,enter:function(){var w=this.world;w.a=X.mine[0]===undefined?X.draw1("river"):X.mine[0];w.b=X.draw1("river");w.e=[R(0,90),11,11,0];X.img(X.cards[0],w.a);this.in=X.T+1;},
  tick:function(dt){var w=this.world;w.z=still()?1:ease((X.T-this.in)/1.4);if(this.t1!==undefined){var f=(X.T-this.t1)/2.6;w.q=ease(f);if(f>=1){w.a=w.b;w.b=X.draw1("river");w.q=0;w.e[0]=R(0,90);this.t1=undefined;this.in=X.T+.25;w.z=0;}}},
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

/* 17. three reels. Each touch stops the next one, and it stays where it lands. The first can be any photo there is. The second and third each
   match it three times in four, and otherwise land on any of the others, all equally likely. The photo goes on a face that is still round the back, so nothing changes in view;
   when all three agree you have won. If not, touch again and they spin */
made.push(function(){return {mirrors:1,cls:"grab",hor:.13,spin:0,world:X.world(17,{wipe:3,z:-.52}),extra:function(){if(!wide())return;var h=X.H*.62,f=-X.H*.5;[-.46,-.37,.38,.47].forEach(function(x,i){dancer(x*X.W,f,h*(.9+.1*rnd(i,1)),i+3,{z:40,soft:.05,lit:.8,bpm:2.6});});},
  enter:function(){var p=X.shuffle(X.pool("all").slice()).slice(0,12),k,j;this.g=TAU/12;for(k=0;k<3;k++){var o=X.shuffle(p.slice());for(j=0;j<12;j++)X.img(X.cards[k*12+j],o[j]);}this.r=[0,1,2];this.go();},
  go:function(){this.v=[7.5,8.6,9.7];this.to=[];this.st=0;this.lost=0;},
  pic:function(k,j){return X.cards[k*12+j].img;},
  stop:function(k){var g=this.g,r=this.r[k],j=((-Math.round((r+2.6)/g))%12+12)%12,all=X.pool("all"),want=k?this.pic(0,this.f0):-1;
    X.img(X.cards[k*12+j],k&&Math.random()<.75?want:one(all.filter(function(a){return a!==want;})));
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
  return out({cls:"grab",world:w,hor:hor,spin:sp,kind:nm,extra:there,enter:function(){X.deal(kind,X.N,kin===kind?undefined:kin);n=min(X.N,wide()?R(70,136)|0:R(50,96)|0);this.k=0;this.t1=-9;this.m=0;this.mt=0;},
    tick:function(dt){this.m+=(this.mt-this.m)*(1-Math.exp(-dt*3));},
    place:function(c,t,i){if(i>=n)return;var T=still()?3:X.T,F=this.mt?B:A,L=this.mt?lk2:lk,g=F.f(i,n,T),m=X.m,p=[g.p[0]*m,g.p[1]*m,g.p[2]*m],q=g.q,narrow=wide()?1:min(1,X.W/X.m*1.12);if(!F.free){p=turn(X.spinQ,p);q=mul(X.spinQ,q);p[0]*=narrow;}
      X.area(t,c.img,F.s*m*sz*(g.k||1)*(X.mine.indexOf(c.img)>=0&&i<3?1.5:1));t.b=max(1.2,t.w*.03);t.q=q;t.p=p;t.stiff=260;t.two=i%7>0;L(t,c);if(g.fade!==undefined)t.al=g.fade;if(g.wrap){var o=c.wr;c.wr=[p[1],p[2]];if(o&&(abs(o[0]-p[1])>m*.7||abs(o[1]-p[2])>m*1.2))t.jump=X.age()>1.2;t.stiff=900;}
      var a=X.T-this.t1;if(this.act==="drop"&&a<2.4){var d=a<1.1?pow(max(0,a-rnd(i,8)*.35),2)*X.H*2.2:(1-ease((a-1.1)/1.1))*X.H*1.2;t.p[1]-=d;}else if(this.act==="hole"&&a<2.6){var h=a<1.3?ease(a/1.3):1-ease((a-1.3)/1.1),an=h*5,x=t.p[0]-this.x,y=t.p[1]-this.y,s=1-h*.985;t.p=[this.x+(x*cos(an)-y*sin(an))*s,this.y+(x*sin(an)+y*cos(an))*s,t.p[2]*s];t.w*=1-h*.8;t.h*=1-h*.8;}
      else if(this.act==="kick"&&a<2.4){var u=ease(a/2.2)*TAU*2;t.p=turn(qy(u),t.p);t.q=mul(qy(u),t.q);}},
    click:function(x,y,c){this.k++;var a=this.act=acts[this.k%acts.length];this.t1=X.T;this.x=x;this.y=y;X.shock(x,y,a==="hole"?.2:1.2);X.sprinkle([x,y,60],16,w?0:1);if(a==="morph")this.mt=this.mt?0:1;}});}
/* full-window ones that never settle into the same picture twice */
function droste(){return out({world:X.world(15,{e:[R(0,90),Math.random(),0,0]}),hor:1.2,spin:0,cls:"grab",k:0,enter:function(){this.v=.24;},tick:function(dt){this.v+=((still()?0:.24)-this.v)*(1-Math.exp(-dt*.8));this.world.z+=this.v*dt;if(this.world.z<0)this.world.z+=64;},place:function(){},drag:function(dx,dy){this.v=clamp(this.v-dy*.012,-2.5,2.5);},click:function(x,y){this.v=1.9;X.sprinkle([x,y,20],12,0);}});}
function desert(){return out({world:X.world(7,{e:[R(0,90),0,0,0]}),hor:1.2,spin:0,cls:"grab",k:0,enter:function(){own("desert");this.v=.9;},tick:function(dt){this.v+=((still()?0:.8)-this.v)*(1-Math.exp(-dt*.8));this.world.z+=this.v*dt;},
  place:function(c,t,i){if(i>13)return;var z=((rnd(i,3)*3+X.T*.16)%3),a=i*2.4;t.p=[cos(a)*X.W*.33,sin(a*1.7)*X.H*.10,-X.K*(3-z)*.9+X.K*.3];if(c.dz!==undefined&&t.p[2]<c.dz-200)t.jump=true;c.dz=t.p[2];X.area(t,c.img,X.m*.26);t.round=1;t.w=t.h;t.al=ease(z*2);t.stiff=800;},drag:function(dx,dy){this.v=clamp(this.v-dy*.03,-5,7);},click:function(x,y,c){this.v=6;}});}
/* a line of them that follows you anywhere */
/* ================= places taken from Lily's boards ================= */
/* up through the roof: paper lanterns, each lit by a photo. They were under these on the night of 50 and 86 */
function lanterns(){return {cls:"grab",leave:function(){if(!this.end)this.all(X.cards[0]);},hor:1.3,world:X.world(18,{wipe:4,z:.30}),spin:0,k:0,
  enter:function(){own("lanterns");X.cards.forEach(function(c){c.gone=0;c.lh=0;});this.n=wide()?23:14;this.gust=0;this.q=0;this.pop=[];this.end=0;this.sw=0;},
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
  enter:function(){this.n=wide()?5:4;own("oysters",this.n);this.o=[];for(var i=0;i<this.n;i++)this.o.push(0);this.s=[];this.no=[];this.bub=[];this.end=0;},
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
  enter:function(){this.n=wide()?6:5;this.f=wide()?8:5;own("parasols",this.n+this.f);this.pan=0;this.pv=0;this.st=[];for(var i=0;i<this.n;i++)this.st.push({a:0,v:.1,off:0});this.z0=this.world.z;},
  sp:function(i){var n=this.n,w=wide()?max(X.H*.36,X.W/5):X.W*.30,pz=wide()?X.H*.37:X.W*.44,L=max(n*w,X.W+pz*2.3),x=(((i+.5)*L/n+this.pan)%L+L)%L-L/2,r=wide()?[-.30,-.12,-.37][i%3]:[-.10,-.36,-.23][i%3];return [x,X.H*r,wide()?X.H*.37:X.W*.44];},
  tick:function(dt){if(!X.ptr.down){this.pan+=(this.pv-(still()?0:16))*dt;this.pv*=Math.exp(-dt*2.5);}this.world.z=this.z0-this.pan/(X.H/2);if(done(this))return;var s=this;this.st.forEach(function(o,i){var p=s.sp(i),near=hyp(X.ptr.x-p[0],X.ptr.y-p[1])<p[2]*.45;o.v+=((near?2.4:.10)-o.v)*(1-Math.exp(-dt*3));o.a+=o.v*dt;if(o.up)o.off=max(0,X.T-o.up);});},
  place:function(c,t,i){if(i<this.n){var p=this.sp(i);if(c.ax!==undefined&&abs(p[0]-c.ax)>X.W*.7)t.jump=true;c.ax=p[0];X.area(t,c.img,p[2]*.52);t.p=[p[0]+p[2]*.13,p[1]-p[2]*.12,4];t.q=qz((rnd(i,2)-.5)*.7);t.b=t.w*.035;t.stiff=900;t.wave=.03;t.ph=1;return;}
    var j=i-this.n;if(j>=this.f)return;var L=X.W*1.4,x=((rnd(i,3)*L+this.pan+X.T*(still()?0:6)+L*20)%L)-L/2,y=X.H*(wide()?.26+.18*rnd(i,4):.22+.22*rnd(i,4))+wob(.8,i)*7;if(c.ax!==undefined&&abs(x-c.ax)>X.W*.7)t.jump=true;c.ax=x;t.p=[x,y,2];t.round=9;t.hue=j%3;t.w=t.h=X.m*(.115+.03*rnd(i,5));t.q=qz(wob(.3,i)*.7);t.stiff=700;},
  extra:function(){var al=ease((X.age()-.3)/.6);for(var i=0;i<this.n;i++){var p=this.sp(i),o=this.st[i],f=o.up?min(1,o.off/1.2):0,s=p[2]*.88*(1+f*1.3),y=p[1]+pow(f,2)*X.H*.9,x=p[0]+pow(f,2)*X.W*.35;if(f>=1)continue;
      X.put([p[0]+s*.13+f*200,p[1]-s*.15,3],qx(0),s*1.12,s*1.12,0,{round:29,al:al*(1-f)});X.put([x,y,40+f*300],mul(mul(qz(f*.8),qx(-.16+f*2.6)),mul(qy(.10),qz(o.a+i))),s,s,0,{round:24,hue:[0,1,0,3,2][i%5],prev:rnd(i,7),b:o.a+i,al:al});}
    for(i=0;i<4;i++){var LL=X.W*1.5,sx=(((rnd(i,21)*LL+this.pan)%LL)+LL)%LL-LL/2,sr=X.m*(.030+.02*rnd(i,22));X.put([sx+sr*.2,-X.H*(.10+.34*rnd(i,23))-sr*.3,1],qx(0),sr*2.4,sr*2.4,0,{round:29,al:al*.8});X.put([sx,-X.H*(.10+.34*rnd(i,23)),3],qz(i*2),sr*2,sr*2,0,{round:33,al:al});}
    for(i=0;i<3;i++){var L=X.W*1.5,w=X.T*(1.1+i*.2),x=((rnd(i,8)*L+this.pan+sin(X.T*.21+i)*300+L*9)%L)-L/2;crab({x:x,y:X.H*(wide()?-.02:.04)-i*X.H*.022,s:X.m*.05,z:12,walk:still()?0:w*4,seed:i,tint:i%2,who:this,of:3});}},
  drag:function(dx,dy,dt){this.pan+=dx;this.pv=dx/max(dt,.008);},
  click:function(x,y,c){if(this.end)return;var s=this,b=0,bd=1e9;for(var i=0;i<this.n;i++){var p=this.sp(i),d=hyp(p[0]-x,p[1]-y);if(!this.st[i].up&&d<bd){bd=d;b=i;}}p=this.sp(b);if(bd>p[2]*.55)return;this.st[b].up=X.T;X.sprinkle([p[0],p[1],60],12);
    if(this.st.every(function(o){return o.up;}))won(this,1.8);}
};}

/* the party on the sand, and the crabs. They come when you hold your hand out, and when you tap one it throws its picture and runs for it. Send them all home */
function party(q){return {leave:function(){var s=this;this.c.forEach(function(k,i){s.toss(i,.08*i);k.run=1;k.to=(k.x>0?1:-1)*X.W*.9;k.next=1e9;});this.end=X.T+1.35;},mirrors:1,cls:"grab",drag:function(){},scroll:function(d){this.c.forEach(function(k){k.to=clamp(k.x+d*2.2,-X.W*.46,X.W*.46);k.next=X.T+1.2;});},hor:.55,world:X.world(20,{wipe:2,q:q===undefined?0:q}),spin:0,k:0,shell:function(){return [X.W/2,X.H*.15,X.m*.085];},
  enter:function(){this.n=wide()?5:3;own("party",this.n);this.c=[];this.s=min(X.H*.20,X.W*.27);for(var i=0;i<this.n;i++)this.c.push({x:((i+.5)/this.n-.5)*X.W*1.05,to:0,w:0,next:0,tint:i%2,seed:i*3+1});this.next=1e9;},
  row:function(i){return -X.H*(.395-(i%2)*.075);},
  tick:function(dt){var s=this;this.world.q=min(1,this.world.q+dt*.05);this.c.forEach(function(c,i){if(c.run){}else if(X.ptr.down){c.to=X.ptr.x+(i-(s.n-1)/2)*s.s*.9;c.next=X.T+.8;c.fast=1;}else c.fast=0;if(!c.run&&X.T>c.next&&!s.end){c.to=((i+.5)/s.n-.5)*X.W*.98+R(-.10,.10)*X.W;c.next=X.T+R(1.6,4);}var d=c.to-c.x,v=clamp(d*2.2,-230,230)*(c.run||c.fast?2.4:1);if(still())v=d*5;c.x+=v*dt;c.w+=abs(v)*dt/s.s*3.2;c.v=v;if(c.up){var u=(X.T-c.up)/1.15;if(u>1){c.up=0;c.sw=0;}}});if(this.c.every(function(c){return c.run&&X.T-c.run>1.5;}))won(this,.3);done(this);},
  place:function(c,t,i){if(i>=this.n)return;var k=this.c[i],s=this.s;X.area(t,c.img,s*.86);var y=this.row(i)+s*(worn(this,i,this.n)<0?.62:.74)+t.h/2+abs(sin(k.w*2))*s*.03+(still()?0:sin(X.T*4+i)*s*.02);t.p=[k.x,y,20-(i%2)*90+15];t.q=qz(clamp(-k.v/1600,-.2,.2)+wob(2,i)*.03);t.b=t.w*.035;t.stiff=900;if(k.up){var u=clamp((X.T-k.up)/1.15,0,1),h=4*u*(1-u);t.p[1]+=h*X.H*(.50+.10*(i%3));t.p[2]+=h*120;t.q=mul(qx(ease(u)*TAU*2),qz(sin(u*PI)*.5*(i%2?1:-1)));t.stiff=2500;}},
  extra:function(){var H=X.H,W=X.W,al=1,dq=this.world.q;crowd(wide()?15:8,-H*.235,H*.20,{k:3,z:-300,dim:.8,lit:.95-.2*dq,hue:dq>.5?2:0,hole:0});crowd(wide()?9:5,-H*.275,H*.25,{k:5,z:-200,dim:.9,lit:.9});
    palm(-W*.5+H*(wide()?.10:.0),-H*.40,H*.98,false);palm(W*.5-H*(wide()?.06:-.04),-H*.42,H*1.08,true);if(wide())palm(-W*.5+H*.40,-H*.31,H*.62,true,.9);
    for(var i=0;i<this.n;i++){var k=this.c[i],s=this.s,c=X.cards[i],y=this.row(i),held=!k.up;crab({x:k.x,y:y+s*.12,s:s,z:20-(i%2)*90,walk:k.w,seed:i,tint:k.tint,who:this,of:this.n,grip:held&&c.w>10&&X.age()>1.1?[[c.p[0]-c.w*.40,c.p[1]-c.h*.54-s*.06],[c.p[0]+c.w*.40,c.p[1]-c.h*.54-s*.06]]:null});}},
  toss:function(i,w){var k=this.c[i];if(k.up)return;k.up=X.T+(w||0);k.sw=0;},
  click:function(x,y){var s=this,b=-1,bd=1e9;if(this.end)return;if(onShell(this,x,y)){X.sprinkle([x,y,60],24,0);this.door=1;return X.next();}this.c.forEach(function(k,i){if(k.run)return;var d=hyp(k.x-x,(s.row(i)+s.s*.5-y)*.8);if(d<bd){bd=d;b=i;}});if(b<0||bd>this.s*1.1)return;var k=this.c[b];this.toss(b);k.run=X.T;k.to=(k.x>0?1:-1)*X.W*.95;X.sprinkle(X.cards[b].p,14);}
};}

/* the hotel pool, and people who have settled in for the afternoon. There is a beach ball. Throw it at them (or tap where it should go), or take hold of a ring
   and run it into somebody: hit hard enough, they go in, and there is a picture in the ring they left. They see it coming, for all the good it does them */
function floats(){return {leave:function(){if(!this.dr)this.dr=X.T;},hor:1.3,world:X.world(26,{wipe:2}),spin:0,k:0,cls:"grab",
  enter:function(){var w=wide(),W=X.W,H=X.H,m=X.m,i,j,s=this;this.n=w?6:5;own("floats",this.n);this.b=[];this.dp=[];this.fo=[];
    var P=w?[[-.35,.22],[-.03,.27],[.33,.22],[-.33,-.22],[.10,-.17],[.36,-.22]]:[[-.24,.35],[.25,.31],[-.25,.10],[.26,.02],[-.02,.21]],who=X.shuffle([0,1,2,3,4,5]);
    for(i=0;i<this.n;i++)this.b.push({x:P[i][0]*W+R(-1,1)*W*.03,y:P[i][1]*H+R(-1,1)*H*.03,vx:0,vy:0,r:m*(w?.108:.135)*R(.95,1.12),a:R(-.5,.5),va:0,w:who[i%6],hue:i%3,sc:0,st:0,ph:R(0,9)});
    this.ball={x:w?-W*.10:0,y:w?-H*.24:-H*.20,vx:0,vy:0,r:m*(w?.066:.085),q:X.ax(.5,.6,.62,1),ball:1};this.g=null;this.k=0;},
  /* off they go, in the direction they were hit */
  dunk:function(b,dx,dy,v){if(b.st||this.dr)return;var l=hyp(dx,dy)||1,d=b.r*clamp(2.0+v/X.m*.5,2.1,3.0);dx/=l;dy/=l;b.st=1;b.t=X.T;b.fx=b.x;b.fy=b.y;b.tx=b.x+dx*d;b.ty=b.y+dy*d;var W=X.W/2-b.r*.9,H=X.H/2-b.r*.9;if(abs(b.tx)>W){b.tx=clamp(b.tx,-W,W);b.ty+=(b.ty>0?-1:1)*b.r*.8;}b.ty=clamp(b.ty,-H,H);b.pa=b.a;b.tw=(dx>0?-1:1)*R(5.2,7.4);b.va+=R(-1,1)*3;
    this.splash(b.x,b.y,b.r*.5,8);},
  splash:function(x,y,r,n){X.ring(x,y);if(still())return;for(var i=0;i<n;i++){var a=R(0,TAU),v=r*R(1.2,4.6);this.dp.push({x:x+cos(a)*r*.3,y:y+sin(a)*r*.3,z:4,vx:cos(a)*v,vy:sin(a)*v,vz:r*R(4,11),s:r*R(.07,.24)});}for(i=0;i<3;i++)this.fo.push({x:x,y:y,t:X.T+i*.13,r:r*(1.1+i*.35)});if(this.dp.length>150)this.dp.splice(0,this.dp.length-150);},
  scare:function(b,t){b.sc=max(b.sc,X.T+t);},
  tick:function(dt){var P=X.ptr,B=this.b,s=this,o=this.ball,m=X.m,W=X.W/2,H=X.H/2,i,j,b;
    if(this.dr){if(X.T-this.dr>1.5&&!this.door){this.door=1;X.next();}return;}
    if(!P.down){if(this.g&&this.g.ball&&!this.g.far)this.g.far=0;this.g=null;this.dn=0;}
    else if(!this.dn){this.dn=1;if(hyp(o.x-P.x,o.y-P.y)<max(o.r*1.7,34))this.g=o;else B.forEach(function(b){if(hyp(b.x-P.x,b.y-P.y)<b.r*1.05)s.g=b;});}
    var all=[o].concat(B),N=4,h=min(dt,.05)/N;
    if(this.g&&P.moved>4){var g=this.g,cap=m*(g.ball?3.6:2.0),ux=(P.x-g.x)*16,uy=(P.y-g.y)*16,ul=hyp(ux,uy),uk=ul>cap?cap/ul:1,e=1-Math.exp(-dt*24);g.vx+=(ux*uk-g.vx)*e;g.vy+=(uy*uk-g.vy)*e;if(!g.ball&&!g.st&&hyp(g.vx,g.vy)>m*.5)this.scare(g,.2);}
    B.forEach(function(b,i){var dx=b.x-o.x,dy=b.y-o.y,d=hyp(dx,dy)||1,app=((o.vx-b.vx)*dx+(o.vy-b.vy)*dy)/d;
      b.vx+=sin(X.T*.4+b.ph)*m*.022*dt;b.vy+=cos(X.T*.37+b.ph*2)*m*.022*dt;
      if(b.st)return;if(app>m*.35&&d<m*.62)s.scare(b,.3);
      /* paddling away from a ball somebody is holding */
      if(s.g===o&&d<m*.42){b.vx+=dx/d*m*.34*dt;b.vy+=dy/d*m*.34*dt;if(d<m*.30)s.scare(b,.15);}});
    for(var it=0;it<N;it++){all.forEach(function(b){b.x+=b.vx*h;b.y+=b.vy*h;var x=W-b.r*(b.ball?1:.96),y=H-b.r*(b.ball?1:.96),v=0,nx=0,ny=0;if(abs(b.x)>x){nx=b.x>0?-1:1;v=abs(b.vx);b.x=clamp(b.x,-x,x);b.vx=nx*v*(b.ball?.82:.55);}if(abs(b.y)>y){ny=b.y>0?-1:1;v=max(v,abs(b.vy));b.y=clamp(b.y,-y,y);b.vy=ny*abs(b.vy)*(b.ball?.82:.55);}if(v>m*.95&&!b.ball)s.dunk(b,nx,ny,v);});
      for(i=0;i<all.length;i++)for(j=i+1;j<all.length;j++){b=all[i];var c=all[j],ex=c.x-b.x,ey=c.y-b.y,l=hyp(ex,ey)||1,ov=b.r+c.r-l;if(ov<=0)continue;ex/=l;ey/=l;var mb=b.ball?.42:1,wb=b===s.g?.1:c===s.g?.9:1/(1+mb);b.x-=ex*ov*wb;b.y-=ey*ov*wb;c.x+=ex*ov*(1-wb);c.y+=ey*ov*(1-wb);
        var rv=(c.vx-b.vx)*ex+(c.vy-b.vy)*ey;if(rv>=0)continue;var J=-1.72*rv/(1/mb+1),hit=-rv,tx=-(c.vx-b.vx)*ey+(c.vy-b.vy)*ex;b.vx-=ex*J/mb;b.vy-=ey*J/mb;c.vx+=ex*J;c.vy+=ey*J;if(!b.ball)b.va+=tx/b.r*.12;c.va-=tx/c.r*.12;
        if(hit>m*.16){X.ring(b.x+ex*b.r,b.y+ey*b.r);}
        if(b.ball){if(hit>m*.62)s.dunk(c,ex,ey,hit);else if(hit>m*.12)s.scare(c,.6);}
        else if(hit>m*.72){var fb=hyp(b.vx+ex*J,b.vy+ey*J),fc=hyp(c.vx-ex*J,c.vy-ey*J);if(fb>fc||hit>m*1.5)s.dunk(c,ex,ey,hit);if(fc>=fb||hit>m*1.5)s.dunk(b,-ex,-ey,hit);}
        else if(hit>m*.15){s.scare(b,.5);s.scare(c,.5);}}}
    var fr=Math.exp(-dt*.42),fw=Math.exp(-dt*.95);all.forEach(function(b){var f=b.ball?fr:fw;b.vx*=f;b.vy*=f;if(b.ball){var v=hyp(b.vx,b.vy);if(v>1){b.q=mul(X.ax(-b.vy/v,b.vx/v,0,v*dt/b.r),b.q);var ql=hyp(b.q[0],b.q[1],hyp(b.q[2],b.q[3]));b.q=b.q.map(function(k){return k/ql;});}}else{b.va*=Math.exp(-dt*.8);b.va=clamp(b.va,-5,5);b.a+=(b.va+.05*sin(b.ph))*dt;}});
    /* the ones in the water */
    B.forEach(function(b){var a=X.T-(b.t||0);if(b.st===1&&a>.78){b.st=2;b.t=X.T;s.splash(b.tx,b.ty,b.r*1.15,26);b.x-=0;}
      else if(b.st===2&&a>.75){b.st=3;b.t=X.T;s.splash(b.tx,b.ty,b.r*.4,7);b.px=b.tx;b.py=b.ty;var e=[[W+b.r*2-b.px,1,0],[W+b.r*2+b.px,-1,0],[H+b.r*2-b.py,0,1],[H+b.r*2+b.py,0,-1]].sort(function(p,q){return p[0]-q[0];})[0];b.ex=e[1];b.ey=e[2];}
      else if(b.st===3&&a>.8){var k=(a*1.5+b.ph)%1,v=m*.30*(.55+.9*sin(k*PI));b.px+=b.ex*v*dt;b.py+=b.ey*v*dt;if(k<(b.lk||0)&&!still())s.dp.push({x:b.px-b.ex*b.r*.7+R(-9,9),y:b.py-b.ey*b.r*.7+R(-9,9),z:4,vx:-b.ex*m*.10+R(-40,40),vy:-b.ey*m*.10+R(-40,40),vz:b.r*5,s:b.r*.16});b.lk=k;if(abs(b.px)>W+b.r*1.8||abs(b.py)>H+b.r*1.8)b.st=4;}});
    this.dp=this.dp.filter(function(d){d.vz-=m*3.2*dt;d.z+=d.vz*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;return d.z>0;});this.fo=this.fo.filter(function(f){return X.T-f.t<1.1;});
    if(!this.fin&&B.every(function(b){return b.st>1;})){this.fin=X.T;X.flash();}if(this.fin&&X.T-this.fin>2.1)this.leave();},
  /* and at the end everything goes round and down the drain */
  sk:function(x,y){if(!this.dr)return [x,y,1,0];var e=clamp((X.T-this.dr)/1.4,0,1),an=e*e*8,f=pow(1-e,1.3);return [(x*cos(an)-y*sin(an))*f,(x*sin(an)+y*cos(an))*f,max(.02,1-e*e),an*1.5];},
  place:function(c,t,i){var b=this.b[i];if(!b)return;var f=this.sk(b.x,b.y),a=b.st?X.T-(b.st===1?b.t:b.st===2?b.t-.78:-9):0,fl=b.st===1||b.st===2?a:9,u=clamp(fl/.95,0,1),up=sin(u*PI);t.p=[f[0],f[1],6+up*b.r*.8];t.round=9;t.hue=b.hue;t.w=t.h=b.r*2*f[2];t.q=mul(qz(sin(b.a)*.5+f[3]),qx(still()?0:ease(u)*TAU*(u<1?1:0)));t.jump=true;t.still=true;t.lit=b.st&&u>.5||!X.bathers?0:1;},
  extra:function(){var s=this,al=ease((X.age()-.4)/.6),T=X.T,i;
    this.b.forEach(function(b){var f=s.sk(b.x,b.y),r=b.r*f[2],S=r*3.24;if(!s.dr)X.put([b.x+b.r*.22,b.y-b.r*.30,1],qx(0),b.r*2.3,b.r*2.3,0,{round:29,al:al*.8});if(!X.bathers)return;
      function who(x,y,z,q,k,pose,o){X.put([x,y,z],q,k,k,0,{round:43,hue:b.w*3+pose,al:o===undefined?al:al*o});}
      if(!b.st){var sc=b.sc>T,j=sc&&!still()?sin(T*38+b.ph)*.05:0,br=1+wob(1.7,b.ph)*.008;X.put([f[0]+r*.05,f[1]-r*.08,7],qx(0),r*2.0,r*2.4,0,{round:29,al:al*.75});who(f[0],f[1]+(sc?r*.04:0),sc?12:10,qz(sin(b.a)*.5+f[3]+j+wob(.9,b.ph)*.02),S*br*(sc?1.05:1),sc?1:0);}
      else if(b.st===1){var u=clamp((T-b.t)/.78,0,1),h=sin(u*PI),x=mix(b.fx,b.tx,u),y=mix(b.fy,b.ty,u);f=s.sk(x,y);X.put([f[0]+b.r*h*.7,f[1]-b.r*h*.9,8],qx(0),b.r*(2.6-h*.6),b.r*(2.6-h*.6),0,{round:29,al:al*(.75-.35*h)});who(f[0],f[1]+b.r*h*.55,40+h*b.r,mul(qz(sin(b.pa)*.5+b.tw*u*(still()?0:1)),qx(still()?0:sin(u*PI)*.5)),b.r*3.24*(1+.42*h)*(u>.9?1-(u-.9)*4:1)*f[2],1);}
      else if(b.st===3){var a=T-b.t,p=ease(a/.25),dir=Math.atan2(-b.ex,b.ey),k=ease((a-.7)/.4);f=s.sk(b.px,b.py);who(f[0],f[1],5.5,qz(mix(wob(2.2,b.ph)*.12,dir+wob(9,b.ph)*.16,k)+f[3]),b.r*3.24*(.55+.45*p)*(1+wob(3,b.ph)*.025)*f[2],2);if(!still())X.put([f[0],f[1],5],qx(0),b.r*(1.3+.3*((T*1.1+b.ph)%1)),b.r*(1.3+.3*((T*1.1+b.ph)%1)),0,{round:7,al:al*.5*(1-(T*1.1+b.ph)%1)});}});
    this.dp.forEach(function(d){X.put([d.x,d.y+d.z*.35,50+d.z*.2],qx(0),d.s*(1+d.z/X.m),d.s*(1+d.z/X.m),0,{round:7,al:1});X.put([d.x,d.y+d.z*.35,50.1+d.z*.2],qx(0),d.s*1.3,d.s*1.3,0,{round:30,hue:2,dim:.55});});
    this.fo.forEach(function(q){var a=(T-q.t)/1.1;if(a<0)return;var k=q.r*2*(.5+1.7*Math.sqrt(a));X.put([q.x,q.y,5.2],qx(0),k,k,0,{round:7,al:(1-a)*.95});if(a<.3)glow(q.x,q.y,q.r*3.4,2,.42*(1-a/.3),5.1);});
    var o=this.ball,f=this.sk(o.x,o.y),R1=o.r*2*f[2]*(s.g===o?1.07:1);X.put([f[0]+o.r*.35,f[1]-o.r*.45,14],qx(0),R1*1.25,R1*1.25,0,{round:29,al:al*.95});X.put([f[0],f[1],s.g===o?34:30],qx(0),R1,R1,0,{round:44,lit:o.q[0],hue:o.q[1],ph:o.q[2],tint:o.q[3],al:al});
    for(i=0;i<5;i++)orchid((rnd(i,1)-.5)*X.W*.96+wob(.3,i)*26,(rnd(i,2)-.5)*X.H*.96+wob(.24,i*2)*22,X.m*(.08+.04*rnd(i,4)),rnd(i,3)*6+wob(.2,i)*.5,2,1.1);},
  /* a tap sends the ball there, and if somebody is about there, at them */
  click:function(x,y){if(this.dr||this.fin)return;var o=this.ball,m=X.m,t=null,bd=1e9;this.b.forEach(function(b){if(b.st)return;var d=hyp(b.x-x,b.y-y)/b.r;if(d<1.7&&d<bd){bd=d;t=b;}});if(t){var d0=hyp(t.x-o.x,t.y-o.y)/(m*2.3);x=t.x+t.vx*d0;y=t.y+t.vy*d0;}var dx=x-o.x,dy=y-o.y,l=hyp(dx,dy);if(l<o.r*.9){dx=-dx||R(-1,1);dy=-dy||1;l=hyp(dx,dy);}o.vx=dx/l*m*2.3;o.vy=dy/l*m*2.3;X.ring(o.x,o.y);},
  drag:function(){},scroll:function(d){this.b.concat([this.ball]).forEach(function(b){b.vy+=d*1.1;});}
};}

/* the red table from their pool-hall photo, played properly: the cue points where you point, pull back for power, let go to shoot
   (a tap plays an ordinary shot). The white ball is the only one without a picture. Pot all fifteen */
/* a full set: seven solids, seven stripes and the black. Put away either seven. The cue keeps to its line: come round behind the ball and you are holding it */
var RACK=[0, 1, 10,2, 3,20,11, 12,4,13,5, 6,14,15,7,16];
function billiards(){return {cls:"grab",hor:1.3,world:X.world(23,{wipe:3,e:[R(0,90),0,0,0]}),spin:0,k:0,
  enter:function(){own("billiards",16);this.rack();this.an=0;this.pw=0;this.st=null;this.dn=null;this.sh=0;this.free=0;},
  spotW:function(){return {x:wide()?-X.W*.25:0,y:wide()?0:-X.H*.25,vx:0,vy:0};},
  rack:function(){var B=this.B=[],w=wide(),r=this.r=X.m*(w?.040:.044),k=1;B.push(this.spotW());for(var a=0;a<5;a++)for(var b=0;b<=a;b++){var u=a*r*1.76,v=(b-a/2)*r*2.04;B.push({x:w?X.W*.13+u:v,y:w?v:-X.H*.04+u,vx:0,vy:0,k:RACK[k]});k++;}},
  half:function(){return [X.W/2*.90-this.r,X.H/2*.80-this.r];},
  tick:function(dt){var B=this.B,r=this.r,bh2=this.half(),bw=bh2[0],bh=bh2[1],s=this,w=wide(),mv=0;for(var it=0;it<5;it++){var h=dt/5;B.forEach(function(b,i){if(b.in)return;b.x+=b.vx*h;b.y+=b.vy*h;var sp=hyp(b.vx,b.vy);mv=max(mv,sp);var f=sp>5?max(0,1-(70+sp*.46)*h/sp):0;b.vx*=f;b.vy*=f;b.ro=(b.ro||0)-(b.vx+b.vy)*h/r*.5;if(sp<X.m*.35)b.ro+=(Math.round(b.ro/TAU)*TAU-b.ro)*(1-Math.exp(-h*4));
        [[-1,-1],[1,-1],[1,1],[-1,1],w?[0,1]:[1,0],w?[0,-1]:[-1,0]].forEach(function(p){var px=p[0]*(bw+r*.9),py=p[1]*(bh+r*.9);if(hyp(b.x-px,b.y-py)<r*(i?1.85:1.42)){b.in=X.T;   /* easy to sink a ball, harder to scratch */
        b.px=px;b.py=py;if(i)X.sprinkle([px,py,30],14);}});
        if(abs(b.x)>bw){b.x=clamp(b.x,-bw,bw);b.vx*=-.80;}if(abs(b.y)>bh){b.y=clamp(b.y,-bh,bh);b.vy*=-.80;}
        for(var j=i+1;j<B.length;j++){var c=B[j];if(c.in)continue;var ex=c.x-b.x,ey=c.y-b.y,l=hyp(ex,ey)||1,o=2*r-l;if(o>0){ex/=l;ey/=l;b.x-=ex*o/2;b.y-=ey*o/2;c.x+=ex*o/2;c.y+=ey*o/2;var rv=(c.vx-b.vx)*ex+(c.vy-b.vy)*ey;if(rv<0){rv*=.97;b.vx+=ex*rv;b.vy+=ey*rv;c.vx-=ex*rv;c.vy-=ey*rv;}}}});}
    if(B[0].in&&X.T-B[0].in>.9&&mv<6){var n=this.spotW(),tr=0;while(tr++<30&&B.some(function(b,i){return i&&!b.in&&hyp(b.x-n.x,b.y-n.y)<r*2.1;})){n.x=(Math.random()-.5)*bw;n.y=(Math.random()-.5)*bh;}B[0]=n;B[0].nu=X.T;}
    if(!this.end&&[0,1].some(function(g){return B.every(function(b,i){return !i||b.k===20||(b.k>=10?1:0)!==g||b.in;});})){this.end=X.T+1.7;X.flash();}if(this.end&&X.T>this.end){this.door=1;return X.next();}
    var P=X.ptr,b=B[0];this.idle=!b.in&&mv<6&&!this.st&&!this.end&&X.age()>1;this.sh+=((this.idle||this.st?1:0)-this.sh)*(1-Math.exp(-dt*(this.idle?7:9)));
    var here=abs(P.x)<X.W,aim=function(){if(hyp(P.x-b.x,P.y-b.y)<r*1.3)return;var a=Math.atan2(P.y-b.y,P.x-b.x);if(s.had&&cos(a-s.an)<0)a+=PI;s.an=a;};
    if(this.idle){if(!P.down){this.dn=null;this.pw=0;if(here){aim();this.had=1;}else this.had=0;}
      else if(!this.dn){aim();this.had=1;var L=max(X.m*.3,hyp(P.x-b.x,P.y-b.y));this.dn={x:P.x,y:P.y,a:this.an,l:L};}
      else{var q=this.dn,dx=P.x-q.x,dy=P.y-q.y,cx=cos(q.a),cy=sin(q.a);this.pw=clamp((-(dx*cx+dy*cy)-6)/(X.m*.26),0,1);this.an=q.a+Math.atan2(-dx*cy+dy*cx,q.l)*(1-.75*this.pw);}}
    if(this.st){var a=X.T-this.st.t,bk=this.st.bk;if(a>bk+.075){var v=X.m*(.55+4.9*pow(this.st.p,1.25));b.vx=cos(this.an)*v;b.vy=sin(this.an)*v;this.st=null;this.pw=0;this.dn=null;this.idle=false;this.had=0;}}},
  pull:function(){if(!this.st)return this.pw;var a=X.T-this.st.t,bk=this.st.bk;return a<bk?this.st.p*ease(a/bk):this.st.p*(1-(a-bk)/.075);},
  place:function(c,t,i){var b=this.B[i];if(!b)return;var r=this.r;t.round=1;t.still=true;t.jump=X.age()>1.2;t.stiff=3000;if(!i){t.p=[b.x,b.y,8];t.w=t.h=r;t.al=0;return;}t.hue=20+b.k;if(b.in){var a=X.T-b.in,f=max(.02,1-a*4);if(a<.3||b.k===20){t.p=[mix(b.px,b.x,f),mix(b.py,b.y,f),4];t.w=t.h=r*2*f;t.al=f>.05?1:0;return;}
      /* and up on to the rail: solids to the left, stripes to the right */
      var g=b.k>=10,o=0,s=this;this.B.forEach(function(c){if(c.in&&c.k!==20&&c.k!==undefined&&(c.k>=10)===g&&c.in<b.in)o++;});var st=min(r*2.2,X.W*.32/7),e=ease((a-.3)/.35),won1=this.end&&!still()?abs(sin(X.T*7+o))*st*.3:0;t.p=[(g?1:-1)*(X.W*.05+st*(o+.5)),X.H*.45+won1,8];t.w=t.h=st*.92*e;t.al=e>.02?1:0;t.q=qz(0);return;}t.p=[b.x,b.y,8];t.w=t.h=r*2;t.q=qz(b.ro||0);},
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

/* a pinball table, with a pearl for a ball. The left half of the screen works the left flipper and the right half the right one (or the arrow keys).
   Every picture lights when the pearl hits it and stays lit; light them all. A lost pearl always comes back.
   Everything is in table units: x -1 to 1, y -a to a. The baize shader draws the same table under it (world 23, e[3] 2) */
function pinball(){return {cls:"point",hor:1.3,world:X.world(23,{wipe:9,e:[1.6,1,2,2]}),spin:0,k:0,TI:.40,BR:.052,G:4.4,L:.32,
  size:function(){var W=X.W,H=X.H,c=cos(this.TI),n=sin(this.TI),K=X.K,lo=.1*H,hi=H,i,s;for(i=0;i<22;i++){s=(lo+hi)/2;var a=this.a,b=a+.07,kb=K/(K-b*s*n),kt=K/(K+b*s*n);if(b*s*c*(kb+kt)<H*.965&&1.07*s*kb<W*.497)lo=s;else hi=s;}s=this.S=lo;b=this.a+.07;kb=K/(K-b*s*n);kt=K/(K+b*s*n);this.oy=b*s*c*(kb-kt)/(kb+kt);var w=this.world;w.e[0]=this.a;w.e[1]=s/(H/2);w.e[2]=K/(H/2);w.z=this.oy/(H/2);},
  at:function(x,y,z){var S=this.S,c=cos(this.TI),n=sin(this.TI);z=z||0;return [x*S,(y*c+z*n)*S+this.oy,(-y*n+z*c)*S];},
  enter:function(){var a=this.a=clamp(X.H/X.W*.97,1.62,2.0);own("pinball",7);X.img(X.cards[2],60);this.size();
    var g=this.g=[],s=this,T=this.T=[[-.44,a-.74,.185],[.28,a-.74,.185],[-.08,a-1.22,.20]],w=function(ax,ay,bx,by,o){o=o||{};o.a=[ax,ay];o.b=[bx,by];g.push(o);return o;};
    /* walls and the arch over the top */
    w(-1,-a+.66,-1,a-.75,{hide:1});w(1,-a,1,a-.75,{hide:1});for(var i=0;i<28;i++){var u=PI-i/28*PI,v=PI-(i+1)/28*PI;w(cos(u),a-.75+sin(u)*.75,cos(v),a-.75+sin(v)*.75,{hide:1});}
    w(.84,-a,.84,a-.92);this.gate=w(.84,a-.92,1,a-.74,{gate:1});
    /* down to the flippers */
    this.px=[-.47,.31];this.py=-a+.37;w(-1,-a+.70,-.47,this.py+.035);w(.84,-a+.70,.31,this.py+.035);
    /* four pictures let into the sides */
    [a-1.30,a-1.30-(a>1.8?.78:.64)].forEach(function(y){[[-1,1],[.84,-1]].forEach(function(e){var n=T.length,x=e[0],d=e[1];T.push([x+d*.135,y,.115,1]);w(x,y+.30,x+d*.27,y+.07,{hit:n,kick:1.3});w(x+d*.27,y+.07,x+d*.27,y-.07,{hit:n,kick:1.3});w(x+d*.27,y-.07,x,y-.26,{hit:n,kick:1.4});});});
    this.on=[];this.j=[];this.n=T.length;this.th=[-.50,-.50];this.om=[0,0];this.held={};this.pu=[-9,-9];this.trail=[];this.lost=0;this.serve(3.6);},
  serve:function(w){this.b={x:.92,y:-this.a+.30,vx:0,vy:0,lane:1};this.go=X.T+w;this.slow=0;},
  shoot:function(){var b=this.b;if(!b||!b.lane||b.shot)return;b.shot=X.T;b.vy=Math.sqrt(2*this.G*2*this.a)*R(1.04,1.20);var p=this.at(.92,-this.a+.2,.05);X.sprinkle(p,8,0);},
  side:function(x){return x<this.at(-.08,0)[0]?0:1;},
  press:function(id,x){if(X.age()<.8)return;var k=this.side(x);this.held[id]=k;this.pu[k]=X.T;this.shoot();},lift:function(id){delete this.held[id];},
  key:function(k,d){var i={ArrowLeft:0,z:0,Z:0,a:0,A:0,ArrowRight:1,"/":1,m:1,M:1,d:1,D:1}[k];if(k===" "||k==="ArrowDown"||k==="ArrowUp"){if(d)this.shoot();return true;}if(i===undefined)return false;if(d)this.press("k"+k,(i?1:-1)*X.W);else this.lift("k"+k);return true;},
  hit:function(i){var fresh=!this.on[i];this.j[i]=X.T;this.on[i]=1;var t=this.T[i],p=this.at(t[0],t[1],.12);if(fresh)X.sprinkle(p,16);if(!this.win&&this.T.every(function(t,i){return this.on[i];},this)){this.win=X.T;X.flash();for(i=0;i<this.n;i++){t=this.T[i];X.sprinkle(this.at(t[0],t[1],.2),20);}won(this,2.3);}},
  tick:function(dt){this.size();this.world.q=this.win?1:0;var s=this,b=this.b,r=this.BR,a=this.a,up=[0,0],i,k;for(k in this.held)up[this.held[k]]=1;for(k=0;k<2;k++)if(X.T-this.pu[k]<.11)up[k]=1;
    if(!b){if(X.T>this.lost)this.serve(1.1);}else if(b.lane&&!b.shot&&X.T>this.go)this.shoot();
    var N=12,h=min(dt,.034)/N;for(var it=0;it<N;it++){for(k=0;k<2;k++){var to=up[k]?.55:-.50,v=up[k]?21:-13,o=this.th[k],n=v>0?min(to,o+v*h):max(to,o+v*h);this.om[k]=(n-o)/h;this.th[k]=n;}
      if(!b||(b.lane&&!b.shot))continue;b.vy-=this.G*h;var sp=hyp(b.vx,b.vy),f=sp>6.2?6.2/sp:1-.05*h;b.vx*=f;b.vy*=f;b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.lane){if(b.x<.84-r&&b.y>a-1.1)b.lane=0;else if(b.shot&&b.y<-a+.30&&b.vy<0){b.shot=0;b.vy=0;b.vx=0;b.x=.92;b.y=-a+.30;this.go=X.T+.5;continue;}}
      this.g.forEach(function(w){if(w.gate&&b.lane)return;var dx=w.b[0]-w.a[0],dy=w.b[1]-w.a[1],u=clamp(((b.x-w.a[0])*dx+(b.y-w.a[1])*dy)/(dx*dx+dy*dy),0,1);s.bounce(b,w.a[0]+dx*u,w.a[1]+dy*u,r+(w.hide?0:.018),.48,w.kick,function(){w.t=X.T;if(w.hit!==undefined)s.hit(w.hit);});});
      for(i=0;i<3;i++){var t=this.T[i];this.bounce(b,t[0],t[1],r+t[2],.6,2.0,function(){s.hit(i);});}
      for(k=0;k<2;k++){var sd=k?-1:1,px=this.px[k],an=this.th[k],L=this.L,ux=cos(an)*sd,uy=sin(an),q=clamp((b.x-px)*ux+(b.y-this.py)*uy,0,L),w=this.om[k]*sd;this.bounce(b,px+ux*q,this.py+uy*q,r+.045-q*.05,.38,0,null,-uy*q*w,ux*q*w);}
      if(b.y<-a-.12){this.b=b=null;this.lost=X.T+.45;this.trail=[];}}
    if(b&&!b.lane){this.trail.unshift([b.x,b.y]);if(this.trail.length>9)this.trail.pop();if(hyp(b.vx,b.vy)<.12&&!up[0]&&!up[1])this.slow+=dt;else this.slow=0;if(this.slow>1.1){this.slow=0;b.vx=R(-1.6,1.6);b.vy=R(1.2,2.2);}}
    done(this);},
  /* the pearl against the nearest point of something, which may itself be moving */
  bounce:function(b,x,y,d,e,kick,f,wx,wy){var nx=b.x-x,ny=b.y-y,l=hyp(nx,ny);if(l>=d||l<1e-6)return;nx/=l;ny/=l;b.x=x+nx*d;b.y=y+ny*d;var v=(b.vx-(wx||0))*nx+(b.vy-(wy||0))*ny;if(v<0){b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny;if(kick){var o=b.vx*nx+b.vy*ny;if(o<kick){b.vx+=(kick-o)*nx+R(-.12,.12);b.vy+=(kick-o)*ny;}}if(f&&(v<-.12||kick))f();}},
  place:function(c,t,i){if(i>=this.n)return;var q=this.T[i],j=this.j[i]?X.T-this.j[i]:9,pop=j<.35?sin(j/.35*PI)*.16:0,on=this.on[i];t.p=this.at(q[0],q[1],q[3]?.05:.09);t.q=qx(-this.TI);t.w=t.h=q[2]*2*this.S*(1+pop);t.round=9;t.hue=i%3;t.stiff=2600;t.still=true;t.jump=X.age()>1.4;t.dim=(on?1.12+(this.win&&!still()?.35*sin((X.T-this.win)*11+i):0):.42)+pop*2;},
  rail:function(p,q,w,z,o){var a=this.at(p[0],p[1],z),b=this.at(q[0],q[1],z),an=Math.atan2(q[1]-p[1],q[0]-p[0]),l=hyp(q[0]-p[0],q[1]-p[1])*this.S,h=w*this.S;if(o.sh!==0){var c=this.at((p[0]+q[0])/2+.025,(p[1]+q[1])/2-.04,.004);X.put(c,mul(qx(-this.TI),qz(an)),l+h*2.2,h*2.4,0,{round:29,al:.9});}
    X.put([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],mul(qx(-this.TI),qz(an)),l+h,h,0,{round:38,hue:o.tint||0,dim:o.dim});},
  extra:function(){var s=this,S=this.S,al=ease((X.age()-.5)/.6),i,k,p,Q=qx(-this.TI);if(al<=0)return;
    this.g.forEach(function(w){if(w.hide||(w.gate&&s.b&&s.b.lane))return;var hot=w.t&&X.T-w.t<.16,lit=w.hit!==undefined&&s.on[w.hit];s.rail(w.a,w.b,(w.w||.042)*(hot?1.35:1),.045,{tint:w.red?2:lit||hot?1:0,dim:hot?1.7:lit?1.2:1});});
    this.T.forEach(function(q,i){p=s.at(q[0]+.03,q[1]-.05,.004);X.put(p,Q,q[2]*2.7*S,q[2]*2.7*S,0,{round:29,al:al});if(!s.on[i])return;var j=X.T-s.j[i];p=s.at(q[0],q[1],.02);glow(p[0],p[1],q[2]*S*(5.2+(j<.4?3*(1-j/.4):0)),2,(.55+(j<.4?.9*(1-j/.4):0))*al,p[2]);
      if(q[3])return;for(k=0;k<12;k++){var a=k/12*TAU,z=s.at(q[0]+cos(a)*q[2]*1.24,q[1]+sin(a)*q[2]*1.24,.02);X.put(z,Q,.036*S,.036*S,0,{round:32,al:al,dim:still()||((k+(X.T*7|0))%3)?1.05:.45});}});
    for(k=0;k<2;k++){var sd=k?-1:1,an=this.th[k],P=[this.px[k],this.py],E=[P[0]+cos(an)*sd*this.L,P[1]+sin(an)*this.L],m=[(P[0]+E[0])/2+.02,(P[1]+E[1])/2-.05];X.put(this.at(m[0],m[1],.004),mul(Q,qz(sd*an)),.46*S,.17*S,0,{round:29,al:al});this.rail(P,E,.125,.075,{tint:3,sh:0,dim:this.om[k]>0?1.35:1.08});}
    var b=this.b;if(!b)return;var wait=b.lane&&!b.shot,pl=b.shot&&b.lane?max(0,1-(X.T-b.shot)*6)*.10:wait&&!still()?-.02-.02*sin(X.T*4):0;this.rail([.92,-this.a-.02],[.92,b.lane?-this.a+.215+pl:-this.a+.215],.085,.03,{tint:2});
    this.trail.forEach(function(q,i){if(!i||still())return;p=s.at(q[0],q[1],.03);X.put(p,Q,.10*S*(1-i/10),.10*S*(1-i/10),0,{round:30,hue:2,dim:.42*(1-i/10)});});
    p=this.at(b.x+.02,b.y-.03,.006);X.put(p,Q,.19*S,.19*S,0,{round:29,al:al*1.3});p=this.at(b.x,b.y,.07);if(wait)glow(p[0],p[1],.5*S,2,.35+.2*wob(4),p[2]-1);X.put(p,qx(0),.112*S,.112*S,0,{round:32,al:al,dim:1.1});},
  drag:function(){},scroll:function(){},click:function(){}
};}

/* dice, as thrown on the bar tray the night they got engaged. Five of them, the same six pictures on each. Take hold of the table and shake it: the dice
   slide, hit the rim and each other, and tumble. Touch the ones to keep, then shake again. It is Yahtzee, though nothing says so */
var FQ=[qx(0),qy(PI/2),qy(PI),qy(-PI/2),qx(PI/2),qx(-PI/2)],FI=[qx(0),qy(-PI/2),qy(PI),qy(PI/2),qx(-PI/2),qx(PI/2)];
function slerp(a,b,k){var d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],g=d<0?-1:1,o=[0,1,2,3].map(function(i){return a[i]+(b[i]*g-a[i])*k;}),l=Math.sqrt(o[0]*o[0]+o[1]*o[1]+o[2]*o[2]+o[3]*o[3]);return o.map(function(v){return v/l;});}
function dice(){return {savor:true,cls:"grab",hor:1.3,world:X.world(23,{wipe:3,e:[R(0,90),0,0,1]}),spin:0,k:0,
  enter:function(){var p=X.shuffle([82,69,79,71,56,73]);for(var i=0;i<30;i++){X.img(X.cards[i],p[i%6]);X.cards[i].lead=false;}var R0=this.R0=X.H*.45*min(1,X.W/X.H),s=this.s=R0*.335;this.o=[0,0];this.ov=[0,0];this.d=[];this.rolled=1;
    for(i=0;i<5;i++){var a=-2.4+(i-2)*.34,v=R(1.5,2.2)*R0;this.d.push({x:cos(a)*R0*(.70-.25*(i%2)),y:sin(a)*R0*(.70-.25*(i%2)),h:s*(1.5+i*.5),vx:-cos(a+R(-.3,.3))*v,vy:-sin(a+R(-.3,.3))*v,vh:0,q:X.ax(.6,.64,.48,R(0,6)),w:[R(-12,12),R(-12,12),R(-5,5)],f:0,keep:false,set:null,rest:false,hit:0});}},
  free:function(d){d.rest=false;d.set=null;this.rolled=1;},
  tick:function(dt){var s=this,D=this.d,P=X.ptr,R0=this.R0,S=this.s,o=this.o,ov=this.ov,lim=X.m*.17,N=5,h=min(dt,.034)/N,g=R0*7.4,mu=R0*4.6,Rw=R0*.905,rad=S*.60,roll=R0*.62,i,j;
    if(P.down&&!this.gr)this.gr=[P.x-o[0],P.y-o[1]];if(!P.down)this.gr=null;
    for(var it=0;it<N;it++){var tx=0,ty=0,k=11;if(this.gr){tx=P.x-this.gr[0];ty=P.y-this.gr[1];var l=hyp(tx,ty),m=lim*(1-Math.exp(-l/lim));if(l>1){tx*=m/l;ty*=m/l;}k=900;}
      var c=2*Math.sqrt(k)*(this.gr?.9:1);ov[0]+=((tx-o[0])*k-ov[0]*c)*h;ov[1]+=((ty-o[1])*k-ov[1]*c)*h;o[0]+=ov[0]*h;o[1]+=ov[1]*h;
      D.forEach(function(d,n){if(d.keep){d.x+=ov[0]*h;d.y+=ov[1]*h;d.vx=ov[0];d.vy=ov[1];return;}
        var rx=d.vx-ov[0],ry=d.vy-ov[1],sp=hyp(rx,ry);
        if(d.h<=0){var f=sp>0?min(1,mu*h/sp):0;d.vx-=rx*f;d.vy-=ry*f;if(sp>roll){if(d.rest||d.set)s.free(d);var e=1-Math.exp(-h*16);d.w[0]+=(-ry/(S*.62)-d.w[0])*e;d.w[1]+=(rx/(S*.62)-d.w[1])*e;d.w[2]*=1-h*2;}}
        else d.vh-=g*h;
        d.h+=d.vh*h;if(d.h<=0){d.h=0;if(d.vh<-R0*.35){d.vh*=-.36;d.w[0]*=.75;d.w[1]*=.75;}else d.vh=0;}
        d.x+=d.vx*h;d.y+=d.vy*h;
        var ex=d.x-o[0],ey=d.y-o[1],L=hyp(ex,ey);if(L>Rw-rad){ex/=L;ey/=L;d.x=o[0]+ex*(Rw-rad);d.y=o[1]+ey*(Rw-rad);var v=(d.vx-ov[0])*ex+(d.vy-ov[1])*ey;if(v>0){d.vx-=1.5*v*ex;d.vy-=1.5*v*ey;s.knock(d,v);}}
        for(j=n+1;j<5;j++)s.meet(d,D[j],rad);for(j=0;j<n;j++)if(D[j].keep)s.meet(d,D[j],rad);
        if(d.rest)return;var wl=hyp(d.w[0],d.w[1],d.w[2]);
        if(!d.set&&d.h<=0&&!d.vh&&sp<roll*.7&&wl<9){var b=0,bz=-9;for(j=0;j<6;j++){var z=turn(mul(d.q,FQ[j]),[0,0,1])[2];if(z>bz){bz=z;b=j;}}
          /* a little loaded: once some are kept, a loose one now and then tips over once more to match them */
          var kp=D.filter(function(e){return e.keep;})[0];if(kp&&kp.f!==b&&Math.random()<.34&&turn(mul(d.q,FQ[kp.f]),[0,0,1])[2]>-.5)b=kp.f;var up=turn(mul(d.q,FQ[b]),[0,1,0]),ya=Math.atan2(-up[0],up[1]);d.f=b;d.set=mul(qz(clamp(ya,-.62,.62)),FI[b]);}
        if(d.set){d.q=slerp(d.q,d.set,1-Math.exp(-h*13));d.w=[0,0,0];if(abs(d.q[0]*d.set[0]+d.q[1]*d.set[1]+d.q[2]*d.set[2]+d.q[3]*d.set[3])>.99995&&sp<R0*.05){d.q=d.set;d.rest=true;}}
        else{if(wl>.01)d.q=mul(X.ax(d.w[0]/wl,d.w[1]/wl,d.w[2]/wl,wl*h),d.q);if(d.h<=0){var q=Math.exp(-h*(sp<roll?6:.6));d.w[0]*=q;d.w[1]*=q;d.w[2]*=q;}}});}
    if(this.rolled&&D.every(function(d){return d.rest||d.keep;})){this.rolled=0;if(D.every(function(d){return d.f===D[0].f;})){this.win=X.T;X.flash();D.forEach(function(d){X.sprinkle([d.x,d.y,S],10);});X.say("Yahtzee!",2300);won(this,2.4);}}
    this.busy=!!this.rolled;this.world.z=o[0]/(X.H/2);this.world.q=o[1]/(X.H/2);done(this);},
  /* a hard enough knock lifts it and sets it tumbling */
  knock:function(d,v){if(d.keep||v<this.R0*.55)return;this.free(d);d.vh=max(d.vh,min(v*.42,this.R0*2.1));var k=min(14,v/this.s*.8);d.w[0]+=R(-1,1)*k;d.w[1]+=R(-1,1)*k;d.w[2]+=R(-.6,.6)*k;},
  meet:function(a,b,rad){if(abs(a.h-b.h)>this.s*.9)return;var x=b.x-a.x,y=b.y-a.y,l=hyp(x,y)||1,o=rad*2-l;if(o<=0)return;x/=l;y/=l;var wa=a.keep?0:b.keep?1:.5,wb=1-wa;if(b.keep)wb=0;a.x-=x*o*wa;a.y-=y*o*wa;b.x+=x*o*wb;b.y+=y*o*wb;var v=(b.vx-a.vx)*x+(b.vy-a.vy)*y;if(v<0){v*=1.45;a.vx+=x*v*wa;a.vy+=y*v*wa;b.vx-=x*v*wb;b.vy-=y*v*wb;this.knock(a,-v*.6);this.knock(b,-v*.6);}},
  high:function(d){var z=turn(d.q,[1,0,0])[2],y=turn(d.q,[0,1,0])[2],x=turn(d.q,[0,0,1])[2];return d.h+this.s*.5*(abs(x)+abs(y)+abs(z));},
  place:function(c,t,i){if(i>29)return;var j=i/6|0,f=i%6,d=this.d[j],s=this.s,on=d.keep||this.win,q=mul(mul(qy(d.x/X.H*.35),qx(-d.y/X.H*.35)),d.q),fq=mul(q,FQ[f]),o=turn(fq,[0,0,s/2]);
    t.p=[d.x+o[0],d.y+o[1],this.high(d)+o[2]];t.q=fq;t.w=t.h=s*.985;t.b=s*(on?.075:.045);t.lit=on?(this.win?.65+.35*sin((X.T-this.win)*9):1):0;t.hue=5;t.stiff=2500;t.jump=X.age()>.1;t.still=true;t.dim=turn(fq,[0,0,1])[2]<-.05?0:1;if(t.dim===0)t.al=0;},
  extra:function(){var s=this,S=this.s;this.d.forEach(function(d){var k=1+d.h/S*.35;X.put([d.x+S*.18+d.h*.25,d.y-S*.22-d.h*.3,0],qx(0),S*1.9*k,S*1.9*k,0,{round:29,al:ease(X.age()*2)/k});});},
  drag:function(){},scroll:function(d){this.ov[1]+=d*X.m*.012;},
  click:function(x,y){if(this.end)return;var b=null,bd=1e9;this.d.forEach(function(d){var e=hyp(d.x-x,d.y-y);if(e<bd){bd=e;b=d;}});if(bd<this.s*.85){if(b.rest)b.keep=!b.keep;}else{this.ov[0]+=R(-1,1)*X.m*.5;this.ov[1]+=X.m*.6;}}
};}

/* a jukebox at sundown, with one record for every song in the songs folder. Drag a record on to the platter, or just touch it, and that song plays;
   drag it off again and the music stops. The mirrored shell on top is the way on. Nothing spins the pictures: only the lights move */
var LABELS=[60,71,81,69,73,80,82,83,62,56];
function records(){return out({hor:.2,world:X.world(10),spin:0,k:0,cls:"grab",
  enter:function(){this.n=min(12,max(1,X.songs||5));this.on=X.songs?X.song():-1;this.up=this.on>=0?1:0;this.r=[];for(var i=0;i<this.n;i++){X.img(X.cards[i],LABELS[i%LABELS.length]);X.cards[i].lead=false;var h=this.on===i?this.plat():this.home(i);this.r.push({x:h[0],y:h[1]-(this.on===i?0:X.H*.7),vx:0,vy:0});}},
  box:function(){var w=wide(),h=w?min(X.H*.74,X.W*.62):min(X.H*.55,X.W*1.16),b=w?-X.H*.485:-X.H*.192;return [0,b+h/2,h];},
  plat:function(){var b=this.box();return [0,b[1]+b[2]*.130,b[2]*.330];},
  home:function(i){var n=this.n,b=this.box(),W=X.W,H=X.H;if(wide()){var sd=i%2?1:-1,k=i>>1,c=(n+(i%2?0:1))>>1,rows=min(3,c),cols=Math.ceil(c/rows),room=W/2-b[2]*.35,S=min(H*(rows>2?.262:.36),room/(cols*1.06+.1)),col=k/rows|0,row=k%rows,inrow=min(rows,c-col*rows);return [sd*(b[2]*.35+room*(col+.5)/cols),(-(row-(inrow-1)/2))*S*1.06+(rows>2&&sd<0?H*.055:-H*.01+sd*H*.015),S];}
    var per=n<=3?n:Math.ceil(n/2),two=n>3,r=i/per|0,m=two&&r?n-per:per,S=min(W*.94/per,H*(two?.100:.17));return [((i%per)-(m-1)/2)*(W*.96/max(per,two?per:1.3)),-H*(two?.252+.104*r:.335),S];},
  at:function(x,y){var b=-1,s=this;this.r.forEach(function(o,i){var S=s.on===i?s.plat()[2]:s.home(i)[2];if(hyp(o.x-x,o.y-y)<S*.52)b=i;});return b;},
  put:function(i){var p=this.plat();if(this.on===i&&X.song()===i)return;this.on=i;this.up=0;this.t=X.T;X.play(i);X.sprinkle([p[0],p[1],60],16,0);},
  tick:function(dt){var P=X.ptr,s=this,p=this.plat();if(X.songs&&this.held===undefined){var cur=X.song();if(cur!==this.on&&X.T-(this.t||0)>1){this.on=cur;this.up=0;}}
    if(P.down&&this.held===undefined&&!this.miss){var g=onShell(this,P.x,P.y)?-1:this.at(P.x,P.y);if(g<0)this.miss=1;else{this.held=g;this.hx=this.r[g].x-P.x;this.hy=this.r[g].y-P.y;this.go=0;}}
    if(this.held!==undefined){var h=this.held,o=this.r[h];if(P.down){if(P.moved>8)this.go=1;}else{this.held=undefined;if(this.go){if(hyp(o.x-p[0],o.y-p[1])<p[2]*.85){if(this.on===h)this.up=0;else this.put(h);}else if(this.on===h){this.on=-1;this.t=X.T;X.stop();}}}}
    if(!P.down){this.miss=0;if(this.at(P.x,P.y)>=0)document.documentElement.classList.add("point");}
    this.r.forEach(function(o,i){var h=s.held===i&&s.go?[P.x+s.hx,P.y+s.hy]:s.on===i?p:s.home(i),k=s.held===i&&s.go?420:90,c=2*Math.sqrt(k)*.86;o.vx+=((h[0]-o.x)*k-o.vx*c)*dt;o.vy+=((h[1]+(s.on===i||s.held===i?0:wob(.9,i*2)*X.H*.006)-o.y)*k-o.vy*c)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;});
    var seat=this.on>=0&&!(this.held===this.on&&this.go)&&hyp(this.r[this.on].x-p[0],this.r[this.on].y-p[1])<p[2]*.06;this.up+=((seat?1:0)-this.up)*(1-Math.exp(-dt*(seat?3.5:14)));},
  place:function(c,t,i){if(i>=this.n)return;var o=this.r[i],p=this.plat(),h=this.home(i),on=this.on===i,held=this.held===i&&this.go,near=clamp(1.6-hyp(o.x-p[0],o.y-p[1])/p[2],0,1);t.round=10;t.hue=X.songs?3+i:0;t.w=t.h=mix(h[2],p[2],on||held?near:0)*(held?1.05:1);t.p=[o.x,o.y,held?70:on?6:14+i*.2];t.q=mul(qx(clamp(-o.vy/5000,-.5,.5)),qy(clamp(o.vx/5000,-.6,.6)));t.stiff=2600;t.still=true;t.jump=X.age()>1.3;t.dim=on?1.12:c===X.over?1.08:.92;},
  extra:function(){var b=this.box(),h=b[2],p=this.plat(),al=ease((X.age()-.2)/.6),i,s=this;X.put([0,b[1]-h*.495,-14],qx(0),h*.95,h*.13,0,{round:29,al:al*1.3});glow(0,b[1]+h*.1,h*1.7,2,(.10+.22*this.up)*al,-16);X.put([0,b[1],-10],qx(0),h*.70,h,0,{round:37,lit:this.up,al:al});
    this.r.forEach(function(o,i){if(s.on===i&&s.held!==i)return;var S=s.home(i)[2];X.put([o.x+S*.06,o.y-S*.09,s.held===i?40:1],qx(0),S*1.16,S*1.16,0,{round:29,al:al*.9});});
    /* the arm swings over when a record is down */
    var a=mix(-1.50,-2.16,ease(this.up)),P=[h*.215,b[1]+h*.262],L=h*.205,E=[P[0]+cos(a)*L,P[1]+sin(a)*L];X.put([P[0],P[1],26],qx(0),h*.052,h*.052,0,{round:32,al:al});if(al>.9)limb(P,E,h*.017,28,{tint:0,dim:1.5});X.put([E[0],E[1],34],qx(0),h*.030,h*.030,0,{round:32,al:al,dim:.95});},
  drag:function(){},scroll:function(){},
  click:function(x,y){var i=this.at(x,y);if(i>=0)this.put(i);}
},function(){var b=this.box();return [X.W/2,X.H/2-(b[1]+b[2]*(.5+.095))+wob(.8)*2,b[2]*.135];});}

/* ================= the order of the evening ================= */
var glass=function(){return out(full(21,{q:1,lin:1,dur:1.7,n:1,kind:"dusk",wipe:3}));},fun=function(){return out(full(24,{q:1,dur:1.5,n:1,kind:"silly",first:82,wipe:3}));},
  shards=function(){return out(full(13,{q:1,lin:1,dur:1.6,n:1,kind:"bar"}));},puddle=function(){return out(full(11,{dur:1.75,n:2,kind:"day"}));},
  lava=made[17],ball=made[0],strips=made[1],floor=made[2],pearls=made[3],school=made[4],jelly=made[5],tunnel=made[6],space=made[7],booth=made[9],moths=made[11],domino=made[12],mos=mosaic(1),globe=made[14],slots=made[16];
/* each one hands something to the next: rings on the pool become records, you go through the hole in one, out among planets, which are really pool balls... */
/* ================= games ================= */
/* a straight stroke of one colour: 0 ivory, 1 rose */
function stroke(a,b,w,z,al,rose){var dx=b[0]-a[0],dy=b[1]-a[1];X.put([(a[0]+b[0])/2,(a[1]+b[1])/2,z],qz(Math.atan2(dy,dx)),hyp(dx,dy),w,rose?-1:-2,{al:al,dim:1});}

/* crabs in their holes, each with a picture. Be quick: tap one while it is up and the picture is yours. Get them all */
function burrows(){return {cls:"point",hor:1.3,world:X.world(19,{wipe:2,z:R(0,20)}),spin:0,k:0,drag:function(){},scroll:function(){},
  enter:function(){var w=wide();this.n=w?7:6;cast("shore",this.n,"day");this.s=w?min(X.H*.21,X.W*.13):X.W*.24;this.got=0;this.last=0;this.h=[];for(var i=0;i<this.n;i++)this.h.push({e:0,v:0,out:0,t:X.T+R(.3,1.8),c:0});},
  spot:function(i){var w=wide(),k=w?(i<4?[(i-1.5)*.235,-.07]:[(i-5)*.235,-.35]):[(i%2-.5)*.46,-.06-.155*(i>>1)];return [k[0]*X.W,k[1]*X.H];},
  tick:function(dt){var s=this,up=0;this.h.forEach(function(h){if(!h.c&&h.out)up++;});this.h.forEach(function(h){if(h.c)return;if(X.T>h.t){if(h.out){h.out=0;h.t=X.T+R(.5,1.5)*(1-s.got*.07);}else if(up<3){h.out=1;up++;h.t=X.T+R(1.15,1.9);}else h.t=X.T+R(.2,.6);}h.v+=((h.out-h.e)*190-h.v*17)*dt;h.e+=h.v*dt;});done(this);},
  place:function(c,t,i){if(i>=this.n)return;var h=this.h[i],p=this.spot(i),s=this.s,e=max(0,h.e);t.stiff=2600;t.still=true;if(h.c){var u=ease((X.T-h.c)/.7),to=[((h.k+.5)/this.n-.5)*X.W*.92,this.str(((h.k+.5)/this.n-.5)*2)];X.area(t,c.img,mix(s*.72,min(X.W*.80/this.n,X.H*.17),u));t.p=[mix(h.x,to[0],u),mix(h.y,to[1]-t.h*.5-4,u)+sin(u*PI)*X.H*.12,60];t.q=mul(qy((1-u)*TAU),qz(wob(1.1,i)*.05*u));}
    else{X.area(t,c.img,s*.72*min(1,e));t.p=[p[0],p[1]+s*((worn(this,i,this.n)<0?.52:.66)*e)+t.h/2,30];t.q=qz(wob(9,i)*.05);t.al=e>.08?1:0;h.x=t.p[0];h.y=t.p[1];}t.b=t.w*.035;},
  str:function(u){return X.H*(.455-.045*(1-u*u));},
  extra:function(){var s=this,S=this.s,i;for(i=0;i<(wide()?64:34);i++){var u=(i/(wide()?63:33)*2-1);X.put([u*X.W*.52,this.str(u),50],qx(0),X.m*.013,X.m*.013,0,{round:32});}
    this.h.forEach(function(h,i){var p=s.spot(i),e=max(0,h.e),c=X.cards[i];X.put([p[0],p[1]-S*.02,1],qx(0),S*1.75,S*.80,0,{round:29,al:.8});for(var k=0;k<3;k++)X.put([p[0],p[1],2],qx(0),S*(1.20-k*.12),S*(.46-k*.06),0,{round:29,al:1.7});
      if(h.c){var a=X.T-h.c;if(a<1.5)crab({x:p[0]+(p[0]>=0?1:-1)*pow(max(0,a-.15),1.6)*X.W*.75,y:p[1]+S*.30,s:S*.66,z:20,walk:X.T*22,seed:i,tint:i%2,who:s,of:s.n});}
      else if(e>.06)crab({x:p[0],y:p[1]+S*(.02+.28*e),s:S*.66*min(1.1,e),z:20,walk:still()?0:sin(X.T*9+i)*.3,seed:i,tint:i%2,who:s,of:s.n,grip:[[c.p[0]-c.w*.40,c.p[1]-c.h*.5-2],[c.p[0]+c.w*.40,c.p[1]-c.h*.5-2]]});});},
  click:function(x,y){var s=this,b=null,bd=1e9;if(this.end)return;this.h.forEach(function(h,i){if(h.c||h.e<.35)return;var p=s.spot(i),d=hyp(p[0]-x,(p[1]+s.s*.55-y)*.75);if(d<bd){bd=d;b=h;s.li=i;}});if(!b||bd>this.s*.72){X.shock(x,y,.4);return;}b.c=X.T;b.k=this.got++;X.sprinkle([b.x,b.y,80],16);if(this.got===this.n)won(this,1.7);}
};}

/* a wedding cake, one tier at a time. Each slides across; tap to set it down, and what hangs over the edge falls off. Through the roof and into the evening it goes */
function cake(){return {cls:"point",hor:1.3,world:X.world(29,{wipe:2,z:1,e:[R(0,90),0,0,0]}),spin:0,k:0,drag:function(){},scroll:function(){},
  enter:function(){own("cake",10);this.n=7;this.B=min(X.W*.50,X.H*.46);this.h=X.H*(wide()?.150:.115);this.st=[{x:0,w:this.B,t:-9}];this.sc=0;this.zm=1;this.off=[];this.cur=null;this.nx=X.T+.5;},
  Y:function(v){return -X.H*mix(.36,.40,this.zz||0)+(v-this.sc)*this.zm;},
  tick:function(dt){var k=this.st.length,h=this.h,f=1-Math.exp(-dt*3.2),full=(this.n*h+X.H*.23),s=this;
    if(!this.top&&!this.cur&&X.T>this.nx&&k<this.n)this.cur={w:this.st[k-1].w,t0:X.T,sd:k%2?1:-1,sp:1.35+.13*k,x:0};
    var to=this.top?0:max(0,(k-2.4)*h),z=this.top?min(1,X.H*.84/full):1;this.sc+=(to-this.sc)*f;this.zm+=(z-this.zm)*(1-Math.exp(-dt*2.4));this.zz=(this.zz||0)+((this.top?1:0)-(this.zz||0))*f;this.world.q=this.sc/(X.H/2);this.world.z=this.zm;
    var c=this.cur;if(c){if(!c.d)c.x=-cos((X.T-c.t0)*c.sp*(still()?.6:1))*min(X.W*.5-c.w*.35,X.W*.20+c.w*.45)*c.sd;else if(X.T-c.d>.16){this.cur=null;this.set(c,k);}}
    if(this.top&&!this.shell&&X.T-this.top>.25)this.shell=function(){var v=s.n*h+X.H*.075;return [X.W/2+s.st[s.n-1].x*s.zm,X.H/2-s.Y(v)-(1-ease((X.T-s.top-.25)/.5))*X.H*-.5*-1,X.H*.105*s.zm];};done(this);},
  set:function(c,k){var p=this.st[k-1],l=max(c.x-c.w/2,p.x-p.w/2),r=min(c.x+c.w/2,p.x+p.w/2),w=r-l,d=c.x-p.x,v=k*this.h;this.nx=X.T+.28;
    if(w<this.B*.10){this.off.push({x:c.x,w:c.w,v:v,t:X.T,s:d>0?1:-1,k:k});return;}
    if(abs(d)<this.B*.05){this.st.push({x:p.x,w:min(this.B,p.w*1.03),t:X.T});for(var i=0;i<3;i++)X.sprinkle([(p.x+(i-1)*p.w*.45),this.Y(v+this.h*.2),90],9);}
    else{this.st.push({x:(l+r)/2,w:w,t:X.T});var cw=c.w-w;this.off.push({x:d>0?r+cw/2:l-cw/2,w:cw,v:v,t:X.T,s:d>0?1:-1,k:k});}
    if(this.st.length===this.n){this.top=X.T;X.flash();won(this,3.4);}},
  tier:function(t,x,v,w,hue,z){var ry=min(w*.075,this.h*.42),H=this.h+ry*2,m=this.zm;t.round=39;t.w=w*m;t.h=H*m;t.b=ry*2/H;t.p=[x*m,this.Y(v+this.h/2),z];t.hue=hue;t.stiff=3000;t.still=true;t.jump=true;t.ph=0;},
  place:function(c,t,i){var s=this,q=this.st[i],cu=this.cur;if(q){var a=X.T-q.t,j=a<.3?sin(a/.3*PI)*.05:0;this.tier(t,q.x,i*this.h,q.w*(1+j),i%4,i*2);t.h*=1-j;return;}
    if(cu&&i===this.st.length){var f=cu.d?pow(min(1,(X.T-cu.d)/.16),2):0;this.tier(t,cu.x,i*this.h+X.H*.055*(1-f)*ease((X.T-cu.t0)/.3),cu.w,i%4,i*2);}},
  extra:function(){var s=this,t={},B=this.B,ry=B*.085,m=this.zm,H;this.st.length&&X.put([0,this.Y(0)-B*.03*m,-6],qx(0),B*1.9*m,B*.42*m,0,{round:29});
    H=X.H*.022+ry*2;X.put([0,this.Y(-X.H*.011),-2],qx(0),B*1.22*m,H*m,0,{round:39,hue:4,b:ry*2/H});
    this.off=this.off.filter(function(o){return X.T-o.t<1.6;});this.off.forEach(function(o){var a=X.T-o.t;s.tier(t,o.x+o.s*a*X.W*.10,o.v,o.w,o.k%4,40);X.put([t.p[0],t.p[1]-a*a*X.H*1.3,40],qz(-o.s*a*2.2),t.w,t.h,X.cards[o.k%10].img,{round:39,hue:t.hue,b:t.b});});
    if(this.top){var a=X.T-this.top,k=this.st[this.n-1],y=this.Y(this.n*this.h);for(var i=0;i<26;i++){var u=a*.8-rnd(i,1)*1.2;if(u<0)continue;u%=1;var an=(rnd(i,2)-.5)*1.7,R1=X.H*(.16+.30*rnd(i,3))*u;glow(k.x*m+sin(an)*R1,y+cos(an)*R1-u*u*X.H*.16,X.m*.05*(1-u),2,1.5*(1-u),60);}}},
  click:function(){var c=this.cur;if(c&&!c.d&&X.T-c.t0>.12)c.d=X.T;}
};}

/* rockets stuck in the sand. Touch each fuse; every one goes up and draws something */
function rockets(){return {mirrors:1,cls:"point",hor:.55,world:X.world(20,{wipe:2,q:1}),spin:0,k:0,drag:function(){},scroll:function(){},
  enter:function(){var s=this,n=this.n=wide()?7:5,nm=X.shuffle(["KL","heart","shell","palm","ring","star","lips","date"]);own("rockets",n*7);this.r=[];for(var i=0;i<n;i++){var x=((i+.5)/n-.5)*X.W*(wide()?.80:.88);this.r.push({x:x,y0:-X.H*(.315+(i%2)*.05),tx:clamp(x*.72,-X.W*.34,X.W*.34),ty:X.H*(.10+.17*rnd(i,Math.random()*9)),p:pts(SHAPES[nm[i]],wide()?74:58),hue:i%3,S:min(X.H*.20,X.W*(nm[i]==="KL"||nm[i]==="date"?.17:.25)),s:0,b:0});}},
  tick:function(dt){var s=this;this.world.q=1;this.r.forEach(function(r,i){if(!r.s||r.b)return;var u=(X.T-r.s)/.95;if(u>=1){r.b=X.T;X.shock(r.tx,r.ty,.5);X.embers([r.tx,r.ty,60],14,X.m*.05);s.lx=r.tx;s.ly=r.ty;}});if(!this.end&&this.r.every(function(r){return r.b;}))won(this,2.3);done(this);},
  at:function(r){var u=clamp((X.T-r.s)/.95,0,1),e=1-pow(1-u,2.2);return [mix(r.x,r.tx,u*u)+(still()?0:sin(u*17)*X.m*.006),mix(r.y0,r.ty,e)];},
  place:function(c,t,i){var r=this.r[i/7|0],j=i%7;if(!r||!r.b)return;var a=X.T-r.b,g=j/7*TAU+r.hue,D=r.S*1.5*(1-Math.exp(-a*3.2));if(a>3.2)return;X.area(t,c.img,X.m*.085*(.7+.5*rnd(i,2))*ease(a*4));t.p=[r.tx+cos(g)*D+sin(a*2+i)*14,r.ty+sin(g)*D*.8-a*a*X.H*.045,40];t.q=mul(qy(a*2.2+i),qz(sin(a*1.7+i)*.4));t.b=2;t.jump=true;t.dim=1.1;t.al=1-ease((a-2.3)/.9);},
  extra:function(){var s=this,H=X.H,W=X.W;palm(-W*.5+H*(wide()?.06:0),-H*.42,H*.95,false);if(wide())palm(W*.5-H*.03,-H*.43,H*1.05,true);
    this.r.forEach(function(r,i){var k,a,p;if(!r.b){p=r.s?s.at(r):[r.x,r.y0];var z=X.m*.020,L=X.m*.105,ti=[p[0],p[1]+L*.62];stroke([p[0],p[1]-L*.95],[p[0],p[1]],max(1.5,z*.18),28,1,0);X.put([p[0],p[1],30],qz(PI/2),L,z*1.25,0,{round:38,hue:i%2?2:0,dim:.95});
        if(!r.s){X.put([p[0],p[1]-L*1.0,2],qx(0),L*.8,L*.2,0,{round:29});var fz=still()?1:.55+.45*sin(X.T*13+i*2)*sin(X.T*7.3+i);glow(p[0]+z*.5,p[1]-L*.52,X.m*(.045+.02*fz),2,1.1*fz+.3,34);}
        else for(k=0;k<9;k++){a=max(0,X.T-r.s-k*.028);var o=s.at({x:r.x,tx:r.tx,y0:r.y0,ty:r.ty,s:X.T-a});glow(o[0],o[1]-L*.6,X.m*.06*(1-k/10),2,1.3*(1-k/9),27);}return;}
      a=X.T-r.b;if(a>3)return;var e=1-Math.exp(-a*5),fa=pow(clamp(1-a/2.9,0,1),1.2),tw;if(a<.5)glow(r.tx,r.ty,r.S*6*(1-a),2,.8*(1-a*2),-20);
      r.p.forEach(function(q,k){tw=a>1.1&&!still()?.45+.75*rnd(k,(X.T*12|0)%50):1;var x=r.tx+q[0]*r.S*e,y=r.ty+q[1]*r.S*e-a*a*H*.013*(1+rnd(k,3));glow(x,y,X.m*.042*(1+.6*(1-e)),(r.hue+(k%5?0:1))%3,1.7*fa*tw,10);});glow(r.tx,-H*.16,r.S*3,r.hue,.28*fa,-200);});
    crowd(wide()?13:7,-H*.63,H*.24,{k:4,z:200,dim:.7,lit:.9,hue:2,soft:.05});},
  click:function(x,y){var s=this,b=null,bd=1e9;this.r.forEach(function(r){if(r.s)return;var d=hyp(r.x-x,(r.y0-y)*.6);if(d<bd){bd=d;b=r;}});if(!b||bd>X.W/this.n*.75)return;b.s=X.T;X.embers([b.x,b.y0-X.m*.05,40],8,X.m*.03);}
};}

/* a hotel on Ocean Drive with everyone asleep. Touch a window, or run along them, and somebody is in. Wake the whole house and the sign comes on */
function hotel(){return {cls:"point",hor:1.3,world:X.world(27,{wipe:3,z:0}),spin:0,k:0,scroll:function(){},
  enter:function(){var w=wide();this.c=w?6:4;this.r=w?3:5;this.n=this.c*this.r;own("hotel",this.n);this.on=[];this.got=0;this.q=0;this.o=[];for(var i=0;i<this.n;i++)this.o.push(0);this.size();},
  size:function(){this.bw=min(X.W*(wide()?.40:.475),X.H*.62);var e=this.world.e;e[1]=this.bw/(X.H/2);e[2]=this.c;e[3]=this.r;},
  spot:function(i){var cw=this.bw*2/this.c,ch=1.16*X.H/2/this.r;return [((i%this.c)+.5)*cw-this.bw,(-.66*X.H/2)+(this.r-1-(i/this.c|0)+.46)*ch,cw*.66,ch*.68];},
  open:function(i){if(this.on[i]||this.end)return;this.on[i]=X.T;this.last=i;this.got++;var p=this.spot(i);X.sprinkle([p[0],p[1],50],6);if(this.got===this.n){this.win=X.T;won(this,2.6);}},
  tick:function(dt){this.size();var s=this,t=this.win?1:.75*this.got/this.n;this.world.q+=(t-this.world.q)*(1-Math.exp(-dt*3));if(this.win){var a=X.T-this.win;this.world.z=still()?1:a<.12?1:a<.22?.2:a<.4?.9:a<.48?.3:1;if(!this.shell&&a>.1){this.shell=function(){return [X.W/2,X.H*(.5-.735/2),X.m*.058];};X.sprinkle([0,X.H*.3675,60],30,0);}}this.on.forEach(function(v,i){});for(var i=0;i<this.n;i++)this.o[i]+=((this.on[i]?1:0)-this.o[i])*(1-Math.exp(-dt*5.5));done(this);},
  place:function(c,t,i){if(i>=this.n)return;var p=this.spot(i),o=this.o[i];t.p=[p[0],p[1],4];t.w=p[2];t.h=p[3];t.round=42;t.lit=o;t.jump=true;t.still=true;t.dim=(1.15-.07*o)*(c===X.over&&!this.on[i]?1.5:1);},
  extra:function(){var s=this;for(var i=0;i<this.n;i++){if(this.o[i]<.05)continue;var p=this.spot(i);glow(p[0],p[1],p[3]*2.3,2,.34*this.o[i],2);}var H=X.H,W=X.W;palm(-W*.5+H*(wide()?.10:.02),-H*.46,H*.80,false);palm(W*.5-H*(wide()?.05:0),-H*.47,H*.92,true);if(this.win)crowd(wide()?9:5,-H*.50,H*.20,{k:3,z:120,dim:.9,lit:1,soft:.03});},
  hit:function(x,y){for(var i=0;i<this.n;i++){var p=this.spot(i);if(abs(x-p[0])<p[2]*.62&&abs(y-p[1])<p[3]*.60)return i;}return -1;},
  drag:function(){var i=this.hit(X.ptr.x,X.ptr.y);if(i>=0)this.open(i);},click:function(x,y){var i=this.hit(x,y);if(i>=0)this.open(i);}
};}

/* bat and ball, with pictures for bricks. The bat goes where your hand goes. Some bricks let go another pearl */
function bricks(){return {cls:"none",flat:true,hor:1.3,world:X.world(30,{wipe:3}),spin:0,k:0,drag:function(){},scroll:function(){},
  enter:function(){var w=wide(),W=X.W,H=X.H;this.F=min(W*.92,H*1.28);this.c=w?6:4;this.r=w?3:4;this.n=this.c*this.r;own("bricks",this.n);this.bk=[];var gx=this.F/this.c,gy=H*(w?.125:.095);for(var i=0;i<this.n;i++)this.bk.push({x:((i%this.c)+.5)*gx-this.F/2,y:H*(w?.375:.36)-(i/this.c|0)*gy,w:gx*.93,h:gy*.90,b:0});this.pw=min(this.F*.24,H*.30);this.px=0;this.r0=X.m*.019;this.b=[];this.serve=X.T+1;this.world.e[1]=this.F/2/(H/2);this.hot=0;this.tr=[];},
  ball:function(x,y,a){var v=X.H*(wide()?1.02:.88);this.b.push({x:x,y:y,vx:sin(a)*v,vy:cos(a)*v});},
  tick:function(dt){var s=this,F=this.F/2,H=X.H,r=this.r0,P=X.ptr,py=-H*.40,N=8,h=min(dt,.05)/N,left=this.bk.filter(function(b){return !b.b;});
    var to=abs(P.x)<X.W?P.x:this.b[0]?this.b[0].x*.9:0;to=clamp(to,-F+this.pw/2,F-this.pw/2);var ox=this.px;this.px+=(to-this.px)*(1-Math.exp(-dt*26));this.vx=(this.px-ox)/max(dt,.004);this.hot*=Math.exp(-dt*4);this.world.q=this.hot;
    if(!this.b.length&&!this.end&&X.T>this.serve)this.ball(this.px,py+H*.013+r+1,R(-.4,.4));
    /* the drawn edge of each thing is the edge that is hit: the gold rails, the top of the window, the red bar with its round ends, and every side and corner of a picture */
    var rail=F-H*.0035,th=H*.013,pw=this.pw/2-th;
    for(var it=0;it<N;it++)this.b.forEach(function(b){if(b.dead)return;var lx=b.x,ly=b.y;b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.x>rail-r){b.x=rail-r;b.vx=-abs(b.vx);}else if(b.x<r-rail){b.x=r-rail;b.vx=abs(b.vx);}if(b.y>H*.5-r){b.y=H*.5-r;b.vy=-abs(b.vy);}
      var qx1=clamp(b.x,s.px-pw,s.px+pw),ex=b.x-qx1,ey=b.y-py,l=hyp(ex,ey);
      if(l<r+th){var v=hyp(b.vx,b.vy);if(ey>=0||l<1e-4){var a=clamp((b.x-s.px)/(s.pw/2),-1,1)*1.0+clamp(s.vx/X.W*.12,-.25,.25);if(left.length<4&&left[0]){var g=left[0],aim=Math.atan2(g.x-b.x,g.y-b.y);if(abs(aim)<1.15)a=mix(a,aim,.55);}b.vx=sin(a)*v;b.vy=cos(a)*v;b.y=py+Math.sqrt(max(0,(r+th)*(r+th)-ex*ex))+.01;s.hot=1;}
        else{ex/=l;ey/=l;b.x=qx1+ex*(r+th);b.y=py+ey*(r+th);var d=b.vx*ex+b.vy*ey;if(d<0){b.vx-=2*d*ex;b.vy-=2*d*ey;}}}
      if(b.y<-H*.54)b.dead=1;
      /* the nearest picture it has reached; a corner with another picture right beside it is not a corner, just more of the same edge */
      var hit=null,hd=r*r;for(var i=0;i<s.n;i++){var k=s.bk[i];if(k.b)continue;var cx=clamp(b.x,k.x-k.w/2,k.x+k.w/2),cy=clamp(b.y,k.y-k.h/2,k.y+k.h/2),dx=b.x-cx,dy=b.y-cy,q=dx*dx+dy*dy;if(q<hd){hd=q;hit=[i,k,cx,cy,dx,dy];}}
      if(!hit)return;i=hit[0];k=hit[1];dx=hit[4];dy=hit[5];l=Math.sqrt(hd);
      function there(j,ok){return ok&&s.bk[j]&&!s.bk[j].b;}
      var col=i%s.c,nx=0,ny=0;
      if(l<1e-4){var ox1=(abs(lx-k.x)-k.w/2)/max(abs(b.vx),1),oy1=(abs(ly-k.y)-k.h/2)/max(abs(b.vy),1);if(ox1>oy1)nx=lx>k.x?1:-1;else ny=ly>k.y?1:-1;}
      else if(dx&&dy){if(there(i+(dx>0?1:-1),dx>0?col<s.c-1:col>0))ny=dy>0?1:-1;else if(there(i+(dy>0?-s.c:s.c),true))nx=dx>0?1:-1;else{nx=dx/l;ny=dy/l;}}
      else{nx=dx/l;ny=dy/l;}
      d=b.vx*nx+b.vy*ny;if(d<0){b.vx-=2*d*nx;b.vy-=2*d*ny;}
      if(abs(nx)===1)b.x=k.x+nx*(k.w/2+r);else if(abs(ny)===1)b.y=k.y+ny*(k.h/2+r);else{b.x=hit[2]+nx*r;b.y=hit[3]+ny*r;}
      /* never so flat that it skims back and forth for ever */
      v=hyp(b.vx,b.vy);if(abs(b.vy)<v*.22){b.vy=(b.vy<0?-1:1)*v*.22;b.vx=(b.vx<0?-1:1)*v*.975;}
      k.b=X.T;k.vx=b.vx*-.22;k.vy=abs(b.vy)*.18;X.sprinkle([k.x,k.y,40],7);if(i%5===2&&s.b.length<4)s.ball(k.x,k.y,PI+R(-.6,.6));});
    var was=this.b.length;this.b=this.b.filter(function(b){return !b.dead;});if(was&&!this.b.length)this.serve=X.T+.45;if(!still())this.b.forEach(function(b){s.tr.unshift([b.x,b.y,X.T]);});this.tr=this.tr.filter(function(q){return X.T-q[2]<.16;});
    if(!this.end&&this.bk.every(function(k){return k.b;})){X.flash();won(this,1.3);}done(this);},
  place:function(c,t,i){var k=this.bk[i];if(!k)return;t.w=k.w;t.h=k.h;t.b=max(2,k.h*.035);t.p=[k.x,k.y,.4];t.jump=true;t.still=true;if(k.b){var a=X.T-k.b;if(a>1.3){t.al=0;return;}t.p=[k.x+k.vx*a,k.y+k.vy*a-a*a*X.H*1.1,50+a*160];t.q=mul(qz(a*(k.vx>0?-2.4:2.4)),qx(a*4.4));t.lit=max(0,1-a*5);}},
  extra:function(){var s=this,H=X.H,r=this.r0,p=[this.px,-H*.40];this.bk.forEach(function(k){if(!k.b)X.put([k.x+4,k.y-7,.2],qx(0),k.w*1.16,k.h*1.36,0,{round:29});});X.put([p[0],p[1]-H*.014,2],qx(0),this.pw*1.2,H*.07,0,{round:29});X.put([p[0],p[1],1],qx(0),this.pw,H*.026,0,{round:38,hue:2,dim:1.05+.5*this.hot});
    this.tr.forEach(function(q){var a=(X.T-q[2])/.16;glow(q[0],q[1],r*4.4*(1-a),2,.45*(1-a),1.2);});if(!this.b.length&&!this.end)X.put([p[0],p[1]+H*.013+r,1.6],qx(0),r*2,r*2,0,{round:32});this.b.forEach(function(b){glow(b.x,b.y,r*7,2,.5,1.4);X.put([b.x,b.y,1.6],qx(0),r*2,r*2,0,{round:32,dim:1.1});});},
  click:function(){}
};}

/* one picture, cut up, on a cafe table */
/* always the two of them, both easy to make out: wide ones for a wide window, tall ones for a phone */
var TWO=[51,52,53,57,58,59,61,63],TWO1=[54,55,56,64,86,89];
function jigsaw(){return {cls:"grab",hor:1.3,world:X.world(31,{wipe:3}),spin:0,k:0,drag:function(){},scroll:function(){},
  enter:function(){var w=wide(),W=X.W,H=X.H,im=X.fresh(w?TWO:TWO1)[0],a=X.INFO[im][0];this.im=im;this.c=a>1?4:3;this.r=a>1?2:3;this.n=this.c*this.r;for(var i=0;i<this.n;i++){X.cards[i].lead=false;X.img(X.cards[i],im);}
    var bh=min(H*(w?.62:.44),W*(w?.52:.86)/a),bw=bh*a;this.b=[bw,bh,0,w?0:H*.16];this.cw=bw/this.c;this.ch=bh/this.r;this.sd=R(1,60);this.p=[];var o=X.shuffle(this.p.concat(Array.apply(null,Array(this.n)).map(function(_,i){return i;}))),s=this;
    for(i=0;i<this.n;i++){var k=o[i],x,y;if(w){var side=k%2?1:-1,row=k>>1,m=Math.ceil(this.n/2),gap=(W-bw)/2;x=side*(bw/2+gap*(.50+.10*(row%2?1:-1)));y=((row+.5)/m-.5)*H*.80;}else{x=((k%3)-1)*W*.31+R(-8,8);y=-H*(.165+.095*(k/3|0));}this.p.push({x:x,y:y,a:R(-.35,.35),in:0,z:i});}this.top=20;},
  home:function(i){return [((i%this.c)+.5)*this.cw-this.b[0]/2,this.b[3]+this.b[1]/2-((i/this.c|0)+.5)*this.ch];},
  tick:function(dt){var P=X.ptr,s=this;if(P.down&&this.held===undefined&&!this.miss&&!this.end){var b=-1,bz=-1;this.p.forEach(function(p,i){if(!p.in&&abs(p.x-P.x)<max(s.cw*.55,26)&&abs(p.y-P.y)<max(s.ch*.55,26)&&p.z>bz){bz=p.z;b=i;}});if(b<0)this.miss=1;else{this.held=b;this.p[b].z=this.top++;this.dx=this.p[b].x-P.x;this.dy=this.p[b].y-P.y;}}
    if(this.held!==undefined){var p=this.p[this.held],h=this.home(this.held);if(P.down){p.x=P.x+this.dx;p.y=P.y+this.dy;p.a*=1-min(1,dt*8);}if(hyp(p.x-h[0],p.y-h[1])<min(this.cw,this.ch)*(P.down?.13:.34)){p.in=X.T;p.a=0;X.sprinkle([h[0],h[1],60],8);this.held=undefined;this.miss=1;if(this.p.every(function(q){return q.in;})){X.flash();won(this,1.8);}}else if(!P.down)this.held=undefined;}
    if(!P.down)this.miss=0;done(this);},
  place:function(c,t,i){if(i>=this.n)return;var p=this.p[i],h=this.home(i),up=this.held===i;t.round=40;t.hue=i;t.tint=this.c+this.r*16;t.ph=this.sd;t.w=this.cw*1.6*(up?1.05:1);t.h=this.ch*1.6*(up?1.05:1);t.p=p.in?[h[0],h[1],6]:[p.x,p.y,up?90:10+p.z*.5];t.q=qz(p.a);t.stiff=p.in?900:2600;t.still=true;t.jump=up;t.lit=this.end&&p.in?1:0;t.dim=this.end?1.05:1;},
  extra:function(){var s=this,b=this.b;X.put([b[2],b[3],1],qx(0),b[0]*1.02,b[1]*1.02,this.im,{al:.17,b:0});var x=b[0]/2*1.012,y=b[1]/2*1.02;[[-x,-y,x,-y],[x,-y,x,y],[x,y,-x,y],[-x,y,-x,-y]].forEach(function(l){stroke([l[0]+b[2],l[1]+b[3]],[l[2]+b[2],l[3]+b[3]],2,2,.55,1);});
    this.p.forEach(function(p,i){if(p.in)return;var u=s.held===i;X.put([p.x+(u?14:4),p.y-(u?22:7),u?80:3],qz(p.a),s.cw*1.45,s.ch*1.45,0,{round:29,al:u?1:1.1});});},
  click:function(){}
};}

/* five flamingos in the shallows and a pile of rubber rings. Tap where you want one to land. They do not stand still */
function flamingos(){return {cls:"point",hor:1.3,world:X.world(32,{wipe:2}),spin:0,k:0,drag:function(){},scroll:function(){},
  enter:function(){var w=wide(),i;this.n=w?5:4;own("flamingos",20);this.f=[];for(i=0;i<this.n;i++){var k=w?[[-.36,-.02,.42],[-.17,-.18,.56],[.05,.0,.40],[.22,-.20,.60],[.40,-.05,.44]][i]:[[-.27,.0,.30],[.24,-.02,.29],[-.20,-.20,.38],[.24,-.22,.38]][i];this.f.push({x:k[0]*X.W,y:k[1]*X.H,s:k[2]*X.H,fl:(rnd(i,3)>.5)?1:-1,ph:rnd(i,5)*9,r:-1,rt:0,sp:.45+.35*rnd(i,6)});}this.r=[];this.k=0;},
  pos:function(i,T){var f=this.f[i],d=f.r>=0?.25:1,x=f.x+(still()?0:sin(T*f.sp+f.ph)*X.W*(wide()?.055:.07)*d),l=still()?0:sin(T*1.3+f.ph)*.045;return {x:x,y:f.y,s:f.s,l:l,nx:x-f.fl*f.s*(.225+.16*l),ny:f.y+f.s*(.17)};},
  tick:function(dt){var s=this;this.r.forEach(function(r){if(r.on!==undefined||r.sp)return;if(X.T-r.t<.72)return;var b=-1,bd=1e9;s.f.forEach(function(f,i){if(f.r>=0)return;var p=s.pos(i,X.T),d=hyp(p.nx-r.x,(p.ny-r.y)*.8)/f.s;if(d<bd){bd=d;b=i;}});if(b>=0&&bd<.17){r.on=b;r.ot=X.T;s.f[b].r=r.i;var p=s.pos(b,X.T);X.sprinkle([p.nx,p.ny,80],14);if(s.f.every(function(f){return f.r>=0;})){X.flash();won(s,2);}}else{r.sp=X.T;X.shock(r.x,r.y,.35);}});done(this);},
  place:function(c,t,i){var r=this.r[i-1<0?-1:i],s=this;r=null;for(var k=0;k<this.r.length;k++)if(this.r[k].i===i)r=this.r[k];t.round=9;t.hue=i%3;t.jump=true;t.still=true;var S=X.m*.13;
    if(!r){if(i===this.k%20&&!this.end){t.p=[0,-X.H*.40,200];t.w=t.h=S*1.15;t.q=mul(qx(-.75),qz(wob(1,1)*.2));var u=ease((X.T-(this.lt||-9))/.3);t.w*=u;t.h*=u;}return;}
    if(r.on!==undefined){var p=this.pos(r.on,X.T),a=X.T-r.ot,dr=min(1,a*3),w=p.s*.27;t.w=t.h=w;t.p=[p.nx-(-this.f[r.on].fl)*p.s*.05*dr,p.ny-p.s*.085*dr+(a<.8?sin(a*20)*p.s*.02*(1-a/.8):0),this.zf(r.on)+3];t.q=mul(qx(-1.12+(a<.8?sin(a*17)*.2*(1-a/.8):0)),qz(a*.6));return;}
    if(r.sp){var b=X.T-r.sp;t.p=[r.x+r.vx*b*.1,r.y-X.H*.06*min(1,b*2),1];t.w=t.h=r.S*(1-.1*b);t.q=mul(qx(-1.15),qz(r.t+b));t.al=1-ease((b-1.4)/1);return;}
    var v=clamp((X.T-r.t)/.72,0,1),e=v;t.w=t.h=mix(S*1.15,r.S,v);t.p=[mix(0,r.x,e),mix(-X.H*.40,r.y,e)+sin(v*PI)*X.H*.30,mix(200,60,v)];t.q=mul(qx(-1.0),qz(v*9));},
  zf:function(i){return clamp(20-this.f[i].y/X.H*130,0,70);},
  extra:function(){var s=this;this.f.forEach(function(f,i){var p=s.pos(i,X.T),z=s.zf(i),q=mul(f.fl<0?qy(PI):qx(0),qz(p.l*f.fl*.8)),fo=p.y-p.s*.49;X.put([p.x+f.fl*p.s*.02,fo-p.s*.40,z-40],mul(q,qx(PI)),p.s,p.s*.82,0,{round:31,hue:2,al:.22,dim:.85});for(var k=0;k<2;k++){var u=(X.T*.45+k*.5+f.ph)%1;X.put([p.x+f.fl*p.s*.02,fo,z-30],qx(-1.25),p.s*(.12+.5*u),p.s*(.12+.5*u),0,{round:7,al:(1-u)*.75});}X.put([p.x,p.y,z],q,p.s,p.s,0,{round:31,hue:2});
      if(f.r<0||!s.end)return;glow(p.nx,p.ny,p.s*.6,2,.4,z+4);});
    for(var j=1;j<4;j++)if(!this.end)X.put([(j-2)*X.m*.10+(j-2?0:0),-X.H*.475,190-j],mul(qx(-1.05),qz(j)),X.m*.13,X.m*.13,X.cards[(this.k+j)%20].img,{round:9,hue:(this.k+j)%3});},
  click:function(x,y){if(this.end||X.T-(this.lt||-9)<.38)return;var s=this;y=max(y,-X.H*.30);var pd=clamp(.5+y/X.H,0,1);this.r=this.r.filter(function(r){return r.on!==undefined||X.T-r.t<3;});this.lt=X.T;var used=this.r.map(function(r){return r.i;}),i=this.k%20;this.r.push({i:i,x:x,y:y,t:X.T,S:X.m*mix(.15,.085,pd),vx:x});do this.k++;while(used.indexOf(this.k%20)>=0);}
};}

/* ten pins with their pictures on. Send the ball down with a flick, or just tap where it should go. The ones that fall stay down */
function bowl(){return {cls:"grab",hor:1.3,world:X.world(28,{wipe:3}),spin:0,k:0,drag:function(){},scroll:function(){},
  size:function(){this.F=min(X.W*(wide()?.36:.47),X.H*.66);this.E=X.H*(wide()?.80:.74);this.world.e[1]=this.F/(X.H/2);this.world.e[2]=this.E/(X.H/2);},
  at:function(x,y,z){var D=1+y*.55,k=1/D;return [x*this.F*k,X.H*.18-this.E*k+(z||0)*this.F*k,k*this.F];},
  enter:function(){this.size();var p=[],i=0,r,c;own("bowl",10);for(r=0;r<4;r++)for(c=0;c<=r;c++)p.push({x:(c-r/2)*.46,y:6.4+r*.52,vx:0,vy:0,d:0,i:i++});this.p=p;this.b={x:0,y:.75,vx:0,vy:0,go:0,ro:0};this.k=0;},
  tick:function(dt){this.size();var s=this,b=this.b,P=X.ptr,N=6,h=min(dt,.034)/N,br=.24,pr=.13;
    if(!b.go){if(X.T>(this.wt||0)){var g=clamp(P.x/this.F,-.8,.8);if(P.down){if(!this.dn)this.dn=[P.x,P.y,X.T];b.x+=(g-b.x)*(1-Math.exp(-dt*14));}else{if(this.dn){var up=P.vy;if(up>X.H*.35||P.y-this.dn[1]>X.H*.10)this.roll(clamp((P.x-this.dn[0])/max(60,P.y-this.dn[1])*2.2,-.5,.5),clamp(7+up/X.H*2.2,8,13));this.dn=null;}else if(abs(P.x)<X.W)b.x+=(g-b.x)*(1-Math.exp(-dt*6));}}}
    else{for(var it=0;it<N;it++){b.x+=b.vx*h;b.y+=b.vy*h;if(!b.gut&&abs(b.x)>1.02){b.gut=b.x>0?1:-1;b.vx=0;}if(b.gut)b.x+=(b.gut*1.12-b.x)*h*20;b.vx+=(b.sp||0)*h;
        this.p.forEach(function(p){if(p.off)return;if(!b.gut){var dx=p.x-b.x,dy=p.y-b.y,l=hyp(dx,dy);if(l<br+pr&&l>1e-4){dx/=l;dy/=l;var v=(b.vx-p.vx)*dx+(b.vy-p.vy)*dy;if(v>0){p.vx+=dx*v*1.45+R(-.3,.3);p.vy+=dy*v*1.25;b.vx-=dx*v*.22;b.vy-=dy*v*.14;s.fell(p);}p.x=b.x+dx*(br+pr);p.y=b.y+dy*(br+pr);}}
          if(!p.vx&&!p.vy)return;p.x+=p.vx*h;p.y+=p.vy*h;var f=Math.exp(-h*1.9);p.vx*=f;p.vy*=f;s.p.forEach(function(o){if(o===p||o.off)return;var dx=o.x-p.x,dy=o.y-p.y,l=hyp(dx,dy),R1=pr*(p.d?2.0:1.6);if(l>=R1||l<1e-4)return;dx/=l;dy/=l;var v=(p.vx-o.vx)*dx+(p.vy-o.vy)*dy;if(v>.25){o.vx+=dx*v*.72;o.vy+=dy*v*.72;p.vx-=dx*v*.6;p.vy-=dy*v*.6;s.fell(o);}});});}
      b.ro+=b.vy*dt/br;if(b.y>10.5||X.T-b.go>3.2){var up2=this.p.filter(function(p){return !p.d;}).length;if(!up2){if(!this.end)won(this,.9);}else if(X.T-b.go>2.0){this.p.forEach(function(p){if(p.d)p.off=1;});this.b={x:0,y:.75,vx:0,vy:0,go:0,ro:0,nu:X.T};this.wt=X.T+.25;this.dn=null;}}}
    if(!this.w&&this.p.every(function(p){return p.d;})){this.w=X.T;X.flash();for(var i=0;i<4;i++){var q=this.at((i-1.5)*.7,7,1);X.sprinkle([q[0],q[1],80],14);}won(this,1.9);}done(this);},
  fell:function(p){if(p.d)return;p.d=X.T;p.s=p.vx>=0?1:-1;p.lift=R(.1,.7);var q=this.at(p.x,p.y,.5);X.sprinkle([q[0],q[1],60],3);},
  roll:function(a,v){var b=this.b,left=this.p.filter(function(p){return !p.d;});if(b.go||X.T<(this.wt||0))return;b.go=X.T;b.vy=v;b.vx=a*v*.16;if(left.length<5&&left.length){var m=left[0];left.forEach(function(p){if(abs(p.x-b.x)<abs(m.x-b.x))m=p;});b.vx=mix(b.vx,(m.x-b.x)/(m.y-b.y)*v,.62);}},
  place:function(c,t,i){var p=this.p[i];if(!p)return;if(p.off){t.al=0;return;}var a=p.d?X.T-p.d:0,f=p.d?1-pow(1-min(1,a/.42),2):0,z=p.d?max(0,p.lift*4*a*(1-a/.6)):0,q=this.at(p.x,p.y,z),H=q[2]*.98;t.round=41;t.w=H*.52;t.h=H;t.q=qz(-p.s*f*1.45||0);var o=turn(t.q,[0,H/2,0]);t.p=[q[0]+o[0],q[1]+o[1]+f*H*.10,30-p.y*2];t.jump=true;t.still=true;t.al=p.d?1-ease((a-1.5)/.5):1;t.dim=1.02;},
  extra:function(){var s=this;this.p.forEach(function(p){if(p.off)return;var q=s.at(p.x,p.y,0);X.put([q[0]+q[2]*.03,q[1],2],qx(0),q[2]*.62,q[2]*.16,0,{round:29,al:p.d?.5:1});});var b=this.b,R0=.25,q=this.at(b.x,b.y,R0),u=b.nu?ease((X.T-b.nu)/.3):1,dp=clamp((b.y-9)/1.2,0,1);if(dp>=1)return;var g=this.at(b.x,b.y,0),D=q[2]*R0*2*u;X.put([g[0]+D*.05,g[1],3],qx(0),D*1.5,D*.42,0,{round:29,al:1-dp});if(!b.go&&!still()){for(var k=1;k<8;k++){var o=this.at(b.x*(1-0),b.y+k*.75,0);X.put([o[0],o[1],3],qx(-1.1),o[2]*.045,o[2]*.045,0,{round:32,al:.75*(1-k/9)});}}
    X.put([q[0],q[1],32-b.y*2+(b.y>6?1:4)],qx(0),D,D,0,{round:32,dim:1*(1-dp)});for(k=0;k<3;k++){var an=b.ro*-1+.9,v=turn(qx(an),[(k-1)*.17,k===1?.16:-.05,.97]);if(v[2]<.1)continue;var l=hyp(v[0],v[1],v[2]);X.put([q[0]+v[0]/l*D/2,q[1]+v[1]/l*D/2,33-b.y*2+(b.y>6?1:4)],qx(0),D*.13,D*.13*max(.3,v[2]/l),0,{round:29,al:1.8*(1-dp)});X.put([q[0]+v[0]/l*D/2,q[1]+v[1]/l*D/2,33.1-b.y*2+(b.y>6?1:4)],qx(0),D*.11,D*.11*max(.3,v[2]/l),0,{round:29,al:1.8*(1-dp)});}},
  click:function(x,y){if(this.b.go)return;var g=clamp(x/this.F,-.8,.8);this.b.x=mix(this.b.x,g,.85);this.dn=null;this.roll(0,10.5);}
};}

/* stars that want joining. Pass over each one and it comes on; two neighbours lit are joined by a line, until there is a picture in the sky */
var SKY={heart:function(u){var a=u*TAU;return [.060*13.5*pow(sin(a),3)*1.05,.058*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))+.12];},star:function(u){var k=Math.round(u*10),r=k%2?.38:.92,a=k/10*TAU;return [sin(a)*r,cos(a)*r];},
  shell:function(u){var a=(u-.5)*2.5;if(u>.93||u<.07)return [(u>.5?1:-1)*.12,-.86];var r=1.62*pow(cos(a*.84),.42);return [sin(a)*r*.92,cos(a)*r-.86];},ring:function(u){if(u>.86){return [[-.30,.62],[0,1.0],[.30,.62]][min(2,(u-.86)/.047|0)];}var a=u/.86*TAU+.35;return [sin(a)*.70,cos(a)*.70-.22];}};
function stars(){return {cls:"grab",hor:1.45,world:X.world(3),spin:0,k:0,scroll:function(){},
  enter:function(){var nm=one(["heart","star","shell"]),n=this.n=nm==="star"?10:nm==="shell"?13:14,S=min(X.H*.37,X.W*.40);own("stars",n+1);this.s=[];for(var i=0;i<n;i++){var p=SKY[nm](i/n);this.s.push({x:p[0]*S,y:p[1]*S,on:0});}this.S=S;this.got=0;},
  touch:function(x,y){var s=this;if(this.end||X.age()<.7)return;this.s.forEach(function(q){if(q.on||hyp(q.x-x,q.y-y)>max(30,X.m*.052))return;q.on=X.T;s.got++;X.embers([q.x,q.y,50],7,X.m*.03);if(s.got===s.n){s.win=X.T;X.flash();won(s,2.6);}});},
  tick:function(){done(this);},move:function(){if(abs(X.ptr.x)<X.W)this.touch(X.ptr.x,X.ptr.y);},drag:function(){this.touch(X.ptr.x,X.ptr.y);},click:function(x,y){this.touch(x,y);},
  place:function(c,t,i){if(i===this.n){if(!this.win)return;var a=ease((X.T-this.win)/.9);X.area(t,c.img,this.S*.85*a);t.p=[0,this.S*.05,20];t.b=t.w*.02;t.q=mul(qy((1-a)*PI),qz(-.03));t.jump=true;return;}var q=this.s[i];if(!q||!q.on)return;var u=ease((X.T-q.on)/.45),d=hyp(q.x,q.y)||1,o=X.m*.085;t.round=1;t.w=t.h=X.m*.10*u;t.p=[q.x+q.x/d*o*u,q.y+q.y/d*o*u,10];t.jump=true;t.q=qz(wob(.8,i)*.1);},
  extra:function(){var s=this,n=this.n,T=X.T;this.s.forEach(function(q,i){var o=s.s[(i+1)%n];if(q.on&&o.on){var u=ease((T-max(q.on,o.on))/.35),br=s.win?1+.5*sin((T-s.win)*8-i*.7):.75;stroke([q.x,q.y],[mix(q.x,o.x,u),mix(q.y,o.y,u)],max(1.6,X.m*.0032),6,min(1,br),0);for(var k=1;k<5;k++)if(k/5<u)glow(mix(q.x,o.x,k/5),mix(q.y,o.y,k/5),X.m*.045,2,.35*br,5);}
    var tw=still()?1:.6+.4*sin(T*3.1+i*2.4);glow(q.x,q.y,X.m*(q.on?.13:.085+.03*tw),q.on?2:0,q.on?1.2:.55+.55*tw,7);X.put([q.x,q.y,8],qx(0),X.m*(q.on?.018:.012),X.m*(q.on?.018:.012),0,{round:32,dim:q.on?1.2:.95});});}
};}

/* the conga line. Lead it past the ones standing about and they join on. Get everybody in */
function conga(){var sk=one([8,9,10]);return {cls:"none",world:X.world(sk),hor:1.3,spin:0,k:0,
  enter:function(){this.n=wide()?16:12;this.b=4;own("conga",this.n);this.h=[];this.a=[0,0];this.v=[0,0];this.ch=[0,1,2,3];this.o=[];for(var i=0;i<this.n;i++){var k=i-this.b,m=this.n-this.b,c=wide()?6:3,r=Math.ceil(m/c);this.o.push(k<0?null:[(((k%c)+.5)/c-.5)*X.W*.86+R(-.03,.03)*X.W,(((k/c|0)+.5)/r-.5)*X.H*.72+R(-.05,.05)*X.H]);}},
  tick:function(dt){var P=X.ptr,T=X.T,s=this,far=abs(P.x)>5e4,to=far?[sin(T*.9)*X.W*.12,sin(T*1.43)*X.H*.10]:[P.x,P.y],a=this.a,f=1-Math.exp(-dt*(this.end?5:7));if(this.end){var u=T-this.w;to=[cos(u*4)*X.W*.27,sin(u*4)*X.H*.28];}a[0]+=(to[0]-a[0])*f;a[1]+=(to[1]-a[1])*f;
    var l=this.h[0];if(!l||hyp(l[0]-a[0],l[1]-a[1])>X.m*.012)this.h.unshift([a[0],a[1]]);if(this.h.length>this.n*9)this.h.pop();
    if(!far&&X.age()>1&&!this.end)this.o.forEach(function(o,i){if(!o||s.ch.indexOf(i)>=0||hyp(o[0]-a[0],o[1]-a[1])>X.m*.085)return;s.ch.push(i);X.sprinkle([o[0],o[1],60],8);if(s.ch.length===s.n){s.w=X.T;X.flash();won(s,2.4);}});done(this);},
  place:function(c,t,i){if(i>=this.n)return;var j=this.ch.indexOf(i),S=X.m*.135,T=X.T;if(j<0){var o=this.o[i];X.area(t,c.img,S*.95);t.p=[o[0]+wob(1.3,i*2)*8,o[1]+abs(wob(2.6,i))*12,4];t.q=qz(wob(1.7,i)*.14);t.b=S*.03;t.jump=X.age()>1.5;return;}
    var h=this.h,q=min(h.length-1,j*8),p=h[max(0,q)]||[0,0],b=h[max(0,q-3)]||p;X.area(t,c.img,S*(j?1.05:1.3));t.p=[p[0],p[1]+(still()?0:abs(sin(T*6-j*.6))*X.m*.018),60-j*2];t.q=qz(clamp((b[0]-p[0])*-.01,-.5,.5)+(still()?0:.13*sin(T*6-j*.6)));t.b=S*.035;t.stiff=900;},
  extra:function(){var s=this;this.o.forEach(function(o,i){if(!o||s.ch.indexOf(i)>=0)return;X.put([o[0]+4,o[1]-X.m*.085,1],qx(0),X.m*.16,X.m*.03,0,{round:29,al:.9});});},
  click:function(x,y){X.shock(x,y,1);},drag:function(){},scroll:function(){}};}

/* ================= the running order ================= */
function sh(s){return X.shellAt(s);}sh.clam=1;   /* going in or out by the shell: it opens for you (gulp, trip.js) */
function big(){var b=null,v=0;for(var i=0;i<X.cards.length;i++){var o=X.spotOf(X.cards[i]);if(X.cards[i].al>.4&&o[2]>v&&abs(o[0])<X.W*.45&&abs(o[1])<X.H*.42){v=o[2];b=X.cards[i];}}return b;}
function box(k){var a=X.W/X.H;return [0,0,X.H*.40,a*.9/.8,0,1];}
function reel(){var s=min(X.W*.30,X.H*.40);return [0,0,s*.40,1.25,0,1];}
/* every place, and what in it can be a way through. in: the small thing you arrive out of. out: the small thing you leave by. The camera does the rest (trip.js).
   zone keeps two of the same surroundings from following each other; calm ones have nothing to win and are spread out between the games */
function at(zone,make,o){make.at=o||{};make.at.zone=zone;return make;}
var ball1=at("sky",ball),strips1=at("sky",strips),rest=[
  at("club",floor,{bit:"photo"}),
  at("air",lanterns,{pics:"lanterns",bit:"ember",in:function(){return X.cards[0];},out:function(){return [X.cards[0].p[0],X.cards[0].p[1],X.m*.03];}}),
  at("sea",oysters,{pics:"oysters",bit:"bubble",rim:[1,.86,.84],in:function(){return X.cards[wide()?2:0];},out:function(s){var i=wide()?2:0,p=s.spot(i);return [p[0],p[1]+p[3]*.02,p[3]*.10];}}),
  at("sea",school,{pics:"school",bit:"bubble",rim:[.5,.8,.85],out:function(s){var m=s.mouth(),o=turn(s.q(),[s.S*.045,-s.S*.012,0]);s.k.jaw=1;return [clamp(m[0]+o[0],-X.W*.5,X.W*.5),m[1]+o[1],s.S*.045];}}),
  at("sea",jelly,{pics:"jelly",bit:"bubble",in:sh,out:sh}),
  at("water",floats,{pics:"floats",bit:"flower",rim:[1,.95,.9],in:big,out:function(){return [0,0,X.m*.05];},tw:5}),
  at("sunset",records,{bit:"record",in:function(s){var p=s.plat();return [p[0],p[1],p[2]*.5];},out:sh}),
  at("table",pinball,{pics:"pinball",bit:"pearl",in:function(){return X.cards[2];},out:function(){return X.cards[2];},tw:2.4}),
  at("tunnel",tunnel,{pics:"tunnel",bit:"photo",in:sh,out:sh,calm:1}),
  at("space",space,{pics:"space",bit:"ember",rim:[.8,.8,1],in:sh,out:sh,calm:1}),
  at("table",billiards,{pics:"billiards",bit:"pearl",rim:[.9,.4,.3],in:function(s){var b=s.B[0];return [b.x,b.y,s.r];},out:function(s){var b=null;s.B.forEach(function(q,i){if(i&&q.in&&(!b||q.in>b.in))b=q;});return b?[b.px,b.py,s.r*1.25]:[X.W/2-X.m*.07,X.H/2-X.m*.07,s.r*1.25];}}),
  at("table",dice,{bit:"mirror",in:function(s){return [s.o[0],s.o[1],s.R0*.88];}}),
  at("club",slots,{bit:"ember",in:reel,out:reel}),
  at("beach",parasols,{pics:"parasols",bit:"star"}),
  at("sunset",party,{pics:"party",bit:"ember",rim:[1,.7,.4],in:function(){return X.cards[wide()?2:1];},out:function(){return [-X.H*.049,X.H*.096,X.H*.050];}}),
  at("glass",glass,{pics:"glass",bit:"mirror",in:sh,out:sh,calm:1}),
  at("prints",booth,{pics:"booth",bit:"photo",in:big}),
  at("pearl",domino,{pics:"domino",bit:"photo",out:function(s){var b=null,v=-1;for(var i=0;i<s.n;i++){var c=X.cards[i],o=X.spotOf(c),z=turn(c.q,[0,0,1])[2]*c.h-hyp(o[0],o[1])*.12;if(z>v){v=z;b=c;}}return b;}}),
  at("glass",fun,{pics:"fun",bit:"ember",in:sh,out:sh,calm:1}),
  at("glass",shards,{pics:"shards",bit:"mirror",in:sh,out:sh,calm:1}),
  at("prints",mosaic(1),{pics:"mosaic",bit:"photo",in:function(){return [0,0,X.m*.030,1,0,1];},out:sh,calm:1}),
  at("tunnel",desert,{pics:"desert",bit:"bubble",in:big,out:sh,calm:1}),
  at("sky2",conga,{pics:"conga",bit:"photo"}),
  at("cake",cake,{pics:"cake",bit:"pearl",in:function(){return X.cards[0];},out:sh}),
  at("sunset",rockets,{pics:"rockets",bit:"ember",rim:[1,.8,.5],out:function(s){return [s.lx||0,s.ly||0,X.m*.03];}}),
  at("town",hotel,{pics:"hotel",bit:"ember",rim:[1,.7,.4],in:function(s){return X.cards[wide()?8:9];},out:function(s){return X.cards[s.last||0];}}),
  at("deco",bricks,{pics:"bricks",bit:"pearl",in:function(){return X.cards[wide()?8:5];},out:function(s){return [s.px,-X.H*.40,X.m*.02];}}),
  at("marble",jigsaw,{pics:"jigsaw",bit:"photo",in:function(s){var b=s.b;return [b[2],b[3],b[1]*.5,b[0]/b[1],0,1];},out:function(s){var b=s.b;return [b[2],b[3],b[1]*.5,b[0]/b[1],0,1];}}),
  at("water",flamingos,{pics:"flamingos",bit:"flower",rim:[1,.75,.7],out:function(){return [X.H*.21,X.H*.165,X.H*.04];}}),
  at("lane",bowl,{pics:"bowl",bit:"pearl",in:function(s){var q=s.at(0,6.4,.31);return [q[0],q[1],q[2]*.145];},out:function(s){var q=s.at(0,9.2,.30);return [q[0],q[1],q[2]*.45];}}),
  at("space",stars,{pics:"stars",bit:"ember",out:function(s){return X.cards[s.n];}})];

/* afterwards: five places, joined up, with doors between the ones that touch */
var places={
  sky:{skies:[18,18,3],cast:["dusk","mono"],looks:[0,3,5,11]},
  sea:{skies:[1,1,2,9],cast:["river","trips"],looks:[3,4,6,8]},
  beach:{skies:[20,20,26,19,10],cast:["trips","river"],looks:[0,6,12,9]},
  club:{skies:[17,17,17,25],cast:["bar","red","colour"],looks:[0,1,10,13,8]},
  garden:{skies:[8],cast:["rose","park"],looks:[5,7,0,9]}};
looks[11]=function(t){t.round=8;var s=(t.w+t.h)*.56;t.h=s;t.w=s*.8;t.b=0;};looks[12]=function(t,c){t.round=9;t.hue=c.i%3;t.w=t.h=(t.w+t.h)*.52;};looks[13]=function(t,c){t.round=10;t.w=t.h=(t.w+t.h)*.52;};
/* and whoever happens to be there */
function company(k,w){var z=Math.random(),me={};return function(){var H=X.H,W=X.W;
  if(w===17)crowd(wide()?11:6,-H*.56,H*(.34+z*.10),{k:6,z:230,soft:.07,dim:.75,lit:.9});
  if(w===20){crowd(wide()?15:8,-H*.235,H*.20,{k:3,z:-300,dim:.8,lit:.9});palm(-W*.5+H*.08,-H*.42,H*(.9+z*.2),z>.5);palm(W*.5-H*.05,-H*.42,H*(1.1-z*.2),z<.5);for(var i=0;i<3;i++)crab({x:sin(X.T*(.22+.07*i)+i*2+z*6)*W*.42,y:-H*(.36+.04*i),s:min(H*.13,W*.17),z:230,walk:still()?0:X.T*4+i,seed:i,tint:i%2,who:me,of:3});}
  if(w===26)for(i=0;i<6;i++)orchid((rnd(i,1)-.5)*W*.9+wob(.3,i)*26,(rnd(i,2)-.5)*H*.9,X.m*.12,rnd(i,3)*6+X.T*.05,-500);
  if(w===18&&z>.4){glow(W*.32,H*.30,X.m*1.0,2,.5);X.put([W*.32,H*.30,-560],qz(-.35),X.m*.32,X.m*.32,0,{round:26});}};}
var line,was,how,seen;
/* a fresh order every time: nothing comes round again until everything has been, no two alike in a row, and never two calm ones together */
function kin(a,b){var p=PICS[a.at.pics]||[],q=PICS[b.at.pics]||[];return p.some(function(k){return q.indexOf(k)>=0;});}
function deck(){var a=X.shuffle(rest.slice()),o=[],l=was;while(a.length){var k=-1,i;for(i=0;i<a.length&&k<0;i++){var m=a[i];if(!kin(m,l)&&!(o[1]&&kin(m,o[o.length-2]))&&m.at.zone!==l.at.zone&&!(m.at.calm&&l.at.calm)&&!(o.length<10&&seen.indexOf(m)>=0))k=i;}if(k<0)for(i=0;i<a.length&&k<0;i++)if(!kin(a[i],l)&&a[i].at.zone!==l.at.zone&&!(o.length<10&&seen.indexOf(a[i])>=0))k=i;if(k<0)k=0;l=a.splice(k,1)[0];o.push(l);}return o;}
/* how to get from one to the next: into something, out of something, or both */
function hand(a,b){var A=a.at,B=b.at,w=[];if(A.out)w.push("in","in");if(B.in)w.push("out","out");if(A.out&&B.in)w.push("match");if(!w.length)w=["in"];var v=w.filter(function(x){return x!==how;});how=one(v.length&&Math.random()<.8?v:w);
  return {how:how,f:A.out,g:B.in,tw:how==="out"?B.tw:A.tw,rim:how==="out"?B.rim:A.rim,bit:Math.random()<.2?"photo":how==="out"?B.bit:A.bit||B.bit};}
var parts1=["sky","sea","club","garden"],BIT={sky:"ember",sea:"bubble",beach:"star",club:"mirror",garden:"flower"};
window.tripScenes={peek:function(){var m=line[0];if(!m)return 0;m.pre=m.pre||m();return m.pre.world?m.pre.world.k:0;},reset:function(){was=strips1;seen=[];how="";form.last=[];line=[ball1,strips1].concat(deck());was=null;},
  next:function(){if(!line.length){seen=[was].concat(seen).slice(0,12);line=deck();
      for(var i=4;i<line.length;i+=5){while(i<line.length&&(line[i].at.calm||line[i-1].at.calm))i++;if(i<line.length)line.splice(i,0,(function(z){return at("form"+i,function(){return form(places[z]);},{bit:BIT[z],calm:1,out:sh});})(one(parts1)));}}
    var m=line.shift(),s=m.pre||m();m.pre=null;if(s.world&&!s.world.wipe)s.world.wipe=3;if(was&&was!==ball1)s.via=hand(was,m);was=m;seen.unshift(m);if(seen.length>12)seen.pop();s.nm=m;return s;},
  order:function(){return line.map(function(m){return m.at.pics||"";});},pics:PICS,worn:function(){var o={};worn(o,0,6);return o.fc;},
  made:[ball1,strips1].concat(rest),after:function(i){was=window.tripScenes.made[i];},put:function(i){line.unshift(window.tripScenes.made[i]);}};
})();
