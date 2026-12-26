import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import worker from '../src/cloudflare-worker.js';

const origin = 'https://jas.example.test';
const requests = [];
const env = { ASSETS: { async fetch(request) {
  const path = new URL(request.url).pathname;
  requests.push(path);
  try {
    return new Response(await readFile(new URL('../public' + path, import.meta.url)), { status: 200 });
  } catch {
    return new Response('Not found', { status: 404 });
  }
} } };
const get = (path, options) => worker.fetch(new Request(origin + path, options), env);

test('Cloudflare renders the full styled public site and its institutional pages', async () => {
  const home = await get('/');
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<title>Jurreauism Art-Facts Studio &amp; School — JAS<\/title>/);
  assert.match(html, /href="\/design-tokens\.css"/);
  assert.match(html, /href="\/styles\.css"/);
  assert.match(html, /EXHIBITION 001 · IN PREPARATION[\s\S]+id="areas"/);
  for (const path of ['/institution', '/jurreauism', '/gallery', '/research', '/school', '/publishing', '/exhibitions', '/marketplace', '/archive', '/connect', '/search?q=Gallery']) {
    assert.equal((await get(path)).status, 200, path);
  }
  for (const path of ['/design-tokens.css', '/styles.css', '/public-site.css']) assert.equal((await get(path)).status, 200, path);
  assert.equal((await get('/missing')).status, 404);
  assert.equal(await (await get('/', { method: 'HEAD' })).text(), '');
});

test('Cloudflare does not expose private workspace forms or pretend that APIs work', async () => {
  requests.length = 0;
  for (const path of ['/workspace', '/workspace.html', '/commerce', '/commerce.html', '/api/session', '/api/records/artwork']) {
    const result = await get(path);
    assert.equal(result.status, 503, path);
    assert.doesNotMatch(await result.text(), /name="key"|<form/);
  }
  assert.equal((await get('/connect/enquiry', { method: 'POST' })).status, 405);
  assert.equal((await get('/workspace.js')).status, 404);
  assert.deepEqual(requests, []);
});
