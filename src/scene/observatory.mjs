// Pure, deterministic layout math for the 3D Research Observatory (no DOM / WebGL dependency).
export const LAYER_RADIUS = Object.freeze({ core: 6, edge: 10, repos: 14 });

export function layoutNodes(nodes) {
  const byLayer = new Map();
  for (const n of nodes) {
    const key = LAYER_RADIUS[n.layer] ? n.layer : 'repos';
    if (!byLayer.has(key)) byLayer.set(key, []);
    byLayer.get(key).push(n);
  }
  const out = [];
  for (const [layer, list] of byLayer) {
    const r = LAYER_RADIUS[layer];
    list.forEach((n, i) => {
      const theta = (2 * Math.PI * i) / list.length;
      const y = layer === 'core' ? 0 : layer === 'edge' ? 2 : -2;
      out.push({ ...n, position: [r * Math.cos(theta), y, r * Math.sin(theta)] });
    });
  }
  return out;
}

// Seamless 360-degree orbit: frame N wraps exactly onto frame 0.
export function orbitCamera(frame, totalFrames, radius = 26, height = 9) {
  const t = ((frame % totalFrames) + totalFrames) % totalFrames;
  const a = (2 * Math.PI * t) / totalFrames;
  return [radius * Math.cos(a), height, radius * Math.sin(a)];
}
