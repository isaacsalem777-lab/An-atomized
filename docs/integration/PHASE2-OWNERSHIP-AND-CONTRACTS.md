# Phase 2 — ownership reconciliation and contract freeze checklist

Prepared: 2026-11-24  
Role: Bot10, Chief Integration Architect  
Input: read-only Bot5 coordination report for the Codex candidate, plus repository/source evidence.  
Status: **proposed, not authorized**. No role worktree has been created; no contract is considered acknowledged until the
baseline gate and product decision are resolved.

This document is the current Phase 2 authority for role boundaries. It supersedes the pre-Codex ownership assumptions in
`OWNERSHIP.md`, `CONFLICT-MAP.md`, and the earlier sections of `M2-OWNERSHIP.md` where they conflict. It does **not**
approve a baseline; Bot6 owns that gate.

> **2026-11-25 checkpoint addendum:** The candidate dirty delta was checkpointed as clean commit
> `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` by the delegated Codex owner. References below to the 9 uncommitted entries
> are historical; the exact committed paths and hashes are in `CHECKPOINT-PROPOSAL.md`. `STABILIZATION-PLAN.md` is now
> the single ordered remediation/integration plan; `INTERFACE-RECONCILIATION.md` records the pre-integration conflict
> decisions. Bot6 still owns the fresh `APPROVE`/`REJECT` gate.
>
> **Mandatory foundation directive (2026-11-25):** Codex `e03d321` is the sole authoritative development foundation.
> Previous agent branches are historical contribution repositories only; no complete tree may overwrite Codex
> architecture. Isolated role worktrees must derive from `e03d321` or a later explicitly approved integration commit.
> See `FOUNDATION-DESIGNATION.md` and `STABILIZATION-PLAN.md`.

## 1. Candidate foundation

```text
Worktree: research-inputs/worktrees/an-atomized-p0\An-Atomized
Branch:   codex/an-atomized-p0
HEAD:     0b8dd332698f3e6928eadbaf35ab65c2f9484221
Parent:   936fd4dc82efabc973f758d7a54140ad35b37769
Base:     3bf452c047c693cdff32474c97a4e0e9e70b7ba1
```

Codex is the foundation, not a twelfth role. Codex-authored UI/challenge files are assigned to Kilo as the M2 UI owner
from this foundation forward. Do not import Kilo `262c21a` trees wholesale.

The 9 uncommitted entries in the candidate worktree remain untouched:

- `public/assets/visual/ASSET_MANIFEST.md`
- `src/App.tsx`
- `src/components/ChapterGrid.tsx`
- `src/components/SkullChallenge.tsx`
- `src/data/skeletalLessons.ts`
- `src/styles.css`
- `tests/skeletal-regions.spec.ts`
- `tests/ui-audit.spec.ts`
- `public/assets/visual/title-skull.webp` (SHA-256 `7a05ab4815cf3fb82e14e277ee96b05b90b23c7d5ea0263ce1e94ce76660aa46`)

## 2. Eleven-role ownership map

| Role | Owns / authors | API or patch only | Must not edit |
|---|---|---|---|
| **Bot1** | `src/data/muscleAnatomy.ts` (new); additive muscle merge and reference-claim extension in `src/data/anatomy.ts`; `docs/anatomy/MUSCLE-ID-REGISTRY.md`; `visualProfileId` keys; `tests/m2-muscle-catalog.spec.ts`. | Palette/material intent to Bot4; profile metadata to Bot8. | Skeleton IDs, 242 bone records, legacy FMA mappings, `skeletalLessons.ts`, `skullChallenge.ts`, `Viewport.tsx`. |
| **Bot2** | `public/assets/anatomy/muscular/**`, `docs/assets/MUSCULAR-ASSET-MANIFEST.md`, `public/assets/visual/**` including `title-skull.webp` and `ASSET_MANIFEST.md`, `tests/m2-muscular-assets.spec.ts`. | Mesh associations to Bot1; URLs/formats/node paths to Bot4. | `src/data/anatomy.ts`, `Viewport.tsx`, `App.tsx`. Preserve/document the uncommitted title asset. |
| **Bot3** | `src/data/muscularCurriculum.ts`, additive `src/data/learningContent.ts`, `src/data/muscularLearningContent.ts` adapter, `tests/m2-muscular-learning-content.spec.ts`. | Curriculum by `lessonId` to Kilo; concept sections/source IDs to `getStructureLearningContent`; diagramRefs to Bot7. | `App.tsx`, `LessonView.tsx`, `SkullChallenge.tsx`, `skeletalLessons.ts`, `styles.css`. Rewrite WIP before integration. |
| **Bot4** | `src/components/Viewport.tsx` and its current exports; new `Viewer*.tsx`; marked viewer CSS blocks; `tests/m2-viewer-layers.spec.ts`. | Accept Bot8 effect factories and Bot9 cache primitives; provide props/patch to Kilo. | `SkullChallenge.tsx` composition belongs to Kilo; Bot8/Bot9 never edit the viewer file. Preserve existing `data-*` attributes. |
| **Bot5** | Advisory conflict/ownership map only; stale `OWNERSHIP.md`/`CONFLICT-MAP.md` amendments to Bot10. | Updated conflict-map patch to Bot10. | No source/test edits; no baseline decision. |
| **Bot6** | `M2-BASELINE-VERDICT.md`, `M2-FINAL-QA.md`, QA evidence/screenshots. Independent read-only final gate. | Require fixes/evidence from owners. | No implementation edits; no unilateral product waiver. |
| **Bot7** | `public/assets/curriculum/**` including `public/assets/curriculum/muscular/**`; curriculum handoff docs. | DiagramRefs/path map to Bot3 and Kilo. | Source, tests, routing, runtime CSS. Candidate lacks the muscular subtree. |
| **Bot8** | `src/effects/**`, preview HTML/configs, effects docs/tests. | Exported factories + resource/disposal contract to Bot4. | `Viewport.tsx`, `SkullChallenge.tsx`, `App.tsx`, `styles.css`. |
| **Bot9** | `scripts/measure-performance.mjs`, `measurements/**`, performance docs, `tests/*cache*.spec.ts`. | `src/utils/*AssetCache.ts` primitives to Bot4/Kilo. | Runtime plumbing in viewer/challenge/app; no estimated metrics. |
| **Kilo** | From Codex foundation: `App.tsx`, `ChapterGrid.tsx`, `LessonView.tsx` if retained, `SkullChallenge.tsx`, `skeletalLessons.ts`, `skullChallenge.ts`, title/chapter/lesson/challenge CSS blocks, `tests/m2-lesson-flow.spec.ts`. | Consumes Bot1 IDs, Bot3 curriculum, Bot4 props; requests Bot4/Bot9 patches. | Viewer CSS blocks; baseline tests; wholesale import from Kilo `262c21a`; unilateral ASCII waiver. |
| **Bot10** | `docs/integration/**`; isolated integration worktree/candidate commits; Bot10 capture scripts; authoritative baseline tests including `ui-audit.spec.ts`, `milestone-1.spec.ts`, `progress-*`, `challenge-engine.spec.ts`; destructiveness report. | Applies accepted reviewed role patches into integration only. | Role worktrees/branches/uncommitted files; primary-branch merge/push; baseline approval. |

### Highest-contention files

1. `src/styles.css` — Kilo title/chapter/challenge blocks vs Bot4 viewer blocks vs Bot10 baseline selectors. No whole-file side selection.
2. `src/App.tsx` — Kilo owns from Codex foundation; Bot3/Bot4 supply data/props only; Bot10+Bot6 own test amendments.
3. `src/components/SkullChallenge.tsx` — Kilo owns challenge flow; Bot4 owns imported viewer internals; Bot9 plumbing is patch-only.
4. `src/components/Viewport.tsx` — Bot4 owns; Bot8/Bot9 API-only; Kilo composes from it.
5. `src/data/anatomy.ts` — Bot1 additive muscle merge only; skeleton identity frozen.
6. `public/assets/visual/ASSET_MANIFEST.md` and `public/assets/visual/title-skull.webp` — Bot2 content ownership; Bot10 integration; currently uncommitted.
7. `src/progress.ts` and `src/challengeEngine.ts` — frozen; contract amendment + Bot6 review required.

## 3. Previous-contribution reconciliation

| Contribution | Classification | Action |
|---|---|---|
| Bot1 `src/visual-profiles.ts` in MAIN | Needs rewrite / API-only | Candidate has no file or consumer. Reuse palette intent only; rebuild as Bot1-owned `visualProfileId` registry under the frozen ID grammar. |
| Bot2 visual pack `3f88282` / integrated `82a4c9f` | Reuse-valid | Ancestor of Codex HEAD; preserve `public/assets/visual/**`. |
| Bot2 catalog registry dirty at `a4672fb` | Needs rewrite | Skeleton asset registry, not M2 muscular manifest. Reuse validation ideas only. |
| Codex/Bot2 uncommitted `title-skull.webp` + manifest note | Reuse-valid but uncommitted | Must be checkpointed or explicitly preserved before baseline verdict. |
| Bot3 Learn intro `a085075` | Content-equivalent-only | Present in candidate `LessonView.tsx`, but Codex `App.tsx` no longer routes to it. Preserve, do not treat as active M2 flow. |
| Bot3 muscular curriculum WIP | Needs rewrite — do not integrate as-is | Current WIP uses masseter/temporalis/pterygoids plus `PROVISIONAL_09..13` and snake_case IDs, contradicting the verified 13-muscle scope and ID grammar. |
| Bot4 scan viewport `51337e1` | Reuse-valid | Ancestor-integrated; Codex `Viewport.tsx` retains scan/HUD surface. |
| Bot4 muscular foundation `e3c1b48` | Needs rewrite / API-only | Reauthor against Codex `SkeletonModelProps`/`AssetLoader`; do not apply whole-branch diff. |
| Bot5 stale `OWNERSHIP.md`/`CONFLICT-MAP.md` | Needs rewrite | Supersede with this Phase 2 map. |
| Bot6 prior baseline verdict | Reuse-valid process evidence; needs new verdict | It covers Kilo SHAs only. Bot6 must issue a fresh SHA-specific verdict for Codex. |
| Bot7 base curriculum pack `1637e5c`/`115986f` via `8b1bb6f`/`427fc63` | Reuse-valid | Present in candidate `public/assets/curriculum/**`. |
| Bot7 muscular graphics `d049809`, branch later `93fca2c` | Reuse-valid additive assets | Candidate lacks `public/assets/curriculum/muscular/**`; rebase as Bot7 patch. Freeze diagramRefs first. |
| Bot8 effects `df7912b`/`6cb3fa8` | Reuse-valid API/patch only | Bot8 hands off factories; Bot4 decides mounting. |
| Bot9 cache/perf `2a61181`/`167c575` | Reuse-valid API/measurement only | Re-run against new exact baseline; runtime plumbing needs Bot4/Kilo acceptance. |
| Kilo `262c21a` | Reject as duplicate/superseded for M2 routing | Do not import its App/SkullChallenge/LessonView/partial chapter tree. |
| Bot10 `3bf452c` and equivalents | Reuse-valid foundation; docs need amendment | Codex descends from it; do not automatically revert. |

## 4. Contracts to freeze

These are the contract fields that role worktrees must consume. They are **pending acknowledgement** and cannot be
frozen until Bot6 approves the baseline and the product owner resolves the ASCII decision.

### 4.1 Anatomy IDs — Bot1

- Grammar: `anatomy:muscle:<group-slug>[:<side>][:<selectable-subdivision-slug>]`.
- Profile grammar: `muscle-profile:<group-slug>[:<side>][:<subdivision-slug>]`.
- All 13 verified paired muscles from `M2-ANATOMY-VERIFICATION.md`; left/right distinct.
- Subdivisions selectable only with an independent mesh/node and Bot1 registration.
- Rotator cuff limited to supraspinatus, infraspinatus, teres minor, subscapularis.
- Never selectable: rectus tendinous intersections, serratus digitations, latissimus fiber regions, aponeuroses,
  ligaments, tendinous structures, aliases, lesson groupings.
- Skeleton records and legacy FMA mappings frozen at 242 structures.
- Bot1 publishes `docs/anatomy/MUSCLE-ID-REGISTRY.md` and a `visualProfileId` map.

### 4.2 Asset manifest — Bot2

Fields: `dataset`, `version`, `retrieved`, `license`, `licenseUrl`, `credit`, `runtime.bytes/sha256`; per mesh
`assetId`, `structureId`, `sourceMeshId`, `nodePath?`, `format`, `url`, `laterality`, `subdivisionOf?`, `triangles?`,
`sha256`, `licenseId`. One selectable structure per mesh/node; no collision with BodyParts3D `sourceMeshId`s; no
proprietary ASTRAL CHAIN assets. Preserve the `title-skull.webp` CC BY-SA 2.1 JP attribution and hash.

### 4.3 Curriculum interfaces — Bot3

- `MuscularConceptSection` and `MuscularLessonContent` shapes from `M2-CONTRACTS.md §3.1`.
- Seven required intro concepts; source IDs on every fact.
- Content for all 13 verified muscles and every selectable subdivision.
- No fabricated fallback facts; textbook facts separated from app interaction guidance.
- `getStructureLearningContent` additive only.
- Reject the current Bot3 masseter/pterygoid/provisional WIP before freeze.
- Bot3 publishes diagramRefs matching Bot7 paths.

### 4.4 Viewer props — Bot4

`AnatomyLayer = 'skeleton' | 'muscular' | 'both'`; additive props `layer?` default `'skeleton'`, `onLayerChange?`,
`muscleOpacity?` 0–1 default 1, `showTendonAccents?`. DOM attributes `data-layer`, `data-muscular-ready`,
`data-muscular-visible-count`, `data-muscular-selected-id`. Must coexist with Codex exports/props
(`AssetLoaderProps`, `SkeletonModelProps`, `SkeletonAssetState`, `SkeletonMesh`, `data-model-ready`,
`data-visible-count`, `data-selected-id`). Layer independence, restore-visibility semantics, and reduced motion are
required. Bot8/Bot9 are patch-only.

### 4.5 Effects API — Bot8

Factories only; one `EffectClock` driven by viewer `useFrame`; no per-effect RAF loops; effects own only materials and
geometries they create; shared source geometry may be referenced but not disposed; base anatomy materials are never
mutated; opt-in and reduced-motion aware. Bot8 does not import or edit viewer/app/CSS.

### 4.6 Kilo UI/gameplay boundaries

From the Codex foundation: one primary title `Start` action; title/chapter/lesson/challenge styles only; chapter 1
enabled and chapters 2–10 locked; 8 skeletal lessons with direct identification; lazy
`SkeletalChallenge({ lessonId, onReturn })`; no standalone `skull-challenge` view from old Kilo; no anatomy facts
hardcoded in UI/CSS; preserve tested selectors and aria labels. Resolve the ASCII title decision before freeze.

### 4.7 Progress contracts — frozen

Storage key `an-atomized-progress`; accuracy `0–1`; `durationMs` total elapsed session time; average displayed in
seconds; migration only with legacy markers or corroborating counts. `src/progress.ts` and `src/challengeEngine.ts`
are frozen absent explicit amendment and Bot6 review. Codex `recordAttempt(1, lessonId, …)` needs an explicit
muscular-chapter ID decision. Baseline progress/atlas tests must be amended openly, never deleted.

### 4.8 Visual identity — product decision recorded

ASTRAL CHAIN-inspired atmosphere/HUD/framing, not a generic dashboard. The current Codex title specimen, telemetry,
atom treatment, and dark challenge HUD are the candidate identity, now product-owner-approved for the exact Codex
foundation in `PRODUCT-OWNER-AMENDMENT.md`. Muscle rendering must be anatomically distinct from bone. No broad
milestone CSS selector removal. Required screenshot set remains in `M2-ACCEPTANCE.md`.

## 5. ASCII Magic title conflict — resolved by product-owner waiver

Standing requirement: all 22 ASCII Magic animations were frozen in `M2-CONTRACTS.md`, `M2-ACCEPTANCE.md` A1/G1/I6,
`M2-PLAN.md` guardrail 3, and prior Bot6 verification.

Current candidate: `936fd4d` added `AsciiScene.tsx`, `ascii-art.d.ts`, and `<AsciiScene />`; `0b8dd33` deleted both
files and replaced the title with `.title-specimen` using `title-skull.webp` plus 12 telemetry spans. Dirty
`tests/ui-audit.spec.ts` now asserts the specimen and telemetry; dirty `tests/skeletal-regions.spec.ts:18` asserts
`ascii-art` count 0.

**Product-owner decision (2026-11-24): `Authorize static-title waiver` for `codex/an-atomized-p0 @ 0b8dd33` only.**
Recorded in `PRODUCT-OWNER-AMENDMENT.md`. Bot10 amended `M2-CONTRACTS.md`, `M2-ACCEPTANCE.md` A1/G1/I6, and
`M2-PLAN.md` guardrail 3/Gate 0. The removal is destructive but now authorized; it is recorded, not hidden.

Evidence now required from Bot6:

- exact baseline identity: new clean commit SHA from the Codex owner, or named patch baseline with the hashes in
  `PATCH-BASELINE-IDENTITY.md`;
- static title evidence: specimen image loads, telemetry animation is present, atom is centered, one `Start`/`Initialize`
  action, CC BY-SA 2.1 JP attribution, no generic dashboard;
- one Start action, direct skeletal identification, black technical-grid HUD, upper/lower layout, white key
  highlighting, progress/challenge contracts, and no skeletal regression;
- typecheck/build/test results;
- stale-test reconciliation for `tests/ui-audit.spec.ts:75,90,100,158,185` and
  `tests/milestone-1.spec.ts:32,61`;
- explicit `APPROVE`/`REJECT`.

The waiver does not approve a baseline by itself. Until Bot6 issues a fresh exact-SHA or named-patch-baseline verdict,
the candidate is not approvable.

## 6. Coordination handshakes

1. Product owner → Bot10, Bot6, Kilo: **done** — static-title waiver issued for exact Codex foundation; see `PRODUCT-OWNER-AMENDMENT.md`.
2. Bot10/Codex → Bot6: capture the 9 product uncommitted entries as one exact commit/SHA, or record a named patch baseline with per-file hashes from `PATCH-BASELINE-IDENTITY.md`. Explicitly include or exclude the tenth untracked QA config. Bot6 cannot approve a dirty tree as a clean SHA.
3. Bot10 → all: **done** — ownership/contracts/acceptance/plan amended for the waiver; collect owner acknowledgements.
4. Bot6 → all: issue a fresh exact-SHA or named-patch-baseline verdict with static-title evidence, one Start action, stale-test reconciliation, typecheck/build result, and explicit `APPROVE`/`REJECT`.
5. Bot10 → all: publish amended ownership/contracts/dependencies/acceptance docs and collect owner acknowledgements.
6. Bot1 → Bot2/Bot3/Bot4/Kilo: publish the muscle ID registry and explicitly reject the Bot3 provisional set.
7. Bot2 → Bot1/Bot4/Bot10: publish the muscular asset manifest; preserve `title-skull.webp` attribution/hash.
8. Bot3 → Kilo/Bot7: publish rewritten curriculum matching the frozen 13-muscle scope and diagramRefs.
9. Bot4 → Kilo/Bot8: publish the viewer prop/data-attribute patch against Codex `Viewport.tsx`.
10. Bot9 → Bot10/Bot6: publish `measurements/m2-baseline.json` from the new exact baseline with the same harness.
11. Bot10 → Bot6: after additive commit-by-commit integration, deliver candidate SHA, destructiveness report, full test logs, screenshot set, Bot9 comparison, and request final QA.

## 7. Gate statement

Bot5 does not approve a baseline. Bot10 does not approve a baseline. No role worktree should be created until Bot6 issues
a new exact-SHA verdict and the frozen contracts are acknowledged. Do not revert to `3bf452c` by default; continue only
on the authorized Codex foundation.
