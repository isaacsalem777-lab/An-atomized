# Milestone 1 integration handoff

## Location

- Worktree: `research-inputs/worktrees/integration-p0b-milestone1`
- Branch: `integration/p0b-milestone1-foundation`
- Base before integration: `a4672fb`

## Product decisions implemented

- The title screen has one primary action, `Start`. The three-tab Atlas/Challenge/Progress primary navigation and the standalone Challenge entry point are removed.
- Skull Challenge has one route: `Atlas → Start → Chapter One → Skull → Skull Challenge`.
- Generic lessons preserve `Learn → Practice → Challenge → Completion`, including a working retry that records a new attempt.
- Progress keeps the storage key `an-atomized-progress`. Canonical accuracy remains `0–1`, `durationMs` is total elapsed session time, and `averageTimePerAnswer` is displayed in seconds.
- Historical progress is migrated only with reliable evidence: an explicit legacy scale/schema marker or corroborating `correct`/`total` counts. Arbitrary out-of-range values are never reinterpreted.
- Migration is idempotent. If any stored sibling record is malformed, migration is applied in memory only and raw storage is left untouched so valid and malformed records are not discarded or rewritten.
- Completion is recorded once per challenge session and must not be recorded twice.

## Dependencies and ownership

- Kilo supplied a handoff specification but no commit SHA; the handoff stated the changes were uncommitted. Integration was implemented best-effort from that specification without touching Kilo's reserved worktree.
- Bot2's `catalog-registry` worktree and the gutted `challenge-engine-worktree` were not used or modified.
- `src/components/TabNavigation.tsx` is an unused artifact of the superseded three-tab design. It is intentionally not part of the reviewed integration and was not staged.
- No merge into `main`, no remote push, no reset, no clean, no stash, no worktree deletion, and no branch deletion were performed.

## Release gate

- `npm run typecheck`: pass
- `npm run build`: pass
- `git diff --check`: pass
- Isolated Playwright config: `playwright.milestone1.config.ts`, one worker, port `4174` only; port `4173` was not touched
- Navigation and lesson flow: `tests/milestone-1.spec.ts`
- Skull interaction: `tests/skull-challenge.spec.ts`
- Persistence: `tests/progress-persistence.spec.ts`
- Migration and malformed-storage coverage: `tests/progress-contract.spec.ts`
- UI audit: `tests/ui-audit.spec.ts`
- Full isolated suite: 73/73 pass after the post-review fixes on port `4174` with one worker.
- Bot6 independent release-gate re-review: APPROVED after the post-review fixes.
