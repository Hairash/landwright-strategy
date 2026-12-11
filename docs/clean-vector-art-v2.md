# Landwright — clean vector board-game art, v2

## 1. Objective

Update the graphical assets of the **existing Landwright game** to match the newly approved clean, geometrical, illustrated board-game direction. This supersedes the earlier SVG art-direction prompt wherever they disagree. The previous SVG implementation is functional but looks visually chaotic: inconsistent proportions and outlines, too many small interior marks, weak silhouettes, and insufficient separation between terrain and gameplay objects. Do not merely tweak its colors or add details. Redesign the art system with deliberate, consistent geometry and apply it throughout the game.

The target is the clean, bold, warm illustrated look of the supplied references, not a realistic painting or a generic icon pack. Keep the game recognizable as Landwright. Retain the current game engine, rules, costs, controls, saves, bots, visibility, technology progression, resource inventory, occupancy and movement mechanics. This is a visual update, not a gameplay expansion or a UI rewrite.

Development takes place using Codex on Android through Termux. Preserve the existing stack and build commands. Do not require desktop graphics tools, an Android SDK, native SVG converters, cloud image generation, network services or paid assets. Use original editable SVG for core artwork; use the existing Canvas/DOM rendering architecture and cache rendered sprites as needed.

## 2. Reference materials

Inspect all of the following images before drawing. They are provided in the `references/` directory alongside this prompt. If the files are stored elsewhere in the repository, locate them or copy them into an appropriate art reference folder.

| File | Purpose |
|---|---|
| `references/01-approved-map.png` | Primary visual target: clean vector-like assets in a real square-tile map, clear silhouettes, restrained shading, muted terrain and blue ownership accents. |
| `references/02-approved-icon-sheet.png` | Secondary target: shape construction, line weight, buildings, resources and interface symbols. |
| `references/03-approved-icon-sheet.png` | Secondary target: flat color blocks, simplified hooded figures, compact architecture, terrain and action icons. |
| `references/04-current-game-overview.png` | Current implementation at normal zoom; use for comparison and layout constraints. |
| `references/05-current-game-zoom.png` | Current implementation enlarged; exposes uncertain contours and overcomplicated shapes. |
| `references/06-current-game-zoom.png` | Additional current implementation comparison, including terrain, deposits and buildings. |

The three approved images are **artistic references only**. Some show extra units, terrains, roads and resources or omit implemented entities. Do not implement those illustrative features, copy their inventory, or imitate incorrect labels. The actual repository is the authoritative inventory. Do not crop the supplied sheets into final sprites or embed them in SVGs. They contain baked parchment, decorative backgrounds, inconsistent alignment and concept-only objects. Create individual clean assets from scratch.

## 3. Non-negotiable visual direction

### Clean geometry with warmth

- Use strong, purposeful silhouettes built from a small number of clean paths, circles, rounded polygons and simple curves. Slightly asymmetric proportions are welcome; shaky, doubled, randomly angled or hand-jittered contours are not.
- Prefer large, uninterrupted color areas. Each material should have one base tone and, where useful, a shadow or highlight plane. A full sprite may have multiple material colors, but normally only two tonal levels per material; add a third only when essential. Avoid excessive faceting, tiny highlights, hatching, grain, scattered strokes, gradients, glossy effects and decorative clutter on gameplay sprites.
- Use a single near-black warm green/brown outline family for foreground art. Keep line weight optically consistent. Draw contours once, not as overlapping borders between adjacent parts. Use rounded joins/caps or intentionally clean angular corners. Avoid thin dark lines crossing large shapes.
- Build units and buildings in a shallow front/three-quarter view, like illustrated board-game tokens. Use the same light direction (upper left), baseline, visual scale and shadow convention. Preserve the top-down orthogonal square grid. No isometric/diamond board, extruded terrain cubes or perspective deformation.
- The style must be readable at normal gameplay size and still look intentional when zoomed in. Do not add detail simply because the user can zoom.
- Prefer recognizability from silhouette and large structural features, not letters, tiny badges, weapon icons stuck on generic houses or colors alone. Do not use text, emoji, generic Lucide symbols or stock icon packs as core map art.

### Visual hierarchy

1. Units and buildings: highest contrast and clearest outline; player accents obvious but not neon.
2. Deposits, landmarks and hazards: recognizable at a glance, but less prominent than active units.
3. Terrain: quiet, low contrast, cohesive background; do not make every grass tile a separate decorative illustration.
4. Grid, shadows and scenery: subordinate to gameplay. Existing selection and attack overlays must remain unmistakable.

Use the map reference as a test of the whole composition, not just the individual icons. The overall board should feel calm even when many different assets are visible together.

### Palette (starting values, adjust coherently after preview)

| Role | Color |
|---|---|
| Main ink | `#293329` |
| Deep UI woodland | `#18382F` |
| Parchment / light material | `#EBD3A0` |
| Warm wood base / shade | `#BA884C` / `#865A36` |
| Stone base / shade | `#92958B` / `#626C65` |
| Steel base / shade | `#9CABB0` / `#586A70` |
| Grass / forest ground | `#A6B76A` / `#789653` |
| Tree base / shade | `#557B43` / `#3B5937` |
| Water / wave | `#4F9BA4` / `#91C1BB` |
| Sand / shade | `#D9B778` / `#BC965B` |
| Gold / shade | `#E7B84F` / `#B88235` |
| Blue example base / shade / light | `#438FC1` / `#306A98` / `#8AC3E0` |

Use the existing four player colors, including yellow/amber, blue, red/orange and purple as applicable. Preserve each player's actual color assignment. Keep neutral materials constant across factions.

## 4. SVG art contract and implementation

- Inventory existing asset IDs and renderer conventions before making changes. Use stable IDs and canonical standalone SVG sources. Prefer `viewBox="0 0 64 64"` for map sprites and terrain, `0 0 32 32` for resource/action icons; adapt if the existing loader uses another normalized contract.
- At 64 units, foreground outlines should typically be about 2.5–3.5 units, optically adjusted; at 32 units, approximately 1.5–2 units. Terrain should use thinner or no heavy outline. Use consistent padding (roughly 4–6 units for foreground sprites) and a common baseline; do not clip weapons, flags or ships. Keep every object within its cell.
- Foreground SVGs have transparent backgrounds. Terrain is opaque and edge-to-edge, with square corners and no baked-in grid or button frames. Separate icon artwork from button backgrounds, labels and status markers.
- Use a few simple paths with meaningful groups for silhouette, material fills, shading and faction accents. Complexity should be justified by visual readability, not arbitrary path counts. Do not construct all objects from one generic house/person template with a different small accessory. Shared geometry is fine only where it improves consistency.
- No embedded bitmap, scripts, external stylesheets, fonts, URLs, heavy filters, runtime random path generation or foreignObject inside sprites. Render numbers, letters, health and turn counters through existing UI, not inside the SVG.
- Use cached image objects or prerendered bitmaps from SVG at appropriate resolution for Canvas, if needed. Do not parse or recolor SVGs per frame. Keep the original SVGs editable. If old assets exist, keep them in version control for comparison rather than silently deleting useful sources.
- Recolor only large designated faction accents (hoods, cloak panels, shields, sails, roofs, banners). A consistent token/template system such as `__FACTION_BASE__`, `__FACTION_SHADOW__`, `__FACTION_LIGHT__` is suitable. Resolve tokens before loading an external SVG; CSS variables in the parent document do not reliably propagate into images. Cache by ID, faction, direction and relevant variant. No blanket tint or hue rotation. All factions must retain identical geometry and size.

### Optional atmosphere layer (hybrid art approach)

Core gameplay art remains SVG. Painted/bitmap atmosphere may be used for a static background outside the board, menu artwork or larger decorative panels, provided it is already available locally or is an original separately prepared asset. This task does not require generating a painted background. A simple subdued dark woodland background is an acceptable default; do not use a whole supplied mockup as an in-game background, add decorative imagery behind hidden tiles that appears to reveal the map, or take screen space away from gameplay. Avoid a dependency on raster artwork or external generation. If an atmospheric layer is included, make it inexpensive, unobtrusive and independently replaceable.

## 5. Pilot and visual quality gate — before the whole library

Build a small set first: Worker, Scout, Fighter, Guardian, Siege Engine, Headquarters, Lumber Mill, Farm, Mine, Watchtower, four basic terrain tiles (grass, forest, mountain, water), Wood, Food, Ore, Gold, Metal, and a handful of action icons. Include all faction palettes and at least one strategic deposit tile (Crystals).

Create a local HTML preview or existing development gallery showing:

- Individual assets at **24, 32, 48, 64 and 128 CSS px** on their actual backgrounds (resource icons additionally at 16 px).
- A small square-tile board using those assets in context, with selection and HP markers. Include dense and sparse regions, several factions, and both visible and remembered terrain.
- An actual HUD-sized strip of resource icons with numeric quantities, and a worker action panel.
- A side-by-side old/new comparison using the current sprites and the same map layout if feasible.

Review and revise the pilot as a cohesive family. Is a worker distinct from a scout even in silhouette? Can one immediately tell a mine from a mill without a label? Are outlines consistent, and do they remain clean when enlarged? Are terrain marks quieter than objects? Does the composition resemble the approved reference rather than the previous chaotic implementation? If not, fix the shared conventions before expanding.

Do not treat passing automated tests as a substitute for visual review. If the environment has no browser screenshot capability, create the working gallery anyway, inspect SVG geometry and document the limitation. Do not claim to have seen a rendered preview you did not actually inspect. Complete the whole art pack after the pilot; do not stop after a plan or a few sample icons.

## 6. Asset inventory and coverage

The existing game code is authoritative. Inspect unit/building/resource/terrain IDs, map objects, improvements, statuses and actual UI actions. Generate an inventory mapping each ID to the asset path, required variants and usage. The following checklist is based on the agreed game design and must not be used to add absent gameplay features. Report any discrepancies. Every implemented visible entity must have an intentional asset.

### 6.1 Units (expected 12)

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

Use each visual identity as a silhouette cue, not a requirement to include every listed accessory. Simplify to the strongest cues. Create all faction variants. For Sentinel, support undeployed and deployed states and four clear orthogonal firing directions; rotate only where visually appropriate (do not rotate an entire front-view character upside down). Make the selected firing direction readable using an existing overlay or small directional marker. For transport units, represent cargo count via the existing UI overlay, not baked-in numbers. Health, movement, status and selection indicators remain separate.

### 6.2 Buildings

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

Keep architecture compact: prefer one main form and one identifying structural feature, not a collection of miniature tools. Wall connection variants should use a reusable base and four directional connectors or the renderer's existing connection-mask convention. Support isolated, straight, corner, T-junction, cross and end segments if the existing renderer connects walls. Do not change placement logic. Coastal structures must remain legible on land tiles beside water.

Represent construction-in-progress, disabled production, starved production, selected structures, damage and recruitment queues with consistent separate overlays using existing state. Do not make a building look operational when it is unfinished.

### 6.3 Exact 22 resource icons

Use distinct compact illustrations with strong silhouettes. Each icon must work independently at 16–32 CSS pixels. No labels baked into images; counts are rendered by the UI. Do not add stone, paper, fuel, knowledge, chemicals or other invented resources from the concept atlas.

| Category | Resource | Icon |
|---|---|---|
| Basic | Wood | One broad cut log with a single simplified end-ring. |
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
| Strategic | Oil | Dark matte droplet with one restrained highlight. |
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

### 6.4 Terrain — seven base types and six strategic deposit families

Use edge-to-edge 64×64 square tiles in the style of the reference. Make the terrain visible beneath units, with enough contrast to distinguish tiles in peripheral vision. Avoid a central prop on every grass tile; a few sparse, deterministic variants can prevent repetitive patterns. Board grid lines are rendered separately.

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

### 6.5 Landmarks, improvements, hazards and other board objects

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

### 6.6 Action and interface icons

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

## 7. Concrete drawing guidance for troublesome sprites

These are visual starting points, not gameplay changes:

- **Worker:** compact hood/body, large pickaxe or shovel crossing the silhouette, one backpack plane; no face details, glove seams, straps or layered armor. **Scout:** slimmer body, prominent horizontal spyglass; no oversized backpack. **Fighter:** raised sword and compact shield. **Guardian:** taller broad shield that defines most of the silhouette, no sword. Make professions visually distinct through their outlines, not just tiny held objects.
- **Mechanical units:** clear chassis and large wheels/hull where applicable; siege engine has a throwing arm, Sentinel a long straight barrel with directional state. Never substitute the same cannon for both. Land transport is a cargo cart, transport ship is a broad sail/cargo hull, warship a narrow armed hull.
- **HQ:** broad hall and high banner; **Lumber Mill:** a simple open shelter and two or three large round log ends; **Mine:** dark arch cut into a low rock mound; **Farm:** simple agricultural barn or large wheat feature; **Watchtower:** tall clean structure with large negative space between supports. Avoid making all buildings visually identical roofed houses.
- **Grassland:** one flat quiet green plane with very few tiny blade clusters, or none; not a repeated field of dense chevrons. **Forest:** two or three bold evergreen masses, each with a single shade plane, no nested outlines tracing every branch. **Mountain:** one dominant angular peak and possibly one smaller peak, with a large contrasting face. **Water:** a few smooth wave shapes, subtle contrast, no harsh repeating lines crossing every cell edge. **Farmland:** wide parallel cultivation rows, easily distinguishable from desert. Keep all terrain edge-to-edge and avoid busy internal boundaries.
- **Strategic deposits:** integrate into the ground. Crystals are a tall faceted cluster; oil a dark seep; spices a low rust-red cluster; tungsten a compact dark rock with contrasting mineral veins; herbs broad leaves with purple accents; pearls cream shell forms within teal water. Make them distinct at a glance and smaller than the dominant unit/building silhouette. No letters, floating diamonds or extraction machinery on natural deposits. All six must have their own terrain artwork or composed deposit variant, in addition to the separate resource icons.
- **Resources and commands:** design for 16–24 px first. Each needs one dominant visual idea and clear negative space. Distinguish similar materials by shape rather than hue alone. Opposite commands have opposite arrows; the button chrome belongs to UI, not to the sprite.

## 8. Integration and mobile usability

Keep existing orientation support (the current screenshots are portrait; the map concept is landscape). Do not force landscape or redesign the screen purely to match the mockup. Respect the current game layout and improve graphical consistency in all orientations.

Preserve all 22 resource counts in the top panel at once, with stable order and no mandatory expansion or horizontal scrolling. Use compact icon + count groups and readable numbers. Adapt the number of columns to the available width; do not shrink controls below reasonable touch targets. Use the same resource symbol in the HUD, menus, costs, production, trade and tooltips. Retain the compact player/turn controls, fit-to-screen button, menu, undo, next-unit and end-turn controls. Do not add a title, plus/minus zoom buttons or decorative header that wastes space.

Use icon-first contextual action panels with a compact unit/building portrait, HP, movement and available actions. Keep labels in tooltips and accessibility names; do not remove essential explanatory content from long-press tooltips. Preserve gesture handling, panning, pinch zoom, default scale on the new turn and visible bot moves. Keep selection, status, HP, pending actions and victory indicators separate from the artwork. If a compact victory indicator already exists, preserve its behavior and ensure faction/landmark/monument counts remain accessible; do not change the underlying victory rules or expose hidden information. Do not replace the game UI with a static illustration.

Fog, remembered enemy buildings, concealed traps/bombs and detection must remain governed by the engine's player-specific state. The art update must not accidentally show hidden assets, live state in remembered cells or hidden targets through previews. Keep all gameplay rules untouched.

## 9. Local preview, checks and deliverables

Use the existing project structure. A suggested layout, only if compatible:

```text
art/reference/                 # concept and comparison images (development only)
src/assets/art/
  units/ buildings/ resources/ terrain/ deposits/
  landmarks/ improvements/ actions/ status/
  manifest.ts
  palette.ts
scripts/validate-art.mjs
scripts/generate-art-preview.mjs
```

Implement a small deterministic Node/TypeScript validation script compatible with Termux. No desktop-only tooling or new heavyweight dependencies. Do not bundle the large concept references into the production PWA. Preserve offline asset caching and loading. Add a developer gallery showing the full final inventory in categories, all faction colors, real sizes, tile combinations, statuses, and a representative board/HUD. The gallery can use text labels for inspection, but production sprites cannot.

Acceptance checks:

- Complete inventory coverage for all implemented units, buildings, resources, terrain/deposit combinations, map objects, actions and statuses. Exactly the expected 22 resources if the current game implements that agreed list; explicitly report discrepancies. No invented entities from the reference art.
- Every required asset ID resolves to a valid SVG or a documented generated SVG variant. No blank sprites, broken references, duplicate IDs, unresolved color placeholders or unwanted legacy fallback art. Foreground transparency, square terrain geometry, common baseline and padding verified.
- All four factions have distinguishable accents and unchanged geometry; check relevant directional states, walls, bridges, ownership indicators and construction states.
- Inspect visual consistency at the actual zoomed-out gameplay size and at enlarged size; include a mixed board with different entities and a full resource panel. Do not rely solely on a large icon gallery. Check legibility in portrait and landscape where supported.
- Existing game tests, save/load, rendering, fog behavior, touch interaction, production build and offline gameplay continue to work. Run existing checks and report exact results; if an environment limitation prevents a test or screenshot, document it rather than claiming success.

Deliver the complete integrated art library, original SVG sources, faction recoloring logic, manifest, validator, local visual preview and a brief art README describing how to edit or add assets and regenerate variants. Include a final coverage report by category and any visual checks that need user review. Make the game runnable throughout the work.

**Definition of done:** Landwright reads like a cohesive, clean, illustrated board game at phone size. Shapes are more deliberate and simpler than the old SVGs, terrain is quiet, units/buildings are instantly recognizable, all actual content is covered and no gameplay changed. The new references set the artistic direction; the current code sets the actual inventory.
