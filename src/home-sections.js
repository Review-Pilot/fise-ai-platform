// Homepage sections for the dark 3D design (Dec 2026). Styles live in public/v3/site.css, behaviour in public/v3/core.js and home.js.
const TABS = [
  ["answers", "Grounded answers", "Replies come from the pages you scanned, with a clear next step.", "fise-ui-answer.webp", 1400, 826, "A Fise chat answering a visitor's question about roofing services, with a link to the contact form", "A visitor asks what the business does. Fise answers from the scanned website and points to the contact form."],
  ["questions", "Suggested questions", "Popular questions built from your own site start the conversation.", "fise-ui-questions.webp", 1400, 827, "The Fise chat window showing four suggested questions built from the business website", "Suggested questions are created from your own pages and appear as soon as the chat opens."],
  ["history", "Conversation history", "Visitors can pick an earlier chat back up whenever they return.", "fise-ui-history.webp", 1400, 823, "The Fise chat showing a visitor's list of earlier conversations", "Earlier conversations stay one click away from the chat menu."],
  ["leads", "Lead inbox", "Every enquiry arrives with the visitor\u2019s question and contact details.", "fise-ui-leads.webp", 1400, 523, "The Fise leads dashboard listing a captured enquiry with export buttons for Excel, CSV, JSON and text", "Captured leads list the visitor\u2019s details and question. Download them as Excel, CSV, JSON or text."],
  ["new", "What\u2019s new", "Recent improvements, shipped to every assistant.", null]
];
// Parts of the house in the hero. The ids match the drawing and the example chats in public/v3/home.js.
const SERVICES = [
  ["plumb", "Plumbing"],
  ["elec", "Electrical"],
  ["roof", "Roofing"],
  ["solar", "Solar and inverters"],
  ["hvac", "Aircon and HVAC"],
  ["sec", "Home security"],
  ["pest", "Pest control"],
  ["paint", "Painting"],
  ["floor", "Flooring"],
  ["carp", "Carpentry"],
  ["pool", "Pool services"],
  ["garden", "Garden services"],
  ["garage", "Garage doors"],
  ["glass", "Windows and glass"],
  ["pave", "Paving"],
  ["lock", "Locksmiths"],
  ["handy", "Handyman"],
];
export function homeHero(t, esc) {
  const pins = SERVICES.map(([id, name]) => `<button type="button" data-id="${id}" aria-pressed="false" tabindex="-1" aria-label="${name}"><i></i><span>${name}</span></button>`).join("");
  const services = SERVICES.map(([id, name]) => `<button type="button" data-id="${id}" aria-pressed="false">${name}</button>`).join("");
  return `<section class="hero" id="hero" aria-labelledby="fx-hero-title">
  <div class="stage" id="s-house" role="img" aria-label="A 3D line drawing of a home with a pool, solar panels and a geyser. Drag to turn it."></div>
  <div class="shade" aria-hidden="true"></div>
  <div class="pins" id="pins" role="group" aria-label="Look closer">${pins}</div>
  <div class="copy">
<h1 id="fx-hero-title">AI website assistant for<br><mark class="hv-hl-w">home service</mark> businesses</h1>
<p class="hv-sub">${esc(t("hero_text"))}</p>
<div class="hv-hero-ctas"><a class="fx-btn fx-btn-primary" href="/login?mode=signup">Start free <span class="fx-arrow" aria-hidden="true">→</span></a><a class="fx-btn fx-btn-secondary" href="#install">Watch the demo</a></div>
<p class="hv-note">Free plan · no card required</p>
</div>
  <div class="dock">
    <div class="clock"><div class="hv-chip hv-c3"><em><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg></em><div>Working 24/7<small>Weekends included</small></div></div><label for="time" id="clk">2:00 am</label><input type="range" id="time" min="0" max="24" step="0.1" value="2" aria-label="Time of day"></div>
    <div class="svc" id="svc" role="group" aria-label="Home services">${services}</div>
    <div class="botbox">
<div class="hv-bot" id="botw">
<div class="hv-bot-h"><div class="hv-nc">New chat <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></div><strong>Assistant</strong>
<div class="hv-bot-ic"><svg viewBox="0 0 24 24"><rect x="8" y="3" width="8" height="18" rx="2"/></svg><svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="2"/></svg><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></div></div>
<div class="hv-bot-b" id="chat" aria-live="polite"></div>
<div class="hv-bot-in"><span>Message Assistant…</span><div><span><svg viewBox="0 0 24 24"><path d="M20 11l-8.5 8.5a5 5 0 01-7-7L13 4a3.3 3.3 0 014.7 4.7l-8.5 8.5a1.7 1.7 0 01-2.4-2.4L14 7.5"/></svg><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></span><u><svg viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z"/></svg></u></div></div>
<div class="hv-bot-pw">Powered by FiseAI</div></div>
<div class="hv-chip hv-c1"><em><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></em><div>Lead captured<small>Call-out request · 2s ago</small></div></div>
<div class="hv-chip hv-c2"><em><svg viewBox="0 0 24 24"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg></em><div>Answered in 2.1s<small>From 4 of your pages</small></div></div>
</div>
  </div>
</section>`;
}
export function homeStory(t, esc) {
  const rail = ["Add your website", "Choose how it looks", "Visitors ask, Fise answers", "Publish and improve", "Capture and follow up"].map((name) => `<button type="button" aria-label="${name}"></button>`).join("");
  return `<section class="how" id="how" aria-labelledby="how-t">
  <div class="pin"><div class="lap" id="lap"><canvas id="lapc" width="1400" height="1050" aria-hidden="true"></canvas><div class="screen" id="deckin">
<div class="hv-panel"><div class="hv-p-bar"><i></i><i></i><i></i><span id="pbar">Quick setup</span></div>

<div class="hv-scene hv-on" data-i="0"><div class="hv-u-k">Quick setup</div><div class="hv-u-t">Create your chatbot</div><p class="hv-u-s">Complete all three steps. Your dashboard opens when the chatbot is fully set up.</p>
<div class="hv-row2"><div class="hv-fld"><label>Business name</label><div><span class="hv-ty" style="--n:13;--dl:.2s">Cape Plumbing</span></div></div><div class="hv-fld"><label>Chatbot name</label><div><span class="hv-ty" style="--n:23;--dl:.9s">Cape Plumbing Assistant</span></div></div></div>
<div class="hv-fld"><label>Website URL</label><div><span class="hv-ty" style="--n:32;--dl:1.7s">https://www.capeplumbing.example</span></div></div>
<div class="hv-ubtn">Continue to website scan</div>
<div class="hv-scan"><b>Scanning your website</b> · reading up to 100 public pages<div><i></i></div></div></div>

<div class="hv-scene hv-pick" data-i="1"><div class="hv-u-t">Pick the chatbot you like</div>
<div class="pk">
<div class="pk-c pk-1"><div class="pk-l"><i></i><div><b>Version 1</b><span>Classic header with your own brand colour</span></div></div>
<div class="pk-w"><div class="pk-h"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2h-5l-2 3-1-3H5a2 2 0 01-2-2V6a2 2 0 012-2z"/><path d="M9 9v1M15 9v1M9 12.500c1.800 1.600 4.200 1.600 6 0"/></svg><div>Questions?<b>Chat with Cape Plumbing</b></div></div><small>Popular questions</small><p>Do you fix burst geysers?</p><p>Which areas do you cover?</p><div class="pk-in">Type your message…</div></div></div>
<div class="pk-c pk-2"><div class="pk-l"><i></i><div><b>Version 2</b><span>Clean, modern and professional</span></div></div>
<div class="pk-w"><div class="pk-h"><b>Cape Plumbing Assistant</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></div><strong>Ask Cape Plumbing for help with…</strong><p>Do you fix burst geysers?</p><p>Which areas do you cover?</p><div class="pk-in">Message Assistant…</div></div></div>
</div></div>

<div class="hv-scene hv-ask" data-i="2"><div class="hv-u-t">Visitors tap a question, Fise answers</div>
<div class="ask-w"><div class="pk-h"><b>Cape Plumbing Assistant</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></div>
<div class="ask-b"><div class="ask-q"><p class="ask-tap">Do you fix burst geysers?</p><p>Which areas do you cover?</p><p>How do I book a call-out?</p></div>
<div class="ask-a"><p class="ask-u">Do you fix burst geysers?</p><p class="ask-r"><span class="ask-d"><i></i><i></i><i></i></span><span class="ask-t">Yes. We repair and replace burst geysers, and we also fix burst pipes and blocked drains. Leave your name and number and the team will call you back.</span></p></div></div>
<div class="pk-in">Message Assistant…</div></div></div>

<div class="hv-scene" data-i="3"><div class="hv-u-k">Installation &amp; technical info</div><div class="hv-u-t">Paste one line</div><p class="hv-u-s">Add your install code to any website platform.</p>
<div class="hv-code">&lt;<em>script</em> <span>src</span>="https://www.fiseai.co.za/widget.js"<br><span>data-chatbot-key</span>="fise_••••••••"&gt;&lt;/<em>script</em>&gt;</div>
<div class="hv-pf"><span>WordPress</span><span>Wix</span><span>Shopify</span><span>Squarespace</span><span>Hostinger</span></div>
<div class="hv-live">Your assistant is live on every page</div></div>

<div class="hv-scene" data-i="4"><div class="hv-u-k">Leads</div><div class="hv-u-t">Capture and follow up</div><p class="hv-u-s">Every enquiry arrives with the visitor’s question and contact details.</p>
<div class="hv-tbl"><div class="hv-tr hv-h"><span>Name</span><span>Contact</span><span>Question</span></div>
<div class="hv-tr hv-n" style="--dl:.2s"><span>Thandi M.</span><span>thandi@…</span><span>Burst geyser, can you come today?</span></div>
<div class="hv-tr hv-n" style="--dl:1.1s"><span>James P.</span><span>082 555 …</span><span>Quote to fix a leaking roof</span></div>
<div class="hv-tr hv-n" style="--dl:2s"><span>Aisha K.</span><span>aisha@…</span><span>Do you service solar inverters?</span></div></div>
<div class="hv-exp"><span>Excel</span><span>CSV</span><span>JSON</span><span>Text</span></div></div>
</div><i class="gloss" aria-hidden="true"></i></div></div>
  <div class="rail" id="rail" role="group" aria-label="Steps">${rail}</div></div>
  <div class="steps"><p class="fx-eyebrow">How it works</p><h2 class="hv-h" id="how-t">${esc(t("steps_title"))}</h2>
<ol class="hv-story-steps" id="steps">
<li class="hv-st hv-on" data-i="0"><span class="hv-no">01</span><h3>${esc(t("step_1_title"))}</h3><p>${esc(t("step_1_text"))}</p><small>Up to 100 pages · files &amp; FAQs welcome</small></li>
<li class="hv-st" data-i="1"><span class="hv-no">02</span><h3>Choose how it looks</h3><p>Pick the chatbot version you like, then add your name, colours and chat button. The preview updates as you go.</p><small>Version 1 or 2 · colour · chat button</small></li>
<li class="hv-st" data-i="2"><span class="hv-no">03</span><h3>Visitors ask, Fise answers</h3><p>Visitors tap a popular question or type their own, and Fise replies from your own website pages.</p><small>Popular questions · answers from your site</small></li>
<li class="hv-st" data-i="3"><span class="hv-no">04</span><h3>${esc(t("step_3_title"))}</h3><p>${esc(t("step_3_text"))}</p><small>One script tag · no developer needed</small></li>
<li class="hv-st" data-i="4"><span class="hv-no">05</span><h3>Capture and follow up</h3><p>Every call-out request lands in your dashboard with the full question and contact details, so you can phone back first. Exports and email alerts are on paid plans.</p><small>Call-out requests · quotes · callbacks</small></li>
</ol></div>
</section>`;
}
export function homeProduct(esc, news) {
  const tabs = TABS.map((x, i) => `<button class="hv-tab" role="tab" type="button" id="hv-tab-${x[0]}" aria-controls="hv-panel-${x[0]}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}"><strong>${x[1]}</strong><span class="hv-d">${x[2]}</span><span class="hv-pg"><i></i></span></button>`).join("");
  const newsHtml = news.map((n) => `<article><time datetime="${n.date}">${esc(n.label)}</time><div><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></div></article>`).join("");
  const panels = TABS.map((x, i) => x[3]
    ? `<figure class="hv-sp${i === 0 ? " hv-on" : ""}" role="tabpanel" id="hv-panel-${x[0]}" aria-labelledby="hv-tab-${x[0]}" style="margin:0"><img src="/${x[3]}" width="${x[4]}" height="${x[5]}" alt="${x[6]}" loading="lazy" decoding="async"><figcaption>${x[7]}</figcaption></figure>`
    : `<div class="hv-sp" role="tabpanel" id="hv-panel-${x[0]}" aria-labelledby="hv-tab-${x[0]}"><div class="hv-news">${newsHtml}</div></div>`).join("");
  return `<section class="hv-sec hv-prod" id="features" aria-labelledby="prod-t"><span id="insights" class="hv-anchor"></span>
<div class="fx-container">
<p class="hv-eyebrow hv-rv"><span class="dot"></span>Capabilities &amp; AI insights</p>
<h2 class="hv-h hv-rv" id="prod-t" style="--d:1;max-width:760px">An assistant that gets sharper every week.</h2>
<p class="hv-lede hv-rv" style="--d:2">See exactly what your visitors ask, what Fise answered, and which conversations became leads.</p>
<div class="hv-prod-grid">
<div class="hv-tabs" role="tablist" aria-label="Fise capabilities" aria-orientation="vertical" id="tabs">${tabs}</div>
<div class="hv-shotwrap"><div class="hv-shot" id="shot"><div class="hv-p-bar"><i></i><i></i><i></i><span id="shotbar">Fise</span></div><div id="panels">${panels}</div></div></div>
</div></div></section>`;
}
export function homeInstall() {
  return `<section class="hv-watch" id="install" aria-labelledby="demo-t"><div class="fx-container">
  <div class="mid"><p class="fx-eyebrow">See it in action</p><h2 id="demo-t">Watch it work, <i>then add it to your site.</i></h2></div>
  <div class="win" id="win">
    <div class="bar">
      <span class="file"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><b id="wfile">fise-product-demo</b></span>
      <div class="hv-seg" role="tablist" aria-label="Choose a video"><button role="tab" aria-selected="true" data-mode="demo">Product demo</button><button role="tab" aria-selected="false" data-mode="install">Install on your site</button></div>
      <a class="btn" href="/login?mode=signup">Start free</a>
    </div>
    <aside><p class="hv-psteps-h" id="pst-h">Follow along</p><ol class="hv-psteps" id="psteps"></ol></aside>
    <div class="hv-player" id="player"><video id="vid" muted playsinline preload="metadata" aria-label="Walkthrough video"></video><div class="hv-hint" id="hint" aria-live="polite"></div>
      <div class="hv-ctl" data-controls><button type="button" id="pp" aria-label="Pause"><svg viewBox="0 0 24 24" id="ppi"><path d="M7 4h4v16H7zM13 4h4v16h-4z"/></svg></button><span id="tm">0:00</span><input type="range" id="seek" min="0" max="1000" value="0" aria-label="Video timeline"><span id="td">0:00</span><div class="hv-spd" id="spd"><button type="button" id="spdb" aria-haspopup="true" aria-label="Playback speed">1×</button><ul role="menu" id="spdl"></ul></div><button type="button" id="fsb" aria-label="Full screen"><svg viewBox="0 0 24 24"><path d="M4 4h6v2H6v4H4zM20 4v6h-2V6h-4V4zM4 20v-6h2v4h4v2zM20 20h-6v-2h4v-4h2z"/></svg></button></div></div>
    <div class="snip"><code><i>&lt;script</i> src="https://www.fiseai.co.za/widget.js" data-chatbot-key="fise_••••••••"<i>&gt;&lt;/script&gt;</i></code></div>
  </div>
  <div class="hv-plat" id="plat" role="tablist" aria-label="Website platform"></div>
</div></section>`;
}
export function homeCta(t, esc) {
  return `<section class="end" id="end" aria-labelledby="fx-cta-title"><div class="logo3" aria-hidden="true"></div><div class="copy"><h2 id="fx-cta-title">${esc(t("final_cta_title"))}</h2><p>${esc(t("final_cta_text"))}</p><div class="fx-hero-ctas"><a class="fx-btn fx-btn-light" href="/login?mode=signup">Start free <span class="fx-arrow" aria-hidden="true">→</span></a><a class="fx-btn fx-btn-ghost-light" href="/contact">Talk to us</a></div></div></section>`;
}
export function homeBenefits() {
  return `<section class="hv-ben" aria-labelledby="ben-t"><div class="fx-container"><div style="max-width:720px"><p class="hv-eyebrow hv-rv"><span class="dot"></span>Why Fise</p><h2 id="ben-t" class="hv-h hv-rv" style="--d:1">The office assistant who never clocks off.</h2></div>
<div class="hv-bgrid">
<article class="hv-bc hv-rv" style="--i:0"><div class="hv-vis" aria-hidden="true"><div class="hv-v-hours" id="hours"></div></div><h3>Never miss a lead</h3><p>Customers get answers at 2am and on weekends, even when you are up a ladder, and every enquiry is saved in your dashboard.</p></article>
<article class="hv-bc hv-rv" style="--i:1;--d:1"><div class="hv-vis" aria-hidden="true"><div class="hv-v-lines"><i style="--w:90%"></i><i class="hv-hl" style="--w:62%"></i><i style="--w:78%"></i><i style="--w:48%"></i></div></div><h3>Answers from your own site</h3><p>Fise reads your pages and files, so replies match the jobs, areas and prices you actually offer.</p></article>
<article class="hv-bc hv-rv" style="--i:2;--d:2"><div class="hv-vis" aria-hidden="true"><div class="hv-v-brand"><i></i><i></i><i></i><i></i></div></div><h3>Looks and sounds like you</h3><p>Choose the name, colours, greeting and tone, and preview before it goes live.</p></article>
<article class="hv-bc hv-rv" style="--i:3;--d:3"><div class="hv-vis" aria-hidden="true"><div class="hv-v-steps"><i>1</i><i>2</i><i>3</i></div></div><h3>Live in minutes</h3><p>Scan your site, customise, paste one line of code. No developer needed.</p></article>
</div></div></section>`;
}
export function homeFaq(faq, esc) {
  const cats = ["All"].concat([...new Set(faq.map((f) => f[2]))]);
  const chips = cats.map((c) => `<button type="button" aria-pressed="${c === "All"}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  const rows = faq.map(([q, a, cat], i) => `<div class="hv-fq${i === 0 ? " hv-open" : ""}" data-c="${esc(cat)}"><button class="hv-fq-q" type="button" aria-expanded="${i === 0}" aria-controls="fa${i}" id="fqq${i}"><span class="hv-n">${String(i + 1).padStart(2, "0")}</span><span class="hv-t">${esc(q)}</span><span class="hv-pm" aria-hidden="true"></span></button><div class="hv-fq-a" id="fa${i}" role="region" aria-labelledby="fqq${i}"><div><p>${esc(a)}</p></div></div></div>`).join("");
  return `<section class="hv-faq" id="faq" aria-labelledby="faq-t"><div class="hv-bloom" aria-hidden="true"><i></i><i></i><i></i></div><div class="fx-container"><div class="hv-faq-in">
<div class="hv-faq-top"><p class="hv-eyebrow hv-rv"><span class="hv-dot"></span>FAQ</p><h2 class="hv-h hv-rv" id="faq-t" style="--d:1">Questions, answered.</h2><p class="hv-lede hv-rv" style="--d:2;margin-inline:auto">Search, or pick a topic. Still stuck? We’re one message away.</p></div>
<div class="hv-search hv-rv" style="--d:3"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="fsearch" type="search" placeholder="Search the questions…" aria-label="Search the FAQ" autocomplete="off"><kbd aria-hidden="true">/</kbd></div>
<div class="hv-chips" id="chips" role="group" aria-label="Filter by topic">${chips}</div>
<div class="hv-fq-list" id="fqlist">${rows}</div>
<div class="hv-fq-empty" id="fqempty"><p style="margin:0 0 14px;font-size:18px;color:var(--fx-ink);font-weight:560">No questions match that.</p><a class="fx-btn fx-btn-primary fx-btn-sm" href="/contact">Talk to us <span class="fx-arrow" aria-hidden="true">→</span></a></div>
<div class="hv-fq-meta"><span id="fqcount"></span><span>Can’t find it? <a href="/contact" style="color:var(--fx-ink);font-weight:500">Talk to us</a> or browse the <a href="/help" style="color:var(--fx-ink);font-weight:500">help centre</a>.</span></div>
</div></div></section>`;
}
