// Inner pages of the public site (blog, help centre, legal, about, contact, live demo, checkout) in the dark 3D design.
// Styles live in public/v3/site.css, behaviour in public/v3/pages.js.
const ARTICLE_COLOURS = ["#2f62ff", "#ff5a3c", "#22c997", "#ffbf1f", "#ff7dbb", "#5cc8ff"];
const SEARCH_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.500-3.500"/></svg>`;
// Articles and help topics open one at a time; without JavaScript everything is shown.
const NO_SCRIPT = `<noscript><style>main [hidden]{display:block!important}</style></noscript>`;

function subhero(inner) {
  return `<section class="subhero" id="subhero"><div class="logo3" aria-hidden="true"></div><div class="fx-container"><div>${inner}</div></div></section>`;
}

// articles: [{ id, topic, minutes, image: [src, width, height, alt], title, summary, body }]
export function blogPage({ title, text, articles }) {
  const cards = articles.map((a, i) => `<a class="post${i === 0 ? " lead" : ""}" href="#${a.id}" style="--c:${ARTICLE_COLOURS[i % ARTICLE_COLOURS.length]}"><span class="art"><img src="${a.image[0]}" width="${a.image[1]}" height="${a.image[2]}" alt="${a.image[3]}" loading="lazy" decoding="async"></span><span class="txt"><small>${a.topic} · ${a.minutes} min</small><b>${a.title}</b><span>${a.summary}</span><em>Read article</em></span></a>`).join("");
  const pages = articles.map((a, i) => {
    const previous = articles[(i + articles.length - 1) % articles.length], next = articles[(i + 1) % articles.length];
    return `<article class="read" id="${a.id}" hidden style="--c:${ARTICLE_COLOURS[i % ARTICLE_COLOURS.length]}"><a class="back" href="#posts">All articles</a><header><small>${a.topic} · ${a.minutes} min</small><h2>${a.title}</h2><p>${a.summary}</p></header><div class="cols"><nav class="toc" aria-label="In this article"></nav><div class="prose">${a.body}</div></div><nav class="next" aria-label="More articles"><a href="#${previous.id}"><small>Previous</small>${previous.title}</a><a href="#${next.id}"><small>Next</small>${next.title}</a></nav></article>`;
  }).join("");
  return `<main data-page="blog">${NO_SCRIPT}<div class="meter" id="meter" aria-hidden="true"></div>${subhero(`<p class="fx-eyebrow">Ideas and updates</p><h1>${title}</h1><p class="lede">${text}</p>`)}<div class="sub" id="list"><div class="fx-container"><nav class="posts" id="posts" aria-label="Blog articles">${cards}</nav></div></div><div class="sub" id="article" hidden><div class="fx-container">${pages}</div></div></main>`;
}

export function helpPage({ modules, links, esc }) {
  const side = modules.map((m) => `<a href="#${esc(m.key)}">${esc(m.title)}<small>${m.topics.length}</small></a>`).join("");
  const body = modules.map((m, i) => {
    const topics = m.topics.map((topic) => `<details><summary>${esc(topic.title)}</summary><div><ol>${topic.steps.map((step) => `<li>${esc(step)}</li>`).join("")}</ol></div></details>`).join("");
    const link = links[m.key] ? `<div class="more"><a href="${esc(links[m.key].href)}">${esc(links[m.key].label)} →</a></div>` : "";
    return `<section class="mod" id="${esc(m.key)}"${i ? " hidden" : ""}><h2>${esc(m.title)}</h2><p>${esc(m.summary)}</p>${topics}${link}</section>`;
  }).join("");
  return `<main data-page="help">${NO_SCRIPT}${subhero(`<p class="fx-eyebrow">Help centre</p><h1>Guides for every part of Fise AI.</h1><div class="find">${SEARCH_ICON}<input type="search" id="hsearch" placeholder="Search all guides" aria-label="Search the help centre" autocomplete="off"></div><p class="lede">Need something else? <a href="/contact">Contact the Fise AI team</a>.</p>`)}<div class="sub"><div class="fx-container help"><nav class="side" id="side" aria-label="Help topics">${side}</nav><div id="mods">${body}<p class="none" id="hnone" hidden>No guides match that. Try another word, or <a href="/contact">ask the team</a>.</p></div></div></div></main>`;
}

// Long reading pages with a contents list at the side.
export function legalPage({ title, text, body }) {
  return `<main data-page="legal"><div class="sub legal"><div class="fx-container"><h1>${title}</h1><p class="lede">${text}</p><div class="cols"><nav class="toc" aria-label="On this page"></nav><div class="prose">${body}</div></div></div></div></main>`;
}

export function textPage({ eyebrow, title, body }) {
  return `<main><div class="sub"><div class="fx-container about"><p class="fx-eyebrow">${eyebrow}</p><h1>${title}</h1>${body}</div></div></main>`;
}

export function contactPage({ message }) {
  return `<main><div class="sub"><div class="fx-container contact"><section><p class="fx-eyebrow">Contact Fise AI</p><h1>Let’s make your website more helpful.</h1><p>Tell us what you need. Whether you are exploring Fise AI, setting up a chatbot or need support, we will point you in the right direction.</p><ul class="contact-points"><li>Ask about the right plan for your business.</li><li>Get help with chatbot setup or website scanning.</li><li>Share a question and our team will follow up.</li></ul></section><section>${message}<form id="contact-form" method="post" action="/api/contact"><label for="contact-name">Your name<input id="contact-name" name="name" autocomplete="name" maxlength="120" required placeholder="Your name"></label><label for="contact-email">Email address<input id="contact-email" name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@company.com"></label><label for="contact-business"><span class="fx-label">Business name <span>(optional)</span></span><input id="contact-business" name="business" autocomplete="organization" maxlength="160" placeholder="Your business"></label><label for="contact-message">How can we help?<textarea id="contact-message" name="message" maxlength="4000" required placeholder="Tell us a little about what you need."></textarea></label><div class="sr-only" aria-hidden="true"><label for="contact-website">Leave this field empty<input id="contact-website" name="website" tabindex="-1" autocomplete="off"></label></div><button class="btn big" type="submit">Send message <span aria-hidden="true">→</span></button><p class="contact-note">We only use these details to respond to your query.</p></form></section></div></div></main>`;
}

export function demoPage() {
  return `<main class="demo-page"><section class="sub" id="demo"><div class="fx-container mid"><p class="fx-eyebrow">Live demo</p><h1>Try the Fise AI platform</h1><p class="lede">Sign in to open the assistant dashboard right here, without leaving the page.</p></div><div class="demo-lock" id="demo-lock"><h2>Sign in to access the demo</h2><p>Use your Fise AI account to try the working chatbot dashboard.</p><button class="btn big" id="demo-signin" type="button">Sign in</button></div><iframe class="demo-dashboard-frame" src="about:blank" data-dashboard-frame="demo" title="Fise AI platform demo" loading="eager" scrolling="no" hidden></iframe></section></main>`;
}

export function checkoutPage({ name, price, mailto }) {
  return `<main><div class="sub"><div class="fx-container about"><article class="checkout"><p class="fx-eyebrow">Fise AI checkout</p><h1>Continue with ${name}</h1><p>Your selected Fise AI plan is ready.</p><div class="checkout-sum"><strong>${name}</strong><span>${price}</span></div><p>The secure payment link for this plan is being connected. Contact Fise AI and we will complete your setup without changing your selected plan.</p><div class="row"><a class="btn big" href="${mailto}">Contact Fise AI</a><a class="btn big line" href="/#pricing">Compare plans</a></div></article></div></div></main>`;
}
