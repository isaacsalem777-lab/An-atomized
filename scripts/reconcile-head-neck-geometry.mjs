// Reconcile Kilo geometry discovery with Bot2 Batch 1 and the Kilo-delivered
// suboccipital/posterior-neck bundle. This is a read-only evidence report.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const readJson = relative => JSON.parse(readFileSync(path.join(repoRoot, relative), 'utf8'))
const kiloRoot = process.env.M3_HN_KILO_ROOT
  ?? 'research-inputs/worktrees/head-neck-kilo'
const readExternalJson = relative => JSON.parse(readFileSync(path.join(kiloRoot, relative), 'utf8'))

const coverage = readJson('docs/m3/inventory/head-neck-coverage.json')
const availability = readJson('docs/m3/inventory/head-neck-geometry-availability.json')
const geometryIndex = readJson('docs/m3/head-neck-geometry-index.json')
const bp3dAnalysis = readJson('docs/m3/inventory/bp3d-unmatched-analysis.json')
const kiloManifest = readJson('public/assets/anatomy/muscular/suboccipital-posterior-neck.manifest.json')
const kiloBp3dManifest = readExternalJson('public/assets/anatomy/muscular/bp3d-palate-pharynx.manifest.json')
const bot2Manifest = readJson('public/assets/anatomy/muscular/m3-head-neck-batch1.manifest.json')
const bot2Batch2Manifest = readJson('public/assets/anatomy/muscular/m3-head-neck-batch2.manifest.json')
const bot2Batch3Manifest = readJson('public/assets/anatomy/muscular/m3-head-neck-batch3.manifest.json')
const bot2Batch4Manifest = readJson('public/assets/anatomy/muscular/m3-head-neck-batch4.manifest.json')
const bot2Batch5Manifest = readJson('public/assets/anatomy/muscular/m3-head-neck-batch5.manifest.json')
const bot2Batch6Manifest = readJson('public/assets/anatomy/muscular/m3-head-neck-batch6.manifest.json')

const unique = values => [...new Set(values)]
const intersection = (a, b) => a.filter(value => b.has(value))
const set = values => new Set(values)
const groupBy = (values, keyFor) => values.reduce((groups, value) => {
  const key = keyFor(value)
  ;(groups[key] ??= []).push(value)
  return groups
}, {})

const requiredIncomplete = coverage.incompleteIds
const requiredSet = set(requiredIncomplete)
const kiloCandidates = availability.targets
  .filter(target => target.classification.startsWith('extractable'))
  .map(target => target.id)
const kiloAbsent = availability.targets
  .filter(target => target.classification === 'absent')
  .map(target => target.id)
const kiloDelivered = kiloManifest.meshes.map(mesh => mesh.structureId)
const kiloBp3dDelivered = kiloBp3dManifest.meshes.map(mesh => mesh.structureId)
const bot2Batch1 = bot2Manifest.meshes.map(mesh => mesh.structureId)
const bot2Batch2 = bot2Batch2Manifest.meshes.map(mesh => mesh.structureId)
const bot2Batch3 = bot2Batch3Manifest.meshes.map(mesh => mesh.structureId)
const bot2Batch4 = bot2Batch4Manifest.meshes.map(mesh => mesh.structureId)
const bot2Batch5 = bot2Batch5Manifest.meshes.map(mesh => mesh.structureId)
const bot2Batch6 = bot2Batch6Manifest.meshes.map(mesh => mesh.structureId)
const bot2All = [...bot2Batch1, ...bot2Batch2, ...bot2Batch3, ...bot2Batch4, ...bot2Batch5, ...bot2Batch6]
const covered = unique([...kiloDelivered, ...kiloBp3dDelivered, ...bot2All])
const coveredSet = set(covered)

const indexById = new Map(geometryIndex.records.map(record => [record.id, record]))
const remainingRequired = requiredIncomplete.filter(id => !coveredSet.has(id))
const remainingKiloCandidates = kiloCandidates.filter(id => !coveredSet.has(id))
const remainingRequiredKiloCandidates = remainingKiloCandidates.filter(id => requiredSet.has(id))
const remainingScopeReviewKiloCandidates = remainingKiloCandidates.filter(id => !requiredSet.has(id))
const kiloAbsentResolvedByBot2 = intersection(kiloAbsent, set(bot2All))
const kiloAbsentStillRequired = intersection(kiloAbsent, set(remainingRequired))
const kiloBp3dBot2Overlap = intersection(kiloBp3dDelivered, set(bot2All))
const bp3dVerifiedIds = set([...bp3dAnalysis.results, ...bp3dAnalysis.extraRequiredResults]
  .filter(result => result.status === 'bp3d-mesh-verified')
  .map(result => result.id))

const readinessFor = id => {
  if (bp3dVerifiedIds.has(id)) return 'bp3d-4-mesh-verified-batch-6'
  const fromKilo = availability.targets.find(target => target.id === id)
  const fromIndex = indexById.get(id)
  if (fromIndex?.readiness) return fromIndex.readiness
  if (fromKilo?.classification === 'extractable') return 'pinned-candidate-pending'
  return fromKilo?.classification ?? 'unknown'
}

const report = {
  generatedBy: 'scripts/reconcile-head-neck-geometry.mjs',
  purpose: 'Deduplicate Kilo and Bot2 head/neck geometry work; identify remaining required work and external-discovery scope.',
  inputs: {
    coverage: 'docs/m3/inventory/head-neck-coverage.json',
    kiloAvailability: 'docs/m3/inventory/head-neck-geometry-availability.json',
    bot2Index: 'docs/m3/head-neck-geometry-index.json',
    bp3dUnmatchedAnalysis: 'docs/m3/inventory/bp3d-unmatched-analysis.json',
    kiloDeliveredManifest: 'public/assets/anatomy/muscular/suboccipital-posterior-neck.manifest.json',
    kiloBp3dManifest: `${kiloRoot}/public/assets/anatomy/muscular/bp3d-palate-pharynx.manifest.json`,
    kiloBp3dHandoff: `${kiloRoot}/docs/m3/bp3d-bot2-handoff.md`,
    bot2Batch1Manifest: 'public/assets/anatomy/muscular/m3-head-neck-batch1.manifest.json',
    bot2Batch2Manifest: 'public/assets/anatomy/muscular/m3-head-neck-batch2.manifest.json',
    bot2Batch3Manifest: 'public/assets/anatomy/muscular/m3-head-neck-batch3.manifest.json',
    bot2Batch4Manifest: 'public/assets/anatomy/muscular/m3-head-neck-batch4.manifest.json',
    bot2Batch5Manifest: 'public/assets/anatomy/muscular/m3-head-neck-batch5.manifest.json',
    bot2Batch6Manifest: 'public/assets/anatomy/muscular/m3-head-neck-batch6.manifest.json',
  },
  totals: {
    requiredIncomplete: requiredIncomplete.length,
    kiloExtractableCandidates: kiloCandidates.length,
    kiloExtractableRequired: kiloCandidates.filter(id => requiredSet.has(id)).length,
    kiloExtractableScopeReview: kiloCandidates.filter(id => !requiredSet.has(id)).length,
    kiloAbsent: kiloAbsent.length,
    kiloAbsentRequired: kiloAbsent.filter(id => requiredSet.has(id)).length,
    kiloDeliveredInstances: kiloDelivered.length,
    kiloBp3dDeliveredInstances: kiloBp3dDelivered.length,
    bot2Batch1Instances: bot2Batch1.length,
    bot2Batch2Instances: bot2Batch2.length,
    bot2Batch3Instances: bot2Batch3.length,
    bot2Batch4Instances: bot2Batch4.length,
    bot2Batch5Instances: bot2Batch5.length,
    bot2Batch6Instances: bot2Batch6.length,
    kiloDeliveredBot2Batch1Overlap: intersection(kiloDelivered, set(bot2Batch1)),
    kiloBp3dBot2Overlap: kiloBp3dBot2Overlap,
    bp3dMeshVerifiedRequired: intersection([...bp3dVerifiedIds], requiredSet).length,
    uniqueCoveredRequired: intersection(covered, requiredSet).length,
    remainingRequired: remainingRequired.length,
    remainingKiloCandidates: remainingKiloCandidates.length,
    remainingRequiredKiloCandidates: remainingRequiredKiloCandidates.length,
    remainingScopeReviewKiloCandidates: remainingScopeReviewKiloCandidates.length,
    kiloAbsentResolvedByBot2: kiloAbsentResolvedByBot2.length,
    kiloAbsentStillRequired: kiloAbsentStillRequired.length,
  },
  sets: {
    kiloDelivered,
    kiloBp3dDelivered,
    bot2Batch1,
    bot2Batch2,
    bot2Batch3,
    bot2Batch4,
    bot2Batch5,
    bot2Batch6,
    kiloBp3dBot2Overlap,
    remainingKiloCandidates,
    remainingRequiredKiloCandidates,
    remainingScopeReviewKiloCandidates,
    remainingRequired,
    kiloAbsentResolvedByBot2,
    kiloAbsentStillRequired,
  },
  remainingRequiredByReadiness: groupBy(remainingRequired, readinessFor),
  claims: [
    'Kilo delivered 14 suboccipital/posterior-neck instances (7 bilateral muscles) and 7 BP3D palate/pharynx instances; Bot2 Batch 1 delivered 22 instances, Batch 2 delivered 2 cricothyroid instances, Batch 3 delivered 4 absorbed-scope facial/scalp instances, Batch 4 delivered 6 licensed external auricular instances, Batch 5 delivered 18 licensed external tongue/palate/ear/neck instances, and Batch 6 delivered 4 BP3D laryngeal instances.',
    'The only overlap between the Kilo suboccipital and Batch 1 delivered sets is spinalis capitis left/right, so it must not be extracted again.',
    'Kilo BP3D overlaps Batch 5 on levator veli palatini, tensor veli palatini and salpingopharyngeus left/right; its uvular-muscle:unpaired node is not a substitute for the required bilateral uvular IDs. These are reported as duplicates and are not double-counted.',
    'Cricothyroid was extracted once in Batch 2 by merging its two true named parts per side; it must not be re-extracted as oblique/straight parts.',
    'Batch 3 was rebuilt to merge only the verified Frontalis and Occipitalis bellies into occipitofrontalis; epicranial aponeurosis (TA2 2059) and temporoparietalis (TA2 2058) are excluded. Levator_nasolabialis is a verified TA2 2082 / TA98 A04.1.03.032 alias for the canonical LLSAN target.',
    'Batch 4 uses separate licensed whole-muscle nodes for the three extrinsic auricular muscles; the pinned Z-Anatomy FBX exposes only empty extrinsic/intrinsic auricular groups and must not be reused as evidence of absence.',
    'Batch 5 uses exact licensed whole-muscle nodes for styloglossus, palatoglossus, semispinalis capitis, tensor tympani, stapedius, levator/tensor veli palatini, uvular muscle and salpingopharyngeus; per-node upstream licences are retained rather than overwritten by the bundle licence.',
    'Bot2 independently investigated Kilo\'s 89 BP3D-unmatched rows plus required rows outside that list; only oblique arytenoid left/right and thyroarytenoid left/right had ontology-identifiable whole-muscle meshes that passed mesh checks and were not already delivered. Batch 6 publishes those four; transverse arytenoid remains blocked because BP3D has only the unpaired midline FMA46582 / FJ2809 node.',
    'Oblique arytenoid source meshes cross the midline as expected anatomy; laterality is taken from the BP3D side-labelled concept, not a centroid-side threshold. Thyroarytenoid source elements for each side are merged into one selectable whole-muscle mesh.',
    'Kilo marked splenius cervicis and other colli/cervicis aliases absent; Bot2 pinned-node evidence shows those are present in the same FBX.',
    'Kilo marked the rectus/obliquus capitis group extractable and delivered it; Bot2 must not re-extract it.',
    'Absence from MuscularSystem100 is dataset-specific and is not global unavailability.',
  ],
}

writeFileSync(path.join(repoRoot, 'docs', 'm3', 'head-neck-geometry-reconciliation.json'), `${JSON.stringify(report, null, 2)}\n`)

const markdown = `# Head & Neck geometry reconciliation

Generated by \`scripts/reconcile-head-neck-geometry.mjs\`.

## Counts

| Measure | Count |
|---|---:|
| Required incomplete rows | ${report.totals.requiredIncomplete} |
| Kilo extractable candidates | ${report.totals.kiloExtractableCandidates} |
| Kilo extractable required | ${report.totals.kiloExtractableRequired} |
| Kilo extractable scope-review | ${report.totals.kiloExtractableScopeReview} |
| Kilo reported absent | ${report.totals.kiloAbsent} |
| Kilo suboccipital delivered instances | ${report.totals.kiloDeliveredInstances} |
| Kilo BP3D palate/pharynx delivered instances | ${report.totals.kiloBp3dDeliveredInstances} |
| Bot2 Batch 1 instances | ${report.totals.bot2Batch1Instances} |
| Bot2 Batch 2 instances | ${report.totals.bot2Batch2Instances} |
| Bot2 Batch 3 instances | ${report.totals.bot2Batch3Instances} |
| Bot2 Batch 4 instances | ${report.totals.bot2Batch4Instances} |
| Bot2 Batch 5 instances | ${report.totals.bot2Batch5Instances} |
| Bot2 Batch 6 instances | ${report.totals.bot2Batch6Instances} |
| Kilo/Batch 1 duplicate delivered instances | ${report.totals.kiloDeliveredBot2Batch1Overlap.length} |
| Kilo BP3D/Bot2 duplicate delivered instances | ${report.totals.kiloBp3dBot2Overlap.length} |
| BP3D mesh-verified required rows | ${report.totals.bp3dMeshVerifiedRequired} |
| Unique covered required IDs | ${report.totals.uniqueCoveredRequired} |
| Remaining required IDs | ${report.totals.remainingRequired} |
| Remaining Kilo candidates | ${report.totals.remainingKiloCandidates} |
| Remaining required Kilo candidates | ${report.totals.remainingRequiredKiloCandidates} |
| Remaining scope-review Kilo candidates | ${report.totals.remainingScopeReviewKiloCandidates} |
| Kilo-absent IDs resolved by Bot2 alias evidence | ${report.totals.kiloAbsentResolvedByBot2} |
| Kilo-absent required IDs still open | ${report.totals.kiloAbsentStillRequired} |

## Delivered overlap

Kilo suboccipital / Bot2 Batch 1:

${report.totals.kiloDeliveredBot2Batch1Overlap.map(id => `- \`${id}\``).join('\n') || '- none'}

Kilo BP3D palate/pharynx / any Bot2 bundle:

${report.sets.kiloBp3dBot2Overlap.map(id => `- \`${id}\``).join('\n') || '- none'}

## Remaining required Kilo candidates (highest priority)

${report.sets.remainingRequiredKiloCandidates.map(id => `- \`${id}\` (${readinessFor(id)})`).join('\n') || '- none'}

## Remaining scope-review Kilo candidates (deferred)

${report.sets.remainingScopeReviewKiloCandidates.map(id => `- \`${id}\` (${readinessFor(id)})`).join('\n') || '- none'}

## Remaining required work by readiness

${Object.entries(report.remainingRequiredByReadiness).map(([readiness, ids]) => `### ${readiness} (${ids.length})\n\n${ids.map(id => `- \`${id}\``).join('\n')}`).join('\n\n')}

## Interpretation

- Do not re-extract Kilo's delivered 14 instances, the spinalis capitis pair in Bot2 Batch 1, or the cricothyroid pair in Bot2 Batch 2.
- Kilo's classifier missed accepted \`colli\`/\`cervicis\` aliases that Bot2 verified from the same pinned FBX; those are not absent.
- Cricothyroid is now published as two whole-muscle instances built from its true oblique and straight parts; it remains pending owner review for runtime integration.
- Batch 3 resolved four Kilo-absent absorbed-scope IDs from exact pinned Z-Anatomy part nodes; its anatomy mapping remains pending owner review.
- Batch 4 resolved six Kilo-absent extrinsic auricular IDs from licensed, separately named whole-muscle nodes; only geometry, provenance and license evidence are validated, not lesson coverage.
- Batch 5 resolved eighteen Kilo-absent IDs from licensed exact TA2 whole-muscle nodes. BodyParts3D CC BY-SA 2.1 Japan and Open Anatomy 3D Slicer notices are retained; no lesson coverage is claimed.
- Kilo's BP3D palate/pharynx bundle overlaps six Batch 5 IDs; the seventh is an unpaired uvular node that does not satisfy either required bilateral uvular ID. No overlap is counted twice.
- Bot2's 89-row BP3D investigation plus required rows outside that list found four new mesh-verified BP3D whole muscles. Batch 6 publishes oblique arytenoid left/right and thyroarytenoid left/right with no cache re-download or re-extraction.
- Oblique arytenoid meshes cross the midline by anatomy; their BP3D side-labelled concepts supply laterality. Transverse arytenoid remains blocked because only unpaired FMA46582 / FJ2809 exists in BP3D.
- The remaining pinned-source required candidate is transverse arytenoid; the pinned oblique-arytenoid aryepiglottic part is no longer needed as a proxy because Batch 6 uses BP3D whole-muscle nodes.
- Digastric head candidates are scope-review rows and are deferred behind required targets.
- All genuinely absent targets require external licensed-dataset discovery; absence from one dataset is not global unavailability.
`

writeFileSync(path.join(repoRoot, 'docs', 'm3', 'M3-HEAD-NECK-GEOMETRY-RECONCILIATION.md'), markdown)
console.log(JSON.stringify(report.totals, null, 2))
