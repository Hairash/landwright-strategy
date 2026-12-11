# Silhouette clarity patch · release verification

Date: 2026-12-11. App **3.3.0 (10)**, package `app.verdant.frontiers`.

## Applied instructions

The new patch (`clean-vector-v2-patch.md`) supplements the existing clean-v2 manual and reference pack. Its silhouette, detail reduction, three-tone, controlled accent and visual hierarchy rules take priority. The live game has no **House** building: this requested example/pilot item was documented as an inventory discrepancy; no building, rule or cost was invented.

The 32-asset pilot includes the required seven unit classes, existing HQ/Lumber Mill/Mine/Watchtower, additional existing Farm, forest/mountain/water, oil and crystal deposits, resources and control symbols. It was generated separately while the live pack remained runnable. Color/solid-dark silhouette pairs were visually inspected at 128/64/48/32px before full replacement. The mixed board includes all seven pilot unit roles, sparse/dense regions, multiple owners, selection, HP and remembered terrain.

All 12 base unit classes now use independent body/posture compositions in `scripts/art-patch.mjs`, rather than the common hood template. Worker/Scout, Fighter/Guardian and Bombardier/Apothecary separate through overall mass and posture. Sentinel remains a rigid mechanical device with independently rotated barrels in deployed states; cargo/combat land and sea machines have different frames, hulls and sails. Faces are absent, feet simplified and faction accents occupy controlled caps, shields, stripes and trim.

Building revisions emphasize profiles: civic HQ roofline, large exposed log store, open rock arch, tall lookout, barn/silo, exposed saw blade, hanging net pier, stepped brickworks, sawtooth workshop, twin trading roofs, observation spire, raised precision dome, bottle-shaped guild, jewelry roof, domed luxury pavilion, dock/cargo harbor, buttressed fortification gate, and soft medical shelter. Natural crystal and tungsten cues remain fixed material colors. All canonical assets have **at most three distinct fill colors**, including any ink-filled negative spaces; foreground contours use the same dark ink. Terrain stays subordinate.

## Final coverage and checks

- **280 SVGs**, no missing live IDs: units 16, buildings 90, resources 22, terrain 9, deposits 8, landmarks 6, improvements 22, actions 79, status 28. No new gameplay entities. Four player base colors and assignments unchanged.
- `npm test`: **135 passed, zero failed**. Includes all prior engine, bots, economy, progression, saves, tutorials, camera restoration, recruitment, fog/detection, playback and UI-handler tests. Runtime/catalog equality, asset caching and projected-state rendering are covered.
- `node scripts/validate-art.mjs`: **280 assets, 1,073 vector shapes, zero tight-padding warnings**. Validation now enforces the three-fill-tone limit and consistent foreground outline ink as well as sizes, transparency/square terrain, palette resolution, faction geometry, safe local SVG, complete inventory/variant coverage, transformed/stroked bounds and HP baseline clearance.
- Final local main contact sheet and old/new mixed board inspected after refinement. Solid silhouette pairs are retained as local PNG proofs and as an HTML gallery toggle. The gallery compares against the immediately preceding clean-v2 pack, retained at `art/legacy-v2/`; the earlier `legacy-v1/` also remains in source history/delivery. Native Python/Cairo proof rendering is optional and is never needed for build or Node validation.
- `npm run android`: signed APK build passed. Existing Java 8/deprecated native API warnings remain; no build errors.
- `python scripts/verify-apk.py`: all bundled web assets byte-match production `dist`; DEX and launcher resources present.
- `apksigner verify` and `zipalign -c 4`: passed. Existing private signing identity preserved. Package/version, min SDK 24, target SDK 35 and portrait manifest verified.
- Reference images, archived art, pilot and galleries excluded from the APK. Existing content-hashed PWA offline precaching retained. APKs, PWA archives, generated PNGs, caches, signing keys and credentials are excluded from GitHub source updates.
- No changes to engine, AI, balance/configuration, costs, controls, persistence/save format, native interaction code or runtime rendering behavior. This patch changes artwork and development previews/validation only, besides app version metadata.

## Limits and on-device review

No updated APK installation, interactive Android WebView session or browser screenshot capture was performed. Physical touch/long-press/pinch, actual WebView visuals and device image-decode performance remain unverified. DOM/Canvas simulations and static APK/offline checks do not prove physical device behavior. Local composition and silhouette proofs are **not screenshots of the running game**; the optional Cairo renderer approximates rounded rectangles.

## Local deliverables

- `artifacts/verdant-frontiers.apk`, `verdant-frontiers-pwa.zip`, `SHA256SUMS`
- `art/gallery.html`, `art/pilot-v2/gallery.html` (silhouette toggle)
- `artifacts/silhouette-pilot.png`, `silhouette-pilot-gate.png`
- `artifacts/silhouette-board-proof.png`, `silhouette-full-gate.png`
- `artifacts/art-contact-sheet.png`, `clean-v2-symbol-proof.png`, `clean-v2-connections-proof.png`
- `artifacts/silhouette-validation.json`

Source delivery includes canonical SVGs, independent drawing code, palette resolver/cache, validator, manifests, galleries, reference/comparison materials and documentation. Installable builds and generated PNG proofs remain local only.
