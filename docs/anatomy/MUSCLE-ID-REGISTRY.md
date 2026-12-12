# Bot1 M2 muscle ID registry and visual profile contract

Status: **Bot1 canonical registry for foundation `e03d321fff2f3ee2d2e0d6ee6566c6539b008556`**.

This registry is the append-only identity source for the verified 13-muscle M2 slice. It implements
`docs/integration/M2-CONTRACTS.md §1`, `docs/integration/M2-ANATOMY-VERIFICATION.md`, and the Bot5 frozen contract in
`docs/integration/BOT5-FOUNDATION-COORDINATION.md §3.1`. It is not final M2 acceptance and grants no merge permission.

## 1. Grammar

```text
anatomy:muscle:<group-slug>[:<selectable-subdivision-slug>]:<side>
muscle-profile:<group-slug>[:<side>][:<subdivision-slug>]
```

- `<group-slug>` is lowercase kebab-case and anatomy-based.
- `<side>` is `left` or `right`. Side is **terminal** in every anatomy ID. All 13 verified muscles are paired.
- `<selectable-subdivision-slug>` is append-only and exists only for an independently meshed, registered node.
- `<subdivision-slug>` in a profile ID follows the optional side segment:
  `muscle-profile:<group>:<side>:<subdivision>`.
- Grouping keys such as `muscle-group:rotator-cuff` are **not** `AnatomyId`s and are never in the catalog.
- Runtime implementation: `src/data/muscleIds.ts` (parsing/creation), `src/data/muscleAnatomy.ts` (records),
  `src/visual-profiles.ts` (pure metadata), and `src/data/anatomy.ts` (additive catalog composition/validation).

### 1.1 Canonical parent IDs (26 selectable identities)

| Group slug | Canonical name | Left ID | Right ID |
|---|---|---|---|
| `pectoralis-major` | Pectoralis major | `anatomy:muscle:pectoralis-major:left` | `anatomy:muscle:pectoralis-major:right` |
| `latissimus-dorsi` | Latissimus dorsi | `anatomy:muscle:latissimus-dorsi:left` | `anatomy:muscle:latissimus-dorsi:right` |
| `deltoid` | Deltoid | `anatomy:muscle:deltoid:left` | `anatomy:muscle:deltoid:right` |
| `trapezius` | Trapezius | `anatomy:muscle:trapezius:left` | `anatomy:muscle:trapezius:right` |
| `supraspinatus` | Supraspinatus | `anatomy:muscle:supraspinatus:left` | `anatomy:muscle:supraspinatus:right` |
| `infraspinatus` | Infraspinatus | `anatomy:muscle:infraspinatus:left` | `anatomy:muscle:infraspinatus:right` |
| `teres-minor` | Teres minor | `anatomy:muscle:teres-minor:left` | `anatomy:muscle:teres-minor:right` |
| `subscapularis` | Subscapularis | `anatomy:muscle:subscapularis:left` | `anatomy:muscle:subscapularis:right` |
| `serratus-anterior` | Serratus anterior | `anatomy:muscle:serratus-anterior:left` | `anatomy:muscle:serratus-anterior:right` |
| `biceps-brachii` | Biceps brachii | `anatomy:muscle:biceps-brachii:left` | `anatomy:muscle:biceps-brachii:right` |
| `triceps-brachii` | Triceps brachii | `anatomy:muscle:triceps-brachii:left` | `anatomy:muscle:triceps-brachii:right` |
| `rectus-abdominis` | Rectus abdominis | `anatomy:muscle:rectus-abdominis:left` | `anatomy:muscle:rectus-abdominis:right` |
| `external-oblique` | External oblique | `anatomy:muscle:external-oblique:left` | `anatomy:muscle:external-oblique:right` |

Every pair is reciprocal via `relationships: [{ type: 'paired-with', targetId: <opposite side> }]`. There is no
`midline` muscle, no unpaired rectus abdominis, and no shared left/right mesh.

### 1.2 FMA identity mapping

Group FMA IDs are registry metadata only, so they are not duplicated as `externalIds` on both side records. Each side
record carries exactly one unique side FMA identifier, matching the verification report's explicit/ordered pairs.

| Group slug | Group FMA | Right FMA | Left FMA |
|---|---|---|---|
| `pectoralis-major` | `fma9627` | `fma13373` | `fma13374` |
| `latissimus-dorsi` | `fma13357` | `fma13358` | `fma13359` |
| `deltoid` | `fma32521` | `fma32542` | `fma32543` |
| `trapezius` | `fma9626` | `fma13419` | `fma13420` |
| `supraspinatus` | `fma9629` | `fma32544` | `fma32545` |
| `infraspinatus` | `fma32546` | `fma32547` | `fma32548` |
| `teres-minor` | `fma32550` | `fma32553` | `fma32554` |
| `subscapularis` | `fma13413` | `fma13414` | `fma13415` |
| `serratus-anterior` | `fma13397` | `fma13398` | `fma13399` |
| `biceps-brachii` | `fma37670` | `fma37671` | `fma37672` |
| `triceps-brachii` | `fma37688` | `fma37689` | `fma37690` |
| `rectus-abdominis` | `fma9628` | `fma13377` | `fma13378` |
| `external-oblique` | `fma13335` | `fma13336` | `fma13337` |

Biceps head FMA IDs `fma37683` (long) and `fma37682` (short), and triceps head FMA IDs `fma37692` (long),
`fma37693` (medial), and `fma37694` (lateral), are recorded as descriptive-region labels only. No head has an
independent Bot2 mesh at this SHA, so no head is a selectable ID.

## 2. Selectability and subdivisions

At this SHA, **only the 26 parent IDs are selectable**. All muscle records have `selectable: true`,
`assetReadiness: 'planned'`, `meshAssociations: []`, no `parentId`, and no `subdivisionRole`. Bot2 must supply an
independent mesh/node before any subdivision is promoted to `selectable: true`.

| Group | Anatomically legitimate candidate subdivision slugs | Current status |
|---|---|---|
| `pectoralis-major` | `clavicular`, `sternocostal` | Descriptive regions; variable `abdominal` part descriptive/optional only |
| `deltoid` | `anterior`, `middle`, `posterior` | Descriptive regions; one combined mesh exposes the parent only |
| `trapezius` | `descending`, `transverse`, `ascending` | Descriptive fiber regions only |
| `biceps-brachii` | `long`, `short` | Descriptive heads only; no independent mesh registered |
| `triceps-brachii` | `long`, `medial`, `lateral` | Descriptive heads only; no independent mesh registered |

If a future mesh-backed subdivision is accepted, its ID is side-terminal, for example
`anatomy:muscle:deltoid:anterior:left`, with `parentId` set to `anatomy:muscle:deltoid:left`,
`subdivisionRole: 'selectable-head'`, `assetReadiness: 'available'`, and exactly one registered mesh association.

### 2.1 Never selectable in M2

- Rectus abdominis tendinous intersections or “six-pack” segments.
- Serratus anterior digitations, rib slips, and superior/intermediate/inferior fiber regions.
- Latissimus dorsi fiber-orientation regions or costal/vertebral/scapular attachment regions.
- Subscapularis upper/lower fiber descriptions.
- Aponeuroses, inguinal ligament, tendons, ligaments, linea alba, pyramidalis, and lesser tubercle.
- Aliases, lesson groupings, rotator cuff as a group, provisional IDs, and any muscle outside the verified 13
  (including masseter, temporalis, pterygoids, brachialis, internal oblique, transversus abdominis, gluteal muscles,
  gastrocnemius, and soleus).

Rotator cuff membership is exactly `supraspinatus`, `infraspinatus`, `teres-minor`, and `subscapularis`. It is recorded
as the non-catalog key `muscle-group:rotator-cuff`; deltoid, teres major, and coracobrachialis are excluded.

## 3. Visual profiles

Each parent record has `visualProfileId: muscle-profile:<group>:<side>`; the 26 exact IDs are generated in
`src/visual-profiles.ts` and looked up only through `getMuscleVisualProfile(profileId)` /
`requireMuscleVisualProfile(profileId)`. There is no display-name lookup and no subdivision profile at this SHA.

Profiles contain only anatomy-appropriate material **intent**: `baseColorFamily`, `fiberDirectionHint`, `gloss`,
`subsurfaceFeel`, and `tendonAccent`. Bot4 owns all Three.js material implementation, opacity scaling, and disposal.
`src/visual-profiles.ts` contains no `three` import, material class, or numeric color.

## 4. Provenance

All displayed anatomical claims are reviewed and HTTPS-sourced from `M2-ANATOMY-VERIFICATION.md`. Reference IDs are
unique across the whole catalog. Claim fields extend the skeleton union with `origin`, `insertion`, `action`,
`innervation`, `subdivision`, and `relationship`; validation rejects HTTP URLs, invalid statuses, empty `supports`,
unsupported or missing claim fields, duplicate reference IDs, and duplicate external identifiers.

| Source ID | Reference |
|---|---|
| S1 | https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax |
| S2 | https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs |
| S3 | https://www.ncbi.nlm.nih.gov/books/NBK525991/ |
| S4 | https://www.ncbi.nlm.nih.gov/books/NBK448120/ |
| S5 | https://www.ncbi.nlm.nih.gov/books/NBK537056/ |
| S6 | https://www.ncbi.nlm.nih.gov/books/NBK518994/ |
| S7 | https://www.ncbi.nlm.nih.gov/books/NBK441844/ |
| S8 | https://www.ncbi.nlm.nih.gov/books/NBK531457/ |
| S9 | https://www.ncbi.nlm.nih.gov/books/NBK519538/ |
| S10 | https://www.ncbi.nlm.nih.gov/books/NBK536996/ |
| S11 | https://www.ncbi.nlm.nih.gov/books/NBK537153/ |
| S12 | https://www.ncbi.nlm.nih.gov/books/NBK525975/ |
| S13 | FMA via EBI OLS4: `https://www.ebi.ac.uk/ols4/api/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252F<fma-id>` |

## 5. Catalog boundary and downstream handoff

- `structures` remains the unchanged 242-record BodyParts3D skeleton array; its IDs, FMA mappings, and mesh URLs are
  untouched. `allStructures = [...structures, ...muscleStructures]` is passed to `createAnatomyCatalog`.
- Skeleton tests in `tests/anatomy-identity.spec.ts` remain unchanged and authoritative for the skeleton.
- Bot2: every runtime manifest `structureId` must be one of the 26 IDs above; each `sourceMeshId` must be unique and
  non-colliding with BodyParts3D. Do not emit subdivision IDs until the corresponding mesh is registered here.
- Bot3: curriculum `structureIds` use these exact IDs and may reference descriptive regions for teaching only.
- Bot4: resolve material intent by the record's `visualProfileId`; do not parse display names.
- Bot6: no final acceptance is claimed by this registry. Final QA must verify real meshes and the full integration.
