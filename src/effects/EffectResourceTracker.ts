import type * as THREE from 'three'

/** Anything with a Three.js-style dispose() method. */
export interface DisposableResource {
  dispose(): void
}

/**
 * Ownership ledger for one effect instance.
 *
 * BOT8 effects dispose only resources they create. Source anatomy geometry and
 * materials stay owned by the viewer and are never registered here.
 * `disposeAll()` is idempotent.
 */
export class EffectResourceTracker {
  private readonly resources = new Set<DisposableResource>()

  get size(): number {
    return this.resources.size
  }

  has(resource: DisposableResource): boolean {
    return this.resources.has(resource)
  }

  track<T extends DisposableResource>(resource: T): T {
    this.resources.add(resource)
    return resource
  }

  untrack(resource: DisposableResource): void {
    this.resources.delete(resource)
  }

  /** Dispose every tracked resource exactly once, then forget it. */
  disposeAll(): void {
    const resources = Array.from(this.resources)
    this.resources.clear()
    for (const resource of resources) resource.dispose()
  }
}

export type EffectObject<T extends THREE.Object3D = THREE.Object3D> = T & {
  /** The ownership record attached by the effect factory. */
  readonly effectResources: EffectResourceTracker
  /** Release everything this effect owns. Safe to call more than once. */
  disposeEffect(): void
}

/** Attach an ownership record to an effect object without polluting its children. */
export function attachEffectResources<T extends THREE.Object3D>(
  object: T,
  tracker: EffectResourceTracker,
): EffectObject<T> {
  const effectObject = object as EffectObject<T>
  Object.defineProperty(effectObject, 'effectResources', { value: tracker, enumerable: false })
  effectObject.userData.bot8EffectOwner = true
  effectObject.disposeEffect = () => tracker.disposeAll()
  return effectObject
}

/**
 * Dispose all BOT8 effects below a scene node, each ownership record once.
 * Does not remove objects and does not touch viewer-owned resources.
 */
export function disposeEffectResources(root: THREE.Object3D): void {
  const trackers = new Set<EffectResourceTracker>()
  root.traverse((object) => {
    const tracker = (object as Partial<EffectObject>).effectResources
    if (tracker instanceof EffectResourceTracker) trackers.add(tracker)
  })
  for (const tracker of trackers) tracker.disposeAll()
}

/** Count ownership records below a scene node (useful for leak checks). */
export function countEffectResources(root: THREE.Object3D): { trackers: number; resources: number } {
  const trackers = new Set<EffectResourceTracker>()
  root.traverse((object) => {
    const tracker = (object as Partial<EffectObject>).effectResources
    if (tracker instanceof EffectResourceTracker) trackers.add(tracker)
  })
  let resources = 0
  for (const tracker of trackers) resources += tracker.size
  return { trackers: trackers.size, resources }
}
