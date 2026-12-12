# AXIOM — regional placement and learning-order reconciliation (6b4114e)

**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

- **Assignment:** WORKFORCE.md:500 — reconcile regional placement and learning order for Arm, Leg, Hands, Feet and Torso against the approved direct-identification / facts-only flow; deduplicate cross-region shared structures; list eligibility and prerequisites; hand Bot10 a precise assignment diff.
- **Basis:** `integration/terminal-candidate` at `6b4114e439f5afe0b8e941ffa504b0e7b4ded9dd` (verified before work). Isolated worktree `research-inputs/worktrees/axiom-limb-trunk-order`, branch `bot7/limb-trunk-order`. No shared candidate, KILO or Codex worktree was edited.
- **Scope limits:** keep the singular `head-neck-identification` lesson and all 64 open H&N rows in place; keep the 240-identity basis, current Learn/Test, direct-identification and facts-only content. No advanced questions, two-score mastery, mixed quizzes or spaced-review queue are proposed for runtime. No new anatomical claim; no anatomy-data or UI edit.
- **Method:** browser-free static reconciliation of `src/data/skeletalLessons.ts`, `src/data/muscularCurriculum.ts`, `src/data/muscleAnatomy.ts` and `src/data/headNeckCurriculum.ts` at the pinned SHA. Companion machine-readable diff: `regional-order-6b4114e.json`.

## 1. Current state at 6b4114e

| Track | Current order | Source |
|---|---|---|
| Skeletal lessons | `skull`, `spine`, `ribs`, `arms`, `legs`, `pelvis`, `hands`, `feet` | `src/data/skeletalLessons.ts:4-13` |
| Muscular lessons | `muscular-intro`, `muscular-upper-torso`, `muscular-rotator-cuff`, `muscular-arm`, `muscular-abdominal-wall` | `src/data/muscularCurriculum.ts:489-594` |
| Head/neck | single lesson `head-neck-identification`, 240 required IDs | `src/data/headNeckCurriculum.ts:76-77,824` |
| Reviewed muscle groups (13) | pectoralis major, latissimus dorsi, deltoid, trapezius, 4 rotator cuff, serratus anterior, biceps brachii, triceps brachii, rectus abdominis, external oblique | `src/data/muscleAnatomy.ts:258-469` |
| Non-curriculum sourced muscle facts | gastrocnemius, soleus, tibialis anterior | `src/data/gastrocnemiusFacts.ts`, `src/data/lowerLegMuscleFacts.ts`, `src/data/muscleAnatomy.ts:646-655` |

No name overlap was found between the 13 reviewed muscular groups and `HEAD_NECK_REQUIRED_IDS`; the H&N lesson needs no change.

## 2. Canonical regional placement (single home per structure)

| Group | Current lesson | Proposed home region | Proposed lesson | Decision |
|---|---|---|---|---|
| pectoralis major | upper-torso | Torso | upper-torso | keep |
| latissimus dorsi | upper-torso | Torso (spans to humerus) | upper-torso | keep; arm lesson cross-references facts only, no second target |
| deltoid | upper-torso | Arm (shoulder) | arm | **move** from upper-torso |
| trapezius | upper-torso | Torso (cervical fibers cross-reference only) | upper-torso | keep; not duplicated into H&N |
| supraspinatus / infraspinatus / teres minor / subscapularis | rotator-cuff | Arm | rotator-cuff | keep |
| serratus anterior | arm | Torso (lateral thoracic wall; scapular action) | upper-torso | **move** from arm |
| biceps brachii / triceps brachii | arm | Arm | arm | keep |
| rectus abdominis / external oblique | abdominal-wall | Torso | abdominal-wall | keep |
| gastrocnemius / soleus / tibialis anterior | none | Leg | new `muscular-leg` | **add** only after Bot1 ID confirmation and Bot10 registration |
| intrinsic hand muscles | none | Hands | none | not eligible; skeletal hands only |
| intrinsic foot muscles | none | Feet | none | not eligible; skeletal feet only |

**Dedupe rule:** one selectable identity has exactly one lesson home. A structure that crosses regions is referenced in the other lesson's *facts* text only, never added as a second target. Left/right records stay distinct; no alias collapse.

## 3. Learning order (direct-identification / facts-only)

Proposed skeletal order: `skull` → `spine` → `ribs` → `pelvis` → `arms` → `legs` → `hands` → `feet`.
Diff from current: move `pelvis` ahead of `arms`/`legs` so the pelvic girdle landmark precedes lower-limb identification. All other positions unchanged.

Proposed muscular order: `muscular-intro` → `muscular-upper-torso` → `muscular-rotator-cuff` → `muscular-arm` → `muscular-abdominal-wall` → `muscular-leg` (gated).

Prerequisites:
1. `muscular-intro` precedes every muscular lesson (origin/insertion/action language).
2. skeletal `spine` + `ribs` precede `muscular-upper-torso` and `muscular-abdominal-wall`.
3. skeletal `pelvis` precedes `legs` and `muscular-leg`.
4. skeletal `arms` precedes `muscular-upper-torso`, `muscular-rotator-cuff` and `muscular-arm` (scapula, clavicle, humerus landmarks).
5. `muscular-rotator-cuff` precedes `muscular-arm` (cuff stabilization before prime movers).
6. skeletal `hands`/`feet` remain terminal skeletal lessons; no muscular successor is eligible in this slice.

## 4. Eligibility gate for a muscular target

A muscle may enter a direct-identification lesson only when all four hold:
1. stable `anatomy:` identity in the adopted identity basis, left/right distinct;
2. sourced facts for identity, location, origin, insertion, action and innervation (the current facts-only fields);
3. registered geometry **or** explicit open-row status — unresolved rows never inflate playable counts;
4. exactly one lesson home under the dedupe rule.

## 5. Precise assignment diff for SOVERIGNSPUNISHMENT (Bot10)

| # | File / symbol | Current (6b4114e) | Proposed | Owner / note |
|---|---|---|---|---|
| 1 | `src/data/skeletalLessons.ts:4-13` | `...ribs, arms, legs, pelvis, hands, feet` | `...ribs, pelvis, arms, legs, hands, feet` | Bot10 integration; lesson IDs unchanged |
| 2 | `src/data/muscularCurriculum.ts:520-538` `muscular-upper-torso` | groups: pectoralis major, latissimus dorsi, **deltoid**, trapezius | add serratus anterior; remove deltoid | Bot10; preserve sourced objectives; no new claim |
| 3 | `src/data/muscularCurriculum.ts:558-577` `muscular-arm` | groups: **serratus anterior**, biceps, triceps | add deltoid; remove serratus anterior | Bot10; coordinate checkpoint-key migration with GODSEEKER (Bot3) |
| 4 | `src/data/muscularCurriculum.ts:540-557` `muscular-rotator-cuff` | unchanged | unchanged | no action |
| 5 | `src/data/muscularCurriculum.ts:578-593` `muscular-abdominal-wall` | unchanged | unchanged | no action |
| 6 | new lesson `muscular-leg` | absent | gastrocnemius, soleus, tibialis anterior | **hold** until Bot1 confirms IDs and Bot10 registers coverage; do not stage with this batch |
| 7 | `src/data/headNeckCurriculum.ts` | singular H&N lesson, 240 IDs, 64 open | unchanged | explicit preservation |
| 8 | coverage accounting | 176 playable / 240 required | unchanged by items 1-5; no new playable ID | Bot10 recompute gate after staging |

## 6. Verification and blockers

- Static only: source inspection at the pinned SHA; no Playwright, no browser slot, no shared preview, no process started or stopped.
- Blockers: none for items 1-5. Item 6 is deliberately held on Bot1 ID confirmation and Bot10 coverage registration — proposed resolution: stage items 1-5 first, then evaluate `muscular-leg` in a separate batch against the adopted basis.
- Ownership: AXIOM supplies this evidence and the diff only. Implementation stays with Bot10; checkpoint-key migration stays with GODSEEKER; final acceptance stays with JUDGEMAN.

**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**
