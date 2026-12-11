# Landwright · silhouette clarity patch · app 3.3

This pack follows `../docs/clean-vector-art-v2.md` together with the stricter `../docs/clean-vector-v2-patch.md`. The patch takes priority for silhouette clarity, three-tone simplification and controlled player accents. All six supplied approved/comparison images are retained in `reference/clean-v2/`. They are development references only. Every gameplay asset is independently authored SVG; no crops, bitmaps, text glyphs, stock icon pack, cloud generation or external services are used in sprites.

## Design and visual review

The redesign uses deliberate contours, one warm near-black ink family, larger uninterrupted color areas, restrained material shading, common ground baselines and optically consistent outlines. Worker, Scout, Fighter, Guardian, Trapper, Bombardier and Apothecary now have independently drawn heads, bodies and stances, without faces. Worker is hunched with a sack, Scout runs with a long spyglass, Fighter has a wide armored stance, Guardian is dominated by a tower shield, Bombardier by a round charge, and Apothecary by a bell cloak and large bottle. Mechanical units and ships have separate cargo/combat profiles. Every canonical SVG has at most three fill colors; foreground contours use one ink. Player color is limited to caps, shields, banners, stripes or trim, rather than whole bodies. Buildings use compact architecture and conspicuous structural equipment. Terrain is quieter: most grass is unmarked, forest has two simple tree masses, mountains have broad faces, and water has two subdued short waves. Thin grid lines and common contact shadows are rendered separately by Canvas. HP and ownership dots occupy a separate footer under foregrounds.

A **32-asset pilot** was created before expanding the library. It is retained in `pilot-v2/`. Pilot and final HTML galleries compare the old/new pack on the same board with dense/sparse areas, multiple factions, selection, HP and remembered terrain. They include actual HUD-sized resource strips and explicitly labeled worker-panel mockups. The pilot includes all seven required unit classes, HQ, Lumber Mill, Mine, Watchtower, forest/mountain/water and oil/crystal deposits. **House is absent from the live building inventory**, so none was added. Solid silhouette previews were inspected alongside color previews at 128/64/48/32px; the gallery has a silhouette toggle. All assets appear at 24/32/48/64/128 CSS px; resources additionally appear at 16px. All owner palettes, Sentinel directions, wall/bridge masks, valid deposits, seven terrain/foreground combinations and visibility states are included.

The pilot, final mixed-board proof, main contact sheet, symbol proof and connection sheet were rasterized locally with optional existing Cairo/Pillow tooling and inspected. Those are isolated art/composition proofs, **not Android game screenshots**. Final browser/WebView visuals and physical touch performance remain for on-device review. The browser-independent HTML galleries are fully generated without a graphics converter or native graphics dependency.

The immediately preceding clean-v2 pack is retained in `legacy-v2/` and Git history at `c7554b0`; the first pack remains in `legacy-v1/`. Comparisons now use the immediately preceding clean-v2 pack. It is used only for development comparisons and is never loaded as runtime fallback. The archived original authoring script is under `../scripts/legacy/`; it is historical reference, not part of the build. Canonical new sprites contain 1,073 simple vector shapes versus 1,187 in the preceding clean-v2 pack; shape count is reported for comparison, not used as a quality threshold.

## Complete inventory

| Category | SVGs | Implemented coverage |
|---|---:|---|
| Units | 16 | 12 live types; undeployed Sentinel plus four upright deployed directions |
| Buildings | 90 | All 45 live types plus 45 additional wall connection masks |
| Resources | 22 | Exact live stock inventory; no new resources |
| Terrain | 9 | Seven types and two sparse grass variants |
| Deposits | 8 | All legal terrain combinations for six natural deposit families |
| Landmarks | 6 | Five typed landmarks and intentional legacy generic landmark |
| Improvements | 22 | 16 bridge masks and armed/pending barricade/trap/bomb states |
| Actions | 79 | Actual contextual controls, navigation, stats and victory symbols |
| Status | 28 | Separate gameplay/status overlays |
| **Total** | **280** | **No inventory discrepancy or missing ID** |

See `inventory.md` and `../assets/art/manifest.json` for ID, path, purpose, faction and variant mappings. Wall/bridge masks retain N=1, E=2, S=4, W=8. Same-owner mixed-wall connection rules remain unchanged. Sentinel barrels rotate independently of upright chassis.

## Canonical SVG and palette contract

Map sprites and terrain use 64×64 viewBoxes; resource/action/status icons use 32×32. Foregrounds are transparent. Terrain is an opaque borderless square; there are no baked grid lines or rounded tile corners. Materials retain fixed colors. Only `__FACTION_BASE__`, `__FACTION_SHADOW__`, and `__FACTION_LIGHT__` accents change via `../src/assets/art/palette.ts`. Existing four player base colors and assignments are unchanged. Identical geometry is used for every owner. Owner-number dot markers supplement color.

`../src/assets/art/index.ts` caches resolved SVG strings and lazily loaded Canvas image variants. It does not parse/recolor on every frame. Asset-ready events schedule a shared redraw; destroying a map removes its listener. The map consumes the same observer-projected state. Unknown tiles reveal no terrain/deposits, concealed hazards stay concealed, remembered content stays remembered. Art cannot consult unprojected live enemy state.

## Edit, generate, validate

- Edit canonical `../assets/art/<category>/<id>.svg` directly, or update the explicit drawing paths in `../scripts/generate-art.mjs`. `node scripts/generate-art.mjs` deliberately overwrites the full canonical library. `--pilot` writes only `art/pilot-v2/assets/` and leaves the playable library intact.
- `npm run build` compiles the canonical manifest/SVGs into the ignored `src/assets/art/catalog.ts`, then builds the normal offline distribution. No authoring or graphics converter runs during builds. `scripts/art-patch.mjs` contains independent patch silhouettes and the author-time three-tone policy; it is applied before canonical SVG output.
- `npm run art:validate` builds and runs deterministic Node validation, using only existing project dev dependencies. It checks the three-fill-tone limit and consistent foreground ink, full inventory/variant coverage, source contracts, owner accents, palette resolution, unchanged faction geometry, safe local SVG, foreground bounds including transforms/strokes, and baseline space for HP. Orthogonal connectors intentionally meet cell edges.
- `npm test` includes the validator and all existing game/UI/fog/cache tests. No gameplay or save format changes are needed.
- After building, `npm run art:gallery` regenerates standalone `gallery.html`; `node scripts/gallery-art.mjs --pilot` regenerates the pilot gallery. Open either locally without network access.
- Optional existing Python Pillow/system Cairo can produce local proof PNGs: `python scripts/preview-art.py`, `python scripts/preview-composition.py [--pilot]`, `python scripts/preview-symbols.py`, `python scripts/preview-silhouettes.py [--pilot]`. These limited proof renderers approximate rounded rectangles and are not required to build, validate or view the HTML gallery.

Large reference images, archive, pilot and galleries are outside runtime `assets/` and are excluded from the APK/PWA. See `../docs/silhouette-patch-verification.md` for release checks and actual limitations.
