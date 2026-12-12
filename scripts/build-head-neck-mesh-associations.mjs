// Build Bot10-ready MeshAssociation handoff entries from the validated Bot2
// head/neck manifests. This script only writes evidence under docs/m3; it never
// edits the Bot10 integration checkout, the lesson registry, or runtime code.
//
// Usage: node scripts/build-head-neck-mesh-associations.mjs

import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const coverage = JSON.parse(readFileSync(path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-coverage.json'), 'utf8'))
const requiredSet = new Set(coverage.incompleteIds)
const bundleFiles = [
  'm3-head-neck-batch1.manifest.json',
  'm3-head-neck-batch2.manifest.json',
  'm3-head-neck-batch3.manifest.json',
  'm3-head-neck-batch4.manifest.json',
  'm3-head-neck-batch5.manifest.json',
  'm3-head-neck-batch6.manifest.json',
]

const entries = []
const seenStructureIds = new Set()
const seenAssociationIds = new Set()

for (const file of bundleFiles) {
  const manifest = JSON.parse(readFileSync(path.join(assetDir, file), 'utf8'))
  for (const mesh of manifest.meshes) {
    const structureId = mesh.structureId
    const nodeName = mesh.nodeName
    const association = {
      id: `${manifest.assetId}:${nodeName}`,
      source: manifest.dataset,
      sourceMeshId: nodeName,
      format: 'glb',
      url: manifest.runtime.url,
    }
    if (!requiredSet.has(structureId)) throw new Error(`Not in required incomplete set: ${structureId}`)
    if (seenStructureIds.has(structureId)) throw new Error(`Duplicate Bot2 structure ID: ${structureId}`)
    if (seenAssociationIds.has(association.id)) throw new Error(`Duplicate association ID: ${association.id}`)
    if (!/^anatomy:[^:\s]+(?::[^:\s]+)*$/.test(structureId)) throw new Error(`Invalid anatomy ID: ${structureId}`)
    seenStructureIds.add(structureId)
    seenAssociationIds.add(association.id)
    entries.push({
      structureId,
      association,
      bundle: manifest.assetId,
      readiness: manifest.readiness,
      geometry: {
        glbBytes: manifest.runtime.bytes,
        glbSha256: manifest.runtime.sha256,
        triangles: mesh.triangles,
        laterality: mesh.laterality,
        runtimeGeometrySha256: mesh.runtimeGeometrySha256 ?? mesh.geometrySha256,
        sourceNodeNames: mesh.sourceNodeNames ?? (mesh.sourceNodeName ? [mesh.sourceNodeName] : []),
        sourceNodePaths: mesh.sourceNodePaths ?? (mesh.sourceNodePath ? [mesh.sourceNodePath] : []),
        classification: mesh.classification,
      },
      license: {
        id: mesh.licenseId ?? manifest.licenseId ?? manifest.license,
        licenseId: manifest.licenseId ?? manifest.license,
        url: manifest.licenseUrl,
        credit: manifest.credit,
      },
      integration: {
        owner: 'Bot10',
        lesson: 'head',
        status: 'geometry-ready-pending-owner-review',
        note: 'Bot2 supplies extraction-ready mesh associations only. Runtime registration, lesson registration, and coverage claims remain owned and gated by Bot10/owner review.',
      },
    })
  }
}

const report = {
  generatedBy: 'scripts/build-head-neck-mesh-associations.mjs',
  purpose: 'Read-only Bot10 integration-ready MeshAssociation handoff for Bot2 head/neck geometry. Not a runtime edit, lesson registration, or coverage claim.',
  shapeReference: 'Bot10 integration/bot10-visual-overhaul @ e03d321fff2f3ee2d2e0d6ee6566c6539b008556, src/data/anatomy.ts MeshAssociation',
  targetShape: ['id', 'source', 'sourceMeshId', 'format', 'url'],
  counts: {
    entries: entries.length,
    bundles: bundleFiles.length,
    duplicateStructureIds: 0,
    duplicateAssociationIds: 0,
  },
  deduplicationNote: 'Kilo delivered spinalis capitis left/right in suboccipital-posterior-neck.glb; Bot2 Batch 1 also contains those two nodes. Kilo also delivered BP3D palate/pharynx nodes that overlap six Batch 5 targets and an unpaired uvular node that is not a substitute for the required bilateral IDs. The duplicates are recorded in the reconciliation report. Bot10 must choose one candidate before registration; this handoff does not silently merge or remove any geometry.',
  nonClaims: [
    'No Bot10 checkout file was edited.',
    'No lesson, runtime structure, or curriculum registry entry was added.',
    'No coverage percentage or production freeze is claimed.',
  ],
  entries,
}
writeFileSync(
  path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-mesh-associations.json'),
  `${JSON.stringify(report, null, 2)}\n`,
)

const lines = [
  '# Bot10-ready head/neck MeshAssociation handoff',
  '',
  'This is a read-only Bot2 evidence artifact. Each `association` object matches Bot10\'s `MeshAssociation` type (`id`, `source`, `sourceMeshId`, `format`, `url`) from the pinned integration baseline. Bot10 owns all runtime and lesson registration decisions.',
  '',
  `- Entries: ${entries.length}`,
  `- Bundles: ${bundleFiles.join(', ')}`,
  '- Duplicate structure IDs in this handoff: 0',
  '- Duplicate association IDs in this handoff: 0',
  '',
  '| Structure ID | Association ID | Source mesh node | GLB URL | Triangles |',
  '|---|---|---|---|---:|',
  ...entries.map(entry => `| \`${entry.structureId}\` | \`${entry.association.id}\` | \`${entry.association.sourceMeshId}\` | \`${entry.association.url}\` | ${entry.geometry.triangles} |`),
  '',
  'Kilo also delivered `spinalis-capitis:left/right` in `suboccipital-posterior-neck.glb` and BP3D palate/pharynx nodes that overlap six Batch 5 targets. Those duplicates are recorded in `head-neck-geometry-reconciliation.json`; Bot10 must choose one geometry before registration. Kilo\'s unpaired uvular node is not counted as a substitute for the required bilateral uvular IDs. No runtime decision is made here.',
  '',
  'No Bot10 checkout file was edited. No lesson, runtime structure, or curriculum registry entry was added. No coverage percentage or production freeze is claimed.',
  '',
]
writeFileSync(
  path.join(repoRoot, 'docs', 'm3', 'M3-BOT2-HEAD-NECK-MESH-ASSOCIATIONS.md'),
  lines.join('\n'),
)
console.log(`Wrote ${entries.length} MeshAssociation handoff entries`)
