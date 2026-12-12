import assert from 'node:assert/strict'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'

const [, , runtimePath, ta2Path, outputPath = 'docs/m3/inventory/muscular-completion-ledger.json'] = process.argv
assert(runtimePath && ta2Path, 'Usage: node scripts/snapshot-muscular-completion.mjs <runtime snapshot> <TA2 crosswalk> [output]')
const readJson = async path => JSON.parse(await readFile(path, 'utf8'))
const runtime = await readJson(runtimePath)
const nomenclature = await readJson(ta2Path)
const headNeck = await readJson('docs/m3/inventory/head-neck-coverage.json')
const regional = await readJson('docs/curriculum/muscular/CANONICAL-IDENTITY-LEDGER.json')
const numbered = await readJson('docs/curriculum/muscular/HAND-FOOT-GRANULARITY-DECISION.json')
const holdSource = 'docs/m3/inventory/head-neck-unresolved.md'
const assetFolder = 'public/assets/anatomy/muscular'
const registry = new Map()
const terminologyById = new Map()
const nomenclatureRegions = new Map(nomenclature.entries
  .filter(term => term.disposition === 'region-heading').map(term => [term.ta2, term.name]))

function getRow(id) {
  let row = registry.get(id)
  if (!row) {
    row = { id, evidence: new Set(), reviewIssues: new Set(), candidateModels: [] }
    registry.set(id, row)
  }
  return row
}

for (const term of nomenclature.entries) {
  const verified = term.linked?.map(link => link.id) ?? []
  for (const id of [...verified, ...(term.candidateIds ?? [])]) {
    const match = { ta2: term.ta2, evidence: verified.includes(id) ? 'explicit' : 'name match' }
    if (term.inconstant) match.inconstant = true
    const list = terminologyById.get(id) ?? []
    list.push(match)
    terminologyById.set(id, list)
  }
}
const termByNumber = new Map(nomenclature.entries.map(term => [term.ta2, term]))

for (const record of headNeck.entries) {
  const row = getRow(record.id)
  row.name = record.name
  row.region = 'head and neck'
  row.scope = record.designation
  row.evidence.add(record.inventoryReference)
  if (record.status !== 'integrated') row.evidence.add(holdSource)
}

for (const record of regional.identityRows) {
  for (const id of record.proposedIdentityIds ?? []) {
    const row = getRow(id)
    row.name ??= record.name
    row.region ??= record.bot1Region
    row.scope ??= 'regional proposal'
    row.evidence.add('AXIOM canonical identity ledger')
    if (record.note) row.reviewIssues.add(record.note)
  }
}

const groupingKeys = numbered.decision.classificationOnlyKeys
for (const row of registry.values()) {
  if (groupingKeys.some(key => row.id.startsWith('anatomy:muscle:' + key + ':'))) {
    row.scope = 'classification only'
    row.reviewIssues.add('The group geometry cannot substitute for its numbered structures.')
  }
}

for (const family of numbered.decision.accepted.families) {
  for (const key of family.keys) {
    for (const side of ['left', 'right']) {
      const row = getRow('anatomy:muscle:' + key + ':' + side)
      row.name = key.replaceAll('-', ' ')
      row.region = family.family.startsWith('hand') ? 'hands' : 'feet'
      row.scope = 'numbered individual'
      row.evidence.add('AXIOM hand/foot granularity decision · parent TA2 ' + family.ta2GroupId)
    }
  }
}

function indexManifest(manifest, evidence, include) {
  for (const mesh of manifest.meshes ?? []) {
    const id = mesh.structureId
    if (!id?.startsWith('anatomy:muscle:') || !include(id)) continue
    const row = getRow(id)
    row.name ??= mesh.name ?? mesh.structureName
    row.region ??= mesh.region
    row.scope ??= 'source identity for review'
    const model = {
      evidence, asset: manifest.runtimePath ?? manifest.runtime?.path,
      node: mesh.nodeName ?? mesh.nodePath ?? mesh.name,
    }
    if (!row.candidateModels.some(candidate => candidate.asset === model.asset && candidate.node === model.node)) {
      row.candidateModels.push(model)
    }
  }
}

const runtimeById = new Map(runtime.records.map(record => [record.id, record]))
for (const file of (await readdir(assetFolder)).filter(name => name.endsWith('.manifest.json') || name === 'manifest.json')) {
  const manifest = await readJson(assetFolder + '/' + file)
  indexManifest(manifest, assetFolder + '/' + file, id => !runtimeById.has(id))
}

const regionalEvidence = await readJson('docs/m3/provenance/regional-geometry-candidates.json')
const recovery = regionalEvidence.sourceCommit
const recoveredBatches = regionalEvidence.batches.map(({ batch, bytes, asset, manifest, meshes }) => {
  indexManifest({ runtimePath: asset, meshes }, recovery + ':' + manifest, () => true)
  return { batch, ids: new Set(meshes.map(mesh => mesh.structureId)).size, bytes }
})

const server = await createServer({ logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, watch: null } })
let atlas
let cumulative
try {
  const { muscularAtlasEntries } = await server.ssrLoadModule('/src/components/muscularAtlasSource.ts')
  const { muscularCumulativeLesson } = await server.ssrLoadModule('/src/components/muscularCurriculumSource.ts')
  atlas = muscularAtlasEntries
  cumulative = new Set(muscularCumulativeLesson.structureIds)
} finally {
  await server.close()
}
const atlasByIdentity = new Map()
for (const entry of atlas) {
  if (entry.kind === 'model') atlasByIdentity.set(entry.id, entry)
  else for (const id of entry.identityIds) atlasByIdentity.set(id, entry)
}
for (const record of runtime.records) {
  const row = getRow(record.id)
  row.name = record.name
  row.region = atlasByIdentity.get(record.id)?.region ?? row.region
  row.scope = 'registered'
}
for (const [id, terms] of terminologyById) {
  const row = getRow(id)
  const primary = terms.find(term => term.evidence === 'explicit') ?? terms[0]
  const term = termByNumber.get(primary.ta2)
  row.name ??= term.name
  row.region ??= nomenclatureRegions.get(term.region)
  row.scope ??= 'nomenclature link for review'
  if (terms.some(item => item.inconstant) && !runtimeById.has(id) && row.scope !== 'classification only') {
    row.scope = 'inconstant variant'
  }
}

const identities = [...registry.values()].map(row => {
  const registered = runtimeById.get(row.id)
  const atlasEntry = atlasByIdentity.get(row.id)
  const terms = terminologyById.get(row.id) ?? []
  const geometry = registered?.geometry.length ? 'registered' : row.candidateModels.length ? 'candidate' : 'absent'
  const canonicalName = terms.some(term => term.evidence === 'explicit') ? 'explicit TA2 link'
    : atlasEntry?.kind === 'reference' ? 'sourced atlas nomenclature'
    : terms.length ? 'candidate name match' : 'needs terminology review'
  const factFields = registered ? Object.keys(registered.facts).filter(field => registered.facts[field].length)
    : atlasEntry?.kind === 'reference' ? Object.keys(atlasEntry.facts) : []
  let nextAction
  if (registered) nextAction = 'Verify placement and selection on the exact release candidate.'
  else if (row.scope === 'classification only') nextAction = 'Keep as a grouping and verify each numbered structure independently.'
  else if (row.scope === 'inconstant variant') nextAction = 'Retain the variant record and document specimen and laterality evidence.'
  else if (geometry === 'candidate') nextAction = 'Verify identity, anatomical placement, and selection with the exact candidate bundle.'
  else nextAction = 'Find independently labeled geometry and publish sourced facts where available.'
  return {
    id: row.id, name: row.name ?? null, region: row.region ?? null, scope: row.scope ?? null,
    laterality: row.id.split(':').at(-1), terms, canonicalName, factFields,
    geometry, models: registered?.geometry ?? row.candidateModels,
    registration: registered ? 'registered' : 'open',
    atlas: atlasEntry ? atlasEntry.kind : null,
    curriculum: registered?.lessons ?? [],
    cumulative: cumulative.has(row.id),
    runtime: registered ? 'in catalog' : 'not registered',
    tests: registered ? 'see catalog and asset verification; independent browser acceptance pending' : 'registration unverified',
    evidence: [...row.evidence, ...(atlasEntry?.kind === 'reference' ? atlasEntry.sources.map(source => source.url) : [])],
    remaining: [...row.reviewIssues],
    nextAction,
  }
}).sort((first, second) => first.id.localeCompare(second.id, 'en'))

assert.equal(identities.filter(row => row.registration === 'registered').length, runtime.registeredIdentityCount)
assert.equal(identities.filter(row => row.cumulative).length, cumulative.size)
assert.equal(identities.filter(row => row.registration === 'registered' && row.atlas !== 'model').length, 0)

const terminologyPending = nomenclature.entries.filter(row => row.disposition.endsWith('for-review') ||
  row.disposition === 'aggregate-for-scope-review')
const summary = {
  basis: 'FIPAT TA2 2.07, regional inventories, numbered hand/foot decisions, live runtime',
  completionDenominator: null,
  terminologyRows: nomenclature.referenceEntries,
  terminologyDispositions: nomenclature.counts,
  geometryBacked: identities.filter(row => row.geometry === 'registered').length,
  registeredWithExplicitTa2: identities.filter(row => row.registration === 'registered' && row.canonicalName === 'explicit TA2 link').length,
  registeredWithFiveSourcedFields: identities.filter(row => row.registration === 'registered' && row.factFields.length === 5).length,
  headNeckInventory: { tracked: headNeck.denominator, registered: headNeck.integrated, open: headNeck.incompleteIds.length },
  regionalPrompts: runtime.identificationAssignments,
  cumulativePrompts: cumulative.size,
  studyReferences: atlas.filter(entry => entry.kind === 'reference').length,
  recovery, recoveredBatches, writtenIdentityRows: identities.length,
}
const records = JSON.stringify(summary, null, 2).slice(0, -2)
const compactRows = rows => rows.map(row => '    ' + JSON.stringify(row)).join(',\n')
await writeFile(outputPath, records + ',\n  "identities": [\n' + compactRows(identities) +
  '\n  ],\n  "terminologyPending": [\n' + compactRows(terminologyPending) + '\n  ]\n}\n')
console.log(JSON.stringify(summary, null, 2))
