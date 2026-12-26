import test from 'node:test';
import assert from 'node:assert/strict';
import { programme } from '../src/programme.js';

test('master programme has a complete acyclic verification graph and independent actions', () => {
  const { packages, actions, openSources } = programme();
  const byId = new Map(packages.map(entry => [entry.id, entry]));
  assert.deepEqual([...byId.keys()], Array.from({ length: 90 }, (_, i) => `WP${String(i + 1).padStart(3, '0')}`));
  assert.equal(packages.length, byId.size);
  const visited = new Set();
  const active = new Set();
  function visit(id) {
    assert.ok(byId.has(id), `Unknown dependency ${id}`);
    assert.ok(!active.has(id), `Dependency cycle at ${id}`);
    if (visited.has(id)) return;
    active.add(id);
    byId.get(id).prerequisites.forEach(visit);
    active.delete(id);
    visited.add(id);
  }
  for (const id of byId.keys()) visit(id);
  assert.ok(openSources.some(gap => gap.classification === 'B'));
  for (const id of ['local-archive', 'gallery-engine']) {
    const action = actions.find(item => item.id === id);
    assert.equal(action.status, 'READY');
    assert.equal(action.prerequisite, undefined);
  }
  for (const id of ['original-exhibition', 'dispatch', 'release']) {
    const action = actions.find(item => item.id === id);
    assert.notEqual(action.status, 'READY');
    assert.ok(action.prerequisite);
  }
  assert.ok(actions.every(action => action.packages.every(id => byId.has(id))));
});
