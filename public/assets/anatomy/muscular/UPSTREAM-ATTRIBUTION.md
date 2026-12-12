# Upstream attribution — muscular runtime GLB

The GLB bundles in this directory derive from the Z-Anatomy `MuscularSystem100.fbx` model (`PC-Version`).

Required upstream attribution, reproduced from `UPSTREAM-LICENSE.txt`:

- **BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan**
- **Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0**

Z-Anatomy author: **Lluís Vinent Juanico** and contributors.

- Source: https://github.com/LluisV/Z-Anatomy/tree/PC-Version
- Model: https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/Resources/Models/FBX/MuscularSystem100.fbx
- License: https://creativecommons.org/licenses/by-sa/4.0/
- Upstream license file: `UPSTREAM-LICENSE.txt`

- `muscular.glb` merges source components into whole-muscle meshes by side.
- `upper-arm-heads.glb` exports each original biceps and triceps head as its own mesh.
- `pectoralis-parts.glb` exports each original clavicular, sternocostal, and abdominal pectoralis major part as its own mesh. The source represents the variable abdominal part on both sides. Part classifications follow [FIPAT Terminologia Anatomica 2, terms 2302–2304](https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf).
- `shoulder-back-parts.glb` exports the bilateral clavicular, acromial, and scapular spinal deltoid parts and the descending, transverse, and ascending trapezius parts. Part classifications follow [FIPAT Terminologia Anatomica 2, terms 2453–2455 and 2227–2229](https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf).
- `gastrocnemius.glb` exports the four original medial and lateral head meshes. Each whole-muscle selection references its two same-side heads without storing duplicate geometry. The separately modeled bursae and shared calcaneal tendon are outside these muscle geometry associations. Identities follow [FIPAT Terminologia Anatomica 2, terms 2657–2659](https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf).
- `lower-leg-muscles.glb` exports the separate whole-muscle meshes for left and right soleus and tibialis anterior. No muscle body was reconstructed. The shared calcaneal tendon, tibialis anterior tendon sheath, and tibialis anterior bursa were excluded as distinct structures. Identities follow [FIPAT Terminologia Anatomica 2, terms 2644 and 2660](https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf).
- `jaw-muscles.glb` exports bilateral whole temporalis and medial pterygoid, plus superficial and deep masseter parts and superior and inferior lateral pterygoid heads. Whole masseter and lateral pterygoid select the two corresponding source components on the same side. The FBX supplies only a combined medial pterygoid node on each side, so its named heads remain geometry gaps. The source-model masseter union draws only from its two original parts. The FBX does not identify a separate coronoid division. Identities follow [FIPAT Terminologia Anatomica 2, terms 2105–2115](https://cdn.dal.ca/content/dam/dalhousie/pdf/library/FIPAT/TA2/FIPAT-TA2-Part-2.pdf).

All bundles bake the same uniform center and scale into BodyParts3D skeleton coordinates and use neutral materials.
The derivatives are distributed under CC BY-SA 4.0. The subdivision manifests record exact source and runtime node paths.
- `facial-expression.glb` bundles bilateral zygomaticus major, zygomaticus minor, and buccinator. The derivative uses the same pinned Z-Anatomy FBX, alignment, licenses, and required BodyParts3D credit as the jaw bundle.
- `eyelid-muscles.glb` provides the independent orbital and palpebral source meshes of bilateral orbicularis oculi and reuses those same meshes for the corresponding whole selections.
- `lip-closure.glb` combines the two pinned orbicularis oris source halves into one unpaired selectable whole without adding fabricated geometry. Marginal and labial parts lack dedicated nodes.
- `eye-movement.glb` preserves six bilateral extraocular muscle pairs from the pinned dataset. Separate tarsi, tendon ring, and trochlea nodes are excluded from selectable muscle coverage.
- `upper-eyelid-elevation.glb` preserves bilateral levator palpebrae superioris. `breathing-muscles.glb` uses the single pinned diaphragm mesh, excluding diaphragmatic fascia.

## Source-specific notices

- [BodyParts3D 4.0](BP3D4-LICENSE-NOTICE.md)
- [Open Anatomy Project LUCGRN3](LUCGRN3-CREDITS.md)
- [LUCGRN3 batch 7](LUCGRN3-BATCH7-CREDITS.md), [batch 8](LUCGRN3-BATCH8-CREDITS.md), and [batch 9](LUCGRN3-BATCH9-CREDITS.md)
- [Z-Anatomy trunk batch](TRUNK-BATCH1-CREDITS.md)
