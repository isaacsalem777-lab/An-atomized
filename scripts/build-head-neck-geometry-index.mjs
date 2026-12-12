// Build a reproducible geometry-evidence index for the 113 incomplete head/neck IDs.
// This is research/extraction evidence only: it does not modify runtime files.
//
// Usage:
//   node scripts/build-head-neck-geometry-index.mjs
//
// Inputs:
//   codex-m3-implementation/docs/m3/inventory/head-neck-coverage.json
//   bot2-muscle-assets/scripts/zanatomy-fbx-inventory.json
//   pinned Z-Anatomy MuscularSystem100.fbx metadata in scripts/build-muscular-assets.mjs

import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const worktreesRoot = path.dirname(repoRoot)
const coveragePath = process.env.HEAD_NECK_COVERAGE ?? path.join(
  worktreesRoot,
  'codex-m3-implementation',
  'docs',
  'm3',
  'inventory',
  'head-neck-coverage.json',
)
const inventoryPath = process.env.ZANATOMY_INVENTORY ?? path.join(
  worktreesRoot,
  'bot2-muscle-assets',
  'scripts',
  'zanatomy-fbx-inventory.json',
)
const outputDir = path.join(repoRoot, 'docs', 'm3')

const parseId = (id) => {
  const pieces = id.split(':')
  const side = pieces.at(-1)
  const body = pieces.slice(2, -1)
  const subdivision = body.length > 1 ? body.at(-1) : null
  const group = subdivision ? body.slice(0, -1).join('-') : body.join('-')
  return { group, subdivision, side }
}

const sideSuffix = (side) => {
  if (side === 'left') return 'l'
  if (side === 'right') return 'r'
  if (side === 'unpaired') return null
  throw new Error(`Unsupported laterality: ${side}`)
}

// Exact source-node names are verified against the 686-node pinned FBX inventory.
// Any alias, composite, or partial match is stated explicitly rather than silently renamed.
const sourceNodesFor = ({ group, subdivision, side }) => {
  const s = sideSuffix(side)
  switch (group) {
    case 'occipitofrontalis':
      return [`Frontalis_muscle${s}`, `Occipitalis_muscle${s}`, `Epicranial_aponeurosis${s}`]
    case 'levator-labii-superioris-alaeque-nasi':
      return [`Levator_nasolabialis${s}`]
    case 'splenius-capitis':
      return [`Splenius_capitis_muscle${s}`]
    case 'splenius-cervicis':
      return [`Splenius_colli_muscle${s}`]
    case 'semispinalis-cervicis':
      return [`Semispinalis_colli_muscle${s}`]
    case 'iliocostalis-cervicis':
      // The unsuffixed node has positive world X and a mirrored matrix; it is the left instance
      // despite its source name. The r-suffixed node has negative world X and is the right instance.
      return side === 'left' ? ['Iliocostalis_colli_muscle'] : ['Iliocostalis_colli_muscler']
    case 'longissimus-cervicis':
      return [`Longissimus_colli_muscle${s}`]
    case 'spinalis-capitis':
      return [`Spinalis_capitis_muscle${s}`]
    case 'spinalis-cervicis':
      return [`Spinalis_colli_muscle${s}`]
    case 'depressor-septi-nasi':
      return [`Depressor_septi_nasil`.replace(/l$/, s)]
    case 'palatopharyngeus':
      return [`Palatopharyngeus_muscle${s}`]
    case 'cricothyroid':
      return [`Oblique_part_of_cricothyroid_muscle${s}`, `Straight_part_of_cricothyroid_muscle${s}`]
    case 'posterior-cricoarytenoid':
      return [`Posterior_crico-arytenoid_muscle${s}`]
    case 'lateral-cricoarytenoid':
      return [`Lateral_crico-arytenoid_muscle${s}`]
    case 'thyroarytenoid':
      return [`External_part_of_thyro-arytenoid_muscle${s}`, `Thyro-epiglottic_part_of_thyro-arytenoid_muscle${s}`]
    case 'oblique-arytenoid':
      return [`Ary-epiglottic_part_of_oblique_arytenoid_muscle${s}`]
    case 'transverse-arytenoid':
      return ['Transverse_arytenoid_muscle']
    case 'medial-pterygoid':
      return subdivision ? [`Medial_pterygoid_muscle${s}`] : []
    case 'sternocleidomastoid':
      return subdivision ? [`Sternocleidomastoid_muscle${s}`] : []
    default:
      return []
  }
}

const dispositionFor = ({ group, subdivision }) => {
  if (subdivision && (group === 'medial-pterygoid' || group === 'sternocleidomastoid')) {
    return {
      classification: 'whole-node-only',
      readiness: 'blocked-head-split',
      confidence: 'L',
      risk: ['R3', 'R9'],
      note: 'The pinned source has an exact bilateral whole-muscle node but no independently named head/part node. Assigning the whole node to a head would duplicate geometry and is not permitted.',
    }
  }
  switch (group) {
    case 'splenius-capitis':
    case 'spinalis-capitis':
    case 'depressor-septi-nasi':
    case 'palatopharyngeus':
    case 'posterior-cricoarytenoid':
    case 'lateral-cricoarytenoid':
      return {
        classification: 'exact-name',
        readiness: 'batch-1-extractable',
        confidence: 'H',
        risk: ['R1'],
        note: 'Exact source node name and requested laterality are both verified in the pinned FBX inventory.',
      }
    case 'splenius-cervicis':
    case 'semispinalis-cervicis':
    case 'iliocostalis-cervicis':
    case 'longissimus-cervicis':
    case 'spinalis-cervicis':
      return {
        classification: 'terminology-alias',
        readiness: 'batch-1-extractable',
        confidence: 'M',
        risk: ['R3'],
        note: 'Source uses colli where the target register uses cervicis. The match is anatomical, not string-exact, and needs owner terminology acknowledgement before runtime registration.',
      }
    case 'levator-labii-superioris-alaeque-nasi':
      return {
        classification: 'terminology-alias',
        readiness: 'requires-approval',
        confidence: 'M',
        risk: ['R3'],
        note: 'Source node is Levator_nasolabialis; the target register uses levator labii superioris alaeque nasi. Treat as a synonym candidate, not a direct label match.',
      }
    case 'occipitofrontalis':
    case 'cricothyroid':
    case 'thyroarytenoid':
      return {
        classification: 'composite-named-parts',
        readiness: 'requires-approval',
        confidence: 'M',
        risk: ['R4', 'R3'],
        note: 'Only named parts exist. A whole-target mesh would have to merge exact source parts; that requires anatomy review before extraction.',
      }
    case 'oblique-arytenoid':
      return {
        classification: 'partial-named-part',
        readiness: 'blocked-part-proxy',
        confidence: 'L',
        risk: ['R11', 'R3'],
        note: 'Only the ary-epiglottic part of oblique arytenoid is present; it is not the whole muscle and must not be registered as such.',
      }
    case 'transverse-arytenoid':
      return {
        classification: 'laterality-conflict',
        readiness: 'blocked-laterality',
        confidence: 'M',
        risk: ['R6', 'R9'],
        note: 'The pinned source has a single unsuffixed midline node, while the matrix has separate left and right IDs. It cannot supply two independently selectable meshes.',
      }
    case 'tensor-tympani':
    case 'stapedius':
    case 'styloglossus':
    case 'palatoglossus':
    case 'semispinalis-capitis':
    case 'rectus-capitis-anterior':
    case 'rectus-capitis-lateralis':
    case 'scalenus-minimus':
    case 'levator-glandulae-thyroideae':
    case 'rectus-capitis-posterior-major':
    case 'rectus-capitis-posterior-minor':
    case 'obliquus-capitis-superior':
    case 'obliquus-capitis-inferior':
    case 'auricularis-anterior':
    case 'auricularis-superior':
    case 'auricularis-posterior':
    case 'helicis-major':
    case 'helicis-minor':
    case 'tragicus':
    case 'muscle-of-terminal-notch-of-auricle':
    case 'pyramidal-muscle-of-auricle':
    case 'antitragicus':
    case 'transverse-muscle-of-auricle':
    case 'oblique-muscle-of-auricle':
    case 'depressor-supercilii':
    case 'transversus-menti':
    case 'superior-longitudinal-muscle-of-tongue':
    case 'inferior-longitudinal-muscle-of-tongue':
    case 'transverse-muscle-of-tongue':
    case 'vertical-muscle-of-tongue':
    case 'levator-veli-palatini':
    case 'tensor-veli-palatini':
    case 'uvular-muscle':
    case 'salpingopharyngeus':
    case 'ceratocricoid':
    case 'transversus-nuchae':
      return {
        classification: 'absent-from-pinned-source',
        readiness: 'blocked-source-search',
        confidence: 'L',
        risk: ['R7', 'R8', 'R9'],
        note: 'No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched.',
      }
    default:
      return {
        classification: 'unclassified',
        readiness: 'blocked-review',
        confidence: 'L',
        risk: [],
        note: 'No disposition rule has been recorded for this identity.',
      }
  }
}

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const readJson = async (file) => JSON.parse((await fs.readFile(file, 'utf8')).replace(/^\uFEFF/, ''))

const coverageRaw = await fs.readFile(coveragePath, 'utf8')
const coverage = JSON.parse(coverageRaw.replace(/^\uFEFF/, ''))
const inventoryRaw = await fs.readFile(inventoryPath, 'utf8')
const inventory = JSON.parse(inventoryRaw.replace(/^\uFEFF/, ''))
const nodesByName = new Map(inventory.nodes.filter((node) => node.type === 'Mesh').map((node) => [node.name, node]))
const incompleteIds = new Set(coverage.incompleteIds)

const records = coverage.incompleteIds.map((id) => {
  const entry = coverage.entries.find((candidate) => candidate.id === id)
  if (!entry) throw new Error(`Coverage entry missing for incomplete ID ${id}`)
  const parts = parseId(id)
  const disposition = dispositionFor(parts)
  const names = sourceNodesFor(parts)
  const missing = names.filter((name) => !nodesByName.has(name))
  if (missing.length && disposition.readiness !== 'blocked-source-search') {
    throw new Error(`Source node missing for ${id}: ${missing.join(', ')}`)
  }
  const sourceNodes = names.map((name) => {
    const node = nodesByName.get(name)
    if (!node) return null
    const { name: nodeName, nodePath, type, vertices, triangles, indexed, attributes, materials, worldMin, worldMax, localMin, localMax, matrixWorld } = node
    return { name: nodeName, nodePath, type, vertices, triangles, indexed, attributes, materials, worldMin, worldMax, localMin, localMax, matrixWorld }
  }).filter(Boolean)
  return {
    id,
    name: entry.name,
    laterality: entry.laterality,
    subdivision: entry.subdivision,
    parentId: entry.parentId,
    inventoryReference: entry.inventoryReference,
    designation: entry.designation,
    classification: disposition.classification,
    readiness: disposition.readiness,
    confidence: disposition.confidence,
    risk: disposition.risk,
    note: disposition.note,
    sourceNodes,
    missingSourceNodeNames: missing,
    priorCoveragePinnedCandidates: entry.pinnedSourceCandidates,
    lesson: entry.lesson,
    status: entry.status,
    issues: entry.issues,
  }
})

const statuses = {}
for (const entry of coverage.entries) statuses[entry.status] = (statuses[entry.status] ?? 0) + 1
const readinessCounts = {}
for (const record of records) readinessCounts[record.readiness] = (readinessCounts[record.readiness] ?? 0) + 1
const classificationCounts = {}
for (const record of records) classificationCounts[record.classification] = (classificationCounts[record.classification] ?? 0) + 1
const requiredIds = new Set(coverage.entries.filter((entry) => entry.designation === 'required').map((entry) => entry.id))
const incompleteOutsideDenominator = coverage.entries
  .filter((entry) => entry.status === 'incomplete' && !incompleteIds.has(entry.id))
  .map((entry) => ({ id: entry.id, designation: entry.designation, subdivision: entry.subdivision, inventoryReference: entry.inventoryReference }))

const index = {
  generatedBy: 'scripts/build-head-neck-geometry-index.mjs',
  purpose: 'Geometry-only discovery index for the 113 incomplete Head and Neck IDs. It is not an approved identity inventory, runtime manifest, or coverage claim.',
  sourceEvidence: {
    coverage: {
      path: path.relative(repoRoot, coveragePath),
      sha256: sha256(coverageRaw),
      denominator: coverage.denominator,
      denominatorStatus: coverage.denominatorStatus,
      integrated: coverage.integrated,
      incompleteIds: coverage.incompleteIds.length,
      entryCount: coverage.entries.length,
      entryStatuses: statuses,
      incompleteEntriesOutsideDenominator: incompleteOutsideDenominator,
      lateralityDiscrepancy: coverage.lateralityDiscrepancy,
    },
    fbxInventory: {
      path: path.relative(repoRoot, inventoryPath),
      sha256: sha256(inventoryRaw),
      source: inventory.source,
      meshCount: inventory.meshCount,
    },
    pinnedFbx: {
      url: 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx',
      bytes: 37343180,
      sha256: '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      licenseFileUrl: 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/License.txt',
      upstreamCredit: 'Z-Anatomy by Lluís Vinent Juanico and contributors; upstream attribution also names BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan.',
    },
    terminology: {
      fipatTa2: 'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf',
      note: 'TA2/FMA identities are taken from the coverage input and Bot1 reference; geometry classifications here do not approve taxonomy.',
    },
  },
  summary: {
    records: records.length,
    readinessCounts,
    classificationCounts,
    exactOrAliasPairs: records.filter((record) => record.readiness === 'batch-1-extractable').length,
    exactOrAliasIds: records.filter((record) => record.readiness === 'batch-1-extractable').map((record) => record.id),
    requiresApprovalIds: records.filter((record) => record.readiness === 'requires-approval').map((record) => record.id),
    blockedIds: records.filter((record) => record.readiness.startsWith('blocked')).map((record) => record.id),
  },
  records,
}

await fs.mkdir(outputDir, { recursive: true })
await fs.writeFile(path.join(outputDir, 'head-neck-geometry-index.json'), `${JSON.stringify(index, null, 2)}\n`)

const lines = [
  '# Head and neck geometry evidence index',
  '',
  'Geometry-only research artifact. This is not an approved identity inventory, runtime manifest, or coverage claim.',
  '',
  `- Coverage input: ${coverage.denominator} required rows, ${coverage.integrated} integrated, ${coverage.incompleteIds.length} incomplete IDs.`,
  `- Coverage file contains ${coverage.entries.length} entries; ${statuses.incomplete ?? 0} are marked incomplete, of which ${incompleteOutsideDenominator.length} are outside the required denominator and require scope disposition.`,
  `- Pinned Z-Anatomy inventory: ${inventory.meshCount} meshes, SHA-256 ${index.sourceEvidence.fbxInventory.sha256}.`,
  `- FBX SHA-256: ${index.sourceEvidence.pinnedFbx.sha256}; ${index.sourceEvidence.pinnedFbx.bytes.toLocaleString('en-US')} bytes; CC BY-SA 4.0.`,
  '',
  '## Readiness counts',
  '',
  ...Object.entries(readinessCounts).map(([key, value]) => `- ${key}: ${value}`),
  '',
  '## Batch 1: exact or acknowledged-alias source nodes',
  '',
  '| Target ID | Target name | Side | Source node(s) | Classification | Confidence |',
  '|---|---|---|---|---|---|',
  ...records.filter((record) => record.readiness === 'batch-1-extractable').map((record) => {
    const nodes = record.sourceNodes.map((node) => `\`${node.name}\``).join(' + ')
    return `| \`${record.id}\` | ${record.name} | ${record.laterality} | ${nodes} | ${record.classification} | ${record.confidence} |`
  }),
  '',
  '## Requires anatomy/owner approval before extraction',
  '',
  '| Target ID | Source node(s) | Why |',
  '|---|---|---|',
  ...records.filter((record) => record.readiness === 'requires-approval').map((record) => {
    const nodes = record.sourceNodes.length ? record.sourceNodes.map((node) => `\`${node.name}\``).join(' + ') : '(none)'
    return `| \`${record.id}\` | ${nodes} | ${record.note} |`
  }),
  '',
  '## Blocked in the pinned source',
  '',
  '| Target ID | Classification | Evidence |',
  '|---|---|---|',
  ...records.filter((record) => record.readiness.startsWith('blocked')).map((record) => {
    return `| \`${record.id}\` | ${record.classification} | ${record.note} |`
  }),
  '',
  '## Scope discrepancies carried forward',
  '',
  ...incompleteOutsideDenominator.map((entry) => `- \`${entry.id}\` — ${entry.designation}; subdivision ${entry.subdivision ?? 'none'}`),
  '',
  '- Orbicularis oris remains a separate laterality discrepancy recorded by the coverage input.',
  '- The triceps-heads narrative/JSON mismatch is outside this head/neck index and remains unresolved at the owner records.',
  '',
]
await fs.writeFile(path.join(outputDir, 'M3-BOT2-HEAD-NECK-GEOMETRY-INDEX.md'), lines.join('\n'))

console.log(`Wrote docs/m3/head-neck-geometry-index.json (${records.length} records)`)
console.log(`Wrote docs/m3/M3-BOT2-HEAD-NECK-GEOMETRY-INDEX.md`)
console.log(JSON.stringify(readinessCounts, null, 2))
