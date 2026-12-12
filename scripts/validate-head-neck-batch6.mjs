// Offline validator for the Bot2 head/neck Batch 6 BP3D contribution.
// No browser, server, port, or viewer dependency.
//
// Usage: node scripts/validate-head-neck-batch6.mjs

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public/assets/anatomy/muscular')
const cache = 'checkout/-bp3d-cache'
const objDir = path.join(cache, 'isa', 'isa_BP3D_4.0_obj_99')
const glbPath = path.join(assetDir, 'm3-head-neck-batch6.glb')
const manifestPath = path.join(assetDir, 'm3-head-neck-batch6.manifest.json')
const analysisPath = path.join(repoRoot, 'docs/m3/inventory/bp3d-unmatched-analysis.json')
const coveragePath = path.join(repoRoot, 'docs/m3/inventory/head-neck-coverage.baseline.json')
const skeletonPath = path.join(repoRoot, 'public/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb')

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const textSha256 = (value) => sha256(value.toString('utf8').replaceAll('\r\n', '\n'))
const asArrayBuffer = (buffer) => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
const checks = []
const check = (name, pass, detail) => checks.push({ name, pass: Boolean(pass), detail })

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
  const bounds = new Box3()
  root.traverse((object) => {
    if (!object.isMesh) return
    if (!object.geometry.boundingBox) object.geometry.computeBoundingBox()
    if (object.geometry.boundingBox) bounds.union(object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld))
  })
  return bounds
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const analysisRaw = readFileSync(analysisPath, 'utf8')
const analysis = JSON.parse(analysisRaw)
const coverage = JSON.parse(readFileSync(coveragePath, 'utf8'))
const requiredSet = new Set(coverage.incompleteIds)
const coverageById = new Map(coverage.entries.map((entry) => [entry.id, entry]))
const glb = readFileSync(glbPath)

check('glb bytes', glb.byteLength === manifest.runtime.bytes, `${glb.byteLength} vs ${manifest.runtime.bytes}`)
check('glb sha256', sha256(glb) === manifest.runtime.sha256, sha256(glb))
check('analysis evidence hash', textSha256(analysisRaw) === manifest.evidence.analysisSha256, manifest.evidence.analysisSha256)
check('analysis alignment scale', Math.abs(analysis.alignment.scale - manifest.alignment.scale) < 1e-9, `${analysis.alignment.scale} vs ${manifest.alignment.scale}`)

const ontologyProblems = Object.entries(manifest.evidence.ontologySha256)
  .filter(([file, hash]) => textSha256(readFileSync(path.join(cache, file))) !== hash)
  .map(([file]) => file)
check('ontology table hashes', ontologyProblems.length === 0, ontologyProblems.join(', ') || 'none')

const licenseNoticePath = path.join(assetDir, manifest.licenseNoticeFile)
check('license notice file', existsSync(licenseNoticePath), manifest.licenseNoticeFile)
check('license notice hash', existsSync(licenseNoticePath) && textSha256(readFileSync(licenseNoticePath)) === manifest.evidence.licenseNoticeSha256, manifest.evidence.licenseNoticeSha256)
check('license declaration', manifest.license === 'CC BY 4.0' && manifest.licenseUrl === 'https://creativecommons.org/licenses/by/4.0/', manifest.license)
check('reuse existing cache only', manifest.source.noDuplicateDownload === true && manifest.source.noDuplicateExtraction === true, `${manifest.source.noDuplicateDownload}/${manifest.source.noDuplicateExtraction}`)

const verifiedIds = new Set([...analysis.results, ...analysis.extraRequiredResults]
  .filter((result) => result.status === 'bp3d-mesh-verified')
  .map((result) => result.id))
const undeclared = manifest.meshes.map((mesh) => mesh.structureId).filter((id) => !verifiedIds.has(id))
check('all meshes independently mesh-verified', undeclared.length === 0, undeclared.join(', ') || 'none')

const deliveredIds = new Set()
for (const file of [
  'head-neck-batch-1.manifest.json',
  'm3-head-neck-batch1.manifest.json',
  'm3-head-neck-batch2.manifest.json',
  'm3-head-neck-batch3.manifest.json',
  'm3-head-neck-batch4.manifest.json',
  'm3-head-neck-batch5.manifest.json',
  'bp3d-palate-pharynx.manifest.json',
  'suboccipital-posterior-neck.manifest.json',
]) {
  const manifestFile = path.join(assetDir, file)
  if (!existsSync(manifestFile)) continue
  for (const mesh of JSON.parse(readFileSync(manifestFile, 'utf8')).meshes ?? []) deliveredIds.add(mesh.structureId ?? mesh.id)
}
const duplicateIds = manifest.meshes.map((mesh) => mesh.structureId).filter((id) => deliveredIds.has(id))
check('no duplicate delivered structure IDs', duplicateIds.length === 0, duplicateIds.join(', ') || 'none')

const sourceProblems = manifest.meshes.flatMap((mesh) => mesh.sourceObjs.map((source) => {
  const file = path.join(objDir, source.obj)
  if (!existsSync(file)) return `${source.obj}: missing`
  return sha256(readFileSync(file)) === source.sha256 ? null : `${source.obj}: hash mismatch`
})).filter(Boolean)
check('source OBJ hashes', sourceProblems.length === 0, sourceProblems.join(', ') || 'none')

const gltf = await new Promise((resolve, reject) => {
  new GLTFLoader().parse(asArrayBuffer(glb), '', resolve, reject)
})
const exportedMeshes = new Map()
gltf.scene.traverse((object) => { if (object.isMesh) exportedMeshes.set(object.name, object) })
check('exported mesh count', exportedMeshes.size === manifest.meshes.length, `${exportedMeshes.size} vs ${manifest.meshes.length}`)

const skeletonGltf = await new Promise((resolve, reject) => {
  new GLTFLoader().parse(asArrayBuffer(readFileSync(skeletonPath)), '', resolve, reject)
})
const skeletonBounds = meshWorldBounds(skeletonGltf.scene).expandByScalar(0.02)
const headMinY = skeletonBounds.min.y + (skeletonBounds.max.y - skeletonBounds.min.y) * 0.7

let triangleTotal = 0
const triangleProblems = []
const hashProblems = []
const finiteProblems = []
const boundsProblems = []
const lateralityProblems = []
const provenanceProblems = []

for (const entry of manifest.meshes) {
  const mesh = exportedMeshes.get(entry.nodeName)
  if (!mesh) {
    triangleProblems.push(`${entry.nodeName}: missing`)
    continue
  }
  const position = mesh.geometry.getAttribute('position')
  const index = mesh.geometry.getIndex()
  const triangles = (index ? index.count : position.count) / 3
  triangleTotal += triangles
  if (triangles !== entry.triangles) triangleProblems.push(`${entry.nodeName}: ${triangles} vs ${entry.triangles}`)
  if (!mesh.geometry.getAttribute('normal')) triangleProblems.push(`${entry.nodeName}: no normals`)
  if (geometrySha256(mesh.geometry) !== entry.runtimeGeometrySha256) hashProblems.push(entry.nodeName)
  for (let i = 0; i < position.count; i += 1) {
    if (![position.getX(i), position.getY(i), position.getZ(i)].every(Number.isFinite)) {
      finiteProblems.push(entry.nodeName)
      break
    }
  }
  mesh.geometry.computeBoundingBox()
  const bounds = mesh.geometry.boundingBox
  if (!skeletonBounds.containsBox(bounds)) boundsProblems.push(`${entry.nodeName}: ${bounds.min.toArray()} -> ${bounds.max.toArray()}`)
  const center = bounds.getCenter(new Vector3())
  if (!(center.y > headMinY)) boundsProblems.push(`${entry.nodeName}: centroid Y ${center.y.toFixed(4)} <= ${headMinY.toFixed(4)}`)
  const signedCenter = center.x * (entry.laterality === 'left' ? 1 : -1)
  if (entry.crossingMidline) {
    // Oblique arytenoid crosses the midline; source concept label is the
    // laterality authority, with the mesh still checked for presence/bounds.
    if (!entry.sourceConceptName.startsWith(entry.laterality)) lateralityProblems.push(`${entry.nodeName}: source concept label ${entry.sourceConceptName}`)
    if (!entry.sourceNodeNames.some((name) => name.startsWith(entry.laterality))) lateralityProblems.push(`${entry.nodeName}: source node label ${entry.sourceNodeNames.join(',')}`)
  } else if (!(signedCenter > 0)) {
    lateralityProblems.push(`${entry.nodeName}: signedCenterX=${signedCenter.toFixed(6)}`)
  }

  const coverageEntry = coverageById.get(entry.structureId)
  if (!coverageEntry || coverageEntry.designation !== 'required' || !requiredSet.has(entry.structureId)
    || coverageEntry.laterality !== entry.laterality) {
    provenanceProblems.push(`${entry.structureId}: not a required incomplete target with matching laterality`)
  } else if (!entry.sourceFma || !entry.sourceBp || entry.sourceObjs.length === 0) {
    provenanceProblems.push(`${entry.structureId}: missing BP3D provenance`)
  }
}

check('triangle total', triangleTotal === manifest.validation.expectedTriangles, `${triangleTotal} vs ${manifest.validation.expectedTriangles}`)
check('triangle counts per mesh', triangleProblems.length === 0, triangleProblems.join(', ') || 'none')
check('runtime geometry hashes', hashProblems.length === 0, hashProblems.join(', ') || 'none')
check('finite positions', finiteProblems.length === 0, finiteProblems.join(', ') || 'none')
check('skeleton bounds and head placement', boundsProblems.length === 0, boundsProblems.join(', ') || 'none')
check('laterality provenance', lateralityProblems.length === 0, lateralityProblems.join(', ') || 'none')
check('required-target provenance', provenanceProblems.length === 0, provenanceProblems.join(', ') || 'none')
check('manifest source declarations', manifest.validation.syntheticSubstitute === false
  && manifest.validation.arbitraryPartition === false && manifest.validation.mirroredSubstitute === false,
  `${manifest.validation.syntheticSubstitute}/${manifest.validation.arbitraryPartition}/${manifest.validation.mirroredSubstitute}`)
check('crossing-midline exceptions declared', manifest.validation.crossingMidlineLateralityIds.every((id) => id.includes('oblique-arytenoid')), manifest.validation.crossingMidlineLateralityIds.join(', ') || 'none')

const passed = checks.filter((result) => result.pass).length
const failed = checks.length - passed
const report = {
  generatedBy: 'scripts/validate-head-neck-batch6.mjs',
  bundle: manifest.assetId,
  checks,
  passed,
  failed,
  triangleTotal,
}
writeFileSync(path.join(repoRoot, 'docs/m3/head-neck-batch6-validation.json'), `${JSON.stringify(report, null, 2)}\n`)
const markdown = [
  '# Bot2 Head/Neck Batch 6 validation',
  '',
  `Generated by \`scripts/validate-head-neck-batch6.mjs\`. Result: **${failed === 0 ? 'PASS' : 'FAIL'} ${passed}/${checks.length}**.`,
  '',
  '| Check | Result | Detail |',
  '|---|---|---|',
  ...checks.map((result) => `| ${result.name} | ${result.pass ? 'PASS' : 'FAIL'} | ${String(result.detail).slice(0, 180)} |`),
  '',
]
writeFileSync(path.join(repoRoot, 'docs/m3/M3-BOT2-HEAD-NECK-BATCH6-VALIDATION.md'), markdown.join('\n'))
console.log(`${failed === 0 ? 'PASS' : 'FAIL'} ${passed}/${checks.length} checks; ${failed} failed`)
process.exit(failed ? 1 : 0)
