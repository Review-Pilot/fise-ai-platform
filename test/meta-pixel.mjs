import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../src/index.js';

const origin = 'https://fise-ai-platform.seb-slabbert1.workers.dev';

function env(extra = {}) {
  const DB = {
    prepare(sql) {
      return {
        bind() { return this; },
        async first() { return sql.includes('FROM website_state') ? { content_json: '{}', revision: 1, updated_at: '', updated_by: '' } : null; },
        async run() { return { success: true }; },
        async all() { return { results: [] }; },
      };
    },
  };
  return { DB, ...extra };
}

test('no Pixel script or CSP change when META_PIXEL_ID is not set', async () => {
  const res = await worker.fetch(new Request(origin + '/guesthouses'), env());
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.doesNotMatch(html, /meta-pixel\.js/);
  assert.doesNotMatch(res.headers.get('content-security-policy'), /facebook/);
});

test('Pixel script and CSP are added on the landing page and homepage when the ID is set', async () => {
  for (const path of ['/guesthouses', '/', '/login']) {
    const res = await worker.fetch(new Request(origin + path), env({ META_PIXEL_ID: '123456789012345' }));
    const html = await res.text();
    assert.match(html, /<script src="\/meta-pixel\.js\?v=1" data-pixel-id="123456789012345" defer><\/script><\/head>/, path);
    const csp = res.headers.get('content-security-policy');
    assert.match(csp, /script-src [^;]*https:\/\/connect\.facebook\.net/, path);
    assert.match(csp, /img-src [^;]*https:\/\/www\.facebook\.com/, path);
    assert.match(csp, /connect-src [^;]*https:\/\/www\.facebook\.com/, path);
  }
});

test('a malformed Pixel ID is ignored', async () => {
  const res = await worker.fetch(new Request(origin + '/guesthouses'), env({ META_PIXEL_ID: '"><script>x</script>' }));
  assert.doesNotMatch(await res.text(), /meta-pixel\.js/);
});

test('landing page is noindex, has a sign-up CTA and the demo video', async () => {
  const res = await worker.fetch(new Request(origin + '/guesthouses'), env());
  const html = await res.text();
  assert.match(html, /name="robots" content="noindex,nofollow"/);
  assert.match(html, /href="\/login\?mode=signup" data-lp-cta/);
  assert.match(html, /fise-product-walkthrough\.mp4/);
  assert.match(html, /\/landing\.css\?v=/);
});
