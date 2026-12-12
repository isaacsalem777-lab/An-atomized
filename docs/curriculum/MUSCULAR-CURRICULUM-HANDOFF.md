# Bot3 muscular curriculum handoff — dependency 3

Foundation: `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`  
Branch: `foundation/bot3/e03d321`  
Status: reviewed Bot3 patch candidate; **not final M2 acceptance and not an integration approval**.

## 1. Scope and boundaries

This patch implements the frozen `MuscularConceptSection` and `MuscularLessonContent` interfaces from
`M2-CONTRACTS.md §3.1` verbatim, keyed by `lessonId`, with `chapterId: 2` and
`challengeType: 'identification'`. `MUSCULAR_LESSONS_BY_ID` and `getMuscularLessonContent` key the lessons by
`lessonId`. All additive fields are separated from those frozen shapes.

Consumed read-only dependencies:

- Bot1 registry at `b378ced3dbca8468a1dad6896e224066924d4bf8`, `docs/anatomy/MUSCLE-ID-REGISTRY.md`.
- Bot2 runtime manifest at `9ffb13607e32581fe1427928e6b367f89f792d14`.
- Bot7 staged manifest at `curriculum-assets-codex-align/public/assets/curriculum/muscular-asset-manifest.json`.
- Source authority `docs/integration/M2-ANATOMY-VERIFICATION.md` for the 13 verified muscles.

Bot1 registers exactly 26 selectable parent IDs and zero selectable subdivisions. This curriculum therefore
contains exactly those 26 parents, no grouping or alias identities, and no subdivision records.

No application shell, title, viewer, CSS, progress, challenge-engine, Bot1 catalog/profile, Bot2 asset, or Bot7 asset
file was edited. No dev server was started and port `4173` was not touched.

## 2. Inventory

| Lesson ID | Structure IDs | Diagram refs | Purpose |
|---|---:|---:|---|
| `muscular-intro` | 0 | 12 | Seven sourced foundational concepts |
| `muscular-upper-torso` | 8 | 4 | Pectoralis major, latissimus dorsi, deltoid, trapezius |
| `muscular-rotator-cuff` | 8 | 3 | Supraspinatus, infraspinatus, teres minor, subscapularis |
| `muscular-arm` | 6 | 4 | Serratus anterior, biceps brachii, triceps brachii |
| `muscular-abdominal-wall` | 4 | 0 | Rectus abdominis, external oblique |

Lesson structure IDs are unique in aggregate and total 26. Each structure record carries seven sourced facts:
identity, location, origin, insertion, actions, innervation, and a source-backed common confusion. That is
`26 × 7 = 182` per-structure facts. The intro contributes seven sourced concept sections; four muscle lessons add
one sourced attachments/actions concept and one sourced scope concept each. Total lesson concept sections: 15.

## 3. Source-ID coverage

Source IDs are namespaced to prevent a collision between two registers that both use bare `S<n>` labels:

| Namespace | Authority | Count | ID form |
|---|---|---:|---|
| `ANATOMY-S1` … `ANATOMY-S13` | `M2-ANATOMY-VERIFICATION.md` source register | 13 | Verification-report native ID preserved |
| `GRAPHICS-S1` … `GRAPHICS-S31` (subset) | Bot7 staged manifest reviewed source register | 17 | Manifest native ID preserved |

The 30-entry `MUSCULAR_SOURCES` register contains only HTTPS URLs. Every concept-section body and every
per-structure fact has at least one source ID, and every source ID resolves to that register. Textbook facts live in
`sourced fact` / `conceptSections` entries; `objectives`, `practicePrompt`, `completionPrompt`, `learningObjective`,
and `identificationCue` are app guidance. `identificationCue` repeats a sourced location fact and the adapter includes
the complete aggregate `sourceIds` array, so no displayed anatomical claim is unsourced.

No fallback anatomy is generated. Unreviewed IDs in the muscle namespace receive an explicit no-reviewed-content
status with empty sources and empty concept sections; skeleton IDs fall through to the unchanged Codex path.

## 4. DiagramRef validation

`diagramRefs` is an additive field on `MuscularLessonWithDiagrams`; the frozen lesson interface is untouched. All 16
validated refs are exact `diagrams[].file` strings from the read-only Bot7 staged manifest:

```text
muscular/muscle-hierarchy.svg
muscular/sarcomere-organization.svg
muscular/actin-myosin.svg
muscular/crossbridge-cycle.svg
muscular/atp-in-contraction.svg
muscular/neuromuscular-junction.svg
muscular/excitation-contraction-coupling.svg
muscular/motor-unit-organization.svg
muscular/muscle-contraction.svg
muscular/attachment-diagram.svg
muscular/origins-insertions.svg
muscular/joint-actions.svg
muscular/shoulder-anterior.svg
muscular/shoulder-posterior.svg
muscular/movement-diagram.svg
muscular/rotator-cuff-anatomy.svg
```

Every lesson-level ref is a member of that set; no path was invented. The staged set has no abdomen-specific diagram,
so the abdominal lesson intentionally uses an empty ref list rather than a misleading or fabricated path. This is a
presentation gap, not a curriculum blocker.

## 5. Additive adapter

`src/data/learningContent.ts` keeps its original three-field `StructureLearningContent` contract and adds optional
`sourceIds`, `conceptSections`, and `reviewed` fields. `getStructureLearningContent` first calls the reviewed Bot3
adapter only for IDs in the `anatomy:muscle:` namespace. All 242 skeleton identities keep the prior curated/default
behavior and gain no new fields.

## 6. Contract acknowledgement for ROLE-ACKNOWLEDGEMENT-TRACKER.md

> **Bot3** acknowledges the frozen M2 contracts in `M2-CONTRACTS.md` §3.1 and §3.2, the verified 13-muscle scope in
> `M2-ANATOMY-VERIFICATION.md`, the canonical ID grammar and zero-subdivision state in Bot1's accepted registry, the
> Bot2/Bot7 asset boundaries, the frozen Codex title/skeletal identity, and the ownership matrix in
> `BOT5-FOUNDATION-COORDINATION.md §8.5`. Bot3 acknowledges that `getStructureLearningContent` is additive only, that
> every displayed anatomy fact requires a reviewed source ID, that skeleton curriculum is never replaced, and that no
> final M2 acceptance, merge, push, or destructive operation is authorized by this patch.

## 7. Verification record

Run from `research-inputs/worktrees/foundation-bot3-e03d321`:

```text
npm run typecheck
npm run build
npx playwright test --config=playwright.bot3-curriculum.config.ts
```

The scoped Playwright config has no `webServer`, no base URL, and no port binding. Full results are reported in the
Bot3 handoff response; this document does not claim Bot6 acceptance.
