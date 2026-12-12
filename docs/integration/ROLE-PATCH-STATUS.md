# Role patch status — dependency-ordered integration artifacts

Prepared: 2026-11-25  
Role: Bot10 Chief Integration Architect  
Status: **COMPLETE — all accepted role patches and Bot10 bridges/proof applied; product owner granted final approval and explicitly waived a separate final-gate artifact. Bot6 consolidation ACCEPT is recorded in `BOT6-CONSOLIDATION-VERDICT.md`; authoritative branch is `development`.**

Approved foundation: `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`  
Bot6 Gate 0 approval: `M2-BASELINE-VERDICT-CODEX.md`  
Integration candidate worktree: `foundation-bot10-integration-e03d321`, HEAD `225f42b3c098c13f3e3cd467200784dc695fc4b1`  
Mandatory order: Bot1 → Bot2 → Bot3 → Bot4 → Bot7 → Bot8 → Kilo → Bot9 → Bot6.

## 1. Patch ledger

| Order | Role | Source SHA | Destination SHA | Review state | Integration state |
|---:|---|---|---|---|---|
| 1 | Bot1 | `b378ced3dbca8468a1dad6896e224066924d4bf8` | `3b8fccd1d22ffafbd048bbebb3ce9a4e048319d4` | **ACCEPT — ready for Bot2** | Applied by cherry-pick |
| 2 | Bot2 | `9ffb13607e32581fe1427928e6b367f89f792d14` | `73fcd34e2d3c685ccae2ec772a5b423c8dc5aeff` | **ACCEPT — ready for Bot3** | Applied by cherry-pick |
| — | Bot10 bridge | — | `b1246cf6b71dc80b37ff8ec58102782e43c8d4f7` | Bot10 integration change | Applied |
| — | Bot10 progress proof | — | `9eb6271a1cebf60b92a6d93a6e6bef9e5e3e319f` | Bot10 integration change | Applied |
| 3 | Bot3 | `826e968bd40c36395c13fa1926ae4c0e1c43d8cd` | `d9e18aa166e83caa2744e9578fcf266f204b26cd` | **ACCEPT — ready for Bot4** | Applied by cherry-pick |
| 4 | Bot4 | `4f6c935de7c5fd288d7049d274178bcc768a69ea` | `c79113c2740ca2f24239a8effa2bb5a790bdadeb` | **ACCEPT — ready for Bot7** | Applied by cherry-pick |
| 5 | Bot7 | `6dfccfe358adebb505c449b72b50b57c82c634d5` | `26d9af2332ec14fa3c1d1ac7c2ce8ddb0470a711`; bridge `10ecedce740ae9432d18ec31eb2158ebbe777f97` | **ACCEPT — ready for Bot8** | Applied by cherry-pick; handoff reconciled by Bot10 bridge |
| 6 | Bot8 | `e03d321..a39f7d8` (`c461d42`, `5b18d0a`, `a39f7d8`) | `9f784cdeb105638e9278afbe8d6e0f89c59abf5a`, `8768c22bd1ba3042837b390f49d33cccef0f750a`, `5cde8c199f38eddfdcd28fcbd79407315e5d1b58` | **ACCEPT — ready for Kilo** | Applied by three cherry-picks |
| 7 | Kilo | `e03d321..a48c594` (`ea6869f`, `a48c594`) | `d04f2fcb2f40ee4a7327a82da24dc4e3d70dcf67`, `d3a38005551237a913acb52160f0a87d053c6f08` | **ACCEPT — ready for Bot9** | Applied by two cherry-picks |
| 8 | Bot9 | `e8f0ce7131c905984ea2909b3fb67b6d63d3a253` (parent `d3a3800`) | `225f42b3c098c13f3e3cd467200784dc695fc4b1` | **ACCEPT** | Applied by cherry-pick; disclosed budget FAILs owner-approved |
| 9 | Bot6 | — | Independent QA | **Final gate CLOSED by owner approval** | Separate Bot6 verdict artifact explicitly waived; `BOT6-FINAL-QA-REQUEST.md` records closure |

## 2. Bot1 artifact detail

**Commit:** `b378ced3dbca8468a1dad6896e224066924d4bf8`  
**Parent:** `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`  
**Branch:** `foundation/bot1/e03d321`  
**Worktree:** `research-inputs/worktrees/foundation-bot1-e03d321`  
**Worktree state after commit:** clean; no merge, push, reset, clean, stash, branch switch, or destructive operation.  
**Applied as:** `3b8fccd1d22ffafbd048bbebb3ce9a4e048319d4` in the integration candidate.

Changed paths:

```text
M src/data/anatomy.ts
A src/data/muscleIds.ts
A src/data/muscleAnatomy.ts
A src/visual-profiles.ts
A docs/anatomy/MUSCLE-ID-REGISTRY.md
A playwright.bot1-catalog.config.ts
A tests/muscular-catalog.spec.ts
A tests/muscular-profiles.spec.ts
```

Owner claims:

- Exactly 13 verified muscles × left/right = 26 selectable parent IDs.
- Side-terminal ID grammar; no provisional, grouping, alias, unpaired, or out-of-scope muscles.
- No selectable subdivisions; candidate heads/fiber regions are descriptive only.
- Rotator cuff limited to supraspinatus, infraspinatus, teres minor, subscapularis.
- Unique side FMA identifiers and reviewed HTTPS provenance.
- 242-structure skeleton catalog unchanged; runtime catalog is skeleton + muscle.
- Pure metadata profiles; no Three.js code, numeric colors, display-name lookup, or self-reference.
- No Codex consumer, title, viewer, CSS, progress, or challenge edits.

Reported verification:

| Command | Reported result |
|---|---|
| `npm ci --no-audit --no-fund` | Succeeded. |
| `npm run typecheck` | Exit 0. |
| `npm run build` | Exit 0; Vite transformed 2181 modules; only pre-existing bundle-size warning. |
| `npx playwright test --config=playwright.bot1-catalog.config.ts` | 21 passed: 10 unchanged skeleton identity tests + 11 scoped muscle catalog/profile tests. No web server; port `4173` untouched. |

Bot10 independently verified commit SHA, parent, branch, clean worktree status, and the exact eight changed paths.
Independent review returned **ACCEPT** with no critical or high findings. The committed
`playwright.bot1-catalog.config.ts` was accepted as a legitimate scoped harness: it uses `testMatch` only for the three
relevant specs, has no `webServer`, and does not touch port `4173`.

D43 (plural `actions` vs frozen singular `action`) was reconciled in the Bot10 bridge commit, not by mutating the Bot1
source branch.

## 2b. Bot2 artifact detail

**Commit:** `9ffb13607e32581fe1427928e6b367f89f792d14`  
**Parent:** `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` (Bot2 consumed Bot1's accepted registry read-only; it did not branch
from Bot1's patch).  
**Branch:** `foundation/bot2/e03d321`  
**Worktree:** `research-inputs/worktrees/foundation-bot2-e03d321`  
**Worktree state after commit:** clean.  
**Applied as:** `73fcd34e2d3c685ccae2ec772a5b423c8dc5aeff` in the integration candidate.

Changed paths:

```text
M package.json
A docs/assets/MUSCULAR-ASSET-MANIFEST.md
A public/assets/anatomy/muscular/UPSTREAM-ATTRIBUTION.md
A public/assets/anatomy/muscular/UPSTREAM-LICENSE.txt
A public/assets/anatomy/muscular/component-nodes.json
A public/assets/anatomy/muscular/manifest.json
A public/assets/anatomy/muscular/muscular.glb
A scripts/build-muscular-assets.mjs
A scripts/validate-muscular-assets.mjs
```

Owner claims:

- 26/26 Bot1 parent identities covered; zero selectable subdivisions; runtime `manifest.json` is populated.
- Z-Anatomy `MuscularSystem100.fbx`, CC BY-SA 4.0, reviewed HTTPS source/license, full attribution and hashes.
- Runtime GLB: 21,973,952 bytes, SHA-256
  `41a1fc31c14101c5ffb03a7927c9fdc021686208b681bddb64c84ca72c305f10`, 26 named nodes, 304,936 triangles.
- Unique `z-anatomy:muscular:<group>:<side>` source IDs with zero BodyParts3D skeleton collisions.
- Documented loader/cache contract: `meshAssociationsById`, URL + `manifest.runtime.sha256` cache key, retryable failed
  loads, `data-muscular-ready=true` only after all visible nodes load, viewer-owned disposal.
- No viewer, Bot1, Codex app/title/skeleton, progress, challenge, or CSS edits.

Reported verification:

| Command | Reported result |
|---|---|
| `npm ci --no-audit --no-fund` | Succeeded. |
| `M2_MUSCLE_SOURCE_FBX=… node scripts/build-muscular-assets.mjs` | Exit 0; deterministic GLB SHA reproduced. |
| `npm run validate:muscular-assets` | PASSED: 26/26 IDs, hashes/bytes, 304,936 triangles, zero skeleton collisions, license checks. |
| `npm run typecheck` | Exit 0. |
| `npm run build` | Exit 0; 2179 modules transformed; pre-existing bundle-size warning only. |

Bot10 independently verified commit SHA, parent, branch, clean status, and exact nine changed paths. Independent review
returned **ACCEPT** with no critical, high, medium, or low findings. The reviewer verified exact Bot1 ID coverage,
manifest fields, unique source/node IDs, zero BodyParts3D collisions, GLB binary structure and 304,936 triangles,
checksums/bytes, CC BY-SA 4.0 provenance against upstream web evidence, and absence of forbidden surface edits. The patch
is ready for Bot3. Reviewer did not execute scripts or browsers under its read-only constraint; producer-reported
validator/typecheck/build results remain owner evidence.

## 2c. Bot10 integration bridge

**Commit:** `b1246cf6b71dc80b37ff8ec58102782e43c8d4f7`  
**Parent:** `73fcd34e2d3c685ccae2ec772a5b423c8dc5aeff`  
**Branch:** `foundation/bot10-integration/e03d321`  
**Worktree:** `research-inputs/worktrees/foundation-bot10-integration-e03d321`  
**Worktree state after commit:** clean.

Changed paths:

```text
A .gitattributes
M docs/anatomy/MUSCLE-ID-REGISTRY.md
M playwright.bot1-catalog.config.ts
M src/data/anatomy.ts
M src/data/muscleAnatomy.ts
M tests/muscular-catalog.spec.ts
A tests/muscular-mesh-associations.spec.ts
```

Purpose:

- Wire all 26 Bot2 runtime meshes into Bot1 `anatomyCatalog.meshAssociationsById`; add optional `nodePath`, `sha256`, and
  `runtimeSha256` to `MeshAssociation` so Bot4 can resolve GLB nodes and key caches by URL + manifest runtime hash.
- Set the 26 muscle records to `assetReadiness: 'available'`, with exactly one mesh association each.
- Reconcile D43 by changing provenance supports from plural `'actions'` to frozen singular `'action'` while leaving the
  `AnatomyStructure.actions` data property unchanged. Add validator mapping and a negative test.
- Add `.gitattributes` pinning `public/assets/anatomy/muscular/UPSTREAM-LICENSE.txt` to LF so Windows
  `core.autocrlf=true` checkouts preserve the reviewed upstream hash.

Bot10 verification in the integration candidate:

| Command | Result |
|---|---|
| `npm ci --no-audit --no-fund` | Exit 0. |
| `npm run typecheck` | Exit 0. |
| `npx playwright test --config=playwright.bot1-catalog.config.ts` | **24 passed**; no web server and no port binding. |
| `npm run validate:muscular-assets` | PASSED after LF checkout fix; 26/26 coverage, 304,936 triangles, zero collisions. |
| `npm run build` | Exit 0; 2182 modules transformed; only pre-existing bundle-size warning. |

An initial validator failure was traced to Git's Windows CRLF conversion (license file 1549 bytes vs reviewed 1514). The
`.gitattributes` pin restored exact LF bytes; no license content or provenance claim was altered.

Destructiveness evidence: Bot1 and Bot2 were applied by `git cherry-pick`, creating two new commits without a branch
merge, remote push, reset, clean, stash, deletion, branch switch, or worktree removal. The bridge was a normal staged
commit. No source role branch or protected worktree was mutated.

## 2d. Bot3 artifact detail

**Commit:** `826e968bd40c36395c13fa1926ae4c0e1c43d8cd`  
**Parent:** `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`  
**Branch:** `foundation/bot3/e03d321`  
**Worktree:** `research-inputs/worktrees/foundation-bot3-e03d321`  
**Worktree state after commit:** clean. Bot10 independently verified SHA, parent, branch, clean status, and exact six
changed paths.

Changed paths:

```text
M src/data/learningContent.ts
A src/data/muscularCurriculum.ts
A src/data/muscularLearningContent.ts
A tests/muscular-curriculum.spec.ts
A playwright.bot3-curriculum.config.ts
A docs/curriculum/MUSCULAR-CURRICULUM-HANDOFF.md
```

Owner claims:

- Five lessons: `muscular-intro`, `muscular-upper-torso`, `muscular-rotator-cuff`, `muscular-arm`,
  `muscular-abdominal-wall`; all `chapterId: 2`, `challengeType: 'identification'`.
- Seven required intro concepts; 26 Bot1 parent IDs; zero subdivisions.
- 30 HTTPS sources, namespaced to avoid bare `S<n>` collisions; 182/182 per-structure facts and 15/15 lesson concepts
  sourced.
- 16/16 diagramRefs exactly match the read-only Bot7 staged manifest; abdominal lesson has no refs and documents the
  presentation gap.
- `getStructureLearningContent` is additive; skeleton curriculum is unchanged.

Reported verification:

| Command | Reported result |
|---|---|
| `npm run typecheck` | Exit 0. |
| `npm run build` | Exit 0; 2181 modules transformed; pre-existing bundle-size warning only. |
| `npx playwright test --config=playwright.bot3-curriculum.config.ts` | 9 passed; no web server or port binding. |

Independent review returned **ACCEPT** with no critical/high/medium findings. The reviewer verified exact SHA/parent/branch/clean
status/six paths, frozen §3.1 interfaces, 30 namespaced HTTPS sources, 26-ID coverage, additive adapter, 16/16 exact Bot7
diagramRefs, no provenance-token mismatch, and a clean `git apply --check` against the integration candidate. Two low findings
were internal-consistency test-hardening opportunities only.

Bot3 was applied as `d9e18aa166e83caa2744e9578fcf266f204b26cd`. Bot10 verification in the integration candidate:

| Command | Result |
|---|---|
| `npm run typecheck` | Exit 0. |
| `npm run build` | Exit 0; 2184 modules transformed; pre-existing bundle-size warning only. |
| `npx playwright test --config=playwright.bot3-curriculum.config.ts` | **9 passed**; no web server or port binding. |
| `npx playwright test --config=playwright.bot1-catalog.config.ts` | **24 passed** after the OneDrive placeholders rehydrated; see environmental note below. |
| `npx playwright test --config=playwright.progress-module.config.ts` | **9 passed**. |
| `npm run validate:muscular-assets` | PASSED: 26/26, 304,936 triangles, zero skeleton collisions. |

Environmental note: during one verification window, 12 baseline specs including `tests/anatomy-identity.spec.ts` were
OneDrive reparse-point placeholders and Playwright silently skipped them, producing a 14-test Bot1-config run. The files
subsequently rehydrated and the same config now runs all 24 tests, including the 10 skeleton identity tests. No baseline
test was edited or deleted. This was an environmental discovery interruption, not a product regression.

## 2e. Bot10 module-level progress proof

**Commit:** `9eb6271a1cebf60b92a6d93a6e6bef9e5e3e319f`  
**Parent:** `b1246cf6b71dc80b37ff8ec58102782e43c8d4f7`  
**Branch:** `foundation/bot10-integration/e03d321`

Changed paths:

```text
A playwright.progress-module.config.ts
A tests/progress-contract-module.spec.ts
```

This is Bot6's option 3 disposition for the 11 unresolved progress contract-coverage failures: keep the frozen browser specs
as historical evidence and add passing module-level proof for the underlying contracts. It covers 0–1 accuracy preservation,
guarded legacy migration, malformed-sibling tolerance, in-app recorded state, reload persistence, perfect-attempt metadata,
invalid JSON safety, and unverifiable legacy accuracy. It does not add a Progress browser surface or change progress semantics.
Nine tests pass with no web server and no port binding.

## 2f. Bot4 artifact detail

**Commit:** `4f6c935de7c5fd288d7049d274178bcc768a69ea`  
**Parent:** `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`  
**Branch:** `foundation/bot4/e03d321`  
**Worktree:** `research-inputs/worktrees/foundation-bot4-e03d321`  
**Worktree state after commit:** clean. Bot10 independently verified SHA, parent, branch, clean status, one-parent commit,
and exact four changed paths.

Changed paths:

```text
A playwright.bot4-viewer.config.ts
M src/components/Viewport.tsx
A src/components/muscularViewer.ts
A tests/bot4-viewer-loader.spec.ts
```

Owner claims and review-verified behavior:

- Catalog-only loader through `anatomyCatalog.meshAssociationsById`; no `assetsById` dependency.
- Cache keys use `runtimeSha256 ?? sha256` plus URL; `nodePath` resolves named GLB child meshes.
- Failed loads retry and are never cached as success; viewer-owned resources are disposed once.
- Additive `layer`, `onLayerChange`, `muscleOpacity`, and `showTendonAccents`; existing `ViewportProps` preserved.
- E2E attributes `data-layer`, `data-muscular-ready`, `data-muscular-visible-count`, `data-muscular-selected-id`;
  `data-muscular-ready=true` only when every visible selectable muscle has a resolved mesh.
- Layer independence, `both` kind separation, isolation/search/camera behavior, and reduced-motion gating implemented in source.
- No forbidden edits to App/title/routes, challenge/progress, styles, Bot1/Bot2/Bot3 data/assets, Bot7 assets, Bot8 effects,
  or asset scripts. No AsciiScene/Atlas/obsolete navigation restoration.

Bot4 explicitly acknowledged M2-CONTRACTS §2.2, §4.1, and §4.2, frozen Codex identity, no forbidden UI restoration, no
destructive operations, ports `4185+` only with `4173` untouched, and no final M2 claim.

Independent review returned **ACCEPT** with no critical/high findings. Non-blocking findings: the six scoped tests cover loader
internals but not browser-rendered Viewport/E2E attributes or reduced-motion behavior; the Bot1 `import.meta.glob` profile hook
is statically correct but untested at runtime; a local `MeshAssociation` extension is redundant but type-compatible with the
bridge. No bridge fix was required, and Bot4's patch apply-check against the candidate succeeded.

Bot4 was applied as `c79113c2740ca2f24239a8effa2bb5a790bdadeb`. Bot10 verification in the integration candidate:

| Command | Result |
|---|---|
| `npm run typecheck` | Exit 0. |
| `npm run build` | Exit 0; 2186 modules transformed; pre-existing bundle-size warning only. |
| `npx playwright test --config=playwright.bot4-viewer.config.ts` | **6 passed**; no web server or port binding. |
| `npx playwright test --config=playwright.bot1-catalog.config.ts` | **24 passed**. |
| `npx playwright test --config=playwright.bot3-curriculum.config.ts` | **9 passed**. |
| `npx playwright test --config=playwright.progress-module.config.ts` | **9 passed**. |
| `npm run validate:muscular-assets` | PASSED. |

Browser-backed verification of the E2E attributes, real 26-mesh GLB load, runtime profile resolution, reduced-motion behavior,
Bot8 mounting, and performance remains for Bot6/Bot9.

## 2g. Bot7 curriculum asset detail

**Commit:** `6dfccfe358adebb505c449b72b50b57c82c634d5`  
**Parent:** `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`  
**Branch:** `visual/curriculum-assets-bot7-codex-align`  
**Worktree:** `research-inputs/worktrees/curriculum-assets-codex-align`  
**Worktree state:** clean; one-parent commit. Bot10 independently verified exact identity, status, and 24 changed paths.

Changed paths are confined to `public/assets/curriculum/**`: the muscular graphics handoff, `USAGE.md`,
`curriculum-icons.svg`, `muscular-asset-manifest.json`, 16 muscular SVGs, and four preview files. No source, script, test,
config, title, Bot1–Bot4, Bot8, progress, challenge, CSS, or obsolete-navigation path was changed.

Bot7 explicitly acknowledged additive curriculum-asset ownership, exact 16-ref manifest consistency with Bot3, reviewed
provenance, no forbidden edits, no port binding with `4173` untouched, no destructive operations, and no final M2 claim.

Independent review returned **ACCEPT — with caveats** and no critical/high defects:

- The 16 manifest diagrams match Bot3's `MUSCULAR_DIAGRAM_REFS` exactly in order and set; no duplicates, all assets exist.
- All 19 changed SVGs parse as strict XML; PNG previews decode and match declared dimensions (1800×1720 and 390×1520).
- Documentation source IDs S1–S33 resolve; anatomy spot checks matched declared concepts.
- A plain textual `git diff | git apply --check` failed only because of binary PNGs; the binary/full-index check succeeded.
- Caveat: the added handoff contained stale statements describing Bot3 as rejected and referencing only seven diagrams.
- Caveat: explicit redistribution license wording was not stated for original presentation assets.

Bot7 was applied as `26d9af2332ec14fa3c1d1ac7c2ce8ddb0470a711` by cherry-pick using a binary-capable path. Bot10 bridge
`10ecedce740ae9432d18ec31eb2158ebbe777f97` corrected the two stale handoff statements to reflect applied Bot3 curriculum
and retained the 16-ref contract. Bot10 verification in the integration candidate:

| Command | Result |
|---|---|
| `npm run typecheck` | Exit 0. |
| `npm run build` | Exit 0; 2186 modules transformed; pre-existing bundle-size warning only. |
| `npx playwright test --config=playwright.bot1-catalog.config.ts` | **24 passed**. |
| `npx playwright test --config=playwright.bot3-curriculum.config.ts` | **9 passed**, including exact diagramRef resolution. |
| `npx playwright test --config=playwright.bot4-viewer.config.ts` | **6 passed**. |
| `npx playwright test --config=playwright.progress-module.config.ts` | **9 passed**. |
| `npm run validate:muscular-assets` | PASSED. |

Bot6 must still render all SVGs in-app, verify runtime sprite/fragment resolution after Kilo wiring, and decide whether an
explicit presentation-asset license statement is required. No final M2 claim is made.

## 2h. Bot8 rejection record

**Reviewed range:** `e03d321..5b18d0a` (`c461d42`, `5b18d0a`)  
**Verdict:** **REJECT — not applied**. Owner acknowledgement was received, but independent review found blocking verification
defects. No Bot8 path was copied into the integration candidate.

Blocking findings:

1. `playwright.bot8.config.ts:11-14` sets `use.baseURL` to `http://127.0.0.1:4189`; `:18-23` defines `webServer` with a
   strict port `4189`; `vite.bot8.config.ts:7` binds `server.host` to `0.0.0.0`. The scoped acceptance requirement for this
   additive API patch is no browser server, no `baseURL`, and no port binding. `4173` was not used, and port `4189` would
   otherwise be inside the allowed `4185+` range, but the server coupling is still rejected for a module-level effect API
   contribution.
2. `tests/effects-adaptation.spec.ts:43,62-71` navigates a browser page to `/effects-preview.html`. Integration
   `playwright.config.ts` and `playwright.bot10.config.ts` have no `testIgnore`, so the browser-heavy spec would be picked
   up by default or Bot10 runs and run against a foreign server/baseURL.
3. The added config/test files are not covered by `tsconfig.app.json` or `tsconfig.node.json`, so the handoff typecheck
   claim does not validate them.

Non-blocking findings: effect anatomy keys are plain strings and do not consume canonical ID grammar helpers; outline
teardown must remove effect children before viewer-owned recursive disposal. Review confirmed no forbidden UI/App/Viewport/
styles/challenge/progress/data edits, no invented IDs, no hidden mounting, byte-exact apply check exit 0, and no destructive
git evidence. Bot8 must add a new clean follow-up commit that removes server/baseURL/port coupling and converts the spec to
module-level tests, then receive a fresh ACCEPT review before application.

**Rework addendum:** Bot8 published clean follow-up `a39f7d8fdb293949a26a7c174bbc9fb50d88f54b` on top of `5b18d0a`,
reported typecheck/build/7 module-level tests passing, and explicitly acknowledged removal of all `webServer`, `baseURL`,
port, URL, browser, page, and navigation coupling. The rework changed `BOT8-HANDOFF.md`, `docs/BOT8_EFFECTS_HANDOFF.md`,
`playwright.bot8.config.ts`, `src/effects/anatomyData.ts`, `src/effects/index.ts`, `tests/effects-adaptation.spec.ts`, and
`vite.bot8.config.ts`. Independent re-review of the full `e03d321..a39f7d8` range returned **ACCEPT** with no high or
medium findings; the prior server/baseURL/port and browser-spec defects were cured. The byte-exact apply check passed and
no bridge fix was required.

Bot8 was applied by three ordered cherry-picks as `9f784cdeb105638e9278afbe8d6e0f89c59abf5a`,
`8768c22bd1ba3042837b390f49d33cccef0f750a`, and `5cde8c199f38eddfdcd28fcbd79407315e5d1b58`. Bot10 verification in the
integration candidate:

| Command | Result |
|---|---|
| `npm run typecheck` | Exit 0. |
| `npm run build` | Exit 0; 2186 modules transformed; pre-existing bundle-size warning only. |
| `npx playwright test --config=playwright.bot1-catalog.config.ts` | **24 passed**. |
| `npx playwright test --config=playwright.bot3-curriculum.config.ts` | **9 passed**. |
| `npx playwright test --config=playwright.bot4-viewer.config.ts` | **6 passed**. |
| `npx playwright test --config=playwright.bot8.config.ts` | **7 passed**, no server started. |
| `npx playwright test --config=playwright.progress-module.config.ts` | **9 passed**. |
| `npm run validate:muscular-assets` | PASSED. |

Bot4 still owns the optional mounting decision. Bot9 measured the integrated performance budgets at `d3a3800`; Bot6
browser verification remains pending for lifecycle, reduced motion, challenge previews, and final performance disposition.
No final M2 claim is made.

## 2i. Kilo rejection record

**Commit reviewed:** `ea6869f086cbe1761c483dd8aa0fb05ee4323642`  
**Verdict:** **REJECT — not applied**. Kilo acknowledged all contracts, and review confirmed clean identity, exact paths,
byte-exact apply compatibility, preserved Codex title/chapter-1 identity, curriculum-by-lessonId sourcing, progress
semantics, no Bot8 mounting, no forbidden edits, and meaningful no-server module tests.

Blocking findings:

1. **High — title entry bundle regression.** `src/App.tsx:4-5` statically imports `MuscularLessonList` and
   `MuscularLessonView`; `MuscularLessonView.tsx:15` statically imports `LessonView`; `LessonView.tsx:9` statically imports
   `Viewport`; integration `Viewport.tsx:3-5` imports `@react-three/fiber`, `@react-three/drei`, and `three`. The eager
   curriculum glob in `muscularCurriculumSource.ts:11` is also reachable from the title entry. This pulls Three.js and all
   Bot3 curriculum into the initial bundle, conflicting with `M2-CONTRACTS.md:290-300` and the Bot9 title-budget gate.
2. **Medium — inert layer toggle.** `LessonView.tsx:73-74` passes only `layer: lessonContent.layer` without
   `onLayerChange`; integration `Viewport.tsx:899-903` only changes its internal layer when `layer === undefined`, so
   Bot4's layer buttons would be inert in muscular lessons.

Kilo must add a clean follow-up commit that lazy-loads the muscular lesson UI and curriculum path, keeps Three.js out of
the title entry, and supplies controlled layer state with `onLayerChange` for muscular lessons while leaving chapter 1
default behavior untouched. No bridge fix is needed first.

### 2i.1 Kilo rework acceptance and application

**Range reviewed:** `e03d321..a48c594` (`ea6869f` plus rework `a48c594`)  
**Verdict:** **ACCEPT**. Independent re-review found no high or medium findings and confirmed the prior REJECT is cured:
`App.tsx` now lazy-loads both chapter-2 list and lesson views, no static title-entry import path reaches `Viewport`,
`@react-three/*`, `three`, or the curriculum glob, and muscular lessons now hold controlled layer state with
`onLayerChange` forwarded through `LayeredViewport`. Chapter 1 remains directly routed to `SkeletalChallenge` with the
original default `Viewport`. No bridge fix was required.

Kilo was applied by two ordered cherry-picks as `d04f2fcb2f40ee4a7327a82da24dc4e3d70dcf67` and
`d3a38005551237a913acb52160f0a87d053c6f08`. Bot10 verification in the integration candidate:

| Command | Result |
|---|---|
| `npm run typecheck` | Exit 0. |
| `npm run build` | Exit 0; 2193 modules transformed; pre-existing bundle-size warning only. |
| `npx playwright test --config=playwright.bot1-catalog.config.ts` | **24 passed**. |
| `npx playwright test --config=playwright.bot3-curriculum.config.ts` | **9 passed**. |
| `npx playwright test --config=playwright.bot4-viewer.config.ts` | **6 passed**. |
| `npx playwright test --config=playwright.bot8.config.ts` | **7 passed**, no server started. |
| `npx playwright test --config=playwright.progress-module.config.ts` | **9 passed**. |
| `npx playwright test --config=playwright.kilo.config.ts` | **12 passed**, no server started. |
| `npm run validate:muscular-assets` | PASSED. |

The production build emits a separate lazy `muscularCurriculum-*.js` chunk. Bot10 checked entry `index-2Klai02-.js` and
found no `WebGLRenderer`, `@react-three`, `THREE`, `muscular-upper-torso`, `getMuscularLessonContent`,
`MUSCULAR_LESSONS`, or `muscle-hierarchy.svg` tokens. Bot9 measured those budgets; Bot6 must still browser-verify chapter
2, real diagram loads, Bot2 muscular meshes, layer toggling, flow/progress semantics, and unchanged chapter 1 identity.
No final M2 claim is made.

### 2j. Bot9 acceptance and application

**Commit:** `e8f0ce7131c905984ea2909b3fb67b6d63d3a253`  
**Parent:** `d3a38005551237a913acb52160f0a87d053c6f08`  
**Branch/worktree:** `foundation/bot9/integration-d3a3800` / `foundation-bot9-integration-d3a3800`  
**Worktree state:** clean; one-parent commit; no destructive operations.  
**Applied as:** `225f42b3c098c13f3e3cd467200784dc695fc4b1` in the integration candidate.

**Verdict:** **ACCEPT**. Independent review found no blocking correctness, integrity, identity, port, or honesty defects.
The patch adds only Bot9-owned surfaces: `scripts/measure-performance.mjs`, `scripts/compare-m2-performance.mjs`,
`playwright.bot9.config.ts`, `src/utils/canonicalAssetCache.ts`, `tests/canonicalAssetCache.spec.ts`, and `measurements/**`.
No runtime plumbing in `App.tsx`, `Viewport.tsx`, `SkullChallenge.tsx`, `muscularViewer.ts`, `effects/**`,
`progress.ts`, or `challengeEngine.ts`; no role-owned data/assets, `package.json`, tsconfig, `styles.css`, other scripts,
or other Playwright configs were touched. `playwright.bot9.config.ts` is module-level only, scoped to the added spec, and
contains no `webServer`, `baseURL`, port, URL, browser, or navigation coupling. The standalone harness uses only ports
`4185+` (`4187` baseline, `4188` candidate); `4173`/`4174`/`4184` were untouched.

Harness SHA-256 `f6f6635822633f9da6da1059a30573e3972474fd7ff53773d0d674edd2dbc0c9` is recorded in all ten raw runs and
matches the committed script. Five fresh-context runs were measured at exact baseline `e03d321` and exact candidate
runtime `d3a3800`; the Bot9 files are non-runtime. Baseline muscular metrics are `null`/`unavailable`, never zero, and no
muscular timing delta claim is made. Method fields are identical across trees: CDP `Network.loadingFinished.encodedDataLength`
for title JS, built-entry Three-token scan, muscular → model → skeletal ready precedence, 120-frame sample, three remount
cycles, separate warm reload, CDP JS heap, and the same long-task observer. No estimated improvements or synthetic scaling
claims are presented as evidence.

Bot10 verification at `225f42b`:

| Command | Result |
|---|---|
| `npm run typecheck` | Exit 0. |
| `npm run build` | Exit 0; 2193 modules transformed; pre-existing bundle-size warning only. |
| `npx playwright test --config=playwright.bot1-catalog.config.ts` | **24 passed**. |
| `npx playwright test --config=playwright.bot3-curriculum.config.ts` | **9 passed**. |
| `npx playwright test --config=playwright.bot4-viewer.config.ts` | **6 passed**. |
| `npx playwright test --config=playwright.bot8.config.ts` | **7 passed**. |
| `npx playwright test --config=playwright.progress-module.config.ts` | **9 passed**. |
| `npx playwright test --config=playwright.kilo.config.ts` | **12 passed**. |
| `npx playwright test --config=playwright.bot9.config.ts` | **5 passed**, module-level only. |
| `npm run validate:muscular-assets` | PASSED. |

Measured budget outcomes are disclosed, not hidden: title JS `300,608` vs `269,714` bytes (**+11.45% FAIL** against
+5%); frame p95 `16.7 ms` vs `50.1 ms` (**PASS**, no standalone improvement claim); heap growth `79,028,508 B` vs
`1,563,820 B` (**FAIL**, noisy/no lifecycle claim); SPA remount duplicate muscular responses **PASS**; warm-reload
duplicate muscular response **FAIL**; Three-out-of-title-entry **PASS**; P1 lifecycle **not decidable from counters**.
These budget failures require Bot6/product-owner disposition. They do not alter the patch ACCEPT verdict or constitute
final M2 acceptance.

## 3. Acceptance rules

1. A patch may advance only after Bot10 review returns ACCEPT.
2. Bot2 may consume Bot1 IDs only after Bot1 review accepts the registry/grammar.
3. Patch application is one reviewed artifact at a time into `foundation-bot10-integration-e03d321`; no whole-branch
   merge or tree copy.
4. Every applied patch is recorded with source SHA, destination SHA, touched paths, and destructiveness evidence.
5. No patch that deletes baseline tests, changes progress semantics silently, restores obsolete UI, or rewrites Codex
   title/challenge behavior may be accepted.
6. Final gate closed by explicit product-owner approval at exact HEAD `225f42b3c098c13f3e3cd467200784dc695fc4b1`; no
   separate Bot6 verdict artifact is required by owner instruction.
