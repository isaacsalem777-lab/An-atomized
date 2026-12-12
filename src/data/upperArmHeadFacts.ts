type HeadFactField = 'name' | 'location' | 'origin' | 'insertion' | 'actions' | 'innervation'

export type UpperArmHeadFact = {
  readonly name: string
  readonly aliases: readonly string[]
  readonly location: string
  readonly origin: string
  readonly insertion: string
  readonly actions: readonly string[]
  readonly innervation: string
  readonly ta2Id: number
  readonly fmaInstanceIds?: Readonly<Record<'left' | 'right', string>>
  readonly inheritedFields: readonly HeadFactField[]
  readonly sources: readonly {
    readonly url: string
    readonly fields: readonly HeadFactField[]
  }[]
}

const ta2 = { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] } as const
const bicepsSources = [
  ta2,
  { url: 'https://pubmed.ncbi.nlm.nih.gov/38446211/', fields: ['location', 'actions'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/21698491/', fields: ['insertion'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/15768419/', fields: ['innervation'] },
] as const
const tricepsSources = [
  ta2,
  { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7709896/', fields: ['location', 'origin'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/31993688/', fields: ['insertion'] },
  { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6136322/', fields: ['actions'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/30483020/', fields: ['innervation'] },
] as const

const bicepsShared = {
  location: 'Anterior compartment of the upper arm.',
  insertion: 'Radial tuberosity.',
  actions: ['Flexes the elbow', 'Supinates the forearm'],
  innervation: 'Musculocutaneous nerve.',
  inheritedFields: ['location', 'insertion', 'actions', 'innervation'],
} as const
const tricepsShared = {
  location: 'Posterior compartment of the upper arm.',
  insertion: 'Olecranon of the ulna.',
  actions: ['Extends the elbow'],
  innervation: 'Radial nerve.',
  inheritedFields: ['location', 'insertion', 'actions', 'innervation'],
} as const

export const upperArmHeadFacts: Readonly<
  Record<'biceps-brachii' | 'triceps-brachii', Readonly<Record<string, UpperArmHeadFact>>>
> = {
  'biceps-brachii': {
    long: {
      ...bicepsShared,
      name: 'Long head of biceps brachii',
      aliases: ['Biceps brachii long head', 'Long head of biceps'],
      origin: 'Supraglenoid tubercle of the scapula and adjacent superior glenoid labrum.',
      ta2Id: 2465,
      fmaInstanceIds: { left: 'FMA:37687', right: 'FMA:37686' },
      sources: [
        ...bicepsSources,
        { url: 'https://pubmed.ncbi.nlm.nih.gov/7983126/', fields: ['origin'] },
      ],
    },
    short: {
      ...bicepsShared,
      name: 'Short head of biceps brachii',
      aliases: ['Biceps brachii short head', 'Short head of biceps'],
      origin: 'Tip of the coracoid process of the scapula.',
      ta2Id: 2466,
      fmaInstanceIds: { left: 'FMA:37685', right: 'FMA:37684' },
      sources: [
        ...bicepsSources,
        { url: 'https://pubmed.ncbi.nlm.nih.gov/20532007/', fields: ['origin'] },
      ],
    },
  },
  'triceps-brachii': {
    long: {
      ...tricepsShared,
      name: 'Long head of triceps brachii',
      aliases: ['Triceps brachii long head', 'Long head of triceps'],
      origin: 'Infraglenoid tubercle of the scapula, with attachments to the adjacent shoulder joint capsule and glenoid labrum.',
      actions: ['Extends the elbow', 'Assists with extension and adduction at the shoulder'],
      innervation: 'Primarily the radial nerve. Axillary nerve contributions have been documented in some specimens.',
      inheritedFields: ['location', 'insertion'],
      ta2Id: 2472,
      fmaInstanceIds: { left: 'FMA:37700', right: 'FMA:37699' },
      sources: [
        ...tricepsSources,
        { url: 'https://pubmed.ncbi.nlm.nih.gov/30976729/', fields: ['origin'] },
        { url: 'https://pubmed.ncbi.nlm.nih.gov/29418118/', fields: ['innervation'] },
      ],
    },
    lateral: {
      ...tricepsShared,
      name: 'Lateral head of triceps brachii',
      aliases: ['Triceps brachii lateral head', 'Lateral head of triceps'],
      origin: 'Back of the humerus above and lateral to the radial groove.',
      ta2Id: 2473,
      fmaInstanceIds: { left: 'FMA:37698', right: 'FMA:37697' },
      sources: tricepsSources,
    },
    medial: {
      ...tricepsShared,
      name: 'Medial head of triceps brachii',
      aliases: ['Triceps brachii medial head', 'Medial head of triceps'],
      origin: 'Back of the humerus below the radial groove, with contributions from the intermuscular septa.',
      ta2Id: 2474,
      fmaInstanceIds: { left: 'FMA:37696', right: 'FMA:37695' },
      sources: tricepsSources,
    },
  },
}
