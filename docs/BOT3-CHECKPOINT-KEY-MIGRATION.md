# Bot3 stable lesson checkpoint-key migration

Branch: `bot3/checkpoint-key-migration`  
Base: `integration/terminal-candidate@6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd`  
Status: implementation complete, browser-free evidence only.

## Problem

`MuscularLessonView` previously derived the checkpoint key from the lesson's
current revision **and full target list**:

```ts
JSON.stringify(['an-atomized-muscle-resume-v1', preview, lessonId, revision, ids])
```

Every reviewed curriculum change therefore produced a new key and abandoned the
learner's exact Learn/Test position. The progress layer already migrated by
identity; the resume key did not.

## Implemented change

- `src/muscularLessonResume.ts`
  - Adds stable namespace `an-atomized-muscle-resume-v2`.
  - Stable key is `JSON.stringify([namespace, preview, lessonId])`: lesson and
    preview mode only, never revision or target contents.
  - `readScopedLessonCheckpoint(scope, ids, aliases)` reads the stable key first.
    If absent, it finds the newest compatible `v1` key for the same lesson and
    preview mode, reconciles it onto current identities, writes the stable key
    once, and retires legacy keys from local and session storage.
  - `writeScopedLessonCheckpoint(scope, checkpoint?)` writes/clears the stable
    key and retires legacy keys. It is used for completion, replay and the
    Learn → Test handoff.
  - Migration rules:
    - Earned results are kept by canonical anatomical ID.
    - Insertions before the prompt reposition the learner and clear the stale
      partial answer; exact Learn/Test position is kept only when the target
      identity is unchanged.
    - Removed targets are dropped only when they belonged to the legacy target
      set; a result from an unknown identity is rejected as malformed.
    - Alias pairs collapse to one canonical result without duplication.
    - A completed checkpoint is retired instead of replaying answered targets.
    - Invalid records are never promoted to the stable key.
  - Existing `readLessonCheckpoint` / `writeLessonCheckpoint` behavior is
    unchanged for direct key users such as `LessonView`.

- `src/components/MuscularLessonView.tsx`
  - Uses the stable key and scoped read/write helpers.
  - Normal and `?preview=all` checkpoints remain separate.
  - Completion, replay and Learn → Test transitions clear or migrate legacy keys.

## Browser-free verification

At branch HEAD:

- `npm run verify:bot3-checkpoint-keys`: `11/11 PASS`, exit `0` (static source contract)
- `npx tsc -b --pretty false`: exit `0`
- `npm run build`: exit `0`
- `playwright.bot3-checkpoint-keys.config.ts`: `11 passed`, including both AXIOM
  regional moves (deltoid upper-torso → arm, serratus anterior arm → upper-torso)
- `playwright.bot3-resume.config.ts`: `20 passed`
- `playwright.progress-module.config.ts`: `9 passed`
- `playwright.bot3-curriculum.config.ts`: `9 passed`

All runs used `workers: 1`, no browser, no web server and no port binding. Exact results and source hashes are in `measurements/BOT3-CHECKPOINT-KEY-EVIDENCE.md`.

## Integration notes

- This change is intentionally staged in an isolated branch. Do not edit the
  shared `integration/terminal-candidate` checkout from this worktree.
- `tests/m3-head-neck-integration.spec.ts` remains JUDGEMAN-owned. True
  same-profile browser close/reopen acceptance still requires a recorded slot.
- Entry-label drift (`Unseal archive`) is KILO/JUDGEMAN scope and does not affect
  these module-level proofs.
