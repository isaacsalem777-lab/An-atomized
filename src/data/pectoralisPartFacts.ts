import type { UpperArmHeadFact } from './upperArmHeadFacts'

const shared = {
  insertion: 'Lateral lip of the intertubercular groove of the humerus, through the pectoralis major tendon.',
  inheritedFields: ['insertion'],
} as const

export const pectoralisPartFacts: Readonly<Record<'clavicular' | 'sternocostal', UpperArmHeadFact>> = {
  clavicular: {
    ...shared,
    name: 'Clavicular part of pectoralis major',
    aliases: ['Pectoralis major clavicular part', 'Clavicular head of pectoralis major'],
    location: 'Upper anterior chest, immediately below the clavicle.',
    origin: 'Anterior surface of the medial portion of the clavicle.',
    actions: ['Assists shoulder flexion', 'Assists horizontal adduction at the shoulder'],
    innervation: 'Lateral pectoral nerve.',
    ta2Id: 2302,
    fmaInstanceIds: { left: 'FMA:34691', right: 'FMA:34690' },
    sources: [
      { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
      { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6466946/', fields: ['location', 'origin', 'insertion', 'innervation'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/36157089/', fields: ['insertion'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/35093733/', fields: ['actions'] },
    ],
  },
  sternocostal: {
    ...shared,
    name: 'Sternocostal part of pectoralis major',
    aliases: ['Pectoralis major sternocostal part', 'Sternocostal head of pectoralis major', 'Sternal head of pectoralis major'],
    location: 'Anterior chest, below the clavicular part and in front of the sternum and upper ribs.',
    origin: 'Front of the sternum and upper costal cartilages. The exact cartilage levels vary.',
    actions: [
      'Assists adduction and horizontal adduction at the shoulder',
      'Assists shoulder extension from a flexed position',
    ],
    innervation: 'Lateral and medial pectoral nerves, with the lateral nerve generally supplying the upper region and the medial nerve the lower region.',
    ta2Id: 2303,
    fmaInstanceIds: { left: 'FMA:79980', right: 'FMA:79979' },
    sources: [
      { url: 'https://ta2viewer.openanatomy.org/', fields: ['name'] },
      { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6466946/', fields: ['location', 'origin', 'insertion', 'innervation'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/36157089/', fields: ['insertion'] },
      { url: 'https://pubmed.ncbi.nlm.nih.gov/35093733/', fields: ['actions'] },
    ],
  },
}
