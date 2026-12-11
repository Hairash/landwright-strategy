# Landwright — Clean Vector Art v2 Patch

This file is an **additional patch instruction** for Codex.

Use it together with the existing art prompt and reference pack. It does **not** replace the previous specification. Instead, it tightens the visual direction and corrects the remaining problems in the current implementation.

---

## Purpose

The latest implementation is better than earlier versions, but it is still not correct.

The main remaining problems are:

- units are still too visually similar to one another,
- silhouettes are not distinct enough,
- sprites still contain too much small internal detail,
- buildings are not differentiated strongly enough,
- the overall result is still weaker than the approved clean reference style.

The new priority is **clarity first**: every gameplay object must be readable instantly on a phone screen at actual in-game scale.

---

## Global Art Direction Update

### 1. Readability at gameplay size is the top priority

All gameplay assets must remain clear and recognizable at actual map size on a phone screen.

This includes:

- units,
- buildings,
- terrain,
- resource deposits,
- landmarks,
- traps,
- action icons.

If an asset looks nice in a large preview but becomes ambiguous on the map, it must be redesigned.

### 2. Silhouette-first design

Every important gameplay object must be identifiable from its outer silhouette first.

Internal details are secondary.

As a test:

- if the sprite is filled with a single dark color,
- and internal lines are removed,
- the object should still be recognizable.

If two units are distinguishable only because of a small handheld object or a tiny interior detail, that is not acceptable.

### 3. Reduce detail and noise

Use fewer tiny shapes, fewer tiny strokes and fewer decorative elements.

Prefer:

- 2–3 large shape masses,
- bold contour,
- clean geometry,
- simplified interiors,
- strong visual hierarchy.

Avoid:

- many tiny line accents,
- shaky or overly irregular shapes,
- crowded interior rendering,
- overly illustrative detail on small sprites.

### 4. Follow the approved clean vector reference more closely

Treat the approved clean vector references as the artistic target.

The visual goal is:

- clean board-game readability,
- simple geometry,
- bold outline,
- muted natural palette,
- minimal shading,
- pleasant but restrained detail,
- calm terrain,
- iconic units and buildings.

The current implementation screenshot is only an intermediate step, not the final target.

---

## Hard Visual Rules

Apply these rules to all gameplay assets.

### Outlines

- Use a consistent outline thickness.
- Outline color should be dark and stable across all asset categories.
- Do not use shaky or uncertain contour drawing.

### Shading

- Use at most **3 main fill tones** per asset.
- A very small extra highlight is acceptable only if necessary.
- Avoid painterly complexity inside small sprites.

### Internal details

- Remove nonessential internal lines.
- Small assets must behave more like **icons** than like illustrations.
- Faces should be absent or minimal.
- Legs and feet should be simplified.

### Scale discipline

- Units must occupy a predictable and consistent footprint.
- Buildings must have a consistent grounding and visual mass.
- Terrain must remain visually quieter than units and buildings.

### Player colors

Player color should appear only on a few clearly controlled areas, for example:

- hood,
- flag,
- shield,
- roof trim,
- sail stripe,
- banner.

Do not let the player color dominate the entire sprite.

---

## Unit Redesign Rules

Do **not** build all units from the same hooded humanoid template with only a different handheld object.

Each unit class must have its own silhouette, posture and body language.

If necessary, redesign the whole body shape.

### Worker

Target feeling:

- humble,
- practical,
- non-combat,
- labor-oriented.

Visual rules:

- rounder silhouette,
- visible tool,
- slightly bent posture,
- backpack, sack or work-bundle silhouette,
- simple and modest.

### Fighter

Target feeling:

- direct combat,
- reliable,
- solid.

Visual rules:

- broader stance,
- clear sword + shield composition,
- more compact and stable shape,
- stronger defensive mass.

### Scout

Target feeling:

- light,
- mobile,
- exploratory.

Visual rules:

- leaner silhouette,
- forward-leaning posture,
- spyglass shape should dominate,
- less defensive and less bulky than Fighter.

### Siege Engine

Target feeling:

- mechanical,
- heavy,
- anti-building.

Visual rules:

- non-humanoid silhouette,
- wheels and frame should dominate,
- the weapon body should read clearly from distance.

### Ground Transport

Target feeling:

- cargo,
- support,
- logistics.

Visual rules:

- bulkier than ordinary units,
- large cargo or carrying silhouette,
- must not read like a combat unit.

### Guardian

Target feeling:

- defense,
- protection,
- durability.

Visual rules:

- oversized shield must be the main shape,
- broad and blocky silhouette,
- visually heavier than Fighter,
- should feel like a protector, not just another melee unit.

### Trapper

Target feeling:

- control,
- setup,
- trap specialist.

Visual rules:

- visible net / trap tool as a major shape,
- asymmetrical silhouette,
- distinct from Fighter and Worker.

### Bombardier

Target feeling:

- demolition,
- hazard placement,
- explosive specialist.

Visual rules:

- bomb or explosive satchel must be a dominant shape,
- must not look like a generic ranged unit,
- should feel more dangerous and specialized.

### Apothecary

Target feeling:

- support,
- healing,
- disabling,
- alchemical utility.

Visual rules:

- flask, bottle or medical object must be a major visual feature,
- softer silhouette than combat units,
- clearly different from Bombardier.

### Sentinel

Target feeling:

- precision,
- stationary ranged threat,
- mechanical discipline.

Visual rules:

- must not look like “just a unit with a tube”,
- should feature a distinctive ranged-device silhouette,
- must feel more mechanical, rigid and deliberate,
- deployment / aiming identity should be visible in the design.

### Transport Ship vs Warship

They must be clearly distinguishable.

#### Transport Ship

- simpler silhouette,
- cargo / carrying identity,
- utility-first look.

#### Warship

- more aggressive silhouette,
- clearer armament identity,
- should feel militarized.

### Hard rejection rule

If two units still share:

- the same head shape,
- the same torso shape,
- the same stance,
- and differ mostly by a held object,

then the redesign is not accepted.

---

## Building Redesign Rules

Buildings must also be distinguished by silhouette first.

Do not let them collapse into “small house with minor variation”.

### Required differentiation examples

- **HQ** — most important civic building; iconic roofline and stronger presence.
- **House** — simplest basic dwelling.
- **Lumber Mill** — obvious log storage or wood-processing identity.
- **Mine** — dark entrance + ore cue.
- **Watchtower** — tall vertical tower silhouette.
- **Harbor / Shipyard** — strong coastal / dock identity.
- **Market** — awning / stall identity.
- **Field Hospital** — clear medical sign and supportive soft shape.
- **Workshop / Forge / Industrial buildings** — visibly more mechanical or production-oriented.

### Building simplification rules

- Use clear roof / wall / function separation.
- Avoid excessive tiny props.
- Prioritize instantly readable architectural identity.

---

## Terrain and Map Readability Rules

Terrain is background information and should be visually calm.

### Terrain

- Grass, plains and quiet land tiles should stay low contrast.
- Water must be simple and readable.
- Forest and mountains should remain recognizable with a few bold shape masses.
- Terrain should never compete with units for attention.

### Resource deposits

- Strategic deposits should be clear and noticeable,
- but still less visually dominant than units.
- Deposits should have strong simple symbols or clustered shapes.

### Contrast hierarchy

The visual hierarchy should be:

1. selected / interactive objects,
2. units,
3. buildings,
4. deposits / landmarks,
5. terrain.

---

## Pilot Set Requirement Before Full Replacement

Before redrawing the entire asset library, create and review a **pilot set**.

### Required pilot assets

Units:

- Worker
- Fighter
- Scout
- Guardian
- Bombardier
- Apothecary
- Sentinel

Buildings:

- HQ
- House
- Lumber Mill
- Mine
- Watchtower

Terrain / map:

- Forest tile
- Mountain tile
- Water tile
- Oil deposit
- Crystal deposit

### Required previews

Show each pilot asset in:

- large preview,
- 64 px,
- 48 px,
- 32 px.

### Required board test

Render a small gameplay mockup using the pilot assets.

The purpose is to verify:

- silhouette clarity,
- category differentiation,
- readability at real gameplay sizes,
- closer resemblance to the approved clean vector references.

Only after the pilot set succeeds, redraw the full asset collection.

---

## Acceptance Criteria

The redesign is successful only if all of the following are true:

1. **Worker and Scout** are instantly distinguishable.
2. **Fighter and Guardian** are instantly distinguishable.
3. **Bombardier and Apothecary** are instantly distinguishable.
4. **Sentinel** has a clearly unique silhouette and does not look like a generic ranged unit.
5. Buildings are readable without zooming in.
6. The board looks cleaner, calmer and more intentional than the current implementation.
7. The result is visually closer to the approved clean vector references than to the current screenshot.

If these conditions are not met, continue iterating.

---

## Implementation Note

Use this patch together with the previous art prompt and all approved references.

If there is a conflict between this patch and the earlier prompt, follow this patch for:

- simplification,
- silhouette clarity,
- readability,
- unit differentiation,
- visual hierarchy.
