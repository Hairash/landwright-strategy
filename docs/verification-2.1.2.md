# Version 2.1.2 verification — 2026-12-08

95 automated tests passed with strict TypeScript compilation and production build. Extended UI checks prove two human players retain independent map centers/zoom across successive turns; camera data persists in autosaves; reopening the campaign restores the saved camera; bot playback does not overwrite the human camera. Map resize/restoration and invalid camera fallback are covered alongside existing fog handover and all nine tutorials.

Views are captured only after a successful human EndTurn, stored per player in optional cameraViews save metadata, and restored on Begin turn. Center coordinates use map space so viewport resizing preserves the intended location. Older saves and players without a view fall back to Fit. Tutorial focus behavior remains unchanged.

Signed APK 2.1.2 (6), package app.verdant.frontiers, portrait activity, SDK 24–35. Build pipeline verifies alignment/signature; every bundled web asset is compared against dist and update signing identity is preserved.

No physical-device or emulator runtime session was available. Verification uses Happy DOM and engine/persistence checks rather than physical touch rendering.
