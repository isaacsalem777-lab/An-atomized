# Kilo full-UI redesign milestone — coordination guardrails

Status: **setup only**. No Kilo work was cherry-picked, merged, rebased, reset, or integrated.
No Kilo reserved-pool filesystem was accessed. No primary branch was changed and no push occurred.

## 1. Preserved functional baseline

`integration/bot10-visual-overhaul` remains the functional baseline:

- Worktree: `research-inputs/worktrees/bot10-integration`
- Branch: `integration/bot10-visual-overhaul`
- HEAD: `3bf452c047c693cdff32474c97a4e0e9e70b7ba1`
- Acceptance history: typecheck/build pass; Milestone 1 suite functionally passes across authoritative runs; visual acceptance failed and was recorded in `VISUAL-ACCEPTANCE.md`.

This branch is not to be modified by Kilo's redesign implementation. It is the comparison and rollback baseline.

## 2. Kilo worktree/branch confirmation

### Verified designated worktree

| Field | Verified value |
|---|---|
| Absolute path | `checkout/-Kilo-Learn` |
| Branch | `kilo-learn-phase` |
| HEAD | `968f6ff11dd00dcfbe0fb7788f2061b3227c1266` |
| Working-tree status | **Clean** — 0 tracked modifications, 0 untracked entries |
| Separation | Not MAIN, not `bot10-integration`, not `catalog-registry` |

Evidence: the worktree is registered in the shared repo metadata at `.git/worktrees/An-Atomized-Kilo-Learn`; its `HEAD` file resolves to `refs/heads/kilo-learn-phase`; `kilo-learn-phase` exists in `refs/heads`; and `git status --porcelain=v1 --untracked-files=all` returned zero entries. It was not modified by this coordination pass.

### Other Kilo-related paths, not designated

| Location | Branch / HEAD | Why it is not the verified designation |
|---|---|---|
| `checkout/` | `autonomous/overnight-2026-11-22` @ `8f3ffbe` | This is the main checkout and is dirty (22 entries). Explicitly excluded. |
| `local-user/.local/share/kilo/worktree-pool/an-atomized-2eca2b3f2062/bright-phosphorus` | detached @ `9db6400` | Kilo pool metadata only; prior coordination records treat the pool as reserved and metadata-only, with no named branch. |
| `local-user/.local/share/kilo/worktree-pool/dist-4c5892a4917e/factual-quicksand` | detached @ `9db6400` | Different pool id (`dist-...`); not selected as the AN-ATOMIZED designation. |

This is the path to report to Kilo before implementation begins. Do not create a replacement worktree or modify this one unless Kilo explicitly chooses to do so. Divergence check: merge-base with the functional baseline is `e3a98a8`; the Kilo branch has 3 unique commits (`0da9813`, `cd38465`, `968f6ff`) and the baseline has 8 unique commits. Starting the redesign directly on `968f6ff` would inherit the old learn-first Skull route; start/rebase from `3bf452c` or declare that decision explicitly.

Required handoff before integration starts:

1. Confirm Kilo will use `An-Atomized-Kilo-Learn` / `kilo-learn-phase`, or name a different existing worktree.
2. State the intended base for the redesign. The functional baseline is `3bf452c`; the current `968f6ff` tip is older and forks before the authoritative Milestone 1 baseline.
3. Provide the exact SHA/diffstat when the redesign is ready for review.

## 3. Ownership boundaries

| Owner | Scope | Rule for Kilo redesign |
|---|---|---|
| Bot4 | `src/components/Viewport.tsx`; viewer CSS in `src/styles.css` roughly lines 316–537 (`.viewport*`, `.model-stage`, `.atrium-environment`, `.scan-*`, `.three-stage canvas`, captions/footer); `docs/visual-overhaul/*` | **Read-only for Kilo unless Bot4 reviews and approves a specific patch.** Preserve `data-*`, `role="status"`, `.atrium-environment`, `.scan-environment`, `Skeleton model · 242 structures`, and hidden/isolation strings. Prefer theme variables consumed by Bot4-owned CSS over direct edits. |
| Milestone 1 / Bot10 baseline | `src/progress.ts`, `src/challengeEngine.ts`, `src/data/learningContent.ts`, `src/components/StructureFeedback.*`, all `tests/*.spec.ts`, Playwright configs | Must not be deleted, rewritten, or replaced by stale fork-era copies. Test expectation changes require an explicit decision, not a visual-convenience edit. |
| Kilo | New product-facing UI components and ASTRAL CHAIN redesign presentation layer | Kilo owns the redesign implementation, but not Bot4 viewer internals or Milestone 1 contracts. Do not change routing/progress semantics without a reviewed decision. |
| Bot2 / Bot7 assets | `public/assets/visual/**`, `public/assets/curriculum/**` | Present in the baseline. Kilo may use them in the redesign, but must not delete or overwrite them without a documented reason. |
| Bot8 `df7912b`, Bot9 `2a61181` | Effects toolkit / performance commit | Not integrated. Do not import automatically; any reuse is a separate reviewed decision. |
| Bot6 | Independent regression/release-gate assessment | Keep available and independent. No implementation ownership. Bot6 should receive the exact candidate SHA after Kilo completion. |

## 4. Pre-conflict decisions

These are the likely conflicts; resolve them before Kilo edits shared files.

1. **Do not start from the old Kilo fork.** `a4672fb`-era trees lack Milestone 1 modules/tests. Branch-wide diffs from `b0b8356`/`3bf452c` contain destructive deletions that were never made by the individual Kilo commits.
2. **Single entry and route.** Keep one title `Start` action and the single lesson route to Skull Challenge unless a separate product decision changes `tests/milestone-1.spec.ts` and `tests/ui-audit.spec.ts`.
3. **Viewer split.** Kilo may restyle surrounding layout and theme tokens; Bot4 retains the 3D viewer implementation and scan HUD internals. Any change to `Viewport.tsx` is a blocker until Bot4 reviews it.
4. **CSS strategy.** Add a new Kilo redesign layer rather than rewriting `src/styles.css`. Do not delete `.future-state`, `.lesson-phase-*`, `.generic-challenge-session`, `.structure-feedback*`, `.atrium-environment`, or `.scan-*` rules.
5. **Progress storage.** Master blobs are authoritative. Never substitute the untracked `src/progress.ts` / `src/challengeEngine.ts` copies from MAIN or Bot9.
6. **SkullChallenge props.** Master's `quickNav` and `recordAttempt` contracts must survive. Reject the old Kilo `SkullChallenge.tsx` with syntax errors and dropped props.
7. **Ports.** `4173` remains reserved. Bot10 used `4182`/`4183`; review port `4184` was stopped. Kilo/Bot6 should use new isolated ports, e.g. `4185+`, with `--strictPort`.
8. **No destructive cleanup.** No reset, clean, stash, worktree deletion, primary-branch merge, or push.

## 5. Current dirty-work snapshot (preserved)

Read-only status snapshot recorded before coordination:

- MAIN (`autonomous/overnight-2026-11-22` @ `8f3ffbe`): 22 entries, including modified `App.tsx`, `ChapterGrid.tsx`, `SkullChallenge.tsx`, `Viewport.tsx`, `styles.css`, `tests/ui-audit.spec.ts`, deleted `StartScreen.tsx`, and untracked progress/challenge copies.
- `bot10-integration`: 3 untracked review artifacts (`VISUAL-ACCEPTANCE.md`, contact sheet, contact-sheet script).
- `bot4-visual-overhaul`: untracked `BOT8_EFFECTS_HANDOFF.md`.
- `bot9-performance`: modified `SkullChallenge.tsx`, `styles.css`; untracked `progress.ts`, `challengeEngine.ts`.
- `catalog-registry`: modified `Viewport.tsx`, `anatomy.ts`; untracked registry assets/tests.
- `integration-p0b-milestone1`: untracked baseline report and `TabNavigation.tsx`.
- `learning-experience`, `milestone-1-usability`, `primary-merge-m1`, `challenge-engine-worktree`, `visual-astral-overhaul`: existing changes left untouched.

No status was changed by this coordination pass.

## 6. Acceptance when Kilo finishes

Do not integrate before all of the following are available:

1. Exact candidate SHA and branch/worktree confirmation.
2. File-level diff against `3bf452c` with explicit destructive-change report.
3. Owner review for every touched Bot4/Milestone 1 file.
4. `npm run typecheck` and `npm run build`.
5. Full isolated Milestone 1 E2E run on a new port, with failures reported honestly.
6. New visual screenshots/contact sheet and an ASTRAL CHAIN acceptance review; a dark cyan skin is not sufficient.
7. Bot6 independent regression gate on the exact candidate SHA.
8. Explicit decision record for any test or routing contract change.

Until then, Kilo's work remains isolated and uninspected for integration.
