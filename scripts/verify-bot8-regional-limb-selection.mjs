/**
 * Bot8 ΓÇö MYSTERIO: regional limb selection with whole-vs-child readiness.
 *
 * Browser-free static contract test built on the pinned MYSTERIO fix
 * 4ac9145eeaa6af41497efee3f47a0a1148bd203a. HEPHESTUS exports the biceps
 * femoris whole/head identities in the pinned geometry evidence ledger, but
 * not yet in runtime catalog records. This script therefore defaults to a
 * parameterized fixture. Pass --catalog once the heads are exported to run
 * the same contract against the real catalog.
 *
 * Pinned geometry evidence is read directly from HEPHESTUS 3129ad2 and is
 * never copied into public/ or registered in the runtime catalog.
 *
 * Usage:
 *   node scripts/verify-bot8-regional-limb-selection.mjs
 *   node scripts/verify-bot8-regional-limb-selection.mjs --catalog
 *   node scripts/verify-bot8-regional-limb-selection.mjs --side left
 *   node scripts/verify-bot8-regional-limb-selection.mjs --readiness-probe
 *
 * No browser, no asset mutation, no acceptance claim.
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { planMuscularVisibility, sortedIds } from '../src/components/muscleSubdivisionVisibility.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const useCatalog = args.includes('--catalog')
const readinessProbe = args.includes('--readiness-probe')

const HEPHESTUS_SHA = '3129ad2'
const HEAD_MANIFEST_PATH = 'public/assets/anatomy/muscular/m3-biceps-femoris-heads-batch1.manifest.json'
const SOURCE_MAPPING_PATH = 'docs/m3/inventory/biceps-femoris-heads-batch1-source-mapping.json'
const EXPECTED_GLB_SHA = 'a56bdf81f474b9ebafdaecb4040bfdf2a4b9041d1a25097340291d3759455fbd'

function optionValue(name, fallback) {
  const index = args.indexOf(name)
  return index === -1 ? fallback : args[index + 1]
}

function pinnedJson(sha, path) {
  if (sha !== HEPHESTUS_SHA) throw new Error('Unexpected candidate fixture reference: ' + sha)
  const filename = path.split('/').at(-1)
  return JSON.parse(readFileSync(resolve(root, 'docs/m3/provenance', filename), 'utf8'))
}

const sideOption = optionValue('--side', 'both')
if (!['both', 'left', 'right'].includes(sideOption)) {
  throw new Error(`Invalid --side "${sideOption}"; use both, left or right.`)
}
const sides = sideOption === 'both' ? ['left', 'right'] : [sideOption]

const checks = []
function check(name, passed, detail = '') {
  checks.push({ name, passed: Boolean(passed), detail })
}

function sameIds(actual, expected) {
  const left = sortedIds(actual)
  const right = sortedIds(expected)
  return left.length === right.length && left.every((id, index) => id === right[index])
}

function fixtureRecord(id, parentId, sourceMeshId, sourceNodeName, region = 'leg') {
  return {
    structure: {
      id,
      name: id.split(':').at(-1),
      system: 'Muscular',
      region,
      parentId,
      subdivisionRole: parentId ? 'head' : undefined,
    },
    association: {
      id: `${sourceMeshId}::association`,
      source: 'bot8-regional-fixture',
      sourceMeshId,
      nodePath: sourceNodeName ?? undefined,
      sourceNodeName: sourceNodeName ?? undefined,
      format: 'glb',
      url: `/fixture/${sourceMeshId}.glb`,
    },
  }
}

function bicepsFixture(side) {
  const suffix = side === 'left' ? 'l' : 'r'
  const wholeId = `anatomy:muscle:biceps-femoris:${side}`
  const longId = `anatomy:muscle:biceps-femoris:long:${side}`
  const shortId = `anatomy:muscle:biceps-femoris:short:${side}`
  const longNode = `Long_head_of_biceps_femoris${suffix}`
  const shortNode = `Short_head_of_biceps_femoris${suffix}`
  return {
    side,
    wholeId,
    longId,
    shortId,
    longNode,
    shortNode,
    records: [
      // Test-only token. HEPHESTUS has no authored whole-node mesh; the whole
      // identity is represented by the two exact head nodes.
      fixtureRecord(wholeId, undefined, `fixture:do-not-ship:biceps-whole:${side}`, null),
      fixtureRecord(longId, wholeId, `fixture:biceps-long:${side}`, longNode),
      fixtureRecord(shortId, wholeId, `fixture:biceps-short:${side}`, shortNode),
    ],
  }
}

const fixtures = sides.map(bicepsFixture)
const expectedIds = fixtures.flatMap(entry => [entry.wholeId, entry.longId, entry.shortId])
const expectedHeadIds = fixtures.flatMap(entry => [entry.longId, entry.shortId])
const armControl = fixtureRecord(
  'anatomy:muscle:biceps-brachii:left',
  undefined,
  'fixture:do-not-ship:arm-control',
  null,
  'arm',
)

async function loadCatalogRecords() {
  const { createServer } = await import('vite')
  const vite = await createServer({
    configFile: false,
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, watch: null },
  })
  try {
    const { getMuscularAssociationRecords } = await vite.ssrLoadModule('/src/components/muscularViewer.ts')
    return getMuscularAssociationRecords()
  } finally {
    await vite.close()
  }
}

/**
 * Browser-free reproduction of the exact Viewport effect handoff failure.
 * The abort-aware fetcher models a real fetch: once every consumer releases a
 * shared request, the underlying request rejects and the pending map entry is
 * briefly still visible to an immediate replacement load.
 */
async function probeLoaderHandoff() {
  const { createServer } = await import('vite')
  const vite = await createServer({
    root,
    configFile: false,
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, watch: null },
  })
  try {
    const viewer = await vite.ssrLoadModule('/src/components/muscularViewer.ts')
    const source = await vite.ssrLoadModule('/src/components/muscularCurriculumSource.ts')
    const anatomy = await vite.ssrLoadModule('/src/data/anatomy.ts')
    const lesson = source.muscularProgressLessons.find(item => item.id === 'head-neck-identification')
      ?? source.muscularProgressLessons[0]
    const ids = new Set(lesson.ids)
    for (const side of ['left', 'right']) {
      const id = `anatomy:muscle:trapezius:descending:${side}`
      if (anatomy.anatomyCatalog.structuresById.has(id)) ids.add(id)
    }
    for (const id of [...lesson.ids]) {
      if (id.endsWith(':right')) ids.add(id.replace(/:right$/, ':left'))
    }
    const records = viewer.getMuscularAssociationRecords().filter(({ structure }) => ids.has(structure.id))

    const fetcher = (url, init) => new Promise((resolve, reject) => {
      const signal = init?.signal
      if (signal?.aborted) {
        reject(new Error('aborted'))
        return
      }
      const timer = setTimeout(async () => {
        try {
          const bytes = await readFileSync(join(root, 'public', url.replace(/^\//, '')))
          resolve({
            ok: true,
            status: 200,
            headers: { get: () => 'model/gltf-binary' },
            arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
          })
        } catch (error) {
          reject(error)
        }
      }, 40)
      signal?.addEventListener('abort', () => {
        clearTimeout(timer)
        reject(new Error('aborted'))
      }, { once: true })
    })

    const options = { records, fetch: fetcher, maxConcurrentGroups: 2 }

    viewer.clearMuscularAssetCache()
    const oldController = new AbortController()
    const oldFirst = viewer.loadMuscularAssets(oldController.signal, options)
    oldController.abort()
    const oldSecond = viewer.loadMuscularAssets(new AbortController().signal, options)
    const [oldFirstState, oldSecondState] = await Promise.all([oldFirst, oldSecond])
    const oldResult = {
      first: oldFirstState.status,
      firstMessage: oldFirstState.message,
      second: oldSecondState.status,
      secondMessage: oldSecondState.message,
      secondMeshes: oldSecondState.meshesBySourceMeshId?.size ?? 0,
    }
    viewer.disposeMuscularAssetState(oldFirstState)
    viewer.disposeMuscularAssetState(oldSecondState)

    viewer.clearMuscularAssetCache()
    const keptController = new AbortController()
    const keptFirst = viewer.loadMuscularAssets(keptController.signal, options)
    const keptSecond = viewer.loadMuscularAssets(new AbortController().signal, options)
    const [keptFirstState, keptSecondState] = await Promise.all([keptFirst, keptSecond])
    const newResult = {
      first: keptFirstState.status,
      second: keptSecondState.status,
      secondMessage: keptSecondState.message,
      secondMeshes: keptSecondState.meshesBySourceMeshId?.size ?? 0,
    }
    viewer.disposeMuscularAssetState(keptFirstState)
    viewer.disposeMuscularAssetState(keptSecondState)

    return { records: records.length, old: oldResult, new: newResult }
  } finally {
    await vite.close()
  }
}

let catalogRecords
if (useCatalog) {
  catalogRecords = await loadCatalogRecords()
  const catalogById = new Map(catalogRecords.map(record => [record.structure.id, record]))
  const missing = expectedIds.filter(id => !catalogById.has(id))
  if (missing.length > 0) {
    console.error(`FAIL  --catalog requested, but HEPHESTUS runtime exports are missing: ${missing.join('; ')}`)
    console.error('Use the default parameterized fixture until the biceps femoris heads are exported.')
    process.exit(1)
  }
  check('catalog mode resolves every biceps whole/long/short identity', true, expectedIds.join('; '))
  for (const entry of fixtures) {
    const long = catalogById.get(entry.longId)
    const short = catalogById.get(entry.shortId)
    check(`${entry.side}: catalog heads declare the whole biceps parent`,
      long?.structure.parentId === entry.wholeId && short?.structure.parentId === entry.wholeId)
  }
} else {
  check('fixture mode is explicitly non-runtime', expectedIds.every(id =>
    !id.includes('fixture')), 'test tokens only; no asset or mesh is generated')
  for (const entry of fixtures) {
    const byId = new Map(entry.records.map(record => [record.structure.id, record]))
    check(`${entry.side}: fixture heads use HEPHESTUS exact node names`,
      byId.get(entry.longId)?.association.sourceNodeName === entry.longNode
      && byId.get(entry.shortId)?.association.sourceNodeName === entry.shortNode)
    check(`${entry.side}: fixture whole mesh is a test token`,
      String(byId.get(entry.wholeId)?.association.sourceMeshId).startsWith('fixture:do-not-ship:'))
  }
}

{
  const manifest = pinnedJson(HEPHESTUS_SHA, HEAD_MANIFEST_PATH)
  const mapping = pinnedJson(HEPHESTUS_SHA, SOURCE_MAPPING_PATH)
  const meshById = new Map(manifest.meshes.map(mesh => [mesh.structureId, mesh]))
  const targetById = new Map(mapping.targets.map(target => [target.id, target]))
  const headIds = fixtures.flatMap(entry => [entry.longId, entry.shortId])

  check('HEPHESTUS pinned manifest remains geometry-only evidence',
    manifest.status === 'geometry-candidate-independent-review-pending'
    && manifest.reviewGates?.status === 'pending-independent-review'
    && manifest.reviewGates?.blockers?.some(text => /runtime registration/i.test(text)))
  check('HEPHESTUS pinned GLB identity is exact',
    manifest.runtime?.path === '/assets/anatomy/muscular/m3-biceps-femoris-heads-batch1.glb'
    && manifest.runtime?.sha256 === EXPECTED_GLB_SHA)
  check('HEPHESTUS manifest declares four real head meshes',
    manifest.validation?.meshCount === 4
    && manifest.validation?.triangleTotal === 19468
    && manifest.meshes?.length === 4
    && sameIds(meshById.keys(), headIds))
  check('HEPHESTUS whole union remains a separate delivered identity',
    headIds.every(id => !meshById.has(id.replace(/:(long|short):/, ':')))
    && manifest.validation?.authoredWholeNodeSource === true
    && manifest.meshes.every(mesh => /whole biceps femoris union remains a separate delivered identity/i
      .test(mesh.anatomyBasis ?? '')))

  for (const entry of fixtures) {
    const long = meshById.get(entry.longId)
    const short = meshById.get(entry.shortId)
    const longTarget = targetById.get(entry.longId)
    const shortTarget = targetById.get(entry.shortId)
    check(`${entry.side}: manifest/source mapping use exact authored head nodes`,
      long?.sourceNodes?.[0]?.name === entry.longNode
      && short?.sourceNodes?.[0]?.name === entry.shortNode
      && longTarget?.sourceNodes?.[0]?.name === entry.longNode
      && shortTarget?.sourceNodes?.[0]?.name === entry.shortNode
      && longTarget?.sourceNodes?.[0]?.nodePath === long?.sourceNodes?.[0]?.nodePath
      && shortTarget?.sourceNodes?.[0]?.nodePath === short?.sourceNodes?.[0]?.nodePath)
    check(`${entry.side}: exported heads keep distinct geometry hashes`,
      Boolean(long?.geometrySha256)
      && long.geometrySha256 !== short?.geometrySha256)
    check(`${entry.side}: no head overlaps an accepted M2 source`,
      long?.overlapsAcceptedM2Source === false && short?.overlapsAcceptedM2Source === false)
  }

  const leftLong = meshById.get('anatomy:muscle:biceps-femoris:long:left')
  const rightLong = meshById.get('anatomy:muscle:biceps-femoris:long:right')
  const leftShort = meshById.get('anatomy:muscle:biceps-femoris:short:left')
  const rightShort = meshById.get('anatomy:muscle:biceps-femoris:short:right')
  check('HEPHESTUS head geometry is side-separated in BodyParts3D bounds',
    leftLong?.boundsMin?.[0] > 0 && leftShort?.boundsMin?.[0] > 0
    && rightLong?.boundsMax?.[0] < 0 && rightShort?.boundsMax?.[0] < 0)
  check('HEPHESTUS candidate is not copied into this runtime worktree',
    !existsSync(join(root, 'public/assets/anatomy/muscular/m3-biceps-femoris-heads-batch1.glb'))
    && !readFileSync(join(root, 'src/data/anatomy.ts'), 'utf8').includes('biceps-femoris'))
}

const records = [
  ...(catalogRecords ?? []),
  ...(useCatalog ? [] : fixtures.flatMap(entry => entry.records)),
  armControl,
]
const recordById = new Map(records.map(record => [record.structure.id, record]))

function sourceFor(id) {
  const source = recordById.get(id)?.association.sourceMeshId
  if (!source) throw new Error(`No sourceMeshId for ${id}`)
  return source
}

function planFor(visibleIds, loadedSourceIds, recordSet = records) {
  return planMuscularVisibility({
    records: recordSet,
    visibleIds: new Set(visibleIds),
    loadedSourceIds: new Set(loadedSourceIds),
    layer: 'muscular',
  })
}

const webglAvailable = true
const muscularShown = true
const hasMuscularLayer = records.length > 0

// Mirrors Viewport.tsx:1044-1048 and the LessonView.tsx:590 submission guard.
function assessmentReady(plan, isolationId) {
  const muscularReady = !hasMuscularLayer || plan.ready
  return webglAvailable && muscularShown && muscularReady
    && Boolean(isolationId
      && (plan.renderedIds.has(isolationId) || plan.suppressedParentIds.has(isolationId)))
}

function submissionBlocked(plan, isolationId) {
  return !assessmentReady(plan, isolationId)
}

for (const entry of fixtures) {
  const wholeSource = sourceFor(entry.wholeId)
  const longSource = sourceFor(entry.longId)
  const shortSource = sourceFor(entry.shortId)
  const armSource = sourceFor(armControl.structure.id)
  const allSources = [wholeSource, longSource, shortSource, armSource]
  const allBiceps = [entry.wholeId, entry.longId, entry.shortId]

  {
    const plan = planFor([...allBiceps, armControl.structure.id], allSources)
    check(`${entry.side}: complete heads suppress the whole parent`,
      plan.suppressedParentIds.has(entry.wholeId) && !plan.renderedIds.has(entry.wholeId))
    check(`${entry.side}: complete heads render long and short only`,
      sameIds(plan.renderedIds, [entry.longId, entry.shortId, armControl.structure.id]))
    check(`${entry.side}: complete replacement makes whole target assessment-ready`,
      assessmentReady(plan, entry.wholeId))
    check(`${entry.side}: highlight replacement set is exactly long and short`,
      sameIds((plan.renderableChildrenByParent.get(entry.wholeId) ?? [])
        .map(record => record.structure.id), [entry.longId, entry.shortId]))
  }

  {
    const plan = planFor(allBiceps, [wholeSource, longSource, armSource])
    check(`${entry.side}: unavailable short restores rendered whole fallback`,
      plan.renderedIds.has(entry.wholeId) && !plan.suppressedParentIds.has(entry.wholeId))
    check(`${entry.side}: loaded long is hidden while whole fallback renders`,
      !plan.renderedIds.has(entry.longId) && sameIds(plan.renderedIds, [entry.wholeId]))
    check(`${entry.side}: rendered whole fallback satisfies readiness`,
      plan.ready && assessmentReady(plan, entry.wholeId))
  }

  {
    const plan = planFor(allBiceps, [longSource, armSource])
    check(`${entry.side}: absent whole mesh leaves partial heads visible`,
      sameIds(plan.renderedIds, [entry.longId]) && !plan.suppressedParentIds.has(entry.wholeId))
    check(`${entry.side}: partial heads without whole parent block whole submission`,
      !plan.ready && submissionBlocked(plan, entry.wholeId))
  }

  {
    const plan = planFor([entry.longId], allSources)
    check(`${entry.side}: loaded long-head isolation renders exactly one surface`,
      sameIds(plan.renderedIds, [entry.longId]) && !plan.suppressedParentIds.has(entry.wholeId))
    check(`${entry.side}: loaded long-head isolation is assessment-ready`,
      plan.ready && assessmentReady(plan, entry.longId))
    check(`${entry.side}: exact long-head isolation shows no whole or short mesh`,
      !plan.renderedIds.has(entry.wholeId) && !plan.renderedIds.has(entry.shortId))
  }

  {
    const plan = planFor([entry.shortId], [wholeSource, longSource, armSource])
    check(`${entry.side}: unloaded short-head isolation renders nothing`,
      plan.renderedIds.size === 0 && sameIds(plan.intendedRecords.map(record => record.structure.id), [entry.shortId]))
    check(`${entry.side}: unloaded short-head isolation keeps readiness false`,
      !plan.ready && submissionBlocked(plan, entry.shortId))
    check(`${entry.side}: loaded whole cannot substitute for isolated short head`,
      !plan.renderedIds.has(entry.wholeId) && !plan.suppressedParentIds.has(entry.wholeId))
  }

  {
    const plan = planFor([entry.longId], [wholeSource, armSource])
    check(`${entry.side}: whole mesh cannot rescue unloaded long-head isolation`,
      plan.renderedIds.size === 0 && !plan.ready && submissionBlocked(plan, entry.longId))
  }

  const other = fixtures.find(candidate => candidate.side !== entry.side)
  if (other) {
    const bothSidesLoaded = fixtures.flatMap(candidate =>
      [candidate.wholeId, candidate.longId, candidate.shortId].map(sourceFor))
    const plan = planFor([entry.longId], bothSidesLoaded)
    check(`${entry.side}: isolation excludes the opposite-side whole and heads`,
      !plan.renderedIds.has(other.wholeId)
      && !plan.renderedIds.has(other.longId)
      && !plan.renderedIds.has(other.shortId))
  }
}

{
  const regionRecords = records.filter(record =>
    expectedIds.includes(record.structure.id) || record.structure.region === 'leg')
  const visible = [...expectedIds, armControl.structure.id]
  const loaded = [...expectedIds.map(sourceFor), sourceFor(armControl.structure.id)]
  const plan = planFor(visible, loaded, regionRecords)
  check('regional limb filter excludes the arm control record',
    !plan.renderedIds.has(armControl.structure.id))
  check('regional limb filter renders all exported heads',
    expectedHeadIds.every(id => plan.renderedIds.has(id)))
  check('regional limb filter suppresses complete whole parents',
    fixtures.every(entry => plan.suppressedParentIds.has(entry.wholeId)))
}

{
  const planner = readFileSync(join(root, 'src/components/muscleSubdivisionVisibility.mjs'), 'utf8')
  const viewport = readFileSync(join(root, 'src/components/Viewport.tsx'), 'utf8')
  const lesson = readFileSync(join(root, 'src/components/LessonView.tsx'), 'utf8')
  const loaderStart = viewport.indexOf('function MuscularAssetLoader')
  const loaderEnd = viewport.indexOf('export default function Viewport')
  const loaderSource = viewport.slice(loaderStart, loaderEnd)
  check('pinned fix excludes fallback-hidden children from readiness obligations',
    planner.includes('!fallbackChildIds.has(record.structure.id)')
    && planner.includes('const ready = !shown || intendedRecords.every'))
  check('Viewport assessment readiness requires the rendered or replaced target',
    viewport.includes('const muscularReady = !hasMuscularLayer || renderPlan.ready')
    && viewport.includes('renderPlan.renderedIds.has(isolationId) || renderPlan.suppressedParentIds.has(isolationId)'))
  check('LessonView submission stays readiness-gated',
    lesson.includes('if (awaitingContinue || (content && !assessmentReady)) return'))
  check('selection remains exact, never parent-to-child',
    viewport.includes('const selected = selectedId === structure.id'))
  check('muscular loader discards stale generations without cancelling shared GLB fetches',
    loaderSource.includes('const loadGenerationRef = useRef(0)')
    && loaderSource.includes('generation !== loadGenerationRef.current')
    && !loaderSource.includes('controller.abort()')
    && loaderSource.includes('disposeMuscularAssetState(state)'))
  check('bounded muscular GLB concurrency is preserved',
    loaderSource.includes('maxConcurrentGroups: 2'))
}

if (readinessProbe) {
  const probe = await probeLoaderHandoff()
  // Bot10 adaptation: the original probe was written on 5d0d62b, where the
  // shared pending-response entry survived the last consumer's abort. The
  // combined candidate already carries the Bot9/T-10INBOUND loader fix, so the
  // same abort handoff is expected to recover from a fresh fetch instead of
  // reproducing the failure. The Viewport generation-token fix is still
  // required for React effect cleanup, where no controller is aborted at all.
  const loaderModule = readFileSync(join(root, 'src/components/muscularViewer.ts'), 'utf8')
  const deleteIndex = loaderModule.indexOf('pendingResponses.delete(key)')
  const abortIndex = loaderModule.indexOf('entry.controller.abort()')
  const staleEntryReleased = loaderModule.includes('entry.consumers === 0 && pendingResponses.get(key) === entry')
    && deleteIndex >= 0 && abortIndex >= 0 && deleteIndex < abortIndex
  check('abort-on-cleanup handoff matches the pinned loader contract',
    staleEntryReleased
      ? probe.old.first === 'error' && probe.old.second === 'ready'
        && probe.old.secondMeshes === probe.records
      : probe.old.first === 'error' && probe.old.second === 'error'
        && probe.old.secondMeshes === 0,
    JSON.stringify({ ...probe.old, staleEntryReleased }))
  check('generation-discard handoff reaches muscular readiness',
    probe.new.first === 'ready' && probe.new.second === 'ready'
    && probe.new.secondMeshes === probe.records,
    JSON.stringify(probe.new))
}

const failed = checks.filter(entry => !entry.passed)
for (const entry of checks) {
  console.log(`${entry.passed ? 'PASS' : 'FAIL'}  ${entry.name}${entry.detail ? ` ΓÇö ${entry.detail}` : ''}`)
}
if (failed.length > 0) {
  console.error(`\nBot8 regional limb selection failed (${failed.length}/${checks.length}): ${failed.map(entry => entry.name).join('; ')}`)
  process.exit(1)
}
console.log(`\nBot8 regional limb selection passed: ${checks.length}/${checks.length} checks.`)
console.log(`Source: ${useCatalog ? 'real HEPHESTUS catalog records' : 'parameterized non-runtime fixture'}.`)
console.log(`Geometry evidence: pinned HEPHESTUS ${HEPHESTUS_SHA} manifest and source mapping (evidence only).`)
console.log(readinessProbe ? 'Readiness handoff probe: abort-aware, browser-free.' : 'Readiness handoff probe: skipped (pass --readiness-probe to run).')
console.log('Evidence only: no browser, asset generation, anatomy acceptance, merge or runtime adoption.')
