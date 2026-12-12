// Build sourced anatomical records for the validated Batch 3 absorbed-scope
// geometry. Facts are field-level cited; no record is a runtime registration.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular', 'm3-head-neck-batch3.manifest.json'), 'utf8'))

const ref = (id, title, publisher, url, supports) => ({ id, title, publisher, url, supports, reviewStatus: 'reviewed' })
const refs = {
  ta2Occipitofrontalis: ref('ta2-2055', 'TA2: musculus occipitofrontalis', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2055', ['name', 'laterality', 'relationship']),
  ta98Occipitofrontalis: ref('ta98-A04.1.03.003', 'IFAA TA98 entity A04.1.03.003: m. occipitofrontalis', 'IFAA / Universite de Fribourg', 'https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/04.1.03.003%20Entity%20TA98%20EN.htm', ['name', 'laterality', 'relationship']),
  ta2Frontalis: ref('ta2-2056', 'TA2: frontalis', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2056', ['relationship']),
  ta2Occipitalis: ref('ta2-2057', 'TA2: occipitalis', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2057', ['relationship']),
  ta2Aponeurosis: ref('ta2-2059', 'TA2: galea aponeurotica', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2059', ['relationship', 'exclusion']),
  ta2Temporoparietalis: ref('ta2-2058', 'TA2: temporoparietalis', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2058', ['relationship', 'exclusion']),
  occipitofrontalisStudy: ref('occipitofrontalis-pmid-15927153', 'Occipitofrontalis dissection and electromyography', 'Journal of Plastic, Reconstructive & Aesthetic Surgery', 'https://www.jprasurg.com/article/S0007122605000238/pdf', ['location', 'origin', 'insertion', 'action']),
  frontalisStudy: ref('frontalis-pmid-37768166', 'The Anatomy of the Frontalis Muscle Revisited', 'Aesthetic Surgery Journal', 'https://pubmed.ncbi.nlm.nih.gov/37768166/', ['insertion', 'action']),
  occipitalNerveStudy: ref('occipital-belly-pmid-25772517', 'Morphological study of the occipital belly and its innervation', 'Surgical and Radiologic Anatomy', 'https://pubmed.ncbi.nlm.nih.gov/25772517/', ['innervation']),
  frontalNerveStudy: ref('frontalis-innervation-pmc8932476', 'Human Frontalis Muscle Innervation and Morphology', 'Plastic and Reconstructive Surgery Global Open', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8932476/', ['innervation']),
  ta2Llsan: ref('ta2-2082', 'TA2: levator nasolabialis', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2082', ['name', 'synonym', 'laterality']),
  ta98Llsan: ref('ta98-A04.1.03.032', 'IFAA TA98 entity A04.1.03.032: m. levator nasolabialis', 'IFAA / Universite de Fribourg', 'https://ifaa.unifr.ch/Public/EntryPage/TA98%20Tree/Entity%20TA98%20EN/04.1.03.032%20Entity%20TA98%20EN.htm', ['name', 'synonym', 'laterality']),
  llsanDissection: ref('llsan-cadaver-plos-one', 'Anatomical connections in the medial midface', 'PLOS ONE', 'https://doi.org/10.1371/journal.pone.0264148', ['location', 'origin', 'insertion']),
  llsanUltrasound: ref('llsan-s0717-95022024000100035', 'Anatomical and Ultrasonographic Analyses of the Levator Labii Superioris Alaeque Nasi', 'International Journal of Morphology', 'https://www.scielo.cl/article_plus.php?lng=en&pid=S0717-95022024000100035&tlng=en', ['action']),
  angularNerveStudy: ref('angular-nerve-pmid-20737954', 'Angular nerve of facial nerve: anatomic research', 'Chinese Journal of Plastic Surgery', 'https://pubmed.ncbi.nlm.nih.gov/20737954/', ['innervation']),
}

const occipitofrontalis = {
  name: 'Occipitofrontalis',
  identifiers: {
    ta2: '2055', ta98: 'A04.1.03.003', fma: '9624', latin: 'm. occipitofrontalis',
    aliases: ['epicranius', 'musculus occipitofrontalis', 'occipitofrontal muscle'],
    parts: [
      { name: 'Frontal belly', ta2: '2056', ta98: 'A04.1.03.004' },
      { name: 'Occipital belly', ta2: '2057', ta98: 'A04.1.03.005' },
    ],
  },
  facts: {
    location: {
      values: ['Bilateral scalp muscle superficial to the cranium, with frontal and occipital bellies.'],
      references: [refs.ta2Occipitofrontalis, refs.ta98Occipitofrontalis, refs.occipitofrontalisStudy],
    },
    origin: {
      values: ['The occipital belly originates along the lateral part of the highest nuchal line. The frontal belly attaches superiorly to the epicranial aponeurosis.'],
      references: [refs.occipitofrontalisStudy],
    },
    insertion: {
      values: ['The occipital belly joins the epicranial aponeurosis. The frontal belly blends with orbicularis oculi and attaches near the eyebrow skin.'],
      references: [refs.occipitofrontalisStudy, refs.frontalisStudy],
    },
    action: {
      values: ['The occipital belly helps draw the scalp backward. The frontal belly elevates the eyebrows.'],
      references: [refs.occipitofrontalisStudy, refs.frontalisStudy],
    },
    innervation: {
      values: ['Facial nerve (CN VII).'],
      references: [refs.occipitalNerveStudy, refs.frontalNerveStudy],
    },
  },
  geometryNote: {
    values: ['The selectable mesh contains only the two verified occipitofrontalis bellies (Frontalis + Occipitalis). The epicranial aponeurosis (TA2 2059) and temporoparietalis (TA2 2058) are excluded from the occipitofrontalis target.'],
    references: [refs.ta2Aponeurosis, refs.ta2Temporoparietalis, refs.ta2Frontalis, refs.ta2Occipitalis],
  },
  classification: 'verified-true-belly-merge',
}

const llsan = {
  name: 'Levator labii superioris alaeque nasi',
  identifiers: {
    ta2: '2082', ta98: 'A04.1.03.032', fma: '46802',
    latin: 'm. levator nasolabialis / musculus levator labii superioris alaeque nasi',
    aliases: ['levator nasolabialis', 'alaeque nasi muscle', 'Otto muscle'],
    terminologyStatus: 'verified-terminology-alias',
  },
  facts: {
    location: {
      values: ['Bilateral facial muscle of the midface beside the nose, between the nasal ala and upper lip.'],
      references: [refs.ta2Llsan, refs.ta98Llsan, refs.llsanDissection],
    },
    origin: {
      values: ['Upper part of the frontal process of the maxilla.'],
      references: [refs.llsanDissection],
    },
    insertion: {
      values: ['Ala of the nose and skin of the lateral upper lip.'],
      references: [refs.llsanDissection],
    },
    action: {
      values: ['Elevates the upper lip and the ala of the nose.'],
      references: [refs.llsanUltrasound],
    },
    innervation: {
      values: ['Facial nerve (CN VII). Midfacial branching patterns vary.'],
      references: [refs.angularNerveStudy],
    },
  },
  aliasNote: {
    values: ['TA2 2082 preferred term is levator nasolabialis; accepted synonyms include levator labii superioris alaeque nasi. TA98 A04.1.03.032 English equivalent is levator labii superioris alaeque nasi (FMA:46802). This is a verified alias, not a literal label match.'],
    references: [refs.ta2Llsan, refs.ta98Llsan],
  },
  classification: 'verified-terminology-alias',
}

const byPrefix = (mesh) => mesh.sourceNodeNames[0].startsWith('Frontalis') || mesh.sourceNodeNames[0].startsWith('Occipitalis') ? occipitofrontalis : llsan
const records = manifest.meshes.map((mesh) => {
  const facts = byPrefix(mesh)
  return {
    id: mesh.structureId,
    name: `${facts.name} ${mesh.laterality}`,
    laterality: mesh.laterality,
    designation: 'required',
    classification: facts.classification,
    identifiers: facts.identifiers,
    facts: facts.facts,
    anatomyNotes: {
      ...(facts.geometryNote ? { geometry: facts.geometryNote } : {}),
      ...(facts.aliasNote ? { alias: facts.aliasNote } : {}),
    },
    sourceVerification: {
      status: 'anatomy-verified-geometry-pending-owner-review',
      note: 'Terminology and composition were independently verified; Bot10/owner review still controls registration. No coverage percentage is implied.',
    },
    geometry: [{
      url: manifest.runtime.url,
      node: mesh.nodeName,
      sha256: manifest.runtime.sha256,
      laterality: mesh.laterality,
      sourceNodeNames: mesh.sourceNodeNames,
      sourceNodePaths: mesh.sourceNodePaths,
      sourceNodeRoles: mesh.sourceNodeRoles,
      triangles: mesh.triangles,
    }],
    license: {
      id: mesh.licenseId ?? manifest.licenseId,
      url: manifest.licenseUrl,
      credit: manifest.credit,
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
const report = {
  bundle: manifest.assetId,
  generatedBy: 'scripts/build-head-neck-batch3-records.mjs',
  count: records.length,
  geometrySha256: manifest.runtime.sha256,
  unsupportedFieldCount: unsupportedFields.length,
  unsupportedFields,
  records,
}
if (unsupportedFields.length) throw new Error(`Unsupported fields: ${unsupportedFields.join(', ')}`)
writeFileSync(path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-batch3-records.json'), `${JSON.stringify(report, null, 2)}\n`)
console.log(`Wrote ${records.length} Batch 3 sourced records with ${unsupportedFields.length} unsupported fields`)
