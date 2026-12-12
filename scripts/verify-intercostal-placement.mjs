// Replay the pinned evidence with mesh-plane intersection and barycentric tests.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { Triangle, Vector3 } from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const [sourcePath, reportPath = new URL('../docs/m3/inventory/intercostal-placement.json', import.meta.url)] = process.argv.slice(2)
if (!sourcePath) throw new Error('Pass the pinned MuscularSystem100.fbx path and optionally a placement report path.')
const placement = JSON.parse(await readFile(reportPath, 'utf8'))
const skeletonPath = new URL('../public/assets/anatomy/bodyparts3d/skeleton-3.0/skeleton.glb', import.meta.url)
const [sourceBytes, skeletonBytes] = await Promise.all([readFile(sourcePath), readFile(skeletonPath)])
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
assert.equal(digest(sourceBytes), placement.sourceSha256)
assert.equal(digest(skeletonBytes), placement.skeletonSha256)
globalThis.window ??= {}
const fbx = new FBXLoader().parse(Uint8Array.from(sourceBytes).buffer, '')
const { scene: skeleton } = await new GLTFLoader().parseAsync(Uint8Array.from(skeletonBytes).buffer, '')
fbx.updateMatrixWorld(true)
skeleton.updateMatrixWorld(true)

const sourceCenter = new Vector3(...placement.alignment.sourceCenter)
const targetCenter = new Vector3(...placement.alignment.targetCenter)
const tolerance = 1e-8
const meshCache = new Map()
const tmp = new Vector3()

function meshTriangles(scene, name) {
  if (meshCache.has(name)) return meshCache.get(name)
  const mesh = scene.getObjectByName(name)
  assert.ok(mesh?.isMesh, 'Missing mesh: ' + name)
  const positions = mesh.geometry.getAttribute('position')
  const indices = mesh.geometry.index
  const vertices = Array.from({ length: positions.count }, (_, index) => {
    const point = new Vector3().fromBufferAttribute(positions, index).applyMatrix4(mesh.matrixWorld)
    return scene === fbx ? point.sub(sourceCenter).multiplyScalar(placement.alignment.scale).add(targetCenter) : point
  })
  const vertex = offset => vertices[indices?.getX(offset) ?? offset]
  const triangles = Array.from({ length: (indices?.count ?? positions.count) / 3 }, (_, index) => {
    const offset = index * 3
    const triangle = new Triangle(vertex(offset), vertex(offset + 1), vertex(offset + 2))
    return { triangle, normal: triangle.getNormal(new Vector3()) }
  })
  meshCache.set(name, triangles)
  return triangles
}

function isOnTriangle(triangle, point) {
  const barycentric = triangle.getBarycoord(point, tmp)
  return barycentric && Math.min(...barycentric) >= -1e-10
}

function lineCoordinate(origin, direction, { triangle, normal }) {
  const denominator = normal.dot(direction)
  if (Math.abs(denominator) < 1e-12) return null
  const distance = tmp.subVectors(triangle.a, origin).dot(normal) / denominator
  const point = tmp.copy(origin).addScaledVector(direction, distance)
  return isOnTriangle(triangle, point) ? distance : null
}

function assertCrossings(hits, triangles, origin, direction, minDistance = -Infinity, exhaustive = true) {
  for (const [distance, index] of hits) {
    const actual = lineCoordinate(origin, direction, triangles[index])
    assert.ok(actual !== null && Math.abs(actual - distance) <= tolerance, 'Wrong crossing triangle or distance')
    assert.ok(distance >= minDistance)
  }
  if (!exhaustive) return
  const ordered = triangles.map(face => lineCoordinate(origin, direction, face))
    .filter(distance => distance !== null && distance >= minDistance)
    .sort((a, b) => a - b)
    .filter((distance, index, all) => !index || distance - all[index - 1] > tolerance)
  assert.equal(hits.length, ordered.length, 'Wrong number of distinct crossings')
  for (const [index, distance] of ordered.entries()) {
    assert.ok(Math.abs(distance - hits[index][0]) <= tolerance, 'Crossing order or position changed')
  }
}

function nearestSectionDistance(triangles, origin, { x, z }) {
  let best = Infinity
  for (const { triangle } of triangles) {
    const vertices = [triangle.a, triangle.b, triangle.c].map(point => {
      const dx = point.x - origin.x
      const dz = point.z - origin.z
      return { depth: dx * z - dz * x, u: dx * x + dz * z, v: point.y - origin.y }
    })
    const points = vertices.filter(vertex => Math.abs(vertex.depth) <= tolerance)
    for (const [index, a] of vertices.entries()) {
      const b = vertices[(index + 1) % 3]
      if (a.depth * b.depth >= 0 || Math.min(Math.abs(a.depth), Math.abs(b.depth)) <= tolerance) continue
      const weight = a.depth / (a.depth - b.depth)
      points.push({ u: a.u + weight * (b.u - a.u), v: a.v + weight * (b.v - a.v) })
    }
    if (!points.length) continue
    assert.ok(points.length <= 2, 'Unexpected coplanar triangle in rib section')
    const [start, end = start] = points
    const du = end.u - start.u
    const dv = end.v - start.v
    const lengthSquared = du * du + dv * dv
    const projection = lengthSquared ? -(start.u * du + start.v * dv) / lengthSquared : 0
    const weight = Math.max(0, Math.min(1, projection))
    best = Math.min(best, Math.hypot(start.u + weight * du, start.v + weight * dv))
  }
  return best
}

function assertSectionPoint(section, triangles, origin, horizontal) {
  const expectedDistance = nearestSectionDistance(triangles, origin, horizontal)
  if (!section) {
    assert.equal(expectedDistance, Infinity, 'Missing rib section')
    return
  }
  const { triangle, normal } = triangles[section.triangleIndex]
  const point = new Vector3(...section.point)
  assert.ok(Math.abs(tmp.subVectors(point, triangle.a).dot(normal)) <= tolerance)
  assert.ok(isOnTriangle(triangle, point))
  const delta = tmp.subVectors(point, origin)
  const offPlane = delta.x * horizontal.z - delta.z * horizontal.x
  assert.ok(Math.abs(offPlane) <= tolerance)
  assert.ok(Math.abs(delta.dot(horizontal) - section.horizontalOffset) <= tolerance)
  assert.ok(Math.abs(delta.y - section.verticalOffset) <= tolerance)
  assert.ok(Math.abs(expectedDistance - delta.length()) <= tolerance, 'Rib section point is not nearest')
}

const vertical = new Vector3(0, 1, 0)
const positiveZ = new Vector3(0, 0, 1)
const details = []
assert.equal(placement.fragments.length, 4)
for (const fragment of placement.fragments) {
  const { probes, ribNodes, triangleIndices } = fragment
  const [upper, lower] = ribNodes.map(name => meshTriangles(skeleton, name))
  const internal = meshTriangles(fbx, fragment.internalNode)
  const exterior = meshTriangles(fbx, fragment.externalNode)
  const deeper = meshTriangles(fbx, fragment.innermostNode)
  assert.deepEqual(probes.filter(p => p.kind === 'centroid').map(p => p.triangleIndex), triangleIndices)
  const sampledVertices = new Set()
  for (const probe of probes) {
    const point = new Vector3(...probe.point)
    assert.ok(triangleIndices.includes(probe.triangleIndex))
    const { triangle } = internal[probe.triangleIndex]
    if (probe.kind === 'vertex') {
      assert.ok(point.distanceTo([triangle.a, triangle.b, triangle.c][probe.corner]) <= tolerance)
      assert.ok(!sampledVertices.has(probe.point.join(',')), 'Duplicate fragment vertex')
      sampledVertices.add(probe.point.join(','))
    } else {
      assert.equal(probe.kind, 'centroid')
      assert.ok(point.distanceTo(triangle.getMidpoint(tmp)) <= tolerance)
    }
    const outward = new Vector3(point.x - targetCenter.x, 0, point.z - targetCenter.z)
    const radius = outward.length()
    outward.divideScalar(radius)
    assert.ok(outward.distanceTo(tmp.fromArray(probe.outward)) <= tolerance)
    assertCrossings(probe.upperRib, upper, point, vertical)
    assertCrossings(probe.lowerRib, lower, point, vertical)
    assertCrossings(probe.external, exterior, point, outward, -radius)
    assertCrossings(probe.innermost, deeper, point, outward, -radius)
    assertCrossings(probe.internalComparison, internal, point, outward, -radius, false)
    assert.ok(probe.internalComparison.every(([, index]) => !triangleIndices.includes(index)))
    const ribMeshes = [upper, lower]
    for (const [index, triangles] of ribMeshes.entries()) {
      assertSectionPoint(probe.nearestRibSectionPoints.radial[index], triangles, point, outward)
      assertSectionPoint(probe.nearestRibSectionPoints.sagittal[index], triangles, point, positiveZ)
    }
  }
  const exactVertices = new Set(triangleIndices.flatMap(index => {
    const { triangle } = internal[index]
    return [triangle.a, triangle.b, triangle.c].map(point => point.toArray().join(','))
  }))
  assert.deepEqual(sampledVertices, exactVertices)
  details.push(fragment.side + ' ' + fragment.candidateRibLevels.join('–') + ': ' + probes.length)
}
console.log('Verified ray intersections and recorded section points for ' + details.join(', ') + ' probes.')
