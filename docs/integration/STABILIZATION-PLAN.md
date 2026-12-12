# Single prioritized stabilization plan — AN-ATOMIZED foundation

Prepared: 2026-11-25  
Role: Bot10, Chief Integration Architect  
Status: **historical stabilization plan; final consolidation completed and superseded by `PROJECT-STATE.md`**. This
document remains the ordered foundation-stabilization evidence and is not permission to modify any historical role
worktree without the named owner.

> **2026-11-25 consolidation addendum:** All accepted patches in this plan were integrated at
> `225f42b3c098c13f3e3cd467200784dc695fc4b1`. Bot6 ACCEPT and product-owner approval closed the final gate. The
> authoritative branch is `development`; future work starts from its current tip in isolated worktrees.

## Executive state

- Product director authorized Codex's static-title/telemetry design; preserve Codex visual and gameplay direction.
- The complete reviewed Codex product delta was checkpointed by the delegated Codex owner:
  `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`, parent `0b8dd332698f3e6928eadbaf35ab65c2f9484221`, branch
  `codex/an-atomized-p0`. The worktree is clean; no QA artifact was committed.
- Bot6's prior run reported **45 passed / 37 failed** against the same file contents while they were dirty. Bot6 has
  classified all 37: 19 obsolete selectors/navigation, 7 intentionally superseded behaviors, 0 genuine regressions,
  0 environmental failures, and 11 unresolved progress contract-coverage items. See
  `BOT6-FAILURE-CLASSIFICATION.md`.
- No muscular system may be merged into an unapproved baseline. No primary-branch merge, remote push, reset, clean,
  stash, deletion, or worktree removal is authorized.

## 0. Non-negotiable preserved functionality

Every patch and test amendment must preserve the following unless the product owner explicitly amends the requirement:

1. Codex static title identity: `title-skull.webp`, telemetry, atom-in-“O”, one primary `Start`/`Initialize` action,
   BodyParts3D/DBCLS attribution. Do not restore `AsciiScene.tsx` or the all-22 ASCII requirement for this foundation.
2. Direct skeletal identification flow and Codex `src/data/skeletalLessons.ts` lesson model.
3. 242-structure BodyParts3D skeletal catalog and no skeletal-regression tests.
4. `src/progress.ts` storage/accuracy/duration contract and `src/challengeEngine.ts` behavior.
5. Black technical-grid UI, upper model / lower keyboard split, and white physical-key highlighting.
6. Four-view Codex shell: `title`, `chapter-grid`, `chapter-lessons`, `lesson`. Do not import Kilo's dashboard shell.
7. Port `4173` remains reserved; verification uses ports `4185+`.

---

## P0 — Clean foundation checkpoint (completed; record verified)

**Owner:** Codex owner. **Bot10 role:** proposal, hash verification, documentation only.

### Exact affected files committed in `e03d321`

```text
public/assets/visual/ASSET_MANIFEST.md
public/assets/visual/title-skull.webp
src/App.tsx
src/components/ChapterGrid.tsx
src/components/SkullChallenge.tsx
src/data/skeletalLessons.ts
src/styles.css
tests/skeletal-regions.spec.ts
tests/ui-audit.spec.ts
```

### Acceptance criteria

- Parent is `0b8dd33`; subject is `Checkpoint Codex title and skeletal challenge polish`. - Bot10 re-verified HEAD,
  parent, exactly 9 commit paths, and clean `git status`. - No `playwright.bot6verify.config.ts`, `test-results/**`,
  `dist/**`, or `node_modules/**` in the commit. - No other worktree, branch, ref, or uncommitted file touched.

**Status:** PASS. Evidence: `CHECKPOINT-PROPOSAL.md`, `LATEST-CONTRIBUTION-INVENTORY.md`, direct read-only Git
verification.

---

## P1 — Bot6 failure classification and regression assignment

**Owner:** Bot6. **Bot10 role:** coordination and recording. **Blocking:** yes, before any integration.

### Required output

A structured report enumerating all 37 failed tests from the 45/37 run, each in exactly one category:

1. Obsolete navigation or selector expectation.
2. Intentionally superseded product behavior.
3. Genuine functional regression.
4. Environmental or infrastructure failure.
5. Unresolved failure requiring investigation.

For every failure: test file + name/line, exact error summary, source/DOM/runtime evidence, category, owner, minimum
remediation, and exact re-test command/config. Summary counts and authoritative artifact path are required. The report
must use clean foundation `e03d321` as the identity; it must not by itself issue a baseline `APPROVE`.

### Regression assignment rules

| Failure class / subsystem | Assigned owner | Action |
|---|---|---|
| Obsolete navigation/selector only | Codex test owner, Bot6 review | Amend explicitly in the affected test; record why the old selector is obsolete. Do not delete assertions silently. |
| Intentionally superseded product behavior | Bot10 documentation | Record the product decision; no Codex restoration. |
| Title / chapter grid / skeletal challenge regression | Codex owner | Fix on `codex/an-atomized-p0` from `e03d321`; preserve authorized design. |
| Viewer / layer / mesh loading regression | Bot4 | Reauthor additive patch against canonical viewer contract. |
| Anatomy identity / catalog regression | Bot1 | Correct catalog/profile to verified 13 paired muscles. |
| Muscular asset / manifest regression | Bot2 | Publish runtime manifest/assets and license/checksum evidence. |
| Curriculum / lesson-content regression | Bot3 | Rewrite curriculum; no hardcoded anatomy facts. |
| Kilo consumer / chapter-2 routing regression | Kilo | Patch consumer from Codex foundation; no wholesale import. |
| Progress or challenge-engine regression | Codex owner; Bot6 contract review | No silent semantic change; explicit amendment required. |
| Environmental/infrastructure | Bot6 + Bot10 | Fix harness/config only; keep QA artifacts out of product commits. |
| Unresolved | Bot10 coordinates named owner | Add read-only evidence request; do not guess a category. |

### Acceptance criteria

- All 37 failures classified, no grouping-only answer.
- Each genuine regression has exactly one named owner and a minimum remediation.
- Obsolete/superseded failures have explicit documentary basis.
- A Bot6 fresh `APPROVE`/`REJECT` against `e03d321` or a later exact SHA follows after remediation; classification alone
  is not approval.

**Status:** classification COMPLETE; baseline verdict still pending. Bot6 report:
`BOT6-FAILURE-CLASSIFICATION.md`.

| Category | Count | Assignment |
|---|---:|---|
| Obsolete navigation/selector expectation | 19 | ST — stale-test reconciliation owner (Bot10 integration test owner), Bot6 review. Explicit amendments only; no silent deletion. |
| Intentionally superseded product behavior | 7 | PO + ST — product-owner decision recorded; tests rewritten for direct skeletal entry, auto-advance, completion, and `Play again`. |
| Genuine functional regression | 0 | None. No isolated repair worktree is required for foundation regressions. |
| Environmental/infrastructure failure | 0 | None. |
| Unresolved failure requiring investigation | 11 | PO + INT + CO — progress evidence surface decision or module-level proof. These are contract-coverage failures, not proven regressions. |

Owner abbreviations: **ST** = stale-test reconciliation owner (Bot10 integration test owner), **PO** = product owner,
**INT** = Bot10 integration/contract owner, **CO** = Codex implementation owner. Rows 12–18 and 21–24 require one of
the three resolution paths recorded in `BOT6-FAILURE-CLASSIFICATION.md` §6 before they can be closed.

---

## P2 — Bot1 muscular catalog and profiles rewrite

**Owner:** Bot1. **Foundation:** `e03d321`. **Historical work classification:** `needs-rewrite`. **New patch:** `b378ced3dbca8468a1dad6896e224066924d4bf8`, independent review pending; see `ROLE-PATCH-STATUS.md`.

### Exact source worktree and affected files

Worktree: `checkout/`, branch `autonomous/overnight-2026-11-22`, HEAD
`8f3ffbe`.

```text
src/data/anatomy.ts                         (rewrite/additive muscle extension)
src/visual-profiles.ts                      (rewrite profile keys/lookups)
tests/muscular-identity.spec.ts             (rewrite assertions)
BOT1-HANDOFF.md                             (correct scope/HEAD/claims)
docs/anatomy/MUSCLE-ID-REGISTRY.md          (publish canonical registry)
```

Do not port Bot1's dirty `src/App.tsx`, `ChapterGrid.tsx`, `SkullChallenge.tsx`, `StartScreen.tsx`, `Viewport.tsx`,
`styles.css`, `tests/ui-audit.spec.ts`, or untracked `challengeEngine.ts`/`progress.ts` into the foundation. Those
conflict with Codex ownership or frozen contracts.

### Required corrections

1. Replace 25-record/unpaired model with exactly 26 selectable parent records: 13 verified muscles × left/right.
2. Use IDs `anatomy:muscle:<group>[:<subdivision>]:<side>`; publish one grammar and use it everywhere. No `midline`,
   alias, grouping ID, or provisional ID.
3. Use canonical FMA group and side IDs from `M2-ANATOMY-VERIFICATION.md:22-34`.
4. Add the full muscle extension: `aliases`, `parentId`, `subdivisionRole`, `selectable`, `descriptiveRegions`,
   `origin`, `insertion`, `actions`, `innervation`, `visualProfileId`, `assetReadiness`.
5. Keep skeleton catalog unchanged at 242 structures; extend validator additively for reviewed muscle claims.
6. Use only legitimate subdivisions: pectoralis `clavicular/sternocostal`, deltoid `anterior/middle/posterior`,
   trapezius `descending/transverse/ascending`, biceps `long/short`, triceps `long/medial/lateral`; subdivisions become
   selectable only with independent Bot2 meshes.
7. Fix parse blockers (`constteresMinor*`, unescaped quotes), duplicate FMA/reference IDs, import path, self-reference,
   and name-based lookup.
8. Rewrite tests for 26 pairs, canonical IDs/FMAs, grammar, mesh-backed selectability, and no non-M2 muscles.

### Acceptance criteria

- `npm run typecheck`, `npm run build`, and scoped catalog/profile tests pass.
- Importing the catalog does not throw; skeleton identity tests remain unchanged/passing.
- Bot1 publishes a clean exact SHA and Bot10 reviews the diff before any integration.

**Status:** Bot1 published `b378ced3dbca8468a1dad6896e224066924d4bf8` on `foundation/bot1/e03d321` with clean worktree,
reported typecheck/build/21 scoped tests passing, and formal contract acknowledgement. Bot10 independently verified the
SHA, parent, branch, clean status, and exact eight changed paths. Independent review returned **ACCEPT** and the patch is
the accepted first dependency artifact for Bot2. The `'actions'` vs `'action'` token mismatch was reconciled in Bot10
bridge commit `b1246cf`; the Bot1 source branch was not mutated. Bot1 was applied to the integration candidate as
`3b8fccd1d22ffafbd048bbebb3ce9a4e048319d4`. See `ROLE-PATCH-STATUS.md`.

---

## P3 — Bot2 runtime muscular assets and manifest

**Owner:** Bot2. **Foundation:** additive after Bot1 IDs are frozen. **Classification:** committed registry
`reuse-valid-as-patch`; dirty catalog `needs-rewrite`.

### Exact affected files / paths

From `aa1e167a32d9905d57ca8fd5e168c91d5d1c9ca9` (reuse as research material):

```text
docs/assets/MUSCULAR-ASSET-MANIFEST.md
docs/m2/M2-COVERAGE-REPORT.md
docs/m2/M2-MUSCLE-ASSET-PIPELINE.md
public/assets/anatomy/muscular/manifest.planned.json   (replace with runtime manifest.json)
scripts/validate-m2-muscle-registry.mjs
src/data/muscular/m2MuscleRegistry.ts
src/data/muscular/m2SourceManifest.json
```

From `catalog-registry @ a4672fb` (do not apply as-is):

```text
src/components/Viewport.tsx
src/data/anatomy.ts
src/data/anatomyAssets.ts
src/data/manifests/bodyparts3d-skeleton-3.0.json
tests/anatomy-asset-registry.spec.ts
```

### Required corrections

1. Publish real `public/assets/anatomy/muscular/manifest.json` with canonical schema from
   `M2-CONTRACTS.md:142-171`.
2. Every `structureId` must be a Bot1 registered selectable ID; `sourceMeshId` unique; laterality/subdivision fields
   correct; SHA-256/bytes/license/licenseUrl/credit present.
3. Resolve the external oblique source-node gap documented in the research registry.
4. Do not merge dirty `assetsById` catalog changes unless a formal amendment replaces `meshAssociationsById`.
5. All assets must be licensed, attributable, checksummed, and free of proprietary ASTRAL CHAIN material.

### Acceptance criteria

- Manifest validator passes at an exact SHA.
- Bot1 catalog maps every selectable muscle to a real mesh association.
- Failed loads are not cached; resources have explicit disposal ownership.

**Status:** Bot2 published `9ffb13607e32581fe1427928e6b367f89f792d14` on `foundation/bot2/e03d321` with clean worktree,
reported validator/typecheck/build success, 26/26 licensed mesh coverage, and formal contract acknowledgement. Bot10
independently verified SHA, parent, branch, clean status, and exact nine changed paths. Independent review returned
**ACCEPT** with no findings and the patch is the accepted second dependency artifact for Bot3. Bot2 was applied as
`73fcd34e2d3c685ccae2ec772a5b423c8dc5aeff`; Bot10 bridge `b1246cf` then wired all 26 meshes into
`meshAssociationsById` with `nodePath`, `sha256`, and `runtimeSha256`. Bot2 correctly did not edit Bot1 source. See
`ROLE-PATCH-STATUS.md`.

---

## P4 — Bot4 viewer rewrite against Codex

**Owner:** Bot4. **Foundation:** `e03d321` plus accepted Bot1/Bot2 patches. **Classification:** `135f49d`
`needs-rewrite`.

### Exact affected files from `135f49d`

```text
src/components/Viewport.tsx
src/styles.css
tests/viewport-m2-foundation.spec.ts
docs/visual-overhaul/m2-desktop-combined.png
docs/visual-overhaul/m2-desktop-skeleton-only.png
docs/visual-overhaul/m2-mobile-combined.png
```

Do not apply Bot4's pre-Codex branch wholesale. Reauthor as an additive patch that preserves every Codex export/prop,
including `viewportInsetBottom`.

### Required corrections

1. Public API: `AnatomyLayer`, `layer?`, `onLayerChange?`, `muscleOpacity?` (0–1, default 1),
   `showTendonAccents?`; default layer `'skeleton'`.
2. DOM: preserve Codex attrs and add `data-layer`, `data-muscular-ready`, `data-muscular-visible-count`,
   `data-muscular-selected-id`.
3. Load through `meshAssociationsById`, not `assetsById`; support canonical formats including `obj` if present.
4. Internal 0–100 material opacity conversion only; no public double-scaling.
5. Bot4 decides whether/when to mount Bot8 effects, with one clock and reduced-motion/low-tier policy.

### Acceptance criteria

- Codex `SkullChallenge` and all named viewer exports compile unchanged.
- Viewer tests verify canonical attrs and preservation of skeleton selection/isolation.
- Desktop/mobile layer controls are usable and do not alter the Codex title or challenge layout.

**Status:** Bot4 `4f6c935de7c5fd288d7049d274178bcc768a69ea` passed independent review with ACCEPT and was applied to the
integration candidate as `c79113c2740ca2f24239a8effa2bb5a790bdadeb`. Bot10 verified typecheck/build, 6 Bot4 loader tests,
24 Bot1/Bot10 data tests, 9 Bot3 curriculum tests, 9 module-level progress tests, and muscular asset validation. No bridge fix
was required. Browser-rendered E2E attributes, real GLB loading, reduced-motion behavior, and performance remain for
Bot6/Bot9 verification.

---

## P5 — Bot3 curriculum, Bot7 assets, Kilo consumer patch

**Owners:** Bot3 curriculum; Bot7 assets; Kilo consumer wiring. **Foundation:** after P2/P3/P4 interfaces exist.

**Status:** Bot3 `826e968bd40c36395c13fa1926ae4c0e1c43d8cd` passed independent review with ACCEPT and was applied to the
integration candidate as `d9e18aa166e83caa2744e9578fcf266f204b26cd`. Bot7 `6dfccfe358adebb505c449b72b50b57c82c634d5`
passed review with ACCEPT and documentation caveats and was applied as `26d9af2332ec14fa3c1d1ac7c2ce8ddb0470a711`; Bot10
bridge `10ecedce740ae9432d18ec31eb2158ebbe777f97` reconciled stale Bot3 status text. Bot10 verified typecheck/build, 24
Bot1/Bot10 data tests, 9 Bot3 curriculum tests, 6 Bot4 loader tests, 7 Bot8 tests, 9 module-level progress tests, and
muscular asset validation. Kilo published `ea6869f` after Bot8 ACCEPT, was REJECT-reviewed for a title-entry bundle
regression and inert muscular layer toggle, then reworked as `a48c594`; full range `e03d321..a48c594` was ACCEPT-reviewed
and applied as `d04f2fc`/`d3a3800`. Bot10 verification at `d3a3800` passed typecheck/build, 24/9/6/7/9/12 scoped module
tests, and asset validation. Bot9 measurement remains. See `ROLE-PATCH-STATUS.md`.

### Exact affected files

Bot3 WIP (`needs-rewrite`):

```text
src/data/muscularCurriculum.ts
```

Bot7 `6479959` (additive asset patch):

```text
public/assets/curriculum/muscular-asset-manifest.json
public/assets/curriculum/muscular/*.svg
public/assets/curriculum/curriculum-icons.svg
public/assets/curriculum/USAGE.md
public/assets/curriculum/MUSCULAR_GRAPHICS_HANDOFF.md
public/assets/curriculum/preview-muscular.png / .svg
public/assets/curriculum/preview-muscular-mobile.png / .svg
```

Kilo consumer patch (rewrite from `e03d321`, not import `262c21a`):

```text
src/App.tsx
src/components/ChapterGrid.tsx
src/components/LessonView.tsx         (only if consumer change is required; anatomy text stays out)
src/styles.css
tests/muscular-*.spec.ts              (new focused muscle tests)
tests/ui-audit.spec.ts                (only explicit reviewed amendments)
tests/skeletal-regions.spec.ts        (restore/preserve Codex version)
src/data/skeletalLessons.ts           (preserve Codex version)
```

### Required corrections

1. Bot3: rewrite to `MuscularConceptSection` / `MuscularLessonContent`; no masseter, temporalis, pterygoid, snake_case
   IDs, or `PROVISIONAL_09..13`; cover all 13 verified muscles and required intro concepts with reviewed sources.
2. Bot7: add assets and ensure every `diagramRef` resolves; manually reconcile shared asset-doc paths.
3. Kilo: preserve Codex four-view shell and title; keep chapter 2 locked until dependencies are real, or wire it using
   verified IDs/curriculum/assets. Never let empty `structureIds` fall back to skull anatomy.
4. Restore Codex skeletal source/tests; add explicit muscle flow tests. Do not delete Codex assertions silently.

### Acceptance criteria

- Chapter 2, when enabled, has complete Learn → Practice → Challenge → Completion flow with persistent progress.
- No skull fallback for muscle lessons; no enabled-but-unreachable chapter.
- Desktop/mobile usability verified; screenshots recorded at ports `4185+`.

---

## P6 — Bot8 effects API and Bot9 performance

**Owners:** Bot8 API; Bot4 mounting decision; Bot9 measurement; Bot6 verification. **Classification:** both committed
contributions `reuse-valid-as-patch`.

### Exact affected files

Bot8 `6ad5413` / `c4c04fb`:

```text
src/effects/EffectQuality.ts
src/effects/index.ts
src/effects/atmosphere.ts
src/effects/hologramMaterial.ts
src/effects/muscle/*.ts
src/effects/preview/*
tests/effects-anatomy.spec.ts
docs/BOT8_EFFECTS_HANDOFF.md
BOT8-HANDOFF.md
```

Bot9 `094dded`:

```text
M2-PERFORMANCE-BASELINE.md
measurements/m2-baseline.json
scripts/compare-m2-performance.mjs
scripts/measure-performance.mjs
src/utils/skeletonAssetCache.ts        (generalize; from detached work)
```

### Requirements

1. Bot8 remains API-only; no edits to Codex `Viewport.tsx`, `App.tsx`, `SkullChallenge.tsx`, or `styles.css`.
2. Bot4 mounts effects optionally; one clock; reduced-motion/low-tier policy; no double disposal.
3. Bot9 generalizes cache keys to asset ID + manifest SHA and reruns the same harness on approved baseline and final
   candidate. Port `4185+`; no estimated metrics.
4. Bot6 verifies `data-muscular-ready=true`, zero duplicate warm muscular requests, frame/heap budgets.

### Acceptance criteria

- Effects tests pass; base anatomy materials unchanged.
- Five-run raw measurements and script SHA recorded for both runs.
- No muscular metric reported before real muscular assets exist.

**Status:** Bot8 `e03d321..a39f7d8` was REJECT-reviewed for browser-server/baseURL/port coupling, reworked to seven
module-level tests, and then ACCEPT-reviewed with no high or medium findings. It was applied to the integration candidate
as `9f784c`, `8768c2`, and `5cde8c`; Bot10 verified typecheck/build, 24 Bot1/Bot10 data tests, 9 Bot3 curriculum tests,
6 Bot4 loader tests, 7 Bot8 module tests, 9 progress tests, and muscular asset validation. Bot4 still owns the optional
mounting decision. Bot9 patch `e8f0ce7` from exact integration HEAD `d3a3800` was ACCEPT-reviewed with five raw runs,
harness SHA, ports `4187`/`4188`, and honest budget failures; it was applied as integration `225f42b`. D46/D47/D48 require
Bot6/product-owner disposition. The original Bot9 worktree remains clean at `e03d321`.

---

## P7 — Isolated integration only after baseline approval

**Owner:** Bot10. **Blocking gates:** Bot6 Gate 0 `APPROVE` on `e03d321` is complete
(`M2-BASELINE-VERDICT-CODEX.md`); P1 classification is complete. Owner acknowledgement of contracts and accepted role
patch artifacts remain required before applying patches.

### Procedure

1. Create one isolated integration worktree from the Bot6-approved SHA; use ports `4185+`.
2. Apply accepted patches one at a time in order: anatomy → assets/curriculum → viewer → graphics/effects → Kilo UI →
   performance.
3. Inspect every diff; record source SHA, destination SHA, touched files, and destructiveness evidence.
4. Reject any patch that deletes baseline tests, changes progress semantics silently, restores obsolete UI, or rewrites
   Codex title/challenge behavior.
5. Run typecheck and build after each role group; run scoped tests before advancing.

### Acceptance criteria

- Exact integrated commit SHA recorded.
- No merge to `main`/`master`; no push; no destructive Git operation.
- All prior worktrees and uncommitted changes preserved.

---

## P8 — Final QA and handoff

**Owner:** Bot6 final QA. **Bot10 role:** evidence package.

### Required evidence

- `npm run typecheck`, `npm run build`, full Playwright suite with no silent skips/deletions.
- Desktop/mobile screenshots and real-browser usability review.
- 13 paired muscles, bilateral identities, genuine mesh mappings, layer controls, complete lessons, full learning flow,
  persistent progress, no skeletal regression, Codex visual foundation preserved.
- Bot9 measured baseline/final comparison and limitations.
- Updated destructiveness report and persistent handoff.
- Explicit Bot6 `APPROVE` naming the exact integrated SHA.

**Status:** blocked until P0–P7 gates pass.

---

## Current blocker summary

1. **Done:** Bot6 classified all 45/37 failures; 0 are genuine functional regressions.
2. **Done:** Bot6 issued Gate 0 `APPROVE` for clean `e03d321` in `M2-BASELINE-VERDICT-CODEX.md`; not final M2 acceptance.
3. **Done:** Bot5 ratified the shared foundation and produced the exact isolated worktree/branch plan in
   `BOT5-FOUNDATION-COORDINATION.md`.
4. **Done:** Isolated worktrees were assigned from `e03d321`; exact paths and preserved dirty states are in
   `WORKTREE-ASSIGNMENTS.md`.
5. The 11 unresolved progress contract-coverage failures now have module-level proof in Bot10 commit `9eb6271`; the frozen
   browser specs remain historical evidence and the Progress browser surface remains intentionally superseded. The product
   owner/user personally reviewed the live browser at `225f42b` and approved the disposition.
6. Bot1, Bot2, Bot3, Bot4, Bot7, Bot8, Kilo, Bot9, and Bot10 have acknowledged their contracts; acknowledgement from
   Codex owner remains pending; see `ROLE-ACKNOWLEDGEMENT-TRACKER.md`.
7. Bot1 `b378ced`, Bot2 `9ffb136`, Bot3 `826e968`, Bot4 `4f6c935`, and Bot7 `6dfccfe` have ACCEPT reviews and are applied
   as `3b8fccd`, `73fcd34`, `d9e18aa`, `c79113c`, and `26d9af2`; Bot10 bridge `10ecedc` reconciled Bot7 handoff status.
   Bot10 bridge `b1246cf` wires meshes and reconciles D43; Bot10 proof `9eb6271` adds module-level progress coverage.
   Bot8 `e03d321..a39f7d8` was reworked after REJECT, then ACCEPT-reviewed and applied as `9f784c`, `8768c2`, and `5cde8c`.
   Kilo `e03d321..a48c594` was reworked after REJECT, then ACCEPT-reviewed and applied as `d04f2fc` and `d3a3800`.
   Bot9 `e8f0ce7` from `d3a3800` was ACCEPT-reviewed and applied as `225f42b` with measured runs and an API-only cache
   primitive; the reported title-byte/heap/warm-reload budget failures (D46/D47/D48) were disclosed and accepted by the
   owner. Final QA gate closed by explicit owner approval with no separate Bot6 artifact required.
8. Applied patches were cherry-picked with exact destination SHAs recorded in `ROLE-PATCH-STATUS.md`; no integration
   merge, primary-branch merge, remote push, reset, clean, stash, or destructive operation is authorized.
