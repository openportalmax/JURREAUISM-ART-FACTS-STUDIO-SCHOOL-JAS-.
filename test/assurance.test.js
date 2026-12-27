import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collect, conflicts, digest, preserve } from '../src/assurance.js';

test('assurance preflight separates projects, contributors, revisions and appointment validity', () => {
  const subject = { project: 'sample', revision: 'v2', contributors: ['author', 'implementer'], contributorsComplete: true };
  const valid = { reviewer: 'third', project: 'sample', revision: 'v2', starts: 2, expires: 5, revoked: false, independent: true };
  assert.deepEqual(conflicts(subject, valid, 3), []);
  assert.ok(conflicts(subject, null, 3).length);
  assert.ok(conflicts({ ...subject, contributorsComplete: false }, valid, 3).length);
  for (const change of [{ reviewer: 'author' }, { reviewer: 'implementer' }, { project: 'other' },
    { revision: 'v1' }, { starts: 4 }, { expires: 3 }, { revoked: true }, { independent: false }]) {
    assert.ok(conflicts(subject, { ...valid, ...change }, 3).length);
  }
});

test('only pinned direct files qualify; changed evidence requires re-review and cannot overwrite history', t => {
  const root = mkdtempSync(join(tmpdir(), 'assurance-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const file = join(root, 'input');
  writeFileSync(file, 'original');
  const manifest = digest('original') + '  input\n';
  const pin = digest(manifest);
  assert.equal(collect(root, manifest, pin).get('input').bytes.toString(), 'original');
  const report = join(root, 'report');
  const receipt = preserve(report, { revision: pin, recommendation: 'BLOCKED' });
  assert.throws(() => preserve(report, { decision: 'PASS' }), { code: 'EEXIST' });
  assert.equal(digest(readFileSync(report)), receipt);
  writeFileSync(file, 'edit');
  assert.throws(() => collect(root, manifest, pin), /Re-review/);
  assert.throws(() => collect(root, digest('edit') + '  input\n', pin), /Unrecognized/);
  writeFileSync(file, 'original');
  symlinkSync(file, join(root, 'alias'));
  for (const invalid of [manifest + manifest, manifest.replace('input', '../input'), digest('edit') + '  alias']) {
    assert.throws(() => collect(root, invalid, digest(invalid)), /evidence/);
  }
});
