import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const viewerPath = process.argv[2]
assert(viewerPath && process.argv.length <= 4,
  'Usage: node scripts/snapshot-ta2-muscle-crosswalk.mjs <pinned TA2Viewer main script> [runtime snapshot]')
const runtimePath = process.argv[3] ?? 'docs/m3/runtime-coverage.json'
const root = process.cwd()
const sources = {
  pdf: 'https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf',
  pdfSha256: 'd30ce0d578b266ce4c47a6ff911e007a0cc440d65e9acaeb0680ec3eafa2231b',
  viewer: 'https://ta2viewer.openanatomy.org/static/js/main.0f36751c.chunk.js',
  viewerSha256: '978835a2f698efc11653a2d20f10c934ca73bf938abba69913e7785e488b52c7',
}

const viewer = await readFile(viewerPath)
assert.equal(createHash('sha256').update(viewer).digest('hex'), sources.viewerSha256)
const bundle = viewer.toString('utf8')
const termModule = bundle.match(/JSON\.parse\('((?:\\.|[^'\\])*)'\)/gs)
  ?.find(module => module.includes('"id":1974,"parent":351'))
assert(termModule, 'TA2Viewer terminology dataset is missing')
// Decode only the pinned text literal. The remote JavaScript is never executed.
const rows = JSON.parse(termModule.slice(12, -2).replace(/\\(?:u([0-9a-f]{4})|x([0-9a-f]{2})|(.))/gi,
  (_, unicode, hex, escaped) => unicode || hex
    ? String.fromCharCode(Number.parseInt(unicode ?? hex, 16))
    : ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', 0: '\0' }[escaped] ?? escaped)))
const unique = new Set([1974])
const chapter = rows.filter(row => {
  if (row.id !== 1974 && !unique.has(row.parent)) return false
  unique.add(row.id)
  return true
})
assert.deepEqual(chapter.map(row => row.id),
  Array.from({ length: 798 }, (_, i) => i + 1974).filter(id => id !== 2259))

const json = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'))
const runtime = await json(runtimePath)
const head = await json('docs/m3/inventory/head-neck-coverage.json')
const regional = await json('docs/m3/inventory/LIMB-HAND-FOOT-TORSO-GEOMETRY-EVIDENCE.json')
const decisions = await json('docs/m3/inventory/TA2-MUSCULAR-REFERENCE-DECISIONS.json')
const runtimeById = new Map(runtime.records.map(row => [row.id, row]))
const chapterById = new Map(chapter.map(row => [row.id, row]))
const sourceById = new Map()
const byTa2 = new Map()
const byName = new Map()
const knownFacts = ['location', 'origin', 'insertion', 'action', 'innervation']

function add(map, key, id) {
  if (!key) return
  if (!map.has(key)) map.set(key, new Set())
  map.get(key).add(id)
}

function normalise(name) {
  return name.toLowerCase().replace(/^musculus\s+|\s+muscle$/g, '').replaceAll(/[^a-z0-9]+/g, ' ').trim()
}

function publishedNames(row) {
  const { term, synonyms } = row
  return [term.en, term.en_US, term.en_GB, term.la, ...Object.values(synonyms ?? {}).flat()].filter(Boolean)
}

const reviewedTerms = Object.entries(decisions.reviewedCatalogTerms)
const headingIds = new Set(decisions.classificationHeadings)
const relatedIds = new Set(decisions.associatedNonMuscleEntries)
const aggregateIds = new Set(decisions.aggregateTermsForScopeReview)
const decidedIds = [
  ...decisions.classificationHeadings, ...decisions.associatedNonMuscleEntries,
  ...decisions.aggregateTermsForScopeReview, ...reviewedTerms.map(([, ta2]) => ta2),
]
assert.equal(decidedIds.length, new Set(decidedIds).size, 'A term has conflicting reference decisions')
for (const ta2 of decidedIds) assert(chapterById.has(ta2), `TA2 ${ta2} is outside the pinned muscle chapter`)
for (const ta2 of headingIds) assert(chapterById.get(ta2).level.startsWith('H'), `TA2 ${ta2} is not a heading`)

// TA2 2302 and 2303 name these as heads under pectoralis major (2301).
// The application uses "part" for these same two subdivisions.
const reviewedNames = new Map([
  [2302, 'clavicular part of pectoralis major'],
  [2303, 'sternocostal part of pectoralis major'],
])
const unresolvedCitedNames = []

for (const row of head.entries) {
  add(byName, normalise(row.name), row.id)
  const term = Number(row.inventoryReference.match(/\bTA2\s+(\d{4})\b/i)?.[1])
  if (unique.has(term)) add(byTa2, term, row.id)
  sourceById.set(row.id, row.pinnedSourceCandidates.length ? 'candidate' : 'none-recorded')
}
for (const row of regional.identityRows) {
  for (const id of row.proposedIdentityIds) {
    add(byName, normalise(row.name), id)
    sourceById.set(id, row.readiness)
  }
}
for (const row of runtime.records) {
  add(byName, normalise(row.name), row.id)
  for (const reference of row.ontologyIds) {
    const term = Number(reference.identifier)
    if (reference.system === 'TA2' && unique.has(term)) add(byTa2, term, row.id)
  }
  for (const ta2 of row.ta2NameCitations) {
    const term = chapterById.get(ta2)
    const name = normalise(row.name)
    const matchingName = term && publishedNames(term).some(label => normalise(label) === name)
    const matchingPectoralPart = term?.parent === 2301 && row.role === 'selectable-part' &&
      reviewedNames.get(ta2) === name
    if (matchingName || matchingPectoralPart) add(byTa2, ta2, row.id)
    else unresolvedCitedNames.push({ id: row.id, ta2, name: row.name })
  }
}

for (const [stem, ta2] of reviewedTerms) {
  const labels = publishedNames(chapterById.get(ta2)).map(normalise)
  const structureBase = 'anatomy:muscle:' + stem
  const matches = runtime.records.filter(row => row.id.replace(/:(left|right|unpaired)$/, '') === structureBase)
  assert(matches.length, `TA2 ${ta2}: no registered identities for ${stem}`)
  for (const row of matches) {
    assert(labels.includes(normalise(row.name.replace(/\s+(left|right)$/i, ''))), `TA2 ${ta2}: ${row.name}`)
    add(byTa2, ta2, row.id)
  }
}

const nonMuscle = new Set([2015, 2027, 2035, 2135, 2143, 2206, 2220, 2242, 2316, 2383, 2430, 2536, 2554, 2569, 2688, 2722, 2754])
const regionalRoot = new Set([2039, 2145, 2224, 2298, 2355, 2396, 2449, 2591])
const generic = new Set([1974, 1975])
const departments = new Map()

function evidence(id) {
  const row = runtimeById.get(id)
  const missingFacts = knownFacts.filter(field => !row?.facts[field]?.length)
  const wikipediaOnlyFacts = knownFacts.filter(field =>
    row?.facts[field]?.length && row.facts[field].every(url => new URL(url).hostname.endsWith('.wikipedia.org')))
  return {
    id,
    geometry: row?.geometry.length ? 'registered' : sourceById.get(id) ?? 'none-recorded',
    factFields: knownFacts.length - missingFacts.length,
    ...(wikipediaOnlyFacts.length ? { wikipediaOnlyFacts } : {}),
    assessments: row?.lessons ?? [],
    qa: row?.independentReleaseQA ?? 'pending',
  }
}

const entries = chapter.map(row => {
  const { id, parent, term, level, inconstant } = row
  if (nonMuscle.has(parent)) nonMuscle.add(id)
  if ((generic.has(parent) && !regionalRoot.has(id) && !nonMuscle.has(id))) generic.add(id)
  const region = regionalRoot.has(id) ? id : departments.get(parent) ?? null
  departments.set(id, region)
  const directMatches = [...(byTa2.get(id) ?? [])].sort()
  const names = publishedNames(row)
  const candidateMatches = [...new Set(names.flatMap(name => [...(byName.get(normalise(name)) ?? [])]))]
    .filter(anatomyId => !directMatches.includes(anatomyId)).sort()
  // An individual space or attachment can have muscle children in the official
  // hierarchy. Only the reviewed standalone entry receives this classification.
  const disposition = nonMuscle.has(id) || relatedIds.has(id) ? 'associated-nonmuscle'
    : generic.has(id) ? 'system-or-general-term'
    : regionalRoot.has(id) ? 'region-heading'
    : headingIds.has(id) ? 'classification-heading'
    : directMatches.length ? 'project-cross-reference'
    : aggregateIds.has(id) ? 'aggregate-for-scope-review'
    : candidateMatches.length ? 'name-match-for-review'
    : 'unmapped-for-review'
  return {
    ta2: id, parent: id === 1974 ? null : parent, region, level,
    name: term.en ?? term.en_US ?? term.en_GB ?? term.la,
    ...(inconstant === 'true' ? { inconstant: true } : {}),
    disposition,
    ...(directMatches.length ? { linked: directMatches.map(evidence) } : {}),
    ...(candidateMatches.length ? { candidateIds: candidateMatches } : {}),
  }
})

const counts = {}
for (const row of entries) counts[row.disposition] = (counts[row.disposition] ?? 0) + 1
const linkedIds = new Set(entries.flatMap(row => row.linked?.map(link => link.id) ?? []))
const runtimeWithoutExplicitCrossReference = runtime.records.map(row => row.id).filter(id => !linkedIds.has(id))
const termsByIdentity = new Map()
for (const row of entries) {
  for (const link of row.linked ?? []) add(termsByIdentity, link.id, row.ta2)
}
const identitiesWithMultipleTerms = [...termsByIdentity].filter(([, terms]) => terms.size > 1)
  .map(([id, terms]) => ({ id, ta2: [...terms] }))
const report = {
  version: 'FIPAT Terminologia Anatomica 2.07, Part 2 Chapter 4',
  sources,
  referenceEntries: entries.length,
  selectableInstanceDenominator: null,
  counts,
  runtimeWithoutExplicitCrossReference,
  unresolvedCitedNames,
  identitiesWithMultipleTerms,
  entries,
}
// One row per line keeps revisions to this generated ledger reviewable.
const { entries: rowsToPrint, ...summary } = report
const prefix = JSON.stringify(summary, null, 2).slice(0, -2)
const entryLines = rowsToPrint.map(row => '    ' + JSON.stringify(row)).join(',\n')
console.log(prefix + ',\n  "entries": [\n' + entryLines + '\n  ]\n}')
