// Offline validator for the Bot2 head/neck Batch 1 geometry contribution.
// No browser, server, port, or viewer dependency.
//
// Usage: node scripts/validate-head-neck-batch1.mjs

import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const glbPath = path.join(assetDir, 'm3-head-neck-batch1.glb')
const manifestPath = path.join(assetDir, 'm3-head-neck-batch1.manifest.json')
const indexRaw = await fs.readFile(path.join(repoRoot, 'docs', 'm3', 'head-neck-geometry-index.json'), 'utf8')
const index = JSON.parse(indexRaw)
const manifestRaw = await fs.readFile(manifestPath, 'utf8')
const manifest = JSON.parse(manifestRaw)
const coveragePath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-coverage.baseline.json')
const inventoryPath = path.join(repoRoot, 'scripts', 'zanatomy-fbx-inventory.json')
const defaultSourcePath = path.join(os.tmpdir(), 'an-atomized-m2-research', 'MuscularSystem100.fbx')
const sourcePath = process.env.M3_HEAD_NECK_SOURCE_FBX ?? defaultSourcePath
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const licensePath = path.join(assetDir, 'UPSTREAM-LICENSE.txt')
const acceptedComponentsPath = path.join(assetDir, 'component-nodes.json')

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
// Text evidence was hashed from LF-normalized working copies at build time.
// Git checkout may materialize CRLF on Windows, so normalize only text evidence.
const textSha256 = (value) => sha256(Buffer.from(value.toString('utf8').replaceAll('\r\n', '\n')))
const asArrayBuffer = (buffer) => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
const checks = []
const check = (name, pass, detail) => checks.push({ name, pass, detail })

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

const glb = await fs.readFile(glbPath)
check('glb bytes', glb.byteLength === manifest.runtime.bytes, `${glb.byteLength} vs ${manifest.runtime.bytes}`)
check('glb sha256', sha256(glb) === manifest.runtime.sha256, sha256(glb))

const source = await fs.readFile(sourcePath)
check('source fbx bytes', source.byteLength === manifest.source.bytes, `${source.byteLength} vs ${manifest.source.bytes}`)
check('source fbx sha256', sha256(source) === manifest.source.sha256, sha256(source))

check('license file', existsSync(licensePath), path.relative(repoRoot, licensePath))
const coverageRaw = await fs.readFile(coveragePath)
const inventoryRaw = await fs.readFile(inventoryPath)
check('index sha256 in manifest', manifest.evidence.geometryIndexSha256 === textSha256(indexRaw), manifest.evidence.geometryIndexSha256)
check('coverage sha256 in manifest', manifest.evidence.coverageSha256 === textSha256(coverageRaw), manifest.evidence.coverageSha256)
check('inventory sha256 in manifest', manifest.evidence.fbxInventorySha256 === textSha256(inventoryRaw), manifest.evidence.fbxInventorySha256)

const accepted = JSON.parse(await fs.readFile(acceptedComponentsPath, 'utf8'))
const acceptedSourceNodes = new Set(Object.values(accepted).flatMap((entry) => entry.sourceNodes ?? []))
check('no accepted M2 source overlap', manifest.meshes.every((mesh) => !acceptedSourceNodes.has(mesh.sourceNodeName)), `${manifest.meshes.filter((mesh) => acceptedSourceNodes.has(mesh.sourceNodeName)).length} overlaps`)

const gltf = await new GLTFLoader().parseAsync(asArrayBuffer(glb), '')
const exportedMeshes = new Map()
gltf.scene.traverse((object) => {
  if (object.isMesh) exportedMeshes.set(object.name, object)
})
check('exported mesh count', exportedMeshes.size === manifest.meshes.length, `${exportedMeshes.size} vs ${manifest.meshes.length}`)

const skeletonBuffer = await fs.readFile(skeletonPath)
const skeletonGltf = await new GLTFLoader().parseAsync(asArrayBuffer(skeletonBuffer), '')
const skeletonBounds = meshWorldBounds(skeletonGltf.scene).expandByScalar(0.05)

const byId = new Map(index.records.map((record) => [record.id, record]))
let triangleTotal = 0
let nonFinite = 0
const lateralityProblems = []
const hashProblems = []
const boundsProblems = []
const sourcePathProblems = []
const triangleProblems = []

for (const entry of manifest.meshes) {
  const mesh = exportedMeshes.get(entry.nodeName)
  if (!mesh) {
    triangleProblems.push(`${entry.nodeName}: missing mesh`)
    continue
  }
  const positions = mesh.geometry.getAttribute('position')
  const normals = mesh.geometry.getAttribute('normal')
  const triangles = (mesh.geometry.getIndex()?.count ?? positions.count) / 3
  triangleTotal += triangles
  if (triangles !== entry.triangles || triangles !== entry.runtimeTriangles) triangleProblems.push(`${entry.nodeName}: ${triangles}`)
  if (!normals || normals.count !== positions.count) triangleProblems.push(`${entry.nodeName}: normal mismatch`)
  for (let i = 0; i < positions.count; i += 1) {
    if (![positions.getX(i), positions.getY(i), positions.getZ(i)].every(Number.isFinite)) nonFinite += 1
  }
  if (geometrySha256(mesh.geometry) !== entry.runtimeGeometrySha256) hashProblems.push(entry.nodeName)

  mesh.geometry.computeBoundingBox()
  const bounds = mesh.geometry.boundingBox
  if (!skeletonBounds.containsBox(bounds)) boundsProblems.push(entry.nodeName)
  const centerX = bounds.getCenter(new THREE.Vector3()).x
  if ((entry.laterality === 'left' && centerX <= 0) || (entry.laterality === 'right' && centerX >= 0)) {
    lateralityProblems.push(`${entry.nodeName}: centerX=${centerX.toFixed(6)}`)
  }

  const record = byId.get(entry.structureId)
  if (!record) sourcePathProblems.push(`${entry.structureId}: no index record`)
  else if (record.sourceNodes[0]?.nodePath !== entry.sourceNodePath) sourcePathProblems.push(`${entry.structureId}: path mismatch`)
  else if (record.readiness !== 'batch-1-extractable') sourcePathProblems.push(`${entry.structureId}: not batch-1-extractable`)
}

check('triangle total', triangleTotal === manifest.validation.expectedTriangles, `${triangleTotal} vs ${manifest.validation.expectedTriangles}`)
check('triangle counts per mesh', triangleProblems.length === 0, triangleProblems.join(', ') || 'none')
check('finite positions', nonFinite === 0, `${nonFinite} non-finite`)
check('runtime geometry hashes', hashProblems.length === 0, hashProblems.join(', ') || 'none')
check('skeleton bounds containment', boundsProblems.length === 0, boundsProblems.join(', ') || 'none')
check('source-path/index consistency', sourcePathProblems.length === 0, sourcePathProblems.join(', ') || 'none')
check('laterality by aligned centroid', lateralityProblems.length === 0, lateralityProblems.join(', ') || 'none')
check('manifest overlap field', manifest.validation.acceptedM2SourceOverlap.length === 0, `${manifest.validation.acceptedM2SourceOverlap.length}`)
check('manifest synthetic declaration', manifest.validation.syntheticGeometry === false && manifest.validation.arbitraryPartition === false, 'false/false')

const pass = checks.every((result) => result.pass)
const report = {
  generatedBy: 'scripts/validate-head-neck-batch1.mjs',
  generatedAt: new Date().toISOString(),
  assetId: manifest.assetId,
  glbSha256: manifest.runtime.sha256,
  pass,
  checks,
  totals: {
    meshes: manifest.meshes.length,
    triangles: triangleTotal,
    failedChecks: checks.filter((result) => !result.pass).length,
  },
  nonClaims: [
    'This validates geometry extraction and provenance only.',
    'It does not approve anatomy, lesson registration, runtime integration, or curriculum coverage.',
  ],
}

await fs.writeFile(path.join(repoRoot, 'docs', 'm3', 'head-neck-batch1-validation.json'), `${JSON.stringify(report, null, 2)}\n`)
const lines = [
  '# Head/neck Batch 1 geometry validation',
  '',
  `- Result: **${pass ? 'PASS' : 'FAIL'}**`,
  `- GLB: \`${manifest.runtime.url}\``,
  `- SHA-256: \`${manifest.runtime.sha256}\``,
  `- Meshes: ${manifest.meshes.length}; triangles: ${triangleTotal}`,
  '',
  '| Check | Result | Detail |',
  '|---|---|---|',
  ...checks.map((result) => `| ${result.name} | ${result.pass ? 'PASS' : 'FAIL'} | ${result.detail || ''} |`),
  '',
  'This validates geometry extraction and provenance only. It does not approve anatomy, lesson registration, runtime integration, or curriculum coverage.',
  '',
]
await fs.writeFile(path.join(repoRoot, 'docs', 'm3', 'M3-BOT2-HEAD-NECK-BATCH1-VALIDATION.md'), lines.join('\n'))

console.log(`${pass ? 'PASS' : 'FAIL'} ${checks.length} checks; ${checks.filter((result) => !result.pass).length} failed`)
if (!pass) process.exitCode = 1
