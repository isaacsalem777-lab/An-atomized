import { expect, test } from '@playwright/test'
import * as THREE from 'three'
import { applyCameraGestureCommand } from '../src/gestures/cameraControlAdapter'
import { DEFAULT_COORDINATE_CONFIG, mapNormalizedToViewport } from '../src/gestures/coordinates'
import { classifyHandPose } from '../src/gestures/gestureClassifier'
import { HandIdentityTracker } from '../src/gestures/handIdentity'
import { LowLightAdapter } from '../src/gestures/lowLight'
import { GestureStateMachine } from '../src/gestures/stateMachine'
import { raycastAnatomyAtViewportPoint } from '../src/gestures/structureSelection'
import { LANDMARK_INDICES, type HandSide, type LandmarkPoint, type RawHandDetection } from '../src/gestures/types'
import { anatomyIds } from '../src/data/anatomy'

function buildHandLandmarks(opts: {
  cx?: number
  cy?: number
  scale?: number
  pinch?: 'index' | 'middle' | 'ring' | 'none'
  pointing?: boolean
  indexPinchDist?: number
} = {}): LandmarkPoint[] {
  const cx = opts.cx ?? 0.5
  const cy = opts.cy ?? 0.5
  const s = opts.scale ?? 0.16

  // Base neutral open-palm pose in normalized camera coordinates
  const pts: LandmarkPoint[] = Array.from({ length: 21 }, () => ({ x: cx, y: cy, z: 0 }))
  pts[LANDMARK_INDICES.WRIST] = { x: cx, y: cy + s * 0.9, z: 0 }
  pts[LANDMARK_INDICES.THUMB_CMC] = { x: cx - s * 0.35, y: cy + s * 0.65, z: 0 }
  pts[LANDMARK_INDICES.THUMB_MCP] = { x: cx - s * 0.5, y: cy + s * 0.38, z: 0 }
  pts[LANDMARK_INDICES.THUMB_IP] = { x: cx - s * 0.55, y: cy + s * 0.14, z: 0 }
  pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx - s * 0.52, y: cy - s * 0.05, z: 0 }

  pts[LANDMARK_INDICES.INDEX_MCP] = { x: cx - s * 0.28, y: cy + s * 0.05, z: 0 }
  pts[LANDMARK_INDICES.INDEX_PIP] = { x: cx - s * 0.3, y: cy - s * 0.35, z: 0 }
  pts[LANDMARK_INDICES.INDEX_DIP] = { x: cx - s * 0.31, y: cy - s * 0.6, z: 0 }
  pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx - s * 0.32, y: cy - s * 0.85, z: 0 }

  pts[LANDMARK_INDICES.MIDDLE_MCP] = { x: cx - s * 0.05, y: cy - s * 0.02, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_PIP] = { x: cx - s * 0.05, y: cy - s * 0.45, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_DIP] = { x: cx - s * 0.05, y: cy - s * 0.72, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.05, y: cy - s * 0.96, z: 0 }

  pts[LANDMARK_INDICES.RING_MCP] = { x: cx + s * 0.18, y: cy + s * 0.04, z: 0 }
  pts[LANDMARK_INDICES.RING_PIP] = { x: cx + s * 0.19, y: cy - s * 0.38, z: 0 }
  pts[LANDMARK_INDICES.RING_DIP] = { x: cx + s * 0.2, y: cy - s * 0.64, z: 0 }
  pts[LANDMARK_INDICES.RING_TIP] = { x: cx + s * 0.21, y: cy - s * 0.88, z: 0 }

  pts[LANDMARK_INDICES.PINKY_MCP] = { x: cx + s * 0.4, y: cy + s * 0.14, z: 0 }
  pts[LANDMARK_INDICES.PINKY_PIP] = { x: cx + s * 0.42, y: cy - s * 0.2, z: 0 }
  pts[LANDMARK_INDICES.PINKY_DIP] = { x: cx + s * 0.43, y: cy - s * 0.42, z: 0 }
  pts[LANDMARK_INDICES.PINKY_TIP] = { x: cx + s * 0.44, y: cy - s * 0.62, z: 0 }

  if (opts.pointing) {
    // Index stays extended; middle, ring, pinky curl cleanly into palm
    pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.05, y: cy + s * 0.22, z: 0 }
    pts[LANDMARK_INDICES.MIDDLE_DIP] = { x: cx - s * 0.05, y: cy + s * 0.12, z: 0 }
    pts[LANDMARK_INDICES.RING_TIP] = { x: cx + s * 0.18, y: cy + s * 0.24, z: 0 }
    pts[LANDMARK_INDICES.RING_DIP] = { x: cx + s * 0.18, y: cy + s * 0.14, z: 0 }
    pts[LANDMARK_INDICES.PINKY_TIP] = { x: cx + s * 0.38, y: cy + s * 0.28, z: 0 }
    pts[LANDMARK_INDICES.PINKY_DIP] = { x: cx + s * 0.38, y: cy + s * 0.18, z: 0 }
  }

  if (opts.pinch === 'index') {
    const d = opts.indexPinchDist ?? s * 0.12
    pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx - s * 0.28, y: cy - s * 0.3, z: 0 }
    pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx - s * 0.28 + d, y: cy - s * 0.3, z: 0 }
  } else if (opts.pinch === 'middle') {
    pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx - s * 0.12, y: cy - s * 0.35, z: 0 }
    pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.1, y: cy - s * 0.35, z: 0 }
    // Keep index comfortably away from thumb
    pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx - s * 0.5, y: cy - s * 0.85, z: 0 }
  } else if (opts.pinch === 'ring') {
    pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx + s * 0.05, y: cy - s * 0.35, z: 0 }
    pts[LANDMARK_INDICES.RING_TIP] = { x: cx + s * 0.07, y: cy - s * 0.35, z: 0 }
    pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx - s * 0.5, y: cy - s * 0.85, z: 0 }
    pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.15, y: cy - s * 0.96, z: 0 }
  } else if (opts.indexPinchDist !== undefined) {
    pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx - s * 0.28, y: cy - s * 0.3, z: 0 }
    pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx - s * 0.28 + opts.indexPinchDist, y: cy - s * 0.3, z: 0 }
  }

  return pts
}

function det(landmarks: LandmarkPoint[], handedness: HandSide = 'Right', score = 0.92): RawHandDetection {
  return { landmarks, handedness, score }
}

function stepFrame(
  sm: GestureStateMachine,
  detections: RawHandDetection[],
  timestampMs: number,
  extra: Partial<Parameters<GestureStateMachine['step']>[0]> = {},
) {
  return sm.step({
    enabled: true,
    initializing: false,
    cameraError: null,
    lightingStatus: 'ok',
    detections,
    timestampMs,
    coordinateConfig: DEFAULT_COORDINATE_CONFIG,
    allowSelection: true,
    ...extra,
  })
}

test('single-hand rotation works identically for left and right hands without initial baseline jump', () => {
  for (const side of ['Left', 'Right'] as const) {
    const sm = new GestureStateMachine()
    const f1 = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.6, cy: 0.5, pinch: 'index' }), side)], 100)
    expect(f1.cameraCommand.kind).toBe('none')

    // Second frame confirms gesture and establishes baseline with zero camera jump
    const f2 = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.6, cy: 0.5, pinch: 'index' }), side)], 140)
    expect(f2.state).toBe('rotating')
    expect(f2.cameraCommand).toEqual({ kind: 'none' })

    // Move hand right (raw x decreases because mirrored=true maps 1-x) and up (raw y decreases)
    const f3 = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.45, cy: 0.4, pinch: 'index' }), side)], 180)
    expect(f3.state).toBe('rotating')
    expect(f3.cameraCommand.kind).toBe('rotate')
    if (f3.cameraCommand.kind === 'rotate') {
      expect(f3.cameraCommand.deltaYaw).toBeLessThan(0)
      expect(f3.cameraCommand.deltaPitch).toBeGreaterThan(0)
    }

    // Release pinch terminates rotation immediately
    stepFrame(sm, [det(buildHandLandmarks({ cx: 0.45, cy: 0.4, pinch: 'none' }), side)], 220)
    const f4 = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.45, cy: 0.4, pinch: 'none' }), side)], 260)
    expect(f4.state).toBe('idle')
    expect(f4.cameraCommand).toEqual({ kind: 'none' })
  }
})

test('single-hand pan translates camera and focus target coherently in all 4 screen-relative directions', () => {
  const sm = new GestureStateMachine()
  stepFrame(sm, [det(buildHandLandmarks({ cx: 0.5, cy: 0.5, pinch: 'middle' }), 'Right')], 100)
  const baseline = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.5, cy: 0.5, pinch: 'middle' }), 'Right')], 140)
  expect(baseline.state).toBe('panning')
  expect(baseline.cameraCommand).toEqual({ kind: 'none' })

  const directions = [
    { cx: 0.38, cy: 0.5, expectSignX: 1, expectSignY: 0 }, // raw x down -> mirrored right
    { cx: 0.5, cy: 0.5, expectSignX: -1, expectSignY: 0 }, // mirrored left
    { cx: 0.5, cy: 0.38, expectSignX: 0, expectSignY: -1 }, // up (normY decreases)
    { cx: 0.5, cy: 0.5, expectSignX: 0, expectSignY: 1 }, // down (normY increases)
  ]

  let t = 180
  for (const dir of directions) {
    const out = stepFrame(sm, [det(buildHandLandmarks({ cx: dir.cx, cy: dir.cy, pinch: 'middle' }), 'Right')], t)
    expect(out.state).toBe('panning')
    expect(out.cameraCommand.kind).toBe('pan')
    if (out.cameraCommand.kind === 'pan') {
      if (dir.expectSignX !== 0) expect(Math.sign(out.cameraCommand.deltaX)).toBe(dir.expectSignX)
      if (dir.expectSignY !== 0) expect(Math.sign(out.cameraCommand.deltaY)).toBe(dir.expectSignY)
    }
    t += 40
  }

  // Verify camera adapter preserves orientation and distance during screen-relative pan
  const camera = new THREE.PerspectiveCamera(37, 800 / 600, 0.1, 100)
  camera.position.set(3, 2, 6)
  const target = new THREE.Vector3(0, 0, 0)
  camera.lookAt(target)
  const initialDistance = camera.position.distanceTo(target)
  const initialQuat = camera.quaternion.clone()

  applyCameraGestureCommand(
    { camera, target, minDistance: 1, maxDistance: 20, viewportWidth: 800, viewportHeight: 600 },
    { kind: 'pan', deltaX: 0.1, deltaY: -0.08 },
  )
  expect(camera.position.distanceTo(target)).toBeCloseTo(initialDistance, 5)
  expect(camera.quaternion.angleTo(initialQuat)).toBeLessThan(1e-5)
  expect(target.length()).toBeGreaterThan(0.1)
})

test('single-hand zoom scales distance proportionally and respects zoom limits', () => {
  const sm = new GestureStateMachine()
  stepFrame(sm, [det(buildHandLandmarks({ cx: 0.5, cy: 0.5, pinch: 'ring' }), 'Right')], 100)
  const baseline = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.5, cy: 0.5, pinch: 'ring' }), 'Right')], 140)
  expect(baseline.state).toBe('zooming')

  // Move up -> zoom in (zoomScale < 1)
  const zoomIn = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.5, cy: 0.36, pinch: 'ring' }), 'Right')], 180)
  expect(zoomIn.cameraCommand.kind).toBe('zoom')
  if (zoomIn.cameraCommand.kind === 'zoom') expect(zoomIn.cameraCommand.zoomScale).toBeLessThan(1)

  // Move down -> zoom out (zoomScale > 1)
  const zoomOut = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.5, cy: 0.54, pinch: 'ring' }), 'Right')], 220)
  expect(zoomOut.cameraCommand.kind).toBe('zoom')
  if (zoomOut.cameraCommand.kind === 'zoom') expect(zoomOut.cameraCommand.zoomScale).toBeGreaterThan(1)

  // Camera adapter clamps strictly inside [minDistance, maxDistance]
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100)
  camera.position.set(0, 0, 5)
  const target = new THREE.Vector3(0, 0, 0)
  for (let i = 0; i < 30; i += 1) {
    applyCameraGestureCommand(
      { camera, target, minDistance: 2, maxDistance: 10, viewportWidth: 800, viewportHeight: 600 },
      { kind: 'zoom', zoomScale: 0.85 },
    )
  }
  expect(camera.position.distanceTo(target)).toBeCloseTo(2, 5)
  for (let i = 0; i < 30; i += 1) {
    applyCameraGestureCommand(
      { camera, target, minDistance: 2, maxDistance: 10, viewportWidth: 800, viewportHeight: 600 },
      { kind: 'zoom', zoomScale: 1.15 },
    )
  }
  expect(camera.position.distanceTo(target)).toBeCloseTo(10, 5)
})

test('two-handed pan, zoom, simultaneous pan+zoom, and angle invariance work cleanly', () => {
  const sm = new GestureStateMachine()
  const leftStart = buildHandLandmarks({ cx: 0.65, cy: 0.5, pinch: 'index' })
  const rightStart = buildHandLandmarks({ cx: 0.35, cy: 0.5, pinch: 'index' })

  stepFrame(sm, [det(leftStart, 'Left'), det(rightStart, 'Right')], 100)
  const base = stepFrame(sm, [det(leftStart, 'Left'), det(rightStart, 'Right')], 140)
  expect(base.state).toBe('two-hand')
  expect(base.cameraCommand).toEqual({ kind: 'none' })

  // Move both hands right together (mirrored: raw cx decreases) without changing separation -> pan only
  const panOnly = stepFrame(
    sm,
    [
      det(buildHandLandmarks({ cx: 0.55, cy: 0.5, pinch: 'index' }), 'Left'),
      det(buildHandLandmarks({ cx: 0.25, cy: 0.5, pinch: 'index' }), 'Right'),
    ],
    180,
  )
  expect(panOnly.cameraCommand.kind).toBe('two-hand')
  if (panOnly.cameraCommand.kind === 'two-hand') {
    expect(panOnly.cameraCommand.panDeltaX).toBeGreaterThan(0)
    expect(panOnly.cameraCommand.zoomScale).toBe(1)
  }

  // Holding perfectly still after a pan must not emit residual pan while filters settle.
  const settledA = stepFrame(
    sm,
    [
      det(buildHandLandmarks({ cx: 0.55, cy: 0.5, pinch: 'index' }), 'Left'),
      det(buildHandLandmarks({ cx: 0.25, cy: 0.5, pinch: 'index' }), 'Right'),
    ],
    205,
  )
  const settledB = stepFrame(
    sm,
    [
      det(buildHandLandmarks({ cx: 0.55, cy: 0.5, pinch: 'index' }), 'Left'),
      det(buildHandLandmarks({ cx: 0.25, cy: 0.5, pinch: 'index' }), 'Right'),
    ],
    245,
  )
  expect(settledA.cameraCommand).toEqual({ kind: 'two-hand', panDeltaX: 0, panDeltaY: 0, zoomScale: 1 })
  expect(settledB.cameraCommand).toEqual({ kind: 'two-hand', panDeltaX: 0, panDeltaY: 0, zoomScale: 1 })
  const zoomOnly = stepFrame(
    sm,
    [
      det(buildHandLandmarks({ cx: 0.65, cy: 0.5, pinch: 'index' }), 'Left'),
      det(buildHandLandmarks({ cx: 0.15, cy: 0.5, pinch: 'index' }), 'Right'),
    ],
    285,
  )
  expect(zoomOnly.cameraCommand.kind).toBe('two-hand')
  if (zoomOnly.cameraCommand.kind === 'two-hand') {
    expect(Math.abs(zoomOnly.cameraCommand.panDeltaX)).toBeLessThan(0.01)
    expect(zoomOnly.cameraCommand.zoomScale).toBeLessThan(1)
  }

  // Simultaneous spread + move left (raw cx increases) -> panDeltaX < 0 and zoomScale < 1 simultaneously
  const both = stepFrame(
    sm,
    [
      det(buildHandLandmarks({ cx: 0.82, cy: 0.5, pinch: 'index' }), 'Left'),
      det(buildHandLandmarks({ cx: 0.14, cy: 0.5, pinch: 'index' }), 'Right'),
    ],
    325,
  )
  expect(both.cameraCommand.kind).toBe('two-hand')
  if (both.cameraCommand.kind === 'two-hand') {
    expect(both.cameraCommand.panDeltaX).toBeLessThan(0)
    expect(both.cameraCommand.zoomScale).toBeLessThan(1)
  }

  // Changing angle between hands (tilted vertically) produces zero camera roll
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100)
  camera.position.set(0, 0, 8)
  const target = new THREE.Vector3(0, 0, 0)
  camera.lookAt(target)
  const upBefore = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion)
  applyCameraGestureCommand(
    { camera, target, minDistance: 1, maxDistance: 20, viewportWidth: 800, viewportHeight: 600 },
    { kind: 'two-hand', panDeltaX: 0.05, panDeltaY: 0.03, zoomScale: 0.92 },
  )
  const upAfter = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion)
  expect(upAfter.distanceTo(upBefore)).toBeLessThan(1e-5)
})

test('two-hand geometric filtering isolates settling, pure zoom, and pure pan', () => {
  const sm = new GestureStateMachine()
  const pair = (leftCx: number, rightCx: number) => [
    det(buildHandLandmarks({ cx: leftCx, cy: 0.5, pinch: 'index' }), 'Left'),
    det(buildHandLandmarks({ cx: rightCx, cy: 0.5, pinch: 'index' }), 'Right'),
  ]

  stepFrame(sm, pair(0.6, 0.4), 100)
  expect(stepFrame(sm, pair(0.6, 0.4), 140).cameraCommand).toEqual({ kind: 'none' })

  const pan = stepFrame(sm, pair(0.5, 0.3), 180)
  expect(pan.cameraCommand.kind).toBe('two-hand')
  if (pan.cameraCommand.kind === 'two-hand') {
    expect(pan.cameraCommand.panDeltaX).toBeGreaterThan(0)
    expect(pan.cameraCommand.panDeltaY).toBe(0)
    expect(pan.cameraCommand.zoomScale).toBe(1)
  }

  for (const t of [205, 245]) {
    const hold = stepFrame(sm, pair(0.5, 0.3), t)
    expect(hold.cameraCommand).toEqual({ kind: 'two-hand', panDeltaX: 0, panDeltaY: 0, zoomScale: 1 })
  }

  const zoom = stepFrame(sm, pair(0.6, 0.2), 285)
  expect(zoom.cameraCommand.kind).toBe('two-hand')
  if (zoom.cameraCommand.kind === 'two-hand') {
    expect(zoom.cameraCommand.panDeltaX).toBe(0)
    expect(zoom.cameraCommand.panDeltaY).toBe(0)
    expect(zoom.cameraCommand.zoomScale).toBeLessThan(1)
  }

  for (const t of [310, 350]) {
    const hold = stepFrame(sm, pair(0.6, 0.2), t)
    expect(hold.cameraCommand).toEqual({ kind: 'two-hand', panDeltaX: 0, panDeltaY: 0, zoomScale: 1 })
  }

  const panAgain = stepFrame(sm, pair(0.52, 0.12), 390)
  expect(panAgain.cameraCommand.kind).toBe('two-hand')
  if (panAgain.cameraCommand.kind === 'two-hand') {
    expect(panAgain.cameraCommand.panDeltaX).toBeGreaterThan(0)
    expect(panAgain.cameraCommand.zoomScale).toBe(1)
  }
})

test('pinch hysteresis, gesture conflicts, array reordering, and 1<->2 hand transitions remain stable', () => {
  // Pinch hysteresis: enter at 0.33 palmScale, stay active at 0.45 palmScale, release at 0.66 palmScale
  const scale = 0.16
  const pEnter = classifyHandPose(buildHandLandmarks({ scale, indexPinchDist: scale * 0.28 }), {
    index: false,
    middle: false,
    ring: false,
  })
  expect(pEnter.pinch.index).toBe(true)
  const pHold = classifyHandPose(buildHandLandmarks({ scale, indexPinchDist: scale * 0.38 }), pEnter.pinch)
  expect(pHold.pinch.index).toBe(true)
  const pExit = classifyHandPose(buildHandLandmarks({ scale, indexPinchDist: scale * 0.56 }), pHold.pinch)
  expect(pExit.pinch.index).toBe(false)

  // Conflict: if both index and middle pinch thresholds are met, rotation wins and middle pan is suppressed
  const conflictPts = buildHandLandmarks({ scale: 0.16, pinch: 'index' })
  conflictPts[LANDMARK_INDICES.MIDDLE_TIP] = { ...conflictPts[LANDMARK_INDICES.THUMB_TIP] }
  const conflictPose = classifyHandPose(conflictPts)
  expect(conflictPose.intent).toBe('rotate')
  expect(conflictPose.pinch.middle).toBe(false)

  // Array reordering: swapped detection array order preserves stable trackIds
  const tracker = new HandIdentityTracker()
  const leftPts = buildHandLandmarks({ cx: 0.72, cy: 0.5 })
  const rightPts = buildHandLandmarks({ cx: 0.28, cy: 0.5 })
  const t1 = tracker.update([det(leftPts, 'Left'), det(rightPts, 'Right')], 100)
  const t2 = tracker.update([det(rightPts, 'Right'), det(leftPts, 'Left')], 135)
  expect(t2.map((h) => [h.trackId, h.stableHandedness])).toEqual(
    t1.map((h) => [h.trackId, h.stableHandedness]),
  )

  // 1-hand -> 2-hand -> 1-hand transitions establish fresh baselines with zero delta jump
  const sm = new GestureStateMachine()
  stepFrame(sm, [det(buildHandLandmarks({ cx: 0.35, cy: 0.5, pinch: 'index' }), 'Right')], 100)
  stepFrame(sm, [det(buildHandLandmarks({ cx: 0.35, cy: 0.5, pinch: 'index' }), 'Right')], 140)
  const enterTwo = stepFrame(
    sm,
    [
      det(buildHandLandmarks({ cx: 0.35, cy: 0.5, pinch: 'index' }), 'Right'),
      det(buildHandLandmarks({ cx: 0.7, cy: 0.5, pinch: 'index' }), 'Left'),
    ],
    180,
  )
  // Confirm second hand
  const confirmTwo = stepFrame(
    sm,
    [
      det(buildHandLandmarks({ cx: 0.35, cy: 0.5, pinch: 'index' }), 'Right'),
      det(buildHandLandmarks({ cx: 0.7, cy: 0.5, pinch: 'index' }), 'Left'),
    ],
    220,
  )
  expect(enterTwo.cameraCommand).toEqual({ kind: 'none' })
  expect(confirmTwo.state).toBe('two-hand')
  expect(confirmTwo.cameraCommand).toEqual({ kind: 'none' })

  // Release left hand -> back to single-hand rotating with fresh baseline (zero jump)
  stepFrame(
    sm,
    [
      det(buildHandLandmarks({ cx: 0.25, cy: 0.5, pinch: 'index' }), 'Right'),
      det(buildHandLandmarks({ cx: 0.7, cy: 0.5, pinch: 'none' }), 'Left'),
    ],
    260,
  )
  const backToOne = stepFrame(
    sm,
    [
      det(buildHandLandmarks({ cx: 0.25, cy: 0.5, pinch: 'index' }), 'Right'),
      det(buildHandLandmarks({ cx: 0.7, cy: 0.5, pinch: 'none' }), 'Left'),
    ],
    300,
  )
  expect(backToOne.state).toBe('rotating')
  expect(backToOne.cameraCommand).toEqual({ kind: 'none' })
})

test('pointing dwell selects once after 400ms, cancels on movement/leave/loss, and prevents repeat triggers', () => {
  const sm = new GestureStateMachine()
  const targetA = anatomyIds.frontalBone
  let currentHit: typeof targetA | null = targetA

  const pt = () => det(buildHandLandmarks({ cx: 0.5, cy: 0.5, pointing: true }), 'Right')

  stepFrame(sm, [pt()], 100, { raycastAtPoint: () => currentHit })
  const dwellStart = stepFrame(sm, [pt()], 140, { raycastAtPoint: () => currentHit })
  expect(dwellStart.state).toBe('dwell')
  expect(dwellStart.selectedAnatomyId).toBeNull()

  const midDwell = stepFrame(sm, [pt()], 340, { raycastAtPoint: () => currentHit })
  expect(midDwell.pointers[0].dwellProgress).toBeGreaterThan(0.4)
  expect(midDwell.selectedAnatomyId).toBeNull()

  const confirmed = stepFrame(sm, [pt()], 560, { raycastAtPoint: () => currentHit })
  expect(confirmed.selectedAnatomyId).toBe(targetA)

  // Staying on the same target does NOT re-trigger selection
  const repeatStay = stepFrame(sm, [pt()], 1100, { raycastAtPoint: () => currentHit })
  expect(repeatStay.selectedAnatomyId).toBeNull()

  // Approved product intent: repeats are blocked while dwelling, but a deliberate
  // leave-and-re-enter may re-select the same structure.
  currentHit = null
  const leftTarget = stepFrame(sm, [pt()], 1140, { raycastAtPoint: () => currentHit })
  expect(leftTarget.selectedAnatomyId).toBeNull()

  currentHit = targetA
  const reEnter = stepFrame(sm, [pt()], 1180, { raycastAtPoint: () => currentHit })
  expect(reEnter.state).toBe('dwell')

  // Moving beyond dwell tolerance resets dwell progress
  const movedFar = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.35, cy: 0.5, pointing: true }), 'Right')], 1240, {
    raycastAtPoint: () => currentHit,
  })
  expect(movedFar.selectedAnatomyId).toBeNull()
  expect(movedFar.pointers[0].dwellProgress).toBe(0)

  // Confidence drop / tracking loss cancels dwell and hides cursor
  const lost = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.35, cy: 0.5, pointing: true }), 'Right', 0.2)], 1280, {
    raycastAtPoint: () => currentHit,
  })
  expect(lost.state).toBe('interrupted')
  expect(lost.pointers).toHaveLength(0)
})

test('coordinates mirror, resize, and align displayed CSS cursor identically with 3D raycast NDC', () => {
  const configSmall = { ...DEFAULT_COORDINATE_CONFIG, viewportWidth: 640, viewportHeight: 480, mirrored: true }
  const configResized = { ...DEFAULT_COORDINATE_CONFIG, viewportWidth: 1280, viewportHeight: 720, mirrored: true }

  const pSmall = mapNormalizedToViewport(0.25, 0.4, configSmall)
  const pResized = mapNormalizedToViewport(0.25, 0.4, configResized)

  // Mirrored raw x=0.25 maps to right side (> 0.5)
  expect(pSmall.normX).toBeGreaterThan(0.5)
  expect(pSmall.cssX).toBeCloseTo(pSmall.normX * 640, 4)
  expect(pResized.cssX).toBeCloseTo(pResized.normX * 1280, 4)
  expect(pResized.ndcX).toBeCloseTo(pResized.normX * 2 - 1, 6)
  expect(pResized.ndcY).toBeCloseTo(-(pResized.normY * 2 - 1), 6)

  // Raycast using the exact mapped ViewportPoint hits a canonical anatomy mesh at that projected screen coordinate
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(37, 1280 / 720, 0.1, 100)
  camera.position.set(0, 0, 8)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), new THREE.MeshBasicMaterial())
  mesh.userData = { anatomyId: anatomyIds.frontalBone }
  // Project world (0,0,0) -> NDC (0,0), and verify raycast hits at center ViewportPoint
  scene.add(mesh)

  const centerPoint = mapNormalizedToViewport(0.5, 0.5, configResized)
  expect(raycastAnatomyAtViewportPoint(centerPoint, camera, scene)).toBe(anatomyIds.frontalBone)
})

test('near-edge clamped coordinates remain visible but cannot select anatomy', () => {
  const config = { ...DEFAULT_COORDINATE_CONFIG, viewportWidth: 800, viewportHeight: 600 }
  const edge = mapNormalizedToViewport(0.0632, 0.5, config)
  expect(edge.inBounds).toBe(true)
  expect(edge.selectable).toBe(false)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(37, 800 / 600, 0.1, 100)
  camera.position.set(0, 0, 8)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(100, 100, 1), new THREE.MeshBasicMaterial())
  mesh.userData = { anatomyId: anatomyIds.frontalBone }
  scene.add(mesh)

  expect(raycastAnatomyAtViewportPoint(edge, camera, scene)).toBeNull()
  expect(raycastAnatomyAtViewportPoint(mapNormalizedToViewport(0.5, 0.5, config), camera, scene)).toBe(
    anatomyIds.frontalBone,
  )
})

test('low-light adapter classifies normal, dim, and persistent insufficient lighting without fabricating confidence', () => {
  const adapter = new LowLightAdapter()
  const mkFrame = (rgb: number, spread = 40) => {
    const buf = new Uint8ClampedArray(64 * 48 * 4)
    for (let i = 0; i < 64 * 48; i += 1) {
      const v = Math.min(255, Math.max(0, i % 2 === 0 ? rgb - spread / 2 : rgb + spread / 2))
      buf[i * 4] = v
      buf[i * 4 + 1] = v
      buf[i * 4 + 2] = v
      buf[i * 4 + 3] = 255
    }
    return buf
  }

  const normal = adapter.assessFrame(mkFrame(145, 70), 64, 48, 0)
  expect(normal.status).toBe('ok')
  expect(normal.gamma).toBe(1)

  adapter.reset()
  adapter.assessFrame(mkFrame(55, 30), 64, 48, 0)
  const dim = adapter.assessFrame(mkFrame(55, 30), 64, 48, 600)
  expect(dim.status).toBe('dim')
  expect(dim.gamma).toBeLessThan(1)
  expect(dim.warning).toContain('Dim lighting')

  adapter.reset()
  adapter.assessFrame(mkFrame(12, 4), 64, 48, 0)
  const insufficient = adapter.assessFrame(mkFrame(12, 4), 64, 48, 1200)
  expect(insufficient.status).toBe('insufficient')
  expect(insufficient.warning).toContain('Insufficient lighting')

  // State machine suspends manipulation during insufficient lighting
  const sm = new GestureStateMachine()
  const suspended = stepFrame(sm, [det(buildHandLandmarks({ cx: 0.5, cy: 0.5, pinch: 'index' }), 'Right', 0.9)], 1250, {
    lightingStatus: 'insufficient',
  })
  expect(suspended.state).toBe('interrupted')
  expect(suspended.cameraCommand).toEqual({ kind: 'none' })
})

// ---------------------------------------------------------------------------
// Advanced local gestures: portal pan, middle-finger reset, and temple zoom.
// ---------------------------------------------------------------------------

function viewportToRaw(normX: number, normY: number) {
  const config = DEFAULT_COORDINATE_CONFIG
  const videoAspect = config.videoWidth / Math.max(1, config.videoHeight)
  const viewportAspect = config.viewportWidth / Math.max(1, config.viewportHeight)
  let scaleX = 1
  let scaleY = 1
  if (videoAspect > viewportAspect) scaleX = Math.min(1.5, videoAspect / Math.max(0.35, viewportAspect))
  else if (viewportAspect > videoAspect) scaleY = Math.min(1.5, viewportAspect / Math.max(0.35, videoAspect))
  const span = Math.max(0.2, 1 - 2 * Math.min(0.22, Math.max(0, config.interactionMargin)))
  const mirroredX = 0.5 + ((normX - 0.5) * span) / scaleX
  return {
    x: config.mirrored ? 1 - mirroredX : mirroredX,
    y: 0.5 + ((normY - 0.5) * span) / scaleY,
  }
}

function portalControlPose(viewportX: number, viewportY: number): LandmarkPoint[] {
  const raw = viewportToRaw(viewportX, viewportY)
  const pts = buildHandLandmarks({ cx: raw.x, cy: raw.y + 0.1, pointing: true })
  pts[LANDMARK_INDICES.INDEX_PIP] = { x: raw.x, y: raw.y + 0.055, z: 0 }
  pts[LANDMARK_INDICES.INDEX_DIP] = { x: raw.x, y: raw.y + 0.022, z: 0 }
  pts[LANDMARK_INDICES.INDEX_TIP] = { x: raw.x, y: raw.y, z: 0 }
  return pts
}

function portalFixture(anchorSide: HandSide, controlSide: HandSide) {
  const anchorLandmarks = buildHandLandmarks({ cx: 0.5, cy: 0.62 })
  const anchorTip = mapNormalizedToViewport(
    anchorLandmarks[LANDMARK_INDICES.INDEX_TIP].x,
    anchorLandmarks[LANDMARK_INDICES.INDEX_TIP].y,
    DEFAULT_COORDINATE_CONFIG,
  )
  const center = { x: anchorTip.normX, y: anchorTip.normY }
  const pointOnArc = (angle: number, radius = 0.15) =>
    portalControlPose(center.x + Math.cos(angle) * radius, center.y + Math.sin(angle) * radius)
  return {
    center,
    anchor: () => det(anchorLandmarks, anchorSide),
    control: (angle: number, radius?: number) => det(pointOnArc(angle, radius), controlSide),
  }
}

function stepPortalSequence(
  fixture: ReturnType<typeof portalFixture>,
  angles: readonly number[],
  sm = new GestureStateMachine(),
  settleAngle = 0,
) {
  let timestampMs = 100
  const settled = [0, 0, 0, 0, 0].map(() => {
    const out = stepFrame(sm, [fixture.anchor(), fixture.control(settleAngle)], timestampMs)
    timestampMs += 40
    return out
  })
  const arc = angles.map((angle) => {
    const out = stepFrame(sm, [fixture.anchor(), fixture.control(angle)], timestampMs)
    timestampMs += 40
    return out
  })
  return { settled, arc, nextTimestampMs: timestampMs, sm }
}

function buildResetPose(cx = 0.5, cy = 0.5): LandmarkPoint[] {
  const s = 0.16
  const pts = buildHandLandmarks({ cx, cy, pointing: true })
  // Curl the index, restore an extended middle finger, and keep the thumb away.
  pts[LANDMARK_INDICES.INDEX_MCP] = { x: cx - s * 0.2, y: cy + s * 0.05, z: 0 }
  pts[LANDMARK_INDICES.INDEX_PIP] = { x: cx - s * 0.22, y: cy + s * 0.02, z: 0 }
  pts[LANDMARK_INDICES.INDEX_DIP] = { x: cx - s * 0.1, y: cy + s * 0.11, z: 0 }
  pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx + s * 0.02, y: cy + s * 0.18, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_MCP] = { x: cx - s * 0.05, y: cy - s * 0.02, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_PIP] = { x: cx - s * 0.05, y: cy - s * 0.45, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_DIP] = { x: cx - s * 0.05, y: cy - s * 0.72, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.05, y: cy - s * 0.96, z: 0 }
  pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx + s * 0.55, y: cy + s * 0.3, z: 0 }
  return pts
}

function buildTemplePose(viewportX: number, viewportY: number): LandmarkPoint[] {
  const indexRaw = viewportToRaw(viewportX, viewportY)
  const middleRaw = viewportToRaw(viewportX + 0.012, viewportY)
  const pts = buildHandLandmarks({ cx: indexRaw.x + 0.12, cy: indexRaw.y + 0.1, pointing: true })
  const setExtended = (mcpIdx: number, pipIdx: number, dipIdx: number, tipIdx: number, raw: { x: number; y: number }) => {
    pts[mcpIdx] = { x: raw.x + 0.02, y: raw.y + 0.11, z: 0 }
    pts[pipIdx] = { x: raw.x + 0.01, y: raw.y + 0.045, z: 0 }
    pts[dipIdx] = { x: raw.x, y: raw.y + 0.018, z: 0 }
    pts[tipIdx] = { x: raw.x, y: raw.y, z: 0 }
  }
  setExtended(
    LANDMARK_INDICES.INDEX_MCP,
    LANDMARK_INDICES.INDEX_PIP,
    LANDMARK_INDICES.INDEX_DIP,
    LANDMARK_INDICES.INDEX_TIP,
    indexRaw,
  )
  setExtended(
    LANDMARK_INDICES.MIDDLE_MCP,
    LANDMARK_INDICES.MIDDLE_PIP,
    LANDMARK_INDICES.MIDDLE_DIP,
    LANDMARK_INDICES.MIDDLE_TIP,
    middleRaw,
  )
  pts[LANDMARK_INDICES.THUMB_TIP] = { x: indexRaw.x + 0.2, y: indexRaw.y + 0.22, z: 0 }
  return pts
}

function buildFaceLandmarks(leftX = 0.42, rightX = 0.58, y = 0.45): LandmarkPoint[] {
  const face: LandmarkPoint[] = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5, z: 0 }))
  face[234] = viewportToRaw(leftX, y)
  face[454] = viewportToRaw(rightX, y)
  return face
}

function stepTempleSequence(
  sm: GestureStateMachine,
  controlViewportX: number,
  timestampMs: number,
  faceLandmarks: readonly LandmarkPoint[] | null = buildFaceLandmarks(),
) {
  return stepFrame(
    sm,
    [
      det(buildTemplePose(0.42, 0.45), 'Left'),
      det(portalControlPose(controlViewportX, 0.45), 'Right'),
    ],
    timestampMs,
    { faceLandmarks },
  )
}

test('portal pan accepts partial arcs for both hand anchors with mirrored clockwise-left semantics', () => {
  for (const [anchorSide, controlSide] of [
    ['Left', 'Right'],
    ['Right', 'Left'],
  ] as const) {
    const fixture = portalFixture(anchorSide, controlSide)
    const sequence = stepPortalSequence(fixture, [0.08, 0.16, 0.24, 0.32, 0.4])
    expect(sequence.arc.some((out) => out.state === 'portal-pan')).toBe(true)
    const panFrame = sequence.arc.find(
      (out) => out.cameraCommand.kind === 'pan' && out.cameraCommand.deltaY === 0,
    )
    expect(panFrame).toBeDefined()
    if (panFrame?.cameraCommand.kind === 'pan') {
      expect(panFrame.cameraCommand.deltaX).toBeGreaterThan(0)
      expect(panFrame.hoveredAnatomyId).toBeNull()
      expect(panFrame.selectedAnatomyId).toBeNull()
    }

    const ccw = stepPortalSequence(portalFixture(anchorSide, controlSide), [-0.08, -0.16, -0.24, -0.32, -0.4])
    const ccwPan = ccw.arc.find((out) => out.cameraCommand.kind === 'pan')
    expect(ccwPan).toBeDefined()
    if (ccwPan?.cameraCommand.kind === 'pan') expect(ccwPan.cameraCommand.deltaX).toBeLessThan(0)
  }
})

test('portal pan handles wraparound and reversal without jumps, and scales with angular speed', () => {
  const fixture = portalFixture('Left', 'Right')
  const wrap = stepPortalSequence(
    fixture,
    [Math.PI - 0.05, Math.PI + 0.04, -Math.PI + 0.1, -Math.PI + 0.18, -Math.PI + 0.26],
    new GestureStateMachine(),
    Math.PI - 0.13,
  )
  const wrapPan = wrap.arc.find((out) => out.cameraCommand.kind === 'pan')
  expect(wrapPan).toBeDefined()
  if (wrapPan?.cameraCommand.kind === 'pan') {
    expect(Math.abs(wrapPan.cameraCommand.deltaX)).toBeLessThan(0.06)
    expect(wrapPan.cameraCommand.deltaY).toBe(0)
  }

  const reverseSm = new GestureStateMachine()
  const cw = stepPortalSequence(fixture, [0.08, 0.16, 0.24, 0.32], reverseSm)
  const forward = stepFrame(reverseSm, [fixture.anchor(), fixture.control(0.4)], cw.nextTimestampMs)
  const backward = stepFrame(reverseSm, [fixture.anchor(), fixture.control(0.28)], cw.nextTimestampMs + 40)
  expect(forward.state).toBe('portal-pan')
  expect(backward.state).toBe('portal-pan')
  if (forward.cameraCommand.kind === 'pan' && backward.cameraCommand.kind === 'pan') {
    expect(forward.cameraCommand.deltaX).toBeGreaterThan(0)
    expect(backward.cameraCommand.deltaX).toBeLessThan(0)
    expect(Math.abs(backward.cameraCommand.deltaX)).toBeLessThan(0.06)
  }

  const slow = portalFixture('Left', 'Right')
  const fast = portalFixture('Left', 'Right')
  const slowOut = stepPortalSequence(slow, [0.08, 0.16, 0.24, 0.32, 0.4])
  const fastOut = stepPortalSequence(fast, [0.14, 0.28, 0.42, 0.56, 0.7])
  const slowPan = slowOut.arc.find((out) => out.cameraCommand.kind === 'pan')?.cameraCommand
  const fastPan = fastOut.arc.find((out) => out.cameraCommand.kind === 'pan')?.cameraCommand
  expect(slowPan?.kind === 'pan' && fastPan?.kind === 'pan').toBe(true)
  if (slowPan?.kind === 'pan' && fastPan?.kind === 'pan') {
    expect(Math.abs(fastPan.deltaX)).toBeGreaterThan(Math.abs(slowPan.deltaX))
  }
})

test('portal pan rejects linear pointing and tracking loss without entering selection', () => {
  const fixture = portalFixture('Left', 'Right')
  const sm = new GestureStateMachine()
  let timestampMs = 100
  for (const x of [0.7, 0.68, 0.66, 0.64, 0.62, 0.6]) {
    stepFrame(sm, [fixture.anchor(), det(portalControlPose(x, 0.52), 'Right')], timestampMs)
    timestampMs += 40
  }
  const linear = stepFrame(sm, [fixture.anchor(), det(portalControlPose(0.58, 0.52), 'Right')], timestampMs)
  expect(linear.state === 'portal-pan').toBe(false)
  expect(linear.cameraCommand.kind).toBe('none')

  const arc = stepPortalSequence(portalFixture('Left', 'Right'), [0.08, 0.16, 0.24, 0.32, 0.4])
  expect(arc.arc.some((out) => out.state === 'portal-pan')).toBe(true)
  const lost = stepFrame(arc.sm, [arcFixtureAnchor(arc)], arc.nextTimestampMs)
  expect(lost.state === 'portal-pan').toBe(false)
  expect(lost.cameraCommand.kind).toBe('none')
  expect(lost.selectedAnatomyId).toBeNull()
})

function arcFixtureAnchor(result: ReturnType<typeof stepPortalSequence>) {
  const last = result.arc[result.arc.length - 1].hands[0]
  return det(last.rawLandmarks, last.handedness)
}

test('middle-finger reset fires once after the hold and remains suppressed during manipulation', () => {
  const sm = new GestureStateMachine()
  const resetHand = () => det(buildResetPose(), 'Left')
  let timestampMs = 100
  const commands: string[] = []
  for (let i = 0; i < 18; i += 1) {
    const out = stepFrame(sm, [resetHand()], timestampMs)
    commands.push(out.cameraCommand.kind)
    timestampMs += 40
  }
  const resetCommands = commands.filter((kind) => kind === 'reset')
  expect(resetCommands).toHaveLength(1)
  expect(sm).toBeTruthy()

  const conflict = new GestureStateMachine()
  const pinching = () => det(buildHandLandmarks({ cx: 0.5, cy: 0.5, pinch: 'index' }), 'Right')
  stepFrame(conflict, [pinching()], 100)
  stepFrame(conflict, [pinching()], 140)
  const duringManipulation = stepFrame(conflict, [pinching(), det(buildResetPose(0.7, 0.5), 'Left')], 800)
  expect(duringManipulation.cameraCommand.kind).not.toBe('reset')

  const adjustable = new GestureStateMachine()
  const beforeHold = stepFrame(adjustable, [resetHand()], 100, { resetHoldMs: 240 })
  stepFrame(adjustable, [resetHand()], 140, { resetHoldMs: 240 })
  const afterHold = stepFrame(adjustable, [resetHand()], 400, { resetHoldMs: 240 })
  expect(beforeHold.cameraCommand.kind).toBe('none')
  expect(afterHold.cameraCommand.kind).toBe('reset')
})

test('temple zoom uses face-relative landmarks, maps outward/inward to zoom, and releases on anchor loss', () => {
  const sm = new GestureStateMachine()
  for (const t of [100, 140, 180, 220, 260, 300, 340, 380, 420]) stepTempleSequence(sm, 0.68, t)
  const activated = stepTempleSequence(sm, 0.68, 460)
  expect(activated.state).toBe('temple-zoom')

  const outward = stepTempleSequence(sm, 0.78, 500)
  expect(outward.cameraCommand.kind).toBe('zoom')
  if (outward.cameraCommand.kind === 'zoom') expect(outward.cameraCommand.zoomScale).toBeGreaterThan(1)

  // Inward motion crosses the smoothing baseline over two frames, then decreases distance.
  const inwardFrames = [540, 580].map((t) => stepTempleSequence(sm, 0.5, t))
  const inward = inwardFrames.find(
    (out) => out.cameraCommand.kind === 'zoom' && out.cameraCommand.zoomScale < 1,
  )
  expect(inward).toBeDefined()

  const lostFace = stepTempleSequence(sm, 0.7, 620, null)
  expect(lostFace.state !== 'temple-zoom').toBe(true)
  expect(lostFace.cameraCommand.kind).toBe('none')
  expect(lostFace.selectedAnatomyId).toBeNull()

  const reacquire = stepTempleSequence(sm, 0.68, 660)
  expect(reacquire.state !== 'temple-zoom').toBe(true)
  expect(reacquire.cameraCommand.kind).toBe('none')
})

test('temple zoom ignores fixed-position lookalikes without face landmarks', () => {
  const sm = new GestureStateMachine()
  for (const t of [100, 140, 180, 220, 260, 300, 340]) {
    const out = stepTempleSequence(sm, 0.7, t, null)
    expect(out.state !== 'temple-zoom').toBe(true)
    expect(out.cameraCommand.kind).toBe('none')
  }
})
