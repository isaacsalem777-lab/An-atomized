import type { HandSide, RawHandDetection } from './types'

export type LandmarkerInferenceResult = {
  readonly detections: readonly RawHandDetection[]
  readonly inferenceLatencyMs: number
  readonly workerMode: 'worker' | 'main-thread'
}

export interface LandmarkerRunner {
  readonly workerMode: 'worker' | 'main-thread'
  detect(source: HTMLCanvasElement | HTMLVideoElement, timestampMs: number): Promise<LandmarkerInferenceResult>
  dispose(): void
}

const WASM_BASE_PATH = '/assets/mediapipe/wasm'
const MODEL_ASSET_PATH = '/assets/mediapipe/hand_landmarker.task'

function parseHandedness(label: string | undefined): HandSide {
  return label === 'Left' ? 'Left' : 'Right'
}

async function createWorkerRunner(signal: AbortSignal): Promise<LandmarkerRunner> {
  if (typeof Worker === 'undefined' || typeof createImageBitmap !== 'function') {
    throw new Error('Web Worker or ImageBitmap is unavailable.')
  }

  const worker = new Worker(new URL('./landmarkerWorker.ts', import.meta.url), { type: 'module' })

  await new Promise<void>((resolve, reject) => {
    const onMessage = (event: MessageEvent<{ type: string; message?: string }>) => {
      if (event.data.type === 'ready') {
        cleanup()
        resolve()
      } else if (event.data.type === 'init-error') {
        cleanup()
        reject(new Error(event.data.message ?? 'Worker init failed'))
      }
    }
    const onError = (err: ErrorEvent) => {
      cleanup()
      reject(new Error(err.message || 'Worker runtime error'))
    }
    const onAbort = () => {
      cleanup()
      worker.terminate()
      reject(new DOMException('Landmarker init cancelled', 'AbortError'))
    }
    const cleanup = () => {
      clearTimeout(timer)
      worker.removeEventListener('message', onMessage)
      worker.removeEventListener('error', onError)
      signal.removeEventListener('abort', onAbort)
    }
    const timer = setTimeout(() => {
      cleanup()
      worker.terminate()
      reject(new Error('Worker initialization timed out'))
    }, 6000)
    worker.addEventListener('message', onMessage)
    worker.addEventListener('error', onError)
    signal.addEventListener('abort', onAbort, { once: true })
    worker.postMessage({
      type: 'init',
      wasmBasePath: WASM_BASE_PATH,
      modelAssetPath: MODEL_ASSET_PATH,
    })
  })

  let nextId = 1
  let disposed = false

  return {
    workerMode: 'worker',
    async detect(source, timestampMs) {
      if (disposed) return { detections: [], inferenceLatencyMs: 0, workerMode: 'worker' }
      const id = nextId++
      const bitmap = await createImageBitmap(source)
      return new Promise<LandmarkerInferenceResult>((resolve, reject) => {
        const onMessage = (
          event: MessageEvent<{
            type: string
            id?: number
            detections?: RawHandDetection[]
            inferenceLatencyMs?: number
            message?: string
          }>,
        ) => {
          if (event.data.id !== id) return
          worker.removeEventListener('message', onMessage)
          if (event.data.type === 'result') {
            resolve({
              detections: event.data.detections ?? [],
              inferenceLatencyMs: event.data.inferenceLatencyMs ?? 0,
              workerMode: 'worker',
            })
          } else {
            reject(new Error(event.data.message ?? 'Worker frame error'))
          }
        }
        worker.addEventListener('message', onMessage)
        worker.postMessage({ type: 'frame', id, timestampMs, bitmap }, [bitmap])
      })
    },
    dispose() {
      if (disposed) return
      disposed = true
      try {
        worker.postMessage({ type: 'close' })
      } catch {
        // Ignore postMessage errors on closed worker
      }
      worker.terminate()
    },
  }
}

async function createMainThreadRunner(signal: AbortSignal): Promise<LandmarkerRunner> {
  const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
  if (signal.aborted) throw new DOMException('Landmarker init cancelled', 'AbortError')

  const vision = await FilesetResolver.forVisionTasks(WASM_BASE_PATH)
  if (signal.aborted) throw new DOMException('Landmarker init cancelled', 'AbortError')

  let landmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: MODEL_ASSET_PATH,
      delegate: 'GPU',
    },
    runningMode: 'VIDEO',
    numHands: 2,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  }).catch(() =>
    HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_ASSET_PATH,
        delegate: 'CPU',
      },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    }),
  )

  if (signal.aborted) {
    landmarker.close()
    throw new DOMException('Landmarker init cancelled', 'AbortError')
  }

  return {
    workerMode: 'main-thread',
    async detect(source, timestampMs) {
      const start = performance.now()
      const result = landmarker.detectForVideo(source, timestampMs)
      const detections: RawHandDetection[] = (result.landmarks ?? []).map((landmarks, idx) => {
        const category = result.handedness?.[idx]?.[0]
        return {
          landmarks: landmarks.map((lm) => ({ x: lm.x, y: lm.y, z: lm.z })),
          handedness: parseHandedness(category?.categoryName),
          score: category?.score ?? 0.75,
        }
      })
      return {
        detections,
        inferenceLatencyMs: performance.now() - start,
        workerMode: 'main-thread',
      }
    },
    dispose() {
      try {
        landmarker.close()
      } catch {
        // Ignore close errors
      }
    },
  }
}

/**
 * Lazy-loads MediaPipe HandLandmarker only when gesture controls are activated.
 * Prefers Web Worker inference and falls back cleanly to bounded main-thread inference if unsupported.
 */
export async function createHandLandmarkerRunner(signal: AbortSignal): Promise<LandmarkerRunner> {
  try {
    return await createWorkerRunner(signal)
  } catch (error) {
    if (signal.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
      throw error
    }
    return createMainThreadRunner(signal)
  }
}
