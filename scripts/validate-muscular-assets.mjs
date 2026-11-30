// Offline validator for the M2 muscular runtime manifest and GLB.
// No browser, server, port, or viewer dependency.
//
// Usage: npm run validate:muscular-assets

import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const manifestPath = path.join(assetDir, 'manifest.json')
const componentPath = path.join(assetDir, 'component-nodes.json')
const licensePath = path.join(assetDir, 'UPSTREAM-LICENSE.txt')
const skeletonPath = path.join(repoRoot, 'src', 'data', 'skeleton-structures.json')

// Exact Bot1 parent IDs from foundation/bot1/e03d321 @ b378ced, docs/anatomy/MUSCLE-ID-REGISTRY.md.
const groups = [
  'pectoralis-major',
  'latissimus-dorsi',
  'deltoid',
  'trapezius',
  'supraspinatus',
  'infraspinatus',
  'teres-minor',
  'subscapularis',
  'serratus-anterior',
  'biceps-brachii',
  'triceps-brachii',
  'rectus-abdominis',
  'external-oblique',
]
const sides = ['left', 'right']
const expectedStructureIds = new Set(groups.flatMap((group) => sides.map((side) => `anatomy:muscle:${group}:${side}`)))
const expectedLicenseId = 'z-anatomy-cc-by-sa-4.0'
const expectedRuntimeUrl = '/assets/anatomy/muscular/muscular.glb'
const expectedLicenseSha256 = 'af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693'
const expectedSourceSha256 = '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279'
const expectedSourceBytes = 37343180

const errors = []
function check(condition, message) {
  if (!condition) errors.push(message)
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

function readGlbJson(buffer) {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength)
  check(buffer.byteLength >= 20, 'GLB is shorter than a minimal header plus chunk.')
  check(view.getUint32(0, true) === 0x46546c67, 'GLB magic is not glTF.')
  let offset = 12
  while (offset + 8 <= buffer.byteLength) {
    const length = view.getUint32(offset, true)
    const type = view.getUint32(offset + 4, true)
    if (type === 0x4e4f534a) {
      return JSON.parse(new TextDecoder().decode(buffer.subarray(offset + 8, offset + 8 + length)))
    }
    offset += 8 + length
  }
  throw new Error('GLB has no JSON chunk.')
}

async function main() {
  const manifestBuffer = await fs.readFile(manifestPath)
  const manifest = JSON.parse(manifestBuffer.toString('utf8'))

  for (const key of ['dataset', 'version', 'retrieved', 'license', 'licenseUrl', 'credit']) {
    check(typeof manifest[key] === 'string' && manifest[key].length > 0, `Missing or empty top-level "${key}".`)
  }
  check(manifest.license === 'CC-BY-SA-4.0', `Unexpected license "${manifest.license}".`)
  check(manifest.licenseUrl === 'https://creativecommons.org/licenses/by-sa/4.0/', 'Unexpected licenseUrl.')
  check(manifest.credit.includes('Z-Anatomy'), 'Credit omits Z-Anatomy attribution.')
  check(manifest.credit.includes('BodyParts3D'), 'Credit omits required BodyParts3D attribution.')
  check(!/ASTRAL\s+CHAIN\s+(asset|geometry|mesh)/i.test(manifest.credit.replace(/No proprietary ASTRAL CHAIN geometry is included\./i, '')), 'Credit claims use of proprietary ASTRAL CHAIN assets.')
  check(/^\d{4}-\d{2}-\d{2}$/.test(manifest.retrieved), 'retrieved is not an ISO date.')

  check(manifest.readiness === 'runtime-ready', 'Manifest is not marked runtime-ready.')
  check(manifest.coverage?.required === 26 && manifest.coverage?.available === 26 && manifest.coverage?.planned === 0, 'Coverage does not declare 26/26 runtime-ready.')
  check(manifest.source?.sha256 === expectedSourceSha256 && manifest.source?.bytes === expectedSourceBytes, 'Source pin does not match the reviewed Z-Anatomy blob.')
  check(manifest.source?.licenseFile === 'UPSTREAM-LICENSE.txt' && manifest.source?.licenseFileSha256 === expectedLicenseSha256, 'Upstream license file pin is missing or unexpected.')
  check(Number.isFinite(manifest.alignment?.scale) && manifest.alignment?.scale > 0, 'Alignment scale is missing or invalid.')

  const runtimeBuffer = await fs.readFile(path.join(assetDir, 'muscular.glb'))
  const runtimeDigest = sha256(runtimeBuffer)
  check(manifest.runtime?.bytes === runtimeBuffer.byteLength, `runtime.bytes ${manifest.runtime?.bytes} != ${runtimeBuffer.byteLength}.`)
  check(manifest.runtime?.sha256 === runtimeDigest, `runtime.sha256 ${manifest.runtime?.sha256} != ${runtimeDigest}.`)
  check(Array.isArray(manifest.meshes) && manifest.meshes.length === 26, `Expected 26 mesh entries, got ${manifest.meshes?.length}.`)

  const licenseBuffer = await fs.readFile(licensePath)
  check(sha256(licenseBuffer) === expectedLicenseSha256, 'Committed upstream license hash does not match the reviewed file.')

  const skeletonStructures = JSON.parse((await fs.readFile(skeletonPath)).toString('utf8'))
  const skeletonSourceIds = new Set(skeletonStructures.map((entry) => entry.id))
  check(skeletonSourceIds.size === 242, `Expected 242 skeleton source IDs, got ${skeletonSourceIds.size}.`)

  const gltf = readGlbJson(runtimeBuffer)
  const loaderScene = (await new GLTFLoader().parseAsync(
    runtimeBuffer.buffer.slice(runtimeBuffer.byteOffset, runtimeBuffer.byteOffset + runtimeBuffer.byteLength),
    '',
  )).scene
  const nodesByName = new Map()
  for (const node of gltf.nodes ?? []) {
    if (typeof node.name === 'string') nodesByName.set(node.name, node)
  }
  const seenStructureIds = new Set()
  const seenAssetIds = new Set()
  const seenSourceMeshIds = new Set()
  const seenNodePaths = new Set()
  let totalTriangles = 0

  for (const mesh of manifest.meshes ?? []) {
    const id = mesh.structureId ?? '<missing>'
    for (const key of ['assetId', 'structureId', 'sourceMeshId', 'nodePath', 'format', 'url', 'laterality', 'sha256', 'licenseId']) {
      check(typeof mesh[key] === 'string' && mesh[key].length > 0, `${id}: missing or empty "${key}".`)
    }
    check(expectedStructureIds.has(id), `${id}: not one of the 26 Bot1 parent IDs.`)
    check(!seenStructureIds.has(id), `${id}: duplicate structureId.`)
    seenStructureIds.add(id)
    check(!seenAssetIds.has(mesh.assetId), `${id}: duplicate assetId "${mesh.assetId}".`)
    seenAssetIds.add(mesh.assetId)
    check(!seenSourceMeshIds.has(mesh.sourceMeshId), `${id}: duplicate sourceMeshId "${mesh.sourceMeshId}".`)
    seenSourceMeshIds.add(mesh.sourceMeshId)
    check(mesh.sourceMeshId.startsWith('z-anatomy:muscular:'), `${id}: sourceMeshId lacks the muscular namespace prefix.`)
    check(!skeletonSourceIds.has(mesh.sourceMeshId), `${id}: sourceMeshId collides with a BodyParts3D skeleton ID.`)
    check(!seenNodePaths.has(mesh.nodePath), `${id}: duplicate nodePath "${mesh.nodePath}".`)
    check(!skeletonSourceIds.has(mesh.nodePath), `${id}: nodePath collides with a BodyParts3D skeleton node.`)
    check(!mesh.nodePath.includes(':'), `${id}: nodePath must be GLTFLoader-safe (no colon).`)
    seenNodePaths.add(mesh.nodePath)
    check(mesh.format === 'glb', `${id}: format is not glb.`)
    check(mesh.url === expectedRuntimeUrl, `${id}: url is not the runtime GLB URL.`)
    check(mesh.sha256 === runtimeDigest, `${id}: sha256 does not match the runtime GLB.`)
    check(mesh.licenseId === expectedLicenseId, `${id}: unexpected licenseId.`)
    check(!('subdivisionOf' in mesh), `${id}: subdivisionOf must not be present in Bot2's parent-only slice.`)
    check(mesh.laterality === (id.endsWith(':left') ? 'left' : 'right'), `${id}: laterality does not match the ID.`)
    check(Number.isInteger(mesh.triangles) && mesh.triangles > 0, `${id}: triangles is missing or invalid.`)

    const node = nodesByName.get(mesh.nodePath)
    check(Boolean(node), `${id}: GLB node "${mesh.nodePath}" is missing.`)
    const loadedNode = loaderScene.getObjectByName(mesh.nodePath)
    check(loadedNode?.isMesh === true, `${id}: GLTFLoader cannot resolve a mesh at nodePath "${mesh.nodePath}".`)
    if (!node) continue
    check(Number.isInteger(node.mesh), `${id}: GLB node has no mesh index.`)
    const gltfMesh = gltf.meshes?.[node.mesh]
    check(gltfMesh?.primitives?.length === 1, `${id}: GLB mesh must have exactly one primitive.`)
    const primitive = gltfMesh?.primitives?.[0]
    if (!primitive) continue
    const accessorIndex = primitive.indices ?? primitive.attributes?.POSITION
    const accessor = gltf.accessors?.[accessorIndex]
    check(Boolean(accessor), `${id}: GLB primitive has no position/index accessor.`)
    const triangles = accessor?.count == null ? -1 : accessor.count / 3
    check(Number.isInteger(triangles) && triangles === mesh.triangles, `${id}: manifest triangles ${mesh.triangles} != GLB ${triangles}.`)
    if (Number.isInteger(triangles)) totalTriangles += triangles
  }

  check(seenStructureIds.size === expectedStructureIds.size, `Covered ${seenStructureIds.size}/26 structure IDs.`)
  for (const expected of expectedStructureIds) check(seenStructureIds.has(expected), `Missing structureId ${expected}.`)

  const component = JSON.parse((await fs.readFile(componentPath)).toString('utf8'))
  check(Object.keys(component).length === 26, `component-nodes.json has ${Object.keys(component).length} entries; expected 26.`)
  for (const [sourceMeshId, entry] of Object.entries(component)) {
    check(seenSourceMeshIds.has(sourceMeshId), `component-nodes.json has unknown key ${sourceMeshId}.`)
    check(entry.selectableSubdivision === false, `${sourceMeshId}: component mapping must not create a selectable subdivision.`)
    check(Array.isArray(entry.sourceNodes) && entry.sourceNodes.length > 0, `${sourceMeshId}: sourceNodes missing.`)
  }

  if (errors.length > 0) {
    console.error(`MUSCULAR ASSET VALIDATION FAILED (${errors.length} errors):`)
    for (const error of errors) console.error(` - ${error}`)
    process.exitCode = 1
    return
  }

  console.log('MUSCULAR ASSET VALIDATION PASSED')
  console.log(` structureId coverage: 26/26 (13 groups × left/right)`)
  console.log(` runtime GLB: ${runtimeBuffer.byteLength} bytes, sha256 ${runtimeDigest}`)
  console.log(` GLB mesh nodes: ${seenNodePaths.size}, total triangles: ${totalTriangles}`)
  console.log(` skeleton ID collisions: 0 (242 skeleton source IDs checked)`)
  console.log(` license: CC-BY-SA-4.0 with preserved BodyParts3D attribution`)
}

await main().catch((error) => {
  console.error('MUSCULAR ASSET VALIDATION FAILED:', error)
  process.exitCode = 1
})
