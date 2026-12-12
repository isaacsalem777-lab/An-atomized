# Bot3 checkpoint-key evidence — 6b4114e

Base: `integration/terminal-candidate@6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd`  
Branch: `bot3/checkpoint-key-migration` in `research-inputs/worktrees/m3-bot3-checkpoint-keys`  
Resources: repository-local sources, Node, TypeScript and Playwright module mode only. No purchase, network source, browser or server was used.

## Static contract evidence

Command: `npm run verify:bot3-checkpoint-keys`

Result: `11/11 PASS`, exit `0`.

Checks passed:

1. Stable namespace is v2 and separate from revision-bearing v1 keys.
2. Stable key contains only namespace, preview and lesson ID.
3. `MuscularLessonView` uses scoped helpers, not direct key helpers.
4. Scoped read prefers stable storage before legacy migration.
5. Legacy results are canonicalized and unknown identities are rejected.
6. Partial answer survives only for an unchanged target.
7. Completed checkpoint is retired instead of replayed.
8. Scoped write clears the stable key and retires legacy keys.
9. Direct key helpers remain available for `LessonView` compatibility.
10. Module spec covers all handoff-required inventory cases.
11. Module config is browser-free and single worker.

## Module evidence

All Playwright runs used module configs with `workers: 1`, no `webServer`, no browser and no port binding.

| Config | Result |
| --- | --- |
| `playwright.bot3-checkpoint-keys.config.ts` | `11 passed` |
| `playwright.bot3-resume.config.ts` | `20 passed` |
| `playwright.progress-module.config.ts` | `9 passed` |
| `playwright.bot3-curriculum.config.ts` | `9 passed` |

Build and typecheck:

- `npx tsc -b --pretty false`: exit `0`
- `npm run build`: exit `0`

## Covered inventory cases

- Normal and preview checkpoint isolation.
- Exact Learn/Test phase, target index, partial answer, wrong-attempt counter, elapsed time and awaiting-continue review state when the target identity is unchanged.
- Insertion before the prompt: earned results retained, stale partial answer cleared.
- Removal: retired target result dropped only when it belonged to the legacy target set.
- AXIOM regional moves: deltoid upper-torso → arm and serratus anterior arm → upper-torso.
- Alias collapse: bilateral transversus menti aliases merged into one canonical result.
- Invalid or unknown identity: rejected, never promoted to the stable key.
- Previously completed checkpoint: retired instead of replaying answered targets.
- Replay after completion: stable and legacy keys cleared.
- No unearned result is created by any migration path.

## Source hashes (SHA-256)

| File | SHA-256 |
| --- | --- |
| `src/muscularLessonResume.ts` | `86801B7EE0BD17EEE2B834B2EE63C2F7BC5D69A8818A996A9362FEFC1F5FB212` |
| `src/components/MuscularLessonView.tsx` | `645E42A3BBC3FA9EB378F2EB15656F24750F85143517711740425A2A8E09BE0A` |
| `scripts/verify-bot3-checkpoint-keys.mjs` | `55E7F9C2C0B6C241881BB3F660FC58D5E9FC8B580260B73DF748C617A49A8541` |
| `tests/bot3-checkpoint-keys.spec.ts` | `17B07F9B363C8289DB47A51BBA228AB8C6EAD8ACFB947B79CEFB8BE473F02310` |
| `playwright.bot3-checkpoint-keys.config.ts` | `16E31FCAF372A24CBFBBBED592FAEE51EDDB3B19CEBCB2F1314D8C4AACB694EF` |

## Acceptance boundary

This is static and module-level evidence only. True same-profile browser close/reopen acceptance remains JUDGEMAN’s independent responsibility through the recorded browser queue. No candidate edit, merge, push, browser slot or shared runtime adoption was performed.
