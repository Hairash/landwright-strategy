# Current art collection revision 2 · 3.9.1 (18)

Applied the extracted `temp/landwright-current-art-v2` collection to its exact baseline, `6cb8d6bc79b43e8173b2663c2e13945401112e25`, with a clean checkout. Compared all registry keys before copying: the ordinary inventory remains 280 entries, with 29 deliberate record replacements; the 12 map-tile records and 280 canonical companion entries are unchanged. The final compiled catalog has 291 distinct keys because the later map-tile registry overrides the overlapping grass entry. No gameplay, engine, AI, balance, visibility, camera, persistence, or save-migration files changed.

## Installed art and mappings

The collection's `assets/sprites` and `assets/art` trees are installed at their supplied paths. Authoring sheets, original integration instructions, building map, changeset, exact `ART-INDEX.json` and `UNLOCK-ICON-MAP.json` are preserved under [art/current-collection](../art/current-collection). `installed-sha256.json` records all 1,241 supplied files from the three installed trees. Normal builds consume these PNGs directly. **Do not run the historical `sprites:bake` command to rebuild this collection:** it would restore superseded atlas crops.

The 29 replacements comprise 26 building IDs, Guardian, Tungsten and Alloy icons. See [the changeset](../art/current-collection/CHANGESET.json) for every ID/source cell and [the building map](../art/current-collection/BUILDING-MAP.md) for all building paths. Seven revision-2 corrections use registered source-atop coverage: Merchants and Explorers gable fascia, Precision canopy, Oil Well platform plate, Refinery roof, and Spice/Herb Garden planter boards. Roof/body geometry and base/mask registration come directly from the supplied registry. Baked signs, tools, crates, materials and outlines remain outside ownership coverage; alpha is preserved. Blue and rose owner variants were checked. Deposits keep their untinted terrain mappings. Sawmill remains **3 Wood → 2 Planks** per owner turn; production quantities stay in the inspector, without duplicate map output badges.

`assets/sprites/unlock-ui/map.json` is an exact copy of `UNLOCK-ICON-MAP.json`. The normal art compiler validates its files and generates the separate graph mapping module. Extra UI pictures do not become gameplay catalog keys.

| Node identity | Resolution |
|---|---|
| `b:`, `build:`, `produce:` | Explicit `buildings/<ID>` in the normal catalog, neutral preview |
| `u:`, `recruit:` | Explicit `units/<ID>`, neutral preview |
| `r:` and HUD | Plain `resources/<ID>` |
| `c:` | Dedicated capability PNG from the map |
| `l:` and economy `license:` | Dedicated parchment permit PNG; all eight licenses |
| `a:` | Dedicated ability PNG; all eight independent outcomes |
| `trade:`, economy `buy:` / `sell:` | Dedicated resource-plus-trade PNG where supplied; basic Wood/Food/Ore compose their plain icon with the existing trade glyph |

Build menus and portraits continue through the existing catalog. Recruitment uses the actual unit picture. Capability and license menus share the dedicated graph images; market controls display the corresponding permit/trade image. Existing accessible labels and help handlers remain. Locked/fulfilled corner badges are separate markup, retaining the original icon in either state.

Unlock Map now presents **Capture Landmark** and **Mountain Traversal** independently under the existing Explorers capability, and **Place Barricade** and **Disarm Hazards** independently under Engineering. No prerequisite, action, cost or save field is introduced. Matching worker/scout/Fighter inspector ability pictures and available action buttons reuse the supplied imagery where applicable.

## Verification

- `npm run build`: succeeded; 1,273 distribution files, including graph-only PNGs/mapping and generated helper.
- `npm test`: **192/192 passed**, including engine, AI/fog, persistence, all tutorials, art coverage, source hashes and graph locked/fulfilled presentation. Two additional checks were then added and passed in focused runs: the actual menu flows and seven revised masks. Final focused results: **10/10 UI tests** and **5/5 current-collection tests**. Tests use actual UI handlers and projected game state, with Happy DOM/Canvas limitations.
- Every supplied asset and authoring file matches its recorded source hash. Every ART-INDEX entry resolves to the registered path and owner variants, with map overrides winning. All N1/E2/S4/W8 states survive for three wall families and bridges. Inventory Ore, Tungsten, Metal and Alloy use distinct plain artwork.
- Updated historical assertions that pinned the superseded Fishery/Harbor/Sawmill bases. Retained prior-source checks for untouched HQ, Lumber Mill, Shipyard and Farm. New independent collection hashes cover every replacement. Visible-silhouette bounds account for transparent padding around the HQ; geometry remains exactly the supplied metadata.
- Seven revised building masks preserve all alpha, unmasked pixels, dark contours and saturated baked materials under Player 2 blue and rose. Existing complete-building tests also compare every owner variant with the shared compositor.
- Actual menu checks verify changed industry/build previews, Guardian recruitment and owner portrait, eight permit pictures in both knowledge and market menus, capability images and a strategic trade card.
- `npm run android`: succeeded; signed/aligned **3.9.1 (18)**, package `app.verdant.frontiers`, min SDK 24 / target 35, portrait, same signing certificate SHA-256 `282d739862527e453f6259839e7a03594d15acb12d2b6c05cf428eb5bbd83da7`.
- `python scripts/verify-apk.py`: all packaged web assets match `dist`, including DEX and launcher resources. Additional ZIP verification matched **1,233 supplied asset files** byte-for-byte against the collection hashes and verified the extra graph mapping. The service-worker build revision changed from the delivered 3.9.0 build. Details: `artifacts/current-art-apk-verification.json`.

APK SHA-256: `fdf8d79c89152613042a56ad9c6ad33d98e2c9d9b645357a3088511b7b57e35f`.

## Captures and runtime limits

Reproduce with `node scripts/review-current-art.mjs` after building. Outputs are under **`artifacts/current-art-review/`**:

- `board-fit.png`: actual MapView, all building pairs in blue/rose, all five landmark variants, rare extractors/deposits, and Fighter versus Guardian.
- `board-<building>-readable.png`: actual MapView close views for the requested workshop, extractor, furnace, fishery/harbor/collector and guild comparisons. All seven corrected buildings also have `board-<building>-overview.png` at the second zoom level. Current synthetic review state and cameras are saved beside them.
- `building-menu-icons.png`: normal catalog preview contact sheet; visually inspected for Lumber/Sawmill, Workshop/specialists, Fishery/Harbor/Pearl Collector, Training/Explorers, three mines, furnaces, Agricultural Center and Exchange.
- `unlock-locked.png` and `unlock-learned.png`: icon contact sheets extracted from the actual graph DOM/helper, showing all eight permits, fourteen capabilities, eight abilities and eighteen licensed trade cards. Reviewed for recognizable artwork in both states. These sheets label state; actual corner-badge markup is checked in DOM tests.
- `review.json`: backend declaration, real board cameras and exact graph card paths/help/state.

These are **offscreen Skia board captures and icon contact sheets, not Android/WebView screenshots**. Real board close/overview views were inspected, including revised pumpjack with no hull, preserved brass signs, canopy/planter tint, and distinct armored Guardian. `adb` and a browser automation runtime were unavailable; Android's `screencap` returned `Failed to take take screenshot. Capturing failed.` No installed save was opened or cleared. Physical menu layout, phone touch behavior and the user's current save remain unverified on-device.

Logs: `artifacts/current-art-{build,tests,menu-tests,final-pixels,android-build,review}.log`. APK/PWA archives and screenshots are local deliverables, excluded from Git.
