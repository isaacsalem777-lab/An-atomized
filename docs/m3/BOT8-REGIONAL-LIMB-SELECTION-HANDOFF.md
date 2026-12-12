# Bot8 — MYSTERIO: regional limb selection handoff

**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

## Scope

- Isolated branch: `bot8/regional-limb-selection` in `research-inputs/worktrees/m3-bot8-regional-limb-selection`, created from pinned MYSTERIO fix `4ac9145eeaa6af41497efee3f47a0a1148bd203a`.
- Review target: biceps femoris whole / long head / short head selection under the regional limb filter.
- HEPHESTUS state at the pinned fix: the six canonical identities and exact `Long_head_of_biceps_femoris{l,r}` / `Short_head_of_biceps_femoris{l,r}` nodes exist in `docs/m3/inventory/LIMB-HAND-FOOT-TORSO-GEOMETRY-EVIDENCE.json`, but the same record has `runtimePresent: []`. These are not runtime catalog records yet.
- Because the heads are not exported, this handoff supplies a parameterized static fixture rather than claiming a runtime test or a synthetic asset.

## Deliverable

`scripts/verify-bot8-regional-limb-selection.mjs` and `npm run verify:bot8-regional-limb` test the whole-vs-child contract against either:

1. Default parameterized fixture: canonical biceps femoris IDs with exact HEPHESTUS long/short source node names. The whole-mesh source ID is explicitly `fixture:do-not-ship:*`; no asset or mesh is generated or substituted.
2. Real catalog records with `--catalog`: once HEPHESTUS exports the heads, the same contract runs against `getMuscularAssociationRecords()`. Missing exports fail with an explicit message instead of silently falling back.

`--side left` / `--side right` parameterize the same checks for one side.

## Static contract checked

For both sides:

- Complete, visible, loaded long and short heads suppress the whole parent; only the heads render.
- A whole target with both replacement heads is assessment-ready through the suppressed-parent replacement set, and the highlight set is exactly long + short.
- If a child is unavailable while the whole mesh is loaded, the whole parent renders as fallback, loaded children are hidden, and the rendered whole satisfies readiness.
- If the whole mesh is absent and heads are only partially loaded, partial children render but whole-target submission stays blocked.
- Loaded long-head isolation renders exactly one surface, with no whole or sibling substitution.
- Unloaded short-head isolation renders nothing, keeps readiness `false`, and blocks submission.
- A loaded whole mesh cannot rescue an unloaded exact-child isolation.
- Opposite-side identities are never pulled into an isolated plan.
- The regional limb record set excludes an arm control record while all exported heads remain planned.
- Source invariants confirm the pinned fix excludes fallback-hidden children from readiness, `Viewport` requires the rendered or replaced target, `LessonView` remains submission-gated, and selection stays exact.

## Measured results

| Command | Result |
| --- | --- |
| `node scripts/verify-bot8-regional-limb-selection.mjs` | `46/46 PASS`, exit `0` |
| `node scripts/verify-bot8-regional-limb-selection.mjs --side right` | `26/26 PASS`, exit `0` |
| `npm run verify:bot8-eleven` | `94/94 PASS`, exit `0` |
| `node scripts/verify-bot8-regional-limb-selection.mjs --catalog` | Fails explicitly: six biceps runtime identities missing; exit `1` |
| `npm run typecheck` | Fails on two pre-existing gesture-worker errors at `4ac9145`; this branch edits no TypeScript |

The typecheck errors are `src/gestures/faceLandmarkerWorker.ts:53` and `src/gestures/landmarkerWorker.ts:52`, both `TS2554: Expected 0-1 arguments, but got 2`. They are unrelated to this fixture and were not modified.

## Boundary and handoff

No browser was started, no shared queue was used, no asset was generated, no candidate file was edited, and no registry, curriculum, coverage, canonical-ID, runtime-adoption, merge or push action was performed. No anatomy is accepted by this fixture.

SOVERIGNSPUNISHMENT owns integration folding and catalog reconciliation. SIX-SIDED-PRISM retains biceps femoris anatomical identity, placement and nomenclature authority. JUDGEMAN retains independent browser acceptance after HEPHESTUS exports the heads and the shared queue is released.
