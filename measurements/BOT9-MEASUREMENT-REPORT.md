# Bot9 M2 measurement report

Status: **automated budget comparison only**. This is not an M2 acceptance decision and makes no final milestone claim.

## Exact identities and harness

| Item | Value |
|---|---|
| Approved baseline | `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` |
| Integration candidate runtime | `d3a38005551237a913acb52160f0a87d053c6f08` |
| Harness | `scripts/measure-performance.mjs` |
| Harness SHA-256 | `f6f6635822633f9da6da1059a30573e3972474fd7ff53773d0d674edd2dbc0c9` |
| Baseline port | `4187` (configured and actual) |
| Candidate port | `4188` (configured and actual) |
| Default port in harness | `4185`; valid range is `4185..65535` |
| Runs | 5 per tree, fresh browser context per run |
| `shaMatches` | `true` in all 10 raw runs |
| Tracked git status in raw runs | empty (clean tracked tree) |

The approved baseline was built from an isolated temporary clone with `HEAD` set to exact `e03d321`; the original clean Bot9 worktree was not touched. The candidate was measured at exact runtime `d3a3800` before committing the Bot9 files. Bot9 adds scripts, tests, a report/summary, and an API-only cache primitive; it makes **no runtime source changes**, so the measured runtime source is unchanged from `d3a3800`.

Historical `0b8dd33` evidence was not relabelled or reused as approved-baseline evidence. Port `4184` was not used. An initial strict-port probe of the default `4185` failed with `EADDRINUSE` because an unrelated process already held it; the harness correctly refused to bind and was then run on free ports `4187` and `4188`. A pre-run listener check found unrelated listeners already present on `4173` and `4174`; Bot9 started none there and left those processes untouched. No Bot9 listener was started on `4173`, `4174`, or `4184`.

## Method

One byte-identical harness was used for both trees. It serves each tree's built `dist` with a small Node HTTP server on `127.0.0.1`, fails if the requested port is occupied, records the actual port, and sets `Cache-Control: public, max-age=3600` on built assets. Playwright Chromium runs headless with a fresh context per run.

Per run, the harness:

1. Loads the title screen and sums CDP `Network.loadingFinished.encodedDataLength` for JavaScript responses (`titleJsTransferredBytes`). This is the transferred byte count from the uncompressed harness server; no gzip estimate is used.
2. Scans the built entry chunk referenced by `dist/index.html` for runtime tokens `WebGLRenderer`, `GLTFLoader`, `BufferGeometry`, `createCanvasElement`, and `THREE.REVISION` (`threeInEntry`).
3. Navigates with title `.title-start-button`, an enabled chapter button, `.lesson-button`, and `.lesson-back` / `.challenge-back-button` / `[aria-label="Back to chapters"]`. Chapter 1 is used on baseline; chapter 2 is used on the candidate. Baseline has no chapter 2 and therefore has null muscular metrics.
4. Records ready timing with a MutationObserver and precedence `[data-muscular-ready="true"]` → `[data-model-ready="true"]` → `.challenge-main-canvas[data-structure-count]`. Chapter 2 waits for the muscular marker and records `null/status:"unavailable"` after timeout. Nulls are never converted to zero.
5. Counts responses whose URL path ends `/assets/anatomy/muscular/muscular.glb` on first entry, three SPA remounts, and a warm page reload.
6. Samples 120 `requestAnimationFrame` deltas after ready; reports p50, p95, sample count, and frames over 32 ms.
7. Reads CDP `Performance.getMetrics` `JSHeapUsedSize` before and after the three remount cycles.
8. Installs an identical `PerformanceObserver` `longtask` collector in both trees. Counts are diagnostic only.

Raw runs:

- `measurements/baseline-e03d321/run-01.json` … `run-05.json`
- `measurements/candidate-d3a3800/run-01.json` … `run-05.json`
- `measurements/summary.json`

## Absolute results (median, range across five runs)

| Metric | Baseline e03d321 | Candidate d3a3800 |
|---|---:|---:|
| Title JS transferred bytes | 269,714 (269,714..269,714) | 300,608 (300,608..300,608) |
| Title JS resources | 1 (1..1) | 1 (1..1) |
| Entry chunk | `index-DyqAnhXC.js` | `index-2Klai02-.js` |
| Three.js in title entry | `false` | `false` |
| First ready (precedence) | 333.2 ms (305.5..373.4), skeletal challenge | 451.9 ms (420.8..465.9), muscular |
| First `data-muscular-ready=true` | `null` / unavailable, 5/5 null | 451.9 ms (420.8..465.9), 5/5 measured |
| Remount `data-muscular-ready=true` | `null` / unavailable, 15/15 null | 185.3 ms (170.6..282.6), 15/15 measured |
| Muscular asset responses, first entry | `null` / unavailable | 1 (1..1) |
| Muscular asset responses, 3 SPA remounts | `null` / unavailable | 0 (0..0) |
| Muscular asset responses, warm reload | `null` / unavailable | 1 (1..1) |
| Frame sample count | 120 per run (5 runs) | 120 per run (5 runs) |
| Frame p50 | 49.9 ms (33.4..49.9) | 16.7 ms (16.7..16.7) |
| Frame p95 | 50.1 ms (50.1..50.1) | 16.7 ms (16.7..16.8) |
| Frames over 32 ms | 119 (118..119) | 0 (0..0) |
| Heap before remounts | 14,730,484 B (11,516,044..14,742,900) | 14,777,008 B (14,719,644..27,927,356) |
| Heap after remounts | 16,296,200 B (12,654,080..18,738,356) | 94,042,788 B (93,748,152..95,632,484) |
| Heap growth across 3 remounts | 1,563,820 B (-2,076,404..6,447,036) | 79,028,508 B (67,705,128..79,265,780) |
| First-phase long tasks | 0 (0..1) | 0 (0..0) |
| Remount long tasks, total per run | 0 (0..0) | 1 (1..2) |
| Console errors | 0 (0..0) | 0 (0..0) |

## Budgets from `M2-CONTRACTS.md` §5

| Budget | Outcome | Evidence |
|---|---|---|
| Title JS transferred bytes ≤ +5% | **FAIL** | 300,608 vs 269,714 B; +30,894 B (+11.45%). |
| Frame p95 ≤ +5 ms | PASS | 16.7 vs 50.1 ms. Noisy counter; see no-claim note below. |
| Heap growth ≤ +5% across three remounts | **FAIL** | 79,028,508 vs 1,563,820 B. Noisy counter; see no-claim note below. |
| Duplicate muscular requests after warm cache (SPA remounts) = 0 | PASS | Candidate 0 in all 5 runs and all 3 remounts/run; baseline is null/unavailable, so no baseline delta is claimed. |
| Duplicate muscular requests after warm reload = 0 | **FAIL** | Candidate 1 response in all 5 warm reloads; baseline is null/unavailable. |
| Three.js out of title entry | PASS | Both entry scans returned `false`. |
| No P1 memory/resource-lifecycle finding | Manual: **not decidable from counters** | No runtime lifecycle changes were made by Bot9; counters alone cannot establish or clear a P1 finding. |

Automated verdict: `AUTOMATED BUDGET FAIL: title-js-transferred-bytes, heap-growth, warm-cache-duplicates-after-reload. This is not an M2 acceptance decision.`

## Null, noisy, and no-claim items

- Baseline muscular timing and request metrics are `null` with status `unavailable` because exact `e03d321` has no chapter 2 muscular viewer/asset. No muscular timing delta is claimed; no null value is treated as zero.
- Baseline muscular asset counts are null; the candidate-only zero-duplicate SPA remount budget is evaluated without a baseline comparison.
- Frame p50/p95, frames over 32 ms, heap growth, and long-task counts are environment-sensitive. Each result includes 5 run-level samples (15 for remount timing); no standalone cross-tree performance improvement or lifecycle claim is made from these counters.
- The observed warm-reload response count is reported as an absolute counter only; it does not by itself establish a P1 lifecycle finding.
- Final M2 acceptance is not decided by this report.
