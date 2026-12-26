import { chmodSync, linkSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { verifyDatabase } from './database-integrity.js';

// Write a consistent local copy to a fresh path; never overwrite a backup or a live database.
export function snapshot(source, destination) {
  const target = resolve(destination);
  const staging = mkdtempSync(join(dirname(target), '.jas-snapshot-'));
  const temporary = join(staging, 'copy.sqlite');
  try {
    const reader = new DatabaseSync(source, { readOnly: true });
    try {
      reader.exec('PRAGMA busy_timeout = 5000');
      reader.prepare('VACUUM INTO ?').run(temporary);
    } finally {
      reader.close();
    }
    const copy = new DatabaseSync(temporary, { readOnly: true });
    try {
      verifyDatabase(copy);
    } finally {
      copy.close();
    }
    chmodSync(temporary, 0o600);
    linkSync(temporary, target);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , source, destination] = process.argv;
  if (process.argv.length !== 4) {
    console.error('Usage: node src/snapshot.js SOURCE.sqlite NEW_DESTINATION.sqlite');
    process.exitCode = 1;
  } else {
    try {
      snapshot(source, destination);
      console.log('Verified SQLite snapshot created.');
    } catch (error) {
      console.error(error.code === 'EEXIST' ? 'Destination already exists. Choose a new path.' : error.message);
      process.exitCode = 1;
    }
  }
}
