# lucgrn3/anatomy-models credits retained for Batch 8

Source: <https://github.com/lucgrn3/anatomy-models>

License: CC BY-SA 4.0 (<https://creativecommons.org/licenses/by-sa/4.0/>), full text in `LUCGRN3-LICENSE.txt`.

Upstream notices retained verbatim from `credits.json`:

- Z-Anatomy - The libre 3D atlas of anatomy - CC BY-SA 4.0 (Gauthier Kervyn, Marcin Zielinski). Models modified.
- BodyParts3D, (c) The Database Center for Life Science, licensed under CC BY-SA 2.1 Japan. Models modified.
- NIH 3D (3d.nih.gov), 'Human Skeleton' series by My Segmenter, CC BY 4.0. Meshes registered and modified.
- Sketchfab models under CC BY 4.0 by ebauer4 (Elon University), usf-idex-access3d (University of South Florida) and OSU.Multimedia (The Ohio State University). Meshes registered and modified.
- Open Anatomy Project inner ear atlas (Surgical Planning Laboratory, Brigham and Women's Hospital): distributed under the 3D Slicer License; Part B is reproduced in `LUCGRN3-LICENSE-SLICER.txt`.
- This model set (content/models) is distributed under CC BY-SA 4.0.

Batch 8 uses only the exact independently named whole node below. It is credited upstream as `ours` under CC BY-SA 4.0. The per-node entry is reproduced verbatim from the pinned upstream `credits.json` (SHA-256 `eae07727e53559ff4584bb10aa1955af78ebf11b8530edaaca21c28178a3116a` after LF normalization):

| Node | Proposed target | Upstream source | Upstream licence | Upstream modification note |
|---|---|---|---|---|
| `ta2-2077.m` | Transversus menti unpaired (pending Bot10 reconciliation) | `ours` | `CC BY-SA 4.0` | modelled: transverse band under the chin joining the depressores anguli oris; sculpt pass (voxel remesh 0.5 mm, smoothed) |

The upstream `ours` source description is: Anatomy 3D asset pipeline (modelled in Blender against Z-Anatomy references), licensed CC BY-SA 4.0.

Bot2 baked only a uniform center-scale registration into BodyParts3D skeleton coordinates and assigned a viewer-neutral material. The mesh was not split into left/right halves. This is an authored anatomical model, not a cadaver-derived segmentation.
