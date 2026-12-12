# AN-ATOMIZED integration status matrix

> **2026-11-25 consolidation addendum:** The matrix below is historical evidence for the `3bf452c`/Kilo-era snapshot.
> The unified application is now on branch `development` at approved application commit
> `225f42b3c098c13f3e3cd467200784dc695fc4b1`. Bot6 issued consolidation `ACCEPT`; see `PROJECT-STATE.md`,
> `BOT6-CONSOLIDATION-VERDICT.md`, and `HISTORICAL-BRANCH-REGISTRY.md`.

> **2026-11-25 stabilization addendum:** The active Codex product foundation is the clean checkpoint
> `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` (parent `0b8dd33`). The matrix below is the older `3bf452c`/Kilo snapshot
> and remains historical. Current role classifications, interface decisions, and the single ordered plan are in
> `LATEST-CONTRIBUTION-INVENTORY.md`, `INTERFACE-RECONCILIATION.md`, and `STABILIZATION-PLAN.md`.
>
> **2026-11-25 gate update:** Bot6 completed failure classification (`BOT6-FAILURE-CLASSIFICATION.md`): 19 obsolete,
> 7 superseded, 0 genuine regressions, 0 environmental, 11 unresolved contract-coverage items. Bot5 recorded the exact
> workforce foundation and isolated-worktree plan (`BOT5-FOUNDATION-COORDINATION.md`). Bot6 then issued Gate 0 `APPROVE`
> for exact `e03d321` in `M2-BASELINE-VERDICT-CODEX.md`. Isolated role worktrees were assigned from that SHA in
> `WORKTREE-ASSIGNMENTS.md`. Bot1, Bot2, Bot3, Bot4, Bot7, Bot8, and Kilo accepted patches were applied as integration
> `3b8fccd`, `73fcd34`, `d9e18aa`, `c79113c`, `26d9af2`, `9f784c`, `8768c2`, `5cde8c`, `d04f2fc`, and `d3a3800`,
> followed by Bot10 bridges `b1246cf` and `10ecedc` and module-level progress proof `9eb6271`. Bot8 and Kilo were each
> REJECT-reviewed, reworked, then ACCEPT-reviewed. Bot9 `e8f0ce7` was ACCEPT-reviewed from `d3a3800` and applied as
> integration `225f42b`; current integration HEAD is `225f42b3c098c13f3e3cd467200784dc695fc4b1`. The product owner/user
> personally inspected the live preview and reported **“all approved,”** including the 11 browser-coverage items and
> Bot9 title-byte/heap/warm-reload budget failures. The owner explicitly waived any separate Bot6 verdict artifact and
> authorized closure. Final gate: **CLOSED**. Record: `BOT6-FINAL-QA-REQUEST.md`.

Reference baseline: `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` (`integration/bot10-visual-overhaul`).
Current Kilo redesign HEAD: `262c21add68e4dfc63b34bc865f3e10854b877bc` at inventory time.

Legend:
- **Ancestor-integrated** — the exact source commit is in the baseline history.
- **Content-integrated** — equivalent files were integrated through a different commit/cherry-pick; the original
  source commit is not an ancestor.
- **Side-branch only** — exists in a ref/worktree but not in the baseline.
- **Untracked/dirty** — only working-tree content; not in any commit at that path.
- **Pending** — not accepted or not verified.

## Contribution matrix

| Source | Key commit(s) | Status vs `3bf452c` | Evidence | Functional/acceptance note |
|---|---|---|---|---|
| Milestone 1 foundation | `e3a98a8`, merge `e63c494`, `b0b8356` | Ancestor-integrated | `git merge-base --is-ancestor` = yes; `e3a98a8` adds `src/challengeEngine.ts`, `src/progress.ts`, `LessonView.tsx`, M1 tests | M1 modules and tests are present in baseline |
| Skeletal anatomy foundation | BodyParts3D skeleton path in baseline tree; origin line includes `6c020fe`, `1e7c6aa`, `2cd386d`, `effc8fe` | Ancestor-integrated | `public/assets/anatomy/bodyparts3d/skeleton-3.0/**`; `src/data/anatomy.ts`; `tests/anatomy-identity.spec.ts` | 242 selectable structures, FMA/BodyParts3D IDs, license files |
| Bot10 integration | `3bf452c` | Baseline commit | `git show --stat 3bf452c` | Ports visual overhaul onto M1; preserves M1 modules |
| Bot2 visual asset pack | original `3f88282`; integrated equivalent `82a4c9f` | Content-integrated | original is not ancestor; baseline log contains `82a4c9f feat(visual): add original redesign asset pack`; `public/assets/visual/**` present | Original SVG pack is in baseline; attribution manifest present |
| Bot7 curriculum identity assets | original `1637e5c`, `115986f`; integrated equivalents `8b1bb6f`, `427fc63` | Content-integrated | originals are not ancestors; baseline log contains equivalent curriculum commits; `public/assets/curriculum/**` present | Skeletal/curriculum assets in baseline; newer muscular graphics `d049809` are not integrated |
| Bot4 cinematic scan viewer | original `03ad80a`; integrated equivalent `51337e1` | Content-integrated | original is not ancestor; `Viewport.tsx` and `.scan-*` CSS present in baseline | Visual acceptance later failed overall ASTRAL resemblance; viewer itself is present |
| Bot3 learn intro | original `968f6ff`; integrated equivalent `a085075` | Content-integrated | original is not ancestor; baseline log contains `a085075 feat(learn-phase): add dedicated Learn phase intro to LessonView` | Generic lesson Learn phase present in baseline |
| Kilo ASCII Magic Start screen | `96a2fdd` + later fixes through `bac619e` | Side-branch only | `3bf452c` is merge-base; `96a2fdd` is not ancestor of baseline; 9 commits from `96a2fdd` to current `262c21a` | Not integrated; Bot6 verified Start/22 animations but rejected current M2 baseline |
| Kilo M2 muscular chapter | `6478e05` | Side-branch only, incomplete | Adds chapter 2 and three lessons with empty `structureIds`; `ChapterGrid` unlocks chapter 2 but `App.handleChapterSelect` still accepts only `id === 1` | Not a complete vertical slice; currently unreachable from chapter grid |
| KILO handoff doc | `262c21a` | Side-branch only | Adds `KILO-HANDOFF.md`; no runtime source | Documentation only |
| Bot1 visual profiles | untracked/staged `src/visual-profiles.ts` in MAIN | Untracked/dirty | MAIN status `A  src/visual-profiles.ts`; file imports `three` and has no consumer outside itself | Not integrated; incomplete. Older “missing `three` import/no file” notes are stale. |
| Bot1 muscle catalog branch | `feat/m2-muscle-catalog` @ `692876b` | Side-branch only, misnamed | HEAD history is old Milestone 1 `08969b3`/`692876b`; no new muscle catalog commit | Does not yet deliver the M2 catalog |
| Bot4 muscular rendering foundation | `e3c1b48` | Side-branch only | `src/components/Viewport.tsx`, `src/viewer/assetContract.ts`, `src/viewer/muscleAssets.ts` | Unintegrated; must be reconciled with Bot4 viewer ownership and Bot2 asset manifest |
| Bot8 reusable effects | `df7912b`, `6cb3fa8` | Side-branch only | `df7912b` adds general effects; `6cb3fa8` adds muscular layer effects | Unintegrated; no edits to `Viewport.tsx` by Bot8 |
| Bot9 performance/cache | `2a61181`, later `167c575` | Side-branch only | `src/utils/skeletonAssetCache.ts`, performance script and measurements; branch/worktree observed at `167c575` with 4 dirty entries | Unintegrated; measured claims must not be treated as current baseline behavior |
| Bot5 conflict/ownership docs | in `3bf452c` | Ancestor-integrated | `docs/integration/OWNERSHIP.md`, `CONFLICT-MAP.md`, `BOT10-INTEGRATION.md` | No separate `BOT5-HANDOFF.md` located |
| Bot6 verification | no integration commit | Gate 0 verdict issued: REJECT current Kilo HEAD | `docs/integration/M2-BASELINE-VERDICT.md`; `BOT6-HANDOFF.md` exists untracked in MAIN | Final QA gate, not an implementation contribution |
| Bot7 muscular graphics handoff | `d049809`; branch later observed through `93fca2c` | Side-branch only | `public/assets/curriculum/muscular/**`, `MUSCULAR_GRAPHICS_HANDOFF.md`; exact `BOT7-HANDOFF.md` found in `curriculum-assets-bot7` | Unintegrated; earlier “no handoff located” note is corrected |
| M2 coordination docs | untracked in Bot10 worktree | Local handoff artifacts | `M2-PLAN.md`, `M2-OWNERSHIP.md`, `M2-DEPENDENCIES.md`, `M2-CONTRACTS.md`, `M2-ACCEPTANCE.md`, `M2-ANATOMY-VERIFICATION.md` | Contracts drafted; owner acknowledgement pending |
| QA M2 spec | untracked in `qa-m2-muscular` | Untracked/dirty | `tests/m2-muscular-system.spec.ts` | Not integrated; needs review against current Kilo M2 changes |

## Current baseline verdict

- `3bf452c` is the **preserved functional baseline** for integration work.
- It includes Milestone 1, skeletal anatomy, challenge/progress contracts, Bot10 visual integration, and the
  previously accepted asset packs.
- It does **not** include ASCII Magic Start-screen integration, Bot1 muscle data, Bot2 muscle meshes, Bot4 muscular
  rendering, Bot8 effects, Bot9 cache/benchmarks, or a working muscular lesson slice.
- `96a2fdd` is a valid commit in the Kilo redesign lineage but is **not** an appropriate standalone M2 baseline:
  it is an intermediate Start-screen commit, is 9 commits behind current Kilo HEAD, and later commits fix animation
  wiring and key presentation. See `VERIFIED-PROJECT-BASELINE.md`.

## Verification caveat

Build or typecheck success in any worktree only shows that the code compiles. It does not prove:
- that a route is reachable;
- that a chapter unlock leads to a usable lesson;
- that Start-screen animations are actually rendered;
- that anatomy claims are correct;
- that visual identity passes acceptance;
- that progress data remains compatible after reload.

Those require source inspection, E2E behavior, visual review, and independent QA.

## Later corrections

- `BOT7-HANDOFF.md` was found; the earlier “not located” statement is superseded.
- Bot1’s `src/visual-profiles.ts` exists and imports `three`; the earlier “missing import/no file” statement is
  superseded, but the file remains unintegrated and unconsumed.
- Bot9’s branch/worktree advanced from `2a61181` to `167c575`; both remain outside the baseline.
- Side-branch worktrees moved during the investigation; see the snapshot-drift note in `REPOSITORY-WORKTREE-MAP.md`.
