import type { UpperArmHeadFact } from './upperArmHeadFacts'

export type GastrocnemiusFact = UpperArmHeadFact & {
  readonly fmaTermId: string
  readonly fmaInstanceIds: Readonly<Record<'left' | 'right', string>>
}

const sources = [
  { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/37846245/', fields: ['location', 'origin'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/25274919/', fields: ['insertion'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/39577118/', fields: ['actions'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/2292604/', fields: ['actions'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/36183935/', fields: ['innervation'] },
] as const

const actions = ['Plantarflexes the foot at the ankle', 'Assists knee flexion'] as const
const insertion = 'Calcaneal tuberosity through the calcaneal (Achilles) tendon.'
const innervation = 'Tibial nerve.'
const inheritedFields = ['actions'] as const

export const gastrocnemiusFacts: Readonly<Record<'whole' | 'medial' | 'lateral', GastrocnemiusFact>> = {
  whole: {
    name: 'Gastrocnemius',
    aliases: ['Gastrocnemius muscle'],
    location: 'Superficial posterior compartment of the leg. The two usual heads form the superficial calf.',
    origin: 'The medial and lateral heads arise from the medial and lateral femoral condyles, respectively.',
    insertion,
    actions,
    innervation,
    ta2Id: 2657,
    fmaTermId: 'FMA:22541',
    fmaInstanceIds: { left: 'FMA:22557', right: 'FMA:22556' },
    inheritedFields: [],
    sources,
  },
  medial: {
    name: 'Medial head of gastrocnemius',
    aliases: ['Gastrocnemius medial head', 'Medial gastrocnemius'],
    location: 'Medial side of the superficial calf below the knee.',
    origin: 'Medial condyle of the femur.',
    insertion: 'Calcaneal tuberosity via the calcaneal (Achilles) tendon. A dissection series traced its fibers across the inferior facet.',
    actions,
    innervation: 'Muscular branch of the tibial nerve to the medial head.',
    ta2Id: 2659,
    fmaTermId: 'FMA:45956',
    fmaInstanceIds: { left: 'FMA:45958', right: 'FMA:45957' },
    inheritedFields,
    sources,
  },
  lateral: {
    name: 'Lateral head of gastrocnemius',
    aliases: ['Gastrocnemius lateral head', 'Lateral gastrocnemius'],
    location: 'Lateral side of the superficial calf below the knee.',
    origin: 'Lateral condyle of the femur.',
    insertion: 'Calcaneal tuberosity via the calcaneal (Achilles) tendon. A dissection series traced its fibers to the lateral side of the middle facet.',
    actions,
    innervation: 'Muscular branch of the tibial nerve to the lateral head.',
    ta2Id: 2658,
    fmaTermId: 'FMA:45959',
    fmaInstanceIds: { left: 'FMA:45961', right: 'FMA:45960' },
    inheritedFields,
    sources,
  },
}

export const gastrocnemiusPlantarflexion = {
  action: 'ankle-plantarflexion',
  structures: ['whole', 'medial', 'lateral'],
  explanation: 'Both heads transmit force through the Achilles tendon to the heel. Their contribution to plantarflexion changes with knee position because the muscle crosses the knee.',
  sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/39577118/',
} as const
