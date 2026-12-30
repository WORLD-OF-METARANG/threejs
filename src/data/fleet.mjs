// Fleet data adapter: normalises task-hub repo-registry payloads into observatory nodes.
export const REGISTRY_URL = 'https://raw.githubusercontent.com/WORLD-OF-METARANG/task-hub/main/schema/repo-registry.json';

export const SCIENCE_COLORS = Object.freeze({
  'SCI-01': 0x10b981, 'SCI-02': 0x6366f1, 'SCI-03': 0xf59e0b, 'SCI-04': 0x14b8a6,
  'SCI-05': 0x00add8, 'SCI-06': 0xec4899, 'SCI-07': 0xef4444, 'SCI-08': 0x475569,
});

export function normaliseRegistry(doc) {
  const repos = Array.isArray(doc?.repositories) ? doc.repositories : [];
  return repos
    .filter((r) => r && (r.repo_slug || r.name))
    .map((r) => ({
      id: String(r.repo_id || ''),
      slug: String(r.repo_slug || r.name),
      layer: String(r.layer || 'repos'),
      science: String(r.science_branch || 'unclassified'),
    }));
}

export async function loadFleet(fetchImpl = globalThis.fetch, url = REGISTRY_URL) {
  const res = await fetchImpl(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`registry fetch failed: ${res.status}`);
  return normaliseRegistry(await res.json());
}
