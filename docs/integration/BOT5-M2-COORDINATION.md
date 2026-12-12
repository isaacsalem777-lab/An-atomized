# BOT5-M2-COORDINATION.md — AN-ATOMIZED M2 architecture and conflict prevention coordination record

> **Superseded snapshot (2026-11-25):** This file records the pre-checkpoint `0b8dd33` audit. Current authority is
> `docs/integration/BOT5-FOUNDATION-COORDINATION.md` §8 and foundation
> `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`. Preserve this file as historical evidence; do not use its SHAs or
> 28-worktree inventory as current.

Prepared by **Bot5 — Architecture and Conflict Prevention Engineer**, 2026-11-24.

Persistent location: `research-inputs/worktrees/bot10-integration\docs\integration\BOT5-M2-COORDINATION.md`.

This is the requested M2 coordination filename. The same complete record is also filed as `BOT5-HANDOFF.md` so it satisfies Bot10's `HANDOFF-DOCUMENT-INDEX.md` convention; do not treat the two as divergent baseline documents.

This is a **coordination document**, not an implementation change. The investigation was read-only: `git worktree list`, `git branch`, `git log`, `git show`, `git diff`, `git status`, source reads, and source searches. I did not edit application code, merge, push, switch branches, reset, clean, stash, delete, create a worktree, start a server, or touch port `4173`. This file was added only to Bot10's designated `docs/integration/` package.

Evidence classes used below:

- **[VERIFIED]** — directly observed in git metadata, commit objects, worktree status, or current source.
- **[CLAIM]** — written in an agent handoff or report; not independently re-executed here.
- **[PROPOSED]** — existing M2 contract language that is not yet acknowledged by all owners.
- **[DECISION REQUIRED]** — incompatible verified states that Bot5 cannot resolve unilaterally.

---

## 0. Executive verdict

1. **[VERIFIED] Codex is now a distinct protected workstream.** Branch `codex/an-atomized-p0` at `0b8dd332698f3e6928eadbaf35ab65c2f9484221` is based on Bot10 `3bf452c` and contains two commits. Its worktree also has nine uncommitted entries, including a new `public/assets/visual/title-skull.webp`. Do not reset, clean, stash, overwrite, or merge this branch wholesale.
2. **[VERIFIED] Codex's branch is not an approved M2 baseline.** Bot6's existing verdict rejects Kilo `262c21a`; it does not evaluate Codex `0b8dd33`. No `APPROVE` exists for an exact candidate SHA.
3. **[VERIFIED] The preserved functional baseline remains `integration/bot10-visual-overhaul` @ `3bf452c047c693cdff32474c97a4e0e9e70b7ba1`.** Keep it as the integration reference until Bot6 approves a replacement.
4. **[VERIFIED] Codex materially improves direct skeletal identification.** It adds region-driven skeletal lessons and a full-screen challenge for all eight skeletal regions, replacing Kilo's skull-only direct renderer. Preserve this improvement.
5. **[DECISION REQUIRED] Codex removes the contracted Start-screen ASCII layer.** Commit `0b8dd33` deletes `src/components/AsciiScene.tsx` and `src/ascii-art.d.ts`; current `src/App.tsx` has no `AsciiScene` or ASCII imports. It substitutes 12 CSS telemetry columns and a BodyParts3D skull render. This conflicts with the frozen "all 22 ASCII Magic animations" contract. Do not delete either design; Bot6/owner decision or explicit amendment is required.
6. **[VERIFIED] One primary Start action remains intact.** Codex `src/App.tsx` renders a single `aria-label="Start"` button. `tests/ui-audit.spec.ts` still asserts one Start action and no alternative Start buttons.
7. **[VERIFIED] Progress persistence writes remain intact, but progress UI/routes were removed.** Codex `SkullChallenge.tsx` still imports `recordAttempt` and writes with the canonical storage module; `src/progress.ts` is tracked and unchanged in the Codex worktree. However `App.tsx` no longer renders Progress/Atlas/Learn views, and the committed tests were changed to assert that the Progress button is absent. This needs explicit product/Bot6 review, not silent test relaxation.
8. **[VERIFIED] M2 contract gates remain open.** `M2-OWNERSHIP.md`, `M2-CONTRACTS.md`, `M2-DEPENDENCIES.md`, `M2-ACCEPTANCE.md`, and `M2-PLAN.md` are untracked in Bot10 and still marked proposed/pending acknowledgement.
9. **[VERIFIED] Muscle scope is still unreconciled.** Bot10 anatomy verification defines 13 paired muscles; Bot1's untracked profiles define a different set; Bot6's QA scaffold asserts eight mastication muscles; Bot2's handoff proposes the mastication set; Kilo's chapter has three lessons with empty `structureIds`. No single source of truth is encoded in app data/tests.
10. **[VERIFIED] No M2 implementation may be integrated safely yet.** Preserve every worktree and uncommitted change, obtain Bot6's exact-SHA verdict on a candidate, freeze the muscle scope, and collect owner acknowledgement before cross-role integration.

---

## 1. Evidence method and authority

Commands and observations used for this handoff:

- `git worktree list --porcelain` — 28 registered worktrees.
- `git branch -vv --all` — local and remote branch SHAs.
- `git log --all --oneline --decorate` and targeted `git show` — commit identity, dates, subjects, and file lists.
- `git status --porcelain` in every non-reserved worktree.
- `git diff` and `git diff --name-status` for Codex, Bot4, Bot8, and baseline comparisons.
- Source reads/searches in the Codex worktree for `AsciiScene`, `StartScreen`, `progress`, `recordAttempt`, `title-skull.webp`, and skeletal lesson data.
- Reads of Bot10 `docs/integration/**`, Bot2/Bot8/Bot9 handoffs, Bot7 muscular graphics handoff, and Bot6 baseline verdict.

No typecheck, build, E2E, browser, or server run was performed in this pass because they can mutate ignored build artifacts or port state. Historical pass/fail results are labeled **[CLAIM]** unless recorded in Bot10's evidence documents.

Authority order for conflict resolution:

1. Current git objects and worktree status **[VERIFIED]**.
2. Current source and tests **[VERIFIED]**.
3. Bot10 `docs/integration/M2-BASELINE-VERDICT.md` for Gate 0 **[VERIFIED report]**.
4. Bot10 `docs/integration/M2-ANATOMY-VERIFICATION.md` for muscular anatomy scope **[VERIFIED research report]**.
5. Role handoffs for intent only **[CLAIM]**.
6. Superseded snapshots in older handoff documents are not authoritative.

---

## 2. Codex's latest changes

### 2.1 Branch and commit identity

| Item | Verified value |
|---|---|
| Worktree | `research-inputs/worktrees/an-atomized-p0\An-Atomized` |
| Branch | `codex/an-atomized-p0` |
| HEAD | `0b8dd332698f3e6928eadbaf35ab65c2f9484221` |
| HEAD subject | `Checkpoint the redesigned Skeleton challenges` |
| Author/commit date | 2026-11-24 20:38:47 -0800 |
| Merge-base with `master` | `b0b83567c64f78142b9f8db5daec10095882e3c6` |
| Merge-base with Bot10 | `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` |
| Merge-base with Kilo redesign | `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` |
| Commits after Bot10 | `936fd4dc82efabc973f758d7a54140ad35b37769`, `0b8dd332698f3e6928eadbaf35ab65c2f9484221` |

Codex descends from the preserved Bot10 baseline, not from Kilo `262c21a`, Bot4, Bot8, Bot9, or a role M2 branch.

### 2.2 Committed Codex files

**`936fd4d` — `Port Kilo title animation onto the Milestone 1 baseline`** (2026-11-24 20:02:18 -0800)

| Status | File |
|---|---|
| M | `src/App.tsx` |
| A | `src/ascii-art.d.ts` |
| A | `src/components/AsciiScene.tsx` |
| M | `src/styles.css` |

**`0b8dd33` — `Checkpoint the redesigned Skeleton challenges`**

| Status | File |
|---|---|
| M | `src/App.tsx` |
| D | `src/ascii-art.d.ts` |
| D | `src/components/AsciiScene.tsx` |
| M | `src/components/ChapterGrid.tsx` |
| M | `src/components/SkullChallenge.tsx` |
| M | `src/components/Viewport.tsx` |
| A | `src/data/skeletalLessons.ts` |
| M | `src/data/skullChallenge.ts` |
| M | `src/styles.css` |
| M | `tests/milestone-1.spec.ts` |
| A | `tests/skeletal-regions.spec.ts` |
| M | `tests/skull-challenge.spec.ts` |
| M | `tests/ui-audit.spec.ts` |

Commit-level effect **[VERIFIED]**:

- `App.tsx` was reduced from the Bot10/Kilo-style multi-view shell to title → chapters → lessons → direct skeletal challenge. Atlas, Progress, Help, Learn-phase routing, `quickNav`, and `LessonView` mount points were removed from the main flow.
- `AsciiScene` and its declaration were reintroduced in `936fd4d` then deleted in `0b8dd33`.
- `SkullChallenge` was generalized into a region-driven skeletal challenge using `getSkeletalChallenge(lessonId)`.
- `skullChallenge.ts` gained `correctSkullAnswer()`, a one-edit/transposition typo tolerance helper.
- Tests were updated for CHAPTERS heading, region flow, mobile full-screen canvas, and removal of the previous progress/stage UI.

### 2.3 Uncommitted Codex worktree changes — protected

`git status --porcelain` at inspection time:

| Status | File | Verified semantic change |
|---|---|---|
| M | `public/assets/visual/ASSET_MANIFEST.md` | Adds attribution for `title-skull.webp`: BodyParts3D cranial/facial meshes, DBCLS, CC BY-SA 2.1 Japan, with upstream attribution link. |
| M | `src/App.tsx` | Adds 12 `titleTelemetry` columns; replaces title scanner SVG with `<figure class="title-specimen">` using `/assets/visual/title-skull.webp` and a visible license link. |
| M | `src/components/ChapterGrid.tsx` | `LockKeyhole` icon, larger active chapter treatment, removed chapter-number span. |
| M | `src/components/SkullChallenge.tsx` | Hands remain scoped: previous/next previews and visible region meshes are filtered by the current target's `hand`; adds `data-hand` and `data-visible-region-count`. |
| M | `src/data/skeletalLessons.ts` | Hands split into 27 right-hand targets then 27 left-hand targets; each target has one structure ID and no left/right pairing in the answer. |
| M | `src/styles.css` | Chapter/lesson grid restyle; title atom centering; `.title-specimen`; `.title-telemetry` with vertical rising animation and reduced-motion suppression. |
| M | `tests/skeletal-regions.spec.ts` | Adds full-viewport canvas, preview visibility, hand attributes, and 54 unique hand-target assertions. |
| M | `tests/ui-audit.spec.ts` | Asserts skull specimen natural width 760, telemetry animation name, and sub-pixel title atom centering. |
| ?? | `public/assets/visual/title-skull.webp` | New 21,602-byte WebP render of the bundled BodyParts3D skull. |

Uncommitted diff stat: **8 tracked files changed, 210 insertions, 93 deletions**, plus the untracked WebP.

### 2.4 Verified Codex architecture facts

- `src/components/AsciiScene.tsx` does not exist in the Codex worktree. Source grep found no `AsciiScene`, `ascii-art`, or ASCII animation wiring in `src/`.
- `src/components/StartScreen.tsx` does not exist in the Codex worktree.
- `src/App.tsx:31` renders `.title-telemetry`; `src/App.tsx:49` renders `.title-specimen`.
- `src/progress.ts` is tracked and unchanged in the Codex worktree; it retains storage key `an-atomized-progress`, 0–1 accuracy normalization, guarded legacy migration, and `durationMs` semantics.
- `src/components/SkullChallenge.tsx:9` imports `recordAttempt`; lines 246–254 record attempts with `durationMs`, `accuracy`, and `averageTimePerAnswer`.
- `App.tsx` handles only chapter `id === 1` in `onChapterSelect`, and ChapterGrid still labels other chapters as locked.
- The Codex branch therefore **preserves skeletal direct identification and persistence writes**, but **removes ASCII Start-screen animation, Atlas, Learn, and Progress UI**.

---

## 3. Complete worktree inventory — refreshed

Aliases: `D = local-user/OneDrive\Desktop`; `U = local-user/`.

| # | Worktree | Branch / HEAD | Verified status |
|---:|---|---|---|
| 1 | `D\An-Atomized` | `autonomous/overnight-2026-11-22` @ `8f3ffbe` | Dirty MAIN/Kilo: modified `App.tsx`, `ChapterGrid.tsx`, `SkullChallenge.tsx`, `Viewport.tsx`, `styles.css` (`MM`), `tests/ui-audit.spec.ts`; deleted `StartScreen.tsx`; staged `src/visual-profiles.ts`; many untracked handoff/audit files and nested worktree. |
| 2 | `U\.codex\worktrees\an-atomized-p0\An-Atomized` | `codex/an-atomized-p0` @ `0b8dd33` | **Protected Codex workstream**: 8 modified + 1 untracked entry (§2.3). |
| 3 | `U\.local\share\kilo\worktree-pool\an-atomized-2eca2b3f2062\bright-phosphorus` | detached @ `9db6400` | **Reserved — metadata only; not accessed.** |
| 4 | `U\.local\share\kilo\worktree-pool\dist-4c5892a4917e\factual-quicksand` | detached @ `9db6400` | **Reserved — metadata only; not accessed.** |
| 5 | `D\An-Atomized\challenge-engine-worktree` | `challenge-engine-worktree` @ `a4672fb` | Dirty: mass tracked deletions plus untracked `src/challengeEngine.ts`, `tests/challenge-engine.spec.ts`. Do not “repair” by cleanup. |
| 6 | `D\An-Atomized-Kilo-Learn` | `kilo-learn-redesign` @ `262c21a` | Clean. Competing full-UI/M2 chapter branch. |
| 7 | `D\An-Atomized-Review` | `autonomous/vscode-review` @ `b338eae` | Clean. |
| 8 | `D\An-Atomized-VSCode` | `autonomous/vscode-overnight` @ `0b71efa` | Clean. |
| 9 | `D\An-Atomized-Worktrees\bot10-integration` | `integration/bot10-visual-overhaul` @ `3bf452c` | Functional baseline; many untracked integration/M2 docs, screenshots, and script. This handoff added here. |
| 10 | `D\An-Atomized-Worktrees\bot4-visual-overhaul` | `visual/bot4-viewport-overhaul` @ `e3c1b48` | Dirty: modified `Viewport.tsx`; untracked `BOT4-HANDOFF.md`, `docs/visual-overhaul/BOT8_EFFECTS_HANDOFF.md`. |
| 11 | `D\An-Atomized-Worktrees\bot8-effects` | `bot8/reusable-effects` @ `6cb3fa8` | Untracked `BOT8-HANDOFF.md`, `src/effects/EffectQuality.ts`, `src/effects/muscle/anatomyData.ts`. |
| 12 | `D\An-Atomized-Worktrees\bot9-performance` | detached @ `167c575` | Branch `bot9-performance` also at `167c575`. Modified `SkullChallenge.tsx`, `styles.css`; untracked `src/challengeEngine.ts`, `src/progress.ts`. |
| 13 | `D\An-Atomized-Worktrees\catalog-registry` | `arch/catalog-asset-registry` @ `a4672fb` | Dirty Bot2 registry WIP: modified `Viewport.tsx`, `src/data/anatomy.ts`; untracked `anatomyAssets.ts`, `src/data/manifests/`, registry test. |
| 14 | `D\An-Atomized-Worktrees\config-test` | detached @ `0b71efa` | Clean. |
| 15 | `D\An-Atomized-Worktrees\curriculum-assets-bot7` | `visual/curriculum-assets-bot7` @ `93fca2c` | Clean. Includes Bot7 handoff commit and muscular graphics commit. |
| 16 | `D\An-Atomized-Worktrees\facial-references` | `agent/facial-bone-references` @ `533da45` | Clean. |
| 17 | `D\An-Atomized-Worktrees\integration` | `agent/anatomy-reference-integration` @ `a4672fb` | Clean. |
| 18 | `D\An-Atomized-Worktrees\integration-p0b-milestone1` | `integration/p0b-milestone1-foundation` @ `e3a98a8` | Untracked `PROJECT-STATE-BASELINE.md`, `src/components/TabNavigation.tsx`. |
| 19 | `D\An-Atomized-Worktrees\integration-visual-overhaul` | `integration/visual-overhaul` @ `b0b8356` | Clean; stale duplicate of master, not an M2 target. |
| 20 | `D\An-Atomized-Worktrees\learning-experience` | `agent/learning-experience` @ `a4672fb` | Dirty Bot3 WIP: modified `SkullChallenge.tsx`, test; untracked `StructureFeedback.tsx/.css`, `learningContent.ts`, test. |
| 21 | `D\An-Atomized-Worktrees\m2-muscle-catalog` | `feat/m2-muscle-catalog` @ `692876b` | Clean but misnamed; no new M2 catalog commit. |
| 22 | `D\An-Atomized-Worktrees\milestone-1-usability` | `agent/milestone-1-usability` @ `a4672fb` | Dirty UI/test WIP including modified `App.tsx`, `ChapterGrid.tsx`, `SkullChallenge.tsx`, `styles.css`, several tests, and untracked modules. |
| 23 | `D\An-Atomized-Worktrees\primary-merge-m1` | `master` @ `b0b8356` | Bot5 monitoring worktree; protected uncommitted visual work: modified `index.html`, `App.tsx`, `ChapterGrid.tsx`, `main.tsx`; untracked `src/visual-system.css`. |
| 24 | `D\An-Atomized-Worktrees\provenance-task` | `agent/provenance-validation` @ `0b71efa` | Clean. |
| 25 | `D\An-Atomized-Worktrees\qa-m2-muscular` | `qa/m2-muscular-tests` @ `692876b` | Untracked `tests/m2-muscular-system.spec.ts`. |
| 26 | `D\An-Atomized-Worktrees\skull-references` | `agent/skull-reference-coverage` @ `e9f8fcd` | Clean. |
| 27 | `D\An-Atomized-Worktrees\visual-asset-pack` | `feat/visual-asset-pack` @ `3f88282` | Clean Bot2 visual asset pack. |
| 28 | `D\An-Atomized-Worktrees\visual-astral-overhaul` | `visual/astral-chain-overhaul` @ `1637e5c` | Untracked `docs/`. |

Branches without separate notable worktrees: `kilo-learn-phase` @ `968f6ff`, `recovery/cline-interrupted-work` @ `0b71efa`. Remotes: `origin/master` @ `6c020fe`, `origin/main` @ `9db6400`.

---

## 4. Existing agent contributions — committed and uncommitted

| Agent | Verified committed contribution | Verified uncommitted / isolated contribution | Integration status |
|---|---|---|---|
| Bot1 | No dedicated M2 commit found. `feat/m2-muscle-catalog` @ `692876b` is an old M1-era commit. | MAIN staged `src/visual-profiles.ts` (797 lines, imports `three`); untracked `BOT1-HANDOFF.md`. | Isolated, unconsumed, contract-incompatible. |
| Bot2 | `3f88282` visual asset pack; content-equivalent `82a4c9f` integrated into Bot10. | `catalog-registry` WIP: `anatomyAssets.ts`, manifests, catalog validation, `Viewport.tsx`; no muscular GLB/manifest. | Visual pack integrated; registry isolated/uncommitted; Bot2 M2 muscle deliverable absent. |
| Bot3 | `a085075` Learn intro in Bot10 (equivalent of `0da9813`). | `learning-experience` WIP: `StructureFeedback`, `learningContent.ts`, tests. | Learn intro integrated; M2 curriculum absent; WIP protected. |
| Bot4 | `03ad80a` viewer redesign integrated as `51337e1`; `e3c1b48` adds multi-asset viewer foundation, `src/viewer/assetContract.ts`, empty `muscleAssets.ts`. | Dirty `Viewport.tsx` adds `AnatomyLayerMode` and layer-opacity props; untracked Bot4/Bot8 coordination docs. | Initial viewer integrated; muscular foundation isolated; dirty viewer must not be overwritten. |
| Bot5 | `OWNERSHIP.md` and `CONFLICT-MAP.md` are committed in Bot10 `3bf452c`. | This new persistent handoff in Bot10 `docs/integration/`. | Coordination only; no implementation ownership. |
| Bot6 | No implementation commit. `docs/integration/M2-BASELINE-VERDICT.md` exists as untracked evidence in Bot10. | MAIN untracked `BOT6-HANDOFF.md`; `qa-m2-muscular` untracked mastication-scope test scaffold. | Gate owner; no approved exact M2 baseline yet. |
| Bot7 | Initial curriculum identity integrated as `8b1bb6f`/`427fc63`; muscular graphics commit `d049809`; handoff commit `93fca2c`. | None currently dirty. | Skeletal/curriculum identity integrated; muscular graphics isolated. |
| Bot8 | `df7912b` effects toolkit; `6cb3fa8` muscular effects. | Untracked `BOT8-HANDOFF.md`, `EffectQuality.ts`, `muscle/anatomyData.ts`. | Isolated; no app mounting; untracked files protected. |
| Bot9 | `2a61181` cache/lazy-load commit; branch advanced to `167c575` with Codex handoff doc. | Dirty `SkullChallenge.tsx`/`styles.css`; untracked `progress.ts`/`challengeEngine.ts` local build repairs. | Isolated; measured claims are branch-local; runtime patch not accepted. |
| Bot10 | Preserved baseline `3bf452c` with Bot2/Bot7/Bot4/Bot3/Kilo-CSS ports. | Untracked M2 contract/anatomy/verification docs, screenshots, contact sheet, capture script. | Functional integration reference; visual acceptance failed 3/10 **[CLAIM in VISUAL-ACCEPTANCE.md]**. |
| Kilo | `kilo-learn-redesign` @ `262c21a`: ASCII Start screen, UI redesign, skeletal challenge redesign, partial muscular chapter. | None currently dirty. | Clean but competing integration front; Bot6 rejected as baseline. |
| **Codex — protected supervisor workstream** | `936fd4d` + `0b8dd33` on `codex/an-atomized-p0`. | §2.3: title specimen, telemetry, hand-scoped previews, region assertions. | Descends from Bot10; not Bot6-approved; must not be merged wholesale. |

---

## 5. Current architecture versus previous M2 contracts

| Contract area | Previous M2 contract / assumption | Verified current state | Verdict |
|---|---|---|---|
| Baseline gate | Bot6 must approve exact SHA before role implementation. | Bot6 rejected Kilo `262c21a` and `96a2fdd`; `bac619e` is only a known-good UI/M1 prerequisite. Codex `0b8dd33` has no verdict. | **Blocked** |
| Contract freeze | Owners acknowledge ownership/dependencies/contracts/acceptance. | Bot10 M2 docs are untracked; acknowledgement boxes unchecked. | **Blocked** |
| Start screen | One primary Start action; all 22 ASCII Magic animations preserved. | One Start action verified. Kilo branch has `AsciiScene`; Codex branch deletes it and renders 12 telemetry columns + skull WebP. | **Incompatible / decision required** |
| Progress persistence | Storage key `an-atomized-progress`; accuracy 0–1; total `durationMs`; seconds display; guarded migration. | Codex `progress.ts` unchanged and `recordAttempt` still called. Codex UI removes Progress view and tests now assert no Progress button. | **Writes preserved; UI contract conflict** |
| Skeletal direct entry | Skeletal sections retain direct identification; not learn-first. | Kilo renders direct challenge only for `skull`; Codex generalizes direct challenge to skull/spine/ribs/arms/legs/pelvis/hands/feet. | **Codex improvement; needs QA verification** |
| Muscle scope | 13 paired muscles per `M2-ANATOMY-VERIFICATION.md`. | Bot1/Bot2/Bot6/Kilo use different sets; no committed authoritative catalog. | **Blocked** |
| Identifiers | `anatomy:muscle:<group>[:<side>][:<subdivision>]`; append-only registry owned by Bot1. | No `MUSCLE-ID-REGISTRY.md` committed; ownership inverted in Bot1 vs Bot10 docs. | **Blocked** |
| Visual profiles | Bot1 supplies metadata `visualProfileId`; Bot4 implements Three.js; Bot1 must not ship runtime material code. | Bot1 untracked file imports `* as THREE` and defines palettes/materials; no consumer. | **Incompatible** |
| Asset contract | Bot2 manifest with assetId, structureId, sourceMeshId, nodePath, SHA256, licenseId, laterality. | Bot2 visual pack only; catalog-registry WIP uncommitted; no muscular manifest; Bot4 `muscleAssets` empty. | **Blocked** |
| Codex title asset | No proprietary ASTRAL assets; attribution preserved for third-party data. | `title-skull.webp` derived from BodyParts3D CC BY-SA 2.1 JP; attribution added uncommitted to `ASSET_MANIFEST.md`. | **Preserve attribution; owner review required** |
| Curriculum | Bot3 `muscularCurriculum.ts`; Kilo consumes by `lessonId`; no anatomy text hardcoded in `App.tsx`. | Bot3 module absent; Kilo chapter uses empty `structureIds`; Codex removes LessonView phase flow from skeletal lessons. | **Blocked** |
| Viewer interface | `AnatomyLayer = 'skeleton' \| 'muscular' \| 'both'`; muscle `data-*` attributes; Bot4 owns `Viewport.tsx`. | Bot4 dirty `Viewport.tsx` uses `AnatomyLayerMode = 'skeleton-only' \| 'muscular-only' \| 'combined'`; no M2 muscle attributes committed. | **Incompatible enum; owner decision required** |
| Effects | Bot8 factories only; Bot4 mounts; one `EffectClock`; dispose only owned resources. | Bot8 isolated; handoff matches contract; untracked quality/anatomy-claim files extend scope but remain uncommitted. | **Isolated, mostly aligned** |
| Performance | Measured baseline/final with Bot9 harness; no estimates. | Bot9 measured title bundle −78.7%, remount −72%, GLB requests −75%, but first viewer entry +260 ms regression. Cache is single-asset and not Bot4 multi-asset contract. | **Isolated; integration wait** |
| Visual identity | ASTRAL CHAIN-inspired, not generic dashboard; full screenshot evidence. | Bot10 visual acceptance failed 3/10; Codex title redesign not independently reviewed; Kilo redesign not final QA. | **Open** |
| Ports | `4173` reserved; isolated work `4185+`. | No server touched by Bot5; prior work used `4174`/`4182`–`4188`. | **Maintain discipline** |

---

## 6. Obsolete assumptions and conflict register

| ID | Severity | Verified evidence | Incompatible assumption / impact | Required handling |
|---|---|---|---|---|
| CR-01 | Blocking | Bot6 verdict rejects `262c21a`; Codex `0b8dd33` unverified. | Treat Kilo HEAD or Codex HEAD as an approved baseline. | Obtain new exact-SHA Bot6 `APPROVE` before implementation/integration. |
| CR-02 | Blocking | Codex commit `0b8dd33` deletes `AsciiScene.tsx` and `ascii-art.d.ts`; source grep has zero ASCII wiring. | Frozen "all 22 animations" contract still assumed satisfied by every current candidate. | Bot6/owners decide: restore ASCII layer additively into Codex candidate, or approve explicit contract amendment. Do not delete either visual design. |
| CR-03 | High | Codex `App.tsx` has title/chapters/lessons/challenge only. | Contracts assume Atlas, Learn, Practice, Progress, and `LessonView` remain reachable. | Product decision required before integrating Codex shell. |
| CR-04 | High | Codex tests assert `Progress` button absent; `recordAttempt` still writes. | “Progress persistence preserved” is conflated with “Progress UI preserved.” | Preserve storage/write contract; Bot6 decides whether UI removal is allowed. Never weaken persistence assertions silently. |
| CR-05 | High | Codex expands direct skeletal challenges to all eight regions. | Kilo and older docs say direct entry only works for Skull. | Adopt Codex behavior as candidate improvement after Bot6 E2E; do not discard. |
| CR-06 | Blocking | Bot10 verifies 13 paired muscles; Bot6 scaffold uses 8 mastication muscles; Bot2 handoff proposes mastication; Kilo uses 3 empty-ID lessons; Bot1 profiles use another set. | Any role can proceed using its own muscle set. | Freeze one source-backed 13-muscle scope; regenerate IDs/content/assets/tests from it. |
| CR-07 | High | Bot1 handoff delegates anatomy IDs to Bot2; Bot10 contract gives Bot1 IDs and Bot2 mesh mapping. | Role ownership inversion. | Bot1 owns registry; Bot2 maps meshes; record explicit acknowledgement. |
| CR-08 | High | `src/visual-profiles.ts` imports `THREE`, defines materials/palettes. | Bot1 is metadata-only; Bot4 owns Three.js implementation. | Reauthor as pure metadata keyed by registered IDs/profiles; preserve file until owner replaces it. |
| CR-09 | Blocking | No `public/assets/anatomy/muscular/manifest.json`; Bot4 `muscleAssets` empty. | Viewer can render authoritative selectable muscles. | Bot2 must deliver licensed, segmented meshes/manifest first. Bot7 SVGs are not meshes. |
| CR-10 | High | Bot4 dirty `Viewport.tsx` uses `skeleton-only|muscular-only|combined`. | Contract uses `skeleton|muscular|both`. | Bot4 authors final enum; Kilo consumes; no cross-role overwrite of dirty file. |
| CR-11 | High | Bot9 cache singular skeleton asset; Bot4 contract is multi-asset. | Applying Bot9 diff directly causes key/disposal conflicts. | Generalize cache by asset ID + manifest hash under Bot4 contract; re-measure. |
| CR-12 | Medium | Bot8 has untracked `EffectQuality.ts` and `muscle/anatomyData.ts` beyond its handoff inventory. | Handoff file list treated as complete. | Preserve untracked files; Bot8 declares whether they are deliverables before integration. |
| CR-13 | Blocking | Kilo chapter 2 is enabled but `App.handleChapterSelect` handles only `id === 1`; lessons have empty `structureIds`; scripts added by `6478e05` are one-off codemods. | Kilo branch treated as complete M2 vertical slice. | Kilo owner corrects or withdraws partial chapter in its own worktree; no integration repair by another role. |
| CR-14 | High | Kilo MAIN, Bot8, Bot9, catalog-registry, QA, and historical branches fork pre-M1 at `a4672fb`. | Whole-tree diffs appear to delete M1 modules/tests those agents did not author. | Use commit-level ownership; never whole-branch merge. |
| CR-15 | Medium | Bot9 HEAD advanced to `167c575`; Bot7 to `93fca2c`; Bot4 gained dirty layer props; Bot8 gained untracked files; Bot10 inventory predates Codex. | Older handoff snapshots are current. | Use §3 as refreshed inventory; treat older claims as historical. |
| CR-16 | Medium | Bot10 notes previously said Bot5 handoff missing; this file now exists in Bot10 docs; Bot7/Bot9 handoffs were also corrected earlier. | Index statements treated as permanent. | Bot10 should link this file after review; do not fabricate or delete other handoffs. |
| CR-17 | Medium | `title-skull.webp` is a CC BY-SA 2.1 JP derivative; attribution is uncommitted in `ASSET_MANIFEST.md`. | Treating it as CC0 visual-pack content or dropping attribution. | Preserve attribution; Bot2/Bot10 review asset-manifest placement. |
| CR-18 | Medium | Bot10 visual acceptance rated baseline 3/10 and found generic dashboard screens. | Passing typecheck/build/E2E equals visual acceptance. | Real-browser visual review required for any candidate. |
| CR-19 | Medium | Port `4173` has pre-existing reservation. | Concurrent servers can invalidate E2E results. | Use `4185+` with `--strictPort`; do not disturb `4173`. |
| CR-20 | High | `challenge-engine-worktree` contains mass deletions; MAIN, primary-merge-m1, Bot4, Bot8, Bot9, catalog-registry, learning-experience, milestone-1-usability are dirty. | Cleanup can “fix” intentional work. | No reset/clean/stash/checkout/discard/delete in any worktree. |

---

## 7. Verified file-ownership matrix — eleven workforce agents

Scope: Bot1–Bot10 plus Kilo. Codex is the supervising integrator and is handled as a protected separate workstream. This matrix enforces the existing `M2-OWNERSHIP.md` contract where applicable, but **owner acknowledgement is still pending**; Bot5 is not granting final approval.

Legend: **Owner** = only role allowed to author M2 edits; **Consumer** = read/request only; **Integration** = Bot10 coordinator may apply an accepted reviewed patch; **Frozen/Protected** = no destructive rewrite.

| Path / area | Owner | Consumers / non-owners | Verified current state and rule |
|---|---|---|---|
| `src/data/muscleAnatomy.ts` (new) | Bot1 | Bot2, Bot3, Bot4, Kilo | Not delivered. Must use verified 13-muscle scope and reviewed provenance. |
| `src/data/anatomy.ts` | Bot1, additive muscle merge only | All consume | Skeleton 242 records, `anatomyIds`, legacy FMA mappings frozen. `catalog-registry` has protected dirty edits; do not overwrite. |
| `docs/anatomy/MUSCLE-ID-REGISTRY.md` | Bot1 | Bot2, Bot3, Bot4, Bot6 | Not committed. Blocking handshake artifact. |
| `tests/m2-muscle-catalog.spec.ts` | Bot1 | Bot6 reviews | Not delivered. Count assertions must be scoped, not deleted. |
| `src/visual-profiles.ts` | Bot1 (reauthor required) | Bot4 consumes metadata | Untracked/staged in MAIN; currently imports `THREE` and has no consumer. Protected until owner replacement. |
| `public/assets/anatomy/muscular/**` | Bot2 | Bot4 consumes | Absent. Must include meshes, manifest, hashes, licenses, attribution. |
| `public/assets/visual/**` | Bot2 | Kilo, Bot4, Codex consume | Bot2 SVG pack integrated. Codex uncommitted `ASSET_MANIFEST.md` attribution + `title-skull.webp` are protected pending Bot2/Bot10 review. |
| `src/data/anatomyAssets.ts`, `src/data/manifests/**`, `tests/anatomy-asset-registry.spec.ts` | Bot2 | Integration reviews | Uncommitted in `catalog-registry`; protected. Useful foundation, but not Bot2 M2 muscle manifest. |
| `tests/m2-muscular-assets.spec.ts`, `docs/assets/MUSCULAR-ASSET-MANIFEST.md` | Bot2 | Bot4, Bot6 | Not delivered. |
| `src/data/learningContent.ts` | Bot3 | Bot1 IDs; Kilo content | Additive muscle entries only; no fabricated fallback facts. |
| `src/data/muscularCurriculum.ts` (new) | Bot3 | Kilo consumes | Not delivered. Required fields: lessonId, chapterId 2, objectives, conceptSections, structureIds, practicePrompt, challengeType. |
| `tests/m2-muscular-learning-content.spec.ts` | Bot3 | Bot6 reviews | Not delivered. |
| `src/components/StructureFeedback.tsx/.css`, `tests/learning-content.spec.ts` | Bot3 | Integration reviews | Protected uncommitted WIP in `learning-experience`. |
| `src/components/Viewport.tsx` | Bot4 | All consume; Bot8/Bot9 propose patches | Bot4 owns scene/layers/selection/camera/data attributes. Dirty layer-mode work is protected. Bot9 `cached` prop and Kilo viewer changes are proposals only. |
| `src/components/Viewer*.tsx`, `src/viewer/**` | Bot4 | Bot8 consumes APIs | `assetContract.ts` and empty `muscleAssets.ts` isolated. Bot2 supplies manifest data; Bot4 binds it. |
| Bot4-owned viewer CSS blocks in `src/styles.css` | Bot4 | Kilo owns UI blocks | Marked, non-overlapping edits only; no whole-file rewrite. Codex dirty CSS and Kilo CSS also protected until owner/Bot10 review. |
| `tests/m2-viewer-layers.spec.ts` | Bot4 | Bot6 reviews | Not delivered. Must cover layer toggle, selection, isolate, hide/show, search, camera, `data-*`. |
| `src/effects/**` | Bot8 | Bot4 consumes | Committed effects isolated. Untracked `EffectQuality.ts` and `muscle/anatomyData.ts` protected; Bot8 must declare deliverable status. |
| `effects-preview.html`, `muscle-effects-preview.html`, `vite.effects.config.ts`, `playwright.effects.config.ts`, effect tests/docs | Bot8 | Integration consumes | Isolated; do not merge into app suite without Bot4 acceptance. |
| `tests/m2-effects-ownership.spec.ts` | Bot8 | Bot4, Bot6 | Bot8 owns resource-ownership assertions; effects must never dispose shared anatomy resources. |
| `src/utils/*AssetCache.ts` | Bot9 | Bot4/Kilo decide integration | `skeletonAssetCache.ts` isolated; must be generalized to Bot4 asset IDs before M2. |
| `scripts/measure-performance.mjs`, `measurements/**`, performance docs | Bot9 | All consume | Bot9 owns authoritative harness; measured values only. Branch advanced to `167c575`. |
| `tests/*cache*.spec.ts`, `tests/m2-performance.spec.ts` | Bot9 | Integration reviews | Do not weaken lifecycle assertions. |
| `src/App.tsx` | Kilo by contract; Codex protected candidate edits | Bot4/Bot9 propose patches | **Conflict:** Kilo `262c21a` and Codex `0b8dd33` both own divergent verified designs. No cross-overwrite; Bot6/Bot10 decision required. |
| `src/components/StartScreen.tsx`, `src/components/AsciiScene.tsx`, ASCII assets | Kilo | Bot6 verifies | **Conflict:** Kilo has ASCII; Codex deletes it. Frozen contract pending explicit amendment. |
| `src/components/ChapterGrid.tsx` | Kilo | All consume | Kilo and Codex both have verified changes. Preserve lock semantics and accessibility labels until decision. |
| `src/components/LessonView.tsx` | Kilo | Bot3 supplies data | Kilo owns phase flow; Codex current flow does not mount it. Requires product decision. |
| `src/components/SkullChallenge.tsx` | Kilo for UI/state; Bot4 for 3D scene portions | Bot6 verifies | Codex region/hand improvements and Bot3/Bot9 dirty copies are protected. Preserve `recordAttempt`, keyboard, retry, attribution. |
| Kilo-owned UI/CSS blocks in `src/styles.css` | Kilo | All consume | No bulk rewrite; Bot4 viewer blocks and Codex title/telemetry blocks protected. |
| `tests/m2-lesson-flow.spec.ts` | Kilo | Bot6 reviews | Not delivered. Must preserve direct skeletal entry and M2 Learn→Practice→Challenge→Completion. |
| `public/assets/curriculum/**` | Bot7 | Kilo wires; Bot10 integrates | Skeletal pack integrated; muscular SVGs isolated. Bot7 does not own lesson data or components. |
| `src/progress.ts`, `src/challengeEngine.ts` | Integration only, frozen | All consume | No M2 semantic changes without amendment + Bot6 review. Codex module is unchanged; dirty copies in MAIN/Bot9/other worktrees are protected. |
| `tests/anatomy-identity.spec.ts`, `tests/mesh-resources.spec.ts`, `tests/milestone-1.spec.ts`, `tests/ui-audit.spec.ts`, `tests/skull-challenge.spec.ts`, `tests/interaction.spec.ts`, `tests/smoke.spec.ts` | Integration with Bot6 review | Role owners propose scoped additions | Baseline tests authoritative unless explicit amendment. Codex test changes are protected but must be reviewed for contract relaxation. |
| `docs/integration/**` | Integration coordinator / Bot10 | All consume | Bot10 designated docs package. This handoff is added here; do not overwrite existing untracked reports. |
| Bot6 reports / `M2-BASELINE-VERDICT.md` / `M2-FINAL-QA.md` | Bot6 | All consume | Independent, read-only release gate. |

---

## 8. Dependency boundaries and integration order

### 8.1 Dependency graph

```mermaid
flowchart TD
    M1[master b0b8356<br/>M1 authoritative] --> B10[Bot10 3bf452c<br/>functional baseline of record]

    B2VIS[Bot2 visual pack 3f88282] --> B10
    B7SKEL[Bot7 skeletal curriculum pack] --> B10
    B4VIEW[Bot4 original viewer 03ad80a] --> B10
    B3INTRO[Bot3 Learn intro a085075] --> B10
    KCSS[Kilo CSS-only layer] --> B10

    B10 --> CODEX[Protected Codex candidate 0b8dd33<br/>skeletal regions + title specimen]
    B10 --> KILO[Competing Kilo redesign 262c21a<br/>ASCII + partial chapter]

    G0[Bot6 exact-SHA verdict<br/>MISSING for Codex; REJECT for Kilo] --> CAND
    G1[Contract acknowledgement<br/>PENDING] --> CAND
    SCOPE[Single verified 13-muscle scope<br/>NOT ENCODED] --> B1

    B1[Bot1 IDs/profiles<br/>untracked, non-conformant] --> B2MESH
    B1 --> B3CUR
    B1 --> B4NEW
    B2MESH[Bot2 muscular manifest/meshes<br/>NOT DELIVERED] --> B4NEW
    B3CUR[Bot3 curriculum module<br/>NOT DELIVERED] --> KUI
    B4NEW[Bot4 muscular viewer<br/>isolated + dirty] --> KUI
    B4NEW --> B8MOUNT
    B8[Bot8 effects API<br/>isolated] --> B8MOUNT
    B9[Bot9 cache/harness<br/>isolated] --> B9PATCH

    CODEX --> UIDEC[Start/progress/shell decision]
    KILO --> UIPORT[UI-only reviewed hunks]
    UIDEC --> CAND
    UIPORT --> CAND
    B8MOUNT --> CAND
    B9PATCH --> CAND

    CAND[Bot10 reviewed candidate] --> MEASURE[Bot9 baseline/final comparison]
    MEASURE --> FINALQA[Bot6 final QA]
    FINALQA --> RECORD[Bot10 integration record<br/>no master/main merge, no push]
```

### 8.2 Hard boundaries

1. **No branch is integrated wholesale.** Apply reviewed commits/patches only.
2. **Bot10 `3bf452c` remains the baseline of record** until Bot6 approves an exact replacement SHA.
3. **Codex `0b8dd33` is protected and isolated.** Do not merge it into Bot10 or Kilo; mine it for reviewed UI/skeletal patches after Bot6 verification.
4. **Kilo `262c21a` is a source branch only.** Its ASCII layer and UI polish may be ported hunk-by-hunk; its muscular chapter is rejected.
5. **Bot4 owns `Viewport.tsx`.** Bot8/Bot9/Kilo proposals require Bot4 acceptance.
6. **Bot1 IDs precede Bot2 assets, Bot3 curriculum, Bot4 muscle binding, and Bot6 QA assertions.**
7. **Bot2 assets precede muscle rendering.** Bot7 curriculum SVGs are teaching art, not anatomy meshes.
8. **Bot3 content precedes Kilo route wiring.** No anatomy facts hardcoded into `App.tsx`, `LessonView.tsx`, or CSS.
9. **Effects are opt-in.** Bot8 creates factories; Bot4 mounts and disposes scene resources.
10. **Cache must be asset-aware.** Bot9 runtime plumbing waits for Bot4 contract acceptance and measurement.
11. **Progress and skeleton catalogs are frozen.** Any semantic change requires explicit amendment and Bot6 review.
12. **Port `4173` stays untouched.** Future isolated servers use `4185+` with `--strictPort`.

---

## 9. Contract reconciliation table

| Concern | Authoritative source | Current divergence | Reconciliation action | Owner(s) | Status |
|---|---|---|---|---|---|
| Muscular anatomy scope | `M2-ANATOMY-VERIFICATION.md`: 13 paired muscles, four cuff muscles only | Bot1 set, Bot6 mastication set, Bot2 proposed mastication set, Kilo empty lessons | Freeze the 13-muscle list; amend only with source-backed report; update IDs, content, assets, tests | Bot1, Bot2, Bot3, Bot6, Kilo | **Blocked** |
| Identifier grammar | `M2-CONTRACTS.md` §1.1–1.2 | No committed registry; Bot1/Bot2 ownership inversion | Bot1 publishes `MUSCLE-ID-REGISTRY.md`; all consumers import IDs | Bot1 | **Blocked** |
| Selectable subdivisions | Independent mesh/node required | Bot1 profiles expose selectable abdominal/head subdivisions not in verified scope | Revert to parent IDs unless Bot2 supplies distinct meshes | Bot1, Bot2, Bot4 | **Blocked** |
| Asset manifest | `M2-CONTRACTS.md` §2 | No muscular manifest; Bot4 registry empty | Bot2 delivers licensed meshes + manifest + hashes; Bot4 binds via catalog | Bot2, Bot4 | **Blocked** |
| Visual profiles | Metadata only, keyed by `visualProfileId` | Bot1 file imports `THREE`, defines palettes/materials | Reauthor as pure metadata; Bot4 implements materials | Bot1, Bot4 | **Blocked** |
| Curriculum contract | `M2-CONTRACTS.md` §3 | Bot3 module absent; Kilo `muscle-upper/lower/core` have empty `structureIds` | Bot3 delivers source-linked curriculum keyed by Bot1 IDs; Kilo consumes | Bot3, Kilo | **Blocked** |
| Viewer interface | `layer: 'skeleton'|'muscular'|'both'` + four `data-*` | Bot4 dirty enum differs; no committed M2 data attributes | Bot4 authors final enum/attributes; Kilo consumes; preserve Codex skeletal data attributes | Bot4, Kilo | **Blocked** |
| Effects lifecycle | One clock; effects own only created resources | Bot8 isolated; untracked quality/claim files not declared | Bot8 declares deliverables; Bot4 explicitly accepts mount points | Bot8, Bot4 | **Isolated** |
| Performance | Measured baseline/final; no estimates | Bot9 cache single-asset; first-entry regression | Generalize cache; re-measure on approved baseline/candidate | Bot9, Bot4, Bot6 | **Wait** |
| Start screen | 22 ASCII animations preserved; single Start | Codex removes ASCII but keeps one Start; Kilo preserves ASCII but is rejected | Bot6 decision or explicit amendment; consider additive coexistence | Bot6, Kilo, Codex | **Decision required** |
| Progress | Storage/write semantics frozen; UI not explicitly frozen in source contract | Codex writes preserved, Progress UI removed and tests changed | Bot6 decides whether UI removal is contract-compatible; storage assertions remain | Bot6, integration | **Decision required** |
| Skeletal UI | Direct identification retained | Codex improves coverage to all regions; Kilo only Skull | Preserve Codex region implementation as candidate evidence; verify E2E | Bot6, Kilo | **Candidate improvement** |
| Visual identity | Not a generic dashboard; ASTRAL CHAIN-inspired | Bot10 3/10; Codex title unreviewed; Kilo unreviewed | Real-browser visual review of exact candidate SHA | Visual reviewer, Bot6 | **Open** |
| Ports | `4173` reserved | Prior servers used multiple ports | Use `4185+` for isolated verification | All | **Proceed** |

---

## 10. Assignments: proceed immediately versus wait

| Agent | Immediate status | Allowed now | Must wait for |
|---|---|---|---|
| Bot1 | **Wait for implementation; proceed with preparation** | Read verified anatomy report; draft pure metadata from the 13-muscle scope; acknowledge ownership | Bot6 exact baseline; Bot2/Bot3/Bot4 ID consumer agreement |
| Bot2 | **Mixed** | Continue isolated catalog-registry audit/tests; protect dirty WIP; inspect candidate muscle sources for segmentation/licensing | Bot1 registered IDs before any muscle catalog/manifest import |
| Bot3 | **Wait for implementation; proceed with content preparation** | Draft source-linked curriculum from verified 13-muscle report in own worktree | Bot1 IDs/profiles; approved baseline |
| Bot4 | **Wait** | Preserve dirty `Viewport.tsx`; review/propose layer enum; consume Bot8 API docs | Bot1 IDs, Bot2 manifest, Bot6 baseline, then author final viewer patch |
| Bot5 | **Proceed** | Read-only monitoring, conflict register, coordination docs | Nothing; no implementation authority |
| Bot6 | **Proceed immediately** | Independent read-only re-verification of Codex `0b8dd33` and an exact-SHA `APPROVE`/`REJECT`; decide Start/progress conflict | Final QA waits for integrated candidate SHA |
| Bot7 | **Wait for wiring** | Preserve clean branch and muscular SVGs; provide asset mapping guidance | Kilo/Bot10 UI owner decision and curriculum IDs |
| Bot8 | **Proceed in isolation only** | Declare status of untracked `EffectQuality.ts`/`anatomyData.ts`; refine pure effects in own worktree | Bot4 explicit mount acceptance before app integration |
| Bot9 | **Proceed with measurement prep** | Preserve branch/worktree; prepare keyed-cache design; measure approved baseline with harness | Bot4 contract acceptance and final candidate before final numbers |
| Bot10 | **Proceed with coordination only** | Link/record this handoff; preserve `3bf452c` and all untracked docs; prepare destructiveness template | Bot6 verdict, contract acknowledgement, role outputs before integration |
| Kilo | **Proceed in own branch only** | Correct or withdraw the rejected chapter-2 work; preserve ASCII implementation pending decision | New Bot6 baseline verdict before any UI-only port into Bot10 |
| **Codex — supervisor** | **Proceed with protection/verification** | Preserve branch and dirty WebP/title work; request Bot6 verdict; choose reviewed hunks later | No wholesale merge, no push, no primary-branch merge without explicit authorization |

**Blocked for everyone:** merging into `master`/`main`, pushing, creating new role worktrees from unapproved SHAs, resetting/cleaning/stashing/discarding any worktree, deleting reserved pool worktrees, touching port `4173`, and resolving conflicts by deleting tests or uncommitted files.

---

## 11. Bot10 coordination record

This document is written into Bot10's designated `docs/integration/` package so Bot10 remains the coordination hub. Bot10 should treat it as an addendum to `INTEGRATION-STATUS-MATRIX.md`, `RECOMMENDED-NEXT-ACTIONS.md`, and `HANDOFF-DOCUMENT-INDEX.md` after review.

Corrections to earlier Bot10 snapshots **[VERIFIED]**:

- A new Codex worktree/branch exists: `codex/an-atomized-p0` @ `0b8dd33`; it was absent from the earlier inventory.
- Bot9 HEAD advanced from `2a61181` to `167c575`; worktree is detached at `167c575`.
- Bot7 HEAD advanced to `93fca2c` with the handoff commit.
- Bot4 `Viewport.tsx` is now dirty with layer-mode props.
- Bot8 has untracked `EffectQuality.ts` and `muscle/anatomyData.ts` beyond the handoff file list.
- Bot10's "BOT5-HANDOFF.md not found" note is superseded by this persistent file.
- Codex's title/Start-screen architecture is a new competing front distinct from Kilo `262c21a`.

Bot10 must not:

- merge Codex or Kilo wholesale into `3bf452c`;
- overwrite Codex uncommitted `title-skull.webp`/manifest changes;
- overwrite Kilo's ASCII implementation while the Start-screen decision is open;
- modify any other role's worktree to "fix" its conflicts;
- push or merge into `master`/`main`.

---

## 12. Explicit protection manifest

The following are protected from reset, clean, stash, checkout, overwrite, deletion, or destructive conflict resolution:

1. **Codex improvements**: branch `codex/an-atomized-p0`, commits `936fd4d` and `0b8dd33`, and all nine uncommitted entries in §2.3, especially `public/assets/visual/title-skull.webp` and its attribution.
2. **Codex skeletal foundation**: `src/data/skeletalLessons.ts`, `src/data/skullChallenge.ts`, region challenge behavior, `tests/skeletal-regions.spec.ts`, hand-scoped previews, and `data-hand` / `data-visible-region-count`.
3. **Skeletal foundation**: BodyParts3D 3.0 skeleton asset, 242-structure catalog, manifests, licenses, attribution, legacy `anatomyIds`, FMA mappings, `tests/anatomy-identity.spec.ts`, and `tests/mesh-resources.spec.ts`.
4. **Start screen**: Kilo `AsciiScene.tsx` with 22 animations, Bot6's exact evidence, the single Start action, Codex's title specimen and telemetry, and all related CSS. No side may be deleted to resolve the conflict.
5. **Progress persistence**: `src/progress.ts`, `src/challengeEngine.ts`, storage key `an-atomized-progress`, 0–1 accuracy, total `durationMs`, seconds display, guarded migration, `recordAttempt` call sites, and persistence tests.
6. **Baseline refs**: local `master` @ `b0b8356` and Bot10 `3bf452c`.
7. **Reserved pool worktrees** `bright-phosphorus` and `factual-quicksand` @ `9db6400`.
8. **All unrelated uncommitted work** in every worktree listed in §3, including mass deletions in `challenge-engine-worktree` and dirty state in MAIN, `primary-merge-m1`, Bot4, Bot8, Bot9, catalog-registry, learning-experience, milestone-1-usability, integration-p0b, qa, and visual-astral-overhaul.
9. **Port `4173`** and any pre-existing server listener.

---

## 13. Bot5 final coordination verdict

**Do not begin M2 integration or cross-role implementation from any current HEAD.** The repository now contains two protected candidate fronts — Codex `0b8dd33` and Kilo `262c21a` — plus a preserved Bot10 baseline `3bf452c`. Codex contributes a genuinely improved skeletal challenge and a new title composition; Kilo contributes the contracted ASCII Start screen and UI polish. They are incompatible at the app-shell level and must not be merged wholesale.

The next safe actions are:

1. Bot6 issues an exact-SHA verdict on Codex `0b8dd33` (or another explicitly named candidate), including Start-screen and 22-animation evidence.
2. Owners decide whether the 22-animation contract is amended or restored additively.
3. Owners acknowledge `M2-OWNERSHIP.md`, `M2-CONTRACTS.md`, `M2-DEPENDENCIES.md`, `M2-ACCEPTANCE.md`, and the verified 13-muscle anatomy scope.
4. Bot1 publishes IDs; Bot2 delivers assets; Bot3 delivers curriculum; Bot4 binds viewer; Kilo wires UI; Bot8/Bot9 patches are accepted only by owning roles.
5. Bot10 integrates reviewed hunks one commit at a time and records a destructiveness report.
6. Bot6 issues final QA. No push. No merge into `master`/`main` without explicit authorization.

Bot5 made no implementation edits, commits, branch switches, merges, pushes, resets, cleans, stashes, deletes, worktree creations, or port changes.
