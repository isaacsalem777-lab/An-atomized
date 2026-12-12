**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

# Bot9 full-body muscular loading preparation — 6b4114e

Browser-free implementation and evidence increment for the Project Director's full-body expansion order. No browser, server, install, rebuild, merge, push, candidate edit, geometry simplification, decimation, split, mirror or synthetic substitute was performed.

## Exact evidence basis

| Item | Value |
| --- | --- |
| Verified official target | `integration/terminal-candidate@6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd` |
| Isolated Bot9 branch | `perf/bot9-fullbody-assets`, worktree `research-inputs/worktrees/m3-bot9-fullbody-assets` |
| Static audit | `measurements/static-budget-6b4114e.json`: 32 source GLBs, 70,249,616 bytes, 1,006,798 triangles; 159 `dist` files, 79,234,667 bytes; entry chunk 937,751 bytes |
| Catalog plan | `measurements/catalog-groups-6b4114e.json` and `measurements/region-plan-6b4114e.json`: 255 selectable muscular catalog records in 31 URL+hash groups; 31 referenced GLBs, 64,269,964 bytes, 924,086 triangles |
| Historical rendering measurement | `research-inputs/worktrees/bot10-patch-apply-240/measurements/BOT9-MEASUREMENT-REPORT.md` at candidate `d3a3800`: 1 muscular response on first entry, 0 across three SPA remounts, 1 on warm reload, 79,028,508 B median heap growth across remounts |
| Browser status | No slot claimed. Historical `d3a3800` counters are not a `6b4114e` measurement and are not treated as new acceptance evidence. |

## Opportunities identified from static evidence

| Opportunity | Evidence | Implemented browser-free behavior |
| --- | --- | --- |
| Region-specific asset loading | The catalog has 31 bundles spanning 10 anatomical regions. `Head` needs 14 files / 16,586,540 B / 266,876 triangles versus the full referenced plan's 64,269,964 B / 924,086 triangles — 74.2% fewer bytes and 71.1% fewer triangles. `Neck` needs 13 files / 21,105,592 B / 324,314 triangles — 67.2% fewer bytes. | Additive `regions` option filters records by `structure.region` before grouping; omitted preserves the complete current path. `planMuscularAssetGroups()` exposes the browser-free plan. |
| Reduced initial download | One monolithic `muscular.glb` is 21,973,952 B / 304,936 triangles and serves 26 records across Abdomen, Back, Shoulder, Thorax and Upper limb. Head, Neck, Arm, Hip and Leg do not reference it. | Region-filtered loads can avoid that monolith for the five non-monolithic regions. The bundle itself is untouched; splitting it requires separate source/license/laterality evidence and approval. |
| Efficient model caching | Historical remount counters showed zero duplicate SPA remount requests but one warm-reload response; module cache previously retained all successful GLB bytes forever. | `configureMuscularAssetCache({ maxCachedBytes })` adds bounded LRU byte retention and rejects oversized single entries. Default remains `Infinity`, so no silent behavior change. `muscularCacheStats()` exposes entries, bytes, ceiling and in-flight count. |
| Elimination of redundant asset requests | The old in-flight map was local to one `loadMuscularAssets()` call, so concurrent callers could fetch the same URL+hash twice. | `acquireMuscularBytes()` shares one fetch across callers. One caller's abort releases only that consumer; the shared fetch aborts only when every consumer has released. Failures are still not cached. |
| Reduced memory consumption | Historical candidate heap growth was 79,028,508 B median across three remounts; counters alone cannot assign a cause. | Opt-in bounded response cache limits retained GLB bytes. Parsed Three.js resource disposal and `disposedModels` once-only semantics are unchanged. No heap improvement is claimed without browser measurement. |
| Faster anatomical scene transitions | 31 sequential URL+hash groups create a serial network/parse chain; visually overlapping regions such as Head/Neck need 13–14 bundles. | Additive `maxConcurrentGroups` uses a bounded worker pool. Default `1` preserves today's sequential behavior; opt-in `2+` starts multiple fetches without changing validation or deterministic group results. |

Region figures count whole bundles, not per-mesh bytes, because the GLBs are atomic assets. Overlapping regions share bundles and are not additive.

## Implemented changes

- `src/components/muscularViewer.ts`
  - `filterMuscularRecordsByRegions()`, `planMuscularAssetGroups()`, `configureMuscularAssetCache()`, `muscularCacheStats()`.
  - New loader options: `regions`, `maxCachedBytes`, `maxConcurrentGroups`.
  - Global cross-call in-flight response sharing with per-consumer abort isolation.
  - Bounded LRU response-byte cache, generation-guarded cache clearing and no caching of failures.
  - Existing `associationCacheKey`, node resolution, `validateMuscularModel`, mesh visibility mapping and once-only disposal behavior preserved.
  - Existing default path remains sequential and unbounded; no visual, render-prop, scene-graph or geometry behavior changed.
- `scripts/plan-muscular-regions.mjs` joins the static audit to catalog groups and emits `measurements/region-plan-6b4114e.json`.
- `playwright.bot9-loading.config.ts` and `tests/bot9-fullbody-loading.spec.ts` provide pure module regression tests with no browser, webServer, baseURL or port binding.
- `package.json` gains `plan:muscular-regions` and `test:bot9-loading` alongside the existing static-auditor scripts.

## Verification

| Check | Result |
| --- | ---: |
| `npm run typecheck` | PASS, 0 errors |
| `npm run test:budget` | 5 pass / 0 fail |
| `npm run test:bot9-loading` | 5 pass / 0 fail |
| `npx playwright test --config=playwright.bot4-viewer.config.ts` | 6 pass / 0 fail |

New regression coverage proves: default and region-filtered planning; region-filtered fetch/mesh selection; one shared in-flight request across concurrent callers; caller abort isolation; bounded LRU eviction and oversized-entry refusal; sequential default versus two-group bounded parallelism.

## Coordination and limits

- MYSTERIO / Bot8 retains `Viewport.tsx`, wireframe/highlight behavior, render diagnostics and scoped rendering specs. Bot9 did not edit those files. Adopting the new loader options in the viewer is a separate integration step through SOVERIGNSPUNISHMENT and ONE ABOVE ALL.
- The terminal aesthetic, canonical 240-identity basis, source hashes, license notices, curriculum, persistence, geometry gates and JUDGEMAN acceptance authority are unchanged.
- Browser benchmarking remains blocked by the recorded single-slot queue. When a slot is granted, rerun the adapted `scripts/measure-performance.mjs` at a pinned SHA; do not reuse `d3a3800` counters as `6b4114e` results.
- No budget threshold was invented, no acceptance claim was made, and no merge, push or runtime adoption was performed.
