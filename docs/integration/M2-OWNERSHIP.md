# Milestone 2 file ownership matrix

Status: **superseded for the Codex foundation — proposed contract, pending owner acknowledgement**.

> Phase 2 update: the product director authorized continued work on `codex/an-atomized-p0 @ 0b8dd33`. Bot5's current
> 11-role ownership map and reconciliation are in `PHASE2-OWNERSHIP-AND-CONTRACTS.md`. Use that document where it
> conflicts with the pre-Codex table below. No M2 baseline is approved yet.

Scope: muscular-system vertical slice built from the Bot6-approved M2 baseline. This matrix is about M2 edits only.
It does not reassign historical ownership or authorize changes to unrelated Milestone 1 modules.

## Legend

- **Owner** — the only role allowed to author edits in that path for M2.
- **Consumer** — may read the path and request changes; must not edit it directly.
- **Integration** — coordinator may apply an accepted, reviewed patch into the integration worktree only.
- **Read-only** — no M2 edits.

## Ownership table

| Path / area | M2 owner | Other roles | Edit rule |
|---|---|---|---|
| `src/data/muscleAnatomy.ts` (new) | Bot1 | Bot2, Bot3, Bot4, Kilo consume | Bot1 defines stable muscle IDs, metadata, references, subdivisions, and visual-profile keys. |
| `src/data/anatomy.ts` | Bot1 (additive muscle merge only) | all consume; no other role edits | Bot1 may import/merge muscle records and extend reference claim types. Skeleton records and `anatomyIds` for bones remain unchanged. |
| `src/data/learningContent.ts` | Bot3 | Bot1 consumes IDs; Kilo consumes content | Bot3 may add curated muscle entries and extend the content type. No fallback that invents muscle facts. |
| `src/data/muscularCurriculum.ts` (new) | Bot3 | Kilo consumes | Bot3 owns intro hierarchy, concept sequencing, objectives, and per-structure prompts. |
| `public/assets/anatomy/muscular/**` (new) | Bot2 | Bot4 consumes | Bot2 owns all muscle meshes, manifests, licenses, attribution, hashes, and README. |
| `public/assets/visual/muscular/**` (new, optional) | Bot2 | Kilo, Bot4 consume | Additive visual accents only; must be documented in the asset manifest. |
| `src/components/Viewport.tsx` | Bot4 | all consume; Bot8/Bot9 may propose patches | Bot4 owns layer switching, muscle rendering, selection/isolate/search integration, camera/zoom behavior, and data attributes. |
| `src/components/Viewer*.tsx` (new viewer helpers) | Bot4 | Bot8 consumes via props/APIs | Bot4 decides scene composition and mounting. |
| Bot4-owned viewer CSS blocks in `src/styles.css` | Bot4 | Kilo owns non-viewer blocks | Edit only inside explicitly marked viewer blocks. No whole-file rewrite, no deletion of milestone CSS. |
| `src/effects/**` (new) | Bot8 | Bot4 consumes | Bot8 owns pure effect factories, clocks, resource trackers, tests, preview. Bot8 does not edit `Viewport.tsx`, `App.tsx`, or `styles.css`. |
| `tests/effects-lifecycle.spec.ts`, `tests/effects-ownership.spec.ts`, `playwright.effects.config.ts`, `vite.effects.config.ts` | Bot8 | integration consumes | Bot8 effect tests stay isolated from the app suite unless explicitly enabled by integration. |
| `src/utils/*AssetCache.ts` (new generic cache modules) | Bot9 | Bot4/Kilo decide integration | Bot9 may provide cache primitives; runtime plumbing edits must be authored by the file owner. |
| `scripts/measure-performance.mjs`, `measurements/**`, performance docs | Bot9 | all consume | Bot9 owns the only authoritative M2 benchmark harness and measured JSON. No estimated metrics in reports. |
| `tests/*cache*.spec.ts` | Bot9 | integration consumes | Cache tests authored by Bot9; integration must not weaken them. |
| `src/App.tsx` | Kilo | Bot4/Bot9 may propose patches | Kilo owns chapter/lesson routing, title/chapter wiring, muscular chapter entry, and layer prop wiring. Preserve single primary title action and skeletal direct challenge. |
| `src/components/StartScreen.tsx`, `src/components/AsciiScene.tsx`, ASCII assets | Kilo | Bot6 verifies read-only | Frozen except for Bot6-approved fixes required by M2; all 22 animations must remain wired. |
| `src/components/ChapterGrid.tsx` | Kilo | all consume | Kilo owns muscular chapter unlock/presentation. Preserve skeleton entry and accessibility labels used by tests. |
| `src/components/LessonView.tsx` | Kilo | Bot3 supplies curriculum data | Kilo owns phase flow wiring and content rendering. Bot3 does not edit this file directly. |
| Kilo-owned UI/CSS blocks in `src/styles.css` | Kilo | all consume | Kilo owns title/chapter/lesson/progress visual blocks. Must not delete or bulk-rewrite viewer or milestone blocks. |
| `src/progress.ts`, `src/challengeEngine.ts` | integration only if contract-compatible | all consume | No M2 owner may alter storage semantics. Any change requires an explicit contract amendment and Bot6 review. |
| `tests/ui-audit.spec.ts`, `tests/milestone-1.spec.ts`, `tests/progress-*.spec.ts`, `tests/challenge-engine.spec.ts`, `tests/learning-content.spec.ts`, `tests/anatomy-identity.spec.ts`, `tests/mesh-resources.spec.ts`, `tests/interaction.spec.ts`, `tests/skull-challenge.spec.ts` | integration coordinator, with Bot6 review | role owners may propose scoped additions | Baseline tests are authoritative unless an M2 contract explicitly changes a count or selector. Never delete a test to make a suite pass. |
| `docs/integration/**`, M2 coordination docs, screenshot/capture scripts | integration coordinator | all consume | Coordinator-only. Role owners may read and request amendments. |
| Bot6 reports and QA artifacts | Bot6 | all consume | Bot6 remains independent, read-only, and final release gate. |

## Contest rules

1. `src/styles.css` is the highest-conflict file. M2 requires marked regions and non-overlapping blocks. A change
   that cannot be localized to the owner's block is rejected.
2. `src/App.tsx` and `src/components/LessonView.tsx` belong to Kilo. Bot3 and Bot4 supply data/props; they do not
   edit routing directly.
3. `src/data/anatomy.ts` may be touched only by Bot1 for muscle merge and reference-claim extension. Skeleton
   identity, the 242 imported bone records, and legacy ID mappings are frozen.
4. `Viewport.tsx` belongs to Bot4. Bot8 and Bot9 hand off APIs; Bot4 decides whether and where to mount them.
5. Progress/persistence modules are frozen by contract. M2 adds lessons; it does not redefine progress.
6. No role may edit another role's worktree, branch, commit, or uncommitted files.

## Required M2 test ownership

| Test file | Owner | Notes |
|---|---|---|
| `tests/m2-muscle-catalog.spec.ts` | Bot1 | IDs, laterality, subdivisions, reviewed provenance, skeleton count scoping. |
| `tests/m2-muscular-assets.spec.ts` | Bot2 | manifest integrity, licenses, mesh-to-ID mapping, hashes. |
| `tests/m2-muscular-learning-content.spec.ts` | Bot3 | intro concepts and all 13 muscle groups have source-linked content. |
| `tests/m2-viewer-layers.spec.ts` | Bot4 | layer toggle, selection, isolate, hide/show-all, search, zoom/camera, data attributes. |
| `tests/m2-lesson-flow.spec.ts` | Kilo | muscular Learn → Practice → Challenge → Completion; skeletal direct identification preserved. |
| `tests/m2-effects-ownership.spec.ts` | Bot8 | effects own only their own resources; shared anatomy resources never disposed by effects. |
| `tests/m2-performance.spec.ts` | Bot9 | measured asset request counts and cache behavior only where runtime plumbing is accepted. |

## Acknowledgement checklist

- [ ] Bot1 accepts data/provenance ownership.
- [ ] Bot2 accepts asset/manifest/license ownership.
- [ ] Bot3 accepts curriculum/content ownership.
- [ ] Bot4 accepts viewer/scene ownership.
- [ ] Bot8 accepts effects-only ownership.
- [ ] Bot9 accepts measurement-only ownership.
- [ ] Kilo accepts UI/routing/lesson-flow ownership.
- [ ] Bot6 accepts independent QA role and no-edit boundary.
