import { expect, test } from '@playwright/test'
import * as THREE from 'three'
import {
  EffectClock,
  EffectResourceTracker,
  attachEffectResources,
  countEffectResources,
  createActionIndicators,
  createAttachmentMarkers,
  createSelectionOutline,
  disposeEffectResources,
  hasAttachmentConnector,
  isRenderableAction,
  isRenderableAttachment,
  isReviewedClaim,
  resolveEffectQuality,
  updateSelectionOutline,
  validateActionIndicators,
  validateAttachmentSites,
  type ActionIndicatorRecord,
  type AttachmentSite,
} from '../src/effects/index'

/**
 * Module-level verification for the additive BOT8 effects API.
 *
 * No page fixture, navigation, browser server, URL override, or port is used. The
 * fixture IDs below are non-canonical sentinels: they prove pass-through and
 * are not anatomy IDs, muscle subdivisions, or reviewed action tokens.
 */
const SOURCE_ID = 'fixture:source'
const TARGET_ID = 'fixture:target'
const TEST_REFERENCE = 'fixture-only-reference'
const REVIEWED_CLAIM = { referenceId: TEST_REFERENCE, reviewStatus: 'reviewed' as const }
const PENDING_CLAIM = { referenceId: TEST_REFERENCE, reviewStatus: 'pending-review' as const }

function attachment(overrides: Partial<AttachmentSite> = {}): AttachmentSite {
  return {
    structureId: SOURCE_ID,
    role: 'origin',
    targetStructureId: TARGET_ID,
    siteLabel: 'fixture-only site',
    localPosition: [0.25, 0, 0],
    targetLocalPosition: [-0.25, 0, 0],
    claim: REVIEWED_CLAIM,
    ...overrides,
  }
}

function action(overrides: Partial<ActionIndicatorRecord> = {}): ActionIndicatorRecord {
  return {
    structureId: SOURCE_ID,
    actionLabel: 'fixture-only label',
    jointLabel: 'fixture-only joint',
    direction: [0, 1, 0],
    space: 'local',
    anchorLocalPosition: [0.2, 0, 0],
    claim: REVIEWED_CLAIM,
    ...overrides,
  }
}

function viewerMesh(structureId: string): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial())
  mesh.name = structureId
  mesh.userData.structureId = structureId
  return mesh
}

function positionArray(object: THREE.LineSegments): Float32Array {
  return (object.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array
}

function effectChildren(group: THREE.Group): THREE.Object3D[] {
  return group.children.flatMap((child) => child.children)
}

test('EffectClock advances only when ticked and notifies only current subscribers', () => {
  const clock = new EffectClock()
  const first: number[][] = []
  const second: number[][] = []

  expect(clock.subscriberCount).toBe(0)
  expect(clock.elapsed).toBe(0)
  expect(clock.frame).toBe(0)
  expect(Reflect.has(clock, 'start')).toBe(false)

  clock.tick(1)
  expect(clock.elapsed).toBeCloseTo(0.1, 6)
  expect(clock.frame).toBe(1)

  const unsubscribeFirst = clock.subscribe((...values) => { first.push(values) })
  clock.subscribe((...values) => { second.push(values) })
  expect(first).toEqual([])
  expect(second).toEqual([])
  expect(clock.subscriberCount).toBe(2)

  clock.tick(0.05)
  expect(first).toHaveLength(1)
  expect(first[0][1]).toBeCloseTo(0.05, 6)
  expect(first[0][2]).toBe(2)
  expect(clock.elapsed).toBeCloseTo(0.15, 6)

  unsubscribeFirst()
  clock.tick(Number.NaN)
  expect(first).toHaveLength(1)
  expect(second).toHaveLength(2)
  expect(second[1][0]).toBeCloseTo(0.15, 6)
  expect(second[1][1]).toBe(0)
  expect(second[1][2]).toBe(3)
  expect(clock.elapsed).toBeCloseTo(0.15, 6)

  clock.dispose()
  clock.tick(0.05)
  expect(clock.subscriberCount).toBe(0)
  expect(second).toHaveLength(2)
  expect(clock.frame).toBe(4)
})

test('EffectQuality applies explicit reduced-motion and low-tier policy', () => {
  expect(resolveEffectQuality()).toEqual({
    motion: 'full',
    tier: 'balanced',
    animate: true,
    transitions: true,
    markerDetail: 'full',
    selectionOutline: true,
  })

  const reduced = resolveEffectQuality({ reducedMotion: true })
  expect(reduced).toEqual({
    motion: 'reduced',
    tier: 'balanced',
    animate: false,
    transitions: false,
    markerDetail: 'full',
    selectionOutline: true,
  })

  expect(resolveEffectQuality({ reducedMotion: true, tier: 'low' })).toEqual({
    motion: 'reduced',
    tier: 'low',
    animate: false,
    transitions: false,
    markerDetail: 'simple',
    selectionOutline: true,
  })

  expect(resolveEffectQuality({ reducedMotion: true, motion: 'full' }).animate).toBe(true)
  expect(resolveEffectQuality({ reducedMotion: true, motion: 'static', tier: 'high', markerDetail: 'full' })).toEqual({
    motion: 'static',
    tier: 'high',
    animate: false,
    transitions: false,
    markerDetail: 'full',
    selectionOutline: true,
  })
})

test('EffectResourceTracker keeps ownership explicit and disposal idempotent', () => {
  let disposals = 0
  const resource = { dispose: () => { disposals += 1 } }
  const tracker = new EffectResourceTracker()

  expect(tracker.track(resource)).toBe(resource)
  tracker.track(resource)
  expect(tracker.size).toBe(1)
  expect(tracker.has(resource)).toBe(true)

  tracker.untrack(resource)
  expect(tracker.size).toBe(0)
  expect(tracker.has(resource)).toBe(false)
  tracker.disposeAll()
  expect(disposals).toBe(0)

  tracker.track(resource)
  const root = new THREE.Group()
  const child = new THREE.Group()
  root.add(child)
  const effect = attachEffectResources(child, tracker)

  expect(effect.userData.bot8EffectOwner).toBe(true)
  expect(effect.effectResources).toBe(tracker)
  expect(countEffectResources(root)).toEqual({ trackers: 1, resources: 1 })

  disposeEffectResources(root)
  disposeEffectResources(root)
  effect.disposeEffect()
  expect(disposals).toBe(1)
  expect(tracker.size).toBe(0)
  expect(countEffectResources(root)).toEqual({ trackers: 1, resources: 0 })
})

test('selection outline shares source geometry but owns and releases only its material', () => {
  const sourceGeometry = new THREE.BufferGeometry()
  sourceGeometry.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, 0,
    1, 0, 0,
    0, 1, 0,
  ], 3))
  const sourceMaterial = new THREE.MeshBasicMaterial()
  const source = new THREE.Mesh(sourceGeometry, sourceMaterial)
  source.name = 'fixture-source'
  source.userData.structureId = SOURCE_ID
  source.renderOrder = 3
  source.frustumCulled = false

  const sourceVersion = sourceMaterial.version
  const outline = createSelectionOutline(source, { color: '#ff8800', thickness: 2, opacity: 0.5 })
  const outlineMaterial = outline.material as THREE.ShaderMaterial

  expect(outline.geometry).toBe(sourceGeometry)
  expect(outlineMaterial).toBeInstanceOf(THREE.ShaderMaterial)
  expect(outlineMaterial).not.toBe(sourceMaterial)
  expect(outlineMaterial.side).toBe(THREE.BackSide)
  expect(outlineMaterial.transparent).toBe(true)
  expect(outlineMaterial.depthWrite).toBe(false)
  expect(outlineMaterial.uniforms.uColor.value.equals(new THREE.Color('#ff8800'))).toBe(true)
  expect(outlineMaterial.uniforms.uThickness.value).toBe(2)
  expect(outlineMaterial.uniforms.uOpacity.value).toBe(0.5)
  expect(outline.renderOrder).toBe(2)
  expect(outline.frustumCulled).toBe(false)
  expect(outline.userData.bot8PointerTransparent).toBe(true)
  expect(outline.userData.bot8SourceStructureId).toBe(SOURCE_ID)
  expect(outline.raycast(new THREE.Raycaster(), [])).toBeUndefined()
  expect(sourceMaterial.version).toBe(sourceVersion)
  expect(countEffectResources(outline)).toEqual({ trackers: 1, resources: 1 })

  const outlineVersion = outlineMaterial.version
  updateSelectionOutline(outline, { color: '#00ff00', thickness: 3, opacity: 0.25 })
  expect(outlineMaterial.uniforms.uColor.value.equals(new THREE.Color('#00ff00'))).toBe(true)
  expect(outlineMaterial.uniforms.uThickness.value).toBe(3)
  expect(outlineMaterial.uniforms.uOpacity.value).toBe(0.25)
  expect(outlineMaterial.version).toBe(outlineVersion)
  expect(sourceMaterial.version).toBe(sourceVersion)

  const disposed = { outline: 0, source: 0, geometry: 0 }
  outlineMaterial.dispose = () => { disposed.outline += 1 }
  sourceMaterial.dispose = () => { disposed.source += 1 }
  sourceGeometry.dispose = () => { disposed.geometry += 1 }

  outline.disposeEffect()
  outline.disposeEffect()
  expect(disposed).toEqual({ outline: 1, source: 0, geometry: 0 })
  expect(countEffectResources(outline)).toEqual({ trackers: 1, resources: 0 })
})

test('anatomy validators reject missing, malformed, and unreviewed records', () => {
  expect(isReviewedClaim(REVIEWED_CLAIM)).toBe(true)
  expect(isReviewedClaim(PENDING_CLAIM)).toBe(false)
  expect(isReviewedClaim({ referenceId: '   ', reviewStatus: 'reviewed' })).toBe(false)
  expect(isReviewedClaim(undefined)).toBe(false)

  const validAttachments = [attachment(), attachment({ role: 'insertion' })]
  expect(validateAttachmentSites(validAttachments)).toEqual({ verified: validAttachments, rejected: [] })
  expect(isRenderableAttachment(attachment())).toBe(true)
  expect(hasAttachmentConnector(attachment())).toBe(true)
  expect(isRenderableAttachment(attachment({ localPosition: undefined }))).toBe(false)
  expect(hasAttachmentConnector(attachment({ targetLocalPosition: undefined }))).toBe(false)

  const badAttachments = [
    attachment({ structureId: '' }),
    attachment({ role: 'other' as AttachmentSite['role'] }),
    attachment({ targetStructureId: '   ' }),
    attachment({ siteLabel: '' }),
    attachment({ localPosition: [0, Number.NaN, 0] }),
    attachment({ targetLocalPosition: [0, 0] as unknown as AttachmentSite['targetLocalPosition'] }),
    attachment({ claim: PENDING_CLAIM }),
    attachment({ claim: { referenceId: '   ', reviewStatus: 'reviewed' } }),
  ]
  const attachmentResult = validateAttachmentSites(badAttachments)
  expect(attachmentResult.verified).toEqual([])
  expect(attachmentResult.rejected.map((entry) => entry.reason)).toEqual([
    'missing structureId',
    'invalid attachment role',
    'missing targetStructureId',
    'missing siteLabel',
    'invalid localPosition',
    'invalid targetLocalPosition',
    'claim is not reviewed',
    'claim is not reviewed',
  ])

  const validActions = [action(), action({ space: 'world' })]
  expect(validateActionIndicators(validActions)).toEqual({ verified: validActions, rejected: [] })
  expect(isRenderableAction(action())).toBe(true)
  expect(isRenderableAction(action({ anchorLocalPosition: undefined }))).toBe(false)

  const badActions = [
    action({ structureId: '' }),
    action({ actionLabel: '' }),
    action({ jointLabel: '   ' }),
    action({ direction: [0, Number.NaN, 0] }),
    action({ direction: [0, 0, 0] }),
    action({ space: 'invalid' as ActionIndicatorRecord['space'] }),
    action({ anchorLocalPosition: [1, 2] as unknown as ActionIndicatorRecord['anchorLocalPosition'] }),
    action({ claim: PENDING_CLAIM }),
  ]
  const actionResult = validateActionIndicators(badActions)
  expect(actionResult.verified).toEqual([])
  expect(actionResult.rejected.map((entry) => entry.reason)).toEqual([
    'missing structureId',
    'missing actionLabel',
    'missing jointLabel',
    'invalid direction',
    'zero-length direction',
    'invalid direction space',
    'invalid anchorLocalPosition',
    'claim is not reviewed',
  ])
})

test('attachment markers use only supplied data and meshes, then release only owned resources', () => {
  const sourceMesh = viewerMesh(SOURCE_ID)
  sourceMesh.position.x = 1
  const targetMesh = viewerMesh(TARGET_ID)
  targetMesh.position.x = -1
  const meshes = new Map([[SOURCE_ID, sourceMesh], [TARGET_ID, targetMesh]])
  const supplied = attachment({ localPosition: [0.25, 0, 0], targetLocalPosition: [-0.25, 0, 0] })
  const unresolvable = attachment({ structureId: 'fixture:missing' })

  const unrenderable = createAttachmentMarkers([unresolvable], {
    meshesByStructureId: meshes,
  })
  expect(unrenderable.verifiedCount).toBe(1)
  expect(unrenderable.renderableCount).toBe(0)
  expect(unrenderable.connectorCount).toBe(0)
  expect(countEffectResources(unrenderable)).toEqual({ trackers: 1, resources: 0 })
  unrenderable.disposeEffect()

  const markers = createAttachmentMarkers([supplied, attachment({ structureId: '', claim: PENDING_CLAIM })], {
    meshesByStructureId: meshes,
    structureId: SOURCE_ID,
    quality: resolveEffectQuality(),
  })
  expect(markers.verifiedCount).toBe(1)
  expect(markers.rejectedCount).toBe(1)
  expect(markers.renderableCount).toBe(1)
  expect(markers.connectorCount).toBe(1)
  expect(markers.activeStructureId).toBe(SOURCE_ID)
  expect(countEffectResources(markers)).toEqual({ trackers: 1, resources: 5 })

  const markerMeshes = effectChildren(markers).filter((child): child is THREE.Mesh => child instanceof THREE.Mesh)
  expect(markerMeshes).toHaveLength(1)
  expect(markerMeshes[0].geometry).toBeInstanceOf(THREE.SphereGeometry)
  expect(markerMeshes[0].userData.bot8Anatomy).toEqual({
    kind: 'attachment',
    role: supplied.role,
    structureId: supplied.structureId,
    targetStructureId: supplied.targetStructureId,
    siteLabel: supplied.siteLabel,
    referenceId: supplied.claim.referenceId,
  })
  expect(Object.keys(markerMeshes[0].userData.bot8Anatomy).sort()).toEqual([
    'kind', 'referenceId', 'role', 'siteLabel', 'structureId', 'targetStructureId',
  ])
  expect(markerMeshes[0].position.x).toBeCloseTo(1.25, 6)

  const connectors = markers.children.find((child): child is THREE.LineSegments => child instanceof THREE.LineSegments)
  expect(connectors).toBeDefined()
  if (!connectors) throw new Error('Attachment connectors were not allocated.')
  expect(connectors.visible).toBe(true)
  expect(connectors.geometry.drawRange.count).toBe(2)
  expect(positionArray(connectors)[0]).toBeCloseTo(1.25, 6)
  expect(positionArray(connectors)[3]).toBeCloseTo(-1.25, 6)

  sourceMesh.position.x = 2
  markers.refresh()
  expect(markerMeshes[0].position.x).toBeCloseTo(2.25, 6)
  expect(positionArray(connectors)[0]).toBeCloseTo(2.25, 6)

  markers.setStructureId(null)
  expect(markers.activeStructureId).toBeNull()
  expect(connectors.visible).toBe(false)
  expect(connectors.geometry.drawRange.count).toBe(0)

  const lowDetail = createAttachmentMarkers([supplied], {
    meshesByStructureId: meshes,
    quality: resolveEffectQuality({ tier: 'low' }),
  })
  const lowMeshes = effectChildren(lowDetail).filter((child): child is THREE.Mesh => child instanceof THREE.Mesh)
  expect(countEffectResources(lowDetail)).toEqual({ trackers: 1, resources: 5 })
  expect(lowMeshes).toHaveLength(1)
  expect(lowMeshes[0].geometry).toBeInstanceOf(THREE.OctahedronGeometry)
  lowDetail.disposeEffect()

  const sourceMaterial = sourceMesh.material as THREE.Material
  let viewerDisposals = 0
  sourceMesh.geometry.dispose = () => { viewerDisposals += 1 }
  sourceMaterial.dispose = () => { viewerDisposals += 1 }
  targetMesh.geometry.dispose = () => { viewerDisposals += 1 }
  ;(targetMesh.material as THREE.Material).dispose = () => { viewerDisposals += 1 }

  markers.disposeEffect()
  markers.disposeEffect()
  expect(countEffectResources(markers)).toEqual({ trackers: 1, resources: 0 })
  expect(markers.children).toHaveLength(0)
  expect(viewerDisposals).toBe(0)
})

test('action indicators use only supplied data and meshes and honor the low-tier policy', () => {
  const sourceMesh = viewerMesh(SOURCE_ID)
  sourceMesh.position.x = 1
  const meshes = new Map([[SOURCE_ID, sourceMesh]])
  const supplied = action({ direction: [0, 1, 0], anchorLocalPosition: [0.2, 0, 0] })
  const missingMesh = action({ structureId: 'fixture:missing' })

  const unrenderable = createActionIndicators([missingMesh], { meshesByStructureId: meshes })
  expect(unrenderable.verifiedCount).toBe(1)
  expect(unrenderable.renderableCount).toBe(0)
  expect(countEffectResources(unrenderable)).toEqual({ trackers: 1, resources: 0 })
  unrenderable.disposeEffect()

  const indicators = createActionIndicators([supplied, action({ actionLabel: '' })], {
    meshesByStructureId: meshes,
    structureId: SOURCE_ID,
    quality: resolveEffectQuality(),
  })
  expect(indicators.verifiedCount).toBe(1)
  expect(indicators.rejectedCount).toBe(1)
  expect(indicators.renderableCount).toBe(1)
  expect(indicators.activeStructureId).toBe(SOURCE_ID)
  expect(countEffectResources(indicators)).toEqual({ trackers: 1, resources: 4 })

  const tips = effectChildren(indicators).filter((child): child is THREE.Mesh => child instanceof THREE.Mesh)
  expect(tips).toHaveLength(1)
  expect(tips[0].geometry).toBeInstanceOf(THREE.ConeGeometry)
  expect(tips[0].userData.bot8Anatomy).toEqual({
    kind: 'action',
    structureId: supplied.structureId,
    actionLabel: supplied.actionLabel,
    jointLabel: supplied.jointLabel,
    referenceId: supplied.claim.referenceId,
  })
  expect(Object.keys(tips[0].userData.bot8Anatomy).sort()).toEqual([
    'actionLabel', 'jointLabel', 'kind', 'referenceId', 'structureId',
  ])

  const lines = indicators.children.find((child): child is THREE.LineSegments => child instanceof THREE.LineSegments)
  expect(lines).toBeDefined()
  if (!lines) throw new Error('Action direction lines were not allocated.')
  expect(lines.visible).toBe(true)
  expect(lines.geometry.drawRange.count).toBe(2)
  expect(positionArray(lines)[0]).toBeCloseTo(1.2, 6)
  expect(positionArray(lines)[4]).toBeCloseTo(0.44, 6)

  sourceMesh.position.y = 1
  indicators.refresh()
  expect(positionArray(lines)[1]).toBeCloseTo(1, 6)
  expect(positionArray(lines)[4]).toBeCloseTo(1.44, 6)

  indicators.setStructureId(null)
  expect(indicators.activeStructureId).toBeNull()
  expect(lines.visible).toBe(false)
  expect(lines.geometry.drawRange.count).toBe(0)

  const lowDetail = createActionIndicators([supplied], {
    meshesByStructureId: meshes,
    quality: resolveEffectQuality({ reducedMotion: true, tier: 'low' }),
  })
  expect(countEffectResources(lowDetail)).toEqual({ trackers: 1, resources: 2 })
  expect(effectChildren(lowDetail).filter((child) => child instanceof THREE.Mesh)).toEqual([])
  lowDetail.disposeEffect()

  const sourceMaterial = sourceMesh.material as THREE.Material
  let viewerDisposals = 0
  sourceMesh.geometry.dispose = () => { viewerDisposals += 1 }
  sourceMaterial.dispose = () => { viewerDisposals += 1 }

  indicators.disposeEffect()
  indicators.disposeEffect()
  expect(countEffectResources(indicators)).toEqual({ trackers: 1, resources: 0 })
  expect(indicators.children).toHaveLength(0)
  expect(viewerDisposals).toBe(0)
})
