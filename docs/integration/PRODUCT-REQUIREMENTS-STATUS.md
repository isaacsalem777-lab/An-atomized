# Product requirement preservation status

Evidence date: 2026-11-24. This is a source/DOM-level status check, not a final visual QA pass. It compares the
user-specified invariants with repository evidence in the preserved baseline `3bf452c` and the current Kilo
redesign HEAD `262c21a`. Where visual proof is required, the status is explicitly marked pending.

> **2026-11-25 Codex-foundation amendment:** The table below is historical Kilo evidence. For the active Codex checkpoint
> `e03d321`, the all-22 ASCII requirement is **waived** by the product owner and replaced by the static skull/telemetry
> title; rows 18 and 20 do not apply to Codex. One Start action, direct skeletal identification, black technical-grid
> challenge UI, upper/lower split, white key highlighting, and progress/challenge contracts are preserved in the Codex
> source delta and require Bot6 runtime verification. Use `STABILIZATION-PLAN.md` §0 for the active preservation list.

## Summary

| Requirement | Status | Evidence / caveat |
|---|---|---|
| Established AN-ATOMIZED / ASTRAL CHAIN-inspired visual identity | **Incomplete** | Bot10 review in `VISUAL-ACCEPTANCE.md` judged the integrated baseline 3/10 and “old UI with a new backdrop.” Kilo adds dark/HUD styling, but independent visual acceptance at `262c21a` has not been recorded. |
| One primary Start action | **Source-satisfied at Kilo HEAD; final visual QA pending** | `src/App.tsx:284` has a single `aria-label="Start"` button labeled `Initialize`; no second Start action was found. |
| Direct skeletal identification navigation | **Partially satisfied** | Kilo `src/App.tsx:262-266` puts skeletal lesson IDs into `phase: 'challenge'`; `src/App.tsx:345-353` renders `SkullChallenge` for `lesson.id === 'skull'`. Other skeletal IDs enter challenge phase but do not get the direct challenge renderer, so the broader “skeletal sections” requirement remains incomplete. |
| Black skeletal identification interface with technical grid | **Source-satisfied; visual QA pending** | Kilo `src/styles.css:3497-3549` sets black theme and keyboard styling; `src/styles.css:418-424` defines the scan/technical grid. Real-screen proof at `262c21a` is pending. |
| Upper-half anatomical model and lower-half keyboard | **Source-satisfied at Kilo HEAD; visual QA pending** | Kilo `src/styles.css:3524-3549` defines a column layout with `.challenge-model-region` and `.challenge-keyboard-region`, both `min-height: 50vh`. |
| White physical-keypress highlighting | **Source-satisfied at Kilo HEAD; visual QA pending** | `src/components/OnScreenKeyboard.tsx:27-45` listens to physical `keydown`; lines 59, 70, 78, and 86 add `keyboard-key-pressed`; `src/styles.css:3516-3522` renders pressed keys white with glow. |
| Existing scoring and progress contracts | **Baseline satisfied; M2 regression test pending** | `src/progress.ts:40` uses `an-atomized-progress`; lines 96-158 implement guarded percent-to-fraction migration only with legacy evidence; `src/components/LessonView.tsx:52-53, 97-110, 405-410` keep accuracy `0–1`, total `durationMs`, and seconds display. KILO-HANDOFF’s “migration not implemented” claim is stale/contradicted by source. |
| All 22 ASCII Magic animations | **Source-satisfied; Bot6 source/module verification complete; final visual QA pending** | `src/components/AsciiScene.tsx:3-26` lists 22 `SCENES`; lines 50-61 cycle one scene at a time; line 68 renders one `<ascii-art>` with a remount `key`. Bot6 verified all 22 piece modules at source/remote-ID level in `M2-BASELINE-VERDICT.md`; real-screen final QA remains outstanding. |
| Future support for thousands of individually identifiable anatomical structures | **Foundation only; incomplete** | Baseline has branded `AnatomyId`, map indexes, source mesh associations, JSON catalog, and uniqueness validation in `src/data/anatomy.ts`, but only 242 skeletal structures (`tests/anatomy-identity.spec.ts:13`). No muscle catalog is integrated, no thousands-scale performance proof exists, and Bot9’s cache remains unintegrated. |
| Do not redesign Start screen / remove the 22 animations | **Preserved in Kilo source; final QA pending** | Current Kilo title screen wires `AsciiScene` at `src/App.tsx:294`. No evidence of removal. Bot6 must still verify approved behavior at the exact baseline SHA. |
| No generic dashboard redesign | **Not accepted** | `VISUAL-ACCEPTANCE.md:44-50` identifies generic chapter, learn, practice, and completion screens. `M2-ACCEPTANCE.md:121-132` makes a generic-dashboard finding an automatic rejection. |
| Direct skeletal identification preserved during M2 | **Contracted but not yet proven** | `M2-CONTRACTS.md:226-230` and `M2-ACCEPTANCE.md:54-64` require this; Kilo’s partial M2 chapter does not alter the skull branch, but no final M2 E2E has run. |

## Requirement interpretation notes

- “One primary Start action” is treated as the title-screen CTA only. Chapter and lesson buttons are navigation, not
  competing Start actions.
- “Direct skeletal identification navigation” is treated as the existing skull challenge path that skips the generic
  Learn phase. The current branch expands `skeletalLessonIds` but only actually renders `SkullChallenge` for `skull`,
  leaving a mismatch for spine, ribs/limbs, pelvis, hands, and feet.
- “All 22 ASCII Magic animations” means 22 distinct piece IDs are represented in `SCENES`, not that 22 animations are
  visible simultaneously. The current design intentionally shows one primary piece per scene.
- “Existing scoring/progress contracts” means the M1 storage key, numeric ranges, elapsed-time semantics, displayed
  average units, and evidence-gated migration. It does not imply unmeasured reliability at M2 scale.

## Remaining proof needed

1. Bot6 baseline and final QA reports with exact SHA, file/line evidence, and screenshots.
2. Real-browser Start-screen verification of the 22 scene transitions and reduced-motion behavior.
3. E2E proof that skeletal identification remains directly reachable after muscular lesson integration.
4. Real-browser proof of black grid interface, upper/lower split, and white physical-key highlighting at target
   viewport sizes.
5. Reload persistence proof for both skeletal and muscular progress under the frozen storage contract.
6. Independent visual review that the result is ASTRAL CHAIN-inspired and not a generic dashboard.

## Phase 1 resurvey — Codex candidate

The table above describes `3bf452c` and the historical Kilo `262c21a`. The product director has since authorized
continued development on Codex's newer foundation. The current candidate is
`codex/an-atomized-p0 @ 0b8dd332698f3e6928eadbaf35ab65c2f9484221` plus 9 uncommitted entries; see
`PHASE1-CURRENT-BASELINE.md`.

| Requirement | Current Codex candidate observation | Status |
|---|---|---|
| One primary Start action | `src/App.tsx:44` has one `aria-label="Start"` button, visible `Initialize`; no competing Start action observed. | Source-satisfied; Bot6 runtime check pending. |
| Direct skeletal identification navigation | `src/App.tsx:64-69` routes lesson cards directly into `SkeletalChallenge`; `src/data/skeletalLessons.ts:4-13` defines 8 skeletal regions. | Source-improved; Bot6 runtime/regression check pending. |
| Black technical-grid identification interface, upper/lower split, white keypress | Rewritten `src/components/SkullChallenge.tsx` and `src/styles.css` implement the generic regional challenge presentation; uncommitted CSS modifies it. | Bot6 source/runtime check pending. |
| Scoring/progress contracts | No observed edits to `src/progress.ts` or `src/challengeEngine.ts`; challenge records attempts through `recordAttempt`. | Bot6 contract run pending. |
| All 22 ASCII Magic animations | Commit `0b8dd33` deleted `src/components/AsciiScene.tsx` and `src/ascii-art.d.ts`. Current title uses a static `title-skull.webp` plus telemetry; no `<AsciiScene />` remains. | **Product-owner-waived for this exact Codex foundation** in `PRODUCT-OWNER-AMENDMENT.md`; static specimen/telemetry identity now verified by Bot6 instead of 22 scenes. Not a waiver for Kilo `262c21a` or any other foundation. |
| ASTRAL CHAIN-inspired identity | Codex redesign is materially different from the old Bot10 dashboard and adds specimen/telemetry treatment. | Independent visual review pending; do not infer acceptance from source or screenshots. |
| Future thousands-scale support | Existing branded IDs/catalog foundation remains; no M2 muscular catalog or scale proof is integrated. | Foundation only; incomplete. |

Bot10 will not resolve the animation conflict by build success or isolated claim. It requires either Codex remediation
or an explicit product-owner waiver recorded before contract freeze.

## Milestone 3 owner amendment

Muscular gameplay consists of direct anatomical identification. Correct answers open sourced name, location, origin, insertion, action, and innervation information. Incorrect answers receive generic retry feedback. Completing identification unlocks the next lesson. Accuracy continues to count retries. Advanced assessment questions, screens, and unlock requirements are retired. See [the Milestone 3 decision register amendments](../m3/DECISION-REGISTER-AMENDMENTS.md).
