# Muscular curriculum graphics — Bot 7 → Codex / Kilo

Original AN-ATOMIZED SVG artwork for the muscular-system lessons. All files live inside `public/assets/curriculum/`. No curriculum data, lesson order, navigation, UI component, viewer, or anatomy record was changed.

## Asset map

| File | Native size | Teaching use |
| --- | --- | --- |
| `muscular/muscle-hierarchy.svg` | 960×620 | Whole muscle → fascicle → fiber → myofibril → sarcomere; epimysium / perimysium / endomysium and tendon pull. |
| `muscular/sarcomere-organization.svg` | 960×520 | Z discs, M line, A band, I band, H zone, thick/thin filaments and bare zone. |
| `muscular/actin-myosin.svg` | 960×520 | F-actin, tropomyosin, troponin, myosin II heads, and the Ca²⁺/ATP crossbridge summary. |
| `muscular/crossbridge-cycle.svg` | 960×600 | Exposed site, myosin–ADP·Pi attachment, Pi-driven stroke toward M line, ADP release, ATP detachment, ATP re-cocking, rigor. |
| `muscular/atp-in-contraction.svg` | 960×560 | Three ATP roles: myosin detachment, head re-cocking, and SERCA-driven Ca²⁺ clearance for relaxation. |
| `muscular/neuromuscular-junction.svg` | 960×560 | Alpha motor axon, ACh vesicles, synaptic cleft with AChE, junctional folds, muscle-type nAChR, T-tubule/SR triad note. |
| `muscular/excitation-contraction-coupling.svg` | 960×620 | End plate AP → sarcolemma/T-tubule → DHPR/Cav1.1–RyR1 → SR Ca²⁺ → troponin/crossbridges; AChE and SERCA termination. |
| `muscular/motor-unit-organization.svg` | 960×560 | Alpha motor neuron and all fibers it innervates; small vs large units; recruitment and rate coding. |
| `muscular/muscle-contraction.svg` | 960×560 | Relaxed vs contracted sarcomere; Z discs approach, I band and H zone narrow, A band stays constant. |
| `muscular/attachment-diagram.svg` | 960×520 | Biceps brachii origins, tendon, belly, radial-tuberosity insertion, and bicipital aponeurosis. |
| `muscular/origins-insertions.svg` | 960×720 | Origin → insertion → action table for deltoid, pectoralis major, latissimus dorsi, trapezius, serratus anterior, biceps, triceps, supraspinatus. |
| `muscular/joint-actions.svg` | 960×620 | Shoulder abduction/extension and elbow flexion/extension with agonist–antagonist pairs. |
| `muscular/shoulder-anterior.svg` | 720×820 | Anterior superficial plate with deltoid, pectoralis major, biceps, serratus slips, trapezius, and trunk muscles. |
| `muscular/shoulder-posterior.svg` | 720×820 | Posterior plate with trapezius, latissimus dorsi, deltoid, triceps, and indicated deep cuff/rhomboid/erector spinae layers. |
| `muscular/rotator-cuff-anatomy.svg` | 960×620 | SITS plate: exactly supraspinatus, infraspinatus, teres minor, subscapularis; origins, insertions, actions. |
| `muscular/movement-diagram.svg` | 960×520 | Elbow flexion agonist/antagonist pair and shoulder abduction with scapular upward rotation. |

## Sprite symbols

Fifteen muscular symbols are in `curriculum-icons.svg` on the 64px grid:

`muscle-hierarchy`, `muscle-sarcomere`, `muscle-actin-myosin`, `muscle-crossbridge`, `muscle-atp`, `muscle-ec-coupling`, `muscle-motor-unit`, `muscle-nmj`, `muscle-contraction`, `muscle-attachment`, `muscle-origins`, `muscle-joint-actions`, `muscle-movement`, `muscle-shoulder`, `muscle-rotator-cuff`.

```html
<img src="/assets/curriculum/muscular/crossbridge-cycle.svg" alt="Crossbridge cycle" style="max-width:100%;height:auto">
<svg width="32" height="32" aria-hidden="true">
  <use href="/assets/curriculum/curriculum-icons.svg#muscle-crossbridge"></use>
</svg>
```

Use native aspect ratios. Supply `alt` from the manifest for meaningful diagrams; mark decorative sprite uses `aria-hidden="true"`. External `<use>` references need same-origin HTTP(S) serving.

## Recommended graphic placement

This is a presentation crosswalk, not application lesson data. Bot3's curriculum patch `826e968` is ACCEPT-reviewed and applied in this integration line; Kilo owns runtime wiring by `lessonId`. The numbers below are asset-placement recommendations only and are not the authoritative lesson order; see `docs/curriculum/MUSCULAR-CURRICULUM-HANDOFF.md`.

Recommended order, aligned with the required muscular topics and Bot1's terminology scope:

1. Muscle Architecture — `muscle-hierarchy.svg`
2. Sarcomere Map — `sarcomere-organization.svg`
3. Actin, Myosin and Regulation — `actin-myosin.svg`
4. Crossbridge Cycle and ATP — `crossbridge-cycle.svg`, `atp-in-contraction.svg`
5. Sliding-Filament Contraction — `muscle-contraction.svg`
6. Neuromuscular Junction — `neuromuscular-junction.svg`
7. Excitation–Contraction Coupling — `excitation-contraction-coupling.svg`
8. Motor Unit and Recruitment — `motor-unit-organization.svg`
9. Attachments — `attachment-diagram.svg`, `origins-insertions.svg`
10. Joint Actions and Movement — `joint-actions.svg`, `movement-diagram.svg`
11. Anterior and Posterior Anatomy — `shoulder-anterior.svg`, `shoulder-posterior.svg`
12. Rotator Cuff and Stabilizers — `rotator-cuff-anatomy.svg`

Use existing `phase-learn`, `phase-practice`, `phase-challenge`, `phase-review`, `completion-seal`, `progress-track` and progress-state assets for phase presentation. The SVG pack is state-name-agnostic; do not treat these filenames as application status values. Bot3 owns `src/data/muscularCurriculum.ts`; Bot7 owns no lesson data.

Bot3's accepted curriculum references all 16 manifest diagrams through `MUSCULAR_DIAGRAM_REFS`; the earlier seven-unit draft note is obsolete. The crosswalk above is retained for asset-placement guidance only. Filenames, sprite IDs, and asset paths remain unchanged.

## Anatomy and terminology decisions

- Hierarchy: muscle → epimysium, fascicle → perimysium, muscle fiber → endomysium + sarcolemma, myofibrils → sarcomeres. Tendons/aponeuroses transmit pull; they do not wrap individual fibers.
- Landmarks: **Z disc**, **M line**, **A band**, **I band**, **H zone**, **bare zone**. The A band stays constant; I band and H zone narrow; myosin heads are omitted from the bare zone.
- Filaments: **myosin II**, **G-actin**, **F-actin**, **tropomyosin**, **troponin**. Ca²⁺ binds troponin; tropomyosin shifts. Use **crossbridge cycle** as one word in labels.
- Cycle: myosin–ADP·Pi binds actin → Pi release powers stroke toward M line → ADP leaves → ATP binding detaches → ATP hydrolysis re-cocks. No ATP → rigor.
- ATP: ATP supplies detachment, re-cocking, and SERCA Ca²⁺ reuptake; Ca²⁺ is the trigger, not the fuel.
- NMJ: muscle-type nicotinic ACh receptor, AChE, junctional folds, motor end plate. One T-tubule plus two SR terminal cisternae = triad.
- E–C coupling: skeletal muscle DHPR/Cav1.1–RyR1 mechanical coupling; avoid describing DHPR as the main Ca²⁺ entry channel in skeletal muscle.
- Motor unit: alpha motor neuron + all fibers it innervates; fibers of a unit activate together; force grading by recruitment and rate coding; typically one NMJ per fiber.
- Rotator cuff: exactly **supraspinatus, infraspinatus, teres minor, subscapularis**. Deltoid, teres major and the long head of biceps tendon are not cuff muscles.
- Attachments: origin/insertion are mobility conventions and can reverse. Trapezius inserts on clavicle/scapula, not humerus. Descriptive heads/fiber regions are not separate selectable anatomy records.
- All plates are schematic teaching figures, not realistic geometry or clinical guidance.

## Sources

Source IDs S1–S33 are listed with full URLs in `muscular-asset-manifest.json`. Each SVG footer carries compact source codes. Key pairings:

- Organization and sarcomere: S1, S5–S7, S22.
- Filaments, crossbridges, ATP and relaxation: S1, S3, S5, S10–S12, S29.
- NMJ, nAChR, E–C coupling and triad: S3, S8, S13, S27–S29.
- Motor units, recruitment and rate coding: S1, S3, S8, S13, S30–S33.
- Shoulder/upper-limb origins, insertions and actions: S2, S4, S14–S26.
- Caveat: prefer S6/S7 for H zone and S10/S11 for G-/F-actin wording; do not cite the blocked StatPearls NBK539723 page.

## Previews and validation

- `preview.svg` / `preview.png` — core identity pack contact sheet.
- `preview-muscular.svg` / `preview-muscular.png` (1800×1720) — all 16 diagrams and 15 muscular sprites.
- `preview-muscular-mobile.svg` / `preview-muscular-mobile.png` (390×1520) — mobile-width rendering check.
- `muscular-asset-manifest.json` — machine-readable paths, titles, alt text, sprite IDs, sources, recommended graphic placement, and responsive usage.

Expected validation: every SVG parses as XML; IDs are unique within each file and sprite symbols are unique; every internal `aria-labelledby`/fragment reference, preview image reference and sprite reference resolves; the manifest parses and every file/source reference exists; desktop render reports 16 images, 15 uses and 44 symbols; mobile render reports 16 images, 15 uses and no horizontal overflow. `git diff --check` reports no whitespace errors.

## Codex visual alignment

The authoritative reference is the Codex checkout at `e03d321`. The pack keeps the shared curriculum palette (`#060A10`, `#4ED7E5`, `#456EFF`, `#D8DCD5`, `#EF6672`) and baseline curriculum accents (`#F2A33C`, `#8CA7BE`); it does not adopt scoped Bot10/title/HUD accents or app-only gradients. Typography now uses the loaded stacks `Space Grotesk, Manrope, sans-serif`, `DM Mono, monospace`, and `Manrope, system-ui, sans-serif`. Panel fills use `#08111C` with `#101D2D` details, and diagram grid groups use `.24` opacity. The stale “ASTRAL CHAIN PALETTE” label was removed, the posterior deltoid marker was numbered `03`, and mobile guidance now states that small cards should use sprite symbols. No anatomical term, source code, or teaching claim was changed.

Observed validation on `visual/curriculum-assets-bot7-codex-align`: 57 SVGs parse; 44 unique sprite symbols; 16 manifest diagrams; 33 sources; zero reference or manifest errors. Desktop render reports 16 images, 15 uses, 44 symbols, 1800px width; mobile render reports 16 images, 15 uses, 44 symbols, 390px width. Text-bounds checks found no overflow across 408 diagram text nodes or 80 preview text nodes. A source-diff audit confirmed all 19 changed asset files are fully explained by the visual-only edits. `git diff --check` reports no whitespace errors.
