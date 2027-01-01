(function(){
"use strict";
/* ---- Tabs: one section at a time, a clean address, and Back/Forward that work ---- */
var pages=[].slice.call(document.querySelectorAll(".page")),links=[].slice.call(document.querySelectorAll(".bar nav a")),base=document.title,bar=document.getElementById("bar");
var TOPS={home:"#111010",details:"#ED806B",travel:"#68B8C2",faq:"#10555B",registry:"#B73E66",rsvp:"#701F28",gallery:"#111010"}; /* each tab's own colour, for the browser's bar */
function moved(id){return id==="accommodations"?"travel":id;} /* that tab is part of Travel now; old links still work */
function known(id){return pages.some(function(p){return p.id===id;});}
function open(id){
  pages.forEach(function(p){p.classList.toggle("on",p.id===id);});
  links.forEach(function(a){if(a.hash==="#"+id)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  var name=document.getElementById(id).dataset.title;document.body.dataset.tab=id;document.getElementById("mark").setAttribute("aria-label",id==="home"?"Open the shell and wander through photos of Kremer and Lily":"Kremer and Lily, home"); /* on Home the little shell in the top bar opens the journey (trip.js); anywhere else it is a logo that leads Home */
  document.querySelector("meta[name=theme-color]").content=TOPS[id];
  document.title=id==="home"?base:name+" | Kremer & Lily";scrollTo(0,0);down();}
/* Every change of tab is the same soft crossfade, whichever two they are. The pictures at the top of the new tab are made ready first, so nothing pops in, and the bar changes with the page */
var turn=0,fading=null,still=matchMedia("(prefers-reduced-motion: reduce)");
function steady(im){im.loading="eager";return im.decode().then(function(){im.decoding="sync";},function(){});}
function go(id,plain){var n=++turn,pics=[].slice.call(document.getElementById(id).querySelectorAll("img"),0,4).map(steady);
  function swap(){bar.classList.add("cut");open(id);void bar.offsetWidth;requestAnimationFrame(function(){requestAnimationFrame(function(){bar.classList.remove("cut");});});}
  Promise.race([Promise.all(pics),new Promise(function(r){setTimeout(r,250);})]).then(function(){if(n!==turn)return;
    if(plain||still.matches||!document.startViewTransition||document.hidden)return swap();
    var v=fading=document.startViewTransition(swap);v.finished.finally(function(){if(fading===v)fading=null;}).catch(function(){});[v.ready,v.finished,v.updateCallbackDone].forEach(function(p){p.catch(function(){});});});}
/* a page that is still fading can't be clicked, so a press ends the fade at once and the click goes to whatever is under it */
addEventListener("pointerdown",function(){if(fading)fading.skipTransition();},true);
addEventListener("click",function(e){if(e.target!==document.documentElement)return;var el=document.elementFromPoint(e.clientX,e.clientY);if(el&&el!==e.target&&el.click)el.click();});
addEventListener("load",function(){setTimeout(function(){if(navigator.connection&&navigator.connection.saveData)return;var all=[].slice.call(document.querySelectorAll(".page img"));
  (function next(){var im=all.shift();if(im)steady(im).then(function(){setTimeout(next,30);});})();},600);});
function clean(){return location.pathname+location.search;}
document.addEventListener("click",function(e){var a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
  var id=a.hash.slice(1);if(!known(id))return;e.preventDefault();
  if((history.state||{}).tab!==id)history.pushState({tab:id},"",clean());go(id);});
addEventListener("popstate",function(e){if(document.documentElement.classList.contains("tripping"))return; /* leaving the shell: stay where you were on the page */
  var h=moved(location.hash.slice(1)),id=known(h)?h:moved((e.state||{}).tab);if(!known(id))id="home";
  if(location.hash)history.replaceState({tab:id},"",clean());go(id,e.hasUAVisualTransition);});
if("scrollRestoration" in history)history.scrollRestoration="manual";
var first=moved(location.hash.slice(1));if(!known(first))first=moved((history.state||{}).tab);if(!known(first))first="home";
history.replaceState({tab:first},"",clean());open(first);
/* on Home and the Gallery the bar is clear over the picture, and takes its colour before anything you read slides under it */
function down(){var t=document.body.dataset.tab,y=t==="home"?innerWidth<=700?40:document.querySelector(".hello").offsetTop-bar.offsetHeight:t==="gallery"?document.querySelector(".stage").offsetHeight*.62:-1;bar.classList.toggle("down",scrollY>y);}
addEventListener("scroll",down,{passive:true});down();

/* ---- RSVP: find the household, answer for each person, dietary needs, review, send ---- */
var card=document.getElementById("card"),EP=(window.RSVP_LOOKUP_ENDPOINT||"").trim();
var MAIL="lilyandkremer@gmail.com",isTest=/^test\.|^localhost$|^127\.|^$/.test(location.hostname),demo=false;
var hh=null,name={first:"",last:""};
function h(tag,props){var el=document.createElement(tag),i,k;props=props||{};
  for(k in props){if(k==="text")el.textContent=props[k];else if(k==="on")el.addEventListener("click",props[k]);else if(k in el&&k!=="list")el[k]=props[k];else el.setAttribute(k,props[k]);}
  for(i=2;i<arguments.length;i++)if(arguments[i])el.append(arguments[i]);return el;}
function show(title,nodes,first){card.replaceChildren();var t=h("h3",{text:title,tabIndex:-1});card.append(t);nodes.forEach(function(n){if(n)card.append(n);});
  if(!first){t.focus({preventScroll:true});var r=card.getBoundingClientRect();if(r.top<80||r.top>innerHeight*.75)scrollTo({top:scrollY+r.top-110});}}
function para(t){return h("p",{text:t});}
function acts(){var d=h("div",{className:"acts"});[].forEach.call(arguments,function(b){if(b)d.append(b);});return d;}
function btn(t,fn,quiet){return h("button",{type:"button",className:"btn"+(quiet?" quiet":""),text:t,on:fn});}
function errBox(){return h("p",{className:"err",role:"alert",hidden:true});}
function fail(box,t){box.textContent=t;box.hidden=false;}
function mailLink(){return h("a",{href:"mailto:"+MAIL,text:MAIL});}
function full(p){return ((p.firstName||"")+" "+(p.lastName||"")).trim();}
function coming(){return hh.members.concat(hh.plusOnes).filter(function(p){return p.rsvp==="Attending";});}

function pretend(b){return new Promise(function(res){setTimeout(function(){
  if(b.action!=="lookup")return res({ok:true});
  if(/^nobody$/i.test(b.first))return res({found:false});
  res({found:true,household:{id:"DEMO",alreadyResponded:false,members:[{guestId:"1",firstName:"Pearl",lastName:"Example",rsvp:"Pending",dietary:""},{guestId:"2",firstName:"Sandy",lastName:"Example",rsvp:"Pending",dietary:""}],plusOnes:[{slotId:"3",firstName:"",lastName:"",rsvp:"Pending",dietary:""}]}});},350);});}
function post(b){if(demo)return pretend(b);
  return fetch(EP,{method:"POST",headers:{"content-type":"text/plain;charset=utf-8"},body:JSON.stringify(b)}).then(function(r){return r.json();}).catch(function(){return {error:"network"};});}

function closed(){
  show("RSVPs aren’t open yet",[para("When they are, you’ll find your invitation here by name and reply for everyone on it. Please RSVP by August 7, 2027."),
    isTest?h("p",{className:"demo"},"Preview only: ",h("button",{type:"button",text:"try the RSVP with a pretend household",on:function(){demo=true;find();}})):null],true);
}
function find(first){
  var a=h("input",{type:"text",autocomplete:"given-name",value:name.first}),b=h("input",{type:"text",autocomplete:"family-name",value:name.last}),e=errBox();
  var trap=h("input",{type:"text",tabIndex:-1,autocomplete:"off"}),go=h("button",{type:"submit",className:"btn",text:"Find my invitation"});
  var f=h("form",{noValidate:true},h("div",{className:"names-row"},h("label",{},"First name",a),h("label",{},"Last name",b)),h("div",{hidden:true},trap),e,acts(go));
  f.addEventListener("submit",function(ev){ev.preventDefault();name={first:a.value.trim(),last:b.value.trim()};
    if(!name.first||!name.last)return fail(e,"Enter both your first and last name.");
    e.hidden=true;go.disabled=true;go.textContent="Looking…";
    post({action:"lookup",first:name.first,last:name.last,website:trap.value}).then(function(d){go.disabled=false;go.textContent="Find my invitation";
      if(!d||d.error)return fail(e,"The guest list didn’t load. Check your connection and try again.");
      if(!d.found||!d.household)return missing();
      hh=d.household;hh.members=hh.members||[];hh.plusOnes=hh.plusOnes||[];people();});});
  show("Find your invitation",[para("Please enter your first and last name. You’ll be able to RSVP for your entire group on the next page."),f],first);
}
function missing(){
  show("We couldn’t find your invitation",[h("p",{},"Double-check the spelling and try entering your name exactly as it appears on your invitation. If you’re still having trouble, write to us at ",mailLink(),"."),acts(btn("Try again",function(){find();}))]);
}
function pick(group,opts,val,cb){var d=h("div",{className:"pick"});opts.forEach(function(o){var r=h("input",{type:"radio",name:group,value:o[0],checked:val===o[0]});r.addEventListener("change",function(){cb(o[0]);});d.append(h("label",{},r,o[1]));});return d;}
function people(){
  var out=[para(hh.alreadyResponded?"It looks like you’ve already responded. You can review or update your RSVP below.":"Please let us know who will be joining us.")],e=errBox();
  hh.members.forEach(function(m,i){out.push(h("fieldset",{},h("legend",{text:full(m)}),para("Will you be joining us?"),
    pick("m"+i,[["Attending","Joyfully accepts"],["Declined","Regretfully declines"]],m.rsvp,function(v){m.rsvp=v;})));});
  hh.plusOnes.forEach(function(p,i){
    var a=h("input",{type:"text",value:p.firstName||""}),b=h("input",{type:"text",value:p.lastName||""}),box=h("div",{className:"names-row",hidden:p.rsvp!=="Attending"},h("label",{},"Guest’s first name",a),h("label",{},"Guest’s last name",b));
    a.addEventListener("input",function(){p.firstName=a.value.trim();});b.addEventListener("input",function(){p.lastName=b.value.trim();});
    out.push(h("fieldset",{},h("legend",{text:"Your plus-one"}),para("Will you be bringing a guest?"),
      pick("p"+i,[["Attending","Yes"],["Declined","No"]],p.rsvp,function(v){p.rsvp=v;box.hidden=v!=="Attending";}),box));});
  out.push(e,acts(btn("Continue",function(){
    var open=hh.members.filter(function(m){return m.rsvp!=="Attending"&&m.rsvp!=="Declined";});
    if(open.length)return fail(e,"Choose an answer for "+open.map(full).join(" and ")+".");
    if(hh.plusOnes.some(function(p){return p.rsvp!=="Attending"&&p.rsvp!=="Declined";}))return fail(e,"Tell us whether you’re bringing a guest.");
    if(hh.plusOnes.some(function(p){return p.rsvp==="Attending"&&(!p.firstName||!p.lastName);}))return fail(e,"Enter your guest’s first and last name.");
    if(coming().length)diet();else review();})));
  show(hh.alreadyResponded?"Welcome back!":"We found your invitation!",out);
}
function diet(){
  var out=[para("Do you have any dietary restrictions or food allergies we should know about?")];
  coming().forEach(function(p){var t=h("textarea",{rows:2,value:p.dietary||""});t.addEventListener("input",function(){p.dietary=t.value.trim();});out.push(h("fieldset",{},h("label",{},full(p),t)));});
  out.push(acts(btn("Review",review),btn("Back",people,true)));show("Dietary needs",out);
}
function summary(){var ul=h("ul",{className:"sum"});
  hh.members.forEach(function(p){row(p,full(p));});hh.plusOnes.forEach(function(p){row(p,p.rsvp==="Attending"?full(p):"Your plus-one");});
  function row(p,n){ul.append(h("li",{},h("b",{text:n}),p.rsvp==="Attending"?"Attending. Dietary needs: "+(p.dietary||"nothing entered")+".":"Not attending"));}
  return ul;}
function review(){
  var e=errBox(),send=btn("Submit RSVP",function(){send.disabled=true;send.textContent="Sending…";e.hidden=true;
    post({action:"submit",householdId:hh.id,first:name.first,last:name.last,website:"",
      responses:hh.members.map(function(m){return {guestId:m.guestId,rsvp:m.rsvp,dietary:m.rsvp==="Attending"?m.dietary||"":""};}),
      plusOnes:hh.plusOnes.map(function(p){var y=p.rsvp==="Attending";return {slotId:p.slotId,bringing:y,firstName:y?p.firstName:"",lastName:y?p.lastName:"",dietary:y?p.dietary||"":""};})
    }).then(function(d){send.disabled=false;send.textContent="Submit RSVP";
      if(d&&d.ok){hh.alreadyResponded=true;done();}else fail(e,"Your RSVP wasn’t saved. Your answers are still here, so please try again.");});});
  show("Review your RSVP",[summary(),e,acts(send,btn("Back to edit",people,true))]);
}
function done(){
  show("You’re all set!",[para(coming().length?"Thank you for RSVPing. We can’t wait to celebrate with you!":"Thank you for letting us know. We’ll miss you!"),
    demo?h("p",{className:"demo",text:"This was a preview, so nothing was saved."}):null,summary(),acts(btn("Update my RSVP",people,true))]);
}
if(EP)find(true);else closed();
})();
