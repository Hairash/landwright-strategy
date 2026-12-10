# Version 2.1.1 verification — 2026-12-08

95 automated tests pass, including TypeScript compilation, all nine UI tutorials, sequential bot command rendering, and new playback tests: movement starts from its previous position; each visible path cell appears in order; a unit leaving sight appears along the visible path before disappearing; entirely hidden movements produce no frames or action labels. Existing fog, engine, persistence, offline and UI checks continue to pass.

Normal playback shows a 350ms preparation/step interval and an 850ms hold after the result. Fast uses 120ms/300ms. Each observable action completes before the next bot command executes. Camera follows highlighted cells and the map displays the bot name and action label. Frames are presentation-only; the authoritative state and autosaves retain the completed command. Pausing or backgrounding interrupts playback safely. Resume continues from the saved result.

Instant bot applies to the current bot turn only. Persistent speed choices remain under Bot speed; old globally saved Instant shortcuts reset once to Normal on upgrade.

Signed APK version 2.1.1 (5), package app.verdant.frontiers, portrait activity, SDK 24–35. Build pipeline verifies APK alignment/signature and compares every bundled web asset against dist. The update signing identity is preserved.

No physical-device or emulator runtime session was available; actual touch rendering and perceived animation timing require review on the phone.
