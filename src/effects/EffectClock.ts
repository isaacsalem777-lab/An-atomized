export type EffectTick = (elapsed: number, delta: number, frame: number) => void

/**
 * Subscriber-only clock for effect updates.
 *
 * This class deliberately has no requestAnimationFrame loop. Bot4 owns the
 * viewer's `useFrame`; isolated measurement pages own their single render step.
 * Both call `tick(delta)`, so BOT8 never creates a second animation source.
 */
export class EffectClock {
  private readonly subscribers = new Set<EffectTick>()
  elapsed = 0
  frame = 0

  get subscriberCount(): number {
    return this.subscribers.size
  }

  subscribe(callback: EffectTick): () => void {
    this.subscribers.add(callback)
    return () => this.subscribers.delete(callback)
  }

  /** Advance all effects. Large tab-resume deltas are clamped. */
  tick(deltaSeconds: number): void {
    const delta = Math.min(Math.max(Number.isFinite(deltaSeconds) ? deltaSeconds : 0, 0), 0.1)
    this.elapsed += delta
    this.frame += 1
    for (const callback of this.subscribers) callback(this.elapsed, delta, this.frame)
  }

  dispose(): void {
    this.subscribers.clear()
  }
}
