# AN-ATOMIZED curriculum visual assets

Original SVG artwork for chapter and lesson presentation. No UI code is wired to this pack; Kilo can opt in where needed.

## Files

- `chapter-01-skeleton.svg` … `chapter-10-reproductive.svg` — 128px chapter emblems for cards, headers, and lesson rails.
- `identity-01-skeleton.svg` … `identity-10-reproductive.svg` — 640×220 chapter identity plates with number, title, and system subtitle.
- `category-*.svg` — six anatomical category icons: bone, cartilage, disc, organ, vessel, nerve.
- `phase-*.svg` — learn, practice, challenge, and review symbols.
- `progress-*.svg` — locked, available, active, complete, and mastered states.
- `completion-seal.svg` — 128px completion presentation seal for lesson/challenge completion.
- `progress-track.svg` — 640×24 five-stage progression rail.
- `curriculum-icons.svg` — reusable symbol sprite containing every icon above plus `mark-chain` and `mark-atom`.
- `muscular/*.svg` — sixteen original muscular-system diagrams: hierarchy, sarcomere, actin/myosin, crossbridge cycle, ATP roles, NMJ, excitation–contraction coupling, motor unit, contraction, attachment, origins/insertions, joint actions, anterior/posterior shoulder plates, rotator cuff, and movement.
- `preview.svg` / `preview.png` — contact sheet of the core pack.
- `preview-muscular.svg` / `preview-muscular.png` — desktop contact sheet of all sixteen muscular diagrams and fifteen muscular sprite symbols.
- `preview-muscular-mobile.svg` / `preview-muscular-mobile.png` — 390px mobile-width rendering check.
- `muscular-asset-manifest.json` — machine-readable asset map, alt text, source codes, recommended graphic placement and sprite IDs. Its `lessonSequence` is a placement crosswalk, not application lesson data; Bot3 owns lesson order and Kilo wires assets by `lessonId`.

## Direct image use

```html
<img src="/assets/curriculum/chapter-01-skeleton.svg" alt="Skeleton chapter emblem" width="96" height="96">
<img src="/assets/curriculum/phase-challenge.svg" alt="" width="32" height="32">
<img src="/assets/curriculum/muscular/sarcomere-organization.svg" alt="Sarcomere organization" width="960" height="520">
```

## Sprite use

```html
<svg width="32" height="32" aria-hidden="true">
  <use href="/assets/curriculum/curriculum-icons.svg#phase-challenge"></use>
</svg>
```

Sprite IDs are system names rather than numbered filenames: `chapter-skeleton` … `chapter-reproductive`, `category-bone`, `phase-learn`, `progress-complete`, `completion-seal`, `progress-track`, `mark-chain`, `mark-atom`, etc. Muscular IDs are `muscle-hierarchy`, `muscle-sarcomere`, `muscle-actin-myosin`, `muscle-crossbridge`, `muscle-atp`, `muscle-ec-coupling`, `muscle-motor-unit`, `muscle-nmj`, `muscle-contraction`, `muscle-attachment`, `muscle-origins`, `muscle-joint-actions`, `muscle-movement`, `muscle-shoulder`, and `muscle-rotator-cuff`.

For responsive lesson art, keep the native viewBox ratio and use `max-width:100%; height:auto`. At card sizes under roughly 160px, use the 64px sprite symbol instead of shrinking fine labels. All diagrams are schematic teaching figures, not realistic anatomy or clinical guidance; source codes and full references are in `muscular-asset-manifest.json`.

## Visual rules

- Keep the 64px icon grid; scale as a whole rather than redrawing details.
- Primary strokes inherit `currentColor` and default to bone white. Accents are fixed cyan `#4ED7E5`, electric blue `#456EFF`, and amber `#F2A33C`.
- Use cyan for structure, amber for active/target state, red only for rejection or error.
- Pair emblems with mono labels and tight letter-spacing; avoid rounded corners and soft gradients.
- Do not recolor emblems to signal mastery — use `progress-mastered.svg` or the existing progress state classes instead.

All marks are original geometric artwork created for AN-ATOMIZED. No game assets or third-party illustrations are included.
