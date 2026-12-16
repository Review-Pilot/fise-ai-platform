import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../src/index.js';

const origin = 'https://fise-ai-platform.seb-slabbert1.workers.dev';
const env = { DB: { prepare() { return { bind() { return this; }, async first() { return null; }, async all() { return { results: [] }; }, async run() { return { success: true }; } }; } } };

test('the setup preview needs a signed-in owner', async () => {
  const response = await worker.fetch(new Request(origin + '/dashboard/setup-preview?bot=abc&mode=panel'), env);
  assert.equal(response.status, 401);
});

test('the widget script still serves for the setup preview', async () => {
  const response = await worker.fetch(new Request(origin + '/widget.js'), env);
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.match(body, /smiley_white/);
  assert.match(body, /__fiseMount/);
});
