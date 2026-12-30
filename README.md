<!-- METARANG-7LANG-HEADER-START -->
<div itemscope itemtype="https://schema.org/SoftwareSourceCode">
  <meta itemprop="name" content="WORLD-OF-METARANG / threejs" />
  <meta itemprop="codeRepository" content="https://github.com/WORLD-OF-METARANG/threejs" />
  <meta itemprop="programmingLanguage" content="JavaScript ESM, Three.js WebGL2" />
  <meta itemprop="license" content="https://www.gnu.org/licenses/agpl-3.0.html" />
</div>
<!-- METARANG-7LANG-HEADER-END -->

<div dir="ltr" lang="en">

# MetaRang Three.js 3D Research Observatory

[English](README.md) · [فارسی](docs/i18n/README.fa.md) · [العربية](docs/i18n/README.ar.md) · [Русский](docs/i18n/README.ru.md) · [中文](docs/i18n/README.zh.md) · [Türkçe](docs/i18n/README.tr.md) · [日本語](docs/i18n/README.ja.md)

Interactive and zero-click animated 3D observatory of the WORLD-OF-METARANG governed repository mesh (`REPO-042`, `SCI-04`), rendered with Three.js on GitHub Pages.

## Structure
| Path | Role |
|---|---|
| `src/data/fleet.mjs` | task-hub `repo-registry.json` adapter |
| `src/scene/observatory.mjs` | deterministic 3D layout & seamless 360° orbit |
| `src/ui/hud.mjs` | glassmorphic scientific HUD |
| `renders/` | animated WebP light/dark loops |
| `tests/smoke.test.mjs` | `node --test` smoke suite |

## Verification
```bash
npm ci
npm test
```

## License
`GNU AGPL-3.0-only` — Tasks are filed only via [WORLD-OF-METARANG/task-hub](https://github.com/WORLD-OF-METARANG/task-hub/issues/new/choose) (`MS-ORG-3D-SHOWCASE-V1`).

</div>
