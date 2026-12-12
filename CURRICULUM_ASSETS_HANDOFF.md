# Curriculum graphics handoff — Bot 7 → Kilo

All artwork is original AN-ATOMIZED geometry in the ASTRAL CHAIN palette. No curriculum data, lesson ordering, navigation, or UI component was changed by Bot 7. Assets live in `public/assets/curriculum/` and are ready for Kilo to wire into the UI implementation.

## Asset map for the redesigned screens

| Screen / state | Asset(s) | Suggested use |
| --- | --- | --- |
| Chapter selection | `chapter-01-skeleton.svg` … `chapter-10-reproductive.svg` | 128px emblems in chapter cards. Sprite IDs are `chapter-skeleton` … `chapter-reproductive`. Keep the existing Chapter 1-only lock rule; dim locked emblems with CSS opacity. |
| Chapter identity | `identity-01-skeleton.svg` … `identity-10-reproductive.svg` | 640×220 plates for chapter headers/lesson rails. Do not stretch; scale as a whole. |
| Lesson phases | `phase-learn.svg`, `phase-practice.svg`, `phase-challenge.svg`, `phase-review.svg` | 32–48px marks for the Learn → Practice → Challenge → Review rail. Use `phase-review` for the Completion/Review tab. |
| Structure categories | `category-bone.svg`, `category-cartilage.svg`, `category-disc.svg`, `category-organ.svg`, `category-vessel.svg`, `category-nerve.svg` | Atlas index and reference-panel labels. Bone/cartilage/disc are covered by the current skeleton model; organ/vessel/nerve are ready for later systems. |
| Progression states | `progress-locked.svg`, `progress-available.svg`, `progress-active.svg`, `progress-complete.svg`, `progress-mastered.svg`, `progress-track.svg` | Map app states `not-started → locked`, `available → available`, `in-progress → active`, `completed → complete`, `mastered → mastered`. The 640×24 rail is a full five-stage legend. |
| Challenge / completion | `completion-seal.svg`, `phase-review.svg` | Seal beside completion stats; review mark for the phase tab. Derive all displayed numbers from recorded attempts only. |

## Quick use

```html
<img src="/assets/curriculum/chapter-01-skeleton.svg" alt="Skeleton chapter" width="96" height="96">
<svg width="32" height="32" aria-hidden="true"><use href="/assets/curriculum/curriculum-icons.svg#phase-challenge"/></svg>
```

Primary strokes use `currentColor` (default bone white `#D8DCD5`). Fixed accents: cyan `#4ED7E5`, electric blue `#456EFF`, amber `#F2A33C`. Cyan = structure, amber = active/target, red `#EF6672` only for error/rejection. Keep the 64px icon grid and square linecaps; avoid rounded corners.

`preview.svg` and `preview.png` (1720×1240) are the contact sheets covering every asset, including the completion seal and progression rail.

## Coordination notes

- Kilo owns UI wiring. These assets require no component changes and introduce no new dependencies.
- No text in the identity plates should be treated as live data: they are static artwork. Render live chapter titles in the UI; use the plates where static decoration is acceptable.
- Do not recolor emblems to signal mastery; use the dedicated progress states.
- Accessibility: decorative icons should be `aria-hidden="true"`; use `alt` text only when the emblem conveys meaning.
- Validation: every SVG parses as XML; sprite IDs and preview entries were checked against the delivered files. No stock or third-party artwork is included.
