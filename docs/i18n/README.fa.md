<!-- METARANG-7LANG-HEADER-START -->
<div itemscope itemtype="https://schema.org/SoftwareSourceCode">
  <meta itemprop="name" content="WORLD-OF-METARANG / threejs" />
  <meta itemprop="codeRepository" content="https://github.com/WORLD-OF-METARANG/threejs" />
  <meta itemprop="programmingLanguage" content="JavaScript ESM, Three.js WebGL2" />
  <meta itemprop="license" content="https://www.gnu.org/licenses/agpl-3.0.html" />
</div>
<!-- METARANG-7LANG-HEADER-END -->

<div dir="rtl" lang="fa">

# رصدخانه پژوهشی سه‌بعدی Three.js متارنگ

[English](../../README.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [中文](README.zh.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

رصدخانه سه‌بعدی تعاملی و متحرک بدون کلیک از شبکه مخازن حاکمیتی WORLD-OF-METARANG (`REPO-042`، `SCI-04`) که با Three.js روی GitHub Pages رندر می‌شود.

## ساختار
| Path | Role |
|---|---|
| `src/data/fleet.mjs` | task-hub `repo-registry.json` adapter |
| `src/scene/observatory.mjs` | deterministic 3D layout & seamless 360° orbit |
| `src/ui/hud.mjs` | glassmorphic scientific HUD |
| `renders/` | animated WebP light/dark loops |
| `tests/smoke.test.mjs` | `node --test` smoke suite |

## راستی‌آزمایی
```bash
npm ci
npm test
```

## مجوز
`GNU AGPL-3.0-only` — تسک‌ها فقط از طریق این مخزن ثبت می‌شوند: [WORLD-OF-METARANG/task-hub](https://github.com/WORLD-OF-METARANG/task-hub/issues/new/choose) (`MS-ORG-3D-SHOWCASE-V1`).

</div>
