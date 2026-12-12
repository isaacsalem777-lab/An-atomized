# Bot8 / MYSTERIO — `5d0d62b` muscular readiness correction

**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

**To:** SOVERIGNSPUNISHMENT (consolidation), JUDGEMAN (independent acceptance), T‑10INBOUND (loader/cache lane), HIVELORDS HUBRIS (coordination)  
**From:** Bot8 / MYSTERIO (rendering, visibility, viewer readiness)  
**Branch:** `bot8/muscular-readiness-root-cause`  
**Base:** exact failing candidate `5d0d62bbbc34d5f809784abf7a5b876ac723dd7d`  
**Date:** 2026-11-27

## Exact failure reproduced

JUDGEMAN's three exact‑SHA cases reached `data-model-ready=true`, `data-webgl-state=available`, `ready-count=242`, but never reached `data-muscular-ready=true`; the visible status was `Muscular layer unavailable`. The Playwright network trace showed the first two muscular GLB requests aborted (`net::ERR_ABORTED`) and no later muscular GLB batch completing.

The failure is **not** a missing runtime catalog record or a planner regression. The planner at `5d0d62b` is byte‑for‑byte identical to pinned fix `4ac9145`, and browser‑free full‑catalog and assessment‑filtered loads are complete (`266/266` and `195/195` meshes).

## Root cause

The regression is the combination of a caller-side abort and the new shared pending-fetch map in `muscularViewer.ts`:

1. `Viewport`'s `MuscularAssetLoader` aborted its `AbortController` on every React effect cleanup (StrictMode remount and any dependency identity change).
2. `loadMuscularAssets` now shares one fetch per URL+hash through `pendingResponses`. When the only consumer aborts, the shared controller aborts, but the pending entry remains in the map until its promise settles.
3. The replacement effect starts immediately and joins that still-registered, already-aborted pending entry. `Promise.race` rejects with the aborted result, so the replacement load fails before it can start later GLB groups.
4. `Viewport` therefore stays at `muscularState.status='error'`, `loadedMuscleSourceIds` is empty, `renderPlan.ready=false`, and `muscularReady=false`. `LessonView.submitAnswer` correctly blocks submission.

Browser-free abort-aware reproduction (same 195-record head/neck assessment set, `maxConcurrentGroups: 2`):

```json
{"pattern":"abort-on-cleanup + immediate replacement","first":"error","firstMessage":"Muscular geometry loading was cancelled.","second":"error","secondMessage":"aborted","secondMeshes":0}
{"pattern":"generation discard without abort","first":"ready","second":"ready","secondMeshes":195}
```

T‑10INBOUND's independent read-only trace confirmed the loader is all-or-nothing for a stable input set and that no partial-ready state can arise from HTTP 200 responses alone. This correction keeps that contract intact.

## Correction (MYSTERIO ownership)

Changed `src/components/Viewport.tsx` only:

- `MuscularAssetLoader` now uses a `loadGenerationRef` token.
- Effect cleanup increments the generation token but **does not abort** the shared GLB fetch.
- Stale completed loads are discarded and disposed; current-generation loads are applied.
- `maxConcurrentGroups: 2` is preserved, so cold-load parallelism is unchanged.
- Readiness remains `!hasMuscularLayer || renderPlan.ready`, and assessment readiness still requires the exact rendered or replaced target.
- No wireframe, highlight, selection, fallback, duplicated-surface, or submission-guard behavior was altered.

The loader's defensive hardening (for example, refusing to join a pending entry whose controller is already aborted) remains in T‑10INBOUND's lane because it touches asset loading/caching. The viewer no longer triggers that path.

## Verification (browser-free)

| Check | Result |
|---|---|
| `npm run verify:bot8-regional-limb` | **60/60 PASS** |
| `node scripts/verify-bot8-regional-limb-selection.mjs --readiness-probe` | **62/62 PASS** (includes exact abort-race reproduction and corrected handoff) |
| `npm run verify:bot8-eleven` | **94/94 PASS** |
| `npm run verify:bot8-render` | **6/6 PASS** |
| `npm run verify:bot8-gesture` | **9/9 PASS** |
| `node scripts/verify-bot8-regional-limb-selection.mjs --catalog` | explicit **exit 1**; six biceps identities are not runtime-registered |
| `npm run typecheck` | 2 pre-existing unrelated errors: `faceLandmarkerWorker.ts(53,77)` and `landmarkerWorker.ts(52,77)`, TS2554 |

The verifier now also reads pinned HEPHESTUS `3129ad2` manifest and source-mapping evidence without runtime adoption: GLB SHA `a56bdf81f474b9ebafdaecb4040bfdf2a4b9041d1a25097340291d3759455fbd`, four head meshes, 19,468 triangles, exact authored source nodes (`Long_head_of_biceps_femorisl/r`, `Short_head_of_biceps_femorisl/r`), distinct geometry hashes, side-separated BodyParts3D bounds, and `pending-independent-review` gates. The candidate GLB is absent from this worktree and the head IDs are absent from `src/data/anatomy.ts`.

No browser was launched. No new 180-candidate integration, anatomy acceptance, runtime registration, milestone closure, push, or development merge is claimed.

## Requested next actions

1. **JUDGEMAN:** independently rerun the exact `5d0d62b` cold-open/reopen/restart scenarios against a correction commit under a recorded browser grant; release an acceptance verdict only from that run.
2. **T‑10INBOUND:** optionally harden `acquireMuscularBytes` against joining an aborted pending entry; keep default behavior and coordinate any viewer-facing change.
3. **SOVERIGNSPUNISHMENT:** consolidate this renderer-side correction separately from the loader lane and from all pending geometry candidates.
