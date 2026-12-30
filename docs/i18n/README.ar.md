<!-- METARANG-7LANG-HEADER-START -->
<div itemscope itemtype="https://schema.org/SoftwareSourceCode">
  <meta itemprop="name" content="WORLD-OF-METARANG / threejs" />
  <meta itemprop="codeRepository" content="https://github.com/WORLD-OF-METARANG/threejs" />
  <meta itemprop="programmingLanguage" content="JavaScript ESM, Three.js WebGL2" />
  <meta itemprop="license" content="https://www.gnu.org/licenses/agpl-3.0.html" />
</div>
<!-- METARANG-7LANG-HEADER-END -->

<div dir="rtl" lang="ar">

# مرصد ميتارنگ البحثي ثلاثي الأبعاد Three.js

[English](../../README.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [中文](README.zh.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

مرصد ثلاثي الأبعاد تفاعلي ومتحرك دون نقر لشبكة مستودعات WORLD-OF-METARANG المحكومة (`REPO-042`، `SCI-04`) يُعرض عبر Three.js على GitHub Pages.

## البنية
| Path | Role |
|---|---|
| `src/data/fleet.mjs` | task-hub `repo-registry.json` adapter |
| `src/scene/observatory.mjs` | deterministic 3D layout & seamless 360° orbit |
| `src/ui/hud.mjs` | glassmorphic scientific HUD |
| `renders/` | animated WebP light/dark loops |
| `tests/smoke.test.mjs` | `node --test` smoke suite |

## التحقق
```bash
npm ci
npm test
```

## الترخيص
`GNU AGPL-3.0-only` — تُسجَّل المهام فقط عبر [WORLD-OF-METARANG/task-hub](https://github.com/WORLD-OF-METARANG/task-hub/issues/new/choose) (`MS-ORG-3D-SHOWCASE-V1`).

</div>
