# Bot3 checkpoint serialization optimization

## Finding

KILO reported that `LessonView` writes the complete lesson checkpoint on every
`answer` change and that the serialized `results` array grows with the lesson.
That observation is correct: the effect in `src/components/LessonView.tsx`
depends on `answer`, so one keystroke causes one synchronous
`localStorage.setItem` call containing the whole checkpoint.

## Decision

Deferring or throttling the write was rejected because it weakens exact
restoration after an interruption. The implemented change keeps the same
synchronous durability contract and removes only the repeated cost of
serializing immutable checkpoint fields.

`writeLessonCheckpoint()` now caches the serialized prefix/suffix for a key.
The cache is reused only when all of these are unchanged by reference or value:

- `results`, `targetIds` (React state arrays are replaced at target boundaries)
- `guided`, `index`, `awaitingContinue`, `wrongAttempts`, `targetId`
- the key itself

`answer`, `elapsedMs`, and `startedAt` are serialized on every call. A cache miss
rebuilds the complete JSON, so legacy/new records, clearing, and per-key isolation
remain covered by tests. No debounce, target-boundary-only write, or schema
change was introduced.

## Measurement

Browser-free benchmark: `scripts/bench-checkpoint-serialization.mjs`.

- Runtime: Node `v26.13.1`; module bundled with esbuild; in-memory `Storage`.
- Workload: 600 targets, 200 credited results, 49,200 bytes per stored value,
  10,000 answer/elapsed rewrites, 3 warmup runs, best of 3.
- Baseline equivalent (full `JSON.stringify` on every write): `275.33 ms`.
- Cached writer: `2.71 ms`.
- Speedup: `101.49x`.
- Final restore: exact (`answer`, `elapsedMs`, results, index, wrong attempts).

Recorded result: `measurements/BOT3-SERIALIZATION-BENCHMARK.json`.

## Verification

`tests/bot3-checkpoint-serialization.spec.ts` (5/5) proves exact JSON equality,
repeated-keystroke exactness, target-boundary cache invalidation, per-key cache
isolation, and clearing. The full browser-free Bot3 suite remains green with
`workers: 1`; no browser, port, or shared checkout was used.

## Scope note

This is a persistence-layer optimization only. It does not alter lesson
content, checkpoint keys, answer validation, identity reconciliation, or earned
mastery. True same-profile browser restart acceptance remains JUDGEMAN-owned.
