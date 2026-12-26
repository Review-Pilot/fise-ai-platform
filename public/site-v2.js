(()=>{
const doc=document,root=doc.documentElement;
const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const $$=(s,el=doc)=>Array.prototype.slice.call(el.querySelectorAll(s));

/* scroll reveal */
const reveals=$$('.fx-reveal');
if('IntersectionObserver' in window&&!reduce){
  root.classList.add('fx-js');
  const io=new IntersectionObserver((entries)=>{entries.forEach((e)=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
  reveals.forEach((el)=>io.observe(el));
  const flow=doc.querySelector('.fx-flow');
  if(flow){const fo=new IntersectionObserver((e)=>{if(e[0].isIntersecting){flow.classList.add('is-visible');fo.disconnect()}},{threshold:.3});fo.observe(flow)}
}else{doc.querySelector('.fx-flow')?.classList.add('is-visible')}

/* in-page links (#pricing etc.): show the content at once and land on the target without jumping */
const revealAll=()=>{reveals.forEach((el)=>el.classList.add('is-visible','fx-no-anim'));doc.querySelector('.fx-flow')?.classList.add('is-visible')};
const ownLinks=!!doc.querySelector('main[data-page="blog"],main[data-page="help"]'); /* those pages open articles and topics themselves (v3/pages.js) */
const hashTarget=(hash)=>{if(ownLinks||!hash||hash.length<2)return null;try{return doc.getElementById(decodeURIComponent(hash.slice(1)))}catch(e){return null}};
const landOn=(el,smooth)=>{if(!el)return;revealAll();el.scrollIntoView({behavior:smooth&&!reduce?'smooth':'instant',block:'start'})};
if(hashTarget(location.hash)){
  revealAll();
  const settle=()=>landOn(hashTarget(location.hash),false);
  settle();
  if(doc.fonts&&doc.fonts.ready)doc.fonts.ready.then(settle);
  window.addEventListener('load',settle,{once:true});
}
doc.addEventListener('click',(e)=>{
  const a=e.target.closest&&e.target.closest('a[href*="#"]');
  if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;
  const url=new URL(a.href,location.href);
  if(url.origin!==location.origin||url.pathname!==location.pathname)return;
  const el=hashTarget(url.hash);if(!el)return;
  e.preventDefault();
  if(location.hash!==url.hash)history.pushState(null,'',url.hash);
  landOn(el,true);
});

/* nav: blur on scroll, active section, mobile menu */
const nav=doc.querySelector('.fx-nav');
if(nav){
  let ticking=false;
  const onScroll=()=>{nav.classList.toggle('is-scrolled',scrollY>8);ticking=false};
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
  const btn=nav.querySelector('.fx-menu-btn'),menu=doc.getElementById('fx-mobile-menu');
  const setOpen=(open)=>{nav.classList.toggle('is-open',open);btn?.setAttribute('aria-expanded',String(open));btn?.setAttribute('aria-label',open?'Close menu':'Open menu');if(menu)menu.inert=!open;doc.body.style.overflow=open?'hidden':'';if(open)menu?.querySelector('a')?.focus()};
  if(menu)menu.inert=true;
  btn?.addEventListener('click',()=>setOpen(!nav.classList.contains('is-open')));
  menu?.addEventListener('click',(e)=>{if(e.target.closest('a'))setOpen(false)});
  doc.addEventListener('keydown',(e)=>{
    if(!nav.classList.contains('is-open'))return;
    if(e.key==='Escape'){setOpen(false);btn?.focus();return}
    if(e.key==='Tab'&&menu){const f=[btn].concat($$('a,button',menu));const i=f.indexOf(doc.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}
  });
  matchMedia('(min-width: 901px)').addEventListener?.('change',(m)=>{if(m.matches)setOpen(false)});
  const links=$$('.fx-nav-links a[href^="/#"]');
  const sections=links.map((a)=>doc.getElementById(a.getAttribute('href').slice(2))).filter(Boolean);
  if(sections.length&&'IntersectionObserver' in window){
    const so=new IntersectionObserver((entries)=>{entries.forEach((e)=>{if(e.isIntersecting){links.forEach((a)=>a.classList.toggle('is-active',a.getAttribute('href')==='/#'+e.target.id))}})},{rootMargin:'-45% 0px -50% 0px'});
    sections.forEach((s)=>so.observe(s));
  }
}

/* hero parallax (subtle, rAF, desktop only) */
const browser=doc.querySelector('.fx-browser');
if(browser&&!reduce&&matchMedia('(min-width: 901px)').matches){
  let raf=0;addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const y=Math.min(scrollY,700);browser.style.setProperty('--fx-parallax',(-y*0.06).toFixed(1)+'px')})},{passive:true});
}

/* card spotlight */
$$('.fx-card').forEach((card)=>card.addEventListener('pointermove',(e)=>{const r=card.getBoundingClientRect();card.style.setProperty('--mx',(e.clientX-r.left)+'px');card.style.setProperty('--my',(e.clientY-r.top)+'px')}));

/* count-up stats */
const counters=$$('[data-count]');
const fmt=(n)=>Math.round(n).toLocaleString('en-US');
const run=(el)=>{const target=Number(el.dataset.count),suffix=el.dataset.suffix||'',prefix=el.dataset.prefix||'';if(reduce||!isFinite(target)){el.textContent=prefix+fmt(target)+suffix;return}const t0=performance.now(),d=1400;const step=(t)=>{const p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);el.textContent=prefix+fmt(target*e)+suffix;if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
if(counters.length){if('IntersectionObserver' in window){const co=new IntersectionObserver((entries)=>{entries.forEach((e)=>{if(e.isIntersecting){run(e.target);co.unobserve(e.target)}})},{threshold:.6});counters.forEach((c)=>co.observe(c))}else counters.forEach(run)}

/* testimonials carousel */
$$('[data-carousel]').forEach((car)=>{
  const slides=$$('.fx-slide',car),dots=$$('.fx-dot',car);if(slides.length<2)return;
  let i=0,timer=0,paused=false;
  const show=(n)=>{i=(n+slides.length)%slides.length;slides.forEach((s,k)=>{s.classList.toggle('is-active',k===i);s.setAttribute('aria-hidden',String(k!==i))});dots.forEach((d,k)=>d.setAttribute('aria-current',String(k===i)))};
  const start=()=>{stop();if(!reduce&&!paused)timer=setInterval(()=>show(i+1),6500)};
  const stop=()=>{clearInterval(timer)};
  car.querySelector('[data-prev]')?.addEventListener('click',()=>{show(i-1);start()});
  car.querySelector('[data-next]')?.addEventListener('click',()=>{show(i+1);start()});
  dots.forEach((d,k)=>d.addEventListener('click',()=>{show(k);start()}));
  car.addEventListener('mouseenter',()=>{paused=true;stop()});car.addEventListener('mouseleave',()=>{paused=false;start()});
  car.addEventListener('focusin',()=>{paused=true;stop()});car.addEventListener('focusout',()=>{paused=false;start()});
  car.addEventListener('keydown',(e)=>{if(e.key==='ArrowLeft'){show(i-1)}else if(e.key==='ArrowRight'){show(i+1)}});
  let x0=null;car.addEventListener('touchstart',(e)=>{x0=e.touches[0].clientX},{passive:true});car.addEventListener('touchend',(e)=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){show(i+(dx<0?1:-1));start()}x0=null});
  doc.addEventListener('visibilitychange',()=>{doc.hidden?stop():start()});
  show(0);start();
});

/* pricing toggle */
const plansWrap=doc.querySelector('[data-plans-carousel]');
if(plansWrap){
  const track=plansWrap.querySelector('.fx-plans'),cards=$$('.fx-plan',plansWrap);
  const mq=window.matchMedia('(max-width:760px)');
  let start=0,x0=null;
  const perView=()=>mq.matches?1:3;
  const maxStart=()=>Math.max(0,cards.length-perView());
  const render=()=>{
    const n=perView();start=Math.min(Math.max(start,0),maxStart());
    plansWrap.style.setProperty('--fx-start',String(start));
    cards.forEach((card,i)=>{
      card.classList.remove('is-peek-left','is-peek-right','is-away');
      const peek=i===start-1?'left':i===start+n?'right':'';
      const off=i<start||i>=start+n;
      if(peek)card.classList.add('is-peek-'+peek);else if(off)card.classList.add('is-away');
      if(peek){card.setAttribute('tabindex','0');card.setAttribute('role','button');card.setAttribute('aria-label',card.dataset.plan+' plan, show it');card.removeAttribute('aria-hidden')}
      else{card.removeAttribute('tabindex');card.removeAttribute('role');card.removeAttribute('aria-label');if(off)card.setAttribute('aria-hidden','true');else card.removeAttribute('aria-hidden')}
      $$('a,button',card).forEach((el)=>{if(off||peek)el.setAttribute('tabindex','-1');else el.removeAttribute('tabindex')});
    });
  };
  const go=(next)=>{start=next;render()};plansWrap.__go=go;plansWrap.__get=()=>start;
  cards.forEach((card,i)=>{
    card.addEventListener('click',(e)=>{
      if(card.classList.contains('is-peek-left')){e.preventDefault();go(start-1)}
      else if(card.classList.contains('is-peek-right')){e.preventDefault();go(start+1)}
    });
    card.addEventListener('keydown',(e)=>{
      if((e.key==='Enter'||e.key===' ')&&e.target===card){if(card.classList.contains('is-peek-left')){e.preventDefault();go(start-1)}else if(card.classList.contains('is-peek-right')){e.preventDefault();go(start+1)}}
    });
  });
  plansWrap.addEventListener('touchstart',(e)=>{x0=e.touches[0].clientX},{passive:true});
  plansWrap.addEventListener('touchend',(e)=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)go(start+(dx<0?1:-1));x0=null});
  const onMq=()=>render();
  if(mq.addEventListener)mq.addEventListener('change',onMq);else if(mq.addListener)mq.addListener(onMq);
  render();
}

/* FAQ: animate native details, one open at a time */
$$('.fx-faq details').forEach((d)=>{
  const s=d.querySelector('summary'),body=d.querySelector('.fx-faq-body');if(!s||!body)return;
  s.addEventListener('click',(e)=>{
    if(reduce||!body.animate)return;
    e.preventDefault();
    if(d.open){const h=body.offsetHeight;body.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'}).onfinish=()=>{d.open=false}}
    else{$$('.fx-faq details[open]').forEach((o)=>{if(o!==d)o.open=false});d.open=true;const h=body.offsetHeight;body.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.7,.2,1)'})}
  });
});

/* capability tabs: roving tabindex + gentle autoplay until the visitor interacts */
$$('[data-tabs]').forEach((wrap)=>{
  const tabs=$$('[role="tab"]',wrap);let auto=!reduce,timer=0,visible=false;
  const select=(t,focus)=>{tabs.forEach((x)=>{const on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;const p=doc.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on});if(focus)t.focus()};
  const schedule=()=>{clearTimeout(timer);if(!auto||!visible)return;wrap.classList.add('is-auto');timer=setTimeout(()=>{const i=tabs.findIndex((t)=>t.getAttribute('aria-selected')==='true');select(tabs[(i+1)%tabs.length]);const bar=tabs[(i+1)%tabs.length].querySelector('.fx-tab-progress i');if(bar){bar.style.animation='none';void bar.offsetWidth;bar.style.animation=''}schedule()},7000)};
  const stopAuto=()=>{auto=false;clearTimeout(timer);wrap.classList.remove('is-auto')};
  tabs.forEach((t,i)=>{
    t.addEventListener('click',()=>{stopAuto();select(t)});
    t.addEventListener('keydown',(e)=>{let n=-1;if(e.key==='ArrowDown'||e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;if(n>=0){e.preventDefault();stopAuto();select(tabs[n],true)}});
  });
  wrap.addEventListener('pointerenter',()=>{clearTimeout(timer);wrap.classList.remove('is-auto')});
  wrap.addEventListener('pointerleave',()=>{if(auto)schedule()});
  if('IntersectionObserver' in window){new IntersectionObserver((e)=>{visible=e[0].isIntersecting;visible?schedule():clearTimeout(timer)},{threshold:.4}).observe(wrap)}
});

/* promo bar: countdown + dismiss */
;(()=>{
  const promo=doc.getElementById('fx-promo');
  if(!promo)return;
  let closed=false;try{closed=sessionStorage.getItem('fx-promo-closed')==='1'}catch(e){}
  const end=Date.parse(promo.dataset.end||'');
  if(closed||isNaN(end)||Date.now()>=end){promo.remove();return}
  const out=promo.querySelector('[data-promo-count]');
  const pad=(n)=>String(n).padStart(2,'0');
  let timer=0;
  const tick=()=>{
    const left=end-Date.now();
    if(left<=0){clearInterval(timer);promo.remove();return}
    const s=Math.floor(left/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);
    if(out)out.textContent=pad(d)+'d '+pad(h)+'h '+pad(m)+'m '+pad(s%60)+'s';
  };
  tick();timer=setInterval(tick,1000);
  const close=promo.querySelector('.fx-promo-close');
  if(close)close.addEventListener('click',()=>{try{sessionStorage.setItem('fx-promo-closed','1')}catch(e){}clearInterval(timer);promo.remove()});
})();

/* install guide: platform switcher */
$$('[data-install]').forEach((wrap)=>{
  const tabs=$$('[role="tab"]',wrap),videos=$$('.fx-install-video',wrap),panels=$$('.fx-install-panel',wrap);
  const reduce2=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible=false,current=tabs.find((t)=>t.getAttribute('aria-selected')==='true')||tabs[0];
  const videoOf=(key)=>videos.find((v)=>v.dataset.video===key);
  const play=(v)=>{if(!v||reduce2)return;const p=v.play();if(p&&p.catch)p.catch(()=>{})};
  const select=(tab,focus)=>{
    if(!tab||tab===current){if(focus&&tab)tab.focus();return}
    const next=tab.dataset.platform,prev=current.dataset.platform;
    tabs.forEach((t)=>{const on=t===tab;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1});
    panels.forEach((p)=>{const on=p.id==='fx-ipanel-'+next;p.hidden=!on;p.classList.toggle('is-active',on)});
    const outgoing=videoOf(prev),incoming=videoOf(next);
    if(incoming){incoming.preload='auto';try{incoming.currentTime=0}catch(e){}incoming.classList.add('is-active');if(visible)play(incoming)}
    if(outgoing){outgoing.classList.remove('is-active');setTimeout(()=>{if(!outgoing.classList.contains('is-active'))outgoing.pause()},480)}
    current=tab;
    if(focus)tab.focus();
    else if(tab.scrollIntoView)tab.scrollIntoView({block:'nearest',inline:'center',behavior:reduce2?'auto':'smooth'});
  };
  tabs.forEach((t,i)=>{
    t.addEventListener('click',()=>select(t));
    t.addEventListener('keydown',(e)=>{let n=-1;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;if(n>=0){e.preventDefault();select(tabs[n],true)}});
  });
  /* custom controls: pause / play, timestamp + seek, full screen */
  const media=wrap.querySelector('.fx-install-media');
  const ui=media&&media.querySelector('[data-controls]');
  if(media&&ui){
    const playBtn=ui.querySelector('[data-vc-play]'),timeEl=ui.querySelector('[data-vc-time]'),seek=ui.querySelector('[data-vc-seek]'),fsBtn=ui.querySelector('[data-vc-fs]');
    const active=()=>videoOf(current.dataset.platform);
    const fmt=(t)=>{t=isFinite(t)?Math.max(0,Math.floor(t)):0;return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
    let scrubbing=false;
    const sync=()=>{
      const v=active();if(!v)return;
      const dur=v.duration||0,cur=v.currentTime||0;
      media.classList.toggle('is-paused',v.paused);
      playBtn.setAttribute('aria-label',v.paused?'Play video':'Pause video');
      timeEl.textContent=fmt(cur)+' / '+fmt(dur);
      if(!scrubbing){const frac=dur?cur/dur:0;seek.value=String(Math.round(frac*1000));seek.style.setProperty('--p',(frac*100)+'%')}
    };
    videos.forEach((v)=>['timeupdate','loadedmetadata','durationchange','play','pause','seeked'].forEach((n)=>v.addEventListener(n,()=>{if(v===active())sync()})));
    const toggle=()=>{const v=active();if(!v)return;if(v.paused){const p=v.play();if(p&&p.catch)p.catch(()=>{})}else v.pause()};
    playBtn.addEventListener('click',(e)=>{e.stopPropagation();toggle()});
    media.addEventListener('click',(e)=>{if(ui.contains(e.target))return;toggle()});
    seek.addEventListener('input',()=>{const v=active();if(!v||!v.duration)return;scrubbing=true;v.currentTime=(seek.value/1000)*v.duration;seek.style.setProperty('--p',(seek.value/10)+'%');timeEl.textContent=fmt(v.currentTime)+' / '+fmt(v.duration)});
    seek.addEventListener('change',()=>{scrubbing=false;sync()});
    seek.addEventListener('click',(e)=>e.stopPropagation());
    const fsElement=()=>doc.fullscreenElement||doc.webkitFullscreenElement||null;
    fsBtn.addEventListener('click',(e)=>{
      e.stopPropagation();
      if(fsElement()){(doc.exitFullscreen||doc.webkitExitFullscreen).call(doc);return}
      const req=media.requestFullscreen||media.webkitRequestFullscreen;
      if(req){const p=req.call(media);if(p&&p.catch)p.catch(()=>{})}
      else{const v=active();if(v&&v.webkitEnterFullscreen)v.webkitEnterFullscreen()}
    });
    const fsChange=()=>{const on=fsElement()===media;media.classList.toggle('is-fs',on);fsBtn.setAttribute('aria-label',on?'Exit full screen':'Full screen')};
    doc.addEventListener('fullscreenchange',fsChange);doc.addEventListener('webkitfullscreenchange',fsChange);
    new MutationObserver(sync).observe(media,{subtree:true,attributes:true,attributeFilter:['class']});
    sync();
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver((entries)=>{visible=entries[0].isIntersecting;const v=videoOf(current.dataset.platform);if(!v)return;if(visible){v.preload='auto';play(v)}else v.pause()},{threshold:.25}).observe(wrap);
  }else{visible=true}
});

/* newsletter */
const form=doc.getElementById('fx-newsletter');
if(form){
  form.addEventListener('submit',async(e)=>{
    e.preventDefault();
    const msg=form.querySelector('.fx-form-msg'),input=form.querySelector('input[type="email"]'),btn=form.querySelector('button');
    const email=String(input.value||'').trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){msg.textContent='Enter a valid email address.';input.setAttribute('aria-invalid','true');input.focus();return}
    input.removeAttribute('aria-invalid');btn.disabled=true;msg.textContent='Subscribing…';
    try{
      const r=await fetch('/api/newsletter',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email})});
      const data=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(data.error||'Something went wrong. Please try again.');
      msg.textContent='Thanks — you’re subscribed.';form.reset();
    }catch(err){msg.textContent=err.message||'Something went wrong. Please try again.'}
    finally{btn.disabled=false}
  });
}

/* open the in-page account dialog instead of navigating to /login */
doc.addEventListener('click',(e)=>{
  const a=e.target.closest&&e.target.closest('a[href^="/login"]');
  const account=doc.getElementById('account-button');
  if(!a||a===account||!account||!doc.getElementById('account-modal')||account.dataset.authenticated==='true'||e.metaKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();
  nav&&nav.classList.contains('is-open')&&nav.querySelector('.fx-menu-btn')?.click();
  account.click();
  if(/mode=signup/.test(a.getAttribute('href')))setTimeout(()=>doc.querySelector('[data-account-view="register"]')?.click(),0);
});
})();
