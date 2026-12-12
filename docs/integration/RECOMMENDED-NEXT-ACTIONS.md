# Recommended next actions for Codex

> **2026-11-25 supersession note:** The Kilo-first sequence below is historical. The product director selected the
> Codex foundation and authorized the clean checkpoint `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`. Use
> `STABILIZATION-PLAN.md` as the single authoritative next-action plan. Bot6 has classified all 37 failures with 0
> genuine regressions (`BOT6-FAILURE-CLASSIFICATION.md`); Bot5 has recorded the exact foundation and isolated-worktree
> plan (`BOT5-FOUNDATION-COORDINATION.md`). Bot6 issued Gate 0 `APPROVE` for exact `e03d321`
> (`M2-BASELINE-VERDICT-CODEX.md`), and isolated role worktrees were assigned (`WORKTREE-ASSIGNMENTS.md`). No Kilo tree
> import or `AsciiScene` restoration is authorized.

Prepared 2026-11-24. This is a supervision handoff, not authorization to implement. No step below has been performed
except the read-only inventory and creation/update of handoff documents in the Bot10 integration worktree.

## Immediate position

- Preserved functional baseline: `3bf452c047c693cdff32474c97a4e0e9e70b7ba1`.
- Current Kilo redesign HEAD: `262c21add68e4dfc63b34bc865f3e10854b877bc`.
- Bot6 verdict: **REJECT current HEAD as the M2 baseline prerequisite**.
- Known-good Start-screen/M1 prerequisite: `bac619ee00c5ce4b72419a756d9b69e23cee0d45`.
- `96a2fdd18959c9b04dd6e4bfc8900470efec57b6` is rejected as an M2 baseline.
- No role worktree should be created and no M2 implementation should begin yet.

## 1. Freeze the verified record

1. Treat `docs/integration/M2-BASELINE-VERDICT.md` as the authority for Gate 0.
2. Keep `3bf452c` as the integration baseline of record until a corrected M2 candidate is approved.
3. Do not check out, reset, clean, merge, push, or delete any existing worktree or branch.
4. Preserve the MAIN checkout’s 29 dirty entries and the gutted `challenge-engine-worktree`.
5. Keep ports `4185+` for future isolated work; `4173` remains reserved.

## 2. Resolve the Kilo branch blockers in Kilo ownership

Ask the Kilo owner to correct these in `kilo-learn-redesign` or explicitly withdraw chapter 2 from the baseline:

1. `src/App.tsx:256-261` must handle chapter 2 if `ChapterGrid.tsx:38` enables it.
2. `src/components/ChapterGrid.tsx:33` must not say only Chapter 1 is available while chapter 2 is enabled.
3. `src/App.tsx:316` hardcodes `Chapter 1 — Skeleton` for every chapter.
4. `src/App.tsx:105-125` muscle lessons must not use empty `structureIds` and fall back to skull anatomy
   (`LessonView.tsx:65-70,376-377`).
5. `tests/ui-audit.spec.ts:26-31` still expects Muscular System to be locked; either keep it locked until real M2 is
   ready or amend the test through an explicit, reviewed M1 contract change.
6. Clean or relocate the one-off patch scripts added by `6478e05`.
7. Correct `KILO-HANDOFF.md`: stale HEAD `6478e05`, false chapter-2 routing claim, stale migration claim, and shell
   residue at lines 139-140.

Only the Kilo owner should author these edits. Integration should not repair Kilo files in another worktree.

## 3. Reconcile all named handoffs

1. Use `docs/integration/AGENT-CONTRIBUTION-INVENTORY.md` and the handoff-document index.
2. Treat every handoff as a claim, not proof. Verify each claim against commit ancestry, worktree status, and source.
3. Explicitly record that `BOT7-HANDOFF.md` was found and `BOT5-HANDOFF.md` remains missing; do not fabricate Bot5
   contents.
4. Resolve conflicts using repository evidence:
   - Bot10 visual acceptance failed despite passing build/E2E.
   - Kilo’s migration claim conflicts with `src/progress.ts`.
   - Kilo’s chapter-2 routing claim conflicts with `src/App.tsx`.
   - Bot1/Bot8/Bot9 side work is not integrated by virtue of having a branch or passing local checks.

## 4. Owner acknowledgement and contract freeze

Collect explicit acknowledgement for:

- `M2-OWNERSHIP.md` rows and contest rules.
- `M2-CONTRACTS.md` sections relevant to each role.
- `M2-DEPENDENCIES.md` handshake artifacts.
- `M2-ACCEPTANCE.md` evidence requirements.
- `M2-ANATOMY-VERIFICATION.md` anatomical decisions.

Do not use chat assent alone; record acknowledgement in the integration docs with date and role.

## 5. Establish the corrected baseline

1. After Kilo corrections, request a fresh Bot6 verdict on an exact SHA.
2. Bot6 must explicitly state `APPROVE` or `REJECT`, name the SHA, and restate Start-screen/22-animation evidence.
3. If Bot6 approves a corrected Kilo SHA, record it in a new or amended baseline verdict before branching.
4. If Bot6 does not approve, remain stopped. `bac619e` may be used only as a clean UI/M1 prerequisite, not as an
   approved M2 baseline containing the muscular chapter.

## 6. Isolated implementation after approval

Create role worktrees only from the Bot6-approved SHA, using branches such as:

```text
m2/bot1/muscle-catalog
m2/bot2/muscular-assets
m2/bot3/muscular-curriculum
m2/bot4/muscular-viewer
m2/bot8/effects-api
m2/bot9/measurement
m2/kilo/lesson-wiring
```

Rules:

- Bot1 defines IDs and anatomy first; Bot2 maps meshes to those IDs.
- Bot3 consumes Bot1 IDs; Kilo consumes Bot3 curriculum and Bot4 viewer props.
- Bot4 owns `Viewport.tsx`; Bot8 and Bot9 provide APIs/patches only.
- `src/progress.ts` and `src/challengeEngine.ts` are frozen unless an explicit contract amendment and Bot6 review
  approve a change.
- No muscle subdivision becomes selectable unless it is anatomically legitimate and has its own mesh/node.
- All third-party assets need license, license URL, attribution, and hash entries.

## 7. Additive integration

1. Create a separate integration worktree from the approved SHA.
2. Apply reviewed role commits/patches one at a time, never a whole-branch tree replacement.
3. For each applied commit, record source SHA, destination SHA, touched files, and a destructiveness report.
4. Reject any patch that deletes baseline tests, milestone CSS selectors, Start-screen animations, or progress
   semantics.
5. Run typecheck and build after each role group; run scoped tests before moving to the next dependency stage.

## 8. Final verification gates

Required before handoff:

1. `npm run typecheck` on the final candidate.
2. `npm run build` on the final candidate.
3. Full Playwright suite with no skipped/deleted baseline assertions unless explicitly amended.
4. Role-specific tests for catalog, assets, curriculum, viewer, lesson flow, effects, and cache.
5. Real-browser visual review with the full `M2-ACCEPTANCE.md` screenshot set.
6. Bot9 measured baseline/final comparison with script SHA, sample counts, and no estimated claims.
7. Bot6 independent final QA issuing `M2-FINAL-QA.md` with `APPROVE`.
8. Destructiveness report proving no Start animation, skeleton, progress, or milestone-module regression.

## 9. Release guardrails

- No remote push.
- No merge into primary `main`/`master` without explicit authorization.
- No reset, clean, stash, delete, or discard in any existing worktree.
- No repurposing of reserved Kilo pool worktrees.
- Preserve all source branches and uncommitted work exactly as inventoried.
