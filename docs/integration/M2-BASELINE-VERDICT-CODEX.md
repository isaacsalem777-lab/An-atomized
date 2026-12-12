# Bot6 Milestone 2 baseline verdict — Codex foundation `e03d321`

Verdict date: 2026-11-25  
Role: Bot6 independent QA gate  
Mode: read-only verification; no tests rerun; no files, branches, ports, commits, worktrees, or artifacts changed.  
Recorded by: Bot10 integration documentation.

## Verdict

**APPROVE `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` as the sole authoritative M2 development foundation.**

This is a **Gate 0 foundation approval only**. It is not final M2 acceptance, not `M2-FINAL-QA.md`, not approval of a
green E2E suite, not approval of any later commit, and not authorization to merge or push.

The approval applies exactly to:

```text
Worktree: research-inputs/worktrees/an-atomized-p0\An-Atomized
Branch:   codex/an-atomized-p0
HEAD:     e03d321fff2f3ee2d2e0d6ee6566c6539b008556
Parent:   0b8dd332698f3e6928eadbaf35ab65c2f9484221
Subject:  Checkpoint Codex title and skeletal challenge polish
```

The integration checkout `integration/bot10-visual-overhaul` was also verified at `e03d321`. Its untracked review
documents are preserved and are not product files.

## 1. Read-only identity verification performed

| Command | Result |
|---|---|
| `git -C $w rev-parse HEAD` | `e03d321fff2f3ee2d2e0d6ee6566c6539b008556` |
| `git -C $w rev-parse HEAD^` | `0b8dd332698f3e6928eadbaf35ab65c2f9484221` |
| `git -C $w show -s --format=%s HEAD` | `Checkpoint Codex title and skeletal challenge polish` |
| `git -C $w branch --show-current` | `codex/an-atomized-p0` |
| `git -C $w show --pretty=format: --name-only HEAD` | Exactly 9 product paths |
| `git -C $w rev-parse HEAD:<path>` for all 9 paths | All blob IDs match `CHECKPOINT-PROPOSAL.md` |

Committed paths:

```text
public/assets/visual/ASSET_MANIFEST.md
public/assets/visual/title-skull.webp
src/App.tsx
src/components/ChapterGrid.tsx
src/components/SkullChallenge.tsx
src/data/skeletalLessons.ts
src/styles.css
tests/skeletal-regions.spec.ts
tests/ui-audit.spec.ts
```

Worktree caveat:

```text
git -C $w status --porcelain=v1 --untracked-files=all
?? playwright.bot6foundation.config.ts
```

The committed tree is clean and contains no QA artifact. The untracked config is a QA artifact targeting port `4193`;
it is excluded from the approved foundation and must not be included in any later product commit. Bot6 did not create,
modify, stage, or remove it.

## 2. Product-waiver basis

`PRODUCT-OWNER-AMENDMENT.md` remains active for the Codex static-title foundation. The waiver carries to `e03d321`
because its nine committed paths are byte-identical to the accepted reviewed delta from `0b8dd33`; it does not extend
to Kilo `262c21a`, older branches, or later commits.

Accepted static-title identity evidence at `e03d321`:

- `src/App.tsx:10-23` — 12-entry title telemetry data.
- `src/App.tsx:31-36` — `.title-telemetry` backdrop rendering.
- `src/App.tsx:40-42` — atom-in-“O” treatment.
- `src/App.tsx:43-46` — exactly one primary `aria-label="Start"` action, visible as `Initialize`.
- `src/App.tsx:49-51` — `title-skull.webp` specimen and figcaption attribution.
- `public/assets/visual/ASSET_MANIFEST.md` — BodyParts3D / DBCLS, CC BY-SA 2.1 JP attribution.

The all-22 ASCII animation requirement is waived for this foundation only. No generic dashboard redesign is approved.

## 3. Compile and prior test evidence

Not rerun during this gate. Recorded prior evidence:

- `npx --prefix $w tsc -p "$w\tsconfig.app.json" --noEmit --incremental false --pretty false` → `APP_EXIT=0`.
- `npx --prefix $w tsc -p "$w\tsconfig.node.json" --noEmit --incremental false --pretty false` → `NODE_EXIT=0`.
- Prior isolated Vite build transformed 2179 modules and emitted production chunks. No separate final `BUILD_EXIT`
  marker was retained, so no additional exit-code claim is made here.
- Prior full E2E result was `45 passed / 37 failed`, classified in `BOT6-FAILURE-CLASSIFICATION.md`.

## 4. Classification accepted for this gate

| Category | Count | Bot6 treatment |
|---|---:|---|
| 1 — Obsolete navigation or selector expectation | 19 | Accepted as stale harness expectations, not foundation defects. Evidence: E-A/E-H/E-P in `BOT6-FAILURE-CLASSIFICATION.md`. Owner: stale-test reconciliation owner. |
| 2 — Intentionally superseded product behavior | 7 | Accepted as superseded by direct skeletal identification entry, auto-advance, and current challenge behavior. No restoration required. Owners: stale-test reconciliation owner + product owner. |
| 3 — Genuine functional regression | 0 | No functional regression was proven against `e03d321`. |
| 4 — Environmental or infrastructure failure | 0 | No environmental or infrastructure failure was assigned. |
| 5 — Unresolved failure requiring investigation | 11 | Held open as progress-contract coverage gaps. Not accepted as satisfying F1–F4 and not treated as proven regressions. |

The full 37-failure enumeration remains authoritative in
`research-inputs/worktrees/bot10-integration\docs\integration\BOT6-FAILURE-CLASSIFICATION.md`.

## 5. Post-baseline work

### 5.1 Stale navigation and selector tests — 19 failures

Owner: stale-test reconciliation owner, with Bot6 review.

Files/classes:

- `tests/interaction.spec.ts` — Atlas reference workspace flows.
- `tests/smoke.spec.ts` — Atlas/worker viewer and GLB/WebGL flows.
- `tests/ui-audit.spec.ts` — stale Atlas/Progress/driver assertions.
- `tests/milestone-1.spec.ts:47` — stale `Chapter 1 — Skeleton` heading expectation.

Minimum action: retarget or explicitly retire stale assertions in the open. Do not silently delete baseline assertions.
Preserve still-valid no-fabrication, mobile, attribution, and one-Start checks.

Gate effect: post-baseline test-suite work; does not change the approved foundation SHA.

### 5.2 Superseded behavior tests — 7 failures

Owners: stale-test reconciliation owner + product owner.

Files:

- `tests/milestone-1.spec.ts:69,101,123,146,159`
- `tests/progress-persistence.spec.ts:87,108`

Minimum action: rewrite around direct skeletal identification entry, current submit/auto-advance behavior, completion
metrics, and `Play again`; record the product decision in test comments or amendment evidence.

Gate effect: required before final E2E acceptance; no product restoration required.

### 5.3 Progress contract evidence surface — 11 unresolved failures

Owners: product owner, integration/contract owner, Codex implementation owner, with Bot6 contract review.

Exact open cases:

```text
tests/progress-contract.spec.ts:65
tests/progress-contract.spec.ts:72
tests/progress-contract.spec.ts:83
tests/progress-contract.spec.ts:95
tests/progress-contract.spec.ts:118
tests/progress-contract.spec.ts:134
tests/progress-contract.spec.ts:176
tests/progress-persistence.spec.ts:124
tests/progress-persistence.spec.ts:161
tests/progress-persistence.spec.ts:178
tests/progress-persistence.spec.ts:228
```

Minimum remediation, one of:

1. Product owner/integration decision naming an approved replacement progress evidence surface, with DOM and screenshot
   evidence; or
2. Amended contract tests proving `an-atomized-progress`, `0–1` accuracy, guarded migration, `durationMs`, and seconds
   display through the current Codex evidence path; or
3. A recorded decision that F1–F4 are verified by module-level tests, followed by an actual passing module-level run.

Gate effect: not a Gate 0 foundation blocker because no progress regression was proven, but it is a blocker for final M2
acceptance. `src/progress.ts` still contains the frozen storage, accuracy, migration, and duration logic, but
runtime/UI evidence is not accepted until one of the above is completed.

**Integration addendum (2026-11-25):** Option 3 was implemented in integration commit
`9eb6271a1cebf60b92a6d93a6e6bef9e5e3e319f`. `tests/progress-contract-module.spec.ts` and
`playwright.progress-module.config.ts` add 9 passing pure module-level tests covering F1–F4 and PP-1–PP-4 intent without
a web server, port binding, Progress browser surface, or `src/progress.ts` semantic change. This addendum does not alter
Gate 0, does not approve final M2 acceptance, and does not waive Bot6's final QA judgment on whether browser-level evidence
is still required.

### 5.4 Untracked QA config exclusion

Owner: Codex owner / integration coordinator.

Minimum action: keep `playwright.bot6foundation.config.ts` out of all product commits and record it as QA-only. Remove
or relocate outside Bot6’s read-only task before any later clean-status gate.

Gate effect: excluded from `e03d321`; not a product-path blocker.

## 6. Gate consequence

Gate 0 passes for the exact SHA `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`. Isolated role work may begin from that SHA
once its own task branch and ownership are recorded. Contract freeze may proceed with the progress evidence-surface item
explicitly open.

No merge, push, reset, clean, worktree deletion, branch change, or primary-branch operation is authorized by this
verdict. Any later foundation commit requires a fresh Bot6 verdict.

---

## Bot10 post-verification addendum

A final read-only Bot10 check after this verdict observed three untracked QA artifacts in the Codex worktree:

```text
?? playwright.bot6foundation.config.ts
?? playwright.bot6targeted.config.ts
?? tests/bot6-codex-targeted.temp.spec.ts
```

All three are QA-only, are not part of `e03d321`, and were not created, modified, staged, or removed by Bot10. They remain
excluded from every product commit and from the integration candidate. This addendum does not change Bot6's verdict.
