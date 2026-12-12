# M3 head/neck integration handoff — HEPHESTUS (Bot2)

This is the single Bot10 application commit for JUDGEMAN (Bot6) verification. It integrates the six accepted HEPHESTUS (Bot2) geometry batches into one singular Head and Neck lesson on `integration/m3-head-neck-geometry`. It does not push or merge into a shared baseline, does not approve anatomy, and does not complete Milestone 3.

## Commits and scope

- Bot10 shared baseline: `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`
- HEPHESTUS (Bot2) geometry tip and this branch's parent: `5b27f5855a007c7a03944ad2204aead75ff00fc7`
- Application branch: `integration/m3-head-neck-geometry`
- Release scope: full muscular curriculum under DR-006; the singular head/neck lesson is an engineering proof, not a freeze of the M3 production denominator.

## Accepted geometry

All six batches were accepted as runtime-backed structures: 22 + 2 + 4 + 6 + 18 + 4 = **56 independently selectable structures**. No regional head lesson or functional-group split was added.

| Batch | Meshes | Triangles | Runtime GLB SHA-256 |
|---|---:|---:|---|
| 1 | 22 | 76,372 | `95635b3414b5f388dce4e38a5fb1874d04da0636f2cf1d69b75f137b676d4c7d` |
| 2 | 2 | 6,480 | `cfed42dee30f0bea30adc827163cb2ea94eeed291adfff0ad230915c97d779f7` |
| 3 | 4 | 17,296 | `bd64b285be52b175a55e5139e29764507b3f155ea35cbd20427337af6f7a6af3` |
| 4 | 6 | 2,068 | `24798b7b352f6b2ef5c1e5147332d731e4f806d27462ff7fb72de8d42ce438b8` |
| 5 | 18 | 46,588 | `898c1d59585920e1dd1f6d6089c528bfa0db58efc3a5bfa1afc8f02961977b91` |
| 6 | 4 | 44,512 | `77f3183d5eb4c2dececcd9f1f204d6399ac3c6059edd7bb85c09d8a007331877` |

Frozen baseline coverage SHA-256: `76b6dbad63cd207ed00bf0654db0cd05904d42c8818cc83d1729057a06e10f90` (LF) / `2d042cb8004e065134dfc576c4b19e8657d9ac2b8dadce912c3eb35733aa4eb8` (CRLF, the hash embedded in the Bot2 manifests). The frozen copy is `docs/m3/inventory/head-neck-coverage.baseline.json`; the recomputed matrix is `docs/m3/inventory/head-neck-coverage.json`.

## Runtime wiring

- `src/data/m3HeadNeckStructures.ts` transforms the six sourced record reports and manifests into 56 runtime structures with sourced location/origin/insertion/action/innervation fields, reviewed references, mesh associations, licence provenance, and full original disposition notes.
- `src/data/muscleAnatomy.ts` registers all 56 records. Runtime identities: 234 registered; 118 playable right/unpaired records; 226 unique mesh nodes; 0 duplicate association IDs.
- `src/data/headNeckCurriculum.ts` is the only user-facing head/neck registry: `head-neck-identification`, 220 frozen IDs. The regional `head` lesson was removed. Progress filtering keeps unresolved IDs in the registry but quizzes only the 82 runtime-available right/unpaired targets.
- `src/visual-profiles.ts` supplies M3 visual intents. `src/data/muscleAttachmentBones.ts` has 28 empty M3 entries; no attachment-marker anatomy was synthesized.
- Reviewed-secondary sources are admitted as `reviewed` with `[source record: reviewed-secondary]` in the title and the original status retained in `sourceNote`. Side-specific FMA IDs are used when present; shared TA2/FMA/TA98 term IDs are claimed once by the left record and retained in full in `sourceNote`.

## Recomputed coverage

| Measure | Before integration | After integration |
|---|---:|---:|
| Required rows in enumerated denominator | 220 | 220 |
| Integrated | 107 | **163** |
| Incomplete | 113 | **57** |
| Runtime IDs outside the inventory basis | 0 | **0** |

The 56 newly integrated IDs are exactly the 56 accepted HEPHESTUS (Bot2) structures; no ID regressed to incomplete. Coverage arithmetic: 163 + 57 = 220. `docs/m3/runtime-coverage.json` reports 220 registry targets, 82 playable targets, 0 missing runtime coverage, 0 duplicate progress targets, 0 unresolved empty lessons, and QA still `pending`. The two empty `hands`/`feet` lessons are pre-existing shells and are recorded, not silently dropped.

### Exact unresolved coverage (57)

```text
anatomy:muscle:rectus-capitis-anterior:left
anatomy:muscle:rectus-capitis-anterior:right
anatomy:muscle:rectus-capitis-lateralis:left
anatomy:muscle:rectus-capitis-lateralis:right
anatomy:muscle:scalenus-minimus:left
anatomy:muscle:scalenus-minimus:right
anatomy:muscle:levator-glandulae-thyroideae:unpaired
anatomy:muscle:rectus-capitis-posterior-major:left
anatomy:muscle:rectus-capitis-posterior-major:right
anatomy:muscle:rectus-capitis-posterior-minor:left
anatomy:muscle:rectus-capitis-posterior-minor:right
anatomy:muscle:obliquus-capitis-superior:left
anatomy:muscle:obliquus-capitis-superior:right
anatomy:muscle:obliquus-capitis-inferior:left
anatomy:muscle:obliquus-capitis-inferior:right
anatomy:muscle:helicis-major:left
anatomy:muscle:helicis-major:right
anatomy:muscle:helicis-minor:left
anatomy:muscle:helicis-minor:right
anatomy:muscle:tragicus:left
anatomy:muscle:tragicus:right
anatomy:muscle:muscle-of-terminal-notch-of-auricle:left
anatomy:muscle:muscle-of-terminal-notch-of-auricle:right
anatomy:muscle:pyramidal-muscle-of-auricle:left
anatomy:muscle:pyramidal-muscle-of-auricle:right
anatomy:muscle:antitragicus:left
anatomy:muscle:antitragicus:right
anatomy:muscle:transverse-muscle-of-auricle:left
anatomy:muscle:transverse-muscle-of-auricle:right
anatomy:muscle:oblique-muscle-of-auricle:left
anatomy:muscle:oblique-muscle-of-auricle:right
anatomy:muscle:depressor-supercilii:left
anatomy:muscle:depressor-supercilii:right
anatomy:muscle:transversus-menti:left
anatomy:muscle:transversus-menti:right
anatomy:muscle:superior-longitudinal-muscle-of-tongue:left
anatomy:muscle:superior-longitudinal-muscle-of-tongue:right
anatomy:muscle:inferior-longitudinal-muscle-of-tongue:left
anatomy:muscle:inferior-longitudinal-muscle-of-tongue:right
anatomy:muscle:transverse-muscle-of-tongue:left
anatomy:muscle:transverse-muscle-of-tongue:right
anatomy:muscle:vertical-muscle-of-tongue:left
anatomy:muscle:vertical-muscle-of-tongue:right
anatomy:muscle:ceratocricoid:left
anatomy:muscle:ceratocricoid:right
anatomy:muscle:transverse-arytenoid:left
anatomy:muscle:transverse-arytenoid:right
anatomy:muscle:transversus-nuchae:left
anatomy:muscle:transversus-nuchae:right
anatomy:muscle:medial-pterygoid:deep:left
anatomy:muscle:medial-pterygoid:deep:right
anatomy:muscle:medial-pterygoid:superficial:left
anatomy:muscle:medial-pterygoid:superficial:right
anatomy:muscle:sternocleidomastoid:sternal:left
anatomy:muscle:sternocleidomastoid:sternal:right
anatomy:muscle:sternocleidomastoid:clavicular:left
anatomy:muscle:sternocleidomastoid:clavicular:right
```

## Overlap disposition

- Kilo `spinalis-capitis:left/right` overlaps Batch 1; Bot2 geometry was accepted once, with no re-extraction.
- Kilo's six BP3D palate/pharynx instances overlap Batch 5 (`levator-veli-palatini`, `tensor-veli-palatini`, `salpingopharyngeus`, both sides); Bot2 geometry was accepted once and not double-counted.
- Kilo `uvular-muscle:unpaired` is not a substitute for the required bilateral uvular IDs. Kilo "absent" results are dataset-specific and are not global unavailability.
- Pinned-FBX oblique arytenoid aryepiglottic part and unpaired transverse arytenoid are not valid whole-muscle substitutes. BP3D side-labelled whole oblique arytenoid meshes `FJ2780`/`FJ2798` were accepted; laterality comes from source concept labels and FMA side-instance IDs after mesh checks, not centroid side.
- Cricothyroid oblique and straight source nodes were merged once per side into whole-muscle meshes with both provenance nodes retained. Occipitofrontalis contains only the verified `Frontalis_muscle*` and `Occipitalis_muscle*` bellies; TA2 2059 and TA2 2058 are excluded. `Levator_nasolabialis*` is recorded as the verified LLSAN synonym pending owner review.
- Batch 6 thyroarytenoid source elements were merged into one selectable whole-muscle mesh per side; the prior `requires-approval` disposition remains pending owner acknowledgement.

## lucgrn3 anatomy and licensing caveats

- Source GLB SHA-256: `1ac17b6d91a8396f402d55817d36fc164aee743ab3ebd00ba67d7ba81f0d4981`. Bundle licence is CC BY-SA 4.0; upstream notices remain in `public/assets/anatomy/muscular/LUCGRN3-CREDITS.md`.
- Credits file SHA-256 after the Batch 4/5 heading correction: `db86d776fcfb525967e822a4e4ef22ad72129893cd7319b44ebb8e33f5510bf6`; both Batch 4 and Batch 5 manifests now carry this hash.
- Batch 5 retains per-node licences: 4 × CC BY-SA 4.0, 10 × CC BY-SA 2.1 Japan, and 4 × 3D Slicer License (BSD-style); the bundle licence does not overwrite them.
- Alignment is coarse uniform center-scale, not landmark registration: scale `2.4143591570303786`; source center `[0, 0.85724162993, -0.000793457]`; target center `[0, -0.00011253357, 0.00004799664]`. Positive signed centre X on right meshes is expected after the `centerX * -1` check.
- Generic TA2 terms support names and identifiers, not laterality; laterality rests on `.l`/`.r` source nodes and FMA side instances. The FIPAT TA2 PDF fetch failed and StatPearls/NCBI pages were blocked during the independent pass, so functional facts were not re-fetched there.

## Verification performed

- `npm run typecheck`: PASS.
- `npm run build`: PASS; only the pre-existing large-chunk warning.
- `npm run validate:muscular-assets`: PASS.
- Six HEPHESTUS (Bot2) batch validators: **146/146 checks PASS** (19 + 21 + 24 + 28 + 32 + 22). Batch 2 now normalizes the frozen CRLF coverage hash explicitly; no validator threshold was relaxed.
- `npm run verify:m3-head-neck`: **63/63 checks PASS**. Full report: `docs/m3/M3-HEAD-NECK-INTEGRATION-VERIFICATION.json`.
- Targeted Playwright spec `tests/m3-head-neck-integration.spec.ts` with `playwright.config.ts`: **5/5 PASS**. Vite emits pre-existing `import.meta.glob`/public-manifest warnings during server start; they are not test failures.
- No full-suite browser pass is claimed here. Earlier broad browser runs had timeouts in existing interaction/M3 specs and were cancelled by a server restart.

## Not claimed / still required

- No M3 production lesson, target, or item denominator freeze.
- No coverage completion or percentage beyond the recomputed 163/220 enumerated required rows.
- No independent release QA; all runtime records remain `pending`.
- Owner review remains pending for LLSAN, cricothyroid, occipitofrontalis, and thyroarytenoid.
- Bilateral transverse arytenoid remains blocked; BP3D has only unpaired midline `FMA46582` / `FJ2809`.
- 22 scope-review entries outside the required denominator still require owner disposition.
- Orbicularis oris laterality inconsistency, triceps-heads narrative/JSON mismatch, and owner dashboard status conflict remain unresolved.
