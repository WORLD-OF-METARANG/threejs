// Multi-source observatory dataset loader with deterministic 42-repository offline fallback.
import { REGISTRY_URL, SCIENCE_COLORS, normaliseRegistry, resolveScienceCode } from './fleet.mjs';

export const GRAPH_URL = 'https://raw.githubusercontent.com/WORLD-OF-METARANG/task-hub/main/schema/architecture-graph.json';
export const AUDIT_URL = 'https://raw.githubusercontent.com/WORLD-OF-METARANG/task-hub/main/ledger/audit-summary-latest.json';

const FALLBACK_TUPLES = Object.freeze([
  ['REPO-001', 'task-hub', 'core', 'SCI-07'], ['REPO-002', '.github', 'core', 'SCI-07'],
  ['REPO-003', 'ci-actions', 'core', 'SCI-07'], ['REPO-004', 'executive-specs', 'core', 'SCI-07'],
  ['REPO-005', 'core-algorithms', 'core', 'SCI-01'], ['REPO-006', 'sso-core', 'core', 'SCI-05'],
  ['REPO-007', 'audit-engine', 'edge', 'SCI-07'], ['REPO-008', 'code-graph', 'edge', 'SCI-01'],
  ['REPO-009', 'repo-topology', 'edge', 'SCI-07'], ['REPO-010', 'ai-mcp-server', 'edge', 'SCI-01'],
  ['REPO-011', 'github-bale-router', 'edge', 'SCI-07'], ['REPO-012', 'security-http3-api', 'edge', 'SCI-07'],
  ['REPO-013', 'shared-contracts', 'edge', 'SCI-05'], ['REPO-014', 'i18n-engine', 'edge', 'SCI-05'],
  ['REPO-015', 'threejs', 'repos', 'SCI-04'], ['REPO-016', 'world-3d-client', 'repos', 'SCI-04'],
  ['REPO-017', 'world-3d-server', 'repos', 'SCI-04'], ['REPO-018', 'assets-3d-models', 'repos', 'SCI-04'],
  ['REPO-019', 'geo-maps', 'repos', 'SCI-04'], ['REPO-020', 'map-web', 'repos', 'SCI-06'],
  ['REPO-021', 'map-api', 'repos', 'SCI-05'], ['REPO-022', 'web-nextjs', 'repos', 'SCI-06'],
  ['REPO-023', 'app-reactjs', 'repos', 'SCI-06'], ['REPO-024', 'sso-web', 'repos', 'SCI-06'],
  ['REPO-025', 'shop-3d-web', 'repos', 'SCI-06'], ['REPO-026', 'faqhub-web', 'repos', 'SCI-06'],
  ['REPO-027', 'core-microservices', 'repos', 'SCI-05'], ['REPO-028', 'admin-panel', 'repos', 'SCI-05'],
  ['REPO-029', 'shop-3d-api', 'repos', 'SCI-05'], ['REPO-030', 'faqhub-api', 'repos', 'SCI-05'],
  ['REPO-031', 'shared-sdk', 'repos', 'SCI-05'], ['REPO-032', 'token-psc', 'repos', 'SCI-03'],
  ['REPO-033', 'token-psd', 'repos', 'SCI-03'], ['REPO-034', 'contracts-citizen-levels', 'repos', 'SCI-03'],
  ['REPO-035', 'contracts-sovereign-assets', 'repos', 'SCI-03'], ['REPO-036', 'defi-uniswap-liquidity', 'repos', 'SCI-03'],
  ['REPO-037', 'blockchain-abi', 'repos', 'SCI-03'], ['REPO-038', 'dao-governance', 'repos', 'SCI-03'],
  ['REPO-039', 'ai-npc-engine', 'repos', 'SCI-01'], ['REPO-040', 'ui-ux', 'repos', 'SCI-02'],
  ['REPO-041', 'multiverse-foundation', 'repos', 'SCI-01'], ['REPO-042', 'metarang-media', 'repos', 'SCI-02'],
]);

export function buildFallbackNodes() {
  return FALLBACK_TUPLES.map(([id, slug, layer, scienceCode]) => ({
    id,
    slug,
    layer,
    science: scienceCode,
    scienceCode,
    color: SCIENCE_COLORS[scienceCode] || 0x2563eb,
  }));
}

export function buildFallbackEdges(nodes) {
  const core = nodes.filter((n) => n.layer === 'core');
  const edge = nodes.filter((n) => n.layer === 'edge');
  const repos = nodes.filter((n) => n.layer !== 'core' && n.layer !== 'edge');
  const out = [];
  edge.forEach((e, i) => {
    if (core.length) out.push({ from: core[i % core.length].slug, to: e.slug, cycle: 'ci', scienceCode: e.scienceCode });
  });
  repos.forEach((r, i) => {
    const src = edge.length ? edge[i % edge.length] : core[i % Math.max(1, core.length)];
    if (src) out.push({ from: src.slug, to: r.slug, cycle: 'runtime', scienceCode: r.scienceCode });
  });
  core.forEach((c, i) => {
    if (core.length > 1) out.push({ from: c.slug, to: core[(i + 1) % core.length].slug, cycle: 'governance', scienceCode: 'SCI-07' });
  });
  return out;
}

export function normaliseEdges(graphDoc, nodes) {
  const bySlug = new Map(nodes.map((n) => [n.slug, n]));
  const rawEdges = Array.isArray(graphDoc?.edges) ? graphDoc.edges : [];
  const valid = rawEdges
    .filter((e) => e && bySlug.has(String(e.from)) && bySlug.has(String(e.to)))
    .map((e) => ({
      from: String(e.from),
      to: String(e.to),
      cycle: String(e.cycle || 'runtime'),
      protocol: String(e.protocol || 'governed-rpc'),
      scienceCode: resolveScienceCode(bySlug.get(String(e.to))?.scienceCode),
    }));
  return valid.length > 0 ? valid : buildFallbackEdges(nodes);
}

async function safeJson(fetchImpl, url) {
  if (typeof fetchImpl !== 'function') return null;
  try {
    const r = await fetchImpl(url, { cache: 'no-store' });
    return r && r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

export async function loadObservatoryDataset(fetchImpl = globalThis.fetch, options = {}) {
  if (options.offline) {
    const nodes = buildFallbackNodes();
    return {
      source: 'offline-fallback',
      nodes,
      edges: buildFallbackEdges(nodes),
      audit: { totalRepositories: nodes.length, healthPct: 94.1, synced7Lang: '42/42', version: 'AUDIT-LIVE' },
    };
  }
  const [regDoc, graphDoc, auditDoc] = await Promise.all([
    safeJson(fetchImpl, options.registryUrl || REGISTRY_URL),
    safeJson(fetchImpl, options.graphUrl || GRAPH_URL),
    safeJson(fetchImpl, options.auditUrl || AUDIT_URL),
  ]);
  const parsedNodes = normaliseRegistry(regDoc);
  const nodes = parsedNodes.length > 0 ? parsedNodes : buildFallbackNodes();
  const edges = normaliseEdges(graphDoc, nodes);
  return {
    source: parsedNodes.length > 0 ? 'live-task-hub' : 'offline-fallback',
    nodes,
    edges,
    audit: {
      totalRepositories: Number(auditDoc?.total_repositories || nodes.length),
      healthPct: Number(auditDoc?.composite_org_health_pct || 94.1),
      synced7Lang: String(auditDoc?.readme_7lang_synced_repos || `${nodes.length}/${nodes.length}`),
      version: String(auditDoc?.audit_version || 'AUDIT-LIVE'),
    },
  };
}
