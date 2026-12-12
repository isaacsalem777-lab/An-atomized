# lucgrn3/anatomy-models credits retained for Batches 4 and 5

Source: <https://github.com/lucgrn3/anatomy-models>
License: CC BY-SA 4.0 (<https://creativecommons.org/licenses/by-sa/4.0/>), full text in `LUCGRN3-LICENSE.txt`.

Upstream notices retained verbatim from `credits.json`:

- Z-Anatomy - The libre 3D atlas of anatomy - CC BY-SA 4.0 (Gauthier Kervyn, Marcin Zielinski). Models modified.
- BodyParts3D, (c) The Database Center for Life Science, licensed under CC BY-SA 2.1 Japan. Models modified.
- NIH 3D (3d.nih.gov), 'Human Skeleton' series by My Segmenter, CC BY 4.0. Meshes registered and modified.
- Sketchfab models under CC BY 4.0 by ebauer4 (Elon University), usf-idex-access3d (University of South Florida) and OSU.Multimedia (The Ohio State University). Meshes registered and modified.
- Open Anatomy Project inner ear atlas (Surgical Planning Laboratory, Brigham and Women's Hospital): distributed under the 3D Slicer License; Part B is reproduced in `LUCGRN3-LICENSE-SLICER.txt`.
- This model set (content/models) is distributed under CC BY-SA 4.0.

Batch 4 uses only these exact whole-muscle nodes, each credited upstream as `ours` under CC BY-SA 4.0. Batch 5 additionally uses exact TA2 nodes credited as `ours` (CC BY-SA 4.0), `bp3d` (BodyParts3D CC BY-SA 2.1 Japan) and `openanatomy` (3D Slicer License); per-node credits are retained in `m3-head-neck-batch5.manifest.json` and `head-neck-lucgrn3-batch5-source-mapping.json`:

| Node | Target | Upstream modification note |
|---|---|---|
| `ta2-2089.l` / `ta2-2089.r` | Auricularis anterior left/right | modelled: fan from the temporal fascia to the spine of the helix; sculpt pass (voxel remesh 0.5 mm, smoothed) |
| `ta2-2090.l` / `ta2-2090.r` | Auricularis superior left/right | modelled: fan from the epicranial aponeurosis to the cranial surface of the auricle; sculpt pass (voxel remesh 0.5 mm, smoothed) |
| `ta2-2091.l` / `ta2-2091.r` | Auricularis posterior left/right | modelled: strap from the mastoid process to the ponticulus of the concha; sculpt pass (voxel remesh 0.5 mm, smoothed) |

Bot2 baked only a uniform center-scale registration into BodyParts3D skeleton coordinates and assigned a viewer-neutral material. No other upstream node, texture, volume, or non-target asset was copied.
