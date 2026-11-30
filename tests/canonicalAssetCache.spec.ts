import { expect, test } from '@playwright/test'
import {
  acquireCanonicalAsset,
  activeCanonicalAssetConsumers,
  cachedCanonicalAsset,
  canonicalAssetStatus,
  disposeCanonicalAssetCache,
  releaseCanonicalAsset,
  type CanonicalAssetIdentity,
} from '../src/utils/canonicalAssetCache'

type FakeResource = { readonly id: string }

function identity(overrides: Partial<CanonicalAssetIdentity> = {}): CanonicalAssetIdentity {
  return {
    assetId: 'pectoralis-major-left',
    url: '/assets/anatomy/muscular/muscular.glb',
    manifestRuntimeSha256: 'runtime-sha-a',
    ...overrides,
  }
}

function optionsFor(resource: FakeResource, disposals: string[]) {
  return {
    load: async () => resource,
    dispose: () => { disposals.push(resource.id) },
  }
}

test.beforeEach(() => disposeCanonicalAssetCache())
test.afterEach(() => disposeCanonicalAssetCache())

test('isolates keys by assetId and manifest runtime SHA, not by display name', async () => {
  const first = identity()
  const otherAsset = identity({ assetId: 'deltoid-left' })
  const otherRuntime = identity({ manifestRuntimeSha256: 'runtime-sha-b' })
  const otherUrl = identity({ url: '/assets/anatomy/muscular/muscular-v2.glb' })
  const loads = new Set<string>()
  const makeOptions = (id: string) => ({
    load: async () => {
      loads.add(id)
      return { id }
    },
    dispose: () => {},
  })

  await acquireCanonicalAsset(first, makeOptions('first'), 'a')
  await acquireCanonicalAsset(otherAsset, makeOptions('other-asset'), 'b')
  await acquireCanonicalAsset(otherRuntime, makeOptions('other-runtime'), 'c')
  await acquireCanonicalAsset(otherUrl, makeOptions('other-url'), 'd')

  expect([...loads].sort()).toEqual(['first', 'other-asset', 'other-runtime', 'other-url'])
  expect(cachedCanonicalAsset<FakeResource>(first)?.id).toBe('first')
  expect(cachedCanonicalAsset<FakeResource>(otherRuntime)?.id).toBe('other-runtime')
})

test('shares one concurrent in-flight load and preserves refcount release semantics', async () => {
  let loadCalls = 0
  let resolveLoad: ((resource: FakeResource) => void) | null = null
  const options = {
    load: () => new Promise<FakeResource>(resolve => {
      loadCalls += 1
      resolveLoad = resolve
    }),
    dispose: () => {},
  }
  const key = identity()

  const first = acquireCanonicalAsset(key, options, 'first')
  const second = acquireCanonicalAsset(key, options, 'second')
  expect(canonicalAssetStatus(key)).toBe('loading')
  expect(activeCanonicalAssetConsumers(key)).toBe(2)

  resolveLoad?.({ id: 'shared' })
  const [a, b] = await Promise.all([first, second])

  expect(loadCalls).toBe(1)
  expect(a).toBe(b)
  expect(canonicalAssetStatus(key)).toBe('ready')
  expect(releaseCanonicalAsset(key, 'first')).toBe(true)
  expect(activeCanonicalAssetConsumers(key)).toBe(1)
  expect(releaseCanonicalAsset(key, 'second')).toBe(true)
  expect(activeCanonicalAssetConsumers(key)).toBe(0)

  const reused = await acquireCanonicalAsset(key, options, 'third')
  expect(reused).toBe(a)
  expect(loadCalls).toBe(1)
})

test('retries after a failure and never caches the failed attempt as success', async () => {
  const key = identity()
  let attempts = 0
  const options = {
    load: async () => {
      attempts += 1
      if (attempts === 1) throw new Error('network failure')
      return { id: 'recovered' }
    },
    dispose: () => {},
  }

  await expect(acquireCanonicalAsset(key, options, 'consumer')).rejects.toThrow('network failure')
  expect(canonicalAssetStatus(key)).toBe('absent')
  expect(cachedCanonicalAsset(key)).toBeUndefined()

  const recovered = await acquireCanonicalAsset(key, options, 'consumer')
  expect(recovered.id).toBe('recovered')
  expect(attempts).toBe(2)
  expect(canonicalAssetStatus(key)).toBe('ready')
})

test('disposes cached resources exactly once across repeated global disposal', async () => {
  const key = identity()
  const resource = { id: 'owned' }
  const disposals: string[] = []
  await acquireCanonicalAsset(key, optionsFor(resource, disposals), 'owner')

  disposeCanonicalAssetCache()
  disposeCanonicalAssetCache()

  expect(disposals).toEqual(['owned'])
  expect(cachedCanonicalAsset(key)).toBeUndefined()
  expect(activeCanonicalAssetConsumers()).toBe(0)
})

test('stale in-flight loads cannot repopulate the cache after global disposal', async () => {
  const key = identity()
  const resource = { id: 'stale' }
  const disposals: string[] = []
  let resolveLoad: ((resource: FakeResource) => void) | null = null
  const pending = acquireCanonicalAsset(key, {
    load: () => new Promise<FakeResource>(resolve => { resolveLoad = resolve }),
    dispose: () => { disposals.push(resource.id) },
  }, 'stale-consumer')

  disposeCanonicalAssetCache()
  resolveLoad?.(resource)
  await expect(pending).rejects.toThrow('generation changed')

  expect(cachedCanonicalAsset(key)).toBeUndefined()
  expect(canonicalAssetStatus(key)).toBe('absent')
  expect(disposals).toEqual(['stale'])
})
