// Glassmorphic scientific HUD model: pure summary builder + minimal DOM renderer.
export function summarise(nodes) {
  const sciences = new Map();
  for (const n of nodes) sciences.set(n.science, (sciences.get(n.science) || 0) + 1);
  return { total: nodes.length, sciences: [...sciences.entries()].sort((a, b) => b[1] - a[1]) };
}

export function renderHud(root, summary) {
  if (!root) return;
  const rows = summary.sciences.map(([s, c]) => `<tr><td>${escapeHtml(s)}</td><td>${c}</td></tr>`).join('');
  root.innerHTML = `<h2>${summary.total} repositories</h2><table>${rows}</table>`;
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
