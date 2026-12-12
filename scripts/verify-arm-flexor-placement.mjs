import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { Box3, Triangle, Vector3 } from 'three'
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { createServer } from 'vite'
import { planMuscularVisibility } from '../src/components/muscleSubdivisionVisibility.mjs'

const skeletalPath = process.argv[2]
const asset = process.argv[3] ?? 'arm-flexors'
assert(skeletalPath && ['arm-flexors', 'anconeus-muscle', 'pronator-quadratus-muscle'].includes(asset),
  'Usage: node scripts/verify-arm-flexor-placement.mjs <pinned SkeletalSystem100.fbx> [arm-flexors|anconeus-muscle|pronator-quadratus-muscle]')

const bundle = new URL('../public/assets/anatomy/muscular/', import.meta.url)
const manifest = JSON.parse(await readFile(new URL(`${asset}.manifest.json`, bundle), 'utf8'))
const skeletalBytes = await readFile(skeletalPath)
const muscularBytes = await readFile(new URL(`${asset}.glb`, bundle))
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
assert.equal(sha256(skeletalBytes), '294a649765cd060a62a4095da52b9c8ef2d97769aa447e196448aa5f7d596dea')
assert.equal(sha256(muscularBytes), manifest.meshes[0].sha256)

globalThis.window ??= { URL: { createObjectURL: () => '' }, innerWidth: 1, innerHeight: 1 }
const arrayBuffer = bytes => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
const skeleton = new FBXLoader().parse(arrayBuffer(skeletalBytes), '')
const { scene: muscles } = await new GLTFLoader().parseAsync(arrayBuffer(muscularBytes), '')
skeleton.updateMatrixWorld(true)
muscles.updateMatrixWorld(true)

const { scale, sourceCenter, targetCenter } = manifest.alignment
const origin = new Vector3(...sourceCenter)
const offset = new Vector3(...targetCenter)
const attachmentBones = {
  'arm-flexors': {
    brachialis: ['Humerus', 'Ulna'],
    brachioradialis: ['Humerus', 'Radius'],
    coracobrachialis: ['Scapula', 'Humerus'],
  },
  'anconeus-muscle': { anconeus: ['Humerus', 'Ulna'] },
  'pronator-quadratus-muscle': { 'pronator-quadratus': ['Ulna', 'Radius'] },
}[asset]
const sourceFootprints = {
  brachialis: ['Brachialis_muscleo', 'Brachialis_musclee'],
  brachioradialis: ['Brachioradialis_muscleo', 'Brachioradialis_musclee'],
  coracobrachialis: ['Coracobrachialis_muscleo'],
  anconeus: ['Anconeus_muscleo', 'Anconeus_musclee'],
}
const boneNames = ['Humerus', 'Scapula', 'Radius', 'Ulna']

function worldPoints(mesh) {
  assert(mesh?.isMesh, 'Expected a mesh for the requested node')
  const positions = mesh.geometry.getAttribute('position')
  return Array.from({ length: positions.count }, (_, i) =>
    new Vector3().fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld))
}

function boneSurface(mesh, reflected = false) {
  const vertices = worldPoints(mesh).map(point => {
    if (reflected) point.x *= -1
    return point.sub(origin).multiplyScalar(scale).add(offset)
  })
  const index = mesh.geometry.index
  return Array.from({ length: (index?.count ?? vertices.length) / 3 }, (_, i) => {
    const corner = j => vertices[index?.getX(i * 3 + j) ?? i * 3 + j]
    return new Triangle(corner(0), corner(1), corner(2))
  })
}

function medianDistance(points, triangles) {
  const nearest = new Vector3()
  const distances = points.map(point => {
    let minSquared = Infinity
    for (const face of triangles) {
      const squared = face.closestPointToPoint(point, nearest).distanceToSquared(point)
      minSquared = Math.min(minSquared, squared)
    }
    return Math.sqrt(minSquared)
  }).sort((a, b) => a - b)
  return distances[Math.floor(distances.length / 2)]
}

const placement = []
const quadratusFootprints = asset === 'pronator-quadratus-muscle'
  ? [['Ulnar', 'Pronator_quadratusol'], ['Radiusr', 'Pronator_quadratusel']].map(([parent, name]) => {
    const matches = skeleton.getObjectsByProperty('name', name)
    assert.equal(matches.length, 1, name)
    assert.equal(matches[0].parent?.name, parent, name)
    return matches[0]
  }) : undefined

for (const side of ['left', 'right']) {
  const surfaces = boneNames.map(bone => {
    const nodeName = bone + side[0]
    const matches = skeleton.getObjectsByProperty('name', nodeName)
    assert.equal(matches.length, 1, nodeName)
    return { bone, triangles: boneSurface(matches[0]) }
  })
  for (const [group, [originBone, insertionBone]] of Object.entries(attachmentBones)) {
    const nodeName = `${group}-${side}`
    const vertices = worldPoints(muscles.getObjectByName(nodeName))
    const distinct = [...new Map(vertices.map(point => [point.toArray().join(','), point])).values()]
    const reflected = Boolean(quadratusFootprints) && side === 'left'
    const axis = new Vector3(0, 1, 0)
    if (quadratusFootprints) {
      // Pronator quadratus runs across the forearm. Both source footprints are
      // authored under right bones despite their suffixes. Mirror only their
      // location for the left check. The left runtime mesh is a separate source node.
      const [ulnar, radial] = quadratusFootprints.map(mesh =>
        new Box3().setFromPoints(worldPoints(mesh)).getCenter(new Vector3()))
      axis.copy(ulnar.sub(radial)).normalize()
      if (reflected) axis.x *= -1
    }
    const heights = distinct.map(point => point.dot(axis))
    const bottom = Math.min(...heights)
    const top = Math.max(...heights)
    const band = (top - bottom) * (quadratusFootprints ? 0.10 : 0.06)
    const ends = [
      { label: quadratusFootprints ? 'ulnar' : 'proximal', points: distinct.filter(point => point.dot(axis) >= top - band), expected: originBone },
      { label: quadratusFootprints ? 'radial' : 'distal', points: distinct.filter(point => point.dot(axis) <= bottom + band), expected: insertionBone },
    ]
    for (const [i, { label, points, expected }] of ends.entries()) {
      assert(points.length > 0, `${nodeName} ${label}: no samples`)
      const [first, second] = surfaces.map(({ bone, triangles }) => ({
        bone, distance: medianDistance(points, triangles),
      })).sort((a, b) => a.distance - b.distance)
      assert.equal(first.bone, expected, `${nodeName} ${label}: nearest bone`)
      assert(first.distance < 0.01 && second.distance - first.distance > 0.01,
        `${nodeName} ${label}: expected an end band close to the attachment bone and separated from alternatives`)
      const footprintStem = sourceFootprints[group]?.[i]
      let footprint
      if (quadratusFootprints) {
        const patch = quadratusFootprints[i]
        const median = medianDistance(points, boneSurface(patch, reflected))
        assert(median < 0.005, `${nodeName} ${label}: outside the pronator quadratus footprint`)
        footprint = { patchName: patch.name, reflected, median: Number(median.toFixed(5)) }
      } else if (footprintStem) {
        const patchName = footprintStem + side[0]
        const matches = skeleton.getObjectsByProperty('name', patchName)
        assert.equal(matches.length, 1, patchName)
        assert.equal(matches[0].parent?.name, expected + side[0], patchName)
        const median = medianDistance(points, boneSurface(matches[0]))
        assert(median < 0.01, `${nodeName} ${label}: outside the source attachment region`)
        footprint = { patchName, median: Number(median.toFixed(5)) }
      }
      placement.push({
        nodeName, end: label, samples: points.length,
        nearest: first.bone, median: Number(first.distance.toFixed(5)),
        nextNearest: second.bone, nextMedian: Number(second.distance.toFixed(5)),
        ...(footprint ? { footprint } : {}),
      })
    }
  }
}

const vite = await createServer({
  configFile: false, logLevel: 'silent', appType: 'custom',
  server: { middlewareMode: true, watch: null },
})
try {
  const { getMuscularAssociationRecords, resolveMuscularMesh } = await vite.ssrLoadModule('/src/components/muscularViewer.ts')
  const { muscularProgressLessons } = await vite.ssrLoadModule('/src/components/muscularCurriculumSource.ts')
  const { getMuscleFact, muscleFactFields } = await vite.ssrLoadModule('/src/data/muscularFacts.ts')
  const { validateMuscularAnswer } = await vite.ssrLoadModule('/src/challengeEngine.ts')
  const records = getMuscularAssociationRecords()
    .filter(record => record.association.url === `/assets/anatomy/muscular/${asset}.glb`)
  const sources = new Set(records.map(record => record.association.sourceMeshId))
  const resolved = new Set()
  const expectedCount = Object.keys(attachmentBones).length * 2
  assert.equal(sources.size, expectedCount)
  assert.equal(records.length, expectedCount)
  for (const { structure, association } of records) {
    const id = structure.id
    const mesh = resolveMuscularMesh(muscles, association, structure)
    assert.equal(mesh?.name, id.replace('anatomy:muscle:', '').replaceAll(':', '-'))
    resolved.add(mesh)
    assert(structure.selectable, id)
    assert(muscleFactFields.every(field => getMuscleFact(structure, field)), id)
    const plan = planMuscularVisibility({
      records, visibleIds: new Set([id]), loadedSourceIds: sources, layer: 'muscular',
    })
    assert(plan.ready, id)
    assert.deepEqual([...plan.renderedIds], [id])
    const lessons = muscularProgressLessons.filter(lesson => lesson.ids.includes(id)).map(lesson => lesson.id)
    assert.deepEqual(lessons, structure.laterality === 'right' ? ['arm'] : [])
    const matchingSide = structure.laterality
    const otherSide = matchingSide === 'right' ? 'left' : 'right'
    assert(validateMuscularAnswer(structure.name, structure, true).isCorrect, id)
    assert(validateMuscularAnswer(`${structure.name} ${matchingSide}`, structure, false).isCorrect, id)
    assert(!validateMuscularAnswer(`${structure.name} ${otherSide}`, structure, false).isCorrect, id)
  }
  assert.equal(resolved.size, expectedCount)
  console.log(JSON.stringify({ units: 'aligned model units', placement, distinctSelectableMeshes: resolved.size }, null, 2))
} finally {
  await vite.close()
}
