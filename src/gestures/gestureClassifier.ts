import { computePalmCenter, computePalmScale } from './handIdentity'
import { LANDMARK_INDICES, type LandmarkPoint, type PinchMetrics, type SingleHandIntent } from './types'

export type PinchMemory = {
  readonly index: boolean
  readonly middle: boolean
  readonly ring: boolean
}

export const EMPTY_PINCH_MEMORY: PinchMemory = {
  index: false,
  middle: false,
  ring: false,
}

export type PoseClassification = {
  readonly palmScale: number
  readonly pinch: PinchMetrics
  readonly intent: SingleHandIntent
  readonly activePinchType: 'index' | 'middle' | 'ring' | null
  readonly indexExtended: boolean
  readonly middleExtended: boolean
  readonly ringExtended: boolean
  readonly pinkyExtended: boolean
  readonly indexCurled: boolean
  readonly middleCurled: boolean
  readonly ringCurled: boolean
  readonly pinkyCurled: boolean
}

// Hand-size-normalized pinch thresholds with separate enter and release hysteresis bands.
const INDEX_PINCH_ENTER = 0.37
const INDEX_PINCH_EXIT = 0.51
const MIDDLE_PINCH_ENTER = 0.39
const MIDDLE_PINCH_EXIT = 0.53
const RING_PINCH_ENTER = 0.39
const RING_PINCH_EXIT = 0.53

function weightedPinchDistance(a: LandmarkPoint, b: LandmarkPoint): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  const dz = (a.z - b.z) * 0.35
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

function dist2D(a: LandmarkPoint, b: LandmarkPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function isFingerExtended(
  landmarks: readonly LandmarkPoint[],
  mcpIdx: number,
  pipIdx: number,
  tipIdx: number,
  palmScale: number,
): boolean {
  const wrist = landmarks[LANDMARK_INDICES.WRIST]
  const mcp = landmarks[mcpIdx]
  const pip = landmarks[pipIdx]
  const tip = landmarks[tipIdx]
  return dist2D(tip, wrist) > dist2D(pip, wrist) * 1.12 && dist2D(tip, mcp) > palmScale * 0.52
}

function isFingerCurled(
  landmarks: readonly LandmarkPoint[],
  pipIdx: number,
  tipIdx: number,
  palmCenter: { x: number; y: number },
  palmScale: number,
): boolean {
  const wrist = landmarks[LANDMARK_INDICES.WRIST]
  const pip = landmarks[pipIdx]
  const tip = landmarks[tipIdx]
  const tipToPalm = Math.hypot(tip.x - palmCenter.x, tip.y - palmCenter.y)
  return dist2D(tip, wrist) <= dist2D(pip, wrist) * 1.1 || tipToPalm < palmScale * 0.8
}

export function validateLandmarks(landmarks: readonly LandmarkPoint[]): boolean {
  if (landmarks.length !== 21) return false
  for (let i = 0; i < 21; i += 1) {
    const lm = landmarks[i]
    if (!Number.isFinite(lm.x) || !Number.isFinite(lm.y) || !Number.isFinite(lm.z)) return false
  }
  return true
}

/**
 * Classifies single-hand pose from 21 landmarks with palm-normalized pinch hysteresis
 * and strict mutual exclusion between rotate (thumb+index), pan (thumb+middle),
 * zoom (thumb+ring), and pointing (index extended, others curled).
 */
export function classifyHandPose(
  landmarks: readonly LandmarkPoint[],
  prevPinch: PinchMemory = EMPTY_PINCH_MEMORY,
): PoseClassification {
  const palmScale = computePalmScale(landmarks)
  const palmCenter = computePalmCenter(landmarks)
  const thumbTip = landmarks[LANDMARK_INDICES.THUMB_TIP]
  const indexTip = landmarks[LANDMARK_INDICES.INDEX_TIP]
  const middleTip = landmarks[LANDMARK_INDICES.MIDDLE_TIP]
  const ringTip = landmarks[LANDMARK_INDICES.RING_TIP]

  const indexRatio = weightedPinchDistance(thumbTip, indexTip) / palmScale
  const middleRatio = weightedPinchDistance(thumbTip, middleTip) / palmScale
  const ringRatio = weightedPinchDistance(thumbTip, ringTip) / palmScale

  const index = prevPinch.index ? indexRatio < INDEX_PINCH_EXIT : indexRatio < INDEX_PINCH_ENTER
  const middleRaw = prevPinch.middle ? middleRatio < MIDDLE_PINCH_EXIT : middleRatio < MIDDLE_PINCH_ENTER
  const ringRaw = prevPinch.ring ? ringRatio < RING_PINCH_EXIT : ringRatio < RING_PINCH_ENTER

  // Section 5.B: middle-pinch pan requires index finger NOT satisfying rotation-pinch condition.
  const middle = middleRaw && !index && indexRatio >= INDEX_PINCH_ENTER
  // Section 5.C: ring-pinch zoom requires neither index nor middle pinch active.
  const ring = ringRaw && !index && !middle && indexRatio >= INDEX_PINCH_ENTER && middleRatio >= MIDDLE_PINCH_ENTER

  const indexExtended = isFingerExtended(
    landmarks,
    LANDMARK_INDICES.INDEX_MCP,
    LANDMARK_INDICES.INDEX_PIP,
    LANDMARK_INDICES.INDEX_TIP,
    palmScale,
  )
  const middleExtended = isFingerExtended(
    landmarks,
    LANDMARK_INDICES.MIDDLE_MCP,
    LANDMARK_INDICES.MIDDLE_PIP,
    LANDMARK_INDICES.MIDDLE_TIP,
    palmScale,
  )
  const ringExtended = isFingerExtended(
    landmarks,
    LANDMARK_INDICES.RING_MCP,
    LANDMARK_INDICES.RING_PIP,
    LANDMARK_INDICES.RING_TIP,
    palmScale,
  )
  const pinkyExtended = isFingerExtended(
    landmarks,
    LANDMARK_INDICES.PINKY_MCP,
    LANDMARK_INDICES.PINKY_PIP,
    LANDMARK_INDICES.PINKY_TIP,
    palmScale,
  )
  const indexCurled = isFingerCurled(landmarks, LANDMARK_INDICES.INDEX_PIP, LANDMARK_INDICES.INDEX_TIP, palmCenter, palmScale)
  const middleCurled = isFingerCurled(landmarks, LANDMARK_INDICES.MIDDLE_PIP, LANDMARK_INDICES.MIDDLE_TIP, palmCenter, palmScale)
  const ringCurled = isFingerCurled(landmarks, LANDMARK_INDICES.RING_PIP, LANDMARK_INDICES.RING_TIP, palmCenter, palmScale)
  const pinkyCurled = isFingerCurled(landmarks, LANDMARK_INDICES.PINKY_PIP, LANDMARK_INDICES.PINKY_TIP, palmCenter, palmScale)

  const pointing = indexExtended && middleCurled && ringCurled && pinkyCurled && !index && !middle && !ring

  let intent: SingleHandIntent = 'idle'
  let activePinchType: 'index' | 'middle' | 'ring' | null = null
  if (index) {
    intent = 'rotate'
    activePinchType = 'index'
  } else if (middle) {
    intent = 'pan'
    activePinchType = 'middle'
  } else if (ring) {
    intent = 'zoom'
    activePinchType = 'ring'
  } else if (pointing) {
    intent = 'point'
  }

  return {
    palmScale,
    pinch: { index, middle, ring, indexRatio, middleRatio, ringRatio },
    intent,
    activePinchType,
    indexExtended,
    middleExtended,
    ringExtended,
    pinkyExtended,
    indexCurled,
    middleCurled,
    ringCurled,
    pinkyCurled,
  }
}
