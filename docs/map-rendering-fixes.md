# Map rendering fixes · 3.6.0 (13)

## Trace and causes

The active paths are `assets/sprites/manifest.json` → `scripts/compile-art.mjs` → generated catalog → `src/assets/art/index.ts` → `src/rendering/map.ts`. Buildings use base/mask PNGs embedded in an SVG; the current owner palette is applied to the mask, and the result is cached per ID/owner. Map state arrives through `project()`; fog and remembered deposits remain observer-specific.

1. **HQ:** the previous explicit mask selected both roof and flag. It was not a runtime blanket-gray operation, but its roof polygon still caused the reported blue roof. The new source-space mask selects only the flag interior. Roof, facade, pole and dark contours remain baked. Blue (player index 1 / Player 2) and rose (index 2) were checked at pixel level.
2. **Fishery:** the old recipe used a harbor from an earlier sheet containing waves and composited a Pearl resource emblem over it. Both errors were already baked into the building base. The runtime has no generic building-output badge; its production badges indicate construction, paused/starved production, recruitment and reactions. Replacing Fishery's base/mask fixes the waves/emblem without suppressing any workshop overlay or changing production/UI. Actual pearl deposits use the Pearl Bed terrain PNG.
3. **Farm:** the active completed-Farm asset already used the supplied crop-bed building after the prior integration. It is now explicitly sourced/reproduced with the small outbuilding as its owner region. The renderer draws `buildings/farm` whenever a Farm exists at that cell, and draws ordinary terrain otherwise. `farmland` is the bare Dry Field art. Farm placement is still on grass/desert next to production farmland; a production field is not itself a Farm building. The regression fixture checks a ready Farm on grass and separate bare farmland below an arch. **The reported screenshot's exact tan tile cannot be identified without the missing screenshot/save or inspection coordinates; no actual saved tile state was inferred.**
4. **Mountain:** previous adaptation cropped 24px from each source edge, then enlarged the remaining 208px to 256px. This removed the internal margin and enlarged the peaks about 23%. Mountain now uses the complete supplied 256px PNG byte-for-byte, drawn at exactly one cell, with a matching full-cell background underneath transparent corners. Hills uses the complete PNG too, as a visual-only registry entry: the current game's Terrain union has no `hills` gameplay type. Neither a new terrain type nor placement rule was added.
5. **Landmarks:** runtime already drew one subtype asset per landmark, but four assets were legacy independent silhouettes/composites. Each named subtype now uses a single supplied unified arch with its baked-in badge. Selection uses the ID dictionary below, never the array index. Ownership dots and capture-progress badges remain gameplay indicators, not duplicated subtype art. The legacy untyped `landmarks/generic` has no matching unbadged pack PNG and retains its previous plain arch.
6. **Deposits:** the renderer formerly drew ordinary terrain first, then a `deposits/<resource>-<terrain>` PNG made from an inventory icon. The tile pass now resolves a complete deposit terrain from the projected deposit on the cell. The old overlay pass skips all mapped resources. Inventory/cost/tooltip icons under `sprites/resources` are untouched. Tungsten has no matching pack terrain and retains its known legacy overlay rather than borrowing Gold's art.

## Exact runtime-to-source mapping

Paths are relative to the supplied `landwright-assets/`. Exact selected inputs and hashes are preserved in `art/map-source/`; ordinary production builds do not run any image generator.

| Runtime ID | Source PNG | Treatment |
|---|---|---|
| `buildings/hq` | `sprites/buildings/headquarters.png` | fitted to existing foreground baseline; explicit flag-only mask |
| `buildings/fishery`, `buildings/harbor` | `sprites/buildings/harbor.png` | wave-free anchored harbor; roof mask; no pearl emblem |
| `buildings/farm` | `sprites/buildings/farm.png` | completed crop bed; small outbuilding mask |
| `terrain/mountain` | `sprites/terrain/mountains.png` | entire PNG, exact source bytes, no trim/cover zoom |
| `terrain/hills` | `sprites/terrain/hills.png` | entire PNG, visual-only; no Hills gameplay ID |
| `farmland` terrain | `sprites/terrain/dry_field.png` | existing bare terrain mapping, distinct from Farm |
| `grass` terrain | `sprites/terrain/grassland.png` | existing ordinary grass mapping |
| deposit `crystals` | `sprites/terrain/crystal_deposit.png` | full-cell `deposit-tiles/crystals` |
| deposit `oil` | `sprites/terrain/oil_seep.png` | full-cell `deposit-tiles/oil` |
| deposit `spices` | `sprites/terrain/saffron_field.png` | full-cell `deposit-tiles/spices` |
| deposit `gold` | `sprites/terrain/gold_deposit.png` | full-cell `deposit-tiles/gold`, diagnostic visual only in current rules |
| deposit `herbs` | `sprites/terrain/dye_herb_patch.png` | full-cell `deposit-tiles/herbs` |
| deposit `pearls` | `sprites/terrain/pearl_bed.png` | full-cell `deposit-tiles/pearls` |
| landmark `granary` | `sprites/map_objects/ruins_keystone.png` | amber Keystone visual identity; Food benefit unchanged |
| landmark `quarry` | `sprites/map_objects/ruins_monoliths.png` | violet Standing Stones identity; Ore benefit unchanged |
| landmark `trading` | `sprites/map_objects/ruins_temple.png` | teal Temple identity; Gold benefit unchanged |
| landmark `grove` | `sprites/map_objects/ruins_bust.png` | coral Bust identity; Wood benefit unchanged |
| landmark `tower` | `sprites/map_objects/ruins_keep.png` | green Keep identity; vision benefit unchanged |

The five visual identities are explicitly assigned to the five existing IDs above. They do not rename the game's bonuses or change the generation order. `landmarks/generic` is a legacy untyped fallback, not a sixth generated subtype.

The HUD uses `owned landmark instances / territorialThreshold`, followed by the hold-turn counter. For example, a 24×24 map generates eight instances from five possible subtypes and requires six controlled instances. Therefore `0/6` is a capture target, not six distinct ruin variants.

The actual strategic resource IDs are `crystals`, `oil`, `spices`, `tungsten`, `herbs`, `pearls`. Gold exists as currency but `DEPOSIT_TERRAIN` has no Gold deposit rule; Gold's full tile is registered and displayed in the art diagnostic without enabling it in generation, saves or placement. The unmatched strategic art ID is **`tungsten`**. The unmatched legacy landmark art ID is **`landmarks/generic`**. There is no `port` or `fishery.png` ID/file in the pack.

## Validation and reproduction

- `npm test`: **143 passed, zero failures**. Existing rules, save migration, production, UI, camera, tooltips, fog and cache checks remain included.
- New tests check flag-only masks in blue/rose; exact unadorned source building bases (no baked waves/emblems); exact full-PNG source preservation including margins; stable named landmark mappings and instance-counter meaning; six full deposit selections with no old icon double draw; completed Farm vs bare farmland; Fishery/pearl proximity; isolated/adjacent/map-edge mountains at zoom 6/32/96; no rendering mutation of state; remembered Pearl data remains Pearl even if the unseen live cell changes to Oil.
- `npm run android`: existing identity, signed/aligned APK and version 3.6.0 (13).
- `python scripts/verify-apk.py`: every packaged web asset matches the production distribution, DEX and launcher resources present.
- Signing certificate SHA-256 remains `282d739862527e453f6259839e7a03594d15acb12d2b6c05cf428eb5bbd83da7`; the key stays private.

`node scripts/integrate-map-fixes.mjs` reproduces the corrected owned assets and full tiles from the selected archived sources. An optional first argument points at the full supplied pack. `node scripts/preview-map-fixes.mjs` records the real MapView's asset draw calls and replays its PNGs into `artifacts/map-fixes-board.png` at 64px and 32px, plus Hills/Mountain samples at 96/48/24px. The replay omits HP/text/selection and is **not an Android screenshot**. Gold is synthetic diagnostic data only.

For an actual interactive Canvas review, serve the project root (e.g. `python -m http.server 4180 --bind 127.0.0.1`) and open `/art/map-render-review.html`. This invokes the real MapView with pan/zoom and the diagnostic board. It is an authoring page outside the APK. No browser/device automation was available here, so no physical Android screenshot or touch test is claimed. The screenshot-specific tile inspection remains dependent on the missing screenshot/save/coordinates.

[Current art instructions](../art/README.md) · [Interactive review page](../art/map-render-review.html)
