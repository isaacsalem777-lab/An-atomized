// Extract Bot2 Head/neck Batch 3 geometry from the pinned Z-Anatomy FBX.
// Batch 3 contains the absorbed Bot1 facial/scalp candidates that Kilo's index
// marked absent but that are independently present in the pinned source:
//   - occipitofrontalis left/right, merged from its two true named bellies
//     (Frontalis + Occipitalis); galea/epicranial aponeurosis and
//     Temporoparietalis are excluded as non-belly/sibling epicranius parts;
//   - levator labii superioris alaeque nasi left/right, mapped from the source's
//     levator nasolabialis node recorded by DR-031 in the current coverage matrix.
//
// This is a Bot2 geometry contribution artifact. It does not modify the accepted
// M2 runtime bundle, the singular lesson registry, or any application runtime file.
//
// Usage:
//   M3_HEAD_NECK_SOURCE_FBX=/path/to/MuscularSystem100.fbx node scripts/build-head-neck-batch3.mjs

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
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const mappingPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-facial-scalp-source-mapping.json')
const inventoryPath = path.join(repoRoot, 'scripts', 'zanatomy-fbx-inventory.json')
const coveragePath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-coverage.json')
const availabilityPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-geometry-availability.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const acceptedComponentsPath = path.join(assetDir, 'component-nodes.json')
const glbPath = path.join(assetDir, 'm3-head-neck-batch3.glb')
const manifestPath = path.join(assetDir, 'm3-head-neck-batch3.manifest.json')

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
  'CC-BY-SA 2.1 Japan. Bot2 extracted the exact Frontalis and Occipitalis bellies and the levator nasolabialis source nodes,',
  'baked the accepted M2 uniform center-scale alignment into BodyParts3D skeleton coordinates, and assigned a',
  'viewer-neutral material. No synthetic geometry, mirrored substitute, arbitrary partition, proprietary asset,',
  'or runtime implementation is included.',
].join(' ')

const sha256 = value => createHash('sha256').update(value).digest('hex')
// Text evidence is compared after LF normalization so a CRLF checkout does not
// invalidate hashes generated from the same logical file content.
const textSha256 = value => sha256(Buffer.from(value.toString('utf8').replaceAll('\r\n', '\n')))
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

  const mappingRaw = await fs.readFile(mappingPath, 'utf8')
  const mapping = JSON.parse(mappingRaw)
  const inventoryRaw = await fs.readFile(inventoryPath, 'utf8')
  const inventory = JSON.parse(inventoryRaw)
  const coverageRaw = await fs.readFile(coveragePath, 'utf8')
  const coverage = JSON.parse(coverageRaw)
  const availabilityRaw = await fs.readFile(availabilityPath, 'utf8')
  const inventoryByName = new Map(inventory.nodes.map(node => [node.name, node]))
  const coverageById = new Map(coverage.entries.map(entry => [entry.id, entry]))
  const requiredSet = new Set(coverage.incompleteIds)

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
  const acceptedSourceNodes = new Set(Object.values(accepted).flatMap(entry => entry.sourceNodes ?? []))
  const deliveredIds = new Set()
  for (const file of [
    'head-neck-batch-1.manifest.json',
    'm3-head-neck-batch1.manifest.json',
    'm3-head-neck-batch2.manifest.json',
    'suboccipital-posterior-neck.manifest.json',
  ]) {
    const manifest = JSON.parse(await fs.readFile(path.join(assetDir, file), 'utf8'))
    for (const mesh of manifest.meshes ?? []) deliveredIds.add(mesh.structureId ?? mesh.id)
  }

  const root = new THREE.Group()
  root.name = 'm3-head-neck-batch3'
  const material = new THREE.MeshStandardMaterial({
    name: 'm3-head-neck-neutral',
    color: 0x9b4545,
    roughness: 0.88,
    metalness: 0,
  })
  const meshes = []

  for (const target of mapping.targets) {
    if (!requiredSet.has(target.id)) throw new Error(`Target is not in current incomplete set: ${target.id}`)
    if (deliveredIds.has(target.id)) throw new Error(`Target is already delivered elsewhere: ${target.id}`)
    const coverageEntry = coverageById.get(target.id)
    if (!coverageEntry || coverageEntry.designation !== 'required') throw new Error(`Target is not required: ${target.id}`)
    if (coverageEntry.laterality !== target.laterality) throw new Error(`Laterality mismatch for ${target.id}`)

    const geometries = []
    for (const part of target.sourceNodes) {
      const sourceMesh = sourceMeshes.get(part.name)
      if (!sourceMesh) throw new Error(`Missing FBX mesh ${part.name}`)
      if (sourceMesh.isSkinnedMesh) throw new Error(`Unexpected skinned FBX mesh ${part.name}`)
      const inventoryNode = inventoryByName.get(part.name)
      if (!inventoryNode || inventoryNode.nodePath !== part.path || inventoryNode.triangles !== part.triangles) {
        throw new Error(`Pinned inventory mismatch for ${part.name}`)
      }
      const geometry = sourceMesh.geometry.clone()
      geometry.clearGroups()
      geometry.applyMatrix4(sourceMesh.matrixWorld)
      geometry.applyMatrix4(alignment)
      const triangles = geometry.getAttribute('position').count / 3
      if (triangles !== part.triangles) throw new Error(`Triangle mismatch for ${part.name}: ${triangles} vs ${part.triangles}`)
      geometries.push(geometry)
    }

    const geometry = geometries.length === 1 ? geometries[0] : mergeGeometries(geometries, false)
    if (!geometry) throw new Error(`Could not merge source parts for ${target.id}`)
    geometry.clearGroups()
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    const positions = geometry.getAttribute('position')
    const normals = geometry.getAttribute('normal')
    if (!normals || normals.count !== positions.count) throw new Error(`Normal/position mismatch for ${target.id}`)
    for (let i = 0; i < positions.count; i += 1) {
      if (![positions.getX(i), positions.getY(i), positions.getZ(i)].every(Number.isFinite)) {
        throw new Error(`Non-finite position in ${target.id}`)
      }
    }
    const triangles = positions.count / 3
    const expectedTriangles = target.sourceNodes.reduce((sum, part) => sum + part.triangles, 0)
    if (triangles !== expectedTriangles) throw new Error(`Unexpected triangle count for ${target.id}: ${triangles} vs ${expectedTriangles}`)

    const nodeName = target.id.replace(/^anatomy:muscle:/, '').replaceAll(':', '--')
    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = nodeName
    root.add(mesh)
    meshes.push({
      structureId: target.id,
      assetId: `m3-head-neck:${nodeName}`,
      nodeName,
      sourceNodeNames: target.sourceNodes.map(part => part.name),
      sourceNodePaths: target.sourceNodes.map(part => part.path),
      sourceNodeRoles: target.sourceNodes.map(part => part.role),
      sourcePartTriangles: target.sourceNodes.map(part => part.triangles),
      classification: target.classification,
      anatomyBasis: target.anatomyBasis,
      laterality: target.laterality,
      triangles,
      vertices: positions.count,
      geometrySha256: geometrySha256(geometry),
      boundsMin: geometry.boundingBox.min.toArray(),
      boundsMax: geometry.boundingBox.max.toArray(),
      overlapsAcceptedM2Source: target.sourceNodes.some(part => acceptedSourceNodes.has(part.name)),
      licenseId,
    })
  }

  const glb = await exportGlb(root)
  const glbDigest = sha256(glb)
  await fs.mkdir(assetDir, { recursive: true })
  await fs.writeFile(glbPath, glb)

  const exported = await new GLTFLoader().parseAsync(asArrayBuffer(glb), '')
  const exportedMeshes = new Map()
  exported.scene.traverse((object) => {
    if (object.isMesh) exportedMeshes.set(object.name, object)
  })
  const paddedSkeletonBounds = skeletonBounds.clone().expandByScalar(0.05)
  for (const entry of meshes) {
    const exportedMesh = exportedMeshes.get(entry.nodeName)
    if (!exportedMesh) throw new Error(`Exported GLB is missing node ${entry.nodeName}`)
    const positions = exportedMesh.geometry.getAttribute('position')
    if (!positions) throw new Error(`Exported GLB has no position attribute for ${entry.nodeName}`)
    const triangles = (exportedMesh.geometry.getIndex()?.count ?? positions.count) / 3
    if (triangles !== entry.triangles) throw new Error(`Exported triangle mismatch for ${entry.nodeName}`)
    exportedMesh.geometry.computeBoundingBox()
    const bounds = exportedMesh.geometry.boundingBox
    const signedCenter = ((bounds.min.x + bounds.max.x) * 0.5) * (entry.laterality === 'left' ? 1 : -1)
    if (signedCenter <= 0) throw new Error(`Side validation failed for ${entry.structureId}: ${signedCenter}`)
    if (!paddedSkeletonBounds.containsBox(bounds)) throw new Error(`Skeleton bounds containment failed for ${entry.structureId}`)
    entry.runtimeGeometrySha256 = geometrySha256(exportedMesh.geometry)
    entry.runtimeTriangles = triangles
    entry.runtimeBoundsMin = bounds.min.toArray()
    entry.runtimeBoundsMax = bounds.max.toArray()
    entry.runtimeSignedCenterX = signedCenter
  }

  const overlap = meshes.filter(mesh => mesh.overlapsAcceptedM2Source).map(mesh => mesh.structureId)
  if (overlap.length) throw new Error(`Batch 3 overlaps accepted M2 source geometry: ${overlap.join(', ')}`)

  const manifest = {
    dataset: 'Z-Anatomy MuscularSystem100 (PC-Version)',
    assetId: 'm3-head-neck-batch3',
    version: '1.0.0',
    generatedBy: 'scripts/build-head-neck-batch3.mjs',
    purpose: 'Bot2 absorbed Bot1 facial/scalp geometry candidates for Bot10 review; not an approved runtime manifest.',
    readiness: 'geometry-candidate-batch-3',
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
      sourceMappingSha256: textSha256(mappingRaw),
      availabilitySha256: textSha256(availabilityRaw),
      inventorySha256: textSha256(inventoryRaw),
      coverageSha256: textSha256(coverageRaw),
    },
    alignment: {
      method: 'uniform-center-scale from full FBX mesh bounds to BodyParts3D skeleton bounds',
      scale,
      sourceCenter: sourceCenter.toArray(),
      targetCenter: targetCenter.toArray(),
      bakedIntoVertexPositions: true,
    },
    runtime: {
      url: '/assets/anatomy/muscular/m3-head-neck-batch3.glb',
      bytes: glb.byteLength,
      sha256: glbDigest,
    },
    validation: {
      expectedMeshes: meshes.length,
      expectedTriangles: meshes.reduce((sum, mesh) => sum + mesh.triangles, 0),
      acceptedM2SourceOverlap: overlap,
      nonFinitePositions: 0,
      syntheticGeometry: false,
      arbitraryPartition: false,
      truePartMerge: 'frontalis + occipitalis = whole occipitofrontalis muscle bellies',
      excludedParts: 'epicranial aponeurosis (TA2 2059, epicranius aponeurosis) and temporoparietalis (TA2 2058, epicranius sibling) excluded from the occipitofrontalis target',
      terminologyAlias: 'levator nasolabialis -> levator labii superioris alaeque nasi',
      duplicateDeliveredIds: [],
    },
    meshes,
  }
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

  console.log(`Wrote ${path.relative(repoRoot, glbPath)} (${glb.byteLength} bytes, sha256 ${glbDigest})`)
  console.log(`Wrote ${path.relative(repoRoot, manifestPath)} with ${meshes.length} meshes`)
  console.log(`Total triangles ${manifest.validation.expectedTriangles}; accepted M2 overlap ${overlap.length}`)
}

await main()
