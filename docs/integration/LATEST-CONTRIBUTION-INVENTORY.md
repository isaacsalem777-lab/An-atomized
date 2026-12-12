# Latest contribution inventory — foundation stabilization

Prepared: 2026-11-25  
Role: Bot10, Chief Integration Architect  
Method: read-only `git status`, `git log`, `git show`, `git diff`, `git cat-file`, `git hash-object`, and source reads. No
file, branch, worktree, port, commit, ref, or uncommitted change was modified by Bot10 for this inventory.

This document inventories the contributions named in the product director's stabilization assignment. It is an evidence
record, not an approval or an integration decision. The Codex visual/gameplay direction remains preserved.

## 0. Authority corrections and active foundation

- The product director authorized the Codex static-title design. The all-22 ASCII requirement remains waived only for
  the exact Codex foundation under `docs/integration/PRODUCT-OWNER-AMENDMENT.md`.
- The supplied Bot2 SHA `aa1e167f32b6955d36587a884084c8dce4c56db4` is not a Git object in this repository. The product
  director selected the object actually found: `aa1e167a32d9905d57ca8fd5e168c91d5d1c9ca9`.
- Active foundation for stabilization:
  `research-inputs/worktrees/an-atomized-p0\An-Atomized`, branch `codex/an-atomized-p0`, pre-checkpoint
  HEAD `0b8dd332698f3e6928eadbaf35ab65c2f9484221`.
- The exact 9-entry Codex product delta and proposed checkpoint are in
  `docs/integration/CHECKPOINT-PROPOSAL.md`. The temporary `playwright.bot6verify.config.ts` is excluded.

## 1. Roll-up

| Contribution | Resolved identity / state | Classification | Integration result |
|---|---|---|---|
| Codex product delta | 8 modified files + `title-skull.webp` on `0b8dd33` | Preserve verbatim | Authorized exact checkpoint; owner execution pending/recorded separately. |
| Bot1 muscular catalog | MAIN dirty at `8f3ffbe` plus staged/untracked files | `needs-rewrite` | Reject as-is. |
| Bot2 committed M2 registry | `aa1e167a32d9905d57ca8fd5e168c91d5d1c9ca9` | `reuse-valid-as-patch` | Additive research/registry material only. |
| Bot2 dirty catalog registry | `catalog-registry` @ `a4672fb` | `needs-rewrite` | Reconcile before any catalog patch. |
| Bot4 viewer | `135f49ddb457a07fb22bc9f43026963eecbe8978` | `needs-rewrite` | API-only patch after reauthoring against Codex. |
| Bot7 curriculum graphics | `64799597c2b61551ce38090576db2cd732dda7d5` | `reuse-valid-as-patch` | Additive assets; two doc/asset paths need manual reconciliation. |
| Bot8 effects implementation | `6ad54134120baecb0b8c1a1b4c6fac9b3382dc87` | `reuse-valid-as-patch` | API-only; no viewer/app mounting. |
| Bot8 effects handoff | `c4c04fb28eaba17b4c9f6f6142525e5b139e93fa` | Documentation | Keep with implementation record. |
| Bot9 Codex-baseline harness | `094ddedd6ead3fa618681d16e05314dea2a37e4f` | `reuse-valid-as-patch` | Measurement evidence/harness only. |
| Bot9 detached dirty challenge work | `bot9-performance` @ `167c575` | `reject-as-superseded` | Codex owns challenge/source direction. |
| Kilo muscular scaffolding | `6478e05` / HEAD `262c21add68e4dfc63b34bc865f3e10854b877bc` | `reject-as-superseded` | Conceptual scaffolding only; do not import wholesale. |

## 2. Codex foundation — preserved product delta

Worktree: `research-inputs/worktrees/an-atomized-p0\An-Atomized`  
Branch: `codex/an-atomized-p0`  
Pre-checkpoint HEAD: `0b8dd332698f3e6928eadbaf35ab65c2f9484221`  
Parent: `936fd4dc82efabc973f758d7a54140ad35b37769`  
Subject: `Checkpoint the redesigned Skeleton challenges`

Exact 9 paths preserved for the authorized checkpoint:

| Path | Numstat / state |
|---|---|
| `public/assets/visual/ASSET_MANIFEST.md` | `+4 / -0` |
| `src/App.tsx` | `+26 / -4` |
| `src/components/ChapterGrid.tsx` | `+3 / -4` |
| `src/components/SkullChallenge.tsx` | `+26 / -25` |
| `src/data/skeletalLessons.ts` | `+21 / -3` |
| `src/styles.css` | `+86 / -55` |
| `tests/skeletal-regions.spec.ts` | `+31 / -2` |
| `tests/ui-audit.spec.ts` | `+13 / -0` |
| `public/assets/visual/title-skull.webp` | untracked product asset |

Excluded: `playwright.bot6verify.config.ts`, `test-results/**`, `dist/**`, `node_modules/**`, and all side-worktree
material.

## 3. Bot1 — muscular catalog and profiles

Location: `checkout/`, branch `autonomous/overnight-2026-11-22`, HEAD
`8f3ffbe2d9c9eacabe8cebee56d0e473d28d9699`.

### Dirty files

Unstaged:

| Path | Numstat |
|---|---:|
| `src/App.tsx` | `+4 / -5` |
| `src/components/ChapterGrid.tsx` | `+16 / -28` |
| `src/components/SkullChallenge.tsx` | `+205 / -385` |
| `src/components/StartScreen.tsx` | `+0 / -47` |
| `src/components/Viewport.tsx` | `+18 / -37` |
| `src/data/anatomy.ts` | `+708 / -1` |
| `src/styles.css` | `+633 / -0` |
| `tests/ui-audit.spec.ts` | `+7 / -7` |

Staged:

| Path | Numstat |
|---|---:|
| `src/styles.css` | `+2226 / -622` |
| `src/visual-profiles.ts` | `+797 / -0` |

Untracked, relevant: `BOT1-HANDOFF.md`, `src/challengeEngine.ts`, `src/progress.ts`,
`tests/challenge-engine.spec.ts`, `tests/muscular-identity.spec.ts`.

### Exports found in `src/visual-profiles.ts`

Types: `VisualProfile`, `SelectionProfile`, `VisualProfileConfig`, `MuscleHeadProfile`, `MuscleGroupProfile`.  
Maps/constants: `visualProfilesBySystem`, `selectionProfilesBySystem`, `deltoidHeadProfiles`, `muscleGroupProfiles`,
`isM13InitialMuscle`.  
Functions: `getVisualProfile`, `getStructureColor`, `getStructureEmissive`, `getStructureOpacity`,
`getSelectionProfile`, `visualProfileToConfig`, `getStructureVisualConfig`, `getMuscleGroupProfile`,
`getMuscleHeadProfile`, `getMuscleHeadColor`, `getMuscleVisualConfig`, `getMuscleSelectionProfile`.

### Reuse / reject decision

Reusable as drafting material:

- general profile scaffolding in `src/visual-profiles.ts:8-379`;
- gross-anatomy prose in `src/data/anatomy.ts`, after correction;
- HTTPS/reviewed/duplicate-ID test patterns in `tests/muscular-identity.spec.ts`, not the assertions as written.

Must be rewritten:

- 25-record/unpaired-rectus model → 13 paired muscles = 26 selectable parent structures;
- all FMA and reference IDs, duplicate external IDs, and duplicate `openstax-ch7` references;
- `muscleGroupProfiles`: wrong set and wrong keys; remove brachialis, internal oblique, transversus abdominis, gluteus
  maximus/medius, gastrocnemius, soleus; add latissimus dorsi, supraspinatus, infraspinatus, teres minor,
  subscapularis, serratus anterior;
- invalid subdivisions and all name-based lookup logic;
- `tests/muscular-identity.spec.ts` assertions;
- contradictory handoff notes claiming a 14-entry “M13” set or a missing `three` import.

P0 blockers include `src/data/anatomy.ts:728,753` (`constteresMinor...` syntax), `:993` (unescaped quotes), duplicate
FMA/reference IDs that make `createAnatomyCatalog` throw, `src/visual-profiles.ts:748` self-reference, and an invalid
import path `../data/anatomy` from `src/visual-profiles.ts:1`.

Exact correction requirements are in `STABILIZATION-PLAN.md` priority P2 and the conflict matrix in
`INTERFACE-RECONCILIATION.md`.

## 4. Bot2 — committed M2 registry and dirty catalog registry

### Committed registry — `reuse-valid-as-patch`

Worktree: `research-inputs/worktrees/m2-muscle-catalog`  
Branch: `feat/m2-muscle-catalog`  
Full SHA: `aa1e167a32d9905d57ca8fd5e168c91d5d1c9ca9`  
Parent: `692876b82360a5e88b9887f4c5f04ae1b5b4f8df`  
Subject: `docs(m2): add muscular asset research registry and pipeline`

Added files:

```text
docs/assets/MUSCULAR-ASSET-MANIFEST.md
docs/m2/M2-COVERAGE-REPORT.md
docs/m2/M2-MUSCLE-ASSET-PIPELINE.md
public/assets/anatomy/muscular/manifest.planned.json
scripts/validate-m2-muscle-registry.mjs
src/data/muscular/m2MuscleRegistry.ts
src/data/muscular/m2SourceManifest.json
```

Exports: `M2Laterality`, `M2SubdivisionRole`, `M2MuscleSubdivision`, `M2MuscleRecord`, `M2_REQUIRED_MUSCLES`,
`M2_ALL_SELECTABLE_IDS`, `getM2StructureIdsForMuscle(groupId: string): string[]`.

`manifest.planned.json` has `status: "planned"`, `"runtime": null`, empty `meshes`, and an explicit blocker that the
M2 baseline is not Bot6-approved. `m2SourceManifest.json` references Z-Anatomy `MuscularSystem100.fbx`, bytes
`37343180`, SHA-256 `4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279`, CC BY-SA 4.0.

This is additive research/registry material. It does not supply runtime meshes and cannot be treated as asset readiness.

### Dirty catalog registry — `needs-rewrite`

Worktree: `research-inputs/worktrees/catalog-registry`, branch
`arch/catalog-asset-registry`, HEAD `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33`.

Dirty/added files:

```text
M src/components/Viewport.tsx                       (+35 / -20)
M src/data/anatomy.ts                               (+82 / -2)
?? src/data/anatomyAssets.ts                        (129 lines)
?? src/data/manifests/bodyparts3d-skeleton-3.0.json (4890 lines)
?? tests/anatomy-asset-registry.spec.ts             (86 lines)
```

Exports in `src/data/anatomyAssets.ts`: `AnatomyAssetKind`, `AnatomyAssetManifestStructure`, `AnatomyAssetManifest`,
`AnatomyAsset`, `AnatomyAssetRegistry`, `validateAnatomyAssetManifest()`, `createAnatomyAsset()`,
`createAnatomyAssetRegistry()`, `bodyParts3dSkeletonManifest`, `bodyParts3dSkeletonAsset`,
`anatomyAssetRegistry`.

This work is skeleton-registry specific and touches candidate-tree files. It must be reconciled with the frozen Codex
catalog surface (`structuresById`, `meshAssociationsById`) before use.

## 5. Bot4 — viewer M2 foundation

Worktree: `research-inputs/worktrees/bot4-visual-overhaul`  
Branch: `visual/bot4-viewport-overhaul`  
Full SHA: `135f49ddb457a07fb22bc9f43026963eecbe8978`  
Parent: `e3c1b48fca7db5f4a569cb45ca77b77667e33c71`  
Subject: `feat(viewer): add M2 layer controls and muscular rendering foundation contracts`

Changed files:

```text
docs/visual-overhaul/m2-desktop-combined.png       (binary)
docs/visual-overhaul/m2-desktop-skeleton-only.png  (binary)
docs/visual-overhaul/m2-mobile-combined.png        (binary)
src/components/Viewport.tsx                        (+98 / -32)
src/styles.css                                     (+37 / -0)
tests/viewport-m2-foundation.spec.ts               (+68 / -0)
```

APIs: `AnatomyLayerMode = 'skeleton-only' | 'muscular-only' | 'combined'`; props `layerMode?`,
`onLayerModeChange?`, `layerOpacity?: Partial<Record<'skeletal' | 'muscular', number>>`, `onLayerOpacityChange?`;
`SkeletonModelProps.layerOpacity?: { skeletal: number; muscular: number }`.

DOM/test IDs: `data-layer-mode`, `data-skeleton-visible`, `data-muscular-visible`, `data-skeleton-opacity`,
`data-muscular-opacity`, `data-muscular-ready-count`, `layer-controls`, `layer-mode-skeleton-only`,
`layer-mode-combined`, `layer-mode-muscular-only`, `skeleton-layer-opacity`, `muscular-layer-opacity`.

Tests: `viewport exposes M2 layer mode and opacity contracts`,
`skeleton-only mode preserves skeleton selection and isolation`.

Classification: `needs-rewrite`. The layer names, defaults, opacity scale, DOM attributes, manifest shape, and
`SkeletonModelProps` are not Codex-compatible and are not the frozen contract. See `INTERFACE-RECONCILIATION.md`.

## 6. Bot7 — muscular curriculum graphics

Worktree: `research-inputs/worktrees/curriculum-assets-bot7`  
Branch: `visual/curriculum-assets-bot7`  
Full SHA: `64799597c2b61551ce38090576db2cd732dda7d5`  
Parent: `93fca2cbda2c6ff91414b12dae9424ae96546042`  
Subject: `Muscular curriculum graphics: expand physiology and anatomy set`

Changed files include `BOT7-HANDOFF.md`,
`public/assets/curriculum/MUSCULAR_GRAPHICS_HANDOFF.md`, `public/assets/curriculum/USAGE.md`,
`public/assets/curriculum/curriculum-icons.svg`, `public/assets/curriculum/muscular-asset-manifest.json`, 16
`public/assets/curriculum/muscular/*.svg` diagrams, `preview-muscular.png/.svg`, and
`preview-muscular-mobile.png/.svg`.

No `src/**` or `tests/**` changes. Manifest schema `1.0`, asset root `public/assets/curriculum`, 12 lessons, 16
diagrams, 15 sprite IDs, previews `1800x1720` and `390x1520`, provenance S1–S33.

Classification: `reuse-valid-as-patch`. Add the muscular assets, but manually reconcile
`public/assets/curriculum/USAGE.md` and `curriculum-icons.svg` against the Codex tree. Bot3 must rewrite curriculum
content before these assets are consumed.

## 7. Bot8 — reusable effects

Worktree: `research-inputs/worktrees/bot8-effects`  
Branch: `bot8/reusable-effects`  
Implementation: `6ad54134120baecb0b8c1a1b4c6fac9b3382dc87`, parent
`6cb3fa8e8a15e81ef0dbfad2c8e10374af39edda`, subject `feat(effects): gate anatomy marks and unify quality policy`.  
Handoff HEAD: `c4c04fb28eaba17b4c9f6f6142525e5b139e93fa`, subject `docs(effects): consolidate anatomy and quality
handoff`.

Key files: `src/effects/EffectQuality.ts`, `src/effects/index.ts`, `src/effects/atmosphere.ts`,
`src/effects/hologramMaterial.ts`, `src/effects/muscle/*.ts`, `src/effects/preview/*`,
`tests/effects-anatomy.spec.ts`, `docs/BOT8_EFFECTS_HANDOFF.md`, `BOT8-HANDOFF.md`, `muscle-effects-preview.html`.

Exports include `EffectMotion`, `EffectTier`, `EffectQuality`, `readEffectEnvironment()`, `resolveEffectQuality()`,
`isReviewedClaim()`, `validateAttachmentSites()`, `validateActionIndicators()`, `createAnatomicalHighlight()`,
`createTechnicalScan()`, `updateTechnicalScan()`, `createIsolationTransition()`,
`createMuscleAttachmentMarkers()`, and `createMuscleActionIndicators()`.

Tests: `anatomy effects reject unreviewed claims and release their resources`, `reduced motion freezes scanning and
isolation snaps; low tier drops the glow shell`, `anatomy marks switch structure without rebuilding or allocating
resources`.

Classification: `reuse-valid-as-patch`, API-only. Bot8 must not mount effects in `Viewport.tsx`, edit `App.tsx`,
`SkullChallenge.tsx`, or `styles.css`, or redefine anatomy truth.

## 8. Bot9 — performance baseline and superseded challenge work

### Committed Codex-baseline harness — `reuse-valid-as-patch`

Worktree: `research-inputs/worktrees/bot9-codex-baseline`  
Branch: `bot9/m2-performance-baseline`  
Full SHA: `094ddedd6ead3fa618681d16e05314dea2a37e4f`  
Parent: `0b8dd332698f3e6928eadbaf35ab65c2f9484221`  
Subject: `perf(m2): measure Codex baseline and add comparison harness`

Files: `M2-PERFORMANCE-BASELINE.md`, `measurements/m2-baseline.json`,
`scripts/compare-m2-performance.mjs`, `scripts/measure-performance.mjs`.

Harness facts: `headSha`/`expectedSha` `0b8dd33`, `shaMatches: true`, 5 runs, port `4184`, 120 frame samples, harness
SHA-256 `07d7984f202113e127db72ae74934f717e4c786730b10793d2e13496ac559a27`. Muscular metrics are `null` because the
baseline has no muscular marker/assets. Bot6 must not treat this as final performance evidence.

### Detached dirty challenge work — `reject-as-superseded`

Worktree: `research-inputs/worktrees/bot9-performance`, detached at
`167c5759173fa8fcf14b659ae7d4d6fa1816efd2`.

Dirty: `src/components/SkullChallenge.tsx`, `src/styles.css`. Untracked `src/challengeEngine.ts` and `src/progress.ts`
are byte-identical to the Bot1/MAIN copies. Codex owns the challenge direction; this variant is unapproved and
superseded.

## 9. Kilo — muscular chapter scaffolding

Worktree: `checkout/-Kilo-Learn`, branch
`kilo-learn-redesign`, HEAD `262c21add68e4dfc63b34bc865f3e10854b877bc`.

Chapter commit: `6478e0531cbc202557733178a6e418c32973288c`, parent
`bac619ee00c5ce4b72419a756d9b69e23cee0d45`, subject `feat(m2): add muscular system chapter with normal lesson
progression`.

Chapter files: `src/App.tsx` (`+32 / -5`), `src/components/ChapterGrid.tsx` (`+3 / -1`), plus one-off patch scripts
`scripts/fix2.cjs`, `fix3.cjs`, `fix4.cjs`, `fix5.cjs`, `patch.cjs`, `patch.js`, `patch.py`. HEAD adds
`KILO-HANDOFF.md`.

Lesson keys: `muscle-upper`, `muscle-lower`, `muscle-core`; all have `structureIds: []` and `challengeType:
'identification'`. Chapter 2 is visually enabled, but `App.handleChapterSelect` only accepts `id === 1`; it is
unreachable. No muscular tests were added.

Classification: `reject-as-superseded`. Only the conceptual grouping keys may be reused, after Bot3 defines them in a
curriculum module. Do not import the Kilo tree wholesale. Kilo must reconstruct its consumer patch on the approved
Codex foundation.

## 10. Preservation statement

No worktree was removed, reset, cleaned, stashed, merged, pushed, or switched. No branch or ref was moved by Bot10. No
uncommitted file in any role worktree was edited by Bot10. The only mutation performed under this assignment is the
authorized Codex checkpoint commit executed by the delegated Codex owner: `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`,
parent `0b8dd332698f3e6928eadbaf35ab65c2f9484221`, exactly 9 Codex product paths, clean status. No QA artifact was
included. Its result is recorded in `CHECKPOINT-PROPOSAL.md` and `STABILIZATION-PLAN.md`.
