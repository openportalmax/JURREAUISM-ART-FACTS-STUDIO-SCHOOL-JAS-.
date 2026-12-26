import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Kernel, ICV_CATALOG } from '../src/kernel.js';

const sample = { source: 'test source', type: 'research', original: '  Preserve this question.\n', restrictions: 'Internal only' };

test('intake and decisions persist with the original input and ordered evidence', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-test-'));
  const file = join(dir, 'kernel.sqlite');
  try {
    let kernel = new Kernel(file);
    const receipt = kernel.registerInput(sample);
    assert.match(receipt.id, /^[0-9a-f-]{36}$/);
    const decision = kernel.prepareDecision(receipt.id);
    assert.equal(decision.strategy, 'research');
    assert.equal(decision.status, 'held-for-review');
    assert.equal(decision.evidence, 'unverified');
    kernel.close();
    kernel = new Kernel(file);
    const record = kernel.getRequest(receipt.id);
    assert.equal(record.original, sample.original);
    assert.equal(record.restrictions, sample.restrictions);
    assert.deepEqual(record.events.map(event => event.kind), ['input.registered', 'decision.proposed']);
    assert.equal(record.events[1].payload.authority, 'unverified');
    kernel.close();
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('invalid inputs do not create requests or audit events', () => {
  const kernel = new Kernel(':memory:');
  try {
    for (const invalid of [
      { ...sample, source: '' }, { ...sample, restrictions: '  ' },
      { ...sample, original: 'x'.repeat(10001) }, { ...sample, type: '__proto__' }
    ]) assert.throws(() => kernel.registerInput(invalid));
    assert.equal(kernel.db.prepare('SELECT count(*) AS n FROM requests').get().n, 0);
    assert.equal(kernel.db.prepare('SELECT count(*) AS n FROM events').get().n, 0);
  } finally { kernel.close(); }
});

test('records cannot be silently overwritten and execution fails closed', () => {
  const kernel = new Kernel(':memory:');
  try {
    const { id } = kernel.registerInput(sample);
    assert.throws(() => kernel.db.prepare('UPDATE requests SET original = ? WHERE id = ?').run('changed', id), /immutable/);
    assert.throws(() => kernel.db.prepare('DELETE FROM events WHERE request_id = ?').run(id), /immutable/);
    assert.throws(() => kernel.dispatch(id, 'ICV-TECH'), /disabled/);
    assert.throws(() => kernel.prepareDecision('missing'), /not found/);
    assert.equal(kernel.getRequest(id).original, sample.original);
    assert.equal(kernel.getRequest(id).events.length, 1);
    assert.equal(new Set(ICV_CATALOG).size, 11);
  } finally { kernel.close(); }
});

test('proposed work requires a decision, valid dependencies and remains held', () => {
  const kernel = new Kernel(':memory:');
  try {
    const { id } = kernel.registerInput(sample);
    const work = { responsible: 'ICV-RESEARCH', supporting: ['ICV-CREATIVE'], deliverable: 'A research package', acceptance: 'Sources identified', evidence: 'Source list', boundaries: 'No external action' };
    assert.throws(() => kernel.proposeWork(id, work), /decision proposal/);
    kernel.prepareDecision(id);
    assert.throws(() => kernel.proposeWork(id, { ...work, dependencies: ['missing'] }), /dependency/);
    assert.throws(() => kernel.proposeWork(id, { ...work, responsible: 'ICV-UNKNOWN' }), /unknown/);
    assert.throws(() => kernel.proposeWork(id, { ...work, supporting: ['ICV-RESEARCH'] }), /supporting/);
    const first = kernel.proposeWork(id, work);
    const second = kernel.proposeWork(id, { ...work, dependencies: [first.id] });
    assert.deepEqual(second.dependencies, [first.id]);
    assert.equal(second.status, 'held-for-review');
    assert.equal(second.authority, 'unverified');
    assert.throws(() => kernel.db.prepare('DELETE FROM work_packages WHERE id = ?').run(first.id), /immutable/);
    assert.deepEqual(kernel.getRequest(id).events.map(event => event.kind), ['input.registered', 'decision.proposed', 'work.proposed', 'work.proposed']);
    assert.throws(() => kernel.dispatch(second.id), /disabled/);
  } finally { kernel.close(); }
});
