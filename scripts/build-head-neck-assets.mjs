// Offline Bot2 build for the first head/neck geometry batch.
//
// The build reads the pinned Z-Anatomy FBX, verifies its byte count and SHA-256, extracts
// one independently selectable source mesh per accepted canonical ID, bakes the accepted
// uniform-center-scale alignment into each mesh, and writes a scoped GLB plus manifest.
// It never edits the canonical manifest, runtime data, or another worker's files.
//
// Usage:
//   M3_HEAD_NECK_SOURCE_FBX=/path/to/MuscularSystem100.fbx node scripts/build-head-neck-assets.mjs
//   npm run build:head-neck-assets   (if invoked directly; package.json is not modified)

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

import { headNeckBundle, headNeckComponents, headNeckDeficiencies } from './head-neck-subdivision-bundles.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sharedRoot = 'research-inputs/worktrees/m3-integration/head-neck-continuation'
const kiloRoot = 'research-inputs/worktrees/head-neck-kilo'
const bot7Root = 'research-inputs/worktrees/m3-bot7-head-neck'
const bot8Root = 'research-inputs/worktrees/m3-bot8-head-neck'

const sourcePath = process.env.M3_HEAD_NECK_SOURCE_FBX
  ?? path.join(os.tmpdir(), 'an-atomized-m2-research', 'MuscularSystem100.fbx')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const glbPath = path.join(assetDir, 'head-neck-batch-1.glb')
const manifestPath = path.join(assetDir, 'head-neck-batch-1.manifest.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const canonicalManifestPath = path.join(assetDir, 'manifest.json')
const componentNodesPath = path.join(assetDir, 'component-nodes.json')

const sourceUrl = 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx'
const sourceBytes = 37343180
const sourceSha256 = '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279'
const licenseId = 'z-anatomy-cc-by-sa-4.0'
const licenseFileSha256 = 'af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693'
const alignmentMethod = 'uniform-center-scale from full FBX mesh bounds to BodyParts3D skeleton bounds'
const runtimeUrl = '/assets/anatomy/muscular/head-neck-batch-1.glb'
const credit = [
  'Derived from Z-Anatomy MuscularSystem100 (PC-Version), created by Lluís Vinent Juanico and contributors,',
  'licensed CC BY-SA 4.0. Upstream also requires attribution to BodyParts3D - The Database Center for Life Science -',
  'CC-BY-SA 2.1 Japan. Bot2 exported each accepted source mesh separately, baked the reviewed M2 uniform',
  'center-scale alignment into BodyParts3D skeleton coordinates, and assigned a viewer-neutral material.',
  'No synthetic geometry, mirrored substitute, arbitrary partition, aggregated parent mesh, or runtime',
  'implementation is included in this batch.',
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
  // FBXLoader only needs browser globals for embedded-media fallbacks; this source has none.
  globalThis.window ??= { URL: { createObjectURL: () => '' }, innerWidth: 1, innerHeight: 1 }
  globalThis.Blob ??= class Blob {}
  return new FBXLoader().parse(asArrayBuffer(buffer), '')
}

async function exportGlb(scene) {
  // GLTFExporter's binary path uses FileReader for the final Blob; Node provides Blob but not FileReader.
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

async function readEvidence(base, relativePath) {
  const absolute = path.join(base, relativePath)
  if (!existsSync(absolute)) throw new Error(`Required review evidence is missing: ${absolute}`)
  const buffer = await fs.readFile(absolute)
  return { file: relativePath.replaceAll('\\', '/'), bytes: buffer.byteLength, sha256: sha256(buffer) }
}

function acceptedM2SourceNames(componentNodes, canonicalManifest) {
  const names = new Set()
  for (const entry of Object.values(componentNodes)) {
    for (const name of entry.sourceNodes ?? []) names.add(name)
  }
  for (const entry of canonicalManifest.meshes ?? []) {
    for (const name of entry.sourceNodes ?? []) names.add(name)
    for (const name of entry.sourceNode ? [entry.sourceNode] : []) names.add(name)
  }
  return names
}

async function main() {
  if (!existsSync(sourcePath)) throw new Error(`Source FBX not found: ${sourcePath}`)
  const sourceBuffer = await fs.readFile(sourcePath)
  if (sourceBuffer.byteLength !== sourceBytes) throw new Error(`Unexpected source size ${sourceBuffer.byteLength}; expected ${sourceBytes}.`)
  if (sha256(sourceBuffer) !== sourceSha256) throw new Error(`Unexpected source SHA-256 ${sha256(sourceBuffer)}.`)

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

  const meshesByPath = new Map()
  sourceScene.traverse((object) => {
    if (!object.isMesh) return
    const names = []
    for (let current = object; current && current !== sourceScene; current = current.parent) names.push(current.name)
    const nodePath = names.reverse().join('/')
    const matches = meshesByPath.get(nodePath) ?? []
    matches.push(object)
    meshesByPath.set(nodePath, matches)
  })

  const componentNodes = JSON.parse(await fs.readFile(componentNodesPath, 'utf8'))
  const canonicalManifest = JSON.parse(await fs.readFile(canonicalManifestPath, 'utf8'))
  const acceptedSources = acceptedM2SourceNames(componentNodes, canonicalManifest)

  const root = new THREE.Group()
  root.name = headNeckBundle.assetId
  const material = new THREE.MeshStandardMaterial({
    name: 'bot2-head-neck-neutral',
    color: 0x9b4545,
    roughness: 0.88,
    metalness: 0,
  })

  const records = []
  for (const component of headNeckComponents) {
    const matches = meshesByPath.get(component.sourceNodePath) ?? []
    if (matches.length !== 1) {
      throw new Error(`Expected one source mesh at "${component.sourceNodePath}" for ${component.structureId}; found ${matches.length}.`)
    }
    const sourceMesh = matches[0]
    if (sourceMesh.isSkinnedMesh) throw new Error(`Unexpected skinned source mesh for ${component.structureId}.`)
    if (acceptedSources.has(component.sourceNodeName)) {
      throw new Error(`Accepted M2 geometry already uses source node "${component.sourceNodeName}" for ${component.structureId}.`)
    }

    const localGeometry = sourceMesh.geometry.clone()
    localGeometry.clearGroups()
    const sourceGeometrySha256 = geometrySha256(localGeometry)
    localGeometry.applyMatrix4(sourceMesh.matrixWorld)
    localGeometry.applyMatrix4(alignment)
    localGeometry.computeBoundingBox()
    localGeometry.computeBoundingSphere()

    const localPositions = localGeometry.getAttribute('position')
    const localNormals = localGeometry.getAttribute('normal')
    if (!localNormals || localNormals.count !== localPositions.count) {
      throw new Error(`Missing or mismatched normals for ${component.structureId}.`)
    }
    const triangles = (localGeometry.getIndex()?.count ?? localPositions.count) / 3
    if (triangles !== component.triangles || localPositions.count !== component.vertices) {
      throw new Error(`Source geometry mismatch for ${component.structureId}: ${triangles} triangles, ${localPositions.count} vertices.`)
    }
    for (let i = 0; i < localPositions.count; i += 1) {
      if (![localPositions.getX(i), localPositions.getY(i), localPositions.getZ(i)].every(Number.isFinite)) {
        throw new Error(`Non-finite position in ${component.structureId}.`)
      }
    }

    const mesh = new THREE.Mesh(localGeometry, material)
    mesh.name = component.nodePath
    root.add(mesh)
    records.push({
      ...component,
      sourceGeometrySha256,
      geometrySha256: geometrySha256(localGeometry),
      boundsMin: localGeometry.boundingBox.min.toArray(),
      boundsMax: localGeometry.boundingBox.max.toArray(),
    })
  }

  const glb = await exportGlb(root)
  const glbSha256 = sha256(glb)
  await fs.mkdir(assetDir, { recursive: true })
  await fs.writeFile(glbPath, glb)

  // Re-open the shipped bytes and record provenance from the geometry that is actually published.
  const exported = await new GLTFLoader().parseAsync(asArrayBuffer(glb), '')
  const exportedMeshes = new Map()
  exported.scene.traverse((object) => {
    if (object.isMesh) exportedMeshes.set(object.name, object)
  })
  for (const record of records) {
    const exportedMesh = exportedMeshes.get(record.nodePath)
    if (!exportedMesh) throw new Error(`Exported GLB is missing node ${record.nodePath}.`)
    const positions = exportedMesh.geometry.getAttribute('position')
    const normals = exportedMesh.geometry.getAttribute('normal')
    if (!positions || !normals || normals.count !== positions.count) {
      throw new Error(`Exported GLB has invalid attributes for ${record.nodePath}.`)
    }
    const triangles = (exportedMesh.geometry.getIndex()?.count ?? positions.count) / 3
    if (triangles !== record.triangles) throw new Error(`Exported triangle mismatch for ${record.nodePath}.`)
    exportedMesh.geometry.computeBoundingBox()
    const bounds = exportedMesh.geometry.boundingBox
    const centerX = (bounds.min.x + bounds.max.x) / 2
    if (record.laterality === 'left' && centerX < -record.midlineTolerance) {
      throw new Error(`Left laterality check failed for ${record.structureId}: centerX ${centerX}.`)
    }
    if (record.laterality === 'right' && centerX > record.midlineTolerance) {
      throw new Error(`Right laterality check failed for ${record.structureId}: centerX ${centerX}.`)
    }
    if (
      bounds.min.x < skeletonBounds.min.x - 0.01 || bounds.max.x > skeletonBounds.max.x + 0.01
      || bounds.min.y < skeletonBounds.min.y - 0.01 || bounds.max.y > skeletonBounds.max.y + 0.01
      || bounds.min.z < skeletonBounds.min.z - 0.01 || bounds.max.z > skeletonBounds.max.z + 0.01
    ) {
      throw new Error(`Exported bounds outside skeleton envelope for ${record.structureId}.`)
    }
    record.runtimeGeometrySha256 = geometrySha256(exportedMesh.geometry)
    record.runtimeTriangles = triangles
    record.runtimeBoundsMin = bounds.min.toArray()
    record.runtimeBoundsMax = bounds.max.toArray()
  }

  const evidence = {
    assignments: await readEvidence(sharedRoot, 'head-neck-assignments.json'),
    candidateEvidence: await readEvidence(sharedRoot, 'head-neck-current-candidate-evidence.json'),
    coverage: await readEvidence(repoRoot, 'docs/m3/inventory/head-neck-coverage.json'),
    fbxInventory: await readEvidence(kiloRoot, 'scripts/zanatomy-fbx-inventory.json'),
    kiloAvailability: await readEvidence(kiloRoot, 'docs/m3/inventory/head-neck-geometry-availability.json'),
    bot7PosteriorManifest: await readEvidence(bot7Root, 'public/assets/anatomy/muscular/posterior-cervical-muscles.manifest.json'),
    bot8Handoff: await readEvidence(bot8Root, 'docs/m3/BOT8-HEAD-NECK-GEOMETRY-HANDOFF.md'),
    bot8DeepHeadNeckManifest: await readEvidence(bot8Root, 'public/assets/anatomy/muscular/deep-head-neck.manifest.json'),
    priorBatchPack: await readEvidence(repoRoot, 'public/assets/anatomy/muscular/m3-head-neck-batch1.manifest.json'),
    priorSuboccipitalPack: await readEvidence(repoRoot, 'public/assets/anatomy/muscular/suboccipital-posterior-neck.manifest.json'),
  }

  const acceptedIds = records.map((record) => record.structureId)
  const remainingIds = headNeckDeficiencies.flatMap((group) => group.ids)
  if (acceptedIds.length !== 34 || remainingIds.length !== 79 || acceptedIds.length + remainingIds.length !== 113) {
    throw new Error(`Coverage mismatch: ${acceptedIds.length} accepted, ${remainingIds.length} deficient.`)
  }

  // Earlier candidate packs on this branch cover a subset of the same IDs. This batch is a
  // consolidated provenance-complete candidate pack, not a runtime registration; record the
  // exact overlap so Bot10 can choose one source of truth without silent duplicate adoption.
  const acceptedIdSet = new Set(acceptedIds)
  const priorPacks = [
    { packId: 'm3-head-neck-batch1', file: 'm3-head-neck-batch1.manifest.json' },
    { packId: 'suboccipital-posterior-neck', file: 'suboccipital-posterior-neck.manifest.json' },
  ]
  const priorCandidatePackOverlap = []
  for (const prior of priorPacks) {
    const priorManifest = JSON.parse(await fs.readFile(path.join(assetDir, prior.file), 'utf8'))
    const overlapIds = (priorManifest.meshes ?? [])
      .map((mesh) => mesh.structureId)
      .filter((id) => acceptedIdSet.has(id))
    priorCandidatePackOverlap.push({
      packId: prior.packId,
      url: priorManifest.runtime?.url ?? priorManifest.url ?? null,
      sha256: priorManifest.runtime?.sha256 ?? priorManifest.sha256 ?? null,
      overlapIds,
      overlapCount: overlapIds.length,
    })
  }

  const manifest = {
    dataset: 'Z-Anatomy MuscularSystem100 (PC-Version)',
    assetId: headNeckBundle.assetId,
    version: headNeckBundle.version,
    batchId: headNeckBundle.batchId,
    lessonId: headNeckBundle.lessonId,
    generatedBy: 'scripts/build-head-neck-assets.mjs',
    purpose: 'Bot2 scoped geometry batch 1: source-backed, independently selectable head/neck identities for Bot10 review; not a canonical runtime manifest.',
    readiness: 'geometry-candidate-batch-1',
    retrieved: '2026-11-25',
    license: 'CC-BY-SA-4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    licenseId,
    licenseFile: 'UPSTREAM-LICENSE.txt',
    licenseFileUrl: 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/License.txt',
    licenseFileSha256,
    credit,
    source: {
      url: sourceUrl,
      sha256: sourceSha256,
      bytes: sourceBytes,
    },
    evidence,
    alignment: {
      method: alignmentMethod,
      scale,
      sourceCenter: sourceCenter.toArray(),
      targetCenter: targetCenter.toArray(),
      bakedIntoVertexPositions: true,
    },
    runtime: {
      url: runtimeUrl,
      bytes: glb.byteLength,
      sha256: glbSha256,
    },
    coverage: {
      requiredTargets: 113,
      acceptedTargets: acceptedIds.length,
      deficientTargets: remainingIds.length,
      acceptedIds,
      remainingIds,
    },
    validation: {
      expectedMeshes: records.length,
      expectedTriangles: records.reduce((sum, record) => sum + record.triangles, 0),
      acceptedM2SourceOverlap: [],
      priorCandidatePackOverlap,
      nonFinitePositions: 0,
      syntheticGeometry: false,
      mirroredSubstitute: false,
      arbitraryPartition: false,
      aggregatedParentMesh: false,
    },
    deficiencies: headNeckDeficiencies,
    meshes: records.map((record) => ({
      assetId: record.assetId,
      structureId: record.structureId,
      sourceMeshId: record.sourceMeshId,
      sourceNodeName: record.sourceNodeName,
      sourceNodePath: record.sourceNodePath,
      nodePath: record.nodePath,
      format: 'glb',
      url: runtimeUrl,
      sha256: glbSha256,
      licenseId: record.licenseId ?? licenseId,
      triangles: record.triangles,
      vertices: record.vertices,
      laterality: record.laterality,
      classification: record.classification,
      midlineTolerance: record.midlineTolerance,
      alignmentMethod,
      note: record.note,
      sourceGeometrySha256: record.sourceGeometrySha256,
      geometrySha256: record.geometrySha256,
      boundsMin: record.boundsMin,
      boundsMax: record.boundsMax,
      runtimeGeometrySha256: record.runtimeGeometrySha256,
      runtimeTriangles: record.runtimeTriangles,
      runtimeBoundsMin: record.runtimeBoundsMin,
      runtimeBoundsMax: record.runtimeBoundsMax,
    })),
  }
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

  console.log(`Wrote ${path.relative(repoRoot, glbPath)} (${glb.byteLength} bytes, sha256 ${glbSha256}).`)
  console.log(`Wrote ${path.relative(repoRoot, manifestPath)} with ${records.length} accepted IDs and ${remainingIds.length} explicit deficiencies.`)
  console.log(`Total triangles ${manifest.validation.expectedTriangles}; accepted M2 source overlap 0.`)
}

await main()
