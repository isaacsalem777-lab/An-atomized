# AN-ATOMIZED Visual Asset Pack

Compact, original SVG asset pack for the ASTRAL CHAIN-inspired redesign direction. All files are original vector assets created for this repository; no proprietary ASTRAL CHAIN assets were used.

## Assets

| Asset path | Purpose | Source | License | Required attribution |
|---|---|---|---|---|
| `public/assets/visual/backgrounds/atmosphere-veil.svg` | Full-screen atmospheric background layer: cool light veil, soft cyan/blue glows, subtle structural grid for hero/lesson/atlas screens. | Original, created in-repo (Bot 2) | CC0 1.0 (project original) | None |
| `public/assets/visual/overlays/scanline-grid.svg` | Tileable HUD overlay for subtle scanlines + tactical grid over panels/3D stage; use at low opacity. | Original, created in-repo (Bot 2) | CC0 1.0 (project original) | None |
| `public/assets/visual/overlays/vignette-glow.svg` | Full-screen vignette and center glow to focus attention on anatomy/central content. | Original, created in-repo (Bot 2) | CC0 1.0 (project original) | None |
| `public/assets/visual/textures/panel-frost.svg` | Tileable frosted panel texture for glass/HUD surfaces; adds micro-noise and fine horizontal structure. | Original, created in-repo (Bot 2) | CC0 1.0 (project original) | None |
| `public/assets/visual/panels/hud-frame.svg` | Decorative HUD frame/border for cards, dialogs, lesson panels, or challenge containers. | Original, created in-repo (Bot 2) | CC0 1.0 (project original) | None |
| `public/assets/visual/panels/reticle-ring.svg` | Reticle/ring accent for selection, target focus, or challenge prompt emphasis. | Original, created in-repo (Bot 2) | CC0 1.0 (project original) | None |

## Usage notes (Kilo / Bot4)

- **Background stack**: `atmosphere-veil.svg` as base `background-image` (cover), then `vignette-glow.svg` (cover, pointer-events none), then `scanline-grid.svg` (repeat, low opacity 0.08-0.2) where appropriate.
- **Panels/cards**: use `hud-frame.svg` as a 9-slice-like decorative layer (`background-size: 100% 100%`) or as an absolutely-positioned overlay. Combine with `panel-frost.svg` as tileable fill behind semi-transparent surfaces.
- **3D stage/targeting**: place `reticle-ring.svg` behind selected structure callouts or challenge target UI; tint via CSS filters/opacity, avoid overpowering anatomy colors.
- **Performance**: all SVGs are small/vector and can be referenced as static assets; prefer CSS `background-image`/`<img>` with `loading="lazy"` only for offscreen decorative elements.
- **Compatibility**: no external fonts, no embedded raster images, no proprietary references. Safe for app bundling and static hosting.

## License summary

- All assets in `public/assets/visual/` listed above are original works created for AN-ATOMIZED by Bot 2 in this task.
- License: **CC0 1.0 Universal (public domain dedication)**, as permissive project-original assets.
- Attribution: **None required** (optional: "AN-ATOMIZED visual asset pack, original").

## Title skull render

`title-skull.webp` is a three-quarter render of the cranial and facial meshes from the bundled BodyParts3D 3.0 skeleton, © DBCLS, [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). The render isolates those meshes and applies a new camera angle, lighting, and illustrative material. See the [model attribution](../anatomy/bodyparts3d/skeleton-3.0/UPSTREAM-ATTRIBUTION.md) for the upstream dataset and GLB modifications.
