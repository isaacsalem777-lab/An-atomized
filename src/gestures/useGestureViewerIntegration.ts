import { useCallback, useRef, useState } from 'react'
import type { AnatomyId } from '../data/anatomy'
import type { GestureSceneBridgeHandle } from './GestureSceneBridge'

const MAX_METRIC_SAMPLES = 240

export function useGestureViewerIntegration() {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const bridgeRef = useRef<GestureSceneBridgeHandle | null>(null)
  const metricsRef = useRef<{ frameTimesMs: number[]; inputToMotionSamplesMs: number[] }>({
    frameTimesMs: [],
    inputToMotionSamplesMs: [],
  })
  const [gesturesEnabled, setGesturesEnabled] = useState(false)
  const [gestureHoveredId, setGestureHoveredId] = useState<AnatomyId | null>(null)

  const onFrameMetric = useCallback((frameTimeMs: number, inputToMotionLatencyMs: number | null) => {
    const metrics = metricsRef.current
    metrics.frameTimesMs.push(frameTimeMs)
    if (metrics.frameTimesMs.length > MAX_METRIC_SAMPLES) {
      metrics.frameTimesMs.shift()
    }
    if (inputToMotionLatencyMs !== null) {
      metrics.inputToMotionSamplesMs.push(inputToMotionLatencyMs)
      if (metrics.inputToMotionSamplesMs.length > MAX_METRIC_SAMPLES) {
        metrics.inputToMotionSamplesMs.shift()
      }
    }
  }, [])

  return {
    stageRef,
    bridgeRef,
    metricsRef,
    gesturesEnabled,
    setGesturesEnabled,
    gestureHoveredId,
    setGestureHoveredId,
    onFrameMetric,
  }
}
