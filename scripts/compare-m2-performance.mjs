// Bot9 M2 raw-run comparison helper. Reads two five-run directories produced
// by the byte-identical scripts/measure-performance.mjs and writes a summary.
//
// Usage:
//   node scripts/compare-m2-performance.mjs \
//     --baseline measurements/baseline-e03d321 \
//     --candidate measurements/candidate-d3a3800 \
//     --output measurements/summary.json
//
// Environment equivalents: BOT9_BASELINE_DIR, BOT9_CANDIDATE_DIR,
// BOT9_SUMMARY_OUTPUT. This script does not launch a browser or server.

import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

function parseArgs(argv) {
  const args = {}
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]
    if (!token.startsWith('--')) throw new Error(`Unexpected argument: ${token}`)
    const key = token.slice(2)
    const value = argv[index + 1]
    if (value === undefined || value.startsWith('--')) throw new Error(`Missing value for --${key}`)
    args[key] = value
    index += 1
  }
  return args
}

const args = parseArgs(process.argv.slice(2))
const baselineDir = resolve(args.baseline ?? process.env.BOT9_BASELINE_DIR ?? 'measurements/baseline-e03d321')
const candidateDir = resolve(args.candidate ?? process.env.BOT9_CANDIDATE_DIR ?? 'measurements/candidate-d3a3800')
const outputPath = resolve(args.output ?? process.env.BOT9_SUMMARY_OUTPUT ?? 'measurements/summary.json')

function median(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)] ?? null
}

function summarize(values) {
  const numbers = values.filter(value => typeof value === 'number' && Number.isFinite(value))
  return {
    median: numbers.length ? median(numbers) : null,
    range: numbers.length ? { min: Math.min(...numbers), max: Math.max(...numbers) } : null,
    sampleCount: values.length,
    numericSampleCount: numbers.length,
    nullCount: values.length - numbers.length,
    status: numbers.length ? 'measured' : 'unavailable',
    values,
  }
}

function unique(values) {
  return [...new Set(values.filter(value => value !== undefined && value !== null))]
}

function delta(before, after) {
  return typeof before === 'number' && typeof after === 'number' ? after - before : null
}

function relativeDelta(before, after) {
  return typeof before === 'number' && before !== 0 && typeof after === 'number'
    ? (after - before) / before
    : null
}

async function readRuns(directory) {
  const names = (await readdir(directory)).filter(name => /^run-\d+\.json$/.test(name)).sort()
  const runs = []
  for (const name of names) {
    runs.push(JSON.parse(await readFile(resolve(directory, name), 'utf8')))
  }
  return { names, runs }
}

function metricSummaries(runs) {
  const remountMuscularReady = runs.flatMap(run =>
    (run.remountCycles ?? []).map(cycle => cycle.muscularReadyMs?.value ?? null),
  )
  const firstLongTasks = runs.map(run => run.firstViewerEntry?.longTasks?.count ?? null)
  const remountLongTasks = runs.map(run =>
    (run.remountCycles ?? []).reduce((sum, cycle) => sum + (cycle.longTasks?.count ?? 0), 0),
  )
  return {
    titleJsTransferredBytes: summarize(runs.map(run => run.title?.cold?.transferredJsBytes ?? null)),
    titleJsResourceCount: summarize(runs.map(run => run.title?.cold?.resourceCount ?? null)),
    frameP50Ms: summarize(runs.map(run => run.frameSample?.p50Ms ?? null)),
    frameP95Ms: summarize(runs.map(run => run.frameSample?.p95Ms ?? null)),
    frameSampleCount: summarize(runs.map(run => run.frameSample?.sampleCount ?? null)),
    framesOver32Ms: summarize(runs.map(run => run.frameSample?.framesOver32Ms ?? null)),
    heapBeforeBytes: summarize(runs.map(run => run.heap?.beforeBytes ?? null)),
    heapAfterBytes: summarize(runs.map(run => run.heap?.afterBytes ?? null)),
    heapGrowthBytes: summarize(runs.map(run => run.heap?.growthBytes ?? null)),
    firstViewerReadyMs: summarize(runs.map(run => run.firstViewerEntry?.ready?.time?.value ?? null)),
    firstMuscularReadyMs: summarize(runs.map(run => run.firstViewerEntry?.muscularReadyMs?.value ?? null)),
    remountMuscularReadyMs: summarize(remountMuscularReady),
    firstMuscularAssetResponses: summarize(runs.map(run => run.muscularAssetSummary?.firstViewerEntryResponses?.value ?? null)),
    remountMuscularAssetResponsesTotal: summarize(runs.map(run => run.muscularAssetSummary?.duplicateResponsesAfterWarmCacheInSpaRemounts?.value ?? null)),
    warmReloadMuscularAssetResponses: summarize(runs.map(run => run.muscularAssetSummary?.duplicateResponsesAfterWarmReload?.value ?? null)),
    firstLongTaskCount: summarize(firstLongTasks),
    remountLongTaskCountTotal: summarize(remountLongTasks),
    consoleErrorCount: summarize(runs.map(run => (run.consoleErrors ?? []).length)),
  }
}

const baselineFiles = await readRuns(baselineDir)
const candidateFiles = await readRuns(candidateDir)
const baseline = baselineFiles.runs
const candidate = candidateFiles.runs

if (baseline.length !== 5 || candidate.length !== 5) {
  throw new Error(`Expected five runs per tree; found ${baseline.length} baseline and ${candidate.length} candidate.`)
}

const harnessShas = unique([
  ...baseline.map(run => run.harness?.sha256 ?? null),
  ...candidate.map(run => run.harness?.sha256 ?? null),
])
const harnessMatch = harnessShas.length === 1
const baselineShaMatches = baseline.every(run => run.repository?.shaMatches === true)
const candidateShaMatches = candidate.every(run => run.repository?.shaMatches === true)
const numericAllowed = harnessMatch && baselineShaMatches && candidateShaMatches

const baselineMetrics = metricSummaries(baseline)
const candidateMetrics = metricSummaries(candidate)
const baselineThree = baseline.map(run => run.bundle?.threeInEntry ?? null)
const candidateThree = candidate.map(run => run.bundle?.threeInEntry ?? null)

const noClaim = reason => ({ status: 'NO-CLAIM', reason })

function budgetCheck({ id, name, budget, baselineValue, candidateValue, evaluate, note = '', candidateOnly = false }) {
  if (!numericAllowed) {
    return {
      id,
      name,
      budget,
      baseline: baselineValue ?? null,
      candidate: candidateValue ?? null,
      delta: null,
      relativeDelta: null,
      status: 'NO-CLAIM',
      reason: 'harness SHA or checked-out SHA mismatch; numeric verdict withheld',
      note,
    }
  }
  if (typeof candidateValue !== 'number' || (!candidateOnly && typeof baselineValue !== 'number')) {
    return {
      id,
      name,
      budget,
      baseline: baselineValue ?? null,
      candidate: candidateValue ?? null,
      delta: null,
      relativeDelta: null,
      status: 'NO-CLAIM',
      reason: 'required numeric value is null or unavailable; null was not converted to zero',
      note,
    }
  }
  const pass = evaluate(baselineValue, candidateValue)
  return {
    id,
    name,
    budget,
    baseline: baselineValue,
    candidate: candidateValue,
    delta: delta(baselineValue, candidateValue),
    relativeDelta: relativeDelta(baselineValue, candidateValue),
    status: pass ? 'PASS' : 'FAIL',
    reason: '',
    note,
  }
}

const budgets = [
  budgetCheck({
    id: 'title-js-transferred-bytes',
    name: 'Title-screen initial JS transferred bytes',
    budget: 'candidate <= baseline * 1.05',
    baselineValue: baselineMetrics.titleJsTransferredBytes.median,
    candidateValue: candidateMetrics.titleJsTransferredBytes.median,
    evaluate: (before, after) => after <= before * 1.05,
    note: 'CDP Network.loadingFinished encodedDataLength; uncompressed harness server.',
  }),
  budgetCheck({
    id: 'frame-p95',
    name: '120-frame p95',
    budget: 'candidate - baseline <= 5 ms',
    baselineValue: baselineMetrics.frameP95Ms.median,
    candidateValue: candidateMetrics.frameP95Ms.median,
    evaluate: (before, after) => after - before <= 5,
    note: `Sample count is ${baselineMetrics.frameSampleCount.median ?? 'null'} baseline / ${candidateMetrics.frameSampleCount.median ?? 'null'} candidate per run; noisy, no standalone claim.`,
  }),
  budgetCheck({
    id: 'heap-growth',
    name: 'JS heap growth across three remounts',
    budget: 'candidate <= baseline * 1.05',
    baselineValue: baselineMetrics.heapGrowthBytes.median,
    candidateValue: candidateMetrics.heapGrowthBytes.median,
    evaluate: (before, after) => before > 0 && (after - before) / before <= 0.05,
    note: 'Relative budget is not decidable when baseline growth is zero or negative; CDP counters are noisy.',
  }),
  budgetCheck({
    id: 'warm-cache-duplicates-spa-remounts',
    name: 'Duplicate muscular asset responses after warm cache in SPA remounts',
    budget: '0 across all three remount cycles in every run',
    baselineValue: baselineMetrics.remountMuscularAssetResponsesTotal.range?.max ?? null,
    candidateValue: candidateMetrics.remountMuscularAssetResponsesTotal.range?.max ?? null,
    evaluate: (_before, after) => after === 0,
    candidateOnly: true,
    note: 'Baseline muscular asset is unavailable (null), so this is a candidate-only absolute budget; no baseline delta is claimed.',
  }),
  budgetCheck({
    id: 'warm-cache-duplicates-after-reload',
    name: 'Duplicate muscular asset responses after warm reload',
    budget: '0 in every run',
    baselineValue: baselineMetrics.warmReloadMuscularAssetResponses.range?.max ?? null,
    candidateValue: candidateMetrics.warmReloadMuscularAssetResponses.range?.max ?? null,
    evaluate: (_before, after) => after === 0,
    candidateOnly: true,
    note: 'Baseline muscular asset is unavailable (null), so this is a candidate-only absolute budget; no baseline delta is claimed.',
  }),
]

const threeBudget = !numericAllowed
  ? noClaim('harness SHA or checked-out SHA mismatch; boolean verdict withheld')
  : candidateThree.length && candidateThree.every(value => value === false)
    ? { status: 'PASS', reason: '' }
    : { status: 'FAIL', reason: 'Three.js runtime tokens found in the title entry chunk.' }

budgets.push({
  id: 'three-out-of-title-entry',
  name: 'Three.js remains out of the title-screen entry',
  budget: 'false',
  baseline: baselineThree,
  candidate: candidateThree,
  status: threeBudget.status,
  reason: threeBudget.reason,
  note: 'Runtime token scan of the built entry chunk.',
})

budgets.push({
  id: 'muscular-timing-delta',
  name: 'First/remount time to data-muscular-ready=true delta',
  budget: 'no numeric delta claim',
  baseline: {
    first: baselineMetrics.firstMuscularReadyMs.status,
    remount: baselineMetrics.remountMuscularReadyMs.status,
  },
  candidate: {
    firstMedianMs: candidateMetrics.firstMuscularReadyMs.median,
    remountMedianMs: candidateMetrics.remountMuscularReadyMs.median,
  },
  delta: null,
  status: 'NO-CLAIM',
  reason: 'Approved baseline e03d321 has no chapter 2 or muscular asset; its timings are null and are not treated as zero.',
  note: '',
})

const failedBudgets = budgets.filter(check => check.status === 'FAIL').map(check => check.id)
const noClaimBudgets = budgets.filter(check => check.status === 'NO-CLAIM').map(check => check.id)
const verdict = !numericAllowed
  ? 'NO-CLAIM: harness SHA or checked-out SHA mismatch; numeric verdicts withheld.'
  : failedBudgets.length
    ? `AUTOMATED BUDGET FAIL: ${failedBudgets.join(', ')}. This is not an M2 acceptance decision.`
    : 'AUTOMATED BUDGET CHECKS PASS. This is not an M2 acceptance decision.'

const summary = {
  generatedAt: new Date().toISOString(),
  scope: 'Automated budget comparison only; no final M2 acceptance claim.',
  sources: {
    baselineDir,
    baselineFiles: baselineFiles.names,
    candidateDir,
    candidateFiles: candidateFiles.names,
    outputPath,
  },
  harness: {
    file: 'scripts/measure-performance.mjs',
    sha256: harnessMatch ? harnessShas[0] : null,
    allShas: harnessShas,
    exactMatch: harnessMatch,
  },
  shas: {
    baselineHeads: unique(baseline.map(run => run.repository?.headSha ?? null)),
    baselineExpected: unique(baseline.map(run => run.repository?.expectedSha ?? null)),
    baselineShaMatches: baselineShaMatches,
    candidateHeads: unique(candidate.map(run => run.repository?.headSha ?? null)),
    candidateExpected: unique(candidate.map(run => run.repository?.expectedSha ?? null)),
    candidateShaMatches: candidateShaMatches,
  },
  ports: {
    baselineConfigured: unique(baseline.map(run => run.harness?.configuredPort ?? null)),
    baselineActual: unique(baseline.map(run => run.harness?.actualPort ?? null)),
    candidateConfigured: unique(candidate.map(run => run.harness?.configuredPort ?? null)),
    candidateActual: unique(candidate.map(run => run.harness?.actualPort ?? null)),
  },
  runCounts: { baseline: baseline.length, candidate: candidate.length },
  entryChunks: {
    baseline: unique(baseline.map(run => run.bundle?.entryChunk ?? null)),
    candidate: unique(candidate.map(run => run.bundle?.entryChunk ?? null)),
  },
  baseline: {
    label: unique(baseline.map(run => run.harness?.label ?? null))[0] ?? null,
    measuredAt: unique(baseline.map(run => run.measuredAt ?? null)),
    metrics: baselineMetrics,
  },
  candidate: {
    label: unique(candidate.map(run => run.harness?.label ?? null))[0] ?? null,
    measuredAt: unique(candidate.map(run => run.measuredAt ?? null)),
    metrics: candidateMetrics,
  },
  budgets,
  failedBudgets,
  noClaimBudgets,
  manualReview: {
    id: 'p1-memory-resource-lifecycle',
    status: 'not decidable from counters',
    evidence: 'Counters record behavior only. No viewer/challenge runtime was changed by this Bot9 patch and no lifecycle verdict is inferred.',
  },
  noClaimItems: [
    'Muscular timing deltas: baseline values are null and are not compared as zero.',
    'Frame p50/p95, frames over 32 ms, long-task counts, and JS heap deltas are noisy; sample counts are recorded and no standalone cross-tree claim is made.',
    'P1 memory/resource-lifecycle finding: not decidable from counters.',
    'Final M2 acceptance: not decided by this comparison.',
  ],
  verdict,
}

await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, `${JSON.stringify(summary, null, 2)}\n`)
console.log(JSON.stringify({
  outputPath,
  harnessMatch,
  baselineShaMatches,
  candidateShaMatches,
  failedBudgets,
  noClaimBudgets,
  verdict,
}, null, 2))
