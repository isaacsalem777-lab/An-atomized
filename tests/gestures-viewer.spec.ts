import { expect, test, type Page } from '@playwright/test'
import {
  LANDMARK_INDICES,
  type GestureCameraSnapshot,
  type HandSide,
  type LandmarkPoint,
  type RawHandDetection,
} from '../src/gestures/types'

function buildPose(opts: {
  cx?: number
  cy?: number
  scale?: number
  pinch?: 'index' | 'middle' | 'ring' | 'none'
  pointing?: boolean
} = {}): LandmarkPoint[] {
  const cx = opts.cx ?? 0.5
  const cy = opts.cy ?? 0.5
  const s = opts.scale ?? 0.16
  const pts: LandmarkPoint[] = Array.from({ length: 21 }, () => ({ x: cx, y: cy, z: 0 }))
  pts[LANDMARK_INDICES.WRIST] = { x: cx, y: cy + s * 0.9, z: 0 }
  pts[LANDMARK_INDICES.THUMB_CMC] = { x: cx - s * 0.35, y: cy + s * 0.65, z: 0 }
  pts[LANDMARK_INDICES.THUMB_MCP] = { x: cx - s * 0.5, y: cy + s * 0.38, z: 0 }
  pts[LANDMARK_INDICES.THUMB_IP] = { x: cx - s * 0.55, y: cy + s * 0.14, z: 0 }
  pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx - s * 0.52, y: cy - s * 0.05, z: 0 }
  pts[LANDMARK_INDICES.INDEX_MCP] = { x: cx - s * 0.28, y: cy + s * 0.05, z: 0 }
  pts[LANDMARK_INDICES.INDEX_PIP] = { x: cx - s * 0.3, y: cy - s * 0.35, z: 0 }
  pts[LANDMARK_INDICES.INDEX_DIP] = { x: cx - s * 0.31, y: cy - s * 0.6, z: 0 }
  pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx - s * 0.32, y: cy - s * 0.85, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_MCP] = { x: cx - s * 0.05, y: cy - s * 0.02, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_PIP] = { x: cx - s * 0.05, y: cy - s * 0.45, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_DIP] = { x: cx - s * 0.05, y: cy - s * 0.72, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.05, y: cy - s * 0.96, z: 0 }
  pts[LANDMARK_INDICES.RING_MCP] = { x: cx + s * 0.18, y: cy + s * 0.04, z: 0 }
  pts[LANDMARK_INDICES.RING_PIP] = { x: cx + s * 0.19, y: cy - s * 0.38, z: 0 }
  pts[LANDMARK_INDICES.RING_DIP] = { x: cx + s * 0.2, y: cy - s * 0.64, z: 0 }
  pts[LANDMARK_INDICES.RING_TIP] = { x: cx + s * 0.21, y: cy - s * 0.88, z: 0 }
  pts[LANDMARK_INDICES.PINKY_MCP] = { x: cx + s * 0.4, y: cy + s * 0.14, z: 0 }
  pts[LANDMARK_INDICES.PINKY_PIP] = { x: cx + s * 0.42, y: cy - s * 0.2, z: 0 }
  pts[LANDMARK_INDICES.PINKY_DIP] = { x: cx + s * 0.43, y: cy - s * 0.42, z: 0 }
  pts[LANDMARK_INDICES.PINKY_TIP] = { x: cx + s * 0.44, y: cy - s * 0.62, z: 0 }

  if (opts.pointing) {
    pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.05, y: cy + s * 0.22, z: 0 }
    pts[LANDMARK_INDICES.MIDDLE_DIP] = { x: cx - s * 0.05, y: cy + s * 0.12, z: 0 }
    pts[LANDMARK_INDICES.RING_TIP] = { x: cx + s * 0.18, y: cy + s * 0.24, z: 0 }
    pts[LANDMARK_INDICES.RING_DIP] = { x: cx + s * 0.18, y: cy + s * 0.14, z: 0 }
    pts[LANDMARK_INDICES.PINKY_TIP] = { x: cx + s * 0.38, y: cy + s * 0.28, z: 0 }
    pts[LANDMARK_INDICES.PINKY_DIP] = { x: cx + s * 0.38, y: cy + s * 0.18, z: 0 }
  }
  if (opts.pinch === 'index') {
    pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx - s * 0.28, y: cy - s * 0.3, z: 0 }
    pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx - s * 0.26, y: cy - s * 0.3, z: 0 }
  } else if (opts.pinch === 'middle') {
    pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx - s * 0.12, y: cy - s * 0.35, z: 0 }
    pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.1, y: cy - s * 0.35, z: 0 }
    pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx - s * 0.5, y: cy - s * 0.85, z: 0 }
  } else if (opts.pinch === 'ring') {
    pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx + s * 0.05, y: cy - s * 0.35, z: 0 }
    pts[LANDMARK_INDICES.RING_TIP] = { x: cx + s * 0.07, y: cy - s * 0.35, z: 0 }
    pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx - s * 0.5, y: cy - s * 0.85, z: 0 }
    pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.15, y: cy - s * 0.96, z: 0 }
  }
  return pts
}

function detection(landmarks: LandmarkPoint[], handedness: HandSide = 'Right', score = 0.94): RawHandDetection {
  return { landmarks, handedness, score }
}

function trackMediaRequests(page: Page): string[] {
  const requests: string[] = []
  page.on('request', (request) => {
    if (/mediapipe|hand_landmarker|vision_wasm/i.test(request.url())) requests.push(request.url())
  })
  return requests
}

async function installMockWebcam(page: Page, mode: 'ok' | 'deny') {
  await page.addInitScript(`
    window.__MOCK_WEBCAM_TRACKS__ = [];
    window.__MOCK_WEBCAM_MODE__ = ${JSON.stringify(mode)};
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: async () => {
          if (window.__MOCK_WEBCAM_MODE__ === 'deny') {
            const err = new Error('Permission denied');
            err.name = 'NotAllowedError';
            throw err;
          }
          const canvas = document.createElement('canvas');
          canvas.width = 640;
          canvas.height = 480;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#505862';
          ctx.fillRect(0, 0, 640, 480);
          const stream = canvas.captureStream(15);
          stream.getTracks().forEach((t) => window.__MOCK_WEBCAM_TRACKS__.push(t));
          return stream;
        },
      },
    });
  `)
}

async function waitForSyntheticMode(page: Page) {
  await page.waitForFunction(() => {
    const snap = window.__ANATOMIZED_GESTURE_DEBUG__?.getSnapshot()
    return snap?.testMode === 'synthetic' && snap.state === 'searching'
  })
}

async function feedDetections(
  page: Page,
  frames: ReadonlyArray<{
    detections: readonly RawHandDetection[]
    timestampMs: number
    faceLandmarks?: readonly LandmarkPoint[] | null
  }>,
) {
  await page.evaluate((input) => {
    const api = window.__ANATOMIZED_GESTURE_DEBUG__!
    for (const frame of input) {
      api.feedSyntheticDetections(frame.detections, frame.timestampMs, frame.faceLandmarks ?? null)
    }
  }, frames)
}

async function getCameraSnapshot(page: Page): Promise<GestureCameraSnapshot> {
  const snap = await page.evaluate(() => window.__ANATOMIZED_GESTURE_DEBUG__!.getCameraSnapshot())
  if (!snap) throw new Error('Gesture camera snapshot unavailable')
  return snap
}

/** Waits out any lesson camera-arrival animation before capturing a manipulation baseline. */
async function waitForCameraStable(page: Page): Promise<GestureCameraSnapshot> {
  let previous = await getCameraSnapshot(page)
  let stableFrames = 0
  await expect
    .poll(
      async () => {
        const current = await page.evaluate(() => new Promise<GestureCameraSnapshot>((resolve, reject) => {
          // Wait across actual frames so a paused renderer cannot count two reads of one stale frame.
          requestAnimationFrame(() => requestAnimationFrame(() => {
            const snapshot = window.__ANATOMIZED_GESTURE_DEBUG__?.getCameraSnapshot()
            if (snapshot) resolve(snapshot)
            else reject(new Error('Gesture camera snapshot unavailable'))
          }))
        }))
        const stable =
          current.position.every((v, i) => Math.abs(v - previous.position[i]) < 1e-5) &&
          current.target.every((v, i) => Math.abs(v - previous.target[i]) < 1e-5) &&
          current.quaternion.every((v, i) => Math.abs(v - previous.quaternion[i]) < 1e-5) &&
          Math.abs(current.distance - previous.distance) < 1e-5 &&
          Math.abs(current.zoom - previous.zoom) < 1e-5
        previous = current
        stableFrames = stable ? stableFrames + 1 : 0
        return stableFrames >= 3
      },
      { timeout: 15000, intervals: [100] },
    )
    .toBe(true)
  return previous
}

async function openMuscularLesson(page: Page) {
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Muscular System' }).click()
  await page.getByRole('button', { name: /^Open .+ lesson$/ }).first().click()
  await expect(page.locator('.model-stage')).toHaveAttribute('data-muscular-ready', 'true', { timeout: 30000 })
}

async function getGestureSnapshot(page: Page) {
  return page.evaluate(() => window.__ANATOMIZED_GESTURE_DEBUG__!.getSnapshot())
}

function summarizeMs(samples: readonly number[]) {
  if (samples.length === 0) return { count: 0, p50: 0, p95: 0 }
  const sorted = [...samples].sort((a, b) => a - b)
  return {
    count: sorted.length,
    p50: Number(sorted[Math.floor((sorted.length - 1) * 0.5)].toFixed(2)),
    p95: Number(sorted[Math.floor((sorted.length - 1) * 0.95)].toFixed(2)),
  }
}

test('gestures stay disabled by default without camera access or MediaPipe requests', async ({ page }) => {
  const mediaRequests = trackMediaRequests(page)
  await page.addInitScript(`
    window.__GET_USER_MEDIA_CALLS__ = 0;
    const original = navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
    if (original) {
      navigator.mediaDevices.getUserMedia = function (...args) {
        window.__GET_USER_MEDIA_CALLS__ += 1;
        return original.apply(this, args);
      };
    }
  `)
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Unseal archive', exact: true })).toBeVisible()
  const toggle = page.getByTestId('gesture-toggle-button')
  if (await toggle.count()) await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => window.__GET_USER_MEDIA_CALLS__)).toBe(0)
  expect(mediaRequests).toEqual([])
})

test('synthetic gestures rotate the real viewer camera, agree with raycast hover, and preserve mouse control', async ({
  page,
}) => {
  test.setTimeout(90000)
  const mediaRequests = trackMediaRequests(page)
  await page.goto('/?gestureTestMode=synthetic')
  await openMuscularLesson(page)

  const toggle = page.getByTestId('gesture-toggle-button')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('gesture-tracker-panel')).toBeVisible()
  await waitForSyntheticMode(page)

  const canvas = page.locator('.model-stage canvas').first()
  const beforeMouse = await getCameraSnapshot(page)
  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('Viewport canvas has no visible bounds')
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width * 0.65, bounds.y + bounds.height * 0.46, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(250)
  const afterMouse = await getCameraSnapshot(page)
  expect(afterMouse.quaternion.some((v, i) => Math.abs(v - beforeMouse.quaternion[i]) > 1e-4)).toBe(true)

  const beforeRotate = await getCameraSnapshot(page)
  const base = await page.evaluate(() => performance.now())
  await feedDetections(
    page,
    [0.55, 0.55, 0.4, 0.3].map((cx, index) => ({
      detections: [detection(buildPose({ cx, cy: 0.5, pinch: 'index' }))],
      timestampMs: base + index * 40,
    })),
  )
  await page.waitForTimeout(300)
  const afterRotate = await getCameraSnapshot(page)
  expect(afterRotate.quaternion.some((v, i) => Math.abs(v - beforeRotate.quaternion[i]) > 1e-4)).toBe(true)
  expect(afterRotate.distance).toBeCloseTo(beforeRotate.distance, 3)
  expect(afterRotate.target.every((v, i) => Math.abs(v - beforeRotate.target[i]) < 1e-4)).toBe(true)

  // Pointing at the same normalized viewport coordinate drives both the visible cursor
  // and the Three.js raycast used by selection.
  const candidates = [
    { cx: 0.5, cy: 0.5 },
    { cx: 0.5, cy: 0.42 },
    { cx: 0.5, cy: 0.58 },
    { cx: 0.42, cy: 0.5 },
    { cx: 0.58, cy: 0.5 },
    { cx: 0.44, cy: 0.44 },
    { cx: 0.56, cy: 0.56 },
  ]
  const pointBase = await page.evaluate(() => performance.now() + 300)
  let gestureSnap = await getGestureSnapshot(page)
  for (const [index, point] of candidates.entries()) {
    const pointPose = buildPose({ ...point, pointing: true })
    await feedDetections(page, [
      { detections: [detection(pointPose)], timestampMs: pointBase + index * 120 },
      { detections: [detection(pointPose)], timestampMs: pointBase + index * 120 + 45 },
    ])
    gestureSnap = await getGestureSnapshot(page)
    if (gestureSnap.hoveredAnatomyId !== null) break
  }
  const primaryCursor = gestureSnap.pointers.find((pointer) => pointer.isPrimary)
  expect(primaryCursor).toBeDefined()
  expect(gestureSnap.hoveredAnatomyId).not.toBeNull()
  expect(primaryCursor?.hoveredAnatomyId).toBe(gestureSnap.hoveredAnatomyId)
  await expect(page.locator('[data-testid^="gesture-cursor-"]')).toHaveCount(1)

  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByTestId('gesture-tracker-panel')).toHaveCount(0)
  expect(mediaRequests).toEqual([])
})

test('synthetic challenge gesture rotation never discloses answers or accepts identification input', async ({
  page,
}) => {
  test.setTimeout(90000)
  const mediaRequests = trackMediaRequests(page)
  await page.goto('/?gestureTestMode=synthetic')
  await page.getByRole('button', { name: 'Unseal archive', exact: true }).click()
  await page.getByRole('button', { name: 'Open Skeleton' }).click()
  await page.getByRole('button', { name: 'Open Skull lesson' }).click()
  const canvas = page.locator('[data-testid="challenge-main-canvas"] canvas')
  await expect(canvas).toBeVisible()
  await expect
    .poll(() => page.getByTestId('challenge-main-canvas').getAttribute('data-structure-count'), { timeout: 30000 })
    .not.toBeNull()

  const toggle = page.getByTestId('gesture-toggle-button')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.click()
  await waitForSyntheticMode(page)

  await waitForCameraStable(page)
  const before = await getCameraSnapshot(page)
  const base = await page.evaluate(() => performance.now())
  await feedDetections(
    page,
    [0.55, 0.55, 0.4, 0.3].map((cx, index) => ({
      detections: [detection(buildPose({ cx, cy: 0.5, pinch: 'index' }))],
      timestampMs: base + index * 40,
    })),
  )
  await page.waitForTimeout(300)
  const after = await getCameraSnapshot(page)
  expect(after.quaternion.some((v, i) => Math.abs(v - before.quaternion[i]) > 1e-4)).toBe(true)
  expect(after.distance).toBeCloseTo(before.distance, 3)

  const answerBefore = await page.getByTestId('challenge-answer').inputValue()
  const pointPose = buildPose({ cx: 0.5, cy: 0.5, pointing: true })
  const pointBase = await page.evaluate(() => performance.now() + 300)
  await feedDetections(page, [
    { detections: [detection(pointPose)], timestampMs: pointBase },
    { detections: [detection(pointPose)], timestampMs: pointBase + 45 },
    { detections: [detection(pointPose)], timestampMs: pointBase + 560 },
  ])
  await expect(page.locator('[data-testid^="gesture-cursor-"]')).toHaveCount(1)
  expect(await page.getByTestId('challenge-answer').inputValue()).toBe(answerBefore)
  await expect(page.getByTestId('gesture-tracker-panel')).not.toContainText(/frontal|nasal|maxilla|mandible/i)

  await page.getByTestId('challenge-answer').fill('Frontal bone')
  expect(await page.getByTestId('challenge-answer').inputValue()).toBe('Frontal bone')
  expect(mediaRequests).toEqual([])
})

test('synthetic two-hand gestures pan and zoom the real muscular camera without roll', async ({ page }) => {
  test.setTimeout(90000)
  const mediaRequests = trackMediaRequests(page)
  await page.goto('/?gestureTestMode=synthetic')
  await openMuscularLesson(page)
  const stage = page.locator('.model-stage')

  await page.getByTestId('gesture-toggle-button').click()
  await waitForSyntheticMode(page)

  const before = await waitForCameraStable(page)
  const base = await page.evaluate(() => performance.now())
  const posePair = (leftCx: number, rightCx: number) => [
    detection(buildPose({ cx: leftCx, cy: 0.5, pinch: 'index' }), 'Left'),
    detection(buildPose({ cx: rightCx, cy: 0.5, pinch: 'index' }), 'Right'),
  ]
  await feedDetections(page, [
    { detections: posePair(0.65, 0.35), timestampMs: base },
    { detections: posePair(0.65, 0.35), timestampMs: base + 40 },
    { detections: posePair(0.7, 0.28), timestampMs: base + 85 },
  ])
  await page.waitForTimeout(300)
  const after = await getCameraSnapshot(page)

  expect(after.target.some((v, i) => Math.abs(v - before.target[i]) > 1e-3)).toBe(true)
  expect(Math.abs(after.distance - before.distance)).toBeGreaterThan(0.01)
  expect(after.quaternion.every((v, i) => Math.abs(v - before.quaternion[i]) < 1e-5)).toBe(true)

  await page.setViewportSize({ width: 920, height: 700 })
  const pointPose = buildPose({ cx: 0.5, cy: 0.5, pointing: true })
  const pointBase = await page.evaluate(() => performance.now() + 300)
  await feedDetections(page, [
    { detections: [detection(pointPose)], timestampMs: pointBase },
    { detections: [detection(pointPose)], timestampMs: pointBase + 45 },
  ])
  const cursorBox = await page.locator('[data-testid^="gesture-cursor-"]').first().boundingBox()
  const stageBox = await stage.boundingBox()
  expect(cursorBox && stageBox).toBeTruthy()
  if (cursorBox && stageBox) {
    expect(cursorBox.x).toBeGreaterThanOrEqual(stageBox.x - 20)
    expect(cursorBox.x).toBeLessThanOrEqual(stageBox.x + stageBox.width + 20)
  }
  expect(mediaRequests).toEqual([])
})

test('mock webcam lifecycle handles denial, activation, disconnection, and cleanup without MediaPipe', async ({
  page,
}) => {
  test.setTimeout(90000)
  const mediaRequests = trackMediaRequests(page)
  await installMockWebcam(page, 'deny')
  await page.goto('/?gestureTestMode=camera')
  await openMuscularLesson(page)

  const toggle = page.getByTestId('gesture-toggle-button')
  await toggle.click()
  await expect(page.getByTestId('gesture-tracker-panel')).toContainText('CAMERA ERROR')
  await toggle.click()

  await page.evaluate(() => {
    ;(window as unknown as { __MOCK_WEBCAM_MODE__: string }).__MOCK_WEBCAM_MODE__ = 'ok'
  })
  await toggle.click()
  await page.waitForFunction(() => {
    const snap = window.__ANATOMIZED_GESTURE_DEBUG__?.getSnapshot()
    return snap?.testMode === 'camera' && snap.state === 'searching' && snap.activeCamera
  })
  const trackStates = await page.evaluate(() =>
    (window as unknown as { __MOCK_WEBCAM_TRACKS__: MediaStreamTrack[] }).__MOCK_WEBCAM_TRACKS__.map((t) => t.readyState),
  )
  expect(trackStates.length).toBeGreaterThan(0)
  expect(trackStates.every((state) => state === 'live')).toBe(true)

  await page.evaluate(() => {
    const tracks = (window as unknown as { __MOCK_WEBCAM_TRACKS__: MediaStreamTrack[] }).__MOCK_WEBCAM_TRACKS__
    tracks[tracks.length - 1].dispatchEvent(new Event('ended'))
  })
  await expect.poll(async () => (await getGestureSnapshot(page)).state, { timeout: 10000 }).toBe('camera-error')
  await expect(page.getByTestId('gesture-tracker-panel')).toContainText('CAMERA ERROR')

  await toggle.click()
  await expect(page.getByTestId('gesture-tracker-panel')).toHaveCount(0)
  const endedStates = await page.evaluate(() =>
    (window as unknown as { __MOCK_WEBCAM_TRACKS__: MediaStreamTrack[] }).__MOCK_WEBCAM_TRACKS__.map((t) => t.readyState),
  )
  expect(endedStates.length).toBeGreaterThan(0)
  expect(endedStates.every((state) => state === 'ended')).toBe(true)
  expect(mediaRequests).toEqual([])
})

// ---------------------------------------------------------------------------
// Advanced local gestures: portal pan, middle-finger reset, and temple zoom.
// ---------------------------------------------------------------------------

const ADVANCED_S = 0.16

function advancedIndexTipPose(rawX: number, rawY: number): LandmarkPoint[] {
  return buildPose({ cx: rawX + ADVANCED_S * 0.32, cy: rawY + ADVANCED_S * 0.85, pointing: true })
}

function advancedAnchorPose(): LandmarkPoint[] {
  return buildPose({ cx: 0.5, cy: 0.62 })
}

function advancedPortalCenter() {
  const anchor = advancedAnchorPose()
  return { x: anchor[LANDMARK_INDICES.INDEX_TIP].x, y: anchor[LANDMARK_INDICES.INDEX_TIP].y }
}

function advancedResetPose(cx = 0.5, cy = 0.5): LandmarkPoint[] {
  const s = ADVANCED_S
  const pts = buildPose({ cx, cy, pointing: true })
  pts[LANDMARK_INDICES.INDEX_MCP] = { x: cx - s * 0.2, y: cy + s * 0.05, z: 0 }
  pts[LANDMARK_INDICES.INDEX_PIP] = { x: cx - s * 0.22, y: cy + s * 0.02, z: 0 }
  pts[LANDMARK_INDICES.INDEX_DIP] = { x: cx - s * 0.1, y: cy + s * 0.11, z: 0 }
  pts[LANDMARK_INDICES.INDEX_TIP] = { x: cx + s * 0.02, y: cy + s * 0.18, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_MCP] = { x: cx - s * 0.05, y: cy - s * 0.02, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_PIP] = { x: cx - s * 0.05, y: cy - s * 0.45, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_DIP] = { x: cx - s * 0.05, y: cy - s * 0.72, z: 0 }
  pts[LANDMARK_INDICES.MIDDLE_TIP] = { x: cx - s * 0.05, y: cy - s * 0.96, z: 0 }
  pts[LANDMARK_INDICES.THUMB_TIP] = { x: cx + s * 0.55, y: cy + s * 0.3, z: 0 }
  return pts
}

function advancedTempleAnchorPose(rawX: number, rawY: number): LandmarkPoint[] {
  const pts = buildPose({ cx: rawX + 0.12, cy: rawY + 0.1, pointing: true })
  const extend = (mcp: number, pip: number, dip: number, tip: number, x: number, y: number) => {
    pts[mcp] = { x: x + 0.02, y: y + 0.11, z: 0 }
    pts[pip] = { x: x + 0.01, y: y + 0.045, z: 0 }
    pts[dip] = { x, y: y + 0.018, z: 0 }
    pts[tip] = { x, y, z: 0 }
  }
  extend(
    LANDMARK_INDICES.INDEX_MCP,
    LANDMARK_INDICES.INDEX_PIP,
    LANDMARK_INDICES.INDEX_DIP,
    LANDMARK_INDICES.INDEX_TIP,
    rawX,
    rawY,
  )
  extend(
    LANDMARK_INDICES.MIDDLE_MCP,
    LANDMARK_INDICES.MIDDLE_PIP,
    LANDMARK_INDICES.MIDDLE_DIP,
    LANDMARK_INDICES.MIDDLE_TIP,
    rawX + 0.012,
    rawY,
  )
  pts[LANDMARK_INDICES.THUMB_TIP] = { x: rawX + 0.2, y: rawY + 0.22, z: 0 }
  return pts
}

function advancedFaceLandmarks(leftRawX = 0.58, rightRawX = 0.42, y = 0.45): LandmarkPoint[] {
  const face: LandmarkPoint[] = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5, z: 0 }))
  face[234] = { x: leftRawX, y, z: 0 }
  face[454] = { x: rightRawX, y, z: 0 }
  return face
}

function expectCameraUnchanged(before: GestureCameraSnapshot, after: GestureCameraSnapshot, tolerance = 1e-3) {
  expect(after.position.every((v, i) => Math.abs(v - before.position[i]) < tolerance)).toBe(true)
  expect(after.target.every((v, i) => Math.abs(v - before.target[i]) < tolerance)).toBe(true)
  expect(after.quaternion.every((v, i) => Math.abs(v - before.quaternion[i]) < tolerance)).toBe(true)
  expect(Math.abs(after.distance - before.distance)).toBeLessThan(tolerance)
  expect(Math.abs(after.zoom - before.zoom)).toBeLessThan(tolerance)
}

async function feedPortalArc(
  page: Page,
  anchorSide: HandSide,
  controlSide: HandSide,
  angles: readonly number[],
  settleAngle = 0,
  settleFrames = 5,
  baseTimestampMs?: number,
) {
  // A single synthetic feed call must keep timestamps contiguous: hand identity expires after
  // 280ms, so re-basing a second batch after a real-time wait would look like tracking loss.
  const base = baseTimestampMs ?? (await page.evaluate(() => performance.now()))
  const center = advancedPortalCenter()
  const radius = 0.13
  const point = (angle: number) =>
    detection(
      advancedIndexTipPose(center.x + Math.cos(angle) * radius, center.y + Math.sin(angle) * radius),
      controlSide,
    )
  const anchor = () => detection(advancedAnchorPose(), anchorSide)
  const frames = Array.from({ length: settleFrames }, (_, index) => ({
    detections: [anchor(), point(settleAngle)],
    timestampMs: base + index * 40,
  }))
  let timestampMs = base + settleFrames * 40
  for (const angle of angles) {
    frames.push({ detections: [anchor(), point(angle)], timestampMs })
    timestampMs += 40
  }
  await feedDetections(page, frames)
  return timestampMs
}

for (const [anchorSide, controlSide] of [
  ['Left', 'Right'],
  ['Right', 'Left'],
] as const) {
  for (const [direction, angles, expectedTargetXSign] of [
    ['clockwise-left', [-0.08, -0.16, -0.24, -0.32, -0.4, -0.48, -0.56], -1],
    ['counterclockwise-right', [0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.56], 1],
  ] as const) {
    test(`synthetic portal pan ${anchorSide}-${controlSide} ${direction} moves the real camera`, async ({ page }) => {
      test.setTimeout(90000)
      await page.goto('/?gestureTestMode=synthetic')
      await openMuscularLesson(page)
      await page.getByTestId('gesture-toggle-button').click()
      await waitForSyntheticMode(page)
      await waitForCameraStable(page)

      const before = await getCameraSnapshot(page)
      await feedPortalArc(page, anchorSide, controlSide, angles)
      await expect.poll(async () => (await getGestureSnapshot(page)).state, { timeout: 10000 }).toBe('portal-pan')
      await page.waitForTimeout(350)
      const after = await getCameraSnapshot(page)
      expect((after.target[0] - before.target[0]) * expectedTargetXSign).toBeGreaterThan(0.01)
      expect(Math.abs(after.target[1] - before.target[1])).toBeLessThan(1e-3)
      expect(Math.abs(after.distance - before.distance)).toBeLessThan(1e-3)
      expect(Math.max(...after.quaternion.map((value, i) => Math.abs(value - before.quaternion[i])))).toBeLessThan(1e-3)
    })
  }
}

test('synthetic portal rejects linear motion and handles wraparound plus reversal without jumps', async ({
  page,
}) => {
  test.setTimeout(90000)
  await page.goto('/?gestureTestMode=synthetic')
  await openMuscularLesson(page)
  await page.getByTestId('gesture-toggle-button').click()
  await waitForSyntheticMode(page)
  await waitForCameraStable(page)

  const beforeLinear = await getCameraSnapshot(page)
  const center = advancedPortalCenter()
  const base = await page.evaluate(() => performance.now())
  const anchor = () => detection(advancedAnchorPose(), 'Left')
  await feedDetections(
    page,
    [0.72, 0.68, 0.64, 0.6, 0.56, 0.52, 0.48].map((rawX, index) => ({
      detections: [anchor(), detection(advancedIndexTipPose(rawX, center.y + 0.05), 'Right')],
      timestampMs: base + index * 40,
    })),
  )
  await page.waitForTimeout(250)
  expect((await getGestureSnapshot(page)).state).not.toBe('portal-pan')
  expectCameraUnchanged(beforeLinear, await getCameraSnapshot(page))

  const wrapNextTimestampMs = await feedPortalArc(
    page,
    'Left',
    'Right',
    [Math.PI - 0.05, Math.PI + 0.04, -Math.PI + 0.1, -Math.PI + 0.18, -Math.PI + 0.26],
    Math.PI - 0.13,
  )
  await expect.poll(async () => (await getGestureSnapshot(page)).state, { timeout: 10000 }).toBe('portal-pan')
  await page.waitForTimeout(300)
  const wrapped = await getCameraSnapshot(page)
  expect(Math.abs(wrapped.target[0] - beforeLinear.target[0])).toBeLessThan(0.5)

  const beforeReverse = await getCameraSnapshot(page)
  await feedPortalArc(
    page,
    'Left',
    'Right',
    [-Math.PI + 0.18, -Math.PI + 0.1, -Math.PI + 0.02],
    -Math.PI + 0.26,
    0,
    wrapNextTimestampMs,
  )
  await page.waitForTimeout(300)
  expect((await getGestureSnapshot(page)).state).toBe('portal-pan')
  const reversed = await getCameraSnapshot(page)
  expect(reversed.target[0]).toBeLessThan(beforeReverse.target[0] - 0.005)
  expect(Math.abs(reversed.target[1] - beforeReverse.target[1])).toBeLessThan(1e-3)
  expect(Math.abs(reversed.distance - beforeReverse.distance)).toBeLessThan(1e-3)
})

test('synthetic portal pan moves the real camera horizontally, shows PORTAL PAN, and never selects', async ({
  page,
}) => {
  test.setTimeout(90000)
  const mediaRequests = trackMediaRequests(page)
  await page.goto('/?gestureTestMode=synthetic')
  await openMuscularLesson(page)
  await page.getByTestId('gesture-toggle-button').click()
  await waitForSyntheticMode(page)

  const panel = page.getByTestId('gesture-tracker-panel')
  const stage = page.locator('.model-stage')
  const before = await getCameraSnapshot(page)
  const selectedBefore = await stage.getAttribute('data-selected-id')
  const base = await page.evaluate(() => performance.now())
  const center = advancedPortalCenter()
  const radius = 0.13
  const anchor = () => detection(advancedAnchorPose(), 'Left')
  const control = (angle: number) =>
    detection(
      advancedIndexTipPose(center.x + Math.cos(angle) * radius, center.y + Math.sin(angle) * radius),
      'Right',
    )

  const frames = [0, 0, 0, 0, 0].map((_, index) => ({
    detections: [anchor(), control(0)],
    timestampMs: base + index * 40,
  }))
  // Decreasing raw angle maps to increasing mirrored viewport angle (clockwise), which pans left.
  for (const angle of [-0.08, -0.16, -0.24, -0.32, -0.4, -0.48, -0.56]) {
    frames.push({ detections: [anchor(), control(angle)], timestampMs: base + frames.length * 40 })
  }
  await feedDetections(page, frames)

  await expect.poll(async () => (await getGestureSnapshot(page)).state, { timeout: 10000 }).toBe('portal-pan')
  await expect(panel).toContainText('PORTAL PAN')
  await page.waitForTimeout(350)
  const after = await getCameraSnapshot(page)
  expect(after.target[0]).toBeLessThan(before.target[0] - 0.01)
  expect(Math.abs(after.target[1] - before.target[1])).toBeLessThan(1e-3)
  expect(Math.abs(after.distance - before.distance)).toBeLessThan(1e-3)
  expect(Math.max(...after.quaternion.map((value, i) => Math.abs(value - before.quaternion[i])))).toBeLessThan(1e-3)
  const gestureSnap = await getGestureSnapshot(page)
  expect(gestureSnap.hoveredAnatomyId).toBeNull()
  expect(await stage.getAttribute('data-selected-id')).toBe(selectedBefore)

  const releaseAt = base + frames.length * 40 + 40
  await feedDetections(page, [{ detections: [anchor()], timestampMs: releaseAt }])
  await expect.poll(async () => (await getGestureSnapshot(page)).state, { timeout: 10000 }).not.toBe('portal-pan')
  const released = await getCameraSnapshot(page)
  await page.waitForTimeout(300)
  expectCameraUnchanged(released, await getCameraSnapshot(page))
  expect(mediaRequests).toEqual([])
})

test('synthetic middle-finger hold restores the exact camera home once and shows CAMERA RESET', async ({
  page,
}) => {
  test.setTimeout(90000)
  await page.goto('/?gestureTestMode=synthetic')
  await openMuscularLesson(page)
  await page.getByTestId('gesture-toggle-button').click()
  await waitForSyntheticMode(page)

  const panel = page.getByTestId('gesture-tracker-panel')
  await waitForCameraStable(page)
  const home = await getCameraSnapshot(page)
  await page.evaluate(() => window.__ANATOMIZED_GESTURE_DEBUG__!.captureHomeSnapshot())
  const rotateBase = await page.evaluate(() => performance.now())
  await feedDetections(
    page,
    [0.55, 0.55, 0.4, 0.3].map((cx, index) => ({
      detections: [detection(buildPose({ cx, cy: 0.5, pinch: 'index' }))],
      timestampMs: rotateBase + index * 40,
    })),
  )
  await page.waitForTimeout(300)
  const changed = await getCameraSnapshot(page)
  expect(changed.quaternion.some((v, i) => Math.abs(v - home.quaternion[i]) > 1e-3)).toBe(true)

  const resetBase = await page.evaluate(() => performance.now())
  const resetFrames = Array.from({ length: 20 }, (_, index) => ({
    detections: [detection(advancedResetPose(), 'Left')],
    timestampMs: resetBase + index * 40,
  }))
  await feedDetections(page, resetFrames)
  await expect.poll(async () => (await getGestureSnapshot(page)).state, { timeout: 10000 }).toBe('camera-reset')
  await expect(panel).toContainText('CAMERA RESET')
  await page.waitForTimeout(1200)
  const restored = await getCameraSnapshot(page)
  expect(restored.position.every((v, i) => Math.abs(v - home.position[i]) < 2e-3)).toBe(true)
  expect(restored.target.every((v, i) => Math.abs(v - home.target[i]) < 2e-3)).toBe(true)
  expect(restored.quaternion.every((v, i) => Math.abs(v - home.quaternion[i]) < 2e-3)).toBe(true)
  expect(Math.abs(restored.distance - home.distance)).toBeLessThan(2e-3)
  expect(Math.abs(restored.zoom - home.zoom)).toBeLessThan(2e-3)

  // Continued holding after the first fire cannot emit a second reset or drift away.
  await feedDetections(
    page,
    Array.from({ length: 8 }, (_, index) => ({
      detections: [detection(advancedResetPose(), 'Left')],
      timestampMs: resetBase + 800 + index * 40,
    })),
  )
  await page.waitForTimeout(250)
  expectCameraUnchanged(restored, await getCameraSnapshot(page), 2e-3)
})

test('synthetic temple zoom uses face-relative landmarks, shows TEMPLE ZOOM, and releases without selection', async ({
  page,
}) => {
  test.setTimeout(90000)
  const mediaRequests = trackMediaRequests(page)
  await page.goto('/?gestureTestMode=synthetic')
  await openMuscularLesson(page)
  await page.getByTestId('gesture-toggle-button').click()
  await waitForSyntheticMode(page)

  const panel = page.getByTestId('gesture-tracker-panel')
  await waitForCameraStable(page)
  const home = await getCameraSnapshot(page)
  const base = await page.evaluate(() => performance.now() + 1000)
  const anchor = () => detection(advancedTempleAnchorPose(0.58, 0.45), 'Left')
  const control = (rawX: number) => detection(advancedIndexTipPose(rawX, 0.45), 'Right')
  const face = advancedFaceLandmarks()

  // A fixed-position lookalike without face landmarks must never activate temple zoom.
  await feedDetections(
    page,
    Array.from({ length: 9 }, (_, index) => ({
      detections: [anchor(), control(0.4)],
      timestampMs: base + index * 40,
      faceLandmarks: null,
    })),
  )
  expect((await getGestureSnapshot(page)).state).not.toBe('temple-zoom')

  const settle = Array.from({ length: 9 }, (_, index) => ({
    detections: [anchor(), control(0.4)],
    timestampMs: base + 400 + index * 40,
    faceLandmarks: face,
  }))
  await feedDetections(page, settle)
  for (const [index, rawX] of [0.28, 0.22, 0.16].entries()) {
    await feedDetections(page, [
      {
        detections: [anchor(), control(rawX)],
        timestampMs: base + 800 + index * 80,
        faceLandmarks: face,
      },
    ])
    await page.waitForTimeout(80)
  }
  await expect.poll(async () => (await getGestureSnapshot(page)).state, { timeout: 10000 }).toBe('temple-zoom')
  await expect(panel).toContainText('TEMPLE ZOOM')
  await page.waitForTimeout(350)
  const zoomedOut = await getCameraSnapshot(page)
  expect(zoomedOut.distance).toBeGreaterThan(home.distance + 0.01)

  // Feed each inward sample separately so the scene bridge can apply each command before
  // the next one, exactly as it would with real 8Hz face landmark updates.
  for (const [index, rawX] of [0.24, 0.32, 0.42, 0.5, 0.5, 0.5, 0.5, 0.5].entries()) {
    await feedDetections(page, [
      {
        detections: [anchor(), control(rawX)],
        timestampMs: base + 1200 + index * 80,
        faceLandmarks: face,
      },
    ])
    await page.waitForTimeout(80)
  }
  await page.waitForTimeout(350)
  const zoomedIn = await getCameraSnapshot(page)
  expect(zoomedIn.distance).toBeLessThan(zoomedOut.distance - 0.01)
  expect(zoomedIn.target.every((v, i) => Math.abs(v - home.target[i]) < 1e-3)).toBe(true)
  expect(zoomedIn.quaternion.every((v, i) => Math.abs(v - home.quaternion[i]) < 1e-3)).toBe(true)
  expect((await getGestureSnapshot(page)).hoveredAnatomyId).toBeNull()

  await feedDetections(page, [
    {
      detections: [anchor(), control(0.5)],
      timestampMs: base + 2100,
      faceLandmarks: null,
    },
  ])
  await expect.poll(async () => (await getGestureSnapshot(page)).state, { timeout: 10000 }).not.toBe('temple-zoom')
  const released = await getCameraSnapshot(page)
  await page.waitForTimeout(250)
  expectCameraUnchanged(released, await getCameraSnapshot(page))
  expect(mediaRequests).toEqual([])
})

test('real gesture session runs local-only face inference and reports its separate cost', async ({ page }) => {
  test.setTimeout(120000)
  const requests: string[] = []
  page.on('request', (request) => {
    if (/mediapipe|face_landmarker|hand_landmarker|vision_wasm/i.test(request.url())) requests.push(request.url())
  })
  await installMockWebcam(page, 'ok')
  await page.goto('/')
  await openMuscularLesson(page)
  await page.getByTestId('gesture-toggle-button').click()

  await expect
    .poll(async () => (await getGestureSnapshot(page)).telemetry.faceLatencyMs, { timeout: 90000 })
    .toBeGreaterThan(0)
  const faceSamples: number[] = []
  const handSamples: number[] = []
  for (let index = 0; index < 12; index += 1) {
    const sample = await getGestureSnapshot(page)
    if (sample.telemetry.faceLatencyMs > 0) faceSamples.push(sample.telemetry.faceLatencyMs)
    if (sample.telemetry.inferenceLatencyMs > 0) handSamples.push(sample.telemetry.inferenceLatencyMs)
    await page.waitForTimeout(250)
  }
  expect(faceSamples.length).toBeGreaterThan(0)
  const snapshot = await getGestureSnapshot(page)
  console.log(
    'FACE_COST',
    JSON.stringify({
      faceLatency: summarizeMs(faceSamples),
      handInferenceLatency: summarizeMs(handSamples),
      inputToMotionLatencyMs: snapshot.telemetry.inputToMotionLatencyMs,
      inferenceFps: snapshot.telemetry.inferenceFps,
      workerMode: snapshot.telemetry.workerMode,
      frameTimes: summarizeMs(snapshot.frameTimesMs),
      inputToMotion: summarizeMs(snapshot.inputToMotionSamplesMs),
    }),
  )
  expect(snapshot.activeCamera).toBe(true)
  expect(snapshot.telemetry.faceLatencyMs).toBeGreaterThan(0)
  expect(snapshot.telemetry.inferenceLatencyMs).toBeGreaterThan(0)
  expect(requests.length).toBeGreaterThan(0)
  for (const url of requests) expect(new URL(url).origin).toBe(new URL(page.url()).origin)
  expect(requests.some((url) => url.includes('face_landmarker.task'))).toBe(true)
  expect(requests.some((url) => url.includes('hand_landmarker.task'))).toBe(true)

  await page.getByTestId('gesture-toggle-button').click()
  await expect(page.getByTestId('gesture-tracker-panel')).toHaveCount(0)
  const trackStates = await page.evaluate(() =>
    (window as unknown as { __MOCK_WEBCAM_TRACKS__: MediaStreamTrack[] }).__MOCK_WEBCAM_TRACKS__.map((t) => t.readyState),
  )
  expect(trackStates.length).toBeGreaterThan(0)
  expect(trackStates.every((state) => state === 'ended')).toBe(true)
})
