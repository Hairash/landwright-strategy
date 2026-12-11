# Original Landwright vector pack · 3.1

The supplied atlas in `reference/` is a visual direction reference, never a runtime sprite sheet. All 280 canonical SVGs are independently authored vector shapes. See `../docs/vector-art-brief.md` for the supplied requirements and `inventory.md` for every gameplay ID and variant. No generated-image service, bitmap crops, embedded raster artwork, SVG text, external fonts or network dependencies are used in the pack.

## Coverage

| Category | Canonical SVGs | Coverage |
|---|---:|---|
| Units | 16 | 12 live types; undeployed Sentinel plus four upright deployed directions |
| Buildings | 90 | 45 live types; 45 additional wall connection variants |
| Resources | 22 | Every stock resource |
| Terrain | 9 | Seven live terrains and two extra grass variants |
| Deposits | 8 | All valid combinations of six deposit families with terrain |
| Landmarks | 6 | Five live types and intentional legacy generic fallback |
| Improvements | 22 | 16 bridge masks; barricade, trap and bomb, each pending/armed |
| Actions | 79 | Context actions, menus and directional controls |
| Status | 28 | Separate gameplay overlays |

Foregrounds and terrain use a 64×64 viewBox; resource/action/status icons use 32×32. Foregrounds are transparent; terrain fills the full square without a baked grid. Assets retain warm material colors. Only explicit `__FACTION_BASE__`, `__FACTION_SHADOW__`, and `__FACTION_LIGHT__` accents change owner palette. Runtime palette definitions live in `../src/assets/art/palette.ts`. Owner colors match existing gameplay colors. One to four small dots under owned objects supplement color; their count matches the player's number in the HUD. HP, cargo/work counts, pending recruitment and status overlays are separate from base art.

Each building has role-specific architecture/equipment. Units have role-specific gear and machines; directional Sentinel barrels change direction while chassis remain upright. Wall masks use N=1, E=2, S=4, W=8, preserving same-owner mixed-wall adjacency. Bridge masks follow the same convention. Neutral landscapes and landmark materials retain neutral colors.

## Edit and rebuild

1. Edit canonical `../assets/art/<category>/<ID>.svg` directly; update `manifest.json` for new IDs. `../scripts/generate-art.mjs` contains the original hand-authored drawing paths and reusable primitives. Run it only when intentionally regenerating the entire pack: it overwrites canonical SVGs.
2. `npm run build` compiles the manifest and SVG sources into the ignored `src/assets/art/catalog.ts`, then builds the existing offline distribution. No optional graphics library is required. Do not edit the generated catalog.
3. Run `npm test` for inventory, SVG safety/contract, palette, Canvas cache/projected-fog and gameplay/UI checks.
4. Run `node scripts/gallery-art.mjs` after building to regenerate `gallery.html`. Open it locally; it is standalone and works offline. It includes every sprite at 96/48/24px, every owner palette, terrain/deposit and terrain/foreground combinations, fog examples and an explicitly labeled action-panel mockup.
5. Optionally run `python scripts/preview-art.py` where Python Pillow and system Cairo are installed. This locally rasterizes a contact sheet into ignored `artifacts/`. It is a limited preview renderer (rounded rectangles are approximated), not a build dependency or a substitute for Android WebView checks.

## Runtime integration

The Canvas renderer consumes the same observer-projected state as before. Unknown terrain receives no terrain/deposit art. It never searches authoritative state for hidden occupants. Last-known buildings and deployables get stale/fog treatment. Only the observer's own projected production estimates may show an input-starved badge. Palette-resolved SVG strings and lazily loaded Canvas image variants are cached; decoding completes asynchronously and schedules a shared redraw. Destroying a map removes its redraw listener.

The main HUD always shows all 22 resource quantities in deterministic order, in a responsive grid. Resource explanations and exact uses remain available on long press. Map title and ± buttons are removed; Fit, pinch/wheel zoom, portrait orientation, menus, tooltips, recruitment, undo, tutorial goals, bot playback and saved per-player camera views are preserved. Unit panels reuse the unit art as portraits and show HP/movement pictograms. Game rules, configuration/balance and save formats are unchanged.

See `../docs/vector-art-verification.md` for actual verification and remaining device checks.
