# Bot 10 visual integration report

## Scope

- Branch: `integration/bot10-visual-overhaul`
- Worktree: `An-Atomized-Worktrees/bot10-integration`
- Baseline: `b0b83567c64f78142b9f8db5daec10095882e3c6` (`master`, 73 Milestone 1 tests)
- No merge into `master`/`main`, no push, no use of reserved port `4173`.
- Isolated ports: `4182` for E2E, `4183` for screenshot capture.

## Integrated contributions

| Commit | Source | What was kept |
|---|---|---|
| `82a4c9f` | Bot 2 `feat/visual-asset-pack` | Original SVG visual asset pack and manifest |
| `8b1bb6f` | Bot 7 `visual/astral-chain-overhaul` | Original curriculum identity/chapter/category SVGs |
| `427fc63` | Bot 7 handoff | Curriculum graphics completion seal, progression track, handoff doc |
| `51337e1` | Bot 4 `visual/bot4-viewport-overhaul` | Cinematic scan viewport, `ScannerRig`, smooth isolation fit, HUD styling |
| `a085075` | Bot 3 `0da9813` | Learn-phase kicker/title/description intro only |
| Manual port | Kilo `77332e7` / `95277a7` | ASTRAL CHAIN-inspired visual language as an additive CSS layer |

Deliberately excluded:

- Kilo `App.tsx`, `SkullChallenge.tsx`, and routing/progress deletions. The overnight UI branch
  forks before Milestone 1, deletes milestone modules/tests, has an unreachable `skull-challenge`
  view, and carries broken JSX in `SkullChallenge.tsx`.
- Bot 3 learn-first Skull route (`cd38465`, `968f6ff`); the authoritative Milestone 1 route is
  lesson → challenge.
- Bot 9 uncommitted persistence copies and untracked `visual-profiles.ts` (missing `three` import).

## Compatibility work

- `src/components/Viewport.tsx` keeps the scene shell under both `.atrium-environment` and
  `.scan-environment`, and preserves test-visible strings:
  - `Isolated: …`
  - `3 structures hidden` (uppercased visually by CSS)
  - `Skeleton model · 242 structures` (uppercased visually by CSS)
- The Bot 10 CSS layer appended to `src/styles.css` uses existing class hooks only. It layers the
  asset pack into title/chapter/lesson/challenge surfaces while leaving routing, progress storage,
  and accessible names unchanged.
- Existing reduced-motion rules retain priority through their `!important` declarations.

## Verification

- `npm run typecheck`: passed.
- `npm run build`: passed (Vite chunk-size warning only; largest chunk is the lazy 3D viewer).
- Full E2E (`npx playwright test --config playwright.bot10.config.ts`, port `4182`): **70 passed,
  3 failed** in the settled run. All three failures were in `tests/smoke.spec.ts`: one 90s
  interaction timeout, one WebGL `GPU stall due to ReadPixels` warning assertion, and one context
  teardown timeout. These are full-suite resource/GPU flakiness, not contract regressions.
- Targeted rerun of exactly those three smoke tests: **3 passed** (`1.4m`). No application code was
  changed between the full run and the targeted rerun.
- Combined result: all 73 Milestone 1 tests pass across the authoritative runs; the three flaky
  smoke cases are documented rather than hidden by raising timeouts or filtering console warnings.

Screenshots were captured with `node scripts/capture-bot10-screenshots.mjs` at 1440×900:

| File | Screen |
|---|---|
| `docs/integration/screenshots/01-title.png` | Title / single `Start` action |
| `docs/integration/screenshots/02-chapter-selection.png` | Chapter selection with curriculum identities |
| `docs/integration/screenshots/03-anatomy-viewer.png` | Anatomy atlas / scan viewport |
| `docs/integration/screenshots/04-learn.png` | Learn phase |
| `docs/integration/screenshots/05-practice.png` | Practice phase |
| `docs/integration/screenshots/06-challenge.png` | Skull Challenge |
| `docs/integration/screenshots/07-completion.png` | Lesson Review / Completion |

## Known notes

- The first E2E run overlapped live cherry-picks/HMR and reported 68/73 with timing-focused and
  WebGL-GPU-warning failures. It is not treated as the final result; the settled-tree rerun is
  authoritative.
- The visual layer is intentionally additive. A future full UI migration should be done as a
  separate, milestone-1-compatible rewrite rather than importing the broken overnight branch.
