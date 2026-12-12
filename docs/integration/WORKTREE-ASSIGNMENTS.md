# Isolated worktree assignments from approved foundation `e03d321`

Prepared: 2026-11-25  
Role: Bot10 Chief Integration Architect  
Authority: product-director foundation directive; Bot6 Gate 0 `APPROVE` in `M2-BASELINE-VERDICT-CODEX.md`; Bot5 coordination in `BOT5-FOUNDATION-COORDINATION.md`.  
Status: **historical assignment record; final consolidation is now on `development`**.

> **2026-11-25 consolidation addendum:** The authoritative worktree is
> `research-inputs/worktrees/development-authoritative`, branch `development`,
> application commit `225f42b3c098c13f3e3cd467200784dc695fc4b1`. All role worktrees below remain preserved historical
> sources. Future assignments derive from the current `development` tip in new isolated worktrees. See
> `PROJECT-STATE.md` and `HISTORICAL-BRANCH-REGISTRY.md`.

## 1. Approved foundation

```text
SHA:    e03d321fff2f3ee2d2e0d6ee6566c6539b008556
Parent: 0b8dd332698f3e6928eadbaf35ab65c2f9484221
Branch: codex/an-atomized-p0
```

Bot6 issued `APPROVE` for Gate 0 foundation use only. This is not final M2 acceptance, not approval of a green E2E
suite, and not permission to merge or push.

## 2. Assignment record

Role worktrees and branches were created directly from commit `e03d321`. All newly created worktrees were verified at
that exact SHA. Existing Codex-aligned Bot7 and Bot8 worktrees were adopted instead of duplicating them, preserving
their uncommitted contribution work.

| Role | Worktree | Branch | HEAD | Status | Notes |
|---|---|---|---|---|---|
| Bot1 | `research-inputs/worktrees/foundation-bot1-e03d321` | `foundation/bot1/e03d321` | `b378ced` (parent `e03d321`) | Clean | New isolated worktree. Catalog/profile patch committed and accepted by review; ready for Bot2. See `ROLE-PATCH-STATUS.md`. |
| Bot2 | `research-inputs/worktrees/foundation-bot2-e03d321` | `foundation/bot2/e03d321` | `9ffb136` (parent `e03d321`) | Clean | New isolated worktree. Runtime asset patch committed and accepted by review; ready for Bot3. See `ROLE-PATCH-STATUS.md`. |
| Bot3 | `research-inputs/worktrees/foundation-bot3-e03d321` | `foundation/bot3/e03d321` | `826e968` (parent `e03d321`) | Clean | Curriculum patch ACCEPT, applied as integration `d9e18aa`. See `ROLE-PATCH-STATUS.md`. |
| Bot4 | `research-inputs/worktrees/foundation-bot4-e03d321` | `foundation/bot4/e03d321` | `4f6c935` (parent `e03d321`) | Clean | Viewer/loader patch ACCEPT, applied as integration `c79113c`. See `ROLE-PATCH-STATUS.md`. |
| Bot7 | `research-inputs/worktrees/curriculum-assets-codex-align` | `visual/curriculum-assets-bot7-codex-align` | `6dfccfe` (parent `e03d321`) | Clean | Curriculum asset patch ACCEPT with documentation caveats; applied as integration `26d9af2`, reconciled by `10ecedc`. Canonical `foundation-bot7-e03d321` was not created to avoid duplicate divergence. |
| Bot8 | `research-inputs/worktrees/bot8-codex-adaptation` | `bot8/codex-effects-adaptation` | `a39f7d8` (chain `e03d321` → `c461d42` → `5b18d0a` → `a39f7d8`) | Clean | Effects patch ACCEPT after rework; applied as integration `9f784c`/`8768c2`/`5cde8c`. Canonical `foundation-bot8-e03d321` was not created to avoid duplicate divergence. |
| Bot9 (original) | `research-inputs/worktrees/foundation-bot9-e03d321` | `foundation/bot9/e03d321` | `e03d321` | Clean | Original isolated worktree preserved untouched; no Codex-compatible patch was authored there. |
| Bot9 (integration) | `research-inputs/worktrees/foundation-bot9-integration-d3a3800` | `foundation/bot9/integration-d3a3800` | `e8f0ce7` (parent `d3a3800`) | Clean | Measured benchmark/cache patch ACCEPT-reviewed and applied as integration `225f42b`; reported budget failures require Bot6/product-owner disposition. |
| Kilo | `research-inputs/worktrees/foundation-kilo-e03d321` | `foundation/kilo/e03d321` | `a48c594` (parent `ea6869f`) | Clean | Full range `e03d321..a48c594` ACCEPT after rework; applied as integration `d04f2fc`/`d3a3800`. |
| Bot10 integration | `research-inputs/worktrees/foundation-bot10-integration-e03d321` | `foundation/bot10-integration/e03d321` | `225f42b` | Clean | Final approved candidate: Bot1 `3b8fccd`, Bot2 `73fcd34`, bridge `b1246cf`, proof `9eb6271`, Bot3 `d9e18aa`, Bot4 `c79113c`, Bot7 `26d9af2`, Bot7 bridge `10ecedc`, Bot8 `9f784c`/`8768c2`/`5cde8c`, Kilo `d04f2fc`/`d3a3800`, and Bot9 `225f42b` applied. Owner final approval recorded; port `4185+` only. See `ROLE-PATCH-STATUS.md`. |

Bot5 is advisory only and Bot6 is the independent QA gate; neither receives an implementation worktree.

The existing documentation/evidence checkout `integration/bot10-visual-overhaul` remains at `e03d321` with its untracked
handoff documents preserved. It is not the implementation integration candidate.

## 3. Preserved uncommitted work

No existing worktree, branch, ref, or uncommitted change was modified. Specifically preserved:

- Codex worktree untracked QA artifacts `playwright.bot6foundation.config.ts`, `playwright.bot6targeted.config.ts`, and
  `tests/bot6-codex-targeted.temp.spec.ts`, all excluded from product commits and left untouched.
- Bot7 `curriculum-assets-codex-align` staged/modified curriculum assets and manifests.
- Bot8 `bot8-codex-adaptation` untracked effect files, including `EffectClock.ts`, `EffectQuality.ts`,
  `EffectResourceTracker.ts`, and `anatomyData.ts`.
- All historical branches, including Bot1 MAIN, Bot2 `aa1e167a`/`a4672fb`, Bot4 `135f49d`, Bot7 `6479959`, Bot8
  `6ad5413`/`c4c04fb`, Bot9 `094dded`/`167c575`, and Kilo `262c21a`.

## 4. Rules for assigned work

1. Work only in the assigned worktree; do not switch or mutate another agent’s worktree.
2. Derive every patch from `e03d321`; never import a complete old branch tree.
3. Apply the dependency order: Bot1 → Bot2 → Bot3 → Bot4 → Bot7 → Bot8 → Kilo → Bot9 → Bot6.
4. Preserve Codex title/shell/skeletal identity and static-title design. No `AsciiScene.tsx`, Atlas shell, dashboard, or
   obsolete navigation restoration without explicit product-owner authorization.
5. Do not silently delete or weaken baseline tests; retarget only with recorded rationale.
6. Keep the 11 unresolved progress contract-coverage items open until product decision, amended tests, or module-level
   proof is recorded.
7. Use ports `4185+` with `--strictPort` for isolated verification; port `4173` remains reserved.
8. Publish an exact patch SHA and scoped evidence before handing a patch downstream.
9. No primary-branch merge, remote push, reset, clean, stash, branch/ref deletion, or worktree removal.

Worktree assignment is not patch acceptance. Bot10 reviews each patch artifact before applying it to
`foundation-bot10-integration-e03d321`.
