# M2 runtime muscular asset manifest — Bot2

Status: **runtime-ready for all 26 Bot1 parent muscle identities**. This is an asset-handoff record, not final M2
acceptance, not an integration approval, and not authorization to merge or push.

Foundation: `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`  
Bot1 dependency: `b378ced3dbca8468a1dad6896e224066924d4bf8`  
Prepared: 2026-11-25

## 1. Delivered runtime files

| Path | Role |
|---|---|
| `public/assets/anatomy/muscular/manifest.json` | Canonical runtime manifest; 26 real mesh entries. |
| `public/assets/anatomy/muscular/muscular.glb` | One binary glTF containing 26 independently named mesh nodes; 21,973,952 bytes; SHA-256 `41a1fc31c14101c5ffb03a7927c9fdc021686208b681bddb64c84ca72c305f10`. |
| `public/assets/anatomy/muscular/component-nodes.json` | Provenance map from each runtime node to its upstream source nodes. |
| `public/assets/anatomy/muscular/UPSTREAM-LICENSE.txt` | Verbatim upstream model license/attribution file. |
| `public/assets/anatomy/muscular/UPSTREAM-ATTRIBUTION.md` | Short in-folder attribution notice. |
| `scripts/build-muscular-assets.mjs` | Offline, reproducible FBX → GLB + manifest build. |
| `scripts/validate-muscular-assets.mjs` | Offline manifest/GLB/checksum/license/node validator. |

`manifest.planned.json` is **not** the runtime manifest and is not used by this patch. Coverage is **26/26**
(13 verified muscles × left/right). `manifest.readiness` is `runtime-ready` and `manifest.coverage` records
`required: 26`, `available: 26`, `planned: 0`.

## 2. Source and license evidence

| Field | Verified value |
|---|---|
| Dataset | Z-Anatomy `MuscularSystem100.fbx`, branch `PC-Version` |
| Source page | https://github.com/LluisV/Z-Anatomy/tree/PC-Version |
| Download URL | https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx |
| Git blob SHA | `2477e1b6caf97d7174762b5eec6cf1c80db64eed` |
| Retrieved | 2026-11-25 |
| Downloaded bytes | 37,343,180 |
| Downloaded SHA-256 | `4c19df534d5d84aabbce08604306aa0485b43e8a2483c72a95b569e1dfea2279` |
| Runtime license | CC BY-SA 4.0 |
| License URL | https://creativecommons.org/licenses/by-sa/4.0/ |
| Upstream license file | https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/License.txt |
| Upstream license SHA-256 | `af62c06f620b9da20138e4c22a3f56565482dd058266540994ace97a4e24b693` |

The upstream license file states that the Z-Anatomy content is derived from BodyParts3D and requires both
attributions when content is copied or derived:

- **“BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan”**
- **“Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0”**

Both attributions are preserved in `manifest.credit`, here, and in `UPSTREAM-ATTRIBUTION.md`. The derivative runtime
geometry is distributed under CC BY-SA 4.0, satisfying the upstream share-alike term. The upstream license file also
mentions unrelated adapted models used elsewhere in Z-Anatomy; none of those unrelated models are used in this patch.

No proprietary ASTRAL CHAIN asset, texture, or mesh is included. The runtime material is a plain Bot2-authored
viewer-neutral `MeshStandardMaterial` (`muscular-neutral`), not an imported proprietary material.

## 3. Runtime geometry and identity contract

`muscular.glb` has one root node, `muscular-system`, and exactly 26 child mesh nodes. Each child node maps to one
Bot1 parent `structureId`; there are no subdivision nodes and no `subdivisionOf` fields.

- `assetId`: `m2-muscular:<group>:<side>` — stable, filename-independent.
- `sourceMeshId`: `z-anatomy:muscular:<group>:<side>` — unique across the runtime manifest. It does not collide with
  the 242 BodyParts3D skeleton source IDs (`FMA…` / BodyParts3D IDs); the validator checks this directly.
- `nodePath`: `<group>-<side>` — hyphenated so `GLTFLoader.getObjectByName()` resolves it after PropertyBinding name
  sanitization. Colons are deliberately not used in GLB node names.
- `url`: `/assets/anatomy/muscular/muscular.glb` for every entry. The shared URL is intentional: one runtime file
  with 26 named mesh nodes.
- `laterality`: terminal `left`/`right`, matching the Bot1 ID.
- `triangles`: measured from each GLB primitive accessor, not estimated.
- `sha256`: the runtime GLB SHA-256 for every entry and in `runtime.sha256`.
- `licenseId`: `z-anatomy-cc-by-sa-4.0`, documented in §2.

Component source nodes were merged into a **single parent mesh per side**. Anatomically legitimate head/part names
remain descriptive provenance only. No pectoral, deltoid, trapezius, biceps, or triceps head is a selectable ID;
tendinous intersections, serratus digitations, fascia, bursae, ligaments, and aponeuroses were not emitted.

### 3.1 Verified node mapping

| Bot1 `structureId` | GLB `nodePath` | Triangles | Upstream source node(s), merged |
|---|---|---:|---|
| `anatomy:muscle:pectoralis-major:left` | `pectoralis-major-left` | 5,580 | `Clavicular_head_of_pectoralis_major_musclel`<br>`Sternocostal_head_of_pectoralis_major_musclel`<br>`(Abdominal_part_of_pectoralis_major_muscle)l` |
| `anatomy:muscle:pectoralis-major:right` | `pectoralis-major-right` | 5,580 | `Clavicular_head_of_pectoralis_major_muscler`<br>`Sternocostal_head_of_pectoralis_major_muscler`<br>`(Abdominal_part_of_pectoralis_major_muscle)r` |
| `anatomy:muscle:latissimus-dorsi:left` | `latissimus-dorsi-left` | 21,580 | `Latissimus_dorsi_musclel` |
| `anatomy:muscle:latissimus-dorsi:right` | `latissimus-dorsi-right` | 21,580 | `Latissimus_dorsi_muscler` |
| `anatomy:muscle:deltoid:left` | `deltoid-left` | 10,244 | `Acromial_part_of_deltoid_musclel`<br>`Clavicular_part_of_deltoid_musclel`<br>`Scapular_spinal_part_of_deltoid_musclel` |
| `anatomy:muscle:deltoid:right` | `deltoid-right` | 10,244 | `Acromial_part_of_deltoid_muscler`<br>`Clavicular_part_of_deltoid_muscler`<br>`Scapular_spinal_part_of_deltoid_muscler` |
| `anatomy:muscle:trapezius:left` | `trapezius-left` | 14,348 | `Ascending_part_of_trapezius_musclel`<br>`Descending_part_of_trapezius_musclel`<br>`Transverse_part_of_trapezius_musclel` |
| `anatomy:muscle:trapezius:right` | `trapezius-right` | 14,348 | `Ascending_part_of_trapezius_muscler`<br>`Descending_part_of_trapezius_muscler`<br>`Transverse_part_of_trapezius_muscler` |
| `anatomy:muscle:supraspinatus:left` | `supraspinatus-left` | 1,430 | `Supraspinatus_musclel` |
| `anatomy:muscle:supraspinatus:right` | `supraspinatus-right` | 1,430 | `Supraspinatus_muscler` |
| `anatomy:muscle:infraspinatus:left` | `infraspinatus-left` | 3,166 | `Infraspinatus_musclel` |
| `anatomy:muscle:infraspinatus:right` | `infraspinatus-right` | 3,166 | `Infraspinatus_muscler` |
| `anatomy:muscle:teres-minor:left` | `teres-minor-left` | 1,522 | `Teres_minor_musclel` |
| `anatomy:muscle:teres-minor:right` | `teres-minor-right` | 1,522 | `Teres_minor_muscler` |
| `anatomy:muscle:subscapularis:left` | `subscapularis-left` | 2,954 | `Subscapularis_musclel` |
| `anatomy:muscle:subscapularis:right` | `subscapularis-right` | 2,954 | `Subscapularis_muscler` |
| `anatomy:muscle:serratus-anterior:left` | `serratus-anterior-left` | 25,240 | `Serratus_anterior_musclel` |
| `anatomy:muscle:serratus-anterior:right` | `serratus-anterior-right` | 25,240 | `Serratus_anterior_muscler` |
| `anatomy:muscle:biceps-brachii:left` | `biceps-brachii-left` | 5,914 | `Long_head_of_biceps_brachiil`<br>`Short_head_of_biceps_brachiil` |
| `anatomy:muscle:biceps-brachii:right` | `biceps-brachii-right` | 5,914 | `Long_head_of_biceps_brachiir`<br>`Short_head_of_biceps_brachiir` |
| `anatomy:muscle:triceps-brachii:left` | `triceps-brachii-left` | 10,264 | `Long_head_of_triceps_brachiil`<br>`Medial_head_of_triceps_brachiil`<br>`Lateral_head_of_triceps_brachiil` |
| `anatomy:muscle:triceps-brachii:right` | `triceps-brachii-right` | 10,264 | `Long_head_of_triceps_brachiir`<br>`Medial_head_of_triceps_brachiir`<br>`Lateral_head_of_triceps_brachiir` |
| `anatomy:muscle:rectus-abdominis:left` | `rectus-abdominis-left` | 20,604 | `Rectus_abdominis_musclel` |
| `anatomy:muscle:rectus-abdominis:right` | `rectus-abdominis-right` | 20,604 | `Rectus_abdominis_muscler` |
| `anatomy:muscle:external-oblique:left` | `external-oblique-left` | 29,622 | `External_abdominal_oblique_musclel` |
| `anatomy:muscle:external-oblique:right` | `external-oblique-right` | 29,622 | `External_abdominal_oblique_muscler` |

Total: **304,936 triangles** across 26 nodes.

## 4. Skeleton alignment evidence

The build computes a uniform center/scale transform from the full FBX mesh bounding box to the committed
BodyParts3D `skeleton.glb` bounding box and bakes it into vertex positions:

- scale: `0.02413549976446772`
- source center: `(0.000007152557373046875, 85.7012287297915, 0.3159635364348432)`
- target center: `(0, -0.0001125335693359375, 0.0000479966402053833)`
- left/right X sign convention matches the skeleton: anatomical left is +X, right is −X.
- example rear/anterior Z convention matches the skeleton: pectoralis major center Z ≈ `+0.125` (anterior),
  latissimus dorsi center Z ≈ `−0.174` (posterior), scapula/supraspinatus Z ≈ `−0.137`.
- example vertical landmarks: supraspinatus center Y ≈ `1.298` near the scapular spine; rectus abdominis spans
  the anterior abdominal wall from pubis toward the xiphoid region.

This is a reviewed coarse whole-body alignment, not a claim of patient-specific or surgical-grade registration.
The exact transform is recorded in `manifest.alignment` and recomputed by the build script from the pinned source
and committed skeleton.

## 5. Loader/cache contract for downstream owners

Bot2 does **not** implement viewer code and does not edit `Viewport.tsx`, `anatomy.ts`, or any catalog/progress
module. Bot10 wires these entries into Bot1 `MeshAssociation`s during integration; Bot4 owns loading and rendering.

1. Load `/assets/anatomy/muscular/muscular.glb` through the existing catalog path
   (`anatomyCatalog.meshAssociationsById`), not a new `assetsById` dependency.
2. Key any parsed-asset cache by **URL + `manifest.runtime.sha256`**. A warm cache may reuse the parsed GLB, but must
   not produce duplicate network requests for the same key.
3. A load is successful only after the GLB magic check, full parse, and resolution of every required `nodePath`
   with `getObjectByName`. A failed or partial parse must be recorded as failure/empty, never as success.
4. Failed loads must remain retryable. Do not cache a failed load as `ready`, do not mark `data-muscular-ready=true`,
   and do not leave stale meshes visible from a previous successful load without an explicit viewer decision.
5. `data-muscular-ready=true` may be set only when every visible selectable muscular node for the active state has
   loaded successfully.
6. All parsed geometry/material/texture resources remain viewer-owned. Dispose the cached source exactly once on
   eviction/unmount; per-mount clones must not double-dispose shared resources. Bot8 effects dispose only resources
   they create.

## 6. Reproduction and verification

Commands (no server, no port `4173`):

```powershell
npm ci --no-audit --no-fund
npm run build:muscular-assets
npm run validate:muscular-assets
npm run typecheck
npm run build
```

The validator checks JSON schema/top-level fields, 26 exact Bot1 IDs, unique asset/source/node IDs, laterality,
absence of `subdivisionOf`, GLB magic/JSON chunk, GLTFLoader node resolution, per-node primitive counts against
declared triangles, runtime bytes/SHA-256, per-mesh SHA-256, license fields/attribution, the pinned source blob,
the pinned upstream license file, and zero collisions with all 242 BodyParts3D skeleton source IDs.

## 7. Non-claims

- No selectable subdivision is introduced; candidate heads remain descriptive only.
- No mesh association is written into Bot1 source by this patch.
- No viewer, effect, curriculum, UI, title, skeleton, progress, or challenge code is changed.
- No final M2 acceptance or merge/push authorization is claimed.
