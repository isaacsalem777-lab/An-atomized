# M3 Bot1 anatomical reference inventory — feasibility research

Status: **preparation-only research artifact**. Not an approved contract, not implementation authorization, and not a Bot2/Bot3 dependency.

> This is feasibility research, not an approved contract or implementation authorization.

## 0. Worktree verification before authoring

Before writing this document, the assigned worktree was verified read-only:

| Check | Verified value |
|---|---|
| Worktree root | `research-inputs/worktrees/m3-bot1-inventory` |
| Branch | `m3/bot1-inventory` |
| HEAD | `c6ac3ee8b9570d6302bc9fa6c7e2cbf88a1adff7` |
| `git status --porcelain=v1 --untracked-files=all` | clean at initial authoring; later Bot1 draft files remain untracked and are not part of this reconciliation commit |

No other worktree, checkout, ref, branch, remote, build, test, or server was modified for this assignment. The required Bot5 and Bot10 documents were read at the exact pinned commits recorded in `M3-BOT1-TA2-FMA-RECONCILIATION.md`; the dirty `autonomous/overnight-2026-11-22` checkout at `8f3ffbe` was not inspected.

## 1. Purpose and authority

This document prepares a comprehensive, source-backed anatomical reference inventory for M3 Bot1 feasibility. It distinguishes:

- **verified anatomical facts** from **uncertain, variable, or disputed claims**;
- **whole muscles** from **heads/bellies/parts**, **groupings**, **aliases**, and **non-muscular structures**;
- **bilateral**, **unpaired**, **sex-specific**, **grouping**, and **variable** identities;
- the current M2 baseline from future gap candidates.

Per the Bot5/Bot10 reconciliation recorded in `M3-BOT1-TA2-FMA-RECONCILIATION.md`, **Terminologia Anatomica 2 (TA2) is primary for names and hierarchy**, **FMA is a cross-reference ontology only**, and the existing grammar `anatomy:muscle:<group>[:<subdivision>]:<side>` remains controlling for app identity syntax.

It does **not**:

- propose a fixed catalog size or numeric target;
- authorize expansion of production scope;
- assign IDs for implementation;
- require Bot2 meshes or Bot3 lessons before research can proceed;
- modify existing M2 contracts or verification files.

Current local baseline files read for context: `src/data/muscleIds.ts`, `src/data/muscleAnatomy.ts`, `src/data/muscularCurriculum.ts`, `src/data/skeletalLessons.ts`, `docs/integration/M2-ANATOMY-VERIFICATION.md`, and `docs/integration/M2-CONTRACTS.md`.

## 2. Exact source register

| ID | Source | Exact URL / identifiers | Claims used |
|---|---|---|---|
| S1 | OpenStax, *Anatomy and Physiology 2e*, §11.3 “Axial Muscles of the Head, Neck, and Back” | https://openstax.org/books/anatomy-and-physiology-2e/pages/11-3-axial-muscles-of-the-head-neck-and-back | Facial-expression muscles; extrinsic eye muscles; mastication muscles; extrinsic tongue muscles; suprahyoid/infrahyoid muscles; sternocleidomastoid; scalenes; splenius capitis/cervicis; semispinalis capitis; longissimus capitis; erector spinae regional columns; transversospinales; multifidus; interspinales; intertransversarii. |
| S2 | OpenStax, *Anatomy and Physiology 2e*, §11.4 “Axial Muscles of the Abdominal Wall and Thorax” | https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax | Four paired anterolateral abdominal muscles; rectus tendinous intersections as collagen bands; quadratus lumborum; psoas major and iliacus in posterior abdominal wall; diaphragm as one thoracoabdominal sheet; external, internal, and innermost intercostals; pelvic diaphragm; perineal muscles and sex-associated muscles. |
| S3 | OpenStax, *Anatomy and Physiology 2e*, §11.5 “Muscles of the Pectoral Girdle and Upper Limbs” | https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs | Pectoral girdle positioning muscles; humerus movers; rotator cuff membership; forearm flexors/extensors/pronators/supinator; extrinsic wrist/hand muscles; intrinsic thenar/hypothenar/intermediate hand muscles. |
| S4 | OpenStax, *Anatomy and Physiology 2e*, §11.6 “Appendicular Muscles of the Pelvic Girdle and Lower Limbs” | https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs | Iliopsoas grouping; gluteal and deep hip rotators; adductors; quadriceps femoris as four muscles; hamstrings; lower-leg compartments; superficial/deep posterior leg muscles; intrinsic-foot organization; fibularis tertius and plantaris variability. |
| S5 | FMA via EBI OLS4 | Term URL pattern: `https://www.ebi.ac.uk/ols4/api/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252F<fmaID>`<br>Example: https://www.ebi.ac.uk/ols4/api/ontologies/fma/terms/http%253A%252F%252Fpurl.org%252Fsig%252Font%252Ffma%252Ffma9627<br>Exact search: `https://www.ebi.ac.uk/ols4/api/search?q=<term>&ontology=fma&rows=20&exact=true` | FMA preferred labels, English synonyms, Latin/non-English equivalents, hierarchy, right/left child classes, part relations, and component identities. |
| S6 | Existing M2 StatPearls/NCBI source register | Recorded in `docs/integration/M2-ANATOMY-VERIFICATION.md`: NBK525991, NBK448120, NBK537056, NBK518994, NBK441844, NBK531457, NBK519538, NBK536996, NBK537153, NBK525975 | Previously reviewed origin/insertion/action/innervation, head/subdivision, and variation claims for the current 13 muscles. Used only as baseline context. |
| S7 | Additional StatPearls chapters identified via NCBI E-utilities | “Anatomy, Thorax: Diaphragm” — https://www.ncbi.nlm.nih.gov/books/NBK519558/<br>“Anatomy, Abdomen and Pelvis: Pelvic Floor” — https://www.ncbi.nlm.nih.gov/books/NBK482200/<br>“Anatomy, Abdomen and Pelvis: Levator Ani Muscle” — https://www.ncbi.nlm.nih.gov/books/NBK556078/<br>“Anatomy, Head and Neck, Eye Extraocular Muscles” — https://www.ncbi.nlm.nih.gov/books/NBK519565/ | Chapter titles and NBK identifiers were verified through NCBI E-utilities. Full chapter bodies were not used because NCBI returned a reCAPTCHA challenge in this session. These are candidate provenance sources, not sources for new body-text claims in this document. |
| S8 | M2 local verification/contract baseline | `docs/integration/M2-ANATOMY-VERIFICATION.md`; `docs/integration/M2-CONTRACTS.md`; `src/data/muscleAnatomy.ts`; `src/data/muscleIds.ts` | Current 13-group scope, ID grammar, paired-only baseline, subdivision policy, never-selectable structures, and provenance constraints. |

Access limitations:

- Web search failed with HTTP 402 during preparation.
- NCBI Bookshelf HTML was blocked by reCAPTCHA; only E-utilities metadata was used.
- Terminologia Anatomica proper was not directly accessible. FMA Latin equivalents are recorded as terminology crosswalks, not as independent TA citations.
- OpenStax prose names most structures used below; FMA supplies canonical labels, IDs, synonyms, Latin equivalents, laterality children, and part relationships.

## 3. Inclusion and exclusion rules

### 3.1 Include as a candidate whole-muscle identity when

1. FMA represents the entity as a `Muscle organ` or an equivalent named muscle class, not merely tissue, fascia, tendon, fasciculus, nerve, vessel, or region.
2. The entity is named in at least one authoritative source: OpenStax, StatPearls/NCBI, or FMA.
3. A stable FMA identifier and preferred label exist.
4. Laterality is classified from evidence:
   - **Bilateral/paired**: explicit right and left FMA child classes exist, or the source describes a pair.
   - **Unpaired/midline**: a single FMA class has no right/left children and the source describes one organ, e.g. `fma13295` Diaphragm.
   - **Sex-specific/sex-associated**: sources distinguish male/female forms, e.g. male/female bulbospongiosus or female sphincter urethrovaginalis.
   - **Grouping**: an organ cluster or source-level grouping, e.g. quadriceps femoris, hamstrings, iliopsoas, rotator cuff.
   - **Variable**: source explicitly reports absence or anatomical variation.

### 3.2 Include as a recognized head, belly, or part when

The component is named as a head, belly, or part by FMA `regional_part`/`constitutional_part` or by authoritative prose. Examples include long head of biceps brachii, anterior belly of digastric, and medial head of gastrocnemius.

A component is a **candidate selectable subdivision** only if all of the following are true:

- it is an anatomically legitimate head/belly/part;
- it has an independent mesh/node;
- it is explicitly registered as selectable;
- the parent-child relationship is explicit.

Otherwise it remains descriptive. A combined mesh must not back multiple subdivision identities.

### 3.3 Exclude as selectable muscle identities

- aliases, Latin equivalents, eponyms, and lesson labels;
- tendinous intersections, aponeuroses, ligaments, retinacula, fasciae, central tendon, and muscle fasciculi;
- fiber-orientation zones and generic upper/middle/lower zones unless backed by a named FMA part;
- serratus anterior digitations or rib slips;
- collective group names used as if they were single muscles;
- segmental FMA instances such as numbered intercostals or individual T1–T2 interspinales unless a later scope explicitly defines that granularity;
- variable or absent structures as universally present default identities without presence/role annotation.

No numeric catalog target is inferred from these rules.

## 4. Identity vocabulary

| Term | Meaning | Examples |
|---|---|---|
| Whole muscle | Anatomical muscle organ suitable for identity-level reference | Biceps brachii `fma37670`, diaphragm `fma13295` |
| Head / belly / part | Anatomically named component of one parent muscle | Long head of biceps brachii `fma37683`, anterior belly of digastric `fma46302` |
| Descriptive region | Clinically useful but non-selectable zone | Serratus anterior superior/intermediate/inferior fiber descriptions |
| Grouping | Collective name, not one selectable muscle | Quadriceps femoris `fma22428`, hamstrings, rotator cuff |
| Alias / synonym | Alternate label for the same identity | Peroneus longus for fibularis longus; Deltoideus for deltoid |
| Variable structure | Source-supported presence variation | Fibularis tertius, plantaris, pyramidalis |
| Non-muscular derivative | Excluded from selectable catalog | Central tendon `fma58279`, inguinal ligament, rectus tendinous intersections |

## 5. Canonical reference inventory

Alias strings below are **representative verified FMA annotations**, not exhaustive alias dumps. Full alias capture should be generated from FMA `synonym` and `non-English equivalent` fields rather than hand-copied.

Provenance keys refer to section 2. `[M2 covered]` means the whole muscle is in the current 13-group catalog; `[gap]` means it is absent from current catalog data.

### 5.1 Head, face, eye, mastication, tongue, and neck

| Canonical whole muscle | FMA ID | Class | Verified aliases / synonyms | Recognized heads or parts | Provenance |
|---|---|---|---|---|---|
| Occipitofrontalis | `fma9624` | Bilateral; terminology-sensitive | Latin: `Musculus occipitofrontalis` | Frontalis `fma46757` (“frontal belly of occipitofrontalis”); occipitalis `fma46758` (“occipital belly of occipitofrontalis”) | S1, S5; [gap] |
| Epicranius | `fma46750` | Grouping / scalp muscle term | “Epicranius muscle”; “Muscle of scalp”; Latin: `Musculus epicranius` | Relates to occipitofrontalis terminology; epicranial aponeurosis is excluded | S1, S5; [gap] |
| Orbicularis oculi | `fma46779` | Bilateral | “Orbicularis oculi muscle”; Latin: `Musculus orbicularis oculi` | None recorded | S1, S5; [gap] |
| Orbicularis oris | `fma46841` | Bilateral | “Orbicularis oris muscle”; Latin: `Musculus orbicularis oris` | None recorded | S1, S5; [gap] |
| Corrugator supercilii | `fma46794` | Bilateral | “Corrugator supercilii muscle”; “Koyter's muscle” | None recorded | S1, S5; [gap] |
| Nasalis | `fma46770` | Bilateral | “Nasalis muscle”; Latin: `Musculus nasalis` | None recorded | S1, S5; [gap] |
| Levator labii superioris | `fma46805` | Bilateral | “Levator labii superioris muscle” | None recorded | S1, S5; [gap] |
| Depressor anguli oris | `fma46828` | Bilateral | “Depressor anguli oris muscle” | OpenStax prose once prints “depressor angulus oris”; prefer FMA canonical label | S1, S5; [gap] |
| Zygomaticus major | `fma46810` | Bilateral | “Zygomaticus major muscle”; “Major zygomatic muscle” | None recorded | S1, S5; [gap] |
| Buccinator | `fma46834` | Bilateral | “Buccinator muscle”; Latin: `Musculus buccinator` | None recorded | S1, S5; [gap] |
| Risorius | `fma46838` | Bilateral | “Risorius muscle”; Latin: `Musculus risorius` | None recorded | S1, S5; [gap] |
| Mentalis | `fma46825` | Bilateral | “Mentalis muscle”; Latin: `Musculus mentalis` | None recorded | S1, S5; [gap] |
| Platysma | `fma45738` | Bilateral | “Platysma muscle” | None recorded | S1, S5; [gap] |
| Superior rectus | `fma49035` | Bilateral | “Superior rectus extraocular muscle”; `Musculus rectus superior` | None recorded | S1, S5; [gap] |
| Inferior rectus | `fma49036` | Bilateral | “Inferior rectus extraocular muscle”; `Musculus rectus inferior` | None recorded | S1, S5; [gap] |
| Lateral rectus | `fma49038` | Bilateral | “Lateral rectus extraocular muscle”; `Musculus rectus lateralis` | None recorded | S1, S5; [gap] |
| Medial rectus | `fma49037` | Bilateral | “Medial rectus extraocular muscle”; `Musculus rectus medialis` | None recorded | S1, S5; [gap] |
| Superior oblique | `fma49039` | Bilateral | “Obliquus superior”; “Superior oblique extraocular muscle” | None recorded | S1, S5; [gap] |
| Inferior oblique | `fma49040` | Bilateral | “Obliquus inferior”; “Inferior oblique extraocular muscle” | None recorded | S1, S5; [gap] |
| Levator palpebrae superioris | `fma49041` | Bilateral | “Eyelid muscle”; `Musculus levator palpebrae superioris` | None recorded | S1, S5; [gap] |
| Masseter | `fma48996` | Bilateral | “Masseter muscle”; `Musculus masseter` | None recorded | S1, S5; [gap] |
| Temporalis | `fma49006` | Bilateral | “Temporal muscle”; `Musculus temporalis` | None recorded | S1, S5; [gap] |
| Medial pterygoid | `fma49011` | Bilateral | “Medial pterygoid muscle”; `Musculus pterygoideus medialis` | None recorded | S1, S5; [gap] |
| Lateral pterygoid | `fma49015` | Bilateral | “Lateral pterygoid muscle”; `Musculus pterygoideus lateralis` | None recorded | S1, S5; [gap] |
| Genioglossus | `fma46690` | Bilateral | “Genioglossus muscle” | None recorded | S1, S5; [gap] |
| Styloglossus | `fma46692` | Bilateral | “Styloglossus muscle” | None recorded | S1, S5; [gap] |
| Hyoglossus | `fma46691` | Bilateral | “Hyoglossus muscle” | None recorded | S1, S5; [gap] |
| Palatoglossus | `fma46697` | Bilateral | “Palatoglossus muscle” | None recorded | S1, S5; [gap] |
| Intrinsic tongue muscles | No single whole-muscle ID used here | Grouping | OpenStax distinguishes extrinsic vs intrinsic tongue muscles | Segment-level identities not resolved in this pass | S1; [gap] |
| Sternocleidomastoid | `fma13407` | Bilateral | “Sternocleidomastoid muscle” | None recorded | S1, S5; [gap] |
| Digastric | `fma46291` | Bilateral | “Digastric muscle”; `Musculus digastricus` | Anterior belly `fma46302`; posterior belly `fma46303` | S1, S5; [gap] |
| Stylohyoid | `fma9625` | Bilateral | “Stylohyoid muscle” | None recorded | S1, S5; [gap] |
| Mylohyoid | `fma46320` | Bilateral | “Mylohyoid muscle” | None recorded | S1, S5; [gap] |
| Geniohyoid | `fma46325` | Bilateral | “Geniohyoid muscle” | None recorded | S1, S5; [gap] |
| Sternohyoid | `fma13341` | Bilateral | “Sternohyoid muscle” | None recorded | S1, S5; [gap] |
| Sternothyroid | `fma13343` | Bilateral | “Sternothyroid muscle” | None recorded | S1, S5; [gap] |
| Thyrohyoid | `fma13344` | Bilateral | Latin: `Musculus thyrohyoideus` | None recorded | S1, S5; [gap] |
| Omohyoid | `fma13342` | Bilateral | “Omohyoid muscle” | Superior belly `fma46340`; inferior belly `fma46341` | S1, S5; [gap] |
| Scalenus anterior | `fma13385` | Bilateral | “Anterior scalene”; `Musculus scalenus anterior` | None recorded | S1, S5; [gap] |
| Scalenus medius | `fma13386` | Bilateral | “Middle scalene”; `Musculus scalenus medius` | None recorded | S1, S5; [gap] |
| Scalenus posterior | `fma13387` | Bilateral | “Posterior scalene”; `Musculus scalenus posterior` | None recorded | S1, S5; [gap] |
| Splenius capitis | `fma22653` | Bilateral | “Splenius capitis muscle” | None recorded | S1, S5; [gap] |
| Splenius cervicis | `fma22681` | Bilateral | “Splenius cervicis muscle” | None recorded | S1, S5; [gap] |
| Semispinalis capitis | `fma22830` | Bilateral | “Semispinalis capitis muscle” | None recorded | S1, S5; [gap] |
| Longissimus capitis | `fma22714` | Bilateral | “Longissimus capitis muscle” | None recorded | S1, S5; [gap] |

### 5.2 Trunk, back, thorax, abdomen, pelvic floor, and perineum

| Canonical whole muscle | FMA ID | Class | Verified aliases / synonyms | Recognized heads or parts | Provenance |
|---|---|---|---|---|---|
| Trapezius | `fma9626` | Bilateral | “Trapezius muscle”; `Musculus trapezius` | Descending `fma32557`, transverse `fma32556`, ascending `fma32555` | S2, S3, S5, S6, S8; [M2 covered] |
| Latissimus dorsi | `fma13357` | Bilateral | “Latissimus dorsi muscle”; `Musculus latissimus dorsi` | No selectable heads; fiber regions descriptive only | S2, S3, S5, S6, S8; [M2 covered] |
| Serratus anterior | `fma13397` | Bilateral | “Boxer's muscle”; `Musculus serratus anterior` | No canonical FMA part classes used; digitations excluded | S2, S3, S5, S6, S8; [M2 covered] |
| Rectus abdominis | `fma9628` | Bilateral | “Rectus abdominis muscle”; `Musculus rectus abdominis` | Tendinous intersections are non-muscular derivatives and excluded | S2, S5, S6, S8; [M2 covered] |
| External oblique | `fma13335` | Bilateral | “External abdominal oblique muscle”; `Musculus obliquus externus abdominis` | Aponeurosis and inguinal ligament excluded | S2, S5, S6, S8; [M2 covered] |
| Levator scapulae | `fma32519` | Bilateral | “Levator scapulae muscle” | None recorded | S5; [gap; FMA-supported, not named in inspected OpenStax sections] |
| Rhomboid major | `fma13379` | Bilateral | “Rhomboideus major”; `Musculus rhomboideus major` | None recorded | S3, S5; [gap] |
| Rhomboid minor | `fma13380` | Bilateral | “Rhomboideus minor”; `Musculus rhomboideus minor` | None recorded | S3, S5; [gap] |
| Iliocostalis cervicis | `fma22704` | Bilateral | “Iliocostalis cervicis muscle” | Regional column member | S1, S5; [gap] |
| Iliocostalis thoracis | `fma22703` | Bilateral | “Iliocostalis thoracis muscle” | Regional column member | S1, S5; [gap] |
| Iliocostalis lumborum | `fma22702` | Bilateral | “Iliocostalis lumborum muscle” | Regional column member | S1, S5; [gap] |
| Longissimus cervicis | `fma22711` | Bilateral | “Longissimus cervicis muscle” | Regional column member | S1, S5; [gap] |
| Longissimus thoracis | `fma22709` | Bilateral | “Longissimus thoracis muscle” | Regional column member | S1, S5; [gap] |
| Spinalis capitis | `fma22775` | Bilateral | “Spinalis capitis muscle” | Regional column member | S1, S5; [gap] |
| Spinalis cervicis | `fma22770` | Bilateral | `Musculus spinalis cervicis` | Regional column member | S1, S5; [gap] |
| Spinalis thoracis | `fma22765` | Bilateral | “Spinalis thoracis muscle” | Regional column member | S1, S5; [gap] |
| Semispinalis cervicis | `fma22829` | Bilateral | “Semispinalis cervicis muscle” | Transversospinales member | S1, S5; [gap] |
| Semispinalis thoracis | `fma22828` | Bilateral | “Semispinalis thoracis muscle” | Transversospinales member | S1, S5; [gap] |
| Multifidus | `fma22827` | Bilateral | “Multifidus muscle”; `Musculi multifidi` | Transversospinales member | S1, S5; [gap] |
| Interspinales | No single parent ID confirmed in this pass | Segmental grouping | OpenStax names interspinales as a segmental group | Numbered segmental identities require later granularity policy | S1; [gap] |
| Intertransversarius muscle | `fma22848` | Grouping / segmental | “Intertransversalis muscle” | Numbered cervical/lumbar/thoracic instances require later granularity policy | S1, S5; [gap] |
| Internal oblique | `fma13891` | Bilateral | “Internal oblique muscle”; `Musculus obliquus internus abdominis` | None recorded | S2, S5; [gap] |
| Transversus abdominis | `fma15570` | Bilateral | “Transverse abdominal”; `Musculus transversus abdominis` | None recorded | S2, S5; [gap] |
| Quadratus lumborum | `fma15569` | Bilateral | “Quadratus lumborum muscle” | None recorded | S2, S5; [gap] |
| Psoas major | `fma18060` | Bilateral | “Psoas major muscle” | Iliopsoas grouping member with iliacus | S2, S4, S5; [gap] |
| Iliacus | `fma22310` | Bilateral | “Iliacus muscle”; `Musculus iliacus` | Iliopsoas grouping member with psoas major | S2, S4, S5; [gap] |
| Pyramidalis | `fma15568` | Bilateral; variable | “Pyramidalis muscle”; `Musculus pyramidalis` | None recorded | S5, S6; [gap] |
| Diaphragm | `fma13295` | **Unpaired** | “Thoracic diaphragm” | Sternocostal part `fma61676`; lumbar part `fma58278`; central tendon `fma58279` is excluded as a tendon | S2, S5, S7 metadata only; [gap] |
| External intercostal muscle | `fma9756` | Segmental bilateral grouping | `Musculi intercostales externi` | Numbered instances require later granularity policy | S2, S5; [gap] |
| Internal intercostal muscle | `fma9757` | Segmental bilateral grouping | `Musculi intercostales interni` | Numbered instances require later granularity policy | S2, S5; [gap] |
| Innermost intercostal muscle | `fma9758` | Segmental bilateral grouping | `Musculi intercostales intimi` | Numbered instances require later granularity policy | S2, S5; [gap] |
| Levator ani | `fma19087` | Bilateral; component taxonomy disputed | “Levator ani muscle” | Pubococcygeus `fma19090`; puborectalis `fma19091`; iliococcygeus `fma19092` | S2, S5, S7 metadata only; [gap] |
| Coccygeus | `fma19088` | Bilateral | “Ischiococcygeus”; `Musculus coccygeus` | OpenStax uses ischiococcygeus/coccygeus wording | S2, S5; [gap] |
| Bulbospongiosus | `fma19729` | Bilateral + sex-specific | “Bulbospongiosus muscle” | Male `fma0327084`; female `fma0327085`; right/left children also exist | S5; [gap] |
| Superficial transverse perineal muscle | `fma19731` | Bilateral | “Thiele's muscle”; `Musculus transversus perinei superficialis` | None recorded | S5; [gap] |
| Deep transverse perineal muscle | `fma19732` | Bilateral; sex-associated in OpenStax | `Musculus transversus perinei profundus` | Female homologues/related muscles require careful separation | S2, S5; [gap] |
| Compressor urethrae | `fma30438` | Sex-associated | `Musculus compressor urethrae` | None recorded | S2, S5; [gap] |
| Sphincter urethrovaginalis | `fma30439` | Sex-associated | `Musculus sphincter urethrovaginalis` | None recorded | S2, S5; [gap] |
| External anal sphincter | `fma21930` | Bilateral / sphincter | “Sphincter ani externus” | None recorded | S5; [gap] |
| External urethral sphincter | `fma85274` | Sphincter | “Sphincter urethrae” | None recorded | S5; [gap] |

### 5.3 Upper limb

| Canonical whole muscle | FMA ID | Class | Verified aliases / synonyms | Recognized heads or parts | Provenance |
|---|---|---|---|---|---|
| Pectoralis major | `fma9627` | Bilateral | “Pectoralis major muscle”; `Musculus pectoralis major` | Clavicular `fma34687`; sternocostal `fma34696`; abdominal `fma34699` variable/descriptive | S3, S5, S6, S8; [M2 covered] |
| Deltoid | `fma32521` | Bilateral | “Deltoideus”; “Delt”; `Musculus deltoideus` | Clavicular/anterior `fma34677`; acromial/middle `fma34678`; spinal/posterior `fma34679` | S3, S5, S6, S8; [M2 covered] |
| Supraspinatus | `fma9629` | Bilateral | “Supraspinatus muscle” | Rotator cuff member; no recognized selectable subdivision | S3, S5, S6, S8; [M2 covered] |
| Infraspinatus | `fma32546` | Bilateral | “Infraspinatus muscle” | Rotator cuff member; no recognized selectable subdivision | S3, S5, S6, S8; [M2 covered] |
| Teres minor | `fma32550` | Bilateral | “Teres minor muscle” | Rotator cuff member; not teres major | S3, S5, S6, S8; [M2 covered] |
| Subscapularis | `fma13413` | Bilateral | “Subscapularis muscle” | Rotator cuff member; fiber regions descriptive only | S3, S5, S6, S8; [M2 covered] |
| Biceps brachii | `fma37670` | Bilateral | “Biceps brachii muscle” | Long head `fma37683`; short head `fma37682` | S3, S5, S6, S8; [M2 covered] |
| Triceps brachii | `fma37688` | Bilateral | “Triceps brachii muscle” | Long `fma37692`; medial `fma37693`; lateral `fma37694` | S3, S5, S6, S8; [M2 covered] |
| Subclavius | `fma13410` | Bilateral | “Subclavius muscle” | None recorded | S3, S5; [gap] |
| Pectoralis minor | `fma13109` | Bilateral | “Pectoralis minor muscle” | None recorded | S3, S5; [gap] |
| Rhomboid major / minor | `fma13379` / `fma13380` | Bilateral | See section 5.2 | None recorded | S3, S5; [gap] |
| Levator scapulae | `fma32519` | Bilateral | See section 5.2 | None recorded | S5; [gap] |
| Teres major | `fma32549` | Bilateral | “Teres major muscle” | Not rotator cuff | S3, S5; [gap] |
| Coracobrachialis | `fma37664` | Bilateral | “Coracobrachialis muscle”; “Pirogoff's aponeurosis” | None recorded | S3, S5; [gap] |
| Brachialis | `fma37667` | Bilateral | “Casserio's muscle” | None recorded | S3, S5; [gap] |
| Brachioradialis | `fma38485` | Bilateral | “Brachioradialis muscle” | None recorded | S3, S5; [gap] |
| Anconeus | `fma37704` | Bilateral | “Anconeus muscle” | None recorded | S3, S5; [gap] |
| Pronator teres | `fma38450` | Bilateral | “Pronator teres muscle” | None recorded | S3, S5; [gap] |
| Pronator quadratus | `fma38453` | Bilateral | “Pronator quadratus muscle” | None recorded | S3, S5; [gap] |
| Supinator | `fma38512` | Bilateral | “Supinator muscle” | None recorded | S3, S5; [gap] |
| Flexor carpi radialis | `fma38459` | Bilateral | “Flexor carpi radialis muscle” | None recorded | S3, S5; [gap] |
| Palmaris longus | `fma38462` | Bilateral | “Palmaris longus muscle” | No variability claim is made here from inspected sources | S3, S5; [gap] |
| Flexor carpi ulnaris | `fma38465` | Bilateral | “Flexor carpi ulnaris muscle” | None recorded | S3, S5; [gap] |
| Flexor digitorum superficialis | `fma38469` | Bilateral | “Flexor digitorum superficialis muscle” | None recorded | S3, S5; [gap] |
| Flexor pollicis longus | `fma38481` | Bilateral | “Flexor pollicis longus muscle” | None recorded | S3, S5; [gap] |
| Flexor digitorum profundus | `fma38478` | Bilateral | “Flexor digitorum profundus muscle” | None recorded | S3, S5; [gap] |
| Extensor carpi radialis longus | `fma38494` | Bilateral | “Extensor carpi radialis longus muscle” | OpenStax prose prints “extensor radialis longus”; prefer FMA canonical label | S3, S5; [gap] |
| Extensor carpi radialis brevis | `fma38497` | Bilateral | “Extensor carpi radialis brevis muscle” | None recorded | S3, S5; [gap] |
| Extensor digitorum | `fma38500` | Bilateral | `Musculus extensor digitorum` | None recorded | S3, S5; [gap] |
| Extensor digiti minimi | `fma38503` | Bilateral | “Extensor digiti minimi muscle” | None recorded | S3, S5; [gap] |
| Extensor carpi ulnaris | `fma38506` | Bilateral | “Extensor carpi ulnaris muscle” | None recorded | S3, S5; [gap] |
| Abductor pollicis longus | `fma38515` | Bilateral | “Abductor pollicis longus muscle” | None recorded | S3, S5; [gap] |
| Extensor pollicis brevis | `fma38518` | Bilateral | “Extensor pollicis brevis muscle” | None recorded | S3, S5; [gap] |
| Extensor pollicis longus | `fma38521` | Bilateral | “Extensor pollicis longus muscle” | None recorded | S3, S5; [gap] |
| Extensor indicis | `fma38524` | Bilateral | “Extensor indicis muscle” | None recorded | S3, S5; [gap] |
| Abductor pollicis brevis | `fma37373` | Bilateral | “Abductor pollicis brevis muscle” | Thenar grouping member | S3, S5; [gap] |
| Opponens pollicis | `fma37379` | Bilateral | “Opponens pollicis muscle” | Thenar grouping member | S3, S5; [gap] |
| Flexor pollicis brevis | `fma37378` | Bilateral | “Flexor pollicis brevis muscle” | Thenar grouping member | S3, S5; [gap] |
| Adductor pollicis | `fma37380` | Bilateral | “Adductor pollicis muscle” | Thenar grouping member | S3, S5; [gap] |
| Abductor digiti minimi of hand | `fma37382` | Bilateral | `Musculus abductor digiti minimi` | Hypothenar grouping member | S3, S5; [gap] |
| Flexor digiti minimi brevis of hand | `fma37383` | Bilateral | `Musculus flexor digiti minimi brevis (manus)` | Hypothenar grouping member | S3, S5; [gap] |
| Opponens digiti minimi of hand | `fma37384` | Bilateral | `Musculus opponens digiti minimi (manus)` | Hypothenar grouping member | S3, S5; [gap] |
| Lumbrical of hand | `fma37385` | Segmental bilateral grouping | “Lumbrical muscle of hand” | Numbered instances require later granularity policy | S3, S5; [gap] |
| Palmar interosseous of hand | `fma37419` | Segmental bilateral grouping | “Palmar interosseous muscle of hand” | Numbered instances require later granularity policy | S3, S5; [gap] |
| Dorsal interosseous of hand | `fma37418` | Segmental bilateral grouping | “Dorsal interosseous muscle of hand” | Numbered instances require later granularity policy | S3, S5; [gap] |

### 5.4 Lower limb

| Canonical whole muscle | FMA ID | Class | Verified aliases / synonyms | Recognized heads or parts | Provenance |
|---|---|---|---|---|---|
| Psoas major | `fma18060` | Bilateral | See section 5.2 | Iliopsoas grouping member | S2, S4, S5; [gap] |
| Iliacus | `fma22310` | Bilateral | See section 5.2 | Iliopsoas grouping member | S2, S4, S5; [gap] |
| Gluteus maximus | `fma22314` | Bilateral | “M.gluteus maximus” | None recorded | S4, S5; [gap] |
| Gluteus medius | `fma22315` | Bilateral | “Gluteus medius muscle” | None recorded | S4, S5; [gap] |
| Gluteus minimus | `fma22317` | Bilateral | “Gluteus minimus muscle” | None recorded | S4, S5; [gap] |
| Tensor fasciae latae | `fma22423` | Bilateral | “Tensor of fascia lata” | None recorded | S4, S5; [gap] |
| Piriformis | `fma19082` | Bilateral | “M.piriformis” | None recorded | S4, S5; [gap] |
| Obturator internus | `fma22298` | Bilateral | “Internal obturator muscle” | None recorded | S4, S5; [gap] |
| Obturator externus | `fma22299` | Bilateral | “External obturator muscle” | None recorded | S4, S5; [gap] |
| Gemellus superior | `fma22318` | Bilateral | “Superior gemellus muscle” | None recorded | S4, S5; [gap] |
| Gemellus inferior | `fma22320` | Bilateral | “Inferior gemellus muscle” | None recorded | S4, S5; [gap] |
| Quadratus femoris | `fma22321` | Bilateral | “Quadratus femoris muscle” | None recorded | S4, S5; [gap] |
| Adductor longus | `fma22441` | Bilateral | “Adductor longus muscle” | None recorded | S4, S5; [gap] |
| Adductor brevis | `fma22442` | Bilateral | “Adductor brevis muscle” | None recorded | S4, S5; [gap] |
| Adductor magnus | `fma22443` | Bilateral | “Adductor magnus muscle” | No canonical head treatment used here | S4, S5; [gap] |
| Pectineus | `fma22440` | Bilateral | “Pectineus muscle” | None recorded | S4, S5; [gap] |
| Gracilis | `fma43882` | Bilateral | “Gracilis muscle” | None recorded | S4, S5; [gap] |
| Rectus femoris | `fma22430` | Bilateral | `Musculus rectus femoris` | Quadriceps femoris member; not a head of a four-headed muscle | S4, S5; [gap] |
| Vastus lateralis | `fma22431` | Bilateral | `Musculus vastus lateralis` | Quadriceps femoris member | S4, S5; [gap] |
| Vastus medialis | `fma22432` | Bilateral | `Musculus vastus medialis` | Quadriceps femoris member | S4, S5; [gap] |
| Vastus intermedius | `fma22433` | Bilateral | `Musculus vastus intermedius` | Quadriceps femoris member | S4, S5; [gap] |
| Sartorius | `fma22353` | Bilateral | “Sartorius muscle” | None recorded | S4, S5; [gap] |
| Biceps femoris | `fma22356` | Bilateral | “Biceps femoris muscle” | Long head `fma45887`; short head `fma45890` | S4, S5; [gap] |
| Semitendinosus | `fma22357` | Bilateral | “Semitendinosus muscle” | Hamstring member | S4, S5; [gap] |
| Semimembranosus | `fma22438` | Bilateral | “Semimembranosus muscle” | Hamstring member | S4, S5; [gap] |
| Tibialis anterior | `fma22532` | Bilateral | “Anterior tibial muscle” | None recorded | S4, S5; [gap] |
| Extensor hallucis longus | `fma22533` | Bilateral | “Extensor hallucis longus muscle” | None recorded | S4, S5; [gap] |
| Extensor digitorum longus | `fma22534` | Bilateral | FMA synonym contains a typo: “Extensor digitorum longus muslce” | None recorded | S4, S5; [gap] |
| Fibularis tertius | `fma22538` | Bilateral; variable | “Peroneus tertius” | OpenStax states not present in all people | S4, S5; [gap] |
| Fibularis longus | `fma22539` | Bilateral | “Peroneus longus”; `Musculus fibularis longus` | None recorded | S4, S5; [gap] |
| Fibularis brevis | `fma22540` | Bilateral | “Peroneus brevis”; `Musculus fibularis brevis` | None recorded | S4, S5; [gap] |
| Gastrocnemius | `fma22541` | Bilateral | “M.gastrocnemius” | Medial head `fma45956`; lateral head `fma45959` | S4, S5; [gap] |
| Soleus | `fma22542` | Bilateral | “Soleus muscle” | Triceps surae member, not a gastrocnemius head | S4, S5; [gap] |
| Plantaris | `fma22543` | Bilateral; variable | “Plantaris muscle” | OpenStax reports absence in about 7% of cadaver dissections | S4, S5; [gap] |
| Popliteus | `fma22590` | Bilateral | “Popliteal muscle” | None recorded | S4, S5; [gap] |
| Flexor digitorum longus | `fma51071` | Bilateral | “Flexor digitorum longus muscle” | None recorded | S4, S5; [gap] |
| Flexor hallucis longus | `fma22593` | Bilateral | “Flexor hallucis longus muscle” | None recorded | S4, S5; [gap] |
| Tibialis posterior | `fma51099` | Bilateral | “Posterior tibial muscle” | None recorded | S4, S5; [gap] |
| Extensor digitorum brevis | `fma51140` | Bilateral | “Extensor digitorum brevis muscle” | None recorded | S4, S5; [gap] |
| Extensor hallucis brevis | `fma51141` | Bilateral | “Extensor hallucis brevis muscle” | None recorded | S5; [gap] |
| Flexor digitorum brevis | `fma37450` | Bilateral | “Flexor digitorum brevis of foot” | None recorded | S5; [gap; FMA-supported plantar layer] |
| Abductor hallucis | `fma37448` | Bilateral | “Abductor hallucis muscle” | None recorded | S5; [gap; FMA-supported plantar layer] |
| Abductor digiti minimi of foot | `fma37451` | Bilateral | “Abductor digiti minimi” | None recorded | S5; [gap; FMA-supported plantar layer] |
| Flexor accessorius | `fma37452` | Bilateral | “Quadratus plantae”; `Musculus quadratus plantae` | FMA preferred label differs from common textbook label | S5; [gap; FMA-supported plantar layer] |
| Lumbrical of foot | `fma37453` | Segmental bilateral grouping | “Foot lumbrical” | Numbered instances require later granularity policy | S5; [gap; FMA-supported plantar layer] |
| Flexor hallucis brevis | `fma37449` | Bilateral | “Flexor hallucis brevis muscle” | None recorded | S5; [gap; FMA-supported plantar layer] |
| Adductor hallucis | `fma37454` | Bilateral | “Adductor hallucis muscle” | None recorded | S5; [gap; FMA-supported plantar layer] |
| Flexor digiti minimi brevis of foot | `fma37455` | Bilateral | `Musculus flexor digiti minimi brevis (pedis)` | None recorded | S5; [gap; FMA-supported plantar layer] |
| Plantar interosseous of foot | `fma37458` | Segmental bilateral grouping | “Plantar interosseous muscle of foot” | Numbered instances require later granularity policy | S5; [gap; FMA-supported plantar layer] |
| Dorsal interosseous of foot | `fma37457` | Segmental bilateral grouping | “Dorsal interosseous muscle of foot” | Numbered instances require later granularity policy | S5; [gap; FMA-supported plantar layer] |

## 6. Grouping register

These names must not be converted directly into single whole-muscle identities.

| Grouping | Members / related terms | FMA evidence | Rule |
|---|---|---|---|
| Rotator cuff | Supraspinatus, infraspinatus, teres minor, subscapularis | M2 verification; S3, S6 | Membership is limited to these four. Do not include deltoid, teres major, or coracobrachialis. |
| Quadriceps femoris | Rectus femoris, vastus lateralis, vastus medialis, vastus intermedius | `fma22428`, definition: “Organ cluster of muscle organs in the anterior compartment of thigh” | Grouping of four muscles, not one four-headed muscle. |
| Hamstrings | Biceps femoris, semitendinosus, semimembranosus | S4 | Grouping; individual muscles remain separate. |
| Iliopsoas | Psoas major, iliacus | S2, S4 | Grouping; components remain separate. |
| Triceps surae | Gastrocnemius, soleus | `fma51062`; S4, S5 | Grouping; do not treat soleus as a gastrocnemius head. |
| Thenar muscles | Abductor pollicis brevis, opponens pollicis, flexor pollicis brevis, adductor pollicis | S3 | Regional grouping. |
| Hypothenar muscles | Abductor digiti minimi of hand, flexor digiti minimi brevis of hand, opponens digiti minimi of hand | S3 | Regional grouping. |
| Intermediate hand muscles | Lumbricals, palmar interossei, dorsal interossei | S3 | Regional grouping; numbered instances require granularity policy. |
| Erector spinae | Iliocostalis, longissimus, spinalis columns | S1 | Grouping/column system. |
| Transversospinales | Semispinalis, multifidus, rotatores | S1 | Grouping; segmental expansion requires policy. |
| Intercostal muscles | External, internal, innermost intercostals | S2, S5 | Layer grouping; numbered spaces require policy. |
| Pelvic diaphragm | Levator ani + coccygeus/ischiococcygeus | S2 | Functional/regional grouping. |

## 7. Recognized heads, bellies, and parts with parent relationships

| Parent canonical muscle | Parent FMA | Component canonical name | Component FMA | Component aliases / synonyms | Status |
|---|---|---|---|---|---|
| Pectoralis major | `fma9627` | Clavicular part of pectoralis major | `fma34687` | “Clavicular head”; `Pars clavicularis` | Recognized part; descriptive unless independently mesh-backed and authorized |
| Pectoralis major | `fma9627` | Sternocostal part of pectoralis major | `fma34696` | “Sternocostal head”; `Pars sternocostalis` | Recognized part; descriptive unless independently mesh-backed and authorized |
| Pectoralis major | `fma9627` | Abdominal part of pectoralis major | `fma34699` | `Pars abdominalis` | Variable; descriptive/optional in current M2 policy |
| Deltoid | `fma32521` | Clavicular part of deltoid | `fma34677` | “Anterior deltoid” | Recognized part |
| Deltoid | `fma32521` | Acromial part of deltoid | `fma34678` | “Middle deltoid”; “Lateral part” | Recognized part |
| Deltoid | `fma32521` | Spinal part of deltoid | `fma34679` | “Posterior deltoid” | Recognized part |
| Trapezius | `fma9626` | Descending part of trapezius | `fma32557` | `Pars descendens`; FMA also lists “Inferior part of trapezius” as a synonym | Recognized part; terminology-sensitive |
| Trapezius | `fma9626` | Transverse part of trapezius | `fma32556` | “Middle part of trapezius” | Recognized part |
| Trapezius | `fma9626` | Ascending part of trapezius | `fma32555` | `Pars ascendens`; FMA also lists “Superior part of trapezius” as a synonym | Recognized part; terminology-sensitive |
| Biceps brachii | `fma37670` | Long head of biceps brachii | `fma37683` | “Long head of biceps brachii muscle” | True head |
| Biceps brachii | `fma37670` | Short head of biceps brachii | `fma37682` | “Short head of biceps brachii muscle” | True head |
| Triceps brachii | `fma37688` | Long head of triceps brachii | `fma37692` | `Caput longum` | True head |
| Triceps brachii | `fma37688` | Medial head of triceps brachii | `fma37693` | `Caput mediale`; `Caput profundum` | True head |
| Triceps brachii | `fma37688` | Lateral head of triceps brachii | `fma37694` | “Lateral head of triceps brachii muscle” | True head |
| Gastrocnemius | `fma22541` | Medial head of gastrocnemius | `fma45956` | `Caput mediale (Musculus gastrocnemius)` | True head; current gap |
| Gastrocnemius | `fma22541` | Lateral head of gastrocnemius | `fma45959` | `Caput laterale (Musculus gastrocnemius)` | True head; current gap |
| Biceps femoris | `fma22356` | Long head of biceps femoris | `fma45887` | `Caput longum (Musculus biceps femoris)` | True head; current gap |
| Biceps femoris | `fma22356` | Short head of biceps femoris | `fma45890` | `Caput breve (Musculus biceps femoris)` | True head; current gap |
| Occipitofrontalis | `fma9624` | Frontalis | `fma46757` | “Frontal belly of occipitofrontalis” | FMA synonym-linked belly term; current gap |
| Occipitofrontalis | `fma9624` | Occipitalis | `fma46758` | “Occipital belly of occipitofrontalis” | FMA synonym-linked belly term; current gap |
| Digastric | `fma46291` | Anterior belly of digastric | `fma46302` | `Venter anterior (Musculus digastricus)` | Named belly; current gap |
| Digastric | `fma46291` | Posterior belly of digastric | `fma46303` | None captured | Named belly; current gap |
| Omohyoid | `fma13342` | Superior belly of omohyoid | `fma46340` | `Venter superior (Musculus omohyoideus)` | Named belly; current gap |
| Omohyoid | `fma13342` | Inferior belly of omohyoid | `fma46341` | `Venter inferior (Musculus omohyoideus)` | Named belly; current gap |
| Diaphragm | `fma13295` | Sternocostal part of diaphragm | `fma61676` | None captured | Part of unpaired muscle; not a separate whole muscle |
| Diaphragm | `fma13295` | Lumbar part of diaphragm | `fma58278` | None captured | Part of unpaired muscle; not a separate whole muscle |
| Diaphragm | `fma13295` | Central tendon | `fma58279` | “Central tendon of diaphragm”; `Centrum tendineum` | Tendon, excluded from selectable catalog |
| Levator ani | `fma19087` | Pubococcygeus | `fma19090` | “Levator prostatae”; “Pubovaginalis” | FMA part; OpenStax/FMA classification differs |
| Levator ani | `fma19087` | Puborectalis | `fma19091` | `Musculus puborectalis` | FMA part; not listed by OpenStax as one of its two skeletal muscles |
| Levator ani | `fma19087` | Iliococcygeus | `fma19092` | `Musculus iliococcygeus` | FMA part; also named by OpenStax |

## 8. Missing-coverage gap register

This register is relative to current `MUSCLE_GROUP_SLUGS`. It is not an approved expansion list and implies no target count.

| Gap area | Current coverage | Missing canonical names / groups | Classification notes | Primary sources |
|---|---|---|---|---|
| Head / face | None | Occipitofrontalis, frontalis, occipitalis, orbicularis oculi, orbicularis oris, corrugator supercilii, nasalis, levator labii superioris, depressor anguli oris, zygomaticus major, buccinator, risorius, mentalis, platysma | Mostly bilateral; occipitofrontalis/frontalis/occipitalis terminology-sensitive; epicranial aponeurosis excluded | S1, S5 |
| Eye / eyelid | None | Superior/inferior/lateral/medial rectus; superior/inferior oblique; levator palpebrae superioris | Bilateral; orbicularis oculi already in face list | S1, S5 |
| Mastication / tongue | None | Masseter, temporalis, medial/lateral pterygoid, genioglossus, styloglossus, hyoglossus, palatoglossus, intrinsic tongue muscles | Bilateral; intrinsic tongue muscles are a grouping in this pass | S1, S5 |
| Neck / posterior head movers | None | Sternocleidomastoid, digastric, stylohyoid, mylohyoid, geniohyoid, sternohyoid, sternothyroid, thyrohyoid, omohyoid, scalenus anterior/medius/posterior, splenius capitis/cervicis, semispinalis capitis, longissimus capitis | Bilateral; digastric and omohyoid have named bellies | S1, S5 |
| Posterior trunk / intrinsic back | Trapezius, latissimus dorsi | Levator scapulae, rhomboid major/minor, iliocostalis/longissimus/spinalis regional columns, semispinalis cervicis/thoracis, multifidus, interspinales, intertransversarii | Bilateral; segmental groups need granularity policy | S1, S3, S5 |
| Thorax / abdomen | Rectus abdominis, external oblique | Internal oblique, transversus abdominis, quadratus lumborum, psoas major, iliacus, pyramidalis, diaphragm, external/internal/innermost intercostals | Diaphragm is unpaired; pyramidalis variable; intercostals segmental | S2, S4, S5, S6 |
| Pelvic floor / perineum | None | Levator ani and its parts, coccygeus/ischiococcygeus, bulbospongiosus, superficial/deep transverse perineal, compressor urethrae, sphincter urethrovaginalis, external anal/urethral sphincters | Levator ani classification disputed; bulbospongiosus sex-specific; perineal muscles sex-associated | S2, S5, S7 metadata only |
| Upper girdle / arm | Pectoralis major, deltoid, serratus anterior, four rotator cuff muscles, biceps brachii, triceps brachii | Subclavius, pectoralis minor, rhomboids, levator scapulae, teres major, coracobrachialis, brachialis, brachioradialis, anconeus, pronator teres, pronator quadratus, supinator | Bilateral; teres major explicitly not rotator cuff | S3, S5 |
| Extrinsic wrist / hand | None | FCR, palmaris longus, FCU, FDS, FPL, FDP, ECRL, ECRB, extensor digitorum, extensor digiti minimi, ECU, abductor pollicis longus, extensor pollicis brevis/longus, extensor indicis | Bilateral; ECRL spelling conflict between OpenStax prose and FMA | S3, S5 |
| Intrinsic hand | None | Thenar, hypothenar, lumbrical, palmar/dorsal interosseous muscles | Bilateral; thenar/hypothenar/intermediate are groupings; segmental instances need policy | S3, S5 |
| Hip / thigh | None | Iliopsoas components, gluteal muscles, tensor fasciae latae, piriformis, obturator internus/externus, gemelli, quadratus femoris, adductors, pectineus, gracilis | Bilateral; iliopsoas is grouping | S4, S5 |
| Knee / thigh compartments | None | Rectus femoris, three vasti, sartorius, biceps femoris, semitendinosus, semimembranosus | Quadriceps femoris grouping of four muscles; hamstrings grouping; biceps femoris has two heads | S4, S5 |
| Lower leg / foot extrinsic | None | Tibialis anterior, extensor hallucis longus, extensor digitorum longus, fibularis tertius/longus/brevis, gastrocnemius, soleus, plantaris, popliteus, flexor digitorum longus, flexor hallucis longus, tibialis posterior | Fibularis tertius and plantaris variable; gastrocnemius has two heads | S4, S5 |
| Intrinsic foot | None | Extensor digitorum brevis/hallucis brevis, flexor digitorum brevis, abductor hallucis, abductor digiti minimi of foot, flexor accessorius/quadratus plantae, lumbricals of foot, flexor hallucis brevis, adductor hallucis, flexor digiti minimi brevis of foot, plantar/dorsal interossei of foot | Mostly FMA-supported plantar layer names; segmental instances need policy | S4, S5 |

## 9. Established vs uncertain or disputed claims

### Established / high confidence

- Current 13 M2 muscles are paired and have explicit FMA left/right child classes.
- Current catalog contains no unpaired muscle and no selectable subdivision ID.
- Rotator cuff membership is limited to supraspinatus, infraspinatus, teres minor, and subscapularis.
- FMA classifies quadriceps femoris as an organ cluster of four muscle organs.
- Gastrocnemius and biceps femoris have named heads; deltoid, trapezius, pectoralis major, biceps brachii, and triceps brachii have named parts/heads already recorded in M2.
- Diaphragm is represented in FMA as a single class without left/right children and by OpenStax as one thoracoabdominal sheet. It is the clearest current counterexample to forced left/right laterality.

### Uncertain, variable, or terminology-sensitive

- **Pyramidalis**: separate and commonly absent in reviewed M2 source context; annotate as variable.
- **Fibularis tertius**: OpenStax states it is not present in all people.
- **Plantaris**: OpenStax reports absence in about 7% of cadaver dissections.
- **Pectoralis major abdominal part**: FMA-recognized but variable; M2 policy treats it as descriptive/optional.
- **Latissimus dorsi origin**: variable; avoid an invariant origin string.
- **Serratus anterior regions**: superior/intermediate/inferior descriptions are not canonical FMA part classes.
- **Biceps brachii long-head shoulder stabilization**: biomechanical role is disputed; do not present as settled primary function.
- **Occipitofrontalis / frontalis / occipitalis / epicranius**: OpenStax and FMA overlap but do not use identical terminology.
- **Levator ani components**: OpenStax names pubococcygeus and iliococcygeus; FMA adds puborectalis. Record the conflict rather than silently resolving it.
- **Perineal muscles**: sex-associated and sex-specific descriptions require a classification dimension beyond left/right.
- **Extensor carpi radialis longus**: OpenStax §11.5 prose prints “extensor radialis longus”; TA2 preferred terminology controls and FMA is the cross-reference label source.
- **Intermediate tendon / central tendon / aponeuroses / fasciae**: excluded from selectable muscle identities.

## 10. Feasibility conclusions for Bot1 preparation

The current M2 model is internally consistent for its 13 paired whole muscles, but it is not a sufficient whole-body reference model because:

1. `left|right` cannot represent diaphragm or sex-specific perineal classes.
2. The subdivision slot in ID grammar exists, but no code path currently registers head/belly/part identities.
3. Groupings such as quadriceps femoris, rotator cuff, hamstrings, iliopsoas, and thenar muscles must remain distinct from whole-muscle identities.
4. Recognized components require both anatomical legitimacy and independent mesh evidence before any selectable status could be considered.
5. Variable and disputed structures need annotation rather than forced binary presence or laterality.
6. No Bot2 or Bot3 deliverable is prerequisite to this source inventory.

This document is research/preparation only. Any future scope, schema, ID, mesh, lesson, or contract change requires separate owner approval.
