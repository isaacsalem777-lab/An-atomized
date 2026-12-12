import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { Hand } from 'lucide-react'
import type { AnatomyId } from '../data/anatomy'
import { acquireLocalCamera, classifyCameraError, type CameraSession } from './camera'
import { DEFAULT_COORDINATE_CONFIG, type CoordinateMapperConfig } from './coordinates'
import type { FaceLandmarkerRunner } from './faceLandmarkerClient'
import type { GestureSceneBridgeHandle } from './GestureSceneBridge'
import { GestureCursorOverlay } from './GestureCursorOverlay'
import { HandTrackerPanel } from './HandTrackerPanel'
import type { LandmarkerRunner } from './landmarkerClient'
import { DEFAULT_LIGHTING_ASSESSMENT, LowLightAdapter } from './lowLight'
import { GestureStateMachine } from './stateMachine'
import type {
  GestureCameraError,
  GestureCameraSnapshot,
  GestureStateName,
  GestureTelemetry,
  LandmarkPoint,
  LightingAssessment,
  PointerVisualSnapshot,
  RawHandDetection,
  TrackedHandSnapshot,
} from './types'
import './gestures.css'

export type GestureDebugApi = {
  feedSyntheticDetections: (
    detections: readonly RawHandDetection[],
    timestampMs?: number,
    faceLandmarks?: readonly LandmarkPoint[] | null,
  ) => void
  setLightingOverride: (assessment: LightingAssessment | null) => void
  getSnapshot: () => {
    state: GestureStateName
    testMode: GestureTestMode
    hands: readonly TrackedHandSnapshot[]
    pointers: readonly PointerVisualSnapshot[]
    telemetry: GestureTelemetry
    lighting: LightingAssessment
    activeCamera: boolean
    hoveredAnatomyId: AnatomyId | null
    frameTimesMs: readonly number[]
    inputToMotionSamplesMs: readonly number[]
  }
  getCameraSnapshot: () => GestureCameraSnapshot | null
  /** Test-only synchronization point for exact camera-reset restoration assertions. */
  captureHomeSnapshot: () => void
}

declare global {
  interface Window {
    __ANATOMIZED_GESTURE_DEBUG__?: GestureDebugApi
  }
}

type Props = {
  readonly stageRef: MutableRefObject<HTMLDivElement | null>
  readonly bridgeRef: MutableRefObject<GestureSceneBridgeHandle | null>
  readonly enabled: boolean
  readonly onEnabledChange: (enabled: boolean) => void
  readonly allowSelection: boolean
  readonly onSelect: (id: AnatomyId | null) => void
  readonly onHoverChange?: (id: AnatomyId | null) => void
  readonly compactTogglePlacement?: 'top-left' | 'view-controls'
  readonly metricsRef?: MutableRefObject<{
    frameTimesMs: number[]
    inputToMotionSamplesMs: number[]
  }>
}

const TARGET_INFERENCE_INTERVAL_MS = 38 // ~26 Hz target
const FACE_INFERENCE_INTERVAL_MS = 120 // ~8 Hz; sufficient for relative temple tracking
const DEBUG_HOOK_ENABLED = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV === true

export type GestureTestMode = 'off' | 'synthetic' | 'camera'

/**
 * Test-only modes are selected by URL so automated suites can exercise viewer integration
 * without depending on MediaPipe assets or a physical camera. They remain opt-in and never
 * change the disabled-by-default production experience.
 */
function readGestureTestMode(): GestureTestMode {
  if (typeof window === 'undefined') return 'off'
  const mode = new URLSearchParams(window.location.search).get('gestureTestMode')
  return mode === 'synthetic' || mode === 'camera' ? mode : 'off'
}

function createNoopLandmarkerRunner(): LandmarkerRunner {
  return {
    workerMode: 'worker',
    async detect() {
      return { detections: [], inferenceLatencyMs: 0, workerMode: 'worker' as const }
    },
    dispose() {},
  }
}

export function GestureViewportAdapter({
  stageRef,
  bridgeRef,
  enabled,
  onEnabledChange,
  allowSelection,
  onSelect,
  onHoverChange,
  compactTogglePlacement = 'top-left',
  metricsRef,
}: Props) {
  const [pausedByVisibility, setPausedByVisibility] = useState(false)
  const [gestureState, setGestureState] = useState<GestureStateName>('disabled')
  const [hands, setHands] = useState<readonly TrackedHandSnapshot[]>([])
  const [pointers, setPointers] = useState<readonly PointerVisualSnapshot[]>([])
  const [lighting, setLighting] = useState<LightingAssessment>(DEFAULT_LIGHTING_ASSESSMENT)
  const [cameraError, setCameraError] = useState<GestureCameraError | null>(null)
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null)
  const [telemetry, setTelemetry] = useState<GestureTelemetry>({
    inferenceLatencyMs: 0,
    faceLatencyMs: 0,
    inputToMotionLatencyMs: 0,
    inferenceFps: 0,
    workerMode: 'pending',
    lastFrameTimestampMs: 0,
  })

  const stateMachineRef = useRef<GestureStateMachine | null>(null)
  if (!stateMachineRef.current) {
    stateMachineRef.current = new GestureStateMachine()
  }
  const lowLightRef = useRef<LowLightAdapter | null>(null)
  if (!lowLightRef.current) {
    lowLightRef.current = new LowLightAdapter()
  }

  const lightingOverrideRef = useRef<LightingAssessment | null>(null)
  // The inference loop reads this synchronously; React state alone can be overwritten by
  // the next successful frame after a track ends.
  const cameraErrorRef = useRef<GestureCameraError | null>(null)
  const latestFaceLandmarksRef = useRef<readonly LandmarkPoint[] | null>(null)
  const faceLatencyRef = useRef(0)
  const lastHoveredRef = useRef<AnatomyId | null>(null)
  const allowSelectionRef = useRef(allowSelection)
  allowSelectionRef.current = allowSelection
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect
  const onHoverRef = useRef(onHoverChange)
  onHoverRef.current = onHoverChange

  const viewportSizeRef = useRef({ width: 800, height: 600 })
  const videoSizeRef = useRef({ width: 640, height: 480 })
  const mirrored = true

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const updateSize = () => {
      const rect = stage.getBoundingClientRect()
      viewportSizeRef.current = {
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
      }
    }
    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(stage)
    window.addEventListener('resize', updateSize)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateSize)
    }
  }, [stageRef])

  const processDetections = useCallback(
    (
      detections: readonly RawHandDetection[],
      timestampMs: number,
      lightingState: LightingAssessment,
      inferenceLatencyMs: number,
      workerMode: GestureTelemetry['workerMode'],
      fps: number,
      faceLandmarks: readonly LandmarkPoint[] | null = null,
      faceLatencyMs = 0,
    ) => {
      const bridge = bridgeRef.current
      if (bridge?.isConventionalInputActive()) {
        bridge.clearPending()
        return
      }

      const coordConfig: CoordinateMapperConfig = {
        ...DEFAULT_COORDINATE_CONFIG,
        videoWidth: videoSizeRef.current.width,
        videoHeight: videoSizeRef.current.height,
        viewportWidth: viewportSizeRef.current.width,
        viewportHeight: viewportSizeRef.current.height,
        mirrored,
      }

      const output = stateMachineRef.current!.step({
        enabled: true,
        initializing: false,
        cameraError: cameraErrorRef.current,
        lightingStatus: lightingState.status,
        detections,
        faceLandmarks: faceLandmarks ?? undefined,
        timestampMs,
        coordinateConfig: coordConfig,
        allowSelection: allowSelectionRef.current,
        raycastAtPoint: bridge ? (pt) => bridge.raycastAtPoint(pt) : undefined,
      })

      if (output.cameraCommand.kind !== 'none') {
        bridge?.enqueueCommand(output.cameraCommand, performance.now())
      } else {
        bridge?.clearPending()
      }

      if (output.hoveredAnatomyId !== lastHoveredRef.current) {
        lastHoveredRef.current = output.hoveredAnatomyId
        onHoverRef.current?.(output.hoveredAnatomyId)
      }

      if (output.selectedAnatomyId && allowSelectionRef.current) {
        onSelectRef.current(output.selectedAnatomyId)
      }

      setGestureState(output.state)
      setHands(output.hands)
      setPointers(output.pointers)
      setTelemetry((prev) => ({
        ...prev,
        inferenceLatencyMs,
        faceLatencyMs,
        inferenceFps: fps,
        workerMode,
        lastFrameTimestampMs: timestampMs,
      }))
    },
    [bridgeRef],
  )

  // Pause safely when page becomes hidden; require explicit resume
  useEffect(() => {
    if (!enabled) return
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setPausedByVisibility(true)
        setHands([])
        setPointers([])
        latestFaceLandmarksRef.current = null
        bridgeRef.current?.clearPending()
        stateMachineRef.current?.reset()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [bridgeRef, enabled])

  // The reset gesture restores the exact view that was present when tracking began.
  useEffect(() => {
    if (enabled && !pausedByVisibility) {
      bridgeRef.current?.captureHomeSnapshot()
    }
  }, [bridgeRef, enabled, pausedByVisibility])

  useEffect(() => {
    if (!enabled || pausedByVisibility) {
      if (!enabled) {
        setGestureState('disabled')
        setHands([])
        setPointers([])
        latestFaceLandmarksRef.current = null
        faceLatencyRef.current = 0
        cameraErrorRef.current = null
        setCameraError(null)
        setVideoElement(null)
        setLighting(DEFAULT_LIGHTING_ASSESSMENT)
        stateMachineRef.current?.reset()
        lowLightRef.current?.reset()
        bridgeRef.current?.clearPending()
        if (lastHoveredRef.current !== null) {
          lastHoveredRef.current = null
          onHoverRef.current?.(null)
        }
      }
      return
    }

    const testMode = readGestureTestMode()
    if (testMode === 'synthetic') {
      // Deterministic viewer mode: no camera permission, no MediaPipe assets, no inference loop.
      cameraErrorRef.current = null
      latestFaceLandmarksRef.current = null
      faceLatencyRef.current = 0
      setGestureState('searching')
      setCameraError(null)
      setVideoElement(null)
      return () => {
        stateMachineRef.current?.reset()
        bridgeRef.current?.clearPending()
      }
    }

    const abortController = new AbortController()
    let session: CameraSession | null = null
    let runner: LandmarkerRunner | null = null
    let faceRunner: FaceLandmarkerRunner | null = null
    let rafId: number | null = null
    let inFlight = false
    let faceInFlight = false
    let lastFaceInferAt = 0
    let lastInferAt = 0
    let inferCount = 0
    let fpsWindowStart = performance.now()
    let currentFps = 0

    // Reusable offscreen buffer for lighting analysis & bounded dim-light enhancement
    let workCanvas: HTMLCanvasElement | null = document.createElement('canvas')
    let workCtx: CanvasRenderingContext2D | null = workCanvas.getContext('2d', { willReadFrequently: true })

    setGestureState('initializing')
    cameraErrorRef.current = null
    setCameraError(null)

    const teardown = () => {
      abortController.abort()
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
      session?.stop()
      session = null
      runner?.dispose()
      runner = null
      faceRunner?.dispose()
      faceRunner = null
      latestFaceLandmarksRef.current = null
      faceLatencyRef.current = 0
      setVideoElement(null)
      workCanvas = null
      workCtx = null
      bridgeRef.current?.clearPending()
    }

    void (async () => {
      try {
        const [handModule, faceModule, camSession] = await Promise.all([
          import('./landmarkerClient'),
          import('./faceLandmarkerClient').catch(() => null),
          acquireLocalCamera(abortController.signal, () => {
            if (abortController.signal.aborted) return
            const err: GestureCameraError = {
              code: 'disconnected',
              message: 'The webcam disconnected. Reconnect your camera and re-enable gestures.',
            }
            cameraErrorRef.current = err
            setCameraError(err)
            setGestureState('camera-error')
            setHands([])
            setPointers([])
            bridgeRef.current?.clearPending()
          }),
        ])

        if (abortController.signal.aborted) {
          camSession.stop()
          return
        }
        session = camSession
        setVideoElement(camSession.video)
        videoSizeRef.current = {
          width: camSession.video.videoWidth || 640,
          height: camSession.video.videoHeight || 480,
        }

        const landmarkerRunner =
          testMode === 'camera'
            ? createNoopLandmarkerRunner()
            : await handModule.createHandLandmarkerRunner(abortController.signal)
        if (abortController.signal.aborted) {
          landmarkerRunner.dispose()
          return
        }
        runner = landmarkerRunner

        // Face inference is optional: if this model is unavailable, hand gestures remain
        // fully functional and temple zoom simply deactivates.
        if (testMode !== 'camera' && faceModule) {
          const faceLandmarkerRunner = await faceModule
            .createFaceLandmarkerRunner(abortController.signal)
            .catch(() => null)
          if (abortController.signal.aborted) {
            faceLandmarkerRunner?.dispose()
            return
          }
          faceRunner = faceLandmarkerRunner
        }
        setGestureState('searching')

        const loop = () => {
          if (abortController.signal.aborted || !session || !runner) return
          if (cameraErrorRef.current) {
            bridgeRef.current?.clearPending()
            return
          }
          rafId = requestAnimationFrame(loop)

          const now = performance.now()
          if (inFlight || now - lastInferAt < TARGET_INFERENCE_INTERVAL_MS) return
          if (session.video.readyState < 2 || session.video.videoWidth === 0) return

          const vw = session.video.videoWidth
          const vh = session.video.videoHeight
          videoSizeRef.current = { width: vw, height: vh }

          let source: HTMLCanvasElement | HTMLVideoElement = session.video
          let activeLighting = lightingOverrideRef.current ?? DEFAULT_LIGHTING_ASSESSMENT

          if (workCanvas && workCtx) {
            if (workCanvas.width !== vw || workCanvas.height !== vh) {
              workCanvas.width = vw
              workCanvas.height = vh
            }
            workCtx.drawImage(session.video, 0, 0, vw, vh)
            const imgData = workCtx.getImageData(0, 0, vw, vh)
            if (!lightingOverrideRef.current) {
              activeLighting = lowLightRef.current!.assessFrame(
                imgData.data as unknown as Uint8ClampedArray,
                vw,
                vh,
                now,
                session.exposureAdapted,
              )
            }
            if (lowLightRef.current!.enhanceImageDataInPlace(imgData.data as unknown as Uint8ClampedArray, activeLighting)) {
              workCtx.putImageData(imgData, 0, 0)
              source = workCanvas
            }
          }

          setLighting(activeLighting)
          if (activeLighting.status === 'insufficient') {
            lastInferAt = now
            latestFaceLandmarksRef.current = null
            faceLatencyRef.current = 0
            processDetections([], now, activeLighting, 0, runner.workerMode, currentFps)
            return
          }

          if (!faceRunner) {
            latestFaceLandmarksRef.current = null
            faceLatencyRef.current = 0
          } else if (!faceInFlight && now - lastFaceInferAt >= FACE_INFERENCE_INTERVAL_MS) {
            faceInFlight = true
            lastFaceInferAt = now
            void faceRunner
              .detect(source, now)
              .then((result) => {
                if (abortController.signal.aborted) return
                latestFaceLandmarksRef.current = result.landmarks
                faceLatencyRef.current = result.inferenceLatencyMs
              })
              .catch(() => {
                // Temple zoom deactivates cleanly when face inference is unreliable.
                latestFaceLandmarksRef.current = null
              })
              .finally(() => {
                faceInFlight = false
              })
          }

          inFlight = true
          lastInferAt = now
          void runner
            .detect(source, now)
            .then((result) => {
              if (abortController.signal.aborted) return
              inferCount += 1
              const elapsedFps = performance.now() - fpsWindowStart
              if (elapsedFps >= 1000) {
                currentFps = (inferCount * 1000) / elapsedFps
                inferCount = 0
                fpsWindowStart = performance.now()
              }
              processDetections(
                result.detections,
                now,
                activeLighting,
                result.inferenceLatencyMs,
                result.workerMode,
                currentFps,
                latestFaceLandmarksRef.current,
                faceLatencyRef.current,
              )
            })
            .catch(() => {
              // Drop failed single frame without crashing session
            })
            .finally(() => {
              inFlight = false
            })
        }

        rafId = requestAnimationFrame(loop)
      } catch (error) {
        if (abortController.signal.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
          return
        }
        const classified = classifyCameraError(error)
        cameraErrorRef.current = classified
        setCameraError(classified)
        setGestureState('camera-error')
        setHands([])
        setPointers([])
      }
    })()

    return teardown
  }, [bridgeRef, enabled, pausedByVisibility, processDetections])

  // Development-only deterministic test seam. Vite removes it from production bundles.
  useEffect(() => {
    if (!DEBUG_HOOK_ENABLED) return
    const testMode = readGestureTestMode()
    window.__ANATOMIZED_GESTURE_DEBUG__ = {
      feedSyntheticDetections(detections, timestampMs = performance.now(), faceLandmarks = null) {
        if (!enabled) return
        const lightingState = lightingOverrideRef.current ?? DEFAULT_LIGHTING_ASSESSMENT
        setLighting(lightingState)
        processDetections(detections, timestampMs, lightingState, 4.2, 'worker', 26, faceLandmarks, 0)
      },
      setLightingOverride(assessment) {
        lightingOverrideRef.current = assessment
        if (assessment) setLighting(assessment)
      },
      getSnapshot() {
        const samples = metricsRef?.current
        const latestLatency =
          samples && samples.inputToMotionSamplesMs.length > 0
            ? samples.inputToMotionSamplesMs[samples.inputToMotionSamplesMs.length - 1]
            : telemetry.inputToMotionLatencyMs
        return {
          state: gestureState,
          testMode,
          hands,
          pointers,
          telemetry: {
            ...telemetry,
            inputToMotionLatencyMs: latestLatency,
          },
          lighting,
          activeCamera: Boolean(videoElement?.srcObject),
          hoveredAnatomyId: lastHoveredRef.current,
          frameTimesMs: samples ? [...samples.frameTimesMs] : [],
          inputToMotionSamplesMs: samples ? [...samples.inputToMotionSamplesMs] : [],
        }
      },
      getCameraSnapshot() {
        return bridgeRef.current?.getCameraSnapshot() ?? null
      },
      captureHomeSnapshot() {
        bridgeRef.current?.captureHomeSnapshot()
      },
    }
    return () => {
      delete window.__ANATOMIZED_GESTURE_DEBUG__
    }
  }, [bridgeRef, enabled, gestureState, hands, lighting, metricsRef, pointers, processDetections, telemetry, videoElement])

  const toggleGestures = useCallback(() => {
    setPausedByVisibility(false)
    onEnabledChange(!enabled)
  }, [enabled, onEnabledChange])

  const resumeGestures = useCallback(() => {
    setPausedByVisibility(false)
  }, [])

  const statusNote = useMemo(() => {
    if (cameraError) return cameraError.message
    if (pausedByVisibility) return 'Tracking suspended while tab was hidden.'
    return null
  }, [cameraError, pausedByVisibility])

  return (
    <>
      <button
        type="button"
        className={`gesture-toggle-button gesture-toggle--${compactTogglePlacement} ${enabled ? 'is-active' : ''}`}
        data-testid="gesture-toggle-button"
        aria-pressed={enabled}
        aria-label={enabled ? 'Disable gesture controls' : 'Enable gesture controls'}
        title={enabled ? 'Disable hand gesture controls' : 'Enable webcam hand gesture controls (local only)'}
        onClick={toggleGestures}
      >
        <Hand size={14} />
        <span>{enabled ? 'Gestures On' : 'Gestures'}</span>
      </button>

      {enabled && (
        <>
          <GestureCursorOverlay pointers={pointers} />
          <HandTrackerPanel
            state={gestureState}
            hands={hands}
            lighting={lighting}
            telemetry={telemetry}
            mirrored={mirrored}
            videoElement={videoElement}
            statusMessage={statusNote}
            pausedByVisibility={pausedByVisibility}
            onResume={resumeGestures}
          />
        </>
      )}
    </>
  )
}
