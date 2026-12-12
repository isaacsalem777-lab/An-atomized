# lucgrn3/anatomy-models credits retained for Batch 9

Source: <https://github.com/lucgrn3/anatomy-models>

License: CC BY-SA 4.0 (<https://creativecommons.org/licenses/by-sa/4.0/>), full text in `LUCGRN3-LICENSE.txt`.

Upstream notices retained verbatim from `credits.json`:

- Z-Anatomy - The libre 3D atlas of anatomy - CC BY-SA 4.0 (Gauthier Kervyn, Marcin Zielinski). Models modified.
- BodyParts3D, (c) The Database Center for Life Science, licensed under CC BY-SA 2.1 Japan. Models modified.
- NIH 3D (3d.nih.gov), 'Human Skeleton' series by My Segmenter, CC BY 4.0. Meshes registered and modified.
- Sketchfab models under CC BY 4.0 by ebauer4 (Elon University), usf-idex-access3d (University of South Florida) and OSU.Multimedia (The Ohio State University). Meshes registered and modified.
- Open Anatomy Project inner ear atlas (Surgical Planning Laboratory, Brigham and Women's Hospital): distributed under the 3D Slicer License; Part B is reproduced in `LUCGRN3-LICENSE-SLICER.txt`.
- This model set (content/models) is distributed under CC BY-SA 4.0.

Batch 9 uses only the eight exact independently named whole-node belly subdivisions below. All are credited upstream as `zanatomy` under CC BY-SA 4.0. Per-node entries are reproduced verbatim from the pinned upstream `credits.json` (SHA-256 `eae07727e53559ff4584bb10aa1955af78ebf11b8530edaaca21c28178a3116a` after LF normalization):

| Node | Proposed target | Upstream source | Upstream licence | Upstream modification note |
|---|---|---|---|---|
| `ta2-2056.l` | Occipitofrontalis frontal belly left | `zanatomy` | `CC BY-SA 4.0` | cleaned, decimated, AO baked |
| `ta2-2056.r` | Occipitofrontalis frontal belly right | `zanatomy` | `CC BY-SA 4.0` | cleaned, decimated, AO baked |
| `ta2-2057.l` | Occipitofrontalis occipital belly left | `zanatomy` | `CC BY-SA 4.0` | cleaned, decimated, AO baked |
| `ta2-2057.r` | Occipitofrontalis occipital belly right | `zanatomy` | `CC BY-SA 4.0` | cleaned, decimated, AO baked |
| `ta2-2161.l` | Digastric anterior belly left | `zanatomy` | `CC BY-SA 4.0` | cleaned, decimated, AO baked |
| `ta2-2161.r` | Digastric anterior belly right | `zanatomy` | `CC BY-SA 4.0` | cleaned, decimated, AO baked |
| `ta2-2163.l` | Digastric posterior belly left | `zanatomy` | `CC BY-SA 4.0` | cleaned, decimated, AO baked |
| `ta2-2163.r` | Digastric posterior belly right | `zanatomy` | `CC BY-SA 4.0` | cleaned, decimated, AO baked |

Bot2 baked only a uniform center-scale registration into BodyParts3D skeleton coordinates and assigned a viewer-neutral material. No other upstream node, texture, volume, or non-target asset was copied. These are authored/licensed whole-node anatomical models, not cadaver-derived segmentations and not synthetic partitions.
