# Milestone 2 dependency map and handshake artifacts

Status: **proposed contract — pending owner acknowledgement**.

## Dependency graph

```text
Bot6 Start-screen verification
        │
        ▼
Baseline SHA approval ───────────────────────────────┐
        │                                            │
        ▼                                            │
Anatomy scope verification                           │
        │                                            │
        ▼                                            │
Bot1 muscle IDs + metadata + provenance              │
        │                                            │
        ├──────────────► Bot2 meshes/manifest/assets │
        │                        │                   │
        │                        └────────┐          │
        ├──────────────► Bot3 curriculum │          │
        │                        │        │          │
        │                        ▼        ▼          │
        │                   Kilo lesson  Bot4 viewer │
        │                   wiring  ◄──── props/IDs  │
        │                        │        │          │
        │                        │        ▼          │
        │                        │   Bot8 effects API│
        │                        │        │          │
        │                        ▼        ▼          │
        └────────────────────► integration candidate │
                                      │              │
                                      ▼              ▼
                                 Bot9 measured benchmark
                                      │
                                      ▼
                              Bot6 final QA gate
```

Critical path: `Bot6 baseline approval → Bot1 IDs → Bot2 assets + Bot3 curriculum → Bot4 viewer → Kilo wiring →
integration → Bot9 measurement → Bot6 final QA`.

Bot8 is parallelizable after contract freeze because it delivers pure APIs with no app integration. Bot9 can
measure the approved baseline while others implement, but final numbers require the integrated candidate.

## Handshake contract

Each arrow in the graph produces a concrete artifact. No role should wait on informal chat alone.

| From → to | Handshake artifact | Required contents | Blocking? |
|---|---|---|---|
| Bot6 → all | `docs/integration/M2-BASELINE-VERDICT.md` (issued: REJECT `262c21a`, `bac619e` known-good UI/M1 prerequisite, `96a2fdd` rejected) | exact approved/rejected SHA, Start-screen file/line evidence, 22-animation evidence, typecheck/build result | Yes |
| anatomy researcher → Bot1 | `docs/integration/M2-ANATOMY-VERIFICATION.md` (complete) | 13 muscles, legitimate subdivisions, laterality, sources, pitfalls, selectable-subdivision policy | Yes |
| Bot1 → Bot2 | `docs/anatomy/MUSCLE-ID-REGISTRY.md` | stable `AnatomyId`s, side identity, selectable subdivision flags, visual profile keys | Yes |
| Bot1 → Bot3 | same registry + reference list | IDs usable in curriculum and per-structure content | Yes |
| Bot1 → Bot4 | same registry + `visualProfileId` map | IDs, profiles, parent/subdivision hierarchy | Yes |
| Bot2 → Bot4 | `public/assets/anatomy/muscular/manifest.json` | asset IDs, node paths, mesh URLs, hashes, license IDs, structure IDs | Yes |
| Bot3 → Kilo | `src/data/muscularCurriculum.ts` API | lesson IDs, objectives, concept sections, structure IDs, prompts | Yes |
| Bot4 → Kilo | viewer prop contract | layer prop, data attributes, selection callbacks, default behavior | Yes |
| Bot8 → Bot4 | `docs/BOT8_EFFECTS_HANDOFF.md` update | exported factories, ownership/disposal rules, one-clock requirement | No, until visual integration |
| Bot9 → integration | `measurements/m2-baseline.json` | measured baseline for agreed metrics | No, until integration candidate exists |
| integration → Bot6 | candidate SHA + destructiveness report | exact commits, deleted/rewritten files, test/CSS changes, screenshot set | Yes |
| Bot9 → Bot6 | `measurements/m2-final.json` + comparison | measured candidate, deltas, no estimated claims | Yes |
| Bot6 → release | `M2-FINAL-QA.md` | approval/rejection and residual risks | Yes |

## Detailed dependency rules

### Baseline before branches

Role worktrees must be created from the Bot6-approved SHA. Do not branch from `96a2fdd` unless Bot6 explicitly
selects it. Do not branch from the detached Kilo pool worktrees at `9db6400`; they are reserved/metadata-only and
not the verified designation.

### IDs before assets

Bot2 must not invent structure IDs. Every mesh maps to a Bot1-registered selectable `AnatomyId`. If a mesh
contains multiple anatomical entities but only one mesh/node, it maps to one selectable parent ID and the other
names are descriptive only.

### Assets before viewer rendering

Bot4 may build the layer state machine with placeholder records, but acceptance requires the real Bot2 manifest.
Bot4 must not hardcode muscle mesh URLs outside the catalog/manifest path.

### Curriculum before route wiring

Kilo must not hand-author muscle facts into `App.tsx`, `LessonView.tsx`, or CSS. Kilo consumes Bot3 curriculum IDs
and Bot1 structure IDs. The only exception is layout/phase presentation, not anatomical claims.

### Viewer props before Kilo route wiring

Kilo may wire `layer` and selection state only against the Bot4 prop contract in `M2-CONTRACTS.md`. If Bot4 needs
a prop change, it is delivered as a proposed patch to Kilo, not an independent edit to Kilo files.

### Effects after scene ownership

Bot8 effects are opt-in and mounted only by Bot4. Effects must never own, mutate, or dispose anatomy geometry,
materials, or textures owned by the viewer/cache. Reduced-motion preferences must disable nonessential animation.

### Measurement discipline

Bot9 measures the approved baseline and final candidate with the same harness and environment. Frame timing is
noisy; Bot9 must report sample counts and avoid claiming improvements that are not supported by measured deltas.

## Integration order

1. Record approved baseline SHA and clean role branch SHAs.
2. Apply Bot1 data contract first; run catalog and skeleton-scoping tests.
3. Apply Bot2 asset manifest/assets; run integrity/license tests.
4. Apply Bot3 curriculum; run learning-content tests.
5. Apply Bot4 viewer changes; run viewer/layer tests and capture screenshots.
6. Apply Kilo UI/route wiring; run lesson-flow and Start-screen regression tests.
7. Apply Bot8 effects only if Bot4 has explicitly accepted the integration patch; run effects ownership tests.
8. Apply Bot9 runtime plumbing only if the owning file's role accepted it; run cache tests.
9. Run full typecheck, build, full E2E, visual review, Bot9 comparison, and Bot6 QA.
10. Record final integration SHA and preserve all source branches untouched.

## Conflict prevention

- Never apply a whole-branch diff from a role branch; apply reviewed commits or patches only.
- Never resolve a `styles.css` conflict by choosing one side wholesale.
- Never allow a role commit to delete a baseline test, milestone CSS selector, title animation, or progress contract.
- If two roles need the same file, the owner from `M2-OWNERSHIP.md` authors the final patch.
- If Bot6 rejects the baseline, all downstream artifacts are provisional and must be rebased or reauthored from the
  corrected baseline.
