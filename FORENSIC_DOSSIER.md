# Forensic Dossier — `WORLD-OF-METARANG/threejs` (`REPO-042`)

> **Status:** `STAGED` · **Science:** `SCI-04` (`3d-spatial-unity`) · **Milestone:** `MS-ORG-3D-SHOWCASE-V1` · **Bootstrap Task:** `MR-INFRA-ORG-MILESTONE-AND-THREEJS-BOOTSTRAP-01`

## 1. Baseline (Genesis Commit)
| Control | State |
|---|---|
| License | `AGPL-3.0-only` |
| CI caller | `.github/workflows/metarang-core.yml` → `ci-actions@v2` (workflow-root `permissions: {}`) |
| Branch protection | `MetaRang Main Governance Ruleset` on `~DEFAULT_BRANCH`, 0 human bypass actors |
| Dependabot automated security fixes | Disabled |
| Line endings | `LF` enforced via `.gitattributes` |
| Runtime dependencies | 0 (Three.js loaded via pinned ES module import map) |
| Modularity | every source file `<= 125 LOC` (`AE-MOD-01`) |

## 2. Open Findings
| ID | Severity | Finding | Owner Task |
|---|---|---|---|
| `TJS-01` | LOW | CDN import map should gain Subresource Integrity once the Pages bundle is vendored | `MR-FEAT-3D-RESEARCH-OBSERVATORY-UI-AND-LOOP-01` |
| `TJS-02` | LOW | Animated WebP loop renderer not yet implemented (`renders/` placeholder) | `MR-FEAT-3D-RESEARCH-OBSERVATORY-UI-AND-LOOP-01` |

## 3. Verification
```bash
npm ci
npm test
```
