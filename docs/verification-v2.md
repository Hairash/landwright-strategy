# V2 verification — 2026-12-08

## Executed checks

- **89/89 automated tests passed** with the Node test runner, including strict TypeScript compilation and production build. Baseline 1.1.0 had 49 passing checks; its original mechanics are retained as explicit legacy regression fixtures, and tutorials/UI tests were updated to V2 behavior.
- Engine checks cover per-player fog radii, hidden units, stale grey snapshots, own unfinished buildings, passenger vision, intermediate movement discovery, surprise obstacles, hidden construction rejection and hidden bombardment collateral.
- Scout first-turn availability/shared HQ allowance, permanent completion-based capabilities and scout mountain traversal tested. Production claims, farm/weaver competition, fishery bridge eligibility, recipe dependency order, starvation and toggles tested.
- Farmland cost/three intervals, forest/wall gates, counterattack gates, bridge occupancy/work/cancellation/extension, naval spawn selection, four-passenger sea transport, inactive unloading and simultaneous friendly-fire unit-only bombardment tested.
- Marketplace licenses, advanced prerequisite, independent per-market three-batch reset, buy/sell ratios and no direct exchange arbitrage tested. Delayed/interrupted landmark captures and benefits tested; legacy/full-round economic/territorial regression tests retained.
- Undo exact authoritative round trips for movement, building, trade, recruitment, work and loading, no chain, failed-command preservation, turn invalidation, fog reveal restriction and save migration tested.
- All six map patterns tested across 12/16/24/32 sizes for deterministic state, legality, sparse farmland, bootstrap resources, landmark totals/thresholds/spacing and water-coverage tolerance. Actual distributions and generation metrics are available on generated states.
- Fog-aware bot decisions are invariant under hidden-state changes. Dedicated scenarios demonstrate legal embark/move/unload and legal bridge work under bounded action budgets.
- Six headless simulations cover all map patterns, all map sizes and 2/3/4 players, fog enabled, real starting resources, no bonuses. Every resulting state is validated. Results are in `simulation-v2.json`: 5/6 reached economic victory by the 60-round cap; Continental remained valid and progressing at round 61. Bridge construction, trade licenses, ship construction and transport loading/unloading appear in the action logs. Each run is capped, not an assertion that all possible matches must terminate quickly.
- Happy DOM/fake IndexedDB checks cover actual UI event handlers, atomic ordered save reads/writes, campaign/tutorial isolation, all nine tutorial solutions, partial lesson resume, portrait map Fit/resizing, unknown-only map inspection, private handover, sequential bot states under the human observer and instant-mode continuation.
- Shared long-press tests use real approximately 500ms holds: enabled/disabled help, no follow-up click, drag/pinch/cancel/context-change suppression, keyboard F1, tooltip bounds, Canvas inspection without taps and pan cancellation. A wrapper mutation loop discovered during testing was fixed.
- Offline service worker is exercised through a cache/VM harness with network disabled; production module/manifest/icon paths are relative for Pages subpaths. Cache version changes with distribution contents.
- Android build, D8 conversion, aapt packaging, alignment and APK signature checks passed. Package `app.verdant.frontiers`, version **2.0.0 (3)**, min SDK 24, target SDK 35, launcher activity present, sensor-landscape orientation, legacy/adaptive icons, no requested Android permissions or native ABI payloads.
- `scripts/verify-apk.py` compares every APK web asset against `dist/`; `artifacts/SHA256SUMS` records the APK and PWA archive hashes. The signing certificate SHA-256 digest matches the delivered 1.1.0 APK.

## What these checks do not establish

No installed-device, real browser or emulator automation endpoint was available. No APK was installed, no repository was published, and no physical touch/PWA-installation/document-picker/lifecycle session was performed. Happy DOM does not validate real CSS pixel layout or GPU rendering. The launcher artwork is the original previously inspected local artwork; new procedural map/UI icons require physical readability review at the phone's zoom levels.

Bots have deliberately simple strategy and naval tactics. They can develop island food/textile/ship economies, but not every individual bot takes the same route or wins within the bounded simulation window. Landmark placement uses deterministic regional/Manhattan scoring rather than exhaustive multi-modal travel optimization. Approximate water targets relax on crowded small maps; this is documented rather than claiming exact quotas or perfect balance.

## Manual acceptance checks

1. Install over 1.1.0 without uninstalling. Continue an old save: confirm map positions, resources, passengers and chosen paid spawns remain. Start a new match to use V2 fog/balance.
2. In landscape, long-press resources, disabled buildings, map cells, status indicators and Undo. Pan/pinch and ensure holds do not also move/select. Try portrait and a small height with the action tray open.
3. Recruit a Scout immediately at HQ, explore, retreat and verify grey snapshots do not update through fog. In hot seat confirm no board appears before incoming-player confirmation.
4. Bootstrap a zero-farmland start through fisheries or agriculture. Follow wood/ore through planks/bricks/metal, then tools/equipment/textile; pause/resume recipes. Inspect projected net flow and starved status.
5. Learn infrastructure, demolish it and confirm the permanent ability remains. Create farmland across three owner intervals; build and extend a two-interval bridge over underlying water.
6. Recruit ships onto chosen water spawns, load ground passengers, move, unload and wait for activation. Bombard a visible target near friendly units: confirm the cross forecast and zero building damage.
7. Trade at two markets, exhaust allowances, advance owner turn and confirm reset. Buy a permanent license and use both directions.
8. Capture with a trained fighter across an opponent cycle; interrupt by leaving. Verify landmark benefit and complete-round threshold counters.
9. Undo an eligible purchase/move, then explore new terrain and confirm Undo is locked. Reload and verify persisted eligibility/clearing boundaries are consistent.
10. Watch bot turns on Normal/Fast/Instant, pause/background/reopen, and confirm completed commands are not repeated. For PWA, install after cache readiness and relaunch with network/server unavailable.
