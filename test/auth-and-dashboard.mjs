import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../src/index.js';

const origin = 'https://fise-ai-platform.seb-slabbert1.workers.dev';

function authEnvironment({ failures = 0, user = null } = {}) {
  const statements = [];
  const DB = {
    prepare(sql) {
      return {
        args: [],
        bind(...args) { this.args = args; return this; },
        async first() {
          statements.push({ sql, args: this.args });
          if (sql.includes('FROM rate_limit_events')) return { total: failures };
          if (sql.includes('FROM users WHERE email=? OR username=?')) return user;
          return null;
        },
        async run() { statements.push({ sql, args: this.args }); return { success: true }; },
        async all() { return { results: [] }; },
      };
    },
  };
  return { env: { DB }, statements };
}

function form(fields) {
  const body = new URLSearchParams(fields);
  return { method: 'POST', headers: { origin, 'content-type': 'application/x-www-form-urlencoded', 'cf-connecting-ip': '203.0.113.9' }, body };
}

test('password sign-in is throttled after repeated failures', async () => {
  const { env } = authEnvironment({ failures: 10 });
  const response = await worker.fetch(new Request(origin + '/api/auth/password', form({ identifier: 'a@b.co', password: 'wrong-password' })), env);
  assert.equal(response.status, 429);
  assert.match(await response.text(), /Too many sign-in attempts/);
});

test('an unknown account and a wrong password get the same answer and both count as failures', async () => {
  const unknown = authEnvironment();
  const r1 = await worker.fetch(new Request(origin + '/api/auth/password', form({ identifier: 'nobody@b.co', password: 'whatever-123' })), unknown.env);
  assert.equal(r1.status, 401);
  assert.match(await r1.text(), /The email and password do not match/);
  assert.ok(unknown.statements.some((s) => s.sql.startsWith('INSERT INTO rate_limit_events')));
  const known = authEnvironment({ user: { id: 'u1', email: 'a@b.co', username: 'a', password_hash: 'abc', password_salt: 'AAAAAAAAAAAAAAAAAAAAAA', password_iterations: 1000, status: 'active' } });
  const r2 = await worker.fetch(new Request(origin + '/api/auth/password', form({ identifier: 'a@b.co', password: 'whatever-123' })), known.env);
  assert.equal(r2.status, 401);
  assert.match(await r2.text(), /The email and password do not match/);
});

test('cross-origin auth posts are rejected', async () => {
  const { env } = authEnvironment();
  const request = new Request(origin + '/api/auth/password', { ...form({ identifier: 'a@b.co', password: 'x' }), headers: { origin: 'https://evil.example', 'content-type': 'application/x-www-form-urlencoded' } });
  assert.equal((await worker.fetch(request, env)).status, 403);
});

test('logout deletes the session and expires a hardened cookie', async () => {
  const { env, statements } = authEnvironment();
  const response = await worker.fetch(new Request(origin + '/logout', { method: 'POST', headers: { origin, cookie: 'fise_session=abc' } }), env);
  const cookie = response.headers.get('set-cookie');
  assert.match(cookie, /Max-Age=0/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  assert.ok(statements.some((s) => s.sql.startsWith('DELETE FROM sessions')));
});

test('contact form honeypot silently drops bots without sending email', async () => {
  const { env } = authEnvironment();
  const response = await worker.fetch(new Request(origin + '/api/contact', form({ name: 'Bot', email: 'bot@b.co', message: 'spam', website: 'http://spam' })), env);
  assert.equal(response.headers.get('location'), '/contact?status=sent');
});

test('sign-in page offers tabs, a signup mode and a forgot-password path', async () => {
  const { env } = authEnvironment();
  const page = await (await worker.fetch(new Request(origin + '/login?mode=signup'), env)).text();
  assert.match(page, /role="tablist"/);
  assert.match(page, /data-initial="register"/);
  assert.match(page, /Create your Fise account/);
  assert.match(page, /Forgot your password\?/);
  assert.match(page, /\/dashboard-v2\.css\?v=/);
  assert.doesNotMatch(page, /<style>[\s\S]{20000,}<\/style>/, 'no large inline stylesheet');
});

test('dashboard shell has real navigation and a What’s new card', async () => {
  const bot = { id: 'bot-1', name: 'Alex', business_name: 'Biz', website_url: 'https://example.invalid', status: 'ready', public_key: 'pk', plan_code: 'grow', ui_settings_json: '{}', conversations_used: 3, lead_count: 2 };
  const DB = {
    prepare(sql) {
      return {
        bind() { return this; },
        async first() { return sql.includes('FROM sessions JOIN users') ? { id: 'u', email: 'u@example.invalid', password_set: 1 } : null; },
        async run() { return {}; },
        async all() { return sql.includes('FROM chatbots c') ? { results: [bot] } : { results: [] }; },
      };
    },
  };
  const html = await (await worker.fetch(new Request(origin + '/dashboard', { headers: { cookie: 'fise_session=x' } }), { DB })).text();
  assert.match(html, /class="app-sidebar"/);
  assert.match(html, /aria-current="page"[^>]*>|class="app-nav-link is-active" href="\/dashboard" aria-current="page"/);
  assert.match(html, /href="\/dashboard\/chatbots\/bot-1\/settings"/);
  assert.match(html, /What’s new/);
  assert.doesNotMatch(html, /Search actions|aria-label="Notifications"/);
});

test('profile page is server-rendered inside the dashboard shell with real tab links', async () => {
  const DB = {
    prepare(sql) {
      return {
        bind() { return this; },
        async first() {
          if (sql.includes('FROM sessions JOIN users')) return { id: 'u', email: 'u@example.invalid', password_set: 0, created_at: '2026-08-22T10:00:00Z' };
          if (sql.includes('FROM website_state')) return { content_json: '{}', revision: 1, updated_at: '', updated_by: '' };
          if (sql.includes('FROM testing_plan_overrides')) return { plan_code: 'grow', updated_at: '' };
          return null;
        },
        async run() { return {}; },
        async all() { return sql.includes('FROM chatbots') ? { results: [{ id: 'bot-1', name: 'Alex', business_name: 'Biz', status: 'ready' }] } : { results: [] }; },
      };
    },
  };
  const get = async (path, cookie = 'fise_session=x') => worker.fetch(new Request(origin + path, { headers: cookie ? { cookie } : {} }), { DB });
  const account = await (await get('/profile')).text();
  assert.match(account, /class="app-sidebar"/);
  assert.match(account, /href="\/profile\?tab=subscription"/);
  assert.match(account, /u@example\.invalid/);
  assert.match(account, /action="\/api\/account\/credentials"/, 'password not set shows the set-password form');
  assert.match(account, /href="\/dashboard\/chatbots\/bot-1\/settings"/);
  const subscription = await (await get('/profile?tab=subscription')).text();
  assert.match(subscription, /id="pf-plan-form"/);
  assert.match(subscription, /<option value="grow" selected>/);
  const affiliate = await (await get('/profile?tab=affiliate')).text();
  assert.match(affiliate, /Programme status/);
  const anonymous = await get('/profile', '');
  assert.ok(anonymous.status >= 300 && anonymous.status < 400);
});

test('sign-up uses a Continue-with layout and only shows Google once it is configured', async () => {
  const { env } = authEnvironment();
  const plain = await (await worker.fetch(new Request(origin + '/login?mode=signup'), env)).text();
  assert.match(plain, /Continue with Email/);
  assert.doesNotMatch(plain, /Continue with Google/, 'no Google button without credentials');
  const withGoogle = await (await worker.fetch(new Request(origin + '/login?mode=signup'), { ...env, GOOGLE_CLIENT_ID: 'id.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'secret' })).text();
  assert.match(withGoogle, /Continue with Google/);
  assert.match(withGoogle, /href="\/auth\/google"/);
});

test('Google sign-in starts with PKCE and a state cookie, and rejects a callback without it', async () => {
  const { env } = authEnvironment();
  const unavailable = await worker.fetch(new Request(origin + '/auth/google'), env);
  assert.equal(unavailable.status, 503);
  const configured = { ...env, GOOGLE_CLIENT_ID: 'id.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'secret' };
  const start = await worker.fetch(new Request(origin + '/auth/google'), configured);
  assert.equal(start.status, 303);
  const location = new URL(start.headers.get('location'));
  assert.equal(location.origin + location.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(location.searchParams.get('client_id'), 'id.apps.googleusercontent.com');
  assert.equal(location.searchParams.get('redirect_uri'), origin + '/auth/google/callback');
  assert.equal(location.searchParams.get('code_challenge_method'), 'S256');
  assert.ok(location.searchParams.get('state'));
  assert.match(start.headers.get('set-cookie'), /fise_oauth=.*HttpOnly.*Secure/);
  const badCallback = await worker.fetch(new Request(origin + '/auth/google/callback?code=abc&state=nope'), configured);
  assert.equal(badCallback.status, 400);
  assert.match(await badCallback.text(), /expired/);
});

test('Microsoft, Facebook and LinkedIn sign-in only show with keys and start a safe redirect', async () => {
  const { env } = authEnvironment();
  const plain = await (await worker.fetch(new Request(origin + '/login?mode=signup'), env)).text();
  for (const name of ['Microsoft', 'Facebook', 'LinkedIn']) assert.doesNotMatch(plain, new RegExp('Continue with ' + name));
  const configured = { ...env, MICROSOFT_CLIENT_ID: 'ms-id', MICROSOFT_CLIENT_SECRET: 'ms-secret', FACEBOOK_CLIENT_ID: 'fb-id', FACEBOOK_CLIENT_SECRET: 'fb-secret', LINKEDIN_CLIENT_ID: 'li-id', LINKEDIN_CLIENT_SECRET: 'li-secret' };
  const page = await (await worker.fetch(new Request(origin + '/login?mode=signup'), configured)).text();
  for (const name of ['Microsoft', 'Facebook', 'LinkedIn']) assert.match(page, new RegExp('Continue with ' + name));
  assert.equal((await worker.fetch(new Request(origin + '/auth/microsoft'), env)).status, 503);
  const expected = { microsoft: ['https://login.microsoftonline.com/common/oauth2/v2.0/authorize', 'ms-id', true], facebook: ['https://www.facebook.com/v22.0/dialog/oauth', 'fb-id', false], linkedin: ['https://www.linkedin.com/oauth/v2/authorization', 'li-id', false] };
  for (const [provider, [base, clientId, pkce]] of Object.entries(expected)) {
    const start = await worker.fetch(new Request(origin + '/auth/' + provider), configured);
    assert.equal(start.status, 303, provider);
    const location = new URL(start.headers.get('location'));
    assert.equal(location.origin + location.pathname, base, provider);
    assert.equal(location.searchParams.get('client_id'), clientId);
    assert.equal(location.searchParams.get('redirect_uri'), origin + '/auth/' + provider + '/callback');
    assert.equal(Boolean(location.searchParams.get('code_challenge')), pkce, provider + ' PKCE');
    assert.ok(location.searchParams.get('state'));
    assert.match(start.headers.get('set-cookie'), new RegExp('fise_oauth_' + provider + '=.*HttpOnly.*Secure'));
    const bad = await worker.fetch(new Request(origin + '/auth/' + provider + '/callback?code=abc&state=nope'), configured);
    assert.equal(bad.status, 400, provider);
    assert.match(await bad.text(), /expired/);
  }
});

test('the multi-chatbot account gets a chatbot switcher, a remembered choice and a new-chatbot form', async () => {
  const base = { website_url: 'https://example.invalid', status: 'ready', public_key: 'pk', plan_code: 'grow', ui_settings_json: '{}', conversations_used: 0, lead_count: 0 };
  const bots = [{ ...base, id: 'bot-new', name: 'Second Bot', business_name: 'Biz Two' }, { ...base, id: 'bot-old', name: 'First Bot', business_name: 'Biz One' }];
  const database = (email) => ({
    prepare(sql) {
      return {
        bind() { return this; },
        async first() { return sql.includes('FROM sessions JOIN users') ? { id: 'u', email, password_set: 1 } : null; },
        async run() { return {}; },
        async all() { return sql.includes('FROM chatbots c') ? { results: bots } : { results: [] }; },
      };
    },
  });
  const get = (email, path, cookie = 'fise_session=x') => worker.fetch(new Request(origin + path, { headers: { cookie } }), { DB: database(email) });

  const first = await get('sebslabbert1@gmail.com', '/dashboard');
  const firstHtml = await first.text();
  assert.match(firstHtml, /class="dash-switcher"/);
  assert.match(firstHtml, /href="\/dashboard\?bot=bot-new"/);
  assert.match(firstHtml, /href="\/dashboard\?bot=bot-old"/);
  assert.match(firstHtml, /\+ New chatbot/);
  assert.match(firstHtml, /<h2>Second Bot<\/h2>/);
  assert.doesNotMatch(firstHtml, /<h2>First Bot<\/h2>/, 'only the selected chatbot is shown');

  const dotted = await (await get('seb.slabbert1@gmail.com', '/dashboard')).text();
  assert.match(dotted, /class="dash-switcher"/, 'Gmail dots do not matter: seb.slabbert1 is the same mailbox');
  const plusTag = await (await get('Seb.Slabbert1+fise@googlemail.com', '/dashboard')).text();
  assert.match(plusTag, /class="dash-switcher"/, 'Gmail +tags and googlemail.com are the same mailbox');
  const lookalike = await (await get('sebslabbert1@example.invalid', '/dashboard')).text();
  assert.doesNotMatch(lookalike, /class="dash-switcher"/, 'the dot rule only applies to Gmail addresses');

  const chosen = await get('sebslabbert1@gmail.com', '/dashboard?bot=bot-old');
  const chosenHtml = await chosen.text();
  assert.match(chosenHtml, /<h2>First Bot<\/h2>/);
  assert.doesNotMatch(chosenHtml, /<h2>Second Bot<\/h2>/);
  assert.match(chosen.headers.get('set-cookie'), /fise_bot=bot-old/);

  const remembered = await (await get('sebslabbert1@gmail.com', '/dashboard', 'fise_session=x; fise_bot=bot-old')).text();
  assert.match(remembered, /<h2>First Bot<\/h2>/, 'the last chosen chatbot is remembered');

  const fresh = await (await get('sebslabbert1@gmail.com', '/dashboard?new=1')).text();
  assert.match(fresh, /Create your chatbot/);
  assert.match(fresh, /action="\/api\/chatbots"/);
  assert.doesNotMatch(fresh, /<h2>First Bot<\/h2>/);

  const ordinary = await (await get('someone@example.invalid', '/dashboard?new=1')).text();
  assert.doesNotMatch(ordinary, /dash-switcher/, 'other accounts keep the one-chatbot experience');
  assert.doesNotMatch(ordinary, /action="\/api\/chatbots"/);
});
