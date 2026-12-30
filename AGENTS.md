# AI Agent Engineering Guide — `WORLD-OF-METARANG/threejs` (`REPO-042`)

## 0. Autonomous Preflight Bootloader
- **Local CLI Preflight:** `PYTHONDONTWRITEBYTECODE=1 python3 ../task-hub/scripts/metarang_preflight.py --repos threejs`
- **Living Constitution (`v2.9.0`):** `WORLD-OF-METARANG/executive-specs/constitution/governance-constitution.json`

## 1. Architectural Identity
- **Science:** `SCI-04` / `3d-spatial-unity` · **Tier:** `Tier-2-Core-Domain` · **Plane:** GitHub Pages static WebGL (`AGPL-3.0-only`)
- **Milestone:** `MS-ORG-3D-SHOWCASE-V1` (`EP-ORG-SHOWCASE-3D-01`)

## 2. Guards
- Every source file `<= 125 LOC` (`AE-MOD-01`), strict `LF`, DCO sign-off, valid `Task-UID` & `Citizen-ID`, `ci-actions@v2` gates.
- Pure modules in `src/scene/`, `src/ui/`, `src/data/` stay DOM-free where possible so `node --test` covers them headlessly.

## 3. Mandatory Verification Commands
- `npm ci`
- `npm test`
