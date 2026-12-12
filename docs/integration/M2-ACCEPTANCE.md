# Milestone 2 acceptance criteria

Status: **proposed acceptance criteria — current Kilo HEAD rejected by Bot6; owner acknowledgement pending**.

> Phase 2 update: the authorized development foundation is now `codex/an-atomized-p0 @ 0b8dd33` plus its uncommitted
> delta, not Kilo `262c21a`. Bot5's current ownership map is in `PHASE2-OWNERSHIP-AND-CONTRACTS.md`. The product owner
> explicitly waived the all-22 ASCII requirement for this exact foundation; see `PRODUCT-OWNER-AMENDMENT.md`. A1, G1,
> and I6 below are amended to verify the static title replacement instead. Bot6 must still issue a fresh exact-SHA
> or named-patch-baseline verdict.

Every criterion requires evidence. A criterion with no evidence is not accepted. Bot6 remains the independent final
QA gate and may reject even if role-local tests pass.

## A. Baseline and process gates

| ID | Criterion | Evidence | Owner/gate |
|---|---|---|---|
| A1 | Start screen and the product-owner-approved static title replacement are independently verified before baseline approval. | `PRODUCT-OWNER-AMENDMENT.md`; static `title-skull.webp` specimen, 12 telemetry spans, atom treatment, one `Start`/`Initialize` action, CC BY-SA 2.1 JP attribution; Bot6 fresh verdict. Historic 22-scene evidence applies to Kilo only. | Bot6 Gate 0 |
| A2 | M2 baseline SHA is explicitly recorded. | `M2-BASELINE-VERDICT.md` records REJECT for `262c21a`, REJECT for `96a2fdd`, and `bac619e` as known-good UI/M1 prerequisite. Codex candidate `0b8dd33` plus working delta is pending; see `PATCH-BASELINE-IDENTITY.md`. No approved M2 baseline exists yet. | Bot6 Gate 0 |
| A3 | No implementation begins before contract acknowledgement. | signed/acknowledged ownership and contract docs. | Gate 1 |
| A4 | All implementation is isolated. | worktree list, branch SHAs, and no destructive-operation log. | Integration |
| A5 | No remote push and no primary-branch merge. | git ref log / integration report. | Release gate |

## B. Anatomical data and provenance

| ID | Criterion | Evidence | Owner |
|---|---|---|---|
| B1 | All 13 required muscles are represented. | catalog test listing all 13 groups and both sides. | Bot1 |
| B2 | Left/right identity is distinct for every paired muscle. | ID uniqueness test and viewer selection test. | Bot1, Bot4 |
| B3 | Recognized subdivisions are represented accurately; invented or non-selectable subdivisions are not exposed. | `M2-ANATOMY-VERIFICATION.md` + catalog test + asset mapping test. | Bot1, Bot2 |
| B4 | Combined meshes are never presented as individually selectable heads. | manifest/mesh-association audit. | Bot2, Bot4 |
| B5 | Origin, insertion, primary/secondary actions, innervation, location/relationships, aliases, subdivisions, and provenance are present for each muscle. | data contract test with reviewed-reference support per claim. | Bot1 |
| B6 | Skeleton catalog remains intact at 242 structures. | scoped `anatomy-identity.spec.ts` result. | Bot1, integration |
| B7 | Catalog validation still rejects invalid references and duplicate reference IDs. | existing and extended validation tests. | Bot1 |
| B8 | Rotator cuff membership is limited to supraspinatus, infraspinatus, teres minor, and subscapularis. | catalog tag test + anatomy verification report. | Bot1 |

## C. Assets and licensing

| ID | Criterion | Evidence | Owner |
|---|---|---|---|
| C1 | Every selectable muscle mesh maps to a registered `AnatomyId`. | `tests/m2-muscular-assets.spec.ts`. | Bot2 |
| C2 | Every asset has source, license, license URL, attribution requirement, SHA-256, and format. | manifest + asset manifest doc. | Bot2 |
| C3 | All required attribution is displayed or documented. | asset manifest review + UI attribution check where required. | Bot2, Kilo |
| C4 | No proprietary ASTRAL CHAIN assets are used. | asset source audit. | Bot2 |
| C5 | Failed asset loads retry and never cache failure as success. | viewer asset test. | Bot4 |

## D. Viewer and interaction

| ID | Criterion | Evidence | Owner |
|---|---|---|---|
| D1 | Muscular layer can be independently shown/hidden from skeleton. | `tests/m2-viewer-layers.spec.ts` + screenshots. | Bot4 |
| D2 | Individual muscle selection works for every selectable ID. | E2E selection loop. | Bot4 |
| D3 | Hide/show, isolate, show-all, and search work for muscles. | E2E test covering each control. | Bot4 |
| D4 | Zoom and camera controls remain functional in `skeleton`, `muscular`, and `both` layers. | interaction test + manual screenshot set. | Bot4 |
| D5 | Skeletal/muscular interaction in `both` does not blur identity or selection semantics. | targeted test + reviewer notes. | Bot4, Bot6 |
| D6 | Viewer exposes `data-layer`, `data-muscular-ready`, `data-muscular-visible-count`, and `data-muscular-selected-id`. | DOM assertions. | Bot4 |
| D7 | No console errors/warnings during muscular viewer flows. | Playwright console capture with zero unexpected entries. | Bot4, Bot6 |
| D8 | Resources are disposed exactly once; effects never dispose shared anatomy resources. | mesh-resource and effects-ownership tests. | Bot4, Bot8 |

## E. Learning flow and content

| ID | Criterion | Evidence | Owner |
|---|---|---|---|
| E1 | Muscular intro covers all seven required concepts with reviewed sources. | content test + source list. | Bot3 |
| E2 | All 13 muscle groups and all selectable subdivisions have structure-specific content. | coverage test. | Bot3 |
| E3 | Muscular lessons run Learn → Practice → Challenge → Completion. | `tests/m2-lesson-flow.spec.ts`. | Kilo |
| E4 | Skeletal sections retain direct identification entry. | existing milestone/skull tests unchanged in behavior. | Kilo, Bot6 |
| E5 | No fabricated facts in curated or fallback content. | fact/source audit and improved honest fallback. | Bot3 |
| E6 | Textbook muscle facts are separated from app interaction guidance. | content schema review. | Bot3 |

## F. Progress and storage

| ID | Criterion | Evidence | Owner/gate |
|---|---|---|---|
| F1 | Storage key remains `an-atomized-progress`. | progress-contract test. | integration, Bot6 |
| F2 | Accuracy remains `0–1` in every new write. | progress-contract test. | integration, Bot6 |
| F3 | `durationMs` remains total elapsed session time and average is displayed in seconds. | progress-persistence and UI tests. | integration, Bot6 |
| F4 | Legacy migration still requires reliable evidence. | existing migration tests. | integration, Bot6 |
| F5 | Muscular lesson attempts persist across reload without corrupting skeleton progress. | new M2 persistence test. | Kilo, Bot6 |

## G. Visual identity

| ID | Criterion | Evidence | Owner/gate |
|---|---|---|---|
| G1 | Codex title screen matches the product-owner-approved static replacement: one Start action, specimen image, telemetry, atom treatment, attribution, and no generic dashboard regression. | `PRODUCT-OWNER-AMENDMENT.md`; Bot6 regression report + screenshots; `tests/ui-audit.spec.ts` assertions. | Bot6 |
| G2 | ASTRAL CHAIN-inspired identity is visibly present through atmosphere/HUD/framing, not a generic dashboard. | independent visual review with screenshots. | visual reviewer, Bot6 |
| G3 | Muscle rendering is anatomically appropriate and distinct from bone rendering. | side-by-side screenshots and reviewer notes. | Bot4, visual reviewer |
| G4 | No broad removal or rewrite of milestone CSS selectors. | destructiveness report + CSS diff review. | integration |
| G5 | Completion state, progress states, phase indicators, and reticle/HUD accents are actually wired and visible. | screenshot set for title, chapter grid, learn, practice, challenge, completion, atlas muscular layer. | Kilo, Bot4, reviewer |

## H. Performance and reliability

| ID | Criterion | Evidence | Owner |
|---|---|---|---|
| H1 | Approved baseline and final candidate are measured with the same Bot9 harness. | `measurements/m2-baseline.json`, `measurements/m2-final.json`, script SHA. | Bot9 |
| H2 | Default regression budget in `M2-CONTRACTS.md` is met or an explicit waiver is approved by Bot6. | comparison report. | Bot9, Bot6 |
| H3 | No duplicate muscular asset requests after warm cache where caching is integrated. | request-count test. | Bot9 |
| H4 | No memory-leak signal across three remount cycles. | heap-growth measurement. | Bot9 |
| H5 | Frame timing claims are measured or explicitly marked inconclusive. | Bot9 report with sample counts. | Bot9 |

## I. Verification suite

| ID | Criterion | Evidence | Owner/gate |
|---|---|---|---|
| I1 | `npm run typecheck` passes on the integrated candidate. | command output with candidate SHA. | integration |
| I2 | `npm run build` passes on the integrated candidate. | command output with candidate SHA. | integration |
| I3 | Full E2E suite passes with no skipped or deleted baseline assertions unless explicitly amended. | full Playwright log. | integration, Bot6 |
| I4 | Role-specific tests pass: muscle catalog, assets, learning, viewer, lesson flow, effects, cache. | scoped logs. | role owners |
| I5 | Bot6 performs independent final QA and issues `APPROVE`. | `M2-FINAL-QA.md`. | Bot6 |
| I6 | Destructiveness report records the product-owner-authorized removal of `AsciiScene.tsx`/`ascii-art.d.ts` and shows no other deleted milestone module/test or progress contract change. | `PRODUCT-OWNER-AMENDMENT.md`, `PRODUCT-REQUIREMENTS-STATUS.md`, integration report. | integration |

## Required screenshot set

| Name | Screen/state |
|---|---|
| `m2-title.png` | title with 22-animation evidence |
| `m2-chapters.png` | chapter grid with muscular chapter unlocked |
| `m2-learn.png` | muscular Learn phase with intro concept visibility |
| `m2-practice.png` | muscular Practice phase |
| `m2-challenge.png` | muscular Challenge phase with selected muscle |
| `m2-completion.png` | Completion state |
| `m2-atlas-skeleton.png` | atlas skeleton layer |
| `m2-atlas-muscular.png` | atlas muscular layer |
| `m2-atlas-both.png` | combined layer interaction |
| `m2-isolate.png` | isolated muscle state |

## Rejection rules

Any of the following is an automatic rejection:

- baseline not approved by Bot6;
- any Start-screen or 22-animation regression;
- any invented selectable subdivision or combined mesh misrepresentation;
- any loss of skeleton functionality or progress contract;
- any destructive test/CSS/module deletion used to make a suite pass;
- any visual review finding that the result is a generic dashboard rather than the established product identity;
- any unmeasured performance claim;
- any merge/push performed without explicit authorization.
