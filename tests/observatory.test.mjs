import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveScienceCode } from '../src/data/fleet.mjs';
import { buildFallbackNodes, loadObservatoryDataset } from '../src/data/loader.mjs';
import { evalBezierPoint, orbitCamera, pulseProgress, sampleSynapseCurve } from '../src/scene/observatory.mjs';
import { filterObservatoryGraph, nodeVisualDescriptor, resolveTheme } from '../src/scene/materials.mjs';
import { buildHudViewModel, renderHud, renderNodeInspector, renderScientificHud, summarise } from '../src/ui/hud.mjs';
import { computeFrameSchedule, parseRenderArgs, validateAnimatedWebp } from '../scripts/render-loop.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeMockDocument() {
  const mk = (tag) => ({
    tagName: tag.toUpperCase(),
    className: '',
    textContent: '',
    hidden: false,
    attrs: {},
    children: [],
    listeners: {},
    ownerDocument: null,
    setAttribute(k, v) { this.attrs[k] = v; },
    appendChild(ch) { this.children.push(ch); return ch; },
    replaceChildren(...nodes) { this.children = [...nodes]; },
    addEventListener(ev, fn) { this.listeners[ev] = fn; },
  });
  const doc = { createElement(tag) { const n = mk(tag); n.ownerDocument = doc; return n; } };
  return doc;
}

test('loader builds 42-repository offline dataset and merges live mocked payloads', async () => {
  const offline = await loadObservatoryDataset(null, { offline: true });
  assert.equal(offline.source, 'offline-fallback');
  assert.equal(offline.nodes.length, 42);
  assert.ok(offline.edges.length >= 40);

  const live = await loadObservatoryDataset(async (url) => ({
    ok: true,
    json: async () => (url.includes('repo-registry')
      ? { repositories: [{ repo_id: 'REPO-042', repo_slug: 'threejs', layer: 'repos', science_branch: '3d-spatial-unity' }] }
      : url.includes('architecture-graph')
        ? { edges: [] }
        : { total_repositories: 42, composite_org_health_pct: 96.5, readme_7lang_synced_repos: '42/42', audit_version: 'AUDIT-R5' }),
  }));
  assert.equal(live.source, 'live-task-hub');
  assert.equal(live.nodes[0].scienceCode, 'SCI-04');
  assert.equal(live.audit.healthPct, 96.5);
});

test('3D Bézier synapse curve and seamless 360-degree pulse & orbit periodicity', () => {
  const p0 = [6, 0, 0], p1 = [0, 2, 10];
  const pts = sampleSynapseCurve(p0, p1, 16);
  assert.equal(pts.length, 17);
  assert.deepEqual(evalBezierPoint(p0, p1, 0), p0);
  assert.deepEqual(evalBezierPoint(p0, p1, 1), p1);
  assert.deepEqual(orbitCamera(0, 24, 28, 10), orbitCamera(24, 24, 28, 10));
  assert.ok(Math.abs(pulseProgress(0, 24, 0.35) - pulseProgress(24, 24, 0.35)) < 1e-12);
});

test('theme descriptors and science/layer/query graph filtering', () => {
  assert.equal(resolveTheme('light').name, 'light');
  assert.equal(resolveTheme('dark').name, 'dark');
  assert.equal(resolveScienceCode('devops-cybersecurity'), 'SCI-07');
  const nodes = buildFallbackNodes();
  const desc = nodeVisualDescriptor(nodes[0], 'light');
  assert.equal(desc.geometryKind, 'octahedron');
  const filtered = filterObservatoryGraph(nodes, [{ from: 'task-hub', to: 'threejs' }], { science: 'SCI-04' });
  assert.ok(filtered.visibleSlugs.has('threejs'));
  assert.ok(!filtered.visibleSlugs.has('task-hub'));
  assert.equal(filtered.visibleEdges.length, 0);
});

test('glassmorphic scientific HUD view-model, safe DOM rendering & node inspector', async () => {
  const ds = await loadObservatoryDataset(null, { offline: true });
  const doc = makeMockDocument();
  const root = doc.createElement('div');
  let selectedSci = '';
  const vm = renderScientificHud(root, ds, { theme: 'light', science: 'ALL' }, { onScience: (c) => { selectedSci = c; } });
  assert.equal(vm.totalRepos, 42);
  assert.equal(root.children.length, 2);
  const sciChip = root.children[1].children.find((b) => b.attrs['data-science'] === 'SCI-04');
  sciChip.listeners.click();
  assert.equal(selectedSci, 'SCI-04');

  const captureRoot = doc.createElement('div');
  renderScientificHud(captureRoot, ds, { capture: true });
  assert.equal(captureRoot.children.length, 1);

  const legacyRoot = doc.createElement('div');
  renderHud(legacyRoot, summarise(ds.nodes));
  assert.equal(legacyRoot.children[0].textContent, '42 repositories');

  const inspector = doc.createElement('aside');
  renderNodeInspector(inspector, ds.nodes.find((n) => n.slug === 'threejs'), ds.edges);
  assert.equal(inspector.hidden, false);
  renderNodeInspector(inspector, null, ds.edges);
  assert.equal(inspector.hidden, true);
});

test('render-loop schedule, CLI parser & committed animated WebP light/dark loops', () => {
  const cfg = parseRenderArgs(['--frames', '30', '--width', '640', '--height', '360']);
  assert.equal(cfg.frames, 30);
  assert.equal(computeFrameSchedule(24).length, 24);
  for (const name of ['observatory-light.webp', 'observatory-dark.webp']) {
    const fp = path.join(ROOT_DIR, 'renders', name);
    assert.ok(fs.existsSync(fp), `Missing committed render: ${fp}`);
    const res = validateAnimatedWebp(fs.readFileSync(fp));
    assert.equal(res.valid, true, `Expected valid animated WebP for ${name}: ${JSON.stringify(res)}`);
  }
});
