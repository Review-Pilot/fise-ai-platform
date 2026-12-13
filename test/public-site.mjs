import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { Script } from 'node:vm';
import worker from '../src/index.js';

const origin = 'https://fise-ai-platform.seb-slabbert1.workers.dev';
const publicPages = ['/', '/about', '/blog', '/help', '/contact', '/demo', '/privacy-policy', '/terms-and-conditions', '/cookies'];

function environment() {
  const writes = [];
  const DB = {
    prepare(sql) {
      return {
        args: [],
        bind(...args) { this.args = args; return this; },
        async first() {
          if (sql.includes('FROM website_state')) return { content_json: '{}', revision: 1, updated_at: '', updated_by: '' };
          return null;
        },
        async run() { writes.push({ sql, args: this.args }); return { success: true }; },
        async all() { return { results: [] }; },
      };
    },
  };
  return { env: { DB }, writes };
}

async function page(path) {
  const { env } = environment();
  const response = await worker.fetch(new Request(origin + path), env);
  return { response, html: await response.text() };
}

test('every public page has a title, description, canonical and Open Graph tags', async () => {
  for (const path of publicPages) {
    const { response, html } = await page(path);
    assert.equal(response.status, 200, path);
    assert.match(html, /<title>[^<]{8,}<\/title>/, path);
    assert.match(html, /<meta name="description" content="[^"]{20,}">/, path);
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${path}">`), `${path} canonical`);
    assert.match(html, /<meta property="og:title"/, path);
    assert.ok(html.includes(`<meta property="og:image" content="${origin}/og-image.png">`), `${path} og:image`);
    assert.doesNotMatch(html, /__FX_(CANONICAL|ORIGIN)__/, path);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${path} has exactly one h1`);
    assert.match(html, /<main id="main"/, `${path} skip-link target`);
  }
});

test('internal links on public pages resolve to live routes or assets', async () => {
  const seen = new Set();
  for (const path of publicPages) {
    const { html } = await page(path);
    for (const [, href] of html.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) seen.add(href || '/');
  }
  for (const href of seen) {
    if (existsSync(new URL('../public' + href, import.meta.url)) && href !== '/') continue;
    const { env } = environment();
    const response = await worker.fetch(new Request(origin + href), env);
    assert.ok(response.status < 400, `${href} returned ${response.status}`);
    if (response.status >= 300) {
      const next = response.headers.get('location');
      assert.ok(next && next !== href, `${href} redirects somewhere new`);
    }
  }
});

async function pricingFor(country) {
  const { env } = environment();
  const request = new Request(origin + '/');
  if (country) Object.defineProperty(request, 'cf', { value: { country } });
  const response = await worker.fetch(request, env);
  const html = await response.text();
  const section = html.match(/<section[^>]*id="pricing"[\s\S]*?<\/section>/)[0];
  const cards = [...section.matchAll(/<article class="fx-plan"[^>]*aria-label="(\w+) plan">([\s\S]*?)<\/article>/g)].map((m) => ({
    name: m[1],
    price: m[2].match(/<strong>([^<]+)<\/strong>/)[1],
    was: (m[2].match(/<s class="fx-was">[\s\S]*?<\/span>([^<]+)<\/s>/) || [])[1] || '',
    html: m[2],
  }));
  return { html, section, cards, cache: response.headers.get('cache-control') };
}

test('pricing shows five plans in the visitor\'s regional currency', async () => {
  const za = await pricingFor('ZA');
  assert.deepEqual(za.cards.map((c) => c.name), ['Free', 'Starter', 'Essential', 'Grow', 'Enterprise']);
  assert.deepEqual(za.cards.map((c) => c.price), ['R0', 'R299', 'R1,499', 'R4,999', 'R19,999']);
  assert.equal(za.cards[1].was, 'R799');
  assert.equal(za.cards.filter((c) => c.was).length, 1, 'only Starter shows a discount');
  assert.equal(za.cache, 'no-store', 'regional prices are never cached across regions');
  assert.doesNotMatch(za.section, /is-featured|fx-badge|fx-plan-blurb|Recommended|Popular|Annual|yearly/i);
  assert.match(za.section, /data-plans-carousel/);
  assert.doesNotMatch(za.section, /data-next|data-prev|fx-dot/, 'no arrows or counters');
  const expected = { GB: ['£0', '£19.99', '£99', '£299', '£999', '£49'], DE: ['€0', '€19.99', '€99', '€299', '€999', '€49'], US: ['$0', '$19.99', '$99', '$299', '$999', '$49'], JP: ['$0', '$19.99', '$99', '$299', '$999', '$49'], '': ['$0', '$19.99', '$99', '$299', '$999', '$49'] };
  for (const [country, prices] of Object.entries(expected)) {
    const { cards } = await pricingFor(country);
    assert.deepEqual([...cards.map((c) => c.price), cards[1].was], prices, country || 'no region');
  }
  const [free, starter] = za.cards;
  assert.match(free.html, /is-off/, 'Free has no website installation');
  assert.doesNotMatch(starter.html, /is-off/, 'Starter has every Free feature plus installation');
  // Tiers moved down one: Starter has the old Essential allowance, Essential the old Grow one, and so on.
  assert.match(free.html, />50 AI conversations/);
  assert.match(starter.html, /250 AI conversations/);
  assert.match(za.cards[2].html, /1,000 AI conversations[\s\S]*Export leads/);
  assert.match(za.cards[3].html, /5,000 AI conversations[\s\S]*Export leads/);
  assert.match(za.cards[4].html, /5,000 AI conversations[\s\S]*Pay as you go/);
});

test('checkout page shows the regional price for every paid plan', async () => {
  const { env } = environment();
  const request = new Request(origin + '/checkout?plan=starter');
  Object.defineProperty(request, 'cf', { value: { country: 'GB' } });
  const html = await (await worker.fetch(request, env)).text();
  assert.match(html, /Starter/);
  assert.match(html, /£19\.99\/month/);
});

test('homepage renders every redesigned section with accessible controls', async () => {
  const { html } = await page('/');
  for (const id of ['features', 'how', 'install', 'insights', 'pricing', 'faq']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(html, /role="tablist"/);
  assert.doesNotMatch(html, /Billing period|Annual|billed yearly|4 months free/i, 'annual plans are gone');
  assert.doesNotMatch(html, /Recommended|Most popular/, 'no plan is labelled recommended');
  // The logo strip and the testimonials (the carousel) are switched together by FX_SHOW_TESTIMONIALS.
  assert.equal(/data-carousel/.test(html), /Helping businesses answer every visitor/.test(html), 'logo strip and testimonials show or hide together');
  assert.match(html, /aria-controls="fx-mobile-menu"/);
  assert.doesNotMatch(html, /Why choose Fise AI/, 'the why-choose section is gone');
  if (Date.now() < Date.parse('2027-01-31T23:59:00Z')) {
    assert.match(html, /<div class="fx-promo" id="fx-promo"/, 'promo bar above the header');
    assert.match(html, /data-end="2027-01-31T23:59:00Z"/, 'offer ends 31 January, 11:59pm UTC');
    assert.match(html, /<strong>60% off<\/strong> Starter/);
    assert.doesNotMatch(html, /33% off/);
    // The stats count-up animates every [data-count]; the promo countdown must not be one of them,
    // or it is reset to "0" and twitches on load.
    assert.match(html, /<span class="fx-promo-count" data-promo-count aria-hidden="true">\d{2}d \d{2}h \d{2}m \d{2}s<\/span>/);
  } else assert.doesNotMatch(html, /fx-promo/, 'promo bar disappears after the offer ends');
  assert.match(html, /data-controls/, 'install videos have custom controls');
  assert.match(html, /data-account-panel="register"[\s\S]*Continue with Email/, 'the pop-up uses the new Continue-with design');
  assert.doesNotMatch(html, /Access Fise AI/, 'the old pop-up heading is gone');
  assert.match(html, /querySelectorAll\('a\[href\^="\/login"\]'\)/, 'login links open the pop-up on the current page');
  assert.match(html, /src="\/fise-ui-answer\.webp"/, 'capabilities use real product screenshots');
  assert.match(html, /application\/ld\+json/);
  assert.doesNotMatch(html, /\\u[0-9a-f]{4}/i, 'no raw unicode escapes leak into markup');
  assert.doesNotMatch(html, /\bFin\b/, 'legacy assistant name typo is gone');
  assert.doesNotMatch(html, /streamable\.com|images\.unsplash\.com/, 'no third-party hero media');
  for (const [, javascript] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => new Script(javascript));
});

test('robots.txt and sitemap.xml describe the public site', async () => {
  const { env } = environment();
  const robots = await (await worker.fetch(new Request(origin + '/robots.txt'), env)).text();
  assert.match(robots, new RegExp(`Sitemap: ${origin}/sitemap.xml`));
  assert.match(robots, /Disallow: \/dashboard/);
  const sitemap = await (await worker.fetch(new Request(origin + '/sitemap.xml'), env)).text();
  for (const path of publicPages) assert.ok(sitemap.includes(`<loc>${origin}${path}</loc>`), path);
});

test('newsletter signup validates input, origin and stores the address', async () => {
  const post = (body, headers = { origin }) => worker.fetch(new Request(origin + '/api/newsletter', {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body),
  }), ctx.env);
  const ctx = environment();
  assert.equal((await post({ email: 'not-an-email' })).status, 400);
  assert.equal((await post({ email: 'a@b.co' }, { origin: 'https://evil.example' })).status, 403);
  const ok = await post({ email: 'Person@Example.co.za' });
  assert.equal(ok.status, 200);
  assert.ok(ctx.writes.some((w) => w.sql.startsWith('INSERT OR IGNORE INTO newsletter_subscribers') && w.args[0] === 'person@example.co.za'));
});

test('versioned stylesheets are cached immutably and the dead demo video route redirects', async () => {
  const { env } = environment();
  const css = await worker.fetch(new Request(origin + '/reference-styles.css?v=1'), env);
  assert.match(css.headers.get('cache-control'), /immutable/);
  const video = await worker.fetch(new Request(origin + '/fise-signup-demo.mp4'), env);
  assert.ok(video.status >= 300 && video.status < 400);
  assert.equal(video.headers.get('location'), '/fise-product-walkthrough.mp4');
});

test('checkout has no annual option and stays out of search results', async () => {
  const { html } = await page('/checkout?plan=grow&billing=annual');
  assert.doesNotMatch(html, /\/year|4 months free/);
  assert.match(html, /noindex/);
});

function signedInEnvironment(hasChatbot) {
  const DB = {
    prepare(sql) {
      return {
        bind() { return this; },
        async first() {
          if (sql.includes('FROM website_state')) return { content_json: '{}', revision: 1, updated_at: '', updated_by: '' };
          if (sql.includes('FROM sessions JOIN users')) return { id: 'u', email: 'u@example.invalid', password_set: 1 };
          if (sql.includes('FROM chatbots WHERE user_id')) return hasChatbot ? { id: 'bot' } : null;
          return null;
        },
        async run() { return { success: true }; },
        async all() { return { results: [] }; },
      };
    },
  };
  return { DB };
}

test('signed-in header is rendered by the server so it never flashes the signed-out header', async () => {
  const request = () => new Request(origin + '/', { headers: { cookie: 'fise_session=x' } });
  const withBot = await (await worker.fetch(request(), signedInEnvironment(true))).text();
  assert.match(withBot, /id="demo-link" href="\/dashboard">Dashboard</);
  assert.match(withBot, />My profile</);
  assert.doesNotMatch(withBot, /href="\/login\?mode=signup"[^>]*>\s*Start free/);
  const noBot = await (await worker.fetch(request(), signedInEnvironment(false))).text();
  assert.match(noBot, />My profile</);
  assert.match(noBot, /href="\/login\?mode=signup"[^>]*>\s*Start free/);
  assert.match(noBot, /id="demo-link" href="\/demo">Live demo</);
  const anonymous = (await page('/')).html;
  assert.match(anonymous, />Sign in</);
  assert.match(anonymous, /href="\/login\?mode=signup"[^>]*>\s*Start free/);
});

test('widget popular questions come from the scanned site, not the typed business name', async () => {
  const bot = { id: 'b1', user_id: 'u', name: 'Assistant', business_name: 'Cape Tou', website_url: 'https://affordableroofing.co.za', status: 'ready', public_key: 'pk', vector_store_id: 'vs', primary_colour: '#111111', greeting: 'Hi', allowed_domains_json: '[]', monthly_message_limit: 500, popular_questions_json: '[]', ui_settings_json: '{"widget_version":"2"}', default_size: 'large', allow_files: 1, allow_voice: 1, lead_capture_enabled: 0, lead_cta_label: 'Talk to us', subscription_status: 'active', plan_code: 'grow' };
  const pages = [
    { title: 'Affordable Roofing | Roof Repairs Cape Town', source_url: 'https://affordableroofing.co.za/' },
    { title: 'Waterproofing - Affordable Roofing', source_url: 'https://affordableroofing.co.za/waterproofing' },
    { title: 'Contact Us | Affordable Roofing', source_url: 'https://affordableroofing.co.za/contact' },
  ];
  const makeEnv = (saved) => ({ DB: { prepare(sql) { return { bind() { return this; },
    async first() { return sql.includes('FROM chatbots c') ? { ...bot, popular_questions_json: saved } : null; },
    async run() { return {}; },
    async all() { return sql.includes('FROM knowledge_sources') ? { results: pages } : { results: [] }; } }; } } });
  const get = async (saved) => (await worker.fetch(new Request(origin + '/api/widget/config?key=pk', { headers: { origin } }), makeEnv(saved))).json();
  const generated = await get('[]');
  const joined = generated.popular_questions.join(' | ');
  assert.doesNotMatch(joined, /Cape Tou/);
  assert.match(joined, /Affordable Roofing|Waterproofing/);
  assert.ok(generated.popular_questions.length >= 3);
  const saved = await get(JSON.stringify(['How can Cape Tou help me?', 'What does Cape Tou offer?']));
  assert.doesNotMatch(saved.popular_questions.join(' '), /Cape Tou/);
  assert.match(saved.popular_questions[0], /Affordable Roofing/);
});

test('the served widget script parses and moves the launcher clear of customer widgets', async () => {
  const { env } = environment();
  const response = await worker.fetch(new Request(origin + '/widget.js'), env);
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.doesNotThrow(() => new Script(body));
  assert.match(body, /function widgetAvoidObstacles/);
  assert.match(body, /script\.__fiseAvoid=avoid/);
});

test('chat keeps answering when OpenAI retires the stored model', async () => {
  const bot = { id: 'b1', user_id: 'u', name: 'Alex', business_name: 'Test Co', website_url: 'https://example.co.za', status: 'ready', public_key: 'pk', vector_store_id: 'vs', model: 'gpt-5-mini', primary_colour: '#111111', greeting: 'Hi', allowed_domains_json: '[]', popular_questions_json: '[]', ui_settings_json: '{}', default_size: 'large', allow_files: 1, allow_voice: 1, lead_capture_enabled: 0, subscription_status: 'active', plan_code: 'grow', answer_length: 'short', formality: 'professional', instructions: '', system_prompt_append: '' };
  const statement = (sql) => ({ bind() { return this; },
    async first() { if (sql.includes('FROM chatbots c')) return bot; if (sql.includes('COUNT(*)')) return { total: 0 }; return null; },
    async run() { return {}; },
    async all() { return { results: [] }; } });
  const env = { OPENAI_API_KEY: 'test-key', DB: { prepare: statement, async batch() { return []; } } };
  const tried = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (!String(url).startsWith('https://api.openai.com/')) return realFetch(url, init);
    const payload = JSON.parse(init.body);
    tried.push(payload.model);
    if (payload.model === 'gpt-6.1-terra') return new Response(JSON.stringify({ error: { message: 'The model `gpt-6.1-terra` does not exist', code: 'model_not_found' } }), { status: 404 });
    return new Response(JSON.stringify({ output_text: 'Happy to help with that.', output: [], usage: {} }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    const request = new Request(origin + '/api/widget/chat?key=pk', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ message: 'What do you offer?', visitor_id: 'visitor-12345678', page_url: origin + '/', stream: false }) });
    const response = await worker.fetch(request, env);
    const data = await response.json();
    assert.equal(response.status, 200, JSON.stringify(data));
    assert.match(data.reply, /Happy to help/);
    assert.deepEqual(tried, ['gpt-6.1-terra', 'gpt-5.6-terra']);
    assert.ok(!tried.includes('gpt-5-mini'));
  } finally {
    globalThis.fetch = realFetch;
  }
});
