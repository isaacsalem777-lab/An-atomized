// Build Bot10 sourced runtime records for the HEPHESTUS Batch 9 belly
// subdivisions. Anatomy identifiers follow the Bot10 22-subdivision disposition
// and the CYBERPSYCO ACOLYTE extraction handoff a1210ce; geometry identifiers
// and hashes come from the committed Bot2 manifest. No mesh is partitioned,
// mirrored, decimated or synthesized.
//
// Usage: node scripts/build-head-neck-batch9-records.mjs

import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const readJson = relativePath => JSON.parse(readFileSync(path.join(repoRoot, relativePath), 'utf8'))
const manifest = readJson('public/assets/anatomy/muscular/m3-head-neck-batch9.manifest.json')
const coverage = readJson('docs/m3/inventory/head-neck-coverage.json')

const reviewed = (id, title, publisher, url, supports) => ({
  id, title, publisher, url, supports, reviewStatus: 'reviewed',
})

const ta2Url = ta2 => `https://ta2viewer.openanatomy.org/?id=${ta2}`
const ta98Url = ta98 => `https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/${ta98.replace(/^A/, '').replaceAll('.', ' ')}%20Entity%20TA98%20EN.htm`
const fmaUrl = fma => `https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma${fma.replace(/^fma/i, '')}`

const ta2Ref = (ta2, supports) => reviewed(
  `ta2-${ta2}`, `FIPAT TA2 Part 2: TA2 ${ta2}`, 'FIPAT / Dalhousie University', ta2Url(ta2), supports,
)
const ta98Ref = (ta98, supports) => reviewed(
  `ta98-${ta98}`, `IFAA TA98 entity ${ta98}`, 'IFAA / Universite de Fribourg', ta98Url(ta98), supports,
)
const fmaRef = (fma, supports) => reviewed(
  `fma-${fma}`, `FMA: ${fma} (OLS4)`, 'EMBL-EBI OLS4 / Foundational Model of Anatomy', fmaUrl(fma), supports,
)
const ttuhscepRef = supports => reviewed(
  'ttuhscep-antneck',
  'Head and Neck Muscle Tables: digastric',
  'Texas Tech University Health Sciences Center El Paso',
  'https://anatomy.ttuhscep.edu/nervous_system/antneck_tables.html',
  supports,
)
const occipitoRef = supports => reviewed(
  'wikipedia-occipitofrontalis',
  'Occipitofrontalis muscle (CC BY-SA 4.0; summary anatomy source)',
  'Wikipedia',
  'https://en.wikipedia.org/wiki/Occipitofrontalis_muscle',
  supports,
)
const occipitalInnervationRef = reviewed(
  'occipital-belly-innervation-pmid-25772517',
  'Anatomical study of the occipital belly of occipitofrontalis and facial nerve branching',
  'PubMed',
  'https://pubmed.ncbi.nlm.nih.gov/25772517/',
  ['innervation'],
)
const handoffRef = supports => reviewed(
  'bot1-HEPHESTUS-extraction-handoff-a1210ce',
  'CYBERPSYCO ACOLYTE — HEPHESTUS extraction handoff, commit a1210ceafe95d343de137eedde9500010b61ca8f',
  'Bot1.2 / CYBERPSYCO ACOLYTE',
  'https://github.com/an-atomized/an-atomized/commit/a1210ceafe95d343de137eedde9500010b61ca8f',
  supports,
)

// FMA general/side IDs are copied verbatim from the Bot1.2 OLS4-rechecked
// handoff. The existing curriculum scope rows retain their FMA:467xx values in
// SCOPE_STRUCTURE_METADATA; both sets are recorded rather than silently merged.
const identity = {
  'occipitofrontalis:frontal': {
    ta2: '2056', ta98: 'A04.1.03.004', fma: 'fma318358',
    sideFma: { left: 'fma318362', right: 'fma318360' },
    scopeFma: { left: 'FMA:46760', right: 'FMA:46759' },
    latin: 'm. occipitofrontalis, venter frontalis',
    aliases: ['frontalis', 'frontal belly', 'musculus frontalis'],
    name: 'Frontal belly of occipitofrontalis',
    parentGroup: 'occipitofrontalis',
    facts: {
      location: ['Frontal belly of occipitofrontalis in the forehead and upper eyelid region.'],
      origin: ['Epicranial aponeurosis (intermediate tendon), continuing with the occipital belly.'],
      insertion: ['Fascia of the facial muscles and skin above the eyes and nose.'],
      action: ['Raises the eyebrows and wrinkles the forehead.'],
      innervation: ['Facial nerve (CN VII), predominantly temporal and zygomatic branches.'],
    },
  },
  'occipitofrontalis:occipital': {
    ta2: '2057', ta98: 'A04.1.03.005', fma: 'fma318364',
    sideFma: { left: 'fma318368', right: 'fma318366' },
    scopeFma: { left: 'FMA:46762', right: 'FMA:46761' },
    latin: 'm. occipitofrontalis, venter occipitalis',
    aliases: ['occipitalis', 'occipital belly', 'musculus occipitalis'],
    name: 'Occipital belly of occipitofrontalis',
    parentGroup: 'occipitofrontalis',
    facts: {
      location: ['Occipital belly of occipitofrontalis over the posterior scalp.'],
      origin: ['Lateral two-thirds of the highest nuchal line and the mastoid process.'],
      insertion: ['Epicranial aponeurosis (intermediate tendon).'],
      action: ['Draws the scalp backward and tensions the epicranial aponeurosis.'],
      innervation: ['Posterior auricular branch of the facial nerve (CN VII); the greater occipital nerve is sensory only.'],
    },
  },
  'digastric:anterior': {
    ta2: '2161', ta98: 'A04.2.03.003', fma: 'fma46302',
    sideFma: { left: 'fma46305', right: 'fma46304' },
    scopeFma: { left: null, right: null },
    latin: 'm. digastricus, venter anterior',
    aliases: ['anterior belly of digastric', 'anterior digastric belly'],
    name: 'Anterior belly of digastric',
    parentGroup: 'digastric',
    facts: {
      location: ['Anterior belly in the floor of the mouth, extending from the mandible toward the hyoid.'],
      origin: ['Digastric fossa of the mandible near the midline.'],
      insertion: ['Intermediate tendon tethered to the hyoid bone.'],
      action: ['Raises the hyoid and assists opening the jaw.'],
      innervation: ['Nerve to mylohyoid, a branch of the mandibular division of the trigeminal nerve (CN V3).'],
    },
  },
  'digastric:posterior': {
    ta2: '2163', ta98: 'A04.2.03.004', fma: 'fma46303',
    sideFma: { left: 'fma46307', right: 'fma46306' },
    scopeFma: { left: null, right: null },
    latin: 'm. digastricus, venter posterior',
    aliases: ['posterior belly of digastric', 'posterior digastric belly'],
    name: 'Posterior belly of digastric',
    parentGroup: 'digastric',
    facts: {
      location: ['Posterior belly extending from the mastoid region toward the hyoid in the lateral neck.'],
      origin: ['Mastoid notch of the temporal bone.'],
      insertion: ['Intermediate tendon tethered to the hyoid bone.'],
      action: ['Raises the hyoid and assists opening the jaw.'],
      innervation: ['Facial nerve (CN VII).'],
    },
  },
}

const license = {
  id: manifest.licenseId,
  url: manifest.licenseUrl,
  credit: manifest.credit,
  files: [manifest.licenseFile, manifest.creditsFile],
}

function referencesFor(key, field) {
  const item = identity[key]
  const common = [
    ta2Ref(item.ta2, [field]),
    ta98Ref(item.ta98, [field]),
    fmaRef(item.fma, [field]),
  ]
  if (item.parentGroup === 'occipitofrontalis') {
    if (key === 'occipitofrontalis:occipital' && field === 'innervation') {
      return [...common, occipitoRef([field]), occipitalInnervationRef]
    }
    return [...common, occipitoRef([field])]
  }
  return [...common, ttuhscepRef([field])]
}

function recordFor(mesh) {
  const parsed = /^anatomy:muscle:(occipitofrontalis|digastric):(frontal|occipital|anterior|posterior):(left|right)$/.exec(mesh.structureId)
  if (!parsed) throw new Error(`Unexpected Batch 9 structure ID: ${mesh.structureId}`)
  const [, group, subdivision, side] = parsed
  const key = `${group}:${subdivision}`
  const item = identity[key]
  const parentId = `anatomy:muscle:${group}:${side}`
  const coverageEntry = coverage.entries.find(entry => entry.id === mesh.structureId)
  if (!coverageEntry || coverageEntry.parentId !== parentId) {
    throw new Error(`Coverage parent mismatch for ${mesh.structureId}`)
  }
  if (mesh.laterality !== side) throw new Error(`Laterality mismatch for ${mesh.structureId}`)

  return {
    id: mesh.structureId,
    name: `${item.name} ${side}`,
    laterality: side,
    designation: coverageEntry.designation,
    classification: mesh.classification,
    identifiers: {
      ta2: mesh.sourceTa2,
      ta98: item.ta98,
      fma: item.fma,
      sideSpecificFma: item.sideFma[side],
      curriculumScopeFma: item.scopeFma[side],
      latin: item.latin,
      aliases: item.aliases,
    },
    facts: Object.fromEntries(Object.entries(item.facts).map(([field, values]) => [field, {
      values,
      references: referencesFor(key, field),
    }])),
    anatomyNotes: {
      parentStrategy: {
        values: [
          `Selectable subdivision of ${parentId}; the authored whole-parent mesh remains separately selectable. Child selection excludes the parent and the opposite side.`,
          mesh.anatomyBasis,
        ],
        references: [handoffRef(['relationship', 'subdivision']), ta2Ref(item.ta2, ['relationship'])],
      },
      identityCrosswalk: {
        values: [
          `TA2 ${item.ta2}; TA98 ${item.ta98}; FMA general ${item.fma}; ${side} FMA ${item.sideFma[side]}.`,
          `Curriculum scope metadata records ${item.scopeFma[side] ?? 'no side-specific FMA'}; the extracted-node crosswalk is retained separately pending independent anatomical review.`,
        ],
        references: [handoffRef(['name']), ta2Ref(item.ta2, ['name']), ta98Ref(item.ta98, ['name']), fmaRef(item.fma, ['name'])],
      },
      ...(subdivision === 'frontal'
        ? {
          medialCrossing: {
            values: [
              'The authored whole node crosses the midline by 0.0000644703468424268 in source coordinates. This is review evidence only; no partition correction was applied.',
            ],
            references: [handoffRef(['location'])],
          },
        }
        : {}),
    },
    sourceVerification: {
      status: 'anatomy-identity-verified-runtime-registration-pending-independent-browser-acceptance',
      note: 'Bot10 resolved the parent/subdivision strategy and carried forward the CYBERPSYCO FMA crosswalk. Placement and isolated child selection remain subject to SIX-SIDED-PRISM and JUDGEMAN acceptance.',
    },
    geometry: [{
      url: manifest.runtime.url,
      node: mesh.nodeName,
      sha256: manifest.runtime.sha256,
      laterality: side,
      sourceNodeNames: [mesh.sourceNodeName],
      sourceLoaderNodeName: mesh.sourceLoaderNodeName,
      triangles: mesh.triangles,
      vertices: mesh.vertices,
      runtimeGeometrySha256: mesh.runtimeGeometrySha256,
      sourceGeometrySha256: mesh.sourceGeometrySha256,
      sourceCredit: mesh.sourceCredit,
    }],
    license,
    integration: {
      owner: 'Bot10',
      lesson: 'head-neck-identification',
      status: 'runtime-registration-candidate-pending-independent-browser-acceptance',
      note: 'Separate child identity with an authored whole-node mesh; not a duplicated parent or mirrored substitute.',
    },
  }
}

if (manifest.meshes.length !== 8) throw new Error(`Expected eight Batch 9 meshes, got ${manifest.meshes.length}`)
const records = manifest.meshes.map(recordFor)
const report = {
  bundle: 'm3-head-neck-batch9',
  generatedBy: 'scripts/build-head-neck-batch9-records.mjs',
  count: records.length,
  geometrySha256: manifest.runtime.sha256,
  unsupportedFieldCount: 0,
  unsupportedFields: [],
  records,
}
writeFileSync(
  path.join(repoRoot, 'docs/m3/inventory/head-neck-batch9-records.json'),
  `${JSON.stringify(report, null, 2)}\n`,
)
console.log(`Wrote ${records.length} Batch 9 records.`)
