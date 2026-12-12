# Pre-integration interface reconciliation

Prepared: 2026-11-25  
Role: Bot10, Chief Integration Architect  
Status: **reconciliation for foundation stabilization; not an integration approval and not a Bot6 baseline verdict**.

This document reconciles the conflicting viewer interfaces, anatomy catalog contracts, muscular asset manifests, and
Kilo curriculum consumers before any muscular integration. The Codex checkpoint
`e03d321fff2f3ee2d2e0d6ee6566c6539b008556` is the current clean product foundation; the product director authorized its
static-title/telemetry identity.

## Path aliases

| Alias | Path |
|---|---|
| `INT` | `research-inputs/worktrees/bot10-integration` |
| `CODEX` | `research-inputs/worktrees/an-atomized-p0\An-Atomized` |
| `B1` | `checkout/` |
| `B2` | `research-inputs/worktrees/m2-muscle-catalog` |
| `B2-CAT` | `research-inputs/worktrees/catalog-registry` |
| `B3` | `research-inputs/worktrees/learning-experience` |
| `B4` | `research-inputs/worktrees/bot4-visual-overhaul` |
| `B7` | `research-inputs/worktrees/curriculum-assets-bot7` |
| `B8` | `research-inputs/worktrees/bot8-effects` |
| `B9` | `research-inputs/worktrees/bot9-codex-baseline` |
| `KILO` | `checkout/-Kilo-Learn` |

## 1. Canonical decisions frozen now

These are pre-integration contract decisions. They do not waive owner acknowledgement or Bot6's fresh verdict.

| Area | Canonical decision | Evidence |
|---|---|---|
| Foundation | Codex `0b8dd33` → clean checkpoint `e03d321`; do not import Kilo `262c21a` or revert to `3bf452c`. | `INT\docs\integration\CHECKPOINT-PROPOSAL.md`; `PHASE2-OWNERSHIP-AND-CONTRACTS.md:15-24`. |
| Static title | Preserve static skull specimen, telemetry, atom treatment, one `Start`/`Initialize` action, and attribution. Do not restore ASCII scenes. | `PRODUCT-OWNER-AMENDMENT.md:12-39`; `M2-CONTRACTS.md:314-318`. |
| Viewer public layer union | `AnatomyLayer = 'skeleton' | 'muscular' | 'both'`; default `'skeleton'`. | `M2-CONTRACTS.md:244-254`. |
| Viewer public props | Additive `layer?`, `onLayerChange?`, `muscleOpacity?` 0–1 default `1`, `showTendonAccents?`. Preserve all Codex props/exports unchanged. | `M2-CONTRACTS.md:247-254`; `CODEX\src\components\Viewport.tsx:10-57,409-426,534-543`. |
| Viewer DOM contract | Preserve Codex attributes and add `data-layer`, `data-muscular-ready`, `data-muscular-visible-count`, `data-muscular-selected-id`. | `M2-CONTRACTS.md:257-261`; `CODEX\src\components\Viewport.tsx:617-627`. |
| Anatomy scope | Exactly 13 verified muscles, all bilateral → 26 selectable parent structures. Rotator cuff limited to supraspinatus, infraspinatus, teres minor, subscapularis. | `M2-ANATOMY-VERIFICATION.md:13-16,22-59`. |
| Anatomy policy | Additive extension only; skeleton catalog stays 242 structures and byte-stable. No invented aliases/grouping IDs; subdivisions selectable only with independent meshes. | `M2-CONTRACTS.md:18-33,46-99`; `PHASE2-OWNERSHIP-AND-CONTRACTS.md:54-62`. |
| Muscular manifest | Runtime `public/assets/anatomy/muscular/manifest.json` with `dataset/version/retrieved/license/licenseUrl/credit/runtime.bytes/runtime.sha256` and per-mesh `assetId/structureId/sourceMeshId/nodePath?/format/url/laterality/subdivisionOf?/triangles?/sha256/licenseId`. | `M2-CONTRACTS.md:142-171`. |
| Manifest discovery | Loader uses `anatomyCatalog.meshAssociationsById`; no `assetsById` dependency unless formally amended. | `M2-CONTRACTS.md:183-191`; `CODEX\src\data\anatomy.ts:81-84,401-404`. |
| Curriculum | `MuscularConceptSection` / `MuscularLessonContent` keyed by `lessonId`, `chapterId: 2`; no hardcoded anatomy text in `App.tsx`, `LessonView.tsx`, or CSS. | `M2-CONTRACTS.md:193-238`. |
| Effects | Bot8 exports factories only; Bot4 decides mounting; one `EffectClock` via viewer `useFrame`; reduced-motion gating; no shared-resource double disposal. | `M2-CONTRACTS.md:270-280`; `B8\src\effects\index.ts:1-42`. |
| Performance | Same measured harness for baseline/final, `data-muscular-ready=true`, zero duplicate warm muscular requests, no estimated numbers. | `M2-CONTRACTS.md:282-303`; `B9\M2-PERFORMANCE-BASELINE.md:3-13`. |
| Ownership | Bot1 IDs/catalog; Bot2 meshes/manifest; Bot3 curriculum; Bot4 viewer/mounting; Bot8 API only; Bot9 measurement; Kilo consumer patch; Bot10 integrates reviewed patches only. | `PHASE2-OWNERSHIP-AND-CONTRACTS.md:38-62,119-139`. |

## 2. Viewer interface conflict matrix

| # | Conflict | Current evidence | Canonical resolution | Owner | Acceptance criteria | Status |
|---:|---|---|---|---|---|---|
| 1 | Layer union mismatch | Bot4 `AnatomyLayerMode = 'skeleton-only'|'muscular-only'|'combined'` at `B4\src\components\Viewport.tsx:12`; canonical `'skeleton'|'muscular'|'both'` at `M2-CONTRACTS.md:247`. | Reauthor Bot4 patch. Keep Codex public surface; add canonical union internally only if translated at the boundary. | Bot4 | Public export `AnatomyLayer`; default `'skeleton'`; no Bot4 union in the public API. | Blocked patch. |
| 2 | Prop names mismatch | Bot4 `layerMode`, `onLayerModeChange`, `layerOpacity`, `onLayerOpacityChange` at `B4\src\components\Viewport.tsx:23-26`; canonical `layer`, `onLayerChange`, `muscleOpacity`, `showTendonAccents`. | Add canonical props; do not remove Codex props. | Bot4 | `Viewport` accepts both old Codex consumers and new contract consumers without breaking `SkullChallenge`. | Blocked patch. |
| 3 | Opacity scale/default | Bot4 uses 0–100 and default `100` (`B4\src\components\Viewport.tsx:491,609,887-892`); canonical public `muscleOpacity` 0–1 default `1` (`M2-CONTRACTS.md:252`); Codex shader uses `opacity/100` at `CODEX\src\components\Viewport.tsx:365`. | Convert internally. Legacy skeleton `opacityById` stays 0–100. | Bot4 | Public value 0–1; no double-scaling; existing Codex skeleton visuals unchanged. | Blocked patch. |
| 4 | DOM attributes | Bot4 emits `data-layer-mode`, `data-skeleton-visible`, `data-muscular-visible`, `data-skeleton-opacity`, `data-muscular-opacity`, `data-muscular-ready-count` at `B4\src\components\Viewport.tsx:801-817`; required attrs are four canonical names. Bot4 test locks its names at `B4\tests\viewport-m2-foundation.spec.ts:15-19,25-51`. | Preserve Codex attrs and add required attrs; Bot4 extras may remain internal/deprecated but are not the contract. | Bot4 + Bot6 | Required attrs reflect real state; `data-muscular-ready="true"` only when all visible selectable muscle meshes load. | Blocked patch. |
| 5 | `SkeletonModelProps` compatibility | Codex includes `viewportInsetBottom?` at `CODEX\src\components\Viewport.tsx:409-426`, consumed by `SkullChallenge.tsx:333-347`; Bot4 drops it and hardcodes `bottomInset = 56` at `B4\src\components\Viewport.tsx:456-473,504`. | Bot4 must restore/preserve Codex field and semantics. | Bot4 | `SkullChallenge` compiles unchanged; all Codex named exports remain. | Blocked patch. |
| 6 | Asset discovery | Bot4 casts to nonexistent `anatomyCatalog.assetsById` at `B4\src\components\Viewport.tsx:647-671`; Codex exposes only `structuresById`/`meshAssociationsById`. | Use canonical `meshAssociationsById`; Bot2 manifest supplies data. | Bot2 + Bot4 | Every loaded `structureId` is registered/selectable; no `assetsById` dependency. | Blocked runtime assets. |

## 3. Anatomy catalog conflict matrix

| # | Conflict | Evidence | Canonical resolution | Owner | Acceptance criteria | Status |
|---:|---|---|---|---|---|---|
| 1 | Wrong muscle count/laterality | Bot1 expects 22 left/right + 3 midline = 25 (`B1\tests\muscular-identity.spec.ts:24-42,51,123-128`); rectus abdominis is unpaired at `B1\src\data\anatomy.ts:984-990`. Verification requires all paired. | Rewrite to 13 × 2 = 26. | Bot1 | 26 paired parent IDs; no midline muscle entries. | Reject as-is. |
| 2 | Invalid syntax/import-time failure | `constteresMinorLeft/Right` at `B1\src\data\anatomy.ts:728,753`; unescaped quotes at `:993`; duplicate FMA at `:429/455` etc.; duplicate `openstax-ch7` at `:436,462,...`; validator at `:312-323,353-362,374-388`. | Fix syntax, IDs, references, and provenance extension. | Bot1 | Typecheck passes; importing catalog does not throw. | Reject as-is. |
| 3 | Wrong muscle set | `B1\src\visual-profiles.ts:439-674` includes brachialis, internal oblique, transversus abdominis, gluteus maximus/medius, gastrocnemius, soleus and omits six verified muscles. | Replace with verified 13. | Bot1 | No extra muscles; all verified groups present. | Reject as-is. |
| 4 | Invalid subdivisions | Deltoid `lateral`, trapezius `superior/middle/inferior`, rectus/external oblique heads at `B1\src\visual-profiles.ts:400-674`. | Keep only legitimate selectable subdivisions with independent meshes; others descriptive. | Bot1 + Bot2 | No selectable unmeshed subdivision. | Reject as-is. |
| 5 | Name-based lookup and import errors | `B1\src\visual-profiles.ts:1` imports `../data/anatomy`; `:748` self-reference; `:680-690` lowercases display name against camelCase keys; `getMuscleGroup` at `B1\src\data\anatomy.ts:1104-1110` ignores laterality. | Key by explicit `visualProfileId` and exact ID. | Bot1 | Profile lookup deterministic for every paired ID; no `THREE.Side` leak into data layer. | Reject as-is. |
| 6 | ID grammar ambiguity | `M2-CONTRACTS.md:21` says `group[:side][:subdivision]` but examples at `:38-41` use `deltoid:anterior:left`; Bot2 helper appends side last at `B2\src\data\muscular\m2MuscleRegistry.ts:233-240`; Bot6 scaffold expects group:left/right at `QA\tests\m2-muscular-system.spec.ts:10-35`. | Working canonical shape: `anatomy:muscle:<group>[:<subdivision>]:<side>`. Bot1 must publish registry; Bot10 will amend grammar wording if needed. | Bot1 + Bot10 + Bot6 | One grammar; registry, validator, curriculum, tests agree. | Blocked decision. |
| 7 | Provenance contract | Codex `AnatomyReference.supports` permits only `location|function` (`CODEX\src\data\anatomy.ts:42-49,292,374-388`); canonical extension adds origin/insertion/action/innervation/subdivision/relationship fields (`M2-CONTRACTS.md:76-91`). | Extend validator additively; do not weaken existing checks. | Bot1 | Reviewed claims accepted without disabling skeleton validation. | Blocked patch. |

## 4. Muscular asset manifest conflict matrix

| # | Conflict | Evidence | Canonical resolution | Owner | Acceptance criteria | Status |
|---:|---|---|---|---|---|---|
| 1 | No runtime manifest/meshes | `B2\public\assets\anatomy\muscular\manifest.planned.json:1-17` has `status:"planned"`, `runtime:null`, empty `meshes`; `B2\docs\assets\MUSCULAR-ASSET-MANIFEST.md:3-10` says no production GLB. | Publish real runtime manifest and licensed assets. | Bot2 | Canonical schema validates; checksums/bytes/licenses/attribution complete. | Blocked. |
| 2 | Bot4 manifest shape mismatch | `B4\src\viewer\assetContract.ts:3` permits only `glb|gltf`; `:11-23` uses `runtime.file` and `structures[]`; canonical requires `runtime.bytes/sha256`, `meshes[]`, and `glb|gltf|obj`. | Rewrite Bot4 contract to canonical fields. | Bot4 + Bot2 | Failed loads not cached; resources disposed exactly once; no proprietary ASTRAL CHAIN assets. | Blocked. |
| 3 | Dirty skeleton registry conflicts | `B2-CAT\src\data\anatomyAssets.ts:38-43,134-146` exposes skeleton-only `assetsById`; classified `needs-rewrite` at `PHASE2-OWNERSHIP-AND-CONTRACTS.md:70`. | Do not merge into Codex catalog before reconciliation. | Bot2 | Asset registry additive or adapted to `meshAssociationsById`. | Blocked. |

## 5. Curriculum and Kilo consumer conflicts

| # | Conflict | Evidence | Canonical resolution | Owner | Acceptance criteria | Status |
|---:|---|---|---|---|---|---|
| 1 | Bot3 WIP out of scope | `B3\src\data\muscularCurriculum.ts:292-293,320-322,348-350,376-378` includes masseter/temporalis/pterygoids; `:405,433,461,489` snake_case IDs; `:516-604` `PROVISIONAL_09..13`. | Rewrite to verified 13 and canonical types. | Bot3 | No provisional/mastication content; seven required intro concepts; all diagram refs resolve. | Reject WIP. |
| 2 | Kilo wrong base | `git merge-base 0b8dd33 262c21a = 3bf452c`; diff vs Codex is 2422 insertions/608 deletions in key files. | Port conceptual lesson grouping only; do not merge Kilo tree. | Kilo + Bot10 | Codex title/shell/tests preserved. | Reject wholesale. |
| 3 | Kilo title conflict | `KILO\src\App.tsx:269-295` uses `AsciiScene`; Codex uses static specimen/telemetry. | Restore Codex title identity. | Kilo | No `AsciiScene` in accepted foundation. | Reject as-is. |
| 4 | Chapter 2 unreachable/empty targets | `KILO\src\App.tsx:105-124` has `structureIds: []`; `LessonView.tsx:65-70` falls back to 22 skull structures; `App.handleChapterSelect` accepts only `id === 1` at `:256-261`; chapter enabled at `ChapterGrid.tsx:38`. | Keep locked until real dependencies exist, or wire only verified IDs and curriculum. | Kilo | No skull fallback for muscle lessons; no enabled-but-unreachable chapter. | Reject as-is. |
| 5 | Deleted Codex skeletal tests/source | Kilo deletes `tests/skeletal-regions.spec.ts` and Codex `skeletalLessons.ts`; modifies skull challenge assertions. | Restore Codex source/tests; add muscle tests separately. | Kilo | No skeletal regression; deletions require explicit amendment. | Reject as-is. |
| 6 | Dashboard redesign conflict | Kilo adds atlas/progress views, sidebar, help dialog; CSS diff 2178 lines. | Rebuild on Codex four-view shell. | Kilo | Views are `title`, `chapter-grid`, `chapter-lessons`, `lesson`; one primary Start. | Reject as-is. |
| 7 | Bot7 asset path wiring | Bot7 assets exist at `B7\public\assets\curriculum\...`; Codex lacks muscular subtree; Bot3 WIP has matching diagramRefs but out-of-scope content. | Add Bot7 assets; rewrite Bot3 to reference them. | Bot3 + Bot7 | Every diagramRef resolves. | Additive asset patch only. |

## 6. Effects and performance conflicts

- Bot8 API is compatible as an API-only contribution. No current Codex or Bot4 viewer imports it (`B8\src\effects\index.ts:1-42`;
  `B4\src\components\Viewport.tsx:1-10`; `CODEX\src\components\Viewport.tsx:1-8`). Mounting is Bot4's unresolved decision.
- Bot9 baseline directly parents Codex `0b8dd33` and is valid measurement evidence only. Its cache is single-asset
  (`B9-PERF\src\utils\skeletonAssetCache.ts:7-55`) and must be generalized to asset ID + manifest SHA with explicit
  disposal ownership (`B9-PERF\BOT9-HANDOFF.md:286,334-335`). No muscular timing can be reported until
  `data-muscular-ready=true` exists.

## 7. Final pre-integration status

Frozen as reference: Codex compatibility surface, verified 13-muscle scope, canonical field names, frozen ownership,
title-waiver scope, and rejected contribution classifications.

Blocked until explicit patch/owner work and Bot6 verdict: final contract acknowledgement, Bot6 clean-baseline QA after
`e03d321`, Bot1 registry/catalog, Bot2 runtime manifest/assets, Bot4 viewer patch, Bot3 curriculum rewrite, Bot7 path
wiring, Kilo consumer patch, Bot8 mounting decision, Bot9 generalized cache/comparison.

No integration or merge is authorized by this reconciliation document.
