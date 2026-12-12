// Build integration-ready anatomical records for the validated Batch 2
// cricothyroid geometry. Geometry comes from the built manifest; facts are
// cited to an accessible anatomy source and TA/FMA identifiers are recorded.
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular', 'm3-head-neck-batch2.manifest.json'), 'utf8'))

const attachments = {
  id: 'loyola-cricothyroid',
  title: 'Cricothyroid dissection and anatomy',
  publisher: 'Loyola University Chicago Stritch School of Medicine',
  url: 'https://www.meddean.luc.edu/lumen/meded/grossanatomy/dissector/mml/cry.htm',
  supports: ['origin', 'insertion'],
  reviewStatus: 'reviewed',
}
const muscleStudy = {
  id: 'human-cricothyroid-bellies',
  title: 'The Human Cricothyroid Muscle: Three Muscle Bellies and Their Innervation Patterns',
  publisher: 'Journal of Voice',
  url: 'https://www.sciencedirect.com/science/article/pii/S0892199707001087',
  supports: ['location', 'action', 'innervation'],
  reviewStatus: 'reviewed',
}

const facts = {
  location: 'Fan-shaped muscle on the anterolateral surface of the larynx.',
  origin: 'Anterolateral surface of the cricoid cartilage.',
  insertion: 'Lower border and inferior horn of the thyroid cartilage.',
  action: ['Tenses and elongates the vocal folds', 'Raises phonation pitch by tilting the thyroid cartilage forward'],
  innervation: 'External branch of the superior laryngeal nerve, a branch of the vagus nerve (CN X).',
}

const records = manifest.meshes.map((mesh) => ({
  id: mesh.structureId,
  name: `Cricothyroid ${mesh.laterality}`,
  laterality: mesh.laterality,
  designation: 'required',
  classification: mesh.classification,
  identifiers: {
    ta2: '2193',
    fma: '46417',
    ta98: 'A06.2.08.001',
    latin: 'musculus cricothyroideus',
    aliases: ['cricothyroid', 'musculus cricothyroideus'],
  },
  facts: {
    location: { values: [facts.location], references: [muscleStudy] },
    origin: { values: [facts.origin], references: [attachments] },
    insertion: { values: [facts.insertion], references: [attachments] },
    action: { values: facts.action, references: [muscleStudy] },
    innervation: { values: [facts.innervation], references: [muscleStudy] },
  },
  subdivisions: [
    { name: 'Oblique part of cricothyroid', ta2: '2194', sourceNode: mesh.sourceNodeNames.find(name => name.startsWith('Oblique_part')) },
    { name: 'Straight part of cricothyroid', ta2: '2195', sourceNode: mesh.sourceNodeNames.find(name => name.startsWith('Straight_part')) },
  ],
  subdivisionNote: 'The source exposes two true named parts, not separate muscles. They are merged into the whole cricothyroid identity for this required target.',
  geometry: [{
    url: manifest.runtime.url,
    node: mesh.nodeName,
    sha256: manifest.runtime.sha256,
    laterality: mesh.laterality,
    sourceNodeNames: mesh.sourceNodeNames,
    sourceNodePaths: mesh.sourceNodePaths,
    triangles: mesh.triangles,
  }],
  license: {
    id: manifest.licenseId,
    url: manifest.licenseUrl,
    credit: manifest.credit,
  },
  integration: {
    lesson: 'head',
    status: 'geometry-ready-pending-owner-review',
    note: 'Bot10 owns runtime integration. This record is evidence and an extraction-ready mapping, not a coverage claim.',
  },
}))

const report = {
  bundle: manifest.assetId,
  generatedBy: 'scripts/build-head-neck-batch2-records.mjs',
  count: records.length,
  geometrySha256: manifest.runtime.sha256,
  records,
}
writeFileSync(path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-batch2-records.json'), `${JSON.stringify(report, null, 2)}\n`)
console.log(`Wrote ${records.length} Batch 2 anatomical records`)
