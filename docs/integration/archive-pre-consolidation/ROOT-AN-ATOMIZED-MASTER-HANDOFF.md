# AN-ATOMIZED — master engineering handoff to OpenAI Codex

Prepared: 2026-11-24  
Prepared from: repository evidence only — git refs, worktree status, commit history/diffs, source files, tests, and
existing handoff documents. No prior agent conversation is assumed.

This document transfers engineering supervision. It does not authorize implementation, integration, merge, push,
reset, clean, stash, deletion, worktree removal, branch deletion, or modification of any existing uncommitted work.

> **Phase 1/2 addendum (2026-11-24):** The product director authorized continued development on Codex's newer
> foundation. The current development candidate is `codex/an-atomized-p0 @ 0b8dd332698f3e6928eadbaf35ab65c2f9484221`
> plus 10 observed uncommitted entries (9 product entries plus a QA config). The older `262c21a` rejection remains
> historical and is not the starting point for this phase. The product owner explicitly waived the all-22 ASCII
> requirement for this exact foundation; see `docs/integration/PRODUCT-OWNER-AMENDMENT.md`. See
> `docs/integration/PHASE1-CURRENT-BASELINE.md` and `docs/integration/PATCH-BASELINE-IDENTITY.md`. No M2 baseline is
> approved and no integration has begun.

> **Foundation stabilization addendum (2026-11-25):** The product director authorized an exact checkpoint of the 9
> reviewed Codex product entries. The delegated Codex owner committed them as
> `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` (parent `0b8dd33`), with a clean worktree and no QA artifact. The 9-entry
> dirty delta is now history; do not restore or revert it. Bot6 reported 45 passed / 37 failed against those same file
> contents and is classifying every failure. The single authoritative ordered plan is
> `docs/integration/STABILIZATION-PLAN.md`; role inventories and interface decisions are in
> `LATEST-CONTRIBUTION-INVENTORY.md` and `INTERFACE-RECONCILIATION.md`. Bot6 subsequently issued Gate 0 `APPROVE` for
> the clean SHA in `docs/integration/M2-BASELINE-VERDICT-CODEX.md`; this is foundation approval only, not final M2
> acceptance.

> **Mandatory foundation directive (2026-11-25):** Codex `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` is the sole
> authoritative development foundation. Previous role branches are historical contribution repositories only. Bot6
> classified all 37 prior failures: 19 obsolete selectors/navigation, 7 intentionally superseded behaviors, 0 genuine
> regressions, 0 environmental failures, and 11 unresolved progress contract-coverage items; see
> `docs/integration/BOT6-FAILURE-CLASSIFICATION.md`. Bot5 workforce ratification is recorded in
> `docs/integration/BOT5-FOUNDATION-COORDINATION.md`. Bot6 issued Gate 0 `APPROVE` for exact `e03d321` in
> `docs/integration/M2-BASELINE-VERDICT-CODEX.md`. Isolated role worktrees were then assigned from that SHA; see
> `docs/integration/WORKTREE-ASSIGNMENTS.md`. Bot1 `b378ced`, Bot2 `9ffb136`, Bot3 `826e968`, Bot4 `4f6c935`, Bot7
> `6dfccfe`, Bot8 `e03d321..a39f7d8`, Kilo `e03d321..a48c594`, and Bot9 `e8f0ce7` passed review and were applied as
> `3b8fccd`, `73fcd34`, `d9e18aa`, `c79113c`, `26d9af2`, `9f784c`, `8768c2`, `5cde8c`, `d04f2fc`, `d3a3800`, and
> `225f42b`, plus Bot10 bridges `b1246cf`/`10ecedc`; proof `9eb6271` adds module-level progress coverage. Kilo's initial
> `ea6869f` was REJECT-reviewed and reworked before ACCEPT. The product owner/user personally inspected the live preview
> for exact HEAD `225f42b3c098c13f3e3cd467200784dc695fc4b1` and reported **“all approved,”** including disposition of the
> disclosed Bot9 title-byte/heap/warm-reload budget failures. The owner then explicitly waived any separate Bot6 verdict
> artifact and authorized closure. Final gate: **CLOSED**. Record: `docs/integration/BOT6-FINAL-QA-REQUEST.md`. See
> `FOUNDATION-DESIGNATION.md` and `ROLE-PATCH-STATUS.md`.

## 1. Executive summary

AN-ATOMIZED is a React/Vite anatomy learning application with a Milestone 1 skeletal foundation and a partially planned
Milestone 2 muscular-system vertical slice. The preserved functional integration baseline is:

```text
3bf452c047c693cdff32474c97a4e0e9e70b7ba1
integration/bot10-visual-overhaul
feat(integration): port visual overhaul onto milestone-1 baseline
```

That baseline contains Milestone 1, the 242-structure BodyParts3D skeletal catalog, the challenge engine, progress
persistence, lesson flow, and the Bot10 visual integration. It does **not** contain the current ASCII Magic Start
screen, Bot1 muscle data, Bot2 muscle meshes, Bot4 muscular rendering, Bot8 effects, Bot9 cache/benchmarks, or a
working muscular lesson slice.

The reported Kilo commit `96a2fdd18959c9b04dd6e4bfc8900470efec57b6` exists, but it is an intermediate Start-screen
commit from the `kilo-learn-redesign` lineage. It is not an appropriate M2 baseline. Later Kilo commits fix module
loading, invalid animation IDs, one-animation-per-scene behavior, all-22 coverage, flashing, landscape sizing, and key
presentation.

The current Kilo HEAD at the final inventory was:

```text
262c21add68e4dfc63b34bc865f3e10854b877bc
kilo-learn-redesign
docs: add KILO-HANDOFF.md for Codex
```

Bot6 independently **rejected** `262c21a` as the M2 baseline prerequisite. The Start screen and all 22 ASCII Magic
animations are wired correctly, but the partial muscular chapter is enabled but unreachable, muscle lessons have
empty `structureIds` and fall back to skull anatomy, a Milestone 1 UI-audit expectation is broken, and the Kilo
handoff contains stale/inaccurate claims.

**Current gate state: STOP.** No M2 implementation should begin until Kilo corrects or withdraws the partial chapter,
the contracts are acknowledged, and Bot6 issues a fresh `APPROVE` naming an exact corrected SHA.

## 2. Authority and evidence rules

Use this order of authority when reports conflict:

1. Current git objects and source at the exact SHA under review.
2. Bot6 gate reports (`M2-BASELINE-VERDICT.md`, later `M2-FINAL-QA.md` if issued).
3. Frozen contracts in `docs/integration/M2-*.md`.
4. Commit diffs, test files, and worktree status.
5. Historical handoff documents as claims to be verified.

A passing typecheck or build is not functional proof. It does not establish route reachability, Start-screen
rendering, rendered animation count, anatomy accuracy, visual identity, persistence across reload, or performance.

## 3. Verified baseline decision

### 3.1 Commit `96a2fdd` investigation

| Field | Verified value |
|---|---|
| Full SHA | `96a2fdd18959c9b04dd6e4bfc8900470efec57b6` |
| Exists | Yes |
| Parent | `3ba7b2513b71ce394f02b3eb2aa6d26abcd53f65` |
| Subject | `feat(ui): integrate 22 ASCII Magic animations into Start screen` |
| Files | `src/App.tsx`, `src/ascii-art.d.ts`, `src/components/AsciiScene.tsx`, `src/styles.css` |
| Relationship to `3bf452c` | Descendant; `3bf452c` is the merge-base |
| Relationship to current Kilo HEAD | Ancestor; 9 commits behind `262c21a` |
| Checked out | No |

`96a2fdd` introduced the first ASCII scene integration, but Bot6 rejected it because:

- it loaded remote `ascii.js` as a classic script while the remote module requires ESM;
- it showed three pieces at a time across 8 scenes rather than one piece across all 22;
- it retained the invalid `edge-orbit` piece ID.

Later commits `2ea6a22`, `8dd01d3`, `1d098c6`, `4177e49`, `1068ab7`, `3c72532`, and `bac619e` corrected those issues.
See `docs/integration/M2-BASELINE-VERDICT.md`.

### 3.2 Candidate matrix

| SHA | Verdict |
|---|---|
| `3bf452c` | Preserved integration baseline of record; lacks current Start screen and M2 work. |
| `96a2fdd` | Rejected as M2 baseline; intermediate and technically broken. |
| `bac619e` | Known-good Start-screen/M1 prerequisite; typecheck/build passed; not an approved M2 baseline containing muscular work. |
| `262c21a` | Current Kilo HEAD; Start screen good, but partial M2 chapter has blocking defects. Bot6 **REJECT**. |
| Corrected future SHA | Required before role worktrees or implementation begin. |

## 4. Repository and worktree map

The complete inventory is in `docs/integration/REPOSITORY-WORKTREE-MAP.md`. Key facts:

| Area | State |
|---|---|
| MAIN checkout `An-Atomized` | HEAD `8f3ffbe2d9c9eacabe8cebee56d0e473d28d9699`; 29 dirty entries; must remain untouched. |
| `challenge-engine-worktree` | HEAD `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33`; gutted working tree with 39 dirty entries; preserve, never use as source tree. |
| Bot10 integration | HEAD `3bf452c`; 10 untracked handoff/review artifacts plus this master handoff package. |
| Kilo Learn | HEAD `262c21a`; branch `kilo-learn-redesign`; clean at inventory. |
| Reserved Kilo pool | `bright-phosphorus` and `factual-quicksand`, detached at `9db6400`; reserved/metadata-only. |
| Side contribution worktrees | Bot4, Bot8, Bot9, catalog registry, curriculum assets, learning experience, M1 usability, visual asset pack, QA M2, and others remain preserved. |
| Local `master` | `b0b83567c64f78142b9f8db5daec10095882e3c6`; dirty in `primary-merge-m1`. |
| `origin/HEAD` / `origin/main` | `9db64009c99caebdfb90c9c835894c6cef10efb8`. |
| `origin/master` | `6c020fe839596b55ad3122dbe30d0a377bfbeb4e`. |

No remote push, merge, reset, clean, discard, stash, worktree deletion, or branch deletion was performed.

## 5. Development history

### 5.1 Milestone 1 implementation and acceptance

Milestone 1 foundation was integrated by `e3a98a881cf8a75f895373f78f6a6db8796610bc` and merged through
`e63c494`/`b0b8356`. It added:

- `src/challengeEngine.ts`
- `src/progress.ts`
- `src/components/LessonView.tsx`
- `src/components/StructureFeedback.tsx` / CSS
- `src/data/learningContent.ts`
- M1-specific tests including `challenge-engine.spec.ts`, `milestone-1.spec.ts`, `progress-contract.spec.ts`,
  `progress-persistence.spec.ts`, `learning-content.spec.ts`, and expanded UI tests.

The integration commit `3bf452c` preserved these modules while porting the visual overhaul on top. Bot10 verification
historically reported typecheck/build pass and E2E results that varied between logs (`70 passed/3 failed` resource
flakes with targeted reruns passing, and a later independent `73/73` report). These results did not constitute visual
acceptance.

### 5.2 Skeletal anatomy foundation

The baseline includes `public/assets/anatomy/bodyparts3d/skeleton-3.0/**`, attribution/license files, a manifest, and
`src/data/anatomy.ts`. `tests/anatomy-identity.spec.ts:13-16` asserts 242 skeletal structures and matching manifest
IDs. The catalog uses branded `AnatomyId`s, source mesh associations, external IDs, laterality, and reference
validation. This is the foundation for future expansion, not proof of thousands-scale support.

### 5.3 Challenge engine and direct skeletal identification

Milestone 1 introduced `src/challengeEngine.ts`, `SkullChallenge.tsx`, and `OnScreenKeyboard.tsx`. The skeletal path
opens directly into challenge phase. At current Kilo HEAD:

- `src/App.tsx:262-267` marks `skull`, `spine`, `ribs-limbs`, `pelvis`, `hands`, and `feet` as direct challenge
  lessons.
- `src/App.tsx:345-353` renders `SkullChallenge` with `autoStart` for `lesson.id === 'skull'`.
- `src/components/OnScreenKeyboard.tsx:27-45` mirrors physical keydown events into visible highlights.
- `src/styles.css:3516-3522` makes pressed keys white with glow.

Non-skull skeletal IDs still lack the dedicated renderer, so the broader direct-identification requirement is only
partially satisfied.

### 5.4 Progress persistence and migration

`src/progress.ts` is a frozen contract:

- storage key `an-atomized-progress` (`:40`);
- canonical accuracy `0–1` for new writes (`:96-158`, `:373`);
- `durationMs` is total elapsed session time;
- average time is displayed in seconds (`LessonView.tsx:52-53`);
- legacy percent migration requires explicit markers or corroborating counts.

KILO-HANDOFF claims migration was not implemented; the current source contradicts that claim. Use the source and
contract tests as authority.

### 5.5 Visual overhaul and Bot10 integration

Relevant integrated commits include:

- `82a4c9f` — original redesign visual asset pack.
- `8b1bb6f` — original curriculum visual identity asset pack.
- `427fc63` — curriculum graphics, completion seal, progression track, Kilo handoff.
- `51337e1` — integrated equivalent of Bot4’s cinematic scan viewport.
- `a085075` — integrated equivalent of Bot3’s Learn-phase intro.
- `3bf452c` — Bot10 integration commit.

`docs/integration/VISUAL-ACCEPTANCE.md` judged the integrated result usable but visually failed: estimated 3/10
ASTRAL CHAIN fidelity, old generic dashboard structure, and several shipped assets not visibly wired. Bot1 visual
profiles, Bot8 effects, and Bot9 performance remained unintegrated.

### 5.6 Kilo UI and gameplay changes

Kilo’s redesign lineage introduced dark/cyan theme work, title-screen ASCII animations, single `Initialize` Start
action, black skeletal identification presentation, luminescent white keypress highlighting, and chapter/muscle
wiring. The branch had earlier failed/reverted ASCII attempts (`2f56651`, `54be832`), an animation panel that was
later removed (`3ad4e84`, `90dd86d`, `6eb9c7e`, `3ba7b25`), and then the accepted animation integration at `96a2fdd`
with later fixes.

Current Kilo work is blocked by the defects recorded in `M2-BASELINE-VERDICT.md`: chapter 2 is enabled but ignored by
`App.handleChapterSelect`, muscle lesson IDs are empty, copy is stale, and UI-audit expectations conflict.

### 5.7 ASCII Magic Start-screen integration

At `bac619e` and `262c21a`, `src/components/AsciiScene.tsx:3-26` contains 22 unique piece IDs. The script is injected
as an ES module, one scene renders every 5 seconds with a 600 ms crossfade, reduced motion disables cycling, and the
custom element is remounted with `key={scene.primary}` to prevent flashing. Bot6 remote-checked all 22 piece modules
and confirmed the invalid old `edge-orbit` ID is gone.

The Start screen remains inline in `App.tsx:269-297`, with the single `aria-label="Start"` button at `:284-286` and
`<AsciiScene />` at `:294`. Bot6 found no competing primary Start action.

### 5.8 Milestone 2 planning

Planning artifacts were authored in the Bot10 integration worktree:

- `M2-PLAN.md`
- `M2-OWNERSHIP.md`
- `M2-DEPENDENCIES.md`
- `M2-CONTRACTS.md`
- `M2-ACCEPTANCE.md`
- `M2-ANATOMY-VERIFICATION.md`
- `M2-BASELINE-VERDICT.md`

Anatomy verification established all 13 required muscles as paired, with FMA IDs and strict subdivision rules. The
rotator cuff is exactly supraspinatus, infraspinatus, teres minor, and subscapularis. No invented selectable
subdivisions are allowed.

### 5.9 Condensed chronological ledger

The full commit-by-commit reconstruction is in `docs/integration/DEVELOPMENT-HISTORY.md`. The verified sequence is:

| Period | Key commits / state | Meaning |
|---|---|---|
| 2026-11-20 | `f0ac5f5` → `6a67e72` | Initial React/Vite prototype, segmented BodyParts3D skull, stable anatomy IDs, interaction tests, lifecycle/texture hardening. |
| 2026-11-21 | `72f8fde`, `d961f43`, `2cd386d1`, `effc8fe` | 242-structure skeletal catalog, skull hierarchy, `SkullChallenge`, `OnScreenKeyboard`. |
| 2026-11-22/23 | `06e2d49`, `adceb5d`, `f10ea00`, `b338eae`, `e9f8fcd`, `dde57f8`, `533da45`, `a4672fb` | Navigation repair, locked chapters, source-grounded cranial/facial references. |
| 2026-11-24 M1 | `e3a98a8`, `e63c494`, `b0b8356` | Challenge engine, progress persistence, lesson flow, M1 tests and handoff; local `master` remains at `b0b8356`. |
| 2026-11-24 Bot10 | `82a4c9f`, `8b1bb6f`, `427fc63`, `51337e1`, `a085075`, `3bf452c` | Additive visual integration onto M1; baseline formed. Originals `3f88282`, `1637e5c`, `115986f`, `03ad80a`, and `968f6ff` are content-equivalent, not ancestors. |
| Kilo UI lineage | `f22ef89`, `a77caa6`, `4820cb5`, `1b74d68`, `61acc54`, `79ba87d`, `d893293` | ASTRAL-style theme, title redesign, black technical-grid identification, white physical-key highlighting, upper/lower layout. |
| ASCII Magic | `96a2fdd` → `2ea6a22` → `8dd01d3` → `1d098c6` → `4177e49` → `1068ab7` → `3c72532` → `bac619ee` | ESM loader, one piece per scene, all 22 IDs, remount key, valid `orbital-gravity`, landscape sizing, key styling. |
| Partial M2 / rejection | `6478e05` → `262c21a` | Chapter 2 data and unlock added, but routing/structure IDs/tests remain defective; Bot6 rejected the head. |

Side-only refs and preserved states include Bot4 muscular viewer `e3c1b48`, Bot8 effects `df7912b`/`6cb3fa8`, Bot9
`2a61181` (worktree advanced to `167c575`), misnamed catalog branch `692876b`, Kilo lineage through `262c21a`, and
stashes `ea8e2adaa1eb79ac29b22139f3aab4dae336c972` and `e3ec2606a3e2d3026d3cd7bed3ece91990a60695`. These are not
ancestors of `3bf452c`. Historical test/build results are claims unless the exact SHA and method are reproduced; use
`DEVELOPMENT-HISTORY.md` for the verified-versus-claimed distinction.

## 6. Workforce handoffs and contribution reconciliation

The named handoff documents are inventoried in `docs/integration/AGENT-CONTRIBUTION-INVENTORY.md`. The exact
locations of all supporting handoff documents are listed in `docs/integration/HANDOFF-DOCUMENT-INDEX.md`.

High-level reconciliation:

- `KILO-HANDOFF.md` exists in the Kilo worktree but is stale relative to current HEAD and contains source-contradicted
  claims.
- 9 of the 10 named handoffs were found. Bot1, Bot2, Bot3, Bot6, Bot8, and Bot9 handoff files exist in other worktrees;
  Bot1 work is staged/unintegrated, Bot8/Bot9 are side-branch only, and Bot6 is a gate role rather than an
  implementation contribution.
- `BOT7-HANDOFF.md` was found in `curriculum-assets-bot7`; earlier notes saying it was missing are superseded.
- `BOT5-HANDOFF.md` was not found under either search root. Bot5 status can be inferred only from committed
  conflict/ownership docs; its contents must not be fabricated.
- Bot10 integration and conflict/ownership docs are committed in `3bf452c`.

No handoff claim overrides repository evidence.

## 7. Product requirement preservation status

Full detail is in `docs/integration/PRODUCT-REQUIREMENTS-STATUS.md`.

| Requirement | Status |
|---|---|
| Established ASTRAL CHAIN-inspired identity | Incomplete; Bot10 visual acceptance failed. |
| One primary Start action | Source-satisfied at Kilo HEAD; final visual QA pending. |
| Direct skeletal identification navigation | Partially satisfied; skull path intact, non-skull skeletal renderer missing. |
| Black technical-grid identification interface | Source-satisfied; visual QA pending. |
| Upper model / lower keyboard split | Source-satisfied; visual QA pending. |
| White physical-keypress highlighting | Source-satisfied; visual QA pending. |
| Scoring/progress contracts | Baseline satisfied; M2 regression proof pending. |
| All 22 ASCII Magic animations | Source-satisfied; runtime visual proof recorded by Bot6 at source level, final visual QA still required. |
| Future thousands-scale anatomical structures | Foundation only; incomplete. |
| No generic dashboard redesign | Not accepted; automatic rejection rule in M2 acceptance criteria. |

## 8. Milestone 2 vertical slice

### 8.1 Anatomical scope

The verified scope is 13 paired muscles:

1. Pectoralis major
2. Latissimus dorsi
3. Deltoid — anterior/clavicular, middle/acromial, and posterior/spinal parts
4. Trapezius
5. Supraspinatus
6. Infraspinatus
7. Teres minor
8. Subscapularis
9. Serratus anterior
10. Biceps brachii
11. Triceps brachii
12. Rectus abdominis
13. External oblique

The user-facing requirement also calls out three deltoid heads; the verified anatomy report treats deltoid as one paired
muscle with three FMA-recognized parts. Preserve that distinction: do not invent new muscles from heads. See
`M2-ANATOMY-VERIFICATION.md`.

All required muscles are paired with explicit FMA left/right identities. Selectable subdivision candidates are limited
to:

- pectoralis major clavicular and sternocostal heads;
- deltoid anterior/clavicular, middle/acromial, posterior/spinal parts;
- trapezius descending, transverse, ascending parts;
- biceps brachii long and short heads;
- triceps brachii long, medial, lateral heads.

A subdivision is selectable only when Bot2 supplies an independent mesh/node and Bot1 registers it. Never selectable:
rectus tendinous intersections, serratus digitations/fiber regions, latissimus fiber regions, aponeuroses,
ligaments, tendinous structures, aliases, or lesson groupings.

### 8.2 Data architecture

Bot1 owns new muscle records and additive `src/data/anatomy.ts` changes. ID grammar:

```text
anatomy:muscle:<group-slug>[:<side>][:<selectable-subdivision-slug>]
muscle-profile:<group-slug>[:<side>][:<subdivision-slug>]
```

Each record must carry name, aliases, location/relationships, origin, insertion, primary/secondary actions,
innervation, subdivisions, side identity, visual profile key, asset readiness, and reviewed references. HTTPS-only
sources and authoritative anatomy references are required.

### 8.3 Assets

Bot2 owns `public/assets/anatomy/muscular/**` and a manifest containing dataset/version/retrieved/license/credit,
runtime hash, and per-mesh asset ID, structure ID, source mesh ID, node path, format, URL, laterality, parent,
triangle count, SHA-256, and license ID. One selectable structure per mesh/node. No proprietary ASTRAL CHAIN assets.

### 8.4 Learning curriculum

Bot3 owns `src/data/muscularCurriculum.ts` and additive content in `src/data/learningContent.ts`. Required intro
concepts:

- skeletal muscle organization;
- fascicle → fiber → myofibril → sarcomere hierarchy;
- actin and myosin;
- ATP and contraction;
- neuromuscular activation;
- motor units;
- origins, insertions, and actions.

Content must cover all verified muscle groups and every selectable subdivision with reviewed sources. Textbook facts
must be separated from app interaction guidance. No fabricated fallback content.

### 8.5 Viewer architecture

Bot4 owns `Viewport.tsx`. Additive props include `layer: 'skeleton' | 'muscular' | 'both'`, `onLayerChange`,
`muscleOpacity`, and `showTendonAccents`. E2E attributes:

- `data-layer`
- `data-muscular-ready`
- `data-muscular-visible-count`
- `data-muscular-selected-id`

Required behavior: independent layer visibility, individual selection, left/right identity, hide/show, isolate,
show-all, search, zoom/camera controls, `both` interaction without identity blur, resource disposal exactly once, and
honest failed-load/retry status.

### 8.6 UI requirements

Kilo owns `App.tsx`, `AsciiScene.tsx`, `ChapterGrid.tsx`, `LessonView.tsx`, and Kilo CSS blocks. Muscular lessons use
Learn → Practice → Challenge → Completion. Skeletal sections keep direct identification entry. The title screen and
all 22 animations are frozen except for Bot6-approved M2 fixes. The chapter grid must not unlock a route that the app
shell ignores.

### 8.7 Performance requirements

Bot9 owns the only authoritative benchmark harness and measured JSON. Required measurements on approved baseline and
final candidate with the same script/environment:

- title-screen initial JS bytes;
- Three.js exclusion from title entry bundle;
- muscular asset request counts on first load and three remounts;
- time to `data-muscular-ready=true`;
- heap growth across remounts;
- frame p50/p95 and >32 ms frame counts;
- long-task/React metrics only with identical method.

Default budget: title JS ≤ +5%, frame p95 ≤ +5 ms, heap growth ≤ +5%, warm-cache duplicate requests = 0, no P1
resource-lifecycle finding. No estimates.

### 8.8 Integration dependencies and acceptance

Critical path:

```text
Bot6 corrected baseline approval
→ Bot1 IDs/metadata
→ Bot2 assets + Bot3 curriculum
→ Bot4 viewer
→ Kilo wiring
→ additive integration
→ Bot9 measurement
→ Bot6 final QA
```

Acceptance criteria are in `M2-ACCEPTANCE.md`. Automatic rejection includes: unapproved baseline, Start/animation
regression, invented subdivision, combined mesh misrepresentation, skeleton/progress loss, destructive test deletion,
generic dashboard result, unmeasured performance claim, or unauthorized merge/push.

## 9. Outstanding defects and technical debt

See `docs/integration/OUTSTANDING-DEFECTS-AND-TECH-DEBT.md` for the full D01–D30 register. The most important current
items are:

1. Bot6 rejected current Kilo HEAD; no corrected approved SHA exists.
2. Chapter 2 is enabled but unreachable.
3. Muscle lessons have empty `structureIds` and fall back to skull anatomy.
4. M1 UI-audit expectation conflicts with the new chapter availability.
5. Kilo handoff is stale and partly inaccurate.
6. Bot10 visual identity acceptance failed.
7. Bot1/Bot2/Bot4/Bot8/Bot9 M2 work is unintegrated or incomplete.
8. MAIN and `challenge-engine-worktree` contain large preserved dirty states that must not be touched.

## 10. Recommended next actions for Codex

See `docs/integration/RECOMMENDED-NEXT-ACTIONS.md`. In short:

1. Freeze the record: `3bf452c` is baseline of record; `262c21a` is rejected.
2. Have Kilo correct or withdraw the partial chapter; do not repair Kilo files from another role’s worktree.
3. Collect explicit owner acknowledgement of M2 contracts.
4. Request a fresh Bot6 verdict naming an exact corrected SHA.
5. Create role worktrees only from that SHA.
6. Implement/additively integrate in dependency order.
7. Run typecheck, build, scoped tests, full E2E, visual review, Bot9 measurement, and Bot6 final QA.
8. Never push or merge into primary `main`/`master` without explicit authorization.

## 11. Supporting document locations

All supporting documents created or used for this handoff are listed in `docs/integration/HANDOFF-DOCUMENT-INDEX.md`.
The primary evidence package is under:

```text
research-inputs/worktrees/bot10-integration\docs\integration\
```

Key files:

- `AN-ATOMIZED-MASTER-HANDOFF.md` (this file, at the worktree root)
- `docs/integration/PHASE1-CURRENT-BASELINE.md`
- `docs/integration/PHASE2-OWNERSHIP-AND-CONTRACTS.md`
- `docs/integration/PATCH-BASELINE-IDENTITY.md`
- `docs/integration/CHECKPOINT-PROPOSAL.md`
- `docs/integration/PRODUCT-OWNER-AMENDMENT.md`
- `docs/integration/DESTRUCTIVENESS-REPORT.md`
- `docs/integration/REPOSITORY-WORKTREE-MAP.md`
- `docs/integration/AGENT-CONTRIBUTION-INVENTORY.md`
- `docs/integration/DEVELOPMENT-HISTORY.md`
- `docs/integration/INTEGRATION-STATUS-MATRIX.md`
- `docs/integration/VERIFIED-PROJECT-BASELINE.md`
- `docs/integration/M2-BASELINE-VERDICT.md`
- `docs/integration/OUTSTANDING-DEFECTS-AND-TECH-DEBT.md`
- `docs/integration/RECOMMENDED-NEXT-ACTIONS.md`
- `docs/integration/PRODUCT-REQUIREMENTS-STATUS.md`
- `docs/integration/HANDOFF-DOCUMENT-INDEX.md`
- `docs/integration/M2-PLAN.md`
- `docs/integration/M2-OWNERSHIP.md`
- `docs/integration/M2-DEPENDENCIES.md`
- `docs/integration/M2-CONTRACTS.md`
- `docs/integration/M2-ACCEPTANCE.md`
- `docs/integration/M2-ANATOMY-VERIFICATION.md`
- `docs/integration/VISUAL-ACCEPTANCE.md`
- `docs/integration/KILO-REDESIGN-COORDINATION.md`
- `docs/integration/OWNERSHIP.md`
- `docs/integration/CONFLICT-MAP.md`
- `docs/integration/BOT10-INTEGRATION.md`
