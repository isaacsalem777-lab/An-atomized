// Offline validator for Bot2 trunk Batch 1 geometry contribution.
// No browser, server, port, or viewer dependency.
//
// Usage:
//   M3_TRUNK_ZANATOMY_FBX=/path/to/MuscularSystem100.fbx node scripts/validate-trunk-batch1.mjs

import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const glbPath = path.join(assetDir, 'm3-trunk-batch1.glb')
const manifestPath = path.join(assetDir, 'm3-trunk-batch1.manifest.json')
const sourcePath = process.env.M3_TRUNK_ZANATOMY_FBX
  ?? path.join('D:', 'an-atomized-temp', 'tmp', 'opencode', 'MuscularSystem100.fbx')
const mappingPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'trunk-batch1-source-mapping.json')
const coveragePath = 'docs/m3/inventory/head-neck-coverage.json'
const extractionCommit = '41acc028a959eb1dddf823ff658492a813b64848'
const coverageOverride = process.env.M3_TRUNK_COVERAGE_SNAPSHOT
const outputDir = process.env.M3_TRUNK_VALIDATION_OUTPUT_DIR ?? path.join(repoRoot, 'docs', 'm3')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const acceptedComponentsPath = path.join(assetDir, 'component-nodes.json')
const licensePath = path.join(assetDir, 'UPSTREAM-LICENSE.txt')
const vectorTolerance = 5e-5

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

function vectorsClose(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== 3 || b.length !== 3) return false
  return a.every((value, index) => Number.isFinite(value) && Number.isFinite(b[index]) && Math.abs(value - b[index]) <= vectorTolerance)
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

const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'))
const mappingRaw = await fs.readFile(mappingPath, 'utf8')
const mapping = JSON.parse(mappingRaw)
const currentCoverageRaw = await fs.readFile(path.join(repoRoot, coveragePath), 'utf8')
let coverageSource = coverageOverride ?? coveragePath
let coverageRaw = coverageOverride ? await fs.readFile(coverageOverride, 'utf8') : currentCoverageRaw
if (!coverageOverride && textSha256(coverageRaw) !== manifest.evidence.coverageSha256) {
  coverageSource = extractionCommit + ':' + coveragePath
  try {
    coverageRaw = execFileSync('git', ['show', coverageSource], { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (error) {
    throw new Error(`Pinned extraction inventory unavailable at ${coverageSource}. Set M3_TRUNK_COVERAGE_SNAPSHOT to that file.`, { cause: error })
  }
}
const integratedCoverageIds = new Set([coverageRaw, currentCoverageRaw].flatMap(raw =>
  JSON.parse(raw).entries.filter(entry => entry.status === 'complete' || entry.integrated === true).map(entry => entry.id),
))

const glb = await fs.readFile(glbPath)
check('glb bytes', glb.byteLength === manifest.runtime.bytes, `${glb.byteLength} vs ${manifest.runtime.bytes}`)
check('glb sha256', sha256(glb) === manifest.runtime.sha256, sha256(glb))

const source = await fs.readFile(sourcePath)
check('source fbx bytes', source.byteLength === manifest.source.bytes, `${source.byteLength} vs ${manifest.source.bytes}`)
check('source fbx sha256', sha256(source) === manifest.source.sha256, sha256(source))
check('source license sha256', textSha256(await fs.readFile(licensePath)) === manifest.source.licenseFileSha256, manifest.source.licenseFileSha256)
check('license file', existsSync(path.join(assetDir, manifest.source.licenseFile)), manifest.source.licenseFile)
check('source mapping sha256 in manifest', manifest.evidence.sourceMappingSha256 === textSha256(mappingRaw), manifest.evidence.sourceMappingSha256)
const coverageSha = textSha256(coverageRaw)
check('coverage sha256 in manifest', manifest.evidence.coverageSha256 === coverageSha,
  `${coverageSource} has ${coverageSha}; expected ${manifest.evidence.coverageSha256}`)
check('evidence commit', manifest.sourceEvidence.commit === '81e3394e3a4d8936f9f4f00ec3788b80c3789d1a', manifest.sourceEvidence.commit)

const accepted = JSON.parse(await fs.readFile(acceptedComponentsPath, 'utf8'))
const acceptedSourceNodes = new Set(Object.values(accepted).flatMap(entry => entry.sourceNodes ?? []))
check('no accepted M2 source overlap', manifest.meshes.every(mesh => !mesh.overlapsAcceptedM2Source && mesh.sourceNodes.every(n => !acceptedSourceNodes.has(n.name))),
  `${manifest.meshes.filter(mesh => mesh.overlapsAcceptedM2Source).length} overlaps`)

const deliveredIds = new Set()
for (const file of (await fs.readdir(assetDir)).filter(name => name.endsWith('.manifest.json') && name !== 'm3-trunk-batch1.manifest.json')) {
  const other = JSON.parse(await fs.readFile(path.join(assetDir, file), 'utf8'))
  for (const mesh of other.meshes ?? []) deliveredIds.add(mesh.structureId ?? mesh.id)
}
const duplicateIds = manifest.meshes.filter(mesh => deliveredIds.has(mesh.structureId)).map(mesh => mesh.structureId)
check('no duplicate delivered structure IDs', duplicateIds.length === 0, duplicateIds.join(', ') || 'none')

const sourceScene = parseFbx(source)
sourceScene.updateMatrixWorld(true)
const sourceMeshesByName = new Map()
const sourceMeshesByPath = new Map()
sourceScene.traverse((object) => {
  if (!object.isMesh) return
  if (!sourceMeshesByName.has(object.name)) sourceMeshesByName.set(object.name, object)
  const p = sourcePathWithin(object, sourceScene)
  const list = sourceMeshesByPath.get(p) ?? []
  list.push(object)
  sourceMeshesByPath.set(p, list)
})
const sourceMeshProblems = []
const sourceHashProblems = []
for (const entry of manifest.meshes) {
  for (const src of entry.sourceNodes) {
    const exact = sourceMeshesByPath.get(src.nodePath) ?? []
    const mesh = exact.length === 1 ? exact[0] : sourceMeshesByName.get(src.name)
    const triangles = mesh ? (mesh.geometry.getIndex()?.count ?? mesh.geometry.getAttribute('position').count) / 3 : -1
    if (!mesh || triangles !== src.triangles) sourceMeshProblems.push(`${src.name}: ${triangles}`)
    if (mesh) {
      const sourceGeometry = mesh.geometry.clone()
      sourceGeometry.applyMatrix4(mesh.matrixWorld)
      if (geometrySha256(sourceGeometry) !== src.sourceGeometrySha256) sourceHashProblems.push(src.name)
    }
  }
}
check('source FBX node triangles', sourceMeshProblems.length === 0, sourceMeshProblems.join(', ') || 'none')
check('source geometry hashes', sourceHashProblems.length === 0, sourceHashProblems.join(', ') || 'none')

const gltf = await new GLTFLoader().parseAsync(asArrayBuffer(glb), '')
const exportedMeshes = new Map()
gltf.scene.traverse((object) => { if (object.isMesh) exportedMeshes.set(object.name, object) })
check('exported mesh count', exportedMeshes.size === manifest.meshes.length, `${exportedMeshes.size} vs ${manifest.meshes.length}`)

const sourceBounds = meshWorldBounds(sourceScene)
const skeletonGltf = await new GLTFLoader().parseAsync(asArrayBuffer(await fs.readFile(skeletonPath)), '')
const rawSkeletonBounds = meshWorldBounds(skeletonGltf.scene)
const skeletonBounds = rawSkeletonBounds.clone().expandByScalar(0.05)
const expectedScale = rawSkeletonBounds.getSize(new THREE.Vector3()).y / sourceBounds.getSize(new THREE.Vector3()).y
const sourceCenter = sourceBounds.getCenter(new THREE.Vector3())
const targetCenter = rawSkeletonBounds.getCenter(new THREE.Vector3())
const expectedTranslation = new THREE.Vector3().subVectors(targetCenter, sourceCenter.clone().multiplyScalar(expectedScale))
const alignment = manifest.alignment
const transformProblems = []
if (Math.abs(alignment.scale - expectedScale) > 1e-10) transformProblems.push(`scale ${alignment.scale} vs ${expectedScale}`)
if (!vectorsClose(alignment.sourceCenter, sourceCenter.toArray())) transformProblems.push('sourceCenter')
if (!vectorsClose(alignment.targetCenter, targetCenter.toArray())) transformProblems.push('targetCenter')
if (!vectorsClose(alignment.translation, expectedTranslation.toArray())) transformProblems.push('translation')
if (alignment.orientation !== 'source +Y up/+Z anterior maps to target +Y up/+Z anterior; no axis swap or rotation') transformProblems.push('orientation')
if (!Array.isArray(alignment.matrixRowMajor) || alignment.matrixRowMajor.length !== 4) transformProblems.push('matrix')
check('transform documentation', transformProblems.length === 0, transformProblems.join(', ') || 'scale/translation/axes verified')

const mappingById = new Map(mapping.targets.map(target => [target.id, target]))

let triangleTotal = 0
const triangleProblems = []
const nonFiniteProblems = []
const hashProblems = []
const boundsProblems = []
const lateralityProblems = []
const provenanceProblems = []

for (const entry of manifest.meshes) {
  const mesh = exportedMeshes.get(entry.nodeName)
  if (!mesh) { triangleProblems.push(`${entry.nodeName}: missing mesh`); continue }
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
  if (!target) provenanceProblems.push(`${entry.structureId}: missing mapping target`)
  else if (target.sourceNodes.length !== entry.sourceNodes.length) provenanceProblems.push(`${entry.structureId}: source node count mismatch`)
  else {
    for (let i = 0; i < target.sourceNodes.length; i += 1) {
      const t = target.sourceNodes[i]
      const s = entry.sourceNodes[i]
      if (t.name !== s.name || t.nodePath !== s.nodePath || t.triangles !== s.triangles) provenanceProblems.push(`${entry.structureId}: source node mismatch ${s.name}`)
    }
  }
  if (integratedCoverageIds.has(entry.structureId)) provenanceProblems.push(`${entry.structureId}: already integrated in coverage inventory`)
}

check('triangle total', triangleTotal === manifest.validation.triangleTotal, `${triangleTotal} vs ${manifest.validation.triangleTotal}`)
check('triangle counts per mesh', triangleProblems.length === 0, triangleProblems.join(', ') || 'none')
check('finite positions', nonFiniteProblems.length === 0, `${new Set(nonFiniteProblems).size} meshes`)
check('runtime geometry hashes', hashProblems.length === 0, hashProblems.join(', ') || 'none')
check('skeleton bounds containment', boundsProblems.length === 0, boundsProblems.join(', ') || 'none')
check('laterality by aligned centroid', lateralityProblems.length === 0, lateralityProblems.join(', ') || 'none')
check('required-target source provenance', provenanceProblems.length === 0, provenanceProblems.join(', ') || 'none')
check('review gates declared', manifest.reviewGates?.status === 'pending-independent-review'
  && manifest.reviewGates?.placementAndSelectionOwner === 'SIX-SIDED-PRISM'
  && manifest.reviewGates?.integrationOwner === 'SOVERIGNSPUNISHMENT (Bot10)', manifest.reviewGates?.status ?? 'missing')
check('manifest overlap field', manifest.validation.acceptedM2SourceOverlap.length === 0, `${manifest.validation.acceptedM2SourceOverlap.length}`)
check('manifest source declarations', manifest.validation.syntheticSubstitute === false
  && manifest.validation.authoredWholeNodeSource === true
  && manifest.validation.arbitraryPartition === false
  && manifest.validation.mirroredSubstitute === false,
  `syntheticSubstitute=${manifest.validation.syntheticSubstitute}, authoredWholeNodeSource=${manifest.validation.authoredWholeNodeSource}, arbitraryPartition=${manifest.validation.arbitraryPartition}, mirroredSubstitute=${manifest.validation.mirroredSubstitute}`)

const pass = checks.every(result => result.pass)
const report = {
  generatedBy: 'scripts/validate-trunk-batch1.mjs',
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
    'This validates geometry extraction, licensing evidence, provenance, transform reproducibility, deduplication, and side checks only.',
    'It does not establish anatomical attachment correctness, nomenclature acceptance, lesson registration, runtime integration, or curriculum coverage.',
    'Independent anatomy/placement/selection verification remains pending with SIX-SIDED-PRISM and integration remains gated by SOVERIGNSPUNISHMENT (Bot10).',
  ],
}
await fs.mkdir(outputDir, { recursive: true })
await fs.writeFile(path.join(outputDir, 'trunk-batch1-validation.json'), `${JSON.stringify(report, null, 2)}\n`)
const lines = [
  '# Trunk Batch 1 geometry validation',
  '',
  `- Result: **${pass ? 'PASS' : 'FAIL'}**`,
  `- GLB: \`${manifest.runtime.path}\``,
  `- SHA-256: \`${manifest.runtime.sha256}\``,
  `- Meshes: ${manifest.meshes.length}; triangles: ${triangleTotal}`,
  '- Status: **geometry candidate; independent anatomy/placement/selection gates pending**',
  '',
  '| Check | Result | Detail |',
  '|---|---|---|',
  ...checks.map(result => `| ${result.name} | ${result.pass ? 'PASS' : 'FAIL'} | ${result.detail || ''} |`),
  '',
  ...report.nonClaims.map(c => `- ${c}`),
  '',
]
await fs.writeFile(path.join(outputDir, 'TRUNK-BATCH1-VALIDATION.md'), `${lines.join('\n')}`)
console.log(JSON.stringify({ pass, failed: report.totals.failedChecks, triangles: triangleTotal, meshes: manifest.meshes.length }))
if (!pass) process.exitCode = 1
