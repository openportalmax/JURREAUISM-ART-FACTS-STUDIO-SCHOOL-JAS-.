import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const digest = bytes => createHash('sha256').update(bytes).digest('hex');

// Only the project adapter supplies the trusted pin. Never derive it from the submitted manifest.
export function collect(root, manifest, pin) {
  if (digest(manifest) !== pin) throw new Error('Unrecognized evidence manifest');
  const files = new Map();
  for (const row of manifest.toString().trimEnd().split('\n')) {
    const [, hash, path] = /^([a-f0-9]{64})  (.+)$/.exec(row) ?? [];
    if (!path || path.split('/').some(p => !p || p === '.' || p === '..') ||
        path.includes('\\') || files.has(path)) throw new Error('Invalid evidence path');
    const file = resolve(realpathSync(root), path);
    if (realpathSync(file) !== file || !lstatSync(file).isFile()) throw new Error('Indirect evidence');
    const bytes = readFileSync(file);
    if (digest(bytes) !== hash) throw new Error('Re-review required: ' + path);
    files.set(path, { hash, bytes });
  }
  return files;
}

// Internal policy preflight. An appointment must come from a trusted institutional
// adapter, never a CLI parameter, workspace note or self-declared reviewer.
export function conflicts(subject, appointment, now) {
  if (!appointment) return ['No verified appointment'];
  const reasons = [];
  if (!subject.contributorsComplete || !subject.contributors.length) reasons.push('Incomplete attribution');
  if (!appointment.reviewer || subject.contributors.includes(appointment.reviewer)) reasons.push('Contributor conflict');
  if (appointment.project !== subject.project || appointment.revision !== subject.revision)
    reasons.push('Wrong project or revision');
  if (appointment.independent !== true || appointment.revoked !== false ||
      !(appointment.starts <= now && now < appointment.expires)) reasons.push('Independence or mandate unresolved');
  return reasons;
}

export function preserve(destination, record) {
  const bytes = JSON.stringify(record, null, 2) + '\n';
  writeFileSync(destination, bytes, { flag: 'wx', mode: 0o600 });
  return digest(bytes);
}
