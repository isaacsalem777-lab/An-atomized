# Bot6 failure classification — Codex foundation `e03d321`

Prepared: 2026-11-25  
Role: Bot6 independent QA; recorded by Bot10  
Status: **classification record; Bot6 Gate 0 `APPROVE` subsequently issued in `M2-BASELINE-VERDICT-CODEX.md`**.

Classification target:

```text
Branch:   codex/an-atomized-p0
SHA:      e03d321fff2f3ee2d2e0d6ee6566c6539b008556
Parent:   0b8dd332698f3e6928eadbaf35ab65c2f9484221
Worktree: research-inputs/worktrees/an-atomized-p0\An-Atomized
```

Bot6 did not rerun tests, edit files, commit, merge, push, change branches/worktrees, change ports, or overwrite
artifacts. The nine reviewed paths now committed at `e03d321` match the blob identities used by the prior
`45 passed / 37 failed` run. The transient `playwright.bot6verify.config.ts` artifact is excluded and absent.

## 1. Authoritative evidence

### Prior-run failure-list summary

```text
local-user/.local\share\opencode\shell\7057125cfd7be6d090f59ef13733c457ae0f5283\sh_211144920001Cy98P07YKri2pJ.out
```

It contains the final `37 failed` list and `45 passed` line. The previously cited full shell output
`sh_213a04136003ajs5bHgyKCLdEE.out` is no longer directly readable, so it is not claimed as current evidence.

### Per-failure artifacts

```text
local-user/AppData\Local\Temp\opencode\bot6-pw-output-0b8dd33
```

Contains 37 `error-context.md` files and retained failure traces. These remain untouched.

### Run config

```text
local-user/AppData\Local\Temp\opencode\bot6-verify-config.cjs
```

Settings: absolute candidate `testDir`, `workers: 1`, Chromium, `trace: retain-on-failure`,
`baseURL http://127.0.0.1:4193`, `reuseExistingServer: false`, webServer command
`npm run dev -- --host 127.0.0.1 --port 4193 --strictPort`.

## 2. Evidence keys

| Key | Meaning |
|---|---|
| **E-A** | Stale Atlas reference route. Tests click `Atlas reference` at `tests/interaction.spec.ts:17-22`, `tests/smoke.spec.ts:14-19`, and `tests/ui-audit.spec.ts:96-102`. Failure snapshots show `main "Skeleton"` with lesson buttons and no Atlas control. Source routes directly from lesson grid to `SkeletalChallenge` at `src/App.tsx:64-68`; lesson grid at `:72-97`. |
| **E-H** | Stale chapter heading. Tests expect `Chapter 1 — Skeleton` at `tests/milestone-1.spec.ts:31,58`; DOM shows `heading "Skeleton"`. Current source renders `Skeleton` at `src/App.tsx:79`. `PRODUCT-OWNER-AMENDMENT.md:77-78` records this conflict. |
| **E-L** | Superseded skeletal Learn/Practice flow. `tests/progress-persistence.spec.ts:37-45` expects `.lesson-phase-step.is-current` `Learn`/`Practice`; DOM shows `region "Pelvis identification challenge"` with no lesson steps. Source opens skeletal lessons directly at `src/App.tsx:64-68`; `M2-CONTRACTS.md:235` requires direct identification; `SkullChallenge.tsx:196-262` implements auto-advance and `recordAttempt`. |
| **E-P** | Missing Progress surface. Helpers click `Progress` at `tests/progress-contract.spec.ts:49-55` and `tests/progress-persistence.spec.ts:32-35`; DOM shows challenge/completion UI with `Exit challenge` or `Play again`. Routed `src/App.tsx:57-97` has no Progress view; `SkullChallenge.tsx:388-398` exposes completion metrics. `PRODUCT-OWNER-AMENDMENT.md:75-76` names the stale Progress drives. Frozen progress contracts remain active at `M2-CONTRACTS.md:309-313`; `src/progress.ts:40-158` still implements storage, 0–1 accuracy, guarded migration, and `durationMs`. |

## 3. Summary counts

| Category | Count |
|---|---:|
| 1 — Obsolete navigation or selector expectation | 19 |
| 2 — Intentionally superseded product behavior | 7 |
| 3 — Genuine functional regression | 0 |
| 4 — Environmental or infrastructure failure | 0 |
| 5 — Unresolved failure requiring investigation | 11 |
| **Total** | **37** |

No failure reached a product path proving a skeletal-challenge regression. The same prior run passed all 9
`tests/skeletal-regions.spec.ts` cases and all 4 `tests/skull-challenge.spec.ts` cases.

### Disposition addendum (2026-11-25, Bot10 integration)

Category 5 originally comprised the 11 rows #12–#18 and #21–#24 (`tests/progress-contract.spec.ts:65,72,83,95,118,134,176`
and `tests/progress-persistence.spec.ts:124,161,178,228`). Bot10 added module-level proof in integration commit
`9eb6271a1cebf60b92a6d93a6e6bef9e5e3e319f` (`tests/progress-contract-module.spec.ts`,
`playwright.progress-module.config.ts`): 9 passing tests cover valid 0–1 accuracy preservation, no silent out-of-range
migration, corroborated legacy percentage migration with idempotence, malformed-sibling isolation, in-app recorded state,
full reload persistence, perfect-attempt `durationMs`/accuracy, invalid JSON safety, and no reinterpretation of unverifiable
legacy accuracy. This is Bot6's option 3 disposition: the frozen browser specs remain historical evidence, no Progress
browser surface was invented, and no `src/progress.ts` semantics were changed. Bot6 final QA must still decide whether this
module-level proof is sufficient for final M2 acceptance.

Owner abbreviations: **ST** stale-test reconciliation owner; **PO** product owner decision owner; **CO** Codex
implementation owner; **INT** integration/contract owner.

## 4. Re-test preamble

Use this exact preamble for every command below:

```powershell
$cfg='local-user/AppData\Local\Temp\opencode\bot6-verify-config.cjs'
$out2='local-user/AppData\Local\Temp\opencode\bot6-pw-output-e03d321-retest'
Set-Location 'research-inputs/worktrees/an-atomized-p0\An-Atomized'
```

Do not overwrite `bot6-pw-output-0b8dd33`.

## 5. Enumerated classifications

| # | Test file + name/line | Exact error summary | Evidence | Cat. | Owner | Minimum remediation | Re-test command |
|---:|---|---|---|---:|---|---|---|
| 1 | `tests/interaction.spec.ts:25` — hides and restores individual structures and show-all restores the whole set | 30s `locator.click` timeout waiting for `Atlas reference` | E-A | 1 | ST | Retarget `openAtlas` to accepted route or explicitly retire atlas-only expectations. | `npx playwright test --config=$cfg --output=$out2 tests/interaction.spec.ts --grep "hides and restores individual structures and show-all restores the whole set"` |
| 2 | `tests/interaction.spec.ts:45` — isolates representative structures and restores the previous visibility configuration | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Same as #1; do not silently delete. | `npx playwright test --config=$cfg --output=$out2 tests/interaction.spec.ts --grep "isolates representative structures and restores the previous visibility configuration"` |
| 3 | `tests/interaction.spec.ts:68` — synchronizes panel selection and filters using the available anatomy catalog | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Same as #1; port catalog assertions only if an approved viewer surface remains. | `npx playwright test --config=$cfg --output=$out2 tests/interaction.spec.ts --grep "synchronizes panel selection and filters using the available anatomy catalog"` |
| 4 | `tests/interaction.spec.ts:134` — adjusts opacity while retaining selection on a translucent 3D structure | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Same as #1; opacity assertions are atlas-workspace assertions. | `npx playwright test --config=$cfg --output=$out2 tests/interaction.spec.ts --grep "adjusts opacity while retaining selection on a translucent 3D structure"` |
| 5 | `tests/interaction.spec.ts:152` — keeps reference controls usable and the layout within mobile width | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Replace with mobile challenge-layout assertion or retire explicitly. | `npx playwright test --config=$cfg --output=$out2 tests/interaction.spec.ts --grep "keeps reference controls usable and the layout within mobile width"` |
| 6 | `tests/milestone-1.spec.ts:47` — uses the single approved route from Atlas to Skull Challenge | `toBeVisible()` failed for `Chapter 1 — Skeleton`; element not found | E-H | 1 | ST | Change expected heading to `Skeleton`; reconcile retained `Progress` assertion separately. | `npx playwright test --config=$cfg --output=$out2 tests/milestone-1.spec.ts --grep "uses the single approved route from Atlas to Skull Challenge"` |
| 7 | `tests/milestone-1.spec.ts:69` — physical Enter, submit button, and on-screen Enter all submit without reloading | `Chapter 1 — Skeleton` heading not found before body assertions | E-H + E-L | 2 | ST + PO | Rewrite for direct skeletal entry and current auto-submit/auto-advance semantics. | `npx playwright test --config=$cfg --output=$out2 tests/milestone-1.spec.ts --grep "physical Enter, submit button, and on-screen Enter all submit without reloading"` |
| 8 | `tests/milestone-1.spec.ts:101` — incorrect answer reveals the answer, waits for Continue, and announces the next structure | `Chapter 1 — Skeleton` heading not found | E-H + E-L | 2 | ST + PO | Replace old `Continue` assertions with current feedback/dismiss behavior or retire as superseded. | `npx playwright test --config=$cfg --output=$out2 tests/milestone-1.spec.ts --grep "incorrect answer reveals the answer, waits for Continue, and announces the next structure"` |
| 9 | `tests/milestone-1.spec.ts:123` — correct answer announces the Continue action and does not auto-advance | `Chapter 1 — Skeleton` heading not found; `SkullChallenge.tsx:229-262` auto-advances | E-H + E-L | 2 | ST + PO | Rewrite around current `submitAnswer()` auto-advance. | `npx playwright test --config=$cfg --output=$out2 tests/milestone-1.spec.ts --grep "correct answer announces the Continue action and does not auto-advance"` |
| 10 | `tests/milestone-1.spec.ts:146` — final Continue records the attempt and opens Review | `Chapter 1 — Skeleton` heading not found | E-H + E-L | 2 | ST + PO | Replace `Lesson Review`/Continue assertions with completion card and `recordAttempt` evidence. | `npx playwright test --config=$cfg --output=$out2 tests/milestone-1.spec.ts --grep "final Continue records the attempt and opens Review"` |
| 11 | `tests/milestone-1.spec.ts:159` — retry from Completion records another attempt | `Chapter 1 — Skeleton` heading not found; `Play again` at `SkullChallenge.tsx:397` | E-H + E-L | 2 | ST + PO | Retarget to `Play again` and second `recordAttempt`. | `npx playwright test --config=$cfg --output=$out2 tests/milestone-1.spec.ts --grep "retry from Completion records another attempt"` |
| 12 | `tests/progress-contract.spec.ts:65` — valid persisted 0-1 accuracy is preserved and displayed | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Decide approved progress evidence path, then retarget without weakening 0–1 accuracy assertion. | `npx playwright test --config=$cfg --output=$out2 tests/progress-contract.spec.ts --grep "valid persisted 0-1 accuracy is preserved and displayed"` |
| 13 | `tests/progress-contract.spec.ts:72` — unverifiable out-of-range accuracy is not silently migrated | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Same as #12; preserve F2/F4 no-silent-migration intent. | `npx playwright test --config=$cfg --output=$out2 tests/progress-contract.spec.ts --grep "unverifiable out-of-range accuracy is not silently migrated"` |
| 14 | `tests/progress-contract.spec.ts:83` — corroborated legacy percentage accuracy migrates to a fraction | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Same as #12; must still prove `0.8` and `schemaVersion: 1`. | `npx playwright test --config=$cfg --output=$out2 tests/progress-contract.spec.ts --grep "corroborated legacy percentage accuracy migrates to a fraction"` |
| 15 | `tests/progress-contract.spec.ts:95` — explicit legacy accuracy scale marker migrates and is idempotent | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Same as #12; retain idempotence and reload checks. | `npx playwright test --config=$cfg --output=$out2 tests/progress-contract.spec.ts --grep "explicit legacy accuracy scale marker migrates and is idempotent"` |
| 16 | `tests/progress-contract.spec.ts:118` — explicit legacy marker alone migrates accuracy without corroborating counts | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Same as #12; marker-only migration contract is not waived. | `npx playwright test --config=$cfg --output=$out2 tests/progress-contract.spec.ts --grep "explicit legacy marker alone migrates accuracy without corroborating counts"` |
| 17 | `tests/progress-contract.spec.ts:134` — migration leaves raw storage untouched when a sibling record is malformed | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Same as #12; raw-storage unchanged assertion must survive retargeting. | `npx playwright test --config=$cfg --output=$out2 tests/progress-contract.spec.ts --grep "migration leaves raw storage untouched when a sibling record is malformed"` |
| 18 | `tests/progress-contract.spec.ts:176` — malformed legacy records do not discard unrelated valid progress | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Same as #12; preserve isolation of valid sibling records. | `npx playwright test --config=$cfg --output=$out2 tests/progress-contract.spec.ts --grep "malformed legacy records do not discard unrelated valid progress"` |
| 19 | `tests/progress-persistence.spec.ts:87` — PP-1: a generic lesson attempt survives in-app navigation | `.lesson-phase-step.is-current` expected `Learn`; element not found | E-L | 2 | ST + PO | Rewrite around direct challenge entry and `recordAttempt`; retain navigation persistence intent. | `npx playwright test --config=$cfg --output=$out2 tests/progress-persistence.spec.ts --grep "PP-1: a generic lesson attempt survives in-app navigation"` |
| 20 | `tests/progress-persistence.spec.ts:108` — PP-2: a generic lesson attempt survives a full page reload | `.lesson-phase-step.is-current` expected `Learn`; element not found | E-L | 2 | ST + PO | Same as #19; retain reload-persistence intent. | `npx playwright test --config=$cfg --output=$out2 tests/progress-persistence.spec.ts --grep "PP-2: a generic lesson attempt survives a full page reload"` |
| 21 | `tests/progress-persistence.spec.ts:124` — PP-3: a Skull Challenge attempt survives a full page reload | 120s timeout waiting for `Progress`; completion heading and `14 / 14` passed before click | E-P | 5 | PO + INT + CO | Use approved progress evidence path after completion; do not treat stale click as challenge regression. | `npx playwright test --config=$cfg --output=$out2 tests/progress-persistence.spec.ts --grep "PP-3: a Skull Challenge attempt survives a full page reload"` |
| 22 | `tests/progress-persistence.spec.ts:161` — PP-4a: invalid JSON survives reload without crash or rewrite | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Verify no-crash/no-rewrite via title + localStorage without stale route, subject to owner approval. | `npx playwright test --config=$cfg --output=$out2 tests/progress-persistence.spec.ts --grep "PP-4a: invalid JSON survives reload without crash or rewrite"` |
| 23 | `tests/progress-persistence.spec.ts:178` — PP-4b: unverifiable legacy accuracy survives reload without reinterpretation | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Same as #22; retain no-reinterpretation assertion. | `npx playwright test --config=$cfg --output=$out2 tests/progress-persistence.spec.ts --grep "PP-4b: unverifiable legacy accuracy survives reload without reinterpretation"` |
| 24 | `tests/progress-persistence.spec.ts:228` — legacy migration is applied once and survives reload | 30s click timeout waiting for `Progress` | E-P | 5 | PO + INT + CO | Same as #22; retain single-migration assertion. | `npx playwright test --config=$cfg --output=$out2 tests/progress-persistence.spec.ts --grep "legacy migration is applied once and survives reload"` |
| 25 | `tests/smoke.spec.ts:21` — loads and selects source structures across the catalog | 90s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Atlas workspace route is stale; update helper or port catalog assertions. | `npx playwright test --config=$cfg --output=$out2 tests/smoke.spec.ts --grep "loads and selects source structures across the catalog"` |
| 26 | `tests/smoke.spec.ts:60` — selection, highlighting, camera controls, and viewport toggles respond to input | 90s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Same as #25. | `npx playwright test --config=$cfg --output=$out2 tests/smoke.spec.ts --grep "selection, highlighting, camera controls, and viewport toggles respond to input"` |
| 27 | `tests/smoke.spec.ts:111` — releases the viewport on navigation and reloads selectable anatomy on return | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Same as #25. | `npx playwright test --config=$cfg --output=$out2 tests/smoke.spec.ts --grep "releases the viewport on navigation and reloads selectable anatomy on return"` |
| 28 | `tests/smoke.spec.ts:132` — navigation adapts between desktop and mobile layouts | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Same as #25; reassert desktop/mobile usability on Codex views. | `npx playwright test --config=$cfg --output=$out2 tests/smoke.spec.ts --grep "navigation adapts between desktop and mobile layouts"` |
| 29 | `tests/smoke.spec.ts:155` — reports a missing GLB and retries the complete model load | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Port GLB 404/retry assertions to `SkullChallenge` loader if still required. | `npx playwright test --config=$cfg --output=$out2 tests/smoke.spec.ts --grep "reports a missing GLB and retries the complete model load"` |
| 30 | `tests/smoke.spec.ts:181` — reports invalid GLB data without treating it as a valid empty model | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Same as #29. | `npx playwright test --config=$cfg --output=$out2 tests/smoke.spec.ts --grep "reports invalid GLB data without treating it as a valid empty model"` |
| 31 | `tests/smoke.spec.ts:197` — reports a GLB server failure distinctly from missing or invalid data | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Same as #29. | `npx playwright test --config=$cfg --output=$out2 tests/smoke.spec.ts --grep "reports a GLB server failure distinctly from missing or invalid data"` |
| 32 | `tests/smoke.spec.ts:210` — explains unavailable WebGL 2 and keeps non-3D navigation available | 30s click timeout waiting for `Atlas reference`; never reached WebGL handling | E-A | 1 | ST | Same as #29; retarget WebGL handling to current challenge route if required. | `npx playwright test --config=$cfg --output=$out2 tests/smoke.spec.ts --grep "explains unavailable WebGL 2 and keeps non-3D navigation available"` |
| 33 | `tests/ui-audit.spec.ts:62` — title screen is the honest entry point and fabricated dashboard content is absent | 30s click timeout waiting for `Atlas reference` | E-A; `PRODUCT-OWNER-AMENDMENT.md:12-39,75-76` | 1 | ST | Keep dashboard-absence assertions; replace atlas-content block with static specimen/telemetry evidence. | `npx playwright test --config=$cfg --output=$out2 tests/ui-audit.spec.ts --grep "title screen is the honest entry point and fabricated dashboard content is absent"` |
| 34 | `tests/ui-audit.spec.ts:81` — Skull Challenge is reachable only through the lesson route and Progress shows no unrecorded metrics | 30s click timeout waiting for `Progress` | E-P | 1 | ST | Keep lesson-route/no-fabricated-metrics assertions; retarget or explicitly accept stale Progress drive. | `npx playwright test --config=$cfg --output=$out2 tests/ui-audit.spec.ts --grep "Skull Challenge is reachable only through the lesson route and Progress shows no unrecorded metrics"` |
| 35 | `tests/ui-audit.spec.ts:104` — reference search, details visibility, and Help respond at desktop widths | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Atlas-only controls; amend or port to Codex challenge UI. | `npx playwright test --config=$cfg --output=$out2 tests/ui-audit.spec.ts --grep "reference search, details visibility, and Help respond at desktop widths"` |
| 36 | `tests/ui-audit.spec.ts:137` — filters reflect only catalog anatomy and mobile layout remains usable without console errors | 30s click timeout waiting for `Atlas reference` | E-A | 1 | ST | Same as #35; preserve mobile/console-error checks on supported routes. | `npx playwright test --config=$cfg --output=$out2 tests/ui-audit.spec.ts --grep "filters reflect only catalog anatomy and mobile layout remains usable without console errors"` |
| 37 | `tests/ui-audit.spec.ts:176` — announces the deferred viewport while its module is loading | 30s click timeout waiting for `Atlas reference`; current fallback is `.challenge-loading` / `Preparing identification…` at `src/App.tsx:66` | E-A | 1 | ST | Retarget to lazy `SkeletalChallenge` fallback or retire old `Viewport.tsx` loading test. | `npx playwright test --config=$cfg --output=$out2 tests/ui-audit.spec.ts --grep "announces the deferred viewport while its module is loading"` |

## 6. Required resolution for category-5 items

Rows 12–18 and 21–24 remain unresolved until one of the following is recorded:

1. Product-owner/integration decision identifying an approved replacement progress evidence surface, with DOM and
   screenshot evidence.
2. Amended contract tests proving `an-atomized-progress`, 0–1 accuracy, guarded migration, `durationMs`, and seconds
   display through the current Codex evidence path.
3. A decision that F1–F4 must be verified only by module-level tests, followed by an actual passing module-level run.

Until then they are **contract-coverage failures**, not proven functional regressions. This report does not issue an
`APPROVE`/`REJECT` verdict. If acceptance proceeds, the exact clean foundation identity is
`e03d321fff2f3ee2d2e0d6ee6566c6539b008556`.
