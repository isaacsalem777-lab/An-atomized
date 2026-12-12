# Bot8 — MYSTERIO: eleven-target render/visibility handoff

## Ownership and integration boundary

- Starting reference: `SOVERIGNSPUNISHMENT` terminal-compatible implementation `464d376964644711f90c8172b111e8bfc142287a` (`bot10/batch9-runtime-integration`).
- Isolated contribution branch: `bot8/eleven-target-render` in `research-inputs/worktrees/m3-bot8-eleven-render`. This is not an integration branch. `SOVERIGNSPUNISHMENT` owns folding it into the single integration line and registry reconciliation.
- `SIX-SIDED-PRISM` retains ownership of anatomical placement, landmarks, nomenclature and selection verdicts. This change supplies rendering/visibility evidence only.
- `MYSTERIO` owns rendering, visibility and complementary browser-free regression verification.
- `JUDGEMAN` retains independent browser acceptance. No anatomy is accepted by this handoff.

## Parent/subdivision defect resolution

The older Bot4 patch suppressed a parent whenever any child mesh had loaded, even if the child was filtered out, and expanded parent targeting to a partial child set. The corrected contract in `Viewport.tsx` uses a pure planner in `muscleSubdivisionVisibility.mjs`:

- A parent is suppressed only when a child is both visible and actually loaded.
- If every child is filtered out or unavailable, the parent mesh stays rendered and pointer-selectable as the whole-muscle fallback.
- If only some children are available, only those children render; the parent is suppressed and readiness stays false rather than synthesizing or implying a whole parent.
- Exact child isolation renders exactly one surface. No parent or sibling substitute is introduced.
- Selection remains exact (`selectedId === structure.id`). There is no implicit parent-to-child selection.
- Assessment highlighting remains exact (`new Set([isolationId])`). A partial child set is never presented as the whole parent.
- Camera fit uses only rendered records. A parent target still fits to its rendered children, but hidden or unavailable children are never pulled into view.
- Viewer DOM exposes `data-muscular-suppressed-parents` and `data-muscular-render-plan-ready` for later scoped browser regression.

## Browser-free verification

Command results on this branch:

| Check | Result |
| --- | --- |
| `npm run verify:bot8-eleven` | `94/94 PASS` |
| `npm run verify:m3-head-neck` | `76/76 PASS`; `240` denominator, `187` integrated, `53` unresolved, `runtimeOutsideBasis: 0` |
| `node scripts/validate-head-neck-batch7.mjs` | `32/32 PASS` |
| `node scripts/validate-head-neck-batch8.mjs` | `37/37 PASS` |
| `node scripts/validate-head-neck-batch9.mjs` | `30/30 PASS` |
| `npm run typecheck` | pass |
| `npm run build` | pass |

`verify:bot8-eleven` checks seven render-plan scenarios, Viewport source-contract invariants, all eleven manifest identities/hashes/negative gates, the eight explicit parent relationships, and the real catalog records through Vite SSR without launching a browser or server. Generated validator timestamps were restored to their committed values after the rerun; no registry or coverage file was edited.

## Files changed

- `src/components/Viewport.tsx`
- `src/components/muscleSubdivisionVisibility.mjs`
- `src/components/muscleSubdivisionVisibility.d.mts`
- `scripts/verify-bot8-eleven-targets.mjs`
- `package.json`
- this handoff

## Acceptance boundary

This is evidence for the frozen `187/240` candidate only. It does not add a mesh, change a canonical ID, change coverage, claim anatomical acceptance, use a browser slot, merge, push, adopt runtime, close a milestone or replace JUDGEMAN's independent acceptance. Browser proof of placement/landmarks and independent selection remains with `SIX-SIDED-PRISM` and `JUDGEMAN` through the one integration branch.
