import type { UpperArmHeadFact } from './upperArmHeadFacts'

export const orbicularisOrisFact: UpperArmHeadFact & { readonly fmaTermId: string } = {
  name: 'Orbicularis oris',
  aliases: ['Orbicularis oris muscle'],
  location: 'In the upper and lower lips, surrounding the mouth opening.',
  origin: 'Fibers interweave with neighboring facial muscles at the corners of the mouth. Some bundles continue directly from the buccinator.',
  insertion: 'Soft tissue of the upper and lower lips, including the lip margins.',
  actions: ['Closes and compresses the lips', 'Purses the lips'],
  innervation: 'Facial nerve (CN VII), including buccal branches and marginal mandibular branches to the lower lip region.',
  ta2Id: 2073,
  fmaTermId: 'FMA:46841',
  inheritedFields: [],
  sources: [
    { url: 'https://fipat.library.dal.ca/wp-content/uploads/2020/09/FIPAT-TA2-Part-2.pdf', fields: ['name'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/38573505/', fields: ['location', 'origin', 'insertion'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/2098235/', fields: ['insertion'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/14535049/', fields: ['actions'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/17119414/', fields: ['innervation'] },
    { url: 'https://pubmed.ncbi.nlm.nih.gov/37021911/', fields: ['innervation'] },
  ],
}

export const unverifiedOrbicularisOrisSubdivisionGeometry = [
  { name: 'Marginal part of orbicularis oris', ta2Id: 2074, fmaTermId: 'FMA:276073' },
  { name: 'Labial part of orbicularis oris', ta2Id: 2075, fmaTermId: 'FMA:323230' },
] as const
