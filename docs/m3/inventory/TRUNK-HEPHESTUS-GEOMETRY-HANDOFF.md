**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

# Thorax/back/abdomen geometry evidence handoff

Status: **geometry-source evidence only**. No candidate, runtime, coverage, lesson, answer-key or branch state was changed. No browser workload was used.

## 1. Worktree and preservation

- Worktree: `research-inputs/worktrees/m3-hn-bot1-facial`
- Branch: `bot1/facial-anatomy-continuation`
- HEAD before evidence files: `d763e4110fe52418e346c73a804bae6b5ba76ee7`
- Adopted basis preserved: **240 / 176 / 64 / runtimeOutsideBasis: 0**.
- Head/neck eight-node work remains closed; no `ta2-2056`, `ta2-2057`, `ta2-2161` or `ta2-2163` node was reopened.

## 2. Source and registration

- Dataset: Z-Anatomy MuscularSystem100 (PC-Version)
- Source SHA-256: `4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279` (37343180 bytes)
- Local FBX verification: `4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279` (match: true)
- License: CC-BY-SA-4.0; license file SHA-256 `af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693` (local match: true)
- Accepted alignment: scale `0.02413549976446772`; source center `[0.000007152557373046875,85.7012287297915,0.3159635364348432]`; target center `[0,-0.0001125335693359375,0.0000479966402053833]`; baked into vertex positions.
- Identity authority: `research-inputs/worktrees/m3-bot1-inventory/docs/integration/M3-BOT1-ANATOMICAL-REFERENCE-INVENTORY.md` SHA-256 `89a4de6588b81feaf50d541eca14ec70d36ded78f1050462cbba91cabff7fadf`.

## 3. Readiness summary

- `geometry-ready-for-extraction`: 17
- `identity-granularity-required`: 6
- `identity-laterality-required`: 1
- `runtime-integrated`: 8
- `source-gap`: 1

### Ready for exact extraction

| Proposed identity | Name | FMA | Laterality | Z-Anatomy nodes | Note |
| --- | --- | --- | --- | --- | --- |
| `anatomy:muscle:internal-oblique:left, anatomy:muscle:internal-oblique:right` | Internal oblique | `fma13891` | bilateral | Internal_abdominal_oblique_musclel (28869 tri) + Internal_abdominal_oblique_muscler (28869 tri) | Exact left/right FBX meshes exist and are independently selectable. |
| `anatomy:muscle:transversus-abdominis:left, anatomy:muscle:transversus-abdominis:right` | Transversus abdominis | `fma15570` | bilateral | Transversus_abdominis_musclel (34328 tri) + Transversus_abdominis_muscler (34328 tri) | Exact left/right FBX meshes exist and are independently selectable. |
| `anatomy:muscle:quadratus-lumborum:left, anatomy:muscle:quadratus-lumborum:right` | Quadratus lumborum | `fma15569` | bilateral | Quadratus_lumborum_musclel (2832 tri) + Quadratus_lumborum_muscler (2832 tri) | Exact left/right FBX meshes exist and are independently selectable. |
| `anatomy:muscle:psoas-major:left, anatomy:muscle:psoas-major:right` | Psoas major | `fma18060` | bilateral | Psoas_majorl (5474 tri) + Psoas_majorr (5474 tri) | Iliopsoas grouping member; exact left/right FBX meshes are independently selectable. Keep iliacus separate. |
| `anatomy:muscle:iliacus:left, anatomy:muscle:iliacus:right` | Iliacus | `fma22310` | bilateral | Iliacus_musclel (4354 tri) + Iliacus_muscler (4354 tri) | Iliopsoas grouping member; exact left/right FBX meshes are independently selectable. Keep psoas major separate. |
| `anatomy:muscle:pectoralis-minor:left, anatomy:muscle:pectoralis-minor:right` | Pectoralis minor | `fma13109` | bilateral | Pectoralis_minor_musclel (4142 tri) + Pectoralis_minor_muscler (4142 tri) | Exact left/right FBX meshes exist and are independently selectable. |
| `anatomy:muscle:subclavius:left, anatomy:muscle:subclavius:right` | Subclavius | `fma13410` | bilateral | Subclavius_musclel (794 tri) + Subclavius_muscler (794 tri) | Exact left/right FBX meshes exist and are independently selectable. |
| `anatomy:muscle:rhomboid-major:left, anatomy:muscle:rhomboid-major:right` | Rhomboid major | `fma13379` | bilateral | Rhomboid_major_musclel (4800 tri) + Rhomboid_major_muscler (4800 tri) | Exact left/right FBX meshes exist and are independently selectable. |
| `anatomy:muscle:rhomboid-minor:left, anatomy:muscle:rhomboid-minor:right` | Rhomboid minor | `fma13380` | bilateral | Rhomboid_minor_musclel (1494 tri) + Rhomboid_minor_muscler (1494 tri) | Exact left/right FBX meshes exist and are independently selectable. |
| `anatomy:muscle:serratus-posterior-superior:left, anatomy:muscle:serratus-posterior-superior:right` | Serratus posterior superior | `not established` | bilateral | Serratus_posterior_superior_musclel (5518 tri) + Serratus_posterior_superior_muscler (5518 tri) | Exact left/right FBX meshes exist. FMA identifier not established by the pinned Bot1 reference inventory; do not invent one in runtime. |
| `anatomy:muscle:serratus-posterior-inferior:left, anatomy:muscle:serratus-posterior-inferior:right` | Serratus posterior inferior | `not established` | bilateral | Serratus_posterior_inferior_musclel (8958 tri) + Serratus_posterior_inferior_muscler (8958 tri) | Exact left/right FBX meshes exist. FMA identifier not established by the pinned Bot1 reference inventory; do not invent one in runtime. |
| `anatomy:muscle:iliocostalis-thoracis:left, anatomy:muscle:iliocostalis-thoracis:right` | Iliocostalis thoracis | `fma22703` | bilateral | Iliocostalis_thoracis_musclel (5772 tri) + Iliocostalis_thoracis_muscler (5772 tri) | Regional erector spinae column; exact left/right authored meshes. |
| `anatomy:muscle:iliocostalis-lumborum:left, anatomy:muscle:iliocostalis-lumborum:right` | Iliocostalis lumborum | `fma22702` | bilateral | Iliocostalis_lumborum_musclel (10038 tri) + Iliocostalis_lumborum_muscler (10038 tri) | Regional erector spinae column; exact left/right authored meshes. |
| `anatomy:muscle:longissimus-thoracis:left, anatomy:muscle:longissimus-thoracis:right` | Longissimus thoracis | `fma22709` | bilateral | Longissimus_thoracis_musclel (9652 tri) + Longissimus_thoracis_muscler (9652 tri) | Regional erector spinae column; exact left/right authored meshes. |
| `anatomy:muscle:spinalis-thoracis:left, anatomy:muscle:spinalis-thoracis:right` | Spinalis thoracis | `fma22765` | bilateral | Spinalis_thoracis_musclel (5532 tri) + Spinalis_thoracis_muscler (5532 tri) | Regional erector spinae column; exact left/right authored meshes. |
| `anatomy:muscle:semispinalis-thoracis:left, anatomy:muscle:semispinalis-thoracis:right` | Semispinalis thoracis | `fma22828` | bilateral | Semispinalis_thoracis_musclel (4972 tri) + Semispinalis_thoracis_muscler (4972 tri) | Exact left/right authored transversospinales meshes. |
| `anatomy:muscle:multifidus:left, anatomy:muscle:multifidus:right` | Multifidus | `fma22827` | bilateral-whole-muscle | Multifidus_thoracis_musclel (3902 tri) + Multifidus_lumborum_musclel (2820 tri) + Multifidus_thoracis_muscler (3902 tri) + Multifidus_lumborum_muscler (2820 tri) | Whole-muscle identity requires both authored regional nodes per side. Do not promote thoracis or lumborum alone as the whole. |

### Runtime-integrated; do not re-extract

| Proposed identity | Name | FMA | Laterality | Z-Anatomy nodes | Note |
| --- | --- | --- | --- | --- | --- |
| `anatomy:muscle:rectus-abdominis:left, anatomy:muscle:rectus-abdominis:right` | Rectus abdominis | `fma9628` | bilateral | Rectus_abdominis_musclel (20604 tri) + Rectus_abdominis_muscler (20604 tri) | Already runtime-integrated. Tendinous intersections remain non-muscular exclusions. |
| `anatomy:muscle:external-oblique:left, anatomy:muscle:external-oblique:right` | External oblique | `fma13335` | bilateral | External_abdominal_oblique_musclel (29622 tri) + External_abdominal_oblique_muscler (29622 tri) | Already runtime-integrated. Aponeurosis and inguinal ligament remain excluded. |
| `anatomy:muscle:diaphragm:unpaired` | Diaphragm | `fma13295` | unpaired | Diaphragm (38868 tri) | Already runtime-integrated from accepted breathing-muscles manifest. Parts and central tendon are not separate whole-muscle identities. |
| `anatomy:muscle:transversus-thoracis:left, anatomy:muscle:transversus-thoracis:right` | Transversus thoracis | `not established` | bilateral | Transversus_thoracis_musclel (1670 tri) + Transversus_thoracis_muscler (1670 tri) | Already runtime-integrated from accepted deep-chest-wall manifest. FMA identifier was not established by the Bot1 reference inventory; do not renumber the accepted IDs. |
| `anatomy:muscle:serratus-anterior:left, anatomy:muscle:serratus-anterior:right` | Serratus anterior | `fma13397` | bilateral | Serratus_anterior_musclel (25240 tri) + Serratus_anterior_muscler (25240 tri) | Already runtime-integrated. Superior/intermediate/inferior fiber regions remain descriptive, not selectable heads. |
| `anatomy:muscle:trapezius:left, anatomy:muscle:trapezius:right, anatomy:muscle:trapezius:descending:left, anatomy:muscle:trapezius:descending:right, anatomy:muscle:trapezius:transverse:left, anatomy:muscle:trapezius:transverse:right, anatomy:muscle:trapezius:ascending:left, anatomy:muscle:trapezius:ascending:right` | Trapezius | `fma9626` | bilateral-with-recognized-parts | Descending_part_of_trapezius_musclel (6760 tri) + Transverse_part_of_trapezius_musclel (2992 tri) + Ascending_part_of_trapezius_musclel (4596 tri) + Descending_part_of_trapezius_muscler (6760 tri) + Transverse_part_of_trapezius_muscler (2992 tri) + Ascending_part_of_trapezius_muscler (4596 tri) | Already runtime-integrated as whole plus recognized selectable parts. Part nodes are authored subdivisions, not arbitrary partitions. |
| `anatomy:muscle:latissimus-dorsi:left, anatomy:muscle:latissimus-dorsi:right` | Latissimus dorsi | `fma13357` | bilateral | Latissimus_dorsi_musclel (21580 tri) + Latissimus_dorsi_muscler (21580 tri) | Already runtime-integrated. Fiber regions are descriptive only. |
| `anatomy:muscle:levator-scapulae:left, anatomy:muscle:levator-scapulae:right` | Levator scapulae | `fma32519` | bilateral | Levator_scapulael (3082 tri) + Levator_scapulaer (3082 tri) | Already runtime-integrated in the head/neck asset set. |

### Held: identity granularity or laterality decision required

| Proposed identity | Name | FMA | Laterality | Z-Anatomy nodes | Note |
| --- | --- | --- | --- | --- | --- |
| `anatomy:muscle:pyramidalis:left, anatomy:muscle:pyramidalis:right, anatomy:muscle:pyramidalis:unpaired` | Pyramidalis | `fma15568` | variable-bilateral-unpaired-conflict | Pyramidalis_musclel (1112 tri) + Pyramidalis_muscler (1112 tri) | Bot1 reference records bilateral/variable; M3-IDENTITY-INVENTORY records unpaired. Z-Anatomy supplies separate left/right nodes. Do not merge or mirror until CYBERPSYCO/Bot1.2 and AXIOM resolve laterality. |
| `anatomy:muscle:external-intercostal:left, anatomy:muscle:external-intercostal:right` | External intercostal muscle | `fma9756` | segmental-bilateral-grouping | External_intercostal_musclesl (41409 tri) + External_intercostal_musclesr (41409 tri) | Z-Anatomy supplies one whole-layer mesh per side, not independently labelled rib-space muscles. Extract only after AXIOM confirms unnumbered group identities; numbered spaces require a separate granularity decision and independently labelled source. |
| `anatomy:muscle:internal-intercostal:left, anatomy:muscle:internal-intercostal:right` | Internal intercostal muscle | `fma9757` | segmental-bilateral-grouping | Internal_intercostal_musclesl (40184 tri) + Internal_intercostal_musclesr (40184 tri) | Whole-layer side mesh only. No rib-space partition is authorized. |
| `anatomy:muscle:innermost-intercostal:left, anatomy:muscle:innermost-intercostal:right` | Innermost intercostal muscle | `fma9758` | segmental-bilateral-grouping | Innermost_intercostal_musclesl (38254 tri) + Innermost_intercostal_musclesr (38254 tri) | Whole-layer side mesh only. No rib-space partition is authorized. |
| `anatomy:muscle:rotatores:left, anatomy:muscle:rotatores:right` | Rotatores | `not established` | segmental-grouping | Rotatoresl (6518 tri) + Rotatoresr (6518 tri) | Whole-side authored grouping mesh. Numbered rotatores identities require a separate granularity policy and independently labelled source. |
| `anatomy:muscle:interspinales:left, anatomy:muscle:interspinales:right` | Interspinales | `not established` | segmental-grouping | Interspinales_thoracis_musclesl (198 tri) + Interspinales_lumborum_musclesl (562 tri) + Interspinales_thoracis_musclesr (198 tri) + Interspinales_lumborum_musclesr (562 tri) | Thoracic and lumbar whole-group nodes exist; cervical nodes are outside this trunk pass. No numbered spinal-level identities are authorized. |
| `anatomy:muscle:intertransversarii:left, anatomy:muscle:intertransversarii:right` | Intertransversarii | `fma22848` | segmental-grouping | Dorsal_parts_of_lateral_intertransversarii_lumborum_musclesl (720 tri) + Ventral_parts_of_lateral_intertransversarii_lumborum_musclesl (996 tri) + Dorsal_parts_of_lateral_intertransversarii_lumborum_musclesr (720 tri) + Ventral_parts_of_lateral_intertransversarii_lumborum_musclesr (996 tri) | Only dorsal/ventral lumbar grouping nodes were found. Do not treat them as complete thoracic/cervical intertransversarii or split them into segmental identities. |

### Source gap

| Proposed identity | Name | FMA | Laterality | Z-Anatomy nodes | Note |
| --- | --- | --- | --- | --- | --- |
| `anatomy:muscle:subcostal:left, anatomy:muscle:subcostal:right` | Subcostal muscle | `not established` | bilateral-segmental-grouping | none | No independently labelled subcostal mesh found in MuscularSystem100.fbx; do not substitute intercostal or transversus thoracis geometry. |

## 4. HEPHESTUS extraction contract

- Export only the exact named Z-Anatomy mesh nodes listed for each identity.
- Preserve laterality from the node suffix and source hierarchy; never mirror a left node into a right identity.
- Bake the accepted registration (scale 0.02413549976446772 and centers from sourceGeometry.alignment) into vertex positions.
- Assign viewer-neutral material and record source hashes, node paths, triangle counts and world bounds.
- Verify isolated selection for every exported node before any integration request.
- Do not use parent meshes, metadata, figures, synthetic geometry, arbitrary partitions or runtime stubs.
- Do not increase playable counts or coverage from this evidence handoff.

No parent substitution, mirroring, arbitrary rib-level or segment-level partition, synthetic geometry, paid source or runtime stub is authorized. Accepted existing bundles are evidence for reuse only: `deep-chest-wall.manifest.json` runtime `e560ceebdf4e4c7716e8a569ef7cd24df600282fd56fa32ac0b63ea3a7a53bce`; `breathing-muscles.manifest.json` runtime `a571a84267354daba4a339246aa88484217a1fde326778d9fd0526b3631063ad`; `pectoralis-parts.manifest.json` runtime `a98c563a8c62df3dda15fdce30ac481b5409dc5748c01a62b0771515a298b463`.

## 5. Coordination

- **AXIOM:** Confirm region/lesson order; decide whether intercostal, rotatores, interspinales and intertransversarii remain unnumbered group identities before geometry extraction. Do not edit coverage.
- **SOVERIGNSPUNISHMENT:** Stage only independently reviewed, licensed bundles after HEPHESTUS extraction and SIX-SIDED-PRISM placement/selection review; preserve 240/176/64.
- **SIX-SIDED-PRISM:** For each exported node, verify side, attachment landmarks and isolated selection against the accepted skeleton registration.
- **CYBERPSYCO Bot1.2:** Resolve pyramidalis laterality and any unresolved FMA identifiers before runtime identity creation; revisit subcostal only with a genuinely labelled independent source.

Glory to AN-ATOMIZED.
