// Fleet data adapter: normalises task-hub repo-registry payloads into observatory nodes.
export const REGISTRY_URL = 'https://raw.githubusercontent.com/WORLD-OF-METARANG/task-hub/main/schema/repo-registry.json';

export const SCIENCE_COLORS = Object.freeze({
  'SCI-01': 0x10b981,
  'SCI-02': 0x6366f1,
  'SCI-03': 0xf59e0b,
  'SCI-04': 0x14b8a6,
  'SCI-05': 0x0284c7,
  'SCI-06': 0xec4899,
  'SCI-07': 0x2563eb,
  'SCI-08': 0x475569,
});

export const SCIENCE_LABELS = Object.freeze({
  'SCI-01': 'AI, MCP & AST Graph',
  'SCI-02': 'UI/UX & Spatial Media',
  'SCI-03': 'Blockchain, DeFi & DAO',
  'SCI-04': '3D Worlds, Unity 6 & GIS',
  'SCI-05': 'Go Mesh & Time-Tunnel SSO',
  'SCI-06': '7-Locale Modern Web',
  'SCI-07': 'Zero-Override Security & CI',
  'SCI-08': 'Telemetry & E2E Autonomy',
});

const BRANCH_CODE_MAP = Object.freeze({
  'ai-agents-mcp': 'SCI-01',
  'ai-mcp-graph': 'SCI-01',
  'ui-ux-design-systems': 'SCI-02',
  'ui-ux': 'SCI-02',
  'blockchain-cryptography': 'SCI-03',
  'blockchain-defi': 'SCI-03',
  '3d-spatial-unity': 'SCI-04',
  'backend-distributed': 'SCI-05',
  'frontend-engineering': 'SCI-06',
  'devops-cybersecurity': 'SCI-07',
  'governance': 'SCI-07',
  'governance-org-profile': 'SCI-07',
  'governance-task-ledger': 'SCI-07',
});

export function resolveScienceCode(rawBranchOrCode) {
  const raw = String(rawBranchOrCode || '').trim();
  if (SCIENCE_COLORS[raw]) return raw;
  return BRANCH_CODE_MAP[raw.toLowerCase()] || 'SCI-07';
}

export function normaliseRegistry(doc) {
  const repos = Array.isArray(doc?.repositories) ? doc.repositories : [];
  return repos
    .filter((r) => r && (r.repo_slug || r.name))
    .map((r, idx) => {
      const science = String(r.science_branch || r.science_code || 'unclassified');
      const scienceCode = resolveScienceCode(r.science_code || science);
      return {
        id: String(r.repo_id || `REPO-${String(idx + 1).padStart(3, '0')}`),
        slug: String(r.repo_slug || r.name),
        layer: String(r.layer || 'repos'),
        science,
        scienceCode,
        color: SCIENCE_COLORS[scienceCode] || 0x38bdf8,
      };
    });
}

export async function loadFleet(fetchImpl = globalThis.fetch, url = REGISTRY_URL) {
  const res = await fetchImpl(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`registry fetch failed: ${res.status}`);
  return normaliseRegistry(await res.json());
}
