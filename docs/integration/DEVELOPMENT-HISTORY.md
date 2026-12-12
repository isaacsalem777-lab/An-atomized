# AN-ATOMIZED — authoritative chronological development history

Prepared: 2026-11-24  
Evidence root: `research-inputs/worktrees/bot10-integration`  
Method: read-only reconstruction from git objects, worktree status, source files, tests, and handoff documents. No branch,
worktree, port, tracked file, or uncommitted file was changed to produce this record.

This document answers “how did the project get here?” without implying that any historical claim is currently valid.
For gate decisions, `M2-BASELINE-VERDICT.md` remains authoritative.

## 0. Classification

- **Ancestor-integrated** — the exact commit is in `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` history.
- **Content-integrated** — equivalent file content was ported through a different commit; the source SHA is not an
  ancestor.
- **Side-only** — the work exists in a ref/worktree but not in `3bf452c`.
- **Untracked/dirty** — the work exists only in working-tree content.
- **Verified** — confirmed from current git objects/source during this reconstruction.
- **Claimed** — documented by a handoff/gate report; not independently rerun here.

## 1. Executive decision

Preserved functional integration baseline:

```text
3bf452c047c693cdff32474c97a4e0e9e70b7ba1
integration/bot10-visual-overhaul
feat(integration): port visual overhaul onto milestone-1 baseline
```

It contains Milestone 1, the 242-structure BodyParts3D skeletal catalog, the challenge engine, progress persistence,
lesson flow, and the Bot10 visual integration. It does **not** contain the Kilo ASCII Magic Start screen, the partial
muscular chapter, Bot1 muscle data, Bot2 muscle meshes, Bot4 muscular rendering, Bot8 effects, Bot9 cache/benchmarks,
or a working M2 vertical slice.

Current gate: **STOP**.

- `262c21add68e4dfc63b34bc865f3e10854b877bc` is **REJECTED** by Bot6 as the M2 baseline prerequisite.
- `96a2fdd18959c9b04dd6e4bfc8900470efec57b6` is rejected as intermediate and technically superseded.
- `bac619ee00c5ce4b72419a756d9b69e23cee0d45` is the known-good Start-screen/M1 prerequisite, but is not an approved
  M2 baseline containing muscular work.
- No corrected SHA has been approved. No M2 implementation should begin until Kilo corrects or withdraws the partial
  chapter and Bot6 issues a fresh explicit `APPROVE` naming an exact SHA.

## 2. Baseline candidates

| SHA | Status vs `3bf452c` | Verdict |
|---|---|---|
| `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` | Baseline itself | Preserved functional integration baseline of record. Lacks current Start screen and M2 work. |
| `96a2fdd18959c9b04dd6e4bfc8900470efec57b6` | Descendant; 40 commits after baseline; 9 commits behind Kilo HEAD | Rejected M2 baseline. First ASCII integration only: classic-script loader, 8×3 scene layout, invalid `edge-orbit` ID. |
| `bac619ee00c5ce4b72419a756d9b69e23cee0d45` | Side branch | Known-good Start-screen/M1 prerequisite. Typecheck/build reported passing; not an approved M2 baseline. |
| `6478e0531cbc202557733178a6e418c32973288c` | Side branch | Partial muscular chapter only; enabled but unreachable, empty `structureIds`. |
| `262c21add68e4dfc63b34bc865f3e10854b877bc` | Current Kilo HEAD, descendant of baseline | Start screen good; M2 chapter defective. Bot6 **REJECT**. |
| Corrected future SHA | Not present | Required before role worktrees or implementation. |

`3bf452c` is contained only by `integration/bot10-visual-overhaul` and the Kilo lineage.

## 3. Chronological reconstruction

### 3.1 Initial prototype and anatomy foundation — 2026-11-20

**Ancestor-integrated and source-verified.**

| Commit | Evidence | Classification |
|---|---|---|
| `f0ac5f5ca93aa34b1ab496be0f2c89b64b7c544e` | Initial React/Vite prototype: `src/App.tsx`, `Viewport.tsx`, `data/anatomy.ts`, styles, config. | Ancestor-integrated |
| `43bec82206dd726279fdd065895d7369d2232317` | Reprioritized `BACKLOG.md`. | Ancestor-integrated |
| `0d1de0a3d2bb52268b15d5fe6c8390bf8b4a96b5` | Segmented BodyParts3D skull via OBJ meshes and attribution. | Ancestor-integrated |
| `6b55624433b471f269754c7bbc62e7320b6bf4c8` | Hardened model loading. | Ancestor-integrated |
| `eac813b71bdfb625773b4b17f8714ca556d33c54` | Stable anatomy identity catalog; `tests/anatomy-identity.spec.ts`. | Ancestor-integrated |
| `f9b9f5889437a870d15626a1b3174a875920e755` | Interaction controls and interaction tests. | Ancestor-integrated |
| `6fd33872e72219d000ca9a56517ffc793ef7762b` | Anatomy exploration redesign. | Ancestor-integrated |
| `cfaf36263d2d0680ab73034a6af87229bccbff01` | Obsidian Atrium visual pass. | Ancestor-integrated |
| `6b59d770cf2b442d19102e0328956002145b6481` | Catalog/viewport lifecycle hardening; `disposeModelResources.ts`; mesh-resource tests. | Ancestor-integrated |
| `991a56c08ff5b1576989f911c0e9ae3b4f8fe5ac` | Enforced catalog-wide external-ID uniqueness. | Ancestor-integrated |
| `ac2dd7a53ed3145113a3fbf46b3ac8d8d1f575f7` | Shared texture disposal fix. | Ancestor-integrated |
| `6a67e72152341ddfd3397ba04aca64495c566dfd` | Accurate opacity labelling. | Ancestor-integrated |

### 3.2 242-structure skeletal model and skull challenge — 2026-11-21

**Ancestor-integrated and source-verified.**

| Commit | Evidence | Classification |
|---|---|---|
| `72f8fde8849d6f55866eab009520415deb54f255` | Replaced OBJ skull assets with `public/assets/anatomy/bodyparts3d/skeleton-3.0/**`; added `src/data/skeleton-structures.json`, manifest, TSV, licenses, and catalog updates. | Ancestor-integrated |
| `d961f43f4b259494dfd9f7419f0ff82571b24c7e` | Corrected coverage claims. | Ancestor-integrated |
| `2cd386d1dae7e2e51a5a67ab0b3ca3d1a1f3aa1b` | Skull hierarchy in atlas. | Ancestor-integrated |
| `effc8fe1251da948e3c90f6509754258bd44571a` | Added `SkullChallenge.tsx`, `OnScreenKeyboard.tsx`, `skullChallenge.ts`, challenge tests. | Ancestor-integrated |

Verified baseline anatomy facts:

- `src/data/skeleton-structures.json` contains **242** structures.
- `public/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb`:
  - size `5,221,116` bytes;
  - SHA-256 `c68b05d97d70c4d33363bf71d9885c191eb25f61a82dbba935a726ddd8e60ac8`.
- Provenance: BodyParts3D 3.0 (`20110915`), CC BY-SA 2.1 Japan, OrganUI-derived GLB, about `277,000` triangles after
  reduction.
- License/attribution files are present under `public/assets/anatomy/bodyparts3d/skeleton-3.0/`.
- `src/data/skullChallenge.ts` has 3 stages, 14 targets, and a runtime assertion that the mapped structures are exactly
  the 22 cranial/facial catalog structures. Paired meshes share one answer target.

### 3.3 Navigation fixes and source-grounded skull references — 2026-11-22 to 2026-11-23

**Ancestor-integrated.**

Key commits:

- `06e2d49` — preserved interrupted agent work.
- `adceb5d` — repaired title/chapter navigation.
- `f10ea00` — stabilized navigation with locked chapters.
- `b338eae8317ec4fbbd5dfab0cef586f30771aa6f` — source-grounded skull references.
- `e9f8fcd65208305ab11c82482766e992d748177f` — cranial bone references.
- `dde57f8aa9e7b753630f0356416cd608c1d2cdc3` — facial bone references.
- `533da45eb168b6df031697df6bda310a6e4d95c9` — merged cranial references.
- `a4672fbc0b006ac8b9b45c83fc3bcd28e8cb2c33` — merged source-grounded skull coverage.

These are ancestors of `3bf452c`.

### 3.4 Milestone 1 integration — 2026-11-24

**Ancestor-integrated and source-verified.**

| Commit | Evidence | Classification |
|---|---|---|
| `e3a98a881cf8a75f895373f78f6a6db8796610bc` | Added `src/challengeEngine.ts`, `src/progress.ts`, `LessonView.tsx`, `StructureFeedback`, `learningContent.ts`, M1 tests, and `MILESTONE-1-HANDOFF.md`. 21 files, 4,293 insertions. | Ancestor-integrated |
| `e63c4946f93bad8d9b342ef15b0b6aa5945dcac0` | Merged M1 foundation into `master`. | Ancestor-integrated |
| `b0b83567c64f78142b9f8db5daec10095882e3c6` | Raised smoke catalog timeout to 90 s. Local `master` still points here. | Ancestor-integrated |

Source-verified M1 contracts at `3bf452c`:

- `src/progress.ts`
  - storage key `an-atomized-progress`;
  - canonical accuracy `0–1`;
  - guarded legacy percent migration only with explicit marker or corroborating `correct`/`total`;
  - malformed sibling records prevent raw storage rewrite;
  - migration is idempotent via canonical schema marker;
  - `durationMs` is total elapsed session time.
- `src/challengeEngine.ts`
  - exports `normalizeAnatomyAnswer`, `validateAnatomyAnswer`, `createChallengeSession`, `processChallengeAnswer`,
    `completeChallengeSession`, `computeLessonStatusFromAccuracy`, `updateStructureMastery`;
  - accuracy is `correct / total`;
  - out-of-range persisted accuracy is not silently reinterpreted.
- `src/App.tsx`
  - one primary `Start` action;
  - direct skull route `Atlas → Start → Chapter One → Skull → Skull Challenge`;
  - `openLesson()` sends `skull` directly to `phase: 'challenge'`;
  - `<SkullChallenge autoStart>` is rendered for the skull lesson.
- Tests: 73 `test(...)` declarations are present across the baseline specs.

M1 handoff claims:

- typecheck/build pass;
- isolated Playwright suite 73/73 on port `4174`;
- Bot6 `APPROVED` after fixes.

Those are documented claims; they were not rerun during this reconstruction. Test source count was verified.

### 3.5 Bot10 visual integration and baseline formation — 2026-11-24

**Baseline commit; several originals are content-integrated only.**

Integrated commits in `3bf452c` history:

| Commit | Role |
|---|---|
| `82a4c9fed085cdcb0ac8bb7d9b058d701bf95c7c` | Bot2 original visual asset pack, integrated under this new SHA. |
| `8b1bb6fd6f848b7aac4216e6ecf5cb02034b12ed` | Bot7 curriculum identity assets. |
| `427fc63a30c6911b009e904d2eb2fecbed793e97` | Completion seal, progression track, curriculum handoff. |
| `51337e16ba054922147ccaead8e7f48bf658b010` | Bot4 cinematic scan viewport equivalent. |
| `a0850752e05236ac5a38181e1f6febd0d7a0b9a7` | Bot3 Learn-phase intro equivalent. |
| `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` | Final additive integration onto M1. |

Originals that are **not** ancestors but whose relevant paths are byte-equivalent to the integrated versions:

| Original side SHA | Integrated equivalent | Verified path equality |
|---|---|---|
| `3f88282f38c600be7ae8d2749a509b09e52afe46` | `82a4c9f` | `public/assets/visual/**` |
| `1637e5c76031db5cba1e92e377541d17828e9016` | `8b1bb6f` | `public/assets/curriculum/**` |
| `115986f6815b7a22e4e8b788c40a05db020b060c` | `427fc63` | `public/assets/curriculum/**` |
| `03ad80a6e7b1617cefa2ebb268b6ba0bf0e5a811` | `51337e1` | `Viewport.tsx`, `styles.css` |
| `968f6ff11dd00dcfbe0fb7788f2061b3227c1266` | `a085075` | `LessonView.tsx` |

Bot10 deliberately excluded:

- broken Kilo `App.tsx`/`SkullChallenge.tsx` from `77332e7`/`95277a7`;
- Bot3 learn-first commits `cd38465f98738ee622d34370342e5da8d5e2f103` and
  `968f6ff11dd00dcfbe0fb7788f2061b3227c1266`;
- Bot9 uncommitted persistence copies;
- untracked `src/visual-profiles.ts`.

Documented verification:

- typecheck/build pass;
- settled E2E `70 passed / 3 failed`, with the three smoke failures passing `3/3` on targeted rerun;
- combined result covers all 73 tests;
- live browser navigation/interaction worked.

Documented visual acceptance:

- **Failed**. Estimated ASTRAL CHAIN fidelity `3/10`.
- Method was OCR, pixel statistics, live DOM/CSS inspection, and shipped-asset wiring; explicitly not direct human-eye
  image review.
- Most curriculum/HUD SVG assets were shipped but not visibly wired.
- Title, chapters, learn, practice, and completion remained largely old/generic.

Build/test success therefore did **not** establish visual fidelity.

### 3.6 Kilo UI lineage after baseline — 2026-11-24

**Side-only.**

Kilo’s branch progressed through many UI commits after `3bf452c`. Representative commits:

| Commit | Meaning |
|---|---|
| `f22ef8933aa282b44ee4e920eeb0095c3900dc53` | Routed skull lessons through `LessonView`. |
| `a77caa625107d7f9d86d9aab6d556ac3f9317fd6` | Restored `SkullChallenge` after Learn phase. |
| `4820cb5b468318dbc9e642b05de1e9aa67d23572` | ASTRAL CHAIN design system. |
| `1b74d68a09cf54f10c07a3818f6c0ded977a90ea` | Title/chapter component redesign. |
| `61acc54cd3a68bfa4c7bb2af85bb56aadd0587ce` | Seven-screen redesign pass. |
| `fd4952ec42a6613adad295564e37ae2efdc72d38` | Screenshots for redesign. |
| `eab01cf235ba877134857c8226921bba50b54725` | Desktop/mobile screenshots. |
| `79ba87d40b314ce48d94f1cc41749a64aa20d676` | Black skeletal identification redesign, white key highlight. |
| `d893293deb910b6484e4e0ee17be3b80448a4dba` | Top/bottom challenge layout. |
| Many `32cc964`–`2db46d0` commits | Keyboard positioning, transparency, skull rotation, and control fixes. |

Broken or rejected UI work:

| Commit | Status |
|---|---|
| `2f56651b37808586929f79cf2e0b133be3c410a4` | First ASCII art attempt. |
| `54be83240ea922e643f69ed673627e8066c8f84b` | Reverted that attempt. |
| `3ad4e842dbe2570553cb358301127f490c03c26c` | Cycling ASCII panel. |
| `90dd86dff1a5f1ab241286a70c0f70e3bf1133d1` | Panel styling fix. |
| `6eb9c7ed9e461c2e50738b01be66d392f719de5d` | Transparent canvas/pain ASCII tweak. |
| `3ba7b2513b71ce394f02b3eb2aa6d26abcd53f65` | Removed the panel entirely. |

Earlier Kilo `SkullChallenge.tsx` states from `77332e7`/`95277a7` had 22 TypeScript diagnostics, including `TS1382`
and `TS17008` unclosed JSX. `StartScreen.tsx` became orphaned, and the `view === 'skull-challenge'` path was dead.
Bot10 correctly declined to import that code.

### 3.7 ASCII Magic integration chain

**Side-only; source-verified at `bac619ee` and `262c21a`.**

| Commit | Full SHA | Change |
|---|---|---|
| `96a2fdd` | `96a2fdd18959c9b04dd6e4bfc8900470efec57b6` | First integration: `App.tsx`, `ascii-art.d.ts`, `AsciiScene.tsx`, `styles.css`. |
| `2ea6a22` | `2ea6a2287d3ee217cc7b08c3c1a32d75e04f6ad9` | Loaded `ascii.js` as ESM; added size attribute. |
| `8dd01d3` | `8dd01d3c7f08157accf9b055027f42ce4dcfed57` | One animation per scene; all 22 represented. |
| `1d098c6` | `1d098c6b0512465bf264fb5594e537b9bc5ef4bb` | Remount key to prevent flashing. |
| `4177e49` | `4177e49d721111f795dfada619accc550d3a9cf3` | Replaced invalid `edge-orbit` with `orbital-gravity`. |
| `1068ab7` | `1068ab79452339df96b499ba530c86c4d89a7f81` | Larger landscape animations. |
| `3c72532` | `3c7253204cb1558125852e788571d091df818bfd` | Preceding key-style step. |
| `bac619ee` | `bac619ee00c5ce4b72419a756d9b69e23cee0d45` | Final stylized white key font CSS. |

At `bac619ee` and `262c21a`, `src/components/AsciiScene.tsx` contains exactly **22 unique** `primary` piece IDs:

```text
ring-shadow-closeup, liquid-chrome, matrix-rain, world-map-pings,
wireframe-city, torus-knot, rotating-cube, orbital-gravity,
holo-grid-sphere, gyroscope-rings, tesseract, double-helix,
jellyfish, heart-3d, heart-blood-flow, lungs-breathing,
mitosis-stages, candlestick-chart, cpu-cores, histogram,
network-traffic, magnet-field-lines
```

Verified source behavior:

- `ascii.js` is injected as `type="module"`.
- one `<ascii-art>` is rendered per scene;
- `key={scene.primary}` forces remount;
- cycle interval is 5,000 ms with a 600 ms fade;
- reduced-motion handling is present in source.

At `262c21a`, the title screen is inline in `App.tsx`:

- `:256-261` — `handleChapterSelect`;
- `:262-267` — direct skeletal phase selection;
- `:284` — single `aria-label="Start"` button, visible `Initialize_`;
- `:294` — `<AsciiScene />`;
- `:316` — hardcoded `Chapter 1 — Skeleton` heading;
- `:345-349` — `SkullChallenge` with `autoStart` only for `lesson.id === 'skull'`.

Bot6’s gate report claims all 22 remote piece modules returned HTTP 200 with valid `meta.name`; that remote check was
not rerun during this reconstruction.

### 3.8 Partial M2 chapter and current Kilo HEAD

**Side-only and rejected.**

| Commit | Full SHA | Change |
|---|---|---|
| `6478e05` | `6478e0531cbc202557733178a6e418c32973288c` | Added `chapter2Lessons` (`muscle-upper`, `muscle-lower`, `muscle-core`) with empty `structureIds`; unlocked chapter 2 in `ChapterGrid`; added seven one-off patch scripts. |
| `262c21a` | `262c21add68e4dfc63b34bc865f3e10854b877bc` | Added `KILO-HANDOFF.md` only. |

Blocking source-verified defects at `262c21a`:

1. `ChapterGrid.tsx:38` enables chapter 2 and `:44-46` calls `onChapterSelect(2)`.
2. `App.tsx:256-260` handles only `id === 1`, so chapter 2 is unreachable.
3. `App.tsx:105-125` defines muscle lessons with empty `structureIds`.
4. Those lessons fall back to skull anatomy in `LessonView.tsx`.
5. `tests/ui-audit.spec.ts:26-31` still expects Muscular System to be disabled.
6. `ChapterGrid.tsx:33` still says only Chapter 1 is available.
7. `App.tsx:316` labels every lesson grid `Chapter 1 — Skeleton`.
8. `KILO-HANDOFF.md` reports stale HEAD `6478e05`, claims chapter-2 routing was updated, claims migration is missing,
   and ends with literal `PYEOF` / `Write-Host "Written"` residue.
9. `6478e05` added `scripts/fix2.cjs`, `fix3.cjs`, `fix4.cjs`, `fix5.cjs`, `patch.cjs`, `patch.js`, `patch.py` as
   one-off rewrite debt.

The direct skull path remains intact, but non-skull skeletal IDs enter challenge phase without a dedicated renderer.

## 4. Side-branch and dirty contributions

### 4.1 Side-only refs

| Contribution | Ref/SHA | Status vs `3bf452c` |
|---|---|---|
| Bot2 visual pack original | `3f88282f38c600be7ae8d2749a509b09e52afe46` | Not ancestor; content-integrated via `82a4c9f`. |
| Bot7 curriculum originals | `1637e5c76031db5cba1e92e377541d17828e9016`, `115986f6815b7a22e4e8b788c40a05db020b060c` | Not ancestors; content-integrated via `8b1bb6f`/`427fc63`. |
| Bot4 scan viewer original | `03ad80a6e7b1617cefa2ebb268b6ba0bf0e5a811` | Not ancestor; content-integrated via `51337e1`. |
| Bot3 Learn intro original | `968f6ff11dd00dcfbe0fb7788f2061b3227c1266` | Not ancestor; content-integrated via `a085075`. |
| Bot3 learn-first route | `cd38465f98738ee622d34370342e5da8d5e2f103` | Side-only; explicitly excluded. |
| Bot4 muscular viewer | `e3c1b48fca7db5f4a569cb45ca77b77667e33c71` | Side-only. |
| Bot8 effects | `df7912b78ab40a6be3ced86ab99310cda8e7d4da`, `6cb3fa8e8a15e81ef0dbfad2c8e10374af39edda` | Side-only. |
| Bot9 performance/cache | `2a611815d8177a9fef591dd231e1310f540bce36`; worktree HEAD `167c5759173fa8fcf14b659ae7d4d6fa1816efd2` | Side-only. |
| Misnamed M2 catalog branch | `692876b82360a5e88b9887f4c5f04ae1b5b4f8df` | Side-only; contains old M1 work, not a new muscle catalog. |
| Kilo UI/ASCII/M2 lineage | `96a2fdd` → `bac619ee` → `6478e05` → `262c21a` | Side-only; current HEAD rejected. |
| Stashes | `ea8e2adaa1eb79ac29b22139f3aab4dae336c972`, `e3ec2606a3e2d3026d3cd7bed3ece91990a60695` | Side-only; not ancestors. |

### 4.2 Untracked/dirty work

Do not treat any of these as integrated:

- MAIN checkout `An-Atomized` @ `8f3ffbe2d9c9eacabe8cebee56d0e473d28d9699`: large preserved dirty state, including
  modified `App.tsx`, `ChapterGrid.tsx`, `SkullChallenge.tsx`, `Viewport.tsx`, `styles.css`, untracked handoff docs,
  and staged `src/visual-profiles.ts`.
- `challenge-engine-worktree` @ `a4672fb`: gutted tree with deleted baseline files and untracked engine/test files.
- `catalog-registry`, `learning-experience`, `milestone-1-usability`, `primary-merge-m1`, `qa-m2-muscular`,
  `visual-astral-overhaul`, `bot4-visual-overhaul`, `bot8-effects`, `bot9-performance`, and
  `integration-p0b-milestone1`: each retains worktree-local changes.
- Bot10 integration worktree: no tracked modifications; only untracked handoff/review artifacts and
  `scripts/make-contact-sheet.ps1`.
- Kilo worktree @ `262c21a`: clean.
- Kilo pool worktrees at `9db64009c99caebdfb90c9c835894c6cef10efb8`: clean/detached.

`src/visual-profiles.ts` now imports `three`; older notes saying the import was missing are stale. It still has no
consumer and is not integrated.

## 5. M2 planning and anatomical scope

Planning artifacts are untracked files in the Bot10 worktree. Current M2 status:

- `M2-PLAN.md`: contract authoring; Bot6 baseline gate failed for current Kilo HEAD; no M2 implementation started.
- `M2-BASELINE-VERDICT.md`: authority for Gate 0; rejects `262c21a` and `96a2fdd`.
- `M2-OWNERSHIP.md`: acknowledgement checklist is unchecked.
- `M2-CONTRACTS.md`, `M2-DEPENDENCIES.md`, `M2-ACCEPTANCE.md`: proposed, pending owner acknowledgement.
- No `M2-FINAL-QA.md` exists.

Anatomy verification is complete for scope, not implementation:

- 13 paired muscles with distinct FMA left/right identities.
- Legitimate selectable subdivision candidates only for pectoralis major heads, deltoid parts, trapezius parts, biceps
  brachii heads, and triceps brachii heads.
- No selectable rectus “six-pack”, serratus digitations, latissimus fiber regions, aponeuroses, ligaments, tendinous
  structures, aliases, or lesson groupings.
- A subdivision becomes selectable only with an independent mesh/node and Bot1 registration.

Handoff inventory:

- 9 of 10 named handoff documents were found.
- `BOT5-HANDOFF.md` was not found under either search root; do not fabricate it.
- `BOT7-HANDOFF.md` was found in `curriculum-assets-bot7`; earlier “missing” notes are stale.
- `KILO-HANDOFF.md`, `BOT1-HANDOFF.md`, `BOT2-HANDOFF.md`, `BOT3-HANDOFF.md`, `BOT6-HANDOFF.md`,
  `BOT8-HANDOFF.md`, and `BOT9-HANDOFF.md` are claims, not proof.

## 6. Build/test success versus functional correctness

| Source | Reported result | What it proves |
|---|---|---|
| M1 handoff | typecheck/build pass; 73/73 isolated tests; Bot6 approved | Source/test declarations verified here; suite result is a document claim. |
| Bot10 report | typecheck/build pass; 70/73 settled E2E plus 3/3 targeted rerun | Tests and live navigation worked across authoritative runs. Does not prove visual fidelity. |
| Bot10 visual review | 3/10 fidelity; usability pass | Functional integration usable; requested ASTRAL CHAIN resemblance failed. |
| Bot6 at `bac619ee` | typecheck and build pass | Compilation only. |
| Bot6 at `262c21a` | two no-incremental `tsc` checks pass; E2E not run because port `4173` is reserved | Compilation only; explicitly not functional or visual acceptance. |
| Bot9 side branch | measured performance claims | Apply only to isolated Bot9 work, not to `3bf452c`. |

Passing builds do **not** prove route reachability, Start-screen animation rendering, anatomy truth, progress
compatibility after reload, visual identity, or performance in the current baseline.

## 7. Current gate and supervision handoff

1. Treat `3bf452c047c693cdff32474c97a4e0e9e70b7ba1` as the integration baseline of record.
2. Treat `docs/integration/M2-BASELINE-VERDICT.md` as the Gate 0 authority.
3. Keep `262c21a` rejected. Do not create role worktrees from it.
4. Ask the Kilo owner to correct or withdraw the partial muscular chapter in their own worktree.
5. Collect explicit owner acknowledgement for M2 contracts and ownership.
6. Request a fresh Bot6 verdict naming an exact corrected SHA.
7. Only then create isolated role worktrees and integrate additively in dependency order.
8. Never push, merge into primary `main`/`master`, reset, clean, stash, delete, or repurpose reserved worktrees without
   explicit authorization.
9. Preserve the large dirty states in MAIN and `challenge-engine-worktree` exactly as found.

The precise handoff package is under:

```text
research-inputs/worktrees/bot10-integration\
```

with the master summary at `AN-ATOMIZED-MASTER-HANDOFF.md`, the repository inventory at
`docs/integration/REPOSITORY-WORKTREE-MAP.md`, and the handoff locator at
`docs/integration/HANDOFF-DOCUMENT-INDEX.md`.
