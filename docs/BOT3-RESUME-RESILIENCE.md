# Bot3 / GODSEEKER — resume and curriculum-evolution resilience

Integration base: `317d534` (`Refresh coverage evidence for reviewed anatomy citations`)
Ready branch: `m3/bot3-resilience-317d534`
Earlier isolated branch: `m3/bot3-resume-resilience` at `caa2cba` (preserved, not rewritten)
Consolidated candidate `research-inputs/worktrees/m3-head-neck-integration`: read-only. No candidate file, merge, push, purchase, browser launch, or competing workload was used.

## Integration-ready contribution

The earlier Bot3 work was replayed cleanly onto `317d534` with no conflicts. The ready patch is the diff `317d534..m3/bot3-resilience-317d534` and consists of these commits:

| Commit | Scope |
| --- | --- |
| `0625d09` | `fix(resume): restore interrupted lessons after identity changes` — identity-keyed checkpoint reconciliation, canonical aliases, explicit schema/start time, `localStorage` priority. |
| `6864c42` | `fix(progress): reconcile curriculum revisions by target identity` — `targetIds`, `pendingIds`, legacy revision metadata, no duplicate results, history archive. |
| `4e9733a` | `docs(bot3): record resume resilience findings and integration notes` — earlier findings, superseded by this document. |
| `b09a331` | `test(bot3): prove exact resume dimensions at 317d534` — deterministic proofs for exact target, partial answer, wrong total, elapsed time, last-answer review, Learn/Test, stale session data, future schema. |
| `7e454a6` | `fix(progress): reject partial credit after alias collapse` — a fully correct historical result may narrow retired duplicate identities; a partial result cannot be promoted. |

Do not merge or push from this worktree. SOVERIGNSPUNISHMENT owns adoption into the consolidated candidate.

## Reconciliation with latest implementation (`7b1228f` → `317d534`)

| Latest change | Overlap with Bot3 patch | Result |
| --- | --- | --- |
| `src/challengeEngine.ts` removed provably redundant double normalization | None. `LessonView` still stores `normalizedAnswer` after one normalization. | No conflict; answers accepted are unchanged. |
| `src/data/muscularFacts.ts` added `location` to `muscleFactFields` | Historical Bot3 D5 finding is now resolved upstream by KILO (`b5f2c01`). | Bot3 keeps no UI change; fact panel renders Location from the shared field list. |
| `src/components/Viewport.tsx` wireframe prop | None. | No conflict. |
| `src/data/muscleAttachmentBones.ts`, suboccipital facts, coverage evidence | None. | No conflict. |
| `docs/m3/KILO-BILATERAL-ANSWER-BEHAVIOR.md`, `docs/m3/SUBOCCIPITAL-PRECISION-AUDIT.md` | None. | No conflict. |
| JUDGEMAN-owned `tests/m3-head-neck-integration.spec.ts` | Not edited by Bot3. | Bot6 retains test ownership and final acceptance. |

Resolved historical note: the old Bot3 report said `getMuscleFact(..., 'location')` was available but not rendered. At `317d534`, `muscleFactFields` includes `location`, so `MuscularFactPanel` now renders it. No Bot3 product-facing change is needed. `FACT_FIELDS` in Bot6's integration spec currently prepends `location` to `muscleFactFields`; that is a harmless duplicate for JUDGEMAN/KILO to reconcile, not a Bot3 defect.

## Confirmed defects and corrections

### D1 — interrupted generic checkpoint discarded on reload

Base `readLessonCheckpoint` required every result to have `correct === true`. The generic `submitAnswer` path records an incorrect result with `correct: false` and advances. A reload then rejected the entire checkpoint.

After: incorrect results are valid checkpoint results. Phase, current target, typed answer, awaiting-continue state, results, wrong-attempt counter, and wall-clock elapsed time are restored. The content/Head-Neck Test path still records only correct results and increments wrong guesses as counters; no answer is revealed after an error.

### D2 — positional identity checks broke reorder and ID corrections

Base validation required `results[i].structureId === ids[i]`. A target reorder or a scientific-ID retirement such as `transversus-menti:left|right` → `:unpaired` invalidated the whole session.

After: results are keyed by canonical anatomical ID and rebound to the current order. Aliased results are merged, not duplicated. A reorder with a gap that would replay an answered target is rejected conservatively.

### D3 — curriculum revision changes discarded earned progress

Base `readLesson` returned `{}` on revision drift. Reorders, ID corrections, and newly available geometry erased visible progress and locked later lessons.

After: new saves store explicit `targetIds`. Legacy revision records carry `legacyRevision`/`legacyIds`. Current identities are resolved through aliases; uncredited current IDs become `pendingIds`, which block mastery without deleting the old result or its `history`. A full new result replaces a partial record.

### D4 — no explicit checkpoint start timestamp

Base checkpoints reconstructed start time on every mount. The corrected schema carries `schemaVersion: 2` and `startedAt`; legacy checkpoints are normalized in memory, and future schemas are rejected rather than guessed at.

### D5 — alias collapse in earned progress

Found while reconciling at `317d534`. Two retired left/right identities can collapse to one canonical unpaired target. A full 2/2 historical result must be narrowed to 1/1 rather than discarded; a partial 1/2 result must not be promoted to completion. Both cases are now covered.

## Required-dimension verification

| Requirement | Deterministic proof | Evidence level |
| --- | --- | --- |
| Exact target restoration | `Test phase restores exact target, partial answer, wrong total and elapsed time`; `reordering targets restores results by identity and the next pending target` | Module-level, browser-free |
| Partially typed answer | `checkpoint restores phase, answer, counters, and wall-clock elapsed time after browser restart`; exact-Test proof expects `answer: 'Mas'` | Module-level, browser-free |
| Wrong-attempt totals | exact-Test proof expects `wrongAttempts: 3`; generic incorrect-result proof | Module-level, browser-free |
| Elapsed time | fixed `startedAt`, `elapsedMs`, and legacy start derivation proofs | Module-level, browser-free |
| Last-answer review | `awaiting-continue checkpoint restores the last answer for anatomy review` | Module-level, browser-free |
| Learn/Test restoration | `Learn and Test phases restore as distinct checkpoint states` | Module-level, browser-free |
| Curriculum expansion | `newly available target turns an old completion into pending work, not accidental mastery`; full result replaces partial and archives history | Module-level, browser-free |
| Alias + expansion together | `full legacy result narrows retired duplicate identities without granting pending targets`; partial result is rejected | Module-level, browser-free |
| True browser close/reopen with same profile | Not executed. A recorded browser slot and JUDGEMAN acceptance are required. | Not proven in this pass |

No advanced assessments, automatic answer revelation, or post-error identification cues were added. Generic retry behavior is unchanged.

## JUDGEMAN historical persistence failures at `7b1228f`

Evidence: `research-inputs/opencode/bot6-7b1228f-hn-results.json` and `bot6-7b1228f-hn.log`; one worker, 10 expected / 5 unexpected. The P1 test file was a temporary patch; the candidate's committed test file was restored and left untouched.

| Historical failure | Diagnosis | Does this patch resolve it? |
| --- | --- | --- |
| Exact-resume loss at `e6598d9` | `writeLessonCheckpoint` wrote only `sessionStorage`; `bb892c7` moved writes to `localStorage` before `7b1228f`. | Already fixed upstream; this patch preserves the contract and also removes stale session copies. True restart still needs browser proof. |
| `reopening Head and Neck restores the exact prompt and accepted review`: expected stored answer `Mas`, received `undefined` at line 135 | Failure happened before any restart assertion, while looking for the checkpoint key. The validator could not have caused a missing key. This is a test/key-discovery or environment failure, not a proven schema defect. | Not directly. Module proof verifies that a partially typed answer is written and restored from `localStorage`. JUDGEMAN must rerun under a granted slot. |
| `Learn completion writes a fresh Test checkpoint and Test survives reload`: `headNeckResumeKey` returned `undefined` at line 157 | Same key-discovery/environment class; it never reached Learn→Test assertions. | Not directly. Module proof verifies `guided: false` restoration. Stable lesson-scoped key remains a coordinated proposal. |
| `Test phase restores wrong-attempt total and accepted anatomy review` | Failed on `data-muscular-ready === false` before any persistence assertion; WebGL/model readiness was incomplete. | Not directly. Module proof verifies wrong-attempt and last-answer restoration. Needs clean browser rerun. |
| `same-profile browser restart restores the exact prompt` | 180 s timeout with a truncated trace artifact; no persistence assertion completed. | Not proven. Requires JUDGEMAN's `launchPersistentContext` rerun with one worker and a recorded slot. |
| Batch-1 pinned FBX inventory ENOENT | Missing external file from `head-neck-kilo`; unrelated to persistence. | Out of Bot3 scope. |

Conclusion: the patch resolves the confirmed module-level persistence and migration defects. It does **not** claim to fix WebGL readiness, key-discovery, trace capture, or missing-file failures, and it does **not** substitute for actual browser close/reopen evidence.

## Verification at final code state

```text
npx tsc -b --pretty false                                      exit 0
npx playwright test --config=playwright.bot3-resume.config.ts  20 passed
npx playwright test --config=playwright.progress-module.config.ts  9 passed
npx playwright test --config=playwright.bot3-curriculum.config.ts  9 passed
```

All suites ran with `workers: 1`, no browser, no web server, and no port binding. No `WORKFORCE.md` browser slot was requested or used.

## Ownership and adoption handoff

- **SOVERIGNSPUNISHMENT / Bot10:** adopt `317d534..m3/bot3-resilience-317d534` in commit order above, or apply the generated patch file. Do not merge or push from Bot3's worktree.
- **JUDGEMAN / Bot6:** retains `tests/m3-head-neck-integration.spec.ts` and `scripts/verify-m3-head-neck-integration.mjs`. The recovered P1 patch remains a proposal only. Re-run exact prompt, partial answer, wrong total, Learn→Test transition, last-answer review, and true same-profile restart after adoption, under one worker and a recorded slot. Tie results to the exact candidate SHA exercised.
- **KILO:** retains product-facing UX, sourced Location rendering, and bilateral wording/answer matching. `317d534` already includes Location in `muscleFactFields`; Bot3 made no UI change.
- **Stable checkpoint key proposal:** `MuscularLessonView` still keys checkpoints by lesson ID, revision, and full target list. Geometry/revision evolution safely ignores an old key but sacrifices the active session. A lesson-scoped key with identity reconciliation needs KILO/Bot10 approval before adoption.
- **Browser queue:** recheck `research-inputs/worktrees/WORKFORCE.md` before any browser work. Bot3 remains queued and performed static/module work only.
