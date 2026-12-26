import { sourceIntegrityValid } from './source-integrity.js';

function verifyRevisionLinks(db) {
  const find = db.prepare('SELECT 1 FROM studio_records WHERE owner = ? AND kind = ? AND id = ? AND version = ?');
  const kinds = new Set(['artwork', 'research', 'exhibition']);
  const invalid = () => { throw new Error('Snapshot revision link check failed.'); };
  const check = (owner, kind, id, version) => {
    if (!kinds.has(kind) || typeof id !== 'string' || !id || !Number.isSafeInteger(version) || version < 1
        || !find.get(owner, kind, id, version)) invalid();
  };
  const records = db.prepare(`SELECT owner, kind, payload FROM studio_records
    WHERE kind IN ('artwork', 'submission', 'exhibition', 'art-review', 'archive')`);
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
      check(owner, data.artifactKind, data.artifactId, data.artifactVersion);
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
  if (requireWorkspace) {
    const required = ['requests', 'events', 'work_packages', 'studio_accounts', 'studio_sessions', 'studio_records', 'recovery_originals'];
    if (!required.every(name => table.get(name))) throw new Error('Required JAS workspace tables are missing.');
    const orphan = db.prepare(`SELECT 1 FROM recovery_originals o WHERE NOT EXISTS (
      SELECT 1 FROM studio_records r WHERE r.owner = o.owner AND r.id = o.record_id AND r.kind = 'recovery'
    ) LIMIT 1`).get();
    if (orphan) throw new Error('Preserved source record is missing.');
    verifyRevisionLinks(db);
  }
  if (hasOriginals) {
    for (const original of db.prepare('SELECT bytes, byte_length, sha256 FROM recovery_originals').iterate()) {
      if (!sourceIntegrityValid(original)) throw new Error('Preserved source integrity check failed.');
    }
  }
}
