# Current map correction layer · 3.6.0

The latest overrides are documented in [map-rendering-fixes.md](../docs/map-rendering-fixes.md). They take priority over the historical 3.5 authoring notes below: HQ is **flag-only**, Fishery is the supplied wave-free harbor without a pearl emblem, Farm colors its small outbuilding, and mountains/deposit tiles use the complete source PNG with a renderer base fill. Named landmark IDs use a single supplied badged arch. Native pack terrain colors remain unchanged.

`assets/sprites/map-tiles.json` registers full terrain/deposit PNGs and their background fills; the original 280 gameplay-art mappings retain their IDs. `node scripts/integrate-map-fixes.mjs` reproduces the new overrides from `art/map-source/`. The archived full source manifest is retained alongside the selected inputs and hashes. The older `sprites:bake` command targets historical sheets and should not be used to overwrite this drop.

# Landwright · calm terrain and dynamic building paint · 3.5.0

The supplied unit, object and resource sprites retain their vivid palette. All nine terrain variants receive a separate calm grade: luminance-weighted saturation 32%, contrast slope 55%, and channel offset 38.25/255. This compresses terrain channels to 38–179 while preserving opaque square coverage. Forest contours, mountain snow, water, crops and desert are all treated; units, buildings, deposits and hazards remain vivid.

## Redrawn buildings and meaningful owner regions

`tilesets/buildings-painted.png` is an imagegen edit of the supplied `buildings.png`. Complete roof faces, awnings and tent canvas are deliberately marked magenta by the artist. Original wood, plaster, stone, metal, cargo, red hospital crosses and water remain separate. The source sheet is an authoring template, never displayed directly in the game. The originals and SHA-256 provenance remain in `tilesets/sources.json`.

The baker extracts the marked surfaces into grayscale `*-mask.png` files and writes a neutral `*-base.png`. It no longer selects building pixels by vertical height or generic blue/brown hue. Missing paintable surfaces get a deliberately drawn cloth flag on a pole in the upper corner: mines, fields, stone towers, walls, cranes, the obelisk, ballista and the apothecary house. These retain their original structural materials. Roof/awning/tent regions and flags have clear outlines rather than arbitrary color strips.

Every one of the 90 building states—including all wall connections—has a base and explicit mask. Resource emblems occlude the mask, so clothing dye cannot spill over a building's product symbol. Hospital's red cross stays fixed. The same mask is used for every owner.

At runtime the catalog embeds base/mask PNGs in a self-contained SVG. An sRGB color matrix multiplies the mask's grayscale lighting by the owner's actual RGB palette. Canvas and UI use the same resolved artwork. Resolved markup and images are cached per ID/owner; no per-frame pixel recoloring occurs. This supports owner changes and neutral previews without selecting precolored building files. Four-owner PNGs are retained only for visual proofs and galleries; tests compare them with the runtime mask math. Units continue to use their existing four-color PNG variants.

## Inventory and review

The same 280 game mappings remain: 16 unit states, 90 building/connection states, 22 resources, nine terrain variants, eight deposits, six landmarks, 22 improvements, 79 actions and 28 statuses. The 704 color-preview PNGs plus 180 building base/mask PNGs are committed. No game types, resources or rules were added.

Open `sprites-gallery.html` alongside the project to inspect all mappings at 128/64/48/32px, player previews, resource strip and a mixed board. See `sprite-inventory.md` for source cells/composites. Proof PNGs under ignored `artifacts/` are composition previews, not Android screenshots. Legacy vector galleries and older manuals remain historical references.

Missing exact game types still use a supplied/redrawn building with a resource emblem. Guardian, Transport and deployed Sentinel retain their previous composite recipes; wall/bridge connection bits remain N1/E2/S4/W8. Source sheets and authoring galleries are outside runtime assets and excluded from APK/PWA bundles.

## Reproduce

- Edit the magenta ownership regions in the authoring sheet, or update explicit composition recipes in `../scripts/bake-sprites.mjs`. `../scripts/paint-regions.mjs` handles artist-mask extraction, flag geometry, color compositing and the terrain grade.
- `npm run sprites:bake` regenerates PNGs and manifests offline using Node built-ins. Regular builds do not run imagegen or rebake art.
- `npm run build` embeds building masks into the runtime catalog and compiles the offline game.
- `npm test` checks provenance, inventory, opacity, owner geometry, dynamic building color resolution, unchanged materials, preview/live mask parity and terrain grade, alongside existing game/UI/fog/save/cache tests. Archived vector tests remain included.
- `node scripts/sprite-gallery.mjs` and `node scripts/preview-sprites.mjs` regenerate current visual reviews after baking/building.
- `npm run android` and `python scripts/verify-apk.py` produce and validate the signed update using the existing private identity.

Portrait, saves, camera behavior, observer projection and game rules are unchanged. Physical Android visual and touch testing remains a manual check.
