// Build sourced anatomical records for the validated Batch 5 licensed external
// geometry. Every fact is field-level cited; no runtime registration is made.
// Usage: node scripts/build-head-neck-batch5-records.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular', 'm3-head-neck-batch5.manifest.json'), 'utf8'))

const ref = (id, title, publisher, url, supports, reviewStatus = 'reviewed') => ({ id, title, publisher, url, supports, reviewStatus })
const refs = {
  ta2Styloglossus: ref('ta2-2121', 'TA2: musculus styloglossus', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2121', ['name', 'identifiers']),
  fmaStyloglossus: ref('fma-46692', 'FMA: Styloglossus (right FMA:46705, left FMA:46706)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma46692', ['identifiers', 'laterality']),
  ncbiStyloglossus: ref('ncbi-NBK574498', 'Anatomy, Head and Neck, Styloglossus', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK574498/', ['location', 'origin', 'insertion', 'action', 'innervation']),
  ta2Palatoglossus: ref('ta2-2131', 'TA2: musculus palatoglossus', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2131', ['name', 'identifiers', 'synonym']),
  fmaPalatoglossus: ref('fma-46697', 'FMA: Palatoglossus (right FMA:46709, left FMA:46710)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma46697', ['identifiers', 'laterality']),
  ncbiPalatoglossus: ref('ncbi-NBK549823', 'Palatoglossus Muscle (Glossopalatinus, Palatoglossal)', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK549823/', ['location', 'origin', 'insertion', 'action', 'innervation', 'synonym']),
  ta2SemispinalisCapitis: ref('ta2-2283', 'TA2: musculus semispinalis capitis', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2283', ['name', 'identifiers']),
  fmaSemispinalisCapitis: ref('fma-22830', 'FMA: Semispinalis capitis (right FMA:22876, left FMA:22877)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma22830', ['identifiers', 'laterality']),
  ncbiBackMuscles: ref('ncbi-NBK537074', 'Anatomy, Back, Muscles', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK537074/', ['location', 'origin', 'innervation']),
  ncbiNeckMovements: ref('ncbi-NBK557555', 'Anatomy, Head and Neck, Neck Movements', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK557555/', ['action']),
  semispinalisEntheses: ref('semispinalis-entheses-joa13853', 'Architecture of head and neck soft tissues and associated entheses', 'Journal of Anatomy', 'https://doi.org/10.1111/joa.13853', ['insertion']),
  graySemispinalis: ref('gray-semispinalis', 'Semispinalis muscles (Gray 1918)', 'Wikipedia, citing Gray Anatomy', 'https://en.wikipedia.org/wiki/Semispinalis_muscles', ['location', 'origin', 'insertion'], 'reviewed-secondary'),
  ta2TensorTympani: ref('ta2-2102', 'TA2: tensor tympani', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2102', ['name', 'identifiers', 'synonym']),
  fmaTensorTympani: ref('fma-49028', 'FMA: Tensor tympani (right FMA:49031, left FMA:49032)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma49028', ['identifiers', 'laterality']),
  ncbiMiddleEar: ref('ncbi-NBK482338', 'Middle Ear Anatomy and Physiology', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK482338/', ['location', 'origin', 'insertion', 'action', 'innervation']),
  ncbiInnerEar: ref('ncbi-NBK538335', 'Inner Ear Anatomy and Cochlear Physiology', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK538335/', ['location', 'origin', 'insertion', 'action', 'innervation']),
  ncbiStapes: ref('ncbi-NBK562205', 'Stapes Surgery for Otosclerosis', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK562205/', ['location', 'origin', 'insertion']),
  ta2Stapedius: ref('ta2-2103', 'TA2: musculus stapedius', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2103', ['name', 'identifiers']),
  fmaStapedius: ref('fma-49027', 'FMA: Stapedius (right FMA:49029, left FMA:49030)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma49027', ['identifiers', 'laterality']),
  ta2Lvp: ref('ta2-2128', 'TA2: levator veli palatini', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2128', ['name', 'identifiers', 'synonym']),
  fmaLvp: ref('fma-46727', 'FMA: Levator veli palatini (right FMA:46728, left FMA:46729)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma46727', ['identifiers', 'laterality']),
  ncbiPalate: ref('ncbi-NBK557817', 'Anatomy, Head and Neck, Palate', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK557817/', ['location', 'origin', 'insertion', 'action', 'innervation']),
  ta2Tvp: ref('ta2-2129', 'TA2: tensor veli palatini', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2129', ['name', 'identifiers']),
  fmaTvp: ref('fma-46730', 'FMA: Tensor veli palatini (right FMA:46731, left FMA:46732)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma46730', ['identifiers', 'laterality']),
  ncbiTvp: ref('ncbi-NBK544302', 'Tensor Veli Palatini Muscle', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK544302/', ['location', 'origin', 'insertion', 'action', 'innervation']),
  ta2Uvular: ref('ta2-2130', 'TA2: musculus uvulae', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2130', ['name', 'identifiers']),
  fmaUvular: ref('fma-46733', 'FMA: Uvular muscle (right FMA:46734, left FMA:46735)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma46733', ['identifiers', 'laterality']),
  ta2Salpingopharyngeus: ref('ta2-2191', 'TA2: musculus salpingopharyngeus', 'FIPAT / TA2 Viewer', 'https://ta2viewer.openanatomy.org/?id=2191', ['name', 'identifiers', 'synonym']),
  fmaSalpingopharyngeus: ref('fma-46665', 'FMA: Salpingopharyngeus (right FMA:46669, left FMA:46670)', 'EMBL-EBI OLS4 / Foundational Model of Anatomy', 'https://www.ebi.ac.uk/ols4/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma46665', ['identifiers', 'laterality']),
  ncbiPharynx: ref('ncbi-NBK544271', 'Anatomy, Head and Neck, Pharynx', 'StatPearls / NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK544271/', ['location', 'origin', 'insertion', 'action', 'variation']),
}

const muscles = {
  '2121': {
    name: 'Styloglossus',
    identifiers: { ta2: '2121', fma: '46692', latin: 'musculus styloglossus', sideSpecificFma: { left: '46706', right: '46705' }, aliases: ['styloglossus muscle'] },
    facts: {
      location: { values: ['Paired extrinsic tongue muscle running anteroinferiorly from the styloid region to the lateral tongue, between the internal and external carotid arteries and between the superior and middle pharyngeal constrictors.'], references: [refs.ncbiStyloglossus, refs.ta2Styloglossus] },
      origin: { values: ['Apex of the styloid process of the temporal bone.'], references: [refs.ncbiStyloglossus] },
      insertion: { values: ['Lateral aspect of the tongue, blending with intrinsic longitudinal fibres between hyoglossus subdivisions; posterior bundles reach the lingual septum.'], references: [refs.ncbiStyloglossus] },
      action: { values: ['Retracts and elevates the tongue posterosuperiorly and curls the lateral margins into a swallowing trough.'], references: [refs.ncbiStyloglossus] },
      innervation: { values: ['Hypoglossal nerve (CN XII).'], references: [refs.ncbiStyloglossus] },
    },
  },
  '2131': {
    name: 'Palatoglossus',
    identifiers: { ta2: '2131', fma: '46697', latin: 'musculus palatoglossus', sideSpecificFma: { left: '46710', right: '46709' }, aliases: ['glossopalatinus', 'palatoglossal muscle'] },
    facts: {
      location: { values: ['Paired muscle of the soft palate and extrinsic tongue; forms the palatoglossal arch (anterior faucial pillar) in the lateral pharyngeal wall.'], references: [refs.ncbiPalatoglossus, refs.ta2Palatoglossus] },
      origin: { values: ['Inferior surface of the palatine aponeurosis.'], references: [refs.ncbiPalatoglossus, refs.ncbiPalate] },
      insertion: { values: ['Posterolateral surface of the tongue, with dorsal/deep fibres intermingling with transversus linguae.'], references: [refs.ncbiPalatoglossus] },
      action: { values: ['Elevates the posterior tongue and draws the soft palate inferiorly, narrowing the oropharyngeal isthmus; antagonist of levator veli palatini.'], references: [refs.ncbiPalatoglossus] },
      innervation: { values: ['Pharyngeal branch of the vagus nerve (CN X).'], references: [refs.ncbiPalatoglossus, refs.ncbiPalate] },
    },
  },
  '2283': {
    name: 'Semispinalis capitis',
    identifiers: { ta2: '2283', fma: '22830', latin: 'musculus semispinalis capitis', sideSpecificFma: { left: '22877', right: '22876' }, aliases: ['complexus'], notGroupIds: ['TA2 2280 / FMA 22823 identify the semispinalis group, not this muscle'] },
    facts: {
      location: { values: ['Upper posterior neck muscle of the transversospinalis group, deep to splenius and trapezius and medial to longissimus cervicis and capitis.'], references: [refs.ncbiBackMuscles, refs.graySemispinalis, refs.ta2SemispinalisCapitis] },
      origin: { values: ['Transverse processes of the upper thoracic and lower cervical vertebrae; Gray describes the upper six thoracic transverse processes and articular/transverse processes of the lower four cervical vertebrae.'], references: [refs.ncbiBackMuscles, refs.graySemispinalis] },
      insertion: { values: ['Posterior surface of the occipital bone, below or along the superior nuchal line. The attachment extends laterally from near the external occipital protuberance.'], references: [refs.semispinalisEntheses] },
      action: { values: ['Bilateral contraction extends the head and cervical/thoracic spine; unilateral contraction produces ipsilateral lateral flexion and contralateral rotation.'], references: [refs.ncbiNeckMovements] },
      innervation: { values: ['Dorsal primary rami of spinal nerves; the greater occipital nerve (C2) is the specific supply described in Gray-based references.'], references: [refs.ncbiBackMuscles, refs.graySemispinalis] },
    },
    notes: {
      identifierDisambiguation: { values: ['The whole-muscle target is TA2 2283 / FMA 22830. Wikipedia infoboxes may redirect to the semispinalis group (TA2 2280 / FMA 22823); those group IDs are not used here.'], references: [refs.ta2SemispinalisCapitis, refs.fmaSemispinalisCapitis] },
    },
  },
  '2102': {
    name: 'Tensor tympani',
    identifiers: { ta2: '2102', fma: '49028', latin: 'musculus tensor tympani', sideSpecificFma: { left: '49032', right: '49031' }, aliases: ['Eustachian muscle'] },
    facts: {
      location: { values: ['Middle-ear muscle within the musculotubal canal of the petrous temporal bone; its tendon turns around the cochleariform process.'], references: [refs.ncbiMiddleEar, refs.ncbiInnerEar, refs.ncbiStapes, refs.ta2TensorTympani] },
      origin: { values: ['Cartilaginous portion of the auditory (Eustachian) tube, greater wing of the sphenoid, and adjacent temporal bone.'], references: [refs.ncbiMiddleEar, refs.ncbiInnerEar] },
      insertion: { values: ['Manubrium (handle) and neck of the malleus.'], references: [refs.ncbiMiddleEar, refs.ncbiInnerEar] },
      action: { values: ['Tenses the tympanic membrane and ossicular chain, reducing mobility and low-frequency transmission; active with chewing, swallowing and startle as well as acoustic reflexes.'], references: [refs.ncbiMiddleEar, refs.ncbiInnerEar] },
      innervation: { values: ['Nerve to medial pterygoid from the mandibular division of the trigeminal nerve (CN V3).'], references: [refs.ncbiMiddleEar, refs.ncbiInnerEar] },
    },
    notes: {
      disputedClaim: { values: ['The claim that tensor tympani is the primary human acoustic-reflex protector is not used; StatPearls identifies stapedius as the principal effector in humans.'], references: [refs.ncbiMiddleEar] },
    },
  },
  '2103': {
    name: 'Stapedius',
    identifiers: { ta2: '2103', fma: '49027', latin: 'musculus stapedius', sideSpecificFma: { left: '49030', right: '49029' }, aliases: ['stapedius muscle'] },
    facts: {
      location: { values: ['Small skeletal muscle of the middle ear arising from the pyramidal eminence on the posterior/medial wall of the tympanic cavity.'], references: [refs.ncbiInnerEar, refs.ncbiStapes, refs.ta2Stapedius] },
      origin: { values: ['Pyramidal eminence of the posterior middle-ear cavity.'], references: [refs.ncbiInnerEar, refs.ncbiStapes] },
      insertion: { values: ['Neck of the stapes; the tendon is also described as attaching to the posterior crus.'], references: [refs.ncbiInnerEar, refs.ncbiStapes] },
      action: { values: ['Pulls the stapes posteriorly, stiffens the ossicular chain, reduces low-frequency sound transmission, and is the principal effector of the acoustic reflex in humans.'], references: [refs.ncbiMiddleEar, refs.ncbiInnerEar] },
      innervation: { values: ['Nerve to stapedius from the facial nerve (CN VII).'], references: [refs.ncbiMiddleEar, refs.ncbiInnerEar] },
    },
  },
  '2128': {
    name: 'Levator veli palatini',
    identifiers: { ta2: '2128', fma: '46727', latin: 'musculus levator veli palatini', sideSpecificFma: { left: '46729', right: '46728' }, aliases: ['elevator veli palatini'] },
    facts: {
      location: { values: ['Soft-palate muscle emerging from the auditory tube and petrous temporal bone toward the palatine aponeurosis; paratubal in position.'], references: [refs.ncbiPalate, refs.ncbiMiddleEar, refs.ta2Lvp] },
      origin: { values: ['Petrous part of the temporal bone and cartilaginous auditory (Eustachian) tube.'], references: [refs.ncbiPalate, refs.ncbiMiddleEar] },
      insertion: { values: ['Palatine aponeurosis.'], references: [refs.ncbiPalate] },
      action: { values: ['Elevates the soft palate during swallowing to prevent entry into the nasopharynx and supports auditory-tube function.'], references: [refs.ncbiPalate, refs.ncbiMiddleEar] },
      innervation: { values: ['Pharyngeal plexus of the vagus nerve (CN X).'], references: [refs.ncbiPalate, refs.ncbiMiddleEar] },
    },
    notes: {
      disputedClaim: { values: ['Direct active dilation of the auditory tube is not asserted as the primary action; tensor veli palatini is the primary dilator and levator veli palatini has a secondary or limited role.'], references: [refs.ncbiMiddleEar, refs.ncbiTvp] },
    },
  },
  '2129': {
    name: 'Tensor veli palatini',
    identifiers: { ta2: '2129', fma: '46730', latin: 'musculus tensor veli palatini', sideSpecificFma: { left: '46732', right: '46731' }, aliases: [] },
    facts: {
      location: { values: ['Palatal muscle at the base of the skull, close to tensor tympani, with a tendon hooking around the pterygoid hamulus.'], references: [refs.ncbiTvp, refs.ncbiMiddleEar, refs.ta2Tvp] },
      origin: { values: ['Inferior surface of the cartilaginous auditory tube, scaphoid fossa, and spine of the sphenoid.'], references: [refs.ncbiTvp, refs.ncbiPalate] },
      insertion: { values: ['Palatine aponeurosis and horizontal plate of the palatine bone after becoming tendinous around the pterygoid hamulus.'], references: [refs.ncbiTvp, refs.ncbiPalate] },
      action: { values: ['Tenses the soft palate and dilates the auditory tube for pressure equalization, aiding swallowing.'], references: [refs.ncbiTvp, refs.ncbiPalate, refs.ncbiMiddleEar] },
      innervation: { values: ['Medial pterygoid nerve from the mandibular division of the trigeminal nerve (CN V3).'], references: [refs.ncbiTvp, refs.ncbiPalate, refs.ncbiMiddleEar] },
    },
  },
  '2130': {
    name: 'Uvular muscle',
    identifiers: { ta2: '2130', fma: '46733', latin: 'musculus uvulae', sideSpecificFma: { left: '46735', right: '46734' }, aliases: ['musculus azygos uvulae', 'uvularis'] },
    facts: {
      location: { values: ['Midline soft-palate muscle within the uvula; FMA records left and right instances despite the singular TA2 term.'], references: [refs.ncbiPalate, refs.ta2Uvular, refs.fmaUvular] },
      origin: { values: ['Posterior nasal spine and palatine aponeurosis.'], references: [refs.ncbiPalate] },
      insertion: { values: ['Mucous membrane of the uvula.'], references: [refs.ncbiPalate] },
      action: { values: ['Shortens the uvula; ipsilateral contraction draws the uvula upward on the same side.'], references: [refs.ncbiPalate] },
      innervation: { values: ['Pharyngeal plexus of the vagus nerve (CN X).'], references: [refs.ncbiPalate] },
    },
    notes: {
      terminology: { values: ['Historical “azygos uvulae” terminology is retained as an alias only; the canonical record uses TA2 musculus uvulae and FMA Uvular muscle with lateralized instances.'], references: [refs.ta2Uvular, refs.fmaUvular] },
    },
  },
  '2191': {
    name: 'Salpingopharyngeus',
    identifiers: { ta2: '2191', fma: '46665', latin: 'musculus salpingopharyngeus', sideSpecificFma: { left: '46670', right: '46669' }, aliases: ['musculus pharyngotubalis', 'salpingopharyngeus muscle'] },
    facts: {
      location: { values: ['Longitudinal pharyngeal muscle descending in the salpingopharyngeal fold from the auditory tube and blending with palatopharyngeus.'], references: [refs.ncbiPharynx, refs.ncbiMiddleEar, refs.ta2Salpingopharyngeus] },
      origin: { values: ['Inferior aspect and cartilaginous part of the auditory (Eustachian) tube.'], references: [refs.ncbiPharynx, refs.ncbiMiddleEar] },
      insertion: { values: ['Blends into palatopharyngeus and thereby toward the thyroid cartilage and constrictor fibres.'], references: [refs.ncbiPharynx, refs.ncbiMiddleEar] },
      action: { values: ['Elevates the pharynx and larynx in swallowing and phonation; direct auditory-tube dilation is limited.'], references: [refs.ncbiPharynx, refs.ncbiMiddleEar] },
      innervation: { values: ['Vagus nerve (CN X) via the pharyngeal plexus.'], references: [refs.ncbiMiddleEar] },
    },
    notes: {
      variation: { values: ['StatPearls reports the muscle is present in approximately 63% of cadavers; this is a population variation, not a reason to exclude the required target.'], references: [refs.ncbiPharynx] },
    },
  },
}

const fmaRefsByTa2 = {
  '2121': refs.fmaStyloglossus,
  '2131': refs.fmaPalatoglossus,
  '2283': refs.fmaSemispinalisCapitis,
  '2102': refs.fmaTensorTympani,
  '2103': refs.fmaStapedius,
  '2128': refs.fmaLvp,
  '2129': refs.fmaTvp,
  '2130': refs.fmaUvular,
  '2191': refs.fmaSalpingopharyngeus,
}

const licenseUrlFor = (licence) => {
  if (licence === 'CC BY-SA 2.1 JP') return 'https://creativecommons.org/licenses/by-sa/2.1/jp/'
  if (licence?.startsWith('3D Slicer License')) return 'https://www.slicer.org/wiki/LICENSE'
  return manifest.licenseUrl
}

const records = manifest.meshes.map((mesh) => {
  const muscle = muscles[mesh.sourceTa2]
  if (!muscle) throw new Error(`Unexpected source TA2 ${mesh.sourceTa2}`)
  const fmaRef = fmaRefsByTa2[mesh.sourceTa2]
  return {
    id: mesh.structureId,
    name: `${muscle.name} ${mesh.laterality}`,
    laterality: mesh.laterality,
    designation: 'required',
    classification: mesh.classification,
    identifiers: {
      ...muscle.identifiers,
      sideSpecificFma: muscle.identifiers.sideSpecificFma[mesh.laterality],
    },
    facts: Object.fromEntries(Object.entries(muscle.facts).map(([field, value]) => [field, {
      values: value.values,
      references: [...value.references, fmaRef],
    }])),
    anatomyNotes: Object.fromEntries(Object.entries(muscle.notes ?? {}).map(([key, value]) => [key, value])),
    sourceVerification: {
      status: 'anatomy-verified-geometry-pending-owner-review',
      note: 'Names and identifiers were verified from generic TA2/FMA terms; laterality comes from the source .l/.r node and FMA side instances, not from the generic TA2 term. Field-level facts were reviewed from the cited anatomy sources. Geometry is a candidate only; no lesson coverage is claimed.',
    },
    geometry: [{
      url: manifest.runtime.url,
      node: mesh.nodeName,
      sha256: manifest.runtime.sha256,
      laterality: mesh.laterality,
      sourceNodeNames: [mesh.sourceNodeName],
      triangles: mesh.runtimeTriangles ?? mesh.triangles,
      runtimeGeometrySha256: mesh.runtimeGeometrySha256 ?? mesh.geometrySha256,
      sourceCredit: mesh.sourceCredit,
      anatomyBasis: mesh.anatomyBasis,
    }],
    license: {
      id: mesh.sourceCredit?.licence ?? manifest.license,
      url: licenseUrlFor(mesh.sourceCredit?.licence),
      credit: mesh.sourceCredit?.source === 'ours'
        ? 'Derived from lucgrn3/anatomy-models; CC BY-SA 4.0 modelled node.'
        : mesh.sourceCredit?.source === 'bp3d'
          ? 'Derived from lucgrn3/anatomy-models; BodyParts3D node, CC BY-SA 2.1 Japan notice retained.'
          : 'Derived from lucgrn3/anatomy-models; Open Anatomy node under the 3D Slicer License, notice retained.',
      files: Object.values(manifest.licenseFiles ?? {}),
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
  generatedBy: 'scripts/build-head-neck-batch5-records.mjs',
  count: records.length,
  geometrySha256: manifest.runtime.sha256,
  unsupportedFieldCount: 0,
  unsupportedFields: [],
  records,
}
writeFileSync(path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-batch5-records.json'), `${JSON.stringify(report, null, 2)}\n`)
console.log(`Wrote ${records.length} Batch 5 sourced records with ${report.unsupportedFieldCount} unsupported fields`)
