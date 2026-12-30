<!-- METARANG-7LANG-HEADER-START -->
<div itemscope itemtype="https://schema.org/SoftwareSourceCode">
  <meta itemprop="name" content="WORLD-OF-METARANG / threejs" />
  <meta itemprop="codeRepository" content="https://github.com/WORLD-OF-METARANG/threejs" />
  <meta itemprop="programmingLanguage" content="JavaScript ESM, Three.js WebGL2" />
  <meta itemprop="license" content="https://www.gnu.org/licenses/agpl-3.0.html" />
</div>
<!-- METARANG-7LANG-HEADER-END -->

<div dir="ltr" lang="ja">

# MetaRang Three.js 3D リサーチ観測所

[English](../../README.md) · [فارسی](README.fa.md) · [العربية](README.ar.md) · [Русский](README.ru.md) · [中文](README.zh.md) · [Türkçe](README.tr.md) · [日本語](README.ja.md)

GitHub Pages 上で Three.js により描画される、WORLD-OF-METARANG 統治リポジトリ網（`REPO-042`、`SCI-04`）のインタラクティブかつクリック不要のアニメーション 3D 観測所。

## 構成
| Path | Role |
|---|---|
| `src/data/fleet.mjs` | task-hub `repo-registry.json` adapter |
| `src/scene/observatory.mjs` | deterministic 3D layout & seamless 360° orbit |
| `src/ui/hud.mjs` | glassmorphic scientific HUD |
| `renders/` | animated WebP light/dark loops |
| `tests/smoke.test.mjs` | `node --test` smoke suite |

## 検証
```bash
npm ci
npm test
```

## ライセンス
`GNU AGPL-3.0-only` — タスクは次のリポジトリからのみ登録されます： [WORLD-OF-METARANG/task-hub](https://github.com/WORLD-OF-METARANG/task-hub/issues/new/choose) (`MS-ORG-3D-SHOWCASE-V1`).

</div>
