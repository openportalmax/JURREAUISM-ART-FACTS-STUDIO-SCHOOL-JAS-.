import { createHash } from 'node:crypto';

// A matching fingerprint detects a change since intake; it does not authenticate a source.
export function sourceIntegrityValid({ bytes, byte_length, sha256 }) {
  return bytes instanceof Uint8Array
    && Number.isSafeInteger(byte_length)
    && byte_length === bytes.length
    && typeof sha256 === 'string'
    && /^[a-f0-9]{64}$/.test(sha256)
    && createHash('sha256').update(bytes).digest('hex') === sha256;
}
