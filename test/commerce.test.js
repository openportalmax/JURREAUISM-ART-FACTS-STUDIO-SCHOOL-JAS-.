import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createJasServer } from '../src/server.js';
import { Kernel } from '../src/kernel.js';
import { Workspace } from '../src/workspace.js';
import { Commerce } from '../src/commerce.js';
import { School } from '../src/school.js';
import { snapshot } from '../src/snapshot.js';
import { verifySnapshot } from '../src/verify-snapshot.js';

const route = '/api/commerce';
const keys = ['Maker', 'Reviewer', 'Operations', 'Visitor', 'Other'];

async function fixture(t, { path = ':memory:', enabled = true, restore } = {}) {
  const kernel = new Kernel(path);
  const workspace = new Workspace(kernel);
  const commerce = new Commerce(workspace);
  const signIn = async name => {
    const session = workspace.login(workspace.issueKey(name));
    return { id: workspace.account(session.key).id, key: session.key };
  };
  const [maker, reviewer, operations, visitor, other] = await Promise.all(keys.map(signIn));
  commerce.setGrant('Maker', 'catalogue', true);
  commerce.setGrant('Maker', 'review', true);
  commerce.setGrant('Reviewer', 'review', true);
  commerce.setGrant('Operations', 'operations', true);
  const server = createJasServer({ kernel, commerceSandbox: enabled }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    server.close();
    await once(server, 'close');
    kernel.close();
    if (restore) rmSync(restore, { recursive: true, force: true });
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  async function request(path, actor, input, options = {}) {
    const response = await fetch(origin + path, {
      method: input === undefined ? 'GET' : 'POST',
      headers: { ...(actor ? { Cookie: `jas_session=${actor.key}` } : {}),
        ...(input === undefined ? {} : { 'Content-Type': 'application/json' }), ...options },
      body: input === undefined ? undefined : JSON.stringify(input)
    });
    const body = response.headers.get('content-type')?.includes('application/json') ? await response.json() : await response.text();
    return { status: response.status, body, cache: response.headers.get('cache-control') };
  }
  const art = workspace.save(maker.id, 'artwork', { title: 'Private drawing', strokes: [] });
  const archive = workspace.save(maker.id, 'archive', {
    artifactKind: 'artwork', artifactId: art.id, artifactVersion: 1,
    classification: 'working', source: 'Private evidence', attribution: 'Reported maker'
  });
  return { request, kernel, workspace, commerce, maker, reviewer, operations, visitor, other, art, archive };
}

async function offer(f, details = {}) {
  const { maker, reviewer, archive, request } = f;
  const draft = await request(route + '/drafts', maker, {
    title: 'Synthetic edition', description: 'Private sandbox listing', kind: 'edition', stock: 2,
    archiveId: archive.id, archiveVersion: 1, ...details
  });
  assert.equal(draft.status, 201, JSON.stringify(draft.body));
  const path = `${route}/drafts/${draft.body.id}`;
  const price = { currency: 'USD', unit: 1200, tax: 100, discount: 200 };
  const proposal = await request(path + '/price', maker, price);
  assert.equal(proposal.status, 201);
  async function review(revision = 1, decision = 'approve', actor = reviewer) {
    return request(path + '/review', actor, { revision, decision, evidence: 'Synthetic rights and provenance checked for sandbox use.' });
  }
  return { id: draft.body.id, path, review, price };
}

test('catalogue drafts use pinned archive evidence and require current independent sandbox approval', async t => {
  const f = await fixture(t);
  const { request, maker, reviewer, visitor, workspace, archive, art, commerce } = f;
  const draft = { title: 'Private drawing', description: 'Draft', kind: 'original', stock: 1 };
  assert.equal((await request(route + '/drafts', visitor, draft)).status, 403);
  assert.equal((await request(route + '/drafts', maker, draft)).status, 400);
  assert.equal((await request(route + '/drafts', maker, { ...draft, archiveId: archive.id, archiveVersion: 2 })).status, 404);
  const original = await offer(f, { kind: 'original', stock: 1 });
  workspace.save(maker.id, 'artwork', { title: 'New drawing version', strokes: [], baseVersion: 1 }, art.id);
  workspace.save(maker.id, 'archive', { classification: 'working', source: 'New note', attribution: 'New reported name', baseVersion: 1 }, archive.id);
  assert.equal((await request(route + '/drafts', maker, { ...draft, archiveId: archive.id, archiveVersion: 2 })).status, 409);
  assert.equal((await request(route + '/drafts', visitor)).status, 403);
  assert.deepEqual((await request(route, visitor)).body.catalogue, []);
  assert.equal((await original.review(1, 'approve', maker)).status, 403);
  assert.equal((await original.review(1, 'approve', visitor)).status, 403);
  assert.equal((await original.review()).body.status, 'sandbox-approved');
  const active = (await request(route, visitor)).body.catalogue[0];
  assert.equal(active.total, 1100);
  assert.equal(active.creator, 'Reported maker');
  assert.doesNotMatch(JSON.stringify(active), /archive|private evidence|reviewed|New reported name/i);
  assert.equal(workspace.get(maker.id, 'archive', archive.id, 1).release, 'not-authorized');
  assert.equal((await request(original.path + '/price', maker, { ...original.price, discount: 1200 })).status, 400);
  assert.equal((await request(original.path + '/price', maker, { ...original.price, unit: 1400 })).body.revision, 2);
  assert.equal((await original.review(1)).status, 409);
  assert.deepEqual((await request(route, visitor)).body.catalogue, []);
  assert.equal((await original.review(2)).status, 201);
  assert.equal((await original.review(2, 'hold')).body.status, 'held');
  assert.deepEqual((await request(route, visitor)).body.catalogue, []);
  const record = (await request(route + '/drafts', reviewer)).body[0];
  assert.equal(record.archive_version, 1);
  assert.deepEqual(record.prices.map(p => p.revision), [2, 1]);
  assert.deepEqual(record.reviews.map(p => p.decision), ['hold', 'approve', 'approve']);
  commerce.setGrant('Reviewer', 'review', false);
  assert.equal((await original.review(2)).status, 403);

  const publicSite = await request('/marketplace');
  assert.match(publicSite.body, /private commerce workspace/);
  assert.doesNotMatch(publicSite.body, /Synthetic edition|Reported maker|Private evidence/);
  assert.equal((await request(route)).status, 401);
});

test('order integrity, decline, inventory, fulfillment and refunds reconcile after snapshot recovery', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-commerce-'));
  const f = await fixture(t, { path: join(dir, 'local.sqlite'), restore: dir });
  const { request, visitor, other, operations, workspace } = f;
  const product = await offer(f);
  assert.equal((await product.review()).status, 201);
  const profile = { name: 'Synthetic customer', email: 'customer@example.test', updates: false };
  await request(route + '/profile', other, { ...profile, name: 'Other profile' });
  assert.equal((await request(route + '/profile', visitor, profile, { Origin: 'https://elsewhere.example' })).status, 403);
  assert.equal((await request(route + '/profile', visitor, profile)).status, 200);
  const newOrder = (actor, key, quantity = 1) => request(route + '/orders', actor, { key, product: product.id, quantity, revision: 1 });
  const change = (actor, id, action, input = {}) => request(route + '/orders/' + id, actor, { action, ...input });
  const order = await newOrder(visitor, 'retry');
  assert.equal(order.status, 201);
  const id = order.body.id;
  assert.equal(order.body.total, 1100);
  assert.equal((await newOrder(visitor, 'retry')).body.id, id);
  assert.equal((await newOrder(visitor, 'retry', 2)).status, 409);
  assert.equal((await request(route, other)).body.orders.length, 0);
  assert.equal((await change(other, id, 'pay', { outcome: 'approve' })).status, 404);
  assert.equal((await change(visitor, id, 'fulfill', { tracking: 'Order fixture' })).status, 403);
  assert.equal((await change(operations, id, 'fulfill', { tracking: 'Order fixture' })).status, 409);
  const declined = (await newOrder(visitor, 'decline')).body.id;
  assert.equal((await change(visitor, declined, 'pay', { outcome: 'decline' })).body.status, 'declined');
  assert.equal((await change(visitor, id, 'pay', { outcome: 'approve' })).body.status, 'paid');
  assert.equal((await change(visitor, id, 'pay', { outcome: 'approve' })).body.status, 'paid');
  assert.equal((await change(visitor, id, 'cancel')).status, 409);
  assert.equal((await newOrder(other, 'oversell', 2)).status, 409);
  const stockRace = await Promise.all([
    newOrder(visitor, 'race-one'), newOrder(other, 'race-two')
  ]);
  assert.ok(stockRace.every(x => x.status === 201));
  const paid = await Promise.all([
    change(visitor, stockRace[0].body.id, 'pay', { outcome: 'approve' }),
    change(other, stockRace[1].body.id, 'pay', { outcome: 'approve' })
  ]);
  assert.deepEqual(paid.map(x => x.status).sort(), [200, 409]);
  assert.equal((await change(operations, id, 'fulfill', { tracking: 'Sandbox carrier ref' })).body.status, 'fulfilled');
  assert.equal((await change(operations, id, 'refund')).body.status, 'refunded');
  const refunded = await change(operations, id, 'refund');
  assert.equal(refunded.body.status, 'refunded');
  assert.deepEqual(refunded.body.history.map(event => event.status), ['created', 'paid', 'fulfilled', 'refunded']);
  assert.equal((await request(route, visitor)).body.catalogue[0].available, 0); // No automatic return after fulfillment.
  assert.equal((await request(route + '/operations', visitor)).status, 403);
  const report = await request(route + '/operations', operations);
  assert.equal(report.cache, 'no-store');
  assert.doesNotMatch(JSON.stringify(report.body), /customer@example\.test/);
  assert.equal(report.body.report.reconciled, true);
  assert.deepEqual(report.body.report.balances, [{ currency: 'USD', gross: 2200, tax: 100, refunds: 1100, fees: 44, net: 1056 }]);

  const paidIndex = paid.findIndex(x => x.status === 200);
  const losingActor = paidIndex === 0 ? other : visitor;
  const losingId = stockRace[1 - paidIndex].body.id;
  assert.equal((await change(losingActor, losingId, 'cancel')).body.status, 'cancelled');
  assert.equal((await change(operations, stockRace[paidIndex].body.id, 'refund')).body.status, 'refunded');
  assert.equal((await request(route, visitor)).body.catalogue[0].available, 1); // A pre-fulfillment refund returns stock.
  const final = (await request(route + '/operations', operations)).body.report;

  // Keep School, archival source and sandbox commerce in the same recovery copy.
  const school = new School(workspace);
  const member = name => {
    const session = workspace.login(workspace.issueKey(name));
    return { key: session.key, id: workspace.account(session.key).id };
  };
  const teacher = member('Recovery instructor');
  const student = member('Recovery student');
  school.setGrant('Recovery instructor', 'Recovery student', true);
  const assignment = school.assign(teacher.id, { studentId: student.id, lessonId: 'value-study', brief: 'Synthetic recovery study.' });
  const art = workspace.save(student.id, 'artwork', { title: 'Recovery study', strokes: [] });
  const study = workspace.save(student.id, 'submission', { artworkId: art.id, artworkVersion: 1,
    lessonId: 'value-study', reflection: 'Synthetic study.' });
  school.submit(student.id, assignment.id, { studyId: study.id });
  school.grade(teacher.id, assignment.id, { score: 80, feedback: 'Synthetic assessment.' });
  const archive = workspace.save(student.id, 'archive', { artifactKind: 'artwork', artifactId: art.id, artifactVersion: 1,
    classification: 'working', source: 'Synthetic source', attribution: 'Unverified' });
  workspace.save(student.id, 'artwork', { title: 'Later study', strokes: [], baseVersion: 1 }, art.id);
  workspace.save(student.id, 'archive', { classification: 'working', source: 'Corrected note',
    attribution: 'Unverified', baseVersion: 1 }, archive.id);
  const source = workspace.save(student.id, 'recovery', { title: 'Synthetic source', classification: 'located',
    attribution: 'Unverified', source: 'Test fixture', notes: 'Not an authentic institutional source.' });
  const original = Buffer.from('Synthetic recovery source bytes');
  workspace.storeOriginal(student.id, source.id, 'fixture.txt', original);
  const held = f.kernel.registerInput({ source: 'Synthetic instructor', type: 'education',
    original: 'Private recovery drill', restrictions: 'No dispatch' }, teacher.id);
  f.kernel.prepareDecision(held.id);
  f.kernel.proposeWork(held.id, { responsible: 'ICV-EDUCATION', deliverable: 'Synthetic study',
    acceptance: 'Private review', evidence: 'Local revision', boundaries: 'No dispatch' });
  const backup = join(dir, 'copy.sqlite');
  snapshot(join(dir, 'local.sqlite'), backup);
  verifySnapshot(backup);
  const recovered = new Kernel(backup);
  let recoveredServer;
  try {
    assert.deepEqual(new Commerce(new Workspace(recovered)).report(operations.id), final);
    recoveredServer = createJasServer({ kernel: recovered, commerceSandbox: true }).listen(0, '127.0.0.1');
    await once(recoveredServer, 'listening');
    const url = `http://127.0.0.1:${recoveredServer.address().port}`;
    const get = (path, member) => fetch(url + path, { headers: { Cookie: `jas_session=${member.key}` } });
    const post = (path, member) => fetch(url + path, { method: 'POST',
      headers: { Cookie: `jas_session=${member.key}`, 'Content-Type': 'application/json' }, body: '{}' });
    assert.deepEqual(await (await fetch(url + '/healthz')).json(), { status: 'ready' });
    assert.equal((await get('/api/records/artwork/' + art.id, teacher)).status, 404);
    const restoredStudy = await (await get(`/api/school/assignments/${assignment.id}/study`, teacher)).json();
    assert.equal(restoredStudy.version, 1);
    assert.equal(restoredStudy.title, 'Recovery study');
    const restoredArchive = await (await get(`/api/records/archive/${archive.id}?version=2`, student)).json();
    assert.equal(restoredArchive.artifactId, art.id);
    assert.equal(restoredArchive.artifactVersion, 1);
    const restoredOriginal = await get(`/api/recovery/${source.id}/original`, student);
    assert.equal(restoredOriginal.status, 200);
    assert.deepEqual(Buffer.from(await restoredOriginal.arrayBuffer()), original);
    const restoredReport = await (await get(route + '/operations', operations)).json();
    assert.deepEqual(restoredReport.report, final);
    new School(new Workspace(recovered)).setGrant('Recovery instructor', 'Recovery student', false);
    assert.equal((await get(`/api/school/assignments/${assignment.id}/study`, teacher)).status, 404);
    assert.equal((await get(`/api/school/assignments/${assignment.id}/study`, student)).status, 200);
    assert.equal((await get('/api/records/archive/' + archive.id, other)).status, 404);
    assert.equal((await post('/api/commerce/pay-live', visitor)).status, 404);
    assert.equal((await post(`/api/requests/${held.id}/dispatch`, teacher)).status, 404);
    assert.throws(() => recovered.db.exec('UPDATE commerce_ledger SET amount = 1'), /immutable/);
    assert.throws(() => recovered.db.exec('DELETE FROM commerce_audit'), /immutable/);
    assert.equal(recovered.db.prepare("SELECT count(*) AS count FROM commerce_audit WHERE action = 'order.refunded'").get().count, 2);
  } finally {
    if (recoveredServer) {
      recoveredServer.close();
      await once(recoveredServer, 'close');
    }
    recovered.close();
  }
});

test('holding an approved price invalidates an unpaid quote, and the sandbox is explicitly enabled', async t => {
  const f = await fixture(t);
  const { request, visitor } = f;
  const product = await offer(f);
  await product.review();
  await request(route + '/profile', visitor, { name: 'Sample', email: 'visitor@example.test', updates: true });
  const quote = await request(route + '/orders', visitor, { product: product.id, revision: 1, quantity: 1, key: 'hold-test' });
  assert.equal(quote.status, 201);
  await product.review(1, 'hold');
  assert.equal((await request(`${route}/orders/${quote.body.id}`, visitor, { action: 'pay', outcome: 'approve' })).status, 409);
  const disabled = await fixture(t, { enabled: false });
  assert.equal((await disabled.request(route, disabled.visitor)).status, 403);
  assert.equal((await disabled.request(route + '/profile', disabled.visitor, { name: 'Sample', email: 'visitor@example.test', updates: true })).status, 403);
});
