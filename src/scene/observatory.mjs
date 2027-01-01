// Pure, deterministic layout & seamless 360-degree loop math for the 3D Research Observatory.
export const LAYER_RADIUS = Object.freeze({ core: 6, edge: 10, repos: 14 });

export function layoutNodes(nodes) {
  const byLayer = new Map();
  for (const n of nodes || []) {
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
  const safeTotal = Math.max(1, Number(totalFrames) || 1);
  const t = ((frame % safeTotal) + safeTotal) % safeTotal;
  const a = (2 * Math.PI * t) / safeTotal;
  return [radius * Math.cos(a), height, radius * Math.sin(a)];
}

export function synapseControlPoint(fromPos, toPos, lift = 3.2) {
  return [
    (fromPos[0] + toPos[0]) * 0.5,
    Math.max(fromPos[1], toPos[1]) + lift,
    (fromPos[2] + toPos[2]) * 0.5,
  ];
}

export function evalBezierPoint(fromPos, toPos, t, lift = 3.2) {
  const u = Math.max(0, Math.min(1, Number(t) || 0));
  const omt = 1 - u;
  const mid = synapseControlPoint(fromPos, toPos, lift);
  return [
    omt * omt * fromPos[0] + 2 * omt * u * mid[0] + u * u * toPos[0],
    omt * omt * fromPos[1] + 2 * omt * u * mid[1] + u * u * toPos[1],
    omt * omt * fromPos[2] + 2 * omt * u * mid[2] + u * u * toPos[2],
  ];
}

export function sampleSynapseCurve(fromPos, toPos, segments = 20, lift = 3.2) {
  const count = Math.max(2, Number(segments) || 20);
  const pts = [];
  for (let i = 0; i <= count; i += 1) {
    pts.push(evalBezierPoint(fromPos, toPos, i / count, lift));
  }
  return pts;
}

// Periodic [0, 1) pulse progress that wraps seamlessly at frame === totalFrames.
export function pulseProgress(frame, totalFrames, phaseOffset = 0) {
  const safeTotal = Math.max(1, Number(totalFrames) || 1);
  const wrappedFrame = ((frame % safeTotal) + safeTotal) % safeTotal;
  const raw = (Number(phaseOffset) || 0) + wrappedFrame / safeTotal;
  return ((raw % 1) + 1) % 1;
}
