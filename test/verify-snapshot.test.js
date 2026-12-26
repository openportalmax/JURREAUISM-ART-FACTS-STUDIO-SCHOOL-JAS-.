import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { Kernel } from '../src/kernel.js';
import { Workspace } from '../src/workspace.js';
import { snapshot } from '../src/snapshot.js';
import { verifySnapshot } from '../src/verify-snapshot.js';
import { qualityDimensions } from '../src/art-quality.js';

test('a stored workspace snapshot is verified read-only and corruption is rejected', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-verify-copy-'));
  const source = join(dir, 'live.sqlite');
  const backup = join(dir, 'copy.sqlite');
  const kernel = new Kernel(source);
  try {
    const workspace = new Workspace(kernel);
    const session = workspace.login(workspace.issueKey('Synthetic custodian'));
    const owner = workspace.account(session.key).id;
    const record = workspace.save(owner, 'recovery', {
      target: 'MH-ART-001', title: 'Synthetic private title', classification: 'located',
      attribution: 'Unverified', source: 'Synthetic source', notes: 'Test only'
    });
    workspace.storeOriginal(owner, record.id, 'fixture.bin', Buffer.from('private fixture bytes'));
    snapshot(source, backup);
  } finally {
    kernel.close();
  }
  try {
    const digest = () => createHash('sha256').update(readFileSync(backup)).digest('hex');
    const before = digest();
    verifySnapshot(backup);
    const result = spawnSync(process.execPath, ['src/verify-snapshot.js', backup], { encoding: 'utf8' });
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Local snapshot checks passed/);
    assert.doesNotMatch(result.stdout + result.stderr, /private fixture bytes|Synthetic private title/);
    assert.equal(digest(), before);

    const corrupt = join(dir, 'corrupt.sqlite');
    copyFileSync(backup, corrupt);
    const broken = new DatabaseSync(corrupt);
    broken.exec("DROP TRIGGER recovery_originals_no_update; UPDATE recovery_originals SET bytes = x'0001'");
    broken.close();
    assert.throws(() => verifySnapshot(corrupt), /Preserved source integrity check failed/);
    const failure = spawnSync(process.execPath, ['src/verify-snapshot.js', corrupt], { encoding: 'utf8' });
    assert.equal(failure.status, 1);
    assert.doesNotMatch(failure.stdout + failure.stderr, /private fixture bytes|Synthetic private title/);

    const orphan = join(dir, 'orphan.sqlite');
    copyFileSync(backup, orphan);
    const disconnected = new DatabaseSync(orphan);
    disconnected.exec("DROP TRIGGER recovery_originals_no_update; UPDATE recovery_originals SET record_id = 'missing'");
    disconnected.close();
    assert.throws(() => verifySnapshot(orphan), /Preserved source record is missing/);

    const invalidOwner = join(dir, 'invalid-owner.sqlite');
    copyFileSync(backup, invalidOwner);
    const inconsistent = new DatabaseSync(invalidOwner);
    inconsistent.exec("PRAGMA foreign_keys = OFF; DROP TRIGGER studio_records_no_update; UPDATE studio_records SET owner = 'missing'");
    inconsistent.close();
    assert.throws(() => verifySnapshot(invalidOwner), /Snapshot integrity check failed/);

    const incomplete = join(dir, 'incomplete.sqlite');
    const empty = new DatabaseSync(incomplete);
    empty.close();
    assert.throws(() => verifySnapshot(incomplete), /Required JAS workspace tables are missing/);
    const missing = join(dir, 'missing.sqlite');
    assert.throws(() => verifySnapshot(missing));
    assert.equal(existsSync(missing), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('snapshot verification rejects broken and cross-account pinned revisions without changing the backup', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-verify-links-'));
  const source = join(dir, 'live.sqlite');
  const backup = join(dir, 'backup.sqlite');
  let owner, other, otherArt, art, study, exhibition, archive, review, copy;
  const kernel = new Kernel(source);
  try {
    const workspace = new Workspace(kernel);
    const account = name => workspace.account(workspace.login(workspace.issueKey(name)).key).id;
    owner = account('Artist');
    other = account('Other artist');
    otherArt = workspace.save(other, 'artwork', { title: 'Other artwork', strokes: [] });
    art = workspace.save(owner, 'artwork', { title: 'First artwork', strokes: [] });
    copy = workspace.save(owner, 'artwork', { title: 'Study copy', strokes: [], studySource: { id: art.id, version: 1 } });
    study = workspace.save(owner, 'submission', { artworkId: art.id, artworkVersion: 1, lessonId: 'value-study', reflection: 'A study.' });
    exhibition = workspace.save(owner, 'exhibition', { artworkId: art.id, artworkVersion: 1, title: 'Draft', label: 'Private.' });
    archive = workspace.save(owner, 'archive', { artifactKind: 'exhibition', artifactId: exhibition.id, artifactVersion: 1,
      classification: 'working', attribution: 'Unverified', source: 'Fixture' });
    review = workspace.save(owner, 'art-review', { artworkId: art.id, artworkVersion: 1,
      scores: Object.fromEntries(qualityDimensions.map(item => [item.id, 0])), notes: 'Fixture' });
    snapshot(source, backup);
  } finally {
    kernel.close();
  }
  try {
    const original = readFileSync(backup);
    verifySnapshot(backup);
    const recovered = join(dir, 'recovered.sqlite');
    snapshot(backup, recovered);
    verifySnapshot(recovered);
    const restoredKernel = new Kernel(recovered);
    try {
      const restored = new Workspace(restoredKernel);
      assert.equal(restored.get(owner, 'submission', study.id).artworkVersion, 1);
      assert.equal(restored.get(owner, 'exhibition', exhibition.id).artworkId, art.id);
      assert.equal(restored.get(owner, 'archive', archive.id).artifactId, exhibition.id);
      assert.equal(restored.get(owner, 'artwork', copy.id).studySource.id, art.id);
      assert.throws(() => restored.get(other, 'artwork', art.id), /Record not found/);
    } finally {
      restoredKernel.close();
    }
    const cases = [
      ['submission', study.id, data => ({ ...data, artworkId: otherArt.id })],
      ['exhibition', exhibition.id, data => ({ ...data, artworkVersion: 2 })],
      ['archive', archive.id, data => ({ ...data, artifactKind: 'artwork' })],
      ['art-review', review.id, data => ({ ...data, artworkVersion: '1' })],
      ['artwork', copy.id, data => ({ ...data, studySource: { id: otherArt.id, version: 1 } })],
      ['submission', study.id, () => '{ invalid JSON']
    ];
    for (const [index, [kind, id, mutate]] of cases.entries()) {
      const path = join(dir, `broken-${index}.sqlite`);
      copyFileSync(backup, path);
      const db = new DatabaseSync(path);
      try {
        const row = db.prepare('SELECT payload FROM studio_records WHERE owner = ? AND kind = ? AND id = ?').get(owner, kind, id);
        const changed = mutate(JSON.parse(row.payload));
        db.exec('DROP TRIGGER studio_records_no_update');
        db.prepare('UPDATE studio_records SET payload = ? WHERE owner = ? AND kind = ? AND id = ?')
          .run(typeof changed === 'string' ? changed : JSON.stringify(changed), owner, kind, id);
      } finally {
        db.close();
      }
      assert.throws(() => verifySnapshot(path), /Snapshot revision link check failed/);
    }
    assert.deepEqual(readFileSync(backup), original);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
