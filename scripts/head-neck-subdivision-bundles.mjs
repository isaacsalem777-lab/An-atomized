// Bot2-owned declaration of source-backed head/neck geometry components.
//
// Only exact source nodes, or explicitly documented colli -> cervicis terminology aliases,
// are admitted. A source parent mesh is never assigned to a child identity, and a single
// midline mesh is never duplicated into bilateral identities. This file is the single
// source of truth used by scripts/build-head-neck-assets.mjs and the scoped asset test.

const suboccipital = 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg'
const neck = 'Cervical_part_of_muscular_systemg/Muscles_of_neckg'
const splenius = 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Spinotransversales_musclesg/Splenius_musclesg'
const iliocostalis = 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Iliocostalis_musclesg'
const longissimus = 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Longissimus_musclesg'
const spinalis = 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Spinalis_musclesg'
const semispinalis = 'Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Transversospinal_musclesg/Semispinalis_musclesg'
const facial = 'Cranial_part_of_muscular_systemg/Muscles_of_headg/Superficial_muscles_of_headg/Facial_musclesg'
const softPalate = 'Cranial_part_of_muscular_systemg/Muscles_of_headg/Muscles_of_soft_palateg'
const laryngeal = 'Cervical_part_of_muscular_systemg/Muscles_of_neckg/Laryngeal_musclesg'

const suffix = (side) => (side === 'left' ? 'l' : 'r')

function paired({ slug, parentPath, sourceBase, sourceNames, triangles, classification, note, midlineTolerance = 0 }) {
  return ['left', 'right'].map((laterality) => {
    const sourceNodeName = sourceNames ? sourceNames[laterality] : `${sourceBase}${suffix(laterality)}`
    return {
      structureId: `anatomy:muscle:${slug}:${laterality}`,
      assetId: `bot2-head-neck-batch1:${slug}--${laterality}`,
      sourceMeshId: `z-anatomy:muscular:${slug}:${laterality}`,
      sourceNodeName,
      sourceNodePath: `${parentPath}/${sourceNodeName}`,
      nodePath: `${slug}--${laterality}`,
      laterality,
      triangles,
      vertices: triangles * 3,
      classification,
      midlineTolerance,
      note,
    }
  })
}

const groups = [
  paired({
    slug: 'rectus-capitis-posterior-major',
    parentPath: suboccipital,
    sourceBase: 'Rectus_posterior_major_capitis_muscle',
    triangles: 788,
    classification: 'exact-name',
    note: 'Exact TA2 word-order alias and matching left/right source nodes; independently selectable suboccipital muscle.',
  }),
  paired({
    slug: 'rectus-capitis-posterior-minor',
    parentPath: suboccipital,
    sourceBase: 'Rectus_posterior_minor_capitis_muscle',
    triangles: 432,
    classification: 'exact-name',
    note: 'Exact TA2 word-order alias and matching left/right source nodes; independently selectable suboccipital muscle.',
  }),
  paired({
    slug: 'obliquus-capitis-superior',
    parentPath: suboccipital,
    sourceBase: 'Obliquus_superior_capitis_muscle',
    triangles: 654,
    classification: 'exact-name',
    note: 'Exact TA2 word-order alias and matching left/right source nodes; independently selectable suboccipital muscle.',
  }),
  paired({
    slug: 'obliquus-capitis-inferior',
    parentPath: suboccipital,
    sourceBase: 'Obliquus_inferior_capitis_muscle',
    triangles: 540,
    classification: 'exact-name',
    note: 'Exact TA2 word-order alias and matching left/right source nodes; independently selectable suboccipital muscle.',
  }),
  paired({
    slug: 'rectus-capitis-anterior',
    parentPath: neck,
    sourceBase: 'Rectus_anterior_capitis_muscle',
    triangles: 396,
    classification: 'exact-name',
    note: 'Exact TA2 word-order alias and matching left/right source nodes; independently selectable anterior cervical muscle.',
  }),
  paired({
    slug: 'rectus-capitis-lateralis',
    parentPath: neck,
    sourceBase: 'Rectus_lateralis_capitis_muscle',
    triangles: 360,
    classification: 'exact-name',
    note: 'Exact TA2 word-order alias and matching left/right source nodes; independently selectable lateral cervical muscle.',
  }),
  paired({
    slug: 'splenius-capitis',
    parentPath: splenius,
    sourceBase: 'Splenius_capitis_muscle',
    triangles: 5262,
    classification: 'exact-name',
    midlineTolerance: 0.005,
    note: 'Exact source name and laterality; the meshes touch the spinous midline slightly, with bounded centroid checks only.',
  }),
  paired({
    slug: 'splenius-cervicis',
    parentPath: splenius,
    sourceBase: 'Splenius_colli_muscle',
    triangles: 4314,
    classification: 'terminology-alias',
    midlineTolerance: 0.005,
    note: 'Source calls this muscle splenius colli; TA2 target calls it splenius cervicis. Accepted alias, not a fabricated identity.',
  }),
  paired({
    slug: 'iliocostalis-cervicis',
    parentPath: iliocostalis,
    sourceNames: { left: 'Iliocostalis_colli_muscle', right: 'Iliocostalis_colli_muscler' },
    triangles: 2050,
    classification: 'terminology-alias',
    note: 'Source calls this muscle iliocostalis colli. The left node lacks the usual l suffix; alignment confirms positive-X laterality.',
  }),
  paired({
    slug: 'longissimus-cervicis',
    parentPath: longissimus,
    sourceBase: 'Longissimus_colli_muscle',
    triangles: 1826,
    classification: 'terminology-alias',
    note: 'Source calls this muscle longissimus colli; TA2 target calls it longissimus cervicis. Accepted alias.',
  }),
  paired({
    slug: 'spinalis-capitis',
    parentPath: spinalis,
    sourceBase: 'Spinalis_capitis_muscle',
    triangles: 2560,
    classification: 'exact-name',
    note: 'Exact source name and laterality; independently selectable epaxial muscle.',
  }),
  paired({
    slug: 'spinalis-cervicis',
    parentPath: spinalis,
    sourceBase: 'Spinalis_colli_muscle',
    triangles: 596,
    classification: 'terminology-alias',
    note: 'Source calls this muscle spinalis colli; TA2 target calls it spinalis cervicis. Accepted alias.',
  }),
  paired({
    slug: 'semispinalis-cervicis',
    parentPath: semispinalis,
    sourceBase: 'Semispinalis_colli_muscle',
    triangles: 2584,
    classification: 'terminology-alias',
    note: 'Source calls this muscle semispinalis colli; TA2 target calls it semispinalis cervicis. Accepted alias.',
  }),
  paired({
    slug: 'depressor-septi-nasi',
    parentPath: facial,
    sourceBase: 'Depressor_septi_nasi',
    triangles: 276,
    classification: 'exact-name',
    note: 'Exact source name and laterality; independently selectable facial muscle.',
  }),
  paired({
    slug: 'palatopharyngeus',
    parentPath: softPalate,
    sourceBase: 'Palatopharyngeus_muscle',
    triangles: 15282,
    classification: 'exact-name',
    note: 'Exact source name and laterality; independently selectable soft-palate muscle.',
  }),
  paired({
    slug: 'posterior-cricoarytenoid',
    parentPath: laryngeal,
    sourceBase: 'Posterior_crico-arytenoid_muscle',
    triangles: 1812,
    classification: 'exact-name',
    note: 'Exact source name and laterality; independently selectable laryngeal muscle.',
  }),
  paired({
    slug: 'lateral-cricoarytenoid',
    parentPath: laryngeal,
    sourceBase: 'Lateral_crico-arytenoid_muscle',
    triangles: 1624,
    classification: 'exact-name',
    note: 'Exact source name and laterality; independently selectable laryngeal muscle.',
  }),
]

export const headNeckComponents = groups.flat()

export const headNeckBundle = {
  batchId: 'head-neck-batch-1',
  assetId: 'bot2-head-neck-batch-1',
  version: '1.0.0',
  lessonId: 'head-neck-identification',
  components: headNeckComponents,
}

export const headNeckDeficiencies = [
  {
    reason: 'composite-parts-require-owner-approval',
    ids: [
      'anatomy:muscle:occipitofrontalis:left',
      'anatomy:muscle:occipitofrontalis:right',
      'anatomy:muscle:cricothyroid:left',
      'anatomy:muscle:cricothyroid:right',
      'anatomy:muscle:thyroarytenoid:left',
      'anatomy:muscle:thyroarytenoid:right',
    ],
  },
  {
    reason: 'synonym-source-requires-owner-approval',
    ids: [
      'anatomy:muscle:levator-labii-superioris-alaeque-nasi:left',
      'anatomy:muscle:levator-labii-superioris-alaeque-nasi:right',
    ],
  },
  {
    reason: 'partial-named-part-only',
    ids: [
      'anatomy:muscle:oblique-arytenoid:left',
      'anatomy:muscle:oblique-arytenoid:right',
    ],
  },
  {
    reason: 'single-midline-source-cannot-satisfy-bilateral-ids',
    ids: [
      'anatomy:muscle:transverse-arytenoid:left',
      'anatomy:muscle:transverse-arytenoid:right',
    ],
  },
  {
    reason: 'whole-muscle-node-only-no-source-backed-head',
    ids: [
      'anatomy:muscle:medial-pterygoid:deep:left',
      'anatomy:muscle:medial-pterygoid:deep:right',
      'anatomy:muscle:medial-pterygoid:superficial:left',
      'anatomy:muscle:medial-pterygoid:superficial:right',
      'anatomy:muscle:sternocleidomastoid:sternal:left',
      'anatomy:muscle:sternocleidomastoid:sternal:right',
      'anatomy:muscle:sternocleidomastoid:clavicular:left',
      'anatomy:muscle:sternocleidomastoid:clavicular:right',
    ],
  },
  {
    reason: 'no-acceptable-independent-source-node',
    ids: [
      'anatomy:muscle:styloglossus:left',
      'anatomy:muscle:styloglossus:right',
      'anatomy:muscle:palatoglossus:left',
      'anatomy:muscle:palatoglossus:right',
      'anatomy:muscle:semispinalis-capitis:left',
      'anatomy:muscle:semispinalis-capitis:right',
      'anatomy:muscle:scalenus-minimus:left',
      'anatomy:muscle:scalenus-minimus:right',
      'anatomy:muscle:levator-glandulae-thyroideae:unpaired',
      'anatomy:muscle:auricularis-anterior:left',
      'anatomy:muscle:auricularis-anterior:right',
      'anatomy:muscle:auricularis-superior:left',
      'anatomy:muscle:auricularis-superior:right',
      'anatomy:muscle:auricularis-posterior:left',
      'anatomy:muscle:auricularis-posterior:right',
      'anatomy:muscle:helicis-major:left',
      'anatomy:muscle:helicis-major:right',
      'anatomy:muscle:helicis-minor:left',
      'anatomy:muscle:helicis-minor:right',
      'anatomy:muscle:tragicus:left',
      'anatomy:muscle:tragicus:right',
      'anatomy:muscle:muscle-of-terminal-notch-of-auricle:left',
      'anatomy:muscle:muscle-of-terminal-notch-of-auricle:right',
      'anatomy:muscle:pyramidal-muscle-of-auricle:left',
      'anatomy:muscle:pyramidal-muscle-of-auricle:right',
      'anatomy:muscle:antitragicus:left',
      'anatomy:muscle:antitragicus:right',
      'anatomy:muscle:transverse-muscle-of-auricle:left',
      'anatomy:muscle:transverse-muscle-of-auricle:right',
      'anatomy:muscle:oblique-muscle-of-auricle:left',
      'anatomy:muscle:oblique-muscle-of-auricle:right',
      'anatomy:muscle:tensor-tympani:left',
      'anatomy:muscle:tensor-tympani:right',
      'anatomy:muscle:stapedius:left',
      'anatomy:muscle:stapedius:right',
      'anatomy:muscle:depressor-supercilii:left',
      'anatomy:muscle:depressor-supercilii:right',
      'anatomy:muscle:transversus-menti:left',
      'anatomy:muscle:transversus-menti:right',
      'anatomy:muscle:superior-longitudinal-muscle-of-tongue:left',
      'anatomy:muscle:superior-longitudinal-muscle-of-tongue:right',
      'anatomy:muscle:inferior-longitudinal-muscle-of-tongue:left',
      'anatomy:muscle:inferior-longitudinal-muscle-of-tongue:right',
      'anatomy:muscle:transverse-muscle-of-tongue:left',
      'anatomy:muscle:transverse-muscle-of-tongue:right',
      'anatomy:muscle:vertical-muscle-of-tongue:left',
      'anatomy:muscle:vertical-muscle-of-tongue:right',
      'anatomy:muscle:levator-veli-palatini:left',
      'anatomy:muscle:levator-veli-palatini:right',
      'anatomy:muscle:tensor-veli-palatini:left',
      'anatomy:muscle:tensor-veli-palatini:right',
      'anatomy:muscle:uvular-muscle:left',
      'anatomy:muscle:uvular-muscle:right',
      'anatomy:muscle:salpingopharyngeus:left',
      'anatomy:muscle:salpingopharyngeus:right',
      'anatomy:muscle:ceratocricoid:left',
      'anatomy:muscle:ceratocricoid:right',
      'anatomy:muscle:transversus-nuchae:left',
      'anatomy:muscle:transversus-nuchae:right',
    ],
  },
]
