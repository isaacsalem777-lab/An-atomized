# Phase 1 — current development baseline survey

Prepared: 2026-11-24  
Role: Bot10, Chief Integration Architect  
Method: read-only git/source inspection. No branch, worktree, commit, port, tracked file, or uncommitted file was
changed. Bot5 ownership reconciliation and Bot6 independent QA were launched as separate read-only reviews and are
recorded when they return.

This document supersedes the older “STOP at `262c21a`” position only for the purpose of identifying the current Codex
foundation. It does **not** approve an M2 baseline and does **not** authorize integration.

> **2026-11-25 checkpoint addendum:** The 9 reviewed Codex product entries below were committed by the delegated Codex
> owner as `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`, parent `0b8dd33`. The worktree is clean. The temporary QA config
> is excluded. The survey below remains the historical observation that led to the checkpoint; current next actions are
> in `STABILIZATION-PLAN.md`. Bot6's 45/37 failed run used the same file contents and is being classified, not treated
> as 37 proven regressions.
>
> **Mandatory foundation directive (2026-11-25):** Codex `e03d321` is the sole authoritative development foundation.
> Old branches are historical contribution repositories only. Bot6 classified the 37 failures: 19 obsolete, 7
> intentionally superseded, 0 genuine regressions, 0 environmental, 11 unresolved progress contract-coverage items.
> See `FOUNDATION-DESIGNATION.md` and `BOT6-FAILURE-CLASSIFICATION.md`.

## 1. Current candidate determination

The product director authorized continued development on Codex's newer foundation. The current development candidate
is therefore:

```text
Worktree: research-inputs/worktrees/an-atomized-p0\An-Atomized
Branch:   codex/an-atomized-p0
HEAD:     0b8dd332698f3e6928eadbaf35ab65c2f9484221
Subject:  Checkpoint the redesigned Skeleton challenges
```

Lineage:

```text
3bf452c047c693cdff32474c97a4e0e9e70b7ba1  historical Bot10 integration baseline
  └─ 936fd4dc82efabc973f758d7a54140ad35b37769  Port Kilo title animation onto the Milestone 1 baseline
       └─ 0b8dd332698f3e6928eadbaf35ab65c2f9484221  Checkpoint the redesigned Skeleton challenges  ← current HEAD
```

Verified relationships:

| Check | Result |
|---|---|
| `3bf452c` is merge-base of `3bf452c` and `codex/an-atomized-p0` | Yes |
| Commits from `3bf452c` to Codex HEAD | 2 |
| Commits from Codex HEAD back to `3bf452c` | 0 |
| Merge-base with Kilo `bac619e` | `3bf452c` |
| Merge-base with Kilo `262c21a` | `3bf452c` |
| Kilo ASCII/M2 lineage in Codex ancestry | No; only the short-lived port at `936fd4d`, then removed at `0b8dd33` |

**Decision:** `3bf452c` remains the historical integration baseline of record, but it is not the current development
baseline. `262c21a` is not the starting point for this phase. The candidate under review is Codex's `0b8dd33` plus its
uncommitted delta.

## 2. Codex commits

### 2.1 `936fd4dc82efabc973f758d7a54140ad35b37769`

Subject: `Port Kilo title animation onto the Milestone 1 baseline`

Files:

- `src/App.tsx`
- `src/ascii-art.d.ts`
- `src/components/AsciiScene.tsx`
- `src/styles.css`

This briefly restored the Kilo ASCII title animation on top of the Bot10 baseline: 76-line `AsciiScene.tsx`, ESM
loader, 22-scene structure, and related styles.

### 2.2 `0b8dd332698f3e6928eadbaf35ab65c2f9484221`

Subject: `Checkpoint the redesigned Skeleton challenges`

Files: 13 changed, 827 insertions / 1,323 deletions.

- `src/App.tsx` — 641-line reduction; replaces prior routing with a compact title → chapter grid → lesson grid →
  challenge flow.
- `src/components/AsciiScene.tsx` — deleted (76 lines).
- `src/ascii-art.d.ts` — deleted (14 lines).
- `src/components/SkullChallenge.tsx` — rewritten into a generic skeletal region challenge.
- `src/data/skeletalLessons.ts` — new skeletal lesson registry and regional challenge generator.
- `src/data/skullChallenge.ts` — adjusted exports for the generic challenge.
- `src/components/ChapterGrid.tsx`, `src/components/Viewport.tsx`, `src/styles.css` — redesigned skeleton presentation.
- Tests updated/added: `milestone-1.spec.ts`, `skeletal-regions.spec.ts`, `skull-challenge.spec.ts`, `ui-audit.spec.ts`.

The committed candidate no longer contains `AsciiScene.tsx` or `ascii-art.d.ts`.

## 3. Uncommitted delta in the Codex worktree

Observed at survey time; preserve exactly. These entries are not part of committed HEAD `0b8dd33` and must not be
silently treated as committed baseline evidence.

| Entry | State | Observed change |
|---|---|---|
| `public/assets/visual/ASSET_MANIFEST.md` | Modified | Adds provenance paragraph for `title-skull.webp`. |
| `src/App.tsx` | Modified | Adds 12-entry telemetry backdrop; replaces scanner SVG with `title-skull.webp` figure and attribution link. |
| `src/components/ChapterGrid.tsx` | Modified | Removes chapter number from button; adds `LockKeyhole` icon in locked badge. |
| `src/components/SkullChallenge.tsx` | Modified | 51-line adjustment to challenge presentation/behavior. |
| `src/data/skeletalLessons.ts` | Modified | Adds explicit `hand` field and ordered right/left hand target generation. |
| `src/styles.css` | Modified | 141-line visual adjustment. |
| `tests/skeletal-regions.spec.ts` | Modified | Adds full-viewport canvas, preview, hand-side, and completion assertions. |
| `tests/ui-audit.spec.ts` | Modified | Adds title specimen, telemetry animation, and atom-centering assertions. |
| `public/assets/visual/title-skull.webp` | Untracked | 21,602-byte WebP render of bundled BodyParts3D cranial/facial meshes; SHA-256 `7a05ab4815cf3fb82e14e277ee96b05b90b23c7d5ea0263ce1e94ce76660aa46`. |

The uncommitted delta must be either committed by the Codex owner into a new candidate SHA or explicitly excluded from
the baseline record before Bot6 can approve an exact SHA. Bot10 will not commit it.

A later read-only resurvey observed a **tenth** untracked entry, `playwright.bot6verify.config.ts`, after Bot6 QA was
launched. It targets port `4192`, is preserved untouched, and is treated as a QA-harness artifact rather than product
source unless explicitly included. Exact per-file Git blob IDs and SHA-256 values for all 10 working entries are in
`PATCH-BASELINE-IDENTITY.md`.

## 4. Current application architecture at candidate

Source evidence at Codex worktree:

- `src/App.tsx:8` defines views: `title`, `chapter-grid`, `chapter-lessons`, `lesson`.
- `src/App.tsx:29-55` renders the title screen with one `aria-label="Start"` button at `:44`, visible `Initialize`.
- `src/App.tsx:49-52` renders a static skull specimen image; there is no `<AsciiScene />`.
- `src/App.tsx:57-62` allows chapter 1 only.
- `src/App.tsx:64-69` routes lessons directly into lazy `SkeletalChallenge`.
- `src/App.tsx:72-97` renders the lesson grid from `skeletalLessons`.
- `src/data/skeletalLessons.ts:4-13` defines 8 skeletal regions: skull, spine, ribs, arms, legs, pelvis, hands, feet.
- `src/data/skeletalLessons.ts:20-29` defines regional filters over the existing anatomy catalog.
- `src/data/skeletalLessons.ts:54-89` generates challenge stages/targets; the uncommitted delta special-cases hands into
  explicit right/left stages with one structure per target.
- `src/components/SkullChallenge.tsx` is now the generic skeletal identification component, not skull-only.
- `src/components/ChapterGrid.tsx` still exposes only chapter 1 as available in the observed source.
- No `LessonView`, `muscularCurriculum`, `muscleAnatomy`, `public/assets/anatomy/muscular/**`, or `src/effects/**`
  wiring is present in this candidate.

## 5. Preservation flags requiring Bot6/product decision

| Requirement | Current observation | Gate implication |
|---|---|---|
| One primary Start action | Present in `App.tsx:44`. | Candidate-level pass, pending Bot6 runtime check. |
| All 22 ASCII Magic animations | `AsciiScene.tsx` deleted at `0b8dd33`; static WebP title specimen added in uncommitted delta. | **Product-owner-waived for this exact Codex foundation** in `PRODUCT-OWNER-AMENDMENT.md`; Bot6 verifies the static replacement instead of 22 scenes. |
| Direct skeletal identification navigation | Present: lesson buttons go directly to `SkeletalChallenge`. | Candidate-level pass, pending Bot6 runtime check. |
| Black technical-grid identification UI / upper model / lower keyboard / white keypress | Implemented in rewritten `SkullChallenge.tsx` and CSS; uncommitted CSS alters it. | Bot6 must verify source and runtime. |
| Scoring/progress contract | No observed change to `src/progress.ts` or `src/challengeEngine.ts`. | Bot6 must confirm. |
| No skeletal regression | New eight-region challenge generator and tests added; uncommitted hand-side behavior added. | Bot6 must run scoped/full tests. |
| M2 muscular slice | Not present. | Expected; M2 work starts only after baseline approval. |

Bot10 will not declare this conflict resolved by build success, screenshots, or a handoff claim.

## 6. Worktree inventory summary

A full registered-worktree count now includes Codex's new worktree: **28 worktrees**. Key observed states:

| Worktree / ref | HEAD | Dirty entries | Relevance |
|---|---|---:|---|
| `codex/an-atomized-p0` | `0b8dd33` | 9 | Current development candidate. Preserve exactly. |
| MAIN `autonomous/overnight-2026-11-22` | `8f3ffbe` | 27 | Preserve exactly. |
| `challenge-engine-worktree` | `a4672fb` | 39 | Preserve exactly; gutted source tree. |
| Bot10 integration | `3bf452c` | 21 | Coordination/docs worktree; no integration performed. |
| Kilo `kilo-learn-redesign` | `262c21a` | 0 | Previously rejected M2 prerequisite; not current starting point. |
| Bot4 `visual/bot4-viewport-overhaul` | `e3c1b48` | 2 | Muscular viewer foundation, side-only. |
| Bot8 `bot8/reusable-effects` | `6cb3fa8` | 1 | Effects API, side-only. |
| Bot9 detached | `167c575` | 4 | Cache/performance, side-only. |
| Bot7 `visual/curriculum-assets-bot7` | `93fca2c` | 0 | Muscular graphics, side-only. |
| `master` / `integration/visual-overhaul` | `b0b8356` | 5 / 0 | Primary ref; no merge authorized. |

No destructive Git operation was performed.

## 7. Gate status

| Gate | Owner | Status |
|---|---|---|
| Current baseline identification | Bot10 | Complete: candidate `0b8dd33` + 10 observed uncommitted entries identified; exact hashes in `PATCH-BASELINE-IDENTITY.md`. |
| Ownership reconciliation | Bot5 | Complete: read-only report folded into `PHASE2-OWNERSHIP-AND-CONTRACTS.md`. |
| Product ASCII decision | Product owner | Complete: static-title waiver recorded in `PRODUCT-OWNER-AMENDMENT.md`. |
| Independent baseline QA | Bot6 | Launched with waiver follow-up; pending formal `APPROVE`/`REJECT`. |
| Contract freeze | Bot10 with role owners | Amended and documented; blocked by baseline verdict and owner acknowledgement. |
| Role worktree creation | Bot10 | **Not authorized.** |
| Integration | Bot10 | **Not started.** |
| Final QA / acceptance | Bot6 | **Not started.** |

## 8. Immediate next actions

1. **Done:** Bot5 ownership memo received and folded into `PHASE2-OWNERSHIP-AND-CONTRACTS.md`.
2. Receive Bot6 baseline verdict with the product-owner waiver applied.
3. If Bot6 rejects, return remediation requirements to Codex owner; do not integrate.
4. If Bot6 approves, record the exact approved SHA or exact named-patch-baseline decision in a new baseline verdict.
5. **Done:** product owner authorized the static-title waiver for the exact Codex foundation; contract amendments and destructiveness record are in `PRODUCT-OWNER-AMENDMENT.md`. Bot6 still must verify the replacement.
6. Collect owner acknowledgement of the updated ownership/contract package.
7. Only then create isolated M2 role worktrees from the approved SHA.

Until then, the integration worktree remains documentation-only.
