# Implementation checklist

- [x] TypeScript deterministic engine, central balance configuration, atomic validated commands
- [x] Seeded clustered 12/16/24 maps; equal local resource geometry, land corridors, starting workers
- [x] Canvas terrain, all four unit silhouettes and all ten building silhouettes; ownership and HP
- [x] Construction, deterministic competing resource claims, smelting, markets, demolition
- [x] Explicit adjacent recruitment, chosen pending coordinates, paid blocked orders and reselection
- [x] Weighted pathfinding, multiple moves, terrain work and cancellation
- [x] Specialized combat, previews, counterattacks, connecting walls, elimination
- [x] Transport capacity, no passenger positions, unloading inactivity and passenger destruction
- [x] Military/economic/territorial victories, complete-round qualification, deterministic tie rules
- [x] 2–4 human/bot configurations, hot-seat handover, bounded deterministic bot actions
- [x] Touch pan/pinch/tap, map fit/zoom, contextual controls, next unit, optional end-turn warning
- [x] Atomic IndexedDB autosave, serialized reads/writes, JSON import validation and export
- [x] Relative production assets, offline service worker and installable PWA manifest
- [x] Android offline HTTPS asset host, native import/export document pickers, launcher artwork
- [x] Automated engine/storage/mocked UI/offline-cache checks and bot simulations
- [ ] Physical browser gesture/PWA install/relaunch checks (not available from this session)
- [ ] Installed APK runtime/document-picker checks (APK installation was not requested)
- [ ] GitHub Pages publication (no target repository supplied; deploy instructions provided)

Deliberate substitutions: pure TypeScript compiler + Node static server instead of Vite; no native npm build dependency. See README. Bot transport use is optional in the brief and is not implemented. Economic and tactical AI is intentionally basic.

## Version 1.1.0 — portrait and tutorial

- [x] Single-column portrait menus, two-row resource header and bottom turn controls
- [x] Map and contextual action tray occupy separate vertical regions
- [x] Portrait orientation in native manifest and PWA manifest
- [x] Large-map Fit on narrow viewports; preserve focal point as action tray resizes map
- [x] Nine short, independent tutorial boards with real engine commands and measurable goals
- [x] Gold target rings, relevant action highlights, Show me, replay and next scenario
- [x] Separate atomic tutorial progress and campaign save; resume and completion tracking
- [x] Each scenario solved via independent engine tests and through mocked UI controls
- [ ] Physical portrait-layout, gesture and APK update checks remain manual
