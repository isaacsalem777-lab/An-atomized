// Geometry-only inspection of the licensed lucgrn3/anatomy-models extrinsic
// auricular nodes. It verifies the exact source pin, node names, triangle
// counts, world bounds, and laterality before any Bot2 export is produced.
// Anatomy mapping and lesson assignment are deliberately not decided here.
//
// Usage:
//   M3_HEAD_NECK_LUCGRN3_GLB=/path/to/muscles.glb node scripts/inspect-lucgrn3-candidates.mjs

import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = process.env.M3_HEAD_NECK_LUCGRN3_GLB
  ?? path.join('D:', 'an-atomized-worktrees', '.external-cache', 'm3-hn-bot2', 'lucgrn3', 'muscles.glb')
const evidenceDir = process.env.M3_HEAD_NECK_LUCGRN3_EVIDENCE_DIR
  ?? path.join(os.tmpdir(), 'opencode', 'lucgrn3-anatomy')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const sourceEvidence = {
  url: 'https://raw.githubusercontent.com/lucgrn3/anatomy-models/main/muscles.glb',
  bytes: 3951324,
  sha256: '1ac17b6d91a8396f402d55817d36fc164aee743ab3ebd00ba67d7ba81f0d4981',
}
// GLTFLoader sanitizes dots out of node names, so retain the authoritative
// index.json name and the corresponding in-memory mesh name separately.
const candidateNodes = [
  { indexName: 'ta2-2089.l', loaderName: 'ta2-2089l' },
  { indexName: 'ta2-2089.r', loaderName: 'ta2-2089r' },
  { indexName: 'ta2-2090.l', loaderName: 'ta2-2090l' },
  { indexName: 'ta2-2090.r', loaderName: 'ta2-2090r' },
  { indexName: 'ta2-2091.l', loaderName: 'ta2-2091l' },
  { indexName: 'ta2-2091.r', loaderName: 'ta2-2091r' },
]

const sha256 = value => createHash('sha256').update(value).digest('hex')
const asArrayBuffer = buffer => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)

function meshWorldBounds(root) {
  root.updateMatrixWorld(true)
  const bounds = new THREE.Box3()
  root.traverse((object) => {
    if (!object.isMesh) return
    if (!object.geometry.boundingBox) object.geometry.computeBoundingBox()
    if (object.geometry.boundingBox) bounds.union(object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld))
  })
  if (bounds.isEmpty()) throw new Error('No mesh bounds')
  return bounds
}

async function parseGlb(buffer) {
  globalThis.FileReader ??= class FileReader {
    result = null
    onloadend = null
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((arrayBuffer) => {
        this.result = arrayBuffer
        this.onloadend?.()
      })
    }
  }
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  return loader.parseAsync(asArrayBuffer(buffer), '')
}

if (!existsSync(sourcePath)) throw new Error(`Source GLB not found: ${sourcePath}`)
const sourceBuffer = await fs.readFile(sourcePath)
if (sourceBuffer.byteLength !== sourceEvidence.bytes || sha256(sourceBuffer) !== sourceEvidence.sha256) {
  throw new Error('Pinned source GLB identity mismatch')
}

const indexRaw = await fs.readFile(path.join(evidenceDir, 'index.json'), 'utf8')
const creditsRaw = await fs.readFile(path.join(evidenceDir, 'credits.json'), 'utf8')
const licenseRaw = await fs.readFile(path.join(evidenceDir, 'LICENSE'), 'utf8')
const index = JSON.parse(indexRaw)
const credits = JSON.parse(creditsRaw)

const gltf = await parseGlb(sourceBuffer)
const sourceBounds = meshWorldBounds(gltf.scene)
const skeletonGltf = await new GLTFLoader().parseAsync(asArrayBuffer(await fs.readFile(skeletonPath)), '')
const skeletonBounds = meshWorldBounds(skeletonGltf.scene)

const scale = skeletonBounds.getSize(new THREE.Vector3()).y / sourceBounds.getSize(new THREE.Vector3()).y
const sourceCenter = sourceBounds.getCenter(new THREE.Vector3())
const targetCenter = skeletonBounds.getCenter(new THREE.Vector3())

const meshes = new Map()
gltf.scene.traverse((object) => {
  if (object.isMesh && !meshes.has(object.name)) meshes.set(object.name, object)
})

const measurements = []
for (const candidate of candidateNodes) {
  const name = candidate.indexName
  const sourceMesh = meshes.get(candidate.loaderName)
  if (!sourceMesh) throw new Error(`Missing GLB mesh ${candidate.loaderName}`)
  const geometry = sourceMesh.geometry.clone()
  geometry.clearGroups()
  geometry.applyMatrix4(sourceMesh.matrixWorld)
  geometry.computeBoundingBox()
  const rawBounds = geometry.boundingBox
  geometry.applyMatrix4(
    new THREE.Matrix4()
      .makeTranslation(targetCenter.x, targetCenter.y, targetCenter.z)
      .multiply(new THREE.Matrix4().makeScale(scale, scale, scale))
      .multiply(new THREE.Matrix4().makeTranslation(-sourceCenter.x, -sourceCenter.y, -sourceCenter.z)),
  )
  geometry.computeBoundingBox()
  const bounds = geometry.boundingBox
  const laterality = name.endsWith('.l') ? 'left' : 'right'
  const centerX = (bounds.min.x + bounds.max.x) * 0.5
  const signedCenterX = centerX * (laterality === 'left' ? 1 : -1)
  const medialCrossing = Math.max(0, laterality === 'left' ? -bounds.min.x : bounds.max.x)
  const triangles = (geometry.getIndex()?.count ?? geometry.getAttribute('position').count) / 3
  const indexed = index.nodes[name]
  const credit = credits.nodes[name]
  if (!indexed || indexed.tris !== triangles) throw new Error(`Index triangle mismatch for ${name}`)
  measurements.push({
    indexNodeName: name,
    loaderNodeName: candidate.loaderName,
    laterality,
    ta2: indexed.ta2,
    triangles,
    indexBox: indexed.box,
    indexCenter: indexed.c,
    sourceCredit: credit,
    rawBoundsMin: rawBounds.min.toArray(),
    rawBoundsMax: rawBounds.max.toArray(),
    alignedBoundsMin: bounds.min.toArray(),
    alignedBoundsMax: bounds.max.toArray(),
    alignedSignedCenterX: signedCenterX,
    alignedMedialCrossing: medialCrossing,
    insidePaddedSkeleton: skeletonBounds.clone().expandByScalar(0.05).containsBox(bounds),
  })
}

const report = {
  purpose: 'Geometry-only evidence for licensed external auricular candidates; anatomy mapping is decided separately.',
  source: {
    ...sourceEvidence,
    indexUrl: 'https://raw.githubusercontent.com/lucgrn3/anatomy-models/main/index.json',
    creditsUrl: 'https://raw.githubusercontent.com/lucgrn3/anatomy-models/main/credits.json',
    licenseUrl: 'https://raw.githubusercontent.com/lucgrn3/anatomy-models/main/LICENSE',
    indexSha256: sha256(indexRaw),
    creditsSha256: sha256(creditsRaw),
    licenseSha256: sha256(licenseRaw),
    frame: index.frame,
    license: credits.licence,
    notices: credits.notices,
  },
  alignment: {
    method: 'uniform-center-scale from full muscles.glb mesh bounds to BodyParts3D skeleton bounds',
    scale,
    sourceCenter: sourceCenter.toArray(),
    targetCenter: targetCenter.toArray(),
  },
  skeletonBounds: { min: skeletonBounds.min.toArray(), max: skeletonBounds.max.toArray() },
  measurements,
}
const outPath = path.join(repoRoot, 'docs', 'm3', 'head-neck-lucgrn3-candidate-geometry.json')
await fs.writeFile(outPath, `${JSON.stringify(report, null, 2)}\n`)
console.log(`Wrote ${path.relative(repoRoot, outPath)} with ${measurements.length} measurements`)
for (const row of measurements) {
  console.log(`${row.indexNodeName} -> ${row.loaderNodeName} ${row.laterality} tris=${row.triangles} signedCenterX=${row.alignedSignedCenterX.toFixed(6)} crossing=${row.alignedMedialCrossing.toFixed(6)} inside=${row.insidePaddedSkeleton}`)
}
