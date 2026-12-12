# HEPHESTUS (Bot2) → SIX-SIDED-PRISM (Bot4): depressor supercilii attachment verification handoff

Status: **geometry ready; independent anatomical placement verification pending**.

This is a read-only handoff. No runtime file, lesson registry, coverage matrix, or candidate checkout was edited. Bot2 extracted the exact independently named lucgrn3 whole-slip nodes and registered them into the BodyParts3D skeleton coordinate frame; Bot4 independently owns the medial orbital rim / medial eyebrow attachment decision and isolated-selection check under `WORKFORCE.md:80–81`.

## Delivered geometry

- GLB: `public/assets/anatomy/muscular/m3-head-neck-batch7.glb`
- GLB SHA-256: `395defe784c539e5d601f7939c07270972e544f5fa43259ff3a6decf43e7f014`
- GLB bytes: `12212`
- Manifest: `public/assets/anatomy/muscular/m3-head-neck-batch7.manifest.json`
- Source: lucgrn3/anatomy-models `muscles.glb`, SHA-256 `1ac17b6d91a8396f402d55817d36fc164aee743ab3ebd00ba67d7ba81f0d4981`
- Licence: CC BY-SA 4.0; retained notices in `LUCGRN3-LICENSE.txt` and `LUCGRN3-BATCH7-CREDITS.md`
- Validation report: `docs/m3/head-neck-batch7-validation.json` (**32/32 checks PASS**)

| Required ID | Exported node | Source node | Triangles | Source geometry SHA-256 | Runtime geometry SHA-256 |
|---|---|---|---:|---|---|
| `anatomy:muscle:depressor-supercilii:left` | `depressor-supercilii--left` | `ta2-2072.l` / loader `ta2-2072l` | 300 | `d8d6f9a4d406d7d898d612cf5e7d5b04f581761c12444d2c993d39138532b096` | `bbfbff34a63943a7d3a9f4f21c62dadbf896f130792d99ede9857e02693bba79` |
| `anatomy:muscle:depressor-supercilii:right` | `depressor-supercilii--right` | `ta2-2072.r` / loader `ta2-2072r` | 300 | `423a1d2b8d38777d4e28d25462a509f678f046c0ae551f5be4dda2ebb4ae3aca` | `bf3d6528823f12b36de5e802d7f5a679c960d3509e5d3c58d8d81f9c7c9b1c9f` |

## Registered transform

Bot2 baked the same uniform center-scale registration used by prior lucgrn3 batches into exported vertex positions. There was no axis swap, rotation, decimation, mirroring, or arbitrary partition.

- Method: uniform centre-scale from full `muscles.glb` mesh bounds to the BodyParts3D skeleton bounds.
- Source axes: `+Y` up, `+Z` anterior, metres.
- Target axes: `+Y` up, `+Z` anterior, BodyParts3D skeleton metres.
- Scale: `2.4143591570303786`
- Source bounds centre: `[0, 0.85724162993, -0.0007934570000000113]`
- Target bounds centre: `[0, -0.0001125335693359375, 0.0000479966402053833]`
- Translation: `[0, -2.0698017125784784, 0.0019636868138652635]`
- Row-major matrix:

```text
[ 2.4143591570303786  0                    0                    0 ]
[ 0                   2.4143591570303786  0                   -2.0698017125784784 ]
[ 0                   0                    2.4143591570303786  0.0019636868138652635 ]
[ 0                   0                    0                    1 ]
```

The validator recomputes scale, centres, translation, orientation, source geometry hashes, runtime geometry hashes, finite positions, skeleton bounds containment, laterality, provenance, deduplication, and endpoint reproducibility. It does **not** certify anatomy.

## Bounds and laterality

| Node | Source bounds (index) | Registered bounds | Signed centroid X |
|---|---|---|---:|
| left | `[0.00843, 1.59904, 0.07896, 0.01444, 1.61755, 0.08958]` | `[0.02034730091691017, 1.7907562255859375, 0.1925932914018631, 0.0348692461848259, 1.8355538845062256, 0.21825248003005981]` | `+0.027608273550868034` |
| right | `[-0.01444, 1.59904, 0.07896, -0.00843, 1.61754, 0.08958]` | `[-0.0348692461848259, 1.7907562255859375, 0.1925932914018631, -0.02034730091691017, 1.8355538845062256, 0.21825248003005981]` | `+0.027608273550868034` after side-sign correction |

The right node's raw registered centroid X is `-0.027608273550868034`; the displayed value applies the right-side sign convention. Validator laterality uses the signed test, not absolute X.

## Endpoint measurements for independent landmark review

Method: mean of vertices within 15% of each mesh's Y range; lower-Y slice is the candidate medial orbital rim attachment, upper-Y slice is the candidate medial eyebrow attachment. These are registered coordinates in the BodyParts3D skeleton frame, in metres.

| Node | Candidate rim (lower Y) | Candidate brow (upper Y) | Rim vertex count | Brow vertex count | Endpoint distance |
|---|---|---|---:|---:|---:|
| `depressor-supercilii--left` | `[0.025719227136245793, 1.7932403002466473, 0.19476356942738804]` | `[0.02946490897900528, 1.833119719116776, 0.21640024085839588]` | 28 | 27 | `0.045525198873807834` |
| `depressor-supercilii--right` | `[-0.02571486881268876, 1.7932508247239247, 0.19476488551923204]` | `[-0.029464994246761002, 1.833119719116776, 0.21640024085839588]` | 28 | 27 | `0.045515720158330955` |

Source-frame distances before registration are `0.01885601662889239` (left) and `0.01885209025742473` (right); their ratio to the registered distances matches the uniform scale.

## Requested Bot4 verification task

> Independently review each registered `depressor-supercilii--left` and `depressor-supercilii--right` node in the aligned skull/face space. Do not accept the lower-Y/upper-Y endpoint labels as proof. Confirm whether the lower endpoint contacts the medial orbital rim and whether the upper endpoint contacts the medial eyebrow for both sides. Record the observed side, skull/brow landmark coordinates, rim-to-landmark and brow-to-landmark distances, and any offset from the Bot2 endpoint estimates above. Then confirm that selecting one exported node does not select the contralateral node. Use the recorded browser queue for any interactive check; Bot2 did not claim a browser slot.

Acceptance requires: both sides checked separately, landmark coordinates and distances recorded, laterality preserved, and independent node selection demonstrated. Geometry validation alone is not anatomical acceptance.

## Non-claims

- No lesson, runtime structure, curriculum, or coverage entry was added or changed.
- No reported runtime coverage was increased.
- No candidate checkout, shared runtime contract, or `WORKFORCE.md` entry was edited.
- No push, merge, purchase, fabricated geometry, arbitrary partition, mirrored substitute, or synthetic placeholder was used.
