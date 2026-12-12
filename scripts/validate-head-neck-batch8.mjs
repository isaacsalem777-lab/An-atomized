// Offline validator for the Bot2 head/neck Batch 8 transversus menti technical-inspection contribution.
// No browser, server, port, or viewer dependency.
//
// Usage: node scripts/validate-head-neck-batch8.mjs

import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const glbPath = path.join(assetDir, 'm3-head-neck-batch8.glb')
const manifestPath = path.join(assetDir, 'm3-head-neck-batch8.manifest.json')
const sourcePath = process.env.M3_HEAD_NECK_LUCGRN3_GLB
  ?? path.join('D:', 'an-atomized-worktrees', '.external-cache', 'm3-hn-bot2', 'lucgrn3', 'muscles.glb')
const evidenceDir = process.env.M3_HEAD_NECK_LUCGRN3_EVIDENCE_DIR
  ?? path.join(os.tmpdir(), 'opencode', 'lucgrn3-anatomy')
const mappingPath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-batch8-transversus-menti-source-mapping.json')
// Frozen Bot2 geometry-evidence coverage. The live curriculum inventory is
// regenerated after Bot10 runtime registration; validators must stay pinned to
// the inventory hash declared in the committed geometry manifests.
const coveragePath = path.join(repoRoot, 'docs', 'm3', 'inventory', 'head-neck-coverage.geometry-candidate.json')
const skeletonPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')
const acceptedComponentsPath = path.join(assetDir, 'component-nodes.json')
const integrationOrderPath = path.join(repoRoot, 'docs', 'm3', 'M3-BOT2-TRANSVERSUS-MENTI-INTEGRATION-ORDER.md')

const endpointFraction = 0.15
const endpointMethod = 'mean of vertices within 15% of the mesh X range; lower X = left depressor anguli oris side, upper X = right depressor anguli oris side'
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

function endpointMeansX(geometry) {
  const positions = geometry.getAttribute('position')
  if (!positions) throw new Error('Geometry has no position attribute')
  let minX = Infinity
  let maxX = -Infinity
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i)
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
  }
  const span = maxX - minX
  if (!(span > 0)) throw new Error('Cannot measure endpoints: zero X extent')
  const lowerCut = minX + span * endpointFraction
  const upperCut = maxX - span * endpointFraction
  const lower = { count: 0, sum: new THREE.Vector3() }
  const upper = { count: 0, sum: new THREE.Vector3() }
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i)
    const point = new THREE.Vector3(x, positions.getY(i), positions.getZ(i))
    if (x <= lowerCut) {
      lower.count += 1
      lower.sum.add(point)
    }
    if (x >= upperCut) {
      upper.count += 1
      upper.sum.add(point)
    }
  }
  if (!lower.count || !upper.count) throw new Error('Cannot measure endpoints: empty endpoint slice')
  return {
    method: endpointMethod,
    fraction: endpointFraction,
    axis: 'X',
    xRange: [minX, maxX],
    cuts: [lowerCut, upperCut],
    crossesMidline: minX < 0 && maxX > 0,
    leftVertexCount: lower.count,
    rightVertexCount: upper.count,
    left: lower.sum.divideScalar(lower.count).toArray(),
    right: upper.sum.divideScalar(upper.count).toArray(),
  }
}

function vectorsClose(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== 3 || b.length !== 3) return false
  return a.every((value, index) => Number.isFinite(value) && Number.isFinite(b[index]) && Math.abs(value - b[index]) <= vectorTolerance)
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

const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'))
const mappingRaw = await fs.readFile(mappingPath, 'utf8')
const mapping = JSON.parse(mappingRaw)
const coverageRaw = await fs.readFile(coveragePath, 'utf8')
const coverage = JSON.parse(coverageRaw)
const indexRaw = await fs.readFile(path.join(evidenceDir, 'index.json'), 'utf8')
const creditsRaw = await fs.readFile(path.join(evidenceDir, 'credits.json'), 'utf8')
const licenseRaw = await fs.readFile(path.join(evidenceDir, 'LICENSE'), 'utf8')
const index = JSON.parse(indexRaw)
const credits = JSON.parse(creditsRaw)

const glb = await fs.readFile(glbPath)
check('glb bytes', glb.byteLength === manifest.runtime.bytes, `${glb.byteLength} vs ${manifest.runtime.bytes}`)
check('glb sha256', sha256(glb) === manifest.runtime.sha256, sha256(glb))

const source = await fs.readFile(sourcePath)
check('source glb bytes', source.byteLength === manifest.source.bytes, `${source.byteLength} vs ${manifest.source.bytes}`)
check('source glb sha256', sha256(source) === manifest.source.sha256, sha256(source))
check('source index sha256', textSha256(indexRaw) === manifest.source.indexSha256, manifest.source.indexSha256)
check('source credits sha256', textSha256(creditsRaw) === manifest.source.creditsSha256, manifest.source.creditsSha256)
check('source license sha256', textSha256(licenseRaw) === manifest.source.licenseSha256, manifest.source.licenseSha256)
check('source license declaration', credits.licence === 'CC BY-SA 4.0', credits.licence)
check('license file', existsSync(path.join(assetDir, manifest.licenseFile)), manifest.licenseFile)
check('credits file', existsSync(path.join(assetDir, manifest.creditsFile)), manifest.creditsFile)
check('source mapping sha256 in manifest', manifest.evidence.sourceMappingSha256 === textSha256(mappingRaw), manifest.evidence.sourceMappingSha256)
check('coverage sha256 in manifest', manifest.evidence.coverageSha256 === textSha256(coverageRaw), manifest.evidence.coverageSha256)
check('license file sha256 in manifest', manifest.evidence.licenseFileSha256 === textSha256(await fs.readFile(path.join(assetDir, manifest.licenseFile))), manifest.evidence.licenseFileSha256)
check('credits file sha256 in manifest', manifest.evidence.creditsFileSha256 === textSha256(await fs.readFile(path.join(assetDir, manifest.creditsFile))), manifest.evidence.creditsFileSha256)

const requiredSet = new Set(coverage.incompleteIds)
const decision = manifest.classificationEvidence
const mappingDecision = mapping.classificationEvidence
check('classification evidence fields', decision?.owner === mappingDecision?.owner
  && decision?.decisionCommit === mappingDecision?.decisionCommit
  && decision?.canonicalId === mappingDecision?.canonicalId
  && Array.isArray(decision?.retiredRequiredIds)
  && decision.retiredRequiredIds.length === mappingDecision.retiredRequiredIds.length,
  `${decision?.canonicalId ?? 'missing'} / ${decision?.decisionCommit ?? 'missing'}`)
check('canonical ID is not in current coverage', !!decision?.canonicalId && !requiredSet.has(decision.canonicalId), decision?.canonicalId ?? 'missing')
check('retired IDs remain current incomplete targets', Array.isArray(decision?.retiredRequiredIds)
  && decision.retiredRequiredIds.length === 2
  && decision.retiredRequiredIds.every(id => requiredSet.has(id)),
  (decision?.retiredRequiredIds ?? []).join(', '))
check('denominator effect recorded', decision?.denominatorEffectAt7b1228f?.before === 219
  && decision?.denominatorEffectAt7b1228f?.after === 218
  && decision?.denominatorEffectAt7b1228f?.delta === -1,
  JSON.stringify(decision?.denominatorEffectAt7b1228f ?? {}))
check('conditional integration order present', existsSync(integrationOrderPath), path.relative(repoRoot, integrationOrderPath))

const accepted = JSON.parse(await fs.readFile(acceptedComponentsPath, 'utf8'))
const acceptedSourceNodes = new Set(Object.values(accepted).flatMap(entry => entry.sourceNodes ?? []))
check('no accepted M2 source overlap', manifest.meshes.every(mesh => !acceptedSourceNodes.has(mesh.sourceNodeName) && !acceptedSourceNodes.has(mesh.sourceLoaderNodeName)),
  `${manifest.meshes.filter(mesh => acceptedSourceNodes.has(mesh.sourceNodeName) || acceptedSourceNodes.has(mesh.sourceLoaderNodeName)).length} overlaps`)

const deliveredIds = new Set()
for (const file of [
  'head-neck-batch-1.manifest.json',
  'm3-head-neck-batch1.manifest.json',
  'm3-head-neck-batch2.manifest.json',
  'm3-head-neck-batch3.manifest.json',
  'm3-head-neck-batch4.manifest.json',
  'm3-head-neck-batch5.manifest.json',
  'm3-head-neck-batch6.manifest.json',
  'm3-head-neck-batch7.manifest.json',
  'suboccipital-posterior-neck.manifest.json',
]) {
  const other = JSON.parse(await fs.readFile(path.join(assetDir, file), 'utf8'))
  for (const mesh of other.meshes ?? []) deliveredIds.add(mesh.structureId ?? mesh.id)
}
const duplicateIds = manifest.meshes.filter(mesh => deliveredIds.has(mesh.structureId)).map(mesh => mesh.structureId)
check('no duplicate delivered structure IDs', duplicateIds.length === 0, duplicateIds.join(', ') || 'none')

const sourceGltf = await parseWithMeshopt(source)
const sourceMeshes = new Map()
sourceGltf.scene.traverse((object) => {
  if (object.isMesh && !sourceMeshes.has(object.name)) sourceMeshes.set(object.name, object)
})
const sourceMeshProblems = []
const sourceHashProblems = []
for (const entry of manifest.meshes) {
  const mesh = sourceMeshes.get(entry.sourceLoaderNodeName)
  const triangles = mesh ? (mesh.geometry.getIndex()?.count ?? mesh.geometry.getAttribute('position').count) / 3 : -1
  if (!mesh || triangles !== entry.triangles) sourceMeshProblems.push(`${entry.sourceLoaderNodeName}: ${triangles}`)
  if (mesh) {
    const sourceGeometry = mesh.geometry.clone()
    sourceGeometry.applyMatrix4(mesh.matrixWorld)
    if (geometrySha256(sourceGeometry) !== entry.sourceGeometrySha256) sourceHashProblems.push(entry.sourceLoaderNodeName)
  }
}
check('source GLB node triangles', sourceMeshProblems.length === 0, sourceMeshProblems.join(', ') || 'none')
check('source geometry hashes', sourceHashProblems.length === 0, sourceHashProblems.join(', ') || 'none')
const sourceBounds = meshWorldBounds(sourceGltf.scene)

const gltf = await new GLTFLoader().parseAsync(asArrayBuffer(glb), '')
const exportedMeshes = new Map()
gltf.scene.traverse((object) => {
  if (object.isMesh) exportedMeshes.set(object.name, object)
})
check('exported mesh count', exportedMeshes.size === manifest.meshes.length && manifest.meshes.length === 1,
  `${exportedMeshes.size} vs ${manifest.meshes.length}`)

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

let triangleTotal = 0
const triangleProblems = []
const nonFiniteProblems = []
const hashProblems = []
const boundsProblems = []
const midlineProblems = []
const provenanceProblems = []
const landmarkProblems = []
const recomputedLandmarks = new Map()
const mappingById = new Map(mapping.targets.map(target => [target.id, target]))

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
  if (!(bounds.min.x < 0 && bounds.max.x > 0)) midlineProblems.push(`${entry.nodeName}: bounds do not cross midline`)
  if (Math.abs((bounds.min.x + bounds.max.x) / 2) > 0.003) midlineProblems.push(`${entry.nodeName}: centerX=${(bounds.min.x + bounds.max.x) / 2}`)

  const target = mappingById.get(entry.structureId)
  const part = target?.sourceNode
  const indexEntry = part ? index.nodes[part.indexName] : null
  const creditEntry = part ? credits.nodes[part.indexName] : null
  if (!target || entry.structureId !== decision.canonicalId || entry.laterality !== 'unpaired'
    || coverage.incompleteIds.includes(entry.structureId)) {
    provenanceProblems.push(`${entry.structureId}: canonical unpaired target mismatch`)
  } else if (!part || part.indexName !== entry.sourceNodeName || part.loaderName !== entry.sourceLoaderNodeName
    || part.triangles !== entry.triangles) {
    provenanceProblems.push(`${entry.structureId}: source mapping differs from manifest`)
  } else if (!indexEntry || indexEntry.ta2 !== entry.sourceTa2 || indexEntry.tris !== entry.triangles) {
    provenanceProblems.push(`${entry.structureId}: source index mismatch`)
  } else if (!creditEntry || JSON.stringify(creditEntry) !== JSON.stringify(entry.sourceCredit)) {
    provenanceProblems.push(`${entry.structureId}: source credit mismatch`)
  }

  const measured = endpointMeansX(mesh.geometry)
  recomputedLandmarks.set(entry.structureId, measured)
  const recorded = entry.runtimeAttachmentLandmarks
  if (!recorded || recorded.method !== endpointMethod || recorded.fraction !== endpointFraction || recorded.axis !== 'X'
    || recorded.crossesMidline !== measured.crossesMidline
    || !vectorsClose(recorded.left, measured.left) || !vectorsClose(recorded.right, measured.right)
    || recorded.leftVertexCount !== measured.leftVertexCount || recorded.rightVertexCount !== measured.rightVertexCount) {
    landmarkProblems.push(`${entry.nodeName}: runtime endpoint mismatch`)
  }
  if (!(measured.left[0] < measured.right[0])) landmarkProblems.push(`${entry.nodeName}: left endpoint is not lower X`)
  if (!entry.sourceAttachmentLandmarks || entry.sourceAttachmentLandmarks.method !== endpointMethod
    || entry.sourceAttachmentLandmarks.crossesMidline !== true
    || !Array.isArray(entry.sourceAttachmentLandmarks.left) || !Array.isArray(entry.sourceAttachmentLandmarks.right)) {
    landmarkProblems.push(`${entry.nodeName}: missing source endpoint declaration`)
  }
}

check('triangle total', triangleTotal === manifest.validation.expectedTriangles, `${triangleTotal} vs ${manifest.validation.expectedTriangles}`)
check('triangle counts per mesh', triangleProblems.length === 0, triangleProblems.join(', ') || 'none')
check('finite positions', nonFiniteProblems.length === 0, `${new Set(nonFiniteProblems).size} meshes`)
check('runtime geometry hashes', hashProblems.length === 0, hashProblems.join(', ') || 'none')
check('skeleton bounds containment', boundsProblems.length === 0, boundsProblems.join(', ') || 'none')
check('continuous unpaired midline node', midlineProblems.length === 0, midlineProblems.join(', ') || 'midline span and center verified')
check('required-target source provenance', provenanceProblems.length === 0, provenanceProblems.join(', ') || 'none')
check('registered continuity landmarks', landmarkProblems.length === 0, landmarkProblems.join(', ') || 'none')
check('technical inspection handoff declared', manifest.technicalInspection?.owner === 'SOVERIGNSPUNISHMENT (Bot10)'
  && manifest.technicalInspection?.status === 'pending-owner-inventory-reconciliation'
  && manifest.technicalInspection?.method === endpointMethod, manifest.technicalInspection?.status ?? 'missing')
check('manifest overlap field', manifest.validation.acceptedM2SourceOverlap.length === 0, `${manifest.validation.acceptedM2SourceOverlap.length}`)
check('manifest source declarations', manifest.validation.syntheticSubstitute === false
  && manifest.validation.authoredWholeNodeSource === true
  && manifest.validation.arbitraryPartition === false
  && manifest.validation.mirroredSubstitute === false,
  `syntheticSubstitute=${manifest.validation.syntheticSubstitute}, authoredWholeNodeSource=${manifest.validation.authoredWholeNodeSource}, arbitraryPartition=${manifest.validation.arbitraryPartition}, mirroredSubstitute=${manifest.validation.mirroredSubstitute}`)
check('manifest source node count', manifest.validation.sourceNodeCount === manifest.meshes.length, `${manifest.validation.sourceNodeCount} vs ${manifest.meshes.length}`)

const pass = checks.every(result => result.pass)
const report = {
  generatedBy: 'scripts/validate-head-neck-batch8.mjs',
  generatedAt: new Date().toISOString(),
  assetId: manifest.assetId,
  glbSha256: manifest.runtime.sha256,
  pass,
  checks,
  landmarks: Object.fromEntries(recomputedLandmarks),
  totals: {
    meshes: manifest.meshes.length,
    triangles: triangleTotal,
    failedChecks: checks.filter(result => !result.pass).length,
  },
  nonClaims: [
    'This validates geometry extraction, licensing evidence, provenance, registered endpoint reproducibility, midline continuity, and deduplication only.',
    'It does not register transversus menti as a completed runtime identity, approve lesson registration, change coverage, or perform Bot10 inventory reconciliation.',
    'The anatomical classification is inherited from CYBERPSYCO ACOLYTE with AXIOM coordination; Bot2 did not re-adjudicate it from the mesh.',
  ],
}
await fs.writeFile(path.join(repoRoot, 'docs', 'm3', 'head-neck-batch8-validation.json'), `${JSON.stringify(report, null, 2)}\n`)
const lines = [
  '# Head/neck Batch 8 transversus menti technical-inspection validation',
  '',
  `- Result: **${pass ? 'PASS' : 'FAIL'}**`,
  `- GLB: \`${manifest.runtime.url}\``,
  `- SHA-256: \`${manifest.runtime.sha256}\``,
  `- Meshes: ${manifest.meshes.length}; triangles: ${triangleTotal}`,
  '- Runtime identity status: **technical inspection only; Bot10 inventory reconciliation pending**',
  '',
  '| Check | Result | Detail |',
  '|---|---|---|',
  ...checks.map(result => `| ${result.name} | ${result.pass ? 'PASS' : 'FAIL'} | ${result.detail || ''} |`),
  '',
  '## Registered continuity endpoints',
  '',
  '| Structure | Left-side endpoint | Right-side endpoint |',
  '|---|---|---|',
  ...manifest.meshes.map((mesh) => {
    const landmark = recomputedLandmarks.get(mesh.structureId)
    return `| \`${mesh.structureId}\` | ${landmark ? JSON.stringify(landmark.left) : 'n/a'} | ${landmark ? JSON.stringify(landmark.right) : 'n/a'} |`
  }),
  '',
  'This validates geometry extraction, licensing evidence, provenance, registered endpoint reproducibility, midline continuity, and deduplication only. It does not register transversus menti as a completed runtime identity, approve lesson registration, change coverage, or perform Bot10 inventory reconciliation.',
  '',
]
await fs.writeFile(path.join(repoRoot, 'docs', 'm3', 'M3-BOT2-HEAD-NECK-BATCH8-VALIDATION.md'), lines.join('\n'))
console.log(`${pass ? 'PASS' : 'FAIL'} ${checks.length} checks; ${checks.filter(result => !result.pass).length} failed`)
if (!pass) process.exitCode = 1
