# Visual fixes integration — 3.8.0 (15)

Applied the supplied `CODEX-INTEGRATION.md`, archived verbatim in `art/visual-fixes/`, to the existing game. Gameplay rules, terrain/resource IDs, occupancy, selection targets, fog projection, save migration, portrait configuration, package identity and save origin are unchanged.

## Installed-build audit, before editing

The phone's installed package was `app.verdant.frontiers`, version **3.7.0 (14)**. Its APK was readable through the package path returned by Android. Every web-distribution file matched the checkout's existing `dist` byte for byte. This is the single native WebView wrapper built by `scripts/build-android.sh`; no alternate flavor was found. The installed APK and original distribution were backed up under `/data/data/com.termux/files/home/verdant-frontiers-backups/visual-before-2026-12-12/`.

The chain is `src/ui/app.ts` → projected `knownState()` → `MapView` → `drawArt` → generated `catalog.ts` → packaged `assets/public/assets/sprites/`. The build compiles both sprite registries. A map-tile entry overrides an identically named ordinary sprite entry. The catalog is generated, not the canonical authoring source.

Before the change, buildings used dynamically filtered base/mask SVGs; many production identities were large icons baked into their building PNGs. Terrain/deposit map entries contained complete framed tiles. Landmark subtype emblems were already baked into their artwork, with no duplicate runtime subtype badge.

[The before audit](visual-audit-before.json) records paths, hashes and packaged equality. For HQ, fishery and harbor, it also verifies the **decoded** old source transformation: alpha trim, proportional fit within 225 × 220, centered at x=127.5 with baseline y=225. Those reconstructions matched the old bases exactly. Other old buildings retain their explicit sheet/crop/layer provenance in the sprite registry; their packaged bytes also matched.

## Runtime mappings and changes

| Game/art key | New source | Runtime treatment |
|---|---|---|
| `buildings/hq` | `sprites/buildings/headquarters.png` + `masks/headquarters.png` | Supplied flag coverage only; full registered 256 × 256 source |
| `buildings/fishery`, `buildings/harbor` | `sprites/buildings/harbor.png` + `masks/harbor.png` | Supplied roof coverage only; no baked waves or pearl badge |
| `buildings/sawmill`, `buildings/lumber` | `sprites/buildings/sawmill.png` | Neutral roof coverage, timber and logs preserved |
| `buildings/shipyard` | corrected `sprites/buildings/shipyard.png` | Neutral boat coverage inside an explicit boat region; crane, beam, hook and legs preserved |
| `terrain/mountain` | `terrain/mountains_overlay.png` | Slate base plus full-cell transparent overlay |
| `terrain/hills` | `terrain/hills_overlay.png` | Corrected available artwork; **no hills terrain ID exists in the game** |
| `deposit-tiles/crystals` | `terrain/crystal_deposit_overlay.png` | Rocky base plus overlay |
| `deposit-tiles/oil` | `terrain/oil_seep_overlay.png` | Muted earth plus overlay |
| `deposit-tiles/spices` | `terrain/saffron_field_overlay.png` | Dry soil plus overlay; existing resource ID is `spices` |
| `deposit-tiles/gold` | `terrain/gold_deposit_overlay.png` | Corrected available artwork; **gold is not a valid natural deposit in current saves** |
| `deposit-tiles/herbs` | `terrain/dye_herb_patch_overlay.png` | Muted land plus overlay |
| `deposit-tiles/pearls` | `terrain/pearl_bed_overlay.png` | Same water base/wave field as adjacent water, plus overlay |
| `terrain/grassland-0…3` | `terrain/grassland_0.png…grassland_3.png` | Stable seed/coordinate hash; no camera/turn input |

Source paths in the table are relative to `art/visual-fixes/`. `assets/sprites/manifest.json` binds building IDs, mask paths, per-owner PNGs and renderer geometry. `assets/sprites/map-tiles.json` binds terrain/deposit paths and exact source hashes. Inventory resource icons are unchanged. Tungsten remains a valid original deposit and retains its original visual mapping; it was not renamed to gold. The supplied hills and gold art is reviewed in a separate gallery rather than inserted into an invalid game save.

The six replacement building IDs use **prebaked masked PNG variants** for all four player colors and neutral ownership. The existing shared tint helper now supports alpha-preserving source-atop math for these assets. This preserves even the supplied artwork's partially transparent pixels and avoids additional runtime SVG filters for the replacements. The other building mappings retain their existing dynamic mask workflow. HQ/harbor never use a gray-color heuristic: the supplied grayscale maps determine coverage directly. Base and mask are not independently cropped or scaled.

The common ground baseline is 0.88 cell, centered at x=0.5. HQ uses a 0.94 full-source scale; sawmill/lumber use 0.68; harbor/fishery/shipyard use 0.90. The sawmill ends up about 72% of its old visible width. This is smaller than the suggested 85% starting point so the complete HQ flag can stay within its cell while its house body is both wider and taller than the sawmill. Conservative source-body bounds yield widths of approximately 201 versus 161 pixels and heights of at least 144 versus 134 pixels per 256-pixel cell. Geometry is explicit renderer metadata, independent of atlas trimming. Touch targets and occupancy remain one cell.

Twenty-three other building bodies were rebaked without the oversized role icons. The renderer draws output/role icons at **21% cell width**, lower-right, above the HP/ownership strip. Production icons come from actual building outputs: for example, sawmill shows planks and refinery shows munitions. Fishery shows food, never pearls. Building status badges have their own upper-left lane, clear of the HQ flag. Landmark subtype emblems are still drawn exactly once; ownership/capture indicators remain.

Terrain bases and overlays use shared, device-pixel-snapped cell boundaries. The eight supplied overlays retain their baked padding and have transparent perimeters. Legacy full-cell frames and resource overlays are no longer drawn for these entries. Grass has four deterministic variants: the review seed yielded 249 plain cells out of 1,024 (24.3%). Water has a stationary world-coordinate wave field. Current game saves have one water terrain ID and no depth field: shallow shading is a visual treatment derived only from currently visible land-water edges. Narrow shore strips never consult unexplored or hidden neighbors. Fog covers the complete composition.

## Captures and pixel comparisons

The device's `screencap` command failed with “Capturing failed”; the session has no authorized screen-capture/ADB automation channel. Android package metadata could be queried, but `dumpsys package` was denied the DUMP permission. **No Android/WebView screenshots or touch/FPS measurements are claimed.**

Instead, `scripts/review-visuals.mjs` runs the **actual MapView and art loader** on an offscreen Skia Canvas. Before uses the preserved installed distribution; after uses the final distribution. Both load the same importable, rules-validated `artifacts/visual-review/review-state.json`, with blue and rose buildings, real deposits, production buildings, coast corners and landmarks. The state SHA-256 and exact camera settings are recorded in the capture metadata. Additional fog captures use the same deterministic projection setup.

The viewport is 432 × 650 CSS pixels at DPR 2. Fit scale is 33.0833 pixels/cell; close scale is 72. Further captures cover terrain, coast, badges, fog and fractional pan/zoom (37.35 pixels/cell). PNGs are full resolution; compact JPEG pairs are provided to reduce memory use when reviewing on the phone.

Local delivered files, relative to the project folder:

- `artifacts/visual-review/index.html`: comparison index.
- `artifacts/visual-review/compare-fit.jpg`, `compare-close.jpg`: small side-by-side previews.
- `artifacts/visual-review/before-fit.png`, `after-fit.png`, `before-close.png`, `after-close.png`: full captures.
- Equivalent `before-*`, `after-*`, `compare-*` files for `terrain`, `coast`, `badges`, `fog`, `fractional` and `unused-art`.
- `artifacts/visual-review/review-state.json`: importable review save, not the user's private autosave.
- `before-capture.json`, `after-capture.json`: state hash, cameras and repeated-frame/zoom-pan-restore checks.

[Pixel checks](visual-pixel-checks.json) compare runtime-selected blue/rose artwork and verify **zero color differences outside coverage**, zero altered black-outline pixels and zero painted transparent pixels for all six replacement IDs. [Capture comparisons](visual-capture-comparison.json) verify the matching save/cameras and sample the two adjoining mountain boundaries at fit, close, terrain and fractional zoom: both sides have identical RGB values at every sampled boundary. This is a targeted seam check, not an exhaustive proof of every device rasterization.

Full after-image aesthetic inspection in chat was stopped after repeated Termux interruptions. Compact file-based previews were saved, and comparisons were subsequently performed numerically without transmitting large inline images. The saved pairs remain available for human review.

## Checks and reproducibility

Final results: **173/173 tests pass** (including nine new visual regression tests), Android build passes, signature/alignment verification passes, and `verify-apk.py` confirms every distribution file matches its packaged copy. All six captured camera views are pixel-identical on repeated draws and after zoom/pan restoration, for both builds. The importable review save passes the normal save decoder and rules validator.

The delivered APK is **3.8.0 (15)**, SHA-256 `cbf175431e699af8fe4d087a2f8a0ff340fcded2b97182991f183ef31ed1bd1d`. Its signing certificate matches the installed 3.7.0 APK. [The after audit](visual-audit-after.json) records the exact final runtime paths, masks, geometry, file hashes and packaged equality.

An in-place command-line install was attempted without uninstalling or clearing data. Android rejected private-file access; streaming the APK also failed at the package-installer session boundary (cross-user permission, then AppOps with the current user). **Installation is not confirmed.** Use the delivered APK with Android's normal package installer to update the existing app; do not uninstall it. Device screenshot reproduction remains outstanding. Relevant coverage includes full-source hashes, registered mask bounds, both owner colors, alpha preservation, HQ/sawmill proportions, source padding, no duplicate terrain/resource layers, badge placement, deterministic grass, identical hidden-state rendering, explored deposit memory, shore visibility, snapped edges, repeated-frame stability, save import and normal UI camera/interaction regression tests.

```sh
npm ci
NODE_OPTIONS=--max-old-space-size=256 npm test
NODE_OPTIONS=--max-old-space-size=256 JAVA_TOOL_OPTIONS=-Xmx256m npm run android
python3 scripts/verify-apk.py
node scripts/review-visuals.mjs dist after
node scripts/check-visual-pixels.mjs
python3 scripts/compare-visual-captures.py
```

To regenerate the before captures locally, replace `dist` in the review command with `/data/data/com.termux/files/home/verdant-frontiers-backups/visual-before-2026-12-12/dist` and use the label `before`. Both commands reuse the same review save. On another machine, build commit `c69c675` in a separate directory and supply that distribution path. The current review script generates and validates the review save when absent. Pillow is required for the Python art authoring/comparison scripts; the canvas capture dependency is a pinned development dependency, not an APK runtime dependency.

Canonical asset authoring is reproducible with:

```sh
node scripts/bake-sprites.mjs
node scripts/integrate-map-fixes.mjs
node scripts/bake-sprites.mjs --production-bodies
python3 scripts/integrate-visual-fixes.py
npm run build
```

The integration script defaults to the archived supplied pack. Normal builds use committed authored PNGs and do not rebake artwork.

## Remaining limits and issues

- Device/WebView rendering, actual touch gestures, screenshot capture, animation smoothness and physical small-icon readability still need device review. Offscreen checks cannot establish those outcomes.
- At fit scale, a 21% badge is only about seven CSS pixels wide. This is intentionally unobtrusive; fine icon details may require closer zoom. The narrow shore strip similarly becomes subpixel at very distant zoom.
- Hills and gold have corrected artwork but no legitimate live terrain/deposit ID. Adding them to normal maps would be a rules change and was not done.
- Other untouched forest/farmland/desert art and tungsten retain their existing style. This patch is scoped to the supplied assets and production-badge cleanup, rather than a complete terrain redraw.
- The comparison uses a deterministic review save because no exported user save was supplied. The user's installed private save was neither read nor erased.
- The most likely identified cause of the Termux failures was huge typed-array assertion output from outdated full-image tests. The failure was reproduced with a compact message, then the actual tint mismatch was fixed. Image comparisons now produce bounded errors, tests run serially, and the final runs use memory limits. Android process-kill logs were unavailable, so the exact OS cause is not proven.
