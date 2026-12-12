// Offline validator for the Bot2 head/neck Batch 3 geometry contribution.
// No browser, server, port, or viewer dependency.
//
// Usage: node scripts/validate-head-neck-batch3.mjs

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
const glbPath = path.join(assetDir, 'm3-head-neck-batch3.glb')
const manifestPath = path.join(assetDir, 'm3-head-neck-batch3.manifest.json')
const sourcePath = process.env.M3_HEAD_NECK_SOURCE_FBX
  ?? path.join(os.tmpdir(), 'an-atomized-m2-research', 'MuscularSystem100.fbx')
const mappingPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-facial-scalp-source-mapping.json')
const inventoryPath = path.join(repoRoot, 'scripts', 'zanatomy-fbx-inventory.json')
const coveragePath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-coverage.baseline.json')
const availabilityPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-geometry-availability.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const licensePath = path.join(assetDir, 'UPSTREAM-LICENSE.txt')
const acceptedComponentsPath = path.join(assetDir, 'component-nodes.json')

const sha256 = value => createHash('sha256').update(value).digest('hex')
const textSha256 = value => sha256(Buffer.from(value.toString('utf8').replaceAll('\r\n', '\n')))
const asArrayBuffer = buffer => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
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

const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'))
const mappingRaw = await fs.readFile(mappingPath, 'utf8')
const mapping = JSON.parse(mappingRaw)
const inventoryRaw = await fs.readFile(inventoryPath, 'utf8')
const inventory = JSON.parse(inventoryRaw)
const coverageRaw = await fs.readFile(coveragePath, 'utf8')
const coverage = JSON.parse(coverageRaw)
const availabilityRaw = await fs.readFile(availabilityPath, 'utf8')

const glb = await fs.readFile(glbPath)
check('glb bytes', glb.byteLength === manifest.runtime.bytes, `${glb.byteLength} vs ${manifest.runtime.bytes}`)
check('glb sha256', sha256(glb) === manifest.runtime.sha256, sha256(glb))

const source = await fs.readFile(sourcePath)
check('source fbx bytes', source.byteLength === manifest.source.bytes, `${source.byteLength} vs ${manifest.source.bytes}`)
check('source fbx sha256', sha256(source) === manifest.source.sha256, sha256(source))
check('license file', existsSync(licensePath), path.relative(repoRoot, licensePath))
check('source mapping sha256 in manifest', manifest.evidence.sourceMappingSha256 === textSha256(mappingRaw), manifest.evidence.sourceMappingSha256)
check('availability sha256 in manifest', manifest.evidence.availabilitySha256 === textSha256(availabilityRaw), manifest.evidence.availabilitySha256)
check('inventory sha256 in manifest', manifest.evidence.inventorySha256 === textSha256(inventoryRaw), manifest.evidence.inventorySha256)
check('coverage sha256 in manifest', manifest.evidence.coverageSha256 === textSha256(coverageRaw), manifest.evidence.coverageSha256)

const accepted = JSON.parse(await fs.readFile(acceptedComponentsPath, 'utf8'))
const acceptedSourceNodes = new Set(Object.values(accepted).flatMap(entry => entry.sourceNodes ?? []))
check('no accepted M2 source overlap', manifest.meshes.every(mesh => !mesh.sourceNodeNames.some(name => acceptedSourceNodes.has(name))),
  `${manifest.meshes.filter(mesh => mesh.sourceNodeNames.some(name => acceptedSourceNodes.has(name))).length} overlaps`)

const deliveredIds = new Set()
for (const file of [
  'head-neck-batch-1.manifest.json',
  'm3-head-neck-batch1.manifest.json',
  'm3-head-neck-batch2.manifest.json',
  'suboccipital-posterior-neck.manifest.json',
]) {
  const other = JSON.parse(await fs.readFile(path.join(assetDir, file), 'utf8'))
  for (const mesh of other.meshes ?? []) deliveredIds.add(mesh.structureId ?? mesh.id)
}
const duplicateIds = manifest.meshes.filter(mesh => deliveredIds.has(mesh.structureId)).map(mesh => mesh.structureId)
check('no duplicate delivered structure IDs', duplicateIds.length === 0, duplicateIds.join(', ') || 'none')

const gltf = await new GLTFLoader().parseAsync(asArrayBuffer(glb), '')
const exportedMeshes = new Map()
gltf.scene.traverse((object) => {
  if (object.isMesh) exportedMeshes.set(object.name, object)
})
check('exported mesh count', exportedMeshes.size === manifest.meshes.length, `${exportedMeshes.size} vs ${manifest.meshes.length}`)

const skeletonGltf = await new GLTFLoader().parseAsync(asArrayBuffer(await fs.readFile(skeletonPath)), '')
const skeletonBounds = meshWorldBounds(skeletonGltf.scene).expandByScalar(0.05)
const inventoryByNode = new Map(inventory.nodes.map(node => [node.name, node]))
const mappingById = new Map(mapping.targets.map(target => [target.id, target]))
const coverageById = new Map(coverage.entries.map(entry => [entry.id, entry]))
const requiredSet = new Set(coverage.incompleteIds)

let triangleTotal = 0
const triangleProblems = []
const nonFiniteProblems = []
const hashProblems = []
const boundsProblems = []
const lateralityProblems = []
const provenanceProblems = []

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
    if (![positions.getX(i), positions.getY(i), positions.getZ(i)].every(Number.isFinite)) nonFiniteProblems.push(entry.nodeName)
  }
  if (geometrySha256(mesh.geometry) !== entry.runtimeGeometrySha256) hashProblems.push(entry.nodeName)

  mesh.geometry.computeBoundingBox()
  const bounds = mesh.geometry.boundingBox
  if (!skeletonBounds.containsBox(bounds)) boundsProblems.push(entry.nodeName)
  const signedCenter = ((bounds.min.x + bounds.max.x) * 0.5) * (entry.laterality === 'left' ? 1 : -1)
  if (!(signedCenter > 0)) lateralityProblems.push(`${entry.nodeName}: signedCenterX=${signedCenter.toFixed(6)}`)

  const target = mappingById.get(entry.structureId)
  const coverageEntry = coverageById.get(entry.structureId)
  const expectedNames = target?.sourceNodes.map(part => part.name).sort()
  const expectedPaths = target?.sourceNodes.map(part => part.path).sort()
  const expectedTriangles = target?.sourceNodes.reduce((sum, part) => sum + part.triangles, 0)
  if (!target || !coverageEntry || coverageEntry.designation !== 'required' || !requiredSet.has(entry.structureId)
    || coverageEntry.laterality !== entry.laterality) {
    provenanceProblems.push(`${entry.structureId}: not a required incomplete target with matching laterality`)
  } else if (JSON.stringify(expectedNames) !== JSON.stringify([...entry.sourceNodeNames].sort())
    || JSON.stringify(expectedPaths) !== JSON.stringify([...entry.sourceNodePaths].sort())
    || expectedTriangles !== entry.triangles) {
    provenanceProblems.push(`${entry.structureId}: source mapping differs from manifest`)
  } else if (entry.sourceNodeNames.some(name => {
    const node = inventoryByNode.get(name)
    const part = target.sourceNodes.find(candidate => candidate.name === name)
    return !node || !part || node.nodePath !== part.path || node.triangles !== part.triangles
  })) {
    provenanceProblems.push(`${entry.structureId}: source node not verified in pinned inventory`)
  }
}

check('triangle total', triangleTotal === manifest.validation.expectedTriangles, `${triangleTotal} vs ${manifest.validation.expectedTriangles}`)
check('triangle counts per mesh', triangleProblems.length === 0, triangleProblems.join(', ') || 'none')
check('finite positions', nonFiniteProblems.length === 0, `${new Set(nonFiniteProblems).size} meshes`)
check('runtime geometry hashes', hashProblems.length === 0, hashProblems.join(', ') || 'none')
check('skeleton bounds containment', boundsProblems.length === 0, boundsProblems.join(', ') || 'none')
check('laterality by aligned centroid', lateralityProblems.length === 0, lateralityProblems.join(', ') || 'none')
check('required-target source provenance', provenanceProblems.length === 0, provenanceProblems.join(', ') || 'none')
check('manifest overlap field', manifest.validation.acceptedM2SourceOverlap.length === 0, `${manifest.validation.acceptedM2SourceOverlap.length}`)
check('manifest synthetic declaration', manifest.validation.syntheticGeometry === false && manifest.validation.arbitraryPartition === false, 'false/false')
check('declared whole-muscle part merge', manifest.validation.truePartMerge === 'frontalis + occipitalis = whole occipitofrontalis muscle bellies', manifest.validation.truePartMerge)
check('declared excluded epicranius parts', manifest.validation.excludedParts.includes('epicranial aponeurosis') && manifest.validation.excludedParts.includes('temporoparietalis'), manifest.validation.excludedParts)
check('declared terminology alias', manifest.validation.terminologyAlias.includes('levator nasolabialis -> levator labii superioris alaeque nasi'), manifest.validation.terminologyAlias)

const pass = checks.every(result => result.pass)
const report = {
  generatedBy: 'scripts/validate-head-neck-batch3.mjs',
  generatedAt: new Date().toISOString(),
  assetId: manifest.assetId,
  glbSha256: manifest.runtime.sha256,
  pass,
  checks,
  totals: {
    meshes: manifest.meshes.length,
    triangles: triangleTotal,
    failedChecks: checks.filter(result => !result.pass).length,
  },
  nonClaims: [
    'This validates geometry extraction, provenance, and deduplication only.',
    'It does not approve anatomy, lesson registration, runtime integration, or curriculum coverage.',
  ],
}
await fs.writeFile(path.join(repoRoot, 'docs', 'm3', 'head-neck-batch3-validation.json'), `${JSON.stringify(report, null, 2)}\n`)
const lines = [
  '# Head/neck Batch 3 geometry validation',
  '',
  `- Result: **${pass ? 'PASS' : 'FAIL'}**`,
  `- GLB: \`${manifest.runtime.url}\``,
  `- SHA-256: \`${manifest.runtime.sha256}\``,
  `- Meshes: ${manifest.meshes.length}; triangles: ${triangleTotal}`,
  '',
  '| Check | Result | Detail |',
  '|---|---|---|',
  ...checks.map(result => `| ${result.name} | ${result.pass ? 'PASS' : 'FAIL'} | ${result.detail || ''} |`),
  '',
  'This validates geometry extraction, provenance, and deduplication only. It does not approve anatomy, lesson registration, runtime integration, or curriculum coverage.',
  '',
]
await fs.writeFile(path.join(repoRoot, 'docs', 'm3', 'M3-BOT2-HEAD-NECK-BATCH3-VALIDATION.md'), lines.join('\n'))
console.log(`${pass ? 'PASS' : 'FAIL'} ${checks.length} checks; ${checks.filter(result => !result.pass).length} failed`)
if (!pass) process.exitCode = 1
