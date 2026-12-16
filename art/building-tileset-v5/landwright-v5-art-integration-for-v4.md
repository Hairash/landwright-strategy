# Landwright — v5 bitmap tileset integration for the v4 game design

## 1. Task for Codex

Integrate `landwright-building-tileset-v5.zip` into the existing Landwright repository **as an art update for the current v4 gameplay design**. The archive was made against the older 45-building roster. Its embedded `CODEX-INTEGRATION.md` must not be followed literally where it conflicts with this document.

Use `landwright-v4-economy-technology-and-defense.md` as the gameplay authority. This document replaces the archive's integration instructions, not the gameplay specification. If the repository already implements v4, preserve that implementation. If it is still on an older version, do not restore obsolete mechanics or silently implement a different economy as part of this art task; identify the remaining gameplay migration and use the v4 specification for it.

Inspect the repository's actual asset loader, runtime manifest, building/unit/resource IDs, owner-palette mapping, canvas renderer, UI icon lookups, wall connectivity, fog rendering, save migration and asset compilation before editing. Preserve the existing Android/Termux-compatible TypeScript/Vite workflow, offline operation, all rules, stats, costs, skills, saves and bot behavior. Do not redesign the UI or regenerate approved art. Proceed with implementation and tests, not only a plan.

## 2. What the archive actually contains

The ZIP has a top-level `landwright-building-tileset-v5/` directory. Paths below are relative to that directory, not the ZIP filename.

- `BUILDING-MANIFEST.json`: 90 entries: 45 base building types and 45 additional wall-connection variants.
- `UNIT-MANIFEST.json`: six entries: Ground Transport, Sentinel and four deployed Sentinel facings.
- `assets/sprites/buildings/`: 630 PNG files (neutral, four owner variants, base and mask for each entry).
- `assets/sprites/units/`: 30 PNG files (neutral and four owner variants for each of the six entries).
- `ATLAS-INDEX.json` and `landwright-building-tileset.png`: old 9-column × 5-row review atlas, 256 px per cell.
- `BOARD-LAYOUT.json` and `landwright-building-board.png`: old review board, not a game map or registry.
- `art/building-sizing/`: three supplied source images for recent revisions.

All 660 manifest-referenced runtime PNGs are present and are 256 × 256 RGBA images. Some `sourcePNG` provenance references point at earlier source art not included in this archive. They are not missing runtime textures. Keep any existing corresponding source art in the repository; do not make integration depend on recovering it or on rebuilding the old atlases.

This is a **partial asset replacement**, not the complete runtime manifest. Keep every other current unit, terrain, resource, action, landmark, improvement and UI image unless v4 specifically retires its live use. Do not replace the entire manifest with either supplied manifest. Use individual PNG sprites for runtime, not crops of the contact sheet or board preview.

## 3. Authoritative building mapping (39 active types)

The left column is the v4 display name; the right column is the exact source manifest key in the ZIP. Actual gameplay IDs may differ; inspect the registry and map explicitly rather than renaming gameplay IDs to match artwork. Use the same mapping in the map renderer, construction and inspection panels, Unlock Map, skill icons and all other previews.

| v4 building | Source asset key | Integration |
|---|---|---|
| Headquarters | `buildings/hq` | Keep |
| Lumber Mill | `buildings/lumber` | Keep |
| Farm | `buildings/farm` | Keep |
| Mine | `buildings/mine` | Keep |
| Fishery | `buildings/fishery` | Keep |
| Weaver | `buildings/weaver` | Keep |
| Oil Well | `buildings/oilWell` | Keep; ordinary desert extractor |
| Herb Garden | `buildings/herbGarden` | Keep; ordinary swamp extractor |
| Sawmill | `buildings/sawmill` | Keep |
| Watermill | `buildings/watermill` | Keep |
| Masonry | `buildings/masonry` | Keep |
| Smelter | `buildings/smelter` | Keep |
| Toolmaker | `buildings/toolmaker` | Keep |
| Armory | `buildings/armory` | Keep |
| Explosives Factory | `buildings/refinery` | Reuse/alias Oil Refinery art |
| Builders' Guild | Not supplied; create `buildings/builders` or actual registry key | New distinct sprite, see section 5 |
| Agricultural Center | `buildings/agriculture` | Keep |
| Training Grounds | `buildings/training` | Keep |
| Engineering Guild | `buildings/engineering` | Keep |
| Explorers' Guild | `buildings/explorers` | Keep |
| Herbalists' Guild | `buildings/apothecaryGuild` | Reuse/alias old Apothecary Guild art |
| Fortification Guild | `buildings/fortification` | Keep |
| Merchants' Guild | `buildings/merchants` | Keep |
| Precision Workshop | `buildings/precision` | Keep; no old production |
| Barracks | `buildings/barracks` | Keep |
| Workshop | `buildings/workshop` | Keep |
| Shipyard | `buildings/shipyard` | Keep |
| Basic Wall | `buildings/wall` | Keep all connectivity variants |
| Stone Wall | `buildings/stonewall` | Keep all connectivity variants |
| Reinforced Wall | `buildings/reinforcedWall` | Keep all connectivity variants |
| Fort | `buildings/fort` | Keep |
| Ballista Tower | `buildings/ballista` | Keep |
| Watchtower | `buildings/watchtower` | Keep |
| Lighthouse | `buildings/lighthouse` | Keep |
| Field Hospital | `buildings/hospital` | Keep |
| Market | `buildings/market` | Keep |
| Commercial Exchange | `buildings/exchange` | Keep |
| Commercial Harbor | `buildings/harbor` | Keep |
| Great Monument | `buildings/monument` | Keep |

Keep the two renamed building sprites exactly as supplied: the old refinery artwork already communicates industrial processing, and the old apothecary artwork communicates herbal medicine. An art alias does not imply the old gameplay type still exists. Do not display Oil Refinery or Apothecary's Guild as separate additional constructible buildings. Precision Workshop stays a research/recruitment facility; the sprite does not imply that Precision Instruments still exist.

## 4. Retire obsolete building mappings

The following seven building types are removed by v4. Do not add them to the live building registry, construction menu, Unlock Map or new board preview. Do not merge their old entries as active building replacements.

| Retired type | ZIP asset key |
|---|---|
| Crystal Mine | `buildings/crystalMine` |
| Tungsten Mine | `buildings/tungstenMine` |
| Spice Garden | `buildings/spiceGarden` |
| Pearl Collector | `buildings/pearlCollector` |
| Jeweler | `buildings/jeweler` |
| Luxury Workshop | `buildings/luxury` |
| Alloy Forge | `buildings/alloyForge` |

Do not import the old atlas index or board layout as a runtime registry. It is fine to keep original retired artwork in source archives or a legacy-only location, particularly if needed for historical records, UI compatibility or safe save migration. Do not delete original files blindly; trace actual references first. Retired IDs must not leak into live v4 menus or active simulation. Never remove the Oil Well or Herb Garden simply because they were strategic extractors in v3.

## 5. Builders' Guild (only missing building type)

The ZIP predates this new building. Create a distinct sprite matching the supplied artwork, or keep an already approved v4 Builders' Guild sprite if the repository has one. This is the only genuinely missing base building in this ZIP.

Suggested reuse approach: adapt the retired Luxury Workshop's timber workshop shell (`buildings/luxury`), replacing its purple textile and treasure chest with a large hammer, a few planks or simple building materials. This is a proposed visual choice, not a mandatory design or a claim that the archive already contains this sprite. The retired Alloy Forge is another possible source of building elements, but do not simply reuse an identical active building or depict a forge for the Builders' Guild. Make it clearly distinguishable from Engineering Guild, Toolmaker, Workshop and Fortification Guild. Do not use the former luxury sprite unchanged as the final guild art.

Use a transparent centered 256 × 256 RGBA canvas, the existing dark outline weight and muted palette, simple shapes and low detail, similar visual size to the Lumber Mill or other modest early guild. Preserve generous readable silhouettes and proportional scale. No new corner flag; only HQ retains its ownership flag as in approved art. Use a limited roof/panel tint, neutral version, four existing owner versions, and registered base/mask if using the building paint pipeline. Follow the actual palette and mask conventions already used in the ZIP/repository. Add an exact manifest entry and register it in all applicable UI lookups; use existing art keys for its three skill icons as appropriate (wall, barricade, dismantle action).

If no acceptable matching sprite can be produced using the available source art, use a clearly documented temporary distinct placeholder rather than blocking the rest of the integration or changing gameplay. Report the art gap and do not claim the full roster is visually finished.

## 6. Preserve v5 approved geometry and ownership

Copy only the 38 retained base building sets (including the two reused sprites) and all their wall variants, then add the Builders' Guild. Merge records by exact runtime key with explicit aliases where needed. Preserve relevant per-entry metadata (`surface`, `faction`, `neutral`, `owners`, `paint`, `render`, etc.) and synchronize `tierByKey` if used. Do not overwrite unrelated records. For the supplied subset, 38 + 45 = 83 building entries; with a single new guild entry, 84 active building sprite records are expected for this mapping (not counting other legitimate engine-specific aliases/UI records).

- Keep the approved centered artwork as supplied. Do not apply a second scaling, crop, bounding-box normalization, vertical baseline shift or new contour stroke. Every sprite occupies one gameplay tile; draw the complete transparent canvas, using the existing tile-to-pixel transform and the supplied render registration.
- HQ is maximum-size; Farm retains its 1.3× revision, Herbalists' Guild its 1.2× revision. Herb Garden and Commercial Exchange fit 246 px of the 256 px canvas on their longest axis. Ballista Tower is full size. Keep the approved scale of all other retained buildings. Remove any obsolete per-building render overrides that would double-apply the revision.
- Keep all 16 variants per wall family: base (mask 0) and `-1` through `-15`. N=1, E=2, S=4, W=8. Keep the existing connection algorithm and edge alignment; verify mixed wall connections according to current game rules. Do not draw the wall variants as independent building types.
- Preserve the supplied neutral and owner PNGs and registered base/mask pairs. Do not infer the mask from the color of the roof or tint the entire building. Match owner slot 0–3 to the actual game's existing palette/index mapping, not player IDs guessed from labels. Keep the existing behavior for any additional player colors, if supported. Preserve alpha and do not recolor the outline, materials or shadows.
- Keep the normal game overlays (HP, status, owner, pending construction/research, selection, fog) separate from the sprite pixels. Avoid baking any of them into new art.

The included source `art/building-sizing/simple-buildings.png`, `ground-transport.png` and `ground-transport-mask.png` may be copied for provenance. Some earlier `sourcePNG`/layer references in the supplied manifests depend on prior art packs; they are descriptive of the source workflow. Use the supplied ready-to-render PNGs; do not run the legacy atlas rebake or regenerate missing source art from scratch. Ensure the normal build/asset compiler can operate with the actual manifest schema and all reachable runtime file paths.

## 7. Units — preserve all twelve gameplay types

Import exactly these supplied replacement entries into the existing unit manifest:

| ZIP key | Use |
|---|---|
| `units/transport` | Ground Transport — simple two-wheel open wooden cart, only flat side panel carries player color |
| `units/sentinel` | Undeployed Sentinel, restored original size |
| `units/sentinel-north` | Deployed facing north |
| `units/sentinel-east` | Deployed facing east |
| `units/sentinel-south` | Deployed facing south |
| `units/sentinel-west` | Deployed facing west |

Each entry has five supplied PNGs (neutral + four owners). Remove any obsolete Sentinel-specific scaling override; use the supplied geometry. Use the cart in every Ground Transport map/menu preview; do not replace the Transport Ship. Keep the four directional images correctly mapped; don't rotate the entire Sentinel when a specific facing exists.

The remaining current sprites are not supplied as replacements here. Keep existing Worker, Scout, Fighter, Siege Engine, Guardian, Trapper, Bombardier, Apothecary, Transport Ship and Warship artwork and any other necessary variants. This preserves the twelve-unit roster and all related status/animation assets. No new unit types. Remove Trapper's retired remote immobilize action from its live menu if still exposed; retain its existing sprite and trap/disarm icons. Do not remove Apothecary unit artwork because the recruitment guild was renamed.

## 8. Resources, terrain, improvements and technologies

Keep these 13 resource icons mapped to the current v4 resource IDs: Wood, Food, Ore, Oil, Herbs, Planks, Bricks, Metal, Textile, Tools, Equipment, Explosives and Gold. This ZIP does not replace resource sprites. Reuse the existing Munitions icon for Explosives (e.g. old `munitions` asset path may remain as a private art alias); do not introduce a separate live Munitions resource. Retire live references to Crystals, Spices, Tungsten, Pearls, Precision Instruments, Luxury Goods, Reinforced Alloy, Medicine and Jewelry. Keep Oil and Herbs as ordinary resources. Remove retired icons from HUD, costs, market, production network and unlock views, not necessarily from the archived source folder.

Retain current terrain sprites for Grassland, Forest, Farmland, Mountain, Water, Desert and Swamp. Oil is extracted from Desert and Herbs from Swamp; remove all former strategic deposit overlays from current-map and remembered-map rendering. Do not paste deposit icons on all desert/swamp cells; terrain is the source. Keep terrain selection and extraction assignments driven by v4 rules.

Retain current bridge variants, permanent barricade overlay, concealed mechanical trap, timed bomb, landmark and status icons. No new terrain or hazard types. Use v4 observer-safe rendering: own concealed hazards known, enemy ones shown only when detected; remembered data must not reveal live hidden changes. Existing icons should remain usable for the new Worker actions (swamp drainage, mountain demolition, Herb-assisted work), three production modes and learnable skills. If a truly missing icon is needed, reuse a semantic existing action/resource icon or add a small consistent icon, not a new game mechanic. Skill names, costs, unlocks and state must come from v4 config, not the old art manifest.

## 9. Integration sequence and verification

1. Inspect the repository; record current active v4 IDs, paths and asset compiler behavior. Save a clean baseline and run baseline tests/build where feasible.
2. Extract the archive in staging. Validate all source runtime paths and image dimensions. Filter the building entries to the 38 retained source keys plus 45 wall variants. Copy required PNG files; merge into the existing manifest using actual registry IDs/aliases. Preserve all unrelated entries.
3. Handle the two renamed facilities and add or preserve a unique Builders' Guild asset. Merge the six unit entries. Verify every active building and unit resolves to actual image files for neutral and all supported owners.
4. Check all current UI surfaces and asset mappings against the v4 specification: 39 unique building types, 12 units, 13 resources, 7 terrain types. Do not count connectivity/facing variants or aliases as separate types. Check that no retired entries are exposed and that valid existing assets remain loaded. Preserve game/save compatibility; do not change save schema solely for an art alias. If a legacy save needs gameplay migration, use the v4 migration policy.
5. Run the normal compile/build and automated tests (use actual repository commands; no desktop-only dependency). Add/update asset registry checks for missing files, duplicate keys, invalid aliases, neutral and owner coverage, wall variants and unit facings. Confirm offline/PWA cache serves the updated files after normal update/reload.
6. Produce a new v4 contact sheet of the 39 active building types, and a representative board preview at fit and close zoom using actual runtime sprite composition: existing terrain sprites pasted on a square grid, actual new building PNGs and retained unit sprites pasted in their cells with correct owner color. Include the Builders' Guild, both renamed facilities, walls with representative connections, cart and Sentinel. Use all 39 buildings at least once in the contact sheet; preferably also in a review board with enough space. No generated map illustration, decorative coastline or old retired buildings. No overlap, cropping or floating off-center sprites; respect one building or unit per tile. The board is an art review fixture, not a new playable scenario or procedural map generator. If practical, check a real in-game screenshot as well.
7. Deliver the updated code/assets, test results, short mapping/change summary, list of any source/runtime incompatibilities or temporary art, and preview paths. Do not report success for a test or visual check you did not run.

### Acceptance checklist

- [ ] All 39 v4 buildings display the correct unique or intentionally reused sprite, with the two renamed facilities correctly labeled and Builders' Guild visually distinct.
- [ ] No retired building or strategic-resource node appears in live v4 construction, trading, unlock, network or HUD interfaces.
- [ ] All 12 units remain available according to their existing v4 gameplay rules; the cart and all five Sentinel states use the supplied replacements.
- [ ] All three wall families retain 16 connectivity sprites and correct orientation; approved v5 size/centering and owner tint preserved.
- [ ] All existing terrain, landmark, hazard, status, action and retained resource graphics still load; 13 live resource icons resolve; no obsolete deposit overlays.
- [ ] Normal build and tests pass, with no missing runtime asset URLs, stale references, lost unrelated sprites, or gameplay/save regressions.
- [ ] Updated contact sheet and actual sprite-composited board preview available for visual review.

Treat the supplied archive as an art source, not a source of game balance or an instruction to reintroduce v3 gameplay. The v4 design is authoritative; document any actual repository-specific adjustments.
