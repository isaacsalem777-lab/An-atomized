# Milestone 2 interface contracts

Status: **proposed contract — anatomy scope verified; pending owner acknowledgement**.

> Phase 2 update: contracts must now be applied to the Codex foundation `codex/an-atomized-p0 @ 0b8dd33`, not Kilo
> `262c21a`. See `PHASE2-OWNERSHIP-AND-CONTRACTS.md` for the current 11-role ownership map, contribution
> reconciliation, and frozen-contract checklist. The product owner explicitly waived the all-22 ASCII requirement for
> this exact foundation; see `PRODUCT-OWNER-AMENDMENT.md`. The static title identity is frozen instead, pending Bot6
> verification.

These contracts are the pre-implementation handoffs between Bot1, Bot2, Bot3, Bot4, Bot8, Bot9, and Kilo. They are
deliberately restrictive: M2 is a vertical slice, not a redesign of the app shell or persistence layer.

## 1. Bot1 ↔ Bot2 / Bot3 / Bot4: identifiers, profiles, and anatomical truth

### 1.1 Stable ID grammar

New selectable muscle IDs use the existing `AnatomyId` namespace and validator:

```text
anatomy:muscle:<group-slug>[:<selectable-subdivision-slug>]:<side>
```

> **2026-11-25 Bot5 reconciliation:** The older `[:side][:<selectable-subdivision-slug>]` grammar was stale and is
> superseded by the side-terminal shape used in the examples, `INTERFACE-RECONCILIATION.md`, and
> `STABILIZATION-PLAN.md`. No role may implement the old order.

Rules:
- `<group-slug>` is lowercase kebab-case, stable, and anatomy-based (for example `pectoralis-major`, `deltoid`,
  `supraspinatus`).
- `<side>` is `left` or `right` for paired muscles. All 13 required muscles are treated as paired unless the
  anatomy verification report provides authoritative evidence otherwise.
- `<selectable-subdivision-slug>` exists only for a subdivision that is both anatomically legitimate and backed by
  its own mesh/node.
- Group labels such as `deltoid` or `rotator cuff` are lesson groupings, not selectable `AnatomyId`s. Use a separate
  non-catalog key such as `muscle-group:deltoid` for grouping.
- IDs are append-only. Renaming or removing an ID requires an explicit contract amendment and a migration note.

Examples of the intended shape, subject to anatomy verification:

```text
anatomy:muscle:pectoralis-major:left
anatomy:muscle:pectoralis-major:right
anatomy:muscle:deltoid:anterior:left
anatomy:muscle:supraspinatus:right
```

### 1.2 Selectable vs descriptive subdivisions

`AnatomyStructure` gains a muscle extension owned by Bot1:

```ts
type MuscleStructureExtension = {
  readonly aliases?: readonly string[]
  readonly parentId?: AnatomyId
  readonly subdivisionRole?: 'selectable-head' | 'descriptive-region'
  readonly selectable: boolean
  readonly descriptiveRegions?: readonly { readonly id: string; readonly label: string }[]
  readonly origin?: string
  readonly insertion?: string
  readonly actions?: {
    readonly primary: readonly string[]
    readonly secondary?: readonly string[]
  }
  readonly innervation?: string
  readonly visualProfileId?: string
  readonly assetReadiness?: 'planned' | 'available'
}
```

Hard rules:
- A record with `selectable: false` must not enter `anatomyCatalog.structuresById`, search results, selection
  handlers, challenge questions, or progress mastery maps.
- Descriptive fiber regions and tendinous intersections are stored in `descriptiveRegions` only when authoritative;
  they are never advertised as selectable structures.
- A combined mesh cannot back multiple selectable subdivision IDs. If one mesh contains all deltoid heads, expose
  the parent deltoid ID only and describe heads as non-selectable regions.
- The anatomy verification report is authoritative for which subdivisions pass this test.

### 1.3 Provenance

The current `AnatomyReference.supports` union is `'location' | 'function'`. Bot1 may extend it to include:

```text
'origin' | 'insertion' | 'action' | 'innervation' | 'subdivision' | 'relationship'
```

Rules:
- HTTPS URLs only; `reviewStatus: 'reviewed'` required for every claim that is displayed as fact.
- Prefer OpenStax Anatomy & Physiology 2e, NCBI Bookshelf, FMA/NCI terminology sources, and recognized anatomy
  references identified by the anatomy researcher.
- `createAnatomyCatalog` validation must reject references that support fields not present on the record, invalid
  statuses, HTTP URLs, empty `supports`, and duplicate reference IDs across structures.
- Skeleton reference tests remain authoritative. Changing them to weaken provenance is forbidden; only scope counts
  may be adjusted for the enlarged catalog.

### 1.4 Skeleton preservation

- The 242 BodyParts3D skeleton structures and their mesh associations remain byte-stable in behavior.
- `tests/anatomy-identity.spec.ts` count assertions must be scoped to the skeleton system/subtree after muscles are
  added, not deleted or broadened into meaningless totals.
- `anatomyIds` bone entries and legacy FMA mappings remain unchanged.

### 1.5 Visual profiles

Bot1 owns `visualProfileId` keys, separate from `AnatomyId`:

```text
muscle-profile:<group-slug>[:<side>][:<subdivision-slug>]
```

Profiles describe anatomy-appropriate material intent only: base color family, fiber direction hint, relative
gloss/subsurface feel, and tendon accent. Bot4 owns the actual Three.js implementation. Bot8 may consume profile
metadata for optional effects but must not redefine it.

### 1.6 Verified anatomical scope

The independent anatomy report is `docs/integration/M2-ANATOMY-VERIFICATION.md`. It is authoritative for M2 scope.

Confirmed:
- all 13 required muscles are paired; left and right must be distinct identities and distinct meshes;
- canonical labels and FMA IDs follow the verification report;
- rotator cuff membership is limited to supraspinatus, infraspinatus, teres minor, and subscapularis.

Anatomically legitimate component candidates:
- pectoralis major: clavicular head, sternocostal head;
- deltoid: anterior/clavicular, middle/acromial, posterior/spinal;
- trapezius: descending/upper, transverse/middle, ascending/lower;
- biceps brachii: long head, short head;
- triceps brachii: long head, medial head, lateral head.

A candidate becomes selectable only when Bot2 supplies an independent mesh/node and Bot1 registers it with
`selectable: true`. Otherwise it remains a descriptive region on the parent muscle. Pectoralis major abdominal
part is FMA-recognized but variable; store it as descriptive/optional and do not make it selectable in the initial
slice without an explicit mesh-backed amendment.

Never selectable in M2:
- rectus abdominis tendinous intersections or “six-pack” segments;
- serratus anterior digitations, rib slips, or superior/intermediate/inferior fiber regions;
- latissimus dorsi fiber-orientation regions;
- aponeuroses, ligaments, or tendinous structures;
- aliases or lesson groupings.

## 2. Bot2 ↔ Bot4: mesh IDs, hierarchy, asset loading, and licensing

### 2.1 Asset manifest

Bot2 delivers `public/assets/anatomy/muscular/manifest.json`:

```ts
type MuscularAssetManifest = {
  dataset: string
  version: string
  retrieved: string
  license: string
  licenseUrl: string
  credit: string
  runtime: {
    bytes: number
    sha256: string
  }
  meshes: readonly {
    assetId: string
    structureId: string          // must be a selectable Bot1 AnatomyId
    sourceMeshId: string         // value used in AnatomyStructure.meshAssociations
    nodePath?: string            // required when a container holds named child meshes
    format: 'glb' | 'gltf' | 'obj'
    url: string                  // repo-relative public asset URL
    laterality: 'left' | 'right'
    subdivisionOf?: string       // parent AnatomyId, only for selectable subdivisions
    triangles?: number
    sha256: string
    licenseId: string
  }[]
}
```

Rules:
- One selectable `structureId` per mesh/node. Multiple `MeshAssociation`s for one structure are allowed only for
  intentional distinct parts and must be documented.
- `sourceMeshId` is unique across the whole catalog. It must not collide with BodyParts3D source mesh IDs.
- `assetId` is stable and independent of filenames so files can be reorganized without breaking catalog identity.
- Every asset has an explicit license source, URL, and attribution entry in `docs/assets/MUSCULAR-ASSET-MANIFEST.md`.
- No proprietary ASTRAL CHAIN assets. Original assets may be CC0; third-party assets must permit redistribution and
  be attributed exactly as required.

### 2.2 Loading contract

- Bot2 does not edit `Viewport.tsx` or `anatomy.ts`.
- Bot1 records the manifest's mesh entries as `MeshAssociation`s on the corresponding selectable structures.
- Bot4 loads them through the existing catalog path (`anatomyCatalog.meshAssociationsById`), extending the loader
  only for the declared formats.
- Failed loads must not be cached as success; retry UI and honest status remain.
- All loaded geometry/material/texture resources remain viewer-owned and must be disposed exactly once. Effects and
  caches must not double-dispose them.

## 3. Bot3 ↔ Kilo: objectives, lesson structure, and content truth

### 3.1 Curriculum module

Bot3 delivers `src/data/muscularCurriculum.ts`:

```ts
type MuscularConceptSection = {
  readonly id: string
  readonly title: string
  readonly body: readonly string[]
  readonly sourceIds: readonly string[]
}

type MuscularLessonContent = {
  readonly lessonId: string
  readonly chapterId: 2
  readonly objectives: readonly string[]
  readonly conceptSections: readonly MuscularConceptSection[]
  readonly structureIds: readonly AnatomyId[]
  readonly practicePrompt: string
  readonly challengeType: 'identification'
}
```

Required intro concepts, with reviewed sources:
- skeletal muscle organization;
- fascicle → fiber → myofibril → sarcomere hierarchy;
- actin and myosin;
- ATP and contraction;
- neuromuscular activation;
- motor units;
- origins, insertions, and actions.

Required structure coverage:
- content for all 13 required muscles and every selectable subdivision registered by Bot1;
- no fabricated anatomy in fallback content;
- common confusions only when supported by the cited source.

### 3.2 Lesson-flow contract

- Muscular lessons use Learn → Practice → Challenge → Completion with the existing `ChallengePhase` union.
- Skeletal sections keep direct identification entry. Do not convert Skull to learn-first in M2.
- Kilo consumes curriculum by `lessonId`; no anatomy text is hardcoded into `App.tsx`, `LessonView.tsx`, or CSS.
- `getStructureLearningContent` may be extended additively with concept sections and source IDs, but existing
  callers must continue to work.

## 4. Bot4 ↔ Bot8: viewer/effects boundary and layer behavior

### 4.1 Viewer props

Bot4 extends `ViewportProps` additively. Existing props keep current defaults and behavior.

```ts
type AnatomyLayer = 'skeleton' | 'muscular' | 'both'

type M2ViewportProps = {
  readonly layer?: AnatomyLayer                 // default: 'skeleton'
  readonly onLayerChange?: (layer: AnatomyLayer) => void
  readonly muscleOpacity?: number               // 0–1, default 1
  readonly showTendonAccents?: boolean          // default true when profile supplies them
}
```

E2E-facing attributes:
- `data-layer` — active layer;
- `data-muscular-ready` — `true` only when every visible selectable muscle mesh is loaded;
- `data-muscular-visible-count`;
- `data-muscular-selected-id`.

Expected behavior:
- layer toggle is independent from skeleton visibility;
- `both` allows skeleton/muscular interaction without treating the skeleton as muscle;
- hide/show, isolate, show-all, search, zoom, and camera controls work in the active layer;
- isolating a muscle does not silently delete skeleton state; returning to `both` restores prior visibility;
- reduced-motion preference disables nonessential animation.

### 4.2 Effects ownership

Bot8 exports factories only. Bot4 decides mounting.

Rules:
- One `EffectClock` driven by the viewer's `useFrame`; no per-effect RAF loops.
- Effects own only materials/geometries they create. They never dispose shared anatomy model resources.
- Outline/glow shells may intentionally share source geometry but must dispose only their own material.
- Effect materials use transparent/depth-aware settings and must not mutate base anatomy materials.
- Effects are opt-in and must not obscure identification cues. Nonessential effects are disabled under reduced motion.
- Bot8 does not import or edit `Viewport.tsx`; Bot4 does not edit `src/effects/**`.

## 5. Bot9: measured benchmarking contract

Bot9 owns `scripts/measure-performance.mjs` and `measurements/**`.

Required metrics, measured on approved baseline and final candidate with the same harness:
- title-screen initial JS transferred bytes;
- whether Three.js remains out of the title-screen entry bundle;
- muscular asset request count for first load and three remounts;
- time to `data-muscular-ready=true` on first viewer entry and after remount;
- JS heap growth across three remount cycles;
- frame p50/p95 and count of frames over 32 ms in a fixed sample;
- long-task or React-update metrics only if the same method is used for both runs.

Default regression budget, subject to Bot9 baseline confirmation:
- title JS transferred bytes no more than +5%;
- frame p95 no more than +5 ms;
- heap growth no more than +5% across three remounts;
- duplicate muscular asset requests after warm cache = 0;
- no P1 memory/resource-lifecycle finding.

No estimated improvements may be reported. Noisy metrics must include sample counts and an explicit "no claim"
statement when inconclusive.

## 6. Frozen contracts

The following are not negotiable inside M2 without an explicit amendment and Bot6 review:

- storage key `an-atomized-progress`;
- accuracy as a `0–1` fraction in all new writes;
- `durationMs` as total elapsed session time;
- average time displayed in seconds;
- migration only with explicit legacy markers or corroborating counts;
- single primary Start action on the title screen;
- all 22 ASCII Magic animations — **waived only for the exact Codex foundation `0b8dd33` by
  `PRODUCT-OWNER-AMENDMENT.md`**; the static `title-skull.webp` specimen, telemetry, and one Start action are frozen
  in its place and Bot6 must verify them;
- direct identification entry for skeletal sections;
- no merge/push to primary `main`/`master` without explicit authorization.
