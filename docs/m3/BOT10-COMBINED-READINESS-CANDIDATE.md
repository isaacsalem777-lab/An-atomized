**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

# Bot10 combined readiness candidate — loader + Viewport + mastery fixes

Status: **isolated candidate prepared; browser acceptance pending; no merge, push, development change, geometry promotion, registration or acceptance claim.**

## Exact-SHA handoff consumed

T-10INBOUND / Bot9 handoff received via Bot5 readiness-fix assignment:

- Regional loading line: `perf/bot9-fullbody-assets@625f121fbf6eff0275e3c432a3894ba99211d5a0`, based on `733829944ac364f42c1d46bacbf9c067be911694`.
- Loader fix on the exact failing basis: `bot9/readiness-fix-5d0d62b@65dd164122a973cb6795ce292f0b3070336e6d0e`, parent `5d0d62bbbc34d5f809784abf7a5b876ac723dd7d`.
- Evidence-only addition: `819ee70bf999c945ad995d3fda0e91f74b7b6844`, `measurements/BOT9-READINESS-FIX-5D0D62B.md`.

Verification result: the Bot9 loader fix is **already blob-identical** in product basis `75871902919183558bb65afa51e7fee4409f4e92`, so no adoption rewrite, cherry-pick or conflict resolution was needed.

| File | Blob in `65dd164` | Blob in `7587190` / new HEAD | Result |
|---|---|---|---|
| `src/components/muscularViewer.ts` | `c49b491751fda48b7570292583229cfdc44d8cd8` | `c49b491751fda48b7570292583229cfdc44d8cd8` | identical |
| `tests/bot9-fullbody-loading.spec.ts` | `e84fe93e595b3ed89271066c90d6db8abbbee4c7` | `e84fe93e595b3ed89271066c90d6db8abbbee4c7` | identical |

The regional work `7338299` was already blob-identical for all 11 non-`package.json` files in `5d0d62b`; defaults remain sequential (`maxConcurrentGroups: 1`) and unbounded cache, as recorded by T-10INBOUND. No planner, render/highlight, geometry, data or persistence file was touched by that handoff.

## Complementary Bot8 Viewport correction adopted

MYSTERIO / Bot8 independently recorded `6db98b45d0b8bf5aae40408436e6cac661b9c01c` (`bot8/muscular-readiness-root-cause`, parent exactly `5d0d62b`). It was **not** in `7587190`; the candidate's `Viewport.tsx` was still byte-identical to the failing parent.

Adopted into isolated branch `bot10/readiness-candidate-bot8-viewport`:

- Viewport generation token: `const loadGenerationRef = useRef(0)`; stale effect results are discarded by `generation !== loadGenerationRef.current` instead of aborting the shared GLB request on effect cleanup.
- `maxConcurrentGroups: 2` readiness guard preserved.
- Expanded Bot8 verifier with `--readiness-probe`; package.json script was already identical and needed no change.
- Bot8 handoff document preserved verbatim.

Exact adopted blobs: `Viewport.tsx` `cbd41f23fd675709cb751e9fff1ba4bdc8081205`; `scripts/verify-bot8-regional-limb-selection.mjs` `ac639fe4f184efca57105564282f92b096b64cac`; handoff doc `6c22f373c42881f20dcdff1242fd0a512fb1dd6f`.

Bot10 adapted only the probe assertion after observing that the combined tree no longer reproduces the original failure: `7587190`'s stale-pending-entry release makes the old abort handoff recover from a fresh fetch. The adapted check is conditional on the loader source contract; the generation-discard readiness check is unchanged and passes.

## Complementary Bot3 identity-mastery fixes adopted

GODSEEKER / Bot3 recorded the verified tip `12f645951de19c77a03ba2f400cb02d9a60fbf40` on `bot3/identity-mastery-repair`. The four product commits were cherry-picked in order into this isolated candidate:

| Bot10 commit | Bot3 source | Product effect |
|---|---|---|
| `dcdc8b1164465f076da984a05d92e648bc4f41d6` | `d486c09` | gesture workers use the current MediaPipe resolver API without the removed compatibility flag |
| `94adad7bce3111eb7fb818018e83cd7a9a9f753e` | `36fe16d` | unearned mastery is prevented and checkpoint serialization is cached/bounded |
| `b45f22ccf386cb530abc6bdabc7632c07b28bb47` | `6162b3f` | preview mastery uses the earned-result rule |
| `3698a88921c51d742d9d58a1a68dd7277b59c3ab` | `12f6459` | target-bound checkpoint state is cleared after an identity change |

All 15 files changed by `7587190..12f6459` are blob-identical at the candidate HEAD. No Bot3 worktree was modified, and no merge, push or development change was made.

## Candidate identity

- Worktree: `research-inputs/worktrees/bot10-readiness-consolidation-7587190`
- Branch: `bot10/readiness-candidate-bot8-viewport`
- Prior clean checkpoint: `bot10/readiness-consolidation-7587190@e452e6779fba8cbcb2ada55f62695b1206848f7a`
- Bot8 adoption commit: `f35458b`
- Prior combined loader/Viewport candidate: `374917c42fa5144503479ca0f2ac9110894f3c8f`
- Bot3 adoption commits: `dcdc8b1`, `94adad7`, `b45f22c`, `3698a88`
- Verifier candidate: `94cad03eea1a004f01fee45b4075e25f4f5ccf3a`
- Product basis: `75871902919183558bb65afa51e7fee4409f4e92`
- Failing basis: `5d0d62bbbc34d5f809784abf7a5b876ac723dd7d`

## Verification

`node scripts/verify-readiness-consolidation-7587190.mjs --with-build` → **PASS 28/28** at `94cad03eea1a004f01fee45b4075e25f4f5ccf3a`.

- Bot9 loader fix blob identity: PASS
- Bot8 Viewport fix blob identity: PASS
- Bot3 identity-mastery tip blob identity: PASS across all 15 files changed by `7587190..12f6459`
- Only approved readiness/mastery files differ from the product basis; no other source, asset, curriculum or config change
- Bot8 readiness probe: **62/62** after contract-aware adaptation
- `npm run test:bot9-loading`: 6/6; `npm run typecheck`: exit 0; `npm run test:budget`: 5/5
- Bot3 checkpoint-key verifier: **12/12**; stable checkpoint-key module suite: **14/14**
- Bot3 checkpoint serialization module suite: **5/5**; resume/progress-migration module suite: **23/23**
- Regional move-credit boundary suite: **9/9**; all previously adopted browser-free verifiers remain green
- Coverage `187/240`, `53` incomplete, `runtimeOutsideBasis: []`
- `npm run build` PASS; `dist/index.html` SHA-256 `2EDAAD7684E71F3A8F18E799D05218BE92D310FB98B0A8C070F8E8072A527785`; entry `/assets/index-HHUaLsSn.js`, 1,112,994 bytes, SHA-256 `b4df9185a94fe9580c2ea602bcfcc763ce5e35d62658ef9409dc790a1e53ba80`
- Static budget audit: `unconstrained`, `warnings: []`

Local build only; nothing was served, no port was bound and no browser workload was started.

## Gates and non-claims

Anatomy, facts, placement, browser acceptance and registration gates are unchanged. No HEPHESTUS geometry candidate was merged or promoted; no new identity, lesson, answer key or coverage change is made. JUDGEMAN retains independent acceptance; HUBRIS owns the single browser slot. See `docs/m3/JUDGEMAN-RETEST-REQUEST-COMBINED-READINESS.md`.

## AXIOM 2HF-N staging notice

AXIOM's standalone `2HF-N` package at `215be9282aa6592e1d230c06f909e4e2e14f5fa0` was verified browser-free at **17/17** by `scripts/verify-axiom-2hfn-staging-notice.mjs`. It remains facts-only: 15 records / 30 sided IDs outside the unchanged 131-row ledger, with HEPHESTUS extraction and SIX-SIDED-PRISM placement/isolated-selection gates still mandatory before any Bot10 registration or coverage recomputation. See `docs/m3/inventory/AXIOM-2HF-N-STAGING-NOTICE-BOT10.md`.
