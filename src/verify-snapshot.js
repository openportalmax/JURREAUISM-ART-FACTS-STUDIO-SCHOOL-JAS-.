import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { verifyDatabase } from './database-integrity.js';

// Inspect an existing copy; never run this against the live database during a drill.
export function verifySnapshot(path) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    db.exec('PRAGMA query_only = ON; BEGIN');
    verifyDatabase(db, { requireWorkspace: true, thorough: true });
  } finally {
    db.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.length !== 3) {
    console.error('Usage: node src/verify-snapshot.js EXISTING_COPY.sqlite');
    process.exitCode = 1;
  } else {
    try {
      verifySnapshot(process.argv[2]);
      console.log('Local snapshot checks passed.');
    } catch {
      console.error('Snapshot checks failed. Preserve the copy and investigate.');
      process.exitCode = 1;
    }
  }
}
