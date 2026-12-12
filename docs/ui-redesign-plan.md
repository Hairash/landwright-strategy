# Landwright UI redesign for Codex CLI

Run this task from the Landwright checkout. Use the two supplied concept images:

- [Board, worker, sawmill, and resource details](ui-concepts/landwright-board-and-resource-detail.png)
- [Resource Network and Unlock Map](ui-concepts/landwright-resource-network-and-unlocks.png)

Implement the working UI end to end. Use the concepts for layout, visual hierarchy, and interaction. Use the game's existing rules, state, and sprites for resource amounts, recipes, actions, prerequisites, and unlock effects. The mockups contain illustrative values and approximated art. Preserve game rules, saved games, and existing Android input and accessibility conventions.

## Inspect the implementation

Trace the board HUD, selection, action handling, resource registry, recipes, unlock definitions, visibility rules, and victory evaluation. Reuse existing tooltip and action paths where practical. Derive HUD, inspector, and graph data from the same game definitions so changes in rules propagate to every view. Put short explanations in existing display metadata or localization strings.

## Main board HUD

- Show all 22 resources at the top in exactly two rows of 11. Use a stable order, the actual icon and current stock for each resource, including those with zero stock. Check readability and touch targets on supported portrait widths.
- Tapping or long-pressing a resource counter opens the same detail window once. The release after a long press must not trigger a second event.
- Use current map sprites for strategic deposits, ruins and monuments, such as a shell for pearls, a seep for oil, and the carved stone monument. Remove any lettered diamond or other placeholder that duplicates them.
- Move floating production recipes and resource quantity labels from building tiles into the selected building inspector. Preserve tactical status markers, cell selection and valid-target highlights.
- Replace persistent victory text with one thin segmented strip. Give each player a fixed share that starts gray and fills in their color with progress. Use the existing victory evaluator. For alternative routes, use the closest eligible route. For a route that requires multiple conditions, reflect progress toward all of them. Keep fractional progress visually distinct from completion. Tap the strip to open a compact player-by-player breakdown using landmark and monument icons and counts.

## Unit and building inspectors

Use the same bottom tray for selections and keep the board visible. A unit shows its portrait, health, movement remaining, action budget where applicable, and special abilities. Use icons with current and maximum values where meaningful. Populate actions from the unit's real capabilities. For example, show the Worker's supported building, gathering, and improvement actions. Availability comes from the current rules.

A building shows its portrait, applicable stats, production, and supported actions. Passive production shows the resource icon, +N, and cadence. Show every input and output in a converter recipe, using the live quantities. For example:

```text
[log icon] −3 → [sawmill icon] → [planks icon] +N
```

If there are multiple recipes, show the active one and let the player inspect the others through existing building controls. Distinguish the nominal production rate from actual production this turn when inputs are missing or production is paused.

Use an icon for every action and ability. Keep the actual icon visible under a small corner padlock for locked features. Use a distinct disabled treatment for unlocked actions that are temporarily unavailable, and explain why.

- Tap a stat or ability icon to inspect it.
- Tap an available action to enter the normal targeting or confirmation flow.
- Long-press an action to read about it without executing it or entering targeting mode.
- Tap or long-press a locked action to see what it does and which requirement is unmet.

Keep explanations to one or two short sentences. For example, “Lets Scouts move through mountain tiles.” Show the actual prerequisite when one is missing.

## Individual resource detail

Open the same window from either gesture. At the top, show its icon, name, current stock, and one or two short sentences explaining its purpose. Supply accurate descriptions for all 22 resources. For example, if it matches the rules, “Wood is a basic resource used for construction and making planks.”

Show a directional diagram below the description:

```text
[ways to obtain it] → [resource and stock] → [ways to spend it]
```

Include all applicable sources and sinks, such as collection, production, conversion, construction, recruitment and unlocks. Use recognizable icons for the specific buildings, units and actions. Put quantities on the arrows with per-action or per-turn context where relevant. Show applicable values or explain what makes them vary on inspection. Keep current stock, recurring output and one-off costs distinct.

Keep potential routes visible before a required building is constructed or an action is unlocked. Distinguish unlocked sources producing zero, unmet unlocks and currently usable routes. Keep all original icons visible. Make branches inspectable and avoid exposing hidden map or opponent information. Allow scrolling when needed.

## Resource Network and Unlock Map

Give each graph a discoverable icon destination in the same part of the interface. Provide pan, zoom, fit-to-view, back and inspectable nodes. Keep short descriptions in tooltips.

**Resource Network**

- Show how collections and production connect across the economy. Distinguish sources, resources, and building or operation nodes visually.
- Draw directed arrows and quantities from live rules. Group the inputs of a multi-input recipe at one operation before drawing outputs.
- Let a tap highlight upstream and downstream paths and dim unrelated ones. Allow opening a resource's node directly from its detail window.

**Unlock Map**

- Show prerequisites → feature → what it enables, using actual buildings, abilities and other features in the game rules.
- Make joint requirements and alternative paths visually distinct.
- Keep the feature icon visible under a small corner padlock. Give fulfilled prerequisites a distinct status indicator.
- Long-press any node for a one- or two-sentence explanation and the missing requirement, if locked. Use only prerequisites that exist in the game rules.

## Verify through normal gameplay

Run existing tests and the Android build. Add focused regression checks for new behavior uncovered by the suite, especially gesture deduplication and data-driven recipes and unlocks.

Review these screens on a supported portrait width using real game state:

1. Main board with all 22 resource counters, real deposit and monument sprites, and recipes inside inspectors.
2. Worker selected, with an inspectable locked ability and an available action that executes through the normal flow.
3. A producer and a converter selected, with quantities matching the rules.
4. Wood and at least one strategic resource opened by both tap and long press, with sources and spending options visible.
5. The full Resource Network with a multi-input recipe and node highlighting.
6. The Unlock Map before and after a prerequisite is met.
7. The win strip at the start of a game and after landmark or monument progress.

Check that back navigation restores the board context. Check zoomed-out readability, long-press versus tap, and resource, recipe and unlock changes after a turn. Preserve access to existing game controls. Give icon-only buttons accessible names.

If the Android runtime is available, capture screenshots of the reviewed screens and compare them with the attached concepts. Report what was implemented, the checks actually run, screenshot paths, and any remaining differences or unverified behavior.
