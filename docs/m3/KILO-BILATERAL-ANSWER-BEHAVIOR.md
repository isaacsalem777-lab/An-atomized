# KILO — Bilateral answer behavior (documentation, no behavior change)

Scope: `head-neck-identification` lesson answer matching. This documents current behavior and the stricter-matching alternative. **No matching behavior was changed**; the Project Director must authorize any stricter policy.

## Current behavior (preserved)
- Left and right targets are tracked as independent `AnatomyStructure` records (per-side IDs, `laterality: 'left' | 'right'`).
- Test-mode validation (`src/components/LessonView.tsx`, content branch) accepts an answer if it matches, normalized:
  - the structure `name` (e.g., "Splenius capitis left"),
  - any entry in `aliases` (which include the side-stripped base name, e.g., "Splenius capitis"), or
  - `laterality + ' ' + name`.
- Consequence: a learner may type the bare muscle name (no side) and be marked correct for either the left or the right target. The side is shown in Learn and in the 3D highlight, but is not required in the typed answer.
- Incorrect answers keep the generic "Not quite. Try again." and reveal no target-specific anatomy before the attempt.

## Alternative (stricter — NOT applied; requires director approval)
- Require the side for bilateral targets: accept only the full `name` (or an explicit side-qualified alias), and reject the bare base name for left/right targets.
- Implications:
  - Enforces the lesson objective's left/right distinction in Test.
  - Changes accepted answers → existing saved results keyed by canonical ID remain valid, but learners who relied on bare-name acceptance would now need the side.
  - Risk of frustration/ambiguity if the 3D highlight or label does not make the side obvious; must be paired with clear bilateral labeling.
  - No new assessment type; same identification task, stricter normalization.
- Recommendation: keep current behavior until the Project Director explicitly authorizes stricter matching; if authorized, pair with a visible side label and update tests.

## Related cleanup (applied, behavior-preserving)
- Removed a provably redundant double normalization in `src/challengeEngine.ts` (`normalizeAnatomyAnswer(normalized)` → `normalized`); normalization is idempotent, so accepted answers are unchanged.
- Added the missing `location` field to the correct-answer review (`src/data/muscularFacts.ts`), so the sourced Location is now shown alongside origin/insertion/action/innervation.