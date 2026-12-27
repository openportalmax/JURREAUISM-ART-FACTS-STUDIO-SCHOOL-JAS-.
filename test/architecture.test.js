import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const checker = resolve(root, 'scripts/verify-architecture.mjs');

test('architecture audit detects changed matrix fields, layer mappings and links', (t) => {
  const fixture = mkdtempSync(resolve(tmpdir(), 'jas-architecture-'));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  for (const path of ['docs', 'src', 'public', 'test', 'scripts', '.github', 'README.md', 'package.json', 'wrangler.jsonc']) {
    cpSync(resolve(root, path), resolve(fixture, path), { recursive: true });
  }
  const run = () => spawnSync(process.execPath, [checker, fixture], { encoding: 'utf8' });
  const clean = run();
  assert.equal(clean.status, 0, clean.stderr);

  const mapping = resolve(fixture, 'docs/JAS-MAX-VIRTUAL-90-WP-TRACEABILITY.md');
  const original = readFileSync(mapping, 'utf8');
  writeFileSync(mapping, original.replace('- **Matrix dependencies:** —', '- **Matrix dependencies:** WP002'));
  assert.match(run().stderr, /WP001: dependencies differ from matrix/);
  writeFileSync(mapping, original.replace('Matrix disposition: BLOCKED.', 'Matrix disposition: PASS.'));
  assert.match(run().stderr, /WP001: evidence or disposition differs from matrix/);
  writeFileSync(mapping, original.replace('**Applicable layers:** 01, 02, 04', '**Applicable layers:** 01, 02, 03, 04'));
  assert.match(run().stderr, /package mapping is not reciprocal/);
  writeFileSync(mapping, original);

  const spec = resolve(fixture, 'docs/JAS-MAX-VIRTUAL-SYSTEMS-ENGINEERING-SPECIFICATION.md');
  const design = readFileSync(spec, 'utf8');
  for (const [before, after, error] of [
    ['model:token decision:pin', 'model:token decision:pin?', /generate: missing mandatory decision/],
    ['charge | async', 'charge | sync', /capture: governed effect must be asynchronous/],
    ['price:uint tax:nat', 'price:uint', /listing: missing contract field tax:nat/],
    ['currency:token cancel:pin?', 'currency:token', /order: missing contract field cancel:pin/],
    ['original:originalText', 'original:text', /intake: missing contract field original:originalText/],
    ['attempt:uint, externalId:text', 'externalId:text', /adapter-only missing attempt:uint/],
    ['score:nat', 'score:float', /assess: invalid or duplicate field/],
    ['score:nat', 'score:nat score:uint', /assess: invalid or duplicate field/],
    ['| WP031 |', '| WP032 |', /Layer 02 package order/],
    ['| assign submit | WP028 |', '| assign submit | WP029 |', /WP031: Layer 02 dependency drift/],
    ['| assign submit |', '| assign missing |', /WP031: unknown operation/],
    ['| Museum / collections |', '| Gallery / collections |', /Missing service coverage/],
  ]) {
    assert.ok(design.includes(before), before);
    writeFileSync(spec, design.replace(before, after));
    assert.match(run().stderr, error);
  }
  writeFileSync(spec, design);

  const readme = resolve(fixture, 'README.md');
  const readmeText = readFileSync(readme, 'utf8');
  writeFileSync(readme, readmeText.replace('docs/JAS-MAX-VIRTUAL-15-LAYER-ARCHITECTURE-REGISTER.md', 'docs/not-a-real-register.md'));
  assert.match(run().stderr, /broken local link/);
});
