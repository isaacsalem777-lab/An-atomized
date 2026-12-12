# BodyParts3D 4.0 source notice (Bot2 Batch 6)

Batch 6 geometry is derived from the reusable BodyParts3D 4.0 cache at
`checkout/-bp3d-cache\isa\isa_BP3D_4.0_obj_99\` and the ontology tables
downloaded once into `checkout/-bp3d-cache\`.

Current upstream notice (Kilo `docs/m3/bp3d-bot2-handoff.md`, source
`https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/`, README dated
2025-02-27):

> BodyParts3D, © The Database Center for Life Science, licensed under
> CC Attribution 4.0 International (CC BY 4.0).
> https://creativecommons.org/licenses/by/4.0/
> doi:10.1093/nar/gkn613

The OBJ headers also carry the legacy notice
“BodyParts3D, (c) The Database Center for Life Science licensed under
CC Attribution-Share Alike 2.1 Japan”. The current official licence page states
that CC BY 4.0 supersedes that legacy text; both notices are retained here for
provenance.

Bot2 did not download the 136 MB dataset again, did not re-extract it, and did
not modify the cache. Only the already-extracted OBJ nodes named in
`m3-head-neck-batch6.manifest.json` were read, transformed with Kilo's validated
center/uniform-scale alignment, and exported into one new GLB. No runtime file,
lesson registry entry, or coverage claim is implied.
