// Extract Batch 1 head/neck geometry from the pinned Z-Anatomy FBX.
// Batch 1 contains only the 22 exact-node or explicitly acknowledged colli/cervicis alias IDs
// recorded as batch-1-extractable in docs/m3/head-neck-geometry-index.json.
//
// This is a Bot2 geometry contribution artifact. It does not modify the accepted M2 runtime bundle
// or any application runtime files.
//
// Usage:
//   M3_HEAD_NECK_SOURCE_FBX=/path/to/MuscularSystem100.fbx node scripts/build-head-neck-batch1.mjs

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
const indexRaw = await fs.readFile(path.join(repoRoot, 'docs', 'm3', 'head-neck-geometry-index.json'), 'utf8')
const index = JSON.parse(indexRaw)
const outputDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const glbPath = path.join(outputDir, 'm3-head-neck-batch1.glb')
const manifestPath = path.join(outputDir, 'm3-head-neck-batch1.manifest.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const acceptedComponentsPath = path.join(outputDir, 'component-nodes.json')

const sourceUrl = index.sourceEvidence.pinnedFbx.url
const sourceSha256 = index.sourceEvidence.pinnedFbx.sha256
const sourceBytes = index.sourceEvidence.pinnedFbx.bytes
const licenseId = 'z-anatomy-cc-by-sa-4.0'
const credit = [
  'Derived from Z-Anatomy MuscularSystem100 (PC-Version), created by Lluís Vinent Juanico and contributors,',
  'licensed CC BY-SA 4.0. Upstream also requires attribution to BodyParts3D - The Database Center for Life Science -',
  'CC-BY-SA 2.1 Japan. Bot2 extracted individually named source nodes, baked the accepted M2 uniform',
  'center-scale alignment into BodyParts3D skeleton coordinates, and assigned a viewer-neutral material.',
  'No synthetic geometry, arbitrary mesh partition, proprietary asset, or runtime implementation is included.',
].join(' ')

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const asArrayBuffer = (buffer) => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)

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
  if (sourceBuffer.byteLength !== sourceBytes) throw new Error(`Unexpected source bytes ${sourceBuffer.byteLength}`)
  const sourceDigest = sha256(sourceBuffer)
  if (sourceDigest !== sourceSha256) throw new Error(`Unexpected source SHA-256 ${sourceDigest}`)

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

  const records = index.records.filter((record) => record.readiness === 'batch-1-extractable')
  if (records.length !== 22) throw new Error(`Expected 22 Batch 1 records, found ${records.length}`)

  const root = new THREE.Group()
  root.name = 'm3-head-neck-batch1'
  const material = new THREE.MeshStandardMaterial({
    name: 'm3-head-neck-neutral',
    color: 0x9b4545,
    roughness: 0.88,
    metalness: 0,
  })

  const meshes = []
  for (const record of records) {
    if (record.sourceNodes.length !== 1) throw new Error(`Batch 1 expected one source node for ${record.id}`)
    const sourceName = record.sourceNodes[0].name
    const sourceMesh = sourceMeshes.get(sourceName)
    if (!sourceMesh) throw new Error(`Missing FBX mesh ${sourceName}`)
    if (sourceMesh.isSkinnedMesh) throw new Error(`Unexpected skinned FBX mesh ${sourceName}`)

    const geometry = sourceMesh.geometry.clone()
    geometry.clearGroups()
    geometry.applyMatrix4(sourceMesh.matrixWorld)
    geometry.applyMatrix4(alignment)
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    const positions = geometry.getAttribute('position')
    const normals = geometry.getAttribute('normal')
    const triangles = positions.count / 3
    if (!normals || normals.count !== positions.count) throw new Error(`Normal/position mismatch for ${record.id}`)
    if (triangles !== record.sourceNodes[0].triangles) {
      throw new Error(`Triangle mismatch for ${record.id}: ${triangles} vs ${record.sourceNodes[0].triangles}`)
    }
    for (let i = 0; i < positions.count; i += 1) {
      if (![positions.getX(i), positions.getY(i), positions.getZ(i)].every(Number.isFinite)) {
        throw new Error(`Non-finite position in ${record.id}`)
      }
    }

    const nodeName = record.id.replace(/^anatomy:muscle:/, '').replaceAll(':', '--')
    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = nodeName
    root.add(mesh)
    meshes.push({
      structureId: record.id,
      assetId: `m3-head-neck:${nodeName}`,
      nodeName,
      sourceNodeName: sourceName,
      sourceNodePath: record.sourceNodes[0].nodePath,
      classification: record.classification,
      confidence: record.confidence,
      laterality: record.laterality,
      triangles,
      vertices: positions.count,
      geometrySha256: geometrySha256(geometry),
      boundsMin: geometry.boundingBox.min.toArray(),
      boundsMax: geometry.boundingBox.max.toArray(),
      overlapsAcceptedM2Source: acceptedSourceNodes.has(sourceName),
      licenseId,
    })
  }

  const glb = await exportGlb(root)
  const glbDigest = sha256(glb)
  await fs.mkdir(outputDir, { recursive: true })
  await fs.writeFile(glbPath, glb)

  // Re-open the exported binary so the manifest records hashes for the bytes that are actually shipped.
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
    mesh.runtimeGeometrySha256 = geometrySha256(exportedMesh.geometry)
    mesh.runtimeTriangles = triangles
    mesh.runtimeBoundsMin = exportedMesh.geometry.boundingBox.min.toArray()
    mesh.runtimeBoundsMax = exportedMesh.geometry.boundingBox.max.toArray()
  }

  const overlap = meshes.filter((mesh) => mesh.overlapsAcceptedM2Source).map((mesh) => mesh.structureId)
  if (overlap.length) throw new Error(`Batch 1 overlaps accepted M2 source geometry: ${overlap.join(', ')}`)

  const manifest = {
    dataset: 'Z-Anatomy MuscularSystem100 (PC-Version)',
    assetId: 'm3-head-neck-batch1',
    version: '1.0.0',
    generatedBy: 'scripts/build-head-neck-batch1.mjs',
    purpose: 'Bot2 geometry discovery batch 1: individually selectable head/neck candidates for Bot10 review; not an approved runtime manifest.',
    readiness: 'geometry-candidate-batch-1',
    retrieved: '2026-11-25',
    license: 'CC-BY-SA-4.0',
    licenseUrl: index.sourceEvidence.pinnedFbx.licenseUrl,
    licenseId,
    credit,
    source: {
      url: sourceUrl,
      sha256: sourceSha256,
      bytes: sourceBytes,
      licenseFile: 'UPSTREAM-LICENSE.txt',
      licenseFileUrl: index.sourceEvidence.pinnedFbx.licenseFileUrl,
    },
    evidence: {
      geometryIndexSha256: sha256(indexRaw),
      coverageSha256: index.sourceEvidence.coverage.sha256,
      fbxInventorySha256: index.sourceEvidence.fbxInventory.sha256,
      coverageDenominator: index.sourceEvidence.coverage.denominator,
      coverageIncompleteIds: index.sourceEvidence.coverage.incompleteIds,
    },
    alignment: {
      method: 'uniform-center-scale from full FBX mesh bounds to BodyParts3D skeleton bounds',
      scale,
      sourceCenter: sourceCenter.toArray(),
      targetCenter: targetCenter.toArray(),
      bakedIntoVertexPositions: true,
    },
    runtime: {
      url: '/assets/anatomy/muscular/m3-head-neck-batch1.glb',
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
    },
    meshes,
  }
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

  console.log(`Wrote ${path.relative(repoRoot, glbPath)} (${glb.byteLength} bytes, sha256 ${glbDigest})`)
  console.log(`Wrote ${path.relative(repoRoot, manifestPath)} with ${meshes.length} meshes`)
  console.log(`Total triangles ${manifest.validation.expectedTriangles}; accepted M2 overlap ${overlap.length}`)
}

await main()
