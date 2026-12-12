// Extract Bot2 Head/neck Batch 5 geometry from the licensed lucgrn3/anatomy-models
// source: additional required muscles absent from the pinned Z-Anatomy FBX.
//   styloglossus, palatoglossus, semispinalis capitis, tensor tympani,
//   stapedius, levator veli palatini, tensor veli palatini, uvular muscle,
//   salpingopharyngeus — all left/right pairs.
//
// This is a Bot2 geometry contribution artifact. It does not modify the accepted
// M2 runtime bundle, the singular lesson registry, or any application runtime file.
//
// Usage:
//   M3_HEAD_NECK_LUCGRN3_GLB=/path/to/muscles.glb \
//   M3_HEAD_NECK_LUCGRN3_EVIDENCE_DIR=/path/to/index-credits-license \
//   node scripts/build-head-neck-batch5.mjs

import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = process.env.M3_HEAD_NECK_LUCGRN3_GLB
  ?? path.join('D:', 'an-atomized-worktrees', '.external-cache', 'm3-hn-bot2', 'lucgrn3', 'muscles.glb')
const evidenceDir = process.env.M3_HEAD_NECK_LUCGRN3_EVIDENCE_DIR
  ?? path.join(os.tmpdir(), 'opencode', 'lucgrn3-anatomy')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const mappingPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-lucgrn3-batch5-source-mapping.json')
const coveragePath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-coverage.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const acceptedComponentsPath = path.join(assetDir, 'component-nodes.json')
const licensePath = path.join(assetDir, 'LUCGRN3-LICENSE.txt')
const slicerLicensePath = path.join(assetDir, 'LUCGRN3-LICENSE-SLICER.txt')
const creditsPath = path.join(assetDir, 'LUCGRN3-CREDITS.md')
const glbPath = path.join(assetDir, 'm3-head-neck-batch5.glb')
const manifestPath = path.join(assetDir, 'm3-head-neck-batch5.manifest.json')

const sourceEvidence = {
  url: 'https://raw.githubusercontent.com/lucgrn3/anatomy-models/main/muscles.glb',
  bytes: 3951324,
  sha256: '1ac17b6d91a8396f402d55817d36fc164aee743ab3ebd00ba67d7ba81f0d4981',
  indexUrl: 'https://raw.githubusercontent.com/lucgrn3/anatomy-models/main/index.json',
  indexSha256: '85f132824a342ca1bdf5db3a02b541754e0ceabe56dd354e4cfd3103f2f2ba19',
  creditsUrl: 'https://raw.githubusercontent.com/lucgrn3/anatomy-models/main/credits.json',
  creditsSha256: 'eae07727e53559ff4584bb10aa1955af78ebf11b8530edaaca21c28178a3116a',
  licenseUrl: 'https://raw.githubusercontent.com/lucgrn3/anatomy-models/main/LICENSE',
  licenseSha256: 'b6cd04a069fb79cda74d9ff6939bc8fdd73fbdebd8172ce7a5d2ae120859cf69',
  slicerLicenseUrl: 'https://raw.githubusercontent.com/lucgrn3/anatomy-models/main/LICENSE-slicer.txt',
  slicerLicenseSha256: '03fc5cd907e5c2004ce199d66318d32a08fa2de2b5b28bee184edda6307d0b86',
  projectUrl: 'https://github.com/lucgrn3/anatomy-models',
  legalCodeUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
}
const credit = [
  'Derived from lucgrn3/anatomy-models muscles.glb, Copyright (c) 2026 Data Value Consulting and the original authors listed in README.md and credits.json.',
  'Batch 5 retains each exact node credit: CC BY-SA 4.0 modelled nodes, BodyParts3D CC BY-SA 2.1 Japan nodes, and Open Anatomy nodes under the 3D Slicer License. All upstream notices are retained in LUCGRN3-CREDITS.md, LUCGRN3-LICENSE.txt and LUCGRN3-LICENSE-SLICER.txt.',
  'Bot2 baked only a uniform center-scale registration into BodyParts3D skeleton coordinates and assigned a viewer-neutral material.',
  'No group node, label-only structure, arbitrary partition, mirrored substitute, unlicensed asset, or runtime implementation is included.',
].join(' ')

const sha256 = value => createHash('sha256').update(value).digest('hex')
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

async function parseWithMeshopt(buffer) {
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
  if (!existsSync(sourcePath)) throw new Error(`Source GLB not found: ${sourcePath}`)
  const sourceBuffer = await fs.readFile(sourcePath)
  if (sourceBuffer.byteLength !== sourceEvidence.bytes) throw new Error(`Unexpected source bytes ${sourceBuffer.byteLength}`)
  if (sha256(sourceBuffer) !== sourceEvidence.sha256) throw new Error('Unexpected source SHA-256')

  const mappingRaw = await fs.readFile(mappingPath, 'utf8')
  const mapping = JSON.parse(mappingRaw)
  const coverageRaw = await fs.readFile(coveragePath, 'utf8')
  const coverage = JSON.parse(coverageRaw)
  const indexRaw = await fs.readFile(path.join(evidenceDir, 'index.json'), 'utf8')
  const creditsRaw = await fs.readFile(path.join(evidenceDir, 'credits.json'), 'utf8')
  const licenseRaw = await fs.readFile(path.join(evidenceDir, 'LICENSE'), 'utf8')
  const slicerLicenseRaw = await fs.readFile(path.join(evidenceDir, 'LICENSE-slicer.txt'), 'utf8')
  if (textSha256(indexRaw) !== sourceEvidence.indexSha256) throw new Error('Unexpected source index SHA-256')
  if (textSha256(creditsRaw) !== sourceEvidence.creditsSha256) throw new Error('Unexpected source credits SHA-256')
  if (textSha256(licenseRaw) !== sourceEvidence.licenseSha256) throw new Error('Unexpected source license SHA-256')
  if (textSha256(slicerLicenseRaw) !== sourceEvidence.slicerLicenseSha256) throw new Error('Unexpected source Slicer license SHA-256')
  const index = JSON.parse(indexRaw)
  const credits = JSON.parse(creditsRaw)
  if (credits.licence !== 'CC BY-SA 4.0') throw new Error('Unexpected bundle license declaration')
  const coverageById = new Map(coverage.entries.map(entry => [entry.id, entry]))
  const requiredSet = new Set(coverage.incompleteIds)

  const sourceGltf = await parseWithMeshopt(sourceBuffer)
  const sourceScene = sourceGltf.scene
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
    'm3-head-neck-batch3.manifest.json',
    'm3-head-neck-batch4.manifest.json',
    'suboccipital-posterior-neck.manifest.json',
  ]) {
    const manifest = JSON.parse(await fs.readFile(path.join(assetDir, file), 'utf8'))
    for (const mesh of manifest.meshes ?? []) deliveredIds.add(mesh.structureId ?? mesh.id)
  }

  const root = new THREE.Group()
  root.name = 'm3-head-neck-batch5'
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

    const part = target.sourceNode
    const indexEntry = index.nodes[part.indexName]
    const creditEntry = credits.nodes[part.indexName]
    if (!indexEntry || indexEntry.tris !== part.triangles || indexEntry.ta2 !== part.indexName.split('-')[1].split('.')[0]) {
      throw new Error(`Source index mismatch for ${part.indexName}`)
    }
    if (!creditEntry || creditEntry.source !== part.creditSource || creditEntry.licence !== part.creditLicence
      || creditEntry.modified !== part.creditModified) {
      throw new Error(`Source credit mismatch for ${part.indexName}`)
    }
    const sourceMesh = sourceMeshes.get(part.loaderName)
    if (!sourceMesh) throw new Error(`Missing GLB mesh ${part.loaderName}`)
    if (sourceMesh.isSkinnedMesh) throw new Error(`Unexpected skinned GLB mesh ${part.loaderName}`)

    const geometry = sourceMesh.geometry.clone()
    geometry.clearGroups()
    geometry.applyMatrix4(sourceMesh.matrixWorld)
    geometry.applyMatrix4(alignment)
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
    const triangles = (geometry.getIndex()?.count ?? positions.count) / 3
    if (triangles !== part.triangles) throw new Error(`Triangle mismatch for ${target.id}: ${triangles} vs ${part.triangles}`)

    const nodeName = target.id.replace(/^anatomy:muscle:/, '').replaceAll(':', '--')
    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = nodeName
    root.add(mesh)
    meshes.push({
      structureId: target.id,
      assetId: `m3-head-neck:${nodeName}`,
      nodeName,
      sourceNodeName: part.indexName,
      sourceLoaderNodeName: part.loaderName,
      sourceTa2: indexEntry.ta2,
      sourceCredit: creditEntry,
      classification: target.classification,
      anatomyBasis: target.anatomyBasis,
      laterality: target.laterality,
      triangles,
      vertices: positions.count,
      geometrySha256: geometrySha256(geometry),
      boundsMin: geometry.boundingBox.min.toArray(),
      boundsMax: geometry.boundingBox.max.toArray(),
      overlapsAcceptedM2Source: acceptedSourceNodes.has(part.indexName) || acceptedSourceNodes.has(part.loaderName),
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
  if (overlap.length) throw new Error(`Batch 5 overlaps accepted M2 source geometry: ${overlap.join(', ')}`)

  const manifest = {
    dataset: 'lucgrn3/anatomy-models',
    assetId: 'm3-head-neck-batch5',
    version: '1.0.0',
    generatedBy: 'scripts/build-head-neck-batch5.mjs',
    purpose: 'Bot2 licensed external head/neck geometry contribution for Bot10 review; not an approved runtime manifest.',
    readiness: 'geometry-candidate-batch-5',
    retrieved: '2026-11-26',
    license: 'mixed-per-source-node; upstream bundle CC-BY-SA-4.0',
    licenseUrl: sourceEvidence.legalCodeUrl,
    licenseFiles: {
      bundle: 'LUCGRN3-LICENSE.txt',
      slicerPartB: 'LUCGRN3-LICENSE-SLICER.txt',
      credits: 'LUCGRN3-CREDITS.md',
    },
    credit,
    upstreamProject: sourceEvidence.projectUrl,
    source: {
      url: sourceEvidence.url,
      sha256: sourceEvidence.sha256,
      bytes: sourceEvidence.bytes,
      indexUrl: sourceEvidence.indexUrl,
      indexSha256: sourceEvidence.indexSha256,
      creditsUrl: sourceEvidence.creditsUrl,
      creditsSha256: sourceEvidence.creditsSha256,
      licenseUrl: sourceEvidence.licenseUrl,
      licenseSha256: sourceEvidence.licenseSha256,
      slicerLicenseUrl: sourceEvidence.slicerLicenseUrl,
      slicerLicenseSha256: sourceEvidence.slicerLicenseSha256,
    },
    evidence: {
      sourceMappingSha256: textSha256(mappingRaw),
      coverageSha256: textSha256(coverageRaw),
      licenseFileSha256: textSha256(await fs.readFile(licensePath)),
      slicerLicenseFileSha256: textSha256(await fs.readFile(slicerLicensePath)),
      creditsFileSha256: textSha256(await fs.readFile(creditsPath)),
    },
    alignment: {
      method: 'uniform-center-scale from full muscles.glb mesh bounds to BodyParts3D skeleton bounds',
      scale,
      sourceCenter: sourceCenter.toArray(),
      targetCenter: targetCenter.toArray(),
      bakedIntoVertexPositions: true,
    },
    runtime: {
      url: '/assets/anatomy/muscular/m3-head-neck-batch5.glb',
      bytes: glb.byteLength,
      sha256: glbDigest,
    },
    validation: {
      expectedMeshes: meshes.length,
      expectedTriangles: meshes.reduce((sum, mesh) => sum + mesh.triangles, 0),
      acceptedM2SourceOverlap: overlap,
      nonFinitePositions: 0,
      syntheticSubstitute: false,
      arbitraryPartition: false,
      mirroredSubstitute: false,
      duplicateDeliveredIds: [],
      sourceNodeCount: meshes.length,
    },
    meshes,
  }
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)

  console.log(`Wrote ${path.relative(repoRoot, glbPath)} (${glb.byteLength} bytes, sha256 ${glbDigest})`)
  console.log(`Wrote ${path.relative(repoRoot, manifestPath)} with ${meshes.length} meshes`)
  console.log(`Total triangles ${manifest.validation.expectedTriangles}; accepted M2 overlap ${overlap.length}`)
}

await main()
