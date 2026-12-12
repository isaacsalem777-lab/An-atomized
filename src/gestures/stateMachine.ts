import type { AnatomyId } from '../data/anatomy'
import { mapNormalizedToViewport, midpointViewport, type CoordinateMapperConfig } from './coordinates'
import { applyDeadZone1D, applyDeadZone2D, clampDelta, OneEuroFilter, OneEuroLandmarkFilter } from './filtering'
import { classifyHandPose, EMPTY_PINCH_MEMORY, validateLandmarks, type PinchMemory } from './gestureClassifier'
import { HandIdentityTracker } from './handIdentity'
import {
  LANDMARK_INDICES,
  type GestureCameraCommand,
  type GestureCameraError,
  type GestureStateName,
  type LandmarkPoint,
  type LightingStatus,
  type PointerVisualSnapshot,
  type RawHandDetection,
  type TrackedHandSnapshot,
  type ViewportPoint,
} from './types'

export type GestureSensitivity = {
  readonly rotate: number
  readonly pan: number
  readonly zoom: number
}

export const DEFAULT_SENSITIVITY: GestureSensitivity = {
  rotate: 1,
  pan: 1,
  zoom: 1,
}

export type GestureFrameInput = {
  readonly enabled: boolean
  readonly initializing: boolean
  readonly cameraError: GestureCameraError | null
  readonly lightingStatus: LightingStatus
  readonly detections: readonly RawHandDetection[]
  /** Optional local FaceLandmarker output used only for face-relative temple detection. */
  readonly faceLandmarks?: readonly LandmarkPoint[]
  readonly timestampMs: number
  readonly coordinateConfig: CoordinateMapperConfig
  readonly allowSelection: boolean
  readonly raycastAtPoint?: (point: ViewportPoint) => AnatomyId | null
  readonly dwellDurationMs?: number
  /** Hold required by the middle-finger camera reset. Defaults to 600ms. */
  readonly resetHoldMs?: number
  readonly sensitivity?: Partial<GestureSensitivity>
}

export type GestureFrameOutput = {
  readonly state: GestureStateName
  readonly hands: readonly TrackedHandSnapshot[]
  readonly pointers: readonly PointerVisualSnapshot[]
  readonly cameraCommand: GestureCameraCommand
  readonly selectedAnatomyId: AnatomyId | null
  readonly hoveredAnatomyId: AnatomyId | null
}

type ManipulationBaseline =
  | { kind: 'none' }
  | { kind: 'single'; mode: 'rotating' | 'panning' | 'zooming'; trackId: number; anchorX: number; anchorY: number }
  | { kind: 'two-hand'; trackIdA: number; trackIdB: number; anchorMidX: number; anchorMidY: number; anchorSep: number }
  | {
      kind: 'portal'
      anchorTrackId: number
      controlTrackId: number
      centerX: number
      centerY: number
      lastAngle: number
    }
  | {
      kind: 'temple'
      anchorTrackId: number
      controlTrackId: number
      baselineDistance: number
    }
  | { kind: 'reset'; trackId: number; startedAtMs: number; fired: boolean }

type AdvancedResult = { readonly state: GestureStateName; readonly command: GestureCameraCommand } | null

const MIN_CONFIDENCE = 0.52
const LOW_LIGHT_MIN_CONFIDENCE = 0.65
const HOLD_CONFIRM_MS = 35
const DEAD_ZONE_SINGLE = 0.003
const DEAD_ZONE_TWO_HAND_PAN = 0.0035
const DEAD_ZONE_TWO_HAND_ZOOM = 0.012
// Raw samples that stop moving are snapped into the geometric filters. A stopped hand must
// not continue translating the camera while the filter catches up to its final position.
const GEOMETRY_STILL_EPSILON = 0.00085
const MIN_TWO_HAND_SEPARATION = 0.035
const DWELL_TOLERANCE = 0.028
const DEFAULT_DWELL_MS = 400
const INTERRUPTED_TO_SEARCHING_MS = 550

// Advanced gestures deliberately require stricter confirmation than ordinary manipulation.
const ADVANCED_CONFIRM_MS = 140
const ANCHOR_STILL_EPSILON = 0.016
const PORTAL_ACTIVATION_ARC = 0.16
const PORTAL_MAX_FRAME_DELTA = 0.8
const PORTAL_MIN_RADIUS = 0.035
const PORTAL_MAX_RADIUS = 0.62
const PORTAL_RADIUS_VARIANCE = 0.085
const PORTAL_PAN_GAIN = 0.42
const RESET_HOLD_MS = 600
const TEMPLE_DEAD_ZONE = 0.012
const TEMPLE_FACE_WIDTH_MIN = 0.08
const TEMPLE_TOLERANCE_RATIO = 0.32
const FACE_TEMPLE_LEFT_INDEX = 234
const FACE_TEMPLE_RIGHT_INDEX = 454

function activeTipIndex(pinchType: 'index' | 'middle' | 'ring' | null): number {
  if (pinchType === 'middle') return LANDMARK_INDICES.MIDDLE_TIP
  if (pinchType === 'ring') return LANDMARK_INDICES.RING_TIP
  return LANDMARK_INDICES.INDEX_TIP
}

export class GestureStateMachine {
  private readonly identityTracker = new HandIdentityTracker(280)
  private readonly filtersByTrackId = new Map<number, OneEuroLandmarkFilter>()
  private readonly pinchMemoryByTrackId = new Map<number, PinchMemory>()
  private readonly intentSinceByTrackId = new Map<number, { intent: string; sinceMs: number; frames: number }>()
  private readonly portalAnchorStabilityByTrackId = new Map<number, { x: number; y: number; sinceMs: number }>()
  private readonly templeAnchorStabilityByTrackId = new Map<number, { x: number; y: number; sinceMs: number }>()
  private readonly templeDistanceFilter = new OneEuroFilter()
  private portalCandidate: {
    anchorTrackId: number
    controlTrackId: number
    sinceMs: number
    radius: number
    angle: number
    accumulated: number
  } | null = null
  private templeCandidate: { anchorTrackId: number; controlTrackId: number; sinceMs: number } | null = null
  private resetCandidate: { trackId: number; sinceMs: number } | null = null
  private resetToken = 0

  // Two-hand manipulation filters operate on geometric quantities, not on hand order or
  // individual fingertip jitter. Midpoint and separation must be independent so that
  // symmetric zoom cannot leak into pan and symmetric pan cannot leak into zoom.
  private readonly twoHandMidXFilter = new OneEuroFilter()
  private readonly twoHandMidYFilter = new OneEuroFilter()
  private readonly twoHandSeparationFilter = new OneEuroFilter()

  private state: GestureStateName = 'disabled'
  private baseline: ManipulationBaseline = { kind: 'none' }
  private interruptedAtMs: number | null = null

  private primaryPointerTrackId: number | null = null
  private dwellTargetId: AnatomyId | null = null
  private dwellAnchor: ViewportPoint | null = null
  private dwellStartedAtMs = 0
  private lockedTargetId: AnatomyId | null = null
  private confirmedFeedbackUntilMs = 0
  private confirmedAnatomyId: AnatomyId | null = null

  reset(): void {
    this.identityTracker.reset()
    this.filtersByTrackId.clear()
    this.pinchMemoryByTrackId.clear()
    this.intentSinceByTrackId.clear()
    this.portalAnchorStabilityByTrackId.clear()
    this.templeAnchorStabilityByTrackId.clear()
    this.templeDistanceFilter.reset()
    this.portalCandidate = null
    this.templeCandidate = null
    this.resetCandidate = null
    this.twoHandMidXFilter.reset()
    this.twoHandMidYFilter.reset()
    this.twoHandSeparationFilter.reset()
    this.state = 'disabled'
    this.baseline = { kind: 'none' }
    this.interruptedAtMs = null
    this.resetPointerDwell(true)
  }

  private resetPointerDwell(clearLock: boolean): void {
    this.dwellTargetId = null
    this.dwellAnchor = null
    this.dwellStartedAtMs = 0
    if (clearLock) {
      this.lockedTargetId = null
      this.primaryPointerTrackId = null
    }
  }

  private isAdvancedState(state: GestureStateName): boolean {
    return state === 'portal-pan' || state === 'camera-reset' || state === 'temple-zoom'
  }

  private isManipulatingState(state: GestureStateName): boolean {
    return (
      state === 'rotating' ||
      state === 'panning' ||
      state === 'zooming' ||
      state === 'two-hand' ||
      this.isAdvancedState(state)
    )
  }

  private isPortalAnchor(hand: TrackedHandSnapshot): boolean {
    const pose = hand.advancedPose
    return (
      hand.intent === 'idle' &&
      !hand.pinch.index &&
      !hand.pinch.middle &&
      !hand.pinch.ring &&
      pose.indexExtended &&
      pose.middleExtended &&
      pose.ringExtended
    )
  }

  private isTempleAnchor(
    hand: TrackedHandSnapshot,
    temples: { left: ViewportPoint; right: ViewportPoint; width: number },
  ): boolean {
    const pose = hand.advancedPose
    if (
      hand.intent !== 'idle' ||
      hand.pinch.index ||
      hand.pinch.middle ||
      hand.pinch.ring ||
      !pose.indexExtended ||
      !pose.middleExtended ||
      !pose.ringCurled ||
      !pose.pinkyCurled
    ) {
      return false
    }
    const tolerance = Math.max(0.035, temples.width * TEMPLE_TOLERANCE_RATIO)
    for (const temple of [temples.left, temples.right]) {
      const indexDistance = Math.hypot(hand.indexTip.normX - temple.normX, hand.indexTip.normY - temple.normY)
      const middle = hand.viewportLandmarks[LANDMARK_INDICES.MIDDLE_TIP]
      const middleDistance = Math.hypot(middle.normX - temple.normX, middle.normY - temple.normY)
      if (indexDistance <= tolerance && middleDistance <= tolerance) return true
    }
    return false
  }

  private readTemples(input: GestureFrameInput): { left: ViewportPoint; right: ViewportPoint; width: number } | null {
    const landmarks = input.faceLandmarks
    if (!landmarks || landmarks.length <= FACE_TEMPLE_RIGHT_INDEX) return null
    const leftRaw = landmarks[FACE_TEMPLE_LEFT_INDEX]
    const rightRaw = landmarks[FACE_TEMPLE_RIGHT_INDEX]
    if (!leftRaw || !rightRaw) return null
    const left = mapNormalizedToViewport(leftRaw.x, leftRaw.y, input.coordinateConfig)
    const right = mapNormalizedToViewport(rightRaw.x, rightRaw.y, input.coordinateConfig)
    const width = Math.hypot(right.normX - left.normX, right.normY - left.normY)
    if (!Number.isFinite(width) || width < TEMPLE_FACE_WIDTH_MIN) return null
    return { left, right, width }
  }

  private updateAnchorStability(
    map: Map<number, { x: number; y: number; sinceMs: number }>,
    hand: TrackedHandSnapshot,
    timestampMs: number,
    qualifies: boolean,
  ): boolean {
    if (!qualifies) {
      map.delete(hand.trackId)
      return false
    }
    const point = hand.viewportLandmarks[LANDMARK_INDICES.INDEX_MCP]
    const previous = map.get(hand.trackId)
    const drift = previous
      ? Math.hypot(point.normX - previous.x, point.normY - previous.y)
      : Number.POSITIVE_INFINITY
    if (!previous || drift > ANCHOR_STILL_EPSILON) {
      map.set(hand.trackId, { x: point.normX, y: point.normY, sinceMs: timestampMs })
      return false
    }
    return timestampMs - previous.sinceMs >= ADVANCED_CONFIRM_MS
  }

  private isAnchorStable(
    map: Map<number, { x: number; y: number; sinceMs: number }>,
    trackId: number,
    timestampMs: number,
  ): boolean {
    const stable = map.get(trackId)
    return Boolean(stable && timestampMs - stable.sinceMs >= ADVANCED_CONFIRM_MS)
  }

  private clearAdvancedCandidates(): void {
    this.portalCandidate = null
    this.templeCandidate = null
    this.resetCandidate = null
  }

  private static angleDelta(current: number, previous: number): number {
    let delta = current - previous
    while (delta > Math.PI) delta -= Math.PI * 2
    while (delta < -Math.PI) delta += Math.PI * 2
    return delta
  }

  step(input: GestureFrameInput): GestureFrameOutput {
    if (!input.enabled) {
      this.reset()
      this.state = 'disabled'
      return {
        state: 'disabled',
        hands: [],
        pointers: [],
        cameraCommand: { kind: 'none' },
        selectedAnatomyId: null,
        hoveredAnatomyId: null,
      }
    }

    if (input.cameraError) {
      this.baseline = { kind: 'none' }
      this.resetPointerDwell(true)
      this.state = 'camera-error'
      return {
        state: 'camera-error',
        hands: [],
        pointers: [],
        cameraCommand: { kind: 'none' },
        selectedAnatomyId: null,
        hoveredAnatomyId: null,
      }
    }

    if (input.initializing) {
      this.state = 'initializing'
      return {
        state: 'initializing',
        hands: [],
        pointers: [],
        cameraCommand: { kind: 'none' },
        selectedAnatomyId: null,
        hoveredAnatomyId: null,
      }
    }

    const requiredConfidence = input.lightingStatus === 'insufficient' ? LOW_LIGHT_MIN_CONFIDENCE : MIN_CONFIDENCE
    const confidentDetections = input.detections.filter(
      (d) => d.score >= requiredConfidence && validateLandmarks(d.landmarks),
    )

    const trackedIdentities = this.identityTracker.update(confidentDetections, input.timestampMs)
    const activeTrackIds = new Set(trackedIdentities.map((t) => t.trackId))

    // Clean up state for vanished tracks immediately (never freeze stale hands)
    for (const trackId of this.filtersByTrackId.keys()) {
      if (!activeTrackIds.has(trackId)) {
        this.filtersByTrackId.delete(trackId)
        this.pinchMemoryByTrackId.delete(trackId)
        this.intentSinceByTrackId.delete(trackId)
      }
    }

    const hands: TrackedHandSnapshot[] = trackedIdentities.map((identity) => {
      let filter = this.filtersByTrackId.get(identity.trackId)
      if (!filter) {
        filter = new OneEuroLandmarkFilter()
        this.filtersByTrackId.set(identity.trackId, filter)
      }
      const smoothedLandmarks = filter.filter(identity.detection.landmarks, input.timestampMs, identity.palmScale)
      const prevPinch = this.pinchMemoryByTrackId.get(identity.trackId) ?? EMPTY_PINCH_MEMORY
      const pose = classifyHandPose(smoothedLandmarks, prevPinch)
      this.pinchMemoryByTrackId.set(identity.trackId, {
        index: pose.pinch.index,
        middle: pose.pinch.middle,
        ring: pose.pinch.ring,
      })

      const prevIntent = this.intentSinceByTrackId.get(identity.trackId)
      if (!prevIntent || prevIntent.intent !== pose.intent) {
        this.intentSinceByTrackId.set(identity.trackId, {
          intent: pose.intent,
          sinceMs: input.timestampMs,
          frames: 1,
        })
      } else {
        this.intentSinceByTrackId.set(identity.trackId, {
          intent: pose.intent,
          sinceMs: prevIntent.sinceMs,
          frames: prevIntent.frames + 1,
        })
      }

      const viewportLandmarks = smoothedLandmarks.map((lm) =>
        mapNormalizedToViewport(lm.x, lm.y, input.coordinateConfig),
      )
      const indexTip = viewportLandmarks[LANDMARK_INDICES.INDEX_TIP]
      const thumbTip = viewportLandmarks[LANDMARK_INDICES.THUMB_TIP]
      const activeTip =
        pose.activePinchType === 'middle'
          ? viewportLandmarks[LANDMARK_INDICES.MIDDLE_TIP]
          : pose.activePinchType === 'ring'
            ? viewportLandmarks[LANDMARK_INDICES.RING_TIP]
            : indexTip
      const pinchMidpoint = midpointViewport(thumbTip, activeTip, input.coordinateConfig)
      const rawLandmarks = identity.detection.landmarks
      const rawThumbTip = mapNormalizedToViewport(
        rawLandmarks[LANDMARK_INDICES.THUMB_TIP].x,
        rawLandmarks[LANDMARK_INDICES.THUMB_TIP].y,
        input.coordinateConfig,
      )
      const rawActiveTipPoint = rawLandmarks[activeTipIndex(pose.activePinchType)]
      const rawActiveTip = mapNormalizedToViewport(rawActiveTipPoint.x, rawActiveTipPoint.y, input.coordinateConfig)
      const rawPinchMidpoint = midpointViewport(rawThumbTip, rawActiveTip, input.coordinateConfig)

      return {
        trackId: identity.trackId,
        handedness: identity.stableHandedness,
        confidence: identity.detection.score,
        palmScale: pose.palmScale,
        rawLandmarks: smoothedLandmarks,
        viewportLandmarks,
        pinch: pose.pinch,
        intent: pose.intent,
        indexTip,
        pinchMidpoint,
        rawPinchMidpoint,
        activePinchType: pose.activePinchType,
        advancedPose: {
          indexExtended: pose.indexExtended,
          middleExtended: pose.middleExtended,
          ringExtended: pose.ringExtended,
          pinkyExtended: pose.pinkyExtended,
          indexCurled: pose.indexCurled,
          middleCurled: pose.middleCurled,
          ringCurled: pose.ringCurled,
          pinkyCurled: pose.pinkyCurled,
        },
      }
    })

    // Insufficient lighting suspends manipulation cleanly
    if (input.lightingStatus === 'insufficient' || hands.length === 0) {
      const wasActive = this.isManipulatingState(this.state) || this.state === 'dwell' || this.state === 'pointing'
      if (wasActive || input.lightingStatus === 'insufficient') {
        this.interruptedAtMs ??= input.timestampMs
        this.state =
          input.lightingStatus === 'insufficient' ||
          input.timestampMs - this.interruptedAtMs < INTERRUPTED_TO_SEARCHING_MS
            ? 'interrupted'
            : 'searching'
      } else {
        this.state = 'searching'
      }
      this.baseline = { kind: 'none' }
      this.resetPointerDwell(true)
      return {
        state: this.state,
        hands: input.lightingStatus === 'insufficient' ? [] : hands,
        pointers: [],
        cameraCommand: { kind: 'none' },
        selectedAnatomyId: null,
        hoveredAnatomyId: null,
      }
    }

    this.interruptedAtMs = null

    const isIntentConfirmed = (hand: TrackedHandSnapshot): boolean => {
      const rec = this.intentSinceByTrackId.get(hand.trackId)
      if (!rec || rec.intent !== hand.intent) return false
      return rec.frames >= 2 || input.timestampMs - rec.sinceMs >= HOLD_CONFIRM_MS
    }

    const sensitivity: GestureSensitivity = {
      rotate: input.sensitivity?.rotate ?? DEFAULT_SENSITIVITY.rotate,
      pan: input.sensitivity?.pan ?? DEFAULT_SENSITIVITY.pan,
      zoom: input.sensitivity?.zoom ?? DEFAULT_SENSITIVITY.zoom,
    }

    // Priority 1: Deliberate advanced gestures own the camera exclusively. They never emit
    // selection or hover state, and a release frame is consumed before pointing resumes.
    const advanced = this.stepAdvanced(input, hands, isIntentConfirmed, sensitivity)
    if (advanced) {
      this.state = advanced.state
      this.resetPointerDwell(true)
      return {
        state: advanced.state,
        hands,
        pointers: this.buildPassivePointers(hands),
        cameraCommand: advanced.command,
        selectedAnatomyId: null,
        hoveredAnatomyId: null,
      }
    }
    if (this.isAdvancedState(this.state)) {
      this.baseline = { kind: 'none' }
      this.clearAdvancedCandidates()
      this.state = 'idle'
      return {
        state: 'idle',
        hands,
        pointers: this.buildPassivePointers(hands),
        cameraCommand: { kind: 'none' },
        selectedAnatomyId: null,
        hoveredAnatomyId: null,
      }
    }

    // Priority 2: Valid two-handed manipulation (both hands index-pinching)
    const indexPinchHands = hands.filter((h) => h.pinch.index && h.pinchMidpoint.inBounds)
    if (indexPinchHands.length >= 2) {
      const handA = indexPinchHands[0]
      const handB = indexPinchHands[1]
      const twoHandConfirmed =
        this.state === 'two-hand' || (isIntentConfirmed(handA) && isIntentConfirmed(handB))

      if (twoHandConfirmed) {
        this.resetPointerDwell(true)
        // Geometric manipulation inputs deliberately bypass per-landmark smoothing. Presentation
        // keeps the stable `pinchMidpoint`; camera control uses the current physical hand spacing.
        const rawMid = midpointViewport(handA.rawPinchMidpoint, handB.rawPinchMidpoint, input.coordinateConfig)
        const rawSep = Math.hypot(
          handB.rawPinchMidpoint.normX - handA.rawPinchMidpoint.normX,
          handB.rawPinchMidpoint.normY - handA.rawPinchMidpoint.normY,
        )

        const baseline = this.baseline
        const startingTwoHand =
          baseline.kind !== 'two-hand' ||
          baseline.trackIdA !== handA.trackId ||
          baseline.trackIdB !== handB.trackId
        if (startingTwoHand) {
          this.twoHandMidXFilter.reset()
          this.twoHandMidYFilter.reset()
          this.twoHandSeparationFilter.reset()
        }

        const midXStill =
          startingTwoHand || Math.abs(rawMid.normX - this.twoHandMidXFilter.rawValue) <= GEOMETRY_STILL_EPSILON
        const midYStill =
          startingTwoHand || Math.abs(rawMid.normY - this.twoHandMidYFilter.rawValue) <= GEOMETRY_STILL_EPSILON
        const sepStill =
          startingTwoHand || Math.abs(rawSep - this.twoHandSeparationFilter.rawValue) <= GEOMETRY_STILL_EPSILON

        if (midXStill) this.twoHandMidXFilter.snap(rawMid.normX, input.timestampMs)
        if (midYStill) this.twoHandMidYFilter.snap(rawMid.normY, input.timestampMs)
        if (sepStill) this.twoHandSeparationFilter.snap(rawSep, input.timestampMs)

        const midX = midXStill ? rawMid.normX : this.twoHandMidXFilter.filter(rawMid.normX, input.timestampMs)
        const midY = midYStill ? rawMid.normY : this.twoHandMidYFilter.filter(rawMid.normY, input.timestampMs)
        const mid: ViewportPoint = {
          normX: midX,
          normY: midY,
          cssX: midX * Math.max(1, input.coordinateConfig.viewportWidth),
          cssY: midY * Math.max(1, input.coordinateConfig.viewportHeight),
          ndcX: midX * 2 - 1,
          ndcY: -(midY * 2 - 1),
          inBounds: rawMid.inBounds,
          selectable: rawMid.selectable,
        }
        const sep = Math.max(
          MIN_TWO_HAND_SEPARATION,
          sepStill ? rawSep : this.twoHandSeparationFilter.filter(rawSep, input.timestampMs),
        )

        if (startingTwoHand) {
          this.state = 'two-hand'
          this.baseline = {
            kind: 'two-hand',
            trackIdA: handA.trackId,
            trackIdB: handB.trackId,
            anchorMidX: midX,
            anchorMidY: midY,
            anchorSep: sep,
          }
          return {
            state: 'two-hand',
            hands,
            pointers: this.buildPassivePointers(hands),
            cameraCommand: { kind: 'none' },
            selectedAnatomyId: null,
            hoveredAnatomyId: null,
          }
        }

        // When a geometric input stops, retire any filter lag into the anchor instead of
        // emitting it as camera motion. This makes a stationary hold truly stationary.
        const anchorMidX = baseline.kind === 'two-hand' ? baseline.anchorMidX : midX
        const anchorMidY = baseline.kind === 'two-hand' ? baseline.anchorMidY : midY
        const effectiveAnchorMidX = midXStill ? midX : anchorMidX
        const effectiveAnchorMidY = midYStill ? midY : anchorMidY
        const rawPanX = midX - effectiveAnchorMidX
        const rawPanY = midY - effectiveAnchorMidY
        const panDead = applyDeadZone2D(rawPanX, rawPanY, DEAD_ZONE_TWO_HAND_PAN)
        const panDeltaX = clampDelta(panDead.dx * sensitivity.pan, 0.14)
        const panDeltaY = clampDelta(panDead.dy * sensitivity.pan, 0.14)
        const nextAnchorMidX = panDeltaX !== 0 ? midX - (rawPanX - panDead.dx) : effectiveAnchorMidX
        const nextAnchorMidY = panDeltaY !== 0 ? midY - (rawPanY - panDead.dy) : effectiveAnchorMidY

        const anchorSep = sepStill || baseline.kind !== 'two-hand' ? sep : baseline.anchorSep
        const safeSep = Math.max(MIN_TWO_HAND_SEPARATION, sep)
        const safeAnchorSep = Math.max(MIN_TWO_HAND_SEPARATION, anchorSep)
        const rawRatio = safeSep / safeAnchorSep
        const ratioDelta = applyDeadZone1D(rawRatio - 1, DEAD_ZONE_TWO_HAND_ZOOM)
        let zoomScale = 1
        let nextAnchorSep = safeAnchorSep
        if (ratioDelta !== 0) {
          const adjustedRatio = 1 + ratioDelta * sensitivity.zoom
          zoomScale = Math.min(1.18, Math.max(0.84, 1 / Math.max(0.25, adjustedRatio)))
          nextAnchorSep = safeSep
        }

        this.state = 'two-hand'
        this.baseline = {
          kind: 'two-hand',
          trackIdA: handA.trackId,
          trackIdB: handB.trackId,
          anchorMidX: nextAnchorMidX,
          anchorMidY: nextAnchorMidY,
          anchorSep: nextAnchorSep,
        }

        return {
          state: 'two-hand',
          hands,
          pointers: this.buildPassivePointers(hands),
          cameraCommand: {
            kind: 'two-hand',
            panDeltaX,
            panDeltaY,
            zoomScale,
          },
          selectedAnatomyId: null,
          hoveredAnatomyId: null,
        }
      }
    }

    // Priority 3: Valid active single-handed manipulation
    const manipulatingHand = this.selectSingleManipulatingHand(hands, isIntentConfirmed)
    if (manipulatingHand) {
      this.resetPointerDwell(true)
      const targetState: GestureStateName =
        manipulatingHand.intent === 'rotate'
          ? 'rotating'
          : manipulatingHand.intent === 'pan'
            ? 'panning'
            : 'zooming'
      const pos = manipulatingHand.pinchMidpoint

      if (
        this.baseline.kind !== 'single' ||
        this.baseline.mode !== targetState ||
        this.baseline.trackId !== manipulatingHand.trackId
      ) {
        // Fresh baseline established with zero camera delta on mode/hand transition
        this.state = targetState
        this.baseline = {
          kind: 'single',
          mode: targetState,
          trackId: manipulatingHand.trackId,
          anchorX: pos.normX,
          anchorY: pos.normY,
        }
        return {
          state: targetState,
          hands,
          pointers: this.buildPassivePointers(hands),
          cameraCommand: { kind: 'none' },
          selectedAnatomyId: null,
          hoveredAnatomyId: null,
        }
      }

      const rawDx = pos.normX - this.baseline.anchorX
      const rawDy = pos.normY - this.baseline.anchorY
      const dead = applyDeadZone2D(rawDx, rawDy, DEAD_ZONE_SINGLE)
      const dx = clampDelta(dead.dx, 0.14)
      const dy = clampDelta(dead.dy, 0.14)

      const nextAnchorX = dx !== 0 ? pos.normX - (rawDx - dead.dx) : this.baseline.anchorX
      const nextAnchorY = dy !== 0 ? pos.normY - (rawDy - dead.dy) : this.baseline.anchorY

      this.state = targetState
      this.baseline = {
        kind: 'single',
        mode: targetState,
        trackId: manipulatingHand.trackId,
        anchorX: nextAnchorX,
        anchorY: nextAnchorY,
      }

      let cameraCommand: GestureCameraCommand = { kind: 'none' }
      if (targetState === 'rotating') {
        const deltaYaw = dx === 0 ? 0 : -dx * Math.PI * 1.45 * sensitivity.rotate
        const deltaPitch = dy === 0 ? 0 : -dy * Math.PI * 1.15 * sensitivity.rotate
        if (deltaYaw !== 0 || deltaPitch !== 0) {
          cameraCommand = { kind: 'rotate', deltaYaw, deltaPitch }
        }
      } else if (targetState === 'panning') {
        const deltaX = dx === 0 ? 0 : dx * sensitivity.pan
        const deltaY = dy === 0 ? 0 : dy * sensitivity.pan
        if (deltaX !== 0 || deltaY !== 0) {
          cameraCommand = { kind: 'pan', deltaX, deltaY }
        }
      } else {
        const dz = clampDelta(applyDeadZone1D(rawDy, DEAD_ZONE_SINGLE), 0.14)
        this.baseline = {
          kind: 'single',
          mode: 'zooming',
          trackId: manipulatingHand.trackId,
          anchorX: pos.normX,
          anchorY: dz !== 0 ? pos.normY - (rawDy - dz) : this.baseline.anchorY,
        }
        // Moving pinched hand UP (dy < 0) zooms IN (zoomScale < 1); DOWN zooms OUT (> 1)
        const zoomScale = dz !== 0 ? Math.min(1.18, Math.max(0.84, Math.exp(dz * 2.4 * sensitivity.zoom))) : 1
        if (zoomScale !== 1) {
          cameraCommand = { kind: 'zoom', zoomScale }
        }
      }

      return {
        state: targetState,
        hands,
        pointers: this.buildPassivePointers(hands),
        cameraCommand,
        selectedAnatomyId: null,
        hoveredAnatomyId: null,
      }
    }

    // No active manipulation -> discard any previous manipulation baseline
    this.baseline = { kind: 'none' }

    // Priority 4: Intentional pointing & deterministic primary-pointer dwell selection
    const pointingHands = hands.filter(
      (h) => h.intent === 'point' && h.indexTip.inBounds && (this.primaryPointerTrackId === h.trackId || isIntentConfirmed(h)),
    )

    if (pointingHands.length > 0) {
      let primaryHand = pointingHands.find((h) => h.trackId === this.primaryPointerTrackId)
      if (!primaryHand) {
        // Pick earliest pointing hand deterministically
        primaryHand = [...pointingHands].sort((a, b) => {
          const sa = this.intentSinceByTrackId.get(a.trackId)?.sinceMs ?? 0
          const sb = this.intentSinceByTrackId.get(b.trackId)?.sinceMs ?? 0
          return sa !== sb ? sa - sb : a.trackId - b.trackId
        })[0]
        this.primaryPointerTrackId = primaryHand.trackId
        this.resetPointerDwell(false)
      }

      const dwellDurationMs = Math.max(120, input.dwellDurationMs ?? DEFAULT_DWELL_MS)
      const hoveredAnatomyId = input.raycastAtPoint ? input.raycastAtPoint(primaryHand.indexTip) : null

      let selectedAnatomyId: AnatomyId | null = null
      let dwellProgress = 0

      if (input.allowSelection && hoveredAnatomyId !== null) {
        if (this.lockedTargetId === hoveredAnatomyId) {
          // Product intent: accidental repeats while dwelling on the same structure are
          // suppressed. A deliberate leave followed by a fresh dwell may re-select it.
          dwellProgress = 0
        } else if (this.dwellTargetId === hoveredAnatomyId && this.dwellAnchor) {
          const drift = Math.hypot(
            primaryHand.indexTip.normX - this.dwellAnchor.normX,
            primaryHand.indexTip.normY - this.dwellAnchor.normY,
          )
          if (drift > DWELL_TOLERANCE) {
            this.dwellAnchor = primaryHand.indexTip
            this.dwellStartedAtMs = input.timestampMs
            dwellProgress = 0
          } else {
            dwellProgress = Math.min(1, Math.max(0, (input.timestampMs - this.dwellStartedAtMs) / dwellDurationMs))
            if (dwellProgress >= 1) {
              selectedAnatomyId = hoveredAnatomyId
              this.lockedTargetId = hoveredAnatomyId
              this.dwellTargetId = null
              this.dwellAnchor = null
              this.confirmedAnatomyId = hoveredAnatomyId
              this.confirmedFeedbackUntilMs = input.timestampMs + 260
              dwellProgress = 1
            }
          }
        } else {
          this.dwellTargetId = hoveredAnatomyId
          this.dwellAnchor = primaryHand.indexTip
          this.dwellStartedAtMs = input.timestampMs
          dwellProgress = 0
        }
      } else {
        this.resetPointerDwell(false)
        if (hoveredAnatomyId === null) {
          this.lockedTargetId = null
        }
      }

      const isConfirmPulse =
        input.timestampMs <= this.confirmedFeedbackUntilMs &&
        hoveredAnatomyId !== null &&
        hoveredAnatomyId === this.confirmedAnatomyId

      this.state = input.allowSelection && this.dwellTargetId !== null && !selectedAnatomyId ? 'dwell' : 'pointing'

      const pointers: PointerVisualSnapshot[] = hands
        .filter((h) => h.indexTip.inBounds)
        .map((h) => {
          const isPrimary = h.trackId === primaryHand!.trackId
          if (isPrimary) {
            return {
              trackId: h.trackId,
              handedness: h.handedness,
              point: h.indexTip,
              state: isConfirmPulse
                ? 'confirmed'
                : input.allowSelection && dwellProgress > 0
                  ? 'dwell'
                  : hoveredAnatomyId
                    ? 'hovering'
                    : 'pointing',
              dwellProgress,
              isPrimary: true,
              hoveredAnatomyId,
            }
          }
          return {
            trackId: h.trackId,
            handedness: h.handedness,
            point: h.indexTip,
            state: h.intent === 'point' ? 'pointing' : 'idle',
            dwellProgress: 0,
            isPrimary: false,
            hoveredAnatomyId: null,
          }
        })

      return {
        state: this.state,
        hands,
        pointers,
        cameraCommand: { kind: 'none' },
        selectedAnatomyId,
        hoveredAnatomyId,
      }
    }

    // Priority 5: Idle tracking
    this.resetPointerDwell(true)
    this.state = 'idle'
    return {
      state: 'idle',
      hands,
      pointers: this.buildPassivePointers(hands),
      cameraCommand: { kind: 'none' },
      selectedAnatomyId: null,
      hoveredAnatomyId: null,
    }
  }

  private stepAdvanced(
    input: GestureFrameInput,
    hands: readonly TrackedHandSnapshot[],
    isIntentConfirmed: (hand: TrackedHandSnapshot) => boolean,
    sensitivity: GestureSensitivity,
  ): AdvancedResult {
    const now = input.timestampMs
    const isPointingControl = (hand: TrackedHandSnapshot) => hand.intent === 'point' && hand.indexTip.inBounds
    const isResetPose = (hand: TrackedHandSnapshot) => {
      const pose = hand.advancedPose
      return (
        hand.intent === 'idle' &&
        !hand.pinch.index &&
        !hand.pinch.middle &&
        !hand.pinch.ring &&
        pose.middleExtended &&
        pose.indexCurled &&
        pose.ringCurled &&
        pose.pinkyCurled
      )
    }

    // Continue an owned portal gesture with fresh relative geometry and no cross-mode leakage.
    const portalBaseline = this.baseline
    if (portalBaseline.kind === 'portal') {
      const baseline = portalBaseline
      const anchorHand = hands.find((h) => h.trackId === baseline.anchorTrackId)
      const controlHand = hands.find((h) => h.trackId === baseline.controlTrackId)
      if (
        !anchorHand ||
        !controlHand ||
        !this.isPortalAnchor(anchorHand) ||
        !isPointingControl(controlHand) ||
        anchorHand.handedness === controlHand.handedness
      ) {
        this.clearAdvancedCandidates()
        return null
      }
      const dx = controlHand.indexTip.normX - baseline.centerX
      const dy = controlHand.indexTip.normY - baseline.centerY
      const radius = Math.hypot(dx, dy)
      if (radius < PORTAL_MIN_RADIUS * 0.5 || radius > PORTAL_MAX_RADIUS * 1.25) {
        this.clearAdvancedCandidates()
        return null
      }
      const angle = Math.atan2(dy, dx)
      const delta = GestureStateMachine.angleDelta(angle, baseline.lastAngle)
      if (!Number.isFinite(delta) || Math.abs(delta) > PORTAL_MAX_FRAME_DELTA) {
        this.clearAdvancedCandidates()
        return null
      }
      baseline.lastAngle = angle
      const deltaX = applyDeadZone1D(delta * PORTAL_PAN_GAIN * sensitivity.pan, 0.002)
      const clamped = clampDelta(deltaX, 0.055)
      return {
        state: 'portal-pan',
        command:
          clamped === 0
            ? { kind: 'none' }
            : // Screen-space clockwise (positive viewport angle) pans left, matching the mirrored view.
              { kind: 'pan', deltaX: clamped, deltaY: 0 },
      }
    }

    // Continue temple zoom only while face-relative anchoring remains trustworthy.
    const templeBaseline = this.baseline
    if (templeBaseline.kind === 'temple') {
      const baseline = templeBaseline
      const temples = this.readTemples(input)
      const anchorHand = hands.find((h) => h.trackId === baseline.anchorTrackId)
      const controlHand = hands.find((h) => h.trackId === baseline.controlTrackId)
      if (
        !temples ||
        !anchorHand ||
        !controlHand ||
        anchorHand.handedness === controlHand.handedness ||
        !this.isTempleAnchor(anchorHand, temples) ||
        !isPointingControl(controlHand)
      ) {
        this.clearAdvancedCandidates()
        return null
      }
      const centerX = (temples.left.normX + temples.right.normX) * 0.5
      const centerY = (temples.left.normY + temples.right.normY) * 0.5
      const distance = Math.hypot(controlHand.indexTip.normX - centerX, controlHand.indexTip.normY - centerY)
      const rawDelta = distance - baseline.baselineDistance
      if (!Number.isFinite(rawDelta) || Math.abs(rawDelta) > 0.5) {
        this.clearAdvancedCandidates()
        return null
      }
      const dead = applyDeadZone1D(rawDelta, TEMPLE_DEAD_ZONE)
      const smoothed = this.templeDistanceFilter.filter(dead, now)
      const zoomScale = Math.min(1.18, Math.max(0.84, Math.exp(smoothed * 1.9 * sensitivity.zoom)))
      return {
        state: 'temple-zoom',
        command: Math.abs(zoomScale - 1) < 1e-5 ? { kind: 'none' } : { kind: 'zoom', zoomScale },
      }
    }

    // A fired reset remains owned until the hand releases; it never fires twice in one activation.
    const resetBaseline = this.baseline
    if (resetBaseline.kind === 'reset') {
      const stillHeld = hands.some((h) => h.trackId === resetBaseline.trackId && isResetPose(h))
      if (!stillHeld) {
        this.clearAdvancedCandidates()
        return null
      }
      return { state: 'camera-reset', command: { kind: 'none' } }
    }

    // Advanced gestures must not start while a conventional single/two-hand manipulation owns the camera.
    if (this.baseline.kind === 'single' || this.baseline.kind === 'two-hand') {
      this.clearAdvancedCandidates()
      return null
    }

    // Priority A: isolated middle finger, deliberate 600ms hold, single reset command.
    const resetHand = hands.find((h) => isResetPose(h) && isIntentConfirmed(h))
    if (resetHand) {
      if (!this.resetCandidate || this.resetCandidate.trackId !== resetHand.trackId) {
        this.resetCandidate = { trackId: resetHand.trackId, sinceMs: now }
      }
      const holdMs = Math.max(200, input.resetHoldMs ?? RESET_HOLD_MS)
      if (now - this.resetCandidate.sinceMs >= holdMs) {
        this.resetToken += 1
        const token = this.resetToken
        this.baseline = { kind: 'reset', trackId: resetHand.trackId, startedAtMs: now, fired: true }
        this.resetCandidate = null
        this.portalCandidate = null
        this.templeCandidate = null
        return { state: 'camera-reset', command: { kind: 'reset', token } }
      }
      return null
    }
    this.resetCandidate = null

    // Priority B: portal anchor + opposite pointing hand tracing a partial arc.
    for (const hand of hands) {
      this.updateAnchorStability(this.portalAnchorStabilityByTrackId, hand, now, this.isPortalAnchor(hand))
    }
    const portalAnchor = hands.find(
      (h) =>
        this.isPortalAnchor(h) &&
        this.isAnchorStable(this.portalAnchorStabilityByTrackId, h.trackId, now),
    )
    const portalControl = hands.find((h) => isPointingControl(h) && isIntentConfirmed(h))
    if (
      portalAnchor &&
      portalControl &&
      portalAnchor.trackId !== portalControl.trackId &&
      portalAnchor.handedness !== portalControl.handedness
    ) {
      const center = portalAnchor.indexTip
      const dx = portalControl.indexTip.normX - center.normX
      const dy = portalControl.indexTip.normY - center.normY
      const radius = Math.hypot(dx, dy)
      const angle = Math.atan2(dy, dx)
      if (radius >= PORTAL_MIN_RADIUS && radius <= PORTAL_MAX_RADIUS) {
        if (
          !this.portalCandidate ||
          this.portalCandidate.anchorTrackId !== portalAnchor.trackId ||
          this.portalCandidate.controlTrackId !== portalControl.trackId
        ) {
          this.portalCandidate = {
            anchorTrackId: portalAnchor.trackId,
            controlTrackId: portalControl.trackId,
            sinceMs: now,
            radius,
            angle,
            accumulated: 0,
          }
        } else {
          const candidate = this.portalCandidate
          const delta = GestureStateMachine.angleDelta(angle, candidate.angle)
          const reversed =
            Math.abs(candidate.accumulated) > PORTAL_ACTIVATION_ARC * 0.35 &&
            Math.sign(delta) !== 0 &&
            Math.sign(delta) !== Math.sign(candidate.accumulated)
          if (reversed) {
            // A deliberate direction change starts a fresh arc rather than accumulating
            // cancellation, so release/reversal can never produce a delayed jump.
            candidate.accumulated = 0
            candidate.radius = radius
            candidate.angle = angle
            candidate.sinceMs = now
          }
          if (
            Math.abs(radius - candidate.radius) <= PORTAL_RADIUS_VARIANCE &&
            Number.isFinite(delta) &&
            Math.abs(delta) <= PORTAL_MAX_FRAME_DELTA
          ) {
            candidate.accumulated += delta
            candidate.angle = angle
            candidate.radius = candidate.radius * 0.8 + radius * 0.2
            if (
              Math.abs(candidate.accumulated) >= PORTAL_ACTIVATION_ARC &&
              now - candidate.sinceMs >= ADVANCED_CONFIRM_MS
            ) {
              this.baseline = {
                kind: 'portal',
                anchorTrackId: portalAnchor.trackId,
                controlTrackId: portalControl.trackId,
                centerX: center.normX,
                centerY: center.normY,
                lastAngle: angle,
              }
              this.portalCandidate = null
              return { state: 'portal-pan', command: { kind: 'none' } }
            }
          } else {
            this.portalCandidate = null
          }
        }
      } else {
        this.portalCandidate = null
      }
    } else {
      this.portalCandidate = null
    }

    // Priority C: face-relative temple anchor + opposite pointing hand distance control.
    const temples = this.readTemples(input)
    if (temples) {
      for (const hand of hands) {
        this.updateAnchorStability(
          this.templeAnchorStabilityByTrackId,
          hand,
          now,
          this.isTempleAnchor(hand, temples),
        )
      }
      const templeAnchor = hands.find(
        (h) =>
          this.isTempleAnchor(h, temples) &&
          this.isAnchorStable(this.templeAnchorStabilityByTrackId, h.trackId, now) &&
          isIntentConfirmed(h),
      )
      const templeControl = hands.find((h) => isPointingControl(h) && isIntentConfirmed(h))
      if (
        templeAnchor &&
        templeControl &&
        templeAnchor.trackId !== templeControl.trackId &&
        templeAnchor.handedness !== templeControl.handedness
      ) {
        const centerX = (temples.left.normX + temples.right.normX) * 0.5
        const centerY = (temples.left.normY + temples.right.normY) * 0.5
        const distance = Math.hypot(
          templeControl.indexTip.normX - centerX,
          templeControl.indexTip.normY - centerY,
        )
        if (
          !this.templeCandidate ||
          this.templeCandidate.anchorTrackId !== templeAnchor.trackId ||
          this.templeCandidate.controlTrackId !== templeControl.trackId
        ) {
          this.templeCandidate = {
            anchorTrackId: templeAnchor.trackId,
            controlTrackId: templeControl.trackId,
            sinceMs: now,
          }
          this.templeDistanceFilter.reset()
        } else if (now - this.templeCandidate.sinceMs >= ADVANCED_CONFIRM_MS) {
          this.templeDistanceFilter.snap(0, now)
          this.baseline = {
            kind: 'temple',
            anchorTrackId: templeAnchor.trackId,
            controlTrackId: templeControl.trackId,
            baselineDistance: distance,
          }
          this.templeCandidate = null
          return { state: 'temple-zoom', command: { kind: 'none' } }
        }
      } else {
        this.templeCandidate = null
      }
    } else {
      this.templeCandidate = null
    }

    return null
  }

  private selectSingleManipulatingHand(
    hands: readonly TrackedHandSnapshot[],
    isIntentConfirmed: (hand: TrackedHandSnapshot) => boolean,
  ): TrackedHandSnapshot | undefined {
    const isManipulationIntent = (h: TrackedHandSnapshot) =>
      (h.intent === 'rotate' || h.intent === 'pan' || h.intent === 'zoom') && h.pinchMidpoint.inBounds

    // Keep currently active single-hand track stable until released
    if (this.baseline.kind === 'single') {
      const activeTrackId = this.baseline.trackId
      const current = hands.find((h) => h.trackId === activeTrackId && isManipulationIntent(h))
      if (current) return current
    }

    return hands.find((h) => isManipulationIntent(h) && isIntentConfirmed(h))
  }

  private buildPassivePointers(hands: readonly TrackedHandSnapshot[]): PointerVisualSnapshot[] {
    return hands
      .filter((h) => h.indexTip.inBounds)
      .map((h) => ({
        trackId: h.trackId,
        handedness: h.handedness,
        point: h.indexTip,
        state: 'idle' as const,
        dwellProgress: 0,
        isPrimary: false,
        hoveredAnatomyId: null,
        pinchPoint: h.activePinchType ? h.pinchMidpoint : null,
      }))
  }
}
