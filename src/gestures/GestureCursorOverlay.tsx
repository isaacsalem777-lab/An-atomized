import type { PointerVisualSnapshot } from './types'

type Props = {
  readonly pointers: readonly PointerVisualSnapshot[]
}

const RING_RADIUS = 9.5
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

/**
 * Renders grey-white fingertip cursors directly at the exact CSS coordinates derived
 * from the unified viewport coordinate mapper. Pointer-events remain disabled so
 * conventional mouse and touch interactions pass straight through.
 */
export function GestureCursorOverlay({ pointers }: Props) {
  if (pointers.length === 0) return null

  return (
    <div className="gesture-cursor-layer" aria-hidden="true">
      {pointers.map((pointer) => {
        const dashOffset = RING_CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, pointer.dwellProgress)))
        return (
          <div key={pointer.trackId}>
            <div
              className={`gesture-cursor gesture-cursor--${pointer.state} ${pointer.isPrimary ? 'is-primary' : 'is-secondary'}`}
              data-testid={`gesture-cursor-${pointer.trackId}`}
              data-cursor-state={pointer.state}
              data-cursor-x={pointer.point.cssX.toFixed(1)}
              data-cursor-y={pointer.point.cssY.toFixed(1)}
              style={{
                transform: `translate3d(${pointer.point.cssX.toFixed(2)}px, ${pointer.point.cssY.toFixed(2)}px, 0)`,
              }}
            >
              <svg className="gesture-cursor-ring" width="24" height="24" viewBox="0 0 24 24">
                <circle className="gesture-cursor-ring-track" cx="12" cy="12" r={RING_RADIUS} />
                {pointer.isPrimary && pointer.state === 'dwell' && (
                  <circle
                    className="gesture-cursor-ring-progress"
                    cx="12"
                    cy="12"
                    r={RING_RADIUS}
                    strokeDasharray={RING_CIRCUMFERENCE}
                    strokeDashoffset={dashOffset}
                  />
                )}
              </svg>
              <span className="gesture-cursor-dot" />
            </div>

            {pointer.pinchPoint && pointer.pinchPoint.inBounds && (
              <div
                className="gesture-pinch-marker"
                style={{
                  transform: `translate3d(${pointer.pinchPoint.cssX.toFixed(2)}px, ${pointer.pinchPoint.cssY.toFixed(2)}px, 0)`,
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
