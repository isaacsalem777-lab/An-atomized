# Bot5 workforce foundation coordination decision

Prepared: 2026-11-25  
Role: Bot10 recording of Bot5 read-only coordination report  
Status: **current Bot5 coordination record; refreshed workforce matrix in §8; not final M2 approval and not authorization to merge or integrate**.

> **2026-11-25 post-verdict execution addendum (supersedes stale gate language below):** Bot6 issued Gate 0 `APPROVE`
> for exact `e03d321` in `M2-BASELINE-VERDICT-CODEX.md`. The product director directive assigned isolated worktrees;
> actual paths, branches, HEADs, and preserved dirty states are recorded in `WORKTREE-ASSIGNMENTS.md`. Existing
> Codex-aligned Bot7 and Bot8 worktrees were adopted rather than duplicated so their uncommitted work remains
> untouched. Any statement below that the Bot6 verdict is pending, or that no role worktree may be created, is historical
> gate text and is superseded by this addendum. Owner acknowledgement, patch acceptance, the 11 progress coverage
> items, and Bot6 final QA remain open. Final Bot10 re-check also observed two additional untracked Bot6 QA artifacts,
> `playwright.bot6targeted.config.ts` and `tests/bot6-codex-targeted.temp.spec.ts`; all three QA artifacts remain
> protected, excluded, and untouched.

Bot5 performed no mutation: no file, branch, worktree, ref, port, commit, merge, push, reset, clean, stash, or uncommitted
change was touched by the read-only investigation. Documentation coordination records in `docs/integration/**` were updated.

> **2026-11-25 refresh:** Bot5 re-audited the actual Codex worktree and all registered worktrees after the foundation
> checkpoint. Sections 0–7 remain the frozen foundation decision. Section 8 is the refreshed workforce coordination
> matrix and supersedes the stale snapshots in `BOT5-HANDOFF.md`, `BOT5-M2-COORDINATION.md`, and pre-`e03d321` M2 docs.

## 0. Executive decision

1. **One workforce foundation SHA:** `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`.
2. **Identity:** branch `codex/an-atomized-p0`; worktree
   `research-inputs/worktrees/an-atomized-p0\An-Atomized`; parent `0b8dd33`; subject
   `Checkpoint Codex title and skeletal challenge polish`; exactly 9 product paths; no QA artifact in the commit.
3. **Observed QA artifact:** an untracked `playwright.bot6foundation.config.ts` was later observed in the Codex worktree
   from fresh Bot6 QA. It is not product source, is not part of the foundation, must remain untouched, and is excluded
   from all product checkpoints.
4. **Historical branches:** previous role branches are historical contribution repositories only. They are not
   foundations, not merge sources, and not branches from which new role worktrees are derived.
5. **Gate:** role worktrees are not created until a fresh Bot6 `APPROVE` names exact `e03d321` (or a later explicitly
   designated SHA), the 11 unresolved contract-coverage items are dispositioned, and owners acknowledge frozen contracts.
6. **No M2 approval, no integration, no primary merge, no push, no destructive operation.**

## 1. Foundation and derivation rule

```text
FOUNDATION_SHA = e03d321fff2f3ee2d2e0d6ee6566c6539b008556
FOUNDATION_SHORT = e03d321
FOUNDATION_BRANCH = codex/an-atomized-p0
FOUNDATION_WORKTREE = research-inputs/worktrees/an-atomized-p0\An-Atomized
```

- `e03d321` is the single source of truth for all workforce worktrees. Codex is the foundation, not a twelfth role.
- It is approved as the **shared development foundation**, not as an approved M2 baseline.
- Every new role worktree must be created directly from commit `e03d321`, with a new local branch at that commit.
- Never branch from a dirty tree, `master`, `main`, a moved `codex/an-atomized-p0`, or any old role branch.
- Never merge, rebase onto, cherry-pick a whole branch from, or wholesale-copy an old role tree.
- A later SHA may replace `e03d321` only if the product director explicitly names it as the sole foundation **and** Bot6
  issues a fresh exact-SHA verdict for it.
- Old branches remain untouched: Bot1 `8f3ffbe`, Bot2 `aa1e167a`/`a4672fb`, Bot4 `135f49d`, Bot7 `6479959`, Bot8
  `6ad5413`/`c4c04fb`, Bot9 `094dded`/`167c575`, Kilo `262c21a`, and all pre-Codex integration branches.

## 2. Proposed isolated worktree names — not created

Path pattern:

```text
research-inputs/worktrees/foundation-<role>-e03d321
```

Branch pattern:

```text
foundation/<role>/e03d321
```

| Role | Proposed worktree | Proposed branch |
|---|---|---|
| Bot1 | `foundation-bot1-e03d321` | `foundation/bot1/e03d321` |
| Bot2 | `foundation-bot2-e03d321` | `foundation/bot2/e03d321` |
| Bot3 | `foundation-bot3-e03d321` | `foundation/bot3/e03d321` |
| Bot4 | `foundation-bot4-e03d321` | `foundation/bot4/e03d321` |
| Bot7 | `foundation-bot7-e03d321` | `foundation/bot7/e03d321` |
| Bot8 | `foundation-bot8-e03d321` | `foundation/bot8/e03d321` |
| Bot9 | `foundation-bot9-e03d321` | `foundation/bot9/e03d321` |
| Kilo | `foundation-kilo-e03d321` | `foundation/kilo/e03d321` |
| Bot10 integration | `foundation-bot10-integration-e03d321` | `foundation/bot10-integration/e03d321` |

Bot5 is advisory only; Bot6 is the independent QA gate. Neither receives an implementation worktree. The existing
`bot10-integration` checkout remains the documentation/evidence record.

## 3. Frozen contract set

Activation requires owner acknowledgement and the Bot6 gate. These are frozen for planning now.

### 3.1 Anatomical IDs — Bot1

- Exactly 13 verified muscles, all paired: pectoralis major, latissimus dorsi, deltoid, trapezius, supraspinatus,
  infraspinatus, teres minor, subscapularis, serratus anterior, biceps brachii, triceps brachii, rectus abdominis,
  external oblique.
- 26 selectable parent structures: 13 × left/right.
- Canonical grammar is side-terminal:
  `anatomy:muscle:<group-slug>[:<selectable-subdivision-slug>]:<side>`.
- `visualProfileId` grammar: `muscle-profile:<group-slug>[:<side>][:<subdivision-slug>]`.
- Rotator cuff is only supraspinatus, infraspinatus, teres minor, and subscapularis.
- A subdivision is selectable only when Bot2 supplies an independent mesh/node and Bot1 registers it.
- Never selectable: rectus tendinous intersections, serratus digitations/fiber regions, latissimus fiber regions,
  aponeuroses, ligaments, tendons, aliases, lesson groupings, provisional IDs.
- Skeleton catalog remains 242 structures; skeleton `anatomyIds` and legacy FMA mappings are frozen.
- Bot1 publishes `docs/anatomy/MUSCLE-ID-REGISTRY.md`.

### 3.2 Asset manifest — Bot2

- Runtime file: `public/assets/anatomy/muscular/manifest.json`.
- Top-level fields: `dataset`, `version`, `retrieved`, `license`, `licenseUrl`, `credit`, `runtime.bytes`,
  `runtime.sha256`.
- Per-mesh fields: `assetId`, `structureId`, `sourceMeshId`, `nodePath?`, `format`, `url`, `laterality`,
  `subdivisionOf?`, `triangles?`, `sha256`, `licenseId`.
- Formats: `glb | gltf | obj`.
- One selectable structure per mesh/node; `sourceMeshId` unique and non-colliding with BodyParts3D.
- Discovery uses `anatomyCatalog.meshAssociationsById`; `assetsById` is not a dependency absent formal amendment.
- Failed loads are never cached as success.
- No proprietary ASTRAL CHAIN assets.
- Preserve `title-skull.webp`, its BodyParts3D/DBCLS CC BY-SA 2.1 JP attribution, and SHA-256
  `7a05ab4815cf3fb82e14e277ee96b05b90b23c7d5ea0263ce1e94ce76660aa46`.

### 3.3 Curriculum interface — Bot3

- `MuscularConceptSection` and `MuscularLessonContent` from `M2-CONTRACTS.md §3.1`.
- Keyed by `lessonId`; `chapterId: 2`; `challengeType: 'identification'`.
- Seven required intro concepts: skeletal muscle organization; fascicle→fiber→myofibril→sarcomere; actin/myosin; ATP
  and contraction; neuromuscular activation; motor units; origins/insertions/actions.
- Source IDs on every displayed fact; textbook facts separated from app guidance.
- Content for all 13 muscles and every registered selectable subdivision.
- No fabricated fallback facts.
- `getStructureLearningContent` is additive only.
- All `diagramRefs` resolve to Bot7 paths.
- Bot3 WIP with masseter/temporalis/pterygoids, `PROVISIONAL_09..13`, or snake_case IDs is rejected.

### 3.4 Viewer rendering interface — Bot4

- Preserve every Codex export and prop, including `AssetLoaderProps`, `SkeletonModelProps`, `SkeletonAssetState`,
  `SkeletonMesh`, `viewportInsetBottom`, `data-model-ready`, `data-visible-count`, and `data-selected-id`.
- Additive public API:
  `AnatomyLayer = 'skeleton' | 'muscular' | 'both'`; `layer?` default `'skeleton'`; `onLayerChange?`;
  `muscleOpacity?` 0–1 default `1`; `showTendonAccents?`.
- Add DOM attributes: `data-layer`, `data-muscular-ready`, `data-muscular-visible-count`,
  `data-muscular-selected-id`.
- Preserve existing Codex attributes; Bot4 legacy extras are not the contract.
- Layer state independent from skeleton visibility; restoring `both` restores prior visibility.
- Internal 0–100 material conversion only; no public double-scaling.
- Reduced motion disables nonessential animation.
- Bot8/Bot9 supply APIs only; Bot4 owns mounting and viewer internals.

### 3.5 Progress contract — frozen

- Storage key: `an-atomized-progress`.
- Accuracy: `0–1` fraction in all new writes.
- `durationMs`: total elapsed session time.
- Average displayed in seconds.
- Migration only with explicit legacy markers or corroborating counts.
- `src/progress.ts` and `src/challengeEngine.ts` are frozen absent explicit amendment and Bot6 review.
- Codex `recordAttempt(1, lessonId, …)` requires an explicit muscular-chapter ID decision.
- Baseline tests are openly amended, never silently deleted.
- The 11 unresolved Bot6 contract-coverage items require resolution or explicit disposition before role worktree
  creation.

### 3.6 File ownership — frozen

| Role | Owned surface |
|---|---|
| Bot1 | Muscle IDs, catalog extension, profiles metadata, registry, catalog tests. |
| Bot2 | `public/assets/anatomy/muscular/**`, `public/assets/visual/**`, muscular asset manifest/docs/tests. |
| Bot3 | Muscular curriculum, additive learning content adapter, curriculum tests. |
| Bot4 | `Viewport.tsx`, `Viewer*.tsx`, viewer CSS blocks, viewer tests, mounting decision. |
| Bot7 | `public/assets/curriculum/**`, curriculum graphics docs/assets. |
| Bot8 | `src/effects/**`, effect previews/configs/docs/tests; API only. |
| Bot9 | `scripts/measure-performance.mjs`, `measurements/**`, performance docs, cache primitives/tests. |
| Kilo | Codex-derived consumer UI patch: `App.tsx`, `ChapterGrid.tsx`, `LessonView.tsx` only if required, UI CSS blocks, muscular flow tests. |
| Bot10 | `docs/integration/**`, isolated integration worktree, accepted-patch application, destructiveness report, evidence package. |
| Bot6 | Verdict/final QA only; no implementation edits. |
| Bot5 | Advisory coordination only. |

### 3.7 Codex visual/gameplay identity — frozen

- Static `title-skull.webp` specimen, 12-entry telemetry, atom-in-“O”, exactly one primary `Start`/`Initialize` action,
  visible BodyParts3D/DBCLS attribution.
- All-22 ASCII requirement waived only for this Codex foundation; do not restore `AsciiScene.tsx`.
- Four-view Codex shell: `title`, `chapter-grid`, `chapter-lessons`, `lesson`.
- Chapter 1 enabled; chapters 2–10 locked until real dependencies exist.
- Eight skeletal lessons with direct identification; preserve Codex `skeletalLessons.ts`, hand behavior, and
  `tests/skeletal-regions.spec.ts`.
- Black technical-grid HUD, upper model / lower keyboard split, white physical-key highlighting.
- ASTRAL CHAIN-inspired atmosphere/HUD/framing, not a generic dashboard.
- Muscle rendering must be anatomically distinct from bone.
- No broad milestone CSS selector removal.
- Port `4173` reserved; isolated verification uses ports `4185+` with `--strictPort`.

## 4. Selective adaptation rules

“Cherry-pick” means reviewed hunk/patch adaptation only, never whole-branch merge, checkout, or tree copy.

| Historical source | May adapt | Must reject or rewrite |
|---|---|---|
| Bot4 `135f49d` | Layer-control concept, screenshots, useful test patterns, internal isolation ideas. | Whole `Viewport.tsx`/CSS/test patch; Bot4 layer names/public props/0–100 public scale; `data-layer-mode` as contract; dropped `viewportInsetBottom`; `assetsById`; Bot4 manifest shape. |
| Bot7 `6479959` | Additive `public/assets/curriculum/muscular/**`, 16 SVGs, manifest, previews, handoff docs; manually reconcile `USAGE.md`/`curriculum-icons.svg`. | Source/test/routing changes; SVGs as anatomy meshes; unreferenced diagram paths; whole-branch import. |
| Bot8 `6ad5413`/`c4c04fb` | `src/effects/**`, quality policy, claim validation, factories, previews, tests/docs; adapt IDs and mounting. | Edits to `Viewport.tsx`, `App.tsx`, `SkullChallenge.tsx`, `styles.css`; base-material mutation; per-effect RAF; double disposal; replacing Codex identity. |
| Bot9 `094dded` | Measurement harness, comparison script, baseline JSON/docs; adapt `expectedSha` to `e03d321` or approved later SHA; generalize cache keys. | Detached dirty challenge/progress copies; runtime plumbing edits; estimated metrics; muscular claims before real assets/`data-muscular-ready=true`. |
| Bot2 `aa1e167a` | Additive registry docs, coverage report, pipeline, validator, registry/source-manifest ideas; replace planned manifest with runtime manifest. | Treating planned registry as readiness; proprietary assets; dirty `a4672fb` as-is; `assetsById`; edits to Codex `App.tsx`/`Viewport.tsx`/skeleton identity. |
| Bot1 dirty `8f3ffbe` | Profile scaffolding intent, corrected gross-anatomy prose, HTTPS/reviewed/duplicate-ID test patterns. | Whole dirty tree; 25-record/unpaired model; wrong muscle set; invalid syntax/FMA/reference IDs; name-based lookup; `THREE` in data layer; old assertions; dirty app/CSS/challenge/progress copies. |
| Kilo `6478e05`/`262c21a` | Conceptual lesson grouping keys after Bot3 defines curriculum; narrowly reviewed non-conflicting polish only if Codex identity survives. | Whole Kilo tree; `AsciiScene`; dashboard/sidebar/help/atlas/progress shell; enabled-but-unreachable chapter 2; empty `structureIds`; skull fallback; deleted Codex source/tests; patch scripts. |
| Old Bot10 `3bf452c` | Historical evidence only. | Automatic revert target or foundation. Codex descends from Bot10; do not roll back to `3bf452c`. |

## 5. Gate rules and dependency order

No Bot1/Bot2/Bot3/Bot4/Bot7/Bot8/Bot9/Kilo/Bot10-integration worktree may be created until all are true:

1. Bot6 publishes a fresh exact-SHA verdict naming `e03d321` and explicitly returns `APPROVE`.
2. Bot6 evidence includes static-title identity, stale-test reconciliation, typecheck/build/full test results, and
   explicit disposition of the 11 unresolved contract-coverage items.
3. Product director/owner confirms no replacement foundation is intended.
4. Role owners acknowledge the frozen contracts.

If Bot6 returns `REJECT`, no role worktree is created. Remediation returns to the Codex owner on the protected Codex
workstream, producing a new exact SHA for fresh verdict.

Mandatory dependency order:

```text
Bot1 → Bot2 → Bot3 → Bot4 → Bot7 → Bot8 → Kilo → Bot9 → Bot6
```

Handoffs are patch artifacts and registries, not branch merges. Bot10 integration starts only after all role outputs are
accepted and Bot6 baseline approval exists. Bot6 final QA is last.

## 6. Acceptance criteria by role

| Role | Acceptance before downstream handoff |
|---|---|
| Bot1 | Exact SHA; 13 paired/26 parent IDs; side-terminal grammar; registry and profile map; additive catalog extension; 242 skeleton structures unchanged; validator intact; parse/import errors fixed; typecheck/build/scoped tests pass; no UI/CSS/progress/challenge edits. |
| Bot2 | Exact SHA; real runtime manifest and licensed meshes; every `structureId` registered by Bot1; unique `sourceMeshId`; checksums/bytes/licenses/attribution complete; `meshAssociationsById`; failed loads not cached; no `App.tsx`/`Viewport.tsx`/skeleton identity edits. |
| Bot3 | Exact SHA; rewritten curriculum types; seven concepts with source IDs; all 13 muscles/subdivisions covered; no provisional/mastication content; all refs resolve; additive adapter; no UI/CSS edits. |
| Bot4 | Exact SHA; reauthored additive viewer patch; all Codex exports/props preserved; canonical layer API and four DOM attrs; `meshAssociationsById`; opacity conversion; skeleton state preserved; reduced motion; scoped tests and desktop/mobile evidence; no wholesale `135f49d`. |
| Bot7 | Exact SHA; additive curriculum assets only; manifest matches files; shared docs reconciled; all Bot3 refs resolve; no source/test/routing changes. |
| Bot8 | Exact SHA; effects API/factories only; one viewer-owned clock; no per-effect RAF; owned-resource disposal only; base materials untouched; reduced motion/low tier; tests pass; no app/viewer/CSS edits. |
| Bot9 | Exact SHA; same harness baseline/final; five raw runs; script hash/sample counts; ports `4185+`; keyed cache with disposal; no estimated metrics; no muscular claims before real assets/marker. |
| Kilo | Exact SHA; consumer patch rebuilt from `e03d321`; Codex title/shell/skeletal source/tests preserved; chapter 2 locked until real dependencies exist or fully wired; no empty IDs/skull fallback/ASCII/dashboard/wholesale import; muscular flow tests and screenshots pass. |
| Bot10 | Isolated worktree from approved SHA; reviewed patches applied one at a time in dependency order; source/destination SHAs recorded; destructiveness report updated; typecheck/build after each group; scoped tests before advancing; no deletion of baseline tests; no merge/push/destructive operation. |
| Bot6 | Fresh `APPROVE`/`REJECT` on exact SHA; 11 unresolved items dispositioned; final QA on integrated candidate only; no implementation edits. |
| Bot5 | Advisory only; no source/test edits, no baseline decision, no worktree creation. |

## 7. Explicit boundaries

Forbidden without separate explicit authorization:

- Merge into `main`, `master`, `codex/an-atomized-p0`, `integration/bot10-visual-overhaul`, or any role branch.
- Whole-branch merges from historical role branches.
- Remote push or any ref/remote update.
- `reset --hard`, `clean`, `stash`, `checkout --`, `restore`, `rebase`, force-push, branch/ref deletion or move, worktree
  removal/prune.
- Switching existing worktrees to other branches.
- Editing, staging, committing, or “repairing” uncommitted files in any existing worktree.
- Deleting tests, CSS blocks, product modules, or artifacts to make a suite pass.
- Touching port `4173` or a pre-existing server listener.
- Creating the proposed worktrees before the Bot6 gate clears.
- Integrating, approving M2, or merging to primary branches.

---

## 8. Refreshed workforce coordination matrix — 2026-11-25

Evidence basis for this section: read-only `git worktree list --porcelain`, `git branch -vv --all`, `git log`, `git show`,
`git merge-base`, `git rev-list --left-right --count`, `git status --porcelain`, source reads, and reads of Bot10's
`docs/integration/**` package. No build, test, browser, server, port, branch, worktree, ref, merge, push, reset, clean,
stash, or destructive operation was performed. Reserved Kilo pool directories were not entered; only git metadata was
read for them.

### 8.1 Exact approved foundation and reproducible checkpoint

The two authority statements resolve to the same commit:

| Authority statement | Verified result |
|---|---|
| Product director: Codex latest implementation is the sole authoritative foundation. | Codex branch tip is `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`. |
| Isaac/system: shared preview baseline is `integration/bot10-visual-overhaul` @ `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`. | Bot10 checkout is also at exactly that commit. |

**Exact approved foundation SHA:** `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`  
**Tree:** `bf984c5f6b03eb12eeea70a7feb6ef0272359fcd`  
**Parent:** `0b8dd332698f3e6928eadbaf35ab65c2f9484221`  
**Branch:** `codex/an-atomized-p0`  
**Worktree:** `research-inputs/worktrees/an-atomized-p0\An-Atomized`  
**Subject/date:** `Checkpoint Codex title and skeletal challenge polish`, 2026-11-25T09:36:26-08:00.

This is approval **only as the shared development foundation**. It was subsequently approved by Bot6 for Gate 0 use in
`M2-BASELINE-VERDICT-CODEX.md`; that approval is still **not** final M2 acceptance. The prior 45 passed / 37 failed
classification found 0 genuine functional regressions and Bot6 accepted it for the gate while holding 11 progress
contract-coverage items open.

Verified linear lineage:

```text
3bf452c047c693cdff32474c97a4e0e9e70b7ba1
  -> 936fd4dc82efabc973f758d7a54140ad35b37769
  -> 0b8dd332698f3e6928eadbaf35ab65c2f9484221
  -> e03d321fff2f3ee2d2e0d6ee6566c6539b008556
```

The committed delta `0b8dd33..e03d321` contains exactly 9 product paths, +210/−93 textual lines, plus one binary WebP of
21,602 bytes:

```text
M public/assets/visual/ASSET_MANIFEST.md
A public/assets/visual/title-skull.webp
M src/App.tsx
M src/components/ChapterGrid.tsx
M src/components/SkullChallenge.tsx
M src/data/skeletalLessons.ts
M src/styles.css
A tests/skeletal-regions.spec.ts
M tests/ui-audit.spec.ts
```

Current Codex tracked state: no staged or unstaged product differences. One read saw a fully clean worktree; a later read
saw only the untracked QA artifact `playwright.bot6foundation.config.ts`. That file is not product source, is not in the
foundation tree, and is protected. Ignored `dist/**`, `node_modules/**`, and `test-results/**` are runtime artifacts.

The static skull title design is intentional and frozen for this foundation. Verified evidence: the `e03d321` commit
message explicitly says “Preserve the authorized Codex visual and gameplay direction,” adds the attributed BodyParts3D
skull specimen and title telemetry, and updates tests for the static title. `title-skull.webp` blob is
`d72ffaab1b27e9cd34203c330a9639d7521303df`; its SHA-256 is
`7a05ab4815cf3fb82e14e277ee96b05b90b23c7d5ea0263ce1e94ce76660aa46`. `PRODUCT-OWNER-AMENDMENT.md` waives all-22 ASCII
animations for the Codex foundation and records the deletion of `AsciiScene.tsx`/`ascii-art.d.ts` as authorized. Bot10
should add a short addendum extending that waiver's scope language from `0b8dd33` to `e03d321`; Bot5 is not rewriting the
original product decision.

Remote status: `e03d321` is local-only; no remote ref contains it. Do not push it as part of this coordination assignment.

### 8.2 Pre-assignment worktree inventory — audit snapshot

> This table is the original 32-worktree audit and is superseded by §8.11 after Bot6 Gate 0 and role worktree
> assignment. The current synchronized count is 39 worktrees. Do not use the status counts below as final values.

Aliases: `A` = `checkout/`; `D` = `local-user/OneDrive\Desktop`;
`W` = `D\An-Atomized-Worktrees`; `CODEX` = `research-inputs/worktrees/an-atomized-p0\An-Atomized`;
`POOL` = `local-user/.local\share\kilo\worktree-pool`. SHAs below are exact 7-character abbreviations.

| # | Worktree | Ref / HEAD | Status | Bot5 disposition |
|---:|---|---|---|---|
| 1 | `A` | `autonomous/overnight-2026-11-22` @ `8f3ffbe` | 32 entries (23 `??`, 2 staged, 8 unstaged) | Historical Bot1/2/3/6 MAIN; protected. |
| 2 | `CODEX\An-Atomized` | `codex/an-atomized-p0` @ `e03d321` | tracked clean; 3 protected QA artifacts at final synchronization | **Authoritative foundation; protected.** |
| 3 | `POOL\an-atomized-2eca2b3f2062\bright-phosphorus` | detached @ `9db6400` | metadata only | Reserved; never entered or modified. |
| 4 | `POOL\dist-4c5892a4917e\factual-quicksand` | detached @ `9db6400` | metadata only | Reserved; never entered or modified. |
| 5 | `A\challenge-engine-worktree` | `challenge-engine-worktree` @ `a4672fb` | 39 entries (37 deletions) | Historical/gutted; protected. |
| 6 | `D\An-Atomized-Kilo-Learn` | `kilo-learn-redesign` @ `262c21a` | 1 `??` | Rejected Kilo lineage; historical only. |
| 7 | `D\An-Atomized-Review` | `autonomous/vscode-review` @ `b338eae` | clean | Historical. |
| 8 | `D\An-Atomized-VSCode` | `autonomous/vscode-overnight` @ `0b71efa` | clean | Historical. |
| 9 | `W\bot10-integration` | `integration/bot10-visual-overhaul` @ `e03d321` | 34 `??` at audit snapshot; 38 at final synchronization; 0 tracked changes | **Shared baseline checkout; docs/evidence protected.** |
| 10 | `W\bot2-muscle-assets` | `bot2/m2-muscle-assets` @ `ca35f61` | clean; registry docs port | Aligned Bot2 task branch; protected; gated. |
| 11 | `W\bot4-visual-overhaul` | `visual/bot4-viewport-overhaul` @ `135f49d` | 2 `??` | Obsolete Bot4 branch; protected, not a source tree. |
| 12 | `W\bot8-codex-adaptation` | `bot8/codex-effects-adaptation` @ `e03d321` | 4 `??` at final synchronization | Adopted Bot8 task branch; protected; gated. |
| 13 | `W\bot8-effects` | `bot8/reusable-effects` @ `c4c04fb` | clean | Historical Bot8 effects; protected. |
| 14 | `W\bot9-codex-baseline` | `bot9/m2-performance-baseline` @ `094dded` | clean | Divergent measurement branch; evidence only. |
| 15 | `W\bot9-performance` | detached @ `167c575` | 4 entries (2 `??`, 2 unstaged) | Historical Bot9; local repairs protected. |
| 16 | `W\catalog-registry` | `arch/catalog-asset-registry` @ `a4672fb` | 5 entries (3 `??`, 2 unstaged) | Historical Bot2 registry WIP; protected. |
| 17 | `W\config-test` | detached @ `0b71efa` | clean | Historical test checkout. |
| 18 | `W\curriculum-assets-bot7` | `visual/curriculum-assets-bot7` @ `6479959` | clean | Historical Bot7 asset branch; protected. |
| 19 | `W\curriculum-assets-codex-align` | `visual/curriculum-assets-bot7-codex-align` @ `e03d321` | 24 `??` at final synchronization | Adopted Bot7 task branch; protected; gated. |
| 20 | `W\facial-references` | `agent/facial-bone-references` @ `533da45` | clean | Historical reference branch. |
| 21 | `W\integration` | `agent/anatomy-reference-integration` @ `a4672fb` | clean | Historical integration reference. |
| 22 | `W\integration-p0b-milestone1` | `integration/p0b-milestone1-foundation` @ `e3a98a8` | 2 `??` | Historical M1 integration; protected. |
| 23 | `W\integration-visual-overhaul` | `integration/visual-overhaul` @ `b0b8356` | clean | Stale pre-Codex integration; not a target. |
| 24 | `W\learning-experience` | `agent/learning-experience` @ `a4672fb` | 10 entries (8 `??`, 2 unstaged) | Historical Bot3 WIP; protected. |
| 25 | `W\m2-muscle-catalog` | `feat/m2-muscle-catalog` @ `aa1e167a` | clean | Historical Bot2 research registry; protected. |
| 26 | `W\milestone-1-usability` | `agent/milestone-1-usability` @ `a4672fb` | 14 entries (6 `??`, 8 unstaged) | Historical M1 usability WIP; protected. |
| 27 | `W\primary-merge-m1` | `master` @ `b0b8356` | 5 entries (1 `??`, 4 unstaged) | Historical primary checkout; protected. |
| 28 | `W\provenance-task` | `agent/provenance-validation` @ `0b71efa` | clean | Historical provenance branch. |
| 29 | `W\qa-m2-muscular` | `qa/m2-muscular-tests` @ `692876b` | 2 `??` | Historical Bot6 QA scaffold; protected. |
| 30 | `W\skull-references` | `agent/skull-reference-coverage` @ `e9f8fcd` | clean | Historical anatomy reference. |
| 31 | `W\visual-asset-pack` | `feat/visual-asset-pack` @ `3f88282` | clean | Historical Bot2 visual pack; ancestor content preserved. |
| 32 | `W\visual-astral-overhaul` | `visual/astral-chain-overhaul` @ `1637e5c` | 5 `??` | Historical Bot7 visual pack WIP; protected. |

Refs without separate worktree rows: `kilo-learn-phase` @ `968f6ff`, `bot9-performance` @ `167c575`,
`recovery/cline-interrupted-work` @ `0b71efa`, `origin/master` @ `6c020fe`, `origin/main`/`origin` @ `9db6400`.

### 8.3 Agent baseline audit

Relation is measured against `e03d321`: `SAME` = exact foundation; `ANC` = ancestor; `DIV` = divergent. Bot6 Gate 0 has
approved the exact SHA for foundation use; owner acknowledgement, patch acceptance, the 11 progress-coverage items, and
Bot6 final QA still apply before integration or final M2 acceptance.

| Agent | Current development baseline | Relation | Protected state at final read | Bot5 disposition |
|---|---|---|---|---|
| **Bot1** | Historical MAIN `autonomous/overnight-2026-11-22` @ `8f3ffbe`; assigned `foundation/bot1/e03d321` @ `e03d321` | DIV / SAME | Historical MAIN 33 `??`; assigned worktree clean | Historical branch is obsolete but protected. Reauthor only in the assigned worktree; do not port dirty app/CSS/progress/challenge files. |
| **Bot2** | Historical `feat/m2-muscle-catalog` @ `aa1e167a`, `arch/catalog-asset-registry` @ `a4672fb`; existing aligned `bot2/m2-muscle-assets` @ `ca35f61`; assigned `foundation/bot2/e03d321` @ `e03d321` | DIV / ANC / descendant / SAME | Historical WIP protected; both aligned worktrees clean | `ca35f61` added registry docs/validator/planned manifest only; it is not runtime asset readiness. Preserve both containers; no whole-tree port. |
| **Bot3** | Historical `agent/learning-experience` @ `a4672fb`; assigned `foundation/bot3/e03d321` @ `e03d321` | ANC / SAME | Historical WIP 10 entries; assigned worktree clean | Historical branch is obsolete but protected. Rewrite curriculum in the assigned worktree; WIP mastication/provisional content rejected. |
| **Bot4** | Historical `visual/bot4-viewport-overhaul` @ `135f49d`; assigned `foundation/bot4/e03d321` @ `e03d321` | DIV / SAME | Historical 2 `??`; assigned worktree clean | Historical branch is obsolete but protected. Reauthor additive Codex-compatible viewer patch in the assigned worktree; old enum/API superseded. |
| **Bot5** | Documentation-only in `W\bot10-integration` @ `e03d321` | SAME | `docs/integration/**` protected | Advisory only; no implementation worktree, no baseline decision. |
| **Bot6** | `qa/m2-muscular-tests` @ `692876b`; QA artifacts in Codex worktree | DIV | Historical scaffold 2 `??`; 3 protected QA artifacts in Codex | Gate 0 `APPROVE` issued for exact `e03d321`; final QA and 11 progress-coverage items remain open. No implementation worktree. |
| **Bot7** | Historical `visual/curriculum-assets-bot7` @ `6479959`; adopted aligned `visual/curriculum-assets-bot7-codex-align` @ `e03d321` | DIV / SAME | Historical clean; adopted worktree 24 `??` at final read | Additive graphics only; adopted work preserved. No merge or final patch acceptance recorded here. |
| **Bot8** | Historical `bot8/reusable-effects` @ `c4c04fb`; adopted aligned `bot8/codex-effects-adaptation` @ `e03d321` | DIV / SAME | Historical clean; adopted worktree 4 `??` at final read | Effects API only; adopted work preserved. App/viewer edits remain forbidden. |
| **Bot9** | Historical `bot9/m2-performance-baseline` @ `094dded`, detached `bot9-performance` @ `167c575`; assigned `foundation/bot9/e03d321` @ `e03d321` | DIV / SAME | Historical branch clean, detached branch 4 entries; assigned worktree clean | Historical branches are measurement evidence only. Cache/harness work belongs in the assigned worktree after real assets and marker exist. |
| **Bot10** | Documentation `integration/bot10-visual-overhaul` @ `e03d321`; integration candidate `foundation/bot10-integration/e03d321` @ `e03d321` | SAME | Docs checkout 38 `??` at final read; candidate clean | Documentation hub plus isolated integration candidate. No merge or push; applies only accepted patches. |
| **Kilo** | Historical `kilo-learn-redesign` @ `262c21a`, `kilo-learn-phase` @ `968f6ff`; assigned `foundation/kilo/e03d321` @ `e03d321` | DIV / SAME | Historical redesign 1 `??`; assigned worktree clean | Historical shell is rejected. Rebuild consumer patch only in the assigned worktree from Codex foundation. |
| **Codex — supervisor** | `codex/an-atomized-p0` @ `e03d321` | SAME | Tracked clean; 3 untracked QA artifacts protected | **Sole authoritative foundation.** No wholesale merge, push, reset, or modification beyond recorded checkpoint. |

### 8.4 Updated ownership, dependency, interface, and integration contracts

These are the current contract authorities; where older docs conflict, the entries below govern Bot5 coordination:

| Contract area | Current authority | Bot5 status |
|---|---|---|
| Foundation identity | `FOUNDATION-DESIGNATION.md`, `BOT5-FOUNDATION-COORDINATION.md` §8.1, `STABILIZATION-PLAN.md` P0 | **Current:** exact SHA `e03d321`; local-only; not M2 approval. |
| Ownership | `PHASE2-OWNERSHIP-AND-CONTRACTS.md`, `BOT5-FOUNDATION-COORDINATION.md` §3.6 and §8.5 | **Current with historical body:** references to `0b8dd33`/9 uncommitted entries are historical; `e03d321` checkpoint addendum governs. |
| Dependencies | `STABILIZATION-PLAN.md` P0–P8 and §8.6 below | **Current:** single order Bot1 → Bot2 → Bot3 → Bot4 → Bot7 → Bot8 → Kilo → Bot9 → Bot6. |
| Interface | `INTERFACE-RECONCILIATION.md` | **Current:** canonical viewer, anatomy, manifest, curriculum, effects, and performance fields; Bot4 legacy enum is rejected. |
| Integration | `STABILIZATION-PLAN.md` P7, `DESTRUCTIVENESS-REPORT.md` | **Current:** reviewed patches only, one at a time, after Bot6 gate; no whole-branch merge. |
| Visual/architectural | `PRODUCT-OWNER-AMENDMENT.md`, `M2-CONTRACTS.md` amendments | **Current decision:** static skull title/telemetry frozen for Codex; all-22 ASCII historical for this foundation. |
| Baseline verdict | `M2-BASELINE-VERDICT-CODEX.md`, `M2-BASELINE-VERDICT.md`, `BOT6-FAILURE-CLASSIFICATION.md`, `WORKTREE-ASSIGNMENTS.md` | **Current Gate 0:** Bot6 `APPROVE` for exact `e03d321`; final M2 QA still pending. The old Kilo verdict is historical. |

Mandatory dependency graph:

```text
e03d321 foundation
  -> Bot6 Gate 0 exact-SHA APPROVE                          [DONE]
  -> owner acknowledgement + patch acceptance + 11 items   [OPEN GATE]
  -> Bot1 muscle IDs/catalog registry
  -> Bot2 licensed meshes + runtime manifest
  -> Bot3 curriculum content + diagramRefs
  -> Bot4 additive Codex-compatible viewer
  -> Bot7 educational graphics
  -> Bot8 API-only effects (Bot4 mount decision)
  -> Kilo consumer patch on Codex shell
  -> Bot9 generalized cache + measured comparison
  -> Bot10 isolated patch integration
  -> Bot6 final QA
```

Every edge is a patch handoff, never a branch merge. No role may start ahead of its dependency by importing another
agent's tree.

### 8.5 Exact ownership matrix from the Codex foundation

Ownership is a frozen coordination assignment. Gate 0 foundation use is approved, but patch integration, primary merge,
and final M2 acceptance remain unauthorized. Owner acknowledgement, product disposition of the 11 progress-coverage
items, and Bot10 patch acceptance remain open.

| Role | Exact current baseline | Owned surface from `e03d321` | Consumer / patch-only surfaces | Forbidden |
|---|---|---|---|---|
| **Codex** | `codex/an-atomized-p0` @ `e03d321` | `App.tsx`, `ChapterGrid.tsx`, `SkullChallenge.tsx`, `skeletalLessons.ts`, `skullChallenge.ts`, title/shell/challenge CSS, scoped tests, `title-skull.webp` and manifest attribution | Bot10 records reviewed diffs | No push, primary merge, reset, or modification outside recorded checkpoint. |
| **Bot1** | assigned `foundation/bot1/e03d321` @ `e03d321`; MAIN `8f3ffbe` historical | `src/data/muscleAnatomy.ts`, additive `src/data/anatomy.ts`, `docs/anatomy/MUSCLE-ID-REGISTRY.md`, pure profile metadata, catalog tests | Palette intent to Bot4; IDs to all consumers | Skeleton 242 records/FMA mappings, runtime `THREE`, viewer/app/CSS/progress/challenge files. |
| **Bot2** | assigned `foundation/bot2/e03d321` @ `e03d321`; existing `bot2/m2-muscle-assets` @ `ca35f61` preserved | `public/assets/anatomy/muscular/**`, runtime manifest, asset tests/docs, title asset documentation | Mesh associations to Bot4; IDs from Bot1 | `App.tsx`, `Viewport.tsx`, `anatomy.ts`, proprietary assets, dropping title attribution/hash. |
| **Bot3** | assigned `foundation/bot3/e03d321` @ `e03d321`; `a4672fb` historical | `src/data/muscularCurriculum.ts`, additive learning content adapter/tests | IDs from Bot1; diagramRefs from Bot7; content to Kilo | `App.tsx`, `LessonView.tsx`, `SkullChallenge.tsx`, CSS, anatomy facts hardcoded in UI. |
| **Bot4** | assigned `foundation/bot4/e03d321` @ `e03d321`; `135f49d` historical | `Viewport.tsx`, `Viewer*.tsx`, marked viewer CSS, viewer tests, mount decision | Bot8 effects API; Bot9 cache API; patch to Kilo | Bot8/Bot9/Kilo direct edits; dropping Codex exports/props/attributes; old layer enum. |
| **Bot5** | docs only in Bot10 @ `e03d321` | Advisory ownership/conflict/coordination records | Updated conflict map to Bot10 | Source/test edits, baseline approval, worktree creation. |
| **Bot6** | Gate 0 `APPROVE` of exact `e03d321`; historical QA scaffold `692876b` | Final QA, exact-SHA verdicts on later patches, evidence/screenshots | Reviews evidence from owners | Implementation edits, product waiver, silent test deletion. |
| **Bot7** | adopted `visual/curriculum-assets-bot7-codex-align` @ `e03d321` | `public/assets/curriculum/**` and muscular graphics docs | DiagramRefs to Bot3/Kilo | Source/tests/routing/runtime CSS; treating SVGs as anatomy meshes. |
| **Bot8** | adopted `bot8/codex-effects-adaptation` @ `e03d321` | `src/effects/**`, previews/configs/docs/tests | Factories/API to Bot4 | `Viewport.tsx`, `App.tsx`, `SkullChallenge.tsx`, `styles.css`; shared-resource disposal. |
| **Bot9** | assigned `foundation/bot9/e03d321` @ `e03d321`; `094dded`/`167c575` historical | `scripts/measure-performance.mjs`, `measurements/**`, cache primitives/tests | Harness to Bot10/Bot6; cache API to Bot4 | Runtime plumbing edits, estimated metrics, muscular timing before real assets, dirty challenge/progress copies. |
| **Bot10** | docs `integration/bot10-visual-overhaul` @ `e03d321`; candidate `foundation/bot10-integration/e03d321` @ `e03d321` | `docs/integration/**`, isolated integration candidate, accepted-patch application, destructiveness report | Applies reviewed patches after gates | Further role worktrees, primary merge, push, baseline approval by itself. |
| **Kilo** | assigned `foundation/kilo/e03d321` @ `e03d321`; `262c21a` historical | Codex-derived consumer patch: `App.tsx`, `ChapterGrid.tsx`, `LessonView.tsx` only if required, UI CSS, muscular flow tests | Consumes Bot1/Bot3/Bot4 contracts | ASCII, dashboard/Atlas/Progress shell, enabled-but-unreachable chapter, empty `structureIds`, skull fallback, wholesale Kilo import. |

### 8.6 Agents/branches working against obsolete foundations

| Agent | Obsolete baseline(s) | Evidence | Required handling |
|---|---|---|---|
| Bot1 | `8f3ffbe` MAIN dirty catalog/profile tree | Wrong 25/unpaired muscle model, invalid syntax/IDs, `THREE` in data layer; DIV from `e03d321` | Preserve as drafting evidence only; reauthor from foundation. Do not rebase the old tree into authority. |
| Bot3 | `a4672fb` learning-experience WIP | Mastication/provisional curriculum; ANC before Codex chain | Preserve; rewrite curriculum from foundation and verified 13-muscle scope. |
| Bot4 | `135f49d` (and `e3c1b48` parent) | `AnatomyLayerMode`, `layerMode`, 0–100 public opacity, `assetsById`, `data-layer-mode`; DIV | Preserve; reauthor canonical additive patch. Old viewer must not overwrite Codex `Viewport.tsx`. |
| Bot6 | `692876b` QA scaffold | Mastication assertions; DIV | Preserve as historical QA evidence. Gate 0 verdict already targets exact `e03d321`; later patches need fresh verdicts. |
| Bot9 | `094dded` and detached `167c575` | Measurement branch parents `0b8dd33`; dirty challenge/progress copies at `167c575`; DIV | Preserve. Re-run harness from approved SHA; generalize cache by asset ID + manifest SHA. |
| Kilo | `262c21a`, `968f6ff`, `6478e05` | ASCII title, dashboard/Atlas/Progress shell, empty `structureIds`, unreachable chapter 2, one-off codemods; DIV | Rejected as foundation/merge source. Conceptual grouping keys only after Bot3 defines content. |
| Bot2 | `aa1e167a`, `a4672fb` | Planned manifest, skeleton `assetsById` registry; DIV/ANC | Research/validation ideas only. Use aligned `bot2/m2-muscle-assets` branch after gates. |
| Bot7 | `6479959`, `1637e5c` | Additive graphics branches, no Codex consumer wiring; DIV | Preserve assets; port as additive files via aligned branch after diagramRefs are frozen. |
| Bot8 | `c4c04fb`, `6ad5413` | Effects API branches predate checkpoint; DIV | API-only adaptation; aligned branch exists. No app/viewer edits. |
| Bot10 historical | `3bf452c`, `b0b8356` | Pre-Codex integration/primary baselines; ANC | Evidence/reference only. Never auto-revert Codex to these commits. |

### 8.7 Selective adaptation register

“Adapt” means a reviewed hunk/module imported into a gated task branch from `e03d321`; it never means a whole-branch
merge, checkout, rebase, or tree copy.

| Source | Adapt | Reject / rewrite | New aligned container |
|---|---|---|---|
| Bot1 `8f3ffbe` | Corrected gross-anatomy prose, source/reference review intent, ID-validation test patterns. | Whole dirty tree, 25/unpaired model, `THREE` material code, wrong muscle set, app/CSS/progress/challenge copies. | `foundation-bot1-e03d321` @ `e03d321` (clean, assigned). |
| Bot2 `aa1e167a` / `a4672fb` | Registry docs, validator idea, coverage report, licensed-source research, planned manifest as design input. | Planned manifest as runtime readiness, `assetsById`, skeleton catalog overwrite, `App.tsx`/`Viewport.tsx` edits. | `bot2/m2-muscle-assets` @ `ca35f61` (docs/registry port, clean) and `foundation-bot2-e03d321` @ `e03d321` (clean, assigned); both protected. |
| Bot3 `a4672fb` | Structure-feedback UI concept only if rebuilt as a Codex consumer patch. | Mastication/provisional curriculum, snake_case IDs, hardcoded anatomy facts. | `foundation-bot3-e03d321` @ `e03d321` (clean, assigned). |
| Bot4 `135f49d` / `e3c1b48` | Layer-control screenshots/test patterns, mesh-loading isolation ideas. | Whole `Viewport.tsx`, old enum/props/0–100 public opacity, `assetsById`, dropped `viewportInsetBottom`. | `foundation-bot4-e03d321` @ `e03d321` (clean, assigned). |
| Bot7 `6479959` | Additive `public/assets/curriculum/muscular/**`, manifest, previews, diagrams, handoff docs. | Source/tests/routing changes, SVGs as meshes, whole-branch import. | `visual/curriculum-assets-bot7-codex-align` @ `e03d321` (24 untracked at final read, adopted/protected). |
| Bot8 `c4c04fb` / `6ad5413` | `src/effects/**` factories, quality policy, claim validation, previews/tests/docs. | Edits to Codex viewer/app/CSS, base-material mutation, per-effect RAF, double disposal. | `bot8/codex-effects-adaptation` @ `e03d321` (4 untracked files at final read, adopted/protected). |
| Bot9 `094dded` / `167c575` | Measurement harness, comparison script, baseline JSON/docs. | Dirty challenge/progress copies, single-asset cache as-is, estimated metrics, pre-muscle performance claims. | `foundation-bot9-e03d321` @ `e03d321` (clean, assigned); historical branches are evidence only. |
| Kilo `262c21a` / `6478e05` | Conceptual lesson grouping keys after Bot3 defines curriculum; narrowly reviewed non-conflicting polish only if Codex identity survives. | ASCII, dashboard/Atlas/Progress/Learn shell, empty `structureIds`, skull fallback, enabled-but-unreachable chapter, deleted Codex tests, patch scripts. | `foundation-kilo-e03d321` @ `e03d321` (clean, assigned); rebuild consumer patch there. |
| Bot10 `3bf452c` | Historical evidence and already-integrated ancestor content only. | Automatic revert target or alternative foundation. | Bot10 checkout already at `e03d321`. |

### 8.8 Superseded requirements — historical for this foundation

| Requirement/state | Status | Rule |
|---|---|---|
| All 22 ASCII Magic animations at title | **Waived/historical for Codex `e03d321`** | Product-owner amendment authorizes the static-title waiver; Bot6 Gate 0 verdict applies it to exact `e03d321`. Do not restore `AsciiScene.tsx`. A non-rewriting scope addendum remains optional documentation hygiene. |
| Separate `StartScreen.tsx` component | **Historical** | Codex renders title inline; single primary `Start`/`Initialize` action remains active. |
| Kilo dashboard, sidebar/help, Atlas and Progress views, Learn/Practice phase UI | **Superseded** | Codex four-view shell is `title`, `chapter-grid`, `chapter-lessons`, `lesson`. Do not port old UI. |
| Progress persistence storage/accuracy/duration contract | **Still active** | Only old UI routes are historical. `an-atomized-progress`, 0–1 accuracy, total `durationMs`, guarded migration, seconds display remain frozen; 11 coverage items need evidence/decision. |
| Bot4 `AnatomyLayerMode = skeleton-only\|muscular-only\|combined` and `layerMode` props | **Superseded** | Canonical `AnatomyLayer = skeleton\|muscular\|both`, `layer?`, `onLayerChange?`, `muscleOpacity?`, `showTendonAccents?`. |
| Bot1 runtime `THREE`/material palette file | **Superseded** | Bot1 supplies pure metadata; Bot4 implements Three.js. |
| Bot9 single module-level skeleton cache | **Superseded** | Generalize by asset ID + manifest SHA with explicit disposal ownership. |
| `3bf452c` as “the baseline” | **Historical functional baseline** | Preserved ancestor, not a rollback target or current foundation. |
| Kilo `262c21a` M2 baseline verdict | **Historical evidence** | Bot6 rejected it; it is not a source tree for the new foundation. |
| Bot5 `BOT5-HANDOFF.md` / `BOT5-M2-COORDINATION.md` `0b8dd33` inventories | **Stale snapshots** | Use §8 of `BOT5-FOUNDATION-COORDINATION.md` for current SHAs and ownership. |

Intentional redesigns are not regressions. Static title/telemetry, direct skeletal identification for all regions,
right-then-left hand order, auto-advance/completion behavior, and the four-view shell are Codex design decisions. Stale
tests that target Atlas/Progress/Learn-phase selectors require open reconciliation or explicit acceptance, not silent
deletion. Bot6 classified 0 genuine functional regressions in the prior run and issued Gate 0 `APPROVE` for exact
`e03d321`; Bot6 final QA on accepted patches remains required.

### 8.9 Hard guardrails

Forbidden without a new explicit product-director/Isaac authorization:

1. Rebasing, overwriting, restoring, or merging any obsolete branch into `e03d321`.
2. Branching new work from MAIN, `master`, `main`, `3bf452c`, Kilo `262c21a`, or any old role HEAD.
3. Whole-tree checkout/copy from a historical worktree; only reviewed additive patches are eligible.
4. Reset, clean, stash, `checkout --`, `restore`, branch/ref deletion or move, worktree removal/prune, force-push.
5. Editing, staging, committing, or “repairing” another agent's uncommitted files.
6. Deleting Codex source/tests, title assets, attribution, or baseline tests to make a suite pass.
7. Restoring ASCII scenes or Kilo shell elements while the documented waiver applies.
8. Merging into `main`, `master`, `codex/an-atomized-p0`, `integration/bot10-visual-overhaul`, or any role branch.
9. Remote push or ref update; `e03d321` is local-only.
10. Touching port `4173`; isolated verification uses `4185+` with `--strictPort`, `--workers=1`, and explicit browser
    cleanup before the command returns.
11. Creating any further role worktree outside `WORKTREE-ASSIGNMENTS.md`, or applying a role patch before owner
    acknowledgement, disposition of the 11 progress-coverage items, and Bot10 patch acceptance. Gate 0 worktrees already
    recorded in `WORKTREE-ASSIGNMENTS.md` are preserved and not recreated.

### 8.10 Bot10 coordination and checkpoint record

Bot10 has recorded/linked this matrix in `HANDOFF-DOCUMENT-INDEX.md`, `INTEGRATION-STATUS-MATRIX.md`, and
`ROLE-ACKNOWLEDGEMENT-TRACKER.md`. `M2-BASELINE-VERDICT-CODEX.md` §2 already carries the static-title waiver to exact
`e03d321`; a non-rewriting scope addendum to `PRODUCT-OWNER-AMENDMENT.md` is optional documentation hygiene only and must
not alter the original product decision.

Reproducible checkpoint record:

```text
Foundation commit: e03d321fff2f3ee2d2e0d6ee6566c6539b008556
Tree:              bf984c5f6b03eb12eeea70a7feb6ef0272359fcd
Parent:            0b8dd332698f3e6928eadbaf35ab65c2f9484221
Subject:           Checkpoint Codex title and skeletal challenge polish
Date:              2026-11-25T09:36:26-08:00
Product paths:     9 (ASSET_MANIFEST.md, title-skull.webp, App.tsx, ChapterGrid.tsx,
                   SkullChallenge.tsx, skeletalLessons.ts, styles.css,
                   skeletal-regions.spec.ts, ui-audit.spec.ts)
QA artifacts:      playwright.bot6foundation.config.ts, playwright.bot6targeted.config.ts,
                   tests/bot6-codex-targeted.temp.spec.ts (all untracked, excluded, protected)
Remote:            local-only; no remote ref contains e03d321
```

Preservation manifest for this matrix:

- Codex branch, commit, tree, nine product files, static skull title, telemetry, attribution, hand-target ordering, and
  region challenge tests.
- Bot10 `e03d321` documentation checkout and every untracked documentation/evidence entry (38 at final read).
- Original 32 worktrees in §8.2, plus the 7 isolated foundation worktrees recorded in `WORKTREE-ASSIGNMENTS.md`; the two
  reserved Kilo pool worktrees remain metadata-only and were never entered. Current synchronized total: 39 worktrees.
- Every dirty/staged/untracked contribution, including the gutted `challenge-engine-worktree`, Bot7's 24 untracked
  adopted assets, Bot8's 4 untracked adopted effect files, Bot2's committed registry port at `ca35f61`, and all three
  untracked QA artifacts in the Codex worktree.
- All historical branches and refs; none was rebased, deleted, moved, pushed, or merged by this coordination assignment.
- Port `4173` and any pre-existing listener.

Bot5 final coordination verdict: the workforce has one exact development foundation, `e03d321`, a frozen
ownership/dependency map, and recorded isolated worktree assignments. Agents on obsolete branches are not authorized to
continue implementation there; their work is historical and protected. Assigned or adopted branches at `e03d321` are
containers for future reviewed patches, not patch acceptance. No M2 integration, primary merge, remote push, destructive
Git operation, or additional task branch creation is authorized by this matrix.

---

### 8.11 Post-verdict synchronization — final read-only check

This section is the current execution snapshot and supersedes stale status/gate statements in §8.2–§8.10 where they
conflict. Basis: fresh read-only `git worktree list --porcelain`, `git for-each-ref`, `git status --porcelain`, and
`git log/show`, plus `M2-BASELINE-VERDICT-CODEX.md`, `WORKTREE-ASSIGNMENTS.md`, and `ROLE-ACKNOWLEDGEMENT-TRACKER.md`.
No branch, worktree, ref, port, server, patch, or uncommitted file was created, changed, or removed by Bot5.

### 8.11.1 Gate state

| Gate | State at final read | Evidence |
|---|---|---|
| Exact foundation identity | **Done** | `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`; Codex and Bot10 docs checkout both at that SHA. |
| Bot6 Gate 0 foundation verdict | **Approve** | `M2-BASELINE-VERDICT-CODEX.md`; approval only for `e03d321`, not later commits or final M2. |
| Isolated worktree assignment | **Done** | `WORKTREE-ASSIGNMENTS.md`; 7 new worktrees, Bot7/Bot8 adopted, no duplicate canonical branches for them. |
| Owner contract acknowledgement | **Pending** | `ROLE-ACKNOWLEDGEMENT-TRACKER.md` records no owner acknowledgement entries. |
| 11 progress-contract coverage items | **Open** | Bot6 verdict §5.3; final M2 acceptance blocker, not a Gate 0 blocker. |
| Role patch acceptance / Bot10 application | **Pending** | Worktree assignment is not patch acceptance; no primary integration recorded. |
| Bot6 final QA | **Pending** | Required after accepted patches. |
| M2 final acceptance / merge / push | **Not authorized** | Gate 0 is foundation-only; no primary-branch or remote operation approved. |

### 8.11.2 Current synchronized role containers

Status counts are point-in-time `git status --porcelain --untracked-files=all` observations. Other agents may continue to
write in their own worktrees; preservation, not cleanup, is the rule.

| Role | Active container | HEAD | Observed status | Bot5 disposition |
|---|---|---|---|---|
| Codex | `research-inputs/worktrees/an-atomized-p0\An-Atomized` | `e03d321` | tracked clean; 3 protected QA artifacts | Sole foundation; untouched. |
| Bot1 | `W\foundation-bot1-e03d321` (`foundation/bot1/e03d321`) | `e03d321` | clean | Assigned workspace; historical MAIN preserved. |
| Bot2 | `W\foundation-bot2-e03d321` (`foundation/bot2/e03d321`) | `e03d321` | clean | Assigned workspace preserved. |
| Bot2 (existing aligned) | `W\bot2-muscle-assets` (`bot2/m2-muscle-assets`) | `ca35f61` | clean | One docs/registry commit from `e03d321`; not runtime readiness and not accepted integration. |
| Bot3 | `W\foundation-bot3-e03d321` (`foundation/bot3/e03d321`) | `e03d321` | clean | Assigned workspace; historical WIP preserved. |
| Bot4 | `W\foundation-bot4-e03d321` (`foundation/bot4/e03d321`) | `e03d321` | clean | Assigned workspace; obsolete viewer branch preserved. |
| Bot7 | `W\curriculum-assets-codex-align` (`visual/curriculum-assets-bot7-codex-align`) | `e03d321` | 24 `??` | Adopted to preserve existing asset work; not duplicated. |
| Bot8 | `W\bot8-codex-adaptation` (`bot8/codex-effects-adaptation`) | `e03d321` | 4 `??` | Adopted to preserve existing effect files; not duplicated. |
| Bot9 | `W\foundation-bot9-e03d321` (`foundation/bot9/e03d321`) | `e03d321` | clean | Assigned workspace; historical measurement branches preserved. |
| Kilo | `W\foundation-kilo-e03d321` (`foundation/kilo/e03d321`) | `e03d321` | clean | Assigned workspace; rejected redesign preserved. |
| Bot10 docs | `W\bot10-integration` (`integration/bot10-visual-overhaul`) | `e03d321` | 38 `??`; no tracked changes | Documentation/evidence hub. |
| Bot10 candidate | `W\foundation-bot10-integration-e03d321` (`foundation/bot10-integration/e03d321`) | `e03d321` | clean | Isolated integration candidate; no patch applied. |

`W` is `research-inputs/worktrees/`. The synchronized worktree total is 39: the
original 32 audit entries plus 7 newly assigned foundation worktrees. Bot7 and Bot8 were adopted, so no duplicate
canonical `foundation-bot7`/`foundation-bot8` worktrees exist. The two reserved Kilo pool worktrees remain untouched.

### 8.11.3 Bot2 registry port observation

`bot2/m2-muscle-assets` advanced from `e03d321` to
`ca35f6104da91090e0f866c450295d320e8aa7b9`, subject `docs(m2): port muscle research registry to codex baseline`,
parent `e03d321`, dated 2026-11-25T09:52:00-08:00. It adds exactly seven paths:

```text
docs/assets/MUSCULAR-ASSET-MANIFEST.md
docs/m2/M2-COVERAGE-REPORT.md
docs/m2/M2-MUSCLE-ASSET-PIPELINE.md
public/assets/anatomy/muscular/manifest.planned.json
scripts/validate-m2-muscle-registry.mjs
src/data/muscular/m2MuscleRegistry.ts
src/data/muscular/m2SourceManifest.json
```

Bot5 classification: preserved isolated documentation/registry work. The planned manifest is still `status: planned`
with no runtime meshes, so this is not Bot1 ID freeze, Bot2 runtime asset readiness, Bot10 patch acceptance, or an
expansion of the foundation SHA. The clean `foundation-bot2-e03d321` worktree remains available for runtime work after
the gates.

### 8.11.4 Waiver and QA artifact synchronization

- The static-title waiver remains active. `M2-BASELINE-VERDICT-CODEX.md` §2 explicitly carries it to exact `e03d321`;
  no Bot5 product rewrite was made.
- The Codex worktree has three untracked QA artifacts: `playwright.bot6foundation.config.ts`,
  `playwright.bot6targeted.config.ts`, and `tests/bot6-codex-targeted.temp.spec.ts`. All are excluded from product
  commits and preserved untouched.
- Bot7's 24 adopted asset files and Bot8's 4 adopted effect files are untracked at this read; the earlier “24 staged”
  and “clean” labels are stale snapshots.

Final Bot5 synchronization verdict: Gate 0 is complete, role containers are assigned, and the exact foundation remains
`e03d321`. Work may proceed only inside those containers and only within each owner's frozen surface. Owner
acknowledgement, the 11 progress items, patch review, accepted Bot10 application, and Bot6 final QA remain open.

### 8.12 Local test resource policy — standing instruction

Effective immediately for Bot5 and recommended for every role container. This is an execution policy only: it does not
change the foundation SHA, ownership map, test coverage, or acceptance criteria.

1. **One Playwright worker.** Every Playwright invocation must include `--workers=1`. Do not rely on the host CPU count
   or an implicit parallel default. Example: `npx playwright test tests/target.spec.ts --workers=1`.
2. **Targeted local runs.** Run the narrowest spec or grep that exercises the current change. Do not launch the full
   suite for routine iteration. Full-suite runs are reserved for gate evidence, final QA, or an explicit owner request.
3. **Browser cleanup.** Close each `browser`, `context`, and `page` on every success or failure path (for example via
   `try/finally` or fixture teardown). Never leave a Playwright browser process alive after the command exits.
4. **No orphan headless Chromium.** After browser-backed work, verify that no headless Chromium child process remains and
   terminate only processes owned by that test run. Do not kill another agent's browser or a user-owned browser.
5. **Serialized browser-heavy work.** Announce browser/test runs to Bot10 and the affected role owners before starting.
   Only one browser-heavy workload should run at a time; queue or defer non-urgent runs when another agent is testing.
6. **Isolated ports.** Use `4185+` with `--strictPort`. Port `4173` remains reserved and untouched.
7. **Coverage is unchanged.** Targeted runs are for local feedback only. Do not delete tests, add unconditional skips,
   reduce assertions, weaken thresholds, or disable quality checks to save resources. Gate evidence must still exercise
   the required coverage and be recorded with the exact command, SHA, and result.

Bot5 will follow this policy for any future verification and will not start a browser-heavy run while another agent's run
is active. No test was run and no browser process was started while recording this policy.
