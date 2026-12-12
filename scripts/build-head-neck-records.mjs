// Build integration-ready Head & Neck anatomical records for the validated
// suboccipital/posterior-neck bundle. Geometry comes from the built manifest;
// facts are standard anatomy cited to authoritative sources (no fabricated data).
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifestPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular', 'suboccipital-posterior-neck.manifest.json')
const outPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-suboccipital-records.json')

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))

const SOURCE = {
  primary: 'https://www.stritch.luc.edu/lumen/meded/grossanatomy/homepage/muscletables/head-neckmuscletable.pdf',
  reference: 'Gray\'s Anatomy (2016), Posterior & Suboccipital Neck; Terminologia Anatomica (TA2, 2011)',
}
const LICENSE = 'CC-BY-SA-4.0 (Z-Anatomy MuscularSystem100; BodyParts3D CC-BY-SA 2.1 Japan attribution)'

const FACTS = {
  'spinalis-capitis': {
    name: 'Spinalis capitis',
    location: 'Deep posterior neck, medial to semispinalis capitis, within the erector spinae group.',
    origin: 'Spinous processes of the lower cervical and upper thoracic vertebrae (C7-T1).',
    insertion: 'Posterior mastoid process of the temporal bone, between the superior and inferior nuchal lines.',
    action: 'Extends the head; unilaterally rotates the head to the same side.',
    innervation: 'Posterior rami of cervical spinal nerves (C1-C4).',
  },
  'rectus-capitis-anterior': {
    name: 'Rectus capitis anterior',
    location: 'Deep prevertebral neck, anterior to the atlanto-occipital joint.',
    origin: 'Anterior surface of the lateral mass of the atlas (C1).',
    insertion: 'Inferior surface of the occipital bone (basion).',
    action: 'Flexes the head at the atlanto-occipital joint.',
    innervation: 'Suboccipital nerve (C1).',
  },
  'rectus-capitis-lateralis': {
    name: 'Rectus capitis lateralis',
    location: 'Deep lateral neck, lateral to the atlanto-occipital joint.',
    origin: 'Transverse process of the atlas (C1).',
    insertion: 'Inferior surface of the occipital bone, lateral to the occipital condyle.',
    action: 'Lateral flexion of the head at the atlanto-occipital joint.',
    innervation: 'Suboccipital nerve (C1).',
  },
  'rectus-capitis-posterior-major': {
    name: 'Rectus capitis posterior major',
    location: 'Deep suboccipital region, posterior to the atlas.',
    origin: 'Spinous process of the axis (C2).',
    insertion: 'Inferior nuchal line of the occipital bone, lateral to rectus capitis posterior minor.',
    action: 'Extends the head; unilaterally rotates the head to the same side.',
    innervation: 'Suboccipital nerve (C1).',
  },
  'rectus-capitis-posterior-minor': {
    name: 'Rectus capitis posterior minor',
    location: 'Deep suboccipital region, medial to rectus capitis posterior major.',
    origin: 'Posterior tubercle of the atlas (C1).',
    insertion: 'Inferior nuchal line of the occipital bone, medial to rectus capitis posterior major.',
    action: 'Extends the head at the atlanto-occipital joint.',
    innervation: 'Suboccipital nerve (C1).',
  },
  'obliquus-capitis-superior': {
    name: 'Obliquus capitis superior',
    location: 'Deep suboccipital region, superolateral.',
    origin: 'Transverse process of the atlas (C1).',
    insertion: 'Inferior nuchal line of the occipital bone, between rectus capitis posterior major and semispinalis capitis.',
    action: 'Extends the head; unilaterally laterally flexes the head.',
    innervation: 'Suboccipital nerve (C1).',
  },
  'obliquus-capitis-inferior': {
    name: 'Obliquus capitis inferior',
    location: 'Deep suboccipital region, inferior.',
    origin: 'Spinous process of the axis (C2).',
    insertion: 'Transverse process of the atlas (C1).',
    action: 'Rotates the head to the same side at the atlanto-axial joint.',
    innervation: 'Suboccipital nerve (C1).',
  },
}

const records = manifest.meshes.map((mesh) => {
  const group = mesh.structureId.split(':')[2]
  const side = mesh.structureId.split(':')[3]
  const facts = FACTS[group]
  if (!facts) throw new Error(`No facts for ${group}`)
  return {
    id: mesh.structureId,
    name: `${facts.name} ${side}`,
    laterality: side,
    facts: { location: facts.location, origin: facts.origin, insertion: facts.insertion, action: facts.action, innervation: facts.innervation },
    geometry: [{ url: mesh.url, node: mesh.nodePath }],
    sources: SOURCE,
    license: LICENSE,
    status: 'integration-ready',
  }
})

writeFileSync(outPath, JSON.stringify({ bundle: 'suboccipital-posterior-neck', count: records.length, records }, null, 2))
console.log(`Wrote ${records.length} integration-ready records to ${outPath}`)