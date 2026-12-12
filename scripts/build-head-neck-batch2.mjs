// Extract Bot2 Head/neck Batch 2 geometry from the pinned Z-Anatomy FBX.
// Batch 2 contains only the required cricothyroid pair. The source exposes the
// oblique and straight parts of cricothyroid as separate named nodes; TA/FMA
// treat them as parts of the one paired muscle, so each side is merged into a
// single whole-muscle mesh with both provenance nodes retained.
//
// This is a Bot2 geometry contribution artifact. It does not modify the accepted
// M2 runtime bundle, the singular lesson registry, or any application runtime file.
//
// Usage:
//   M3_HEAD_NECK_SOURCE_FBX=/path/to/MuscularSystem100.fbx node scripts/build-head-neck-batch2.mjs

import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const defaultSourcePath = path.join(os.tmpdir(), 'an-atomized-m2-research', 'MuscularSystem100.fbx')
const sourcePath = process.env.M3_HEAD_NECK_SOURCE_FBX ?? defaultSourcePath
const availabilityPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-geometry-availability.json')
const availabilityRaw = await fs.readFile(availabilityPath, 'utf8')
const availability = JSON.parse(availabilityRaw)
const outputDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const glbPath = path.join(outputDir, 'm3-head-neck-batch2.glb')
const manifestPath = path.join(outputDir, 'm3-head-neck-batch2.manifest.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const acceptedComponentsPath = path.join(outputDir, 'component-nodes.json')
const inventoryPath = path.join(repoRoot, 'scripts', 'zanatomy-fbx-inventory.json')
const inventoryRaw = await fs.readFile(inventoryPath, 'utf8')

const sourceEvidence = {
  url: 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx',
  sha256: '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279',
  bytes: 37343180,
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  licenseFileUrl: 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/license.txt',
}
const licenseId = 'z-anatomy-cc-by-sa-4.0'
const credit = [
  'Derived from Z-Anatomy MuscularSystem100 (PC-Version), created by Lluís Vinent Juanico and contributors,',
  'licensed CC BY-SA 4.0. Upstream also requires attribution to BodyParts3D - The Database Center for Life Science -',
  'CC-BY-SA 2.1 Japan. Bot2 extracted the named oblique and straight parts of cricothyroid, merged each true',
  'part pair into its whole bilateral muscle identity, baked the accepted M2 uniform center-scale alignment into',
  'BodyParts3D skeleton coordinates, and assigned a viewer-neutral material. No synthetic geometry, arbitrary',
  'mesh partition, proprietary asset, or runtime implementation is included.',
].join(' ')

const sha256 = value => createHash('sha256').update(value).digest('hex')
const asArrayBuffer = buffer => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)

function geometrySha256(geometry) {
  const hash = createHash('sha256')
  for (const name of ['position', 'normal']) {
    const attribute = geometry.getAttribute(name)
    if (!attribute) throw new Error(`Missing ${name} attribute`)
    hash.update(Buffer.from(attribute.array.buffer, attribute.array.byteOffset, attribute.array.byteLength))
  }
  const index = geometry.getIndex()
  if (index) hash.update(Buffer.from(index.array.buffer, index.array.byteOffset, index.array.byteLength))
  return hash.digest('hex')
}

function meshWorldBounds(root) {
  root.updateMatrixWorld(true)
  const bounds = new THREE.Box3()
  root.traverse((object) => {
    if (!object.isMesh) return
    if (!object.geometry.boundingBox) object.geometry.computeBoundingBox()
    if (object.geometry.boundingBox) bounds.union(object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld))
  })
  if (bounds.isEmpty()) throw new Error('Cannot compute bounds: no meshes found.')
  return bounds
}

function parseFbx(buffer) {
  globalThis.window ??= { URL: { createObjectURL: () => '' }, innerWidth: 1, innerHeight: 1 }
  globalThis.Blob ??= class Blob {}
  return new FBXLoader().parse(asArrayBuffer(buffer), '')
}

async function exportGlb(scene) {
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
  const exporter = new GLTFExporter()
  const arrayBuffer = await exporter.parseAsync(scene, { binary: true, onlyVisible: true })
  return Buffer.from(arrayBuffer)
}

async function main() {
  if (!existsSync(sourcePath)) throw new Error(`Source FBX not found: ${sourcePath}`)
  const sourceBuffer = await fs.readFile(sourcePath)
  if (sourceBuffer.byteLength !== sourceEvidence.bytes) throw new Error(`Unexpected source bytes ${sourceBuffer.byteLength}`)
  if (sha256(sourceBuffer) !== sourceEvidence.sha256) throw new Error('Unexpected source SHA-256')

  const sourceScene = parseFbx(sourceBuffer)
  sourceScene.updateMatrixWorld(true)
  const sourceBounds = meshWorldBounds(sourceScene)
  const skeletonBuffer = await fs.readFile(skeletonPath)
  const skeletonGltf = await new GLTFLoader().parseAsync(asArrayBuffer(skeletonBuffer), '')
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
  const accepted = JSON.parse(await fs.readFile(acceptedComponentsPath, 'utf8'))
  const acceptedSourceNodes = new Set(Object.values(accepted).flatMap((entry) => entry.sourceNodes ?? []))

  const targetIds = [
    'anatomy:muscle:cricothyroid:left',
    'anatomy:muscle:cricothyroid:right',
  ]
  const records = availability.targets.filter(target => targetIds.includes(target.id))
  if (records.length !== 2) throw new Error(`Expected 2 cricothyroid targets, found ${records.length}`)

  const root = new THREE.Group()
  root.name = 'm3-head-neck-batch2'
  const material = new THREE.MeshStandardMaterial({
    name: 'm3-head-neck-neutral',
    color: 0x9b4545,
    roughness: 0.88,
    metalness: 0,
  })
  const meshes = []

  for (const record of records) {
    const candidates = [...record.candidates].sort((a, b) => a.node.localeCompare(b.node))
    if (candidates.length !== 2) throw new Error(`Expected 2 cricothyroid parts for ${record.id}`)
    const geometries = []
    for (const candidate of candidates) {
      const sourceMesh = sourceMeshes.get(candidate.node)
      if (!sourceMesh) throw new Error(`Missing FBX mesh ${candidate.node}`)
      if (sourceMesh.isSkinnedMesh) throw new Error(`Unexpected skinned FBX mesh ${candidate.node}`)
      const geometry = sourceMesh.geometry.clone()
      geometry.clearGroups()
      geometry.applyMatrix4(sourceMesh.matrixWorld)
      geometry.applyMatrix4(alignment)
      const triangles = geometry.getAttribute('position').count / 3
      if (triangles !== candidate.triangles) {
        throw new Error(`Triangle mismatch for ${candidate.node}: ${triangles} vs ${candidate.triangles}`)
      }
      geometries.push(geometry)
    }
    const geometry = mergeGeometries(geometries, false)
    if (!geometry) throw new Error(`Could not merge cricothyroid parts for ${record.id}`)
    geometry.clearGroups()
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    const positions = geometry.getAttribute('position')
    const normals = geometry.getAttribute('normal')
    if (!normals || normals.count !== positions.count) throw new Error(`Normal/position mismatch for ${record.id}`)
    for (let i = 0; i < positions.count; i += 1) {
      if (![positions.getX(i), positions.getY(i), positions.getZ(i)].every(Number.isFinite)) {
        throw new Error(`Non-finite position in ${record.id}`)
      }
    }
    const triangles = positions.count / 3
    if (triangles !== candidates.reduce((sum, candidate) => sum + candidate.triangles, 0)) {
      throw new Error(`Unexpected merged triangle count for ${record.id}: ${triangles}`)
    }

    const nodeName = record.id.replace(/^anatomy:muscle:/, '').replaceAll(':', '--')
    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = nodeName
    root.add(mesh)
    meshes.push({
      structureId: record.id,
      assetId: `m3-head-neck:${nodeName}`,
      nodeName,
      sourceNodeNames: candidates.map(candidate => candidate.node),
      sourceNodePaths: candidates.map(candidate => candidate.path),
      sourcePartTriangles: candidates.map(candidate => candidate.triangles),
      classification: 'whole-muscle-from-true-named-parts',
      laterality: record.laterality,
      triangles,
      vertices: positions.count,
      geometrySha256: geometrySha256(geometry),
      boundsMin: geometry.boundingBox.min.toArray(),
      boundsMax: geometry.boundingBox.max.toArray(),
      overlapsAcceptedM2Source: candidates.some(candidate => acceptedSourceNodes.has(candidate.node)),
      licenseId,
    })
  }

  const glb = await exportGlb(root)
  const glbDigest = sha256(glb)
  await fs.mkdir(outputDir, { recursive: true })
  await fs.writeFile(glbPath, glb)

  const exported = await new GLTFLoader().parseAsync(asArrayBuffer(glb), '')
  const exportedMeshes = new Map()
  exported.scene.traverse((object) => {
    if (object.isMesh) exportedMeshes.set(object.name, object)
  })
  for (const mesh of meshes) {
    const exportedMesh = exportedMeshes.get(mesh.nodeName)
    if (!exportedMesh) throw new Error(`Exported GLB is missing node ${mesh.nodeName}`)
    const positions = exportedMesh.geometry.getAttribute('position')
    if (!positions) throw new Error(`Exported GLB has no position attribute for ${mesh.nodeName}`)
    const triangles = (exportedMesh.geometry.getIndex()?.count ?? positions.count) / 3
    if (triangles !== mesh.triangles) throw new Error(`Exported triangle mismatch for ${mesh.nodeName}`)
    exportedMesh.geometry.computeBoundingBox()
    const bounds = exportedMesh.geometry.boundingBox
    const signedCenter = ((bounds.min.x + bounds.max.x) * 0.5) * (mesh.laterality === 'left' ? 1 : -1)
    if (signedCenter <= 0) throw new Error(`Side validation failed for ${mesh.structureId}: ${signedCenter}`)
    if (!skeletonBounds.containsBox(bounds)) throw new Error(`Skeleton bounds containment failed for ${mesh.structureId}`)
    mesh.runtimeGeometrySha256 = geometrySha256(exportedMesh.geometry)
    mesh.runtimeTriangles = triangles
    mesh.runtimeBoundsMin = bounds.min.toArray()
    mesh.runtimeBoundsMax = bounds.max.toArray()
    mesh.runtimeSignedCenterX = signedCenter
  }

  const overlap = meshes.filter(mesh => mesh.overlapsAcceptedM2Source).map(mesh => mesh.structureId)
  if (overlap.length) throw new Error(`Batch 2 overlaps accepted M2 source geometry: ${overlap.join(', ')}`)

  const manifest = {
    dataset: 'Z-Anatomy MuscularSystem100 (PC-Version)',
    assetId: 'm3-head-neck-batch2',
    version: '1.0.0',
    generatedBy: 'scripts/build-head-neck-batch2.mjs',
    purpose: 'Bot2 geometry discovery batch 2: required whole-muscle cricothyroid instances for Bot10 review; not an approved runtime manifest.',
    readiness: 'geometry-candidate-batch-2',
    retrieved: '2026-11-26',
    license: 'CC-BY-SA-4.0',
    licenseUrl: sourceEvidence.licenseUrl,
    licenseId,
    credit,
    source: {
      url: sourceEvidence.url,
      sha256: sourceEvidence.sha256,
      bytes: sourceEvidence.bytes,
      licenseFile: 'UPSTREAM-LICENSE.txt',
      licenseFileUrl: sourceEvidence.licenseFileUrl,
    },
    evidence: {
      availabilitySha256: sha256(availabilityRaw),
      inventorySha256: sha256(inventoryRaw),
      coverageSha256: sha256(await fs.readFile(path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-coverage.json'))),
    },
    alignment: {
      method: 'uniform-center-scale from full FBX mesh bounds to BodyParts3D skeleton bounds',
      scale,
      sourceCenter: sourceCenter.toArray(),
      targetCenter: targetCenter.toArray(),
      bakedIntoVertexPositions: true,
    },
    runtime: {
      url: '/assets/anatomy/muscular/m3-head-neck-batch2.glb',
      bytes: glb.byteLength,
      sha256: glbDigest,
    },
    validation: {
      expectedMeshes: records.length,
      expectedTriangles: meshes.reduce((sum, mesh) => sum + mesh.triangles, 0),
      acceptedM2SourceOverlap: overlap,
      nonFinitePositions: 0,
      syntheticGeometry: false,
      arbitraryPartition: false,
      subdivisionMerge: 'oblique part + straight part = whole cricothyroid, per TA/FMA',
    },
    meshes,
  }
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

  console.log(`Wrote ${path.relative(repoRoot, glbPath)} (${glb.byteLength} bytes, sha256 ${glbDigest})`)
  console.log(`Wrote ${path.relative(repoRoot, manifestPath)} with ${meshes.length} meshes`)
  console.log(`Total triangles ${manifest.validation.expectedTriangles}; accepted M2 overlap ${overlap.length}`)
}

await main()
