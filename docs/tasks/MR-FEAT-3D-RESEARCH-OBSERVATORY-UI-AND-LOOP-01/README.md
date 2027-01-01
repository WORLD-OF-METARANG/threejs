# Task Handoff — `MR-FEAT-3D-RESEARCH-OBSERVATORY-UI-AND-LOOP-01`

- **Epic / Milestone:** `EP-ORG-SHOWCASE-3D-01` · `MS-ORG-3D-SHOWCASE-V1` (`M14-S3`, `task-hub#310`)
- **Target Repository:** `WORLD-OF-METARANG/threejs` (`REPO-042`, `SCI-04`, `Citizen-ID: HM-2000001`)

## Summary (EN)
1. `src/data/{fleet,loader}.mjs`: Multi-source `task-hub` registry, neural graph, and audit loader with 42-repo offline fallback.
2. `src/scene/{observatory,materials}.mjs`: Concentric 3D layout, Quadratic Bézier synapse curves, seamless 360° camera/pulse periodicity (`frame 0 === frame N`), and Postmodern Daylight / Deep Space theme palettes.
3. `src/ui/hud.mjs` & `index.html`: Interactive glassmorphic scientific HUD (science filters, daylight/dark switcher, orbit toggle, raycast node inspector) and deterministic `window.__METARANG_OBSERVATORY__.setFrame` hook.
4. `scripts/render-loop.mjs`, `renders/observatory-{light,dark}.webp` & `.github/workflows/pages-observatory.yml`: Headless Chromium WebGL 360° Animated WebP loop renderer, SHA-pinned GitHub Pages workflow, and `node --test` verification suite.

## خلاصه تحویل فنی (FA)
ارتقای رصدخانه پژوهشی سه‌بعدی `Three.js` با رابط علمی شیشه‌ای تعاملی، بارگذار چندمنبعی ۴۲ مخزن با پشتیبان آفلاین، رندرگر حلقه ۳۶۰ درجه بدون درز `Animated WebP` در دو تم روشن و تیره (`renders/observatory-{light,dark}.webp`) با Chromium بی‌سر، ورک‌فلوی انتشار GitHub Pages با پین ۴۰ کاراکتری و مجموعه تست کامل `node --test`.
