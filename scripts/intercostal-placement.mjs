import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { Line3, Ray, Vector3 } from 'three'

const catalogUrl = new URL('../docs/curriculum/muscular/CANONICAL-IDENTITY-LEDGER.json', import.meta.url)
const pins = {
  skeletonSha256: 'c68b05d97d70c4d33363bf71d9885c191eb25f61a82dbba935a726ddd8e60ac8',
  alignmentManifestSha256: '0806f526be6c4916706c2f502fd599a87bbfb2529f5a27b0e2673bf6088ebd97',
  catalogSha256: '2bc7ca6b43be1759ac266acb77d57dc47fa60bfc43c43b75775b2c77dab7bd06',
}
const candidates = [
  { levels: [4, 5], fragmentTriangles: 2, comparisonTriangles: 5024 },
  { levels: [6, 7], fragmentTriangles: 8, comparisonTriangles: 4664 },
]
const tolerance = 1e-8
const vertical = new Vector3(0, 1, 0)
const sagittal = new Vector3(0, 0, 1)

function hashText(text) {
  return createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex')
}

function* ribFaces(surface) {
  if (surface.faces) {
    yield* surface.faces
    return
  }
  for (const child of surface.children) yield* ribFaces(child)
}

function* muscleFaces(mesh, triangleIndices) {
  for (const triangleIndex of triangleIndices) {
    yield { triangleIndex, triangle: mesh.triangleAt(triangleIndex) }
  }
}

function* allIndices(count) {
  for (let index = 0; index < count; index++) yield index
}

// Each hit is [signed distance from the probe, mesh-local triangle index].
function traceLine(origin, direction, faces, minDistance = -Infinity) {
  const rays = [new Ray(origin, direction), new Ray(origin, direction.clone().negate())]
  const hit = new Vector3()
  const crossings = []
  for (const { triangle, triangleIndex } of faces) {
    const point = rays[0].intersectTriangle(triangle.a, triangle.b, triangle.c, false, hit)
      ?? rays[1].intersectTriangle(triangle.a, triangle.b, triangle.c, false, hit)
    if (!point) continue
    const distance = point.sub(origin).dot(direction)
    if (distance >= minDistance) crossings.push([distance, triangleIndex])
  }
  crossings.sort(([a, i], [b, j]) => a - b || i - j)
  return crossings.filter(([distance], index) =>
    index === 0 || distance - crossings[index - 1][0] > tolerance)
}

function allOnSide(hits, side) {
  return hits.length > 0 && hits.every(([distance]) => distance * side > tolerance)
}

function ribRelation(upper, lower) {
  if (!upper.length || !lower.length) return 'missing-rib-crossing'
  if (allOnSide(upper, 1) && allOnSide(lower, -1)) return 'between-facing-crossings'
  return 'outside-or-overlapping-rib-crossing-extents'
}

function layerRelation(external, innermost) {
  if (!external.length || !innermost.length) return 'missing-layer-crossing'
  if (allOnSide(external, 1) && allOnSide(innermost, -1)) return 'between-layer-crossings'
  return 'outside-or-overlapping-layer-crossing-extents'
}

function nearestRibSectionPoint(origin, horizontal, surface) {
  const normal = new Vector3(horizontal.z, 0, -horizontal.x)
  const offset = new Vector3()
  const closest = new Vector3()
  const segment = new Line3()
  let best
  let bestSquared = Infinity
  for (const { triangleIndex, triangle } of ribFaces(surface)) {
    const vertices = [triangle.a, triangle.b, triangle.c]
    const distances = vertices.map(vertex => offset.subVectors(vertex, origin).dot(normal))
    if (distances.every(distance => Math.abs(distance) <= tolerance)) {
      throw new Error('Coplanar rib triangle in vertical section: ' + triangleIndex)
    }
    const points = []
    for (const [index, vertex] of vertices.entries()) {
      const next = (index + 1) % 3
      const a = distances[index]
      const b = distances[next]
      if (Math.abs(a) <= tolerance) points.push(vertex)
      else if (a * b < 0 && Math.abs(b) > tolerance) {
        points.push(vertex.clone().lerp(vertices[next], a / (a - b)))
      }
    }
    if (!points.length) continue
    segment.set(points[0], points[1] ?? points[0])
    // Line3 divides by segment length. Use the point directly for a tangent.
    if (segment.distanceSq() === 0) closest.copy(points[0])
    else segment.closestPointToPoint(origin, true, closest)
    const squared = closest.distanceToSquared(origin)
    if (squared > bestSquared || (squared === bestSquared && triangleIndex > best.triangleIndex)) continue
    bestSquared = squared
    offset.subVectors(closest, origin)
    best = { triangleIndex, point: closest.toArray(), horizontalOffset: offset.dot(horizontal), verticalOffset: offset.y }
  }
  return best ?? null
}

function fragmentProbes(mesh, indices) {
  const vertices = new Map()
  const centroids = indices.map(triangleIndex => {
    const triangle = mesh.triangleAt(triangleIndex)
    for (const [corner, point] of [triangle.a, triangle.b, triangle.c].entries()) {
      const key = point.toArray().join(',')
      if (!vertices.has(key)) vertices.set(key, { kind: 'vertex', triangleIndex, corner, point })
    }
    return { kind: 'centroid', triangleIndex, point: triangle.getMidpoint(new Vector3()) }
  })
  return [...centroids, ...vertices.values()]
}

function componentForPair(components, levels, triangles) {
  const matches = components.filter(component => component.triangles === triangles
    && levels.every(level => component.nearestRibCandidates.slice(0, 2).some(rib => rib.level === level)))
  if (matches.length !== 1) throw new Error('Unexpected component match for ' + levels.join('–'))
  return components.indexOf(matches[0])
}

export async function buildPlacementReport({ report, manifestText, placementMeshes, ribs }) {
  const catalogText = await readFile(catalogUrl, 'utf8')
  const fingerprints = {
    skeletonSha256: report.skeletonSha256,
    alignmentManifestSha256: hashText(manifestText),
    catalogSha256: hashText(catalogText),
  }
  for (const [name, expected] of Object.entries(pins)) {
    if (fingerprints[name] !== expected) throw new Error('Unexpected placement input fingerprint: ' + name)
  }
  const catalog = JSON.parse(catalogText)
  const catalogKeys = ['external-intercostal', 'internal-intercostal', 'innermost-intercostal']
  const geometryReadinessByKey = Object.fromEntries(catalogKeys.map(key => [
    key, catalog.identityRows.find(row => row.key === key).geometryReadiness,
  ]))
  const fragments = []
  for (const side of ['left', 'right']) {
    const suffix = side[0]
    const internalNode = 'Internal_intercostal_muscles' + suffix
    const externalNode = 'External_intercostal_muscles' + suffix
    const innermostNode = 'Innermost_intercostal_muscles' + suffix
    const internal = placementMeshes.get(internalNode)
    const external = placementMeshes.get(externalNode)
    const innermost = placementMeshes.get(innermostNode)
    const { components } = report.audit.find(entry => entry.node === internalNode)
    for (const { levels, fragmentTriangles, comparisonTriangles } of candidates) {
      const componentIndex = componentForPair(components, levels, fragmentTriangles)
      const comparisonComponentIndex = componentForPair(components, levels, comparisonTriangles)
      const { triangleIndices } = internal.sortedGroups[componentIndex]
      const comparisonIndices = internal.sortedGroups[comparisonComponentIndex].triangleIndices
      const [upperRib, lowerRib] = levels.map(level => ribs[side][level - 1])
      const probes = fragmentProbes(internal, triangleIndices).map(({ point, ...provenance }) => {
        const upper = traceLine(point, vertical, ribFaces(upperRib.surface))
        const lower = traceLine(point, vertical, ribFaces(lowerRib.surface))
        const [x, , z] = report.alignment.targetCenter
        const outward = new Vector3(point.x - x, 0, point.z - z)
        const radialDistance = outward.length()
        if (radialDistance <= tolerance) throw new Error('Undefined radial direction at fragment probe')
        outward.multiplyScalar(1 / radialDistance)
        const exterior = traceLine(point, outward, muscleFaces(external, allIndices(external.count)), -radialDistance)
        const deeper = traceLine(point, outward, muscleFaces(innermost, allIndices(innermost.count)), -radialDistance)
        const internalComparison = traceLine(point, outward, muscleFaces(internal, comparisonIndices), -radialDistance)
        return {
          ...provenance,
          point: point.toArray(),
          outward: outward.toArray(),
          upperRib: upper,
          lowerRib: lower,
          facingRibRelation: ribRelation(upper, lower),
          nearestRibSectionPoints: {
            radial: [upperRib, lowerRib].map(rib => nearestRibSectionPoint(point, outward, rib.surface)),
            sagittal: [upperRib, lowerRib].map(rib => nearestRibSectionPoint(point, sagittal, rib.surface)),
          },
          external: exterior,
          internalComparison,
          innermost: deeper,
          layerRelation: layerRelation(exterior, deeper),
        }
      })
      fragments.push({
        side,
        candidateRibLevels: levels,
        ribNodes: [upperRib.name, lowerRib.name],
        internalNode,
        externalNode,
        innermostNode,
        componentIndex,
        comparisonComponentIndex,
        triangleIndices,
        probes,
      })
    }
  }
  return {
    sourceSha256: report.sourceSha256,
    ...fingerprints,
    textFingerprintLineEndings: 'LF',
    catalogId: catalog.id,
    geometryReadinessByKey,
    alignment: report.alignment,
    method: {
      coordinateSpace: 'aligned scene world units',
      probeOrder: 'all fragment triangle centroids, then distinct triangle vertex coordinates by first occurrence',
      triangleIndices: 'zero-based triangle ordinal in each loaded mesh, before BVH ordering',
      componentIndices: 'zero-based component ordinal in the proximity inventory',
      crossings: '[signed distance, triangle ordinal], ordered from inward or inferior to outward or superior',
      crossingTolerance: tolerance,
      ribDirection: vertical.toArray(),
      ribSections: {
        radial: 'closest triangle-plane contour point in the vertical plane containing the outward radial direction',
        sagittal: 'closest triangle-plane contour point in the vertical plane at the probe X coordinate, positive Z horizontal',
      },
      layerDirection: 'horizontal radial from alignment target center X/Z through probe, clipped to the outward half-line',
      comparisonInternal: 'larger source component in the same candidate rib-pair group',
      interpretation: 'Directional crossings are geometric proxies. Rib landmarks, muscle attachments and identity remain unverified.',
    },
    fragments,
  }
}
