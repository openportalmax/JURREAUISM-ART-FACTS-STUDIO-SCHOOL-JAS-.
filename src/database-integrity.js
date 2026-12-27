import { sourceIntegrityValid } from './source-integrity.js';
import { lessons, qualificationEvidenceKinds, qualificationTargetPattern } from './workspace.js';

function verifyRevisionLinks(db) {
  const find = db.prepare('SELECT title FROM studio_records WHERE owner = ? AND kind = ? AND id = ? AND version = ?');
  const kinds = new Set(['artwork', 'research', 'exhibition']);
  const invalid = () => { throw new Error('Snapshot revision link check failed.'); };
  const check = (owner, kind, id, version) => {
    if (typeof id !== 'string' || !id || !Number.isSafeInteger(version) || version < 1) invalid();
    const record = find.get(owner, kind, id, version);
    if (!record) invalid();
    return record;
  };
  const records = db.prepare(`SELECT owner, kind, payload FROM studio_records
    WHERE kind IN ('artwork', 'submission', 'exhibition', 'art-review', 'archive', 'research')`);
  for (const { owner, kind, payload } of records.iterate()) {
    let data;
    try { data = JSON.parse(payload); } catch { invalid(); }
    if (!data || typeof data !== 'object' || Array.isArray(data)) invalid();
    if (kind === 'artwork' && data.studySource !== undefined) {
      if (!data.studySource || typeof data.studySource !== 'object' || Array.isArray(data.studySource)) invalid();
      check(owner, 'artwork', data.studySource.id, data.studySource.version);
    } else if (kind === 'submission' || kind === 'exhibition' || kind === 'art-review') {
      check(owner, 'artwork', data.artworkId, data.artworkVersion);
    } else if (kind === 'archive') {
      if (!kinds.has(data.artifactKind)) invalid();
      check(owner, data.artifactKind, data.artifactId, data.artifactVersion);
    } else if (kind === 'research' && data.citationSource !== undefined) {
      const ref = data.citationSource;
      if (!ref || typeof ref !== 'object' || Array.isArray(ref)
          || check(owner, 'recovery', ref.id, ref.version).title !== ref.title) invalid();
    }
  }
}

function verifyAssignedLessons(db, hasLessons) {
  const find = hasLessons && db.prepare('SELECT 1 FROM school_lessons WHERE id = ? AND instructor = ?');
  for (const assignment of db.prepare('SELECT instructor, lesson FROM school_assignments').iterate()) {
    if (!lessons.some(item => item.id === assignment.lesson)
        && (!find || !find.get(assignment.lesson, assignment.instructor))) {
      throw new Error('Snapshot lesson link check failed.');
    }
  }
}

function verifyLessonResearch(db) {
  const mismatch = db.prepare(`SELECT 1 FROM school_lesson_research p JOIN school_lessons l ON l.id = p.lesson
    WHERE p.instructor <> l.instructor LIMIT 1`).get();
  if (mismatch) throw new Error('Snapshot lesson research link check failed.');
}

function verifyCourseLinks(db) {
  const invalid = db.prepare(`SELECT 1 FROM school_curriculum_lessons p
      JOIN school_curricula c ON c.id = p.curriculum JOIN school_lessons l ON l.id = p.lesson
      WHERE c.instructor <> l.instructor
    UNION ALL SELECT 1 FROM school_curriculum_revisions r
      LEFT JOIN school_curriculum_lessons p ON p.curriculum = r.curriculum AND p.version = r.version
      GROUP BY r.curriculum, r.version HAVING count(p.position) = 0 OR count(p.position) <> max(p.position)
    UNION ALL SELECT 1 FROM school_curricula c LEFT JOIN school_curriculum_revisions r ON r.curriculum = c.id
      GROUP BY c.id HAVING count(r.version) = 0 OR count(r.version) <> max(r.version)
    UNION ALL SELECT 1 FROM school_course_assignments p JOIN school_enrolments e ON e.id = p.enrolment
      JOIN school_curricula c ON c.id = e.curriculum JOIN school_assignments a ON a.id = p.assignment
      WHERE a.instructor <> c.instructor OR a.student <> e.student OR NOT EXISTS (
        SELECT 1 FROM school_curriculum_lessons l WHERE l.curriculum = e.curriculum AND l.version = e.version AND l.lesson = a.lesson
      )
    UNION ALL SELECT 1 FROM school_enrolments e JOIN school_curricula c ON c.id = e.curriculum
      LEFT JOIN school_withdrawals w ON w.enrolment = e.id
      WHERE e.student = c.instructor OR (w.actor <> e.student AND w.actor <> c.instructor) OR NOT EXISTS (
        SELECT 1 FROM school_course_events s WHERE s.curriculum = e.curriculum AND s.version = e.version AND s.state = 'open'
      )
    UNION ALL SELECT 1 FROM school_active_enrolments GROUP BY curriculum, student HAVING count(*) > 1
    LIMIT 1`).get();
  if (invalid) throw new Error('Snapshot School curriculum or enrolment link check failed.');
}

function verifyRehearsalLessonEvidence(db, hasLessons) {
  const find = hasLessons && db.prepare('SELECT title FROM school_lessons WHERE instructor = ? AND id = ?');
  const events = db.prepare(`SELECT e.actor, e.details, a.assignee, p.proposal FROM rehearsal_events e
    JOIN rehearsal_assignments a ON a.id = e.assignment JOIN work_packages p ON p.id = a.proposal
    WHERE e.state = 'evidence-submitted'`);
  const invalid = () => { throw new Error('Snapshot rehearsal lesson evidence check failed.'); };
  for (const { actor, details, assignee, proposal } of events.iterate()) {
    let ref;
    try { ref = JSON.parse(details)?.evidence; } catch { invalid(); }
    if (ref?.kind !== 'lesson') continue;
    let responsible;
    try { responsible = JSON.parse(proposal)?.responsible; } catch { invalid(); }
    if (actor !== assignee || responsible !== 'ICV-EDUCATION' || ref.revision !== 1
        || typeof ref.id !== 'string' || typeof ref.title !== 'string'
        || !find || find.get(assignee, ref.id)?.title !== ref.title) invalid();
  }
}

function verifySchoolSubmissions(db) {
  const findStudy = db.prepare(`SELECT payload FROM studio_records
    WHERE owner = ? AND kind = 'submission' AND id = ? ORDER BY version DESC LIMIT 1`);
  const submissions = db.prepare(`SELECT a.student, a.lesson, s.study_id FROM school_submissions s
    JOIN school_assignments a ON a.id = s.assignment`);
  for (const { student, lesson, study_id: studyId } of submissions.iterate()) {
    const study = findStudy.get(student, studyId);
    // JSON validity is checked by verifyRevisionLinks before this function is called.
    if (!study || JSON.parse(study.payload).lessonId !== lesson) {
      throw new Error('Snapshot School submission link check failed.');
    }
  }
}

function verifyRightsEvidence(db) {
  const findRecord = db.prepare('SELECT payload FROM studio_records WHERE owner = ? AND kind = ? AND id = ? AND version = ?');
  const findOriginal = db.prepare('SELECT file_name, byte_length, sha256 FROM recovery_originals WHERE owner = ? AND record_id = ?');
  const records = db.prepare("SELECT owner, id, payload FROM studio_records WHERE kind = 'rights-evidence' ORDER BY owner, id, version");
  const invalid = () => { throw new Error('Snapshot rights evidence link check failed.'); };
  let previousKey, previousArchive;
  for (const { owner, id, payload } of records.iterate()) {
    let data, archive;
    try { data = JSON.parse(payload); } catch { invalid(); }
    if (!data || typeof data !== 'object' || Array.isArray(data)
        || typeof data.archiveId !== 'string' || !data.archiveId
        || !Number.isSafeInteger(data.archiveVersion) || data.archiveVersion < 1
        || typeof data.recoveryId !== 'string' || !data.recoveryId
        || !Number.isSafeInteger(data.recoveryVersion) || data.recoveryVersion < 1) invalid();
    const archiveRow = findRecord.get(owner, 'archive', data.archiveId, data.archiveVersion);
    if (!archiveRow || !findRecord.get(owner, 'recovery', data.recoveryId, data.recoveryVersion)) invalid();
    try { archive = JSON.parse(archiveRow.payload); } catch { invalid(); }
    const original = findOriginal.get(owner, data.recoveryId);
    if (!archive || archive.artifactKind !== 'artwork' || archive.artifactId !== data.artifactId
        || archive.artifactVersion !== data.artifactVersion || !original
        || original.file_name !== data.fileName || original.byte_length !== data.byteLength
        || original.sha256 !== data.sha256) invalid();
    const key = JSON.stringify([owner, id]);
    if (key === previousKey && (previousArchive.id !== data.archiveId || previousArchive.version !== data.archiveVersion)) invalid();
    previousKey = key;
    previousArchive = { id: data.archiveId, version: data.archiveVersion };
  }
}

function verifyQualificationDrafts(db) {
  const kinds = new Set(qualificationEvidenceKinds);
  const findRecord = db.prepare('SELECT 1 FROM studio_records WHERE owner = ? AND kind = ? AND id = ? AND version = ?');
  const findOriginal = db.prepare('SELECT sha256 FROM recovery_originals WHERE owner = ? AND record_id = ?');
  const records = db.prepare("SELECT owner, id, payload FROM studio_records WHERE kind = 'qualification-draft' ORDER BY owner, id, version");
  const invalid = () => { throw new Error('Snapshot qualification evidence check failed.'); };
  let previousKey, previousTarget;
  for (const { owner, id, payload } of records.iterate()) {
    let data;
    try { data = JSON.parse(payload); } catch { invalid(); }
    if (!data || typeof data !== 'object' || Array.isArray(data) || typeof data.target !== 'string' || !qualificationTargetPattern.test(data.target)
        || data.disposition !== 'BLOCKED' || data.authority !== 'unverified' || data.independence !== 'unverified'
        || data.reviewerAssignment !== 'unverified' || data.evidenceAdmissibility !== 'unverified'
        || data.signature !== 'not-signed' || data.release !== 'not-authorized'
        || !Array.isArray(data.evidence) || data.evidence.length > 12) invalid();
    const key = JSON.stringify([owner, id]);
    if (key === previousKey && data.target !== previousTarget) invalid();
    previousKey = key;
    previousTarget = data.target;
    const seen = new Set();
    for (const ref of data.evidence) {
      if (!ref || typeof ref !== 'object' || Array.isArray(ref) || !kinds.has(ref.kind)
          || typeof ref.id !== 'string' || !ref.id || !Number.isSafeInteger(ref.version) || ref.version < 1
          || !findRecord.get(owner, ref.kind, ref.id, ref.version)) invalid();
      const refKey = JSON.stringify([ref.kind, ref.id, ref.version]);
      if (seen.has(refKey)) invalid();
      seen.add(refKey);
      if (ref.sourceSha256 !== null) {
        if (ref.kind !== 'recovery' || typeof ref.sourceSha256 !== 'string'
            || findOriginal.get(owner, ref.id)?.sha256 !== ref.sourceSha256) invalid();
      }
    }
  }
}

// Checks are local evidence about this database, not an authenticity or release decision.
export function verifyDatabase(db, { requireWorkspace = false, thorough = false } = {}) {
  const integrity = db.prepare(thorough ? 'PRAGMA integrity_check' : 'PRAGMA quick_check').all();
  const invalidRefs = db.prepare('PRAGMA foreign_key_check').get();
  if (integrity.length !== 1 || integrity[0][thorough ? 'integrity_check' : 'quick_check'] !== 'ok' || invalidRefs) {
    throw new Error('Snapshot integrity check failed.');
  }
  const table = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?");
  const hasOriginals = !!table.get('recovery_originals');
  const hasLessons = !!table.get('school_lessons');
  if (table.get('school_lesson_research')) {
    if (!hasLessons) throw new Error('Snapshot lesson research link check failed.');
    verifyLessonResearch(db);
  }
  const courseTables = ['school_curricula', 'school_curriculum_revisions', 'school_curriculum_lessons',
    'school_course_events', 'school_enrolments', 'school_withdrawals', 'school_course_assignments'];
  if (courseTables.some(name => table.get(name))) {
    const view = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'view' AND name = 'school_active_enrolments'").get();
    if (!hasLessons || !table.get('school_assignments') || !view || !courseTables.every(name => table.get(name))) {
      throw new Error('Snapshot School curriculum schema is incomplete.');
    }
    verifyCourseLinks(db);
  }
  if (table.get('rehearsal_events')) verifyRehearsalLessonEvidence(db, hasLessons);
  if (requireWorkspace) {
    const required = ['requests', 'events', 'work_packages', 'studio_accounts', 'studio_sessions', 'studio_records', 'recovery_originals'];
    if (!required.every(name => table.get(name))) throw new Error('Required JAS workspace tables are missing.');
    const orphan = db.prepare(`SELECT 1 FROM recovery_originals o WHERE NOT EXISTS (
      SELECT 1 FROM studio_records r WHERE r.owner = o.owner AND r.id = o.record_id AND r.kind = 'recovery'
    ) LIMIT 1`).get();
    if (orphan) throw new Error('Preserved source record is missing.');
    verifyRevisionLinks(db);
    verifyRightsEvidence(db);
    verifyQualificationDrafts(db);
    if (table.get('school_assignments')) verifyAssignedLessons(db, hasLessons);
    if (table.get('school_assignments') && table.get('school_submissions')) verifySchoolSubmissions(db);
  }
  if (hasOriginals) {
    for (const original of db.prepare('SELECT bytes, byte_length, sha256 FROM recovery_originals').iterate()) {
      if (!sourceIntegrityValid(original)) throw new Error('Preserved source integrity check failed.');
    }
  }
}
