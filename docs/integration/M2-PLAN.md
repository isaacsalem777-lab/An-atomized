# AN-ATOMIZED Milestone 2 coordination plan — muscular-system vertical slice

Status: **contract authoring / Bot6 baseline gate failed for current Kilo HEAD**. No M2 implementation has started.

This plan is written in the preserved Bot10 integration worktree. It does not merge, push, reset, clean,
stash, delete, or modify any other worktree, branch, port, or uncommitted file.

## Verified state at authoring time

| Item | Verified value |
|---|---|
| Preserved functional baseline | `integration/bot10-visual-overhaul` @ `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` |
| Reported M2/Start commit exists | `96a2fdd18959c9b04dd6e4bfc8900470efec57b6` — `feat(ui): integrate 22 ASCII Magic animations into Start screen` |
| Reported commit parent | `3ba7b2513b71ce394f02b3eb2aa6d26abcd53f65` |
| Designated Kilo worktree | `checkout/-Kilo-Learn` |
| Kilo branch | `kilo-learn-redesign` |
| Kilo HEAD at first verification | `bac619ee00c5ce4b72419a756d9b69e23cee0d45` |
| Kilo HEAD at final inventory | `262c21add68e4dfc63b34bc865f3e10854b877bc` |
| Kilo worktree status | clean (`git status --porcelain` produced no entries) |
| `96a2fdd` relationship to final HEAD | ancestor of current Kilo HEAD; 9 commits follow it |
| Bot10 baseline relationship to final HEAD | `3bf452c` is the merge-base and an ancestor of current Kilo HEAD; 49 commits follow the baseline |
| Bot6 gate | verdict issued in `M2-BASELINE-VERDICT.md`: **REJECT `262c21a`**; `96a2fdd` rejected; `bac619e` is the known-good Start-screen/M1 prerequisite |
| Anatomy research gate | independent 13-muscle/subdivision verification **complete**; report in `M2-ANATOMY-VERIFICATION.md` |

The reported `96a2fdd` is not the current checkout and is not sufficient as a baseline. The later commits in
`kilo-learn-redesign` include fixes to piece IDs, single-animation-per-scene behavior, all-22 representation,
scene-change flashing, landscape sizing, and key presentation. Bot6 verified that `bac619ee` is the known-good
Start-screen/M1 prerequisite, but rejected current HEAD `262c21add68e4dfc63b34bc865f3e10854b877bc` because the
partial muscular chapter is enabled but unreachable, uses empty `structureIds` that fall back to skull anatomy,
breaks a Milestone 1 UI-audit expectation, and has stale documentation/helper-script residue. See
`M2-BASELINE-VERDICT.md`. No M2 implementation is authorized.

## Non-negotiable guardrails

> Phase 2 amendment: the product director authorized continued work on `codex/an-atomized-p0 @ 0b8dd33`, not Kilo
> `262c21a`. `3bf452c` remains preserved and historically authoritative, but is not automatically the starting point.
> The product owner also explicitly waived the all-22 ASCII requirement for this exact Codex foundation; see
> `PRODUCT-OWNER-AMENDMENT.md`. These amended guardrails apply to the Codex foundation and its accepted delta.

1. No implementation, integration, merge, cherry-pick, push, reset, clean, stash, branch deletion, or worktree
   deletion until the baseline gate and contract freeze both pass.
2. Preserve every existing worktree/uncommitted change. Preserve `3bf452c` as the historical functional baseline, but
   do not revert to it by default after the product director authorized the Codex foundation.
3. Preserve the title screen. For the exact Codex foundation, the product-owner-approved static `title-skull.webp`
   specimen, telemetry, atom treatment, single Start action, and attribution replace all 22 ASCII Magic animations.
   Bot6 verifies the replacement before approval.
4. Preserve Milestone 1 contracts: storage key `an-atomized-progress`, accuracy `0–1`, `durationMs` as total
   elapsed session time, average time displayed in seconds, and migration only with reliable legacy evidence.
5. Preserve the direct identification entry for skeletal sections. Do not convert Skull to learn-first as part
   of M2.
6. No invented subdivisions and no pretend-selectable combined meshes. A subdivision becomes selectable only if
   it has an authoritative anatomical identity and its own mesh/node.
7. No generic dashboard redesign. The ASTRAL CHAIN-inspired identity is expressed through framing, typography,
   atmosphere, HUD accents, and anatomy-appropriate rendering, not by replacing the product model.
8. Isolated work only. Future dev servers use ports `4185+`; `4173` remains reserved and `4182`/`4183` are
   associated with prior Bot10 capture work.

## Phase gates

### Gate 0 — baseline approval (blocking)

Owner: Bot6, independent and read-only.

Required evidence (Phase 2 Codex foundation amendment):
- wired title/Start component at `codex/an-atomized-p0 @ 0b8dd33` plus accepted delta;
- product-owner-approved static title replacement verified: specimen, telemetry, atom treatment, attribution, and
  `PRODUCT-OWNER-AMENDMENT.md`; historic 22-scene evidence is not required for this foundation;
- one primary Start action and no Milestone 1 UI contract regressions;
- typecheck/build outcome;
- explicit `APPROVE`/`REJECT` and explicit baseline SHA or named-patch-baseline decision using
  `PATCH-BASELINE-IDENTITY.md`.

Decision rule:
- `APPROVE` + explicitly named SHA → proceed only from that SHA.
- `APPROVE` + `96a2fdd` → proceed only if Bot6 gives a concrete reason why later fixes must be excluded.
- `APPROVE` + `bac619ee` → permitted only if the muscular chapter is excluded from the baseline and will be added
  later through the M2 work breakdown.
- `REJECT` → stop; current status is this branch. Do not branch implementation from `262c21a`, `bac619e`, or
  `96a2fdd` until Bot6 issues a new verdict.

### Gate 1 — contract freeze (blocking)

Owner: integration coordinator, with role owners acknowledging.

Artifacts:
- `M2-OWNERSHIP.md` — file ownership and edit boundaries.
- `M2-DEPENDENCIES.md` — ordered dependency graph and handshake artifacts.
- `M2-CONTRACTS.md` — IDs, metadata schema, asset manifest, viewer props, curriculum schema, effects boundary,
  benchmark contract.
- `M2-ACCEPTANCE.md` — measurable acceptance criteria and evidence requirements.

Decision rule: implementation may start only after every role owner accepts the contracts that touch their files.

### Gate 2 — isolated implementation

Each role works from the approved baseline SHA in its own worktree/branch. Suggested branch pattern:
`m2/<role>/<scope>` (for example `m2/bot1/muscle-catalog`). Do not work directly in MAIN, the preserved Bot10
baseline, or another bot's worktree.

Role outputs are contract artifacts and tests, not broad application rewrites. Cross-role edits are delivered as
proposed patches to the owning role, not applied directly.

### Gate 3 — vertical-slice integration

Integration coordinator creates a separate integration worktree from the approved baseline. Integration is
additive commit-by-commit, never whole-branch tree replacement. For every candidate commit, record:
- exact source SHA and destination SHA;
- destructiveness report (deleted files/tests/CSS selectors, renamed IDs, route changes);
- typecheck and build result;
- scoped E2E result;
- visual screenshots;
- Bot6 regression result.

### Gate 4 — final acceptance

Required before any handoff:
- all acceptance criteria in `M2-ACCEPTANCE.md` pass;
- Bot6 issues final independent QA approval;
- visual reviewer accepts the entire flow;
- Bot9 publishes measured performance evidence, not estimates;
- no remote push and no merge into primary `main`/`master` without explicit authorization.

## Work breakdown

| Phase | Work item | Owner | Depends on | Exit evidence |
|---|---|---|---|---|
| 0 | Start-screen baseline verification | Bot6 | nothing | Bot6 `APPROVE`/`REJECT` with exact file/line and SHA decision |
| 0a | Anatomical scope verification | anatomy researcher | nothing | 13-muscle report with subdivisions, provenance, pitfalls |
| 1 | Freeze M2 contracts | coordinator | Gate 0, 0a | four M2 docs accepted by owners |
| 2a | Muscle IDs, provenance, data model | Bot1 | Gate 1, anatomy report | catalog tests, reviewed references, stable IDs |
| 2b | Muscle meshes and licensed asset manifest | Bot2 | Bot1 IDs | asset manifest, license/attribution, integrity hashes |
| 2c | Muscular intro and 13 structure lessons | Bot3 | Bot1 IDs/profiles | curriculum tests and source-linked content |
| 2d | Layer-aware viewer and selection | Bot4 | Bot1 IDs, Bot2 manifest | viewer tests, screenshots, no console errors |
| 2e | Reusable effects API | Bot8 | Gate 1 | effects tests and ownership handoff; no viewer edits |
| 2f | Performance harness | Bot9 | approved baseline, Gate 1 | measured baseline JSON and benchmark script |
| 2g | UI route and lesson wiring | Kilo | Bot3 curriculum, Bot4 viewer props | flow E2E, Start screen unchanged |
| 3 | Additive integration | coordinator | all role outputs | integration log and candidate SHA |
| 4 | Full QA and visual acceptance | Bot6 + coordinator | Gate 3 | final report and screenshots |

## Immediate next actions

1. Bot6 verdict received and recorded in `M2-BASELINE-VERDICT.md` and `M2-ACCEPTANCE.md`: current `262c21a` is
   rejected.
2. The Kilo owner must correct or explicitly withdraw the partial chapter-2 work before a new baseline can be
   proposed. Do not "fix" it in another role's worktree.
3. Anatomy verification is complete; exact subdivision decisions are recorded in `M2-ANATOMY-VERIFICATION.md`
   and folded into `M2-CONTRACTS.md`.
4. Ask each role owner to acknowledge the ownership row and contract section that affects them.
5. Request a fresh Bot6 verdict naming an exact corrected SHA. Only then create role worktrees.
