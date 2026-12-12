# Verdant Frontiers — V3

Offline Android strategy game with a seeded square map, deterministic combat, fog, human/bot configurations, hot seat, nine short tutorials, autosave, JSON import/export and an offline PWA.

Install **artifacts/verdant-frontiers.apk** over the previous app without uninstalling. Package **app.verdant.frontiers**, version **3.9.1 (18)**, minimum Android 7/API 24, target API 35. The dedicated signing identity and local WebView origin are preserved. No Android permissions, accounts, remote assets, backend or runtime dependencies are required.

## Source repository

Code and content are maintained at https://github.com/Hairash/landwright-strategy on `master`. APKs, generated PWA archives, build output, dependencies and signing keys are deliberately excluded from Git. Build artifacts locally using the commands below; local APK delivery remains separate from source publishing.

## Play

The Android app stays in portrait. Pan/pinch and ±/Fit work as before. Each human player returns to the map center and zoom saved at the end of their previous turn. Bot actions visible to the human observer play one by one; Fast/Instant are optional. Instant bot skips that bot turn only. Hidden trap/bomb placement does not produce a location highlight. Each observable reaction and bomb explosion is shown separately; effects do not force camera pans.

The portrait HUD shows all 22 resources in two rows of 11. Tap or hold a resource to inspect its sources, recipes and spending routes. The header opens the Resource Network and Unlock Map, with independent pan/zoom, fit and node inspection. The parchment selection tray shows stats, production forecasts, actions and locked capabilities. Tap the thin victory strip for route counts. Hold any cell/control/capability for help; keyboard F1 also works. See [UI redesign verification](docs/ui-redesign.md). Construction has category filters. Recruit a unit, then tap an adjacent cell to queue immediately and close the tray. Reopen its building to cancel/refund or change its pending spawn. Work and recruitment complete on future owner turns.

V3 adds Desert/Swamp, six renewable rare deposits, six specialist industries, expensive imports, five specialist units, defensive/support buildings, deployable barricades/traps, and delayed bombs. Only Scouts with Explorers Guild capture landmarks; Fighters retain learned counterattacks. See [V3 rules](docs/rules-v3.md) for all recipes, abilities, timers and migration details. The supplied brief is preserved in [brief-v3.md](docs/brief-v3.md).

## Build in Termux

Private workspace: `/data/data/com.termux/files/home/verdant-frontiers`. Shared source and artifacts: `/storage/emulated/0/Development/Verdant-Frontiers`. Build in private storage; shared storage does not reliably support executable tools/symlinks.

```sh
npm ci
npm test
npm run build
npm run android
python scripts/verify-apk.py
npm run simulate
```

The web build uses TypeScript without a bundler. Node/npm, Java, aapt, D8/R8, zipalign and apksigner are available locally. Native build defaults are in `scripts/build-android.sh`; override `VF_ANDROID_JAR`, `VF_R8_JAR` and `VF_KEYSTORE` when needed. It uses the existing Android 35 jar and R8 tool rather than downloading a desktop SDK/Gradle toolchain. `npm run dev` starts the local PWA server; `artifacts/verdant-frontiers-pwa.zip` contains the production distribution. Service-worker cache identity changes with distribution contents.

The app-specific personal debug signing key remains outside shared storage at `~/.local/share/verdant-frontiers/debug.keystore`. Keep that private key to produce compatible future updates. No signing key is included in this project delivery. `scripts/deliver.py` copies this project's sources, assets, documentation, production build and artifacts to the existing shared folder while excluding dependencies, transient native build files and credentials.

## Verification and limits

See [V3 verification](docs/verification-v3.md) and [simulation results](docs/simulation-v3.json). Earlier release reports are historical. The test suite covers engine rules, fog, save migration/roundtrips, UI commands, long presses, all nine tutorials and offline caching. APK verification compares every bundled web asset against `dist`, and checks signature/alignment. Checksums are in `artifacts/SHA256SUMS`.

No physical Android browser/device automation session was available. UI tests use Happy DOM and a mocked Canvas; they do not prove physical touch readability or animation smoothness. Bot tactics are bounded heuristics, not an optimal strategic search. The initial V3 economy is expensive, several simulations remain unfinished at their caps, and competitive balance needs human playtesting.

## 3.1 vector artwork update

The complete original storybook SVG pack replaces map pawns, roof letters and menu placeholders. All 22 resource quantities remain visible, and contextual portraits reuse map art. Portrait play, Fit/pinch zoom, fog, tooltips and saved cameras remain supported. See [art/README.md](art/README.md), [offline gallery](art/gallery.html), and [verification](docs/vector-art-verification.md). APK version 3.1.0 (8) uses the existing package and private signing identity.

## 3.2 clean vector redesign

Version **3.2.0 (9)** replaces the prior artwork with the clean geometric direction in [the new brief](docs/clean-vector-art-v2.md): simpler silhouettes, quiet terrain, consistent outlines, grounded map tokens and separate HP/ownership footers. All 280 asset IDs, gameplay rules, portrait layout, resource counts, tooltips, saves and camera behavior remain supported. See [the full gallery](art/gallery.html), [pilot comparison](art/pilot-v2/gallery.html), [art instructions](art/README.md), and [release verification](docs/clean-vector-v2-verification.md). The previous SVG pack remains under `art/legacy-v1/` for comparison.

## 3.3 silhouette clarity patch

Version **3.3.0 (10)** implements [the patch manual](docs/clean-vector-v2-patch.md): independent unit body shapes and stances, stronger building profiles, controlled faction accents, and at most three fill tones per SVG. [The gallery](art/gallery.html) includes a solid silhouette toggle and comparisons with the immediately preceding clean-v2 pack. House is not a gameplay building and was not added. See [verification](docs/silhouette-patch-verification.md).

## 3.4 supplied sprite update

Version **3.4.0 (11)** uses the supplied unit, building, terrain, resource, object and action tilesets. All units and buildings have four player colors on clothing, shields, flags, roofs or bases. Existing game rules and save data are unchanged. Where the sheets have no exact match, supplied sprite composites distinguish the game type. See [current sprite gallery](art/sprites-gallery.html), [mapping and authoring instructions](art/README.md), [complete mapping](art/sprite-inventory.md) and [release verification](docs/supplied-sprites-verification.md). Older vector galleries above are historical.

## 3.5 calm terrain and dynamic building paint

Version **3.5.0 (12)** makes all terrain substantially calmer, darker and less contrasty than game objects. Redrawn buildings use complete roofs, awnings, tent canvas or small corner flags as explicit ownership masks. The game applies the current player's color dynamically while preserving neutral architecture. See [art instructions](art/README.md), [updated gallery](art/sprites-gallery.html), and [brief/verification](docs/calm-terrain-painted-buildings.md). Older galleries are historical.

## 3.6 map rendering corrections

Version **3.6.0 (13)** uses a flag-only HQ mask, the wave-free harbor for Fishery, the completed-Farm crop-bed sprite, complete uncropped mountains, five named unified landmark arches, and full-cell strategic-resource terrain instead of inventory icons. Gameplay IDs, saves, production and placement rules are unchanged. See [runtime mappings, causes and checks](docs/map-rendering-fixes.md) and [interactive diagnostic board](art/map-render-review.html). Tungsten has no matching deposit terrain in the pack; the legacy generic landmark has no matching unbadged arch.

## 3.7 opponent planning

Bots share an observation-only goal planner, bottleneck-driven production, scored construction sites, real-rules tactical previews and bounded turn execution. Choose Aggressive, Defender, Industrial, Trader or Explorer in each faction’s controller selector. Saved campaigns without a choice receive a deterministic personality. Match rules and costs are unchanged.

See [AI implementation, measurements and reproduction](docs/ai-report.md). The frozen old AI lives only under `scripts/bench-baseline/`; normal games import the new planner. Run `npm run benchmark:ai -- --mode=mixed --seeds=eval-cedar,eval-dune --maps=continental,highlands,archipelago,river --rounds=100` for the evaluation matrix. `npm run benchmark:ai:performance` runs the separate large-map stress scenarios.

## 3.8 borderless terrain and registered building masks

The supplied visual-fixes pack replaces framed map tiles, adds seeded grass variation and continuous water, and confines building ownership tint to explicit surfaces. Small production badges are drawn separately from buildings. See [the audit and verification report](docs/visual-fixes-report.md). Tests run serially to limit memory use on Android. `npm run visual:review` creates offscreen captures using the actual map renderer; these are not device/WebView screenshots.

## 3.8.1 supplied Farm and farmland images

The supplied shed-and-plow PNG replaces the Farm building, with a registered gray-roof ownership mask. The supplied wheat PNG replaces farmland terrain without additional color grading. Recent AI planning, borderless terrain, production badges, registered building geometry, fog and saved games remain supported. See [integration notes](docs/farm-images-update.md).


## 3.9.1 current art collection and Unlock Map icons

The revision-2 collection replaces 29 mapped sprites and adds dedicated capability, permit, ability and trade pictures. Board ownership masks and geometry use the supplied registrations; menus and graphs resolve the same artwork by explicit category. Capture/Mountain Traversal and Barricade/Disarm are separate presentation nodes with their existing prerequisites. Gameplay and saves are unchanged. See [integration, checks and captures](docs/current-art-v2.md). Normal builds consume the supplied PNGs; historical `sprites:bake` would overwrite these revisions.
