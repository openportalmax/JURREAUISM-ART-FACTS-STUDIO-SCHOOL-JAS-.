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
import { School } from '../src/school.js';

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

test('older School backups without lesson tables remain verifiable and migrate without losing assignments', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-legacy-school-'));
  const source = join(dir, 'old.sqlite');
  const backup = join(dir, 'backup.sqlite');
  const kernel = new Kernel(source);
  let student, assignment;
  try {
    const workspace = new Workspace(kernel);
    const account = name => workspace.account(workspace.login(workspace.issueKey(name)).key).id;
    const instructor = account('Legacy instructor');
    student = account('Legacy student');
    const school = new School(workspace);
    school.setGrant('Legacy instructor', 'Legacy student', true);
    assignment = school.assign(instructor, { studentId: student, lessonId: 'value-study', brief: 'A legacy assignment.' });
    // A backup from before lesson authoring has none of its tables.
    kernel.db.exec(`
      DROP VIEW school_active_enrolments;
      DROP TABLE school_course_assignments;
      DROP TABLE school_withdrawals;
      DROP TABLE school_enrolments;
      DROP TABLE school_course_events;
      DROP TABLE school_curriculum_lessons;
      DROP TABLE school_curriculum_revisions;
      DROP TABLE school_curricula;
      DROP TABLE school_lesson_research;
      DROP TABLE school_lessons;
      DROP TABLE school_lesson_authors;
    `);
    snapshot(source, backup);
  } finally {
    kernel.close();
  }
  try {
    verifySnapshot(backup);
    const restored = new Kernel(backup);
    try {
      const school = new School(new Workspace(restored));
      assert.equal(school.visibleAssignments(student)[0].id, assignment.id);
      assert.equal(school.visibleAssignments(student)[0].lessonId, 'value-study');
    } finally {
      restored.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('snapshot verification rejects School submissions linked to another student, a missing study, or the wrong lesson', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-school-links-'));
  const source = join(dir, 'live.sqlite');
  const backup = join(dir, 'backup.sqlite');
  let assignment, otherStudy, wrongLessonStudy;
  const kernel = new Kernel(source);
  try {
    const workspace = new Workspace(kernel);
    const school = new School(workspace);
    const account = name => workspace.account(workspace.login(workspace.issueKey(name)).key).id;
    const instructor = account('Teacher');
    const student = account('Student');
    const other = account('Other student');
    school.setGrant('Teacher', 'Student', true);
    assignment = school.assign(instructor, { studentId: student, lessonId: 'value-study', brief: 'A private exercise.' });
    const makeStudy = (owner, lessonId) => {
      const artwork = workspace.save(owner, 'artwork', { title: 'Private artwork', strokes: [] });
      return workspace.save(owner, 'submission', {
        artworkId: artwork.id, artworkVersion: 1, lessonId, reflection: 'Private reflection.'
      });
    };
    const study = makeStudy(student, 'value-study');
    otherStudy = makeStudy(other, 'value-study');
    wrongLessonStudy = makeStudy(student, 'negative-space');
    school.submit(student, assignment.id, { studyId: study.id });
    snapshot(source, backup);
  } finally {
    kernel.close();
  }
  try {
    const original = readFileSync(backup);
    verifySnapshot(backup);
    for (const [index, studyId] of [otherStudy.id, 'missing-study', wrongLessonStudy.id].entries()) {
      const path = join(dir, `broken-${index}.sqlite`);
      copyFileSync(backup, path);
      const db = new DatabaseSync(path);
      try {
        db.exec('DROP TRIGGER school_submissions_no_update');
        db.prepare('UPDATE school_submissions SET study_id = ? WHERE assignment = ?').run(studyId, assignment.id);
      } finally {
        db.close();
      }
      assert.throws(() => verifySnapshot(path), /Snapshot School submission link check failed/);
      const failure = spawnSync(process.execPath, ['src/verify-snapshot.js', path], { encoding: 'utf8' });
      assert.equal(failure.status, 1);
      assert.doesNotMatch(failure.stdout + failure.stderr, /Private artwork|Private reflection/);
    }
    assert.deepEqual(readFileSync(backup), original);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('snapshot verification preserves the archive and source links of each private rights evidence revision', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-rights-links-'));
  const source = join(dir, 'live.sqlite');
  const backup = join(dir, 'backup.sqlite');
  let owner, evidence, otherArchive, otherSource, secondArchive, secondArt, correctedSource;
  const kernel = new Kernel(source);
  try {
    const workspace = new Workspace(kernel);
    const account = name => workspace.account(workspace.login(workspace.issueKey(name)).key).id;
    owner = account('Rights owner');
    const other = account('Another owner');
    const makeArchive = who => {
      const art = workspace.save(who, 'artwork', { title: 'Private artwork', strokes: [] });
      const archive = workspace.save(who, 'archive', { artifactKind: 'artwork', artifactId: art.id, artifactVersion: 1,
        classification: 'working', attribution: 'Unverified', source: 'Private fixture' });
      return { art, archive };
    };
    const makeSource = who => {
      const entry = workspace.save(who, 'recovery', { title: 'Private source', classification: 'located',
        attribution: 'Unverified', source: 'Private fixture', notes: 'Synthetic only' });
      workspace.storeOriginal(who, entry.id, 'private-source.txt', Buffer.from('private fixture bytes'));
      return entry;
    };
    const { archive } = makeArchive(owner);
    ({ archive: otherArchive } = makeArchive(other));
    ({ art: secondArt, archive: secondArchive } = makeArchive(owner));
    const original = makeSource(owner);
    correctedSource = makeSource(owner);
    otherSource = makeSource(other);
    const input = { archiveId: archive.id, archiveVersion: 1, recoveryId: original.id, recoveryVersion: 1,
      rightsPosition: 'unknown', scope: 'Private test; rights unverified.' };
    evidence = workspace.save(owner, 'rights-evidence', input);
    workspace.save(owner, 'rights-evidence', { ...input, baseVersion: 1, recoveryId: correctedSource.id }, evidence.id);
    snapshot(source, backup);
  } finally {
    kernel.close();
  }
  try {
    const originalBytes = readFileSync(backup);
    verifySnapshot(backup);
    const changes = [
      data => ({ ...data, archiveId: otherArchive.id }),
      data => ({ ...data, recoveryId: otherSource.id }),
      data => ({ ...data, recoveryVersion: 99 }),
      data => ({ ...data, sha256: '0'.repeat(64) }),
      data => ({ ...data, byteLength: data.byteLength + 1 }),
      data => ({ ...data, fileName: 'different.txt' }),
      data => ({ ...data, artifactId: secondArt.id }),
      data => ({ ...data, archiveId: secondArchive.id, artifactId: secondArt.id, artifactVersion: 1 })
    ];
    for (const [index, change] of changes.entries()) {
      const path = join(dir, `broken-${index}.sqlite`);
      copyFileSync(backup, path);
      const db = new DatabaseSync(path);
      try {
        const row = db.prepare("SELECT payload FROM studio_records WHERE owner = ? AND kind = 'rights-evidence' AND id = ? AND version = 2").get(owner, evidence.id);
        db.exec('DROP TRIGGER studio_records_no_update');
        db.prepare("UPDATE studio_records SET payload = ? WHERE owner = ? AND kind = 'rights-evidence' AND id = ? AND version = 2")
          .run(JSON.stringify(change(JSON.parse(row.payload))), owner, evidence.id);
      } finally {
        db.close();
      }
      assert.throws(() => verifySnapshot(path), /Snapshot rights evidence link check failed/);
      const failure = spawnSync(process.execPath, ['src/verify-snapshot.js', path], { encoding: 'utf8' });
      assert.equal(failure.status, 1);
      assert.doesNotMatch(failure.stdout + failure.stderr, /Private artwork|Private source|private fixture bytes/);
    }
    const missingOriginal = join(dir, 'missing-original.sqlite');
    copyFileSync(backup, missingOriginal);
    const db = new DatabaseSync(missingOriginal);
    try {
      db.exec('DROP TRIGGER recovery_originals_no_delete');
      db.prepare('DELETE FROM recovery_originals WHERE owner = ? AND record_id = ?').run(owner, correctedSource.id);
    } finally {
      db.close();
    }
    assert.throws(() => verifySnapshot(missingOriginal), /Snapshot rights evidence link check failed/);
    assert.deepEqual(readFileSync(backup), originalBytes);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('snapshot verification rejects corrupted qualification evidence and forged decisions', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-qualification-links-'));
  const source = join(dir, 'live.sqlite');
  const backup = join(dir, 'backup.sqlite');
  let owner, otherArt, draft, recovery;
  const kernel = new Kernel(source);
  try {
    const workspace = new Workspace(kernel);
    const account = name => workspace.account(workspace.login(workspace.issueKey(name)).key).id;
    owner = account('Qualification owner');
    const other = account('Other member');
    const art = workspace.save(owner, 'artwork', { title: 'Private artwork', strokes: [] });
    otherArt = workspace.save(other, 'artwork', { title: 'Other artwork', strokes: [] });
    recovery = workspace.save(owner, 'recovery', { title: 'Private source', classification: 'located',
      attribution: 'Unverified', source: 'Synthetic fixture', notes: 'No institutional approval.' });
    const input = { title: 'Private case', target: 'M18.13', criteria: 'Independent review',
      criteriaSource: 'Synthetic fixture', implementer: 'Reported owner',
      evidence: [{ kind: 'artwork', id: art.id, version: 1 }, { kind: 'recovery', id: recovery.id, version: 1 }] };
    const beforeFile = workspace.save(owner, 'qualification-draft', input);
    assert.equal(beforeFile.evidence[1].sourceSha256, null);
    workspace.storeOriginal(owner, recovery.id, 'private-evidence.txt', Buffer.from('private qualification fixture'));
    draft = workspace.save(owner, 'qualification-draft', input);
    workspace.save(owner, 'qualification-draft', { ...input, baseVersion: 1, findings: 'Still unverified' }, draft.id);
    snapshot(source, backup);
  } finally {
    kernel.close();
  }
  try {
    const original = readFileSync(backup);
    verifySnapshot(backup);
    const changes = [
      data => ({ ...data, evidence: [{ ...data.evidence[0], id: otherArt.id }, data.evidence[1]] }),
      data => ({ ...data, evidence: [{ ...data.evidence[0], version: 2 }, data.evidence[1]] }),
      data => ({ ...data, evidence: [{ ...data.evidence[0], kind: 'qualification-draft' }, data.evidence[1]] }),
      data => ({ ...data, evidence: [data.evidence[0], { ...data.evidence[1], sourceSha256: '0'.repeat(64) }] }),
      data => ({ ...data, evidence: [{ ...data.evidence[0], sourceSha256: '0'.repeat(64) }, data.evidence[1]] }),
      data => ({ ...data, evidence: [data.evidence[0], data.evidence[0]] }),
      data => ({ ...data, disposition: 'PASS' }),
      data => ({ ...data, authority: 'approved' }),
      data => ({ ...data, signature: 'signed' }),
      data => ({ ...data, release: 'authorized' }),
      data => ({ ...data, target: 'M19' }),
      data => ({ ...data, target: 'M77' })
    ];
    for (const [index, change] of changes.entries()) {
      const path = join(dir, `broken-${index}.sqlite`);
      copyFileSync(backup, path);
      const db = new DatabaseSync(path);
      try {
        const row = db.prepare("SELECT payload FROM studio_records WHERE owner = ? AND kind = 'qualification-draft' AND id = ? AND version = 2").get(owner, draft.id);
        db.exec('DROP TRIGGER studio_records_no_update');
        db.prepare("UPDATE studio_records SET payload = ? WHERE owner = ? AND kind = 'qualification-draft' AND id = ? AND version = 2")
          .run(JSON.stringify(change(JSON.parse(row.payload))), owner, draft.id);
      } finally {
        db.close();
      }
      assert.throws(() => verifySnapshot(path), /Snapshot qualification evidence check failed/);
      const failure = spawnSync(process.execPath, ['src/verify-snapshot.js', path], { encoding: 'utf8' });
      assert.equal(failure.status, 1);
      assert.doesNotMatch(failure.stdout + failure.stderr, /Private artwork|Private source|private qualification fixture/);
    }
    const missing = join(dir, 'missing-original.sqlite');
    copyFileSync(backup, missing);
    const db = new DatabaseSync(missing);
    try {
      db.exec('DROP TRIGGER recovery_originals_no_delete');
      db.prepare('DELETE FROM recovery_originals WHERE owner = ? AND record_id = ?').run(owner, recovery.id);
    } finally {
      db.close();
    }
    assert.throws(() => verifySnapshot(missing), /Snapshot qualification evidence check failed/);
    assert.deepEqual(readFileSync(backup), original);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
