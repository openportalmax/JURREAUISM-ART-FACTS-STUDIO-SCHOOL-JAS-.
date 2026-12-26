import { sourceIntegrityValid } from './source-integrity.js';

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
  }
  if (hasOriginals) {
    for (const original of db.prepare('SELECT bytes, byte_length, sha256 FROM recovery_originals').iterate()) {
      if (!sourceIntegrityValid(original)) throw new Error('Preserved source integrity check failed.');
    }
  }
}
