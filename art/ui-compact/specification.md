# Landwright — UI Update Prompt for Codex

Implement the **new mobile UI pass** for Landwright based on the latest approved UI mockups and the requirements below.

## Core rule

**Do not replace the game art already used for gameplay content.**

The repository already contains the real in-game sprites for:
- units
- buildings
- resources
- terrain
- traps / map objects

Keep using those existing gameplay sprites.

Use the new mockups only as guidance for:
- panel layout
- button shapes
- frames / borders
- toolbar icon design
- spacing
- sizing
- decorative UI chrome
- visual hierarchy

In other words:
- **game content art stays from the existing game files**
- **only the UI shell / interface visuals should be updated to match the new mockups**

---

## Main goals

1. Make the UI **more compact**.
2. Remove unnecessary text and rely more on **icons**.
3. Keep the style **simple and consistent with the current sprites**.
4. Avoid an aristocratic / luxurious feeling.
5. Make the panels feel like a clean strategy-game UI that matches the simple unit/building sprites.
6. Preserve long-press tooltips and use them as the main place for detailed explanations.

---

## High-level visual direction

Follow these principles:
- Clean, readable, mobile-friendly
- Slightly decorative, but restrained
- Use soft framed panels, subtle separators, compact icon buttons, mild background ornaments if desired
- Match the existing simplified sprite style rather than introducing a more detailed or ornate UI
- No heavy “royal / aristocratic” look
- Prefer functional, game-like clarity over decoration

Use the approved mockups as layout reference, but adapt them to the real game using the **existing in-game art assets**.

---

## Important implementation constraints

### 1. Existing sprites must remain in use
Continue using the existing art files from the repo for:
- unit portraits / unit icons
- building icons
- resource icons
- terrain / cell visuals
- map objects

Do **not** redraw or replace them with generated replacements.

### 2. Only UI elements may be newly styled
You may add / redraw / restyle only:
- toolbar buttons
- close button
- fit-screen button
- button backgrounds
- panel backgrounds
- frames
- separators
- icon slots
- tab backgrounds
- small utility icons if needed

### 3. Preserve gameplay functionality
Do not remove or break:
- long-press help
- tooltips
- current actions
- resource calculations
- build availability / locking logic
- research / skills logic
- panel switching
- undo / end turn / fit-screen behavior

If a function already works, restyle and reorganize it rather than rewriting logic unnecessarily.

---

## Top toolbar / global buttons

### Replace and standardize the top-right 4 icons
Use this fixed order from left to right:
1. **Resource chain**
2. **Tech chain**
3. **Skills and licenses**
4. **Settings**

Notes:
- The settings icon should be a gear.
- Redraw the other three so they are clear and visually coherent.
- Do not use confusing mismatched icons.

### Fit-screen button
- Use a proper **fit-screen / frame corners** icon.
- Do **not** use a bridge icon for this.
- Keep it as a floating map button.

### Close button
- Every panel should have a close icon in the top-right corner.
- Use a proper **X / cross** icon.
- Do **not** use crossed swords for closing panels.

---

## General panel sizing rules

Bottom panels (unit panel, building panel, build panel) should be **smaller**.
Target: they should cover about **20% of screen height** when possible.

This means:
- icons must become smaller
- padding must become tighter
- the panels should still remain readable on phone screens
- avoid wasting vertical space with explanatory text

Detailed text should move to long-press tooltips instead of occupying layout space.

---

## Screen-by-screen requirements

# 1. Unit panel

## Layout goals
Keep the current overall idea, but make it more compact.

## Required changes
- Put the **action counter close to the movement / steps counter**.
- Use the **same compact icon token style** for HP, movement, actions, etc.
- Remove instructional text like:
  - “Tap highlighted tiles to move…”
  - similar helper text
- Abilities should be shown as **small icons without text**.
- Locked abilities should use a **lock / unavailable visual state**.
- On tap or long press, show the description / effect / cost.
- Action options should be displayed as **icons with costs only**.
- No text labels in the visible action row.
- Text appears only in tooltip / long press.
- Make action icons slightly smaller than in the current build.

## Suggested structure
Top row:
- unit portrait/icon
- HP token
- movement token
- action token
- close button at top-right

Next row(s):
- ability icons
- action icons
- each icon may show small cost badges if relevant

---

# 2. Selected building panel

## Keep
The top line is generally good.

## Replace the content layout with this
### Row 1
- building icon / name zone (compact)
- health icon/value
- close button top-right

### Row 2
Show only:
- **resources consumed / required inputs** on the left
- **building icon** in the center
- **resources produced / outputs** on the right

Additional notes:
- If terrain cells are part of the production logic, show them as icons too.
- Do **not** show steps / verbose text in this row.
- Example structure:
  - input icons → building icon → output icons

### Row 3
- possible actions as icons only
- no additional explanatory text line
- long press explains action

## Remove
- verbose descriptive paragraphs
- unnecessary production text blocks

---

# 3. Build panel

## Required changes
- Make building icons smaller.
- Use **icon-only tabs** for categories.
- Remove visible tab text.
- Long press on a tab should show description.
- Each build card should show only:
  - building icon
  - cost icons
  - lock state if unavailable
- No visible descriptive text in each build card.
- On long press, show:
  - building name
  - what it does
  - unlock requirements if needed

## Category tabs
Use icons only for categories such as:
- infrastructure
- industry
- military
- maritime
- commerce
- etc.

Do not waste space on category labels if the icon is sufficient.

---

# 4. Resource panel

This panel should become **much simpler**.

## Keep only
For each selected resource, show:
- regular income sources (per turn)
- regular expenditure sources (per turn)
- total net result

## Remove
- “Import ore” and similar non-regular actions from the visible overview
- “Ongoing consumption” if it is not part of the normal permanent per-turn summary
- buildings / units that could be created using the resource
- large dependency / obtain-and-spend trees

## Required summary format
At the top of the panel, show the final balance like:
- `+4 -5 = -1`

So there is no need to repeat the same total elsewhere.

## Content layout
Use two simple columns / groups:
- Regular Income
- Regular Expenditure

Each row should show:
- source icon
- resource delta icon / value

If some source category is 0, show it greyed out or omit it based on what looks better in practice.

The resource panel should be easy to scan quickly.

---

# 5. Skills and licenses screen

## Required layout change
Switch the presentation order to:
- **building icon → arrow → skill icon**

not the other way around.

## Requirements
- Show only icons, arrows, and compact tiles.
- All skills / licenses should fit into the screen better than now.
- No large text blocks inside the visible list.
- Long press should provide full description:
  - what the skill does
  - cost
  - where it is learned
  - prerequisites if any

## Goal
This screen should feel like a compact unlock atlas, not a text-heavy list.

---

## Decorative guidance
You may add subtle visual improvements such as:
- simple background ornaments
- clean frames
- dividers
- panel corner decorations
- slightly textured or layered backgrounds
- soft button states

But keep them restrained and consistent with the simple sprite art.

Avoid:
- over-detailed fantasy ornament
- excessive gilding
- aristocratic / palace-like styling

---

## Interaction rules to preserve
- Tap still selects / performs actions as before.
- Long press shows descriptions / help.
- Lock state must remain visually clear.
- Costs must stay readable.
- Tooltips remain the main place for text explanations.

---

## Implementation approach

1. Inspect the current UI code and identify all relevant panels:
   - top toolbar
   - unit panel
   - selected building panel
   - build panel
   - resource panel
   - skills and licenses screen
   - floating fit-screen button
   - close buttons

2. Reuse all existing gameplay sprites from the repo.

3. Introduce a reusable UI component set for:
   - compact icon button
   - small cost badge
   - panel frame
   - close button
   - toolbar button
   - category tab button
   - icon-only action slot
   - compact stat token

4. Replace text-heavy layouts with icon-first layouts.

5. Preserve current behavior and hook existing actions to the new UI.

6. Ensure bottom panels remain compact and mobile-friendly.

7. Test on an Android-sized portrait layout.

---

## Acceptance criteria

The implementation is correct if all of the following are true:

### Asset usage
- Existing unit/building/resource/terrain art from the repo is still used in gameplay.
- Only the UI shell is visually updated.

### Top controls
- Top icons are in this order: resource chain, tech chain, skills & licenses, settings.
- Fit-screen uses the correct icon.
- Close buttons use X, not crossed swords.

### Panels
- All major panels have a close button in the top-right corner.
- Bottom panels are visibly smaller and more compact than before.
- Build panel uses smaller building icons and icon-only category tabs.
- Unit panel shows compact stats and icon-only abilities/actions.
- Selected building panel shows input → building → output.
- Resource panel shows only regular income, regular expenditure, and net delta.
- Skills and licenses screen shows building → skill compact tiles.

### UX
- Verbose helper text is removed from visible panel layouts.
- Long-press descriptions still work and become the main source of detail.
- The UI feels simpler, cleaner, and more coherent with the current sprite set.

---

## Final instruction
Do not stop after planning. Implement the UI update in code.

Preserve existing gameplay logic and art assets.

Only restyle and reorganize the interface so it matches the approved compact, icon-first mobile UI direction described above.
