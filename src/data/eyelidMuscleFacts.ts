import type { GastrocnemiusFact } from './gastrocnemiusFacts'

const sources = [
  { url: 'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/39621066/', fields: ['location', 'origin', 'insertion'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/11426311/', fields: ['origin', 'insertion'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/14574463/', fields: ['innervation'] },
] as const

const innervation = 'Facial nerve (CN VII), with regional contributions from temporal, zygomatic, and buccal branches.'

export const eyelidMuscleFacts: Readonly<Record<'whole' | 'orbital' | 'palpebral', GastrocnemiusFact>> = {
  whole: {
    name: 'Orbicularis oculi',
    aliases: ['Orbicularis oculi muscle'],
    location: 'Superficial muscle around the orbit and within both eyelids.',
    origin: 'Medial attachments near the inner corner of the eye, including the medial orbital margin and medial palpebral ligament region.',
    insertion: 'Fibers of the eyelid part converge at the lateral palpebral raphe. Outer orbital fibers blend with neighboring fibers and soft tissue around the outer orbit.',
    actions: ['Closes the eyelids during blinking and sustained eye closure'],
    innervation,
    ta2Id: 2066,
    fmaTermId: 'FMA:46779',
    fmaInstanceIds: { left: 'FMA:46793', right: 'FMA:46792' },
    inheritedFields: [],
    sources: [...sources, { url: 'https://pubmed.ncbi.nlm.nih.gov/12612018/', fields: ['actions'] }],
  },
  orbital: {
    name: 'Orbital part of orbicularis oculi',
    aliases: ['Orbital orbicularis oculi', 'Orbicularis oculi orbital part'],
    location: 'Outer portion of the muscle surrounding the bony orbital margin.',
    origin: 'Medial orbital margin and neighboring tissue at the inner corner of the eye.',
    insertion: 'The upper and lower fibers curve around the orbit, meet laterally, and blend with subcutaneous tissue toward the temple.',
    actions: ['Helps squeeze the eyelids shut during forceful eye closure'],
    innervation,
    ta2Id: 2070,
    fmaTermId: 'FMA:46781',
    fmaInstanceIds: { left: 'FMA:46783', right: 'FMA:46782' },
    inheritedFields: ['innervation'],
    sources: [...sources, { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12358864/', fields: ['actions'] }],
  },
  palpebral: {
    name: 'Palpebral part of orbicularis oculi',
    aliases: ['Palpebral orbicularis oculi', 'Orbicularis oculi palpebral part'],
    location: 'Within the upper and lower eyelids, in front of the tarsal plates and orbital septum.',
    origin: 'Medial palpebral ligament region at the inner corner of the eye.',
    insertion: 'Lateral palpebral raphe at the outer corner of the eye.',
    actions: ['Closes the eyelids during blinking and gentle eye closure'],
    innervation,
    ta2Id: 2067,
    fmaTermId: 'FMA:46784',
    fmaInstanceIds: { left: 'FMA:46786', right: 'FMA:46785' },
    inheritedFields: ['innervation'],
    sources: [...sources, { url: 'https://pubmed.ncbi.nlm.nih.gov/3669426/', fields: ['actions'] }],
  },
}

export const unverifiedEyelidSubdivisionGeometry = [
  { name: 'Ciliary bundle of orbicularis oculi', ta2Id: 2068, fmaTermId: 'FMA:77246' },
  { name: 'Deep palpebral part of orbicularis oculi', ta2Id: 2069, fmaTermId: 'FMA:59420' },
] as const
