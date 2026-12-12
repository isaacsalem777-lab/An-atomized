import type { UpperArmHeadFact } from './upperArmHeadFacts'

const ta2 = { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] } as const
const deltoidSources = [
  ta2,
  { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11064717/', fields: ['location', 'origin', 'insertion'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/18691376/', fields: ['actions'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/24902102/', fields: ['innervation'] },
] as const
const trapeziusSources = [
  ta2,
  { url: 'https://pubmed.ncbi.nlm.nih.gov/23916077/', fields: ['location', 'origin', 'insertion', 'actions'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/26957148/', fields: ['innervation'] },
] as const
const deltoidInsertion = 'Deltoid tuberosity region on the lateral humerus. The exact tendon footprint varies.'
const trapeziusInnervation =
  'Spinal accessory nerve (cranial nerve XI). Cervical plexus motor contributions vary.'

export const shoulderBackPartFacts: {
  readonly deltoid: Readonly<Record<'acromial' | 'clavicular' | 'scapular-spinal', UpperArmHeadFact>>
  readonly trapezius: Readonly<Record<'ascending' | 'descending' | 'transverse', UpperArmHeadFact>>
} = {
  deltoid: {
    acromial: {
      name: 'Acromial part of deltoid',
      aliases: ['Middle deltoid', 'Lateral deltoid', 'Acromial deltoid'],
      location: 'Lateral shoulder, below the acromion.',
      origin: 'Lateral aspect of the acromion of the scapula.',
      insertion: deltoidInsertion,
      actions: ['Abducts the arm at the shoulder'],
      innervation: 'Anterior branch of the axillary nerve.',
      ta2Id: 2454,
      inheritedFields: ['insertion'],
      sources: deltoidSources,
    },
    clavicular: {
      name: 'Clavicular part of deltoid',
      aliases: ['Anterior deltoid', 'Clavicular deltoid'],
      location: 'Front of the shoulder, below the lateral clavicle.',
      origin: 'Lateral third of the clavicle.',
      insertion: deltoidInsertion,
      actions: ['Assists shoulder flexion', 'Assists shoulder abduction'],
      innervation: 'Anterior branch of the axillary nerve.',
      ta2Id: 2453,
      inheritedFields: ['insertion'],
      sources: deltoidSources,
    },
    'scapular-spinal': {
      name: 'Scapular spinal part of deltoid',
      aliases: ['Posterior deltoid', 'Spinal part of deltoid', 'Spinal deltoid'],
      location: 'Back of the shoulder, below the scapular spine.',
      origin: 'Spine of the scapula.',
      insertion: deltoidInsertion,
      actions: ['Assists shoulder extension'],
      innervation: 'Posterior branch of the axillary nerve, sometimes with anterior-branch contributions.',
      ta2Id: 2455,
      inheritedFields: ['insertion'],
      sources: deltoidSources,
    },
  },
  trapezius: {
    ascending: {
      name: 'Ascending part of trapezius',
      aliases: ['Lower trapezius', 'Inferior trapezius'],
      location: 'Lower portion of the superficial upper back muscle, with fibers running up toward the scapula.',
      origin: 'Thoracic spinous processes below the upper thoracic attachment of the transverse part.',
      insertion: 'Medial end of the scapular spine.',
      actions: ['Helps stabilize the scapula', 'Assists upward rotation of the scapula during arm elevation'],
      innervation: trapeziusInnervation,
      ta2Id: 2229,
      fmaInstanceIds: { left: 'FMA:33583', right: 'FMA:33581' },
      inheritedFields: ['innervation'],
      sources: [
        ...trapeziusSources,
        { url: 'https://pubmed.ncbi.nlm.nih.gov/38876672/', fields: ['actions'] },
      ],
    },
    descending: {
      name: 'Descending part of trapezius',
      aliases: ['Upper trapezius', 'Superior trapezius'],
      location: 'Superficial back of the neck and top of the shoulder.',
      origin: 'Back of the occipital bone and the nuchal ligament.',
      insertion: 'Lateral third of the clavicle.',
      actions: ['Raises the lateral clavicle through rotation at the sternoclavicular joint', 'Helps draw the clavicle backward'],
      innervation: trapeziusInnervation,
      ta2Id: 2227,
      fmaInstanceIds: { left: 'FMA:33587', right: 'FMA:33586' },
      inheritedFields: ['innervation'],
      sources: trapeziusSources,
    },
    transverse: {
      name: 'Transverse part of trapezius',
      aliases: ['Middle trapezius'],
      location: 'Superficial upper back, with fibers extending across toward the scapula.',
      origin: 'Lower cervical and upper thoracic spinous processes, including C7 and T1.',
      insertion: 'Acromion and the spine of the scapula.',
      actions: ['Retracts the scapula toward the spine'],
      innervation: trapeziusInnervation,
      ta2Id: 2228,
      fmaInstanceIds: { left: 'FMA:33585', right: 'FMA:33584' },
      inheritedFields: ['innervation'],
      sources: trapeziusSources,
    },
  },
}
