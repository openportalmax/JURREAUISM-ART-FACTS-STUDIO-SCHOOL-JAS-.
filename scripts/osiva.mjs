import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collect, conflicts, digest, preserve } from '../src/assurance.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const project = 'openportalmax/JURREAUISM-ART-FACTS-STUDIO-SCHOOL-JAS-.';
const revision = '04a420a65110d1e02e585d1545b0367edb09e57ecab47e428fa93408c27bf613';
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const [, , manifest, output] = process.argv;
if (process.argv.length !== 4) throw new Error('Usage: node scripts/osiva.mjs MANIFEST NEW_REPORT.json');
if (git('remote', 'get-url', 'origin') !== 'https://github.com/' + project + '.git')
  throw new Error('Unexpected origin');

const subject = {
  project, revision, layer: '02', branch: git('branch', '--show-current'), head: git('rev-parse', 'HEAD'),
  contributors: ['CodeRabbit Agent'], contributorsComplete: false,
  contributions: ['Specification remediation (prior review R1)', 'Evidence preparation (OSIVA WP001)']
};
const audit = [];
function event(action) { audit.push({ action, at: new Date().toISOString() }); }
event('Opened local preparation; working files identified by manifest, not HEAD alone');
const report = {
  subject, audit, actor: 'CodeRabbit Agent (automation)', runtime: process.version,
  recommendation: 'BLOCKED', reviewer: null, decision: null, architectAuthorization: null,
  holds: conflicts(subject, null, Date.now()), tests: [], sources: [], corrections: [],
  configuration: ['scripts/osiva.mjs', 'src/assurance.js'].map(path =>
    ({ path, hash: digest(readFileSync(join(root, path))) }))
};
const dir = mkdtempSync(join(tmpdir(), 'osiva-'));
try {
  const files = collect(root, readFileSync(manifest), revision);
  for (const [path, { bytes, hash }] of files) {
    report.sources.push({ path, hash });
    const target = join(dir, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
  }
  event('Verified and isolated reviewed inputs');
  for (const args of [['scripts/verify-architecture.mjs'], ['--test', 'test/architecture.test.js']]) {
    const run = spawnSync(process.execPath, args, { cwd: dir, encoding: 'utf8', timeout: 60000 });
    const command = 'node ' + args.join(' ');
    report.tests.push({ command, exit: run.status, stdout: run.stdout, stderr: run.stderr });
    event(command + ' exit ' + run.status);
    if (run.status !== 0) throw new Error('Check failed: ' + command);
  }
  const path = 'docs/JAS-MAX-VIRTUAL-SYSTEMS-ENGINEERING-SPECIFICATION.md';
  const lines = files.get(path).bytes.toString().split('\n');
  for (const [area, phrases] of [
    ['Delegation', ['delegation ancestry', 'expiry and revocation']],
    ['Education', ['original score', 'retained prior text']],
    ['Commerce', ['reject cancellation', 'retainedTax', 'settlement']],
    ['Intake', ['preserve decoded originalText']],
    ['Recovery', ['valid late receipt', 'suppress outbox delivery']],
    ['Providers', ['authenticated wire schema', '503 unavailable']]
  ]) {
    const line = lines.findIndex(text => phrases.every(p => text.includes(p))) + 1;
    report.corrections.push({ area, path, line, phrases, status: line ? 'TEXT LOCATED' : 'MISSING' });
    if (!line) throw new Error('Missing correction: ' + area);
  }
  event('Technical checks complete; independent examination required');
} catch (error) {
  report.holds.push(error.message);
  event('Technical checks stopped');
  process.exitCode = 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
event('No authority adapter: recommendation BLOCKED');
console.log('BLOCKED', preserve(output, report));
