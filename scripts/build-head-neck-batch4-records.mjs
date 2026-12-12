// Build sourced anatomical records for the validated Batch 4 extrinsic
// auricular geometry. Every fact is field-level cited; no runtime registration.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular', 'm3-head-neck-batch4.manifest.json'), 'utf8'))

const ref = (id, title, publisher, url, supports) => ({ id, title, publisher, url, supports, reviewStatus: 'reviewed' })
const refs = {
  ta2Anterior: ref('ta2-2089', 'TA2: musculus auricularis anterior', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2089', ['name', 'laterality']),
  ta2Superior: ref('ta2-2090', 'TA2: musculus auricularis superior', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2090', ['name', 'laterality']),
  ta2Posterior: ref('ta2-2091', 'TA2: musculus auricularis posterior', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2091', ['name', 'laterality']),
  ta98Anterior: ref('ta98-A04.1.03.020', 'IFAA TA98 entity A04.1.03.020: m. auricularis anterior', 'IFAA / Universite de Fribourg', 'https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/04.1.03.020%20Entity%20TA98%20EN.htm', ['name', 'laterality']),
  ta98Superior: ref('ta98-A04.1.03.021', 'IFAA TA98 entity A04.1.03.021: m. auricularis superior', 'IFAA / Universite de Fribourg', 'https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/04.1.03.021%20Entity%20TA98%20EN.htm', ['name', 'laterality']),
  ta98Posterior: ref('ta98-A04.1.03.022', 'IFAA TA98 entity A04.1.03.022: m. auricularis posterior', 'IFAA / Universite de Fribourg', 'https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/04.1.03.022%20Entity%20TA98%20EN.htm', ['name', 'laterality']),
  fmaAnterior: ref('fma-46856', 'FMA: auricularis anterior (right FMA:48959, left FMA:48960)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma46856', ['laterality']),
  fmaSuperior: ref('fma-46855', 'FMA: auricularis superior (right FMA:48957, left FMA:48958)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma46855', ['laterality']),
  fmaPosterior: ref('fma-46857', 'FMA: auricularis posterior (right FMA:48961, left FMA:48962)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma46857', ['laterality']),
  elsevierOverview: ref('elsevier-extrinsic-auricular', 'Extrinsic auricular muscles', 'Elsevier / Complete Anatomy', 'https://www.elsevier.com/resources/anatomy/muscular-system/muscles-of-head/extrinsic-auricular-muscles/22558', ['location', 'action']),
  elsevierAnterior: ref('elsevier-auricularis-anterior', 'Auricularis anterior muscle', 'Elsevier / Complete Anatomy', 'https://www.elsevier.com/resources/anatomy/muscular-system/muscles-of-head/auricularis-anterior-muscle/23524', ['location', 'origin', 'insertion', 'action', 'innervation']),
  elsevierSuperior: ref('elsevier-auricularis-superior', 'Auricularis superior muscle', 'Elsevier / Complete Anatomy', 'https://www.elsevier.com/resources/anatomy/muscular-system/muscles-of-head/auricularis-superior-muscle/19126', ['location', 'origin', 'insertion', 'action', 'innervation']),
  elsevierPosterior: ref('elsevier-auricularis-posterior', 'Auricularis posterior muscle', 'Elsevier / Complete Anatomy', 'https://www.elsevier.com/resources/anatomy/muscular-system/muscles-of-head/auricularis-posterior-muscle/22262', ['location', 'origin', 'insertion', 'action', 'innervation']),
  imaiosAnterior: ref('imaios-auricularis-anterior', 'Auricularis anterior muscle', 'IMAIOS e-Anatomy (Gray)', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/auricularis-anterior-muscle-1541081868', ['location', 'origin', 'insertion', 'action', 'innervation']),
  imaiosSuperior: ref('imaios-auricularis-superior', 'Auricularis superior muscle', 'IMAIOS e-Anatomy (Gray)', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/auricularis-superior-muscle-1541081892', ['location', 'origin', 'insertion', 'action', 'innervation']),
  imaiosPosterior: ref('imaios-auricularis-posterior', 'Auricularis posterior muscle', 'IMAIOS e-Anatomy (Gray)', 'https://www.imaios.com/en/e-anatomy/anatomical-structures/auricularis-posterior-muscle-1541081900', ['location', 'origin', 'insertion', 'action', 'innervation']),
}

const muscles = {
  anterior: {
    name: 'Auricularis anterior',
    identifiers: {
      ta2: '2089', ta98: 'A04.1.03.020', fma: '46856', latin: 'm. auricularis anterior',
      sideSpecificFma: { left: '48960', right: '48959' },
      aliases: ['anterior auricular muscle', 'musculus auricularis anterior'],
    },
    facts: {
      location: { values: ['Bilateral extrinsic auricular muscle anterior to the auricle.'], references: [refs.ta2Anterior, refs.ta98Anterior, refs.elsevierAnterior, refs.imaiosAnterior] },
      origin: { values: ['Lateral edge of the galea/epicranial aponeurosis; temporal fascia is also described.'], references: [refs.elsevierAnterior, refs.imaiosAnterior] },
      insertion: { values: ['Spine of the helix / anterior auricular margin.'], references: [refs.elsevierAnterior, refs.imaiosAnterior] },
      action: { values: ['Draws the auricle forward and slightly elevates it; extrinsic auricular movements are rudimentary in humans.'], references: [refs.elsevierAnterior, refs.imaiosAnterior, refs.elsevierOverview] },
      innervation: { values: ['Temporal branch of the facial nerve (CN VII).'], references: [refs.elsevierAnterior, refs.imaiosAnterior] },
    },
    variationNote: { values: ['Some broad quick-reference lists also include the posterior auricular nerve; the more specific cited sources support the temporal branch as the core innervation.'], references: [refs.elsevierAnterior, refs.imaiosAnterior] },
  },
  superior: {
    name: 'Auricularis superior',
    identifiers: {
      ta2: '2090', ta98: 'A04.1.03.021', fma: '46855', latin: 'm. auricularis superior',
      sideSpecificFma: { left: '48958', right: '48957' },
      aliases: ['superior auricular muscle', 'musculus auricularis superior'],
    },
    facts: {
      location: { values: ['Bilateral extrinsic auricular muscle above the auricle in the temporal/parietal scalp.'], references: [refs.ta2Superior, refs.ta98Superior, refs.elsevierSuperior, refs.imaiosSuperior] },
      origin: { values: ['Epicranial aponeurosis/galea over the temporal region; temporal fascia is also described.'], references: [refs.elsevierSuperior, refs.imaiosSuperior] },
      insertion: { values: ['Upper cranial surface of the auricle.'], references: [refs.elsevierSuperior, refs.imaiosSuperior] },
      action: { values: ['Elevates the auricle; retraction is also described by Netter-based references. Movements are rudimentary in humans.'], references: [refs.elsevierSuperior, refs.imaiosSuperior, refs.elsevierOverview] },
      innervation: { values: ['Temporal branch of the facial nerve (CN VII).'], references: [refs.elsevierSuperior, refs.imaiosSuperior] },
    },
    variationNote: { values: ['Some broad quick-reference lists also include the posterior auricular nerve; the more specific cited sources support the temporal branch as the core innervation.'], references: [refs.elsevierSuperior, refs.imaiosSuperior] },
  },
  posterior: {
    name: 'Auricularis posterior',
    identifiers: {
      ta2: '2091', ta98: 'A04.1.03.022', fma: '46857', latin: 'm. auricularis posterior',
      sideSpecificFma: { left: '48962', right: '48961' },
      aliases: ['posterior auricular muscle', 'musculus auricularis posterior'],
    },
    facts: {
      location: { values: ['Bilateral extrinsic auricular muscle posterior to the auricle over the mastoid region.'], references: [refs.ta2Posterior, refs.ta98Posterior, refs.elsevierPosterior, refs.imaiosPosterior] },
      origin: { values: ['Mastoid process / mastoid part of the temporal bone.'], references: [refs.elsevierPosterior, refs.imaiosPosterior] },
      insertion: { values: ['Lower cranial surface of the auricle at the conchal eminence / posterior cartilaginous concha.'], references: [refs.elsevierPosterior, refs.imaiosPosterior] },
      action: { values: ['Retracts the auricle backward; elevation is also described. Movements are rudimentary in humans.'], references: [refs.elsevierPosterior, refs.imaiosPosterior, refs.elsevierOverview] },
      innervation: { values: ['Posterior auricular branch of the facial nerve (CN VII).'], references: [refs.elsevierPosterior, refs.imaiosPosterior] },
    },
    variationNote: { values: ['Some broad quick-reference lists also mention temporal branches; the more specific cited sources support the posterior auricular branch as the core innervation.'], references: [refs.elsevierPosterior, refs.imaiosPosterior] },
  },
}

const muscleForMesh = (mesh) => {
  const ta2 = mesh.sourceTa2
  if (ta2 === '2089') return muscles.anterior
  if (ta2 === '2090') return muscles.superior
  if (ta2 === '2091') return muscles.posterior
  throw new Error(`Unexpected source TA2 ${ta2}`)
}
const fmaRefFor = (mesh) => {
  const ta2 = mesh.sourceTa2
  if (ta2 === '2089') return refs.fmaAnterior
  if (ta2 === '2090') return refs.fmaSuperior
  if (ta2 === '2091') return refs.fmaPosterior
  throw new Error(`Unexpected source TA2 ${ta2}`)
}

const records = manifest.meshes.map((mesh) => {
  const muscle = muscleForMesh(mesh)
  const sideFma = muscle.identifiers.sideSpecificFma[mesh.laterality]
  return {
    id: mesh.structureId,
    name: `${muscle.name} ${mesh.laterality}`,
    laterality: mesh.laterality,
    designation: 'required',
    classification: mesh.classification,
    identifiers: {
      ...muscle.identifiers,
      sideSpecificFma: sideFma,
    },
    facts: Object.fromEntries(Object.entries(muscle.facts).map(([field, value]) => [field, {
      values: value.values,
      references: [...value.references, fmaRefFor(mesh)],
    }])),
    anatomyNotes: {
      sourceVariation: muscle.variationNote,
      sourceMapping: {
        values: [mesh.anatomyBasis],
        references: [fmaRefFor(mesh)],
      },
    },
    sourceVerification: {
      status: 'anatomy-verified-geometry-pending-owner-review',
      note: 'Bilateral identities, TA2/TA98/FMA IDs, and field-level facts were independently verified. Functional magnitude and innervation wording vary by source and are retained as notes.',
    },
    geometry: [{
      url: manifest.runtime.url,
      node: mesh.nodeName,
      sha256: manifest.runtime.sha256,
      laterality: mesh.laterality,
      sourceNodeNames: [mesh.sourceNodeName],
      sourceNodePaths: [],
      triangles: mesh.triangles,
      sourceCredit: mesh.sourceCredit,
    }],
    license: {
      id: mesh.licenseId ?? manifest.licenseId,
      url: manifest.licenseUrl,
      credit: manifest.credit,
      files: manifest.licenseFile ? [manifest.licenseFile, manifest.creditsFile] : [],
    },
    integration: {
      owner: 'Bot10',
      lesson: 'head',
      status: 'geometry-ready-pending-owner-review',
      note: 'Singular Head and Neck lesson candidate only. No runtime, lesson registry, or coverage change was made.',
    },
  }
})

const requiredFields = ['location', 'origin', 'insertion', 'action', 'innervation']
const unsupportedFields = records.flatMap(record => requiredFields
  .filter(field => !(record.facts[field]?.values?.length && record.facts[field]?.references?.length))
  .map(field => `${record.id}:${field}`))
if (unsupportedFields.length) throw new Error(`Unsupported fields: ${unsupportedFields.join(', ')}`)
const report = {
  bundle: manifest.assetId,
  generatedBy: 'scripts/build-head-neck-batch4-records.mjs',
  count: records.length,
  geometrySha256: manifest.runtime.sha256,
  unsupportedFieldCount: 0,
  unsupportedFields: [],
  records,
}
writeFileSync(path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-batch4-records.json'), `${JSON.stringify(report, null, 2)}\n`)
console.log(`Wrote ${records.length} Batch 4 sourced records with ${report.unsupportedFieldCount} unsupported fields`)
