# AN-ATOMIZED repository and worktree map

Inventory date: 2026-11-24. Source of truth: `git worktree list --porcelain`, `git branch --all`, and
`git status --porcelain=v1 --untracked-files=all` in each registered worktree. This is read-only. No worktree was
created, removed, reset, cleaned, stashed, merged, pushed, or modified for this inventory except that this document
and the other M2 handoff artifacts were written into the preserved Bot10 integration worktree.

## Registered worktrees and exact HEADs

| # | Worktree path | Branch / state | Exact HEAD | Dirty entries |
|---:|---|---|---|---:|
| 1 | `checkout/` | `autonomous/overnight-2026-11-22` | `8f3ffbe2d9c9eacabe8cebee56d0e473d28d9699` | 29 (8 modified/index, 21 untracked) |
| 2 | `local-user/.local\share\kilo\worktree-pool\an-atomized-2eca2b3f2062\bright-phosphorus` | detached, reserved pool | `9db64009c99caebdfb90c9c835894c6cef10efb8` | 0 |
| 3 | `local-user/.local\share\kilo\worktree-pool\dist-4c5892a4917e\factual-quicksand` | detached, reserved pool | `9db64009c99caebdfb90c9c835894c6cef10efb8` | 0 |
| 4 | `checkout/challenge-engine-worktree` | `challenge-engine-worktree` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` | 39 (37 deletions, 2 untracked) |
| 5 | `checkout/-Kilo-Learn` | `kilo-learn-redesign` | `262c21add68e4dfc63b34bc865f3e10854b877bc` | 0 |
| 6 | `checkout/-Review` | `autonomous/vscode-review` | `b338eae8317ec4fbbd5dfab0cef586f30771aa6f` | 0 |
| 7 | `checkout/-VSCode` | `autonomous/vscode-overnight` | `0b71efa6ef15e893e0fa31084ab0492add10f708` | 0 |
| 8 | `research-inputs/worktrees/bot10-integration` | `integration/bot10-visual-overhaul` | `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` | 10 untracked |
| 9 | `research-inputs/worktrees/bot4-visual-overhaul` | `visual/bot4-viewport-overhaul` | `e3c1b48fca7db5f4a569cb45ca77b77667e33c71` | 2 untracked |
| 10 | `research-inputs/worktrees/bot8-effects` | `bot8/reusable-effects` | `6cb3fa8e8a15e81ef0dbfad2c8e10374af39edda` | 1 untracked |
| 11 | `research-inputs/worktrees/bot9-performance` | detached; branch `bot9-performance` now also at this commit | `167c5759173fa8fcf14b659ae7d4d6fa1816efd2` | 4 (2 modified, 2 untracked) |
| 12 | `research-inputs/worktrees/catalog-registry` | `arch/catalog-asset-registry` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` | 5 (2 modified, 3 untracked) |
| 13 | `research-inputs/worktrees/config-test` | detached | `0b71efa6ef15e893e0fa31084ab0492add10f708` | 0 |
| 14 | `research-inputs/worktrees/curriculum-assets-bot7` | `visual/curriculum-assets-bot7` | `93fca2cbda2c6ff91414b12dae9424ae96546042` | 0 |
| 15 | `research-inputs/worktrees/facial-references` | `agent/facial-bone-references` | `533da45eb168b6df031697df6bda310a6e4d95c9` | 0 |
| 16 | `research-inputs/worktrees/integration` | `agent/anatomy-reference-integration` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` | 0 |
| 17 | `research-inputs/worktrees/integration-p0b-milestone1` | `integration/p0b-milestone1-foundation` | `e3a98a881cf8a75f895373f78f6a6db8796610bc` | 2 untracked |
| 18 | `research-inputs/worktrees/integration-visual-overhaul` | `integration/visual-overhaul` | `b0b83567c64f78142b9f8db5daec10095882e3c6` | 0 |
| 19 | `research-inputs/worktrees/learning-experience` | `agent/learning-experience` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` | 6 (2 modified, 4 untracked) |
| 20 | `research-inputs/worktrees/m2-muscle-catalog` | `feat/m2-muscle-catalog` | `692876b82360a5e88b9887f4c5f04ae1b5b4f8df` | 0 |
| 21 | `research-inputs/worktrees/milestone-1-usability` | `agent/milestone-1-usability` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` | 14 (8 modified, 6 untracked) |
| 22 | `research-inputs/worktrees/primary-merge-m1` | `master` | `b0b83567c64f78142b9f8db5daec10095882e3c6` | 5 (4 modified, 1 untracked) |
| 23 | `research-inputs/worktrees/provenance-task` | `agent/provenance-validation` | `0b71efa6ef15e893e0fa31084ab0492add10f708` | 0 |
| 24 | `research-inputs/worktrees/qa-m2-muscular` | `qa/m2-muscular-tests` | `692876b82360a5e88b9887f4c5f04ae1b5b4f8df` | 1 untracked |
| 25 | `research-inputs/worktrees/skull-references` | `agent/skull-reference-coverage` | `e9f8fcd65208305ab11c82482766e992d748177f` | 0 |
| 26 | `research-inputs/worktrees/visual-asset-pack` | `feat/visual-asset-pack` | `3f88282f38c600be7ae8d2749a509b09e52afe46` | 0 |
| 27 | `research-inputs/worktrees/visual-astral-overhaul` | `visual/astral-chain-overhaul` | `1637e5c76031db5cba1e92e377541d17828e9016` | 5 untracked |
| 28 | `research-inputs/worktrees/an-atomized-p0\An-Atomized` | `codex/an-atomized-p0` | `0b8dd332698f3e6928eadbaf35ab65c2f9484221` | 10 (8 modified, 2 untracked) — current Codex candidate |

Row 28 was appended during the Phase 1 resurvey after the product director authorized continued M2 work on Codex's
foundation. It is the current development candidate; no branch, commit, or uncommitted entry in it was altered. A later
read-only resurvey observed a tenth entry, untracked `playwright.bot6verify.config.ts`, after Bot6 QA was launched; it
is preserved untouched and identified in `PATCH-BASELINE-IDENTITY.md`.

## Branch and primary-branch status

Local branches at exact commits:

| Branch | Exact commit |
|---|---|
| `agent/anatomy-reference-integration` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` |
| `agent/facial-bone-references` | `533da45eb168b6df031697df6bda310a6e4d95c9` |
| `agent/learning-experience` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` |
| `agent/milestone-1-usability` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` |
| `agent/provenance-validation` | `0b71efa6ef15e893e0fa31084ab0492add10f708` |
| `agent/skull-reference-coverage` | `e9f8fcd65208305ab11c82482766e992d748177f` |
| `arch/catalog-asset-registry` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` |
| `autonomous/overnight-2026-11-22` | `8f3ffbe2d9c9eacabe8cebee56d0e473d28d9699` |
| `autonomous/vscode-overnight` | `0b71efa6ef15e893e0fa31084ab0492add10f708` |
| `autonomous/vscode-review` | `b338eae8317ec4fbbd5dfab0cef586f30771aa6f` |
| `bot8/reusable-effects` | `6cb3fa8e8a15e81ef0dbfad2c8e10374af39edda` |
| `bot9-performance` | `167c5759173fa8fcf14b659ae7d4d6fa1816efd2` |
| `challenge-engine-worktree` | `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` |
| `codex/an-atomized-p0` | `0b8dd332698f3e6928eadbaf35ab65c2f9484221` |
| `feat/m2-muscle-catalog` | `692876b82360a5e88b9887f4c5f04ae1b5b4f8df` |
| `feat/visual-asset-pack` | `3f88282f38c600be7ae8d2749a509b09e52afe46` |
| `integration/bot10-visual-overhaul` | `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` |
| `integration/p0b-milestone1-foundation` | `e3a98a881cf8a75f895373f78f6a6db8796610bc` |
| `integration/visual-overhaul` | `b0b83567c64f78142b9f8db5daec10095882e3c6` |
| `kilo-learn-phase` | `968f6ff11dd00dcfbe0fb7788f2061b3227c1266` |
| `kilo-learn-redesign` | `262c21add68e4dfc63b34bc865f3e10854b877bc` |
| `master` | `b0b83567c64f78142b9f8db5daec10095882e3c6` |
| `qa/m2-muscular-tests` | `692876b82360a5e88b9887f4c5f04ae1b5b4f8df` |
| `recovery/cline-interrupted-work` | `0b71efa6ef15e893e0fa31084ab0492add10f708` |
| `visual/astral-chain-overhaul` | `1637e5c76031db5cba1e92e377541d17828e9016` |
| `visual/bot4-viewport-overhaul` | `e3c1b48fca7db5f4a569cb45ca77b77667e33c71` |
| `visual/curriculum-assets-bot7` | `93fca2cbda2c6ff91414b12dae9424ae96546042` |

Primary/remote status:
- local `master` = `b0b83567c64f78142b9f8db5daec10095882e3c6`, checked out in `primary-merge-m1` with 5 dirty entries.
- `origin/master` = `6c020fe839596b55ad3122dbe30d0a377bfbeb4e`; local master is `12 ahead, 0 behind` origin/master.
- `origin/HEAD` and `origin/main` = `9db64009c99caebdfb90c9c835894c6cef10efb8`; local `master` is `32 ahead, 2 behind` against `origin/main`.
- `origin` itself is `9db6400...`; the two Kilo pool worktrees are detached at that commit.
- No push was performed.

## Snapshot drift note

Some non-baseline worktrees continued to move during this handoff investigation. Earlier observations recorded Kilo at
`bac619e`/`262c21a`, Bot9 at `2a61181`/`167c575`, and Bot7 at `d049809`/`1e0555`/`93fca2c`. The table above uses the
final `git worktree list --porcelain` snapshot. The preserved integration baseline `3bf452c` did not move. Treat any
side-branch SHA as a point-in-time observation, not a permanent identity.

The Phase 1 resurvey added the Codex worktree at `codex/an-atomized-p0 @ 0b8dd33`. It is two commits ahead of
`3bf452c`: `936fd4d` ported the Kilo title animation, then `0b8dd33` removed it and checkpointed the redesigned
skeletal challenges. The Codex worktree also has 9 uncommitted entries. See `PHASE1-CURRENT-BASELINE.md`.

## Reserved / special worktrees

- `bright-phosphorus` and `factual-quicksand` are detached Kilo pool worktrees at `9db6400`. Prior coordination
  records treat them as reserved/metadata-only, not as the designated Kilo worktree.
- `config-test` is detached at `0b71efa` and is not an implementation baseline.
- `bot9-performance` is detached at `167c575`; branch `bot9-performance` also points there. It has uncommitted
  Bot9/Bot8-era repair copies.
- `challenge-engine-worktree` is gutted: most repository files are deleted in the working tree, with only
  `src/challengeEngine.ts` and `tests/challenge-engine.spec.ts` untracked. Preserve it; never use it as a source tree.
- `m2-muscle-catalog` is named for M2 but its HEAD is the old Milestone 1 `692876b` work; it contains no new muscle
  catalog commit. `qa-m2-muscular` shares that HEAD and has one untracked spec.

## Full uncommitted/untracked state (preserve as-is)

### MAIN checkout — `8f3ffbe`
```text
 M src/App.tsx
 M src/components/ChapterGrid.tsx
 M src/components/SkullChallenge.tsx
 D src/components/StartScreen.tsx
 M src/components/Viewport.tsx
MM src/styles.css
A  src/visual-profiles.ts
 M tests/ui-audit.spec.ts
?? .opencode/agents/anatomy-researcher.md
?? .opencode/agents/implementer.md
?? .opencode/agents/reviewer.md
?? .opencode/agents/tester.md
?? .vscode/launch.json
?? AUDIT_REPORT.md
?? AUDIT_SUMMARY.md
?? BOT1-HANDOFF.md
?? BOT3-HANDOFF.md
?? BOT6-HANDOFF.md
?? Bot8_THREE_JS_RESOURCE_LIFECYCLE_AUDIT.md
?? CURRICULUM.md
?? Modelfile
?? Modelfile.txt
?? PERFORMANCE_ANALYSIS.md
?? VERIFICATION_PASS2.md
?? challenge-engine-worktree/
?? opencode.json
?? src/challengeEngine.ts
?? src/progress.ts
?? tests/challenge-engine.spec.ts
```

### `challenge-engine-worktree` — `a4672fb`
```text
 D .gitignore
 D BACKLOG.md
 D CONTRIBUTING.md
 D README.md
 D index.html
 D package-lock.json
 D package.json
 D playwright.config.ts
 D public/assets/anatomy/bodyparts3d/skeleton-3.0/ORGANUI-LICENSE.txt
 D public/assets/anatomy/bodyparts3d/skeleton-3.0/README.md
 D public/assets/anatomy/bodyparts3d/skeleton-3.0/UPSTREAM-ATTRIBUTION.md
 D public/assets/anatomy/bodyparts3d/skeleton-3.0/manifest.json
 D public/assets/anatomy/bodyparts3d/skeleton-3.0/selected-parts.tsv
 D public/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb
 D src/App.tsx
 D src/App.tsx.pre-navigation-fix.bak
 D src/App.tsx.pre-repair.bak
 D src/components/ChapterGrid.tsx
 D src/components/OnScreenKeyboard.tsx
 D src/components/SkullChallenge.tsx
 D src/components/Viewport.tsx
 D src/data/anatomy.ts
 D src/data/skeleton-structures.json
 D src/data/skullChallenge.ts
 D src/main.tsx
 D src/styles.css
 D src/utils/disposeModelResources.ts
 D tests/anatomy-identity.spec.ts
 D tests/interaction.spec.ts
 D tests/mesh-resources.spec.ts
 D tests/skull-challenge.spec.ts
 D tests/smoke.spec.ts
 D tests/ui-audit.spec.ts
 D tsconfig.app.json
 D tsconfig.json
 D tsconfig.node.json
 D vite.config.ts
?? src/challengeEngine.ts
?? tests/challenge-engine.spec.ts
```

### Bot10 integration worktree — `3bf452c`
```text
?? docs/integration/KILO-REDESIGN-COORDINATION.md
?? docs/integration/M2-ACCEPTANCE.md
?? docs/integration/M2-ANATOMY-VERIFICATION.md
?? docs/integration/M2-CONTRACTS.md
?? docs/integration/M2-DEPENDENCIES.md
?? docs/integration/M2-OWNERSHIP.md
?? docs/integration/M2-PLAN.md
?? docs/integration/VISUAL-ACCEPTANCE.md
?? docs/integration/screenshots/contact-sheet.png
?? scripts/make-contact-sheet.ps1
```
This document and the other new master-handoff artifacts are also untracked additions here.

### Bot4 worktree — `e3c1b48`
```text
?? BOT4-HANDOFF.md
?? docs/visual-overhaul/BOT8_EFFECTS_HANDOFF.md
```

### Bot8 worktree — `6cb3fa8`
```text
?? BOT8-HANDOFF.md
```

### Bot9 worktree — `2a61181`
```text
 M src/components/SkullChallenge.tsx
 M src/styles.css
?? src/challengeEngine.ts
?? src/progress.ts
```

### Catalog registry worktree — `a4672fb`
```text
 M src/components/Viewport.tsx
 M src/data/anatomy.ts
?? src/data/anatomyAssets.ts
?? src/data/manifests/bodyparts3d-skeleton-3.0.json
?? tests/anatomy-asset-registry.spec.ts
```

### Milestone 1 foundation worktree — `e3a98a8`
```text
?? PROJECT-STATE-BASELINE.md
?? src/components/TabNavigation.tsx
```

### Learning experience worktree — `a4672fb`
```text
 M src/components/SkullChallenge.tsx
 M tests/skull-challenge.spec.ts
?? src/components/StructureFeedback.css
?? src/components/StructureFeedback.tsx
?? src/data/learningContent.ts
?? tests/learning-content.spec.ts
```

### Milestone 1 usability worktree — `a4672fb`
```text
 M src/App.tsx
 M src/components/ChapterGrid.tsx
 M src/components/SkullChallenge.tsx
 M src/styles.css
 M tests/interaction.spec.ts
 M tests/skull-challenge.spec.ts
 M tests/smoke.spec.ts
 M tests/ui-audit.spec.ts
?? playwright.milestone1.config.ts
?? src/challengeEngine.ts
?? src/components/LessonView.tsx
?? src/components/TabNavigation.tsx
?? src/progress.ts
?? tests/milestone-1.spec.ts
```

### Primary merge worktree (`master`) — `b0b8356`
```text
 M index.html
 M src/App.tsx
 M src/components/ChapterGrid.tsx
 M src/main.tsx
?? src/visual-system.css
```

### QA M2 worktree — `692876b`
```text
?? tests/m2-muscular-system.spec.ts
```

### Visual astral overhaul worktree — `1637e5c`
```text
?? docs/visual-evidence/before-challenge.png
?? docs/visual-evidence/before-chapters.png
?? docs/visual-evidence/before-lessons.png
?? docs/visual-evidence/before-progress.png
?? docs/visual-evidence/before-title.png
```

Clean worktrees at inventory time: Kilo Learn, An-Atomized-Review, An-Atomized-VSCode, both Kilo pool worktrees, config-test, curriculum-assets-bot7, facial-references, integration, integration-visual-overhaul, m2-muscle-catalog, provenance-task, skull-references, visual-asset-pack.
