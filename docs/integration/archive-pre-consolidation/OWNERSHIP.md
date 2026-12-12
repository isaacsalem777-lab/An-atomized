# Ownership map — AN-ATOMIZED integration (Bot 5 / Conflict Prevention)

Baseline: `master` @ `b0b8356` (`b0b83567c64f78142b9f8db5daec10095882e3c6`), which already contains the
Milestone 1 foundation (`e63c494` merge of `e3a98a8`) and `b0b8356` "raise smoke catalog timeout to 90s".
Integration worktree: `integration/bot10-visual-overhaul` @ `b0b8356`.
This is read-only analysis. No `src/`, `tests/`, config, package file, branch, commit, or dev server was touched.

## Full SHAs

| Ref | SHA |
|---|---|
| master / integration baseline | `b0b83567c64f78142b9f8db5daec10095882e3c6` (`b0b8356`) |
| Milestone 1 integration | `e3a98a8` / merge `e63c494` |
| Kilo UI | `2740826`, `77332e7`, `95277a7` (`95277a77ba6cff755c9b28a0ad131ee38f39fc66`) |
| Bot4 viewer | `03ad80a6e7b1617cefa2ebb268b6ba0bf0e5a811` |
| Bot7 assets | `1637e5c`, `115986f6815b7a22e4e8b788c40a05db020b060c` |
| Bot2 assets | `3f88282f38c600be7ae8d2749a509b09e52afe46` |
| Bot3 learning | `0da9813`, `cd38465`, `968f6ff11dd00dcfbe0fb7788f2061b3227c1266` |

## Fork topology — branch-wide diffs are misleading

- `a4672fb` is the merge base of `master` with the Kilo UI branch and Bot2. Milestone 1 files
  (`src/progress.ts`, `src/challengeEngine.ts`, `src/data/learningContent.ts`, `tests/milestone-1.spec.ts`,
  `tests/progress-*.spec.ts`, `tests/challenge-engine.spec.ts`, `tests/learning-content.spec.ts`,
  `MILESTONE-1-HANDOFF.md`, `playwright.milestone1.config.ts`) exist on `master` but **not in those branch trees**.
- `e3a98a8` is the merge base of `master` with Bot4, Bot7 and Bot3. Those trees contain Milestone 1
  files but lack only `b0b8356`'s `test.setTimeout(90000)` in `tests/smoke.spec.ts`.
- Consequently `git diff b0b8356..95277a7` shows ~23 deletions/rewrites that the listed commits never made.
  Cherry-pick **commits**, never the branch trees or full branch diffs.

## Commit-level file ownership

| Bot / source | Commits | Files actually changed by those commits | Overlap with master |
|---|---|---|---|
| Kilo primary UI (`autonomous/overnight-2026-11-22`) | `2740826`, `77332e7`, `95277a7` | `src/App.tsx` (`2740826`, `77332e7`); `src/components/ChapterGrid.tsx`, `src/components/SkullChallenge.tsx`, `src/components/StartScreen.tsx` (new), `src/components/Viewport.tsx`, `src/styles.css` (`77332e7`); `src/styles.css` again (`95277a7`, +255 lines) | Five overlap master-owned baseline files; `StartScreen.tsx` is new. No test file is touched by these commits |
| Bot4 viewer (`visual/bot4-viewport-overhaul`) | `03ad80a` | `src/components/Viewport.tsx`, `src/styles.css`, `docs/visual-overhaul/{before-atlas,after-atlas,after-selected,after-isolated}.png` | Contested by Kilo UI (`Viewport.tsx`, `styles.css`) and by master's `.atrium-environment` assertion in `tests/ui-audit.spec.ts` |
| Bot7 curriculum graphics (`visual/curriculum-assets-bot7`) | `1637e5c`, `115986f` | `public/assets/curriculum/*` (SVG/PNG/`USAGE.md`); `CURRICULUM_ASSETS_HANDOFF.md` (`115986f`) | Additive; no source or test files |
| Bot2 visual asset pack (`feat/visual-asset-pack`) | `3f88282` | `public/assets/visual/ASSET_MANIFEST.md` + 6 SVG in `backgrounds/`, `overlays/`, `panels/`, `textures/` | Additive; the commit itself touches no source/test file |
| Bot3 learning experience (`kilo-learn-phase`) | `0da9813`, `cd38465`, `968f6ff` | `src/components/LessonView.tsx` (3 added lines); `src/App.tsx` (`cd38465`, `968f6ff`) | Small textual overlap, large semantic conflict with master's Skull lesson flow |
| Bot1 anatomy visual profiles | none (untracked file in main checkout only) | `src/visual-profiles.ts` | Not in any commit/branch; no consumer in any ref; uses `THREE.Side` / `THREE.FrontSide` with no `three` import |
| Bot8 report | none (untracked in main checkout) | `Bot8_THREE_JS_RESOURCE_LIFECYCLE_AUDIT.md` | Docs only; conclusion is "NO source code modifications required" |
| Bot9 performance | worktree detached at `95277a7` | Uncommitted: `src/components/SkullChallenge.tsx` (9+/10- syntax repair), `src/styles.css` line-ending warning only. Untracked: `src/progress.ts`, `src/challengeEngine.ts` | Built on the Kilo tree, so it lacks Milestone 1 files/tests; its untracked module copies have different blob hashes than master (`progress.ts` `765ef76` vs `c276fb3`; `challengeEngine.ts` `105e11af` vs `68c533e`) |
| Bot6 verification (this agent) | none | Findings only; `tests/ui-audit.spec.ts` is also locally modified in the main checkout (blob `2612d94`, different from both master `eee5725` and overnight HEAD `c8db439`) | Uncommitted local edit; not an authoritative integration source |

## Contested files

| File | Owners / claimants | Assessment |
|---|---|---|
| `src/App.tsx` | master; Kilo `2740826`/`77332e7`; Bot3 `cd38465`/`968f6ff` | High. Competing title entry, nav model, phase routing and `skull-challenge` view |
| `src/components/LessonView.tsx` | master; Bot3 `0da9813` | Low textual conflict (3 lines), semantic dependency on `App.tsx` phase decision |
| `src/components/Viewport.tsx` | master; Bot4 `03ad80a`; Kilo `77332e7` | High. Scanner rig / `scan-environment` vs Kilo highlight & spin changes |
| `src/styles.css` | master; Bot4 `03ad80a`; Kilo `77332e7` + `95277a7` | Highest. Kilo's rewrite removes `.future-state`, `.lesson-phase-*`, `.generic-challenge-session`; Bot4 replaces `.atrium-*` with `.scan-*` |
| `src/components/SkullChallenge.tsx` | master; Kilo `77332e7` (broken); Bot9 uncommitted repair | High. Kilo version drops `quickNav` prop used by master's `App.tsx` |
| `src/components/ChapterGrid.tsx` | master; Kilo `77332e7` | Medium. Kilo drops `quickNav` prop and the `aria-label="Back to title"` used by master tests |
| `tests/smoke.spec.ts` | master `b0b8356` only (90s timeout) | No listed commit changes it; all other branch trees show the older timeout. Do not let a branch tree revert it |
| `tests/ui-audit.spec.ts` | master; Kilo tree (inherited divergence); Bot6 uncommitted edit | High. Master asserts one primary Start action, no Challenge tab, `.atrium-environment`; overnight tree asserts Open Atlas/Challenge tab and old progress copy |
| `tests/milestone-1.spec.ts`, `tests/progress-contract.spec.ts`, `tests/progress-persistence.spec.ts`, `tests/challenge-engine.spec.ts`, `tests/learning-content.spec.ts` | master only | Absent from Kilo/Bot2 trees; no listed commit deletes them. Master also has `tests/anatomy-identity.spec.ts`, `mesh-resources.spec.ts`, `interaction.spec.ts`, `skull-challenge.spec.ts` |
| `src/progress.ts`, `src/challengeEngine.ts` | master; untracked copies in main checkout and Bot9 worktree | Master blobs are authoritative; untracked copies differ and are not cherry-pickable |

## Additive and safe to cherry-pick onto `master`

1. `3f88282` — `public/assets/visual/**` only (no component imports, no dependencies).
2. `1637e5c` then `115986f` — `public/assets/curriculum/**` plus handoff doc; no UI wiring, no source changes.
3. `docs/visual-overhaul/*.png` from `03ad80a` (screenshots only; keep the source hunks for step 4).
4. `Bot8_THREE_JS_RESOURCE_LIFECYCLE_AUDIT.md` (docs only; explicitly recommends no source change).
5. Optionally `PERFORMANCE_ANALYSIS.md` / `VERIFICATION_PASS2.md` (untracked docs in the main checkout).

## Broken or incomplete artifacts (verified)

- `src/components/SkullChallenge.tsx` at `77332e7` **and** `95277a7`: TypeScript parser reports **22 syntax
  diagnostics** (first `TS1382` at line 450 — stray `$` inside JSX; `TS17008` unclosed `section` at 468 and `div`
  at 332; further errors at 564–575). The same file at `master` parses with 0 diagnostics. The Bot9 worktree's
  uncommitted patch makes it parse with 0 diagnostics.
- `src/components/StartScreen.tsx` (`77332e7`) is never imported or rendered at `95277a7` (orphan component).
- `95277a7:src/App.tsx` declares `view === 'skull-challenge'` and a `View` member, but no code calls
  `setView('skull-challenge')` — dead/duplicate challenge path.
- Master's `App.tsx` passes `quickNav` to `ChapterGrid` and `SkullChallenge`; the Kilo versions of both
  components drop that prop from their `Props` types.
- `77332e7` deletes milestone-1 CSS selectors (`.future-state`, `.lesson-phase-*`, `.generic-challenge-session`).
- Kilo branch tree lacks the Milestone 1 modules/tests; its `tests/ui-audit.spec.ts` expects `Open Atlas`, three
  primary-nav buttons, a `Challenge` tab and "Progress tracking is not available yet" — none of which match its own
  committed `src/App.tsx` (single `Begin Learning` title button, two nav buttons). The two-entry title version
  survives only in committed backup files `src/App.tsx.pre-navigation-fix.bak` and `src/App.tsx.pre-repair.bak`,
  which also exist on `master` and must not be treated as live source.
- `src/visual-profiles.ts` (Bot1) has no `import` of `THREE` and no consumer in any ref.
- Bot9's untracked `src/progress.ts` / `src/challengeEngine.ts` are byte-different from master's; do not use them
  to replace the persistence layer.

See `CONFLICT-MAP.md` for decisions and the recommended integration order.
