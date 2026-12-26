import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const cli = (database, args, input) => spawnSync(process.execPath, ['src/cli.js', ...args], {
  env: { ...process.env, JAS_DATABASE: database }, input, encoding: 'utf8'
});

test('CLI intake, plan and retrieval work across separate processes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'jas-cli-'));
  const db = join(dir, 'data', 'kernel.sqlite');
  try {
    const intake = cli(db, ['intake'], JSON.stringify({ source: 'test', type: 'incident', original: 'A signal', restrictions: 'internal' }));
    assert.equal(intake.status, 0, intake.stderr);
    const id = JSON.parse(intake.stdout).id;
    const plan = cli(db, ['plan', id]);
    assert.equal(plan.status, 0, plan.stderr);
    assert.equal(JSON.parse(plan.stdout).strategy, 'escalation');
    const proposal = cli(db, ['propose', id], JSON.stringify({ responsible: 'ICV-TECH', deliverable: 'A plan', acceptance: 'Reviewed', evidence: 'Review record', boundaries: 'No dispatch' }));
    assert.equal(proposal.status, 0, proposal.stderr);
    assert.equal(JSON.parse(proposal.stdout).status, 'held-for-review');
    const show = cli(db, ['show', id]);
    assert.equal(show.status, 0, show.stderr);
    assert.deepEqual(JSON.parse(show.stdout).events.map(e => e.kind), ['input.registered', 'decision.proposed', 'work.proposed']);
    assert.notEqual(cli(db, ['plan', 'missing']).status, 0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
