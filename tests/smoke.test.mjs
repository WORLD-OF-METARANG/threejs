import test from 'node:test';
import assert from 'node:assert/strict';
import { normaliseRegistry, loadFleet } from '../src/data/fleet.mjs';
import { layoutNodes, orbitCamera } from '../src/scene/observatory.mjs';
import { summarise, escapeHtml } from '../src/ui/hud.mjs';

const doc = { repositories: [
  { repo_id: 'REPO-001', repo_slug: 'task-hub', layer: 'core', science_branch: 'governance' },
  { repo_id: 'REPO-042', repo_slug: 'threejs', layer: 'repos', science_branch: '3d-spatial-unity' },
  { name: 'code-graph', layer: 'edge' }, null,
] };

test('normaliseRegistry drops invalid entries', () => {
  const n = normaliseRegistry(doc);
  assert.equal(n.length, 3);
  assert.equal(n[1].slug, 'threejs');
  assert.deepEqual(normaliseRegistry(null), []);
});

test('layoutNodes places every node on its layer ring', () => {
  const placed = layoutNodes(normaliseRegistry(doc));
  assert.equal(placed.length, 3);
  const core = placed.find((p) => p.slug === 'task-hub');
  assert.ok(Math.abs(Math.hypot(core.position[0], core.position[2]) - 6) < 1e-9);
});

test('orbitCamera loop is seamless', () => {
  assert.deepEqual(orbitCamera(0, 120), orbitCamera(120, 120));
});

test('HUD summary and escaping', () => {
  assert.equal(summarise(normaliseRegistry(doc)).total, 3);
  assert.equal(escapeHtml('<a>'), '&lt;a&gt;');
});

test('loadFleet surfaces HTTP failures', async () => {
  await assert.rejects(loadFleet(async () => ({ ok: false, status: 503 })), /503/);
  const ok = await loadFleet(async () => ({ ok: true, json: async () => doc }));
  assert.equal(ok.length, 3);
});
