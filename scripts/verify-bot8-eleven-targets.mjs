/**
 * Bot8 — MYSTERIO complementary verification for the 187/240 candidate.
 *
 * Browser-free. Verifies the parent/subdivision render-plan contract and the
 * eleven HEPHESTUS batch 7-9 evidence records. It does not accept anatomy,
 * change registry/coverage counts, claim browser proof, or replace JUDGEMAN.
 */

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import {
  planMuscularVisibility,
  sortedIds,
} from '../src/components/muscleSubdivisionVisibility.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = join(root, 'public/assets/anatomy/muscular')
const viewport = readFileSync(join(root, 'src/components/Viewport.tsx'), 'utf8')
const sha256 = buffer => createHash('sha256').update(buffer).digest('hex')
const readJson = relative => JSON.parse(readFileSync(join(root, relative), 'utf8'))

const checks = []
function check(name, passed, detail = '') {
  checks.push({ name, passed: Boolean(passed), detail })
}

function record(id, parentId, sourceMeshId) {
  return {
    structure: { id, parentId },
    association: { sourceMeshId },
  }
}

function sameIds(actual, expected) {
  const left = sortedIds(actual)
  const right = sortedIds(expected)
  return left.length === right.length && left.every((id, index) => id === right[index])
}

const PARENT = 'anatomy:muscle:digastric:left'
const CHILD_A = 'anatomy:muscle:digastric:anterior:left'
const CHILD_B = 'anatomy:muscle:digastric:posterior:left'
const OTHER = 'anatomy:muscle:depressor-supercilii:left'
const parentRecord = record(PARENT, undefined, 'parent.glb')
const childARecord = record(CHILD_A, PARENT, 'child-a.glb')
const childBRecord = record(CHILD_B, PARENT, 'child-b.glb')
const otherRecord = record(OTHER, undefined, 'other.glb')
const allRecords = [parentRecord, childARecord, childBRecord, otherRecord]
const allSources = ['parent.glb', 'child-a.glb', 'child-b.glb', 'other.glb']

function runPlan({ visible, loaded, layer = 'muscular' }) {
  return planMuscularVisibility({
    records: allRecords,
    visibleIds: new Set(visible),
    loadedSourceIds: new Set(loaded),
    layer,
  })
}

// 1. All parent/child surfaces available and visible: only children render.
{
  const plan = runPlan({ visible: [PARENT, CHILD_A, CHILD_B, OTHER], loaded: allSources })
  check('complete subdivision set suppresses parent surface', plan.suppressedParentIds.has(PARENT))
  check('complete subdivision set renders children without parent duplication',
    sameIds(plan.renderedIds, [CHILD_A, CHILD_B, OTHER]) && !plan.renderedIds.has(PARENT))
  check('complete subdivision set is ready', plan.ready)
}

// 2. Children filtered out: the whole parent stays rendered and selectable.
{
  const plan = runPlan({ visible: [PARENT, OTHER], loaded: allSources })
  check('filtered children restore parent surface',
    plan.renderedIds.has(PARENT) && !plan.suppressedParentIds.has(PARENT))
  check('filtered children do not render hidden subdivisions',
    !plan.renderedIds.has(CHILD_A) && !plan.renderedIds.has(CHILD_B))
  check('filtered children keep plan ready', plan.ready)
}

// 3. Children unavailable while parent mesh exists: parent is the honest fallback.
{
  const plan = runPlan({
    visible: [PARENT, CHILD_A, CHILD_B, OTHER],
    loaded: ['parent.glb', 'other.glb'],
  })
  check('unavailable children fall back to parent',
    plan.renderedIds.has(PARENT) && !plan.suppressedParentIds.has(PARENT))
  check('the loaded whole parent satisfies readiness without hidden children', plan.ready)
  check('unavailable children are not synthesized',
    !plan.renderedIds.has(CHILD_A) && !plan.renderedIds.has(CHILD_B))
}

// 4. Only one of two children is available: keep the whole parent and report incomplete loading.
{
  const plan = runPlan({
    visible: [PARENT, CHILD_A, CHILD_B, OTHER],
    loaded: ['parent.glb', 'child-a.glb', 'other.glb'],
  })
  check('partial availability retains the whole parent without duplication',
    !plan.suppressedParentIds.has(PARENT) && plan.renderedIds.has(PARENT))
  check('partial availability does not overlay a child on the whole',
    sameIds(plan.renderedIds, [PARENT, OTHER]))
  check('partial availability is ready through the loaded whole parent', plan.ready)
}

// 5. One child filtered out while the other is rendered: no hidden child fit.
{
  const plan = runPlan({ visible: [PARENT, CHILD_A, OTHER], loaded: allSources })
  check('filtered sibling keeps the whole parent',
    !plan.suppressedParentIds.has(PARENT) && plan.renderedIds.has(PARENT))
  check('filtered sibling is not rendered or required',
    sameIds(plan.renderedIds, [PARENT, OTHER]) && plan.ready)
}

// 6. Exact child isolation: no parent or sibling surface is substituted.
{
  const plan = runPlan({ visible: [CHILD_B], loaded: allSources })
  check('exact child isolation renders only that child',
    sameIds(plan.renderedIds, [CHILD_B]) && !plan.suppressedParentIds.has(PARENT))
  check('exact child isolation is ready', plan.ready)
}

// 7. Skeleton layer never sneaks muscular parent/subdivision surfaces into view.
{
  const plan = runPlan({ visible: [PARENT, CHILD_A, CHILD_B, OTHER], loaded: allSources, layer: 'skeleton' })
  check('skeleton layer renders no muscular surfaces', plan.renderedRecords.length === 0)
}

// Source contract: the viewer consumes the plan and keeps identity exact.
check('Viewport imports the pure render-plan module',
  /import \{ planMuscularVisibility, sortedIds \} from '\.\/muscleSubdivisionVisibility\.mjs'/.test(viewport))
check('muscle meshes are driven by the render plan',
  /renderPlan\.renderedRecords\.flatMap/.test(viewport) && !/renderedMuscleRecords/.test(viewport))
check('muscular readiness is driven by the render plan',
  /const muscularReady = !hasMuscularLayer \|\| renderPlan\.ready/.test(viewport))
check('parent suppression depends on visible and loaded children',
  /if \(!visible\.has\(parentId\)\) continue/.test(readFileSync(join(root, 'src/components/muscleSubdivisionVisibility.mjs'), 'utf8'))
  && /visible\.has\(record\.structure\.id\)/.test(readFileSync(join(root, 'src/components/muscleSubdivisionVisibility.mjs'), 'utf8'))
  && /loaded\.has\(record\.association\.sourceMeshId\)/.test(readFileSync(join(root, 'src/components/muscleSubdivisionVisibility.mjs'), 'utf8')))
check('selection remains exact, never parent-to-child',
  /const selected = selectedId === structure\.id/.test(viewport) && !/parentId === selectedId/.test(viewport))
check('assessment highlights the exact target or its complete replacement geometry',
  /const target = assessmentIds \? isolationId : selectedId/.test(viewport) && /renderPlan\.renderableChildrenByParent\.get\(target\)/.test(viewport))
check('camera fit never bypasses the rendered-record filter',
  /renderPlan\.renderedRecords\.flatMap/.test(viewport) && !/muscularRecords\.flatMap\(\(\{ structure, association \}\)/.test(viewport))
check('viewer exposes suppression state for scoped regression',
  /data-muscular-suppressed-parents=\{sortedIds\(renderPlan\.suppressedParentIds\)\.join\('\|'\)\}/.test(viewport)
  && /data-muscular-render-plan-ready=\{renderPlan\.ready \? 'true' : 'false'\}/.test(viewport))

// 2. Eleven delivered targets: manifest identity, hashes and explicit negative gates.
const targetBatches = [
  {
    manifest: 'm3-head-neck-batch7.manifest.json',
    ids: [
      'anatomy:muscle:depressor-supercilii:left',
      'anatomy:muscle:depressor-supercilii:right',
    ],
  },
  {
    manifest: 'm3-head-neck-batch8.manifest.json',
    ids: ['anatomy:muscle:transversus-menti:unpaired'],
  },
  {
    manifest: 'm3-head-neck-batch9.manifest.json',
    ids: [
      'anatomy:muscle:occipitofrontalis:frontal:left',
      'anatomy:muscle:occipitofrontalis:frontal:right',
      'anatomy:muscle:occipitofrontalis:occipital:left',
      'anatomy:muscle:occipitofrontalis:occipital:right',
      'anatomy:muscle:digastric:anterior:left',
      'anatomy:muscle:digastric:anterior:right',
      'anatomy:muscle:digastric:posterior:left',
      'anatomy:muscle:digastric:posterior:right',
    ],
  },
]

let deliveredTargetCount = 0
for (const batch of targetBatches) {
  const manifest = readJson(join('public/assets/anatomy/muscular', batch.manifest))
  const assetPath = join(assetDir, manifest.runtime.url.replace(/^\/+/, '').replace(/^assets\/anatomy\/muscular\//, ''))
  const bytes = existsSync(assetPath) ? readFileSync(assetPath) : Buffer.alloc(0)
  const meshIds = manifest.meshes.map(mesh => mesh.structureId)
  check(`${manifest.assetId} runtime hash`, bytes.length > 0 && sha256(bytes) === manifest.runtime.sha256, manifest.runtime.sha256)
  check(`${manifest.assetId} credits file present`,
    existsSync(join(assetDir, manifest.creditsFile ?? '')))
  check(`${manifest.assetId} negative geometry gates`,
    manifest.validation?.syntheticSubstitute === false
    && manifest.validation?.arbitraryPartition === false
    && manifest.validation?.mirroredSubstitute === false)
  for (const id of batch.ids) {
    const mesh = manifest.meshes.find(entry => entry.structureId === id)
    check(`${id} exact mesh identity`, Boolean(mesh), mesh?.assetId ?? '')
    check(`${id} provenance hash`,
      Boolean(mesh?.sourceGeometrySha256 && mesh?.geometrySha256 && mesh?.sourceNodeName))
    deliveredTargetCount += mesh ? 1 : 0
  }
  check(`${manifest.assetId} no duplicate target meshes`,
    new Set(meshIds).size === meshIds.length)
}
check('eleven delivered targets accounted for', deliveredTargetCount === 11, String(deliveredTargetCount))

// 3. Parent identities for the eight batch 9 subdivisions remain registered.
const subdivisionParents = {
  'anatomy:muscle:occipitofrontalis:frontal:left': 'anatomy:muscle:occipitofrontalis:left',
  'anatomy:muscle:occipitofrontalis:frontal:right': 'anatomy:muscle:occipitofrontalis:right',
  'anatomy:muscle:occipitofrontalis:occipital:left': 'anatomy:muscle:occipitofrontalis:left',
  'anatomy:muscle:occipitofrontalis:occipital:right': 'anatomy:muscle:occipitofrontalis:right',
  'anatomy:muscle:digastric:anterior:left': 'anatomy:muscle:digastric:left',
  'anatomy:muscle:digastric:anterior:right': 'anatomy:muscle:digastric:right',
  'anatomy:muscle:digastric:posterior:left': 'anatomy:muscle:digastric:left',
  'anatomy:muscle:digastric:posterior:right': 'anatomy:muscle:digastric:right',
}
const parentMeshIds = new Set()
for (const manifestName of [
  'm3-head-neck-batch3.manifest.json',
  'head-neck-batch-1.manifest.json',
  'swallowing-muscles.manifest.json',
]) {
  const manifest = readJson(join('public/assets/anatomy/muscular', manifestName))
  for (const mesh of manifest.meshes) parentMeshIds.add(mesh.structureId)
}
for (const [childId, parentId] of Object.entries(subdivisionParents)) {
  check(`${childId} parent mesh registered`, parentMeshIds.has(parentId), parentId)
}

// 4. Reconciliation evidence is the frozen 187/240 candidate, not an acceptance claim.
const integration = readJson('docs/m3/M3-HEAD-NECK-INTEGRATION-VERIFICATION.json')
const runtime = readJson('docs/m3/runtime-coverage.json')
check('frozen integration verifier passed',
  integration.status === 'PASS' && integration.totals.failed === 0
  && integration.totals.passed === integration.totals.checks)
check('187/240 candidate is unchanged',
  integration.coverage.denominator === 240
  && integration.coverage.integrated === 187
  && runtime.headNeckCurriculumTargets === 240
  && runtime.headNeckPlayableTargets === 187)
check('unverified anatomy is not counted as accepted',
  integration.coverage.runtimeOutsideBasis === 0
  && runtime.advancedItemCount === 0)

// 5. Exercise the real catalog records without a browser or a preview server.
const targetIds = targetBatches.flatMap(batch => batch.ids)
const parentIds = Array.from(new Set(Object.values(subdivisionParents)))
const vite = await createServer({
  configFile: false,
  logLevel: 'silent',
  appType: 'custom',
  server: { middlewareMode: true, watch: null },
})
try {
  const { getMuscularAssociationRecords } = await vite.ssrLoadModule('/src/components/muscularViewer.ts')
  const records = getMuscularAssociationRecords()
  const recordsById = new Map(records.map(entry => [entry.structure.id, entry]))
  const missingTargetIds = targetIds.filter(id => !recordsById.has(id))
  check('all eleven targets are catalog records', missingTargetIds.length === 0, missingTargetIds.join('; '))
  const missingParentIds = parentIds.filter(id => !recordsById.has(id))
  check('all subdivision parents are catalog records', missingParentIds.length === 0, missingParentIds.join('; '))

  const targetRecords = targetIds.map(id => recordsById.get(id)).filter(Boolean)
  const parentRecords = parentIds.map(id => recordsById.get(id)).filter(Boolean)
  const loaded = new Set([...targetRecords, ...parentRecords].map(entry => entry.association.sourceMeshId))
  const allVisible = new Set([...targetIds, ...parentIds])

  for (const [childId, parentId] of Object.entries(subdivisionParents)) {
    check(`${childId} declares its catalog parent`,
      recordsById.get(childId)?.structure.parentId === parentId)
  }

  const completePlan = planMuscularVisibility({
    records,
    visibleIds: allVisible,
    loadedSourceIds: loaded,
    layer: 'muscular',
  })
  check('catalog complete-set plan renders all eleven children',
    targetIds.every(id => completePlan.renderedIds.has(id)))
  check('catalog complete-set plan suppresses every registered parent',
    parentIds.every(id => completePlan.suppressedParentIds.has(id))
    && parentIds.every(id => !completePlan.renderedIds.has(id)))
  check('catalog complete-set plan is ready', completePlan.ready)

  const parentOnlyPlan = planMuscularVisibility({
    records,
    visibleIds: new Set(parentIds),
    loadedSourceIds: loaded,
    layer: 'muscular',
  })
  check('catalog parent-only fallback renders every parent',
    parentIds.every(id => parentOnlyPlan.renderedIds.has(id))
    && parentIds.every(id => !parentOnlyPlan.suppressedParentIds.has(id)))
  check('catalog parent-only fallback renders no children',
    Object.keys(subdivisionParents).every(id => !parentOnlyPlan.renderedIds.has(id)))

  for (const childId of Object.keys(subdivisionParents)) {
    const exactPlan = planMuscularVisibility({
      records,
      visibleIds: new Set([childId]),
      loadedSourceIds: loaded,
      layer: 'muscular',
    })
    check(`${childId} exact isolation has one catalog surface`,
      exactPlan.renderedIds.size === 1 && exactPlan.renderedIds.has(childId))
  }
} finally {
  await vite.close()
}

const failed = checks.filter(entry => !entry.passed)
for (const entry of checks) {
  console.log(`${entry.passed ? 'PASS' : 'FAIL'}  ${entry.name}${entry.detail ? ` — ${entry.detail}` : ''}`)
}
if (failed.length > 0) {
  console.error(`\nBot8 eleven-target verification failed (${failed.length}/${checks.length}): ${failed.map(entry => entry.name).join('; ')}`)
  process.exit(1)
}
console.log(`\nBot8 eleven-target verification passed: ${checks.length}/${checks.length} checks.`)
console.log('Evidence only: no anatomy acceptance, registry edit, browser run, merge or runtime adoption.')
