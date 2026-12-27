import { exhibition001 } from './exhibition.js';
import { qualityDimensions } from './art-quality.js';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { gapClasses } from './programme.js';
import { recoveryTargets } from './recovery.js';
import { sourceIntegrityValid } from './source-integrity.js';

const token = () => randomBytes(32).toString('base64url');
const digest = value => createHash('sha256').update(value).digest('hex');
export const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const kinds = new Set(['artwork', 'research', 'submission', 'exhibition', 'archive', 'rights-evidence', 'source-gap', 'recovery', 'org-source', 'publication', 'art-review', 'qualification-draft']);
const recordLimit = 250;
const revisableKinds = new Set(['artwork', 'research', 'archive', 'rights-evidence', 'source-gap', 'recovery', 'org-source', 'publication', 'art-review', 'qualification-draft']);
const archivedKinds = new Set(['artwork', 'research', 'exhibition']);
export const qualificationEvidenceKinds = Object.freeze(['artwork', 'research', 'submission', 'exhibition', 'archive', 'rights-evidence', 'recovery', 'org-source', 'publication', 'art-review']);
export const qualificationTargetPattern = /^(?:M(?:18|19|20|21)(?:\.\d{2})?|WP(?:00[1-9]|010)|G(?:00[1-9]|01[01]))$/;
const qualificationEvidenceSet = new Set(qualificationEvidenceKinds);
export const orgRecordIds = Object.freeze(Array.from({ length: 10 }, (_, index) =>
  `JAS-ORG-${String(index + 1).padStart(3, '0')}`));
export const publicationFormats = Object.freeze({
  essay: 'Essay', catalogue: 'Exhibition catalogue', book: 'Book', journal: 'Journal'
});
export const rightsPositions = Object.freeze({
  unknown: 'Rights unknown',
  'permission-reported': 'Permission reported',
  'restriction-reported': 'Restriction reported'
});
export const archiveClasses = Object.freeze({
  completed: 'Completed work',
  'in-progress': 'Partial / in progress',
  working: 'Working material',
  concept: 'Concept or exploratory study',
  proposed: 'Planned',
  unknown: 'Unknown',
  located: 'Located / unverified'
});
export const originalLimit = 8 * 1024 * 1024;
const workspaceOriginalLimit = 96 * 1024 * 1024;

function checkClassification(value, current) {
  const retainedLegacy = value === 'deferred' && current?.classification === 'deferred';
  if (!retainedLegacy && (typeof value !== 'string' || !Object.hasOwn(archiveClasses, value))) invalid('Choose an artwork classification.');
}
const sessionLifetime = 12 * 60 * 60 * 1000;
export const lessons = [
  { id: 'value-study', title: 'A study in value', instruction: 'Make a sketch using three values. Describe which value leads the eye and why.' },
  { id: 'negative-space', title: 'Drawing negative space', instruction: 'Draw the spaces around an object. Describe how those shapes changed your composition.' }
];

export class WorkspaceError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const invalid = message => { throw new WorkspaceError(400, message); };
function field(value, label, limit) {
  if (typeof value !== 'string' || !value.trim() || value.length > limit) invalid(`${label} is required (maximum ${limit} characters).`);
  return value.trim();
}
function optionalField(value, label, limit) {
  return value === undefined || value === '' ? '' : field(value, label, limit);
}
function version(value) {
  if (!Number.isSafeInteger(value) || value < 1) invalid('Invalid revision.');
  return value;
}
function validateDrawing(strokes) {
  if (!Array.isArray(strokes) || strokes.length > 300) invalid('Use at most 300 strokes.');
  let count = 0;
  return strokes.map(stroke => {
    if (!stroke || typeof stroke.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(stroke.color)
      || !Number.isInteger(stroke.width) || stroke.width < 1 || stroke.width > 64
      || !Array.isArray(stroke.points) || !stroke.points.length) invalid('Invalid stroke.');
    count += stroke.points.length;
    if (count > 8000) invalid('Use at most 8,000 points per drawing.');
    const points = stroke.points.map(point => {
      if (!Array.isArray(point) || point.length !== 2
        || !point.every((axis, index) => Number.isInteger(axis) && axis >= 0 && axis <= (index ? 480 : 720))) invalid('Invalid drawing point.');
      return point;
    });
    return { color: stroke.color, width: stroke.width, points };
  });
}

export class Workspace {
  constructor(kernel) {
    this.kernel = kernel;
    this.db = kernel.db;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS studio_accounts (
        id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE, key_digest TEXT UNIQUE
      );
      CREATE TABLE IF NOT EXISTS studio_sessions (
        digest TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES studio_accounts(id),
        expires INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS studio_sessions_expiry ON studio_sessions(expires);
      CREATE TABLE IF NOT EXISTS studio_records (
        owner TEXT NOT NULL REFERENCES studio_accounts(id), id TEXT NOT NULL,
        kind TEXT NOT NULL, version INTEGER NOT NULL, title TEXT NOT NULL,
        payload TEXT NOT NULL, created_at TEXT NOT NULL,
        PRIMARY KEY(owner, kind, id, version)
      );
      CREATE TABLE IF NOT EXISTS recovery_originals (
        owner TEXT NOT NULL REFERENCES studio_accounts(id), record_id TEXT NOT NULL,
        file_name TEXT NOT NULL, byte_length INTEGER NOT NULL, sha256 TEXT NOT NULL,
        stored_at TEXT NOT NULL, bytes BLOB NOT NULL, PRIMARY KEY(owner, record_id)
      );
      CREATE TRIGGER IF NOT EXISTS recovery_originals_no_update BEFORE UPDATE ON recovery_originals BEGIN SELECT RAISE(ABORT, 'original files are immutable'); END;
      CREATE TRIGGER IF NOT EXISTS recovery_originals_no_delete BEFORE DELETE ON recovery_originals BEGIN SELECT RAISE(ABORT, 'original files are immutable'); END;
      CREATE TRIGGER IF NOT EXISTS studio_records_no_update BEFORE UPDATE ON studio_records BEGIN SELECT RAISE(ABORT, 'records are immutable'); END;
      CREATE TRIGGER IF NOT EXISTS studio_records_no_delete BEFORE DELETE ON studio_records BEGIN SELECT RAISE(ABORT, 'records are immutable'); END;
    `);
  }

  issueKey(name) {
    name = field(name, 'Account name', 80);
    const key = token();
    this.kernel.transaction(() => {
      this.db.prepare(`INSERT INTO studio_accounts (id, name, key_digest) VALUES (?, ?, ?)
        ON CONFLICT(name) DO UPDATE SET key_digest = excluded.key_digest`).run(randomUUID(), name, digest(key));
      this.db.prepare('DELETE FROM studio_sessions WHERE owner = (SELECT id FROM studio_accounts WHERE name = ?)').run(name);
    });
    return key;
  }

  login(key) {
    if (typeof key !== 'string' || !tokenPattern.test(key)) return null;
    const account = this.db.prepare('SELECT id FROM studio_accounts WHERE key_digest = ?').get(digest(key));
    return account ? this.newSession(account.id) : null;
  }

  guest() {
    return this.kernel.transaction(() => {
      const { total } = this.db.prepare('SELECT count(*) AS total FROM studio_accounts').get();
      if (total >= 100) throw new WorkspaceError(503, 'The sample workspace limit has been reached.');
      const id = randomUUID();
      this.db.prepare('INSERT INTO studio_accounts VALUES (?, ?, NULL)').run(id, `Sample ${id}`);
      return this.newSession(id);
    });
  }

  newSession(owner) {
    const key = token();
    this.db.prepare('DELETE FROM studio_sessions WHERE expires <= ?').run(Date.now());
    this.db.prepare('INSERT INTO studio_sessions VALUES (?, ?, ?)').run(digest(key), owner, Date.now() + sessionLifetime);
    return { key, maxAge: sessionLifetime / 1000 };
  }

  account(key) {
    if (!tokenPattern.test(key)) return null;
    return this.db.prepare(`SELECT a.id, CASE WHEN a.key_digest IS NULL THEN 'Sample workspace' ELSE a.name END AS name
      FROM studio_sessions s JOIN studio_accounts a ON s.owner = a.id WHERE s.digest = ? AND s.expires > ?`).get(digest(key), Date.now());
  }

  logout(key) { this.db.prepare('DELETE FROM studio_sessions WHERE digest = ?').run(digest(key)); }

  list(owner, kind) {
    if (!kinds.has(kind)) invalid('Unknown collection.');
    return this.db.prepare(`SELECT id, version, title, created_at, payload FROM studio_records
      WHERE owner = ? AND kind = ? AND (id, version) IN (
        SELECT id, max(version) FROM studio_records WHERE owner = ? AND kind = ? GROUP BY id
      ) ORDER BY rowid DESC`).all(owner, kind, owner, kind)
      .map(row => {
        const { payload, ...metadata } = row;
        return kind === 'artwork' ? metadata : { ...metadata, ...JSON.parse(payload),
          ...(kind === 'recovery' ? { original: this.originalMetadata(owner, metadata.id) } : {}) };
      });
  }

  get(owner, kind, id, revision) {
    if (!kinds.has(kind)) invalid('Unknown collection.');
    const row = revision === undefined
      ? this.db.prepare('SELECT * FROM studio_records WHERE owner = ? AND kind = ? AND id = ? ORDER BY version DESC LIMIT 1').get(owner, kind, id)
      : this.db.prepare('SELECT * FROM studio_records WHERE owner = ? AND kind = ? AND id = ? AND version = ?').get(owner, kind, id, version(revision));
    if (!row) throw new WorkspaceError(404, 'Record not found.');
    const { payload, owner: _owner, ...record } = row;
    return { ...record, ...JSON.parse(payload),
      ...(kind === 'recovery' ? { original: this.originalMetadata(owner, id) } : {}) };
  }

  save(owner, kind, input, id, { lessonLookup } = {}) {
    if (!kinds.has(kind) || !input || typeof input !== 'object' || Array.isArray(input)) invalid('Invalid record.');
    return this.kernel.transaction(() => {
      const { total } = this.db.prepare('SELECT count(*) AS total FROM studio_records WHERE owner = ?').get(owner);
      if (total >= recordLimit) throw new WorkspaceError(409, 'This workspace has reached its record and revision limit.');
      let revision = 1;
      let current;
      if (id !== undefined) {
        if (!revisableKinds.has(kind)) invalid('This record only supports new entries.');
        current = this.get(owner, kind, id);
        if (version(input.baseVersion) !== current.version) {
          const recovery = kind === 'artwork' ? 'Export your current drawing before reopening it.' : 'Reopen the entry before editing it.';
          throw new WorkspaceError(409, `A newer revision exists. ${recovery}`);
        }
        revision = current.version + 1;
      }
      let title;
      let payload;
      if (kind === 'artwork') {
        title = field(input.title, 'Artwork title', 100);
        payload = { strokes: validateDrawing(input.strokes) };
        if (current?.studySource) payload.studySource = current.studySource;
        if (input.studySource !== undefined) {
          if (current) invalid('A revision cannot replace its original study source.');
          const source = this.get(owner, 'artwork', field(input.studySource?.id, 'Source artwork', 36),
            version(input.studySource?.version));
          payload.studySource = { id: source.id, version: source.version, title: source.title };
        }
      } else if (kind === 'research') {
        title = field(input.title, 'Research title', 100);
        if (!['source-claim', 'interpretation', 'original-theory'].includes(input.classification)) invalid('Choose a research classification.');
        payload = { classification: input.classification, citation: field(input.citation, 'Citation or origin', 400),
          notes: field(input.notes, 'Notes', 4000), verification: 'unverified' };
        const ref = input.citationSource === undefined ? current?.citationSource : input.citationSource;
        if (ref !== undefined && ref !== null) {
          if (typeof ref !== 'object' || Array.isArray(ref)) invalid('Choose a recovery record revision.');
          const source = this.get(owner, 'recovery', field(ref.id, 'Recovery record', 36), version(ref.version));
          payload.citationSource = { id: source.id, version: source.version, title: source.title };
        }
      } else if (kind === 'archive') {
        const artifactKind = current?.artifactKind ?? input.artifactKind;
        if (!archivedKinds.has(artifactKind)) invalid('Choose a saved artifact.');
        const saved = this.get(owner, artifactKind, current?.artifactId ?? field(input.artifactId, 'Artifact', 36),
          current?.artifactVersion ?? version(input.artifactVersion));
        checkClassification(input.classification, current);
        title = saved.title;
        payload = {
          artifactKind, artifactId: saved.id, artifactVersion: saved.version, classification: input.classification,
          attribution: field(input.attribution, 'Reported attribution', 200),
          source: field(input.source, 'Origin or source reference', 500),
          collection: optionalField(input.collection ?? current?.collection, 'Collection', 100),
          verification: 'unverified', rights: 'unverified', release: 'not-authorized'
        };
      } else if (kind === 'art-review') {
        const artwork = this.get(owner, 'artwork', current?.artworkId ?? field(input.artworkId, 'Artwork', 36),
          current?.artworkVersion ?? version(input.artworkVersion));
        if (!input.scores || typeof input.scores !== 'object' || Array.isArray(input.scores)
            || Object.keys(input.scores).length !== qualityDimensions.length) invalid('Score all nine dimensions.');
        const scores = Object.fromEntries(qualityDimensions.map(({ id, weight }) => {
          const score = input.scores[id];
          if (!Number.isInteger(score) || score < 0 || score > weight) invalid('Each dimension needs a whole-number score within its weight.');
          return [id, score];
        }));
        const account = this.db.prepare('SELECT name, key_digest FROM studio_accounts WHERE id = ?').get(owner);
        title = artwork.title;
        payload = {
          artworkId: artwork.id, artworkVersion: artwork.version, reviewer: account.key_digest === null ? 'Sample workspace' : account.name,
          scores, total: Object.values(scores).reduce((sum, score) => sum + score, 0),
          notes: field(input.notes, 'Review notes and evidence', 2000),
          standard: 'MAX-CAEQPS-001', assessment: 'private-review', qualification: 'unverified',
          rights: 'unverified', release: 'not-authorized'
        };
      } else if (kind === 'rights-evidence') {
        // The case cannot move to a different archive revision when corrected.
        const archive = this.get(owner, 'archive', current?.archiveId ?? field(input.archiveId, 'Archive record', 36),
          current?.archiveVersion ?? version(input.archiveVersion));
        if (archive.artifactKind !== 'artwork') invalid('Choose an artwork archive entry.');
        const source = this.get(owner, 'recovery', field(input.recoveryId, 'Preserved source record', 36),
          version(input.recoveryVersion));
        if (!source.original) throw new WorkspaceError(409, 'Preserve a source file in Recovery before linking it.');
        const rightsPosition = input.rightsPosition;
        if (typeof rightsPosition !== 'string' || !Object.hasOwn(rightsPositions, rightsPosition)) invalid('Choose a reported rights position.');
        const documentRef = rightsPosition === 'unknown' && (input.documentRef === undefined || input.documentRef === '')
          ? '' : field(input.documentRef, 'Rights document reference', 500);
        const reportedHolder = rightsPosition === 'unknown' && (input.reportedHolder === undefined || input.reportedHolder === '')
          ? '' : field(input.reportedHolder, 'Reported rights holder or licensing party', 200);
        title = archive.title;
        payload = {
          archiveId: archive.id, archiveVersion: archive.version, artifactId: archive.artifactId,
          artifactVersion: archive.artifactVersion, recoveryId: source.id, recoveryVersion: source.version,
          recoveryTitle: source.title, fileName: source.original.file_name, byteLength: source.original.byte_length,
          sha256: source.original.sha256, rightsPosition, documentRef, reportedHolder,
          scope: field(input.scope, 'Reported scope or uncertainty', 1500),
          verification: 'unverified', rights: 'unverified', release: 'not-authorized'
        };
      } else if (kind === 'qualification-draft') {
        const allowed = new Set(['baseVersion', 'title', 'target', 'criteria', 'criteriaSource', 'implementer',
          'proposedReviewer', 'competence', 'conflicts', 'findings', 'correctiveActions', 'reassessment', 'evidence']);
        if (Object.keys(input).some(key => !allowed.has(key))) invalid('Qualification drafts cannot record decisions or approvals.');
        const target = current?.target ?? input.target;
        if (typeof target !== 'string' || !qualificationTargetPattern.test(target)
            || current && input.target !== undefined && input.target !== target) invalid('Choose a valid qualification target.');
        if (!Array.isArray(input.evidence) || input.evidence.length > 12) invalid('Use at most 12 evidence references.');
        const seen = new Set();
        const evidence = input.evidence.map(ref => {
          if (!ref || typeof ref !== 'object' || Array.isArray(ref) || !qualificationEvidenceSet.has(ref.kind)) invalid('Choose a valid evidence record.');
          const saved = this.get(owner, ref.kind, field(ref.id, 'Evidence ID', 36), version(ref.version));
          const key = `${ref.kind}:${saved.id}:${saved.version}`;
          if (seen.has(key)) invalid('Each evidence revision can be linked once.');
          seen.add(key);
          if (ref.kind === 'recovery' && saved.original) this.readOriginal(owner, saved.id);
          return { kind: ref.kind, id: saved.id, version: saved.version, title: saved.title,
            sourceSha256: ref.kind === 'recovery' ? saved.original?.sha256 ?? null : null };
        });
        title = field(input.title, 'Qualification draft title', 100);
        payload = {
          target, criteria: field(input.criteria, 'Proposed criteria', 2000),
          criteriaSource: field(input.criteriaSource, 'Criteria source', 500),
          implementer: field(input.implementer, 'Reported implementing owner', 200),
          proposedReviewer: optionalField(input.proposedReviewer, 'Proposed reviewer', 200),
          competence: optionalField(input.competence, 'Reported reviewer competence', 1000),
          conflicts: optionalField(input.conflicts, 'Reported conflicts', 1000),
          findings: optionalField(input.findings, 'Reported findings', 2000),
          correctiveActions: optionalField(input.correctiveActions, 'Proposed corrective actions', 2000),
          reassessment: optionalField(input.reassessment, 'Reassessment notes', 1000), evidence,
          authority: 'unverified', reviewerAssignment: 'unverified', independence: 'unverified',
          evidenceAdmissibility: 'unverified', disposition: 'BLOCKED', signature: 'not-signed', release: 'not-authorized'
        };
      } else if (kind === 'org-source') {
        const recordKey = current?.recordKey ?? input.recordKey;
        if (!orgRecordIds.includes(recordKey)) invalid('Choose an institutional record from JAS-ORG-001 through JAS-ORG-010.');
        const source = this.get(owner, 'recovery', field(input.recoveryId, 'Preserved organizational source', 36),
          version(input.recoveryVersion));
        if (!source.original) throw new WorkspaceError(409, 'Preserve the organizational source in Recovery before recording it.');
        title = recordKey;
        payload = {
          recordKey, recoveryId: source.id, recoveryVersion: source.version, recoveryTitle: source.title,
          fileName: source.original.file_name, byteLength: source.original.byte_length, sha256: source.original.sha256,
          reportedEdition: field(input.reportedEdition, 'Reported document edition', 160),
          provenance: field(input.provenance, 'Origin of the document', 600),
          comparisonNote: field(input.comparisonNote, 'Reconciliation note', 2000),
          authority: 'unverified', mappingStatus: 'unreconciled'
        };
      } else if (kind === 'publication') {
        const archive = this.get(owner, 'archive', field(input.archiveId, 'Archive record', 36), version(input.archiveVersion));
        const format = input.format;
        if (typeof format !== 'string' || !Object.hasOwn(publicationFormats, format)) invalid('Choose a publication format.');
        title = field(input.title, 'Publication working title', 100);
        payload = {
          format, synopsis: field(input.synopsis, 'Editorial synopsis', 2000),
          archiveId: archive.id, archiveVersion: archive.version, archiveTitle: archive.title,
          artifactId: archive.artifactId, artifactKind: archive.artifactKind, artifactVersion: archive.artifactVersion,
          rights: 'unverified', release: 'not-authorized'
        };
      } else if (kind === 'recovery') {
        const target = input.target || null;
        if (target && !recoveryTargets.some(item => item.id === target)) invalid('Unknown historical reference.');
        checkClassification(input.classification, current);
        title = field(input.title, 'Reported title', 100);
        payload = {
          target, classification: input.classification,
          attribution: field(input.attribution, 'Reported attribution', 200),
          source: field(input.source, 'Source reference', 500), notes: field(input.notes, 'Evidence note', 2000),
          verification: 'unverified', rights: 'unverified', release: 'not-authorized'
        };
      } else if (kind === 'source-gap') {
        if (typeof input.classification !== 'string' || !Object.hasOwn(gapClasses, input.classification)) invalid('Choose a source classification.');
        title = field(input.title, 'Source name', 100);
        payload = { classification: input.classification, scope: field(input.scope, 'Affected scope', 500),
          action: field(input.action, 'Next action', 1000) };
      } else {
        const art = this.get(owner, 'artwork', field(input.artworkId, 'Artwork', 36), version(input.artworkVersion));
        payload = { artworkId: art.id, artworkVersion: art.version, artworkTitle: art.title };
        if (kind === 'submission') {
          const lesson = lessons.find(item => item.id === input.lessonId) ?? lessonLookup?.(owner, input.lessonId);
          if (!lesson || lesson.id !== input.lessonId) invalid('Unknown lesson.');
          title = lesson.title;
          payload = { ...payload, lessonId: lesson.id, reflection: field(input.reflection, 'Reflection', 2000), status: 'submitted' };
        } else {
          title = field(input.title, 'Exhibition title', 100);
          payload = { ...payload, label: field(input.label, 'Exhibition label', 1000), status: 'private-draft' };
          if (input.roomId !== undefined && input.roomId !== '') {
            if (!exhibition001.some(room => room.id === input.roomId)) invalid('Choose a valid exhibition room.');
            payload.roomId = input.roomId;
          }
        }
      }
      const recordId = id ?? randomUUID();
      this.db.prepare('INSERT INTO studio_records VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(owner, recordId, kind, revision, title, JSON.stringify(payload), new Date().toISOString());
      return this.get(owner, kind, recordId, revision);
    });
  }
  requestEditorialReview(owner, id, revision, accountName) {
    const draft = this.get(owner, 'publication', id, version(revision));
    return this.kernel.registerEditorialInput({
      source: accountName, type: 'project',
      original: `Review private publication draft “${draft.title}”, publication revision ${draft.version} (${draft.id}). Source: ${draft.archiveTitle}, archive revision ${draft.archiveVersion}.`,
      restrictions: 'Private editorial review only. Rights unverified. Publication, distribution, and commercial use are not authorized.'
    }, owner, draft.id, draft.version);
  }

  originalMetadata(owner, id) {
    return this.db.prepare(`SELECT file_name, byte_length, sha256, stored_at FROM recovery_originals
      WHERE owner = ? AND record_id = ?`).get(owner, id) ?? null;
  }

  storeOriginal(owner, id, fileName, bytes) {
    if (typeof fileName !== 'string' || !fileName.trim() || fileName.length > 180
      || /[\u0000-\u001f\u007f/\\]/.test(fileName) || ['.', '..'].includes(fileName)) invalid('Use a valid file name.');
    if (!Buffer.isBuffer(bytes) || !bytes.length) invalid('Choose a non-empty source file.');
    if (bytes.length > originalLimit) throw new WorkspaceError(413, 'Source files must be 8 MiB or smaller.');
    return this.kernel.transaction(() => {
      this.get(owner, 'recovery', id);
      if (this.originalMetadata(owner, id)) throw new WorkspaceError(409, 'An original is already preserved. Record a variant separately.');
      const { used } = this.db.prepare('SELECT coalesce(sum(byte_length), 0) as used FROM recovery_originals WHERE owner = ?').get(owner);
      if (used + bytes.length > workspaceOriginalLimit) throw new WorkspaceError(409, 'This workspace has reached its original-file storage limit.');
      this.db.prepare('INSERT INTO recovery_originals VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(owner, id, fileName, bytes.length, digest(bytes), new Date().toISOString(), bytes);
      return this.originalMetadata(owner, id);
    });
  }

  readOriginal(owner, id) {
    const row = this.db.prepare('SELECT bytes, byte_length, sha256 FROM recovery_originals WHERE owner = ? AND record_id = ?').get(owner, id);
    if (!row) throw new WorkspaceError(404, 'Preserved file not found.');
    if (!sourceIntegrityValid(row)) throw new WorkspaceError(409, 'Preserved source integrity check failed.');
    return row.bytes;
  }

}
