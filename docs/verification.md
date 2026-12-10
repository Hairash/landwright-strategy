# Verification — 2026-12-06

## Version 1.1.0 — portrait and tutorial update

- Full suite: **49/49 tests passed**. Strict TypeScript compilation and the updated production build passed. After the final tutorial/menu adjustment, the affected UI/scenario tests passed again.
- All nine tutorial scenarios have independent, concrete solutions tested against the normal engine. Tests cover goal detection, preventing wrong commands from spending resources, and invalid progress rejection.
- Every scenario was also completed through actual UI handlers in Happy DOM with a mocked portrait-sized Canvas: map taps, contextual buttons, build confirmation, spawn selection, end turn, market trade, combat confirmation, boarding, driving and unloading. This is DOM interaction testing, not a physical browser session.
- UI checks cover lesson completion marks, next/replay navigation, leaving and resuming a partial lesson, and no campaign replacement after tutorial/main-menu lifecycle events.
- IndexedDB tests verify separate campaign and tutorial records, snapshot isolation and durable lesson resume. Existing campaign state schema and WebView origin remain unchanged.
- Narrow-map tests verify Fit for 24×24 and preservation of the map focal point when the action tray resizes the viewport.
- Android build, signature verification (v2/v3), alignment and bundled-asset equality passed. Metadata: **app.verdant.frontiers, version 1.1.0 (2)**; min SDK 24, target SDK 35. Native manifest requests **sensorPortrait**; PWA manifest requests **portrait**.
- Previous and updated APK signing certificate SHA-256 digests match, supporting installation as an update with the existing identity.
- Updated source, tests, documentation, PWA distribution and signed APK are delivered to the existing Development project folder. Artifact hashes are in `artifacts/SHA256SUMS`.
- No installed APK, physical portrait UI, touch gestures or real-browser PWA session was exercised. Install the APK as an update without uninstalling; open Play tutorial and verify the vertical layout on the phone.

## Original 1.0.0 baseline

- Strict TypeScript compilation and production build. Pure TypeScript/Node tooling works on the Termux ARM64 environment without Vite/Rollup/esbuild native dependencies.
- **34/34 Node tests**: deterministic balanced connected maps for 12/16/24 sizes and multiple seeds; workers; resource conflict/reassignment; construction and occupancy; building movement blocks; terrain costs and work/cancellation/death; explicit recruitment and blocked/reselected paid orders; specialist attacks, damage forecasts and counterattacks; transport capacity/no nesting/inactive unloading/passenger destruction; elimination and fallback victory; economic/territorial complete-round counters and ties; validation and JSON round trips; bounded bot actions.
- Real IndexedDB API exercised through `fake-indexeddb`: atomic transaction semantics, ordered action snapshots and durable passenger/recruitment round trips. This verifies storage logic, not the phone's browser storage implementation.
- Mocked DOM/Canvas UI exercised through Happy DOM: configure hot seat, start game, select HQ via pointer coordinates, select and confirm explicit spawn, end turn, human handover, return to menu and Continue. The test found and fixed queued-save reads returning a stale turn. Canvas pixels and physical gestures are not validated by this mock.
- Service worker executed in a VM cache harness: complete local precache assets exist, old project caches are removed without deleting another app's cache, root navigation and modules resolve with network disabled. Relative manifest and entry URLs checked for Pages subpaths.
- Four default-condition bot-only simulations finished in valid winning states, covering 2/3/4 players and all map sizes. Final results: `simulation-results.json`. Round counts: 35, 35, 25, 35. Winners include both factions in the two-player samples. Max measured bot-turn computation in this run: 177 ms. Every state passed validation; commands had bounded action budgets.
- Focused territorial-only bot scenario also reached territorial victory. Focused military-only scenario remained valid but did **not** finish within 500 turns; it exposed strategic congestion/standoff limitations in the simple AI. Corridor-preserving bot construction/planting and fighter/siege spacing reduce congestion but do not guarantee termination for every map. No artificial win rule was added.
- Dependency installation audited **0 known vulnerabilities** after selecting Happy DOM 21.0.4. No npm dependencies are shipped in the runtime game.
- Local HTTP checks returned correct status/MIME types for root HTML, UI/rules modules, PNG icon, manifest and service worker at `http://localhost:4173`.
- Android Java compilation, D8 conversion and aapt packaging succeeded using installed local tools and Android API 35 jar. Phone reported API 37.
- APK signature verified: **v2 and v3**, one signer. `zipalign -c 4` passed. No native libraries or ABI restrictions.
- APK metadata checked: `app.verdant.frontiers`, version `1.0.0 (1)`, min SDK 24, target SDK 35, launcher `app.verdant.frontiers.MainActivity`, label Verdant Frontiers, legacy/adaptive icon resources present. No requested permissions.
- Every bundled APK web asset byte-matched the current `dist/` output via `scripts/verify-apk.py`. Original icon PNG was visually inspected.
- APK and PWA archive hashes are recorded in `artifacts/SHA256SUMS`.

## Not performed

No installed-device or real-browser runtime session was available. APK installation was not requested. Thus native WebView rendering/lifecycle, Android document pickers, touch pan/pinch, browser PWA installation and offline relaunch, and actual Android browser IndexedDB persistence require the manual checks below. No GitHub Pages repository was supplied, so this is a deployment-ready artifact, not a published URL.

## Manual acceptance checks

1. Install the APK, or run `npm run dev`, open localhost:4173 and install the PWA after offline-ready notification.
2. Start a human-versus-bot match, pan/pinch and select empty grass to build a lumber mill beside forest. Check production and exact chosen coordinates in the build preview.
3. Recruit a worker at a selected adjacent tile. Occupy its paid pending spawn with a new wall, end turns, confirm blocked status and choose another tile without a second payment.
4. Improve terrain, build a mine/smelter/workshop, recruit a transport and siege engine, board/unload and verify unloading inactivity. Use fighters against units and siege against buildings; confirm forecasts and counters.
5. Export a save via Android document picker/browser download; import it. Background, restart, and Continue. Confirm current turn, work, passengers and chosen pending spawns survive.
6. Finish a landmark/monument victory and test hot seat handover; leave only military victory enabled for an extended tactical match. Bots can stalemate; human transport and terrain-clearing tactics remain available.
7. For PWA, stop the server after cache readiness and reload from the installed shortcut with network unavailable. For APK, launch with airplane mode and verify no server is needed.
