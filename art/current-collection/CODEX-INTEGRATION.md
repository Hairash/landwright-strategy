# Landwright current art collection, revision 2

Apply this collection to Hairash/landwright-strategy. It is self-contained and supersedes the earlier art archives for this task. Its baseline is commit 6cb8d6bc79b43e8173b2663c2e13945401112e25. Preserve gameplay IDs, recipes, costs, rules, visibility, camera, saved games, and Android signing. The collection covers the game art, including terrain, deposits, landmarks, walls and bridge connections, map objects, units, buildings, resources, actions, and status icons.

## Install the image files

1. Inspect the checkout and preserve local edits. Compare the current asset registries with the collection before applying it. If the branch matches the baseline, copy the collection's assets/sprites and assets/art trees into the repository at those same paths. If the branch has moved, merge the assets and manifest records by key so newer unrelated IDs and changes survive. Use ART-INDEX.json for the exact path of every entry and CHANGESET.json for the entries deliberately replaced by this drop.
2. Keep the two runtime registries at assets/sprites/manifest.json and assets/sprites/map-tiles.json. Their entries resolve paths relative to the repository root. Read the map-tile registry after the ordinary sprite registry so a registered map-tile override wins. The assets/art tree supplies the companion canonical art inventory used by the compiler.
3. Copy the new authoring sources under art/current-collection into the same path if keeping authoring provenance in the checkout. The PNGs already supplied in assets/sprites are the runtime outputs. Build through npm run build to regenerate the catalog. The normal build consumes the authored PNGs directly. The historical sprites:bake command would overwrite these revisions with earlier atlas crops.
4. Use the same registered artwork for board sprites, build and recruit menus, portraits, graph building nodes, and production nodes. Board sprites use the owner's palette, and graph/menu previews use the neutral image. Preserve geometry metadata and the use of source-atop tinting for the revised buildings. Inspect preserved outlines, fixed signs, crate contents, and transparent edges under two owner colors. Preserve full N1/E2/S4/W8 connection sets for all walls and bridges.
5. Where a new building already has a role sign, cargo, tool, or other identifying detail incorporated in its body, suppress the separate role or output badge on that building's tile if it duplicates the visual. Keep real production quantities in the inspector and preserve construction, recruitment, fog, and HP indicators. Preserve the active recipe and its live inputs and outputs. In particular Sawmill consumes 3 Wood and produces 2 Planks in the baseline.

## Connect the Unlock Map and Resource Network

UNLOCK-ICON-MAP.json maps graph identity to an exact PNG path. Use the node's ID prefix and source ID as the lookup key. The mapped PNGs are extra UI images under assets/sprites/unlock-ui, not extra gameplay-registry keys. Resolve them with a dedicated graph icon helper using a relative URL such as ./assets/sprites/unlock-ui/license-timber.png. Keep the normal catalog resolution for gameplay art. Use explicit category keys for buildings and units where their names might collide. Keep accessible names and existing tooltip handlers.

| Graph node | Artwork rule |
|---|---|
| b:<building ID> | The neutral sprite at buildings/<ID> in the runtime catalog |
| u:<unit ID> | The neutral sprite at units/<ID> in the runtime catalog |
| c:<capability ID> | UNLOCK-ICON-MAP.json → capabilities → ID |
| l:<license ID> | UNLOCK-ICON-MAP.json → licenses → ID |
| a:<action ID> | UNLOCK-ICON-MAP.json → abilities → ID |
| trade:<resource ID> | UNLOCK-ICON-MAP.json → trade → ID |
| r:<resource ID> and HUD resource | resources/<ID> in the runtime catalog; use the plain resource icon |
| produce:<building ID> and build:<building ID> | buildings/<ID> in the runtime catalog |
| recruit:<unit ID> | units/<ID> in the runtime catalog |

Apply the mapping in src/ui/economy-model.ts and src/ui/economy-ui.ts or their current equivalents. Use the same license visuals in relevant trade/license views. The license's category resource appears inside a parchment permit. Show locked and fulfilled state as separate small corner badges; provided images contain no baked padlocks. Draw a trade glyph with the resource on trade cards. In the baseline, the capture card combines two effects. Give Landmark capture and Mountain traversal their own nodes if both are presented as outcomes, linking both to the same existing explorers capability. This is a presentation split. Use the same pattern for a separate Disarm hazards node if currently bundled under barricade. Do not invent prerequisites or costs. Use one or two short sentences of help per action.

Suggested display names for the existing ability cards: Create Farmland, Plant Forest, Build Bridge, Place Barricade, Capture Landmark, Counterattack, Mountain Traversal, and Disarm Hazards. Keep their existing gameplay and graph connections. Use the same imagery for the corresponding buttons where it represents the same action and still reads in the action tray. A locked card must remain recognizable and inspectable.

## Verify the installed result

- Run npm test and npm run build, then the existing Android build and APK verification commands when available. Resolve legacy test expectations that intentionally pin superseded art while keeping gameplay and art coverage checks.
- Use ART-INDEX.json to compare the actual source and packaged paths. Confirm the new art is loaded from the expected build variant and service-worker cache revision. If available, install without clearing saves and review the current save on the phone.
- Inspect board, build menu, unit inspector, Unlock Map and Resource Network at fit and readable zoom. Compare Lumber Mill versus Sawmill, the five specialist workshops versus Workshop, Fishery versus Harbor versus Pearl Collector, Training Grounds versus Explorers' Guild, the three mines, the furnace family, and Fighter versus Guardian. Verify oil well has no hull, and the Agricultural Center and Exchange display their own buildings.
- Review all eight permits, the capability icons, trade cards, and independent ability icons while locked and unlocked. Confirm the HUD uses plain resources and the ore, tungsten, metal and alloy icons remain distinguishable.
- Report the asset changes, screenshots, checks run, and anything you could not verify on-device.

## Revision 2 building corrections

Use the revised runtime PNGs and masks at the paths below. The neutral image is the default green owner preview under the existing Landwright convention. For the unpainted gray master use the corresponding base image. Each revised entry already points at the base, mask and four owner PNGs in the sprite manifest.

| Building | Runtime key | Base PNG within assets/sprites/buildings | Owner region |
|---|---|---|---|
| Merchants’ Guild | buildings/merchants | merchants-base.png | Straight front gable fascia; coin sign stays gold |
| Explorers’ Guild | buildings/explorers | explorers-base.png | Intact front gable fascia; spyglass sign stays brass |
| Precision Workshop | buildings/precision | precision-base.png | Solid front canopy; brass measuring instrument stays fixed |
| Oil Well | buildings/oilWell | oilWell-base.png | Front platform plate; pump and barrel preserve their materials |
| Oil Refinery | buildings/refinery | refinery-base.png | Furnace roof; copper pipe and barrel preserve their materials |
| Spice Garden | buildings/spiceGarden | spiceGarden-base.png | Front planter board; red-orange saffron stays fixed |
| Herb Garden | buildings/herbGarden | herbGarden-base.png | Front planter board; purple herbs stay fixed |

Spice Garden and Herb Garden are owned extractor buildings. The map's saffron and herb deposits are the terrain/resource layers and retain their existing untinted deposit mappings. Oil Well is the pumpjack extractor. Oil Refinery is the furnace-and-pipe processor. Use the same corrected building artwork in graph building cards and on the board. Recheck the seven replacements in two player colors at both zoom levels.
