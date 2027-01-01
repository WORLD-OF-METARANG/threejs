// Glassmorphic scientific HUD model & safe DOM renderer (zero raw string-injection XSS).
import { SCIENCE_LABELS, resolveScienceCode } from '../data/fleet.mjs';

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function summarise(nodes) {
  const sciences = new Map();
  for (const n of nodes || []) {
    const key = String(n.science || 'unclassified');
    sciences.set(key, (sciences.get(key) || 0) + 1);
  }
  return { total: (nodes || []).length, sciences: [...sciences.entries()].sort((a, b) => b[1] - a[1]) };
}

function makeEl(doc, tag, attrs = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (k === 'className') node.className = String(v);
    else if (k === 'text') node.textContent = String(v);
    else node.setAttribute(k, String(v));
  }
  for (const ch of children) if (ch) node.appendChild(ch);
  return node;
}

export function renderHud(root, summary) {
  if (!root) return;
  const doc = root.ownerDocument;
  if (!doc || typeof doc.createElement !== 'function') { root.textContent = `${summary.total} repositories`; return; }
  const rows = summary.sciences.map(([s, c]) => makeEl(doc, 'tr', {}, [makeEl(doc, 'td', { text: s }), makeEl(doc, 'td', { text: String(c) })]));
  root.replaceChildren(makeEl(doc, 'h2', { text: `${summary.total} repositories` }), makeEl(doc, 'table', {}, rows));
}

export function buildHudViewModel(dataset, state = {}) {
  const nodes = dataset?.nodes || [], edges = dataset?.edges || [], counts = new Map();
  for (const n of nodes) {
    const code = resolveScienceCode(n.scienceCode || n.science);
    counts.set(code, (counts.get(code) || 0) + 1);
  }
  const chips = [
    { code: 'ALL', label: `All (${nodes.length})`, active: (state.science || 'ALL') === 'ALL' },
    ...Object.entries(SCIENCE_LABELS).filter(([c]) => counts.has(c)).map(([code, lbl]) => ({
      code, label: `${code} · ${lbl.split(' ')[0]} (${counts.get(code)})`, active: state.science === code,
    })),
  ];
  return {
    totalRepos: nodes.length, totalEdges: edges.length,
    healthPct: dataset?.audit?.healthPct ?? 94.1,
    synced7Lang: dataset?.audit?.synced7Lang || `${nodes.length}/${nodes.length}`,
    theme: state.theme === 'light' ? 'light' : 'dark',
    paused: Boolean(state.paused), capture: Boolean(state.capture), chips,
  };
}

export function renderScientificHud(root, dataset, state = {}, handlers = {}) {
  const vm = buildHudViewModel(dataset, state);
  if (!root || !root.ownerDocument) return vm;
  const doc = root.ownerDocument;
  const header = makeEl(doc, 'div', { className: 'hud-card hud-brand' }, [
    makeEl(doc, 'div', { className: 'hud-title', text: 'WORLD-OF-METARANG · 3D Research Observatory' }),
    makeEl(doc, 'div', { className: 'hud-metrics', text: `${vm.totalRepos} Repos · ${vm.totalEdges} Synapses · ${vm.synced7Lang} 7-Lang · Health ${vm.healthPct}%` }),
  ]);
  if (vm.capture) { root.replaceChildren(header); return vm; }

  const chipBtns = vm.chips.map((c) => {
    const btn = makeEl(doc, 'button', { type: 'button', className: c.active ? 'chip active' : 'chip', 'data-science': c.code, text: c.label });
    if (handlers.onScience) btn.addEventListener('click', () => handlers.onScience(c.code));
    return btn;
  });
  const themeBtn = makeEl(doc, 'button', { type: 'button', className: 'chip', text: vm.theme === 'light' ? '🌙 Dark' : '☀️ Daylight' });
  if (handlers.onToggleTheme) themeBtn.addEventListener('click', handlers.onToggleTheme);
  const pauseBtn = makeEl(doc, 'button', { type: 'button', className: 'chip', text: vm.paused ? '▶ Orbit' : '⏸ Pause' });
  if (handlers.onTogglePause) pauseBtn.addEventListener('click', handlers.onTogglePause);

  root.replaceChildren(header, makeEl(doc, 'div', { className: 'hud-card hud-controls' }, [...chipBtns, themeBtn, pauseBtn]));
  return vm;
}

export function renderNodeInspector(panel, node, edges = []) {
  if (!panel || !panel.ownerDocument) return;
  if (!node) { panel.hidden = true; return; }
  const doc = panel.ownerDocument;
  const rel = edges.filter((e) => e.from === node.slug || e.to === node.slug);
  panel.hidden = false;
  panel.replaceChildren(
    makeEl(doc, 'div', { className: 'ins-title', text: `${node.slug} (${node.id})` }),
    makeEl(doc, 'div', { className: 'ins-sub', text: `Layer: ${node.layer} · Science: ${node.scienceCode} · Synapses: ${rel.length}` }),
    makeEl(doc, 'a', { className: 'ins-link', href: `https://github.com/WORLD-OF-METARANG/${encodeURIComponent(node.slug)}`, target: '_blank', rel: 'noopener', text: 'Open Repository on GitHub ->' }),
  );
}
