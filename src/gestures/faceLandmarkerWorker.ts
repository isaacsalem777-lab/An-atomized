import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import type { LandmarkPoint } from './types'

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

let faceLandmarker: FaceLandmarker | null = null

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

function toLandmarkPoints(landmarks: readonly { x: number; y: number; z: number }[]): LandmarkPoint[] {
  return landmarks.map((lm) => ({ x: lm.x, y: lm.y, z: lm.z }))
}

self.onmessage = async (event: MessageEvent<WorkerInMessage>) => {
  const msg = event.data

  if (msg.type === 'init') {
    try {
      enableModuleWorkerLoader()
      const vision = await FilesetResolver.forVisionTasks(msg.wasmBasePath)
      const options = {
        baseOptions: { modelAssetPath: msg.modelAssetPath, delegate: 'GPU' as const },
        runningMode: 'VIDEO' as const,
        numFaces: 1,
        minFaceDetectionConfidence: 0.5,
        minFacePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
      }
      try {
        faceLandmarker = await FaceLandmarker.createFromOptions(vision, options)
      } catch {
        faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
          ...options,
          baseOptions: { modelAssetPath: msg.modelAssetPath, delegate: 'CPU' },
        })
      }
      self.postMessage({ type: 'ready' })
    } catch (error) {
      self.postMessage({
        type: 'init-error',
        message: error instanceof Error ? error.message : 'Failed to initialize FaceLandmarker worker.',
      })
    }
    return
  }

  if (msg.type === 'frame') {
    const start = performance.now()
    try {
      if (!faceLandmarker) {
        msg.bitmap.close()
        self.postMessage({ type: 'result', id: msg.id, landmarks: null, inferenceLatencyMs: 0 })
        return
      }
      const result = faceLandmarker.detectForVideo(msg.bitmap, msg.timestampMs)
      msg.bitmap.close()
      const firstFace = result.faceLandmarks?.[0]
      self.postMessage({
        type: 'result',
        id: msg.id,
        landmarks: firstFace ? toLandmarkPoints(firstFace) : null,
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
        message: error instanceof Error ? error.message : 'Face inference failed.',
      })
    }
    return
  }

  if (msg.type === 'close') {
    try {
      faceLandmarker?.close()
    } catch {
      // Ignore cleanup errors
    }
    faceLandmarker = null
    self.close()
  }
}
