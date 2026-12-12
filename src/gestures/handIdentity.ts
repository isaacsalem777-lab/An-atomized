import { LANDMARK_INDICES, type HandSide, type LandmarkPoint, type RawHandDetection } from './types'

export type TrackedIdentity = {
  readonly trackId: number
  readonly detection: RawHandDetection
  readonly palmCenter: { readonly x: number; readonly y: number }
  readonly palmScale: number
  readonly stableHandedness: HandSide
  readonly consecutiveFrames: number
}

type InternalTrack = {
  trackId: number
  palmCenter: { x: number; y: number }
  palmScale: number
  leftVotes: number
  rightVotes: number
  consecutiveFrames: number
  lastSeenMs: number
}

export function computePalmCenter(landmarks: readonly LandmarkPoint[]): { x: number; y: number } {
  const indices = [
    LANDMARK_INDICES.WRIST,
    LANDMARK_INDICES.INDEX_MCP,
    LANDMARK_INDICES.MIDDLE_MCP,
    LANDMARK_INDICES.RING_MCP,
    LANDMARK_INDICES.PINKY_MCP,
  ]
  let sx = 0
  let sy = 0
  for (const idx of indices) {
    const lm = landmarks[idx]
    sx += lm.x
    sy += lm.y
  }
  return { x: sx / indices.length, y: sy / indices.length }
}

export function computePalmScale(landmarks: readonly LandmarkPoint[]): number {
  const wrist = landmarks[LANDMARK_INDICES.WRIST]
  const middleMcp = landmarks[LANDMARK_INDICES.MIDDLE_MCP]
  const indexMcp = landmarks[LANDMARK_INDICES.INDEX_MCP]
  const pinkyMcp = landmarks[LANDMARK_INDICES.PINKY_MCP]
  const wristToMiddle = Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y)
  const palmWidth = Math.hypot(pinkyMcp.x - indexMcp.x, pinkyMcp.y - indexMcp.y)
  return Math.max(0.04, wristToMiddle * 0.68 + palmWidth * 0.32)
}

/**
 * Maintains stable cross-frame hand identities across MediaPipe detection reordering,
 * temporary occlusion, and handedness flicker. Never trusts raw array indices.
 */
export class HandIdentityTracker {
  private nextTrackId = 1
  private tracks: InternalTrack[] = []
  private readonly maxMissedMs: number

  constructor(maxMissedMs = 280) {
    this.maxMissedMs = maxMissedMs
  }

  reset(): void {
    this.tracks = []
    this.nextTrackId = 1
  }

  update(detections: readonly RawHandDetection[], timestampMs: number): TrackedIdentity[] {
    // Expire stale tracks that exceeded occlusion grace window
    this.tracks = this.tracks.filter((track) => timestampMs - track.lastSeenMs <= this.maxMissedMs)

    const validDetections = detections.filter((d) => d.landmarks.length === 21)
    if (validDetections.length === 0) return []

    const candidates = validDetections.map((detection, index) => ({
      index,
      detection,
      palmCenter: computePalmCenter(detection.landmarks),
      palmScale: computePalmScale(detection.landmarks),
    }))

    const assignedTrackForCandidate = new Map<number, InternalTrack>()
    const usedTrackIds = new Set<number>()

    // Build all candidate-track pairs and pick globally minimal association cost (n <= 2)
    type Pair = { candidateIdx: number; track: InternalTrack; cost: number }
    const pairs: Pair[] = []
    for (const c of candidates) {
      for (const track of this.tracks) {
        const dist = Math.hypot(c.palmCenter.x - track.palmCenter.x, c.palmCenter.y - track.palmCenter.y)
        const maxRadius = Math.max(0.28, Math.max(c.palmScale, track.palmScale) * 2.5)
        if (dist > maxRadius) continue
        const trackSide: HandSide = track.leftVotes >= track.rightVotes ? 'Left' : 'Right'
        const sidePenalty = c.detection.handedness === trackSide ? 0 : 0.08
        pairs.push({ candidateIdx: c.index, track, cost: dist + sidePenalty })
      }
    }
    pairs.sort((a, b) => a.cost - b.cost)

    for (const pair of pairs) {
      if (assignedTrackForCandidate.has(pair.candidateIdx) || usedTrackIds.has(pair.track.trackId)) continue
      assignedTrackForCandidate.set(pair.candidateIdx, pair.track)
      usedTrackIds.add(pair.track.trackId)
    }

    const results: TrackedIdentity[] = []
    for (const c of candidates) {
      let track = assignedTrackForCandidate.get(c.index)
      if (!track) {
        track = {
          trackId: this.nextTrackId++,
          palmCenter: c.palmCenter,
          palmScale: c.palmScale,
          leftVotes: c.detection.handedness === 'Left' ? 1 : 0,
          rightVotes: c.detection.handedness === 'Right' ? 1 : 0,
          consecutiveFrames: 1,
          lastSeenMs: timestampMs,
        }
        this.tracks.push(track)
      } else {
        track.palmCenter = c.palmCenter
        track.palmScale = c.palmScale
        // Bounded EMA vote so transient handedness flips do not steal stable identity
        track.leftVotes = track.leftVotes * 0.78 + (c.detection.handedness === 'Left' ? 1 : 0)
        track.rightVotes = track.rightVotes * 0.78 + (c.detection.handedness === 'Right' ? 1 : 0)
        track.consecutiveFrames += 1
        track.lastSeenMs = timestampMs
      }

      const stableHandedness: HandSide = track.leftVotes >= track.rightVotes ? 'Left' : 'Right'
      results.push({
        trackId: track.trackId,
        detection: c.detection,
        palmCenter: c.palmCenter,
        palmScale: c.palmScale,
        stableHandedness,
        consecutiveFrames: track.consecutiveFrames,
      })
    }

    // Sort deterministically by trackId so downstream consumers never see array order flicker
    results.sort((a, b) => a.trackId - b.trackId)
    return results
  }
}
