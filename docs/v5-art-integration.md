# V5 bitmap artwork on the v4 game

Release: Landwright **4.0.2 (21)**. Gameplay remains v4; save schema remains 4. Rules, costs, stats, skills, bots, terrain generation, placement, migration and the UI layout are unchanged.

## Installed subset

The authoritative instructions are preserved in `art/building-tileset-v5/landwright-v5-art-integration-for-v4.md`. The extracted `landwright-building-tileset-v5` folder was used directly as the artwork source. All **660** manifest-referenced source PNGs were validated as 256×256 RGBA before selecting the v4 subset.

Installed **83 supplied building records** (38 base types plus 45 wall connections) and **6 unit records**, copying **611 PNGs byte-for-byte**. One new Builders’ Guild adds 7 PNGs and one record: **84 active building sprite records** in total. The original seven retired building records remain untouched historical artwork; they are absent from the live building registry, construction and Unlock Map. The older source-vector inventory retains these historical IDs, so it contains 91 building records, not 84 active records.

`assets/sprites/manifest.json` is the runtime bitmap manifest, paired by exact key with `assets/art/manifest.json`. `scripts/compile-art.mjs` generates the catalog used by `drawArt`, `artIcon`, construction/inspection previews and `graphIcon` in the Unlock Map. Existing unlock-only action/skill images remain separate. Building facility previews now resolve to these same updated sprites. The Explosives icon retains the existing private `resources/munitions` alias.

Source building/unit manifests, supplied revision source images, source hashes and installed overrides are under `art/building-tileset-v5/`. `installed-index.json` records exact supplied metadata plus the new guild entry; `installed-sha256.json` records installed files; `unchanged-sha256.json` proves every unrelated sprite retained its bytes. Frozen earlier collection indexes remain unchanged and tests explicitly layer this superseding pack over them.

## Geometry and ownership

Supplied neutral and owner PNGs, base/mask pairs, paint/render metadata and tier registrations are retained. The pack's unit owner slots match the existing palette: 0 gold, 1 blue, 2 rose, 3 violet; neutral remains green. No guessed pixel-color masks or new flags are used. HQ keeps the supplied flag-only mask. `source-atop` entries select the supplied ready-colored PNGs in both canvas and menu rendering.

The new full-cell registrations replace older HQ/sawmill/building scaling; images are not trimmed, recentered or resized again at runtime. Units already render full-cell, including the cart and all five Sentinel states. The three wall families retain 16 states each, using the existing N=1/E=2/S=4/W=8 algorithm and same-owner mixed-family connectivity. HP/status/owner/fog/selection overlays remain renderer operations.

The supplied resized PNGs differ from recomputing the original base/mask tint by at most **one RGB level**, with alpha exact. Outside the mask they match the base exactly. Tests retain exact supplied-file hashes and allow this measured rounding only in the superseding pack; older assets and the new guild retain exact compositor equality. No approved PNGs were rebaked to satisfy an older test.

## Builders’ Guild

The previous `buildings/builders → buildings/luxury` alias is removed. `assets/art/buildings/builders.svg` is a new editable timber-workshop silhouette with a large hammer and stacked planks, distinct from Luxury Workshop, Engineering Guild, Toolmaker, Workshop and Fortification Guild. Only the inset roof panel carries owner tint. There is no corner flag, chest or purple textile. `node scripts/builders-art.mjs` deterministically renders its centered 256px RGBA base, explicit roof mask, neutral and four owner variants through the existing color-paint math. This is native vector artwork, not generated imagery or a temporary duplicate placeholder.

No runtime images are missing. Some supplied `sourcePNG`/layer references describe older packs not present here; the compiler deliberately validates reachable runtime PNGs rather than requiring historical authoring inputs or rebuilding old atlases. Their original metadata is preserved. The old pack atlas and board layout are not runtime registries and were not imported.

## Verification and previews

Baseline: 259 tests passed. Final updated suite: **262 passed, 0 failed**. `npm run android` passed signing/alignment checks; `python scripts/verify-apk.py` confirmed every packaged web file matches the final distribution, DEX and launcher resources are present. `apksigner verify --print-certs` confirmed the unchanged signing identity (SHA-256 `282d739862527e453f6259839e7a03594d15acb12d2b6c05cf428eb5bbd83da7`). All 39 neutral building images have distinct hashes. Updated checks cover the source subset, exact hashes, duplicate keys, 39 live buildings/12 units/13 resources/7 terrains, neutral and owner coverage, supplied registration, all 48 mixed-family wall states, all five Sentinel states, unchanged images, observer-safe rendering and the real Unlock Map/menu icon helpers. Normal builds validate runtime PNG paths/dimensions, owner coverage and tier references.

Reproduce:

```sh
python scripts/integrate-building-v5.py /path/to/extracted/landwright-building-tileset-v5
node scripts/builders-art.mjs
npm test
node scripts/review-building-v5.mjs
npm run android
python scripts/verify-apk.py
```

The review script creates a valid v4 state, uses the actual `MapView` on offscreen Skia at fit/close zoom, and checks stable frames. It also checks actual Unlock Map DOM asset URLs. These are runtime-renderer captures, not physical-device screenshots.

Preview files (delivered locally, excluded from Git):

- `artifacts/v5/review/buildings-neutral.png`: all 39 active buildings through the actual menu icon helper.
- `artifacts/v5/review/buildings-owner-0.png` through `buildings-owner-3.png`: all four owner palettes.
- `artifacts/v5/review/board-fit.png`: all 39 buildings, all twelve units, cart/Sentinel facings, mixed walls, ordinary extraction terrain, landmarks and hazards.
- `artifacts/v5/review/board-close.png`, `board-industry.png`, `board-walls.png`, `board-units.png`: readable runtime zooms.
- `artifacts/v5/review/board-state.json`, `review.json`, `unlock-map.html`: reproducible state, cameras and actual graph DOM.

The blue- and rose-owner contact sheets and fit/close/guild/wall/unit board captures were visually inspected. Existing terrain, Farm/Farmland mapping, landmarks, hazards and unrelated units remain unchanged. No strategic deposit overlays were reintroduced. Physical Android playtesting was unavailable.

## Exact building mapping

All existing gameplay IDs are preserved. Source PNG sets use the source key below followed by `-neutral.png`, `-0.png`…`-3.png`, `-base.png`, `-mask.png` under `assets/sprites/`. The guild is the sole new art key.

| v4 display name | Runtime ID | Source art key |
|---|---|---|
| Builders’ Guild | `builders` | `buildings/builders` (new vector source) |
| Headquarters | `hq` | `buildings/hq` |
| Lumber mill | `lumber` | `buildings/lumber` |
| Farm | `farm` | `buildings/farm` |
| Mine | `mine` | `buildings/mine` |
| Fishery | `fishery` | `buildings/fishery` |
| Weaver | `weaver` | `buildings/weaver` |
| Sawmill | `sawmill` | `buildings/sawmill` |
| Watermill | `watermill` | `buildings/watermill` |
| Masonry | `masonry` | `buildings/masonry` |
| Smelter | `smelter` | `buildings/smelter` |
| Toolmaker | `toolmaker` | `buildings/toolmaker` |
| Armory | `armory` | `buildings/armory` |
| Agricultural Center | `agriculture` | `buildings/agriculture` |
| Engineering Guild | `engineering` | `buildings/engineering` |
| Training Grounds | `training` | `buildings/training` |
| Explorers’ Guild | `explorers` | `buildings/explorers` |
| Merchants’ Guild | `merchants` | `buildings/merchants` |
| Market | `market` | `buildings/market` |
| Barracks | `barracks` | `buildings/barracks` |
| Workshop | `workshop` | `buildings/workshop` |
| Watchtower | `watchtower` | `buildings/watchtower` |
| Basic wall | `wall` | `buildings/wall` |
| Stone wall | `stonewall` | `buildings/stonewall` |
| Fort | `fort` | `buildings/fort` |
| Shipyard | `shipyard` | `buildings/shipyard` |
| Lighthouse | `lighthouse` | `buildings/lighthouse` |
| Great Monument | `monument` | `buildings/monument` |
| Oil Well | `oilWell` | `buildings/oilWell` |
| Herb Garden | `herbGarden` | `buildings/herbGarden` |
| Precision Workshop | `precision` | `buildings/precision` |
| Explosives Factory | `refinery` | `buildings/refinery` |
| Herbalists’ Guild | `apothecaryGuild` | `buildings/apothecaryGuild` |
| Fortification Guild | `fortification` | `buildings/fortification` |
| Commercial Exchange | `exchange` | `buildings/exchange` |
| Commercial Harbor | `harbor` | `buildings/harbor` |
| Reinforced Wall | `reinforcedWall` | `buildings/reinforcedWall` |
| Ballista Tower | `ballista` | `buildings/ballista` |
| Field Hospital | `hospital` | `buildings/hospital` |
