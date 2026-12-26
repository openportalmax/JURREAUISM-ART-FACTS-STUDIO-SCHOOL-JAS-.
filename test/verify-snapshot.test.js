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
