import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Kernel } from '../src/kernel.js';
import { createJasServer } from '../src/server.js';
import { Workspace } from '../src/workspace.js';

const exec = promisify(execFile);

async function site(t, options = {}, path = ':memory:') {
  const kernel = new Kernel(path);
  const server = createJasServer({ kernel, ...options }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    server.close();
    await once(server, 'close');
    kernel.close();
  });
  const url = `http://127.0.0.1:${server.address().port}`;
  return { kernel, url, request: (route, options) => fetch(url + route, options) };
}

const publicRoutes = ['/institution', '/jurreauism', '/gallery', '/research', '/school',
  '/publishing', '/exhibitions', '/marketplace', '/archive', '/connect'];

test('public visitors can navigate and search all ten areas without receiving workspace data', async t => {
  const app = await site(t);
  const workspace = new Workspace(app.kernel);
  const owner = workspace.account(workspace.login(workspace.issueKey('Private Artist')).key).id;
  const study = workspace.save(owner, 'artwork', { title: 'RestrictedOrchid', strokes: [] });
  workspace.save(owner, 'exhibition', {
    title: 'SecretGalleryDraft', label: 'Internal study', artworkId: study.id, artworkVersion: 1, roomId: 'encounter'
  });
  workspace.save(owner, 'research', {
    title: 'PrivateResearch', notes: 'Unreleased research notes', citation: 'Local notebook', classification: 'interpretation'
  });
  const home = await (await app.request('/')).text();

  for (const route of publicRoutes) {
    assert.ok(home.includes(`href="${route}"`), route);
    const page = await app.request(route);
    assert.equal(page.status, 200, route);
    assert.match(page.headers.get('content-type'), /text\/html/);
    const html = await page.text();
    assert.match(html, /<h1>/);
    assert.doesNotMatch(html, /RestrictedOrchid|SecretGalleryDraft|PrivateResearch/);
    assert.ok(!html.includes(study.id));
  }

  const exhibitions = await (await app.request('/exhibitions')).text();
  assert.match(exhibitions, /Exhibition 001 · In preparation/);
  assert.match(exhibitions, /Gallery IV — Becoming/);
  assert.match(exhibitions, /href="\/workspace#curation"/);
  assert.match(await (await app.request('/school')).text(), /href="\/workspace#school"/);
  assert.match(await (await app.request('/archive')).text(), /href="\/workspace#archive"/);
  assert.match(await (await app.request('/search?q=Gallery+IV')).text(), /href="\/exhibitions">Exhibitions/);
  assert.match(await (await app.request('/search?q=RestrictedOrchid')).text(), /No areas match/);
  assert.doesNotMatch(await (await app.request('/search?q=%22%3E%3Cscript%3E')).text(), /<script>/);
  const head = await app.request('/school', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  assert.equal((await app.request('/missing-area')).status, 404);

  for (const route of ['/api/exhibition-001', '/api/records/exhibition', '/api/records/archive',
    `/api/records/artwork/${study.id}?version=1`, '/api/school/assignments', '/api/records/submission']) {
    assert.equal((await app.request(route)).status, 401, route);
  }
});

const enquiry = {
  topic: 'acquisition', name: 'Sample Visitor', email: 'visitor@example.test',
  message: 'I would like to ask about future editions.'
};
const send = (app, data = enquiry, headers = {}) => app.request('/connect/enquiry', {
  method: 'POST', body: new URLSearchParams(data), headers
});

test('enquiry intake is opt-in and sends a private auditable record to local BEEMAX review', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-enquiry-'));
  const path = join(dir, 'db.sqlite');
  const normal = await site(t);
  const app = await site(t, { publicEnquiries: true }, path);
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  assert.equal((await send(normal)).status, 403);
  assert.deepEqual(normal.kernel.publicEnquiries(), []);
  const form = await app.request('/connect?topic=acquisition');
  assert.equal(form.headers.get('referrer-policy'), 'same-origin');
  assert.match(await form.text(), /value="acquisition" selected/);
  assert.equal((await send(app, enquiry, { Origin: 'https://elsewhere.example' })).status, 403);
  assert.equal((await send(app, enquiry, { Origin: 'null' })).status, 403);
  const invalid = await send(app, { ...enquiry, email: 'invalid', message: '</textarea><script>bad</script>' });
  assert.equal(invalid.status, 422);
  assert.equal(invalid.headers.get('cache-control'), 'no-store');
  assert.doesNotMatch(await invalid.text(), /<script>/);
  assert.deepEqual(app.kernel.publicEnquiries(), []);

  const accepted = await send(app, enquiry, { Origin: app.url });
  assert.equal(accepted.status, 201);
  assert.equal(accepted.headers.get('cache-control'), 'no-store');
  const receipt = await accepted.text();
  const [{ id, topic }] = app.kernel.publicEnquiries();
  assert.equal(topic, 'acquisition');
  assert.ok(receipt.includes(id));
  assert.doesNotMatch(receipt, /visitor@example\.test|future editions/);
  const stored = app.kernel.getRequest(id);
  assert.match(stored.original, /visitor@example\.test\n\nI would like to ask about future editions\./);
  assert.deepEqual(stored.events.map(event => [event.kind, event.payload.status]), [
    ['input.registered', undefined], ['enquiry.received', 'pending-review']
  ]);
  assert.equal((await app.request(`/api/requests/${id}`)).status, 401);
  const session = new Workspace(app.kernel);
  const member = session.login(session.issueKey('Member'));
  const headers = { Cookie: `jas_session=${member.key}` };
  assert.deepEqual(await (await app.request('/api/requests', { headers })).json(), []);
  assert.equal((await app.request(`/api/requests/${id}`, { headers })).status, 404);
  assert.equal((await app.request('/connect/enquiry')).status, 404);

  const { stdout } = await exec(process.execPath, ['src/cli.js', 'enquiries'], {
    env: { ...process.env, JAS_DATABASE: path }
  });
  assert.equal(JSON.parse(stdout)[0].id, id);
  assert.doesNotMatch(stdout, /visitor@example\.test/);
});

test('public enquiry capacity rejects new intake without partially registering it', async t => {
  const app = await site(t, { sample: true });
  let oldest;
  for (let index = 0; index < 100; index++) {
    const registered = app.kernel.registerPublicEnquiry({
      source: 'Public enquiry', original: 'Synthetic fixture', type: 'question', restrictions: 'Private intake'
    }, 'general');
    if (index === 0) oldest = registered.id;
  }
  const full = await send(app);
  assert.equal(full.status, 429);
  assert.match(await full.text(), /temporarily full/);
  assert.equal(app.kernel.db.prepare('SELECT count(*) AS total FROM requests').get().total, 100);

  // Age one synthetic receipt out of the rolling window without deleting its history.
  const older = new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString();
  app.kernel.db.prepare('UPDATE public_enquiries SET received_at = ? WHERE request_id = ?').run(older, oldest);
  assert.equal((await send(app)).status, 201);
  assert.equal((await send(app)).status, 429);
  assert.equal(app.kernel.db.prepare('SELECT count(*) AS total FROM requests').get().total, 101);
  assert.deepEqual(app.kernel.getRequest(oldest).events.map(event => event.kind), ['input.registered', 'enquiry.received']);
});

test('Exhibition 001 leads the public entrance and links to a protected seven-stop tour', async t => {
  const app = await site(t);
  const home = await (await app.request('/')).text();
  const content = home.slice(home.indexOf('<main'));
  assert.equal(content.match(/<a\b[^>]*\bhref="([^"]+)"/)?.[1], '/exhibitions');
  assert.match(content, /EXHIBITION 001 · IN PREPARATION[\s\S]+id="areas"/);

  const exhibition = await (await app.request('/exhibitions')).text();
  const stops = exhibition.match(/<ol class="room-index">([\s\S]+?)<\/ol>/)?.[1];
  assert.deepEqual([...stops.matchAll(/<li>([^<]+)<\/li>/g)].map(match => match[1]), [
    'Monumental entrance', 'Cinematic threshold', 'Gallery I — Encounter',
    'Gallery II — Duality', 'Gallery III — Transformation', 'Gallery IV — Becoming',
    'Final Chamber — The Artist'
  ]);
  for (const path of ['/api/exhibition-001', '/api/records/artwork', '/api/school/assignments']) {
    assert.equal((await app.request(path)).status, 401, path);
  }
});

test('institutional links, fragment targets and shared styles resolve across all surfaces', async t => {
  const app = await site(t);
  const pages = new Map();
  for (const path of ['/', ...publicRoutes, '/workspace', '/commerce']) {
    const response = await app.request(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    pages.set(path, html);
    const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
    assert.equal(styles[0], '/design-tokens.css', path);
    assert.equal(styles.length, 3, path);
    for (const style of styles) {
      const sheet = await app.request(style);
      assert.equal(sheet.status, 200, style);
      assert.match(sheet.headers.get('content-type'), /^text\/css/);
      assert.ok((await sheet.text()).trim(), style);
    }
  }
  for (const [path, html] of pages) {
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const target = new URL(href, app.url + path);
      assert.equal(target.origin, app.url, href);
      assert.ok(pages.has(target.pathname), href);
      if (target.hash) assert.ok(pages.get(target.pathname).includes(`id="${target.hash.slice(1)}"`), href);
    }
  }
});
