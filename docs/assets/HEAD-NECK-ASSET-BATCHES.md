# Bot2 head and neck asset batches

This file records Bot2's scoped, source-backed geometry candidate batches for the singular
`head-neck-identification` lesson. It is not a runtime manifest, anatomy verdict, curriculum
coverage claim, or merge request. Bot10 owns integration.

## Batch 1 identity

| Item | Value |
|---|---|
| Batch | `head-neck-batch-1` |
| Asset ID | `bot2-head-neck-batch-1` |
| Branch | `bot2/head-neck-continuation` |
| Worktree | `research-inputs/worktrees/m3-hn-bot2` |
| Assignment base | `2325f91fb061325f4045c9585b5c8b20b7cecf33` |
| Commit SHA | Recorded in `BOT2-HEAD-NECK-HANDOFF.md` and the Bot2 final report after this change set is committed |
| Required Bot2 targets | 113 (`workers.bot2.targetIds`) |
| Accepted geometry targets | 34 |
| Explicitly unresolved targets | 79 |
| Runtime bundle | `public/assets/anatomy/muscular/head-neck-batch-1.glb` |
| Manifest | `public/assets/anatomy/muscular/head-neck-batch-1.manifest.json` |
| GLB bytes | `5979652` |
| GLB SHA-256 | `b98600e87e62755edbadab41ca1b805cfc6aff8d97ecb29f3c198c8388ac5c4c` |
| Triangles | `82712` |
| Mesh nodes | `34` independently selectable meshes |
| Readiness | `geometry-candidate-batch-1` |

Changed files in this contribution:

- `scripts/build-head-neck-assets.mjs`
- `scripts/head-neck-subdivision-bundles.mjs`
- `public/assets/anatomy/muscular/head-neck-batch-1.glb`
- `public/assets/anatomy/muscular/head-neck-batch-1.manifest.json`
- `docs/assets/HEAD-NECK-ASSET-BATCHES.md`
- `tests/head-neck-asset-batches.spec.ts`

No canonical manifest, runtime component, curriculum data, dependency, `node_modules` file,
other worker's file, or authoritative/ Bot10 branch was edited. No push, merge, reset, clean,
stash, or destructive Git operation was performed.

## Source pin, license, and alignment

- Source: Z-Anatomy `MuscularSystem100.fbx` (PC-Version).
- URL: <https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx>
- Bytes: `37343180`.
- SHA-256: `4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279`.
- License: CC BY-SA 4.0 (<https://creativecommons.org/licenses/by-sa/4.0/>).
- License file: `UPSTREAM-LICENSE.txt`, SHA-256 `af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693`.
- Credit: Z-Anatomy by Lluís Vinent Juanico and contributors, CC BY-SA 4.0; upstream also
  requires attribution to BodyParts3D — The Database Center for Life Science — CC-BY-SA 2.1
  Japan. The full credit string is preserved in the batch manifest.
- Alignment method: `uniform-center-scale from full FBX mesh bounds to BodyParts3D skeleton bounds`.
- Scale: `0.02413549976446772`.
- Source center: `[0.000007152557373046875, 85.7012287297915, 0.3159635364348432]`.
- Target center: `[0, -0.0001125335693359375, 0.0000479966402053833]`.
- Alignment is baked into exported vertex positions. Each mesh is exported separately with a
  viewer-neutral material and an independently addressable GLB node.
- No synthetic mesh, mirrored substitute, arbitrary partition, aggregated parent mesh, or
  runtime implementation is present.

## Accepted IDs and exact source nodes

Every accepted ID maps to one exact, independently selectable pinned source mesh. `colli` →
`cervicis` rows are documented terminology aliases, not invented identities. The unsuffixed
left `Iliocostalis_colli_muscle` node is retained verbatim; aligned centroid/X checks identify
it as the left instance.

| structureId | sourceMeshId node name | exact sourceNodePath | triangles | classification |
|---|---|---|---:|---|
| `anatomy:muscle:rectus-capitis-posterior-major:left` | `Rectus_posterior_major_capitis_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg/Rectus_posterior_major_capitis_musclel` | 788 | exact-name |
| `anatomy:muscle:rectus-capitis-posterior-major:right` | `Rectus_posterior_major_capitis_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg/Rectus_posterior_major_capitis_muscler` | 788 | exact-name |
| `anatomy:muscle:rectus-capitis-posterior-minor:left` | `Rectus_posterior_minor_capitis_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg/Rectus_posterior_minor_capitis_musclel` | 432 | exact-name |
| `anatomy:muscle:rectus-capitis-posterior-minor:right` | `Rectus_posterior_minor_capitis_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg/Rectus_posterior_minor_capitis_muscler` | 432 | exact-name |
| `anatomy:muscle:obliquus-capitis-superior:left` | `Obliquus_superior_capitis_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg/Obliquus_superior_capitis_musclel` | 654 | exact-name |
| `anatomy:muscle:obliquus-capitis-superior:right` | `Obliquus_superior_capitis_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg/Obliquus_superior_capitis_muscler` | 654 | exact-name |
| `anatomy:muscle:obliquus-capitis-inferior:left` | `Obliquus_inferior_capitis_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg/Obliquus_inferior_capitis_musclel` | 540 | exact-name |
| `anatomy:muscle:obliquus-capitis-inferior:right` | `Obliquus_inferior_capitis_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Suboccipital_musclesg/Obliquus_inferior_capitis_muscler` | 540 | exact-name |
| `anatomy:muscle:rectus-capitis-anterior:left` | `Rectus_anterior_capitis_musclel` | `Cervical_part_of_muscular_systemg/Muscles_of_neckg/Rectus_anterior_capitis_musclel` | 396 | exact-name |
| `anatomy:muscle:rectus-capitis-anterior:right` | `Rectus_anterior_capitis_muscler` | `Cervical_part_of_muscular_systemg/Muscles_of_neckg/Rectus_anterior_capitis_muscler` | 396 | exact-name |
| `anatomy:muscle:rectus-capitis-lateralis:left` | `Rectus_lateralis_capitis_musclel` | `Cervical_part_of_muscular_systemg/Muscles_of_neckg/Rectus_lateralis_capitis_musclel` | 360 | exact-name |
| `anatomy:muscle:rectus-capitis-lateralis:right` | `Rectus_lateralis_capitis_muscler` | `Cervical_part_of_muscular_systemg/Muscles_of_neckg/Rectus_lateralis_capitis_muscler` | 360 | exact-name |
| `anatomy:muscle:splenius-capitis:left` | `Splenius_capitis_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Spinotransversales_musclesg/Splenius_musclesg/Splenius_capitis_musclel` | 5262 | exact-name |
| `anatomy:muscle:splenius-capitis:right` | `Splenius_capitis_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Spinotransversales_musclesg/Splenius_musclesg/Splenius_capitis_muscler` | 5262 | exact-name |
| `anatomy:muscle:splenius-cervicis:left` | `Splenius_colli_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Spinotransversales_musclesg/Splenius_musclesg/Splenius_colli_musclel` | 4314 | terminology-alias |
| `anatomy:muscle:splenius-cervicis:right` | `Splenius_colli_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Spinotransversales_musclesg/Splenius_musclesg/Splenius_colli_muscler` | 4314 | terminology-alias |
| `anatomy:muscle:iliocostalis-cervicis:left` | `Iliocostalis_colli_muscle` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Iliocostalis_musclesg/Iliocostalis_colli_muscle` | 2050 | terminology-alias |
| `anatomy:muscle:iliocostalis-cervicis:right` | `Iliocostalis_colli_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Iliocostalis_musclesg/Iliocostalis_colli_muscler` | 2050 | terminology-alias |
| `anatomy:muscle:longissimus-cervicis:left` | `Longissimus_colli_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Longissimus_musclesg/Longissimus_colli_musclel` | 1826 | terminology-alias |
| `anatomy:muscle:longissimus-cervicis:right` | `Longissimus_colli_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Longissimus_musclesg/Longissimus_colli_muscler` | 1826 | terminology-alias |
| `anatomy:muscle:spinalis-capitis:left` | `Spinalis_capitis_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Spinalis_musclesg/Spinalis_capitis_musclel` | 2560 | exact-name |
| `anatomy:muscle:spinalis-capitis:right` | `Spinalis_capitis_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Spinalis_musclesg/Spinalis_capitis_muscler` | 2560 | exact-name |
| `anatomy:muscle:spinalis-cervicis:left` | `Spinalis_colli_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Spinalis_musclesg/Spinalis_colli_musclel` | 596 | terminology-alias |
| `anatomy:muscle:spinalis-cervicis:right` | `Spinalis_colli_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Erector_spinaeg/Spinalis_musclesg/Spinalis_colli_muscler` | 596 | terminology-alias |
| `anatomy:muscle:semispinalis-cervicis:left` | `Semispinalis_colli_musclel` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Transversospinal_musclesg/Semispinalis_musclesg/Semispinalis_colli_musclel` | 2584 | terminology-alias |
| `anatomy:muscle:semispinalis-cervicis:right` | `Semispinalis_colli_muscler` | `Dorsal_part_of_muscular_systemg/Epaxial_musclesg/Transversospinal_musclesg/Semispinalis_musclesg/Semispinalis_colli_muscler` | 2584 | terminology-alias |
| `anatomy:muscle:depressor-septi-nasi:left` | `Depressor_septi_nasil` | `Cranial_part_of_muscular_systemg/Muscles_of_headg/Superficial_muscles_of_headg/Facial_musclesg/Depressor_septi_nasil` | 276 | exact-name |
| `anatomy:muscle:depressor-septi-nasi:right` | `Depressor_septi_nasir` | `Cranial_part_of_muscular_systemg/Muscles_of_headg/Superficial_muscles_of_headg/Facial_musclesg/Depressor_septi_nasir` | 276 | exact-name |
| `anatomy:muscle:palatopharyngeus:left` | `Palatopharyngeus_musclel` | `Cranial_part_of_muscular_systemg/Muscles_of_headg/Muscles_of_soft_palateg/Palatopharyngeus_musclel` | 15282 | exact-name |
| `anatomy:muscle:palatopharyngeus:right` | `Palatopharyngeus_muscler` | `Cranial_part_of_muscular_systemg/Muscles_of_headg/Muscles_of_soft_palateg/Palatopharyngeus_muscler` | 15282 | exact-name |
| `anatomy:muscle:posterior-cricoarytenoid:left` | `Posterior_crico-arytenoid_musclel` | `Cervical_part_of_muscular_systemg/Muscles_of_neckg/Laryngeal_musclesg/Posterior_crico-arytenoid_musclel` | 1812 | exact-name |
| `anatomy:muscle:posterior-cricoarytenoid:right` | `Posterior_crico-arytenoid_muscler` | `Cervical_part_of_muscular_systemg/Muscles_of_neckg/Laryngeal_musclesg/Posterior_crico-arytenoid_muscler` | 1812 | exact-name |
| `anatomy:muscle:lateral-cricoarytenoid:left` | `Lateral_crico-arytenoid_musclel` | `Cervical_part_of_muscular_systemg/Muscles_of_neckg/Laryngeal_musclesg/Lateral_crico-arytenoid_musclel` | 1624 | exact-name |
| `anatomy:muscle:lateral-cricoarytenoid:right` | `Lateral_crico-arytenoid_muscler` | `Cervical_part_of_muscular_systemg/Muscles_of_neckg/Laryngeal_musclesg/Lateral_crico-arytenoid_muscler` | 1624 | exact-name |

Per-mesh `assetId`, `sourceMeshId`, `nodePath`, `url`, `sha256`, `licenseId`, `laterality`,
`alignmentMethod`, source-geometry hash, runtime-geometry hash, and bounds are recorded in
`head-neck-batch-1.manifest.json`.

## Explicitly unresolved geometry (79 IDs)

These IDs remain missing from this batch. They are recorded verbatim, not silently aliased,
duplicated, or fabricated.

### `composite-parts-require-owner-approval` (6)

- `anatomy:muscle:occipitofrontalis:left`
- `anatomy:muscle:occipitofrontalis:right`
- `anatomy:muscle:cricothyroid:left`
- `anatomy:muscle:cricothyroid:right`
- `anatomy:muscle:thyroarytenoid:left`
- `anatomy:muscle:thyroarytenoid:right`

The source exposes named parts or word-order variants, not a single independently selectable
identity for each canonical target. Owner anatomy approval is required before promotion.

### `synonym-source-requires-owner-approval` (2)

- `anatomy:muscle:levator-labii-superioris-alaeque-nasi:left`
- `anatomy:muscle:levator-labii-superioris-alaeque-nasi:right`

Only a differently named source node is available; a synonym match is not silently treated
as an identity.

### `partial-named-part-only` (2)

- `anatomy:muscle:oblique-arytenoid:left`
- `anatomy:muscle:oblique-arytenoid:right`

The pinned FBX exposes only the ary-epiglottic part, not the whole muscle.

### `single-midline-source-cannot-satisfy-bilateral-ids` (2)

- `anatomy:muscle:transverse-arytenoid:left`
- `anatomy:muscle:transverse-arytenoid:right`

The source has one unsuffixed midline mesh. It is not mirrored or duplicated into bilateral
identities.

### `whole-muscle-node-only-no-source-backed-head` (8)

- `anatomy:muscle:medial-pterygoid:deep:left`
- `anatomy:muscle:medial-pterygoid:deep:right`
- `anatomy:muscle:medial-pterygoid:superficial:left`
- `anatomy:muscle:medial-pterygoid:superficial:right`
- `anatomy:muscle:sternocleidomastoid:sternal:left`
- `anatomy:muscle:sternocleidomastoid:sternal:right`
- `anatomy:muscle:sternocleidomastoid:clavicular:left`
- `anatomy:muscle:sternocleidomastoid:clavicular:right`

Only whole-muscle nodes exist; assigning them to named heads would be an arbitrary partition.

### `no-acceptable-independent-source-node` (59)

- `anatomy:muscle:styloglossus:left`
- `anatomy:muscle:styloglossus:right`
- `anatomy:muscle:palatoglossus:left`
- `anatomy:muscle:palatoglossus:right`
- `anatomy:muscle:semispinalis-capitis:left`
- `anatomy:muscle:semispinalis-capitis:right`
- `anatomy:muscle:scalenus-minimus:left`
- `anatomy:muscle:scalenus-minimus:right`
- `anatomy:muscle:levator-glandulae-thyroideae:unpaired`
- `anatomy:muscle:auricularis-anterior:left`
- `anatomy:muscle:auricularis-anterior:right`
- `anatomy:muscle:auricularis-superior:left`
- `anatomy:muscle:auricularis-superior:right`
- `anatomy:muscle:auricularis-posterior:left`
- `anatomy:muscle:auricularis-posterior:right`
- `anatomy:muscle:helicis-major:left`
- `anatomy:muscle:helicis-major:right`
- `anatomy:muscle:helicis-minor:left`
- `anatomy:muscle:helicis-minor:right`
- `anatomy:muscle:tragicus:left`
- `anatomy:muscle:tragicus:right`
- `anatomy:muscle:muscle-of-terminal-notch-of-auricle:left`
- `anatomy:muscle:muscle-of-terminal-notch-of-auricle:right`
- `anatomy:muscle:pyramidal-muscle-of-auricle:left`
- `anatomy:muscle:pyramidal-muscle-of-auricle:right`
- `anatomy:muscle:antitragicus:left`
- `anatomy:muscle:antitragicus:right`
- `anatomy:muscle:transverse-muscle-of-auricle:left`
- `anatomy:muscle:transverse-muscle-of-auricle:right`
- `anatomy:muscle:oblique-muscle-of-auricle:left`
- `anatomy:muscle:oblique-muscle-of-auricle:right`
- `anatomy:muscle:tensor-tympani:left`
- `anatomy:muscle:tensor-tympani:right`
- `anatomy:muscle:stapedius:left`
- `anatomy:muscle:stapedius:right`
- `anatomy:muscle:depressor-supercilii:left`
- `anatomy:muscle:depressor-supercilii:right`
- `anatomy:muscle:transversus-menti:left`
- `anatomy:muscle:transversus-menti:right`
- `anatomy:muscle:superior-longitudinal-muscle-of-tongue:left`
- `anatomy:muscle:superior-longitudinal-muscle-of-tongue:right`
- `anatomy:muscle:inferior-longitudinal-muscle-of-tongue:left`
- `anatomy:muscle:inferior-longitudinal-muscle-of-tongue:right`
- `anatomy:muscle:transverse-muscle-of-tongue:left`
- `anatomy:muscle:transverse-muscle-of-tongue:right`
- `anatomy:muscle:vertical-muscle-of-tongue:left`
- `anatomy:muscle:vertical-muscle-of-tongue:right`
- `anatomy:muscle:levator-veli-palatini:left`
- `anatomy:muscle:levator-veli-palatini:right`
- `anatomy:muscle:tensor-veli-palatini:left`
- `anatomy:muscle:tensor-veli-palatini:right`
- `anatomy:muscle:uvular-muscle:left`
- `anatomy:muscle:uvular-muscle:right`
- `anatomy:muscle:salpingopharyngeus:left`
- `anatomy:muscle:salpingopharyngeus:right`
- `anatomy:muscle:ceratocricoid:left`
- `anatomy:muscle:ceratocricoid:right`
- `anatomy:muscle:transversus-nuchae:left`
- `anatomy:muscle:transversus-nuchae:right`

Absence from the pinned FBX is not global unavailability; an external licensed source review
is still required before any of these can be marked infeasible.

## Relationship to earlier candidate packs

Earlier work on this branch produced `m3-head-neck-batch1.glb` (22 identities) and
`suboccipital-posterior-neck.glb` (14 identities). This batch covers the union of those 34
identities with stricter provenance fields and a single scoped asset. The manifest records
the exact overlap under `validation.priorCandidatePackOverlap`:

- `m3-head-neck-batch1`: 22 overlapping IDs.
- `suboccipital-posterior-neck`: 14 overlapping IDs.

This is a candidate-pack consolidation for Bot10 review. It does not register a second
runtime record, modify the canonical manifest, or remove/alter either earlier pack. Bot10
must choose one source of truth when integrating.

## Review evidence pins

The build records byte counts and SHA-256 values for the exact files reviewed:

| Evidence | File | Bytes | SHA-256 |
|---|---|---:|---|
| Exact ID list | `head-neck-assignments.json` | 69476 | `3aa45713a463a8d113d5e76b9816388e17873af05ffed544a3ca379d1ac749c1` |
| Candidate evidence | `head-neck-current-candidate-evidence.json` | 121257 | `78a77b76e40f61c25c9ce13ea31286eb26c199e2ac6430233a8de80b44a45194` |
| Coverage inventory | `docs/m3/inventory/head-neck-coverage.json` | 277648 | `2d042cb8004e065134dfc576c4b19e8657d9ac2b8dadce912c3eb35733aa4eb8` |
| Pinned FBX inventory | `scripts/zanatomy-fbx-inventory.json` | 688562 | `43afce5d5ffee7f220e3ffecf139c5713412741410577157055a9738f029bc1d` |
| Kilo availability | `docs/m3/inventory/head-neck-geometry-availability.json` | 40502 | `c3d0efa12f3e08de1b0e86a26fec030bce3ec7177839290252eb9a20a1cdea79` |
| Bot7 posterior cervical manifest | `posterior-cervical-muscles.manifest.json` | 11848 | `ee073be7ff103799de165ec07035d0b571e56ef36fb162b81bcd1effbf3eab40` |
| Bot8 handoff | `BOT8-HEAD-NECK-GEOMETRY-HANDOFF.md` | 5212 | `eaae5c2539bccb9222e47c388caa36b5c4ff5b9d681382523b571c567f7c8340` |
| Bot8 deep head/neck manifest | `deep-head-neck.manifest.json` | 13367 | `2e2e773f1eef70f6fd41f53a778859571ea982550b0f2d9194a79d32ffd343b0` |
| Prior Bot2 batch pack | `m3-head-neck-batch1.manifest.json` | recorded in manifest evidence | recorded in manifest evidence |
| Prior suboccipital pack | `suboccipital-posterior-neck.manifest.json` | recorded in manifest evidence | recorded in manifest evidence |

## Build and validation

Offline build only; no browser, server, port, or Playwright browser run was used for geometry:

```bash
M3_HEAD_NECK_SOURCE_FBX=/path/to/MuscularSystem100.fbx node scripts/build-head-neck-assets.mjs
```

Checks and results:

| Command | Result |
|---|---|
| `node scripts/build-head-neck-assets.mjs` | PASS — wrote 34 meshes, 82712 triangles, GLB SHA-256 `b98600e87e62755edbadab41ca1b805cfc6aff8d97ecb29f3c198c8388ac5c4c` |
| `npm run validate:muscular-assets` | PASS — canonical muscular bundles unaffected; 26/26 parent IDs and all declared subdivision bundles valid |
| `npm run typecheck` | PASS — no TypeScript errors |
| `npx playwright test --config=<offline config> head-neck-asset-batches.spec.ts` | PASS — 5 tests, 0 failures, no browser/port/webServer |

The scoped asset test was run with a temporary config that sets `testDir` to this worktree's
`tests` directory, one worker, no `webServer`, and no browser project. It validates ID
coverage, exact provenance fields, pinned source paths, shipped GLB mesh selection, and zero
overlap with accepted M2 parent source nodes.

## Boundaries

- No educational facts are claimed by this geometry batch; authoritative anatomy verification
  remains a separate gate.
- `colli`/`cervicis` aliases, the unsuffixed left iliocostalis node, and laterality checks need
  reviewer acknowledgement before runtime registration.
- Missing geometry remains explicit. No external licensed dataset was added in this batch.
- No runtime integration, lesson registration, coverage increase, merge, or push is claimed.
