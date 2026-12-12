# Head & Neck — Kilo geometry-availability handoff

Branch `head-neck/kilo` (isolated worktree), based on codex `2325f91`. Codex checkout and its uncommitted work are untouched. No runtime integration performed here (Bot10 owns integration); no gesture code touched.

## What this delivers
- `scripts/classify-head-neck-geometry.mjs` — reproducible classifier (reads the pinned FBX node inventory + coverage JSON).
- `scripts/zanatomy-fbx-inventory.json` — ground-truth node inventory (686 nodes) for the pinned Z-Anatomy MuscularSystem100 FBX (sha256 `4c19df53…`, CC-BY-SA-4.0).
- `docs/m3/inventory/head-neck-geometry-availability.json` — per-target classification of all 135 incomplete targets.

## Result (135 incomplete)
- **2 exact** + **26 candidate** = **28 instances with real extractable geometry** (14 muscles, bilateral).
- **107 absent** — no node in the licensed dataset. These are explicit deficiencies; geometry must NOT be fabricated. Bot2 to search alternative licensed datasets or they remain blocked.

## Delivered batch (validated geometry + sourced records)
Bundle `suboccipital-posterior-neck` extracted from the licensed FBX and **validated** (`validate-muscular-assets.mjs` → 14 identities, 14 meshes, 11,460 triangles, CC-BY-SA-4.0):
- `public/assets/anatomy/muscular/suboccipital-posterior-neck.glb` (835,424 bytes, sha256 `49f244d1…`)
- `public/assets/anatomy/muscular/suboccipital-posterior-neck.manifest.json` (14 canonical `structureId` → node mappings)
- `docs/m3/inventory/head-neck-suboccipital-records.json` — 14 integration-ready records (sourced facts + geometry + license) for Bot10 to drop into `muscleAnatomy.ts` / the singular Head & Neck lesson.

Muscles (bilateral): spinalis capitis, rectus capitis anterior, rectus capitis lateralis, rectus capitis posterior major, rectus capitis posterior minor, obliquus capitis superior, obliquus capitis inferior. Facts cited to the repo's Lumen head-neck table + Gray's/TA2 (no fabricated data).

**Deferred:** `splenius-capitis` — real nodes exist but the muscle crosses the midline and fails the strict side check; needs midline-aware extraction (Bot2). Still listed as `extractable-candidate` in the availability JSON.

## Actionable extraction batch (exact source nodes, verified present)
Suboccipital: `Rectus_anterior_capitis_muscle{l,r}`, `Rectus_lateralis_capitis_muscle{l,r}`, `Rectus_posterior_major_capitis_muscle{l,r}`, `Rectus_posterior_minor_capitis_muscle{l,r}`, `Obliquus_superior_capitis_muscle{l,r}`, `Obliquus_inferior_capitis_muscle{l,r}`.
Posterior neck: `Splenius_capitis_muscle{l,r}`, `Spinalis_capitis_muscle{l,r}`.
Pharynx/larynx: `Palatopharyngeus_muscle{l,r}`, `Oblique_part_of_cricothyroid_muscle{l,r}` + `Straight_part_of_cricothyroid_muscle{l,r}`, `Ary-epiglottic_part_of_oblique_arytenoid_muscle{l,r}`, `Transverse_arytenoid_muscle` (unpaired, serves both sides).
Digastric bellies (subdivisions of integrated digastric): `Anterior_belly_of_digastric_muscle{l,r}`, `Posterior_belly_of_digastric_muscle{l,r}`.

Each node's `nodePath`, triangles and world bounds are in `head-neck-geometry-availability.json` → `candidates[]`. Bot2 can add a `subdivisionBundles` entry per muscle and run `npm run build:muscular-assets -- <bundle>` (FBX is cached).

## Explicit deficiencies (107)
See `classification: "absent"` in the availability JSON. Includes (non-exhaustive): styloglossus, palatoglossus, auricularis anterior/superior, scalenus minimus, splenius cervicis, semispinalis capitis, levator glandulae thyroideae, and other deep/branchial muscles not present in MuscularSystem100. Do not substitute unrelated geometry.

## Sourced facts
Not authored here. The 28 extractable targets require origin/insertion/action/innervation sourced from authoritative references (TA2 / Gray's) before integration; reuse the existing sourced-table URLs in `src/data/muscleAnatomy.ts` where the muscle is covered. No facts were fabricated.

## Licensing
Z-Anatomy MuscularSystem100 (PC-Version), CC-BY-SA-4.0; upstream BodyParts3D CC-BY-SA 2.1 Japan. Attribution required.