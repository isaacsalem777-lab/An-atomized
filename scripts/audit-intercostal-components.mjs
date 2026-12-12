import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { Vector3, Box3, Triangle } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { buildPlacementReport } from './intercostal-placement.mjs'

const alignedManifest = new URL('../public/assets/anatomy/muscular/manifest.json', import.meta.url)
const skeletonGlb = new URL('../public/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb', import.meta.url)
const [file, mode, ...extra] = process.argv.slice(2)
if (!file || extra.length || (mode && mode !== '--placement')) {
  throw new Error('Usage: node scripts/audit-intercostal-components.mjs <pinned MuscularSystem100.fbx> [--placement]')
}
const measurePlacement = mode === '--placement'
const manifestText = await readFile(alignedManifest, 'utf8')
const { alignment } = JSON.parse(manifestText)
const skeletonBytes = await readFile(skeletonGlb)
const { scene: skeleton } = await new GLTFLoader().parseAsync(Uint8Array.from(skeletonBytes).buffer, '')
skeleton.updateMatrixWorld(true)
const ribNames = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']

function buildSurface(faces) {
  const bounds = new Box3()
  for (const face of faces) bounds.union(face.bounds)
  if (faces.length <= 16) return { bounds, faces }

  const size = bounds.getSize(new Vector3())
  const axis = size.x >= size.y && size.x >= size.z ? 'x' : size.y >= size.z ? 'y' : 'z'
  faces.sort((a, b) => a.center[axis] - b.center[axis])
  const middle = Math.floor(faces.length / 2)
  return { bounds, children: [buildSurface(faces.slice(0, middle)), buildSurface(faces.slice(middle))] }
}

function distanceToSurface(point, surface, scratch, best = Infinity) {
  if (surface.bounds.clampPoint(point, scratch).distanceToSquared(point) >= best) return best
  if (surface.faces) {
    for (const { triangle } of surface.faces) {
      best = Math.min(best, triangle.closestPointToPoint(point, scratch).distanceToSquared(point))
    }
    return best
  }
  const [first, second] = surface.children
  const firstDistance = first.bounds.clampPoint(point, scratch).distanceToSquared(point)
  const secondDistance = second.bounds.clampPoint(point, scratch).distanceToSquared(point)
  const [near, far] = firstDistance <= secondDistance ? [first, second] : [second, first]
  return distanceToSurface(point, far, scratch, distanceToSurface(point, near, scratch, best))
}

const ribs = Object.fromEntries(['left', 'right'].map(side => [side, ribNames.map((name, index) => {
  const nodeName = side + '-' + name + '-rib'
  const node = skeleton.getObjectByName(nodeName)
  if (!node?.isMesh) throw new Error('Missing rib ' + side + ' ' + name)
  const position = node.geometry.getAttribute('position')
  const vertices = Array.from({ length: position.count }, (_, vertex) =>
    new Vector3().fromBufferAttribute(position, vertex).applyMatrix4(node.matrixWorld))
  const indices = node.geometry.index
  const count = indices?.count ?? vertices.length
  const faces = []
  const vertex = offset => vertices[indices?.getX(offset) ?? offset]
  for (let offset = 0; offset < count; offset += 3) {
    const points = [vertex(offset), vertex(offset + 1), vertex(offset + 2)]
    const triangle = new Triangle(...points)
    if (triangle.getArea() === 0) continue
    const bounds = new Box3().setFromPoints(points)
    faces.push({ triangle, bounds, center: bounds.getCenter(new Vector3()), triangleIndex: offset / 3 })
  }
  if (!faces.length) throw new Error('Missing rib surface ' + side + ' ' + name)
  return { level: index + 1, name: nodeName, surface: buildSurface(faces) }
})]))
const sourceCenter = new Vector3(...alignment.sourceCenter)
const targetCenter = new Vector3(...alignment.targetCenter)

// Exact surface distance for each sampled muscle point screens candidates.
// Proximity alone cannot establish attachment, level, or individual identity.
function rankRibs(points, side) {
  const scratch = new Vector3()
  const distances = ribs[side].map(rib => {
    const nearest = points.map(point => Math.sqrt(distanceToSurface(point, rib.surface, scratch))).sort((a, b) => a - b)
    return { level: rib.level, lowerDecile: nearest[Math.floor(nearest.length / 10)] }
  })
  return distances.sort((a, b) => a.lowerDecile - b.lowerDecile).slice(0, 3)
    .map(({ level, lowerDecile }) => ({ level, lowerDecile: Number(lowerDecile.toFixed(6)) }))
}

const bytes = await readFile(file)
const hash = createHash('sha256').update(bytes).digest('hex')
if (hash !== '4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279') throw new Error('Unexpected source fingerprint.')
globalThis.window ??= {}
const scene = new FBXLoader().parse(Uint8Array.from(bytes).buffer, '')
scene.updateMatrixWorld(true)

const audit = []
const placementMeshes = new Map()
scene.traverse(node => {
  if (!node.isMesh || !/^(External|Internal|Innermost)_intercostal_muscles[lr]$/.test(node.name)) return
  const positions = node.geometry.getAttribute('position')
  const indices = node.geometry.index
  const count = (indices?.count ?? positions.count) / 3
  const parents = Array.from({ length: count }, (_, index) => index)
  const vertexToTriangle = new Map()
  function root(index) {
    while (parents[index] !== index) {
      parents[index] = parents[parents[index]]
      index = parents[index]
    }
    return index
  }
  const position = new Vector3()
  const vertex = index => position.fromBufferAttribute(positions, indices?.getX(index) ?? index).applyMatrix4(node.matrixWorld)
  const align = point => point.sub(sourceCenter).multiplyScalar(alignment.scale).add(targetCenter)
  for (let triangle = 0; triangle < count; triangle++) {
    for (let corner = 0; corner < 3; corner++) {
      const key = vertex(triangle * 3 + corner).toArray().map(value => Math.round(value * 1e5)).join(',')
      const prior = vertexToTriangle.get(key)
      if (prior === undefined) vertexToTriangle.set(key, triangle)
      else parents[root(triangle)] = root(prior)
    }
  }
  const groups = new Map()
  for (let triangle = 0; triangle < count; triangle++) {
    const key = root(triangle)
    const group = groups.get(key) ?? { triangles: 0, bounds: new Box3(), samples: [], fragmentCentroids: [], triangleIndices: [] }
    if (measurePlacement) group.triangleIndices.push(triangle)
    if (group.triangles % 23 === 0) {
      group.samples.push(align(vertex(triangle * 3).clone()))
    }
    if (group.triangles < 23) {
      const centroid = vertex(triangle * 3).clone()
      centroid.add(vertex(triangle * 3 + 1))
      centroid.add(vertex(triangle * 3 + 2)).multiplyScalar(1 / 3)
      group.fragmentCentroids.push(align(centroid))
    }
    group.triangles++
    for (let corner = 0; corner < 3; corner++) group.bounds.expandByPoint(vertex(triangle * 3 + corner))
    groups.set(key, group)
  }
  const sortedGroups = [...groups.values()].sort((a, b) => b.triangles - a.triangles)
  if (measurePlacement) {
    if (placementMeshes.has(node.name)) throw new Error('Duplicate layer node: ' + node.name)
    const triangleAt = triangleIndex => {
      const firstVertex = triangleIndex * 3
      return new Triangle(
        align(vertex(firstVertex).clone()),
        align(vertex(firstVertex + 1).clone()),
        align(vertex(firstVertex + 2).clone()),
      )
    }
    placementMeshes.set(node.name, { count, sortedGroups, triangleAt })
  }
  audit.push({ node: node.name, triangles: count, components: sortedGroups
    .map(({ triangles, bounds, samples, fragmentCentroids }) => {
      const points = triangles < 23 ? fragmentCentroids : samples
      return {
        triangles,
        min: bounds.min.toArray(),
        max: bounds.max.toArray(),
        ribSampleCount: points.length,
        nearestRibCandidates: rankRibs(points, node.name.endsWith('l') ? 'left' : 'right'),
      }
    }) })
})
if (audit.length !== 6) throw new Error('Expected six bilateral layer nodes.')
const report = {
  sourceSha256: hash,
  skeletonSha256: createHash('sha256').update(skeletonBytes).digest('hex'),
  alignment,
  weldResolution: 1e-5,
  ribEvidence: 'sampled-muscle-points-to-exact-rib-triangles-candidates-only',
  ribSampling: { fragmentTriangleLimit: 22, fragmentMethod: 'all-triangle-centroids', otherMethod: 'every-23rd-triangle-first-vertex' },
  audit,
}
const result = measurePlacement
  ? await buildPlacementReport({ report, manifestText, placementMeshes, ribs })
  : report
console.log(JSON.stringify(result, null, 2))
