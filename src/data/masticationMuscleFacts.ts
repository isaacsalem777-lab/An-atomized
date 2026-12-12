import type { GastrocnemiusFact } from './gastrocnemiusFacts'

const masseterSources = [
  { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/41007762/', fields: ['location', 'origin', 'insertion'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/7329054/', fields: ['actions'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/37633253/', fields: ['innervation'] },
] as const

const lateralPterygoidSources = [
  { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/39768794/', fields: ['location', 'origin', 'insertion'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/3478452/', fields: ['insertion', 'actions'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/9706677/', fields: ['innervation'] },
] as const

const masseterAction = ['Elevates the mandible to close the jaw'] as const
const masseterInnervation = 'Masseteric nerve, a branch of the mandibular division of the trigeminal nerve (V3).'
const lateralPterygoidInnervation = 'Branches of the mandibular division of the trigeminal nerve (V3).'

export const masticationMuscleFacts: Readonly<
  Record<'temporalis' | 'medial-pterygoid' | 'masseter' | 'lateral-pterygoid', GastrocnemiusFact>
> = {
  masseter: {
    name: 'Masseter',
    aliases: ['Masseter muscle'],
    location: 'Side of the face, over the outer surface of the mandibular ramus.',
    origin: 'Zygomatic arch, with attachment locations differing by part.',
    insertion: 'Lateral surface of the mandibular ramus and its angle, with deeper attachments extending toward the coronoid process.',
    actions: masseterAction,
    innervation: masseterInnervation,
    ta2Id: 2105,
    fmaTermId: 'FMA:48996',
    fmaInstanceIds: { left: 'FMA:48998', right: 'FMA:48997' },
    inheritedFields: [],
    sources: masseterSources,
  },
  'lateral-pterygoid': {
    name: 'Lateral pterygoid',
    aliases: ['Lateral pterygoid muscle', 'External pterygoid'],
    location: 'Deep in the face, in the infratemporal fossa.',
    origin: 'Infratemporal surface of the greater wing of the sphenoid and the lateral surface of its lateral pterygoid plate.',
    insertion: 'Pterygoid fovea on the mandibular neck, with variable attachments to the temporomandibular joint disc and capsule.',
    actions: ['Protrudes the mandible', 'Assists jaw opening', 'Contributes to moving the jaw to the opposite side'],
    innervation: lateralPterygoidInnervation,
    ta2Id: 2109,
    fmaTermId: 'FMA:49015',
    fmaInstanceIds: { left: 'FMA:49017', right: 'FMA:49016' },
    inheritedFields: [],
    sources: [...lateralPterygoidSources, { url: 'https://pubmed.ncbi.nlm.nih.gov/7396233/', fields: ['actions'] }],
  },
  temporalis: {
    name: 'Temporalis',
    aliases: ['Temporal muscle', 'Temporalis muscle'],
    location: 'Side of the skull above the zygomatic arch.',
    origin: 'Temporal fossa of the skull. Some fibers also arise from the zygomatic arch.',
    insertion: 'Coronoid process of the mandible and the adjacent medial aspect of the mandibular ramus.',
    actions: ['Elevates the mandible to close the jaw', 'Retracts the mandible'],
    innervation: 'Deep temporal nerves, typically from the mandibular division of the trigeminal nerve (V3).',
    ta2Id: 2108,
    fmaTermId: 'FMA:49006',
    fmaInstanceIds: { left: 'FMA:49008', right: 'FMA:49007' },
    inheritedFields: [],
    sources: [
      { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/19637294/', fields: ['location', 'origin', 'insertion'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/34353976/', fields: ['insertion'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/21739477/', fields: ['actions'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/26101977/', fields: ['innervation'] },
    ],
  },
  'medial-pterygoid': {
    name: 'Medial pterygoid',
    aliases: ['Medial pterygoid muscle', 'Internal pterygoid'],
    location: 'Deep in the face on the inner side of the mandibular ramus.',
    origin: 'The superficial head arises from the maxillary tuberosity and the pyramidal process of the palatine bone. The deep head arises from the medial surface of the lateral pterygoid plate and the pterygoid fossa, with variable extension onto the medial plate.',
    insertion: 'Pterygoid tuberosity on the medial surface of the mandibular ramus, near its angle.',
    actions: ['Elevates the mandible to close the jaw', 'Contributes to side-to-side jaw movement during chewing'],
    innervation: 'Nerve to the medial pterygoid, typically a direct branch of the mandibular division of the trigeminal nerve (V3).',
    ta2Id: 2113,
    fmaTermId: 'FMA:49011',
    fmaInstanceIds: { left: 'FMA:49013', right: 'FMA:49012' },
    inheritedFields: [],
    sources: [
      { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
      { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9180479/', fields: ['location', 'origin', 'insertion'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/28639342/', fields: ['origin'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/3458914/', fields: ['actions'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/34135200/', fields: ['innervation'] },
    ],
  },
}

export const masticationSubdivisionFacts: {
  readonly masseter: Readonly<Record<'superficial' | 'deep', GastrocnemiusFact>>
  readonly 'lateral-pterygoid': Readonly<Record<'superior' | 'inferior', GastrocnemiusFact>>
} = {
  masseter: {
    superficial: {
      name: 'Superficial part of masseter',
      aliases: ['Superficial masseter', 'Masseter superficial part'],
      location: 'Outer layer of the masseter on the side of the jaw.',
      origin: 'Anterior region of the zygomatic arch.',
      insertion: 'Outer surface of the mandibular angle and lower ramus.',
      actions: masseterAction,
      innervation: masseterInnervation,
      ta2Id: 2106,
      fmaTermId: 'FMA:49000',
      fmaInstanceIds: { left: 'FMA:49002', right: 'FMA:49001' },
      inheritedFields: ['actions', 'innervation'],
      sources: masseterSources,
    },
    deep: {
      name: 'Deep part of masseter',
      aliases: ['Deep masseter', 'Masseter deep part'],
      location: 'Beneath the superficial part of the masseter.',
      origin: 'Medial surface of the posterior zygomatic arch.',
      insertion: 'Upper part of the mandibular ramus, with attachment toward the coronoid process.',
      actions: masseterAction,
      innervation: masseterInnervation,
      ta2Id: 2107,
      fmaTermId: 'FMA:49003',
      fmaInstanceIds: { left: 'FMA:49005', right: 'FMA:49004' },
      inheritedFields: ['actions', 'innervation'],
      sources: masseterSources,
    },
  },
  'lateral-pterygoid': {
    superior: {
      name: 'Superior head of lateral pterygoid',
      aliases: ['Upper head of lateral pterygoid', 'Lateral pterygoid superior head'],
      location: 'Upper part of the lateral pterygoid in the infratemporal fossa.',
      origin: 'Infratemporal surface of the greater wing of the sphenoid.',
      insertion: 'Pterygoid fovea and, variably, the temporomandibular joint disc and capsule.',
      actions: ['Active during jaw closing and clenching in electromyographic studies'],
      innervation: lateralPterygoidInnervation,
      ta2Id: 2110,
      fmaTermId: 'FMA:49020',
      fmaInstanceIds: { left: 'FMA:49025', right: 'FMA:49024' },
      inheritedFields: ['innervation'],
      sources: lateralPterygoidSources,
    },
    inferior: {
      name: 'Inferior head of lateral pterygoid',
      aliases: ['Lower head of lateral pterygoid', 'Lateral pterygoid inferior head'],
      location: 'Lower part of the lateral pterygoid in the infratemporal fossa.',
      origin: 'Lateral surface of the lateral pterygoid plate of the sphenoid.',
      insertion: 'Pterygoid fovea on the neck of the mandible.',
      actions: ['Assists jaw opening and protrusion', 'Contributes to moving the jaw to the opposite side'],
      innervation: lateralPterygoidInnervation,
      ta2Id: 2111,
      fmaTermId: 'FMA:49021',
      fmaInstanceIds: { left: 'FMA:49023', right: 'FMA:49022' },
      inheritedFields: ['innervation'],
      sources: lateralPterygoidSources,
    },
  },
}

export const missingMedialPterygoidHeads = [
  { name: 'Superficial head of medial pterygoid', ta2Id: 2114, geometry: 'missing' },
  { name: 'Deep head of medial pterygoid', ta2Id: 2115, geometry: 'missing' },
] as const
