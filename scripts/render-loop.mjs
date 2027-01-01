#!/usr/bin/env node
// Headless Chromium seamless 360-degree Animated WebP light/dark loop renderer.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function parseRenderArgs(argv = []) {
  const out = { frames: 24, width: 800, height: 400, durationMs: 100, outDir: path.join(ROOT_DIR, 'renders') };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--frames' && argv[i + 1]) out.frames = Math.max(8, Number(argv[++i]) || 24);
    else if (argv[i] === '--width' && argv[i + 1]) out.width = Math.max(320, Number(argv[++i]) || 800);
    else if (argv[i] === '--height' && argv[i + 1]) out.height = Math.max(200, Number(argv[++i]) || 400);
    else if (argv[i] === '--out-dir' && argv[i + 1]) out.outDir = path.resolve(argv[++i]);
  }
  return out;
}

export function computeFrameSchedule(totalFrames) {
  const n = Math.max(1, Number(totalFrames) || 24);
  return Array.from({ length: n }, (_, frame) => ({ frame, totalFrames: n, angleRad: (2 * Math.PI * frame) / n }));
}

export function validateAnimatedWebp(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 32) return { valid: false, reason: 'buffer-too-small' };
  const riff = buf.subarray(0, 4).toString('ascii') === 'RIFF';
  const webp = buf.subarray(8, 12).toString('ascii') === 'WEBP';
  const hasAnim = buf.includes(Buffer.from('ANIM', 'ascii'));
  const hasAnmf = buf.includes(Buffer.from('ANMF', 'ascii'));
  return { valid: riff && webp && hasAnim && hasAnmf, riff, webp, hasAnim, hasAnmf, bytes: buf.length };
}

function buildAllowlistedAssets(localThreePath) {
  const entries = [
    ['/index.html', path.join(ROOT_DIR, 'index.html'), 'text/html; charset=utf-8'],
    ['/src/data/fleet.mjs', path.join(ROOT_DIR, 'src/data/fleet.mjs'), 'text/javascript; charset=utf-8'],
    ['/src/data/loader.mjs', path.join(ROOT_DIR, 'src/data/loader.mjs'), 'text/javascript; charset=utf-8'],
    ['/src/scene/observatory.mjs', path.join(ROOT_DIR, 'src/scene/observatory.mjs'), 'text/javascript; charset=utf-8'],
    ['/src/scene/materials.mjs', path.join(ROOT_DIR, 'src/scene/materials.mjs'), 'text/javascript; charset=utf-8'],
    ['/src/ui/hud.mjs', path.join(ROOT_DIR, 'src/ui/hud.mjs'), 'text/javascript; charset=utf-8'],
  ];
  const map = new Map();
  for (const [route, fp, mime] of entries) {
    let body = fs.readFileSync(fp);
    if (route === '/index.html' && localThreePath && fs.existsSync(localThreePath)) {
      body = Buffer.from(body.toString('utf8').replace('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js', '/vendor/three.module.js'));
      map.set('/vendor/three.module.js', { body: fs.readFileSync(localThreePath), mime: 'text/javascript; charset=utf-8' });
    }
    map.set(route, { body, mime });
  }
  return map;
}

function encodePngFramesToWebp(pngPaths, outWebp, durationMs) {
  try {
    const args = ['-loop', '0'];
    for (const p of pngPaths) args.push('-d', String(durationMs), '-lossy', '-q', '78', p);
    args.push('-o', outWebp);
    execFileSync('img2webp', args, { stdio: 'ignore' });
    return;
  } catch {}
  const pyCode = 'import sys; from PIL import Image; fs=[Image.open(p) for p in sys.argv[3:]]; fs[0].save(sys.argv[1], format="WEBP", save_all=True, append_images=fs[1:], duration=int(sys.argv[2]), loop=0, quality=78)';
  execFileSync('python3', ['-c', pyCode, outWebp, String(durationMs), ...pngPaths], { stdio: 'inherit' });
}

export async function runHeadlessLoopRender(argv = process.argv.slice(2)) {
  const cfg = parseRenderArgs(argv);
  const { chromium } = await import('playwright');
  const assets = buildAllowlistedAssets(process.env.THREE_MODULE_PATH || '');
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url || '/', 'http://127.0.0.1').pathname;
    const hit = assets.get(pathname === '/' ? '/index.html' : pathname);
    if (!hit) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': hit.mime }).end(hit.body);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'metarang-3d-loop-'));
  fs.mkdirSync(cfg.outDir, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: cfg.width, height: cfg.height } });
    for (const theme of ['light', 'dark']) {
      await page.goto(`http://127.0.0.1:${port}/index.html?theme=${theme}&capture=1&offline=1&frames=${cfg.frames}`, { waitUntil: 'load', timeout: 45000 });
      await page.waitForFunction(() => Boolean(window.__METARANG_OBSERVATORY__?.ready), null, { timeout: 20000 });
      const pngs = [];
      for (const step of computeFrameSchedule(cfg.frames)) {
        await page.evaluate(([f, tot]) => window.__METARANG_OBSERVATORY__.setFrame(f, tot), [step.frame, step.totalFrames]);
        const fp = path.join(tmpRoot, `${theme}-${String(step.frame).padStart(3, '0')}.png`);
        await page.screenshot({ path: fp, type: 'png' });
        pngs.push(fp);
      }
      const outFile = path.join(cfg.outDir, `observatory-${theme}.webp`);
      encodePngFramesToWebp(pngs, outFile, cfg.durationMs);
      const check = validateAnimatedWebp(fs.readFileSync(outFile));
      if (!check.valid) throw new Error(`Invalid animated WebP generated for ${theme}: ${JSON.stringify(check)}`);
    }
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await runHeadlessLoopRender();
}
