import type { GastrocnemiusFact } from './gastrocnemiusFacts'

const nomenclature = {
  url: 'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf',
  fields: ['name'],
} as const

export const facialExpressionMuscleFacts: Readonly<
  Record<'zygomaticus-major' | 'zygomaticus-minor' | 'buccinator', GastrocnemiusFact>
> = {
  'zygomaticus-major': {
    name: 'Zygomaticus major',
    aliases: ['Zygomaticus major muscle', 'Major zygomatic muscle'],
    location: 'Superficial cheek, from the cheekbone toward the corner of the mouth.',
    origin: 'Lateral surface of the zygomatic bone near its temporal process.',
    insertion: 'Modiolus at the corner of the mouth.',
    actions: ['Pulls the corner of the mouth upward and laterally during smiling'],
    innervation: 'Facial nerve (CN VII), through zygomatic and buccal branches with variable contributions.',
    ta2Id: 2079,
    fmaTermId: 'FMA:46810',
    fmaInstanceIds: { left: 'FMA:46813', right: 'FMA:46812' },
    inheritedFields: [],
    sources: [
      nomenclature,
      { url: 'https://pubmed.ncbi.nlm.nih.gov/32807628/', fields: ['location', 'origin'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/17638762/', fields: ['insertion'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/29846216/', fields: ['actions'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/37283304/', fields: ['innervation'] },
    ],
  },
  'zygomaticus-minor': {
    name: 'Zygomaticus minor',
    aliases: ['Zygomaticus minor muscle', 'Minor zygomatic muscle'],
    location: 'Superficial cheek, medial to zygomaticus major.',
    origin: 'Zygomatic bone.',
    insertion: 'Upper lip. Some fibers may also attach to the lateral side of the nose.',
    actions: ['Elevates the upper lip'],
    innervation: 'Facial nerve (CN VII), with buccal branches documented.',
    ta2Id: 2080,
    fmaTermId: 'FMA:46811',
    fmaInstanceIds: { left: 'FMA:46815', right: 'FMA:46814' },
    inheritedFields: [],
    sources: [
      nomenclature,
      { url: 'https://pubmed.ncbi.nlm.nih.gov/35077411/', fields: ['location', 'origin'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/25006853/', fields: ['insertion', 'actions'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/37036327/', fields: ['innervation'] },
    ],
  },
  buccinator: {
    name: 'Buccinator',
    aliases: ['Buccinator muscle', 'Bucinator', 'Bucinator muscle'],
    location: 'Deep muscle of the cheek forming the lateral wall of the oral cavity.',
    origin: 'Traditionally described at the outer alveolar regions of the maxilla and mandible near the molars and at the posterior pterygomandibular region. The exact attachment pattern varies by anatomical description.',
    insertion: 'Modiolus at the corner of the mouth, with fibers blending into orbicularis oris.',
    actions: ['Compresses the cheek against the teeth', 'Helps keep food between the teeth during chewing'],
    innervation: 'Motor supply from buccal branches of the facial nerve (CN VII).',
    ta2Id: 2086,
    fmaTermId: 'FMA:46834',
    fmaInstanceIds: { left: 'FMA:46836', right: 'FMA:46835' },
    inheritedFields: [],
    sources: [
      nomenclature,
      { url: 'https://www.sciencedirect.com/science/article/pii/S094096022400089X', fields: ['origin', 'actions'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/15214310/', fields: ['location', 'origin', 'insertion'] },
      { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11816563/', fields: ['location', 'actions', 'innervation'] },
    ],
  },
}
