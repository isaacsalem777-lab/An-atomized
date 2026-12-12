import type { GastrocnemiusFact } from './gastrocnemiusFacts'

type Batch02Group =
  | 'rectus-capitis-posterior-major'
  | 'rectus-capitis-posterior-minor'
  | 'obliquus-capitis-superior'
  | 'obliquus-capitis-inferior'
  | 'semispinalis-capitis'

const allFields = ['location', 'origin', 'insertion', 'actions', 'innervation'] as const
const ta2Name = (id: number) => ({ url: `https://ta2viewer.openanatomy.org/?id=${id}&lang=en`, fields: ['name'] }) as const
const alphabeticalTables = {
  url: 'https://anatomy.ttuhscep.edu/anatomytables/muscles_alpha.html',
  title: 'TTUHSCEP Anatomy Tables · Muscles of the Back, Head and Neck Listed Alphabetically',
  publisher: 'Texas Tech University Health Sciences Center',
  fields: allFields,
} as const
const kenhub = (slug: string, title: string) => ({
  url: `https://www.kenhub.com/en/library/anatomy/${slug}`,
  title,
  publisher: 'Kenhub',
  fields: allFields,
}) as const
const ta2Suboccipital = {
  url: 'https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf',
  fields: ['name'],
} as const
const farLateralDissections = {
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9733796/',
  fields: allFields,
} as const
const greaterOccipitalNerveDissections = {
  url: 'https://doi.org/10.1111/joa.13959',
  fields: ['location'],
} as const
const rectusMinorDura = {
  url: 'https://pubmed.ncbi.nlm.nih.gov/8610241/',
  title: 'Anatomic relation between the rectus capitis posterior minor muscle and the dura mater',
  publisher: 'National Library of Medicine',
  fields: ['location'],
} as const
const rectusMinorMembrane = {
  url: 'https://pubmed.ncbi.nlm.nih.gov/16287092/',
  title: 'Soft tissue connection between rectus capitis posterior minor and the posterior atlanto-occipital membrane: a cadaveric study',
  publisher: 'National Library of Medicine',
  fields: ['location'],
} as const
const semispinalisEmg = {
  url: 'https://pubmed.ncbi.nlm.nih.gov/4842939/',
  title: 'The functions of semispinalis capitis and splenius capitis muscles: an electromyographic study',
  publisher: 'National Library of Medicine',
  fields: ['actions'],
} as const

const suboccipitalNerve = 'Suboccipital nerve (dorsal primary ramus of spinal nerve C1).'
// TA2 inverts the everyday word order: "rectus posterior major capitis" and
// "obliquus superior capitis". The aliases preserve both terminologies.
export const suboccipitalAndSemispinalisCapitisFacts: Readonly<Record<Batch02Group, GastrocnemiusFact>> = {
  'rectus-capitis-posterior-major': {
    name: 'Rectus capitis posterior major',
    aliases: [
      'Rectus capitis posterior major muscle',
      'Rectus posterior major capitis muscle',
      'Musculus rectus posterior major capitis',
    ],
    location: 'Deep suboccipital muscle of the posterior neck. With obliquus capitis superior and obliquus capitis inferior it bounds the suboccipital triangle, spanning from the axis to the occipital bone.',
    origin: 'Spinous process of the axis (C2).',
    insertion: 'Lateral part of the inferior nuchal line of the occipital bone.',
    actions: [
      'Extends the head at the atlanto-occipital joint',
      'Assists rotation of the head to the same side',
    ],
    innervation: suboccipitalNerve,
    ta2Id: 2249,
    fmaTermId: 'FMA:32525',
    fmaInstanceIds: { left: 'FMA:32531', right: 'FMA:32530' },
    inheritedFields: [],
    sources: [
      ta2Suboccipital,
      farLateralDissections,
    ],
  },
  'rectus-capitis-posterior-minor': {
    name: 'Rectus capitis posterior minor',
    aliases: [
      'Rectus capitis posterior minor muscle',
      'Rectus posterior minor capitis muscle',
      'Musculus rectus posterior minor capitis',
    ],
    location: 'Small, deep suboccipital muscle medial to rectus capitis posterior major, passing from the posterior atlas to the medial inferior nuchal line. Cadaver studies describe variable connective tissue bridges to the posterior atlanto-occipital membrane and adjacent dura.',
    origin: 'Posterior tubercle of the atlas (C1).',
    insertion: 'Medial part of the inferior nuchal line of the occipital bone.',
    actions: [
      'Extends the head at the atlanto-occipital joint',
    ],
    innervation: suboccipitalNerve,
    ta2Id: 2250,
    fmaTermId: 'FMA:32526',
    fmaInstanceIds: { left: 'FMA:32533', right: 'FMA:32532' },
    inheritedFields: [],
    sources: [
      ta2Suboccipital,
      farLateralDissections,
      rectusMinorDura,
      rectusMinorMembrane,
    ],
  },
  'obliquus-capitis-superior': {
    name: 'Obliquus capitis superior',
    aliases: [
      'Obliquus capitis superior muscle',
      'Obliquus superior capitis muscle',
      'Musculus obliquus superior capitis',
    ],
    location: 'Superolateral suboccipital muscle forming the upper border of the suboccipital triangle; it runs from the atlas to the occipital bone lateral to rectus capitis posterior major.',
    origin: 'Transverse process of the atlas (C1).',
    insertion: 'Lateral occipital bone between the superior and inferior nuchal lines, deep to the lateral semispinalis capitis.',
    actions: [
      'Extends the head at the atlanto-occipital joint',
      'Laterally flexes the head to the same side',
    ],
    innervation: suboccipitalNerve,
    ta2Id: 2251,
    fmaTermId: 'FMA:32527',
    fmaInstanceIds: { left: 'FMA:32535', right: 'FMA:32534' },
    inheritedFields: [],
    sources: [
      ta2Suboccipital,
      farLateralDissections,
    ],
  },
  'obliquus-capitis-inferior': {
    name: 'Obliquus capitis inferior',
    aliases: [
      'Obliquus capitis inferior muscle',
      'Obliquus inferior capitis muscle',
      'Musculus obliquus inferior capitis',
    ],
    location: 'Inferolateral suboccipital muscle forming the lower border of the suboccipital triangle; the greater occipital nerve typically curves around its inferior border.',
    origin: 'Spinous process of the axis (C2).',
    insertion: 'Transverse process of the atlas (C1).',
    actions: ['Rotates the head to the same side at the atlanto-axial joint'],
    innervation: suboccipitalNerve,
    ta2Id: 2252,
    fmaTermId: 'FMA:32528',
    fmaInstanceIds: { left: 'FMA:32537', right: 'FMA:32536' },
    inheritedFields: [],
    sources: [
      ta2Suboccipital,
      farLateralDissections,
      greaterOccipitalNerveDissections,
    ],
  },
  'semispinalis-capitis': {
    name: 'Semispinalis capitis',
    aliases: ['Semispinalis capitis muscle', 'Musculus semispinalis capitis'],
    location: 'Large paired transversospinalis muscle of the posterior neck, deep to trapezius and splenius capitis and superficial to semispinalis cervicis. Its fibers ascend to the occipital bone between the nuchal lines.',
    origin: 'Transverse processes of upper thoracic vertebrae, commonly T1–T6; many descriptions also include the lower cervical transverse or articular processes C4–C7, so the superior extent varies by source.',
    insertion: 'Occipital bone between the superior and inferior nuchal lines.',
    actions: [
      'Extends the head and cervical spine when both sides act together',
      'Assists ipsilateral lateral flexion and is commonly described as contributing to contralateral rotation',
    ],
    innervation: 'Medial branches of the posterior (dorsal) rami of adjacent cervical spinal nerves; upper cervical levels predominate.',
    ta2Id: 2283,
    fmaTermId: 'FMA:22830',
    fmaInstanceIds: { left: 'FMA:22877', right: 'FMA:22876' },
    inheritedFields: [],
    sources: [
      ta2Name(2283),
      alphabeticalTables,
      kenhub('semispinalis-capitis-muscle', 'Kenhub · Semispinalis capitis muscle'),
      semispinalisEmg,
    ],
  },
}
