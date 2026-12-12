import type { AnatomyId } from '../data/anatomy'

export type LandmarkPoint = {
  readonly x: number
  readonly y: number
  readonly z: number
}

export const LANDMARK_INDICES = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
} as const

export const HAND_CONNECTIONS: readonly (readonly [number, number])[] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17],
]

export type HandSide = 'Left' | 'Right'

export type GestureStateName =
  | 'disabled'
  | 'initializing'
  | 'searching'
  | 'idle'
  | 'pointing'
  | 'dwell'
  | 'rotating'
  | 'panning'
  | 'zooming'
  | 'two-hand'
  | 'portal-pan'
  | 'camera-reset'
  | 'temple-zoom'
  | 'interrupted'
  | 'camera-error'

export const GESTURE_STATUS_LABELS: Readonly<Record<GestureStateName, string>> = {
  disabled: 'GESTURES OFF',
  initializing: 'INITIALIZING',
  searching: 'SEARCHING FOR HANDS',
  idle: 'IDLE TRACKING',
  pointing: 'POINTING',
  dwell: 'SELECTING',
  rotating: 'ROTATING',
  panning: 'PANNING',
  zooming: 'ZOOMING',
  'two-hand': 'TWO-HAND CONTROL',
  'portal-pan': 'PORTAL PAN',
  'camera-reset': 'CAMERA RESET',
  'temple-zoom': 'TEMPLE ZOOM',
  interrupted: 'LOW TRACKING CONFIDENCE',
  'camera-error': 'CAMERA ERROR',
}

export type PinchMetrics = {
  readonly index: boolean
  readonly middle: boolean
  readonly ring: boolean
  readonly indexRatio: number
  readonly middleRatio: number
  readonly ringRatio: number
}

export type SingleHandIntent = 'rotate' | 'pan' | 'zoom' | 'point' | 'idle'

export type ViewportPoint = {
  readonly normX: number
  readonly normY: number
  readonly cssX: number
  readonly cssY: number
  readonly ndcX: number
  readonly ndcY: number
  /** Allows a slightly padded visual cursor while suppressing selection outside the stage. */
  readonly inBounds: boolean
  readonly selectable: boolean
}

export type RawHandDetection = {
  readonly landmarks: readonly LandmarkPoint[]
  readonly handedness: HandSide
  readonly score: number
}

export type TrackedHandSnapshot = {
  readonly trackId: number
  readonly handedness: HandSide
  readonly confidence: number
  readonly palmScale: number
  readonly rawLandmarks: readonly LandmarkPoint[]
  readonly viewportLandmarks: readonly ViewportPoint[]
  readonly pinch: PinchMetrics
  readonly intent: SingleHandIntent
  readonly indexTip: ViewportPoint
  readonly pinchMidpoint: ViewportPoint
  /**
   * Geometric midpoint derived directly from the current detection, before per-landmark
   * smoothing. Manipulation filters consume this so gesture history cannot leak into pan
   * or separation. Presentation keeps using `pinchMidpoint` for stable visuals.
   */
  readonly rawPinchMidpoint: ViewportPoint
  readonly activePinchType: 'index' | 'middle' | 'ring' | null
  /** Advanced gesture pose flags, derived from the same classifier as standard intents. */
  readonly advancedPose: {
    readonly indexExtended: boolean
    readonly middleExtended: boolean
    readonly ringExtended: boolean
    readonly pinkyExtended: boolean
    readonly indexCurled: boolean
    readonly middleCurled: boolean
    readonly ringCurled: boolean
    readonly pinkyCurled: boolean
  }
}

export type GestureCameraSnapshot = {
  readonly position: readonly [number, number, number]
  readonly target: readonly [number, number, number]
  readonly distance: number
  readonly quaternion: readonly [number, number, number, number]
  readonly zoom: number
}

export type GestureCameraCommand =
  | { readonly kind: 'none' }
  | { readonly kind: 'rotate'; readonly deltaYaw: number; readonly deltaPitch: number }
  | { readonly kind: 'pan'; readonly deltaX: number; readonly deltaY: number }
  | { readonly kind: 'zoom'; readonly zoomScale: number }
  | { readonly kind: 'two-hand'; readonly panDeltaX: number; readonly panDeltaY: number; readonly zoomScale: number }
  | { readonly kind: 'reset'; readonly token: number }

export type CursorVisualState = 'idle' | 'pointing' | 'hovering' | 'dwell' | 'confirmed'

export type PointerVisualSnapshot = {
  readonly trackId: number
  readonly handedness: HandSide
  readonly point: ViewportPoint
  readonly state: CursorVisualState
  readonly dwellProgress: number
  readonly isPrimary: boolean
  readonly hoveredAnatomyId: AnatomyId | null
  readonly pinchPoint?: ViewportPoint | null
}

export type LightingStatus = 'ok' | 'dim' | 'insufficient'

export type LightingAssessment = {
  readonly status: LightingStatus
  readonly meanLuma: number
  readonly contrast: number
  readonly gamma: number
  readonly contrastGain: number
  readonly exposureAdapted: boolean
  readonly warning: string | null
  readonly guidance: string | null
}

export type GestureTelemetry = {
  readonly inferenceLatencyMs: number
  /** Local FaceLandmarker cost measured separately from hand inference. Zero in test modes. */
  readonly faceLatencyMs: number
  readonly inputToMotionLatencyMs: number
  readonly inferenceFps: number
  readonly workerMode: 'worker' | 'main-thread' | 'pending'
  readonly lastFrameTimestampMs: number
}

export type GestureCameraErrorCode =
  | 'permission-denied'
  | 'device-not-found'
  | 'device-busy'
  | 'unsupported'
  | 'disconnected'
  | 'initialization-failed'

export type GestureCameraError = {
  readonly code: GestureCameraErrorCode
  readonly message: string
}
