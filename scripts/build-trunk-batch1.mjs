// Extract Bot2 trunk Batch 1 geometry from the pinned Z-Anatomy MuscularSystem100 FBX.
// This batch delivers the 17 geometry-ready-for-extraction thorax/back/abdomen
// identities identified by CYBERPSYCO ACOLYTE in TRUNK-GEOMETRY-EVIDENCE.json
// (commit 81e3394e3a4d8936f9f4f00ec3788b80c3789d1a).
//
// The script exports exact named FBX mesh nodes only. It bakes the accepted
// uniform center-scale registration into BodyParts3D skeleton coordinates,
// assigns a viewer-neutral material, and writes manifest/provenance artifacts.
//
// This is a Bot2 geometry contribution artifact. It does not modify runtime,
// lesson registry, curriculum coverage, or the consolidated candidate.
//
// Usage:
//   M3_TRUNK_ZANATOMY_FBX=/path/to/MuscularSystem100.fbx node scripts/build-trunk-batch1.mjs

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
const sourcePath = process.env.M3_TRUNK_ZANATOMY_FBX
  ?? path.join('D:', 'an-atomized-temp', 'tmp', 'opencode', 'MuscularSystem100.fbx')
const mappingPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'trunk-batch1-source-mapping.json')
const coveragePath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-coverage.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const acceptedComponentsPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular', 'component-nodes.json')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const licensePath = path.join(assetDir, 'UPSTREAM-LICENSE.txt')
const creditsPath = path.join(assetDir, 'TRUNK-BATCH1-CREDITS.md')
const glbPath = path.join(assetDir, 'm3-trunk-batch1.glb')
const manifestPath = path.join(assetDir, 'm3-trunk-batch1.manifest.json')

const sourceEvidence = {
  url: 'https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx',
  bytes: 37343180,
  sha256: '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279',
  license: 'CC-BY-SA-4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  licenseFile: 'UPSTREAM-LICENSE.txt',
  licenseFileSha256: 'af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693',
  projectUrl: 'https://github.com/LluisV/Z-Anatomy',
  retrieved: '2026-11-25',
}

const credit = [
  'Derived from Z-Anatomy MuscularSystem100 (PC-Version), created by Lluís Vinent Juanico and contributors, licensed CC BY-SA 4.0.',
  'Upstream attribution also requires BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan.',
  'Bot2 trunk Batch 1 exports exact named FBX mesh nodes identified by CYBERPSYCO ACOLYTE trunk geometry evidence (81e3394e3a4d8936f9f4f00ec3788b80c3789d1a), bakes the accepted uniform center-scale registration into BodyParts3D skeleton coordinates, and assigns a viewer-neutral material.',
  'No arbitrary partition, mirrored substitute, synthetic placeholder, unlicensed asset, or runtime implementation is included.',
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

function parseFbx(buffer) {
  globalThis.window ??= { URL: { createObjectURL: () => '' }, innerWidth: 1, innerHeight: 1 }
  globalThis.Blob ??= class Blob {}
  return new FBXLoader().parse(asArrayBuffer(buffer), '')
}

function sourcePathWithin(object, root) {
  const names = []
  for (let current = object; current && current !== root; current = current.parent) names.push(current.name)
  return names.reverse().join('/')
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
  const coverage = JSON.parse(await fs.readFile(coveragePath, 'utf8'))
  const coverageById = new Map(coverage.entries.map(entry => [entry.id, entry]))
  const licenseRaw = await fs.readFile(licensePath, 'utf8')
  if (textSha256(licenseRaw) !== sourceEvidence.licenseFileSha256) throw new Error('Unexpected UPSTREAM-LICENSE.txt SHA-256')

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

  const meshesByName = new Map()
  const meshesByPath = new Map()
  sourceScene.traverse((object) => {
    if (!object.isMesh) return
    if (!meshesByName.has(object.name)) meshesByName.set(object.name, object)
    const objectPath = sourcePathWithin(object, sourceScene)
    const list = meshesByPath.get(objectPath) ?? []
    list.push(object)
    meshesByPath.set(objectPath, list)
  })

  const accepted = JSON.parse(await fs.readFile(acceptedComponentsPath, 'utf8'))
  const acceptedSourceNodes = new Set(Object.values(accepted).flatMap(entry => entry.sourceNodes ?? []))

  const deliveredIds = new Set()
  for (const file of (await fs.readdir(assetDir)).filter(name => name.endsWith('.manifest.json'))) {
    if (file === 'm3-trunk-batch1.manifest.json') continue
    const manifest = JSON.parse(await fs.readFile(path.join(assetDir, file), 'utf8'))
    for (const mesh of manifest.meshes ?? []) deliveredIds.add(mesh.structureId ?? mesh.id)
  }

  const root = new THREE.Group()
  root.name = 'm3-trunk-batch1'
  const material = new THREE.MeshStandardMaterial({
    name: 'm3-trunk-neutral',
    color: 0x9b4545,
    roughness: 0.88,
    metalness: 0,
  })

  const meshes = []
  for (const target of mapping.targets) {
    const coverageEntry = coverageById.get(target.id)
    // Trunk targets may be outside head-neck coverage; if present, ensure no conflicting integrated claim.
    if (coverageEntry && (coverageEntry.status === 'complete' || coverageEntry.integrated === true)) {
      throw new Error(`Target already integrated in coverage inventory: ${target.id}`)
    }
    if (deliveredIds.has(target.id)) throw new Error(`Target already delivered elsewhere: ${target.id}`)

    const geometries = []
    const sourceNodeRecords = []
    for (const sourceNode of target.sourceNodes) {
      const exactMatches = meshesByPath.get(sourceNode.nodePath) ?? []
      let sourceMesh = null
      if (exactMatches.length === 1) sourceMesh = exactMatches[0]
      else sourceMesh = meshesByName.get(sourceNode.name)
      if (!sourceMesh) throw new Error(`Missing FBX mesh ${sourceNode.name} (${sourceNode.nodePath}) for ${target.id}`)
      const actualPath = sourcePathWithin(sourceMesh, sourceScene)
      if (actualPath !== sourceNode.nodePath) throw new Error(`Source path mismatch for ${target.id}: ${actualPath} vs ${sourceNode.nodePath}`)
      if (sourceMesh.isSkinnedMesh) throw new Error(`Unexpected skinned FBX mesh ${sourceNode.name}`)

      const geometry = sourceMesh.geometry.clone()
      geometry.clearGroups()
      geometry.applyMatrix4(sourceMesh.matrixWorld)
      const sourceGeometryDigest = geometrySha256(geometry)
      geometry.applyMatrix4(alignment)
      geometry.clearGroups()
      geometry.computeBoundingBox()
      geometry.computeBoundingSphere()

      const positions = geometry.getAttribute('position')
      const normals = geometry.getAttribute('normal')
      if (!normals || normals.count !== positions.count) throw new Error(`Normal/position mismatch for ${target.id}`)
      for (let i = 0; i < positions.count; i += 1) {
        if (![positions.getX(i), positions.getY(i), positions.getZ(i)].every(Number.isFinite)) throw new Error(`Non-finite position in ${target.id}`)
      }
      const triangles = (geometry.getIndex()?.count ?? positions.count) / 3
      if (triangles !== sourceNode.triangles) throw new Error(`Triangle mismatch for ${target.id}/${sourceNode.name}: ${triangles} vs ${sourceNode.triangles}`)

      geometries.push(geometry)
      sourceNodeRecords.push({
        name: sourceNode.name,
        nodePath: sourceNode.nodePath,
        triangles,
        vertices: positions.count,
        sourceGeometrySha256: sourceGeometryDigest,
        geometrySha256: geometrySha256(geometry),
        boundsMin: geometry.boundingBox.min.toArray(),
        boundsMax: geometry.boundingBox.max.toArray(),
        overlapsAcceptedM2Source: acceptedSourceNodes.has(sourceNode.name),
      })
    }

    const merged = geometries.length === 1 ? geometries[0] : mergeGeometries(geometries, false)
    if (!merged) throw new Error(`Failed to merge geometries for ${target.id}`)
    merged.computeBoundingBox()
    merged.computeBoundingSphere()
    const positions = merged.getAttribute('position')
    const normals = merged.getAttribute('normal')
    if (!normals || normals.count !== positions.count) throw new Error(`Merged normal/position mismatch for ${target.id}`)
    const triangles = (merged.getIndex()?.count ?? positions.count) / 3

    const nodeName = target.id.replace(/^anatomy:muscle:/, '').replaceAll(':', '--')
    const mesh = new THREE.Mesh(merged, material)
    mesh.name = nodeName
    root.add(mesh)

    meshes.push({
      structureId: target.id,
      assetId: `m3-trunk:${nodeName}`,
      nodeName,
      name: target.name,
      fma: target.fma,
      laterality: target.laterality,
      authorityRegion: target.authorityRegion,
      classification: 'geometry-ready-for-extraction',
      anatomyBasis: target.note,
      sourceNodes: sourceNodeRecords,
      triangles,
      vertices: positions.count,
      geometrySha256: geometrySha256(merged),
      boundsMin: merged.boundingBox.min.toArray(),
      boundsMax: merged.boundingBox.max.toArray(),
      overlapsAcceptedM2Source: sourceNodeRecords.some(n => n.overlapsAcceptedM2Source),
      licenseId: 'z-anatomy-cc-by-sa-4.0',
    })
  }

  const glb = await exportGlb(root)
  const glbDigest = sha256(glb)
  await fs.mkdir(assetDir, { recursive: true })
  await fs.writeFile(glbPath, glb)

  const exported = await new GLTFLoader().parseAsync(asArrayBuffer(glb), '')
  const exportedMeshes = new Map()
  exported.scene.traverse((object) => { if (object.isMesh) exportedMeshes.set(object.name, object) })
  const paddedSkeletonBounds = skeletonBounds.clone().expandByScalar(0.05)
  for (const entry of meshes) {
    const exportedMesh = exportedMeshes.get(entry.nodeName)
    if (!exportedMesh) throw new Error(`Exported GLB missing node ${entry.nodeName}`)
    const positions = exportedMesh.geometry.getAttribute('position')
    const triangles = (exportedMesh.geometry.getIndex()?.count ?? positions.count) / 3
    if (triangles !== entry.triangles) throw new Error(`Exported triangle mismatch for ${entry.nodeName}`)
    exportedMesh.geometry.computeBoundingBox()
    const bounds = exportedMesh.geometry.boundingBox
    if (!paddedSkeletonBounds.containsBox(bounds)) throw new Error(`Skeleton bounds containment failed for ${entry.structureId}`)
    const centerX = (bounds.min.x + bounds.max.x) / 2
    const signedCenter = centerX * (entry.laterality === 'left' ? 1 : -1)
    if (!(signedCenter > 0)) throw new Error(`Side validation failed for ${entry.structureId}: ${centerX}`)
    entry.runtimeGeometrySha256 = geometrySha256(exportedMesh.geometry)
    entry.runtimeTriangles = triangles
    entry.runtimeBoundsMin = bounds.min.toArray()
    entry.runtimeBoundsMax = bounds.max.toArray()
    entry.runtimeSignedCenterX = signedCenter
  }

  const overlap = meshes.filter(mesh => mesh.overlapsAcceptedM2Source).map(mesh => mesh.structureId)
  if (overlap.length) throw new Error(`Accepted M2 source overlap: ${overlap.join(', ')}`)

  const manifest = {
    schemaVersion: 'm3.bot2.trunk-batch1.manifest/1.0',
    generated: '2026-11-27',
    directiveAcknowledgement: 'ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.',
    author: 'HEPHESTUS / Bot2',
    assetId: 'm3-trunk-batch1',
    status: 'geometry-candidate-independent-review-pending',
    runtimePath: '/assets/anatomy/muscular/m3-trunk-batch1.glb',
    credit,
    source: sourceEvidence,
    sourceEvidence: {
      worktree: mapping.sourceEvidence.worktree,
      commit: mapping.sourceEvidence.commit,
      file: mapping.sourceEvidence.file,
      sha256: mapping.sourceEvidence.sha256,
      generated: mapping.sourceEvidence.generated,
    },
    alignment: {
      method: 'uniform-center-scale from full Z-Anatomy FBX mesh bounds to BodyParts3D skeleton bounds',
      scale,
      sourceBoundsMin: sourceBounds.min.toArray(),
      sourceBoundsMax: sourceBounds.max.toArray(),
      sourceCenter: sourceCenter.toArray(),
      targetBoundsMin: skeletonBounds.min.toArray(),
      targetBoundsMax: skeletonBounds.max.toArray(),
      targetCenter: targetCenter.toArray(),
      translation: targetCenter.clone().sub(sourceCenter.clone().multiplyScalar(scale)).toArray(),
      orientation: 'source +Y up/+Z anterior maps to target +Y up/+Z anterior; no axis swap or rotation',
      matrixRowMajor: [
        [scale, 0, 0, targetCenter.x - sourceCenter.x * scale],
        [0, scale, 0, targetCenter.y - sourceCenter.y * scale],
        [0, 0, scale, targetCenter.z - sourceCenter.z * scale],
        [0, 0, 0, 1],
      ],
      bakedIntoVertexPositions: true,
      skeletonPath: 'public/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb',
    },
    runtime: {
      path: '/assets/anatomy/muscular/m3-trunk-batch1.glb',
      bytes: glb.byteLength,
      sha256: glbDigest,
    },
    validation: {
      meshCount: meshes.length,
      triangleTotal: meshes.reduce((sum, mesh) => sum + mesh.triangles, 0),
      acceptedM2SourceOverlap: overlap,
      authoredWholeNodeSource: true,
      arbitraryPartition: false,
      mirroredSubstitute: false,
      syntheticSubstitute: false,
    },
    reviewGates: {
      status: 'pending-independent-review',
      placementAndSelectionOwner: 'SIX-SIDED-PRISM',
      integrationOwner: 'SOVERIGNSPUNISHMENT (Bot10)',
      coverageOwner: 'SOVERIGNSPUNISHMENT / coverage owner',
      blockers: [
        'Independent anatomy, placement, and selection review required before runtime registration.',
        'Runtime registration and playable coverage claims remain blocked until Bot10 integration and review gates pass.',
        'No candidate modification, lesson wiring, or coverage inventory edit is included in this geometry-only contribution.',
      ],
    },
    evidence: {
      sourceMappingPath: 'docs/m3/inventory/trunk-batch1-source-mapping.json',
      sourceMappingSha256: textSha256(mappingRaw),
      coveragePath: 'docs/m3/inventory/head-neck-coverage.json',
      coverageSha256: textSha256(await fs.readFile(coveragePath, 'utf8')),
      licenseFileSha256: textSha256(licenseRaw),
    },
    meshes,
  }

  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
  const creditsMd = `# Trunk Batch 1 Credits

- Directive: ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.
- Source: Z-Anatomy MuscularSystem100 (PC-Version), Lluís Vinent Juanico and contributors.
- License: CC BY-SA 4.0. Upstream also requires attribution to BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan.
- Source FBX SHA-256: \`${sourceEvidence.sha256}\`
- Evidence: CYBERPSYCO ACOLYTE \`${mapping.sourceEvidence.commit}\` \`${mapping.sourceEvidence.file}\` (SHA-256 \`${mapping.sourceEvidence.sha256}\`)
- Alignment: uniform center-scale from full FBX bounds to BodyParts3D skeleton bounds, baked into vertex positions. Scale ${scale}, translation ${JSON.stringify(manifest.alignment.translation)}.
- Output: \`${manifest.runtime.path}\` (${manifest.runtime.bytes} bytes, SHA-256 \`${manifest.runtime.sha256}\`)

## Meshes
${meshes.map(m => `- ${m.structureId}: ${m.sourceNodes.map(n => `\`${n.name}\``).join(' + ')} (${m.triangles} tri)`).join('\n')}

No arbitrary partition, mirrored substitute, synthetic placeholder, unlicensed asset, or runtime implementation is included.
`
  await fs.writeFile(creditsPath, creditsMd)

  console.log(JSON.stringify({
    glb: glbPath,
    manifest: manifestPath,
    credits: creditsPath,
    meshes: meshes.length,
    triangles: manifest.validation.triangleTotal,
    bytes: glb.byteLength,
    sha256: glbDigest,
  }, null, 2))
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
