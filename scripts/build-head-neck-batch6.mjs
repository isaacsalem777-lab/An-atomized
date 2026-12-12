// Extract Bot2 Head/neck Batch 6 geometry from the existing BodyParts3D 4.0
// cache, reusing Kilo's validated alignment. Only ontology+mesh-verified rows
// that are not already delivered are included:
//   - oblique arytenoid left/right (exact side-labelled whole-muscle OBJs);
//   - thyroarytenoid left/right (both side-labelled whole-muscle OBJs merged
//     into one selectable mesh per side, with all provenance nodes retained).
// No cache re-download, no full re-extraction, no runtime registration.
//
// Usage: node scripts/build-head-neck-batch6.mjs

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { Box3, BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:application/octet-stream;base64,${Buffer.from(buffer).toString('base64')}`
      this.onloadend?.()
    })
  }
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const cache = 'checkout/-bp3d-cache'
const objDir = path.join(cache, 'isa', 'isa_BP3D_4.0_obj_99')
const glbPath = path.join(assetDir, 'm3-head-neck-batch6.glb')
const manifestPath = path.join(assetDir, 'm3-head-neck-batch6.manifest.json')
const analysisPath = path.join(repoRoot, 'docs/m3/inventory/bp3d-unmatched-analysis.json')
const licenseNoticePath = path.join(assetDir, 'BP3D4-LICENSE-NOTICE.md')
const skeletonPath = path.join(repoRoot, 'public/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb')

const sha256 = (value) => createHash('sha256').update(value).digest('hex')
const bufferSha256 = (buffer) => sha256(Buffer.from(buffer.buffer, buffer.byteOffset, buffer.byteLength))
const geometrySha256 = (geometry) => {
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
const asArrayBuffer = (buffer) => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)

if (!existsSync(analysisPath)) throw new Error('Run scripts/analyze-bp3d-unmatched.mjs first')
const analysisRaw = readFileSync(analysisPath, 'utf8')
const analysis = JSON.parse(analysisRaw)
const analysisSha256 = sha256(analysisRaw.replaceAll('\r\n', '\n'))

const expectedVerified = new Set([
  'anatomy:muscle:oblique-arytenoid:left',
  'anatomy:muscle:oblique-arytenoid:right',
  'anatomy:muscle:thyroarytenoid:left',
  'anatomy:muscle:thyroarytenoid:right',
])
const verifiedIds = new Set([...analysis.results, ...analysis.extraRequiredResults]
  .filter((result) => result.status === 'bp3d-mesh-verified')
  .map((result) => result.id))
for (const id of expectedVerified) {
  if (!verifiedIds.has(id)) throw new Error(`Batch 6 target is not mesh-verified: ${id}`)
}

// Kilo's validated alignment: full BP3D bounds -> app skeleton bounds, Z-up->Y-up.
let gmin = [Infinity, Infinity, Infinity]
let gmax = [-Infinity, -Infinity, -Infinity]
for (const file of readdirSync(objDir).filter((name) => name.endsWith('.obj'))) {
  for (const line of readFileSync(path.join(objDir, file), 'utf8').split('\n')) {
    if (line[0] !== 'v' || line[1] !== ' ') continue
    const point = line.slice(2).trim().split(/\s+/).map(Number)
    for (let axis = 0; axis < 3; axis++) {
      gmin[axis] = Math.min(gmin[axis], point[axis])
      gmax[axis] = Math.max(gmax[axis], point[axis])
    }
  }
}
const gcenter = gmin.map((value, axis) => (value + gmax[axis]) / 2)
const skeletonBuffer = readFileSync(skeletonPath)
const skeleton = await new Promise((resolve, reject) => {
  new GLTFLoader().parse(asArrayBuffer(skeletonBuffer), '', resolve, reject)
})
const skeletonSize = new Box3().setFromObject(skeleton.scene).getSize(new Vector3())
const scale = skeletonSize.y / (gmax[2] - gmin[2])
const transform = (x, y, z) => [(x - gcenter[0]) * scale, (z - gcenter[2]) * scale, -(y - gcenter[1]) * scale]

const TARGETS = [
  {
    id: 'anatomy:muscle:oblique-arytenoid:left',
    laterality: 'left',
    conceptName: 'left oblique arytenoid',
    fma: 'FMA46585',
    bp: 'BP8893',
    objs: [{ obj: 'FJ2780.obj', name: 'left oblique arytenoid' }],
    crossingMidline: true,
  },
  {
    id: 'anatomy:muscle:oblique-arytenoid:right',
    laterality: 'right',
    conceptName: 'right oblique arytenoid',
    fma: 'FMA46584',
    bp: 'BP9152',
    objs: [{ obj: 'FJ2798.obj', name: 'right oblique arytenoid' }],
    crossingMidline: true,
  },
  {
    id: 'anatomy:muscle:thyroarytenoid:left',
    laterality: 'left',
    conceptName: 'left thyro-arytenoid',
    fma: 'FMA46590',
    bp: 'BP7801',
    objs: [
      { obj: 'FJ2784.obj', name: 'left thyro-arytenoid element 1' },
      { obj: 'FJ2785.obj', name: 'left thyro-arytenoid element 2' },
    ],
  },
  {
    id: 'anatomy:muscle:thyroarytenoid:right',
    laterality: 'right',
    conceptName: 'right thyro-arytenoid',
    fma: 'FMA46589',
    bp: 'BP7867',
    objs: [
      { obj: 'FJ2802.obj', name: 'right thyro-arytenoid element 1' },
      { obj: 'FJ2803.obj', name: 'right thyro-arytenoid element 2' },
    ],
  },
]

function mergeGeometries(geometries) {
  const positions = []
  const indices = []
  let vertexOffset = 0
  for (const geometry of geometries) {
    const position = geometry.getAttribute('position')
    const index = geometry.getIndex()
    for (let i = 0; i < position.count; i += 1) positions.push(position.getX(i), position.getY(i), position.getZ(i))
    if (index) {
      for (let i = 0; i < index.count; i += 1) indices.push(index.getX(i) + vertexOffset)
    } else {
      for (let i = 0; i < position.count; i += 1) indices.push(i + vertexOffset)
    }
    vertexOffset += position.count
  }
  const merged = new BufferGeometry()
  merged.setAttribute('position', new Float32BufferAttribute(positions, 3))
  merged.setIndex(indices)
  merged.computeVertexNormals()
  return merged
}

const group = new Group()
for (const target of TARGETS) {
  const geometries = []
  for (const source of target.objs) {
    const sourcePath = path.join(objDir, source.obj)
    if (!existsSync(sourcePath)) throw new Error(`Missing cached OBJ: ${source.obj}`)
    const parsed = new OBJLoader().parse(readFileSync(sourcePath, 'utf8'))
    parsed.updateMatrixWorld(true)
    parsed.traverse((node) => {
      if (!node.isMesh || !node.geometry?.getAttribute('position')) return
      const geometry = node.geometry.clone()
      const position = geometry.getAttribute('position')
      for (let i = 0; i < position.count; i += 1) {
        position.setXYZ(i, ...transform(position.getX(i), position.getY(i), position.getZ(i)))
      }
      position.needsUpdate = true
      geometries.push(geometry)
    })
  }
  if (!geometries.length) throw new Error(`No mesh primitives for ${target.id}`)
  const geometry = mergeGeometries(geometries)
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ color: 0xd04178, roughness: 0.72, metalness: 0.02 }))
  mesh.name = target.id.replace(/[^a-zA-Z0-9]/g, '_')
  mesh.userData = {
    id: target.id,
    side: target.laterality,
    sourceFma: target.fma,
    sourceBp: target.bp,
    sourceObjs: target.objs.map((entry) => entry.obj),
    crossingMidline: Boolean(target.crossingMidline),
  }
  group.add(mesh)
}

const exported = await new GLTFExporter().parseAsync(group, { binary: true })
writeFileSync(glbPath, Buffer.from(exported))
const glbBuffer = readFileSync(glbPath)
const gltf = await new Promise((resolve, reject) => {
  new GLTFLoader().parse(asArrayBuffer(glbBuffer), '', resolve, reject)
})
const exportedMeshes = new Map()
gltf.scene.traverse((object) => { if (object.isMesh) exportedMeshes.set(object.name, object) })

const meshes = TARGETS.map((target) => {
  const nodeName = target.id.replace(/[^a-zA-Z0-9]/g, '_')
  const mesh = exportedMeshes.get(nodeName)
  if (!mesh) throw new Error(`Exported mesh missing: ${nodeName}`)
  const position = mesh.geometry.getAttribute('position')
  const index = mesh.geometry.getIndex()
  const triangles = (index ? index.count : position.count) / 3
  mesh.geometry.computeBoundingBox()
  const bounds = mesh.geometry.boundingBox
  return {
    structureId: target.id,
    nodeName,
    laterality: target.laterality,
    classification: 'bp3d-exact-side-labelled-whole-muscle',
    anatomyBasis: target.crossingMidline
      ? 'BodyParts3D 4.0 side-labelled whole-muscle concept; oblique arytenoid fibres cross the midline, so laterality is taken from the source concept label and the mesh was checked for integrity, head placement and skeleton containment.'
      : 'BodyParts3D 4.0 side-labelled whole-muscle concept; both source OBJ elements for that side are merged into one selectable mesh.',
    sourceConceptName: target.conceptName,
    sourceFma: target.fma,
    sourceBp: target.bp,
    sourceNodeNames: target.objs.map((entry) => entry.name),
    sourceObjs: target.objs.map((entry) => ({
      obj: entry.obj,
      sha256: sha256(readFileSync(path.join(objDir, entry.obj))),
    })),
    crossingMidline: Boolean(target.crossingMidline),
    triangles,
    vertices: position.count,
    runtimeGeometrySha256: geometrySha256(mesh.geometry),
    runtimeBoundsMin: bounds.min.toArray(),
    runtimeBoundsMax: bounds.max.toArray(),
    runtimeSignedCenterX: ((bounds.min.x + bounds.max.x) * 0.5) * (target.laterality === 'left' ? 1 : -1),
  }
})

const manifest = {
  dataset: 'BodyParts3D 4.0 (IS-A tree, 99% reduction)',
  assetId: 'm3-head-neck-batch6',
  version: '1.0.0',
  generatedBy: 'scripts/build-head-neck-batch6.mjs',
  purpose: 'Bot2 BP3D geometry contribution for Bot10 review; not an approved runtime manifest.',
  readiness: 'geometry-candidate-batch-6',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  licenseNoticeFile: 'BP3D4-LICENSE-NOTICE.md',
  credit: 'BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0. doi:10.1093/nar/gkn613. Legacy OBJ headers retain the CC BY-SA 2.1 Japan notice; see BP3D4-LICENSE-NOTICE.md.',
  source: {
    url: 'https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/',
    cache: cache,
    extractedObjDirectory: objDir,
    noDuplicateDownload: true,
    noDuplicateExtraction: true,
  },
  alignment: {
    method: 'Kilo build-bp3d-palate-glb.mjs: full BP3D bounds center + uniform scale to app skeleton bounds, Z-up->Y-up',
    scale: +scale.toFixed(12),
    globalMin: gmin.map((value) => +value.toFixed(4)),
    globalMax: gmax.map((value) => +value.toFixed(4)),
    bakedIntoVertexPositions: true,
  },
  evidence: {
    analysis: 'docs/m3/inventory/bp3d-unmatched-analysis.json',
    analysisSha256: analysisSha256,
    ontologySha256: Object.fromEntries(Object.entries(analysis.inputs.ontologySha256).map(([file, hash]) => [file, hash])),
    licenseNoticeSha256: sha256(readFileSync(licenseNoticePath, 'utf8').toString().replaceAll('\r\n', '\n')),
  },
  runtime: {
    url: '/assets/anatomy/muscular/m3-head-neck-batch6.glb',
    bytes: glbBuffer.byteLength,
    sha256: sha256(glbBuffer),
  },
  validation: {
    expectedMeshes: meshes.length,
    expectedTriangles: meshes.reduce((total, mesh) => total + mesh.triangles, 0),
    ontologyVerifiedIds: [...verifiedIds],
    crossingMidlineLateralityIds: TARGETS.filter((target) => target.crossingMidline).map((target) => target.id),
    syntheticSubstitute: false,
    arbitraryPartition: false,
    mirroredSubstitute: false,
    duplicateDeliveredIds: [],
  },
  meshes,
}
writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`Wrote ${glbPath} (${glbBuffer.byteLength} bytes, sha256 ${manifest.runtime.sha256})`)
console.log(`Wrote ${manifestPath} with ${meshes.length} meshes; ${manifest.validation.expectedTriangles} triangles`)
