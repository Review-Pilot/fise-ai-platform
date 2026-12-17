(function(){
"use strict";
var RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
var reduce=RM,doc=document;
var $$=function(s,el){return Array.prototype.slice.call((el||document).querySelectorAll(s))};
/* reveals */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("hv-in");io.unobserve(e.target)}})},{threshold:.12});
$$(".hv-rv").forEach(function(el){io.observe(el)});
/* live-site reveal for pricing */
if(!RM){document.documentElement.classList.add("fx-js");var rio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("is-visible");rio.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px",threshold:.08});$$(".fx-reveal").forEach(function(el){rio.observe(el)})}
/* hero chat loop */
var chat=document.getElementById("chat");
var script=[["u","Tell me about Cape Tours"],["b","Cape Tours runs <b>guided day trips, airport transfers and private safaris</b> around the Western Cape. The team usually replies within a few hours. Call <b>021 555 0123</b> or use the <a href=\"#\">contact form</a>."],["f",""]];
function add(t,h){var d=document.createElement("div");d.className="hv-bm"+(t=="u"?" hv-u":"");d.innerHTML=h;chat.appendChild(d);requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add("hv-show")})});return d}
function addForm(){var d=document.createElement("div");d.className="hv-bform";d.innerHTML='<h4>Talk to us</h4><p>Answer these four quick questions and the team can respond directly.</p><div class="hv-f"><span>1. Name *</span><span>2. Email *</span><span class="hv-w">3. Phone *</span><span class="hv-w">4. Your query *</span></div><button type="button">Send my details</button>';chat.appendChild(d);requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add("hv-show")})})}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
var alive=true;
async function loop(){
 if(RM){add("u",script[0][1]);add("b",script[1][1]);addForm();return}
 while(alive){chat.innerHTML="";await sleep(600);
  add("u",script[0][1]);await sleep(900);
  var t=add("b",'<span class="hv-dots"><i></i><i></i><i></i></span>');await sleep(1500);t.innerHTML=script[1][1];await sleep(1400);
  addForm();await sleep(6000)}}
loop();

var st=document.getElementById("stage"),tl=document.getElementById("tilt");
var FINE=matchMedia("(hover:hover) and (pointer:fine)").matches&&innerWidth>940;
function raf(fn){var q=0,a;return function(e){a=e;if(q)return;q=requestAnimationFrame(function(){q=0;fn(a)})}}
if(!RM&&FINE){st.addEventListener("pointermove",raf(function(e){var r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tl.style.transform="rotateY("+(-14+x*16)+"deg) rotateX("+(6-y*12)+"deg) rotateZ(1deg)"}));st.addEventListener("pointerleave",function(){tl.style.transform=""})}
/* hours visual */
var hv=document.getElementById("hours"),hh="";for(var i=0;i<24;i++){var night=i<7||i>18;hh+='<i class="'+(night?"hv-n":"")+'" style="--h:'+(night?30+((i*7)%16):16+((i*5)%14))+'px;--k:'+i+'"></i>'}hv.innerHTML=hh;
var pwIn=new IntersectionObserver(function(es){if(es[0].isIntersecting){es[0].target.classList.add("is-in");pwIn.disconnect()}},{threshold:.15});pwIn.observe(document.querySelector("[data-plans-carousel]"));
/* pause off-screen animation */
var pio=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("hv-off",!e.isIntersecting)})},{rootMargin:"120px 0px"});
$$(".hv-hero,.hv-story,.hv-prod,.hv-watch,.hv-ben,.hv-faq").forEach(function(el){pio.observe(el)});
/* ===== story ===== */
var scenes=$$(".hv-scene"),stepEls=$$(".hv-st"),cur=0,deckin=document.getElementById("deckin"),stepsEl=document.getElementById("steps");
var BAR=["Quick setup","Customise and launch","Try it out","Installation & technical info","Leads"];
var SV=$$(".hv-sv");
function setStep(i){if(i===cur&&scenes[i].classList.contains("hv-on"))return;cur=i;scenes.forEach(function(s,k){s.classList.toggle("hv-on",k==i)});stepEls.forEach(function(s,k){s.classList.toggle("hv-on",k==i)});document.getElementById("pbar").textContent=BAR[i];
 SV.forEach(function(v){var on=scenes[i].contains(v);if(on){if(!v.getAttribute("src"))v.src=v.dataset.src;v.currentTime=0;if(!RM)v.play().catch(function(){})}else v.pause()});
 var no=stepEls[i].querySelector(".hv-no");stepsEl.style.setProperty("--prog",(no.offsetTop+20-20)+"px")}
var vis2=new Map();
var sio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)setStep(stepEls.indexOf(e.target))})},{rootMargin:innerWidth<=940?"-62% 0px -30% 0px":"-46% 0px -46% 0px",threshold:0});
stepEls.forEach(function(el){sio.observe(el)});
stepEls.forEach(function(s,k){s.addEventListener("click",function(){s.scrollIntoView({behavior:RM?"auto":"smooth",block:"center"})})});
var dk=document.getElementById("deck");
if(!RM&&FINE){dk.addEventListener("pointermove",raf(function(e){var r=dk.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;deckin.style.transform="rotateY("+(-9+x*10)+"deg) rotateX("+(4-y*8)+"deg)"}));dk.addEventListener("pointerleave",function(){deckin.style.transform=""})}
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
var DEMO={src:"/fise-walkthrough-v2.mp4?v=2",poster:"/fise-demo-poster.jpg?v=2",h:"Follow the setup",steps:[[0,"Start free","Click <b>Start free</b> and create your account."],[9.3,"Enter your details","Type your business name, chatbot name and website address."],[14.9,"Scan your website","Click <b>Scan website</b>. Fise reads up to 100 pages."],[19.4,"Customise and launch","Pick <b>Version 2</b>, the smiley chat button and the default settings."],[24.7,"Test it","Click <b>Finish and test my chatbot</b> and ask it a question."]]};
var WP=[[0,"Open your dashboard","Sign in and open your chatbot."],[4.2,"Installation &amp; technical info","Click <b>Installation &amp; technical info</b>."],[7.6,"Copy your install code","Select the script tag and copy it."],[9.8,"Open WordPress","Go to <b>Code Snippets</b> then <b>Headers &amp; Footers</b>."],[13.2,"Paste in the Footer","Click the <b>Footer</b> box and paste your code."],[15.7,"Save","Click <b>Save Changes</b>. You’re live."]];
var PT={shopify:[0,9.8,13.7,16.7],wix:[0,9.8,13,16.6],squarespace:[0,9.8,12.2,14.7],hostinger:[0,9.8,12.2,15.1]};
var mode="demo",plat="wordpress",cs=[],ci=-1;
function strip(s){return s.replace(/<[^>]+>/g,"")}
function load(src,poster,h,steps){var play=!V.paused;V.src=src;if(poster)V.poster=poster;else V.removeAttribute("poster");V.load();V.playbackRate=rate;document.getElementById("pst-h").textContent=h;cs=steps;ci=-1;
 STEPS.innerHTML=steps.map(function(s,i){return'<li><button type="button" data-i="'+i+'"><strong>'+s[1]+'</strong>'+s[2]+'</button></li>'}).join("");
 [].forEach.call(STEPS.querySelectorAll("button"),function(b){b.addEventListener("click",function(){if(V.duration){V.currentTime=cs[+b.dataset.i][0]+.01;V.play().catch(function(){})}})});
 upd();if(!RM&&inview)V.play().catch(function(){})}
function curSteps(){if(mode=="demo")return null}
function setMode(m,p){mode=m;document.querySelectorAll(".hv-seg button").forEach(function(b){b.setAttribute("aria-selected",b.dataset.mode==m)});PLAT.hidden=m!="install";
 if(m=="demo")load(DEMO.src,DEMO.poster,DEMO.h,DEMO.steps);
 else{plat=p||plat;var o=PL.filter(function(x){return x.key==plat})[0];document.querySelectorAll("#plat button").forEach(function(b){b.setAttribute("aria-selected",b.dataset.k==plat)});
  var st=plat=="wordpress"?WP:o.steps.map(function(s,i){var parts=strip(s);return[PT[plat][i],parts.split(/[.,]/)[0].slice(0,46),s]});
  load("/fise-install-"+plat+".mp4?v=2","/fise-install-"+plat+".jpg?v=2","Install on "+o.name,st)}}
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
seek.addEventListener("input",function(){seeking=true;if(V.duration)V.currentTime=seek.value/1000*V.duration});seek.addEventListener("change",function(){seeking=false});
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
