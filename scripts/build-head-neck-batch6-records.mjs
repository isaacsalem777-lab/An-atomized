// Build sourced anatomical records for the validated Batch 6 BP3D 4.0
// laryngeal geometry. Every fact is field-level cited; no runtime registration.
// Usage: node scripts/build-head-neck-batch6-records.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular', 'm3-head-neck-batch6.manifest.json'), 'utf8'))

const ref = (id, title, publisher, url, supports, reviewStatus = 'reviewed') => ({ id, title, publisher, url, supports, reviewStatus })
const fmaTerm = id => `https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252F${id}`
const refs = {
  ta2Pdf: ref('ta2-part2-archived', 'FIPAT Terminologia Anatomica 2, Part 2 (archived official PDF)', 'FIPAT / Internet Archive', 'https://web.archive.org/web/20201008175920id_/https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf', ['name', 'identifiers', 'synonym', 'partTaxonomy']),
  ta2Oblique: ref('ta2-2203', 'TA2: musculus arytenoideus obliquus', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2203', ['name', 'identifiers', 'synonym', 'partTaxonomy']),
  ta2Thyro: ref('ta2-2199', 'TA2: musculus thyroarytenoideus', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2199', ['name', 'identifiers', 'synonym', 'partTaxonomy']),
  fmaOblique: ref('fma-46583', 'FMA: Oblique arytenoid (right FMA:46584, left FMA:46585)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', fmaTerm('fma46583'), ['name', 'identifiers', 'synonym', 'laterality']),
  fmaObliqueLeft: ref('fma-46585', 'FMA: Left oblique arytenoid', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', fmaTerm('fma46585'), ['identifiers', 'laterality', 'synonym']),
  fmaObliqueRight: ref('fma-46584', 'FMA: Right oblique arytenoid', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', fmaTerm('fma46584'), ['identifiers', 'laterality', 'synonym']),
  fmaThyro: ref('fma-46588', 'FMA: Thyro-arytenoid (right FMA:46589, left FMA:46590)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', fmaTerm('fma46588'), ['name', 'identifiers', 'synonym', 'laterality']),
  fmaThyroLeft: ref('fma-46590', 'FMA: Left thyro-arytenoid', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', fmaTerm('fma46590'), ['identifiers', 'laterality', 'synonym']),
  fmaThyroRight: ref('fma-46589', 'FMA: Right thyro-arytenoid', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', fmaTerm('fma46589'), ['identifiers', 'laterality', 'synonym']),
  statPearlsMuscles: ref('ncbi-NBK545265', 'Anatomy, Head and Neck: Laryngeal Muscles', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK545265/', ['location', 'origin', 'insertion', 'action', 'innervation']),
  statPearlsRln: ref('ncbi-NBK470179', 'Anatomy, Head and Neck, Larynx Recurrent Laryngeal Nerve', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK470179/', ['location', 'origin', 'insertion', 'action', 'crossingMidline']),
  statPearlsLarynx: ref('ncbi-NBK545231', 'Anatomy, Head and Neck: Larynx Muscles', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK545231/', ['location', 'innervation', 'pairedMuscleList']),
}

const muscles = {
  oblique: {
    name: 'Oblique arytenoid',
    identifiers: {
      ta2: '2203',
      fma: '46583',
      latin: 'musculus arytenoideus obliquus',
      ta2Parts: {
        aryepiglotticPart: '2204',
      },
      aliases: ['oblique arytenoid muscle', 'musculus arytaenoideus obliquus', 'pars obliqua musculi arytaenoidei', 'musculus aryepiglotticus (part)'],
    },
    facts: {
      location: {
        values: ['Paired intrinsic laryngeal muscle crossing the dorsal arytenoid region from one arytenoid cartilage toward the opposite side; the ary-epiglottic part continues into the aryepiglottic fold.'],
        references: [refs.ta2Oblique, refs.fmaOblique, refs.statPearlsMuscles, refs.statPearlsRln, refs.statPearlsLarynx],
      },
      origin: {
        values: [
          'Apex of the arytenoid cartilage (StatPearls laryngeal-muscle chapter).',
          'Dorsal aspect of one arytenoid cartilage, with fibres passing toward the opposite arytenoid (StatPearls recurrent-laryngeal-nerve chapter).',
        ],
        references: [refs.statPearlsMuscles, refs.statPearlsRln],
      },
      insertion: {
        values: [
          'Aryepiglottic fold via the ary-epiglottic part.',
          'Dorsal aspect of the opposite arytenoid cartilage in the crossing-fibre description.',
        ],
        references: [refs.statPearlsMuscles, refs.statPearlsRln],
      },
      action: {
        values: ['Approximates/adducts the arytenoid cartilages and assists closure of the laryngeal inlet by pulling the epiglottis posteriorly and inferiorly.'],
        references: [refs.statPearlsMuscles, refs.statPearlsRln],
      },
      innervation: {
        values: ['Recurrent laryngeal nerve, a branch of the vagus nerve (CN X); the external branch of the superior laryngeal nerve supplies cricothyroid, not this muscle.'],
        references: [refs.statPearlsMuscles, refs.statPearlsRln, refs.statPearlsLarynx],
      },
    },
    notes: {
      crossedMidline: {
        values: ['The mesh crosses the midline. BP3D side-labelled concepts and FMA left/right instances establish laterality; a centroid-side threshold is not used.'],
        references: [refs.fmaObliqueLeft, refs.fmaObliqueRight, refs.statPearlsRln],
      },
      partTaxonomy: {
        values: ['TA2 2204 is the ary-epiglottic part of the oblique arytenoid and is not the whole muscle. The pinned Z-Anatomy FBX exposes only that part, so Batch 6 uses BP3D whole-muscle nodes instead.'],
        references: [refs.ta2Pdf, refs.ta2Oblique],
      },
      actionCaveat: {
        values: ['Sources describe the crossing arytenoid-adduction mechanism and coordinated inlet closure; an isolated action attributable only to this muscle was not asserted.'],
        references: [refs.statPearlsMuscles, refs.statPearlsRln],
      },
    },
    sideFmaRefs: { left: refs.fmaObliqueLeft, right: refs.fmaObliqueRight },
  },
  thyroarytenoid: {
    name: 'Thyroarytenoid',
    identifiers: {
      ta2: '2199',
      fma: '46588',
      latin: 'musculus thyroarytenoideus',
      ta2Parts: {
        externalPart: '2200',
        thyroepiglotticPart: '2201',
        vocalis: '2202',
      },
      aliases: ['thyro-arytenoid muscle', 'musculus thyreoarytenoideus', 'musculus thyreoarytaenoideus'],
    },
    facts: {
      location: {
        values: ['Paired intrinsic laryngeal muscle within the vocal fold; its vocalis portion lies alongside the vocal ligament.'],
        references: [refs.ta2Thyro, refs.fmaThyro, refs.statPearlsMuscles, refs.statPearlsRln, refs.statPearlsLarynx],
      },
      origin: {
        values: [
          'Oblique line of the thyroid cartilage (StatPearls laryngeal-muscle chapter).',
          'Angle of the thyroid cartilage (StatPearls recurrent-laryngeal-nerve chapter).',
        ],
        references: [refs.statPearlsMuscles, refs.statPearlsRln],
      },
      insertion: {
        values: ['Anterior surface of the ipsilateral arytenoid cartilage.'],
        references: [refs.statPearlsMuscles, refs.statPearlsRln],
      },
      action: {
        values: ['Approximates/adducts the vocal folds and pulls the arytenoid anteriorly, decreasing vocal-ligament tension; the vocalis component shortens the vocal folds.'],
        references: [refs.statPearlsMuscles, refs.statPearlsRln],
      },
      innervation: {
        values: ['Recurrent laryngeal nerve, a branch of the vagus nerve (CN X).'],
        references: [refs.statPearlsMuscles, refs.statPearlsLarynx],
      },
    },
    notes: {
      mergedSourceElements: {
        values: ['Each BP3D side concept exposes two source OBJ elements. Both true elements for a side are merged into one selectable whole-muscle mesh; no mirror, synthetic substitute, or arbitrary partition is used.'],
        references: [refs.fmaThyroLeft, refs.fmaThyroRight],
      },
      partTaxonomy: {
        values: ['TA2 2200 (external part), 2201 (thyro-epiglottic part) and 2202 (vocalis / vocal part) are named parts of the whole target TA2 2199. The whole-muscle ID is used here.'],
        references: [refs.ta2Pdf, refs.ta2Thyro],
      },
      originConflict: {
        values: ['Reviewed StatPearls chapters differ between the oblique line and angle of the thyroid cartilage as the origin. Both sourced descriptions are retained rather than silently forced into one string.'],
        references: [refs.statPearlsMuscles, refs.statPearlsRln],
      },
      ownerCaveat: {
        values: ['The pinned-geometry index previously marked thyroarytenoid as `requires-approval` because only named parts were available there. Batch 6 supplies BP3D whole-muscle candidates, but the prior owner disposition remains pending acknowledgement before registration.'],
        references: [refs.ta2Thyro, refs.fmaThyro],
      },
    },
    sideFmaRefs: { left: refs.fmaThyroLeft, right: refs.fmaThyroRight },
  },
}

const muscleForMesh = (mesh) => {
  if (mesh.structureId.includes('oblique-arytenoid')) return muscles.oblique
  if (mesh.structureId.includes('thyroarytenoid')) return muscles.thyroarytenoid
  throw new Error(`Unexpected Batch 6 target ${mesh.structureId}`)
}

const records = manifest.meshes.map((mesh) => {
  const muscle = muscleForMesh(mesh)
  const sideRef = muscle.sideFmaRefs[mesh.laterality]
  if (!sideRef) throw new Error(`Missing side FMA reference for ${mesh.structureId}`)
  const genericRef = muscle === muscles.oblique ? refs.fmaOblique : refs.fmaThyro
  return {
    id: mesh.structureId,
    name: `${muscle.name} ${mesh.laterality}`,
    laterality: mesh.laterality,
    designation: 'required',
    classification: mesh.classification,
    identifiers: {
      ...muscle.identifiers,
      sideSpecificFma: mesh.sourceFma.replace('FMA', ''),
    },
    facts: Object.fromEntries(Object.entries(muscle.facts).map(([field, value]) => [field, {
      values: value.values,
      references: [...value.references, genericRef, sideRef],
    }])),
    anatomyNotes: Object.fromEntries(Object.entries(muscle.notes).map(([key, value]) => [key, value])),
    sourceVerification: {
      status: 'anatomy-verified-geometry-pending-owner-review',
      note: 'Terminology, side-specific FMA identity and field-level facts were independently verified. Batch 6 geometry is a BP3D 4.0 candidate pack only; no lesson coverage is claimed. Thyroarytenoid retains its earlier requires-approval owner caveat.',
    },
    geometry: [{
      url: manifest.runtime.url,
      node: mesh.nodeName,
      sha256: manifest.runtime.sha256,
      laterality: mesh.laterality,
      sourceNodeNames: mesh.sourceNodeNames,
      sourceObjs: mesh.sourceObjs,
      sourceConceptName: mesh.sourceConceptName,
      crossingMidline: mesh.crossingMidline,
      triangles: mesh.triangles,
      runtimeGeometrySha256: mesh.runtimeGeometrySha256,
      anatomyBasis: mesh.anatomyBasis,
    }],
    license: {
      id: manifest.license,
      url: manifest.licenseUrl,
      credit: manifest.credit,
      files: manifest.licenseNoticeFile ? [manifest.licenseNoticeFile] : [],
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
  generatedBy: 'scripts/build-head-neck-batch6-records.mjs',
  count: records.length,
  geometrySha256: manifest.runtime.sha256,
  unsupportedFieldCount: 0,
  unsupportedFields: [],
  records,
}
writeFileSync(path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-batch6-records.json'), `${JSON.stringify(report, null, 2)}\n`)
console.log(`Wrote ${records.length} Batch 6 sourced records with ${report.unsupportedFieldCount} unsupported fields`)
