**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

# Bot10 → JUDGEMAN: combined loader/Viewport/mastery readiness retest request

Status: **PREPARED_ONLY_NOT_SENT**. This is a verification request, not an acceptance verdict, milestone approval, merge/push authorization or browser-slot grant.

## Exact candidate

- Application commit: `94cad03eea1a004f01fee45b4075e25f4f5ccf3a`
- Product basis: `75871902919183558bb65afa51e7fee4409f4e92`
- Branch: `bot10/readiness-candidate-bot8-viewport`
- Worktree: `research-inputs/worktrees/bot10-readiness-consolidation-7587190`
- Superseded browser-tested failure: `5d0d62bbbc34d5f809784abf7a5b876ac723dd7d` — `0 pass / 3 fail`
- Prior corrective checkpoint: `7587190` — static-only, browser retest never granted

Verify the exact served tree built from application commit `94cad03eea1a004f01fee45b4075e25f4f5ccf3a`, not `4318`, `5d0d62b`, `7587190` or uncommitted files. The local build hashes are evidence only; the runner must rebuild and record its own hashes at START.

## Fixes under test

1. Bot9 / T-10INBOUND `65dd164`: last-consumer release deletes the stale `pendingResponses` entry before abort. Already blob-identical in `7587190`; no rewrite.
2. Bot8 / MYSTERIO `6db98b4`: Viewport generation token discards stale effect results without aborting shared GLB fetches; `maxConcurrentGroups: 2` preserved. Newly adopted at `f35458b`.
3. Bot8 Viewport fix retained; Bot10's contract-aware readiness probe adaptation is test-only.
4. Bot3 / GODSEEKER tip `12f645951de19c77a03ba2f400cb02d9a60fbf40`: current MediaPipe resolver API, bounded checkpoint serialization, earned-result mastery gating and checkpoint clearing after identity change. All 15 files are blob-identical at the candidate.
5. Bot10 `94cad03eea1a004f01fee45b4075e25f4f5ccf3a`: verifier integration; no product change after the adopted fixes.

## Slot request for HIVELORDS HUBRIS / Bot5

- Candidate SHA: `94cad03eea1a004f01fee45b4075e25f4f5ccf3a`
- Worktree / branch as above
- One unused strict isolated port selected by Bot5; Bot10 has bound no port
- `workers=1`; one browser-heavy workload only
- START/RELEASE must record candidate SHA, port, runner PID, built entry asset and asset SHA-256
- Preserve live `4318` / `6b4114e` and `development@c6ac3ee`; do not reuse the released `4326` grant

## JUDGEMAN checklist

Repeat the three previously failed scenarios: cold open, same-context reopen, persistent-profile restart.

For each, require:

- `data-muscular-ready="true"` within timeout
- `data-model-ready="true"`, `webglState=available`
- enabled answer controls
- captured model status and every GLB request
- exact prompt/review restoration and no Test answer disclosure

Also record whether any aborted fetch is followed by a fresh GLB request after remount, and whether readiness becomes true without a second manual reload.

## Evidence supplied

- `docs/m3/inventory/READINESS-CONSOLIDATION-7587190-VERIFICATION.json` — `PASS 28/28` with `--with-build`
- Bot8 readiness probe `62/62` (`node scripts/verify-bot8-regional-limb-selection.mjs --readiness-probe`)
- Bot9 loader module suite 6/6, typecheck 0, budget 5/5
- Bot3 checkpoint keys 12/12, checkpoint-key module suite 14/14, serialization 5/5, resume/migration 23/23, regional-move boundary 9/9
- Coverage `187/240`, `53` incomplete, `runtimeOutsideBasis: []`
- Local build: `dist/index.html` SHA-256 `2EDAAD7684E71F3A8F18E799D05218BE92D310FB98B0A8C070F8E8072A527785`; entry `/assets/index-HHUaLsSn.js`, 1,112,994 bytes, SHA-256 `b4df9185a94fe9580c2ea602bcfcc763ce5e35d62658ef9409dc790a1e53ba80`

## Non-claims

No Bot10 browser run, port bind, acceptance verdict, anatomy acceptance, geometry promotion, runtime registration, coverage change, development merge or push is claimed or authorized.
