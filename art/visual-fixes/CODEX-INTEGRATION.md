# Landwright visual fixes

Apply this patch in the existing game checkout. The PNG paths below are relative to the extracted patch folder. Use the actual runtime IDs from the project. Make this a visual change and preserve gameplay rules, save IDs, occupancy, fog semantics, and touch targets.

## 1. Audit the installed artwork

Before changing anything, trace HQ, fishery/port, sawmill, shipyard, mountains, hills, and all six deposits from runtime ID through the asset registry, renderer and packaged APK. Identify each base sprite, tint mask, and extra overlay. Check which build variant the phone runs. Compare source hashes for verbatim copies and compare decoded images or atlas regions for transformed resources. Capture fit-to-screen and close screenshots from the same save before and after the patch. Keep the save when reinstalling.

## 2. Render borderless terrain

Each overlay below is a transparent 256 × 256 PNG. Paint the square base across the entire cell, then draw one overlay in the full cell bounds, preserving its baked padding. Replace the old framed terrain sprite and legacy resource overlay for these map cells. Keep resource inventory icons and selection/fog indicators.

| Runtime terrain or deposit | Base treatment | Overlay |
|---|---|---|
| Mountain | Muted slate-gray cell | terrain/mountains_overlay.png |
| Hill | Muted olive land | terrain/hills_overlay.png |
| Crystal | Slate or existing underlying rocky terrain | terrain/crystal_deposit_overlay.png |
| Oil | Muted earth | terrain/oil_seep_overlay.png |
| Saffron | Muted dry soil | terrain/saffron_field_overlay.png |
| Gold | Muted rock | terrain/gold_deposit_overlay.png |
| Dye herbs | Existing muted land | terrain/dye_herb_patch_overlay.png |
| Pearls | Same continuous water layer as surrounding cells | terrain/pearl_bed_overlay.png |

Keep mountain and hill silhouettes large with their outline fully inside their cell. Apply fog consistently to the whole terrain composition. If an old full-cell overlay currently draws a frame, remove that legacy layer entirely. Preserve valid deposit display through existing explored and last-seen states.

Use terrain/grassland_0.png through terrain/grassland_3.png as stable variants of ordinary grassland. Start with about a quarter plain cells and choose deterministically from world seed and cell coordinates, independent of scrolling, zooming and turn. Use a single world-aligned repeating wave phase for contiguous water, including the water underneath pearl overlays. Continue to distinguish deep and shallow water with the existing muted colors. Add a narrow, low-contrast shore strip only along visible land-water edges. Implement it with simple edge drawing or the existing terrain transition system, with no gaps at corners and no hints about unexplored neighbors. Use shared snapped cell edges to avoid pixel seams between base tiles.

## 3. Fix building tint and scale

| Building | Replacement art | Tint treatment |
|---|---|---|
| HQ | sprites/buildings/headquarters.png | masks/headquarters.png, flag cloth only |
| Fishery / port | sprites/buildings/harbor.png | masks/harbor.png, roof plane only |
| Sawmill / lumber mill | sprites/buildings/sawmill.png | Keep intended existing roof tint |
| Shipyard | sprites/buildings/shipyard.png | Only the gray unfinished boat is a tint surface. Keep crane, beam and legs wooden. |

HQ and harbor masks are grayscale coverage maps with the same dimensions and registration as their paired PNGs. White applies ownership tint, black preserves the baked artwork, intermediate values soften the edge. Bind by the correct runtime ID. Use the exact source crop or transform the mask and sprite together when packing, scaling or trimming. Apply tint only through mask coverage for these two assets and disable blanket gray replacement there. Preserve the black outlines and warm trim. For shipyard, adapt the existing tint workflow to the boat shape if it has explicit tint coverage. The corrected shipyard PNG supersedes the version in the original ZIP.

Keep a shared building ground baseline and center anchor. Start with the sawmill at about 85% of its current rendered size. Size HQ by its main house body, ignoring the flag when comparing buildings. Make the house body visibly wider and taller than the sawmill body. Tune the HQ scale and anchor against the actual game view so its flag, silhouette and status indicators fit. Preserve aspect ratio. If the normal drawing code trims transparent padding, do the sizing in the renderer or asset metadata so it survives repacking. Leave hitboxes and board occupancy at their established cell sizes.

## 4. Tidy production and landmark badges

Use existing production icon art as a small, consistent lower-right corner badge. Start around 18–22% of the cell width. Offset it above the status strip and keep the building doorway, wheel, or crates readable. Keep status indicators in their own lane. No pearl badge on the fishery. Keep each landmark's baked colored corner badge and remove any redundant runtime badge for it.

## 5. Verify the actual result

- Run the existing tests and Android build. Report the build variant and runtime asset mapping for the changed entries.
- Review matched before/after screenshots of the same save, camera position and zoom. At fit-to-screen and close zoom, inspect adjacent mountains and hills, all six deposits, grassland variation, deep/shallow sea, and land-water corners. The terrain should be subdued, with no card frames or seams, and recognizable beneath units.
- Inspect HQ, sawmill, fishery and shipyard side by side for two owners. Confirm the HQ body reads larger than the sawmill, colors stay within defined regions, the fishery has no waves or pearl badge, and the shipyard support stays wooden.
- Check several production buildings and landmarks. Badges should be legible and avoid the status strip. Verify fog, zoom and pan for misplaced overlays, clipped art, flicker, or accidental information leaks.
- If the target device is available, install the new APK without deleting user saves and reproduce the reviewed view there. Report completed checks, actual screenshot paths, remaining mismatches, and any device check you could not run.
