# Landwright — SVG art pack and graphical integration

## Objective

Replace Landwright's placeholder graphics with a complete, original, cohesive vector art pack inspired by the approved storybook concept atlas. Implement and integrate the artwork into the **existing game**, not a new game or a mockup. Do not change gameplay, balance, existing controls, visibility rules or save formats as part of this art task.

Development takes place on Android through Termux using Codex. Preserve the existing technology stack, renderer and application build workflow. Use hand-authored SVG and, where useful, a small local TypeScript/JavaScript generation script. No external image-generation API, desktop drawing application, native graphics dependencies or paid assets should be required.

## 1. Visual reference

The approved reference is the last generated Landwright asset atlas, `a_detailed_high_resolution_game_ui_art_sheet_in_t.png`. The user will place a copy in the repository (recommended path: `art/reference/landwright-approved-atlas.png`). Inspect this image before drawing. It shows charming illustrated units with rounded hoods, bold dark outlines, warm wooden and stone architecture, compact colored resource symbols, square terrain tiles, landmarks and green action buttons with cream-colored symbols.

Treat the image as a **style reference only**, not a specification of game content. It contains missing units and buildings, inaccurate resource labels, extra terrains and other illustrative inconsistencies. Do not copy these errors. The authoritative gameplay inventory is the current repository, supplemented by the checklist below. Do not trace the entire atlas, embed its bitmap in SVG, or simply crop it into low-resolution sprites. Draw independent scalable vector assets.

The desired result is a hand-painted storybook board game translated into vector graphics, NOT a flat corporate icon library, glossy mobile RPG, realistic illustration, pixel art, isometric diorama or generic emoji set.

## 2. Art direction

- Use expressive, slightly irregular silhouettes, thick dark brown-green ink outlines, simple organic curves and angular accents. Avoid perfectly uniform geometric primitives as the dominant visual style.
- Build each illustration from a few large readable shapes with restrained interior details. Prioritize silhouette and role recognition at 24–48 CSS pixels over details visible only when enlarged.
- Use warm, matte midtones, ochre, parchment, weathered timber, subdued olive greens, dusty slate grays and muted teal water. Keep saturation restrained except for functional faction accents and important indicators.
- Use two or three flat color planes per material to suggest volume, with occasional small hand-drawn highlights and hatching. Subtle SVG texture made from reusable sparse paths or stipples is acceptable. No expensive noise filters, blur, shiny gradients, heavy drop shadows or raster texture dependencies.
- Reference palette (starting values, adjust together after viewing the atlas): ink `#28352B`, dark woodland `#18382F`, parchment `#F2D49D`, timber `#B47D43`, shaded timber `#795338`, grass `#A3B86A`, forest `#49734A`, mountain `#777E7C`, water `#4E9CA3`, gold `#E5B34F`.
- Draw units and buildings as shallow front/three-quarter-view tokens on a strictly top-down square board. No isometric terrain tiles, diamond grid or perspective distortion. Keep footprints compact and never hide adjacent cells.
- Make units charming and stylized, inspired by the reference's little cloaked characters, but distinguish professions by body shape, pose, equipment and silhouette, not merely their held item or a tiny roof letter. Mechanical units should look mechanical.
- Buildings must be recognizable even without text or faction colors. Give each building an architectural identity and characteristic equipment. Do not reuse the same generic house with different roof symbols for dozens of types.
- No decorative frames, labels, borders, background landscape or baked-in button backgrounds in individual foreground sprites. Those belong to the separate UI layer. Terrain images fill their square completely.

## 3. SVG technical contract

Create separate SVG files with stable names matching the repository's IDs. Prefer normalized `viewBox="0 0 64 64"` for units, buildings and map objects; `0 0 32 32` for resource and action icons; `0 0 64 64` for terrain. Other resolutions are acceptable if the renderer requires them, but keep a consistent documented contract.

- Use transparent backgrounds for foreground sprites and icons. Terrain tiles are opaque and square, with no rounded corners, padding or baked grid strokes.
- Use rounded stroke caps/joins where appropriate and a roughly 2–3 unit outline at a 64-unit viewBox (optically adjusted per asset). Keep sufficient padding to avoid clipping. Align units/buildings to a shared bottom baseline and center them in the tile.
- Use native SVG paths, polygons, circles, groups and other simple shapes. No embedded images, external URLs, web fonts, scripts, foreignObject or external stylesheets. No text glyphs for artwork; use the actual UI for numbers, labels and tooltips.
- Separate artwork into meaningful groups (silhouette, base materials, faction accent, shading, details). Reuse small common drawing primitives where sensible, but ensure each final sprite is visually unique.
- The files must work offline. Avoid generating thousands of paths or doing expensive SVG processing on every game frame.
- Prefer standalone source SVGs as the canonical editable assets. If the Canvas renderer benefits from rasterization, preload and cache SVG-derived images by asset ID, player color, orientation and visual variant, or use a deterministic generated atlas. Keep the SVG sources. Do not require runtime network access or native dependencies to convert images.

### Player color variants

Keep material colors constant (skin, leather, wood, stone, metal, etc.). Recolor only designated faction accents: cloaks, shields, sails, banners, roof sections or trim. Use blue, red/orange, amber/yellow and purple as the initial palette, respecting the actual game's existing faction colors. Define base, shadow and highlight colors for each faction centrally.

Use a documented token or SVG template convention, for example `__FACTION_BASE__`, `__FACTION_SHADOW__`, `__FACTION_LIGHT__`, resolved at build time or during one-time asset loading. Do not assume CSS variables in the parent HTML propagate into SVGs loaded as external images. For Canvas, cache each resolved variant. Do not use blanket hue rotation or tint the whole sprite. All variants must maintain identical shapes, sizes and alignment. Ensure ownership can also be identified by small banners or other existing non-color-only UI cues. Neutral objects use neutral colors.

## 4. Inventory and implementation workflow

Before drawing, inspect the existing repository's actual terrain, building, unit, resource, landmark, improvement and command definitions, rendering code and asset lookup system. Produce an inventory mapping each real game ID to an SVG path, visual description, required variants and usage locations. Compare the inventory with the following lists. The lists reflect the agreed v3 design, but the live code is authoritative if some names differ or a feature is not implemented. Report discrepancies; do not silently introduce missing gameplay features or omit existing ones.

Create an asset manifest and automated coverage validation. All visible implemented content must have an intentional asset. Do not consider the work finished merely because the menu or one screenshot looks good.

## 5. All 12 units

| Unit | Visual identity |
|---|---|
| Worker | Short hooded laborer, broad pickaxe or shovel, small satchel; sturdy posture. |
| Scout | Slim forward-leaning traveler, short cloak, spyglass, rolled map; visibly lighter than Worker. |
| Fighter | Compact armored swordsman, sword held high, small round shield. |
| Siege Engine | Low wheeled catapult with conspicuous throwing arm and sling; clearly distinct from Sentinel. |
| Ground Transport | Covered wagon or large cargo cart with prominent wheels and tied bundles; not a ship or pedestrian. |
| Transport Ship | Broad, deep cargo hull, large square sail and visible cargo, rounded profile. |
| Warship | Long narrow armed hull with forward weapon and angular sail; distinct from transport ship. |
| Guardian | Broad, heavy silhouette dominated by a tall protective shield; no sword, clearly defensive. |
| Trapper | Crouching or wide-stance figure with a prominent folded net/rope mechanism. |
| Bombardier | Bulky satchel and large round fictional bomb, no ranged weapon. |
| Apothecary | Long soft cloak, medicine bag and conspicuous flask; no weapon. |
| Sentinel | Long-barrel stationary precision machine on a compact mechanical base, visually not a person holding a telescope. |

Create all faction variants. For Sentinel, support undeployed and deployed states and four clear orthogonal firing directions; rotate only where visually appropriate (do not rotate an entire front-view character upside down). Make the selected firing direction readable using an existing overlay or small directional marker. For transport units, represent cargo count via the existing UI overlay, not baked-in numbers. Health, movement, status and selection indicators remain separate.

## 6. Buildings

Draw every building in the current inventory, including distinct sprites for the expected list below. All player-owned buildings must support faction accents. Do not use text, single letters or one generic house shape as the primary distinction.

| Building | Visual identity |
|---|---|
| Headquarters | Dominant broad gabled hall, tall flag, large central doorway. |
| Lumber Mill | Open timber shed, raw logs stacked prominently. |
| Farm | Barn, hay bundle and wheat; clearly agricultural. |
| Mine | Dark timber-framed rock entrance with ore cart. |
| Fishery | Small coastal hut with nets and fish basket. |
| Weaver | Open loom and hanging cloth rolls. |
| Sawmill | Distinct visible circular saw and squared planks. |
| Watermill | Large waterwheel on one side of a compact mill. |
| Masonry | Low stone workshop with brick stacks and chisel. |
| Smelter | Tall furnace chimney and warm glowing opening. |
| Toolmaker | Workbench, prominent hammer and crossed tools. |
| Armory | Sturdy workshop with shield and equipment rack. |
| Agricultural Center | Large greenhouse or nursery arch, seed trays. |
| Engineering Guild | Angular guildhall with large gear and crane/hoist motif. |
| Training Grounds | Open fenced yard, training dummy, weapon rack. |
| Explorers' Guild | Tall slim hall with compass or telescope motif, maps. |
| Merchants' Guild | Ornate trading hall with awnings and scale emblem. |
| Barracks | Long military hall, spear rack and banner. |
| Workshop | Broad mechanical shed with large open double doors and wheel. |
| Watchtower | Tall timber lookout platform, no weapon. |
| Basic Wall | Wooden palisade with clear connected segments. |
| Stone Wall | Gray masonry battlement, visibly stronger than palisade. |
| Fort | Chunky square fortified structure with corner towers. |
| Shipyard | Slipway, crane and unfinished ship hull. |
| Lighthouse | Tall striped tapered tower with lamp. |
| Market | Small open stall with distinctive striped awning and baskets. |
| Great Monument | Tall monumental stepped structure with golden crown/capstone. |
| Crystal Mine | Distinct rocky entrance with blue crystalline clusters. |
| Oil Well | Dark wooden pumping mechanism with black reservoir motif. |
| Spice Garden | Low open garden beds with red-orange flowering plants. |
| Tungsten Mine | Heavy angular dark mine entrance and distinctive dense metallic ore. |
| Herb Garden | Low garden with medicinal leaves and purple flowers. |
| Pearl Collector | Coastal platform with shell baskets. |
| Precision Workshop | Compact observatory-like workshop with brass precision instrument. |
| Oil Refinery | Tall compact tank and curved industrial piping. |
| Luxury Workshop | Decorative artisan canopy and ornate textile/gift display. |
| Alloy Forge | Heavy reinforced furnace, dark metal ingots and broad chimney. |
| Apothecary's Guild | Rounded-roof building with medicinal flask and hanging herbs. |
| Jeweler | Small elegant boutique with a distinctive faceted jewel. |
| Fortification Guild | Broad stone guildhall with battlements and shield motif. |
| Commercial Exchange | Large multi-arched trading hall with scales and colorful awnings. |
| Commercial Harbor | Broad dockside warehouse with cargo and commercial banner. |
| Reinforced Wall | Thick dark alloy braces over masonry; recognizable third wall tier. |
| Ballista Tower | Fixed stone or timber tower with unmistakable mounted crossbow. |
| Field Hospital | Low cream canvas shelter or small infirmary with clear medical emblem. |

Wall connection variants should use a reusable base and four directional connectors or the renderer's existing connection-mask convention. Support isolated, straight, corner, T-junction, cross and end segments if the existing renderer connects walls. Do not change placement logic. Coastal structures must remain legible on land tiles beside water.

Represent construction-in-progress, disabled production, starved production, selected structures, damage and recruitment queues with consistent separate overlays using existing state. Do not make a building look operational when it is unfinished.

## 7. Exact 22 resource icons

Use distinct compact illustrations with strong silhouettes. Each icon must work independently at 16–32 CSS pixels. No labels baked into images; counts are rendered by the UI. Do not add stone, paper, fuel, knowledge, chemicals or other invented resources from the concept atlas.

| Category | Resource | Icon |
|---|---|---|
| Basic | Wood | Round cut log with visible growth rings. |
| Basic | Food | Golden wheat ear. |
| Basic | Ore | Cluster of rough dark gray rocks. |
| Currency | Gold | Stack of round golden coins. |
| Processed | Planks | Two squared wooden boards. |
| Processed | Bricks | Stack of reddish rectangular bricks. |
| Processed | Metal | Cool steel ingot. |
| Processed | Textile | Rolled muted mauve cloth. |
| Processed | Tools | Crossed hammer and wrench or pick. |
| Processed | Equipment | Leather kit with metal fittings or armor piece. |
| Strategic | Crystals | Tall blue faceted crystal cluster. |
| Strategic | Oil | Dark glossy droplet with restrained highlight. |
| Strategic | Spices | Red-orange spice pods/flower cluster. |
| Strategic | Tungsten | Dense dark metallic ore with distinctive angular light veins. |
| Strategic | Herbs | Green medicinal leaves with purple flower accent. |
| Strategic | Pearls | Open shell with one white pearl. |
| Advanced | Precision Instruments | Brass caliper or optical instrument. |
| Advanced | Munitions | Bundle of stylized fictional ammunition or round charges. |
| Advanced | Luxury Goods | Ornate ribbon-tied package. |
| Advanced | Reinforced Alloy | Layered dark metal plate with rivets. |
| Advanced | Medicine | Stoppered green medical flask. |
| Advanced | Jewelry | Gold ring with colored gemstone. |

Ensure particularly similar resources are distinguishable without relying only on hue: wood vs planks, ore vs tungsten vs metal vs reinforced alloy, tools vs equipment vs precision instruments, herbs vs food vs spices, pearls vs jewelry, gold vs jewelry. Use the same icon for the same resource in the HUD, recipes, trade, production, construction menus and tooltips.

## 8. Terrain — seven base types and six strategic deposit families

Use edge-to-edge 64×64 square tiles in the style of the reference. Make the terrain visible beneath units, with enough contrast to distinguish tiles in peripheral vision. Avoid a central prop on every grass tile; subtle deterministic variants can prevent repetitive patterns. Board grid lines are rendered separately.

| Base terrain | Appearance |
|---|---|
| Grassland | Muted fresh green with sparse blades of grass and tiny flowers. |
| Forest | Dark green terrain, recognizable groups of evergreen trees; compact silhouette. |
| Farmland | Warm ochre-green parallel cultivated rows, clearly not desert. |
| Mountain | Slate gray angular peaks, warm highlights, dark base. |
| Water | Muted teal with a few pale organic wave strokes. |
| Desert | Warm pale sand, gently curved dune contours. |
| Swamp | Dark olive/teal patches, reeds and shallow pools. |

The six rare deposits must each have their own recognizable terrain illustration, not just a letter or floating resource diamond. Preserve the underlying terrain type: deposit artwork is an overlay or composed variant, not a new gameplay terrain ID.

| Deposit | Terrain art |
|---|---|
| Crystals | Mountain with angular bright blue crystal growth at its base. |
| Oil | Grassland or desert with natural dark oil seep/pools; no extraction machinery on an unbuilt deposit. |
| Spices | Grassland with distinctive rust-red/orange flowering spice plants. |
| Tungsten | Mountain with dark metallic veins and angular exposed ore, visually unlike crystals or ordinary mountains. |
| Herbs | Forest or swamp with clusters of purple medicinal flowers and leaves. |
| Pearls | Coastal water with visible shell beds and pale pearls, retaining wave patterns. |

Provide compatible variants for every legal base terrain (e.g. oil on both grass and desert; herbs in both forest and swamp). Reuse the underlying base art where appropriate. Make a separate bridge overlay for water, preserving water/deposit information as in the actual game. Do not turn the deposit into a building or obscure the occupancy rules. Keep bridge art consistent with orthogonal connection logic, if supported.

Fog of war must be a rendering state: unexplored cells reveal no terrain/deposit art; explored-but-not-visible cells show dimmed/desaturated **remembered** terrain/buildings/deposits, never live enemy information. Do not embed fog in individual assets. Preserve existing visibility and detection semantics.

## 9. Landmarks, improvements, hazards and other board objects

Create separate assets for all implemented landmark types, including the expected Ancient Granary, Abandoned Quarry, Trading Post, Sacred Grove and Ancient Tower. Suggested silhouettes: broken grain store, carved quarry rocks, old merchant shelter, distinctive broad ancient tree, ruined lookout tower. Include neutral and owned appearance using separate faction flags/markers. If the game has a generic landmark or other landmark definitions, draw those too. Keep neutral landmarks distinct from ordinary buildings.

Draw the following where implemented:

- Bridge: timber walkway spanning water, with appropriate connections.
- Barricade: low traversable timber obstacle, distinct from impassable Basic Wall.
- Mechanical trap: small stylized fictional mechanism/net with clear revealed-state symbol.
- Timed bomb: compact round fictional charge and separate visible timer badge. Draw placement/arming and active states if present in game.
- Construction/terrain improvement in progress: consistent scaffold or work marker.
- Known hazard and blast-area overlays, unit movement reach, selected tile, valid targets, invalid actions, production supply tiles, landmark capture progress, pending recruitment destination.
- Unit status indicators: immobilized, disabled, protected, deployed, carrying passengers, exhausted/acted, healing and reaction availability, as applicable.

Do not render enemy traps before they have been revealed by the game. Keep discovered but stale information visually distinct. A timed bomb's blast visualization must use the actual five-cell orthogonal radius from the engine. Do not invent extra objects, treasure, ruins mechanics, resources or attack abilities.

## 10. Action and interface icons

Create a coherent set of individually reusable SVG symbols, using the reference's chunky cream/gold pictograms and restrained dark outline. The existing UI renders the button shape, selected/disabled state and background. No text baked into the icons. Inspect actual commands and contextual action definitions to ensure complete coverage, including variants where the result differs.

Expected icon coverage (use existing terminology and IDs):

| Group | Icons |
|---|---|
| Movement and combat | Move, Fighter attack, Siege attack, Warship bombardment, Sentinel fire, deploy, undeploy, face north/east/south/west, Guardian protection, Trapper immobilize, Apothecary disable, heal. |
| Worker terrain work | Make grass / clear forest, create farmland, plant forest, remove farmland, construct bridge, build barricade, dismantle barricade, cancel work. |
| Hazards | Place mechanical trap, place timed bomb, disarm mechanical trap, disarm bomb, hazard warning, detonation timer. |
| Transport | Board/load/embark (arrow into carrier), unload/disembark (arrow out), passenger list, capacity, select passenger. Distinguish opposite actions clearly. |
| Economy | Construct building, recruit unit, demolish, production on/off, production blocked/starved, buy resource, sell resource, purchase trade license, unlocked/locked capability, resource input/output. |
| Exploration | Scout, capture landmark, visibility, detection, mountain traversal. |
| General UI | End turn, next available unit, undo last action, fit map to screen, menu, close, cancel, confirm, expand/collapse, settings, save/load, information, wait/skip, bot playback speeds if implemented. |
| Stats and victory | HP heart, movement boot, attack damage, defense shield, action available, turn/round, monument, landmark flag, faction indicator and progress. |

Reuse resource and building icons within actions where that improves meaning, but do not use identical icons for opposite actions. E.g. boarding and disembarking need opposite arrows; disarming a bomb should show a bomb plus tool, while placing one should show a bomb plus placement marker. Preserve the actual game controls and rules, including all long-press tooltips. Do not introduce generic research, push/pull or other removed game commands just because they appeared in a reference image or old design.

## 11. Integration with the mobile interface

This is primarily a graphical asset update, not a major layout rewrite. Preserve the current orientation support and functional interaction design. Use the new assets everywhere appropriate (board, unit action panel, construction/recruitment menus, trading, tooltips, resource bar, victory status). Replace placeholder emoji, generic pawns and roof letters where they are used as artwork.

Retain the agreed design preference: minimal persistent text, icon-first controls, all 22 resource quantities visible without expanding resource categories, readable quantities and generous map area. If the current layout already implements these, preserve it. If needed to fit the icons, use a compact responsive grid with deterministic ordering, group separators and no horizontal clipping. A wide phone layout may use two rows of 11; adapt to narrower screens instead of forcing an orientation or shrinking text until illegible. No redundant game title or zoom plus/minus controls in the in-game HUD; keep fit-to-screen, menu and existing functional controls. Do not add decorative headers that waste map space.

Keep the original storybook feeling in the action panel with a compact unit portrait, HP and movement icons, and large tappable contextual actions. Portraits may reuse the unit SVG at a larger size. Provide visible disabled/selected states. Every cell, resource, icon, button, status and actionable UI element must retain an appropriate long-press tooltip, with text labels and accessible names in the DOM or accessibility layer. Small icons can have larger invisible hit areas. Keep turn reset camera behavior, undo and bot-move playback intact.

## 12. Suggested file structure and local tools

Adapt this to the existing repository instead of introducing a competing asset system:

```text
art/reference/landwright-approved-atlas.png
src/assets/art/
  units/
  buildings/
  resources/
  terrain/
  deposits/
  landmarks/
  improvements/
  actions/
  status/
  manifest.ts
  palette.ts
scripts/
  validate-art.mjs
  generate-art-preview.mjs
```

Use simple Node.js scripts compatible with Termux. If appropriate, author reusable vector drawing helpers that output deterministic SVG files. Do not let a generic icon generator make every asset look like a slight variation of the same symbol. Hand-design bespoke paths for distinctive silhouettes.

Create a local visual gallery/preview (HTML or an existing dev-only route) rendering all assets in labeled categories, both at large size and actual gameplay sizes. Show all four faction palettes, terrain+unit/building combinations, all 22 resources together, visibility states, deployed Sentinel directions and representative action panels. Labels in the gallery are fine; they must not be baked into sprites. Generate the preview locally without external libraries/services. If browser-based rendering tests are unavailable in Termux, still create the gallery and run static checks; state what was not visually verified.

## 13. Implementation sequence and quality gates

1. Inspect repository and reference. Record the complete inventory and renderer constraints. Establish palette, vector conventions and faction recoloring.
2. Draw a small pilot set: Worker, Fighter, Guardian, Siege Engine, Scout, Headquarters, Lumber Mill, Farm, Mine, grass/forest/water/mountain, several resource and action icons. Create a preview and evaluate readability at real tile size. Adjust the common art style before expanding.
3. Draw the remaining unit/building sprites, terrain/deposit variants, all resources, landmarks, improvements and action/status symbols. Do not stop at the pilot set. Keep a coverage checklist.
4. Integrate with the current renderer, using cached assets and separate overlays. Maintain deterministic visuals (no random appearance flicker on redraw). Preserve player colors and existing game states.
5. Produce the full gallery and representative actual-game screenshots if possible. Check contrast, scaling, clipping, transparent backgrounds, consistent baselines and recognizability at phone size. Iterate on confusing silhouettes.
6. Run validation, game regression tests and the normal production build. Preserve offline PWA asset caching if used by the app. Make sure the game still works after reload and without network access.

Automated checks should verify:

- Every implemented game asset ID maps to an existing valid SVG; no empty or duplicate IDs, missing assets or unknown paths.
- Exactly the expected 22 resources are represented if the live game implements the agreed inventory; report any deviation rather than fabricate gameplay definitions.
- All expected faction variants resolve successfully; no unresolved placeholders remain in renderable SVGs.
- Valid viewBox, no forbidden remote references, embedded bitmaps, scripts or unnecessary heavyweight effects.
- All supported terrain/deposit combinations, wall variants, Sentinel directions, actions and statuses resolve correctly.
- The map renderer shows the correct ownership and fog-safe state and uses the new artwork rather than falling back to placeholder icons.
- Normal gameplay tests, build and persistence continue to pass. No balancing, command or rule changes are introduced by this work.

## 14. Definition of done

Deliver the complete original SVG source art pack, asset manifest, faction palette and recoloring logic, local preview gallery, integration with the existing Landwright game, validation scripts and a short art README explaining how to add or edit sprites. Include a final coverage report with counts by category, test/build results, important design choices and any remaining missing assets or unverified visual checks.

Aim for the visual quality and warmth of the approved atlas, not pixel-perfect replication of a raster painting. The primary acceptance criterion is that Landwright looks like one cohesive, illustrated board game and that every gameplay entity remains instantly recognizable at small mobile sizes.
