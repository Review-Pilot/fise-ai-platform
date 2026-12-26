// Homepage behaviour: time of day, example chat, product tabs, FAQ, pricing, videos, the 3D house and the scrolling laptop.
/* ---- time of day: blends the night and day pictures of the house ---- */
function setTime(h) {
  const e = Math.sin((h - 6) / 12 * Math.PI); fise.day = Math.min(1, Math.max(0, e * 2.3 + .3)); fise.dusk = Math.max(0, 1 - Math.abs(e) * 3.2);
  const m = Math.round(h * 60) % 1440, hh = m / 60 | 0; $('#clk').textContent = `${hh % 12 || 12}:${String(m % 60).padStart(2, 0)} ${hh < 12 ? 'am' : 'pm'}`;
  fise.emit('time', h);
}
$('#time').oninput = e => setTime(+e.target.value);
setTime(+$('#time').value);

/* ---- on small screens the house sits between the copy and the slider ---- */
{ const c = $('.hero .copy'), fit = () => $('#hero').style.setProperty('--cp', c.offsetHeight + 'px'); new ResizeObserver(fit).observe(c); fit(); }

(function(){
"use strict";
var RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
var reduce=RM,doc=document;
var $$=function(s,el){return Array.prototype.slice.call((el||document).querySelectorAll(s))};
/* reveals */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("hv-in");io.unobserve(e.target)}})},{threshold:.12});
$$(".hv-rv").forEach(function(el){io.observe(el)});
/* hero chat loop */
var chat=document.getElementById("chat");
var script=[["u","Do you do emergency call-outs?"],["b","Yes. Cape Plumbing handles <b>burst pipes, blocked drains and geyser repairs</b> across Cape Town, including after hours. Share your details and the team will call you back, or call <b>021 555 0123</b>."],["f",""]];
function add(t,h){var d=document.createElement("div");d.className="hv-bm"+(t=="u"?" hv-u":"");d.innerHTML=h;chat.appendChild(d);requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add("hv-show")})});return d}
function addForm(){var d=document.createElement("div");d.className="hv-bform";d.innerHTML='<h4>Talk to us</h4><p>Answer these four quick questions and the team can respond directly.</p><div class="hv-f"><span>1. Name *</span><span>2. Email *</span><span class="hv-w">3. Phone *</span><span class="hv-w">4. Your query *</span></div><button type="button">Send my details</button>';chat.appendChild(d);requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add("hv-show")})})}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
/* the example enquiry follows whichever part of the house is hovered, clicked or tapped */
var TRADES={
plumb:["Hi, my geyser is leaking. Can someone come today?","Yes. Cape Plumbing repairs and replaces <b>geysers, burst pipes and blocked drains</b>. Switch the geyser off at the board, then share your details so the team can call you back.","Leaking geyser"],
elec:["Half my plugs keep tripping the board.","Cape Electrical can trace that. The team handles <b>tripping circuits, new plug points and compliance certificates</b>. Share your details and an electrician will call you back.","Plugs tripping the board"],
roof:["Water comes through my ceiling when it rains.","Sorry to hear that. Cape Roofing fixes <b>leaks, broken tiles and flashing</b>. Share your address and a photo if you can, and the team will arrange an inspection.","Roof leak over the ceiling"],
solar:["What size inverter do I need for a 3-bedroom home?","It depends on what you want to run. Cape Solar sizes <b>panels, inverters and batteries</b> from your monthly usage. Share your details for a site visit and quote.","Inverter for a 3-bedroom home"],
hvac:["My aircon is blowing warm air. Do you do repairs?","Yes. Cape Cooling handles <b>aircon repairs, regassing and yearly services</b>. Tell us the make of the unit and share your details, and a technician will call you.","Aircon blowing warm air"],
sec:["Can you fit cameras and an alarm at my house?","Yes. Cape Security installs <b>cameras, alarms and beams</b>. Share your address and which entrances worry you, and the team will book an assessment.","Cameras and alarm quote"],
pest:["There are ants all over my kitchen. Can you help?","Yes. Cape Pest Control treats <b>ants, cockroaches and rodents</b>. Mention any pets or small children when you share your details, so the team can plan the treatment.","Ants in the kitchen"],
paint:["How much to paint the outside of my house?","Cape Painting quotes on <b>wall area, height and surface repairs</b>. Share your address and a few photos, and the team will come and measure for a written quote.","Exterior painting quote"],
floor:["Do you lay timber decks and laminate floors?","Yes. Cape Flooring fits <b>decking, laminate, vinyl and tiles</b>. Share the room size in square metres and the team will call you with options.","New deck and laminate floor"],
carp:["My front door is sticking. Can you replace it?","Yes. Cape Carpentry makes and fits <b>doors, built-in cupboards and shelving</b>. Share a photo and the opening size, and the team will call you back.","Replace the front door"],
pool:["My pool has turned green. How soon can you come?","Cape Pools clears <b>green pools and repairs pumps and filters</b>. Share your address and the pool size, and the team will confirm the next visit.","Green pool"],
garden:["Do you do a weekly garden service?","Yes. Cape Gardens offers <b>weekly and monthly visits, tree trimming and irrigation</b>. Share your address and garden size, and the team will send a quote.","Weekly garden service"],
garage:["My garage door is stuck halfway.","Please keep clear of the door for now. Cape Garage Doors repairs <b>springs, tracks and motors</b>. Share your details and a technician will call you back.","Garage door stuck halfway"],
glass:["A window pane cracked. Can you replace it?","Yes. Cape Glass replaces <b>window panes, sliding doors and shower glass</b>. Share a photo and the rough size, and the team will call you with a price.","Cracked window pane"],
pave:["Can you pave my driveway? It is about 60 square metres.","Yes. Cape Paving lays <b>brick, cobble and concrete driveways</b>. Share your address and the team will come and measure before quoting.","Driveway, about 60 m²"],
lock:["I am locked out of my house. Are you available now?","Cape Locksmiths helps with <b>lockouts, lost keys and lock changes</b>. Share your address and phone number and the team will call you straight back.","Locked out"],
handy:["I have a list of small jobs. Do you do those?","Yes. Cape Handyman does <b>shelves, taps, doors, patching and general repairs</b>. Send your list with your details and the team will call you with a time.","List of small jobs"]};
var turn=0,topic=null;
function toEnd(){chat.scrollTo({top:chat.scrollHeight,behavior:RM?"auto":"smooth"})}
async function loop(){
 var me=++turn,x=topic&&TRADES[topic],q=x?x[0]:script[0][1],a=x?x[1]:script[1][1],go=function(){return me===turn};
 function form(){addForm();if(x)chat.lastChild.querySelectorAll(".hv-w")[1].innerHTML='<b style="color:#0a0a0a;font-weight:500">'+x[2]+"</b>";setTimeout(function(){go()&&toEnd()},60)}
 chat.innerHTML="";chat.scrollTop=0;
 if(RM){add("u",q);add("b",a);form();return}
 await sleep(x?60:500);
 while(go()){
  add("u",q);await sleep(x?450:900);if(!go())return;
  var t=add("b",'<span class="hv-dots"><i></i><i></i><i></i></span>');await sleep(x?750:1500);if(!go())return;
  t.innerHTML=a;await sleep(1400);if(!go())return;
  form();await sleep(x?14000:7000);if(!go())return;
  chat.innerHTML="";chat.scrollTop=0;await sleep(500)}}
fise.on("trade",function(id){if(id&&id!==topic){topic=id;loop()}});
loop();


var FINE=matchMedia("(hover:hover) and (pointer:fine)").matches&&innerWidth>940;
function raf(fn){var q=0,a;return function(e){a=e;if(q)return;q=requestAnimationFrame(function(){q=0;fn(a)})}}
/* hours visual */
var hv=document.getElementById("hours"),hh="";for(var i=0;i<24;i++){var night=i<7||i>18;hh+='<i class="'+(night?"hv-n":"")+'" style="--h:'+(night?30+((i*7)%16):16+((i*5)%14))+'px;--k:'+i+'"></i>'}hv.innerHTML=hh;
var pwIn=new IntersectionObserver(function(es){if(es[0].isIntersecting){es[0].target.classList.add("is-in");pwIn.disconnect()}},{threshold:.15});pwIn.observe(document.querySelector("[data-plans-carousel]"));
/* pause off-screen animation */
var pio=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("hv-off",!e.isIntersecting)})},{rootMargin:"120px 0px"});
$$(".hv-hero,.hv-story,.hv-prod,.hv-watch,.hv-ben,.hv-faq").forEach(function(el){pio.observe(el)});
/* ===== product tabs ===== */
var ti=0,tauto=!RM,thover=false,T0=0;
var tabEls=$$(".hv-tab"),spEls=$$(".hv-sp"),TITLES=tabEls.map(function(b){return b.querySelector("strong").textContent});
function setTab(i,user){ti=i;tabEls.forEach(function(b,k){b.setAttribute("aria-selected",k==i);b.querySelector(".hv-pg i").style.width="0%"});spEls.forEach(function(p,k){p.classList.toggle("hv-on",k==i)});document.getElementById("shotbar").textContent=TITLES[i];if(user)tauto=false;T0=performance.now()}
tabEls.forEach(function(b,i){b.addEventListener("click",function(){setTab(i,true)});b.addEventListener("keydown",function(e){var n=e.key=="ArrowDown"||e.key=="ArrowRight"?1:e.key=="ArrowUp"||e.key=="ArrowLeft"?-1:0;if(n){e.preventDefault();var k=(i+n+tabEls.length)%tabEls.length;tabEls[k].focus();setTab(k,true)}})});
var shot=document.getElementById("shot"),sw=shot.parentElement;
if(!RM){var vis=false,running=false;
 sw.addEventListener("pointerenter",function(){thover=true});sw.addEventListener("pointerleave",function(){thover=false;shot.style.transform=""});
 if(FINE)sw.addEventListener("pointermove",raf(function(e){var r=sw.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;shot.style.transform="rotateY("+(8+x*8)+"deg) rotateX("+(3-y*8)+"deg)"}));
 function tick(t){if(!vis){running=false;return}if(tauto&&!thover){var p=Math.min(1,(t-T0)/6500);tabEls[ti].querySelector(".hv-pg i").style.width=(p*100)+"%";if(p>=1)setTab((ti+1)%tabEls.length,false)}else T0=t-(parseFloat(tabEls[ti].querySelector(".hv-pg i").style.width)||0)/100*6500;requestAnimationFrame(tick)}
 new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis&&!running){running=true;T0=performance.now();requestAnimationFrame(tick)}}).observe(sw)}
/* ===== FAQ ===== */
var fs=document.getElementById("fsearch"),chipsEl=document.getElementById("chips"),cat="All";
var fqs=$$(".hv-fq");
var F=fqs.map(function(el){return[el.dataset.c,el.querySelector(".hv-t").textContent,el.querySelector("p").textContent]});
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function filt(){var q=fs.value.trim().toLowerCase(),n=0;fqs.forEach(function(el,i){var f=F[i],ok=(cat=="All"||f[0]==cat)&&(!q||(f[1]+" "+f[2]).toLowerCase().indexOf(q)>-1);el.classList.toggle("hv-hide",!ok);if(ok)n++;
 var t=el.querySelector(".hv-t"),p=el.querySelector("p");if(q&&ok){var re=new RegExp("("+esc(q)+")","ig");t.innerHTML=f[1].replace(re,"<mark>$1</mark>");p.innerHTML=f[2].replace(re,"<mark>$1</mark>")}else{t.textContent=f[1];p.textContent=f[2]}});
 document.getElementById("fqempty").classList.toggle("hv-show",n==0);document.getElementById("fqcount").textContent=n+(n==1?" question":" questions")}
function openQ(el,on){el.classList.toggle("hv-open",on);el.querySelector(".hv-fq-q").setAttribute("aria-expanded",on)}
fqs.forEach(function(el){el.querySelector(".hv-fq-q").addEventListener("click",function(){var was=el.classList.contains("hv-open");fqs.forEach(function(o){openQ(o,false)});openQ(el,!was)})});
openQ(fqs[0],true);
fs.addEventListener("input",function(){filt();var v=fqs.filter(function(e){return!e.classList.contains("hv-hide")});if(fs.value.trim()&&v.length){fqs.forEach(function(o){openQ(o,false)});openQ(v[0],true)}});
chipsEl.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;cat=b.dataset.c;$$("button",chipsEl).forEach(function(x){x.setAttribute("aria-pressed",x===b)});filt()});
addEventListener("keydown",function(e){if(e.key=="/"&&document.activeElement!==fs&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();fs.focus()}});
filt();
/* arrows + dots (added on top of the live carousel) */
var pcW=document.querySelector("[data-plans-carousel]"),pcC=$$(".fx-plan",pcW),pcP=document.getElementById("pprev"),pcN=document.getElementById("pnext"),pcD=document.getElementById("pdots"),pcM=matchMedia("(max-width:760px)");
function pcMax(){return Math.max(0,pcC.length-(pcM.matches?1:3))}
function pcSync(){var st=pcW.__get?pcW.__get():0,m=pcMax();pcP.disabled=st<=0;pcN.disabled=st>=m;$$("button",pcD).forEach(function(b,i){b.setAttribute("aria-current",i==Math.min(st,m))})}
function pcDots(){var h="";for(var i=0;i<=pcMax();i++)h+='<button type="button" data-i="'+i+'" aria-label="'+(pcM.matches?pcC[i].getAttribute("aria-label"):"Show plans from "+pcC[i].dataset.plan)+'"><i></i></button>';pcD.innerHTML=h;pcSync()}
pcP.addEventListener("click",function(){pcW.__go(pcW.__get()-1)});pcN.addEventListener("click",function(){pcW.__go(pcW.__get()+1)});
pcD.addEventListener("click",function(e){var b=e.target.closest("button");if(b)pcW.__go(+b.dataset.i)});
new MutationObserver(pcSync).observe(pcW.querySelector(".fx-plans"),{attributes:true,subtree:true,attributeFilter:["class"]});
if(pcM.addEventListener)pcM.addEventListener("change",function(){pcDots()});
pcDots();

/* visitors slider: highlights the matching plan until another plan is hovered */
var vR=document.getElementById("vrange");
if(vR){
var vV=[0,5,10,25,50,100,250,500,"1000+"],vPlan=[null,"starter","starter","starter","starter","essential","essential","essential","grow"];
function glow(key){pcC.forEach(function(c){c.classList.toggle("is-glow",!!key&&c.dataset.plan==key)})}
function vUpd(){var i=+vR.value;vR.style.setProperty("--p",i/8);vR.setAttribute("aria-valuetext",vV[i]+" visitors a month");glow(vPlan[i]);if(vPlan[i]=="grow"&&pcW.__go)pcW.__go(pcMax())}
vR.addEventListener("input",vUpd);
pcC.forEach(function(c){c.addEventListener("pointerenter",function(){if(!c.classList.contains("is-glow"))glow(null)})});
vUpd();
}

/* video player */
var PL=[{"key":"wordpress","name":"WordPress","color":"#21759B","path":"M21.469 6.825c.84 1.537 1.318 3.3 1.318 5.175 0 3.979-2.156 7.456-5.363 9.325l3.295-9.527c.615-1.54.82-2.771.82-3.864 0-.405-.026-.78-.07-1.11m-7.981.105c.647-.03 1.232-.105 1.232-.105.582-.075.514-.93-.067-.899 0 0-1.755.135-2.88.135-1.064 0-2.85-.15-2.85-.15-.585-.03-.661.855-.075.885 0 0 .54.061 1.125.09l1.68 4.605-2.37 7.08L5.354 6.9c.649-.03 1.234-.1 1.234-.1.585-.075.516-.93-.065-.896 0 0-1.746.138-2.874.138-.2 0-.438-.008-.69-.015C4.911 3.15 8.235 1.215 12 1.215c2.809 0 5.365 1.072 7.286 2.833-.046-.003-.091-.009-.141-.009-1.06 0-1.812.923-1.812 1.914 0 .89.513 1.643 1.06 2.531.411.72.89 1.643.89 2.977 0 .915-.354 1.994-.821 3.479l-1.075 3.585-3.9-11.61.001.014zM12 22.784c-1.059 0-2.081-.153-3.048-.437l3.237-9.406 3.315 9.087c.024.053.05.101.078.149-1.12.393-2.325.609-3.582.609M1.211 12c0-1.564.336-3.05.935-4.39L7.29 21.709C3.694 19.96 1.212 16.271 1.211 12M12 0C5.385 0 0 5.385 0 12s5.385 12 12 12 12-5.385 12-12S18.615 0 12 0","steps":["In your Fise dashboard, open <b>Installation &amp; technical info</b> and copy your install code.","In WordPress, open <b>Code Snippets</b> and choose <b>Headers &amp; Footers</b>.","Paste the code into the <b>Footer</b> box.","Click <b>Save Changes</b>. Your assistant is now live on every page."]},{"key":"wix","name":"Wix","color":"#0C6EFC","path":"m0 7.354 2.113 9.292h.801a1.54 1.54 0 0 0 1.506-1.218l1.351-6.34a.171.171 0 0 1 .167-.137c.08 0 .15.058.167.137l1.352 6.34a1.54 1.54 0 0 0 1.506 1.218h.805l2.113-9.292h-.565c-.62 0-1.159.43-1.296 1.035l-1.26 5.545-1.106-5.176a1.76 1.76 0 0 0-2.19-1.324c-.639.176-1.113.716-1.251 1.365l-1.094 5.127-1.26-5.537A1.33 1.33 0 0 0 .563 7.354H0zm13.992 0a.951.951 0 0 0-.951.95v8.342h.635a.952.952 0 0 0 .951-.95V7.353h-.635zm1.778 0 3.158 4.66-3.14 4.632h1.325c.368 0 .712-.181.918-.486l1.756-2.59a.12.12 0 0 1 .197 0l1.754 2.59c.206.305.55.486.918.486h1.326l-3.14-4.632L24 7.354h-1.326c-.368 0-.712.181-.918.486l-1.772 2.617a.12.12 0 0 1-.197 0L18.014 7.84a1.108 1.108 0 0 0-.918-.486H15.77z","steps":["In your Fise dashboard, open <b>Installation &amp; technical info</b> and copy your install code.","In Wix, go to <b>Settings</b> and open <b>Custom code</b>.","Click <b>+ Add Custom Code</b>, paste your snippet and name it <b>Fise chatbot</b>.","Choose <b>All pages</b>, place it in the <b>Head</b>, then click <b>Apply</b>."]},{"key":"hostinger","name":"Hostinger","color":"#673DE6","path":"M16.415 0v7.16l5.785 3.384V2.949L16.415 0ZM1.8 0v11.237h18.815L14.89 8.09l-7.457-.003V3.024L1.8 0Zm14.615 20.894v-5.019l-7.514-.005c.007.033-5.82-3.197-5.82-3.197l19.119.091V24l-5.785-3.106ZM1.8 13.551v7.343l5.633 2.949v-6.988L1.8 13.551Z","steps":["In your Fise dashboard, open <b>Installation &amp; technical info</b> and copy your install code.","In the Hostinger website builder, open <b>Settings</b> and choose <b>Integrations</b>.","Paste the code into <b>Custom code</b>, in the <b>Body (end)</b> box, and click <b>Save</b>.","Click <b>Publish</b> to push your assistant live."]},{"key":"shopify","name":"Shopify","color":"#7AB55C","path":"M15.337 23.979l7.216-1.561s-2.604-17.613-2.625-17.73c-.018-.116-.114-.192-.211-.192s-1.929-.136-1.929-.136-1.275-1.274-1.439-1.411c-.045-.037-.075-.057-.121-.074l-.914 21.104h.023zM11.71 11.305s-.81-.424-1.774-.424c-1.447 0-1.504.906-1.504 1.141 0 1.232 3.24 1.715 3.24 4.629 0 2.295-1.44 3.76-3.406 3.76-2.354 0-3.54-1.465-3.54-1.465l.646-2.086s1.245 1.066 2.28 1.066c.675 0 .975-.545.975-.932 0-1.619-2.654-1.694-2.654-4.359-.034-2.237 1.571-4.416 4.827-4.416 1.257 0 1.875.361 1.875.361l-.945 2.715-.02.01zM11.17.83c.136 0 .271.038.405.135-.984.465-2.064 1.639-2.508 3.992-.656.213-1.293.405-1.889.578C7.697 3.75 8.951.84 11.17.84V.83zm1.235 2.949v.135c-.754.232-1.583.484-2.394.736.466-1.777 1.333-2.645 2.085-2.971.193.501.309 1.176.309 2.1zm.539-2.234c.694.074 1.141.867 1.429 1.755-.349.114-.735.231-1.158.366v-.252c0-.752-.096-1.371-.271-1.871v.002zm2.992 1.289c-.02 0-.06.021-.078.021s-.289.075-.714.21c-.423-1.233-1.176-2.37-2.508-2.37h-.115C12.135.209 11.669 0 11.265 0 8.159 0 6.675 3.877 6.21 5.846c-1.194.365-2.063.636-2.16.674-.675.213-.694.232-.772.87-.075.462-1.83 14.063-1.83 14.063L15.009 24l.927-21.166z","steps":["In your Fise dashboard, open <b>Installation &amp; technical info</b> and copy your install code.","In Shopify, open <b>Online Store</b> then <b>Themes</b>, and choose <b>Edit code</b> from the theme menu.","Open <b>theme.liquid</b> and paste the code just above the closing <b>&lt;/body&gt;</b> tag.","Click <b>Save</b>. Your assistant now appears across your store."]},{"key":"squarespace","name":"Squarespace","color":"#111111","path":"M22.655 8.719c-1.802-1.801-4.726-1.801-6.564 0l-7.351 7.35c-.45.45-.45 1.2 0 1.65.45.449 1.2.449 1.65 0l7.351-7.351c.899-.899 2.362-.899 3.264 0 .9.9.9 2.364 0 3.264l-7.239 7.239c.9.899 2.362.899 3.263 0l5.589-5.589c1.836-1.838 1.836-4.763.037-6.563zm-2.475 2.437c-.451-.45-1.201-.45-1.65 0l-7.354 7.389c-.9.899-2.361.899-3.262 0-.45-.45-1.2-.45-1.65 0s-.45 1.2 0 1.649c1.801 1.801 4.726 1.801 6.564 0l7.351-7.35c.449-.487.449-1.239.001-1.688zm-2.439-7.35c-1.801-1.801-4.726-1.801-6.564 0l-7.351 7.351c-.45.449-.45 1.199 0 1.649s1.2.45 1.65 0l7.395-7.351c.9-.899 2.371-.899 3.27 0 .451.45 1.201.45 1.65 0 .421-.487.421-1.199-.029-1.649h-.021zm-2.475 2.437c-.45-.45-1.2-.45-1.65 0l-7.351 7.389c-.899.9-2.363.9-3.265 0-.9-.899-.9-2.363 0-3.264l7.239-7.239c-.9-.9-2.362-.9-3.263 0L1.35 8.719c-1.8 1.8-1.8 4.725 0 6.563 1.801 1.801 4.725 1.801 6.564 0l7.35-7.351c.451-.488.451-1.238 0-1.688h.002z","steps":["In your Fise dashboard, open <b>Installation &amp; technical info</b> and copy your install code.","In Squarespace, open <b>Settings</b>, then <b>Developer tools</b>, then <b>Code injection</b>.","Paste the code into the <b>Footer</b> box.","Click <b>Save</b>. Your assistant is live."]}];
var V=document.getElementById("vid"),PLY=document.getElementById("player"),HINT=document.getElementById("hint"),STEPS=document.getElementById("psteps"),PLAT=document.getElementById("plat");
/* phones get their own upright cut of every video, with its own step times */
var NAR=matchMedia("(max-width:720px)"),CUT="",TM={"w":{"demo":[0,5.87,12.33,16.61,28.11],"wordpress":[0,3.95,5.92,7.82,11.02,13.67],"shopify":[0,7.82,12.12,15.67],"wix":[0,7.82,11.91,17.58],"squarespace":[0,7.82,11.43,14.43],"hostinger":[0,7.82,11.41,15.23]},"-m":{"demo":[0,5.87,12.63,17.01,29.96],"wordpress":[0,5.75,7.62,9.52,12.72,15.37],"shopify":[0,9.52,13.82,17.37],"wix":[0,9.52,13.61,19.28],"squarespace":[0,9.52,13.13,16.13],"hostinger":[0,9.52,13.11,16.93]}},DEMO,WP,PT;
function pickCut(){CUT=NAR.matches?"-m":"";var t=TM[CUT||"w"],d=t.demo,w=t.wordpress;PT=t;
DEMO={src:"/v3/video/fise-walkthrough-v2"+CUT+".mp4",poster:"/v3/video/fise-demo-poster"+CUT+".jpg",h:"Follow the setup",steps:[[d[0],"Start free","Click <b>Start free</b> and create your account."],[d[1],"Enter your details","Type your business name, chatbot name and website address."],[d[2],"Scan your website","Click <b>Scan website</b>. Fise reads up to 100 pages."],[d[3],"Customise and launch","Pick <b>Version 2</b>, the smiley chat button and the default settings."],[d[4],"Test it","Click <b>Finish and test my chatbot</b> and ask it a question."]]};
WP=[[w[0],"Open your dashboard","Sign in and open your chatbot."],[w[1],"Installation &amp; technical info","Click <b>Installation &amp; technical info</b>."],[w[2],"Copy your install code","Select the script tag and copy it."],[w[3],"Open WordPress","Go to <b>Code Snippets</b> then <b>Headers &amp; Footers</b>."],[w[4],"Paste in the Footer","Click the <b>Footer</b> box and paste your code."],[w[5],"Save","Click <b>Save Changes</b>. You’re live."]];
document.querySelectorAll(".blog-video video").forEach(function(v){["src","poster","data-src"].forEach(function(a){var x=v.getAttribute(a);if(!x)return;var y=x.replace(/(-m)?\.(mp4|jpg)$/,CUT+".$2");if(y!==x)v.setAttribute(a,y)})})}
pickCut();NAR.addEventListener("change",function(){pickCut();setMode(mode,plat)});
/* jump to a time; if the host restarts the file instead of jumping, keep the whole video in memory and jump in that */
var jumpNo=0,whole=0;
function seekTo(t,go){if(!V.duration)return;var no=++jumpNo,s=V.src,at=function(){V.currentTime=t;if(go||!V.paused)V.play().catch(function(){})};
if(s.slice(0,5)=="blob:")return at();if(!whole)at();
setTimeout(function(){if(no!==jumpNo||V.src!==s||!whole&&V.currentTime>=t-1)return;whole=1;fetch(s).then(function(r){return r.blob()}).then(function(b){if(no!==jumpNo||V.src!==s)return;var u=URL.createObjectURL(b),off=function(){V.removeEventListener("error",bad);V.removeEventListener("loadedmetadata",ok)},bad=function(){off();V.src=s;V.play().catch(function(){})},ok=function(){off();V.playbackRate=rate;V.currentTime=t;V.play().catch(function(){})};V.addEventListener("error",bad);V.addEventListener("loadedmetadata",ok);V.src=u}).catch(function(){})},whole?0:350)}
var mode="demo",plat="wordpress",cs=[],ci=-1;
function strip(s){return s.replace(/<[^>]+>/g,"")}
function load(src,poster,h,steps){var play=!V.paused;V.src=src;if(poster)V.poster=poster;else V.removeAttribute("poster");V.load();V.playbackRate=rate;document.getElementById("pst-h").textContent=h;cs=steps;ci=-1;
 STEPS.innerHTML=steps.map(function(s,i){return'<li><button type="button" data-i="'+i+'"><strong>'+s[1]+'</strong>'+s[2]+'</button></li>'}).join("");
 [].forEach.call(STEPS.querySelectorAll("button"),function(b){b.addEventListener("click",function(){seekTo(cs[+b.dataset.i][0]+.01,1)})});
 upd();if(!RM&&inview)V.play().catch(function(){})}
function curSteps(){if(mode=="demo")return null}
function setMode(m,p){mode=m;document.querySelectorAll(".hv-seg button").forEach(function(b){b.setAttribute("aria-selected",b.dataset.mode==m)});PLAT.hidden=m!="install";
 if(m=="demo")load(DEMO.src,DEMO.poster,DEMO.h,DEMO.steps);
 else{plat=p||plat;var o=PL.filter(function(x){return x.key==plat})[0];document.querySelectorAll("#plat button").forEach(function(b){b.setAttribute("aria-selected",b.dataset.k==plat)});
  var st=plat=="wordpress"?WP:o.steps.map(function(s,i){var parts=strip(s);return[PT[plat][i],parts.split(/[.,]/)[0].slice(0,46),s]});
  load("/v3/video/fise-install-"+plat+CUT+".mp4","/v3/video/fise-install-"+plat+CUT+".jpg","Install on "+o.name,st)}}
PLAT.innerHTML=PL.map(function(p){return'<button role="tab" type="button" data-k="'+p.key+'" aria-selected="false"><svg viewBox="0 0 24 24"><path fill="'+(p.key=="squarespace"?"#111":p.color)+'" d="'+p.path+'"/></svg>'+p.name+'</button>'}).join("");
document.querySelectorAll(".hv-seg button").forEach(function(b){b.addEventListener("click",function(){setMode(b.dataset.mode)})});
[].forEach.call(PLAT.children,function(b){b.addEventListener("click",function(){setMode("install",b.dataset.k)})});
function fmt(s){s=Math.max(0,s||0);return Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0")}
var seek=document.getElementById("seek"),seeking=false;
function upd(){var d=V.duration||0,c=V.currentTime||0;if(!seeking)seek.value=d?c/d*1000:0;document.getElementById("tm").textContent=fmt(c);document.getElementById("td").textContent=fmt(d);
 var k=-1;for(var i=0;i<cs.length;i++)if(c>=cs[i][0]-.0001)k=i;if(!d)k=0;
 if(k!==ci){ci=k;[].forEach.call(STEPS.querySelectorAll("button"),function(b,i){b.classList.toggle("hv-on",i==k)});if(k>=0){HINT.style.display="";HINT.className="hv-hint";void HINT.offsetWidth;HINT.innerHTML="<em>Step "+(k+1)+"</em>"+cs[k][2]}}}
V.addEventListener("timeupdate",upd);V.addEventListener("loadedmetadata",upd);
V.addEventListener("ended",function(){if(mode=="demo"||true){V.currentTime=0;if(!RM)V.play().catch(function(){})}});
seek.addEventListener("input",function(){seeking=true;});seek.addEventListener("change",function(){seeking=false;seekTo(seek.value/1000*V.duration)});
var ppi=document.getElementById("ppi");
function icons(){ppi.innerHTML=V.paused?'<path d="M7 4l13 8-13 8z"/>':'<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>';document.getElementById("pp").setAttribute("aria-label",V.paused?"Play":"Pause")}
V.addEventListener("play",icons);V.addEventListener("pause",icons);
document.getElementById("pp").addEventListener("click",function(){V.paused?V.play().catch(function(){}):V.pause()});V.addEventListener("click",function(){V.paused?V.play().catch(function(){}):V.pause()});
var rate=1,spd=document.getElementById("spd"),spl=document.getElementById("spdl");
spl.innerHTML=[.5,.75,1,1.25,1.5,2].map(function(r){return'<li><button type="button" role="menuitemradio" aria-checked="'+(r==1)+'" data-r="'+r+'">'+r+'×</button></li>'}).join("");
document.getElementById("spdb").addEventListener("click",function(e){e.stopPropagation();spd.classList.toggle("hv-open")});
spl.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;rate=+b.dataset.r;V.playbackRate=rate;document.getElementById("spdb").textContent=rate+"×";[].forEach.call(spl.querySelectorAll("button"),function(x){x.setAttribute("aria-checked",x===b)});spd.classList.remove("hv-open")});
document.addEventListener("click",function(){spd.classList.remove("hv-open")});
V.addEventListener("loadeddata",function(){V.playbackRate=rate});
function isFs(){return document.fullscreenElement===PLY||PLY.classList.contains("hv-fs")}
function setFs(on){if(on){var p=PLY.requestFullscreen?PLY.requestFullscreen():null;if(p&&p.catch)p.catch(function(){PLY.classList.add("hv-fs")});else if(!p)PLY.classList.add("hv-fs")}else{PLY.classList.remove("hv-fs");if(document.fullscreenElement)document.exitFullscreen().catch(function(){})}}
document.getElementById("fsb").addEventListener("click",function(){setFs(!isFs())});
V.addEventListener("dblclick",function(){setFs(!isFs())});
addEventListener("keydown",function(e){if(e.key=="Escape"&&PLY.classList.contains("hv-fs"))setFs(false)});
var inview=false;
new IntersectionObserver(function(es){inview=es[0].isIntersecting;if(RM)return;if(inview)V.play().catch(function(){});else V.pause()},{threshold:.35}).observe(PLY);
setMode("demo");

})();

/* conversations info circle: smooth-scroll the explainer to the middle of the screen */
document.querySelectorAll("[data-conv-info]").forEach(function(a){a.addEventListener("click",function(e){var t=document.getElementById("conv-info");if(!t)return;e.preventDefault();var calm=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;t.scrollIntoView({behavior:calm?"auto":"smooth",block:"center"});t.focus({preventScroll:true});t.classList.remove("is-flash");void t.offsetWidth;t.classList.add("is-flash")})});

{
  /* video window */
  const label = () => { const p = $('#plat [aria-selected=true]'), inst = $('.hv-seg [data-mode=install]').getAttribute('aria-selected') === 'true'; $$('#plat button').forEach(b => { if (!inst) b.setAttribute('aria-selected', 'false'); }); const name = p?.childNodes[1]?.textContent; $('#wfile').textContent = inst ? `install-on-${p.dataset.k}` : 'fise-product-demo'; };
  $$('.hv-seg button').forEach(b => b.addEventListener('click', label));
  $$('#plat button').forEach(b => b.addEventListener('click', () => { label(); $('#win').scrollIntoView({ behavior: fise.still ? 'auto' : 'smooth' }); })); label();
}

// The house as a live 3D line drawing. Everything is one batch of lines plus one batch of invisible
// walls that hide what is behind them, so a frame is five small draws and there is nothing to download.
{
  const host = $('#s-house'), canvas = document.createElement('canvas'), pinsBox = $('#pins'), gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), { sin, cos, PI, hypot } = Math, G = { plumb: 1, elec: 2, roof: 3, solar: 4, hvac: 5, pool: 6, water: 7, ground: 8, sec: 9, pest: 10, floor: 11, paint: 12, carp: 13, lock: 14, glass: 15, garage: 16, pave: 17, garden: 18, handy: 19 };

  /* ================= the drawing. metres, z is up, the front faces -y ================= */
  const L = [], F = [], glow = []; // lines: a b weight group order   faces: triangles that hide   glow: lit windows
  const seg = (a, b, w = 1, g = 0) => { const x = (a[0] + b[0]) / 2 - 1.5, y = (a[1] + b[1]) / 2 - 2, z = (a[2] + b[2]) / 2; L.push(...a, ...b, w, g, clamp(hypot(x, y) / 26 + z / 16 + Math.random() * .12, 0, 1)); };
  const poly = (p, w = 1, g = 0, open) => p.forEach((q, i) => (i || !open) && seg(p[(i || p.length) - 1], q, w, g));
  const face = (p, to = F) => { for (let i = 2; i < p.length; i++) to.push(...p[0], ...p[i - 1], ...p[i]); };
  const box = (x0, x1, y0, y1, z0, z1, w = 1, g = 0, solid = true) => { const c = (x, y, z) => [x ? x1 : x0, y ? y1 : y0, z ? z1 : z0], q = [[c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(0, 1, 0)], [c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)]]; poly(q[0], w, g); poly(q[1], w, g); for (let i = 0; i < 4; i++) seg(q[0][i], q[1][i], w, g); if (solid) { q.forEach(f => face(f)); for (let i = 0; i < 4; i++) face([q[0][i], q[0][(i + 1) % 4], q[1][(i + 1) % 4], q[1][i]]); } };
  const ring = (c, r, u, v, w = 1, g = 0, n = 28) => poly(Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return c.map((k, j) => k + (u[j] * cos(a) + v[j] * sin(a)) * r); }), w, g);
  const tube = (a, b, r, w = 1, g = 0) => { for (const [x, y] of [[r, 0], [-r, 0], [0, r], [0, -r]]) seg([a[0] + x, a[1] + y, a[2]], [b[0] + x, b[1] + y, b[2]], w, g); };
  const mixp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const onq = (q, u, v) => mixp(mixp(q[0], q[1], u), mixp(q[3], q[2], u), v); // point inside a four-cornered panel

  // openings: frame, inner frame, panes, and a sheet of light behind them
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const win = (ax, at, a0, a1, z0, z1, n, sill = 1, dir = -1, g = 0) => { const P = (a, z, d = .02) => ax === 'x' ? [a, at + dir * d, z] : [at + dir * d, a, z], R = (i, w) => poly([P(a0 + i, z0 + i), P(a1 - i, z0 + i), P(a1 - i, z1 - i), P(a0 + i, z1 - i)], w, g); R(0, 2); R(.09, 0); for (let i = 1; i < n; i++) { const x = a0 + (a1 - a0) * i / n; seg(P(x - .04, z0 + .09), P(x - .04, z1 - .09), 1, g); seg(P(x + .04, z0 + .09), P(x + .04, z1 - .09), 0, g); }
    face([P(a0, z0), P(a1, z0), P(a1, z1), P(a0, z1)], glow); if (sill) poly([P(a0 - .1, z0, .1), P(a1 + .1, z0, .1), P(a1 + .1, z0 - .08, .1), P(a0 - .1, z0 - .08, .1)], 1); };
  const folds = (at, a0, a1, z0, z1) => { for (let x = a0; x < a1; x += .13) seg([x, at, z0], [x, at, z1], 0); };
  // a roof slope: thick slab, gutter line, tile courses laid half a tile apart
  const slope = (e0, e1, r1, r0, hide = true) => { const t = .16, up = p => [p[0], p[1], p[2] + t], top = [e0, e1, r1, r0].map(up), bot = [e0, e1, r1, r0]; poly(top, 2, G.roof); poly(bot, 1, G.roof); bot.forEach((p, i) => seg(p, top[i], 1, G.roof)); if (hide) { face(top); face(bot); for (let i = 0; i < 4; i++) face([bot[i], bot[(i + 1) % 4], top[(i + 1) % 4], top[i]]); }
    const len = hypot(...e0.map((v, i) => v - e1[i])), h = hypot(...e0.map((v, i) => v - r0[i])), R = Math.round(h / .36), C = Math.round(len / .52);
    for (let r = 0; r < R; r++) { if (r) seg(onq(top, 0, r / R), onq(top, 1, r / R), 0, G.roof); for (let c = 0; c < C; c++) { const u = (c + (r % 2 ? .5 : 0)) / C; if (u > 0) seg(onq(top, u, r / R), onq(top, u, (r + 1) / R), 0, G.roof); } } return top; };

  /* --- left wing: gable with the big sliding doors --- */
  const a0 = -8.4, a1 = -2, am = -5.2, aD = 10, aE = 3, aR = 6.1; { const f = y => [[a0, y, 0], [a1, y, 0], [a1, y, aE], [am, y, aR], [a0, y, aE]], p = f(0), q = f(aD); poly(p, 2); poly(q, 1); p.forEach((k, i) => seg(k, q[i], 1)); face(p); face(q); p.forEach((k, i) => face([k, p[(i + 1) % 5], q[(i + 1) % 5], q[i]])); }
  for (const s of [-1, 1]) { const e = 3.55, z = aR - e * .97, x = am + s * e; slope([x, -.45, z], [x, aD + .45, z], [am, aD + .45, aR + .02], [am, -.45, aR + .02]); tube([am + s * 3.27, -.06, 0], [am + s * 3.27, -.06, 2.8], .04, 0); }
  win('x', 0, a0 + .75, a1 - .75, .04, 2.65, 4, 0); folds(-.03, a0 + .86, a0 + 1.75, .13, 2.56); folds(-.03, a1 - 1.75, a1 - .86, .13, 2.56); win('x', 0, am - 1.15, am + 1.15, 3.25, 4.75, 3, 1, -1, G.glass); win('y', a0, 1.5, 4.5, .9, 2.4, 3); win('y', a0, 6.2, 8.4, .9, 2.4, 2); win('x', aD, am - 1.8, am + 1.8, .9, 2.4, 3, 1, 1);
  /* --- entrance: stone wall, timber door, flat roof on a post --- */
  box(a1, 2.2, 1.9, 9, 0, 3, 1); box(a1, 2.32, .15, 9, 3, 3.24, 2, G.roof); tube([1.95, .35, 0], [1.95, .35, 3], .05, 1);
  { const y = 1.87; for (let r = 0, z = 0; z < 2.95; r++, z += .2) { const free = (a, b) => (a >= 1.8 || a >= -.15 && b <= .4 || b <= -1.55 || z < .75 || z > 2.5) && !(b > -1.5 && a < -.2 && z < 2.45); for (let x = -2 + (r % 2) * .22; x < 2.15; x += .46) { const b = Math.min(2.2, x + .46); if (free(x, b)) { seg([x, y, z], [b, y, z], 0); seg([b, y, z], [b, y, Math.min(3, z + .2)], 0); } } }
    poly([[-1.5, y, 0], [-.2, y, 0], [-.2, y, 2.45], [-1.5, y, 2.45]], 2, G.carp); for (let x = -1.35; x < -.25; x += .16) seg([x, y - .01, .05], [x, y - .01, 2.4], 0, G.carp); poly([[-.42, y - .05, .7], [-.36, y - .05, .7], [-.36, y - .05, 1.8], [-.42, y - .05, 1.8]], 1, G.carp); win('x', 1.9, .45, 1.75, .9, 2.45, 2, 1, -1, G.glass); box(a1, 2.3, -.1, 1.9, -.1, 0, 0, 0, false); }
  /* --- right wing: kitchen, garage, long roof --- */
  const b0 = 2.2, b1 = 12.4, y0 = .7, y1 = 8.7, ym = 4.7, bE = 2.95, bR = 5.35; { const f = x => [[x, y0, 0], [x, y1, 0], [x, y1, bE], [x, ym, bR], [x, y0, bE]], p = f(b0), q = f(b1); poly(p, 1); poly(q, 2); p.forEach((k, i) => seg(k, q[i], i === 3 ? 0 : 1)); face(p); face(q); p.forEach((k, i) => face([k, p[(i + 1) % 5], q[(i + 1) % 5], q[i]])); }
  let front; for (const s of [-1, 1]) { const e = 4.35, z = bR - e * .6, y = ym + s * e, t = slope([b0 - .06, y, z], [b1 + .4, y, z], [b1 + .4, ym, bR + .02], [b0 - .06, ym, bR + .02]); if (s < 0) front = t; }
  win('x', y0, 3, 5.4, .9, 2.35, 3, 1, -1, G.glass); folds(y0 - .03, 3.1, 3.6, 1, 2.26); folds(y0 - .03, 4.85, 5.35, 1, 2.26); win('y', b1, 2.2, 3.6, 1.2, 2.2, 2, 1, 1); win('y', b1, 5.4, 7.4, .9, 2.3, 2, 1, 1); win('x', y1, 4, 6, .9, 2.3, 2, 1, 1); win('x', y1, 8, 11, .9, 2.3, 3, 1, 1);
  { const y = y0 - .02; poly([[7.4, y, 0], [11.9, y, 0], [11.9, y, 2.35], [7.4, y, 2.35]], 2, G.garage); for (let z = .335; z < 2.3; z += .335) { seg([7.4, y, z], [11.9, y, z], 1, G.garage); seg([7.4, y, z + .03], [11.9, y, z + .03], 0, G.garage); } for (let x = 8.5; x < 11.8; x += 1.13) seg([x, y, 0], [x, y, 2.35], 0, G.garage); }
  tube([b1 - .15, y0 - .06, 0], [b1 - .15, y0 - .06, 2.75], .04, 0); tube([b0 + .2, y0 - .06, 0], [b0 + .2, y0 - .06, 2.75], .04, 0);
  /* --- on the roof: solar panels, geyser and its collector --- */
  const LEN = b1 - b0 + .46, onr = (x, v, up) => { const p = onq(front, (x - b0 + .06) / LEN, v); return [p[0], p[1] - up * .515, p[2] + up * .857]; };
  const plate = (x0, x1, v0, v1, g, nx, ny) => { const f = u => [onr(x0, v0, u), onr(x1, v0, u), onr(x1, v1, u), onr(x0, v1, u)], t = f(.17), b = f(.11); poly(t, 2, g); poly(b, 0, g); t.forEach((p, i) => seg(p, b[i], 1, g)); face(t); for (let i = 1; i < nx; i++) seg(onq(t, i / nx, 0), onq(t, i / nx, 1), 0, g); for (let i = 1; i < ny; i++) seg(onq(t, 0, i / ny), onq(t, 1, i / ny), 0, g); };
  for (const v of [.13, .51]) for (let i = 0; i < 6; i++) plate(5.6 + i * 1.08, 6.63 + i * 1.08, v, v + .35, G.solar, 6, 10);
  plate(2.75, 4.75, .14, .46, G.plumb, 12, 1); { const c = onr(3.75, .66, .46); for (const x of [2.7, 2.78, 3.2, 4.3, 4.72, 4.8]) ring([x, c[1], c[2]], x < 2.75 || x > 4.75 ? .22 : .28, Y, Z, x === 2.78 || x === 4.72 ? 2 : 0, G.plumb); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; seg([2.78, c[1] + cos(a) * .28, c[2] + sin(a) * .28], [4.72, c[1] + cos(a) * .28, c[2] + sin(a) * .28], i % 3 ? 0 : 1, G.plumb); } const h = Array.from({ length: 12 }, (_, i) => [c[1] + cos(i / 6 * PI) * .27, c[2] + sin(i / 6 * PI) * .27]); for (const x of [2.72, 4.78]) face(h.map(p => [x, ...p])); h.forEach((p, i) => { const q = h[(i + 1) % 12]; face([[2.72, ...p], [4.78, ...p], [4.78, ...q], [2.72, ...q]]); });
    for (const x of [3, 4.5]) poly([onr(x, .56, .02), [x, c[1] - .16, c[2] - .22], [x, c[1] + .16, c[2] - .22], onr(x, .76, .02)], 1, G.plumb, 1); const p = [[4.8, c[1], c[2]], [5.02, c[1], c[2]], onr(5.02, .16, .16), onr(4.76, .16, .16)]; poly(p, 2, G.plumb, 1); }
  /* --- on the wall: aircon, distribution box, lamps --- */
  { const y = y0 - .42; box(5.52, 6.34, y, y0 - .06, .62, 1.3, 2, G.hvac); for (const r of [.27, .2, .13, .05]) ring([5.84, y - .01, .96], r, X, Z, r > .25 ? 2 : 0, G.hvac); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; seg([5.84 + cos(a) * .05, y - .01, .96 + sin(a) * .05], [5.84 + cos(a + .5) * .26, y - .01, .96 + sin(a + .5) * .26], 0, G.hvac); } for (let z = .74; z < 1.25; z += .07) seg([6.16, y - .01, z], [6.29, y - .01, z], 0, G.hvac); for (const x of [5.6, 6.25]) poly([[x, y0, .3], [x, y0, .6], [x, y, .6], [x, y0, .3]], 1, G.hvac, 1); tube([6.44, y0 - .06, .8], [6.44, y0 - .06, 2.7], .03, 0, G.hvac);
    box(6.66, 7.02, y0 - .16, y0, .95, 1.5, 2, G.elec); poly([[6.71, y0 - .17, 1], [6.97, y0 - .17, 1], [6.97, y0 - .17, 1.45], [6.71, y0 - .17, 1.45]], 0, G.elec); for (let i = 0; i < 5; i++) box(6.74 + i * .045, 6.77 + i * .045, y0 - .18, y0 - .17, 1.2, 1.3, 0, G.elec, false); tube([6.84, y0 - .06, 1.5], [6.84, y0 - .06, 2.75], .025, 1, G.elec); seg([6.84, y0 - .06, .95], [6.84, y0 - .06, 0], 1, G.elec);
    for (const [x, w] of [[a0 + .37, 0], [a1 - .37, 0], [7.2, y0], [12.15, y0]]) { box(x - .05, x + .05, w - .14, w, 1.9, 2.14, 1, G.elec); for (const s of [-1, 1]) { seg([x, w - .07, 2.02 + s * .14], [x - .22, w - .05, 2.02 + s * .62], 0, G.elec); seg([x, w - .07, 2.02 + s * .14], [x + .22, w - .05, 2.02 + s * .62], 0, G.elec); } } }
  /* --- trades at work: cladding and ladder, camera and siren, door lock, toolbox, ants heading for the kitchen --- */
  for (let z = 3.2; z < 5.9; z += .21) { const hw = (aR - z) / (aR - aE) * 3.2, y = -.02; if (z < 4.9) { seg([am - hw, y, z], [am - 1.3, y, z], 0, G.paint); seg([am + 1.3, y, z], [am + hw, y, z], 0, G.paint); } else seg([am - hw, y, z], [am + hw, y, z], 0, G.paint); }
  { const x0 = a0 + .1, x1 = a0 + .58, P = k => [-.95 + .9 * k, 2.95 * k]; for (const x of [x0, x1]) { seg([x, ...P(0)], [x, ...P(1)], 2, G.paint); seg([x + .04, ...P(0)], [x + .04, ...P(1)], 0, G.paint); } for (let k = .08; k < 1; k += .1) seg([x0, ...P(k)], [x1, ...P(k)], 1, G.paint);
    const c = [a0 + .95, -.75]; ring([...c, .02], .14, X, Y, 1, G.paint, 14); ring([...c, .3], .17, X, Y, 2, G.paint, 14); for (let i = 0; i < 4; i++) { const a = i * PI / 2; seg([c[0] + cos(a) * .14, c[1] + sin(a) * .14, .02], [c[0] + cos(a) * .17, c[1] + sin(a) * .17, .3], 1, G.paint); } seg([c[0] + .1, c[1], .1], [c[0] + .3, c[1] + .3, 1.1], 1, G.paint); box(c[0] + .15, c[0] + .45, c[1] + .27, c[1] + .36, 1.1, 1.2, 1, G.paint, false); }
  { const x = -1.72, y = .02, z = 2.8; box(x - .09, x + .09, y - .5, y - .05, z - .09, z + .09, 2, G.sec); ring([x, y - .51, z], .065, X, Z, 1, G.sec, 14); ring([x, y - .51, z], .03, X, Z, 0, G.sec, 8); poly([[x, y - .2, z + .09], [x, y - .1, z + .2], [x, y + .13, z + .2]], 2, G.sec, 1); for (const [u, v] of [[-1.3, -2.6], [1.3, -2.6], [1, -1.1], [-1, -1.1]]) seg([x, y - .52, z], [x + u, y + v - .4, 0], 0, G.sec); poly([[x - 1.3, y - 3, 0], [x + 1.3, y - 3, 0], [x + 1, y - 1.5, 0], [x - 1, y - 1.5, 0]], 0, G.sec);
    const w = y0; box(7.02, 7.34, w - .13, w, 2.42, 2.78, 1, G.sec, false); ring([7.18, w - .14, 2.6], .09, X, Z, 1, G.sec, 14); for (const k of [-.05, 0, .05]) seg([7.1, w - .14, 2.48 + k * .4], [7.26, w - .14, 2.48 + k * .4], 0, G.sec); }
  { const y = -.07; for (const x of [am - .1, am + .1]) poly([[x - .025, y, .8], [x + .025, y, .8], [x + .025, y, 1.45], [x - .025, y, 1.45]], 1, G.lock); box(am - .14, am + .14, y - .05, y, 1.02, 1.22, 2, G.lock, false); ring([am, y - .06, 1.13], .035, X, Z, 1, G.lock, 10); seg([am, y - .06, 1.1], [am, y - .06, 1.05], 1, G.lock); }
  { const x = .75, y = .55; box(x, x + .72, y, y + .32, 0, .28, 2, G.handy); seg([x, y, .2], [x + .72, y, .2], 0, G.handy); poly([[x + .16, y + .16, .28], [x + .16, y + .16, .46], [x + .56, y + .16, .46], [x + .56, y + .16, .28]], 2, G.handy, 1); seg([x + .1, y - .2, .02], [x + .55, y - .32, .02], 2, G.handy); box(x + .5, x + .62, y - .42, y - .2, 0, .09, 1, G.handy, false); }
  for (let i = 0; i < 7; i++) { const k = i / 6, x = 6 - 3.1 * k, y = -3 + 2 * k + sin(i * 1.7) * .16, a = 2.57 + cos(i * 1.7) * .25, f = (u, v, z = .07) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a), z], el = (u, r, q) => poly(Array.from({ length: 9 }, (_, n) => f(u + cos(n / 9 * PI * 2) * r, sin(n / 9 * PI * 2) * q)), 1, G.pest); el(-.13, .1, .07); el(.01, .05, .04); el(.11, .055, .05); for (const s of [-1, 1]) { for (const u of [-.03, .01, .05]) poly([f(u, s * .03), f(u * 2.4, s * .1, .1), f(u * 3.4, s * .17, 0)], 0, G.pest, 1); seg(f(.15, s * .02), f(.24, s * .07, .1), 0, G.pest); } }
  /* --- outside: deck, furniture, pool, drive, walls, lights --- */
  box(a0 - .3, a1 + .1, -3.95, 0, -.12, 0, 1, G.floor, false); for (let y = -3.7; y < -.1; y += .25) seg([a0 - .3, y, 0], [a1 + .1, y, 0], 0, G.floor);
  ring([-6.3, -1.9, .72], .38, X, Y, 1); ring([-6.3, -1.9, .7], .35, X, Y, 0); for (const a of [.8, 2.9, 5]) seg([-6.3, -1.9, .7], [-6.3 + cos(a) * .3, -1.9 + sin(a) * .3, 0], 1);
  const chair = (x, y, r) => { const p = (u, v, z) => [x + u * cos(r) - v * sin(r), y + u * sin(r) + v * cos(r), z]; poly([p(-.24, -.24, .45), p(.24, -.24, .45), p(.24, .24, .45), p(-.24, .24, .45)], 1); poly([p(-.24, .24, .45), p(-.24, .32, .88), p(.24, .32, .88), p(.24, .24, .45)], 1, 0, 1); for (const k of [.56, .67, .78]) seg(p(-.24, .24 + (k - .45) * .19, k), p(.24, .24 + (k - .45) * .19, k), 0); for (const u of [-.24, .24]) for (const v of [-.24, .24]) seg(p(u, v, 0), p(u, v, .45), 1); }; chair(-7.1, -2, 1.5); chair(-5.45, -2.05, -1.6);
  const P0 = -8, P1 = -1.8, Q0 = -8.4, Q1 = -4.6; for (const [d, z, w] of [[.4, 0, 2], [.4, -.1, 0], [0, 0, 2], [0, -1.3, 1]]) poly([[P0 - d, Q0 - d, z], [P1 + d, Q0 - d, z], [P1 + d, Q1 + d, z], [P0 - d, Q1 + d, z]], w, G.pool); for (const x of [P0, P1]) for (const y of [Q0, Q1]) seg([x, y, 0], [x, y, -1.3], 1, G.pool); for (let i = 0; i < 3; i++) box(P0, P0 + 1.1 - i * .3, Q1 - 1.4, Q1, -1.2 + i * .35, -.85 + i * .35, 0, G.pool, false);
  for (let j = 1; j < 15; j++) { const y = Q0 + (Q1 - Q0) * j / 15; for (let i = 0; i < 26; i++) seg([P0 + (P1 - P0) * i / 26, y, -.16], [P0 + (P1 - P0) * (i + 1) / 26, y, -.16], 0, G.water); }
  for (const y of [-7.4, -5.9]) { const c = -10.6; poly([[c - 1, y - .33, .32], [c + .4, y - .33, .32], [c + .4, y + .33, .32], [c - 1, y + .33, .32]], 1); poly([[c - 1, y - .33, .32], [c - 1.55, y - .33, .85], [c - 1.55, y + .33, .85], [c - 1, y + .33, .32]], 1, 0, 1); for (let x = c - .8; x < c + .4; x += .2) seg([x, y - .33, .32], [x, y + .33, .32], 0); for (const x of [c - .9, c + .3]) for (const k of [-.3, .3]) seg([x, y + k, 0], [x, y + k, .32], 1); }
  for (let i = 0; i < 6; i++) box(i - 1.4, i - .55, -1.55, -.45, -.08, 0, 1, G.pave, false);
  { const d0 = 6.6, d1 = 12.6, e = -13; seg([d0, y0, 0], [d0, e, 0], 1, G.pave); seg([d1, y0, 0], [d1, e, 0], 1, G.pave); seg([d0 - .15, y0, 0], [d0 - .15, e, 0], 0, G.pave); seg([d1 + .15, y0, 0], [d1 + .15, e, 0], 0, G.pave); for (let r = 0, y = y0; y > e; r++, y -= .5) { seg([d0, y, 0], [d1, y, 0], 0, G.pave); for (let x = d0 + (r % 2 ? .5 : 1); x < d1; x += 1) seg([x, y, 0], [x, y - .5, 0], 0, G.pave); } }
  for (const [x0, x1, u0, u1] of [[-15, -14.8, -9, 14], [16.6, 16.8, -9, 14], [-15, 16.8, 14, 14.2]]) { box(x0, x1, u0, u1, 0, 1.9, 1, 0, false); const lx = x1 - x0 > 1; for (let k = (lx ? x0 : u0) + 2.9; k < (lx ? x1 : u1); k += 2.9) lx ? seg([k, u0, 0], [k, u0, 1.9], 0) : seg([x0 < 0 ? x1 : x0, k, 0], [x0 < 0 ? x1 : x0, k, 1.9], 0); }
  for (const [x, y] of [[-10.4, -3.9], [-1, -3.4], [3, -3.4], [6.2, -4.5], [6.2, -9]]) { tube([x, y, 0], [x, y, .55], .04, 1, G.elec); ring([x, y, .55], .07, X, Y, 1, G.elec, 10); ring([x, y, .42], .07, X, Y, 0, G.elec, 10); }
  /* --- planting: faceted crowns on forked trunks, tufts in the beds --- */
  const gold = (1 + 5 ** .5) / 2, IV = [[-1, gold, 0], [1, gold, 0], [-1, -gold, 0], [1, -gold, 0], [0, -1, gold], [0, 1, gold], [0, -1, -gold], [0, 1, -gold], [gold, 0, -1], [gold, 0, 1], [-gold, 0, -1], [-gold, 0, 1]], IF = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647, nrm = p => { const l = hypot(...p); return p.map(v => v / l); };
  const crown = (c, r, g = 0) => { const seen = {}, jit = {}, pt = p => { const k = p.map(v => v.toFixed(3)).join(); return jit[k] ||= (m => p.map((v, i) => c[i] + v * r * m * (i === 2 ? .82 : 1)))(.86 + rnd() * .26); }; for (const f of IF) { const v = f.map(i => nrm(IV[i])), m = [0, 1, 2].map(i => nrm(mixp(v[i], v[(i + 1) % 3], .5))); for (const t of [[v[0], m[0], m[2]], [v[1], m[1], m[0]], [v[2], m[2], m[1]], m]) { const q = t.map(pt); face(q); q.forEach((p, i) => { const o = q[(i + 1) % 3], k = [p, o].map(z => z.map(n => n.toFixed(3)).join()).sort().join('|'); if (!seen[k]) { seen[k] = 1; seg(p, o, .4, g); } }); } } };
  const tree = (x, y, h, r) => { const f = h - r * .9; for (const [u, v] of [[-.16, 0], [.16, 0], [0, .16]]) seg([x + u, y + v, 0], [x + u * .5, y + v * .5, f], 1, G.garden); for (const [u, v] of [[-.6, .1], [.55, -.2], [.1, .5]]) seg([x, y, f * .72], [x + u * r, y + v * r, h - r * .35], 1, G.garden); crown([x, y, h], r, G.garden); crown([x + r * .8, y - r * .25, h - r * .5], r * .62, G.garden); crown([x - r * .75, y + r * .2, h - r * .4], r * .66, G.garden); };
  tree(-12.2, 8.5, 5.9, 2); tree(15, 9.8, 5.6, 1.9); tree(.3, 12.4, 6.3, 1.9); tree(-12.6, -2.4, 3.3, 1.1); tree(14.9, .4, 3.5, 1.15);
  for (const [x, y, r] of [[2.9, .05, .34], [3.6, 0, .28], [4.3, .05, .36], [5, 0, .28], [13.4, -3, .45], [13.5, -5, .38], [13.4, 2.6, .5], [-9.2, 1, .45], [-9.3, 2.4, .36], [-9.2, 5, .5]]) crown([x, y, r * .7], r, G.garden);
  for (let i = 0; i < 90; i++) { const [x, y] = i % 3 ? [rnd() * 7 - .6, -2.2 - rnd() * 8] : [-14 + rnd() * 4, -9 + rnd() * 9]; for (const d of [-.09, 0, .1]) seg([x, y, 0], [x + d, y + d * .4, .1 + rnd() * .12], 0, G.garden); }
  for (let i = -20; i <= 20; i += 2) for (let j = -18; j < 18; j += 2) { seg([i, j, -.12], [i, j + 2, -.12], 0, G.ground); seg([j, i, -.12], [j + 2, i, -.12], 0, G.ground); }

  if (gl) {
    host.append(canvas);
    /* ================= drawing it ================= */
    const HEAD = '#version 300 es\nprecision highp float;uniform mat4 VP;uniform vec3 eye;uniform vec2 px;uniform float t,rev,dpr;uniform float hot,mute;uniform vec3 ink,acc;uniform vec2 mouse;uniform float ghost;\n';
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, HEAD + s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); } return { p, u }; };
    const line = prog(`layout(location=0)in vec2 q;layout(location=1)in vec3 a;layout(location=2)in vec3 b;layout(location=3)in vec3 k;out float e,al,hi,wd;out vec3 col;
vec3 wave(vec3 p){if(k.y==7.)p.z+=(sin(p.x*2.3+t*1.5)+sin(p.y*2.9-t*1.1+p.x*.8))*.035;return p;}
void main(){float r=clamp(rev*1.7-k.z,0.,.7)/.7;vec3 A=wave(a),B=mix(A,wave(b),r);
 vec4 u=VP*vec4(A+normalize(eye-A)*.05,1.),v=VP*vec4(B+normalize(eye-B)*.05,1.);if(u.w<.4)u=mix(u,v,(.4-u.w)/(v.w-u.w));if(v.w<.4)v=mix(v,u,(.4-v.w)/(u.w-v.w));
 vec2 d=(v.xy/v.w-u.xy/u.w)*px;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vec4 c=q.x<.5?u:v;vec3 P=q.x<.5?A:B;
 bool on=hot>.5&&(k.y==hot||(hot==6.&&k.y==7.));float far=smoothstep(52.,22.,c.w);
 wd=(k.x<.5?.9:k.x<1.5?1.4:2.)*dpr*(on?1.35:1.);float W=wd*.5+1.;c.xy+=(vec2(-d.y,d.x)*q.y+d*(q.x*2.-1.)*.5)*W*2./px*c.w;gl_Position=c;e=q.y*W;
 float ring=length(P.xy-vec2(1.5,2.))-mod(t*7.,46.);float sweep=exp(-ring*ring*.35);
 al=(k.x<.3?.42:k.x<.5?.40:k.x<1.5?.86:1.)*mix(.35,1.,far);if(k.y==8.)al=.26*smoothstep(21.,4.,length(P.xy-vec2(1.,-1.)));if(k.y==7.)al=.55;
 al+=sweep*(k.x<.5?.22:.12);al*=step(.001,r);if(hot>.5&&!on)al*=mute;hi=on?1.:0.;
 col=on?acc:mix(ink,acc,clamp(sweep*.7+(k.y==7.?.75:0.),0.,1.));if(on)al=min(1.,al*1.9);if(ghost>0.)al=(k.x>.9&&k.y!=8.)?.045:0.;}`,
      `in float e,al,hi,wd;in vec3 col;out vec4 o;void main(){float s=distance(gl_FragCoord.xy,mouse)/dpr;float lamp=exp(-s*s/26000.);float A=al*(ghost>0.?1.+lamp*2.:1.+lamp*1.1)*clamp(wd*.5+.5-abs(e),0.,1.);A=min(A,1.);vec3 c=mix(col,vec3(1.),lamp*.35*(1.-hi));o=vec4(c*A,A);}`);
    const wall = prog('layout(location=0)in vec3 a;out float h;void main(){h=a.z;gl_Position=VP*vec4(a,1.);}', 'uniform vec4 fill;in float h;out vec4 o;void main(){o=fill*mix(1.25,.35,fract(h/3.2));}');
    const vao = (data, inst) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); if (inst) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); if (inst) for (let i = 1; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, (i - 1) * 12); gl.vertexAttribDivisor(i, 1); } else { gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); } return v; };
    const vL = vao(L, true), nL = L.length / 9, vF = vao(F), nF = F.length / 3, vG = vao(glow), nG = glow.length / 3;
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

    /* ================= view ================= */
    const stops = { plumb: [[3.75, 2.2, 4.9], -.3, .36, .5], elec: [[6.8, .5, 1.6], -.2, .1, .42], roof: [[-3.6, 2, 5], .5, .42, .62], solar: [[8.6, 2.6, 4.5], -.35, .5, .52], hvac: [[5.9, .3, 1.1], -.45, .12, .4], pool: [[-4.9, -5.6, .1], -.35, .42, .62], sec: [[-1.6, .3, 1.7], -.38, .14, .42], pest: [[4.4, -1.8, .3], -.2, .5, .4], floor: [[-5.2, -2, .1], -.3, .42, .5], paint: [[-7.2, -.2, 2.6], -.3, .12, .5], carp: [[-.8, 1.8, 1.3], -.16, .1, .4], lock: [[-5.2, 0, 1.2], -.2, .1, .36], glass: [[4.2, .7, 1.7], -.2, .1, .42], garage: [[9.6, .7, 1.4], -.25, .14, .5], pave: [[9.4, -5, .2], -.3, .42, .66], garden: [[-11, -2, 1.6], -.3, .2, .6], handy: [[1.1, .5, .5], -.25, .3, .36] };
    // where each trade can be pointed at: the first spot also carries the pin
    const spots = { plumb: [[3.75, 2.8, 5.7], [3.75, 1.8, 4.2]], elec: [[6.84, .5, 1.5]], roof: [[-3.4, 3, 5.1], [-3.2, 6, 4.6], [-7, 2, 4.6], [0, 1.5, 3.2], [-4, 0, 5.4]], solar: [[8.8, 3, 4.9], [6.4, 1.8, 4], [11, 1.8, 4], [11, 3.4, 5], [6.4, 3.4, 5]], hvac: [[5.84, .2, 1.3]], pool: [[-4.9, -6.4, 0], [-7, -7.6, 0], [-2.8, -7.6, 0], [-7, -5.2, 0], [-2.8, -5.2, 0]], sec: [[-1.72, -.4, 2.8], [7.18, .5, 2.6]], pest: [[4.5, -1.9, .1], [5.6, -2.7, .1], [3.4, -1.3, .1]], floor: [[-3.3, -2.9, 0], [-7.4, -3.2, 0], [-5, -.9, 0]], paint: [[-8, -.5, 2.2], [-7.6, 0, 3.2], [-2.9, 0, 3.2]], carp: [[-.85, 1.8, 1.7], [-.85, 1.8, .6]], lock: [[-5.2, -.1, 1.15]], glass: [[4.2, .65, 1.6], [-5.2, 0, 4], [1.1, 1.8, 1.7]], garage: [[9.65, .6, 1.4], [8.2, .6, 1.2], [11.2, .6, 1.2]], pave: [[9.6, -4.6, 0], [8, -2, 0], [11, -2, 0], [8, -7.5, 0], [11, -7.5, 0]], garden: [[-12.6, -2.4, 3.5], [-12.2, 8.5, 6], [.3, 12.4, 6.6], [15, 9.8, 5.8], [14.9, .4, 3.7]], handy: [[1.1, .7, .4]] };
    const pins = [...pinsBox.children].map(el => ({ el, p: spots[el.dataset.id][0], w: 0 })), home = [1.6, .6, 1.5], VP = new Float32Array(16), eye = [0, 0, 0];
    let w = 1, h = 1, dpr = 1, scale = 1, wide = true, run = false, seen = false, last = 0, slow = 0, clock = 0, rev = fise.still ? 2 : 0, yaw = -.95, yawV = 0, wantYaw = null, pitch = .26, wantPitch = .26, zoom = 1.12, tg = [...home], job = null, hot = 0, drag = null, mx = 0, my = 0, smx = 0, mouse = [-9999, -9999], base = 60, sx = 0, sy = 0, idle = 0, snap = false, lock = false;
    let keep = []; const clear = () => { const b = host.getBoundingClientRect(); keep = ['.hero h1', '.hero .hv-sub', '.hv-hero-ctas', '.hero .copy>.hv-note', '.clock', '.botbox', '.svc', '.botbox .hv-c1', '.botbox .hv-c2'].map(q => $(q)).filter(e => e && e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return [r.left - b.left - 16, r.top - b.top - 16, r.right - b.left + 16, r.bottom - b.top + 16]; }); }; setTimeout(() => clear(), 400); setTimeout(() => clear(), 2500);
    const size = () => { clear(); w = host.clientWidth; h = host.clientHeight; wide = innerWidth > 1020; dpr = Math.min(devicePixelRatio || 1, 2) * scale; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); sx = wide ? -.215 : 0; sy = wide ? -.4 : -.12; const need = wide ? 36.5 : 25.5; base = Math.max(need / (w / h) / (wide ? .92 : 1), wide ? 16.5 : 12) / (2 * Math.tan(.2)); if (wide) { const n = $('.hero .copy>.hv-note').getBoundingClientRect().bottom - host.getBoundingClientRect().top; base *= Math.max(1, (.475 * h / Math.max(200, h - n)) ** 2.4); } wake(); };
    new ResizeObserver(size).observe(host);
    const camera = () => { const D = base * zoom, y = yaw + smx * .07, cp = cos(pitch), f0 = [sin(y) * cp, -cos(y) * cp, sin(pitch)]; for (let i = 0; i < 3; i++) eye[i] = tg[i] + f0[i] * D; const r = [cos(y), sin(y), 0], u = [-sin(y) * sin(pitch), cos(y) * sin(pitch), cp], f = 1 / Math.tan(.2), a = f * h / w, n = Math.max(.5, D - 40), q = D + 60, A = -(q + n) / (q - n), B = -2 * q * n / (q - n), k = job ? .55 : 1, ox = sx * (job && wide ? .9 : k), oy = sy * (job && wide ? 1.05 : 1);
      const e = v => -(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]), er = e(r), eu = e(u), eb = e(f0); for (let i = 0; i < 3; i++) { VP[i * 4] = a * r[i] - offx * f0[i]; VP[i * 4 + 1] = f * u[i] - offy * f0[i]; VP[i * 4 + 2] = A * f0[i]; VP[i * 4 + 3] = -f0[i]; } VP[12] = a * er - offx * eb; VP[13] = f * eu - offy * eb; VP[14] = A * eb + B; VP[15] = -eb; wantOx = ox; wantOy = oy; };
    let offx = 0, offy = 0, wantOx = 0, wantOy = 0, first = true;
    const P = [0, 0], project = p => { const c = i => VP[i] * p[0] + VP[i + 4] * p[1] + VP[i + 8] * p[2] + VP[i + 12], q = c(3); P[0] = (c(0) / q * .5 + .5) * w; P[1] = (.5 - c(1) / q * .5) * h; };
    const cN = [214, 226, 255], cD = [255, 255, 255];
    function draw(now) {
      run = false; if (!seen || document.hidden) return; const gap = now - last, dt = Math.min(.05, gap / 1000 || .016); if (last && gap < 120) { slow = slow * .95 + gap * .05; if (slow > 24 && scale > .75 && !lock) { scale -= .15; slow = 12; size(); } } last = now;
      const e = k => fise.still || snap ? 1 : 1 - Math.exp(-k * dt); if (!fise.still) { clock += dt; rev = Math.min(1.1, rev + dt * .42); }
      if (!drag) { yaw += yawV * dt; yawV *= Math.exp(-2.6 * dt); if (wantYaw !== null) yaw += (wantYaw - yaw) * e(2.4); else if (!fise.touched && !fise.still) { idle += dt; yaw += (-.42 + sin(idle * .16) * .5 - yaw) * e(.9); } }
      if (fise.still && first) yaw = -.42; const s = job && stops[job], to = s ? s[0] : home; pitch += ((s ? s[2] : wantPitch - my * .03) - pitch) * e(3); zoom += ((s ? s[3] : 1) - zoom) * e(2.4); for (let i = 0; i < 3; i++) tg[i] += (to[i] - tg[i]) * e(2.6); smx += (mx - smx) * e(4);
      camera(); offx += (wantOx - offx) * (first ? 1 : e(2.6)); offy += (wantOy - offy) * (first ? 1 : e(2.6)); if (first || fise.still) camera(); first = snap = false;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const night = 1 - fise.day, ink = cN.map((v, i) => (v + (cD[i] - v) * fise.day) / 255);
      gl.useProgram(wall.p); gl.uniformMatrix4fv(wall.u.VP, false, VP); gl.colorMask(false, false, false, false); gl.uniform4f(wall.u.fill, 0, 0, 0, 0); gl.bindVertexArray(vF); gl.drawArrays(gl.TRIANGLES, 0, nF); gl.colorMask(true, true, true, true); gl.depthMask(false);
      const g = clamp(rev * 2 - 1, 0, 1) * (.03 + night * .5) * (job ? .5 : 1); gl.uniform4f(wall.u.fill, 1 * g, .66 * g, .3 * g, g * .5); gl.bindVertexArray(vG); gl.drawArrays(gl.TRIANGLES, 0, nG);
      const u = line.u; gl.useProgram(line.p); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform3fv(u.eye, eye); gl.uniform2f(u.px, canvas.width, canvas.height); gl.uniform1f(u.t, clock); gl.uniform1f(u.rev, rev); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.hot, hot); gl.uniform1f(u.mute, .45); gl.uniform3fv(u.ink, ink); gl.uniform3f(u.acc, .43, .66, 1); gl.uniform2f(u.mouse, mouse[0] * dpr, (h - mouse[1]) * dpr); gl.bindVertexArray(vL);
      gl.uniform1f(u.ghost, 1); gl.depthFunc(gl.GREATER); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nL); gl.uniform1f(u.ghost, 0); gl.depthFunc(gl.LEQUAL); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nL);
      if (!host.classList.contains('on')) host.classList.add('on'); if (rev > .75) pinsBox.classList.add('on');
      const shown = []; for (const q of pins) { project(q.p); const [X, Y] = P; q.w ||= q.el.offsetWidth; let off = X < 24 || X > w - 24 || Y < 24 || Y > h - 20 || keep.some(k => X > k[0] && X < k[2] && Y > k[1] && Y < k[3]); if (!off) { const near = q.off === false ? 26 : 36; for (const o of shown) if (Math.abs(o[0] - X) < near && Math.abs(o[1] - Y) < near) { off = true; break; } } if (!off) shown.push([X, Y]); if (off !== q.off) { q.off = off; q.el.style.visibility = off ? 'hidden' : ''; } const flip = X > w * .5; if (flip !== q.flip) { q.flip = flip; q.el.classList.toggle('flip', flip); } if (!off) q.el.style.transform = `translate3d(${(flip ? X - q.w + 22 : X - 22).toFixed(1)}px,${(Y - 22).toFixed(1)}px,0)`; }
      if (!fise.still) wake();
    }
    function wake() { if (!run && seen) { run = true; requestAnimationFrame(draw); } }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = 0; wake(); }).observe(host); document.addEventListener('visibilitychange', () => { last = 0; wake(); });
    host.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, m: 0 }; yawV = 0; wantYaw = null; host.setPointerCapture(e.pointerId); wake(); };
    host.addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x, v = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(d) + Math.abs(v); if (drag.m > 6) fise.touched = true; yaw -= d * .006; yawV = -d * .3; if (e.pointerType === 'mouse' && !job) wantPitch = clamp(wantPitch + v * .003, .05, 1.2); wake(); });
    const find = (e, R) => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, d = R * R; for (const id in spots) for (const s of spots[id]) { project(s); const k = (P[0] - x) ** 2 + (P[1] - y) ** 2; if (k < d) { d = k; best = id; } } return best; };
    let over = null, tell = 0; const say = id => { clearTimeout(tell); if (id) tell = setTimeout(() => fise.emit('trade', id), 160); };
    const point = id => { if (id === over) return; over = id; host.style.cursor = id ? 'pointer' : ''; hot = id ? G[id] : job ? G[job] : 0; for (const q of pins) q.el.classList.toggle('near', q.el.dataset.id === id); if (!job) say(id); };
    if (matchMedia('(hover:hover)').matches) { host.addEventListener('pointermove', e => { if (!drag) point(find(e, 58)); }); host.addEventListener('pointerleave', () => point(null)); }
    host.onpointerup = e => { if (drag && drag.m < 6) { const id = find(e, 58); pick(id && id !== job ? id : null); } drag = null; }; host.onpointercancel = () => drag = null;
    if (matchMedia('(hover:hover)').matches) { const hero = $('#hero'); hero.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse[0] = e.clientX - r.left; mouse[1] = e.clientY - r.top; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true }); hero.addEventListener('pointerleave', () => mouse[0] = -9999); }
    const svc = $('#svc'); let fromStrip = null; svc.onclick = e => { const b = e.target.closest('button'); if (b) { fromStrip = b.dataset.id; pick(b.dataset.id === job ? null : b.dataset.id); } };
    const pick = id => { fise.touched = true; job = id; hot = id ? G[id] : 0; if (id) { const y = stops[id][1]; yaw -= Math.round((yaw - y) / 6.2832) * 6.2832; wantYaw = y; } else wantYaw = null; if (id) { clearTimeout(tell); fise.emit('trade', id); } for (const b of svc.children) b.setAttribute('aria-pressed', b.dataset.id === id); if (id && fromStrip !== id) { const b = svc.querySelector(`[data-id=${id}]`); svc.scrollTo({ left: b.offsetLeft - (svc.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } fromStrip = null; for (const q of pins) q.el.setAttribute('aria-pressed', q.el.dataset.id === id); wake(); };
    pinsBox.onclick = e => { const b = e.target.closest('button'); if (b) pick(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.id); };
    pinsBox.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b) point(b.dataset.id); }); pinsBox.addEventListener('pointerleave', () => point(null));
    fise.on('time', () => { $('#hero').style.setProperty('--day', fise.day.toFixed(3)); $('#hero').style.setProperty('--dusk', fise.dusk.toFixed(3)); wake(); }); size();
    fise.house = { info: () => ({ lines: nL, tris: nF / 3, slow, scale, w: canvas.width, h: canvas.height }), set: o => { ({ yaw = yaw, rev = rev, lock = lock } = o); if (lock && scale < 1) { scale = 1; size(); } fise.touched = true; snap = true; wake(); }, time: () => { const a = performance.now(); run = true; for (let i = 0; i < 100; i++) draw(a + i); return (performance.now() - a) / 100; } };
  }
}

// Where the laptop screen sits in each finished picture.
const LAP={"n":67,"q":[[0.34715,0.7475,0.79788,0.545,0.62289,0.39706,0.22119,0.54325],[0.3458,0.7417,0.80016,0.54066,0.62436,0.39856,0.22076,0.54384],[0.34163,0.72422,0.80646,0.5276,0.62858,0.40287,0.2195,0.54555],[0.33416,0.69393,0.81566,0.50507,0.6353,0.4098,0.21744,0.5484],[0.32271,0.64917,0.82641,0.47201,0.64431,0.41918,0.21457,0.55246],[0.30669,0.58874,0.83715,0.42778,0.65546,0.43093,0.21086,0.55787],[0.28598,0.51316,0.84629,0.37304,0.66859,0.44501,0.20632,0.56483],[0.26121,0.42571,0.85252,0.31039,0.68358,0.46139,0.20094,0.5736],[0.23389,0.33282,0.85502,0.24459,0.70033,0.48006,0.19474,0.58444],[0.20624,0.24325,0.85378,0.18194,0.7187,0.50099,0.18778,0.59757],[0.18063,0.16597,0.84956,0.12885,0.73851,0.52402,0.18016,0.61314],[0.15896,0.10776,0.8437,0.09023,0.7595,0.54887,0.17199,0.63108],[0.14221,0.07148,0.83767,0.06822,0.78124,0.57502,0.16349,0.65105],[0.13039,0.05588,0.83265,0.06195,0.80309,0.60162,0.1549,0.67235],[0.1228,0.05655,0.82928,0.06802,0.82416,0.62747,0.14661,0.69384],[0.1184,0.06733,0.8276,0.08151,0.84323,0.65098,0.1391,0.71397],[0.11613,0.08162,0.8272,0.09689,0.8588,0.67023,0.13295,0.7308],[0.11514,0.09339,0.82739,0.10898,0.86925,0.68317,0.12882,0.74227],[0.11487,0.09801,0.82755,0.11365,0.87303,0.68784,0.12733,0.74644],[0.11526,0.09833,0.82935,0.11346,0.87404,0.68917,0.12635,0.74559],[0.11648,0.09925,0.8342,0.11293,0.87664,0.69285,0.12381,0.7432],[0.11867,0.10068,0.84117,0.11208,0.88006,0.69838,0.12044,0.73949],[0.12205,0.10257,0.84926,0.11095,0.88348,0.70524,0.11703,0.73471],[0.12674,0.10482,0.8576,0.10957,0.88617,0.7129,0.1143,0.72914],[0.13273,0.10732,0.86542,0.108,0.88764,0.72085,0.11278,0.72309],[0.13977,0.10995,0.87223,0.10634,0.88769,0.72856,0.11271,0.71696],[0.1474,0.11252,0.87772,0.10469,0.88645,0.73561,0.11399,0.71113],[0.15491,0.11487,0.88181,0.10319,0.88435,0.7416,0.11621,0.70599],[0.16142,0.11679,0.88458,0.10196,0.88201,0.74621,0.11871,0.70191],[0.16599,0.11807,0.88618,0.10112,0.88015,0.74918,0.12073,0.69922],[0.16769,0.11854,0.88671,0.10082,0.87941,0.75024,0.12153,0.69825],[0.1661,0.11827,0.88644,0.10107,0.88029,0.74968,0.12066,0.69945],[0.16179,0.11749,0.88561,0.10176,0.8826,0.74811,0.11838,0.70276],[0.15556,0.11626,0.88413,0.10286,0.88575,0.74567,0.11529,0.70775],[0.14822,0.11465,0.88187,0.10431,0.88911,0.74251,0.11203,0.71396],[0.14054,0.11272,0.87874,0.10608,0.8921,0.73881,0.10918,0.72095],[0.13316,0.11056,0.87475,0.10807,0.89429,0.73479,0.10713,0.72826],[0.12656,0.1083,0.87007,0.11018,0.89543,0.73068,0.10609,0.73545],[0.12107,0.10607,0.86499,0.11228,0.89553,0.72675,0.10604,0.74211],[0.11682,0.10404,0.85997,0.11422,0.89482,0.72326,0.10673,0.74786],[0.11382,0.10238,0.85561,0.11581,0.89371,0.72047,0.10777,0.75235],[0.11203,0.10126,0.85254,0.1169,0.89272,0.71863,0.10869,0.75527],[0.11142,0.10085,0.8514,0.11729,0.89231,0.71796,0.10907,0.75632],[0.11217,0.10121,0.85252,0.11668,0.89259,0.71834,0.10882,0.75488],[0.11436,0.10217,0.85552,0.11502,0.89317,0.71941,0.10825,0.75085],[0.11805,0.10351,0.85974,0.11264,0.89358,0.72109,0.10781,0.74465],[0.1233,0.10501,0.86451,0.10986,0.89326,0.72328,0.10797,0.73668],[0.13009,0.10645,0.86925,0.10697,0.89181,0.72583,0.10914,0.72739],[0.13825,0.10767,0.87349,0.10423,0.88903,0.7286,0.11149,0.71729],[0.14737,0.10858,0.87698,0.10182,0.88503,0.73138,0.115,0.70695],[0.15684,0.10914,0.8796,0.09985,0.88019,0.73398,0.11936,0.697],[0.16587,0.10939,0.88139,0.09835,0.8751,0.73621,0.12402,0.68809],[0.17352,0.10943,0.88249,0.09731,0.87052,0.73793,0.12829,0.6809],[0.17879,0.10938,0.88307,0.0967,0.86725,0.73904,0.13138,0.67611],[0.18074,0.10935,0.88325,0.09649,0.86602,0.73943,0.13255,0.67437],[0.17934,0.10934,0.88335,0.09648,0.86702,0.73948,0.13159,0.67573],[0.17549,0.10929,0.88359,0.09646,0.86976,0.73961,0.12899,0.67948],[0.16978,0.10914,0.8839,0.09649,0.87379,0.7398,0.12517,0.68514],[0.1628,0.10881,0.88416,0.09665,0.87863,0.74004,0.12059,0.69222],[0.1551,0.10827,0.88429,0.097,0.88384,0.74032,0.11565,0.70023],[0.14723,0.10747,0.88421,0.09756,0.88899,0.74063,0.11074,0.70868],[0.13967,0.10645,0.88389,0.09832,0.89375,0.74098,0.10617,0.71709],[0.1328,0.10527,0.88338,0.09923,0.89786,0.74135,0.10217,0.725],[0.12699,0.10407,0.88273,0.10019,0.90116,0.74172,0.09891,0.73193],[0.12251,0.10299,0.88208,0.10106,0.90358,0.74205,0.09648,0.73744],[0.11963,0.10222,0.88159,0.10169,0.90506,0.74229,0.09496,0.74107],[0.1186,0.10192,0.8814,0.10192,0.90557,0.74238,0.09443,0.74238]],"seg":[18,12,12,12,12]};

/* ---- the scrolling demo: the laptop turns with the page while the real screens change ---- */
{
  const how = $('#how'), box = $('#lap'), cv = $('#lapc'), scr = $('#deckin'), steps = $$('.hv-st'), scenes = $$('.hv-scene'), bar = $('#pbar'), dots = $$('#rail button');
  const BAR = ['Quick setup', 'Customise and launch', 'Try it out', 'Installation & technical info', 'Leads'];
  const flat = matchMedia('(max-width:1020px)'), seq = new Seq(cv, LAP.n, i => `/v3/laptop/${i}.webp`), stop = [0]; LAP.seg.forEach(s => stop.push(stop.at(-1) + s)); // picture number at each pose
  let W = 704, H = 440, cur = -1, pos = 0, on = false, run = false, last = 0, tilt = 0;
  // picture corners -> css matrix3d
  const quad = (q, w, h) => { const [x0, y0, x1, y1, x2, y2, x3, y3] = q.map((v, i) => v * (i % 2 ? h : w)), dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, k = (dx1 * dy3 - dx3 * dy1) / D;
    return `matrix3d(${(x1 - x0 + g * x1) / W},${(y1 - y0 + g * y1) / W},0,${g / W},${(x3 - x0 + k * x3) / H},${(y3 - y0 + k * y3) / H},0,${k / H},0,0,1,0,${x0},${y0},0,1)`; };
  function step(i) {
    if (i === cur) return; cur = i; scenes.forEach((s, k) => s.classList.toggle('hv-on', k === i)); steps.forEach((s, k) => s.classList.toggle('hv-on', k === i)); dots.forEach((d, k) => k === i ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current')); bar.textContent = BAR[i];
  }
  const smooth = x => x * x * (3 - 2 * x);
  function where() { // 0 = lid closed, 1..5 = the five steps, held steady while each is being read
    const mid = innerHeight * (flat.matches ? innerWidth > 720 ? .7 : .8 : .5), c = steps.map(s => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; }); if (mid < c[0]) return 1 - bound((c[0] - mid) / (innerHeight * .75), 0, 1);
    for (let i = 0; i < 4; i++) if (mid < c[i + 1]) return 1 + i + smooth(bound(((mid - c[i]) / (c[i + 1] - c[i]) - .24) / .52, 0, 1)); return 5; }
  function frame(now) {
    run = false; if (!on) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const t = where(); pos = fise.still ? Math.round(t) : lerp(pos, t, 1 - Math.exp(-9 * dt)); if (Math.abs(pos - t) < .002) pos = t;
    step(bound(Math.round(pos) - 1, 0, 4));
    if (!flat.matches) { const i = bound(Math.floor(pos), 0, 4), n = Math.round(lerp(stop[i], stop[i + 1], pos - i)), was = seq.at, k = seq.show(n); if (k >= 0 && (k !== was || !box.classList.contains('on'))) { scr.style.transform = quad(LAP.q[k], cv.clientWidth, cv.clientHeight); scr.style.opacity = bound((k - 7) / 7, 0, 1); box.classList.add('on'); } }
    else { scr.style.transform = fise.still ? '' : `perspective(900px) rotateY(${((pos % 1 > .5 ? pos % 1 - 1 : pos % 1) * -26).toFixed(2)}deg)`; scr.style.opacity = 1; box.classList.add('on'); }
    if (pos !== t || seq.at !== seq.want) wake();
  }
  const wake = () => { if (!run && on) { run = true; requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; last = 0; if (on) { if (!flat.matches) seq.load(); wake(); } }, { rootMargin: '30%' }).observe(how);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting && !flat.matches) { seq.load(); o.disconnect(); } }, { rootMargin: '150%' }).observe(how);
  addEventListener('scroll', wake, { passive: true }); new ResizeObserver(() => { // lay the screen out at the size it is seen, so its text stays sharp
    const z = flat.matches ? 1 : Math.max(.7, Math.round(cv.clientWidth * .775 / 704 * 40) / 40); W = 704 * z; H = 440 * z; scr.firstElementChild.style.zoom = z; scr.style.width = flat.matches ? '' : W + 'px'; scr.style.height = flat.matches ? '' : H + 'px'; seq.at = -1; box.classList.remove('on'); wake(); }).observe(box);
  const jump = i => steps[i].scrollIntoView({ behavior: fise.still ? 'auto' : 'smooth', block: 'center' }); dots.forEach((d, i) => d.onclick = () => jump(i));
}

