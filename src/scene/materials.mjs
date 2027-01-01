// Theme palettes (Postmodern Daylight & Deep Space) and pure graph filter helpers.
import { SCIENCE_COLORS, resolveScienceCode } from '../data/fleet.mjs';

export const THEMES = Object.freeze({
  light: Object.freeze({
    name: 'light',
    backgroundHex: 0xf4f7fc,
    fogHex: 0xf4f7fc,
    fogDensity: 0.011,
    ambientHex: 0xffffff,
    ambientIntensity: 1.35,
    pointLightHex: 0x2563eb,
    pointLightIntensity: 1.9,
    ringHex: 0x2563eb,
    ringOpacity: 0.22,
    edgeOpacity: 0.36,
    emissiveIntensity: 0.18,
    roughness: 0.24,
    metalness: 0.18,
  }),
  dark: Object.freeze({
    name: 'dark',
    backgroundHex: 0x070c1a,
    fogHex: 0x070c1a,
    fogDensity: 0.012,
    ambientHex: 0x94a3b8,
    ambientIntensity: 1.05,
    pointLightHex: 0x38bdf8,
    pointLightIntensity: 2.6,
    ringHex: 0x38bdf8,
    ringOpacity: 0.24,
    edgeOpacity: 0.46,
    emissiveIntensity: 0.42,
    roughness: 0.28,
    metalness: 0.38,
  }),
});

export function resolveTheme(themeName) {
  return themeName === 'light' ? THEMES.light : THEMES.dark;
}

export function nodeVisualDescriptor(node, themeName = 'dark') {
  const theme = resolveTheme(themeName);
  const sciCode = resolveScienceCode(node?.scienceCode || node?.science);
  const color = SCIENCE_COLORS[sciCode] || 0x2563eb;
  const layer = String(node?.layer || 'repos');
  const geometryKind = layer === 'core' ? 'octahedron' : layer === 'edge' ? 'dodecahedron' : 'sphere';
  const radius = layer === 'core' ? 0.92 : layer === 'edge' ? 0.72 : 0.56;
  return {
    color,
    geometryKind,
    radius,
    emissiveIntensity: theme.emissiveIntensity,
    roughness: theme.roughness,
    metalness: theme.metalness,
  };
}

export function filterObservatoryGraph(nodes, edges, filter = {}) {
  const sci = String(filter.science || 'ALL').toUpperCase();
  const layer = String(filter.layer || 'ALL').toLowerCase();
  const query = String(filter.query || '').trim().toLowerCase();

  const visibleSlugs = new Set();
  for (const n of nodes || []) {
    const code = resolveScienceCode(n.scienceCode || n.science);
    const matchSci = sci === 'ALL' || code === sci;
    const matchLayer = layer === 'all' || String(n.layer || 'repos').toLowerCase() === layer;
    const matchQuery = !query || String(n.slug || '').toLowerCase().includes(query) || String(n.id || '').toLowerCase().includes(query);
    if (matchSci && matchLayer && matchQuery) visibleSlugs.add(n.slug);
  }

  const visibleEdges = (edges || []).filter((e) => visibleSlugs.has(e.from) && visibleSlugs.has(e.to));
  return { visibleSlugs, visibleEdges };
}
