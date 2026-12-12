# PROJECT-STATE.md — AN-ATOMIZED unified application

Prepared: 2026-11-25  
Role: Bot10, Chief Integration Architect  
Status: **Milestone 2 consolidated; authoritative application tree verified and accepted. Milestone 3 not started.**

## 1. Authoritative branch and commit

| Item | Exact value |
|---|---|
| Sole authoritative branch | `development` |
| Authoritative application commit | `225f42b3c098c13f3e3cd467200784dc695fc4b1` |
| Commit parent | `d3a38005551237a913acb52160f0a87d053c6f08` |
| Application tree | `323debbb04fac3e81ba8d1afc98a05b4a3f1d544` |
| Authoritative checkout | `research-inputs/worktrees/development-authoritative` |
| Original Codex foundation | `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` |
| Bot6 consolidation verdict | **ACCEPT** for exact `225f42b3c098c13f3e3cd467200784dc695fc4b1` |
| Verification reused | Bot6 94/94 relevant tests, typecheck, build, asset validation |
| Final gate | Closed by product-owner approval; earlier separate Bot6 artifact waiver remains recorded |

`development` was created directly from the approved integrated commit in a new, clean, dedicated worktree. The product
owner's revised strategy supersedes Bot5's earlier proposed `master` fast-forward. `master`, `main`, remote refs, and
all existing dirty worktrees were left untouched. This file and the other consolidation records are documentation-only
changes on `development`; the application tree remains byte-identical to the accepted commit.

## 2. Completed milestones

### Milestone 1 — completed and preserved

- Direct skeletal identification challenge flow.
- Challenge engine and accepted answer validation.
- Progress persistence and migration contracts.
- On-screen and physical keyboard behavior.
- Structure feedback, learning content, and lesson review/completion.
- 242-structure BodyParts3D skeletal catalog and licensed assets.
- Bot10 visual integration layer retained as historical engineering evidence; the current product visual direction is
  the approved Codex static-title design.

### Milestone 2 — completed and consolidated

- Bot1 verified muscle catalog and visual profiles.
- Bot2 runtime muscular geometry, licensed GLB, manifest, and validation scripts.
- Bot3 sourced muscular curriculum with five lessons.
- Bot4 catalog-driven muscular viewer layer.
- Bot7 aligned curriculum graphics and source attributions.
- Bot8 adapted effects/quality primitives as an API-only, opt-in layer.
- Kilo chapter-2 muscular lesson access, lazy loading, and controlled viewer layer.
- Bot9 measured benchmark harness, raw runs, report, and API-only canonical cache primitive.
- Bot10 bridges, module-level progress proof, and final integration ledger.
- Product-owner final visual/browser approval at exact integrated SHA.

## 3. Integrated contributions from every worker

| Worker | Contribution in unified application | Integration evidence |
|---|---|---|
| Codex owner | Static skull title (`public/assets/visual/title-skull.webp`), telemetry title shell, one primary Start/Initialize action, direct skeletal identification, black technical-grid UI, upper model/lower keyboard structure | Foundation `e03d321`; unchanged title asset blob `d72ffaab1b27e9cd34203c330a9639d7521303df`; `src/App.tsx`, `src/styles.css` |
| Bot1 | 13 verified muscle groups × left/right = 26 selectable parent IDs, zero subdivisions, visual profiles | `src/data/muscleIds.ts`, `src/data/muscleAnatomy.ts`, `src/visual-profiles.ts`, catalog tests |
| Bot2 | Runtime muscular GLB, manifest, mesh associations, license and attribution, validation/build scripts | `public/assets/anatomy/muscular/**`, `scripts/build-muscular-assets.mjs`, `scripts/validate-muscular-assets.mjs` |
| Bot3 | Five sourced muscular lessons with sourced concepts/facts and lesson IDs | `src/data/muscularCurriculum.ts`, `tests/muscular-curriculum.spec.ts` |
| Bot4 | Additive catalog-driven viewer layer and loader contract | `src/components/LayeredViewport.tsx`, `tests/bot4-viewer-loader.spec.ts` |
| Bot5 | Workforce foundation coordination, conflict map, consolidation plan, and read-only inventory | `docs/integration/BOT5-*.md`, `CONSOLIDATION-PLAN.md`, `BOT5-CONSOLIDATION-INVENTORY.md` |
| Bot6 | Gate 0 foundation approval, failure classification, final owner-approved gate, consolidation ACCEPT | `M2-BASELINE-VERDICT-CODEX.md`, `BOT6-FAILURE-CLASSIFICATION.md`, `BOT6-CONSOLIDATION-VERDICT.md` |
| Bot7 | Aligned curriculum graphics, chapter/category assets, source handoff | `public/assets/curriculum/**`, `MUSCULAR_GRAPHICS_HANDOFF.md` |
| Bot8 | Adapted effects and quality primitives without browser-server coupling | `src/effects/**`, `tests/effects-adaptation.spec.ts`, `BOT8-HANDOFF.md` |
| Bot9 | Performance measurement harness, five-run baseline/candidate evidence, API-only cache primitive | `scripts/measure-performance.mjs`, `scripts/compare-m2-performance.mjs`, `measurements/**`, `src/utils/canonicalAssetCache.ts` |
| Kilo | Chapter-2 muscular lesson list/view, lazy loading, controlled layer state | `src/components/MuscularLessonList.tsx`, `MuscularLessonView.tsx`, `tests/kilo-consumer.spec.ts` |
| Bot10 | Integration bridges, mesh wiring, progress proof, handoff ledgers, unified consolidation | Commits `b1246cf`, `9eb6271`, `10ecedc`, and this documentation package |

Rejected, superseded, duplicate, or dirty historical implementations were not merged. See
`docs/integration/HISTORICAL-BRANCH-REGISTRY.md` and `docs/integration/CONSOLIDATION-PLAN.md`.

## 4. Current application architecture

- **Stack:** React 18, TypeScript, Vite 6, Three.js / React Three Fiber / drei, Zustand, Framer Motion, lucide-react.
- **Entry:** `src/main.tsx` mounts `src/App.tsx` with `React.StrictMode`.
- **Navigation:** local `useState<View>` in `App.tsx`; no router shell and no Atlas/dashboard navigation.
- **Views:** title → chapter grid → chapter lessons/direct challenge; chapter 2 → muscular lesson list → muscular lesson view.
- **Lazy boundaries:** `SkullChallenge`, `MuscularLessonList`, and `MuscularLessonView` are lazy-loaded. Three.js and curriculum-heavy paths stay out of the title entry bundle.
- **Skeletal path:** `src/data/skeletalLessons.ts` defines eight lessons: `skull`, `spine`, `ribs`, `arms`, `legs`, `pelvis`, `hands`, `feet`. `SkullChallenge.tsx` drives direct identification, keyboard input, feedback, and completion.
- **Muscular path:** `src/data/muscularCurriculum.ts` defines `muscular-intro`, `muscular-upper-torso`, `muscular-rotator-cuff`, `muscular-arm`, and `muscular-abdominal-wall`.
- **Viewer:** `Viewport.tsx` and `LayeredViewport.tsx` provide skeletal and muscular rendering; Bot8 effects are opt-in APIs, not forced mount behavior.
- **Progress/challenge:** `src/progress.ts` and `src/challengeEngine.ts` retain canonical 0–1 accuracy, migration rules, storage key, attempt semantics, and lesson review behavior.
- **Feedback:** `StructureFeedback.tsx` provides accepted educational feedback after incorrect answers. Bot5 classification `APPROVED-AS-IS` confirms this is approved behavior, not a prohibited cue; `First letter` is a pre-submission hint outside the post-incorrect feedback block.
- **Assets:** all runtime assets are local under `public/assets/**`; no file is loaded from another worktree.
- **Scripts:** muscular asset build/validation, Bot9 measurement/compare, screenshot capture, and scoped Playwright configs.

## 5. Anatomy and asset coverage

| Area | Coverage |
|---|---|
| Skeletal catalog | 242 selectable BodyParts3D structures with FMA/external IDs and attribution |
| Skeletal lessons | 8 lessons in `src/data/skeletalLessons.ts` |
| Verified muscle groups | 13: pectoralis major, latissimus dorsi, deltoid, trapezius, supraspinatus, infraspinatus, teres minor, subscapularis, serratus anterior, biceps brachii, triceps brachii, rectus abdominis, external oblique |
| Selectable muscle identities | 26 parent IDs = 13 groups × left/right; 0 selectable subdivisions |
| Rotator cuff scope | supraspinatus, infraspinatus, teres minor, subscapularis only |
| Muscular lessons | 5 sourced lessons |
| Runtime muscular GLB | `public/assets/anatomy/muscular/muscular.glb`; 21,973,952 bytes; SHA-256 `41a1fc31c14101c5ffb03a7927c9fdc021686208b681bddb64c84ca72c305f10` |
| GLB geometry | 26 mesh nodes, 304,936 triangles |
| Asset validation | 26/26 structure coverage, 0 skeleton ID collisions |
| Curriculum graphics | 57 SVG/diagram assets under `public/assets/curriculum/**` with handoff and source attribution |
| Licensing | BodyParts3D attribution; Z Anatomy / CC BY-SA 4.0 muscular attribution; title asset CC BY-SA 2.1 JP attribution |

## 6. Verification evidence

| Evidence | Result |
|---|---|
| Bot6 consolidation verdict | **ACCEPT** for exact `225f42b3c098c13f3e3cd467200784dc695fc4b1` |
| Bot6 relevant tests | 94 / 94 passed |
| Product-owner browser review | “all approved” at `http://127.0.0.1:4186/` for exact `225f42b` |
| Bot10 `npm run typecheck` | Exit 0 |
| Bot10 `npm run build` | Exit 0; 2193 modules transformed; pre-existing chunk-size warning only |
| Bot10 `npm run validate:muscular-assets` | Exit 0; 26/26; GLB SHA and triangle/mesh counts verified |
| Bot1 catalog config | 24 passed |
| Bot3 curriculum config | 9 passed |
| Bot4 viewer config | 6 passed |
| Bot8 effects config | 7 passed |
| Progress module config | 9 passed |
| Kilo consumer config | 12 passed |
| Bot9 cache config | 5 passed |
| Application tree identity | 0 differences between consolidated checkout and accepted `225f42b` across `src`, `public`, package files, scripts, tests, configs, and tsconfigs |
| Local runtime assets | All required title, skeletal, muscular, and curriculum assets present under `public/assets/**` in the consolidated checkout |

Bot9 harness SHA-256 recorded in all raw runs:
`f6f6635822633f9da6da1059a30573e3972474fd7ff53773d0d674edd2dbc0c9`.

## 7. Remaining technical debt and owner-approved limitations

- **D46:** Title JS transferred bytes are 300,608 vs 269,714 baseline (+11.45%, over the +5% budget). Disclosed and
  owner-approved.
- **D47:** Heap growth across remount cycles is 79,028,508 B vs 1,563,820 B baseline; noisy and owner-approved.
- **D48:** Warm-reload muscular GLB response count is 1 against budget 0. SPA remount duplicates are 0 and pass. The
  API-only `canonicalAssetCache.ts` is not runtime-wired; no runtime fix is claimed.
- **NO-CLAIM:** Muscular ready timing delta is not comparable because baseline values are `null`/`unavailable`, never
  zero. P1 lifecycle is not decidable from counters. No standalone p95 improvement claim is made despite the measured
  candidate p95 of 16.7 ms vs baseline 50.1 ms.
- **Historical full-suite specs:** Some frozen/default Playwright specs target obsolete Atlas/Progress/navigation
  selectors. They are classified historical evidence and are not authoritative for the current Codex static-title flow.
- **Bundle warning:** Vite's chunk-size warning is pre-existing and accepted; Three.js remains outside the title entry.
- **Remote refs:** `origin/main` is unrelated and `origin/master` is stale. No push or remote reconciliation is authorized.
- **Historical branches/worktrees:** Preserved, including protected dirty states. They are evidence only.
- **Milestone 3:** Not started and not authorized by this consolidation.

## 8. Future development rules

1. `development` is the sole authoritative foundation. Start all future worker branches from its current tip.
2. Use isolated, named worktrees for every worker; no direct commits to `development`.
3. Submit scoped, reviewed patches; do not wholesale-merge historical branches or copy dirty worktrees.
4. Preserve the Codex static-title design, one primary Start action, direct skeletal identification, all eight skeletal
   lessons, all five muscular lessons, 26 muscle identities, licensed assets, source attribution, progress/challenge
   contracts, physical/on-screen keyboard behavior, and accepted educational feedback.
5. Do not restore `AsciiScene.tsx`, StartScreen, Atlas/dashboard shell, obsolete navigation, progress browser surface,
   or a styles.css title/layout rewrite without explicit product-owner authorization.
6. Ports `4185+` only; `4173` remains reserved. Module-level Playwright configs must not add `webServer`, `baseURL`,
   port, or URL coupling.
7. Serialize browser-heavy work; use one Playwright worker; close browsers and temporary servers after verification.
8. No remote push, force-update, reset, clean, stash, branch deletion, worktree removal, or destructive Git operation
   without explicit authorization.
9. Bot6 remains the independent QA gate for future changes; Bot5 coordinates workforce/scoped reviews.
10. No Milestone 3 work starts until separately authorized.

## 9. Launch the unified application

Directory:

```text
research-inputs/worktrees/development-authoritative
```

Command:

```powershell
cd "research-inputs/worktrees/development-authoritative"
npm run dev -- --host 127.0.0.1 --port 4186 --strictPort
```

Open:

```text
http://127.0.0.1:4186/
```

Port `4186` is an isolated local verification port. Do not use `4173`.
