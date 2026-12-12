# Head and neck geometry evidence index

Geometry-only research artifact. This is not an approved identity inventory, runtime manifest, or coverage claim.

- Coverage input: 220 required rows, 107 integrated, 113 incomplete IDs.
- Coverage file contains 242 entries; 135 are marked incomplete, of which 22 are outside the required denominator and require scope disposition.
- Pinned Z-Anatomy inventory: 686 meshes, SHA-256 43afce5d5ffee7f220e3ffecf139c5713412741410577157055a9738f029bc1d.
- FBX SHA-256: 4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279; 37,343,180 bytes; CC BY-SA 4.0.

## Readiness counts

These are the original source-discovery snapshot counts. Current deduplicated counts are in `head-neck-geometry-reconciliation.json`. Batches 3, 4 and 5 are geometry-only contributions with field-level sourced records; owner anatomy/registration disposition remains pending. Batch 3 was rebuilt after verification to use only the two occipitofrontalis bellies.

- requires-approval: 8
- blocked-source-search: 71
- batch-1-extractable: 22
- blocked-part-proxy: 2
- blocked-laterality: 2
- blocked-head-split: 8

## Batch 1: exact or acknowledged-alias source nodes

| Target ID | Target name | Side | Source node(s) | Classification | Confidence |
|---|---|---|---|---|---|
| `anatomy:muscle:splenius-capitis:left` | Splenius capitis | left | `Splenius_capitis_musclel` | exact-name | H |
| `anatomy:muscle:splenius-capitis:right` | Splenius capitis | right | `Splenius_capitis_muscler` | exact-name | H |
| `anatomy:muscle:splenius-cervicis:left` | Splenius cervicis | left | `Splenius_colli_musclel` | terminology-alias | M |
| `anatomy:muscle:splenius-cervicis:right` | Splenius cervicis | right | `Splenius_colli_muscler` | terminology-alias | M |
| `anatomy:muscle:depressor-septi-nasi:left` | Depressor septi nasi | left | `Depressor_septi_nasil` | exact-name | H |
| `anatomy:muscle:depressor-septi-nasi:right` | Depressor septi nasi | right | `Depressor_septi_nasir` | exact-name | H |
| `anatomy:muscle:palatopharyngeus:left` | Palatopharyngeus | left | `Palatopharyngeus_musclel` | exact-name | H |
| `anatomy:muscle:palatopharyngeus:right` | Palatopharyngeus | right | `Palatopharyngeus_muscler` | exact-name | H |
| `anatomy:muscle:posterior-cricoarytenoid:left` | Posterior cricoarytenoid | left | `Posterior_crico-arytenoid_musclel` | exact-name | H |
| `anatomy:muscle:posterior-cricoarytenoid:right` | Posterior cricoarytenoid | right | `Posterior_crico-arytenoid_muscler` | exact-name | H |
| `anatomy:muscle:lateral-cricoarytenoid:left` | Lateral cricoarytenoid | left | `Lateral_crico-arytenoid_musclel` | exact-name | H |
| `anatomy:muscle:lateral-cricoarytenoid:right` | Lateral cricoarytenoid | right | `Lateral_crico-arytenoid_muscler` | exact-name | H |
| `anatomy:muscle:iliocostalis-cervicis:left` | Iliocostalis cervicis | left | `Iliocostalis_colli_muscle` | terminology-alias | M |
| `anatomy:muscle:iliocostalis-cervicis:right` | Iliocostalis cervicis | right | `Iliocostalis_colli_muscler` | terminology-alias | M |
| `anatomy:muscle:longissimus-cervicis:left` | Longissimus cervicis | left | `Longissimus_colli_musclel` | terminology-alias | M |
| `anatomy:muscle:longissimus-cervicis:right` | Longissimus cervicis | right | `Longissimus_colli_muscler` | terminology-alias | M |
| `anatomy:muscle:spinalis-capitis:left` | Spinalis capitis | left | `Spinalis_capitis_musclel` | exact-name | H |
| `anatomy:muscle:spinalis-capitis:right` | Spinalis capitis | right | `Spinalis_capitis_muscler` | exact-name | H |
| `anatomy:muscle:spinalis-cervicis:left` | Spinalis cervicis | left | `Spinalis_colli_musclel` | terminology-alias | M |
| `anatomy:muscle:spinalis-cervicis:right` | Spinalis cervicis | right | `Spinalis_colli_muscler` | terminology-alias | M |
| `anatomy:muscle:semispinalis-cervicis:left` | Semispinalis cervicis | left | `Semispinalis_colli_musclel` | terminology-alias | M |
| `anatomy:muscle:semispinalis-cervicis:right` | Semispinalis cervicis | right | `Semispinalis_colli_muscler` | terminology-alias | M |

## Requires anatomy/owner approval before extraction

| Target ID | Source node(s) | Why |
|---|---|---|
| `anatomy:muscle:occipitofrontalis:left` | `Frontalis_musclel` + `Occipitalis_musclel` | Anatomy verification found the epicranial aponeurosis is an epicranius aponeurosis (TA2 2059), not a belly of occipitofrontalis (TA2 2055); Batch 3 was rebuilt from the two verified bellies only. Temporoparietalis remains excluded. Owner disposition and runtime registration still pending. |
| `anatomy:muscle:occipitofrontalis:right` | `Frontalis_muscler` + `Occipitalis_muscler` | Anatomy verification found the epicranial aponeurosis is an epicranius aponeurosis (TA2 2059), not a belly of occipitofrontalis (TA2 2055); Batch 3 was rebuilt from the two verified bellies only. Temporoparietalis remains excluded. Owner disposition and runtime registration still pending. |
| `anatomy:muscle:levator-labii-superioris-alaeque-nasi:left` | `Levator_nasolabialisl` | TA2 2082 / TA98 A04.1.03.032 verification confirms levator nasolabialis as a verified synonym of LLSAN (FMA:46802), not a literal label match. Batch 3 retains that alias in provenance; owner registration disposition remains pending. |
| `anatomy:muscle:levator-labii-superioris-alaeque-nasi:right` | `Levator_nasolabialisr` | TA2 2082 / TA98 A04.1.03.032 verification confirms levator nasolabialis as a verified synonym of LLSAN (FMA:46802), not a literal label match. Batch 3 retains that alias in provenance; owner registration disposition remains pending. |
| `anatomy:muscle:cricothyroid:left` | `Oblique_part_of_cricothyroid_musclel` + `Straight_part_of_cricothyroid_musclel` | Only named parts exist. A whole-target mesh would have to merge exact source parts; that requires anatomy review before extraction. |
| `anatomy:muscle:cricothyroid:right` | `Oblique_part_of_cricothyroid_muscler` + `Straight_part_of_cricothyroid_muscler` | Only named parts exist. A whole-target mesh would have to merge exact source parts; that requires anatomy review before extraction. |
| `anatomy:muscle:thyroarytenoid:left` | `External_part_of_thyro-arytenoid_musclel` + `Thyro-epiglottic_part_of_thyro-arytenoid_musclel` | Only named parts exist. A whole-target mesh would have to merge exact source parts; that requires anatomy review before extraction. |
| `anatomy:muscle:thyroarytenoid:right` | `External_part_of_thyro-arytenoid_muscler` + `Thyro-epiglottic_part_of_thyro-arytenoid_muscler` | Only named parts exist. A whole-target mesh would have to merge exact source parts; that requires anatomy review before extraction. |

## Blocked in the pinned source (initial snapshot)

Rows below describe the pinned Z-Anatomy FBX only. Later licensed external resolutions are listed in the Batch 4 and Batch 5 sections; absence from this FBX is not global unavailability.

| Target ID | Classification | Evidence |
|---|---|---|
| `anatomy:muscle:styloglossus:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:styloglossus:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:palatoglossus:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:palatoglossus:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:semispinalis-capitis:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:semispinalis-capitis:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:rectus-capitis-anterior:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:rectus-capitis-anterior:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:rectus-capitis-lateralis:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:rectus-capitis-lateralis:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:scalenus-minimus:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:scalenus-minimus:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:levator-glandulae-thyroideae:unpaired` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:rectus-capitis-posterior-major:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:rectus-capitis-posterior-major:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:rectus-capitis-posterior-minor:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:rectus-capitis-posterior-minor:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:obliquus-capitis-superior:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:obliquus-capitis-superior:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:obliquus-capitis-inferior:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:obliquus-capitis-inferior:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:auricularis-anterior:left` | licensed-external-batch-4 | Pinned Z-Anatomy FBX has only an empty extrinsic auricular group. Batch 4 uses separate licensed `ta2-2089.l` whole-muscle node; geometry/license validated, anatomy and runtime registration still pending owner review. |
| `anatomy:muscle:auricularis-anterior:right` | licensed-external-batch-4 | Pinned Z-Anatomy FBX has only an empty extrinsic auricular group. Batch 4 uses separate licensed `ta2-2089.r` whole-muscle node; geometry/license validated, anatomy and runtime registration still pending owner review. |
| `anatomy:muscle:auricularis-superior:left` | licensed-external-batch-4 | Pinned Z-Anatomy FBX has only an empty extrinsic auricular group. Batch 4 uses separate licensed `ta2-2090.l` whole-muscle node; geometry/license validated, anatomy and runtime registration still pending owner review. |
| `anatomy:muscle:auricularis-superior:right` | licensed-external-batch-4 | Pinned Z-Anatomy FBX has only an empty extrinsic auricular group. Batch 4 uses separate licensed `ta2-2090.r` whole-muscle node; geometry/license validated, anatomy and runtime registration still pending owner review. |
| `anatomy:muscle:auricularis-posterior:left` | licensed-external-batch-4 | Pinned Z-Anatomy FBX has only an empty extrinsic auricular group. Batch 4 uses separate licensed `ta2-2091.l` whole-muscle node; geometry/license validated, anatomy and runtime registration still pending owner review. |
| `anatomy:muscle:auricularis-posterior:right` | licensed-external-batch-4 | Pinned Z-Anatomy FBX has only an empty extrinsic auricular group. Batch 4 uses separate licensed `ta2-2091.r` whole-muscle node; geometry/license validated, anatomy and runtime registration still pending owner review. |
| `anatomy:muscle:helicis-major:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:helicis-major:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:helicis-minor:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:helicis-minor:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:tragicus:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:tragicus:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:muscle-of-terminal-notch-of-auricle:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:muscle-of-terminal-notch-of-auricle:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:pyramidal-muscle-of-auricle:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:pyramidal-muscle-of-auricle:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:antitragicus:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:antitragicus:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:transverse-muscle-of-auricle:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:transverse-muscle-of-auricle:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:oblique-muscle-of-auricle:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:oblique-muscle-of-auricle:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:tensor-tympani:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:tensor-tympani:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:stapedius:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:stapedius:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:depressor-supercilii:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:depressor-supercilii:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:transversus-menti:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:transversus-menti:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:superior-longitudinal-muscle-of-tongue:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:superior-longitudinal-muscle-of-tongue:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:inferior-longitudinal-muscle-of-tongue:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:inferior-longitudinal-muscle-of-tongue:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:transverse-muscle-of-tongue:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:transverse-muscle-of-tongue:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:vertical-muscle-of-tongue:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:vertical-muscle-of-tongue:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:levator-veli-palatini:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:levator-veli-palatini:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:tensor-veli-palatini:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:tensor-veli-palatini:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:uvular-muscle:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:uvular-muscle:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:salpingopharyngeus:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:salpingopharyngeus:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:ceratocricoid:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:ceratocricoid:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:oblique-arytenoid:left` | partial-named-part | Only the ary-epiglottic part of oblique arytenoid is present; it is not the whole muscle and must not be registered as such. |
| `anatomy:muscle:oblique-arytenoid:right` | partial-named-part | Only the ary-epiglottic part of oblique arytenoid is present; it is not the whole muscle and must not be registered as such. |
| `anatomy:muscle:transverse-arytenoid:left` | laterality-conflict | The pinned source has a single unsuffixed midline node, while the matrix has separate left and right IDs. It cannot supply two independently selectable meshes. |
| `anatomy:muscle:transverse-arytenoid:right` | laterality-conflict | The pinned source has a single unsuffixed midline node, while the matrix has separate left and right IDs. It cannot supply two independently selectable meshes. |
| `anatomy:muscle:transversus-nuchae:left` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:transversus-nuchae:right` | absent-from-pinned-source | No exact or acceptable alias node found in the pinned 686-node inventory. External licensed sources remain to be searched. |
| `anatomy:muscle:medial-pterygoid:deep:left` | whole-node-only | The pinned source has an exact bilateral whole-muscle node but no independently named head/part node. Assigning the whole node to a head would duplicate geometry and is not permitted. |
| `anatomy:muscle:medial-pterygoid:deep:right` | whole-node-only | The pinned source has an exact bilateral whole-muscle node but no independently named head/part node. Assigning the whole node to a head would duplicate geometry and is not permitted. |
| `anatomy:muscle:medial-pterygoid:superficial:left` | whole-node-only | The pinned source has an exact bilateral whole-muscle node but no independently named head/part node. Assigning the whole node to a head would duplicate geometry and is not permitted. |
| `anatomy:muscle:medial-pterygoid:superficial:right` | whole-node-only | The pinned source has an exact bilateral whole-muscle node but no independently named head/part node. Assigning the whole node to a head would duplicate geometry and is not permitted. |
| `anatomy:muscle:sternocleidomastoid:sternal:left` | whole-node-only | The pinned source has an exact bilateral whole-muscle node but no independently named head/part node. Assigning the whole node to a head would duplicate geometry and is not permitted. |
| `anatomy:muscle:sternocleidomastoid:sternal:right` | whole-node-only | The pinned source has an exact bilateral whole-muscle node but no independently named head/part node. Assigning the whole node to a head would duplicate geometry and is not permitted. |
| `anatomy:muscle:sternocleidomastoid:clavicular:left` | whole-node-only | The pinned source has an exact bilateral whole-muscle node but no independently named head/part node. Assigning the whole node to a head would duplicate geometry and is not permitted. |
| `anatomy:muscle:sternocleidomastoid:clavicular:right` | whole-node-only | The pinned source has an exact bilateral whole-muscle node but no independently named head/part node. Assigning the whole node to a head would duplicate geometry and is not permitted. |

## Absorbed Bot1 scope: Batch 3 (pinned Z-Anatomy source)

| Target ID | Source node(s) | Classification | Validation |
|---|---|---|---|
| `anatomy:muscle:occipitofrontalis:left` | `Frontalis_musclel` + `Occipitalis_musclel` | verified-true-belly-merge | Batch 3 validator PASS (24 checks); aponeurosis and temporoparietalis explicitly excluded; owner registration disposition still pending. |
| `anatomy:muscle:occipitofrontalis:right` | `Frontalis_muscler` + `Occipitalis_muscler` | verified-true-belly-merge | Batch 3 validator PASS (24 checks); aponeurosis and temporoparietalis explicitly excluded; owner registration disposition still pending. |
| `anatomy:muscle:levator-labii-superioris-alaeque-nasi:left` | `Levator_nasolabialisl` | verified-terminology-alias | Batch 3 validator PASS; TA2 2082 / TA98 A04.1.03.032 crosswalk retained in provenance; owner registration disposition still pending. |
| `anatomy:muscle:levator-labii-superioris-alaeque-nasi:right` | `Levator_nasolabialisr` | verified-terminology-alias | Batch 3 validator PASS; TA2 2082 / TA98 A04.1.03.032 crosswalk retained in provenance; owner registration disposition still pending. |

## Licensed external source: Batch 4 (lucgrn3/anatomy-models)

| Target ID | Source node | Classification | Validation |
|---|---|---|---|
| `anatomy:muscle:auricularis-anterior:left` | `ta2-2089.l` | whole-muscle-node-terminology-id | Batch 4 validator PASS; CC BY-SA 4.0 source pin, node credit, centroid/triangle/skeleton checks; owner anatomy disposition still pending. |
| `anatomy:muscle:auricularis-anterior:right` | `ta2-2089.r` | whole-muscle-node-terminology-id | Batch 4 validator PASS; CC BY-SA 4.0 source pin, node credit, centroid/triangle/skeleton checks; owner anatomy disposition still pending. |
| `anatomy:muscle:auricularis-superior:left` | `ta2-2090.l` | whole-muscle-node-terminology-id | Batch 4 validator PASS; CC BY-SA 4.0 source pin, node credit, centroid/triangle/skeleton checks; owner anatomy disposition still pending. |
| `anatomy:muscle:auricularis-superior:right` | `ta2-2090.r` | whole-muscle-node-terminology-id | Batch 4 validator PASS; CC BY-SA 4.0 source pin, node credit, centroid/triangle/skeleton checks; owner anatomy disposition still pending. |
| `anatomy:muscle:auricularis-posterior:left` | `ta2-2091.l` | whole-muscle-node-terminology-id | Batch 4 validator PASS; CC BY-SA 4.0 source pin, node credit, centroid/triangle/skeleton checks; owner anatomy disposition still pending. |
| `anatomy:muscle:auricularis-posterior:right` | `ta2-2091.r` | whole-muscle-node-terminology-id | Batch 4 validator PASS; CC BY-SA 4.0 source pin, node credit, centroid/triangle/skeleton checks; owner anatomy disposition still pending. |

## Licensed external source: Batch 5 (lucgrn3/anatomy-models)

| Target IDs | Source nodes | Classification | Validation |
|---|---|---|---|
| `anatomy:muscle:styloglossus:left` / `...:right` | `ta2-2121.l` / `ta2-2121.r` | whole-muscle-node-crosswalk | Batch 5 validator PASS; CC BY-SA 4.0 modelled source; owner anatomy disposition pending. |
| `anatomy:muscle:palatoglossus:left` / `...:right` | `ta2-2131.l` / `ta2-2131.r` | whole-muscle-node-crosswalk | Batch 5 validator PASS; CC BY-SA 4.0 modelled source; owner anatomy disposition pending. |
| `anatomy:muscle:semispinalis-capitis:left` / `...:right` | `ta2-2283.l` / `ta2-2283.r` | whole-muscle-node-crosswalk | Batch 5 validator PASS; BodyParts3D CC BY-SA 2.1 Japan notice retained; owner anatomy disposition pending. |
| `anatomy:muscle:tensor-tympani:left` / `...:right` | `ta2-2102.l` / `ta2-2102.r` | whole-muscle-node-terminology-id | Batch 5 validator PASS; Open Anatomy 3D Slicer Part B notice retained; owner anatomy disposition pending. |
| `anatomy:muscle:stapedius:left` / `...:right` | `ta2-2103.l` / `ta2-2103.r` | whole-muscle-node-terminology-id | Batch 5 validator PASS; Open Anatomy 3D Slicer Part B notice retained; owner anatomy disposition pending. |
| `anatomy:muscle:levator-veli-palatini:left` / `...:right` | `ta2-2128.l` / `ta2-2128.r` | whole-muscle-node-terminology-id | Batch 5 validator PASS; BodyParts3D CC BY-SA 2.1 Japan notice retained; owner anatomy disposition pending. |
| `anatomy:muscle:tensor-veli-palatini:left` / `...:right` | `ta2-2129.l` / `ta2-2129.r` | whole-muscle-node-terminology-id | Batch 5 validator PASS; BodyParts3D CC BY-SA 2.1 Japan notice retained; owner anatomy disposition pending. |
| `anatomy:muscle:uvular-muscle:left` / `...:right` | `ta2-2130.l` / `ta2-2130.r` | whole-muscle-node-terminology-id | Batch 5 validator PASS; BodyParts3D CC BY-SA 2.1 Japan notice retained; owner anatomy disposition pending. |
| `anatomy:muscle:salpingopharyngeus:left` / `...:right` | `ta2-2191.l` / `ta2-2191.r` | whole-muscle-node-terminology-id | Batch 5 validator PASS; BodyParts3D CC BY-SA 2.1 Japan notice retained; owner anatomy disposition pending. |

## Licensed external source: Batch 6 (BodyParts3D 4.0 cache)

| Target IDs | Source OBJ nodes | Classification | Validation |
|---|---|---|---|
| `anatomy:muscle:oblique-arytenoid:left` / `...:right` | `FJ2780.obj` / `FJ2798.obj` (FMA46585 / FMA46584, BP8893 / BP9152) | bp3d-exact-side-labelled-whole-muscle | Batch 6 validator PASS; fibres cross the midline by anatomy, so BP3D side-labelled concepts establish laterality; owner registration disposition pending. |
| `anatomy:muscle:thyroarytenoid:left` / `...:right` | `FJ2784.obj` + `FJ2785.obj` / `FJ2802.obj` + `FJ2803.obj` (FMA46590 / FMA46589, BP7801 / BP7867) | bp3d-exact-side-labelled-whole-muscle | Batch 6 validator PASS; both true source elements per side merged into one selectable mesh; prior `requires-approval` disposition remains pending for owner acknowledgement. |

Kilo's 89-row unmatched report plus required rows outside that list was independently rechecked against BP3D 4.0 ontology tables and actual meshes in `docs/m3/inventory/bp3d-unmatched-analysis.json`. Only the four Batch 6 rows were newly resolvable. Transverse arytenoid remains blocked because BP3D has only the unpaired midline FMA46582 / `FJ2809` node.

## Scope discrepancies carried forward

- `anatomy:muscle:orbicularis-oculi:ciliary:left` — scope-review; subdivision ciliary
- `anatomy:muscle:orbicularis-oculi:ciliary:right` — scope-review; subdivision ciliary
- `anatomy:muscle:orbicularis-oculi:deep-palpebral:left` — scope-review; subdivision deep-palpebral
- `anatomy:muscle:orbicularis-oculi:deep-palpebral:right` — scope-review; subdivision deep-palpebral
- `anatomy:muscle:orbicularis-oris:marginal:unpaired` — scope-review; subdivision marginal
- `anatomy:muscle:orbicularis-oris:labial:unpaired` — scope-review; subdivision labial
- `anatomy:muscle:nasalis:transverse:left` — scope-review; subdivision transverse
- `anatomy:muscle:nasalis:transverse:right` — scope-review; subdivision transverse
- `anatomy:muscle:nasalis:alar:left` — scope-review; subdivision alar
- `anatomy:muscle:nasalis:alar:right` — scope-review; subdivision alar
- `anatomy:muscle:occipitofrontalis:frontal:left` — scope-review; subdivision frontal
- `anatomy:muscle:occipitofrontalis:frontal:right` — scope-review; subdivision frontal
- `anatomy:muscle:occipitofrontalis:occipital:left` — scope-review; subdivision occipital
- `anatomy:muscle:occipitofrontalis:occipital:right` — scope-review; subdivision occipital
- `anatomy:muscle:digastric:anterior:left` — scope-review; subdivision anterior
- `anatomy:muscle:digastric:anterior:right` — scope-review; subdivision anterior
- `anatomy:muscle:digastric:posterior:left` — scope-review; subdivision posterior
- `anatomy:muscle:digastric:posterior:right` — scope-review; subdivision posterior
- `anatomy:muscle:omohyoid:superior:left` — scope-review; subdivision superior
- `anatomy:muscle:omohyoid:superior:right` — scope-review; subdivision superior
- `anatomy:muscle:omohyoid:inferior:left` — scope-review; subdivision inferior
- `anatomy:muscle:omohyoid:inferior:right` — scope-review; subdivision inferior

- Orbicularis oris remains a separate laterality discrepancy recorded by the coverage input.
- The triceps-heads narrative/JSON mismatch is outside this head/neck index and remains unresolved at the owner records.
