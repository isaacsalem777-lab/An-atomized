# TRUNK BATCH 1 — Registration / Placement Prep (Bot4 — SIX-SIDED-PRISM)

**ACCELERATION DIRECTIVE ACTIVE — Issued November 27, 2026, at 12:30 PM.**

**Purpose:** Supplementary placement and registration preparation for the seventeen paired trunk muscle targets assigned to HEPHESTUS. This is preparation only — no extraction, no runtime registration, no coverage increase. HEPHESTUS owns extraction; CYBERPSYCO ACOLYTE owns source mapping/evidence.

**Sources:** `research-inputs/worktrees/m3-hn-bot2-new-sources/docs/m3/inventory/trunk-batch1-source-mapping.json` (HEPHESTUS, 2026-11-27, 34 sided IDs / 17 paired muscles), Bot1.2 trunk evidence `81e3394` (`TRUNK-GEOMETRY-EVIDENCE.json`, sha256 `a80102a8...d1447`).

## 17 paired targets (34 IDs)

| # | Muscle group | IDs | Region | Placement/landmark checks (required before integration) |
|---:|---|---|---|---|
| 1 | Internal oblique | `internal-oblique:left/right` | Abdomen | Iliac crest/thoracolumbar fascia/inguinal ligament origin; lower ribs 10-12/linea alba/pecten pubis insertion; deep to external oblique, superficial to transversus abdominis; L/R independent. |
| 2 | Transversus abdominis | `transversus-abdominis:left/right` | Abdomen | Costal cartilages 7-12/thoracolumbar fascia/iliac crest/inguinal ligament origin; linea alba/pubic crest insertion; deepest abdominal wall layer; no duplication with internal oblique. |
| 3 | Quadratus lumborum | `quadratus-lumborum:left/right` | Posterior abdomen | Iliac crest/iliolumbar ligament origin; 12th rib/L1-L4 transverse processes insertion; lateral to psoas, deep posterior abdominal wall. |
| 4 | Psoas major | `psoas-major:left/right` | Posterior abdomen/hip | T12-L5 bodies/transverse processes origin; lesser trochanter via iliopsoas tendon insertion; verify no merge with iliacus before tendon junction. |
| 5 | Iliacus | `iliacus:left/right` | Pelvis/hip | Iliac fossa origin; lesser trochanter via iliopsoas tendon insertion; distinguish from psoas major fibers. |
| 6 | Pectoralis minor | `pectoralis-minor:left/right` | Anterior thorax | Ribs 3-5 origin; coracoid process insertion; deep to pectoralis major; do not duplicate pectoralis-major parts. |
| 7 | Subclavius | `subclavius:left/right` | Anterior thorax | 1st rib/costal cartilage origin; inferior clavicle middle third insertion; small belly under clavicle. |
| 8 | Rhomboid major | `rhomboid-major:left/right` | Upper back | T2-T5 spinous processes origin; medial scapular border inferior to spine insertion; deep to trapezius. |
| 9 | Rhomboid minor | `rhomboid-minor:left/right` | Upper back | Nuchal ligament/C7-T1 origin; medial scapular border at spine insertion; superior to rhomboid major, separate selectable node. |
| 10 | Serratus posterior superior | `serratus-posterior-superior:left/right` | Upper back | Nuchal ligament/C7-T3 origin; ribs 2-5 superior borders insertion; thin sheet deep to rhomboids. |
| 11 | Serratus posterior inferior | `serratus-posterior-inferior:left/right` | Lower back | T11-L2 spinous processes origin; ribs 9-12 inferior borders insertion; deep to latissimus dorsi. |
| 12 | Iliocostalis thoracis | `iliocostalis-thoracis:left/right` | Erector spinae | Angles of lower 6 ribs origin; angles of upper 6 ribs/C7 transverse process insertion; lateral erector column. |
| 13 | Iliocostalis lumborum | `iliocostalis-lumborum:left/right` | Erector spinae | Sacrum/iliac crest/thoracolumbar fascia origin; angles of lower 6-7 ribs insertion. |
| 14 | Longissimus thoracis | `longissimus-thoracis:left/right` | Erector spinae | Sacrum/iliac crest/lumbar transverse processes origin; thoracic transverse processes/ribs 2-12 insertion; medial to iliocostalis. |
| 15 | Spinalis thoracis | `spinalis-thoracis:left/right` | Erector spinae | T11-L2 spinous processes origin; T2-T8 spinous processes insertion; most medial erector column. |
| 16 | Semispinalis thoracis | `semispinalis-thoracis:left/right` | Transversospinalis | T6-T10 transverse processes origin; C6-T4 spinous processes insertion; deep to erector spinae. |
| 17 | Multifidus | `multifidus:left/right` | Transversospinalis | Sacrum/PSIS/mammillary/transverse/articular processes origin; spinous processes 2-4 levels above insertion; segmental deep layer — no arbitrary partitioning of segmental bundles. |

## Registration/selection contract (reuse for HEPHESTUS extraction)

1. **Exact nodes only:** no mirroring, no parent substitution, no arbitrary segment partition (especially multifidus/erector spinae segments).
2. **Baked transform:** preserve accepted uniform center-scale into BodyParts3D skeleton coords; record scale/centers/matrix; bake into vertices.
3. **Per-target evidence:** source node path/name, triangles, world bounds, source hash, runtime geometry hash, exported GLB sha256.
4. **Laterality:** independent L/R nodes; signed centroid X check; no contralateral selection leakage.
5. **Parent/subdivision:** if extracted as whole paired muscles, no subdivision parent needed. If any future subdivision is introduced, apply visibility rule: parent visible/selectable when children unavailable/filtered out; no duplicated surfaces.
6. **Anatomical placement:** verify against bony landmarks (ribs, vertebrae, pelvis, scapula, clavicle, humerus/coracoid) in skeleton space; record endpoint/centroid distances.
7. **Nomenclature:** canonical `anatomy:muscle:<slug>:<side>` IDs; TA2/FMA where available; source note records provenance and any terminology gate.

## Reusable validation

- Run `node scripts/validate-muscular-parent-subdivision.mjs --batch <records> --manifest <manifest>` for each batch before integration.
- Extend with parent-existence check when catalog snapshot is available.
- MYSTERIO/JUDGEMAN: browser slot required for visual occlusion/selection; static checks do not count as acceptance.