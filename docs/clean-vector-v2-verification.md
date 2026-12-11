# Clean vector v2 · release verification

Date: 2026-12-11. App **3.2.0 (9)**, package `app.verdant.frontiers`.

## Artwork and review

All six provided images were inspected before drawing. The new manual is retained as `clean-vector-art-v2.md`, references in `art/reference/clean-v2/`. A 29-asset pilot and old/new board comparison were reviewed before expanding the complete pack. Original preceding SVGs remain under `art/legacy-v1/` and in Git history, excluded from runtime.

Final coverage: **280 SVGs**: 16 unit states, 90 building variants, 22 resources, nine terrain tiles, eight legal deposit/terrain combinations, six landmarks, 22 improvements, 79 actions, 28 statuses. These cover every existing gameplay ID; there are no invented gameplay entities or inventory discrepancies. All owned unit/building variants have faction accents. Four owner base colors and assignments are unchanged.

Visually inspected local raster proofs: pilot and final mixed boards at 64px and 32px tile sizes, 106-item main-art contact sheet, all 129 resource/action/status symbols at 48/24/16px, and all 64 wall/bridge connection variants. The full-resource strip shows all 22 icons and quantities in the actual game order. These are isolated vector/composition proofs, not screenshots of a running Android app. The optional existing Cairo renderer approximates rounded rectangles.

The full and pilot HTML galleries are standalone/offline and generated with Node without a graphics converter. They include every asset at 24/32/48/64/128 CSS px, resources at 16px, all faction colors, old/new boards, a worker panel mockup, HUD-sized quantities, legal terrain/foreground pairs, coast adjacency, deposits, fog, Sentinel directions and wall/bridge masks.

## Automated checks

- `npm test`: **135 passed, zero failed**. Includes all prior engine, bots, economy, progression, saves, tutorials, camera restoration, recruitment, fog/detection, playback and UI-handler tests. Canvas tests cover observer projection, hidden occupants/deposits/bombs, Sentinel facing, wall masks and cached images.
- `node scripts/validate-art.mjs`: **280 assets, 1,187 vector shapes, zero tight-padding warnings**. Validates unique IDs, all live inventory and connection/directional variants, local editable SVG contracts, exact sizes, transparent foregrounds, opaque borderless square terrain, no embedded bitmap/text/script/network dependency, palette resolution and unchanged geometry across factions. It samples transformed paths/curves and includes stroke extents to catch clipping, checks that sprites are nonblank, and reserves baseline space for HP. Connected wall/bridge segments intentionally meet cell edges.
- Validation caught a missing Fortification Guild faction accent and clipped action symbols during implementation. These were corrected before release. Final source and compiled runtime catalog match for every asset.
- Production rules, AI, balance/configuration, costs, controls, persistence/save format and native interaction code are unchanged. Canvas changes are visual: quiet deterministic terrain variants, thin separate grid, uniform contact shadows and separate HP/ownership footer positions. No UI flow was rewritten. Portrait and saved per-player camera views are preserved.
- `npm run android`: signed APK build passed. Existing Java 8/deprecated native API warnings remain; no build errors.
- `python scripts/verify-apk.py`: all bundled web assets byte-match production `dist`; DEX and launcher resources present.
- `apksigner verify` and `zipalign -c 4`: passed. Signing certificate matches the previous delivered APK. Version/package, min SDK 24, target SDK 35 and portrait manifest verified.
- APK excludes the development reference images, previous pack, pilot and galleries. Production PWA retains content-hashed offline precaching for all new runtime assets. Builds, APK/PWA archives, local proof PNGs, caches, signing keys and credentials are excluded from GitHub source updates.

## Environment limits

No updated APK installation, interactive Android WebView session or browser screenshot capture was performed. Physical touch/long-press/pinch, actual WebView rendering and cold image-decode performance still need on-device review. Existing behavior tests simulate DOM/Canvas; static package/offline checks do not prove physical device behavior. The game remains portrait as previously requested; there is no newly forced landscape layout.

## Delivered locally

- `artifacts/verdant-frontiers.apk`, `verdant-frontiers-pwa.zip`, `SHA256SUMS`
- `art/gallery.html`, `art/pilot-v2/gallery.html`
- `artifacts/clean-v2-pilot.png`, `clean-v2-board-proof.png`
- `artifacts/art-contact-sheet.png`, `clean-v2-symbol-proof.png`, `clean-v2-connections-proof.png`
- `artifacts/clean-v2-validation.json`

Canonical SVGs, original drawing code, validator, reference/comparison materials, manifests, galleries and documentation are included in source delivery and GitHub. Installable builds and generated PNG proofs are delivered locally only.
