// Bot9 M2 measurement harness. One byte-identical script is used for both
// approved baseline e03d321 and integration candidate d3a3800.
//
// Usage:
//   node scripts/measure-performance.mjs \
//     --checkout <dir> --expected-sha <sha> --output <dir> [--port 4185] [--runs 5]
//
// Environment equivalents: BOT9_CHECKOUT, BOT9_BUILD_DIR, BOT9_EXPECTED_SHA,
// BOT9_OUTPUT, BOT9_PORT, BOT9_RUNS, BOT9_LABEL.
//
// The harness serves an already-built dist directory with a small Node static
// server on a caller-selected port >= 4185. It never starts a dev server and
// never modifies the measured checkout.

import { createServer } from 'node:http'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { basename, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const MIN_PORT = 4185
const FRAME_SAMPLE_COUNT = 120
const MUSCULAR_GLB_SUFFIX = '/assets/anatomy/muscular/muscular.glb'
const THREE_ENTRY_TOKENS = [
  'WebGLRenderer',
  'GLTFLoader',
  'BufferGeometry',
  'createCanvasElement',
  'THREE.REVISION',
]
const METHOD = {
  titleJs: 'CDP Network.loadingFinished encodedDataLength summed for JavaScript responses from cold title load',
  threeEntry: 'Runtime token scan of the built entry chunk referenced by dist/index.html',
  ready: 'MutationObserver precedence: [data-muscular-ready="true"] -> [data-model-ready="true"] -> .challenge-main-canvas[data-structure-count]; chapter 2 waits for the muscular marker, then falls back to null after timeout',
  muscularAssets: 'Playwright response events whose URL path ends /assets/anatomy/muscular/muscular.glb',
  frames: `requestAnimationFrame deltas, ${FRAME_SAMPLE_COUNT} frames after ready`,
  heap: 'CDP Performance.getMetrics JSHeapUsedSize before and after three remount cycles',
  longTasks: 'PerformanceObserver longtask entries installed identically for every tree; diagnostic only',
}

function parseArgs(argv) {
  const args = {}
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]
    if (!token.startsWith('--')) throw new Error(`Unexpected argument: ${token}`)
    const key = token.slice(2)
    const value = argv[index + 1]
    if (value === undefined || value.startsWith('--')) throw new Error(`Missing value for --${key}`)
    args[key] = value
    index += 1
  }
  return args
}

const args = parseArgs(process.argv.slice(2))
const checkout = resolve(args.checkout ?? process.env.BOT9_CHECKOUT ?? process.cwd())
const distDir = resolve(args['build-dir'] ?? process.env.BOT9_BUILD_DIR ?? join(checkout, 'dist'))
const expectedSha = args['expected-sha'] ?? process.env.BOT9_EXPECTED_SHA ?? ''
const outputDir = resolve(args.output ?? process.env.BOT9_OUTPUT ?? '')
const runsRequired = Number(args.runs ?? process.env.BOT9_RUNS ?? 5)
const port = Number(args.port ?? process.env.BOT9_PORT ?? MIN_PORT)
const label = args.label ?? process.env.BOT9_LABEL ?? (outputDir ? basename(outputDir) : 'bot9-run')

if (!expectedSha) throw new Error('An expected SHA is required (--expected-sha or BOT9_EXPECTED_SHA).')
if (!outputDir) throw new Error('An output directory is required (--output or BOT9_OUTPUT).')
if (!Number.isInteger(port) || port < MIN_PORT || port > 65535) {
  throw new Error(`Port must be an integer from ${MIN_PORT} to 65535; received ${port}.`)
}
if (!Number.isInteger(runsRequired) || runsRequired !== 5) {
  throw new Error('This harness records exactly five runs per tree.')
}

const scriptPath = fileURLToPath(import.meta.url)
const scriptSha256 = createHash('sha256').update(await readFile(scriptPath)).digest('hex')

function git(argsList, cwd) {
  try {
    return execFileSync('git', argsList, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}

const headSha = git(['rev-parse', 'HEAD'], checkout)
if (!headSha) throw new Error(`Could not resolve HEAD in ${checkout}.`)
const trackedGitStatus = git(['status', '--short', '--untracked-files=no'], checkout)
const shaMatches = headSha === expectedSha

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
}

function startStaticServer(root, requestedPort) {
  const server = createServer(async (request, response) => {
    try {
      const requestUrl = new URL(request.url ?? '/', 'http://127.0.0.1')
      let relative = decodeURIComponent(requestUrl.pathname)
      if (relative === '/' || relative === '') relative = '/index.html'
      const candidate = resolve(root, `.${relative}`)
      const rootPrefix = root.endsWith(sep) ? root : `${root}${sep}`
      if (candidate !== root && !candidate.startsWith(rootPrefix)) {
        response.writeHead(403).end('Forbidden')
        return
      }
      const body = await readFile(candidate)
      const isHtml = extname(candidate) === '.html'
      response.writeHead(200, {
        'Content-Type': MIME[extname(candidate)] ?? 'application/octet-stream',
        'Cache-Control': isHtml ? 'no-cache' : 'public, max-age=3600',
        'Content-Length': body.byteLength,
      })
      response.end(body)
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found')
    }
  })

  return new Promise((resolvePromise, rejectPromise) => {
    server.once('error', rejectPromise)
    server.listen(requestedPort, '127.0.0.1', () => {
      const address = server.address()
      if (!address || typeof address === 'string') {
        rejectPromise(new Error('Static server did not report a TCP port.'))
        return
      }
      resolvePromise({ server, port: address.port, baseURL: `http://127.0.0.1:${address.port}` })
    })
  })
}

async function bundleMetrics(root) {
  const html = await readFile(join(root, 'index.html'), 'utf8')
  const match = html.match(/<script[^>]+src="([^"]+\.js)"/)
  if (!match) throw new Error('dist/index.html does not reference a JavaScript entry chunk.')
  const entryFile = basename(new URL(match[1], 'http://127.0.0.1').pathname)
  const entryBytes = await readFile(join(root, 'assets', entryFile))
  const entryText = entryBytes.toString('utf8')
  const tokensFound = THREE_ENTRY_TOKENS.filter(token => entryText.includes(token))
  return {
    entryChunk: entryFile,
    entryBytes: entryBytes.byteLength,
    threeInEntry: tokensFound.length > 0,
    tokensFound,
    tokensChecked: THREE_ENTRY_TOKENS,
    method: METHOD.threeEntry,
  }
}

function installBrowserInstrumentation() {
  const state = {
    phaseId: 'init',
    startedAt: performance.now(),
    ready: {},
    longTasks: [],
    longTasksAvailable: false,
    markReady: null,
  }
  window.__bot9 = state

  try {
    const observer = new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        state.longTasks.push({ startTime: entry.startTime, duration: entry.duration })
      }
    })
    observer.observe({ entryTypes: ['longtask'] })
    state.longTasksAvailable = true
  } catch {
    state.longTasksAvailable = false
  }

  const markReady = () => {
    const phaseId = String(state.phaseId)
    const record = state.ready[phaseId] ?? (state.ready[phaseId] = {})
    const now = performance.now()
    if (record.muscularAt == null && document.querySelector('[data-muscular-ready="true"]')) record.muscularAt = now
    if (record.modelAt == null && document.querySelector('[data-model-ready="true"]')) record.modelAt = now
    if (record.challengeAt == null && document.querySelector('.challenge-main-canvas[data-structure-count]')) {
      record.challengeAt = now
    }
  }
  state.markReady = markReady

  const mutationObserver = new MutationObserver(markReady)
  const start = () => {
    mutationObserver.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-muscular-ready', 'data-model-ready', 'data-structure-count'],
    })
    markReady()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
}

function measured(value) {
  return typeof value === 'number' && Number.isFinite(value)
    ? { value, status: 'measured' }
    : { value: null, status: 'unavailable' }
}

function assetMeasure(count, assetExpected) {
  return assetExpected
    ? { value: count, status: 'measured' }
    : { value: null, status: 'unavailable' }
}

async function clickIfEnabled(locator) {
  const count = await locator.count()
  if (!count) return null
  const element = locator.first()
  if (!(await element.isVisible()) || !(await element.isEnabled())) return null
  const label = (await element.getAttribute('aria-label')) ?? (await element.innerText()).trim()
  await element.click()
  return label || 'unnamed-control'
}

async function openChapter(page) {
  const titleStart = await clickIfEnabled(page.getByRole('button', { name: 'Unseal archive', exact: true }))
  if (!titleStart) throw new Error('Could not find the Unseal archive entry control.')

  const muscular = page.getByRole('button', { name: /open muscular system/i })
  const skeletal = page.getByRole('button', { name: /open skeleton/i })
  const chapter2Available = await clickIfEnabled(muscular)
  const chapter = chapter2Available ?? await clickIfEnabled(skeletal) ?? await clickIfEnabled(page.locator('.chapter-active'))
  if (!chapter) throw new Error('Could not find an available chapter control.')

  await page.locator('.lesson-button').first().waitFor({ state: 'visible', timeout: 20000 })
  return {
    titleStart,
    chapter,
    chapterNumber: chapter2Available ? 2 : 1,
    lessonListHeading: (await page.locator('main').first().getAttribute('aria-labelledby')) ?? null,
  }
}

async function openLesson(page) {
  const lesson = await clickIfEnabled(page.locator('.lesson-button').first())
    ?? await clickIfEnabled(page.getByRole('button', { name: /lesson/i }))
  if (!lesson) throw new Error('Could not find an available lesson control.')
  return lesson
}

async function leaveViewer(page, chapterNumber) {
  const back = chapterNumber === 2
    ? page.locator('.lesson-back, [aria-label="Back to chapters"], .challenge-back-button')
    : page.locator('.challenge-back-button, .lesson-grid-back, [aria-label="Back to chapters"]')
  const clicked = await clickIfEnabled(back)
  if (!clicked) throw new Error('Could not find an active lesson/challenge back control.')
  await page.locator('.lesson-button').first().waitFor({ state: 'visible', timeout: 20000 })
  return clicked
}

async function beginPhase(page, phaseId, counters) {
  const snapshot = await page.evaluate(id => {
    const state = window.__bot9
    state.phaseId = id
    state.startedAt = performance.now()
    state.ready[id] = {}
    return {
      startedAt: state.startedAt,
      longTaskIndex: state.longTasks.length,
      longTasksAvailable: state.longTasksAvailable,
    }
  }, phaseId)
  counters.muscularIndex = counters.muscularResponses.length
  counters.errorIndex = counters.consoleErrors.length
  return { phaseId, ...snapshot }
}

async function finishPhase(page, phase, counters, expectMuscular) {
  let waitStatus = 'measured'
  try {
    await page.waitForFunction(requireMuscular => {
      const state = window.__bot9
      if (!state) return false
      state.markReady?.()
      const record = state.ready[String(state.phaseId)] ?? {}
      if (requireMuscular) return typeof record.muscularAt === 'number'
      return typeof record.muscularAt === 'number'
        || typeof record.modelAt === 'number'
        || typeof record.challengeAt === 'number'
    }, expectMuscular, { timeout: expectMuscular ? 45000 : 20000 })
  } catch {
    waitStatus = 'unavailable'
  }

  const browserData = await page.evaluate(id => {
    const state = window.__bot9
    const record = state.ready[id] ?? {}
    const kind = typeof record.muscularAt === 'number'
      ? 'muscular'
      : typeof record.modelAt === 'number'
        ? 'model'
        : typeof record.challengeAt === 'number' ? 'skeletal-challenge' : null
    const at = kind === 'muscular'
      ? record.muscularAt
      : kind === 'model'
        ? record.modelAt
        : kind === 'skeletal-challenge' ? record.challengeAt : null
    return {
      kind,
      at,
      elapsedMs: kind && typeof at === 'number' ? at - state.startedAt : null,
      muscularAt: record.muscularAt ?? null,
      modelAt: record.modelAt ?? null,
      skeletalChallengeAt: record.challengeAt ?? null,
      longTasks: state.longTasks.slice(),
      longTasksAvailable: state.longTasksAvailable,
    }
  }, phase.phaseId)

  const muscularResponses = counters.muscularResponses.slice(counters.muscularIndex)
  const muscularExpected = expectMuscular || counters.muscularResponses.length > 0
  const longTasks = browserData.longTasks.slice(phase.longTaskIndex)
  const errors = counters.consoleErrors.slice(counters.errorIndex)
  const readyTime = measured(browserData.elapsedMs)
  const muscularTime = measured(
    typeof browserData.muscularAt === 'number' ? browserData.muscularAt - phase.startedAt : null,
  )

  return {
    phaseId: phase.phaseId,
    waitStatus,
    ready: {
      kind: browserData.kind,
      status: browserData.kind ? 'measured' : 'unavailable',
      time: readyTime,
      marker: browserData.kind
        ? (browserData.kind === 'muscular'
          ? '[data-muscular-ready="true"]'
          : browserData.kind === 'model'
            ? '[data-model-ready="true"]'
            : '.challenge-main-canvas[data-structure-count]')
        : null,
    },
    muscularReadyMs: muscularTime,
    modelReadyMs: measured(typeof browserData.modelAt === 'number' ? browserData.modelAt - phase.startedAt : null),
    skeletalChallengeReadyMs: measured(
      typeof browserData.skeletalChallengeAt === 'number'
        ? browserData.skeletalChallengeAt - phase.startedAt
        : null,
    ),
    muscularAssetResponses: {
      ...assetMeasure(muscularResponses.length, muscularExpected),
      rawCount: muscularResponses.length,
      urls: muscularResponses.map(response => response.url),
      statuses: muscularResponses.map(response => response.status),
    },
    longTasks: {
      status: browserData.longTasksAvailable ? 'measured' : 'unavailable',
      method: METHOD.longTasks,
      count: longTasks.length,
      totalMs: longTasks.reduce((sum, task) => sum + task.duration, 0),
      tasks: longTasks,
    },
    consoleErrors: errors,
  }
}

async function sampleFrames(page) {
  const sample = await page.evaluate(async count => {
    const deltas = []
    await new Promise(resolvePromise => {
      let previous = performance.now()
      let observed = 0
      const tick = now => {
        deltas.push(now - previous)
        previous = now
        observed += 1
        if (observed < count) requestAnimationFrame(tick)
        else resolvePromise()
      }
      requestAnimationFrame(tick)
    })
    const sorted = [...deltas].sort((a, b) => a - b)
    return {
      sampleCount: deltas.length,
      p50Ms: sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.5))],
      p95Ms: sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))],
      framesOver32Ms: deltas.filter(delta => delta > 32).length,
    }
  }, FRAME_SAMPLE_COUNT)
  return { ...sample, method: METHOD.frames }
}

async function heapBytes(cdp) {
  const { metrics } = await cdp.send('Performance.getMetrics')
  const metric = metrics.find(item => item.name === 'JSHeapUsedSize')
  return typeof metric?.value === 'number' && Number.isFinite(metric.value) ? metric.value : null
}

async function measureRun(browser, config) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  await page.addInitScript(installBrowserInstrumentation)

  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Performance.enable')

  const responseByRequest = new Map()
  const titleJsResponses = []
  cdp.on('Network.responseReceived', event => {
    const contentType = event.response?.headers?.['content-type'] ?? event.response?.headers?.['Content-Type'] ?? ''
    const pathname = new URL(event.response.url, 'http://127.0.0.1').pathname
    const isJs = pathname.endsWith('.js') || /javascript/.test(String(contentType)) || event.type === 'Script'
    responseByRequest.set(event.requestId, { url: event.response.url, isJs })
  })
  cdp.on('Network.loadingFinished', event => {
    const response = responseByRequest.get(event.requestId)
    if (response?.isJs) {
      titleJsResponses.push({
        url: response.url,
        encodedDataLength: event.encodedDataLength,
      })
    }
  })

  const counters = {
    phase: 'title',
    muscularResponses: [],
    consoleErrors: [],
    muscularIndex: 0,
    errorIndex: 0,
  }
  page.on('response', response => {
    const pathname = new URL(response.url(), 'http://127.0.0.1').pathname
    if (pathname.endsWith(MUSCULAR_GLB_SUFFIX)) {
      counters.muscularResponses.push({ phase: counters.phase, url: response.url(), status: response.status() })
    }
  })
  page.on('pageerror', error => {
    counters.consoleErrors.push({ phase: counters.phase, message: error.message })
  })
  page.on('console', message => {
    if (message.type() === 'error') counters.consoleErrors.push({ phase: counters.phase, message: message.text() })
  })

  async function titleMetrics(reload = false) {
    responseByRequest.clear()
    titleJsResponses.length = 0
    if (reload) await page.reload({ waitUntil: 'networkidle' })
    else await page.goto(config.baseURL, { waitUntil: 'networkidle' })
    await page.waitForTimeout(100)
    const resources = [...titleJsResponses].sort((a, b) => a.url.localeCompare(b.url))
    return {
      transferredJsBytes: resources.reduce((sum, item) => sum + item.encodedDataLength, 0),
      resourceCount: resources.length,
      resources,
      method: METHOD.titleJs,
    }
  }

  const coldTitle = await titleMetrics(false)
  const navigation = await openChapter(page)
  counters.phase = 'first'
  const firstPhase = await beginPhase(page, 'first-viewer', counters)
  navigation.lesson = await openLesson(page)
  const first = await finishPhase(page, firstPhase, counters, navigation.chapterNumber === 2)
  const frameSample = await sampleFrames(page)

  const heapBeforeBytes = await heapBytes(cdp)
  const heapSamples = []
  const remounts = []
  for (let index = 1; index <= 3; index += 1) {
    counters.phase = `remount-${index}`
    const beforeBytes = await heapBytes(cdp)
    await leaveViewer(page, navigation.chapterNumber)
    const phase = await beginPhase(page, `remount-${index}`, counters)
    await openLesson(page)
    const result = await finishPhase(page, phase, counters, navigation.chapterNumber === 2)
    const afterBytes = await heapBytes(cdp)
    heapSamples.push({
      cycle: index,
      beforeBytes,
      afterBytes,
      growthBytes: beforeBytes === null || afterBytes === null ? null : afterBytes - beforeBytes,
    })
    remounts.push(result)
  }
  const heapAfterBytes = await heapBytes(cdp)

  counters.phase = 'warm-reload'
  const warmTitle = await titleMetrics(true)
  const warmNavigation = await openChapter(page)
  const warmPhase = await beginPhase(page, 'warm-reload-viewer', counters)
  warmNavigation.lesson = await openLesson(page)
  const warmReload = await finishPhase(page, warmPhase, counters, warmNavigation.chapterNumber === 2)

  const muscularExpected = navigation.chapterNumber === 2 || counters.muscularResponses.length > 0
  const duplicateInRemounts = remounts.reduce((sum, cycle) => sum + cycle.muscularAssetResponses.rawCount, 0)
  const result = {
    repository: {
      headSha,
      expectedSha,
      shaMatches,
      trackedGitStatus,
      checkout,
    },
    harness: {
      file: 'scripts/measure-performance.mjs',
      sha256: scriptSha256,
      label,
      configuredPort: port,
      port: config.port,
      actualPort: config.port,
      runsRequired,
      method: METHOD,
    },
    bundle: await bundleMetrics(config.distDir),
    title: { cold: coldTitle, warm: warmTitle },
    navigation: { path: navigation, warmPath: warmNavigation },
    firstViewerEntry: first,
    frameSample,
    heap: {
      method: METHOD.heap,
      beforeBytes: heapBeforeBytes,
      afterBytes: heapAfterBytes,
      growthBytes: heapBeforeBytes === null || heapAfterBytes === null ? null : heapAfterBytes - heapBeforeBytes,
      samples: heapSamples,
      status: heapBeforeBytes === null || heapAfterBytes === null ? 'unavailable' : 'measured',
    },
    remountCycles: remounts,
    warmReload: {
      navigation: warmNavigation,
      ...warmReload,
    },
    muscularAssetSummary: {
      firstViewerEntryResponses: assetMeasure(first.muscularAssetResponses.rawCount, muscularExpected),
      remountCycleResponses: remounts.map(cycle => assetMeasure(cycle.muscularAssetResponses.rawCount, muscularExpected)),
      duplicateResponsesAfterWarmCacheInSpaRemounts: assetMeasure(duplicateInRemounts, muscularExpected),
      duplicateResponsesAfterWarmReload: assetMeasure(warmReload.muscularAssetResponses.rawCount, muscularExpected),
      method: METHOD.muscularAssets,
    },
    consoleErrors: counters.consoleErrors,
    notes: [
      'Frame timing, long-task counts, and JS heap deltas are environment-sensitive; sample counts are recorded and no cross-tree claim is made from these counters alone.',
      'Null values mean the required marker or asset was absent and are never converted to zero.',
    ],
  }

  await context.close()
  return result
}

await mkdir(outputDir, { recursive: true })
let serverHandle
let browser
try {
  serverHandle = await startStaticServer(distDir, port)
  browser = await chromium.launch({ headless: true })
  for (let index = 1; index <= runsRequired; index += 1) {
    const run = await measureRun(browser, { baseURL: serverHandle.baseURL, port: serverHandle.port, distDir })
    const runNumber = String(index).padStart(2, '0')
    const outputPath = join(outputDir, `run-${runNumber}.json`)
    await writeFile(outputPath, `${JSON.stringify({ run: index, measuredAt: new Date().toISOString(), ...run }, null, 2)}\n`)
    console.log(JSON.stringify({
      written: outputPath,
      run: index,
      headSha,
      expectedSha,
      shaMatches,
      port: serverHandle.port,
      titleJsBytes: run.title.cold.transferredJsBytes,
      entryChunk: run.bundle.entryChunk,
      threeInEntry: run.bundle.threeInEntry,
      firstReadyKind: run.firstViewerEntry.ready.kind,
      frameSampleCount: run.frameSample.sampleCount,
    }))
  }
} finally {
  await browser?.close()
  serverHandle?.server.close()
}
