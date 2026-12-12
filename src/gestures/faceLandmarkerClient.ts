import type { LandmarkPoint } from './types'

export type FaceLandmarkerResult = {
  /** Face-relative landmarks in normalized camera coordinates, or null when no face is stable. */
  readonly landmarks: readonly LandmarkPoint[] | null
  readonly inferenceLatencyMs: number
  readonly workerMode: 'worker' | 'main-thread'
}

export interface FaceLandmarkerRunner {
  readonly workerMode: 'worker' | 'main-thread'
  detect(source: HTMLCanvasElement | HTMLVideoElement, timestampMs: number): Promise<FaceLandmarkerResult>
  dispose(): void
}

const WASM_BASE_PATH = '/assets/mediapipe/wasm'
const MODEL_ASSET_PATH = '/assets/mediapipe/face_landmarker.task'
const FACE_COUNT = 1

async function createWorkerRunner(signal: AbortSignal): Promise<FaceLandmarkerRunner> {
  if (typeof Worker === 'undefined' || typeof createImageBitmap !== 'function') {
    throw new Error('Web Worker or ImageBitmap is unavailable.')
  }

  const worker = new Worker(new URL('./faceLandmarkerWorker.ts', import.meta.url), { type: 'module' })

  await new Promise<void>((resolve, reject) => {
    const onMessage = (event: MessageEvent<{ type: string; message?: string }>) => {
      if (event.data.type === 'ready') {
        cleanup()
        resolve()
      } else if (event.data.type === 'init-error') {
        cleanup()
        reject(new Error(event.data.message ?? 'Face worker init failed'))
      }
    }
    const onError = (err: ErrorEvent) => {
      cleanup()
      reject(new Error(err.message || 'Face worker runtime error'))
    }
    const onAbort = () => {
      cleanup()
      worker.terminate()
      reject(new DOMException('FaceLandmarker init cancelled', 'AbortError'))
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
      reject(new Error('Face worker initialization timed out'))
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
      if (disposed) return { landmarks: null, inferenceLatencyMs: 0, workerMode: 'worker' }
      const id = nextId++
      const bitmap = await createImageBitmap(source)
      return new Promise<FaceLandmarkerResult>((resolve, reject) => {
        const onMessage = (
          event: MessageEvent<{
            type: string
            id?: number
            landmarks?: readonly LandmarkPoint[] | null
            inferenceLatencyMs?: number
            message?: string
          }>,
        ) => {
          if (event.data.id !== id) return
          worker.removeEventListener('message', onMessage)
          if (event.data.type === 'result') {
            resolve({
              landmarks: event.data.landmarks ?? null,
              inferenceLatencyMs: event.data.inferenceLatencyMs ?? 0,
              workerMode: 'worker',
            })
          } else {
            reject(new Error(event.data.message ?? 'Face worker frame error'))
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

async function createMainThreadRunner(signal: AbortSignal): Promise<FaceLandmarkerRunner> {
  const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')
  if (signal.aborted) throw new DOMException('FaceLandmarker init cancelled', 'AbortError')

  const vision = await FilesetResolver.forVisionTasks(WASM_BASE_PATH)
  if (signal.aborted) throw new DOMException('FaceLandmarker init cancelled', 'AbortError')

  const options = {
    baseOptions: { modelAssetPath: MODEL_ASSET_PATH, delegate: 'GPU' as const },
    runningMode: 'VIDEO' as const,
    numFaces: FACE_COUNT,
    minFaceDetectionConfidence: 0.5,
    minFacePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: false,
  }

  let faceLandmarker = await FaceLandmarker.createFromOptions(vision, options).catch(() =>
    FaceLandmarker.createFromOptions(vision, {
      ...options,
      baseOptions: { modelAssetPath: MODEL_ASSET_PATH, delegate: 'CPU' },
    }),
  )

  if (signal.aborted) {
    faceLandmarker.close()
    throw new DOMException('FaceLandmarker init cancelled', 'AbortError')
  }

  return {
    workerMode: 'main-thread',
    async detect(source, timestampMs) {
      const start = performance.now()
      const result = faceLandmarker.detectForVideo(source, timestampMs)
      const firstFace = result.faceLandmarks?.[0]
      return {
        landmarks: firstFace ? firstFace.map((lm) => ({ x: lm.x, y: lm.y, z: lm.z })) : null,
        inferenceLatencyMs: performance.now() - start,
        workerMode: 'main-thread',
      }
    },
    dispose() {
      try {
        faceLandmarker.close()
      } catch {
        // Ignore close errors
      }
    },
  }
}

/**
 * Lazy, local-only FaceLandmarker used solely for face-relative temple positions.
 * No face identity, embeddings, recordings, or network uploads are produced.
 */
export async function createFaceLandmarkerRunner(signal: AbortSignal): Promise<FaceLandmarkerRunner> {
  try {
    return await createWorkerRunner(signal)
  } catch (error) {
    if (signal.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
      throw error
    }
    return createMainThreadRunner(signal)
  }
}
