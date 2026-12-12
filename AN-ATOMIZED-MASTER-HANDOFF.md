# AN-ATOMIZED — unified engineering handoff

Prepared: 2026-11-25  
Role: Bot10, Chief Integration Architect  
Status: **Milestone 2 consolidated into one authoritative local development branch. Milestone 3 not started.**

This handoff supersedes the earlier `master`/Kilo-era handoff narrative. Historical evidence remains in
`docs/integration/**` and `docs/integration/archive-pre-consolidation/**`; no historical branch, worktree, ref, dirty
file, or untracked file was deleted or overwritten.

## 1. Unified authority

| Item | Exact value |
|---|---|
| Sole authoritative branch | `development` |
| Authoritative application commit | `225f42b3c098c13f3e3cd467200784dc695fc4b1` |
| Parent | `d3a38005551237a913acb52160f0a87d053c6f08` |
| Authoritative checkout | `research-inputs/worktrees/development-authoritative` |
| Product-design foundation | `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` |
| Bot6 consolidation verdict | **ACCEPT** for exact `225f42b3c098c13f3e3cd467200784dc695fc4b1` |
| Product owner | Final approval and revised `development` strategy recorded |

`master`, `main`, `origin/main`, `origin/master`, all role branches, and all dirty worktrees remain preserved but
non-authoritative. See `docs/integration/HISTORICAL-BRANCH-REGISTRY.md`.

## 2. What the unified application contains

- Codex static skull title, one primary Start/Initialize action, black technical-grid visual direction, upper
  model/lower keyboard structure, and white key highlighting.
- Direct skeletal identification with all eight skeletal lessons and the M1 challenge/progress contracts.
- Five sourced muscular lessons, chapter-2 access, lazy-loaded lesson UI, and catalog-driven muscular viewer.
- 13 verified muscle groups × left/right = 26 selectable parent IDs, zero selectable subdivisions.
- Licensed local assets: static title skull, 242-structure BodyParts3D catalog, 26-mesh muscular GLB, and 57
  curriculum graphics with attribution.
- Bot8 effects API, Bot9 measured benchmark harness/raw runs/API-only cache primitive, Bot7 curriculum graphics, Bot3
  sourced content, Bot4 viewer API, Bot1/Bot2 data/assets, and Bot10 bridges/proof.
- Accepted educational feedback after incorrect answers; Bot5 classified the identification cue as `APPROVED-AS-IS`.

No separate development worktree is required to operate the application. All runtime files are local to the
`development-authoritative` checkout.

## 3. Verification summary

- Bot6: **ACCEPT**, 94/94 relevant tests, typecheck pass, build pass, asset validation pass.
- Bot10: typecheck exit 0; build exit 0 with 2193 modules transformed and the pre-existing chunk-size warning; asset
  validation exit 0 with 26/26 coverage and verified GLB SHA/mesh/triangle counts.
- Scoped suites: Bot1 24, Bot3 9, Bot4 6, Bot8 7, progress module 9, Kilo 12, Bot9 5 — all passed.
- Application tree: zero differences from accepted `225f42b` across source, public assets, package files, scripts,
  tests, Playwright configs, Vite configs, `index.html`, and tsconfigs.
- Product-owner review: live preview at `http://127.0.0.1:4186/`, reported “all approved,” including D46/D47/D48
  disposition and waiver of any separate final Bot6 artifact.

Full evidence is in `PROJECT-STATE.md`, `docs/integration/BOT6-CONSOLIDATION-VERDICT.md`,
`docs/integration/ROLE-PATCH-STATUS.md`, and `measurements/BOT9-MEASUREMENT-REPORT.md`.

## 4. Accepted limitations

D46 (title JS bytes), D47 (heap growth, noisy), and D48 (warm-reload muscular GLB response) are disclosed and
owner-approved. Bot9 muscular timing and P1 lifecycle items remain NO-CLAIM; the canonical cache is API-only and is not
claimed as runtime-wired. The Vite bundle-size warning is pre-existing. Frozen/default Playwright specs that target
obsolete Atlas/Progress/navigation selectors remain historical evidence only.

## 5. Future work rules

1. All workers derive from the current `development` tip in isolated worktrees.
2. No direct commits to `development`; submit scoped, reviewed patches.
3. No wholesale merge of historical branches or import of dirty worktrees.
4. Preserve the frozen visual, lesson, anatomy, asset, progress, challenge, keyboard, and feedback contracts.
5. Do not restore ASCII title animation, StartScreen, Atlas/dashboard shell, obsolete navigation, progress browser
   surface, or a styles.css title/layout rewrite without explicit product-owner authorization.
6. Ports `4185+` only; `4173` is reserved. Serialize browser-heavy work with one Playwright worker.
7. No remote push, force-update, reset, clean, stash, branch deletion, worktree removal, or destructive Git operation
   without explicit authorization.
8. Bot6 remains the independent QA gate. Milestone 3 is not started.

## 6. Launch

```powershell
cd "research-inputs/worktrees/development-authoritative"
npm run dev -- --host 127.0.0.1 --port 4186 --strictPort
```

Open `http://127.0.0.1:4186/`.
