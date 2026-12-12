# Conflict map and recommended integration sequence (Bot 5)

Scope: `master` @ `b0b8356` is authoritative. Commit-level ownership is in `OWNERSHIP.md`.
Read-only analysis; no source, test, config, package file, branch or commit was changed.

## Semantic conflict clusters

### 1. Title and primary entry (`src/App.tsx`, `src/components/StartScreen.tsx`, `tests/ui-audit.spec.ts`)
- `master`: one primary `Start` button with `aria-label="Start"` → `chapter-grid`; no `Challenge` tab, no
  `Primary navigation`, no `Atlas reference` button on the title screen. `tests/ui-audit.spec.ts` asserts all of this.
- Kilo `2740826`/`77332e7`: live title has one renamed `Begin Learning` button → `chapter-grid`, plus a two-button
  `main-nav` (`Atlas`/`Progress`) and the skill-style title treatment. Its `tests/ui-audit.spec.ts` is stale and still
  expects `Open Atlas`, three nav buttons and a `Challenge` tab; the two-entry title exists only in the committed
  backups `src/App.tsx.pre-*.bak` (also present on master). `StartScreen.tsx` duplicates the title screen and is
  never wired in.
- `77332e7` also changes `ChapterGrid` back-button `aria-label` from `Back to title` to `Back`, and drops the
  `quickNav` prop; both are asserted/used by `master`.
- **Decision:** keep master's single primary entry and `aria-label`s; port Kilo title/panel CSS onto the existing
  title markup instead of replacing the navigation model. Use `StartScreen.tsx` only if it is actually rendered.

### 2. Skull Challenge entry path (`src/App.tsx`, `src/components/LessonView.tsx`, `tests/milestone-1.spec.ts`)
- `master`: `openLesson()` sets `phase='challenge'` for the `skull` lesson; Skull Challenge is rendered only from
  `view === 'lesson'` via lesson route. `tests/milestone-1.spec.ts` `openLesson(..., 'Skull')` deliberately skips
  Learn/Practice and expects `Name this bone`; `tests/ui-audit.spec.ts` asserts "reachable only through the lesson route".
- Bot3 `cd38465` makes skull open in `learn`; `968f6ff` renders `<SkullChallenge autoStart ... />` inside the lesson
  view when `phase !== 'learn'`, returning to learn on exit. Generic lessons still walk
  Learn → Practice → Challenge → Completion (`LessonView.tsx`).
- Kilo `95277a7` introduces a separate `view === 'skull-challenge'` branch with no setter (dead path), removes
  `autoStart`, and passes `lessonId`/`structureIds` instead of master's `quickNav`.
- **Decision:** choose exactly one entry path — the lesson route. Either (a) keep master's direct-to-challenge Skull
  behavior (lowest risk, no test changes), or (b) adopt Bot3's learn-first behavior and update
  `tests/milestone-1.spec.ts` for the Skull case. Never keep Kilo's standalone view alongside the lesson route.

### 3. Viewer and CSS (`src/components/Viewport.tsx`, `src/styles.css`)
- Bot4 `03ad80a`: adds `ScannerRig`, replaces `.atrium-environment` with `.scan-environment`, changes status text to
  `ISOLATION LOCK` / `SCAN LOCK`, adds fog and new lights.
- Kilo `77332e7`: moves highlight computation, adds `depthTest`/`DoubleSide` for highlights and `rotateSpeed` spin.
  `77332e7`/`95277a7` rewrite `styles.css` (+97/−2372 then +255 lines) and delete milestone-1 selectors.
- `master` `tests/ui-audit.spec.ts` asserts `.atrium-environment` exists with `pointer-events: none`.
- **Decision:** take Bot4's viewer as the base; port only Kilo's non-overlapping highlight-depth fix afterwards.
  Preserve `.atrium-environment` as a compatibility class (or update that single assertion deliberately) and retain
  all `.progress-view`, `.future-state`, `.lesson-phase-*`, `.generic-challenge-session`, `.structure-feedback*`
  rules from `master`.

### 4. Progress persistence and milestone-1 system
- `master` owns `src/progress.ts`, `src/challengeEngine.ts`, `src/data/learningContent.ts`,
  `src/components/StructureFeedback.{tsx,css}`, `tests/progress-contract.spec.ts`,
  `tests/progress-persistence.spec.ts`, `tests/challenge-engine.spec.ts`, `tests/learning-content.spec.ts`,
  `tests/milestone-1.spec.ts`, `MILESTONE-1-HANDOFF.md`, `playwright.milestone1.config.ts`.
  SkullChallenge and LessonView call `recordAttempt`; progress survives reload.
- The Kilo and Bot2 branch trees lack all of these files (forked at `a4672fb`); the Kilo CSS deletes their styles;
  Bot9 and the main checkout contain untracked `progress.ts`/`challengeEngine.ts` copies with different blob hashes.
- **Decision:** never replace master's persistence modules. Do not merge Bot9's full tree; cherry-pick only its
  SkullChallenge syntax repair if the Kilo challenge component is retained.

### 5. Test drift
- `tests/smoke.spec.ts`: only `master` (`b0b8356`) sets `test.setTimeout(90000)`. Bot4, Bot7 and Bot3 branch diffs
  show that line being removed purely because they forked at `e3a98a8`.
- `tests/ui-audit.spec.ts`: master's expectations conflict with the overnight tree; Bot6's local edit
  (`2612d94`) is uncommitted and matches neither ref. Treat master's committed version as the baseline and make any
  expectation change explicit in the integration commit.

## Recommended sequence

| Step | Action | Conflict guidance |
|---|---|---|
| 0 | Start from `master` @ `b0b8356`. Record that milestone-1 modules/tests exist. | No source edits outside the integration branch. |
| 1 | Cherry-pick `3f88282` (Bot2 assets). | Should apply cleanly; verify no `src/` file is carried along. |
| 2 | Cherry-pick `1637e5c` then `115986f` (Bot7 assets/handoff). | Order matters: `115986f` edits `USAGE.md`, `curriculum-icons.svg`, `preview.*` from `1637e5c`. |
| 3 | Add Bot8 audit doc; optionally the untracked performance docs. | Docs only; keep out of `src/`. |
| 4 | Cherry-pick `03ad80a` (Bot4 viewer). | Keep master's 90s smoke timeout; merge `.scan-*` blocks into master's stylesheet without deleting milestone-1 rules; handle `.atrium-environment` assertion (dual class or intentional test update). |
| 5 | Cherry-pick `0da9813`, `cd38465`, `968f6ff` (Bot3). | Apply to master's `App.tsx`/`LessonView.tsx`, preserving `progressButton`, `quickNav`, `Suspense` and the single lesson route. Resolve the Skull phase decision from cluster 2; update `milestone-1.spec.ts` only if choosing learn-first. |
| 6 | Do **not** cherry-pick `2740826` — its title fix is already satisfied by master. Port `77332e7` manually, then selectively port `95277a7` CSS. | Keep master's `View` union, `progress` view, tab-free nav, `Start` button/aria-label, `quickNav` props, lazy `LessonView` and milestone-1 CSS. Drop `view === 'skull-challenge'` and `StartScreen.tsx` unless wired. Take Kilo's SkullChallenge only with step 7 applied and with `recordAttempt`/`quickNav` intact. |
| 7 | If Kilo's SkullChallenge rewrite is kept, apply Bot9's uncommitted patch (fixes the stray `$`, unclosed `section`/`div`, malformed stage marker and final brace). | Discard Bot9's untracked `progress.ts`/`challengeEngine.ts`; do not merge Bot9's detached `95277a7` tree. Re-parse/typecheck the file (0 diagnostics expected). |
| 8 | Verify with master's committed tests: `milestone-1`, `progress-contract`, `progress-persistence`, `challenge-engine`, `learning-content`, `skull-challenge`, `ui-audit`, `smoke`, `interaction`, `mesh-resources`, `anatomy-identity`. | Assert: Progress records/survives reload, Learn → Practice → Challenge → Completion still works for generic lessons, exactly one Skull Challenge entry via lesson route, one primary title action. |

## Explicit don'ts

- Don't cherry-pick `b0b8356..95277a7` or `b0b8356..3f88282` as a patch: those diffs contain fork-era deletions.
- Don't copy Bot1's `src/visual-profiles.ts` in as-is (missing `three` import, zero consumers), and don't adopt
  Bot9's untracked persistence files.
- Don't use Bot6's uncommitted `tests/ui-audit.spec.ts` edit as an integration source.
- Don't run or restart dev servers on ports 4173/4174 as part of conflict resolution; this analysis did not.
