import { applySafeExposureAdaptation } from './lowLight'
import type { GestureCameraError } from './types'

export type CameraSession = {
  readonly stream: MediaStream
  readonly video: HTMLVideoElement
  readonly exposureAdapted: boolean
  readonly stop: () => void
}

export function classifyCameraError(error: unknown): GestureCameraError {
  const err = error as { name?: string; message?: string } | null
  const name = err?.name ?? ''
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return {
      code: 'permission-denied',
      message: 'Webcam permission was denied. Allow camera access in your browser to use gesture controls.',
    }
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      code: 'device-not-found',
      message: 'No webcam device was found. Connect a camera or continue using mouse and keyboard.',
    }
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      code: 'device-busy',
      message: 'The webcam is currently in use by another application.',
    }
  }
  if (name === 'OverconstrainedError') {
    return {
      code: 'unsupported',
      message: 'The webcam does not support the requested video constraints.',
    }
  }
  return {
    code: 'initialization-failed',
    message: err?.message || 'The webcam could not be started.',
  }
}

export async function acquireLocalCamera(
  signal: AbortSignal,
  onTrackEnded: () => void,
): Promise<CameraSession> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    throw {
      name: 'UnsupportedError',
      message: 'Webcam capture (MediaDevices.getUserMedia) is unavailable in this browser.',
    }
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: 'user',
      width: { ideal: 640 },
      height: { ideal: 480 },
      frameRate: { ideal: 30, max: 30 },
    },
    audio: false,
  })

  if (signal.aborted) {
    stream.getTracks().forEach((track) => track.stop())
    throw new DOMException('Camera acquisition cancelled', 'AbortError')
  }

  const videoTrack = stream.getVideoTracks()[0]
  let exposureAdapted = false
  if (videoTrack) {
    exposureAdapted = await applySafeExposureAdaptation(videoTrack)
    if (signal.aborted) {
      stream.getTracks().forEach((track) => track.stop())
      throw new DOMException('Camera acquisition cancelled', 'AbortError')
    }
    videoTrack.addEventListener('ended', onTrackEnded)
  }

  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.autoplay = true
  video.srcObject = stream

  await new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Camera acquisition cancelled', 'AbortError'))
      return
    }
    const onLoaded = () => {
      cleanup()
      void video.play().then(() => resolve(), reject)
    }
    const onError = () => {
      cleanup()
      reject(new Error('The webcam stream could not be decoded.'))
    }
    const onAbort = () => {
      cleanup()
      reject(new DOMException('Camera acquisition cancelled', 'AbortError'))
    }
    const cleanup = () => {
      video.removeEventListener('loadedmetadata', onLoaded)
      video.removeEventListener('error', onError)
      signal.removeEventListener('abort', onAbort)
    }
    video.addEventListener('loadedmetadata', onLoaded)
    video.addEventListener('error', onError)
    signal.addEventListener('abort', onAbort, { once: true })
  })

  const stop = () => {
    if (videoTrack) {
      videoTrack.removeEventListener('ended', onTrackEnded)
    }
    stream.getTracks().forEach((track) => {
      try {
        track.stop()
      } catch {
        // Ignore already-stopped track errors during teardown
      }
    })
    try {
      video.pause()
      video.srcObject = null
      video.load()
    } catch {
      // Ignore cleanup errors on detached elements
    }
  }

  if (signal.aborted) {
    stop()
    throw new DOMException('Camera acquisition cancelled', 'AbortError')
  }

  return {
    stream,
    video,
    exposureAdapted,
    stop,
  }
}
