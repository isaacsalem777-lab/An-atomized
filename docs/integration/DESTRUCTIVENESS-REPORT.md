# Destructiveness report — Codex candidate verification phase

Prepared: 2026-11-24  \nRole: Bot10, Chief Integration Architect  \nStatus: **interim**. Final section must be completed by Bot6 after the baseline verdict.  \nScope: read-only Phase 1/2 verification of `codex/an-atomized-p0 @ 0b8dd332698f3e6928eadbaf35ab65c2f9484221`.

This report records every known deletion, replacement, stale assertion, and destructive Git operation relevant to the
Codex candidate. Nothing is hidden or silently repaired. No integration has begun.

> **2026-11-25 checkpoint addendum:** The delegated Codex owner committed the 9 product entries as
> `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`, parent `0b8dd33`, with exactly 9 paths and clean status. Bot10 did not
> stage or commit. No QA artifact was included. Bot10 independently re-verified HEAD, parent, commit paths, and status.
> The dirty-state observations below remain historical evidence.

## 1. Destructive Git operations by Bot10

Bot10 performed **none** of the following:

- merge, cherry-pick, rebase, push, reset, clean, stash;
- branch deletion, worktree removal, checkout of another branch in an existing worktree;
- commit, stage, or edit in the Codex candidate worktree or any side worktree;
- deletion or renaming of any tracked or untracked file;
- modification of `master`, `main`, `origin/*`, or any other ref;
- use of reserved port `4173`.

All Bot10 changes were confined to documentation in the Bot10 integration worktree. A temporary untracked QA config,
`playwright.bot6verify.config.ts`, was observed on 2026-11-24 and was absent at the 2026-11-25 resurvey. Bot10 did not
create, edit, or delete it. It is excluded from the checkpoint proposal.

## 2. Worktrees and refs

The Phase 1 resurvey found 28 registered worktrees. No worktree was removed. Key preserved states:

| Worktree / ref | HEAD | State |
|---|---|---|
| `codex/an-atomized-p0` | `0b8dd33` | Current candidate; 10 untracked/modified entries preserved. |
| MAIN | `8f3ffbe` | 27 dirty entries preserved. |
| `challenge-engine-worktree` | `a4672fb` | 39 dirty entries preserved. |
| Bot10 integration | `3bf452c` | Documentation-only edits; no integration. |
| Kilo `kilo-learn-redesign` | `262c21a` | Clean; previously rejected; untouched. |
| Bot4 `visual/bot4-viewport-overhaul` | `e3c1b48` | Side-only foundation; untouched. |
| Bot8 `bot8/reusable-effects` | `6cb3fa8` | Side-only foundation; untouched. |
| Bot9 detached | `167c575` | Side-only foundation; untouched. |
| Bot7 `visual/curriculum-assets-bot7` | `93fca2c` | Side-only foundation; untouched. |

Primary refs were observed but not moved: local `master` `b0b8356`, `origin/HEAD`/`origin/main` `9db6400`,
`origin/master` `6c020fe`.

## 3. Committed deletions in the candidate

### 3.1 Authorized removal from `936fd4d` to `0b8dd33`

`0b8dd33` deleted the short-lived Kilo title animation port:

| Deleted file | Lines | Replacement | Authorization |
|---|---:|---|---|
| `src/components/AsciiScene.tsx` | 76 | static `title-skull.webp` specimen + telemetry in `src/App.tsx` | Product-owner waiver in `PRODUCT-OWNER-AMENDMENT.md`. |
| `src/ascii-art.d.ts` | 14 | no ESM `.txt` declaration needed by replacement | Same waiver. |

This is the only committed file deletion in the candidate lineage after `3bf452c`. It is recorded, not hidden.

### 3.2 No deletions relative to historical baseline `3bf452c`

`git diff --name-status 3bf452c..0b8dd33` contains only `M` and `A` entries:

```text
M src/App.tsx
M src/components/ChapterGrid.tsx
M src/components/SkullChallenge.tsx
M src/components/Viewport.tsx
A src/data/skeletalLessons.ts
M src/data/skullChallenge.ts
M src/styles.css
M tests/milestone-1.spec.ts
A tests/skeletal-regions.spec.ts
M tests/skull-challenge.spec.ts
M tests/ui-audit.spec.ts
```

No Milestone 1 source module, asset, or test was deleted at the commit level relative to `3bf452c`.

## 4. Working-tree state

The current working delta against `0b8dd33` has no deletions. At the 2026-11-25 resurvey it contains:

```text
8 modified files
1 untracked product asset
```

Modified: `public/assets/visual/ASSET_MANIFEST.md`, `src/App.tsx`, `src/components/ChapterGrid.tsx`,
`src/components/SkullChallenge.tsx`, `src/data/skeletalLessons.ts`, `src/styles.css`,
`tests/skeletal-regions.spec.ts`, `tests/ui-audit.spec.ts`.

Untracked product asset: `public/assets/visual/title-skull.webp`.

The temporary `playwright.bot6verify.config.ts` is absent and excluded. All 9 current entries are preserved. Exact
hashes are in `CHECKPOINT-PROPOSAL.md`; the historical 10-entry observation remains in `PATCH-BASELINE-IDENTITY.md`.

## 5. Stale tests — not deleted

These assertions must be openly amended or explicitly accepted as failures. They must not be silently removed:

| Test | Lines | Conflict |
|---|---|---|
| `tests/ui-audit.spec.ts` | 75, 100, 185 | Clicks `Atlas reference`, which current `src/App.tsx` no longer renders. |
| `tests/ui-audit.spec.ts` | 90, 158 | Clicks `Progress`, which current `src/App.tsx` no longer renders. |
| `tests/milestone-1.spec.ts` | 32, 61 | Expects heading `Chapter 1 — Skeleton`; current `src/App.tsx:79` renders `Skeleton`. |

Some stale instances were already amended in `0b8dd33`, but the listed ones remain. Bot6 must record the decision.

## 6. Contract removals and replacements

| Contract | Status | Evidence |
|---|---|---|
| All 22 ASCII Magic animations | Explicitly waived for exact Codex foundation | `PRODUCT-OWNER-AMENDMENT.md`; replaced by static specimen/telemetry. |
| One primary Start action | Active | `src/App.tsx` has one `aria-label="Start"` button, visible `Initialize`. Bot6 runtime check pending. |
| Direct skeletal identification | Active | `src/App.tsx` routes lessons directly to `SkeletalChallenge`; 8 regions in `skeletalLessons.ts`. |
| Progress storage/accuracy/duration | Active | No observed edits to `src/progress.ts` or `src/challengeEngine.ts`; Bot6 confirmation pending. |
| Skeletal catalog | Active | No deletion of `src/data/anatomy.ts` or 242-record catalog. |
| Milestone CSS | Active; materially rewritten | `src/styles.css` had 897 changed lines in `0b8dd33` and 141 in working delta; CSS diff requires Bot6 review for broad selector removal. |
| M2 role implementation | Absent at candidate | Expected at baseline stage; no integration performed. |

## 7. Bot6 completion section

To be filled by Bot6 in its final verdict:

- Exact approved SHA or named patch baseline: **pending**.
- Decision on `playwright.bot6verify.config.ts`: **pending**.
- Decision on stale tests: **pending**.
- Typecheck/build/test evidence: **pending**.
- Any additional destructive operation observed: **pending**.
- Formal verdict: **pending**.
