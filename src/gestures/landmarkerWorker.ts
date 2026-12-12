import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import type { HandSide, RawHandDetection } from './types'

type InitMessage = {
  type: 'init'
  wasmBasePath: string
  modelAssetPath: string
}

type FrameMessage = {
  type: 'frame'
  id: number
  timestampMs: number
  bitmap: ImageBitmap
}

type CloseMessage = {
  type: 'close'
}

type WorkerInMessage = InitMessage | FrameMessage | CloseMessage

let landmarker: HandLandmarker | null = null

function enableModuleWorkerLoader() {
  const workerGlobal = self as unknown as {
    importScripts?: (...urls: string[]) => void
    import?: (specifier: string) => Promise<unknown>
  }
  // MediaPipe tries importScripts first, then self.import. A module worker must take the
  // ESM path, and the local public/ asset must be imported natively rather than transformed
  // by Vite's dev import analysis.
  workerGlobal.importScripts = () => {
    throw new TypeError('Module worker uses dynamic ESM import')
  }
  // new Function keeps the import native: Vite would otherwise rewrite even a variable
  // dynamic import and reject a verbatim public/ WASM module during development.
  workerGlobal.import = new Function('specifier', 'return import(specifier)') as (
    specifier: string,
  ) => Promise<unknown>
}

function parseHandedness(label: string | undefined): HandSide {
  return label === 'Left' ? 'Left' : 'Right'
}

self.onmessage = async (event: MessageEvent<WorkerInMessage>) => {
  const msg = event.data
  if (msg.type === 'init') {
    try {
      enableModuleWorkerLoader()
      const vision = await FilesetResolver.forVisionTasks(msg.wasmBasePath)
      try {
        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: msg.modelAssetPath,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        })
      } catch {
        // Fall back to CPU delegate inside worker if GPU WebGL delegate is unavailable in worker context
        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: msg.modelAssetPath,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        })
      }
      self.postMessage({ type: 'ready' })
    } catch (error) {
      self.postMessage({
        type: 'init-error',
        message: error instanceof Error ? error.message : 'Failed to initialize HandLandmarker worker.',
      })
    }
    return
  }

  if (msg.type === 'frame') {
    const start = performance.now()
    try {
      if (!landmarker) {
        msg.bitmap.close()
        self.postMessage({ type: 'result', id: msg.id, detections: [], inferenceLatencyMs: 0 })
        return
      }
      const result = landmarker.detectForVideo(msg.bitmap, msg.timestampMs)
      msg.bitmap.close()
      const detections: RawHandDetection[] = (result.landmarks ?? []).map((landmarks, idx) => {
        const category = result.handedness?.[idx]?.[0]
        return {
          landmarks: landmarks.map((lm) => ({ x: lm.x, y: lm.y, z: lm.z })),
          handedness: parseHandedness(category?.categoryName),
          score: category?.score ?? 0.75,
        }
      })
      self.postMessage({
        type: 'result',
        id: msg.id,
        detections,
        inferenceLatencyMs: performance.now() - start,
      })
    } catch (error) {
      try {
        msg.bitmap.close()
      } catch {
        // Ignore already-closed bitmap
      }
      self.postMessage({
        type: 'frame-error',
        id: msg.id,
        message: error instanceof Error ? error.message : 'Hand inference failed.',
      })
    }
    return
  }

  if (msg.type === 'close') {
    try {
      landmarker?.close()
    } catch {
      // Ignore cleanup errors
    }
    landmarker = null
    self.close()
  }
}
