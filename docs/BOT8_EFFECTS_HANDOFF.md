# BOT8 → Codex effect adaptation handoff

## Scope and authority

- Branch: `bot8/codex-effects-adaptation`
- Worktree: `research-inputs/worktrees/bot8-codex-adaptation`
- Base: `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` (`Checkpoint Codex title and skeletal challenge polish`)
- Parent: `0b8dd332698f3e6928eadbaf35ab65c2f9484221`
- Status: role-local API contribution only. No merge, push, Codex/Bot4 file edit, or Bot10 integration commit.
- M2 is not approved by this work. Codex is the sole development foundation; `e03d321` is not an M2 acceptance baseline. No final M2 acceptance is claimed here.

This contribution adapts only effects with clear value in Codex's current visual architecture. It is API-only: Bot4/Codex decides whether and where to mount anything. Bot1/Bot2 owns anatomical truth; Bot4 owns viewer selection, camera, materials and model cleanup; Bot9 owns final performance verdicts.

## Compatibility verdicts

| Prior module | Verdict | Result in this branch |
|---|---|---|
| `EffectResourceTracker.ts` | compatible | Kept as explicit ownership ledger; only effect-created resources are tracked. |
| `EffectClock.ts` | adapt | Rebuilt as subscriber-only. No `start()`, RAF, or second animation source. Bot4's `useFrame` calls `tick(delta)`. |
| `EffectQuality.ts` | adapt | Explicit policy object; no `matchMedia`, no hardware sniffing. Consumes viewer reduced-motion state and tier. |
| `outline.ts` | adapt | Selection-only static shell. Glow shell dropped; base materials stay viewer-owned. Codex cyan default. |
| `react/useEffectClock.ts` | drop | Unnecessary with a subscriber-only clock and existing `useFrame`; no React binding added. |
| `anatomyData.ts` | compatible/adapt | Pure validators retained at `src/effects/anatomyData.ts`; reviewed claim + supplied coordinates/anchors required. |
| `muscle/attachmentMarkers.ts` | adapt, dormant | Renamed `createAttachmentMarkers`; zero allocation without reviewed, resolvable data. No anatomy facts ship with it. |
| `muscle/actionIndicators.ts` | adapt, dormant | Renamed `createActionIndicators`; zero allocation without reviewed direction/anchor/resolvable mesh. |
| `muscle/verify.ts` | adapt as module tests | Instrumentation pattern replaced by module-level assertions on validators and factories. No browser page, GLB fetch, or standalone capsule fixture is used. |
| `muscle/muscleSelection.ts` | folded/drop | Shell pattern is represented by `createSelectionOutline`; no second selection system and no muscle-material uniforms. |
| `muscle/isolationTransition.ts` | defer | Codex's visibility filtering + camera fit and `Bone` opacity writes remain authoritative. No isolation UI is live at this checkpoint. |
| `hologramMaterial.ts` | drop | Duplicates Codex CSS scan HUD + `ScannerRig`; replaces authoritative materials and adds decorative shader. |
| `scan.ts` | drop | Duplicates `.scan-sweep` and 3D scan plane. Decorative animation; no value at this baseline. |
| `atmosphere.ts` | drop | Duplicates `atmosphere-veil.svg`, vignette/grid assets and lighting; adds two draws. |
| `muscle/technicalScan.ts` | drop | Decorative sweep and writes muscle uniforms absent from Codex materials. |
| `muscle/muscleSurfaceMaterial.ts` | blocked | No licensed segmented muscle meshes or fiber axes; `onBeforeCompile` cache key would collide with viewer clones. |
| `muscle/muscleLayers.ts` | blocked | Conflicts with `Bone` opacity/transparent/depthWrite writes; no second layer exists. |
| `muscle/anatomicalHighlight.ts` | blocked | Requires `uMuscleHighlight` uniforms that do not exist on Codex `MeshStandardMaterial` clones. |
| Old preview pages/barrels | isolate/drop | Replaced by one narrow barrel and an optional build-only preview scaffold. No hologram/scan/atmosphere/muscle code is importable from `src/effects/index.ts`. |

## Delivered files

- `src/effects/EffectResourceTracker.ts`
- `src/effects/EffectClock.ts`
- `src/effects/EffectQuality.ts`
- `src/effects/anatomyData.ts`
- `src/effects/outline.ts`
- `src/effects/anatomy/attachmentMarkers.ts`
- `src/effects/anatomy/actionIndicators.ts`
- `src/effects/index.ts` (narrow barrel)
- `src/effects/preview/main.ts`, `src/effects/preview/preview.css`
- `effects-preview.html`
- `vite.bot8.config.ts` (optional build-only config), `playwright.bot8.config.ts` (module-level config)
- `tests/effects-adaptation.spec.ts`
- `docs/BOT8_EFFECTS_HANDOFF.md`, `BOT8-HANDOFF.md`

No tracked baseline file was edited. `src/App.tsx`, `src/components/Viewport.tsx`, `src/components/SkullChallenge.tsx`, `src/styles.css`, `src/data/**`, and `public/**` remain at `e03d321`.

## Public API and ownership contract

Import only from `src/effects/index.ts`:

- `EffectClock`: `subscribe(callback)`, `tick(delta)`, `dispose()`, `subscriberCount`. No RAF.
- `EffectResourceTracker`, `attachEffectResources`, `disposeEffectResources`, `countEffectResources`.
- `resolveEffectQuality({ reducedMotion?, motion?, tier?, markerDetail? })`.
- `createSelectionOutline(sourceMesh, options)` and `updateSelectionOutline(mesh, patch)`.
- `validateAttachmentSites`, `validateActionIndicators`, and renderability helpers.
- `createAttachmentMarkers(records, options)` and `createActionIndicators(records, options)`.

Rules:

1. Bot4/Codex creates exactly one clock per viewer canvas and advances it from the existing R3F `useFrame`. Do not add a BOT8 RAF, especially in `frameloop="demand"` challenge previews.
2. The viewer owns selected IDs, hover, highlight IDs, camera, controls, visibility/isolation, all anatomy geometry, and all cloned anatomy materials. BOT8 consumes IDs/materials; it never writes base material color, opacity, emissive, visibility, or camera state.
3. The outline shell shares source geometry, is pointer-transparent, and owns only its ShaderMaterial. Attach it to the one cloned selected mesh; never to all 242 source meshes.
4. Anatomy records must come from Bot1/Bot2 with `reviewStatus: 'reviewed'`, non-empty `referenceId`, and supplied mesh-local positions/anchors. No coordinate is inferred from geometry. With no qualifying records or no resolvable viewer mesh, factories return a group with zero tracked resources.
5. Canonical identity is a caller responsibility. These validators check field presence and shape, not anatomy ID grammar or membership. The integration helper `src/data/muscleIds.ts` is not present in this standalone `e03d321` baseline, so no Bot1/Bot2 implementation is imported here. Callers must supply canonical IDs from the anatomy data owners; BOT8 must not synthesize muscle IDs, subdivisions, sides, or action tokens. Test fixtures are non-canonical `fixture:*` sentinels used only to assert pass-through and are not anatomy claims.
6. Teardown order: unsubscribe from the clock → `disposeEffect()` / `disposeEffectResources(root)` → remove BOT8 effect objects from the mesh/scene graph → viewer material/model disposal via `disposeModelResources`. If a selection outline attaches to a source mesh, remove that effect child before any viewer-owned recursive disposal so the viewer never traverses or disposes BOT8-owned objects. Never dispose shared anatomy geometry from a BOT8 tracker.
7. Reduced motion: pass the viewer's live `prefers-reduced-motion` state into `resolveEffectQuality`. Static selection feedback remains on; low tier uses simple marker geometry. BOT8 adds no second motion or media-query source.

## Integration instructions for Bot4

1. Acknowledge this API and the ownership rules above before mounting. Existing Bot4 viewer patches must be reauthored against `e03d321`; do not reuse `135f49d` layer names, opacity ranges, or DOM attributes.
2. In `Bone`/`SkeletonModel`, keep current selection and highlight writes authoritative. For each render, attach at most one `createSelectionOutline` to the current cloned selected mesh; dispose it when `selectedId` changes or on unmount.
3. Build a `ReadonlyMap<AnatomyId, THREE.Mesh>` from viewer-owned cloned meshes. Pass it to anatomy factories with reviewed Bot1 records. Call `setStructureId(currentId)` on selection change and `refresh()` after transforms/camera fit.
4. Keep `visibleStructureIds` filtering and `smoothFit={!reducedMotion}` authoritative. Do not mount `isolationTransition` from the old branch.
5. Do not mount marker/action factories at this checkpoint: no reviewed coordinate dataset exists at `e03d321`. Keep them data-gated no-ops until Bot1/Bot2 supply approved records and Bot4 accepts a mount patch.
6. No CSS from `src/effects/preview/preview.css` enters `src/styles.css`. The preview scaffold is optional and is not used by `playwright.bot8.config.ts`.

## Verification evidence

Commands run from the Bot8 worktree:

```bash
npm run typecheck
npm run build
npx playwright test --config=playwright.bot8.config.ts
```

`playwright.bot8.config.ts` mirrors the scoped module-test pattern: `testDir: './tests'`, a single `testMatch` for `effects-adaptation.spec.ts`, `reporter: 'list'`, and `workers: 1`. It defines no browser projects, shared test options, URL override, server command, or port binding. `vite.bot8.config.ts` is build-only and defines no host or port; the shipped `vite.config.ts` is unchanged.

Results:

- `npm run typecheck`: exit 0.
- `npm run build`: exit 0.
- `npx playwright test --config=playwright.bot8.config.ts`: **7 passed** with 1 worker. No browser, page navigation, server startup, or port binding occurred.

The module-level spec asserts, without a page fixture:

- `EffectClock`: no automatic ticking, subscriber-only callbacks, unsubscription/disposal, elapsed/delta/frame values, and clamped/non-finite deltas.
- `EffectQuality`: full default, reduced motion, low-tier simple markers, static motion, and explicit override precedence.
- `EffectResourceTracker`: unique ownership, untrack, idempotent `disposeAll()`/`disposeEffect()`/`disposeEffectResources()`, and accurate `countEffectResources()`.
- `createSelectionOutline`: shared source geometry, no source material mutation or recompile on uniform update, pointer transparency, and disposal of only the owned ShaderMaterial.
- Validators and factories: reviewed-claim gating, missing/invalid field rejection, pass-through of supplied IDs/labels/reference IDs, no inferred mesh or position, low-tier simplification, and zero viewer-resource disposal.

Default Playwright discovery still picks up the untouched baseline browser-heavy specs under the shipped default config. The BOT8 spec itself is module-level and declares no page/browser fixtures, so it is harmless under any config; the scoped BOT8 config selects only that spec. Future browser verification must use ports 4185+ only and is not part of this checkpoint.

Bot9 constraint: these are pure module/ownership assertions, not product rendering measurements. No draw-call, frame-time, heap, shader-program, geometry, or texture verdict is inferred from them. Bot9 must revalidate those on the accepted integration scene, including challenge previews and dynamic reduced-motion changes.

## Open gates

- Bot4 mount decision: **pending**. No viewer file was edited.
- Bot1/Bot2 reviewed attachment/action coordinate data: **not present at `e03d321`**.
- Bot10 integration application: **pending**; no integration docs were edited.
- Bot6/Bot9 independent verdicts: **pending**.
- Merge/push: **not performed** and not authorized.
