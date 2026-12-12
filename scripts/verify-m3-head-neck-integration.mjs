// Offline, deterministic verification for the Bot10 HEPHESTUS (Bot2) head/neck
// integration. It does not approve anatomy or claim complete M3 coverage.
//
// Usage: node scripts/verify-m3-head-neck-integration.mjs

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const baselineCommit = 'e03d321fff2f3ee2d2e0d6ee6566c6539b008556'
const geometryCommit = 'e46a5d11913401e162bda37d7a3bc69b2cb95a69'
const batch78GeometryCommit = '587f324a9abd315bdc5e648c4e3f47fd3336d8d1'
const outputPath = process.argv[2] ?? path.join(repoRoot, 'docs', 'm3', 'M3-HEAD-NECK-INTEGRATION-VERIFICATION.json')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const inventoryDir = path.join(repoRoot, 'docs', 'm3', 'inventory')
const bundleNames = Array.from({ length: 9 }, (_, index) => `m3-head-neck-batch${index + 1}`)

const sha256 = value => createHash('sha256').update(value).digest('hex')
const lfHash = value => sha256(value.toString('utf8').replace(/\r\n/g, '\n'))
const crlfHash = value => sha256(value.toString('utf8').replace(/\r?\n/g, '\r\n'))
const readJson = file => JSON.parse(readFileSync(file, 'utf8'))
const duplicates = values => [...new Set(values.filter((value, index) => values.indexOf(value) !== index))]
const sameSet = (left, right) => left.length === right.length &&
  new Set(left).size === new Set(right).size &&
  left.every(value => new Set(right).has(value))

const checks = []
const check = (name, pass, detail = '') => checks.push({ name, pass, detail })

const server = await createServer({
  configFile: false,
  logLevel: 'silent',
  appType: 'custom',
  server: { middlewareMode: true, watch: null },
})

try {
  const { muscleStructures, muscleStructuresById } = await server.ssrLoadModule('/src/data/muscleAnatomy.ts')
  const { m3HeadNeckStructures, M3_HEAD_NECK_ASSOCIATION_IDS } =
    await server.ssrLoadModule('/src/data/m3HeadNeckStructures.ts')
  const { muscularCurriculum, muscularProgressLessons } =
    await server.ssrLoadModule('/src/components/muscularCurriculumSource.ts')
  const { HEAD_NECK_LESSON_ID, HEAD_NECK_REQUIRED_COUNT, HEAD_NECK_REQUIRED_IDS, HEAD_NECK_LEGACY_ID_ALIASES } =
    await server.ssrLoadModule('/src/data/headNeckCurriculum.ts')
  const { getMuscleFact, muscleFactFields } = await server.ssrLoadModule('/src/data/muscularFacts.ts')
  const { muscleVisualProfilesById } = await server.ssrLoadModule('/src/visual-profiles.ts')
  const { muscleAttachmentBones } = await server.ssrLoadModule('/src/data/muscleAttachmentBones.ts')

  const manifests = bundleNames.map(name => readJson(path.join(assetDir, `${name}.manifest.json`)))
  const reports = bundleNames.map((_, index) => readJson(
    path.join(inventoryDir, `head-neck-batch${index + 1}-records.json`),
  ))
  const baseline = readJson(path.join(inventoryDir, 'head-neck-coverage.baseline.json'))
  const current = readJson(path.join(inventoryDir, 'head-neck-coverage.json'))
  const runtimeSnapshot = readJson(path.join(repoRoot, 'docs', 'm3', 'runtime-coverage.json'))
  const reconciliation = readJson(path.join(repoRoot, 'docs', 'm3', 'head-neck-geometry-reconciliation.json'))

  // Frozen geometry and sourced records.
  const geometryEvidence = manifests.map(manifest => {
    const relativeUrl = manifest.runtime.url.replace(/^\/+/, '')
    const assetPath = path.join(repoRoot, 'public', relativeUrl)
    const exists = existsSync(assetPath)
    const bytes = exists ? readFileSync(assetPath) : Buffer.alloc(0)
    return {
      assetId: manifest.assetId,
      url: manifest.runtime.url,
      expectedSha256: manifest.runtime.sha256,
      actualSha256: sha256(bytes),
      bytes: bytes.length,
      exists,
      meshCount: manifest.meshes.length,
    }
  })
  check('nine geometry bundles', manifests.length === 9 && reports.length === 9)
  for (const entry of geometryEvidence) {
    check(`${entry.assetId} runtime asset`, entry.exists &&
      entry.actualSha256 === entry.expectedSha256, entry.actualSha256)
  }
  for (let index = 0; index < bundleNames.length; index += 1) {
    const name = bundleNames[index]
    const manifest = manifests[index]
    const report = reports[index]
    const recordIds = report.records.map(record => record.id)
    const meshIds = manifest.meshes.map(mesh => mesh.structureId)
    check(`${name} records and meshes`, report.records.length === manifest.meshes.length &&
      sameSet(recordIds, meshIds), `${recordIds.length} records / ${meshIds.length} meshes`)
    check(`${name} unique record IDs`, duplicates(recordIds).length === 0)
  }

  // Accepted identities come from three disjoint transitions in the frozen
  // baseline: rows already in incompleteIds, promoted scope-review rows, and
  // the unpaired transversus menti identity that replaced two retired rows.
  const m3Ids = m3HeadNeckStructures.map(structure => structure.id)
  const currentIncomplete = new Set(current.incompleteIds)
  const baselineIncomplete = new Set(baseline.incompleteIds)
  const baselineById = new Map(baseline.entries.map(entry => [entry.id, entry]))
  const newlyIntegrated = baseline.incompleteIds.filter(id =>
    current.entries.find(entry => entry.id === id)?.status === 'integrated')
  // CYBERPSYCO ACOLYTE ee6b70c: two bilateral rows were retired in favour of
  // one unpaired midline identity. That rename is a classification migration,
  // not a newly unresolved regression, so it is accounted for explicitly.
  const retiredToUnpaired = new Map([
    ['anatomy:muscle:transversus-menti:left', 'anatomy:muscle:transversus-menti:unpaired'],
    ['anatomy:muscle:transversus-menti:right', 'anatomy:muscle:transversus-menti:unpaired'],
  ])
  const promotedScopeIds = current.entries.filter(entry =>
    entry.designation === 'scope-review' && entry.status !== 'integrated').map(entry => entry.id)
  const promotedAndIntegratedScopeIds = current.entries.filter(entry =>
    entry.designation === 'scope-review' &&
    baselineById.get(entry.id)?.status === 'incomplete' &&
    entry.status === 'integrated').map(entry => entry.id)
  const transversusMentiCanonicalId = 'anatomy:muscle:transversus-menti:unpaired'
  const classificationReplacementIds = [...new Set(retiredToUnpaired.values())]
  const acceptedTransitionIds = new Set([
    ...newlyIntegrated,
    ...promotedAndIntegratedScopeIds,
    ...classificationReplacementIds,
  ])
  const allowedNewIncompleteIds = [...promotedScopeIds, ...classificationReplacementIds]
  const regressedIds = current.incompleteIds.filter(id =>
    !baselineIncomplete.has(id) && !allowedNewIncompleteIds.includes(id))
  check('67 accepted runtime structures', m3Ids.length === 67)
  check('accepted runtime IDs unique', duplicates(m3Ids).length === 0)
  check('accepted IDs derive from frozen evidence transitions',
    m3Ids.every(id => acceptedTransitionIds.has(id)),
    `${acceptedTransitionIds.size} transition candidates / ${m3Ids.length} accepted`)
  check('no ID regressed to incomplete', regressedIds.length === 0, regressedIds.join(', '))
  check('remaining promoted scope rows are curriculum-only unresolved targets',
    promotedScopeIds.length === 14 && promotedScopeIds.every(id =>
      HEAD_NECK_REQUIRED_IDS.includes(id) && !muscleStructuresById.has(id)),
    `${promotedScopeIds.length} promoted rows unresolved`)
  check('transversus menti reclassification migrates both retired rows',
    [...retiredToUnpaired.keys()].every(id => baselineIncomplete.has(id) && !currentIncomplete.has(id)))
  check('transversus menti is one integrated canonical row',
    HEAD_NECK_REQUIRED_IDS.includes(transversusMentiCanonicalId) &&
    current.entries.find(entry => entry.id === transversusMentiCanonicalId)?.status === 'integrated' &&
    !currentIncomplete.has(transversusMentiCanonicalId) &&
    !HEAD_NECK_REQUIRED_IDS.some(id => id.startsWith('anatomy:muscle:transversus-menti:left') ||
      id.startsWith('anatomy:muscle:transversus-menti:right')) &&
    muscleStructuresById.has(transversusMentiCanonicalId))
  check('transversus menti retired IDs are migration aliases only',
    Object.keys(HEAD_NECK_LEGACY_ID_ALIASES).length === 2 &&
    Object.values(HEAD_NECK_LEGACY_ID_ALIASES).every(id => id === transversusMentiCanonicalId) &&
    Object.keys(HEAD_NECK_LEGACY_ID_ALIASES).every(id => !HEAD_NECK_REQUIRED_IDS.includes(id)))
  check('all accepted IDs integrated', m3Ids.every(id =>
    current.entries.find(entry => entry.id === id)?.status === 'integrated'))

  // Runtime registration, geometry, sourced facts and licence provenance.
  const allIds = muscleStructures.map(structure => structure.id)
  check('runtime IDs unique', duplicates(allIds).length === 0)
  check('M3 IDs registered in runtime', m3Ids.every(id => muscleStructuresById.has(id)))
  const allAssociationIds = muscleStructures.flatMap(structure =>
    structure.meshAssociations.map(association => association.id))
  check('mesh association IDs unique', duplicates(allAssociationIds).length === 0)
  check('67 M3 mesh associations', M3_HEAD_NECK_ASSOCIATION_IDS.length === 67)
  const expectedSubdivisions = [
    'anatomy:muscle:occipitofrontalis:frontal:left',
    'anatomy:muscle:occipitofrontalis:frontal:right',
    'anatomy:muscle:occipitofrontalis:occipital:left',
    'anatomy:muscle:occipitofrontalis:occipital:right',
    'anatomy:muscle:digastric:anterior:left',
    'anatomy:muscle:digastric:anterior:right',
    'anatomy:muscle:digastric:posterior:left',
    'anatomy:muscle:digastric:posterior:right',
  ]
  const subdivisionProblems = expectedSubdivisions.flatMap(id => {
    const structure = muscleStructuresById.get(id)
    if (!structure) return [`${id}: not registered`]
    const problems = []
    if (structure.parentId !== id.replace(/:(frontal|occipital|anterior|posterior):/, ':')) {
      problems.push(`${id}: wrong parent ${structure.parentId}`)
    }
    if (!['selectable-head', 'selectable-part'].includes(structure.subdivisionRole ?? '')) {
      problems.push(`${id}: missing selectable subdivision role`)
    }
    if (!structure.meshAssociations.some(association => /batch9\.glb$/.test(association.url))) {
      problems.push(`${id}: no authored Batch 9 mesh`)
    }
    return problems
  })
  check('Batch 9 bellies are independently selectable subdivisions',
    subdivisionProblems.length === 0, subdivisionProblems.slice(0, 5).join('; '))
  const geometryProblems = m3HeadNeckStructures.flatMap(structure => {
    const problems = []
    if (!structure.selectable || structure.assetReadiness !== 'available') {
      problems.push(`${structure.id}: not selectable/available`)
    }
    if (structure.meshAssociations.length !== 1) {
      problems.push(`${structure.id}: ${structure.meshAssociations.length} associations`)
    }
    for (const association of structure.meshAssociations) {
      if (!association.sourceMeshId || !association.nodePath ||
          !/^\/assets\//.test(association.url) || !/^[a-f0-9]{64}$/.test(association.runtimeSha256 ?? '')) {
        problems.push(`${structure.id}: incomplete mesh association`)
      }
      const manifest = manifests.find(candidate => candidate.runtime.url === association.url)
      if (!manifest || manifest.runtime.sha256 !== association.runtimeSha256) {
        problems.push(`${structure.id}: manifest hash mismatch`)
      }
    }
    return problems
  })
  check('M3 geometry association integrity', geometryProblems.length === 0, geometryProblems.slice(0, 5).join('; '))

  const factFields = ['location', ...muscleFactFields]
  const missingFacts = m3HeadNeckStructures.flatMap(structure => factFields
    .filter(field => !(getMuscleFact(structure, field)?.references ?? [])
      .some(reference => /^https:\/\//.test(reference.url)))
    .map(field => `${structure.id}:${field}`))
  check('all M3 facts have sourced references', missingFacts.length === 0, missingFacts.slice(0, 5).join(', '))
  const encyclopediaOnly = m3HeadNeckStructures.flatMap(structure => muscleFactFields
    .filter(field => {
      const sources = getMuscleFact(structure, field)?.references
      return sources?.length && sources.every(source => new URL(source.url).hostname.endsWith('.wikipedia.org'))
    })
    .map(field => `${structure.id}:${field}`))
  check('every M3 fact has a source beyond Wikipedia', encyclopediaOnly.length === 0, encyclopediaOnly.slice(0, 5).join(', '))
  const badReviews = m3HeadNeckStructures.flatMap(structure => structure.references
    .filter(reference => reference.reviewStatus !== 'reviewed' || !/^https:\/\//.test(reference.url))
    .map(reference => `${structure.id}:${reference.id}`))
  check('runtime references marked reviewed', badReviews.length === 0, badReviews.slice(0, 5).join(', '))
  const secondaryTitles = m3HeadNeckStructures.flatMap(structure => structure.references
    .filter(reference => reference.title.includes('[source record: reviewed-secondary]'))
    .map(reference => `${structure.id}:${reference.id}`))
  check('reviewed-secondary sources carry title caveat', secondaryTitles.length > 0,
    `${secondaryTitles.length} marked references`)

  const batch5 = m3HeadNeckStructures.map(structure => ({
    structure,
    note: JSON.parse(structure.sourceNote),
  })).filter(entry => entry.note.bundle === 'm3-head-neck-batch5')
  const licenceCounts = {}
  for (const { note } of batch5) licenceCounts[note.license.id] = (licenceCounts[note.license.id] ?? 0) + 1
  check('batch 5 per-node licences retained', licenceCounts['CC BY-SA 4.0'] === 4 &&
    licenceCounts['CC BY-SA 2.1 JP'] === 10 &&
    licenceCounts['3D Slicer License (BSD-style); notice retained'] === 4,
    JSON.stringify(licenceCounts))
  check('no batch 5 node inherits bundle licence URL', batch5.every(({ note }) => {
    const expected = note.license.id === 'CC BY-SA 4.0'
      ? 'https://creativecommons.org/licenses/by-sa/4.0/'
      : note.license.id === 'CC BY-SA 2.1 JP'
        ? 'https://creativecommons.org/licenses/by-sa/2.1/jp/'
        : 'https://www.slicer.org/wiki/LICENSE'
    return note.license.url === expected
  }))
  const missingVisualProfiles = m3HeadNeckStructures.filter(structure =>
    !muscleVisualProfilesById.has(structure.visualProfileId)).map(structure => structure.id)
  check('M3 visual profiles registered', missingVisualProfiles.length === 0,
    missingVisualProfiles.slice(0, 5).join(', '))
  const synthesizedAttachments = m3HeadNeckStructures.filter(structure =>
    muscleAttachmentBones(structure.id).size > 0).map(structure => structure.id)
  check('no synthesized attachment markers', synthesizedAttachments.length === 0,
    synthesizedAttachments.slice(0, 5).join(', '))

  // Licensing evidence files.
  const batch4Manifest = manifests[3]
  const batch5Manifest = manifests[4]
  const creditsHash = lfHash(readFileSync(path.join(assetDir, 'LUCGRN3-CREDITS.md')))
  const licenceEvidence = [
    ['Batch 4 bundle licence', batch4Manifest.licenseFile, batch4Manifest.evidence.licenseFileSha256],
    ['Batch 5 bundle licence', batch5Manifest.licenseFiles.bundle, batch5Manifest.evidence.licenseFileSha256],
    ['Batch 5 Slicer notice', batch5Manifest.licenseFiles.slicerPartB, batch5Manifest.evidence.slicerLicenseFileSha256],
    ['Batch 5 credits', batch5Manifest.licenseFiles.credits, batch5Manifest.evidence.creditsFileSha256],
  ]
  for (const [name, file, expected] of licenceEvidence) {
    const actual = lfHash(readFileSync(path.join(assetDir, file)))
    check(`${name} sha256`, actual === expected, actual)
  }
  check('credits hash consistent across manifests',
    batch4Manifest.evidence.creditsFileSha256 === creditsHash &&
    batch5Manifest.evidence.creditsFileSha256 === creditsHash, creditsHash)

  // Singular user-facing lesson and filtered progress targets.
  const curriculumLessons = muscularCurriculum.MUSCULAR_LESSONS
  const headNeckLessons = curriculumLessons.filter(lesson => lesson.lessonId === HEAD_NECK_LESSON_ID)
  check('one user-facing head/neck lesson', headNeckLessons.length === 1)
  check('regional head lesson removed', !curriculumLessons.some(lesson => lesson.lessonId === 'head'))
  check('frozen head/neck registry count', HEAD_NECK_REQUIRED_IDS.length === HEAD_NECK_REQUIRED_COUNT)
  check('lesson uses exact frozen registry', headNeckLessons.length === 1 &&
    sameSet(headNeckLessons[0].structureIds, HEAD_NECK_REQUIRED_IDS))
  const progressLessons = muscularProgressLessons.filter(lesson => lesson.id === HEAD_NECK_LESSON_ID)
  check('one head/neck progress lesson', progressLessons.length === 1)
  const playableIds = progressLessons[0]?.ids ?? []
  const unavailablePlayableIds = playableIds.filter(id => !muscleStructuresById.has(id))
  check('all playable IDs resolve in runtime', unavailablePlayableIds.length === 0,
    unavailablePlayableIds.slice(0, 5).join(', '))
  check('playable target count recomputed', sameSet(playableIds, current.entries.filter(entry => entry.status === 'integrated').map(entry => entry.id)),
    `${playableIds.length}/${current.integrated}`)
  const assignmentCounts = new Map()
  for (const id of muscularProgressLessons.flatMap(lesson => lesson.ids)) {
    assignmentCounts.set(id, (assignmentCounts.get(id) ?? 0) + 1)
  }
  check('no repeated progress targets',
    [...assignmentCounts].every(([, count]) => count === 1))

  // Recomputed coverage, not a completion claim.
  check('current denominator matches curriculum and baseline is preserved', current.denominator === HEAD_NECK_REQUIRED_COUNT &&
    baseline.denominator === 220)
  check('coverage arithmetic', current.integrated + current.incompleteIds.length === current.denominator,
    `${current.integrated} + ${current.incompleteIds.length} = ${current.denominator}`)
  const expectedIntegrated = current.entries.filter(entry => entry.status === 'integrated').length
  check('recomputed integrated count', current.integrated === expectedIntegrated,
    `${current.integrated}/${expectedIntegrated}`)
  check('recomputed unresolved count', current.incompleteIds.length === HEAD_NECK_REQUIRED_COUNT - expectedIntegrated,
    `${current.incompleteIds.length}/${HEAD_NECK_REQUIRED_COUNT - expectedIntegrated}`)
  check('no runtime IDs outside inventory', current.runtimeOutsideBasis.length === 0)
  check('runtime snapshot has no missing coverage', runtimeSnapshot.missingRuntimeCoverage.length === 0)
  check('runtime snapshot has no unresolved empty lesson', runtimeSnapshot.unresolvedEmptyLessons.length === 0)
  check('runtime snapshot has no duplicate targets', runtimeSnapshot.repeatedTargets.length === 0)
  check('runtime snapshot target counts',
    runtimeSnapshot.headNeckCurriculumTargets === HEAD_NECK_REQUIRED_COUNT &&
    runtimeSnapshot.headNeckPlayableTargets === expectedIntegrated &&
    runtimeSnapshot.headNeckLessonId === HEAD_NECK_LESSON_ID,
    `${runtimeSnapshot.headNeckCurriculumTargets}/${runtimeSnapshot.headNeckPlayableTargets}`)
  check('QA remains pending', runtimeSnapshot.status === 'implemented-runtime-only' &&
    runtimeSnapshot.comprehensiveDenominator === null &&
    runtimeSnapshot.records.every(record => record.independentReleaseQA === 'pending'))

  // Accepted/rejected overlap dispositions from the frozen reconciliation.
  const totals = reconciliation.totals
  check('Kilo/Batch 1 overlap recorded', totals.kiloDeliveredBot2Batch1Overlap.length === 2)
  check('Kilo/Batch 5 overlap recorded', totals.kiloBp3dBot2Overlap.length === 6)
  const bot2AssetUrls = new Set(manifests.map(manifest => manifest.runtime.url))
  check('M3 associations use Bot2 geometry only', m3HeadNeckStructures.every(structure =>
    structure.meshAssociations.every(association => bot2AssetUrls.has(association.url))),
    `${bot2AssetUrls.size} accepted bundles`)

  const passed = checks.filter(result => result.pass).length
  const failed = checks.length - passed
  const report = {
    generatedBy: 'scripts/verify-m3-head-neck-integration.mjs',
    status: failed === 0 ? 'PASS' : 'FAIL',
    baselineCommit,
    geometryCommit,
    batch78GeometryCommit,
    totals: { checks: checks.length, passed, failed },
    coverage: {
      denominator: current.denominator,
      integrated: current.integrated,
      unresolved: current.incompleteIds.length,
      runtimeOutsideBasis: current.runtimeOutsideBasis.length,
      playableHeadNeckTargets: playableIds.length,
    },
    acceptedStructureCount: m3Ids.length,
    acceptedStructureIds: m3Ids,
    unresolvedIds: current.incompleteIds,
    overlapDisposition: {
      kiloBatch1: totals.kiloDeliveredBot2Batch1Overlap,
      kiloBatch5: totals.kiloBp3dBot2Overlap,
      rejectedSubstitutes: [
        'anatomy:muscle:uvular-muscle:unpaired',
        'anatomy:muscle:transverse-arytenoid:left',
        'anatomy:muscle:transverse-arytenoid:right',
      ],
    },
    evidence: {
      baselineCoverageSha256: {
        lf: lfHash(readFileSync(path.join(inventoryDir, 'head-neck-coverage.baseline.json'))),
        crlf: crlfHash(readFileSync(path.join(inventoryDir, 'head-neck-coverage.baseline.json'))),
      },
      geometry: geometryEvidence,
      creditsFileSha256: creditsHash,
    },
    checks,
    nonClaims: [
      'This verifies integration wiring, evidence integrity and recomputed inventory coverage only.',
      'It does not approve anatomy, complete Milestone 3, or certify independent release QA.',
    ],
  }
  mkdirSync(path.dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`)
  console.log(JSON.stringify({
    outputPath: path.relative(repoRoot, outputPath),
    status: report.status,
    checks: report.totals,
    coverage: report.coverage,
  }, null, 2))
  if (failed > 0) process.exitCode = 1
} finally {
  await server.close()
}
