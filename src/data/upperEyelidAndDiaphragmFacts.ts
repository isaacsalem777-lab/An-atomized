import type { GastrocnemiusFact } from './gastrocnemiusFacts'
import type { UpperArmHeadFact } from './upperArmHeadFacts'

const nomenclature = {
  url: 'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf',
  fields: ['name'],
} as const

export const levatorPalpebraeSuperiorisFact: GastrocnemiusFact = {
  name: 'Levator palpebrae superioris',
  aliases: ['Levator palpebrae superioris muscle', 'Upper eyelid levator'],
  location: 'Upper part of the orbit, above the superior rectus muscle.',
  origin: 'Sphenoid region near the opening of the optic canal, above the origin of the superior rectus.',
  insertion: 'Upper eyelid tarsal plate and skin through the levator aponeurosis.',
  actions: ['Raises the upper eyelid to open the eye'],
  innervation: 'Superior division of the oculomotor nerve (CN III).',
  ta2Id: 2052,
  fmaTermId: 'FMA:49041',
  fmaInstanceIds: { left: 'FMA:49049', right: 'FMA:49048' },
  inheritedFields: [],
  sources: [
    nomenclature,
    { url: 'https://pubmed.ncbi.nlm.nih.gov/35157253/', fields: ['location', 'origin'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/24450257/', fields: ['insertion', 'innervation'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/20584021/', fields: ['insertion'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/31726207/', fields: ['actions', 'innervation'] },
  ],
}

export const diaphragmFact: UpperArmHeadFact & { readonly fmaTermId: string } = {
  name: 'Diaphragm',
  aliases: ['Thoracic diaphragm', 'Respiratory diaphragm', 'Thoracoabdominal diaphragm'],
  location: 'Dome-shaped sheet separating the chest and abdominal cavities.',
  origin: 'Xiphoid process, inner surfaces of the lower ribs and their cartilages, and lumbar crura and arcuate ligaments.',
  insertion: 'Central tendon of the diaphragm.',
  actions: ['Contracts and descends to expand the chest cavity during inhalation'],
  innervation: 'Right and left phrenic nerves, typically from spinal levels C3 to C5.',
  ta2Id: 2327,
  fmaTermId: 'FMA:13295',
  inheritedFields: [],
  sources: [
    nomenclature,
    { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3731110/', fields: ['location', 'origin', 'insertion'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/39982928/', fields: ['actions'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/35077891/', fields: ['innervation'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/38597949/', fields: ['innervation'] },
  ],
}
