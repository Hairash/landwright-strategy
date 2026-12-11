# Vector art release verification · 2026-12-11

Release: Verdant Frontiers 3.1.0, Android version code 8, package `app.verdant.frontiers`.

## Completed

- Original full pack: **280 SVGs**. Counts and gameplay coverage are in `art/README.md` and `art/inventory.md`. Automated coverage checks every live unit, building and resource ID, all terrain/landmark families, eight valid deposit combinations, all wall/bridge connection masks, pending improvements, and four deployed Sentinel directions. No missing assets remain.
- `npm test`: **134 passed, 0 failed**. Includes all previous gameplay tests plus vector inventory/contract, owner palettes and image-cache/projected-state rendering tests. Updated HUD regression asserts all 22 quantities are directly visible with no expanding resource categories.
- UI handler simulations verify all tutorial scenarios, recruitment/cancellation, saved per-player camera restoration, Fit and resize, fog inspection/handover, bot playback, bomb confirmation and Sentinel actions. These use Happy DOM with mocked Canvas, not Android screenshots.
- Canvas artwork test verifies same-owner mixed-wall connection masks, upright deployed north Sentinel, no unseen enemy unit/deposit/bomb artwork, and image reuse across repeated draws.
- SVG inspection parses every canonical file and checks viewBox/surface contracts, unique IDs, palette markers, absence of SVG text/raster/scripts/external dependencies, and borderless terrain squares. Every owner palette resolves designated accents while preserving materials.
- `node scripts/gallery-art.mjs`: generated self-contained offline `art/gallery.html`. Includes all assets at 96/48/24px, all owner variants, terrain/deposit and terrain/foreground proofs, visibility examples and a labeled representative action-panel mockup.
- Locally rasterized and visually inspected the 106-item main-art contact sheet and 107 action/status proof at 48/24px using optional system Cairo/Pillow tooling. Checked role silhouettes, material colors, icon contrast, directional Sentinel chassis alignment and small-size readability. Proof PNGs are delivered locally under `artifacts/`; they are not shipped in the app or tracked in Git. These are isolated vector proofs, not game screenshots.
- `npm run android`: built signed and aligned APK successfully. Existing Java 8/deprecated Android API compilation warnings remain; no build errors.
- `python scripts/verify-apk.py`: every bundled web asset byte-matches production `dist`; DEX and launcher resources are present.
- `apksigner verify` and `zipalign -c 4`: passed. Existing and new APK certificate SHA-256 digests match. Package/version, min SDK 24, target SDK 35 and portrait orientation verified.
- Offline distribution includes all new artwork and content-hashed service-worker precaching. Reference atlas and HTML gallery are project materials outside runtime `assets/`.
- Git diff confirms no changes to engine, AI, balance/configuration, persistence/save format or native interaction code. Native build changes only release version metadata. No APK, dependencies, generated distribution, signing key or credentials are tracked.

## Not verified on a device

The updated APK was not installed or interactively exercised in Android WebView. Final WebView rendering, physical long-press/pinch behavior, accessibility announcements, layout on unusually narrow screens, and cold-start image decoding performance require an on-device check. Browser screenshots were unavailable in this Termux session. Isolated Cairo proofs approximate rounded rectangles and do not replace browser rendering.

## Local release files

- `artifacts/verdant-frontiers.apk`
- `artifacts/verdant-frontiers-pwa.zip`
- `artifacts/SHA256SUMS`
- `artifacts/art-contact-sheet.png`
- `artifacts/art-actions-proof.png`

All installable packages, previews and generated distributions stay out of GitHub. Source, canonical art, reference, gallery, documentation and reproducible scripts are tracked.
