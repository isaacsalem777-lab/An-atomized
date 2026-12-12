// Offline validator for the muscular runtime bundles.
// No browser, server, port, or viewer dependency.
//
// Usage: npm run validate:muscular-assets

import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { subdivisionBundles } from './muscular-subdivision-bundles.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const assetDir = path.join(repoRoot, 'public', 'assets', 'anatomy', 'muscular')
const manifestPath = path.join(assetDir, 'manifest.json')
const componentPath = path.join(assetDir, 'component-nodes.json')
const licensePath = path.join(assetDir, 'UPSTREAM-LICENSE.txt')
const skeletonPath = path.join(repoRoot, 'src', 'data', 'skeleton-structures.json')
const skeletonModelPath = path.join(repoRoot, 'public', 'assets', 'anatomy', 'bodyparts3d', 'skeleton-3.0', 'skeleton.glb')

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

function checkAlignedSourceBounds(id, side, bounds, definition, { scale, sourceCenter, targetCenter }) {
  // Source inventory bounds are recorded to four decimal places in FBX units.
  const tolerance = 0.00002
  for (const [axisIndex, axis] of ['x', 'y', 'z'].entries()) {
    const { min, max } = definition.fullSourceBounds ?? definition.leftSourceBounds
    const reflect = axis === 'x' && side === 'right'
    const sourceMin = reflect || (axis === 'x' && side === 'unpaired' && !definition.fullSourceBounds) ? -max[axisIndex] : min[axisIndex]
    const sourceMax = reflect ? -min[axisIndex] : max[axisIndex]
    const expectedMin = (sourceMin - sourceCenter[axisIndex]) * scale + targetCenter[axisIndex]
    const expectedMax = (sourceMax - sourceCenter[axisIndex]) * scale + targetCenter[axisIndex]
    check(Math.abs(bounds.min[axis] - expectedMin) < tolerance && Math.abs(bounds.max[axis] - expectedMax) < tolerance,
      `${id}: ${axis} bounds do not match the aligned source component.`)
  }
}

function checkAggregateAssociation(bundle, definition, side, child, parentId, entries) {
  const { group, subdivision } = definition
  const suffix = `${group}:whole:${subdivision}:${side}`
  const rows = entries.filter((entry) => entry.aggregateMember === child.structureId)
  const [row] = rows
  check(rows.length === 1 && row.structureId === parentId, `${parentId}: expected one association for ${child.structureId}.`)
  if (!row) return
  check(row.assetId === `m3-muscular:${suffix}` && row.sourceMeshId === `z-anatomy:muscular:${suffix}` && !row.subdivisionOf,
    `${parentId}: invalid aggregate association identity.`)
  for (const key of ['sourceNode', 'sourceNodePath', 'nodePath', 'format', 'url', 'laterality', 'triangles', 'licenseId', 'sha256']) {
    check(row[key] === child[key], `${bundle.name}: ${parentId} does not share its component's ${key}.`)
  }
}

async function loadSkeletonScene() {
  const buffer = await fs.readFile(skeletonModelPath)
  return (await new GLTFLoader().parseAsync(
    buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength), '',
  )).scene
}

async function checkLowerLegLandmarks(parts) {
  const skeleton = await loadSkeletonScene()
  for (const side of sides) {
    const femur = skeleton.getObjectByName(`${side}-femur`)
    const tibia = skeleton.getObjectByName(`${side}-tibia`)
    check(femur?.isMesh && tibia?.isMesh, `${side}: skeletal calf landmarks unavailable.`)
    if (!femur?.isMesh || !tibia?.isMesh) continue
    femur.geometry.computeBoundingBox()
    tibia.geometry.computeBoundingBox()
    const distalFemur = femur.geometry.boundingBox.min.y
    const lowerTibia = tibia.geometry.boundingBox.min.y
    const upperTibia = tibia.geometry.boundingBox.max.y
    const middleTibiaDepth = (tibia.geometry.boundingBox.min.z + tibia.geometry.boundingBox.max.z) / 2
    const soleus = parts.get(`soleus:${side}`)
    if (soleus) {
      check(soleus.min.y > lowerTibia && soleus.max.y < upperTibia
        && (soleus.min.z + soleus.max.z) / 2 < middleTibiaDepth, `${side}: soleus must lie behind the tibia between knee and ankle.`)
    }
    const tibialisAnterior = parts.get(`tibialis-anterior:${side}`)
    if (tibialisAnterior) {
      check(tibialisAnterior.min.y < lowerTibia && tibialisAnterior.max.y < upperTibia
        && tibialisAnterior.max.y > lowerTibia && (tibialisAnterior.min.z + tibialisAnterior.max.z) / 2 > middleTibiaDepth,
        `${side}: tibialis anterior must pass in front of the tibia into the foot.`)
    }
    const medial = parts.get(`medial:${side}`)
    const lateral = parts.get(`lateral:${side}`)
    if (!medial || !lateral) continue
    for (const bounds of [medial, lateral]) {
      check(bounds.min.y > lowerTibia && bounds.min.y < distalFemur && bounds.max.y > distalFemur
        && (bounds.min.z + bounds.max.z) / 2 < middleTibiaDepth, `${side}: expected a posterior calf mesh spanning the knee.`)
    }
    check(Math.abs(lateral.min.x + lateral.max.x) > Math.abs(medial.min.x + medial.max.x),
      `${side}: lateral gastrocnemius head must be farther from the midline.`)
  }
}

function checkExtraocularOrdering(parts) {
  const center = (name, side, axis) => {
    const bounds = parts.get(name + ':' + side)
    return (bounds.min[axis] + bounds.max[axis]) / 2
  }
  for (const side of sides) {
    check(center('superior-rectus', side, 'y') > center('inferior-rectus', side, 'y'),
      side + ': superior rectus should lie above inferior rectus.')
    check(Math.abs(center('lateral-rectus', side, 'x')) > Math.abs(center('medial-rectus', side, 'x')),
      side + ': lateral rectus should lie lateral to medial rectus.')
    check(center('superior-oblique', side, 'y') > center('inferior-oblique', side, 'y'),
      side + ': superior oblique should lie above inferior oblique.')
  }
}

async function checkEyelidLandmarks(parts) {
  const skeleton = await loadSkeletonScene()
  for (const side of sides) {
    const cheek = skeleton.getObjectByName(side + '-zygomatic-bone')
    cheek.geometry.computeBoundingBox()
    const cheekBounds = cheek.geometry.boundingBox
    const orbital = parts.get('orbicularis-oculi:orbital:' + side)
    const palpebral = parts.get('orbicularis-oculi:palpebral:' + side)
    check(orbital?.containsBox(palpebral), side + ': palpebral mesh must lie within the orbital part bounds.')
    check(orbital.max.y > cheekBounds.max.y && palpebral.max.z > cheekBounds.max.z,
      side + ': eyelid region should extend above and in front of the cheek bone.')
  }
}

async function checkFacialLandmarks(parts) {
  const skeleton = await loadSkeletonScene()
  const jaw = skeleton.getObjectByName('mandible')
  jaw.geometry.computeBoundingBox()
  const jawBounds = jaw.geometry.boundingBox
  for (const side of sides) {
    const cheek = skeleton.getObjectByName(side + '-zygomatic-bone')
    cheek.geometry.computeBoundingBox()
    const cheekBounds = cheek.geometry.boundingBox
    const major = parts.get('zygomaticus-major:' + side)
    const minor = parts.get('zygomaticus-minor:' + side)
    const buccinator = parts.get('buccinator:' + side)
    check(major && minor && buccinator, side + ': incomplete facial geometry.')
    if (!major || !minor || !buccinator) continue
    check(major.min.y < cheekBounds.min.y && minor.min.y < cheekBounds.min.y
      && major.max.y >= cheekBounds.min.y && minor.max.y >= cheekBounds.min.y,
      side + ': zygomatic muscles should span cheek level toward the mouth.')
    check(minor.min.y > major.min.y && minor.max.z > major.max.z,
      side + ': the minor muscle should reach the upper lip above the major muscle.')
    check(buccinator.min.y > jawBounds.min.y && buccinator.min.y < cheekBounds.min.y
      && buccinator.max.z > cheekBounds.max.z && buccinator.max.y > jawBounds.min.y,
      side + ': buccinator should follow the cheek wall above the mandibular base.')
  }
}

async function checkJawLandmarks(parts) {
  const skeleton = await loadSkeletonScene()
  const getBounds = (name) => {
    const node = skeleton.getObjectByName(name)
    if (!node?.isMesh) throw new Error(`Jaw landmark mesh "${name}" is missing.`)
    node.geometry.computeBoundingBox()
    return node.geometry.boundingBox
  }
  const jaw = getBounds('mandible')
  const skullBase = getBounds('sphenoid-bone')
  const lateralDistance = ({ min, max }) => Math.abs((min.x + max.x) / 2)
  const middleHeight = ({ min, max }) => (min.y + max.y) / 2
  for (const side of sides) {
    const temporalBone = getBounds(`${side}-temporal-bone`)
    const zygomatic = getBounds(`${side}-zygomatic-bone`)
    const temporalis = parts.get(`temporalis:${side}`)
    const medial = parts.get(`medial-pterygoid:${side}`)
    const superficial = parts.get(`masseter:superficial:${side}`)
    const deep = parts.get(`masseter:deep:${side}`)
    const superior = parts.get(`lateral-pterygoid:superior:${side}`)
    const inferior = parts.get(`lateral-pterygoid:inferior:${side}`)

    if (temporalis) {
      check(temporalis.min.y < jaw.max.y && temporalis.min.y > jaw.min.y
        && temporalis.max.y > temporalBone.max.y && temporalis.intersectsBox(temporalBone),
      `${side}: temporalis should span the temporal fossa and upper mandible.`)
    }
    if (medial) {
      check(medial.min.y > jaw.min.y && medial.max.y < jaw.max.y
        && medial.intersectsBox(jaw) && medial.intersectsBox(skullBase)
        && lateralDistance(medial) < lateralDistance(zygomatic),
      `${side}: medial pterygoid should lie deep to the cheek between mandible and skull base.`)
    }
    for (const masseter of [superficial, deep]) {
      if (!masseter) continue
      check(masseter.min.y > jaw.min.y && masseter.min.y < zygomatic.min.y
        && masseter.intersectsBox(jaw) && masseter.intersectsBox(zygomatic),
      `${side}: masseter should span the mandibular ramus and cheek region.`)
    }
    if (superficial && deep) {
      check(lateralDistance(superficial) > lateralDistance(deep),
        `${side}: superficial masseter should sit lateral to the deep part.`)
    }
    for (const pterygoid of [superior, inferior]) {
      if (!pterygoid) continue
      check(pterygoid.intersectsBox(skullBase) && pterygoid.intersectsBox(jaw)
        && lateralDistance(pterygoid) < lateralDistance(zygomatic),
      `${side}: lateral pterygoid head should lie deep to the cheek near the upper mandible.`)
    }
    if (superior && inferior) {
      check(middleHeight(superior) > middleHeight(inferior),
        `${side}: superior lateral pterygoid head should sit above the inferior head.`)
    }
  }
}

async function validateSubdivisions(bundle, parentManifest, parentComponents, parentScene) {
  const runtimeFilename = `${bundle.name}.glb`
  const [manifestText, runtime] = await Promise.all([
    fs.readFile(path.join(assetDir, `${bundle.name}.manifest.json`), 'utf8'),
    fs.readFile(path.join(assetDir, runtimeFilename)),
  ])
  const manifest = JSON.parse(manifestText)
  const digest = sha256(runtime)
  const aggregateGroups = new Set(bundle.aggregateParents)
  const meshCount = bundle.components.reduce((count, component) => count + (component.unpaired ? 1 : sides.length), 0)
  const count = meshCount + aggregateGroups.size * sides.length
  const aggregateCount = bundle.components.filter(({ group }) => aggregateGroups.has(group)).length * sides.length
  check(manifest.readiness === 'runtime-ready', `${bundle.name}: bundle is not marked runtime-ready.`)
  check(manifest.coverage?.required === count && manifest.coverage?.available === count && manifest.coverage?.planned === 0,
    `${bundle.name}: coverage does not match the bundle scope.`)
  check(manifest.runtime?.sha256 === digest && manifest.runtime?.bytes === runtime.byteLength,
    `${bundle.name}: size or SHA-256 does not match the manifest.`)
  check(JSON.stringify(manifest.source) === JSON.stringify(parentManifest.source), `${bundle.name}: different source pin.`)
  check(JSON.stringify(manifest.alignment) === JSON.stringify(parentManifest.alignment), `${bundle.name}: different skeletal alignment.`)
  check(manifest.license === parentManifest.license && manifest.licenseUrl === parentManifest.licenseUrl
    && manifest.credit?.includes('Z-Anatomy') && manifest.credit?.includes('BodyParts3D'), `${bundle.name}: incomplete attribution or license.`)
  check(Array.isArray(manifest.meshes) && manifest.meshes.length === meshCount + aggregateCount,
    `${bundle.name}: unexpected number of physical or aggregate associations.`)

  const gltf = readGlbJson(runtime)
  const scene = (await new GLTFLoader().parseAsync(
    runtime.buffer.slice(runtime.byteOffset, runtime.byteOffset + runtime.byteLength), '',
  )).scene
  scene.updateMatrixWorld(true)
  parentScene.updateMatrixWorld(true)
  const meshNodes = gltf.nodes?.filter((node) => Number.isInteger(node.mesh)) ?? []
  check(meshNodes.length === meshCount && new Set(meshNodes.map((node) => node.mesh)).size === meshCount,
    `${bundle.name}: every subdivision must have an independently addressable GLB mesh.`)
  check(new Set(meshNodes.map((node) => node.name)).size === meshCount, `${bundle.name}: GLB node names must be unique.`)
  const manifestById = new Map(manifest.meshes.filter((mesh) => !mesh.aggregateMember).map((mesh) => [mesh.structureId, mesh]))
  const parentOffsets = new Map()
  const lowerLegBounds = new Map()
  const jawBounds = new Map()
  const facialBounds = new Map()
  const eyelidBounds = new Map()
  const extraocularBounds = new Map()
  let triangles = 0

  for (const definition of bundle.components) {
    const { group, subdivision, source, parentPath, midlineTolerance = 0 } = definition
    const derivedParent = aggregateGroups.has(group)
    const compareWithAcceptedParent = Boolean(subdivision && !derivedParent)
    const sourceIndex = bundle.components.filter((item) => item.group === group).indexOf(definition)
    for (const side of definition.unpaired ? ['unpaired'] : sides) {
      const suffix = [group, subdivision, side].filter(Boolean).join(':')
      const id = `anatomy:muscle:${suffix}`
      const parentId = `anatomy:muscle:${group}:${side}`
      const parentSourceMeshId = `z-anatomy:muscular:${group}:${side}`
      const parent = parentComponents[parentSourceMeshId]
      const entry = manifestById.get(id)
      check(Boolean(entry), `Missing association ${id}.`)
      if (!entry) continue
      check(entry.assetId === `m3-muscular:${suffix}` && entry.sourceMeshId === `z-anatomy:muscular:${suffix}`
        && entry.nodePath === suffix.replaceAll(':', '-'), `${id}: invalid asset, source, or node ID.`)
      check(entry.subdivisionOf === (subdivision ? parentId : undefined) && entry.laterality === side
        && (!compareWithAcceptedParent || parent?.structureId === parentId),
        `${id}: incorrect parent or laterality.`)
      check(entry.format === 'glb' && entry.url === `/assets/anatomy/muscular/${runtimeFilename}`
        && entry.sha256 === digest && entry.licenseId === expectedLicenseId, `${id}: invalid runtime association.`)

      const sourceNode = `${source}${side[0]}`
      const offset = parentOffsets.get(parentId) ?? 0
      if (definition.unpaired || definition.pairedSources) {
        const names = definition.pairedSources?.map(name => name + side[0]) ?? definition.sourceNames ?? sides.map(side => source + side[0])
        const expectedPaths = names.map(name => parentPath + '/' + name).sort()
        check(JSON.stringify((entry.sourceNodePaths ?? []).slice().sort()) === JSON.stringify(expectedPaths),
          id + ': component source paths differ from the pin.')
      } else check(entry.sourceNode === sourceNode && entry.sourceNodePath === `${parentPath}/${sourceNode}`
        && (!compareWithAcceptedParent || parent?.sourceNodes[sourceIndex] === sourceNode),
        `${id}: source node does not match the pinned component.`)
      if (derivedParent) checkAggregateAssociation(bundle, definition, side, entry, parentId, manifest.meshes)

      const node = scene.getObjectByName(entry.nodePath)
      check(node?.isMesh === true, `${id}: loader could not find the mesh.`)
      if (!node?.isMesh) continue
      const childPositions = node.geometry.getAttribute('position')
      const childNormals = node.geometry.getAttribute('normal')
      check(Boolean(childPositions && childNormals), `${id}: missing geometry attributes.`)
      if (!childPositions || !childNormals) continue
      check(childPositions.itemSize === 3 && childNormals.itemSize === 3 && childPositions.count === childNormals.count
        && !node.geometry.index && childPositions.count > 0
        && entry.triangles === definition.triangles && entry.triangles === childPositions.count / 3, `${id}: unexpected triangle layout.`)
      node.geometry.computeBoundingBox()
      const bounds = node.geometry.boundingBox
      const medialExtent = side === 'left' ? bounds.min.x : -bounds.max.x
      const signedCenter = (bounds.min.x + bounds.max.x) * (side === 'left' ? 0.5 : -0.5)
      if (definition.unpaired) {
        check(bounds.min.x < 0 && bounds.max.x > 0 && (!definition.fullSourceBounds ? Math.abs(bounds.min.x + bounds.max.x) < 0.001 : true),
          id + ': expected an unpaired mesh spanning the midline.')
      } else check(medialExtent >= -midlineTolerance && signedCenter > midlineTolerance, `${id}: geometry falls on the wrong body side.`)
      triangles += entry.triangles

      if (!compareWithAcceptedParent) {
        check(node.matrixWorld.elements.every((value, i) => value === (i % 5 === 0 ? 1 : 0)),
          `${id}: aligned geometry should have an identity world transform.`)
        check(childPositions.array.every(Number.isFinite) && childNormals.array.every(Number.isFinite), `${id}: non-finite vertex attributes.`)
        checkAlignedSourceBounds(id, side, bounds, definition, manifest.alignment)
        if (group === 'gastrocnemius' || group === 'soleus' || group === 'tibialis-anterior') {
          lowerLegBounds.set(`${subdivision ?? group}:${side}`, bounds)
        }
        if (bundle.name === 'jaw-muscles') jawBounds.set(suffix, bounds)
        if (bundle.name === 'facial-expression') facialBounds.set(suffix, bounds)
        if (bundle.name === 'eyelid-muscles') eyelidBounds.set(suffix, bounds)
        if (bundle.name === 'eye-movement') extraocularBounds.set(suffix, bounds)
        continue
      }

      const parentNode = parentScene.getObjectByName(parent?.nodePath)
      check(parentNode?.isMesh === true, `${id}: loader could not find the parent mesh.`)
      if (!parentNode?.isMesh) continue
      const parentPositions = parentNode.geometry.getAttribute('position')
      const parentNormals = parentNode.geometry.getAttribute('normal')
      check(node.matrixWorld.equals(parentNode.matrixWorld), `${id}: subdivision and parent transforms differ.`)

      // Compare aligned vertices and normals with the matching accepted parent slice.
      const matchingSlice = (child, parentAttribute) => child.array.every((value, i) =>
        Number.isFinite(value) && value === parentAttribute.array[offset + i])
      check(Boolean(parentPositions && parentNormals) && !parentNode.geometry.index
        && matchingSlice(childPositions, parentPositions) && matchingSlice(childNormals, parentNormals),
        `${id}: aligned geometry does not match its accepted parent component.`)
      parentOffsets.set(parentId, offset + childPositions.array.length)
    }
  }

  for (const [parentId, length] of parentOffsets) {
    const parent = parentManifest.meshes.find((mesh) => mesh.structureId === parentId)
    const positions = parentScene.getObjectByName(parent.nodePath).geometry.getAttribute('position')
    check(length === positions.array.length, `${parentId}: subdivision geometry does not exhaust the accepted parent.`)
  }
  if (lowerLegBounds.size > 0) await checkLowerLegLandmarks(lowerLegBounds)
  if (jawBounds.size > 0) await checkJawLandmarks(jawBounds)
  if (facialBounds.size > 0) await checkFacialLandmarks(facialBounds)
  if (eyelidBounds.size > 0) await checkEyelidLandmarks(eyelidBounds)
  if (extraocularBounds.size > 0) checkExtraocularOrdering(extraocularBounds)
  return { label: bundle.label, count, meshCount, triangles, digest }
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

  const subdivisionResults = []
  for (const bundle of subdivisionBundles) {
    subdivisionResults.push(await validateSubdivisions(bundle, manifest, component, loaderScene))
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
  for (const result of subdivisionResults) {
    console.log(` ${result.label}: ${result.count} identities, ${result.meshCount} meshes, ${result.triangles} triangles, sha256 ${result.digest}`)
  }
  console.log(` skeleton ID collisions: 0 (242 skeleton source IDs checked)`)
  console.log(` license: CC-BY-SA-4.0 with preserved BodyParts3D attribution`)
}

await main().catch((error) => {
  console.error('MUSCULAR ASSET VALIDATION FAILED:', error)
  process.exitCode = 1
})
