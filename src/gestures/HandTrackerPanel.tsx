import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react'
import {
  GESTURE_STATUS_LABELS,
  HAND_CONNECTIONS,
  LANDMARK_INDICES,
  type GestureStateName,
  type GestureTelemetry,
  type LightingAssessment,
  type TrackedHandSnapshot,
} from './types'

type Props = {
  readonly state: GestureStateName
  readonly hands: readonly TrackedHandSnapshot[]
  readonly lighting: LightingAssessment
  readonly telemetry: GestureTelemetry
  readonly mirrored: boolean
  readonly videoElement: HTMLVideoElement | null
  readonly statusMessage: string | null
  readonly pausedByVisibility: boolean
  readonly onResume: () => void
}

const PANEL_WIDTH = 178
const PANEL_HEIGHT = 114

/**
 * Compact collapsible live skeletal tracker anchored to the bottom-left corner of the viewport.
 * Displays live 21-landmark skeletons in the exact mirrored orientation used by pointers.
 * Raw webcam video is hidden by default and only shown when explicitly toggled for calibration.
 */
export function HandTrackerPanel({
  state,
  hands,
  lighting,
  telemetry,
  mirrored,
  videoElement,
  statusMessage,
  pausedByVisibility,
  onResume,
}: Props) {
  const [collapsed, setCollapsed] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const previewVideoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const preview = previewVideoRef.current
    if (!preview) return
    if (showPreview && videoElement?.srcObject) {
      preview.srcObject = videoElement.srcObject
      void preview.play().catch(() => {})
    } else {
      preview.srcObject = null
    }
  }, [showPreview, videoElement])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || collapsed) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT)

    // Subtle technical crosshair grid
    ctx.strokeStyle = 'rgba(220, 228, 236, 0.08)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(PANEL_WIDTH / 2, 4)
    ctx.lineTo(PANEL_WIDTH / 2, PANEL_HEIGHT - 4)
    ctx.moveTo(4, PANEL_HEIGHT / 2)
    ctx.lineTo(PANEL_WIDTH - 4, PANEL_HEIGHT / 2)
    ctx.stroke()

    if (hands.length === 0) return

    // Map raw landmarks into mirrored panel coords preserving complete hand visibility
    const pad = 10
    const drawW = PANEL_WIDTH - pad * 2
    const drawH = PANEL_HEIGHT - pad * 2

    const toPanelPoint = (x: number, y: number) => {
      const mx = mirrored ? 1 - x : x
      return {
        x: pad + Math.min(1, Math.max(0, mx)) * drawW,
        y: pad + Math.min(1, Math.max(0, y)) * drawH,
      }
    }

    for (const hand of hands) {
      const lms = hand.rawLandmarks
      if (lms.length !== 21) continue

      // Skeletal bones
      ctx.strokeStyle = 'rgba(226, 232, 238, 0.68)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      for (const [aIdx, bIdx] of HAND_CONNECTIONS) {
        const a = toPanelPoint(lms[aIdx].x, lms[aIdx].y)
        const b = toPanelPoint(lms[bIdx].x, lms[bIdx].y)
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
      }
      ctx.stroke()

      // Active pinch highlight line
      if (hand.activePinchType) {
        const tipIdx =
          hand.activePinchType === 'middle'
            ? LANDMARK_INDICES.MIDDLE_TIP
            : hand.activePinchType === 'ring'
              ? LANDMARK_INDICES.RING_TIP
              : LANDMARK_INDICES.INDEX_TIP
        const thumbPt = toPanelPoint(lms[LANDMARK_INDICES.THUMB_TIP].x, lms[LANDMARK_INDICES.THUMB_TIP].y)
        const fingerPt = toPanelPoint(lms[tipIdx].x, lms[tipIdx].y)
        ctx.strokeStyle = 'rgba(244, 248, 252, 0.96)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(thumbPt.x, thumbPt.y)
        ctx.lineTo(fingerPt.x, fingerPt.y)
        ctx.stroke()
      }

      // Joints, wrist, and active fingertips
      for (let i = 0; i < 21; i += 1) {
        const pt = toPanelPoint(lms[i].x, lms[i].y)
        const isWrist = i === LANDMARK_INDICES.WRIST
        const isTip =
          i === LANDMARK_INDICES.THUMB_TIP ||
          i === LANDMARK_INDICES.INDEX_TIP ||
          i === LANDMARK_INDICES.MIDDLE_TIP ||
          i === LANDMARK_INDICES.RING_TIP ||
          i === LANDMARK_INDICES.PINKY_TIP
        const isActiveIndex = i === LANDMARK_INDICES.INDEX_TIP && hand.intent === 'point'

        ctx.fillStyle = isActiveIndex
          ? 'rgba(255, 255, 255, 0.98)'
          : isWrist
            ? 'rgba(232, 238, 244, 0.9)'
            : isTip
              ? 'rgba(236, 240, 245, 0.88)'
              : 'rgba(210, 218, 226, 0.72)'
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, isActiveIndex ? 2.8 : isWrist ? 2.6 : isTip ? 2.1 : 1.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }, [collapsed, hands, mirrored])

  const label = pausedByVisibility
    ? 'PAUSED · TAB HIDDEN'
    : state === 'interrupted' && lighting.status === 'insufficient'
      ? 'LOW LIGHT'
      : GESTURE_STATUS_LABELS[state]

  return (
    <aside
      className={`gesture-tracker-panel ${collapsed ? 'is-collapsed' : ''}`}
      data-testid="gesture-tracker-panel"
      data-gesture-state={state}
      data-hand-count={hands.length}
      aria-label="Hand gesture tracking status"
    >
      <div className="gesture-tracker-header">
        <span className="gesture-tracker-status">
          <i className={`gesture-tracker-dot is-${state}`} />
          <span>{label}</span>
        </span>
        <div className="gesture-tracker-actions">
          {!collapsed && videoElement && (
            <button
              type="button"
              className="gesture-tracker-icon-btn"
              onClick={() => setShowPreview((v) => !v)}
              aria-label={showPreview ? 'Hide camera preview' : 'Show camera preview'}
              aria-pressed={showPreview}
              title={showPreview ? 'Hide camera preview' : 'Optional local preview'}
            >
              {showPreview ? <EyeOff size={12} /> : <Eye size={12} />}
            </button>
          )}
          <button
            type="button"
            className="gesture-tracker-icon-btn"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand hand tracker' : 'Collapse hand tracker'}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="gesture-tracker-body">
          <div className="gesture-tracker-stage">
            {showPreview && (
              <video
                ref={previewVideoRef}
                className={`gesture-tracker-preview ${mirrored ? 'is-mirrored' : ''}`}
                muted
                playsInline
                autoPlay
              />
            )}
            <canvas
              ref={canvasRef}
              className="gesture-tracker-canvas"
              width={PANEL_WIDTH}
              height={PANEL_HEIGHT}
              data-testid="gesture-skeleton-canvas"
            />
            {hands.length === 0 && !pausedByVisibility && (
              <span className="gesture-tracker-empty">
                {state === 'initializing'
                  ? 'STARTING CAMERA…'
                  : state === 'camera-error'
                    ? 'CAMERA UNAVAILABLE'
                    : 'SHOW 1 OR 2 HANDS'}
              </span>
            )}
            {pausedByVisibility && (
              <button type="button" className="gesture-resume-button" onClick={onResume}>
                Resume tracking
              </button>
            )}
          </div>

          <div className="gesture-tracker-meta">
            <span>
              HANDS {hands.length}
              {telemetry.inferenceFps > 0 ? ` · ${Math.round(telemetry.inferenceFps)}Hz` : ''}
            </span>
            <span>
              {lighting.status === 'insufficient'
                ? 'LIGHT: LOW'
                : lighting.status === 'dim'
                  ? 'LIGHT: DIM+'
                  : telemetry.inferenceLatencyMs > 0
                    ? `${Math.round(telemetry.inferenceLatencyMs)}ms`
                    : 'LOCAL'}
            </span>
          </div>

          {(lighting.warning || statusMessage) && (
            <div className={`gesture-tracker-notice is-${lighting.status}`} role="status">
              <strong>{lighting.warning ?? statusMessage}</strong>
              {lighting.guidance && <span>{lighting.guidance}</span>}
            </div>
          )}
        </div>
      )}
    </aside>
  )
}
