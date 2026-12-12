# Head & Neck — remaining pinned-source candidates

Generated during Bot2 geometry continuation. This document explains why the four remaining **required** Kilo candidates were not extracted as whole-muscle geometry from `MuscularSystem100.fbx`. It does not mark them globally unavailable and does not alter validator thresholds.

## Reconciliation context

- Kilo reported 28 extractable instances: 24 required and 4 scope-review.
- Kilo delivered 14 instances; Bot2 Batch 1 delivered 22; Batch 2 delivered 2.
- The only Kilo/Batch 1 duplicate is spinalis capitis left/right.
- Cricothyroid was the only remaining required pinned candidate that could be published as a whole muscle: TA2 lists oblique part `2194` and straight part `2195` under whole cricothyroid `2193`, and the source has both named parts for each side. Batch 2 merges them into the whole identity without arbitrary partition.
- Digastric anterior/posterior are scope-review rows and are deferred behind required work.

Sources for the reconciliation: `docs/m3/head-neck-geometry-reconciliation.json`, `docs/m3/inventory/head-neck-geometry-availability.json`, `docs/m3/head-neck-geometry-index.json`.

## Splenius capitis side-validation finding

Kilo deferred splenius capitis because a strict per-vertex side test failed. That failure is anatomically expected, not a side assignment error:

- Origin includes the lower nuchal ligament and upper thoracic/cervical spinous processes, which sit on or cross the posterior midline; insertion is the lateral mastoid/occipital region. A muscle spanning from midline attachment to lateral insertion necessarily has a small medial crossing. Source: https://en.wikipedia.org/wiki/Splenius_capitis_muscle
- Pinned source nodes `Splenius_capitis_musclel` and `Splenius_capitis_muscler` each cross the midline by `0.0721` FBX units at the medial attachment. After the accepted uniform alignment, each crosses by about `0.00174` skeleton units, while the signed centroid is `+0.07229` (left) and `-0.07229` (right).
- Therefore the Batch 1 centroid-based validator is anatomically sufficient. No zero-tolerance vertex-side rule was relaxed; the strict rule itself was inappropriate for a midline-origin muscle. Evidence: `scripts/inspect-splenius-geometry.mjs`.

## Oblique arytenoid — not viable as a whole-muscle substitute

- Required IDs: `anatomy:muscle:oblique-arytenoid:left`, `anatomy:muscle:oblique-arytenoid:right`.
- Pinned source has only `Ary-epiglottic_part_of_oblique_arytenoid_musclel/r`.
- TA2 `2204` names the aryepiglottic part; Wikipedia identifies it as `pars aryepiglottica musculi arytaenoidei obliqui`, a direct continuation of a portion of oblique arytenoid fibers. Source: https://en.wikipedia.org/wiki/Aryepiglottic_muscle
- The arytenoid muscle composite consists of an unpaired transverse part and a bilaterally paired oblique part; the aryepiglottic part is not the whole oblique arytenoid. Source: https://en.wikipedia.org/wiki/Arytenoid_muscle
- **Decision:** do not publish the aryepiglottic part as the whole oblique arytenoid. It would be a part-for-whole substitution. It may be reconsidered only if the owner approves a subdivision identity or a separate scope-review target.

## Transverse arytenoid — bilateral target conflicts with anatomy

- Required IDs: `anatomy:muscle:transverse-arytenoid:left`, `anatomy:muscle:transverse-arytenoid:right`.
- Pinned source has one `Transverse_arytenoid_muscle` node with no side suffix.
- Anatomy describes transverse arytenoid as an **unpaired** muscle crossing the midline between the arytenoid cartilages. Source: https://en.wikipedia.org/wiki/Arytenoid_muscle
- Duplicating or mirroring the single midline node into left/right identities would fabricate laterality. A single unpaired structure cannot be assigned to two bilateral targets.
- **Decision:** not viable as-is. Owner disposition is required: either change the target to one unpaired identity, or identify a licensed source with genuine separate left/right transverse arytenoid geometry (which would still need anatomical justification).

## Scope-review digastric heads

Kilo classified all four digastric head instances as extractable, but the current coverage matrix marks them `scope-review`, not required. They are deferred behind the required targets and are not included in the published batches. If the owner promotes them into the denominator, the exact source nodes are already recorded in `head-neck-geometry-availability.json`.

## Non-claims

- No geometry was fabricated.
- No arbitrary mesh partition was used to manufacture a missing identity.
- No asset was purchased.
- No runtime lesson registration, coverage increase, push, merge, or production freeze is claimed.
