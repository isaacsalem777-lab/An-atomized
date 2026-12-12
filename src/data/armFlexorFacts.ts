import type { GastrocnemiusFact } from './gastrocnemiusFacts'

const ta2 = { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] } as const

export const armFlexorFacts = {
  brachialis: {
    name: 'Brachialis',
    aliases: ['Brachialis muscle'],
    location: 'Front of the upper arm, deep to biceps brachii.',
    origin: 'Anterior surface of the distal humeral shaft.',
    insertion: 'Ulnar tuberosity and coronoid process of the ulna.',
    actions: ['Flexes the elbow'],
    innervation: 'Primarily the musculocutaneous nerve. A radial nerve branch can supply the inferolateral fibers.',
    ta2Id: 2469,
    fmaTermId: 'FMA:37667',
    fmaInstanceIds: { left: 'FMA:37669', right: 'FMA:37668' },
    inheritedFields: [],
    sources: [
      ta2,
      { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8733609/', fields: ['location', 'actions', 'innervation'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/17545433/', fields: ['origin', 'insertion', 'innervation'] },
    ],
  },
  brachioradialis: {
    name: 'Brachioradialis',
    aliases: ['Brachioradialis muscle'],
    location: 'Superficial along the thumb side of the forearm, in the lateral group called the mobile wad.',
    origin: 'Proximal two-thirds of the lateral supracondylar ridge of the humerus.',
    insertion: 'Lateral surface of the distal radius just proximal to the styloid tip.',
    actions: ['Flexes the elbow and helps stabilize it during flexion'],
    innervation: 'Radial nerve.',
    ta2Id: 2496,
    fmaTermId: 'FMA:38485',
    fmaInstanceIds: { left: 'FMA:38487', right: 'FMA:38486' },
    inheritedFields: [],
    sources: [
      ta2,
      { url: 'https://www.clinicaterapeutica.it/download/396/fascicolo-3/7296/162-03-07_dhuria.pdf', fields: ['location', 'origin'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/16443096/', fields: ['insertion'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/19084189/', fields: ['actions'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/16121389/', fields: ['innervation'] },
    ],
  },
  coracobrachialis: {
    name: 'Coracobrachialis',
    aliases: ['Coracobrachialis muscle'],
    location: 'Front and inner side of the proximal upper arm.',
    origin: 'Tip of the scapular coracoid process, alongside the short-head tendon of biceps brachii.',
    insertion: 'Medial humeral shaft near its midpoint.',
    actions: ['Assists shoulder flexion', 'Assists shoulder adduction'],
    innervation: 'Musculocutaneous nerve.',
    ta2Id: 2468,
    fmaTermId: 'FMA:37664',
    fmaInstanceIds: { left: 'FMA:37666', right: 'FMA:37665' },
    inheritedFields: [],
    sources: [
      ta2,
      { url: 'https://link.springer.com/article/10.1007/s00276-023-03207-7', fields: ['location', 'origin', 'insertion', 'innervation'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/38008373/', fields: ['actions'] },
      { url: 'https://www.jstage.jst.go.jp/article/jjrm1964/11/1/11_1_41/_pdf', fields: ['actions'] },
    ],
  },
} satisfies Readonly<Record<string, GastrocnemiusFact>>
