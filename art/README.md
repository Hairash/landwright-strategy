# Landwright supplied sprites · 3.4.0

The active artwork now uses the user's supplied PNG tilesets. This request supersedes the earlier SVG-only and three-tone authoring rules. The previous vector packs, manuals, and galleries remain historical references; the runtime catalog uses the supplied sprite pack.

Open `sprites-gallery.html` alongside this project directory to review every mapping at 128/64/48/32px, all four owner palettes, HUD resources and a mixed board. See `sprite-inventory.md` for exact game IDs, source cells, composites and directional/connection variants. The gallery and generated proof PNGs are composition previews, not Android screenshots.

## Sources and mapping

Seven unchanged originals are stored in `tilesets/`; `sources.json` records their original filenames and SHA-256 hashes. Six sheets supply the live art; the alternate terrain sheet is retained for provenance. Authoring sheets and galleries are outside runtime assets and are excluded from APK/PWA builds.

The 280 game mappings cover 16 unit states, 90 building/connection states, 22 resources, nine terrain variants, eight deposits, six landmarks, 22 improvements, 79 actions and 28 statuses. No units, resources, capabilities or gameplay rules were added. Existing inventory IDs remain authoritative.

Direct matches use cropped supplied pixels. Missing building types use a supplied building with a large resource emblem. Guardian uses the supplied armored defender plus shield; Transport uses a crate store and wheeled chassis. Siege uses the supplied cannon with existing siege rules. Deployed Sentinel variants rotate a weapon region while keeping operator and tripod upright. Walls/bridges retain existing N1/E2/S4/W8 connection masks. These approximations are listed in the inventory for later dedicated art replacements.

## Player colors

Each of the 106 owned mappings has neutral plus four player variants, using the existing player assignments. Clothing, flags and shields use the source blue regions. Fighter also colors its torso uniform. Buildings color roofs, flags or selected base regions; Hospital retains its red medical cross. Color masks preserve source lighting, opacity and unselected materials. Guardian's large shield supplies its ownership color. Ships retain their neutral sails and use colored flags.

The 704 committed runtime PNGs are 256px square. Foregrounds are transparent; terrain fills an opaque square without the sheet's rounded frame. Soft sheet debris and tiny disconnected neighboring fragments are removed during extraction. Resource deposits overlay the existing terrain. Existing fog projection, visibility, camera, saves, portrait layout and game rules are unchanged.

## Reproduce and validate

- Edit explicit crop, mask and composition recipes in `../scripts/bake-sprites.mjs`, then run `npm run sprites:bake`. This optional offline authoring step uses Node's built-in PNG codec and zlib; no image service or native graphics package is required.
- `npm run build` loads the committed PNG manifest and compiles the offline runtime catalog. It does not rebake artwork.
- `npm test` includes provenance hashes, full coverage, dimensions/transparency, four distinct owner colors, identical owner alpha masks, preserved neutral materials, and the existing game/UI/fog/cache tests. Legacy vector checks still validate the archived canonical SVG library.
- `node scripts/sprite-gallery.mjs` regenerates the current HTML gallery. `node scripts/preview-sprites.mjs` generates local contact sheets and mixed-board proofs under ignored `artifacts/`.
- `npm run android` builds and signs with the existing private signing identity; `python scripts/verify-apk.py` checks the resulting package.

Runtime images load locally and are cached per sprite/owner. Asset-ready events schedule a shared redraw. No runtime recoloring or network image dependency is introduced. Physical Android visual and touch review remains a manual check.
