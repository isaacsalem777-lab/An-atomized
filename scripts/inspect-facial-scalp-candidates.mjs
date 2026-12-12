// Geometry-only side and continuity evidence for facial/scalp candidates discovered
// after absorbing Bot1's remaining scope. This script does not decide anatomy; it
// records measured bounds and centroids using the same accepted alignment as the
// published head/neck batches.
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = process.env.M3_HEAD_NECK_SOURCE_FBX
  ?? path.join(os.tmpdir(), 'an-atomized-m2-research', 'MuscularSystem100.fbx')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const inventoryPath = path.join(repoRoot, 'scripts', 'zanatomy-fbx-inventory.json')
const expectedSource = {
  bytes: 37343180,
  sha256: '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279',
}
const candidates = [
  'Frontalis_musclel', 'Frontalis_muscler',
  'Occipitalis_musclel', 'Occipitalis_muscler',
  'Epicranial_aponeurosisl', 'Epicranial_aponeurosisr',
  'Temporoparietalis_musclel', 'Temporoparietalis_muscler',
  'Levator_nasolabialisl', 'Levator_nasolabialisr',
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

function parseFbx(buffer) {
  globalThis.window ??= { URL: { createObjectURL: () => '' }, innerWidth: 1, innerHeight: 1 }
  globalThis.Blob ??= class Blob {}
  return new FBXLoader().parse(asArrayBuffer(buffer), '')
}

if (!existsSync(sourcePath)) throw new Error(`Source FBX not found: ${sourcePath}`)
const sourceBuffer = await fs.readFile(sourcePath)
if (sourceBuffer.byteLength !== expectedSource.bytes || sha256(sourceBuffer) !== expectedSource.sha256) {
  throw new Error('Pinned source FBX identity mismatch')
}
const sourceScene = parseFbx(sourceBuffer)
sourceScene.updateMatrixWorld(true)
const sourceBounds = meshWorldBounds(sourceScene)
const skeletonGltf = await new GLTFLoader().parseAsync(asArrayBuffer(await fs.readFile(skeletonPath)), '')
const skeletonBounds = meshWorldBounds(skeletonGltf.scene)
const scale = skeletonBounds.getSize(new THREE.Vector3()).y / sourceBounds.getSize(new THREE.Vector3()).y
const sourceCenter = sourceBounds.getCenter(new THREE.Vector3())
const targetCenter = skeletonBounds.getCenter(new THREE.Vector3())
const alignment = new THREE.Matrix4()
  .makeTranslation(targetCenter.x, targetCenter.y, targetCenter.z)
  .multiply(new THREE.Matrix4().makeScale(scale, scale, scale))
  .multiply(new THREE.Matrix4().makeTranslation(-sourceCenter.x, -sourceCenter.y, -sourceCenter.z))

const sourceMeshes = new Map()
sourceScene.traverse((object) => {
  if (object.isMesh && !sourceMeshes.has(object.name)) sourceMeshes.set(object.name, object)
})
const inventory = JSON.parse(await fs.readFile(inventoryPath, 'utf8'))
const inventoryByName = new Map(inventory.nodes.map(node => [node.name, node]))

const measurements = []
for (const name of candidates) {
  const sourceMesh = sourceMeshes.get(name)
  if (!sourceMesh) throw new Error(`Missing FBX mesh ${name}`)
  const geometry = sourceMesh.geometry.clone()
  geometry.clearGroups()
  geometry.applyMatrix4(sourceMesh.matrixWorld)
  geometry.applyMatrix4(alignment)
  geometry.computeBoundingBox()
  const bounds = geometry.boundingBox
  const centerX = (bounds.min.x + bounds.max.x) * 0.5
  const laterality = name.endsWith('l') ? 'left' : 'right'
  const signedCenterX = centerX * (laterality === 'left' ? 1 : -1)
  const medialCrossing = Math.max(0, laterality === 'left' ? -bounds.min.x : bounds.max.x)
  const source = inventoryByName.get(name)
  measurements.push({
    sourceNodeName: name,
    sourceNodePath: source?.nodePath ?? null,
    laterality,
    triangles: geometry.getAttribute('position').count / 3,
    sourceWorldX: [source?.worldMin?.[0] ?? null, source?.worldMax?.[0] ?? null],
    alignedBoundsMin: bounds.min.toArray(),
    alignedBoundsMax: bounds.max.toArray(),
    alignedSignedCenterX: signedCenterX,
    alignedMedialCrossing: medialCrossing,
  })
}

const report = {
  purpose: 'Geometry-only evidence for facial/scalp candidate laterality; anatomy mapping is decided separately.',
  source: { url: 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx', ...expectedSource },
  alignment: { method: 'uniform-center-scale from full FBX mesh bounds to BodyParts3D skeleton bounds', scale, sourceCenter: sourceCenter.toArray(), targetCenter: targetCenter.toArray() },
  measurements,
}
const outPath = path.join(repoRoot, 'docs', 'm3', 'head-neck-facial-scalp-candidate-geometry.json')
await fs.writeFile(outPath, `${JSON.stringify(report, null, 2)}\n`)
console.log(`Wrote ${path.relative(repoRoot, outPath)} with ${measurements.length} measurements`)
for (const row of measurements) {
  console.log(`${row.sourceNodeName} ${row.laterality} tris=${row.triangles} signedCenterX=${row.alignedSignedCenterX.toFixed(6)} crossing=${row.alignedMedialCrossing.toFixed(6)}`)
}
